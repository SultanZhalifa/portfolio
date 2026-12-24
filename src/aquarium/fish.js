// The nine fish, built from numbers: body outlines, scales, gill plates, eyes and fin rays.
// Lengths are in body lengths, nose at x = 0.5 and the base of the tail at x = -0.5.
//
// Painting the skins takes seconds on a phone, so they are painted ahead of time into
// fish-skin.webp and fish-relief.webp. After changing an outline, a colour or a pattern
// here, run `npm run fish-skins` and commit both pictures.
const BODY_U = 0.92; // the last strip of each texture holds the eye

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const mix = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const rgb = (hex) => [parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16)];
const blend = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];
const scale = (c, k) => [c[0] * k, c[1] * k, c[2] * k];
const hash = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
const LATTICE = Float32Array.from({ length: 65536 }, (_, i) => hash(i & 255, i >> 8));
const noise = (x, y) => {
  const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g);
  const a = i & 255, b = (i + 1) & 255, c = (j & 255) << 8, d = ((j + 1) & 255) << 8, p = LATTICE[a | c], q = LATTICE[a | d];
  return mix(p + (LATTICE[b | c] - p) * u, q + (LATTICE[b | d] - q) * u, v);
};
// layers are turned against each other so no grid shows
const fbm = (x, y) => noise(x * 0.8 - y * 0.6, x * 0.6 + y * 0.8) * 0.5 + noise(x * 1.1 + y * 1.8 + 7, y * 1.1 - x * 1.8) * 0.3 + noise(x * 4.1 - y * 1.5, y * 4.1 + x * 1.5 + 3) * 0.2;

// Smooth curve through [u, value] points that never overshoots them.
function curve(points) {
  const n = points.length, d = [], m = [];
  for (let i = 0; i < n - 1; i++) d.push((points[i + 1][1] - points[i][1]) / (points[i + 1][0] - points[i][0]));
  for (let i = 0; i < n; i++) m.push(i === 0 ? d[0] : i === n - 1 ? d[n - 2] : d[i - 1] * d[i] <= 0 ? 0 : (2 * d[i - 1] * d[i]) / (d[i - 1] + d[i]));
  return (u) => {
    let i = 0;
    while (i < n - 2 && u > points[i + 1][0]) i++;
    const h = points[i + 1][0] - points[i][0], t = clamp((u - points[i][0]) / h), t2 = t * t, t3 = t2 * t;
    return points[i][1] * (2 * t3 - 3 * t2 + 1) + h * m[i] * (t3 - 2 * t2 + t) + points[i + 1][1] * (3 * t2 - 2 * t3) + h * m[i + 1] * (t3 - t2);
  };
}

export default function makeFish(T, small) {
  const colorTexture = (data, w, h, srgb, repeat) => {
    const t = new T.Tex(data, w, h, T.RGBA);
    if (srgb) t.colorSpace = T.SRGB;
    if (repeat) t.wrapS = T.Repeat;
    t.magFilter = T.Linear; t.minFilter = T.Mip; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true;
    return t;
  };

  const geometry = (pos, uv, index, color) => {
    const g = new T.Geo();
    g.setAttribute('position', new T.Attr(pos, 3));
    g.setAttribute('uv', new T.Attr(uv, 2));
    if (color) g.setAttribute('color', new T.Attr(color, 3));
    g.setIndex(index);
    g.computeVertexNormals();
    return g;
  };
  const grid = (cols, rows, at) => {
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const a = r * (cols + 1) + c, b = a + cols + 1; at(a, a + 1, b, a + 1, b + 1, b); }
  };

  /* ---- body ---- */
  const dome = (u, from) => (u <= from ? 1 : Math.sqrt(Math.max(0, 1 - ((u - from) / (1 - from)) ** 2)));
  // fuller snout than the drawn points: the last stretch swells before the dome closes it
  function outline(s) {
    const a = curve(s.top), b = curve(s.bot), w = curve(s.wid), [f, k] = s.snout || [0.93, 0.03];
    const add = (u) => k * smooth(f - 0.16, 1, u);
    s.topAt ||= (u) => { const m = (a(u) + b(u)) / 2; return m + ((a(u) - b(u)) / 2 + add(u)) * dome(u, f); };
    s.botAt ||= (u) => { const m = (a(u) + b(u)) / 2; return m - ((a(u) - b(u)) / 2 + add(u) * 0.8) * dome(u, f); };
    s.widAt ||= (u) => (w(u) + add(u) * 0.7) * dome(u, f);
    return [s.topAt, s.botAt, s.widAt];
  }

  function body(s) {
    const [top, bot, wid] = outline(s), N = s.big ? (small ? 36 : 52) : small ? 22 : 30, M = s.big ? (small ? 16 : 24) : small ? 12 : 16;
    const pos = [], uv = [], idx = [];
    for (let i = 0; i <= N + 1; i++) {
      // more rings near the nose, and one closing ring
      const k = Math.min(1, i / N), u = 1 - Math.pow(1 - k, 1.35), shut = i > N ? 0 : 1;
      const mid = (top(u) + bot(u)) / 2, half = ((top(u) - bot(u)) / 2) * shut, w = wid(u) * shut * mix(0.12, 1, smooth(-0.02, 0.1, u)); // the tail base thins into the fin
      for (let j = 0; j <= M; j++) {
        const a = (j / M - 0.25) * Math.PI * 2, sn = Math.sin(a), cs = Math.cos(a);
        pos.push(u - 0.5 + (i > N ? 0.006 : 0), mid + half * sn, w * Math.sign(cs) * Math.pow(Math.abs(cs), s.boxy || 0.85));
        uv.push(u * BODY_U, 0.5 + 0.5 * sn);
      }
    }
    grid(M, N + 1, (a, b, c, d, e, f) => idx.push(a, c, b, d, f, e));
    const parts = [geometry(pos, uv, idx)];
    // eyes: low glossy domes set into the head
    const [eu, ev, er] = s.eye, mid = (top(eu) + bot(eu)) / 2, half = (top(eu) - bot(eu)) / 2, sn = 2 * ev - 1;
    const z = wid(eu) * Math.pow(Math.sqrt(1 - sn * sn), s.boxy || 0.85), slope = (wid(eu + 0.02) - wid(eu - 0.02)) / 0.04;
    for (const side of [1, -1]) {
      const p = [], q = [], x = [], R = 6, A = 18;
      for (let i = 0; i <= R; i++) for (let j = 0; j <= A; j++) {
        const f = (i / R) * 1.45, a = (j / A) * Math.PI * 2, r = Math.sin(f) * er, dx = Math.cos(a) * r, dy = Math.sin(a) * r;
        p.push(eu - 0.5 + dx, mid + half * sn + dy, side * (z + dx * slope - dy * sn * 0.35 + (Math.cos(f) * 0.62 - 0.3) * er));
        const e = (i / R) * 0.98;
        q.push(BODY_U + 0.01 + (0.5 + 0.5 * Math.cos(a) * e) * 0.065, (0.5 + 0.5 * Math.sin(a) * e) * 0.13);
      }
      grid(A, R, (a, b, c, d, e, f) => (side > 0 ? x.push(a, c, b, d, f, e) : x.push(a, b, c, d, e, f)));
      parts.push(geometry(p, q, x));
    }
    return T.merge(parts);
  }

  /* ---- skin: colour and relief ---- */
  function skin(s) {
    const W = T.skinWidth || (small ? 320 : 448), H = W / 2, BW = Math.round(W * BODY_U), col = new Uint8Array(W * H * 4), hgt = new Float32Array(W * H);
    const [top, bot] = outline(s), [C, R] = s.scales || [0, 0], [eu, ev, er] = s.eye;
    const ey = mix(bot(eu), top(eu), ev), ny0 = mix(bot(s.nose[0]), top(s.nose[0]), s.nose[1]);
    const c = { u: 0, v: 0, y: 0, e: 0, id: 0, head: 0, n: 0, up: 0 };
    for (let px = 0; px < BW; px++) {
      const u = (px + 0.5) / BW, tp = top(u), bt = bot(u), h = Math.max(0.004, tp - bt);
      for (let py = 0; py < H; py++) {
        const v = (py + 0.5) / H, y = mix(bt, tp, v), o = (py * W + px) * 4;
        c.u = u; c.v = v; c.y = y; c.n = fbm(u * 26, y * 26);
        // gill cover: a rounded plate; everything in front of it is bare skin
        const gillU = s.gill - 0.055 * Math.cos((v - 0.42) * 3.4) + 0.03, dg = u - gillU;
        c.head = smooth(-0.004, 0.006, dg);
        let e = 0.45, id = 0.5, tilt = 0;
        if (C && c.head < 1) {
          // overlapping scales: at each point the scale lying further forward is on top
          const q = u * C + (v - 0.5) * (v - 0.5) * 1.6, r = v * R, jr = Math.round(r * 2);
          let best = -1e9;
          for (let j = jr - 1; j <= jr + 1; j++) {
            const off = (j & 1) * 0.5, i0 = Math.floor(q - off);
            for (let i = i0; i <= i0 + 2; i++) {
              const cx = i + off + 0.2, dx = q - cx, dy = (r - j / 2) * 1.16, d = Math.sqrt(dx * dx + dy * dy) / 0.72;
              if (d < 1 && cx > best) { best = cx; e = d; id = LATTICE[((i * 7 + 3) & 255) | (((j + 9) & 255) << 8)]; tilt = clamp(0.5 - dx * 0.7); }
            }
          }
        }
        c.e = e; c.id = id; c.up = smooth(0.15, 0.95, v);
        let k = s.paint(c), rel = 0.5;
        if (s.tail) k = blend(k, s.tail, smooth(0.085, 0.012, u + (c.n - 0.5) * 0.05));
        if (c.head < 1) {
          if (C) {
            const rim = smooth(0.8, 0.98, e), face = smooth(0.2, 0.75, e) * (1 - rim), f = (1 - c.head) * (s.scaleDepth || 1);
            k = scale(k, 1 + f * smooth(0.0, 0.07, u) * (0.3 * face * (0.6 + 0.8 * id) - 0.34 * rim + 0.12 * tilt - 0.05));
            rel += f * (tilt * 0.55 - rim * 0.5);
          }
          // lateral line
          const ll = Math.abs(v - (s.line || 0.56) - 0.05 * Math.sin(u * 3)) * h;
          if (s.line !== 0 && ll < 0.0035) k = scale(k, 0.8);
        }
        // the edge of the gill cover, its inner fold, and soft cheek plates
        const edge = Math.exp(-(((dg + 0.004) / 0.006) ** 2)) * smooth(0.02, 0.14, v) * smooth(1, 0.8, v);
        k = scale(k, 1 - 0.6 * edge); rel -= edge * 0.9;
        if (c.head > 0) {
          const lip = Math.exp(-(((dg - 0.012) / 0.008) ** 2)) * smooth(0.06, 0.2, v) * smooth(0.95, 0.7, v), pre = Math.exp(-(((dg - 0.052 + (v - 0.4) * 0.05) / 0.005) ** 2)) * smooth(0.05, 0.2, v) * smooth(0.7, 0.5, v);
          k = scale(k, 1 + 0.22 * lip - 0.25 * pre + (c.n - 0.5) * 0.25); rel += lip * 0.35 - pre * 0.4 + (c.n - 0.5) * 0.16;
          // socket shadow around the eye
          const de = Math.hypot(u - eu, y - ey) / er;
          if (de < 1.7) k = scale(k, mix(0.35, 1, smooth(0.95, 1.6, de)));
          // mouth
          const [mu, mv, slope] = s.mouth, along = (u - mu) / (1 - mu), my = mv + slope * (u - mu) * 6;
          if (along > 0) { const m = Math.exp(-((((v - my) * h) / 0.0045) ** 2)) * smooth(0, 0.25, along); k = scale(k, 1 - 0.75 * m); rel -= m * 0.7; }
          const no = Math.hypot((u - s.nose[0]) * 1.1, y - ny0);
          if (no < 0.007) k = scale(k, 0.3);
        }
        // light comes from above, so the belly sits in soft shade; relief fades where the texture wraps under
        k = scale(k, (0.94 + 0.12 * c.n) * mix(0.86, 1, smooth(0, 0.3, v)) * mix(1, 0.5, smooth(0.66, 1, v)) * (s.bright || 1));
        rel = mix(0.5, rel, smooth(0.02, 0.12, v) * smooth(0.99, 0.9, v));
        col[o] = clamp(k[0], 0, 255); col[o + 1] = clamp(k[1], 0, 255); col[o + 2] = clamp(k[2], 0, 255); col[o + 3] = 255;
        hgt[py * W + px] = rel;
      }
    }
    // eye disc
    const iris = rgb(s.iris), ew = W * 0.065, ex = W * (BODY_U + 0.01), eh = H * 0.13;
    for (let py = 0; py < H; py++) for (let px = BW; px < W; px++) {
      const dx = ((px + 0.5 - ex) / ew) * 2 - 1, dy = ((py + 0.5) / eh) * 2 - 1, d = Math.hypot(dx, dy), o = (py * W + px) * 4;
      let k = scale(iris, (0.75 + 0.45 * hash(Math.round(Math.atan2(dy, dx) * 14), 2)) * mix(1.15, 0.7, smooth(0.5, 0.95, d)));
      if (d < 0.56) k = blend(k, [5, 6, 8], smooth(0.56, 0.5, d));
      if (d > 0.88) k = blend(k, [10, 9, 9], smooth(0.88, 0.97, d));
      if (Math.hypot(dx - 0.16, dy - 0.3) < 0.13) k = [235, 240, 245];
      col[o] = k[0]; col[o + 1] = k[1]; col[o + 2] = k[2]; col[o + 3] = 255; hgt[py * W + px] = 0.5;
    }
    const nrm = new Uint8Array(W * H * 4), g = s.relief || 1.6;
    for (let py = 0; py < H; py++) for (let px = 0; px < W; px++) {
      const at = (x, y) => hgt[clamp(y, 0, H - 1) * W + clamp(x, 0, W - 1)], o = (py * W + px) * 4;
      const nx = -(at(px + 1, py) - at(px - 1, py)) * g, ny = -(at(px, py + 1) - at(px, py - 1)) * g, l = 1 / Math.hypot(nx, ny, 1);
      nrm[o] = 127.5 + 127.5 * nx * l; nrm[o + 1] = 127.5 + 127.5 * ny * l; nrm[o + 2] = 127.5 + 127.5 * l; nrm[o + 3] = 255;
    }
    return [colorTexture(col, W, H, true), colorTexture(nrm, W, H, false)];
  }

  /* ---- fins ---- */
  const RAYS = 16; // rays in one repeat of the shared texture
  const finTexture = (() => {
    const W = small ? 256 : 512, H = W / 2, d = new Uint8Array(W * H * 4);
    for (let py = 0; py < H; py++) for (let px = 0; px < W; px++) {
      const u = (px + 0.5) / W, t = (py + 0.5) / H, r = u * RAYS, i = Math.floor(r), f = r - i - 0.5, o = (py * W + px) * 4;
      // each ray is stout at the base, then splits in two, and in two again
      const s1 = 0.19 * smooth(0.28, 0.62, t), s2 = 0.085 * smooth(0.62, 0.95, t), w = mix(0.13, 0.045, t);
      let ray = 0;
      for (const a of [-1, 1]) for (const b of [-1, 1]) ray = Math.max(ray, Math.exp(-(((f - a * s1 - b * s2) / w) ** 2)));
      const seg = 0.9 + 0.1 * noise(i * 3.7, t * 22), film = 0.6 + 0.22 * noise(u * 50, t * 6);
      const notch = (0.018 + 0.05 * hash(i, 5)) * (1 - ray) + 0.03 * hash(i, 9), edge = smooth(0, 0.035, 1 - t - notch);
      const lum = mix(film, 1.06 * seg, ray) * mix(1.02, 0.94, t);
      d[o] = d[o + 1] = d[o + 2] = clamp(lum) * 255;
      d[o + 3] = clamp(mix(mix(0.96, 0.58, smooth(0.05, 0.95, t)), mix(1, 0.92, t), ray) * edge) * 255;
    }
    return colorTexture(d, W, H, true, true);
  })();

  // A membrane between a root line on the body and a free edge. `paint(u, t)` gives its colour.
  let fine = true; // the small schooling fish get lighter fins
  function fin(root, tip, rays, paint, z = 0) {
    if (tip.length === 2 && rays > 2) { // round off a plain two-point edge
      const c = (p) => [0, 1, 2].map((i) => ((p[0][i] || 0) + (p[p.length - 1][i] || 0)) / 2), a = c(root), b = c(tip);
      tip = [tip[0], b.map((x, i) => x + (x - a[i]) * 0.14), tip[1]];
    }
    const line = (p) => (p.length < 3 ? (u) => p[0].map((a, i) => mix(a, p[1][i], u)) : ((c) => (u) => { const q = c.getPoint(u); return [q.x, q.y, q.z]; })(new T.Curve(p.map((a) => T.v(a[0], a[1], a[2] || 0)))));
    const full = (p) => p.map((a) => [a[0], a[1], a[2] || 0]), a = line(full(root)), b = line(full(tip)), N = fine ? (small ? 16 : 26) : small ? 7 : 11, M = fine ? (small ? 6 : 9) : small ? 3 : 5;
    const pos = [], uv = [], col = [], idx = [], off = Math.round(hash(rays, root[0][0] * 9) * 9) / RAYS;
    for (let j = 0; j <= M; j++) for (let i = 0; i <= N; i++) {
      const u = i / N, t = j / M, p = a(u), q = b(u), k = paint(u, t);
      pos.push(mix(p[0], q[0], t), mix(p[1], q[1], t), mix(p[2], q[2], t) + z);
      uv.push((u * rays) / RAYS + off, t);
      for (const x of k) col.push(Math.pow(clamp(x / 255, 0, 1.3), 2.2));
    }
    grid(N, M, (...q) => idx.push(...q));
    return geometry(pos, uv, idx, col);
  }
  const pair = (root, tip, rays, paint) => [1, -1].map((s) => fin(root.map((p) => [p[0], p[1], p[2] * s]), tip.map((p) => [p[0], p[1], p[2] * s]), rays, paint));
  const sheer = (geos) => geos.map((g) => { const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setY(i, 0.42 + uv.getY(i) * 0.58); return g; });
  const fade = (...stops) => { const c = stops.map(rgb); return (u, t) => { const x = t * (c.length - 1), i = Math.min(c.length - 2, Math.floor(x)); return blend(c[i], c[i + 1], x - i); }; };
  const whisker = (points, w, hex) => [1, -1].map((s) => {
    const n = points.length - 1, up = points.map((p) => [p[0], p[1], p[2] * s]), lo = points.map((p, i) => [p[0], p[1] - w * (1 - (i / n) * 0.75), p[2] * s]);
    const g = fin(up, lo, 1, () => rgb(hex)), uv = g.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, 0.5 / RAYS, 0.1);
    return g;
  });
  // points along the back or belly, sunk slightly into the body
  const along = (f, x0, x1, n, sink) => Array.from({ length: n }, (_, i) => { const x = mix(x0, x1, i / (n - 1)); return [x, f(x + 0.5) + sink]; });

  let made = 0; // the skins are stored in the order the fish are built
  function build(s) {
    fine = !!s.big;
    const g = body(s), [tex, nrm] = T.skin ? T.skin(made++, small ? (s.big ? 512 : 320) : s.big ? 640 : 448) : skin(s);
    return { ...s, body: g, tex, nrm, finTex: finTexture, fins: s.fins((a, b, n = 6) => along(s.topAt, a, b, n, -0.012), (a, b, n = 6) => along(s.botAt, a, b, n, 0.012)) };
  }

  /* ---- colours shared by several fish ---- */
  const P = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, rgb(v)]));

  const betta = (label, hex, finHex) => {
    const k = P(hex);
    return build({
      tail: rgb(finHex[0]), scaleDepth: 0.65, snout: [0.94, 0.02], n: 1, tall: 0.66, size: [0.8, 0.8], speed: 0.33, y: [2.2, 3.8], glow: 0.16, label, big: true, relief: 1.5, metal: 0.2,
      top: [[0, 0.07], [0.12, 0.09], [0.3, 0.12], [0.48, 0.136], [0.64, 0.128], [0.78, 0.1], [0.89, 0.062], [0.96, 0.034], [1, 0.014]],
      bot: [[0, -0.07], [0.12, -0.098], [0.3, -0.132], [0.48, -0.15], [0.64, -0.142], [0.78, -0.11], [0.89, -0.072], [0.96, -0.036], [1, -0.006]],
      wid: [[0, 0.016], [0.2, 0.036], [0.45, 0.06], [0.7, 0.07], [0.85, 0.06], [0.95, 0.036], [1, 0.012]],
      eye: [0.885, 0.62, 0.021], iris: hex.iris, gill: 0.755, mouth: [0.955, 0.6, 0.35], nose: [0.957, 0.8], scales: [30, 10], line: 0,
      paint: ({ u, v, e, id, head, n }) => {
        let c = blend(k.low, k.mid, smooth(0.05, 0.55, v)); c = blend(c, k.back, smooth(0.72, 1, v) * 0.75);
        c = blend(c, k.shine, (1 - head) * smooth(0.25, 0.7, e) * (1 - smooth(0.78, 0.92, e)) * (0.35 + 0.65 * id) * 0.75);
        c = blend(c, k.head, head * 0.8); return blend(c, k.shine, head * smooth(0.62, 0.8, n) * 0.35 + 0.1 * smooth(0.2, 0, u));
      },
      fins: () => {
        const f = finHex.map(rgb), web = (u, t) => { const c = t < 0.45 ? blend(f[0], f[1], t / 0.45) : blend(f[1], f[2], (t - 0.45) / 0.55); return scale(c, 0.62 + 0.62 * noise(u * 11 + 3, t * 2.2)); };
        const arc = (cx, cy, r, a0, a1, n, w = 0) => Array.from({ length: n }, (_, i) => { const a = mix(a0, a1, i / (n - 1)), q = r * (1 + w * Math.sin(i * 2.4)); return [cx + Math.cos(a) * q, cy + Math.sin(a) * q]; });
        return [
          fin([[-0.46, 0.07], [-0.49, 0.035], [-0.495, 0], [-0.49, -0.035], [-0.46, -0.07]], arc(-0.5, 0, 0.74, 1.62, 4.6, 12, 0.035), 40, web),
          fin([[0.02, 0.122], [-0.12, 0.112], [-0.26, 0.096], [-0.42, 0.072]], [[-0.04, 0.33], [-0.2, 0.5], [-0.42, 0.6], [-0.66, 0.6]], 20, web, 0.004),
          fin([[0.17, -0.13], [0.0, -0.134], [-0.2, -0.114], [-0.46, -0.07]], [[0.13, -0.32], [-0.02, -0.55], [-0.3, -0.7], [-0.66, -0.69]], 34, web, -0.004),
          ...pair([[0.27, -0.1, 0.03], [0.235, -0.115, 0.028]], [[0.16, -0.5, 0.07], [0.1, -0.44, 0.06]], 5, web),
          ...sheer(pair([[0.225, -0.005, 0.066], [0.215, -0.065, 0.06]], [[0.06, 0.05, 0.17], [0.01, -0.03, 0.18], [0.05, -0.12, 0.14]], 9, fade(finHex[1], finHex[2]))),
        ];
      },
    });
  };

  return {
    lele: build({ tail: rgb('#3a382c'), snout: [0.95, 0.012], bright: 1.45,
      n: small ? 2 : 3, floor: true, lift: 0.34, reach: 0.8, size: [1.3, 1.55], speed: 0.36, y: [0, 0], glow: 0.05, label: 'Catfish', big: true, relief: 0.7, rough: 0.3, metal: 0.05, boxy: 0.78,
      top: [[0, 0.036], [0.15, 0.058], [0.35, 0.078], [0.6, 0.09], [0.76, 0.084], [0.87, 0.066], [0.95, 0.043], [0.985, 0.027], [1, 0.012]],
      bot: [[0, -0.036], [0.15, -0.064], [0.35, -0.088], [0.6, -0.106], [0.75, -0.098], [0.88, -0.066], [0.95, -0.042], [0.985, -0.026], [1, -0.012]],
      wid: [[0, 0.01], [0.2, 0.022], [0.45, 0.044], [0.65, 0.07], [0.78, 0.09], [0.88, 0.094], [0.95, 0.08], [0.985, 0.056], [1, 0.03]],
      eye: [0.915, 0.7, 0.0095], iris: '#b59a5c', gill: 0.77, mouth: [0.94, 0.42, 0.05], nose: [0.965, 0.82], line: 0.52,
      paint: (() => { const k = P({ back: '#23231d', side: '#4a4738', low: '#8d846b', belly: '#c9c0a6', spot: '#14150f', pale: '#a59c7c' });
        return ({ u, v, y, head, n }) => { let c = blend(k.belly, k.low, smooth(0.02, 0.2, v)); c = blend(c, k.side, smooth(0.18, 0.42, v)); c = blend(c, k.back, smooth(0.5, 0.9, v));
          const m = fbm(u * 13 + 4, y * 17); c = blend(c, k.spot, smooth(0.52, 0.7, m) * 0.6 * smooth(0.1, 0.4, v)); c = blend(c, k.pale, smooth(0.6, 0.78, fbm(u * 38 + 9, y * 38)) * 0.3 * (1 - head)); return scale(c, 0.85 + 0.3 * n); }; })(),
      fins: (T1, B1) => { const f = fade('#3a382c', '#4e4a39', '#6e6750'); return [
        fin([[-0.47, 0.03], [-0.49, 0], [-0.47, -0.03]], [[-0.55, 0.075], [-0.645, 0.052], [-0.675, 0], [-0.645, -0.052], [-0.55, -0.075]], 16, f),
        fin(T1(0.17, -0.45, 9), [[0.13, 0.148], [0.02, 0.166], [-0.12, 0.164], [-0.26, 0.152], [-0.38, 0.128], [-0.485, 0.076]], 44, f),
        fin(B1(-0.03, -0.45, 8), [[-0.06, -0.162], [-0.17, -0.162], [-0.3, -0.142], [-0.4, -0.114], [-0.485, -0.07]], 36, fade('#4a4637', '#6a634d', '#8d8468')),
        ...pair([[0.27, -0.045, 0.082], [0.215, -0.062, 0.078]], [[0.19, -0.05, 0.19], [0.13, -0.075, 0.185], [0.11, -0.1, 0.14]], 9, f),
        ...pair([[0, -0.08, 0.03], [-0.035, -0.078, 0.028]], [[-0.05, -0.125, 0.085], [-0.09, -0.115, 0.07]], 6, f),
        ...whisker([[0.475, 0.012, 0.05], [0.55, 0.06, 0.12], [0.565, 0.075, 0.2], [0.52, 0.04, 0.28]], 0.011, '#2a281f'),
        ...whisker([[0.485, -0.008, 0.048], [0.58, 0.0, 0.13], [0.6, -0.035, 0.22], [0.53, -0.07, 0.31]], 0.012, '#2a281f'),
        ...whisker([[0.46, -0.03, 0.04], [0.52, -0.075, 0.09], [0.5, -0.115, 0.16]], 0.009, '#7d745a'),
        ...whisker([[0.45, -0.035, 0.022], [0.485, -0.09, 0.05], [0.44, -0.13, 0.08]], 0.008, '#7d745a')]; },
    }),

    cupangBiru: betta('Blue betta', { back: '#0b1c5c', mid: '#1440c4', low: '#1a57d8', shine: '#48c8f4', head: '#101d4e', iris: '#8fa9b8' }, ['#0c2a9a', '#1d5fe8', '#4a2fae']),

    arwana: build({ tail: rgb('#9a2412'), snout: [0.965, 0.012],
      n: 1, steep: 0.16, lane: 0.6, reach: 0.84, tall: 0.3, size: [1.8, 1.8], speed: 0.42, y: [3.2, 3.9], glow: 0.1, label: 'Super red arowana · Kalimantan', big: true, relief: 2.4, rough: 0.3, metal: 0.42,
      top: [[0, 0.046], [0.08, 0.058], [0.22, 0.086], [0.45, 0.106], [0.65, 0.11], [0.8, 0.105], [0.9, 0.09], [0.965, 0.07], [1, 0.054]],
      bot: [[0, -0.046], [0.08, -0.066], [0.22, -0.112], [0.42, -0.146], [0.62, -0.154], [0.78, -0.138], [0.88, -0.1], [0.95, -0.045], [0.985, 0.0], [1, 0.03]],
      wid: [[0, 0.012], [0.2, 0.03], [0.45, 0.048], [0.7, 0.055], [0.85, 0.05], [0.94, 0.036], [1, 0.014]],
      eye: [0.905, 0.69, 0.0215], iris: '#c8a24a', gill: 0.785, mouth: [0.915, 0.42, 1.05], nose: [0.968, 0.86], scales: [21, 5.4], line: 0.44,
      paint: (() => { const k = P({ back: '#4a1a12', red: '#b8301a', core: '#8a2415', gold: '#f0a24a', hot: '#e8481e', belly: '#e9a878', cheek: '#c33d1c', cheekGold: '#e8a04a' });
        return ({ v, e, id, head, n }) => { let c = blend(k.belly, k.red, smooth(0.02, 0.24, v)); c = blend(c, k.back, smooth(0.74, 0.96, v) * 0.85);
          const s = 1 - head; c = blend(c, k.core, s * (1 - smooth(0.25, 0.6, e)) * 0.6); c = blend(c, k.hot, s * smooth(0.45, 0.72, e) * 0.75 * smooth(0.95, 0.7, v)); c = blend(c, k.gold, s * smooth(0.7, 0.84, e) * (1 - smooth(0.9, 0.98, e)) * (0.55 + 0.45 * id) * smooth(1, 0.72, v));
          let h = blend(k.cheekGold, k.cheek, smooth(0.2, 0.75, n) * 0.8); h = blend(h, k.back, smooth(0.68, 0.92, v) * 0.8); return blend(c, h, head); }; })(),
      fins: (T1, B1) => { const f = fade('#7c1d10', '#c62f18', '#e04a22'); return [
        fin([[-0.465, 0.05], [-0.49, 0.02], [-0.49, -0.02], [-0.465, -0.05]], [[-0.56, 0.112], [-0.655, 0.088], [-0.705, 0.032], [-0.705, -0.032], [-0.655, -0.088], [-0.56, -0.112]], 18, f),
        fin(T1(-0.2, -0.43), [[-0.29, 0.165], [-0.38, 0.185], [-0.47, 0.165], [-0.54, 0.105]], 17, f),
        fin(B1(-0.1, -0.44, 7), [[-0.17, -0.2], [-0.28, -0.225], [-0.41, -0.2], [-0.51, -0.15], [-0.55, -0.1]], 24, f),
        ...pair([[0.275, -0.1, 0.045], [0.235, -0.128, 0.036]], [[0.1, -0.17, 0.13], [0.03, -0.215, 0.12], [0.06, -0.225, 0.09]], 8, f),
        ...pair([[0.03, -0.148, 0.016], [-0.005, -0.146, 0.016]], [[-0.07, -0.215, 0.05], [-0.1, -0.2, 0.045]], 6, f),
        ...whisker([[0.492, 0.028, 0.01], [0.545, 0.04, 0.022], [0.585, 0.075, 0.034], [0.6, 0.115, 0.042]], 0.0085, '#c9502c')]; },
    }),

    gurame: build({ tail: rgb('#4a463d'),
      n: small ? 1 : 2, reach: 0.7, tall: 0.48, apart: 1.7, size: [1, 1.2], speed: 0.27, y: [1.7, 2.9], glow: 0.06, label: 'Gourami', big: true, relief: 1.7, rough: 0.38, metal: 0.3,
      top: [[0, 0.068], [0.08, 0.084], [0.2, 0.142], [0.36, 0.206], [0.52, 0.232], [0.66, 0.22], [0.78, 0.176], [0.88, 0.108], [0.95, 0.052], [1, 0.012]],
      bot: [[0, -0.068], [0.08, -0.088], [0.2, -0.152], [0.36, -0.214], [0.52, -0.234], [0.66, -0.216], [0.78, -0.172], [0.88, -0.116], [0.95, -0.068], [1, -0.03]],
      wid: [[0, 0.013], [0.2, 0.036], [0.45, 0.07], [0.66, 0.082], [0.82, 0.07], [0.93, 0.044], [1, 0.02]],
      eye: [0.885, 0.63, 0.0215], iris: '#c98a34', gill: 0.735, mouth: [0.945, 0.5, 0.35], nose: [0.952, 0.74], scales: [27, 13], line: 0.58,
      paint: (() => { const k = P({ back: '#3b3a36', side: '#8c8168', low: '#bfae86', belly: '#dccb9f', edge: '#34322d', head: '#8d8470', spot: '#1b1a18' });
        return ({ u, v, e, id, head, n }) => { let c = blend(k.belly, k.low, smooth(0.02, 0.22, v)); c = blend(c, k.side, smooth(0.2, 0.5, v)); c = blend(c, k.back, smooth(0.62, 0.98, v));
          c = blend(c, k.edge, (1 - head) * smooth(0.72, 0.95, e) * 0.65); c = blend(c, [226, 220, 200], (1 - head) * smooth(0.3, 0.6, e) * (1 - smooth(0.62, 0.78, e)) * 0.3 * id);
          const bar = Math.max(0, Math.sin(u * 50 + 0.6)) ** 3 * smooth(0.25, 0.6, v); c = blend(c, k.edge, bar * 0.35 * (1 - head)); c = blend(c, k.head, head * smooth(0.2, 0.6, v) * 0.7);
          c = blend(c, k.spot, smooth(0.03, 0.018, Math.hypot(u - 0.09, (v - 0.36) * 0.2)) * 0.8); return blend(c, k.spot, head * smooth(0.66, 0.78, n) * 0.35); }; })(),
      fins: (T1, B1) => { const f = fade('#45423a', '#6b665a', '#8d8778'), g = fade('#5c574b', '#8a826d', '#b0a68a'); return [
        fin([[-0.465, 0.066], [-0.488, 0.02], [-0.488, -0.02], [-0.465, -0.066]], [[-0.6, 0.165], [-0.7, 0.1], [-0.725, 0], [-0.7, -0.1], [-0.6, -0.165]], 18, f),
        fin(T1(0.12, -0.42, 8), [[0.07, 0.272], [-0.06, 0.312], [-0.2, 0.332], [-0.36, 0.31], [-0.54, 0.25], [-0.56, 0.19]], 26, f),
        fin(B1(0.12, -0.42, 8), [[0.07, -0.276], [-0.06, -0.316], [-0.2, -0.338], [-0.36, -0.32], [-0.54, -0.262], [-0.56, -0.195]], 32, g),
        ...sheer(pair([[0.205, -0.035, 0.08], [0.192, -0.105, 0.074]], [[0.04, 0.005, 0.18], [-0.015, -0.06, 0.2], [0.0, -0.13, 0.17], [0.05, -0.165, 0.13]], 13, fade('#8d846c', '#b5aa8b'))),
        ...whisker([[0.17, -0.215, 0.03], [0.06, -0.37, 0.055], [-0.12, -0.47, 0.065], [-0.34, -0.51, 0.06], [-0.46, -0.49, 0.05]], 0.011, '#a89d80')]; },
    }),

    botia: build({ tail: rgb('#c04014'), snout: [0.93, 0.022],
      n: small ? 3 : 5, floor: true, lift: 0.26, size: [0.55, 0.7], speed: 0.42, y: [0, 0], glow: 0.12, label: 'Clown loach · Sumatra, Kalimantan', relief: 0.8, rough: 0.34, metal: 0.12,
      top: [[0, 0.072], [0.12, 0.086], [0.3, 0.118], [0.48, 0.14], [0.62, 0.137], [0.76, 0.112], [0.87, 0.07], [0.95, 0.022], [1, -0.024]],
      bot: [[0, -0.066], [0.12, -0.08], [0.3, -0.094], [0.5, -0.1], [0.7, -0.1], [0.84, -0.094], [0.93, -0.084], [0.98, -0.07], [1, -0.054]],
      wid: [[0, 0.016], [0.2, 0.034], [0.45, 0.058], [0.65, 0.066], [0.82, 0.056], [0.93, 0.036], [1, 0.014]],
      eye: [0.855, 0.6, 0.0165], iris: '#c98b2c', gill: 0.745, mouth: [0.955, 0.3, -0.1], nose: [0.93, 0.68], line: 0.5,
      paint: (() => { const k = P({ back: '#c2661a', side: '#ee9a2c', belly: '#f6cf86', band: '#14161c', sheen: '#2c3a58' });
        return ({ u, v, n }) => { let c = blend(k.belly, k.side, smooth(0.03, 0.34, v)); c = blend(c, k.back, smooth(0.66, 1, v) * 0.8);
          const w = (n - 0.5) * 0.02, up = v - 0.5, b = (x, half, lean) => { const d = Math.abs(u - x - lean * up + w); return smooth(half + 0.007, half - 0.007, d); };
          const dark = Math.max(b(0.862, 0.021 + 0.024 * v, 0.03), b(0.6, 0.034 + 0.062 * v * v, -0.02), b(0.17, 0.05 + 0.075 * v, 0.07));
          return blend(c, blend(k.band, k.sheen, smooth(0.4, 0.7, n) * 0.45), dark); }; })(),
      fins: (T1, B1) => { const f = fade('#b8330f', '#e0461a', '#ee7038'), d = (u, t) => blend(rgb('#17171b'), rgb('#8a2c14'), smooth(0.5, 1, t) * 0.7); return [
        fin([[-0.465, 0.066], [-0.488, 0.02], [-0.488, -0.018], [-0.465, -0.06]], [[-0.78, 0.225], [-0.7, 0.1], [-0.63, 0.004], [-0.7, -0.092], [-0.78, -0.21]], 20, f),
        fin(T1(0.02, -0.17), [[-0.09, 0.262], [-0.15, 0.255], [-0.235, 0.185], [-0.245, 0.14]], 11, d),
        fin(B1(-0.2, -0.31, 4), [[-0.285, -0.185], [-0.34, -0.17], [-0.365, -0.115]], 8, d),
        ...pair([[0.215, -0.07, 0.056], [0.165, -0.09, 0.05]], [[0.09, -0.125, 0.15], [0.03, -0.155, 0.14], [0.06, -0.17, 0.1]], 11, f),
        ...pair([[-0.03, -0.088, 0.03], [-0.065, -0.086, 0.028]], [[-0.12, -0.165, 0.075], [-0.16, -0.15, 0.06]], 8, d),
        ...whisker([[0.488, -0.05, 0.01], [0.52, -0.082, 0.026], [0.51, -0.112, 0.04]], 0.0085, '#e8a052'),
        ...whisker([[0.47, -0.066, 0.014], [0.488, -0.1, 0.034], [0.468, -0.124, 0.046]], 0.0085, '#e8a052')]; },
    }),

    cupangMerah: betta('Red betta', { back: '#4a0a0c', mid: '#b3161a', low: '#cf2a1e', shine: '#ff7a4c', head: '#5c1012', iris: '#b88f62' }, ['#7e0a10', '#d81c17', '#f2452a']),

    boesemani: build({ tail: rgb('#b8691a'),
      n: small ? 5 : 8, school: true, size: [0.56, 0.68], speed: 0.6, y: [2, 3.6], glow: 0.09, label: "Boeseman's rainbowfish · Papua", relief: 1.5, rough: 0.3, metal: 0.38,
      top: [[0, 0.05], [0.07, 0.06], [0.2, 0.112], [0.35, 0.17], [0.5, 0.198], [0.63, 0.196], [0.76, 0.15], [0.87, 0.086], [0.95, 0.04], [1, 0.006]],
      bot: [[0, -0.05], [0.07, -0.064], [0.2, -0.122], [0.35, -0.178], [0.5, -0.2], [0.63, -0.186], [0.76, -0.142], [0.87, -0.09], [0.95, -0.05], [1, -0.014]],
      wid: [[0, 0.01], [0.2, 0.026], [0.45, 0.05], [0.65, 0.058], [0.82, 0.046], [0.94, 0.026], [1, 0.01]],
      eye: [0.89, 0.56, 0.026], iris: '#c9ccb8', gill: 0.765, mouth: [0.95, 0.52, 0.4], nose: [0.95, 0.78], scales: [27, 11], line: 0,
      paint: (() => { const k = P({ blue: '#4a6f9c', steel: '#8fa8bc', dark: '#22344f', gold: '#e09a22', orange: '#f07d14', pale: '#e8e2c4', bar: '#1c2740' });
        return ({ u, v, e, id, head, n }) => { const rear = smooth(0.62, 0.4, u + (n - 0.5) * 0.08); let c = blend(blend(k.blue, k.steel, smooth(0.75, 0.2, v)), blend(k.orange, k.gold, smooth(0.8, 0.25, v)), rear);
          c = blend(c, k.pale, smooth(0.22, 0.02, v) * 0.6); c = blend(c, k.dark, smooth(0.78, 1, v) * mix(0.75, 0.35, rear)); c = blend(c, [246, 246, 236], (1 - head) * smooth(0.3, 0.6, e) * (1 - smooth(0.66, 0.84, e)) * (0.15 + 0.35 * id));
          const bars = Math.max(smooth(0.026, 0.008, Math.abs(u - 0.6)), smooth(0.018, 0.005, Math.abs(u - 0.53)) * 0.7); return blend(c, k.bar, bars * 0.45 * (1 - head) * smooth(0.05, 0.3, v)); }; })(),
      fins: (T1, B1) => { const f = fade('#a85a10', '#e08a1e', '#f2c24e'), e = (u, t) => blend(blend(rgb('#8a4c14'), rgb('#e8851c'), smooth(0, 0.6, t)), rgb('#f4eed2'), smooth(0.86, 0.95, t)); return [
        fin([[-0.468, 0.048], [-0.488, 0.015], [-0.488, -0.015], [-0.468, -0.048]], [[-0.72, 0.15], [-0.685, 0.07], [-0.655, 0], [-0.685, -0.07], [-0.72, -0.15]], 18, f),
        fin(T1(0.05, -0.04, 4), [[-0.03, 0.272], [-0.075, 0.25], [-0.09, 0.2]], 6, e),
        fin(T1(-0.06, -0.42, 7), [[-0.13, 0.262], [-0.26, 0.232], [-0.4, 0.172], [-0.535, 0.132], [-0.54, 0.1]], 18, e),
        fin(B1(0.05, -0.42, 8), [[0.0, -0.262], [-0.13, -0.27], [-0.28, -0.232], [-0.42, -0.172], [-0.535, -0.132], [-0.54, -0.1]], 24, e),
        ...sheer(pair([[0.2, -0.02, 0.054], [0.192, -0.07, 0.05]], [[0.07, 0.0, 0.14], [0.03, -0.05, 0.15], [0.06, -0.11, 0.12]], 10, fade('#d8c48c', '#f2e8c4'))),
        ...pair([[0.11, -0.185, 0.02], [0.08, -0.188, 0.02]], [[0.03, -0.255, 0.04], [-0.01, -0.235, 0.035]], 6, f)]; },
    }),

    neonPapua: build({ tail: rgb('#9c4a50'),
      n: small ? 18 : 30, school: true, size: [0.38, 0.47], speed: 0.75, y: [1.6, 3.3], glow: 0.1, night: '#1f9dff', relief: 1.5, rough: 0.24, metal: 0.45,
      top: [[0, 0.046], [0.08, 0.056], [0.25, 0.108], [0.45, 0.152], [0.6, 0.156], [0.75, 0.124], [0.88, 0.072], [0.95, 0.036], [1, 0.005]],
      bot: [[0, -0.046], [0.08, -0.06], [0.25, -0.12], [0.45, -0.162], [0.6, -0.158], [0.75, -0.124], [0.88, -0.076], [0.95, -0.042], [1, -0.012]],
      wid: [[0, 0.01], [0.2, 0.024], [0.45, 0.046], [0.65, 0.052], [0.82, 0.042], [0.94, 0.024], [1, 0.01]],
      eye: [0.885, 0.57, 0.029], iris: '#d5e2e4', gill: 0.765, mouth: [0.95, 0.52, 0.4], nose: [0.95, 0.8], scales: [25, 9], line: 0,
      paint: (() => { const k = P({ back: '#2c4a66', blue: '#3f9fd8', neon: '#7fdcf2', low: '#a8cbd8', dark: '#16324e' });
        return ({ v, e, id, head }) => { let c = blend(k.low, k.blue, smooth(0.04, 0.4, v)); c = blend(c, k.back, smooth(0.7, 0.98, v)); c = blend(c, k.neon, (1 - head) * smooth(0.2, 0.55, e) * (1 - smooth(0.7, 0.88, e)) * (0.35 + 0.65 * id) * smooth(1, 0.7, v)); return blend(c, k.dark, (1 - head) * smooth(0.86, 0.98, e) * 0.4); }; })(),
      fins: (T1, B1) => { const f = fade('#b01a16', '#e23020', '#f2553c'); return [
        fin([[-0.468, 0.044], [-0.488, 0.014], [-0.488, -0.014], [-0.468, -0.044]], [[-0.73, 0.155], [-0.685, 0.07], [-0.65, 0], [-0.685, -0.07], [-0.73, -0.155]], 18, f),
        fin(T1(0.05, -0.03, 4), [[-0.02, 0.225], [-0.065, 0.205], [-0.08, 0.16]], 6, f),
        fin(T1(-0.05, -0.42, 7), [[-0.12, 0.215], [-0.26, 0.19], [-0.4, 0.145], [-0.52, 0.11], [-0.53, 0.085]], 16, f),
        fin(B1(0.05, -0.42, 8), [[0.0, -0.218], [-0.13, -0.222], [-0.28, -0.194], [-0.42, -0.148], [-0.52, -0.112], [-0.53, -0.085]], 22, f),
        ...sheer(pair([[0.2, -0.02, 0.048], [0.192, -0.065, 0.044]], [[0.07, -0.01, 0.13], [0.04, -0.055, 0.135], [0.07, -0.1, 0.11]], 9, fade('#c8d4d6', '#e4ecec'))),
        ...pair([[0.11, -0.15, 0.018], [0.08, -0.152, 0.018]], [[0.03, -0.215, 0.036], [0.0, -0.2, 0.03]], 5, f)]; },
    }),

    sumatra: build({ tail: rgb('#7a4a2a'),
      n: small ? 7 : 11, school: true, size: [0.4, 0.5], speed: 0.62, y: [1.3, 2.7], glow: 0.09, label: 'Tiger barb', relief: 1.5, rough: 0.28, metal: 0.4,
      top: [[0, 0.06], [0.08, 0.072], [0.22, 0.126], [0.38, 0.196], [0.52, 0.226], [0.63, 0.21], [0.76, 0.148], [0.88, 0.08], [0.95, 0.036], [1, 0.0]],
      bot: [[0, -0.058], [0.08, -0.07], [0.22, -0.118], [0.38, -0.174], [0.54, -0.2], [0.68, -0.178], [0.8, -0.128], [0.9, -0.078], [0.96, -0.044], [1, -0.02]],
      wid: [[0, 0.012], [0.2, 0.03], [0.45, 0.058], [0.65, 0.066], [0.82, 0.052], [0.94, 0.03], [1, 0.012]],
      eye: [0.878, 0.57, 0.0275], iris: '#c99a3e', gill: 0.755, mouth: [0.95, 0.44, 0.25], nose: [0.945, 0.76], scales: [21, 9], line: 0.52,
      paint: (() => { const k = P({ back: '#8a5a26', gold: '#d9a04c', silver: '#e2d6b8', belly: '#f0e6cc', band: '#0d0f12', green: '#1c332c' });
        return ({ u, v, e, id, head, n }) => { let c = blend(k.belly, k.silver, smooth(0.02, 0.3, v)); c = blend(c, k.gold, smooth(0.35, 0.72, v)); c = blend(c, k.back, smooth(0.78, 1, v) * 0.8); c = blend(c, [255, 246, 222], (1 - head) * smooth(0.25, 0.55, e) * (1 - smooth(0.65, 0.82, e)) * (0.2 + 0.4 * id));
          c = blend(c, [224, 120, 60], smooth(0.93, 0.99, u) * 0.6); const w = (n - 0.5) * 0.022, up = v - 0.5, b = (x, half, lean) => smooth(half + 0.007, half - 0.007, Math.abs(u - x - lean * up + w));
          const dark = Math.max(b(0.872, 0.026, 0.02) * 0.92, b(0.645, 0.036 + 0.012 * v, 0.05), b(0.3, 0.036 + 0.02 * v, -0.06), b(0.045, 0.024, 0)); return blend(c, blend(k.band, k.green, (1 - head) * smooth(0.3, 0.7, e) * (1 - smooth(0.75, 0.9, e)) * 0.7), dark); }; })(),
      fins: (T1, B1) => { const tail = (u) => blend(rgb('#d8a070'), rgb('#dc3c1e'), Math.max(smooth(0.3, 0, u), smooth(0.7, 1, u)) * 0.9), dor = (u, t) => blend(rgb('#0e0f12'), rgb('#d63a1c'), smooth(0.55, 0.78, t)), red = fade('#a82412', '#de3a1c', '#ea5a34'); return [
        fin([[-0.468, 0.056], [-0.488, 0.018], [-0.488, -0.018], [-0.468, -0.054]], [[-0.8, 0.185], [-0.72, 0.09], [-0.64, 0], [-0.72, -0.09], [-0.8, -0.185]], 18, tail),
        fin(T1(0.04, -0.17), [[-0.07, 0.372], [-0.115, 0.34], [-0.165, 0.262], [-0.215, 0.192]], 10, dor),
        fin(B1(-0.12, -0.3, 5), [[-0.2, -0.262], [-0.255, -0.248], [-0.33, -0.175], [-0.35, -0.12]], 8, red),
        ...sheer(pair([[0.2, -0.05, 0.06], [0.185, -0.095, 0.054]], [[0.06, -0.06, 0.14], [0.03, -0.1, 0.14], [0.06, -0.14, 0.11]], 10, fade('#d9b48c', '#e8caa8'))),
        ...pair([[0.06, -0.188, 0.022], [0.02, -0.186, 0.022]], [[-0.03, -0.292, 0.055], [-0.075, -0.265, 0.048]], 7, red)]; },
    }),
  };
}
