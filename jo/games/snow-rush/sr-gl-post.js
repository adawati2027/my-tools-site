/* Snow Rush WebGL — post-processing (HDR scene target, AO, bloom, sharpen, lens, filmic grade); quality 2 only */
(function (SR) {
'use strict';
var G = SR.gl, T3 = window.THREE; if (!G || !T3 || !T3.WebGLRenderTarget) return;
var P = G.post = { fail: false, k: { bloom: 0.5, ao: 0.9, sat: 1.14, con: 0.26, sharp: 0.4 } };
var rS, rA, rB1, rB2, rC1, rC2, qm, qs, qc, mats, W = 0, H = 0, ready = false, v2 = new T3.Vector2(), noiseT = 0;

var VS = 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
var AO_FS = [
'varying vec2 vUv;uniform sampler2D tD;uniform mat4 uPi;uniform vec2 uPx;uniform float uRad,uFoc;',
'vec3 vp(vec2 uv,float d){vec4 v=uPi*vec4(uv*2.-1.,d*2.-1.,1.);return v.xyz/v.w;}',
'float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}',
'void main(){float d=texture2D(tD,vUv).r;if(d>=.99999){gl_FragColor=vec4(1.);return;}',
' vec3 p=vp(vUv,d);float z=-p.z;vec2 e=uPx;vec3 pl=vp(vUv-vec2(e.x,0.),texture2D(tD,vUv-vec2(e.x,0.)).r),pr=vp(vUv+vec2(e.x,0.),texture2D(tD,vUv+vec2(e.x,0.)).r),pd=vp(vUv-vec2(0.,e.y),texture2D(tD,vUv-vec2(0.,e.y)).r),pu=vp(vUv+vec2(0.,e.y),texture2D(tD,vUv+vec2(0.,e.y)).r);',
' vec3 ex=abs(pr.z-p.z)<abs(p.z-pl.z)?pr-p:p-pl;vec3 ey=abs(pu.z-p.z)<abs(p.z-pd.z)?pu-p:p-pd;vec3 n=normalize(cross(ex,ey));if(n.z<0.)n=-n;',
' float rpx=clamp(uRad*uFoc/z,2.,40.);float a0=ign(gl_FragCoord.xy)*6.2832;float occ=0.;',
' for(int i=0;i<10;i++){float t=(float(i)+.5)/10.;float a=a0+float(i)*2.39996;vec2 o=vec2(cos(a),sin(a))*sqrt(t)*rpx;vec2 uv=vUv+o*uPx;',
'  float ds=texture2D(tD,uv).r;if(ds>=.99999)continue;vec3 s=vp(uv,ds)-p;float l2=dot(s,s);occ+=max(0.,dot(n,s)*inversesqrt(l2+1e-4)-.22)/(1.+l2*.55);}',
' float ao=1.-occ/10.*2.6;ao=clamp(ao,0.,1.);ao=mix(ao,1.,smoothstep(34.,110.,z));gl_FragColor=vec4(vec3(ao),1.);}'
].join('\n');
var BR_FS = [
'varying vec2 vUv;uniform sampler2D tS;uniform vec2 uPx;uniform float uThr;',
'void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(i<2?-1.:1.,(i==0||i==2)?-1.:1.)*uPx;vec3 s=texture2D(tS,vUv+o).rgb;s=min(s,vec3(6.));float l=max(s.r,max(s.g,s.b));c+=s*smoothstep(uThr,uThr+1.6,l);}',
' gl_FragColor=vec4(c*.25,1.);}'
].join('\n');
var BL_FS = [
'varying vec2 vUv;uniform sampler2D tS;uniform vec2 uDir;',
'void main(){vec3 c=texture2D(tS,vUv).rgb*.2270270;c+=(texture2D(tS,vUv+uDir*1.3846).rgb+texture2D(tS,vUv-uDir*1.3846).rgb)*.3162162;c+=(texture2D(tS,vUv+uDir*3.2308).rgb+texture2D(tS,vUv-uDir*3.2308).rgb)*.0702703;gl_FragColor=vec4(c,1.);}'
].join('\n');
var CO_FS = [
'varying vec2 vUv;uniform sampler2D tS,tA,tB,tC,tD;uniform vec2 uPx;uniform float uExp,uBloom,uAo,uSat,uCon,uSharp,uTime,uGrain,uVig,uNight,uMb;uniform vec2 uVp;uniform vec3 uTint;',
'const mat3 AI=mat3(vec3(.59719,.076,.0284),vec3(.35458,.90834,.13383),vec3(.04823,.01566,.83777));const mat3 AO_=mat3(vec3(1.60475,-.10208,-.00327),vec3(-.53108,1.10813,-.07276),vec3(-.07367,-.00605,1.07602));',
'vec3 fit(vec3 v){vec3 a=v*(v+.0245786)-.000090537;vec3 b=v*(.983729*v+.432951)+.238081;return a/b;}',
'vec3 aces(vec3 c){c*=uExp/.6;c=AI*c;c=fit(c);c=AO_*c;return clamp(c,0.,1.);}',
'vec3 srgb(vec3 c){return mix(c*12.92,1.055*pow(c,vec3(.41666))-.055,step(.0031308,c));}',
'float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}',
'void main(){vec2 uv=vUv;vec2 cc=uv-.5;float r2=dot(cc,cc);',
' vec2 dv=uv-uVp;float bl=uMb*smoothstep(.04,.5,length(dv*vec2(1.,1.5)))*smoothstep(.07,.24,length((uv-vec2(.5,.3))*vec2(1.,1.7)));vec3 c=vec3(0.);for(int i=0;i<5;i++)c+=texture2D(tS,uv-dv*bl*float(i)*.25).rgb;c*=.2;',
' vec3 nb=(texture2D(tS,uv+vec2(uPx.x,0.)).rgb+texture2D(tS,uv-vec2(uPx.x,0.)).rgb+texture2D(tS,uv+vec2(0.,uPx.y)).rgb+texture2D(tS,uv-vec2(0.,uPx.y)).rgb)*.25;',
' c+=clamp(c-nb,-.6,.6)*uSharp*(1.-clamp(bl*9.,0.,.8));c=max(c,0.);',
' float ao=0.;for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)ao+=texture2D(tA,uv+vec2(float(i),float(j))*uPx*2.).r;ao/=9.;c*=mix(1.,ao,uAo);',
' c+=(texture2D(tB,uv).rgb*.6+texture2D(tC,uv).rgb*.9)*uBloom;',
' float sk=step(.99999,texture2D(tD,uv).r);c=mix(aces(c),clamp(c,0.,1.),sk*.85);c=srgb(c);',
' float l=dot(c,vec3(.299,.587,.114));c=mix(c,c*c*(3.-2.*c),uCon);c=mix(vec3(l),c,uSat);',
' c*=mix(vec3(.95,.985,1.045),vec3(1.045,1.005,.95),smoothstep(.15,.85,l));c*=mix(vec3(1.),uTint,.12);',
' c*=1.-uVig*smoothstep(.12,.62,r2*1.8);',
' c+=(h(gl_FragCoord.xy+fract(uTime)*91.7)-.5)*uGrain;',
' gl_FragColor=vec4(clamp(c,0.,1.),1.);}'
].join('\n');

function mk(fs, u) { var m = new T3.ShaderMaterial({ vertexShader: VS, fragmentShader: fs, uniforms: u, depthTest: false, depthWrite: false }); m.toneMapped = false; return m; }
function rt(w, h, depth) { var r = new T3.WebGLRenderTarget(w, h, { type: depth === 2 ? T3.HalfFloatType : undefined, minFilter: T3.LinearFilter, magFilter: T3.LinearFilter, depthBuffer: !!depth, stencilBuffer: false }); r.texture.generateMipmaps = false; return r; }

function init(r) {
  var ex = r.extensions; if (!(ex.has('EXT_color_buffer_float') || ex.has('EXT_color_buffer_half_float'))) { P.fail = true; return false; }
  var geo = new T3.PlaneGeometry(2, 2); qm = new T3.Mesh(geo, null); qm.frustumCulled = false; qs = new T3.Scene(); qs.add(qm); qc = new T3.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  mats = {
    ao: mk(AO_FS, { tD: { value: null }, uPi: { value: new T3.Matrix4() }, uPx: { value: new T3.Vector2() }, uRad: { value: 1.6 }, uFoc: { value: 100 } }),
    br: mk(BR_FS, { tS: { value: null }, uPx: { value: new T3.Vector2() }, uThr: { value: 1.25 } }),
    bl: mk(BL_FS, { tS: { value: null }, uDir: { value: new T3.Vector2() } }),
    co: mk(CO_FS, { tS: { value: null }, tA: { value: null }, tB: { value: null }, tC: { value: null }, tD: { value: null }, uPx: { value: new T3.Vector2() }, uExp: { value: .9 }, uBloom: { value: .5 }, uAo: { value: 1 }, uSat: { value: 1.1 }, uCon: { value: .2 }, uSharp: { value: .3 }, uTime: { value: 0 }, uGrain: { value: .02 }, uVig: { value: .25 }, uNight: { value: 0 }, uMb: { value: 0 }, uVp: { value: new T3.Vector2(.5, .6) }, uTint: { value: new T3.Vector3(1, 1, 1) } })
  };
  mats.ao.extensions = { derivatives: true };
  return true;
}
function size(r, w, h) {
  if (w === W && h === H && rS) return; W = w; H = h;
  [rS, rA, rB1, rB2, rC1, rC2].forEach(function (x) { if (x) { if (x.depthTexture) x.depthTexture.dispose(); x.dispose(); } });
  rS = rt(w, h, 2); rS.depthTexture = new T3.DepthTexture(w, h); rS.depthTexture.minFilter = rS.depthTexture.magFilter = T3.NearestFilter;
  rS.samples = G.pixelRatio() < 1.6 ? 4 : 0;
  var hw = Math.max(2, w >> 1), hh = Math.max(2, h >> 1), qw = Math.max(2, w >> 2), qh = Math.max(2, h >> 2), ew = Math.max(2, w >> 3), eh = Math.max(2, h >> 3);
  rA = rt(hw, hh, 0); rB1 = rt(qw, qh, 2); rB2 = rt(qw, qh, 2); rC1 = rt(ew, eh, 2); rC2 = rt(ew, eh, 2);
}
function pass(r, m, target) { qm.material = m; r.setRenderTarget(target); r.render(qs, qc); }

P.active = function () { return !P.fail && G.q >= 2 && !(SR.glNoPost) && !/[?&]post=0/.test(location.search); };

P.rel = function () { if (!rS) return; [rS, rA, rB1, rB2, rC1, rC2].forEach(function (x) { if (x.depthTexture) x.depthTexture.dispose(); x.dispose(); }); rS = null; W = H = 0; };

P.render = function (r, scene, camera, T, night, tun, time, speed) {
  if (!ready) { ready = init(r); if (!ready) return false; }
  r.getDrawingBufferSize(v2); var w = v2.x | 0, h = v2.y | 0; size(r, w, h);
  var k = P.k, prevT = r.toneMapping;
  r.setRenderTarget(rS); r.render(scene, camera);
  r.toneMapping = T3.NoToneMapping;
  var u = mats.ao.uniforms; u.tD.value = rS.depthTexture; u.uPi.value.copy(camera.projectionMatrixInverse); u.uPx.value.set(1 / rA.width, 1 / rA.height); u.uFoc.value = camera.projectionMatrix.elements[5] * rA.height * 0.5; pass(r, mats.ao, rA);
  u = mats.br.uniforms; u.tS.value = rS.texture; u.uPx.value.set(0.5 / rB1.width, 0.5 / rB1.height); u.uThr.value = 1.9 + 0.4 * night; pass(r, mats.br, rB1);
  u = mats.bl.uniforms; u.tS.value = rB1.texture; u.uDir.value.set(1 / rB1.width, 0); pass(r, mats.bl, rB2);
  u.tS.value = rB2.texture; u.uDir.value.set(0, 1 / rB1.height); pass(r, mats.bl, rB1);
  u.tS.value = rB1.texture; u.uDir.value.set(1 / rC1.width, 0); pass(r, mats.bl, rC1);
  u.tS.value = rC1.texture; u.uDir.value.set(0, 1 / rC1.height); pass(r, mats.bl, rC2);
  u.tS.value = rC2.texture; u.uDir.value.set(2 / rC1.width, 0); pass(r, mats.bl, rC1);
  u.tS.value = rC1.texture; u.uDir.value.set(0, 2 / rC1.height); pass(r, mats.bl, rC2);
  u = mats.co.uniforms; u.tS.value = rS.texture; u.tA.value = rA.texture; u.tB.value = rB1.texture; u.tC.value = rC2.texture; u.tD.value = rS.depthTexture; u.uPx.value.set(1 / w, 1 / h);
  u.uExp.value = 0.86; u.uBloom.value = k.bloom * (1 + 0.5 * night) * (1 - 0.6 * tun); u.uAo.value = k.ao; u.uSat.value = k.sat; u.uCon.value = k.con; u.uSharp.value = k.sharp; u.uTime.value = time; u.uGrain.value = 0.022; u.uVig.value = 0.3 + 0.2 * tun + 0.12 * night; u.uNight.value = night; u.uMb.value = 0.04 * Math.min(1.2, Math.max(0, (speed || 0) / 34)) * (1 - tun * 0.5); u.uVp.value.set(0.5, 1 - (G.horG || G.H * 0.5) / G.H);
  if (T && T.tint_v) { var t = T.tint_v; u.uTint.value.set(t[0] / 255, t[1] / 255, t[2] / 255); }
  pass(r, mats.co, null);
  r.toneMapping = prevT;
  return true;
};
})(window.SR = window.SR || {});
