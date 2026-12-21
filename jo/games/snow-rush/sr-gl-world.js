/* Snow Rush WebGL adapter — world: terrain (vertex-displaced, lit, shadowed), ski trail ribbon, GPU snowfall */
(function (SR) {
'use strict';
var G = SR.gl; if (!G) return; var T3 = G.T3, U = G.uni, C = G.C, clamp = G.clamp;
var RW = C.RW, LW = C.LW, ZP = C.ZP;

/* shared GLSL (vertex+fragment): terrain height + zone weights; mirrored in JS below */
var ZW = [
'uniform vec4 uSeg[3];const float RWc=1.62;const float BKc=0.42;const float LWc=1.05;',
'vec3 zoneW(float gz){float br=0.,lk=0.,tn=0.;for(int i=0;i<3;i++){vec4 s=uSeg[i];if(s.z<.5)continue;float w=smoothstep(s.x-1.,s.x+1.,gz)*(1.-smoothstep(s.y-1.,s.y+1.,gz));if(s.z<1.5)br=max(br,w);else if(s.z<2.5)lk=max(lk,w);else tn=max(tn,w);}return vec3(br,lk,tn);}'
].join('\n');
var VS_FN = [
'float dune(vec2 p){return sin(p.x*0.35+sin(p.y*0.07)*2.0)*0.55+sin(p.y*0.11+p.x*0.23+1.7)*0.45+sin(p.x*0.9+p.y*0.37)*0.12+sin(p.y*0.53-p.x*0.61)*0.08;}',
'float terrH(float x,float wz,float gz){vec3 zw=zoneW(gz);float d=abs(x)-(RWc+BKc);float dn=max(d,0.);',
' float amp=smoothstep(0.,5.,dn)*0.8+smoothstep(6.,45.,dn)*3.0;amp*=(1.-zw.y*.93)*(1.-zw.x*.9)*(1.-zw.z*.8);',
' float h=dune(vec2(x,wz))*amp;h+=0.09*exp(-pow((dn-0.55)/0.45,2.))*smoothstep(0.,0.15,d)*(1.-zw.x)*(1.-zw.y);h+=0.15*exp(-pow((d-0.25)/0.22,2.))*smoothstep(-0.08,0.12,d)*(1.-zw.x)*(1.-zw.y);',
' h+=zw.x*(-(1.1*smoothstep(0.,0.35,d)+4.6*smoothstep(0.35,2.8,d))+5.7*smoothstep(11.,17.,dn))+zw.z*(2.2*smoothstep(2.15,2.7,abs(x))+2.6*smoothstep(2.7,9.,abs(x)));h+=smoothstep(3.5,10.,dn)*1.7*(1.-zw.x)*(1.-zw.y)*(1.-zw.z);return h;}'
].join('\n');
var FS_FN = [
'float gIp=0.,gRd=0.;',
'float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}',
'float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}',
'float rutH(vec2 p){float rd=1.-smoothstep(RWc-.03,RWc+.03,abs(p.x));float xc=floor(p.x/LWc+.5)*LWc;float dx=p.x-xc;float rw=.55+.45*vn(vec2(xc*3.1,p.y*.09));return -exp(-pow((abs(dx)-.2)/.075,2.))*rw*1.2*rd+vn(p*vec2(9.,7.))*.35+vn(p*3.3)*.6;}'
].join('\n');

function dune(x, y) { return Math.sin(x * 0.35 + Math.sin(y * 0.07) * 2) * 0.55 + Math.sin(y * 0.11 + x * 0.23 + 1.7) * 0.45 + Math.sin(x * 0.9 + y * 0.37) * 0.12 + Math.sin(y * 0.53 - x * 0.61) * 0.08; }
function ss(a, b, x) { var t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }
var segV = [new T3.Vector4(), new T3.Vector4(), new T3.Vector4()];
function zoneW(gz) {
  var br = 0, lk = 0, tn = 0;
  for (var i = 0; i < 3; i++) { var s = segV[i]; if (s.z < 0.5) continue; var w = ss(s.x - 1, s.x + 1, gz) * (1 - ss(s.y - 1, s.y + 1, gz)); if (s.z < 1.5) br = Math.max(br, w); else if (s.z < 2.5) lk = Math.max(lk, w); else tn = Math.max(tn, w); }
  return [br, lk, tn];
}
G.terrH = function (x, wz, gz) {
  var zw = zoneW(gz), d = Math.abs(x) - (RW + 0.42), dn = Math.max(d, 0);
  var amp = ss(0, 5, dn) * 0.8 + ss(6, 45, dn) * 3.0; amp *= (1 - zw[1] * 0.93) * (1 - zw[0] * 0.9) * (1 - zw[2] * 0.8);
  var h = dune(x, wz) * amp; h += 0.09 * Math.exp(-Math.pow((dn - 0.55) / 0.45, 2)) * ss(0, 0.15, d) * (1 - zw[0]) * (1 - zw[1]); h += 0.15 * Math.exp(-Math.pow((d - 0.25) / 0.22, 2)) * ss(-0.08, 0.12, d) * (1 - zw[0]) * (1 - zw[1]);
  h += zw[0] * (-(1.1 * ss(0, 0.35, d) + 4.6 * ss(0.35, 2.8, d)) + 5.7 * ss(11, 17, dn)); h += zw[2] * (2.2 * ss(2.15, 2.7, Math.abs(x)) + 2.6 * ss(2.7, 9, Math.abs(x))); h += ss(3.5, 10, dn) * 1.7 * (1 - zw[0]) * (1 - zw[1]) * (1 - zw[2]); return h;
};

/* ---------- terrain ---------- */
var terr = { mesh: null, u: null };
function xCols() {
  var p = [0]; function seg(to, st) { var x = p[p.length - 1]; while (x + st <= to + 1e-6) { x += st; p.push(x); } }
  seg(2.4, 0.12); seg(8, 0.3); seg(20, 0.8); seg(60, 2.5); seg(140, 8); seg(240, 20);
  var out = []; for (var i = p.length - 1; i > 0; i--) out.push(-p[i]); for (i = 0; i < p.length; i++) out.push(p[i]); return out;
}
var NR = 166;
function buildTerrain() {
  var xs = xCols(), nc = xs.length, nv = nc * (NR + 1), pos = new Float32Array(nv * 3), k = 0, r, c;
  for (r = 0; r <= NR; r++) for (c = 0; c < nc; c++) { pos[k++] = xs[c]; pos[k++] = 0; pos[k++] = -r; }
  var idx = new (nv > 65000 ? Uint32Array : Uint16Array)(NR * (nc - 1) * 6), q = 0;
  for (r = 0; r < NR; r++) for (c = 0; c < nc - 1; c++) { var a = r * nc + c, b = a + 1, d = a + nc, e = d + 1; idx[q++] = a; idx[q++] = b; idx[q++] = d; idx[q++] = b; idx[q++] = e; idx[q++] = d; }
  var g = new T3.BufferGeometry(); g.setAttribute('position', new T3.BufferAttribute(pos, 3)); g.setIndex(new T3.BufferAttribute(idx, 1));
  var u = terr.u = { uOff: { value: 0 }, uSeg: { value: segV }, uGA: { value: new T3.Vector3() }, uGB: { value: new T3.Vector3() }, uRA: { value: new T3.Vector3() }, uRB: { value: new T3.Vector3() }, uBank: { value: new T3.Vector3() }, uEdge: { value: new T3.Vector3() }, uSkyC: { value: new T3.Color() }, uCurb: { value: new T3.Vector3(0.8, 0.2, 0.2) }, uCurbA: { value: 0 } };
  var m = new T3.MeshLambertMaterial({ color: 0xffffff });
  m.onBeforeCompile = function (sh) {
    for (var n in u) sh.uniforms[n] = u[n]; sh.uniforms.uTrav = U.uTrav; sh.uniforms.uCurve = U.uCurve; sh.uniforms.uTime = U.uTime; sh.uniforms.uNight = U.uNight; sh.uniforms.uCurb = u.uCurb; sh.uniforms.uCurbA = u.uCurbA;
    sh.vertexShader = 'uniform float uOff,uTrav,uCurve;varying vec3 vP;varying float vH;varying float vRs;' + G.RISE_FN.replace('uniform float uTrav;', '') + '\n' + ZW + '\n' + VS_FN + '\n' + sh.vertexShader
      .replace('#include <beginnormal_vertex>', 'float gz=-position.z-uOff;float wz=gz+uTrav;float x0=position.x;float hh=terrH(x0,wz,gz);float ex=0.22,ez=0.3;' +
        'float hx=terrH(x0+ex,wz,gz)-terrH(x0-ex,wz,gz);float hz=terrH(x0,wz+ez,gz+ez)-terrH(x0,wz-ez,gz-ez);vec3 objectNormal=normalize(vec3(-hx/(2.*ex),1.,hz/(2.*ez)));\n#ifdef USE_TANGENT\nvec3 objectTangent=vec3(tangent.xyz);\n#endif')
      .replace('#include <begin_vertex>', 'vec3 transformed=vec3(x0+uCurve*pow((gz-3.8)/30.,2.),hh,-gz);vP=vec3(x0,gz,wz);vH=hh;')
      .replace('#include <project_vertex>', '#include <project_vertex>\n{float dz_=-mvPosition.z;vec2 rz_=riseF(dz_);mvPosition.xy+=rz_;gl_Position=projectionMatrix*mvPosition;vRs=riseF(dz_+.5).y-riseF(dz_-.5).y;}');
    sh.fragmentShader = 'uniform float uTime,uNight;uniform vec3 uGA,uGB,uRA,uRB,uBank,uEdge,uSkyC,uCurb;uniform float uCurbA;varying vec3 vP;varying float vH;varying float vRs;\n' + ZW + '\n' + FS_FN + '\n' + sh.fragmentShader
      .replace('#include <color_fragment>', [
        '{float ax=abs(vP.x),gz=vP.y,wz=vP.z;vec3 zw=zoneW(gz);float band=mod(floor(wz/3.4),2.);float bnd=band*.5*(1.-smoothstep(14.,44.,gz));vec2 pq=vec2(vP.x,wz);',
        'float big=vn(pq*0.11)*.6+vn(pq*0.31)*.4;float ny=normalize(vNormal).y;',
        'vec3 sn=mix(uGA,uGB,clamp(band*.35+big*.8,0.,1.));vec3 ice=mix(vec3(.79,.94,1.),vec3(.71,.89,.98),clamp(band*.5+big*.4,0.,1.));vec3 ground=mix(sn,ice,zw.y);',
        'vec3 road=mix(mix(uRA,uRB,bnd),mix(vec3(.94,.98,1.),vec3(.85,.95,1.),bnd),zw.y);road*=.975+.04*vn(pq*4.);',
        'vec3 deck=mix(vec3(.77,.56,.35),vec3(.69,.48,.27),band);float pl=fract(wz/.45);float gap=smoothstep(0.,.07,pl)*smoothstep(1.,.93,pl);deck*=.5+.5*gap;deck*=.9+.2*vn(vec2(vP.x*9.,wz*1.6));road=mix(road,deck,zw.x);',
        'float rm=1.-zw.x;float gf=1.-smoothstep(12.,38.,gz);float xc=floor(vP.x/LWc+.5)*LWc;float dx=vP.x-xc;float rdm=1.-smoothstep(RWc-.03,RWc+.03,ax);',
        'float rw=.55+.45*vn(vec2(xc*3.1,wz*.09));float rut=exp(-pow((abs(dx)-.2)/.09,2.))*rw*rm*rdm;rut*=.65+.35*vn(vec2(wz*.7,xc));',
        'float ipn=vn(pq*vec2(.9,.45)+7.)*.65+vn(pq*vec2(2.7,1.3)+2.)*.35;float ip=smoothstep(.6,.72,ipn)*rm*rdm*(1.-zw.y);gIp=ip;gRd=rdm*rm;',
        'road=mix(road,road*vec3(.6,.66,.77),rut*.95);road=mix(road,vec3(.58,.79,.94),ip*.65);',
        'vec2 gp=pq*vec2(26.,19.);vec2 gc=floor(gp);vec2 gj=vec2(h21(gc+3.),h21(gc+7.))-.5;float gdot=smoothstep(.26,.1,length(fract(gp)-.5-gj*.45))*step(.74,h21(gc))*(.35+.65*vn(pq*vec2(.8,.5)))*gf*rm;road=mix(road,vec3(.5,.49,.5),gdot*.28);',
        'float slush=smoothstep(RWc-.45,RWc-.02,ax)*(.45+.55*vn(pq*vec2(2.2,.8)));road=mix(road,vec3(.60,.58,.58),slush*.42*rm);',
        'float sand=smoothstep(.7,.82,vn(pq*vec2(.5,.22)+11.))*rm*rdm;road=mix(road,vec3(.66,.60,.52),sand*.35);',
        'vec3 bank=mix(uBank,vec3(.29,.18,.09),zw.x);bank=mix(bank,vec3(.44,.71,.87),zw.y*.5);bank*=.88+.16*vn(pq*vec2(7.,5.));bank=mix(bank,bank*vec3(.78,.8,.87),(1.-smoothstep(RWc,RWc+.22,ax))*.75);',
        'float rd=1.-smoothstep(RWc-.025,RWc+.025,ax);float bk=1.-smoothstep(RWc+BKc-.03,RWc+BKc+.03,ax);',
        'vec3 c=mix(ground,bank,bk);c=mix(c,road,rd);',
        'float cs=step(.5,fract(wz/2.4));vec3 curbC=mix(vec3(.6,.61,.65),uCurb,cs*uCurbA);float cv=(1.-smoothstep(RWc+.07,RWc+.17,ax))*step(RWc-.005,ax)*smoothstep(.4,.55,vn(pq*vec2(3.,5.)))*(1.-zw.x)*(1.-zw.y);c=mix(c,curbC*(.88+.14*vn(pq*9.)),cv*.9);',
        'float el=(1.-smoothstep(.02,.048,abs(ax-RWc)))*(1.-zw.x);c=mix(c,uEdge,.5*el);',
        'float ds=(1.-smoothstep(.026,.05,abs(ax-LWc*.5)))*band*rd*(1.-zw.x);ds*=.5+.5*smoothstep(.3,.6,vn(pq*vec2(5.,2.)+3.));c=mix(c,uEdge,.38*ds);',
        'float gx=min(min(abs(vP.x+LWc),abs(vP.x)),abs(vP.x-LWc));float gv=1.-smoothstep(0.,.04,abs(gx-.2));c*=1.-.07*gv*rd*(1.-zw.x);',
        'float outer=(1.-rd)*(1.-bk)*zw.x;float wall=outer*(1.-smoothstep(.35,.85,ny));vec3 rock=mix(vec3(.30,.34,.46),vec3(.44,.48,.62),big);c=mix(c,rock,wall);',
        'float deep=outer*smoothstep(-2.6,-5.3,vH);vec3 water=vec3(.12,.34,.58)*(.85+.3*vn(vec2(vP.x*1.5,wz*.7+uTime*.8)));c=mix(c,c*.72,outer*smoothstep(-.4,-4.,vH));c=mix(c,water,deep);',
        'diffuseColor.rgb=pow(max(c,0.),vec3(2.2));}'].join('\n'))
      .replace('#include <normal_fragment_maps>', 'normal=normalize(normal+vec3(0.,0.,vRs*2.6));{vec2 q=vec2(vP.x,vP.z);float e=.05;float n0=rutH(q);float nx=rutH(q+vec2(e,0.))-n0;float nz=rutH(q+vec2(0.,e))-n0;float fd=1.-smoothstep(10.,48.,vP.y);normal=normalize(normal+vec3(-nx,0.,nz)/e*.03*fd);float fm=1.-smoothstep(3.,16.,vP.y);normal=normalize(normal+vec3(vn(q*58.)-.5,0.,vn(q*58.+9.)-.5)*.11*fm*(1.-gIp*.8));}')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n{vec3 zw2=zoneW(vP.y);vec2 cell=floor(vec2(vP.x,vP.z)*34.);float r=h21(cell);float tw=pow(max(0.,sin(uTime*2.5+r*60.)),8.);float sp=step(.986,r)*tw*smoothstep(4.,12.,vP.y)*(1.-smoothstep(8.,34.,vP.y))*(1.-zw2.x)*(1.-zw2.z*.8);totalEmissiveRadiance+=vec3(1.,.97,.9)*sp*3.4*(1.-uNight*.4);float fr=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);totalEmissiveRadiance+=uSkyC*fr*(.4*zw2.y+gRd*.1+gIp*.4);vec3 Lw=normalize(directionalLights[0].direction);vec3 Rf=reflect(-normalize(vViewPosition),normal);float sq=pow(max(dot(Rf,Lw),0.),28.);float sp2=pow(max(dot(Rf,Lw),0.),160.);float gl=gIp*.9+zw2.y*.8+gRd*.06;float st=.6+.4*vn(vec2(vP.x*3.,vP.z*.35));totalEmissiveRadiance+=directionalLights[0].color*(sq*.16+sp2*.9)*gl*st*(1.-uNight*.5);float nl=dot(normal,Lw);float shd=(1.-smoothstep(.05,.55,nl))*(1.-zw2.x)*(1.-zw2.y);totalEmissiveRadiance+=vec3(.05,.15,.36)*shd*(.45+.55*smoothstep(0.,6.,vP.y))*(1.-uNight*.6)*.9;vec2 gc2=floor(vec2(vP.x,vP.z)*62.);float r2=h21(gc2+5.3);float tw2=pow(max(0.,sin(uTime*3.+r2*80.)),12.);float g2=step(.975,r2)*tw2*smoothstep(.34,.08,length(fract(vec2(vP.x,vP.z)*62.)-.5))*smoothstep(7.,16.,vP.y)*(1.-smoothstep(34.,64.,vP.y))*(1.-zw2.x)*(1.-uNight*.5);totalEmissiveRadiance+=vec3(1.,.98,.92)*g2*1.9;}');
  };
  m.customProgramCacheKey = function () { return 'terrain'; };
  var mesh = terr.mesh = new T3.Mesh(g, m); mesh.frustumCulled = false; mesh.receiveShadow = true; G.scene.add(mesh);
}

/* ---------- trail ribbon ---------- */
var tr = { h: [], last: 0, mesh: null, pos: null, col: null, N: 60 };
function buildTrail() {
  var N = tr.N, nv = 2 * N * 4; tr.pos = new Float32Array(nv * 3); tr.col = new Float32Array(nv * 4);
  var idx = [], s, i, j;
  for (s = 0; s < 2; s++) for (i = 0; i < N - 1; i++) for (j = 0; j < 3; j++) { var a = (s * N + i) * 4 + j, b = a + 4; idx.push(a, b, a + 1, a + 1, b, b + 1); }
  var g = new T3.BufferGeometry(); var pa = new T3.BufferAttribute(tr.pos, 3); pa.setUsage(T3.DynamicDrawUsage); var ca = new T3.BufferAttribute(tr.col, 4); ca.setUsage(T3.DynamicDrawUsage);
  g.setAttribute('position', pa); g.setAttribute('color', ca); g.setIndex(idx);
  var m = G.patchRise(new T3.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  tr.mesh = new T3.Mesh(g, m); tr.mesh.frustumCulled = false; tr.mesh.renderOrder = 1; G.scene.add(tr.mesh);
}
G.trailPush = function (trav, x, on) { if (trav - tr.last < 0.2) return; tr.last = trav; tr.h.push(trav, on ? x : NaN); if (tr.h.length > 120) tr.h.splice(0, 2); };
G.trailReset = function () { tr.h.length = 0; tr.last = 0; };
function updateTrail(S) {
  var N = tr.N, h = tr.h, cam = S.cam, vis = S.state !== 'menu' && G.q >= 1 && h.length >= 6, night = S.T.night > 0.4;
  var P = tr.pos, Cc = tr.col, a0 = night ? 0.28 : 0.3, n = 0, s, i;
  for (s = -1; s <= 1; s += 2) {
    var cnt = 0, lastX = 0;
    for (i = h.length - 2; i >= 0 && cnt < N; i -= 2, cnt++) {
      var back = S.trav - h[i], z = ZP - back, x = h[i + 1], al = 1;
      if (x !== x || z < 1.4 || !vis) { al = 0; x = lastX; } else lastX = x;
      var fade = al * clamp(1 - back / 12, 0, 1) * clamp((z - 1.4) / 3, 0, 1), cx = x + s * 0.1 + cam.curveW(Math.max(z, 1.4)), y = G.terrH(cx - cam.curveW(Math.max(z, 1.4)), 0, 0) * 0 + 0.014;
      var o = ((s < 0 ? 0 : N) + cnt) * 4, wv = [-0.085, -0.03, 0.03, 0.085], cr = [[1, 1, 1, 0.55 * fade], [0.14, 0.26, 0.5, a0 * fade * 1.9], [0.14, 0.26, 0.5, a0 * fade * 1.9], [1, 1, 1, 0.55 * fade]];
      for (var j = 0; j < 4; j++) { var p = (o + j) * 3, c = (o + j) * 4; P[p] = cx + wv[j]; P[p + 1] = y; P[p + 2] = -Math.max(z, 1.4); Cc[c] = cr[j][0]; Cc[c + 1] = cr[j][1]; Cc[c + 2] = cr[j][2]; Cc[c + 3] = cr[j][3]; }
    }
    for (; cnt < N; cnt++) { var o2 = ((s < 0 ? 0 : N) + cnt) * 4; for (var j2 = 0; j2 < 4; j2++) { var pp = (o2 + j2) * 3, cc = (o2 + j2) * 4; P[pp] = P[pp - (cnt > 0 ? 12 : 0)] || 0; P[pp + 1] = 0.014; P[pp + 2] = P[pp + 2 - (cnt > 0 ? 12 : 0)] || -1.4; Cc[cc + 3] = 0; } }
  }
  tr.mesh.geometry.attributes.position.needsUpdate = true; tr.mesh.geometry.attributes.color.needsUpdate = true; tr.mesh.visible = vis;
}

/* ---------- GPU snowfall ---------- */
var sn = { pts: null, u: null, max: 800 };
var SN_VS = G.RISE_FN + 'attribute vec4 aSeed;uniform float uTime,uCamX,uPx,uCurve;uniform vec3 uCol;varying float vA;\n' +
  'void main(){float L=64.;float gz=mod(aSeed.z*L-uTrav*1.0,L)+0.8;float wob=sin(uTime*.7+aSeed.w*30.)*.5+sin(uTime*1.3+aSeed.x*20.)*.25;vec3 p;p.x=uCamX+(aSeed.x-.5)*(6.+gz*1.25)+wob+uCurve*pow((gz-3.8)/30.,2.);' +
  'p.y=mod(aSeed.y*9.-uTime*(.9+aSeed.w*1.1),9.)-.4;p.z=-gz;vec4 mv=viewMatrix*vec4(p,1.);mv.xy+=riseF(-mv.z);gl_Position=projectionMatrix*mv;float sz=(.028+aSeed.w*.03)*uPx/max(-mv.z,.5);gl_PointSize=clamp(sz,1.,9.);' +
  'vA=smoothstep(L,L*.55,gz)*smoothstep(.8,3.,gz)*(.55+.45*aSeed.w);}';
var SN_FS = 'uniform vec3 uCol;varying float vA;void main(){float d=length(gl_PointCoord-.5);float a=smoothstep(.5,.15,d)*vA;if(a<.01)discard;gl_FragColor=vec4(uCol,a);\n#include <colorspace_fragment>\n}';
var SP_VS = ZW + '\n' + VS_FN + '\n' + G.RISE_FN + 'attribute vec4 aSeed;uniform float uTime,uCamX,uPx,uCurve;varying float vA;' + '\n' +
  'void main(){float L=70.;float gz=mod(aSeed.z*L-uTrav,L)+2.;float xl=(aSeed.x-.5)*2.*(15.+gz*.35)+mod(uTime*(2.2+aSeed.y*3.)+aSeed.x*40.,18.)-9.;float cs=uCurve*pow((gz-3.8)/30.,2.);float hh=terrH(xl,gz+uTrav,gz);vec3 p=vec3(uCamX*.0+xl+cs,hh+.08+aSeed.y*aSeed.y*.9+.12*sin(uTime*2.+aSeed.w*50.),-gz);vec4 mv=viewMatrix*vec4(p,1.);mv.xy+=riseF(-mv.z);gl_Position=projectionMatrix*mv;gl_PointSize=clamp((.05+aSeed.w*.07)*uPx/max(-mv.z,.5),1.,14.);vA=.5*smoothstep(L,L*.5,gz)*smoothstep(1.5,5.,gz)*(.5+.5*aSeed.w);}';
var wsp = { pts: null };
function buildSpray() {
  var n = 300, seed = new Float32Array(n * 4), i; for (i = 0; i < seed.length; i++) seed[i] = Math.random();
  var g = new T3.BufferGeometry(); g.setAttribute('position', new T3.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('aSeed', new T3.BufferAttribute(seed, 4));
  var u = { uTime: U.uTime, uTrav: U.uTrav, uCurve: U.uCurve, uCamX: sn.u.uCamX, uPx: sn.u.uPx, uCol: sn.u.uCol, uSeg: terr.u.uSeg };
  wsp.pts = new T3.Points(g, new T3.ShaderMaterial({ vertexShader: SP_VS, fragmentShader: SN_FS, uniforms: u, transparent: true, depthWrite: false, fog: false })); wsp.pts.frustumCulled = false; wsp.pts.renderOrder = 3; G.scene.add(wsp.pts);
}
function sprayCount(q) { return q >= 2 ? 300 : q === 1 ? 130 : 0; }
function buildSnow() {
  var n = sn.max, seed = new Float32Array(n * 4), i; for (i = 0; i < seed.length; i++) seed[i] = Math.random();
  var g = new T3.BufferGeometry(); g.setAttribute('position', new T3.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('aSeed', new T3.BufferAttribute(seed, 4));
  sn.u = { uTime: U.uTime, uTrav: U.uTrav, uCurve: U.uCurve, uCamX: { value: 0 }, uPx: { value: 400 }, uCol: { value: new T3.Color(1, 1, 1) } };
  var m = new T3.ShaderMaterial({ vertexShader: SN_VS, fragmentShader: SN_FS, uniforms: sn.u, transparent: true, depthWrite: false, fog: false });
  sn.pts = new T3.Points(g, m); sn.pts.frustumCulled = false; sn.pts.renderOrder = 3; G.scene.add(sn.pts);
}
function snowCount(q) { return q >= 2 ? 750 : q === 1 ? 360 : 0; }

G.reg({
  init: function () {
    buildTerrain(); buildTrail(); buildSnow(); buildSpray();
    var fx = SR.fx; if (fx) { var op = fx.trailPush, or = fx.trailReset; fx.trailPush = function (t, x, on) { G.trailPush(t, x, on); return op.apply(fx, arguments); }; fx.trailReset = function () { G.trailReset(); return or.apply(fx, arguments); }; }
  },
  quality: function (q) { var c = snowCount(q); if (sn.pts) { sn.pts.geometry.setDrawRange(0, c); sn.pts.visible = c > 0; } if (wsp.pts) { var c2 = sprayCount(q); wsp.pts.geometry.setDrawRange(0, c2); wsp.pts.visible = c2 > 0; } },
  frame: function (S, g) {
    var T = S.T, u = terr.u, i, n = 0;
    for (i = 0; i < 3; i++) segV[i].set(0, 0, 0, 0);
    for (i = 0; i < S.segs.length && n < 3; i++) { var sg = S.segs[i]; if ((sg.g >= 1 && sg.g <= 3) && sg.b > -4 && sg.a < 180) segV[n++].set(sg.a, sg.b, sg.g, 0); }
    u.uOff.value = ((S.trav % 1) + 1) % 1;
    g.v3(T.gA_v, u.uGA.value); g.v3(T.gB_v, u.uGB.value); g.v3(T.rA_v, u.uRA.value); g.v3(T.rB_v, u.uRB.value); g.v3(T.bank_v, u.uBank.value); g.v3(T.night > 0.4 ? [150, 185, 255] : [55, 105, 185], u.uEdge.value); g.col(T.skyB_v, u.uSkyC.value); var cc = SR.cityData && SR.cityData.list[S.city]; if (cc) { var hx = parseInt(cc.ac.slice(1), 16); u.uCurb.value.set((hx >> 16) / 255, ((hx >> 8) & 255) / 255, (hx & 255) / 255); u.uCurbA.value = 0.85; }
    ['uGA', 'uGB', 'uRA', 'uRB', 'uBank'].forEach(function (k) { var v = u[k].value, l = v.x * 0.3 + v.y * 0.59 + v.z * 0.11; v.x += (l - v.x) * 0.22; v.y += (l - v.y) * 0.22; v.z += (l - v.z) * 0.22; });
    updateTrail(S);
    var su = sn.u; su.uCamX.value = S.cam.camX; su.uPx.value = S.cam.f * g.renderer.getPixelRatio(); su.uCol.value.setRGB(1, 1, 1); if (T.night > 0.5) su.uCol.value.setRGB(0.82, 0.88, 1);
    sn.pts.visible = snowCount(g.q) > 0 && S.tun < 0.5; wsp.pts.visible = sprayCount(g.q) > 0 && S.tun < 0.5;
  }
});
})(window.SR = window.SR || {});
