import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-factor-friends-of-ninety';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const VT = 'rgba(123, 97, 255, 0.16)';
const AMB = C.amber;
const RED = C.red;
const MET = '#8d9ab3';
const NEU = '#e8eaf1';

const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;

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
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number; base?: boolean }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF, base = false,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: base ? 'baseline' : 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 48, center = false, soft = false, children,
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


const GOLD = '#d99a00';
const GOLD_SOFT = 'rgba(217, 154, 0, 0.16)';
const BLU = '#2d9cdb';
const endOf = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 10;

// ---------- number cards ----------
const NumCard: React.FC<{ x: number; y: number; w?: number; h?: number; num: string; fs?: number; rot?: number; start?: number; color?: string; still?: boolean; end?: number; fill?: string; dashed?: boolean }> = ({
  x, y, w = 190, h = 150, num, fs = 90, rot = 0, start = 0, color = GRN, still = false, end = INF, fill = '#fff', dashed = false,
}) => {
  const f = useCurrentFrame();
  if ((!still && f < start) || f >= end) return null;
  const sc = still ? 1 : Math.min(1.06, pop(f, start));
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: fill, border: `8px ${dashed ? 'dashed' : 'solid'} ${color}`, borderRadius: 26, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: fs, fontWeight: 900, color: C.ink,
      opacity: (still ? 1 : ease(f, start, 6)) * (1 - ease(f, end - 7, 7)), transform: `rotate(${rot}deg) scale(${sc})`, boxShadow: '0 6px 18px rgba(30,40,80,0.12)' }}>{num}</div>
  );
};

// ---------- question card and choices ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; n?: string }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, n = '90' }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      How many whole numbers {mk(m1, `from 1 to ${n}`)} {mk(m2, 'share a common factor greater than 1')} with {n}?
    </div>
  );
};
const CHOICES = ['24', '45', '63', '66', '93'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * interpolate(f, [pulses[i], pulses[i] + 26], [0, 1], clamp));
        const green = i === 3 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 28px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : MET, fontSize: size * 0.8 }}>{'ABCDE'[i]}</span> {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => (
  <>
    <NumCard x={330} y={250} w={400} h={310} num="90" fs={200} start={0} />
    <Label x={530} y={600} start={10} size={56} color={GRN}>the team captain</Label>
    <NumCard x={900} y={200} num="6" rot={-6} start={14} color={MET} />
    <NumCard x={1170} y={300} num="7" rot={5} start={20} color={MET} />
    <NumCard x={1440} y={200} num="15" rot={-4} start={26} color={MET} />
    <NumCard x={1000} y={500} num="22" rot={4} start={32} color={MET} />
    <NumCard x={1320} y={540} num="49" rot={-5} start={38} color={MET} />
    <Chip x={960} y={700} center start={at(scene, 0, 0.7)} color={VIO} size={72}>How many?</Chip>
  </>
);

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = [0, 1, 2, 3, 4].map((k) => at(scene, 3, 0.1 + k * 0.17));
  return (
    <>
      <NumCard x={90} y={200} w={190} h={150} num="90" start={0} />
      <QCard x={330} y={180} w={1530} sz={50} m1={at(scene, 1, 0.75)} m2={at(scene, 2, 0.1)} />
      <ChoiceRow x={120} y={560} size={60} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  return (
    <>
      <QCard w={1800} sz={44} y={150} />
      <ChoiceRow x={60} y={330} size={48} />
      <Win from={0} to={L2}>
        <EqSplit x={100} y={470} size={72} parts={[[T`15 =`, 4], [T`\textcolor{#0cc281}{5} \cdot 3`, at(scene, 0, 0.25)]]} />
        <EqSplit x={100} y={590} size={72} parts={[[T`90 =`, 4], [T`\textcolor{#0cc281}{5} \cdot 18`, at(scene, 0, 0.45)]]} />
        <Chip x={800} y={530} start={at(scene, 0, 0.62)} color={OK} size={56}>shared 5 ✓ counts!</Chip>
      </Win>
      <Win from={L2} to={INF}>
        <EqSplit x={100} y={470} size={72} parts={[[T`7 =`, L2], [T`7 \cdot \textcolor{#8d9ab3}{1}`, at(scene, 1, 0.15)]]} />
        <EqSplit x={100} y={590} size={72} parts={[[T`90 =`, L2], [T`90 \cdot \textcolor{#8d9ab3}{1}`, at(scene, 1, 0.3)]]} />
        <Chip x={800} y={530} start={at(scene, 1, 0.5)} color={MET} soft size={56}>shared: only 1 ✗</Chip>
      </Win>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={170} />
    <ChoiceRow x={60} y={440} size={48} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: factor tree, tags ----------
const TreeNode: React.FC<{ x: number; y: number; n: string; start: number; prime?: boolean }> = ({ x, y, n, start, prime }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x - 55, top: y - 55, width: 110, height: 110, boxSizing: 'border-box', borderRadius: '50%', background: prime ? GRN : '#fff', color: prime ? '#fff' : C.ink, border: `7px solid ${GRN}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, opacity: ease(f, start, 6), transform: `scale(${Math.min(1.1, pop(f, start))})` }}>{n}</div>
  );
};
const Flip: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  const ln = (x1: number, y1: number, x2: number, y2: number, s: number) => (
    <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={MET} strokeWidth={6} opacity={ease(f, s, 8)} />
  );
  const t = [at(scene, 0, 0.08), at(scene, 0, 0.2), at(scene, 0, 0.35), at(scene, 0, 0.5)];
  const tags: [string, string, number][] = [['multiple of 2', VIO, at(scene, 1, 0.3)], ['multiple of 3', AMB, at(scene, 1, 0.5)], ['multiple of 5', BLU, at(scene, 1, 0.75)]];
  return (
    <>
      <Win from={0} to={L3}>
        <svg width={1920} height={860} style={{ position: 'absolute', left: 0, top: 0 }}>
          {ln(500, 200, 400, 330, t[0])}{ln(500, 200, 600, 330, t[0])}{ln(600, 330, 520, 460, t[1])}{ln(600, 330, 700, 460, t[1])}{ln(700, 460, 620, 590, t[2])}{ln(700, 460, 780, 590, t[2])}
        </svg>
        <TreeNode x={500} y={200} n="90" start={0} />
        <TreeNode x={400} y={330} n="2" start={t[0]} prime />
        <TreeNode x={600} y={330} n="45" start={t[0]} />
        <TreeNode x={520} y={460} n="3" start={t[1]} prime />
        <TreeNode x={700} y={460} n="15" start={t[1]} />
        <TreeNode x={620} y={590} n="3" start={t[2]} prime />
        <TreeNode x={780} y={590} n="5" start={t[2]} prime />
      </Win>
      <Win from={0} to={L4}>
        <EqSplit x={1000} y={170} size={64} parts={[[T`90 =`, at(scene, 0, 0.25)], [T`2`, at(scene, 0, 0.5)], [T`\cdot 3`, at(scene, 0, 0.65)], [T`\cdot 3`, at(scene, 0, 0.78)], [T`\cdot 5`, at(scene, 0, 0.9)]]} />
        {tags.map(([txt, col, s], i) => (
          <Chip key={txt} x={1000} y={330 + i * 100} start={s} color={col} size={52}>{txt}</Chip>
        ))}
      </Win>
      <Win from={L3} to={L4}>
        <svg width={1920} height={860} style={{ position: 'absolute', left: 0, top: 0 }}>
          <line x1={1380} y1={365} x2={1530} y2={470} stroke={VIO} strokeWidth={8} opacity={ease(f, L3 + 20, 10)} />
          <line x1={1380} y1={465} x2={1530} y2={490} stroke={AMB} strokeWidth={8} opacity={ease(f, L3 + 30, 10)} />
        </svg>
        <NumCard x={1530} y={420} w={170} h={140} num="6" start={L3 + 10} color={RED} />
        <Label x={1615} y={590} start={L3 + 40} size={48} color={RED}>in two groups</Label>
      </Win>
      <Win from={L4} to={INF}>
        <Label x={960} y={190} start={L4} size={64} color={C.ink}>the numbers 1 to 90</Label>
        <div style={{ position: 'absolute', left: 200, top: 290, width: 1130, height: 130, boxSizing: 'border-box', background: VT, border: `6px solid ${VIO}`, borderRadius: '24px 0 0 24px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, color: VIO, opacity: ease(f, L4 + 6, 10) }}>shares a prime: ?</div>
        <div style={{ position: 'absolute', left: 1330, top: 290, width: 390, height: 130, boxSizing: 'border-box', background: 'rgba(12,194,129,0.16)', border: `6px solid ${GRN}`, borderRadius: '0 24px 24px 0', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 44, fontWeight: 900, color: GRN, opacity: ease(f, L4 + 26, 10) }}>shares none</div>
        <Chip x={960} y={540} center start={L4 + 40} color={GRN} size={60}>count these, then subtract</Chip>
      </Win>
    </>
  );
};

// ---------- solution 1: blocks of thirty ----------
const GX = 200, GY = 180, CW = 112, CH = 110;
const SURV = [1, 7, 11, 13, 17, 19, 23, 29];
const Grid: React.FC<{ base: number; evenAt: number; threeAt: number; fiveAt: number; glow: number[] }> = ({ base, evenAt, threeAt, fiveAt, glow }) => {
  const f = useCurrentFrame();
  return (
    <>
      {Array.from({ length: 30 }, (_, k) => {
        const n = base + k + 1;
        const col = f >= evenAt && n % 2 === 0 ? VIO : f >= threeAt && n % 3 === 0 ? AMB : f >= fiveAt && n % 5 === 0 ? BLU : null;
        const si = SURV.indexOf(k + 1);
        const g = si >= 0 && f >= glow[si];
        const gp = g ? Math.min(1.12, pop(f, glow[si])) : 1;
        return (
          <div key={k} style={{ position: 'absolute', left: GX + (k % 10) * CW, top: GY + Math.floor(k / 10) * CH, width: CW - 8, height: CH - 8, boxSizing: 'border-box', borderRadius: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900,
            background: g ? GOLD_SOFT : col ? `${col}33` : '#fff', border: `5px solid ${g ? GOLD : col ?? '#cfd4e2'}`, color: col ? MET : C.ink, transform: `scale(${gp})`, textDecoration: col ? 'line-through' : 'none' }}>{n}</div>
        );
      })}
    </>
  );
};
const Block: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  const glow = SURV.map((_, k) => at(scene, 1, 0.1 + k * 0.09));
  const cnt = glow.filter((g) => f >= g).length;
  const e1 = at(scene, 0, 0.4), t1 = at(scene, 0, 0.62), f1 = at(scene, 0, 0.82);
  return (
    <>
      <Win from={0} to={L3}>
        <Grid base={0} evenAt={e1} threeAt={t1} fiveAt={f1} glow={glow} />
        <Label x={GX + 560} y={110} start={0} size={50} color={MET}>1 to 30</Label>
        <Chip x={1380} y={190} start={e1} color={VIO} size={46}>evens</Chip>
        <Chip x={1380} y={280} start={t1} color={AMB} size={46}>multiples of 3</Chip>
        <Chip x={1380} y={370} start={f1} color={BLU} size={46}>multiples of 5</Chip>
        {cnt > 0 && <Label x={1380} y={500} center={false} start={glow[0]} size={72} color={GOLD}>{cnt} left</Label>}
      </Win>
      <Win from={L3} to={L4}>
        <div style={{ transform: `translateY(${(1 - ease(f, L3, 18)) * -80}px)` }}>
          <Grid base={30} evenAt={L3 + 24} threeAt={L3 + 36} fiveAt={L3 + 48} glow={SURV.map((_, k) => L3 + 70 + k * 6)} />
        </div>
        <Label x={GX + 560} y={110} start={L3} size={50} color={MET}>31 to 60</Label>
        <Chip x={1380} y={230} start={L3 + 12} color={GRN} size={52}>+ 30</Chip>
        <Chip x={1380} y={340} start={L3 + 70} color={GRN} soft size={46}>same pattern</Chip>
        <Label x={1380} y={470} center={false} start={L3 + 120} size={72} color={GOLD}>8 again</Label>
      </Win>
      <Win from={L4} to={INF}>
        {[['1 to 30', 0], ['31 to 60', 1], ['61 to 90', 2]].map(([lab, k], i) => (
          <div key={i}>
            <div style={{ position: 'absolute', left: 200 + (k as number) * 510, top: 230, width: 490, height: 150, boxSizing: 'border-box', border: `6px solid ${GRN}`, borderRadius: 24, background: 'rgba(12,194,129,0.12)', opacity: ease(f, L4 + 8 + i * 14, 10), display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 800, color: C.ink }}>
              {lab}<span style={{ fontSize: 64, fontWeight: 900, color: GOLD }}>8 left</span>
            </div>
          </div>
        ))}
        <EqSplit x={960} y={470} center size={120} parts={[[T`3 \times 8`, at(scene, 3, 0.5)], [T`= 24`, at(scene, 3, 0.68)]]} />
      </Win>
    </>
  );
};

const Answer: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const end = endOf(scene, 1);
  return (
    <>
      <Win from={0} to={L2}>
        <EqSplit x={960} y={290} center size={130} parts={[[T`90 - 24 =`, 6], [T`?`, at(scene, 0, 0.8)]]} />
      </Win>
      <Win from={L2} to={INF}>
        <EqSplit x={960} y={200} center size={130} parts={[[T`90 - 24 =`, L2], [T`66`, L2 + 14]]} lastColor={OK} />
        <ChoiceRow x={300} y={470} size={64} greenAt={L2 + 20} start={L2} />
      </Win>
      <Confetti x={1560} y={300} start={end} seed={3} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: keep a fraction ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [L1, L2, L3, L4, L5, L6] = [0, 1, 2, 3, 4, 5].map((i) => at(scene, i));
  const w = interpolate(f, [L2 + 6, L2 + 30, L3 + 6, L3 + 30, L4 + 6, L4 + 30], [1520, 760, 760, 507, 507, 405], clamp);
  const num = f < L2 ? '90' : f < L3 ? '45' : f < L4 ? '30' : '24';
  const sub = f < L2 ? '' : f < L3 ? 'odd numbers' : f < L4 ? 'odd, not of 3' : 'not of 2, 3 or 5';
  return (
    <>
      <Win from={0} to={L5}>
        <div style={{ position: 'absolute', left: 200, top: 180, width: 1520, height: 120, boxSizing: 'border-box', border: `5px dashed #cfd4e2`, borderRadius: 24 }} />
        <div style={{ position: 'absolute', left: 200, top: 180, width: w, height: 120, boxSizing: 'border-box', background: 'rgba(12,194,129,0.2)', border: `6px solid ${GRN}`, borderRadius: 24, display: 'flex', alignItems: 'center', paddingLeft: 36, fontSize: 72, fontWeight: 900, color: C.ink, opacity: ease(f, 0, 8) }}>{num}</div>
        {sub && <Label x={200} center={false} y={310} start={f < L3 ? L2 : f < L4 ? L3 : L4} size={52} color={MET}>{sub}</Label>}
        <EqSplit x={200} y={480} size={64} parts={[[T`90 \times \dfrac{1}{2} = 45`, at(scene, 1, 0.55)]]} />
        <EqSplit x={740} y={480} size={64} parts={[[T`45 \times \dfrac{2}{3} = 30`, at(scene, 2, 0.7)]]} />
        <EqSplit x={1280} y={480} size={64} parts={[[T`30 \times \dfrac{4}{5} = 24`, at(scene, 3, 0.7)]]} />
      </Win>
      <Win from={L5} to={INF}>
        <EqSplit x={960} y={230} center size={130} parts={[[T`90 - 24 =`, L5 + 4], [T`66`, at(scene, 4, 0.55)]]} lastColor={OK} />
        <Chip x={960} y={560} center start={L6} color={GRN} size={54}>best when 2, 3 and 5 all divide the last number</Chip>
      </Win>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [L1, L2, L3, L4, L5, L6, L7, L8] = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => at(scene, i));
  const circ = (cx: number, cy: number, r: number, col: string, s: number, lab: string, lx: number, ly: number) => (
    <>
      <div style={{ position: 'absolute', left: cx - r, top: cy - r, width: 2 * r, height: 2 * r, boxSizing: 'border-box', borderRadius: '50%', border: `7px solid ${col}`, background: `${col}22`, opacity: ease(f, s, 10) }} />
      <Label x={lx} y={ly} start={s} size={56} color={col}>{lab}</Label>
    </>
  );
  return (
    <>
      <Win from={0} to={L2}>
        <Chip x={100} y={170} start={4} color={RED} soft size={60}>A 24 ✗</Chip>
        <Label x={960} y={290} start={L1 + 10} size={50} color={MET}>the numbers 1 to 90</Label>
        <div style={{ position: 'absolute', left: 200, top: 360, width: 1115, height: 130, boxSizing: 'border-box', background: VT, border: `6px solid ${VIO}`, borderRadius: '24px 0 0 24px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, color: VIO, opacity: ease(f, L1 + 14, 10) }}>shares a prime</div>
        <div style={{ position: 'absolute', left: 1315, top: 360, width: 405, height: 130, boxSizing: 'border-box', background: 'rgba(239,67,67,0.14)', border: `6px solid ${RED}`, borderRadius: '0 24px 24px 0', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, color: RED, opacity: ease(f, L1 + 40, 10) }}>none: 24</div>
        <Label x={960} y={560} start={L1 + 70} size={54} color={RED}>that is the opposite count</Label>
      </Win>
      <Win from={L2} to={L3}>
        <Chip x={100} y={170} start={L2 + 4} color={RED} soft size={60}>B 45 ✗</Chip>
        <Label x={100} y={300} center={false} start={L2 + 10} size={56} color={C.ink}>evens only: 2, 4, 6, 8, …</Label>
        {[3, 5, 9, 15].map((n, i) => (
          <NumCard key={n} x={300 + i * 260} y={440} w={190} h={150} num={String(n)} start={at(scene, 1, 0.45) + i * 14} color={RED} dashed />
        ))}
        <Label x={960} y={640} start={at(scene, 1, 0.5)} size={52} color={RED}>they share a factor too, but were missed</Label>
      </Win>
      <Win from={L3} to={L4}>
        <Chip x={100} y={170} start={L3 + 4} color={RED} soft size={60}>E 93 ✗</Chip>
        <EqSplit x={960} y={360} center base size={84} parts={[[T`\underbrace{45}_{\text{evens}}`, at(scene, 2, 0.3)], [T`+ \underbrace{30}_{\text{of } 3}`, at(scene, 2, 0.5)], [T`+ \underbrace{18}_{\text{of } 5}`, at(scene, 2, 0.7)], [T`= 93`, at(scene, 2, 0.88)]]} />
      </Win>
      <Win from={L4} to={L5}>
        <Chip x={100} y={170} start={L4 + 4} color={RED} soft size={60}>E 93 ✗</Chip>
        <EqSplit x={100} y={330} size={120} parts={[[T`93 > 90`, L4 + 8]]} color={RED} />
        {circ(1260, 440, 190, VIO, L4 + 30, 'evens', 1170, 200)}
        {circ(1470, 440, 190, AMB, L4 + 30, 'of 3', 1560, 200)}
        <NumCard x={1305} y={400} w={110} h={90} num="6" fs={56} start={L4 + 60} color={RED} />
        <Label x={1365} y={680} start={L4 + 70} size={52} color={RED}>6 is in two groups</Label>
      </Win>
      <Win from={L5} to={L6}>
        <Chip x={100} y={170} start={L5 + 4} color={RED} soft size={60}>C 63 ✗</Chip>
        <EqSplit x={960} y={340} center size={100} parts={[[T`93 - ? - ? - ? = 63`, L5 + 8]]} />
        {['in 2 and 3', 'in 2 and 5', 'in 3 and 5'].map((t, i) => (
          <Chip key={t} x={360 + i * 450} y={560} center start={L5 + 30 + i * 22} color={GOLD} soft size={52}>{t}</Chip>
        ))}
      </Win>
      <Win from={L6} to={L7}>
        <Chip x={100} y={170} start={L6 + 4} color={RED} soft size={60}>C 63 ✗</Chip>
        <EqSplit x={960} y={340} center base size={84} parts={[[T`93 - \underbrace{15}_{\text{of } 6}`, at(scene, 5, 0.15)], [T`- \underbrace{9}_{\text{of } 10}`, at(scene, 5, 0.45)], [T`- \underbrace{6}_{\text{of } 15}`, at(scene, 5, 0.7)], [T`= 63`, at(scene, 5, 0.9)]]} />
      </Win>
      <Win from={L7} to={L8}>
        <Chip x={100} y={170} start={L7 + 4} color={RED} soft size={60}>C 63 ✗</Chip>
        {circ(1200, 330, 190, VIO, L7 + 6, '2', 1050, 130)}
        {circ(1360, 330, 190, AMB, L7 + 6, '3', 1500, 130)}
        {circ(1280, 470, 190, BLU, L7 + 6, '5', 1280, 690)}
        <div style={{ position: 'absolute', left: 1280 - 22, top: 390 - 22, width: 44, height: 44, borderRadius: '50%', background: GOLD, opacity: ease(f, L7 + 20, 10) }} />
        <svg width={1920} height={860} style={{ position: 'absolute', left: 0, top: 0 }}>
          <line x1={1010} y1={590} x2={1275} y2={400} stroke={GOLD} strokeWidth={6} opacity={ease(f, L7 + 20, 10)} />
        </svg>
        <Chip x={840} y={600} center start={L7 + 20} color={GOLD} size={56}>30 · 60 · 90</Chip>
        <EqSplit x={100} y={300} size={110} parts={[[T`+3`, at(scene, 6, 0.4)], [T`-3`, at(scene, 6, 0.65)], [T`= 0`, at(scene, 6, 0.85)]]} />
      </Win>
      <Win from={L8} to={INF}>
        <Chip x={100} y={170} start={L8 + 4} color={RED} soft size={60}>C 63 ✗</Chip>
        <EqSplit x={960} y={330} center size={130} parts={[[T`63 + 3 =`, L8 + 8], [T`66`, at(scene, 7, 0.55)]]} lastColor={OK} />
      </Win>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={175} start={0} color={GRN} size={56}>Your turn!</Chip>
    <NumCard x={760} y={560} w={400} h={230} num="140" fs={150} start={at(scene, 0, 0.6)} />
    <QCard n="140" w={1800} sz={56} y={290} m1={at(scene, 0, 0.7)} m2={at(scene, 1, 0.1)} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={175} start={0} color={GRN} size={50}>Your turn!</Chip>
    <QCard n="140" w={1240} sz={48} y={260} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L4 = at(scene, 3), L5 = at(scene, 4);
  const end = endOf(scene, 4);
  return (
    <>
      <EqSplit x={100} y={170} size={64} parts={[[T`140 =`, 6], [T`2`, at(scene, 0, 0.35)], [T`\cdot 2`, at(scene, 0, 0.45)], [T`\cdot 5`, at(scene, 0, 0.55)], [T`\cdot 7`, at(scene, 0, 0.65)]]} />
      <Chip x={1100} y={175} start={at(scene, 0, 0.8)} color={GRN} soft size={52}>primes 2, 5, 7</Chip>
      <EqSplit x={100} y={290} size={54} parts={[[T`140 \times \dfrac{1}{2} =`, at(scene, 1, 0.1)], [T`70`, at(scene, 1, 0.75)]]} />
      <EqSplit x={100} y={450} size={54} parts={[[T`70 \times \dfrac{4}{5} =`, at(scene, 2, 0.05)], [T`56`, at(scene, 2, 0.45)]]} />
      <EqSplit x={100} y={610} size={54} parts={[[T`56 \times \dfrac{6}{7} =`, at(scene, 2, 0.5)], [T`48`, at(scene, 2, 0.92)]]} />
      <Win from={L4} to={L5}>
        <EqSplit x={1000} y={430} size={84} parts={[[T`140 - 48 =`, L4 + 4], [T`?`, at(scene, 3, 0.7)]]} />
      </Win>
      <Win from={L5} to={INF}>
        <EqSplit x={1000} y={430} size={84} parts={[[T`140 - 48 =`, L5], [T`92`, L5 + 8]]} lastColor={OK} />
        <Confetti x={1560} y={730} start={end} seed={9} />
        <Badge x={1560} y={730} value="92" start={end} />
      </Win>
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const m = at(scene, 1, 0.55);
  const slide = ease(f, m - 20, 20);
  return (
    <>
      <Win from={0} to={L2}>
        <Label x={960} y={190} start={4} size={64} weight={900}>all the numbers</Label>
        <div style={{ position: 'absolute', left: 200, top: 290, width: 1115, height: 130, boxSizing: 'border-box', background: 'rgba(12,194,129,0.16)', border: `6px solid ${GRN}`, borderRadius: '24px 0 0 24px', opacity: ease(f, 10, 10) }} />
        <div style={{ position: 'absolute', left: 1315, top: 290, width: 405, height: 130, boxSizing: 'border-box', background: 'rgba(239,67,67,0.14)', border: `6px solid ${RED}`, borderRadius: '0 24px 24px 0', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, color: RED, opacity: ease(f, at(scene, 0, 0.35), 10) }}>opposite</div>
        <EqSplit x={960} y={520} center size={100} parts={[[T`\text{all} - \text{opposite}`, at(scene, 0, 0.55)]]} />
      </Win>
      <Win from={L2} to={L3}>
        <EqSplit x={960} y={200} center size={84} parts={[[T`90 =`, L2 + 4], [T`2 \cdot 3 \cdot 3 \cdot 5`, L2 + 14]]} />
        <Chip x={420} y={420} start={L2 + 30} color={VIO} size={64}>2</Chip>
        <Chip x={640 + slide * 120} y={420} start={L2 + 38} color={AMB} size={64}>3</Chip>
        {f < m + 8 && <Chip x={840 - slide * 80} y={420} start={L2 + 46} end={m + 8} color={AMB} size={64}>3</Chip>}
        <Chip x={1060 - slide * 80} y={420} start={L2 + 54} color={BLU} size={64}>5</Chip>
        <Label x={960} y={600} start={m} size={56} color={GRN}>one tag for each prime</Label>
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="Happy factor hunting!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-flip': Flip,
  'sol1-block': Block,
  'sol1-answer': Answer,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: import('../../lib/Explainer').Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the captain card 90 with unmarked number cards around it. No answer, no counts.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Who Joins', 'the', <span key="t" style={{ color: RED }}>Team?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 560 }}>
      <NumCard x={190} y={140} w={360} h={270} num="90" fs={190} still />
      <NumCard x={0} y={10} w={170} h={130} num="6" fs={80} rot={-8} still color={MET} />
      <NumCard x={470} y={0} w={170} h={130} num="7" fs={80} rot={6} still color={MET} />
      <NumCard x={0} y={290} w={170} h={130} num="15" fs={80} rot={5} still color={MET} />
      <NumCard x={60} y={440} w={170} h={130} num="22" fs={80} rot={-5} still color={MET} />
      <NumCard x={490} y={440} w={170} h={130} num="49" fs={80} rot={6} still color={MET} />
    </div>
  </ThumbFrame>
);

export type { Scene };
