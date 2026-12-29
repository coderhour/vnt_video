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

export const SLUG = '2026-12-24-piano-guitar-drums-none';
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

/** Scene-relative frame of a spoken phrase in line i (word timing from the WAV, words.json). A missing phrase throws. */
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

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; color?: string; lastColor?: string; end?: number; box?: { at: number; fillAt: number; value: string } }> = ({
  x, y, parts, size = 64, color = C.ink, lastColor, end = INF, box,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(48, size * 0.8), fontWeight: 800, color: C.ink }}>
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
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: Math.max(48, size), fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; align?: 'left' | 'center' | 'right'; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = true, w, align, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, textAlign: align ?? (center ? 'center' : 'left'), transform: `translateX(${center && !align ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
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

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 130, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- person token with stickers (one per list the person signed) ----------
type Dot = { color: string; cross?: number; onAt?: number };
const Tok: React.FC<{ x: number; y: number; start: number; size?: number; dots?: Dot[]; end?: number; ring?: string }> = ({ x, y, start, size = 80, dots = [], end = INF, ring }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const d = Math.max(16, Math.round(size * 0.3));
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
          const cr = dt.cross !== undefined ? ease(f, dt.cross, 10) : 0;
          return (
            <div key={i} style={{ position: 'relative', width: d, height: d, borderRadius: '50%', opacity: Math.min(1, vis), transform: `scale(${vis})` }}>
              <div style={{ position: 'absolute', inset: 0, borderRadius: '50%', background: dt.color, opacity: 1 - 0.6 * cr }} />
              {cr > 0 && <div style={{ position: 'absolute', left: -6, top: d / 2 - 3, width: (d + 12) * cr, height: 6, borderRadius: 3, background: RED, transform: 'rotate(-20deg)', transformOrigin: '0 50%' }} />}
            </div>
          );
        })}
      </div>
    </div>
  );
};

// ---------- the three-circle Venn in a box (equal circles; not sized by count) ----------
const R0 = 210;
const OFF: [number, number][] = [[-140, -80], [140, -80], [0, 160]];
type VennP = {
  cx: number; cy: number; s: number; uid: string; names: string[]; nameAt?: number[]; nums?: [string, number][]; center?: [string, number];
  pairAt?: number; qAt?: number; glowAt?: number; boxLabel?: string; boxLabelAt?: number; noteAt?: number; w?: number; h?: number; end?: number;
};
const Venn: React.FC<VennP> = ({ cx, cy, s, uid, names, nameAt = [], nums = [], center, pairAt = INF, qAt = INF, glowAt = INF, boxLabel, boxLabelAt = 0, noteAt = INF, w = 1920, h = 1080, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const R = R0 * s;
  const pos = OFF.map(([dx, dy]) => [cx + dx * s, cy + dy * s] as [number, number]);
  const bx = cx - 420 * s, by = cy - 325 * s, bw = 840 * s, bh = 710 * s;
  const pulse = pairAt < INF ? 0.55 * ease(f, pairAt, 12) : 0;
  const pairs: [number, number, number][] = [[0, 1, 2], [0, 2, 1], [1, 2, 0]];
  const lab = (i: number) => {
    const [, py] = pos[i];
    return i === 0
      ? { left: bx - 14 - 260, top: py - 50, width: 260, align: 'right' as const }
      : { left: bx + bw + 14, top: py - 58, width: 260, align: 'left' as const };
  };
  const g = Math.max(0, f - glowAt);
  const qs = 1 + 0.08 * Math.sin(f / 6) + (f >= glowAt ? 0.25 * Math.sin(Math.PI * Math.min(1, g / 40)) : 0);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, end - 8, 8) }}>
      <svg width={w} height={h} style={{ position: 'absolute', left: 0, top: 0 }}>
        <defs>
          {pos.map(([px, py], i) => <clipPath key={i} id={`${uid}-c${i}`}><circle cx={px} cy={py} r={R} /></clipPath>)}
          {pos.map(([px, py], i) => (
            <mask key={i} id={`${uid}-m${i}`}>
              <rect x={0} y={0} width={w} height={h} fill="#fff" />
              <circle cx={px} cy={py} r={R} fill="#000" />
            </mask>
          ))}
        </defs>
        <rect x={bx} y={by} width={bw} height={bh} rx={28} fill="rgba(255,255,255,0.7)" stroke="#b9c0d3" strokeWidth={Math.max(4, 6 * s)} />
        {pos.map(([px, py], i) => <circle key={i} cx={px} cy={py} r={R} fill={ACT[i]} fillOpacity={0.2} stroke={ACT[i]} strokeWidth={Math.max(4, 7 * s)} />)}
        {pairs.map(([a, b, c], k) => (
          <g key={k} mask={`url(#${uid}-m${c})`}>
            <g clipPath={`url(#${uid}-c${a})`}>
              <circle cx={pos[b][0]} cy={pos[b][1]} r={R} fill={PINK} fillOpacity={pulse} />
            </g>
          </g>
        ))}
      </svg>
      {boxLabel && (
        <div style={{ position: 'absolute', left: cx, top: by - 78, transform: `translateX(-50%) scale(${pop(f, boxLabelAt)})`, opacity: ease(f, boxLabelAt, 6), whiteSpace: 'nowrap', background: C.primary, color: '#fff', borderRadius: 999, padding: '8px 28px', fontSize: 52, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>{boxLabel}</div>
      )}
      {pos.map((_, i) => {
        const L = lab(i);
        const nm = ease(f, nameAt[i] ?? -100, 10);
        const nu = nums[i] ? ease(f, nums[i][1], 10) : 0;
        return (
          <div key={i} style={{ position: 'absolute', left: L.left, top: L.top, width: L.width, textAlign: L.align, lineHeight: 1.12 }}>
            <div style={{ fontSize: 52, fontWeight: 900, color: ACT[i], opacity: nm }}>{names[i]}</div>
            {nums[i] && <div style={{ fontSize: 56, fontWeight: 900, color: C.ink, opacity: nu, transform: `translateY(${(1 - nu) * 10}px)` }}>{nums[i][0]}</div>}
          </div>
        );
      })}
      {center && f >= center[1] && (
        <div style={{ position: 'absolute', left: cx - 60, top: cy - 48 * Math.max(0.75, s), width: 120, textAlign: 'center', fontSize: 84 * Math.max(0.75, s), fontWeight: 900, color: C.ink, transform: `scale(${Math.min(1.15, pop(f, center[1]))})` }}>{center[0]}</div>
      )}
      <div style={{ position: 'absolute', left: cx - 300 * s - 50, top: cy + 250 * s - 62, width: 100, textAlign: 'center', fontSize: 110, fontWeight: 900, color: PUR, opacity: ease(f, qAt, 10), transform: `scale(${qs})` }}>?</div>
      <div style={{ position: 'absolute', left: bx - 14 - 260, top: by + bh - 116, width: 260, textAlign: 'right', fontSize: 48, fontWeight: 700, lineHeight: 1.2, color: MET, opacity: ease(f, noteAt, 10) }}>not drawn<br />to scale</div>
    </div>
  );
};

// ---------- the four bins: how many instruments a person plays ----------
const Bins: React.FC<{ x: number; y: number; w: number; h: number; gap: number; appear: number[]; vals?: ([string, number] | null)[]; glow0?: number; wink?: number; valSize?: number; labSize?: number; end?: number }> = ({
  x, y, w, h, gap, appear, vals = [], glow0 = INF, wink = INF, valSize = 88, labSize = 48, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ opacity: 1 - ease(f, end - 8, 8) }}>
      {[0, 1, 2, 3].map((i) => {
        const g = i === 0 && f >= glow0 ? Math.sin(Math.PI * Math.min(1, (f - glow0) / 30)) : 0;
        const v = vals[i];
        const vp = v ? Math.min(1.12, pop(f, v[1])) : 0;
        const wk = (i === 0 || i === 3) && f >= wink ? Math.sin(Math.PI * Math.min(1, (f - wink) / 24)) : 0;
        return (
          <div key={i} style={{ position: 'absolute', left: x + i * (w + gap), top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: 24, background: '#fff', border: `5px solid ${g > 0.05 || (i === 0 && f >= glow0) ? PUR : '#b9c0d3'}`, boxShadow: g > 0.05 ? `0 0 ${28 * g}px ${PUR}` : '0 4px 14px rgba(30,40,80,0.08)', opacity: ease(f, appear[i], 10), transform: `translateY(${(1 - ease(f, appear[i], 12)) * 16}px)`, textAlign: 'center' }}>
            <div style={{ fontSize: labSize, fontWeight: 800, color: MET, marginTop: 10, whiteSpace: 'nowrap' }}>plays {i}</div>
            {v && <div style={{ fontSize: valSize, fontWeight: 900, lineHeight: 1.05, color: i === 0 ? OK : C.ink, opacity: Math.min(1, vp), transform: `scale(${vp * (1 + 0.18 * wk)})` }}>{v[0]}</div>}
          </div>
        );
      })}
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
      In a group of {mk(g(0), '50 people')}, {mk(g(1), '28')} play piano, {mk(g(2), '22')} play guitar, and {mk(g(3), '16')} play drums. Exactly {mk(g(4), '12')} people play exactly two of these, and {mk(g(5), '4')} play all three. How many people play {mk(g(6), 'none of them')}?
    </div>
  );
};
const CHOICES = ['4', '8', '12', '16', '20'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 0 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? PUR : 'transparent'}`, borderRadius: 18, padding: '8px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})`, whiteSpace: 'nowrap' }}>
            <span style={{ color: green ? '#fff' : MET, fontSize: Math.max(48, size * 0.8), marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- slot bars (one slot per name on a list) ----------
const SW = 26;
const BX = 100;
const Slot: React.FC<{ x: number; y: number; color: string; start: number; ring?: string; h?: number }> = ({ x, y, color, start, ring, h = 44 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 8);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: SW - 4, height: h, boxSizing: 'border-box', borderRadius: 7, background: color, border: ring ? `4px solid ${ring}` : 'none', boxShadow: ring ? `0 0 14px ${ring}` : 'none', opacity: o }} />;
};
const COUNTS = [28, 22, 16];
const STARTS = [0, 28, 50];
const NAMES = ['piano', 'guitar', 'drums'];
/** The three list bars (28 / 22 / 16 slots), sliding into one 66-slot bar at `mergeAt`; slots past the 50th glow at `glowAt`. */
const Lists: React.FC<{ y: number; appear: number; mergeAt: number; glowAt?: number }> = ({ y, appear, mergeAt, glowAt = INF }) => {
  const f = useCurrentFrame();
  const m = ease(f, mergeAt, 24);
  return (
    <>
      {COUNTS.map((n, r) => {
        const yy = y + r * 56 * (1 - m);
        const xx = BX + STARTS[r] * SW * m;
        return (
          <div key={r}>
            {Array.from({ length: n }, (_, i) => (
              <Slot key={i} x={xx + i * SW} y={yy} color={ACT[r]} start={appear + r * 8 + Math.floor(i * 0.5)} ring={STARTS[r] + i >= 50 && f >= glowAt ? ORG : undefined} />
            ))}
            <Label x={BX + (STARTS[r] + n) * SW * m + n * SW * (1 - m) + 16} y={yy - 2} center={false} start={appear + r * 8 + 10} end={mergeAt + 6} size={48} weight={900} color={ACT[r]}>{NAMES[r]}</Label>
            <Label x={BX + (STARTS[r] + n / 2) * SW} y={y + 44} start={mergeAt + 22} size={48} weight={900} color={ACT[r]}>{NAMES[r]}</Label>
          </div>
        );
      })}
    </>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => (
  <Venn uid="in" cx={960} cy={452} s={0.95} names={NAMES} nameAt={[wf(scene, 0, 'piano'), wf(scene, 0, 'guitar'), wf(scene, 0, 'drums')]}
    boxLabel="50 people" boxLabelAt={4} qAt={wf(scene, 0, 'none')} glowAt={wf(scene, 0, 'none')} noteAt={30} />
);

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const pulses = [wf(scene, 4, 'four'), wf(scene, 4, 'eight'), wf(scene, 4, 'twelve'), wf(scene, 4, 'sixteen'), wf(scene, 4, 'twenty')];
  const m = [wf(scene, 1, 'fifty'), wf(scene, 1, 'twenty-eight'), wf(scene, 1, 'twenty-two'), wf(scene, 1, 'sixteen'), wf(scene, 2, 'twelve'), wf(scene, 2, 'four'), wf(scene, 3, 'none')];
  const tagAt = wf(scene, 2, 'twelve');
  return (
    <>
      <Venn uid="q" cx={960 - 420 * k} cy={452 + 3 * k} s={0.95 - 0.35 * k} names={NAMES} nameAt={[-100, -100, -100]} boxLabel="50 people" boxLabelAt={-100} noteAt={-100}
        nums={[['28', wf(scene, 1, 'twenty-eight')], ['22', wf(scene, 1, 'twenty-two')], ['16', wf(scene, 1, 'sixteen')]]}
        center={['4', wf(scene, 2, 'four')]} pairAt={tagAt} qAt={-100} glowAt={wf(scene, 3, 'none')} />
      <Chip x={806} y={715} start={tagAt} color={PINK} size={52}>12 play exactly two</Chip>
      <QCard x={1010} y={130} w={870} sz={48} m={m} />
      <ChoiceRow x={1010} y={600} size={52} pulses={pulses} />
    </>
  );
};

// ---------- asked: four bins, one person in two circles ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const counted = wf(scene, 1, 'counted');
  const drumsAt = wf(scene, 1, 'drums');
  const p = ease(f, drumsAt, 22);
  // ends with the person AND both stickers inside the piano-and-drums-only region (not in the guitar circle)
  const tx = 1262 + (1340 - 1262) * p, ty = 204 + (309 - 204) * p;
  return (
    <>
      <QCard x={40} y={130} w={880} sz={48} />
      <ChoiceRow x={40} y={600} size={48} />
      <Venn uid="as" cx={1440} cy={300} s={0.58} names={NAMES} nameAt={[-100, -100, -100]} noteAt={-100} qAt={-100} />
      <Bins x={980} y={590} w={210} h={130} gap={16} appear={[wf(scene, 0, 'zero'), wf(scene, 0, 'one'), wf(scene, 0, 'two'), wf(scene, 0, 'three')]} glow0={wf(scene, 0, 'zero', 0, 0, 1)} labSize={48} />
      <Tok x={tx} y={ty} start={wf(scene, 1, 'piano')} size={52} dots={[{ color: TEAL }, { color: AMB, onAt: drumsAt }]} />
      <Chip x={40} y={715} start={counted} color={PUR} soft size={52}>counted in both</Chip>
    </>
  );
};

// ---------- pause: question, choices and the figure stay on screen ----------
const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={130} w={1800} sz={48} />
    <ChoiceRow x={60} y={388} size={50} />
    <Venn uid="p1" cx={1090} cy={634} s={0.5} names={NAMES} nameAt={[0, 0, 0]} nums={[['28', 0], ['22', 0], ['16', 0]]} center={['4', 0]} pairAt={0} boxLabel="50 people" boxLabelAt={0} noteAt={0} qAt={0} />
    <Chip x={1314} y={434} start={0} color={PINK} size={52}>12 play exactly two</Chip>
    <div style={{ position: 'absolute', left: 40, top: 480, transform: 'scale(0.75)', transformOrigin: '0 0' }}>
      <Countdown scene={scene} seconds={5} x={230} y={260} tick={TICK} />
    </div>
  </>
);

// ---------- solution 1: count the names on the lists ----------
const Names: SceneComponent = ({ scene }) => {
  const merge = wf(scene, 1, "that's", 0, -4);
  const fifty = wf(scene, 2, 'fifty');
  return (
    <>
      <Lists y={150} appear={wf(scene, 0, 'list')} mergeAt={merge} glowAt={wf(scene, 2, 'signed')} />
      {Array.from({ length: 50 }, (_, i) => <Slot key={i} x={BX + i * SW} y={264} color="#c9cfdd" start={fifty + Math.floor(i * 0.4)} />)}
      <Label x={BX + 50 * SW + 16} y={256} center={false} start={fifty + 10} size={48} color={MET}>50 people</Label>
      <EqSplit x={BX} y={335} parts={[[tc(TEAL, 28), wf(scene, 1, 'twenty-eight')], [T`+\,${tc(PUR, 22)}`, wf(scene, 1, 'twenty-two')], [T`+\,${tc(AMB, 16)}`, wf(scene, 1, 'sixteen')], [T`=\,66`, wf(scene, 1, 'sixty-six')]]} />
      <EqSplit x={BX} y={440} parts={[[T`12`, wf(scene, 3, 'twelve')], [T`\times\,2`, wf(scene, 3, 'exactly two', 1)], [T`=\,24`, wf(scene, 3, 'twenty-four')]]} />
      <Tok x={640} y={432} start={wf(scene, 3, 'two lists')} size={86} dots={[{ color: TEAL }, { color: AMB }]} />
      <Label x={800} y={450} center={false} start={wf(scene, 3, 'two lists', 1)} size={52} color={C.ink}>2 names each</Label>
      <EqSplit x={BX} y={545} parts={[[T`4`, wf(scene, 4, 'four')], [T`\times\,3`, wf(scene, 4, 'three', 0, 0, 1)], [T`=\,12`, wf(scene, 4, 'twelve')]]} />
      <Tok x={640} y={537} start={wf(scene, 4, 'all three')} size={86} dots={[{ color: TEAL }, { color: PUR }, { color: AMB }]} />
      <Label x={800} y={555} center={false} start={wf(scene, 4, 'three', 0, 0, 1)} size={52} color={C.ink}>3 names each</Label>
    </>
  );
};

// ---------- solution 1: sort people into bins ----------
const Answer1: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L4 = at(scene, 4);
  const end3 = lineEnd(scene, 3);
  const fill = wf(scene, 3, 'four');
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  return (
    <>
      <EqSplit x={100} y={140} parts={[[T`66`, w(0, 'sixty-six')], [T`-\,24`, w(0, 'minus twenty-four')], [T`-\,12`, w(0, 'minus twelve')], [T`=\,30`, w(0, 'thirty')]]} />
      <Chip x={800} y={140} start={w(0, 'exactly one')} color={C.primary} size={52}>exactly one</Chip>
      <Bins x={164} y={250} w={380} h={190} gap={24} appear={[L1, L1 + 4, L1 + 8, L1 + 12]}
        vals={[['4', fill], ['30', w(1, 'thirty')], ['12', w(1, 'twelve')], ['4', w(1, 'four')]]} glow0={w(2, 'none', 0, 0, 1)} wink={w(4, 'four')} />
      <EqSplit x={100} y={480} parts={[[T`30`, w(1, 'thirty')], [T`+\,12`, w(1, 'twelve')], [T`+\,4`, w(1, 'four')], [T`=\,46`, w(1, 'forty-six')]]} />
      <EqSplit x={100} y={590} parts={[[T`50`, w(2, 'fifty')], [T`-\,46`, w(2, 'forty-six')], [T`=`, w(2, 'forty-six', 0, 8)]]} box={{ at: w(2, 'none', 0, 0, 1), fillAt: fill, value: '4' }} />
      <ChoiceRow x={100} y={730} size={52} start={L4} greenAt={w(4, 'choice a', 1)} />
      <Confetti x={1500} y={600} start={end3} seed={5} />
      <Chime start={end3} />
    </>
  );
};

// ---------- solution 2: cross off the extras ----------
const Sol2: SceneComponent = ({ scene }) => {
  const L5 = at(scene, 5);
  const end4 = lineEnd(scene, 4);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const crossAt = w(0, 'cross');
  return (
    <>
      {NAMES.map((n, i) => (
        <Label key={n} x={1520} y={134 + i * 56} center={false} start={w(0, 'keep')} size={48} weight={900} color={ACT[i]}>
          <span style={{ display: 'inline-block', width: 34, height: 34, borderRadius: '50%', background: ACT[i], marginRight: 16 }} />{n}
        </Label>
      ))}
      <Tok x={110} y={138} start={w(0, 'keep')} size={140} dots={[{ color: TEAL }]} />
      <Tok x={620} y={138} start={w(0, 'keep', 0, 5)} size={140} dots={[{ color: TEAL }, { color: AMB, cross: crossAt }]} />
      <Tok x={1130} y={138} start={w(0, 'keep', 0, 10)} size={140} dots={[{ color: TEAL }, { color: PUR, cross: crossAt }, { color: AMB, cross: crossAt + 6 }]} />
      <Label x={620} y={286} center={false} start={w(1, 'one extra')} size={52} color={RED}>1 extra</Label>
      <Label x={1130} y={286} center={false} start={w(2, 'two extra')} size={52} color={RED}>2 extras</Label>
      <EqSplit x={100} y={365} parts={[[T`12`, w(1, 'twelve')], [T`\times\,1`, w(1, 'twelve', 0, 4)], [T`=\,12`, w(1, 'twelve', 0, 0, 1)]]} />
      <EqSplit x={100} y={455} parts={[[T`4`, w(2, 'four')], [T`\times\,2`, w(2, 'four', 0, 4)], [T`=\,8`, w(2, 'eight')]]} />
      <EqSplit x={100} y={545} parts={[[T`12`, w(3, 'twelve')], [T`+\,8`, w(3, 'eight')], [T`=\,20`, w(3, 'twenty')]]} />
      <EqSplit x={100} y={635} parts={[[T`66`, w(3, 'sixty-six')], [T`-\,20`, w(3, 'minus')], [T`=\,46`, w(3, 'forty-six')]]} />
      <EqSplit x={100} y={725} parts={[[T`50`, w(4, 'fifty')], [T`-\,46`, w(4, 'forty-six')], [T`=`, w(4, 'forty-six', 0, 10)]]} box={{ at: w(4, 'forty-six', 0, 10), fillAt: w(4, 'four'), value: '4' }} />
      <Confetti x={620} y={740} start={end4} seed={9} />
      <Chime start={end4} />
      <Card x={800} y={385} w={1060} h={420} start={L5} color={PUR} />
      <Label x={1330} y={425} start={L5 + 10} size={66} weight={900}>When to use it</Label>
      <Label x={1330} y={550} start={w(5, "don't")} size={60} weight={900} color={PUR}>You don't need the number</Label>
      <Label x={1330} y={655} start={w(5, 'exactly one')} size={60} weight={900} color={PUR}>who play exactly one</Label>
    </>
  );
};

// ---------- traps ----------
/** A little 30 / 12 / 4 row (people who play one, two, three). */
const Mini: React.FC<{ x: number; y: number; at30: number; at12: number; at4: number; flash?: number[]; flashAt?: number }> = ({ x, y, at30, at12, at4, flash = [], flashAt = INF }) => {
  const f = useCurrentFrame();
  const vals: [string, number, number][] = [['30', at30, 1], ['12', at12, 2], ['4', at4, 3]];
  return (
    <>
      {vals.map(([v, a, n], i) => {
        const fl = flash.includes(n) && f >= flashAt ? 0.5 + 0.5 * Math.sin((Math.min(f - flashAt, 45) / 10) * Math.PI) : 0; // pulses, then stays lit
        return (
          <div key={i} style={{ position: 'absolute', left: x + i * 270, top: y, width: 250, height: 134, boxSizing: 'border-box', borderRadius: 22, background: fl > 0.2 ? 'rgba(239,67,67,0.14)' : '#fff', border: `5px solid ${fl > 0.2 ? RED : '#b9c0d3'}`, opacity: ease(f, a, 8), textAlign: 'center' }}>
            <div style={{ fontSize: 48, fontWeight: 800, color: MET, lineHeight: 1.1, marginTop: 4 }}>plays {n}</div>
            <div style={{ fontSize: 56, fontWeight: 900, lineHeight: 1.05 }}>{v}</div>
          </div>
        );
      })}
    </>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const CX = [40, 980], CY = [130, 476];
  const hdr = (x: number, y: number, letter: string, val: string, s: number) => (
    <Chip x={x + 24} y={y + 20} start={s} color={RED} size={52}>{letter} · {val}</Chip>
  );
  return (
    <>
      <Card x={CX[0]} y={CY[0]} w={900} h={334} start={at(scene, 0)} />
      <Card x={CX[1]} y={CY[0]} w={900} h={334} start={at(scene, 3)} />
      <Card x={CX[0]} y={CY[1]} w={900} h={346} start={at(scene, 4)} />
      <Card x={CX[1]} y={CY[1]} w={900} h={346} start={at(scene, 5)} />
      {/* B */}
      {hdr(CX[0], CY[0], 'B', '8', w(0, 'eight'))}
      <Tok x={CX[0] + 300} y={CY[0] + 14} start={w(0, 'crossed')} size={96} dots={[{ color: TEAL, cross: w(0, 'names') }, { color: PUR, cross: w(0, 'names', 0, 8) }, { color: AMB, cross: w(0, 'names', 0, 16) }]} />
      <Label x={CX[0] + 480} y={CY[0] + 34} center={false} start={w(0, 'names')} size={48} color={RED}>all names off</Label>
      <Strike x={CX[0] + 470} y={CY[0] + 64} w={312} start={w(2, 'one name', 0, 0)} />
      <EqSplit x={CX[0] + 30} y={CY[0] + 106} size={60} parts={[[T`66`, w(1, 'sixty-six')], [T`-\,12`, w(1, 'minus twelve', 0, 0)], [T`-\,12`, w(1, 'minus those', 0, 0)], [T`=\,42`, w(1, 'forty-two')]]} />
      <EqSplit x={CX[0] + 30} y={CY[0] + 178} size={60} parts={[[T`50`, w(1, 'fifty')], [T`-\,42`, w(1, 'minus forty-two')], [T`=\,8`, w(1, 'eight')]]} />
      <Tok x={CX[0] + 620} y={CY[0] + 186} start={w(2, 'four')} size={72} dots={[{ color: TEAL }, { color: PUR, cross: w(2, 'one name') }, { color: AMB, cross: w(2, 'one name', 0, 6) }]} ring={OK} />
      <Label x={CX[0] + 30} y={CY[0] + 256} center={false} start={w(2, 'one name')} size={48} color={OK}>one name each stays</Label>
      {/* C */}
      {hdr(CX[1], CY[0], 'C', '12', w(3, 'twelve'))}
      <Label x={CX[1] + 30} y={CY[0] + 130} center={false} start={w(3, 'exactly two')} size={52}>12 play exactly two</Label>
      <Label x={CX[1] + 30} y={CY[0] + 220} center={false} start={w(3, 'given')} size={52} color={RED}>that's a given</Label>
      <Strike x={CX[1] + 26} y={CY[0] + 54} w={190} start={w(3, 'question')} color="#333" />
      {/* D */}
      {hdr(CX[0], CY[1], 'D', '16', w(4, 'sixteen'))}
      <EqSplit x={CX[0] + 300} y={CY[1] + 20} size={56} parts={[[T`50`, w(4, 'fifty')], [T`-\,30`, w(4, 'minus thirty')], [T`-\,4`, w(4, 'minus four')], [T`=\,16`, w(4, 'four', 0, 14)]]} />
      <Mini x={CX[0] + 30} y={CY[1] + 114} at30={w(4, 'thirty')} at12={w(4, 'twelve')} at4={w(4, 'four')} flash={[2]} flashAt={w(4, 'twelve')} />
      <Label x={CX[0] + 30} y={CY[1] + 264} center={false} start={w(4, 'twelve')} size={50} color={RED}>forgot the 12</Label>
      {/* E */}
      {hdr(CX[1], CY[1], 'E', '20', w(5, 'twenty'))}
      <EqSplit x={CX[1] + 300} y={CY[1] + 20} size={56} parts={[[T`50`, w(5, 'fifty')], [T`-\,30`, w(5, 'minus thirty')], [T`=\,20`, w(5, 'minus thirty', 1, 12)]]} />
      <Mini x={CX[1] + 30} y={CY[1] + 114} at30={w(5, 'thirty')} at12={w(5, 'only')} at4={w(5, 'only')} flash={[2, 3]} flashAt={w(5, 'exactly one')} />
      <Label x={CX[1] + 30} y={CY[1] + 264} center={false} start={w(5, 'exactly one')} size={50} color={RED}>forgot the 12 and the 4</Label>
    </>
  );
};

// ---------- variant ----------
const VNAMES = ['cat', 'dog', 'fish'];
const VennV: React.FC<{ scene: Scene; countdown?: boolean }> = ({ scene, countdown }) => {
  // the pause card shows the finished figure (numbers and names already spoken in the variant scene); wf only reads the variant scene's words
  const q = (i: number, p: string) => (countdown ? 0 : wf(scene, i, p));
  return (
    <>
      <Venn uid={countdown ? 'v2' : 'v'} cx={760} cy={470} s={0.8} names={VNAMES}
        nameAt={[q(0, 'cat'), q(0, 'dog'), q(0, 'fish')]} boxLabel="60 families" boxLabelAt={q(0, 'sixty')} noteAt={q(0, 'sixty')}
        nums={[['30', q(0, 'thirty')], ['26', q(0, 'twenty-six')], ['14', q(0, 'fourteen')]]}
        center={['3', q(1, 'three')]} pairAt={q(1, 'eleven')} qAt={q(2, 'none')} glowAt={countdown ? INF : q(2, 'none')} />
      <Chip x={1110} y={725} start={q(1, 'eleven')} color={PINK} size={52}>11 have exactly two</Chip>
      <Chip x={1130} y={135} start={q(2, 'none')} color={PUR} size={52}>how many have none?</Chip>
    </>
  );
};
const Variant: SceneComponent = ({ scene }) => <VennV scene={scene} />;
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VennV scene={scene} countdown />
    <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.8)', transformOrigin: '1660px 490px' }}>
      <Countdown scene={scene} seconds={5} x={1660} y={490} tick={TICK} />
    </div>
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const fill = wf(scene, 4, 'seven');
  const end = lineEnd(scene, 4);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  return (
    <>
      <EqSplit x={100} y={150} parts={[[T`30`, w(0, 'thirty')], [T`+\,26`, w(0, 'twenty-six')], [T`+\,14`, w(0, 'fourteen')], [T`=\,70`, w(0, 'seventy')]]} />
      <EqSplit x={100} y={270} parts={[[T`11\,\times\,1`, w(1, 'eleven')], [T`=\,11`, w(1, 'eleven', 0, 0, 1)]]} />
      <EqSplit x={960} y={270} parts={[[T`3\,\times\,2`, w(1, 'three')], [T`=\,6`, w(1, 'six')]]} />
      <Label x={560} y={282} center={false} start={w(1, 'two')} size={52} color={RED}>1 extra each</Label>
      <Label x={1335} y={282} center={false} start={w(1, 'three', 0, 0, 1)} size={52} color={RED}>2 extras each</Label>
      <EqSplit x={100} y={390} parts={[[T`11\,+\,6`, w(2, 'eleven')], [T`=\,17`, w(2, 'seventeen')]]} />
      <EqSplit x={960} y={390} parts={[[T`70\,-\,17`, w(2, 'seventy')], [T`=\,53`, w(2, 'fifty-three')]]} />
      <EqSplit x={100} y={540} size={72} parts={[[T`60`, w(3, 'sixty')], [T`-\,53`, w(3, 'fifty-three')], [T`=`, w(3, 'fifty-three', 0, 10)]]} box={{ at: w(3, 'none'), fillAt: fill, value: '7' }} />
      <Confetti x={1670} y={580} start={end} seed={7} />
      <Badge x={1670} y={580} value="7" start={fill} />
      <Label x={1670} y={720} start={fill} size={54} color={OK}>families</Label>
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  return (
    <>
      <Bins x={164} y={200} w={380} h={190} gap={24} appear={[2, 6, 10, 14]} vals={[['4', 2], ['30', 6], ['12', 10], ['4', 14]]} glow0={L1 + 20} />
      <Label x={960} y={440} start={w(0, 'each')} end={L1} size={60} weight={900} color={C.primary}>Count each person once</Label>
      <Label x={960} y={440} start={w(1, 'left')} size={60} weight={900} color={PUR}>Left from the total: plays none</Label>
      <SignOff start={at(scene, 2, 0.1)} text="Keep the rhythm going!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-names': Names,
  'sol1-answer': Answer1,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): three overlapping circles with a piano, a guitar and a drum, inside a box; one person with "?" outside the circles. No numbers.
export const Thumb: React.FC = () => {
  const s = 0.6, cx = 330, cy = 300;
  const R = R0 * s;
  const pos = OFF.map(([dx, dy]) => [cx + dx * s, cy + dy * s]);
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['How Many', <span key="u" style={{ color: RED }}>Left Out?</span>]}>
      <svg width={660} height={620} viewBox="0 0 660 620">
        <rect x={20} y={20} width={620} height={580} rx={36} fill="rgba(255,255,255,0.7)" stroke="#b9c0d3" strokeWidth={8} />
        {pos.map(([px, py], i) => <circle key={i} cx={px} cy={py} r={R} fill={ACT[i]} fillOpacity={0.22} stroke={ACT[i]} strokeWidth={8} />)}
        {/* piano */}
        <g transform="translate(168 168)">
          <rect x={0} y={0} width={96} height={64} rx={8} fill="#fff" stroke={C.ink} strokeWidth={5} />
          {[16, 32, 48, 64, 80].map((x) => <line key={x} x1={x} y1={0} x2={x} y2={64} stroke={C.ink} strokeWidth={2} />)}
          {[12, 28, 60, 76].map((x) => <rect key={x} x={x - 5} y={0} width={10} height={38} fill={C.ink} />)}
        </g>
        {/* guitar */}
        <g transform="translate(452 160) rotate(35)">
          <ellipse cx={0} cy={50} rx={34} ry={42} fill="#c98a4b" stroke={C.ink} strokeWidth={5} />
          <circle cx={0} cy={50} r={11} fill={C.ink} />
          <rect x={-8} y={-52} width={16} height={72} fill="#7a5230" stroke={C.ink} strokeWidth={4} />
          <rect x={-14} y={-70} width={28} height={22} rx={5} fill={C.ink} />
        </g>
        {/* drum */}
        <g transform="translate(282 430)">
          <rect x={0} y={14} width={96} height={64} fill="#fff" stroke={C.ink} strokeWidth={5} />
          <ellipse cx={48} cy={14} rx={48} ry={16} fill="#fff" stroke={C.ink} strokeWidth={5} />
          <ellipse cx={48} cy={78} rx={48} ry={16} fill="#fff" stroke={C.ink} strokeWidth={5} />
          <line x1={14} y1={26} x2={34} y2={72} stroke={RED} strokeWidth={5} />
          <line x1={62} y1={72} x2={82} y2={26} stroke={RED} strokeWidth={5} />
        </g>
        {/* a person outside the circles, with a question mark */}
        <g transform="translate(40 470) scale(1.1)">
          <circle cx={50} cy={50} r={47} fill={GREY} stroke="#b9c0d3" strokeWidth={4} />
          <circle cx={50} cy={38} r={15} fill={MET} />
          <path d="M22 80 Q50 44 78 80 Q50 92 22 80 Z" fill={MET} />
        </g>
        <text x={157} y={562} fontSize={110} fontWeight={900} fill={PUR}>?</text>
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
