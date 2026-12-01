import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Mark, Pill, Text } from '../../lib/ui';
import { Confetti } from '../../lib/ui';
import { Stage } from '../../lib/grid';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-11-30-square-minus-two-button';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const cl = (hex: string, s: string) => `{\\color{${hex}}${s}}`;

// ---------- small helpers ----------

const Eq: React.FC<{ x: number; y: number; tex: string; start: number; size?: number; color?: string; out?: number; alt?: { tex: string; at: number } }> = ({ x, y, tex, start, size = 60, color = C.ink, out, alt }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  const t = alt && f >= alt.at ? alt.tex : tex;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: o }}>
      <Tex tex={t} size={size} color={color} />
    </div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h?: number; start: number; out?: number; color?: string; bg?: string; children?: React.ReactNode; style?: React.CSSProperties }> = ({ x, y, w, h, start, out, color = C.line, bg = C.card, children, style }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, background: bg, border: `5px solid ${color}`, borderRadius: 28, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', boxSizing: 'border-box', ...s, opacity: o, ...style }}>
      {children}
    </div>
  );
};

const Tag: React.FC<{ x: number; y: number; start: number; color: string; out?: number; children: React.ReactNode }> = ({ x, y, start, color, out, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, background: color, color: '#fff', borderRadius: 999, padding: '8px 26px', fontSize: 44, fontWeight: 900, whiteSpace: 'nowrap', transform: `scale(${0.85 + 0.15 * o})` }}>
      {children}
    </div>
  );
};

/** Neutral (not-yet-the-answer) result chip. */
const Chip: React.FC<{ x: number; y: number; start: number; tex: string; out?: number; size?: number }> = ({ x, y, start, tex, out, size = 60 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, ...s, opacity: o, background: C.card, border: `5px solid ${C.muted}`, borderRadius: 24, padding: '6px 26px', whiteSpace: 'nowrap' }}>
      <Tex tex={tex} size={size} />
    </div>
  );
};

/** Big round answer badge; chime plays at `start`. */
const Ans: React.FC<{ x: number; y: number; value: string; start: number; fs?: number; out?: number }> = ({ x, y, value, start, fs = 120, out }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  const o = out === undefined ? 1 : 1 - ease(f, out, 10);
  return (
    <>
      <Sequence from={start} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      {s > 0 && o > 0 && (
        <div style={{ position: 'absolute', left: x - 125, top: y - 125, width: 250, height: 250, borderRadius: '50%', background: C.green, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: fs, fontWeight: 900, transform: `scale(${s})`, opacity: o, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
          {value}
        </div>
      )}
    </>
  );
};

/** A fraction whose numerator and denominator can each be wrapped (e.g. in <Mark>). */
const Frac: React.FC<{ top: React.ReactNode; bottom: React.ReactNode; size: number }> = ({ top, bottom, size }) => (
  <div style={{ display: 'inline-flex', flexDirection: 'column', alignItems: 'center', verticalAlign: 'middle', fontSize: size }}>
    <div style={{ padding: '0 14px 8px' }}>{top}</div>
    <div style={{ height: 5, alignSelf: 'stretch', background: C.ink, borderRadius: 3 }} />
    <div style={{ padding: '8px 14px 0' }}>{bottom}</div>
  </div>
);

const TOP = '(a_1a_2\\cdots a_{10})^2';
const BOT = 'a_{11}^2-4';
const RATIO = `\\dfrac{${TOP}}{${BOT}}`;

const HUNDRED = ['4/25', '4/9', '2/3', '9/4', '25/4'];
const CHOICE_TEX = ['\\dfrac{4}{25}', '\\dfrac{4}{9}', '\\dfrac{2}{3}', '\\dfrac{9}{4}', '\\dfrac{25}{4}'];

const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number; glow?: { i: number; at: number }; out?: number; size?: number }> = ({ x, y, start, glow, out, size = 48 }) => {
  const f = useCurrentFrame();
  const fo = out === undefined ? 1 : 1 - ease(f, out, 10);
  if (fo <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, opacity: fo }}>
      {CHOICE_TEX.map((t, i) => {
        const g = glow && glow.i === i ? ease(f, glow.at, 10) : 0;
        return (
          <div key={i} style={{ ...fadeUp(f, start(i), 10), background: C.card, borderRadius: 18, padding: '8px 24px', display: 'flex', alignItems: 'center', gap: 10, border: `5px solid ${g > 0 ? C.green : 'transparent'}`, boxShadow: g > 0 ? `0 0 ${40 * g}px rgba(33,196,93,0.7)` : '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: C.muted, fontSize: 36, fontWeight: 800 }}>{'ABCDE'[i]}</span>
            <Tex tex={t} size={size} />
          </div>
        );
      })}
    </div>
  );
};

// ---------- Figure A: the calculator ----------

const CalcFig: React.FC<{ shows: { at: number; tex: string }[]; presses?: number[]; pulse?: [number, number]; scale?: number }> = ({ shows, presses = [], pulse, scale = 1 }) => {
  const f = useCurrentFrame();
  let tex = shows[0].tex;
  for (const s of shows) if (f >= s.at) tex = s.tex;
  let down = 0;
  for (const p of presses) down = Math.max(down, ease(f, p, 4) * (1 - ease(f, p + 5, 8)));
  const pl = pulse && f >= pulse[0] && f <= pulse[1] ? 0.5 + 0.5 * Math.sin(((f - pulse[0]) / 14) * Math.PI * 2) : 0;
  return (
    <div style={{ width: 480, height: 590, background: C.card, border: `6px solid ${C.line}`, borderRadius: 48, boxShadow: '0 18px 50px rgba(30,40,80,0.12)', boxSizing: 'border-box', position: 'relative', transform: `scale(${scale})`, transformOrigin: 'top left' }}>
      <div style={{ position: 'absolute', left: 30, top: 30, width: 414, height: 170, borderRadius: 24, background: '#eaedf5', display: 'flex', alignItems: 'center', justifyContent: 'flex-end', padding: '0 30px', boxSizing: 'border-box' }}>
        <Tex tex={tex} size={64} />
      </div>
      <div style={{ position: 'absolute', left: 30, top: 250, width: 414, height: 290, borderRadius: 40, background: C.primary, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', boxShadow: `0 ${14 - 10 * down}px 0 #08966a, 0 0 ${60 * pl}px rgba(12,194,129,${0.8 * pl})`, transform: `translateY(${down * 10}px) scale(${1 + 0.04 * pl})` }}>
        <Tex tex="x^2-2" size={110} />
      </div>
    </div>
  );
};
const Calc: React.FC<{ x: number; y: number; shows: { at: number; tex: string }[]; presses?: number[]; pulse?: [number, number]; scale?: number }> = ({ x, y, scale = 1, ...p }) => (
  <div style={{ position: 'absolute', left: x, top: y }}>
    <CalcFig scale={scale} {...p} />
  </div>
);

const TAPE_X = [700, 960, 1270, 1620];
const TAPE_TEX = ['\\dfrac52', '\\dfrac{17}{4}', '\\dfrac{257}{16}', '\\dfrac{65537}{256}'];
const TAPE_LBL = ['a_1', 'a_2', 'a_3', 'a_4'];
const Tape: React.FC<{ y: number; starts: number[]; n?: number }> = ({ y, starts, n = 3 }) => {
  const f = useCurrentFrame();
  const arrowX = [[800, 920], [1090, 1240], [1480, 1590]];
  return (
    <>
      {TAPE_TEX.slice(0, n).map((t, i) => (
        <div key={i} style={{ position: 'absolute', left: TAPE_X[i], top: y - 70, whiteSpace: 'nowrap', ...fadeUp(f, starts[i], 10) }}>
          <div style={{ color: C.muted, marginBottom: 2 }}><Tex tex={TAPE_LBL[i]} size={44} /></div>
          <Tex tex={t} size={76} />
        </div>
      ))}
      <Stage>
        {arrowX.slice(0, n - 1).map(([a, b], i) => {
          const p = ease(f, starts[i + 1] - 6, 10);
          return p <= 0 ? null : (
            <g key={i} opacity={p}>
              <line x1={a} y1={y + 12} x2={a + (b - a) * p} y2={y + 12} stroke={C.primary} strokeWidth={8} strokeLinecap="round" />
              <path d={`M${b - 20} ${y - 4} L${b} ${y + 12} L${b - 20} ${y + 28}`} stroke={C.primary} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
            </g>
          );
        })}
      </Stage>
      {arrowX.slice(0, n - 1).map(([a], i) => (
        <div key={i} style={{ position: 'absolute', left: a + 8, top: y + 30, color: C.primary, opacity: ease(f, starts[i + 1], 8) }}>
          <Tex tex="x^2-2" size={44} />
        </div>
      ))}
    </>
  );
};

// ---------- the question card ----------

const QCard: React.FC<{ x: number; y: number; w: number; a1: string; top: string; bot: string; start: number; marks?: { a1?: number; rule?: number; top?: number; bot?: number }; size?: number }> = ({ x, y, w, a1, top, bot, start, marks = {}, size = 62 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 32, padding: '30px 50px', boxSizing: 'border-box', boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, start) }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 70, fontSize: size }}>
        <Mark on={marks.a1 ?? 99999}><Tex tex={`a_1=${a1}`} size={size} /></Mark>
        <Mark on={marks.rule ?? 99999}><Tex tex="a_{n+1}=a_n^2-2" size={size} /></Mark>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 24, marginTop: 28 }}>
        <Frac
          size={size}
          top={<Mark on={marks.top ?? 99999}><Tex tex={top} size={size} /></Mark>}
          bottom={<Mark on={marks.bot ?? 99999}><Tex tex={bot} size={size} /></Mark>}
        />
        <Tex tex="=\,?" size={size} />
      </div>
    </div>
  );
};

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const p1 = at(scene, 1, 0.22);
  const p2 = at(scene, 1, 0.5);
  return (
    <>
      <Calc x={140} y={170} pulse={[at(scene, 0, 0.35), at(scene, 0, 0.95)]} presses={[p1, p2]} shows={[{ at: 0, tex: '\\dfrac52' }, { at: p1 + 4, tex: '\\dfrac{17}{4}' }, { at: p2 + 4, tex: '\\dfrac{257}{16}' }]} />
      <Tape y={300} starts={[at(scene, 1, 0.05), p1 + 4, p2 + 4]} />
      <Card x={700} y={580} w={1120} h={260} start={at(scene, 1, 0.68)} style={{ opacity: 0.6 * ease(f, at(scene, 1, 0.68), 12) }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 24, padding: '30px 50px' }}>
          <Tex tex={`${RATIO}=\\,?`} size={64} />
        </div>
      </Card>
      <Tag x={1290} y={545} start={at(scene, 1, 0.82)} color={C.violet}>never changes</Tag>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => (
  <>
    <QCard x={140} y={150} w={1400} a1="\dfrac52" top={TOP} bot={BOT} size={76} start={0} marks={{ a1: at(scene, 1, 0.35), rule: at(scene, 2, 0.3), top: at(scene, 3, 0.35), bot: at(scene, 4, 0.2) }} />
    <ChoiceRow x={140} y={700} size={50} start={(i) => (i < 3 ? at(scene, 5, 0.12 + i * 0.3) : at(scene, 6, 0.05 + (i - 3) * 0.45))} />
  </>
);

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, at(scene, 2, 0.1), 40);
  return (
    <>
      <Eq x={300} y={140} size={68} tex={'\\left(\\dfrac52\\right)^2=\\dfrac{25}{4}'} start={at(scene, 0, 0.35)} />
      <Eq x={300} y={420} size={68} tex={'\\dfrac{25}{4}-{\\color{#7b61ff}\\dfrac{8}{4}}=\\dfrac{17}{4}=a_2'} start={at(scene, 1, 0.3)} />
      <div style={{ position: 'absolute', left: 300, top: 680, ...fadeUp(f, at(scene, 2, 0.05)) }}>
        <div style={{ fontSize: 46, fontWeight: 800, color: C.muted, marginBottom: 10, whiteSpace: 'nowrap' }}>
          top of <Tex tex="a_{11}" size={48} color={C.muted} />
        </div>
        <div style={{ width: 1580 * k, height: 60, borderRadius: 14, background: `repeating-linear-gradient(90deg, ${C.violet} 0 10px, ${C.violetSoft} 10px 22px)`, overflow: 'hidden' }} />
      </div>
      <Tag x={1250} y={540} start={at(scene, 2, 0.45)} color={C.violet}>600+ digits</Tag>
    </>
  );
};

const QSmall: React.FC<{ scene: Scene; a1: string; top: string; bot: string; choices: boolean }> = ({ scene, a1, top, bot, choices }) => (
  <>
    <QCard x={140} y={150} w={1080} a1={a1} top={top} bot={bot} start={0} size={56} />
    {choices && <ChoiceRow x={140} y={640} start={() => 0} size={44} />}
    <Countdown scene={scene} seconds={5} x={1560} y={480} tick={TICK} />
  </>
);
const Try1: SceneComponent = ({ scene }) => <QSmall scene={scene} a1="\dfrac52" top={TOP} bot={BOT} choices />;
const Try2: SceneComponent = ({ scene }) => <QSmall scene={scene} a1="\dfrac{10}{3}" top="(a_1a_2\cdots a_7)^2" bot="a_8^2-4" choices={false} />;

const Sol1One: SceneComponent = ({ scene }) => {
  const strike = at(scene, 5, 0.45);
  const nested = (c: boolean) => `\\dfrac{100/${c ? '\\cancel{16}' : '16'}}{225/${c ? '\\cancel{16}' : '16'}}=\\dfrac{100}{225}`;
  return (
    <>
      <Pill x={1650} y={100} color={C.violet}>1 term</Pill>
      <Eq x={140} y={170} size={60} tex={`\\dfrac{a_1^2}{a_2^2-4}`} start={at(scene, 1, 0.5)} />
      <Eq x={140} y={400} size={56} tex={'a_1^2=\\dfrac{25}{4}=\\dfrac{100}{16}'} start={at(scene, 2, 0.45)} />
      <Eq x={860} y={170} size={56} tex={'a_2^2=\\left(\\dfrac{17}{4}\\right)^2=\\dfrac{289}{16}'} start={at(scene, 3, 0.4)} />
      <Eq x={860} y={400} size={56} tex={'a_2^2-4=\\dfrac{289}{16}-\\dfrac{64}{16}=\\dfrac{225}{16}'} start={at(scene, 4, 0.35)} />
      <Eq x={140} y={620} size={56} tex={nested(false)} alt={{ tex: nested(true), at: strike }} start={at(scene, 5, 0.15)} />
      <Chip x={900} y={640} tex="=\dfrac{4}{9}" start={at(scene, 5, 0.65)} />
    </>
  );
};

const Sol1Two: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const strike = at(scene, 5, 0.5);
  const fin = (c: boolean) => `\\dfrac{28900}{65025}=\\dfrac{4\\times${c ? '\\cancel{7225}' : cl('#7b61ff', '7225')}}{9\\times${c ? '\\cancel{7225}' : cl('#7b61ff', '7225')}}`;
  const out = at(scene, 8, 0.05);
  return (
    <>
      <Pill x={1650} y={100} color={C.violet}>2 terms</Pill>
      <Eq x={140} y={150} size={52} tex={'\\dfrac52\\cdot\\dfrac{17}{4}=\\dfrac{85}{8}'} start={at(scene, 0, 0.55)} />
      <Eq x={140} y={310} size={50} tex={'\\left(\\dfrac{85}{8}\\right)^2=\\dfrac{7225}{64}'} start={at(scene, 1, 0.5)} />
      <Eq x={140} y={510} size={50} tex={'=\\dfrac{7225\\times4}{64\\times4}=\\dfrac{28900}{256}'} start={at(scene, 2, 0.55)} />
      <Eq x={960} y={170} size={52} tex={'a_3=\\dfrac{257}{16}'} start={at(scene, 3, 0.5)} />
      <Eq x={960} y={330} size={48} tex={'a_3^2-4=\\dfrac{66049}{256}-\\dfrac{1024}{256}=\\dfrac{65025}{256}'} start={at(scene, 4, 0.5)} />
      <Eq x={140} y={680} size={50} tex={fin(false)} alt={{ tex: fin(true), at: strike }} start={at(scene, 5, 0.35)} />
      <Chip x={740} y={690} tex="=\dfrac{4}{9}" start={at(scene, 6, 0.3)} size={50} />
      <div style={{ position: 'absolute', left: 960, top: 520, display: 'flex', gap: 22, opacity: 1 - ease(f, out, 10) }}>
        <Pill x={0} y={0} color={C.violet} style={{ position: 'relative', fontSize: 48, opacity: ease(f, at(scene, 6, 0.4), 10) }}>1 term: 4/9</Pill>
        <Pill x={0} y={0} color={C.violet} style={{ position: 'relative', fontSize: 48, opacity: ease(f, at(scene, 6, 0.65), 10) }}>2 terms: 4/9</Pill>
      </div>
      <Ans x={1700} y={700} value="4/9" start={at(scene, 7, 0.88)} out={out} />
      <div style={{ position: 'absolute', left: 1300, top: 660, opacity: ease(f, at(scene, 7, 0.88), 10) * (1 - ease(f, out, 10)), display: 'flex', alignItems: 'center', gap: 12, background: C.card, borderRadius: 18, padding: '8px 22px', border: `5px solid ${C.green}`, boxShadow: '0 0 36px rgba(33,196,93,0.7)', fontSize: 48, fontWeight: 900 }}>
        <span style={{ color: C.muted, fontSize: 36 }}>B</span>
        <Tex tex="\dfrac{4}{9}" size={48} />
      </div>
      <Card x={960} y={520} w={880} h={260} color={C.violet} start={out + 4}>
        <div style={{ padding: '36px 40px', fontSize: 54, fontWeight: 900, lineHeight: 1.3 }}>
          A pattern <span style={{ color: C.red }}>≠</span> a proof
          <div style={{ fontSize: 44, fontWeight: 700, color: C.violet, marginTop: 10 }}>Let's find out why →</div>
        </div>
      </Card>
    </>
  );
};

const Sol2Factor: SceneComponent = ({ scene }) => (
  <>
    <Pill x={140} y={150} color={C.violet}>difference of squares</Pill>
    <Eq x={160} y={245} size={64} tex={'x^2-4=(x-2)(x+2)'} start={at(scene, 1, 0.5)} />
    <Text x={1080} y={262} w={900} size={46} color={C.muted} style={fadeUp(useCurrentFrame(), at(scene, 2, 0.1))}>
      any term: call it <Tex tex="a" size={50} />
    </Text>
    <Eq x={160} y={345} size={58} tex={'a_{\\text{next}}=a^2-2'} start={at(scene, 2, 0.5)} />
    <Eq x={160} y={445} size={58} tex={`a_{\\text{next}}-2=${cl('#0cc281', 'a^2-4')}`} start={at(scene, 3, 0.45)} />
    <Eq x={160} y={545} size={58} tex={'a_{\\text{next}}+2=a^2'} start={at(scene, 4, 0.4)} />
    <Eq x={160} y={650} size={58} tex={'a_{\\text{next}}^2-4=(a_{\\text{next}}-2)(a_{\\text{next}}+2)'} start={at(scene, 5, 0.3)} />
    <Eq x={160} y={745} size={58} tex={`=a^2\\,(${cl('#0cc281', 'a^2-4')})`} start={at(scene, 5, 0.6)} />
    <BoxL x={130} y={635} w={1230} h={200} start={at(scene, 5, 0.75)} />
  </>
);

const BoxL: React.FC<{ x: number; y: number; w: number; h: number; start: number; out?: number }> = ({ x, y, w, h, start, out }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, border: `6px solid ${C.green}`, borderRadius: 20, opacity: o }} />;
};

const LADDER = [
  { y: 140, tex: 'a_{11}^2-4' },
  { y: 280, tex: 'a_{10}^2-4' },
  { y: 420, tex: 'a_{9}^2-4' },
  { y: 560, tex: '\\vdots' },
  { y: 700, tex: 'a_{1}^2-4' },
];
const CHIPS = [
  { tex: 'a_{10}^2', x: 900, from: 1 },
  { tex: 'a_{9}^2', x: 1110, from: 2 },
  { tex: '\\cdots', x: 1320, from: 3 },
  { tex: 'a_{1}^2', x: 1470, from: 4 },
];

const Sol2Chain: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const stepAt = [at(scene, 0, 0.5), at(scene, 1, 0.3), at(scene, 1, 0.7), at(scene, 2, 0.2), at(scene, 2, 0.6)];
  const peelAt = [0, at(scene, 1, 0.35), at(scene, 1, 0.75), at(scene, 2, 0.3), at(scene, 2, 0.65)];
  let idx = 0;
  stepAt.forEach((s, i) => { if (f >= s) idx = i; });
  const fade = ease(f, at(scene, 5, 0), 14);
  const eqStart = at(scene, 3, 0.4);
  const full = '=(a_1a_2\\cdots a_{10})^2\\,(a_1^2-4)';
  const eqBase = 'a_{11}^2-4=(a_1a_2\\cdots a_{10})^2';
  const eqA = ease(f, eqStart, 12);
  const ans = at(scene, 9, 0.3);
  return (
    <>
      <div style={{ opacity: 1 - 0.65 * fade }}>
        {LADDER.map((b, i) => {
          const on = i === idx;
          return (
            <div key={i} style={{ position: 'absolute', left: 300, top: b.y, width: 460, height: 100, borderRadius: 24, background: C.card, border: `6px solid ${on ? C.violet : C.line}`, boxShadow: on ? '0 0 30px rgba(123,97,255,0.45)' : '0 6px 20px rgba(30,40,80,0.06)', display: 'flex', alignItems: 'center', justifyContent: 'center', ...fadeUp(f, 6 + i * 6, 12), opacity: ease(f, 6 + i * 6, 12) }}>
              <Tex tex={b.tex} size={58} />
            </div>
          );
        })}
        {[0, 1, 2, 3].map((i) => {
          const p = ease(f, stepAt[i + 1] - 4, 8);
          const y0 = LADDER[i].y + 100;
          return p <= 0 ? null : (
            <Stage key={i}>
              <path d={`M530 ${y0 + 6} L530 ${y0 + 34} M514 ${y0 + 20} L530 ${y0 + 36} L546 ${y0 + 20}`} stroke={C.violet} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={p} />
            </Stage>
          );
        })}
      </div>
      <div style={{ opacity: 1 - fade }}>
        {CHIPS.map((c, i) => {
          const t = interpolate(f, [peelAt[c.from], peelAt[c.from] + 20], [0, 1], clamp);
          if (t <= 0) return null;
          const e = ease(f, peelAt[c.from], 20);
          const x0 = 680;
          const y0 = LADDER[c.from].y + 20;
          return (
            <div key={i} style={{ position: 'absolute', left: x0 + (c.x - x0) * e, top: y0 + (300 - 20 - y0) * e + 0, opacity: Math.min(1, t * 3), background: c.tex === '\\cdots' ? 'transparent' : C.violet, color: c.tex === '\\cdots' ? C.violet : '#fff', borderRadius: 20, padding: '4px 22px', whiteSpace: 'nowrap' }}>
              <Tex tex={c.tex} size={58} />
            </div>
          );
        })}
        {eqA > 0 && (
          <div style={{ position: 'absolute', left: 860, top: 440, whiteSpace: 'nowrap', opacity: eqA, transform: `translateY(${(1 - eqA) * 20}px)` }}>
            <Tex tex={f >= at(scene, 4, 0.35) ? eqBase + `\\,${cl('#0cc281', '(a_1^2-4)')}` : eqBase} size={54} />
          </div>
        )}
      </div>
      {/* the ratio: top and bottom share the big product */}
      <Eq x={880} y={150} size={50} start={at(scene, 5, 0.1)} tex={'\\dfrac{(a_1\\cdots a_{10})^2}{(a_1\\cdots a_{10})^2\\,(a_1^2-4)}'} alt={{ tex: '\\dfrac{\\cancel{(a_1\\cdots a_{10})^2}}{\\cancel{(a_1\\cdots a_{10})^2}\\,(a_1^2-4)}', at: at(scene, 5, 0.55) }} />
      <Eq x={880} y={400} size={56} start={at(scene, 6, 0.4)} tex={'=\\dfrac{1}{a_1^2-4}'} />
      <Eq x={880} y={590} size={52} start={at(scene, 7, 0.3)} tex={'a_1^2-4=\\dfrac{25}{4}-\\dfrac{16}{4}=\\dfrac94'} />
      <Flip x={1730} y={620} start={at(scene, 8, 0.45)} />
      <Ans x={1700} y={440} value="4/9" start={ans} />
      <div style={{ position: 'absolute', left: 880, top: 780, display: 'flex', gap: 20, opacity: ease(f, ans + 6, 10) }}>
        <Pill x={0} y={0} color={C.green} style={{ position: 'relative', fontSize: 38 }}>1 term ✓</Pill>
        <Pill x={0} y={0} color={C.green} style={{ position: 'relative', fontSize: 38 }}>2 terms ✓</Pill>
      </div>
      <FadeOutAt at={at(scene, 10, 0.1)} />
      <Card x={880} y={400} w={960} h={260} color={C.violet} start={at(scene, 10, 0.3)}>
        <div style={{ padding: '30px 30px', fontSize: 50, fontWeight: 800, lineHeight: 1.3 }}>
          Pick this when…
          <div style={{ fontSize: 42, fontWeight: 700, color: C.violet, marginTop: 10 }}>an expression factors into the step before</div>
        </div>
      </Card>
    </>
  );
};

/** Flip arrow (a curved arrow with "flip"), drawn after `start`. */
const Flip: React.FC<{ x: number; y: number; start: number; out?: number }> = ({ x, y, start, out }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 14) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (p <= 0) return null;
  return (
    <>
      <Stage>
        <path d={`M${x} ${y + 120} C ${x + 90} ${y + 110}, ${x + 90} ${y - 20}, ${x + 10} ${y - 10}`} stroke={C.violet} strokeWidth={9} fill="none" strokeLinecap="round" opacity={p} />
        <path d={`M${x + 36} ${y - 34} L${x + 8} ${y - 10} L${x + 40} ${y + 12}`} stroke={C.violet} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={p} />
      </Stage>
      <div style={{ position: 'absolute', left: x + 70, top: y + 20, fontSize: 48, fontWeight: 900, color: C.violet, opacity: p }}>flip</div>
    </>
  );
};

/** Hides the ratio rows and the badge once the "pick this when" card arrives. */
const FadeOutAt: React.FC<{ at: number }> = ({ at: a }) => {
  const f = useCurrentFrame();
  const o = ease(f, a, 12);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: 860, top: 120, width: 1040, height: 800, background: C.bg, opacity: o }} />;
};

const TrapCard: React.FC<{ x: number; y: number; w: number; h: number; start: number; letter: string; children: React.ReactNode }> = ({ x, y, w, h, start, letter, children }) => (
  <Card x={x} y={y} w={w} h={h} start={start} color={C.red} bg="#fff6f6">
    <div style={{ position: 'absolute', left: 24, top: -26, background: C.red, color: '#fff', borderRadius: 999, padding: '2px 26px', fontSize: 44, fontWeight: 900 }}>Choice {letter}</div>
    {children}
  </Card>
);

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const flipP = ease(f, at(scene, 3, 0.4), 22);
  const flipTex = flipP < 0.5 ? '\\dfrac{4}{25}' : '\\dfrac{25}{4}';
  return (
    <>
      <TrapCard x={110} y={150} w={860} h={360} start={at(scene, 0, 0.05)} letter="A">
        <div style={{ position: 'absolute', left: 36, top: 56 }}>
          <Tex tex={'\\dfrac{1}{a_1^2}=\\dfrac{1}{25/4}=\\dfrac{4}{25}'} size={52} />
        </div>
        <Tag x={36} y={245} start={at(scene, 0, 0.5)} color={C.red}>dropped the <span style={{ textDecoration: 'line-through' }}>−4</span></Tag>
      </TrapCard>
      <TrapCard x={1000} y={150} w={890} h={360} start={at(scene, 1, 0.05)} letter="C">
        <div style={{ position: 'absolute', left: 36, top: 45 }}>
          <Tex tex={'\\left(\\dfrac23\\right)^2=\\dfrac49'} size={52} />
        </div>
        <Tag x={430} y={80} start={at(scene, 1, 0.35)} color={C.red}>no squares</Tag>
        <div style={{ position: 'absolute', left: 36, top: 215, opacity: ease(f, at(scene, 1, 0.6), 10) }}>
          <Tex tex={'\\dfrac{85/8}{255/16}=\\dfrac{170}{255}=\\dfrac23'} size={52} />
        </div>
      </TrapCard>
      <TrapCard x={110} y={550} w={860} h={280} start={at(scene, 2, 0.05)} letter="D">
        <div style={{ position: 'absolute', left: 36, top: 50 }}>
          <Tex tex={'a_1^2-4=\\dfrac94'} size={56} />
        </div>
        <Tag x={36} y={200} start={at(scene, 2, 0.5)} color={C.red}>not flipped</Tag>
      </TrapCard>
      <TrapCard x={1000} y={550} w={890} h={280} start={at(scene, 3, 0.05)} letter="E">
        <div style={{ position: 'absolute', left: 36, top: 50, display: 'flex', alignItems: 'center', gap: 40 }}>
          <Tex tex={'a_1^2=\\dfrac{25}{4}'} size={56} />
          <div style={{ border: `4px solid ${C.red}`, borderRadius: 20, padding: '4px 18px', transform: `scaleY(${Math.max(0.05, Math.abs(Math.cos(flipP * Math.PI)))})`, opacity: ease(f, at(scene, 3, 0.35), 8) }}>
            <Tex tex={flipTex} size={52} />
          </div>
        </div>
        <Tag x={36} y={200} start={at(scene, 3, 0.45)} color={C.red}>choice A, upside down</Tag>
      </TrapCard>
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => (
  <>
    <Calc x={140} y={170} shows={[{ at: 0, tex: '\\dfrac{10}{3}' }]} />
    <QCard x={720} y={190} w={1120} a1="\dfrac{10}{3}" top="(a_1a_2\cdots a_7)^2" bot="a_8^2-4" start={at(scene, 0, 0.3)} marks={{ a1: at(scene, 0, 0.7) }} size={58} />
    <Tag x={720} y={660} start={at(scene, 1, 0.1)} color={C.violet}>same button, new start</Tag>
  </>
);

const VA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Eq x={140} y={150} size={52} tex={'\\dfrac{(a_1a_2\\cdots a_7)^2}{a_8^2-4}=\\dfrac{1}{a_1^2-4}'} start={at(scene, 0, 0.5)} />
      <Eq x={140} y={330} size={50} tex={`\\left(\\dfrac{10}{3}\\right)^2=\\dfrac{100}{9},\\quad 4=\\dfrac{36}{9}`} start={at(scene, 1, 0.45)} />
      <Eq x={140} y={520} size={50} tex={'a_1^2-4=\\dfrac{100}{9}-\\dfrac{36}{9}=\\dfrac{64}{9}'} start={at(scene, 2, 0.3)} />
      <Flip x={1000} y={520} start={at(scene, 2, 0.75)} out={at(scene, 3, 0.85)} />
      <Ans x={1600} y={420} value="9/64" fs={86} start={at(scene, 3, 0.85)} />
      <Eq x={140} y={700} size={46} tex={'a_2=\\dfrac{82}{9}'} start={at(scene, 4, 0.25)} />
      <Eq x={520} y={690} size={46} tex={'\\dfrac{a_1^2}{a_2^2-4}=\\dfrac{900/81}{6400/81}=\\dfrac{9}{64}'} start={at(scene, 4, 0.45)} />
      <div style={{ position: 'absolute', left: 1330, top: 745, opacity: ease(f, at(scene, 4, 0.8), 10) }}>
        <svg width={64} height={64} viewBox="0 0 54 54">
          <circle cx={27} cy={27} r={27} fill={C.primary} />
          <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Eq x={300} y={200} size={72} tex={'a_{\\text{next}}^2-4=a^2\\,(a^2-4)'} start={at(scene, 0, 0.3)} />
      <BoxL x={270} y={170} w={1200} h={140} start={at(scene, 0, 0.6)} />
      <Eq x={300} y={420} size={66} tex={'\\dfrac{(a_1\\cdots a_n)^2}{a_{n+1}^2-4}=\\dfrac{1}{a_1^2-4}'} start={at(scene, 1, 0.3)} />
      <BoxL x={270} y={385} w={1200} h={290} start={at(scene, 1, 0.65)} />
      <SignOff start={at(scene, 2, 0.1)} text="Happy solving!" />
      <Confetti x={960} y={380} start={at(scene, 2, 0.3)} seed={5} />
      <div style={{ display: 'none' }}>{f}</div>
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-one': Sol1One,
  'sol1-two': Sol1Two,
  'sol2-factor': Sol2Factor,
  'sol2-chain': Sol2Chain,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the trap + the calculator, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={["Think It's", <span style={{ color: C.red }}>2/3?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 640 }}>
      <div style={{ position: 'absolute', left: 0, top: 10 }}>
        <CalcFig scale={0.6} shows={[{ at: 0, tex: '\\dfrac52' }]} />
      </div>
      <div style={{ position: 'absolute', left: 330, top: 0, width: 330, display: 'flex', flexDirection: 'column', alignItems: 'center', fontWeight: 900 }}>
        <Tex tex="\dfrac52" size={46} />
        <span style={{ color: C.primary, fontSize: 36, lineHeight: 1 }}>↓</span>
        <Tex tex="\dfrac{17}{4}" size={46} />
        <span style={{ color: C.primary, fontSize: 36, lineHeight: 1 }}>↓</span>
        <Tex tex="\dfrac{257}{16}" size={46} />
        <span style={{ color: C.primary, fontSize: 40, lineHeight: 1 }}>⋯</span>
      </div>
      <div style={{ position: 'absolute', left: 0, top: 462, width: 660, display: 'flex', justifyContent: 'center' }}>
        <Tex tex={`\\dfrac{(a_1a_2\\cdots a_{10})^2}{a_{11}^2-4}`} size={58} />
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
