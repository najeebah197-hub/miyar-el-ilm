/* Model yang dibina dalam Blender (model/model.blend → model/model.glb), dimasukkan ke dalam adunan Three.js.
   Nama bahan dalam Blender = nama bahan permainan; akhiran _w bermaksud warna diberi oleh setiap tempat.
   Jika fail gagal dimuat, letak() memulangkan false dan bentuk asal daripada kod digunakan. */
{
const JENIS = { 5121: Uint8Array, 5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array }, BIL = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 };
const baca = buf => {
  const v = new DataView(buf); if (v.getUint32(0, true) !== 0x46546C67) throw Error('glb'); const pj = v.getUint32(12, true), j = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 20, pj))), asas = 20 + pj + 8, hasil = {};
  const ambil = i => { const a = j.accessors[i], b = j.bufferViews[a.bufferView], n = BIL[a.type], J = JENIS[a.componentType], sz = J.BYTES_PER_ELEMENT, lk = (b.byteStride || n * sz) / sz, d = new J(buf.slice(asas + (b.byteOffset || 0) + (a.byteOffset || 0), asas + (b.byteOffset || 0) + b.byteLength)), o = new (a.type === 'SCALAR' ? Uint32Array : Float32Array)(a.count * n), k = a.normalized ? 1 / (2 ** (sz * 8) - 1) : 1; for (let x = 0; x < a.count; x++) for (let y = 0; y < n; y++) o[x * n + y] = d[x * lk + y] * k; return { o, n }; };
  for (const nd of j.nodes) if (nd.mesh !== undefined) hasil[nd.name] = j.meshes[nd.mesh].primitives.map(p => { const g = new THREE.BufferGeometry(), A = p.attributes; for (const [k, m] of [['position', 'POSITION'], ['normal', 'NORMAL'], ['color', 'COLOR_0']]) if (A[m] !== undefined) { const { o, n } = ambil(A[m]); g.setAttribute(k, new THREE.BufferAttribute(o, n)); } const uv = new Float32Array(g.attributes.position.count * 2); if (A.TEXCOORD_0 !== undefined) { const { o } = ambil(A.TEXCOORD_0); for (let i = 0; i < uv.length; i += 2) { uv[i] = o[i]; uv[i + 1] = 1 - o[i + 1]; } } g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); if (p.indices !== undefined) g.setIndex(new THREE.BufferAttribute(ambil(p.indices).o, 1)); const [bahan, w] = j.materials[p.material].name.split('_'); return { bahan, warna: w === 'w', g: g.toNonIndexed() }; });
  return hasil;
};
window.Model3 = {
  m: null,
  sedia() { return this._j ||= fetch(window.MODEL_GLB || 'model/model.glb', { signal: AbortSignal.timeout?.(12000) }).then(r => { if (!r.ok) throw Error(r.status); return r.arrayBuffer(); }).then(b => { this.m = baca(b); }).catch(e => { console.warn('model', e.message); this._j = null; }); },
  letak(a, nama, x, y, z, { s = 1, ry = 0, w = 0xffffff } = {}) { const M = this.m?.[nama]; if (!M) return false; for (const b of M) a.isi(b.bahan, b.g, x, y, z, b.warna ? w : 0xffffff, { ry, sx: s, sy: s, sz: s, uv: b.bahan === 'dedaun' }); return true; }
};
}
