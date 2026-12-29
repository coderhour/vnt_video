import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-girls-seven-chairs';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const INF = 1e9;
const OK = '#21c45d';
const OKD = '#12833c'; // green text on white
const RED = '#ef4343';
const VIO = C.violet;
const VT = 'rgba(123, 97, 255, 0.12)';
const BOY = '#228be6';
const GIRL = '#f5a524';
const GIRLD = '#a35f00'; // orange text on white
const TILE_BG = '#e8e8ee';
const TILE_BD = '#a9aec3';

// ---------- word timing (words.json: frame of each spoken word, relative to its line) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  ((WORDS as unknown as Words)[`${s.id}:${i}`] ?? []).flatMap(([w, fr]) => w.split('-').map((p) => [p, fr] as [string, number]));

/** Scene-relative frame of a spoken phrase in line i (`skip` = k-th word of the phrase, `nth` = n-th occurrence). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" (#${nth}) not in line ${i} of ${s.id}`);
};
/** Frame near the end of line i (answer chimes go here, so they never cover the spoken number). */
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 8;

// ---------- building blocks ----------
/** KaTeX piece of an equation row. */
const T = (tex: string, size = 64) => <Tex tex={tex} size={size} />;
type PartOpt = { size?: number; color?: string; pop?: boolean };
type Part = [React.ReactNode, number, PartOpt?];
/** Parts of one row on a baseline, each fading in at its own frame (a number shows only when it is spoken). */
const Parts: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; end?: number; color?: string }> = ({
  x, y, parts, size = 56, center = false, end = INF, color = C.ink,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] - 1 || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 16, alignItems: 'baseline', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s, o], i) => {
        const p = ease(f, s, 9);
        return (
          <span key={i} style={{ display: 'inline-block', opacity: p, transform: `translateY(${(1 - p) * 14}px) scale(${o?.pop ? pop(f, s) : 1})`, fontSize: o?.size ?? size, fontWeight: 800, lineHeight: 1.15, color: o?.color ?? color }}>
            {t}
          </span>
        );
      })}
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

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; rot?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = true, w, rot = 0, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'}) rotate(${rot}deg)`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      {children}
    </div>
  );
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

type P = { x: number; y: number };
type Step = { t: number; x: number; y: number; d?: number; arc?: number };
const sm = (p: number) => p * p * (3 - 2 * p);
/** Position along discrete hops: each step arrives at frame `t` after `d` frames of travel (an arc up), never in between. */
const pathAt = (f: number, p0: P, steps: Step[]): P => {
  let cur = p0;
  for (const s of steps) {
    const d = s.d ?? 14;
    const t0 = s.t - d;
    if (f < t0) return cur;
    if (f < s.t) {
      const p = (f - t0) / d;
      const e = sm(p);
      return { x: cur.x + (s.x - cur.x) * e, y: cur.y + (s.y - cur.y) * e - (s.arc ?? 30) * Math.sin(Math.PI * p) };
    }
    cur = s;
  }
  return cur;
};

// ---------- people and chairs ----------
const isGirl = (l: string) => 'XYZ'.includes(l);
/** A person: blue disc = boy (P to T), orange disc = girl (X, Y, Z). `l` = '' draws a disc without a name. */
const Person: React.FC<{ x: number; y: number; d?: number; l: string; girl?: boolean; o?: number; ring?: string }> = ({ x, y, d = 112, l, girl = isGirl(l), o = 1, ring }) => (
  <div style={{ position: 'absolute', left: x - d / 2, top: y - d / 2, width: d, height: d, boxSizing: 'border-box', borderRadius: '50%', background: girl ? GIRL : BOY, border: `${Math.max(3, d * 0.045)}px solid #fff`, opacity: o,
    color: girl ? C.ink : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: Math.max(48, d * 0.55), fontWeight: 900, lineHeight: 1, boxShadow: `${ring ? `0 0 0 7px ${ring}, ` : ''}0 5px 10px rgba(30,40,80,0.28)` }}>
    {l}
  </div>
);

const Mover: React.FC<{ p0: P; steps: Step[]; l: string; girl?: boolean; d?: number; show?: number; hide?: number; ring?: string }> = ({ p0, steps, show = -1, hide = INF, ...rest }) => {
  const f = useCurrentFrame();
  if (f < show || f >= hide) return null;
  const p = pathAt(f, p0, steps);
  return <Person x={p.x} y={p.y} {...rest} o={(show < 0 ? 1 : ease(f, show, 8)) * (1 - ease(f, hide - 7, 7))} />;
};

/** Row of seven chairs centred on cx, seats at seatY, scaled by s (chairs 180 wide, 24 apart at s = 1). */
type Geo = { s: number; seatY: number; x: (i: number) => number; d: number; seat: (i: number) => P };
const geom = (cx: number, seatY: number, s = 1): Geo => {
  const x = (i: number) => cx + (i - 3) * 204 * s;
  return { s, seatY, x, d: 116 * s, seat: (i) => ({ x: x(i), y: seatY - 62 * s }) };
};
const Chair: React.FC<{ x: number; seatY: number; s: number; o?: number; ghost?: boolean }> = ({ x, seatY, s, o = 1, ghost = false }) => (
  <svg style={{ position: 'absolute', left: x - 94 * s, top: seatY - 134 * s, opacity: o }} width={188 * s} height={230 * s} viewBox="-94 -134 188 230">
    <g fill={ghost ? '#fff' : '#d5d8e4'} stroke={ghost ? RED : '#8e95ad'} strokeWidth={5} strokeDasharray={ghost ? '14 10' : undefined} strokeLinejoin="round">
      <rect x="-76" y="24" width="16" height="68" rx="4" />
      <rect x="60" y="24" width="16" height="68" rx="4" />
      <rect x="-64" y="-130" width="128" height="134" rx="20" />
      <rect x="-90" y="0" width="180" height="28" rx="10" />
    </g>
  </svg>
);
const Chairs: React.FC<{ G: Geo; nums?: number; starts?: number[] }> = ({ G, nums = INF, starts }) => {
  const f = useCurrentFrame();
  return (
    <>
      {range(7).map((i) => {
        const p = starts ? ease(f, starts[i], 14) : 1;
        return <Chair key={i} x={G.x(i)} seatY={G.seatY + (1 - p) * 90} s={G.s} o={p} />;
      })}
      {range(7).map((i) => (
        <Label key={i} x={G.x(i)} y={G.seatY + 94 * G.s} size={48} color="#667" start={nums}>{i + 1}</Label>
      ))}
    </>
  );
};

/** One set of girls' chairs as seven squares, the girls' three in orange. */
const MiniRow: React.FC<{ x: number; y: number; set: number[]; t?: number; g?: number; o?: number }> = ({ x, y, set, t = 40, g = 6, o = 1 }) => (
  <div style={{ position: 'absolute', left: x, top: y, opacity: o, display: 'flex', gap: g }}>
    {range(7).map((i) => (
      <div key={i} style={{ width: t, height: t, boxSizing: 'border-box', borderRadius: t * 0.22, background: set.includes(i + 1) ? GIRL : TILE_BG, border: `3px solid ${set.includes(i + 1) ? '#c47d08' : TILE_BD}` }} />
    ))}
  </div>
);
/** The ten sets, in the order the voice lists them. */
const SETS = [[1, 3, 5], [1, 3, 6], [1, 3, 7], [1, 4, 6], [1, 4, 7], [1, 5, 7], [2, 4, 6], [2, 4, 7], [2, 5, 7], [3, 5, 7]];
/** All ten sets in two columns of five; set k fades in at start + 4k. */
const TenRows: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  return <>{SETS.map((s, k) => <MiniRow key={k} x={x + Math.floor(k / 5) * 214} y={y + (k % 5) * 34} set={s} t={24} g={4} o={ease(f, start + k * 4, 8)} />)}</>;
};

/** A dashed gap marker that girls can go into. */
const Slot: React.FC<{ x: number; y: number; start?: number; pulse?: number; end?: number }> = ({ x, y, start = -1, pulse = INF, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const pl = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulse) / 18)));
  return <div style={{ position: 'absolute', left: x - 64, top: y - 84, width: 128, height: 168, boxSizing: 'border-box', borderRadius: 24, border: `5px dashed ${VIO}`, background: VT, transform: `scale(${(start < 0 ? 1 : pop(f, start)) * (1 + 0.12 * pl)})`, opacity: 1 - ease(f, end - 7, 7) }} />;
};

const Badge: React.FC<{ x: number; y: number; v: string; start: number; end?: number }> = ({ x, y, v, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x - 38, top: y - 38, width: 76, height: 76, borderRadius: '50%', background: '#fff', border: `5px solid ${VIO}`, boxSizing: 'border-box', color: VIO, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, transform: `scale(${pop(f, start)})`, opacity: 1 - ease(f, end - 7, 7) }}>{v}</div>;
};

/** Red jagged bolt: "these two may not sit together". */
const Bolt: React.FC<{ x: number; y: number; h: number; o?: number }> = ({ x, y, h, o = 1 }) => (
  <svg style={{ position: 'absolute', left: x - h * 0.3, top: y - h / 2, opacity: o }} width={h * 0.6} height={h} viewBox="0 0 60 100">
    <path d="M36 4 L10 54 H28 L20 96 L52 40 H32 Z" fill={RED} stroke="#fff" strokeWidth="5" strokeLinejoin="round" />
  </svg>
);

/** Where people stand in a line with gaps: n people, S apart, centred at x = 960. */
const lineX = (n: number, S: number) => ({ boy: (k: number) => 960 + (k - (n - 1) / 2) * S, gap: (k: number) => 960 + (k - n / 2) * S });
const LY = 430; // height of that line
const BOYS = ['P', 'Q', 'R', 'S', 'T'];
const GIRLS = ['X', 'Y', 'Z'];

// ---------- question card and choices ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m?: number[]; variant?: boolean }> = ({ x = 60, y = 140, w, sz, m = [INF, INF, INF], variant = false }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      {variant ? (
        <><b style={{ color: '#1769b3' }}>Five</b> boys and <b style={{ color: GIRLD }}>two</b> girls sit in a row of 7 chairs. The two girls may not sit next to each other. How many seatings are possible?</>
      ) : (
        <>{mk(m[0], 'Four boys and three girls')} sit in a row of {mk(m[1], '7 chairs')}. {mk(m[2], 'No two girls')} may sit next to each other. How many seatings are possible?</>
      )}
    </div>
  );
};

const CHOICES = ['144', '240', '1440', '2880', '5040'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; center?: boolean; pulses?: number[] }> = ({ x, y, size, center = false, pulses = [] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: center ? 'translateX(-50%)' : undefined }}>
      <div style={{ display: 'flex', gap: 22, ...fadeUp(f, 0, 8) }}>
        {CHOICES.map((c, i) => {
          const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 30)));
          return (
            <div key={i} style={{ background: C.card, border: `4px solid ${p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 22px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${1 + 0.08 * p})` }}>
              <span style={{ color: C.muted, marginRight: 14 }}>{'ABCDE'[i]}</span>{c}
            </div>
          );
        })}
      </div>
    </div>
  );
};

/** Everybody waiting in a line-up (boys, then girls), bobbing a little. */
const Waiting: React.FC<{ names: string[]; x: number; y: number; step: number; d: number }> = ({ names, x, y, step, d }) => {
  const f = useCurrentFrame();
  return <>{names.map((l, k) => <Person key={l} l={l} x={x + k * step} y={y + 4 * Math.sin(f / 9 + k)} d={d} o={ease(f, 0, 8)} />)}</>;
};
const SEVEN = ['P', 'Q', 'R', 'S', 'X', 'Y', 'Z'];

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const G = geom(960, 600);
  const w = (p: string, off = 0, n = 0) => wf(scene, 0, p, 0, off, n);
  const sit = w('girl', 12), bump = w('girl', 6, 1);
  const hov = (k: number): P => ({ x: 756 + k * 204, y: 260 });
  const both = f >= sit && f < bump + 12;
  return (
    <>
      <Chairs G={G} />
      {GIRLS.map((l, k) => (
        <Mover key={l} l={l} d={116} p0={hov(k)} show={k * 5} ring={both && k < 2 ? RED : undefined}
          steps={k < 2 ? [{ t: sit, ...G.seat(k + 2), d: 18, arc: 0 }, { t: bump + 24, ...G.seat(k === 0 ? 1 : 4), d: 14, arc: 60 }] : []} />
      ))}
      <Bolt x={(G.x(2) + G.x(3)) / 2} y={G.seatY - 170} h={120} o={ease(f, sit, 5) * (1 - ease(f, bump + 10, 6))} />
      <Label x={560} y={226} size={64} weight={900} color={GIRLD} start={0}>3 girls</Label>
      <Label x={960} y={715} size={64} weight={900} start={w('seven')} end={w('no')}>7 chairs</Label>
      <Chip x={960} y={715} center start={w('no', 2)} color={RED} soft size={56}>no girl beside a girl</Chip>
    </>
  );
};

// ---------- question ----------
/** Start of each spoken choice: words.json puts "two hundred forty" at its end, so choices B-D use the line's speech segments (E's segment starts with "and"). */
const choiceAt = (s: Scene) => {
  const segs = (WORDS as unknown as Record<string, number[][]>)[`${s.id}:3:segs`];
  if (segs.length !== 5) throw new Error('question:3 should have one speech segment per choice');
  return [wf(s, 3, 'one hundred'), ...segs.slice(1, 4).map(([a]) => s.lines[3].from + a), wf(s, 3, 'five thousand')];
};
const Question: SceneComponent = ({ scene }) => (
  <>
    <Chairs G={geom(552, 245, 0.7)} />
    <Waiting names={SEVEN} x={1130} y={222} step={108} d={88} />
    <QCard y={345} w={1800} sz={58} m={[wf(scene, 1, 'four boys'), wf(scene, 1, 'seven chairs'), wf(scene, 2, 'no two girls')]} />
    <ChoiceRow x={960} y={630} size={64} center pulses={choiceAt(scene)} />
  </>
);

// ---------- asked ----------
const EX = ['X', 'P', 'Q', 'Y', 'R', 'S', 'Z'];
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const G = geom(960, 620, 0.85);
  const L1 = at(scene, 1);
  const g = wf(scene, 1, 'two girls', 0, 22), b = wf(scene, 1, 'two boys', 0, 22);
  const swap: Record<string, Step> = {
    X: { t: g, ...G.seat(3), d: 22, arc: 90 }, Y: { t: g, ...G.seat(0), d: 22, arc: 40 },
    Q: { t: b, ...G.seat(4), d: 22, arc: 90 }, R: { t: b, ...G.seat(2), d: 22, arc: 40 },
  };
  const ringO = ease(f, wf(scene, 0, 'one boy'), 8) * (1 - ease(f, L1 - 8, 8));
  return (
    <>
      <QCard w={1800} sz={48} />
      <ChoiceRow x={960} y={326} size={48} center />
      <Chairs G={G} />
      {[1, 4].map((i) => (
        <div key={i} style={{ position: 'absolute', left: G.x(i) - 66, top: G.seat(0).y - 62, width: G.x(1) - G.x(0) + 132, height: 124, boxSizing: 'border-box', borderRadius: 62, border: `6px dashed ${OK}`, background: 'rgba(33,196,93,0.14)', opacity: ringO }} />
      ))}
      {EX.map((l, i) => <Mover key={l} l={l} d={G.d} p0={G.seat(i)} steps={swap[l] ? [swap[l]] : []} show={0} />)}
      <Parts x={110} y={745} size={50} end={L1} parts={[['Between 2 girls:', wf(scene, 0, 'between')], ['at least 1 boy', wf(scene, 0, 'at least'), { color: OKD }]]} />
      <Parts x={1090} y={745} size={50} end={L1} parts={[['Boys side by side:', wf(scene, 0, 'boys may')], ['fine', wf(scene, 0, 'side by side'), { color: OKD }]]} />
      <Parts x={110} y={745} size={50} parts={[['7 different people', wf(scene, 1, 'seven different')]]} />
      <Chip x={1090} y={735} start={wf(scene, 1, 'new seating')} color={OKD} size={50}>new seating</Chip>
    </>
  );
};

// ---------- pause cards ----------
const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} />
    <ChoiceRow x={60} y={400} size={48} />
    <Waiting names={SEVEN} x={129} y={570} step={125} d={88} />
    <Chairs G={geom(504, 735, 0.613)} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={52} variant />
    <Waiting names={['P', 'Q', 'R', 'S', 'T', 'X', 'Y']} x={159} y={500} step={148} d={100} />
    <Chairs G={geom(603, 690, 0.725)} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: the boys, then the gaps ----------
const L4X = lineX(4, 300);
const SolBoys: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, off = 0, n = 0) => wf(scene, i, p, 0, off, n);
  const L3 = at(scene, 3);
  const pick = [w(1, 'four'), w(1, 'three'), w(1, 'two'), w(1, 'one')];
  const slotAt = [w(3, 'at each'), w(3, 'three'), w(3, 'three', 8), w(3, 'three', 16), w(3, 'end')];
  const hovG = (k: number): P => ({ x: 860 + k * 200, y: 215 });
  const inX = w(4, 'holds', 14), tryY = w(4, 'one girl', 14);
  return (
    <>
      <Chip x={960} y={600} center start={w(0, 'no rule')} end={at(scene, 1)} color={VIO} soft size={56}>4 boys: no rule</Chip>
      {range(4).map((k) => (
        <div key={k} style={{ position: 'absolute', left: L4X.boy(k) - 76, top: LY - 76, width: 152, height: 152, boxSizing: 'border-box', borderRadius: '50%', border: `5px dashed ${BOY}`, opacity: ease(f, w(0, 'order'), 10) * (1 - ease(f, L3 - 8, 8)) }} />
      ))}
      {range(5).map((k) => <Slot key={k} x={L4X.gap(k)} y={LY} start={slotAt[k]} />)}
      {range(4).map((k) => (
        <Mover key={k} l={BOYS[k]} d={134} show={k * 5} p0={{ x: 660 + k * 200, y: 215 }} steps={[{ t: pick[k] + 14, x: L4X.boy(k), y: LY, d: 14, arc: 0 }]} ring={k === 2 && f >= w(4, 'boy') ? OK : undefined} />
      ))}
      {range(4).map((k) => <Badge key={k} x={L4X.boy(k)} y={565} v={String(4 - k)} start={pick[k]} end={L3} />)}
      <Parts x={960} y={660} center size={64} end={L3 + 4} parts={[[T('4\\,\\times'), w(2, 'four')], [T('3\\,\\times'), w(2, 'three')], [T('2\\,\\times'), w(2, 'two')], [T('1'), w(2, 'one')], [T('= 24'), w(2, 'twenty four')], ['orders', w(2, 'orders')]]} />
      <Chip x={480} y={140} center start={L3} color={BOY} size={52}>Boys: 24 orders</Chip>
      <Parts x={960} y={620} center size={60} parts={[['3 between', w(3, 'three')], ['+ 1 at each end', w(3, 'one at')], ['= 5 gaps', w(3, 'five'), { color: VIO }]]} />
      <Mover l="X" p0={hovG(0)} show={at(scene, 4)} steps={[{ t: inX, x: L4X.gap(2), y: LY, d: 14, arc: 0 }]} />
      <Mover l="Y" p0={hovG(1)} show={at(scene, 4)} steps={[{ t: tryY, x: L4X.gap(2) + 74, y: LY - 110, d: 14, arc: 0 }, { t: tryY + 20, ...hovG(1), d: 14, arc: 0 }, { t: w(4, 'then', 14), x: L4X.gap(3), y: LY, d: 14, arc: 0 }]} />
      <Mover l="Z" p0={hovG(2)} show={at(scene, 4)} steps={[]} />
      <Bolt x={L4X.gap(2) + 10} y={LY - 105} h={90} o={ease(f, tryY - 2, 4) * (1 - ease(f, tryY + 18, 6))} />
      <Parts x={960} y={720} center size={56} parts={[['1 girl at most in each gap', w(4, 'at most')]]} color={GIRLD} />
    </>
  );
};

// ---------- solution 1: the girls into the gaps, then the chairs ----------
const SolGirls: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, off = 0, n = 0) => wf(scene, i, p, 0, off, n);
  const G = geom(960, 510);
  const L2 = at(scene, 2), L4 = at(scene, 4);
  const cnt = [w(0, 'five'), w(0, 'four'), w(0, 'three')];
  const gap = [0, 2, 3]; // the gaps X, Y, Z take: the line reads X P Q Y R Z S
  const boySeat = [1, 2, 4, 6], girlSeat = [0, 3, 5];
  const move = L2 + 40;
  const sit = (i: number): Step => ({ t: move, ...G.seat(i), d: 24, arc: 0 });
  return (
    <>
      <Chip x={480} y={140} center start={-10} color={BOY} size={52}>Boys: 24 orders</Chip>
      <Chip x={1440} y={140} center start={L2 + 4} color={GIRLD} size={52}>Girls: 60 ways</Chip>
      <Chairs G={G} starts={range(7).map((i) => w(2, 'fill', i * 4))} nums={w(2, 'seven chairs')} />
      {range(5).map((k) => <Slot key={k} x={L4X.gap(k)} y={LY} end={L2 + 16} pulse={w(0, 'five', k * 3)} />)}
      {range(4).map((k) => <Mover key={k} l={BOYS[k]} d={128} p0={{ x: L4X.boy(k), y: LY }} steps={[sit(boySeat[k])]} />)}
      {range(3).map((k) => (
        <Mover key={k} l={GIRLS[k]} d={120} p0={{ x: 820 + k * 160, y: 200 }} steps={[{ t: cnt[k] + 18, x: L4X.gap(gap[k]), y: LY, d: 16, arc: 0 }, sit(girlSeat[k])]} show={k * 3} />
      ))}
      {range(3).map((k) => <Badge key={k} x={L4X.gap(gap[k])} y={565} v={String(5 - k)} start={cnt[k]} end={L2} />)}
      <Parts x={960} y={660} center size={64} end={L2 + 30} parts={[[T('5\\,\\times'), w(1, 'five')], [T('4\\,\\times'), w(1, 'four')], [T('3'), w(1, 'three')], [T('= 60'), w(1, 'sixty')], ['ways', w(1, 'ways')]]} />
      <Parts x={960} y={690} center size={84} parts={[[T('24\\,\\times', 84), w(3, 'twenty four')], [T('60', 84), w(3, 'sixty')], [T('=', 84), w(3, 'is')], [f < L4 + 4 ? '?' : <span style={{ color: OKD }}>1440 seatings</span>, w(3, 'is')]]} />
      <Chip x={1590} y={690} start={w(4, 'choice')} color={OK} size={64}>C ✓</Chip>
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

// ---------- solution 2: list the girls' chairs ----------
const SolList: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, off = 0, n = 0) => wf(scene, i, p, 0, off, n);
  const G = geom(960, 240, 0.66);
  const later = w(4, 'later');
  // [arrival frame, chair of the 1st / 2nd / 3rd girl] (0 = still waiting on the right)
  const states: [number, number, number, number][] = [
    [w(1, 'one'), 1, 0, 0], [w(1, 'three'), 1, 3, 0], [w(1, 'five'), 1, 3, 5], [w(1, 'six'), 1, 3, 6], [w(1, 'seven'), 1, 3, 7],
    [w(2, 'four'), 1, 4, 0], [w(2, 'six'), 1, 4, 6], [w(2, 'seven'), 1, 4, 7], [w(2, 'five'), 1, 5, 0], [w(2, 'only seven'), 1, 5, 7],
    [w(3, 'chair two', 8), 2, 0, 0], [w(3, 'four'), 2, 4, 0], [w(3, 'six'), 2, 4, 6], [w(3, 'four', 11), 2, 4, 7], [w(3, 'five'), 2, 5, 7],
    [w(4, 'chair three', 6), 3, 0, 0], [w(4, 'five'), 3, 5, 0], [w(4, 'seven'), 3, 5, 7],
    [later + 10, 4, 6, 8],
  ];
  const wait = (k: number): P => ({ x: 1620 + k * 92, y: 200 });
  const steps = (k: number): Step[] => {
    let prev = 0;
    const out: Step[] = [];
    for (const [t, ...c] of states) {
      if (c[k] !== prev) out.push({ t, ...(c[k] ? G.seat(c[k] - 1) : wait(k)), d: 11, arc: 24 });
      prev = c[k];
    }
    return out;
  };
  const shown = [w(1, 'five'), w(1, 'six'), w(1, 'seven'), w(2, 'six'), w(2, 'seven'), w(2, 'only seven'), w(3, 'six'), w(3, 'seven'), w(3, 'seven', 0, 1), w(4, 'seven')];
  const cols = [
    { x: 60, t: w(1, 'one'), first: 0, n: 6 },
    { x: 680, t: w(3, 'chair two', 8), first: 6, n: 3 },
    { x: 1300, t: w(4, 'chair three', 6), first: 9, n: 1 },
  ];
  return (
    <>
      <Label x={60} y={180} center={false} size={60} weight={900} color={GIRLD} start={w(0, 'three')}>Girls' chairs</Label>
      <Chairs G={G} nums={0} />
      {f >= later && <Chair x={G.x(7)} seatY={G.seatY} s={G.s} ghost />}
      <Label x={G.x(7)} y={G.seatY + 94 * G.s} size={48} color={RED} weight={900} start={later}>8</Label>
      <Label x={1590} y={196} center={false} size={50} color={RED} weight={900} start={later + 8}>no chair 8!</Label>
      {range(3).map((k) => <Mover key={k} l="" girl d={G.d} p0={wait(k)} steps={steps(k)} show={0} />)}
      {cols.map((c, j) => (
        <div key={j}>
          <Label x={c.x} y={372} center={false} size={48} color="#667" start={c.t}>First: chair {j + 1}</Label>
          {range(c.n).map((r) => {
            const k = c.first + r;
            if (f < shown[k]) return null;
            return (
              <div key={k} style={{ position: 'absolute', left: c.x, top: 440 + r * 64, opacity: ease(f, shown[k], 7) }}>
                <div style={{ position: 'absolute', whiteSpace: 'nowrap', fontSize: 50, fontWeight: 800, lineHeight: 1.1 }}>{SETS[k].join(', ')}</div>
                <MiniRow x={170} y={8} set={SETS[k]} />
              </div>
            );
          })}
        </div>
      ))}
      <Label x={370} y={372} center={false} size={48} weight={900} color={VIO} start={w(1, 'three', 0, 1)} end={w(2, 'six')}>→ 3 sets</Label>
      <Label x={370} y={372} center={false} size={48} weight={900} color={VIO} start={w(2, 'six', 0, 1)}>→ 6 sets</Label>
      <Label x={990} y={372} center={false} size={48} weight={900} color={VIO} start={w(3, 'three')}>→ 3 sets</Label>
      <Label x={1610} y={372} center={false} size={48} weight={900} color={VIO} start={w(4, 'seven', 6)}>→ 1 set</Label>
      <Parts x={1250} y={680} center size={76} parts={[[T('6\\,+', 76), w(5, 'six')], [T('3\\,+', 76), w(5, 'three')], [T('1', 76), w(5, 'one')], [T('= 10', 76), w(5, 'ten')], ['sets', w(5, 'sets')]]} />
    </>
  );
};

// ---------- solution 2: seat them ----------
const SolSeat: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, off = 0, n = 0) => wf(scene, i, p, 0, off, n);
  const G = geom(960, 400, 0.9);
  // the girls keep chairs 2, 5, 7 and trade places; then the boys trade places in chairs 1, 3, 4, 6
  const g = [w(0, 'three', 20), w(0, 'two', 20), w(0, 'one', 20)];
  const b = [w(0, 'boys', 20), w(0, 'twenty four', 30)];
  const S = (t: number, i: number, arc: number): Step => ({ t, ...G.seat(i), d: 18, arc });
  const who: [string, number, Step[]][] = [
    ['P', 0, [S(b[0], 3, 50)]], ['Q', 2, [S(b[1], 5, 50)]], ['R', 3, [S(b[0], 0, 30)]], ['S', 5, [S(b[1], 2, 30)]],
    ['X', 1, [S(g[0], 4, 50), S(g[1], 6, 40)]], ['Y', 4, [S(g[0], 1, 30), S(g[2], 4, 50)]], ['Z', 6, [S(g[1], 4, 50), S(g[2], 1, 30)]],
  ];
  return (
    <>
      <Chip x={960} y={140} center start={0} color={VIO} size={52}>10 sets of girls' chairs</Chip>
      <Chairs G={G} />
      {who.map(([l, i, st]) => <Mover key={l} l={l} d={G.d} p0={G.seat(i)} steps={st} />)}
      <Parts x={140} y={530} size={60} parts={[[<span key="g" style={{ color: GIRLD }}>Girls:</span>, w(0, 'girls')], [T('3\\,\\times', 60), w(0, 'three')], [T('2\\,\\times', 60), w(0, 'two')], [T('1', 60), w(0, 'one')], [T('= 6', 60), w(0, 'six')], ['orders', w(0, 'orders')]]} />
      <Parts x={1210} y={530} size={60} parts={[[<span key="b" style={{ color: '#1769b3' }}>Boys:</span>, w(0, 'boys')], [T('24', 60), w(0, 'twenty four')], ['orders', w(0, 'twenty four', 6)]]} />
      <Parts x={960} y={680} center size={84} parts={[[T('10\\,\\times', 84), w(1, 'ten')], [T('6\\,\\times', 84), w(1, 'six')], [T('24', 84), w(1, 'twenty four')], [T('= 1440', 84), w(1, 'fourteen'), { color: OKD }], ['✓', w(1, 'same', -8), { color: OK }]]} />
      <Chime start={lineEnd(scene, 1)} />
    </>
  );
};

// ---------- traps ----------
const TCard: React.FC<{ x: number; y: number; start: number; title: string; children: React.ReactNode }> = ({ x, y, start, title, children }) => {
  const f = useCurrentFrame();
  if (f < start - 1) return null;
  const p = ease(f, start, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 890, height: 334, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: p, transform: `translateY(${(1 - p) * 20}px)` }}>
      <div style={{ position: 'absolute', left: 24, top: 6, whiteSpace: 'nowrap', fontSize: 70, fontWeight: 900, color: RED, lineHeight: 1.2 }}>{title}</div>
      {children}
    </div>
  );
};
/** Seven named people in a small row. */
const NameRow: React.FC<{ names: string[]; x: number; y: number; start: number; ring?: string[]; ringAt?: number }> = ({ names, x, y, start, ring = [], ringAt = INF }) => {
  const f = useCurrentFrame();
  return <>{names.map((l, i) => <Person key={l} l={l} d={62} x={x + 31 + i * 70} y={y + 31} o={ease(f, start + i * 2, 8)} ring={ring.includes(l) && f >= ringAt ? RED : undefined} />)}</>;
};
const ORDERS = ['X Y Z', 'X Z Y', 'Y X Z', 'Y Z X', 'Z X Y', 'Z Y X'];

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, off = 0, n = 0) => wf(scene, i, p, 0, off, n);
  const X1 = 50, X2 = 980, Y1 = 142, Y2 = 496;
  const a = w(0, 'choice a'), b = w(2, 'choice b'), d = w(4, 'choice d'), e = w(6, 'choice e');
  return (
    <>
      <Chip x={960} y={40} center start={0} color={OKD} size={48}>C 1440 ✓</Chip>
      <TCard x={X1} y={Y1} start={a} title="A 144">
        <Parts x={300} y={18} size={56} parts={[[T('6\\,\\times', 56), w(1, 'six')], [T('24 = 144', 56), w(1, 'twenty four')]]} />
        <MiniRow x={24} y={132} set={SETS[0]} t={46} g={6} o={ease(f, w(0, 'only'), 8)} />
        <Label x={24} y={204} center={false} size={50} weight={900} color={RED} start={w(0, 'one set')}>✕ only 1 set</Label>
        <TenRows x={452} y={98} start={w(1, 'ten', -10)} />
        <Label x={452} y={262} center={false} size={48} weight={900} color={OKD} start={w(1, 'ten')}>10 sets</Label>
      </TCard>
      <TCard x={X2} y={Y1} start={b} title="B 240">
        <Parts x={300} y={18} size={56} parts={[[T('10\\,\\times', 56), w(2, 'ten')], [T('24 = 240', 56), w(2, 'twenty four')]]} />
        <TenRows x={24} y={98} start={w(2, 'picks')} />
        <Label x={476} y={112} center={false} size={50} weight={900} color={RED} start={w(2, 'forgets')} end={w(3, 'trade')}>✕ which girl?</Label>
        {ORDERS.map((o, k) => (
          <Label key={k} x={476 + (k % 2) * 200} y={104 + Math.floor(k / 2) * 54} center={false} size={48} color={GIRLD} start={w(3, 'trade', k * 5)}>{o}</Label>
        ))}
        <Label x={476} y={264} center={false} size={50} weight={900} color={OKD} start={w(3, 'multiply')}>still need × 6</Label>
      </TCard>
      <TCard x={X1} y={Y2} start={d} title="D 2880">
        <Parts x={300} y={18} size={56} parts={[[T('2 \\times 1440', 56), w(4, 'doubled')]]} />
        <NameRow names={EX} x={24} y={112} start={w(4, 'once')} />
        <NameRow names={[...EX].reverse()} x={24} y={188} start={w(4, 'once', 0, 1)} />
        <Label x={536} y={112} center={false} size={48} color="#667" start={w(4, 'from the left')}>from the left</Label>
        <Label x={536} y={188} center={false} size={48} color="#667" start={w(4, 'from the right')}>from the right</Label>
        <Label x={24} y={260} center={false} size={48} weight={900} color={RED} start={w(5, 'already')}>both already counted</Label>
      </TCard>
      <TCard x={X2} y={Y2} start={e} title="E 5040">
        <Parts x={290} y={26} size={48} parts={[[T('7{\\times}6{\\times}5{\\times}4{\\times}3{\\times}2{\\times}1', 56), w(6, 'every')]]} />
        <NameRow names={['P', 'X', 'Y', 'Q', 'Z', 'R', 'S']} x={24} y={136} start={w(6, 'seven')} ring={['X', 'Y']} ringAt={w(6, 'ignores')} />
        <Label x={24} y={236} center={false} size={50} weight={900} color={RED} start={w(6, 'ignores')}>✕ X and Y side by side</Label>
      </TCard>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, off = 0) => wf(scene, i, p, 0, off);
  const G = geom(960, 560);
  const bob = (k: number) => 316 + 5 * Math.sin(f / 9 + k);
  return (
    <>
      <Chairs G={G} />
      {BOYS.map((l, k) => <Person key={l} l={l} x={400 + k * 140} y={bob(k)} o={ease(f, w(0, 'five', k * 3), 8)} />)}
      {range(2).map((k) => <Person key={k} l={GIRLS[k]} x={1290 + k * 140} y={bob(k + 5)} o={ease(f, w(0, 'two', k * 3), 8)} />)}
      <Chip x={680} y={140} center start={w(0, 'five')} color={BOY} size={56}>5 boys</Chip>
      <Chip x={1360} y={140} center start={w(0, 'two')} color={GIRLD} size={56}>2 girls</Chip>
      <Label x={960} y={700} size={64} weight={900} start={w(0, 'seven chairs')} end={at(scene, 1)}>7 chairs</Label>
      <Chip x={960} y={700} center start={w(1, 'may not')} color={RED} soft size={56}>✕ girls side by side</Chip>
    </>
  );
};

const L5X = lineX(5, 250);
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, off = 0, n = 0) => wf(scene, i, p, 0, off, n);
  const L1 = at(scene, 1), L4 = at(scene, 4);
  const NUM = ['five', 'four', 'three', 'two', 'one'];
  const cnt = NUM.map((n) => w(0, n));
  const slotPulse = [w(1, 'at each'), w(1, 'between'), w(1, 'between', 5), w(1, 'between', 10), w(1, 'between', 15), w(1, 'end')];
  const gap = [1, 4];
  const go = [w(2, 'six'), w(2, 'five')];
  return (
    <>
      <Chip x={480} y={140} center start={L1} color={BOY} size={52}>Boys: 120 orders</Chip>
      {range(6).map((k) => <Slot key={k} x={L5X.gap(k)} y={LY} start={w(1, 'six', k * 3)} pulse={slotPulse[k]} />)}
      {BOYS.map((l, k) => <Mover key={l} l={l} d={112} show={k * 3} p0={{ x: 700 + k * 130, y: 215 }} steps={[{ t: cnt[k] + 14, x: L5X.boy(k), y: LY, d: 14, arc: 0 }]} />)}
      {cnt.map((c, k) => <Badge key={k} x={L5X.boy(k)} y={565} v={String(5 - k)} start={c} end={L1} />)}
      <Parts x={960} y={640} center size={64} end={L1 + 8} parts={[...NUM.map((n, k): Part => [T(k < 4 ? `${5 - k}\\,\\times` : '1'), w(0, n)]), [T('= 120'), w(0, 'one', 0, 1)], ['orders', w(0, 'orders')]]} />
      <Parts x={960} y={610} center size={60} end={go[0]} parts={[['6 gaps:', w(1, 'six'), { color: VIO }], ['4 between', w(1, 'four')], ['+ 1 at each end', w(1, 'one')]]} />
      {gap.map((g, k) => <Mover key={k} l={GIRLS[k]} p0={{ x: 1000 + k * 160, y: 205 }} show={at(scene, 2)} steps={[{ t: go[k] + 16, x: L5X.gap(g), y: LY, d: 16, arc: 0 }]} />)}
      {gap.map((g, k) => <Badge key={k} x={L5X.gap(g)} y={565} v={String(6 - k)} start={go[k]} />)}
      <Parts x={960} y={620} center size={64} parts={[[T('6\\,\\times'), w(2, 'six', 0, 1)], [T('5'), w(2, 'five', 0, 1)], [T('= 30'), w(2, 'thirty')], ['ways', w(2, 'thirty', 6)]]} />
      <Parts x={960} y={725} center size={84} parts={[[T('120\\,\\times', 84), w(3, 'one')], [T('30', 84), w(3, 'thirty')], [T('=', 84), w(3, 'is')], [f < L4 ? '?' : <span style={{ color: OKD }}>3600 seatings</span>, w(3, 'is')]]} />
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, off = 0, n = 0) => wf(scene, i, p, 0, off, n);
  const go = w(0, 'go', 14), sw = w(1, 'goes', 14);
  const g = (k: number): P => ({ x: L4X.gap(k), y: LY });
  const steps: Step[][] = [
    [{ t: go, ...g(0), d: 16, arc: 0 }, { t: sw, ...g(2), d: 26, arc: 130 }],
    [{ t: go + 6, ...g(2), d: 16, arc: 0 }, { t: sw, ...g(0), d: 26, arc: -130 }],
    [{ t: go + 12, ...g(3), d: 16, arc: 0 }],
  ];
  return (
    <>
      {range(5).map((k) => <Slot key={k} x={L4X.gap(k)} y={LY} start={w(0, 'others', k * 3)} />)}
      {range(4).map((k) => <Mover key={k} l={BOYS[k]} d={128} show={w(0, 'seat', k * 6)} p0={{ x: L4X.boy(k), y: LY }} steps={[]} />)}
      {GIRLS.map((l, k) => <Mover key={l} l={l} d={112} show={w(0, 'others')} p0={{ x: 800 + k * 160, y: 205 }} steps={steps[k]} />)}
      <Parts x={960} y={610} center size={60} parts={[['1. No rule: seat first', w(0, 'no rule'), { color: '#1769b3' }], ['→', w(0, 'others')], ['2. The others: into the gaps', w(0, 'others'), { color: GIRLD }]]} />
      <Parts x={960} y={720} center size={60} parts={[['Different people:', w(1, 'different')], ['count who goes where', w(1, 'count'), { color: VIO }]]} />
      {f >= at(scene, 2) && <SignOff start={at(scene, 2)} text="Bring a friend!" />}
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-boys': SolBoys,
  'sol1-girls': SolGirls,
  'sol2-list': SolList,
  'sol2-seat': SolSeat,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// Thumbnail (`<slug>-thumb`): four chairs, two girls side by side with a red bolt between them. No numbers.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Keep', 'them', <span key="n" style={{ color: RED }}>apart!</span>]}>
    <div style={{ position: 'relative', width: 680, height: 460 }}>
      {range(4).map((i) => <Chair key={i} x={85 + i * 170} seatY={270} s={0.86} />)}
      {[1, 2].map((i) => <Person key={i} l={i === 1 ? 'X' : 'Y'} x={85 + i * 170} y={205} d={132} />)}
      <Bolt x={340} y={95} h={190} />
    </div>
  </ThumbFrame>
);
