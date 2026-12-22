import { Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { at, type Scene } from '../../lib/Explainer';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-22-root-pair-floor';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

export const L = (scene: Scene, i: number, t = 0) => at(scene, i, t);
export const NEVER = 1e9;
export const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));

export const GR = '#0cc281'; // sqrt(n)
export const PU = '#7b61ff'; // sqrt(n+1)
export const RED = C.red;
export const cg = (s: string) => `{\\color{${GR}}${s}}`;
export const cp = (s: string) => `{\\color{${PU}}${s}}`;
export const cr = (s: string) => `{\\color{${RED}}${s}}`;
export const ck = (s: string) => `{\\color{${C.green}}${s}}`;
export const R1 = cg('\\sqrt{n}');
export const R2 = cp('\\sqrt{n+1}');
export const SUM = `${R1}+${R2}`;
export const FL = (rhs: string) => `\\left\\lfloor ${SUM}\\right\\rfloor = ${rhs}`;
export const SQ = `\\left(${SUM}\\right)^2`;
/** sqrt(a) + sqrt(b) with the two root colours */
export const PAIR = (a: string, b: string) => `\\left(${cg(`\\sqrt{${a}}`)}+${cp(`\\sqrt{${b}}`)}\\right)^2`;

// ---------------------------------------------------------------- generic bits
export const Lbl: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; w?: number; align?: 'left' | 'center' | 'right'; weight?: number; children: React.ReactNode }> = ({ x, y, start, end, color = C.ink, size = 48, w = 800, align = 'left', weight = 800, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const left = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
  return <div style={{ position: 'absolute', left, top: y, width: w, textAlign: align, fontSize: size, fontWeight: weight, color, opacity: o, transform: `translateY(${(1 - o) * 12}px)`, whiteSpace: 'nowrap', lineHeight: 1.2 }}>{children}</div>;
};

export const Chip: React.FC<{ x: number; y: number; start: number; color: string; size?: number; solid?: boolean; end?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, start, color, size = 46, solid, end, center, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const wrap: React.CSSProperties = center ? { position: 'absolute', left: 0, width: 1920, top: y, display: 'flex', justifyContent: 'center' } : { position: 'absolute', left: x, top: y };
  return (
    <div style={{ ...wrap, opacity: o, transform: `translateY(${(1 - o) * 14}px)` }}>
      <div style={{ whiteSpace: 'nowrap', background: solid ? color : '#fff', color: solid ? '#fff' : color, border: `4px solid ${color}`, borderRadius: 999, padding: '4px 28px', fontSize: size, fontWeight: 900 }}>{children}</div>
    </div>
  );
};

export const Mk: React.FC<{ x: number; y: number; ok: boolean; start: number; size?: number; end?: number }> = ({ x, y, ok, start, size = 56, end }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = pop(f, start, fps) * (end === undefined ? 1 : 1 - ease(f, end, 8));
  if (s <= 0.01) return null;
  const col = ok ? C.green : C.red;
  return (
    <svg style={{ position: 'absolute', left: x, top: y, transform: `scale(${s})` }} width={size} height={size} viewBox="0 0 54 54">
      <circle cx={27} cy={27} r={27} fill={col} />
      {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M16 16 L38 38 M38 16 L16 38" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
    </svg>
  );
};

/** A KaTeX expression that fades in (and optionally out). `w` centres it on x. `box` outlines it. `glow` pulses it. */
export const TexRow: React.FC<{ x: number; y: number; tex: string; start: number; end?: number; size?: number; color?: string; w?: number; box?: string; glow?: number }> = ({ x, y, tex, start, end, size = 56, color, w, box, glow }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const g = glow === undefined ? 0 : Math.sin(Math.min(1, Math.max(0, (f - glow) / 30)) * Math.PI);
  return (
    <div style={{ position: 'absolute', left: w ? x - w / 2 : x, top: y, width: w, display: 'flex', justifyContent: w ? 'center' : undefined, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - o) * 14}px) scale(${1 + 0.05 * g})`, ...(box ? { border: `5px solid ${box}`, background: `${box}18`, borderRadius: 16, padding: '0 18px' } : {}) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

export type Seg = { tex: string; hl?: number; color?: string };
/** One row made of several KaTeX pieces; a piece with `hl` gets a highlighter sweep from that frame. */
export const SegRow: React.FC<{ x: number; y: number; segs: Seg[]; start: number; end?: number; size?: number }> = ({ x, y, segs, start, end, size = 56 }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - o) * 14}px)` }}>
      {segs.map((s, i) => {
        const p = s.hl === undefined ? 0 : ease(f, s.hl, 16);
        return (
          <span key={i} style={{ backgroundImage: `linear-gradient(${C.amber}55, ${C.amber}55)`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 10, padding: '0 6px' }}>
            <Tex tex={s.tex} size={size} color={s.color} />
          </span>
        );
      })}
    </div>
  );
};

export const Card: React.FC<{ x: number; y: number; w: number; size?: number; start: number; end?: number; color?: string; children: React.ReactNode }> = ({ x, y, w, size = 48, start, end, color, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 24, padding: '14px 32px', fontSize: size, fontWeight: 800, lineHeight: 1.3, opacity: o, transform: `translateY(${(1 - o) * 16}px)`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...(color ? { border: `5px solid ${color}` } : {}) }}>
      {children}
    </div>
  );
};

// ---------------------------------------------------------------- question card + choices
export const QuestionCard: React.FC<{ x: number; y: number; w: number; size: number; rhs?: string; text?: string }> = ({ x, y, w, size, rhs = '20', text = 'For how many positive integers n is' }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 36px', fontSize: size, fontWeight: 700, lineHeight: 1.4, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', gap: 22, flexWrap: 'nowrap', whiteSpace: 'nowrap' }}>
    <span>{text}</span>
    <Tex tex={FL(rhs)} size={size * 1.25} />
    <span>?</span>
  </div>
);

export const CHOICES = [9, 10, 11, 20, 21];
export const Pills: React.FC<{ x: number; y: number; start: (i: number) => number; size?: number; gap?: number; green?: number; greenT?: number; always?: boolean }> = ({ x, y, start, size = 52, gap = 22, green, greenT = NEVER, always }) => {
  const f = useCurrentFrame();
  const g = ease(f, greenT, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap }}>
      {CHOICES.map((c, i) => {
        const isG = green === i && g > 0;
        const o = always ? 1 : ease(f, start(i), 10);
        return (
          <div key={i} style={{ opacity: o, transform: `translateY(${(1 - o) * 20}px)`, background: isG ? C.green : C.card, color: isG ? '#fff' : C.ink, borderRadius: 18, padding: '10px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}>
            <span style={{ color: isG ? '#fff' : C.muted, fontSize: size * 0.72, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

// ---------------------------------------------------------------- the ruler
export type Dot = { v: number; n?: string; kind: 'ok' | 'bad' | 'neu' | 'hol'; start: number; end?: number; mark?: 'ok' | 'bad'; markT?: number; turnT?: number; turnTo?: 'ok' | 'bad'; lab?: string };
const DOTC = { ok: C.green, bad: C.red, neu: '#64748b', hol: '#fff' };

export const Ruler: React.FC<{ x?: number; y: number; W?: number; lo: number; hi: number; ticks: number[]; start: number; end?: number; band?: [number, number]; bandLabel?: string; dots?: Dot[] }> = ({ x: x0 = 360, y, W = 1200, lo, hi, ticks, start, end, band, bandLabel, dots = [] }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const X = (v: number) => x0 + ((v - lo) / (hi - lo)) * W;
  const bx0 = band ? Math.max(X(band[0]), x0) : 0;
  const bx1 = band ? Math.min(X(band[1]), x0 + W) : 0;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: o }} width={1920} height={1080}>
      {band && <rect x={bx0} y={y - 20} width={bx1 - bx0} height={40} rx={8} fill={GR} opacity={0.2} />}
      <line x1={x0} x2={x0 + W} y1={y} y2={y} stroke={C.ink} strokeWidth={6} strokeLinecap="round" opacity={0.75} />
      {ticks.map((t) => (
        <g key={t}>
          <line x1={X(t)} x2={X(t)} y1={y - 26} y2={y + 26} stroke={C.ink} strokeWidth={6} />
          <text x={X(t)} y={y + 78} fontSize={52} fontWeight={900} textAnchor="middle" fill={C.ink}>{t}</text>
        </g>
      ))}
      {band && band[0] >= lo && <circle cx={X(band[0])} cy={y} r={11} fill={GR} />}
      {band && band[1] <= hi && <circle cx={X(band[1])} cy={y} r={11} fill="#fff" stroke={GR} strokeWidth={5} />}
      {band && bandLabel && <text x={(bx0 + bx1) / 2} y={y - 40} fontSize={44} fontWeight={800} textAnchor="middle" fill={GR}>{bandLabel}</text>}
      {dots.map((d, i) => {
        const p = pop(f, d.start, fps) * (d.end === undefined ? 1 : 1 - ease(f, d.end, 8));
        if (p <= 0.01) return null;
        const kind = d.turnT !== undefined && f >= d.turnT && d.turnTo ? d.turnTo : d.kind;
        const cx = X(d.v);
        const col = kind === 'hol' ? C.red : DOTC[kind];
        const mp = d.mark ? pop(f, d.markT ?? d.start + 6, fps) : 0;
        return (
          <g key={i}>
            <circle cx={cx} cy={y} r={15 * p} fill={DOTC[kind]} stroke={kind === 'hol' ? C.red : '#fff'} strokeWidth={kind === 'hol' ? 6 : 3} />
            {(d.n || d.lab) && <text x={cx} y={y - 34} fontSize={d.lab ? 44 : 42} fontWeight={800} textAnchor="middle" fill={kind === 'neu' ? C.ink : col} opacity={p}>{d.lab ?? d.n}</text>}
            {d.mark && mp > 0.01 && (
              <g transform={`translate(${cx} ${y - 112}) scale(${mp})`}>
                <circle r={27} fill={d.mark === 'ok' ? C.green : C.red} />
                {d.mark === 'ok' ? <path d="M-12 1 L-3 10 L13 -8" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M-11 -11 L11 11 M11 -11 L-11 11" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
              </g>
            )}
          </g>
        );
      })}
    </svg>
  );
};

/** Position helper matching Ruler's X(). */
export const rx = (v: number, lo: number, hi: number, x0 = 360, W = 1200) => x0 + ((v - lo) / (hi - lo)) * W;

// ---------------------------------------------------------------- the mini integer line (4n .. 4n+3)
export const MiniLine: React.FC<{ x: number; y: number; W?: number; start: number; end?: number; gapT?: number; barT?: number; labelT?: number }> = ({ x, y, W = 1100, start, end, gapT, barT, labelT }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const px = (k: number) => x + 90 + (k * (W - 180)) / 3;
  const names = ['4n', '4n+1', '4n+2', '4n+3'];
  const g = gapT === undefined ? 0 : ease(f, gapT, 12);
  const b = barT === undefined ? 0 : ease(f, barT, 18);
  return (
    <>
      <svg style={{ position: 'absolute', left: 0, top: 0, opacity: o }} width={1920} height={1080}>
        <rect x={px(1)} y={y - 40} width={px(2) - px(1)} height={80} rx={14} fill={C.amber} opacity={0.2 * g} />
        <line x1={x} x2={x + W} y1={y} y2={y} stroke={C.ink} strokeWidth={6} strokeLinecap="round" opacity={0.75} />
        {names.map((nm, k) => (
          <g key={k}>
            <line x1={px(k)} x2={px(k)} y1={y - 24} y2={y + 24} stroke={C.ink} strokeWidth={6} />
            <text x={px(k)} y={y + 84} fontSize={50} fontWeight={900} textAnchor="middle" fill={C.ink}>{nm}</text>
          </g>
        ))}
        <rect x={px(1) + (px(2) - px(1)) * 0.12} y={y - 14} width={(px(2) - px(1)) * 0.76 * b} height={28} rx={10} fill={PU} />
      </svg>
      {labelT !== undefined && (
        <Lbl x={(px(1) + px(2)) / 2} y={y + 108} w={640} align="center" size={46} color={C.amber} start={labelT}>no whole number here</Lbl>
      )}
    </>
  );
};

/** A sound effect on the answer badge */
export const Chime: React.FC<{ at: number }> = ({ at: a }) => (
  <Sequence from={a} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
