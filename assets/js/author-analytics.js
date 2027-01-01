(() => {
  'use strict';
  const panel = document.querySelector('[data-author-analytics]');
  const prefs = document.querySelector('[data-author-preferences]');
  const GA = 'G-TEVD0VZ08K';
  const GTM = 'GTM-5GHZCVBT';
  const KEY = 'chadogrant.analytics.consent.v1';
  const ORIGIN = 'https://cog-tech.github.io';
  const BASE = '/chadogrant/';
  const PAGES = /^\/chadogrant\/(?:|(?:about|books|articles|videos|media|scope-report|marathon-macro|dawn-archives)\/|(?:books|articles|videos|media)\/[a-z0-9][a-z0-9-]*\/)$/;
  const EXCLUDED = /(?:^|[\/\-])(?:template|private|draft|contact|privacy|terms|checkout|account|login|admin|sample|preview|download)(?:[\/\-]|$)/i;
  const denied = {analytics_storage:'denied', ad_storage:'denied', ad_user_data:'denied', ad_personalization:'denied'};
  const granted = {...denied, analytics_storage:'granted'};
  if (!panel || !prefs || window.top !== window.self || window.__authorAnalytics) return;
  if (location.origin !== ORIGIN || !location.pathname.startsWith(BASE)) return;
  window.__authorAnalytics = true;
  const blocked = navigator.globalPrivacyControl === true || ['1','yes'].includes(navigator.doNotTrack) || ['1','yes'].includes(window.doNotTrack) || ['1','yes'].includes(navigator.msDoNotTrack);
  const canonical = document.querySelector('link[rel="canonical"]');
  const robots = document.querySelector('meta[name="robots"]');
  const intended = panel.dataset.route;
  const publicPage = PAGES.test(location.pathname) && !EXCLUDED.test(location.pathname) && intended === location.pathname && canonical?.href === ORIGIN + intended && !/noindex/i.test(robots?.content || '') && !location.search && !location.hash;
  let choice = null, loaded = false;
  try { choice = localStorage.getItem(KEY); } catch { return; }
  const store = value => { try { localStorage.setItem(KEY, value); choice=value; return true; } catch { return false; } };
  function show(visible, focus=false) {
    panel.hidden = !visible; prefs.setAttribute('aria-expanded', String(visible));
    if (visible && focus) panel.querySelector('[data-author-choice="declined"]')?.focus({preventScroll:true});
  }
  function eraseOwnCookies() {
    for (const entry of document.cookie.split(';')) {
      const name=entry.split('=')[0].trim();
      if (!/^cogauthor_(?:ga|ga_[A-Z0-9]+)$/.test(name)) continue;
      document.cookie=`${name}=; Max-Age=0; Path=/chadogrant; Secure; SameSite=Lax`;
      document.cookie=`${name}=; Max-Age=0; Path=/chadogrant/; Secure; SameSite=Lax`;
      document.cookie=`${name}=; Max-Age=0; Path=/chadogrant; Domain=cog-tech.github.io; Secure; SameSite=Lax`;
      document.cookie=`${name}=; Max-Age=0; Path=/chadogrant/; Domain=cog-tech.github.io; Secure; SameSite=Lax`;
    }
  }
  function stop() {
    window['ga-disable-'+GA]=true;
    if (loaded && typeof window.gtag==='function') window.gtag('consent','update',denied);
    eraseOwnCookies();
    if (loaded) location.reload();
  }
  function start() {
    if (blocked || !publicPage || loaded || choice !== 'accepted' || location.search || location.hash || window.dataLayer || window.gtag) return;
    loaded=true;
    window['ga-disable-'+GA]=false;
    window.dataLayer=[];
    window.gtag=function(){window.dataLayer.push(arguments);};
    window.gtag('consent','default',denied);
    window.gtag('set',{ads_data_redaction:true,allow_google_signals:false,allow_ad_personalization_signals:false,page_location:ORIGIN+intended,page_referrer:'about:blank',cookie_prefix:'cogauthor',cookie_path:'/chadogrant',cookie_domain:'none',cookie_flags:'SameSite=Lax;Secure'});
    window.gtag('consent','update',granted);
    window.gtag('js',new Date());
    window.dataLayer.push({'gtm.start':Date.now(),event:'gtm.js'});
    const script=document.createElement('script');
    script.async=true; script.id='author-google-tag-manager'; script.referrerPolicy='no-referrer';
    script.src='https://www.googletagmanager.com/gtm.js?id='+GTM;
    document.head.appendChild(script);
  }
  if (blocked) { stop(); return; }
  const footer=document.querySelector('.site-footer__copy'); if (footer) footer.appendChild(prefs);
  prefs.hidden=false;
  prefs.addEventListener('click',()=>show(panel.hidden,true));
  for (const button of panel.querySelectorAll('[data-author-choice]')) button.addEventListener('click',()=>{
    if (!store(button.dataset.authorChoice)) return;
    show(false); prefs.focus({preventScroll:true});
    if (choice==='accepted') start(); else stop();
  });
  panel.addEventListener('keydown',e=>{if(e.key==='Escape'){show(false);prefs.focus();}});
  window.addEventListener('storage',e=>{if(e.key!==KEY) return;choice=e.newValue;show(false);if(choice!=='accepted')stop();else start();});
  window.addEventListener('pageshow',e=>{if(e.persisted) { try { if(localStorage.getItem(KEY)!==choice) location.reload(); } catch { stop(); } }});
  window.addEventListener('hashchange',()=>{if(loaded && location.hash) stop();});
  if(choice==='accepted') start(); else if(choice==='declined') stop(); else if(publicPage) show(true);
})();
