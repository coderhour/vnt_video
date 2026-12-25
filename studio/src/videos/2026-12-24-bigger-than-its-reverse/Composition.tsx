import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-bigger-than-its-reverse';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const GREY = '#e8eaf1';
const KIND: Record<string, [string, string]> = { first: ['rgba(123,97,255,0.16)', VIO], last: ['rgba(12,194,129,0.16)', GRN], mid: [GREY, '#a3a9bc'], red: ['rgba(239,67,67,0.12)', RED] };

// ---------- building blocks ----------
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * (1 - ease(f, to - 8, 8)) }}>{children}</div>;
};

const Chip: React.FC<{ x: number; y: number; from: number; to?: number; color: string; size?: number; soft?: boolean; center?: boolean; children: React.ReactNode }> = ({ x, y, from, to = INF, color, size = 52, soft = false, center = false, children }) => {
  const f = useCurrentFrame();
  if (f < from || f >= to) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${pop(f, from)})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, from, 6) * (1 - ease(f, to - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Show: React.FC<{ x: number; y: number; from: number; to?: number; size?: number; color?: string; center?: boolean; w?: number; children: React.ReactNode }> = ({ x, y, from, to = INF, size = 60, color = C.ink, center = false, w, children }) => {
  const f = useCurrentFrame();
  if (f < from || f >= to) return null;
  const p = ease(f, from, 12);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translate(${center ? '-50%' : '0'}, ${(1 - p) * 14}px)`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: 900, color, opacity: p * (1 - ease(f, to - 7, 7)) }}>{children}</div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; from: number }> = ({ x, y, w, from }) => {
  const f = useCurrentFrame();
  if (f < from) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, from, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-6deg)', transformOrigin: '0 50%' }} />;
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; from: number; to?: number; color?: string; fill?: string }> = ({ x, y, w, h, from, to = INF, color = '#cfd4e2', fill = '#fff' }) => {
  const f = useCurrentFrame();
  if (f < from || f >= to) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: fill, border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, from, 8) * (1 - ease(f, to - 7, 7)) }} />;
};

const Badge: React.FC<{ x: number; y: number; value: string; sub: string; start: number }> = ({ x, y, value, sub, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - 130, top: y - 130, width: 260, height: 260, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, start)})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      <div style={{ fontSize: value.length > 2 ? 112 : 130, fontWeight: 900, lineHeight: 1 }}>{value}</div>
      <div style={{ fontSize: sub.length > 6 ? 40 : 48, fontWeight: 900, lineHeight: 1.1 }}>{sub}</div>
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
);

const I: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ fontStyle: 'italic' }}>{children}</span>;

// ---------- digit tiles and the flip card ----------
const GAP = 14;
const Tile: React.FC<{ x: number; y: number; s: number; t: string; kind: string; fs?: number; ring?: string; opacity?: number; italic?: boolean }> = ({ x, y, s, t, kind, fs, ring, opacity = 1, italic }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: s, height: s * 1.15, boxSizing: 'border-box', borderRadius: s * 0.18, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: fs ?? s * 0.78, fontWeight: 900, fontStyle: italic ? 'italic' : 'normal', opacity,
    background: KIND[kind][0], color: kind === 'mid' ? C.ink : KIND[kind][1], border: `6px solid ${ring ?? KIND[kind][1]}`, boxShadow: ring ? `0 0 0 8px ${ring}44` : 'none' }}>{t}</div>
);
const numW = (s: number) => 3 * s + 2 * GAP;

/** A three-digit number as tiles (first violet, middle grey, last green). With `flipAt`, the outer tiles swap places. */
const Num: React.FC<{ cx: number; y: number; s?: number; d: string; start?: number; flipAt?: number; flipDur?: number; end?: number; kinds?: string[]; italic?: boolean; rings?: (string | undefined)[]; fade?: number[] }> = ({
  cx, y, s = 120, d, start = -100, flipAt = INF, flipDur = 26, end = INF, kinds = ['first', 'mid', 'last'], italic, rings = [], fade = [],
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, flipAt, flipDur);
  const x0 = cx - numW(s) / 2;
  const slot = (i: number) => x0 + i * (s + GAP);
  const pos = [slot(0) + (slot(2) - slot(0)) * p, slot(1), slot(2) - (slot(2) - slot(0)) * p];
  const lift = Math.sin(Math.PI * p) * 36;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      {[0, 1, 2].map((i) => (
        <Tile key={i} x={pos[i]} y={y - (i === 1 ? 0 : i === 0 ? lift : -lift * 0)} s={s} t={d[i]} kind={kinds[i]} ring={rings[i]} italic={italic} opacity={fade[i] ?? 1} />
      ))}
    </div>
  );
};
const Sym: React.FC<{ x: number; y: number; from: number; to?: number; t: string; color?: string; size?: number }> = ({ x, y, from, to, t, color = C.ink, size = 110 }) => (
  <Show x={x} y={y} from={from} to={to} size={size} color={color} center>{t}</Show>
);

const CH = [['A', '288'], ['B', '324'], ['C', '360'], ['D', '405'], ['E', '729']];
const ChoiceRow: React.FC<{ y: number; start: (i: number) => number }> = ({ y, start }) => (
  <>
    {CH.map(([l, v], i) => (
      <Chip key={l} x={150 + i * 330} y={y} from={start(i)} color="#6b7088" soft size={52}><span style={{ color: C.muted, fontSize: 40 }}>{l}</span> {v}</Chip>
    ))}
  </>
);

// ---------- staircase of winning pairs ----------
const DOT = 44, DH = 56;
/** Columns for the first digits `cols`; column k shows `n(k)` dots stacked from the baseline. */
const Stairs: React.FC<{ x: number; base: number; cols: number[]; colW: number; dot?: number; dh?: number; n: (a: number) => number; at: (a: number) => number; ties?: boolean; labelSize?: number; label?: string }> = ({
  x, base, cols, colW, dot = DOT, dh = DH, n, at: atF, ties, labelSize = 52, label,
}) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: x - 20, top: base + 6, width: cols.length * colW + 20, height: 6, borderRadius: 3, background: C.ink, opacity: 0.5 }} />
      {cols.map((a, ci) => {
        const cx = x + ci * colW + colW / 2;
        const s0 = atF(a);
        return (
          <div key={a}>
            <div style={{ position: 'absolute', left: cx - 30, top: base + 18, width: 60, textAlign: 'center', fontSize: labelSize, fontWeight: 900, color: VIO, opacity: ease(f, s0 - 6, 8) }}>{a}</div>
            {Array.from({ length: n(a) + (ties ? 1 : 0) }, (_, k) => {
              const tie = ties && k === n(a);
              const st = s0 + k * 3;
              return <div key={k} style={{ position: 'absolute', left: cx - dot / 2, top: base - (k + 1) * dh + (dh - dot) / 2 - 4, width: dot, height: dot, borderRadius: '50%', background: tie ? AMB : VIO, opacity: ease(f, st, 6), transform: `scale(${pop(f, st)})` }} />;
            })}
          </div>
        );
      })}
      {label && <Show x={x + (cols.length * colW) / 2} y={base + 100} from={at0(atF(cols[0]))} size={48} color={C.muted} center>{label}</Show>}
    </>
  );
};
const at0 = (n: number) => n - 6;

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => (
  <>
    <Num cx={520} y={250} d="752" />
    <Num cx={1400} y={250} d="752" flipAt={50} />
    <Sym x={960} y={250} from={85} t=">" color={OK} />
    <Show x={1400} y={420} from={60} size={52} color={C.muted} center>flipped</Show>
    <Show x={960} y={560} from={at(scene, 0, 0.75)} size={68} center>How many numbers do that?</Show>
  </>
);

const PROMPT = 'How many three-digit numbers with no zero digits are larger than the number formed by reversing their digits?';
const Question: SceneComponent = ({ scene }) => (
  <>
    <Card x={140} y={145} w={1640} h={330} from={at(scene, 0, 0.1)} color={VIO} />
    <Show x={190} y={185} w={1540} from={at(scene, 0, 0.15)} size={56}>
      {PROMPT.split(' ').map((w, i) => <span key={i} style={{ color: ['larger', 'than', 'the', 'number', 'formed', 'by', 'reversing', 'their', 'digits?'].includes(w) && i > 8 ? VIO : C.ink }}>{w} </span>)}
    </Show>
    <Show x={190} y={405} from={at(scene, 2, 0.3)} size={48} color={C.muted}>no zero digits · every digit 1 to 9</Show>
    <ChoiceRow y={600} start={(i) => at(scene, 3, 0.2 + i * 0.15)} />
  </>
);

const Asked: SceneComponent = ({ scene }) => (
  <>
    <Num cx={420} y={145} s={110} d="752" />
    <Num cx={1100} y={145} s={110} d="752" flipAt={at(scene, 0, 0.1)} />
    <Sym x={760} y={150} from={at(scene, 0, 0.45)} t=">" color={OK} size={96} />
    <Chip x={1380} y={175} from={at(scene, 0, 0.7)} color={OK} size={56}>counts ✓</Chip>
    <Num cx={420} y={330} s={140} d="   " start={at(scene, 1, 0)} />
    {[0, 1, 2].map((i) => (
      <Show key={i} x={420 - numW(140) / 2 + i * 154 + 70} y={380} from={at(scene, 1, 0.1 + i * 0.1)} size={52} color={[VIO, C.ink, GRN][i]} center>1…9</Show>
    ))}
    <Chip x={900} y={350} from={at(scene, 1, 0.35)} color={RED} soft size={72}>0</Chip>
    <Strike x={925} y={415} w={90} from={at(scene, 1, 0.5)} />
    <Show x={1130} y={355} from={at(scene, 1, 0.6)} size={56} color={RED}>no zeros</Show>
    <ChoiceRow y={640} start={() => -100} />
  </>
);

const Try1: SceneComponent = ({ scene }) => (
  <>
    <Card x={140} y={125} w={1000} h={300} from={0} color={VIO} />
    <Show x={180} y={155} w={920} from={0} size={54}>How many are larger than their reverse?</Show>
    <Show x={180} y={315} w={920} from={4} size={44} color={C.muted}>three-digit numbers, no zero digits</Show>
    <Countdown scene={scene} seconds={5} x={1480} y={370} tick={TICK} />
    <ChoiceRow y={640} start={() => -100} />
  </>
);

const Compare: SceneComponent = ({ scene }) => {
  const cx = 420, s = 120;
  const colX = cx - numW(s) / 2;
  const lanes: [string, React.ReactNode, string][] = [['win', <><I>a</I> {'>'} <I>c</I> → wins</>, OK], ['lose', <><I>a</I> {'<'} <I>c</I> → loses</>, RED], ['tie', <><I>a</I> = <I>c</I> → ties</>, AMB]];
  return (
    <>
      <Num cx={cx} y={160} s={s} d="abc" italic fade={[1, at(scene, 4, 0.1) < 0 ? 1 : 1, 1]} />
      <Num cx={cx} y={370} s={s} d="cba" italic kinds={['last', 'mid', 'first']} />
      <Show x={cx + 230} y={180} from={5} size={48} color={C.muted}>number</Show>
      <Show x={cx + 230} y={390} from={5} size={48} color={C.muted}>flipped</Show>
      <Card x={colX - 14} y={142} w={s + 28} h={400} from={at(scene, 0, 0.5)} to={at(scene, 2, 0.1)} color={AMB} fill="rgba(245,159,10,0.08)" />
      {lanes.map(([k, node, col], i) => {
        const from = i < 2 ? at(scene, 2, 0.35 + i * 0.3) : at(scene, 3, 0.2);
        return <Chip key={k} x={1000} y={130 + i * 120} from={from} color={col} size={56}>{node}</Chip>;
      })}
      <Show x={1000} y={500} from={at(scene, 3, 0.55)} size={64}>525 = 525</Show>
      <Show x={cx} y={550} from={at(scene, 4, 0.2)} size={56} color={C.muted} center>middle b stays: free</Show>
      <Card x={colX + s + GAP - 14} y={142} w={s + 28} h={400} from={at(scene, 4, 0.15)} color="#a3a9bc" fill="rgba(163,169,188,0.10)" />
    </>
  );
};

const Count: SceneComponent = ({ scene }) => {
  const a0 = (a: number) => (a === 1 ? at(scene, 0, 0.3) : a === 2 ? at(scene, 1, 0.3) : a === 3 ? at(scene, 2, 0.25) : a === 9 ? at(scene, 3, 0.15) : at(scene, 2, 0.5 + (a - 4) * 0.1));
  const spin = Math.min(8, Math.max(0, Math.floor((useCurrentFrame() - at(scene, 4, 0.15)) / 12)));
  return (
    <>
      <Stairs x={140} base={620} cols={[1, 2, 3, 4, 5, 6, 7, 8, 9]} colW={125} n={(a) => a - 1} at={a0} label="first digit" />
      <Show x={140 + 62} y={560} from={at(scene, 0, 0.55)} to={at(scene, 1, 0.1)} size={48} color={C.muted} center>none</Show>
      <Show x={140 + 125 + 62} y={430} from={at(scene, 1, 0.55)} to={at(scene, 2, 0.1)} size={48} color={VIO} center>(2, 1)</Show>
      <Show x={1440} y={130} from={at(scene, 3, 0.45)} size={52}>1 + 2 + … + 8</Show>
      <Show x={1440} y={200} from={at(scene, 3, 0.7)} size={84} color={VIO}>= 36</Show>
      <Show x={1440} y={335} from={at(scene, 4, 0.1)} size={56} color={C.muted}>middle</Show>
      <Tile x={1650} y={310} s={110} t={String(spin + 1)} kind="mid" fs={88} opacity={ease(useCurrentFrame(), at(scene, 4, 0.1), 8)} />
      <Show x={1440} y={470} from={at(scene, 4, 0.5)} size={72}>36 × 9</Show>
      <Badge x={1640} y={740} value="324" sub="choice B" start={at(scene, 5, 0.35)} />
      <Chime start={at(scene, 5, 1)} />
    </>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const rows: [string, string][] = [['752', '257'], ['431', '134'], ['984', '489']];
  return (
    <>
      <Show x={120} y={130} from={at(scene, 0, 0.35)} size={84}>9 × 9 × 9 = 729</Show>
      <Show x={120} y={270} from={at(scene, 1, 0.3)} size={64} color={AMB}>ties (<I>a b a</I>): 9 × 9 = 81</Show>
      <Show x={120} y={400} from={at(scene, 2, 0.3)} size={84}>729 − 81 = 648</Show>
      {rows.map(([a, b], i) => (
        <Win key={a} from={at(scene, 3, 0.15 + i * 0.2)}>
          <Chip x={1100} y={130 + i * 130} from={at(scene, 3, 0.15 + i * 0.2)} color={OK} size={64}>{a}</Chip>
          <Show x={1370} y={138 + i * 130} from={at(scene, 3, 0.15 + i * 0.2)} size={72}>⇄</Show>
          <Chip x={1480} y={130 + i * 130} from={at(scene, 3, 0.15 + i * 0.2)} color="#a3a9bc" size={64}>{b}</Chip>
        </Win>
      ))}
      <Show x={1100} y={520} from={at(scene, 3, 0.75)} size={52} color={C.muted}>one larger, one smaller</Show>
      <Show x={120} y={550} from={at(scene, 4, 0.45)} size={84} color={OK}>648 ÷ 2 = 324</Show>
      <Chip x={1100} y={640} from={at(scene, 5, 0.1)} color={AMB} size={60}>When?</Chip>
      <Show x={1380} y={650} from={at(scene, 5, 0.4)} w={480} size={48}>mirror partners: count all, halve</Show>
    </>
  );
};

const MiniTrap: React.FC<{ from: number; to: number; letter: string; value: string; children: React.ReactNode }> = ({ from, to, letter, value, children }) => (
  <Win from={from} to={to}>
    <Chip x={120} y={125} from={from} to={to} color={RED} size={60}>{letter}  {value}</Chip>
    {children}
  </Win>
);

const Traps: SceneComponent = ({ scene }) => {
  const A = at(scene, 0, 0), B = at(scene, 2, 0), D = at(scene, 3, 0), E = at(scene, 4, 0), END = scene.frames;
  return (
    <>
      <MiniTrap from={A} to={B - 2} letter="A" value="288">
        <Show x={120} y={270} from={at(scene, 0, 0.35)} size={84}>36 × 8 = 288</Show>
        <Show x={120} y={400} from={at(scene, 0, 0.6)} size={52} color={RED}>only 8 middle digits?</Show>
        <Num cx={1380} y={250} d="772" start={at(scene, 1, 0.1)} />
        <Show x={1380} y={430} from={at(scene, 1, 0.3)} size={60} color={OK} center>772 {'>'} 277 ✓</Show>
        <Show x={1380} y={520} from={at(scene, 1, 0.5)} size={52} color={C.muted} center>middle can match a neighbor</Show>
      </MiniTrap>
      <MiniTrap from={B} to={D - 2} letter="C" value="360">
        <Show x={120} y={270} from={at(scene, 2, 0.4)} size={84}>36 × 10 = 360</Show>
        <Num cx={1300} y={230} d="702" kinds={['first', 'red', 'last']} rings={[undefined, RED, undefined]} start={at(scene, 2, 0.5)} />
        <Show x={1300} y={410} from={at(scene, 2, 0.7)} size={56} color={RED} center>a 0 in the middle ✗</Show>
      </MiniTrap>
      <MiniTrap from={D} to={E - 2} letter="D" value="405">
        <Stairs x={120} base={640} cols={[1, 2, 3, 4, 5, 6, 7, 8, 9]} colW={80} dot={30} dh={38} n={(a) => a - 1} ties at={(a) => D + 10 + a * 2} labelSize={44} />
        <Show x={900} y={160} from={at(scene, 3, 0.25)} size={60}>36 + 9 ties = 45 pairs</Show>
        <Show x={900} y={250} from={at(scene, 3, 0.35)} size={84}>45 × 9 = 405</Show>
        <Show x={900} y={390} from={at(scene, 3, 0.65)} size={60} color={AMB}>ties are the orange dots</Show>
        <Show x={900} y={490} from={at(scene, 3, 0.8)} size={64} color={RED}>= is not {'>'}</Show>
      </MiniTrap>
      <MiniTrap from={E} to={END + 5} letter="E" value="729">
        {[['324', 'win', OK, 120, 667], ['324', 'lose', RED, 787, 667], ['81', 'tie', AMB, 1454, 166]].map(([n, l, c, x, w], i) => (
          <Win key={l as string} from={at(scene, 4, 0.2 + i * 0.2)}>
            <div style={{ position: 'absolute', left: x as number, top: 370, width: w as number, height: 140, borderRadius: 24, background: c as string, border: '4px solid #fff' }} />
            <Show x={(x as number) + (w as number) / 2} y={530} from={at(scene, 4, 0.2 + i * 0.2)} size={52} color={c as string} center>{n} {l}</Show>
          </Win>
        ))}
        <Show x={120} y={270} from={at(scene, 4, 0.15)} size={64}>all 729 numbers</Show>
      </MiniTrap>
    </>
  );
};

const ODD = ['1', '3', '5', '7', '9'];
const OddRow: React.FC<{ y: number; start: number }> = ({ y, start }) => (
  <>
    {ODD.map((d, i) => <Win key={d} from={start + i * 3}><Tile x={140 + i * 150} y={y} s={120} t={d} kind="first" /></Win>)}
  </>
);

const Variant: SceneComponent = ({ scene }) => (
  <>
    <OddRow y={200} start={at(scene, 0, 0.5)} />
    <Show x={140} y={400} from={at(scene, 0, 0.55)} size={60} color={VIO}>every digit is odd</Show>
    <Show x={140} y={520} from={at(scene, 1, 0.1)} size={64}>How many are larger than their reverse?</Show>
  </>
);

const Try2: SceneComponent = ({ scene }) => (
  <>
    <OddRow y={150} start={-100} />
    <Show x={140} y={350} from={0} size={60}>How many three-digit numbers</Show>
    <Show x={140} y={430} from={0} size={60}>are larger than their reverse?</Show>
    <Show x={140} y={510} from={0} size={48} color={VIO}>every digit is odd</Show>
    <Countdown scene={scene} seconds={5} x={1480} y={560} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const odds = [1, 3, 5, 7, 9];
  const L5 = at(scene, 4, 0);
  return (
    <>
      <Show x={140} y={120} from={at(scene, 0, 0.3)} size={56}><I>a</I> {'>'} <I>c</I></Show>
      <Stairs x={140} base={540} cols={odds} colW={130} dot={50} dh={62} n={(a) => odds.filter((o) => o < a).length} at={(a) => at(scene, 1, 0.1 + (a / 9) * 0.6)} label="first digit" />
      <Show x={1000} y={160} from={at(scene, 2, 0.1)} to={L5} size={64}>1 + 2 + 3 + 4 = 10</Show>
      <Show x={1000} y={260} from={at(scene, 2, 0.6)} to={L5} size={72}>10 × 5</Show>
      <Badge x={1650} y={660} value="50" sub="numbers" start={at(scene, 3, 0.1)} />
      <Chime start={at(scene, 3, 1)} />
      <Show x={1000} y={130} from={at(scene, 4, 0.1)} size={64}>5 × 5 × 5 = 125</Show>
      <Show x={1000} y={220} from={at(scene, 4, 0.3)} size={64} color={AMB}>ties: 5 × 5 = 25</Show>
      <Show x={1000} y={310} from={at(scene, 4, 0.55)} size={64}>125 − 25 = 100</Show>
      <Show x={1000} y={400} from={at(scene, 4, 0.8)} size={64} color={OK}>100 ÷ 2 = 50</Show>
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => (
  <>
    <Num cx={960} y={150} s={140} d="abc" italic rings={[VIO, undefined, GRN]} start={-100} />
    <Show x={960} y={360} from={at(scene, 0, 0.5)} size={60} center>the outside digits decide</Show>
    <Chip x={360} y={520} from={at(scene, 1, 0.1)} color={VIO} size={60}>winning pairs</Chip>
    <Show x={845} y={525} from={at(scene, 1, 0.3)} size={72}>×</Show>
    <Chip x={920} y={520} from={at(scene, 1, 0.45)} color={GRN} size={60}>middle choices</Chip>
    <SignOff start={at(scene, 2, 0.1)} text="Bye for now!" />
  </>
);

const SCENES: Record<string, SceneComponent> = {
  intro: Intro, question: Question, asked: Asked, try1: Try1,
  'sol1-compare': Compare, 'sol1-count': Count, sol2: Sol2, traps: Traps,
  variant: Variant, try2: Try2, 'variant-answer': VarAnswer, recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the flip card, 752 and "? ? ?". No staircase, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Flip and', <span key="u" style={{ color: RED }}>Shrink?</span>]}>
    <div style={{ position: 'relative', width: 640, height: 520 }}>
      <Num cx={320} y={30} s={150} d="752" />
      <Show x={320} y={235} from={-100} size={100} color={VIO} center>⇅</Show>
      <Num cx={320} y={350} s={150} d="???" kinds={['mid', 'mid', 'mid']} />
    </div>
  </ThumbFrame>
);

export type { Scene };
