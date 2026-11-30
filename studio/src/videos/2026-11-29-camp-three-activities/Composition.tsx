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

export const SLUG = '2026-11-29-camp-three-activities';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const TEAL = '#0cc281';
const PUR = '#7b61ff';
const AMB = '#f5a524';
const RED = '#ef4343';
const OK = '#21c45d';
const PINK = '#e0529c';
const ORG = '#ff5a1f';
const BLU = C.blue;
const GREY = '#dfe3ee';
const MET = '#8d9ab3';
const ACT = [TEAL, PUR, AMB];

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9'-]+/).filter(Boolean);

/** Scene-relative frame of a spoken phrase in line i (word timing from the WAV's voiced segments, words.json). */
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
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const tc = (c: string, s: string | number) => T`\textcolor{${c}}{${s}}`;
const rc = (s: string | number) => tc(RED, s);

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number; box?: { at: number; fillAt: number; value: string } }> = ({
  x, y, parts, size = 64, center = false, color = C.ink, lastColor, end = INF, box,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.8, fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor && !box ? lastColor : color} /> : t}
        </span>
      ))}
      {box && (
        <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', minWidth: size * 1.9, height: size * 1.25, boxSizing: 'border-box', borderRadius: 18, border: `5px dashed ${f >= box.fillAt ? OK : MET}`, background: f >= box.fillAt ? 'rgba(33,196,93,0.14)' : 'transparent', opacity: ease(f, box.at, 8), color: OK, fontSize: size * 1.05, fontWeight: 900 }}>
          {f >= box.fillAt ? <span style={{ transform: `scale(${Math.min(1.1, pop(f, box.fillAt))})` }}>{box.value}</span> : ''}
        </span>
      )}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 52, center = false, soft = false, children,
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

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; align?: 'left' | 'center' | 'right'; op?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = true, w, align, op = 1, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, textAlign: align ?? (center ? 'center' : 'left'), transform: `translateX(${center && !align ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: op * ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string; op?: number }> = ({ x, y, w, h, start, end = INF, color = RED, op = 1 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: op * ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: value.length > 2 ? 100 : 120, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- camper token with stickers ----------
type Dot = { color: string; ghost?: boolean; fadeAt?: number; onAt?: number };
const solid = (k: number): Dot[] => ACT.slice(0, k).map((color) => ({ color }));
const Tok: React.FC<{ x: number; y: number; start: number; size?: number; dots?: Dot[]; end?: number; ring?: string }> = ({ x, y, start, size = 80, dots = [], end = INF, ring }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const d = Math.max(14, Math.round(size * 0.3));
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: size, height: size, transform: `scale(${Math.min(1.08, pop(f, start))})`, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)) }}>
      <svg width={size} height={size} viewBox="0 0 100 100">
        <circle cx={50} cy={50} r={47} fill={GREY} stroke={ring ?? '#b9c0d3'} strokeWidth={ring ? 7 : 4} />
        <circle cx={50} cy={38} r={15} fill={MET} />
        <path d="M22 80 Q50 44 78 80 Q50 92 22 80 Z" fill={MET} />
      </svg>
      <div style={{ position: 'absolute', left: size + 8, top: 0, height: size, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: Math.round(d * 0.25) }}>
        {dots.map((dt, i) => {
          const vis = dt.onAt !== undefined ? Math.min(1.15, pop(f, dt.onAt)) : 1;
          const fade = dt.fadeAt !== undefined ? 1 - ease(f, dt.fadeAt, 12) : 1;
          return <div key={i} style={{ width: d, height: d, borderRadius: '50%', boxSizing: 'border-box', background: dt.ghost ? 'transparent' : dt.color, border: dt.ghost ? `4px dashed ${dt.color}` : 'none', opacity: fade * Math.min(1, vis), transform: `scale(${vis})` }} />;
        })}
      </div>
    </div>
  );
};

// ---------- the three-circle Venn (equal circles, symmetric) ----------
const R0 = 210;
const OFF: [number, number][] = [[-140, -80], [140, -80], [0, 160]];
const OUTER: [number, number][] = [[-231, -132], [231, -132], [0, 266]];
const NAMES = ['canoe', 'archery', 'crafts'];
const Venn: React.FC<{
  cx: number; cy: number; s: number; names: string[]; nameAt?: number[]; nums?: [string, number][]; center?: [string, number]; shimmerAt?: number; qAt?: number; uid: string;
  nameSize?: number; numSize?: number; w?: number; h?: number; labels?: boolean; end?: number;
}> = ({ cx, cy, s, names, nameAt = [], nums = [], center, shimmerAt = INF, qAt = INF, uid, nameSize = 52, numSize = 56, w = 1920, h = 1080, labels = true, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const R = R0 * s;
  const pos = OFF.map(([dx, dy]) => [cx + dx * s, cy + dy * s] as [number, number]);
  const pulse = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - shimmerAt) / 40)));
  const pairs: [number, number][] = [[0, 1], [0, 2], [1, 2]];
  const lab = (i: number) => {
    const [px, py] = pos[i];
    if (i === 0) return { left: px - R - 14 - 400, top: py - 36, width: 400, align: 'right' as const };
    if (i === 1) return { left: px + R + 14, top: py - 36, width: 400, align: 'left' as const };
    return { left: px + R + 14, top: py - 6, width: 400, align: 'left' as const };
  };
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, end - 8, 8) }}>
      <svg width={w} height={h} style={{ position: 'absolute', left: 0, top: 0 }}>
        <defs>
          {pos.map(([px, py], i) => <clipPath key={i} id={`${uid}-c${i}`}><circle cx={px} cy={py} r={R} /></clipPath>)}
        </defs>
        {pos.map(([px, py], i) => <circle key={i} cx={px} cy={py} r={R} fill={ACT[i]} fillOpacity={0.2} stroke={ACT[i]} strokeWidth={Math.max(4, 7 * s)} />)}
        {pairs.map(([a, b], k) => (
          <g key={k} clipPath={`url(#${uid}-c${a})`}>
            <circle cx={pos[b][0]} cy={pos[b][1]} r={R} fill="#ffd23f" fillOpacity={0.75 * pulse} />
          </g>
        ))}
      </svg>
      {labels && pos.map((_, i) => {
        const L = lab(i);
        const nm = ease(f, nameAt[i] ?? -100, 10);
        const nu = nums[i] ? ease(f, nums[i][1], 10) : 0;
        return (
          <div key={i} style={{ position: 'absolute', left: L.left, top: L.top, width: L.width, textAlign: L.align, lineHeight: 1.12 }}>
            <div style={{ fontSize: nameSize, fontWeight: 900, color: ACT[i], opacity: nm }}>{names[i]}</div>
            {nums[i] && <div style={{ fontSize: numSize, fontWeight: 900, color: C.ink, opacity: nu, transform: `translateY(${(1 - nu) * 10}px)` }}>{nums[i][0]}</div>}
          </div>
        );
      })}
      {center && f >= center[1] && (
        <div style={{ position: 'absolute', left: cx - 60, top: cy - 44, width: 120, textAlign: 'center', fontSize: 84 * Math.max(0.75, s), fontWeight: 900, color: C.ink, transform: `scale(${Math.min(1.15, pop(f, center[1]))})` }}>{center[0]}</div>
      )}
      {OUTER.map(([dx, dy], i) => (
        <div key={i} style={{ position: 'absolute', left: cx + dx * s - 50, top: cy + dy * s - 52, width: 100, textAlign: 'center', fontSize: 100 * Math.max(0.8, s), fontWeight: 900, color: ACT[i], opacity: ease(f, qAt, 10), transform: `scale(${0.8 + 0.2 * ease(f, qAt, 12)})` }}>?</div>
      ))}
    </div>
  );
};

// ---------- question card and choices ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x: number; y: number; w: number; sz: number; m?: number[] }> = ({ x, y, w, sz, m = [] }) => {
  const f = useCurrentFrame();
  const g = (i: number) => m[i] ?? INF;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      Each of {mk(g(0), '40 campers')} chose {mk(g(1), 'at least one')} of three activities: canoe, archery and crafts. Canoe had {mk(g(2), '22')} campers, archery {mk(g(3), '18')}, and crafts {mk(g(4), '20')}. Exactly 3 campers chose all three. How many campers chose {mk(g(5), 'exactly one activity')}?
    </div>
  );
};
const CHOICES = ['3', '14', '17', '20', '23'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; center?: boolean; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size, center = false, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: center ? 0 : x, top: y, width: center ? 1920 : undefined, display: 'flex', justifyContent: center ? 'center' : 'flex-start', gap: 22, ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 4 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? PUR : 'transparent'}`, borderRadius: 18, padding: '8px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})`, whiteSpace: 'nowrap' }}>
            <span style={{ color: green ? '#fff' : MET, fontSize: size * 0.7, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- slot bars ----------
const SW = 28;
const Slot: React.FC<{ x: number; y: number; color: string; start: number; lift?: number; ring?: string; dots?: number; dotsAt?: number; h?: number }> = ({ x, y, color, start, lift = 0, ring, dots = 0, dotsAt = INF, h = 44 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 8);
  if (o <= 0) return null;
  const d = ease(f, dotsAt, 8);
  return (
    <div style={{ position: 'absolute', left: x, top: y - lift, width: SW - 4, height: h, boxSizing: 'border-box', borderRadius: 7, background: color, border: ring ? `4px solid ${ring}` : 'none', boxShadow: ring ? `0 0 14px ${ring}` : 'none', opacity: o, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', gap: 4 }}>
      {dots > 0 && Array.from({ length: dots }, (_, i) => <div key={i} style={{ width: 11, height: 11, borderRadius: '50%', background: '#fff', opacity: d, transform: `scale(${d})` }} />)}
    </div>
  );
};

/** The three list bars: separate rows (22 / 18 / 20 slots), sliding into one 60-slot bar at `mergeAt`. */
const BX = 120;
const COUNTS = [22, 18, 20];
const Sixty: React.FC<{ y: number; appear: number; mergeAt: number; glowAt?: number; pinkAt?: number; twoAt?: number; yMerged: number }> = ({ y, appear, mergeAt, glowAt = INF, pinkAt = INF, twoAt = INF, yMerged }) => {
  const f = useCurrentFrame();
  const m = ease(f, mergeAt, 24);
  const nm = ['canoe', 'archery', 'crafts'];
  const starts = [0, 22, 40];
  return (
    <>
      {COUNTS.map((n, r) => {
        const yy = y + r * 60 + (yMerged - y - r * 60) * m;
        const xx = BX + starts[r] * SW * m;
        return (
          <div key={r}>
            {Array.from({ length: n }, (_, i) => {
              const idx = starts[r] + i;
              const over = idx >= 40;
              const glowing = over && f >= glowAt;
              const pink = over && idx < 46 && f >= pinkAt;
              const two = over && idx >= 46 && f >= twoAt;
              return (
                <Slot key={i} x={xx + i * SW} y={yy} color={pink ? PINK : ACT[r]} start={appear + r * 8 + Math.floor(i * 0.5)} ring={glowing ? ORG : undefined}
                  dots={two ? 2 : 0} dotsAt={twoAt + (idx - 46) * 5} />
              );
            })}
            <Label x={BX + (starts[r] + n) * SW * m + n * SW * (1 - m) + 16} y={yy - 8} center={false} start={appear + r * 8 + 10} end={mergeAt + 6} size={48} weight={900} color={ACT[r]}>{nm[r]}</Label>
          </div>
        );
      })}
    </>
  );
};
const Campers: React.FC<{ y: number; start: number; n?: number; colorAt?: (i: number) => string; lift?: (i: number) => number }> = ({ y, start, n = 40, colorAt = () => '#c9cfdd', lift = () => 0 }) => (
  <>
    {Array.from({ length: n }, (_, i) => <Slot key={i} x={BX + i * SW} y={y} color={colorAt(i)} start={start + Math.floor(i * 0.5)} lift={lift(i)} />)}
  </>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => (
  <>
    <Venn uid="in" cx={960} cy={480} s={1} names={NAMES} nameAt={[30, 38, 46]} shimmerAt={wf(scene, 0, 'more than one')} qAt={wf(scene, 0, 'who picked')} />
    <Chip x={960} y={70} center start={0} color={C.primary} size={56}>40 campers</Chip>
  </>
);

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const pulses = [wf(scene, 3, 'three'), wf(scene, 3, 'fourteen'), wf(scene, 3, 'seventeen'), wf(scene, 3, 'twenty'), wf(scene, 3, 'twenty-three')];
  const m = [wf(scene, 1, 'forty'), wf(scene, 1, 'at least'), wf(scene, 2, 'twenty-two'), wf(scene, 2, 'eighteen'), wf(scene, 2, 'twenty'), wf(scene, 3, 'exactly one')];
  return (
    <>
      <Venn uid="q" cx={960 - 500 * k} cy={480} s={1 - 0.4 * k} names={NAMES} nameAt={[-100, -100, -100]}
        nums={[['22', wf(scene, 2, 'twenty-two')], ['18', wf(scene, 2, 'eighteen')], ['20', wf(scene, 2, 'twenty')]]} center={['3', wf(scene, 2, 'exactly three', 1)]} qAt={INF} />
      <QCard x={950} y={150} w={920} sz={42} m={m} />
      <ChoiceRow x={0} y={745} size={56} center pulses={pulses} />
    </>
  );
};

// ---------- asked: three sign-up lists ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const rows = [190, 300, 410];
  const t0 = 20;
  const twoAt = wf(scene, 0, 'two lists');
  const threeAt = wf(scene, 0, 'all three');
  return (
    <>
      <Venn uid="as" cx={460} cy={480} s={0.6} names={NAMES} nameAt={[-100, -100, -100]} nums={[['22', -100], ['18', -100], ['20', -100]]} center={['3', -100]} end={t0} />
      {rows.map((y, r) => (
        <div key={r} style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, t0 + r * 6, 10) }}>
          <div style={{ position: 'absolute', left: 120, top: y + 4, fontSize: 52, fontWeight: 900, color: ACT[r] }}>{NAMES[r]}</div>
          {Array.from({ length: 14 }, (_, i) => <div key={i} style={{ position: 'absolute', left: 400 + i * SW, top: y + 6, width: SW - 4, height: 50, borderRadius: 7, boxSizing: 'border-box', background: '#fff', border: `4px solid ${ACT[r]}` }} />)}
          <div style={{ position: 'absolute', left: 400 + 14 * SW + 6, top: y - 6, fontSize: 56, fontWeight: 900, color: MET }}>…</div>
        </div>
      ))}
      <Chip x={1330} y={265} start={wf(scene, 0, 'more than forty')} color={C.primary} size={64}>&gt; 40 names</Chip>
      {/* one camper on two lists, another on all three */}
      <div style={{ position: 'absolute', left: 960, top: rows[0] + 30, width: 8, height: rows[1] - rows[0], borderRadius: 4, background: PUR, opacity: ease(f, twoAt, 10) }} />
      <Tok x={934} y={rows[0] + 2} start={twoAt} size={60} ring={PUR} />
      <Tok x={934} y={rows[1] + 2} start={twoAt + 4} size={60} ring={PUR} />
      <div style={{ position: 'absolute', left: 1100, top: rows[0] + 30, width: 8, height: rows[2] - rows[0], borderRadius: 4, background: AMB, opacity: ease(f, threeAt, 10) }} />
      {rows.map((y, r) => <Tok key={r} x={1074} y={y + 2} start={threeAt + r * 5} size={60} ring={AMB} />)}
      <Chip x={960} y={590} center start={at(scene, 1)} color={PUR} size={64}>exactly ONE list → ?</Chip>
      <Label x={960} y={705} start={wf(scene, 1, 'nobody')} size={56} color={C.ink}>nobody on 0 lists</Label>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={170} w={1200} sz={44} />
    <ChoiceRow x={60} y={560} size={50} />
    <Countdown scene={scene} seconds={5} x={1600} y={600} tick={TICK} />
  </>
);

// ---------- solution 1: count the extra sign-ups ----------
const TOPY = 180;
const Extras: SceneComponent = ({ scene }) => {
  const merge = wf(scene, 0, 'is sixty', 0, -4);
  const campersAt = wf(scene, 1, 'forty');
  const glow = wf(scene, 1, 'twenty');
  const col = (cx: number, start: number, k: number, l1: string, l2: string, lAt: number) => (
    <>
      <Tok x={cx - 100} y={575} start={start} size={86} dots={solid(k)} />
      <Label x={cx} y={680} w={560} start={lAt} size={50} color={C.ink}>{l1}<br /><span style={{ color: k === 1 ? OK : ORG }}>{l2}</span></Label>
    </>
  );
  return (
    <>
      <Sixty y={TOPY} yMerged={TOPY} appear={wf(scene, 0, 'lists')} mergeAt={merge} glowAt={glow} />
      <Campers y={TOPY + 70} start={campersAt} />
      <Label x={BX + 40 * SW + 20} y={TOPY + 62} center={false} start={campersAt + 10} size={48} color={MET}>campers</Label>
      <EqSplit x={BX} y={345} parts={[[tc(TEAL, 22), wf(scene, 0, 'twenty-two')], [T`+\,${tc(PUR, 18)}`, wf(scene, 0, 'eighteen')], [T`+\,${tc(AMB, 20)}`, wf(scene, 0, 'twenty', 0, 0, 0)], [T`=\,60`, wf(scene, 0, 'sixty')]]} />
      <EqSplit x={BX} y={440} parts={[[T`60`, wf(scene, 1, 'sixty')], [T`-\,40`, wf(scene, 1, 'minus forty', 1)], [T`=\,20`, wf(scene, 1, 'twenty')], [<span key="e" style={{ color: ORG, fontSize: 56 }}>extra</span>, wf(scene, 1, 'extra')]]} />
      {col(320, wf(scene, 2, 'one activity'), 1, '1 activity:', 'no extra', wf(scene, 2, 'no extra'))}
      {col(960, at(scene, 3), 2, '2 activities:', '1 extra', wf(scene, 3, 'one extra'))}
      {col(1600, wf(scene, 3, 'all three'), 3, '3 activities:', '2 extras', wf(scene, 3, 'two extras'))}
    </>
  );
};

// ---------- solution 1: split the extras ----------
const Split: SceneComponent = ({ scene }) => {
  const L4 = at(scene, 3), L6 = at(scene, 5);
  const end6 = lineEnd(scene, 5);
  const pinkAt = wf(scene, 0, 'six');
  const twoAt = wf(scene, 1, 'one for');
  const pullA = wf(scene, 3, 'fourteen');
  const pullB = wf(scene, 3, 'three');
  return (
    <>
      <Win from={0} to={L4}>
        <Sixty y={TOPY} yMerged={TOPY} appear={-100} mergeAt={-100} glowAt={-100} pinkAt={pinkAt} twoAt={twoAt} />
        <Campers y={TOPY + 70} start={-100} />
        {[0, 1, 2].map((i) => <Tok key={i} x={BX + i * 140} y={335} start={wf(scene, 0, 'all three') + i * 8} size={80} dots={solid(3)} />)}
        <EqSplit x={620} y={340} parts={[[T`3`, wf(scene, 0, 'three times')], [T`\times\,2`, wf(scene, 0, 'two')], [T`=\,6`, wf(scene, 0, 'six')], [<span key="e" style={{ color: ORG, fontSize: 52 }}>extras</span>, wf(scene, 0, 'extras')]]} />
        <EqSplit x={BX} y={455} parts={[[T`20`, at(scene, 1)], [T`-`, wf(scene, 1, 'minus')], [T`6`, wf(scene, 1, 'six')], [T`=\,14`, wf(scene, 1, 'fourteen')], [<span key="e" style={{ color: ORG, fontSize: 52 }}>extras</span>, wf(scene, 1, 'extras')]]} />
        <Chip x={BX} y={590} start={wf(scene, 2, 'fourteen')} color={BLU} size={56}>14 chose exactly two</Chip>
      </Win>
      <SplitBar scene={scene} L4={L4} L6={L6} pullA={pullA} pullB={pullB} />
      <EqSplit x={BX} y={385} size={84} parts={[[T`40`, wf(scene, 4, 'forty')], [T`-`, wf(scene, 4, 'minus')], [T`14`, wf(scene, 4, 'fourteen')], [T`-`, wf(scene, 4, 'minus', 0, 0, 1)], [T`3`, wf(scene, 4, 'three')], [T`=`, wf(scene, 4, 'three')]]}
        box={{ at: wf(scene, 4, 'number'), fillAt: L6, value: '23' }} />
      <ChoiceRow x={BX} y={525} size={52} start={L6} greenAt={end6} />
      <Confetti x={1500} y={420} start={end6} seed={11} />
      <Chime start={end6} />
      <EqSplit x={BX} y={640} size={60} parts={[[T`23`, wf(scene, 6, 'twenty-three')], [T`\times 1`, wf(scene, 6, 'once')], [T`+\,14`, wf(scene, 6, 'fourteen')], [T`\times 2`, wf(scene, 6, 'twice')], [T`+\,3`, wf(scene, 6, 'three')], [T`\times 3`, wf(scene, 6, 'three', 0, 0, 1)]]} />
      <EqSplit x={BX} y={725} size={60} parts={[[T`=\,23`, wf(scene, 6, 'twenty-three', 0, 0, 1)], [T`+\,28`, wf(scene, 6, 'twenty-eight')], [T`+\,9`, wf(scene, 6, 'nine')], [T`=\,60`, wf(scene, 6, 'sixty')]]} />
    </>
  );
};
const SplitBar: React.FC<{ scene: Scene; L4: number; L6: number; pullA: number; pullB: number }> = ({ scene, L4, L6, pullA, pullB }) => {
  const f = useCurrentFrame();
  const y = 255;
  const col = (i: number) => (i >= 37 ? PINK : i >= 23 ? BLU : '#c9cfdd');
  const lift = (i: number) => (i >= 37 ? (f >= pullB ? 60 : 0) : i >= 23 ? (f >= pullA ? 60 : 0) : 0);
  const lbl = (txt: string, cx: number, c: string, at_: number) => <Label x={cx} y={125} start={at_} size={56} weight={900} color={c}>{txt}</Label>;
  return (
    <Win from={L4} to={INF}>
      {Array.from({ length: 40 }, (_, i) => <div key={i} style={{ opacity: i < 23 && f >= L4 + 14 && f < L6 ? 0.3 : 1 }}><Slot x={BX + i * SW} y={y} color={col(i)} start={L4 + Math.floor(i / 3)} lift={lift(i)} /></div>)}
      <div style={{ position: 'absolute', left: BX, top: y + 52, width: 40 * SW - 4, height: 12, borderLeft: `4px solid ${MET}`, borderRight: `4px solid ${MET}`, borderBottom: `4px solid ${MET}`, boxSizing: 'border-box', opacity: ease(f, wf(scene, 3, 'forty'), 10) }} />
      <Label x={BX + 20 * SW} y={y + 70} start={wf(scene, 3, 'forty')} size={50} color={MET}>40 campers</Label>
      {lbl('14', BX + 30 * SW, BLU, pullA)}
      {lbl('3', BX + 38.5 * SW, PINK, pullB)}
    </Win>
  );
};

// ---------- solution 2: pretend everyone picked two ----------
const GX = 110;
const Sol2: SceneComponent = ({ scene }) => {
  const L4 = at(scene, 3), L8 = at(scene, 7);
  const rowAt = (r: number) => wf(scene, 0, 'every') + r * 16;
  const shortAt = wf(scene, 3, 'one short');
  const overAt = wf(scene, 3, 'one over');
  const ghost = (): Dot[] => [{ color: MET, ghost: true }, { color: MET, ghost: true }];
  const ex = (cx: number) => ({ tx: cx - 250, lx: cx - 250 });
  return (
    <>
      <Win from={0} to={L8}>
        <Win from={0} to={L4 + 10}>
          <Chip x={960} y={120} center start={wf(scene, 0, 'pretend')} color={PUR} size={50}>Pretend: everyone picks exactly 2</Chip>
          {Array.from({ length: 40 }, (_, i) => {
            const r = Math.floor(i / 10), c = i % 10;
            return <Tok key={i} x={GX + c * 170} y={205 + r * 74} start={rowAt(r) + c} size={52} dots={ghost()} />;
          })}
        </Win>
        <EqSplit x={BX} y={510} parts={[[T`40`, wf(scene, 1, 'forty times')], [T`\times`, wf(scene, 1, 'times')], [T`2`, wf(scene, 1, 'two')], [T`=\,80`, wf(scene, 1, 'eighty')]]} />
        <EqSplit x={780} y={510} parts={[[T`80`, wf(scene, 2, 'sixty')], [T`-\,60`, wf(scene, 2, 'sixty')], [T`=\,20`, wf(scene, 2, 'twenty')], [<span key="s" style={{ color: RED, fontSize: 52 }}>short</span>, wf(scene, 2, 'short')]]} />
        {/* examples */}
        <Tok x={ex(330).tx} y={215} start={wf(scene, 3, 'one activity')} size={110} dots={[{ color: MET, ghost: true }, { color: MET, ghost: true, fadeAt: shortAt }]} />
        <Label x={ex(330).lx + 160} y={215} center={false} start={shortAt} size={84} weight={900} color={RED}>−1</Label>
        <Label x={330} y={350} start={shortAt} size={48} w={600}>one activity: one short</Label>
        <Tok x={ex(960).tx} y={215} start={wf(scene, 3, 'all three')} size={110} dots={[{ color: MET, ghost: true }, { color: MET, ghost: true }, { color: PUR, onAt: overAt }]} />
        <Label x={ex(960).lx + 190} y={215} center={false} start={overAt} size={84} weight={900} color={OK}>+1</Label>
        <Label x={960} y={350} start={overAt} size={48} w={600}>all three: one over</Label>
        <Tok x={ex(1590).tx} y={215} start={at(scene, 4)} size={110} dots={ghost()} />
        <Chip x={1590 - 70} y={225} start={wf(scene, 4, 'on target')} color={OK} size={56}>✓ exact</Chip>
        <Label x={1590} y={350} start={wf(scene, 4, 'on target')} size={48} w={600}>exactly two: on target</Label>
        <EqSplit x={BX} y={620} parts={[[T`(\text{one-activity})`, wf(scene, 5, 'one-activity')], [T`-`, wf(scene, 5, 'minus')], [T`3`, wf(scene, 5, 'three')], [T`=\,20`, wf(scene, 5, 'twenty')]]} />
        <EqSplit x={BX} y={720} parts={[[T`20`, at(scene, 6)], [T`+`, wf(scene, 6, 'plus')], [T`3`, wf(scene, 6, 'three')], [T`=\,23`, wf(scene, 6, 'twenty-three')]]} lastColor={OK} />
        <Chip x={1000} y={725} start={wf(scene, 6, 'fourteen')} color={MET} soft size={50}>14 not needed</Chip>
      </Win>
      <Card x={300} y={230} w={1320} h={440} start={L8} color={PUR} />
      <Label x={960} y={275} start={L8 + 10} size={66} weight={900}>When to use it</Label>
      <Label x={960} y={415} start={wf(scene, 7, 'exactly one')} size={60} weight={900} color={PUR}>They ask for exactly one,</Label>
      <Label x={960} y={525} start={wf(scene, 7, 'and tell')} size={60} weight={900} color={PUR}>and give you all three</Label>
    </>
  );
};

// ---------- traps ----------
const TX = (i: number) => 75 + i * 450;
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const L6 = L(5);
  const dim = (e: number) => (f >= L6 ? 0.25 : f >= e ? 0.45 : 1);
  const cardOp = (i: number, s: number, e: number) => (f < s ? 0 : dim(e));
  const cards = [[0, L(0), L(1)], [1, L(1), L(2)], [2, L(2), L(3)], [3, L(3), L(5)]];
  const hdr = (i: number, letter: string, val: string, s: number) => (
    <Chip x={TX(i) + 20} y={185} start={s} color={RED} size={56}>{letter} · {val}</Chip>
  );
  const rowStrike = lineEnd(scene, 4);
  return (
    <>
      {cards.map(([i, s, e]) => <Card key={i} x={TX(i)} y={160} w={420} h={520} start={s} color={RED} op={cardOp(i, s, e)} />)}
      <div style={{ position: 'absolute', inset: 0, opacity: dim(L(1)) }}>
      {hdr(0, 'A', '3', wf(scene, 0, 'three'))}
      {/* A */}
      <Label x={TX(0) + 30} y={290} center={false} w={380} start={wf(scene, 0, 'all three')} size={52}>all three</Label>
      <Label x={TX(0) + 30} y={360} center={false} w={380} start={wf(scene, 0, 'a given')} size={52} color={RED}>a given</Label>
      </div>
      <div style={{ position: 'absolute', inset: 0, opacity: dim(L(2)) }}>
      {/* B */}
      {hdr(1, 'B', '14', wf(scene, 1, 'fourteen'))}
      <Label x={TX(1) + 30} y={290} center={false} w={380} start={wf(scene, 1, 'stopped')} size={52}>stopped early</Label>
      <Label x={TX(1) + 30} y={360} center={false} w={380} start={wf(scene, 1, 'exactly two')} size={52} color={RED}>exactly two</Label>
      </div>
      <div style={{ position: 'absolute', inset: 0, opacity: dim(L(3)) }}>
      {/* C */}
      {hdr(2, 'C', '17', wf(scene, 2, 'seventeen'))}
      <EqSplit x={TX(2) + 30} y={285} size={56} parts={[[T`14`, wf(scene, 2, 'fourteen')], [T`+\,3`, wf(scene, 2, 'plus')], [T`=\,17`, wf(scene, 2, "that's")]]} />
      <Label x={TX(2) + 30} y={390} center={false} w={380} start={wf(scene, 2, 'more than')} size={52} color={RED}>more than one activity</Label>
      </div>
      <div style={{ position: 'absolute', inset: 0, opacity: dim(L(5)) }}>
      {/* D */}
      {hdr(3, 'D', '20', wf(scene, 3, 'twenty'))}
      <EqSplit x={TX(3) + 22} y={285} size={50} parts={[[T`60`, wf(scene, 3, 'sixty')], [T`-`, wf(scene, 3, 'minus')], [T`40`, wf(scene, 3, 'forty')], [T`=\,20`, wf(scene, 3, 'twenty', 0, 0, 1)]]} />
      <Label x={TX(3) + 30} y={358} center={false} w={380} start={wf(scene, 3, 'extra sign-ups')} size={48} color={RED}>extra sign-ups, not campers</Label>
      <Strike x={TX(3) + 20} y={320} w={340} start={rowStrike} />
      <EqSplit x={TX(3) + 22} y={492} size={50} parts={[[T`40`, wf(scene, 4, 'forty')], [T`-`, wf(scene, 4, 'minus')], [T`20`, wf(scene, 4, 'twenty', 0, 0, 1)], [T`=\,20`, wf(scene, 4, 'twenty', 0, 0, 2)]]} />
      <Label x={TX(3) + 30} y={556} center={false} w={380} start={wf(scene, 4, 'overlap campers')} size={48} color={RED}>20 overlap campers?</Label>
      <Strike x={TX(3) + 20} y={527} w={340} start={rowStrike} />
      </div>
      {/* L6 */}
      <Tok x={560} y={730} start={wf(scene, 5, 'all-three')} size={84} dots={solid(3)} />
      <Label x={750} y={735} center={false} start={wf(scene, 5, 'two extras')} size={60} weight={900} color={OK}>2 extras</Label>
      <Label x={1080} y={738} center={false} start={wf(scene, 5, 'not one')} size={52} weight={800} color={RED}>1 extra</Label>
      <Strike x={1065} y={768} w={190} start={wf(scene, 5, 'not one', 0, 8)} />
    </>
  );
};

// ---------- variant ----------
const VNAMES = ['art', 'band', 'chess'];
const VennV: React.FC<{ scene: Scene; countdown?: boolean }> = ({ scene, countdown }) => {
  return (
    <>
      <Venn uid={countdown ? 'v2' : 'v'} cx={560} cy={480} s={0.8} names={VNAMES}
        nameAt={countdown ? [-100, -100, -100] : [wf(scene, 0, 'art'), wf(scene, 0, 'band'), wf(scene, 0, 'chess')]}
        nums={[['25', countdown ? -100 : wf(scene, 1, 'twenty-five')], ['21', countdown ? -100 : wf(scene, 1, 'twenty-one')], ['19', countdown ? -100 : wf(scene, 1, 'nineteen')]]}
        center={['4', countdown ? -100 : wf(scene, 1, 'four')]} />
      <Chip x={1050} y={130} start={countdown ? 0 : wf(scene, 0, 'fifty')} color={C.primary} size={60}>50 students</Chip>
      <Chip x={1050} y={225} start={countdown ? 0 : wf(scene, 2, 'exactly one')} color={PUR} size={60}>exactly one club?</Chip>
    </>
  );
};
const Variant: SceneComponent = ({ scene }) => <VennV scene={scene} />;
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VennV scene={scene} countdown />
    <Countdown scene={scene} seconds={5} x={1640} y={620} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L6 = at(scene, 5);
  const fill = at(scene, 4);
  const end = lineEnd(scene, 4);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  return (
    <>
      <Win from={0} to={L6}>
        <EqSplit x={BX} y={165} parts={[[T`50`, w(0, 'fifty times')], [T`\times`, w(0, 'times')], [T`2`, w(0, 'two', 0, 0, 1)], [T`=\,100`, w(0, 'one hundred')]]} />
        <EqSplit x={BX} y={265} parts={[[T`25`, w(1, 'twenty-five')], [T`+`, w(1, 'plus')], [T`21`, w(1, 'twenty-one')], [T`+`, w(1, 'plus', 0, 0, 1)], [T`19`, w(1, 'nineteen')], [T`=\,65`, w(1, 'sixty-five')]]} />
        <EqSplit x={BX} y={365} parts={[[T`100\,-\,65`, w(1, "that's")], [T`=\,35`, w(1, 'thirty-five')], [<span key="s" style={{ color: RED, fontSize: 52 }}>short</span>, w(1, 'short')]]} />
        <EqSplit x={BX} y={475} parts={[[T`(\text{one-club})`, w(2, 'one-club')], [T`-`, w(2, 'minus')], [T`4`, w(2, 'four')], [T`=\,35`, w(2, 'thirty-five')]]} />
        <EqSplit x={BX} y={585} size={72} parts={[[T`35`, w(2, 'thirty-five', 0, 0, 1)], [T`+`, w(2, 'plus')], [T`4`, w(2, 'four', 0, 0, 1)], [T`=`, w(2, 'four', 0, 8, 1)]]} box={{ at: w(2, 'four', 0, 8, 1), fillAt: fill, value: '39' }} />
        <Confetti x={1560} y={470} start={end} seed={7} />
        <Badge x={1560} y={470} value="39" start={end} />
        <Label x={1560} y={610} start={end} size={54} color={OK}>students</Label>
      </Win>
      <Chime start={end} />
      <Win from={L6} to={INF}>
        <EqSplit x={BX} y={190} parts={[[T`65`, w(5, 'sixty-five')], [T`-`, w(5, 'minus')], [T`50`, w(5, 'fifty')], [T`=\,15`, w(5, 'fifteen')]]} />
        <EqSplit x={BX} y={290} parts={[[T`4`, w(5, 'four')], [T`\times\,2`, w(5, 'students')], [T`=\,8`, w(5, 'eight')]]} />
        <EqSplit x={BX} y={390} parts={[[T`15\,-\,8`, w(5, 'so')], [T`=\,7`, w(5, 'seven')], [<span key="t" style={{ color: BLU, fontSize: 52 }}>two-club students</span>, w(5, 'joined exactly two')]]} />
        <EqSplit x={BX} y={560} parts={[[T`39`, w(6, 'thirty-nine')], [T`+`, w(6, 'plus')], [T`7`, w(6, 'seven')], [T`\times\,2`, w(6, 'twice')], [T`+`, w(6, 'plus', 0, 0, 1)], [T`4`, w(6, 'four')], [T`\times\,3`, w(6, 'three')]]} />
        <EqSplit x={BX} y={660} parts={[[T`=\,39`, w(6, 'thirty-nine', 0, 0, 1)], [T`+\,14`, w(6, 'fourteen')], [T`+\,12`, w(6, 'twelve')], [T`=\,65`, w(6, 'sixty-five')]]} />
      </Win>
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  return (
    <>
      <Label x={960} y={260} start={wf(scene, 0, 'add')} end={L2} size={78} weight={900} color={C.primary}>Add the group sizes</Label>
      <Chip x={960} y={420} center start={wf(scene, 0, 'compare')} end={L2} color={PUR} soft size={60}>Compare with the number of people</Chip>
      <Label x={960} y={230} start={at(scene, 1)} end={L3 + 400} size={70} weight={900} color={C.primary} w={1700}>Each extra = someone in 2+ groups</Label>
      <Chip x={960} y={400} center start={wf(scene, 1, 'split')} end={L3 + 400} color={PUR} soft size={58}>Split the extras by how many groups</Chip>
      <SignOff start={at(scene, 2, 0.1)} text="Happy camping!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-extras': Extras,
  'sol1-split': Split,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the equal-circle Venn, set sizes outside, 3 in the middle, "?" in each outer-only region.
export const Thumb: React.FC = () => {
  const s = 0.68, cx = 330, cy = 290;
  const R = R0 * s;
  const pos = OFF.map(([dx, dy]) => [cx + dx * s, cy + dy * s]);
  const num = (t: string, x: number, y: number, c: string) => (
    <div key={t} style={{ position: 'absolute', left: x - 60, top: y - 40, width: 120, textAlign: 'center', fontSize: 78, fontWeight: 900, color: c }}>{t}</div>
  );
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Exactly', 'One', <span key="u" style={{ color: RED }}>Activity?</span>]}>
      <div style={{ position: 'relative', width: 660, height: 600 }}>
        <svg width={660} height={600} style={{ position: 'absolute', left: 0, top: 0 }}>
          {pos.map(([px, py], i) => <circle key={i} cx={px} cy={py} r={R} fill={ACT[i]} fillOpacity={0.22} stroke={ACT[i]} strokeWidth={8} />)}
        </svg>
        {OUTER.map(([dx, dy], i) => (
          <div key={i} style={{ position: 'absolute', left: cx + dx * s - 45, top: cy + dy * s - 52, width: 90, textAlign: 'center', fontSize: 100, fontWeight: 900, color: ACT[i] }}>?</div>
        ))}
        <div style={{ position: 'absolute', left: cx - 45, top: cy - 52, width: 90, textAlign: 'center', fontSize: 100, fontWeight: 900, color: C.ink }}>3</div>
        {num('22', 50, 70, TEAL)}
        {num('18', 580, 70, PUR)}
        {num('20', 90, 540, AMB)}
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
