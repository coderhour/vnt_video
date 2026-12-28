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

export const SLUG = '2026-12-24-three-lights-blink-pairs';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const G1 = C.primary; // first light, teal
const G2 = C.violet; // second light, violet
const G3 = C.amber; // third light, amber
const BC = [G1, G2, G3];
const OK = C.green;
const RED = C.red;
const GOLD = '#f5c518';
const DARK = '#1f2430';
const MET = '#8d9ab3';
const P01 = [G1, G2];
const P02 = [G1, G3];
const P12 = [G2, G3];

// ---------- word timing (words.json: hyphenated words are split, both halves get a frame) ----------
type Words = Record<string, [string, number][]>;
const FLAT: Record<string, [string, number][]> = {};
for (const [k, v] of Object.entries(WORDS as unknown as Words)) {
  if (k.endsWith(':segs')) continue;
  const out: [string, number][] = [];
  for (const [w, t] of v) {
    const parts = w.split('-').filter(Boolean);
    parts.forEach((p, j) => out.push([p, t + j * 8]));
  }
  FLAT[k] = out;
}
const WS = (s: Scene, i: number) => FLAT[`${s.id}:${i}`];
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
/** Scene-relative frame of a spoken phrase in line i (`skip` = which word of the phrase, `nth` = which occurrence). */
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
/** Frames of a run of spoken words in order (others skipped); `after` = a phrase to start behind. */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const tk = toks(after);
    for (let k = 0; k + tk.length <= ws.length; k++) {
      if (tk.every((t, j) => ws[k + j][0] === t)) { cur = k + tk.length; break; }
    }
    if (!cur) throw new Error(`after "${after}" not in line ${i} of ${s.id}`);
  }
  return words.split(' ').map((w) => {
    let k = cur;
    while (k < ws.length && ws[k][0] !== w) k++;
    if (k >= ws.length) throw new Error(`word "${w}" not found in line ${i} of ${s.id}`);
    cur = k + 1;
    return s.lines[i].from + ws[k][1];
  });
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const W = (t: string) => <span>{t}</span>;

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; start?: number; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.8, fontWeight: 800, color: C.ink }}>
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
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = true, w, children,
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
const Win: React.FC<{ from?: number; to?: number; dim?: number; dimAt?: number; children: React.ReactNode }> = ({ from = 0, to = INF, dim = 1, dimAt = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8)) * (1 - (1 - dim) * ease(f, dimAt, 10));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 120, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- timelines ----------
const DOT = 32;
/** A moment on a timeline: one dot per light that blinks (two = a pair, three = all three: a tall dark marker with a gold rim). */
const Marker: React.FC<{ x: number; y: number; c: string[]; at: number; glow?: number; ok?: number; end?: number }> = ({ x, y, c, at: s, glow = INF, ok = INF, end = INF }) => {
  const f = useCurrentFrame();
  if (f < s || f >= end) return null;
  const p = Math.min(1, pop(f, s));
  const three = c.length === 3;
  const g = ease(f, glow, 10);
  const h = three ? 3 * DOT + 22 : 2 * DOT + 4;
  return (
    <>
      <div style={{ position: 'absolute', left: x - (three ? 32 : DOT / 2), top: y - 6 - h, width: three ? 64 : DOT, height: h, boxSizing: 'border-box', borderRadius: three ? 18 : DOT / 2, background: three ? DARK : 'transparent', border: three ? `${3 + 3 * g}px solid ${GOLD}` : 'none', boxShadow: three && g > 0 ? `0 0 ${30 * g}px ${GOLD}` : 'none', display: 'flex', flexDirection: 'column-reverse', alignItems: 'center', justifyContent: 'center', gap: 2, transform: `scale(${p})`, transformOrigin: '50% 100%' }}>
        {c.map((col, i) => <div key={i} style={{ width: DOT - 4, height: DOT - 4, borderRadius: '50%', background: col, border: '2px solid #fff', boxSizing: 'border-box', flex: 'none' }} />)}
      </div>
      {f >= ok && (
        <div style={{ position: 'absolute', left: x - 30, top: y - 6 - h - 58, width: 60, textAlign: 'center', fontSize: 48, fontWeight: 900, color: OK, lineHeight: 1, opacity: ease(f, ok, 8) }}>✓</div>
      )}
    </>
  );
};

/** Bar + end ticks of a timeline. */
const Bar: React.FC<{ x0: number; x1: number; y: number; start?: number; end?: number; color?: string }> = ({ x0, x1, y, start = 0, end = INF, color = MET }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ opacity: 1 - ease(f, end - 7, 7) }}>
      <div style={{ position: 'absolute', left: x0, top: y - 4, width: (x1 - x0) * ease(f, start, 18), height: 8, borderRadius: 4, background: color }} />
    </div>
  );
};

/** Number under a timeline point. */
const Tag: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; children: React.ReactNode }> = ({ x, y, start, end = INF, color = C.ink, size = 48, children }) => (
  <Label x={x} y={y} start={start} end={end} size={size} color={color} weight={900}>{children}</Label>
);

const PairDots: React.FC<{ c: string[]; size?: number }> = ({ c, size = 40 }) => (
  <span style={{ display: 'inline-flex', gap: 4 }}>
    {c.map((col, i) => <span key={i} style={{ width: size, height: size, borderRadius: '50%', background: col, display: 'inline-block' }} />)}
  </span>
);

// ---------- bulbs, light board, choices ----------
/** A light bulb. `on` 0..1 = glow; `dark` = the light that stays off (grey). */
const Bulb: React.FC<{ c: string; h: number; on?: number; dark?: boolean; style?: React.CSSProperties }> = ({ c, h, on = 0, dark = false, style }) => (
  <svg width={(h * 200) / 270} height={h} viewBox="0 0 200 270" style={{ overflow: 'visible', flex: 'none', ...style }}>
    {!dark && <circle cx={100} cy={100} r={104} fill={c} opacity={0.28 * on} />}
    <path d="M100 20 a80 80 0 0 0 -50 142 q14 14 14 38 h72 q0 -24 14 -38 a80 80 0 0 0 -50 -142z" fill="#fff" />
    <path d="M100 20 a80 80 0 0 0 -50 142 q14 14 14 38 h72 q0 -24 14 -38 a80 80 0 0 0 -50 -142z" fill={dark ? '#5b6377' : c} fillOpacity={dark ? 0.75 : 0.16 + 0.84 * on} stroke={dark ? '#5b6377' : c} strokeWidth={8} strokeLinejoin="round" />
    <ellipse cx={72} cy={72} rx={16} ry={26} fill="#fff" opacity={dark ? 0.12 : 0.3 + 0.4 * on} transform="rotate(35 72 72)" />
    <rect x={62} y={208} width={76} height={18} rx={9} fill={MET} />
    <rect x={62} y={230} width={76} height={18} rx={9} fill={MET} />
    <rect x={80} y={252} width={40} height={14} rx={7} fill={MET} />
  </svg>
);
/** One blink: up fast, down slowly. */
const flash = (f: number, s: number, dur = 40) => ease(f, s, 4) * (1 - ease(f, s + dur * 0.4, dur * 0.6));

/** The light board: a bulb and "every N s" per row. `hl` = frame each row highlights (its bulb blinks); `all` = frame all three blink. */
const Board: React.FC<{ x: number; y: number; fs: number; nums?: number[]; hl?: number[]; all?: number }> = ({ x, y, fs, nums = [4, 5, 6], hl = [], all = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: C.card, borderRadius: 28, padding: `${fs * 0.3}px ${fs * 0.5}px`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', display: 'flex', flexDirection: 'column', gap: fs * 0.16, ...fadeUp(f, 0, 8) }}>
      {nums.map((n, i) => {
        const h = hl[i] === undefined ? 0 : flash(f, hl[i]);
        return (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: fs * 0.45, padding: `${fs * 0.08}px ${fs * 0.3}px`, borderRadius: 20, border: `4px solid ${h > 0.05 ? BC[i] : 'transparent'}`, background: h > 0.05 ? `${BC[i]}22` : 'transparent' }}>
            <Bulb c={BC[i]} h={fs * 1.4} on={Math.max(h, all >= INF ? 0 : flash(f, all, 50))} />
            <div style={{ fontSize: fs, fontWeight: 800, color: C.ink, whiteSpace: 'nowrap' }}>every {n} s</div>
          </div>
        );
      })}
    </div>
  );
};

const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz?: number; m1?: number; m2?: number; m3?: number }> = ({ x = 60, y = 150, w, sz = 48, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 600, lineHeight: 1.38, ...fadeUp(f, 0, 8) }}>
      Three lights blink every 4, 5 and 6 seconds, and {mk(m1, 'all blink at time 0')}. From {mk(m2, '1 second to 600 seconds')}, at how many moments do {mk(m3, 'exactly two')} of the lights blink?
    </div>
  );
};
const CHOICES = ['10', '60', '70', '90', '100'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18, ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? G2 : 'transparent'}`, borderRadius: 18, padding: '6px 22px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.08, gp)})` }}>
            <span style={{ color: green ? '#fff' : G2, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const darkAt = wf(scene, 0, 'dark');
  const onAt = [-6, wf(scene, 0, 'blink dark')];
  return (
    <>
      {[4, 5, 6].map((n, i) => (
        <div key={n} style={{ position: 'absolute', left: 260 + i * 480, top: 160, width: 440, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 24 }}>
          <Bulb c={BC[i]} h={390} on={i < 2 ? ease(f, onAt[i], 5) : 0} dark={i === 2 && f >= darkAt} />
          <div style={{ fontSize: 64, fontWeight: 900, color: BC[i] }}>every {n} s</div>
        </div>
      ))}
      <Chip x={960} y={693} center start={wf(scene, 0, 'just two')} color={G2} soft size={76}>2 of 3?</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = ['ten', 'sixty', 'seventy', 'ninety', 'one hundred'].map((p) => wf(scene, 3, p));
  return (
    <>
      <Board x={60} y={150} fs={72} hl={sq(scene, 1, 'four five six')} all={wf(scene, 1, 'all blink')} />
      <QCard x={680} y={150} w={1180} sz={56} m1={wf(scene, 1, 'all blink')} m2={wf(scene, 2, 'one second')} m3={wf(scene, 2, 'exactly two')} />
      <ChoiceRow x={442} y={680} size={64} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = wf(scene, 0, 'two lights'), third = wf(scene, 0, 'third');
  const zero = wf(scene, 1, 'time zero');
  return (
    <>
      <QCard w={1800} y={130} />
      <ChoiceRow x={60} y={385} size={48} />
      <Board x={60} y={505} fs={52} />
      {[0, 1, 2].map((i) => (
        <Bulb key={i} c={BC[i]} h={170} on={i < 2 ? ease(f, l1 + i * 8, 5) : 0} dark={i === 2 && f >= third} style={{ position: 'absolute', left: 640 + i * 180, top: 505 }} />
      ))}
      <Label x={1210} y={550} start={third} size={56} weight={900} center={false}>2 blink, the 3rd doesn't</Label>
      <Chip x={640} y={715} start={zero} color={C.muted} soft size={52}>time 0</Chip>
      <Strike x={630} y={755} w={260} start={wf(scene, 1, 'not')} />
      <Chip x={960} y={715} start={wf(scene, 1, 'our window')} color={G2} soft size={52}>we count: 1 s … 600 s</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1330} y={130} />
    <ChoiceRow x={60} y={500} size={48} />
    <Board x={960} y={460} fs={56} />
    <Countdown scene={scene} seconds={5} x={1650} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: the block ----------
const Sec: React.FC<{ i: number; n: number; x: number; y: number; start?: number }> = ({ i, n, x, y, start = 0 }) => (
  <Chip x={x} y={y} start={start} color={BC[i]} size={48}>{n} s</Chip>
);
const LongLine: React.FC<{ y: number; s: number; marks: number }> = ({ y, s, marks }) => (
  <>
    <Bar x0={dx(0)} x1={dx(600)} y={y} start={s} />
    {Array.from({ length: 11 }, (_, k) => (
      <div key={k} style={{ opacity: k === 0 ? 0.35 : 1 }}>
        <Marker x={dx(k * 60)} y={y} c={BC} at={k === 0 ? s : marks + 4 * k} />
        <Tag x={dx(k * 60)} y={y + 20} start={k === 0 ? s : marks + 4 * k}>{k * 60}</Tag>
      </div>
    ))}
  </>
);
const dx = (m: number) => 160 + (m / 600) * 1600;
const LCM: SceneComponent = ({ scene }) => {
  const L4 = at(scene, 3);
  const nums = [wf(scene, 1, 'twenty'), wf(scene, 1, 'forty'), wf(scene, 1, 'sixty')];
  const NX = [700, 1040, 1380];
  const RY = [410, 510, 610];
  const no = wf(scene, 1, 'but six', 1), yes = wf(scene, 1, 'sixty', 0, 0, 1);
  const cuts = wf(scene, 3, 'cuts');
  return (
    <>
      <Win from={0} to={wf(scene, 0, 'four')}><Board x={640} y={220} fs={96} all={wf(scene, 0, 'all three')} /></Win>
      <Win from={0} to={L4}>
        {[4, 5, 6].map((n, i) => <Chip key={n} x={100 + i * 170} y={160} start={wf(scene, 0, ['four', 'five', 'six'][i])} color={BC[i]} size={72}>{n}</Chip>)}
        <Chip x={640} y={160} start={wf(scene, 0, 'all divide')} color={C.ink} soft size={72}>all divide ?</Chip>
        <Win from={yes}><div style={{ position: 'absolute', left: NX[2] - 110, top: 295, width: 220, height: 395, boxSizing: 'border-box', borderRadius: 28, border: `6px solid ${GOLD}`, background: 'rgba(245,197,24,0.14)' }} /></Win>
        {[20, 40, 60].map((n, k) => (
          <div key={n}>
            <Label x={NX[k]} y={300} start={nums[k]} size={80} weight={900}>{n}</Label>
            <Label x={NX[k]} y={RY[0]} start={nums[k] + 6} size={64} color={OK} weight={900}>✓</Label>
            <Label x={NX[k]} y={RY[1]} start={nums[k] + 10} size={64} color={OK} weight={900}>✓</Label>
            <Label x={NX[k]} y={RY[2]} start={k === 2 ? yes : no + 8 * k} size={64} color={k === 2 ? OK : RED} weight={900}>{k === 2 ? '✓' : '✗'}</Label>
          </div>
        ))}
        {['four', 'five', 'but six'].map((w, i) => <Label key={w} x={240} y={RY[i] + 6} start={wf(scene, 1, w)} size={56} color={BC[i]} weight={900} center={false}>{4 + i} divides it?</Label>)}
        <Chip x={960} y={718} center start={wf(scene, 2, 'every sixty')} color={C.ink} soft size={60}><PairDots c={BC} /> every 60 seconds</Chip>
      </Win>
      <Win from={L4}>
        <EqSplit x={960} y={170} center size={96} parts={[[T`600 \div 60 =`, wf(scene, 3, 'six hundred')], [T`10`, wf(scene, 3, 'ten')]]} lastColor={G2} />
        <LongLine y={530} s={L4} marks={wf(scene, 3, 'by sixty')} />
        {Array.from({ length: 10 }, (_, b) => (
          <Win key={b} from={cuts + 3 * b}>
            <div style={{ position: 'absolute', left: dx(b * 60) + 6, top: 610, width: 148, height: 56, borderRadius: 16, background: b % 2 === 0 ? 'rgba(12,194,129,0.3)' : 'rgba(123,97,255,0.3)' }} />
          </Win>
        ))}
        <Chip x={960} y={710} center start={wf(scene, 3, 'ten blocks')} color={G2} size={72}>10 blocks</Chip>
      </Win>
    </>
  );
};

// ---------- solution 1: inside one block ----------
const BX0 = 240, BX1 = 1760;
const bx = (t: number) => BX0 + (t / 60) * (BX1 - BX0);
const ROWY = [170, 265, 360];
const AXY = 520;
const TickRow: React.FC<{ row: number; lit: number }> = ({ row, lit }) => {
  const f = useCurrentFrame();
  const y = ROWY[row], step = 4 + row;
  const o = 0.25 + 0.75 * ease(f, lit, 12);
  return (
    <div>
      <Sec i={row} n={step} x={60} y={y - 41} />
      <div style={{ position: 'absolute', left: BX0, top: y - 2, width: BX1 - BX0, height: 4, borderRadius: 2, background: BC[row], opacity: o * 0.6 }} />
      {Array.from({ length: 60 / step + 1 }, (_, k) => (
        <div key={k} style={{ position: 'absolute', left: bx(k * step) - 4, top: y - 17, width: 8, height: 34, borderRadius: 4, background: BC[row], opacity: o }} />
      ))}
    </div>
  );
};
/** Vertical link between the two rows that blink at t; it breaks around the row that doesn't (`skip`). */
const Link: React.FC<{ t: number; r0: number; r1: number; start: number; skip?: number }> = ({ t, r0, r1, start, skip }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = ease(f, start, 12);
  const segs = skip === undefined ? [[ROWY[r0] + 17, ROWY[r1] - 17]] : [[ROWY[r0] + 17, ROWY[skip] - 16], [ROWY[skip] + 16, ROWY[r1] - 17]];
  return <>{segs.map(([a, b]) => <div key={a} style={{ position: 'absolute', left: bx(t) - 3, top: a, width: 6, height: (b - a) * p, borderRadius: 3, background: '#5b6377', opacity: 0.8 }} />)}</>;
};
const Counter: React.FC<{ x: number; y: number; c: string[]; n: number; start: number }> = ({ x, y, c, n, start }) => (
  <Label x={x + 30} y={y} start={start} size={56} weight={900} center={false}><PairDots c={c} /> × {n}</Label>
);
const Block: SceneComponent = ({ scene }) => {
  const L7 = at(scene, 6), L8 = at(scene, 7);
  const end = lineEnd(scene, 7);
  const ok = wf(scene, 5, 'true pairs');
  const glow = wf(scene, 5, 'all three');
  const ends = wf(scene, 5, 'ends');
  const COLX = [80, 700, 1320];
  const pairs: [number, string[], number][] = [
    [20, P01, wf(scene, 1, 'second twenty', 1)], [40, P01, wf(scene, 1, 'second forty', 1)],
    [12, P02, wf(scene, 3, 'second twelve', 1)], [24, P02, wf(scene, 3, 'twenty four')], [36, P02, wf(scene, 3, 'thirty six')], [48, P02, wf(scene, 3, 'forty eight')],
    [30, P12, wf(scene, 4, 'second thirty', 1)],
  ];
  return (
    <>
      <Win from={0} to={L8}>
        <TickRow row={0} lit={wf(scene, 0, 'four second')} />
        <TickRow row={1} lit={wf(scene, 0, 'five second')} />
        <TickRow row={2} lit={wf(scene, 2, 'six')} />
        <Bar x0={BX0} x1={BX1} y={AXY} />
        {[0, 60].map((t) => (
          <div key={t}>
            <Marker x={bx(t)} y={AXY} c={BC} at={0} glow={glow} />
            <Tag x={bx(t)} y={AXY + 20} start={0} color={C.muted}>{t}</Tag>
          </div>
        ))}
        {pairs.map(([t, c, s], k) => (
          <div key={t}>
            <Link t={t} r0={c === P12 ? 1 : 0} r1={c === P01 ? 1 : 2} skip={c === P02 ? 1 : undefined} start={s} />
            <Marker x={bx(t)} y={AXY} c={c} at={s} ok={ok + 4 * k} />
            <Tag x={bx(t)} y={AXY + 20} start={s}>{t}</Tag>
          </div>
        ))}
      </Win>
      <Win from={0} to={L7}>
        <Label x={bx(0) + 170} y={AXY + 80} start={ends} size={48} color="#8a6a00" weight={900}>all three only here</Label>
        <Label x={bx(60) - 170} y={AXY + 80} start={ends + 6} size={48} color="#8a6a00" weight={900}>all three only here</Label>
        <Chip x={COLX[0]} y={668} start={wf(scene, 0, 'every twenty')} color={G2} soft size={50}><Tex tex={T`\mathrm{LCM}(4, 5) = 20`} size={56} color={G2} /></Chip>
        <Counter x={COLX[0]} y={776} c={P01} n={2} start={wf(scene, 1, 'two times')} />
        <Chip x={COLX[1]} y={668} start={wf(scene, 2, 'is twelve', 1)} color={G2} soft size={50}><Tex tex={T`\mathrm{LCM}(4, 6) = 12`} size={56} color={G2} /></Chip>
        <Counter x={COLX[1]} y={776} c={P02} n={4} start={wf(scene, 3, 'four times')} />
        <Chip x={COLX[2]} y={668} start={wf(scene, 4, 'every thirty')} color={G2} soft size={50}><Tex tex={T`\mathrm{LCM}(5, 6) = 30`} size={56} color={G2} /></Chip>
        <Counter x={COLX[2]} y={776} c={P12} n={1} start={wf(scene, 4, 'one time')} />
      </Win>
      <Win from={L7} to={L8}>
        <EqSplit x={200} y={640} size={68} parts={[[T`2 \;+\;`, wf(scene, 6, 'two')], [T`4 \;+\;`, wf(scene, 6, 'four')], [T`1 =`, wf(scene, 6, 'one')], [T`7`, wf(scene, 6, 'seven')], [W('pairs per block'), wf(scene, 6, 'pairs')]]} />
        <EqSplit x={200} y={740} size={76} parts={[[T`7 \times {}`, wf(scene, 6, 'seven times')], [T`10 =`, wf(scene, 6, 'times ten', 1)], [T`?`, wf(scene, 6, 'ten is', 1)]]} lastColor={G2} />
      </Win>
      <EqSplit x={800} y={270} center size={130} parts={[[T`7 \times 10 =`, L8], [T`70`, wf(scene, 7, 'seventy')]]} lastColor={OK} />
      <Win from={L8}><ChoiceRow x={410} y={620} size={64} start={L8} greenAt={wf(scene, 7, 'choice c', 1)} /></Win>
      <Confetti x={1560} y={360} start={end} seed={5} />
      <Badge x={1560} y={360} value="70" start={end} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: count every pair, then fix ----------
const CX = [70, 690, 1310];
const MINI_Y = 255;
const MiniLine: React.FC<{ x: number; step: number; color: string; start: number; goldAt: number }> = ({ x, step, color, start, goldAt }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const x0 = x + 14, x1 = x + 534;
  const g = ease(f, goldAt, 10);
  return (
    <div style={{ opacity: ease(f, start, 10) }}>
      <div style={{ position: 'absolute', left: x0, top: MINI_Y - 3, width: (x1 - x0) * ease(f, start, 18), height: 6, borderRadius: 3, background: MET }} />
      {/* time 0 is not counted: ticks start at one step */}
      {Array.from({ length: 600 / step }, (_, k) => {
        const m = (k + 1) * step;
        const gold = m % 60 === 0 && f >= goldAt;
        return <div key={k} style={{ position: 'absolute', left: x0 + (m / 600) * (x1 - x0) - (gold ? 5 : 2), top: MINI_Y - (gold ? 32 : 16), width: gold ? 10 : 4, height: gold ? 64 : 32, borderRadius: 3, background: gold ? GOLD : color, zIndex: gold ? 1 : 0, boxShadow: gold ? `0 0 ${14 * g}px ${GOLD}` : 'none' }} />;
      })}
      <div style={{ position: 'absolute', left: x0 - 14, top: MINI_Y + 34, fontSize: 48, fontWeight: 900, color: C.muted, lineHeight: 1 }}>0</div>
      <div style={{ position: 'absolute', left: x1 - 100, top: MINI_Y + 34, width: 130, textAlign: 'right', fontSize: 48, fontWeight: 900, color: C.muted, lineHeight: 1 }}>600</div>
    </div>
  );
};
const Sol2: SceneComponent = ({ scene }) => {
  const L4 = at(scene, 3), L6 = at(scene, 5), L7 = at(scene, 6);
  const f = useCurrentFrame();
  const gold = wf(scene, 2, 'all three');
  const cols = [
    { c: P01, head: '4 s & 5 s', step: 20, hs: wf(scene, 0, 'four and five'), ev: wf(scene, 0, 'every twenty'), eq: wf(scene, 0, 'six hundred', 0, 0, 1), n: 30, nAt: wf(scene, 0, 'is thirty', 1) },
    { c: P02, head: '4 s & 6 s', step: 12, hs: wf(scene, 1, 'four and six'), ev: wf(scene, 1, 'every twelve'), eq: wf(scene, 1, 'every twelve', 1), n: 50, nAt: wf(scene, 1, 'fifty') },
    { c: P12, head: '5 s & 6 s', step: 30, hs: wf(scene, 1, 'five and six'), ev: wf(scene, 1, 'every thirty'), eq: wf(scene, 1, 'every thirty', 1), n: 20, nAt: wf(scene, 1, 'twenty times') },
  ];
  const lists = wf(scene, 3, 'three lists');
  return (
    <>
      <Win from={0} to={L7}>
        {cols.map((c, i) => (
          <div key={i}>
            <Label x={CX[i]} y={140} start={c.hs} size={48} weight={900} center={false}><PairDots c={c.c} size={34} /> {c.head}</Label>
            <Label x={CX[i] + 316} y={140} start={c.ev} size={48} weight={900} center={false} color={G2}>every {c.step} s</Label>
            <MiniLine x={CX[i]} step={c.step} color={c.c[0]} start={c.ev} goldAt={gold} />
            <EqSplit x={CX[i] + 14} y={360} size={64} parts={[[`600 \\div ${c.step} =`, c.eq], [`${c.n}`, c.nAt]]} lastColor={G2} />
          </div>
        ))}
      </Win>
      <EqSplit x={960} y={520} center size={96} end={L4} parts={[[T`30 \;+\;`, wf(scene, 2, 'thirty')], [T`50 \;+\;`, wf(scene, 2, 'fifty')], [T`20 =`, wf(scene, 2, 'twenty')], [T`100`, wf(scene, 2, 'one hundred')]]} />
      <Chip x={960} y={690} center start={gold} end={L4} color="#8a6a00" soft size={56}><PairDots c={BC} /> all three: still in there!</Chip>
      <Win from={L4} to={L6}>
        <Marker x={960} y={740} c={BC} at={L4} glow={wf(scene, 3, 'each one')} />
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          {CX.map((cx, k) => {
            const p = ease(f, lists + k * 6, 14);
            const tx = cx + 270, y1 = 600 - 115 * p, x1 = 960 + (tx - 960) * p;
            const a = Math.atan2(-115, tx - 960);
            const w = (d: number) => `${x1 - 28 * Math.cos(a + d)},${y1 - 28 * Math.sin(a + d)}`;
            return (
              <g key={k} opacity={p}>
                <line x1={960} y1={600} x2={x1 - 14 * Math.cos(a)} y2={y1 - 14 * Math.sin(a)} stroke={GOLD} strokeWidth={8} />
                <polygon points={`${x1},${y1} ${w(0.45)} ${w(-0.45)}`} fill={GOLD} />
              </g>
            );
          })}
        </svg>
        <Label x={1140} y={655} start={lists} size={56} weight={900} center={false}>each one: in 3 lists</Label>
      </Win>
      <EqSplit x={84} y={640} size={68} end={L7} parts={[[T`600 \div 60 =`, wf(scene, 3, 'every sixty', 1)], [T`10`, wf(scene, 3, 'ten moments')]]} lastColor={G2} />
      <EqSplit x={84} y={750} size={68} end={L7} parts={[[T`3 \times 10 =`, wf(scene, 4, 'three times')], [T`30`, wf(scene, 4, "that's thirty", 1)]]} lastColor={RED} />
      <EqSplit x={1180} y={600} center size={120} end={L7} parts={[[T`100 - 30 =`, wf(scene, 5, 'one hundred')], [T`70`, wf(scene, 5, 'seventy')]]} lastColor={OK} />
      <Card x={310} y={300} w={1300} h={330} start={L7} color={G2} />
      <Label x={960} y={340} start={L7 + 8} size={60} weight={900} color={G2}>When to use it:</Label>
      <Label x={960} y={430} start={wf(scene, 6, 'window')} size={60} weight={900}>the window stops partway</Label>
      <Label x={960} y={510} start={wf(scene, 6, 'partway')} size={60} weight={900}>through a block</Label>
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ x: number; y: number; letter: string; val: string; start: number; end?: number; row?: Part[]; tag: React.ReactNode; tagAt: number; strike?: number; strikeW?: number; children?: React.ReactNode }> = ({
  x, y, letter, val, start, end = INF, row, tag, tagAt, strike, strikeW = 0, children,
}) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ opacity: 1 - 0.55 * ease(f, end, 10) }}>
      <Card x={x} y={y} w={880} h={280} start={start} />
      <Chip x={x + 30} y={y + 20} start={start + 2} color={RED} size={56}>{letter} · {val}</Chip>
      {row && <EqSplit x={x + 40} y={y + 116} size={64} parts={row} lastColor={RED} />}
      <Label x={x + 40} y={y + 202} start={tagAt} size={48} color={RED} center={false}>{tag}</Label>
      {strike !== undefined && <Strike x={x + 34} y={y + 230} w={strikeW} start={strike} />}
      {children}
    </div>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  const f = useCurrentFrame();
  const lists = wf(scene, 2, 'three lists');
  return (
    <>
      <TrapCard x={60} y={135} letter="E" val="100" start={wf(scene, 0, 'one hundred')} end={L[1]} row={[[T`30 + 50 + 20 =`, wf(scene, 0, 'pair total')], [T`100`, wf(scene, 0, 'total')]]} tag="all-three moments left in" tagAt={wf(scene, 0, 'counts')} />
      <TrapCard x={980} y={135} letter="D" val="90" start={wf(scene, 1, 'ninety')} end={L[3]} row={[[T`100 - 10 =`, wf(scene, 1, 'one hundred')], [T`90`, wf(scene, 1, 'minus ten', 1, 8)]]} tag="taken away only once" tagAt={wf(scene, 1, 'only once')} strike={wf(scene, 2, 'three times')} strikeW={520} />
      <Win from={L[2]} to={L[3]}>
        <Marker x={360} y={670} c={BC} at={L[2]} glow={wf(scene, 2, 'ten moments')} />
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          {[0, 1, 2].map((k) => {
            const p = ease(f, lists + k * 6, 12);
            return <line key={k} x1={410} y1={606} x2={410 + 180 * p} y2={606 + (k - 1) * 100 * p} stroke={GOLD} strokeWidth={7} opacity={p} />;
          })}
        </svg>
        {[P01, P02, P12].map((c, k) => <Chip key={k} x={600} y={462 + k * 100} start={lists + k * 6 + 10} color={C.muted} soft size={48}><PairDots c={c} size={34} /> list</Chip>)}
        <Label x={940} y={500} start={wf(scene, 2, 'must')} size={60} color={RED} weight={900} center={false}>in 3 lists → take away 3 times</Label>
        <Chip x={940} y={620} start={wf(scene, 2, 'exactly two')} color={OK} size={56}>exactly two lights</Chip>
      </Win>
      <TrapCard x={60} y={440} letter="B" val="60" start={wf(scene, 3, 'sixty')} end={L[4]} row={[[T`100 - 40 =`, wf(scene, 3, 'one hundred')], [T`60`, wf(scene, 3, 'minus forty', 1, 10)]]} tag={<>taken away 4 times<span style={{ opacity: ease(f, wf(scene, 3, 'one time'), 8) }}>: 1 too many</span></>} tagAt={wf(scene, 3, 'four times')} />
      <TrapCard x={980} y={440} letter="A" val="10" start={wf(scene, 4, 'ten')} tag="that's 3 lights, not 2" tagAt={wf(scene, 4, 'three lights')}>
        {[0, 1, 2].map((i) => <Bulb key={i} c={BC[i]} h={120} on={ease(f, wf(scene, 4, 'all three') + 4 * i, 5)} style={{ position: 'absolute', left: 1290 + i * 125, top: 462 }} />)}
      </TrapCard>
    </>
  );
};

// ---------- variant ----------
const VN = [6, 8, 10];
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Board x={160} y={170} fs={84} nums={VN} hl={sq(scene, 0, 'six eight ten')} all={wf(scene, 0, 'all blink')} />
    <Chip x={960} y={220} start={wf(scene, 0, 'all blink')} color={G1} soft size={64}>all blink at time 0</Chip>
    <Chip x={960} y={390} start={wf(scene, 1, 'one second')} color={G2} size={64}>1 to 360 seconds</Chip>
    <Chip x={960} y={700} center start={wf(scene, 1, 'how many')} color={G2} soft size={60}>exactly two: how many moments?</Chip>
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Board x={80} y={150} fs={64} nums={VN} />
    <Chip x={620} y={180} start={0} color={G1} soft size={56}>all blink at time 0</Chip>
    <Chip x={620} y={310} start={0} color={G2} size={56}>1 to 360 seconds</Chip>
    <Chip x={80} y={620} start={0} color={G2} soft size={60}>exactly two: how many moments?</Chip>
    <Countdown scene={scene} seconds={5} x={1600} y={560} tick={TICK} />
  </>
);

const vx = (t: number) => 160 + (t / 120) * 1600;
const VarAnswer: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 3), L4 = at(scene, 4), L5 = at(scene, 5);
  const end = lineEnd(scene, 4);
  const Y = 450;
  const block = wf(scene, 1, 'in one block');
  const cols = [
    { c: P01, step: 24, ev: wf(scene, 1, 'every twenty four'), n: 4, nAt: wf(scene, 1, 'four times') },
    { c: P02, step: 30, ev: wf(scene, 2, 'every thirty'), n: 3, nAt: wf(scene, 2, 'three times') },
    { c: P12, step: 40, ev: wf(scene, 2, 'every forty'), n: 2, nAt: wf(scene, 2, 'two times') },
  ];
  const sum = sq(scene, 3, 'four three two nine');
  const whole = sq(scene, 5, 'fifteen twelve nine');
  const take = wf(scene, 5, 'three times', 0, 0, 1);
  return (
    <>
      <Win from={0} to={L5}>
        <Win from={0} to={L3}>
          <EqSplit x={100} y={150} size={68} parts={[[T`\mathrm{LCM}(6, 8, 10) =`, wf(scene, 0, 'first number')], [T`120`, wf(scene, 0, 'one hundred')]]} lastColor={G2} />
          <EqSplit x={1000} y={150} size={68} parts={[[T`360 \div 120 =`, wf(scene, 0, 'three hundred')], [T`3`, wf(scene, 0, 'three blocks')], [W('blocks'), wf(scene, 0, 'blocks')]]} />
        </Win>
        <Win from={block}>
          <Bar x0={vx(0)} x1={vx(120)} y={Y} start={block} />
          {[0, 120].map((t) => (
            <div key={t}>
              <Marker x={vx(t)} y={Y} c={BC} at={block} glow={t ? wf(scene, 1, 'the end') : INF} />
              <Tag x={vx(t)} y={Y + 16} start={block} color={C.muted}>{t}</Tag>
            </div>
          ))}
          {cols.map((c, i) => (
            <div key={i}>
              {Array.from({ length: c.n }, (_, k) => (
                <div key={k}>
                  <Marker x={vx((k + 1) * c.step)} y={Y} c={c.c} at={c.ev + 8 + k * 10} />
                  <Tag x={vx((k + 1) * c.step)} y={Y + 16} start={c.ev + 8 + k * 10}>{(k + 1) * c.step}</Tag>
                </div>
              ))}
              <Chip x={60 + i * 620} y={550} start={c.ev} color={C.ink} soft size={50}><PairDots c={c.c} size={34} /> every {c.step} s</Chip>
              <Label x={60 + i * 620 + 430} y={562} start={c.nAt} size={56} weight={900} center={false}>× {c.n}</Label>
            </div>
          ))}
        </Win>
        <EqSplit x={200} y={660} size={68} parts={[[T`4 \;+\;`, sum[0]], [T`3 \;+\;`, sum[1]], [T`2 =`, sum[2]], [T`9`, sum[3]], [W('per block'), wf(scene, 3, 'per block')]]} />
        <EqSplit x={200} y={755} size={76} parts={[[T`9 \times {}`, wf(scene, 3, 'nine times')], [T`3 =`, wf(scene, 3, 'times three', 1)], [T`?`, wf(scene, 3, 'three is', 1)]]} lastColor={G2} end={L4} />
        <Win from={L4}><EqSplit x={200} y={755} size={76} parts={[[T`9 \times 3 =`, 0], [T`27`, L4]]} lastColor={OK} /></Win>
        <Confetti x={1500} y={730} start={L4 + 4} seed={9} />
        <Chip x={1000} y={735} start={L4 + 4} color={OK} size={64}>27 moments</Chip>
      </Win>
      <Win from={L5}>
        {cols.map((c, i) => (
          <div key={i}>
            <Label x={100} y={166 + i * 90} start={whole[i] - 16} size={48} center={false}><PairDots c={c.c} size={34} /></Label>
            <EqSplit x={200} y={155 + i * 90} size={64} parts={[[`360 \\div ${c.step} =`, whole[i] - 16], [`${360 / c.step}`, whole[i]]]} lastColor={G2} />
          </div>
        ))}
        <EqSplit x={100} y={450} size={76} parts={[[T`15 + 12 + 9 =`, whole[2]], [T`36`, wf(scene, 5, 'thirty six')]]} />
        <Chip x={980} y={155} start={wf(scene, 5, 'all three')} color="#8a6a00" soft size={56}><PairDots c={BC} /> all three meet</Chip>
        <EqSplit x={1000} y={265} size={64} parts={[[T`360 \div 120 =`, wf(scene, 5, 'meet three')], [T`3`, wf(scene, 5, 'meet three', 1)], [W('times'), wf(scene, 5, 'times')]]} />
        <EqSplit x={1000} y={450} size={76} parts={[[T`3 \times 3 =`, take], [T`9`, wf(scene, 5, 'three times three', 2, 10)]]} lastColor={RED} />
        <EqSplit x={960} y={620} center size={120} parts={[[T`36 - 9 =`, wf(scene, 5, 'twenty seven', 0, -10)], [T`27`, wf(scene, 5, 'twenty seven')]]} lastColor={OK} />
      </Win>
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const card = { position: 'absolute', left: 160, width: 1600, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '24px 44px', fontSize: 62, fontWeight: 800, lineHeight: 1.35, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' } as const;
  return (
    <>
      <Win from={0} to={at(scene, 2)}>
        <div style={{ ...card, top: 190, ...fadeUp(f, wf(scene, 0, 'two lights'), 12) }}>
          Two lights meet at every <span style={{ color: G2 }}>common multiple</span>. Count one block, or every pair.
        </div>
        <div style={{ ...card, top: 480, ...fadeUp(f, wf(scene, 1, 'each'), 12) }}>
          All-three moments sit in 3 pair lists → <span style={{ color: RED }}>take them away 3 times</span>.
        </div>
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="Keep your eyes open!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-lcm': LCM,
  'sol1-block': Block,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): two bulbs lit, one dark. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Blink,', 'Blink,', <span key="d" style={{ color: RED }}>Dark?</span>]}>
    <div style={{ display: 'flex', gap: 24 }}>
      {[4, 5, 6].map((n, i) => (
        <div key={n} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20 }}>
          <Bulb c={BC[i]} h={270} on={i < 2 ? 1 : 0} dark={i === 2} />
          <div style={{ fontSize: 80, fontWeight: 900, color: i < 2 ? BC[i] : '#5b6377' }}>{n} s</div>
        </div>
      ))}
    </div>
  </ThumbFrame>
);
