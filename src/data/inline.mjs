// The two small scripts that must run before the page is shown, written here once. The page and
// the content security policy both take them from this file (astro.config.mjs computes their
// hashes from it), so they cannot drift apart.
// The plotter flag script sits at the top of the body, under the policy, which allows it by its
// hash. The language script sits at the very top of the head, above the policy: there it runs
// before any font starts to load, so a redirect to another language never cuts a font download
// short (Firefox reports that as an error). The policy does not cover it.

// Every reader gets the version in the first of their browser's languages that the site has,
// unless they picked one in the switch before. Other languages stay where they are.
// Search engines are never sent away, so each version stays in their index. Nor are Google's
// test tools (URL inspection in Search Console, the Rich Results Test), which read a page as
// its crawler does but name no "bot" in their user agent: they test the version they are given.
// The visit counter (src/data/counter.mjs) hears of the move: the page that sends the reader on is
// not counted, and the page they arrive at gets the address they came from, which the browser
// would otherwise give as this site itself.
export const languageScript = (lang) =>
  `(function(){var lang=${JSON.stringify(lang)};var gc=window.goatcounter=window.goatcounter||{};try{var from=sessionStorage.getItem('referrer');if(from!==null){sessionStorage.removeItem('referrer');gc.referrer=from;}}catch(e){}try{if(!/bot|crawl|spider|slurp|lighthouse|inspectiontool|googleother/i.test(navigator.userAgent)){var want=localStorage.getItem('lang');if(want!=='en'&&want!=='pl'&&want!=='nl'){want=null;var list=navigator.languages||[navigator.language];for(var i=0;i<list.length&&!want;i++){var code=String(list[i]).slice(0,2).toLowerCase();if(code==='en'||code==='pl'||code==='nl')want=code;}}if(want&&want!==lang){gc.no_onload=true;try{sessionStorage.setItem('referrer',document.referrer);}catch(e){}location.replace((want==='en'?'/':'/'+want+'/')+location.search+location.hash);}}}catch(e){}})();`;

// The drawings are plotted by the page script and wait for it. If it cannot run (a very old
// browser), they are shown finished once the page has loaded, instead of staying blank.
export const plotterFlagScript = `(function(){var d=document.documentElement;d.classList.add('js');window.addEventListener('load',function(){if(!d.hasAttribute('data-plotter'))d.classList.remove('js');});})();`;

export const inlineScripts = [...['en', 'pl', 'nl'].map(languageScript), plotterFlagScript];
