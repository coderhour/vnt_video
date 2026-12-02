import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-01-halves-in-groups';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const MET = '#8d9ab3';
const NEU = '#e8eaf1';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];

/** Scene-relative frame of the nth occurrence of a spoken word (words.json token, lower case) in line i. */
const wd = (s: Scene, i: number, tok: string, nth = 0, off = 0) => {
  let seen = 0;
  for (const [t, fr] of WS(s, i)) {
    if (t === tok) {
      if (seen++ === nth) return s.lines[i].from + fr + off;
    }
  }
  throw new Error(`word "${tok}" #${nth} not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const dfr = (a: number | string, b: number | string) => T`\dfrac{${a}}{${b}}`;

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
const W = (t: string) => <span>{t}</span>;
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; start?: number; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: typeof t === 'string' ? size * 0.78 : size, fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; rot?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 48, center = false, soft = false, rot = 0, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p}) rotate(${rot}deg)`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 26px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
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
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)), textAlign: center ? 'center' : 'left' }}>{children}</div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string; dim?: number }> = ({ x, y, w, h, start, end = INF, color = RED, dim = 1 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) * dim }} />;
};

/** A group that fades in at `from` and out at `to`; `dimAt` fades it to 0.3 (a card whose line is over). */
const Win: React.FC<{ from?: number; to?: number; dimAt?: number; children: React.ReactNode }> = ({ from = 0, to = INF, dimAt = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8)) * (1 - 0.7 * ease(f, dimAt, 10));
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

const Pill: React.FC<{ x: number; y: number; start: number; end?: number; color: string; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, color, center = false, children }) => (
  <Chip x={x} y={y} start={start} end={end} color={color} soft center={center} size={48}>{children}</Chip>
);

// ---------- fraction tiles and the group staircase ----------
const TW = 104, TH = 136, GAP = 8;
type Hl = { r: number; c: number; color: string; start: number; end?: number };
type Bd = { r: number; c: number; text: string; start: number };

const TileBox: React.FC<{ x: number; y: number; a: number | string; b: number | string; w?: number; h?: number; fs?: number; start?: number; end?: number; color?: string; hlStart?: number; dim?: number; dashed?: boolean; badge?: { text: string; start: number }; bg?: string; txt?: string }> = ({
  x, y, a, b, w = TW, h = TH, fs = 48, start = 0, end = INF, color, hlStart = 0, dim = 1, dashed = false, badge, bg, txt = C.ink,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const pulse = color ? 1 + 0.09 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - hlStart) / 18))) : 1;
  const bdOn = badge && f >= badge.start;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: 18, background: color ? `${color}22` : bg ?? NEU, border: `${color ? 7 : 3}px ${dashed ? 'dashed' : 'solid'} ${color ?? '#cfd4e2'}`,
      lineHeight: 1, display: 'flex', alignItems: 'center', justifyContent: badge ? 'flex-start' : 'center', paddingLeft: badge ? 20 : 0, opacity: ease(f, start, 8) * (1 - ease(f, end - 6, 6)) * dim, transform: `scale(${pulse})`, boxShadow: color ? `0 0 18px ${color}66` : 'none' }}>
      {a !== '' && <Tex tex={dfr(a, b)} size={fs} color={txt} />}
      {badge && bdOn && (
        <div style={{ position: 'absolute', right: 12, top: (h - 66) / 2, width: 66, height: 66, borderRadius: '50%', background: VIO, color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, badge.start)})` }}>{badge.text}</div>
      )}
    </div>
  );
};

const tp = (x: number, y: number, r: number, c: number, r0 = 1, tw = TW, th = TH, gap = GAP) => ({ left: x + (c - 1) * (tw + gap), top: y + (r - r0) * (th + gap) });

const Stair: React.FC<{ x: number; y: number; r0?: number; r1?: number; tw?: number; th?: number; fs?: number; gap?: number; labels?: boolean; dots?: boolean; start?: number; end?: number; hl?: Hl[]; bd?: Bd[]; dim?: number }> = ({
  x, y, r0 = 1, r1 = 4, tw = TW, th = TH, fs = 48, gap = GAP, labels = false, dots = true, start = 0, end = INF, hl = [], bd = [], dim = 1,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) * dim }}>
      {range(r1 - r0 + 1).map((k) => {
        const r = r0 + k;
        return (
          <div key={r}>
            {labels && (
              <div style={{ position: 'absolute', left: x - 214, width: 200, textAlign: 'right', top: y + k * (th + gap) + th / 2 - 31, fontSize: 48, fontWeight: 800, color: C.muted }}>group {r}</div>
            )}
            {range(r).map((j) => {
              const c = j + 1;
              const p = tp(x, y, r, c, r0, tw, th, gap);
              const hs = hl.filter((h) => h.r === r && h.c === c && f >= h.start && f < (h.end ?? INF));
              const h = hs[hs.length - 1];
              const b = bd.find((q) => q.r === r && q.c === c);
              return <TileBox key={c} x={p.left} y={p.top} a={c} b={r + 1 - c} w={tw} h={th} fs={fs} color={h?.color} hlStart={h?.start} badge={bd.length ? (b ? { text: b.text, start: b.start } : { text: '', start: INF }) : undefined} />;
            })}
          </div>
        );
      })}
      {dots && <div style={{ position: 'absolute', left: x + 8, top: y + (r1 - r0 + 1) * (th + gap) - 6, width: tw, textAlign: 'center', fontSize: 64, fontWeight: 900, color: C.muted, lineHeight: 1 }}>⋮</div>}
    </div>
  );
};

/** A free row of tiles. `items` = [a, b] pairs; start per tile. */
const TileRow: React.FC<{ x: number; y: number; items: [number, number][]; starts: number[]; colors?: (string | undefined)[]; hls?: number[]; dims?: number[]; end?: number; fs?: number; w?: number; h?: number }> = ({
  x, y, items, starts, colors = [], hls = [], dims = [], end = INF, fs = 48, w = TW, h = TH,
}) => (
  <>
    {items.map(([a, b], i) => (
      <TileBox key={i} x={x + i * (w + GAP)} y={y} a={a} b={b} w={w} h={h} fs={fs} start={starts[i]} end={end} color={colors[i]} hlStart={hls[i] ?? starts[i]} dim={dims[i] ?? 1} />
    ))}
  </>
);

// ---------- question card and the five value chips ----------
const mk = (on: number, children: React.ReactNode) => <HiMark on={on}>{children}</HiMark>;
const HiMark: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => {
  const f = useCurrentFrame();
  const p = on >= INF ? 0 : ease(f, on, 18);
  return (
    <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone', padding: '0 4px' }}>
      {children}
    </span>
  );
};
const QCard: React.FC<{ x?: number; y?: number; w: number; sz?: number; m1?: number; m2?: number; m3?: number; m4?: number }> = ({ x = 60, y = 140, w, sz = 48, m1 = INF, m2 = INF, m3 = INF, m4 = INF }) => {
  const f = useCurrentFrame();
  const F = (a: number, b: number) => <Tex tex={dfr(a, b)} size={sz} />;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '12px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.3, ...fadeUp(f, 0, 8) }}>
      Fractions are {mk(m1, 'listed in groups')}: {F(1, 1)}; then {F(1, 2)}, {F(2, 1)}; then {F(1, 3)}, {F(2, 2)}, {F(3, 1)}; then {F(1, 4)}, {F(2, 3)}, {F(3, 2)}, {F(4, 1)}; and so on. {mk(m4, 'Each group has one more fraction than the group before it')}, and {mk(m2, 'no fraction is simplified')}. {mk(m3, <>At which place in the list does a fraction equal to <Tex tex={dfr(1, 2)} size={sz} /> appear for the <span>5</span>th time?</>)}
    </div>
  );
};
const CHOICES = ['59', '96', '101', '110', '142'];
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size = 50, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 1 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ position: 'relative', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 28px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

/** Compact pause countdown (ring + label), for the pause cards where the question card needs the room. */
const MiniCount: React.FC<{ scene: Scene; seconds: number; x: number; y: number }> = ({ scene, seconds, x, y }) => {
  const f = useCurrentFrame();
  const start = scene.frames - seconds * 30;
  const left = Math.max(0, Math.min(seconds, Math.ceil((scene.frames - f) / 30)));
  const p = Math.max(0, Math.min(1, (f - start) / (seconds * 30)));
  const R = 80;
  const circ = 2 * Math.PI * R;
  return (
    <div style={{ position: 'absolute', left: x, top: y, ...fadeUp(f, 0) }}>
      <div style={{ position: 'absolute', right: 210, top: 50, whiteSpace: 'nowrap', fontSize: 64, fontWeight: 900 }}>Pause &amp; try it<span style={{ color: GRN }}>!</span></div>
      <svg width={190} height={190} viewBox="-95 -95 190 190" style={{ position: 'absolute', left: -190, top: 0 }}>
        <circle r={R} fill={C.card} stroke={C.line} strokeWidth={16} />
        <circle r={R} fill="none" stroke={GRN} strokeWidth={16} strokeLinecap="round" strokeDasharray={circ} strokeDashoffset={circ * p} transform="rotate(-90)" opacity={ease(f, start - 10, 10)} />
        <text y={4} fontSize={88} fontWeight={900} textAnchor="middle" dominantBaseline="middle" fill={C.ink}>{left}</text>
      </svg>
      {range(seconds).map((i) => (
        <Sequence key={i} from={start + i * 30} durationInFrames={10} layout="none">
          <Audio src={TICK} volume={0.2} />
        </Sequence>
      ))}
    </div>
  );
};

// ---------- the place number line (sol2) ----------
const NLX = (k: number) => 260 + k * 350;
const NLY = 740;
const PLACES = [2, 12, 31, 59, 96];
const NumLine: React.FC<{ dots: number[]; hops: number[]; hopLabels: string[] }> = ({ dots, hops, hopLabels }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      <div style={{ position: 'absolute', left: 100, top: NLY - 4, width: 1720, height: 8, borderRadius: 4, background: MET, opacity: ease(f, 0, 12) }} />
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        {range(4).map((k) => {
          if (hops[k] === undefined || f < hops[k]) return null;
          const x0 = NLX(k), x1 = NLX(k + 1);
          const p = ease(f, hops[k], 14);
          return <path key={k} d={`M ${x0} ${NLY - 14} Q ${(x0 + x1) / 2} ${NLY - 150} ${x1} ${NLY - 14}`} fill="none" stroke={VIO} strokeWidth={7} strokeLinecap="round" strokeDasharray={420} strokeDashoffset={420 * (1 - p)} opacity={0.85} />;
        })}
      </svg>
      {range(4).map((k) => hops[k] !== undefined && hopLabels[k] ? (
        <Chip key={k} x={(NLX(k) + NLX(k + 1)) / 2} y={NLY - 160} center start={hops[k] + 6} color={VIO} size={48}>{hopLabels[k]}</Chip>
      ) : null)}
      {PLACES.map((v, k) => {
        if (dots[k] === undefined || f < dots[k]) return null;
        const last = k === 4;
        return (
          <div key={k}>
            <div style={{ position: 'absolute', left: NLX(k) - 20, top: NLY - 20, width: 40, height: 40, borderRadius: '50%', background: last ? OK : GRN, transform: `scale(${pop(f, dots[k])})`, boxShadow: '0 4px 12px rgba(12,194,129,0.4)' }} />
            <div style={{ position: 'absolute', left: NLX(k) - 80, top: NLY + 28, width: 160, textAlign: 'center', fontSize: 56, fontWeight: 900, color: last ? OK : C.ink, opacity: ease(f, dots[k], 8) }}>{v}</div>
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const half = wd(scene, 0, 'half');
  const fifth = wd(scene, 0, 'fifth');
  const wig = f >= half ? Math.sin((f - half) / 3) * 6 * (1 - ease(f, half + 24, 20)) : 0;
  return (
    <>
      <Stair x={420} y={130} tw={140} th={150} fs={56} gap={10} />
      <div style={{ position: 'absolute', left: 1240, top: 260, whiteSpace: 'nowrap', opacity: ease(f, half, 8), transform: `scale(${pop(f, half)}) rotate(${wig}deg)`, background: AMB, color: '#fff', borderRadius: 70, padding: '10px 50px 10px 44px', fontSize: 80, fontWeight: 900, display: 'flex', alignItems: 'center', gap: 12, boxShadow: '0 6px 24px rgba(30,40,80,0.15)' }}>
        <Tex tex={dfr(1, 2) + T`\,?`} size={96} color="#fff" />
      </div>
      <Chip x={1240} y={560} start={fifth} color={VIO} size={64}>5th time?</Chip>
    </>
  );
};

// ---------- question ----------
const SX = 130, SY = 150;
const Question: SceneComponent = ({ scene }) => {
  const l2 = (i: number, t: number) => wd(scene, 1, 'one', i, t);
  const pulses = [wd(scene, 4, 'fifty-nine'), wd(scene, 4, 'ninety-six'), wd(scene, 4, 'one', 0), wd(scene, 4, 'one', 1), wd(scene, 4, 'one', 2)];
  const hl: Hl[] = [
    { r: 1, c: 1, color: AMB, start: wd(scene, 1, 'one', 0), end: wd(scene, 1, 'then') },
    { r: 2, c: 1, color: AMB, start: wd(scene, 1, 'one', 1), end: wd(scene, 2, 'then') },
    { r: 2, c: 2, color: AMB, start: wd(scene, 1, 'two', 1), end: wd(scene, 2, 'then') },
    { r: 2, c: 3, color: AMB, start: wd(scene, 1, 'one', 3), end: 0 },
    { r: 3, c: 1, color: AMB, start: wd(scene, 2, 'one', 0), end: wd(scene, 2, 'each') },
    { r: 3, c: 2, color: AMB, start: wd(scene, 2, 'two', 0), end: wd(scene, 2, 'each') },
    { r: 3, c: 3, color: AMB, start: wd(scene, 2, 'three', 1), end: wd(scene, 2, 'each') },
  ].filter((h) => h.c <= h.r);
  void l2;
  const tagStart = [wd(scene, 2, 'each'), wd(scene, 2, 'group'), wd(scene, 2, 'is')];
  return (
    <>
      <Stair x={SX} y={SY} hl={hl} />
      {tagStart.map((s, k) => (
        <Label key={k} x={74} y={SY + (k + 1) * (TH + GAP) - 33} start={s} size={48} color={VIO} weight={900}>+1</Label>
      ))}
      <QCard x={620} y={140} w={1240} m1={wd(scene, 1, 'groups')} m4={wd(scene, 2, 'each')} m2={wd(scene, 3, 'nothing')} m3={wd(scene, 3, 'at')} />
      <ChoiceRow x={620} y={690} size={50} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const x0 = 270, y0 = 150;
  const cx = (r: number, c: number) => tp(x0, y0, r, c).left + TW / 2;
  const cy = (r: number, c: number) => tp(x0, y0, r, c).top + TH / 2;
  const path = [[1, 1], [2, 1], [2, 2], [3, 1], [3, 2], [3, 3]];
  const d = path.map(([r, c], i) => `${i ? 'L' : 'M'} ${cx(r, c)} ${cy(r, c)}`).join(' ');
  const ps = wd(scene, 1, 'counting');
  const p = ease(f, ps, 70);
  return (
    <>
      <Stair x={x0} y={y0} labels />
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, pointerEvents: 'none' }}>
        {f >= ps && <path d={d} fill="none" stroke={AMB} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={900} strokeDashoffset={900 * (1 - p)} opacity={0.35} />}
      </svg>
      <Pill x={tp(x0, y0, 1, 1).left + TW + 22} y={y0 + 24} start={wd(scene, 1, 'one', 1)} color={VIO}>place 1</Pill>
      {/* what we know */}
      <Label x={820} y={140} start={wd(scene, 0, 'equal')} center={false} size={60} weight={900} color={GRN}>What we know</Label>
      <EqSplit x={820} y={230} size={60} parts={[[W('equal to'), wd(scene, 0, 'equal')], [dfr(1, 2) + ':', wd(scene, 0, 'one')], [W('bottom = 2 × top'), wd(scene, 0, 'bottom')]]} />
      <TileBox x={860} y={420} a={2} b={4} w={150} h={170} fs={64} start={wd(scene, 0, 'two')} color={OK} hlStart={wd(scene, 0, 'two')} />
      <Pill x={1060} y={485} start={wd(scene, 0, 'unsimplified')} color={OK}>2/4 counts!</Pill>
      <ChoiceRow x={270} y={770} size={48} />
    </>
  );
};

// ---------- pause cards ----------
const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1800} />
    <ChoiceRow x={60} y={560} size={50} />
    <MiniCount scene={scene} seconds={5} x={1800} y={640} />
  </>
);

// ---------- sol1-sum ----------
const Sum: SceneComponent = ({ scene }) => {
  const x0 = 270, y0 = 130, tw = 190, gap = 56;
  const L2 = at(scene, 2), L3 = at(scene, 3);
  const bd: Bd[] = [
    { r: 1, c: 1, text: '2', start: wd(scene, 1, 'two', 0) },
    { r: 2, c: 1, text: '3', start: wd(scene, 1, 'three', 0) },
    { r: 2, c: 2, text: '3', start: wd(scene, 1, 'three', 0, 4) },
    ...[1, 2, 3].map((c) => ({ r: 3, c, text: '4', start: wd(scene, 1, 'four', 0, c * 3) })),
  ];
  const hl: Hl[] = [
    { r: 3, c: 1, color: AMB, start: wd(scene, 3, 'one') },
    { r: 3, c: 2, color: AMB, start: wd(scene, 3, 'two') },
    { r: 3, c: 3, color: AMB, start: wd(scene, 3, 'three') },
  ];
  return (
    <>
      <Stair x={x0} y={y0} tw={tw} gap={gap} labels dots={false} bd={bd} hl={hl} />
      {[1, 2, 3].map((c) => (
        <Label key={c} x={tp(x0, y0, 3, c, 1, tw, TH, gap).left + tw / 2} y={tp(x0, y0, 3, c, 1, tw, TH, gap).top + TH + 6} start={wd(scene, 3, ['one', 'two', 'three'][c - 1])} size={48} color={VIO} weight={900}>spot {c}</Label>
      ))}
      <Label x={1130} y={150} center={false} start={wd(scene, 0, 'add')} size={64} weight={900} end={L2}>top + bottom</Label>
      <EqSplit x={1130} y={260} size={56} end={L2} parts={[[T`1 + 2 =`, wd(scene, 1, 'plus', 0)], [T`3`, wd(scene, 1, 'three', 0)]]} />
      <EqSplit x={1130} y={350} size={56} end={L2} parts={[[T`2 + 1 =`, wd(scene, 1, 'plus', 1)], [T`3`, wd(scene, 1, 'three', 0)]]} />
      <Card x={1100} y={150} w={760} h={250} start={wd(scene, 2, 'so')} color={OK} />
      <Label x={1130} y={170} center={false} start={wd(scene, 2, 'every')} size={56}>every fraction in group <Tex tex="n" size={56} />:</Label>
      <EqSplit x={1130} y={265} size={56} parts={[[W('top + bottom ='), wd(scene, 2, 'same')], [T`n + 1`, wd(scene, 2, 'plus')]]} lastColor={OK} />
      <Label x={1130} y={520} center={false} start={wd(scene, 3, 'the', 1)} size={56} color={VIO} weight={900}>top = spot in the group</Label>
    </>
  );
};

// ---------- sol1-halves ----------
const COLS = { half: 920, sum: 1050, grp: 1400, spot: 1680 };
const ROWY = [210, 338, 466, 594, 722];
const Halves: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const cell = (x: number, y: number, start: number, tex: string, color: string = C.ink) => (
    <EqSplit x={x} y={y} size={tex.startsWith('\\dfrac') ? 48 : 54} parts={[[tex.startsWith('\\dfrac') || /^[0-9]+$/.test(tex) ? tex : <span style={{ color }}>{tex}</span>, start]]} color={color} />
  );
  const w2 = (i: number, tok: string, nth = 0, off = 0) => wd(scene, i, tok, nth, off);
  const g5 = [[1, 5], [2, 4], [3, 3], [4, 2], [5, 1]] as [number, number][];
  return (
    <>
      <EqSplit x={60} y={150} size={56} parts={[[W('bottom ='), w2(0, 'bottom')], [W('2 ×'), w2(0, 'twice')], [W('top'), w2(0, 'top', 1)]]} />
      <EqSplit x={60} y={235} size={56} parts={[[W('top + bottom ='), w2(0, 'so')], [W('3 ×'), w2(0, 'three')], [W('top'), w2(0, 'top', 2)]]} />
      {/* table */}
      {([['half', COLS.half, 'half'], ['top + bottom', COLS.sum, 'bottom'], ['group', COLS.grp, 'group'], ['spot', COLS.spot, 'spot']] as [string, number, string][]).map(([t, x]) => (
        <Label key={t} x={x} y={140} center={false} start={L(1)} size={48} color={C.muted} weight={900}>{t}</Label>
      ))}
      {ROWY.slice(0, 4).map((y, i) => <div key={`sep${i}`} style={{ position: 'absolute', left: 895, top: y + 118, width: 965, height: 2, background: '#e2e5ee' }} />)}
      {cell(COLS.half, ROWY[0], w2(1, 'one'), dfr(1, 2))}
      {cell(COLS.sum, ROWY[0], w2(1, 'three'), '3')}
      {cell(COLS.grp, ROWY[0], w2(1, 'two', 1), 'group 2')}
      {cell(COLS.half, ROWY[1], w2(1, 'two', 2), dfr(2, 4))}
      {cell(COLS.sum, ROWY[1], w2(1, 'six'), '6')}
      {cell(COLS.grp, ROWY[1], w2(1, 'five'), 'group 5')}
      {cell(COLS.half, ROWY[2], w2(3, 'three'), dfr(3, 6))}
      {cell(COLS.grp, ROWY[2], w2(3, 'eight'), 'group 8')}
      {cell(COLS.half, ROWY[3], w2(3, 'four'), dfr(4, 8))}
      {cell(COLS.grp, ROWY[3], w2(3, 'eleven'), 'group 11')}
      <Card x={895} y={ROWY[4] - 8} w={965} h={132} start={w2(4, 'fifth')} color={OK} />
      {cell(COLS.half, ROWY[4], w2(4, 'five', 0), dfr(5, 10), OK)}
      <EqSplit x={COLS.sum} y={ROWY[4]} size={52} parts={[[T`5 +`, w2(4, 'five', 1)], [T`10 =`, w2(4, 'ten', 1)], [T`15`, w2(4, 'fifteen')]]} />
      {cell(COLS.grp, ROWY[4], w2(4, 'fourteen'), 'group 14', OK)}
      {cell(COLS.spot, ROWY[4], w2(4, 'five', 2), 'spot 5', OK)}
      {/* group 5 row */}
      <Label x={60} y={325} center={false} start={w2(2, 'five', 0)} size={48} color={C.muted} weight={900}>group 5</Label>
      <TileRow x={60} y={385} items={g5} starts={[w2(2, 'one'), w2(2, 'two', 0), w2(2, 'three', 0, 0), w2(2, 'three', 1, 12), w2(2, 'three', 1, 20)]}
        colors={[undefined, OK, undefined, undefined, undefined]} hls={[0, w2(2, 'yes'), 0, 0, 0]} dims={[1, 1, 1, 0.3, 0.3]} />
      <Pill x={60 + 112 - 6} y={520} start={w2(2, 'second')} color={OK}>second</Pill>
      {/* group chain */}
      {[2, 5, 8, 11].map((g, k) => (
        <Label key={g} x={70 + k * 220} y={680} center={false} size={64} weight={900} start={[w2(3, 'three'), w2(3, 'six'), w2(3, 'eight'), w2(3, 'eleven')][k]} color={k === 0 ? C.ink : C.ink}>{g}</Label>
      ))}
      {[0, 1, 2].map((k) => (
        <Label key={k} x={70 + k * 220 + 90} y={680} center={false} size={64} weight={900} start={[w2(3, 'six'), w2(3, 'eight'), w2(3, 'eleven')][k] - 6} color={MET}>→</Label>
      ))}
      {[0, 1, 2].map((k) => (
        <Pill key={k} x={70 + k * 220 + 70} y={600} start={w2(3, 'three', 1, 0) + k * 5} color={VIO}>+3</Pill>
      ))}
    </>
  );
};

// ---------- sol1-count ----------
const BX = (k: number) => 70 + (k - 1) * 66; // bar k left edge
const BASE = 590;
const UNIT = 32;
const Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L3 = at(scene, 3);
  const w = (i: number, tok: string, nth = 0, off = 0) => wd(scene, i, tok, nth, off);
  const barStart = (k: number) => (k === 1 ? w(0, 'one', 1) : k === 2 ? w(0, 'two') : k === 3 ? w(0, 'three') : k === 13 ? w(0, 'thirteen', 1) : w(0, 'up') + (k - 4) * 1);
  const pairStarts = [w(1, 'one'), w(1, 'two'), w(1, 'and', 0, 4), w(1, 'and', 0, 18), w(1, 'so', 0, 22), w(1, 'six')];
  const labelStart: Record<number, number> = { 1: barStart(1), 2: barStart(2), 3: barStart(3), 13: barStart(13), 12: w(1, 'twelve'), 7: w(1, 'seven'), 14: INF };
  const apexX = (BX(7) + 28);
  return (
    <>
      {/* bars: groups 1 to 13 */}
      <Win from={0} to={L3}>
        <Label x={70} y={125} center={false} start={w(0, 'groups')} size={52} weight={900}>groups 1 to 13</Label>
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
          {range(6).map((i) => {
            const k = i + 1;
            if (f < pairStarts[i]) return null;
            const xa = BX(k) + 28, xb = BX(14 - k) + 28;
            const d = 24 + (7 - k) * 22;
            return <path key={k} d={`M ${xa} ${BASE + 74} Q ${(xa + xb) / 2} ${BASE + 74 + 2 * d} ${xb} ${BASE + 74}`} fill="none" stroke={[GRN, VIO, AMB, GRN, VIO, AMB][i]} strokeWidth={6} strokeLinecap="round" opacity={0.8} />;
          })}
        </svg>
        {range(13).map((i) => {
          const k = i + 1;
          const s = barStart(k);
          if (f < s) return null;
          const pairIdx = k <= 6 ? k : k >= 8 ? 14 - k : -1;
          const flashOn = pairIdx >= 1 && f >= pairStarts[pairIdx - 1] && f < pairStarts[pairIdx - 1] + 26;
          const mid = k === 7 && f >= w(1, 'seven');
          const col = mid ? AMB : flashOn ? [GRN, VIO, AMB, GRN, VIO, AMB][pairIdx - 1] : VIO;
          return (
            <div key={k}>
              <div style={{ position: 'absolute', left: BX(k), width: 56, bottom: 1080 - BASE, height: k * UNIT * ease(f, s, 8), borderRadius: '10px 10px 0 0', background: col, opacity: flashOn || mid ? 1 : 0.55, boxShadow: mid ? `0 0 24px ${AMB}` : 'none' }} />
              {labelStart[k] !== undefined && f >= labelStart[k] && (
                <div style={{ position: 'absolute', left: BX(k) - 8, width: 72, top: BASE + 8, textAlign: 'center', fontSize: 48, fontWeight: 900, color: mid ? AMB : C.ink, opacity: ease(f, labelStart[k], 8) }}>{k}</div>
              )}
            </div>
          );
        })}
        {pairStarts.map((s, i) => (
          <Chip key={i} x={apexX} y={BASE + 74 + (24 + (6 - i) * 22) + 2 * 0 - 8} center start={s} end={s + 28} color={[GRN, VIO, AMB, GRN, VIO, AMB][i]} size={48}>14</Chip>
        ))}
        <Chip x={980} y={190} start={w(0, 'fourteen')} color={VIO} soft>before group 14</Chip>
        <EqSplit x={980} y={290} size={64} parts={[[T`6 \times`, w(1, 'six')], [T`14`, w(1, 'fourteen')], [T`= 84`, w(2, 'eighty-four')]]} />
        <EqSplit x={980} y={390} size={64} parts={[[T`+\,7`, w(1, 'seven')]]} />
        <EqSplit x={980} y={500} size={64} parts={[[T`84 +`, w(2, 'eighty-four')], [T`7`, w(2, 'seven')], [T`= 91`, w(2, 'ninety-one')]]} lastColor={OK} />
        <Chip x={980} y={620} start={w(2, 'fractions')} color={GRN} soft>91 fractions before group 14</Chip>
      </Win>
      {/* group 14 */}
      <Win from={L3}>
        <Label x={160} y={170} center={false} start={L3} size={56} weight={900}>group 14 (14 fractions)</Label>
        <TileRow x={160} y={250} items={[[1, 14], [2, 13], [3, 12], [4, 11], [5, 10]]} starts={[L3 + 6, L3 + 10, L3 + 14, L3 + 18, w(3, 'five')]}
          colors={[undefined, undefined, undefined, undefined, OK]} />
        <Label x={160 + 5 * (TW + GAP)} y={278} center={false} start={L3 + 22} size={64} color={MET} weight={900}>…</Label>
        <Pill x={160 + 4 * (TW + GAP) - 10} y={385} start={w(3, 'fifth')} color={VIO}>spot 5</Pill>
        <EqSplit x={160} y={540} size={80} parts={[[T`91 +`, w(3, 'ninety-one')], [T`5`, w(3, 'five', 1)], [T`= 96`, w(4, 'ninety-six')]]} lastColor={OK} />
        <Confetti x={1450} y={430} start={w(4, 'ninety-six')} seed={96} />
        <Badge x={1450} y={430} value="96" start={w(4, 'ninety-six')} />
        <ChoiceRow x={160} y={740} size={50} greenAt={w(4, 'ninety-six')} />
      </Win>
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

// ---------- sol2 ----------
const S2X = 680, S2Y = 110;
const Sol2: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4), L5 = at(scene, 5);
  const w = (i: number, tok: string, nth = 0, off = 0) => wd(scene, i, tok, nth, off);
  const hl2: Hl[] = [
    ...[2, 3, 4].flatMap((r) => range(r).map((j) => ({ r, c: j + 1, color: VIO, start: w(1, 'skips'), end: L2 }))),
    { r: 5, c: 1, color: AMB, start: w(1, 'same'), end: w(2, 'then', 0, 20) },
    { r: 2, c: 1, color: AMB, start: w(1, 'same'), end: L2 },
    { r: 5, c: 2, color: OK, start: w(2, 'since') },
  ];
  const y5 = tp(S2X, S2Y, 5, 1, 2).top + TH / 2;
  const y2 = tp(S2X, S2Y, 2, 1, 2).top + TH / 2;
  const f = useCurrentFrame();
  const ap = ease(f, w(1, 'go'), 24);
  const dots = [w(0, 'two', 1), w(2, 'twelve'), w(4, 'thirty-one'), w(4, 'fifty-nine'), w(4, 'ninety-six')];
  const hops = [w(2, 'ten'), w(4, 'nineteen'), w(4, 'twenty-eight'), w(4, 'thirty-seven')];
  return (
    <>
      {/* L1 */}
      <Win from={0} to={L1}>
        <Stair x={300} y={S2Y} r0={1} r1={2} dots={false} hl={[]} />
        <Pill x={300 + TW + 22} y={S2Y + 24} start={w(0, 'one', 1)} color={VIO}>place 1</Pill>
        <Pill x={300} y={S2Y + 2 * (TH + GAP) + 6} start={w(0, 'one', 2)} color={VIO}>place 2</Pill>
      </Win>
      <Win from={L1} to={L3}>
        <Stair x={S2X} y={S2Y} r0={2} r1={5} dots={false} hl={hl2} />
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
          {f >= w(1, 'go') && (
            <>
              <path d={`M ${S2X - 12} ${y2} Q ${S2X - 150} ${(y2 + y5) / 2} ${S2X - 12} ${y5 - 6}`} fill="none" stroke={AMB} strokeWidth={8} strokeLinecap="round" strokeDasharray={600} strokeDashoffset={600 * (1 - ap)} />
              {ap > 0.95 && <path d={`M ${S2X - 32} ${y5 - 30} L ${S2X - 8} ${y5 - 4} L ${S2X - 38} ${y5 + 2}`} fill="none" stroke={AMB} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />}
            </>
          )}
        </svg>
        <Label x={60} y={(y2 + y5) / 2 - 60} center={false} size={48} color={AMB} weight={900} start={w(1, 'three')} w={260}>3 groups later</Label>
      </Win>
      <Win from={L1} to={L3}>
        <TileBox x={1320} y={130} a={2} b={4} w={160} h={150} fs={72} start={w(1, 'two')} color={OK} />
      </Win>
      <Win from={L1} to={L2}>
        <EqSplit x={1320} y={340} size={64} parts={[[T`2 +`, w(1, 'two', 1)], [T`3 +`, w(1, 'three', 1)], [T`4`, w(1, 'four', 1)], [T`= 9`, w(1, 'nine')]]} />
      </Win>
      <Win from={L2} to={L3}>
        <EqSplit x={1320} y={340} size={64} parts={[[T`9 +`, w(2, 'nine')], [T`1`, w(2, 'one', 1)], [T`= 10`, w(2, 'ten')]]} />
        <EqSplit x={1320} y={450} size={64} parts={[[T`2 + 10`, w(2, 'ten', 0, 8)], [T`= 12`, w(2, 'twelve')]]} />
      </Win>
      {/* L3 */}
      <Win from={L3} to={L5}>
        <Label x={80} y={160} center={false} size={52} weight={900} start={w(3, 'each')}>groups 2, 3, 4</Label>
        {[2, 3, 4].map((v, k) => (
          <Chip key={v} x={620 + k * 190} y={152} start={w(3, 'each', 0, 4) + k * 3} color={GRN} soft>{v}</Chip>
        ))}
        <Label x={80} y={330} center={false} size={52} weight={900} start={w(3, 'each', 1)}>groups 5, 6, 7</Label>
        {[5, 6, 7].map((v, k) => (
          <Chip key={v} x={620 + k * 190} y={322} start={w(3, 'each', 1, 4) + k * 3} color={VIO} soft>{v}</Chip>
        ))}
        {[0, 1, 2].map((k) => (
          <Pill key={k} x={620 + k * 190 + 22} y={235} start={w(3, 'three', 1) + k * 6} color={AMB}>+3</Pill>
        ))}
        <Chip x={1330} y={236} start={w(3, 'nine')} color={AMB} size={64}>hop +9</Chip>
      </Win>
      {/* L4 */}
      <Win from={L4} to={L5}>
        {[10, 19, 28, 37].map((v, k) => (
          <Label key={v} x={560 + k * 260} y={440} start={hops[k]} size={72} weight={900} color={VIO}>{v}</Label>
        ))}
        {[0, 1, 2].map((k) => (
          <Pill key={k} x={560 + k * 260 + 130} y={450} center start={hops[k + 1] + 6} color={AMB}>+9</Pill>
        ))}
      </Win>
      {/* L5 */}
      <Win from={L5}>
        <Chip x={960} y={250} center start={w(5, 'when', 0, 0)} color={VIO} size={60}>When to use it</Chip>
        <Label x={960} y={370} start={w(5, 'targets')} size={60} weight={900} w={1500}>the targets come back in a steady rhythm</Label>
        <Chip x={960} y={480} center start={w(5, 'every')} color={GRN} soft size={64}>every 3rd group</Chip>
      </Win>
      <NumLine dots={dots} hops={hops} hopLabels={['+10', '+19', '+28', '+37']} />
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

// ---------- traps ----------
const CardX = [60, 670, 1280];
const CardY = 150;
const TrapCard: React.FC<{ k: number; start: number; dimAt: number; end: number; head: string; children: React.ReactNode }> = ({ k, start, dimAt, end, head, children }) => (
  <Win from={start} to={end} dimAt={dimAt}>
    <Card x={CardX[k]} y={CardY} w={580} h={600} start={start} color={RED} />
    <Label x={CardX[k] + 36} y={CardY + 22} center={false} start={start} size={80} weight={900} color={RED}>{head}</Label>
    {children}
  </Win>
);
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const w = (i: number, tok: string, nth = 0, off = 0) => wd(scene, i, tok, nth, off);
  const cx = (k: number) => CardX[k] + 36;
  const g14 = [[1, 14], [2, 13], [3, 12], [4, 11], [5, 10]] as [number, number][];
  return (
    <>
      <TrapCard k={0} start={0} dimAt={L(1)} end={L(3)} head="59">
        <TileBox x={cx(0)} y={CardY + 150} a={4} b={8} start={w(0, 'four', 0)} color={RED} />
        <Label x={cx(0) + 128} y={CardY + 178} center={false} start={w(0, 'four', 0)} size={52} weight={900} color={RED}>4th half</Label>
        <EqSplit x={cx(0)} y={CardY + 320} size={60} parts={[[T`55 +`, w(0, 'fifty-five')], [T`4`, w(0, 'four', 1)], [T`= 59`, w(0, 'four', 1, 6)]]} />
        <Label x={cx(0)} y={CardY + 395} center={false} start={w(0, 'fifty-five')} size={48} color={C.muted}>groups 1 to 10</Label>
        <Pill x={cx(0)} y={CardY + 470} start={w(0, 'four', 1, 16)} color={OK}>need the 5th</Pill>
      </TrapCard>
      <TrapCard k={1} start={L(1)} dimAt={L(2)} end={L(3)} head="142">
        <TileBox x={cx(1)} y={CardY + 150} a={6} b={12} start={w(1, 'six', 0)} color={RED} />
        <Label x={cx(1) + 128} y={CardY + 178} center={false} start={w(1, 'six', 0)} size={52} weight={900} color={RED}>6th half</Label>
        <EqSplit x={cx(1)} y={CardY + 320} size={60} parts={[[T`136 +`, w(1, 'thirty-six')], [T`6`, w(1, 'six', 1)], [T`= 142`, w(1, 'six', 1, 6)]]} />
        <Label x={cx(1)} y={CardY + 395} center={false} start={w(1, 'thirty-six')} size={48} color={C.muted}>groups 1 to 16</Label>
        <Pill x={cx(1)} y={CardY + 470} start={w(1, 'six', 1, 16)} color={RED}>one too far</Pill>
      </TrapCard>
      <TrapCard k={2} start={L(2)} dimAt={L(3)} end={L(3)} head="101">
        <TileBox x={cx(2)} y={CardY + 150} a={5} b={10} start={w(2, 'bottom')} />
        <Label x={cx(2) + 128} y={CardY + 178} center={false} start={w(2, 'ten', 0)} size={52} weight={900} color={RED}>spot?</Label>
        <div style={{ position: 'absolute', left: cx(2) + 4, top: CardY + 150 + 60, width: 96, height: 52, borderRadius: '50%', border: `6px solid ${RED}`, opacity: 0.9 }} />
        <EqSplit x={cx(2)} y={CardY + 320} size={60} parts={[[T`91 +`, w(2, 'ninety-one')], [T`10`, w(2, 'ten', 1)], [T`= 101`, w(2, 'ten', 1, 6)]]} />
      </TrapCard>
      {/* L3: the spot is the top */}
      <Win from={L(3)} to={L(4)}>
        <Label x={60} y={150} center={false} start={L(3)} size={56} weight={900}>group 14</Label>
        <TileRow x={60} y={240} items={g14} starts={[w(3, 'one'), w(3, 'up'), w(3, 'up', 0, 6), w(3, 'four'), w(3, 'five')]} colors={[OK, OK, OK, OK, OK]} hls={[w(3, 'one', 0, 6), w(3, 'up', 0, 6), w(3, 'up', 0, 12), w(3, 'four', 0, 6), w(3, 'five', 0, 6)]} />
        {[1, 2, 3, 4, 5].map((k) => (
          <Label key={k} x={60 + (k - 1) * (TW + GAP) + TW / 2} y={394} start={[w(3, 'one'), w(3, 'up'), w(3, 'up', 0, 6), w(3, 'four'), w(3, 'five')][k - 1] + 6} size={56} color={VIO} weight={900}>{k}</Label>
        ))}
        <Label x={660} y={400} center={false} start={w(3, 'one') + 6} size={48} color={VIO} weight={900}>← spot</Label>
        <Label x={60} y={540} center={false} start={w(3, 'but')} size={64} weight={900} color={RED}>spot = bottom</Label>
        <Strike x={50} y={575} w={380} start={w(3, 'top', 0, 4)} />
        <Label x={60} y={650} center={false} start={w(3, 'top', 0, 8)} size={64} weight={900} color={OK}>spot = top ✓</Label>
      </Win>
      {/* L4: 110 */}
      <Win from={L(4)} to={L(5)}>
        <Card x={60} y={150} w={1800} h={480} start={L(4)} color={RED} />
        <Label x={96} y={170} center={false} start={L(4)} size={80} weight={900} color={RED}>110</Label>
        <Label x={96} y={300} center={false} start={w(4, 'in')} size={52} weight={900} color={RED}>group 15?</Label>
        {range(4).map((k) => (
          <TileBox key={k} x={380 + k * (TW + GAP)} y={285} a="" b="" dashed start={w(4, 'in')} bg="#fff" />
        ))}
        <TileBox x={380 + 4 * (TW + GAP)} y={285} a={5} b={10} start={w(4, 'ten')} color={RED} />
        <Pill x={1100} y={310} start={w(4, 'adds')} color={RED}>adds to 15</Pill>
        <EqSplit x={96} y={470} size={60} parts={[[T`5 + 10 =`, w(4, 'adds')], [T`15`, w(4, 'fifteen', 1)]]} />
      </Win>
      {/* L5 */}
      <Win from={L(5)}>
        <Card x={60} y={150} w={1800} h={580} start={L(5)} color={RED} />
        <EqSplit x={96} y={190} size={64} parts={[[T`91 +`, w(5, 'ninety-one')], [T`14 +`, w(5, 'fourteen', 0)], [T`5 =`, w(5, 'five')], [<span key="c" style={{ border: `5px solid ${RED}`, borderRadius: 999, padding: '0 28px', color: RED, fontWeight: 900 }}>110</span>, w(5, 'five', 0, 10)]]} />
        <Strike x={470} y={232} w={250} start={w(5, 'means')} />
        <Label x={96} y={340} center={false} start={w(5, 'total')} size={56} weight={900}>group <Tex tex="n" size={56} />: top + bottom = <Tex tex="n + 1" size={56} /></Label>
        <EqSplit x={96} y={470} size={72} lastColor={OK} parts={[[T`15 = 14 + 1`, w(5, 'fifteen')], [W('→ group 14'), w(5, 'group', 1)]]} />
        <Label x={96} y={600} center={false} start={w(5, 'fifteen')} size={52} weight={900} color={OK}>15 means group 14, not group 15</Label>
      </Win>
    </>
  );
};

// ---------- variant ----------
const VarCard: React.FC<{ second: number; m2?: number; m3?: number }> = ({ second, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  const sz = 56;
  return (
    <div style={{ position: 'absolute', left: 620, top: 150, width: 1240, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.35, ...fadeUp(f, 0, 8) }}>
      Same list.{' '}
      <span style={{ opacity: ease(f, second, 10) }}>
        At which place does a fraction {mk(m2, <>equal to <Tex tex={dfr(1, 3)} size={sz} /></>)} appear for the {mk(m3, '4th')} time?
      </span>
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Stair x={SX} y={SY} />
    <VarCard second={wd(scene, 1, 'at')} m2={wd(scene, 1, 'equal')} m3={wd(scene, 1, 'fourth')} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Stair x={SX} y={SY} />
    <VarCard second={0} />
    <MiniCount scene={scene} seconds={5} x={1800} y={640} />
  </>
);

// ---------- variant-answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4);
  const w = (i: number, tok: string, nth = 0, off = 0) => wd(scene, i, tok, nth, off);
  const end = lineEnd(scene, 4);
  return (
    <>
      <Win from={0} to={L1}>
        <TileBox x={100} y={150} a={1} b={3} w={150} h={170} fs={64} start={w(0, 'one')} />
        <EqSplit x={100} y={360} size={64} parts={[[W('bottom ='), w(0, 'bottom')], [W('3 ×'), w(0, 'three')], [W('top'), w(0, 'top', 0)]]} />
        <EqSplit x={100} y={470} size={64} parts={[[W('top + bottom ='), w(0, 'so')], [W('4 ×'), w(0, 'four')], [W('top'), w(0, 'top', 1)]]} />
      </Win>
      <Win from={L1} to={L2}>
        <TileBox x={100} y={150} a={4} b={12} w={170} h={190} fs={64} start={w(1, 'four', 0)} color={OK} />
        <EqSplit x={340} y={210} size={72} parts={[[T`4 + 12 =`, w(1, 'four', 1)], [T`16`, w(1, 'sixteen')]]} />
        <Pill x={100} y={400} start={w(1, 'group')} color={GRN}>group 15</Pill>
        <Pill x={470} y={400} start={w(1, 'spot')} color={VIO}>spot 4</Pill>
      </Win>
      <Win from={L2} to={INF}>
        {range(14).map((i) => (
          <Label key={i} x={70 + i * 74 + 30} y={170} start={w(2, 'one') + (i < 4 ? i * 3 : 0)} size={48} weight={900} color={C.ink}>{i + 1}</Label>
        ))}
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
          <VarArcs start={w(2, 'seven')} />
        </svg>
        <Pill x={70 + 7 * 74} y={520} center start={w(2, 'fifteen')} color={GRN}>15 each</Pill>
        <EqSplit x={1190} y={170} size={72} parts={[[T`7 \times`, w(2, 'seven')], [T`15`, w(2, 'fifteen')], [T`= 105`, w(2, 'one', 1)]]} />
      </Win>
      <Win from={L3} to={L4}>
        <EqSplit x={1190} y={330} size={72} parts={[[T`105 +`, L3 + 2], [T`4`, w(3, 'four')]]} />
      </Win>
      <Win from={L4}>
        <EqSplit x={1190} y={330} size={72} parts={[[T`105 + 4`, L4], [T`= 109`, w(4, 'one')]]} lastColor={OK} />
        <Confetti x={1500} y={620} start={end - 14} seed={109} />
        <Badge x={1500} y={620} value="109" start={end - 14} />
      </Win>
      <Chime start={end} />
    </>
  );
};
const VarArcs: React.FC<{ start: number }> = ({ start }) => {
  const f = useCurrentFrame();
  return (
    <>
      {range(7).map((i) => {
        const k = i + 1;
        if (f < start + i * 5) return null;
        const xa = 70 + (k - 1) * 74 + 30, xb = 70 + (14 - k) * 74 + 30;
        const d = 30 + (7 - k) * 34;
        return <path key={k} d={`M ${xa} 240 Q ${(xa + xb) / 2} ${240 + 2 * d} ${xb} 240`} fill="none" stroke={[GRN, VIO, AMB][i % 3]} strokeWidth={6} strokeLinecap="round" opacity={0.85} />;
      })}
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1);
  const w = (i: number, tok: string, nth = 0, off = 0) => wd(scene, i, tok, nth, off);
  return (
    <>
      <Card x={100} y={160} w={1720} h={290} start={0} color={GRN} />
      <Label x={150} y={180} center={false} start={w(0, 'the')} size={72} weight={900} color={GRN}>1. Find the group</Label>
      <Label x={150} y={282} center={false} start={w(0, 'from')} size={52} weight={800}>use what stays the same inside it:</Label>
      <EqSplit x={150} y={350} size={60} parts={[[W('top + bottom = group + 1'), w(0, 'from')]]} />
      <Card x={100} y={500} w={1720} h={270} start={L1} color={VIO} />
      <Label x={150} y={520} center={false} start={w(1, 'then')} size={72} weight={900} color={VIO}>2. Add the group sizes before it</Label>
      <Label x={150} y={625} center={false} start={w(1, 'add')} size={52} weight={800}>pair them up, then step in to the spot</Label>
      <SignOff start={at(scene, 2, 0.1)} text="Keep spotting patterns!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-sum': Sum,
  'sol1-halves': Halves,
  'sol1-count': Count,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the group staircase and a "1/2 ?" chip. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Which', <span key="u" style={{ color: RED }}>Place?</span>]}>
    <div style={{ position: 'relative', width: 700, height: 640 }}>
      {range(4).map((k) => {
        const r = k + 1;
        return range(r).map((j) => (
          <div key={`${r}-${j}`} style={{ position: 'absolute', left: 20 + j * 132, top: 10 + k * 148, width: 124, height: 140, boxSizing: 'border-box', borderRadius: 20, background: NEU, border: '4px solid #cfd4e2', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Tex tex={dfr(j + 1, r - j)} size={54} />
          </div>
        ));
      })}
      <div style={{ position: 'absolute', left: 330, top: -30, background: AMB, color: '#fff', borderRadius: 40, padding: '6px 36px', fontSize: 80, fontWeight: 900, transform: 'rotate(-5deg)', boxShadow: '0 6px 16px rgba(30,40,80,0.2)' }}>
        <Tex tex={dfr(1, 2) + T`\,?`} size={60} color="#fff" />
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
