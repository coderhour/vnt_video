import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Choices, Mark, Pill, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-28-one-color-runs-out-three-five';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const RED = '#ef4343'; // trap red (never a marble)
const PUR = C.violet;
const GOLD = '#f5b301';
const BLU = '#2f6fe4';
const MC: Record<string, { fill: string; rim: string }> = {
  R: { fill: '#c0263a', rim: '#7f1526' },
  B: { fill: BLU, rim: '#1b4aa8' },
};
const NAME: Record<string, string> = { R: 'red', B: 'blue' };

// ---------- word timing (words.json) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
/** Scene-relative frame of a spoken phrase in line i. Throws when it is not there. */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const tk = toks(phrase);
  let seen = 0;
  for (let k = 0; k + tk.length <= ws.length; k++) {
    if (tk.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frames of a run of spoken words in order. */
const sq = (s: Scene, i: number, words: string) => {
  const ws = WS(s, i);
  let cur = 0;
  return words.split(' ').map((w) => {
    let k = cur;
    while (k < ws.length && ws[k][0] !== w) k++;
    if (k >= ws.length) throw new Error(`word "${w}" not found in line ${i} of ${s.id}`);
    cur = k + 1;
    return s.lines[i].from + ws[k][1];
  });
};
/** Frame just after the last spoken word of line i. */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- pieces ----------
const Mb: React.FC<{ cx: number; cy: number; r: number; k: string; o?: number; s?: number }> = ({ cx, cy, r, k, o = 1, s = 1 }) => (
  <g opacity={o} transform={`translate(${cx} ${cy}) scale(${s})`}>
    <circle r={r} fill={MC[k].fill} stroke={MC[k].rim} strokeWidth={Math.max(3, r * 0.08)} />
    <ellipse cx={-r * 0.34} cy={-r * 0.4} rx={r * 0.3} ry={r * 0.17} fill="#fff" opacity={0.55} transform={`rotate(-35 ${-r * 0.34} ${-r * 0.4})`} />
  </g>
);

const Ring: React.FC<{ cx: number; cy: number; r: number; color?: string; o?: number; w?: number }> = ({ cx, cy, r, color = GOLD, o = 1, w = 8 }) => (
  <circle cx={cx} cy={cy} r={r} fill="none" stroke={color} strokeWidth={w} opacity={o} />
);

const Bag: React.FC<{ cx: number; cy: number; s?: number; o?: number }> = ({ cx, cy, s = 1, o = 1 }) => (
  <g opacity={o} transform={`translate(${cx} ${cy}) scale(${s})`}>
    <path d="M -70 -110 C -70 -70 -170 -40 -170 60 C -170 150 -120 180 0 180 C 120 180 170 150 170 60 C 170 -40 70 -70 70 -110 Z" fill="rgba(123,97,255,0.15)" stroke={PUR} strokeWidth={8} strokeLinejoin="round" />
    <ellipse cx={0} cy={-110} rx={70} ry={16} fill="rgba(123,97,255,0.30)" stroke={PUR} strokeWidth={8} />
    <path d="M -74 -92 Q 0 -66 74 -92" fill="none" stroke={PUR} strokeWidth={10} strokeLinecap="round" />
  </g>
);

// marble spots inside the bag (offsets from the bag centre, bag scale 1): 8 marbles, or 7 for the variant
const BP8: [number, number][] = [[-50, -35], [50, -35], [-100, 30], [0, 30], [100, 30], [-90, 102], [0, 102], [90, 102]];
const BP7: [number, number][] = [[-50, -35], [50, -35], [-100, 30], [0, 30], [100, 30], [-45, 102], [45, 102]];
const K8 = 'RBBRBBRB'; // 3 red, 5 blue
const K7 = 'RBBRBBB'; // 2 red, 5 blue
const bagAt = (cx: number, cy: number, s: number, i: number, n = 8): [number, number] => {
  const p = (n === 8 ? BP8 : BP7)[i];
  return [cx + p[0] * s, cy + p[1] * s];
};

const BagWith: React.FC<{ cx: number; cy: number; s?: number; n?: number; mo?: (i: number) => number; mr?: number; bagO?: number }> = ({
  cx, cy, s = 1, n = 8, mo = () => 1, mr = 30, bagO = 1,
}) => {
  const ks = n === 8 ? K8 : K7;
  return (
    <>
      <Bag cx={cx} cy={cy} s={s} o={bagO} />
      {range(n).map((i) => {
        const [x, y] = bagAt(cx, cy, s, i, n);
        return <Mb key={i} cx={x} cy={y} r={mr * s} k={ks[i]} o={mo(i)} />;
      })}
    </>
  );
};

const Tx: React.FC<{ x: number; y: number; tex: string; size?: number; color?: string; style?: React.CSSProperties }> = ({ x, y, tex, size = 56, color, style }) => (
  <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...style }}>
    <Tex tex={tex} size={size} color={color} />
  </div>
);
const TxC: React.FC<{ x: number; y: number; tex: string; size?: number; color?: string; o?: number }> = ({ x, y, tex, size = 56, color, o = 1 }) => (
  <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o, transform: 'translateX(-50%)' }}>
    <Tex tex={tex} size={size} color={color} />
  </div>
);

const Card: React.FC<{ x: number; y: number; w: number; h: number; o?: number; border?: string; children?: React.ReactNode }> = ({ x, y, w, h, o = 1, border, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, background: C.card, borderRadius: 28, boxShadow: '0 8px 30px rgba(30,40,80,0.08)', opacity: o, border: border ? `6px solid ${border}` : undefined, boxSizing: 'border-box' }}>{children}</div>
);

const fu = (f: number, start: number): React.CSSProperties => fadeUp(f, start);

const XGlyph: React.FC<{ x: number; y: number; o: number }> = ({ x, y, o }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: 64, height: 64, borderRadius: '50%', background: RED, color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: o }}>✗</div>
);

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Bulb: React.FC<{ cx: number; cy: number; on: number; o?: number }> = ({ cx, cy, on, o = 1 }) => (
  <g opacity={o}>
    {on > 0 && <circle cx={cx} cy={cy} r={58 * on} fill="#ffe27a" opacity={0.35 * on} />}
    <rect x={cx - 14} y={cy + 24} width={28} height={20} rx={5} fill="#9aa3ad" />
    <circle cx={cx} cy={cy} r={30} fill={on > 0.5 ? '#ffd84a' : '#eceef4'} stroke={on > 0.5 ? '#d9a400' : '#b8bdca'} strokeWidth={5} />
  </g>
);

const Brk: React.FC<{ x1: number; x2: number; y: number; color: string; o: number; up?: boolean }> = ({ x1, x2, y, color, o, up }) => (
  <path d={up ? `M ${x1} ${y} v -16 H ${x2} v 16` : `M ${x1} ${y} v 16 H ${x2} v -16`} stroke={color} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={o} />
);

const Parts: React.FC<{ x: number; y: number; size?: number; parts: [string, number, string?][] }> = ({ x, y, size = 64, parts }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', whiteSpace: 'nowrap' }}>
      {parts.map(([tex, st, col], i) => (
        <div key={i} style={fadeUp(f, st)}><Tex tex={tex.startsWith('=') ? `{}${tex}` : tex} size={size} color={col} /></div>
      ))}
    </div>
  );
};

const RX = (k: number) => 540 + 120 * k;
const ROW1 = 'RBRBRBBB'; // stops after 5: last red at 5, 3 blues left
const ROW2 = 'BBRBBRBR'; // stops after 7: last blue at 7, 1 red left

const PosNums: React.FC<{ y: number; o?: number }> = ({ y, o = 1 }) => (
  <g opacity={o}>
    {range(8).map((i) => (
      <text key={i} x={RX(i)} y={y} textAnchor="middle" fontFamily="Nunito, sans-serif" fontWeight={800} fontSize={48} fill={C.muted}>{i + 1}</text>
    ))}
  </g>
);

const Mini: React.FC<{ cx: number; y: number; ks: string; pitch?: number; r?: number; o?: number; ring?: number; box?: number }> = ({ cx, y, ks, pitch = 80, r = 30, o = 1, ring, box }) => {
  const x0 = cx - ((ks.length - 1) * pitch) / 2;
  return (
    <g opacity={o}>
      {box !== undefined && <rect x={x0 + box * pitch - r - 10} y={y - r - 10} width={2 * r + 20} height={2 * r + 20} rx={20} fill="rgba(123,97,255,0.14)" stroke={PUR} strokeWidth={5} />}
      {ks.split('').map((k, i) => <Mb key={i} cx={x0 + i * pitch} cy={y} r={r} k={k} />)}
      {ring !== undefined && <Ring cx={x0 + ring * pitch} cy={y} r={r + 9} w={7} />}
    </g>
  );
};

const ResultChips: React.FC<{ chips: { k: string; t: string; at: number }[] }> = ({ chips }) => {
  const f = useCurrentFrame();
  return (
    <>
      {chips.map((c, i) => (
        <div key={i} style={{ position: 'absolute', right: 60, top: 122 + i * 88, display: 'flex', alignItems: 'center', gap: 14, background: C.card, borderRadius: 999, padding: '8px 28px 8px 16px', fontSize: 48, fontWeight: 900, boxShadow: '0 4px 16px rgba(30,40,80,0.10)', opacity: ease(f, c.at, 10), whiteSpace: 'nowrap' }}>
          <svg width={44} height={44}><Mb cx={22} cy={22} r={19} k={c.k} /></svg>
          {NAME[c.k]}s left: {c.t}
        </div>
      ))}
    </>
  );
};

// ---------- choices + question card ----------
const CH = [T`\dfrac{86}{15}`, T`\vphantom{\dfrac{25}4}6`, T`\dfrac{25}4`, T`\dfrac{27}4`, T`\dfrac{15}2`];
const choiceItems = CH.map((c, i) => <Tex key={i} tex={c} size={56} />);

const QCard = (f: number, start: number, act: (i: number) => string, markOn: number) => (
  <>
    <Card x={560} y={115} w={1300} h={520} o={ease(f, start, 12)} />
    <div style={{ position: 'absolute', left: 580, top: 128, width: 1260, fontSize: 48, fontWeight: 700, lineHeight: 1.28, ...fadeUp(f, start) }}>
      <div style={{ padding: '6px 20px', borderRadius: 16, background: act(1) }}>A bag holds <b style={{ color: MC.R.fill }}>3 red</b> and <b style={{ color: BLU }}>5 blue</b> marbles.</div>
      <div style={{ padding: '6px 20px', borderRadius: 16, background: act(2), marginTop: 6 }}>Marbles are drawn one at a time, at random, without replacement,</div>
      <div style={{ padding: '6px 20px', borderRadius: 16, background: act(3), marginTop: 6 }}>and the drawing stops as soon as all the marbles of one color have been drawn.</div>
      <div style={{ padding: '6px 20px', borderRadius: 16, background: act(4), marginTop: 6 }}>
        What is the <Mark on={markOn}>expected number of marbles drawn</Mark>?
      </div>
    </div>
  </>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = at(scene, 1, 0);
  const lifts = [0, 1, 3]; // R, B, R
  const lt = [at(scene, 0, 0.45), at(scene, 0, 0.62), at(scene, 0, 0.8)];
  const out = 1 - ease(f, l1 - 2, 8);
  return (
    <>
      <Stage>
        <BagWith cx={300} cy={410} s={1} bagO={ease(f, 0, 6)} mo={(i) => (lifts.includes(i) && f >= lt[lifts.indexOf(i)] ? ease(f, l1, 8) : ease(f, 0, 6))} />
        {lifts.map((bi, k) => {
          const p = ease(f, lt[k], 14);
          const [x0, y0] = bagAt(300, 410, 1, bi);
          const x = x0 + (700 + k * 170 - x0) * p;
          const y = y0 + (300 - y0) * p - Math.sin(p * Math.PI) * 60;
          return p > 0 ? <Mb key={k} cx={x} cy={y} r={34} k={K8[bi]} o={out} s={0.9 + 0.1 * p} /> : null;
        })}
      </Stage>
      <div style={{ position: 'absolute', left: 300, top: 122, transform: `translateX(-50%) scale(${pop(f, l1)})`, fontSize: 160, lineHeight: 1, fontWeight: 900, color: PUR }}>?</div>
      {QCard(f, l1, () => 'transparent', 1e9)}
      <Choices x={70} y={672} start={() => l1 + 10} items={choiceItems} />
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const act = (i: number) => (f >= at(scene, i, 0) && f < at(scene, i + 1, 0) ? C.violetSoft : 'transparent');
  const lift = wf(scene, 2, 'one at a time');
  const lp = ease(f, lift, 14);
  const [lx, ly] = bagAt(300, 410, 1, 1);
  const notBack = ease(f, wf(scene, 2, 'without putting'), 10) * fadeTo(f, at(scene, 3, 0), 0, 8);
  const stopOn = ease(f, wf(scene, 3, 'all the marbles'), 10);
  return (
    <>
      <Stage>
        <BagWith cx={300} cy={410} s={1} mo={(i) => (i === 1 && f >= lift ? 0 : 1)} />
        {lp > 0 && <Mb cx={lx + (300 - lx) * lp} cy={ly + (245 - ly) * lp} r={34} k="B" />}
        {[0, 3, 6].map((i) => {
          const [x, y] = bagAt(300, 410, 1, i);
          return <Ring key={i} cx={x} cy={y} r={35} color={PUR} w={8} o={stopOn} />;
        })}
      </Stage>
      <Text x={210} y={596} w={200} size={48} weight={900} color={MC.R.fill} align="center" style={{ opacity: ease(f, wf(scene, 1, 'three'), 10), whiteSpace: 'nowrap' }}>3 red</Text>
      <Text x={400} y={596} w={200} size={48} weight={900} color={BLU} align="center" style={{ opacity: ease(f, wf(scene, 1, 'five'), 10), whiteSpace: 'nowrap' }}>5 blue</Text>
      <Pill x={70} y={125} color={PUR} style={{ fontSize: 48, padding: '4px 26px', whiteSpace: 'nowrap', opacity: notBack }}>not put back</Pill>
      <Pill x={70} y={125} color={PUR} style={{ fontSize: 48, padding: '4px 26px', whiteSpace: 'nowrap', opacity: stopOn }}>all drawn → stop</Pill>
      {QCard(f, -100, act, wf(scene, 4, 'expected number'))}
      <Choices x={70} y={672} start={() => -100} items={choiceItems} />
    </>
  );
};

// ---------- asked ----------
const QStrip: React.FC<{ f: number; text: string; choices: boolean }> = ({ f, text, choices }) => (
  <>
    <Text x={70} y={115} w={1780} size={48} weight={700} style={fu(f, 0)}>{text}</Text>
    {choices && <Choices x={70} y={255} start={() => 0} items={choiceItems} />}
  </>
);

const BAG1 = [0, 1, 3, 2, 6, 4, 5, 7]; // bag spot of each ROW1 marble

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const dim = ease(f, wf(scene, 2, 'stops'), 12);
  const stopO = ease(f, wf(scene, 2, 'stops'), 12);
  const usedUp = ease(f, wf(scene, 2, 'first color'), 10);
  const boxO = ease(f, wf(scene, 2, 'marbles drawn'), 12);
  const Y = 620;
  const outAt = (i: number) => at(scene, 1, 0.1 + i * 0.09);
  return (
    <>
      <QStrip f={f} choices text="A bag holds 3 red and 5 blue marbles. They are drawn at random, without replacement, until one color is all drawn. Expected number drawn?" />
      <Text x={540} y={570} w={1100} size={56} weight={900} color={PUR} style={{ opacity: ease(f, 6, 12) * fadeTo(f, at(scene, 1, 0.1), 0, 10), whiteSpace: 'nowrap' }}>expected = the average over many games</Text>
      <Stage>
        <BagWith cx={230} cy={Y} s={0.8} mo={(b) => (f >= outAt(BAG1.indexOf(b)) ? 0 : 1)} />
        <PosNums y={Y - 66} o={ease(f, at(scene, 1, 0.15), 12)} />
        {range(8).map((i) => {
          const p = ease(f, outAt(i), 12);
          const x = 230 + (RX(i) - 230) * p;
          const o = p > 0 ? 1 - 0.65 * (i >= 5 ? dim : 0) : 0;
          return <Mb key={i} cx={x} cy={Y} r={34} k={ROW1[i]} o={o} />;
        })}
        <line x1={1080} y1={Y - 125} x2={1080} y2={Y + 75} stroke={PUR} strokeWidth={10} strokeLinecap="round" opacity={stopO} />
        <Brk x1={RX(0) - 42} x2={RX(4) + 42} y={Y + 58} color={PUR} o={boxO} />
        <Ring cx={RX(4)} cy={Y} r={46} color={RED} w={7} o={usedUp} />
      </Stage>
      <Pill x={560} y={440} color={RED} style={{ opacity: usedUp, fontSize: 48, padding: '2px 26px', whiteSpace: 'nowrap' }}>reds used up!</Pill>
      <Text x={1080} y={425} w={300} size={64} weight={900} color={PUR} align="center" style={{ opacity: stopO }}>STOP</Text>
      <Text x={RX(0) - 42} y={Y + 85} w={620} size={56} weight={900} color={PUR} style={{ opacity: boxO, whiteSpace: 'nowrap' }}>drawn: 5</Text>
      <Text x={1000} y={Y + 110} w={880} size={48} weight={800} color={C.muted} style={{ opacity: ease(f, at(scene, 2, 0.8), 12), whiteSpace: 'nowrap' }}>just one possible game</Text>
    </>
  );
};

// ---------- pauses ----------
const makePause = (prompt: string[], withChoices: boolean, n: number): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <BagWith cx={250} cy={340} s={0.9} n={n} />
      </Stage>
      {prompt.map((p, i) => (
        <Text key={i} x={480} y={125 + i * 150} w={830} size={48} weight={700} style={fu(f, 6 + i * 4)}>{p}</Text>
      ))}
      {withChoices && <Choices x={70} y={660} start={() => 8} items={choiceItems} />}
      <Countdown scene={scene} seconds={5} x={1560} y={430} tick={TICK} />
    </>
  );
};

const Try1 = makePause(['3 red and 5 blue marbles, drawn one at a time, no putting back.', 'We stop when one color is all drawn.', 'Expected number of marbles drawn?'], true, 8);
const Try2 = makePause(['2 red and 5 blue marbles. Same rule.', 'Expected number of marbles drawn?'], false, 7);

// ---------- sol1-plan ----------
const Sol1Plan: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const Y = 455;
  const bulbsAt = wf(scene, 2, 'light bulbs');
  const onAt = wf(scene, 2, 'is on');
  const toLeft = wf(scene, 0, 'left');
  const mv = ease(f, toLeft, 12);
  const on = (i: number) => (i >= 5 ? ease(f, onAt + (i - 5) * 6, 10) : 0);
  return (
    <>
      <Stage>
        <PosNums y={Y - 66} o={ease(f, 10, 12)} />
        {range(8).map((i) => (
          <g key={i}>
            <Mb cx={RX(i)} cy={Y} r={34} k={ROW1[i]} s={ease(f, 4 + i * 4, 8)} />
            <Bulb cx={RX(i)} cy={255} on={on(i)} o={ease(f, bulbsAt + i * 3, 10)} />
          </g>
        ))}
        <line x1={1080} y1={Y - 80} x2={1080} y2={Y + 60} stroke={PUR} strokeWidth={8} strokeDasharray="12 10" strokeLinecap="round" opacity={ease(f, 20, 12)} />
        <Brk x1={RX(0) - 42} x2={RX(4) + 42} y={Y + 52} color={PUR} o={ease(f, 14, 12) * (1 - mv)} />
        <Brk x1={RX(5) - 42} x2={RX(7) + 42} y={Y + 52} color={PUR} o={mv} />
      </Stage>
      <Text x={RX(0) - 42} y={Y + 78} w={500} size={56} weight={900} color={PUR} style={{ opacity: ease(f, 14, 12) * (1 - mv), whiteSpace: 'nowrap' }}>drawn: 5</Text>
      <Text x={RX(5) - 42} y={Y + 78} w={500} size={56} weight={900} color={PUR} style={{ opacity: mv, whiteSpace: 'nowrap' }}>left: 3</Text>
      <Tx x={330} y={615} tex={T`\text{drawn}+\text{left}=8`} size={64} style={fu(f, wf(scene, 1, 'drawn plus left'))} />
      <Tx x={1150} y={615} tex={T`5+3=8`} size={64} color={C.muted} style={fu(f, wf(scene, 1, 'eight'))} />
      <Tx x={330} y={715} tex={T`\text{average left}=\text{the 8 chances, added up}`} size={64} style={fu(f, wf(scene, 3, 'average number'))} />
    </>
  );
};

// ---------- sol1-blue / sol1-red ----------
const MainRow: React.FC<{ ks: string; y: number; o: (i: number) => number }> = ({ ks, y, o }) => (
  <>
    {ks.split('').map((k, i) => <Mb key={i} cx={RX(i)} cy={y} r={34} k={k} o={o(i)} />)}
  </>
);

const Sol1Blue: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const Y = 290;
  const e = (fr: number, d = 10) => ease(f, fr, d);
  const l1 = wf(scene, 1, 'all three reds');
  const l2 = at(scene, 2, 0);
  const fadeOther = e(l1);
  const case2 = e(wf(scene, 2, 'each of the four'));
  const quarter = wf(scene, 3, 'one over four');
  const tick = e(quarter);
  const fiveBlues = wf(scene, 4, 'five blues');
  const fiveOver = wf(scene, 4, 'five over four');
  const showRowText = (1 - e(l2 - 2)) * e(l1);
  return (
    <>
      <Stage>
        <MainRow ks={ROW1} y={Y} o={(i) => ((i === 1 || i === 3 || i === 5 || i === 6) ? 1 - 0.8 * fadeOther : 1) * (1 - 0.55 * e(l2))} />
        <Ring cx={RX(7)} cy={Y} r={46} color={GOLD} w={9} o={e(4)} />
        <Brk x1={RX(0) - 42} x2={RX(4) + 42} y={Y + 52} color={PUR} o={showRowText} />
        {['BRRR', 'RBRR', 'RRBR', 'RRRB'].map((ks, j) => (
          <Mini key={j} cx={330 + 400 * j} y={565} ks={ks} ring={ks.indexOf('B')} box={3} o={e(l2 + 8 + j * 10)} />
        ))}
        {tick > 0 && (
          <g opacity={tick}>
            <circle cx={1530} cy={487} r={26} fill={C.green} />
            <path d="M 1518 488 L 1526 496 L 1542 477" stroke="#fff" strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        )}
      </Stage>
      <Text x={RX(0) - 42} y={Y + 85} w={620} size={48} weight={800} color={C.muted} style={{ opacity: e(0) * (1 - e(l1 - 2)), whiteSpace: 'nowrap' }}>this blue: left or not?</Text>
      <Text x={RX(0) - 42} y={Y + 85} w={620} size={48} weight={900} color={PUR} style={{ opacity: showRowText, whiteSpace: 'nowrap' }}>all 3 reds before it</Text>
      <Text x={960} y={420} w={1200} size={48} weight={900} color={PUR} align="center" style={{ opacity: case2, whiteSpace: 'nowrap' }}>the last one: each equally likely</Text>
      <TxC x={1530} y={650} tex={T`\dfrac14`} size={64} o={tick} />
      <Parts x={300} y={650} parts={[[T`5\times\dfrac14`, fiveBlues], [T`=\dfrac54`, fiveOver]]} />
      <ResultChips chips={[{ k: 'B', t: '5/4', at: fiveOver + 12 }]} />
    </>
  );
};

const Sol1Red: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const Y = 290;
  const e = (fr: number, d = 10) => ease(f, fr, d);
  const ks = 'BBRBRBBR';
  const l0 = wf(scene, 0, 'all five blues');
  const l1 = at(scene, 1, 0);
  const sixAt = wf(scene, 1, 'one over six');
  const half = wf(scene, 2, 'one over two');
  return (
    <>
      <Stage>
        <MainRow ks={ks} y={Y} o={(i) => ((i === 2 || i === 4) ? 1 - 0.8 * e(l0) : 1) * (1 - 0.55 * e(l1))} />
        <Ring cx={RX(7)} cy={Y} r={46} color={GOLD} w={9} o={e(4)} />
        <Brk x1={RX(0) - 42} x2={RX(6) + 42} y={Y + 52} color={PUR} o={e(l0) * (1 - e(l1 - 2))} />
        <Mini cx={520} y={550} ks="BBBBBR" ring={5} box={5} o={e(l1 + 20)} />
      </Stage>
      <Text x={RX(0) - 42} y={Y + 85} w={760} size={48} weight={900} color={PUR} style={{ opacity: e(l0) * (1 - e(l1 - 2)), whiteSpace: 'nowrap' }}>all 5 blues before it</Text>
      <Text x={280} y={425} w={900} size={48} weight={900} color={PUR} style={{ opacity: e(l1 + 20), whiteSpace: 'nowrap' }}>this red is last of 6</Text>
      <TxC x={860} y={450} tex={T`\dfrac16`} size={72} o={e(sixAt)} />
      <Parts x={300} y={650} parts={[[T`3\times\dfrac16`, wf(scene, 2, 'three reds')], [T`=\dfrac36`, wf(scene, 2, 'three over six')], [T`=\dfrac12`, half]]} />
      <ResultChips chips={[{ k: 'B', t: '5/4', at: 0 }, { k: 'R', t: '1/2', at: half + 12 }]} />
    </>
  );
};

// ---------- sol1-sum ----------
const Sol1Sum: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const e = (fr: number, d = 10) => ease(f, fr, d);
  const endL3 = lineEnd(scene, 3);
  const r1 = 170;
  const r2 = 270;
  const l0 = at(scene, 0, 0.15);
  return (
    <>
      <Stage>
        {range(8).map((i) => (
          <g key={i}>
            <Mb cx={RX(i)} cy={r1} r={34} k={ROW1[i]} s={e(l0 + i * 2, 8)} o={i < 5 ? 0.45 : 1} />
            <Mb cx={RX(i)} cy={r2} r={34} k={ROW2[i]} s={e(l0 + 16 + i * 2, 8)} o={i < 7 ? 0.45 : 1} />
          </g>
        ))}
        <line x1={1080} y1={r1 - 46} x2={1080} y2={r1 + 46} stroke={PUR} strokeWidth={8} strokeDasharray="12 10" strokeLinecap="round" opacity={e(l0 + 20)} />
        <line x1={1320} y1={r2 - 46} x2={1320} y2={r2 + 46} stroke={PUR} strokeWidth={8} strokeDasharray="12 10" strokeLinecap="round" opacity={e(l0 + 36)} />
        <rect x={RX(5) - 44} y={r1 - 46} width={RX(7) - RX(5) + 88} height={92} rx={22} fill="none" stroke={PUR} strokeWidth={6} strokeDasharray="14 10" opacity={e(l0 + 24)} />
        <rect x={RX(7) - 44} y={r2 - 46} width={88} height={92} rx={22} fill="none" stroke={PUR} strokeWidth={6} strokeDasharray="14 10" opacity={e(l0 + 40)} />
      </Stage>
      <Text x={1450} y={r1 - 30} w={440} size={48} weight={900} color={BLU} style={{ opacity: e(l0 + 24), whiteSpace: 'nowrap' }}>3 blue left</Text>
      <Text x={1450} y={r2 - 30} w={440} size={48} weight={900} color={MC.R.fill} style={{ opacity: e(l0 + 40), whiteSpace: 'nowrap' }}>1 red left</Text>
      {([['B', '5/4', 'blues left:', 500], ['R', '1/2', 'reds left:', 1090]] as [string, string, string, number][]).map(([k, t, name, x]) => (
        <div key={k} style={{ position: 'absolute', left: x, top: 480, display: 'flex', alignItems: 'center', gap: 14, background: C.card, borderRadius: 999, padding: '12px 32px 12px 20px', fontSize: 52, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 4px 16px rgba(30,40,80,0.10)', opacity: 1 - e(at(scene, 1, 0) - 8, 8) }}>
          <svg width={44} height={44}><Mb cx={22} cy={22} r={19} k={k} /></svg>
          {name} {t}
        </div>
      ))}
      <Text x={1026} y={490} w={80} size={64} weight={900} color={PUR} align="center" style={{ opacity: e(wf(scene, 0, 'add both')) * (1 - e(at(scene, 1, 0) - 8, 8)), lineHeight: 1 }}>+</Text>
      <Parts x={330} y={330} size={56} parts={[[T`\dfrac54+\dfrac12=\dfrac54+\dfrac24`, wf(scene, 1, 'five over four')], [T`=\dfrac74\ \text{left}`, wf(scene, 1, 'seven over four')]]} />
      <Parts x={330} y={500} size={56} parts={[[T`\text{drawn}=8-\dfrac74`, wf(scene, 2, 'drawn is')]]} />
      <Parts x={1050} y={500} size={56} parts={[[T`8=\dfrac{32}4`, wf(scene, 2, 'eight is')]]} />
      <Parts x={330} y={670} size={56} parts={[[T`\dfrac{32}4-\dfrac74`, wf(scene, 3, 'thirty two')], [T`=\dfrac{25}4`, endL3, C.green]]} />
      <Answer x={1650} y={640} value="C" start={endL3} chime={CHIME} />
    </>
  );
};

// ---------- sol2 ----------
const BXG = [510, 810, 1110, 1410];
const Sol2Gaps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const e = (fr: number, d = 10) => ease(f, fr, d);
  const Y = 330;
  const redAt = sq(scene, 0, 'three reds');
  const boxesAt = wf(scene, 0, 'four gaps');
  const td = sq(scene, 1, 'zero one one three');
  const GC = [0, 1, 1, 3];
  const SW = [0, 3, 1, 1];
  const swUp = wf(scene, 2, 'two gaps');
  const swDn = wf(scene, 2, 'just as likely');
  const s = e(swUp, 14) - e(swDn, 14);
  const shiftOf = (g: number) => (g === 1 ? (BXG[3] - BXG[1]) * s : g === 3 ? -(BXG[3] - BXG[1]) * s : 0);
  const fracAt = wf(scene, 3, 'five over four');
  const l3 = wf(scene, 3, 'shared');
  const last = wf(scene, 4, 'last gap');
  return (
    <>
      <Stage>
        {[660, 960, 1260].map((x, k) => <Mb key={k} cx={x} cy={Y} r={34} k="R" s={e(redAt[0] + k * 6, 8)} />)}
        {BXG.map((x, g) => {
          const hot = (s > 0.05 && (g === 1 || g === 3)) || (g === 3 && f >= last);
          return <rect key={g} x={x - 100} y={Y - 70} width={200} height={140} rx={22} fill={g === 3 && f >= last ? 'rgba(123,97,255,0.14)' : 'none'} stroke={hot ? PUR : C.muted} strokeWidth={hot ? 7 : 5} strokeDasharray="14 10" opacity={e(boxesAt + g * 4)} />;
        })}
        {GC.map((n, g) =>
          range(n).map((j) => {
            const dp = e(td[g] + 4 + j * 5, 14);
            return dp > 0 ? <Mb key={`${g}-${j}`} cx={BXG[g] + (j - (n - 1) / 2) * 60 + shiftOf(g)} cy={Y - (1 - dp) * 60} r={26} k="B" o={dp} /> : null;
          }),
        )}
      </Stage>
      {BXG.map((x, g) => (
        <Text key={g} x={x} y={Y - 140} w={200} size={48} weight={800} color={C.muted} align="center" style={{ opacity: e(boxesAt + g * 4), whiteSpace: 'nowrap' }}>gap {g + 1}</Text>
      ))}
      {BXG.map((x, g) => (
        <Text key={g} x={x} y={Y + 85} w={200} size={56} weight={900} color={BLU} align="center" style={{ opacity: e(td[g] + 4) * (1 - e(fracAt - 2)) }}>{s > 0.5 ? SW[g] : GC[g]}</Text>
      ))}
      {BXG.map((x, g) => <TxC key={g} x={x} y={Y + 88} tex={T`\dfrac54`} size={60} o={e(fracAt + g * 5)} color={g === 3 && f >= last ? C.green : undefined} />)}
      <Pill x={960 - 190} y={520} color={PUR} style={{ opacity: e(wf(scene, 2, 'so no gap')) * (1 - e(l3 - 4)), whiteSpace: 'nowrap', fontSize: 48, padding: '2px 26px' }}>just as likely</Pill>
      <Parts x={760} y={650} parts={[[T`5\div4`, l3], [T`=\dfrac54`, fracAt]]} />
      <Pill x={BXG[3] - 150} y={595} color={C.green} style={{ opacity: e(last), whiteSpace: 'nowrap', fontSize: 48, padding: '2px 22px' }}>left in the bag</Pill>
    </>
  );
};

const BXF = [360, 560, 760, 960, 1160, 1360];
const Sol2Flip: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const e = (fr: number, d = 10) => ease(f, fr, d);
  const Y = 210;
  const blueAt = wf(scene, 0, 'five blues');
  const boxAt = wf(scene, 0, 'six gaps');
  const redAt = wf(scene, 0, 'three reds');
  const RC = [0, 0, 1, 0, 1, 1];
  const rt = RC.map((_, g) => redAt + 10 + g * 7);
  const l1 = wf(scene, 1, 'shared');
  const last = wf(scene, 1, 'last gap');
  const l4 = at(scene, 4, 0.1);
  return (
    <>
      <Stage>
        {[460, 660, 860, 1060, 1260].map((x, k) => <Mb key={k} cx={x} cy={Y} r={34} k="B" s={e(blueAt + k * 5, 8)} />)}
        {BXF.map((x, g) => {
          const hot = g === 5 && f >= last;
          return <rect key={g} x={x - 55} y={Y - 70} width={110} height={140} rx={20} fill={hot ? 'rgba(123,97,255,0.14)' : 'none'} stroke={hot ? PUR : C.muted} strokeWidth={hot ? 7 : 5} strokeDasharray="14 10" opacity={e(boxAt + g * 3)} />;
        })}
        {RC.map((n, g) => {
          if (!n) return null;
          const dp = e(rt[g], 14);
          return dp > 0 ? <Mb key={g} cx={BXF[g]} cy={Y - (1 - dp) * 60} r={34} k="R" o={dp} /> : null;
        })}
      </Stage>
      {BXF.map((x, g) => (
        <Text key={g} x={x} y={Y + 85} w={110} size={56} weight={900} color={MC.R.fill} align="center" style={{ opacity: e(rt[g] + 6) }}>{RC[g]}</Text>
      ))}
      <Parts x={640} y={385} size={56} parts={[[T`3\div6`, l1], [T`=\dfrac12`, wf(scene, 1, 'one over two')]]} />
      <Pill x={BXF[5] - 150} y={400} color={C.green} style={{ opacity: e(last), whiteSpace: 'nowrap', fontSize: 48, padding: '2px 22px' }}>left in the bag</Pill>
      <Parts x={160} y={575} size={56} parts={[[T`\dfrac54+\dfrac12`, wf(scene, 2, 'five over four')], [T`=\dfrac74`, wf(scene, 2, 'seven over four')]]} />
      <Parts x={800} y={575} size={56} parts={[[T`8-\dfrac74`, wf(scene, 3, 'eight minus')], [T`=\dfrac{25}4`, wf(scene, 3, 'twenty five'), C.green]]} />
      <Pill x={1330} y={612} color={C.green} style={{ opacity: e(wf(scene, 3, 'same answer')), whiteSpace: 'nowrap', fontSize: 48, padding: '2px 26px' }}>✓ same answer</Pill>
      <Card x={280} y={742} w={1360} h={92} o={e(l4, 12)} border={PUR} />
      <Text x={960} y={756} w={1340} size={48} weight={900} color={PUR} align="center" style={{ opacity: e(l4 + 4, 12), whiteSpace: 'nowrap' }}>one kind scattered among another? Count per gap.</Text>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const e = (i: number, t = 0, d = 12) => ease(f, at(scene, i, t), d);
  const Y = 130;
  const L = 50;
  const R = 990;
  const lab = (x: number, y: number, o: number, color: string, text: string) => (
    <Text x={x} y={Y + y} w={800} size={56} weight={800} color={color} style={{ opacity: o, whiteSpace: 'nowrap' }}>{text}</Text>
  );
  const frame = (x: number, letter: string, o: number, mark: number) => (
    <>
      <Card x={x} y={Y} w={880} h={700} o={o} border={RED} />
      <Text x={x + 34} y={Y + 24} w={70} size={56} weight={900} color={C.muted} style={{ opacity: o }}>{letter}</Text>
      <XGlyph x={x + 786} y={Y + 26} o={mark} />
    </>
  );
  // two pages: D and E, then B and A
  if (f < at(scene, 4, 0) - 2) {
    return (
      <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, at(scene, 4, 0) - 10, 8) }}>
        {frame(L, 'D', e(0), e(0, 0.5, 10))}
        <Tx x={L + 110} y={Y + 30} tex={T`\dfrac{27}4=8-\dfrac54`} size={64} style={fu(f, at(scene, 0, 0.05))} />
        {lab(L + 50, 225, e(0, 0.55, 10), RED, 'reds forgotten')}
        {lab(L + 380, 382, e(0, 0.6, 10), C.muted, 'can be left too')}
        {frame(R, 'E', e(1), e(1, 0.7, 10))}
        <Tx x={R + 110} y={Y + 30} tex={T`\dfrac{15}2=8-\dfrac12`} size={64} style={fu(f, at(scene, 1, 0.05))} />
        {lab(R + 50, 225, e(1, 0.6, 10), RED, 'blues forgotten')}
        {lab(R + 50, 410, e(2, 0.65, 10), C.muted, '7 drawn · 1 left')}
        <Tx x={R + 60} y={Y + 515} tex={T`\dfrac{15}2>7`} size={60} color={RED} style={fu(f, at(scene, 3, 0.55))} />
        <Tx x={R + 480} y={Y + 515} tex={T`7=\dfrac{14}2`} size={60} style={fu(f, at(scene, 3, 0.3))} />
        <Stage>
          {[0, 1, 2].map((k) => <Mb key={k} cx={L + 95 + k * 100} cy={Y + 420} r={40} k="R" o={e(0, 0.6 + k * 0.05, 8)} />)}
          {range(8).map((i) => <Mb key={i} cx={R + 85 + i * 94} cy={Y + 360} r={34} k={ROW2[i]} o={e(2, 0.35 + i * 0.03, 8) * (i < 7 ? 0.5 : 1)} />)}
          <Ring cx={R + 85 + 7 * 94} cy={Y + 360} r={46} color={GOLD} w={7} o={e(2, 0.6, 8)} />
        </Stage>
      </div>
    );
  }
  return (
    <>
      {frame(L, 'B', e(4), e(4, 0.6, 10))}
      <Tx x={L + 110} y={Y + 30} tex={T`8\times\dfrac14=2`} size={64} style={fu(f, at(scene, 4, 0.1))} />
      <Tx x={L + 110} y={Y + 225} tex={T`8-2=6`} size={64} style={fu(f, at(scene, 4, 0.75))} />
      {lab(L + 50, 580, e(5, 0.2, 10), C.muted, 'a red waits for 5 blues')}
      <Tx x={L + 210} y={Y + 370} tex={T`\dfrac14`} size={64} color={RED} style={fu(f, at(scene, 5, 0.1))} />
      <Tx x={L + 420} y={Y + 370} tex={T`\dfrac16`} size={64} color={C.green} style={fu(f, wf(scene, 5, 'one over six'))} />
      {frame(R, 'A', e(6), e(6, 0.6, 10))}
      <Tx x={R + 110} y={Y + 30} tex={T`5\times\dfrac13+3\times\dfrac15=\dfrac{34}{15}`} size={60} style={fu(f, at(scene, 6, 0.3))} />
      <Tx x={R + 110} y={Y + 225} tex={T`8-\dfrac{34}{15}=\dfrac{86}{15}`} size={60} style={fu(f, at(scene, 6, 0.8))} />
      {lab(R + 50, 580, e(7, 0.6, 10), RED, '4 marbles, not 3')}
      <Stage>
        <Mb cx={L + 100} cy={Y + 460} r={42} k="R" o={e(5, 0.1, 10)} />
        <line x1={L + 180} y1={Y + 490} x2={L + 280} y2={Y + 420} stroke={RED} strokeWidth={9} strokeLinecap="round" opacity={e(5, 0.35, 8)} />
        {'BRRR'.split('').map((k, i) => <Mb key={i} cx={R + 100 + i * 110} cy={Y + 490} r={42} k={k} o={e(7, 0.1 + i * 0.12, 8)} />)}
        <Ring cx={R + 100} cy={Y + 490} r={54} color={GOLD} w={7} o={e(7, 0.1, 8)} />
        {range(4).map((i) => <text key={i} x={R + 100 + i * 110} y={Y + 507} textAnchor="middle" fontFamily="Nunito, sans-serif" fontWeight={900} fontSize={48} fill="#fff" opacity={e(7, 0.1 + i * 0.12, 8)}>{i + 1}</text>)}
      </Stage>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const act = (i: number) => (f >= at(scene, i, 0) && f < at(scene, i + 1, 0) ? C.violetSoft : 'transparent');
  return (
    <>
      <Card x={70} y={150} w={1130} h={420} o={ease(f, 0, 12)} />
      <div style={{ position: 'absolute', left: 90, top: 170, width: 1090, fontSize: 52, fontWeight: 700, lineHeight: 1.3, ...fadeUp(f, 0) }}>
        <div style={{ padding: '10px 20px', borderRadius: 16, background: act(0) }}>A bag holds <b style={{ color: MC.R.fill }}>2 red</b> and <b style={{ color: BLU }}>5 blue</b> marbles.</div>
        <div style={{ padding: '10px 20px', borderRadius: 16, background: act(1), marginTop: 10 }}>Same rule. What is the expected number of marbles drawn?</div>
      </div>
      <Stage>
        <BagWith cx={1480} cy={380} s={1.4} n={7} mo={(i) => ease(f, at(scene, 0, 0.3 + i * 0.05), 8)} />
      </Stage>
    </>
  );
};

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const e = (fr: number, d = 10) => ease(f, fr, d);
  const endL = lineEnd(scene, 4);
  const done = f >= endL;
  return (
    <>
      <Stage>
        <Mini cx={330} y={190} ks="RRB" ring={2} box={2} o={e(at(scene, 0, 0.1))} />
        <Mini cx={420} y={400} ks="BBBBBR" ring={5} box={5} o={e(at(scene, 2, 0.05))} />
      </Stage>
      <TxC x={700} y={130} tex={T`\dfrac13`} size={72} o={e(wf(scene, 0, 'one over three'))} />
      <Parts x={900} y={130} parts={[[T`5\times\dfrac13`, wf(scene, 1, 'five blues')], [T`=\dfrac53`, wf(scene, 1, 'five over three')]]} />
      <Parts x={900} y={335} parts={[[T`2\times\dfrac16`, wf(scene, 2, 'two reds')], [T`=\dfrac26`, wf(scene, 2, 'one over six')], [T`=\dfrac13`, wf(scene, 2, 'one over three')]]} />
      <Parts x={200} y={560} parts={[[T`\dfrac53+\dfrac13`, wf(scene, 3, 'five over three')], [T`=\dfrac63=2\ \text{left}`, wf(scene, 3, 'two marbles')]]} />
      <Parts x={1150} y={585} size={72} parts={[[T`7-2`, wf(scene, 4, 'seven minus')], [T`=5`, wf(scene, 4, 'is five', 1), done ? C.green : undefined]]} />
      <Chime start={endL} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const e = (fr: number, d = 12) => ease(f, fr, d);
  return (
    <>
      <Card x={160} y={140} w={1600} h={200} o={e(at(scene, 0, 0.05))} border={PUR} />
      <Tx x={290} y={198} tex={T`\text{average count}=\text{sum of each item's chance}`} size={60} style={fu(f, at(scene, 0, 0.15))} />
      <Stage>
        {range(8).map((i) => <Bulb key={i} cx={RX(i)} cy={500} on={i >= 5 ? e(at(scene, 0, 0.5 + (i - 5) * 0.08), 10) : 0} o={e(at(scene, 0, 0.3 + i * 0.04), 10)} />)}
      </Stage>
      <Tx x={560} y={640} tex={T`\text{drawn}=\text{total}-\text{left}`} size={72} style={fu(f, at(scene, 1, 0.3))} />
      <SignOff start={at(scene, 2, 0.1)} text="You have got this!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-plan': Sol1Plan,
  'sol1-blue': Sol1Blue,
  'sol1-red': Sol1Red,
  'sol1-sum': Sol1Sum,
  'sol2-gaps': Sol2Gaps,
  'sol2-flip': Sol2Flip,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the hook, the bag of 3 red and 5 blue marbles, a "?". No answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['How Many', <span key="d" style={{ color: RED }}>Draws?</span>]}>
    <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
      <BagWith cx={340} cy={330} s={1.6} mr={30} />
      <text x={340} y={440} textAnchor="middle" fontFamily="Nunito, sans-serif" fontWeight={900} fontSize={300} fill={PUR} stroke="#fff" strokeWidth={22} paintOrder="stroke">?</text>
    </svg>
  </ThumbFrame>
);

export type { Scene };
