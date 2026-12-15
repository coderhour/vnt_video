import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-15-coefficients-hit-2024';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const LC = '#0cc281'; // LEFT column (bigger number) and left tally
const RC = '#7b61ff'; // RIGHT column (smaller number) and right tally
const RED = '#ef4343';
const EVEN = C.blue;
const ODD = C.amber;
const GOLD = '#f5c242';
const vis = (f: number, a: number, b?: number, d = 10) => ease(f, a, d) * (b === undefined ? 1 : 1 - ease(f, b, d));

// ---------- building blocks ----------
const Card: React.FC<{ x: number; y: number; w: number; h?: number; border?: string; bg?: string; o?: number; dashed?: boolean; style?: React.CSSProperties; children?: React.ReactNode }> = ({ x, y, w, h, border, bg = C.card, o = 1, dashed, style, children }) =>
  o <= 0.001 ? null : (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: bg, borderRadius: 28, border: border ? `6px ${dashed ? 'dashed' : 'solid'} ${border}` : undefined, boxShadow: '0 8px 30px rgba(30,40,80,0.08)', opacity: o, transform: `translateY(${(1 - o) * 20}px)`, overflow: 'hidden', ...style }}>{children}</div>
  );

const P: React.FC<{ x: number; y: number; center?: boolean; o?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, center, o = 1, style, children }) =>
  o <= 0.001 ? null : (
    <div style={{ position: 'absolute', left: x, top: y, transform: `${center ? 'translateX(-50%) ' : ''}translateY(${(1 - o) * 18}px)`, opacity: o, whiteSpace: 'nowrap', ...style }}>{children}</div>
  );

const Chip: React.FC<{ x: number; y: number; color: string; o?: number; size?: number; solid?: boolean; center?: boolean; children: React.ReactNode }> = ({ x, y, color, o = 1, size = 44, solid, center, children }) => (
  <P x={x} y={y} o={o} center={center}>
    <div style={{ background: solid ? color : `${color}22`, color: solid ? '#fff' : color, border: `5px solid ${color}`, borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900 }}>{children}</div>
  </P>
);

const Chime: React.FC<{ from: number }> = ({ from }) => (
  <Sequence from={from} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Line: React.FC<{ x1: number; y1: number; x2: number; y2: number; color?: string; o?: number; w?: number; head?: boolean; dash?: boolean }> = ({ x1, y1, x2, y2, color = C.muted, o = 1, w = 6, head = true, dash }) => {
  if (o <= 0.001) return null;
  const a = Math.atan2(y2 - y1, x2 - x1);
  const h = 20;
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: o, pointerEvents: 'none' }}>
      <path d={`M${x1} ${y1} L${x2} ${y2}`} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash ? '10 10' : undefined} />
      {head && <path d={`M${x2 - h * Math.cos(a - 0.5)} ${y2 - h * Math.sin(a - 0.5)} L${x2} ${y2} L${x2 - h * Math.cos(a + 0.5)} ${y2 - h * Math.sin(a + 0.5)}`} stroke={color} strokeWidth={w} fill="none" strokeLinecap="round" strokeLinejoin="round" />}
    </svg>
  );
};

/** A gold coin of value `v` cents (centred on x, y). */
const Coin: React.FC<{ x: number; y: number; r?: number; v: string; o?: number; ghost?: boolean; scale?: number }> = ({ x, y, r = 52, v, o = 1, ghost, scale = 1 }) =>
  o <= 0.001 ? null : (
    <div style={{ position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, boxSizing: 'border-box', borderRadius: '50%', background: ghost ? 'transparent' : GOLD, border: ghost ? `5px dashed ${C.muted}` : '6px solid #d99a1a', opacity: ghost ? o * 0.7 : o, transform: `scale(${scale})`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: r * (v.length > 3 ? 0.62 : 0.8), fontWeight: 900, color: '#5a3d00', boxShadow: ghost ? undefined : '0 6px 14px rgba(120,80,0,0.2)' }}>
      {ghost ? '' : v}
    </div>
  );

const COINS = range(11).map((k) => String(2 ** k));
const Pair: React.FC<{ l: number | string; r: number | string; size?: number; mute?: boolean }> = ({ l, r, size = 44, mute }) => (
  <span style={{ fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', opacity: mute ? 0.6 : 1 }}>
    (<span style={{ color: LC }}>{l}</span>, <span style={{ color: RC }}>{r}</span>)
  </span>
);

/** Binary digits in separate cells, centred at x = cx0 + j·pitch. */
const Cells: React.FC<{ digits: string; cx0: number; pitch: number; y: number; size?: number; box?: number; o?: (j: number) => number; hi?: (j: number) => number; tint?: boolean }> = ({ digits, cx0, pitch, y, size = 72, box = 104, o = () => 1, hi = () => 0, tint }) => (
  <>
    {digits.split('').map((d, j) => {
      const oo = o(j);
      if (oo <= 0.001) return null;
      const h = hi(j);
      const col = d === '1' ? ODD : EVEN;
      return (
        <div key={j} style={{ position: 'absolute', left: cx0 + j * pitch - box / 2, top: y, width: box, height: box, boxSizing: 'border-box', borderRadius: 18, background: h > 0 ? '#fff3d6' : tint ? `${col}18` : C.card, border: `${h > 0 ? 7 : 4}px solid ${h > 0 ? ODD : tint ? col : C.line}`, opacity: oo, transform: `translateY(${(1 - oo) * 14}px) scale(${1 + 0.1 * h})`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, fontVariantNumeric: 'tabular-nums', boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
          {d}
        </div>
      );
    })}
  </>
);

// ---------- the question card ----------
const QCard: React.FC<{ scene?: Scene; x: number; y: number; w: number; size: number }> = ({ scene, x, y, w, size }) => (
  <Card x={x} y={y} w={w} style={{ padding: '24px 44px', fontSize: size, fontWeight: 600, lineHeight: 1.5 }}>
    How many polynomials <Tex tex="P(x)" size={size} /> with{' '}
    {scene ? <Mark on={at(scene, 1, 0.45)}>every coefficient 0, 1 or 2</Mark> : <>every coefficient 0, 1 or 2</>} satisfy{' '}
    {scene ? <Mark on={at(scene, 2, 0.3)}><Tex tex="P(2)=2024" size={size} /></Mark> : <Tex tex="P(2)=2024" size={size} />}?
  </Card>
);

const CHOICES = ['33', '45', '46', '47', '1013'];
const ChoiceRow: React.FC<{ x: number; y: number; pulse?: number[]; size?: number }> = ({ x, y, pulse, size = 52 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 24 }}>
      {CHOICES.map((v, i) => {
        const b = pulse ? Math.max(0, 1 - Math.abs(f - pulse[i]) / 14) : 0;
        return (
          <div key={i} style={{ background: C.card, borderRadius: 20, padding: '12px 30px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${1 + 0.12 * b})`, border: `4px solid ${b > 0 ? C.violet : 'transparent'}` }}>
            <span style={{ color: C.muted, fontSize: size * 0.68, marginRight: 14 }}>{'ABCDE'[i]}</span>
            {v}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = at(scene, 0, 0.3);
  return (
    <>
      {COINS.map((v, i) => (
        <Coin key={i} x={160 + 160 * i} y={380} v={v} o={ease(f, i * 1.6, 8)} scale={pop(f, i * 1.6)} />
      ))}
      {range(3).map((i) => (
        <P key={i} x={240 + 160 * i} y={280} center o={ease(f, 20 + i * 8, 8)}>
          <span style={{ fontSize: 40, fontWeight: 900, color: C.muted }}>×2</span>
        </P>
      ))}
      {COINS.map((_, i) =>
        [0, 1].map((s) => (
          <Coin key={`${i}-${s}`} x={160 + 160 * i} y={500 + s * 88} r={38} v="" ghost o={ease(f, g + i * 1.5, 8)} />
        )),
      )}
      <P x={960} y={650} center o={ease(f, at(scene, 0, 0.62), 12)}>
        <span style={{ fontSize: 88, fontWeight: 900 }}>= 2024 ¢ <span style={{ color: C.violet }}>?</span></span>
      </P>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pulse = [0.12, 0.3, 0.5, 0.7, 0.88].map((t) => at(scene, 3, t));
  return (
    <>
      {COINS.map((v, i) => (
        <Coin key={i} x={160 + 160 * i} y={150} r={30} v={v} o={ease(f, 0, 8)} />
      ))}
      <div style={fadeUp(f, 0)}>
        <QCard scene={scene} x={160} y={250} w={1600} size={56} />
      </div>
      <ChoiceRow x={270} y={600} pulse={pulse} />
      <P x={960} y={740} center o={vis(f, at(scene, 4, 0.1))}>
        <div style={{ fontSize: 64, fontWeight: 900, color: C.primary }}>Hi, I'm Vantee.</div>
      </P>
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = vis(f, 4);
  const b = ease(f, at(scene, 0, 0.45), 14);
  const l1 = at(scene, 1, 0.05);
  return (
    <>
      <P x={960} y={140} center o={a}>
        <Tex tex={T`a_{10}x^{10}+\cdots+a_2x^2+a_1x+a_0`} size={60} />
      </P>
      <P x={960} y={218} center o={b}>
        <span style={{ fontSize: 40, fontWeight: 900, color: C.violet }}>↓ x = 2</span>
      </P>
      <P x={960} y={290} center o={b}>
        <Tex tex={T`a_{10}\cdot 2^{10}+\cdots+a_2\cdot 4+a_1\cdot 2+a_0`} size={60} />
      </P>
      <Chip x={960} y={400} center color={C.violet} o={ease(f, l1, 12)}>0, 1 or 2 of each coin</Chip>
      {COINS.map((v, k) => (
        <div key={k}>
          <P x={210 + 150 * k} y={480} center o={ease(f, l1 + k * 3, 10)}>
            <Tex tex={`a_{${k}}`} size={56} />
          </P>
          <Line x1={210 + 150 * k} y1={555} x2={210 + 150 * k} y2={608} head o={ease(f, l1 + k * 3, 10)} color={C.muted} w={4} />
          <Coin x={210 + 150 * k} y={670} r={44} v={v} o={1} />
        </div>
      ))}
      <Chip x={960} y={770} center solid color={C.primary} o={ease(f, at(scene, 2, 0.15), 12)} size={44}>count the lists of a's that make 2024</Chip>
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={160} y={100} w={1600} size={44} />
    <ChoiceRow x={300} y={290} size={40} />
    <Countdown scene={scene} seconds={5} x={960} y={618} tick={TICK} />
  </>
);

// ---------- solution 1: small target ----------
const Sol1Small: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const rows: { tex: string; coins: string[]; t: number; sum: string }[] = [
    { tex: T`x^2`, coins: ['4'], t: 0.12, sum: T`1\cdot 4` },
    { tex: T`2x`, coins: ['2', '2'], t: 0.4, sum: T`2\cdot 2` },
    { tex: T`x+2`, coins: ['2', '1', '1'], t: 0.62, sum: T`2+1+1` },
  ];
  return (
    <>
      <P x={960} y={130} center o={vis(f, 4)}>
        <Tex tex="P(2)=4" size={84} />
      </P>
      {rows.map((r, i) => {
        const o = ease(f, at(scene, 1, r.t), 12);
        const y = 340 + i * 150;
        return (
          <div key={i}>
            <P x={260} y={y - 36} o={o}><Tex tex={r.tex} size={76} /></P>
            {r.coins.map((c, j) => (
              <Coin key={j} x={760 + j * 110} y={y} r={46} v={c} o={o} />
            ))}
            <P x={1130} y={y - 36} o={o}><Tex tex={T`=4`} size={76} /></P>
          </div>
        );
      })}
      <Chip x={1580} y={470} solid color={C.primary} size={64} o={ease(f, at(scene, 1, 0.88), 12)}>3 ways</Chip>
    </>
  );
};

// ---------- solution 1: peel the constant ----------
const Sol1Peel: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sw = at(scene, 0, 0.5);
  const l1 = at(scene, 1, 0.1);
  const l2 = at(scene, 2, 0.04);
  const l3 = at(scene, 3, 0.1);
  const l4 = at(scene, 4, 0.1);
  const l5 = at(scene, 5, 0.1);
  const l6 = at(scene, 6, 0.1);
  const aO = vis(f, 4, l1);
  const aH = ease(f, sw, 10);
  const tx = 760, ty = 482, c1 = 360, c2 = 1160, cy = 685;
  const node = (x: number, y: number, label: string, o: number, color: string) => (
    <P x={x} y={y} center o={o}>
      <div style={{ minWidth: 240, textAlign: 'center', background: C.card, border: `6px solid ${color}`, borderRadius: 24, padding: '6px 30px', fontSize: 62, fontWeight: 900 }}>{label}</div>
    </P>
  );
  return (
    <>
      <P x={960} y={110} center o={aO}>
        <span style={{ position: 'relative' }}>
          <span style={{ opacity: 1 - aH }}><Tex tex={T`P(x)=a_kx^k+\cdots+a_1x+a_0`} size={64} /></span>
          <span style={{ position: 'absolute', left: 0, top: 0, opacity: aH }}><Tex tex={T`P(x)=a_kx^k+\cdots+a_1x+\colorbox{#c9f3e3}{$a_0$}`} size={64} /></span>
        </span>
      </P>
      <P x={960} y={110} center o={ease(f, l1, 12)}>
        <Tex tex={T`P(x)=a_0+x\cdot Q(x)`} size={64} />
      </P>
      <P x={960} y={205} center o={ease(f, l1 + 24, 12)}>
        <Tex tex={T`Q(x)=a_kx^{k-1}+\cdots+a_2x+a_1`} size={52} />
      </P>
      <P x={120} y={300} o={ease(f, l2, 12)}>
        <Tex tex={T`P(2)=a_0+2\cdot Q(2)`} size={64} />
      </P>
      <P x={850} y={308} o={ease(f, l2 + 40, 12)}>
        <Tex tex={T`2\cdot Q(2)\text{ is even}\Rightarrow a_0\text{ is even}`} size={48} color={C.violet} />
      </P>
      <Chip x={120} y={385} color={LC} solid o={ease(f, l2 + 80, 10)}><Tex tex="a_0=0" size={44} color="#fff" /></Chip>
      <Chip x={380} y={385} color={LC} solid o={ease(f, l2 + 90, 10)}><Tex tex="a_0=2" size={44} color="#fff" /></Chip>
      <Chip x={640} y={385} color={RED} o={ease(f, l2 + 100, 10)}><Tex tex="a_0=1" size={44} color={RED} /></Chip>
      <Line x1={625} y1={420} x2={865} y2={420} color={RED} w={8} head={false} o={ease(f, l2 + 125, 10)} />
      {node(tx, ty, '2024', ease(f, l3 - 20, 10), C.ink)}
      <Line x1={tx - 60} y1={ty + 85} x2={c1 + 60} y2={cy - 6} color={LC} w={7} o={ease(f, l3, 12)} />
      <P x={440} y={572} center o={ease(f, l3, 12)}><span style={{ fontSize: 48, fontWeight: 900, color: LC }}>+0</span></P>
      {node(c1, cy, '1012', ease(f, l3 + 10, 10), LC)}
      <P x={c1} y={cy + 92} center o={ease(f, l3 + 20, 12)}><Tex tex={T`2\,Q(2)=2024`} size={48} /></P>
      <Line x1={tx + 60} y1={ty + 85} x2={c2 - 60} y2={cy - 6} color={RC} w={7} o={ease(f, l4, 12)} />
      <P x={1100} y={572} center o={ease(f, l4, 12)}><span style={{ fontSize: 48, fontWeight: 900, color: RC }}>+2</span></P>
      {node(c2, cy, '1011', ease(f, l4 + 10, 10), RC)}
      <P x={c2} y={cy + 92} center o={ease(f, l4 + 20, 12)}><Tex tex={T`2\,Q(2)=2022`} size={48} /></P>
      <Chip x={tx} y={cy + 10} center color={C.violet} o={ease(f, l5, 12)} size={40}>↻ same puzzle, half size</Chip>
      <Card x={1340} y={450} w={520} h={330} o={ease(f, l6, 14)} border={C.muted} dashed bg="#eef0f6" style={{ padding: '16px 26px' }}>
        <Tex tex={T`n\ \text{odd}\Rightarrow a_0=1`} size={50} color={C.muted} />
        <div style={{ fontSize: 40, fontWeight: 800, color: C.muted, margin: '10px 0 0' }}>one branch:</div>
        <Tex tex={T`\dfrac{n-1}{2}`} size={56} color={C.muted} />
      </Card>
    </>
  );
};

// ---------- solution 1: the rule ----------
const Sol1Rule: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const rows = [
    T`\text{ways}(n)=\text{the number of polynomials with }P(2)=n`,
    T`n\text{ even: }\ \text{ways}(n)=\text{ways}(n/2)+\text{ways}(n/2-1)`,
    T`n\text{ odd: }\ \text{ways}(n)=\text{ways}\left(\dfrac{n-1}{2}\right)`,
    T`\text{ways}(0)=1`,
  ];
  const col = [C.ink, LC, RC, C.primary];
  return (
    <>
      {rows.map((r, i) => (
        <Card key={i} x={110} y={125 + i * 180} w={1700} h={165} border={col[i]} o={ease(f, at(scene, i, 0.08), 12)}>
          <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Tex tex={r} size={i === 0 ? 56 : 60} />
          </div>
        </Card>
      ))}
    </>
  );
};

// ---------- solution 1: the ladder ----------
type LRow = { l: number; lt: number; r?: number; rt?: number; t: number; sum?: string; side?: 'L' | 'R' };
const LAD: LRow[] = [
  { l: 2024, lt: 1, t: 0.05 },
  { l: 1012, lt: 1, r: 1011, rt: 1, t: 0.08 },
  { l: 506, lt: 1, r: 505, rt: 2, t: 0.08 },
  { l: 253, lt: 1, r: 252, rt: 3, t: 0.05, sum: '1+2=3', side: 'R' },
  { l: 126, lt: 4, r: 125, rt: 3, t: 0.05, sum: '1+3=4', side: 'L' },
  { l: 63, lt: 4, r: 62, rt: 7, t: 0.05, sum: '4+3=7', side: 'R' },
  { l: 31, lt: 11, r: 30, rt: 7, t: 0.5, sum: '4+7=11', side: 'L' },
  { l: 15, lt: 18, r: 14, rt: 7, t: 0.05, sum: '11+7=18', side: 'L' },
  { l: 7, lt: 25, r: 6, rt: 7, t: 0.5, sum: '18+7=25', side: 'L' },
  { l: 3, lt: 32, r: 2, rt: 7, t: 0.05, sum: '25+7=32', side: 'L' },
  { l: 1, lt: 39, r: 0, rt: 7, t: 0.5, sum: '32+7=39', side: 'L' },
];
const ROW_LINE = [0, 1, 2, 7, 9, 10, 10, 11, 11, 12, 12];
const RY = (i: number) => 150 + 58 * i;
const XL = 350, XLC = 520, XR = 880, XRC = 1110;

const TallyChip: React.FC<{ x: number; y: number; color: string; text: string; o: number }> = ({ x, y, color, text, o }) => (
  <P x={x} y={y + 2} o={o}>
    <div style={{ minWidth: 64, textAlign: 'center', boxSizing: 'border-box', background: `${color}22`, border: `4px solid ${color}`, color: C.ink, borderRadius: 999, padding: '0 14px', fontSize: 52, fontWeight: 900, lineHeight: '48px', height: 56 }}>{text}</div>
  </P>
);

const NUM: React.CSSProperties = { fontSize: 52, fontWeight: 900, fontVariantNumeric: 'tabular-nums', lineHeight: '56px' };

const Sol1Ladder: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const rowStart = (i: number) => at(scene, ROW_LINE[i], LAD[i].t);
  const sumShown = (i: number) => f < rowStart(i) + 60;
  const l3a = at(scene, 3, 0.1);
  const l8 = at(scene, 8, 0.1);
  const l13 = at(scene, 13, 0.1);
  const fin = at(scene, 13, 0.88);
  const lastEven = [0, 1, 2, 4];
  return (
    <>
      <P x={XL} y={104} o={ease(f, 4, 10)}><span style={{ fontSize: 34, fontWeight: 800, color: LC }}>bigger</span></P>
      <P x={XR} y={104} o={ease(f, at(scene, 1, 0.1), 10)}><span style={{ fontSize: 34, fontWeight: 800, color: RC }}>smaller</span></P>
      {LAD.map((row, i) => {
        const s = rowStart(i);
        const o = ease(f, s, 12);
        const y = RY(i);
        const showSum = row.sum && sumShown(i);
        let rt = String(row.rt);
        if (i === 2) rt = f >= l3a && f < l3a + 70 ? '1+1' : f >= l3a + 70 ? '2' : '1';
        const col = lastEven.includes(i) ? EVEN : ODD;
        return (
          <div key={i}>
            <P x={100} y={y + 8} o={o}>
              <span style={{ fontSize: 36, fontWeight: 900, color: col, border: `4px solid ${col}`, borderRadius: 999, padding: '0 16px' }}>{lastEven.includes(i) ? 'even' : 'odd'}</span>
            </P>
            <P x={XL} y={y} o={o} style={{ lineHeight: '56px' }}><span style={{ ...NUM, color: LC }}>{row.l}</span></P>
            <TallyChip x={XLC} y={y} color={LC} text={showSum && row.side === 'L' ? row.sum! : String(row.lt)} o={o} />
            {row.r !== undefined && (
              <>
                <P x={XR} y={y} o={o} style={{ lineHeight: '56px' }}><span style={{ ...NUM, color: RC }}>{row.r}</span></P>
                <TallyChip x={XRC} y={y} color={RC} text={showSum && row.side === 'R' ? row.sum! : rt} o={o} />
              </>
            )}
          </div>
        );
      })}
      {/* row 11: the 0 that collects 39 + 7 */}
      <P x={XL} y={RY(11)} o={ease(f, l13, 12)} style={{ lineHeight: '56px' }}><span style={{ ...NUM, color: LC }}>0</span></P>
      <TallyChip x={XLC} y={RY(11)} color={LC} text={f >= fin ? '46' : '39+7'} o={ease(f, l13, 12)} />
      {f >= fin - 30 && f < fin && (
        <P x={XLC + 200} y={RY(11) + 4} o={1}><span style={{ fontSize: 52, fontWeight: 900, color: C.muted }}>= ?</span></P>
      )}

      {/* arrows: 2024 → 1012 / 1011, 1012 → 506 / 505, 1011 → 505 */}
      <Line x1={XL - 26} y1={RY(0) + 24} x2={XL - 26} y2={RY(1) + 36} color={LC} w={4} o={ease(f, at(scene, 1, 0.1), 10)} />
      <P x={XL - 92} y={RY(0) + 12} o={ease(f, at(scene, 1, 0.12), 10)}><span style={{ fontSize: 36, fontWeight: 900, color: LC }}>+0</span></P>
      <Line x1={XLC + 110} y1={RY(0) + 28} x2={XR - 14} y2={RY(1) + 28} color={RC} w={4} o={ease(f, at(scene, 1, 0.15), 10)} />
      <P x={XR - 70} y={RY(0) - 4} o={ease(f, at(scene, 1, 0.17), 10)}><span style={{ fontSize: 36, fontWeight: 900, color: RC }}>+2</span></P>
      <Line x1={XL - 26} y1={RY(1) + 24} x2={XL - 26} y2={RY(2) + 36} color={LC} w={4} o={ease(f, at(scene, 2, 0.1), 10)} />
      <Line x1={XLC + 110} y1={RY(1) + 28} x2={XR - 14} y2={RY(2) + 28} color={RC} w={4} o={ease(f, at(scene, 2, 0.3), 10)} />
      <Line x1={XR + 135} y1={RY(1) + 22} x2={XR + 135} y2={RY(2) + 36} color={RC} w={4} o={ease(f, l3a, 10)} />
      <P x={XR + 152} y={RY(1) + 24} o={ease(f, l3a, 10)}><span style={{ fontSize: 36, fontWeight: 900, color: RC }}>+1</span></P>

      {/* odd bigger: only left; even smaller: both (arrows + ghost preview of the next row) */}
      <P x={XL} y={RY(4)} o={0.3 * vis(f, l8, rowStart(4))} style={{ lineHeight: '56px' }}><span style={NUM}>126</span></P>
      <P x={XR} y={RY(4)} o={0.3 * vis(f, l8, rowStart(4))} style={{ lineHeight: '56px' }}><span style={NUM}>125</span></P>
      <Line x1={XL - 26} y1={RY(3) + 24} x2={XL - 26} y2={RY(4) + 36} color={LC} w={4} o={vis(f, l8, at(scene, 9, 0.3), 10)} />
      <Line x1={XR + 135} y1={RY(3) + 22} x2={XR + 135} y2={RY(4) + 36} color={RC} w={4} o={vis(f, l8 + 25, at(scene, 9, 0.3), 10)} />
      <Line x1={XR - 10} y1={RY(3) + 54} x2={XL + 110} y2={RY(4) + 14} color={RC} w={4} o={vis(f, l8 + 25, at(scene, 9, 0.3), 10)} />

      {/* neighbors brackets and ghost preview */}
      {[1, 2].map((i) => (
        <div key={i} style={{ position: 'absolute', left: XL - 20, top: RY(i) - 2, width: XRC + 240 - XL, height: 64, boxSizing: 'border-box', border: `4px solid ${ODD}`, borderRadius: 20, opacity: vis(f, at(scene, 4, 0.1 + 0.2 * (i - 1)), at(scene, 5, 0.1)) }} />
      ))}
      <P x={1340} y={RY(1) + 6} o={vis(f, at(scene, 4, 0.2), at(scene, 5, 0.1))}><span style={{ fontSize: 48, fontWeight: 900, color: ODD }}>neighbors</span></P>
      <P x={XL} y={RY(3)} o={0.3 * vis(f, at(scene, 4, 0.6), rowStart(3))} style={{ lineHeight: '56px' }}><span style={NUM}>253</span></P>
      <P x={XR} y={RY(3)} o={0.3 * vis(f, at(scene, 4, 0.6), rowStart(3))} style={{ lineHeight: '56px' }}><span style={NUM}>252</span></P>

      {/* rule cards */}
      <Card x={1340} y={120} w={540} h={210} border={LC} o={ease(f, at(scene, 5, 0.15), 14)}>
        <div style={{ padding: '12px 26px', fontSize: 48, fontWeight: 900, lineHeight: 1.2 }}>
          bigger <span style={{ color: EVEN }}>even</span> →<br />add <span style={{ color: LC }}>LEFT</span><br />into <span style={{ color: RC }}>RIGHT</span>
        </div>
      </Card>
      <Card x={1340} y={360} w={540} h={210} border={RC} o={ease(f, at(scene, 6, 0.15), 14)}>
        <div style={{ padding: '12px 26px', fontSize: 48, fontWeight: 900, lineHeight: 1.2 }}>
          bigger <span style={{ color: ODD }}>odd</span> →<br />add <span style={{ color: RC }}>RIGHT</span><br />into <span style={{ color: LC }}>LEFT</span>
        </div>
      </Card>
      <ArrowBadge start={at(scene, 13, 0.97)} />
      <Chime from={at(scene, 13, 0.97)} />
    </>
  );
};

const ArrowBadge: React.FC<{ start: number }> = ({ start }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  if (s <= 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: 1380, top: 640, width: 440, height: 150, borderRadius: 40, background: C.green, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 100, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>
      46 (C)
    </div>
  );
};

// ---------- solution 2: the binary walk ----------
const B2024 = '11111101000';
const CX = (j: number) => 250 + 132 * j;
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const LADL = [2024, 1012, 506, 253, 126, 63, 31, 15, 7, 3, 1];
  const l1 = at(scene, 1, 0.05);
  const l2 = at(scene, 2, 0.05);
  const l3 = at(scene, 3, 0.05);
  const l4 = at(scene, 4, 0.3);
  const l5 = at(scene, 5, 0.1);
  const l6 = at(scene, 6, 0);
  const l7 = at(scene, 7, 0.4);
  const pairs: [number, number][] = [[1, 1], [1, 2], [1, 3], [4, 3], [4, 7], [11, 7], [18, 7], [25, 7], [32, 7], [39, 7], [46, 7]];
  const bin = ['11111101000', '1111110100', '111111010', '11111101'];
  const nums = ['2024', '1012', '506', '253'];
  const pairT = (r: number) => at(scene, 6, 0.04 + r * 0.075 + (r === 10 ? 0.04 : 0));
  return (
    <>
      {LADL.map((n, r) => {
        const j = 10 - r;
        const odd = n % 2 === 1;
        const o = ease(f, at(scene, 0, 0.05 + r * 0.07), 10);
        return (
          <div key={r}>
            <P x={CX(j)} y={118} center o={o}><span style={{ fontSize: 52, fontWeight: 900, color: LC }}>{n}</span></P>
            <P x={CX(j)} y={192} center o={o}><span style={{ fontSize: 36, fontWeight: 900, color: odd ? ODD : EVEN, border: `3px solid ${odd ? ODD : EVEN}`, borderRadius: 999, padding: '0 12px' }}>{odd ? 'odd' : 'even'}</span></P>
          </div>
        );
      })}
      {/* L1: halving drops the last binary digit */}
      {bin.map((b, i) => {
        const o = vis(f, l1 + i * 30, l2);
        return (
          <div key={i}>
            <P x={330} y={330 + i * 100} o={o}>
              <span style={{ fontSize: 56, fontWeight: 900, color: LC }}>{nums[i]}</span>
              <span style={{ fontSize: 56, fontWeight: 900 }}> = </span>
              <span style={{ fontSize: 64, fontWeight: 900, letterSpacing: 10, fontVariantNumeric: 'tabular-nums' }}>
                {b.slice(0, -1)}
                <span style={{ color: RED, border: `4px solid ${RED}`, borderRadius: 12, padding: '0 8px', marginLeft: 6 }}>{b.slice(-1)}</span>
              </span>
            </P>
            {i > 0 && <P x={1080} y={338 + i * 100} o={o}><span style={{ fontSize: 40, fontWeight: 900, color: C.muted }}>← ÷2, round down</span></P>}
          </div>
        );
      })}
      {/* L2-L3: the 11 binary digits */}
      <Cells digits={B2024} cx0={CX(0)} pitch={132} y={250} tint o={(j) => ease(f, l2 + j * 3, 10)} hi={(j) => (f >= l3 + j * 14 && f < l3 + j * 14 + 14 ? 1 : 0)} />
      <Line x1={1700} y1={408} x2={230} y2={408} color={C.violet} w={6} o={ease(f, l2 + 20, 12)} />
      <P x={960} y={358} center o={ease(f, l2 + 20, 12)}><span style={{ fontSize: 40, fontWeight: 900, color: C.violet }}>read from the right</span></P>
      {/* L4: start pair, L6: the walk */}
      <P x={CX(10) + 132} y={500} center o={ease(f, l4, 12)}><Pair l={1} r={0} size={48} /></P>
      {pairs.map(([l, r], k) => (
        <P key={k} x={CX(10 - k)} y={k % 2 ? 500 : 430} center o={ease(f, pairT(k), 10)}><Pair l={l} r={r} size={48} /></P>
      ))}
      <P x={CX(10) + 132} y={560} center o={ease(f, l4, 12)}><span style={{ fontSize: 36, fontWeight: 800, color: C.muted }}>start</span></P>
      {/* rule chips */}
      <Chip x={430} y={640} color={LC} o={ease(f, l5, 12)} size={48}>0: left → right</Chip>
      <Chip x={1060} y={640} color={RC} o={ease(f, l5 + 20, 12)} size={48}>1: right → left</Chip>
      <P x={960} y={578} center o={ease(f, pairT(5), 12) * 0.9}>
        <span style={{ fontSize: 40, fontWeight: 800, color: C.muted }}>= the same tallies as the ladder rows</span>
      </P>
      {/* circle the final 46 */}
      {f >= at(scene, 6, 0.93) && (
        <div style={{ position: 'absolute', left: CX(0) - 115, top: 424, width: 230, height: 70, boxSizing: 'border-box', border: `6px solid ${C.green}`, borderRadius: 40, opacity: ease(f, at(scene, 6, 0.93), 8) }} />
      )}
      <P x={960} y={735} center o={ease(f, l7, 14)}>
        <div style={{ background: C.card, borderRadius: 28, padding: '14px 36px', fontSize: 52, fontWeight: 900, border: `5px solid ${C.violet}` }}>1,000,000 → 20 binary digits</div>
      </P>
    </>
  );
};

// ---------- traps ----------
const TCard: React.FC<{ head: string; o: number; children: React.ReactNode }> = ({ head, o, children }) => (
  <Card x={110} y={120} w={1700} h={700} o={o} border={RED}>
    <div style={{ background: RED, color: '#fff', fontSize: 62, fontWeight: 900, padding: '10px 40px' }}>{head}</div>
    {children}
  </Card>
);

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sA = at(scene, 0, 0), eA = at(scene, 2, 0);
  const sB = eA, eB = at(scene, 3, 0);
  const sD = eB, eD = at(scene, 4, 0);
  const sE = eD;
  const walk: [number, number][] = [[1, 1], [1, 2], [3, 2], [3, 5], [8, 5], [13, 5], [18, 5], [23, 5], [28, 5], [33, 5]];
  const d1012 = '1111110100';
  const cx = (j: number) => 330 + 140 * j;
  const l1 = at(scene, 1, 0);
  const oA = vis(f, sA, eA, 12), oB = vis(f, sB, eB, 12), oD = vis(f, sD, eD, 12), oE = vis(f, sE, undefined, 12);
  return (
    <>
      <TCard head="A   33" o={oA}>
        <P x={140} y={270} o={ease(f, sA + 25, 12)}>
          <Tex tex={T`P(2)=2025\ \Rightarrow\ \text{odd}\ \Rightarrow\ a_0=1\ \Rightarrow\ Q(2)=1012`} size={54} />
        </P>
        <Cells digits={d1012} cx0={cx(0)} pitch={140} y={370} size={64} box={92} o={(j) => ease(f, l1 + j * 2, 10)} hi={() => 0} />
        <P x={cx(9) + 140} y={370} o={ease(f, l1 + 20, 10)}><span style={{ position: 'absolute' }} /></P>
        {walk.map(([l, r], k) => (
          <P key={k} x={cx(9 - k)} y={480} center o={ease(f, l1 + 50 + k * 17, 10)}><Pair l={l} r={r} size={40} /></P>
        ))}
        <P x={960} y={590} center o={ease(f, at(scene, 1, 0.85), 12)}>
          <Tex tex={T`=\text{ways}(2025)\neq\text{ways}(2024)`} size={56} />
        </P>
      </TCard>
      <TCard head="B   45" o={oB}>
        <P x={960} y={230} center o={ease(f, sB + 20, 12)}><Tex tex={T`46-1=45`} size={84} /></P>
        <P x={960} y={360} center o={ease(f, sB + 45, 12)}>
          <span style={{ position: 'relative', display: 'inline-block' }}>
            <Tex tex={T`x^{10}+x^9+x^8+x^7+x^6+x^5+x^3`} size={62} />
            <span style={{ position: 'absolute', left: -10, right: -10, top: '50%', height: 8, background: RED, borderRadius: 4, transformOrigin: 'left', transform: `scaleX(${ease(f, sB + 90, 16)})` }} />
          </span>
        </P>
        <P x={960} y={470} center o={ease(f, sB + 70, 12)}><Tex tex={T`1024+512+256+128+64+32+8=2024`} size={50} /></P>
        <P x={960} y={590} center o={ease(f, sB + 110, 12)}><span style={{ fontSize: 48, fontWeight: 900, color: RED }}>drop it → 45 (it is one of the 46)</span></P>
      </TCard>
      <TCard head="D   47" o={oD}>
        <P x={960} y={220} center o={ease(f, sD + 20, 12)}><Tex tex={T`46+1=47`} size={84} /></P>
        <P x={960} y={370} center o={ease(f, sD + 60, 12)}><Tex tex={T`P(x)=2024`} size={84} /></P>
        <P x={960} y={490} center o={ease(f, sD + 100, 12)}><Tex tex={T`\textcolor{#ef4343}{2024>2}`} size={80} /></P>
        <P x={960} y={600} center o={ease(f, sD + 120, 12)}><span style={{ fontSize: 48, fontWeight: 900, color: RED }}>coefficient too big</span></P>
      </TCard>
      <TCard head="E   1013" o={oE}>
        <P x={960} y={210} center o={ease(f, sE + 15, 12)}><span style={{ fontSize: 62, fontWeight: 900 }}>coefficients 0–3 → <span style={{ color: RED }}>1013</span> ways</span></P>
        <P x={960} y={340} center o={ease(f, at(scene, 4, 0.5), 12)}><span style={{ fontSize: 62, fontWeight: 900, color: C.primary }}>ours: 0, 1, 2</span></P>
        <Chip x={960} y={460} center solid color={C.green} size={80} o={ease(f, at(scene, 4, 0.8), 12)}>C   46</Chip>
      </TCard>
      <Chime from={at(scene, 4, 0.85)} />
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Card x={160} y={170} w={1600} style={{ padding: '24px 44px', fontSize: 58, fontWeight: 600, lineHeight: 1.5 }} o={ease(f, 0, 12)}>
        Every coefficient 0, 1 or 2. How many polynomials have <Tex tex="P(2)=40" size={58} />?
      </Card>
      <P x={960} y={420} center o={ease(f, at(scene, 1, 0.3), 14)}><Tex tex="P(2)=40" size={150} /></P>
    </>
  );
};

const Try2: SceneComponent = ({ scene }) => (
  <>
    <Card x={160} y={105} w={1600} style={{ padding: '24px 44px', fontSize: 46, fontWeight: 600, lineHeight: 1.5 }}>
      Every coefficient 0, 1 or 2. How many polynomials have <Tex tex="P(2)=40" size={46} />?
    </Card>
    <Chip x={960} y={245} center color={C.violet} size={44}>use the binary walk</Chip>
    <Countdown scene={scene} seconds={5} x={960} y={618} tick={TICK} />
  </>
);

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const d = '101000';
  const x0 = 560, pitch = 160;
  const l1 = at(scene, 1, 0), l2 = at(scene, 2, 0), l3 = at(scene, 3, 0);
  const pairs: [number, number][] = [[1, 1], [1, 2], [1, 3], [4, 3], [4, 7], [11, 7]];
  const ptimes = [0.1, 0.27, 0.4, 0.55, 0.68, 0.82];
  const hiT = (j: number) => at(scene, 1, 0.5 + 0.08 * (5 - j)); // j=5 is the rightmost digit
  return (
    <>
      <P x={960} y={120} center o={ease(f, 4, 12)}><Tex tex={T`40=101000_2`} size={72} /></P>
      <Cells digits={d} cx0={x0} pitch={pitch} y={240} size={80} box={116} o={(j) => ease(f, j * 5, 10)} hi={(j) => (f >= hiT(j) && f < hiT(j) + 18 ? 1 : 0)} />
      <Line x1={1500} y1={400} x2={440} y2={400} color={C.violet} w={6} o={ease(f, l1, 12)} />
      <P x={960} y={415} center o={ease(f, l1, 12)}><span style={{ fontSize: 48, fontWeight: 900, color: C.violet }}>read from the right</span></P>
      <P x={x0 + 5 * pitch + pitch} y={560} center o={ease(f, l1 + 20, 12)}><Pair l={1} r={0} size={52} /></P>
      <P x={x0 + 5 * pitch + pitch + 190} y={570} center o={ease(f, l1 + 20, 12)}><span style={{ fontSize: 40, fontWeight: 800, color: C.muted }}>start</span></P>
      {pairs.map(([l, r], k) => (
        <P key={k} x={x0 + (5 - k) * pitch} y={k % 2 ? 560 : 480} center o={ease(f, at(scene, 2, ptimes[k]), 10)}><Pair l={l} r={r} size={52} /></P>
      ))}
      {f >= l3 + 4 && (
        <div style={{ position: 'absolute', left: x0 - 118, top: 550, width: 236, height: 80, boxSizing: 'border-box', border: `6px solid ${C.green}`, borderRadius: 40, opacity: ease(f, l3 + 4, 8) }} />
      )}
      <Chime from={at(scene, 3, 0.99)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l0 = at(scene, 0, 0.1), l1 = at(scene, 1, 0.1);
  const node = (x: number, y: number, label: string, color: string, o: number) => (
    <P x={x} y={y} center o={o}>
      <div style={{ minWidth: 190, textAlign: 'center', background: C.card, border: `6px solid ${color}`, borderRadius: 22, padding: '4px 22px', fontSize: 56, fontWeight: 900 }}>{label}</div>
    </P>
  );
  const so = ease(f, at(scene, 2, 0.1), 14);
  return (
    <>
      {node(440, 170, '2024', C.ink, ease(f, l0, 12))}
      <Line x1={400} y1={250} x2={270} y2={355} color={LC} w={6} o={ease(f, l0 + 25, 12)} />
      <Line x1={480} y1={250} x2={610} y2={355} color={RC} w={6} o={ease(f, l0 + 40, 12)} />
      <P x={215} y={290} o={ease(f, l0 + 25, 12)}><span style={{ fontSize: 40, fontWeight: 900, color: LC }}>+0</span></P>
      <P x={620} y={290} o={ease(f, l0 + 40, 12)}><span style={{ fontSize: 40, fontWeight: 900, color: RC }}>+2</span></P>
      {node(250, 380, '1012', LC, ease(f, l0 + 30, 12))}
      {node(630, 380, '1011', RC, ease(f, l0 + 45, 12))}
      <P x={440} y={520} center o={ease(f, l0 + 70, 12)}><span style={{ fontSize: 46, fontWeight: 900, color: C.violet }}>even or odd, then halve</span></P>
      <Cells digits="101000" cx0={1020} pitch={130} y={180} size={64} box={96} tint o={() => ease(f, l1, 12)} />
      <P x={1020 + 2.5 * 130} y={330} center o={ease(f, l1 + 20, 12)}><Pair l="L" r="R" size={64} /></P>
      <P x={1100} y={450} o={ease(f, l1 + 40, 12)}>
        <span style={{ fontSize: 44, fontWeight: 900, color: LC }}>0: add L into R</span>
      </P>
      <P x={1100} y={530} o={ease(f, l1 + 60, 12)}>
        <span style={{ fontSize: 44, fontWeight: 900, color: RC }}>1: add R into L</span>
      </P>
      {so > 0.01 && <SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />}
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-small': Sol1Small,
  'sol1-peel': Sol1Peel,
  'sol1-rule': Sol1Rule,
  'sol1-ladder': Sol1Ladder,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the doubling coins, each ×0/1/2, no answer.
export const Thumb: React.FC = () => {
  const rows = [COINS.slice(0, 4), COINS.slice(4, 8), COINS.slice(8)];
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['How Many', 'Ways?']}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14, alignItems: 'flex-start', width: 640 }}>
        {rows.map((row, ri) => (
          <div key={ri} style={{ display: 'flex', gap: 22 }}>
            {row.map((v) => (
              <div key={v} style={{ width: 128, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <div style={{ width: 124, height: 124, boxSizing: 'border-box', borderRadius: '50%', background: GOLD, border: '7px solid #d99a1a', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: v.length > 3 ? 44 : 58, fontWeight: 900, color: '#5a3d00' }}>{v}</div>
                <div style={{ marginTop: -14, background: C.violet, color: '#fff', borderRadius: 999, padding: '0 12px', fontSize: 32, fontWeight: 900 }}>×0/1/2</div>
              </div>
            ))}
          </div>
        ))}
        <div style={{ fontSize: 92, fontWeight: 900, color: C.ink, marginTop: -6 }}>= 2024 ¢</div>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
