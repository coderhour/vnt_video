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

export const SLUG = '2026-12-24-one-short-side-twelve';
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

// ---------- word timing (words.json: frame of each spoken word relative to its line's start) ----------
type Words = Record<string, [string, number][]>;
const toks = (s: string) => s.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
const WS = (s: Scene, i: number): [string, number][] => {
  const raw = (WORDS as unknown as Words)[`${s.id}:${i}`];
  const out: [string, number][] = [];
  for (const [w, fr] of raw) for (const t of toks(w)) out.push([t, fr]);
  return out;
};
/** Scene-relative frame of a spoken phrase (hyphens split) in line i; nth = which occurrence, off = frame offset. Throws if absent. */
const wd = (s: Scene, i: number, phrase: string, nth = 0, off = 0) => {
  const ws = WS(s, i);
  const p = toks(phrase);
  let seen = 0;
  for (let k = 0; k + p.length <= ws.length; k++) {
    if (p.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" (#${nth}) not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; strike?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 48, center = false, soft = false, strike, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${Math.min(1.12, p)})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : '4px solid transparent', borderRadius: 999, padding: '4px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
      {strike !== undefined && f >= strike && <div style={{ position: 'absolute', left: -8, top: '50%', width: `calc(${ease(f, strike, 12) * 100}% + 16px)`, height: 9, marginTop: -5, borderRadius: 5, background: RED, transform: 'rotate(-4deg)', transformOrigin: '0 50%' }} />}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', textAlign: w ? 'center' : undefined, lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

const Cut: React.FC<{ x: number; y: number; w: number; start: number }> = ({ x, y, w, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED }} />;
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

// ---------- the right triangle: the short side 12 stands upright ----------
type Seg = [string, number, string?];
const Lab: React.FC<{ cx: number; cy: number; segs: Seg[]; size: number; color: string }> = ({ cx, cy, segs, size, color }) => {
  const f = useCurrentFrame();
  const cur = [...segs].reverse().find((s) => f >= s[1]);
  if (!cur || !cur[0]) return null;
  const p = pop(f, cur[1]);
  return (
    <div style={{ position: 'absolute', left: cx, top: cy, transform: `translate(-50%, -50%) scale(${Math.min(1.18, p)})`, fontSize: size, fontWeight: 900, color: cur[2] ?? color, whiteSpace: 'nowrap', lineHeight: 1, opacity: ease(f, cur[1], 5) }}>{cur[0]}</div>
  );
};
/** Right angle at (x, y); horizontal leg runs right by w, vertical leg (the 12) runs up by h. Labels: left, below, longest side outside. */
const Tri: React.FC<{
  x: number; y: number; w: number; h: number; hyp?: Seg[]; a?: Seg[]; b?: Seg[]; hs?: number; ls?: number;
  glowAt?: number; boxAt?: number; swapAt?: number; hypWord?: number; dashed?: number; op?: number;
}> = ({ x, y, w, h, hyp = [], a = [], b = [], hs = 64, ls = 56, glowAt, boxAt, swapAt, hypWord, dashed, op = 1 }) => {
  const f = useCurrentFrame();
  const len = Math.hypot(w, h);
  const nx = h / len, ny = -w / len; // outward normal of the longest side (up-right)
  const mx = x + w / 2, my = y - h / 2;
  const glow = glowAt !== undefined && f >= glowAt ? Math.min(1, (f - glowAt) / 8) * (0.65 + 0.35 * Math.sin((f - glowAt) / 5)) : 0;
  const bs = Math.max(22, Math.min(40, Math.min(w, h) * 0.2));
  const flash = boxAt !== undefined && f >= boxAt && f < boxAt + 30;
  const sp = swapAt !== undefined ? ease(f, swapAt, 20) : 0;
  const A0 = [x - 14 - ls * 0.8, y - h / 2], B0 = [x + w / 2, y + 14 + ls * 0.7];
  const aPos = [A0[0] + (B0[0] - A0[0]) * sp, A0[1] + (B0[1] - A0[1]) * sp];
  const bPos = [B0[0] + (A0[0] - B0[0]) * sp, B0[1] + (A0[1] - B0[1]) * sp];
  const ang = (Math.atan2(h, w) * 180) / Math.PI;
  const dash = dashed !== undefined && f < dashed ? '16 14' : undefined;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: op }}>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        <polygon points={`${x},${y} ${x + w},${y} ${x},${y - h}`} fill="rgba(12,194,129,0.07)" />
        <line x1={x} y1={y} x2={x} y2={y - h} stroke={GRN} strokeWidth={10} strokeLinecap="round" />
        <line x1={x} y1={y} x2={x + w} y2={y} stroke={GRN} strokeWidth={10} strokeLinecap="round" strokeDasharray={dash} />
        <line x1={x} y1={y - h} x2={x + w} y2={y} stroke={VIO} strokeWidth={10 + 8 * glow} strokeLinecap="round" strokeDasharray={dash} style={{ filter: glow ? `drop-shadow(0 0 ${16 * glow}px ${VIO})` : undefined }} />
        <polyline points={`${x + bs},${y} ${x + bs},${y - bs} ${x},${y - bs}`} fill="none" stroke={flash ? AMB : MET} strokeWidth={flash ? 9 : 5} />
      </svg>
      <Lab cx={mx + nx * (hs * 0.95)} cy={my + ny * (hs * 0.95)} segs={hyp} size={hs} color={VIO} />
      <Lab cx={aPos[0]} cy={aPos[1]} segs={a} size={ls} color={GRN} />
      <Lab cx={bPos[0]} cy={bPos[1]} segs={b} size={ls} color={GRN} />
      {hypWord !== undefined && f >= hypWord && (
        <div style={{ position: 'absolute', left: mx - nx * 52, top: my - ny * 52, transform: `translate(-50%, -50%) rotate(${ang}deg)`, fontSize: 48, fontWeight: 900, color: VIO, whiteSpace: 'nowrap', opacity: ease(f, hypWord, 10) }}>longest side</div>
      )}
    </div>
  );
};
/** A to-scale triangle with the 12 upright (a small picture beside its row). */
const MiniTri: React.FC<{ x: number; y: number; legH: number; start: number; s?: number }> = ({ x, y, legH, start, s = 6.6 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const w = legH * s, h = 12 * s;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, start, 8) }} width={1920} height={1080}>
      <polygon points={`${x},${y} ${x + w},${y} ${x},${y - h}`} fill="rgba(12,194,129,0.12)" stroke={GRN} strokeWidth={5} strokeLinejoin="round" />
      <polyline points={`${x + 14},${y} ${x + 14},${y - 14} ${x},${y - 14}`} fill="none" stroke={MET} strokeWidth={3} />
    </svg>
  );
};

const OFF_W = 400, OFF_H = 380; // off-scale on purpose: 1.05 : 1 matches none of the real triangles
const OFF = (k: number) => ({ w: OFF_W * k, h: OFF_H * k });
/** The small off-scale figure parked top-left in every solution scene. */
const TLFig: React.FC<{ a?: string; b?: Seg[]; hyp?: Seg[] }> = ({ a = '12', b = [['b', -60]], hyp = [['c', -60]] }) => (
  <Tri x={130} y={320} {...OFF(0.4)} hyp={hyp} a={[[a, -60]]} b={b} hs={56} ls={48} />
);

// ---------- question card + choices ----------
const QCard: React.FC<{ x: number; y: number; w: number; h: number; sz: number; start?: number; m1?: number; m2?: number; m3?: number }> = ({ x, y, w, h, sz, start = 0, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  const mk = (on: number, c: React.ReactNode) => (on >= INF ? <span>{c}</span> : <Mark on={on}><span style={{ fontWeight: 700 }}>{c}</span></Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '10px 40px', display: 'flex', alignItems: 'center', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.36, ...fadeUp(f, start, 8) }}>
      <div>
        How many different {mk(m1, 'right triangles with whole-number side lengths')} have {mk(m2, 'one of the two shorter sides')} {mk(m3, 'equal to 12')}?
      </div>
    </div>
  );
};
const CHOICES = ['2', '3', '4', '5', '6'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; gap?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, gap = 16 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap, whiteSpace: 'nowrap', ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 22px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : VIO, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

/** The four answer triangles as cards (the longest side last). */
const TRIPLES = ['12, 35, 37', '12, 16, 20', '9, 12, 15', '5, 12, 13'];
const BandCards: React.FC<{ y: number; starts: number[]; glow?: number; texts?: string[] }> = ({ y, starts, glow = INF, texts = TRIPLES }) => {
  const f = useCurrentFrame();
  return (
    <>
      {texts.map((text, i) => {
        if (f < starts[i]) return null;
        const g = f >= glow ? Math.min(1, (f - glow - i * 4) / 8) : 0;
        const p = pop(f, starts[i]);
        return (
          <div key={i} style={{ position: 'absolute', left: 75 + i * 450, top: y, width: 420, height: 70, boxSizing: 'border-box', background: g > 0 ? 'rgba(245,159,10,0.18)' : '#fff', border: `5px solid ${g > 0 ? AMB : VIO}`, borderRadius: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 800, whiteSpace: 'nowrap', transform: `scale(${Math.min(1.1, p)})`, boxShadow: '0 4px 14px rgba(30,40,80,0.10)', opacity: ease(f, starts[i], 6) }}>
            {text}
          </div>
        );
      })}
    </>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tw = wd(scene, 0, 'twelve');
  return (
    <Tri x={700} y={780} {...OFF(1.2)} hs={110} ls={96} op={ease(f, 0, 16)} dashed={INF} boxAt={wd(scene, 0, 'right')}
      hyp={[['?', tw + 10]]} a={[['12', tw]]} b={[['?', tw + 10]]} />
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const pulses = [wd(scene, 3, 'two'), wd(scene, 3, 'three'), wd(scene, 3, 'four'), wd(scene, 3, 'five'), wd(scene, 3, 'six')];
  const q = at(scene, 1);
  return (
    <>
      <Tri x={lerp(700, 267, k)} y={lerp(780, 640, k)} {...OFF(lerp(1.2, 0.75, k))} hs={lerp(110, 64, k)} ls={lerp(96, 56, k)} hyp={[['?', -60]]} a={[['12', -60]]} b={[['?', -60]]} />
      <QCard x={900} y={120} w={960} h={330} sz={48} start={q} m1={wd(scene, 1, 'right')} m2={wd(scene, 2, 'shorter')} m3={wd(scene, 2, 'equal')} />
      <ChoiceRow x={960} y={485} size={52} pulses={pulses} start={q + 6} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 20);
  const swap = wd(scene, 1, 'flipped');
  return (
    <>
      <QCard x={900} y={120} w={960} h={330} sz={48} />
      <ChoiceRow x={960} y={485} size={52} />
      <Tri x={lerp(267, 300, k)} y={lerp(640, 740, k)} {...OFF(lerp(0.75, 1, k))} hs={64} ls={56} glowAt={wd(scene, 0, 'longest')} hypWord={wd(scene, 0, 'longest')} boxAt={wd(scene, 0, 'right', 0, 2)} swapAt={swap}
        hyp={[['?', -60]]} a={[['12', -60]]} b={[['?', -60]]} />
      <Chip x={960} y={620} start={wd(scene, 1, 'never')} color={RED} soft size={52}>12 is never the longest</Chip>
      <Chip x={960} y={722} start={swap + 20} color={GRN} soft size={52}>flipped: same triangle</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={134} w={1240} h={260} sz={48} />
    <ChoiceRow x={60} y={420} size={52} />
    <Tri x={170} y={740} {...OFF(0.5)} hs={56} ls={48} hyp={[['?', -60]]} a={[['12', -60]]} b={[['?', -60]]} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: split 144 ----------
const Setup: SceneComponent = ({ scene }) => {
  const t = (i: number, p: string, n = 0, o = 0) => wd(scene, i, p, n, o);
  return (
    <>
      <TLFig b={[['?', -60], ['b', t(0, 'b')]]} hyp={[['?', -60], ['c', t(0, 'c')]]} />
      <EqSplit x={500} y={170} size={72} parts={[[T`12^2`, t(1, 'twelve')], [T`{}+ b^2`, t(1, 'plus')], [T`= c^2`, t(1, 'equals')]]} />
      <EqSplit x={500} y={290} size={72} parts={[[T`c^2 - b^2`, t(2, 'c')], [T`= 12^2`, t(2, 'twelve')], [T`= 144`, t(2, 'hundred')]]} lastColor={VIO} />
      <EqSplit x={500} y={410} size={72} parts={[[T`c^2 - b^2`, t(3, 'c')], [T`= (c - b)`, t(3, 'equals')], [T`{}\times (c + b)`, t(3, 'times')]]} />
      <EqSplit x={500} y={530} size={72} parts={[[T`(c - b)`, t(4, 'two')], [T`{}\times (c + b)`, t(4, 'multiply')], [T`= 144`, t(4, 'hundred')]]} lastColor={VIO} />
    </>
  );
};

const Even: SceneComponent = ({ scene }) => {
  const t = (i: number, p: string, n = 0, o = 0) => wd(scene, i, p, n, o);
  const e2 = t(1, 'even', 2);
  return (
    <>
      <TLFig />
      <EqSplit x={500} y={150} size={60} parts={[[T`(c - b) \times (c + b) = 144`, 0]]} />
      <EqSplit x={500} y={280} size={72} parts={[[T`(c - b)`, t(0, 'add')], [T`{}+ (c + b)`, t(0, 'factors')], [T`= 2c`, t(0, 'two', 1)]]} />
      <Chip x={1370} y={280} start={t(0, 'even')} color={GRN} soft size={52}>even</Chip>
      <Chip x={500} y={440} start={t(1, 'even')} color={GRN} soft size={56}>both even</Chip>
      <Chip x={500} y={440} start={e2} color={OK} size={56}>both even ✓</Chip>
      <Chip x={950} y={440} start={t(1, 'odd')} color={RED} soft size={56} strike={t(1, 'even', 1)}>both odd</Chip>
    </>
  );
};

const PAIRS = ['2 \\times 72', '4 \\times 36', '6 \\times 24', '8 \\times 18'];
const List: SceneComponent = ({ scene }) => {
  const t = (i: number, p: string, n = 0, o = 0) => wd(scene, i, p, n, o);
  const rows = [t(1, 'two'), t(1, 'four'), t(1, 'six and'), t(1, 'eight')];
  const ten = t(2, 'ten'), twelve = t(2, 'twelve'), stops = t(3, 'stops');
  return (
    <>
      <TLFig />
      <EqSplit x={500} y={140} size={60} parts={[[T`(c - b) \times (c + b) = 144`, 0]]} />
      <Label x={1000} y={250} start={t(0, 'smaller')} size={52} weight={900} center={false}>smaller factor first</Label>
      {PAIRS.map((p, i) => (
        <EqSplit key={i} x={500} y={240 + i * 90} size={56} parts={[[p, rows[i]]]} />
      ))}
      <Label x={500} y={600} start={ten} size={56} color={MET} weight={900} center={false}>10 ✗</Label>
      <Label x={700} y={600} start={t(2, 'go')} size={48} color={MET} center={false}>doesn't go into 144</Label>
      <EqSplit x={500} y={690} size={56} color={MET} parts={[[T`12 \times 12`, twelve]]} />
      <Label x={900} y={692} start={t(2, 'zero')} size={56} color={RED} weight={900} center={false}>b = 0</Label>
      <Cut x={500} y={772} w={420} start={stops} />
      <Label x={1150} y={692} start={stops} size={52} color={RED} weight={900} center={false}>list closed</Label>
    </>
  );
};

const CB = [['37', '35'], ['20', '16'], ['15', '9'], ['13', '5']];
const Build: SceneComponent = ({ scene }) => {
  const t = (i: number, p: string, n = 0, o = 0) => wd(scene, i, p, n, o);
  const cAt = [t(1, 'thirty seven'), t(2, 'twenty'), t(2, 'fifteen'), t(3, 'thirteen')];
  const bAt = [t(1, 'thirty five'), t(2, 'sixteen'), t(2, 'nine'), t(3, 'five')];
  const pairAt = [0, t(2, 'four'), t(2, 'six and'), t(3, 'eight')];
  const legH = [35, 16, 9, 5];
  const tripleAt = [bAt[0] + 10, bAt[1] + 10, bAt[2] + 10, bAt[3] + 10];
  return (
    <>
      <TLFig />
      <EqSplit x={500} y={140} size={56} parts={[[T`\text{sum} = 2c`, t(0, 'sum')]]} />
      <EqSplit x={960} y={140} size={56} parts={[[T`\text{difference} = 2b`, t(0, 'difference')]]} />
      <Label x={500} y={240} start={t(0, 'half')} size={48} color={VIO} weight={900} center={false}>c = half the sum</Label>
      <Label x={960} y={240} start={t(0, 'each')} size={48} color={GRN} weight={900} center={false}>b = half the difference</Label>
      {PAIRS.map((p, i) => {
        const y = 330 + i * 115;
        return (
          <div key={i}>
            <EqSplit x={500} y={y} size={56} parts={[[p, pairAt[i]]]} />
            <Label x={850} y={y} start={cAt[i]} size={64} color={VIO} weight={900} center={false}>{CB[i][0]}</Label>
            <Label x={1000} y={y} start={bAt[i]} size={64} color={GRN} weight={900} center={false}>{CB[i][1]}</Label>
            <MiniTri x={1130} y={y + 72} legH={legH[i]} start={tripleAt[i]} />
            <Label x={1410} y={y + 4} start={tripleAt[i]} size={48} weight={800} center={false}>{TRIPLES[i]}</Label>
          </div>
        );
      })}
    </>
  );
};

const Answer1: SceneComponent = ({ scene }) => {
  const t = (i: number, p: string, n = 0, o = 0) => wd(scene, i, p, n, o);
  const end = lineEnd(scene, 1);
  const four = t(1, 'four');
  return (
    <>
      <ChoiceRow x={640} y={150} size={66} gap={22} greenAt={t(2, 'choice')} />
      <Confetti x={960} y={430} start={end} seed={7} />
      <Badge x={960} y={430} value="4" start={four} />
      <Label x={960} y={580} start={t(1, 'triangles')} size={72} color={OK} weight={900}>triangles</Label>
      <Chime start={end} />
      <BandCards y={756} starts={[0, 8, 16, 24].map((d) => t(0, 'pair') + d)} glow={t(1, 'triangles')} />
    </>
  );
};

// ---------- solution 2: runs of odd numbers ----------
/** One run of consecutive odd numbers: tiles, the average, the squares it joins, then (at `swapAt`) the triangle it gives. */
const RunRow: React.FC<{ y: number; tiles: [string, number][]; avg?: [string, number]; sq: [string, number]; triple?: [string, number]; end?: number }> = ({ y, tiles, avg, sq, triple, end = INF }) => (
  <>
    {tiles.map(([s, st], i) => (
      <Chip key={i} x={600 + i * 135} y={y} start={st} end={end} color={VIO} soft size={48}>{s}</Chip>
    ))}
    {avg && <Label x={1180} y={y + 4} start={avg[1]} end={end} size={48} color={AMB} weight={900} center={false}>{avg[0]}</Label>}
    <EqSplit x={1380} y={y - 2} size={56} end={triple ? triple[1] : end} parts={[[sq[0], sq[1]]]} />
    {triple && <Label x={1380} y={y + 4} start={triple[1]} end={end} size={48} color={GRN} weight={900} center={false}>{triple[0]}</Label>}
  </>
);

const Sol2: SceneComponent = ({ scene }) => {
  const t = (i: number, p: string, n = 0, o = 0) => wd(scene, i, p, n, o);
  const L2 = at(scene, 2), L6 = at(scene, 6);
  const sqAt = [t(0, 'zero'), t(0, 'one'), t(0, 'four'), t(0, 'nine'), t(0, 'sixteen')];
  const sqv = ['0', '1', '4', '9', '16'];
  const jump = [t(0, 'one', 1), t(0, 'three'), t(0, 'five'), t(0, 'seven')];
  const lerpTiles = (a: number, b: number, n: number, i: number) => Math.round(lerp(a, b, i / (n - 1)));
  const r2 = [t(3, 'thirty three'), t(3, 'thirty nine')];
  const tr = L6 + 8;
  return (
    <>
      <TLFig />
      {/* L1 */}
      <Win to={L2}>
        {sqv.map((s, i) => (
          <Chip key={i} x={520 + i * 250} y={200} start={sqAt[i]} color={VIO} soft size={56}>{s}</Chip>
        ))}
        {jump.map((j, i) => (
          <Label key={i} x={520 + i * 250 + 190} y={206} start={j} size={56} color={AMB} weight={900}>{`+${[1, 3, 5, 7][i]}`}</Label>
        ))}
        <Label x={520} y={310} start={t(0, 'jump')} size={52} weight={800} center={false}>squares jump by odd numbers</Label>
      </Win>
      <EqSplit x={80} y={430} size={56} end={L6} parts={[[T`b^2 + \text{run} = c^2`, t(1, 'b')]]} />
      <EqSplit x={80} y={520} size={56} end={L6} parts={[[T`\text{run total} = 144`, t(1, 'hundred')]]} lastColor={VIO} />
      {/* L2..L5: the runs */}
      <RunRow y={170} tiles={[['71', t(2, 'seventy one')], ['73', t(2, 'seventy three')]]} avg={['avg 72', t(2, 'seventy two')]}
        sq={[T`35^2 \to 37^2`, t(2, 'thirty five')]} triple={['12, 35, 37', tr]} />
      <RunRow y={260} tiles={[['33', r2[0]], ['35', lerpTiles(r2[0], r2[1], 4, 1)], ['37', lerpTiles(r2[0], r2[1], 4, 2)], ['39', r2[1]]]} avg={['avg 36', t(3, 'thirty six')]}
        sq={[T`16^2 \to 20^2`, r2[1] + 10]} triple={['12, 16, 20', tr + 8]} />
      <RunRow y={350} tiles={[['19', t(3, 'nineteen')], ['…', t(3, 'nineteen', 0, 10)], ['29', t(3, 'twenty nine')]]} avg={['avg 24', t(3, 'nineteen')]}
        sq={[T`9^2 \to 15^2`, t(3, 'twenty nine', 0, 10)]} triple={['9, 12, 15', tr + 16]} />
      <RunRow y={440} tiles={[['11', t(3, 'eleven')], ['…', t(3, 'eleven', 0, 10)], ['25', t(3, 'twenty five')]]} avg={['avg 18', t(3, 'eleven')]}
        sq={[T`5^2 \to 13^2`, t(3, 'twenty five', 0, 10)]} triple={['5, 12, 13', tr + 24]} />
      {/* L5 */}
      <Chip x={600} y={540} start={t(4, 'odd')} end={tr} color={RED} soft size={52}>odd count ✗</Chip>
      <Chip x={1060} y={540} start={t(4, 'ten')} end={tr} color={RED} soft size={52}>10 in a row ✗</Chip>
      {/* L6 */}
      <RunRow y={650} end={tr} tiles={[['1', t(5, 'one')], ['…', t(5, 'one', 0, 10)], ['23', t(5, 'twenty three')]]} sq={[T`0^2 \to 12^2`, t(5, 'twenty three', 0, 8)]} />
      <Chip x={600} y={740} start={t(5, 'zero')} end={tr} color={RED} soft size={52}>b = 0: flat</Chip>
      <Label x={1050} y={746} start={t(5, 'longer')} end={tr} size={52} color={MET} weight={800} center={false}>longer runs: too big</Label>
      {/* L7 */}
      <Label x={600} y={580} start={t(6, 'four')} size={64} color={GRN} weight={900} center={false}>4 runs, 4 triangles</Label>
    </>
  );
};
/** A group that fades out at `to`. */
const Win: React.FC<{ to?: number; children: React.ReactNode }> = ({ to = INF, children }) => {
  const f = useCurrentFrame();
  if (f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, to - 8, 8) }}>{children}</div>;
};

// ---------- traps ----------
const TX = [70, 520, 970, 1420];
const TCard: React.FC<{ i: number; start: number; end: number; head: string; headAt: number; children: React.ReactNode }> = ({ i, start, end, head, headAt, children }) => {
  const f = useCurrentFrame();
  const dim = 1 - 0.55 * ease(f, end, 12);
  return (
    <>
      <div style={{ position: 'absolute', left: TX[i], top: 130, width: 420, height: 650, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 10) * dim }} />
      <div style={{ opacity: dim }}>
        <Chip x={TX[i] + 30} y={148} start={headAt} color={RED} size={56}>{head}</Chip>
        {children}
      </div>
    </>
  );
};
const MiniCard: React.FC<{ x: number; y: number; text: string; start: number; dashed?: boolean; w?: number }> = ({ x, y, text, start, dashed, w = 360 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: 76, boxSizing: 'border-box', border: `5px ${dashed ? 'dashed' : 'solid'} ${dashed ? RED : VIO}`, borderRadius: 20, background: dashed ? 'transparent' : '#fff', color: dashed ? RED : C.ink, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 800, whiteSpace: 'nowrap', opacity: ease(f, start, 8), transform: `scale(${Math.min(1.08, pop(f, start))})` }}>
      {text}
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [at(scene, 0), at(scene, 1), at(scene, 2), at(scene, 3)];
  const t = (i: number, p: string, n = 0, o = 0) => wd(scene, i, p, n, o);
  const zero = t(2, 'zero');
  const col = ease(f, zero + 4, 36);
  const ex = TX[2] + 120, ey = 600; // the flattening triangle on card D
  const sums = ['145', '51', '25'];
  return (
    <>
      <TCard i={0} start={0} end={L[1]} head="A  2" headAt={t(0, 'two')}>
        <MiniCard x={TX[0] + 30} y={256} text="12, 16, 20" start={t(0, 'shortest')} />
        <MiniCard x={TX[0] + 30} y={344} text="12, 35, 37" start={t(0, 'shortest', 0, 10)} />
        <MiniCard x={TX[0] + 30} y={470} text="5, 12, 13" dashed start={t(0, 'it')} />
        <MiniCard x={TX[0] + 30} y={560} text="9, 12, 15" dashed start={t(0, 'it', 0, 10)} />
        <Label x={TX[0] + 210} y={660} start={t(0, 'it')} size={48} color={RED} w={360}>missed</Label>
      </TCard>
      <TCard i={1} start={L[1]} end={L[2]} head="B  3" headAt={t(1, 'three')}>
        <MiniCard x={TX[1] + 30} y={256} text="5, 12, 13" start={t(1, 'three', 0, 20)} />
        <MiniCard x={TX[1] + 30} y={344} text="9, 12, 15" start={t(1, 'three', 0, 34)} />
        <MiniCard x={TX[1] + 30} y={434} text="12, 16, 20" start={t(1, 'three', 0, 48)} />
        <MiniCard x={TX[1] + 30} y={560} text="12, 35, 37" dashed start={t(1, 'long')} />
        <Label x={TX[1] + 210} y={660} start={t(1, 'long')} size={48} color={RED} w={360}>missed</Label>
      </TCard>
      <TCard i={2} start={L[2]} end={L[3]} head="D  5" headAt={t(2, 'five')}>
        <MiniCard x={TX[2] + 30} y={256} text="12 × 12" start={t(2, 'twelve')} />
        <svg style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, zero, 8) }} width={1920} height={1080}>
          <polygon points={`${ex},${ey} ${ex + 200 * (1 - col)},${ey} ${ex},${ey - 190}`} fill="rgba(12,194,129,0.08)" />
          <line x1={ex} y1={ey} x2={ex} y2={ey - 190} stroke={GRN} strokeWidth={10} strokeLinecap="round" />
          <line x1={ex} y1={ey} x2={ex + 200 * (1 - col)} y2={ey} stroke={GRN} strokeWidth={10} strokeLinecap="round" />
          <line x1={ex} y1={ey - 190} x2={ex + 200 * (1 - col)} y2={ey} stroke={f >= t(2, 'no') ? RED : VIO} strokeWidth={10} strokeLinecap="round" />
        </svg>
        <Label x={ex - 62} y={ey - 120} start={zero} size={56} color={GRN} weight={900}>12</Label>
        <Label x={ex + 90} y={ey + 24} start={zero} size={56} color={GRN} weight={900}>b = 0</Label>
        <Label x={TX[2] + 210} y={700} start={t(2, 'no')} size={48} color={RED} w={360}>no triangle</Label>
      </TCard>
      <TCard i={3} start={L[3]} end={INF} head="E  6" headAt={t(3, 'six')}>
        {['1 × 144', '3 × 48', '9 × 16'].map((p, i) => (
          <div key={i}>
            <MiniCard x={TX[3] + 30} y={256 + i * 165} text={p} start={t(3, ['one', 'three', 'nine'][i])} />
            <Label x={TX[3] + 210} y={256 + i * 165 + 82} start={t(4, 'sum', 0, i * 14)} size={48} color={RED} w={360}>{`sum ${sums[i]}: odd`}</Label>
          </div>
        ))}
      </TCard>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (p: string, n = 0, o = 0) => wd(scene, 0, p, n, o);
  const n16 = t('sixteen');
  return (
    <>
      <Chip x={60} y={130} start={0} color={GRN} size={56}>Your turn!</Chip>
      <Tri x={160} y={720} {...OFF(0.85)} hs={80} ls={64} hyp={[['?', t('whole')]]} a={[['16', n16]]} b={[['?', t('whole', 0, 8)]]} />
      <div style={{ position: 'absolute', left: 900, top: 190, width: 960, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '24px 40px', fontSize: 54, fontWeight: 700, lineHeight: 1.35, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, t('how'), 10) }}>
        How many <Mark on={t('right')}><span style={{ fontWeight: 700 }}>whole-number right triangles</span></Mark> have one of the two shorter sides equal to <span style={{ opacity: ease(f, n16, 8), fontWeight: 900, color: VIO }}>16</span>?
      </div>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={130} start={0} color={GRN} size={56}>Your turn!</Chip>
    <Tri x={160} y={720} {...OFF(0.85)} hs={80} ls={64} hyp={[['?', -60]]} a={[['16', -60]]} b={[['?', -60]]} />
    <div style={{ position: 'absolute', left: 640, top: 130, width: 640, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 36px', fontSize: 52, fontWeight: 700, lineHeight: 1.35, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      How many whole-number right triangles have one of the two shorter sides equal to <b style={{ color: VIO }}>16</b>?
    </div>
    <Countdown scene={scene} seconds={5} x={1600} y={640} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const t = (i: number, p: string, n = 0, o = 0) => wd(scene, i, p, n, o);
  const end = lineEnd(scene, 3);
  const three = t(3, 'three');
  const rows = [t(1, 'two'), t(1, 'four'), t(1, 'eight and')];
  const res = ['16, 63, 65', '16, 30, 34', '12, 16, 20'];
  return (
    <>
      <TLFig a="16" />
      <EqSplit x={560} y={140} size={56} parts={[[T`16^2`, t(0, 'sixteen')], [T`= 256`, t(0, 'fifty six')], [T`= 2 \times 2 \times \cdots \times 2`, t(0, 'twos')]]} />
      <Label x={560} y={235} start={t(0, 'doubling')} size={52} weight={800} center={false}>factors: 1, 2, 4, 8, 16, …</Label>
      {['2 \\times 128', '4 \\times 64', '8 \\times 32'].map((p, i) => (
        <div key={i}>
          <EqSplit x={560} y={330 + i * 90} size={56} parts={[[p, rows[i]]]} />
          <Label x={960} y={334 + i * 90} start={three + 6 + i * 10} size={48} color={GRN} weight={900} center={false}>{res[i]}</Label>
        </div>
      ))}
      <EqSplit x={560} y={600} size={56} color={MET} parts={[[T`1 \times 256`, t(2, 'one')]]} />
      <Label x={960} y={604} start={t(2, 'even')} size={48} color={RED} weight={900} center={false}>odd + even ✗</Label>
      <EqSplit x={560} y={690} size={56} color={MET} parts={[[T`16 \times 16`, t(2, 'sixteen')]]} />
      <Label x={960} y={694} start={t(2, 'zero')} size={48} color={RED} weight={900} center={false}>b = 0 ✗</Label>
      <Badge x={1600} y={430} value="3" start={three} />
      <Label x={1600} y={580} start={three} size={64} color={OK} weight={900}>triangles</Label>
      <Confetti x={1600} y={430} start={end} seed={11} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const t = (i: number, p: string, n = 0, o = 0) => wd(scene, i, p, n, o);
  const S1 = at(scene, 1);
  return (
    <>
      <Card x={320} y={190} w={1280} h={470} start={0} color={VIO} />
      <Label x={960} y={235} start={t(0, 'split')} size={64} weight={900}>Split the square</Label>
      <EqSplit x={560} y={340} size={72} parts={[[T`k^2 = (c - b) \times (c + b)`, t(0, 'minus')]]} />
      <Label x={960} y={470} start={t(0, 'short')} size={52} weight={800}>k = the given short side</Label>
      <Label x={960} y={565} start={t(0, 'both')} size={56} color={VIO} weight={900}>both even, or both odd</Label>
      <SignOff start={S1 + Math.round(scene.lines[1].frames * 0.1)} text="Happy hunting!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-setup': Setup,
  'sol1-even': Even,
  'sol1-list': List,
  'sol1-build': Build,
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

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the off-scale right triangle, 12 on the short side, "?" elsewhere. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Build On', <span key="u" style={{ color: RED }}>12?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 560 }}>
      <Tri x={120} y={470} w={400} h={380} hs={120} ls={110} hyp={[['?', -60]]} a={[['12', -60]]} b={[['?', -60]]} />
    </div>
  </ThumbFrame>
);

export type { Scene };
