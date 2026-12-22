import { Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { at, type Scene } from '../../lib/Explainer';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-22-share-three-max';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

export const L = (scene: Scene, i: number, t = 0) => at(scene, i, t);
export const NEVER = 1e9;
export const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));

export const XC = C.primary; // x segment
export const YC = C.violet; // y segment
export const ZC = '#f59e0b'; // z segment
export const RED = C.red;
export const tc = (color: string, s: string) => `{\\color{${color}}${s}}`;

// ------------------------------------------------------------------ generic bits
export const Lbl: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; w?: number; align?: 'left' | 'center' | 'right'; weight?: number; children: React.ReactNode }> = ({ x, y, start, end, color = C.ink, size = 48, w = 800, align = 'left', weight = 800, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const left = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
  return <div style={{ position: 'absolute', left, top: y, width: w, textAlign: align, fontSize: size, fontWeight: weight, color, opacity: o, transform: `translateY(${(1 - o) * 12}px)`, whiteSpace: 'nowrap', lineHeight: 1.2 }}>{children}</div>;
};

export const Chip: React.FC<{ x: number; y: number; start: number; color: string; size?: number; solid?: boolean; end?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, start, color, size = 44, solid, end, center, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: center ? x - 1000 : x, top: y, width: center ? 2000 : undefined, display: center ? 'flex' : undefined, justifyContent: 'center', opacity: o, transform: `translateY(${(1 - o) * 14}px)` }}>
      <div style={{ whiteSpace: 'nowrap', background: solid ? color : '#fff', color: solid ? '#fff' : color, border: `4px solid ${color}`, borderRadius: 999, padding: '4px 26px', fontSize: size, fontWeight: 900 }}>{children}</div>
    </div>
  );
};

/** One KaTeX expression that fades in (and optionally out). `center` centres it on x. `box` outlines it. */
export const TexRow: React.FC<{ x: number; y: number; tex: string; start: number; end?: number; size?: number; color?: string; center?: boolean; box?: string; glow?: number }> = ({ x, y, tex, start, end, size = 56, color, center, box, glow }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const g = glow === undefined ? 0 : Math.sin(Math.min(1, Math.max(0, (f - glow) / 30)) * Math.PI);
  return (
    <div style={{ position: 'absolute', left: center ? x - 1000 : x, top: y, width: center ? 2000 : undefined, display: center ? 'flex' : undefined, justifyContent: 'center', opacity: o, transform: `translateY(${(1 - o) * 14}px) scale(${1 + 0.05 * g})` }}>
      <div style={{ whiteSpace: 'nowrap', ...(box ? { border: `5px solid ${box}`, background: `${box}18`, borderRadius: 18, padding: '4px 24px' } : {}) }}>
        <Tex tex={tex} size={size} color={color} />
      </div>
    </div>
  );
};

export const Card: React.FC<{ x: number; y: number; w: number; size?: number; start: number; end?: number; color?: string; align?: 'left' | 'center'; children: React.ReactNode }> = ({ x, y, w, size = 48, start, end, color, align = 'left', children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 24, padding: '14px 32px', fontSize: size, fontWeight: 800, lineHeight: 1.3, textAlign: align, opacity: o, transform: `translateY(${(1 - o) * 16}px)`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...(color ? { border: `5px solid ${color}` } : {}) }}>
      {children}
    </div>
  );
};

export const Mk: React.FC<{ x: number; y: number; ok: boolean; start: number; size?: number }> = ({ x, y, ok, start, size = 56 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = pop(f, start, fps);
  if (f < start || s <= 0.01) return null;
  const col = ok ? C.green : C.red;
  return (
    <svg style={{ position: 'absolute', left: x, top: y, transform: `scale(${s})` }} width={size} height={size} viewBox="0 0 54 54">
      <circle cx={27} cy={27} r={27} fill={col} />
      {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M16 16 L38 38 M38 16 L16 38" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
    </svg>
  );
};

export const Hl: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 18);
  return (
    <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone', padding: '0 4px', fontWeight: p > 0 ? 800 : 700 }}>
      {children}
    </span>
  );
};

// ------------------------------------------------------------------ the question card
export const QuestionCard: React.FC<{ x: number; y: number; w: number; size: number; hl?: number[]; o?: number }> = ({ x, y, w, size, hl = [NEVER, NEVER, NEVER], o = 1 }) => {
  const t = (s: string) => <span style={{ whiteSpace: 'nowrap' }}><Tex tex={s} size={size} /></span>;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 36px', fontSize: size, fontWeight: 700, lineHeight: 1.5, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: o }}>
      Real numbers {t('x')}, {t('y')} and {t('z')} are <Hl on={hl[0]}>zero or bigger</Hl>, and <Hl on={hl[1]}>{t('x + y + z = 3')}</Hl>. What is the largest possible value of <Hl on={hl[2]}>{t('x + xy + 2xyz')}</Hl>?
    </div>
  );
};

export const CHOICES = ['4', '\\dfrac{17}{4}', '\\dfrac{9}{2}', '5', '\\dfrac{16}{3}'];
type Note = { t: number; text: string; color: string };
/** Choice row. `start(i)` pops each; `grey`/`cross`/`notes` are per-choice frames; `green` = frame choice C (index 2) turns green. */
export const ChoiceRow: React.FC<{ x: number; y: number; size?: number; gap?: number; start?: (i: number) => number; grey?: Record<number, number>; cross?: Record<number, number>; notes?: Record<number, Note>; green?: number; center?: boolean }> = ({
  x, y, size = 60, gap = 22, start, grey = {}, cross = {}, notes = {}, green = NEVER, center,
}) => {
  const f = useCurrentFrame();
  const g = ease(f, green, 10);
  return (
    <div style={{ position: 'absolute', left: center ? x - 1000 : x, top: y, width: center ? 2000 : undefined, display: 'flex', justifyContent: center ? 'center' : undefined }}>
      <div style={{ display: 'flex', gap }}>
        {CHOICES.map((c, i) => {
          const isG = i === 2 && g > 0;
          const gr = ease(f, grey[i] ?? NEVER, 10);
          const nt = notes[i];
          return (
            <div key={i} style={{ position: 'relative', ...(start ? fadeUp(f, start(i), 10) : {}) }}>
              <div style={{ opacity: 1 - 0.65 * gr, background: isG ? C.green : C.card, color: isG ? '#fff' : C.ink, borderRadius: 18, padding: '8px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', transform: `scale(${1 + 0.06 * Math.sin(g * Math.PI)})` }}>
                <span style={{ color: isG ? '#fff' : C.muted, fontSize: size * 0.6, marginRight: 12 }}>{'ABCDE'[i]}</span>
                <Tex tex={c} size={size} />
              </div>
              {cross[i] !== undefined && <Mk x={-14} y={-26} ok={false} start={cross[i]} size={54} />}
              {nt && (
                <div style={{ position: 'absolute', left: 0, right: 0, top: '100%', marginTop: 8, textAlign: 'center', fontSize: 38, fontWeight: 900, color: nt.color, opacity: ease(f, nt.t, 10), whiteSpace: 'nowrap' }}>{nt.text}</div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

/** The pinned bound B row (top, centred). */
export const BRow: React.FC<{ start: number; y?: number; size?: number }> = ({ start, y = 106, size = 46 }) => (
  <TexRow x={960} y={y} center tex={'\\text{score} \\le B = x + \\dfrac{x}{2}\\left(\\dfrac{7}{2} - x\\right)^2'} size={size} start={start} />
);

// ------------------------------------------------------------------ the budget bar
export type BarState = { t: number; v: [number, number, number]; lab?: [string | null, string | null, string | null] };
const COLS = [XC, YC, ZC];
const NAMES = ['x', 'y', 'z'];

/** Budget bar: total length 3 split into x | y | z. Between states the segments slide (every in-between state is valid: sum 3, none negative). */
export const Bar: React.FC<{ x: number; y: number; unit?: number; h?: number; states: BarState[]; lock?: number; end?: number; labSize?: number }> = ({ x, y, unit = 200, h = 96, states, lock, end, labSize = 52 }) => {
  const f = useCurrentFrame();
  const o = win(f, states[0].t, end);
  if (o <= 0) return null;
  let cur = 0;
  states.forEach((s, i) => { if (f >= s.t) cur = i; });
  const prev = states[Math.max(0, cur - 1)];
  const k = cur === 0 ? 1 : ease(f, states[cur].t, 14);
  const v = states[cur].v.map((a, i) => prev.v[i] + (a - prev.v[i]) * k);
  const lab = states[cur].lab;
  const lo = ease(f, states[cur].t + (cur === 0 ? 4 : 12), 8);
  let acc = 0;
  const lk = lock === undefined ? 0 : ease(f, lock, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: unit * 3, height: h, opacity: o }}>
      {v.map((a, i) => {
        const left = acc * unit;
        const w = a * unit;
        acc += a;
        if (w < 4) return null;
        const mid = left + w / 2;
        return (
          <div key={i}>
            <div style={{ position: 'absolute', left, top: 0, width: w, height: h, boxSizing: 'border-box', background: COLS[i], border: '4px solid #fff', borderRadius: i === 0 ? '18px 0 0 18px' : i === 2 || v[2] < 0.01 && i === 1 ? '0 18px 18px 0' : 0, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 56, fontWeight: 900 }}>
              {w > 60 && NAMES[i]}
            </div>
            {lab && lab[i] && <div style={{ position: 'absolute', left: mid - 150, width: 300, top: h + 10, textAlign: 'center', opacity: lo, color: COLS[i] }}><Tex tex={lab[i] as string} size={labSize} /></div>}
          </div>
        );
      })}
      {lock !== undefined && lk > 0 && (
        <svg style={{ position: 'absolute', left: v[0] * unit / 2 - 30, top: -78, opacity: lk, transform: `scale(${0.7 + 0.3 * lk})`, transformOrigin: '30px 70px' }} width={60} height={72} viewBox="0 0 60 72">
          <path d="M14 34 V22 a16 16 0 0 1 32 0 V34" stroke={C.ink} strokeWidth={7} fill="none" strokeLinecap="round" />
          <rect x={6} y={32} width={48} height={36} rx={9} fill={C.ink} />
          <circle cx={30} cy={50} r={5} fill="#fff" />
        </svg>
      )}
    </div>
  );
};

/** Chime at a frame. */
export const Chime: React.FC<{ at: number }> = ({ at: a }) => (
  <Sequence from={a} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
