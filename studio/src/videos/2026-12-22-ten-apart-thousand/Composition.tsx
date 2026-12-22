import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-22-ten-apart-thousand';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const AM = '#f59f0a'; // left part card: n² − 1 (same all video)
const BL = '#3c83f6'; // right part card: n² − 11 (same all video)
const TW = C.violet; // 2-chips
const FV = C.primary; // 5-chips
const OK = C.green;
const RED = C.red;
const NEVER = 99999;

const TL = '\\textcolor{#f59f0a}{n^2-1}';
const TR = '\\textcolor{#3c83f6}{n^2-11}';

// ---------- helpers ----------
const show = (f: number, s: number, out?: number): React.CSSProperties => {
  const p = ease(f, s, 12);
  const o = out === undefined ? 1 : 1 - ease(f, out, 10);
  return { opacity: p * o, transform: `translateY(${(1 - p) * 20}px)` };
};

const T: React.FC<{ x: number; y: number; tex: string; s: number; out?: number; size?: number; color?: string; w?: number }> = ({
  x, y, tex, s, out, size = 64, color = C.ink, w = 1700,
}) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x - w / 2, top: y, width: w, textAlign: 'center', whiteSpace: 'nowrap', lineHeight: 1.25, ...show(f, s, out) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Lab: React.FC<{ x: number; y: number; s: number; out?: number; size?: number; color?: string; w?: number; weight?: number; children: React.ReactNode }> = ({
  x, y, s, out, size = 52, color = C.ink, w = 1000, weight = 800, children,
}) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x - w / 2, top: y, width: w, textAlign: 'center', whiteSpace: 'nowrap', fontSize: size, fontWeight: weight, color, lineHeight: 1.25, ...show(f, s, out) }}>
      {children}
    </div>
  );
};

/** absolute, left-anchored */
const At: React.FC<{ x: number; y: number; s: number; out?: number; children: React.ReactNode }> = ({ x, y, s, out, children }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...show(f, s, out) }}>{children}</div>;
};

const Tick: React.FC<{ size?: number; color?: string }> = ({ size = 48, color = OK }) => (
  <svg width={size} height={size} viewBox="0 0 54 54" style={{ verticalAlign: 'middle', flex: 'none' }}>
    <circle cx={27} cy={27} r={27} fill={color} />
    <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
const Cross: React.FC<{ size?: number }> = ({ size = 48 }) => (
  <svg width={size} height={size} viewBox="0 0 54 54" style={{ verticalAlign: 'middle', flex: 'none' }}>
    <circle cx={27} cy={27} r={27} fill={RED} />
    <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />
  </svg>
);

const Badge: React.FC<{ x: number; y: number; s: number; ok?: boolean; size?: number; out?: number }> = ({ x, y, s, ok, size = 56, out }) => {
  const f = useCurrentFrame();
  const p = pop(f, s);
  const o = out === undefined ? 1 : 1 - ease(f, out, 10);
  if (p <= 0 || o <= 0) return null;
  return <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, transform: `scale(${p})`, opacity: o }}>{ok ? <Tick size={size} /> : <Cross size={size} />}</div>;
};

/** a pill with text, centred on x */
const Chip: React.FC<{ x: number; y: number; w?: number; s: number; out?: number; color?: string; bg?: string; size?: number; children: React.ReactNode }> = ({
  x, y, w = 300, s, out, color = C.ink, bg = C.card, size = 52, children,
}) => {
  const f = useCurrentFrame();
  const p = ease(f, s, 10);
  const o = out === undefined ? 1 : 1 - ease(f, out, 10);
  if (p <= 0 || o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x - w / 2, top: y, width: w, boxSizing: 'border-box', textAlign: 'center', whiteSpace: 'nowrap', background: bg, border: `5px solid ${color}`, borderRadius: 24, padding: '4px 0 6px', color: C.ink, fontWeight: 900, fontSize: size, lineHeight: 1.2, opacity: p * o, transform: `scale(${0.8 + 0.2 * p})`, boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>
      {children}
    </div>
  );
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Fade: React.FC<{ s?: number; out?: number; children: React.ReactNode }> = ({ s = 0, out, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, s, 10) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return <div style={{ opacity: o, position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, pointerEvents: 'none' }}>{children}</div>;
};

// ---------- factor chips ----------
const FChip: React.FC<{ n: 2 | 5; size?: number; on?: number; at?: number; faint?: boolean }> = ({ n, size = 64, on = 1, faint }) => {
  const col = n === 2 ? TW : FV;
  return (
    <div style={{ width: size, height: size, flex: 'none', boxSizing: 'border-box', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: Math.max(48, size * 0.72), fontWeight: 900, lineHeight: 1, color: on > 0.5 ? '#fff' : col, background: on > 0.5 ? col : 'transparent', border: `5px ${on > 0.5 ? 'solid' : 'dashed'} ${col}`, opacity: faint ? 0.4 : on > 0.5 ? 1 : 0.5, transform: `scale(${0.85 + 0.15 * on})` }}>
      {n}
    </div>
  );
};

/** inline row of chips that pop in from frame s */
const ChipRow: React.FC<{ n: 2 | 5; count: number; s: number; step?: number; size?: number; faint?: boolean }> = ({ n, count, s, step = 6, size = 64, faint }) => {
  const f = useCurrentFrame();
  return (
    <span style={{ display: 'inline-flex', gap: 10, verticalAlign: 'middle' }}>
      {range(count).map((i) => (
        <FChip key={i} n={n} size={size} on={pop(f, s + i * step)} faint={faint} />
      ))}
    </span>
  );
};

/** the "need" tray: 2³ row and 5³ row; chips fill at the given frames, ticks at t2 / t5 */
const Tray: React.FC<{ x: number; y: number; scale?: number; s: number; out?: number; tw?: number[]; fv?: number[]; t2?: number; t5?: number }> = ({
  x, y, scale = 1, s, out, tw = [NEVER, NEVER, NEVER], fv = [NEVER, NEVER, NEVER], t2 = NEVER, t5 = NEVER,
}) => {
  const f = useCurrentFrame();
  const p = ease(f, s, 12);
  const o = p * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  const row = (n: 2 | 5, at: number[], tk: number, label: string) => (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12, height: 84 }}>
      <div style={{ width: 90, textAlign: 'center' }}><Tex tex={label} size={60} color={n === 2 ? TW : FV} /></div>
      {at.map((a, i) => <FChip key={i} n={n} size={68} on={pop(f, a)} />)}
      <div style={{ width: 56, transform: `scale(${pop(f, tk)})` }}>{tk < NEVER && <Tick size={52} />}</div>
    </div>
  );
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 440, boxSizing: 'border-box', padding: '10px 14px', background: C.card, border: `4px solid ${C.line}`, borderRadius: 24, boxShadow: '0 6px 20px rgba(30,40,80,0.08)', opacity: o, transformOrigin: '0 0', transform: `scale(${scale * (0.9 + 0.1 * p)})` }}>
      {row(2, tw, t2, '2^3')}
      {row(5, fv, t5, '5^3')}
    </div>
  );
};

// ---------- part cards ----------
const PartCard: React.FC<{ x: number; y: number; w: number; h: number; tex: string; color: string; size: number; s: number; dim?: boolean; glow?: boolean; out?: number }> = ({
  x, y, w, h, tex, color, size, s, dim, glow, out,
}) => {
  const f = useCurrentFrame();
  const p = ease(f, s, 12);
  const o = p * (out === undefined ? 1 : 1 - ease(f, out, 10)) * (dim ? 0.5 : 1);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: C.card, border: `${glow ? 9 : 6}px solid ${color}`, borderRadius: 26, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap', boxShadow: glow ? `0 0 0 8px ${color}33, 0 8px 24px rgba(30,40,80,0.12)` : '0 6px 18px rgba(30,40,80,0.08)', opacity: o, transform: `translateY(${(1 - p) * 16}px)` }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const HX = { L: 130, R: 540, W: 330, Y: 125, H: 100 };
/** the two part cards in the header row, same colours and positions in every scene; hl dims the other one */
const Header: React.FC<{ s?: number; hl?: 'L' | 'R'; out?: number; Ltex?: string; Rtex?: string }> = ({ s = 0, hl, out, Ltex = 'n^2-1', Rtex = 'n^2-11' }) => (
  <>
    <PartCard x={HX.L} y={HX.Y} w={HX.W} h={HX.H} tex={Ltex} color={AM} size={68} s={s} out={out} glow={hl === 'L'} dim={hl === 'R'} />
    <Lab x={500} y={HX.Y + 8} s={s} out={out} size={72} color={C.muted} weight={900} w={80}>×</Lab>
    <PartCard x={HX.R} y={HX.Y} w={HX.W} h={HX.H} tex={Rtex} color={BL} size={68} s={s} out={out} glow={hl === 'R'} dim={hl === 'L'} />
  </>
);

// ---------- number line with bracket ----------
const NLine: React.FC<{ y: number; x0: number; x1: number; xa: number; xb: number; ca: string; cb: string; s: number; out?: number; gap: string; gapS: number; la?: string; lb?: string; gapColor?: string }> = ({
  y, x0, x1, xa, xb, ca, cb, s, out, gap, gapS, la, lb, gapColor = C.ink,
}) => {
  const f = useCurrentFrame();
  const p = ease(f, s, 12);
  const o = p * (out === undefined ? 1 : 1 - ease(f, out, 10));
  const g = ease(f, gapS, 14);
  if (o <= 0) return null;
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: o }}>
        <line x1={x0} y1={y} x2={x1} y2={y} stroke={C.line} strokeWidth={10} strokeLinecap="round" />
        <circle cx={xa} cy={y} r={24} fill={ca} />
        <circle cx={xb} cy={y} r={24} fill={cb} />
        <path d={`M ${xa} ${y - 44} v -26 H ${xb} v 26`} stroke={gapColor} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={g} />
      </svg>
      <div style={{ position: 'absolute', left: (xa + xb) / 2 - 300, top: y - 150, width: 600, textAlign: 'center', fontSize: 60, fontWeight: 900, color: gapColor, whiteSpace: 'nowrap', opacity: g * o }}>{gap}</div>
      {la && <div style={{ position: 'absolute', left: xa - 200, top: y + 40, width: 400, textAlign: 'center', whiteSpace: 'nowrap', opacity: o }}><Tex tex={la} size={64} /></div>}
      {lb && <div style={{ position: 'absolute', left: xb - 200, top: y + 40, width: 400, textAlign: 'center', whiteSpace: 'nowrap', opacity: o }}><Tex tex={lb} size={64} /></div>}
    </>
  );
};

// ---------- rule box (kept through the cases) ----------
const RuleBox: React.FC<{ s: number; out?: number }> = ({ s, out }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 130, top: 752, width: 1660, height: 84, boxSizing: 'border-box', background: C.card, border: `4px solid ${FV}`, borderRadius: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16, whiteSpace: 'nowrap', fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', ...show(f, s, out) }}>
      <span>one part: exactly one</span>
      <FChip n={5} size={56} />
      <span style={{ color: C.muted }}>·</span>
      <span>other part: a multiple of 25</span>
      <FChip n={5} size={56} />
      <FChip n={5} size={56} />
    </div>
  );
};

// ---------- the question card ----------
const HL: React.FC<{ p: number; children: React.ReactNode }> = ({ p, children }) => (
  <span style={{ background: `rgba(12,194,129,${0.22 * p})`, borderRadius: 12, padding: '0 8px', margin: '0 -8px', whiteSpace: 'nowrap' }}>{children}</span>
);
const QText: React.FC<{ size: number; v?: boolean; hl1?: [number, number]; hl2?: [number, number] }> = ({ size, v, hl1, hl2 }) => {
  const f = useCurrentFrame();
  const h = (r?: [number, number]) => (r ? ease(f, r[0], 8) * (1 - ease(f, r[1], 8)) : 0);
  const max = v ? 300 : 500;
  const prod = v ? '(\\textcolor{#f59f0a}{n^2-4})(\\textcolor{#3c83f6}{n^2-14})' : `(\\textcolor{#f59f0a}{n^2-1})(\\textcolor{#3c83f6}{n^2-11})`;
  return (
    <>
      For how many whole numbers <Tex tex="n" size={size} /> with{' '}
      <HL p={h(hl1)}><Tex tex={`1 \\le n \\le ${max}`} size={size} /></HL> is{' '}
      <HL p={h(hl2)}><Tex tex={prod} size={size} /></HL> divisible by <Tex tex="1000" size={size} />?
    </>
  );
};
const QCard: React.FC<{ x: number; y: number; w: number; size: number; s: number; v?: boolean; hl1?: [number, number]; hl2?: [number, number] }> = ({ x, y, w, size, s, v, hl1, hl2 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', padding: '30px 40px', background: C.card, borderRadius: 28, fontSize: size, fontWeight: 800, lineHeight: 1.55, boxShadow: '0 8px 30px rgba(30,40,80,0.08)', ...show(f, s) }}>
      <QText size={size} v={v} hl1={hl1} hl2={hl2} />
    </div>
  );
};
const CHOICES = ['20', '40', '60', '80', '100'];
const ChoiceRow: React.FC<{ x: number; y: number; w: number; size: number; start?: (i: number) => number; gap?: number }> = ({ x, y, w, size, start, gap = 26 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', justifyContent: 'center', gap }}>
      {CHOICES.map((c, i) => {
        const p = start ? ease(f, start(i), 10) : 1;
        return (
          <div key={c} style={{ opacity: p, transform: `translateY(${(1 - p) * 20}px)`, background: C.card, borderRadius: 22, padding: '10px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: C.muted, fontSize: size * 0.62, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

// ---------- residue strip 1..50 ----------
type StripOpts = { outline?: Record<number, number>; slash?: Record<number, number>; win?: Record<number, number>; outlineOut?: number };
const SX0 = 160;
const SP = 64;
const Strip: React.FC<{ y: number; s: number; out?: number } & StripOpts> = ({ y, s, out, outline = {}, slash = {}, win = {}, outlineOut }) => {
  const f = useCurrentFrame();
  const o = ease(f, s, 12) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: o }}>
      {range(50).map((i) => {
        const v = i + 1;
        const col = i % 25;
        const row = Math.floor(i / 25);
        const odd = v % 2 === 1;
        const po = outline[v] !== undefined ? ease(f, outline[v], 8) * (outlineOut === undefined ? 1 : 1 - ease(f, outlineOut, 8)) : 0;
        const pw = win[v] !== undefined ? ease(f, win[v], 10) : 0;
        const ps = slash[v] !== undefined ? ease(f, slash[v], 10) : 0;
        const x = SX0 + col * SP;
        const yy = y + row * 100;
        const bd = pw > 0.5 ? OK : po > 0.5 ? '#444' : C.line;
        return (
          <div key={v}>
            <div style={{ position: 'absolute', left: x, top: yy, width: 62, height: 84, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: 12, fontSize: 48, fontWeight: 900, letterSpacing: -1, background: pw > 0.5 ? OK : odd ? C.card : '#e8ebf2', color: pw > 0.5 ? '#fff' : odd ? C.ink : C.muted, border: `${po > 0.5 || pw > 0.5 ? 5 : 2}px solid ${bd}`, transform: `scale(${1 + 0.12 * pw * (1 - pw) * 4})` }}>
              {v}
            </div>
            {ps > 0 && (
              <svg width={62} height={84} style={{ position: 'absolute', left: x, top: yy }}>
                <line x1={6} y1={78} x2={6 + 50 * ps} y2={78 - 72 * ps} stroke={RED} strokeWidth={8} strokeLinecap="round" />
              </svg>
            )}
          </div>
        );
      })}
    </div>
  );
};

// ================= scenes =================

// ---------- intro ----------
const Friend: React.FC<{ x: number; color: string; s: number }> = ({ x, color, s }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: 250, width: 500, height: 150, ...show(f, s) }}>
      <svg width={500} height={150}>
        <circle cx={250} cy={72} r={62} fill={color} opacity={0.22} stroke={color} strokeWidth={6} />
        <circle cx={228} cy={62} r={7} fill={C.ink} />
        <circle cx={272} cy={62} r={7} fill={C.ink} />
        <path d="M 222 90 Q 250 114 278 90" stroke={C.ink} strokeWidth={6} fill="none" strokeLinecap="round" />
      </svg>
    </div>
  );
};
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, u = 0) => at(scene, i, u);
  const pulse = 1 + 0.07 * Math.sin(f / 5);
  const cardBox = (x: number, color: string) => (
    <div style={{ position: 'absolute', left: x, top: 230, width: 500, height: 400, boxSizing: 'border-box', background: C.card, border: `6px solid ${color}`, borderRadius: 32, boxShadow: '0 10px 30px rgba(30,40,80,0.1)', opacity: ease(f, 0, 12) }} />
  );
  const sq = ease(f, l(0, 0.2), 10) * (1 - ease(f, l(0, 0.5), 10));
  const res = ease(f, l(0, 0.55), 12);
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, 5, 10) }}>
        <path d="M 930 200 L 700 290" stroke={C.muted} strokeWidth={6} fill="none" strokeLinecap="round" />
        <path d="M 990 200 L 1220 290" stroke={C.muted} strokeWidth={6} fill="none" strokeLinecap="round" />
      </svg>
      {cardBox(210, AM)}
      {cardBox(1210, BL)}
      <Friend x={210} color={AM} s={0} />
      <Friend x={1210} color={BL} s={0} />
      <div style={{ position: 'absolute', left: 960 - 70, top: 120, width: 140, height: 100, borderRadius: 50, background: C.card, border: `6px solid ${C.ink}`, display: 'flex', alignItems: 'center', justifyContent: 'center', ...show(f, 2) }}>
        <Tex tex="n" size={80} />
      </div>
      <T x={460} y={440} s={l(0, 0.2)} out={l(0, 0.5)} size={120} tex="n^2" w={500} />
      <T x={1460} y={440} s={l(0, 0.2)} out={l(0, 0.5)} size={120} tex="n^2" w={500} />
      <div style={{ position: 'absolute', left: 210, top: 430, width: 500, textAlign: 'center', opacity: res, transform: `scale(${0.8 + 0.2 * res})`, whiteSpace: 'nowrap' }}><Tex tex={TL} size={100} /></div>
      <div style={{ position: 'absolute', left: 1210, top: 430, width: 500, textAlign: 'center', opacity: res, transform: `scale(${0.8 + 0.2 * res})`, whiteSpace: 'nowrap' }}><Tex tex={TR} size={100} /></div>
      <div style={{ display: 'none' }}>{sq}</div>
      <Lab x={960} y={380} s={l(1, 0.0)} size={190} weight={900} color={C.ink} w={200}>×</Lab>
      <Fade s={l(1, 0.4)}>
        <div style={{ position: 'absolute', left: 0, top: 680, width: 1920, textAlign: 'center', whiteSpace: 'nowrap', fontSize: 150, fontWeight: 900, color: FV, transform: `scale(${pulse})`, lineHeight: 1.1 }}>
          …000?
        </div>
      </Fade>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => (
  <>
    <QCard x={150} y={130} w={1620} size={64} s={at(scene, 0, 0.05)} hl1={[at(scene, 0, 0.3), at(scene, 1, 0)]} hl2={[at(scene, 1, 0.3), at(scene, 2, 0)]} />
    <ChoiceRow x={160} y={560} w={1600} size={80} start={(i) => at(scene, 2, 0.1 + i * 0.17)} />
  </>
);

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, u = 0) => at(scene, i, u);
  const m = ease(f, l(0, 0.4), 14);
  return (
    <>
      <div style={{ position: 'absolute', left: 0, top: 150, width: 1920, textAlign: 'center', whiteSpace: 'nowrap', fontSize: 76, fontWeight: 900, ...show(f, l(0, 0.05)) }}>
        divisible by <span style={{ background: `rgba(12,194,129,${0.22 * m})`, borderRadius: 14, padding: '0 12px' }}>1000</span>
        <span style={{ color: C.muted, margin: '0 28px' }}>⇔</span>
        ends in <span style={{ background: `rgba(12,194,129,${0.22 * m})`, borderRadius: 14, padding: '0 12px' }}>…000</span>
      </div>
      <T x={960} y={310} s={l(1, 0.08)} size={96} tex={'1000 = 8 \\times 125 = \\textcolor{#7b61ff}{2^3} \\times \\textcolor{#0cc281}{5^3}'} />
      <Lab x={960} y={425} s={l(1, 0.45)} size={52} color={C.muted} w={800}>we need</Lab>
      <Tray x={586} y={490} scale={1.7} s={l(1, 0.5)} />
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={80} y={150} w={980} size={54} s={0} />
    <ChoiceRow x={80} y={600} w={980} size={60} gap={14} />
    <Countdown scene={scene} seconds={5} x={1430} y={480} tick={TICK} />
  </>
);

// ---------- sol1-twos ----------
const Twos: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, u = 0) => at(scene, i, u);
  const tw = [l(3, 0.25), l(3, 0.42), l(3, 0.59)];
  return (
    <>
      <Header s={0} />
      <Tray x={1420} y={115} s={0} tw={tw} t2={l(3, 0.75)} />
      {/* L0: n = 4 */}
      <T x={290} y={270} s={l(0, 0.25)} out={l(1, 0)} size={64} w={400} tex="16-1=15" />
      <T x={800} y={270} s={l(0, 0.4)} out={l(1, 0)} size={64} w={500} tex="16-11=5" />
      <Chip x={560} y={370} w={640} s={l(0, 0.55)} out={l(1, 0)} color={RED} size={52}>n = 4: both odd · no 2s</Chip>
      <T x={620} y={520} s={l(0, 0.7)} out={l(1, 0)} size={64} w={1100} tex={'n \\text{ even} \\Rightarrow n^2 \\text{ even} \\Rightarrow \\text{both parts odd}'} />
      {/* L1 */}
      <Chip x={1150} y={125} w={380} s={l(1, 0.0)} color={TW} size={52}>n is odd</Chip>
      <T x={620} y={290} s={l(1, 0.35)} size={84} w={1200} tex={`${TL} = (n-1)(n+1)`} />
      {/* L2 */}
      <T x={640} y={430} s={l(2, 0.1)} size={68} w={1200} tex={'n = 5:\\ \\ (n-1)(n+1) = 4 \\times 6'} />
      <At x={170} y={560} s={l(2, 0.3)}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <Tex tex="4 = 2 \cdot 2" size={64} /> <ChipRow n={2} count={2} s={l(2, 0.35)} />
        </div>
      </At>
      <At x={820} y={560} s={l(2, 0.5)}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <Tex tex="6 = 2 \cdot 3" size={64} /> <ChipRow n={2} count={1} s={l(2, 0.55)} />
        </div>
      </At>
      <Chip x={420} y={680} w={560} s={l(2, 0.7)} color={TW} size={52}>4 is a multiple of 4</Chip>
      {/* L3 */}
      <Chip x={1560} y={470} w={560} s={l(3, 0.8)} color={OK} size={64}>odd n ⇒ 2³ ✓</Chip>
      <div style={{ display: 'none' }}>{f}</div>
    </>
  );
};

// ---------- sol1-fives ----------
const Fives: SceneComponent = ({ scene }) => {
  const l = (i: number, u = 0) => at(scene, i, u);
  const A = [0, 0, 0];
  const fv = [l(3, 0.5), l(3, 0.68), l(3, 0.82)];
  return (
    <>
      <Header s={0} />
      <Tray x={1420} y={115} s={0} tw={A} t2={0} fv={fv} />
      <NLine y={520} x0={150} x1={1200} xa={360} xb={880} ca={BL} cb={AM} s={l(0, 0.3)} gap="10 apart" gapS={l(0, 0.55)} la={TR} lb={TL} />
      <Lab x={620} y={285} s={l(0, 0.05)} size={52} color={C.muted} w={700}>always, whatever n is</Lab>
      {/* L1: n = 9 */}
      <Chip x={1090} y={395} w={260} s={l(1, 0.1)} out={l(3, 0)} color={C.ink} size={52}>n = 9</Chip>
      <T x={360} y={650} s={l(1, 0.4)} out={l(3, 0)} size={76} w={300} tex={'\\textcolor{#3c83f6}{70}'} />
      <T x={880} y={650} s={l(1, 0.5)} out={l(3, 0)} size={76} w={300} tex={'\\textcolor{#f59f0a}{80}'} />
      <At x={332} y={745} s={l(1, 0.65)} out={l(3, 0)}><ChipRow n={5} count={1} s={l(1, 0.7)} size={60} /></At>
      <At x={852} y={745} s={l(1, 0.75)} out={l(3, 0)}><ChipRow n={5} count={1} s={l(1, 0.8)} size={60} /></At>
      {/* L2 */}
      <Lab x={1590} y={380} s={l(2, 0.15)} out={l(3, 0)} size={52} w={560}>both multiples of 25?</Lab>
      <Badge x={1780} y={470} s={l(2, 0.4)} out={l(3, 0)} ok={false} size={72} />
      <At x={1290} y={520} s={l(2, 0.45)} out={l(3, 0)}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}><Tex tex="25 = 5 \cdot 5" size={56} /> <ChipRow n={5} count={2} s={l(2, 0.5)} size={52} /></div>
      </At>
      <At x={1290} y={620} s={l(2, 0.65)} out={l(3, 0)}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}><Tex tex="35 = 5 \cdot 7" size={56} /> <ChipRow n={5} count={1} s={l(2, 0.7)} size={52} /></div>
      </At>
      {/* L3 */}
      <RuleBox s={l(3, 0.25)} />
    </>
  );
};

// ---------- sol1-case1 ----------
const Case1: SceneComponent = ({ scene }) => {
  const l = (i: number, u = 0) => at(scene, i, u);
  return (
    <>
      <Header s={0} hl="L" />
      <Tray x={1420} y={115} s={0} tw={[0, 0, 0]} t2={0} fv={[0, 0, 0]} />
      <T x={600} y={265} s={l(0, 0.3)} size={84} w={1100} tex={`${TL} = (n-1)(n+1)`} />
      <NLine y={520} x0={150} x1={1000} xa={330} xb={620} ca={AM} cb={AM} s={l(1, 0.05)} gap="2 apart" gapS={l(1, 0.15)} la="n-1" lb="n+1" />
      <Lab x={500} y={665} s={l(1, 0.5)} size={52} w={900}>25 divides one of them</Lab>
      <Lab x={1450} y={400} s={l(2, 0.45)} size={52} w={780} color={C.muted}>remainder when ÷ 25</Lab>
      <T x={1450} y={470} s={l(2, 0.5)} size={92} w={780} tex={'\\textcolor{#f59f0a}{1} \\ \\text{or}\\ \\textcolor{#f59f0a}{24}'} />
      <Lab x={1450} y={620} s={l(2, 0.75)} size={48} w={780} color={C.muted}>n = 1, 24, 26, 49 …</Lab>
      <RuleBox s={0} />
    </>
  );
};

// ---------- sol1-case2 ----------
const Case2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, u = 0) => at(scene, i, u);
  const ahaItems: [number, React.ReactNode][] = [
    [0.0, <Tex key="a" tex="11" size={120} />],
    [0.15, <Tex key="b" tex="+" size={120} />],
    [0.3, <Tex key="c" tex="25" size={120} />],
    [0.5, <Tex key="d" tex="=" size={120} />],
    [0.62, <Tex key="e" tex="36" size={140} color={OK} />],
    [0.82, <Tex key="g" tex="=" size={120} />],
    [0.88, <Tex key="h" tex={'\\textcolor{#21c45d}{6^2}'} size={120} />],
  ];
  return (
    <>
      <Header s={0} hl="R" />
      <Tray x={1420} y={115} s={0} tw={[0, 0, 0]} t2={0} fv={[0, 0, 0]} />
      <T x={620} y={265} s={l(0, 0.3)} out={l(3, 0)} size={72} w={1100} tex={`${TR} \\text{ is a multiple of } 25`} />
      {/* L1: the aha */}
      <div style={{ position: 'absolute', left: 0, top: 410, width: 1920, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 40, whiteSpace: 'nowrap', opacity: 1 - ease(f, l(2, 0), 10) }}>
        {ahaItems.map(([u, node], k) => {
          const q = k === 4 ? pop(f, l(1, u)) : ease(f, l(1, u), 10);
          return <div key={k} style={{ opacity: Math.min(1, q), transform: `scale(${k === 4 ? 0.6 + 0.5 * q : 0.85 + 0.15 * q})` }}>{node}</div>;
        })}
      </div>
      {/* L2 */}
      <NLine y={520} x0={150} x1={1150} xa={330} xb={850} ca={C.muted} cb={BL} s={l(2, 0.05)} out={l(3, 0)} gap="25 apart" gapS={l(2, 0.2)} la="n^2-36" lb={TR} />
      <Lab x={640} y={650} s={l(2, 0.6)} out={l(3, 0)} size={60} w={900} color={OK}>pass or fail together</Lab>
      {/* L3 */}
      <T x={620} y={265} s={l(3, 0.05)} size={84} w={1100} tex={'n^2-36 = (n-6)(n+6)'} />
      <NLine y={535} x0={150} x1={1000} xa={290} xb={660} ca={C.muted} cb={C.muted} s={l(3, 0.2)} gap="12 apart" gapS={l(3, 0.3)} la="n-6" lb="n+6" />
      <Lab x={475} y={675} s={l(3, 0.6)} size={52} w={900}>only one holds a 5</Lab>
      {/* L4 */}
      <Lab x={1450} y={400} s={l(4, 0.3)} size={52} w={780} color={C.muted}>remainder when ÷ 25</Lab>
      <T x={1450} y={470} s={l(4, 0.35)} size={92} w={780} tex={'\\textcolor{#3c83f6}{6} \\ \\text{or}\\ \\textcolor{#3c83f6}{19}'} />
      <Lab x={1450} y={620} s={l(4, 0.65)} size={48} w={780} color={C.muted}>19 = 25 − 6</Lab>
      <RuleBox s={0} />
    </>
  );
};

// ---------- sol1-count ----------
const Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, u = 0) => at(scene, i, u);
  const mk = (arr: number[], base: number, step: number) => Object.fromEntries(arr.map((v, i) => [v, base + i * step]));
  const outline = mk([1, 6, 19, 24, 26, 31, 44, 49], l(0, 0.35), 6);
  const slash = mk([6, 24, 26, 44], l(1, 0.5), 8);
  const win = mk([1, 19, 31, 49], l(2, 0.25), 9);
  const tw = [l(4, 0.35), l(4, 0.45), l(4, 0.55)];
  const fv = [l(4, 0.6), l(4, 0.68), l(4, 0.76)];
  return (
    <>
      <Header s={0} />
      <Tray x={1420} y={115} s={0} tw={tw} fv={fv} t2={l(4, 0.82)} t5={l(4, 0.9)} />
      <Strip y={330} s={l(0, 0.1)} outline={outline} slash={slash} win={win} outlineOut={l(2, 0.1)} />
      <Lab x={960} y={535} s={l(0, 0.6)} out={l(1, 0.3)} size={52} w={1500} color={C.muted}>remainders 1, 6, 19, 24 · and again 26, 31, 44, 49</Lab>
      <Lab x={960} y={535} s={l(1, 0.4)} out={l(2, 0.2)} size={52} w={1400} color={RED}>each remainder: once odd, once even</Lab>
      <Lab x={620} y={535} s={l(2, 0.55)} size={64} w={1100} color={OK} weight={900}>4 in every 50</Lab>
      {/* L3 */}
      <Chip x={1150} y={140} w={330} s={l(3, 0.0)} out={l(4, 0.75)} color={C.ink} size={56}>n = 19</Chip>
      <T x={330} y={640} s={l(3, 0.15)} out={l(4, 0)} size={64} w={500} tex="19^2 = 361" />
      <T x={860} y={640} s={l(3, 0.45)} out={l(4, 0)} size={64} w={600} tex={'\\textcolor{#f59f0a}{361-1 = 360}'} />
      <T x={1450} y={640} s={l(3, 0.7)} out={l(4, 0)} size={64} w={600} tex={'\\textcolor{#3c83f6}{361-11 = 350}'} />
      {/* L4 */}
      <T x={470} y={625} s={l(4, 0.0)} out={l(5, 0)} size={64} w={900} tex={'\\textcolor{#f59f0a}{360} = 2^3 \\cdot 3^2 \\cdot 5'} />
      <At x={190} y={725} s={l(4, 0.1)} out={l(5, 0)}><div style={{ display: 'flex', gap: 24 }}><ChipRow n={2} count={3} s={l(4, 0.15)} size={60} /><ChipRow n={5} count={1} s={l(4, 0.3)} size={60} /></div></At>
      <T x={1360} y={625} s={l(4, 0.15)} out={l(5, 0)} size={64} w={900} tex={'\\textcolor{#3c83f6}{350} = 2 \\cdot 5^2 \\cdot 7'} />
      <At x={1140} y={725} s={l(4, 0.25)} out={l(5, 0)}><div style={{ display: 'flex', gap: 24 }}><ChipRow n={2} count={1} s={l(4, 0.3)} size={60} /><ChipRow n={5} count={2} s={l(4, 0.4)} size={60} /></div></At>
      <Chip x={1150} y={140} w={330} s={l(4, 0.78)} color={OK} size={56}>It works!</Chip>
      {/* L5 */}
      <T x={620} y={625} s={l(5, 0.1)} size={84} w={1100} tex={'500 = 10 \\times 50'} />
      <T x={620} y={730} s={l(5, 0.45)} size={84} w={1100} tex={'10 \\times 4 = 40'} />
      <B40 s={l(5, 0.93)} />
      <div style={{ display: 'none' }}>{f}</div>
    </>
  );
};
const B40: React.FC<{ s: number }> = ({ s }) => {
  const f = useCurrentFrame();
  const p = pop(f, s);
  return (
    <>
      <Chime start={s} />
      {p > 0 && (
        <div style={{ position: 'absolute', left: 1330, top: 620, width: 440, height: 170, borderRadius: 40, background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 110, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 16px 40px rgba(33,196,93,0.35)', transform: `scale(${p})` }}>
          B · 40
        </div>
      )}
    </>
  );
};

// ---------- sol2-ten-k ----------
const TenK: SceneComponent = ({ scene }) => {
  const l = (i: number, u = 0) => at(scene, i, u);
  const last = [
    ['1^2 = 1', true],
    ['3^2 = 9', false],
    ['5^2 = 25', false],
    ['7^2 = 49', false],
    ['9^2 = 81', true],
  ] as const;
  return (
    <>
      <Header s={0} />
      <Chip x={1200} y={135} w={420} s={l(0, 0.3)} out={l(1, 0)} color={TW} size={52}>n is odd</Chip>
      <Chip x={1200} y={235} w={420} s={l(0, 0.55)} out={l(1, 0)} color={FV} size={52}>need more 5s</Chip>
      <T x={960} y={285} s={l(1, 0.05)} out={l(2, 0)} size={64} w={1700} tex={'n^2-1 \\text{ ends in } 0 \\;\\Rightarrow\\; n^2 \\text{ ends in } 1'} />
      {last.map(([t, ok], i) => (
        <div key={t}>
          <Chip x={330 + i * 315} y={450} w={290} s={l(1, 0.3 + i * 0.1)} out={l(2, 0)} color={ok ? OK : C.line} size={52}>
            <Tex tex={t} size={56} color={ok ? OK : C.muted} />
          </Chip>
          <Badge x={330 + i * 315 + 120} y={460} s={l(1, 0.35 + i * 0.1)} out={l(2, 0)} ok={ok} size={44} />
        </div>
      ))}
      <Lab x={960} y={580} s={l(1, 0.85)} out={l(2, 0)} size={60} w={1400} color={OK}>n ends in 1 or 9</Lab>
      {/* L2 */}
      <T x={960} y={250} s={l(2, 0.1)} size={76} w={1700} tex={`${TL} = 10k`} />
      <T x={960} y={370} s={l(2, 0.4)} size={76} w={1700} tex={`${TR} = (n^2-1) - 10`} />
      <T x={960} y={490} s={l(2, 0.65)} size={76} w={1700} tex={'\\phantom{n^2-11 }= 10k - 10 = 10(k-1)'} />
      {/* L3 */}
      <T x={960} y={625} s={l(3, 0.1)} size={58} w={1800} tex={`(${TL})(${TR}) = 10k \\cdot 10(k-1) = 100\\,k(k-1)`} />
      {/* L4 */}
      <T x={960} y={740} s={l(4, 0.15)} size={64} w={1700} tex={'k \\text{ and } k-1 \\text{ are neighbours: one is even}'} />
    </>
  );
};

// ---------- sol2-digit ----------
const Digit: SceneComponent = ({ scene }) => {
  const l = (i: number, u = 0) => at(scene, i, u);
  return (
    <>
      <Header s={0} />
      <T x={960} y={260} s={l(0, 0.1)} out={l(2, 0)} size={64} w={1700} tex={'k \\text{ or } k-1 \\text{ is a multiple of } 5'} />
      <At x={500} y={370} s={l(0, 0.5)} out={l(2, 0)}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 18, fontSize: 56, fontWeight: 800 }}>
          <span>so k ends in</span>
          {['0', '1', '5', '6'].map((d) => (
            <span key={d} style={{ border: `5px solid ${OK}`, borderRadius: 18, padding: '0 22px', fontWeight: 900, background: 'rgba(33,196,93,0.1)' }}>{d}</span>
          ))}
        </div>
      </At>
      <T x={560} y={540} s={l(1, 0.05)} out={l(2, 0)} size={76} w={900} tex={'19^2 = 3\\textcolor{#7b61ff}{\\boxed{6}}1'} />
      <T x={1330} y={540} s={l(1, 0.3)} out={l(2, 0)} size={76} w={800} tex={'k = 3\\textcolor{#7b61ff}{\\boxed{6}}'} />
      <Fade s={l(1, 0.5)} out={l(2, 0)}>
        <svg width={1920} height={1080}>
          <path d="M 1500 520 C 1400 440, 800 440, 640 520" stroke={TW} strokeWidth={8} fill="none" strokeLinecap="round" />
          <path d="M 612 480 L 640 526 L 676 486" stroke={TW} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </Fade>
      <Lab x={960} y={680} s={l(1, 0.6)} out={l(2, 0)} size={52} w={1500}>361 − 1 = 360 = 10 × 36</Lab>
      {/* L2 */}
      <T x={960} y={290} s={l(2, 0.1)} size={84} w={1700} tex={'(n+50)^2 = n^2 + \\underbrace{100n + 2500}_{\\text{ends in } 00}'} />
      {/* L3 */}
      <T x={560} y={600} s={l(3, 0.15)} size={72} w={900} tex={'19^2 = 3\\textcolor{#0cc281}{61}'} />
      <T x={1330} y={600} s={l(3, 0.3)} size={72} w={900} tex={'69^2 = 47\\textcolor{#0cc281}{61}'} />
      <Lab x={960} y={730} s={l(3, 0.55)} size={60} w={1500} color={OK} weight={900}>last two digits repeat every 50</Lab>
    </>
  );
};

// ---------- sol2-table ----------
const NS = [1, 9, 11, 19, 21, 29, 31, 39, 41, 49];
const SQ = ['01', '81', '21', '61', '41', '41', '61', '21', '81', '01'];
const TENS = SQ.map((s) => s[0]);
const PASS = new Set(['0', '1', '5', '6']);
const TX0 = 360;
const TCW = 146;
const Table: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, u = 0) => at(scene, i, u);
  const cell = (r: number, i: number, v: React.ReactNode, s: number, bg = C.card, color = C.ink, border = C.line) => {
    const p = ease(f, s, 8);
    return (
      <div key={`${r}-${i}`} style={{ position: 'absolute', left: TX0 + TCW * i + 3, top: 240 + 125 * r, width: TCW - 6, height: 100, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: 18, background: bg, color, border: `4px solid ${border}`, fontSize: 56, fontWeight: 900, opacity: p, transform: `scale(${0.8 + 0.2 * p})` }}>
        {v}
      </div>
    );
  };
  const rowLab = (r: number, tex: string, s: number) => (
    <div style={{ position: 'absolute', left: 20, top: 240 + 125 * r, width: TX0 - 40, height: 100, display: 'flex', alignItems: 'center', justifyContent: 'flex-end', fontSize: 48, fontWeight: 900, ...show(f, s) }}>
      {tex.startsWith('$') ? <Tex tex={tex.slice(1)} size={60} /> : tex}
    </div>
  );
  return (
    <>
      <Lab x={960} y={125} s={l(0, 0.02)} size={52} w={1700}>odd n ending in 1 or 9, up to 49</Lab>
      {rowLab(0, '$n', l(0, 0.05))}
      {rowLab(1, '$n^2 \\text{ ends}', l(0, 0.1))}
      {rowLab(2, 'tens digit', l(1, 0.05))}
      {NS.map((n, i) => cell(0, i, n, l(0, 0.1 + i * 0.03)))}
      {SQ.map((q, i) => cell(1, i, q, l(0, 0.45 + i * 0.045)))}
      {TENS.map((t, i) => {
        const pass = PASS.has(t);
        const g = ease(f, l(1, 0.6), 10);
        return cell(2, i, t, l(1, 0.05 + i * 0.03), pass && g > 0.5 ? OK : C.card, pass && g > 0.5 ? '#fff' : g > 0.5 ? C.muted : C.ink, pass && g > 0.5 ? OK : C.line);
      })}
      <Fade s={l(1, 0.35)} out={l(3, 0)}>
        <div style={{ position: 'absolute', left: 0, top: 650, width: 1920, textAlign: 'center', fontSize: 52, fontWeight: 800 }}>
          pass if the tens digit is 0, 1, 5 or 6
        </div>
      </Fade>
      <Lab x={960} y={740} s={l(2, 0.15)} out={l(3, 0)} size={64} w={1700} weight={900} color={OK}>4 per 50, so 10 × 4 = 40 ✓</Lab>
      <Lab x={960} y={740} s={l(3, 0.45)} size={56} w={1700} weight={800}>power of 10 divisor ⇒ look at the last digits</Lab>
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ s: number; out?: number; title: string; children?: React.ReactNode }> = ({ s, out, title, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, s, 12) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: 160, top: 120, width: 1600, height: 700, boxSizing: 'border-box', background: C.card, border: `6px solid ${RED}`, borderRadius: 32, boxShadow: '0 10px 34px rgba(239,67,67,0.14)', opacity: o }}>
      <div style={{ position: 'absolute', left: 36, top: 24, background: RED, color: '#fff', borderRadius: 999, padding: '6px 34px', fontSize: 64, fontWeight: 900 }}>{title}</div>
      {children}
    </div>
  );
};
const NumCell: React.FC<{ x: number; y: number; v: string; s: number; out?: number; color: string; dashed?: boolean; w?: number }> = ({ x, y, v, s, out, color, dashed, w = 150 }) => {
  const f = useCurrentFrame();
  const p = ease(f, s, 8);
  const o = p * (out === undefined ? 1 : 1 - ease(f, out, 8));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: 90, boxSizing: 'border-box', borderRadius: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, border: `5px ${dashed ? 'dashed' : 'solid'} ${color}`, background: dashed ? 'transparent' : C.card, color: dashed ? C.muted : C.ink, opacity: o, transform: `scale(${0.8 + 0.2 * p})` }}>
      {v}
    </div>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const l = (i: number, u = 0) => at(scene, i, u);
  const aX = [430, 650, 870, 1090];
  return (
    <>
      {/* A */}
      <TrapCard s={l(0, 0.02)} out={l(1, 0)} title="A   20" />
      <T x={960} y={235} s={l(0, 0.15)} out={l(1, 0)} size={64} w={1500} tex={`\\text{only } ${TL} \\text{ checked: odd } n \\text{ in case one}`} />
      {[['1', false], ['19', true], ['31', true], ['49', false]].map(([v, miss], i) => (
        <NumCell key={String(v)} x={aX[i] + 120} y={360} v={String(v)} s={l(0, miss ? 0.5 : 0.3)} out={l(1, 0)} color={miss ? C.muted : OK} dashed={!!miss} />
      ))}
      <Lab x={1105} y={460} s={l(0, 0.65)} out={l(1, 0)} size={48} color={RED} w={500}>missing</Lab>
      <T x={960} y={580} s={l(0, 0.7)} out={l(1, 0)} size={88} w={1500} tex={'2 \\times 10 = 20'} />
      {/* C */}
      <TrapCard s={l(1, 0.02)} out={l(3, 0)} title="C   60" />
      <Lab x={540} y={265} s={l(1, 0.2)} out={l(3, 0)} size={48} w={700} color={AM} weight={900}>{'case one, any n:'}</Lab>
      {['1', '24', '26', '49'].map((v, i) => (
        <NumCell key={v} x={900 + i * 160} y={250} v={v} s={l(1, 0.25 + i * 0.07)} out={l(3, 0)} color={AM} w={140} />
      ))}
      <T x={1650} y={260} s={l(1, 0.55)} out={l(3, 0)} size={64} w={300} tex="= 40" />
      <Lab x={540} y={375} s={l(1, 0.5)} out={l(3, 0)} size={48} w={700} color={BL} weight={900}>{'case two, odd n only:'}</Lab>
      {['19', '31'].map((v, i) => (
        <NumCell key={v} x={900 + i * 160} y={360} v={v} s={l(1, 0.6 + i * 0.07)} out={l(3, 0)} color={BL} w={140} />
      ))}
      <T x={1340} y={370} s={l(1, 0.75)} out={l(3, 0)} size={64} w={300} tex="= 20" />
      <T x={960} y={470} s={l(1, 0.85)} out={l(3, 0)} size={88} w={1500} tex={'40 + 20 = 60'} />
      <T x={900} y={610} s={l(2, 0.1)} out={l(3, 0)} size={72} w={1300} tex={'n = 24:\\ \\textcolor{#f59f0a}{575} \\times \\textcolor{#3c83f6}{565}'} />
      <Chip x={900} y={710} w={640} s={l(2, 0.5)} out={l(3, 0)} color={RED} size={52}>both odd · no 2s</Chip>
      <Badge x={1260} y={745} s={l(2, 0.65)} out={l(3, 0)} ok={false} size={60} />
      {/* D */}
      <TrapCard s={l(3, 0.02)} out={l(4, 0)} title="D   80" />
      <Lab x={960} y={240} s={l(3, 0.2)} out={l(4, 0)} size={52} w={1500}>forget the odd rule: 4 remainders in every 25</Lab>
      {[['1', AM], ['6', BL], ['19', BL], ['24', AM]].map(([v, c], i) => (
        <NumCell key={v} x={500 + i * 220} y={350} v={v} s={l(3, 0.35 + i * 0.07)} out={l(4, 0)} color={c} w={170} />
      ))}
      <T x={960} y={500} s={l(3, 0.7)} out={l(4, 0)} size={88} w={1500} tex={'4 \\times 20 = 80'} />
      {/* E */}
      <TrapCard s={l(4, 0.02)} title="E   100" />
      <Lab x={960} y={215} s={l(4, 0.15)} size={52} w={1500}>odd n ending in 1 or 9</Lab>
      {['1', '9', '11', '19', '21', '29'].map((v, i) => (
        <NumCell key={v} x={440 + i * 170} y={285} v={v} s={l(4, 0.25 + i * 0.05)} color={OK} w={150} />
      ))}
      <T x={960} y={390} s={l(4, 0.6)} size={80} w={1500} tex={'2 \\text{ in every } 10 \\;\\Rightarrow\\; 2 \\times 50 = 100'} />
      <T x={800} y={520} s={l(5, 0.1)} size={72} w={1200} tex={'n = 9:\\ \\textcolor{#f59f0a}{80} \\times \\textcolor{#3c83f6}{70} = 5600'} />
      <T x={800} y={620} s={l(5, 0.4)} size={64} w={1200} tex={'5600 = 2^5 \\cdot 5^2 \\cdot 7'} />
      <At x={1130} y={632} s={l(5, 0.5)}><ChipRow n={5} count={2} s={l(5, 0.55)} size={60} /></At>
      <Chip x={800} y={715} w={760} s={l(5, 0.7)} color={RED} size={48}>only two 5s, not three</Chip>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => <QCard x={190} y={190} w={1540} size={64} s={at(scene, 0, 0.05)} v />;
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <QCard x={80} y={200} w={980} size={54} s={0} v />
    <Countdown scene={scene} seconds={5} x={1430} y={480} tick={TICK} />
  </>
);

// ---------- variant-sol ----------
const VarSol: SceneComponent = ({ scene }) => {
  const l = (i: number, u = 0) => at(scene, i, u);
  const mk = (arr: number[], base: number, step: number) => Object.fromEntries(arr.map((v, i) => [v, base + i * step]));
  const outline = mk([2, 8, 17, 23, 27, 33, 42, 48], l(3, 0.05), 5);
  const slash = mk([17, 23, 27, 33], l(3, 0.2), 8);
  const win = mk([2, 8, 42, 48], l(3, 0.4), 9);
  return (
    <>
      <Header s={0} Ltex="n^2-4" Rtex="n^2-14" />
      {/* L0 */}
      <Chip x={1280} y={140} w={760} s={l(0, 0.1)} out={l(1, 0)} color={RED} size={52}>odd n: both parts odd ✗</Chip>
      <T x={960} y={290} s={l(0, 0.4)} out={l(1, 0)} size={64} w={1700} tex={'n \\text{ even: } (n-2)(n+2) \\text{ is a multiple of } 4'} />
      <T x={960} y={410} s={l(0, 0.6)} out={l(1, 0)} size={64} w={1700} tex={'n^2-14 \\text{ is even}'} />
      <At x={600} y={540} s={l(0, 0.8)} out={l(1, 0)}><div style={{ display: 'flex', alignItems: 'center', gap: 20, fontSize: 64, fontWeight: 900 }}><ChipRow n={2} count={3} s={l(0, 0.82)} size={72} /><span style={{ color: OK }}>2³ ✓</span></div></At>
      {/* L1 */}
      <NLine y={470} x0={150} x1={1250} xa={400} xb={920} ca={BL} cb={AM} s={l(1, 0.05)} out={l(2, 0)} gap="10 apart" gapS={l(1, 0.15)} la="n^2-14" lb="n^2-4" />
      <T x={700} y={640} s={l(1, 0.55)} out={l(2, 0)} size={100} w={1400} tex={'14 + 50 = 64 = 8^2'} />
      {/* L2 */}
      <T x={960} y={270} s={l(2, 0.1)} out={l(3, 0)} size={64} w={1700} tex={'(n-2)(n+2):\\ \\ \\textcolor{#f59f0a}{2} \\text{ or } \\textcolor{#f59f0a}{23}'} />
      <T x={960} y={400} s={l(2, 0.35)} out={l(3, 0)} size={64} w={1700} tex={'(n-8)(n+8):\\ \\ \\textcolor{#3c83f6}{8} \\text{ or } \\textcolor{#3c83f6}{17}'} />
      <T x={960} y={560} s={l(2, 0.7)} out={l(3, 0)} size={84} w={1700} tex={'\\text{remainders } 2,\\ 8,\\ 17,\\ 23'} />
      {/* L3 */}
      <Strip y={300} s={l(3, 0.0)} outline={outline} slash={slash} win={win} />
      <Lab x={620} y={520} s={l(3, 0.3)} size={52} w={1100} color={C.muted}>odd ones fail the twos test</Lab>
      <T x={620} y={620} s={l(3, 0.6)} size={80} w={1100} tex={'300 = 6 \\times 50'} />
      <T x={620} y={730} s={l(3, 0.78)} size={80} w={1100} tex={'6 \\times 4 = 24'} />
      <Chime start={l(3, 0.94)} />
      <At x={1330} y={640} s={l(3, 0.94)}><div style={{ background: OK, color: '#fff', borderRadius: 40, padding: '10px 70px', fontSize: 120, fontWeight: 900, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>24</div></At>
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, u = 0) => at(scene, i, u);
  const p = ease(f, l(0, 0.4), 14);
  return (
    <>
      <PartCard x={210} y={170} w={560} h={170} tex="n^2-1" color={AM} size={110} s={l(0, 0.05)} />
      <Lab x={960} y={185} s={l(0, 0.05)} size={120} color={C.muted} weight={900} w={100}>×</Lab>
      <PartCard x={1150} y={170} w={560} h={170} tex="n^2-11" color={BL} size={110} s={l(0, 0.1)} />
      <NLine y={510} x0={160} x1={1760} xa={490} xb={1430} ca={AM} cb={BL} s={l(0, 0.3)} gap="10 apart" gapS={l(0, 0.45)} />
      <At x={450} y={575} s={l(1, 0.1)}><ChipRow n={5} count={1} s={l(1, 0.15)} size={80} /></At>
      <At x={1280} y={575} s={l(1, 0.2)}><div style={{ display: 'flex', alignItems: 'center', gap: 20 }}><Tex tex="25" size={80} /><ChipRow n={5} count={2} s={l(1, 0.25)} size={80} /></div></At>
      <Lab x={960} y={720} s={l(1, 0.5)} size={64} w={1700} weight={900} color={OK}>one holds a 5, the other holds a 25</Lab>
      <div style={{ display: 'none' }}>{p}</div>
      <SignOff start={at(scene, 2, 0.1)} text="Keep that pencil moving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-twos': Twos,
  'sol1-fives': Fives,
  'sol1-case1': Case1,
  'sol1-case2': Case2,
  'sol1-count': Count,
  'sol2-ten-k': TenK,
  'sol2-digit': Digit,
  'sol2-table': Table,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-sol': VarSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the two part cards, "10 apart", ÷ 1000. No answer, no choices.
export const Thumb: React.FC = () => {
  const card = (tex: string, color: string) => (
    <div style={{ width: 280, height: 150, boxSizing: 'border-box', background: C.card, border: `9px solid ${color}`, borderRadius: 30, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap', boxShadow: '0 8px 22px rgba(30,40,80,0.12)' }}>
      <Tex tex={tex} size={66} color={color} />
    </div>
  );
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Think', <>It&apos;s <span style={{ color: RED }}>80</span>?</>]}>
      <div style={{ position: 'relative', width: 640, height: 540 }}>
        <div style={{ position: 'absolute', left: 0, top: 20, display: 'flex', alignItems: 'center', gap: 10 }}>
          {card('n^2-1', AM)}
          <span style={{ fontSize: 80, fontWeight: 900, color: C.muted, width: 60, textAlign: 'center' }}>×</span>
          {card('n^2-11', BL)}
        </div>
        <svg width={640} height={120} style={{ position: 'absolute', left: 0, top: 190 }}>
          <path d="M 140 20 q 0 40 40 40 H 280 q 40 0 40 40 q 0 -40 40 -40 H 460 q 40 0 40 -40" stroke={C.ink} strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <div style={{ position: 'absolute', left: 0, top: 305, width: 640, textAlign: 'center', fontSize: 72, fontWeight: 900, whiteSpace: 'nowrap' }}>10 apart</div>
        <div style={{ position: 'absolute', left: 120, top: 410, width: 400, textAlign: 'center', background: FV, color: '#fff', borderRadius: 999, padding: '6px 0 10px', fontSize: 92, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 8px 22px rgba(12,194,129,0.35)' }}>÷ 1000</div>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
