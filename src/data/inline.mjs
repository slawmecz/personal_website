// The two small scripts that must run before the page is shown. They are written here, once,
// because the content security policy (astro.config.mjs) lists the exact hash of each of them;
// the page and the policy both take them from this file, so they cannot drift apart.

// Every reader gets the version in the first of their browser's languages that the site has,
// unless they picked one in the switch before. Other languages stay where they are.
// Search engines are never sent away, so each version stays in their index.
export const languageScript = (lang) =>
  `(function(){var lang=${JSON.stringify(lang)};try{if(!/bot|crawl|spider|slurp|lighthouse/i.test(navigator.userAgent)){var want=localStorage.getItem('lang');if(want!=='en'&&want!=='pl'&&want!=='nl'){want=null;var list=navigator.languages||[navigator.language];for(var i=0;i<list.length&&!want;i++){var code=String(list[i]).slice(0,2).toLowerCase();if(code==='en'||code==='pl'||code==='nl')want=code;}}if(want&&want!==lang)location.replace((want==='en'?'/':'/'+want+'/')+location.search+location.hash);}}catch(e){}})();`;

// The drawings are plotted by the page script and wait for it. If it cannot run (a very old
// browser), they are shown finished once the page has loaded, instead of staying blank.
export const plotterFlagScript = `(function(){var d=document.documentElement;d.classList.add('js');window.addEventListener('load',function(){if(!d.hasAttribute('data-plotter'))d.classList.remove('js');});})();`;

export const inlineScripts = [...['en', 'pl', 'nl'].map(languageScript), plotterFlagScript];
