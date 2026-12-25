import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { at, type Scene } from '../../lib/Explainer';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-24-all-ones-by-ninety-nine';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
export const T = String.raw;
export const NEVER = 1e9;
export const INK = C.ink;
export const GRN = C.primary;
export const VIO = C.violet;
export const AMB = '#d98200';
export const RED = C.red;
export const OK = C.green;
export const L = (scene: Scene, i: number, t = 0) => at(scene, i, t);
export const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));
export const endOf = (scene: Scene, i: number) => scene.lines[i].from + scene.lines[i].frames - 8;

export const SVG: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>{children}</svg>
);

/** A digit tile (HTML). `color` fills it; `drop` makes it fall in. */
export const Tile: React.FC<{ x: number; y: number; d: string; start?: number; end?: number; color?: string; w?: number; size?: number; drop?: boolean; op?: number }> = ({ x, y, d, start = -99, end, color = GRN, w = 100, size = 76, drop, op = 1 }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end) * op;
  if (o <= 0) return null;
  const k = drop ? ease(f, start, 14) : 1;
  return (
    <div style={{ position: 'absolute', left: x, top: y - (1 - k) * 160, width: w, height: 110, boxSizing: 'border-box', borderRadius: 24, background: color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, opacity: o, boxShadow: '0 6px 16px rgba(30,40,80,0.12)' }}>{d}</div>
  );
};

export const Dots: React.FC<{ x: number; y: number; start?: number; end?: number }> = ({ x, y, start = -99, end }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: 130, height: 110, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 84, fontWeight: 900, color: C.muted, opacity: o }}>…</div>;
};

/** "1 1 1 … 1" (never a countable row): three tiles, dots, one tile. */
export const Ones: React.FC<{ x: number; y: number; d?: string; start?: number; end?: number; color?: string; stagger?: number; drop?: boolean }> = ({ x, y, d = '1', start = -99, end, color = GRN, stagger = 0, drop }) => (
  <>
    {[0, 1, 2].map((i) => <Tile key={i} x={x + i * 130} y={y} d={d} start={start + i * stagger} end={end} color={color} drop={drop} />)}
    <Dots x={x + 390} y={y} start={start + 3 * stagger} end={end} />
    <Tile x={x + 540} y={y} d={d} start={start + 4 * stagger} end={end} color={color} drop={drop} />
  </>
);

/** Brace line under a span with a label centred below. */
export const Brace: React.FC<{ x1: number; x2: number; y: number; label: string; start: number; end?: number; color?: string; size?: number }> = ({ x1, x2, y, label, start, end, color = VIO, size = 54 }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const k = ease(f, start, 14);
  return (
    <>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        <path d={`M${x1} ${y - 16} v16 H${x1 + (x2 - x1) * k} ${k > 0.98 ? `v-16` : ''}`} fill="none" stroke={color} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" opacity={o} />
      </svg>
      <div style={{ position: 'absolute', left: x1, width: x2 - x1, top: y + 14, textAlign: 'center', fontSize: size, fontWeight: 900, color, opacity: o, whiteSpace: 'nowrap' }}>{label}</div>
    </>
  );
};

export const Lbl: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; w?: number; center?: boolean; weight?: number; children: React.ReactNode }> = ({ x, y, start, end, color = INK, size = 50, w, center = false, weight = 800, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: center && w ? x - w / 2 : x, top: y, width: w, textAlign: center ? 'center' : 'left', fontSize: size, fontWeight: weight, color, opacity: o, transform: `translateY(${(1 - o) * 12}px)`, whiteSpace: 'nowrap', lineHeight: 1.2 }}>{children}</div>;
};

export const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; solid?: boolean; children: React.ReactNode }> = ({ x, y, start, end, color, size = 48, solid, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `scale(${Math.min(1.12, pop(f, start))})`, transformOrigin: '0 50%', whiteSpace: 'nowrap', background: solid ? color : '#fff', color: solid ? '#fff' : color, border: `5px solid ${color}`, borderRadius: 999, padding: '4px 28px', fontSize: size, fontWeight: 900 }}>
      {children}
    </div>
  );
};

/** A test card (e.g. "Test for 9"). */
export const Card: React.FC<{ x: number; y: number; w: number; start: number; end?: number; color?: string; size?: number; dim?: number; dimT?: number; children: React.ReactNode }> = ({ x, y, w, start, end, color = C.line, size = 52, dim = 1, dimT = NEVER, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end) * (1 - (1 - dim) * ease(f, dimT, 10));
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 26, padding: '12px 30px', fontSize: size, fontWeight: 900, lineHeight: 1.25, textAlign: 'center', opacity: o, transform: `translateY(${(1 - o) * 16}px)`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>{children}</div>;
};

export const Row: React.FC<{ x: number; y: number; tex: string; start: number; end?: number; size?: number; color?: string; box?: string }> = ({ x, y, tex, start, end, size = 64, color, box }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - o) * 14}px)`, ...(box ? { border: `6px solid ${box}`, borderRadius: 22, padding: '6px 24px', background: '#fff' } : {}) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

export const Mk: React.FC<{ x: number; y: number; ok?: boolean; start: number; end?: number; size?: number }> = ({ x, y, ok, start, end, size = 30 }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const s = size * (0.5 + 0.5 * ease(f, start, 10));
  const c = ok ? OK : RED;
  return (
    <g transform={`translate(${x} ${y})`} opacity={o}>
      <circle r={s * 1.4} fill="#fff" fillOpacity={0.92} />
      {ok ? <path d={`M${-s * 0.8} 0 L${-s * 0.2} ${s * 0.65} L${s * 0.9} ${-s * 0.6}`} fill="none" stroke={c} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
        : <path d={`M${-s} ${-s} L${s} ${s} M${s} ${-s} L${-s} ${s}`} stroke={c} strokeWidth={9} strokeLinecap="round" />}
    </g>
  );
};

export const Strike: React.FC<{ x: number; y: number; w: number; h: number; start: number }> = ({ x, y, w, h, start }) => {
  const f = useCurrentFrame();
  const k = ease(f, start, 10);
  if (k <= 0) return null;
  return <line x1={x - 6} y1={y + h / 2} x2={x - 6 + (w + 12) * k} y2={y + h / 2} stroke={RED} strokeWidth={9} strokeLinecap="round" />;
};

export const Hl: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 18);
  return <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 4px', fontWeight: 900 }}>{children}</span>;
};

export const CHOICES = ['9', '11', '18', '22', '99'];
export const ChoicePills: React.FC<{ x: number; y: number; start: (i: number) => number; w?: number; size?: number; green?: number; greenT?: number }> = ({ x, y, start, w = 280, size = 50, green, greenT = NEVER }) => {
  const f = useCurrentFrame();
  return (
    <>
      {CHOICES.map((c, i) => {
        const g = i === green ? ease(f, greenT, 10) : 0;
        return (
          <div key={i} style={{ position: 'absolute', left: x + i * (w + 16), top: y, width: w, height: 84, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14, ...fadeUp(f, start(i), 10), background: g > 0.5 ? OK : '#fff', color: g > 0.5 ? '#fff' : INK, borderRadius: 22, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.09)', border: `4px solid ${g > 0.5 ? OK : C.line}` }}>
            <span style={{ opacity: 0.6, fontSize: size * 0.8 }}>{'ABCDE'[i]}</span>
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

/** The question card; `three` swaps in the variant text. */
export const QCard: React.FC<{ scene: Scene; hl?: boolean; x?: number; y?: number; w?: number; size?: number; three?: boolean; i1?: number; i2?: number }> = ({ scene, hl = true, x = 300, y = 430, w = 1500, size = 46, three, i1 = 1, i2 = 2 }) => {
  const h = (i: number, t: number) => (hl ? L(scene, i, t) : -99);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 34px', fontSize: size, fontWeight: 700, lineHeight: 1.42, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      The number {three ? '33…3' : '11…1'} is made of <Hl on={h(i1, 0.45)}>n {three ? 'threes' : 'ones'}</Hl>. What is the <Hl on={h(i2, 0.3)}>smallest n</Hl> for which it is <Hl on={h(i2, 0.7)}>divisible by 99</Hl>?
    </div>
  );
};
