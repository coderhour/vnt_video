import { staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { at, type Scene } from '../../lib/Explainer';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-11-15-power-tower-mod-7';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

/** Frame (scene-relative) of 1-based line n, a fraction t into it. */
export const L = (scene: Scene, n: number, t = 0) => at(scene, n - 1, t);
export const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));
export const NEVER = 1e9;

// ---- colours (one meaning each, whole video)
export const GRN = C.primary; // bottom floor: the base 2, everything "divided by 7"
export const VIO = C.violet; // top floor: the exponent N, everything "divided by 3"
export const AMB = C.amber; // cycle length / what the exponent is divided by
export const RED = C.red;
export const SUC = C.green;
export const tG = (s: string) => `{\\color{#0cc281}${s}}`;
export const tV = (s: string) => `{\\color{#7b61ff}${s}}`;
export const tA = (s: string) => `{\\color{#f59f0a}${s}}`;
export const tR = (s: string) => `{\\color{#ef4343}${s}}`;
export const tS = (s: string) => `{\\color{#21c45d}${s}}`;
export const tM = (s: string) => `{\\color{#8a91a0}${s}}`;

export const DIGITS = '77049746683385389568'; // first 20 digits of 2^2026 (610 digits in all)

// ============================================================ positioned text / maths
export const TexAt: React.FC<{ x: number; y: number; tex: string; size?: number; color?: string; start?: number; end?: number; align?: 'center' | 'left'; w?: number; style?: React.CSSProperties }> = ({
  x, y, tex, size = 60, color = C.ink, start = 0, end, align = 'center', w = 1000, style,
}) => {
  const f = useCurrentFrame();
  const p = win(f, start, end);
  if (p <= 0.001) return null;
  const left = align === 'center' ? x - w / 2 : x;
  return (
    <div style={{ position: 'absolute', left, top: y, width: align === 'center' ? w : undefined, textAlign: align, whiteSpace: 'nowrap', opacity: p, transform: `translateY(${(1 - p) * 16}px)`, ...style }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

export const TxtAt: React.FC<{ x: number; y: number; size?: number; weight?: number; color?: string; start?: number; end?: number; align?: 'center' | 'left'; w?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({
  x, y, size = 50, weight = 800, color = C.ink, start = 0, end, align = 'center', w = 1000, style, children,
}) => {
  const f = useCurrentFrame();
  const p = win(f, start, end);
  if (p <= 0.001) return null;
  const left = align === 'center' ? x - w / 2 : x;
  return (
    <div style={{ position: 'absolute', left, top: y, width: align === 'center' ? w : undefined, textAlign: align, whiteSpace: 'nowrap', fontSize: size, fontWeight: weight, color, opacity: p, transform: `translateY(${(1 - p) * 16}px)`, ...style }}>
      {children}
    </div>
  );
};

/** A coloured pill with text/maths. */
export const PillAt: React.FC<{ x: number; y: number; bg: string; color?: string; size?: number; start: number; end?: number; border?: string; align?: 'center' | 'left'; children: React.ReactNode }> = ({
  x, y, bg, color = '#fff', size = 52, start, end, border, align = 'left', children,
}) => {
  const f = useCurrentFrame();
  const p = win(f, start, end);
  if (p <= 0.001) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${align === 'center' ? '-50%' : '0'}) scale(${0.9 + 0.1 * p})`, transformOrigin: align === 'center' ? '50% 50%' : '0 50%', opacity: p, whiteSpace: 'nowrap', background: bg, color, border: border ? `5px solid ${border}` : undefined, borderRadius: 999, padding: '6px 34px', fontSize: size, fontWeight: 900, display: 'flex', alignItems: 'center', gap: 14 }}>
      {children}
    </div>
  );
};

export const Ring: React.FC<{ x: number; y: number; w: number; h: number; color: string; start: number; end?: number; r?: number; pad?: number }> = ({ x, y, w, h, color, start, end, r = 22, pad = 10 }) => {
  const f = useCurrentFrame();
  const p = win(f, start, end);
  if (p <= 0.001) return null;
  return <div style={{ position: 'absolute', left: x - pad, top: y - pad, width: w + 2 * pad, height: h + 2 * pad, boxSizing: 'border-box', border: `7px solid ${color}`, borderRadius: r, opacity: p }} />;
};

export const Cross: React.FC<{ x: number; y: number; size?: number; start: number }> = ({ x, y, size = 64, start }) => {
  const f = useCurrentFrame();
  const p = pop(f, start);
  if (p <= 0) return null;
  return (
    <svg style={{ position: 'absolute', left: x, top: y, transform: `scale(${p})` }} width={size} height={size} viewBox="0 0 64 64">
      <circle cx={32} cy={32} r={32} fill={RED} />
      <path d="M20 20 L44 44 M44 20 L20 44" stroke="#fff" strokeWidth={8} strokeLinecap="round" />
    </svg>
  );
};

export const Tick: React.FC<{ x: number; y: number; size?: number; start: number }> = ({ x, y, size = 64, start }) => {
  const f = useCurrentFrame();
  const p = pop(f, start);
  if (p <= 0) return null;
  return (
    <svg style={{ position: 'absolute', left: x, top: y, transform: `scale(${p})` }} width={size} height={size} viewBox="0 0 54 54">
      <circle cx={27} cy={27} r={27} fill={SUC} />
      <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

// ============================================================ Figure A: the tower
/** 2^(2^2026) (or 3^(...)): base in green, exponent in violet. build = [base, "2", "2026"] start frames. */
export const Tower: React.FC<{
  cx: number; y: number; s?: number; base?: string; o?: number; build?: [number, number, number];
  box?: number; boxEnd?: number; tag?: boolean | number; pulse?: number; glow?: number;
}> = ({ cx, y, s = 1, base = '2', o = 1, build, box, boxEnd, tag, pulse, glow }) => {
  const f = useCurrentFrame();
  const b = build ?? [-99, -99, -99];
  const bp = pop(f, b[0]);
  const p1 = ease(f, b[1], 10);
  const p2 = ease(f, b[2], 10);
  const pu = pulse === undefined ? 0 : Math.sin(Math.min(1, Math.max(0, (f - pulse) / 26)) * Math.PI);
  const gl = glow === undefined ? 0 : Math.sin(Math.min(1, Math.max(0, (f - glow) / 40)) * Math.PI);
  const bx = box === undefined ? 0 : win(f, box, boxEnd);
  const tg = tag === undefined || tag === false ? 0 : tag === true ? 1 : ease(f, tag, 10);
  const full = `\\left(${tV('2^{2026}')}\\right)`;
  const pre = `\\left(${tV('2^{\\phantom{2026}}')}\\right)`;
  return (
    <div style={{ position: 'absolute', left: cx - 960, top: y, width: 1920, display: 'flex', justifyContent: 'center', transform: `scale(${s})`, transformOrigin: '50% 0', opacity: o }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', lineHeight: 1 }}>
        <div style={{ opacity: Math.min(1, bp), transform: `translateY(${(1 - Math.min(1, bp)) * -70}px)`, position: 'relative' }}>
          <Tex tex={base} size={200} color={GRN} />
        </div>
        <div style={{ position: 'relative', marginLeft: 8, marginTop: -4, filter: gl > 0 ? `drop-shadow(0 0 ${26 * gl}px ${VIO})` : undefined, transform: `scale(${1 + 0.1 * pu})`, transformOrigin: '30% 50%' }}>
          <div style={{ opacity: p1 * (1 - p2) }}>
            <Tex tex={pre} size={120} />
          </div>
          <div style={{ position: 'absolute', left: 0, top: 0, opacity: p2 }}>
            <Tex tex={full} size={120} />
          </div>
          {bx > 0.001 && <div style={{ position: 'absolute', inset: -14, border: `7px solid ${VIO}`, borderRadius: 24, opacity: bx, background: 'rgba(123,97,255,0.07)' }} />}
          {tg > 0.001 && (
            <div style={{ position: 'absolute', left: -6, top: -92, opacity: tg, transform: `translateY(${(1 - tg) * 14}px)`, background: VIO, color: '#fff', borderRadius: 999, padding: '0 34px', fontSize: 64, fontWeight: 900, lineHeight: 1.25 }}>N</div>
          )}
        </div>
      </div>
    </div>
  );
};

// ============================================================ question card + choice row
export const QCard: React.FC<{ x: number; y: number; w: number; size?: number; base?: string; start?: number; o?: number; word?: string }> = ({ x, y, w, size = 52, base = '2', start = 0, o = 1, word = 'remainder' }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 26, padding: '14px 36px', fontSize: size, fontWeight: 700, lineHeight: 1.3, textAlign: 'center', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, start), opacity: ease(f, start, 14) * o }}>
      What is the {word} when <Tex tex={`${base}^{\\left(2^{2026}\\right)}`} size={size + 8} /> is divided by 7?
    </div>
  );
};

const CH = ['1', '2', '3', '4', '6'];
export const ChoiceRow: React.FC<{ x: number; y: number; show: (i: number) => number; dim?: number; hit?: number; hitT?: number; size?: number }> = ({ x, y, show, dim = 1, hit, hitT = NEVER, size = 48 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20, opacity: dim }}>
      {CH.map((c, i) => {
        const h = hit === i ? ease(f, hitT, 10) : 0;
        return (
          <div key={i} style={{ ...fadeUp(f, show(i), 10), background: h > 0 ? SUC : C.card, color: h > 0 ? '#fff' : C.ink, borderRadius: 18, padding: '8px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: h > 0 ? '#fff' : C.muted, fontSize: size * 0.72, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

// ============================================================ Figure B: the remainder cycle
export type CellSpec = { card: number; chip: number; work?: string; wt?: number; we?: number; ring?: { c: string; t: number; end?: number } };
export const CW = 150;
export const STEP = 165;
export const CARD_H = 175;
export const CHIP_H = 90;
const CHIP_GAP = 28;

export const chipCx = (x: number, i: number) => x + i * STEP + CW / 2;
export const chipTop = (y: number, ch = CARD_H) => y + ch + CHIP_GAP;
export const chipBot = (y: number, ch = CARD_H, hh = CHIP_H) => chipTop(y, ch) + hh;

export const CycleTable: React.FC<{ x: number; y: number; base: number; n: number; rems: number[]; color: string; cells: CellSpec[]; dim?: number[]; o?: number; ch?: number; hh?: number; fs?: [number, number, number] }> = ({ x, y, base, n, rems, color, cells, dim, o = 1, ch = CARD_H, hh = CHIP_H, fs = [62, 54, 68] }) => {
  const f = useCurrentFrame();
  return (
    <>
      {Array.from({ length: n }, (_, i) => {
        const c = cells[i];
        const d = (dim ? dim[i] : 1) * o;
        const cx = x + i * STEP;
        const cp = ease(f, c.card, 10);
        const pp = pop(f, c.chip);
        const wp = c.work ? win(f, c.wt ?? c.chip, c.we) : 0;
        return (
          <div key={i}>
            <div style={{ position: 'absolute', left: cx, top: y, width: CW, height: ch, boxSizing: 'border-box', background: '#fff', border: `4px solid ${C.line}`, borderRadius: 18, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', opacity: cp * d, transform: `translateY(${(1 - cp) * 20}px)`, lineHeight: 1 }}>
              <Tex tex={`${base}^{${i + 1}}`} size={fs[0]} />
              <div style={{ height: 8 }} />
              <Tex tex={`${Math.pow(base, i + 1)}`} size={fs[1]} color={C.ink} />
            </div>
            {pp > 0 && (
              <div style={{ position: 'absolute', left: cx + 10, top: chipTop(y, ch), width: CW - 20, height: hh, borderRadius: 20, background: color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: fs[2], fontWeight: 900, transform: `scale(${pp})`, opacity: d }}>
                {rems[i]}
              </div>
            )}
            {c.work && wp > 0.001 && (
              <div style={{ position: 'absolute', left: cx + CW / 2 - 250, width: 500, top: chipBot(y, ch, hh) + 14, textAlign: 'center', whiteSpace: 'nowrap', opacity: wp }}>
                <Tex tex={c.work} size={54} />
              </div>
            )}
            {c.ring && <Ring x={cx} y={y} w={CW} h={hh + ch + CHIP_GAP} color={c.ring.c} start={c.ring.t} end={c.ring.end} pad={10} />}
          </div>
        );
      })}
    </>
  );
};

/** Curved arrow under chips i -> j labelled ×2 (or any label). */
export const Hop: React.FC<{ x: number; y: number; i: number; j: number; t: number; label?: string; color?: string; end?: number }> = ({ x, y, i, j, t, label = '×2', color = C.ink, end }) => {
  const f = useCurrentFrame();
  const p = win(f, t, end);
  if (p <= 0.001) return null;
  const x1 = chipCx(x, i) + 20;
  const x2 = chipCx(x, j) - 20;
  const y0 = chipBot(y) + 6;
  const mx = (x1 + x2) / 2;
  return (
    <>
      <svg style={{ position: 'absolute', left: 0, top: 0, opacity: p, overflow: 'visible' }} width={1920} height={1080}>
        <path d={`M ${x1} ${y0} Q ${mx} ${y0 + 74} ${x2 - 6} ${y0 + 6}`} stroke={color} strokeWidth={6} fill="none" strokeLinecap="round" />
        <path d={`M ${x2 - 6} ${y0 + 6} l -16 2 M ${x2 - 6} ${y0 + 6} l -4 -16`} stroke={color} strokeWidth={6} strokeLinecap="round" />
      </svg>
      <div style={{ position: 'absolute', left: mx - 60, width: 120, top: y0 + 44, textAlign: 'center', fontSize: 50, fontWeight: 900, color, opacity: p, background: C.bg }}>{label}</div>
    </>
  );
};

export const Brk: React.FC<{ x1: number; x2: number; y: number; color: string; t: number; label?: React.ReactNode; end?: number }> = ({ x1, x2, y, color, t, label, end }) => {
  const f = useCurrentFrame();
  const p = win(f, t, end);
  if (p <= 0.001) return null;
  const w = x2 - x1;
  return (
    <>
      <svg style={{ position: 'absolute', left: x1, top: y, opacity: p, overflow: 'visible' }} width={w} height={34}>
        <path d={`M 4 2 L 4 22 L ${w - 4} 22 L ${w - 4} 2`} stroke={color} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      {label && <div style={{ position: 'absolute', left: x1 - 100, width: w + 200, top: y + 38, display: 'flex', justifyContent: 'center', whiteSpace: 'nowrap', opacity: p, fontWeight: 900, fontSize: 52, color }}>{label}</div>}
    </>
  );
};

// ============================================================ the lookup table: N ÷ 3 leaves -> 2^N ÷ 7 leaves
const LK: [number, number][] = [[1, 2], [2, 4], [0, 1]];
export const Lookup: React.FC<{ x: number; y: number; start: number; end?: number; rows: number[]; lit?: number; litT?: number }> = ({ x, y, start, end, rows, lit, litT = NEVER }) => {
  const f = useCurrentFrame();
  const p = win(f, start, end);
  if (p <= 0.001) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: p }}>
      <div style={{ display: 'flex', gap: 20, fontSize: 42, fontWeight: 900, marginBottom: 12, whiteSpace: 'nowrap' }}>
        <div style={{ width: 200, color: VIO, textAlign: 'center', lineHeight: 1.1, whiteSpace: 'normal' }}>N ÷ 3<br />leaves</div>
        <div style={{ width: 50 }} />
        <div style={{ width: 200, color: GRN, textAlign: 'center', lineHeight: 1.1, whiteSpace: 'normal' }}>2<sup style={{ fontSize: 28 }}>N</sup> ÷ 7<br />leaves</div>
      </div>
      {LK.map(([a, b], i) => {
        const rp = ease(f, rows[i], 10);
        const h = lit === i ? ease(f, litT, 10) : 0;
        return (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 30, height: 100, marginBottom: 14, padding: '0 14px', marginLeft: -14, borderRadius: 24, opacity: rp, transform: `translateY(${(1 - rp) * 16}px)`, background: h > 0 ? 'rgba(33,196,93,0.18)' : 'transparent', border: h > 0 ? `6px solid ${SUC}` : '6px solid transparent' }}>
            <div style={{ width: 200, display: 'flex', justifyContent: 'center' }}>
              <div style={{ width: 90, height: 82, borderRadius: 18, background: VIO, color: '#fff', fontSize: 58, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{a}</div>
            </div>
            <div style={{ width: 50, fontSize: 56, fontWeight: 900, color: C.muted, textAlign: 'center' }}>→</div>
            <div style={{ width: 200, display: 'flex', justifyContent: 'center' }}>
              <div style={{ width: 90, height: 82, borderRadius: 18, background: GRN, color: '#fff', fontSize: 58, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{b}</div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

