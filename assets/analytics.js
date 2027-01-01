// PostHog web analytics, EU servers. Cookieless: nothing is stored in the visitor's browser.
// The project token is public by design. Only the live domain sends data.
(() => {
const TOKEN = 'phc_vrWiJTSh5tBztYDLbXN47M7ABRxiSxy7RBX34afgDfKq';
if (location.hostname !== 'www.inverence-llull.com') return;
!function(t,e){var o,n,p,r;e.__SV||(window.posthog && window.posthog.__loaded)||(window.posthog=e,e._i=[],e.init=function(i,s,a){function g(t,e){var o=e.split(".");2==o.length&&(t=t[o[0]],e=o[1]),t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}}p||((p=t.createElement("script")).type="text/javascript",p.crossOrigin="anonymous",p.async=!0,p.src=s.api_host.replace(".i.posthog.com","-assets.i.posthog.com")+"/static/array.js",p.onerror=function(){p=null},(r=t.getElementsByTagName("script")[0]).parentNode.insertBefore(p,r));var u=e;for(void 0!==a?u=e[a]=[]:a="posthog",u.people=u.people||[],o="init capture register set_config captureException debug".split(" "),n=0;n<o.length;n++)g(u,o[n]);e._i.push([i,s,a])},e.__SV=1)}(document,window.posthog||[]);
posthog.init(TOKEN, {
  api_host: 'https://eu.i.posthog.com',
  defaults: '2026-08-30',
  cookieless_mode: 'always',
  person_profiles: 'never',
  disable_session_recording: true,
  disable_surveys: true
});
const page = document.body.dataset.page, lang = document.documentElement.lang;
const send = (name, props) => posthog.capture(name, {page, lang, ...props});
const once = new Set();
document.addEventListener('click', e => {
  const a = e.target.closest('a, button');
  if (!a) return;
  if (a.matches('a[href^="mailto:"]')) send('contact_clicked', {placement: a.closest('[data-section]')?.dataset.section});
  else if (a.dataset.ask) send('ask_demo_used', {scenario: a.dataset.ask});
  else if (a.id === 'best') send('simulator_best_split_clicked');
  else if (a.id === 'b-total' || a.id === 'b-split') send('sales_chart_view_changed', {view: a.id.slice(2)});
  else if (a.hreflang) send('language_changed', {to: a.hreflang});
});
document.addEventListener('change', e => {
  if (e.target.type !== 'range') return;
  if (e.target.id === 'hist') { if (!once.has('hist')) { once.add('hist'); send('bayes_demo_used'); } return; }
  if (e.target.id.startsWith('price-')) { if (!once.has('price')) { once.add('price'); send('price_demo_used'); } return; }
  const channel = e.target.id.slice(2);
  if (!once.has(channel)) { once.add(channel); send('simulator_slider_moved', {channel}); }
});
const seen = new IntersectionObserver(list => list.forEach(x => {
  if (!x.isIntersecting) return;
  seen.unobserve(x.target);
  send('section_viewed', {section: x.target.dataset.section});
}), {rootMargin: '-40% 0px -40% 0px'});
document.querySelectorAll('[data-section]').forEach(s => seen.observe(s));
})();
