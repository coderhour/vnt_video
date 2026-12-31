// Every counted figure, computed. No imports: verify.py runs this file with node and compares the counts with the voice.
export type P2 = [number, number];
export type P3 = [number, number, number];
const rng = (n: number) => Array.from({ length: n }, (_, i) => i);
export const combos = (n: number, k: number, from = 0): number[][] => (k === 0 ? [[]] : rng(n).slice(from).flatMap((i) => combos(n, k - 1, i + 1).map((c) => [i, ...c])));

// ---------- 100 players: 20 × 5; FALL = the order they lose in, CHAMP = who is left
export const DOTS: P2[] = rng(100).map((i) => [390 + 60 * (i % 20), 300 + 70 * Math.floor(i / 20)]);
export const CHAMP = 47;
export const FALL: number[] = rng(100).map((i) => (i * 37 + 11) % 100).filter((i) => i !== CHAMP); // 37 and 100 share no factor: every player once

// ---------- cube: front face (400,360)–(720,680), back face shifted (+140, −120)
export const CUBE: P2[] = [[400, 360], [720, 360], [720, 680], [400, 680], [540, 240], [860, 240], [860, 560], [540, 560]];
export const FACES: number[][] = [[0, 1, 2, 3], [4, 5, 6, 7], [0, 1, 5, 4], [3, 2, 6, 7], [0, 3, 7, 4], [1, 2, 6, 5]]; // front back top bottom left right
const sides = (f: number[]): [number, number][] => f.map((a, i) => [a, f[(i + 1) % f.length]]);
export const ekey = (a: number, b: number) => (a < b ? `${a}-${b}` : `${b}-${a}`);
export const CUBE_E: [number, number][] = [...new Set(FACES.flatMap((f) => sides(f).map(([a, b]) => ekey(a, b))))].map((k) => k.split('-').map(Number) as [number, number]);
/** Order numbers of the (two) faces that count edge e. */
export const facesOf = (e: [number, number]) => rng(6).filter((i) => sides(FACES[i]).some(([a, b]) => ekey(a, b) === ekey(e[0], e[1])));

// ---------- soccer ball (truncated icosahedron), side 2
const phi = (1 + Math.sqrt(5)) / 2;
const dist = (a: P3, b: P3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export const cross = (a: P3, b: P3): P3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const dot = (a: P3, b: P3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const sub = (a: P3, b: P3): P3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const BV: P3[] = (() => {
  const m = new Map<string, P3>();
  for (const b of [[0, 1, 3 * phi], [1, 2 + phi, 2 * phi], [phi, 2, 2 * phi + 1]])
    for (const s of rng(8)) {
      const [x, y, z] = b.map((v, i) => (s & (1 << i) ? -v : v));
      for (const q of [[x, y, z], [y, z, x], [z, x, y]] as P3[]) m.set(q.map((v) => (v + 0).toFixed(5).replace('-0.00000', '0.00000')).join(), q);
    }
  return [...m.values()];
})();
export const BE = combos(BV.length, 2).filter(([a, b]) => Math.abs(dist(BV[a], BV[b]) - 2) < 1e-6) as [number, number][];
/** Corner numbers of each panel, in order around it. */
export const BF: number[][] = (() => {
  const m = new Map<string, number[]>();
  BV.forEach((v, i) => {
    const nb = BE.filter((e) => e.includes(i)).map((e) => (e[0] === i ? e[1] : e[0]));
    for (const [a, b] of combos(nb.length, 2)) {
      const n = cross(sub(BV[nb[a]], v), sub(BV[nb[b]], v));
      const on = rng(BV.length).filter((k) => Math.abs(dot(n, sub(BV[k], v))) < 1e-5);
      m.set(on.join(), on);
    }
  });
  return [...m.values()].map((on) => {
    const next = (k: number, seen: number[]) => on.find((j) => !seen.includes(j) && Math.abs(dist(BV[k], BV[j]) - 2) < 1e-6);
    const out = [on[0]];
    for (let k = next(on[0], out); k !== undefined; k = next(k, out)) out.push(k);
    return out;
  }).sort((a, b) => a.length - b.length);
})();

// ---------- the 9-gon, its diagonals and their crossings
export const GC: P2 = [620, 484];
export const GON: P2[] = rng(9).map((k) => [GC[0] + 330 * Math.sin((2 * Math.PI * k) / 9), GC[1] - 330 * Math.cos((2 * Math.PI * k) / 9)]);
export const DIAG = combos(9, 2).filter(([a, b]) => b - a !== 1 && b - a !== 8) as [number, number][];
export const meet = (a: P2, b: P2, c: P2, d: P2): P2 => {
  const q = (b[0] - a[0]) * (d[1] - c[1]) - (b[1] - a[1]) * (d[0] - c[0]);
  const t = ((c[0] - a[0]) * (d[1] - c[1]) - (c[1] - a[1]) * (d[0] - c[0])) / q;
  return [a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])];
};
/** Four corners in order → the crossing of their two diagonals. */
export const crossOf = (c: number[]) => meet(GON[c[0]], GON[c[2]], GON[c[1]], GON[c[3]]);
export const HITS = combos(9, 4).map((c) => ({ c, p: crossOf(c) }));

// ---------- painted squares: corners top-left, top-right, bottom-right, bottom-left (1 = red); `n` = turned copies
export const PAINT: { c: number[]; n: number }[] = [[0, 0, 0, 0], [1, 0, 0, 0], [1, 1, 0, 0], [1, 0, 1, 0], [1, 1, 1, 0], [1, 1, 1, 1]].map((c) => ({
  c, n: new Set(rng(4).map((k) => [...c.slice(4 - k), ...c.slice(0, 4 - k)].join(''))).size,
}));

// ---------- Example 3, the drawn assignment: 0 bench, 1 red, 2 blue
export const SPOT = [1, 2, 0, 2, 1, 0];
