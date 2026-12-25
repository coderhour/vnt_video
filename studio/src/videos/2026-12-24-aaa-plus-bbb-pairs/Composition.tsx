import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-aaa-plus-bbb-pairs';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const INF = 1e9;
const GRN = '#0cc281';
const VIO = '#7b61ff';
const AMB = '#f5a524';
const RED = C.red;
const OK = C.green;
const GREY = '#e8eaf1';
const LC: Record<string, string> = { A: GRN, B: VIO, C: AMB };
const endOf = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames;

/** Letters A, B, C in their colours inside a text. */
const Ln: React.FC<{ t: string }> = ({ t }) => (
  <>
    {t.split('').map((ch, i) => (LC[ch] ? <span key={i} style={{ color: LC[ch] }}>{ch}</span> : <span key={i}>{ch}</span>))}
  </>
);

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
        <div style={{ fontSize: 130, fontWeight: 900, lineHeight: 1 }}>{value}</div>
        <div style={{ fontSize: 56, fontWeight: 900, lineHeight: 1.1 }}>{sub}</div>
      </div>
      <Sequence from={chime} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
    </>
  );
};

/** A pair pill "(a, b)" that can light up green (`keep`) or be crossed out in red (`strike`). */
const Pair: React.FC<{ x: number; y: number; t: string; from: number; to?: number; strike?: number; keep?: number; w?: number; size?: number }> = ({ x, y, t, from, to = INF, strike = INF, keep = INF, w = 190, size = 52 }) => {
  const f = useCurrentFrame();
  if (f < from || f >= to) return null;
  const k = ease(f, keep, 8), s = ease(f, strike, 12);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: size * 1.3, boxSizing: 'border-box', borderRadius: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900,
      background: k > 0 ? 'rgba(33,196,93,0.18)' : '#fff', border: `4px solid ${k > 0 ? OK : '#cfd3e0'}`, color: s > 0.5 ? '#9aa0b4' : C.ink, opacity: ease(f, from, 8) * (1 - ease(f, to - 7, 7)) }}>
      {t}
      <div style={{ position: 'absolute', left: 6, top: size * 0.62, width: (w - 12) * s, height: 9, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />
    </div>
  );
};

// ---------- the column sum ----------
const CW = 150, TWID = 130, THT = 140;
const Tile: React.FC<{ x: number; y: number; s: number; txt: string; kind: 'A' | 'B' | 'C' | 'p'; start: number }> = ({ x, y, s, txt, kind, start }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 10);
  const col = kind === 'p' ? '#6b7088' : LC[kind];
  return (
    <div style={{ position: 'absolute', left: x - (TWID * s) / 2, top: y, width: TWID * s, height: THT * s, borderRadius: 24 * s, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 96 * s, fontWeight: 900, lineHeight: 1,
      background: kind === 'p' ? GREY : col, color: kind === 'p' ? col : '#fff', opacity: p, transform: `scale(${0.85 + 0.15 * p})`, boxShadow: '0 6px 16px rgba(30,40,80,0.12)' }}>{txt}</div>
  );
};

type Glow = { col: number; from: number; to?: number; color?: string };
/** AAA + BBB = 1CC<last>, columns 0..3 = thousands..ones. C tiles read `cVal` from frame `cAt`. */
const Sum: React.FC<{ cx: number; y: number; s?: number; start?: number; end?: number; last?: string; cAt?: number; cVal?: string; glow?: Glow[]; carry?: { col: number; from: number }[] }> = ({
  cx, y, s = 1, start = 0, end = INF, last = '0', cAt = INF, cVal = '1', glow = [], carry = [],
}) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const colX = (i: number) => cx + (i - 1.5) * CW * s;
  const r1 = y, r2 = y + 160 * s, r3 = y + 338 * s;
  const cT = f >= cAt ? cVal : 'C';
  const st = (i: number) => start + i * 2;
  return (
    <div style={{ opacity: 1 - ease(f, end - 7, 7) }}>
      {glow.map((g, i) => {
        const o = ease(f, g.from, 8) * (1 - ease(f, (g.to ?? INF) - 8, 8));
        return o > 0 ? <div key={i} style={{ position: 'absolute', left: colX(g.col) - 85 * s, top: y - 14 * s, width: 170 * s, height: 502 * s, borderRadius: 30, border: `6px solid ${g.color ?? VIO}`, background: 'rgba(123,97,255,0.07)', opacity: o }} /> : null;
      })}
      {[1, 2, 3].map((c) => <Tile key={'a' + c} x={colX(c)} y={r1} s={s} txt="A" kind="A" start={st(c)} />)}
      {[1, 2, 3].map((c) => <Tile key={'b' + c} x={colX(c)} y={r2} s={s} txt="B" kind="B" start={st(c + 2)} />)}
      <div style={{ position: 'absolute', left: colX(0) - 40 * s, top: r2 + 20 * s, fontSize: 100 * s, fontWeight: 900, color: C.ink, opacity: ease(f, start, 10) }}>+</div>
      <div style={{ position: 'absolute', left: colX(0) - 75 * s, top: r2 + 148 * s, width: CW * 4 * s - 10, height: 8, borderRadius: 4, background: C.ink, opacity: ease(f, start + 8, 10) }} />
      <Tile x={colX(0)} y={r3} s={s} txt="1" kind="p" start={st(6)} />
      <Tile x={colX(1)} y={r3} s={s} txt={cT} kind="C" start={st(7)} />
      <Tile x={colX(2)} y={r3} s={s} txt={cT} kind="C" start={st(8)} />
      <Tile x={colX(3)} y={r3} s={s} txt={last} kind="p" start={st(9)} />
      {carry.map((k) => f >= k.from && (
        <div key={k.col} style={{ position: 'absolute', left: colX(k.col) - 30 * s, top: y - 62 * s, width: 60 * s, height: 56 * s, borderRadius: 999, background: AMB, color: '#fff', fontSize: 48 * s, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, k.from)})` }}>1</div>
      ))}
    </div>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = () => (
  <>
    <Sum cx={960} y={170} />
    <Show x={960} y={720} from={50} center size={64} color={C.muted}>Every letter hides a digit</Show>
  </>
);

const CHOICES = [['A', '4'], ['B', '6'], ['C', '7'], ['D', '8'], ['E', '9']];
const Question: SceneComponent = ({ scene }) => (
  <>
    <Sum cx={640} y={170} start={0} />
    <Chip x={1060} y={190} from={at(scene, 1, 0)} color={VIO} soft size={48}>different letters, different digits</Chip>
    <Chip x={1060} y={330} from={at(scene, 1, 0)} color={VIO} soft size={48}>no number starts with 0</Chip>
    <Show x={1060} y={470} from={at(scene, 1, 0)} size={60}>ordered pairs (<Ln t="A" />, <Ln t="B" />)?</Show>
    {CHOICES.map(([l, v], i) => (
      <Chip key={l} x={400 + i * 270} y={720} from={at(scene, 3, 0.35 + i * 0.1)} color="#6b7088" soft size={52}>{l}  {v}</Chip>
    ))}
  </>
);

const Asked: SceneComponent = ({ scene }) => (
  <>
    <Sum cx={640} y={170} start={-100} />
    <Show x={1180} y={200} from={at(scene, 0, 0.1)} size={60}><Ln t="AAA" /> is one digit 3 times</Show>
    <Show x={1180} y={300} from={at(scene, 0, 0.6)} size={72} color={GRN}>like 222</Show>
    <Chip x={1180} y={470} from={at(scene, 1, 0.1)} color={GRN} soft size={56}>(<Ln t="A" />, <Ln t="B" />)</Chip>
    <Chip x={1500} y={470} from={at(scene, 1, 0.4)} color={VIO} soft size={56}>(<Ln t="B" />, <Ln t="A" />)</Chip>
    <Show x={1180} y={600} from={at(scene, 1, 0.7)} size={56}>two different pairs</Show>
  </>
);

const Try1: SceneComponent = ({ scene }) => (
  <>
    <Sum cx={640} y={170} start={-100} />
    <Show x={1120} y={140} from={0} size={60}>How many ordered pairs</Show>
    <Show x={1120} y={220} from={0} size={60}>(<Ln t="A" />, <Ln t="B" />)?</Show>
    <Countdown scene={scene} seconds={5} x={1480} y={580} tick={TICK} />
  </>
);

const Sol1Ones: SceneComponent = ({ scene }) => {
  const g: Glow = { col: 3, from: at(scene, 0, 0.3), to: at(scene, 3, 0) };
  return (
    <>
      <Sum cx={700} y={170} start={-100} cAt={at(scene, 3, 0.8)}
        glow={[g, { col: 2, from: at(scene, 3, 0.3), to: at(scene, 4, 0), color: AMB }, { col: 1, from: at(scene, 4, 0.05), to: at(scene, 5, 0.0), color: AMB }, { col: 0, from: at(scene, 5, 0.1), color: '#6b7088' }, { col: 1, from: at(scene, 5, 0.1), color: AMB }]}
        carry={[{ col: 2, from: at(scene, 3, 0.1) }, { col: 1, from: at(scene, 4, 0.05) }]} />
      <Show x={1180} y={190} from={at(scene, 0, 0.3)} to={at(scene, 3, 0)} size={60}>A + B ends in 0</Show>
      <Show x={1180} y={300} from={at(scene, 1, 0.1)} to={at(scene, 3, 0)} size={56}>A, B can't be 0</Show>
      <Show x={1180} y={400} from={at(scene, 1, 0.55)} to={at(scene, 3, 0)} size={64} color={VIO}>2 ≤ A + B ≤ 18</Show>
      <Chip x={1180} y={520} from={at(scene, 2, 0.5)} to={at(scene, 3, 0)} color={VIO} size={68}>A + B = 10</Chip>
      <Show x={1180} y={200} from={at(scene, 3, 0.1)} to={at(scene, 4, 0)} size={60}>write 0, carry 1</Show>
      <Show x={1180} y={300} from={at(scene, 3, 0.45)} to={at(scene, 4, 0)} size={60}>10 + 1 = 11</Show>
      <Chip x={1180} y={410} from={at(scene, 3, 0.8)} color={AMB} size={64}>C = 1</Chip>
      <Show x={1180} y={200} from={at(scene, 4, 0.1)} to={at(scene, 5, 0)} size={60}>hundreds: 10 + 1 = 11</Show>
      <Show x={1180} y={300} from={at(scene, 4, 0.5)} to={at(scene, 5, 0)} size={84} color={OK}>1110 ✓</Show>
      <Show x={1180} y={200} from={at(scene, 5, 0.15)} size={56}>printed 1 and the letter C</Show>
      <Show x={1180} y={290} from={at(scene, 5, 0.5)} size={60} color={AMB}>both may be 1</Show>
    </>
  );
};

const PAIRS = [1, 2, 3, 4, 5, 6, 7, 8, 9].map((a) => [a, 10 - a]);
/** Light-up time of each kept pair, as a fraction of "Two and eight, three and seven, ... each of those flipped". */
const KEEP_AT: Record<number, number> = { 2: 0.185, 3: 0.325, 4: 0.475, 8: 0.7, 7: 0.74, 6: 0.78 };
const Sol1Pairs: SceneComponent = ({ scene }) => (
  <>
    {PAIRS.map(([a, b], i) => {
      const gone = a === 1 || a === 9 || a === 5;
      return (
        <Pair key={i} x={380} y={125 + i * 72} t={`(${a}, ${b})`} from={at(scene, 0, 0.15 + i * 0.07)} size={50}
          strike={a === 1 || a === 9 ? at(scene, 1, 0.5) : a === 5 ? at(scene, 2, 0.4) : INF} keep={!gone ? at(scene, 3, KEEP_AT[a]) : INF} />
      );
    })}
    <Show x={800} y={190} from={at(scene, 0, 0.2)} size={60}>A + B = 10, so B = 10 − A</Show>
    <Show x={800} y={290} from={at(scene, 0, 0.8)} size={60}>nine pairs</Show>
    <Show x={800} y={400} from={at(scene, 1, 0.2)} size={58} color={AMB}>C = 1, so no 1s</Show>
    <Show x={800} y={500} from={at(scene, 2, 0.2)} size={58} color={VIO}>A ≠ B, so no (5, 5)</Show>
    <Badge x={1560} y={600} value="6" sub="pairs" start={at(scene, 4, 0.1)} chime={endOf(scene, 4)} />
    <Chip x={1380} y={290} from={at(scene, 4, 0.1)} color={OK} size={56}>choice B</Chip>
  </>
);

const Sol2: SceneComponent = ({ scene }) => {
  const e4 = at(scene, 5, 0);
  const keep = [2, 3, 4, 6, 7, 8];
  return (
    <>
      <Show x={330} y={140} from={at(scene, 0, 0.3)} size={70}><Ln t="AAA" /> = <Ln t="A" /> × 111</Show>
      <Show x={330} y={250} from={at(scene, 1, 0.2)} size={70}><Ln t="AAA" /> + <Ln t="BBB" /> = (<Ln t="A" /> + <Ln t="B" />) × 111</Show>
      <Show x={330} y={380} from={at(scene, 2, 0.3)} to={at(scene, 4, 0)} size={66}>9 × 111 = 999</Show>
      <Chip x={1080} y={380} from={at(scene, 2, 0.75)} to={at(scene, 4, 0)} color={VIO} size={56}>A + B ≥ 10</Chip>
      <Show x={330} y={500} from={at(scene, 3, 0.3)} to={at(scene, 4, 0)} size={66}>A + B ≤ 9 + 8 = 17</Show>
      <Chip x={330} y={380} from={at(scene, 4, 0)} to={at(scene, 5, 0)} color={VIO} soft size={56}>10 ≤ A + B ≤ 17</Chip>
      <Show x={330} y={520} from={at(scene, 4, 0.1)} to={e4} size={66}>10 × 111 = 1110</Show>
      <Show x={1080} y={520} from={at(scene, 4, 0.2)} to={e4} size={66} color={OK}>✓</Show>
      <Show x={330} y={650} from={at(scene, 4, 0.45)} to={e4} size={58}>11 to 17: last digit 1 to 7</Show>
      <Show x={1200} y={650} from={at(scene, 4, 0.8)} to={e4} size={58} color={RED}>never 0 ✗</Show>
      <Chip x={330} y={380} from={e4} to={at(scene, 7, 0)} color={AMB} size={56}>C = 1</Chip>
      {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => {
        const bad = [0, 1, 5, 9].includes(d);
        return (
          <Pair key={d} x={330 + d * 150} y={540} t={String(d)} w={120} size={64} from={e4 + d * 2}
            to={at(scene, 6, 0)} strike={bad ? at(scene, 5, 0.3 + [0, 1, 5, 9].indexOf(d) * 0.12) : INF} keep={!bad ? at(scene, 5, 0.75) : INF} />
        );
      })}
      <Show x={330} y={690} from={at(scene, 5, 0.8)} to={at(scene, 6, 0)} size={60}>six digits left for <Ln t="A" /></Show>
      {keep.map((a, i) => (
        <Pair key={a} x={330 + i * 250} y={540} t={`${a} → ${10 - a}`} w={230} size={50} from={at(scene, 6, 0.1 + i * 0.1)} to={at(scene, 7, 0)} keep={at(scene, 6, 0.1 + i * 0.1)} />
      ))}
      <Show x={330} y={690} from={at(scene, 6, 0.6)} to={at(scene, 7, 0)} size={60}>each <Ln t="A" /> has one <Ln t="B" />: 6 pairs</Show>
      <Card x={330} y={470} w={1330} h={290} color={GRN} from={at(scene, 7, 0.1)} />
      <Show x={995} y={500} from={at(scene, 7, 0.2)} center size={60} color={GRN}>Same digit 3 times?</Show>
      <Show x={995} y={610} from={at(scene, 7, 0.45)} center size={72}>Think × 111</Show>
    </>
  );
};

const TRAPS: { l: string; n: string; note: string }[] = [
  { l: 'E', n: '9', note: 'every pair that adds to 10' },
  { l: 'D', n: '8', note: 'only (5, 5) crossed out' },
  { l: 'C', n: '7', note: 'only the 1s crossed out' },
  { l: 'A', n: '4', note: 'a pair and its flip missing' },
];
const Traps: SceneComponent = ({ scene }) => (
  <>
    {TRAPS.map((t, k) => {
      const from = at(scene, k, 0), to = k < 3 ? at(scene, k + 1, 0) : INF;
      return (
        <div key={k}>
          <Card x={300} y={130} w={1540} h={660} color={RED} from={from} to={to} />
          <Chip x={360} y={160} from={from + 4} to={to} color={RED} size={60}>choice {t.l}: {t.n}</Chip>
          <Show x={360} y={290} from={from + 10} to={to} size={56}>{t.note}</Show>
          {PAIRS.map(([a, b], i) => {
            const col = i % 5, row = Math.floor(i / 5);
            const cross = k === 1 ? a === 5 : k === 2 ? a === 1 || a === 9 || false : false;
            const hidden = k === 3 && (a === 4 || a === 6) ? true : false;
            const skip = k === 3 && (a === 1 || a === 9 || a === 5);
            return (
              <Pair key={i} x={360 + col * 290} y={420 + row * 120} t={`(${a}, ${b})`} w={250} size={56}
                from={from + 12 + i * 3} to={skip ? from : to} strike={cross ? from + 40 : INF}
                {...(hidden ? { from: at(scene, 3, 0.75) } : {})} />
            );
          })}
          <Show x={1500} y={160} from={from + 20} to={k === 3 ? at(scene, 3, 0.72) : to} size={80} color={RED}>= {t.n}</Show>
          {k === 3 && <Show x={1500} y={160} from={at(scene, 3, 0.78)} size={80} color={OK}>= 6 ✓</Show>}
        </div>
      );
    })}
  </>
);

const Variant: SceneComponent = ({ scene }) => (
  <>
    <Sum cx={700} y={170} start={0} last="2" />
    <Show x={1120} y={230} from={at(scene, 0, 0.5)} size={60}>same letter rules</Show>
    <Show x={1120} y={340} from={at(scene, 1, 0.1)} size={60}>How many ordered pairs</Show>
    <Show x={1120} y={420} from={at(scene, 1, 0.1)} size={60}>(<Ln t="A" />, <Ln t="B" />)?</Show>
  </>
);

const Try2: SceneComponent = ({ scene }) => (
  <>
    <Sum cx={700} y={170} start={-100} last="2" />
    <Show x={1120} y={130} from={0} size={60}>How many ordered pairs</Show>
    <Show x={1120} y={210} from={0} size={60}>(<Ln t="A" />, <Ln t="B" />)?</Show>
    <Countdown scene={scene} seconds={5} x={1480} y={620} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const l2 = at(scene, 2, 0);
  return (
    <>
      <Sum cx={600} y={170} start={-100} last="2" cAt={at(scene, 1, 0.8)} cVal="3" glow={[{ col: 3, from: at(scene, 0, 0.1), to: l2 }]} />
      <Show x={1130} y={190} from={at(scene, 0, 0.15)} to={at(scene, 1, 0)} size={60}>A + B = 2 or 12</Show>
      <Show x={1130} y={300} from={at(scene, 0, 0.55)} to={at(scene, 1, 0)} size={58}>2 → 222: too small</Show>
      <Chip x={1130} y={410} from={at(scene, 0, 0.85)} to={l2} color={VIO} size={60}>A + B = 12</Chip>
      <Show x={1130} y={190} from={at(scene, 1, 0.1)} to={l2} size={60}>12 × 111 = 1332</Show>
      <Chip x={1130} y={530} from={at(scene, 1, 0.8)} to={l2} color={AMB} size={64}>C = 3</Chip>
      {[3, 4, 5, 6, 7, 8, 9].map((a, i) => (
        <Pair key={a} x={1130} y={130 + i * 90} t={`(${a}, ${12 - a})`} w={230} size={56} from={at(scene, 2, 0.1 + i * 0.1)}
          strike={a === 3 || a === 9 ? at(scene, 3, 0.4) : a === 6 ? at(scene, 3, 0.75) : INF}
          keep={a === 3 || a === 9 || a === 6 ? INF : at(scene, 3, 0.85)} />
      ))}
      <Show x={1420} y={190} from={at(scene, 2, 0.5)} to={at(scene, 3, 0)} size={60}>A: 3 to 9</Show>
      <Show x={1420} y={290} from={at(scene, 2, 0.85)} to={at(scene, 3, 0)} size={60} color={VIO}>7 pairs</Show>
      <Show x={1420} y={190} from={at(scene, 3, 0.2)} size={52} color={AMB}>C = 3: no 3s</Show>
      <Show x={1420} y={290} from={at(scene, 3, 0.65)} size={52} color={VIO}>A ≠ B: no (6, 6)</Show>
      <Show x={1420} y={440} from={at(scene, 4, 0.2)} size={84}>7 − 3</Show>
      <Badge x={1730} y={720} value="4" sub="pairs" start={at(scene, 5, 0.1)} chime={endOf(scene, 5)} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => (
  <>
    <Chip x={510} y={240} from={at(scene, 0, 0.1)} color={GRN} size={64}>last digit</Chip>
    <Show x={870} y={246} from={at(scene, 0, 0.3)} size={72}>→</Show>
    <Chip x={966} y={240} from={at(scene, 0, 0.45)} color={VIO} size={64}>A + B</Chip>
    <Show x={1216} y={246} from={at(scene, 0, 0.6)} size={72}>→</Show>
    <Chip x={1312} y={240} from={at(scene, 0, 0.75)} color={AMB} size={64}>C</Chip>
    <Chip x={507} y={500} from={at(scene, 1, 0.1)} color={OK} size={64}>list the pairs</Chip>
    <Show x={979} y={506} from={at(scene, 1, 0.3)} size={72}>→</Show>
    <Chip x={1075} y={500} from={at(scene, 1, 0.45)} color={RED} size={64}>cross out</Chip>
    <SignOff start={at(scene, 2, 0.1)} text="Happy decoding!" />
  </>
);

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-ones': Sol1Ones,
  'sol1-pairs': Sol1Pairs,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the letter sum as tiles. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Crack', <span key="u" style={{ color: RED }}>the CODE</span>]}>
    <div style={{ position: 'relative', width: 640, height: 470 }}>
      <Sum cx={320} y={20} s={0.62} start={-100} />
    </div>
  </ThumbFrame>
);

export type { Scene };
