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

export const SLUG = '2026-12-28-right-triangles-hypotenuse-325';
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
const VT = 'rgba(123, 97, 255, 0.14)';

// ---------- word timing (words.json: frame of each spoken word relative to its line's start) ----------
type Words = Record<string, [string, number][]>;
const toks = (s: string) => s.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
const WS = (s: Scene, i: number): [string, number][] => {
  const raw = (WORDS as unknown as Words)[`${s.id}:${i}`];
  const out: [string, number][] = [];
  for (const [w, fr] of raw) for (const t of toks(w)) out.push([t, fr]);
  return out;
};
/** Scene-relative frame of a spoken phrase (hyphens split) in line i; nth = which occurrence, off = frame offset. */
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

const W = (t: string) => <span style={{ fontSize: 52 }}>{t}</span>;
const vio = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number; carry?: boolean }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF, carry,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; carry?: boolean; strike?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 48, center = false, soft = false, carry, strike, children,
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

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; carry?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = true, w, carry, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string; fill?: string; dashed?: boolean; op?: number }> = ({ x, y, w, h, start, end = INF, color = RED, fill = '#fff', dashed, op = 1 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: fill, border: `6px ${dashed ? 'dashed' : 'solid'} ${color}`, borderRadius: 30, boxShadow: dashed ? 'none' : '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) * op }} />;
};

/** A group that fades out at `to`. */
const Win: React.FC<{ to?: number; children: React.ReactNode }> = ({ to = INF, children }) => {
  const f = useCurrentFrame();
  if (f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, to - 8, 8) }}>{children}</div>;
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

// ---------- the right triangle ----------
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
/** Right angle at (x, y); horizontal leg b runs right by w, vertical leg a runs up by h. Labels: a left, b below, hypotenuse outside. */
const Tri: React.FC<{
  x: number; y: number; w: number; h: number; hyp?: Seg[]; a?: Seg[]; b?: Seg[]; hs?: number; ls?: number;
  glowAt?: number; boxAt?: number; hlB?: number; swapAt?: number; hypWord?: number; op?: number; fill?: string;
}> = ({ x, y, w, h, hyp = [], a = [], b = [], hs = 64, ls = 56, glowAt, boxAt, hlB, swapAt, hypWord, op = 1, fill = 'rgba(12,194,129,0.07)' }) => {
  const f = useCurrentFrame();
  const len = Math.hypot(w, h);
  const nx = h / len, ny = -w / len; // outward normal of the hypotenuse (up-right)
  const mx = x + w / 2, my = y - h / 2;
  const glow = glowAt !== undefined && f >= glowAt ? Math.min(1, (f - glowAt) / 8) * (0.65 + 0.35 * Math.sin((f - glowAt) / 5)) : 0;
  const bs = Math.max(22, Math.min(40, Math.min(w, h) * 0.2));
  const flash = boxAt !== undefined && f >= boxAt && f < boxAt + 30;
  const sp = swapAt !== undefined ? ease(f, swapAt, 20) : 0;
  const aLen = Math.max(1, ...a.map((q) => q[0].length));
  const A0 = [x - 14 - ls * 0.28 * aLen, y - h / 2], B0 = [x + w / 2, y + 14 + ls * 0.7];
  const aPos = [A0[0] + (B0[0] - A0[0]) * sp, A0[1] + (B0[1] - A0[1]) * sp];
  const bPos = [B0[0] + (A0[0] - B0[0]) * sp, B0[1] + (A0[1] - B0[1]) * sp];
  const hb = hlB !== undefined && f >= hlB ? Math.min(1, (f - hlB) / 8) : 0;
  const ang = (Math.atan2(h, w) * 180) / Math.PI;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: op }}>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        <polygon points={`${x},${y} ${x + w},${y} ${x},${y - h}`} fill={fill} />
        <line x1={x} y1={y} x2={x} y2={y - h} stroke={GRN} strokeWidth={10} strokeLinecap="round" />
        <line x1={x} y1={y} x2={x + w} y2={y} stroke={hb ? AMB : GRN} strokeWidth={10 + 8 * hb} strokeLinecap="round" />
        <line x1={x} y1={y - h} x2={x + w} y2={y} stroke={VIO} strokeWidth={10 + 8 * glow} strokeLinecap="round" style={{ filter: glow ? `drop-shadow(0 0 ${16 * glow}px ${VIO})` : undefined }} />
        <polyline points={`${x + bs},${y} ${x + bs},${y - bs} ${x},${y - bs}`} fill="none" stroke={flash ? AMB : MET} strokeWidth={flash ? 9 : 5} />
      </svg>
      <Lab cx={mx + nx * (hs * 0.95)} cy={my + ny * (hs * 0.95)} segs={hyp} size={hs} color={VIO} />
      <Lab cx={aPos[0]} cy={aPos[1]} segs={a} size={ls} color={GRN} />
      <Lab cx={bPos[0]} cy={bPos[1]} segs={b} size={ls} color={GRN} />
      {hypWord !== undefined && f >= hypWord && (
        <div style={{ position: 'absolute', left: mx - nx * 52, top: my - ny * 52, transform: `translate(-50%, -50%) rotate(${ang}deg)`, fontSize: 48, fontWeight: 900, color: VIO, whiteSpace: 'nowrap', opacity: ease(f, hypWord, 10) }}>hypotenuse</div>
      )}
    </div>
  );
};const OFF_W = 580, OFF_H = 290; // off-scale on purpose: 2 : 1 matches none of the real triangles
/** The small off-scale figure parked top-left in every solution scene. */
const TLFig: React.FC<{ hlB?: number; hyp?: string; a?: string; b?: string; glow?: number }> = ({ hlB, hyp = '325', a = 'a', b = 'b', glow }) => (
  <Tri x={130} y={320} w={OFF_W * 0.5} h={OFF_H * 0.5} hyp={[[hyp, -60]]} a={[[a, -60]]} b={[[b, -60]]} hs={56} ls={48} hlB={hlB} glowAt={glow} />
);

const mkT = (scene: Scene) => (i: number, p: string, n = 0, o = 0) => wd(scene, i, p, n, o);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const OFFHYP = (k: number) => ({ w: OFF_W * k, h: OFF_H * k });
const BAD = (s: string) => <span style={{ color: RED }}>{s}</span>;
const GOOD = (s: string) => <span style={{ color: OK, fontSize: 64 }}>{s}</span>;

// ---------- question card + choices ----------
const QCard: React.FC<{ x: number; y: number; w: number; h: number; sz: number; m1?: number; m2?: number; m3?: number }> = ({ x, y, w, h, sz, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  const mk = (on: number, c: React.ReactNode) => (on >= INF ? <span>{c}</span> : <Mark on={on}>{c}</Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '10px 40px', display: 'flex', alignItems: 'center', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 600, lineHeight: 1.36, ...fadeUp(f, 0, 8) }}>
      <div>
        How many right triangles with {mk(m1, 'integer side lengths')} have {mk(m2, 'hypotenuse 325')}? {mk(m3, 'Count congruent triangles only once.')}
      </div>
    </div>
  );
};
const CHOICES = ['3', '4', '5', '6', '7'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; gap?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, gap = 16 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap, whiteSpace: 'nowrap', ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 4 && f >= greenAt;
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

// ---------- the parked-card band along the bottom: five columns, shared factor 65 | 25 | 13 | 5 | 1 ----------
const COLX = (c: number) => 45 + 365 * c;
const HEADY = 600;
const ROWY = [688, 760];
type BCard = { col: number; row: number; text: string; start: number; glow?: number };
const K = {
  s65: [0, 0, '195, 260, 325'], s25: [1, 0, '125, 300, 325'], s13: [2, 0, '91, 312, 325'],
  s5a: [3, 0, '80, 315, 325'], s5b: [3, 1, '165, 280, 325'], n1a: [4, 0, '36, 323, 325'], n1b: [4, 1, '204, 253, 325'],
} as const;
const cd = (k: keyof typeof K, start: number, glow?: number): BCard => ({ col: K[k][0], row: K[k][1], text: K[k][2], start, glow });
const COLS = ['65', '25', '13', '5', '1'];
const ALLH: [string, number][] = COLS.map((c) => [c, 0]);
const Band: React.FC<{ heads: [string, number][]; active?: number; cards?: BCard[] }> = ({ heads, active = -1, cards = [] }) => {
  const f = useCurrentFrame();
  return (
    <>
      {heads.map(([t, s], i) => (
        <Chip key={i} x={COLX(i)} y={HEADY} start={s} color={VIO} soft={active !== i} size={48}>{`g = ${t}`}</Chip>
      ))}
      {cards.map((c, i) => {
        if (f < c.start) return null;
        const g = c.glow !== undefined && f >= c.glow ? Math.min(1, (f - c.glow) / 8) : 0;
        const p = pop(f, c.start);
        return (
          <div key={i} style={{ position: 'absolute', left: COLX(c.col), top: ROWY[c.row], width: 345, height: 66, boxSizing: 'border-box', background: g ? 'rgba(245,159,10,0.18)' : '#fff', border: `5px solid ${g ? AMB : VIO}`, borderRadius: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 800, whiteSpace: 'nowrap', transform: `scale(${Math.min(1.1, p) * (1 + 0.03 * g)})`, boxShadow: g ? `0 0 ${24 * g}px ${AMB}` : '0 4px 14px rgba(30,40,80,0.10)', opacity: ease(f, c.start, 6) }}>
            {c.text}
          </div>
        );
      })}
    </>
  );
};

/** The recipe, parked small top-right from sol1-thirteen on. */
const RecipeCorner: React.FC = () => (
  <>
    <Card x={1260} y={100} w={620} h={330} start={0} color={VIO} />
    <Label x={1285} y={112} start={0} center={false} size={48} weight={800}>no shared factor</Label>
    <Label x={1285} y={172} start={0} center={false} size={48} weight={800}>m &gt; k, one odd, one even</Label>
    <EqSplit x={1285} y={236} size={56} parts={[[T`\text{legs: } m^2 - k^2,\ 2mk`, 0]]} />
    <EqSplit x={1285} y={316} size={56} parts={[[T`\text{hyp: } m^2 + k^2`, 0]]} />
  </>
);

/** A table cell: k above, 325-ish leftover below; `vStart` = when the value shows. */
const Cell: React.FC<{ x: number; y: number; w: number; k: number; v: number; start: number; vStart?: number; okAt?: number; greyAt?: number; end?: number }> = ({ x, y, w, k, v, start, vStart, okAt = INF, greyAt = INF, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const ok = f >= okAt, grey = f >= greyAt && !ok;
  const vs = vStart ?? start;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: 118, boxSizing: 'border-box', borderRadius: 18, textAlign: 'center', whiteSpace: 'nowrap', lineHeight: 1.03, paddingTop: 3,
      background: ok ? OK : '#fff', color: ok ? '#fff' : grey ? '#b4bac8' : C.ink, border: `4px solid ${ok ? OK : '#cfd4e2'}`, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), transform: `scale(${ok ? Math.min(1.08, pop(f, okAt)) : 1})` }}>
      <div style={{ fontSize: 48, fontWeight: 800 }}>{`k=${k}`}</div>
      <div style={{ fontSize: 52, fontWeight: 900, opacity: ease(f, vs, 6) }}>{f >= vs ? v : ''}</div>
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = mkT(scene);
  const t325 = t(0, 'three hundred twenty five');
  const tq = t(0, 'whole');
  return (
    <Tri x={590} y={700} {...OFFHYP(1.3)} hs={110} ls={96} op={ease(f, 0, 16)} boxAt={t(0, 'right')} glowAt={t325}
      hyp={[['325', t325]]} a={[['?', tq]]} b={[['?', tq + 8]]} />
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = mkT(scene);
  const k = ease(f, 0, 26);
  const kk = lerp(1.3, 0.75, k);
  const pulses = [t(3, 'three'), t(3, 'four'), t(3, 'five'), t(3, 'six'), t(3, 'seven')];
  return (
    <>
      <Tri x={lerp(590, 267, k)} y={lerp(700, 640, k)} {...OFFHYP(kk)} hs={lerp(110, 64, k)} ls={lerp(96, 56, k)} hyp={[['325', -60]]} a={[['?', -60]]} b={[['?', -60]]} />
      <QCard x={900} y={120} w={960} h={390} sz={48} m1={t(1, 'whole')} m2={t(2, 'hypotenuse')} m3={t(3, 'congruent')} />
      <ChoiceRow x={960} y={545} size={52} pulses={pulses} start={4} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = mkT(scene);
  const k = ease(f, 0, 20);
  const kk = lerp(0.75, 1.0, k);
  return (
    <>
      <div style={{ position: 'absolute', left: 140, top: 128, width: 1640, boxSizing: 'border-box', background: C.card, borderRadius: 24, padding: '8px 36px', fontSize: 48, fontWeight: 700, textAlign: 'center', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, 0, 8) }}>
        Whole-number right triangles, hypotenuse 325: how many?
      </div>
      <Tri x={lerp(267, 300, k)} y={lerp(640, 740, k)} {...OFFHYP(kk)} hs={64} ls={56} glowAt={t(0, 'hypotenuse')} hypWord={t(0, 'hypotenuse')} boxAt={t(0, 'right', 0, 2)}
        hyp={[['325', -60]]} a={[['?', -60], ['a', t(1, 'a')]]} b={[['?', -60], ['b', t(1, 'b')]]} />
      <EqSplit x={1010} y={300} size={96} parts={[[T`a^2`, t(1, 'a', 1)], [T`+\, b^2`, t(1, 'plus')], [T`=`, t(1, 'equal')], [T`325^2`, t(1, 'three hundred twenty five')]]} lastColor={VIO} />
      <ChoiceRow x={1010} y={520} size={52} />
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={128} w={1240} h={300} sz={48} />
    <ChoiceRow x={60} y={455} size={52} />
    <Tri x={170} y={760} {...OFFHYP(0.5)} hs={56} ls={48} hyp={[['325', -60]]} a={[['a', -60]]} b={[['b', -60]]} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: shared factor ----------
const Share: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = mkT(scene);
  const L5 = at(scene, 5);
  const tooBig = t(4, 'too big');
  const chips: [string, string, number][] = [['1', 'one', 540], ['5', 'five', 650], ['13', 'thirteen', 760], ['25', 'twenty five', 900], ['65', 'sixty five', 1040]];
  const drop = t(5, 'one');
  const dp = ease(f, drop, 30);
  return (
    <>
      <TLFig />
      <Label x={1190} y={125} start={t(0, 'sort')} size={58} weight={900} carry>Biggest factor both legs share</Label>
      <EqSplit x={560} y={215} size={64} parts={[[T`a = ${vio('g')} \times \cdots`, t(1, 'multiples')]]} />
      <EqSplit x={560} y={325} size={64} parts={[[T`b = ${vio('g')} \times \cdots`, t(1, 'of', 0, 4)]]} />
      <Label x={1010} y={262} start={t(1, 'three hundred twenty five')} size={80} color={MET} carry>→</Label>
      <EqSplit x={1130} y={262} size={64} parts={[[T`325 = ${vio('g')} \times \cdots`, t(1, 'three hundred twenty five')]]} />
      <EqSplit x={560} y={432} size={76} parts={[[T`325 =`, t(2, 'three')], [T`5`, t(2, 'five', 1)], [T`\times\, 5`, t(2, 'five', 2)], [T`\times\, 13`, t(2, 'thirteen')]]} lastColor={VIO} />
      {chips.map(([c, w, x]) => (
        <Chip key={c} x={x} y={565} start={t(3, w)} end={L5} color={VIO} soft size={48}>{c}</Chip>
      ))}
      <Chip x={1180} y={565} start={t(3, 'three hundred')} end={tooBig} color={VIO} soft size={48}>325</Chip>
      <Chip x={1180} y={565} start={tooBig} end={L5} color={RED} soft size={48} strike={tooBig + 6}>325</Chip>
      <Label x={1330} y={462} start={t(4, 'each')} end={L5} size={52} color={RED} center={false} carry>legs ≥ 325: too big</Label>
      <Tri x={COLX(3) + 85} y={lerp(410, 578, dp)} w={90} h={45} hs={30} ls={30} hyp={[]} a={[]} b={[]} op={ease(f, drop, 8)} />
      <Band heads={COLS.map((c, i): [string, number] => [c, t(5, 'each') + i * 6])} />
    </>
  );
};

/** A try-chip: appears neutral when its number is said, then ✗ / ✓ when the verdict is said. */
const TChip: React.FC<{ x: number; y: number; label: string; start: number; failAt?: number; okAt?: number; size?: number; box?: number }> = ({ x, y, label, start, failAt = INF, okAt = INF, size = 56, box }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = pop(f, start);
  const ok = f >= okAt, fail = f >= failAt && !ok;
  const q = ok ? pop(f, okAt) : 1;
  return (
    <div style={{ position: 'absolute', left: x, top: y, minWidth: box, height: box, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, whiteSpace: 'nowrap', padding: box ? 0 : '4px 24px', borderRadius: box ? 16 : 999, fontSize: size, fontWeight: 900,
      background: ok ? OK : fail ? '#fde8e8' : '#fff', color: ok ? '#fff' : fail ? RED : C.ink, border: `4px solid ${ok ? OK : fail ? RED : '#cfd4e2'}`, transform: `scale(${Math.min(1.12, p) * Math.min(1.1, q)})`, opacity: fail ? 0.9 : 1 }}>
      {box ? <span style={{ textDecoration: fail ? 'line-through' : 'none' }}>{label}</span> : label}{ok ? (box ? '' : ' ✓') : fail && !box ? ' ✗' : ''}
    </div>
  );
};
/** hp over time: big → small (shrink at s1) → big (grow at s2). */
const hpAt = (f: number, s1: number, s2: number, big: number, small: number) => big - (big - small) * ease(f, s1, 45) + (big - small) * ease(f, s2, 45);
const BIG = 380;

const SixtyFive: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = mkT(scene);
  const s1 = t(0, 'divide'), s2 = t(2, 'times');
  const hp = hpAt(f, s1, s2, BIG, 170);
  return (
    <>
      <TLFig />
      <Tri x={640} y={503} w={hp * 0.8} h={hp * 0.6} hs={64} ls={56}
        hyp={[['325', -60], ['', s1 - 4], ['5', t(0, 'five', 2)], ['325', t(2, 'sixty five')]]}
        a={[['3', t(1, 'three', 2)], ['', s2], ['195', t(2, 'one hundred ninety five')]]} b={[['4', t(1, 'four')], ['', s2], ['260', t(2, 'two hundred sixty')]]} />
      <EqSplit x={1160} y={150} size={64} parts={[[T`325\,\div`, s1], [T`65`, t(0, 'sixty five', 1)], [T`=`, t(0, 'is')], [T`5`, t(0, 'five', 2)]]} />
      <TChip x={1160} y={290} label="1" start={t(1, 'one')} failAt={t(1, 'only')} />
      <TChip x={1330} y={290} label="2" start={t(1, 'two')} failAt={t(1, 'only', 0, 6)} />
      <TChip x={1500} y={290} label="3" start={t(1, 'three')} okAt={t(1, 'works')} />
      <EqSplit x={1160} y={420} size={64} parts={[[T`3 \times 65 =`, t(2, 'sixty five')], [T`195`, t(2, 'one hundred ninety five')]]} lastColor={VIO} />
      <EqSplit x={1160} y={510} size={64} parts={[[T`4 \times 65 =`, t(2, 'ninety five', 0, 24)], [T`260`, t(2, 'two hundred sixty')]]} lastColor={VIO} />
      <Band heads={ALLH} active={0} cards={[cd('s65', t(2, 'first'))]} />
    </>
  );
};

const TwentyFive: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = mkT(scene);
  const s1 = t(0, 'divide'), s2 = t(2, 'times');
  const hp = hpAt(f, s1, s2 + 4, BIG, 170);
  const one = t(1, 'one'), nine = t(1, 'nine'), only = t(1, 'only'), works = t(1, 'works');
  return (
    <>
      <TLFig />
      <Tri x={640} y={503} w={hp * (12 / 13)} h={hp * (5 / 13)} hs={64} ls={56}
        hyp={[['325', -60], ['', s1 - 4], ['13', t(0, 'thirteen')], ['', s2], ['325', t(2, 'times', 0, 30)]]}
        a={[['5', t(1, 'five', 1)], ['', s2], ['125', t(2, 'one hundred twenty five')]]} b={[['12', t(1, 'twelve')], ['', s2], ['300', t(2, 'three hundred')]]} />
      <EqSplit x={1160} y={150} size={64} parts={[[T`325\,\div`, s1], [T`25`, t(0, 'twenty five', 1)], [T`=`, t(0, 'is')], [T`13`, t(0, 'thirteen')]]} />
      {Array.from({ length: 9 }, (_, i) => (
        <TChip key={i} x={990 + i * 92} y={290} label={String(i + 1)} start={Math.round(lerp(one, nine, i / 8))} box={84} size={48}
          failAt={i === 4 ? INF : Math.round(only + (i < 4 ? i : i - 1) * 2)} okAt={i === 4 ? works : INF} />
      ))}
      <EqSplit x={1160} y={420} size={64} parts={[[T`5 \times 25 =`, t(2, 'twenty five')], [T`125`, t(2, 'one hundred twenty five')]]} lastColor={VIO} />
      <EqSplit x={1160} y={510} size={64} parts={[[T`12 \times 25 =`, t(2, 'one hundred twenty five', 0, 24)], [T`300`, t(2, 'three hundred')]]} lastColor={VIO} />
      <Band heads={ALLH} active={1} cards={[cd('s65', 0), cd('s25', t(2, 'second'))]} />
    </>
  );
};

const Recipe: SceneComponent = ({ scene }) => {
  const t = mkT(scene);
  return (
    <>
      <TLFig />
      <Card x={460} y={126} w={1040} h={466} start={t(0, 'recipe')} color={VIO} />
      <Label x={500} y={138} start={t(0, 'recipe')} size={56} color={VIO} weight={900} center={false} carry>Recipe: legs share no factor</Label>
      <EqSplit x={500} y={212} size={56} parts={[[T`m > k`, t(1, 'bigger')]]} />
      <Label x={500} y={284} start={t(1, 'no')} size={52} weight={800} center={false} carry>no shared factor</Label>
      <Label x={500} y={346} start={t(1, 'one')} size={52} weight={800} center={false} carry>one odd, one even</Label>
      <EqSplit x={500} y={422} size={56} parts={[[W('legs:'), t(2, 'legs')], [T`m^2`, t(2, 'm')], [T`-\, k^2`, t(2, 'minus')], [W('and'), t(2, 'and')], [T`2`, t(2, 'two')], [T`\times\, m`, t(2, 'times')], [T`\times\, k`, t(2, 'times', 1)]]} />
      <EqSplit x={500} y={500} size={56} parts={[[W('hypotenuse:'), t(2, 'hypotenuse')], [T`m^2`, t(2, 'm', 2)], [T`+\, k^2`, t(2, 'plus')]]} />
      <Band heads={ALLH} cards={[cd('s65', 0), cd('s25', 0)]} />
    </>
  );
};

const Thirteen: SceneComponent = ({ scene }) => {
  const t = mkT(scene);
  const L1 = at(scene, 1);
  return (
    <>
      <TLFig />
      <RecipeCorner />
      <EqSplit x={440} y={122} size={56} end={L1} parts={[[T`325\,\div`, t(0, 'divide')], [T`13`, t(0, 'thirteen', 1)], [T`=`, t(0, 'is')], [T`25`, t(0, 'twenty five')]]} />
      <EqSplit x={440} y={122} size={56} parts={[[T`m^2 + k^2 = 25`, L1]]} color={VIO} />
      <EqSplit x={440} y={195} size={56} parts={[[T`k = 1:\ \ 25 - 1 = 24`, L1], [BAD('✗'), L1 + 12]]} />
      <EqSplit x={440} y={255} size={56} parts={[[T`k = 2:\ \ 25 - 4 = 21`, L1 + 6], [BAD('✗'), L1 + 18]]} />
      <EqSplit x={440} y={315} size={56} parts={[[T`k = 3:\ \ 25 - 9 = 16`, L1 + 12], [GOOD('✓'), t(1, 'works')]]} />
      <EqSplit x={440} y={388} size={56} parts={[[T`16 + 9 = 25`, t(1, 'plus')]]} lastColor={VIO} />
      <EqSplit x={870} y={388} size={56} parts={[[T`m = 4,`, t(1, 'four')], [T`k = 3`, t(1, 'three')]]} />
      <EqSplit x={440} y={455} size={56} parts={[[T`16 - 9 = 7,`, t(1, 'seven')], [T`\quad 2 \times 4 \times 3 = 24`, t(1, 'twenty four')]]} />
      <Label x={440} y={528} start={t(1, 'works')} size={48} color={MET} center={false} carry>k &lt; m, so the list stops</Label>
      <EqSplit x={1330} y={450} size={64} parts={[[T`7 \times 13 =`, t(2, 'thirteen')], [T`91`, t(2, 'ninety one')]]} lastColor={VIO} />
      <EqSplit x={1330} y={520} size={64} parts={[[T`24 \times 13 =`, t(2, 'ninety one', 0, 24)], [T`312`, t(2, 'three hundred twelve')]]} lastColor={VIO} />
      <Band heads={ALLH} active={2} cards={[cd('s65', 0), cd('s25', 0), cd('s13', t(2, 'third'))]} />
    </>
  );
};

const Five: SceneComponent = ({ scene }) => {
  const t = mkT(scene);
  const ks = [0, 1, 2, 3, 4].map((i) => Math.round(lerp(t(1, 'one'), t(1, 'five', 1), i / 4)));
  const vs = [t(2, 'sixty four'), t(2, 'sixty one'), t(2, 'fifty six'), t(2, 'forty nine'), t(2, 'forty', 1)];
  const V = [64, 61, 56, 49, 40];
  const only = t(2, 'only');
  return (
    <>
      <TLFig />
      <RecipeCorner />
      <EqSplit x={440} y={122} size={56} parts={[[T`325\,\div`, t(0, 'divide')], [T`5`, t(0, 'five', 1)], [T`=`, t(0, 'is')], [T`65`, t(0, 'sixty five')]]} />
      <EqSplit x={860} y={122} size={56} parts={[[T`m^2`, t(1, 'squared')], [T`+\, k^2`, t(1, 'plus')], [T`= 65`, t(1, 'sixty five')]]} lastColor={VIO} />
      <EqSplit x={440} y={200} size={56} parts={[[T`65 - k^2`, t(1, 'take')]]} />
      <Label x={760} y={207} start={t(1, 'take')} size={48} color={MET} center={false} carry>k &lt; m stops the list</Label>
      {V.map((v, i) => (
        <Cell key={i} x={440 + i * 155} y={280} w={145} k={i + 1} v={v} start={ks[i]} vStart={vs[i]} greyAt={only} okAt={v === 64 || v === 49 ? only : INF} />
      ))}
      <EqSplit x={440} y={418} size={56} parts={[[T`m = 8,\ k = 1`, t(3, 'eight')], [T`\rightarrow 63,`, t(3, 'sixty three')], [T`16`, t(3, 'sixteen')]]} />
      <EqSplit x={440} y={500} size={56} parts={[[T`m = 7,\ k = 4`, t(3, 'seven')], [T`\rightarrow 33,`, t(3, 'thirty three')], [T`56`, t(3, 'fifty six')]]} />
      <Band heads={ALLH} active={3} cards={[cd('s65', 0), cd('s25', 0), cd('s13', 0), cd('s5a', t(4, 'eighty') + 6), cd('s5b', t(4, 'two hundred eighty') + 6)]} />
    </>
  );
};

const One: SceneComponent = ({ scene }) => {
  const t = mkT(scene);
  const L4 = at(scene, 4);
  const V = Array.from({ length: 12 }, (_, i) => 325 - (i + 1) * (i + 1));
  const sq = [1, 6, 10];
  const stT = [t(2, 'three hundred twenty four'), t(2, 'two hundred eighty nine'), t(2, 'two hundred twenty five')];
  const only = t(2, 'only');
  const c1 = t(3, 'that'), crossAt = t(3, 'shares');
  return (
    <>
      <TLFig />
      <RecipeCorner />
      <EqSplit x={440} y={122} size={60} parts={[[T`m^2`, t(0, 'squared')], [T`+\, k^2`, t(0, 'plus')], [T`= 325`, t(0, 'three hundred')]]} lastColor={VIO} />
      <EqSplit x={440} y={200} size={56} end={L4} parts={[[T`325 - k^2`, t(1, 'take')]]} />
      <Label x={760} y={207} start={t(1, 'take')} end={L4} size={48} color={MET} center={false} carry>k &lt; m stops the list</Label>
      {V.map((v, i) => (
        <Cell key={i} x={440 + (i % 6) * 135} y={272 + Math.floor(i / 6) * 126} w={130} k={i + 1} v={v} end={L4}
          start={Math.round(lerp(t(1, 'one'), t(1, 'twelve'), i / 11))} greyAt={only} okAt={sq.includes(i + 1) ? stT[sq.indexOf(i + 1)] : INF} />
      ))}
      <Label x={440} y={527} start={t(3, 'eighteen')} end={L4} size={52} weight={800} center={false} carry>m and k:</Label>
      <EqSplit x={670} y={524} size={56} end={L4} parts={[[T`18, 1`, t(3, 'eighteen')]]} />
      <EqSplit x={860} y={524} size={56} end={L4} parts={[[T`17, 6`, t(3, 'seventeen')]]} />
      <EqSplit x={1050} y={524} size={56} end={crossAt} parts={[[T`15, 10`, t(3, 'fifteen')]]} />
      <EqSplit x={1050} y={524} size={56} end={L4} color={RED} parts={[[T`15, 10`, crossAt]]} />
      <Cut x={1040} y={560} w={185} start={crossAt + 6} end={L4} />
      <EqSplit x={1285} y={442} size={56} end={L4} parts={[[T`15 = 5 \times 3`, c1]]} />
      <EqSplit x={1285} y={515} size={56} end={L4} parts={[[T`10 = 5 \times 2`, c1 + 14]]} />
      <Label x={1640} y={482} start={crossAt} end={L4} size={52} color={RED} center={false} carry>share a 5</Label>
      <EqSplit x={440} y={205} size={56} parts={[[T`324 - 1 =`, t(4, 'eighteen')], [T`323`, t(4, 'three hundred twenty three')]]} lastColor={VIO} />
      <EqSplit x={440} y={275} size={56} parts={[[T`2 \times 18 \times 1 =`, t(4, 'three hundred twenty three', 0, 20)], [T`36`, t(4, 'thirty six')]]} lastColor={VIO} />
      <EqSplit x={440} y={375} size={56} parts={[[T`289 - 36 =`, t(4, 'seventeen')], [T`253`, t(4, 'two hundred fifty three')]]} lastColor={VIO} />
      <EqSplit x={440} y={445} size={56} parts={[[T`2 \times 17 \times 6 =`, t(4, 'two hundred fifty three', 0, 24)], [T`204`, t(4, 'two hundred four')]]} lastColor={VIO} />
      <Band heads={ALLH} active={4} cards={[cd('s65', 0), cd('s25', 0), cd('s13', 0), cd('s5a', 0), cd('s5b', 0), cd('n1a', t(4, 'thirty six') + 6), cd('n1b', t(4, 'two hundred four') + 6)]} />
    </>
  );
};

const Answer: SceneComponent = ({ scene }) => {
  const t = mkT(scene);
  const end = lineEnd(scene, 1);
  const g1 = t(0, 'scaled'), g2 = t(0, 'two');
  return (
    <>
      <Chip x={765} y={490} center start={g1} color={AMB} soft size={52} carry>5 scaled</Chip>
      <Chip x={1670} y={490} center start={g2} color={VIO} soft size={52} carry>2 brand-new</Chip>
      <EqSplit x={960} y={300} size={96} center end={at(scene, 1)} parts={[[T`5`, t(0, 'five')], [T`+\, 2`, t(0, 'two')], [T`= ?`, t(0, 'makes')]]} />
      <ChoiceRow x={560} y={150} size={66} gap={22} greenAt={t(1, 'choice')} start={0} />
      <Confetti x={1130} y={420} start={end} seed={7} />
      <Badge x={1130} y={420} value="7" start={t(1, 'seven')} />
      <Chime start={end} />
      <Band heads={ALLH} cards={[cd('s65', 0, g1), cd('s25', 0, g1), cd('s13', 0, g1), cd('s5a', 0, g1), cd('s5b', 0, g1), cd('n1a', 0, g2 + 6), cd('n1b', 0, g2 + 6)]} />
    </>
  );
};

// ---------- solution 2: the exponent rule ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = mkT(scene);
  const zero = t(4, 'zero'), flat = t(4, 'flat');
  const col = ease(f, flat, 30);
  const eH = 120 * (1 - col);
  const ex = 1100, ey = 760;
  return (
    <>
      <Label x={960} y={118} start={t(0, 'second')} size={58} weight={900} carry>Count without building</Label>
      <EqSplit x={200} y={200} size={60} parts={[[T`5 = 4\,+`, t(1, 'five')], [T`1`, t(1, 'remainder')]]} lastColor={OK} />
      <EqSplit x={760} y={200} size={60} parts={[[T`13 = 3 \times 4\,+`, t(1, 'thirteen')], [T`1`, t(1, 'remainder', 0, 4)]]} lastColor={OK} />
      <Label x={200} y={285} start={t(1, 'works')} size={48} color={MET} center={false} carry>Known rule: here, every prime factor leaves remainder 1</Label>
      <EqSplit x={200} y={365} size={76} parts={[[T`325 =`, t(2, 'three')], [T`5^2`, t(2, 'five', 1)], [T`\times\, 13^1`, t(2, 'thirteen')]]} />
      <EqSplit x={200} y={475} size={60} parts={[[T`2 \times 2 + 1 =`, t(3, 'double')], [T`5`, t(3, 'five')]]} lastColor={VIO} />
      <EqSplit x={720} y={475} size={60} parts={[[T`2 \times 1 + 1 =`, t(3, 'five', 0, 14)], [T`3`, t(3, 'three')]]} lastColor={VIO} />
      <EqSplit x={1240} y={475} size={60} parts={[[T`5 \times 3 =`, t(3, 'multiply')], [T`15`, t(3, 'fifteen')]]} lastColor={VIO} />
      {/* L4: one triangle flips (two leg orders), then a flat one */}
      <Win to={t(5, 'half')}>
        <Tri x={250} y={760} w={200} h={100} hs={48} ls={48} hyp={[]} a={[['a', t(4, 'twice')]]} b={[['b', t(4, 'twice')]]} swapAt={t(4, 'order')} op={ease(f, t(4, 'twice'), 10)} />
        <Chip x={640} y={690} start={t(4, 'order')} color={GRN} soft size={52}>2 orders</Chip>
        <svg style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, flat - 6, 8) }} width={1920} height={1080}>
          <polygon points={`${ex},${ey} ${ex + 360},${ey} ${ex},${ey - eH}`} fill="rgba(12,194,129,0.08)" />
          <line x1={ex} y1={ey} x2={ex} y2={ey - eH} stroke={GRN} strokeWidth={10} strokeLinecap="round" />
          <line x1={ex} y1={ey} x2={ex + 360} y2={ey} stroke={GRN} strokeWidth={10} strokeLinecap="round" />
          <line x1={ex} y1={ey - eH} x2={ex + 360} y2={ey} stroke={f >= flat ? RED : VIO} strokeWidth={10} strokeLinecap="round" />
        </svg>
        <Label x={ex + 180} y={ey + 22} start={zero} size={52} color={GRN} weight={900} carry>325</Label>
        <Label x={ex - 56} y={ey - 60 + 40 * col} start={zero} size={52} color={GRN} weight={900} center={false} carry>0</Label>
        <Label x={ex + 420} y={ey - 150} start={flat} size={48} color={RED} center={false} carry>flat: leg 0</Label>
      </Win>
      <EqSplit x={200} y={565} size={60} parts={[[T`15 - 1 =`, t(5, 'take')], [T`14`, t(5, 'fourteen')]]} lastColor={VIO} />
      <EqSplit x={200} y={640} size={60} parts={[[T`14 \div 2 =`, t(5, 'half')], [T`7`, t(5, 'seven')]]} lastColor={OK} />
      <Chip x={960} y={745} center start={t(6, 'how')} color={VIO} size={52}>Use it when the question asks how many</Chip>
    </>
  );
};

// ---------- traps ----------
const TX = [70, 520, 970, 1420];
const TCard: React.FC<{ i: number; start: number; end: number; head: string; headAt: number; children: React.ReactNode }> = ({ i, start, end, head, headAt, children }) => {
  const f = useCurrentFrame();
  const dim = 1 - 0.55 * ease(f, end, 12);
  return (
    <>
      <div style={{ position: 'absolute', left: TX[i], top: 130, width: 420, height: 660, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 10) * dim }} />
      <div style={{ opacity: dim }}>
        <Chip x={TX[i] + 30} y={150} start={headAt} color={RED} size={56} carry>{head}</Chip>
        {children}
      </div>
    </>
  );
};
const MiniCard: React.FC<{ x: number; y: number; text: string; start: number; dashed?: boolean; w?: number; color?: string }> = ({ x, y, text, start, dashed, w = 360, color }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const c = color ?? (dashed ? RED : VIO);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: 64, boxSizing: 'border-box', border: `5px ${dashed ? 'dashed' : 'solid'} ${c}`, borderRadius: 20, background: dashed ? 'transparent' : '#fff', color: dashed ? RED : color ?? C.ink, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 800, whiteSpace: 'nowrap', opacity: ease(f, start, 8), transform: `scale(${Math.min(1.08, pop(f, start))})` }}>
      {text}
    </div>
  );
};
const Cut: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED }} />;
};

const Traps: SceneComponent = ({ scene }) => {
  const L = [at(scene, 0), at(scene, 1), at(scene, 2), at(scene, 3)];
  const t = mkT(scene);
  const list = ['324', '321', '316', '309', '300'];
  return (
    <>
      <TCard i={0} start={0} end={L[1]} head="A  3" headAt={t(0, 'three')}>
        <MiniCard x={TX[0] + 30} y={250} text="3, 4, 5" start={t(0, 'five')} />
        <MiniCard x={TX[0] + 30} y={335} text="5, 12, 13" start={t(0, 'thirteen')} />
        <MiniCard x={TX[0] + 30} y={420} text="7, 24, 25" start={t(0, 'twenty five')} />
        <Label x={TX[0] + 210} y={520} start={t(0, 'twenty five')} size={48} color={RED} w={360}>only these three, scaled up</Label>
      </TCard>
      <TCard i={1} start={L[1]} end={L[2]} head="B  4" headAt={t(1, 'four')}>
        {['80, 315', '125, 300', '165, 280', '195, 260'].map((s, i) => (
          <MiniCard key={s} x={TX[1] + 30} y={250 + i * 85} text={s} start={t(1, 'times') + i * 10} />
        ))}
        <Label x={TX[1] + 210} y={600} start={t(1, 'times')} size={48} color={RED} w={360}>only hypotenuse 65, times 5</Label>
      </TCard>
      <TCard i={2} start={L[2]} end={L[3]} head="C  5" headAt={t(2, 'five')}>
        {['195, 260', '125, 300', '91, 312', '80, 315', '165, 280'].map((s, i) => (
          <MiniCard key={s} x={TX[2] + 30} y={250 + i * 75} text={s} start={t(2, 'scale') + i * 8} />
        ))}
        <MiniCard x={TX[2] + 30} y={250 + 5 * 75} text="missed!" dashed start={t(2, 'miss')} />
        <MiniCard x={TX[2] + 30} y={250 + 6 * 75} text="missed!" dashed start={t(2, 'miss', 0, 14)} />
      </TCard>
      <TCard i={3} start={L[3]} end={INF} head="D  6" headAt={t(3, 'six')}>
        {list.map((v, i) => (
          <MiniCard key={v} x={TX[3] + 30} y={250 + i * 70} text={`k=${i + 1}: ${v}`} start={t(3, 'list') + i * 6} color={i === 0 ? OK : undefined} />
        ))}
        <Cut x={TX[3] + 20} y={606} w={380} start={t(3, 'stopped')} />
        <MiniCard x={TX[3] + 30} y={632} text="k=6: 289" dashed start={t(3, 'misses')} />
        <Label x={TX[3] + 210} y={712} start={t(3, 'misses')} size={48} color={RED}>17, 6 missed</Label>
      </TCard>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (p: string, n = 0, o = 0) => wd(scene, 0, p, n, o);
  const n85 = t('eighty five');
  return (
    <>
      <Chip x={60} y={130} start={0} color={GRN} size={56} carry>Your turn!</Chip>
      <Tri x={160} y={735} {...OFFHYP(0.85)} hs={80} ls={64} hyp={[['85', n85]]} a={[['?', t('whole')]]} b={[['?', t('whole', 0, 8)]]} />
      <div style={{ position: 'absolute', left: 900, top: 190, width: 960, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '24px 40px', fontSize: 54, fontWeight: 600, lineHeight: 1.35, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, t('how'), 10) }}>
        How many <Mark on={t('right')}>right triangles with whole-number sides</Mark> have a hypotenuse of <span style={{ opacity: ease(f, n85, 8), fontWeight: 900, color: VIO }}>85</span>?
      </div>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={130} start={0} color={GRN} size={56} carry>Your turn!</Chip>
    <Tri x={160} y={735} {...OFFHYP(0.85)} hs={80} ls={64} hyp={[['85', -60]]} a={[['?', -60]]} b={[['?', -60]]} />
    <div style={{ position: 'absolute', left: 720, top: 130, width: 640, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 36px', fontSize: 52, fontWeight: 700, lineHeight: 1.35, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      How many right triangles with whole-number sides have a hypotenuse of <b style={{ color: VIO }}>85</b>?
    </div>
    <Countdown scene={scene} seconds={5} x={1600} y={640} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = mkT(scene);
  const end = lineEnd(scene, 4);
  const S = (i: number) => at(scene, i);
  const phase = f < S(2) ? 1 : f < S(3) ? 2 : 3;
  const grow = (i: number) => ease(f, t(i, 'grow'), 40);
  const TX0 = 1250, TY0 = 505;
  let tri: React.ReactNode = null;
  if (f < S(1)) tri = null;
  else if (phase === 1) {
    const hp = lerp(130, BIG, grow(1)); // 3-4-5 grows x17
    tri = <Tri x={TX0} y={TY0} w={hp * 0.8} h={hp * 0.6} hs={64} ls={56}
      hyp={[['5', t(1, 'five')], ['', t(1, 'grow')], ['85', t(1, 'grow', 0, 20)]]} a={[['3', t(1, 'three')], ['', t(1, 'grow')], ['51', t(1, 'fifty one')]]} b={[['4', t(1, 'four')], ['', t(1, 'grow')], ['68', t(1, 'sixty eight')]]} />;
  } else if (phase === 2) {
    const hp = lerp(170, BIG, grow(2)); // 8-15-17 grows x5
    tri = <Tri x={TX0} y={TY0} w={hp * (15 / 17)} h={hp * (8 / 17)} hs={64} ls={56}
      hyp={[['17', t(2, 'seventeen')], ['', t(2, 'grow')], ['85', t(2, 'grow', 0, 20)]]} a={[['8', t(2, 'eight')], ['', t(2, 'grow')], ['40', t(2, 'forty')]]} b={[['15', t(2, 'fifteen')], ['', t(2, 'grow')], ['75', t(2, 'seventy five')]]} />;
  } else if (f < t(3, 'seven and six')) {
    tri = <Tri x={TX0} y={TY0} w={BIG * (77 / 85)} h={BIG * (36 / 85)} hs={64} ls={56}
      hyp={[['85', 0]]} a={[['36', t(3, 'thirty six')]]} b={[['77', t(3, 'seventy seven')]]} />;
  } else {
    tri = <Tri x={TX0} y={TY0} w={BIG * (84 / 85)} h={BIG * (13 / 85)} hs={64} ls={56}
      hyp={[['85', 0]]} a={[['13', t(3, 'thirteen')]]} b={[['84', t(3, 'eighty four')]]} />;
  }
  const gl = t(4, 'four');
  return (
    <>
      <TLFig hyp="85" />
      <Win to={S(4)}>{tri}</Win>
      <EqSplit x={460} y={130} size={76} parts={[[T`85 =`, t(0, 'eighty five')], [T`5`, t(0, 'five', 1)], [T`\times\, 17`, t(0, 'seventeen')]]} lastColor={VIO} />
      <EqSplit x={460} y={230} size={64} end={S(2)} parts={[[T`3 \times 17 =`, t(1, 'grow')], [T`51`, t(1, 'fifty one')]]} lastColor={VIO} />
      <EqSplit x={460} y={310} size={64} end={S(2)} parts={[[T`4 \times 17 =`, t(1, 'fifty one', 0, 24)], [T`68`, t(1, 'sixty eight')]]} lastColor={VIO} />
      <EqSplit x={460} y={230} size={64} end={S(3)} parts={[[T`8 \times 5 =`, t(2, 'grow')], [T`40`, t(2, 'forty')]]} lastColor={VIO} />
      <EqSplit x={460} y={310} size={64} end={S(3)} parts={[[T`15 \times 5 =`, t(2, 'forty', 0, 24)], [T`75`, t(2, 'seventy five')]]} lastColor={VIO} />
      <EqSplit x={460} y={230} size={56} end={S(4)} parts={[[T`9^2 + 2^2 = 85`, t(3, 'nine')], [T`\rightarrow 77, 36`, t(3, 'seventy seven')]]} />
      <EqSplit x={460} y={310} size={56} end={S(4)} parts={[[T`7^2 + 6^2 = 85`, t(3, 'seven and six')], [T`\rightarrow 13, 84`, t(3, 'thirteen')]]} />
      <Chip x={COLX(3)} y={HEADY} start={t(0, 'shared')} color={RED} soft size={48} strike={t(0, 'one') } carry>g = 85</Chip>
      <Label x={960} y={490} start={t(4, 'four')} size={80} color={OK} weight={900} carry>triangles</Label>
      <Badge x={960} y={350} value="4" start={t(4, 'four')} />
      <Confetti x={960} y={350} start={end} seed={11} />
      <Chime start={end} />
      <Band heads={[['17', t(0, 'seventeen', 1)], ['5', t(0, 'five', 2)], ['1', t(0, 'one')]]} active={phase === 1 ? 0 : phase === 2 ? 1 : 2}
        cards={[
          { col: 0, row: 0, text: '51, 68, 85', start: t(1, 'sixty eight', 0, 8), glow: gl },
          { col: 1, row: 0, text: '40, 75, 85', start: t(2, 'seventy five', 0, 8), glow: gl },
          { col: 2, row: 0, text: '36, 77, 85', start: t(3, 'thirty six', 0, 6), glow: gl },
          { col: 2, row: 1, text: '13, 84, 85', start: t(3, 'eighty four', 0, 6), glow: gl }]} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = mkT(scene);
  return (
    <>
      <Card x={320} y={190} w={1280} h={470} start={0} color={VIO} />
      <Label x={960} y={245} start={t(0, 'shrink')} size={64} weight={900} carry>Shared factor → small triangle</Label>
      <Tri x={700} y={620} w={120} h={90} hs={48} ls={48} op={ease(f, t(0, 'shrink'), 10)} hyp={[]} a={[]} b={[]} />
      <Tri x={1000} y={620} w={240} h={180} hs={48} ls={48} op={ease(f, t(0, 'shrink'), 10)} hyp={[]} a={[]} b={[]} />
      <Label x={920} y={520} start={t(0, 'shrink', 0, 6)} size={64} color={MET} carry>←</Label>
      <Label x={960} y={330} start={t(0, 'recipe')} size={52} weight={800} color={VIO} carry>Recipe → brand-new ones</Label>
      <SignOff start={at(scene, 1, 0.1)} text="Happy solving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-share': Share,
  'sol1-sixtyfive': SixtyFive,
  'sol1-twentyfive': TwentyFive,
  'sol1-recipe': Recipe,
  'sol1-thirteen': Thirteen,
  'sol1-five': Five,
  'sol1-one': One,
  'sol1-answer': Answer,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the off-scale right triangle, 325 on the hypotenuse, "?" legs. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Whole Sides', <span key="u" style={{ color: RED }}>Only</span>]}>
    <div style={{ position: 'relative', width: 660, height: 560 }}>
      <Tri x={90} y={470} w={480} h={240} hs={120} ls={110} hyp={[['325', -60]]} a={[['?', -60]]} b={[['?', -60]]} />
    </div>
  </ThumbFrame>
);

export type { Scene };
void clamp;
