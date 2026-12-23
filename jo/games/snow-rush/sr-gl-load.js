(function (SR) {
  var GL_DEFAULT = true, B = 'jo/games/snow-rush/', ld = function (f) { document.write('<script src="' + B + f + '"><\/script>'); };
  var q = location.search, want = /[?&]gl=(force|1)/.test(q) || (GL_DEFAULT && !/[?&]gl=0/.test(q));
  ld('sr-gl-cities.js?v=6');
  SR.glWant = want; if (!want) return;
  ['three-lite.js?v=2', 'sr-gl-tex.js?v=6', 'sr-gl-models.js?v=10', 'sr-gl-trad.js?v=4', 'sr-gl-trees.js?v=1', 'sr-gl-house.js?v=3', 'sr-gl-town.js?v=1', 'sr-gl-styles.js?v=2', 'sr-gl-gen.js?v=2', 'sr-gl-lm.js?v=1', 'sr-gl-lm2.js?v=1', 'sr-gl-lm3.js?v=1', 'sr-gl-lm4.js?v=2', 'sr-gl-lm5.js?v=2', 'sr-gl-lm6.js?v=3', 'sr-gl-lm7.js?v=2', 'sr-gl-lm8.js?v=1', 'sr-gl-lm9.js?v=2', 'sr-gl-lmx.js?v=1', 'sr-gl-core.js?v=14', 'sr-gl-post.js?v=1', 'sr-gl-world.js?v=5', 'sr-gl-inst.js?v=10', 'sr-gl-actors.js?v=5'].forEach(ld);
})(window.SR = window.SR || {});
