"""Trims the web fonts to what this site uses, so they load faster on a slow connection.

Source: the font files of @fontsource-variable/newsreader and @fontsource/ibm-plex-mono in
node_modules. Output: src/fonts/ (the trimmed files, their @font-face rules in fonts.css, and
coverage.json for the unit test that checks every character of the site is still in them).

What is kept, so that the text looks exactly the same:
- every character the site's sources contain, a safety margin (all of Latin-1, the Polish and
  Dutch letters, common punctuation) and the upper and lower case of each of them;
- every OpenType feature (ligatures, kerning, figures) and the hinting;
- Newsreader upright: fixed at weight 400, the only weight the site sets for it and the font's
  own default, so the outlines are the stored ones, unchanged;
- Newsreader italic: weights 200 to 400 (the site uses 400 and 350); the heavier half of the
  axis, which nothing uses, is dropped and the lighter half is untouched;
- the optical size axis in full.

Run after a change of the texts that brings a new character (the unit test says which):
    pip install fonttools brotli
    python scripts/subset-fonts.py
"""

import copy
import json
import pathlib
import re
import shutil

from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

ROOT = pathlib.Path(__file__).resolve().parent.parent
NEWSREADER = ROOT / 'node_modules/@fontsource-variable/newsreader/files'
PLEX = ROOT / 'node_modules/@fontsource/ibm-plex-mono/files'
OUT = ROOT / 'src/fonts'

# characters the site may show: everything in its sources, and a margin for small text edits
SOURCES = ['src/i18n', 'src/plotter', 'src/data', 'src/layouts', 'src/pages', 'src/components']
SAFETY = set(range(0x20, 0x7F)) | set(range(0xA0, 0x100))
SAFETY |= {ord(c) for c in 'ĄąĆćĘęŁłŃńŚśŹźŻżĲĳŒœ'}
SAFETY |= {ord(c) for c in '‐‑–—‘’‚“”„†‡•…‰′″‹›€™←↑→↓−×÷≈≠≤≥'}


def site_characters():
    chars = set()
    for folder in SOURCES:
        path = ROOT / folder
        if not path.exists():
            continue
        for file in sorted(path.rglob('*')):
            if file.suffix in {'.ts', '.astro', '.mjs', '.css', '.json'}:
                chars |= {ord(c) for c in file.read_text(encoding='utf-8')}
    chars |= SAFETY
    # upper and lower case of every letter (text-transform: uppercase is used)
    for cp in list(chars):
        for variant in (chr(cp).upper(), chr(cp).lower()):
            if len(variant) == 1:
                chars.add(ord(variant))
    return {cp for cp in chars if cp >= 0x20}


def declared_ranges(*css_files):
    """The unicode-range Fontsource declares for each of its files: a file only ever serves the
    characters of its own range (the space, for one, is in several files but served by latin)."""
    out = {}
    for css in css_files:
        for block in re.findall(r'@font-face\s*{([^}]*)}', css.read_text(encoding='utf-8')):
            src = re.search(r'url\(\./files/([^)]+?\.woff2)\)', block)
            rng = re.search(r'unicode-range:\s*([^;]+);', block)
            if not (src and rng):
                continue
            cps = set()
            for part in rng.group(1).split(','):
                part = part.strip()[2:]
                if '-' in part:
                    a, b = part.split('-')
                    cps.update(range(int(a, 16), int(b, 16) + 1))
                else:
                    cps.add(int(part, 16))
            out[src.group(1)] = cps
    return out


def ranges(codepoints):
    out, run = [], None
    for cp in sorted(codepoints):
        if run and cp == run[1] + 1:
            run[1] = cp
        else:
            if run:
                out.append(run)
            run = [cp, cp]
    if run:
        out.append(run)
    return ','.join(f'U+{a:04X}' if a == b else f'U+{a:04X}-{b:04X}' for a, b in out)


def sources(paths, variable):
    parts = []
    for p in paths:
        if p.suffix == '.woff':
            fmt = "format('woff')"
        else:
            fmt = "format('woff2-variations')" if variable else "format('woff2')"
        parts.append(f'url(./{p.name}) {fmt}')
    return ', '.join(parts)


def exact_variations(font, source, limit):
    """Removing part of the weight axis makes fontTools write out every point of the remaining
    outline variations as a rounded number, where the font stored few points and the browser
    interpolates the rest exactly: a shift of a fraction of a pixel. So the variations that stay
    are copied back from the source untouched. That is exact because every weight region of the
    font lies on one side of the default weight (checked here): fixed at the default, nothing
    that depends on the weight remains; with the light half kept, the light-side regions stay
    as they were, since the light half of the axis is not rescaled."""
    original = TTFont(source)['gvar'].variations
    for glyph, tuples in original.items():
        for t in tuples:
            w = t.axes.get('wght')
            if w and w[0] < 0 < w[2]:
                raise SystemExit(f'{source.name}, {glyph}: a weight region spans the default weight; an exact copy is not possible')
    pinned = not isinstance(limit, tuple)
    gvar = font['gvar']
    for glyph in gvar.variations:
        gvar.variations[glyph] = [
            copy.deepcopy(t) for t in original[glyph] if 'wght' not in t.axes or (not pinned and t.axes['wght'][1] < 0)
        ]


def trim(source, target, wanted, axes=None, flavors=('woff2',)):
    # the original's timestamp is kept, so the same sources always give the same files
    font = TTFont(source, recalcTimestamp=False)
    if axes:
        # no new overlap flags; the outline variations that stay are then copied back exactly
        font = instancer.instantiateVariableFont(
            font, axes, optimize=False, overlap=instancer.OverlapMode.KEEP_AND_DONT_SET_FLAGS
        )
        exact_variations(font, source, axes['wght'])
    font.recalcTimestamp = False
    options = subset.Options()
    options.layout_features = ['*']
    options.name_IDs = ['*']
    options.name_languages = ['*']
    options.notdef_outline = True
    options.hinting = True
    options.glyph_names = False
    options.drop_tables = []
    sub = subset.Subsetter(options)
    sub.populate(unicodes=sorted(wanted))
    sub.subset(font)
    written = []
    for flavor in flavors:
        font.flavor = flavor
        path = target.with_suffix('.' + flavor)
        font.save(path)
        written.append(path)
    return written


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    # files of an earlier run, so that a subset the site no longer needs does not linger
    for old in list(OUT.glob('newsreader-*.woff2')) + list(OUT.glob('plex-mono-*.woff*')):
        old.unlink()
    keep = site_characters()
    declared = declared_ranges(
        NEWSREADER.parent / 'opsz.css',
        NEWSREADER.parent / 'opsz-italic.css',
        PLEX.parent / '400.css',
        PLEX.parent / '500.css',
    )
    faces, coverage, report = [], {}, []
    # Plex Mono's latin files stay as they are: trimming them would save under 2 KB each
    plan = [
        # family, style, weight descriptor, source stem, output stem, axes, formats, copied as is
        ('Newsreader Variable', 'normal', '400', NEWSREADER / 'newsreader-{s}-opsz-normal.woff2', 'newsreader-{s}', {'wght': 400}, ('woff2',), ()),
        ('Newsreader Variable', 'italic', '200 400', NEWSREADER / 'newsreader-{s}-opsz-italic.woff2', 'newsreader-{s}-italic', {'wght': (200, 400)}, ('woff2',), ()),
        ('IBM Plex Mono', 'normal', '400', PLEX / 'ibm-plex-mono-{s}-400-normal.woff2', 'plex-mono-{s}-400', None, ('woff2', 'woff'), ('latin',)),
        ('IBM Plex Mono', 'normal', '500', PLEX / 'ibm-plex-mono-{s}-500-normal.woff2', 'plex-mono-{s}-500', None, ('woff2', 'woff'), ('latin',)),
    ]
    for family, style, weight, source, stem, axes, flavors, as_is in plan:
        key = f'{family} {style} {weight}'
        coverage[key] = {'kept': [], 'available': []}
        # in Fontsource's order, latin last: Safari takes the face declared last as the font's
        # main one (its underline skips around descenders only with the right file there)
        for script in ('cyrillic-ext', 'cyrillic', 'greek', 'vietnamese', 'latin-ext', 'latin'):
            src = pathlib.Path(str(source).format(s=script))
            if not src.exists():
                continue
            # what this file served before: its characters within its declared range
            available = set(TTFont(src).getBestCmap()) & declared[src.name]
            coverage[key]['available'] += sorted(available)
            wanted = keep & available
            if not wanted:
                continue
            if script in as_is:
                # the original files, served for their original range
                written = []
                for flavor in flavors:
                    target = (OUT / stem.format(s=script)).with_suffix('.' + flavor)
                    shutil.copyfile(src.with_suffix('.' + flavor), target)
                    written.append(target)
                coverage[key]['kept'] += sorted(available)
                wanted = declared[src.name]
            else:
                written = trim(src, OUT / stem.format(s=script), wanted, axes, flavors)
                coverage[key]['kept'] += sorted(wanted)
            urls = sources(written, family.startswith('Newsreader'))
            faces.append(
                f"/* {family}, {style} {weight}, {script}: {len(wanted)} characters */\n"
                f"@font-face {{\n  font-family: '{family}';\n  font-style: {style};\n  font-display: swap;\n"
                f"  font-weight: {weight};\n  src: {urls};\n  unicode-range: {ranges(wanted)};\n}}\n"
            )
            for p in written:
                report.append(f'{p.name}: {src.stat().st_size if p.suffix == ".woff2" else "-"} -> {p.stat().st_size} bytes')
    header = '/* Made by scripts/subset-fonts.py from the Fontsource files; do not edit by hand. */\n\n'
    (OUT / 'fonts.css').write_text(header + '\n'.join(faces), encoding='utf-8', newline='\n')
    for key in coverage:
        coverage[key] = {k: sorted(set(v)) for k, v in coverage[key].items()}
    (OUT / 'coverage.json').write_text(json.dumps(coverage), encoding='utf-8')
    print('\n'.join(report))


if __name__ == '__main__':
    main()
