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

export const SLUG = '2026-12-21-hypotenuse-sixty-five';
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
  console.warn(`phrase "${phrase}" not in line ${i} of ${s.id}`);
  return s.lines[i].from + off;
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const W = (t: string) => <span>{t}</span>;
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
  const A0 = [x - 14 - ls * 0.55, y - h / 2], B0 = [x + w / 2, y + 14 + ls * 0.7];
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
};
const OFF_W = 570, OFF_H = 300; // off-scale on purpose: 1.9 : 1 matches none of the real triangles
/** The small off-scale figure parked top-left in every solution scene. */
const TLFig: React.FC<{ hlB?: number; hyp?: string; a?: string; b?: string; glow?: number }> = ({ hlB, hyp = '65', a = 'a', b = 'b', glow }) => (
  <Tri x={130} y={320} w={OFF_W * 0.5} h={OFF_H * 0.5} hyp={[[hyp, -60]]} a={[[a, -60]]} b={[[b, -60]]} hs={56} ls={48} hlB={hlB} glowAt={glow} />
);

// ---------- question card + choices ----------
const QCard: React.FC<{ x: number; y: number; w: number; h: number; sz: number; m1?: number; m2?: number; m3?: number }> = ({ x, y, w, h, sz, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  const mk = (on: number, c: React.ReactNode) => (on >= INF ? <span>{c}</span> : <Mark on={on}>{c}</Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '10px 40px', display: 'flex', alignItems: 'center', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.36, ...fadeUp(f, 0, 8) }}>
      <div>
        How many different {mk(m1, 'right triangles with whole-number side lengths')} have a {mk(m2, 'longest side of 65')}? {mk(m3, '(Triangles with the same three side lengths count as the same.)')}
      </div>
    </div>
  );
};
const CHOICES = ['1', '2', '3', '4', '5'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; gap?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, gap = 16 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap, whiteSpace: 'nowrap', ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 3 && f >= greenAt;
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

// ---------- the parked-card band along the bottom: columns 13 | 5 | 1 ----------
const HX = [60, 560, 1030];
const CX = [190, 660, 1145, 1495];
const BY = 756;
const Band: React.FC<{ heads: [string, number][]; active?: number; cards?: { slot: number; text: string; start: number; glow?: number }[]; carry?: boolean }> = ({ heads, active = -1, cards = [] }) => {
  const f = useCurrentFrame();
  return (
    <>
      {heads.map(([t, s], i) => (
        <Chip key={i} x={HX[i]} y={BY} start={s} color={VIO} soft={active !== i} size={48} carry>{t}</Chip>
      ))}
      {cards.map((c, i) => {
        if (f < c.start) return null;
        const g = c.glow !== undefined && f >= c.glow ? Math.min(1, (f - c.glow) / 8) : 0;
        const p = pop(f, c.start);
        return (
          <div key={i} style={{ position: 'absolute', left: CX[c.slot], top: BY, width: 335, height: 70, boxSizing: 'border-box', background: g ? 'rgba(245,159,10,0.18)' : '#fff', border: `5px solid ${g ? AMB : VIO}`, borderRadius: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 800, whiteSpace: 'nowrap', transform: `scale(${Math.min(1.1, p) * (1 + 0.06 * g)})`, boxShadow: g ? `0 0 ${24 * g}px ${AMB}` : '0 4px 14px rgba(30,40,80,0.10)', opacity: ease(f, c.start, 6) }}>
            {c.text}
          </div>
        );
      })}
    </>
  );
};
const CARDS_MAIN = ['39, 52, 65', '25, 60, 65', '16, 63, 65', '33, 56, 65'];

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const OFFHYP = (k: number) => ({ w: OFF_W * k, h: OFF_H * k });

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t65 = wd(scene, 0, 'sixty five');
  const tq = wd(scene, 0, 'whole');
  const k = 1.3;
  return (
    <>
      <Tri x={590} y={730} {...OFFHYP(k)} hs={110} ls={96} op={ease(f, 0, 16)} boxAt={wd(scene, 0, 'right')} glowAt={t65}
        hyp={[['65', t65]]} a={[['?', tq]]} b={[['?', tq + 8]]} />
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const kk = lerp(1.3, 0.75, k);
  const pulses = [wd(scene, 3, 'one'), wd(scene, 3, 'two'), wd(scene, 3, 'three', 1), wd(scene, 3, 'four'), wd(scene, 3, 'five')];
  return (
    <>
      <Tri x={lerp(590, 267, k)} y={lerp(730, 640, k)} {...OFFHYP(kk)} hs={lerp(110, 64, k)} ls={lerp(96, 56, k)} hyp={[['65', -60]]} a={[['?', -60]]} b={[['?', -60]]} />
      <QCard x={900} y={120} w={960} h={390} sz={48} m1={wd(scene, 1, 'right')} m2={wd(scene, 2, 'longest')} m3={wd(scene, 3, 'same')} />
      <ChoiceRow x={960} y={545} size={52} pulses={pulses} start={4} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 20);
  const kk = lerp(0.75, 1.0, k);
  const aT = wd(scene, 1, 'a'), bT = wd(scene, 1, 'b');
  const swap = wd(scene, 1, 'sixty five', 0, 10);
  return (
    <>
      <div style={{ position: 'absolute', left: 140, top: 118, width: 1640, boxSizing: 'border-box', background: C.card, borderRadius: 24, padding: '8px 36px', fontSize: 48, fontWeight: 700, textAlign: 'center', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, 0, 8) }}>
        Whole-number right triangles, longest side 65: how many?
      </div>
      <Tri x={lerp(267, 300, k)} y={lerp(640, 740, k)} {...OFFHYP(kk)} hs={64} ls={56} glowAt={wd(scene, 0, 'hypotenuse')} hypWord={wd(scene, 0, 'hypotenuse')} boxAt={wd(scene, 0, 'right', 0, 2)} swapAt={swap}
        hyp={[['65', -60]]} a={[['?', -60], ['a', aT]]} b={[['?', -60], ['b', bT]]} />
      <EqSplit x={1010} y={300} size={96} parts={[[T`a^2`, wd(scene, 1, 'a', 1)], [T`+ b^2`, wd(scene, 1, 'plus')], [T`=`, wd(scene, 1, 'equal')], [T`65^2`, wd(scene, 1, 'sixty five')]]} lastColor={VIO} />
      <Chip x={1010} y={500} start={swap + 20} color={GRN} soft size={52}>a and b swap: same triangle</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={110} w={1240} h={320} sz={48} />
    <ChoiceRow x={60} y={455} size={52} />
    <Tri x={170} y={760} {...OFFHYP(0.5)} hs={56} ls={48} hyp={[['65', -60]]} a={[['a', -60]]} b={[['b', -60]]} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: shared factor ----------
const Share: SceneComponent = ({ scene }) => {
  const t = (i: number, p: string, n = 0, o = 0) => wd(scene, i, p, n, o);
  const hdr = t(0, 'sort');
  const tooBig = t(3, 'too big');
  return (
    <>
      <TLFig />
      <Label x={1190} y={125} start={hdr} size={58} weight={900} carry>Biggest factor the legs share</Label>
      {/* L2 */}
      <EqSplit x={560} y={215} size={64} parts={[[T`a = ${vio('g')} \times \cdots`, t(1, 'multiples')]]} />
      <EqSplit x={560} y={325} size={64} parts={[[T`b = ${vio('g')} \times \cdots`, t(1, 'of', 0, 4)]]} />
      <Label x={1010} y={262} start={t(1, 'sixty five')} size={80} color={MET} carry>→</Label>
      <EqSplit x={1130} y={262} size={64} parts={[[T`65 = ${vio('g')} \times \cdots`, t(1, 'sixty five')]]} />
      {/* L3 */}
      <EqSplit x={560} y={460} size={76} parts={[[T`65 =`, t(2, 'sixty five')], [T`5`, t(2, 'five', 1)], [T`\times 13`, t(2, 'times')]]} lastColor={VIO} />
      {/* L4 */}
      <Chip x={1520} y={BY} start={t(2, 'sixty five', 1)} end={tooBig} color={VIO} soft size={48} carry>65</Chip>
      <Chip x={1520} y={BY} start={tooBig} color={RED} soft size={48} strike={tooBig + 6} carry>65</Chip>
      <Label x={1330} y={650} start={t(3, 'each')} size={52} color={RED} carry>each leg ≥ 65: too big</Label>
      <Band heads={[['13', t(2, 'thirteen', 1)], ['5', t(2, 'five', 2)], ['1', t(2, 'one')]]} />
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
      {box ? <span style={{ textDecoration: fail ? 'line-through' : 'none' }}>{label}</span> : label}{ok ? (box ? '✓' : ' ✓') : fail && !box ? ' ✗' : ''}
    </div>
  );
};

type ShrinkP = { scene: Scene; wr: number; hr: number; cx: number; cy: number; big: number; small: number };
/** hp over time: big → small (shrink at s1) → big (grow at s2). */
const hpAt = (f: number, s1: number, s2: number, big: number, small: number) => big - (big - small) * ease(f, s1, 45) + (big - small) * ease(f, s2, 45);

const Thirteen: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p: string, n = 0, o = 0) => wd(scene, i, p, n, o);
  const s1 = t(0, 'divide'), s2 = t(2, 'up');
  const hp = hpAt(f, s1, s2, 420, 200);
  const w = hp * 0.8, h = hp * 0.6;
  return (
    <>
      <TLFig />
      <Tri x={700} y={590} w={w} h={h} hs={64} ls={56}
        hyp={[['65', -60], ['', s1 - 4], ['5', t(0, 'five')], ['5', t(1, 'five')], ['65', t(2, 'sixty five')]]}
        a={[['3', t(1, 'three', 2)], ['39', t(2, 'thirty nine')]]} b={[['4', t(1, 'four')], ['52', t(2, 'fifty two')]]} />
      {/* L1 */}
      <EqSplit x={1160} y={150} size={64} parts={[[T`65 \div`, s1], [T`13`, t(0, 'thirteen', 1)], [T`=`, t(0, 'is')], [T`5`, t(0, 'five')]]} />
      {/* L2 */}
      <TChip x={1160} y={290} label="1" start={t(1, 'one')} failAt={t(1, 'only')} />
      <TChip x={1330} y={290} label="2" start={t(1, 'two')} failAt={t(1, 'only', 0, 6)} />
      <TChip x={1500} y={290} label="3" start={t(1, 'three')} okAt={t(1, 'works')} />
      {/* L3 */}
      <EqSplit x={1160} y={420} size={64} parts={[[T`3 \times 13 =`, t(2, 'thirteen')], [T`39`, t(2, 'thirty nine')]]} lastColor={VIO} />
      <EqSplit x={1160} y={510} size={64} parts={[[T`4 \times 13 =`, t(2, 'thirty nine', 0, 24)], [T`52`, t(2, 'fifty two')]]} lastColor={VIO} />
      <Band heads={[['13', 0], ['5', 0], ['1', 0]]} active={0} cards={[{ slot: 0, text: CARDS_MAIN[0], start: t(2, 'first') }]} />
    </>
  );
};

const Five: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p: string, n = 0, o = 0) => wd(scene, i, p, n, o);
  const s1 = t(0, 'divide'), s2 = t(2, 'times');
  const hp = hpAt(f, s1, s2 + 4, 420, 200);
  const w = hp * (12 / 13), h = hp * (5 / 13);
  const one = t(1, 'one'), nine = t(1, 'nine'), only = t(1, 'only'), works = t(1, 'works');
  return (
    <>
      <TLFig />
      <Tri x={700} y={590} w={w} h={h} hs={64} ls={56}
        hyp={[['65', -60], ['', s1 - 4], ['13', t(0, 'thirteen')], ['13', t(1, 'thirteen')], ['65', t(2, 'sixty five')]]}
        a={[['5', t(1, 'five', 1)], ['25', t(2, 'twenty five')]]} b={[['12', t(1, 'twelve')], ['60', t(2, 'sixty')]]} />
      <EqSplit x={1160} y={150} size={64} parts={[[T`65 \div`, s1], [T`5`, t(0, 'five', 1)], [T`=`, t(0, 'is')], [T`13`, t(0, 'thirteen')]]} />
      {Array.from({ length: 9 }, (_, i) => (
        <TChip key={i} x={990 + i * 92} y={290} label={String(i + 1)} start={Math.round(lerp(one, nine, i / 8))} box={84} size={48}
          failAt={i === 4 ? INF : Math.round(only + (i < 4 ? i : i - 1) * 2)} okAt={i === 4 ? works : INF} />
      ))}
      <EqSplit x={1160} y={420} size={64} parts={[[T`5 \times 5 =`, t(2, 'five')], [T`25`, t(2, 'twenty five')]]} lastColor={VIO} />
      <EqSplit x={1160} y={510} size={64} parts={[[T`12 \times 5 =`, t(2, 'twenty five', 0, 24)], [T`60`, t(2, 'sixty')]]} lastColor={VIO} />
      <Band heads={[['13', 0], ['5', 0], ['1', 0]]} active={1} cards={[{ slot: 0, text: CARDS_MAIN[0], start: 0 }, { slot: 1, text: CARDS_MAIN[1], start: t(2, 'second') }]} />
    </>
  );
};

/** The k table: k = 1..5 with 65 − k². */
const KTable: React.FC<{ x: number; y: number; ks: number[]; vs: number[]; verdict?: number; tags?: [number, string, number][]; static_?: boolean }> = ({ x, y, ks, vs, verdict = INF, tags = [] }) => {
  const f = useCurrentFrame();
  const KV = [1, 2, 3, 4, 5], V = [64, 61, 56, 49, 40];
  return (
    <>
      {KV.map((k, i) => {
        const sq = V[i] === 64 || V[i] === 49;
        const hot = f >= verdict;
        const col = hot ? (sq ? OK : MET) : C.ink;
        const tg = tags.find((a) => a[0] === i);
        return (
          <div key={i}>
            <Label x={x} y={y + i * 66} start={ks[i]} center={false} size={48} color={col} weight={800} carry>{`k = ${k}`}</Label>
            <Label x={x + 190} y={y + i * 66} start={vs[i]} center={false} size={52} color={col} weight={900} carry>{V[i]}</Label>
            {tg && <Label x={x + 300} y={y + i * 66} start={tg[2]} center={false} size={48} color={OK} weight={900} carry><Tex tex={tg[1]} size={48} color={OK} /></Label>}
          </div>
        );
      })}
    </>
  );
};

const New: SceneComponent = ({ scene }) => {
  const t = (i: number, p: string, n = 0, o = 0) => wd(scene, i, p, n, o);
  const kOn = [0, 1, 2, 3, 4].map((i) => Math.round(lerp(t(3, 'one'), t(3, 'five', 1), i / 4)));
  const vs = [t(4, 'sixty four'), t(4, 'sixty one'), t(4, 'fifty six'), t(4, 'forty nine'), t(4, 'forty', 1)];
  return (
    <>
      <TLFig />
      <Label x={940} y={118} start={t(0, 'shared')} size={54} weight={900} carry>No shared factor: brand-new triangles</Label>
      <Card x={500} y={200} w={840} h={500} start={t(0, 'recipe')} color={VIO} />
      <Label x={540} y={215} start={t(0, 'recipe')} size={56} color={VIO} weight={900} center={false} carry>Recipe</Label>
      <EqSplit x={540} y={295} size={56} parts={[[T`m > k`, t(1, 'bigger')]]} />
      <Label x={540} y={370} start={t(1, 'no')} size={52} weight={800} center={false} carry>no shared factor</Label>
      <Label x={540} y={440} start={t(1, 'one', 1)} size={52} weight={800} center={false} carry>one odd, one even</Label>
      <EqSplit x={540} y={525} size={56} parts={[[W('legs:'), t(2, 'legs')], [T`m^2`, t(2, 'm')], [T`- k^2`, t(2, 'minus')], [W('and'), t(2, 'and')], [T`2`, t(2, 'two')], [T`\times m`, t(2, 'times')], [T`\times k`, t(2, 'times', 1)]]} />
      <EqSplit x={540} y={610} size={56} parts={[[W('hypotenuse:'), t(2, 'hypotenuse')], [T`m^2`, t(2, 'm', 1)], [T`+ k^2`, t(2, 'plus')]]} />
      <EqSplit x={1390} y={200} size={56} parts={[[T`m^2`, t(3, 'squared')], [T`+ k^2`, t(3, 'plus')], [T`= 65`, t(3, 'sixty five')]]} lastColor={VIO} />
      <EqSplit x={1390} y={290} size={56} parts={[[T`65 - k^2`, t(3, 'take')]]} />
      <KTable x={1390} y={370} ks={kOn} vs={vs} verdict={t(4, 'only')} />
      <Band heads={[['13', 0], ['5', 0], ['1', 0]]} active={2} cards={[{ slot: 0, text: CARDS_MAIN[0], start: 0 }, { slot: 1, text: CARDS_MAIN[1], start: 0 }]} />
    </>
  );
};

const Legs: SceneComponent = ({ scene }) => {
  const t = (i: number, p: string, n = 0, o = 0) => wd(scene, i, p, n, o);
  const e8 = t(0, 'eight'), e7 = t(0, 'seven');
  const vs = [0, 0, 0, 0, 0];
  return (
    <>
      <TLFig />
      <EqSplit x={500} y={190} size={56} carry parts={[[T`m = 8,\; k = 1`, e8], [T`\rightarrow 63`, t(0, 'sixty three')], [W('and'), t(0, 'and', 1)], [T`16`, t(0, 'sixteen')]]} />
      <EqSplit x={500} y={290} size={56} parts={[[T`m = 7,\; k = 4`, e7], [T`\rightarrow 33`, t(0, 'thirty three')], [W('and'), t(0, 'and', 3)], [T`56`, t(0, 'fifty six')]]} />
      <KTable x={1390} y={370} ks={vs} vs={vs} verdict={0} tags={[[0, T`= 8^2`, e8], [3, T`= 7^2`, e7]]} />
      <EqSplit x={500} y={470} size={76} parts={[[T`256`, t(1, 'fifty six')], [T`+ 3969`, t(1, 'three')], [T`= 4225`, t(1, 'four')], [<span key="c" style={{ color: OK, fontSize: 64 }}>✓</span>, t(1, 'twenty five', 0, 12)]]} />
      <Band heads={[['13', 0], ['5', 0], ['1', 0]]} active={2} cards={[
        { slot: 0, text: CARDS_MAIN[0], start: 0 }, { slot: 1, text: CARDS_MAIN[1], start: 0 },
        { slot: 2, text: CARDS_MAIN[2], start: t(0, 'sixteen', 0, 6) }, { slot: 3, text: CARDS_MAIN[3], start: t(0, 'fifty six', 0, 4) }]} />
    </>
  );
};

const Answer: SceneComponent = ({ scene }) => {
  const t = (i: number, p: string, n = 0, o = 0) => wd(scene, i, p, n, o);
  const end = lineEnd(scene, 1);
  const g1 = t(0, 'scaled'), g2 = t(0, 'two', 1);
  const four = t(1, 'four');
  return (
    <>
      <Chip x={595} y={668} center start={g1} color={AMB} soft size={52} carry>2 scaled</Chip>
      <Chip x={1480} y={668} center start={g2} color={VIO} soft size={52} carry>2 brand-new</Chip>
      <ChoiceRow x={640} y={150} size={66} gap={22} greenAt={t(1, 'choice')} start={0} />
      <Confetti x={960} y={430} start={end} seed={7} />
      <Badge x={960} y={430} value="4" start={four} />
      <Chime start={end} />
      <Band heads={[['13', 0], ['5', 0], ['1', 0]]} cards={[
        { slot: 0, text: CARDS_MAIN[0], start: 0, glow: g1 }, { slot: 1, text: CARDS_MAIN[1], start: 0, glow: g1 },
        { slot: 2, text: CARDS_MAIN[2], start: 0, glow: g2 + 6 }, { slot: 3, text: CARDS_MAIN[3], start: 0, glow: g2 + 6 }]} />
    </>
  );
};

// ---------- solution 2: the ladder ----------
const LADX = [1000, 1440];
const LADY = 118;
const ladPos = (v: number) => {
  const i = 64 - v;
  return i < 10 ? { x: LADX[0], y: LADY + i * 64 } : { x: LADX[1], y: LADY + (i - 10) * 64 };
};
const LadderRow: React.FC<{ v: number; start: number; hit?: number; miss?: number; grey?: number; leg?: [string, number]; endsAt?: number }> = ({ v, start, hit = INF, miss = INF, grey = INF, leg, endsAt = INF }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const { x, y } = ladPos(v);
  const isHit = f >= hit, isMiss = f >= miss, isGrey = f >= grey && !isHit && !isMiss;
  const ends = f >= endsAt;
  const bg = isHit ? OK : isMiss ? '#fde8e8' : ends ? VT : NEU;
  const col = isHit ? '#fff' : isMiss ? RED : isGrey ? '#b4bac8' : ends ? VIO : C.ink;
  const p = isHit ? pop(f, hit) : ends ? pop(f, endsAt) : 1;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 400, height: 56, boxSizing: 'border-box', borderRadius: 16, background: bg, border: `4px solid ${isHit ? OK : isMiss ? RED : ends ? VIO : '#cfd4e2'}`, color: col, display: 'flex', alignItems: 'center', gap: 18, padding: '0 20px', fontSize: 48, fontWeight: 900, opacity: ease(f, start, 8) * (isGrey ? 0.55 : 1), transform: `scale(${Math.min(1.08, p)})`, whiteSpace: 'nowrap', lineHeight: 1 }}>
      <span style={{ width: 70 }}>{v}</span>
      {isMiss && <span>✗</span>}
      {leg && f >= leg[1] && <span style={{ opacity: ease(f, leg[1], 8) }}>{isHit ? '✓ ' : ''}{leg[0]}</span>}
      {isGrey && <span>✗</span>}
    </div>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const t = (i: number, p: string, n = 0, o = 0) => wd(scene, i, p, n, o);
  const L7 = at(scene, 6), L3 = at(scene, 2), L6 = at(scene, 5);
  const t46 = t(1, 'forty six'), t64 = t(1, 'sixty four');
  const appear = (v: number) => Math.round(lerp(t46, t64, (v - 46) / 18));
  const greyAt = t(5, 'hit', 0, 6);
  const hit = (v: number, s: number) => s;
  const rows = Array.from({ length: 19 }, (_, i) => 64 - i);
  const hits: Record<number, { hit: number; leg: [string, number] }> = {
    63: { hit: t(4, 'sixteen'), leg: ['16', t(4, 'sixteen', 0, 4)] },
    60: { hit: t(5, 'sixty'), leg: ['25', t(5, 'twenty five')] },
    56: { hit: t(5, 'fifty six'), leg: ['33', t(5, 'thirty three')] },
    52: { hit: t(5, 'fifty two'), leg: ['39', t(5, 'thirty nine')] },
  };
  void hit;
  return (
    <>
      <TLFig hlB={t(0, 'b', 0, 0)} />
      {/* L2 */}
      <EqSplit x={80} y={410} size={60} parts={[[T`b^2 \ge`, t(1, 'at')], [T`4225`, t(1, 'four')], [T`\div 2`, t(1, 'half', 0, 40)]]} end={L3} />
      {/* L3 */}
      <EqSplit x={80} y={410} size={60} end={L6} parts={[[T`a^2 =`, t(2, 'a')], [T`65^2`, t(2, 'sixty five')], [T`- b^2`, t(2, 'minus')]]} />
      <EqSplit x={80} y={485} size={60} end={L6} parts={[[T`= (65`, t(2, 'sixty five', 1)], [T`- b)`, t(2, 'minus', 1)], [T`\times (65`, t(2, 'sixty five', 2)], [T`+ b)`, t(2, 'plus')]]} />
      {/* L4 */}
      <EqSplit x={80} y={570} size={60} end={L6} parts={[[T`1 \times`, t(3, 'one')], [T`129`, t(3, 'twenty nine')], [T`= 129`, t(3, 'twenty nine', 0, 28)]]} />
      <Label x={540} y={576} start={t(3, 'not')} end={L6} size={48} color={RED} center={false}>not a square</Label>
      {/* L5 */}
      <EqSplit x={80} y={655} size={60} parts={[[T`2 \times`, t(4, 'two')], [T`128`, t(4, 'twenty eight')], [T`= 256`, t(4, 'two', 1)]]} />
      <EqSplit x={80} y={730} size={60} parts={[[T`256 =`, t(4, 'two', 1, 14)], [T`16^2`, t(4, 'sixteen')], [<span key="c" style={{ color: OK, fontSize: 64 }}>✓</span>, t(4, 'sixteen', 0, 12)]]} />
      {rows.map((v) => (
        <LadderRow key={v} v={v} start={appear(v)} endsAt={v === 46 ? t46 : v === 64 ? t64 : INF}
          miss={v === 64 ? t(3, 'not') : INF} grey={v !== 64 && !hits[v] ? greyAt + (64 - v) : INF}
          hit={hits[v]?.hit ?? INF} leg={hits[v]?.leg} />
      ))}
      {/* L7 */}
      <Card x={80} y={395} w={880} h={235} start={L7} color={VIO} />
      <Label x={520} y={425} start={t(6, 'check')} size={64} weight={900} color={VIO} carry>Check every case</Label>
      <Label x={520} y={530} start={t(6, 'trust')} size={52} weight={800} carry>when you don't trust a recipe</Label>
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
      <div style={{ position: 'absolute', left: TX[i], top: 130, width: 420, height: 600, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 10) * dim }} />
      <div style={{ opacity: dim }}>
        <Chip x={TX[i] + 30} y={150} start={headAt} color={RED} size={56} carry>{head}</Chip>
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
  // E card: a triangle with legs 0 and 65 collapsing into a flat segment
  const zero = t(3, 'zero'), flat = t(3, 'flat');
  const col = ease(f, zero + 4, 36);
  const eH = 190 * (1 - col);
  const ex = TX[3] + 50, ey = 560;
  return (
    <>
      <TCard i={0} start={0} end={L[1]} head="A  1" headAt={t(0, 'one')}>
        <MiniCard x={TX[0] + 30} y={260} text="39, 52, 65" start={t(0, 'three')} />
        <Label x={TX[0] + 210} y={380} start={t(0, 'three')} size={48} color={RED} w={360}>scaled 3-4-5 only</Label>
      </TCard>
      <TCard i={1} start={L[1]} end={L[2]} head="B  2" headAt={t(1, 'two')}>
        <MiniCard x={TX[1] + 30} y={250} text="39, 52, 65" start={t(1, 'only')} />
        <MiniCard x={TX[1] + 30} y={340} text="25, 60, 65" start={t(1, 'small')} />
        <MiniCard x={TX[1] + 30} y={450} text="missed!" dashed start={t(1, 'miss')} />
        <MiniCard x={TX[1] + 30} y={540} text="missed!" dashed start={t(1, 'miss', 0, 14)} />
      </TCard>
      <TCard i={2} start={L[2]} end={L[3]} head="C  3" headAt={t(2, 'three')}>
        {[63, 60, 56].map((v, i) => (
          <Chip key={v} x={TX[2] + 40} y={250 + i * 76} start={t(2, 'list') + i * 6} color={OK} size={48} carry>{`${v} ✓`}</Chip>
        ))}
        <Cut x={TX[2] + 20} y={478} w={380} start={t(2, 'before')} />
        <Chip x={TX[2] + 40} y={500} start={t(2, 'fifty two')} color={RED} soft size={48} carry>{'52 ✗'}</Chip>
        <Label x={TX[2] + 210} y={600} start={t(2, 'fifty two')} size={48} color={RED} w={360}>list stopped here</Label>
      </TCard>
      <TCard i={3} start={L[3]} end={INF} head="E  5" headAt={t(3, 'five')}>
        <svg style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, t(3, 'count'), 8) }} width={1920} height={1080}>
          <polygon points={`${ex},${ey} ${ex + 320},${ey} ${ex},${ey - eH}`} fill="rgba(12,194,129,0.08)" />
          <line x1={ex} y1={ey} x2={ex} y2={ey - eH} stroke={GRN} strokeWidth={10} strokeLinecap="round" />
          <line x1={ex} y1={ey} x2={ex + 320} y2={ey} stroke={GRN} strokeWidth={10} strokeLinecap="round" />
          <line x1={ex} y1={ey - eH} x2={ex + 320} y2={ey} stroke={f >= flat ? RED : VIO} strokeWidth={10} strokeLinecap="round" />
        </svg>
        <Label x={ex - 34} y={ey - 190 / 2 - 120 + 100 * col} start={zero} size={56} color={GRN} weight={900} center={false} carry>0</Label>
        <Label x={ex + 160} y={ey + 20} start={zero} size={56} color={GRN} weight={900} carry>65</Label>
        <Label x={TX[3] + 210} y={250} start={flat} size={48} color={RED} carry>flat line</Label>
      </TCard>
    </>
  );
};
const Cut: React.FC<{ x: number; y: number; w: number; start: number }> = ({ x, y, w, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED }} />;
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (p: string, n = 0, o = 0) => wd(scene, 0, p, n, o);
  const n125 = t('one');
  return (
    <>
      <Chip x={60} y={130} start={0} color={GRN} size={56} carry>Your turn!</Chip>
      <Tri x={160} y={760} {...OFFHYP(0.85)} hs={80} ls={64} hyp={[['125', n125]]} a={[['?', t('whole')]]} b={[['?', t('whole', 0, 8)]]} />
      <div style={{ position: 'absolute', left: 900, top: 190, width: 960, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '24px 40px', fontSize: 54, fontWeight: 700, lineHeight: 1.35, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, t('how'), 10) }}>
        How many <Mark on={t('right')}>right triangles with whole-number sides</Mark> have a longest side of <span style={{ opacity: ease(f, n125, 8), fontWeight: 900, color: VIO }}>125</span>?
      </div>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={130} start={0} color={GRN} size={56} carry>Your turn!</Chip>
    <Tri x={160} y={760} {...OFFHYP(0.85)} hs={80} ls={64} hyp={[['125', -60]]} a={[['?', -60]]} b={[['?', -60]]} />
    <div style={{ position: 'absolute', left: 720, top: 130, width: 640, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 36px', fontSize: 52, fontWeight: 700, lineHeight: 1.35, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      How many right triangles with whole-number sides have a longest side of <b style={{ color: VIO }}>125</b>?
    </div>
    <Countdown scene={scene} seconds={5} x={1600} y={640} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p: string, n = 0, o = 0) => wd(scene, i, p, n, o);
  const end = lineEnd(scene, 5);
  const S = (i: number) => at(scene, i);
  // triangle on the stage, one per column line
  const phase = f < t(2, 'twenty five') ? 1 : f < t(3, 'eleven') ? 2 : 3;
  const grow = (i: number) => ease(f, t(i, 'grow'), 40);
  let tri: React.ReactNode = null;
  if (phase === 1) {
    if (f < S(1)) tri = null;
    else {
    const hp = lerp(130, 420, grow(1)); // 3-4-5 grows x25
    tri = <Tri x={620} y={560} w={hp * 0.8} h={hp * 0.6} hs={64} ls={56}
      hyp={[['5', t(1, 'five')], ['125', t(1, 'grow', 0, 20)]]} a={[['3', t(1, 'three')], ['75', t(1, 'seventy five')]]} b={[['4', t(1, 'four')], ['100', t(1, 'one')]]} />;
    }
  } else if (phase === 2) {
    const hp = lerp(170, 420, grow(2)); // 7-24-25 grows x5
    tri = <Tri x={620} y={560} w={hp * (24 / 25)} h={hp * (7 / 25)} hs={64} ls={56}
      hyp={[['25', t(2, 'twenty five')], ['125', t(2, 'grow', 0, 20)]]} a={[['7', t(2, 'seven')], ['35', t(2, 'thirty five')]]} b={[['24', t(2, 'twenty four')], ['120', t(2, 'one')]]} />;
  } else {
    const hp = 420; // 44-117-125, drawn to true shape
    tri = <Tri x={620} y={560} w={hp * (117 / 125)} h={hp * (44 / 125)} hs={64} ls={56}
      hyp={[['125', 0]]} a={[['44', t(3, 'forty four')]]} b={[['117', t(3, 'one', 2)]]} />;
  }
  const gl = [t(4, 'so'), t(4, 'count'), t(4, 'is')];
  const act = phase === 1 ? 0 : phase === 2 ? 1 : 2;
  return (
    <>
      <TLFig hyp="125" />
      <Win to={S(5)}>{tri}</Win>
      {/* L1 */}
      <EqSplit x={560} y={140} size={64} end={S(1)} parts={[[T`125 =`, 0], [T`5`, t(0, 'five', 1)], [T`\times 5`, t(0, 'five', 2)], [T`\times 5`, t(0, 'five', 3)]]} />
      {/* L4 */}
      <EqSplit x={1130} y={190} size={64} end={S(5)} parts={[[T`11^2`, t(3, 'eleven')], [T`+ 2^2`, t(3, 'plus')], [T`= 125`, t(3, 'one', 1)]]} lastColor={VIO} />
      <Chip x={1130} y={300} start={t(3, 'one')} end={S(5)} color={VIO} soft size={48} carry>no shared factor</Chip>
      <Label x={960} y={540} start={t(5, 'three')} size={80} color={OK} weight={900} carry>triangles</Label>
      <Badge x={960} y={380} value="3" start={t(5, 'three')} />
      <Confetti x={960} y={380} start={end} seed={11} />
      <Chime start={end} />
      <Band heads={[['25', t(0, 'twenty five', 1)], ['5', t(0, 'five', 4)], ['1', t(0, 'one', 1)]]} active={phase === 3 && f >= S(4) ? -1 : act}
        cards={[
          { slot: 0, text: '75, 100, 125', start: t(1, 'one', 0, 20), glow: gl[0] },
          { slot: 1, text: '35, 120, 125', start: t(2, 'twenty', 2, 6), glow: gl[1] },
          { slot: 2, text: '44, 117, 125', start: t(3, 'forty four', 0, 6), glow: gl[2] }]} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p: string, n = 0, o = 0) => wd(scene, i, p, n, o);
  const S1 = at(scene, 1);
  return (
    <>
      <Card x={320} y={190} w={1280} h={470} start={0} color={VIO} />
      <Label x={960} y={245} start={t(0, 'shrink')} size={64} weight={900} carry>Shrink by the shared factor</Label>
      <Tri x={700} y={620} w={120} h={90} hs={48} ls={48} op={ease(f, t(0, 'shrink'), 10)} hyp={[]} a={[]} b={[]} />
      <Tri x={1000} y={620} w={240} h={180} hs={48} ls={48} op={ease(f, t(0, 'shrink'), 10)} hyp={[]} a={[]} b={[]} />
      <Label x={920} y={520} start={t(0, 'shrink', 0, 6)} size={64} color={MET} carry>←</Label>
      <Label x={960} y={330} start={t(0, 'then')} size={52} weight={800} color={VIO} carry>then the recipe finds the brand-new ones</Label>
      <SignOff start={S1 + Math.round(scene.lines[1].frames * 0.1)} text="Happy building!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-share': Share,
  'sol1-thirteen': Thirteen,
  'sol1-five': Five,
  'sol1-new': New,
  'sol1-legs': Legs,
  'sol1-answer': Answer,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the off-scale right triangle, 65 on the hypotenuse, "?" legs. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Name Just', <span key="u" style={{ color: RED }}>One?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 560 }}>
      <Tri x={90} y={470} w={480} h={252} hs={120} ls={110} hyp={[['65', -60]]} a={[['?', -60]]} b={[['?', -60]]} />
    </div>
  </ThumbFrame>
);

export type { Scene };
void clamp;
