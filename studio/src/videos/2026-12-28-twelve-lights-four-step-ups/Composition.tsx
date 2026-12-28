import { useCurrentFrame } from 'remotion';
import { ease, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { ThumbFrame } from '../../lib/Thumb';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Arr, Badge, Bars, Card, Chip, EX, Eq, GRN, L, LAY, Lbl, Markers, PAD, PADEX, PStrip, PUR, PairBox, RED, ROWS, SLUG, Slot, Strip, TICK, Table, Tile, Under, VLAY, pulse, switches, win, type BarSpec } from './parts';
import WORDS from './words.json';

export { SLUG };

const eq = String.raw;
const sw = (s: string) => switches(s);
const INF = 1e9;

// ---------- word timing (words.json): scene-relative frame of a spoken phrase
const words: Record<string, (string | number)[][]> = WORDS;
const WS = (s: Scene, i: number): [string, number][] =>
  (words[`${s.id}:${i}`] ?? []).flatMap(([w, f]) => (typeof w === 'string' && typeof f === 'number' ? w.split('-').map((p): [string, number] => [p, f]) : []));
const wf = (s: Scene, i: number, phrase: string, nth = 0, off = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" (#${nth}) not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const Fade: React.FC<{ a: number; b?: number; children: React.ReactNode }> = ({ a, b, children }) => {
  const f = useCurrentFrame();
  const o = win(f, a, b);
  return o <= 0 ? null : <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};
const Hl: React.FC<{ a: number; children: React.ReactNode }> = ({ a, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, a, 18);
  return <span style={{ backgroundImage: 'linear-gradient(rgba(12,194,129,0.28), rgba(12,194,129,0.28))', backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 4px', fontWeight: 700 }}>{children}</span>;
};
/** Several parts of one equation on a baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: [string, number][]; size?: number; end?: number; lastColor?: string }> = ({ x, y, parts, size = 60, end = INF, lastColor }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : C.ink} />
        </span>
      ))}
    </div>
  );
};
const CH = ['165', '330', '495', '715', '1287'];
const Choice5: React.FC<{ x: number; y: number; start: (i: number) => number; hot?: (i: number) => number }> = ({ x, y, start, hot }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22 }}>
      {CH.map((c, i) => {
        const o = ease(f, start(i), 10);
        const h = hot ? pulse(f, hot(i), 30) : 0;
        return (
          <div key={i} style={{ opacity: o, transform: `translateY(${(1 - o) * 14}px) scale(${1 + 0.12 * h})`, outline: h > 0 ? `6px solid rgba(123,97,255,${h})` : undefined, background: C.card, borderRadius: 18, padding: '10px 26px', fontSize: 52, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}>
            <span style={{ color: C.muted, fontSize: 48, marginRight: 12 }}>{'ABCDE'[i]}</span>{c}
          </div>
        );
      })}
    </div>
  );
};
const row = (s: string, cy: number) => range(12).map((i) => <Tile key={i} cx={LAY.tile(i + 1)} cy={cy} ch={s[i]} />);
const blank = (n: number, cy: number, lay = LAY, o = 1) => range(n).map((i) => <Tile key={i} cx={lay.tile(i + 1)} cy={cy} o={o} />);

// ================================================================== intro
const IY = 300;
export const Intro: SceneComponent = ({ scene }) => {
  const pairs = [1, 4, 8, 11];
  const t = [wf(scene, 1, 'off'), wf(scene, 1, 'on'), wf(scene, 1, 'exactly'), wf(scene, 1, 'times')];
  return (
    <>
      {row(EX, IY)}
      {pairs.map((a, k) => <PairBox key={a} a={a} cy={IY} start={t[k]} />)}
      <Lbl x={960} y={470} w={1600} align="center" size={96} weight={900} start={wf(scene, 1, 'how')}>How many patterns?</Lbl>
      <Chip x={715} y={640} size={72} color={GRN} solid start={wf(scene, 1, 'exactly')}>off → on × 4</Chip>
    </>
  );
};

// ================================================================== question
export const Question: SceneComponent = ({ scene }) => (
  <>
    {blank(12, 230)}
    <Card x={160} y={340} w={1600} start={-20}>
      A row has <Tex tex="12" size={48} /> lights, and each light is on or off. <Hl a={wf(scene, 1, 'step')}>A step up is a place where an off light is immediately followed, on its right, by an on light.</Hl> How many on/off patterns of the row have <Hl a={wf(scene, 2, 'exactly')}>exactly <Tex tex="4" size={48} /> step ups</Hl>?
    </Card>
    <Choice5 x={423} y={600} start={() => -20} hot={(i) => [wf(scene, 3, 'five'), wf(scene, 3, 'thirty'), wf(scene, 3, 'five', 1), wf(scene, 4, 'fifteen'), wf(scene, 4, 'eighty')][i]} />
    <Tile cx={820} cy={744} ch="0" w={100} h={84} bulb={false} o={win(useCurrentFrame(), wf(scene, 1, 'off'), L(scene, 2, 0))} />
    <Lbl x={950} y={708} w={100} align="center" size={72} color={GRN} weight={900} start={wf(scene, 1, 'followed')} end={L(scene, 2, 0)}><span style={{ display: 'flex', justifyContent: 'center' }}><Arr kind="up" size={72} color={GRN} /></span></Lbl>
    <Tile cx={1080} cy={744} ch="1" w={100} h={84} bulb={false} o={win(useCurrentFrame(), wf(scene, 1, 'on', 1), L(scene, 2, 0))} />
  </>
);

// ================================================================== asked
export const Asked: SceneComponent = ({ scene }) => {
  const cy = 330;
  const pairs = [1, 4, 8, 11];
  const t = pairs.map((_, k) => wf(scene, 1, 'here', k));
  return (
    <>
      {row(EX, cy)}
      {pairs.map((a, k) => (
        <div key={a}>
          <PairBox a={a} cy={cy} start={t[k]} />
          <Lbl x={(LAY.tile(a) + LAY.tile(a + 1)) / 2} y={140} w={120} align="center" size={72} color={GRN} weight={900} start={t[k] + 2}>{k + 1}</Lbl>
        </div>
      ))}
      <Under a={3} b={4} cy={450} start={wf(scene, 2, 'on')} color={PUR} />
      <Chip x={380} y={500} color={GRN} solid start={wf(scene, 2, 'neighbors')}>off, on = step up</Chip>
      <Chip x={960} y={500} color={PUR} start={wf(scene, 2, 'on')}>on, off = step down</Chip>
      <Lbl x={960} y={640} w={1700} align="center" size={52} start={-20}>How many patterns of 12 lights have exactly 4 step ups?</Lbl>
      <Choice5 x={423} y={735} start={() => -20} />
    </>
  );
};

export const Try1: SceneComponent = ({ scene }) => (
  <>
    <div style={{ position: 'absolute', left: 120, top: 150, width: 1200, lineHeight: 1.3, fontSize: 52, fontWeight: 800 }}>12 lights in a row, each on or off.<br />Step up: off, then on, side by side.<br />How many patterns have exactly 4 step ups?</div>
    <Countdown scene={scene} seconds={5} x={1610} y={370} tick={TICK} />
    {row(EX, 735)}
    <Choice5 x={120} y={430} start={() => 0} />
  </>
);

// ================================================================== sol1-switch
export const Sol1Switch: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cy = 330;
  const S = sw(EX);
  const a = wf(scene, 3, 'turns'), b = wf(scene, 3, 'down');
  const T = S.map((_, k) => a + ((b - a) * k) / (S.length - 1));
  const sp = [wf(scene, 2, 'step up'), wf(scene, 2, 'step down'), wf(scene, 2, 'step up', 1)];
  const spot: Record<number, number> = { 1: sp[0], 3: sp[1], 4: sp[2] };
  const list: BarSpec[] = S.map((x, k) => ({ g: x.g, kind: x.kind, start: wf(scene, 0, 'bar') + 8 * k, colorAt: x.kind === 'up' ? wf(scene, 1, 'step up') : wf(scene, 1, 'step down'), hot: spot[x.g] === undefined ? T[k] : [spot[x.g], T[k]] }));
  // ball hopping from bar to bar, below the strip
  const n = T.filter((t) => f >= t).length;
  const show = f >= T[0] - 8;
  let bx = LAY.gap(S[0].g), by = 480;
  if (show && n > 0 && n < S.length) {
    const k = n - 1;
    bx = LAY.gap(S[k].g) + (LAY.gap(S[k + 1].g) - LAY.gap(S[k].g)) * ease(f, T[k], T[k + 1] - T[k] - 4);
    by = 480 - 60 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - T[k]) / (T[k + 1] - T[k] - 4))));
  } else if (n >= S.length) bx = LAY.gap(S[S.length - 1].g);
  return (
    <>
      {row(EX, cy)}
      <Bars list={list} cy={cy} />
      <Under a={1} b={5} cy={450} color={C.ink} start={wf(scene, 2, 'left')} end={L(scene, 3, 0)} />
      <Chip x={300} y={570} color={GRN} solid start={wf(scene, 1, 'step up')}><span style={{ display: 'flex', alignItems: 'center', gap: 14 }}><Arr kind="up" size={48} color="#fff" />step up</span></Chip>
      <Chip x={720} y={570} color={PUR} solid start={wf(scene, 1, 'step down')}><span style={{ display: 'flex', alignItems: 'center', gap: 14 }}><Arr kind="down" size={48} color="#fff" />step down</span></Chip>
      {show && <div style={{ opacity: 1 - ease(f, L(scene, 4, 0), 8), position: 'absolute', left: bx - 22, top: by - 22, width: 44, height: 44, borderRadius: '50%', background: '#fff', border: `8px solid ${C.violet}`, boxSizing: 'border-box', boxShadow: '0 6px 14px rgba(0,0,0,0.2)' }} />}
      <Chip x={100} y={690} color={GRN} start={wf(scene, 4, 'four')}>4 step ups</Chip>
      <Chip x={520} y={690} color={PUR} start={wf(scene, 4, 'three')}>3 step downs</Chip>
      <Chip x={1010} y={690} color={C.ink} solid start={wf(scene, 4, 'seven')}>at least 7 switches</Chip>
    </>
  );
};

// ================================================================== sol1-ends
const CX = (k: number) => 960 + (k - 4) * 190;
export const Sol1Ends: SceneComponent = ({ scene }) => {
  const cy = 270;
  const kind = (k: number) => (k % 2 === 1 ? 'up' : 'down') as 'up' | 'down';
  return (
    <>
      <Slot cx={CX(0)} cy={cy} kind="down" showAt={wf(scene, 0, 'ends')} fillAt={wf(scene, 1, 'extra')} emptyAt={L(scene, 2, 0.02)} />
      {range(7).map((i) => <Slot key={i} cx={CX(i + 1)} cy={cy} kind={kind(i + 1)} />)}
      <Slot cx={CX(8)} cy={cy} kind="down" showAt={wf(scene, 0, 'ends')} fillAt={wf(scene, 2, 'extra')} />
      <Lbl x={CX(0) + 40} y={345} w={400} align="center" size={56} color={PUR} start={wf(scene, 1, 'starts')} end={L(scene, 2, 0.02)}>starts on</Lbl>
      <Lbl x={CX(8) - 40} y={345} w={400} align="center" size={56} color={PUR} start={wf(scene, 2, 'ends')}>ends off</Lbl>
      {[EX, CASES[2].s, CASES[1].s].map((s, k) => (
        <Fade key={k} a={k ? L(scene, k, 0.02) : wf(scene, 0, 'ends')} b={k < 2 ? L(scene, k + 1, 0.02) : undefined}>
          <Strip s={s} cy={680} ringFirstLast={PUR} />
          <Bars list={sw(s).map((b) => ({ g: b.g, kind: b.kind, start: 0, hot: k === 1 && b.g === 1 ? wf(scene, 1, 'extra') : k === 2 && b.g === 11 ? wf(scene, 2, 'extra') : undefined }))} cy={680} />
        </Fade>
      ))}
    </>
  );
};

// ================================================================== sol1-gaps
const GY = 310, GM = 450;
export const Sol1Gaps: SceneComponent = ({ scene }) => {
  const S = sw(EX);
  const g0 = wf(scene, 0, 'give');
  const list: BarSpec[] = S.map((b, k) => ({ g: b.g, kind: b.kind, start: wf(scene, 0, 'gaps', 1) + 3 * k }));
  return (
    <>
      <Strip s={EX} cy={GY} reveal={(i) => (i === 0 ? wf(scene, 0, 'first') : g0 + 5 * i)} />
      <Markers n={11} cy={GM} start={(j) => wf(scene, 0, 'eleven') + 4 * j} sw={S} swAt={wf(scene, 0, 'switch')} />
      <Bars list={list} cy={GY} />
      <Table x={70} y={530} start={wf(scene, 1, 'four')} />
    </>
  );
};

// ================================================================== sol1-cases
const CASES = [
  { s: '011010001101', out: [2, 6, 7, 9], ln: 0 },
  { s: '001011010010', out: [1, 5, 9], ln: 3 },
  { s: '101101001011', out: [3, 7, 11], ln: 5 },
  { s: '101011010010', out: [5, 9], ln: 6 },
];
export const Sol1Cases: SceneComponent = ({ scene }) => {
  const swT = [wf(scene, 0, 'seven'), wf(scene, 3, 'eight'), wf(scene, 5, 'eight'), wf(scene, 6, 'nine')];
  const loT = [wf(scene, 0, 'four'), wf(scene, 3, 'three'), wf(scene, 5, 'switches'), wf(scene, 6, 'two')];
  const nT = [wf(scene, 2, 'thirty'), wf(scene, 4, 'sixty five'), wf(scene, 5, 'sixty five'), wf(scene, 7, 'fifty five')];
  const cell = (r: number, c: number) => (c === 1 ? swT[r] : c === 2 ? loT[r] : nT[r]);
  const pulseGaps: Record<number, number[]> = { 1: [11], 2: [1], 3: [1, 11] };
  const pulseT = [0, wf(scene, 3, 'extra'), wf(scene, 5, 'starts'), wf(scene, 6, 'both')];
  return (
    <>
      {CASES.map((cs, k) => {
        const a = L(scene, cs.ln, 0), b = k < 3 ? L(scene, CASES[k + 1].ln, 0) : undefined;
        const S = sw(cs.s);
        return (
          <Fade key={k} a={a} b={b}>
            <Strip s={cs.s} cy={GY} ringFirstLast={PUR} />
            <Bars list={S.map((x, m) => ({ g: x.g, kind: x.kind, start: a + 4 + 4 * m, hot: pulseGaps[k]?.includes(x.g) ? pulseT[k] : undefined }))} cy={GY} />
            <Markers n={11} cy={GM} start={() => a + 2} sw={S} swAt={a + 6} outAt={loT[k]} />
            <Lbl x={1100} y={515} size={52} color={RED} start={loT[k]}>left out: {cs.out.length}</Lbl>
          </Fade>
        );
      })}
      <Table x={70} y={530} start={0} cell={cell} />
      <EqSplit x={1100} y={596} size={62} parts={[[eq`\dfrac{11\cdot10\cdot9\cdot8}{24}`, wf(scene, 1, 'eleven')], [eq`=330`, wf(scene, 2, 'thirty')]]} end={L(scene, 3, 0)} />
      <Lbl x={1100} y={778} size={48} color={C.muted} start={wf(scene, 1, 'twenty')} end={L(scene, 2, 0)}>4 × 3 × 2 × 1 = 24 orders</Lbl>
      <EqSplit x={1100} y={596} size={62} parts={[[eq`\dfrac{11\cdot10\cdot9}{6}`, wf(scene, 4, 'eleven')], [eq`=165`, wf(scene, 4, 'sixty five')]]} end={L(scene, 5, 0)} />
      <Lbl x={1100} y={778} size={48} color={C.muted} start={wf(scene, 4, 'six')} end={L(scene, 5, 0)}>3 × 2 × 1 = 6 orders</Lbl>
      <EqSplit x={1100} y={596} size={62} parts={[[eq`\dfrac{11\cdot10}{2}`, wf(scene, 7, 'eleven')], [eq`=55`, wf(scene, 7, 'fifty five')]]} />
      <Lbl x={1100} y={778} size={48} color={C.muted} start={wf(scene, 7, 'two')}>2 × 1 = 2 orders</Lbl>
    </>
  );
};

// ================================================================== sol1-total
export const Sol1Total: SceneComponent = ({ scene }) => (
  <>
    <Table x={70} y={200} start={0} cell={() => 0} strPulse={wf(scene, 0, 'add')} />
    <EqSplit x={1110} y={250} size={68} parts={[[eq`330`, wf(scene, 0, 'thirty')], [eq`+165`, wf(scene, 0, 'sixty five')], [eq`+165`, wf(scene, 0, 'sixty five', 1)], [eq`+55`, wf(scene, 0, 'fifty five')]]} />
    <Eq x={1110} y={400} size={120} color={C.green} tex={eq`=715`} start={wf(scene, 1, 'fifteen')} />
    <Badge x={1450} y={700} start={lineEnd(scene, 1)} text="D  715" />
  </>
);

// ================================================================== sol2-pad
export const Sol2Pad: SceneComponent = ({ scene }) => (
  <>
    <Fade a={0} b={L(scene, 1, 0)}><Table x={70} y={200} start={0} cell={() => 0} endsPulse={wf(scene, 0, 'ends')} /></Fade>
    <Fade a={L(scene, 1, 0)}>
      <PStrip s={PADEX} cy={330} slide0={wf(scene, 1, 'on')} slide1={wf(scene, 1, 'off')} />
    </Fade>
    <Chip x={60} y={470} size={52} color={C.ink} start={wf(scene, 2, 'front')}>on on</Chip>
    <Lbl x={310} y={484} size={48} color={C.muted} start={wf(scene, 2, 'front', 0, 4)}>not a step up</Lbl>
    <Chip x={60} y={580} size={52} color={C.ink} start={wf(scene, 2, 'front', 0, 14)}>on off</Chip>
    <Lbl x={310} y={594} size={48} color={C.muted} start={wf(scene, 2, 'front', 0, 18)}>not a step up</Lbl>
    <Chip x={1180} y={470} size={52} color={C.ink} start={wf(scene, 2, 'end')}>on off</Chip>
    <Lbl x={1430} y={484} size={48} color={C.muted} start={wf(scene, 2, 'end', 0, 4)}>not a step up</Lbl>
    <Chip x={1180} y={580} size={52} color={C.ink} start={wf(scene, 2, 'end', 0, 14)}>off off</Chip>
    <Lbl x={1430} y={594} size={48} color={C.muted} start={wf(scene, 2, 'end', 0, 18)}>not a step up</Lbl>
    <Chip x={560} y={730} size={64} color={GRN} solid start={wf(scene, 2, 'never')}>new step ups: 0</Chip>
  </>
);

// ================================================================== sol2-nine
const PS = sw(PADEX); // padded gaps: down 1, up 2, down 4, up 5, down 6, up 9, down 11, up 12, down 13
export const Sol2Nine: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const ends = (g: number) => (g === 1 ? wf(scene, 0, 'first') : wf(scene, 0, 'last'));
  let u = 0, d = 0;
  const list: BarSpec[] = PS.map((b, k) => {
    const end = b.g === 1 || b.g === 13;
    const colorAt = end ? ends(b.g) : b.kind === 'up' ? wf(scene, 1, 'four') + 10 * u++ : wf(scene, 1, 'both') + 10 * d++;
    return { g: b.g, kind: b.kind, start: L(scene, 0, 0.02 + 0.01 * k), colorAt };
  });
  const merge = ease(f, wf(scene, 2, 'cases'), 18);
  return (
    <>
      <PStrip s={PADEX} cy={330} />
      <Bars list={list} lay={PAD} cy={330} />
      <Chip x={420} y={570} color={GRN} start={wf(scene, 1, 'four')} end={L(scene, 2, 0)}>4 step ups</Chip>
      <Chip x={850} y={570} color={PUR} start={wf(scene, 1, 'five')} end={L(scene, 2, 0)}>5 step downs</Chip>
      <Eq x={560} y={570} size={72} tex={eq`4+5=9\text{ switches}`} start={wf(scene, 2, 'nine')} />
      {ROWS.map((r, k) => (
        <div key={k} style={{ position: 'absolute', left: 100 + 440 * k, top: 710, opacity: win(f, wf(scene, 2, 'exactly')) * (1 - merge), width: 400, height: 84, boxSizing: 'border-box', borderRadius: 22, background: '#fff', boxShadow: '0 4px 14px rgba(30,40,80,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, whiteSpace: 'nowrap' }}>
          {r.e}: {r.sw}
        </div>
      ))}
    </>
  );
};

// ================================================================== sol2-count
export const Sol2Count: SceneComponent = ({ scene }) => {
  const t2 = wf(scene, 2, 'start');
  return (
    <>
      <PStrip s={PADEX} cy={330} blankAt={t2} reveal={(k) => (k === 0 ? 0 : wf(scene, 2, 'change') + 4 * k)} fadeAt={wf(scene, 2, 'erase')} />
      <Bars list={PS.map((b) => ({ g: b.g, kind: b.kind, start: t2, colorAt: t2 }))} lay={PAD} cy={330} end={L(scene, 3, 0.05)} />
      <Markers n={13} lay={PAD} cy={490} start={(j) => wf(scene, 0, 'thirteen') + 4 * j} sw={PS} swAt={wf(scene, 0, 'switches')} outAt={wf(scene, 0, 'leave')} end={L(scene, 3, 0.05)} />
      <Chip x={100} y={580} size={56} color={C.ink} solid start={wf(scene, 0, 'fourteen')} end={L(scene, 1, 0.05)}>14 lights</Chip>
      <Chip x={470} y={580} size={56} color={GRN} solid start={wf(scene, 0, 'nine')} end={L(scene, 1, 0.05)}>pick 9</Chip>
      <Chip x={750} y={580} size={56} color={RED} solid start={wf(scene, 0, 'leave')} end={L(scene, 1, 0.05)}>leave out 4</Chip>
      <EqSplit x={300} y={590} size={64} parts={[[eq`\dfrac{13\cdot12\cdot11\cdot10}{24}`, wf(scene, 1, 'thirteen')], [eq`=715`, wf(scene, 1, 'fifteen')]]} end={L(scene, 3, 0.05)} />
      <Chip x={381} y={590} size={56} color={C.violet} solid start={wf(scene, 3, 'ends')}>messy ends? → add an extra at each end</Chip>
    </>
  );
};

// ================================================================== traps
const Trap: React.FC<{ slot: number; letter: string; val: string; start: number; park: number }> = ({ slot, letter, val, start, park }) => {
  const f = useCurrentFrame();
  const p = ease(f, park, 18);
  const x = 100 + (90 + slot * 455 - 100) * p, y = 140 + (715 - 140) * p;
  const o = win(f, start);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 380, height: 110, boxSizing: 'border-box', borderRadius: 26, background: '#fff', border: `6px solid ${RED}`, opacity: o, display: 'flex', alignItems: 'center', gap: 20, padding: '0 24px', fontSize: 66, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 6px 20px rgba(239,67,67,0.18)' }}>
      <span style={{ color: C.muted, fontSize: 52 }}>{letter}</span>{val}<span style={{ marginLeft: 'auto', color: RED }}>✗</span>
    </div>
  );
};
export const Traps: SceneComponent = ({ scene }) => {
  const E8 = PS.filter((b) => b.g !== 13); // eight switches: four up, four down
  const kinds = (k: number) => (k % 2 === 0 ? 'down' : 'up') as 'up' | 'down';
  const t5 = wf(scene, 5, 'eight');
  return (
    <>
      <Trap slot={0} letter="A" val="165" start={wf(scene, 0, 'one')} park={L(scene, 1, 0)} />
      <Trap slot={1} letter="B" val="330" start={wf(scene, 1, 'three')} park={L(scene, 2, 0)} />
      <Trap slot={2} letter="C" val="495" start={wf(scene, 2, 'four')} park={L(scene, 4, 0)} />
      <Trap slot={3} letter="E" val="1287" start={wf(scene, 4, 'one')} park={L(scene, 5, 0)} />
      <Fade a={0} b={L(scene, 4, 0)}>
        <Table x={840} y={150} start={0} cell={() => 0} lit={[[1, wf(scene, 0, 'rows'), L(scene, 1, 0)], [0, wf(scene, 1, 'rows'), L(scene, 2, 0)], [0, wf(scene, 2, 'all'), L(scene, 3, 0)], [1, wf(scene, 2, 'all'), L(scene, 3, 0)], [2, wf(scene, 3, 'rows')], [3, wf(scene, 3, 'rows')]]} />
      </Fade>
      <Eq x={300} y={530} size={72} tex={eq`330+165=495`} start={wf(scene, 2, 'rows')} end={L(scene, 3, 0)} />
      <EqSplit x={300} y={530} size={72} parts={[[eq`495`, wf(scene, 3, 'rows')], [eq`+165`, wf(scene, 3, 'sixty five')], [eq`+55`, wf(scene, 3, 'fifty five')]]} end={L(scene, 4, 0)} />
      {/* E: eight of thirteen */}
      <Eq x={580} y={130} size={72} tex={eq`\dbinom{13}{8}=1287`} start={wf(scene, 4, 'thirteen')} end={L(scene, 5, 0)} />
      <Markers n={13} lay={PAD} cy={440} start={(j) => wf(scene, 4, 'picking') + 3 * j} sw={E8} swAt={wf(scene, 4, 'eight')} end={L(scene, 5, 0)} />
      <Chip x={760} y={540} size={60} color={C.ink} solid start={wf(scene, 4, 'thirteen')} end={L(scene, 5, 0)}>8 of 13 gaps</Chip>
      {/* chain of eight, the ninth step down missing, then filled */}
      {range(8).map((k) => <Slot key={k} cx={960 + (k - 4) * 190} cy={400} kind={kinds(k)} showAt={t5} />)}
      <Slot cx={960 + 4 * 190} cy={400} kind="down" showAt={wf(scene, 5, 'down')} dash={RED} fillAt={wf(scene, 5, 'nine')} />
      <Chip x={790} y={520} size={80} color={GRN} solid start={wf(scene, 5, 'nine')}>9, not 8</Chip>
    </>
  );
};

// ================================================================== variant
export const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const o = win(f, wf(scene, 0, 'eight'));
  const m = win(f, wf(scene, 1, 'step'));
  return (
    <>
      {blank(8, 200, VLAY, o)}
      <Card x={100} y={360} w={1150} start={L(scene, 1, 0.1)}>
        <span style={{ fontSize: 56 }}>8 lights. Exactly 3 <span style={{ color: PUR, fontWeight: 900 }}>step downs</span>.<br />How many patterns?</span>
      </Card>
      <Tile cx={560} cy={700} ch="1" w={100} h={84} bulb={false} o={m} />
      <Lbl x={680} y={660} w={100} align="center" size={72} color={PUR} weight={900} start={wf(scene, 1, 'step')}><span style={{ display: 'flex', justifyContent: 'center' }}><Arr kind="down" size={72} color={PUR} /></span></Lbl>
      <Tile cx={800} cy={700} ch="0" w={100} h={84} bulb={false} o={m} />
    </>
  );
};

export const Try2: SceneComponent = ({ scene }) => (
  <>
    {blank(8, 200, VLAY)}
    <Card x={100} y={360} w={1150} start={0}>
      <span style={{ fontSize: 56 }}>8 lights. Exactly 3 <span style={{ color: PUR, fontWeight: 900 }}>step downs</span>.<br />How many patterns?</span>
    </Card>
    <Tile cx={560} cy={700} ch="1" w={100} h={84} bulb={false} />
    <Lbl x={680} y={660} w={100} align="center" size={72} color={PUR} weight={900} start={0}><span style={{ display: 'flex', justifyContent: 'center' }}><Arr kind="down" size={72} color={PUR} /></span></Lbl>
    <Tile cx={800} cy={700} ch="0" w={100} h={84} bulb={false} />
    <Countdown scene={scene} seconds={5} x={1580} y={560} tick={TICK} />
  </>
);

// ================================================================== variant-answer
const VS = '01011010', VP = `0${VS}1`;
export const VariantAnswer: SceneComponent = ({ scene }) => {
  const S = sw(VP); // padded gaps: up 2, down 3, up 4, down 6, up 7, down 8, up 9
  const ca = (g: number, k: number) => (g === 2 ? wf(scene, 1, 'first') : g === 9 ? wf(scene, 1, 'last') : S[k].kind === 'down' ? wf(scene, 2, 'three') + 8 * k : wf(scene, 2, 'four') + 8 * k);
  const list: BarSpec[] = S.map((b, k) => ({ g: b.g, kind: b.kind, start: L(scene, 1, 0.02 + 0.02 * k), colorAt: ca(b.g, k) }));
  return (
    <>
      <PStrip s={VP} cy={330} lay={VLAY} x0={438} x1={1482} slide0={wf(scene, 0, 'off')} slide1={wf(scene, 0, 'on')} />
      <Lbl x={960} y={520} w={900} align="center" size={56} color={RED} start={wf(scene, 0, 'end')} end={L(scene, 1, 0)}>new step downs: 0</Lbl>
      <Bars list={list} lay={VLAY} cy={330} />
      <Eq x={420} y={560} size={72} tex={eq`3+4=7\text{ switches}`} start={wf(scene, 2, 'seven')} end={L(scene, 3, 0)} />
      <Markers n={9} lay={VLAY} cy={490} start={(j) => wf(scene, 3, 'nine') + 4 * j} sw={S} swAt={wf(scene, 3, 'picking')} outAt={wf(scene, 3, 'leaving')} end={L(scene, 4, 0)} />
      <Chip x={100} y={580} size={56} color={C.ink} solid start={wf(scene, 3, 'ten')} end={L(scene, 4, 0)}>10 lights</Chip>
      <Chip x={500} y={580} size={56} color={C.ink} solid start={wf(scene, 3, 'picking')} end={L(scene, 4, 0)}>pick 7 = leave out 2</Chip>
      <EqSplit x={420} y={600} size={72} parts={[[eq`\dfrac{9\cdot8}{2}`, wf(scene, 4, 'nine')], [eq`=36`, wf(scene, 4, 'thirty')]]} />
      <Badge x={1450} y={700} start={lineEnd(scene, 4)} text="36" />
    </>
  );
};

// ================================================================== recap
export const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = sw(EX);
  const merge = ease(f, wf(scene, 1, 'become'), 18);
  return (
    <>
      <Fade a={0} b={L(scene, 1, 0)}>
        <Strip s={EX} cy={GY} />
        <PairBox a={1} n={1} cy={GY} start={wf(scene, 0, 'first')} color={PUR} />
        <Markers n={11} cy={GM} start={() => wf(scene, 0, 'gaps')} sw={S} swAt={wf(scene, 0, 'switches')} />
        <Chip x={320} y={560} size={60} color={C.violet} solid start={wf(scene, 0, 'plus')}>first light + gaps where it switches</Chip>
      </Fade>
      {ROWS.map((r, k) => (
        <div key={k} style={{ position: 'absolute', left: 240 + 340 * k + (810 - 240 - 340 * k) * merge, top: 480, width: 320, height: 100, boxSizing: 'border-box', borderRadius: 24, background: '#fff', boxShadow: '0 4px 14px rgba(30,40,80,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, whiteSpace: 'nowrap', opacity: win(f, L(scene, 1, 0.05), L(scene, 2, 0)) * (k === 3 ? 1 : 1 - merge) }}>
          {k === 3 && merge > 0.6 ? 'one case' : r.e}
        </div>
      ))}
      <Fade a={wf(scene, 1, 'become', 0, 22)} b={L(scene, 2, 0)}>
        <Tile cx={640} cy={530} ch="1" dashed />
        <Tile cx={1280} cy={530} ch="0" dashed />
      </Fade>
      <Fade a={L(scene, 2, 0)}>
        {row(EX, IY)}
        <Lbl x={960} y={500} w={1200} align="center" size={110} color={GRN} weight={900} start={wf(scene, 2, 'fifteen')}>715 patterns</Lbl>
      </Fade>
      <SignOff start={L(scene, 2, 0.6)} text="See you at the next one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro, question: Question, asked: Asked, try1: Try1, 'sol1-switch': Sol1Switch, 'sol1-ends': Sol1Ends, 'sol1-gaps': Sol1Gaps, 'sol1-cases': Sol1Cases,
  'sol1-total': Sol1Total, 'sol2-pad': Sol2Pad, 'sol2-nine': Sol2Nine, 'sol2-count': Sol2Count, traps: Traps, variant: Variant, try2: Try2, 'variant-answer': VariantAnswer, recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

/** Thumb: the example row in two lines of six (the break falls between two off lights), a "?" badge. No bars, no answer. */
export const Thumb: React.FC = () => {
  const rows = ['011010', '001101'];
  const W = 88, G = 10, H = 132, X0 = 12, Y0 = [90, 270];
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a" style={{ whiteSpace: 'nowrap' }}>Off, Then</span>, <span key="b" style={{ color: '#ef4343', whiteSpace: 'nowrap' }}>On</span>]}>
      <div style={{ position: 'relative', width: 600, height: 600 }}>
        {rows.map((r, ri) => [...r].map((ch, i) => <Tile key={`${ri}${i}`} cx={X0 + W / 2 + i * (W + G)} cy={Y0[ri] + H / 2} ch={ch} w={W} h={H} />))}
        <div style={{ position: 'absolute', left: 440, top: 450, width: 130, height: 130, borderRadius: '50%', background: C.violet, color: '#fff', fontSize: 96, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>?</div>
      </div>
    </ThumbFrame>
  );
};
