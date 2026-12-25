import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { at, type Scene } from '../../lib/Explainer';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-24-one-digit-then-loop';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

export const T = String.raw;
export const NEVER = 1e9;
export const INK = C.ink;
export const GRN = C.primary; // repeating block
export const AMB = C.amber; // waiting digit
export const AMBT = '#d98200';
export const RED = C.red;
export const OK = C.green;
export const VIO = C.violet;
export const BLU = '#3c83f6';
export const GREY = '#9aa1b0';
export const L = (scene: Scene, i: number, t = 0) => at(scene, i, t);
export const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));
export const endOf = (scene: Scene, i: number) => scene.lines[i].from + scene.lines[i].frames - 8;
export const tg = (s: string) => T`{\color{#0cc281}${s}}`;
export const tr = (s: string) => T`{\color{#ef4343}${s}}`;
export const ta = (s: string) => T`{\color{#d98200}${s}}`;

// ---------------------------------------------------------------- overlay helpers
export const Lbl: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; w?: number; center?: boolean; weight?: number; children: React.ReactNode }> = ({
  x, y, start, end, color = INK, size = 50, w, center = false, weight = 800, children,
}) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: center && w ? x - w / 2 : x, top: y, width: w, textAlign: center ? 'center' : 'left', fontSize: size, fontWeight: weight, color, opacity: o, transform: `translateY(${(1 - o) * 12}px)`, whiteSpace: 'nowrap', lineHeight: 1.2 }}>{children}</div>;
};

export const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; solid?: boolean; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end, color, size = 48, solid, center, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const st: React.CSSProperties = center ? { left: x - 400, width: 800, display: 'flex', justifyContent: 'center' } : { left: x };
  return (
    <div style={{ position: 'absolute', top: y, opacity: o, whiteSpace: 'nowrap', ...st }}>
      <div style={{ transform: `scale(${Math.min(1.12, pop(f, start))})`, background: solid ? color : '#fff', color: solid ? '#fff' : color, border: `5px solid ${color}`, borderRadius: 999, padding: '4px 28px', fontSize: size, fontWeight: 900 }}>{children}</div>
    </div>
  );
};

export const Card: React.FC<{ x: number; y: number; w: number; start: number; end?: number; color?: string; size?: number; children: React.ReactNode }> = ({ x, y, w, start, end, color = C.line, size = 48, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 26, padding: '12px 30px', fontSize: size, fontWeight: 800, lineHeight: 1.25, opacity: o, transform: `translateY(${(1 - o) * 16}px)`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>{children}</div>;
};

/** A KaTeX row; `cx` centres it on that x instead of starting at `x`; `box` outlines it. */
export const Row: React.FC<{ x?: number; cx?: number; y: number; tex: string; start: number; end?: number; size?: number; color?: string; box?: string; glow?: number; dim?: number }> = ({ x = 0, cx, y, tex, start, end, size = 56, color, box, glow, dim = 1 }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end) * dim;
  if (o <= 0) return null;
  const g = glow === undefined ? 0 : Math.sin(Math.min(1, Math.max(0, (f - glow) / 30)) * Math.PI);
  const pos: React.CSSProperties = cx === undefined ? { left: x } : { left: cx - 450, width: 900, display: 'flex', justifyContent: 'center' };
  return (
    <div style={{ position: 'absolute', top: y, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - o) * 14}px) scale(${1 + 0.05 * g})`, ...pos }}>
      <div style={box ? { border: `6px solid ${box}`, borderRadius: 22, padding: '6px 24px', background: '#fff' } : undefined}>
        <Tex tex={tex} size={size} color={color} />
      </div>
    </div>
  );
};

export const Hl: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 18);
  return <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 4px', fontWeight: 900 }}>{children}</span>;
};

export const CHOICES = ['19', '22', '26', '29', '30'];
/** Plain choice pills in a row (never highlighted unless `green` is set). */
export const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number; w?: number; size?: number; green?: number; greenT?: number }> = ({ x, y, start, w = 260, size = 54, green, greenT = NEVER }) => {
  const f = useCurrentFrame();
  const g = ease(f, greenT, 10);
  return (
    <>
      {CHOICES.map((c, i) => {
        const isG = green === i && g > 0;
        return (
          <div key={i} style={{ position: 'absolute', left: x + i * (w + 26), top: y, width: w, height: 84, boxSizing: 'border-box', display: 'flex', alignItems: 'center', gap: 18, padding: '0 26px', ...fadeUp(f, start(i), 10), background: isG ? OK : '#fff', color: isG ? '#fff' : INK, borderRadius: 22, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.09)', border: `4px solid ${isG ? OK : C.line}` }}>
            <span style={{ color: isG ? '#fff' : C.muted, fontSize: size * 0.8 }}>{'ABCDE'[i]}</span>
            <span style={{ fontSize: size }}>{c}</span>
          </div>
        );
      })}
    </>
  );
};

export const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

export const Badge: React.FC<{ x: number; y: number; value: string; start: number; size?: number }> = ({ x, y, value, start, size = 80 }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - 150, top: y - 110, width: 300, height: 220, borderRadius: 60, background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};

/** Round check / cross mark with a text verdict. */
export const Verdict: React.FC<{ x: number; y: number; start: number; end?: number; ok: boolean; text?: string; size?: number }> = ({ x, y, start, end, ok, text, size = 52 }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const c = ok ? OK : RED;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 20, opacity: o, transform: `scale(${Math.min(1.1, pop(f, start))})`, transformOrigin: '0 50%', whiteSpace: 'nowrap' }}>
      <svg width={size * 1.3} height={size * 1.3} viewBox="0 0 54 54">
        <circle cx={27} cy={27} r={27} fill={c} />
        {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
      </svg>
      {text && <span style={{ fontSize: size, fontWeight: 900, color: c }}>{text}</span>}
    </div>
  );
};

/** A red slash through whatever sits at (x, y) with size w x h (struck-out value). */
export const Strike: React.FC<{ x: number; y: number; w: number; h?: number; start: number; color?: string }> = ({ x, y, w, h = 0, start, color = RED }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 10);
  if (p <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y + h / 2 - 3, width: w * p, height: 6, borderRadius: 3, background: color }} />;
};

// ---------------------------------------------------------------- the digit strip
export type StripProps = {
  x: number; y: number; start: number; wait?: string; block?: string; reps?: number; stag?: number; s?: number;
  label?: string; labelAlt?: string; altAt?: number; shift?: number; tileStart?: (i: number) => number; tag?: boolean; loop?: boolean; end?: number;
  lead?: string; // text before the point (default "0")
  labelW?: number;
};

/** `0.` then tiles: amber = waiting digits, green + overline + loop arrow = the repeating block, grey + stop bar = a decimal that stops. `x` = left of the leading "0", `y` = top of the tiles. */
export const Strip: React.FC<StripProps> = ({ x, y, start, wait = '', block = '', reps, stag = 7, s = 1, label, labelAlt, altAt = NEVER, shift, tileStart, tag = true, loop = true, end, lead = '0', labelW = 430 }) => {
  const f = useCurrentFrame();
  const stops = block === '';
  const n = reps ?? (block ? Math.max(1, Math.ceil(4 / block.length)) : 0);
  const digs: { d: string; k: 'wait' | 'rep' | 'end' }[] = [
    ...wait.split('').filter(Boolean).map((d) => ({ d, k: (stops ? 'end' : 'wait') as 'wait' | 'end' })),
    ...Array.from({ length: n }, () => block.split('')).flat().map((d) => ({ d, k: 'rep' as const })),
  ];
  const tw = 84 * s, gp = 8 * s, th = 104 * s, fs = 64 * s, zw = 50 * s, pw = 30 * s;
  const X0 = zw + pw;
  const left = (i: number) => X0 + i * (tw + gp) + (shift !== undefined && i >= 1 ? pw : 0);
  const eo = end === undefined ? 1 : 1 - ease(f, end, 8);
  const ts = (i: number) => (tileStart ? tileStart(i) : start + 8 + i * stag);
  const lastR = digs.length ? left(digs.length - 1) + tw : X0;
  const wn = wait.length;
  const ovL = left(wn), ovR = left(wn + block.length - 1) + tw;
  const sh = shift === undefined ? 0 : ease(f, shift, 14);
  const lo = ease(f, start, 8) * eo;
  if (lo <= 0) return null;
  const showLabel = label !== undefined && (labelAlt === undefined || f < altAt);
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: eo }}>
      {label !== undefined && (
        <div style={{ position: 'absolute', left: -(labelW + 20), width: labelW, height: th, display: 'flex', alignItems: 'center', justifyContent: 'flex-end', opacity: lo }}>
          <Tex tex={showLabel ? label : (labelAlt as string)} size={64 * s} />
        </div>
      )}
      <div style={{ position: 'absolute', left: 0, top: 0, height: th, width: zw, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: fs, fontWeight: 900, color: INK, opacity: lo * (1 - sh) }}>{lead}</div>
      <div style={{ position: 'absolute', left: zw + (pw + tw + gp) * sh, top: 0, height: th, width: pw, display: 'flex', alignItems: 'flex-end', justifyContent: 'center', paddingBottom: 8 * s, fontSize: fs, fontWeight: 900, color: INK, opacity: lo }}>.</div>
      {digs.map((g, i) => {
        const o = ease(f, ts(i), 8);
        const col = g.k === 'wait' ? AMB : g.k === 'rep' ? GRN : GREY;
        return (
          <div key={i} style={{ position: 'absolute', left: left(i), top: 0, width: tw, height: th, borderRadius: 16 * s, background: col, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: fs, fontWeight: 900, opacity: o, transform: `scale(${0.6 + 0.4 * o})` }}>{g.d}</div>
        );
      })}
      {!stops && digs.length > 0 && <div style={{ position: 'absolute', left: lastR + 8 * s, top: 0, height: th, display: 'flex', alignItems: 'flex-end', paddingBottom: 6 * s, fontSize: fs, fontWeight: 900, color: GRN, opacity: ease(f, ts(digs.length - 1) + 6, 8) }}>…</div>}
      {stops && digs.length > 0 && <div style={{ position: 'absolute', left: lastR + 14 * s, top: -6 * s, width: 10 * s, height: th + 12 * s, borderRadius: 5, background: INK, opacity: ease(f, ts(digs.length - 1) + 6, 8) }} />}
      {!stops && loop && (
        <svg style={{ position: 'absolute', left: ovL, top: -66 * s, overflow: 'visible' }} width={ovR - ovL} height={60 * s}>
          <line x1={0} y1={52 * s} x2={(ovR - ovL) * ease(f, ts(wn) + 4, 12)} y2={52 * s} stroke={GRN} strokeWidth={8 * s} strokeLinecap="round" />
          <g opacity={ease(f, ts(wn) + 14, 10)}>
            <path d={`M${ovR - ovL - 4 * s} ${46 * s} C${ovR - ovL - 4 * s} ${-6 * s}, ${4 * s} ${-6 * s}, ${4 * s} ${36 * s}`} fill="none" stroke={GRN} strokeWidth={6 * s} strokeLinecap="round" />
            <polygon points={`${4 * s - 12 * s},${34 * s} ${4 * s + 12 * s},${34 * s} ${4 * s},${50 * s}`} fill={GRN} />
          </g>
        </svg>
      )}
      {tag && wn > 0 && !stops && (
        <div style={{ position: 'absolute', left: left(0), top: th + 6 * s, width: left(wn - 1) + tw - left(0), textAlign: 'center', fontSize: 32 * s, fontWeight: 900, color: AMBT, opacity: ease(f, ts(wn - 1) + 4, 8) * (1 - sh) }}>waits</div>
      )}
    </div>
  );
};

/** x position of the right end of a strip (for placing verdicts). */
export const stripW = (digits: number, s = 1, extra = 0) => 80 * s + digits * 92 * s + 70 * s + extra;
