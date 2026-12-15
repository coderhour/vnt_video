import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-15-one-reroll-twenty';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = '#f5a524';
const SLATE = '#64748b';
const RED = C.red;
const MET = '#8d9ab3';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
const toks = (p: string) => p.toLowerCase().split(/\s+/).filter(Boolean);

/** Scene-relative frame of a spoken phrase (tokens as in words.json, hyphenated words stay one token) in line i. */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const tk = toks(phrase);
  let seen = 0;
  for (let k = 0; k + tk.length <= ws.length; k++) {
    if (tk.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" (nth ${nth}) not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const gc = (s: string | number) => T`\textcolor{#21c45d}{${s}}`;
const pc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
const ac = (s: string | number) => T`\textcolor{#f5a524}{${s}}`;
const tc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
const sc = (s: string | number) => T`\textcolor{#64748b}{${s}}`;
const W = (t: string) => <span style={{ fontSize: 50, fontWeight: 800 }}>{t}</span>;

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

type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 50, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 50, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

// ---------- answer badge + chime ----------
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
const AnsBadge: React.FC<{ x: number; y: number; tex: string; start: number }> = ({ x, y, tex, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <>
      <Confetti x={x} y={y} start={start} seed={12} />
      <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${s})`, background: OK, borderRadius: 60, padding: '10px 48px', boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)', whiteSpace: 'nowrap' }}>
        <Tex tex={tex} size={90} color="#fff" />
      </div>
    </>
  );
};

// ---------- dice ----------
const PIPS: Record<number, [number, number][]> = {
  1: [[1, 1]], 2: [[0, 0], [2, 2]], 3: [[0, 0], [1, 1], [2, 2]], 4: [[0, 0], [2, 0], [0, 2], [2, 2]],
  5: [[0, 0], [2, 0], [1, 1], [0, 2], [2, 2]], 6: [[0, 0], [0, 1], [0, 2], [2, 0], [2, 1], [2, 2]],
};
const Face: React.FC<{ n: number; size: number; ring?: string }> = ({ n, size, ring }) => {
  const pd = size * 0.17;
  const b = Math.max(3, size * 0.03);
  return (
    <div style={{ position: 'relative', width: size, height: size, boxSizing: 'border-box', borderRadius: size * 0.2, background: '#fff', border: `${b}px solid ${ring ?? '#cfd4e2'}`,
      boxShadow: ring ? `0 0 0 ${size * 0.05}px ${ring}66, 0 6px 16px rgba(30,40,80,0.15)` : '0 6px 16px rgba(30,40,80,0.15)' }}>
      {PIPS[n].map(([c, r], i) => (
        <div key={i} style={{ position: 'absolute', width: pd, height: pd, borderRadius: '50%', background: C.ink, left: size * (0.25 + 0.25 * c) - pd / 2 - b, top: size * (0.25 + 0.25 * r) - pd / 2 - b }} />
      ))}
    </div>
  );
};
const ReArrow: React.FC<{ size: number; color?: string }> = ({ size, color = RED }) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    <path d="M84 52 A34 34 0 1 1 70 24" stroke={color} strokeWidth={11} fill="none" strokeLinecap="round" />
    <polygon points="58,6 88,26 56,40" fill={color} />
  </svg>
);
/** A die that can change face (small pop), tumble (spin windows) and wear a ring. */
const TDie: React.FC<{ x: number; y: number; size: number; rest: number; changes?: [number, number][]; spin?: [number, number][]; ring?: string; ringTo?: number; start?: number; end?: number; label?: string; scale?: number }> = ({
  x, y, size, rest, changes = [], spin = [], ring, ringTo = INF, start = 0, end = INF, label, scale = 1,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  let face = rest;
  let pp = 0;
  for (const [a, v] of changes) if (f >= a) { face = v; pp = Math.sin(Math.PI * Math.min(1, (f - a) / 14)); }
  const sp = spin.find(([a, b]) => f >= a && f < b);
  let rot = 0;
  let blur = 0;
  if (sp) { face = ((Math.floor(f / 4) * 5 + 2) % 6) + 1; rot = (f - sp[0]) * 26; blur = 1.5; }
  const ringOn = ring && f < ringTo ? ring : undefined;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: size, height: size, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)) }}>
      <div style={{ transform: `scale(${Math.min(1.05, pop(f, start)) * scale * (1 + 0.12 * pp)}) rotate(${rot}deg)`, filter: blur ? `blur(${blur}px)` : undefined }}>
        <Face n={face} size={size} ring={ringOn} />
      </div>
      {label && <div style={{ position: 'absolute', top: size + 10, left: -20, width: size + 40, textAlign: 'center', fontSize: 48, fontWeight: 800, color: C.muted, whiteSpace: 'nowrap' }}>{label}</div>}
    </div>
  );
};
/** A tiny move icon: two dice (kept ones ringed, rerolled ones wobble with an arrow) + a label to the right. */
const Opt: React.FC<{ x: number; y: number; kind: 'keep' | 'one' | 'two'; start: number; end?: number; label: string }> = ({ x, y, kind, start, end = INF, label }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = ease(f, start, 8) * (1 - ease(f, end - 7, 7));
  const wob = (i: number) => `rotate(${Math.sin(f / 4 + i * 2) * 16}deg)`;
  const kept = [kind !== 'two', kind === 'keep'];
  const S = 84;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `translateY(${(1 - ease(f, start, 10)) * 14}px)`, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 26 }}>
      <div style={{ display: 'flex', gap: 16 }}>
        {[0, 1].map((i) => (
          <div key={i} style={{ position: 'relative', transform: kept[i] ? undefined : wob(i) }}>
            <Face n={i === 0 ? 4 : 3} size={S} ring={kept[i] ? VIO : undefined} />
            {!kept[i] && <div style={{ position: 'absolute', right: -22, top: -26 }}><ReArrow size={48} /></div>}
          </div>
        ))}
      </div>
      <div style={{ fontSize: 50, fontWeight: 800 }}>{label}</div>
    </div>
  );
};

// ---------- question card and the five choices ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m?: number[] }> = ({ x = 60, y = 150, w, sz, m = [] }) => {
  const f = useCurrentFrame();
  const g = (i: number) => (m[i] === undefined ? INF : m[i]);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.3, ...fadeUp(f, 0, 8) }}>
      Ana rolls {mk(g(0), 'two fair six-sided dice')}. After seeing them, she may {mk(g(1), 'reroll one die, both dice, or neither, but only once')}. She wins if {mk(g(2), 'the product of her final two numbers is at least 20')}. If she always makes the choice that gives her the {mk(g(3), 'best chance')}, what is the {mk(g(4), 'probability')} that she wins?
    </div>
  );
};
const CH = [T`\dfrac{2}{9}`, T`\dfrac{32}{81}`, T`\dfrac{49}{108}`, T`\dfrac{1}{2}`, T`\dfrac{55}{108}`];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; letters?: boolean; pulses?: number[]; greenAt?: number; start?: number; end?: number; hot?: [number, number, number][] }> = ({
  x, y, size, letters = true, pulses = [], greenAt = INF, start = 0, end = INF, hot = [],
}) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const h = hot.find(([, a, b]) => f >= a && f < b);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CH.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 4 && f >= greenAt;
        const isHot = h && h[0] === i;
        const gp = green ? pop(f, greenAt) : 1;
        const bc = green ? OK : isHot ? RED : p > 0.05 ? VIO : 'transparent';
        return (
          <div key={i} style={{ whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 12, background: green ? OK : isHot ? '#fff0f0' : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${bc}`, borderRadius: 18, padding: '6px 22px', fontWeight: 800,
            boxShadow: '0 4px 14px rgba(30,40,80,0.08)', opacity: h && !isHot ? 0.4 : 1, transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            {letters && <span style={{ fontSize: 48, fontWeight: 900, color: green ? '#fff' : isHot ? RED : VIO }}>{'ABCDE'[i]}</span>}
            <Tex tex={c} size={size} color={green ? '#fff' : C.ink} />
            {green && <span style={{ fontSize: 56 }}>✓</span>}
          </div>
        );
      })}
    </div>
  );
};

// ---------- the 6x6 roll grid ----------
type Paint = { color: string; at: number; text?: string; textAt?: number } | null;
const catOf = (r: number, c: number, T_ = 20): 'G' | 'P' | 'A' | 'S' => {
  const m = Math.max(r, c);
  if (r * c >= T_) return 'G';
  if (m >= 5) return 'P';
  if (m === 4) return 'A';
  return 'S';
};
const Grid: React.FC<{ x: number; y: number; cell?: number; paint?: (r: number, c: number) => Paint; prod?: boolean; start?: number; end?: number; pulse?: [number, number, number] }> = ({
  x, y, cell = 90, paint = () => null, prod = true, start = 0, end = INF, pulse,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = ease(f, start, 10) * (1 - ease(f, end - 7, 7));
  const g = 5;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 7 * cell, height: 7 * cell, opacity: o }}>
      <div style={{ position: 'absolute', left: 0, top: 0, width: cell - g, height: cell - g, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, color: C.muted }}>×</div>
      {[1, 2, 3, 4, 5, 6].map((k) => (
        <div key={k}>
          <div style={{ position: 'absolute', left: k * cell, top: 0, width: cell - g, height: cell - g, borderRadius: 14, background: '#e9ecf5', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900 }}>{k}</div>
          <div style={{ position: 'absolute', left: 0, top: k * cell, width: cell - g, height: cell - g, borderRadius: 14, background: '#e9ecf5', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900 }}>{k}</div>
        </div>
      ))}
      {[1, 2, 3, 4, 5, 6].flatMap((r) => [1, 2, 3, 4, 5, 6].map((c) => {
        const p = paint(r, c);
        const on = p && f >= p.at;
        const e = p ? ease(f, p.at, 8) : 0;
        const txt = p && p.text !== undefined && f >= (p.textAt ?? 0) ? p.text : prod ? String(r * c) : '';
        const ps = pulse && pulse[0] === r && pulse[1] === c ? 1 + 0.22 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulse[2]) / 22))) : 1;
        return (
          <div key={`${r},${c}`} style={{ position: 'absolute', left: c * cell, top: r * cell, width: cell - g, height: cell - g, boxSizing: 'border-box', borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center',
            background: on ? p.color : '#fff', border: `3px solid ${on ? p.color : C.line}`, opacity: on ? 0.55 + 0.45 * e : 1, transform: `scale(${ps})`, zIndex: ps > 1 ? 2 : 0,
            fontSize: 48, fontWeight: 800, color: on ? '#fff' : '#a3a9b8' }}>
            {txt}
          </div>
        );
      }))}
    </div>
  );
};

// ---------- legend ----------
type LRow = { color: string; parts: [React.ReactNode, number][] };
const Legend: React.FC<{ x: number; y: number; rows: LRow[]; gap?: number; end?: number }> = ({ x, y, rows, gap = 78, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: 1 - ease(f, end - 7, 7) }}>
      {rows.map((r, i) => {
        const s0 = r.parts[0][1];
        if (f < s0) return null;
        return (
          <div key={i} style={{ position: 'absolute', left: 0, top: i * gap, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 18, opacity: ease(f, s0, 8), transform: `translateX(${(1 - ease(f, s0, 10)) * -20}px)` }}>
            <div style={{ width: 48, height: 48, borderRadius: 12, background: r.color, flex: 'none' }} />
            {r.parts.map(([n, s], k) => (
              <span key={k} style={{ display: 'inline-block', opacity: ease(f, s, 8), fontSize: 50, fontWeight: 800 }}>{n}</span>
            ))}
          </div>
        );
      })}
    </div>
  );
};

// ---------- die-face tiles (what the rerolled die can show) ----------
type TS = 'n' | 'g' | 'x';
const FaceTiles: React.FC<{ x: number; y: number; appear: number; ev: Record<number, [number, TS][]>; end?: number }> = ({ x, y, appear, ev, end = INF }) => {
  const f = useCurrentFrame();
  if (f < appear || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, appear, 8) * (1 - ease(f, end - 7, 7)) }}>
      {[1, 2, 3, 4, 5, 6].map((k) => {
        let st: TS = 'n';
        let best = -1;
        for (const [a, s] of ev[k]) if (f >= a && a >= best) { st = s; best = a; }
        const slide = 1 - ease(f, appear + (k - 1) * 3, 12);
        return (
          <div key={k} style={{ position: 'absolute', left: x + (k - 1) * 130 - slide * (k - 1) * 100, top: y, width: 112, height: 112, boxSizing: 'border-box', borderRadius: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900,
            background: st === 'g' ? OK : st === 'x' ? '#e6e8ef' : '#fff', color: st === 'g' ? '#fff' : st === 'x' ? '#a3a9b8' : C.ink, border: `4px solid ${st === 'g' ? OK : '#cfd4e2'}`, opacity: ease(f, appear + (k - 1) * 3, 8) }}>
            {k}
          </div>
        );
      })}
    </div>
  );
};

const GCOL: Record<string, string> = { G: OK, P: VIO, A: AMB, S: SLATE };
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const t20 = wf(scene, 0, 'twenty');
  const g = wf(scene, 0, 'guess');
  return (
    <>
      <TDie x={460} y={300} size={220} rest={4} label="die 1" />
      <TDie x={730} y={300} size={220} rest={3} label="die 2" />
      <Chip x={1060} y={350} start={t20} color={VIO} soft size={68}>product ≥ 20?</Chip>
      <Chip x={460} y={690} start={4} color={AMB} soft size={56}><ReArrow size={60} color={AMB} />1 reroll</Chip>
      <Chip x={1130} y={690} start={g} color={VIO} size={64}>Guess!</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const pulses = [0, 1, 2, 3, 4].map(() => wf(scene, 3, 'here'));
  return (
    <>
      <TDie x={lerp(460, 60, k)} y={lerp(300, 150, k)} size={lerp(220, 100, k)} rest={4} />
      <TDie x={lerp(730, 190, k)} y={lerp(300, 150, k)} size={lerp(220, 100, k)} rest={3} />
      <Opt x={400} y={150} kind="keep" start={wf(scene, 1, 'neither')} label="keep both" />
      <Opt x={880} y={150} kind="one" start={wf(scene, 1, 'one')} label="reroll one" />
      <Opt x={1360} y={150} kind="two" start={wf(scene, 1, 'both')} label="reroll both" />
      <QCard y={290} w={1800} sz={50} m={[wf(scene, 0, 'two fair'), wf(scene, 1, 'reroll'), wf(scene, 2, 'product'), wf(scene, 3, 'best'), wf(scene, 3, 'probability')]} />
      <ChoiceRow x={120} y={620} size={56} start={10} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Eye: React.FC = () => (
  <svg width={76} height={52} viewBox="0 0 76 52">
    <path d="M4 26 Q38 -8 72 26 Q38 60 4 26 Z" fill="#fff" stroke={VIO} strokeWidth={5} />
    <circle cx={38} cy={26} r={11} fill={VIO} />
  </svg>
);
const MoveCard: React.FC<{ x: number; y: number; start: number; kind: 'keep' | 'one' | 'two'; label: string }> = ({ x, y, start, kind, label }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: x, top: y, width: 590, height: 140, boxSizing: 'border-box', borderRadius: 28, background: '#fff', border: `5px solid ${VIO}`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) }} />
      <Opt x={x + 34} y={y + 26} kind={kind} start={start} label={label} />
    </>
  );
};
const Asked: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  return (
    <>
      <QCard w={1800} sz={48} y={150} />
      <ChoiceRow x={60} y={445} size={48} />
      <Chip x={60} y={585} start={wf(scene, 0, 'looks')} end={L2} color={VIO} soft size={52}><Eye />She looks first</Chip>
      <Label x={60} y={590} center={false} size={52} weight={900} color={GRN} start={L2 + 4}>best move for each roll → overall chance</Label>
      <MoveCard x={60} y={700} kind="keep" start={wf(scene, 0, 'keep')} label="keep both" />
      <MoveCard x={665} y={700} kind="one" start={wf(scene, 0, 'reroll')} label="reroll one" />
      <MoveCard x={1270} y={700} kind="two" start={wf(scene, 0, 'reroll', 0, 0, 1)} label="reroll both" />
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={150} />
    <ChoiceRow x={60} y={680} size={48} />
    <Countdown scene={scene} seconds={5} x={1630} y={560} tick={TICK} />
  </>
);

// ---------- solution 1: the rolls that already win ----------
const SolWins: SceneComponent = ({ scene }) => {
  const R2: Record<string, number> = {
    '4,5': wf(scene, 1, 'five'), '4,6': wf(scene, 1, 'six'), '5,5': wf(scene, 1, 'five', 0, 0, 2), '5,6': wf(scene, 1, 'six', 0, 0, 1), '6,6': wf(scene, 1, 'six', 0, 0, 3),
    '5,4': wf(scene, 1, 'both'), '6,4': wf(scene, 1, 'both', 0, 6), '6,5': wf(scene, 1, 'both', 0, 12),
  };
  const paint = (r: number, c: number): Paint => (R2[`${r},${c}`] !== undefined ? { color: OK, at: R2[`${r},${c}`] } : null);
  return (
    <>
      <Grid x={100} y={170} cell={90} paint={paint} />
      <Label x={820} y={170} center={false} size={64} weight={900} start={0}>Already a win?</Label>
      <Label x={820} y={250} center={false} size={50} weight={700} color={C.muted} start={wf(scene, 0, 'already')}>product 20 or more</Label>
      <Legend x={820} y={340} rows={[{ color: OK, parts: [[<>keep both</>, wf(scene, 0, 'keeps')]] }]} />
      <Chip x={820} y={450} start={wf(scene, 1, 'eight')} color={OK} size={64}>8 rolls</Chip>
    </>
  );
};

// ---------- solution 1: the best move for the other rolls ----------
const SolMoves: SceneComponent = ({ scene }) => {
  const A = (i: number, w: string, n = 0) => wf(scene, i, w, 0, 0, n);
  const tapp = A(1, 'needs');
  const ev: Record<number, [number, TS][]> = { 1: [], 2: [], 3: [], 4: [], 5: [], 6: [] };
  for (let k = 1; k <= 6; k++) ev[k].push([tapp, 'n']);
  const six1 = A(1, 'six');
  ev[4].push([A(1, 'four'), 'g']); ev[5].push([A(1, 'five'), 'g']); ev[6].push([six1, 'g']);
  [1, 2, 3].forEach((k) => ev[k].push([six1 + 10, 'x']));
  const c5 = A(2, 'five') + 6;
  for (let k = 1; k <= 6; k++) ev[k].push([c5, 'n']);
  ev[4].push([A(2, 'four'), 'g']); ev[5].push([A(2, 'five', 1), 'g']); ev[6].push([A(2, 'six'), 'g']);
  [1, 2, 3].forEach((k) => ev[k].push([A(2, 'six') + 10, 'x']));
  const c4 = A(2, 'four', 1) + 6;
  for (let k = 1; k <= 6; k++) ev[k].push([c4, 'n']);
  ev[5].push([A(2, 'five', 2), 'g']); ev[6].push([A(2, 'six', 1), 'g']);
  [1, 2, 3, 4].forEach((k) => ev[k].push([A(2, 'six', 1) + 10, 'x']));
  const c3 = A(3, 'three') + 6;
  for (let k = 1; k <= 6; k++) ev[k].push([c3, 'x']);
  const L4 = at(scene, 3), L5 = at(scene, 4);
  const paint = (r: number, c: number): Paint => (catOf(r, c) === 'G' ? { color: OK, at: 0 } : null);
  const rr = A(0, 'rerolls');
  return (
    <>
      <Grid x={60} y={170} cell={72} prod={false} paint={paint} />
      <EqSplit x={700} y={165} parts={[[T`36 - 8 =`, A(0, 'thirty-six')], [T`28`, A(0, 'twenty-eight')], [W('rolls left'), A(0, 'rolls')]]} />
      <TDie x={700} y={290} size={150} rest={6} changes={[[A(2, 'five'), 5], [A(2, 'four', 1), 4], [A(3, 'three'), 3]]} spin={[[A(4, 'rerolling'), INF]]} ring={VIO} ringTo={A(4, 'rerolling')} start={A(0, 'keeps')} />
      <TDie x={900} y={290} size={150} rest={1} spin={[[rr, INF]]} start={rr - 4} />
      <Eq x={1500} y={120} start={A(1, 'half')} tex={T`6 \to \dfrac{1}{2}`} size={64} color={OK} />
      <Eq x={1500} y={300} start={A(2, 'half')} tex={T`5 \to \dfrac{1}{2}`} size={64} color={OK} />
      <Eq x={1500} y={480} start={A(2, 'third')} tex={T`4 \to \dfrac{1}{3}`} size={64} color={AMB} />
      <Eq x={1500} y={680} start={A(3, 'short')} tex={T`\leq 3 \to 0`} size={64} color={SLATE} />
      <FaceTiles x={700} y={475} appear={tapp} ev={ev} end={L5} />
      <EqSplit x={700} y={620} end={c4} parts={[[T`3 \text{ of } 6 =`, A(1, 'three')], [T`\dfrac{1}{2}`, A(1, 'half')]]} />
      <EqSplit x={700} y={620} end={L4} parts={[[T`2 \text{ of } 6 =`, A(2, 'five', 2)], [T`\dfrac{1}{3}`, A(2, 'third')]]} />
      <EqSplit x={700} y={640} end={L5} parts={[[T`3 \times 6 = 18`, A(3, 'three', 1)]]} />
      <Chip x={1230} y={640} start={A(3, 'eighteen')} end={L5} color={RED} soft size={52}>18 &lt; 20</Chip>
      <EqSplit x={700} y={620} parts={[[T`8 \text{ of } 36 =`, A(4, 'eight')], [T`\dfrac{2}{9}`, A(4, 'two')]]} />
    </>
  );
};

// ---------- solution 1: compare ----------
const SolCompare: SceneComponent = ({ scene }) => {
  const A = (w: string, n = 0) => wf(scene, 0, w, 0, 0, n);
  return (
    <>
      <Eq x={290} y={260} center start={A('keeping')} tex={T`\dfrac{1}{2}`} size={84} color={OK} />
      <Label x={545} y={290} size={80} weight={900} start={A('beats')}>&gt;</Label>
      <Eq x={800} y={260} center start={A('one')} tex={T`\dfrac{1}{3} = \dfrac{3}{9}`} size={84} color={AMB} />
      <Label x={1090} y={290} size={80} weight={900} start={A('two')}>&gt;</Label>
      <Eq x={1330} y={260} center start={A('two')} tex={T`\dfrac{2}{9}`} size={84} color={SLATE} />
      <Label x={1570} y={290} size={80} weight={900} start={A('smaller')}>&gt;</Label>
      <Eq x={1730} y={275} center start={A('smaller')} tex={T`0`} size={84} color={SLATE} />
      <Label x={545} y={520} size={56} weight={800} color={GRN} start={A('four')} w={900}>keep the 4, 5 or 6</Label>
      <Label x={1330} y={520} size={56} weight={800} color={SLATE} start={A('smaller')} w={760}>smaller dice: reroll both</Label>
    </>
  );
};

// ---------- solution 1: the groups ----------
const SolGroups: SceneComponent = ({ scene }) => {
  const A = (i: number, w: string, n = 0, off = 0) => wf(scene, i, w, 0, off, n);
  const at_: Record<string, number> = {};
  const set = (cells: [number, number][], f0: number) => cells.forEach(([r, c], i) => { at_[`${r},${c}`] = f0 + i * 0; });
  // purple: 6 with 1..3 then mirror
  [1, 2, 3].forEach((k) => { at_[`6,${k}`] = A(0, ['one', 'two', 'three'][k - 1]); at_[`${k},6`] = A(0, 'both', 0, 4 * k); });
  [1, 2, 3].forEach((k) => { at_[`5,${k}`] = A(1, ['one', 'two', 'three'][k - 1]); at_[`${k},5`] = A(1, 'six', 0, 4 * k); });
  [1, 2, 3, 4].forEach((k) => { at_[`4,${k}`] = A(2, ['one', 'two', 'three', 'four'][k - 1], k === 4 ? 1 : 0); });
  [1, 2, 3].forEach((k) => { at_[`${k},4`] = A(2, 'makes', 0, 4 * k); });
  for (let r = 1; r <= 3; r++) for (let c = 1; c <= 3; c++) at_[`${r},${c}`] = A(3, 'three', 1) + (r - 1) * 14 + (c - 1) * 3;
  void set;
  const paint = (r: number, c: number): Paint => {
    if (catOf(r, c) === 'G') return { color: OK, at: 0 };
    const t = at_[`${r},${c}`];
    return t === undefined ? null : { color: GCOL[catOf(r, c)], at: t };
  };
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  return (
    <>
      <Grid x={100} y={170} cell={90} paint={paint} pulse={[4, 4, A(2, 'four', 1)]} />
      <Legend x={820} y={180} gap={80} rows={[
        { color: OK, parts: [[<>keep both</>, 2]] },
        { color: VIO, parts: [[<>keep the 6</>, A(0, 'six')], [<> or 5</>, A(1, 'five')]] },
        { color: AMB, parts: [[<>keep the 4</>, A(2, 'four')]] },
        { color: SLATE, parts: [[<>reroll both</>, A(3, 'both')]] },
      ]} />
      <EqSplit x={820} y={560} end={L2} parts={[[T`6`, A(0, 'six', 1)], [W('rolls'), A(0, 'rolls', 1)]]} />
      <EqSplit x={820} y={560} end={L3} parts={[[T`6 + 6 =`, A(1, 'more')], [T`12`, A(1, 'twelve')], [W('rolls'), A(1, 'rolls')], [W('each'), A(1, 'each')], [T`\dfrac{1}{2}`, A(1, 'half')]]} />
      <EqSplit x={820} y={560} end={L4} parts={[[T`7`, A(2, 'seven')], [W('rolls'), A(2, 'rolls')], [W('each'), A(2, 'each')], [T`\dfrac{1}{3}`, A(2, 'third')]]} />
      <EqSplit x={820} y={560} parts={[[T`3 \times 3 =`, A(3, 'three', 1, 4)], [T`9`, A(3, 'nine')], [W('rolls, each'), A(3, 'rolls')], [T`\dfrac{2}{9}`, A(3, 'two')]]} />
    </>
  );
};

// ---------- solution 1: the total ----------
const SolTotal: SceneComponent = ({ scene }) => {
  const A = (i: number, w: string, n = 0, off = 0) => wf(scene, i, w, 0, off, n);
  const paint = (r: number, c: number): Paint => ({ color: GCOL[catOf(r, c)], at: 0 });
  const end = lineEnd(scene, 3);
  const L4 = at(scene, 3);
  return (
    <>
      <ChoiceRow x={60} y={715} size={48} greenAt={L4 + 4} />
      <Grid x={60} y={160} cell={60} prod={false} paint={paint} />
      <EqSplit x={640} y={140} parts={[[gc('8'), A(0, 'eight')], [W('sure wins'), A(0, 'sure')]]} />
      <EqSplit x={1100} y={140} parts={[[pc(T`12 \times`), A(0, 'twelve')], [pc(T`\dfrac{1}{2}`), A(0, 'one')], [pc('= 6'), A(0, 'six')]]} />
      <EqSplit x={640} y={320} parts={[[ac(T`7 \times`), A(1, 'seven')], [ac(T`\dfrac{1}{3}`), A(1, 'one')], [ac(T`= \dfrac{7}{3}`), A(1, 'seven', 1)]]} />
      <EqSplit x={1100} y={320} parts={[[sc(T`9 \times`), A(1, 'nine')], [sc(T`\dfrac{2}{9}`), A(1, 'two')], [sc('= 2'), A(1, 'two', 1)]]} />
      <EqSplit x={640} y={510} parts={[[T`8 + 6 + 2 + \dfrac{7}{3}`, A(2, 'altogether')], [T`= \dfrac{55}{3}`, A(2, 'fifty-five')]]} />
      <EqSplit x={1290} y={510} parts={[[T`\dfrac{55}{3} \div 36`, A(2, 'thirty-six')], [T`= \dfrac{55}{108}`, L4 + 4]]} lastColor={OK} />
      <AnsBadge x={1680} y={330} tex={T`\dfrac{55}{108}`} start={L4 + 4} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: score the grid ----------
const Sol2: SceneComponent = ({ scene }) => {
  const A = (i: number, w: string, n = 0, off = 0) => wf(scene, i, w, 0, off, n);
  const txt: Record<string, [string, number]> = {
    G: ['18', A(2, 'eighteen')], P: ['9', A(2, 'nine')], A: ['6', A(3, 'six')], S: ['4', A(3, 'four')],
  };
  const paint = (r: number, c: number): Paint => {
    const k = catOf(r, c);
    return { color: GCOL[k], at: 0, text: txt[k][0], textAt: txt[k][1] };
  };
  const ghost = (): Paint => ({ color: OK, at: 0, text: '18', textAt: 0 });
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 4), L5 = at(scene, 5), L7 = at(scene, 7);
  const gs = A(5, 'grid');
  return (
    <>
      <Label x={960} y={380} size={90} weight={900} start={0} end={A(0, 'draw') + 8}>Score the grid</Label>
      <Grid x={100} y={170} cell={90} paint={paint} start={A(0, 'draw')} />
      <Grid x={100} y={170} cell={90} paint={ghost} start={gs} end={A(5, 'eighteen') + 30} />
      <Label x={830} y={190} center={false} size={64} weight={900} start={A(0, 'points')} end={L2}>points out of 18</Label>
      <Label x={830} y={290} center={false} size={50} weight={700} color={C.muted} start={A(0, 'six')} end={L2}>6 × 6 grid</Label>
      <EqSplit x={830} y={170} end={L3} parts={[[T`\dfrac{1}{2} \cdot 18 = 9`, A(1, 'half')]]} />
      <EqSplit x={830} y={350} end={L3} parts={[[T`\dfrac{1}{3} \cdot 18 = 6`, A(1, 'third')]]} />
      <EqSplit x={830} y={530} end={L3} parts={[[T`\dfrac{2}{9} \cdot 18 = 4`, A(1, 'two')]]} />
      <EqSplit x={830} y={190} end={L4} color={VIO} parts={[[T`\dfrac{1}{2} \text{ of } 18`, A(2, 'half')], [T`= 9`, A(2, 'nine')]]} />
      <EqSplit x={830} y={370} end={L4} color={AMB} parts={[[T`\dfrac{1}{3} \text{ of } 18`, A(3, 'third')], [T`= 6`, A(3, 'six')]]} />
      <EqSplit x={830} y={550} end={L4} color={SLATE} parts={[[T`\dfrac{2}{9} \text{ of } 18`, A(3, 'two')], [T`= 4`, A(3, 'four')]]} />
      <EqSplit x={830} y={170} end={L5} color={OK} parts={[[T`8 \times 18`, A(4, 'eight')]]} />
      <EqSplit x={830} y={250} end={L5} color={VIO} parts={[[T`12 \times 9`, A(4, 'twelve')]]} />
      <EqSplit x={830} y={330} end={L5} color={AMB} parts={[[T`7 \times 6`, A(4, 'seven')]]} />
      <EqSplit x={830} y={410} end={L5} color={SLATE} parts={[[T`9 \times 4`, A(4, 'nine')]]} />
      <EqSplit x={830} y={520} end={L5} parts={[[T`\text{total} = 330`, A(4, 'make')], [W('points'), A(4, 'points')]]} />
      <EqSplit x={830} y={200} end={L7} parts={[[T`36 \times 18`, A(5, 'thirty-six')], [T`= 648`, A(5, 'six', 0, 0)]]} />
      <EqSplit x={830} y={350} end={L7} parts={[[T`\dfrac{330}{648}`, A(6, 'three')], [T`= \dfrac{55}{108}`, A(6, 'fifty-five')]]} lastColor={OK} />
      <Win from={A(7, 'when', 0, 2)}>
        <div style={{ position: 'absolute', left: 830, top: 220, width: 1020, boxSizing: 'border-box', background: '#fff', border: `6px solid ${GRN}`, borderRadius: 30, padding: '20px 36px', fontSize: 56, fontWeight: 800, lineHeight: 1.3, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
          <span style={{ color: GRN }}>Pick the grid:</span><br />whole numbers, not fractions
        </div>
      </Win>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const A = (i: number, w: string, n = 0, off = 0) => wf(scene, i, w, 0, off, n);
  const L = (i: number) => at(scene, i);
  const hot: [number, number, number][] = [[0, 0, L(1)], [1, L(1), L(3)], [2, L(3), L(5)], [3, L(5), INF]];
  const lit = (r: number, c: number): Paint => (catOf(r, c) === 'G' ? { color: OK, at: A(0, 'only') } : null);
  const bwin = (r: number, c: number): Paint => (catOf(r, c) === 'G' ? { color: OK, at: 0 } : { color: SLATE, at: A(1, 'miss') });
  const slate = (r: number, c: number): Paint => {
    const k = catOf(r, c);
    if (k === 'G') return { color: OK, at: 0 };
    if (k === 'P') return { color: VIO, at: A(3, 'bigger') };
    if (k === 'A') return { color: AMB, at: A(3, 'bigger') };
    return { color: SLATE, at: A(4, 'three'), text: '0', textAt: A(4, 'lose') };
  };
  const dieAt = A(2, 'throws');
  const cross = A(2, 'away');
  return (
    <>
      <ChoiceRow x={60} y={150} size={48} hot={hot} />
      {/* A */}
      <Card x={60} y={290} w={1800} h={530} start={0} end={L(1)} />
      <Grid x={110} y={330} cell={64} prod={false} paint={lit} start={0} end={L(1)} />
      <Label x={700} y={350} center={false} size={52} color={RED} start={A(0, 'never')} end={L(1)}>she never rerolls</Label>
      <EqSplit x={700} y={470} end={L(1)} parts={[[T`\dfrac{8}{36}`, A(0, 'eight')], [T`= \dfrac{2}{9}`, A(0, 'eight', 0, 14)]]} />
      {/* B */}
      <Card x={60} y={290} w={1800} h={530} start={L(1)} end={L(3)} />
      <Chip x={110} y={340} start={A(1, 'rerolling')} end={L(3)} color={RED} soft size={52}>reroll both after every miss</Chip>
      <Grid x={110} y={440} cell={52} prod={false} paint={bwin} start={L(1)} end={L(3)} />
      <EqSplit x={680} y={470} end={L(3)} size={58} parts={[[T`\dfrac{2}{9}`, A(2, 'two')], [T`+ \dfrac{7}{9}`, A(2, 'seven')], [T`\times \dfrac{2}{9}`, A(2, 'times')], [T`= \dfrac{32}{81}`, A(2, 'ninths', 1)]]} />
      <Label x={1440} y={330} size={52} color={RED} start={dieAt} end={L(3)} w={600}>throw away</Label>
      <TDie x={1330} y={420} size={140} rest={6} ring={VIO} start={dieAt} end={L(3)} />
      <TDie x={1530} y={420} size={140} rest={5} ring={VIO} start={dieAt} end={L(3)} />
      <Win from={cross} to={L(3)}>
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
          {[1330, 1530].map((x0) => (
            <g key={x0} stroke={RED} strokeWidth={14} strokeLinecap="round">
              <line x1={x0 - 10} y1={410} x2={x0 + 150} y2={570} />
              <line x1={x0 + 150} y1={410} x2={x0 - 10} y2={570} />
            </g>
          ))}
        </svg>
      </Win>
      {/* C */}
      <Card x={60} y={290} w={1800} h={530} start={L(3)} end={L(5)} />
      <Chip x={110} y={340} start={A(3, 'always')} end={L(5)} color={RED} soft size={52}>always keep the bigger die</Chip>
      <Grid x={110} y={440} cell={52} prod={false} paint={slate} start={L(3)} end={L(5)} />
      {/* C, line 5 */}
      <Chip x={680} y={470} start={A(4, 'three')} end={L(5)} color={SLATE} soft size={52}>both dice 3 or less</Chip>
      <Chip x={680} y={570} start={A(4, 'twenty')} end={L(5)} color={RED} soft size={52}>can't reach 20</Chip>
      <EqSplit x={680} y={670} end={L(5)} parts={[[W('9 rolls'), A(4, 'nine')], [T`\to 0`, A(4, 'lose')]]} color={RED} />
      <EqSplit x={1130} y={650} size={56} end={L(5)} color={RED} parts={[[T`\dfrac{55}{3} - 2 = \dfrac{49}{3}`, A(4, 'two')]]} />
      {/* D */}
      <Card x={60} y={290} w={1800} h={400} start={L(5)} />
      <Chip x={110} y={340} start={A(5, 'tempting')} color={RED} soft size={52}>a tempting round number</Chip>
      <EqSplit x={110} y={480} parts={[[T`\dfrac{1}{2}`, A(5, 'half')], [T`= \dfrac{54}{108}`, A(5, 'fifty-four')]]} />
      <EqSplit x={1000} y={480} parts={[[T`\dfrac{55}{108}`, A(5, 'one', 2)]]} lastColor={OK} color={OK} />
      <Chip x={1330} y={490} start={A(5, 'too')} color={OK} size={52}>+1</Chip>
    </>
  );
};

// ---------- variant ----------
const VarCard: React.FC<{ w: number; sz: number; y: number; at24: number }> = ({ w, sz, y, at24 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 60, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.3, ...fadeUp(f, 0, 8) }}>
      Same game: two dice, one reroll (one, both or neither). Now Ana wins if the product is at least <span style={{ opacity: ease(f, at24, 6), color: VIO, fontWeight: 900 }}>24</span>. What is her best chance?
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => {
  const a24 = wf(scene, 0, 'twenty-four');
  return (
    <>
      <Chip x={60} y={150} start={0} color={GRN} size={56}>Your turn!</Chip>
      <VarCard w={1800} sz={58} y={270} at24={a24} />
      <TDie x={500} y={480} size={130} rest={4} start={wf(scene, 0, 'same')} />
      <TDie x={670} y={480} size={130} rest={3} start={wf(scene, 0, 'same')} />
      <Chip x={900} y={510} start={a24} color={VIO} soft size={64}>product ≥ 24?</Chip>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={150} start={0} color={GRN} size={52}>Your turn!</Chip>
    <VarCard w={1240} sz={50} y={250} at24={0} />
    <TDie x={110} y={690} size={110} rest={4} />
    <TDie x={250} y={690} size={110} rest={3} />
    <Chip x={410} y={705} start={0} color={VIO} soft size={54}>product ≥ 24?</Chip>
    <Countdown scene={scene} seconds={5} x={1630} y={560} tick={TICK} />
  </>
);

// ---------- variant answer (T = 24) ----------
const TEAL = AMB;
const VarAnswer: SceneComponent = ({ scene }) => {
  const A = (i: number, w: string, n = 0, off = 0) => wf(scene, i, w, 0, off, n);
  const L4 = at(scene, 4), L5 = at(scene, 5), L6 = at(scene, 6);
  const cat = (r: number, c: number): 'G' | 'P' | 'T' | 'S' => {
    if (r * c >= 24) return 'G';
    const m = Math.max(r, c);
    return m === 6 ? 'P' : m === 5 ? 'T' : 'S';
  };
  const col = { G: OK, P: VIO, T: TEAL, S: SLATE };
  const base = { G: A(0, 'win'), P: A(3, 'six'), T: A(3, 'five'), S: A(3, 'other') };
  let gi = 0;
  const order: Record<string, number> = {};
  for (let r = 1; r <= 6; r++) for (let c = 1; c <= 6; c++) order[`${r},${c}`] = gi++;
  const paint = (r: number, c: number): Paint => {
    const k = cat(r, c);
    return { color: col[k], at: base[k] + (k === 'S' ? Math.floor(order[`${r},${c}`] / 3) : 0) + (k === 'G' ? (order[`${r},${c}`] % 3) * 3 : (order[`${r},${c}`] % 4)) };
  };
  const end = lineEnd(scene, 6);
  const Sw: React.FC<{ y: number; color: string; start: number }> = ({ y, color, start }) => {
    const f = useCurrentFrame();
    if (f < start || f >= L4) return null;
    return <div style={{ position: 'absolute', left: 770, top: y + 22, width: 48, height: 48, borderRadius: 12, background: color, opacity: ease(f, start, 8) * (1 - ease(f, L4 - 7, 7)) }} />;
  };
  return (
    <>
      <Grid x={100} y={170} cell={90} paint={paint} start={0} />
      <EqSplit x={830} y={150} end={L4} parts={[[W('keep a 6:'), A(0, 'keep')], [W('4 or more'), A(0, 'four')], [T`\dfrac{1}{2}`, A(0, 'half')]]} />
      <EqSplit x={830} y={325} end={L4} parts={[[W('keep a 5:'), A(1, 'keep')], [W('5 or 6'), A(1, 'five', 1)], [T`\dfrac{1}{3}`, A(1, 'third')]]} />
      <EqSplit x={830} y={500} end={L4} parts={[[W('keep a 4:'), A(1, 'keep', 1)], [W('only 6'), A(1, 'only')], [T`\dfrac{1}{6}`, A(1, 'sixth')]]} />
      <EqSplit x={830} y={670} end={L4} parts={[[W('reroll both:'), A(2, 'rerolling')], [T`\dfrac{6}{36} =`, A(2, 'six')], [T`\dfrac{1}{6}`, A(2, 'sixth')]]} />
      <Sw y={150} color={VIO} start={A(3, 'six')} />
      <Sw y={325} color={TEAL} start={A(3, 'eight')} />
      <Sw y={500} color={SLATE} start={A(3, 'sixteen')} />
      <Sw y={670} color={SLATE} start={A(3, 'sixteen')} />
      <Chip x={1600} y={170} start={A(3, 'six')} end={L4} color={VIO} soft size={50}>6 rolls</Chip>
      <Chip x={1600} y={345} start={A(3, 'eight')} end={L4} color={TEAL} soft size={50}>8 rolls</Chip>
      <Win from={A(3, 'sixteen')} to={L4}>
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
          <path d="M1585 530 L1610 530 L1610 790 L1585 790" stroke={SLATE} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </Win>
      <Chip x={1630} y={630} start={A(3, 'sixteen')} end={L4} color={SLATE} soft size={50}>16 rolls</Chip>
      <EqSplit x={830} y={170} parts={[[pc(T`6 \times`), A(4, 'six', 1)], [pc(T`\dfrac{1}{2}`), A(4, 'one')], [pc('= 3'), A(4, 'three')]]} />
      <EqSplit x={1350} y={170} parts={[[ac(T`8 \times`), A(4, 'eight')], [ac(T`\dfrac{1}{3}`), A(4, 'one', 1)], [ac(T`= \dfrac{8}{3}`), A(4, 'eight', 1)]]} />
      <EqSplit x={830} y={330} parts={[[sc(T`16 \times`), A(5, 'sixteen')], [sc(T`\dfrac{1}{6}`), A(5, 'sixth')], [sc(T`= \dfrac{8}{3}`), A(5, 'eight')]]} />
      <EqSplit x={830} y={510} parts={[[T`\textcolor{#21c45d}{6} + \textcolor{#7b61ff}{3} + \textcolor{#f5a524}{\dfrac{8}{3}} + \textcolor{#64748b}{\dfrac{8}{3}}`, A(5, 'total')], [T`= \dfrac{43}{3}`, A(5, 'forty-three')]]} />
      <EqSplit x={830} y={660} parts={[[T`\dfrac{43}{3} \div 36`, A(5, 'thirty-six')], [T`= \dfrac{43}{108}`, L6 + 4]]} lastColor={OK} />
      <AnsBadge x={1650} y={570} tex={T`\dfrac{43}{108}`} start={L6 + 4} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const A = (i: number, w: string, n = 0) => wf(scene, i, w, 0, 0, n);
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const paint = (r: number, c: number): Paint => ({ color: GCOL[catOf(r, c)], at: A(1, 'chances') });
  return (
    <>
      <Label x={960} y={250} start={A(0, 'for')} end={L2} size={72} weight={900} w={1500}>For each roll:</Label>
      <Label x={960} y={370} start={A(0, 'pick')} end={L2} size={72} weight={900} w={1500} color={GRN}>pick the move with the best chance</Label>
      <Label x={560} y={250} start={A(1, 'add')} end={L3 + 400} size={64} weight={900} w={900} color={GRN}>Then add the chances,</Label>
      <Label x={560} y={350} start={A(1, 'weighted')} end={L3 + 400} size={64} weight={800} w={900}>weighted by how many rolls start that way</Label>
      <Grid x={1230} y={190} cell={64} prod={false} paint={paint} start={A(1, 'add')} end={L3 + 400} />
      <SignOff start={at(scene, 2, 0.1)} text="Look before you reroll!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-wins': SolWins,
  'sol1-moves': SolMoves,
  'sol1-compare': SolCompare,
  'sol1-groups': SolGroups,
  'sol1-total': SolTotal,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the two dice, keep the 6 or toss the 2. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Keep or', <span key="u" style={{ color: RED }}>Toss?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 560 }}>
      <div style={{ position: 'absolute', left: 20, top: 130 }}><Face n={6} size={250} ring={VIO} /></div>
      <div style={{ position: 'absolute', left: 340, top: 150, transform: 'rotate(-14deg)' }}><Face n={2} size={250} /></div>
      <div style={{ position: 'absolute', left: 520, top: 100 }}><ReArrow size={110} /></div>
      <div style={{ position: 'absolute', left: 60, top: 30, background: VIO, color: '#fff', borderRadius: 999, padding: '2px 30px', fontSize: 64, fontWeight: 900 }}>keep?</div>
      <div style={{ position: 'absolute', left: 90, top: 450, background: '#fff', color: VIO, border: `6px solid ${VIO}`, borderRadius: 999, padding: '4px 34px', fontSize: 70, fontWeight: 900, whiteSpace: 'nowrap' }}>product ≥ 20</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
void clamp;
