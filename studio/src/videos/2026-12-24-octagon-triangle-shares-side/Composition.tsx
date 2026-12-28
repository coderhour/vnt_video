import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { type Pt, Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti, Mark } from '../../lib/ui';
import { CX, CY, DK, GOLD, GRN, KID, Oct, RED, ROPE, Rope, Side, Tok, pts, pulse } from './oct';
import WORDS from './words.json';

export const SLUG = '2026-12-24-octagon-triangle-shares-side';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const VIO = C.violet;
const OK = C.green;
const PX = 1010;
const P8 = pts(8);
const P7 = pts(7);

// ---------- word cues ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));

/** Scene-relative frame of a spoken phrase in line i; `skip` = the word inside the phrase to land on. Throws if it isn't said. */
const wf = (s: Scene, i: number, phrase: string, skip = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  for (let k = 0; k + toks.length <= ws.length; k++) if (toks.every((t, j) => ws[k + j][0] === t)) return s.lines[i].from + ws[k + skip][1];
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 4;

// ---------- building blocks ----------
/** Opacity of a window [a, b). */
const win = (f: number, a: number, b?: number) => ease(f, a, 10) * (b === undefined ? 1 : 1 - ease(f, b - 8, 8));

const Chime: React.FC<{ at: number }> = ({ at }) => (
  <Sequence from={at} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
);

const Card: React.FC<{ x?: number; y: number; w?: number; start: number; end?: number; color?: string; style?: React.CSSProperties; children?: React.ReactNode }> = ({ x = 1000, y, w = 880, start, end, color, style, children }) => {
  const o = win(useCurrentFrame(), start, end);
  if (o < 0.005) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 30px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', border: color ? `6px solid ${color}` : undefined, fontSize: 52, fontWeight: 800, lineHeight: 1.3, ...style, opacity: o }}>
      {children}
    </div>
  );
};

const Tag: React.FC<{ x?: number; y: number; start: number; end?: number; color?: string; children: React.ReactNode }> = ({ x = 1000, y, start, end, color = VIO, children }) => {
  const o = win(useCurrentFrame(), start, end);
  if (o < 0.005) return null;
  return <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '6px 28px', fontSize: 48, fontWeight: 800, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - o) * 14}px)` }}>{children}</div>;
};

const Say: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; children: React.ReactNode }> = ({ x, y, start, end, size = 48, color = C.ink, children }) => {
  const o = win(useCurrentFrame(), start, end);
  if (o < 0.005) return null;
  return <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', fontSize: size, fontWeight: 800, color, opacity: o }}>{children}</div>;
};

const tx = (s: string) => s.replace(/×/g, '\\times\\;').replace(/÷/g, '\\div\\;').replace(/−/g, '-\\;');
/** An equation whose parts each fade in when spoken (nothing shifts). `last` colours the result; `note` is a plain-word label after it. */
const Eq: React.FC<{ x?: number; y: number; parts: [string, number][]; end?: number; size?: number; last?: string; note?: [string, number] }> = ({ x = PX, y, parts, end, size = 64, last, note }) => {
  const f = useCurrentFrame();
  if (f < Math.min(...parts.map((p) => p[1])) || (end !== undefined && f >= end)) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 16, whiteSpace: 'nowrap', opacity: end === undefined ? 1 : 1 - ease(f, end - 8, 8) }}>
      {parts.map(([t, s], i) => <span key={i} style={{ opacity: ease(f, s, 8) }}><Tex tex={tx(t)} size={size} color={i === parts.length - 1 && last ? last : C.ink} /></span>)}
      {note && <span style={{ opacity: ease(f, note[1], 10), fontSize: 48, fontWeight: 800, color: C.muted, marginLeft: 14 }}>{note[0]}</span>}
    </div>
  );
};

const MarkIcon: React.FC<{ ok: boolean; size?: number; x: number; y: number; start: number }> = ({ ok, size = 60, x, y, start }) => (
  <svg width={size} height={size} viewBox="0 0 54 54" style={{ position: 'absolute', left: x, top: y, opacity: ease(useCurrentFrame(), start, 10) }}>
    <circle cx={27} cy={27} r={27} fill={ok ? OK : RED} />
    <path d={ok ? 'M15 28 L24 37 L40 19' : 'M17 17 L37 37 M37 17 L17 37'} stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const CHOICES = ['16', '32', '40', '48', '56'];
/** Choice row; `hl` = [index, frame] turns that choice green from the frame on. */
const CRow: React.FC<{ y: number; pulseAt?: number[]; hl?: [number, number]; start?: number }> = ({ y, pulseAt, hl, start = -10 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 1000, top: y, display: 'flex', gap: 14, whiteSpace: 'nowrap', ...fadeUp(f, start, 10) }}>
      {CHOICES.map((c, i) => {
        const pu = pulseAt ? pulse(f, pulseAt[i]) : 0;
        const on = hl && hl[0] === i ? ease(f, hl[1], 10) : 0;
        return (
          <div key={i} style={{ background: on > 0.05 ? `rgba(33,196,93,${0.38 * on})` : C.card, borderRadius: 18, padding: '6px 18px', width: 164, boxSizing: 'border-box', textAlign: 'center', fontSize: 54, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', border: on > 0.05 ? `4px solid ${OK}` : `4px solid rgba(12,194,129,${pu})`, transform: `scale(${1 + 0.06 * Math.max(pu, on)})` }}>
            <span style={{ color: C.muted, fontSize: 48, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

const QCard: React.FC<{ m?: number }> = ({ m }) => (
  <Card y={125} start={-10} style={{ fontSize: 48, fontWeight: 600, lineHeight: 1.28, padding: '16px 30px' }}>
    Three of the 8 corners of a regular octagon are chosen to make a triangle. How many of these triangles share {m === undefined ? 'at least one side' : <Mark on={m}>at least one side</Mark>} <span style={{ whiteSpace: 'nowrap' }}>with the octagon?</span>
  </Card>
);
const QY = 505; // choices row under the question card

/** Countdown inside the polygon, so the question and choices keep the right side. */
const Pause: React.FC<{ scene: Scene }> = ({ scene }) => (
  <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.76)', transformOrigin: `${CX}px ${CY}px` }}>
    <Countdown scene={scene} seconds={5} x={CX} y={CY + 22} tick={TICK} />
  </div>
);

/** "sides used → how many" table; a cell's text appears at its own frame. */
const Table: React.FC<{ start: number; end?: number; rows: [string, string, number][] }> = ({ start, end, rows }) => (
  <>
    <Say x={1030} y={125} start={start} end={end} color={C.muted}>sides used</Say>
    <Say x={1480} y={125} start={start} end={end} color={C.muted}>how many</Say>
    {rows.map(([label, cell, at], i) => (
      <Card key={i} y={200 + i * 100} start={start + i * 6} end={end} style={{ height: 86, padding: '0 30px', display: 'flex', alignItems: 'center' }}>
        <span style={{ width: 500 }}>{label}</span>
        <Cell at={at}>{cell}</Cell>
      </Card>
    ))}
  </>
);
const Cell: React.FC<{ at: number; children: React.ReactNode }> = ({ at, children }) => <span style={{ fontSize: 60, fontWeight: 900, opacity: ease(useCurrentFrame(), at, 8) }}>{children}</span>;

/** ×n counter in the middle of the shape. */
const Counter: React.FC<{ n: number; o: number }> = ({ n, o }) => (
  <text x={CX} y={CY + 20} fontSize={110} fontWeight={900} fill={GRN} textAnchor="middle" dominantBaseline="central" opacity={o}>×{n}</text>
);

const PairChip: React.FC<{ x: number; y: number; start: number; end?: number; a: number; b: number }> = ({ x, y, start, end, a, b }) => {
  const o = win(useCurrentFrame(), start, end);
  if (o < 0.01) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: 220, textAlign: 'center', background: C.card, borderRadius: 22, padding: '6px 0', fontSize: 56, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', opacity: o }}>{a} &amp; {b}</div>;
};

/** Number badges near a point (white on green). */
const Badge: React.FC<{ x: number; y: number; start: number; end?: number; text: string; color?: string; r?: number }> = ({ x, y, start, end, text, color = GRN, r = 34 }) => {
  const o = win(useCurrentFrame(), start, end);
  if (o < 0.01) return null;
  return (
    <g opacity={o}>
      <circle cx={x} cy={y} r={r} fill={color} />
      <text x={x} y={y + 3} fontSize={50} fontWeight={800} fill="#fff" textAnchor="middle" dominantBaseline="central">{text}</text>
    </g>
  );
};

/** Three kids in a row whose middle kid hops round all n kids, with a ×n counter. */
const useHop = (n: number, from: number, step: number) => {
  const f = useCurrentFrame();
  const k = Math.max(0, Math.min(n - 1, Math.floor((f - from) / step)));
  return { k, tri: [(k + n - 1) % n, k, (k + 1) % n], on: f >= from };
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const kids = wf(scene, 0, 'three kids');
  const rope = wf(scene, 0, 'one rope');
  const [a, b, c] = [P8[0], P8[3], P8[5]];
  // loose rope: sags between the kids and never closes
  const d = `M ${a.join(' ')} C 560 340 700 380 690 470 S 720 640 ${b.join(' ')} C 720 600 640 700 560 640 S 470 610 ${c.join(' ')} C 330 560 420 520 400 440`;
  return (
    <>
      <Oct popAt={0} kids={(i) => ({ ring: f >= kids && [0, 3, 5].includes(i) ? GOLD : undefined })}
        under={<path d={d} pathLength={1} fill="none" stroke={ROPE} strokeWidth={10} strokeLinecap="round" strokeDasharray="1 1" strokeDashoffset={1 - ease(f, rope, 36)} opacity={f >= rope ? 1 : 0} />} />
      <Say x={PX} y={230} start={wf(scene, 0, 'eight corners')} size={84}>8 corners</Say>
      <Say x={PX} y={350} start={kids} size={84} color={VIO}>3 kids</Say>
      <Say x={PX} y={470} start={rope} size={84} color={ROPE}>1 rope</Say>
      <Tag y={620} start={wf(scene, 0, 'along an edge')} color={GRN}>along an edge?</Tag>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c0 = wf(scene, 1, 'eight corners');
  return (
    <>
      <Oct kids={(i) => ({ glow: pulse(f, c0 + i * 4) })} />
      <QCard m={wf(scene, 2, 'at least one side')} />
      <CRow y={QY} pulseAt={['sixteen', 'thirty-two', 'forty', 'forty-eight', 'fifty-six'].map((p) => wf(scene, 3, p))} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const three = wf(scene, 0, 'three of the kids');
  const t2 = wf(scene, 1, 'a triangle shares');
  const nb = wf(scene, 1, 'are neighbors');
  const t3 = wf(scene, 2, 'a triangle with two');
  const two = wf(scene, 2, 'two shared sides');
  return (
    <>
      <Oct
        kids={(i) => ({ ring: (f >= three && f < t2 && [0, 3, 5].includes(i)) || (f >= wf(scene, 1, 'two of its corners') && f < t3 && i < 2) ? GOLD : undefined })}
        under={
          <>
            <Rope P={P8} tri={[0, 3, 5]} p={ease(f, wf(scene, 0, 'a rope triangle'), 24)} o={1 - ease(f, t2 - 6, 8)} grey />
            <Rope P={P8} tri={[0, 1, 4]} p={ease(f, t2 + 2, 24)} o={1 - ease(f, t3 - 8, 8)} used={[{ e: 0, p: ease(f, nb, 12) }]} />
            <Rope P={P8} tri={[7, 0, 1]} p={ease(f, t3, 20)} used={[{ e: 0, p: ease(f, two, 10) }, { e: 1, p: ease(f, two + 12, 10) }]} />
          </>
        }
      />
      <QCard />
      <CRow y={QY} />
      <Tag y={640} start={nb} end={t3} color={GRN}>neighbors = shares a side</Tag>
      <Tag y={740} start={wf(scene, 2, 'one or more')} color={VIO}>at least one = one or more</Tag>
      <Tag y={640} start={two} color={GRN}>2 shared sides</Tag>
      <Say x={1440} y={646} start={wf(scene, 2, 'only once')}>counts once</Say>
    </>
  );
};

// ---------- pause ----------
const Try1: SceneComponent = ({ scene }) => (
  <>
    <Oct />
    <QCard />
    <CRow y={QY} />
    <Pause scene={scene} />
  </>
);

// ---------- solution 1 ----------
const Sol1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => scene.lines[i].from;
  const row = wf(scene, 1, 'three kids');
  const hop = useHop(8, wf(scene, 1, 'the middle kid'), 13);
  const ends = wf(scene, 2, 'both ends');
  const outer = wf(scene, 2, 'their outside');
  const again = wf(scene, 3, 'picking one');
  const second = wf(scene, 3, 'a second side');
  const left = wf(scene, 4, 'leaves four');
  const three = wf(scene, 5, 'three corners');
  const cant = wf(scene, 5, "can't happen");
  const sum = wf(scene, 6, 'eight plus');
  const ans = wf(scene, 7, 'forty');
  const c = wf(scene, 7, 'choice c');
  return (
    <>
      <Oct
        kids={(i) => ({
          ring: hop.on && f < L(2) && i === hop.k ? GOLD : undefined,
          cross: f < L(5) && ((f >= ends && i < 2) || (f >= outer && (i === 7 || i === 2))),
          glow: i >= 3 && i <= 6 ? win(f, left, L(5)) : 0,
        })}
        under={
          <>
            <Rope P={P8} tri={hop.tri} p={ease(f, row, 20)} o={1 - ease(f, L(2) - 8, 8)} used={[0, 1].map((e) => ({ e, p: ease(f, row + 18 + e * 8, 8) }))} />
            <Side a={P8[0]} b={P8[1]} p={ease(f, wf(scene, 2, 'eight sides'), 12)} o={1 - ease(f, L(5) - 8, 8)} />
            <Rope P={P8} tri={[0, 1, 2]} p={ease(f, again, 24)} o={1 - ease(f, L(4) - 8, 8)} dash used={[{ e: 1, p: ease(f, second, 10) }]} />
            <Rope P={P8} tri={[0, 1, 2]} p={ease(f, three, 20)} o={1 - ease(f, L(6) - 8, 8)} used={[0, 1].map((e) => ({ e, p: ease(f, wf(scene, 5, 'all neighbors') + e * 8, 8) }))} />
          </>
        }
        over={<Counter n={hop.k + 1} o={hop.on ? 1 - ease(f, L(2) - 8, 8) : 0} />}
      />
      <Table
        start={wf(scene, 0, 'how many octagon sides')}
        rows={[
          ['2 sides', '8', wf(scene, 1, 'eight triangles')],
          ['1 side', '32', wf(scene, 4, 'thirty-two')],
          ['3 sides', '—', cant],
        ]}
      />
      <Tag y={540} start={wf(scene, 2, 'eight sides')} end={L(4)} color={GRN}>8 sides</Tag>
      <Tag x={1240} y={540} start={wf(scene, 2, 'skips both')} end={L(4)}>skip the crossed</Tag>
      <Tag y={640} start={second} end={L(4)} color={DK}>that makes a 2nd side</Tag>
      <Eq y={530} end={L(5)} parts={[['8', wf(scene, 4, 'eight minus')], ['− 4', wf(scene, 4, 'minus four')], ['=', left], ['4', wf(scene, 4, 'leaves four', 1)]]} />
      <Say x={PX} y={625} start={wf(scene, 4, 'leaves four', 1)} end={L(5)} color={C.muted}>corners left</Say>
      <Eq x={1450} y={530} end={L(5)} parts={[['8', wf(scene, 4, 'eight times')], ['× 4', wf(scene, 4, 'times four')], ['=', wf(scene, 4, 'thirty-two') - 3], ['32', wf(scene, 4, 'thirty-two')]]} />
      <Say x={1450} y={625} start={wf(scene, 4, 'eight times')} end={L(5)} color={C.muted}>sides × corners</Say>
      <Tag y={540} start={cant} end={L(6)} color={DK}>all 3 neighbors: can't happen</Tag>
      <Tag y={505} start={wf(scene, 6, 'no triangle')}>no overlap, so add</Tag>
      <Eq y={588} size={84} last={OK} parts={[['8', sum], ['+\\; 32', wf(scene, 6, 'plus thirty-two', 1)], ['=', wf(scene, 6, 'gives us')], ['40', ans]]} />
      <MarkIcon ok start={ans + 6} size={76} x={1560} y={607} />
      <CRow y={735} start={L(6)} hl={[2, c]} />
      <Confetti x={1540} y={680} start={ans} seed={7} />
      <Chime at={lineEnd(scene, 7)} />
    </>
  );
};

// ---------- solution 2 ----------
const PAIRS: [number, number][] = [[3, 5], [3, 6], [3, 7], [4, 6], [4, 7], [5, 7]];
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => scene.lines[i].from;
  const out = wf(scene, 4, 'kids two and eight');
  const leave = wf(scene, 4, 'leaves kids three');
  const slide = wf(scene, 5, 'in a row');
  const ps = [wf(scene, 6, 'three and five'), wf(scene, 6, 'three and six'), wf(scene, 6, 'three and seven'), wf(scene, 7, 'four and six'), wf(scene, 7, 'four and seven'), wf(scene, 7, 'five and seven')];
  const kid1 = wf(scene, 8, 'six no-side'); // the list stays until its 6 is carried over
  const each = wf(scene, 8, 'each kid is');
  const holds = wf(scene, 9, 'each triangle holds');
  const holdKid = wf(scene, 9, 'three kids');
  const total = wf(scene, 2, 'fifty-six');
  const picks = [wf(scene, 1, 'eight times'), wf(scene, 1, 'seven times'), wf(scene, 1, 'six')];
  const RX = (j: number) => 1080 + j * 150;
  const ans = wf(scene, 11, 'forty again');
  return (
    <>
      <Oct
        numAt={wf(scene, 3, 'number the kids')}
        kids={(i) => {
          const tri = [0, 3, 5].indexOf(i);
          const picked = tri >= 0 && ((f >= picks[tri] && f < L(3)) || (f >= holdKid + tri * 14 && f < L(12)));
          return {
            cross: (i === 1 || i === 7) && f >= out && f < kid1,
            glow: i >= 2 && i <= 6 ? win(f, leave + (i - 2) * 5, slide + 40) : 0,
            ring: picked || (i === 0 && f >= wf(scene, 3, 'with kid one', 1) && f < L(9)) ? GOLD : undefined,
          };
        }}
        under={
          <>
            <Rope P={P8} tri={[0, 3, 5]} grey p={ease(f, wf(scene, 0, 'the ones that'), 24)} o={1 - ease(f, L(1) - 8, 8)} />
            <Rope P={P8} tri={[0, 3, 5]} p={ease(f, picks[2] + 6, 24)} grey o={1 - ease(f, L(3) - 8, 8)} />
            {PAIRS.map(([a, b], k) => <Rope key={k} P={P8} grey tri={[0, a - 1, b - 1]} p={ease(f, ps[k], 8)} o={f >= ps[k] ? 1 - ease(f, ps[k] + 32, 8) : 0} />)}
            <Rope P={P8} tri={[0, 3, 5]} grey p={ease(f, holds, 24)} />
          </>
        }
        over={range(8).map((i) => <Badge key={i} x={CX + (P8[i][0] - CX) * 0.7} y={CY + (P8[i][1] - CY) * 0.7} start={each + i * 4} end={holds} text="6" />)}
      />
      {/* all triangles */}
      <Card y={130} start={wf(scene, 0, 'count every')} end={L(3)} color={VIO} style={{ textAlign: 'center', whiteSpace: 'nowrap', padding: '14px 10px' }}>
        all triangles <span style={{ opacity: ease(f, wf(scene, 0, 'take away'), 10) }}>− no-side ones</span>
      </Card>
      <Eq y={265} end={L(3)} parts={[['8', picks[0]], ['× 7', picks[1]], ['× 6', picks[2]], ['=', wf(scene, 1, 'is three hundred')], ['336', wf(scene, 1, 'three hundred')]]} />
      <Tag y={375} start={wf(scene, 2, 'six orders')} end={L(3)}>each group: 6 orders</Tag>
      <Eq y={465} end={L(3)} parts={[['3', wf(scene, 2, 'three times')], ['× 2', wf(scene, 2, 'two times')], ['× 1', wf(scene, 2, 'times one', 1)], ['= 6', wf(scene, 2, 'times one', 1) + 10]]} />
      <Eq y={580} end={L(3)} parts={[['336', wf(scene, 2, 'over six')], ['÷ 6', wf(scene, 2, 'over six') + 4], ['=', total - 3], ['56', total]]} note={['in all', total + 8]} />
      {/* kid 1 */}
      <Tag y={130} start={L(3)} color={DK}>all: 56</Tag>
      <Tag y={250} start={out} end={L(5)} color={DK}>neighbors 2 and 8: out</Tag>
      <Tag y={350} start={leave} end={L(5)} color={GRN}>left: 3 to 7</Tag>
      {f >= slide && (
        <Stage>
          {range(5).map((j) => {
            const [x, y] = P8[j + 2];
            const p = ease(f, slide + j * 4, 24);
            return <Tok key={j} x={x + (RX(j) - x) * p} y={y + (300 - y) * p} r={36 + 10 * p} num={j + 3} o={1 - ease(f, kid1 - 8, 8)} />;
          })}
        </Stage>
      )}
      <Tag y={385} start={wf(scene, 5, 'two of them')} end={kid1}>need 2, not neighbors</Tag>
      {PAIRS.map(([a, b], k) => <PairChip key={k} x={1005 + (k % 3) * 250} y={k < 3 ? 500 : 610} start={ps[k]} end={kid1} a={a} b={b} />)}
      <Tag y={730} start={wf(scene, 7, 'six pairs')} end={kid1} color={GRN}>6 pairs</Tag>
      {/* all kids */}
      <Tag y={250} start={kid1} end={L(9)} color={DK}>kid 1: 6 triangles</Tag>
      <Tag y={350} start={each} end={L(9)} color={GRN}>every kid: 6 triangles</Tag>
      <Eq y={235} parts={[['8', wf(scene, 9, 'eight kids')], ['× 6', wf(scene, 9, 'times six')], ['=', wf(scene, 9, 'is forty-eight')], ['48', wf(scene, 9, 'forty-eight')]]} />
      <Tag y={345} start={wf(scene, 9, 'counted it')}>counted 3 times</Tag>
      <Eq y={440} parts={[['48', wf(scene, 10, 'forty-eight')], ['÷ 3', wf(scene, 10, 'over three')], ['=', wf(scene, 10, 'is sixteen')], ['16', wf(scene, 10, 'sixteen')]]} note={['no side', wf(scene, 10, 'share no side')]} />
      <Eq y={555} size={84} last={OK} parts={[['56', wf(scene, 11, 'fifty-six')], ['− 16', wf(scene, 11, 'minus sixteen')], ['=', wf(scene, 11, 'leaves')], ['40', ans]]} />
      <MarkIcon ok start={ans + 6} size={76} x={1610} y={574} />
      <Chime at={lineEnd(scene, 11)} />
      <Tag y={720} start={wf(scene, 12, 'when the ones')}>unwanted ones = all one kind</Tag>
    </>
  );
};

// ---------- traps ----------
const Trap: React.FC<{ s: number; e: number; letter: string; value: string; children?: React.ReactNode }> = ({ s, e, letter, value, children }) => (
  <Card y={130} start={s} end={e} color={RED} style={{ height: 620, padding: 0 }}>
    <div style={{ position: 'absolute', left: 30, top: 26, background: RED, color: '#fff', borderRadius: 24, padding: '6px 28px', fontSize: 66, fontWeight: 900 }}>
      <span style={{ opacity: 0.85, fontSize: 52, marginRight: 14 }}>{letter}</span>{value}
    </div>
    <MarkIcon ok={false} x={270} y={42} size={66} start={s + 8} />
    {children}
  </Card>
);
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => scene.lines[i].from;
  const a = wf(scene, 0, 'choice a');
  const noSide = wf(scene, 0, 'no shared side');
  const one = wf(scene, 1, 'exactly one side');
  const side = wf(scene, 2, 'each of the eight');
  const six = wf(scene, 2, 'all six other');
  const eq = wf(scene, 2, 'other corners', 1);
  const twice = wf(scene, 3, 'counted twice');
  const k146 = [wf(scene, 4, 'one four'), wf(scene, 4, 'four and'), wf(scene, 4, 'and six', 1)];
  const every = wf(scene, 4, 'every triangle');
  const e0 = wf(scene, 4, 'is every') + 4; // trap D stays up until here, so its 40 is on screen for 2 s
  const none = wf(scene, 5, 'have none');
  // outward spots beside sides 8-1 and 1-2
  const outAt = (d: number): [number, number] => [CX + d * 332 * Math.sin(Math.PI / 8), CY - 332 * Math.cos(Math.PI / 8)];
  return (
    <>
      <Oct
        numAt={0}
        kids={(i) => {
          const j = [0, 3, 5].indexOf(i);
          return { ring: (f >= six && f < L(3) && i >= 2) || (j >= 0 && f >= k146[j] && f < L(5)) ? GOLD : undefined };
        }}
        under={
          <>
            <Rope P={P8} tri={[0, 3, 5]} grey p={ease(f, a, 24)} o={1 - ease(f, L(1) - 8, 8)} />
            <Rope P={P8} tri={[0, 1, 4]} p={ease(f, L(1), 24)} o={1 - ease(f, L(2) - 8, 8)} used={[{ e: 0, p: ease(f, one, 12) }]} />
            <Side a={P8[0]} b={P8[1]} p={ease(f, side, 12)} o={1 - ease(f, L(3) - 8, 8)} />
            <Rope P={P8} tri={[7, 0, 1]} p={ease(f, wf(scene, 3, 'each two-side'), 20)} o={1 - ease(f, e0 - 8, 8)} used={[0, 1].map((e) => ({ e, p: ease(f, twice + e * 28, 10), w: 14 + 12 * pulse(f, twice + e * 28) }))} />
            <Rope P={P8} tri={[0, 3, 5]} grey p={ease(f, k146[2], 24)} o={1 - ease(f, L(5) - 8, 8)} />
            <Rope P={P8} tri={[0, 3, 5]} grey p={ease(f, none - 14, 20)} />
          </>
        }
        over={[-1, 1].map((d, i) => <Badge key={d} x={outAt(d)[0]} y={outAt(d)[1]} start={twice + i * 28} end={e0} text="+1" r={38} color={RED} />)}
      />
      <Trap s={a} e={L(1)} letter="A" value="16">
        <Say x={30} y={180} start={noSide} size={64}>no shared side</Say>
        <Say x={30} y={300} start={noSide + 10} size={64} color={RED}>the opposite!</Say>
      </Trap>
      <Trap s={L(1)} e={L(2)} letter="B" value="32">
        <Say x={30} y={180} start={one} size={64}>1 side: 32</Say>
        <div style={{ opacity: 0.55 }}><Say x={30} y={300} start={one + 14} size={64}>2 sides: 8</Say></div>
        <Say x={420} y={308} start={one + 20} size={52} color={RED}>← left out</Say>
      </Trap>
      <Trap s={L(2)} e={e0} letter="D" value="48">
        <Eq x={30} y={165} size={72} parts={[['8', wf(scene, 2, 'eight sides')], ['× 6', six], ['= 48', eq]]} />
        <Say x={30} y={275} start={eq} color={C.muted}>sides × other corners</Say>
        <Say x={30} y={370} start={twice} size={52} color={RED}>8 two-side ones: counted twice</Say>
        <Eq x={30} y={465} size={72} last={OK} parts={[['48', wf(scene, 3, 'take away')], ['− 8', wf(scene, 3, 'the eight repeats', 1)], ['=', wf(scene, 3, 'forty') - 4], ['40', wf(scene, 3, 'forty')]]} />
      </Trap>
      <Trap s={e0} e={L(5)} letter="E" value="56">
        <Eq x={30} y={165} size={72} parts={[['336', every], ['÷ 6', every], ['= 56', every]]} />
        <Say x={30} y={275} start={every} color={C.muted}>every triangle there is</Say>
        <Say x={30} y={385} start={wf(scene, 4, 'share no side')} size={60}>1, 4, 6: no side</Say>
        <Say x={30} y={485} start={wf(scene, 4, "so that's")} size={60} color={RED}>too many</Say>
      </Trap>
      <Card y={230} start={wf(scene, 5, 'a great habit')} color={GRN} style={{ fontSize: 60, textAlign: 'center', padding: '34px 30px' }}>
        <div style={{ opacity: ease(f, wf(scene, 5, 'at least one'), 10) }}>At least one?</div>
        <div style={{ opacity: ease(f, wf(scene, 5, 'ask how many'), 10), color: GRN }}>Ask how many have none.</div>
      </Card>
    </>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ start: number }> = ({ start }) => (
  <Card y={250} start={start} style={{ fontWeight: 600, padding: '24px 32px' }}>How many rope triangles share at least one side with the shape?</Card>
);
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Oct n={7} popAt={0} />
    <Tag y={140} start={wf(scene, 0, 'seven kids')} color={DK}>7 kids, regular 7-sided shape</Tag>
    <VCard start={scene.lines[1].from} />
  </>
);
const Try2: SceneComponent = ({ scene }) => (
  <>
    <Oct n={7} />
    <Tag y={140} start={-10} color={DK}>7 kids, regular 7-sided shape</Tag>
    <VCard start={-10} />
    <Pause scene={scene} />
  </>
);

const PAIRS7: [number, number][] = [[3, 5], [3, 6], [4, 6]];
const VA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => scene.lines[i].from;
  const row = wf(scene, 0, 'three kids');
  const hop = useHop(7, wf(scene, 0, 'with any'), 11);
  const rules = wf(scene, 1, 'rules out four');
  const left = wf(scene, 1, 'leaves three');
  const ans = wf(scene, 3, 'twenty-eight');
  const ps = [wf(scene, 5, 'three and five'), wf(scene, 5, 'three and six'), wf(scene, 5, 'four and six')];
  const ans2 = wf(scene, 6, 'twenty-eight');
  return (
    <>
      <Oct
        n={7}
        numAt={L(5)}
        kids={(i) => ({
          ring: (hop.on && f < L(1) && i === hop.k) || (i === 0 && f >= wf(scene, 5, 'kid one')) ? GOLD : undefined,
          cross: (f >= rules && f < L(4) && (i < 2 || i === 6 || i === 2)) || (i === 1 && f >= wf(scene, 5, 'two and')) || (i === 6 && f >= wf(scene, 5, 'and seven', 1)),
          glow: i >= 3 && i <= 5 ? win(f, left, L(4)) : 0,
        })}
        under={
          <>
            <Rope P={P7} tri={hop.tri} p={ease(f, row, 20)} o={1 - ease(f, L(1) - 8, 8)} used={[0, 1].map((e) => ({ e, p: ease(f, row + 18 + e * 8, 8) }))} />
            <Side a={P7[0]} b={P7[1]} p={ease(f, wf(scene, 1, 'one side'), 12)} o={1 - ease(f, L(4) - 8, 8)} />
            {PAIRS7.map(([a, b], k) => <Rope key={k} P={P7} grey tri={[0, a - 1, b - 1]} p={ease(f, ps[k], 8)} o={f >= ps[k] ? 1 - ease(f, ps[k] + 30, 8) : 0} />)}
          </>
        }
        over={<Counter n={hop.k + 1} o={hop.on ? 1 - ease(f, L(1) - 8, 8) : 0} />}
      />
      <Table start={0} end={L(4)} rows={[['2 sides', '7', wf(scene, 0, 'seven triangles')], ['1 side', '21', wf(scene, 2, 'twenty-one')]]} />
      <Eq y={430} end={L(4)} parts={[['7', rules], ['− 4', wf(scene, 1, 'four corners')], ['=', left], ['3', wf(scene, 1, 'leaves three', 1)]]} />
      <Tag x={1450} y={436} start={wf(scene, 1, 'seven sides')} end={L(2)} color={GRN}>7 sides</Tag>
      <Say x={PX} y={525} start={wf(scene, 1, 'leaves three', 1)} end={L(4)} color={C.muted}>corners left</Say>
      <Eq x={1450} y={430} end={L(4)} parts={[['7', wf(scene, 2, 'seven times')], ['× 3', wf(scene, 2, 'times three')], ['=', wf(scene, 2, 'is twenty-one')], ['21', wf(scene, 2, 'twenty-one')]]} />
      <Say x={1450} y={525} start={wf(scene, 2, 'seven times')} end={L(4)} color={C.muted}>sides × corners</Say>
      <Eq y={630} end={L(4)} size={84} last={OK} parts={[['21', wf(scene, 2, 'add the')], ['+\\; 7', wf(scene, 2, 'the seven two-side', 1)], ['=', wf(scene, 2, 'we get')], ['28', ans]]} />
      {f < L(4) && <MarkIcon ok start={ans + 6} size={76} x={1560} y={649} />}
      <Confetti x={1540} y={680} start={ans} seed={9} />
      <Chime at={lineEnd(scene, 3)} />
      {/* check */}
      <Eq y={130} parts={[['7', wf(scene, 4, 'seven times')], ['× 6', wf(scene, 4, 'six times')], ['× 5', wf(scene, 4, 'five')], ['÷ 6', wf(scene, 4, 'over six')], ['=', wf(scene, 4, 'is thirty-five')], ['35', wf(scene, 4, 'thirty-five')]]} note={['in all', wf(scene, 4, 'in all')]} />
      {PAIRS7.map(([a, b], k) => <PairChip key={k} x={1005 + k * 250} y={260} start={ps[k]} a={a} b={b} />)}
      <Tag y={375} start={wf(scene, 5, 'three pairs')} color={GRN}>3 pairs with kid 1</Tag>
      <Eq y={490} parts={[['7', wf(scene, 6, 'seven kids')], ['× 3', wf(scene, 6, 'times three')], ['÷ 3', wf(scene, 6, 'over three')], ['=', wf(scene, 6, 'is seven')], ['7', wf(scene, 6, 'is seven', 1)]]} note={['no side', wf(scene, 6, 'is seven', 1) + 8]} />
      <Eq y={620} size={84} last={OK} parts={[['35', wf(scene, 6, 'thirty-five')], ['− 7', wf(scene, 6, 'minus seven')], ['=', wf(scene, 6, 'is twenty-eight')], ['28', ans2]]} />
      <MarkIcon ok start={ans2 + 6} size={76} x={1560} y={639} />
      <Chime at={lineEnd(scene, 6)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const o = (s: number) => ({ opacity: ease(f, s, 10) });
  const l1 = scene.lines[1].from;
  return (
    <>
      <Oct
        under={
          <>
            <Rope P={P8} tri={[0, 1, 4]} p={ease(f, wf(scene, 0, 'at least one'), 24)} o={1 - ease(f, l1 - 8, 8)} used={[{ e: 0, p: ease(f, wf(scene, 0, 'at least one') + 20, 10) }]} />
            <Rope P={P8} tri={[7, 0, 1]} p={ease(f, l1, 24)} used={[0, 1].map((e) => ({ e, p: ease(f, l1 + 22 + e * 8, 10) }))} />
          </>
        }
      />
      <Card y={180} start={wf(scene, 0, 'at least one')} color={GRN} style={{ textAlign: 'center', padding: '24px 20px' }}>
        <div>at least one</div>
        <div>= <span style={o(wf(scene, 0, 'everything'))}>all</span> <span style={o(wf(scene, 0, 'take away'))}>− the ones with none</span></div>
      </Card>
      <Card y={480} start={wf(scene, 1, 'sort by')} color={VIO} style={{ textAlign: 'center', padding: '24px 20px' }}>
        <div>or sort by sides used:</div>
        <div style={o(wf(scene, 1, 'each triangle uses'))}>2 sides, 1 side</div>
      </Card>
      <SignOff start={wf(scene, 2, 'and build one')} text="Keep counting!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  sol1: Sol1,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null);

// ---------- thumbnail: one rope triangle with a side along the octagon ----------
export const Thumb: React.FC = () => {
  const Q: Pt[] = pts(8, 330, 320, 255);
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a">Touch</span>, <span key="b" style={{ whiteSpace: 'nowrap' }}>the Edge<span style={{ color: GRN }}>?</span></span>]}>
      <svg viewBox="0 0 660 640" style={{ width: '100%', height: '100%' }}>
        <path d={`M ${Q.map((p) => p.join(' ')).join(' L ')} Z`} fill="none" stroke={DK} strokeWidth={8} strokeLinejoin="round" />
        <path d={`M ${[0, 1, 4].map((k) => Q[k].join(' ')).join(' L ')} Z`} fill={GRN} fillOpacity={0.2} stroke={ROPE} strokeWidth={16} strokeLinejoin="round" />
        <line x1={Q[0][0]} y1={Q[0][1]} x2={Q[1][0]} y2={Q[1][1]} stroke={GRN} strokeWidth={26} strokeLinecap="round" />
        {Q.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={38} fill={KID} />)}
      </svg>
    </ThumbFrame>
  );
};
