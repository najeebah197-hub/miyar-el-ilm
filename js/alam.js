/* Alam: kesan permukaan dan alam bagi dunia 3D.
   1 daun bertopeng alfa  2 pantulan ruang skrin (SSR)  3 anjakan: relief pada batu dan hamparan pasir yang benar-benar timbul
   4 peta aliran air dan buih  5 sistem zarah GPU. Dipanggil oleh sinar.js. */
{
const T = THREE, { PI, sin, cos, abs, min, max, floor, hypot } = Math;
const A = { tLalu: { value: null }, uVPl: { value: new T.Matrix4() }, uSkrin: { value: 0 }, uTimbul: { value: 0 }, tAlir: { value: null }, uAlirB: { value: null }, uBuih: { value: new T.Color(1, 1, 1) }, tTopeng: { value: null }, tWarna: { value: null }, uPetakB: { value: null }, uT: { value: 0 }, uMata: { value: new T.Vector3() } };
A.uAlirB.value = [0, 0, 1, 1]; A.uPetakB.value = [0, 0, 1, 1];
const kanvas = (w, h = w) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

// ---- 1. Daun: helaian dilukis pada topeng alfa; bahagian lain kad dibuang oleh GPU ----
const daun = () => {
  const W = 512, H = 256, c = kanvas(W, H), g = c.getContext('2d'), a = kanvas(W, H), k = a.getContext('2d'), r = window.Seni3.Rawak(77);
  g.fillStyle = '#b9c79a'; g.fillRect(0, 0, W, H); k.fillStyle = '#000'; k.fillRect(0, 0, W, H);
  const helai = (x, y, q, l, w) => { for (const [d, t] of [[k, '#fff'], [g, `hsl(${r(70, 98)},${r(34, 48)}%,${r(64, 82)}%)`]]) { d.save(); d.translate(x, y); d.rotate(q); d.fillStyle = t; d.beginPath(); d.moveTo(0, 0); d.bezierCurveTo(w, -l * .3, w * .8, -l * .75, 0, -l); d.bezierCurveTo(-w * .8, -l * .75, -w, -l * .3, 0, 0); d.fill(); if (d === g) { d.strokeStyle = 'rgba(250,255,220,.55)'; d.lineWidth = 1.6; d.beginPath(); d.moveTo(0, 0); d.lineTo(0, -l * .92); d.stroke(); d.fillStyle = 'rgba(40,70,40,.16)'; d.beginPath(); d.moveTo(0, 0); d.bezierCurveTo(w, -l * .3, w * .8, -l * .75, 0, -l); d.fill(); } d.restore(); } };
  const ranting = (x0, y0, x1, y1, t) => { for (const [d, w] of [[k, '#fff'], [g, '#8a7a58']]) { d.strokeStyle = w; d.lineWidth = t; d.beginPath(); d.moveTo(x0, y0); d.lineTo(x1, y1); d.stroke(); } };
  ranting(128, 256, 128, 60, 5); for (let i = 0; i < 9; i++) for (const s of [1, -1]) { const y = 236 - i * 21; helai(128, y, s * r(.75, 1.2) * (1 - i * .045), r(88, 112) * (1 - i * .035), r(19, 25)); } helai(128, 76, .06, 72, 20);
  // Dahan pain: jarum rapat di kiri dan kanan
  ranting(384, 256, 384, 14, 6); for (let i = 0; i < 46; i++) for (const s of [1, -1]) { const y = 250 - i * 5.1, l = 118 * sin(min(1, .22 + i / 58) * PI * .93) + 16; helai(384, y, s * r(.72, 1.02), l, r(5, 7.5)); }
  const map = new T.CanvasTexture(c), alphaMap = new T.CanvasTexture(a); map.colorSpace = T.SRGBColorSpace; map.anisotropy = 4;
  return new T.MeshStandardMaterial({ map, alphaMap, alphaTest: .42, alphaToCoverage: true, side: T.DoubleSide, vertexColors: true, roughness: .82 });
};
// Normal kad mengikut bentuk rimbunan, bukan kad, supaya pokok kelihatan bulat dan lembut
const normalDaun = f => f.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal=normalize(vNormal);nonPerturbedNormal=normal;');

// ---- 2. Pantulan ruang skrin: sinar pantulan dirambat dalam gambar dan kedalaman bingkai sebelumnya ----
const skrinV = s => s.includes('vDunia') ? s : s.replace('#include <common>', '#include <common>\nvarying vec3 vDunia;').replace('#include <project_vertex>', '#include <project_vertex>\nvDunia=(modelMatrix*vec4(transformed,1.)).xyz;');
const skrin = (f, kuat, syarat = '1.') => (f.includes('vDunia') ? f : f.replace('#include <common>', '#include <common>\nvarying vec3 vDunia;')).replace('#include <common>', '#include <common>\nuniform sampler2D tLalu;uniform mat4 uVPl;uniform float uSkrin;').replace('#include <opaque_fragment>', `if(uSkrin>.5){vec3 nS=inverseTransformDirection(normal,viewMatrix),vS=normalize(vDunia-cameraPosition),rS=reflect(vS,nS);float fS=(.05+.7*pow(1.-clamp(dot(nS,-vS),0.,1.),3.))*(1.-smoothstep(.45,.92,roughnessFactor))*${kuat.toFixed(2)}*(${syarat});
  if(fS>.012){float lS=.12,pS=0.;vec4 hS=vec4(0.);for(int i=0;i<15;i++){pS=lS;lS=lS*1.3+.06;vec4 q=uVPl*vec4(vDunia+nS*.03+rS*lS,1.);if(q.w<.1)break;vec2 u=q.xy/q.w*.5+.5;if(u.x<0.||u.y<0.||u.x>1.||u.y>1.)break;float d=q.w-textureLod(tLalu,u,0.).a;
    if(d>0.){if(d<(lS-pS)*1.6+.15){float a=pS,b=lS;for(int j=0;j<4;j++){float m=(a+b)*.5;q=uVPl*vec4(vDunia+nS*.03+rS*m,1.);u=q.xy/q.w*.5+.5;if(q.w>textureLod(tLalu,u,0.).a)b=m;else a=m;}vec2 e=smoothstep(vec2(0.),vec2(.12),u)*smoothstep(vec2(0.),vec2(.12),1.-u);hS=vec4(min(textureLod(tLalu,u,0.).rgb,vec3(4.)),e.x*e.y*(1.-smoothstep(9.,16.,lS)));}break;}}
    outgoingLight=mix(outgoingLight,hS.rgb,clamp(fS,0.,.75)*hS.a);}}
  #include <opaque_fragment>`);

/* ---- 3. Anjakan. Relief: setiap piksel batu mencari kedalaman sebenar daripada peta tinggi (saluran biru ORM),
   jadi alur turapan dan bata kelihatan dalam. Hamparan pasir di sekeliling pemain pula dianjak bucunya. ---- */
const relief = (f, dalam) => f.replace('#include <uv_pars_fragment>', `#include <uv_pars_fragment>
  uniform float uTimbul;vec2 uvAsal(){return vMapUv;}vec2 uvP;
  #define vMapUv uvP
  #define vNormalMapUv uvP
  #define vAoMapUv uvP
  #define vRoughnessMapUv uvP`).replace('#include <normal_fragment_begin>', '#undef vNormalMapUv\n#include <normal_fragment_begin>\n#define vNormalMapUv uvP').replace('#include <map_fragment>', `uvP=uvAsal();
  #ifdef USE_ROUGHNESSMAP
  if(uTimbul>.5){float jR=length(vViewPosition),kR=${dalam.toFixed(3)}*(1.-smoothstep(8.,17.,jR));vec3 a0=dFdx(vViewPosition),a1=dFdy(vViewPosition);vec2 s0=dFdx(uvP),s1=dFdy(uvP);if(kR>.001){vec3 nR=normalize(vNormal),vR=vViewPosition/jR,q0=-a0,q1=-a1,r2=cross(q1,nR),r1=cross(nR,q0);float dt=dot(q0,r2),nv=max(dot(nR,vR),.22);
    if(abs(dt)>1e-12){vec3 gu=(r2*s0.x+r1*s1.x)/dt,gv=(r2*s0.y+r1*s1.y)/dt,dR=-(vR-nR*dot(nR,vR))/nv*kR;vec2 du=vec2(dot(gu,dR),dot(gv,dR));float n=mix(14.,7.,nv),l=0.,h=1.-textureGrad(roughnessMap,uvP,s0,s1).b,pl=0.,ph=h;vec2 u0=uvP;for(int i=0;i<14;i++){if(l>=h||l>=1.)break;pl=l;ph=h;l+=1./n;h=1.-textureGrad(roughnessMap,u0+du*l,s0,s1).b;}float w=(ph-pl)/max((ph-pl)+(l-h),1e-4);uvP=u0+du*mix(pl,l,clamp(w,0.,1.));}}}
  #endif
  #include <map_fragment>`);
const PETAK = 6.25, SISI = 50; // 6.25 m = satu ulangan tekstur pasir, jadi hamparan boleh melompat tanpa kesan
const hampar = (J, luasF) => {
  const n = 150, g = new T.PlaneGeometry(SISI, SISI, n, n); g.rotateX(-PI / 2); const P = g.attributes.position, U = g.attributes.uv; for (let i = 0; i < P.count; i++) U.setXY(i, P.getX(i) * .16, P.getZ(i) * .16);
  const p = J.M.pasir, m = new T.MeshStandardMaterial({ map: p.map, normalMap: p.normalMap, normalScale: p.normalScale, aoMap: p.aoMap, roughnessMap: p.roughnessMap, roughness: 1 });
  m.customProgramCacheKey = () => 'hampar'; m.onBeforeCompile = s => { Object.assign(s.uniforms, A);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
  uniform sampler2D tTopeng;uniform vec4 uPetakB;varying vec2 vPetak;varying float vTimbul;
  float hh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float hn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y);}
  float tinggi(vec2 w){float a=hn(w*.55)*.6+hn(w*1.3+9.)*.28,r=pow(1.-abs(sin(w.y*1.5+w.x*.35+hn(w*.4)*4.)),2.)*.22;return (a+r)*.085*textureLod(tTopeng,(w-uPetakB.xy)*uPetakB.zw,0.).r;}`).replace('#include <beginnormal_vertex>', `vec2 wH=(modelMatrix*vec4(position,1.)).xz;float tpH=1.-smoothstep(17.,24.5,max(abs(position.x),abs(position.z))),hH=tinggi(wH)*tpH;vec3 objectNormal=normalize(vec3(hH-tinggi(wH+vec2(.3,0.))*tpH,.3,hH-tinggi(wH+vec2(0.,.3))*tpH));`).replace('#include <begin_vertex>', 'vec3 transformed=position;transformed.y+=hH+.004;vPetak=(wH-uPetakB.xy)*uPetakB.zw;vTimbul=hH;');
    s.fragmentShader = luasF(relief(s.fragmentShader, .035).replace('#include <common>', '#include <common>\nuniform sampler2D tWarna;varying vec2 vPetak;varying float vTimbul;')).replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb*=texture2D(tWarna,vPetak).rgb*(.94+vTimbul*1.6);'); };
  const I = new T.Mesh(g, m); I.name = 'hampar'; I.receiveShadow = true; I.frustumCulled = false; I.visible = false; J.S.add(I); return I;
};
// Peta tanah setiap tempat: topeng (di mana pasir boleh timbul) dan warna tanah
const petaTanah = (k, a, zA, zB, basah) => {
  const X = 60, x0 = -X, w = X * 2, d = zB - zA, n = 512, c = kanvas(n), g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, n, n); g.filter = 'blur(1.5px)'; g.fillStyle = '#000'; const px = x => (x - x0) / w * n, pz = z => (z - zA) / d * n;
  for (const o of a) for (const [p, q, r, s] of o.tapakan) g.fillRect(px(p - .5), pz(q - .5), (r - p + 1) / w * n, (s - q + 1) / d * n); g.filter = 'none'; for (let y = 0; y < n; y += 4) for (let x = 0; x < n; x += 4) if (basah((x + 2) / n * w + x0, (y + 2) / n * d + zA, .8)) g.fillRect(x, y, 4, 4);
  const [w0, w1, z0] = a.find(o => o.tanah).tanah, e = 96, c2 = kanvas(e), h = c2.getContext('2d'), t = new T.Color(), u = new T.Color(w1); for (let y = 0; y < e; y++) for (let x = 0; x < e; x++) { const X = (x + .5) / e * w + x0, Y = z0 - ((y + .5) / e * d + zA), f = window.Seni3.fbm(X / 90 + 9, Y / 90 + 9, 64, 3); t.set(w0).lerp(u, f * .9).multiplyScalar(.85 + f * .3); h.fillStyle = '#' + t.getHexString(); h.fillRect(x, y, 1, 1); }
  const tp = new T.CanvasTexture(c), tw = new T.CanvasTexture(c2); tw.colorSpace = T.SRGBColorSpace; return { topeng: tp, warna: tw, B: [x0, zB, 1 / w, -1 / d] };
};

/* ---- 4. Peta aliran: R,G = arah arus; B = dekat dengan tebing, jeti atau kapal (buih). Arus membelok di sekeliling halangan. ---- */
const petaAlir = (k, G, a, M) => {
  const L = []; G.traverse(m => { if (m.material === M.air && m.parent === G) { m.geometry.computeBoundingBox(); const b = m.geometry.boundingBox, w = (b.max.x - b.min.x) / 2, d = (b.max.y - b.min.y) / 2; if (w > 5) L.push({ x: m.position.x, z: m.position.z, w, d, bulat: m.geometry.type === 'CircleGeometry' }); } }); if (!L.length) return null;
  const x0 = max(-150, min(...L.map(o => o.x - o.w))), x1 = min(150, max(...L.map(o => o.x + o.w))), z0 = max(-260, min(...L.map(o => o.z - o.d))), z1 = min(90, max(...L.map(o => o.z + o.d))), n = 320, c = kanvas(n), g = c.getContext('2d'), D = g.createImageData(n, n), fbm = window.Seni3.fbm;
  const dalam = (x, z) => { let j = -1e9, q = null; for (const o of L) { const t = o.bulat ? o.w - hypot(x - o.x, z - o.z) : min(o.w - abs(x - o.x), o.d - abs(z - o.z)); if (t > j) { j = t; q = o; } } return [j, q]; };
  const H = []; for (const o of a) { for (const h of o.halang) if (h.w < 12 && h.d < 14 && dalam(h.x, h.z)[0] > -1) H.push({ x: h.x, z: h.z, w: h.w, d: h.d, c: h.c, s: h.s }); for (const [p, q, r, s] of o.tapakan) if (min(r - p, s - q) < 4.5 && max(r - p, s - q) < 40 && dalam((p + r) / 2, (q + s) / 2)[0] > -2) H.push({ x: (p + r) / 2, z: (q + s) / 2, w: (r - p) / 2, d: (s - q) / 2, c: 1, s: 0 }); }
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const X = x0 + (x + .5) / n * (x1 - x0), Z = z0 + (y + .5) / n * (z1 - z0), i = (y * n + x) * 4, [j, q] = dalam(X, Z); let u = 0, v = 0, b = j < -3 ? 0 : max(0, 1 - max(0, j) / 1.25);
    if (q.bulat) { const e = 2, f = (p, s) => fbm(p / 70 + 3, s / 70 + 8, 64, 2, 5), s = 34; u = (f(X, Z + e) - f(X, Z - e)) * s * .5 + .25; v = -(f(X + e, Z) - f(X - e, Z)) * s * .5; } else if (q.w > q.d) u = .75; else v = .75; // sungai mengalir ikut panjangnya
    for (const h of H) { const dx = X - h.x, dz = Z - h.z, lx = dx * h.c - dz * h.s, lz = dx * h.s + dz * h.c, ax = max(0, abs(lx) - h.w), az = max(0, abs(lz) - h.d), t = hypot(ax, az), R2 = (h.w + h.d) ** 2 / 4, r2 = max(hypot(dx, dz) ** 2, R2); b = max(b, 1 - t / 1.1); const nx = dx / Math.sqrt(r2), nz = dz / Math.sqrt(r2), p = (u * nx + v * nz) * 2 * R2 / r2 * .5; u -= p * nx; v -= p * nz; const kk = 1 + R2 / r2 * .35; u *= kk; v *= kk; }
    D.data[i] = (max(-1, min(1, u)) * .5 + .5) * 255; D.data[i + 1] = (max(-1, min(1, v)) * .5 + .5) * 255; D.data[i + 2] = max(0, min(1, b)) * 255; D.data[i + 3] = 255; }
  g.putImageData(D, 0, 0); return { t: new T.CanvasTexture(c), B: [x0, z1, 1 / (x1 - x0), -1 / (z1 - z0)] };
};
const alirKepala = 'uniform sampler2D tAlir;uniform vec4 uAlirB;uniform vec3 uBuih;vec4 alA;';
// Dua fasa peta aliran digabung supaya riak bergerak mengikut arus tanpa meregang
const alirNormal = `vec2 wA=vDunia.xz;alA=texture2D(tAlir,(wA-uAlirB.xy)*uAlirB.zw);vec2 fA=(alA.rg-.5)*2.;float a0=fract(uT*.13),a1=fract(uT*.13+.5),wv=abs(a0*2.-1.);
  #define RIAK(k,o) mix(texture2D(normalMap,wA*k-fA*a0*o).xyz,texture2D(normalMap,wA*k+.37-fA*a1*o).xyz,wv)
  vec3 g1=RIAK(.11,.3)*2.-1.,g2=RIAK(.31,.62)*2.-1.,g3=texture2D(normalMap,wA*.047-vec2(uT*.006,-uT*.004)).xyz*2.-1.;vec3 gA=normalize(vec3(g1.xy*.17+g2.xy*.07+g3.xy*.13,1.));normal=normalize((viewMatrix*vec4(gA.x,gA.z,gA.y,0.)).xyz);
  float bh=RIAK(.17,.4).x+RIAK(.29,.6).y-1.;float buihA=(smoothstep(.62,.9,alA.b+bh*1.7)*.7+smoothstep(.16,.02,abs(alA.b-.38-.16*sin(uT*.7+vDunia.x*.35+vDunia.z*.3)+bh*.5))*.6)*smoothstep(.04,.3,alA.b);buihA=min(buihA,1.);`;
const alirBuih = 'outgoingLight=mix(outgoingLight,uBuih,buihA*.6);diffuseColor.a=max(diffuseColor.a,buihA*.75);';

// ---- 5. Sistem zarah: ribuan kedudukan dikira dalam GPU; kotak zarah sentiasa mengelilingi pemain ----
const ZARAH = {
  kota: { pasir: 1 }, arab: { pasir: 1.2 }, mesir: { pasir: 1 }, timbuktu: { pasir: 1.3 }, samarqand: { daun: [0xffd9e4, 0xd9c05c] }, melaka: { daun: [0x8fc05a, 0xffe6b0] },
  yunan: { daun: [0xa8b56a, 0xc9b25c] }, barat: { daun: [0xd98a3c, 0x9fae52] }, andalus: { daun: [0xfff4ee, 0xffc9d6] }
};
const bahanZarah = (o, gerak, kunci) => { const m = new T.MeshStandardMaterial({ roughness: .9, side: T.DoubleSide, ...o }); m.customProgramCacheKey = () => 'zarah-' + kunci; m.onBeforeCompile = s => { s.uniforms.uT = A.uT; s.uniforms.uMata = A.uMata; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uT;uniform vec3 uMata;mat3 pusing(vec3 a,float q){float c=cos(q),s=sin(q),d=1.-c;return mat3(d*a.x*a.x+c,d*a.x*a.y+a.z*s,d*a.z*a.x-a.y*s,d*a.x*a.y-a.z*s,d*a.y*a.y+c,d*a.y*a.z+a.x*s,d*a.z*a.x+a.y*s,d*a.y*a.z-a.x*s,d*a.z*a.z+c);}').replace('#include <begin_vertex>', `vec3 ak=instanceMatrix[3].xyz,transformed=position;float rn=fract(ak.x*7.31+ak.z*3.77);${gerak}`).replace('#include <project_vertex>', 'vec4 mvPosition=viewMatrix*vec4(transformed,1.);gl_Position=projectionMatrix*mvPosition;').replace('#include <worldpos_vertex>', '#if defined(USE_ENVMAP)||defined(USE_SHADOWMAP)\nvec4 worldPosition=vec4(transformed,1.);\n#endif'); }; return m; };
const zarah = J => {
  const buat = (n, g, m, L) => { const I = new T.InstancedMesh(g, m, n), r = window.Seni3.Rawak(n * 7 + 1), M = new T.Matrix4(); for (let i = 0; i < n; i++) I.setMatrixAt(i, M.makeTranslation(r(0, L[0]), r(0, L[1]), r(0, L[2]))); I.penuh = n; I.frustumCulled = false; I.visible = false; return I; };
  const kel = (P, N) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(P.map((_, i) => i % 3 === 1 ? 1 : 0), 3)); return g; };
  const kotak = (L, H, v, ayun) => `vec3 kL=vec3(${L}.,${H},${L}.),kP=ak+vec3(${v})*uT*(.75+rn*.5)+${ayun};vec3 rel=mod(kP-vec3(uMata.x,0.,uMata.z),kL);rel.xz-=${L / 2}.;float tp=1.-smoothstep(${L * .36},${L * .49},length(rel.xz));vec3 pus=vec3(uMata.x,0.,uMata.z)+rel;`;
  const d = buat(240, kel([0, 0, -.075, .04, .012, 0, 0, 0, .075, 0, 0, -.075, 0, 0, .075, -.04, .012, 0]), bahanZarah({}, kotak(34, '7.5', '.55,-.5,.3', 'vec3(sin(uT*.9+rn*30.),0.,cos(uT*.7+rn*20.))*.45') + 'transformed=pusing(normalize(vec3(rn-.5,.6,.35)),uT*(1.2+rn*2.)+rn*40.)*transformed*(.75+rn*.7)*tp*smoothstep(1.6,3.6,distance(pus,cameraPosition))*smoothstep(0.,.25,rel.y)*(1.-smoothstep(6.6,7.5,rel.y))+pus;', 'daun'), [34, 7.5, 34]);
  const p = buat(420, kel([-.11, 0, 0, .11, .006, 0, .11, -.006, 0, -.11, 0, 0, .11, 0, .006, .11, 0, -.006]), bahanZarah({ color: 0xf0d2a4, transparent: true, opacity: .4, depthWrite: false }, kotak(30, '1.1', '2.6,0.,.5', 'vec3(0.,sin(uT*1.3+rn*30.)*.1,0.)') + 'float hb=smoothstep(-.15,.75,sin(pus.x*.16-uT*.5)*sin(pus.z*.21+uT*.13));transformed.x*=.6+rn*1.6;transformed=transformed*tp*hb+pus+vec3(0.,.03,0.);', 'pasir'), [30, 1.1, 30]);
  J.S.add(d, p); return { d, p, semua: [d, p] };
};
// Titisan air pancut dataran kota
const pancut = () => { const n = 130, I = new T.InstancedMesh(new T.IcosahedronGeometry(.02, 0), bahanZarah({ color: 0xe6f4ff, roughness: .15, emissive: 0x9fc4dd, emissiveIntensity: .25 }, 'float q=ak.x,f=fract(uT*.75+ak.y),t=f*1.02,sp=.35+rn*.75;vec3 o=(modelMatrix*vec4(0.,0.,0.,1.)).xyz;transformed*=vec3(1.,1.+2.2*abs(1.4-4.6*t)*.4,1.)*(1.-f*.4);transformed+=o+vec3(cos(q)*sp*t,2.85+1.5*t-3.6*t*t,sin(q)*sp*t);', 'pancut'), n), r = window.Seni3.Rawak(19), M = new T.Matrix4(); for (let i = 0; i < n; i++) I.setMatrixAt(i, M.makeTranslation(r(0, 6.28), r(), r())); I.penuh = n; I.frustumCulled = false; I.name = 'pancut'; return I; };

let ks; const kosong = () => ks ||= (() => { const c = kanvas(2), g = c.getContext('2d'); g.fillStyle = 'rgb(160,128,0)'; g.fillRect(0, 0, 2, 2); return new T.CanvasTexture(c); })();
window.Alam = { A, kosong, daun, normalDaun, skrin, skrinV, relief, hampar, petaTanah, petaAlir, alirKepala, alirNormal, alirBuih, zarah, pancut, ZARAH, PETAK };
}
