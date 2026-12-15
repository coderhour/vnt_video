import { Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ease, fadeTo, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Check, Choices, Mark, Pill, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-15-red-and-blue-both-out';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const RED = '#ef4343';
const BLUE = '#3b82f6';
const GRN = '#21c45d';
const PUR = C.violet;
const GREY = '#c3c8d4';
const COL: Record<string, string> = { R: RED, B: BLUE, G: GRN, O: GREY };
const ORDER = 'GBBGRRBR';

// ---------- pieces ----------
const Ball: React.FC<{ cx: number; cy: number; r: number; k: string; o?: number; s?: number }> = ({ cx, cy, r, k, o = 1, s = 1 }) => (
  <g opacity={o} transform={`translate(${cx} ${cy}) scale(${s})`}>
    <circle r={r} fill={COL[k]} stroke="rgba(20,30,60,0.22)" strokeWidth={Math.max(2, r * 0.06)} />
    <circle r={r * 0.78} cx={r * 0.08} cy={r * 0.12} fill="none" stroke="rgba(0,0,0,0.10)" strokeWidth={r * 0.16} />
    <ellipse cx={-r * 0.34} cy={-r * 0.4} rx={r * 0.3} ry={r * 0.17} fill="#fff" opacity={0.6} transform={`rotate(-35 ${-r * 0.34} ${-r * 0.4})`} />
  </g>
);

const Ring: React.FC<{ cx: number; cy: number; r: number; color?: string; o?: number; w?: number }> = ({ cx, cy, r, color = PUR, o = 1, w = 8 }) => (
  <circle cx={cx} cy={cy} r={r} fill="none" stroke={color} strokeWidth={w} opacity={o} />
);

const Bag: React.FC<{ cx: number; cy: number; s?: number; o?: number }> = ({ cx, cy, s = 1, o = 1 }) => (
  <g opacity={o} transform={`translate(${cx} ${cy}) scale(${s})`}>
    <path d="M -70 -110 C -70 -70 -170 -40 -170 60 C -170 150 -120 180 0 180 C 120 180 170 150 170 60 C 170 -40 70 -70 70 -110 Z" fill="rgba(123,97,255,0.15)" stroke={PUR} strokeWidth={8} strokeLinejoin="round" />
    <ellipse cx={0} cy={-110} rx={70} ry={16} fill="rgba(123,97,255,0.30)" stroke={PUR} strokeWidth={8} />
    <path d="M -74 -92 Q 0 -66 74 -92" fill="none" stroke={PUR} strokeWidth={10} strokeLinecap="round" />
  </g>
);

const Tx: React.FC<{ x: number; y: number; tex: string; size?: number; color?: string; style?: React.CSSProperties; center?: boolean }> = ({ x, y, tex, size = 56, color, style, center }) => (
  <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...(center ? { transform: 'translateX(-50%)', ...((style as any)?.transform ? {} : {}) } : {}), ...style }}>
    <Tex tex={tex} size={size} color={color} />
  </div>
);

/** Centered variant that keeps fadeUp's translateY. */
const TxC: React.FC<{ x: number; y: number; tex: string; size?: number; color?: string; o?: number; dy?: number }> = ({ x, y, tex, size = 56, color, o = 1, dy = 0 }) => (
  <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o, transform: `translate(-50%, ${dy}px)` }}>
    <Tex tex={tex} size={size} color={color} />
  </div>
);

const Card: React.FC<{ x: number; y: number; w: number; h: number; o?: number; border?: string; children?: React.ReactNode }> = ({ x, y, w, h, o = 1, border, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, background: C.card, borderRadius: 28, boxShadow: '0 8px 30px rgba(30,40,80,0.08)', opacity: o, border: border ? `6px solid ${border}` : undefined, boxSizing: 'border-box' }}>{children}</div>
);

const Badge: React.FC<{ x: number; y: number; value: string; start: number; w?: number }> = ({ x, y, value, start, w = 420 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = pop(f, start, fps);
  return (
    <>
      <Sequence from={start} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      {s > 0 && (
        <div style={{ position: 'absolute', left: x - w / 2, top: y - 85, width: w, height: 170, borderRadius: 60, background: C.green, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 100, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>
          {value}
        </div>
      )}
    </>
  );
};

const fu = (f: number, start: number, mult = 1): React.CSSProperties => {
  const o = fadeUp(f, start);
  return { ...o, opacity: (o.opacity as number) * mult };
};


// ---------- choices ----------
const CH = [T`\dfrac97`, T`\dfrac94`, T`\dfrac{45}{14}`, T`\dfrac{18}5`, T`\dfrac92`];
const choiceItems = CH.map((c, i) => <Tex key={i} tex={c} size={56} />);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const row = at(scene, 0, 0.35);
  const strike = ease(f, at(scene, 1, 0.45), 14);
  const stamp = pop(f, at(scene, 1, 0.5));
  return (
    <>
      <Stage>
        <Bag cx={420} cy={420} s={1.1} o={ease(f, 0, 8)} />
        {range(8).map((i) => (
          <Ball key={i} cx={760 + 140 * i} cy={420} r={55} k={ORDER[i]} s={ease(f, 2 + i * 2, 8)} />
        ))}
        <g opacity={ease(f, at(scene, 0, 0.3), 10)}>
          <line x1={900} y1={355} x2={900} y2={318} stroke={PUR} strokeWidth={6} />
          <line x1={1320} y1={355} x2={1320} y2={318} stroke={PUR} strokeWidth={6} />
        </g>
      </Stage>
      <Pill x={760} y={250} color={PUR} style={{ fontSize: 36, padding: '6px 24px', opacity: ease(f, at(scene, 0, 0.3), 10) }}>wait for blue</Pill>
      <Pill x={1160} y={250} color={PUR} style={{ fontSize: 36, padding: '6px 24px', opacity: ease(f, at(scene, 0, 0.55), 10) }}>wait for red</Pill>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 590, display: 'flex', justifyContent: 'center', ...fadeUp(f, row) }}>
        <div style={{ position: 'relative', whiteSpace: 'nowrap' }}>
          <Tex tex={T`\text{red wait}+\text{blue wait}=\dfrac92\,?`} size={88} />
          {strike > 0 && <div style={{ position: 'absolute', left: 0, top: '52%', height: 12, width: `${strike * 100}%`, background: RED, borderRadius: 6 }} />}
        </div>
      </div>
      {stamp > 0 && (
        <div style={{ position: 'absolute', left: 1330, top: 470 + 0, transform: `scale(${stamp}) rotate(-8deg)`, border: `8px solid ${RED}`, color: RED, borderRadius: 18, padding: '4px 26px', fontSize: 64, fontWeight: 900, whiteSpace: 'nowrap', background: 'rgba(255,255,255,0.9)', display: 'none' }}>✗ trap</div>
      )}
      {stamp > 0 && (
        <div style={{ position: 'absolute', left: 1560, top: 560, transform: `scale(${stamp}) rotate(-8deg)`, border: `8px solid ${RED}`, color: RED, borderRadius: 18, padding: '4px 26px', fontSize: 64, fontWeight: 900, whiteSpace: 'nowrap', background: 'rgba(255,255,255,0.9)' }}>✗ trap</div>
      )}
    </>
  );
};

// ---------- question ----------
const QTEXT = ['A bag holds 3 red, 3 blue and 2 green balls.', 'Balls are drawn one at a time, without putting any back.'];
const BAGBALLS: [number, number, string][] = [
  [1410, 420, 'R'], [1480, 420, 'R'], [1550, 420, 'R'],
  [1410, 490, 'B'], [1480, 490, 'B'], [1550, 490, 'B'],
  [1445, 560, 'G'], [1515, 560, 'G'],
];

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const act = (i: number) => (f >= at(scene, i, 0) && f < at(scene, i + 1, 0) ? C.violetSoft : 'transparent');
  const grp = (k: string) => (k === 'R' ? 0.35 : k === 'B' ? 0.6 : 0.85);
  const lift = at(scene, 1, 0.35);
  return (
    <>
      <Card x={90} y={100} w={1060} h={540} o={ease(f, 0, 12)} />
      <div style={{ position: 'absolute', left: 120, top: 125, width: 1000, fontSize: 44, fontWeight: 700, lineHeight: 1.3, ...fadeUp(f, 0) }}>
        <div style={{ padding: '10px 20px', borderRadius: 16, background: act(0) }}>{QTEXT[0]}</div>
        <div style={{ padding: '10px 20px', borderRadius: 16, background: act(1), marginTop: 8 }}>{QTEXT[1]}</div>
        <div style={{ padding: '10px 20px', borderRadius: 16, background: act(2), marginTop: 8 }}>
          What is the expected number of draws until{' '}
          <Mark on={at(scene, 2, 0.45)}>at least one red</Mark> ball and <Mark on={at(scene, 2, 0.7)}>at least one blue</Mark> ball are out?
        </div>
      </div>
      <Stage>
        <Bag cx={1480} cy={380} s={1.4} o={ease(f, 2, 10)} />
        {BAGBALLS.map(([x, y, k], i) => {
          const s = ease(f, at(scene, 0, grp(k) + (i % 3) * 0.04), 8);
          const gone = i === 0 && f >= lift ? 0 : 1;
          return <Ball key={i} cx={x} cy={y} r={34} k={k} s={s * gone} />;
        })}
        {f >= at(scene, 1, 0) && <rect x={1600} y={640} width={100} height={100} rx={18} fill="none" stroke={PUR} strokeWidth={6} strokeDasharray="14 10" opacity={ease(f, at(scene, 1, 0), 10)} />}
        {f >= lift && <Ball cx={1650} cy={690} r={38} k="R" s={pop(f, lift)} />}
      </Stage>
      <Text x={1330} y={740} w={540} size={40} weight={800} color={RED} style={{ opacity: ease(f, at(scene, 1, 0.55), 10), whiteSpace: 'nowrap' }}>no putting back</Text>
      <Choices x={130} y={690} start={(i) => (i < 3 ? at(scene, 3, 0.25 + i * 0.25) : at(scene, 4, 0.2 + (i - 3) * 0.3))} items={choiceItems} />
    </>
  );
};

// ---------- asked ----------
const EX = ['RGBBGRRB', 'BRGRGBBR', 'GGRBRBRB'];
const RX = (i: number) => 380 + 160 * i;

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const exO = ease(f, 8, 10) * fadeTo(f, at(scene, 1, 0), 0, 10) * 0.45;
  const dim = ease(f, at(scene, 1, 0.15), 12);
  const stop = ease(f, at(scene, 1, 0.55), 12);
  const a3 = (t: number) => ease(f, at(scene, 2, t), 10);
  return (
    <>
      <Pill x={560} y={110} color={PUR} style={fu(f, 4)}>expected = average over many shuffles</Pill>
      <Stage>
        {EX.map((r, j) => range(8).map((i) => <Ball key={j + '-' + i} cx={RX(i)} cy={590 + j * 85} r={30} k={r[i]} o={exO} />))}
        {range(8).map((i) => (
          <Ball key={i} cx={RX(i)} cy={420} r={55} k={ORDER[i]} o={ORDER[i] === 'G' ? 1 - 0.6 * dim : 1} />
        ))}
        <g opacity={stop}>
          <line x1={RX(4) + 80} y1={330} x2={RX(4) + 80} y2={510} stroke={PUR} strokeWidth={10} strokeLinecap="round" />
        </g>
        {/* L3 arrows */}
        <g opacity={a3(0.05)}>
          <line x1={RX(1)} y1={600} x2={RX(1)} y2={492} stroke={BLUE} strokeWidth={7} strokeLinecap="round" />
          <path d={`M ${RX(1)} 484 l -14 24 M ${RX(1)} 484 l 14 24`} stroke={BLUE} strokeWidth={7} strokeLinecap="round" fill="none" />
        </g>
        <g opacity={a3(0.3)}>
          <line x1={RX(4)} y1={600} x2={RX(4)} y2={492} stroke={RED} strokeWidth={7} strokeLinecap="round" />
          <path d={`M ${RX(4)} 484 l -14 24 M ${RX(4)} 484 l 14 24`} stroke={RED} strokeWidth={7} strokeLinecap="round" fill="none" />
        </g>
        <Ring cx={RX(4)} cy={420} r={70} o={a3(0.65)} w={10} />
      </Stage>
      <Pill x={RX(4) + 80 - 175} y={252} color={PUR} style={{ opacity: stop, fontSize: 38, padding: '6px 22px', whiteSpace: 'nowrap', width: 350, textAlign: 'center' }}>both colors out</Pill>
      <Text x={RX(1) - 190} y={610} w={380} size={44} weight={900} color={BLUE} align="center" style={{ opacity: a3(0.05), whiteSpace: 'nowrap' }}>first blue: ball 2</Text>
      <Text x={RX(4) - 190} y={610} w={380} size={44} weight={900} color={RED} align="center" style={{ opacity: a3(0.3), whiteSpace: 'nowrap' }}>first red: ball 5</Text>
      <Text x={960} y={720} w={1500} size={60} weight={900} color={PUR} align="center" style={{ opacity: a3(0.65), whiteSpace: 'nowrap' }}>stop = the LATER one</Text>
    </>
  );
};

// ---------- pause ----------
const makePause = (prompt: React.ReactNode[], withChoices: boolean): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      {prompt.map((p, i) => (
        <Text key={i} x={110} y={130 + i * 160} w={1100} size={50} weight={700} style={fadeUp(f, 6 + i * 4)}>{p}</Text>
      ))}
      {withChoices && <Choices x={110} y={640} start={() => 8} items={choiceItems} />}
      <Countdown scene={scene} seconds={5} x={1560} y={470} tick={TICK} />
    </>
  );
};

const Try1 = makePause(
  [
    'A bag: 3 red, 3 blue, 2 green. Draw one at a time, no putting back.',
    <>Expected draws until at least one <b style={{ color: RED }}>red</b> AND one <b style={{ color: BLUE }}>blue</b> are out?</>,
  ],
  true,
);

// ---------- sol1-rb ----------
const SX = (i: number) => 460 + 170 * i;

const Sol1Rb: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const rowX = (i: number) => 460 + 170 * i;
  const ghost = ease(f, at(scene, 0, 0.2), 10) * fadeTo(f, at(scene, 1, 0), 0, 10);
  const row8 = fadeTo(f, at(scene, 1, 0), 0, 8);
  const slots = ease(f, at(scene, 1, 0.1), 10);
  const l = (i: number, t = 0) => f >= at(scene, i, t);
  // slot colours, changing one ball at a time
  let s: (string | null)[] = [null, null, null, null, null, null];
  if (l(2, 0.3)) s[0] = 'R';
  if (l(3, 0.3)) s[1] = 'B';
  if (l(4, 0.15)) s[1] = 'R';
  if (l(4, 0.45)) s[2] = 'B';
  if (l(5, 0.15)) s[2] = 'R';
  if (l(5, 0.4)) s[3] = 'B';
  const tree = fadeTo(f, at(scene, 6, 0), 0, 10);
  const stage1 = fadeTo(f, at(scene, 6, 0), 0, 10);
  const e = (i: number, t = 0, d = 12) => ease(f, at(scene, i, t), d);
  const line = (x1: number, y1: number, x2: number, y2: number, p: number) => (
    <line x1={x1} y1={y1} x2={x1 + (x2 - x1) * p} y2={y1 + (y2 - y1) * p} stroke={C.ink} strokeWidth={6} strokeLinecap="round" opacity={p > 0 ? 1 : 0} />
  );
  return (
    <>
      <Stage>
        <g opacity={stage1}>
          {range(8).map((i) => {
            const k = ORDER[i];
            const o = k === 'G' ? ghost : row8;
            return k === 'G' ? <Ring key={i} cx={rowX(i)} cy={300} r={55} color={GRN} o={ghost * 0.9} w={5} /> : <Ball key={i} cx={rowX(i)} cy={300} r={55} k={k} o={o} />;
          })}
          {range(8).map((i) => ORDER[i] === 'G' && <Ball key={'g' + i} cx={rowX(i)} cy={300} r={55} k="G" o={fadeTo(f, at(scene, 0, 0.1), 0, 14) * row8} />)}
          {range(6).map((i) => (
            <g key={'s' + i} opacity={slots}>
              <rect x={SX(i) - 55} y={245} width={110} height={110} rx={55} fill={s[i] ? 'none' : C.card} stroke={C.line} strokeWidth={6} />
              {s[i] && <Ball cx={SX(i)} cy={300} r={55} k={s[i]!} />}
            </g>
          ))}
        </g>
        {/* tree */}
        <g opacity={tree}>
          {line(330, 560, 620, 450, e(3, 0, 12))}
          {line(330, 560, 620, 600, e(4, 0, 12))}
          {line(670, 600, 940, 560, e(4, 0.25, 12))}
          {line(670, 600, 940, 730, e(5, 0, 12))}
          {l(3) && <Ball cx={300} cy={560} r={30} k="R" s={e(3, 0, 8)} />}
          {l(3) && <Ball cx={650} cy={450} r={30} k="B" s={e(3, 0.1, 8)} />}
          {l(4) && <Ball cx={650} cy={600} r={30} k="R" s={e(4, 0, 8)} />}
          {l(4, 0.25) && <Ball cx={960} cy={560} r={30} k="B" s={e(4, 0.3, 8)} />}
          {l(5) && <Ball cx={960} cy={730} r={30} k="R" s={e(5, 0.1, 8)} />}
        </g>
      </Stage>
      <div style={{ opacity: stage1 }}>
        <Text x={460} y={150} w={700} size={46} weight={900} color={C.muted} style={{ opacity: slots }}>3 red + 3 blue</Text>
        <Text x={1100} y={150} w={780} size={40} weight={800} color={PUR} style={{ opacity: e(2, 0.35, 10), whiteSpace: 'nowrap' }}>blue first: same, colors swapped</Text>
      </div>
      <div style={{ opacity: tree }}>
        <TxC x={420} y={385} tex={T`\dfrac35`} size={52} color={BLUE} o={e(3, 0.2, 10)} />
        <Tx x={720} y={395} tex={T`\text{stop at }2:\ \dfrac35`} size={56} style={fu(f, at(scene, 3, 0.5))} />
        <Text x={1190} y={420} w={700} size={40} weight={800} color={C.muted} style={{ opacity: e(3, 0.35, 10), whiteSpace: 'nowrap' }}>3 of 5 left are blue</Text>
        <TxC x={440} y={600} tex={T`\dfrac25`} size={52} color={RED} o={e(4, 0.1, 10)} />
        <TxC x={885} y={592} tex={T`\dfrac34`} size={48} color={BLUE} o={e(4, 0.4, 10)} />
        <Tx x={1010} y={515} tex={T`\text{stop at }3:\ \dfrac25\times\dfrac34=\dfrac3{10}`} size={52} style={fu(f, at(scene, 4, 0.6))} />
        <Text x={745} y={705} w={200} size={40} weight={800} color={C.muted} style={{ opacity: e(5, 0.1, 10), whiteSpace: 'nowrap' }}>else</Text>
        <Tx x={1010} y={690} tex={T`\text{stop at }4:\ \dfrac1{10}`} size={56} style={fu(f, at(scene, 5, 0.45))} />
      </div>
      {/* average row */}
      <Tx x={150} y={190} tex={T`\text{average stop}=2\cdot\dfrac35+3\cdot\dfrac3{10}`} size={64} style={fu(f, at(scene, 6, 0.15))} />
      <Tx x={560} y={380} tex={T`+\,4\cdot\dfrac1{10}`} size={64} style={fu(f, at(scene, 7, 0.1))} />
      <Tx x={900} y={380} tex={T`=\dfrac52`} size={72} color={C.primary} style={fu(f, at(scene, 7, 0.6))} />
      <Pill x={560} y={570} color={PUR} style={fu(f, at(scene, 7, 0.75))}>(reds and blues only)</Pill>
    </>
  );
};

// ---------- sol1-greens ----------
const GX = (i: number) => 305 + 190 * i;
const BX = (i: number) => 400 + 190 * i;
const RB = 'RBRBRB';

const Sol1Greens: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const e = (i: number, t = 0, d = 12) => ease(f, at(scene, i, t), d);
  const hop = Math.min(6, Math.max(0, Math.floor(((f - at(scene, 1, 0.05)) / (at(scene, 1, 0.8) - at(scene, 1, 0.05))) * 7)));
  const hopOn = f >= at(scene, 1, 0.05);
  const hopO = hopOn ? fadeTo(f, at(scene, 2, 0), 0, 8) : 0;
  const glow = e(2, 0.5, 12);
  const left = fadeTo(f, at(scene, 6, 0), 0, 10);
  return (
    <>
      <Stage>
        {range(6).map((i) => <Ball key={i} cx={BX(i)} cy={330} r={50} k={RB[i]} s={e(0, 0.05 + i * 0.05, 8)} />)}
        {range(7).map((i) => {
          const g = i < 2 ? glow : 0;
          return (
            <g key={i} opacity={e(0, 0.5 + i * 0.05, 8)}>
              <rect x={GX(i) - 28} y={255} width={56} height={150} rx={20} fill={PUR} fillOpacity={0.10 + 0.22 * g} stroke={PUR} strokeWidth={4 + 4 * g} strokeDasharray={g > 0.5 ? undefined : '10 8'} />
              <text x={GX(i)} y={440} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={48} fill={PUR}>{i + 1}</text>
            </g>
          );
        })}
        {hopOn && range(hop).map((i) => <Ball key={'gh' + i} cx={GX(i)} cy={215} r={34} k="G" o={0.22 * hopO} />)}
        {hopOn && <Ball cx={GX(hop)} cy={215} r={34} k="G" o={hopO} />}
      </Stage>
      <Text x={GX(0) - 20} y={500} w={800} size={56} weight={900} color={PUR} style={{ opacity: e(1, 0.7, 10) * left * fadeTo(f, at(scene, 2, 0), 0, 8), whiteSpace: 'nowrap' }}>each gap: </Text>
      <Tx x={GX(0) + 270} y={490} tex={T`\dfrac17`} size={64} color={PUR} style={{ opacity: e(1, 0.7, 10) * fadeTo(f, at(scene, 2, 0), 0, 8) }} />
      {f >= at(scene, 2, 0.1) && (
        <Pill x={BX(1) - 70} y={150} color={PUR} style={{ opacity: e(2, 0.1, 10), fontSize: 38, padding: '6px 24px' }}>STOP</Pill>
      )}
      <div style={{ opacity: left }}>
        <Tx x={110} y={560} tex={T`\text{each green in front: }\dfrac27`} size={56} style={fu(f, at(scene, 3, 0.05))} />
        <Tx x={110} y={690} tex={T`2\times\dfrac27=\dfrac47\ \text{on average}`} size={56} style={fu(f, at(scene, 3, 0.45))} />
      </div>
      {/* table */}
      <Tx x={980} y={450} tex={T`\text{stop at }2:\ 2+\dfrac47=\dfrac{18}7`} size={44} style={fu(f, at(scene, 4, 0.2))} />
      <Tx x={980} y={590} tex={T`\text{stop at }3:\ 3+\dfrac67=\dfrac{27}7`} size={44} style={fu(f, at(scene, 5, 0.1))} />
      <Tx x={980} y={730} tex={T`\text{stop at }4:\ 4+\dfrac87=\dfrac{36}7`} size={44} style={fu(f, at(scene, 5, 0.5))} />
      <Tx x={1600} y={450} tex={T`=\dfrac97\times2`} size={44} color={PUR} style={fu(f, at(scene, 6, 0.0))} />
      <Tx x={1600} y={590} tex={T`=\dfrac97\times3`} size={44} color={PUR} style={fu(f, at(scene, 6, 0.1))} />
      <Tx x={1600} y={730} tex={T`=\dfrac97\times4`} size={44} color={PUR} style={fu(f, at(scene, 6, 0.2))} />
      <Tx x={110} y={510} tex={T`\text{answer}=\dfrac97\times\dfrac52`} size={64} style={fu(f, at(scene, 6, 0.5))} />
      <Tx x={110} y={650} tex={T`=\dfrac{45}{14}`} size={80} color={C.green} style={fu(f, at(scene, 7, 0.1))} />
      <Answer x={700} y={745} value="C" start={at(scene, 7, 0.92)} chime={CHIME} />
    </>
  );
};

// ---------- sol2-trick ----------
const TX8 = (i: number) => 300 + 170 * i;
const Sol2Trick: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const e = (i: number, t = 0, d = 12) => ease(f, at(scene, i, t), d);
  const rows = fadeTo(f, at(scene, 3, 0), 0, 10);
  return (
    <>
      <Stage>
        {range(8).map((i) => <Ball key={i} cx={TX8(i)} cy={330} r={55} k={ORDER[i]} s={e(0, 0.1 + i * 0.05, 8)} />)}
        <Ring cx={TX8(1)} cy={330} r={70} color={BLUE} o={e(1, 0.1, 10)} w={8} />
        <Ring cx={TX8(4)} cy={330} r={70} color={RED} o={e(1, 0.5, 10)} w={8} />
        <g fontFamily={NUNITO} fontWeight={900} fontSize={44} textAnchor="middle" fill={C.muted}>
          {range(8).map((i) => <text key={i} x={TX8(i)} y={225} opacity={e(0, 0.3 + i * 0.04, 8)}>{i + 1}</text>)}
        </g>
      </Stage>
      <Text x={TX8(1) - 180} y={420} w={360} size={44} weight={900} color={BLUE} align="center" style={{ opacity: e(1, 0.1, 10), whiteSpace: 'nowrap' }}>first blue = 2</Text>
      <Text x={TX8(4) - 180} y={420} w={360} size={44} weight={900} color={RED} align="center" style={{ opacity: e(1, 0.5, 10), whiteSpace: 'nowrap' }}>first red = 5</Text>
      <div style={{ opacity: rows }}>
        <Tx x={300} y={520} tex={T`\text{later}+\text{earlier}=5+2=\color{#7b61ff}{7}`} size={56} style={fu(f, at(scene, 2, 0.1))} />
        <Tx x={300} y={650} tex={T`\text{red}+\text{blue}=5+2=\color{#7b61ff}{7}`} size={56} style={fu(f, at(scene, 2, 0.45))} />
      </div>
      <Card x={160} y={520} w={1600} h={140} o={e(3, 0.1, 12)} border={PUR} />
      <TxC x={960} y={555} tex={T`\text{later}=\text{first red}+\text{first blue}-\text{earlier}`} size={60} o={e(3, 0.15, 12)} />
      <Tx x={300} y={700} tex={T`\text{avg later}=\text{avg red}+\text{avg blue}-\text{avg earlier}`} size={52} style={fu(f, at(scene, 4, 0.2))} />
    </>
  );
};

// ---------- sol2-gap ----------
const GP = 'OORORO' + 'OR';
const Sol2Gap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const e = (i: number, t = 0, d = 12) => ease(f, at(scene, i, t), d);
  const l = (i: number, t = 0) => f >= at(scene, i, t);
  // row recolour at line 5: one ball at a time
  const recolor = (i: number) => l(4, 0.05 + i * 0.04);
  const kind = (i: number) => (recolor(i) ? (ORDER[i] === 'G' ? 'O' : ORDER[i]) : GP[i]);
  const bracket = fadeTo(f, at(scene, 4, 0), 0, 10);
  const lower = fadeTo(f, at(scene, 4, 0), 0, 10);
  const brackets: [number, number, string][] = [[0, 1, '2'], [3, 3, '1'], [5, 6, '2'], [7.5, 7.5, '0']];
  // mini row states: R O R R -> O R R R
  const mini = l(1, 0.65) ? 'ORRR' : 'RORR';
  const lowerF = fadeTo(f, at(scene, 5, 0), 0, 10);
  const specE = e(4, 0.35, 10) * lowerF;
  return (
    <>
      <Stage>
        {range(8).map((i) => <Ball key={i} cx={TX8(i)} cy={300} r={55} k={kind(i)} s={e(0, 0.05 + i * 0.04, 8)} />)}
        <Ring cx={TX8(0)} cy={300} r={70} o={e(1, 0.05, 10) * lower} w={8} />
        <g opacity={bracket * e(0, 0.5, 12)}>
          {brackets.map(([a, b, n], k) => {
            const x1 = TX8(a) - 55, x2 = TX8(b) + 55;
            return a === 7.5 ? (
              <path key={k} d={`M ${TX8(7) + 90} 380 v 24 v -24`} stroke={PUR} strokeWidth={8} fill="none" strokeLinecap="round" />
            ) : (
              <path key={k} d={`M ${x1} 385 v 20 H ${x2} v -20`} stroke={PUR} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
            );
          })}
        </g>
        <g opacity={bracket * e(0, 0.5, 12)} fontFamily={NUNITO} fontWeight={900} fontSize={52} textAnchor="middle" fill={PUR}>
          {brackets.map(([a, b, n], k) => <text key={k} x={a === 7.5 ? TX8(7) + 90 : (TX8(a) + TX8(b)) / 2} y={470}>{n}</text>)}
        </g>
        <g opacity={e(1, 0.15, 10) * lower}>
          {range(4).map((i) => <Ball key={i} cx={1180 + 110 * i} cy={650} r={38} k={mini[i] === 'O' ? 'O' : 'R'} />)}
          <Ring cx={1180 + 110 * mini.indexOf('O')} cy={650} r={50} w={6} />
        </g>
      </Stage>
      <div style={{ opacity: lower }}>
        <Text x={1100} y={515} w={600} size={40} weight={800} color={C.muted} style={{ opacity: e(1, 0.15, 10), whiteSpace: 'nowrap' }}>one other ball + 3 reds</Text>
        <Tx x={1180} y={695} tex={T`\text{first: }\dfrac14`} size={56} color={PUR} style={fu(f, at(scene, 1, 0.8))} />
        <Tx x={110} y={497} tex={T`5\times\dfrac14=\dfrac54\ \text{before the first red}`} size={44} style={{ ...fu(f, at(scene, 2, 0.15)), opacity: fu(f, at(scene, 2, 0.15)).opacity as number * fadeTo(f, at(scene, 4, 0), 0, 8) }} />
        <Tx x={110} y={617} tex={T`\text{first red: }1+\dfrac54=\dfrac94`} size={44} style={fu(f, at(scene, 3, 0.05))} />
        <Tx x={110} y={735} tex={T`\text{first blue: }\dfrac94`} size={44} color={BLUE} style={fu(f, at(scene, 3, 0.55))} />
      </div>
      <Pill x={TX8(1) - 150} y={400} color={PUR} style={{ opacity: specE, fontSize: 38, padding: '6px 24px', whiteSpace: 'nowrap' }}>first red-or-blue</Pill>
      <Tx x={110} y={540} tex={T`\text{each green first among 7: }\dfrac17`} size={52} style={fu(f, at(scene, 5, 0.1), fadeTo(f, at(scene, 6, 0), 0, 8))} />
      <Tx x={110} y={670} tex={T`1+2\times\dfrac17=\dfrac97`} size={64} color={PUR} style={fu(f, at(scene, 5, 0.55), fadeTo(f, at(scene, 6, 0), 0, 8))} />
      <Card x={160} y={490} w={1600} h={190} o={e(6, 0.1, 12)} border={PUR} />
      <TxC x={960} y={520} tex={T`\text{first special: }\dfrac{9}{g+1}\text{ on average}`} size={62} o={e(6, 0.15, 12)} />
      <Text x={160} y={430} w={900} size={40} weight={800} color={C.muted} style={{ opacity: e(6, 0.15, 12), whiteSpace: 'nowrap' }}>8 balls, g special</Text>
      <Tx x={300} y={710} tex={T`g=3:\ \dfrac94`} size={56} color={PUR} style={fu(f, at(scene, 6, 0.5))} />
      <Tx x={1000} y={710} tex={T`g=6:\ \dfrac97`} size={56} color={PUR} style={fu(f, at(scene, 6, 0.7))} />
    </>
  );
};

// ---------- sol2-answer ----------
const Sol2Answer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const e = (i: number, t = 0, d = 12) => ease(f, at(scene, i, t), d);
  return (
    <>
      <TxC x={960} y={50} tex={T`\dfrac94+\dfrac94-\dfrac97`} size={84} o={e(0, 0.15, 12)} />
      <TxC x={960} y={270} tex={T`=\dfrac{63}{14}-\dfrac{18}{14}=\dfrac{45}{14}`} size={72} o={e(1, 0.15, 12)} color={C.ink} />
      <Card x={140} y={470} w={760} h={190} o={e(2, 0.05, 12)} />
      <Card x={1020} y={470} w={760} h={190} o={e(2, 0.3, 12)} />
      <Text x={520} y={485} w={720} size={42} weight={800} color={C.muted} align="center" style={{ opacity: e(2, 0.05, 12) }}>ignore the greens</Text>
      <TxC x={520} y={550} tex={T`\to\dfrac{45}{14}`} size={64} color={C.green} o={e(2, 0.1, 12)} />
      <Text x={1400} y={485} w={720} size={42} weight={800} color={C.muted} align="center" style={{ opacity: e(2, 0.3, 12) }}>later = sum − earlier</Text>
      <TxC x={1400} y={550} tex={T`\to\dfrac{45}{14}`} size={64} color={C.green} o={e(2, 0.35, 12)} />
      <Check x={820} y={690} start={at(scene, 2, 0.45)}>same answer!</Check>
      <Pill x={420} y={760} color={PUR} style={fu(f, at(scene, 2, 0.65))}>waiting for the LATER of two things? use this</Pill>
    </>
  );
};

// ---------- traps ----------
const XGlyph: React.FC<{ x: number; y: number; o: number }> = ({ x, y, o }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: 64, height: 64, borderRadius: '50%', background: RED, color: '#fff', fontSize: 44, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: o }}>✗</div>
);

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const e = (i: number, t = 0, d = 12) => ease(f, at(scene, i, t), d);
  const cardsO = fadeTo(f, at(scene, 5, 0), 0, 10);
  const nl = (v: number) => 300 + (v - 1) * 350;
  const pts: [number, string, string, string][] = [[9 / 4, T`\dfrac94`, 'B', C.ink], [45 / 14, T`\dfrac{45}{14}`, 'C', C.green], [9 / 2, T`\dfrac92`, 'E', C.ink]];
  const bx = (i: number) => 560 + 90 * i;
  return (
    <>
      <div style={{ opacity: cardsO }}>
        {/* E */}
        <Card x={90} y={92} w={1740} h={372} o={e(0, 0, 12)} border={RED} />
        <Text x={125} y={112} w={100} size={44} weight={900} color={C.muted} style={{ opacity: e(0, 0, 12) }}>E</Text>
        <XGlyph x={1730} y={107} o={e(0, 0.5, 10)} />
        <TxC x={760} y={105} tex={T`\dfrac94+\dfrac94=\dfrac92`} size={72} o={e(0, 0.15, 12)} />
        <Stage>
          {range(8).map((i) => <Ball key={i} cx={bx(i)} cy={352} r={34} k={ORDER[i]} o={e(1, 0.1, 10)} />)}
          <g opacity={e(1, 0.4, 10)} stroke={PUR} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round">
            <path d={`M ${bx(0) - 38} 304 v -18 H ${bx(1) + 38} v 18`} />
            <path d={`M ${bx(0) - 38} 400 v 18 H ${bx(1) + 38} v -18`} />
          </g>
        </Stage>
        <Text x={1340} y={245} w={480} size={40} weight={800} color={PUR} style={{ opacity: e(1, 0.45, 10), whiteSpace: 'nowrap' }}>counted in both waits</Text>
        <Tx x={1340} y={300} tex={T`\text{fix: }-\dfrac97`} size={52} color={PUR} style={fu(f, at(scene, 1, 0.65))} />
        {/* A B D */}
        <Card x={90} y={485} w={560} h={350} o={e(2, 0, 12)} border={RED} />
        <XGlyph x={570} y={500} o={e(2, 0.3, 10)} />
        <Text x={120} y={500} w={100} size={44} weight={900} color={C.muted} style={{ opacity: e(2, 0, 12) }}>A</Text>
        <Tx x={240} y={505} tex={T`\dfrac97`} size={64} style={fu(f, at(scene, 2, 0.1))} />
        <Text x={120} y={680} w={500} size={40} weight={800} style={{ opacity: e(2, 0.3, 10) }}>= first red OR blue</Text>
        <Text x={120} y={735} w={500} size={40} weight={800} color={RED} style={{ opacity: e(2, 0.5, 10) }}>only one color</Text>

        <Card x={680} y={485} w={560} h={350} o={e(3, 0, 12)} border={RED} />
        <XGlyph x={1160} y={500} o={e(3, 0.3, 10)} />
        <Text x={710} y={500} w={100} size={44} weight={900} color={C.muted} style={{ opacity: e(3, 0, 12) }}>B</Text>
        <Tx x={830} y={505} tex={T`\dfrac94`} size={64} style={fu(f, at(scene, 3, 0.1))} />
        <Text x={710} y={680} w={500} size={40} weight={800} style={{ opacity: e(3, 0.3, 10) }}>= first red only</Text>
        <Text x={710} y={735} w={500} size={40} weight={800} color={RED} style={{ opacity: e(3, 0.5, 10) }}>blue may be missing</Text>

        <Card x={1270} y={485} w={560} h={350} o={e(4, 0, 12)} border={RED} />
        <XGlyph x={1750} y={500} o={e(4, 0.3, 10)} />
        <Text x={1300} y={500} w={100} size={44} weight={900} color={C.muted} style={{ opacity: e(4, 0, 12) }}>D</Text>
        <Tx x={1410} y={505} tex={T`\dfrac{18}5`} size={64} style={fu(f, at(scene, 4, 0.1))} />
        <Text x={1300} y={655} w={520} size={36} weight={800} color={RED} style={{ opacity: e(4, 0.3, 10) }}>no correct step gives this</Text>
        <Tx x={1300} y={705} tex={T`\text{both: }\dfrac{45}{14}`} size={44} color={C.green} style={fu(f, at(scene, 4, 0.55))} />
      </div>
      {/* number line */}
      <Stage>
        <g opacity={e(5, 0.05, 12)}>
          <line x1={nl(1)} y1={650} x2={nl(5)} y2={650} stroke={C.ink} strokeWidth={8} strokeLinecap="round" />
          {[1, 2, 3, 4, 5].map((v) => (
            <g key={v}>
              <line x1={nl(v)} y1={635} x2={nl(v)} y2={665} stroke={C.ink} strokeWidth={6} />
              <text x={nl(v)} y={725} textAnchor="middle" fontFamily={NUNITO} fontWeight={800} fontSize={48} fill={C.muted}>{v}</text>
            </g>
          ))}
        </g>
        {pts.map(([v, , , col], i) => (
          <g key={i} opacity={e(5, 0.2 + i * 0.2, 10)}>
            <line x1={nl(v)} y1={650} x2={nl(v)} y2={560} stroke={col} strokeWidth={6} />
            <circle cx={nl(v)} cy={650} r={i === 1 ? 20 : 14} fill={col} />
          </g>
        ))}
      </Stage>
      {pts.map(([v, tex, , col], i) => (
        <TxC key={i} x={nl(v)} y={390} tex={tex} size={64} color={col} o={e(5, 0.2 + i * 0.2, 10)} />
      ))}
    </>
  );
};

// ---------- variant ----------
const VBALLS: [number, number, string][] = [
  [1430, 430, 'R'], [1510, 430, 'R'],
  [1390, 505, 'B'], [1470, 505, 'B'], [1550, 505, 'B'],
  [1470, 575, 'G'],
];
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const act = (i: number) => (f >= at(scene, i, 0) && f < at(scene, i + 1, 0) ? C.violetSoft : 'transparent');
  return (
    <>
      <Card x={90} y={150} w={1060} h={420} o={ease(f, 0, 12)} />
      <div style={{ position: 'absolute', left: 120, top: 180, width: 1000, fontSize: 48, fontWeight: 700, lineHeight: 1.3, ...fadeUp(f, 0) }}>
        <div style={{ padding: '10px 20px', borderRadius: 16, background: act(0) }}>
          <b style={{ color: RED }}>2 red</b>, <b style={{ color: BLUE }}>3 blue</b>, <b style={{ color: GRN }}>1 green</b>.
        </div>
        <div style={{ padding: '10px 20px', borderRadius: 16, background: act(1), marginTop: 10 }}>Expected draws until at least one red AND one blue are out?</div>
      </div>
      <Stage>
        <Bag cx={1480} cy={400} s={1.4} />
        {VBALLS.map(([x, y, k], i) => <Ball key={i} cx={x} cy={y} r={34} k={k} s={ease(f, at(scene, 0, 0.3 + i * 0.1), 8)} />)}
      </Stage>
    </>
  );
};

const Try2 = makePause(
  [
    <>A bag: <b style={{ color: RED }}>2 red</b>, <b style={{ color: BLUE }}>3 blue</b>, <b style={{ color: GRN }}>1 green</b>.</>,
    'Expected draws until at least one red AND one blue are out?',
  ],
  false,
);

// ---------- variant-sol ----------
const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const e = (i: number, t = 0, d = 12) => ease(f, at(scene, i, t), d);
  return (
    <>
      <Card x={160} y={98} w={1600} h={180} o={e(0, 0.1, 12)} border={PUR} />
      <TxC x={900} y={115} tex={T`\text{first special: }\dfrac{7}{g+1}\text{ on average}`} size={56} o={e(0, 0.15, 12)} />
      <Pill x={1480} y={165} color={PUR} style={{ ...fu(f, at(scene, 0, 0.5)), fontSize: 36, padding: '4px 22px' }}>6 balls</Pill>
      <Tx x={160} y={290} tex={T`\text{first red }(g=2):\ \dfrac73`} size={52} style={fu(f, at(scene, 1, 0.1))} />
      <Tx x={160} y={440} tex={T`\text{first blue }(g=3):\ \dfrac74`} size={52} color={BLUE} style={fu(f, at(scene, 1, 0.55))} />
      <Tx x={160} y={590} tex={T`\text{red-or-blue }(g=5):\ \dfrac76`} size={52} color={PUR} style={fu(f, at(scene, 2, 0.1))} />
      <Tx x={1080} y={320} tex={T`\dfrac73+\dfrac74-\dfrac76`} size={64} style={fu(f, at(scene, 3, 0.1))} />
      <Tx x={1000} y={530} tex={T`=\dfrac{28+21-14}{12}=\dfrac{35}{12}`} size={56} color={C.green} style={fu(f, at(scene, 4, 0.1))} />
      <Badge x={1380} y={745} value="35/12" start={at(scene, 4, 0.92)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const card = (y: number, tex: string, start: number) => (
    <div style={{ position: 'absolute', left: 0, right: 0, top: y, display: 'flex', justifyContent: 'center', whiteSpace: 'nowrap', ...fadeUp(f, start) }}>
      <div style={{ background: C.card, border: `6px solid ${PUR}`, borderRadius: 28, padding: '26px 56px', boxShadow: '0 8px 30px rgba(30,40,80,0.08)' }}>
        <Tex tex={tex} size={60} />
      </div>
    </div>
  );
  return (
    <>
      {card(170, T`\text{later}=\text{time}_1+\text{time}_2-\text{earlier}`, at(scene, 0, 0.15))}
      {card(400, T`\text{first of }g\text{ special among }N:\ \dfrac{N+1}{g+1}\text{ on average}`, at(scene, 1, 0.15))}
      <SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-rb': Sol1Rb,
  'sol1-greens': Sol1Greens,
  'sol2-trick': Sol2Trick,
  'sol2-gap': Sol2Gap,
  'sol2-answer': Sol2Answer,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the trap hook + an open bag spilling the 8 balls, no numbers, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Think', <span key="b">It&apos;s <span style={{ color: RED }}>9/2</span>?</span>]}>
    <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
      <Bag cx={340} cy={185} s={0.95} />
      {range(8).map((i) => {
        const row = i < 4 ? 0 : 1;
        const j = i % 4;
        return <Ball key={i} cx={(row ? 150 : 95) + 150 * j} cy={row ? 545 : 395} r={56} k={ORDER[i]} />;
      })}
    </svg>
  </ThumbFrame>
);

export type { Scene };
