import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-add-all-abba-palindromes';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const GT = 'rgba(12, 194, 129, 0.16)';
const VT = 'rgba(123, 97, 255, 0.16)';
const CHOICES = ['449,955', '450,450', '495,000', '499,950', '544,500'];

/** Frame (scene-relative) where line L (1-based) starts, a fraction t into it; `e` = its end. */
const a = (s: Scene, L: number, t = 0) => at(s, L - 1, t);
const e = (s: Scene, L: number) => at(s, L - 1, 1);

/** Absolutely placed block that fades up at `from` and out at `to`. */
const Show: React.FC<{ x?: number; y?: number; from: number; to?: number; center?: boolean; children: React.ReactNode }> = ({ x = 0, y = 0, from, to = INF, center = false, children }) => {
  const f = useCurrentFrame();
  if (f < from || f >= to) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, from, 10)) * 24}px)`, opacity: ease(f, from, 10) * (1 - ease(f, to - 7, 7)) }}>
      {children}
    </div>
  );
};
const Tx: React.FC<{ tex: string; size?: number; color?: string }> = ({ tex, size = 72, color = C.ink }) => <Tex tex={tex} size={size} color={color} />;
const Txt: React.FC<{ size?: number; color?: string; weight?: number; children: React.ReactNode }> = ({ size = 60, color = C.ink, weight = 800, children }) => (
  <div style={{ fontSize: size, fontWeight: weight, color, lineHeight: 1.2 }}>{children}</div>
);
const Chip: React.FC<{ color: string; soft?: boolean; size?: number; children: React.ReactNode }> = ({ color, soft = true, size = 52, children }) => (
  <div style={{ background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>{children}</div>
);
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
);
/** A number pill in the list. */
const Num: React.FC<{ n: string; size?: number; color?: string }> = ({ n, size = 64, color = C.ink }) => (
  <div style={{ background: C.card, borderRadius: 18, padding: '6px 24px', fontSize: size, fontWeight: 900, color, boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>{n}</div>
);

// ---------- the a b b a tiles ----------
const Tiles: React.FC<{ digits: string[]; cx: number; y: number; from: number; to?: number; w?: number; h?: number; size?: number }> = ({ digits, cx, y, from, to = INF, w = 150, h = 180, size = 110 }) => {
  const f = useCurrentFrame();
  if (f < from || f >= to) return null;
  const gap = 14;
  const tot = digits.length * w + (digits.length - 1) * gap;
  return (
    <div style={{ position: 'absolute', left: cx - tot / 2, top: y, display: 'flex', gap, opacity: ease(f, from, 8) * (1 - ease(f, to - 7, 7)) }}>
      {digits.map((d, i) => {
        const outer = i === 0 || i === digits.length - 1;
        const letter = /^[a-d]$/.test(d);
        const p = pop(f, from + i * 4);
        return (
          <div key={i} style={{ width: w, height: h, boxSizing: 'border-box', borderRadius: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, transform: `scale(${Math.min(1.08, p)})`,
            background: outer ? GT : VT, border: `6px solid ${outer ? GRN : VIO}`, color: letter ? VIO : C.ink, fontStyle: letter ? 'italic' : 'normal' }}>{d}</div>
        );
      })}
    </div>
  );
};

/** The five choices, centered or left; `pulses` = frames each chip lights up, `greenAt` = when C turns green. */
const ChoiceRow: React.FC<{ x: number; y: number; size: number; wrapW?: number; center?: boolean; from?: number; pulses?: number[]; greenAt?: number }> = ({ x, y, size, wrapW, center = false, from = 0, pulses = [], greenAt = INF }) => {
  const f = useCurrentFrame();
  if (f < from) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: wrapW, display: 'flex', flexWrap: wrapW ? 'wrap' : 'nowrap', gap: 16, whiteSpace: 'nowrap', transform: center ? 'translateX(-50%)' : undefined, opacity: ease(f, from, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 22px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * (green ? Math.min(1.12, pop(f, greenAt)) : 1)})` }}>
            <span style={{ color: green ? '#fff' : C.muted, marginRight: 10 }}>{'ABCDE'[i]}</span>{c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; from?: number; children: React.ReactNode }> = ({ x = 60, y = 150, w, sz, from = 0, children }) => {
  const f = useCurrentFrame();
  if (f < from) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, from, 8) }}>{children}</div>
  );
};

const PALS = [1001, 1111, 1221, 1331, 1441, 1551, 1661, 1771, 1881, 1991, 2002, 2112, 2222, 2332, 2442];

/** The list 1001, 1111, 1221, … 9999 as a row of pills. */
const ListRow: React.FC<{ y: number; from: number; last?: number; size?: number }> = ({ y, from, last = INF, size = 64 }) => {
  const f = useCurrentFrame();
  if (f < from) return null;
  const items: [string, number][] = [['1001', from], ['1111', from + 14], ['1221', from + 28], ['…', from + 42], ['9999', last]];
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, top: y, display: 'flex', justifyContent: 'center', gap: 22, whiteSpace: 'nowrap' }}>
      {items.map(([n, s], i) => f >= s && (
        <div key={i} style={{ opacity: ease(f, s, 8), transform: `scale(${Math.min(1.1, pop(f, s))})` }}>{n === '…' ? <Txt size={size} color={C.muted}>…</Txt> : <Num n={n} size={size} />}</div>
      ))}
    </div>
  );
};

// ---------- intro: a long receipt of palindromes, calculator crossed out ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 640, top: 90, width: 640, height: 700, overflow: 'hidden', borderRadius: 18, background: '#fff', boxShadow: '0 10px 30px rgba(30,40,80,0.12)', }}>
        <div style={{ transform: `translateY(${20 - f * 3}px)`, textAlign: 'right', padding: '0 70px', fontSize: 80, fontWeight: 900, lineHeight: 1.3 }}>
          {PALS.map((n, i) => <div key={i} style={{ color: C.ink }}><span style={{ color: C.muted, marginRight: 20 }}>{i ? '+' : ''}</span>{n}</div>)}
        </div>
      </div>
      <Show x={1480} y={290} from={14}>
        <div style={{ position: 'relative', width: 240, height: 320, borderRadius: 28, background: '#2b2f3a', border: '8px solid #1b1e26', boxSizing: 'border-box' }}>
          <div style={{ margin: 18, height: 70, borderRadius: 10, background: '#cfe8d8' }} />
          <div style={{ margin: '0 18px', display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 14 }}>
            {Array.from({ length: 9 }, (_, i) => <div key={i} style={{ height: 38, borderRadius: 8, background: '#8d9ab3' }} />)}
          </div>
          <div style={{ position: 'absolute', left: -20, top: 150, width: 280 * ease(f, 40, 14), height: 12, borderRadius: 6, background: RED, transform: 'rotate(-40deg)', transformOrigin: '0 50%' }} />
        </div>
      </Show>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => (
  <>
    <Tiles digits={['3', '5', '5', '3']} cx={960} y={600} from={a(scene, 3)} to={a(scene, 5)} />
    <QCard x={110} y={250} w={1700} sz={60} from={0}>
      A palindrome reads the same forward and backward, like 3553. What is the sum of all four-digit palindromes?
    </QCard>
    <ChoiceRow x={960} y={600} center size={50} from={a(scene, 5)} pulses={[0, 1, 2, 3, 4].map((i) => a(scene, 5, 0.3 + i * 0.12))} />
  </>
);

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => (
  <>
    <ListRow y={250} from={a(scene, 1)} last={a(scene, 2, 0.35)} />
    <Show x={960} y={450} center from={a(scene, 2, 0.6)}><Chip color={VIO} size={72}>total = ?</Chip></Show>
  </>
);

// ---------- pause cards ----------
const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1290} sz={52} y={150}>A palindrome reads the same forward and backward, like 3553. What is the sum of all four-digit palindromes?</QCard>
    <ChoiceRow x={60} y={470} size={46} wrapW={1290} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);
const PauseV: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1290} sz={56} y={150}>What is the sum of all the even four-digit palindromes?</QCard>
    <Show x={60} y={400} from={4}><Chip color={VIO} size={56}>last digit even</Chip></Show>
    <Show x={60} y={540} from={8}><Chip color={GRN} size={56}>sum = ?</Chip></Show>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);
const Variant: SceneComponent = ({ scene }) => (
  <>
    <QCard x={110} y={200} w={1700} sz={64}>What is the sum of all the even four-digit palindromes?</QCard>
    <Show x={960} y={460} center from={a(scene, 1, 0.5)}><Chip color={VIO} size={64}>last digit even</Chip></Show>
    <Show x={960} y={620} center from={a(scene, 1, 0.7)}><Chip color={GRN} size={64}>sum = ?</Chip></Show>
  </>
);

// ---------- solution 1 ----------
const Split: SceneComponent = ({ scene }) => {
  const L4 = a(scene, 4);
  const lab = ['1000', '100', '10', '1'];
  return (
    <>
      <Tiles digits={['a', 'b', 'b', 'a']} cx={960} y={130} from={a(scene, 1)} to={L4} />
      <Tiles digits={['3', '5', '5', '3']} cx={960} y={130} from={L4} />
      {lab.map((t, i) => (
        <Show key={i} x={960 + (i - 1.5) * 164} y={330} center from={a(scene, 1, 0.55) + i * 3}><Txt size={48} color={C.muted}>{t}</Txt></Show>
      ))}
      <Show x={960} y={440} center from={a(scene, 2)} to={L4}><Tx tex={T`a \times 1000 + a \times 1 = 1001 \times a`} size={64} /></Show>
      <Show x={960} y={580} center from={a(scene, 3)} to={L4}><Tx tex={T`b \times 100 + b \times 10 = 110 \times b`} size={64} /></Show>
      <Show x={960} y={460} center from={L4}><Tx tex={T`3553 = 3003 + 550`} size={84} /></Show>
      <Show x={960} y={620} center from={a(scene, 4, 0.4)}><Tx tex={T`1001 \times 3 \;\;\; 110 \times 5`} size={64} color={C.muted} /></Show>
    </>
  );
};

const Row10: React.FC<{ nums: number[]; y: number; from: number; to: number; size?: number }> = ({ nums, y, from, to, size = 56 }) => {
  const per = Math.ceil(nums.length / 2);
  return (
    <>
      {nums.map((n, k) => {
        const j = Math.floor(k / per), i = k % per;
        return <Show key={n} x={960 + (i - (per - 1) / 2) * 200} y={y + j * 100} center from={from + k * 5} to={to}><Num n={String(n)} size={size} /></Show>;
      })}
    </>
  );
};
const Outer: SceneComponent = ({ scene }) => {
  const L2 = a(scene, 2), L3 = a(scene, 3);
  return (
    <>
      <Row10 nums={[1001, 1111, 1221, 1331, 1441, 1551, 1661, 1771, 1881, 1991]} y={150} from={a(scene, 1)} to={L3} />
      <Show x={960} y={360} center from={a(scene, 1, 0.55)} to={L3}><Chip color={GRN} size={60}>each a: 10 times</Chip></Show>
      <Show x={960} y={500} center from={L2} to={L3}><Tx tex={T`1 + 2 + \cdots + 9 = 45`} size={76} /></Show>
      <Show x={960} y={640} center from={a(scene, 2, 0.55)} to={L3}><Tx tex={T`10 \times 45 = 450`} size={76} /></Show>
      <Show x={960} y={330} center from={L3}><Tx tex={T`450 \times 1001`} size={88} /></Show>
      <Show x={960} y={480} center from={a(scene, 3, 0.45)}><Tx tex={T`= 450{,}450`} size={100} color={GRN} /></Show>
    </>
  );
};
const Inner: SceneComponent = ({ scene }) => {
  const L3 = a(scene, 3), L4 = a(scene, 4), L5 = a(scene, 5);
  return (
    <>
      <Row10 nums={[1001, 2002, 3003, 4004, 5005, 6006, 7007, 8008, 9009]} y={150} from={a(scene, 1)} to={L3} />
      <Show x={960} y={360} center from={a(scene, 1, 0.55)} to={L3}><Chip color={VIO} size={60}>each b: 9 times</Chip></Show>
      <Show x={960} y={500} center from={a(scene, 2)} to={L3}><Tx tex={T`0 + 1 + \cdots + 9 = 45`} size={76} /></Show>
      <Show x={960} y={640} center from={a(scene, 2, 0.55)} to={L3}><Tx tex={T`9 \times 45 = 405`} size={76} /></Show>
      <Show x={960} y={330} center from={L3} to={L4}><Tx tex={T`405 \times 110`} size={88} /></Show>
      <Show x={960} y={480} center from={a(scene, 3, 0.45)} to={L4}><Tx tex={T`= 44{,}550`} size={100} color={VIO} /></Show>
      <Show x={960} y={280} center from={L4} to={L5}><Tx tex={T`450{,}450 + 44{,}550 =`} size={92} /></Show>
      <Show x={960} y={230} center from={L5}><Tx tex={T`495{,}000`} size={140} color={OK} /></Show>
      <ChoiceRow x={960} y={520} center size={50} from={L5} greenAt={a(scene, 5, 0.55)} />
      <Chime start={e(scene, 5) - 14} />
    </>
  );
};

// ---------- solution 2: pair them up ----------
const Sol2: SceneComponent = ({ scene }) => {
  const L3 = a(scene, 3), L4 = a(scene, 4), L5 = a(scene, 5), L6 = a(scene, 6), L8 = a(scene, 8);
  return (
    <>
      <Show x={420} y={240} from={a(scene, 1)} to={L3}><Tx tex={T`1001 + 9999`} size={84} /></Show>
      <Show x={1080} y={240} from={a(scene, 1, 0.7)} to={L3}><Tx tex={T`= 11{,}000`} size={84} color={GRN} /></Show>
      <Show x={420} y={400} from={a(scene, 2)} to={L3}><Tx tex={T`1111 + 9889`} size={84} /></Show>
      <Show x={1080} y={400} from={a(scene, 2, 0.75)} to={L3}><Tx tex={T`= 11{,}000`} size={84} color={GRN} /></Show>
      {/* swap rule */}
      <Show x={960} y={150} center from={L3} to={L6}>
        <div style={{ background: C.card, border: `5px solid ${VIO}`, borderRadius: 28, padding: '10px 50px', display: 'flex', flexDirection: 'column', gap: 6, alignItems: 'center' }}>
          <Tx tex={T`a \to 10 - a`} size={72} color={VIO} />
          <Tx tex={T`b \to 9 - b`} size={72} color={VIO} />
        </div>
      </Show>
      <Show x={960} y={470} center from={L4} to={L6}><Tx tex={T`10 \times 1001 = 10{,}010`} size={68} /></Show>
      <Show x={960} y={590} center from={a(scene, 4, 0.5)} to={L6}><Tx tex={T`9 \times 110 = 990`} size={68} /></Show>
      <Show x={960} y={710} center from={L5} to={L6}><Tx tex={T`10{,}010 + 990 = 11{,}000`} size={68} color={GRN} /></Show>
      <Show x={1290} y={190} from={a(scene, 5, 0.5)} to={L6}><Chip color={GRN} size={46}>never its own partner</Chip></Show>
      <Show x={1290} y={290} from={a(scene, 5, 0.5)} to={L6}><Tx tex={T`b = 9 - b \to 2b = 9`} size={52} /></Show>
      <Show x={1290} y={380} from={a(scene, 5, 0.5)} to={L6}><Txt size={48}>b is not whole</Txt></Show>
      <Show x={960} y={280} center from={L6} to={L8}><Tx tex={T`9 \times 10 = 90`} size={84} /></Show>
      <Show x={960} y={430} center from={a(scene, 6, 0.5)} to={L8}><Tx tex={T`90 \div 2 = 45 \text{ pairs}`} size={84} /></Show>
      <Show x={400} y={600} from={a(scene, 7)} to={L8}><Tx tex={T`45 \times 11{,}000`} size={92} /></Show>
      <Show x={1100} y={600} from={a(scene, 7, 0.55)} to={L8}><Tx tex={T`= 495{,}000`} size={92} color={OK} /></Show>
      <Show x={960} y={230} center from={L8}><Chip color={VIO} size={72}>when to use it</Chip></Show>
      <Show x={960} y={400} center from={a(scene, 8, 0.25)}><Txt size={64}>every number has a partner</Txt></Show>
      <Show x={960} y={540} center from={a(scene, 8, 0.6)}><Txt size={64}>all the pairs share one total</Txt></Show>
    </>
  );
};

// ---------- traps ----------
const Trap: React.FC<{ letter: string; value: string; from: number; to: number }> = ({ letter, value, from, to }) => (
  <Show x={960} y={150} center from={from} to={to}><Chip color={RED} size={64}>{letter}  {value}</Chip></Show>
);
const Traps: SceneComponent = ({ scene }) => {
  const L2 = a(scene, 2), L4 = a(scene, 4), L6 = a(scene, 6);
  return (
    <>
      <Trap letter="B" value="450,450" from={a(scene, 1)} to={L2} />
      <Show x={960} y={330} center from={a(scene, 1, 0.3)} to={L2}><Tx tex={T`450{,}450 \;\; `} size={96} /></Show>
      <Show x={1280} y={350} from={a(scene, 1, 0.55)} to={L2}><div style={{ position: 'relative', opacity: 0.55 }}><Tx tex={T`+\, 44{,}550`} size={80} /><div style={{ position: 'absolute', left: -10, right: -10, top: '50%', height: 10, borderRadius: 5, background: RED }} /></div></Show>
      <Show x={960} y={520} center from={a(scene, 1, 0.7)} to={L2}><Txt size={56} color={RED}>the b parts are missing</Txt></Show>

      <Trap letter="D" value="499,950" from={L2} to={L4} />
      <Show x={960} y={310} center from={L2} to={L4}><Tx tex={T`90 \times 5555 = 499{,}950`} size={80} /></Show>
      <Show x={960} y={470} center from={a(scene, 3, 0.25)} to={L4}><Txt size={60} color={GRN}>a: 1 to 9 → average 5</Txt></Show>
      <Show x={960} y={600} center from={a(scene, 3, 0.55)} to={L4}><Txt size={60} color={VIO}>b: 0 to 9 → average 4½</Txt></Show>

      <Trap letter="A" value="449,955" from={L4} to={L6} />
      <Show x={960} y={310} center from={L4} to={L6}><Tx tex={T`45 \times 9999 = 449{,}955`} size={80} /></Show>
      <Show x={960} y={470} center from={a(scene, 5)} to={L6}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 24, fontSize: 80, fontWeight: 900 }}>
          <span><span style={{ color: GRN }}>1</span>001</span><span>+</span><span><span style={{ color: GRN }}>9</span>999</span>
        </div>
      </Show>
      <Show x={960} y={610} center from={a(scene, 5, 0.4)} to={L6}><Tx tex={T`1 + 9 = 10`} size={84} color={GRN} /></Show>

      <Trap letter="E" value="544,500" from={L6} to={INF} />
      <Show x={960} y={310} center from={L6}><Tx tex={T`99 \times 5500 = 544{,}500`} size={80} /></Show>
      <Show x={960} y={470} center from={a(scene, 7)}><Tx tex={T`\text{first two digits: } 10,\, 11,\, \ldots,\, 99`} size={64} /></Show>
      <Show x={960} y={610} center from={a(scene, 7, 0.4)}><Tx tex={T`99 - 10 + 1 = 90`} size={84} color={GRN} /></Show>
    </>
  );
};

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const L3 = a(scene, 3), L4 = a(scene, 4), L5 = a(scene, 5);
  return (
    <>
      <Show x={960} y={150} center from={a(scene, 1)} to={L4}><Tx tex={T`a = 2,\; 4,\; 6,\; 8`} size={92} color={GRN} /></Show>
      <Show x={960} y={310} center from={a(scene, 2)} to={L4}><Tx tex={T`4 \times 10 = 40`} size={80} /></Show>
      <Show x={960} y={450} center from={L3} to={L4}><Tx tex={T`10 - 2 = 8 \qquad 10 - 4 = 6`} size={72} /></Show>
      <Show x={960} y={590} center from={a(scene, 3, 0.55)} to={L4}><Tx tex={T`2002 + 8998`} size={80} color={VIO} /></Show>
      <Show x={960} y={250} center from={L4}><Tx tex={T`40 \div 2 = 20 \text{ pairs}`} size={84} /></Show>
      <Show x={960} y={410} center from={a(scene, 4, 0.4)}><Tx tex={T`20 \times 11{,}000 =`} size={92} /></Show>
      <Show x={960} y={580} center from={L5}><Tx tex={T`220{,}000`} size={140} color={OK} /></Show>
      <Chime start={e(scene, 5) - 14} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = a(scene, 2), L3 = a(scene, 3);
  return (
    <>
      <Tiles digits={['a', 'b', 'b', 'a']} cx={960} y={160} from={a(scene, 1)} to={L2} />
      <Show x={960 - 246} y={380} center from={a(scene, 1, 0.45)} to={L2}><Chip color={GRN} size={56}>10 times</Chip></Show>
      <Show x={960 + 82} y={380} center from={a(scene, 1, 0.6)} to={L2}><Chip color={VIO} size={56}>9 times</Chip></Show>
      <Show x={960} y={260} center from={L2} to={L3}><Tx tex={T`1001 + 9999 = 11{,}000`} size={84} /></Show>
      <Show x={960} y={420} center from={a(scene, 2, 0.4)} to={L3}><Chip color={GRN} size={64}>every pair, the same total</Chip></Show>
      <SignOff start={at(scene, 2, 0.1)} text="Talk soon!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-split': Split,
  'sol1-outer': Outer,
  'sol1-inner': Inner,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: PauseV,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the long sum as a stack. No answer, no pairs, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={["That's a", <span key="u">Long <span style={{ color: RED }}>Sum!</span></span>]}>
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', fontSize: 84, fontWeight: 900, lineHeight: 1.1, background: '#fff', borderRadius: 24, padding: '20px 60px', boxShadow: '0 10px 30px rgba(30,40,80,0.14)' }}>
      {['1001', '+ 1111', '+ 1221', '⋮', '+ 9999'].map((t, i) => <div key={i} style={{ color: C.ink }}>{t}</div>)}
      <div style={{ borderTop: `8px solid ${C.ink}`, marginTop: 8, paddingTop: 4, alignSelf: 'stretch', textAlign: 'right', color: VIO }}>= ?</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
