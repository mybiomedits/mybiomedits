/* Visitor statistics for pages that do not load site.js: <script src="../assets/counter.js" async></script>
   A page with a Content-Security-Policy also needs https://mylabsite1.goatcounter.com in connect-src.
   goatcounter.js beside this file is an unmodified copy of https://gc.zgo.at/count.js (ISC license). */
(function () {
  'use strict';
  if (location.hostname !== 'lab.yzd.my.id') return;
  window.goatcounter = { path: function (p) { return p.replace(/index\.html$/, ''); } };
  var s = document.createElement('script'); s.async = true; s.src = new URL('goatcounter.js', document.currentScript.src).href;
  s.dataset.goatcounter = 'https://mylabsite1.goatcounter.com/count'; document.head.appendChild(s);
})();
