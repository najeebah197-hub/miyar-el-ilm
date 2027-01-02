/* Sinar: paip cahaya dunia 3D.
   1 taburan prosedur (instancing)  2 bahan PBR (peta di jelajah-seni.js)  3 pantulan satah
   4 kilauan pancaran (bloom)  5 cahaya isipadu dan oklusi ambien  6 gred warna  7 cahaya menembusi bahan dan sinar tepi. Kiraan berat dikurangkan mengikut aras kualiti. */
{
const T = THREE, { PI, sin, cos, abs, min, max, floor, hypot } = Math;
/* Gred setiap mod: ungu pada bayang, emas pada cahaya, supaya selaras dengan warna permainan.
   am: ambang bloom, bl: kekuatan bloom, is: cahaya matahari dalam udara, lp: lampu dalam udara, kl: kilat lantai */
const GAYA = {
  siang: { am: 1.25, bl: .42, is: .62, lp: .03, kl: .9, bayang: [.02, .01, .05], terang: [1.03, 1.005, .96], tepu: 1.18, kontras: .17, vig: .14, kisi: .0, rim: [.5, .46, .5], kb: .5, js: .16 },
  senja: { am: 1.05, bl: .55, is: .9, lp: .1, kl: 1.25, bayang: [.03, .008, .06], terang: [1.05, .995, .95], tepu: 1.12, kontras: .14, vig: .2, kisi: .8, rim: [.95, .5, .3], kb: .6, js: .11 },
  malam: { am: .8, bl: .62, is: .4, lp: .11, kl: 1.7, bayang: [.018, .016, .058], terang: [1.02, 1, 1.02], tepu: 1.08, kontras: .04, vig: .22, kisi: 1.1, rim: [.42, .45, .85], kb: .42, js: .05 }
};
const U = { tPantul: { value: null }, uMP: { value: new T.Matrix4() }, uPantul: { value: 0 }, uKilat: { value: .6 }, uT: { value: 0 }, uMata: { value: new T.Vector3() }, uRim: { value: new T.Color() } };
const V3s = new T.Vector3(), PARAS = .045; // satah cermin: paras air dan lantai berturap

// ---- 3. Pantulan satah: bahan air dan lantai membaca satu imej cermin yang sama ----
const kilap = (m, jenis) => {
  m.customProgramCacheKey = () => 'kilap-' + jenis;
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U, Alam.A, { uT: U.uT }); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vDunia;').replace('#include <project_vertex>', '#include <project_vertex>\nvDunia=(modelMatrix*vec4(transformed,1.)).xyz;');
    let f = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vDunia;uniform sampler2D tPantul;uniform mat4 uMP;uniform float uPantul,uKilat,uT;');
    if (jenis === 'air') f = f.replace('#include <common>', '#include <common>\n' + Alam.alirKepala).replace('#include <normal_fragment_maps>', Alam.alirNormal);
    f = f.replace('#include <opaque_fragment>', `if(uPantul>.5){vec3 nD=inverseTransformDirection(normal,viewMatrix);float nv=clamp(dot(normal,normalize(vViewPosition)),0.,1.);vec4 q=uMP*vec4(vDunia,1.);vec2 u=q.xy/q.w;
      ${jenis === 'air' ? `float F=.05+.95*pow(1.-nv,3.5);vec3 r=textureLod(tPantul,clamp(u+nD.xz*.09,.002,.998),.6).rgb;outgoingLight=mix(outgoingLight,r,F*.94*uPantul);diffuseColor.a=mix(diffuseColor.a,1.,F);`
      : `float rata=smoothstep(.75,.97,nD.y)*(1.-smoothstep(.12,.3,abs(vDunia.y)));float ks=roughnessFactor;float F=(.05+.8*pow(1.-nv,3.))*rata*(1.-smoothstep(.35,.85,ks))*uKilat*uPantul;vec3 r=textureLod(tPantul,clamp(u+nD.xz*.05,.002,.998),1.+ks*3.5).rgb;outgoingLight=mix(outgoingLight,r,clamp(F,0.,.85));`}}
      ${jenis === 'air' ? Alam.alirBuih : ''}
      #include <opaque_fragment>`);
    if (jenis === 'lantai') f = Alam.relief(f, .04); if (jenis === 'zelij') f = Alam.skrin(f, 1.3, '1.-smoothstep(.6,.9,nS.y)');
    s.fragmentShader = f;
  }; return m;
};

// Hingar dunia supaya ulangan tekstur tidak kelihatan pada permukaan luas
const luasF = k => f => f.replace('#include <map_fragment>', `#include <map_fragment>\n{float a=texture2D(map,vMapUv*.137).g,b=texture2D(map,vMapUv*.031+.37).g;diffuseColor.rgb*=1.+((a+b)*.5-.86)*${(k * 10).toFixed(2)};}`);
const luas = (m, k = .16) => { m.customProgramCacheKey = () => 'luas' + k; m.onBeforeCompile = s => { s.fragmentShader = luasF(k)(s.fragmentShader); }; return m; };
// Batu licin dan kaca kubah memantulkan apa yang ada di skrin; bata mendapat relief
const licinkan = (m, jenis, kuat) => { m.customProgramCacheKey = () => 'skrin-' + jenis; m.onBeforeCompile = s => { Object.assign(s.uniforms, Alam.A); s.vertexShader = Alam.skrinV(s.vertexShader); s.fragmentShader = Alam.skrin(s.fragmentShader, kuat); }; return m; };
const berelief = (m, d) => { m.customProgramCacheKey = () => 'relief' + d; m.onBeforeCompile = s => { Object.assign(s.uniforms, Alam.A); s.fragmentShader = Alam.relief(s.fragmentShader, d); }; return m; };

/* ---- 7. Cahaya menembusi bahan (subsurface scattering) dan sinar tepi Fresnel ----
   kulit: cahaya meresap lalu keluar kemerahan di sempadan terang dan bayang; nipis: daun, rumput dan kain bersinar apabila disuluh dari belakang */
const serap = (f, { kulit = 0, nipis = 0, rim = 0 }) => f.replace('#include <common>', '#include <common>\nuniform vec3 uRim;').replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
  #if NUM_DIR_LIGHTS > 0
  {vec3 Lm=directionalLights[0].direction;float nl=dot(geometryNormal,Lm),sh=1.;
  #if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 0
  if(receiveShadow){DirectionalLightShadow b=directionalLightShadows[0];sh=getShadow(directionalShadowMap[0],b.shadowMapSize,b.shadowIntensity,b.shadowBias,b.shadowRadius,vDirectionalShadowCoord[0]);}
  #endif
  vec3 cm=directionalLights[0].color*RECIPROCAL_PI*diffuseColor.rgb;
  ${kulit ? `reflectedLight.directDiffuse+=cm*vec3(1.,.3,.16)*smoothstep(-.5,.1,nl)*(1.-smoothstep(.1,.7,nl))*mix(.4,1.,sh)*${kulit.toFixed(2)};` : ''}
  ${nipis ? `reflectedLight.directDiffuse+=cm*vec3(1.05,1.,.62)*(max(-nl,0.)*.55+pow(max(dot(geometryViewDir,-Lm),0.),3.)*.8)*sh*${nipis.toFixed(2)};` : ''}}
  #endif`).replace('#include <opaque_fragment>', `${rim ? `{float ft=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.2),at=inverseTransformDirection(normal,viewMatrix).y*.5+.5;outgoingLight+=uRim*(diffuseColor.rgb*.75+.12)*ft*at*1.7*${rim.toFixed(2)};}` : ''}
  #include <opaque_fragment>`);
const meresap = (m, jenis, o) => { m.customProgramCacheKey = () => 'serap-' + jenis; m.onBeforeCompile = s => { s.uniforms.uRim = U.uRim; s.fragmentShader = serap(s.fragmentShader, o); }; return m; };

const siapkan = M => { meresap(M.kulit, 'kulit', { kulit: .75, rim: .8 }); meresap(M.polos, 'polos', { kulit: .18, rim: 1 }); meresap(M.kain, 'kain', { nipis: .6, rim: .8 }); meresap(M.daun, 'daun', { nipis: .55 }); kilap(M.air, 'air'); kilap(M.lantai, 'lantai'); kilap(M.zelij, 'zelij'); licinkan(M.batu, 'batu', 1); licinkan(M.licin, 'licin', .8); berelief(M.bata, .035);
  M.dedaun = Alam.daun(); M.dedaun.customProgramCacheKey = () => 'dedaun'; M.dedaun.onBeforeCompile = s => { s.uniforms.uRim = U.uRim; s.fragmentShader = Alam.normalDaun(serap(s.fragmentShader, { nipis: 1 })).replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb*=1.45;'); }; luas(M.pasir); luas(M.plaster, .07); };

// ---- 1. Taburan prosedur: rumput, bunga, kerikil dan kelip-kelip sebagai salinan GPU ----
const LAMAN = {
  kota: { rumput: [2600, 0xb7a35a, 0x8f9a52], bunga: [120, 0xd9c9ff], batu: [900, 0xcfae90] },
  yunan: { rumput: [8500, 0xa9ab58, 0x6f8f4a], bunga: [420, 0xe0564a, 0xfff2dc], batu: [700, 0xe6dccb] },
  arab: { rumput: [1500, 0xbfa35c, 0x97934a], bunga: [60, 0xf3e3c6], batu: [1300, 0xc99f78] },
  barat: { rumput: [12500, 0x6fa04c, 0x3f7f4a], bunga: [700, 0xb79cff, 0xfff2dc], batu: [500, 0xa8a3ac] },
  timbuktu: { rumput: [1300, 0xc9a860, 0x9c9550], bunga: [40, 0xf3e3c6], batu: [1200, 0xcf9c66] },
  samarqand: { rumput: [7200, 0xa9a85a, 0x6f9a4c], bunga: [520, 0xe0506a, 0xfff2dc], batu: [700, 0xd8c6ac] },
  melaka: { rumput: [11500, 0x7fb04c, 0x3f8f4a], bunga: [620, 0xff8a5c, 0xfff2dc], batu: [420, 0xc9bda8] },
  mesir: { rumput: [3200, 0xb8a656, 0x5f9450], bunga: [160, 0x9cc4f5], batu: [1200, 0xd6b487] },
  andalus: { rumput: [10500, 0x8fa84c, 0x5a8f4a], bunga: [800, 0xe0506a, 0xffc24a], batu: [600, 0xd8c6ac] }
};
const rumpun = () => { const P = [], C = [], N = []; for (let i = 0; i < 7; i++) { const q = i * 2.4, R = .05 + .035 * (i % 3), h = .2 + .055 * ((i * 5) % 7) / 1.6, x = cos(q) * R, z = sin(q) * R, dx = cos(q + 1.57) * .011, dz = sin(q + 1.57) * .011, l = .5 + (i % 3) * .22, X = [[x - dx, 0, z - dz], [x + dx, 0, z + dz], [x * (1 + l) - dx * .7, h * .6, z * (1 + l) - dz * .7], [x * (1 + l) + dx * .7, h * .6, z * (1 + l) + dz * .7], [x * (1 + l * 3.4), h, z * (1 + l * 3.4)]]; for (const k of [0, 1, 2, 1, 3, 2, 2, 3, 4]) { P.push(...X[k]); const t = [.62, .62, .95, .95, 1.25][k]; C.push(t, t, t); N.push(0, 1, 0); } } return bentuk(P, N, C); };
const bentuk = (P, N, C) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); return g; };
const kuntum = () => { const P = [], C = [], N = [], tri = (a, b, c, w) => { P.push(...a, ...b, ...c); for (let i = 0; i < 3; i++) { C.push(...w); N.push(0, 1, 0); } }; tri([-.008, 0, 0], [.008, 0, 0], [0, .26, 0], [.25, .45, .2]); for (let i = 0; i < 5; i++) { const q = i / 5 * 2 * PI, e = .5; tri([0, .25, 0], [cos(q - e) * .06, .285, sin(q - e) * .06], [cos(q + e) * .06, .285, sin(q + e) * .06], [1, 1, 1]); } for (let i = 0; i < 4; i++) { const q = i * PI / 2; tri([0, .285, 0], [cos(q) * .02, .275, sin(q) * .02], [cos(q + PI / 2) * .02, .275, sin(q + PI / 2) * .02], [1.3, 1, .3]); } return bentuk(P, N, C); };
let bhR, bhB;
// Angin menolak hujung rumput; rumpun mengecil dengan jarak supaya tiada garis potong
const bahanHidup = () => bhR ||= (() => { const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: .8, side: T.DoubleSide }); m.onBeforeCompile = s => { s.uniforms.uRim = U.uRim; s.fragmentShader = serap(s.fragmentShader, { nipis: .9 }); s.uniforms.uT = U.uT; s.uniforms.uMata = U.uMata; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uT;uniform vec3 uMata;').replace('#include <begin_vertex>', `#include <begin_vertex>
  #ifdef USE_INSTANCING
  vec3 ak=(modelMatrix*vec4(instanceMatrix[3].xyz,1.)).xyz;float jr=distance(ak.xz,uMata.xz);transformed*=1.-smoothstep(26.,44.,jr);float tp=position.y*position.y*9.;float an=sin(uT*1.7+ak.x*.45+ak.z*.3)+.45*sin(uT*4.1+ak.x*1.7);transformed.x+=an*.035*tp;transformed.z+=an*.02*tp;
  #endif`); }; return m; })();
const bahanBatu = M => bhB ||= new T.MeshStandardMaterial({ map: M.batu.map, normalMap: M.batu.normalMap, roughness: .95 });

const taburan = (J, G, k, adun) => {
  const L = LAMAN[k]; if (!L) return; const r = window.Seni3.Rawak(k.length * 313 + 5), fbm = window.Seni3.fbm, SEL = 1, grid = new Set(), kunci = (x, z) => (floor(x) + 500) * 2000 + floor(z) + 500;
  for (const a of adun) for (const [x0, z0, x1, z1] of a.tapakan) for (let x = floor(x0 - .25); x <= x1 + .25; x += SEL) for (let z = floor(z0 - .25); z <= z1 + .25; z += SEL) grid.add(kunci(x, z));
  const air = []; G.traverse(m => { if (m.material === J.M.air) { m.geometry.computeBoundingBox(); const b = m.geometry.boundingBox, p = m.position; air.push({ x: p.x, z: p.z, w: (b.max.x - b.min.x) / 2, d: (b.max.y - b.min.y) / 2, bulat: m.geometry.type === 'CircleGeometry' }); } });
  const basah = (x, z, t) => air.some(o => o.bulat ? hypot(x - o.x, z - o.z) < o.w + t : abs(x - o.x) < o.w + t && abs(z - o.z) < o.d + t), zA = k === 'kota' ? J.zD - 62 : -112, zB = 40, X = 50, PETAK = 25;
  const m4 = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), c = new T.Color(), c2 = new T.Color(), v = new T.Vector3(), sk = new T.Vector3(), akar = new T.Group(); akar.name = 'taburan';
  const tabur = (n, geo, mat, buat) => { const P = new Map(); for (let i = 0, cuba = 0; i < n && cuba < n * 9; cuba++) { const x = (r() < .5 ? -1 : 1) * r() ** 1.55 * X, z = r(zA, zB), rp = fbm(x / 46 + 4, z / 46 + 9, 64, 3, 3); if (!buat.lepas && r() > (rp - .3) * 3 + .12 || grid.has(kunci(x, z)) || basah(x, z, .25)) { continue; } const h = floor(x / PETAK) * 100 + floor(z / PETAK); (P.get(h) || P.set(h, []).get(h)).push([x, z, rp]); i++; }
    for (const s of P.values()) { const I = new T.InstancedMesh(geo, mat, s.length); s.forEach(([x, z, rp], i) => { buat(x, z, rp); m4.compose(v, q.setFromEuler(e), sk); I.setMatrixAt(i, m4); I.setColorAt(i, c); }); I.receiveShadow = true; I.penuh = s.length; I.computeBoundingSphere(); akar.add(I); } };
  const [nR, w1, w2] = L.rumput; tabur(nR, rumpun(), bahanHidup(), (x, z, rp) => { v.set(x, 0, z); e.set(0, r(0, 7), 0); const t = r(.75, 1.5) * (basah(x, z, 3) ? 2 : 1); sk.set(t * 1.25, t, t * 1.25); c.set(w1).lerp(c2.set(w2), min(1, max(0, (rp - .4) * 3 + r(-.25, .25)))).multiplyScalar(r(.8, 1.12)); });
  const [nB, ...wB] = L.bunga; tabur(nB, kuntum(), bahanHidup(), (x, z) => { v.set(x, 0, z); e.set(0, r(0, 7), 0); const t = r(.8, 1.5); sk.set(t, t, t); c.set(wB[floor(r(0, wB.length))]); });
  const [nK, wK] = L.batu, bt = (x, z) => { const t = r() ** 3 * .22 + .035; v.set(x, t * .25, z); e.set(r(-.4, .4), r(0, 7), r(-.4, .4)); sk.set(t * r(.9, 1.5), t * r(.55, .8), t); c.set(wK).multiplyScalar(r(.7, 1.05)); }; bt.lepas = true; tabur(nK, new T.IcosahedronGeometry(1, 1), bahanBatu(J.M), bt);
  G.add(akar); if (k === 'kota') { const p = Alam.pancut(); p.position.set(0, 0, J.zD + 15); G.add(p); }
  (J.alam ||= {})[k] = { tanah: Alam.petaTanah(k, adun, zA - 6, zB + 6, basah), alir: Alam.petaAlir(k, G, adun, J.M) }; return akar;
};
// Kelip-kelip malam: setiap satu memancar, jadi terkena bloom
const kelip = J => { const n = 70, g = new T.IcosahedronGeometry(.022, 0), m = new T.MeshBasicMaterial({ color: new T.Color(3.4, 2.5, .9), transparent: true, blending: T.AdditiveBlending, depthWrite: false }); m.onBeforeCompile = s => { s.uniforms.uT = U.uT; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uT;').replace('#include <begin_vertex>', `#include <begin_vertex>
  #ifdef USE_INSTANCING
  float f=instanceMatrix[3].x*3.1+instanceMatrix[3].z*1.7;transformed*=smoothstep(-.2,.7,sin(uT*1.3+f*5.));transformed+=vec3(sin(uT*.5+f),sin(uT*.7+f*2.)*.35,cos(uT*.4+f*1.3))*1.1;
  #endif`); }; const I = new T.InstancedMesh(g, m, n), r = window.Seni3.Rawak(91), M4 = new T.Matrix4(); for (let i = 0; i < n; i++) { M4.makeTranslation(r(-17, 17), r(.4, 2.6), r(-17, 17)); I.setMatrixAt(i, M4); } I.frustumCulled = false; J.S.add(I); return I; };

// ---- Paip penuh: adegan HDR → bloom → cahaya isipadu → gred ----
const VS = 'varying vec2 vUv;void main(){vUv=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}';
const bh = (fs, u, o = {}) => new T.ShaderMaterial({ vertexShader: VS, fragmentShader: 'varying vec2 vUv;' + fs, uniforms: u, depthTest: false, depthWrite: false, toneMapped: false, ...o });
class Paip {
  constructor(J, a) {
    this.J = J; this.hd = a === 3; this.ringan = a === 1; // ringan: gred warna sahaja
    const h = T.HalfFloatType; this.pr = 1; this.n = 0; this.cam = new T.PerspectiveCamera(); this.cam.matrixAutoUpdate = true;
    this.adegan = new T.WebGLRenderTarget(4, 4, { type: h, samples: this.hd ? 4 : 2, depthTexture: new T.DepthTexture(4, 4, T.UnsignedIntType) });
    this.lalu = new T.WebGLRenderTarget(4, 4, { type: h, depthBuffer: false }); this.salin = bh('uniform sampler2D t,tD;void main(){gl_FragColor=vec4(texture2D(t,vUv).rgb,135./(900.-899.85*texture2D(tD,vUv).r));}', { t: { value: null }, tD: { value: null } });
    this.pantul = new T.WebGLRenderTarget(4, 4, { type: h, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter, samples: 0 }); this.isipadu = new T.WebGLRenderTarget(4, 4, { type: h, depthBuffer: false });
    this.tangga = [...Array(this.hd ? 6 : 5)].map(() => new T.WebGLRenderTarget(4, 4, { type: h, depthBuffer: false }));
    this.kuad = new T.Mesh(new T.PlaneGeometry(2, 2)); this.kuad.frustumCulled = false; this.sat = new T.PerspectiveCamera(); const V = (n = 2) => ({ value: n === 2 ? new T.Vector2() : new T.Vector3() }), t = () => ({ value: null }), f = (x = 0) => ({ value: x });
    // 4. Bloom: hanya cahaya yang melebihi ambang (lampu, tingkap, matahari) disebar melalui piramid
    this.turun = bh(`uniform sampler2D t;uniform vec2 p;uniform float am,mula;vec3 s(float x,float y){vec3 c=min(texture2D(t,vUv+p*vec2(x,y)).rgb,vec3(24.));if(mula>.5){float l=max(c.r,max(c.g,c.b)),k=clamp(l-am+.3,0.,.6);k=k*k/2.4;c*=max(k,l-am)/max(l,1e-4);c/=1.+l*.12;}return c;}
      void main(){vec3 a=s(0.,0.)*.125,b=(s(-1.,-1.)+s(1.,-1.)+s(-1.,1.)+s(1.,1.))*.125,c=(s(-2.,0.)+s(2.,0.)+s(0.,-2.)+s(0.,2.))*.0625,d=(s(-2.,-2.)+s(2.,-2.)+s(-2.,2.)+s(2.,2.))*.03125;gl_FragColor=vec4(a+b+c+d,1.);}`, { t: t(), p: V(), am: f(1), mula: f() });
    this.naik = bh(`uniform sampler2D t;uniform vec2 p;uniform float k;void main(){vec3 c=texture2D(t,vUv).rgb*4.;c+=(texture2D(t,vUv+vec2(p.x,0.)).rgb+texture2D(t,vUv-vec2(p.x,0.)).rgb+texture2D(t,vUv+vec2(0.,p.y)).rgb+texture2D(t,vUv-vec2(0.,p.y)).rgb)*2.;c+=texture2D(t,vUv+p).rgb+texture2D(t,vUv-p).rgb+texture2D(t,vUv+vec2(p.x,-p.y)).rgb+texture2D(t,vUv+vec2(-p.x,p.y)).rgb;gl_FragColor=vec4(c/16.*k,1.);}`, { t: t(), p: V(), k: f(1) }, { blending: T.AdditiveBlending, transparent: true });
    // 5. Cahaya isipadu: rambat sepanjang pandangan, baca peta bayang matahari; lampu dikira terus
    this.udara = bh(`uniform sampler2D tD;uniform sampler2DShadow tB;uniform mat4 IPV,MB,PV;uniform vec3 cam,sur,wS,L0,L1,L2,wL,wK,uS;uniform float is,lp,ada,skala,nisbah,kb,masa,js;
      float jauh(vec2 u){return 135./(900.-899.85*texture2D(tD,u).r);}
      float hh(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}float hn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec2 o=vec2(0.,1.);return mix(mix(mix(hh(i),hh(i+o.yxx),f.x),mix(hh(i+o.xyx),hh(i+o.yyx),f.x),f.y),mix(mix(hh(i+o.xxy),hh(i+o.yxy),f.x),mix(hh(i+o.xyy),hh(i+o.yyy),f.x),f.y),f.z);}
      // Bayang sentuh: sinar pendek ke arah matahari dalam peta kedalaman, untuk bayang halus di kaki dan bawah benda
      float sentuh(vec3 P,float j,float r){if(j>20.||ada<.5)return 1.;vec3 n=normalize(cross(dFdx(P),dFdy(P)));if(dot(n,cam-P)<0.)n=-n;if(dot(n,sur)<.08)return 1.;vec4 b=MB*vec4(P+n*.05,1.);b.xyz/=b.w;if(texture(tB,vec3(b.xy,b.z-.0012))<.5)return 1.;float o=0.;for(int i=0;i<B;i++){float s=(float(i)+r)/float(B)*.42;vec4 q=PV*vec4(P+n*(.012+j*.0015)+sur*s,1.);vec2 u=q.xy/q.w*.5+.5;float d=q.w-jauh(u);if(d>.008+j*.001&&d<.3)o=max(o,1.-s*1.7);}return 1.-o*.5*smoothstep(20.,12.,j);}
      float lam(vec3 o,vec3 d,float t,vec3 l){vec3 q=o-l;float b=dot(d,q),c=dot(q,q),s=1./sqrt(max(c-b*b,.02));return s*(atan((t+b)*s)-atan(b*s));}
      // Oklusi ambien: sudut, celah dan kaki watak digelapkan mengikut bentuk sekeliling (disimpan dalam alfa)
      // Kedudukan dikira di tengah texel; jika tidak, permukaan condong menggelapkan dirinya sendiri dan berjalur
      vec2 tepat(vec2 u){vec2 s=vec2(textureSize(tD,0));return (floor(clamp(u,vec2(0.),vec2(.99999))*s)+.5)/s;}
      vec3 dn(vec2 u){u=tepat(u);vec4 w=IPV*vec4(vec3(u,texture2D(tD,u).r)*2.-1.,1.);return w.xyz/w.w;}
      float celah(vec3 P,float j,float r){if(j>45.)return 1.;vec3 n=normalize(cross(dFdx(P),dFdy(P)));if(dot(n,cam-P)<0.)n=-n;float R=clamp(skala*.55/j,.004,.12),a=0.;for(int i=0;i<A;i++){float k=(float(i)+.5)/float(A),q=(float(i)+r)*2.39996;vec3 v=dn(vUv+vec2(cos(q)*nisbah,sin(q))*R*k)-P;float d=dot(v,v);a+=max(0.,dot(v,n)-.012-.0012*j)/(d+.02)*smoothstep(1.2,.2,d);}return mix(clamp(1.-a*.85/float(A),.35,1.),1.,smoothstep(28.,45.,j));}
      void main(){vec2 uv=tepat(vUv);float z=texture2D(tD,uv).r;vec4 w=IPV*vec4(uv*2.-1.,z*2.-1.,1.);vec3 v=w.xyz/w.w-cam;float j=length(v);vec3 d=v/j;float J=min(j,42.),st=J/float(N),r=(mod((mod(floor(gl_FragCoord.x),3.)+3.*mod(floor(gl_FragCoord.y),3.))*4.,9.)+.5)/9.,jum=0.;
        for(int i=0;i<N;i++){float s=st*(float(i)+r);vec3 p=cam+d*s;vec4 q=MB*vec4(p,1.);q.xyz/=q.w;float l=1.;if(ada>.5&&all(greaterThan(q.xyz,vec3(.003)))&&all(lessThan(q.xyz,vec3(.997))))l=texture(tB,vec3(q.xy,q.z-.0012));jum+=l*exp(-max(p.y,0.)*.11);}
        float g=.62,mu=dot(d,sur),ph=(1.-g*g)/pow(1.+g*g-2.*g*mu,1.5)*.16+.05;vec3 c=wS*jum*st/42.*ph*is;
        float t=min(j,60.);c+=wL*lp*(lam(cam,d,t,L0)+lam(cam,d,t,L1)+lam(cam,d,t,L2));vec3 P=v+cam;float al=celah(P,j,r)*sentuh(P,j,r);
        // Kabus rendah: menebal dekat tanah, bergerak perlahan, dan hanya di kejauhan supaya watak kekal jelas
        {float t2=min(j,150.),t1=min(9.,t2),dy=d.y,b=.5,I=abs(dy)<.001?t2-t1:(exp(-dy*b*t1)-exp(-dy*b*t2))/(dy*b);I*=exp(-max(cam.y,0.)*b);vec3 q=cam+d*min(j,46.);float n=hn(q*vec3(.085,.3,.085)+vec3(masa*.05,0.,masa*.03))*.65+hn(q*vec3(.23,.6,.23)-vec3(masa*.07,0.,0.))*.35;float m=(1.-exp(-I*.03*kb))*smoothstep(.12,.8,n)*.8;c=c*(1.-m*.5)+mix(wK,wS*.32,.25+.4*pow(max(mu,0.),6.))*m;al*=1.-m;}
        // Jalur cahaya: dari matahari di skrin, terhalang oleh bangunan dan pokok
        if(uS.z>.01){float s=0.;for(int i=0;i<A;i++){vec2 u=mix(vUv,uS.xy,(float(i)+r)/float(A)*.92);if(u.x>0.&&u.x<1.&&u.y>0.&&u.y<1.)s+=step(.99999,texture2D(tD,u).r)*(1.-float(i)/float(A)*.4);}vec2 e=(vUv-uS.xy)*vec2(1./nisbah,1.);c+=wS*s/float(A)*exp(-dot(e,e)*2.6)*js*uS.z;}
        gl_FragColor=vec4(c,al);}`, { PV: { value: new T.Matrix4() }, wK: { value: new T.Color() }, uS: V(3), kb: f(), masa: f(), js: f(), skala: f(1), nisbah: f(1), tD: t(), tB: t(), IPV: { value: new T.Matrix4() }, MB: { value: new T.Matrix4() }, cam: V(3), sur: V(3), wS: { value: new T.Color() }, wL: { value: new T.Color(0xffb870) }, L0: V(3), L1: V(3), L2: V(3), is: f(), lp: f(), ada: f() }, { defines: { N: this.hd ? 22 : 12, A: this.hd ? 12 : 9, B: this.hd ? 9 : 6 } });
    // 6. Gred: ACES filem, kemudian bayang ungu, sorotan emas, ketepuan, kontras, vignet dan ditir
    this.akhir = bh(`uniform sampler2D tA,tK,tI,tD;uniform float penuh;uniform vec2 pI;uniform vec3 bayang,terang;uniform float dedah,bl,tepu,kontras,vig,t;
      vec3 aces(vec3 c){c*=dedah/.6;c=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777)*c;c=(c*(c+.0245786)-.000090537)/(c*(.983729*c+.432951)+.238081);return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*c,0.,1.);}
      // Haluskan hingar tetapi berhenti di tepi objek, supaya watak kekal tajam
      float jauh(vec2 u){return 135./(900.-899.85*texture2D(tD,u).r);}
      vec4 udara(){float z=jauh(vUv),n=0.;vec4 c=vec4(0.);for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){
        vec2 u=vUv+vec2(x,y)*pI;float w=exp(-abs(jauh(u)-z)/(z*.03+.02))+.0005;c+=texture2D(tI,u)*w;n+=w;}return c/n;}
      void main(){vec3 c=texture2D(tA,vUv).rgb;if(penuh>.5){vec4 u=udara();c*=mix(u.a,1.,smoothstep(.9,2.2,max(c.r,max(c.g,c.b))));c+=texture2D(tK,vUv).rgb*bl+u.rgb;}c=aces(c);c=mix(c*12.92,1.055*pow(max(c,vec3(1e-5)),vec3(1./2.4))-.055,step(.0031308,c));
        float l=dot(c,vec3(.2126,.7152,.0722));c+=bayang*(1.-l)*(1.-l);c*=mix(vec3(1.),terang,smoothstep(.25,.95,l));c=mix(vec3(dot(c,vec3(.2126,.7152,.0722))),c,tepu);c=mix(c,c*c*(3.-2.*c),kontras*2.);
        vec2 q=vUv-.5;c*=1.-vig*smoothstep(.12,.62,dot(q,q)*1.5);c+=(fract(sin(dot(gl_FragCoord.xy+t,vec2(12.9898,78.233)))*43758.5453)-.5)/255.;gl_FragColor=vec4(c,1.);}`, { tA: { value: this.adegan.texture }, tK: { value: this.tangga[0].texture }, tI: { value: this.isipadu.texture }, penuh: { value: this.ringan ? 0 : 1 }, tD: { value: this.adegan.depthTexture }, pI: V(), bayang: V(3), terang: V(3), dedah: f(1), bl: f(), tepu: f(1), kontras: f(), vig: f(), t: f() });
    U.tPantul.value = this.pantul.texture;
  }
  setPixelRatio(p) { this.pr = p; }
  setSize(w, h) { const W = max(2, floor(w * this.pr)), H = max(2, floor(h * this.pr)), b = k => [max(2, W >> k), max(2, H >> k)]; this.adegan.setSize(W, H); this.isipadu.setSize(...b(1)); this.lalu.setSize(...b(1)); const p = this.hd ? .5 : .36; this.pantul.setSize(max(2, floor(W * p)), max(2, floor(H * p))); this.tangga.forEach((r, i) => r.setSize(...b(i + 1))); this.akhir.uniforms.pI.value.set(2 / W, 2 / H); this.n = 0; }
  dispose() { Alam.A.uSkrin.value = 0; Alam.A.tLalu.value = null; U.uPantul.value = 0; U.tPantul.value = null; this.adegan.depthTexture.dispose(); for (const r of [this.adegan, this.pantul, this.isipadu, this.lalu, ...this.tangga]) r.dispose(); for (const m of [this.salin, this.turun, this.naik, this.udara, this.akhir]) m.dispose(); this.kuad.geometry.dispose(); }
  lukis(m, ke) { this.kuad.material = m; this.J.R.setRenderTarget(ke); this.J.R.render(this.kuad, this.sat); }
  cermin() {
    const { J, cam: c } = this, C = J.C; if (C.position.y < PARAS + .1) { U.uPantul.value = 0; return; } C.updateMatrixWorld(); const e = C.matrixWorld.elements;
    c.position.set(C.position.x, 2 * PARAS - C.position.y, C.position.z); c.up.set(e[4], -e[5], e[6]); c.lookAt(c.position.x - e[8], c.position.y + e[9], c.position.z - e[10]); c.near = C.near; c.far = C.far; c.updateMatrixWorld(); c.projectionMatrix.copy(C.projectionMatrix);
    U.uMP.value.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(c.projectionMatrix).multiply(c.matrixWorldInverse);
    // Satah potong condong: apa-apa di bawah paras air tidak masuk ke dalam cermin
    const m = c.matrixWorld.elements, x = m[1], y = m[5], z = m[9], w = m[13] - PARAS, P = c.projectionMatrix.elements, k = 2 / (x * (Math.sign(x) + P[8]) / P[0] + y * (Math.sign(y) + P[9]) / P[5] - z + w * (1 + P[10]) / P[14]); P[2] = x * k; P[6] = y * k; P[10] = z * k + 1 - .003; P[14] = w * k; c.projectionMatrixInverse.copy(c.projectionMatrix).invert();
    const S = [], sm = J.R.shadowMap, au = sm.autoUpdate, nu = sm.needsUpdate; J.S.traverseVisible(o => { if (o.name === 'taburan' || o.name === 'hampar' || o.isPoints || o.material && (o.material === J.M.air || o.material === J.M.lantai || o.material === J.M.zelij)) S.push(o); }); const sk = Alam.A.uSkrin.value, tm = Alam.A.uTimbul.value; Alam.A.uSkrin.value = Alam.A.uTimbul.value = 0; const pulih = Lancar.cermin(J, S), nm = S.map(o => o.visible); for (const o of S) o.visible = false; sm.autoUpdate = sm.needsUpdate = false;
    J.R.setRenderTarget(this.pantul); J.R.render(J.S, c); Alam.A.uSkrin.value = sk; Alam.A.uTimbul.value = tm; S.forEach((o, i) => { o.visible = nm[i]; }); pulih(); sm.autoUpdate = au; sm.needsUpdate = nu; U.uPantul.value = 1;
  }
  render() {
    const { J } = this, R = J.R, g = GAYA[J._masa] || GAYA.siang, D = this.turun.uniforms, N = this.naik.uniforms, A = this.udara.uniforms, F = this.akhir.uniforms, tg = this.tangga;
    if (!this.ringan && (this.hd || this.n % 2 === 0)) this.cermin(); this.n++;
    R.setRenderTarget(this.adegan); R.render(J.S, J.C);
    if (!this.ringan) {
    if (this.hd) { const q = this.salin.uniforms, B = Alam.A; q.t.value = this.adegan.texture; q.tD.value = this.adegan.depthTexture; this.lukis(this.salin, this.lalu); B.tLalu.value = this.lalu.texture; B.uVPl.value.multiplyMatrices(J.C.projectionMatrix, J.C.matrixWorldInverse); B.uSkrin.value = 1; }
    let s = this.adegan; tg.forEach((r, i) => { D.t.value = s.texture; D.p.value.set(1 / s.width, 1 / s.height); D.am.value = g.am; D.mula.value = i ? 0 : 1; this.lukis(this.turun, r); s = r; });
    const ac = R.autoClear; R.autoClear = false; for (let i = tg.length - 1; i > 0; i--) { N.t.value = tg[i].texture; N.p.value.set(1 / tg[i].width, 1 / tg[i].height); N.k.value = .82; this.lukis(this.naik, tg[i - 1]); } R.autoClear = ac;
    const sh = J.sur.shadow, dt = J.sur.castShadow && sh.map?.depthTexture; A.tD.value = this.adegan.depthTexture; A.tB.value = dt || null; A.ada.value = dt ? 1 : 0; A.MB.value.copy(sh.matrix); A.IPV.value.copy(J.C.matrixWorld).multiply(J.C.projectionMatrixInverse); A.cam.value.copy(J.C.position); A.sur.value.copy(J.uL.sur.value); A.wS.value.copy(J.sur.color); J.L.forEach((l, i) => A['L' + i].value.copy(l.position)); A.is.value = g.is; A.PV.value.multiplyMatrices(J.C.projectionMatrix, J.C.matrixWorldInverse); A.wK.value.copy(J.S.fog.color); A.kb.value = g.kb * (1 - (J._dl || 0)); A.masa.value = U.uT.value; A.js.value = g.js; { const q = V3s.copy(J.uL.sur.value).multiplyScalar(500).add(J.C.position).applyMatrix4(J.C.matrixWorldInverse), z = q.z; q.applyMatrix4(J.C.projectionMatrix); const k = max(abs(q.x), abs(q.y)); A.uS.value.set(q.x * .5 + .5, q.y * .5 + .5, z < 0 ? max(0, min(1, (1.5 - k) / .5)) : 0); } A.skala.value = J.C.projectionMatrix.elements[5] * .5; A.nisbah.value = 1 / J.C.aspect; A.lp.value = g.lp; this.lukis(this.udara, this.isipadu);
    }
    F.bayang.value.set(...g.bayang); F.terang.value.set(...g.terang); F.dedah.value = R.toneMappingExposure; F.bl.value = g.bl; F.tepu.value = g.tepu; F.kontras.value = g.kontras; F.vig.value = g.vig; F.t.value = this.n % 97; this.lukis(this.akhir, null);
  }
}
window.Sinar = { U, GAYA, siapkan, taburan, kelip, alam: J => { J.zarah = Alam.zarah(J); J.hampar = Alam.hampar(J, luasF(.16)); },
  boleh: R => R.extensions.has('EXT_color_buffer_float') || R.extensions.has('EXT_color_buffer_half_float'), paip: (J, a) => new Paip(J, a),
  // Ketumpatan taburan mengikut aras; dipanggil apabila kualiti atau tempat bertukar
  tumpat(J) { // aras 0: tanpa peta celah dan kekasaran supaya telefon lama kekal lancar
    const pbr = J.aras > 0; if (J.M && J.M._pbr !== pbr) { for (const m of Object.values(J.M)) if (m.isMaterial && (m.aoMap || m._ao)) { m._ao ||= m.aoMap; m.aoMap = m.roughnessMap = pbr ? m._ao : null; m.needsUpdate = true; } Object.defineProperty(J.M, '_pbr', { value: pbr, configurable: true, enumerable: false }); }
    const f = [.0, .3, .6, 1][J.aras]; J.S?.traverse(o => { if (o.name === 'taburan') { o.visible = f > 0; for (const m of o.children) m.count = Math.ceil(m.penuh * f); } if (o.name === 'pancut') { o.visible = J.aras > 0; } }); const B = Alam.A; B.uTimbul.value = J.aras === 3 ? 1 : 0; for (const m of J.zarah?.semua || []) m.count = Math.ceil(m.penuh * f); this._j = null; },
  masa(J) { const g = GAYA[J._masa]; U.uKilat.value = g.kl; Alam.A.uBuih.value.copy(J.uL.bawah.value).lerp(new T.Color(1, 1, 1), .72).multiplyScalar(J._masa === 'malam' ? .38 : 1); U.uRim.value.setRGB(...g.rim); J.M.kisi.emissiveIntensity = g.kisi; if (J.kelip) J.kelip.visible = J._masa !== 'siang'; },
  langkah(J, t) { U.uT.value = t; const o = U.uMata.value.copy(J.mula ? J.pos : J.C.position), B = Alam.A; B.uT.value = t; B.uMata.value.copy(o);
    if (this._jk !== J.kini || this._j === null) { this._jk = J.kini; const q = J.alam?.[J.kini]; if (q) { B.tTopeng.value = q.tanah.topeng; B.tWarna.value = q.tanah.warna; B.uPetakB.value = q.tanah.B; B.tAlir.value = q.alir?.t || Alam.kosong(); B.uAlirB.value = q.alir?.B || [0, 0, 1, 1]; } }
    if (J.zarah) { const z = Alam.ZARAH[J.kini] || {}, luar = J.aras > 0 && !(J._dl > .3), { d, p } = J.zarah; d.visible = luar && !!z.daun; p.visible = luar && !!z.pasir; if (z.daun && d._k !== J.kini) { d._k = J.kini; const c = new T.Color(), e = new T.Color(z.daun[1]); for (let i = 0; i < d.penuh; i++) d.setColorAt(i, c.set(z.daun[0]).lerp(e, (i * .618) % 1)); d.instanceColor.needsUpdate = true; } }
    if (J.hampar) { const P = Alam.PETAK; J.hampar.visible = J.aras > 1; J.hampar.position.set(Math.round(o.x / P) * P, 0, Math.round(o.z / P) * P); }
 if (this._j !== J.kini || (this._n = (this._n || 0) + 1) % 12 === 0) { this._j = J.kini; for (const G of J.D[J.kini]?.G.children || []) if (G.name === 'taburan') for (const m of G.children) m.visible = m.boundingSphere.center.distanceTo(o) - m.boundingSphere.radius < 45; } if (J.kelip) { J.kelip.position.set(Math.round(J.pos.x / 6) * 6, 0, Math.round(J.pos.z / 6) * 6); } }
};
}
