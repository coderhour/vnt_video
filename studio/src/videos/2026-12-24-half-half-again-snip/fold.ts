// Side-view fold engine: a strip cut into rigid pieces (at every crease) that rotate about each hinge.
// X = position along the folded stack, level L = how high the piece sits (0 = bottom). y is up-negative, 0 = bottom layer.
export const LH = 24;
const LIFT = 0.35; // a turning flap is drawn flatter than a true half circle, so a 750 px flap stays inside the stage
type St = { Xa: number[]; Xb: number[]; L: number[] };
export type Chain = { cuts: number[]; folds: number[]; st: St[]; fl: boolean[][] };
export type Seg = { x1: number; y1: number; x2: number; y2: number };

/** Strip x 210..1710 folded in half `n` times, always the right half over the left half. */
const halves = (n: number): Chain => {
  const N = 2 ** n;
  const cuts = Array.from({ length: N + 1 }, (_, k) => 210 + (1500 * k) / N);
  const folds = Array.from({ length: n }, (_, k) => 210 + 1500 / 2 ** (k + 1));
  let cur: St = { Xa: cuts.slice(0, N), Xb: cuts.slice(1), L: Array(N).fill(0) };
  const st: St[] = [cur];
  const fl: boolean[][] = [];
  for (const h of folds) {
    const flap = cur.Xa.map((xa, i) => (xa + cur.Xb[i]) / 2 > h);
    fl.push(flap);
    const top = Math.max(...cur.L);
    cur = {
      Xa: cur.Xa.map((x, i) => (flap[i] ? 2 * h - x : x)),
      Xb: cur.Xb.map((x, i) => (flap[i] ? 2 * h - x : x)),
      L: cur.L.map((l, i) => (flap[i] ? 2 * top + 1 - l : l)),
    };
    st.push(cur);
  }
  return { cuts, folds, st, fl };
};

/** Piece segments for per-fold progress `prog` (fold k runs only when folds before it are done). */
export const pose = (ch: Chain, prog: number[]): Seg[] => {
  let k = 0;
  while (k < ch.folds.length && prog[k] >= 1) k++;
  const s0 = ch.st[k];
  const p = k < ch.folds.length ? Math.max(0, prog[k]) : 0;
  return s0.Xa.map((_, i) => {
    const Y = -LH * s0.L[i];
    if (p <= 0 || !ch.fl[k][i]) return { x1: s0.Xa[i], y1: Y, x2: s0.Xb[i], y2: Y };
    const h = ch.folds[k];
    const yH = Y + (-LH * ch.st[k + 1].L[i] - Y) * p;
    const th = Math.PI * p;
    const tr = (X: number): [number, number] => [h + (X - h) * Math.cos(th), yH - Math.abs(X - h) * Math.sin(th) * LIFT];
    const [x1, y1] = tr(s0.Xa[i]);
    const [x2, y2] = tr(s0.Xb[i]);
    return { x1, y1, x2, y2 };
  });
};

/** Where a cut at 0.3 of the packet crosses each piece: piece index, fraction u from its start, strip x, final level (top layer first). */
const dotsOf = (ch: Chain, Xc: number) => {
  const fin = ch.st[ch.st.length - 1];
  return fin.Xa
    .map((xa, i) => {
      const u = (Xc - xa) / (fin.Xb[i] - xa);
      return { i, u, x: ch.cuts[i] + u * (ch.cuts[i + 1] - ch.cuts[i]), lvl: fin.L[i] };
    })
    .sort((a, b) => b.lvl - a.lvl);
};

const cutOf = (ch: Chain) => 210 + (0.3 * 1500) / (ch.cuts.length - 1);
export const ONE = halves(1);
export const MAIN = halves(2);
export const THREE = halves(3);
export const VAR = halves(4);
export const MAIN_CUT = cutOf(MAIN); // 322.5
export const VAR_CUT = cutOf(VAR);
export const MAIN_DOTS = dotsOf(MAIN, MAIN_CUT);
export const VAR_DOTS = dotsOf(VAR, VAR_CUT);
