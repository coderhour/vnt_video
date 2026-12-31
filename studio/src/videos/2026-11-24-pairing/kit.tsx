import { useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { NUNITO } from '../../lib/fonts';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { AMB, BLU, BRK, VAL } from './parts';

// ---------- term chips ----------
export const cw = (t: string, size: number) => t.length * size * 0.6 + size * 0.4 + 10;
export const chipH = (size: number) => size * 1.3 + 10;

export type Seg =
  | { k: 'g'; m: string[]; v: string; br?: number; co?: number; pulse?: number; lbl?: [string, string]; show?: number }
  | { k: 'dots'; show?: number }
  | { k: 'one'; t: string; show?: number; amber?: number };

const GAP = 34;
const PAD = 20;
const IN = 12;
const segW = (s: Seg, size: number) =>
  s.k === 'g' ? s.m.reduce((a, t) => a + cw(t, size), 0) + IN * (s.m.length - 1) + 2 * PAD : s.k === 'dots' ? size * 1.7 : cw(s.t, size);
const hidden = (t: number | undefined, f: number) => (t === undefined ? 1 : ease(f, t, 10));

/** A row of term chips. Pairs link: a bracket snaps round the members, which slide together and collapse into ONE value chip. */
export const PairRow: React.FC<{ y: number; size?: number; cx?: number; segs: Seg[]; o?: number }> = ({ y, size = 60, cx = 960, segs, o = 1 }) => {
  const f = useCurrentFrame();
  if (o <= 0) return null;
  const total = segs.reduce((a, s) => a + segW(s, size), 0) + GAP * (segs.length - 1);
  const H = chipH(size);
  let x = cx - total / 2;
  return (
    <div style={{ opacity: o }}>
      {segs.map((s, si) => {
        const w = segW(s, size);
        const x0 = x;
        x += w + GAP;
        const sh = hidden(s.show, f);
        if (sh <= 0) return null;
        if (s.k === 'dots') {
          return <div key={si} style={{ position: 'absolute', left: x0, top: y, width: w, textAlign: 'center', opacity: sh, fontSize: size * 1.1, lineHeight: `${H}px`, fontWeight: 900, color: C.muted }}>⋯</div>;
        }
        if (s.k === 'one') {
          const am = s.amber === undefined ? 0 : ease(f, s.amber, 10);
          return (
            <div key={si} style={{ opacity: sh }}>
              <div style={{ position: 'absolute', left: x0, top: y, transform: `scale(${1 + 0.1 * pop(f, s.amber ?? 1e9)})` }}>
                <div style={{ background: am > 0.3 ? '#fff4d6' : '#fff', border: `5px solid ${am > 0.3 ? AMB : C.line}`, borderRadius: size * 0.3, padding: `0 ${size * 0.2}px`, fontSize: size, lineHeight: `${size * 1.3}px`, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 4px 12px rgba(30,40,80,0.08)' }}>{s.t}</div>
              </div>
              {am > 0 && (
                <div style={{ position: 'absolute', left: x0 + w / 2, top: y + H + 18, transform: `translateX(-50%) scale(${pop(f, s.amber ?? 0)})`, background: AMB, color: '#fff', borderRadius: 999, padding: '2px 24px', fontSize: 48, fontWeight: 900, whiteSpace: 'nowrap' }}>leftover</div>
              )}
            </div>
          );
        }
        // group
        const br = s.br === undefined ? 0 : ease(f, s.br, 8);
        const cp = s.co === undefined ? 0 : ease(f, s.co, 10);
        const vp = s.co === undefined ? 0 : pop(f, s.co + 6);
        const pl = s.pulse === undefined ? 0 : 1;
        const mid = x0 + w / 2;
        let mx = x0 + PAD;
        return (
          <div key={si} style={{ opacity: sh }}>
            {br > 0 && (
              <div style={{ position: 'absolute', left: x0 - 4, top: y - 14, width: w + 8, height: H + 28, boxSizing: 'border-box', border: `6px solid ${BRK}`, borderRadius: H, background: 'rgba(123,97,255,0.07)', opacity: br * (1 - cp), transform: `scale(${0.88 + 0.12 * br})` }} />
            )}
            {s.m.map((t, i) => {
              const w1 = cw(t, size);
              const px = mx;
              mx += w1 + IN;
              const tx = px + (mid - w1 / 2 - px) * cp;
              const wave = pl ? ease(f, (s.pulse ?? 0) + i * 5, 6) * (1 - ease(f, (s.pulse ?? 0) + i * 5 + 8, 10)) : 0;
              return (
                <div key={i} style={{ position: 'absolute', left: tx, top: y, opacity: 1 - cp, transform: `scale(${1 + 0.16 * wave})`, background: wave > 0.3 ? '#fff4d6' : '#fff', border: `5px solid ${wave > 0.3 ? AMB : C.line}`, borderRadius: size * 0.3, padding: `0 ${size * 0.2}px`, fontSize: size, lineHeight: `${size * 1.3}px`, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 4px 12px rgba(30,40,80,0.08)' }}>{t}</div>
              );
            })}
            {cp > 0.3 && (
              <div style={{ position: 'absolute', left: mid - cw(s.v, size) / 2, top: y, transform: `scale(${vp})`, background: VAL, border: `5px solid #089a66`, borderRadius: size * 0.3, padding: `0 ${size * 0.2}px`, fontSize: size, lineHeight: `${size * 1.3}px`, fontWeight: 900, color: '#fff', whiteSpace: 'nowrap', boxShadow: '0 6px 16px rgba(12,194,129,0.35)' }}>{s.v}</div>
            )}
            {s.lbl && br > 0 && (
              <div style={{ position: 'absolute', left: mid - 300, width: 600, top: y + H + 26, textAlign: 'center', fontSize: 48, fontWeight: 800, color: cp > 0.5 ? '#089a66' : C.muted, whiteSpace: 'nowrap' }}>{cp > 0.5 ? s.lbl[1] : s.lbl[0]}</div>
            )}
          </div>
        );
      })}
    </div>
  );
};

/** the pair counter pill */
export const PairsPill: React.FC<{ x: number; y: number; n: number | string; o?: number }> = ({ x, y, n, o = 1 }) =>
  o <= 0 ? null : (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, background: '#fff', border: `5px solid ${BRK}`, color: BRK, borderRadius: 999, padding: '2px 30px', fontSize: 52, fontWeight: 900, whiteSpace: 'nowrap', transform: `scale(${0.9 + 0.1 * o})` }}>
      pairs: <span style={{ display: 'inline-block', minWidth: 62, textAlign: 'right' }}>{n}</span>
    </div>
  );

// ---------- the 15 divisors of 144 ----------
export const DIVS = [1, 2, 3, 4, 6, 8, 9, 12, 16, 18, 24, 36, 48, 72, 144];
const SEP = (size: number) => size * 0.62;
export const divLayout = (size: number, cx: number) => {
  const ws = DIVS.map((d) => cw(String(d), size));
  const total = ws.reduce((a, b) => a + b, 0) + 14 * SEP(size);
  let x = cx - total / 2;
  const xs = ws.map((w) => {
    const c = x + w / 2;
    x += w + SEP(size);
    return c;
  });
  return { ws, xs, total };
};

/** The divisors of 144 as chips with × between, partner arcs above (progress 0..1 per arc, arc k joins DIVS[k] and DIVS[14-k]), amber 12. */
export const DivRow: React.FC<{
  y: number; size?: number; cx?: number; o?: number; appear?: number; jig?: number; arcs?: number[]; hBase?: number; hStep?: number;
  label?: number; labelOut?: number; loop?: number; amber?: number; arcColor?: string; chipOut?: number;
}> = ({ y, size = 56, cx = 960, o = 1, appear, jig = 0, arcs = [], hBase = 80, hStep = 22, label, loop = 0, amber = 0, arcColor = BRK, labelOut }) => {
  const f = useCurrentFrame();
  if (o <= 0) return null;
  const { ws, xs } = divLayout(size, cx);
  const H = chipH(size);
  const cp = (i: number) => {
    const k = Math.min(i, 14 - i);
    return k < 7 ? (arcs[k] ?? 0) : 0;
  };
  return (
    <div style={{ opacity: o }}>
      {DIVS.map((d, i) => {
        const a = appear === undefined ? 1 : ease(f, appear + i * 2, 10);
        if (a <= 0) return null;
        const lo = i === 7 ? amber : 0;
        const col = lo > 0.3 ? AMB : cp(i) > 0.3 ? BRK : C.line;
        return (
          <div key={i}>
            <div style={{ position: 'absolute', left: xs[i] - ws[i] / 2 + Math.sin(f * 0.9 + i * 1.7) * jig * 5, top: y + Math.cos(f * 1.1 + i * 2.3) * jig * 5 + (1 - a) * 16, opacity: a, transform: `rotate(${Math.sin(f * 0.8 + i) * jig * 4}deg)`, width: ws[i], boxSizing: 'border-box', textAlign: 'center', background: lo > 0.3 ? '#fff4d6' : '#fff', border: `5px solid ${col}`, borderRadius: size * 0.3, fontSize: size, lineHeight: `${size * 1.3}px`, fontWeight: 800, boxShadow: '0 4px 12px rgba(30,40,80,0.08)' }}>{d}</div>
            {i < 14 && (
              <div style={{ position: 'absolute', left: xs[i] + ws[i] / 2, width: SEP(size), top: y, opacity: a, textAlign: 'center', fontSize: size * 0.85, lineHeight: `${H}px`, fontWeight: 800, color: C.muted }}>×</div>
            )}
          </div>
        );
      })}
      <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, overflow: 'visible' }}>
        {arcs.map((p, k) => {
          if (p <= 0) return null;
          const x1 = xs[k];
          const x2 = xs[14 - k];
          const h = hBase + (6 - k) * hStep;
          const y0 = y - 6;
          return <path key={k} d={`M ${x1} ${y0} C ${x1} ${y0 - h * 1.33}, ${x2} ${y0 - h * 1.33}, ${x2} ${y0}`} fill="none" stroke={arcColor} strokeWidth={8} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />;
        })}
        {loop > 0 && <path d={`M ${xs[7] - 26} ${y - 6} C ${xs[7] - 60} ${y - 92}, ${xs[7] + 60} ${y - 92}, ${xs[7] + 26} ${y - 6}`} fill="none" stroke={AMB} strokeWidth={8} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - loop} />}
        {label !== undefined && (
          <text x={cx} y={y - 6 - (hBase + 6 * hStep) - 18} fontFamily={NUNITO} fontWeight={900} fontSize={52} fill={BRK} textAnchor="middle" opacity={ease(f, label, 8) * (labelOut === undefined ? 1 : 1 - ease(f, labelOut, 8))}>× = 144</text>
        )}
      </svg>
    </div>
  );
};

// ---------- steps card ----------
export const STEPS = ['Pair up the terms', "Find one pair's value", 'Count pairs, find the leftover', 'Multiply, add the leftover'];
export const StepsCard: React.FC<{ x: number; y: number; w: number; size?: number; starts: number[]; o?: number; title?: boolean }> = ({ x, y, w, size = 56, starts, o = 1, title = false }) => {
  const f = useCurrentFrame();
  const rh = size * 1.75;
  const circ = size * 1.6;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, opacity: o, background: C.card, borderRadius: size * 0.5, padding: `${size * 0.35}px ${size * 0.45}px`, boxShadow: '0 8px 28px rgba(30,40,80,0.1)' }}>
      {title && <div style={{ fontSize: size * 0.9, fontWeight: 900, color: BRK, marginBottom: size * 0.2 }}>Pairing in 4 steps</div>}
      {STEPS.map((s, i) => (
        <div key={i} style={{ ...fadeUp(f, starts[i], 12), display: 'flex', alignItems: 'center', gap: size * 0.4, minHeight: rh }}>
          <div style={{ flex: 'none', width: circ, height: circ, borderRadius: '50%', background: BRK, color: '#fff', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{i + 1}</div>
          <div style={{ fontSize: size, fontWeight: 800, lineHeight: 1.15 }}>{s}</div>
        </div>
      ))}
    </div>
  );
};

// ---------- the squares row of example 2 ----------
const G = ['(1^2-2^2)', '(3^2-4^2)', '(5^2-6^2)', '(19^2-20^2)'];
/** (1²−2²) + (3²−4²) + (5²−6²) + ⋯ + (19²−20²): `t` = when each part shows (3 groups, the dots, the last), `outline` = when the pair outlines draw, `hi` = when the last bracket is lit */
export const SqRow: React.FC<{ y: number; size?: number; cx?: number; t: [number, number, number, number, number]; outline?: number; hi?: number; o?: number }> = ({ y, size = 60, cx = 960, t, outline, hi, o = 1 }) => {
  const f = useCurrentFrame();
  const ol = outline === undefined ? 0 : ease(f, outline, 10);
  const h = hi === undefined ? 0 : ease(f, hi, 10);
  const grp = (i: number, st: number, k: number) => {
    const a = ease(f, st, 10);
    const col = k === 3 && h > 0 ? BLU : BRK;
    const on = ol > 0 || (k === 3 && h > 0);
    return (
      <span key={`g${i}`} style={{ display: 'inline-block', opacity: a, transform: `translateY(${(1 - a) * 14}px)`, padding: '4px 22px', margin: '0 4px', borderRadius: 999, border: `6px solid ${on ? col : 'transparent'}`, background: on ? 'rgba(123,97,255,0.07)' : 'transparent' }}>
        <Tex tex={G[i]} size={size} />
      </span>
    );
  };
  const op = (st: number, tex: string) => <span style={{ opacity: ease(f, st, 10) }}><Tex tex={tex} size={size} /></span>;
  return (
    <div style={{ position: 'absolute', left: 0, width: 1920, top: y, display: 'flex', justifyContent: 'center', alignItems: 'center', whiteSpace: 'nowrap', opacity: o, transform: `translateX(${cx - 960}px)` }}>
      {grp(0, t[0], 0)}
      {op(t[1], '+')}
      {grp(1, t[1], 1)}
      {op(t[2], '+')}
      {grp(2, t[2], 2)}
      {op(t[3], '+\\cdots+')}
      {grp(3, t[4], 3)}
    </div>
  );
};

export { Tex };
