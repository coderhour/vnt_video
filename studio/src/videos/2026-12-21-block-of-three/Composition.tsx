import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-21-block-of-three';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const VT = 'rgba(123, 97, 255, 0.14)';
const AMB = C.amber;
const RED = C.red;
const MET = '#8d9ab3';
const NEU = '#e8eaf1';
const LINE = '#cfd4e2';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
const tok = (p: string) => p.toLowerCase().split(/[^a-z0-9'-]+/).filter(Boolean);

/** Scene-relative frame of a spoken phrase in line i (word timing from the WAV, words.json). `skip` = which word of the phrase, `nth` = which occurrence. */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = tok(phrase);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;
const KK = vc('K');
const W = (t: string) => <span>{t}</span>;

// ---------- building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 56, color = C.ink, center = false,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

/** Right-aligned maths: the text ends at x. */
const EqR: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number }> = ({ x, y, start, end = INF, tex, size = 64 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x - 900, top: y, width: 900, textAlign: 'right', whiteSpace: 'nowrap', opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} />
    </div>
  );
};

type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 48, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : '4px solid transparent', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number; color?: string }> = ({ x, y, w, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: color, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

/** A group that fades in at `from` and out at `to`; after `dimAt` it stays at 45%. */
const Win: React.FC<{ from?: number; to?: number; dimAt?: number; children: React.ReactNode }> = ({ from = 0, to = INF, dimAt = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8)) * (1 - 0.55 * ease(f, dimAt, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number; end?: number }> = ({ x, y, value, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: value.length > 2 ? 100 : 120, fontWeight: 900, transform: `scale(${s})`, opacity: 1 - ease(f, end - 8, 8), boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** A bracket spanning x1..x2 at height y (ticks point to the cells), label on the far side. */
const Br: React.FC<{ x1: number; x2: number; y: number; label: React.ReactNode; start: number; end?: number; color?: string; above?: boolean; dashed?: boolean; size?: number; lc?: string }> = ({
  x1, x2, y, label, start, end = INF, color = VIO, above = false, dashed = false, size = 48, lc,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 14);
  const w = (x2 - x1) * p;
  const tick = above ? { top: y, height: 20 } : { top: y - 14, height: 20 };
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: 1 - ease(f, end - 7, 7), pointerEvents: 'none' }}>
      <div style={{ position: 'absolute', left: x1, top: y, width: w, height: 0, borderTop: `7px ${dashed ? 'dashed' : 'solid'} ${color}`, borderRadius: 4 }} />
      <div style={{ position: 'absolute', left: x1, width: 7, background: color, borderRadius: 3, ...tick, top: above ? y : y - 14 }} />
      <div style={{ position: 'absolute', left: x1 + w - 7, width: 7, background: color, borderRadius: 3, ...tick, top: above ? y : y - 14 }} />
      <div style={{ position: 'absolute', left: (x1 + x2) / 2 - 420, width: 840, textAlign: 'center', top: above ? y - 66 : y + 14, fontSize: size, fontWeight: 900, color: lc ?? color, whiteSpace: 'nowrap', opacity: ease(f, start + 6, 8) }}>{label}</div>
    </div>
  );
};

type Cl = { t: string; s: number; grey?: boolean; dashed?: boolean; color?: string; ghost?: boolean };
/** A row of digit cells; each appears at its own frame. */
const Cells: React.FC<{ x: number; y: number; items: Cl[]; w?: number; h?: number; gap?: number; size?: number; end?: number }> = ({ x, y, items, w = 100, h = 90, gap = 10, size = 60, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <>
      {items.map((c, i) => {
        if (f < c.s) return null;
        const p = pop(f, c.s);
        return (
          <div key={i} style={{ position: 'absolute', left: x + i * (w + gap), top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900,
            background: c.grey ? '#f1f2f6' : c.ghost ? 'transparent' : '#fff', color: c.color ?? (c.grey || c.ghost ? MET : C.ink), border: c.ghost ? 'none' : `5px ${c.dashed ? 'dashed' : 'solid'} ${c.grey ? '#b5bbca' : LINE}`,
            transform: `scale(${Math.min(1, p)})`, opacity: ease(f, c.s, 6) * (1 - ease(f, end - 7, 7)) * (c.ghost ? 0.5 : 1) }}>
            {c.t}
          </div>
        );
      })}
    </>
  );
};
const cx = (x: number, i: number, w = 100, gap = 10) => x + i * (w + gap);

// ---------- question card and choice chips ----------
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF }) => {
  const f = useCurrentFrame();
  const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      What is the {mk(m1, <>smallest positive whole number <Tex tex="n" size={sz} /></>)} such that <Tex tex={T`\dfrac{1}{n}`} size={sz} /> has a {mk(m2, <>repeating block of exactly <Tex tex="3" size={sz} /> digits</>)}?
    </div>
  );
};
const CHOICES = ['3', '7', '11', '13', '27'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; start?: number; end?: number }> = ({ x, y, size, pulses = [], start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        return (
          <div key={i} style={{ position: 'relative', background: C.card, border: `4px solid ${p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 26px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${1 + 0.1 * p})` }}>
            <span style={{ color: VIO }}>{'ABCDE'[i]}</span> {c}
          </div>
        );
      })}
    </div>
  );
};

// ---------- the choice scoreboard ----------
const SX = 575, SWD = 130, SGAP = 30;
const Score: React.FC<{ y: number; slide?: number; vals: [number, string, number][]; shake?: number; greenAt?: number; end?: number }> = ({ y, slide = -1000, vals, shake = INF, greenAt = INF, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const sl = ease(f, slide, 30);
  const dy = (1 - sl) * 330;
  const sh = f >= shake && f < shake + 18 ? Math.sin((f - shake) * 2.2) * 9 * (1 - (f - shake) / 18) : 0;
  const first = vals.length ? Math.min(...vals.map((v) => v[2])) : INF;
  return (
    <div style={{ opacity: ease(f, slide, 8) * (1 - ease(f, end - 7, 7)) }}>
      {CHOICES.map((c, i) => {
        const v = vals.find((q) => q[0] === i);
        const g = i === 4 && f >= greenAt;
        const bad = i < 4 && v && f >= v[2];
        const gp = g ? pop(f, greenAt) : 1;
        return (
          <div key={c}>
            <div style={{ position: 'absolute', left: SX + i * (SWD + SGAP), top: y + dy, width: SWD, boxSizing: 'border-box', textAlign: 'center', padding: '4px 0', borderRadius: 18, fontSize: 52, fontWeight: 900, whiteSpace: 'nowrap',
              background: g ? OK : '#fff', color: g ? '#fff' : bad ? RED : C.ink, border: `5px solid ${g ? OK : bad ? RED : LINE}`, boxShadow: '0 4px 14px rgba(30,40,80,0.08)',
              transform: `translateX(${bad ? sh : 0}px) scale(${g ? 1 + 0.12 * Math.max(0, Math.min(1, gp)) : 1})` }}>
              {c}{g ? ' ✓' : ''}
            </div>
            {v && f >= v[2] && (
              <div style={{ position: 'absolute', left: SX + i * (SWD + SGAP), top: y + dy + 82, width: SWD, textAlign: 'center', fontSize: 56, fontWeight: 900, color: v[1].startsWith('+') ? OK : RED, transform: `scale(${Math.min(1, pop(f, v[2]))})` }}>{v[1].replace('+', '')}</div>
            )}
          </div>
        );
      })}
      {first < INF && (
        <div style={{ position: 'absolute', left: 60, top: y + dy + 88, width: SX - 90, textAlign: 'right', fontSize: 48, fontWeight: 800, color: MET, opacity: ease(f, first, 10) }}>block length:</div>
      )}
    </div>
  );
};

// ---------- the remainder ladder (sideways: one column per rung, digit tape on top) ----------
type Rung = { div?: string; rem: string; digit: string; dS: number; rS: number; gS?: number };
const TY = 290, DY = 470, RY = 600;
const chipBox = (extra: React.CSSProperties): React.CSSProperties => ({ position: 'absolute', transform: 'translateX(-50%)', whiteSpace: 'nowrap', borderRadius: 20, padding: '2px 22px', fontSize: 52, fontWeight: 900, background: '#fff', border: `5px solid ${LINE}`, ...extra });
const Ladder: React.FC<{ x0: number; cw: number; n: string; nS: number; rungs: Rung[]; loopS?: number; ghost?: string[]; end?: number; dy?: number; tag?: [string, number]; from?: number; loopEnd?: number }> = ({
  x0, cw, n, nS, rungs, loopS = INF, ghost = [], end = INF, dy = 0, tag, from = 0, loopEnd = INF,
}) => {
  const f = useCurrentFrame();
  if (f >= end || f < from - 1) return null;
  const col = (i: number) => x0 + i * cw;
  const last = rungs.length;
  const lp = ease(f, loopS, 26);
  const o = ease(f, from, 10) * (1 - ease(f, end - 8, 8));
  const sx = col(0), ex = col(last);
  const pth = `M ${ex} ${RY + dy + 80} C ${ex} ${RY + dy + 190}, ${sx} ${RY + dy + 190}, ${sx} ${DY + dy + 80}`;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o }}>
      <div style={{ position: 'absolute', left: col(0) - 60, top: TY + dy + 8, width: 120, textAlign: 'center', fontSize: 64, fontWeight: 900, opacity: ease(f, nS, 8) }}>0.</div>
      <div style={{ ...chipBox({ left: col(0), top: DY + dy, background: VIO, color: '#fff', border: `5px solid ${VIO}` }), opacity: ease(f, nS, 8), transform: `translateX(-50%) scale(${Math.min(1, pop(f, nS))})` }}>1 ÷ {n}</div>
      {rungs.map((r, i) => {
        const x = col(i + 1);
        const green = i === last - 1 && r.rem === '1';
        return (
          <div key={i}>
            {r.div !== undefined && f >= r.dS && (
              <>
                <div style={{ ...chipBox({ left: x, top: DY + dy }), opacity: ease(f, r.dS, 6), transform: `translateX(-50%) scale(${Math.min(1, pop(f, r.dS))})` }}>{r.div}</div>
                <div style={{ position: 'absolute', left: x - 30, top: DY + dy + 66, width: 60, textAlign: 'center', fontSize: 56, fontWeight: 900, color: MET, opacity: ease(f, r.rS, 8) }}>↓</div>
              </>
            )}
            {f >= r.rS && (
              <div style={{ ...chipBox({ left: x, top: RY + dy, borderColor: green ? OK : GRN, background: green ? OK : '#fff', color: green ? '#fff' : C.ink }), opacity: ease(f, r.rS, 6), transform: `translateX(-50%) scale(${Math.min(1, pop(f, r.rS))})` }}>{r.rem}</div>
            )}
            {f >= (r.gS ?? r.rS) && (
              <div style={{ position: 'absolute', left: x - 50, top: TY + dy, width: 100, height: 90, boxSizing: 'border-box', borderRadius: 18, background: '#fff', border: `5px solid ${LINE}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 60, fontWeight: 900, transform: `scale(${Math.min(1, pop(f, r.gS ?? r.rS))})` }}>{r.digit}</div>
            )}
          </div>
        );
      })}
      {ghost.map((g, j) => f >= loopS + 8 + j * 6 && (
        <div key={j} style={{ position: 'absolute', left: col(last + 1 + j) - 50, top: TY + dy, width: 100, height: 90, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 60, fontWeight: 900, color: MET, opacity: 0.55 * ease(f, loopS + 8 + j * 6, 8) }}>{g}</div>
      ))}
      {loopS < INF && (
        <svg style={{ position: 'absolute', left: 0, top: 0, opacity: 1 - ease(f, loopEnd - 7, 7) }} width={1920} height={1080}>
          <path d={pth} fill="none" stroke={OK} strokeWidth={9} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - lp} />
          {lp > 0.95 && <polygon points={`${sx},${DY + dy + 74} ${sx - 18},${DY + dy + 104} ${sx + 18},${DY + dy + 104}`} fill={OK} />}
        </svg>
      )}
      {tag && <Label x={(sx + ex) / 2} y={RY + dy + 150} start={tag[1]} end={loopEnd} size={52} color={OK} weight={900}>{tag[0]}</Label>}
    </div>
  );
};
/** A bracket over tape columns a..b (1-based rung columns) of a ladder. */
const LBr = ({ x0, cw, a, b, label, start, end, dy = 0, color = VIO }: { x0: number; cw: number; a: number; b: number; label: string; start: number; end?: number; dy?: number; color?: string }) => (
  <Br x1={x0 + a * cw - 58} x2={x0 + b * cw + 58} y={TY + dy + 106} label={label} start={start} end={end} color={color} />
);

// ---------- intro ----------
const digits97 = (() => {
  let r = 1, s = '';
  for (let i = 0; i < 96; i++) { r *= 10; s += String(Math.floor(r / 97)); r %= 97; }
  return s;
})();
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const n = Math.max(0, Math.min(96, Math.ceil(((f - 53) / (wf(scene, 0, 'ninety-six') - 53)) * 96)));
  const flag = wf(scene, 0, 'repeats');
  const long = digits97 + digits97 + digits97;
  return (
    <>
      <div style={{ position: 'absolute', left: 160, top: 300, opacity: ease(f, 4, 10) }}><Tex tex={T`\dfrac{1}{97}`} size={190} /></div>
      <Label x={160} y={190} center={false} start={wf(scene, 0, 'adele')} size={52} color={VIO} weight={900}>Adele</Label>
      <div style={{ position: 'absolute', left: 640, top: 340, width: 1240, height: 70, overflow: 'hidden', opacity: ease(f, wf(scene, 0, 'one', 0), 10), WebkitMaskImage: 'linear-gradient(90deg, transparent, #000 8%, #000 92%, transparent)' }}>
        <div style={{ position: 'absolute', left: 0, top: 0, whiteSpace: 'nowrap', fontSize: 40, fontWeight: 800, letterSpacing: 8, color: MET, filter: f > 56 ? 'blur(1.4px)' : 'none', transform: `translateX(${-Math.max(0, f - 53) * 26 + 40}px)` }}>0.{long}</div>
      </div>
      <div style={{ position: 'absolute', left: 640, top: 450, fontSize: 64, fontWeight: 900, opacity: ease(f, 53, 8), whiteSpace: 'nowrap' }}>
        digits: <span style={{ color: n >= 96 ? OK : C.ink }}>{Math.max(1, n)}</span>
      </div>
      <Chip x={640} y={590} start={flag} color={OK} size={72}>repeats!</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pulses = [wf(scene, 3, 'three'), wf(scene, 3, 'seven'), wf(scene, 3, 'eleven'), wf(scene, 3, 'thirteen'), wf(scene, 3, 'twenty-seven')];
  return (
    <>
      <div style={{ position: 'absolute', left: 1450, top: 620, opacity: 1 - ease(f, 20, 25), transform: `scale(${1 - 0.4 * ease(f, 20, 25)})` }}><Tex tex={T`\dfrac{1}{97}`} size={150} /></div>
      <QCard y={150} w={1800} sz={58} m1={wf(scene, 1, 'smallest')} m2={wf(scene, 2, 'repeating')} />
      <ChoiceRow x={120} y={470} size={64} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const one = wf(scene, 0, 'zero point one one one');
  const d0 = wf(scene, 0, 'point one', 1);
  const X = 880;
  const items: Cl[] = [d0, wf(scene, 0, 'one one one', 0), wf(scene, 0, 'one one one', 1), wf(scene, 0, 'one one one', 2) + 4, wf(scene, 0, 'one one one', 2) + 10, wf(scene, 0, 'one one one', 2) + 16].map((s) => ({ t: '1', s }));
  return (
    <>
      <QCard w={1800} sz={48} y={150} />
      <ChoiceRow x={60} y={395} size={48} />
      <Label x={100} y={500} center={false} start={wf(scene, 0, 'three')} size={56} weight={900} color={VIO}>What “exactly 3” means</Label>
      <EqSplit x={100} y={575} size={56} parts={[[T`\dfrac{1}{9} =`, wf(scene, 0, 'one over nine')], [T`0.111\ldots`, one]]} />
      <Cells x={X} y={575} items={items} w={90} gap={10} />
      <Br x1={cx(X, 0, 90) } x2={cx(X, 0, 90) + 90} y={680} label="shortest block" start={wf(scene, 0, 'repeating')} />
      {/* L2 */}
      <Br x1={cx(X, 0, 90)} x2={cx(X, 2, 90) + 90} y={558} above dashed label="111 repeats too" start={wf(scene, 1, 'repeats')} color={MET} end={INF} />
      <Chip x={100} y={760} start={wf(scene, 1, 'just one digit', 2)} color={MET} soft size={52}>9: block of 1 digit ✗ (not 3)</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={150} />
    <ChoiceRow x={60} y={430} size={48} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const RuleScene: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const f = useCurrentFrame();
  const slide = wf(scene, 0, 'each choice');
  const rec = wf(scene, 1, 'write a zero');
  const pulse = (s: number) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - s) / 24)));
  const pr = [wf(scene, 1, 'remainder'), wf(scene, 1, 'write a zero'), wf(scene, 1, 'divide')];
  const labs = ['remainder', 'write a 0', 'divide'];
  const xs = [330, 920, 1500];
  const loopS = wf(scene, 1, 'back to one');
  const lp = ease(f, loopS, 26);
  const X0 = 300, CWD = 330;
  return (
    <>
      <Score y={135} slide={slide} vals={[[0, '1', wf(scene, 2, 'one-digit')]]} />
      <Chip x={960} y={470} center start={wf(scene, 0, 'remainders')} end={L2} color={GRN} soft size={56}>watch only the remainders</Chip>
      {/* L2: the one-rung recipe */}
      <Win from={L2} to={L3}>
        {labs.map((l, i) => (
          <div key={l} style={{ position: 'absolute', left: xs[i], top: 400, transform: `translateX(-50%) scale(${1 + 0.1 * pulse(pr[i])})`, opacity: ease(f, rec, 10), whiteSpace: 'nowrap', background: '#fff', border: `5px solid ${pulse(pr[i]) > 0.05 ? VIO : LINE}`, borderRadius: 20, padding: '4px 30px', fontSize: 56, fontWeight: 900 }}>{l}</div>
        ))}
        {[0, 1].map((i) => <div key={i} style={{ position: 'absolute', left: (xs[i] + xs[i + 1]) / 2 - 30, top: 405, fontSize: 60, fontWeight: 900, color: MET, opacity: ease(f, rec, 10) }}>→</div>)}
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          <path d={`M ${xs[2]} 482 C ${xs[2]} 620, ${xs[0]} 620, ${xs[0]} 482`} fill="none" stroke={OK} strokeWidth={9} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - lp} />
          {lp > 0.95 && <polygon points={`${xs[0]},478 ${xs[0] - 18},508 ${xs[0] + 18},508`} fill={OK} />}
        </svg>
        <Label x={960} y={625} start={loopS} size={56} color={OK} weight={900}>back to 1 → digits start over</Label>
      </Win>
      {/* L3: the ladder for 3 */}
      <Ladder from={L3} x0={X0} cw={CWD} n="3" nS={wf(scene, 2, 'three')} rungs={[{ div: '10 ÷ 3', rem: '1', digit: '3', dS: wf(scene, 2, 'ten'), rS: wf(scene, 2, 'remainder one', 1) }]}
        loopS={wf(scene, 2, 'one step')} ghost={['3', '3', '…']} />
      <LBr x0={X0} cw={CWD} a={1} b={1} label="1 digit" start={wf(scene, 2, 'one-digit')} />
    </>
  );
};

const MoreScene: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 2), L3 = at(scene, 3);
  const x0 = 170, cw = 270;
  const w1 = (i: number, p: string, skip = 0, nth = 0) => wf(scene, i, p, skip, 0, nth);
  const r7: Rung[] = [
    { div: '10', rem: '3', digit: '1', dS: w1(0, 'ten'), rS: w1(0, 'three') },
    { div: '30', rem: '2', digit: '4', dS: w1(0, 'thirty'), rS: w1(0, 'two') },
    { div: '20', rem: '6', digit: '2', dS: w1(0, 'twenty'), rS: w1(0, 'six') },
    { div: '60', rem: '4', digit: '8', dS: w1(1, 'sixty'), rS: w1(1, 'four') },
    { div: '40', rem: '5', digit: '5', dS: w1(1, 'forty'), rS: w1(1, 'five') },
    { div: '50', rem: '1', digit: '7', dS: w1(1, 'fifty'), rS: w1(1, 'one') },
  ];
  const r11: Rung[] = [
    { div: '10', rem: '10', digit: '0', dS: w1(2, 'ten'), rS: w1(2, 'ten', 0, 1) },
    { div: '100', rem: '1', digit: '9', dS: w1(2, 'one hundred'), rS: w1(2, 'leaves one', 1) },
  ];
  const rs13 = ['ten', 'nine', 'twelve', 'three', 'four'].map((w) => w1(3, w));
  rs13.push(w1(3, 'then one', 1));
  const r13: Rung[] = [['10', '0'], ['9', '7'], ['12', '6'], ['3', '9'], ['4', '2'], ['1', '3']].map(([rem, digit], i) => ({ rem, digit, dS: INF, rS: rs13[i] }));
  const sc: [number, string, number][] = [[0, '1', -50], [1, '6', w1(1, 'six')], [2, '2', w1(2, 'two')], [3, '6', w1(3, 'six')]];
  return (
    <>
      <Score y={135} slide={-1000} vals={sc} />
      <Ladder x0={x0} cw={cw} n="7" nS={w1(0, 'seven')} rungs={r7} loopS={w1(1, 'one')} end={L2} />
      <LBr x0={x0} cw={cw} a={1} b={6} label="6 digits" start={w1(1, 'six')} end={L2} />
      <Ladder from={L2} x0={x0} cw={cw} n="11" nS={w1(2, 'eleven')} rungs={r11} loopS={w1(2, 'leaves one', 1)} ghost={['0', '9', '…']} end={L3} />
      <LBr x0={x0} cw={cw} a={1} b={2} label="2 digits" start={w1(2, 'two digits', 0)} end={L3} />
      <Ladder from={L3} x0={x0} cw={cw} n="13" nS={w1(3, 'thirteen')} rungs={r13} loopS={w1(3, 'then one', 1)} />
      <LBr x0={x0} cw={cw} a={1} b={6} label="6 digits" start={w1(3, 'six')} />
    </>
  );
};

const Sol27: SceneComponent = ({ scene }) => {
  const L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5);
  const f = useCurrentFrame();
  const w = (i: number, p: string, skip = 0, nth = 0) => wf(scene, i, p, skip, 0, nth);
  const x0 = 470, cw = 340, dy = -10;
  const end6 = lineEnd(scene, 5);
  const rungs: Rung[] = [
    { div: '10 ÷ 27', rem: '10', digit: '0', dS: w(0, 'ten'), rS: w(0, 'leaves ten', 1) },
    { div: '100 ÷ 27', rem: '19', digit: '3', dS: w(1, 'one hundred'), rS: w(1, 'nineteen') },
    { div: '190 ÷ 27', rem: '1', digit: '7', dS: w(2, 'one hundred ninety'), rS: w(2, 'remainder one', 1) },
  ];
    // digits drop in as they are spoken (0 at "zero", 3 at "three", 7 at "seven")
  rungs[0].gS = w(0, 'is zero');
  rungs[1].gS = w(1, 'is three', 1);
  rungs[2].gS = w(2, 'is seven', 1);
  const sc: [number, string, number][] = [[0, '1', -50], [1, '6', -50], [2, '2', -50], [3, '6', -50], [4, '+3', w(2, 'three')]];
  return (
    <>
      <Score y={135} slide={-1000} vals={sc} shake={w(4, 'fail')} greenAt={L6} />
      <Ladder x0={x0} cw={cw} n="27" nS={w(0, 'twenty-seven')} rungs={rungs} loopS={w(2, 'back to one')} dy={dy} tag={['3 steps', w(2, 'three steps')]} loopEnd={L4} />
      <Eq x={90} y={600} start={w(3, 'one over')} end={L6} tex={T`\dfrac{1}{27} = 0.\overline{037}`} size={64} />
      <Br x1={x0 + cw - 58} x2={x0 + 3 * cw + 58} y={TY + dy + 106} label="3 digits" start={w(3, 'seven')} />
      {/* L6: the answer */}
      <Label x={960} y={725} start={wf(scene, 5, 'choice')} size={72} color={OK} weight={900}>Choice E</Label>
      <Confetti x={SX + 4 * (SWD + SGAP) + 65} y={170} start={L6} seed={27} />
      <Chime start={end6} />
      <div style={{ display: 'none' }}>{f}{L6}</div>
    </>
  );
};

// ---------- solution 2 ----------
const KBox: React.FC<{ x: number; y: number; start: number; end?: number; label?: boolean; scale?: number }> = ({ x, y, start, end = INF, label = true, scale = 1 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = Math.min(1, pop(f, start));
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 220, height: 110, boxSizing: 'border-box', transformOrigin: '0 0', transform: `scale(${p * scale})`, opacity: 1 - ease(f, end - 8, 8), background: VT, border: `8px solid ${VIO}`, borderRadius: 24, display: 'flex', gap: 12, alignItems: 'center', justifyContent: 'center' }}>
      {[0, 1, 2].map((i) => <div key={i} style={{ width: 52, height: 64, background: '#fff', borderRadius: 12, border: `3px solid ${LINE}` }} />)}
      {label && <div style={{ position: 'absolute', left: 0, width: 220, top: -64, textAlign: 'center', fontSize: 52, fontWeight: 900, fontStyle: 'italic', color: VIO }}>K</div>}
    </div>
  );
};

const Nines: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  const f = useCurrentFrame();
  const AY = 300, BY = 500, P = 880, BW = 250;
  const kS = [wf(scene, 0, 'block k'), wf(scene, 0, 'block k', 1), wf(scene, 0, 'block k', 1, 8)];
  const bS = wf(scene, 1, 'thousand');
  const slideS = wf(scene, 1, 'jumps');
  const sl = ease(f, slideS, 30);
  const cancel = wf(scene, 2, 'cancel');
  const aBoxX = [900, 1150, 1400];
  const bX = (j: number) => 900 + j * BW - BW * sl;
  const tailEnd = cancel + 4;
  return (
    <>
      <Chip x={60} y={150} start={0} end={L2} color={VIO} soft size={52}>smaller n, not a choice?</Chip>
      <Win from={0} to={L4}>
        {/* row A: 1/n = 0.[K][K][K]… */}
        <EqR x={812} y={AY - 14} start={wf(scene, 1, 'number n', 1)} tex={T`\dfrac{1}{n} =`} end={tailEnd + 200} />
        <div style={{ position: 'absolute', left: P - 52, top: AY + 20, fontSize: 64, fontWeight: 900, opacity: ease(f, wf(scene, 0, 'right after'), 8) }}>0.</div>
        {aBoxX.map((x, i) => <KBox key={i} x={x} y={AY} start={kS[i] ?? kS[2]} end={tailEnd + 6} />)}
        <Label x={1650} y={AY + 20} center={false} size={64} start={wf(scene, 0, 'the point')} end={tailEnd + 6}>…</Label>
        {/* row B: 1000 × 1/n = [K].[K][K][K]… */}
        <EqR x={640} y={BY - 14} start={bS} tex={T`1000 \times \dfrac{1}{n} =`} />
        <div style={{ position: 'absolute', left: 0, top: 0 }} />
        <div style={{ position: 'absolute', left: P - 52, top: BY + 20, fontSize: 64, fontWeight: 900, opacity: f >= bS ? ease(f, bS, 8) * (1 - ease(f, slideS, 8)) : 0 }}>0</div>
        <div style={{ position: 'absolute', left: P - 4, top: BY + 20, fontSize: 64, fontWeight: 900, opacity: ease(f, bS, 8) }}>.</div>
        {[0, 1, 2, 3].map((j) => {
          const hide = j >= 1 && f >= tailEnd;
          return f >= bS && !(hide && f > tailEnd + 6) && (
            <div key={j} style={{ opacity: hide ? 1 - ease(f, tailEnd, 6) : 1 }}>
              <KBox x={bX(j)} y={BY} start={bS} />
            </div>
          );
        })}
        <Label x={1650} y={BY + 20} center={false} size={64} start={slideS + 30} end={tailEnd + 6}>…</Label>
        {/* row 3: 999/n = K */}
        
      </Win>
      <EqR x={960} y={676} start={wf(scene, 2, 'nine hundred ninety-nine')} end={L4 + 20} tex={T`\dfrac{999}{n} =`} />
      <KBox x={980} y={680} start={wf(scene, 2, 'equals k')} end={L4 + 20} label={false} />
      {/* L4 */}
      <EqSplit x={960} y={290} center size={110} parts={[[T`n \times ${KK} =`, wf(scene, 3, 'n times k')], [T`999`, wf(scene, 3, 'nine hundred ninety-nine')]]} />
      <Chip x={960} y={520} center start={wf(scene, 3, 'divide')} color={VIO} size={72}><span style={{ fontStyle: 'italic' }}>n</span> divides 999</Chip>
    </>
  );
};

const Divisors: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 2), L4 = at(scene, 3);
  const f = useCurrentFrame();
  const d = ['1', '3', '9', '27', '37', '111', '333', '999'];
  const ds = [wf(scene, 1, 'one'), wf(scene, 1, 'three'), wf(scene, 1, 'nine'), wf(scene, 1, 'twenty-seven'), wf(scene, 1, 'thirty-seven'), wf(scene, 1, 'eleven', 0, -22), wf(scene, 1, 'thirty-three', 0, -22), wf(scene, 1, 'nine', 0, 0, 1)];
  const g27 = wf(scene, 3, 'twenty-seven');
  const t3 = wf(scene, 2, 'one digit');
  const one11 = wf(scene, 2, 'one over one');
  return (
    <>
      <EqSplit x={960} y={200} center size={96} parts={[[T`999 =`, wf(scene, 0, 'nine hundred ninety-nine')], [T`27`, wf(scene, 0, 'twenty-seven')], [T`\times 37`, wf(scene, 0, 'thirty-seven', 0, -12)]]} />
      <div style={{ position: 'absolute', left: 0, top: 500, width: 1920, display: 'flex', justifyContent: 'center', gap: 28 }}>
        {d.map((v, i) => {
          const g = i === 3 && f >= g27;
          return (
            <div key={v} style={{ position: 'relative', opacity: ease(f, ds[i], 6), transform: `scale(${Math.min(1, pop(f, ds[i]))})` }}>
              <div style={{ background: g ? OK : '#fff', color: g ? '#fff' : C.ink, border: `5px solid ${g ? OK : i === 4 && f >= wf(scene, 3, 'thirty-seven') ? AMB : LINE}`, borderRadius: 999, padding: '4px 26px', fontSize: 60, fontWeight: 900, boxShadow: g ? `0 0 ${14 + 12 * Math.sin(f / 5)}px ${OK}` : '0 4px 14px rgba(30,40,80,0.10)' }}>{v}</div>
              {i === 0 && f >= one11 && f < L4 && (
                <div style={{ position: 'absolute', left: '50%', top: -150, transform: 'translateX(-50%)', opacity: ease(f, one11, 8) * (1 - ease(f, L4 - 7, 7)), whiteSpace: 'nowrap' }}><Tex tex={T`\dfrac{1}{1} = 1`} size={56} /></div>
              )}
              {i === 1 && f >= t3 && f < L4 && (
                <>
                  <div style={{ position: 'absolute', left: -4, top: 88, width: 'calc(200% + 32px)', height: 8, borderRadius: 4, background: MET, opacity: ease(f, t3, 10) * (1 - ease(f, L4 - 7, 7)) }} />
                  <div style={{ position: 'absolute', left: 'calc(100% + 14px)', top: 108, transform: 'translateX(-50%)', whiteSpace: 'nowrap', fontSize: 52, fontWeight: 900, color: MET, opacity: ease(f, t3, 10) * (1 - ease(f, L4 - 7, 7)) }}>block: 1 digit</div>
                </>
              )}
              {i === 3 && f >= g27 && (
                <div style={{ position: 'absolute', left: '50%', top: -84, transform: 'translateX(-50%)', whiteSpace: 'nowrap', fontSize: 52, fontWeight: 900, color: OK, opacity: ease(f, g27, 8) }}>smallest left</div>
              )}
              {i === 4 && f >= wf(scene, 3, 'zero point') && (
                <div style={{ position: 'absolute', left: '50%', top: 125, transform: 'translateX(-50%)', whiteSpace: 'nowrap', opacity: ease(f, wf(scene, 3, 'zero point'), 8) }}><Tex tex={T`\dfrac{1}{37} = 0.027027\ldots`} size={56} /></div>
              )}
              {i === 4 && f >= wf(scene, 3, 'bigger') && (
                <div style={{ position: 'absolute', left: '50%', top: 255, transform: 'translateX(-50%)', whiteSpace: 'nowrap', fontSize: 52, fontWeight: 900, color: AMB, opacity: ease(f, wf(scene, 3, 'bigger'), 8) }}>but bigger</div>
              )}
            </div>
          );
        })}
      </div>
    </>
  );
};

const Twos: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const f = useCurrentFrame();
  void f;
  const X = 420;
  const six = wf(scene, 0, 'then sixes');
  const items: Cl[] = [
    { t: '1', s: wf(scene, 0, 'point one', 1), grey: true, dashed: true },
    { t: '6', s: six + 4 }, { t: '6', s: six + 14 }, { t: '6', s: six + 24 }, { t: '…', s: six + 34, ghost: true },
  ];
  return (
    <>
      <Win from={0} to={L3}>
        <Chip x={100} y={160} start={wf(scene, 0, 'twos')} color={VIO} soft size={56}>2</Chip>
        <Chip x={230} y={160} start={wf(scene, 0, 'fives')} color={VIO} soft size={56}>5</Chip>
        <Label x={380} y={168} center={false} start={wf(scene, 0, 'delay')} size={56} color={VIO} weight={900}>only delay the start</Label>
        <EqSplit x={160} y={400} size={64} parts={[[T`\dfrac{1}{6} =`, wf(scene, 0, 'one over six')], [T`0.`, wf(scene, 0, 'zero point')]]} />
        <Cells x={X} y={395} items={items} w={100} gap={10} />
        <Label x={X + 50} y={325} start={wf(scene, 0, 'point one', 1)} size={48} color={MET}>late start</Label>
        <Br x1={X + 110} x2={X + 210} y={505} label="1 digit" start={wf(scene, 0, 'forever')} />
        {/* L2 */}
        <EqSplit x={100} y={610} size={64} parts={[[W('× 2 or × 5:'), wf(scene, 1, 'never')], [W('same block length,'), wf(scene, 1, 'length')], [<span key="b">bigger <i>n</i></span>, wf(scene, 1, 'bigger')]]} />
        <Chip x={960} y={720} center start={wf(scene, 1, 'twenty-seven', 0, -10)} color={OK} size={60}>nothing below 27</Chip>
      </Win>
      {/* L3 */}
      <Chip x={960} y={280} center start={L3} color={VIO} size={60}>When to use it</Chip>
      <Label x={960} y={430} start={wf(scene, 2, 'to be sure')} size={60} weight={900} w={1500}><div style={{ textAlign: 'center' }}>to prove nothing outside the choices beats them</div></Label>
      <div style={{ display: 'none' }}>{L2}</div>
    </>
  );
};

// ---------- traps ----------
const TCard: React.FC<{ x: number; y: number; w: number; h: number; hdr: string; start: number; hdrS: number; dimAt: number; end: number; children: React.ReactNode }> = ({ x, y, w, h, hdr, start, hdrS, dimAt, end, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = ease(f, start, 10) * (1 - 0.55 * ease(f, dimAt, 8)) * (1 - ease(f, end - 8, 8));
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: o }}>
      <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }} />
      <Chip x={x + 24} y={y + 20} start={hdrS} color={RED} size={52}>{hdr}</Chip>
      {children}
    </div>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const L5 = L(5);
  const dg = (s: string[], st: number[]): Cl[] => s.map((t, i) => ({ t, s: st[i] }));
  const cw = 80, ch = 84;
  const rowTape = (x: number, y: number, digs: string[], st: number[], label: string, ls: number, endT: number) => (
    <>
      <Cells x={x} y={y} items={dg(digs, st)} w={cw} h={ch} gap={10} size={56} />
      <Br x1={x} x2={x + digs.length * (cw + 10) - 10} y={y + ch + 20} label={label} start={ls} color={RED} end={endT} />
    </>
  );
  const w = (i: number, p: string, sk = 0, nth = 0) => wf(scene, i, p, sk, 0, nth);
  const bS = w(2, 'one four two eight five seven');
  const dD = w(4, 'zero seven six nine two three');
  return (
    <>
      {/* A: 3 */}
      <TCard x={60} y={150} w={900} h={700} hdr="A  3" start={0} hdrS={w(0, 'three')} dimAt={L(2)} end={L5}>
        <EqSplit x={100} y={300} size={64} parts={[[T`999 \div 3 = 333`, w(0, 'divides')], [<span key="ok" style={{ color: OK, fontSize: 52, fontWeight: 900 }}>✓ divides</span>, w(0, 'nine hundred ninety-nine')]]} />
        <EqSplit x={100} y={470} size={64} parts={[[T`\dfrac{1}{3} =`, w(1, 'one over three')], [T`0.`, w(1, 'zero point')]]} />
        <Cells x={330} y={470} items={[{ t: '3', s: w(1, 'zero point three', 2) }, { t: '3', s: w(1, 'repeating') - 6 }, { t: '3', s: w(1, 'repeating') }, { t: '…', s: w(1, 'repeating') + 8, ghost: true }]} w={90} h={90} gap={10} size={56} />
        <Br x1={330} x2={420} y={595} label="1 digit, not 3" start={w(1, 'one digit')} color={RED} />
      </TCard>
      {/* B: 7 */}
      <TCard x={990} y={150} w={870} h={220} hdr="B  7" start={L(2)} hdrS={w(2, 'seven')} dimAt={L(3)} end={L5}>
        {rowTape(1230, 168, ['1', '4', '2', '8', '5', '7'], [0, 1, 2, 3, 4, 5].map((i) => bS + i * 11), '6 digits', w(2, 'six digits'), INF)}
      </TCard>
      {/* C: 11 */}
      <TCard x={990} y={395} w={870} h={220} hdr="C  11" start={L(3)} hdrS={w(3, 'eleven')} dimAt={L(4)} end={L5}>
        {rowTape(1230, 413, ['0', '9'], [w(3, 'zero'), w(3, 'nine')], '2 digits', w(3, 'two digits'), INF)}
      </TCard>
      {/* D: 13 */}
      <TCard x={990} y={640} w={870} h={220} hdr="D  13" start={L(4)} hdrS={w(4, 'thirteen')} dimAt={L5} end={L5}>
        {rowTape(1230, 658, ['0', '7', '6', '9', '2', '3'], [dD, w(4, 'seven'), dD + 36, dD + 47, dD + 58, dD + 67], '6 digits', w(4, 'six digits'), INF)}
      </TCard>
      {/* L6 */}
      <Chip x={960} y={170} center start={w(5, 'seven')} color={VIO} soft size={56}>7 and 13</Chip>
      <Chip x={1330} y={170} start={w(5, 'six nines')} color={VIO} size={56}>six nines</Chip>
      <EqSplit x={960} y={290} center size={64} parts={[[T`999999 \div 7 = 142857`, w(5, 'nine hundred ninety-nine', 0, 0)]]} />
      <EqSplit x={960} y={410} center size={64} parts={[[T`999999 \div 13 = 76923`, w(5, 'thousand nine', 1)]]} />
      <Eq x={960} y={560} center start={w(5, 'not three nines')} tex={T`\textcolor{#8a91a0}{999}`} size={96} />
      <Strike x={850} y={612} w={220} start={w(5, 'not three nines') + 8} color={MET} />
      <Label x={960} y={700} start={w(5, 'not three nines')} size={56} color={RED} weight={900}>not 3 nines</Label>
    </>
  );
};

// ---------- variant ----------
const VQ: React.FC<{ sz: number; y: number; w: number }> = ({ sz, y, w }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 60, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      Smallest <Tex tex="n" size={sz} /> so that <Tex tex={T`\dfrac{1}{n}`} size={sz} /> has a repeating block of exactly <Tex tex="4" size={sz} /> digits?
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => {
  const s = wf(scene, 0, 'repeating');
  const X = 600;
  return (
    <>
      <VQ sz={58} y={160} w={1800} />
      <EqSplit x={330} y={470} size={64} parts={[[T`\dfrac{1}{n} = 0.`, s]]} />
      <Cells x={X} y={470} items={[0, 1, 2, 3].map((i) => ({ t: '?', s: s + i * 6, dashed: true, grey: true }))} w={110} gap={20} size={60} />
      <Br x1={X} x2={X + 4 * 130 - 20} y={585} label="4 digits" start={wf(scene, 0, 'four')} />
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VQ sz={52} y={160} w={1250} />
    <div style={{ position: 'absolute', left: 80, top: 420 }}><Tex tex={T`\dfrac{1}{n} = 0.`} size={64} /></div>
    <Cells x={450} y={430} items={[0, 1, 2, 3].map(() => ({ t: '?', s: 0, dashed: true, grey: true }))} w={110} gap={20} size={60} />
    <Br x1={450} x2={450 + 4 * 130 - 20} y={545} label="4 digits" start={0} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5);
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const end = at(scene, 4) + 46; // chime only
  const X = 700;
  const dv = ['1', '3', '9', '11', '33', '99'];
  const dS = dv.map((_, i) => w(3, 'divisors', 0, i * 6));
  const strikeS = w(3, 'ninety-nine', 0, 0);
  const t6 = [w(5, 'zero', 0), w(5, 'zero', 0, 8), w(5, 'nine', 0, 6), w(5, 'nine', 0, 12)];
  void f;
  return (
    <>
      {/* L1 */}
      <EqSplit x={100} y={160} size={64} end={L5} parts={[[T`4 \text{ digits} \rightarrow`, w(0, 'four')], [T`9999`, w(0, 'nine thousand')]]} />
      <Chip x={100} y={280} start={w(0, 'without')} end={at(scene, 1)} color={VIO} soft size={52}><span><i>n</i> (without 2s and 5s) divides 9999</span></Chip>
      {/* L2 */}
      <EqSplit x={100} y={160 + 120} size={64} end={L3} parts={[[T`9999 =`, w(1, 'nine thousand')], [T`99`, w(1, 'ninety-nine', 0, 0, 1)], [T`\times 101`, w(1, 'one hundred one', 0, 0)]]} />
      {/* L3: 1- and 2-digit blocks fit into 4 */}
      <Win from={L3} to={L4}>
        <Cells x={X} y={430} items={[0, 1, 2, 3].map(() => ({ t: '', s: L3, dashed: true, grey: true }))} w={110} gap={20} />
        <Br x1={X} x2={X + 4 * 130 - 20} y={415} above label="4 digits" start={w(2, 'into four')} />
        <Br x1={X} x2={X + 110} y={560} label="1" start={w(2, 'one', 0)} color={GRN} size={48} />
        <Br x1={X + 130} x2={X + 240} y={560} label="" start={w(2, 'one', 0, 6)} color={GRN} />
        <Br x1={X + 260} x2={X + 370} y={560} label="" start={w(2, 'one', 0, 12)} color={GRN} />
        <Br x1={X + 390} x2={X + 500} y={560} label="" start={w(2, 'one', 0, 18)} color={GRN} />
        <Br x1={X} x2={X + 240} y={670} label="2" start={w(2, 'two')} color={AMB} />
        <Br x1={X + 260} x2={X + 500} y={670} label="" start={w(2, 'two', 0, 8)} color={AMB} />
        <EqSplit x={100} y={770} size={64} parts={[[W('1- or 2-digit blocks →'), w(2, 'those')], [<span key="d"><i>n</i> divides 99</span>, w(2, 'ninety-nine', 0, 0, 0)]]} />
      </Win>
      {/* L4: cross out the divisors of 99 */}
      <Win from={L4} to={L6}>
        <Label x={960} y={400} start={w(3, 'divisors')} size={56} color={MET} weight={900}>divisors of 99</Label>
        <div style={{ position: 'absolute', left: 0, top: 480, width: 1920, display: 'flex', justifyContent: 'center', gap: 24 }}>
          {dv.map((v, i) => (
            <div key={v} style={{ position: 'relative', opacity: ease(f, dS[i], 6), transform: `scale(${Math.min(1, pop(f, dS[i]))})` }}>
              <div style={{ background: '#f1f2f6', color: MET, border: `5px solid ${LINE}`, borderRadius: 999, padding: '4px 26px', fontSize: 60, fontWeight: 900 }}>{v}</div>
              <Strike x={-6} y={42} w={90 + 10 * v.length} start={strikeS + i * 4} color={MET} />
            </div>
          ))}
        </div>
        <Chip x={960} y={650} center start={w(3, 'smallest')} end={L5} color={VIO} soft size={56}>smallest left = ?</Chip>
        <Chip x={960} y={650} center start={L5} color={OK} size={72}>101 ✓</Chip>
        <Confetti x={1560} y={300} start={L5} seed={101} />
      </Win>
      <Badge x={1560} y={300} value="101" start={L5} end={L6 + 45} />
      <Chime start={end} />
      {/* L6 */}
      <EqSplit x={960} y={330} center size={72} parts={[[T`\dfrac{1}{101} =`, w(5, 'one over one hundred one', 2)], [T`0.00990099\ldots`, w(5, 'zero point')]]} />
      <Cells x={710} y={520} items={dg4(t6)} w={110} gap={20} />
      <Br x1={710} x2={710 + 4 * 130 - 20} y={635} label="4 digits" start={w(5, 'repeating')} />
    </>
  );
};
const dg4 = (t6: number[]): Cl[] => ['0', '0', '9', '9'].map((t, i) => ({ t, s: t6[i] }));

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  return (
    <>
      <Label x={960} y={200} start={wf(scene, 0, 'three-digit')} end={L2} size={72} weight={900} color={VIO}>3-digit block:</Label>
      <Label x={960} y={320} start={wf(scene, 0, 'without')} end={L2} size={72} weight={900}><span><i>n</i> without its 2s and 5s</span></Label>
      <Label x={960} y={440} start={wf(scene, 0, 'divides')} end={L2} size={72} weight={900} color={GRN}>divides 999</Label>
      <Label x={960} y={560} start={wf(scene, 0, 'but not')} end={L2} size={72} weight={900} color={RED}>but not 9</Label>
      <Chip x={960} y={400} center start={wf(scene, 1, 'divide')} end={wf(scene, 1, 'have fun', 0, -6)} color={GRN} soft size={72}>1 ÷ 41 = ?</Chip>
      <SignOff start={wf(scene, 1, 'have fun', 0, -6)} text="Have fun with it!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-rule': RuleScene,
  'sol1-more': MoreScene,
  'sol1-27': Sol27,
  'sol2-nines': Nines,
  'sol2-divisors': Divisors,
  'sol2-twos': Twos,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): a digit tape of three unknown blocks with a loop arrow. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Which', 'One', <span key="u" style={{ color: VIO }}>Loops?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 560, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 20 }}>
      <Tex tex={T`\dfrac{1}{n}`} size={110} />
      <div style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 14, marginBottom: 120 }}>
        <div style={{ fontSize: 76, fontWeight: 900 }}>0.</div>
        {[0, 1, 2].map((b) => (
          <div key={b} style={{ display: 'flex', gap: 4, padding: '10px 10px', border: `7px solid ${VIO}`, borderRadius: 18, background: VT }}>
            {[0, 1, 2].map((c) => <div key={c} style={{ width: 44, height: 70, background: '#fff', borderRadius: 10, fontSize: 56, fontWeight: 900, textAlign: 'center', lineHeight: '70px', color: VIO }}>?</div>)}
          </div>
        ))}
        <svg style={{ position: 'absolute', left: 90, top: 112, display: 'block' }} width={540} height={110} viewBox="0 0 540 110">
          <path d="M 455 6 C 455 100, 95 100, 95 26" fill="none" stroke={OK} strokeWidth={14} strokeLinecap="round" />
          <polygon points="95,2 69,38 121,38" fill={OK} />
        </svg>
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
