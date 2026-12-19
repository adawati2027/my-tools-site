(function (SR) {
  var GL_DEFAULT = true;
  var q = location.search, want = /[?&]gl=(force|1)/.test(q) || (GL_DEFAULT && !/[?&]gl=0/.test(q));
  SR.glWant = want; if (!want) return;
  ['three-lite.js?v=1', 'sr-gl-tex.js?v=2', 'sr-gl-models.js?v=3', 'sr-gl-house.js?v=2', 'sr-gl-core.js?v=2', 'sr-gl-world.js?v=1', 'sr-gl-inst.js?v=2', 'sr-gl-actors.js?v=2'].forEach(function (f) { document.write('<script src="jo/games/snow-rush/' + f + '"><\/script>'); });
})(window.SR = window.SR || {});
