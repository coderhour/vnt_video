import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-evens-no-spaces';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const INF = 1e9;
const GRN = '#0cc281';
const VIO = '#7b61ff';
const AMB = '#f5a524';
const BLU = '#2f80ed';
const RED = C.red;
const OK = C.green;
const LEN_COL = [GRN, GRN, VIO, AMB, BLU]; // by digit count of the number
const endOf = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames;

// ---------- building blocks ----------
const Show: React.FC<{ x: number; y: number; from: number; to?: number; size?: number; color?: string; center?: boolean; weight?: number; children: React.ReactNode }> = ({
  x, y, from, to = INF, size = 56, color = C.ink, center = false, weight = 800, children,
}) => {
  const f = useCurrentFrame();
  if (f < from || f >= to) return null;
  const p = ease(f, from, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(${center ? '-50%' : '0'}, ${(1 - p) * 14}px)`, whiteSpace: 'nowrap', fontSize: size, fontWeight: weight, color, lineHeight: 1.2, opacity: p * (1 - ease(f, to - 7, 7)) }}>{children}</div>
  );
};

const Chip: React.FC<{ x: number; y: number; from: number; to?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, from, to = INF, color, size = 52, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < from || f >= to) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${pop(f, from)})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, from, 6) * (1 - ease(f, to - 7, 7)), whiteSpace: 'nowrap',
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * (1 - ease(f, to - 8, 8)) }}>{children}</div>;
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; color: string; from: number; to?: number }> = ({ x, y, w, h, color, from, to = INF }) => (
  <Win from={from} to={to}>
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }} />
  </Win>
);

const Badge: React.FC<{ x: number; y: number; value: string; sub: string; start: number; chime: number }> = ({ x, y, value, sub, start, chime }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <>
      <div style={{ position: 'absolute', left: x - 130, top: y - 130, width: 260, height: 260, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, start)})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>
        <div style={{ fontSize: value.length > 3 ? 96 : 120, fontWeight: 900, lineHeight: 1 }}>{value}</div>
        <div style={{ fontSize: 48, fontWeight: 900, lineHeight: 1.1 }}>{sub}</div>
      </div>
      <Sequence from={chime} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
    </>
  );
};

/** "digits used" counter pill, top right. steps: value from a frame on. */
const Counter: React.FC<{ steps: { from: number; v: string }[] }> = ({ steps }) => {
  const f = useCurrentFrame();
  const cur = [...steps].reverse().find((s) => f >= s.from);
  if (!cur) return null;
  const i = steps.indexOf(cur);
  return (
    <div style={{ position: 'absolute', left: 1390, top: 128, whiteSpace: 'nowrap', background: '#fff', border: `4px solid ${VIO}`, borderRadius: 999, padding: '6px 26px', fontSize: 44, fontWeight: 900, color: C.ink, transform: `scale(${i === 0 ? pop(f, cur.from) : 1 + 0.08 * (1 - ease(f, cur.from, 10))})`, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      so far <span style={{ color: VIO }}>{cur.v}</span>
    </div>
  );
};

// ---------- the ribbon of digit tiles ----------
type SeqItem = { d: string; num: number; len: number; pos: number };
const SEQ: SeqItem[] = [];
for (let k = 1; k <= 120; k++) { const s = String(2 * k); for (let p = 0; p < s.length; p++) SEQ.push({ d: s[p], num: 2 * k, len: s.length, pos: p }); }

type Lit = { spots: number[]; from: number; to?: number; color?: string };
const Ribbon: React.FC<{ x: number; y: number; w: number; n: number; first?: number; scroll?: number; spots?: boolean; bk?: (num: number) => number; lit?: Lit[]; start?: number; size?: number }> = ({
  x, y, w, n, first = 1, scroll = 0, spots = false, bk = () => -100, lit = [], start = 0, size = 44,
}) => {
  const f = useCurrentFrame();
  const h = Math.round(w * 1.15);
  const i0 = Math.max(0, first - 1 - 4), i1 = first - 1 + n + 2;
  const items: React.ReactNode[] = [];
  for (let i = i0; i < i1 && i < SEQ.length; i++) {
    const e = SEQ[i];
    const lx = (i - (first - 1) - scroll) * w;
    const p = ease(f, start + Math.max(0, i - (first - 1)) * 2, 10);
    const li = lit.find((l) => l.spots.includes(i + 1) && f >= l.from && f < (l.to ?? INF));
    items.push(
      <div key={'t' + i} style={{ position: 'absolute', left: lx + 5, top: 0, width: w - 10, height: h, boxSizing: 'border-box', borderRadius: w * 0.18, background: LEN_COL[e.len], color: '#fff', fontSize: w * 0.58, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: p,
        transform: `scale(${(0.85 + 0.15 * p) * (li ? 1.1 : 1)})`, border: li ? `7px solid ${li.color ?? '#ffd24a'}` : 'none', boxShadow: li ? `0 0 0 6px ${(li.color ?? '#ffd24a')}55` : '0 4px 10px rgba(30,40,80,0.12)', zIndex: li ? 2 : 1 }}>{e.d}</div>,
    );
    if (e.pos === 0) {
      const b = ease(f, bk(e.num), 10);
      if (b > 0) items.push(<div key={'b' + i} style={{ position: 'absolute', left: lx + 8, top: h + 10, width: e.len * w - 16, height: 16, boxSizing: 'border-box', borderLeft: `6px solid ${LEN_COL[e.len]}`, borderRight: `6px solid ${LEN_COL[e.len]}`, borderBottom: `6px solid ${LEN_COL[e.len]}`, opacity: b }} />);
    }
    if (spots) items.push(<div key={'s' + i} style={{ position: 'absolute', left: lx, top: h + 34, width: w, textAlign: 'center', fontSize: size, fontWeight: 800, color: C.muted, opacity: p }}>{i + 1}</div>);
  }
  return <div style={{ position: 'absolute', left: x, top: y, width: n * w, height: h + (spots ? 100 : 40), overflow: 'hidden' }}>{items}</div>;
};

/** A row of loose digit tiles (answer digits, the 146th number...). */
const Tiles: React.FC<{ x: number; y: number; w: number; txt: string[]; color: string; from: number; to?: number; lit?: number; litFrom?: number; reveal?: number }> = ({ x, y, w, txt, color, from, to = INF, lit = -1, litFrom = from, reveal = from }) => {
  const f = useCurrentFrame();
  if (f < from || f >= to) return null;
  const h = Math.round(w * 1.15);
  return (
    <>
      {txt.map((t, i) => {
        const isLit = i === lit && f >= litFrom;
        return (
          <div key={i} style={{ position: 'absolute', left: x + i * w, top: y, width: w - 10, height: h, boxSizing: 'border-box', borderRadius: w * 0.18, background: color, color: '#fff', fontSize: w * 0.58, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, from + i * 2) * (isLit ? 1.1 : 1)})`,
            border: isLit ? '7px solid #ffd24a' : 'none', boxShadow: isLit ? '0 0 0 6px #ffd24a55' : '0 4px 10px rgba(30,40,80,0.12)' }}>{f >= reveal ? t : '?'}</div>
        );
      })}
    </>
  );
};

const Row: React.FC<{ x: number; y: number; from: number; to?: number; size?: number; color?: string; strike?: number; children: React.ReactNode }> = ({ x, y, from, to = INF, size = 58, color = C.ink, strike = INF, children }) => {
  const f = useCurrentFrame();
  const s = ease(f, strike, 12);
  return (
    <Show x={x} y={y} from={from} to={to} size={size} color={s > 0.5 ? '#9aa0b4' : color}>
      <span style={{ position: 'relative' }}>
        {children}
        {s > 0 && <span style={{ position: 'absolute', left: 0, top: '52%', width: `${s * 100}%`, height: 8, borderRadius: 4, background: RED }} />}
      </span>
    </Show>
  );
};

const Q = 'Which number contains the 2026th digit?';
const CHOICES = [['A', '1244'], ['B', '1288'], ['C', '1290'], ['D', '1292'], ['E', '1386']];

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Show x={960} y={150} from={5} center size={70}>even numbers, no spaces</Show>
      <Ribbon x={120} y={330} w={112} n={11} scroll={2.6 * ease(f, 10, 140)} bk={() => 0} />
      <Chip x={1450} y={400} from={at(scene, 0, 0.55)} color={RED} size={64}>2026th?</Chip>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  return (
    <>
      <Ribbon x={120} y={120} w={96} n={13} bk={() => 0} lit={[{ spots: [1, 2, 3, 4, 5, 6, 7, 8], from: at(scene, 2, 0.2), to: at(scene, 3, 0) }]} />
      <Chip x={1450} y={150} from={0} color={RED} size={52}>2026th?</Chip>
      <Show x={120} y={330} from={5} size={54}>Even numbers, in order, no spaces:</Show>
      <Show x={120} y={415} from={5} size={64}>2, 4, 6, 8, 10, 12, …</Show>
      <Show x={1000} y={415} from={5} size={64} color={C.muted}>24681012…</Show>
      <Show x={120} y={530} from={5} size={62} color={VIO}>{Q}</Show>
      {CHOICES.map(([l, v], i) => (
        <Chip key={l} x={110 + i * 340} y={680} from={at(scene, 4, 0.12 + i * 0.13)} color="#6b7088" soft size={50}>{l}  {v}</Chip>
      ))}
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const b = at(scene, 1, 0);
  return (
    <>
      <Ribbon x={140} y={200} w={130} n={10} spots start={0} bk={(n) => (n === 10 ? b : -100)} lit={[{ spots: [5, 6], from: at(scene, 0, 0.45), to: INF }]} />
      <Show x={140} y={125} from={4} size={46} color={C.muted}>spot numbers under every digit</Show>
      <Chip x={1300} y={460} from={at(scene, 1, 0.2)} color={VIO} size={56}>find: the number</Chip>
      <Show x={140} y={600} from={at(scene, 0, 0.6)} size={58}>10 fills spots 5 and 6</Show>
    </>
  );
};

const ChoiceChips: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <>
    {CHOICES.map(([l, v], i) => (
      <Chip key={l} x={x + (i % 3) * 300} y={y + Math.floor(i / 3) * 105} from={0} color="#6b7088" soft size={44}>{l}  {v}</Chip>
    ))}
  </>
);

const Try1: SceneComponent = ({ scene }) => (
  <>
    <Show x={120} y={150} from={0} size={58}>Which number contains</Show>
    <Show x={120} y={230} from={0} size={58}>the 2026th digit?</Show>
    <Show x={120} y={330} from={0} size={50} color={C.muted}>2, 4, 6, 8, 10, 12, … no spaces</Show>
    <ChoiceChips x={120} y={460} />
    <Countdown scene={scene} seconds={5} x={1480} y={580} tick={TICK} />
  </>
);

const PairPill: React.FC<{ x: number; y: number; a: number; from: number; to?: number }> = ({ x, y, a, from, to = INF }) => {
  const f = useCurrentFrame();
  if (f < from || f >= to) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 8, opacity: ease(f, from, 8), transform: `scale(${pop(f, from)})`, fontSize: 50, fontWeight: 900 }}>
      <span style={{ background: 'rgba(123,97,255,0.18)', border: `4px solid ${VIO}`, borderRadius: 16, padding: '2px 16px', color: VIO }}>{a}</span>
      <span style={{ background: '#fff', border: '4px solid #cfd3e0', borderRadius: 16, padding: '2px 16px', color: '#9aa0b4' }}>{a + 1}</span>
    </div>
  );
};

const Blocks: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const XA = 120, XB = 440, XC = 700, XD = 1170;
  const R = [215, 335, 455];
  return (
    <>
      <Counter steps={[{ from: L(1, 0.6), v: '4' }, { from: L(3, 0.65), v: '94' }, { from: L(6, 0.5), v: '1444' }]} />
      <Show x={XA} y={140} from={L(0, 0.2)} size={40} color={C.muted}>numbers</Show>
      <Show x={XB} y={140} from={L(0, 0.3)} size={40} color={C.muted}>digits each</Show>
      <Show x={XC} y={140} from={L(0, 0.4)} size={40} color={C.muted}>how many evens</Show>
      <Show x={XD} y={140} from={L(0, 0.5)} size={40} color={C.muted}>digits used</Show>
      <Show x={XA} y={R[0]} from={L(1, 0.1)} color={GRN}>2 4 6 8</Show>
      <Show x={XB} y={R[0]} from={L(1, 0.3)}>1</Show>
      <Show x={XC} y={R[0]} from={L(1, 0.45)}>4</Show>
      <Show x={XD} y={R[0]} from={L(1, 0.7)}>4 × 1 = 4</Show>
      <Show x={XA} y={R[1]} from={L(2, 0.05)} color={VIO}>10 to 98</Show>
      <Show x={XC} y={R[1]} from={L(2, 0.75)}>90 ÷ 2 = 45</Show>
      <Show x={XB} y={R[1]} from={L(3, 0.05)}>2</Show>
      <Show x={XD} y={R[1]} from={L(3, 0.15)}>45 × 2 = 90</Show>
      {[10, 12, 14, 16].map((a, i) => <PairPill key={a} x={XA + i * 260} y={600} a={a} from={L(2, 0.35 + i * 0.07)} to={L(3, 0.5)} />)}
      <Show x={XA + 4 * 260} y={600} from={L(2, 0.65)} to={L(3, 0.5)} size={50} color={C.muted}>…</Show>
      <Chip x={XA} y={570} from={L(3, 0.65)} color={VIO} size={56}>90 + 4 = 94</Chip>
      <Show x={XA} y={R[2]} from={L(4, 0.1)} color={AMB}>100 to 998</Show>
      <Show x={XC} y={R[2]} from={L(4, 0.7)}>900 ÷ 2 = 450</Show>
      <Show x={XB} y={R[2]} from={L(5, 0.05)}>3</Show>
      <Show x={XD} y={R[2]} from={L(5, 0.5)}>450 × 3 = 1350</Show>
      <Chip x={XA} y={690} from={L(6, 0.45)} color={BLU} size={64}>94 + 1350 = 1444</Chip>
    </>
  );
};

const FourDigit: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const xb = 130, bw = 1000;
  return (
    <>
      <Counter steps={[{ from: 0, v: '1444' }]} />
      <Show x={120} y={140} from={L(0, 0.35)} size={64}>2026 − 1444 = 582</Show>
      <Show x={120} y={235} from={L(2, 0.4)} size={64}>582 ÷ 4 = 145 r 2</Show>
      <Win from={L(1, 0.1)} to={L(3, 0)}>
        <div style={{ position: 'absolute', left: 120, top: 340, width: 1600, height: 110, borderRadius: 24, background: BLU, color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', paddingLeft: 36, boxSizing: 'border-box', whiteSpace: 'nowrap' }}>
          four-digit evens: 1000, 1002, 1004, …  (thousands of them)
        </div>
      </Win>
      <Win from={L(3, 0.1)}>
        <div style={{ position: 'absolute', left: xb, top: 340, width: bw, height: 110, borderRadius: 24, background: BLU, color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap' }}>145 full numbers</div>
      </Win>
      <Tiles x={xb + bw + 40} y={335} w={110} txt={['1', '2', '9', '0']} color={BLU} from={L(3, 0.3)} lit={1} litFrom={L(3, 0.55)} reveal={L(6, 0.35)} />
      <Show x={xb + bw + 40} y={268} from={L(3, 0.35)} size={44} color={BLU}>146th</Show>
      <Show x={xb + bw + 40 + 110 + 50} y={470} center from={L(3, 0.6)} size={44} color={AMB}>2nd digit</Show>
      <Row x={120} y={540} from={L(4, 0.25)}>1st = 1000</Row>
      <Chip x={620} y={545} from={L(4, 0.6)} color={VIO} size={52}>145 steps</Chip>
      <Row x={120} y={650} from={L(5, 0.15)}>1000 + 2 × 145 =</Row>
      <Win from={L(5, 0.55)} to={L(6, 0.3)}>
        <div style={{ position: 'absolute', left: 720, top: 655, width: 200, height: 80, borderRadius: 16, border: '5px dashed #9aa0b4', boxSizing: 'border-box' }} />
      </Win>
      <Show x={720} y={650} from={L(6, 0.3)} size={68} color={OK}>1290</Show>
      <Chip x={1090} y={650} from={L(6, 0.55)} color={OK} size={60}>choice C</Chip>
      <Sequence from={endOf(scene, 6) - 20} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
    </>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const X = [260, 760, 1260, 1760];
  const arc = (a: number, b: number, from: number, color: string, label: string) => (
    <Win from={from}>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        <path d={`M ${X[a]} 400 Q ${(X[a] + X[b]) / 2} 295 ${X[b]} 400`} fill="none" stroke={color} strokeWidth={8} strokeLinecap="round" />
      </svg>
      <div style={{ position: 'absolute', left: (X[a] + X[b]) / 2 - 90, top: 268, width: 180, textAlign: 'center', fontSize: 52, fontWeight: 900, color }}>{label}</div>
    </Win>
  );
  return (
    <>
      <Show x={120} y={130} from={L(0, 0.35)} size={56}>jump 100 numbers at a time</Show>
      <Show x={120} y={205} from={L(1, 0.3)} size={60}>50 × 4 = 200</Show>
      <Win from={L(2, 0.05)}>
        <div style={{ position: 'absolute', left: 230, top: 396, width: 1560, height: 8, borderRadius: 4, background: '#b8bdd0' }} />
        {X.map((x, i) => <div key={i} style={{ position: 'absolute', left: x - 5, top: 380, width: 10, height: 40, borderRadius: 5, background: C.ink, opacity: i < 3 ? 1 : 0 }} />)}
      </Win>
      <Show x={30} y={445} from={L(2, 0.05)} size={30} color={C.muted}>digits</Show>
      <Show x={30} y={510} from={L(2, 0.05)} size={30} color={BLU}>number</Show>
      <Show x={X[0]} y={435} from={L(2, 0.15)} center size={52}>1444</Show>
      <Show x={X[0]} y={500} from={L(2, 0.15)} center size={50} color={BLU}>1000</Show>
      {arc(0, 1, L(2, 0.3), VIO, '+200')}
      <Show x={X[1]} y={435} from={L(2, 0.45)} center size={52}>1644</Show>
      <Show x={X[1]} y={500} from={L(2, 0.45)} center size={50} color={BLU}>1100</Show>
      {arc(1, 2, L(2, 0.6), VIO, '+200')}
      <Show x={X[2]} y={435} from={L(2, 0.75)} center size={52}>1844</Show>
      <Show x={X[2]} y={500} from={L(2, 0.75)} center size={50} color={BLU}>1200</Show>
      <Win from={L(3, 0.15)}>
        <div style={{ position: 'absolute', left: X[3] - 5, top: 380, width: 10, height: 40, borderRadius: 5, background: RED }} />
      </Win>
      {arc(2, 3, L(3, 0.15), RED, '+200')}
      <Show x={X[3]} y={435} from={L(3, 0.3)} center size={52} color={RED}>2044</Show>
      <Show x={X[3]} y={500} from={L(3, 0.3)} center size={50} color={BLU}>1300</Show>
      <Chip x={1660} y={560} from={L(3, 0.45)} to={L(4, 0)} center color={RED} size={46}>past 2026</Chip>
      <Chip x={1010} y={570} from={L(3, 0.7)} to={L(4, 0)} center color={BLU} soft size={46}>1200 to 1300</Chip>
      <Row x={120} y={620} from={L(4, 0.1)} to={L(5, 0)}>2026 − 1844 = 182</Row>
      <Row x={120} y={710} from={L(4, 0.55)} to={L(5, 0)} color={VIO}>182 = 45 × 4 + 2</Row>
      <Win from={L(5, 0.15)}>
        <div style={{ position: 'absolute', left: 140, top: 600, width: 1100, height: 100, borderRadius: 22, background: BLU, color: '#fff', fontSize: 46, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap' }}>1200 … 1288  (45 numbers)</div>
      </Win>
      <Show x={1290} y={610} from={L(5, 0.55)} size={68} color={OK}>→ 1290</Show>
      <Chip x={960} y={740} from={L(6, 0.45)} center color={VIO} size={46}>far away? big jumps first, then small steps</Chip>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const cards = [
    { l: 'B', v: '1288', from: L(0, 0), to: L(1, 0) },
    { l: 'A', v: '1244', from: L(1, 0), to: L(3, 0) },
    { l: 'D', v: '1292', from: L(3, 0), to: L(4, 0) },
    { l: 'E', v: '1386', from: L(4, 0), to: INF },
  ];
  return (
    <>
      {cards.map((c) => (
        <div key={c.l}>
          <Card x={140} y={125} w={1640} h={700} color={RED} from={c.from} to={c.to} />
          <Chip x={200} y={155} from={c.from + 4} to={c.to} color={RED} size={60}>choice {c.l}: {c.v}</Chip>
        </div>
      ))}
      {/* B */}
      <Row x={220} y={310} from={L(0, 0.3)} to={L(1, 0)}>145th number = 1288</Row>
      <Row x={220} y={410} from={L(0, 0.45)} to={L(1, 0)}>145 × 4 = 580 digits</Row>
      <Row x={220} y={510} from={L(0, 0.6)} to={L(1, 0)} color={AMB}>582 − 580 = 2 left over</Row>
      <Tiles x={220} y={620} w={90} txt={['1', '2', '8', '8']} color={BLU} from={L(0, 0.55)} to={L(1, 0)} />
      <Tiles x={620} y={620} w={90} txt={['?', '?']} color={AMB} from={L(0, 0.8)} to={L(1, 0)} />
      {/* A */}
      <Row x={220} y={300} from={L(1, 0.2)} to={L(3, 0)} strike={L(1, 0.5)}>90 two-digit evens × 2 = 180</Row>
      <Row x={220} y={390} from={L(1, 0.5)} to={L(3, 0)} color={OK}>only 45 are even: 90 digits</Row>
      <Row x={220} y={480} from={L(2, 0.1)} to={L(3, 0)} color={RED}>4 + 180 + 1350 = 1534</Row>
      <Row x={220} y={570} from={L(2, 0.35)} to={L(3, 0)}>2026 − 1534 = 492 = 123 × 4</Row>
      <Row x={220} y={660} from={L(2, 0.6)} to={L(3, 0)}>the 123rd four-digit even = 1244</Row>
      {/* D */}
      <Tiles x={220} y={300} w={90} txt={['2', '4', '6', '8']} color={GRN} from={L(3, 0.2)} to={L(4, 0)} />
      <Win from={L(3, 0.3)} to={L(4, 0)}>
        <div style={{ position: 'absolute', left: 220, top: 347, width: 350, height: 10, borderRadius: 5, background: RED, transform: 'rotate(-3deg)' }} />
      </Win>
      <Row x={620} y={320} from={L(3, 0.35)} to={L(4, 0)} color={RED}>left out</Row>
      <Row x={220} y={450} from={L(3, 0.5)} to={L(4, 0)}>2026 − 1440 = 586</Row>
      <Row x={220} y={540} from={L(3, 0.65)} to={L(4, 0)}>586 ÷ 4 = 146 r 2</Row>
      <Row x={220} y={630} from={L(3, 0.8)} to={L(4, 0)} color={RED}>the 147th number = 1292</Row>
      {/* E */}
      <Row x={220} y={310} from={L(4, 0.25)} color={RED}>3 digits each, forever</Row>
      <Row x={220} y={400} from={L(4, 0.45)}>2026 − 94 = 1932</Row>
      <Row x={220} y={490} from={L(4, 0.6)}>1932 ÷ 3 = 644</Row>
      <Row x={220} y={580} from={L(4, 0.75)}>100 + 2 × 643 = 1386</Row>
      <Chip x={960} y={700} from={L(5, 0.3)} center color={BLU} size={56}>from 1000 on: 4 digits each</Chip>
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => (
  <>
    <Ribbon x={120} y={140} w={96} n={13} bk={() => 0} />
    <Chip x={1450} y={170} from={at(scene, 0, 0.5)} color={RED} size={52}>700th?</Chip>
    <Show x={120} y={380} from={at(scene, 0, 0.3)} size={56}>same row of even numbers</Show>
    <Show x={120} y={480} from={at(scene, 1, 0.1)} size={62} color={VIO}>Which number contains the 700th digit?</Show>
  </>
);

const Try2: SceneComponent = ({ scene }) => (
  <>
    <Show x={120} y={150} from={0} size={58}>Which number contains</Show>
    <Show x={120} y={230} from={0} size={58}>the 700th digit?</Show>
    <Show x={120} y={330} from={0} size={50} color={C.muted}>2, 4, 6, 8, 10, 12, … no spaces</Show>
    <Countdown scene={scene} seconds={5} x={1480} y={580} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Counter steps={[{ from: L(0, 0.5), v: '94' }]} />
      <Row x={120} y={150} from={L(0, 0.3)} color={VIO}>1- and 2-digit evens: 94</Row>
      <Row x={120} y={250} from={L(1, 0.3)}>700 − 94 = 606</Row>
      <Row x={120} y={350} from={L(2, 0.3)}>606 ÷ 3 = 202</Row>
      <Chip x={760} y={355} from={L(2, 0.75)} color={OK} soft size={46}>nothing left over</Chip>
      <Row x={120} y={450} from={L(3, 0.3)}>202nd, and 1st = 100</Row>
      <Row x={120} y={550} from={L(4, 0.55)}>100 + 2 × 201 =</Row>
      <Win from={L(4, 0.8)} to={L(5, 0.2)}>
        <div style={{ position: 'absolute', left: 640, top: 555, width: 170, height: 80, borderRadius: 16, border: '5px dashed #9aa0b4', boxSizing: 'border-box' }} />
      </Win>
      <Show x={640} y={545} from={L(5, 0.2)} size={72} color={OK}>502</Show>
      <Tiles x={1150} y={520} w={120} txt={['5', '0', '2']} color={AMB} from={L(5, 0.3)} lit={2} litFrom={L(5, 0.6)} />
      <Show x={1445} y={690} center from={L(5, 0.65)} size={46} color={AMB}>digit 700</Show>
      <Sequence from={endOf(scene, 5) - 20} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Chip x={120} y={170} from={L(0, 0.1)} color={GRN} size={50}>1-digit: 4</Chip>
      <Chip x={500} y={170} from={L(0, 0.25)} color={VIO} size={50}>2-digit: 90</Chip>
      <Chip x={900} y={170} from={L(0, 0.4)} color={AMB} size={50}>3-digit: 1350</Chip>
      <Show x={1380} y={175} from={L(0, 0.55)} size={50}>→ subtract</Show>
      <Chip x={120} y={400} from={L(1, 0.15)} color={OK} size={56}>divide by digits each</Chip>
      <Show x={750} y={405} from={L(1, 0.4)} size={64}>→</Show>
      <Chip x={840} y={400} from={L(1, 0.55)} color={RED} size={56}>left over? next number</Chip>
      <SignOff start={L(2, 0.1)} text="See you next time!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  blocks: Blocks,
  'four-digit': FourDigit,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the start of the ribbon and the big flag. No counts, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Where Is', <span key="u" style={{ color: RED }}>It Hiding?</span>]}>
    <div style={{ position: 'relative', width: 640, height: 560 }}>
      <Ribbon x={20} y={20} w={100} n={6} bk={() => 0} start={-100} />
      <Ribbon x={20} y={200} w={100} n={6} first={7} bk={() => 0} start={-100} />
      <div style={{ position: 'absolute', left: 190, top: 400, whiteSpace: 'nowrap', background: RED, color: '#fff', borderRadius: 999, padding: '8px 36px', fontSize: 84, fontWeight: 900 }}>2026th?</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
