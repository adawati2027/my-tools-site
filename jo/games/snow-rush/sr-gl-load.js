(function (SR) {
  var GL_DEFAULT = false;
  var q = location.search, want = /[?&]gl=(force|1)/.test(q) || (GL_DEFAULT && !/[?&]gl=0/.test(q));
  SR.glWant = want; if (!want) return;
  ['three-lite.js?v=1', 'sr-gl-models.js?v=1', 'sr-gl-core.js?v=1', 'sr-gl-world.js?v=1', 'sr-gl-inst.js?v=1', 'sr-gl-actors.js?v=1'].forEach(function (f) { document.write('<script src="jo/games/snow-rush/' + f + '"><\/script>'); });
})(window.SR = window.SR || {});
