import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-growing-digits-need-five';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const VIO = C.violet;
const RED = C.red;
const OK = C.green;
const GREY = '#a9b0c0';

type Words = Record<string, [string, number][]>;
/** Scene-relative frame of a spoken phrase in line i (word timing, words.json); throws when it isn't there. */
const wf = (s: Scene, i: number, phrase: string, nth = 0) => {
  const ws = (WORDS as unknown as Words)[`${s.id}:${i}`];
  const tk = phrase.split(' ');
  let seen = 0;
  for (let k = 0; k + tk.length <= ws.length; k++) {
    if (tk.every((t, j) => ws[k + j][0] === t) && seen++ === nth) return s.lines[i].from + ws[k][1];
  }
  throw new Error(`phrase "${phrase}" (${nth}) not in line ${i} of ${s.id}`);
};
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 6;

// ---------- the digit characters ----------
const H = (d: number) => 100 + 14 * d; // taller = larger digit
/** One digit character standing on (x, y). `label` '?' hides the digit. */
const Dig: React.FC<{ d: number; x: number; y: number; k?: number; o?: number; color?: string; label?: string; ticket?: number }> = ({ d, x, y, k = 1, o = 1, color, label, ticket = 0 }) => {
  if (o <= 0) return null;
  const h = H(d);
  const c = color ?? (label ? GREY : d === 5 ? GRN : VIO);
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`} opacity={o}>
      <path d={`M0 ${-h} v-18 M0 ${-h - 14} q-20 -4 -24 -22 q22 0 24 22 q2 -22 24 -22 q-4 18 -24 22`} stroke={C.primary} strokeWidth={5} fill={C.primary} strokeLinejoin="round" />
      <rect x={-50} y={-h} width={100} height={h} rx={34} fill={c} />
      {[-17, 17].map((e) => <g key={e}><circle cx={e} cy={-h + 25} r={11} fill="#fff" /><circle cx={e + 2} cy={-h + 26} r={5.5} fill={C.ink} /></g>)}
      <text x={0} y={-12} textAnchor="middle" fontSize={66} fontWeight={900} fill="#fff">{label ?? d}</text>
      {ticket > 0 && (
        <g transform={`translate(88 ${-h + 6}) rotate(-10) scale(${ticket})`}>
          <rect x={-42} y={-28} width={84} height={56} rx={8} fill="#fff" stroke={GRN} strokeWidth={6} />
          <path d="M0 -17 L5 -6 L17 -5 L8 3 L11 15 L0 9 L-11 15 L-8 3 L-17 -5 L-5 -6 Z" fill={GRN} />
        </g>
      )}
    </g>
  );
};
const Pad: React.FC<{ x: number; y: number; w?: number; hot?: number }> = ({ x, y, w = 140, hot = 0 }) => (
  <ellipse cx={x} cy={y} rx={w / 2} ry={w * 0.11} fill={hot > 0.01 ? C.primarySoft : '#eceef5'} stroke={hot > 0.01 ? GRN : GREY} strokeWidth={5} strokeDasharray="14 10" />
);
/** Walk along legs [start frame, x, y]; hops while moving. */
const walk = (f: number, x0: number, y0: number, legs: [number, number, number][], dur = 24): { x: number; y: number } => {
  let x = x0, y = y0, hop = 0;
  for (const [s, tx, ty] of legs) {
    const p = ease(f, s, dur);
    x += (tx - x) * p;
    y += (ty - y) * p;
    if (p > 0 && p < 1) hop = Math.abs(Math.sin(p * Math.PI * 3)) * 16;
  }
  return { x, y: y - hop };
};
const Cross: React.FC<{ x: number; y: number; r?: number; start: number }> = ({ x, y, r = 34, start }) => {
  const s = pop(useCurrentFrame(), start);
  return s <= 0 ? null : (
    <g transform={`translate(${x} ${y}) scale(${s * r / 27})`}>
      <circle r={27} fill={RED} stroke="#fff" strokeWidth={4} />
      <path d="M-10 -10 L10 10 M10 -10 L-10 10" stroke="#fff" strokeWidth={6} strokeLinecap="round" />
    </g>
  );
};
const Tick: React.FC<{ x: number; y: number; r?: number; start: number }> = ({ x, y, r = 34, start }) => {
  const s = pop(useCurrentFrame(), start);
  return s <= 0 ? null : (
    <g transform={`translate(${x} ${y}) scale(${s * r / 27})`}>
      <circle r={27} fill={OK} stroke="#fff" strokeWidth={4} />
      <path d="M-12 1 L-3 10 L13 -8" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
};
const Arrow: React.FC<{ a: [number, number]; b: [number, number]; p: number }> = ({ a, b, p }) => {
  if (p <= 0) return null;
  const e = [a[0] + (b[0] - a[0]) * p, a[1] + (b[1] - a[1]) * p];
  const deg = (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI;
  return (
    <g stroke={GRN} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" fill="none">
      <line x1={a[0]} y1={a[1]} x2={e[0]} y2={e[1]} />
      <path d="M-26 -20 L0 0 L-26 20" transform={`translate(${e[0]} ${e[1]}) rotate(${deg})`} />
    </g>
  );
};
/** The club: awning, sign and a floor for the spots. */
const Club: React.FC<{ x: number; y: number; w: number; h: number; o?: number }> = ({ x, y, w, h, o = 1 }) => (
  <g opacity={o}>
    <rect x={x} y={y} width={w} height={h} rx={30} fill="#fff" stroke={VIO} strokeWidth={6} />
    <path d={`M${x} ${y + 84} V${y + 30} Q${x} ${y} ${x + 30} ${y} H${x + w - 30} Q${x + w} ${y} ${x + w} ${y + 30} V${y + 84} Z`} fill={VIO} />
    <text x={x + w / 2} y={y + 60} textAnchor="middle" fontSize={50} fontWeight={900} fill="#fff">CLUB</text>
  </g>
);

// ---------- text pieces ----------
const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, size = 50, color = C.ink, center, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, transform: center ? 'translateX(-50%)' : undefined, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: 900, color, opacity: ease(f, start, 8) }}>{children}</div>;
};
type Part = [string, number, number?];
/** KaTeX parts on one row, each at its own frame (and gone at its optional end). */
const Eq: React.FC<{ x: number; y: number; parts: Part[]; size?: number; color?: string; last?: string }> = ({ x, y, parts, size = 62, color = C.ink, last }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center' }}>
      {parts.map(([t, s, e = INF], i) => (f >= e ? null : (
        <span key={i} style={{ opacity: parts[i - 1]?.[2] === s ? Number(f >= s) : ease(f, s, 8) /* a '?' is swapped without a blink */, marginLeft: i && t.startsWith('=') ? 8 : 0 }}><Tex tex={t} size={size} color={last && i === parts.length - 1 ? last : color} /></span>
      )))}
    </div>
  );
};
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  return f < from || f >= to ? null : <>{children}</>;
};
const Hl: React.FC<{ on?: number; children: React.ReactNode }> = ({ on = INF, children }) => {
  const p = ease(useCurrentFrame(), on, 16);
  return <span style={{ backgroundImage: 'linear-gradient(rgba(12,194,129,0.28), rgba(12,194,129,0.28))', backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8 }}>{children}</span>;
};
const VALUES = [28, 56, 70, 84, 126];
/** The five choices. `pulse[i]`: spoken at; `bad`: red chip, struck from `badX`; `good`: B turns green at. */
const Opts: React.FC<{ y: number; pulse?: number[]; bad?: number; badX?: number; good?: number }> = ({ y, pulse, bad, badX = INF, good = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 195, top: y, display: 'flex', gap: 20 }}>
      {VALUES.map((v, i) => {
        const t = pulse ? (f - pulse[i]) / 20 : -1;
        const pl = t > 0 && t < 1 ? Math.sin(t * Math.PI) : 0;
        const g = i === 1 && f >= good;
        const r = i === bad;
        return (
          <div key={v} style={{ position: 'relative', width: 290, height: 86, boxSizing: 'border-box', borderRadius: 20, background: g ? OK : '#fff', color: g ? '#fff' : r ? RED : C.ink, border: `5px solid ${g ? OK : r ? RED : pl > 0.01 ? VIO : C.line}`, transform: `scale(${1 + 0.08 * pl})`, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 20, fontSize: 54, fontWeight: 900 }}>
            <span style={{ fontSize: 48, color: g ? '#fff' : r ? RED : C.muted }}>{'ABCDE'[i]}</span>{v}
            {r && <div style={{ position: 'absolute', left: 30, top: 34, height: 9, borderRadius: 5, width: 230 * ease(f, badX, 10), background: RED }} />}
          </div>
        );
      })}
    </div>
  );
};
const QCard: React.FC<{ x: number; y: number; w: number; size?: number; start?: number; children: React.ReactNode }> = ({ x, y, w, size = 52, start = -99, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: '#fff', borderRadius: 30, padding: '26px 40px', fontSize: size, fontWeight: 700, lineHeight: 1.36, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(useCurrentFrame(), start, 10) }}>{children}</div>
);
const Chime: React.FC<{ start: number }> = ({ start }) => <Sequence from={start} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.28} /></Sequence>;
/** A number standing as characters, centred on x. */
const Num: React.FC<{ ds: number[]; x: number; y: number; k?: number; gap?: number; starts: number[]; red?: number[] }> = ({ ds, x, y, k = 1, gap = 112, starts, red = [] }) => {
  const f = useCurrentFrame();
  return <>{ds.map((d, i) => <Dig key={i} d={d} x={x + (i - (ds.length - 1) / 2) * gap * k} y={y} k={k} o={ease(f, starts[Math.min(i, starts.length - 1)] + (i >= starts.length ? 4 * (i - starts.length + 1) : 0), 8)} color={red.includes(i) ? RED : undefined} />)}</>;
};

// ---------- question ----------
/** Empty spots and a loose 5: p = 0 big (intro), 1 small on top of the question card. */
const Spots: React.FC<{ p: number; five: number; arrow: number }> = ({ p, five, arrow }) => {
  const m = (a: number, b: number) => a + (b - a) * p;
  const f = useCurrentFrame();
  return (
    <Stage>
      {range(4).map((i) => <Pad key={i} x={m(330, 560) + i * m(250, 150)} y={m(740, 290)} w={m(180, 120)} />)}
      <Arrow a={[m(330, 1420), m(560, 280)]} b={[m(1080, 1640), m(290, 180)]} p={arrow} />
      <Dig d={5} x={m(1500, 1240)} y={m(700, 290) + Math.sin(f / 12) * 8 * (1 - p)} k={m(1.7, 0.76)} o={five} />
    </Stage>
  );
};
const Intro: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Spots p={0} five={ease(f, wf(s, 0, 'five'), 8)} arrow={ease(f, wf(s, 0, 'only'), 20)} />
      <Label x={520} y={270} start={wf(s, 0, 'grow')} size={64} color={GRN} center>growing</Label>
    </>
  );
};
const Question: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Spots p={ease(f, 0, 22)} five={1} arrow={1} />
      <QCard x={100} y={330} w={1720} start={16}>
        How many four-digit numbers have digits that get <Hl on={wf(s, 2, 'larger')}>larger from left to right</Hl> (each digit is larger than the one before it) and <Hl on={wf(s, 2, 'include')}>include the digit 5</Hl>?
      </QCard>
      <div style={fadeUp(f, 26, 10)}>
        <Opts y={690} pulse={['twenty-eight', 'fifty-six', 'seventy', 'eighty-four', 'one hundred'].map((w) => wf(s, 3, w))} />
      </div>
    </>
  );
};
const ASK = <>How many <b>four-digit</b> numbers have digits that get larger from left to right and include the digit <b style={{ color: GRN }}>5</b>?</>;
const Asked: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const z = wf(s, 2, 'help'); // the third example's label stays up 2.5 s
  const flat = wf(s, 1, "doesn't");
  const zp = walk(f, 330, 770, [[wf(s, 2, 'go first'), 700, 770]]);
  return (
    <>
      <QCard x={100} y={126} w={1720} size={48}>{ASK}</QCard>
      <Opts y={340} />
      <Win to={z}>
        <Stage>
          <Num ds={[2, 4, 5, 9]} x={330} y={745} starts={[0, 4, wf(s, 0, 'five'), wf(s, 0, 'five') + 4]} />
          <Num ds={[2, 4, 6, 9]} x={960} y={745} starts={[wf(s, 1, 'two four'), wf(s, 1, 'two four') + 4, wf(s, 1, 'six'), wf(s, 1, 'six') + 4]} />
          <Num ds={[2, 5, 5, 9]} x={1590} y={745} starts={[wf(s, 1, 'two five'), wf(s, 1, 'two five') + 4, wf(s, 1, 'five nine'), wf(s, 1, 'five nine') + 4]} />
          <Tick x={150} y={795} start={wf(s, 0, 'grows')} />
          <Cross x={870} y={795} start={wf(s, 1, 'no five')} />
          <Cross x={1430} y={795} start={flat} />
          <line x1={1488} y1={572} x2={1488 + 204 * ease(f, flat, 10)} y2={572} stroke={RED} strokeWidth={9} strokeLinecap="round" opacity={f >= flat ? 1 : 0} />
        </Stage>
        <Label x={200} y={765} start={wf(s, 0, 'grows')} color={OK}>grows<span style={{ opacity: ease(f, wf(s, 0, 'has'), 8) }}>, has a 5</span></Label>
        <Label x={920} y={765} start={wf(s, 1, 'no five')} color={RED}>no 5</Label>
        <Label x={1480} y={765} start={flat} color={RED}>5, 5: not larger</Label>
      </Win>
      <Win from={z}>
        <Stage>
          {range(4).map((i) => <Pad key={i} x={700 + i * 170} y={770} />)}
          {[2, 6, 8].map((d, i) => <Dig key={d} d={d} label="?" x={870 + i * 170} y={770} o={ease(f, wf(s, 2, 'have'), 10)} />)}
          <Dig d={0} x={zp.x} y={zp.y} color={f >= wf(s, 2, 'then') ? RED : undefined} />
          <Cross x={700} y={600} start={wf(s, 2, 'then')} />
        </Stage>
        <Label x={1330} y={620} start={wf(s, 2, 'then')} color={RED}>only 3 digits</Label>
      </Win>
    </>
  );
};
const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={100} y={140} w={1080} size={50}>{ASK}</QCard>
    <Stage>
      {range(4).map((i) => <Pad key={i} x={230 + i * 190} y={670} w={160} />)}
      <Dig d={5} x={1060} y={670} />
    </Stage>
    <Countdown scene={scene} seconds={5} x={1540} y={420} tick={TICK} />
    <Opts y={735} />
  </>
);

// ---------- solution 1 ----------
const PADS = [300, 510, 720, 930];
const GY = 650;
const Q8: [number, number, number][] = [1, 2, 3, 4, 6, 7, 8, 9].map((d, i) => [d, 1270 + (i % 4) * 155, i < 4 ? 410 : 690]);
const Ticket: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const sort = wf(s, 2, 'only growing');
  const five = walk(f, 1400, GY, [[wf(s, 0, "it's in"), PADS[0], GY], [sort, PADS[2], GY]], 30);
  // 1, 7, 4 take the free spots in the order they are called, then everybody lines up by height
  const go: Record<number, [number, number, number][]> = {
    1: [[wf(s, 2, 'one'), PADS[1], GY], [sort, PADS[0], GY]],
    7: [[wf(s, 2, 'seven'), PADS[2], GY], [sort, PADS[3], GY]],
    4: [[wf(s, 2, 'four'), PADS[3], GY], [sort, PADS[1], GY]],
  };
  const three = wf(s, 1, 'three');
  return (
    <>
      <Stage>
        <Club x={170} y={170} w={890} h={540} o={ease(f, 0, 12)} />
        {PADS.map((x, i) => <Pad key={x} x={x} y={GY} w={160} hot={i > 0 && f >= three && f < wf(s, 2, 'one') ? 1 : 0} />)}
        {Q8.map(([d, x, y], i) => {
          const p = walk(f, x, y, go[d] ?? []);
          return <Dig key={d} d={d} x={p.x} y={p.y} o={ease(f, wf(s, 1, 'eight') + i * 4, 8)} />;
        })}
        <Dig d={5} x={five.x} y={five.y} o={ease(f, 0, 12)} ticket={pop(f, wf(s, 0, 'ticket')) * (1 - ease(f, wf(s, 2, 'one'), 8))} />
      </Stage>
      <Label x={615} y={735} start={three} end={wf(s, 2, 'one')} color={GRN} center>3 spots left</Label>
      <Label x={1500} y={735} start={wf(s, 1, 'eight')} end={wf(s, 2, 'one')} color={VIO} center>8 digits waiting</Label>
      <Label x={615} y={735} start={wf(s, 2, 'one four')} size={56} center>only one order: 1457</Label>
      <Label x={1500} y={735} start={wf(s, 3, 'exactly')} color={GRN} size={56} center>1 group = 1 number</Label>
    </>
  );
};
const Count: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const done = wf(s, 4, 'fifty-six');
  const six = wf(s, 2, 'picked');
  const same = wf(s, 1, 'same');
  const slot = ['eight', 'seven', 'six'].map((w) => wf(s, 0, w));
  const orders = ['174', '471', '147', '417', '714', '741'];
  return (
    <>
      <Confetti x={1540} y={600} start={done} seed={5} />
      <Stage>
        <Dig d={5} x={230} y={370} />
        {slot.map((_, i) => <Pad key={i} x={450 + i * 200} y={370} w={160} />)}
        <Win to={wf(s, 1, 'one')}>
          {Q8.map(([d, x, y]) => {
            const gone = ({ 1: slot[1] - 14, 7: slot[2] - 14, 4: slot[2] + 24 } as Record<number, number>)[d] ?? INF; // picked: one choice fewer next time
            return <Dig key={d} d={d} x={x} y={y} o={1 - 0.8 * ease(f, gone, 10)} />;
          })}
        </Win>
        <Win from={wf(s, 1, 'one')} to={six}>
          {f >= same && <rect x={1190} y={135} width={640} height={575} rx={34} fill={C.violetSoft} stroke={VIO} strokeWidth={6} opacity={ease(f, same, 10)} />}
          <Num ds={[1, 7, 4]} x={1510} y={355} k={0.85} gap={150} starts={[wf(s, 1, 'one'), wf(s, 1, 'seven'), wf(s, 1, 'four')]} />
          <Num ds={[4, 7, 1]} x={1510} y={600} k={0.85} gap={150} starts={[wf(s, 1, 'four', 1), wf(s, 1, 'seven', 1), wf(s, 1, 'one', 1)]} />
        </Win>
      </Stage>
      {slot.map((t, i) => <Label key={i} x={450 + i * 200} y={225} start={t} size={96} color={VIO} center>{8 - i}</Label>)}
      <Label x={1510} y={635} start={same} end={six} color={VIO} center>same group</Label>
      <Win from={six}>
        <div style={{ position: 'absolute', left: 1190, top: 135, width: 640, height: 575, boxSizing: 'border-box', borderRadius: 34, border: `6px solid ${VIO}`, background: C.violetSoft }} />
        {orders.map((o, i) => (
          <Label key={o} x={1350 + (i % 2) * 320} y={175 + Math.floor(i / 2) * 135} start={i < 2 ? six - 8 : six + (i - 1) * 20} size={84} center>{o.split('').join(' ')}</Label>
        ))}
        <Label x={1510} y={610} start={wf(s, 2, 'six orders')} size={56} color={VIO} center>6 orders, 1 group</Label>
      </Win>
      <Eq x={170} y={425} parts={[['8', slot[0]], [T`\times\, 7`, slot[1]], [T`\times\, 6`, slot[2]], ['= 336', wf(s, 0, 'three hundred')]]} />
      <Eq x={170} y={530} parts={[['3', wf(s, 2, 'three times')], [T`\times\, 2`, wf(s, 2, 'two')], [T`\times\, 1`, wf(s, 2, 'one')], ['= 6', wf(s, 2, 'six orders')]]} color={VIO} />
      <Eq x={170} y={635} size={70} parts={[[T`336 \div 6`, wf(s, 2, 'divide')], ['=\\; ?', wf(s, 3, 'is'), done], ['= 56', done]]} last={OK} />
      <Win from={at(s, 3)}><div style={{ opacity: ease(f, at(s, 3), 10) }}><Opts y={760} good={wf(s, 4, 'choice')} /></div></Win>
      <Chime start={lineEnd(s, 4)} />
    </>
  );
};

// ---------- solution 2 ----------
const U = 6; // px of box width per number, so the parts are true to size: 126 = 56 + 70
/** Every growing number: green part with a 5, red part without. `off` slides the red part away. */
const Box: React.FC<{ x: number; y: number; red: number; off?: number; n5?: number; n0?: number }> = ({ x, y, red, off = 0, n5 = INF, n0 = INF }) => {
  const f = useCurrentFrame();
  const part = (dx: number, w: number, c: string, bg: string, o: number, name: string, n: number, t: number, dy = 0) => (
    <div style={{ position: 'absolute', left: x + dx, top: y + dy, width: w, height: 300, boxSizing: 'border-box', border: `6px solid ${c}`, background: bg, borderRadius: 26, opacity: o, textAlign: 'center', color: c, fontWeight: 900, fontSize: 52, paddingTop: 40 }}>
      {name}
      <div style={{ fontSize: 110, lineHeight: 1.15, opacity: ease(f, t, 8) }}>{n}</div>
    </div>
  );
  const r = ease(f, red, 12);
  return (
    <>
      <div style={{ position: 'absolute', left: x, top: y, width: 126 * U, height: 300, boxSizing: 'border-box', border: `6px solid ${VIO}`, background: C.violetSoft, borderRadius: 26, opacity: 1 - r }} />
      {part(0, 56 * U, GRN, '#e2f8f0', r, 'with a 5', 56, n5)}
      {part(56 * U, 70 * U, RED, '#fdeaea', r * (1 - 0.55 * off), 'no 5', 70, n0, off * 130)}
    </>
  );
};
const Strip: React.FC<{ start: (i: number) => number; dim?: number; y: number }> = ({ start, dim = INF, y }) => {
  const f = useCurrentFrame();
  return (
    <Stage>
      {range(9).map((i) => <Dig key={i} d={i + 1} x={1000 + i * 100} y={y} k={0.88} o={ease(f, start(i), 8) * (i === 4 ? 1 - 0.75 * ease(f, dim, 12) : 1)} />)}
      <Win from={dim}><Cross x={1400} y={y - 205} start={dim} /></Win>
    </Stage>
  );
};
const Sol2: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const all = wf(s, 0, 'every growing');
  const n = wf(s, 4, 'one hundred');
  return (
    <>
      <div style={{ opacity: ease(f, all, 10) }}><Box x={100} y={250} red={wf(s, 0, 'no five')} /></div>
      <Label x={100} y={165} start={all} color={VIO} size={54}>every growing number</Label>
      <Label x={478} y={580} start={n} color={VIO} size={110} center>126</Label>
      <Strip y={400} start={(i) => i * 3} />
      <Label x={1400} y={425} start={wf(s, 1, 'set of four')} color={VIO} center>choose a set of 4</Label>
      <Eq x={960} y={510} parts={[['9', wf(s, 2, 'nine')], [T`\times\, 8`, wf(s, 2, 'eight')], [T`\times\, 7`, wf(s, 2, 'seven')], [T`\times\, 6`, wf(s, 2, 'six')], ['= 3024', wf(s, 2, 'three thousand')]]} />
      <Eq x={960} y={615} color={VIO} parts={[['4', wf(s, 3, 'four times')], [T`\times\, 3`, wf(s, 3, 'three')], [T`\times\, 2`, wf(s, 3, 'two')], [T`\times\, 1`, wf(s, 3, 'one')], ['= 24', wf(s, 3, 'twenty-four')]]} />
      <Label x={1610} y={629} start={wf(s, 3, 'twenty-four')} color={VIO}>orders</Label>
      <Eq x={960} y={720} parts={[[T`3024 \div 24`, wf(s, 4, 'divide')], ['= 126', n]]} />
    </>
  );
};
const Sol2Less: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const no = wf(s, 0, 'no five');
  const off = ease(f, wf(s, 2, 'take away'), 24);
  const again = wf(s, 2, 'fifty-six');
  return (
    <>
      <Label x={100} y={165} start={-20} color={VIO} size={54}><span style={{ opacity: 1 - 0.6 * off }}>every growing number: 126</span></Label>
      <Box x={100} y={250} red={-20} off={off} n0={wf(s, 1, 'seventy')} n5={again} />
      <Strip y={400} start={() => -20} dim={no} />
      <Label x={1400} y={425} start={wf(s, 0, 'eight')} color={VIO} center>choose 4 from these 8</Label>
      <Eq x={960} y={510} parts={[['8', wf(s, 1, 'eight')], [T`\times\, 7`, wf(s, 1, 'seven')], [T`\times\, 6`, wf(s, 1, 'six')], [T`\times\, 5`, wf(s, 1, 'five')], ['= 1680', wf(s, 1, 'over')]]} />
      <Eq x={960} y={615} parts={[[T`1680 \div 24`, wf(s, 1, 'over') + 8], ['= 70', wf(s, 1, 'seventy')]]} last={RED} />
      <Eq x={960} y={720} parts={[['126', wf(s, 2, 'one hundred')], ['-\\; 70', wf(s, 2, 'seventy')], ['= 56', again]]} last={OK} size={70} />
      <Label x={100} y={735} start={wf(s, 3, 'easier')} color={VIO} size={54}>Count what you don't want</Label>
      <Chime start={lineEnd(s, 2)} />
    </>
  );
};

// ---------- traps ----------
const Why: React.FC<{ y: number; start: number; children: React.ReactNode }> = ({ y, start, children }) => (
  <>
    <Stage><Cross x={1130} y={y + 34} start={start} /></Stage>
    <Label x={1185} y={y} start={start} color={RED} size={56}>{children}</Label>
  </>
);
const Traps: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const t = [0, 1, 2, 3, 4].map((i) => (i ? at(s, i) : 0));
  const cur = f < t[1] ? 0 : f < t[2] ? 2 : f < t[3] ? 4 : 3;
  const x = { 0: wf(s, 0, 'five'), 2: wf(s, 1, 'those'), 4: wf(s, 2, 'number'), 3: wf(s, 4, 'one hundred') + 12 }[cur];
  const drop = ease(f, wf(s, 4, 'just'), 14);
  return (
    <>
      <Opts y={140} bad={cur} badX={x} />
      <div style={{ position: 'absolute', left: 80, top: 270, width: 1760, height: 560, boxSizing: 'border-box', border: `6px solid ${RED}`, borderRadius: 34, background: '#fff' }} />
      <Win to={t[1]}>
        <Stage>
          {range(3).map((i) => <Pad key={i} x={330 + i * 230} y={690} w={170} />)}
          <Dig d={5} x={560} y={690} k={1.3} />
          {[3, 8].map((d, i) => <Dig key={d} d={d} x={330 + i * 460} y={690} k={1.3} o={ease(f, wf(s, 0, 'two') + i * 8, 8)} />)}
        </Stage>
        <Eq x={1100} y={410} parts={[[T`8 \times 7 \div 2 = 28`, wf(s, 0, 'two')]]} />
        <Why y={560} start={x}>only 3 digits</Why>
      </Win>
      <Win from={t[1]} to={t[2]}>
        <Stage>
          {[2, 4, 6, 9].map((d, i) => <Pad key={d} x={220 + i * 170} y={690} w={150} />)}
          {[2, 4, 6, 9].map((d, i) => <Dig key={d} d={d} x={220 + i * 170} y={690} k={1.2} o={i ? ease(f, wf(s, 1, 'four') + i * 5, 8) : 1} />)}
          <Dig d={5} x={940} y={690} o={0.35} />
        </Stage>
        <Eq x={1070} y={410} parts={[[T`8 \times 7 \times 6 \times 5 \div 24 = 70`, wf(s, 1, 'four')]]} size={57} />
        <Why y={560} start={x}>no 5 at all</Why>
      </Win>
      <Win from={t[2]} to={t[3]}>
        <Label x={518} y={330} start={t[2] - 10} color={VIO} size={54} center>every growing number</Label>
        <Box x={140} y={420} red={t[2] - 20} n5={wf(s, 2, 'counts')} n0={wf(s, 2, 'counts')} />
        <Eq x={1100} y={410} parts={[['56 + 70 = 126', wf(s, 2, 'growing')]]} />
        <Why y={560} start={x}>70 have no 5</Why>
      </Win>
      <Win from={t[3]} to={t[4]}>
        <Stage>
          {[0, 1, 2, 3, 4, 6, 7, 8, 9].map((d, i) => (
            <Dig key={d} d={d} x={i < 5 ? 220 + i * 170 : 305 + (i - 5) * 170} y={i < 5 ? 520 : 800} color={d === 0 ? RED : undefined} />
          ))}
        </Stage>
        <Eq x={1100} y={410} parts={[[T`9 \times 8 \times 7 \div 6 = 84`, wf(s, 3, 'three')]]} />
        <Why y={560} start={wf(s, 3, 'zero')}>0 in the queue</Why>
      </Win>
      <Win from={t[4]}>
        <Stage>
          {[0, 1, 5, 8].map((d, i) => <Pad key={d} x={230 + i * 200} y={690} w={160} />)}
          {[0, 1, 5, 8].map((d, i) => <Dig key={d} d={d} x={230 + i * 200} y={690} k={1.25} color={d ? undefined : RED} o={d ? 1 : 1 - 0.7 * drop} />)}
          <Cross x={230} y={500} start={wf(s, 4, 'just')} />
        </Stage>
        <Eq x={1100} y={400} size={80} parts={[['0158', 0], [T`\;\rightarrow\; 158`, wf(s, 4, 'one hundred')]]} />
        <Why y={560} start={x}>only 3 digits</Why>
      </Win>
    </>
  );
};

// ---------- variant ----------
const VPADS = [350, 615, 880];
const ASK2 = (on?: number) => <>How many <b>three-digit</b> numbers have digits that get smaller from left to right and <Hl on={on}>include the digit <b style={{ color: GRN }}>5</b></Hl>?</>;
const Variant: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  return (
    <>
      <QCard x={100} y={140} w={1720} start={0}>{ASK2(wf(s, 1, 'include'))}</QCard>
      <Stage>
        {range(3).map((i) => <Pad key={i} x={600 + i * 230} y={780} w={170} />)}
        <Arrow a={[1290, 520]} b={[1560, 700]} p={ease(f, wf(s, 0, 'smaller'), 20)} />
        {[8, 5, 0].map((d, i) => <Dig key={d} d={d} x={600 + i * 230} y={780} k={1.35} o={ease(f, wf(s, 0, ['eight', 'five', 'zero'][i]), 8)} />)}
      </Stage>
      <Label x={1470} y={520} start={wf(s, 0, 'smaller')} color={GRN} size={56}>smaller</Label>
    </>
  );
};
const Try2: SceneComponent = ({ scene }) => (
  <>
    <QCard x={100} y={150} w={1080} size={50}>{ASK2()}</QCard>
    <Stage>
      {range(3).map((i) => <Pad key={i} x={270 + i * 210} y={770} w={170} />)}
      <Dig d={5} x={960} y={770} k={1.25} />
    </Stage>
    <Countdown scene={scene} seconds={5} x={1540} y={480} tick={TICK} />
  </>
);
const VariantAnswer: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const done = wf(s, 4, 'thirty-six');
  const sort = wf(s, 3, 'just one');
  const list = [0, 1, 2, 3, 4, 6, 7, 8, 9];
  const home = (d: number): [number, number] => (d < 5 ? [1230 + d * 135, 395] : [1300 + (d - 6) * 155, 680]);
  const five = walk(f, VPADS[0], GY, [[sort, VPADS[1], GY]]);
  const last = wf(s, 0, 'because');
  const back = wf(s, 1, 'nine'); // the 0 goes back to the queue
  const two = wf(s, 0, 'two');
  const legs: Record<number, [number, number, number][]> = {
    0: [[last, VPADS[2], GY], [back, ...home(0)], [wf(s, 3, 'joins') + 10, VPADS[2], GY]],
    8: [[wf(s, 3, 'pair'), VPADS[1], GY], [sort, VPADS[0], GY]],
  };
  return (
    <>
      <Confetti x={1500} y={560} start={done} seed={9} />
      <Stage>
        <Club x={170} y={170} w={890} h={540} />
        {VPADS.map((x, i) => <Pad key={x} x={x} y={GY} w={170} hot={i > 0 && f >= two && f < at(s, 2) ? 1 : 0} />)}
        {list.map((d) => {
          const p = walk(f, ...home(d), legs[d] ?? []);
          const on = d === 0 ? wf(s, 0, 'zero') : two + d * 3;
          return <Dig key={d} d={d} x={p.x} y={p.y} o={ease(f, on, 8)} />;
        })}
        <Dig d={5} x={five.x} y={five.y} ticket={1 - ease(f, at(s, 1), 8)} />
        <Win to={back}><Tick x={VPADS[2]} y={GY - 175} start={wf(s, 0, 'last')} /></Win>
      </Stage>
      <Label x={615} y={745} start={two} end={at(s, 2)} color={GRN} center>2 spots left</Label>
      <Label x={1500} y={745} start={wf(s, 1, 'nine')} end={wf(s, 2, 'each')} color={VIO} center>9 digits to pick from</Label>
      <Label x={1500} y={745} start={wf(s, 2, 'each')} color={VIO} center>8, 0 and 0, 8: same pair</Label>
      <Eq x={170} y={745} parts={[['9', wf(s, 2, 'nine')], [T`\times\, 8`, wf(s, 2, 'eight')], ['= 72', wf(s, 2, 'seventy-two')]]} />
      <Eq x={660} y={738} size={70} parts={[[T`72 \div 2`, wf(s, 2, 'take half')], ['=\\; ?', wf(s, 2, 'half'), done], ['= 36', done]]} last={OK} />
      <Chime start={lineEnd(s, 4)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const z = at(s, 1);
  const five = walk(f, 1600, 720, [[wf(s, 0, 'digit'), 750, 720]], 30);
  const no = wf(s, 1, 'no');
  const yes = wf(s, 1, 'say yes');
  const shrink = wf(s, 1, 'shrinking');
  return (
    <>
      <Win to={z}>
        <Label x={960} y={160} start={0} size={64} color={VIO} center>The big idea</Label>
        <Label x={960} y={260} start={wf(s, 0, 'must-have')} size={64} center><span style={{ color: GRN }}>1. The must-have digit</span><span style={{ opacity: ease(f, wf(s, 0, 'then'), 8) }}>&nbsp;&nbsp;2. Who joins it</span></Label>
        <Stage>
          {range(4).map((i) => <Pad key={i} x={540 + i * 210} y={720} w={170} />)}
          <Dig d={5} x={five.x} y={five.y} k={1.4} ticket={1 - ease(f, wf(s, 0, 'then'), 8)} />
          {[2, 7, 9].map((d, i) => {
            const p = ease(f, wf(s, 0, 'then') + i * 6, 14);
            return <Dig key={d} d={d} x={[540, 960, 1170][i]} y={720 - 70 * (1 - p)} k={1.4} o={p} />;
          })}
        </Stage>
      </Win>
      <Win from={z}>
        <Label x={960} y={160} start={z - 8} size={64} color={VIO} center>Can zero play?</Label>
        <Stage>
          {range(4).map((i) => <Pad key={i} x={230 + i * 180} y={700} />)}
          {[0, 2, 5, 8].map((d, i) => <Dig key={d} d={d} x={230 + i * 180} y={700} k={1.25} color={d === 0 && f >= no ? RED : undefined} o={d ? 1 : 1 - 0.5 * ease(f, no, 10)} />)}
          <Cross x={230} y={475} start={no} r={42} />
          <Win from={shrink}>
            {range(3).map((i) => <Pad key={i} x={1220 + i * 200} y={700} />)}
            {[8, 5, 0].map((d, i) => <Dig key={d} d={d} x={1220 + i * 200} y={700} k={1.25} o={ease(f, shrink, 8)} />)}
          </Win>
          <Tick x={1620} y={475} start={yes} r={42} />
        </Stage>
        <Label x={500} y={750} start={wf(s, 1, 'growing')} size={56} center>growing<span style={{ color: RED, opacity: ease(f, no, 8) }}>: no 0</span></Label>
        <Label x={1420} y={750} start={shrink} size={56} center>shrinking<span style={{ color: OK }}>: 0 can go last</span></Label>
      </Win>
      <SignOff start={wf(s, 2, 'me')} text="See you soon!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro, question: Question, asked: Asked, try1: Try1, ticket: Ticket, count: Count, sol2: Sol2, 'sol2-less': Sol2Less,
  traps: Traps, variant: Variant, try2: Try2, 'variant-answer': VariantAnswer, recap: Recap,
};
export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

/** Four growing ? characters and a loose 5: no answer, no choices, no ticket. */
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Who Gets', <span style={{ color: RED }}>a Spot?</span>]}>
    <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
      <rect x={10} y={20} width={660} height={600} rx={40} fill="#fff" stroke={C.line} strokeWidth={4} />
      {[1, 3, 6, 9].map((d, i) => (
        <g key={d}><Pad x={105 + i * 157} y={575} w={145} /><Dig d={d} label="?" x={105 + i * 157} y={575} k={1.3} color={VIO} /></g>
      ))}
      <Dig d={5} x={170} y={318} k={1.25} />
    </svg>
  </ThumbFrame>
);
