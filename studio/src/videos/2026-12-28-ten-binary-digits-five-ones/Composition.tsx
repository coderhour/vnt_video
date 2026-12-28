import { useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Answer } from '../../lib/ui';
import { SignOff } from '../../lib/Brand';
import { at, Explainer, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { ThumbFrame } from '../../lib/Thumb';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { AMB, BLU, Badge, CHIME, Card, Chime, Fx, LTable, NEVER, Pl, RED, Row, SLATE, SLUG, Say, TICK, tG, tP, type TRow } from './parts';
import { Block, Friend, PC, ScoreTile, U, VALS, Weights, cxNine, cxTen, isGreen, kOf, sum, xNine, xTen, type Iv, type Spec } from './weights';
import WORDS from './words.json';

export { SLUG };

const G = C.primary;
const V = C.violet;
const GREENS = [1, 4, 16, 64, 256];
const PURPLES = [2, 8, 32, 128, 512];
const tt = (scene: Scene) => (i: number, p = 0) => at(scene, i, p);
const gs = (s: React.ReactNode) => <span style={{ color: G }}>{s}</span>;
const ps = (s: React.ReactNode) => <span style={{ color: V }}>{s}</span>;
const full = () => -100;

// ---------- word timing (words.json) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
/** Scene-relative frame of a spoken phrase in line i; `skip` = which word of the phrase; throws when the phrase is not there. */
const wf = (s: Scene, i: number, phrase: string, skip = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1];
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (the answer chime goes here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};
const lerp = (a: number, b: number, k: number) => Math.round(a + (b - a) * k);
/** Windows [a, b] minus the left-out windows [s, e]. */
const except = (a: number, b: number, los: Iv[]): Iv[] => {
  const out: Iv[] = [];
  let cur = a;
  for (const [s, e] of los) {
    out.push([cur, s]);
    cur = e ?? b;
  }
  out.push([cur, b]);
  return out;
};

/** Several parts on one line, each fading in at its own frame (a result shows only when said). Strings are KaTeX. */
const Seq: React.FC<{ cx: number; y: number; size: number; parts: [string, number][]; out?: number; gap?: number }> = ({ cx, y, size, parts, out, gap = 22 }) => {
  const f = useCurrentFrame();
  const go = out === undefined ? 1 : 1 - ease(f, out, 10);
  if (go <= 0.01 || f < Math.min(...parts.map((p) => p[1]))) return null;
  return (
    <div style={{ position: 'absolute', left: cx - 900, width: 1800, top: y, display: 'flex', justifyContent: 'center', gap, whiteSpace: 'nowrap', opacity: go }}>
      {parts.map(([tex, s], i) => (
        <div key={i} style={fadeUp(f, s, 10)}>
          <Tex tex={tex} size={size} />
        </div>
      ))}
    </div>
  );
};

// ---------- question text + choices ----------
const hlStyle = (a: number): React.CSSProperties => ({ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${a * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 4px', fontWeight: a > 0 ? 900 : 700 });
const QP: React.FC<{ size?: number; hl?: number[] }> = ({ size = 54, hl = [] }) => {
  const f = useCurrentFrame();
  const h = (k: number) => hlStyle(ease(f, hl[k] ?? NEVER, 18));
  return (
    <div style={{ fontSize: size, fontWeight: 700, lineHeight: 1.4 }}>
      How many <span style={h(0)}>10-digit</span> numbers in <span style={h(1)}>base 2</span>, with <span style={h(2)}>first digit 1</span>, have <span style={h(3)}>exactly five digits equal to 1</span> and are <span style={h(4)}>divisible by 3</span>?
    </div>
  );
};
const CH = ['5', '20', '25', '42', '50'];
const Chips: React.FC<{ x: number; y: number; start: (i: number) => number; lit?: (i: number) => [number, number]; size?: number; w?: number; gap?: number }> = ({ x, y, start, lit, size = 60, w = 290, gap = 28 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap }}>
      {CH.map((c, i) => {
        const [a, b] = lit ? lit(i) : [NEVER, NEVER];
        const on = f >= a && f < b;
        return (
          <div key={i} style={{ ...fadeUp(f, start(i), 10), width: w, boxSizing: 'border-box', background: on ? C.primarySoft : C.card, border: `5px solid ${on ? G : 'transparent'}`, borderRadius: 22, padding: '10px 0', fontSize: size, fontWeight: 900, textAlign: 'center', boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: C.muted, fontSize: size * 0.62, marginRight: 14 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};
const VARQ = (
  <>
    How many <span style={{ color: BLU, fontWeight: 900 }}>9-digit</span> numbers in base 2, with first digit 1, have exactly five digits equal to 1 and are divisible by 3?
  </>
);

// ============================== intro ==============================
const Intro: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const lift: Record<number, [number]> = { 512: [wf(scene, 0, 'grab five')] };
  [32, 8, 2, 1].forEach((v, i) => (lift[v] = [wf(scene, 0, 'grab five', 1) + i * 4]));
  return (
    <>
      <Weights y={400} lift={lift} />
      <Friend x={780} y={668} start={t(1, 0.1)} color="#8a91a0" />
      <Friend x={960} y={668} start={t(1, 0.2)} color="#8a91a0" />
      <Friend x={1140} y={668} start={t(1, 0.3)} color="#8a91a0" />
      <Pl cx={960} y={530} start={t(1, 0.4)} color={BLU} size={64}>÷ 3 ?</Pl>
    </>
  );
};

// ============================== question ==============================
const Question: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const a = [wf(scene, 3, 'a five', 1), wf(scene, 3, 'b twenty', 1), wf(scene, 3, 'c twenty', 1), wf(scene, 3, 'd forty', 1), wf(scene, 3, 'e fifty', 1), t(3, 1.2)];
  return (
    <>
      <Card x={100} y={126} w={1720} start={6}>
        <div style={{ padding: '18px 40px' }}>
          <QP size={56} hl={[wf(scene, 1, 'ten digit'), wf(scene, 1, 'base two'), wf(scene, 1, 'first digit one'), wf(scene, 2, 'exactly five'), wf(scene, 2, 'divisible by')]} />
        </div>
      </Card>
      <Chips x={150} y={520} start={() => 12} lit={(i) => [a[i] - 6, Math.min(a[i + 1] - 6, scene.lines[3].from + scene.lines[3].frames)]} />
    </>
  );
};

// ============================== asked ==============================
const Asked: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const ones = [512, 32, 8, 2, 1];
  const lift: Record<number, [number]> = {};
  ones.forEach((v, i) => (lift[v] = [t(1, 0.5 + i * 0.07)]));
  const place = (v: number) => (kOf(v) < 4 ? wf(scene, 0, 'weights one two four eight', kOf(v) + 1) : wf(scene, 0, 'and so on') + (kOf(v) - 4) * 6);
  const o3 = t(3, 0);
  const boxAt = wf(scene, 2, 'first digit');
  const f = useCurrentFrame();
  const bx = ease(f, boxAt, 10);
  return (
    <>
      <Card x={60} y={120} w={1800} start={0}>
        <div style={{ padding: '12px 36px' }}>
          <QP size={48} />
        </div>
      </Card>
      <Chips x={60} y={308} start={() => 0} size={48} w={212} gap={12} />
      <Say x={1250} y={314} w={620} start={t(0, 0.05)} size={52} weight={900} color={SLATE}>base 2 place values</Say>
      <Weights y={470} popAt={place} lift={lift} lock={{ 512: [wf(scene, 2, 'five hundred twelve')] }} />
      {VALS.map((v) => (
        <U key={v} v={v} y={595} start={t(1, 0.05 + kOf(v) * 0.03)} size={72} color={ones.includes(v) ? C.ink : '#b0b6c3'}>{ones.includes(v) ? '1' : '0'}</U>
      ))}
      {bx > 0.01 && <div style={{ position: 'absolute', left: cxTen(512) - 45, top: 590, width: 90, height: 100, boxSizing: 'border-box', border: `7px solid ${AMB}`, borderRadius: 16, opacity: bx }} />}
      <Pl cx={960} y={715} start={wf(scene, 1, 'five ones')} out={o3} color={G} size={52}>five 1s = five weights</Pl>
      <Pl cx={960} y={715} start={wf(scene, 3, 'multiples')} color={BLU} size={52}>total = multiple of 3</Pl>
    </>
  );
};

// ============================== try1 ==============================
const Try1: SceneComponent = ({ scene }) => (
  <>
    <Card x={80} y={126} w={1130}>
      <div style={{ padding: '14px 28px' }}>
        <QP size={50} />
      </div>
    </Card>
    <Chips x={80} y={470} start={() => -100} size={48} w={212} gap={12} />
    <Weights y={720} h={100} />
    <Countdown scene={scene} seconds={5} x={1570} y={380} tick={TICK} />
  </>
);

// ============================== sol1-rem ==============================
const Rem: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const colorAt = (v: number) => (isGreen(v) ? t(4, 0.35 + GREENS.indexOf(v) * 0.1) : t(5, 0.2 + PURPLES.indexOf(v) * 0.1));
  const o5 = t(4, 0);
  const tags: [number, string, number][] = [
    [1, 'r 1', wf(scene, 1, 'one leaves one', 2)],
    [2, 'r 2', wf(scene, 1, 'two leaves two', 2)],
    [4, 'r 1', wf(scene, 1, 'four leaves one', 2)],
    [8, 'r 2', wf(scene, 1, 'eight leaves two', 2)],
  ];
  return (
    <>
      <Pl cx={1100} y={140} start={t(0, 0.2)} out={o5} color={BLU} size={56}>÷ 3 → remainder</Pl>
      <Weights y={330} colorAt={colorAt} lift={{ 512: [-100] }} lock={{ 512: [-100] }} />
      {tags.map(([v, s, p]) => (
        <U key={v} v={v} y={455} start={p} out={o5} size={60}>{s}</U>
      ))}
      <Fx start={t(2, 0)} out={t(3, 0)}>
        <Row x={960} y={600} center tex="\mathrm{r}\,1 \xrightarrow{\;\times 2\;} \mathrm{r}\,2" size={84} start={t(2, 0.1)} />
      </Fx>
      <Fx start={t(3, 0)} out={o5}>
        <Row x={960} y={600} center tex="\mathrm{r}\,2 \xrightarrow{\;\times 2\;} 2 \times 2 = 4 \to \mathrm{r}\,1" size={76} start={t(3, 0.1)} />
      </Fx>
      <Pl cx={700} y={620} start={wf(scene, 4, 'green weights')} color={G} size={60}>remainder 1</Pl>
      <Pl cx={1250} y={620} start={wf(scene, 5, 'purple weights')} color={V} size={60}>remainder 2</Pl>
    </>
  );
};

// ============================== sol1-split ==============================
const Split: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const w = (i: number, p: string, k = 0) => wf(scene, i, p, k);
  const X = <span style={{ color: RED }}>✗</span>;
  const OKm = <span style={{ color: C.green }}>✓</span>;
  const rows: TRow[] = [
    { cells: [ps('1'), gs('4'), '2 + 4 = 6', OKm], start: w(3, 'one purple'), cellAts: [undefined, undefined, w(3, 'two plus four'), w(3, 'multiple')], hl: 'rgba(33,196,93,0.18)' },
    { cells: [ps('2'), gs('3'), '4 + 3 = 7', X], start: w(5, 'two purples'), cellAts: [undefined, undefined, w(5, 'seven'), w(5, 'seven')] },
    { cells: [ps('3'), gs('2'), '6 + 2 = 8', X], start: w(5, 'three purples'), cellAts: [undefined, undefined, w(5, 'eight'), w(5, 'eight')] },
    { cells: [ps('4'), gs('1'), '8 + 1 = 9', OKm], start: w(4, 'four purples'), cellAts: [undefined, undefined, w(4, 'eight plus one'), w(4, 'works')], hl: 'rgba(33,196,93,0.18)' },
    { cells: [ps('5'), gs('0'), '10 + 0 = 10', X], start: w(5, 'five purples'), cellAts: [undefined, undefined, w(5, 'ten'), w(5, 'ten')] },
  ];
  const f = useCurrentFrame();
  const glow = ease(f, w(6, 'two cases'), 12);
  const rowY = (slot: number) => 130 + 66 + slot * 84;
  return (
    <>
      <Weights y={720} h={100} colorAt={full} lift={{ 512: [-100] }} lock={{ 512: [-100] }} />
      <LTable x={60} y={130} widths={[220, 200, 500, 150]} heads={['purples', 'greens', 'remainder sum', '÷3?']} rows={rows} rowH={84} size={50} headStart={t(0, 0.2)} />
      {glow > 0.01 && [0, 3].map((s) => <div key={s} style={{ position: 'absolute', left: 56, top: rowY(s) - 4, width: 1078, height: 84, boxSizing: 'border-box', border: `8px solid ${AMB}`, borderRadius: 18, opacity: glow }} />)}
      <Pl cx={1560} y={146} start={w(1, 'each green')} color={G} size={52}>green +1</Pl>
      <Pl cx={1560} y={258} start={w(1, 'each purple')} color={V} size={52}>purple +2</Pl>
      <Pl cx={1560} y={370} start={w(2, 'at least one purple')} color={BLU} size={52}>purples ≥ 1</Pl>
      <PC x={1160} y={rowY(0) + 3} text="Case 1" start={w(6, 'four greens')} color={BLU} />
      <PC x={1160} y={rowY(3) + 3} text="Case 2" start={w(6, 'one green')} color={BLU} />
    </>
  );
};

// ============================== sol1-count ==============================
const CountPanel: React.FC<{ x: number; y: number; title: string; sub: string; start: number; lift: Record<number, Spec>; lo: Record<number, Spec>; dim: Record<number, Spec>; lock?: number }> = ({ x, y, title, sub, start, lift, lo, dim, lock }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12);
  if (o <= 0.01) return null;
  const rows: [number[], number][] = [[GREENS, 145], [PURPLES, 325]];
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: o, pointerEvents: 'none' }}>
      <div style={{ position: 'absolute', left: x, top: y, width: 886, height: 494, boxSizing: 'border-box', background: C.card, borderRadius: 28, boxShadow: '0 8px 30px rgba(30,40,80,0.08)' }} />
      <div style={{ position: 'absolute', left: x + 24, top: y + 6, fontSize: 52, fontWeight: 900, color: C.ink, whiteSpace: 'nowrap' }}>
        {title} <span style={{ fontSize: 48, fontWeight: 800, color: SLATE, marginLeft: 12 }}>{sub}</span>
      </div>
      {rows.map(([vs, top]) =>
        vs.map((v, i) => {
          const L = sum(f, lift[v]);
          const O = sum(f, lo[v]);
          const D = sum(f, dim[v]);
          const tgt = isGreen(v) ? G : V;
          const bl = x + 20 + i * 174;
          const green = isGreen(v);
          return (
            <div key={v} style={{ position: 'absolute', left: bl, top: y + top, opacity: 1 - 0.65 * D }}>
              <Block label={String(v)} w={150} h={100} fill={O > 0.5 ? '#fff' : tgt} border={O > 0.5 ? RED : tgt} ink={O > 0.5 ? '#9aa0ad' : '#fff'} dashed={O > 0.5} lift={40 * L} lock={v === 512 && lock !== undefined ? ease(f, lock, 10) : 0} />
              {O > 0.05 && (
                <div style={{ position: 'absolute', left: -30, width: 210, top: green ? -76 : 108, textAlign: 'center', fontSize: 48, fontWeight: 800, color: RED, opacity: O, whiteSpace: 'nowrap' }}>left out</div>
              )}
            </div>
          );
        }),
      )}
    </div>
  );
};

const Count: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const w = (i: number, p: string, k = 0) => wf(scene, i, p, k);
  const L5 = t(5, 0);
  const L4 = t(4, 0);
  const totals = w(4, 'five hundred fifty five') - 34;
  // ---- case 1: leave one of the five greens out
  const s1 = (k: number) => (k >= 5 ? NEVER : t(1, 0.2 + k * 0.13));
  const c1lift: Record<number, Spec> = { 512: [[t(0, 0.35)]] };
  const c1lo: Record<number, Spec> = {};
  const c1dim: Record<number, Spec> = {};
  GREENS.forEach((v, k) => {
    c1lift[v] = except(t(1, 0.05), NEVER, [[s1(k), s1(k + 1)]]);
    c1lo[v] = [[s1(k), s1(k + 1)]];
  });
  [2, 8, 32, 128].forEach((v) => (c1dim[v] = [[t(0, 0.4)]]));
  // ---- case 2: leave one of the four other purples out, then pick one green
  const a3 = w(3, 'leave one');
  const b3 = w(3, 'four ways');
  const c3 = w(3, 'pick one green');
  const d3 = w(3, 'five ways');
  const order = [128, 32, 8, 2];
  const sp = (j: number) => (j >= 4 ? L4 : lerp(a3, b3, j / 4));
  const c2lift: Record<number, Spec> = { 512: [[t(2, 0.1)]] };
  const c2lo: Record<number, Spec> = {};
  const c2dim: Record<number, Spec> = {};
  order.forEach((v, j) => {
    c2lift[v] = except(a3, NEVER, [[sp(j), sp(j + 1)], ...(v === 128 ? ([[L4, NEVER]] as Iv[]) : [])]).filter(([s, e]) => e === undefined || e > s);
    c2lo[v] = [[sp(j), sp(j + 1)], ...(v === 128 ? ([[L4, NEVER]] as Iv[]) : [])];
  });
  // 128 lifts again right after its window and is left out again in the check (L4); 2 stays left out through the green picks
  GREENS.forEach((v, k) => {
    const g0 = lerp(c3, d3, k / 5);
    const g1 = k === 4 ? L4 : lerp(c3, d3, (k + 1) / 5);
    c2lift[v] = [[g0, g1], ...(v === 1 ? ([[L4, NEVER]] as Iv[]) : [])];
    c2dim[v] = [[t(2, 0.1), c3]];
  });
  return (
    <>
      <CountPanel x={50} y={120} title="Case 1" sub="4 green + 1 purple" start={t(0, 0.05)} lift={c1lift} lo={c1lo} dim={c1dim} lock={t(0, 0.35)} />
      <CountPanel x={984} y={120} title="Case 2" sub="1 green + 4 purple" start={t(2, 0.02)} lift={c2lift} lo={c2lo} dim={c2dim} lock={t(2, 0.1)} />
      <Pl cx={493} y={630} start={w(1, 'five ways')} out={totals - 10} color={BLU} size={52}>5 ways</Pl>
      <Pl cx={1250} y={630} start={w(2, 'three of the other four')} out={b3} color={BLU} size={52}>pick 3 of 4</Pl>
      <Pl cx={1250} y={630} start={b3} out={totals - 10} color={BLU} size={52}>4 ways</Pl>
      <Pl cx={1640} y={630} start={d3} out={totals - 10} color={BLU} size={52}>5 ways</Pl>
      <Seq cx={960} y={640} size={64} out={L5} parts={[['512 + 32 + 8 + 2 + 1', totals], ['= 555', w(4, 'five hundred fifty five')], ['= 3 \\times 185', w(4, 'three times')]]} />
      <Seq cx={360} y={640} size={72} parts={[['4 \\times 5', w(5, 'four times five')], ['= 20', w(5, 'twenty')]]} />
      <Seq cx={920} y={640} size={72} parts={[['5 + 20', w(5, 'add five')], ['= 25', w(5, 'twenty five', 0)]]} />
      <ChoiceBadge start={w(5, "that's c", 1)} chimeAt={lineEnd(scene, 5)} />
    </>
  );
};

const ChoiceBadge: React.FC<{ start: number; chimeAt: number }> = ({ start, chimeAt }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  return (
    <>
      <Chime at={chimeAt} />
      {s > 0 && (
        <div style={{ position: 'absolute', left: 1140, width: 800, top: 636, display: 'flex', justifyContent: 'center', transform: `scale(${s})` }}>
          <div style={{ background: C.green, color: '#fff', borderRadius: 60, padding: '4px 56px', fontSize: 84, fontWeight: 900, boxShadow: '0 16px 40px rgba(33,196,93,0.35)', whiteSpace: 'nowrap' }}>C · 25</div>
        </div>
      )}
    </>
  );
};

// ============================== sol2-sign ==============================
const Sign: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const w = (i: number, p: string, k = 0) => wf(scene, i, p, k);
  const ones = [512, 32, 8, 2, 1];
  const lift: Record<number, [number]> = {};
  ones.forEach((v, i) => (lift[v] = [t(6, 0.1 + i * 0.08)]));
  const tagOut = t(3, 0);
  const o5 = t(5, 0);
  const o7 = w(7, 'the same') - 12;
  const tiles: [string, string, number][] = [
    ['3', '4G + 1P', w(3, 'score three', 1)],
    ['1', '3G + 2P', w(3, 'three one', 1)],
    ['−1', '2G + 3P', w(3, 'minus one')],
    ['−3', '1G + 4P', w(3, 'minus three')],
    ['−5', '0G + 5P', w(3, 'minus five')],
  ];
  return (
    <>
      <Weights y={330} colorAt={full} lift={lift} lock={{ 512: [t(6, 0.1)] }} />
      <Fx start={t(0, 0.1)} out={t(2, 0.9)}>
        <Row x={130} y={170} tex="2 = 3 - 1" size={84} start={w(0, 'two is')} />
        <Row x={700} y={170} tex="8 = 9 - 1" size={84} start={w(1, 'eight is')} />
        <Row x={1270} y={170} tex="32 = 33 - 1" size={84} start={w(1, 'thirty two is')} />
      </Fx>
      {PURPLES.map((v) => (
        <U key={v} v={v} y={450} start={w(2, 'purple acts like minus one')} out={tagOut} color={V} size={60}>−1</U>
      ))}
      {GREENS.map((v) => (
        <U key={v} v={v} y={450} start={w(2, 'green like plus one')} out={tagOut} color={G} size={60}>+1</U>
      ))}
      <Say x={960} y={705} w={1700} size={48} weight={800} color={SLATE} align="center" start={t(3, 0.3)} out={t(4, 0.3)}>score = (+1s) + (−1s) · G = greens, P = purples</Say>
      {tiles.map(([v, lab, s], k) => (
        <ScoreTile key={k} x={275 + k * 280} y={490} v={v} label={lab} start={s} circle={k === 0 || k === 3 ? w(4, 'only three') : undefined} dimAt={k === 0 || k === 3 ? undefined : w(4, 'only three')} out={o5} color={k === 0 || k === 3 ? G : BLU} />
      ))}
      <PC x={305} y={670} text="Case 1" start={w(4, 'same two cases')} out={o5} color={BLU} />
      <PC x={1145} y={670} text="Case 2" start={w(4, 'same two cases', 2)} out={o5} color={BLU} />
      <Seq cx={960} y={600} size={100} out={t(6, 0)} parts={[['5', w(5, 'five ways')], ['{}+ 20', w(5, 'twenty ways')], ['= 25', w(5, 'twenty five')]]} />
      {VALS.map((v) => (
        <U key={v} v={v} y={450} start={t(6, 0.05 + kOf(v) * 0.02)} out={o7} size={72} color={ones.includes(v) ? C.ink : '#b0b6c3'}>{ones.includes(v) ? '1' : '0'}</U>
      ))}
      {VALS.map((v) => (
        <U key={v} v={v} y={530} start={t(6, 0.3 + (9 - kOf(v)) * 0.04)} out={o7} size={72} color={kOf(v) % 2 === 0 ? G : V}>{kOf(v) % 2 === 0 ? '+' : '−'}</U>
      ))}
      <Row x={960} y={628} center tex="555 = 1000101011_{2}" size={68} start={t(6, 0.1)} out={o7} />
      <Seq cx={960} y={724} size={68} out={o7} parts={[['1', w(6, 'add every')], ['{}- 4', w(6, 'subtract')], ['= -3 \\;\\checkmark', w(6, 'the rest')]]} />
      <Fx start={t(7, 0)} out={t(8, 0)}>
        <Say x={960} y={500} w={1600} size={58} weight={900} align="center" start={w(7, 'the same')} color={BLU}>Base 10: 10 = 11 − 1 → the 11 test</Say>
        <Row x={960} y={610} center tex="121:\; 1 - 2 + 1 = 0 \;\to\; 121 = 11 \times 11" size={64} start={w(7, 'for eleven')} />
      </Fx>
      <Fx start={t(8, 0)}>
        <Card x={240} y={490} w={1440} h={250} start={t(8, 0.05)} color={BLU} />
        <Say x={960} y={515} w={1400} size={68} weight={900} align="center" start={t(8, 0.1)}>base = divisor − 1</Say>
        <Say x={960} y={620} w={1400} size={56} weight={900} align="center" color={BLU} start={t(8, 0.35)}>→ add and subtract every other digit</Say>
      </Fx>
    </>
  );
};

// ============================== traps ==============================
const Traps: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const w = (i: number, p: string, k = 0) => wf(scene, i, p, k);
  const f = useCurrentFrame();
  const lift: Record<number, Spec> = {};
  const add = (v: number, a: number, b?: number) => ((lift[v] ??= [] as Iv[]) as Iv[]).push([a, b]);
  [512, 256, 64, 16, 4].forEach((v) => add(v, t(0, 0.3), t(1, 0)));
  [512, 32, 8, 2, 1].forEach((v) => add(v, t(1, 0.3), t(2, 0)));
  [512].forEach((v) => add(v, t(2, 0.2), t(4, 0)));
  const lockSpec: Spec = [[-100, t(4, 0.3)], [t(5, 0.6)]];
  const chip = (txt: string, a: number, b?: number) => (
    <Pl cx={1580} y={110} start={a} out={b} color={RED} size={52}>{txt}</Pl>
  );
  const dg = ['0', '1', '0', '0', '0', '1', '0', '1', '1', '1'];
  const strike = ease(f, w(5, 'ten digits'), 12);
  return (
    <>
      <Weights y={280} h={100} colorAt={full} lift={lift} lock={{ 512: lockSpec }} />
      {/* A */}
      <Fx start={t(0, 0)} out={t(1, 0)}>
        {chip('A · 5 ✗', w(0, 'five'))}
        <Row x={960} y={450} center tex="5" size={150} start={w(0, 'five')} />
        <Pl cx={960} y={650} start={w(0, 'four greens')} color={G} size={60}>Case 1 only</Pl>
      </Fx>
      {/* B */}
      <Fx start={t(1, 0)} out={t(2, 0)}>
        {chip('B · 20 ✗', w(1, 'twenty'))}
        <Row x={960} y={450} center tex="4 \times 5 = 20" size={120} start={w(1, 'twenty')} />
        <Pl cx={960} y={650} start={w(1, 'four purples')} color={V} size={60}>Case 2 only</Pl>
      </Fx>
      {/* D */}
      <Fx start={t(2, 0)} out={t(4, 0)}>
        {chip('D ✗', t(2, 0.05), w(3, 'forty two'))}
        {chip('D · 42 ✗', w(3, 'forty two'))}
        <Say x={960} y={415} w={1400} size={56} weight={900} color={SLATE} align="center" start={t(2, 0.1)} out={t(3, 0)}>512 is locked: 4 more from 9</Say>
        <Seq cx={960} y={520} size={84} parts={[['\\dfrac{9 \\cdot 8 \\cdot 7 \\cdot 6}{4 \\cdot 3 \\cdot 2 \\cdot 1}', w(2, 'picking four')], ['= 126', w(2, 'one hundred')]]} out={t(3, 0)} />
        <Row x={960} y={470} center tex="126 \div 3 = 42" size={100} start={w(3, 'forty two')} />
        <Pl cx={960} y={620} start={w(3, 'third')} color={AMB} size={60}>guess: one in three</Pl>
        <Pl cx={960} y={730} start={w(3, 'twenty five')} color={C.green} size={60}>real count: 25</Pl>
      </Fx>
      {/* E */}
      <Fx start={t(4, 0)} out={t(5, 0)}>
        {chip('E · 50 ✗', w(4, 'fifty'))}
        <Row x={960} y={480} center tex="5 \times 5 + 5 \times 5 = 50" size={100} start={w(4, 'first digit be zero')} />
        <Say x={960} y={640} w={1500} size={48} weight={800} color={SLATE} align="center" start={w(4, 'zero too')}>4 of 5 greens · 1 of 5 purples, then the reverse</Say>
      </Fx>
      <Fx start={t(5, 0)}>
        <div style={{ position: 'absolute', left: 0, top: 470, width: 1920, display: 'flex', justifyContent: 'center', gap: 34, ...fadeUp(f, w(5, 'the number')) }}>
          {dg.map((d, i) => (
            <span key={i} style={{ fontSize: 96, fontWeight: 900, color: i === 0 && strike > 0.5 ? RED : C.ink, position: 'relative' }}>
              {d}
              {i === 0 && strike > 0 && <span style={{ position: 'absolute', left: -6, top: 50, width: 68 * strike, height: 9, borderRadius: 5, background: RED }} />}
            </span>
          ))}
        </div>
        <Pl cx={960} y={640} start={w(5, 'ten digits')} color={RED} size={60}>only 9 digits</Pl>
      </Fx>
    </>
  );
};

// ============================== variant ==============================
const Variant: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  return (
    <>
      <Weights y={300} slide={wf(scene, 0, 'nine digits')} />
      <Card x={100} y={500} w={1720} start={t(0, 0.3)} color={BLU}>
        <div style={{ padding: '20px 40px', fontSize: 56, fontWeight: 700, lineHeight: 1.4, textAlign: 'center' }}>{VARQ}</div>
      </Card>
    </>
  );
};

const Try2: SceneComponent = ({ scene }) => (
  <>
    <Card x={80} y={126} w={1130} color={BLU}>
      <div style={{ padding: '20px 36px', fontSize: 52, fontWeight: 700, lineHeight: 1.4 }}>{VARQ}</div>
    </Card>
    <Weights y={720} h={100} nine />
    <Countdown scene={scene} seconds={5} x={1570} y={380} tick={TICK} />
  </>
);

// ============================== variant-sol ==============================
const NINE = [256, 128, 64, 32, 16, 8, 4, 2, 1];
const VSol: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const w = (i: number, p: string, k = 0) => wf(scene, i, p, k);
  const L2 = t(2, 0);
  const L3 = t(3, 0);
  const L4 = t(4, 0);
  const L5 = t(5, 0);
  const colorAt = (v: number) => (v === 256 ? w(0, 'green') : isGreen(v) ? w(1, 'more greens', 1) : w(1, 'four purples', 1));
  const g = [64, 16, 4, 1];
  const a2 = w(2, 'take three');
  const b2 = w(2, 'four ways');
  const sp = (j: number) => (j >= 4 ? L3 : lerp(a2, b2, j / 4));
  const a3 = w(3, 'pick one');
  const b3 = w(3, 'four ways');
  const q = (j: number) => (j >= 4 ? L4 : lerp(a3, b3, j / 4));
  const lift: Record<number, Spec> = { 256: [[w(0, 'always'), L5]] };
  g.forEach((v, j) => (lift[v] = [[w(1, 'all five greens'), L2], ...except(a2, L4, [[sp(j), j === 3 ? L4 : sp(j + 1)]])]));
  [128, 32, 8, 2].forEach((v, j) => (lift[v] = [[q(j), q(j + 1)], [L4, L5]]));
  const lo = (v: number, j: number) => <U key={v} v={v} nine y={182} start={sp(j)} out={j === 3 ? L4 : sp(j + 1)} size={48} weight={800} color={RED}>left out</U>;
  return (
    <>
      <Weights y={260} h={100} nine colorAt={colorAt} lift={lift} lock={{ 256: [w(0, 'always used')] }} />
      {g.map((v, j) => lo(v, j))}
      <Pl cx={700} y={420} start={w(1, 'more greens', 1)} out={L2} color={G} size={56}>4 greens</Pl>
      <Pl cx={1220} y={420} start={w(1, 'four purples', 1)} out={L2} color={V} size={56}>4 purples</Pl>
      <PC x={560} y={540} w={800} h={80} text="5 green, 0 purple: 5" start={w(1, 'all five greens')} out={L2} color={G} />
      <Badge cx={1420} cy={580} start={w(1, 'miss')} out={L2} color={RED} text="✗" />
      <Pl cx={960} y={420} start={w(2, 'four greens')} out={L4} color={BLU} size={56}>4 green + 1 purple</Pl>
      <Pl cx={700} y={534} start={b2} out={L4} color={BLU} size={52}>4 ways</Pl>
      <Pl cx={1220} y={534} start={b3} out={L4} color={BLU} size={52}>4 ways</Pl>
      <Seq cx={960} y={630} size={84} out={L4} parts={[['4 \\times 4', w(3, 'four times four')], ['= 16', w(3, 'sixteen')]]} />
      <Pl cx={440} y={534} start={L4} color={SLATE} size={52}>first case: 16</Pl>
      <Pl cx={960} y={420} start={w(4, 'one green')} color={BLU} size={56}>1 green + 4 purple</Pl>
      <Pl cx={960} y={534} start={w(4, 'one way')} color={BLU} size={52}>1 way</Pl>
      <Seq cx={960} y={630} size={72} out={L5} parts={[['256 + 128 + 32 + 8 + 2', w(4, 'takes every')]]} />
      <Seq cx={960} y={650} size={110} parts={[['16 + 1', w(5, 'sixteen')], ['= 17', w(5, 'seventeen')]]} />
      <Answer x={1650} y={660} value="17" start={lineEnd(scene, 5)} chime={CHIME} />
    </>
  );
};

// ============================== recap ==============================
const Recap: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  return (
    <>
      <Weights y={300} colorAt={full} />
      {VALS.map((v) => (
        <U key={v} v={v} y={425} start={t(0, 0.1 + kOf(v) * 0.07)} size={76} color={isGreen(v) ? G : V}>{isGreen(v) ? '1' : '2'}</U>
      ))}
      <Say x={960} y={540} w={1500} start={t(0, 0.8)} size={48} weight={800} color={SLATE} align="center">remainder when divided by 3</Say>
      <Card x={210} y={620} w={1500} h={200} start={t(1, 0.15)} color={BLU} />
      <Say x={960} y={640} w={1400} start={t(1, 0.2)} size={56} weight={900} align="center">Repeating remainders turn a divisibility test into a counting problem.</Say>
      <SignOff start={t(2, 0.1)} text="Keep that pencil moving!" />
    </>
  );
};
void tG;
void tP;
void xNine;
void xTen;
void cxNine;

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-rem': Rem,
  'sol1-split': Split,
  'sol1-count': Count,
  'sol2-sign': Sign,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null);

// ============================== thumbnail ==============================
const TB = 120;
const TG = 12;
export const Thumb: React.FC = () => {
  const picked = [512, 32, 8, 2, 1];
  const rows = [[512, 256, 128, 64, 32], [16, 8, 4, 2, 1]];
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Pick', 'Five', <span key="h" style={{ color: RED }}>Weights</span>]}>
      <div style={{ position: 'relative', width: 670, height: 560 }}>
        {rows.map((r, ri) =>
          r.map((v, ci) => {
            const p = picked.includes(v);
            return (
              <div key={v} style={{ position: 'absolute', left: 10 + ci * (TB + TG), top: 120 + ri * 210 }}>
                <Block label={String(v)} w={TB} h={TB} fill="#e6e8ee" border={p ? AMB : '#b9bfcc'} borderW={p ? 9 : 4} lift={p ? 36 : 0} size={50} />
              </div>
            );
          }),
        )}
      </div>
    </ThumbFrame>
  );
};
