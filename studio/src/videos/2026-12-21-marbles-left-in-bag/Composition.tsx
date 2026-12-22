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

export const SLUG = '2026-12-21-marbles-left-in-bag';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const RED = '#ef4343'; // trap red (never a marble)
const PUR = C.violet;
const GOLD = '#f5b301';
const MC: Record<string, { fill: string; rim: string; w: number }> = {
  R: { fill: '#c0263a', rim: '#7f1526', w: 3 },
  W: { fill: '#ffffff', rim: '#9aa3ad', w: 3 },
  B: { fill: '#2f6fe4', rim: '#1b4aa8', w: 3 },
};
const NAME: Record<string, string> = { R: 'red', W: 'white', B: 'blue' };

// ---------- pieces ----------
const Mb: React.FC<{ cx: number; cy: number; r: number; k: string; o?: number; s?: number }> = ({ cx, cy, r, k, o = 1, s = 1 }) => (
  <g opacity={o} transform={`translate(${cx} ${cy}) scale(${s})`}>
    <circle r={r} fill={MC[k].fill} stroke={MC[k].rim} strokeWidth={Math.max(3, r * 0.08)} />
    <ellipse cx={-r * 0.34} cy={-r * 0.4} rx={r * 0.3} ry={r * 0.17} fill="#fff" opacity={k === 'W' ? 0.0 : 0.55} transform={`rotate(-35 ${-r * 0.34} ${-r * 0.4})`} />
    {k === 'W' && <ellipse cx={-r * 0.34} cy={-r * 0.4} rx={r * 0.3} ry={r * 0.17} fill="#d8dde5" opacity={0.9} transform={`rotate(-35 ${-r * 0.34} ${-r * 0.4})`} />}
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

// 2 red, 3 white, 4 blue inside the bag (offsets from the bag centre, bag scale 1)
const BM: [number, number, string][] = [
  [-45, -20, 'R'], [45, -20, 'R'],
  [-90, 45, 'W'], [0, 45, 'W'], [90, 45, 'W'],
  [-120, 110, 'B'], [-40, 110, 'B'], [40, 110, 'B'], [120, 110, 'B'],
];
const bmAbs = (cx: number, cy: number, s: number, i: number): [number, number] => [cx + BM[i][0] * s, cy + BM[i][1] * s];

const BagWith: React.FC<{ cx: number; cy: number; s?: number; bagO?: number; mo?: (i: number) => number; ms?: (i: number) => number; mr?: number; counts?: [number, number, number] }> = ({
  cx, cy, s = 1, bagO = 1, mo = () => 1, ms = () => 1, mr = 30, counts = [2, 3, 4],
}) => {
  // counts = how many marbles of each colour (variant: 2 / 2 / 4); the 3rd white is dropped in the variant
  const list = BM.filter((m) => (m[2] === 'R' ? true : true));
  const keep = (i: number) => {
    const k = BM[i][2];
    const idx = BM.slice(0, i).filter((m) => m[2] === k).length;
    return idx < counts[k === 'R' ? 0 : k === 'W' ? 1 : 2];
  };
  void list;
  return (
    <>
      <Bag cx={cx} cy={cy} s={s} o={bagO} />
      {BM.map(([dx, dy, k], i) => {
        if (!keep(i)) return null;
        const x = counts[1] === 2 && k === 'W' ? dx + 45 : dx; // variant: centre the two whites
        return <Mb key={i} cx={cx + x * s} cy={cy + dy * s} r={mr * s} k={k} o={mo(i)} s={ms(i)} />;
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

const fu = (f: number, start: number, mult = 1): React.CSSProperties => {
  const o = fadeUp(f, start);
  return { ...o, opacity: (o.opacity as number) * mult };
};

const XGlyph: React.FC<{ x: number; y: number; o: number }> = ({ x, y, o }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: 64, height: 64, borderRadius: '50%', background: RED, color: '#fff', fontSize: 44, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: o }}>✗</div>
);

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- the example row ----------
const ROW = 'BWRBWRBWB';
const RX = (i: number) => 480 + 120 * i;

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

const PosNums: React.FC<{ y: number; o?: number }> = ({ y, o = 1 }) => (
  <g opacity={o}>
    {range(9).map((i) => (
      <text key={i} x={RX(i)} y={y} textAnchor="middle" fontFamily="Nunito, sans-serif" fontWeight={800} fontSize={38} fill={C.muted}>{i + 1}</text>
    ))}
  </g>
);

const Venn: React.FC<{ cx: number; cy: number; r: number; o?: number; shade?: number }> = ({ cx, cy, r, o = 1, shade = 1 }) => {
  const d = r * 0.59;
  return (
    <g opacity={o}>
      <defs>
        <clipPath id={`vc-${cx}-${cy}`}>
          <circle cx={cx - d} cy={cy} r={r} />
        </clipPath>
      </defs>
      <circle cx={cx - d} cy={cy} r={r} fill="rgba(47,111,228,0.10)" stroke="#2f6fe4" strokeWidth={6} />
      <circle cx={cx + d} cy={cy} r={r} fill="rgba(154,163,173,0.16)" stroke="#8a91a0" strokeWidth={6} />
      <circle cx={cx + d} cy={cy} r={r} fill={`rgba(123,97,255,${0.38 * shade})`} clipPath={`url(#vc-${cx}-${cy})`} />
    </g>
  );
};

// a 4-marble or 3-marble mini row, optional boxed last slot
const Mini: React.FC<{ cx: number; y: number; ks: string; pitch?: number; r?: number; o?: number; ring?: number; box?: number; boxColor?: string }> = ({
  cx, y, ks, pitch = 92, r = 34, o = 1, ring, box, boxColor = PUR,
}) => {
  const x0 = cx - ((ks.length - 1) * pitch) / 2;
  return (
    <g opacity={o}>
      {box !== undefined && (
        <rect x={x0 + box * pitch - r - 10} y={y - r - 10} width={2 * r + 20} height={2 * r + 20} rx={20} fill={box === 99 ? 'none' : 'rgba(123,97,255,0.14)'} stroke={boxColor} strokeWidth={5} />
      )}
      {ks.split('').map((k, i) => (
        <Mb key={i} cx={x0 + i * pitch} cy={y} r={r} k={k} />
      ))}
      {ring !== undefined && <Ring cx={x0 + ring * pitch} cy={y} r={r + 9} w={7} />}
    </g>
  );
};

const ResultChips: React.FC<{ chips: { k: string; t: string; at: number }[] }> = ({ chips }) => {
  const f = useCurrentFrame();
  return (
    <>
      {chips.map((c, i) => (
        <div key={i} style={{ position: 'absolute', right: 60, top: 110 + i * 78, display: 'flex', alignItems: 'center', gap: 14, background: C.card, borderRadius: 999, padding: '8px 28px 8px 16px', fontSize: 42, fontWeight: 900, boxShadow: '0 4px 16px rgba(30,40,80,0.10)', opacity: ease(f, c.at, 10), whiteSpace: 'nowrap' }}>
          <svg width={44} height={44}><Mb cx={22} cy={22} r={19} k={c.k} /></svg>
          {NAME[c.k]}: {c.t}
        </div>
      ))}
    </>
  );
};

// ---------- choices ----------
const CH = [T`\dfrac{15}7`, T`\dfrac{293}{84}`, T`\dfrac{29}6`, T`\dfrac{463}{84}`, T`\dfrac{293}{42}`];
const choiceItems = CH.map((c, i) => <Tex key={i} tex={c} size={56} />);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const strike = ease(f, at(scene, 0, 0.5), 12);
  const stamp = pop(f, at(scene, 0, 0.75));
  const l2 = at(scene, 1, 0.25);
  const [x6, y6] = bmAbs(470, 440, 1.5, 6);
  const [x7, y7] = bmAbs(470, 440, 1.5, 7);
  return (
    <>
      <Stage>
        <BagWith cx={470} cy={440} s={1.5} bagO={ease(f, 0, 6)} />
        <Ring cx={x6} cy={y6} r={56} color={GOLD} o={ease(f, l2, 10)} w={9} />
        <Ring cx={x7} cy={y7} r={56} color={GOLD} o={ease(f, l2 + 4, 10)} w={9} />
        <line x1={1100} y1={270} x2={1100 + 400 * strike} y2={270 + 400 * strike} stroke={RED} strokeWidth={18} strokeLinecap="round" opacity={strike > 0 ? 1 : 0} />
      </Stage>
      <TxC x={1300} y={230} tex={T`\dfrac{29}{6}`} size={240} />
      {stamp > 0 && (
        <div style={{ position: 'absolute', left: 1420, top: 560, transform: `scale(${stamp}) rotate(-6deg)`, border: `8px solid ${RED}`, color: RED, borderRadius: 18, padding: '4px 26px', fontSize: 64, fontWeight: 900, whiteSpace: 'nowrap', background: 'rgba(255,255,255,0.92)' }}>✗ trap</div>
      )}
      <div style={{ position: 'absolute', left: x7 + 40, top: y7 - 80, transform: `scale(${pop(f, l2 + 8)})`, background: RED, color: '#fff', borderRadius: 999, padding: '2px 22px', fontSize: 56, fontWeight: 900, whiteSpace: 'nowrap' }}>×2</div>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const act = (i: number) => (f >= at(scene, i, 0) && f < at(scene, i + 1, 0) ? C.violetSoft : 'transparent');
  const lift = at(scene, 2, 0.4);
  const pr = (i: number) => (i < 2 ? 0.2 : i < 5 ? 0.45 : 0.7);
  const [rx0, ry0] = bmAbs(1480, 330, 1.2, 0);
  const [rx1, ry1] = bmAbs(1480, 330, 1.2, 1);
  const red = ease(f, at(scene, 3, 0.55), 10);
  return (
    <>
      <Card x={70} y={120} w={1130} h={500} o={ease(f, 0, 12)} />
      <div style={{ position: 'absolute', left: 90, top: 135, width: 1090, fontSize: 42, fontWeight: 700, lineHeight: 1.28, ...fadeUp(f, 0) }}>
        <div style={{ padding: '8px 20px', borderRadius: 16, background: act(1) }}>A bag has <b>2 red</b>, <b>3 white</b> and <b>4 blue</b> marbles.</div>
        <div style={{ padding: '8px 20px', borderRadius: 16, background: act(2), marginTop: 6 }}>Marbles are drawn one at a time, at random, without putting any back.</div>
        <div style={{ padding: '8px 20px', borderRadius: 16, background: act(3), marginTop: 6 }}>We stop as soon as every marble of some color has been drawn.</div>
        <div style={{ padding: '8px 20px', borderRadius: 16, background: act(4), marginTop: 6 }}>
          What is the <Mark on={at(scene, 4, 0.4)}>expected number of marbles still in the bag</Mark> at that moment?
        </div>
      </div>
      <Stage>
        <BagWith cx={1480} cy={330} s={1.2} bagO={ease(f, 8, 10)} mo={(i) => (i === 8 && f >= lift ? 0 : ease(f, at(scene, 1, pr(i < 2 ? 0 : i < 5 ? 1 : 2) * 0.6 + (i % 3) * 0.04), 8))} />
        {f >= lift && <Mb cx={1800} cy={420} r={40} k="B" s={pop(f, lift)} />}
        <g opacity={red}>
          <Ring cx={rx0} cy={ry0} r={44} color={PUR} w={8} />
          <Ring cx={rx1} cy={ry1} r={44} color={PUR} w={8} />
        </g>
      </Stage>
      <div style={{ position: 'absolute', left: 1230, width: 500, top: 575, textAlign: 'center', fontSize: 42, fontWeight: 900, whiteSpace: 'nowrap', opacity: ease(f, at(scene, 1, 0.5), 10) }}>
        <span style={{ color: MC.R.fill }}>2 red</span> · <span style={{ color: '#6b7380' }}>3 white</span> · <span style={{ color: MC.B.fill }}>4 blue</span>
      </div>
      <Pill x={1215} y={122} color={PUR} style={{ fontSize: 36, padding: '6px 24px', opacity: red, whiteSpace: 'nowrap' }}>all drawn → stop</Pill>
      <Choices x={70} y={655} start={(i) => (i < 3 ? at(scene, 5, 0.3 + i * 0.25) : at(scene, 6, 0.3 + (i - 3) * 0.3))} items={choiceItems} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const dim = ease(f, at(scene, 1, 0.1), 12);
  const stop = ease(f, at(scene, 1, 0.35), 12);
  const boxO = ease(f, at(scene, 1, 0.6), 12);
  return (
    <>
      <Stage>
        <BagWith cx={240} cy={390} s={0.6} />
        <PosNums y={310} o={ease(f, 20, 12)} />
        {range(9).map((i) => {
          const p = ease(f, 8 + i * 10, 12);
          const x = 240 + (RX(i) - 240) * p;
          const o = (i < 6 ? 1 - 0.65 * dim : 1) * (p > 0 ? 1 : 0);
          return <Mb key={i} cx={x} cy={390} r={34} k={ROW[i]} o={o} />;
        })}
        <g opacity={stop}>
          <line x1={RX(5) + 60} y1={300} x2={RX(5) + 60} y2={500} stroke={PUR} strokeWidth={10} strokeLinecap="round" />
        </g>
        <rect x={RX(6) - 48} y={332} width={RX(8) - RX(6) + 96} height={116} rx={22} fill="none" stroke={PUR} strokeWidth={7} strokeDasharray="14 10" opacity={boxO} />
        <Ring cx={RX(5)} cy={390} r={46} color={RED} w={7} o={ease(f, at(scene, 1, 0.1), 10)} />
      </Stage>
      <Pill x={RX(5) - 250} y={455} color={RED} style={{ opacity: ease(f, at(scene, 1, 0.1), 10), fontSize: 38, padding: '6px 22px', whiteSpace: 'nowrap', width: 230, textAlign: 'center', boxSizing: 'border-box' }}>used up!</Pill>
      <div style={{ position: 'absolute', left: RX(5) + 60 - 85, top: 185, fontSize: 60, fontWeight: 900, color: PUR, opacity: stop }}>STOP</div>
      <Text x={RX(6) - 48} y={470} w={560} size={46} weight={900} color={PUR} style={{ opacity: boxO, whiteSpace: 'nowrap' }}>still in the bag: 3</Text>
    </>
  );
};

// ---------- pause ----------
const makePause = (prompt: React.ReactNode[], withChoices: boolean): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      {prompt.map((p, i) => (
        <Text key={i} x={110} y={150 + i * 150} w={1200} size={48} weight={700} style={fadeUp(f, 6 + i * 4)}>{p}</Text>
      ))}
      {withChoices && <Choices x={70} y={640} start={() => 8} items={choiceItems} />}
      <Countdown scene={scene} seconds={5} x={1560} y={430} tick={TICK} />
    </>
  );
};

const Try1 = makePause(
  [
    'A bag: 2 red, 3 white, 4 blue. Draw one at a time, no putting back.',
    'We stop when some color is used up. Expected number of marbles still in the bag?',
  ],
  true,
);

// ---------- sol1-plan ----------
const Sol1Plan: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const on = (i: number) => (i >= 6 ? ease(f, at(scene, 1, 0.62) + (i - 6) * 6, 10) : 0);
  return (
    <>
      <Stage>
        <PosNums y={612} o={ease(f, 10, 12)} />
        {range(9).map((i) => (
          <g key={i}>
            <Mb cx={RX(i)} cy={520} r={34} k={ROW[i]} s={ease(f, 4 + i * 4, 8)} />
            <Bulb cx={RX(i)} cy={390} on={on(i)} o={ease(f, at(scene, 1, 0.12 + i * 0.04), 10)} />
          </g>
        ))}
        <g opacity={ease(f, at(scene, 1, 0.6), 12)}>
          <line x1={RX(5) + 60} y1={340} x2={RX(5) + 60} y2={580} stroke={PUR} strokeWidth={8} strokeDasharray="12 10" strokeLinecap="round" />
        </g>
        <g opacity={ease(f, at(scene, 1, 0.7), 12)}>
          <Brk x1={RX(6) - 40} x2={RX(8) + 40} y={650} color={PUR} o={1} />
        </g>
      </Stage>
      <Text x={RX(6) - 60} y={690} w={520} size={44} weight={900} color={PUR} style={{ opacity: ease(f, at(scene, 1, 0.75), 12), whiteSpace: 'nowrap' }}>left at the stop</Text>
      <Tx x={330} y={160} tex={T`E[\text{left}]=p_1+p_2+\dots+p_9`} size={72} style={fu(f, at(scene, 2, 0.2))} />
    </>
  );
};

// ---------- sol1 marble scenes ----------
const Tip: React.FC<{ k: string; f: number; start: number; label: string }> = ({ k, f, start, label }) => (
  <>
    <Stage>
      <Mb cx={230} cy={300} r={60} k={k} s={ease(f, start, 10)} />
      <Ring cx={230} cy={300} r={72} w={9} o={ease(f, start + 4, 10)} />
    </Stage>
    <Text x={110} y={385} w={240} size={42} weight={900} color={C.muted} align="center" style={{ opacity: ease(f, start + 6, 10), whiteSpace: 'nowrap', left: 110 }}>{label}</Text>
  </>
);

const OrPills: React.FC<{ f: number; start: number; a: string; b: string; o?: number }> = ({ f, start, a, b, o = 1 }) => (
  <div style={{ position: 'absolute', left: 420, top: 270, display: 'flex', alignItems: 'center', gap: 26, opacity: ease(f, start, 10) * o, whiteSpace: 'nowrap' }}>
    <div style={{ background: PUR, color: '#fff', borderRadius: 999, padding: '8px 28px', fontSize: 40, fontWeight: 900 }}>{a}</div>
    <div style={{ fontSize: 40, fontWeight: 800, color: C.muted }}>or</div>
    <div style={{ background: PUR, color: '#fff', borderRadius: 999, padding: '8px 28px', fontSize: 40, fontWeight: 900 }}>{b}</div>
  </div>
);

const Sol1Blue: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const e = (i: number, t = 0, d = 12) => ease(f, at(scene, i, t), d);
  const casesO = e(2, 0.3, 10) * fadeTo(f, at(scene, 4, 0), 0, 10);
  const row4 = e(4, 0.2, 10) * fadeTo(f, at(scene, 5, 0), 0, 10);
  const mid = fadeTo(f, at(scene, 5, 0), 0, 10);
  const venn = e(5, 0.1, 12);
  return (
    <>
      <Tip k="B" f={f} start={4} label="this blue" />
      <div style={{ opacity: fadeTo(f, at(scene, 5, 0), 0.0, 10) }}>
        <OrPills f={f} start={at(scene, 1, 0.25)} a="all reds before it" b="all whites before it" />
      </div>
      <Stage>
        {['RRB', 'RBR', 'BRR'].map((ks, j) => (
          <Mini key={j} cx={700 + 400 * j} y={450} ks={ks} ring={ks.indexOf('B')} box={2} o={casesO * ease(f, at(scene, 2, 0.3 + j * 0.2), 10)} />
        ))}
        <Mini cx={1100} y={450} ks="WWWB" ring={3} box={3} o={row4} />
        <Venn cx={960} cy={340} r={170} o={venn} shade={e(5, 0.55, 12)} />
      </Stage>
      <div style={{ opacity: mid }}>
        <Text x={1100} y={520} w={800} size={40} weight={900} color={PUR} align="center" style={{ opacity: casesO, whiteSpace: 'nowrap' }}>the last one: blue, red or red, each 1 in 3</Text>
        <TxC x={640} y={575} tex={T`\dfrac13`} size={72} o={e(3, 0.3, 10)} />
        <Text x={710} y={618} w={420} size={40} weight={800} color={C.muted} style={{ opacity: e(3, 0.4, 10), whiteSpace: 'nowrap' }}>after both reds</Text>
        <Text x={1100} y={520} w={800} size={40} weight={900} color={PUR} align="center" style={{ opacity: row4, whiteSpace: 'nowrap' }}>blue is last of the four: 1 in 4</Text>
        <TxC x={1250} y={575} tex={T`\dfrac14`} size={72} o={e(4, 0.5, 10)} />
        <Text x={1320} y={618} w={500} size={40} weight={800} color={C.muted} style={{ opacity: e(4, 0.6, 10), whiteSpace: 'nowrap' }}>after all whites</Text>
      </div>
      <Text x={420} y={118} w={440} size={40} weight={900} color="#2f6fe4" align="center" style={{ opacity: venn, whiteSpace: 'nowrap' }}>after all reds: <span style={{ color: C.ink }}>1/3</span></Text>
      <Text x={1100} y={118} w={460} size={40} weight={900} color={C.muted} align="center" style={{ opacity: venn, whiteSpace: 'nowrap' }}>after all whites: <span style={{ color: C.ink }}>1/4</span></Text>
      <TxC x={960} y={280} tex={T`\dfrac16`} size={56} o={e(5, 0.55, 10)} color={PUR} />
      <Pill x={640} y={545} color={PUR} style={{ opacity: e(5, 0.65, 10), whiteSpace: 'nowrap', fontSize: 38, padding: '6px 26px' }}>all six: counted twice, take it away once</Pill>
      <Tx x={180} y={655} tex={T`\dfrac13+\dfrac14-\dfrac16=\dfrac4{12}+\dfrac3{12}-\dfrac2{12}=\dfrac5{12}`} size={56} style={fu(f, at(scene, 6, 0.1))} />
      <ResultChips chips={[{ k: 'B', t: '5/12', at: at(scene, 6, 0.8) }]} />
    </>
  );
};

const chipCard = (f: number, x: number, y: number, w: number, label: string, tex: string, start: number, color?: string) => (
  <>
    <Card x={x} y={y} w={w} h={170} o={ease(f, start, 10)} border={color} />
    <Text x={x + 28} y={y + 62} w={w - 160} size={38} weight={800} color={C.muted} style={{ opacity: ease(f, start + 2, 10), whiteSpace: 'nowrap' }}>{label}</Text>
    <TxC x={x + w - 80} y={y + 14} tex={tex} size={64} o={ease(f, start + 4, 10)} />
  </>
);

const Sol1White: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Tip k="W" f={f} start={4} label="this white" />
      <OrPills f={f} start={at(scene, 0, 0.45)} a="all reds before it" b="all blues before it" />
      {chipCard(f, 90, 475, 560, 'after both reds', T`\dfrac13`, at(scene, 1, 0.05))}
      {chipCard(f, 680, 475, 560, 'after all 4 blues', T`\dfrac15`, at(scene, 1, 0.3))}
      {chipCard(f, 1270, 475, 560, 'after all 6', T`\dfrac17`, at(scene, 1, 0.58), PUR)}
      <Tx x={150} y={670} tex={T`\dfrac13+\dfrac15-\dfrac17=\dfrac{35}{105}+\dfrac{21}{105}-\dfrac{15}{105}=\dfrac{41}{105}`} size={56} style={fu(f, at(scene, 2, 0.1))} />
      <ResultChips chips={[{ k: 'B', t: '5/12', at: 0 }, { k: 'W', t: '41/105', at: at(scene, 2, 0.8) }]} />
    </>
  );
};

const Sol1Red: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Tip k="R" f={f} start={4} label="this red" />
      <OrPills f={f} start={8} a="all whites before it" b="all blues before it" />
      {chipCard(f, 90, 475, 560, 'after all 3 whites', T`\dfrac14`, at(scene, 0, 0.45))}
      {chipCard(f, 680, 475, 560, 'after all 4 blues', T`\dfrac15`, at(scene, 0, 0.75))}
      {chipCard(f, 1270, 475, 560, 'after all 7', T`\dfrac18`, at(scene, 1, 0.1), PUR)}
      <Tx x={150} y={670} tex={T`\dfrac14+\dfrac15-\dfrac18=\dfrac{10}{40}+\dfrac8{40}-\dfrac5{40}=\dfrac{13}{40}`} size={56} style={fu(f, at(scene, 1, 0.5))} />
      <ResultChips chips={[{ k: 'B', t: '5/12', at: 0 }, { k: 'W', t: '41/105', at: 0 }, { k: 'R', t: '13/40', at: at(scene, 1, 0.9) }]} />
    </>
  );
};

// ---------- sol1-sum ----------
const Sol1Sum: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const rows: [string, string][] = [
    ['B', T`4\times\dfrac5{12}=\dfrac53`],
    ['W', T`3\times\dfrac{41}{105}=\dfrac{41}{35}`],
    ['R', T`2\times\dfrac{13}{40}=\dfrac{13}{20}`],
  ];
  const endL4 = at(scene, 3, 0.9);
  return (
    <>
      <Stage>
        {rows.map(([k], i) => <Mb key={i} cx={150} cy={185 + i * 140} r={34} k={k} s={ease(f, at(scene, 0, 0.1 + i * 0.25), 10)} />)}
      </Stage>
      {rows.map(([, tex], i) => (
        <Tx key={i} x={230} y={125 + i * 140} tex={tex} size={48} style={fu(f, at(scene, 0, 0.15 + i * 0.25))} />
      ))}
      <Tx x={1000} y={250} tex={T`\dfrac53+\dfrac{41}{35}+\dfrac{13}{20}`} size={56} style={fu(f, at(scene, 1, 0.2))} />
      <Tx x={100} y={545} tex={T`=\dfrac{700}{420}+\dfrac{492}{420}+\dfrac{273}{420}=\dfrac{1465}{420}`} size={48} style={fu(f, at(scene, 2, 0.2))} />
      <Tx x={100} y={685} tex={T`\dfrac{1465\div5}{420\div5}=\dfrac{293}{84}`} size={54} color={f >= endL4 ? C.green : C.ink} style={fu(f, at(scene, 3, 0.1))} />
      <Answer x={1620} y={700} value="B" start={endL4} chime={CHIME} />
    </>
  );
};

// ---------- sol2 ----------
const Sol2Behind: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const e = (i: number, t = 0, d = 12) => ease(f, at(scene, i, t), d);
  const card = (x: number, tex: string, start: number) => (
    <>
      <Card x={x} y={480} w={560} h={150} o={ease(f, start, 10)} />
      <Tx x={x + 28} y={494} tex={tex} size={50} style={fu(f, start + 2)} />
    </>
  );
  return (
    <>
      <Stage>
        <PosNums y={185} o={ease(f, 4, 10)} />
        {range(9).map((i) => <Mb key={i} cx={RX(i)} cy={250} r={34} k={ROW[i]} s={ease(f, 2 + i * 2, 8)} />)}
        <Brk x1={RX(6) - 45} x2={RX(8) + 45} y={305} color={RED} o={e(0, 0.5, 10)} />
        <Brk x1={RX(8) - 45} x2={RX(8) + 45} y={365} color={PUR} o={e(1, 0.3, 10)} />
      </Stage>
      <Text x={RX(8) + 80} y={298} w={400} size={42} weight={900} color={RED} style={{ opacity: e(0, 0.55, 10), whiteSpace: 'nowrap' }}>behind red</Text>
      <Text x={RX(8) + 80} y={358} w={400} size={42} weight={900} color={PUR} style={{ opacity: e(1, 0.35, 10), whiteSpace: 'nowrap' }}>behind white</Text>
      <Text x={RX(8) + 80} y={418} w={400} size={42} weight={900} color="#2f6fe4" style={{ opacity: e(1, 0.6, 10), whiteSpace: 'nowrap' }}>behind blue: none</Text>
      <Text x={90} y={345} w={1000} size={52} weight={900} style={{ opacity: e(1, 0.15, 10), whiteSpace: 'nowrap' }}>left ⇔ behind some whole color</Text>
      {card(90, T`\text{red: }7\times\dfrac13=\dfrac73`, at(scene, 2, 0.6))}
      {card(680, T`\text{white: }6\times\dfrac14=\dfrac32`, at(scene, 3, 0.25))}
      {card(1270, T`\text{blue: }5\times\dfrac15=1`, at(scene, 3, 0.65))}
      <Tx x={190} y={665} tex={T`\dfrac73+\dfrac32+1=\dfrac{29}6`} size={56} style={fu(f, at(scene, 4, 0.2))} />
      <Pill x={830} y={710} color={RED} style={{ opacity: e(4, 0.6, 10), whiteSpace: 'nowrap', fontSize: 38, padding: '6px 26px' }}>choice C: the trap!</Pill>
    </>
  );
};

const Sol2Fix: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const e = (i: number, t = 0, d = 12) => ease(f, at(scene, i, t), d);
  const pair = (x: number, label: string, tex: string, start: number) => (
    <>
      <Card x={x} y={395} w={560} h={200} o={ease(f, start, 10)} border={PUR} />
      <Text x={x + 28} y={408} w={510} size={40} weight={800} color={C.muted} style={{ opacity: ease(f, start + 2, 10), whiteSpace: 'nowrap' }}>{label}</Text>
      <Tx x={x + 28} y={455} tex={tex} size={50} style={fu(f, start + 3)} />
    </>
  );
  const sameOn = e(5, 0.35, 10);
  return (
    <>
      <Stage>
        <PosNums y={170} />
        {range(9).map((i) => <Mb key={i} cx={RX(i)} cy={235} r={34} k={ROW[i]} />)}
        <Brk x1={RX(6) - 45} x2={RX(8) + 45} y={292} color={RED} o={ease(f, 4, 10)} />
        <Brk x1={RX(8) - 45} x2={RX(8) + 45} y={342} color={PUR} o={ease(f, 8, 10)} />
        <Ring cx={RX(8)} cy={235} r={46} color={RED} w={7} o={e(0, 0.3, 10)} />
      </Stage>
      <Tx x={90} y={285} tex={T`3+1+0=4,\ \text{but only }3\text{ are left}`} size={50} style={fu(f, at(scene, 0, 0.05))} />
      <div style={{ position: 'absolute', left: RX(8) + 64, top: 180, transform: `scale(${pop(f, at(scene, 0, 0.35))})`, background: RED, color: '#fff', borderRadius: 999, padding: '0 22px', fontSize: 56, fontWeight: 900 }}>×2</div>
      {pair(90, 'red & white · 4 blues', T`4\times\dfrac16=\dfrac23`, at(scene, 1, 0.4))}
      {pair(680, 'red & blue · 3 whites', T`3\times\dfrac17=\dfrac37`, at(scene, 2, 0.1))}
      {pair(1270, 'white & blue · 2 reds', T`2\times\dfrac18=\dfrac14`, at(scene, 2, 0.5))}
      <Tx x={90} y={625} tex={T`\dfrac{29}6-\dfrac23-\dfrac37-\dfrac14`} size={48} style={fu(f, at(scene, 3, 0.15))} />
      <Tx x={760} y={625} tex={T`=\dfrac{406-56-36-21}{84}`} size={48} style={fu(f, at(scene, 4, 0.15))} />
      <Tx x={1400} y={625} tex={T`=\dfrac{293}{84}`} size={48} color={C.green} style={fu(f, at(scene, 5, 0.1))} />
      <Pill x={1480} y={775} color={C.green} style={{ opacity: sameOn, whiteSpace: 'nowrap', fontSize: 38, padding: '6px 26px' }}>✓ same answer</Pill>
      <Text x={90} y={775} w={1350} size={42} weight={800} color={PUR} style={{ opacity: e(6, 0.2, 12), whiteSpace: 'nowrap' }}>whole groups first? Count each group, then fix the double counts.</Text>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const e = (i: number, t = 0, d = 12) => ease(f, at(scene, i, t), d);
  const W = 850;
  const H = 340;
  const frame = (x: number, y: number, letter: string, o: number, mark: number) => (
    <>
      <Card x={x} y={y} w={W} h={H} o={o} border={RED} />
      <Text x={x + 28} y={y + 10} w={100} size={44} weight={900} color={C.muted} style={{ opacity: o }}>{letter}</Text>
      <XGlyph x={x + W - 90} y={y + 18} o={mark} />
    </>
  );
  return (
    <>
      {frame(60, 115, 'C', e(0, 0, 12), e(0, 0.5, 10))}
      <Tx x={120} y={170} tex={T`\dfrac{29}6=\dfrac73+\dfrac32+1`} size={52} style={fu(f, at(scene, 0, 0.1))} />
      <Text x={120} y={345} w={760} size={42} weight={800} color={RED} style={{ opacity: e(0, 0.5, 10), whiteSpace: 'nowrap' }}>no fix for the double counts</Text>

      {frame(960, 115, 'D', e(1, 0, 12), e(1, 0.5, 10))}
      <Tx x={1020} y={170} tex={T`\dfrac{463}{84}=9-\dfrac{293}{84}`} size={52} style={fu(f, at(scene, 1, 0.1))} />
      <Text x={1020} y={345} w={760} size={42} weight={800} color={RED} style={{ opacity: e(1, 0.55, 10), whiteSpace: 'nowrap' }}>marbles drawn, not left</Text>

      {frame(60, 475, 'E', e(2, 0, 12), e(2, 0.5, 10))}
      <Tx x={120} y={525} tex={T`\dfrac{293}{42}=2\times\dfrac{293}{84}\approx6.98`} size={50} style={fu(f, at(scene, 2, 0.1))} />
      <Tx x={120} y={660} tex={T`\text{7 left: }\dfrac29\times\dfrac18=\dfrac1{36}`} size={50} style={fu(f, at(scene, 3, 0.15))} />

      {frame(960, 475, 'A', e(4, 0, 12), e(4, 0.5, 10))}
      <Tx x={1020} y={525} tex={T`\dfrac{15}7=\dfrac{45}{21}<\dfrac{49}{21}=\dfrac73`} size={50} style={fu(f, at(scene, 5, 0.1))} />
      <Text x={1020} y={535} w={760} size={42} weight={800} color={RED} style={{ opacity: e(4, 0.2, 10) * fadeTo(f, at(scene, 5, 0), 0, 8), whiteSpace: 'nowrap' }}>too small: we always stop by then</Text>
      <Tx x={1020} y={660} tex={T`\text{reds out: }7\times\dfrac13=\dfrac73`} size={50} style={fu(f, at(scene, 5, 0.45))} />
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const act = (i: number) => (f >= at(scene, i, 0) && f < at(scene, i + 1, 0) ? C.violetSoft : 'transparent');
  return (
    <>
      <Card x={70} y={150} w={1130} h={400} o={ease(f, 0, 12)} />
      <div style={{ position: 'absolute', left: 90, top: 175, width: 1090, fontSize: 46, fontWeight: 700, lineHeight: 1.3, ...fadeUp(f, 0) }}>
        <div style={{ padding: '10px 20px', borderRadius: 16, background: act(0) }}>A bag has <b>2 red</b>, <b>2 white</b> and <b>4 blue</b> marbles.</div>
        <div style={{ padding: '10px 20px', borderRadius: 16, background: act(1), marginTop: 10 }}>Same rule. What is the expected number of marbles left at the stop?</div>
      </div>
      <Stage>
        <BagWith cx={1480} cy={380} s={1.4} counts={[2, 2, 4]} mr={30} mo={(i) => ease(f, at(scene, 0, 0.3 + i * 0.05), 8)} />
      </Stage>
    </>
  );
};

const Try2 = makePause(
  ['A bag: 2 red, 2 white, 4 blue. Same rule.', 'Expected number of marbles still in the bag at the stop?'],
  false,
);

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const endL = at(scene, 4, 0.9);
  const done = f >= endL;
  return (
    <>
      <Tx x={100} y={125} tex={T`\text{behind red: }6\times\dfrac13=2`} size={48} style={fu(f, at(scene, 0, 0.1))} />
      <Tx x={100} y={260} tex={T`\text{behind white: }6\times\dfrac13=2`} size={48} style={fu(f, at(scene, 0, 0.55))} />
      <Tx x={100} y={395} tex={T`\text{behind blue: }4\times\dfrac15=\dfrac45`} size={48} style={fu(f, at(scene, 1, 0.1))} />
      <Tx x={1020} y={260} tex={T`\text{total}=\dfrac{24}5`} size={60} style={fu(f, at(scene, 1, 0.55))} />
      <Tx x={100} y={540} tex={T`\text{red \& white: }4\times\dfrac15=\dfrac45`} size={48} style={fu(f, at(scene, 2, 0.15))} />
      <Text x={100} y={682} w={900} size={34} weight={800} color={C.muted} style={{ opacity: ease(f, at(scene, 3, 0.1), 10), whiteSpace: 'nowrap' }}>2 whites (red &amp; blue) + 2 reds (white &amp; blue)</Text>
      <Tx x={100} y={725} tex={T`2\times\dfrac17+2\times\dfrac17=\dfrac47`} size={48} style={fu(f, at(scene, 3, 0.2))} />
      <Tx x={1020} y={540} tex={T`\dfrac{24}5-\dfrac45=4`} size={56} style={fu(f, at(scene, 4, 0.1))} />
      <Tx x={1020} y={695} tex={T`4-\dfrac47=\dfrac{24}7`} size={60} color={done ? C.green : C.ink} style={fu(f, at(scene, 4, 0.5))} />
      <Chime start={endL} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Card x={160} y={150} w={1600} h={330} o={ease(f, at(scene, 0, 0.05), 12)} border={PUR} />
      <Tx x={260} y={175} tex={T`\text{average count}=\text{sum of each item's chance}`} size={56} style={fu(f, at(scene, 0, 0.15))} />
      <Stage>
        {range(9).map((i) => <Bulb key={i} cx={430 + i * 130} cy={400} on={i >= 6 ? ease(f, at(scene, 0, 0.5 + (i - 6) * 0.08), 10) : 0} o={ease(f, at(scene, 0, 0.35 + i * 0.04), 10)} />)}
        <Venn cx={620} cy={680} r={120} o={ease(f, at(scene, 1, 0.45), 12)} />
      </Stage>
      <Text x={920} y={590} w={900} size={50} weight={900} color={PUR} style={{ opacity: ease(f, at(scene, 1, 0.15), 12), whiteSpace: 'nowrap' }}>which whole group comes first?</Text>
      <Text x={920} y={670} w={900} size={50} weight={900} color={C.ink} style={{ opacity: ease(f, at(scene, 1, 0.55), 12), whiteSpace: 'nowrap' }}>then fix the double counts</Text>
      <SignOff start={at(scene, 2, 0.1)} text="Now go try the variant again without me!" />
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
  'sol1-white': Sol1White,
  'sol1-red': Sol1Red,
  'sol1-sum': Sol1Sum,
  'sol2-behind': Sol2Behind,
  'sol2-fix': Sol2Fix,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the trap hook, the full bag of 2R/3W/4B and a "?". No answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Think', "It's", <span key="b" style={{ color: RED }}>29/6?</span>]}>
    <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
      <BagWith cx={340} cy={330} s={1.45} mr={30} />
      <text x={340} y={430} textAnchor="middle" fontFamily="Nunito, sans-serif" fontWeight={900} fontSize={300} fill={PUR} stroke="#fff" strokeWidth={22} paintOrder="stroke">?</text>
    </svg>
  </ThumbFrame>
);

export type { Scene };
