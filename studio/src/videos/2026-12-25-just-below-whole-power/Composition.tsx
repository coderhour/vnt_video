import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { NUNITO } from '../../lib/fonts';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti } from '../../lib/ui';

export const SLUG = '2026-12-25-just-below-whole-power';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`);
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GRN = '#0cc281'; // big twin
const VIO = '#7b61ff'; // little twin
const DARK = '#333333'; // twin sum
const RED = C.red;
const AMB = C.amber;
const BLU = C.blue;
const MUTED = C.muted;
const R = String.raw;
const col = (c: string, s: string) => R`\textcolor{${c}}{${s}}`;
const BIG = R`(2+\sqrt3)`;
const LIT = R`(2-\sqrt3)`;

// ---------- timing ----------
/** Frame (scene-relative) of the phrase in line i, by character share of the spoken text. */
const cue = (scene: Scene, i: number, phrase: string, off = 4): number => {
  const t = scene.lines[i].text.replace(/<[^>]*>/g, '').toLowerCase();
  const k = t.indexOf(phrase.toLowerCase());
  return at(scene, i, Math.min(0.95, 0.02 + ((k < 0 ? 0.3 : k) / t.length) * 0.93)) + off;
};
const lineEnd = (scene: Scene, i: number) => scene.lines[i].from + scene.lines[i].frames - 6;

// ---------- pieces ----------
const FB: React.FC<{ x: number; y: number; start: number; end?: number; w?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end, w, center, children }) => {
  const f = useCurrentFrame();
  const e = ease(f, start, 12);
  const o = e * (end !== undefined ? fadeTo(f, end, 0, 10) : 1);
  if (o <= 0.001) return null;
  return (
    <div style={{ position: 'absolute', left: center && w ? x - w / 2 : x, top: y, width: w, textAlign: center ? 'center' : 'left', whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - e) * 18}px)` }}>
      {children}
    </div>
  );
};
const Txt: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; w?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end, size = 52, color = DARK, w, center, children }) => (
  <FB x={x} y={y} start={start} end={end} w={w} center={center}>
    <span style={{ fontSize: size, fontWeight: 800, color }}>{children}</span>
  </FB>
);
/** A Tex row; `center` centres it on x within width w. */
const TR: React.FC<{ x: number; y: number; tex: string; start: number; end?: number; size?: number; color?: string; w?: number; center?: boolean }> = ({ x, y, tex, start, end, size = 64, color, w = 1700, center }) => (
  <FB x={x} y={y} start={start} end={end} w={w} center={center}>
    <Tex tex={tex} size={size} color={color} />
  </FB>
);
const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; solid?: boolean; size?: number; children: React.ReactNode }> = ({ x, y, start, end, color = DARK, solid, size = 44, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 8) * (end !== undefined ? fadeTo(f, end, 0, 10) : 1);
  if (o <= 0.001) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o }}>
      <div style={{ transform: `scale(${pop(f, start)})`, transformOrigin: 'left center', background: solid ? color : C.card, border: `5px solid ${color}`, color: solid ? '#fff' : color, borderRadius: 999, padding: '4px 28px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 6px 20px rgba(30,40,80,0.08)' }}>{children}</div>
    </div>
  );
};
/** Card with a coloured frame around a Tex or text. */
const Card: React.FC<{ x: number; y: number; w: number; start: number; end?: number; color?: string; lit?: number; children: React.ReactNode }> = ({ x, y, w, start, end, color = GRN, lit = 0, children }) => {
  const f = useCurrentFrame();
  const g = lit > 0 ? ease(f, lit, 8) : 0;
  const pulse = g > 0 ? 1 + 0.04 * Math.sin(Math.min(1, (f - lit) / 22) * Math.PI) : 1;
  return (
    <FB x={x} y={y} start={start} end={end} w={w} center>
      <div style={{ boxSizing: 'border-box', width: w, background: C.card, borderRadius: 30, padding: '20px 24px', border: `${6 + g * 4}px solid ${g > 0.5 ? color : C.line}`, boxShadow: g > 0 ? `0 0 ${40 * g}px ${color}55` : '0 8px 30px rgba(30,40,80,0.07)', textAlign: 'center', transform: `scale(${pulse})` }}>{children}</div>
    </FB>
  );
};
const Box: React.FC<{ x: number; y: number; w: number; start: number; end?: number; color?: string; size?: number; children: React.ReactNode }> = ({ x, y, w, start, end, color = GRN, size = 50, children }) => (
  <FB x={x} y={y} start={start} end={end} w={w} center>
    <div style={{ boxSizing: 'border-box', width: w, background: C.card, borderRadius: 26, padding: '16px 36px', borderLeft: `14px solid ${color}`, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', fontSize: size, fontWeight: 900, color, textAlign: 'center' }}>{children}</div>
  </FB>
);
const Tick: React.FC<{ x: number; y: number; start: number; end?: number }> = ({ x, y, start, end }) => (
  <FB x={x} y={y} start={start} end={end}>
    <svg width={64} height={64} viewBox="0 0 54 54">
      <circle cx={27} cy={27} r={27} fill={C.green} />
      <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  </FB>
);
const Cross: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => (
  <FB x={x} y={y} start={start}>
    <svg width={64} height={64} viewBox="0 0 54 54">
      <circle cx={27} cy={27} r={27} fill={RED} />
      <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} strokeLinecap="round" />
    </svg>
  </FB>
);
const Chime: React.FC<{ at: number }> = ({ at: a }) => (
  <Sequence from={a} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const CH = ['1', '2', '3', '4', '5'];
/** The five choices. `hi` = index and colour; `dim` fades the others. */
const ChoiceRow: React.FC<{ y: number; start: number; end?: number; hi?: { i: number; color: string; at: number }; size?: number }> = ({ y, start, end, hi, size = 52 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {CH.map((v, i) => {
        const h = hi && hi.i === i ? ease(f, hi.at, 8) : 0;
        const c = h > 0.5 ? hi!.color : DARK;
        return (
          <FB key={i} x={170 + i * 320} y={y} start={start + i * 3} end={end}>
            <div style={{ background: h > 0.5 ? c : C.card, color: h > 0.5 ? '#fff' : DARK, border: `5px solid ${h > 0.5 ? c : C.line}`, borderRadius: 24, padding: '8px 34px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', transform: `scale(${1 + 0.06 * h})` }}>
              {'ABCDE'[i]} <span style={{ opacity: 0.9 }}>{v}</span>
            </div>
          </FB>
        );
      })}
    </>
  );
};

/** Digit boxes: "…" then grey blanks, the last one a green "?" and then a point and faint blanks. */
const DigitStrip: React.FC<{ x: number; y: number; start: number; end?: number; box?: number; red?: boolean; after?: boolean }> = ({ x, y, start, end, box = 84, red, after = true }) => {
  const cell = (key: string, mark?: boolean, faint?: boolean) => (
    <div key={key} style={{ width: mark ? box * 1.3 : box, height: mark ? box * 1.5 : box * 1.2, borderRadius: 16, background: faint ? '#f1f3f8' : '#e6e9f0', border: mark ? `7px solid ${red ? RED : GRN}` : `4px solid ${faint ? '#e9ecf3' : '#d3d8e3'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: box * 0.95, fontWeight: 900, color: red ? RED : GRN }}>
      {mark ? '?' : ''}
    </div>
  );
  return (
    <FB x={x} y={y} start={start} end={end}>
      <div style={{ display: 'flex', alignItems: 'flex-end', gap: 14 }}>
        <span style={{ fontSize: box, fontWeight: 900, color: MUTED, lineHeight: 1 }}>…</span>
        {[0, 1, 2, 3].map((i) => cell(`a${i}`))}
        {cell('q', true)}
        <span style={{ fontSize: box, fontWeight: 900, color: DARK, lineHeight: 1 }}>.</span>
        {after && [0, 1, 2].map((i) => cell(`b${i}`, false, true))}
      </div>
    </FB>
  );
};

/** Number line from `x0` to `x1` at height y; `dot` = x of the dot; labels under the ends. */
const NumLine: React.FC<{ y: number; x0: number; x1: number; dot: number; l0: string; l1: string; start: number; end?: number; dotLabel?: string; dotColor?: string; arrowAt?: number; arrowLabel?: string; gap?: string; x0Tex?: boolean }> = ({ y, x0, x1, dot, l0, l1, start, end, dotLabel, dotColor = GRN, arrowAt, arrowLabel, gap }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end !== undefined ? fadeTo(f, end, 0, 10) : 1);
  if (o <= 0.001) return null;
  const a = arrowAt !== undefined ? ease(f, arrowAt, 24) : 0;
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: o }}>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        <line x1={x0 - 40} y1={y} x2={x1 + 40} y2={y} stroke={MUTED} strokeWidth={8} strokeLinecap="round" />
        {[x0, x1].map((x) => <line key={x} x1={x} y1={y - 22} x2={x} y2={y + 22} stroke={DARK} strokeWidth={8} />)}
        {gap && <path d={`M ${dot + 14} ${y - 40} L ${dot + 14} ${y - 54} L ${x1} ${y - 54} L ${x1} ${y - 40}`} fill="none" stroke={VIO} strokeWidth={5} />}
        {a > 0 && (
          <>
            <path d={`M ${dot} ${y + 36} Q ${(dot + x0) / 2} ${y + 190} ${x0} ${y + 40}`} fill="none" stroke={BLU} strokeWidth={9} strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - a} />
            <polygon points={`${x0},${y + 38} ${x0 + 30},${y + 70} ${x0 + 52},${y + 28}`} fill={BLU} opacity={a > 0.95 ? 1 : 0} />
          </>
        )}
        <circle cx={dot} cy={y} r={20} fill={dotColor} stroke="#fff" strokeWidth={5} />
      </svg>
      <div style={{ position: 'absolute', left: x0 - 150, top: y + (arrowAt !== undefined ? 100 : 36), width: 300, textAlign: 'center', fontSize: 56, fontWeight: 900, color: DARK }}>{l0.startsWith('$') ? <Tex tex={l0.slice(1)} size={58} /> : l0}</div>
      <div style={{ position: 'absolute', left: x1 - 150, top: y + (arrowAt !== undefined ? 100 : 36), width: 300, textAlign: 'center', fontSize: 56, fontWeight: 900, color: DARK }}>{l1.startsWith('$') ? <Tex tex={l1.slice(1)} size={58} /> : l1}</div>
      {dotLabel && <div style={{ position: 'absolute', left: dot - 350, top: y - (gap ? 200 : 120), width: 700, textAlign: 'center', fontSize: 52, fontWeight: 900, color: dotColor }}>{dotLabel.startsWith('$') ? <Tex tex={dotLabel.slice(1)} size={56} color={dotColor} /> : dotLabel}</div>}
      {gap && <div style={{ position: 'absolute', left: dot - 100, top: y - 112, width: (x1 - dot) + 200, textAlign: 'center', fontSize: 46, fontWeight: 900, color: VIO }}>{gap}</div>}
      {arrowLabel && a > 0.6 && <div style={{ position: 'absolute', left: (dot + x0) / 2 - 200, top: y + 180, width: 400, textAlign: 'center', fontSize: 64, fontWeight: 900, color: BLU }}>{arrowLabel}</div>}
    </div>
  );
};

// ---------- scenes ----------
const QTEXT = 'What is the units digit of the greatest integer that is not larger than it?';
const BigPow = R`(2+\sqrt3)^{2024}`;

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const k = f >= s(1, 0.1) ? 1 : 0;
  const pl = (c: number) => (k ? 1 + 0.05 * Math.sin(Math.min(1, (f - s(1, 0.1)) / 20) * Math.PI) : 1) * (c ? 1 : 1);
  return (
    <>
      <Txt x={960} y={150} w={1500} center start={0} size={64}>Closer to a whole number?</Txt>
      <Card x={500} y={300} w={760} start={0} lit={cue(scene, 0, 'two plus root three', 0) + 4}>
        <div style={{ transform: `scale(${pl(1)})` }}><Tex tex={R`2+\sqrt3`} size={120} color={GRN} /></div>
      </Card>
      <Card x={1400} y={300} w={800} start={0} lit={cue(scene, 0, 'tenth power', 0)}>
        <div style={{ transform: `scale(${pl(1)})` }}><Tex tex={R`(2+\sqrt3)^{10}`} size={108} color={GRN} /></div>
      </Card>
      <Chip x={800} y={620} start={s(1, 0.05)} color={VIO} solid size={64}>Guess!</Chip>
    </>
  );
};

const QuestionBody: React.FC<{ scene: Scene; compact?: boolean; hl?: boolean }> = ({ scene, compact, hl }) => {
  const f = useCurrentFrame();
  const p = hl ? ease(f, cue(scene, 0, 'power', -4), 8) : 0;
  const u = hl ? ease(f, cue(scene, 1, 'units digit', 0), 8) : 0;
  const g = hl ? ease(f, cue(scene, 1, 'greatest', 0), 8) : 0;
  return (
    <>
      <FB x={960} y={compact ? 110 : 150} w={1500} center start={0}>
        <span style={{ display: 'inline-block', padding: '6px 40px', borderRadius: 28, border: `${p > 0.4 ? 7 : 0}px solid ${GRN}`, background: p > 0.4 ? 'rgba(12,194,129,0.1)' : 'transparent' }}>
          <Tex tex={BigPow} size={compact ? 108 : 150} color={GRN} />
        </span>
      </FB>
      <FB x={960} y={compact ? 270 : 420} w={1560} center start={0}>
        <div style={{ whiteSpace: 'normal', fontSize: 50, fontWeight: 800, lineHeight: 1.4, color: DARK }}>
          What is the{' '}
          <span style={{ background: u > 0.4 ? 'rgba(245,159,10,0.35)' : 'transparent', borderRadius: 10, padding: '0 8px' }}>units digit</span> of the{' '}
          <span style={{ background: g > 0.4 ? 'rgba(60,131,246,0.28)' : 'transparent', borderRadius: 10, padding: '0 8px' }}>greatest integer that is not larger than</span> it?
        </div>
      </FB>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => (
  <>
    <QuestionBody scene={scene} hl />
    <ChoiceRow y={650} start={2} />
    <Txt x={960} y={760} w={1400} center start={at(scene, 2, 0.1)} size={44} color={MUTED}>Hi, I'm Vantee!</Txt>
  </>
);

const Asked: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const L1 = s(1, 0);
  const x0 = 360;
  const x1 = 1560;
  const dot = x0 + 0.732 * (x1 - x0);
  return (
    <>
      <NumLine y={420} x0={x0} x1={x1} dot={dot} l0="3" l1="4" start={0} end={L1 - 2} dotLabel={R`$2+\sqrt3\approx3.73\ldots`} arrowAt={cue(scene, 0, 'greatest', 0)} arrowLabel="3" />
      <Txt x={960} y={150} w={1600} center start={L1} size={54}>Chop off the decimals</Txt>
      <FB x={960} y={250} w={1200} center start={L1 + 2} end={s(1, 0.35)}>
        <Tex tex={R`3.73\ldots`} size={110} />
      </FB>
      <FB x={960} y={250} w={1200} center start={s(1, 0.35)}>
        <Tex tex={R`3.\cancel{73\ldots}`} size={110} />
      </FB>
      <TR x={960} y={400} w={1600} center tex={R`\text{giant power}=` + col(GRN, R`(2+\sqrt3)^{2024}`)} start={s(1, 0.5)} size={56} />
      <DigitStrip x={380} y={520} start={s(1, 0.5)} />
      <Chip x={1380} y={700} start={s(1, 0.7)} color={GRN} solid>find this digit</Chip>
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <>
    <QuestionBody scene={scene} compact />
    <ChoiceRow y={430} start={4} size={46} />
    <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.58)', transformOrigin: '960px 700px' }}>
      <Countdown scene={scene} seconds={5} x={960} y={700} tick={TICK} />
    </div>
  </>
);

const SolTwin: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const L1 = s(1, 0);
  const L2 = s(2, 0);
  const L4 = s(4, 0);
  const sign = ease(f, cue(scene, 0, 'minus', 0), 8);
  const strikeA = ease(f, s(1, 0.55), 6) > 0.5;
  const strikeB = ease(f, s(3, 0.35), 6) > 0.5;
  return (
    <>
      <Card x={520} y={140} w={640} start={s(0, 0.05)} end={L4} color={GRN}>
        <Tex tex={R`2+\sqrt3`} size={86} color={GRN} />
      </Card>
      <Card x={1400} y={140} w={640} start={cue(scene, 0, 'two minus', -6)} end={L4} color={VIO}>
        <Tex tex={sign > 0.5 ? R`2` + col(RED, R`\boldsymbol{-}`) + col(VIO, R`\sqrt3`) : R`2-\sqrt3`} size={86} color={VIO} />
      </Card>
      <TR x={960} y={360} center tex={`${BIG}+${LIT}`} start={cue(scene, 1, 'add', 0)} end={L2} size={72} />
      <TR x={960} y={470} center tex={strikeA ? R`=2+2\;\cancel{+\sqrt3}\;\cancel{-\sqrt3}` : R`=2+2+\sqrt3-\sqrt3`} start={s(1, 0.35)} end={L2} size={72} />
      <TR x={960} y={580} center tex={R`=4`} start={s(1, 0.8)} end={L2} size={96} color={DARK} />
      <Txt x={960} y={700} w={1200} center start={cue(scene, 1, 'add', 0)} end={L2} size={46} color={MUTED}>twin sum</Txt>

      <TR x={960} y={370} center tex={col(GRN, R`(2+\sqrt3)^2=4+4\sqrt3+3=7+4\sqrt3`)} start={L2 + 4} end={L4} size={70} />
      <TR x={960} y={480} center tex={col(VIO, R`(2-\sqrt3)^2=4-4\sqrt3+3=7-4\sqrt3`)} start={cue(scene, 2, 'seven minus', 0)} end={L4} size={70} />
      <TR x={960} y={620} center tex={strikeB ? R`7+7\;\cancel{+4\sqrt3}\;\cancel{-4\sqrt3}=14` : R`7+4\sqrt3+7-4\sqrt3=14`} start={s(3, 0.1)} end={L4} size={76} />

      <TR x={960} y={260} center tex={col(GRN, R`(2+\sqrt3)^n=p+q\sqrt3`)} start={L4 + 2} size={76} />
      <TR x={960} y={370} center tex={col(VIO, R`(2-\sqrt3)^n=p-q\sqrt3`)} start={cue(scene, 4, 'differ', 0)} size={76} />
      <TR x={960} y={480} center tex={ease(f, cue(scene, 4, 'always', 0), 6) > 0.5 ? R`\text{sum}=2p\;\cancel{+q\sqrt3}\;\cancel{-q\sqrt3}` : R`\text{sum}=2p+q\sqrt3-q\sqrt3`} start={cue(scene, 4, 'sign', 0)} size={70} />
      <Box x={960} y={620} w={1760} start={cue(scene, 4, 'always', 8)} color={DARK} size={46}>
        <Tex tex={R`\text{twin sum } T_n=(2+\sqrt3)^n+(2-\sqrt3)^n=2p`} size={50} /> a whole number
      </Box>
    </>
  );
};

const GROUPBOX = (start: number, end?: number) => (
  <Box x={960} y={730} w={1300} start={start} end={end} color={GRN} size={48}>greatest integer = twin sum − 1</Box>
);

const SolTiny: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const L1 = s(1, 0);
  const L2 = s(2, 0);
  const L3 = s(3, 0);
  const L4 = s(4, 0);
  const L5 = s(5, 0);
  const U = 1000;
  const bars = [0.268, 0.072, 0.019];
  const nx = 600;
  return (
    <>
      <TR x={960} y={140} center tex={R`1<\sqrt3<2`} start={s(0, 0.1)} end={L2} size={72} />
      <TR x={960} y={250} center tex={col(VIO, R`0<2-\sqrt3<1`) + R`\quad\approx0.27`} start={s(0, 0.55)} end={L2} size={72} />
      {/* L1: shrinking bars to scale */}
      <FB x={nx - 100} y={376} start={L1} end={L2}><Tex tex={R`1`} size={50} /></FB>
      <FB x={nx} y={385} start={L1} end={L2}><div style={{ width: U, height: 40, border: `4px dashed ${MUTED}`, borderRadius: 8 }} /></FB>
      {bars.map((b, i) => (
        <FB key={i} x={nx - 380} y={450 + i * 80} start={L1 + 8 + i * 22} end={L2}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 0 }}>
            <div style={{ width: 380 }}><Tex tex={R`(2-\sqrt3)^{${i + 1}}`} size={50} color={VIO} /></div>
            <div style={{ width: U * b * ease(f, L1 + 10 + i * 22, 14), height: 40, background: VIO, borderRadius: 8 }} />
            <span style={{ marginLeft: 20, fontSize: 44, fontWeight: 800, color: VIO }}>{b}</span>
          </div>
        </FB>
      ))}
      <Chip x={1300} y={600} start={cue(scene, 1, 'never', 0)} end={L2} color={RED} size={46}>never 0</Chip>

      <TR x={960} y={140} center tex={R`(2+\sqrt3)^n=` + col(DARK, R`T_n`) + `-` + col(VIO, R`(2-\sqrt3)^n`)} start={L2 + 4} end={L3} size={78} />
      <NumLine y={440} x0={360} x1={1560} dot={1440} l0={R`$T_n-1`} l1={R`$T_n`} start={s(2, 0.25)} end={L3} dotLabel={R`$(2+\sqrt3)^n`} gap="tiny" />
      <Txt x={960} y={620} w={1000} center start={cue(scene, 2, 'just below', 0)} end={L3} size={42} color={MUTED}>not to scale</Txt>

      <Card x={500} y={190} w={780} start={L3 + 2} end={L4} color={GRN} lit={L3 + 6}>
        <Tex tex={R`2+\sqrt3`} size={90} color={GRN} />
        <div style={{ fontSize: 40, fontWeight: 800, color: DARK, marginTop: 10 }}>misses <b>4</b> by about <b style={{ color: VIO }}>0.27</b></div>
      </Card>
      <Card x={1420} y={190} w={880} start={cue(scene, 3, 'tenth', -4)} end={L4} color={GRN} lit={cue(scene, 3, 'two millionths', 0)}>
        <Tex tex={R`(2+\sqrt3)^{10}`} size={90} color={GRN} />
        <div style={{ fontSize: 46, fontWeight: 800, color: DARK, marginTop: 10 }}>
          <Tex tex={R`\approx524173.999998`} size={50} />
        </div>
        <div style={{ fontSize: 40, fontWeight: 800, color: DARK, marginTop: 10 }}>misses <b>524174</b> by about <b style={{ color: VIO }}>0.000002</b></div>
      </Card>
      <Tick x={1400} y={600} start={cue(scene, 3, 'two millionths', 8)} end={L4} />

      <NumLine y={380} x0={360} x1={1560} dot={1440} l0={R`$T_n-1`} l1={R`$T_n`} start={L4 + 2} end={L5} dotLabel={R`$(2+\sqrt3)^n`} arrowAt={cue(scene, 4, 'one below', 0)} arrowLabel="−1" />
      {GROUPBOX(cue(scene, 4, 'exactly', 0))}

      <TR x={960} y={150} center tex={col(GRN, R`(2+\sqrt3)^2=7+4\sqrt3`) + R`\approx13.93`} start={L5} size={70} />
      <TR x={960} y={290} center tex={R`\text{twin sum}=14`} start={cue(scene, 5, 'fourteen', -10)} size={70} />
      <TR x={960} y={430} center tex={R`\text{chop}\to13=14-1`} start={cue(scene, 5, 'thirteen', -10)} size={70} />
      <Tick x={1500} y={450} start={cue(scene, 5, 'thirteen', 10)} />
    </>
  );
};

const SolRule: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const L2 = s(2, 0);
  return (
    <>
      <Txt x={960} y={140} w={1700} center start={s(0, 0.05)} end={L2} size={54}>units digit of the twin sum, power 2024?</Txt>
      <TR x={960} y={250} center tex={R`T_{2024}=` + col(GRN, R`(2+\sqrt3)^{2024}`) + `+` + col(VIO, R`(2-\sqrt3)^{2024}`)} start={s(0, 0.4)} end={L2} size={64} />
      <TR x={960} y={400} center tex={col(GRN, R`a=2+\sqrt3`) + R`,\quad` + col(VIO, R`b=2-\sqrt3`)} start={s(1, 0.05)} end={L2} size={70} />
      <TR x={960} y={510} center tex={R`a+b=4`} start={cue(scene, 1, 'add', 0)} end={L2} size={76} />
      <TR x={960} y={630} center tex={R`ab=2^2-(\sqrt3)^2=4-3=1`} start={cue(scene, 1, 'multiply', 0)} end={L2} size={76} />

      <TR x={960} y={170} center tex={R`4\,(a^n+b^n)=(a+b)(a^n+b^n)`} start={L2 + 4} size={76} />
      <TR x={960} y={320} center tex={`=` + col(BLU, R`a^{n+1}+b^{n+1}`) + `+` + col(AMB, R`\overset{1}{ab}\,a^{n-1}+\overset{1}{ab}\,b^{n-1}`)} start={s(3, 0.1)} size={64} />
      <Chip x={440} y={450} start={cue(scene, 3, 'next', 0)} color={BLU} size={44}>next</Chip>
      <Chip x={1060} y={450} start={cue(scene, 3, 'the one before', 0)} color={AMB} size={44}>one before</Chip>
      <Box x={960} y={600} w={1500} start={s(4, 0.35)} color={GRN} size={60}>next = 4 × this − one before</Box>
    </>
  );
};

const SolList: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const L1 = s(1, 0);
  const L2 = s(2, 0);
  const L3 = s(3, 0);
  const L4 = s(4, 0);
  const vals = ['2', '4', '14', '52', '194', '724'];
  const cx = (i: number) => 260 + i * 270;
  const calcs: [number, string, number][] = [
    [2, R`4\cdot4-2`, 1],
    [3, R`4\cdot14-4`, 0],
    [4, R`4\cdot52-14`, 0],
    [5, R`4\cdot194-52`, 0],
  ];
  const showCol = (i: number) => (i < 2 ? 0 : i === 2 ? s(1, 0.3) : [0, 0, 0, s(2, 0.15), s(2, 0.45), s(2, 0.75)][i]);
  const hiU = ease(f, L3, 10);
  return (
    <>
      <Txt x={80} y={150} start={2} size={44} color={MUTED}>power n</Txt>
      <Txt x={80} y={250} start={2} size={44} color={MUTED}>twin sum</Txt>
      {vals.map((v, i) => (
        <div key={i}>
          <FB x={cx(i) + 120} y={140} start={i < 2 ? 4 + i * 4 : showCol(i)} w={200} center><span style={{ fontSize: 60, fontWeight: 900, color: GRN }}>{i}</span></FB>
          <FB x={cx(i) + 120} y={230} start={i < 2 ? 8 + i * 4 : showCol(i) + 4} w={240} center>
            <span style={{ fontSize: 76, fontWeight: 900, color: DARK }}>
              {v.slice(0, -1)}
              <span style={{ background: hiU > 0.5 ? 'rgba(245,159,10,0.4)' : 'transparent', borderRadius: 10, padding: '0 6px', color: hiU > 0.5 ? DARK : DARK }}>{v.slice(-1)}</span>
            </span>
          </FB>
        </div>
      ))}
      <TR x={cx(0) - 20} y={370} tex={col(GRN, R`(2+\sqrt3)^0`) + `+` + col(VIO, R`(2-\sqrt3)^0`) + R`=1+1`} start={s(0, 0.15)} end={L1} size={60} />
      {calcs.map(([i, t], k) => (
        <TR key={i} x={cx(i) + 120} y={350 + (k % 2) * 65} w={800} center tex={t} start={k === 0 ? s(1, 0.35) : showCol(i) + 12} end={L3} size={48} />
      ))}
      <Tick x={cx(2) + 250} y={345} start={s(1, 0.8)} end={L2} />
      <Txt x={cx(2) + 330} y={350} start={s(1, 0.8)} end={L2} size={40} color={MUTED}>matches the squares</Txt>

      {/* L3: units digit row + brackets */}
      <Txt x={80} y={410} start={L3} size={44} color={MUTED}>units digit</Txt>
      {vals.map((v, i) => (
        <FB key={i} x={cx(i) + 120} y={400} start={L3 + i * 3} w={120} center>
          <div style={{ width: 100, height: 100, borderRadius: 20, background: ease(f, L4, 8) > 0.5 && (i === 0 || i === 1 || i === 3 || i === 4) ? 'rgba(245,159,10,0.4)' : C.card, border: `5px solid ${AMB}`, fontSize: 70, fontWeight: 900, textAlign: 'center', lineHeight: '90px', color: DARK }}>{v.slice(-1)}</div>
        </FB>
      ))}
      {[0, 3].map((b) => (
        <FB key={b} x={cx(b) + 20} y={515} start={s(3, 0.65) + b * 2} end={L4} w={cx(b + 2) - cx(b) + 200}>
          <svg width={cx(2) - cx(0) + 200} height={50}><path d={`M 6 6 L 6 26 L ${cx(2) - cx(0) + 194} 26 L ${cx(2) - cx(0) + 194} 6`} fill="none" stroke={BLU} strokeWidth={7} strokeLinecap="round" /></svg>
        </FB>
      ))}
      {[[0, 1, 2], [3, 4, 5]].map(([a, b, c], k) => (
        <FB key={k} x={0} y={0} start={L4 + 6 + k * 6}>
          <svg width={1920} height={700} style={{ position: 'absolute', left: 0, top: 0 }}>
            <path d={`M ${cx(a) + 170} 508 Q ${cx(a) + 400} 590 ${cx(c) + 70} 508`} fill="none" stroke={AMB} strokeWidth={7} strokeLinecap="round" />
            <path d={`M ${cx(b) + 170} 508 Q ${cx(b) + 270} 560 ${cx(c) + 80} 508`} fill="none" stroke={AMB} strokeWidth={7} strokeLinecap="round" />
            <polygon points={`${cx(c) + 60},520 ${cx(c) + 100},520 ${cx(c) + 80},488`} fill={AMB} />
          </svg>
        </FB>
      ))}
      <TR x={100} y={600} w={600} tex={R`4\cdot4-2=14\to4`} start={cue(scene, 4, 'depends', 0)} size={48} />
      <TR x={680} y={600} w={600} tex={R`4\cdot4-4=12\to2`} start={cue(scene, 4, 'two, four', 0)} size={48} />
      <TR x={1320} y={600} w={560} tex={R`4\cdot2-4=4`} start={cue(scene, 4, 'repeats', 0)} size={48} />
      <Box x={960} y={730} w={1300} start={0} color={GRN} size={48}>next = 4 × this − one before</Box>
    </>
  );
};

const SolFinish: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const L1 = s(1, 0);
  const L2 = s(2, 0);
  const L3 = s(3, 0);
  const rem = [['0', '2'], ['1', '4'], ['2', '4']];
  const lit = ease(f, cue(scene, 1, 'remainder two', 0), 8) > 0.5;
  const told = f >= cue(scene, 3, 'three', 0);
  return (
    <>
      <TR x={960} y={150} center tex={R`2024=3\times674+2`} start={s(0, 0.2)} end={L2} size={96} />
      {rem.map(([r, d], i) => (
        <FB key={r} x={480 + i * 480} y={330} start={L1 + 6 + i * 8} end={L2} w={420} center>
          <div style={{ background: lit && r === '2' ? 'rgba(245,159,10,0.35)' : C.card, border: `6px solid ${lit && r === '2' ? AMB : C.line}`, borderRadius: 26, padding: '12px 20px', fontSize: 52, fontWeight: 900, color: DARK, textAlign: 'center' }}>
            remainder {r}<br /><span style={{ fontSize: 76 }}>…{d}</span>
          </div>
        </FB>
      ))}
      <TR x={960} y={560} center tex={R`\text{twin sum}=\ldots4`} start={cue(scene, 1, 'ends in', 0)} end={L2} size={80} />

      <NumLine y={210} x0={300} x1={1380} dot={1270} l0={told ? R`$\ldots3` : R`$\ldots?`} l1={R`$\ldots4`} start={L2 + 4} dotLabel={R`$(2+\sqrt3)^{2024}`} arrowAt={cue(scene, 2, 'take', 0)} arrowLabel="−1" />
      <TR x={960} y={470} center tex={told ? R`4-1=3` : R`4-1=\;?`} start={L3 + 4} size={96} color={C.green} />
      <ChoiceRow y={600} start={L3 + 10} hi={{ i: 2, color: C.green, at: lineEnd(scene, 3) - 16 }} size={44} />
      <Chime at={lineEnd(scene, 3)} />
      <Confetti x={960} y={520} start={lineEnd(scene, 3)} seed={7} />
      {GROUPBOX(0)}
    </>
  );
};

const SolCube: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const L4 = s(4, 0);
  return (
    <>
      <TR x={960} y={130} center tex={col(GRN, R`(2+\sqrt3)^3`)} start={s(0, 0.4)} end={L4} size={80} />
      <TR x={960} y={235} center tex={R`=(7+4\sqrt3)(2+\sqrt3)`} start={s(1, 0.05)} end={L4} size={62} />
      <TR x={960} y={335} center tex={R`=14+7\sqrt3+8\sqrt3+12`} start={cue(scene, 1, 'twenty-six', -50)} end={L4} size={62} />
      <TR x={960} y={435} center tex={R`=26+15\sqrt3`} start={cue(scene, 1, 'twenty-six', 0)} end={L4} size={62} />
      <TR x={960} y={535} center tex={R`=1+25+15\sqrt3`} start={s(2, 0.1)} end={L4} size={62} />
      <TR x={960} y={635} center tex={R`=1+5\,(` + col(BLU, R`5+3\sqrt3`) + R`)`} start={cue(scene, 3, 'block', -60)} end={L4} size={62} />
      <Txt x={960} y={745} w={1600} center start={cue(scene, 3, 'a block is', 0)} end={L4} size={42} color={BLU}>block = whole + whole × √3</Txt>

      <TR x={960} y={200} center tex={R`(1+5B)(1+5C)`} start={L4 + 4} size={78} />
      <TR x={960} y={330} center tex={R`=1+5B+5C+25BC`} start={L4 + 24} size={78} />
      <TR x={960} y={460} center tex={R`=1+5\,(` + col(BLU, R`B+C+5BC`) + R`)`} start={L4 + 50} size={78} />
      <Chip x={730} y={600} start={L4 + 70} color={BLU}>a block again</Chip>
    </>
  );
};

const SolPower: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const L2 = s(2, 0);
  const L5 = s(5, 0);
  const done = lineEnd(scene, 4);
  const strike = ease(f, cue(scene, 2, 'cancel', 0), 6) > 0.5;
  return (
    <>
      <TR x={960} y={140} center tex={R`3\times674=2022`} start={s(0, 0.1)} end={L2} size={64} />
      <TR x={960} y={240} center tex={col(GRN, R`(2+\sqrt3)^{2022}`) + R`=1+5\times\text{block}`} start={s(0, 0.45)} end={L2} size={64} />
      <TR x={960} y={350} center tex={R`2022+2=2024`} start={s(1, 0.05)} end={L2} size={64} />
      <TR x={960} y={450} center tex={col(GRN, R`(2+\sqrt3)^{2024}`) + R`=(1+5\times\text{block})(7+4\sqrt3)`} start={s(1, 0.2)} end={L2} size={58} />
      <TR x={960} y={550} center tex={R`=7+4\sqrt3+5(c+d\sqrt3)`} start={cue(scene, 1, 'seven plus', 0)} end={L2} size={64} />
      <Txt x={960} y={660} w={1000} center start={cue(scene, 1, 'new block', -10)} end={L2} size={46} color={MUTED}>c, d whole numbers</Txt>

      <TR x={960} y={130} center tex={col(GRN, strike ? R`(2+\sqrt3)^{2024}=7\;\cancel{+4\sqrt3}+5(c\;\cancel{+d\sqrt3})` : R`(2+\sqrt3)^{2024}=7+4\sqrt3+5(c+d\sqrt3)`)} start={L2 + 4} end={L5} size={60} />
      <TR x={960} y={235} center tex={strike ? col(VIO, R`(2-\sqrt3)^{2024}=7\;\cancel{-4\sqrt3}+5(c\;\cancel{-d\sqrt3})`) : col(VIO, R`(2-\sqrt3)^{2024}=7-4\sqrt3+5(c-d\sqrt3)`)} start={cue(scene, 2, 'twin', 0)} end={L5} size={60} />
      <TR x={960} y={340} center tex={strike ? R`T_{2024}=14+10c` : R`T_{2024}=\;?`} start={cue(scene, 2, 'cancel', 0)} end={L5} size={76} />
      <Chip x={420} y={470} start={cue(scene, 3, 'seven doubles', 0)} color={AMB} end={L5}><Tex tex={R`7+7=14`} size={50} /></Chip>
      <Chip x={1000} y={470} start={cue(scene, 3, 'five times', 0)} color={BLU} end={L5}><Tex tex={R`5c+5c=10c`} size={50} /></Chip>
      <TR x={960} y={590} center tex={R`\ldots4-1=3`} start={s(4, 0.1)} end={L5} size={96} color={C.green} />
      <Tick x={1380} y={625} start={done - 20} end={L5} />
      <Chip x={1470} y={625} start={done - 20} end={L5} color={C.green} solid size={44}>C</Chip>
      <Card x={960} y={300} w={1300} start={L5 + 4} color={GRN} lit={L5 + 10}>
        <div style={{ fontSize: 54, fontWeight: 900, color: MUTED }}>When to pick it</div>
        <Tex tex={R`\text{small power}=1+5\times\text{block}`} size={72} />
      </Card>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const W = 820;
  const pos = [[100, 140], [1000, 140], [100, 480], [1000, 480]];
  const heads = ['D  4', 'E  5', 'A  1', 'B  2'];
  const body = [
    <>
      <div style={{ fontSize: 42, fontWeight: 800, color: DARK }}>the twin sum itself: no step down</div>
      <svg width={660} height={120} style={{ display: 'block', margin: '0 auto' }}>
        <line x1={20} y1={88} x2={620} y2={88} stroke={MUTED} strokeWidth={6} />
        <circle cx={540} cy={88} r={14} fill={GRN} />
        <line x1={600} y1={70} x2={600} y2={106} stroke={DARK} strokeWidth={6} />
        <text x={565} y={52} fontSize={46} fontWeight={900} fill={DARK}>…4</text>
      </svg>
    </>,
    <>
      <Tex tex={R`4+1=5`} size={64} />
      <div style={{ fontSize: 42, fontWeight: 800, color: DARK, marginTop: 6 }}>stepping up, but the giant is below</div>
    </>,
    <>
      <Tex tex={R`2025=3\times675`} size={56} />
      <div><Tex tex={R`\text{rem. }0\to\ldots2,\;2-1=1`} size={46} /></div>
      <div style={{ fontSize: 40, fontWeight: 800, color: DARK }}>power 2025, not 2024</div>
    </>,
    <>
      <Tex tex={R`4-2=2`} size={64} />
      <div style={{ fontSize: 42, fontWeight: 800, color: DARK, marginTop: 6 }}>gap is <Tex tex={R`<1`} size={50} />: one step only</div>
    </>,
  ];
  return (
    <>
      {pos.map(([x, y], i) => (
        <Card key={i} x={x + W / 2} y={y} w={W} start={s(i, 0.1)} color={RED} lit={s(i, 0.1) + 2}>
          <div style={{ fontSize: 58, fontWeight: 900, color: RED, marginBottom: 8, whiteSpace: 'pre' }}>{heads[i]}</div>
          {body[i]}
        </Card>
      ))}
    </>
  );
};

const VTEX = R`(`+col(AMB,'4')+R`+\sqrt{`+col(AMB,'15')+R`})^{`+col(AMB,'2025')+'}';
const Variant: SceneComponent = ({ scene }) => (
  <>
    <FB x={960} y={150} w={1500} center start={0}>
      <Tex tex={VTEX} size={140} color={GRN} />
    </FB>
    <FB x={960} y={380} w={1560} center start={at(scene, 1, 0)}>
      <div style={{ whiteSpace: 'normal', fontSize: 50, fontWeight: 800, lineHeight: 1.4, color: DARK }}>{QTEXT}</div>
    </FB>
    <Txt x={960} y={600} w={1400} center start={at(scene, 0, 0.6)} size={46} color={AMB}>new numbers highlighted</Txt>
  </>
);

const Try2: SceneComponent = ({ scene }) => (
  <>
    <FB x={960} y={110} w={1500} center start={0}>
      <Tex tex={VTEX} size={108} color={GRN} />
    </FB>
    <FB x={960} y={270} w={1560} center start={4}>
      <div style={{ whiteSpace: 'normal', fontSize: 46, fontWeight: 800, lineHeight: 1.4, color: DARK }}>{QTEXT}</div>
    </FB>
    <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.58)', transformOrigin: '960px 700px' }}>
      <Countdown scene={scene} seconds={5} x={960} y={700} tick={TICK} />
    </div>
  </>
);

const VariantSolve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const L1 = s(1, 0);
  const L2 = s(2, 0);
  const L3 = s(3, 0);
  const L4 = s(4, 0);
  const cx = (i: number) => 500 + i * 380;
  const cells: [string, string, string][] = [['2', '', ''], ['8', '', ''], ['62', R`8\cdot8-2`, ''], ['488', R`8\cdot62-8`, '']];
  const at2 = [cue(scene, 2, 'two', 0) - 10, cue(scene, 2, 'two', 0) + 4, cue(scene, 2, 'sixty', -6), cue(scene, 2, 'four hundred', -6)];
  const glow = (i: number) => ease(f, L3 + 30, 8) > 0.5 && i < 2 || ease(f, L3 + 60, 8) > 0.5 && (i === 2 || i === 3);
  return (
    <>
      <TR x={960} y={150} center tex={R`9<15<16\;\Rightarrow\;3<\sqrt{15}<4`} start={s(0, 0.1)} end={L1} size={72} />
      <TR x={960} y={270} center tex={col(VIO, R`0<4-\sqrt{15}<1`)} start={s(0, 0.55)} end={L1} size={80} />
      <TR x={960} y={200} center tex={R`a+b=8`} start={L1 + 6} end={L2} size={90} />
      <TR x={960} y={360} center tex={R`ab=4^2-15=16-15=1`} start={cue(scene, 1, 'multiply', 0)} end={L2} size={80} />

      <Box x={960} y={140} w={1300} start={L2 + 2} color={GRN} size={50}>next = 8 × this − one before</Box>
      {cells.map(([v, c], i) => (
        <div key={i}>
          <FB x={cx(i)} y={270} w={300} center start={at2[i]}><span style={{ fontSize: 44, fontWeight: 800, color: MUTED }}>n = {i}</span></FB>
          <FB x={cx(i)} y={330} w={300} center start={at2[i]}>
            <span style={{ fontSize: 84, fontWeight: 900, color: DARK, background: glow(i) ? 'rgba(245,159,10,0.35)' : 'transparent', borderRadius: 14, padding: '0 14px' }}>{v}</span>
          </FB>
          {c && <FB x={cx(i)} y={440} w={380} center start={at2[i] + 8}><Tex tex={c} size={50} /></FB>}
        </div>
      ))}
      <Txt x={60} y={565} start={L3} w={300} size={42} color={MUTED}>units digit</Txt>
      {['2', '8', '2', '8'].map((d, i) => (
        <FB key={i} x={cx(i)} y={540} w={140} center start={L3 + 4 + i * 5}>
          <div style={{ width: 100, height: 100, borderRadius: 20, background: glow(i) ? 'rgba(245,159,10,0.4)' : C.card, border: `5px solid ${AMB}`, fontSize: 70, fontWeight: 900, textAlign: 'center', lineHeight: '90px', color: DARK }}>{d}</div>
        </FB>
      ))}
      <Txt x={960} y={680} w={1400} center start={cue(scene, 3, 'odd', 0)} end={L4} size={56} color={BLU}>odd power → 8</Txt>
      <TR x={700} y={670} center tex={R`2025\text{ is odd}\to\ldots8`} start={L4 + 4} size={72} color={C.green} />
      <TR x={1360} y={670} center tex={R`8-1=7`} start={cue(scene, 4, 'the answer is', 0)} size={72} color={C.green} />
      <Chime at={lineEnd(scene, 4)} />
      <Confetti x={960} y={640} start={lineEnd(scene, 4)} seed={9} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const L1 = s(1, 0);
  return (
    <>
      <TR x={960} y={220} center tex={col(GRN, R`2+\sqrt3`) + R`\;+\;` + col(VIO, R`2-\sqrt3`) + R`\;\to\;\text{whole number}`} start={s(0, 0.1)} end={L1} size={80} />
      <Txt x={960} y={380} w={1500} center start={cue(scene, 0, 'add the twin', 0)} end={L1} size={56} color={DARK}>add the twin: the roots cancel</Txt>
      <TR x={960} y={160} center tex={col(VIO, R`0<(2-\sqrt3)^n<1`)} start={L1 + 4} size={76} />
      <NumLine y={430} x0={360} x1={1560} dot={1440} l0={R`$T_n-1`} l1={R`$T_n`} start={L1 + 10} dotLabel={R`$(2+\sqrt3)^n`} arrowAt={cue(scene, 1, 'step down', 0)} arrowLabel="−1" />
      <SignOff start={s(2, 0.1)} text="Keep exploring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-twin': SolTwin,
  'sol1-tiny': SolTiny,
  'sol1-rule': SolRule,
  'sol1-list': SolList,
  'sol1-finish': SolFinish,
  'sol2-cube': SolCube,
  'sol2-power': SolPower,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-solve': VariantSolve,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// ---------- thumbnail: the giant as a symbol, a blank digit strip with a red "?" box; no digits, no answer ----------
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a">Fill This</span>, <span key="b" style={{ color: RED }}>Box!</span>]}>
    <div style={{ position: 'relative', width: '100%', height: '100%', fontFamily: NUNITO }}>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 130, textAlign: 'center', whiteSpace: 'nowrap' }}>
        <Tex tex={R`(2+\sqrt3)^{2024}`} size={88} color={GRN} />
      </div>
      <div style={{ position: 'absolute', left: -20, top: 330, display: 'flex', alignItems: 'flex-end', gap: 12 }}>
        <span style={{ fontSize: 80, fontWeight: 900, color: MUTED, lineHeight: 1 }}>…</span>
        {[0, 1, 2, 3].map((i) => <div key={i} style={{ width: 66, height: 84, borderRadius: 14, background: '#e6e9f0', border: '4px solid #d3d8e3' }} />)}
        <div style={{ width: 120, height: 150, borderRadius: 20, background: '#fff', border: `10px solid ${RED}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 100, fontWeight: 900, color: RED }}>?</div>
        <span style={{ fontSize: 80, fontWeight: 900, color: DARK, lineHeight: 1 }}>.</span>
      </div>
    </div>
  </ThumbFrame>
);
