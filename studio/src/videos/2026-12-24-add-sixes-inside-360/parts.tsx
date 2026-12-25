import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { at, type Scene } from '../../lib/Explainer';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-24-add-sixes-inside-360';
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

export const Hl: React.FC<{ on: number; color?: string; children: React.ReactNode }> = ({ on, color = C.primarySoft, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 18);
  return <span style={{ backgroundImage: `linear-gradient(${color}, ${color})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 4px', fontWeight: 900 }}>{children}</span>;
};

export const CHOICES = ['168', '648', '1002', '1008', '1170'];
/** Plain choice pills in a row (never highlighted unless `green` is set). `dim[i]` / `strike[i]` = frame from which choice i is dimmed / struck; `ptr` = frame a pointer appears over choice 0. */
export const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number; w?: number; size?: number; green?: number; greenT?: number; dim?: Record<number, number>; strike?: Record<number, number>; ptr?: number }> = ({ x, y, start, w = 260, size = 54, green, greenT = NEVER, dim = {}, strike = {}, ptr }) => {
  const f = useCurrentFrame();
  const g = ease(f, greenT, 10);
  return (
    <>
      {CHOICES.map((c, i) => {
        const isG = green === i && g > 0;
        const dm = dim[i] === undefined ? 0 : ease(f, dim[i], 10) * 0.7;
        return (
          <div key={i} style={{ position: 'absolute', left: x + i * (w + 26), top: y, width: w, height: 84, boxSizing: 'border-box', display: 'flex', alignItems: 'center', gap: 18, padding: '0 26px', ...fadeUp(f, start(i), 10), opacity: ease(f, start(i), 10) * (1 - dm), background: isG ? OK : '#fff', color: isG ? '#fff' : INK, borderRadius: 22, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.09)', border: `4px solid ${isG ? OK : C.line}` }}>
            <span style={{ color: isG ? '#fff' : C.muted, fontSize: size * 0.8 }}>{'ABCDE'[i]}</span>
            <span style={{ fontSize: size }}>{c}</span>
            {strike[i] !== undefined && <div style={{ position: 'absolute', left: 10, top: 36, width: (w - 20) * ease(f, strike[i], 10), height: 8, borderRadius: 4, background: RED }} />}
          </div>
        );
      })}
      {ptr !== undefined && ease(f, ptr, 8) > 0 && (
        <div style={{ position: 'absolute', left: x + 90, top: y - 66, fontSize: 56, color: VIO, fontWeight: 900, opacity: ease(f, ptr, 8) }}>▼</div>
      )}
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
export const Strike: React.FC<{ x: number; y: number; w: number; h?: number; start: number; color?: string; end?: number }> = ({ x, y, w, h = 0, start, color = RED, end }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 10);
  const o = end === undefined ? 1 : 1 - ease(f, end, 8);
  if (p <= 0 || o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y + h / 2 - 3, width: w * p, height: 6, borderRadius: 3, background: color, opacity: o }} />;
};

