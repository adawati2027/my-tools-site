/* Snow Rush WebGL adapter — core: renderer, camera (matches 2D projection), lights, sky, mountains, quality, fallback hooks */
(function (SR) {
'use strict';
var T3 = window.THREE; if (!T3) return;
var ZP = 3.8, ZFAR = 76, RW = 1.62, LW = 1.05, PI = Math.PI;
var G = SR.gl = { mods: [], q: 2, W: 0, H: 0, dpr: 1, baseDpr: 1, dx: 0, dy: 0, on: false, lost: false, T3: T3, C: { ZP: ZP, ZFAR: ZFAR, RW: RW, LW: LW }, S: null, onFail: null };
var U = G.uni = { uTime: { value: 0 }, uTrav: { value: 0 }, uCurve: { value: 0 }, uEmK: { value: 1 }, uTun: { value: 0 }, uNight: { value: 0 } };
var renderer, scene, camera, sun, fill, hemi, skyMesh, skyU, mtn = [], sunDir = new T3.Vector3(), tmpV = new T3.Vector3(), tmpC = new T3.Color();
function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
function mix(a, b, t) { return a + (b - a) * t; }
G.clamp = clamp; G.mix = mix;
G.col = function (arr, tgt) { return (tgt || new T3.Color()).setRGB(arr[0] / 255, arr[1] / 255, arr[2] / 255, T3.SRGBColorSpace); };
G.v3 = function (arr, tgt) { return (tgt || new T3.Vector3()).set(arr[0] / 255, arr[1] / 255, arr[2] / 255); };
G.reg = function (m) { G.mods.push(m); };

var RISE_FN = 'uniform float uTrav;vec2 riseF(float d){float w=d+uTrav;float r=smoothstep(8.,46.,d);return r*vec2(3.6*(sin(w*.043+.8)*.7+sin(w*.097)*.3),1.9*(sin(w*.083)*.6+sin(w*.19+1.7)*.4));}';
var RISE_PV = '#include <project_vertex>\n{vec2 rz_=riseF(-mvPosition.z);mvPosition.xy+=rz_;gl_Position=projectionMatrix*mvPosition;}';
G.RISE_FN = RISE_FN; G.RISE_PV = RISE_PV;
G.KCAM = 1.28;
G.rise = function (d, trav, out) {
  var w = d + trav, r = Math.min(1, Math.max(0, (d - 8) / 38)); r = r * r * (3 - 2 * r); out = out || [0, 0];
  out[0] = r * 3.6 * (Math.sin(w * 0.043 + 0.8) * 0.7 + Math.sin(w * 0.097) * 0.3); out[1] = r * 1.9 * (Math.sin(w * 0.083) * 0.6 + Math.sin(w * 0.19 + 1.7) * 0.4); return out;
};
var PJ = [0, 0], PO = [0, 0];
G.proj = function (cam, wx, wy, z, trav) { var s = cam.f / z; G.rise(z, trav, PO); PJ[0] = cam.W / 2 + (wx - cam.camX + PO[0]) * s; PJ[1] = G.horG + (G.camHG - wy - PO[1]) * s; return PJ; };
G.patchRise = function (m) {
  var ob = m.onBeforeCompile, ck = m.customProgramCacheKey;
  m.onBeforeCompile = function (sh) { if (ob) ob(sh); sh.uniforms.uTrav = U.uTrav; sh.vertexShader = RISE_FN + '\n' + sh.vertexShader.replace('#include <project_vertex>', RISE_PV); };
  m.customProgramCacheKey = function () { return (ck ? ck.call(m) : '') + 'R'; };
  return m;
};
G.patchEm = function (m) {
  m.onBeforeCompile = function (sh) {
    sh.uniforms.uEmK = U.uEmK;
    sh.vertexShader = 'attribute float aEm;varying float vEm;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vEm = aEm;');
    sh.fragmentShader = 'varying float vEm;uniform float uEmK;\n' + sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += vColor.rgb * vEm * uEmK;');
  };
  m.customProgramCacheKey = function () { return 'em'; };
  return m;
};
G.rimC = { value: new T3.Color() };
G.patchRim = function (m, k) {
  m.onBeforeCompile = function (sh) {
    sh.uniforms.uEmK = U.uEmK; sh.uniforms.uRimC = G.rimC; sh.uniforms.uRimK = { value: k };
    sh.vertexShader = 'attribute float aEm;varying float vEm;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vEm = aEm;');
    sh.fragmentShader = 'varying float vEm;uniform float uEmK,uRimK;uniform vec3 uRimC;\n' + sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += vColor.rgb * vEm * uEmK + uRimC * uRimK * pow(1. - clamp(dot(normal, normalize(vViewPosition)), 0., 1.), 2.6);');
  };
  m.customProgramCacheKey = function () { return 'emrim' + k; };
  return m;
};
G.coatU = { value: 1.6 };
G.patchCoat = function (m, k) {
  G.patchRim(m, 0.22);
  var ob = m.onBeforeCompile;
  m.onBeforeCompile = function (sh) {
    ob(sh); sh.uniforms.uSkyR = G.rimC; sh.uniforms.uCoat = G.coatU;
    sh.fragmentShader = 'uniform vec3 uSkyR;uniform float uCoat;\n' + sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n{vec3 Vn=normalize(vViewPosition);float fr=pow(1.-clamp(dot(normal,Vn),0.,1.),3.);vec3 Rf=reflect(-Vn,normal);vec3 Lw=normalize(directionalLights[0].direction);float sp=pow(max(dot(Rf,Lw),0.),64.);float sk=smoothstep(-.3,.7,Rf.y);vec3 env=mix(uSkyR*.5,uSkyR*1.5+vec3(.05,.07,.1),sk);totalEmissiveRadiance+=uCoat*(env*(.1+.75*fr)+directionalLights[0].color*sp*.9);}');
  };
  m.customProgramCacheKey = function () { return 'coat'; };
  return m;
};
G.lambert = function (o) {
  var m = G.patchRise(G.patchEm(new T3.MeshLambertMaterial(Object.assign({ vertexColors: true }, o || {})))), ob = m.onBeforeCompile, ck = m.customProgramCacheKey;
  m.onBeforeCompile = function (sh) {
    ob(sh);
    sh.vertexShader = 'varying float vWY;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nvWY=mvPosition.y+cameraPosition.y;');
    sh.fragmentShader = 'varying float vWY;\n' + sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb*=mix(.64,1.,smoothstep(0.,1.6,vWY));');
  };
  m.customProgramCacheKey = function () { return ck.call(m) + 'A'; };
  return m;
};

G.glossy = function (o) {
  var m = G.lambert(o), ob = m.onBeforeCompile, ck = m.customProgramCacheKey;
  m.onBeforeCompile = function (sh) {
    ob(sh); sh.uniforms.uSkyR = G.rimC;
    sh.fragmentShader = 'uniform vec3 uSkyR;\n' + sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n{vec3 Vn=normalize(vViewPosition);float fr=pow(1.-clamp(dot(normal,Vn),0.,1.),2.4);vec3 Rf=reflect(-Vn,normal);vec3 Lw=normalize(directionalLights[0].direction);float sp=pow(max(dot(Rf,Lw),0.),36.);float sk=smoothstep(-.35,.75,Rf.y);vec3 env=mix(uSkyR*.55,uSkyR*1.35+vec3(.06,.08,.1),sk);totalEmissiveRadiance+=env*(.22+.62*fr)+directionalLights[0].color*sp*1.1;}');
  };
  m.customProgramCacheKey = function () { return ck.call(m) + 'G'; };
  return m;
};

G.probe = function () {
  var force = /[?&]gl=force/.test(location.search);
  if (/[?&]gl=0/.test(location.search)) return false;
  if (!force && !/[?&]gl=1/.test(location.search)) { try { var sv = localStorage.getItem('sr_gl'); if (sv) { var ts = +sv.split(':')[1] || 0; if (ts && Date.now() - ts < 12e5) return false; localStorage.removeItem('sr_gl'); } } catch (e) {} }
  try {
    var c = document.createElement('canvas'), gl = c.getContext('webgl2', { failIfMajorPerformanceCaveat: !force, powerPreference: 'high-performance' });
    if (!gl) return false;
    if (gl.getParameter(gl.MAX_TEXTURE_SIZE) < 4096 || gl.getParameter(gl.MAX_VERTEX_ATTRIBS) < 12) return false;
    var x = gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext();
    return true;
  } catch (e) { return false; }
};

G.init = function (stage, before, dpr) {
  var cvs = document.createElement('canvas'); cvs.id = 'srGL'; cvs.setAttribute('aria-hidden', 'true');
  cvs.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;display:block;pointer-events:none';
  stage.insertBefore(cvs, before || stage.firstChild); G.canvas = cvs;
  renderer = G.renderer = new T3.WebGLRenderer({ canvas: cvs, antialias: dpr < 1.6, alpha: false, stencil: false, powerPreference: 'high-performance' });
  renderer.outputColorSpace = T3.SRGBColorSpace; renderer.toneMapping = T3.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.9;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = T3.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = true;
  cvs.addEventListener('webglcontextlost', function (e) { e.preventDefault(); G.lost = true; if (G.onFail) G.onFail('lost'); }, false);
  scene = G.scene = new T3.Scene(); scene.fog = new T3.FogExp2(0xcdeaff, 0.016);
  camera = G.camera = new T3.PerspectiveCamera(50, 1, 0.5, 280); camera.matrixAutoUpdate = true;
  sun = G.sun = new T3.DirectionalLight(0xffffff, 3); sun.castShadow = true;
  var sc = sun.shadow.camera; sc.left = -22; sc.right = 22; sc.top = 22; sc.bottom = -22; sc.near = 1; sc.far = 130;
  sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03; sun.shadow.radius = 2.2; sun.shadow.mapSize.set(2048, 2048);
  scene.add(sun); scene.add(sun.target);
  fill = G.fill = new T3.DirectionalLight(0xffffff, 1); fill.position.set(0.3, 0.45, 1); scene.add(fill); scene.add(fill.target);
  hemi = G.hemi = new T3.HemisphereLight(0xbfe0ff, 0xdbe8ff, 1.5); scene.add(hemi);
  buildSky(); buildMountains(); buildOverlay();
  G.baseDpr = dpr || 1; renderer.setPixelRatio(G.baseDpr);
  G.mods.forEach(function (m) { if (m.init) m.init(G); });
  G.on = true; G.setQuality(G.q);
  return true;
};

G.resize = function (W, H, dpr) {
  G.W = W; G.H = H; G.baseDpr = dpr; if (!renderer) return;
  renderer.setPixelRatio(G.pixelRatio()); renderer.setSize(W, H, false);
  G.canvas.style.width = W + 'px'; G.canvas.style.height = H + 'px';
  if (skyU) { skyU.uRes.value.set(W, H); }
  G.mods.forEach(function (m) { if (m.resize) m.resize(W, H); });
};
G.pixelRatio = function () { var d = G.baseDpr; if (G.q === 1) d = Math.min(d, 1.5); else if (G.q === 0) d = Math.min(d, 1.15); while (G.W * G.H * d * d > 1.7e6 && d > 0.75) d -= 0.125; if (SR.fx && SR.fx.rs < 1) d = Math.max(0.55, d * SR.fx.rs); return d; };

G.setQuality = function (q) {
  var was = G.q; G.q = q; if (!renderer) return;
  var tier = q >= 2 ? 2048 : q === 1 ? 1024 : 0;
  if (tier === 0) sun.castShadow = false;
  else { sun.castShadow = true; if (sun.shadow.mapSize.x !== tier) { sun.shadow.mapSize.set(tier, tier); if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; } } }
  if (G.W) { renderer.setPixelRatio(G.pixelRatio()); renderer.setSize(G.W, G.H, false); G.canvas.style.width = G.W + 'px'; G.canvas.style.height = G.H + 'px'; }
  G.mods.forEach(function (m) { if (m.quality) m.quality(q, was); });
};

/* ---------- sky ---------- */
var SKY_VS = 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.99999,1.0);}';
var SKY_FS = [
'varying vec2 vUv;uniform vec2 uRes;uniform float uHor,uTime,uNight,uStarA,uSunA,uCloud,uTun,uScroll,uUnit;uniform vec3 uSkyT,uSkyB,uFog,uSun,uTint;uniform vec2 uSunP,uMoonP;',
'float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}',
'float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}',
'float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*vn(p);p=p*2.03+7.1;a*=.5;}return s;}',
'void main(){vec2 p=vec2(vUv.x*uRes.x,(1.-vUv.y)*uRes.y);float g=clamp(p.y/(uHor+4.),0.,1.);',
' vec3 col=mix(uSkyT,uSkyB,pow(g,1.12));col=mix(col,uFog,smoothstep(.6,1.,g)*.75);',
' float hy=p.y/max(uHor,1.);',
' if(uStarA>.02&&hy<.98){vec2 cell=floor(p/9.);float r=h21(cell);if(r>.93){vec2 c=(cell+.5+(vec2(h21(cell+3.1),h21(cell+7.7))-.5)*.5)*9.;float d=length(p-c);float tw=.45+.55*sin(uTime*2.+r*40.);col+=vec3(1.)*smoothstep(1.8,0.,d)*uStarA*tw*(1.-hy*.5);}}',
' float ds=length(p-uSunP),sr=uUnit*.085;',
' if(uSunA>.02){col+=uSun*exp(-ds/(sr*2.4))*.7*uSunA+uSun*exp(-ds/(sr*7.))*.18*uSunA;float dk=smoothstep(sr*1.12,sr*.9,ds);vec3 dc=mix(vec3(1.,.74,.28),vec3(1.,.93,.62),pow(1.-clamp(ds/sr,0.,1.),.7));col=mix(col,dc,dk*uSunA);col+=uSun*vec3(1.,.82,.5)*smoothstep(sr*2.1,sr*1.05,ds)*(1.-dk)*.3*uSunA;}',
' if(uNight>.05){float dm=length(p-uMoonP),mr=sr*.8;col+=vec3(.75,.82,1.)*exp(-dm/(sr*2.6))*.28*uNight;float disc=smoothstep(mr*1.04,mr*.94,dm);float cut=smoothstep(mr*.9,mr*.8,length(p-uMoonP-vec2(mr*.3,-mr*.12)));col=mix(col,vec3(.95,.97,1.),disc*(1.-cut*.9)*uNight);}',
' if(uCloud>.05&&hy<.95){vec2 q=vec2(p.x/uUnit*1.1+uTime*.012-uScroll*.00012*2.,p.y/uUnit*3.4);float n=fbm(q*vec2(1.4,2.6)+vec2(1.7,0.));float band=smoothstep(.0,.12,hy)*(1.-smoothstep(.55,.92,hy));float cl=smoothstep(.5,.78,n)*band*uCloud;float hi=smoothstep(.52,.9,fbm(q*vec2(1.4,2.6)+vec2(1.7,-.35)));vec3 cc=mix(uFog,vec3(1.),(1.-uNight)*.55*(1.-hi*.4));cc=mix(cc*.82,cc,hi);col=mix(col,cc,cl*.62);}',
' col*=mix(vec3(1.),uTint,.55);col*=1.-uTun*.85;',
' col=pow(max(col,0.),vec3(2.2));gl_FragColor=vec4(col,1.);',
' #include <colorspace_fragment>',
'}'].join('\n');
function buildSky() {
  skyU = { uRes: { value: new T3.Vector2(1, 1) }, uHor: { value: 100 }, uTime: { value: 0 }, uNight: { value: 0 }, uStarA: { value: 0 }, uSunA: { value: 1 }, uCloud: { value: 0.8 }, uTun: U.uTun, uScroll: { value: 0 }, uUnit: { value: 400 },
    uSkyT: { value: new T3.Vector3() }, uSkyB: { value: new T3.Vector3() }, uFog: { value: new T3.Vector3() }, uSun: { value: new T3.Vector3() }, uTint: { value: new T3.Vector3(1, 1, 1) }, uSunP: { value: new T3.Vector2() }, uMoonP: { value: new T3.Vector2() } };
  var m = new T3.ShaderMaterial({ vertexShader: SKY_VS, fragmentShader: SKY_FS, uniforms: skyU, depthTest: false, depthWrite: false, fog: false });
  skyMesh = new T3.Mesh(new T3.PlaneGeometry(2, 2), m); skyMesh.frustumCulled = false; skyMesh.renderOrder = -10; scene.add(skyMesh); G.skyU = skyU;
}

/* ---------- screen overlay: vignette, horizon haze, sun shafts, grain ---------- */
var OV_FS = [
'varying vec2 vUv;uniform vec2 uRes,uSunP;uniform float uHor,uTime,uVig,uShaft,uHaze,uGrain,uUnit;uniform vec3 uFog,uSun,uVigC;',
'float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}',
'void main(){vec2 p=vec2(vUv.x*uRes.x,(1.-vUv.y)*uRes.y);vec2 q=(vUv-.5)*vec2(uRes.x/uRes.y,1.);',
' float vg=smoothstep(.28,.98,length(q*vec2(.82,1.)));float a=vg*uVig;vec3 rgb=uVigC*a;',
' float hy=(p.y-uHor)/uUnit;float hz=exp(-hy*hy*70.)*uHaze;rgb+=uFog*hz;a+=hz*(1.-a);',
' if(uShaft>.001){vec2 d=p-uSunP;float r=length(d)/uUnit;float an=atan(d.y,d.x);float ray=.5+.5*sin(an*7.+sin(an*3.+uTime*.1)*1.5);ray=ray*ray*(.7+.3*sin(an*13.-uTime*.05));',
'  float fall=exp(-r*1.25)*smoothstep(0.,.18,r);rgb+=uSun*ray*fall*uShaft*.2;rgb+=uSun*exp(-r*r*2.4)*uShaft*.16;',
'  vec2 cen=uRes*.5;vec2 dir=cen-uSunP;float vis=smoothstep(1.25,.45,length((uSunP-cen)/uRes)*2.)*uShaft;',
'  for(int i=0;i<3;i++){float fi=float(i);float k=.5+fi*.55;float rr=.05+.035*mod(fi+1.,3.);vec2 gp=uSunP+dir*k;float gd=length(p-gp)/uUnit;',
'   float ring=smoothstep(.012,0.,abs(gd-rr))*.5+smoothstep(rr,rr*.2,gd)*.35;',
'   vec3 gc=mix(uSun,vec3(.7,.85,1.),.35+.3*fi/2.);rgb+=gc*ring*vis*.13;}}',
' float g=(h21(p+fract(uTime)*91.)-.5)*uGrain;rgb+=g*.5*(1.-a);',
' gl_FragColor=vec4(rgb,a);}'].join('\n');
var ovU, ovMesh;
function buildOverlay() {
  ovU = { uRes: { value: new T3.Vector2(1, 1) }, uSunP: { value: new T3.Vector2() }, uHor: { value: 100 }, uTime: { value: 0 }, uVig: { value: 0.32 }, uShaft: { value: 0 }, uHaze: { value: 0 }, uGrain: { value: 0.03 }, uUnit: { value: 400 },
    uFog: { value: new T3.Vector3() }, uSun: { value: new T3.Vector3() }, uVigC: { value: new T3.Vector3(0.04, 0.07, 0.16) } };
  var m = new T3.ShaderMaterial({ vertexShader: SKY_VS.replace('0.99999', '0.0'), fragmentShader: OV_FS, uniforms: ovU, transparent: true, premultipliedAlpha: true, depthTest: false, depthWrite: false, fog: false });
  ovMesh = new T3.Mesh(new T3.PlaneGeometry(2, 2), m); ovMesh.frustumCulled = false; ovMesh.renderOrder = 100; scene.add(ovMesh); G.ovU = ovU;
}

/* ---------- mountains ---------- */
var MT_FS = 'uniform vec3 uRock,uCap,uFog,uTint;uniform float uHaze,uTun,uNight;varying vec3 vC;varying vec3 vP;\nfloat mh(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float mv(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mh(i),mh(i+vec2(1,0)),f.x),mix(mh(i+vec2(0,1)),mh(i+vec2(1,1)),f.x),f.y);}\nvoid main(){float g1=mv(vP.xy*vec2(.5,.9))*2.-1.;float g2=mv(vP.xy*vec2(1.9,2.6)+4.)*2.-1.;float gl=g1*.6+g2*.4;float cp=smoothstep(.3,.7,vC.y+gl*.13);vec3 c=mix(uRock,uCap,cp);float rk=1.-cp;c*=mix(.62,1.12,vC.x);c*=1.+rk*gl*.16;c*=1.-rk*.09*smoothstep(.55,.8,sin(vP.y*.8+g1*.6));c=mix(c,c*vec3(.86,.93,1.08),rk*.5);float hz=clamp(.30+.6*(1.-vC.z)+uHaze,0.,1.);c=mix(c,uFog,hz);c*=mix(vec3(1.),uTint,.55);c*=1.-uTun*.85;c=pow(max(c,0.),vec3(2.2));gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}';
var MT_VS = 'varying vec3 vC;varying vec3 vP;void main(){vC=color;vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
function buildMountains() {
  var defs = [{ z: -150, seed: 11, n: 16, spread: 215, hMin: 46, hMax: 74, rMin: 22, rMax: 40, L: 440, par: 0.18, haze: 0.18, key: 'mF', x: 'far' }, { z: -105, seed: 29, n: 14, spread: 150, hMin: 20, hMax: 33, rMin: 14, rMax: 26, L: 304, par: 0.42, haze: 0.0, key: 'mN', x: 'near' }];
  defs.forEach(function (d) {
    var geo = SR.glm.mountains(d.seed, d.n, d.spread, d.hMin, d.hMax, d.rMin, d.rMax);
    var mt = { d: d, meshes: [], u: { uRock: { value: new T3.Vector3() }, uCap: { value: new T3.Vector3() }, uFog: { value: new T3.Vector3() }, uTint: { value: new T3.Vector3(1, 1, 1) }, uHaze: { value: d.haze }, uTun: U.uTun, uNight: U.uNight } };
    var mat = new T3.ShaderMaterial({ vertexShader: MT_VS, fragmentShader: MT_FS, uniforms: mt.u, vertexColors: true, fog: false, side: T3.DoubleSide });
    for (var k = 0; k < 2; k++) { var m = new T3.Mesh(geo, mat); m.frustumCulled = false; m.position.z = d.z; scene.add(m); mt.meshes.push(m); }
    mtn.push(mt);
  });
}

/* ---------- per-frame ---------- */
var shk = { t: 9, amp: 0, prev: 0, ph: 0 };
function updateShake(S, dt) {
  var s = S.shake || 0;
  if (!S.RM && s >= 2.5 && shk.prev < 2.5) { shk.t = 0; shk.amp = Math.min(4, Math.max(1.1, 0.2 * s)); shk.ph = Math.random() * 6; }
  shk.prev = s; shk.t += dt;
  if (shk.t < 0.6) { var e = shk.amp * Math.exp(-shk.t * 9); G.dx = e * Math.sin(shk.t * 38 + shk.ph); G.dy = e * 0.7 * Math.sin(shk.t * 31 + 1 + shk.ph); } else { G.dx = 0; G.dy = 0; }
}

var lastT = 0, c1 = new T3.Color(), c2 = new T3.Color();
G.render = function (S) {
  if (!G.on || G.lost) return false;
  var cam = S.cam, T = S.T, W = cam.W, H = cam.H, f = cam.f, tun = S.tun, night = T.night, nowT = S.time, dt = Math.min(0.1, Math.max(0.001, nowT - lastT)); if (nowT < lastT) dt = 0.016; lastT = nowT;
  G.S = S; updateShake(S, dt);
  var dx = G.dx, dy = G.dy, near = 0.5, far = 280;
  var KC = G.KCAM, horG = cam.hor - (KC - 1) * cam.camH * f / ZP; G.horG = horG; G.camHG = cam.camH * KC;
  camera.position.set(cam.camX, cam.camH * KC, 0); camera.updateMatrixWorld(true);
  camera.projectionMatrix.makePerspective(near * (-W / 2 - dx) / f, near * (W / 2 - dx) / f, near * (horG + dy) / f, near * (horG + dy - H) / f, near, far);
  camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
  U.uTime.value = nowT; U.uTrav.value = S.trav; U.uCurve.value = cam.curve; U.uTun.value = tun; U.uNight.value = night; U.uEmK.value = 0.85 + night * 0.9;
  var fogC = scene.fog.color; G.col(T.fog_v, fogC); fogC.multiplyScalar(1 - 0.82 * tun);
  scene.fog.density = (0.0112 + 0.006 * tun + 0.002 * night) * (G.fogK == null ? 1 : G.fogK); renderer.setClearColor(fogC, 1);
  /* lights */
  var tk = 1 - 0.74 * tun;
  var ey = clamp(0.36 + T.sunY * 0.9, 0.34, 0.6); sunDir.set(T.sunX == null ? -0.62 : (T.sunX - 0.5) * 2.3, ey, -0.22).normalize(); G.sunDX = sunDir.x;
  var cx = Math.round(cam.camX * 2) / 2;
  sun.target.position.set(cx, 0, -13); sun.position.set(cx + sunDir.x * 70, sunDir.y * 70, -13 + sunDir.z * 70); sun.target.updateMatrixWorld();
  G.col(T.sun_v, c1); G.col(T.tint_v, c2); c1.lerp(c2, 0.4); c1.lerp(tmpC.setRGB(1, 1, 1), 0.35); c1.multiply(tmpC.setRGB(1, 0.96 - 0.05 * night, 0.88 - 0.06 * night)); sun.color.copy(c1); sun.intensity = mix(2.3, 0.95, night) * tk * (0.7 + 0.3 * T.sunA + 0.3 * (1 - T.sunA) * night);
  fill.position.set(cx + 5, 7, 15); fill.target.position.set(cx, 0, -10); fill.target.updateMatrixWorld();
  c1.lerp(tmpC.setRGB(1, 1, 1), 0.45); fill.color.copy(c1); fill.intensity = mix(0.55, 0.36, night) * tk;
  G.col(T.skyB_v, hemi.color); hemi.color.lerp(tmpC.setRGB(1, 1, 1), 0.42); G.col(T.gA_v, hemi.groundColor); hemi.groundColor.multiplyScalar(0.8); G.col(T.tint_v, c2); hemi.color.multiply(tmpC.copy(c2).lerp(tmpC.setRGB(1, 1, 1), 0.6));
  hemi.color.multiply(tmpC.setRGB(0.84, 0.86, 1.12)); hemi.groundColor.multiply(tmpC.setRGB(0.86, 0.9, 1.1)); hemi.intensity = mix(0.9, 0.85, night) * tk; G.rimC.value.copy(hemi.color).multiplyScalar(0.55 * tk);
  /* sky */
  var sU = skyU; sU.uHor.value = horG; sU.uTime.value = nowT; sU.uNight.value = night; sU.uStarA.value = T.starA; sU.uSunA.value = T.sunA; sU.uCloud.value = T.cloud; sU.uScroll.value = cam.scroll; sU.uUnit.value = cam.unit;
  G.v3(T.skyT_v, sU.uSkyT.value); G.v3(T.skyB_v, sU.uSkyB.value); G.v3(T.fog_v, sU.uFog.value); G.v3(T.sun_v, sU.uSun.value); G.v3(T.tint_v, sU.uTint.value);
  var shx = dx, shy = dy; sU.uSunP.value.set(W * (T.sunX == null ? 0.35 : T.sunX) + shx, horG * (T.sunFy == null ? 0.85 - T.sunY * 1.6 : T.sunFy) + shy); sU.uMoonP.value.set(W * 0.74 + shx, horG * 0.3 + shy);
  sU.uRes.value.set(W, H);
  /* mountains */
  for (var i = 0; i < mtn.length; i++) {
    var mt = mtn[i], d = mt.d, u = mt.u; G.v3(T[d.key + '_v'], u.uRock.value); G.v3(T.cap_v, u.uCap.value); G.v3(T.fog_v, u.uFog.value); G.v3(T.tint_v, u.uTint.value);
    var dist = -d.z, off = -(cam.scroll * d.par) * dist / cam.baseF; off = (((off + d.L / 2) % d.L) + d.L) % d.L - d.L / 2;
    mt.meshes[0].position.set(cam.camX + off, -0.2, d.z); mt.meshes[1].position.set(cam.camX + (off > 0 ? off - d.L : off + d.L), -0.2, d.z);
  }
  var oq = G.q, shA = oq >= 2 ? T.sunA * (1 - night) * (1 - tun) * clamp(T.sunY * 2.2 + 0.25, 0, 1) : 0;
  ovMesh.visible = oq >= 1; ovU.uRes.value.set(W, H); ovU.uHor.value = horG; ovU.uUnit.value = cam.unit; ovU.uTime.value = nowT; ovU.uSunP.value.copy(sU.uSunP.value);
  ovU.uShaft.value = shA * 0.5; ovU.uHaze.value = (0.13 + 0.08 * night) * (1 - tun); ovU.uVig.value = 0.3 + 0.2 * tun + 0.1 * night; ovU.uGrain.value = oq >= 2 ? 0.028 : 0.012;
  G.v3(T.fog_v, ovU.uFog.value); G.v3(T.sun_v, ovU.uSun.value); ovU.uSun.value.lerp(tmpV.set(1, 0.9, 0.7), 0.5);
  for (var k = 0; k < G.mods.length; k++) { var m = G.mods[k]; if (m.frame) m.frame(S, G, dt); }
  if (G.post && G.post.active() && G.post.render(renderer, scene, camera, T, night, tun, nowT, S.speed)) return true;
  if (G.post && G.post.rel) G.post.rel();
  renderer.render(scene, camera);
  return true;
};

G.dispose = function () {
  G.on = false; try { if (renderer) { renderer.dispose(); var x = renderer.getContext().getExtension('WEBGL_lose_context'); if (x) x.loseContext(); } } catch (e) {}
  if (G.canvas && G.canvas.parentNode) G.canvas.parentNode.removeChild(G.canvas);
};
})(window.SR = window.SR || {});
