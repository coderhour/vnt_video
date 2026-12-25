// Side-view fold engine: a strip cut into rigid pieces (at every crease) that rotate about each hinge.
// X = position along the folded stack, level L = how high the piece sits (0 = bottom). y is up-negative, 0 = bottom layer.
export const LH = 24;
export type Fold = { h: number; side: 'R' | 'L' };
export type St = { Xa: number[]; Xb: number[]; L: number[] };
export type Chain = { cuts: number[]; folds: Fold[]; st: St[]; fl: boolean[][] };
export type Seg = { x1: number; y1: number; x2: number; y2: number };

export const makeChain = (cuts: number[], folds: Fold[]): Chain => {
  const n = cuts.length - 1;
  let cur: St = { Xa: cuts.slice(0, n), Xb: cuts.slice(1), L: Array(n).fill(0) };
  const st: St[] = [cur];
  const fl: boolean[][] = [];
  for (const fd of folds) {
    const flap = cur.Xa.map((xa, i) => {
      const m = (xa + cur.Xb[i]) / 2;
      return fd.side === 'R' ? m > fd.h : m < fd.h;
    });
    fl.push(flap);
    const lmax = Math.max(...cur.L);
    const b = Math.max(...cur.L.filter((_, i) => flap[i]));
    cur = {
      Xa: cur.Xa.map((x, i) => (flap[i] ? 2 * fd.h - x : x)),
      Xb: cur.Xb.map((x, i) => (flap[i] ? 2 * fd.h - x : x)),
      L: cur.L.map((l, i) => (flap[i] ? lmax + 1 + (b - l) : l)),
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
    const f = ch.folds[k];
    const s1 = ch.st[k + 1];
    const Y2 = -LH * s1.L[i];
    const yH = Y + (Y2 - Y) * p;
    const th = Math.PI * p;
    const tr = (X: number): [number, number] => {
      const d = X - f.h;
      return [f.h + d * Math.cos(th), yH - Math.abs(d) * Math.sin(th)];
    };
    const [x1, y1] = tr(s0.Xa[i]);
    const [x2, y2] = tr(s0.Xb[i]);
    return { x1, y1, x2, y2 };
  });
};

/** Where a cut at final stack position Xc crosses each piece: piece index, fraction u from its start, strip x, final level. */
export const dotsOf = (ch: Chain, Xc: number) => {
  const fin = ch.st[ch.st.length - 1];
  const out: { i: number; u: number; x: number; lvl: number }[] = [];
  fin.Xa.forEach((xa, i) => {
    const xb = fin.Xb[i];
    if (Xc > Math.min(xa, xb) && Xc < Math.max(xa, xb)) {
      const u = (Xc - xa) / (xb - xa);
      out.push({ i, u, x: ch.cuts[i] + u * (ch.cuts[i + 1] - ch.cuts[i]), lvl: fin.L[i] });
    }
  });
  return out.sort((a, b) => a.lvl - b.lvl);
};

// Two folds in half: strip 210..1710, creases 585 / 960 / 1335; packet X 210..585. Cuts at 0.3 and 0.7 of the packet.
export const MAIN = makeChain([210, 585, 960, 1335, 1710], [{ h: 960, side: 'R' }, { h: 585, side: 'R' }]);
export const CUT1 = 210 + 0.3 * 375;
export const CUT2 = 210 + 0.7 * 375;
export const DOTS1 = dotsOf(MAIN, CUT1);
export const DOTS2 = dotsOf(MAIN, CUT2);
// Letter fold (variant): strip in thirds, packet X 710..1210, four cuts.
export const VAR = makeChain([210, 710, 1210, 1710], [{ h: 1210, side: 'R' }, { h: 710, side: 'L' }]);
export const VAR_CUTS = [0.1, 0.3, 0.5, 0.8].map((x) => 710 + 500 * x);
export const VAR_DOTS = VAR_CUTS.map((x) => dotsOf(VAR, x));
