/* Snow Rush WebGL — landmark factory (after the sr-gl-lm*.js parts register builders) */
(function (SR) {
'use strict';
var T3 = window.THREE, M = SR.glm; if (!T3 || !M || !M.town || !M.town.LM) return;
var T = M.town, HB = M.HB, cache = {};
T.landmark = function (id) {
  if (cache[id]) return cache[id];
  var fn = T.LM.B[id]; if (!fn) return null;
  T.P.setSeed(id.length * 57 + 11); var b = new HB(id.length * 13 + 5); fn(b);
  var g = b.build(), p = g.attributes.position, i, mx = -1e9, Mx = -1e9, Mz = -1e9, My = 0;
  for (i = 0; i < p.count; i++) { mx = Math.max(mx, Math.abs(p.getX(i))); Mz = Math.max(Mz, Math.abs(p.getZ(i))); My = Math.max(My, p.getY(i)); }
  return cache[id] = { geo: g, tris: p.count / 3, H: My, w: mx, d: Mz };
};
})(window.SR = window.SR || {});
