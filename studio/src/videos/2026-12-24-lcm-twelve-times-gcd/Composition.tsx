import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-lcm-twelve-times-gcd';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const OK = C.green;
const PUR = '#7b61ff'; // GCD block
const GRN = '#0cc281'; // leftovers
const AMB = '#f59e0b'; // family 1 and 12
const BLU = '#3b82f6'; // family 3 and 4
const RED = C.red;
const GREY = '#b5bccb';
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
const lcm = (a: number, b: number) => (a / gcd(a, b)) * b;
/** Frame near the end of line i (chimes go here so they never cover the spoken number). */
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 22;

// ---------- building blocks ----------
type Stage = [string, number];
/** One equation that grows: the latest stage whose start has passed is shown (KaTeX strings). */
const EqSeq: React.FC<{ x: number; y: number; stages: Stage[]; size?: number; color?: string; center?: boolean; end?: number }> = ({
  x, y, stages, size = 60, color = C.ink, center = false, end = INF,
}) => {
  const f = useCurrentFrame();
  const first = stages[0][1];
  if (f < first || f >= end) return null;
  let cur = stages[0][0];
  for (const [t, s] of stages) if (f >= s) cur = t;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, first, 12)) * 16}px)`, opacity: ease(f, first, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={cur} size={size} color={color} />
    </div>
  );
};
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({ x, y, start, end = INF, tex, size = 60, color = C.ink, center = false }) => (
  <EqSeq x={x} y={y} stages={[[tex, start]]} size={size} color={color} center={center} end={end} />
);
/** Several pieces on one baseline, each fading in at its own frame (they keep their place while hidden). */
const EqSplit: React.FC<{ x: number; y: number; parts: [string, number][]; size?: number; center?: boolean; color?: string; end?: number }> = ({ x, y, parts, size = 60, center = false, color = C.ink, end = INF }) => {
  const f = useCurrentFrame();
  const first = Math.min(...parts.map((p) => p[1]));
  if (f < first || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 6, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          <Tex tex={t} size={size} color={color} />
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
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 50, color = C.ink, weight = 800, center = true, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number }> = ({ x, y, w, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; color?: string; start?: number }> = ({ x, y, w, h, color = RED, start = 0 }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) }} />;
};

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);


/** Green answer pill (e.g. "D) 66"). */
const Ans: React.FC<{ x: number; y: number; start: number; size?: number; children: React.ReactNode }> = ({ x, y, start, size = 110, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${Math.min(1.1, pop(f, start))})`, transformOrigin: '0 50%', background: OK, color: '#fff', borderRadius: 999, padding: '6px 50px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 12px 32px rgba(33,196,93,0.35)' }}>{children}</div>
  );
};

/** A plain box with text (cards, tiles). */
const Box: React.FC<{ x: number; y: number; w: number; h?: number; start?: number; end?: number; color?: string; fill?: string; size?: number; weight?: number; fg?: string; dashed?: boolean; dim?: number; pulse?: number; children: React.ReactNode }> = ({
  x, y, w, h, start = 0, end = INF, color = '#cfd4e2', fill = '#fff', size = 56, weight = 900, fg = C.ink, dashed = false, dim = 1, pulse = INF, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulse) / 30)));
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: fill, color: fg, border: `6px ${dashed ? 'dashed' : 'solid'} ${color}`, borderRadius: 26, display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', fontSize: size, fontWeight: weight, lineHeight: 1.15, padding: '4px 10px', whiteSpace: 'nowrap', opacity: ease(f, start, 8) * dim * (1 - ease(f, end - 7, 7)), transform: `translateY(${(1 - ease(f, start, 12)) * 14}px) scale(${1 + 0.12 * p})`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      {children}
    </div>
  );
};

/** Block strip: `total =` then a purple GCD block, then green leftover blocks joined by ×. Equal-size tiles. */
const Strip: React.FC<{ x: number; y: number; label: string; parts: [string, string][]; start: number; starts: number[]; ring?: number; end?: number; lab?: string; labStart?: number }> = ({
  x, y, label, parts, start, starts, ring = INF, end = INF, lab, labStart = INF,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <>
      <Eq x={x} y={y + 8} start={start} end={end} tex={label} size={84} />
      {parts.map(([t, col], i) => (
        <div key={i}>
          {i > 0 && f >= starts[i] && <div style={{ position: 'absolute', left: x + 310 + i * 270 - 66, top: y + 8, fontSize: 80, fontWeight: 900, color: C.muted, opacity: ease(f, starts[i], 8) }}>×</div>}
          <Box x={x + 310 + i * 270} y={y} w={200} h={110} start={starts[i]} end={end} color={col} fill={col} fg="#fff" size={72}>{t}</Box>
          {col === GRN && f >= ring && (
            <div style={{ position: 'absolute', left: x + 310 + i * 270 - 14, top: y - 14, width: 228, height: 138, boxSizing: 'border-box', border: `6px solid ${GRN}`, borderRadius: 34, opacity: ease(f, ring, 8), transform: `scale(${1 + 0.1 * (1 - ease(f, ring, 14))})` }} />
          )}
        </div>
      ))}
      {lab && <Label x={x + 310 + parts.length * 270 + 60} y={y + 14} start={labStart} end={end} color={PUR} size={64} center={false}>{lab}</Label>}
    </>
  );
};

// ---------- question card and choice row ----------
const CHOICES = ['33', '50', '58', '66', '100'];
const LET = ['A', 'B', 'C', 'D', 'E'];
const ia = <span style={{ fontStyle: 'italic', fontWeight: 900, color: GRN }}>a</span>;
const ib = <span style={{ fontStyle: 'italic', fontWeight: 900, color: GRN }}>b</span>;
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span style={{ fontWeight: 800 }}>{children}</span> : <Mark on={on}><span style={{ fontWeight: 800 }}>{children}</span></Mark>);
const QCard: React.FC<{ x?: number; y: number; w: number; mLim?: number; mPos?: number; mOrd?: number; mEq?: number; size?: number }> = ({ x = 60, y, w, mLim = INF, mPos = INF, mOrd = INF, mEq = INF, size = 48 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 36px 22px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: size, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      How many {mk(mOrd, 'ordered pairs')} ({ia}, {ib}) of {mk(mPos, 'positive integers')} with {mk(mLim, <><span style={{ whiteSpace: 'nowrap' }}>{ia} ≤ 100</span> and <span style={{ whiteSpace: 'nowrap' }}>{ib} ≤ 100</span></>)} satisfy
      <div style={{ textAlign: 'center', marginTop: 6 }}>{mk(mEq, <Tex tex={T`\operatorname{lcm}(a,b) = 12 \cdot \gcd(a,b)`} size={size + 8} />)}</div>
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; lit?: [number, number][]; litColor?: string; greenAt?: number; start?: number }> = ({ x, y, size = 52, lit = [], litColor = RED, greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  let cur = -1;
  for (const [i, s] of lit) if (f >= s) cur = i;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const green = i === 3 && f >= greenAt;
        const on = i === cur;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : on ? '#fff' : C.card, color: green ? '#fff' : C.ink, border: `5px solid ${green ? OK : on ? litColor : 'transparent'}`, borderRadius: 18, padding: '6px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(on ? 1.08 : 1) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : C.muted, marginRight: 10 }}>{LET[i]}</span>{c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};
/** Neutral stacked choices (left column of sol1-answer). */
const ChoiceCol: React.FC<{ x: number; y: number; greenAt: number; end: number }> = ({ x, y, greenAt, end }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', flexDirection: 'column', gap: 20, opacity: 1 - ease(f, end - 8, 8) }}>
      {CHOICES.map((c, i) => {
        const green = i === 3 && f >= greenAt;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, borderRadius: 18, padding: '6px 34px', width: 360, fontSize: 64, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${green ? Math.min(1.1, pop(f, greenAt)) : 1})` }}>
            <span style={{ color: green ? '#fff' : C.muted, marginRight: 16 }}>{LET[i]}</span>{c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

/** A pair chip like (3, 4). */
const Pair: React.FC<{ x: number; y: number; a: string; b: string; start: number; color: string; fg?: string; fill?: string; pulse?: number; end?: number; w?: number }> = ({ x, y, a, b, start, color, fg = C.ink, fill = '#fff', pulse = INF, end = INF, w = 160 }) => (
  <Box x={x} y={y} w={w} h={90} start={start} end={end} color={color} fill={fill} fg={fg} size={48} pulse={pulse}>{`(${a},${b})`}</Box>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s1 = at(scene, 0, 0.3);
  const s2 = at(scene, 0, 0.7);
  const Stamp: React.FC<{ x: number; s: number }> = ({ x, s }) =>
    f < s ? null : (
      <div style={{ position: 'absolute', left: x, top: 620, transform: `translateX(-50%) rotate(-6deg) scale(${Math.min(1.15, pop(f, s))})`, background: OK, color: '#fff', borderRadius: 24, padding: '4px 40px', fontSize: 80, fontWeight: 900, boxShadow: '0 10px 28px rgba(33,196,93,0.35)' }}>✓ pass</div>
    );
  return (
    <>
      <Label x={960} y={90} start={0} size={72} color={PUR} weight={900}>Secret test</Label>
      <Box x={110} y={280} w={780} h={260} size={110} color={PUR}>75 and 100</Box>
      <Box x={1030} y={280} w={780} h={260} size={110} color={PUR}>1 and 12</Box>
      <Stamp x={500} s={s1} />
      <Stamp x={1420} s={s2} />
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => (
  <>
    <QCard y={125} w={1800} mLim={at(scene, 1, 0.35)} mPos={at(scene, 1, 0.75)} mOrd={at(scene, 2, 0.1)} mEq={at(scene, 2, 0.5)} />
    <ChoiceRow x={60} y={495} size={60} />
    <Label x={960} y={670} start={at(scene, 2, 0.55)} size={64} color={PUR} weight={900}>the secret test</Label>
  </>
);

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => (
  <>
    <Box x={60} y={125} w={880} h={200} size={50} weight={800} color={PUR}><span><b style={{ color: PUR }}>GCD:</b> biggest number<br />that divides both</span></Box>
    <Box x={980} y={125} w={880} h={200} size={50} weight={800} color={GRN}><span><b style={{ color: GRN }}>LCM:</b> smallest positive<br />number both divide into</span></Box>
    <Eq x={500} y={365} center start={at(scene, 1, 0.35)} tex={T`\gcd(75,100)=25`} size={72} color={PUR} />
    <Eq x={1420} y={365} center start={at(scene, 1, 0.75)} tex={T`\operatorname{lcm}(75,100)=300`} size={72} color={GRN} />
    <Eq x={960} y={495} center start={at(scene, 2, 0.1)} tex={T`25 \times 12 = 300 \;\checkmark`} size={84} color={OK} />
    <Pair x={620} y={650} a="75" b="100" w={260} start={at(scene, 3, 0.45)} color={PUR} />
    <Label x={960} y={645} start={at(scene, 3, 0.65)} size={96} color={RED}>≠</Label>
    <Pair x={1040} y={650} a="100" b="75" w={260} start={at(scene, 3, 0.85)} color={PUR} />
  </>
);

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard y={125} w={1260} />
    <ChoiceRow x={60} y={520} size={56} />
    <Countdown scene={scene} seconds={5} x={1600} y={560} tick={TICK} />
  </>
);

// ---------- solution 1: pull out the GCD ----------
const Pull: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = at(scene, 1, 0.12);
  const l2 = at(scene, 2, 0.1);
  const l3 = at(scene, 3, 0);
  const l4 = at(scene, 4, 0.2);
  const l5 = at(scene, 5, 0.1);
  return (
    <>
      <Eq x={140} y={150} start={0} end={l1} tex="75" size={84} />
      <Eq x={140} y={310} start={0} end={l1} tex="100" size={84} />
      <Box x={440} y={225} w={340} h={90} start={at(scene, 0, 0.6)} end={l1} size={52} color={PUR} fg={PUR}><Tex tex={T`\gcd = 25`} size={52} color={PUR} /></Box>
      <Strip x={140} y={142} label="75 =" parts={[['25', PUR], ['3', GRN]]} start={l1} starts={[l1, at(scene, 1, 0.45)]} ring={l2} />
      <Strip x={140} y={302} label="100 =" parts={[['25', PUR], ['4', GRN]]} start={l1} starts={[at(scene, 1, 0.6), at(scene, 1, 0.85)]} ring={l2 + 12} />
      <Chip x={1110} y={165} start={l2 + 20} end={l3} color={GRN} size={60}>leftovers</Chip>
      <Label x={140} y={440} start={at(scene, 2, 0.5)} size={56} color={C.ink} center={false}>no shared factor bigger than 1</Label>
      {/* what-if side card */}
      <Win from={l3 + 4} to={at(scene, 3, 1)}>
        <Box x={1000} y={110} w={860} h={620} size={50} color={C.line}>{''}</Box>
        <Label x={1430} y={150} start={l3 + 8} size={52} color={C.muted}>what if they did?</Label>
        <Eq x={1430} y={225} center start={l3 + 14} tex={T`50 = 5 \times 10`} size={60} />
        <Eq x={1430} y={305} center start={l3 + 22} tex={T`100 = 5 \times 20`} size={60} />
        <Label x={1430} y={395} start={at(scene, 3, 0.4)} size={54} color={RED} weight={900}>still share 10</Label>
        <Eq x={1430} y={480} center start={at(scene, 3, 0.6)} tex={T`50 = 50 \times 1`} size={60} />
        <Eq x={1430} y={555} center start={at(scene, 3, 0.7)} tex={T`100 = 50 \times 2`} size={60} />
        <Label x={1430} y={635} start={at(scene, 3, 0.82)} size={54} color={OK} weight={900}>all pulled out</Label>
      </Win>
      {/* the LCM strip */}
      <Eq x={140} y={560} start={l4} tex={T`\operatorname{lcm} =`} size={84} />
      <div style={{ position: 'absolute', inset: 0, opacity: f >= l4 ? 1 : 0 }}>
        <Box x={560} y={540} w={200} h={110} start={l4} color={PUR} fill={PUR} fg="#fff" size={72}>25</Box>
        <Label x={815} y={548} start={at(scene, 4, 0.5)} size={80} color={C.muted}>×</Label>
        <Box x={870} y={540} w={200} h={110} start={at(scene, 4, 0.5)} color={GRN} fill={GRN} fg="#fff" size={72}>3</Box>
        <Label x={1125} y={548} start={at(scene, 4, 0.7)} size={80} color={C.muted}>×</Label>
        <Box x={1180} y={540} w={200} h={110} start={at(scene, 4, 0.7)} color={GRN} fill={GRN} fg="#fff" size={72}>4</Box>
        <Eq x={1420} y={556} start={at(scene, 4, 0.88)} tex="= 300" size={84} />
      </div>
      <Box x={200} y={710} w={1520} h={120} start={l5} color={PUR} size={64}>
        <span><b style={{ color: C.ink }}>LCM</b> = <b style={{ color: PUR }}>GCD</b> × <b style={{ color: GRN }}>leftover</b> × <b style={{ color: GRN }}>leftover</b></span>
      </Box>
    </>
  );
};

const Split: SceneComponent = ({ scene }) => {
  const l1 = at(scene, 1, 0);
  const l2 = at(scene, 2, 0.35);
  const l3 = at(scene, 3, 0.1);
  const l4 = at(scene, 4, 0.1);
  const row = (y: number, tex: string, st: number) => <Eq x={240} y={y} start={st} tex={tex} size={76} />;
  return (
    <>
      <Box x={200} y={125} w={1520} h={110} color={PUR} size={64}>
        <span><b>LCM</b> = <b style={{ color: PUR }}>GCD</b> × <b style={{ color: GRN }}>leftover</b> × <b style={{ color: GRN }}>leftover</b></span>
      </Box>
      <Eq x={960} y={262} center start={at(scene, 0, 0.35)} tex={T`\operatorname{lcm} = 12 \times \gcd`} size={72} />
      <Label x={960} y={375} start={at(scene, 0, 0.7)} size={62} color={GRN} weight={900}>leftover × leftover = 12</Label>
      {row(480, T`1 \times 12`, at(scene, 1, 0.45))}
      {row(580, T`2 \times 6`, at(scene, 1, 0.65))}
      {row(680, T`3 \times 4`, at(scene, 1, 0.85))}
      <Strike x={225} y={640} w={330} start={l2} />
      <Win from={l2} to={l4}>
        <Eq x={880} y={470} start={l2 + 4} tex={T`2 = \boxed{\textcolor{#ef4343}{2}} \times 1`} size={64} />
        <Eq x={880} y={565} start={l2 + 20} tex={T`6 = \boxed{\textcolor{#ef4343}{2}} \times 3`} size={64} />
        <Eq x={880} y={665} start={l3} tex={T`\gcd(2,6)=2, \; \operatorname{lcm}(2,6)=6`} size={56} />
        <Eq x={880} y={755} start={at(scene, 3, 0.55)} tex={T`6 = 3 \times 2`} size={60} />
        <Chip x={1330} y={758} start={at(scene, 3, 0.75)} color={RED} size={50}>only 3 times</Chip>
      </Win>
      <Box x={900} y={500} w={400} h={170} start={l4} color={AMB} size={64}>1 and 12</Box>
      <Box x={1360} y={500} w={400} h={170} start={l4 + 14} color={BLU} size={64}>3 and 4</Box>
    </>
  );
};

// ---------- counting the families ----------
const WALL = 1580;
const Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t: number) => at(scene, i, t);
  const orange = [1, 2, 3, 4, 5, 6, 7, 8];
  const blueShow: [string, string][] = [['3', '4'], ['6', '8'], ['9', '12'], ['…', ''], ['72', '96'], ['75', '100']];
  const wall = ease(f, c(0, 0.5), 14);
  return (
    <>
      <div style={{ position: 'absolute', left: WALL - 6, top: 125, width: 12, height: 600 * wall, background: RED, borderRadius: 6 }} />
      <Label x={WALL} y={740} start={c(0, 0.6)} size={52} color={RED} weight={900}>limit 100</Label>
      <Box x={40} y={125} w={600} h={100} start={0} color={AMB} size={54}>(1, 12) × GCD</Box>
      <Box x={40} y={445} w={600} h={100} start={0} color={BLU} size={54}>(3, 4) × GCD</Box>
      {orange.map((k, i) => (
        <Pair key={k} x={40 + i * 190} y={240} a={`${k}`} b={`${12 * k}`} start={c(1, 0.12 + i * 0.1)} color={AMB} w={180} />
      ))}
      <Pair x={WALL + 30} y={240} a="9" b="108" start={c(2, 0.45)} color={RED} fg={RED} w={230} />
      <Label x={60} y={345} start={c(1, 0.6)} end={c(2, 0)} size={54} color={AMB} weight={900} center={false}>bigger = 12 × GCD</Label>
      <Eq x={60} y={347} start={c(2, 0.15)} tex={T`12 \times 8 = 96 \;\checkmark`} size={56} color={OK} />
      <Eq x={600} y={347} start={c(2, 0.45)} tex={T`12 \times 9 = 108 \;\times`} size={56} color={RED} />
      <Chip x={1140} y={347} start={c(2, 0.8)} color={AMB} size={50}>8 pairs</Chip>
      {blueShow.map(([a, b], i) => {
        const ws = [190, 190, 230, 70, 240, 260];
        const x = 40 + ws.slice(0, i).reduce((p, q) => p + q + 20, 0);
        return b === '' ? (
          <Label key={i} x={x + 35} y={575} start={c(3, 0.3)} size={60} color={C.muted}>…</Label>
        ) : (
          <Pair key={i} x={x} y={570} a={a} b={b} w={ws[i]} start={c(3, 0.12 + i * 0.12)} color={BLU} pulse={i === 5 ? c(4, 0.65) : INF} />
        );
      })}
      <Label x={60} y={680} start={c(3, 0.6)} end={c(4, 0)} size={54} color={BLU} weight={900} center={false}>bigger = 4 × GCD</Label>
      <Eq x={60} y={682} start={c(4, 0.15)} tex={T`4 \times 25 = 100 \;\checkmark`} size={56} color={OK} />
      <Chip x={800} y={682} start={c(4, 0.5)} color={BLU} size={50}>25 pairs</Chip>
    </>
  );
};

// ---------- the answer ----------
const Answer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t: number) => at(scene, i, t);
  const done = lineEnd(scene, 2);
  const g0 = c(3, 0.1);
  // dots, computed with gcd (never hand-typed)
  const rays: { col: string; dots: [number, number][]; n: string }[] = [
    { col: AMB, n: 'b = 12a', dots: [] },
    { col: AMB, n: 'a = 12b', dots: [] },
    { col: BLU, n: 'b = 4a/3', dots: [] },
    { col: BLU, n: 'a = 4b/3', dots: [] },
  ];
  for (let a = 1; a <= 100; a++)
    for (let b = 1; b <= 100; b++)
      if (lcm(a, b) === 12 * gcd(a, b)) {
        if (b === 12 * a) rays[0].dots.push([a, b]);
        else if (a === 12 * b) rays[1].dots.push([a, b]);
        else if (3 * b === 4 * a) rays[2].dots.push([a, b]);
        else if (3 * a === 4 * b) rays[3].dots.push([a, b]);
        else throw new Error(`stray pair ${a},${b}`);
      }
  const X = (a: number) => 180 + 6.2 * a;
  const Y = (b: number) => 800 - 6.2 * b;
  const gridP = ease(f, g0, 14);
  return (
    <>
      <ChoiceCol x={100} y={130} greenAt={done} end={g0} />
      <Eq x={980} y={115} start={c(0, 0.1)} tex="8 + 25 = 33" size={72} color={C.muted} />
      <Chip x={980} y={235} start={c(0, 0.6)} color={C.muted} soft size={50}>one order only</Chip>
      <Pair x={980} y={335} a="75" b="100" w={270} start={c(1, 0.05)} color={BLU} end={c(1, 0.45)} />
      <Pair x={980} y={335} a="100" b="75" w={270} start={c(1, 0.5)} color={BLU} />
      <Label x={1290} y={345} start={c(1, 0.5)} size={60} color={C.muted} center={false}>⇄ swapped</Label>
      <Label x={980} y={440} start={c(1, 0.65)} size={50} color={C.ink} center={false}>{'a = b would make'}</Label>
      <Label x={980} y={500} start={c(1, 0.7)} size={50} color={C.ink} center={false}>LCM = GCD, so never equal</Label>
      <Eq x={980} y={575} start={c(2, 0.1)} tex={T`2 \times 33 = 66`} size={80} />
      <Ans x={980} y={700} start={done} size={90}>D) 66</Ans>
      <Chime start={done} />
      {f >= g0 - 2 && (
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: gridP }}>
          <line x1={X(0)} y1={Y(0)} x2={X(100) + 10} y2={Y(0)} stroke={GREY} strokeWidth={3} />
          <line x1={X(0)} y1={Y(0)} x2={X(0)} y2={Y(100) - 10} stroke={GREY} strokeWidth={3} />
          <text x={X(100) + 112} y={Y(0) + 16} fontSize={48} fontWeight={900} fill={C.muted}>a</text>
          <text x={X(0)} y={Y(100) - 18} fontSize={48} fontWeight={900} fill={C.muted} textAnchor="middle">b</text>
          <text x={X(0) - 14} y={Y(0) + 16} fontSize={48} fontWeight={800} fill={C.muted} textAnchor="end">0</text>
          <text x={X(100) + 20} y={Y(0) + 16} fontSize={48} fontWeight={800} fill={C.muted}>100</text>
          <text x={X(0) - 16} y={Y(100) + 16} fontSize={48} fontWeight={800} fill={C.muted} textAnchor="end">100</text>
          {rays.map((r, ri) => {
            const t0 = g0 + 12 + ri * 16;
            const last = r.dots[r.dots.length - 1];
            const p = ease(f, t0, 30);
            return (
              <g key={ri}>
                <line x1={X(0)} y1={Y(0)} x2={X(0) + (X(last[0]) - X(0)) * p} y2={Y(0) + (Y(last[1]) - Y(0)) * p} stroke={r.col} strokeWidth={2.5} opacity={0.45} />
                {r.dots.map(([a, b], di) => {
                  const ds = t0 + (di / r.dots.length) * 30;
                  return f >= ds ? <circle key={di} cx={X(a)} cy={Y(b)} r={6 * Math.min(1.25, pop(f, ds))} fill={r.col} /> : null;
                })}
              </g>
            );
          })}
        </svg>
      )}
      {rays.map((r, ri) => {
        const [a, b] = r.dots[r.dots.length - 1];
        return <Label key={ri} x={X(a) + 18} y={Y(b) - 32} start={g0 + 12 + ri * 16 + 28} size={52} color={r.col} weight={900} center={false}>{r.dots.length}</Label>;
      })}
    </>
  );
};

// ---------- solution 2: primes ----------
const Primes: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t: number) => at(scene, i, t);
  const l3 = c(3, 0);
  const cols = [860, 1230, 1600];
  const heads = ['how many 2s', 'how many 3s', 'how many 5s'];
  const data = [[0, 1, 2], [2, 0, 2]];
  const cell = (r: number, k: number) => {
    const [a, b] = [data[0][k], data[1][k]];
    const mine = data[r][k];
    const ringCol = a === b ? GREY : mine === Math.min(a, b) ? PUR : GRN;
    return ringCol;
  };
  return (
    <>
      <Eq x={960} y={125} center start={c(0, 0.45)} tex={T`12 = 2 \times 2 \times 3`} size={80} />
      <Win to={l3}>
        <Label x={960} y={240} start={c(1, 0.05)} size={50} color={C.ink}>GCD takes the smaller amount, LCM the bigger amount</Label>
        {heads.map((h, k) => (
          <Label key={h} x={cols[k]} y={335} start={c(1, 0.25)} size={50} color={C.muted} weight={900}>{h}</Label>
        ))}
        {[0, 1].map((r) => (
          <div key={r}>
            <Eq x={140} y={425 + r * 110} start={c(1, 0.3)} tex={r === 0 ? T`75 = 3 \times 5 \times 5` : T`100 = 2 \times 2 \times 5 \times 5`} size={54} />
            {data[r].map((v, k) => {
              const st = c(1, 0.4 + 0.1 * k + 0.05 * r);
              const ringAt = c(1, 0.85);
              return (
                <div key={k}>
                  <Box x={cols[k] - 55} y={419 + r * 110} w={110} h={86} start={st} size={56} color={f >= ringAt ? cell(r, k) : '#cfd4e2'}>{v}</Box>
                </div>
              );
            })}
          </div>
        ))}
        {[T`\text{gap } 2`, T`\text{gap } 1`, T`\text{gap } 0 \text{ (tie)}`].map((t, k) => (
          <Eq key={k} x={cols[k]} y={680} center start={c(2, 0.25 + 0.2 * k)} tex={t} size={56} color={k === 2 ? C.muted : RED} />
        ))}
      </Win>
      <Box x={200} y={240} w={1520} h={260} start={l3} end={c(4, 0)} color={AMB} size={60}>{''}</Box>
      <Label x={960} y={250} start={l3 + 6} end={c(4, 0)} size={54} color={AMB} weight={900}>same number gets all</Label>
      <Eq x={960} y={340} center start={c(3, 0.35)} tex={T`\text{bigger} = 12 \times \text{smaller}`} size={76} color={AMB} end={c(4, 0)} />
      <Box x={200} y={240} w={1520} h={300} start={c(4, 0)} color={BLU} size={60}>{''}</Box>
      <Label x={960} y={250} start={c(4, 0.05)} size={54} color={BLU} weight={900}>they split up</Label>
      <EqSeq x={960} y={335} center stages={[[T`\text{bigger} = \text{common part} \times 2 \times 2`, c(4, 0.2)], [T`\text{bigger} = \text{common part} \times 4`, c(4, 0.5)]]} size={64} color={BLU} />
      <Eq x={960} y={425} center start={c(4, 0.6)} tex={T`\text{smaller} = \text{common part} \times 3`} size={64} color={BLU} />
      <Eq x={960} y={600} center start={c(5, 0.4)} tex={T`\text{smaller} = \dfrac{3}{4} \times \text{bigger}`} size={80} color={BLU} />
    </>
  );
};

const Count2: SceneComponent = ({ scene }) => {
  const c = (i: number, t: number) => at(scene, i, t);
  const l3 = c(3, 0);
  const l4 = c(4, 0);
  return (
    <>
      {[1, 2, 3, 4, 5, 6, 7, 8].map((k, i) => (
        <Box key={k} x={60 + i * 150} y={135} w={130} h={84} start={c(0, 0.12 + i * 0.07)} color={AMB} size={54} pulse={k === 1 ? c(2, 0.1) : INF}>{12 * k}</Box>
      ))}
      <Label x={1290} y={138} start={c(0, 0.75)} size={64} color={AMB} center={false}>8 numbers</Label>
      <Label x={60} y={228} start={c(0, 0.6)} size={50} color={C.muted} center={false}>smaller = bigger ÷ 12</Label>
      <Label x={60} y={293} start={c(1, 0.12)} size={50} color={C.muted} center={false}>smaller = 3/4 of bigger</Label>
      {Array.from({ length: 25 }, (_, i) => (
        <Box key={i} x={60 + (i % 5) * 140} y={365 + Math.floor(i / 5) * 90} w={125} h={76} start={c(1, 0.08 + i * 0.022)} color={BLU} size={50} pulse={i === 2 ? c(2, 0.25) : INF}>{4 * (i + 1)}</Box>
      ))}
      <Label x={1200} y={380} start={c(1, 0.7)} end={l3} size={150} color={BLU} weight={900}>25</Label>
      <Label x={960} y={620} start={c(2, 0.45)} end={l4} size={56} color={C.ink} center={false}>12 with 1 and 12 with 9</Label>
      <Label x={960} y={690} start={c(2, 0.45)} end={l4} size={56} color={C.ink} center={false}>are different pairs</Label>
      <Eq x={960} y={350} start={c(3, 0.12)} end={l4} tex="8 + 25 = 33" size={84} />
      <Eq x={960} y={470} start={c(3, 0.5)} end={l4} tex={T`2 \times 33 = 66 \;\checkmark`} size={84} color={OK} />
      <Box x={900} y={350} w={940} h={190} start={l4} color={PUR} size={50} weight={800}>Pull out the GCD:<br />works for any multiplier</Box>
      <Box x={900} y={580} w={940} h={190} start={c(4, 0.45)} color={GRN} size={50} weight={800}>Primes: when the<br />multiplier factors easily</Box>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const c = (i: number, t: number) => at(scene, i, t);
  const rows: [string, string, string, number, number][] = [
    [T`8 + 25 = 33`, 'one order only', RED, c(0, 0.2), 275],
    [T`2 \times 25 = 50`, 'no 1 and 12', RED, c(1, 0.5), 395],
    [T`8 + 2 \times 25 = 58`, '1 and 12 not swapped', RED, c(2, 0.4), 515],
    [T`2 \times (25 + 25) = 100`, '25 GCDs for both families', RED, c(3, 0.35), 635],
  ];
  return (
    <>
      <ChoiceRow x={60} y={125} size={60} lit={[[0, c(0, 0)], [1, c(1, 0)], [2, c(2, 0)], [4, c(3, 0)]]} />
      {rows.map(([tex, note, col, st, y], i) => (
        <div key={i}>
          <Eq x={100} y={y} start={st} tex={tex} size={64} color={col} />
          <Label x={960} y={y + 4} start={st + 10} size={52} color={C.ink} center={false}>{note}</Label>
        </div>
      ))}
      <Box x={1560} y={398} w={260} h={80} start={c(1, 0.65)} color={AMB} fg={AMB} dashed size={46} dim={0.5}>1 and 12</Box>
      <Eq x={100} y={755} start={c(4, 0.3)} tex={T`12 \times 9 = 108 > 100 \;\times`} size={64} color={RED} />
      <Label x={960} y={759} start={c(4, 0.55)} size={52} color={C.ink} center={false}>stop at GCD 8</Label>
    </>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ x: number; y: number; w: number; size: number; mLim?: number; mEq?: number }> = ({ x, y, w, size, mLim = INF, mEq = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 36px 26px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontWeight: 800, textAlign: 'center', ...fadeUp(f, 0, 8) }}>
      <div style={{ fontSize: size, lineHeight: 1.4 }}>{mk(mLim, <>{ia} ≤ 90, {ib} ≤ 90</>)}</div>
      <div style={{ marginTop: 8, fontSize: size, lineHeight: 1.4 }}>{mk(mEq, <Tex tex={T`\operatorname{lcm}(a,b) = 18 \cdot \gcd(a,b)`} size={size} />)}</div>
      <div style={{ fontSize: size * 0.9, marginTop: 12, color: C.muted }}>How many ordered pairs?</div>
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => (
  <VCard x={210} y={150} w={1500} size={76} mLim={at(scene, 0, 0.5)} mEq={at(scene, 1, 0.25)} />
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VCard x={60} y={140} w={1200} size={60} />
    <Countdown scene={scene} seconds={5} x={1600} y={500} tick={TICK} />
  </>
);

const VarSol: SceneComponent = ({ scene }) => {
  const c = (i: number, t: number) => at(scene, i, t);
  const done = lineEnd(scene, 4);
  return (
    <>
      <Eq x={140} y={135} start={c(0, 0.45)} tex={T`1 \times 18`} size={72} />
      <Eq x={140} y={250} start={c(0, 0.65)} tex={T`2 \times 9`} size={72} />
      <Eq x={140} y={365} start={c(0, 0.85)} tex={T`3 \times 6`} size={72} />
      <Strike x={125} y={418} w={290} start={c(1, 0.5)} />
      <Eq x={140} y={500} start={c(1, 0.15)} tex={T`3 = \boxed{\textcolor{#ef4343}{3}} \times 1, \; 6 = \boxed{\textcolor{#ef4343}{3}} \times 2`} size={60} />
      <Chip x={140} y={610} start={c(1, 0.4)} color={RED} soft size={52}>both divide by 3</Chip>
      <Eq x={1000} y={135} start={c(2, 0.3)} tex={T`18 \times 5 = 90 \;\checkmark`} size={64} color={OK} />
      <Chip x={1560} y={137} start={c(2, 0.75)} color={AMB} size={50}>5 pairs</Chip>
      <Eq x={1000} y={255} start={c(3, 0.3)} tex={T`9 \times 10 = 90 \;\checkmark`} size={64} color={OK} />
      <Chip x={1560} y={257} start={c(3, 0.75)} color={BLU} size={50}>10 pairs</Chip>
      <Eq x={1000} y={380} start={c(4, 0.1)} tex="5 + 10 = 15" size={76} />
      <Eq x={1000} y={500} start={c(4, 0.45)} tex={T`2 \times 15 = 30`} size={76} />
      <Ans x={1000} y={640} start={done}>30</Ans>
      <Chime start={done} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const c = (i: number, t: number) => at(scene, i, t);
  const st = [c(0, 0.15), c(0, 0.35)];
  return (
    <>
      <Strip x={140} y={130} label="75 =" parts={[['25', PUR], ['3', GRN]]} start={st[0]} starts={[st[0], st[0] + 8]} />
      <Strip x={140} y={260} label="100 =" parts={[['25', PUR], ['4', GRN]]} start={st[1]} starts={[st[1], st[1] + 8]} />
      <Label x={960} y={385} start={c(0, 0.7)} size={54} color={C.ink}>no shared factor bigger than 1</Label>
      <Label x={960} y={445} start={c(1, 0.15)} size={54} color={GRN} weight={900}>leftover × leftover = how many times bigger the LCM is</Label>
      <Eq x={960} y={510} center start={c(1, 0.6)} tex={T`3 \times 4 = 12`} size={88} />
      {[['↗', 'scale up', PUR], ['≤', 'stay within the limit', RED], ['⇄', 'both orders', BLU]].map(([ic, t, col], i) => (
        <Box key={t} x={60 + i * 610} y={680} w={580} h={130} start={c(2, 0.1 + i * 0.28)} color={col} size={50} weight={800}>
          <span><span style={{ color: col, marginRight: 14, fontWeight: 900 }}>{ic}</span>{t}</span>
        </Box>
      ))}
      <SignOff start={c(3, 0.1)} text="Keep that pencil moving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-pull': Pull,
  'sol1-split': Split,
  'sol1-count': Count,
  'sol1-answer': Answer,
  'sol2-primes': Primes,
  'sol2-count': Count2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-sol': VarSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): two number tiles and the secret test. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Think', <span key="u">It&apos;s <span style={{ color: RED }}>33</span>?</span>]}>
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 30 }}>
      <div style={{ display: 'flex', gap: 30 }}>
        <div style={{ background: '#fff', border: `8px solid ${PUR}`, borderRadius: 36, width: 270, height: 230, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 110, fontWeight: 900, boxShadow: '0 8px 30px rgba(30,40,80,0.12)' }}>75</div>
        <div style={{ background: '#fff', border: `8px solid ${PUR}`, borderRadius: 36, width: 270, height: 230, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 110, fontWeight: 900, boxShadow: '0 8px 30px rgba(30,40,80,0.12)' }}>100</div>
      </div>
      <div style={{ whiteSpace: 'nowrap', fontSize: 66, fontWeight: 900, color: C.ink }}>LCM = 12 × GCD</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
