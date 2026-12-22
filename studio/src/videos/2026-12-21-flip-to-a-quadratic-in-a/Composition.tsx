import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { NUNITO } from '../../lib/fonts';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Choices, Mark, Text } from '../../lib/ui';

export const SLUG = '2026-12-21-flip-to-a-quadratic-in-a';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// ---------- colours: a = purple dial, factor 1 / left bowl = green, factor 2 / right bowl = orange, red = traps only ----------
const PUR = '#7b61ff';
const GRN = '#0cc281';
const ORG = '#f59e0b';
const RED = C.red;
const OK = C.green;

// ---------- tex helpers (doubled backslashes: these are JS strings) ----------
const A = `{\\color{${PUR}}a}`;
const A2 = `{\\color{${PUR}}a}^2`;
const EQ = `x^4-(2${A}+1)x^2+6x+${A2}-3${A}=0`;
const EQ1 = `x^4-(2${A}+1)x^2`;
const EQ2 = `+6x+${A2}-3${A}=0`;
const g = (s: string) => `{\\color{${GRN}}${s}}`;
const o = (s: string) => `{\\color{${ORG}}${s}}`;
const F1 = g(`x^2+2x-${A}`);
const F2 = o(`x^2-2x+3-${A}`);
const PROD = `(${F1})(${F2})=0`;
const VEQ = `x^4-(2${A}+8)x^2+32x+${A2}-8${A}=0`;

// ---------- small html helpers ----------
const endOf = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames;
const Chime: React.FC<{ at: number }> = ({ at: fr }) => (
  <Sequence from={Math.max(0, fr)} durationInFrames={70} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** One maths row. `x` set = left aligned at x; otherwise centred on the screen. */
const Eq: React.FC<{ y: number; tex: string; start: number; end?: number; x?: number; size?: number; color?: string; style?: React.CSSProperties }> = ({ y, tex, start, end, x, size = 56, color = C.ink, style }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const op = (s.opacity as number) * (end === undefined ? 1 : 1 - ease(f, end, 8));
  if (op <= 0.001) return null;
  const inner = (
    <div style={{ whiteSpace: 'nowrap', ...s, opacity: op, ...style }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
  return x === undefined ? (
    <div style={{ position: 'absolute', left: 0, width: 1920, top: y, display: 'flex', justifyContent: 'center' }}>{inner}</div>
  ) : (
    <div style={{ position: 'absolute', left: x, top: y }}>{inner}</div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; color: string; end?: number; size?: number; center?: boolean; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, start, color, end, size = 48, center, style, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const op = (s.opacity as number) * (end === undefined ? 1 : 1 - ease(f, end, 8));
  if (op <= 0.001) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', background: C.card, border: `5px solid ${color}`, borderRadius: 22, padding: '8px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', display: 'flex', alignItems: 'center', gap: 16, ...s, opacity: op, transform: `${center ? 'translateX(-50%) ' : ''}${s.transform}`, ...style }}>
      {children}
    </div>
  );
};

const Note: React.FC<{ x: number; y: number; w?: number; start: number; end?: number; size?: number; color?: string; align?: 'left' | 'center'; weight?: number; children: React.ReactNode }> = ({ x, y, w = 800, start, end, size = 46, color = C.ink, align = 'left', weight = 800, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const op = (s.opacity as number) * (end === undefined ? 1 : 1 - ease(f, end, 8));
  return (
    <Text x={x} y={y} w={w} size={size} weight={weight} color={color} align={align} style={{ ...s, opacity: op }}>
      {children}
    </Text>
  );
};

/** Highlight behind inline content (grows left to right). */
const Hl: React.FC<{ on: number; color?: string; children: React.ReactNode }> = ({ on, color = C.primarySoft, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 14);
  return (
    <span style={{ backgroundImage: `linear-gradient(${color}, ${color})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 10, padding: '2px 8px', display: 'inline-flex', alignItems: 'center' }}>
      {children}
    </span>
  );
};

/** Tex with an animated underline that grows from `on`. */
const Under: React.FC<{ on: number; tex: string; size: number; color?: string }> = ({ on, tex, size, color = PUR }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 18);
  return (
    <div style={{ position: 'relative', display: 'inline-block' }}>
      <Tex tex={tex} size={size} />
      <div style={{ position: 'absolute', left: 0, bottom: -6, height: 9, width: `${p * 100}%`, background: color, borderRadius: 5 }} />
    </div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; start: number; border?: string; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, w, start, border, style, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 26, padding: '18px 30px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', border: border ? `5px solid ${border}` : undefined, ...fadeUp(f, start), ...style }}>
      {children}
    </div>
  );
};

const AnswerChip: React.FC<{ x: number; y: number; start: number; size?: number; children: React.ReactNode }> = ({ x, y, start, size = 90, children }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  if (s <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(-50%) scale(${s})`, whiteSpace: 'nowrap', background: OK, color: '#fff', borderRadius: 40, padding: '10px 50px', fontSize: size, fontWeight: 900, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>
      {children}
    </div>
  );
};

/** Dial knob labelled a (svg, centred on cx, cy). `turn` = pointer angle in degrees. */
const Dial: React.FC<{ cx: number; cy: number; r?: number; turn?: number; scale?: number; label?: boolean }> = ({ cx, cy, r = 100, turn = 0, scale = 1, label = true }) => (
  <g transform={`translate(${cx} ${cy}) scale(${scale})`}>
    {Array.from({ length: 9 }, (_, i) => {
      const ang = ((-135 + i * 33.75) * Math.PI) / 180;
      return <line key={i} x1={Math.sin(ang) * (r + 18)} y1={-Math.cos(ang) * (r + 18)} x2={Math.sin(ang) * (r + 42)} y2={-Math.cos(ang) * (r + 42)} stroke={C.muted} strokeWidth={9} strokeLinecap="round" />;
    })}
    <circle r={r} fill="#fff" stroke={PUR} strokeWidth={16} />
    <circle r={r - 26} fill={PUR} opacity={0.12} />
    <g transform={`rotate(${turn})`}>
      <line x1={0} y1={-8} x2={0} y2={-(r - 14)} stroke={PUR} strokeWidth={18} strokeLinecap="round" />
    </g>
    <circle r={13} fill={PUR} />
    {label && (
      <text y={r + 130} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={120} fill={PUR}>
        a
      </text>
    )}
  </g>
);

// ============================ scenes ============================

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const d0 = at(scene, 0, 0.12);
  const pp = pop(f, d0);
  const wob = Math.sin((f - d0) / 4) * 22 * Math.max(0, 1 - (f - d0) / 70) + (f > d0 + 70 ? Math.sin(f / 22) * 5 : 0);
  return (
    <>
      <Eq y={260} tex={EQ} start={-100} size={92} />
      <Stage>
        <g opacity={Math.min(1, pp)}>
          <Dial cx={520} cy={560} turn={-40 + wob} scale={Math.max(0.01, pp)} />
        </g>
      </Stage>
      <Chip x={860} y={400} start={at(scene, 1, 0.05)} color={PUR} size={60}>
        exactly 3 solutions?
      </Chip>
      <Chip x={860} y={690} start={at(scene, 1, 0.6)} color={PUR} size={52}>
        sum of all such <span>a</span>?
      </Chip>
      <Note x={860} y={540} w={900} start={at(scene, 1, 0.35)} size={64}>
        How many <span style={{ color: PUR }}>a</span>? Guess!
      </Note>
    </>
  );
};

const CHOICE_TEX = ['\\dfrac{33}{16}', '\\dfrac{49}{16}', '\\dfrac{65}{16}', '\\dfrac{81}{16}', '\\dfrac{97}{16}'];

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Card x={120} y={110} w={1680} start={0} style={{ padding: '30px 40px' }}>
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 14, whiteSpace: 'nowrap' }}>
          <Under on={at(scene, 1, 0.2)} tex={EQ1} size={76} />
          <Under on={at(scene, 2, 0.1)} tex={EQ2} size={76} />
        </div>
        <div style={{ fontSize: 50, fontWeight: 600, lineHeight: 1.4, marginTop: 36, textAlign: 'center', opacity: ease(f, 6, 14) }}>
          For some real numbers <span style={{ color: PUR, fontWeight: 900 }}>a</span>, the equation has{' '}
          <Mark on={at(scene, 3, 0.15)}>exactly three</Mark> different real solutions. What is the{' '}
          <Mark on={at(scene, 3, 0.7)}>sum</Mark> of all such <span style={{ color: PUR, fontWeight: 900 }}>a</span>?
        </div>
      </Card>
      <Choices x={300} y={560} start={(i) => at(scene, 4, 0.12 + i * 0.17)} items={CHOICE_TEX.map((t, i) => <Tex key={i} tex={t} size={56} />)} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Eq y={110} tex={EQ} start={-100} size={72} />
      <Card x={300} y={310} w={1320} start={at(scene, 0, 0.12)}>
        <div style={{ fontSize: 60, fontWeight: 800, textAlign: 'center' }}>
          <span style={{ color: PUR }}>a</span> fixed <span style={{ color: C.muted }}>→</span> count the different real <span>x</span>
        </div>
      </Card>
      <Card x={300} y={510} w={1320} start={at(scene, 0, 0.45)} border={C.primary}>
        <div style={{ fontSize: 60, fontWeight: 800, textAlign: 'center', opacity: ease(f, at(scene, 0, 0.45), 8) }}>
          count = <Mark on={at(scene, 0, 0.55)}>3</Mark> <span style={{ color: C.muted }}>→</span> add those <span style={{ color: PUR }}>a</span>: the <Mark on={at(scene, 0, 0.85)}>sum</Mark>
        </div>
      </Card>
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 90, top: 130, ...fadeUp(f, 4), background: C.card, borderRadius: 26, padding: '16px 30px', boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }}>
        <Tex tex={EQ} size={60} />
      </div>
      <Choices x={90} y={330} start={() => 8} items={CHOICE_TEX.map((t, i) => <Tex key={i} tex={t} size={48} />)} />
      <Countdown scene={scene} seconds={5} x={1560} y={560} tick={TICK} />
    </>
  );
};

// ---------- Solution 1 ----------
const Sol1Flip: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const hl = (s: string) => `\\colorbox{#e4defe}{$\\color{${PUR}}${s}$}`;
  const eqHl = `x^4-(2${hl('a')}+1)x^2+6x+${hl('a^2')}-3${hl('a')}=0`;
  const pulse = 1 + 0.03 * Math.sin(f / 6) * (1 - ease(f, at(scene, 1, 0), 10));
  return (
    <>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 125, display: 'flex', justifyContent: 'center', transform: `scale(${pulse})` }}>
        <div style={{ whiteSpace: 'nowrap', opacity: ease(f, 0, 12) }}>
          <Tex tex={eqHl} size={76} />
        </div>
      </div>
      <Note x={960} y={250} w={1920} align="center" start={at(scene, 0, 0.55)} size={48} color={PUR}>
        a shows up only as a and a²
      </Note>
      <Chip x={470} y={340} start={at(scene, 1, 0.05)} color={C.ink} size={52}>
        variable: <span>x</span>
      </Chip>
      <Note x={850} y={346} w={200} align="center" start={at(scene, 1, 0.35)} size={64} color={C.muted}>
        ⟶
      </Note>
      <Chip x={1050} y={340} start={at(scene, 1, 0.45)} color={PUR} size={52}>
        variable: <span style={{ color: PUR }}>a</span>
      </Chip>
      <Eq y={455} tex={`-(2${A}+1)x^2=-2${A}x^2-x^2`} start={at(scene, 2, 0.05)} size={56} />
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 560, display: 'flex', justifyContent: 'center', alignItems: 'center', whiteSpace: 'nowrap' }}>
        <div style={fadeUp(f, at(scene, 2, 0.55))}>
          <Tex tex={`${A2}-(2x^2+3)${A}`} size={72} />
        </div>
        <div style={fadeUp(f, at(scene, 3, 0.1))}>
          <Tex tex={`+(x^4-x^2+6x)=0`} size={72} />
        </div>
      </div>
      <Chip x={420} y={700} start={at(scene, 3, 0.45)} color={PUR} size={44} center>
        {'a²'}: <Tex tex="1" size={48} />
      </Chip>
      <Chip x={960} y={700} start={at(scene, 3, 0.6)} color={PUR} size={44} center>
        {'a'}: <Tex tex="-(2x^2+3)" size={48} />
      </Chip>
      <Chip x={1500} y={700} start={at(scene, 3, 0.75)} color={C.ink} size={44} center>
        rest: <Tex tex="x^4-x^2+6x" size={48} />
      </Chip>
    </>
  );
};

const LC = 90; // formula scene: left column x
const RC = 1060; // right column x

const Sol1Formula: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const swap = at(scene, 2, 0.45);
  const expPlain = `=4x^4+12x^2+9-4x^4+4x^2-24x`;
  const expCancel = `=\\cancel{4x^4}+12x^2+9\\cancel{-4x^4}+4x^2-24x`;
  const cx = at(scene, 6, 0.55);
  return (
    <>
      <Eq x={LC} y={105} tex={`\\Delta=B^2-4C`} start={at(scene, 0, 0.3)} size={52} />
      <Eq x={RC} y={112} tex={`B=-(2x^2+3),\\ C=x^4-x^2+6x`} start={at(scene, 0, 0.6)} end={at(scene, 4, 0.1)} size={42} color={C.muted} />
      <Eq x={LC} y={190} tex={`\\Delta=(2x^2+3)^2-4(x^4-x^2+6x)`} start={at(scene, 1, 0.3)} size={48} />
      <Eq x={LC} y={275} tex={expPlain} start={at(scene, 2, 0.05)} end={swap} size={48} />
      <Eq x={LC} y={275} tex={expCancel} start={swap} size={48} />
      <Eq x={LC} y={360} tex={`=16x^2-24x+9`} start={at(scene, 2, 0.7)} size={48} />
      <div style={{ position: 'absolute', left: LC, top: 445, whiteSpace: 'nowrap', ...fadeUp(f, at(scene, 3, 0.2)) }}>
        <Hl on={at(scene, 3, 0.3)}>
          <Tex tex={`=(4x-3)^2`} size={54} />
        </Hl>
      </div>
      <Eq x={RC + 20} y={105} tex={`${A}=\\dfrac{(2x^2+3)\\pm(4x-3)}{2}`} start={at(scene, 4, 0.2)} size={54} />
      <Eq x={RC + 20} y={250} tex={`${A}=${g('x^2+2x')}`} start={at(scene, 5, 0.1)} size={60} />
      <Chip x={RC - 40} y={275} start={at(scene, 5, 0.1)} color={GRN} size={40} center style={{ padding: '0 14px' }}>+</Chip>
      <Eq x={RC + 20} y={370} tex={`${A}=${o('x^2-2x+3')}`} start={at(scene, 5, 0.55)} size={60} />
      <Chip x={RC - 40} y={395} start={at(scene, 5, 0.55)} color={ORG} size={40} center style={{ padding: '0 18px' }}>−</Chip>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 526, display: 'flex', justifyContent: 'center', ...fadeUp(f, at(scene, 6, 0.1)) }}>
        <div style={{ border: `7px solid ${C.primary}`, borderRadius: 24, padding: '8px 36px', background: C.card, whiteSpace: 'nowrap' }}>
          <Tex tex={PROD} size={54} />
        </div>
      </div>
      <Eq y={634} tex={`x^2(x^2-2x+3-${A})=x^4\\cancel{-2x^3}+3x^2-${A}x^2`} start={cx} size={50} />
      <Eq y={696} tex={`(2x-${A})(x^2-2x+3-${A})=\\cancel{2x^3}-4x^2+6x-${A}x^2-3${A}+${A2}`} start={cx + 8} size={50} />
      <Eq x={380} y={760} tex={`=x^4-(2${A}+1)x^2+6x+${A2}-3${A}`} start={cx + 22} size={54} />
      <Chip x={1400} y={765} start={cx + 34} color={OK} size={40}>
        <span style={{ color: OK }}>✓</span> multiplies back
      </Chip>
    </>
  );
};

/** a-number line, a from -3 to 4. */
const NL_X0 = 300;
const NL_U = 188;
const NX = (a: number) => NL_X0 + (a + 3) * NL_U;
const NumLine: React.FC<{ y: number; green: number; orange: number; labels?: boolean; strip?: number }> = ({ y, green, orange, labels = true, strip = 62 }) => {
  const yo = y - strip * 2;
  const yg = y - strip;
  return (
    <Stage>
      <line x1={NX(-3) - 40} y1={y} x2={NX(4) + 40} y2={y} stroke="#aab1c3" strokeWidth={6} strokeLinecap="round" />
      {[-3, -2, -1, 0, 1, 2, 3, 4].map((t) => (
        <g key={t}>
          <line x1={NX(t)} y1={y - 12} x2={NX(t)} y2={y + 12} stroke="#aab1c3" strokeWidth={5} />
          <text x={NX(t)} y={y + 52} textAnchor="middle" fontFamily={NUNITO} fontWeight={800} fontSize={44} fill={C.muted}>
            {t < 0 ? `−${-t}` : t}
          </text>
        </g>
      ))}
      <text x={NX(4) + 80} y={y + 16} fontFamily={NUNITO} fontWeight={900} fontSize={64} fill={PUR}>
        a
      </text>
      {green > 0 && (
        <g opacity={Math.min(1, green * 3)}>
          <line x1={NX(-1)} y1={yg} x2={NX(-1) + (NX(4) - NX(-1)) * green} y2={yg} stroke={GRN} strokeWidth={20} strokeLinecap="round" opacity={0.6} />
          <circle cx={NX(-1)} cy={yg} r={20} fill={GRN} stroke="#fff" strokeWidth={5} />
          {labels && (
            <>
              <text x={NX(-1) - 34} y={yg + 2} textAnchor="end" dominantBaseline="middle" fontFamily={NUNITO} fontWeight={800} fontSize={42} fill={GRN}>
                1 root
              </text>
              <text x={NX(0.6)} y={yg - 36} textAnchor="middle" fontFamily={NUNITO} fontWeight={800} fontSize={42} fill={GRN} opacity={green}>
                2 roots
              </text>
            </>
          )}
        </g>
      )}
      {orange > 0 && (
        <g opacity={Math.min(1, orange * 3)}>
          <line x1={NX(2)} y1={yo} x2={NX(2) + (NX(4) - NX(2)) * orange} y2={yo} stroke={ORG} strokeWidth={20} strokeLinecap="round" opacity={0.6} />
          <circle cx={NX(2)} cy={yo} r={20} fill={ORG} stroke="#fff" strokeWidth={5} />
          {labels && (
            <>
              <text x={NX(2) - 34} y={yo + 2} textAnchor="end" dominantBaseline="middle" fontFamily={NUNITO} fontWeight={800} fontSize={42} fill={ORG}>
                1 root
              </text>
              <text x={NX(3)} y={yo - 36} textAnchor="middle" fontFamily={NUNITO} fontWeight={800} fontSize={42} fill={ORG} opacity={orange}>
                2 roots
              </text>
            </>
          )}
        </g>
      )}
    </Stage>
  );
};

const Sol1Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const green = ease(f, at(scene, 3, 0.25), 40);
  const orange = ease(f, at(scene, 4, 0.25), 40);
  const mini = (x: number, start: number, tex: string, txt: string) => (
    <Card x={x} y={385} w={520} start={start} style={{ padding: '10px 18px', textAlign: 'center' }}>
      <Tex tex={tex} size={48} />
      <div style={{ fontSize: 44, fontWeight: 900, color: C.ink }}>{txt}</div>
    </Card>
  );
  return (
    <>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 100, display: 'flex', justifyContent: 'center' }}>
        <div style={{ whiteSpace: 'nowrap', border: `5px solid ${C.primary}`, borderRadius: 20, padding: '0 28px', background: C.card }}>
          <Tex tex={PROD} size={52} />
        </div>
      </div>
      <Eq x={130} y={195} tex={`${g(`x^2+2x-${A}=0`)}\\ \\Rightarrow\\ ${g(`(x+1)^2=${A}+1`)}`} start={at(scene, 1, 0.1)} size={54} />
      <Eq x={130} y={285} tex={`${o(`x^2-2x+3-${A}=0`)}\\ \\Rightarrow\\ ${o(`(x-1)^2=${A}-2`)}`} start={at(scene, 1, 0.5)} size={54} />
      {mini(130, at(scene, 2, 0.15), `(\\ldots)^2>0`, 'positive → 2 x')}
      {mini(700, at(scene, 2, 0.4), `(\\ldots)^2=0`, 'zero → 1 x')}
      {mini(1270, at(scene, 2, 0.65), `(\\ldots)^2<0`, 'negative → 0 x')}
      <NumLine y={760} green={green} orange={orange} />
    </>
  );
};

const Sol1Table: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const x0 = 240;
  const cw = 320;
  const cols = [
    { h: `${A}<-1`, v: '0', s: at(scene, 0, 0.3) },
    { h: `${A}=-1`, v: '1', s: at(scene, 0, 0.62) },
    { h: `-1<${A}<2`, v: '2', s: at(scene, 1, 0.5) },
    { h: `${A}=2`, v: '3', s: at(scene, 2, 0.05) },
    { h: `${A}>2`, v: '4', s: at(scene, 3, 0.05) },
  ];
  const ok = ease(f, at(scene, 2, 0.5), 12);
  return (
    <>
      <NumLine y={235} green={1} orange={1} labels={false} strip={48} />
      <div style={{ position: 'absolute', left: 60, top: 450, width: 180, fontSize: 40, fontWeight: 800, color: C.muted, ...fadeUp(f, 4) }}>total</div>
      {cols.map((c, i) => {
        const hl = i === 3;
        return (
          <div key={i}>
            <div style={{ position: 'absolute', left: x0 + i * cw, top: 345, width: cw - 12, height: 100, borderRadius: 20, background: hl && ok > 0 ? 'rgba(33,196,93,0.16)' : C.card, border: hl && ok > 0 ? `5px solid ${OK}` : `3px solid ${C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', ...fadeUp(f, c.s) }}>
              <Tex tex={c.h} size={46} />
            </div>
            <div style={{ position: 'absolute', left: x0 + i * cw, top: 455, width: cw - 12, height: 130, borderRadius: 20, background: C.card, border: `3px solid ${C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 84, fontWeight: 900, color: i === 3 ? OK : C.ink, ...fadeUp(f, c.s + 8) }}>
              {c.v}
              {i === 4 && <span style={{ color: RED }}>*</span>}
            </div>
          </div>
        );
      })}
      <Eq x={x0 + 3 * cw + 20} y={600} tex={g(`x=-1\\pm\\sqrt3`)} start={at(scene, 2, 0.4)} size={48} />
      <Eq x={x0 + 3 * cw + 20} y={675} tex={o(`x=1`)} start={at(scene, 2, 0.65)} size={48} />
      <div style={{ position: 'absolute', left: x0 + 3 * cw + 250, top: 335, fontSize: 70, fontWeight: 900, color: OK, opacity: ok }}>✓</div>
      <Note x={900} y={760} w={940} start={at(scene, 3, 0.55)} size={44} color={C.ink}>
        <span style={{ color: RED }}>*</span> 4, unless the two factors share a root
      </Note>
    </>
  );
};

const Sol1Shared: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = 100;
  const R = 1200;
  const shared = at(scene, 3, 0.1);
  const rootChip = (x: number, start: number, border: string, tex: string, both?: boolean) => (
    <div style={{ position: 'absolute', left: x, top: 555, ...fadeUp(f, start) }}>
      <div style={{ background: C.card, borderRadius: 22, padding: '4px 26px', border: both ? '5px solid transparent' : `5px solid ${border}`, backgroundImage: both ? `linear-gradient(${C.card}, ${C.card}), linear-gradient(90deg, ${GRN}, ${ORG})` : undefined, backgroundOrigin: 'border-box', backgroundClip: both ? 'padding-box, border-box' : undefined, whiteSpace: 'nowrap' }}>
        <Tex tex={tex} size={50} />
      </div>
    </div>
  );
  const tag = { background: C.card, border: `5px solid ${OK}`, borderRadius: 24, padding: '2px 26px' } as const;
  return (
    <>
      <Eq x={L} y={105} tex={g(`(x^2+2x-${A})=0`)} start={at(scene, 0, 0.2)} size={50} />
      <Eq x={L} y={185} tex={o(`-\\,(x^2-2x+3-${A})=0`)} start={at(scene, 0, 0.55)} size={50} />
      <div style={{ position: 'absolute', left: L, top: 262, width: 980, height: 5, background: C.ink, borderRadius: 3, opacity: ease(f, at(scene, 1, 0), 10) }} />
      <Eq x={L} y={280} tex={`(\\cancel{x^2}+2x\\cancel{-${A}})-(\\cancel{x^2}-2x+3\\cancel{-${A}})=4x-3`} start={at(scene, 1, 0.1)} size={44} />
      <Eq x={L} y={365} tex={`4x-3=0\\ \\Rightarrow\\ x=\\dfrac34`} start={at(scene, 1, 0.55)} size={56} />
      <Eq x={R} y={105} tex={`${A}=\\left(\\dfrac34\\right)^2+2\\cdot\\dfrac34`} start={at(scene, 2, 0.1)} size={46} />
      <Eq x={R} y={255} tex={`${A}=\\dfrac{9}{16}+\\dfrac{24}{16}`} start={at(scene, 2, 0.45)} size={50} />
      <Eq x={R} y={395} tex={`${A}=\\dfrac{33}{16}`} start={at(scene, 2, 0.8)} size={58} />
      <Chip x={R + 10} y={540} start={shared} color={OK} size={46}>
        <Tex tex={`\\dfrac{33}{16}>2`} size={48} /> <span style={{ color: OK }}>✓</span>
      </Chip>
      <Note x={L} y={500} w={600} start={shared + 8} size={36} color={C.muted}>
        shared by both factors
      </Note>
      {rootChip(L, shared + 10, GRN, `x=\\dfrac34`, true)}
      {rootChip(L + 330, shared + 24, GRN, g(`x=-\\dfrac{11}{4}`))}
      {rootChip(L + 700, shared + 38, ORG, o(`x=\\dfrac54`))}
      <Eq x={L} y={725} tex={`${A}=2`} start={at(scene, 4, 0.2)} size={56} style={tag} />
      <Eq x={L + 280} y={715} tex={`${A}=\\dfrac{33}{16}`} start={at(scene, 4, 0.5)} size={56} style={tag} />
      <Eq x={L + 780} y={718} tex={`\\dfrac{32}{16}+\\dfrac{33}{16}=\\dfrac{65}{16}`} start={at(scene, 5, 0.45)} size={52} />
      <AnswerChip x={1720} y={560} start={endOf(scene, 5) - 14} size={80}>
        C
      </AnswerChip>
      <Chime at={endOf(scene, 5) - 10} />
    </>
  );
};

// ---------- Solution 2: the plane (x horizontal, a vertical, a up) ----------
const U = 130;
const MX = (x: number) => 150 + (x + 3.5) * U;
const MA = (a: number) => 112 + (4.0 - a) * U;
const PL = { x0: 150, y0: 112, x1: 150 + 6 * U, y1: 112 + 5.5 * U };
const IX = (x: number) => 1060 + (x - 0.55) * 1000;
const IA = (a: number) => 670 - (a - 1.9) * 1200;
const GA = (x: number) => x * x + 2 * x;
const OA = (x: number) => x * x - 2 * x + 3;

type Cross = { x: number; green: boolean; orange: boolean };
const crossings = (a: number): Cross[] => {
  const out: Cross[] = [];
  const add = (x: number, green: boolean, orange: boolean) => {
    const m = out.find((c) => Math.abs(c.x - x) < 1e-9);
    if (m) {
      m.green = m.green || green;
      m.orange = m.orange || orange;
    } else out.push({ x, green, orange });
  };
  if (a + 1 >= -1e-12) {
    const r = Math.sqrt(Math.max(0, a + 1));
    add(-1 - r, true, false);
    add(-1 + r, true, false);
  }
  if (a - 2 >= -1e-12) {
    const r = Math.sqrt(Math.max(0, a - 2));
    add(1 - r, false, true);
    add(1 + r, false, true);
  }
  return out;
};
const inZoom = (c: Cross, a: number) => c.x >= 0.55 && c.x <= 1.35 && a >= 1.9 && a <= 2.3;

const bowlPath = (fn: (x: number) => number, x0 = -3.5, x1 = 2.5, m = MX, v = MA, step = 0.04) => {
  const pts: string[] = [];
  for (let x = x0; x <= x1 + 1e-9; x += step) pts.push(`${m(x).toFixed(1)} ${v(fn(x)).toFixed(1)}`);
  return 'M ' + pts.join(' L ');
};

const Plane: React.FC<{ draw: number; labels?: number }> = ({ draw, labels = 1 }) => (
  <>
    <defs>
      <clipPath id="plc">
        <rect x={PL.x0} y={PL.y0} width={PL.x1 - PL.x0} height={PL.y1 - PL.y0} rx={20} />
      </clipPath>
    </defs>
    <rect x={PL.x0} y={PL.y0} width={PL.x1 - PL.x0} height={PL.y1 - PL.y0} rx={20} fill="#fff" stroke={C.line} strokeWidth={3} />
    <g clipPath="url(#plc)">
      {[-3, -2, -1, 0, 1, 2].map((x) => <line key={`v${x}`} x1={MX(x)} y1={PL.y0} x2={MX(x)} y2={PL.y1} stroke="#eef0f5" strokeWidth={2} />)}
      {[-1, 0, 1, 2, 3, 4].map((a) => <line key={`h${a}`} x1={PL.x0} y1={MA(a)} x2={PL.x1} y2={MA(a)} stroke="#eef0f5" strokeWidth={2} />)}
      <line x1={PL.x0} y1={MA(0)} x2={PL.x1} y2={MA(0)} stroke="#aab1c3" strokeWidth={3.5} />
      <line x1={MX(0)} y1={PL.y0} x2={MX(0)} y2={PL.y1} stroke="#aab1c3" strokeWidth={3.5} />
      <path d={bowlPath(GA)} fill="none" stroke={GRN} strokeWidth={9} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} />
      <path d={bowlPath(OA)} fill="none" stroke={ORG} strokeWidth={9} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} />
    </g>
    {[-3, -2, -1, 1, 2].map((x) => (
      <text key={`tx${x}`} x={MX(x)} y={MA(0) + 36} textAnchor="middle" fontFamily={NUNITO} fontWeight={800} fontSize={32} fill={C.muted} opacity={labels}>
        {x < 0 ? `−${-x}` : x}
      </text>
    ))}
    {[-1, 1, 2, 3, 4].map((a) => (
      <text key={`ta${a}`} x={PL.x0 - 12} y={MA(a) + 10} textAnchor="end" fontFamily={NUNITO} fontWeight={800} fontSize={32} fill={C.muted} opacity={labels}>
        {a < 0 ? `−${-a}` : a}
      </text>
    ))}
    <text x={PL.x1 + 18} y={MA(0) + 12} fontFamily={NUNITO} fontWeight={900} fontSize={44} fill={C.ink}>x</text>
    <text x={MX(0) + 20} y={PL.y0 - 12} fontFamily={NUNITO} fontWeight={900} fontSize={44} fill={PUR}>a</text>
  </>
);

const Dotc: React.FC<{ cx: number; cy: number; c: Cross; s: number; r?: number }> = ({ cx, cy, c, s, r = 15 }) => {
  if (s <= 0.01) return null;
  const col = c.green && c.orange ? PUR : c.green ? GRN : ORG;
  return (
    <g>
      <circle cx={cx} cy={cy} r={r * s} fill={col === PUR ? '#fff' : col} stroke={col === PUR ? 'none' : '#fff'} strokeWidth={4} />
      {c.green && c.orange && (
        <>
          <circle cx={cx} cy={cy} r={(r + 8) * s} fill="none" stroke={GRN} strokeWidth={6} />
          <circle cx={cx} cy={cy} r={(r - 2) * s} fill="none" stroke={ORG} strokeWidth={6} />
        </>
      )}
    </g>
  );
};

const Sol2Curves: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const draw = ease(f, at(scene, 0, 0.35), 70);
  const lineOn = ease(f, at(scene, 1, 0.45), 12);
  const a = 0.5;
  const cr = crossings(a);
  const dp = pop(f, at(scene, 1, 0.55));
  return (
    <>
      <Stage>
        <Plane draw={draw} />
        <g clipPath="url(#plc)" opacity={lineOn}>
          <line x1={PL.x0} y1={MA(a)} x2={PL.x1} y2={MA(a)} stroke={PUR} strokeWidth={9} strokeLinecap="round" />
        </g>
        {lineOn > 0.2 && cr.map((c, i) => <Dotc key={i} cx={MX(c.x)} cy={MA(a)} c={c} s={dp} />)}
        <text x={PL.x1 - 20} y={MA(a) - 18} textAnchor="end" fontFamily={NUNITO} fontWeight={900} fontSize={42} fill={PUR} opacity={lineOn}>
          a = 0.5
        </text>
      </Stage>
      <Card x={1040} y={150} w={780} start={at(scene, 0, 0.1)} border={GRN}>
        <Tex tex={g(`${A}=x^2+2x`)} size={60} />
        <div style={{ fontSize: 38, fontWeight: 700, color: C.muted }}>left bowl</div>
      </Card>
      <Card x={1040} y={365} w={780} start={at(scene, 0, 0.45)} border={ORG}>
        <Tex tex={o(`${A}=x^2-2x+3`)} size={60} />
        <div style={{ fontSize: 38, fontWeight: 700, color: C.muted }}>right bowl</div>
      </Card>
      <Chip x={1040} y={600} start={at(scene, 1, 0.4)} color={PUR} size={50}>
        each crossing = one solution <span>x</span>
      </Chip>
    </>
  );
};

const Sol2Slide: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const steps: [number, number, string][] = [
    [at(scene, 0, 0.12), -1, '-1'],
    [at(scene, 1, 0.04), 0.5, '0.5'],
    [at(scene, 1, 0.5), 2, '2'],
    [at(scene, 2, 0.2), 2.03, '2.03'],
    [at(scene, 3, 0.4), 33 / 16, '33/16'],
    [at(scene, 4, 0.1), 3, '3'],
  ];
  let k = 0;
  steps.forEach((s, i) => {
    if (f >= s[0]) k = i;
  });
  const [t0, a, tag] = steps[k];
  const cr = crossings(a);
  const dp = pop(f, t0 + 3);
  const lineOp = ease(f, steps[0][0], 6);
  const inset = a >= 1.9 && a <= 2.3;
  const zoomOn = ease(f, at(scene, 1, 0.5), 12);
  const nTot = cr.length;
  const pulseCount = nTot === 3 && k >= 2;
  const note = ease(f, at(scene, 5, 0.1), 14);
  const sumTxt = ease(f, at(scene, 4, 0.45), 12);
  const tags: Record<string, string> = { '-1': 'a = −1', '0.5': 'a = 0.5', '2': 'a = 2', '2.03': 'a = 2.03', '33/16': 'a = 33/16', '3': 'a = 3' };
  const chipDy = a >= 1.9 && a < 2.5 ? 40 : -62;
  const ticksX = [0.6, 0.8, 1.0, 1.2];
  const ticksA = [2.0, 2.1, 2.2];
  return (
    <>
      <Stage>
        <Plane draw={1} labels={0.9} />
        <g clipPath="url(#plc)" opacity={lineOp}>
          <line x1={PL.x0} y1={MA(a)} x2={PL.x1} y2={MA(a)} stroke={PUR} strokeWidth={9} strokeLinecap="round" />
        </g>
        {cr.filter((c) => !(zoomOn > 0.1 && inZoom(c, a))).map((c, i) => <Dotc key={`${k}-${i}`} cx={MX(c.x)} cy={MA(a)} c={c} s={dp} />)}
        <rect x={MX(2.45) - 200} y={MA(a) + chipDy} width={200} height={48} rx={14} fill={PUR} />
        <text x={MX(2.45) - 100} y={MA(a) + chipDy + 25} textAnchor="middle" dominantBaseline="middle" fontFamily={NUNITO} fontWeight={900} fontSize={34} fill="#fff">
          {tags[tag]}
        </text>
        {/* zoom box + inset */}
        <g opacity={zoomOn}>
          <rect x={MX(0.55)} y={MA(2.3)} width={MX(1.35) - MX(0.55)} height={MA(1.9) - MA(2.3)} fill="none" stroke={C.ink} strokeWidth={4} strokeDasharray="10 7" />
          <line x1={MX(1.35)} y1={MA(2.3)} x2={1060} y2={190} stroke={C.ink} strokeWidth={3} strokeDasharray="10 8" opacity={0.5} />
          <line x1={MX(1.35)} y1={MA(1.9)} x2={1060} y2={670} stroke={C.ink} strokeWidth={3} strokeDasharray="10 8" opacity={0.5} />
          <defs>
            <clipPath id="ins">
              <rect x={1060} y={190} width={800} height={480} rx={18} />
            </clipPath>
          </defs>
          <rect x={1060} y={190} width={800} height={480} rx={18} fill="#fff" stroke={C.ink} strokeWidth={4} />
          <g clipPath="url(#ins)">
            {[0.6, 0.7, 0.8, 0.9, 1.0, 1.1, 1.2, 1.3].map((x) => <line key={x} x1={IX(x)} y1={190} x2={IX(x)} y2={670} stroke="#eef0f5" strokeWidth={2} />)}
            {[2.0, 2.1, 2.2].map((v) => <line key={v} x1={1060} y1={IA(v)} x2={1860} y2={IA(v)} stroke="#eef0f5" strokeWidth={2} />)}
            <path d={bowlPath(GA, 0.55, 1.35, IX, IA, 0.01)} fill="none" stroke={GRN} strokeWidth={8} />
            <path d={bowlPath(OA, 0.55, 1.35, IX, IA, 0.01)} fill="none" stroke={ORG} strokeWidth={8} />
            {inset && <line x1={1060} y1={IA(a)} x2={1860} y2={IA(a)} stroke={PUR} strokeWidth={8} opacity={lineOp} />}
            {inset && cr.filter((c) => inZoom(c, a)).map((c, i) => <Dotc key={`i${k}-${i}`} cx={IX(c.x)} cy={IA(a)} c={c} s={dp} r={17} />)}
          </g>
          {ticksX.map((x) => (
            <text key={x} x={IX(x)} y={712} textAnchor="middle" fontFamily={NUNITO} fontWeight={800} fontSize={32} fill={C.muted}>{x.toFixed(1)}</text>
          ))}
          {ticksA.map((v) => (
            <text key={v} x={1046} y={IA(v) + 10} textAnchor="end" fontFamily={NUNITO} fontWeight={800} fontSize={32} fill={C.muted}>{v.toFixed(1)}</text>
          ))}
          <text x={1460} y={162} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={40} fill={C.ink}>zoom in</text>
        </g>
      </Stage>
      <div style={{ position: 'absolute', left: 1060, top: 730, display: 'flex', alignItems: 'center', gap: 20, whiteSpace: 'nowrap', ...fadeUp(f, steps[0][0] + 4), opacity: note > 0.5 ? 0 : 1 }}>
        <div style={{ background: pulseCount ? OK : C.ink, color: '#fff', borderRadius: 20, padding: '6px 30px', fontSize: 56, fontWeight: 900, boxShadow: pulseCount ? '0 8px 28px rgba(33,196,93,0.4)' : '0 6px 18px rgba(30,40,80,0.22)', transform: `scale(${pulseCount ? 1 + 0.06 * Math.sin(f / 5) : 1})` }}>
          {nTot} {nTot === 1 ? 'crossing' : 'crossings'}
        </div>
      </div>
      <div style={{ position: 'absolute', left: 1500, top: 735, width: 380, fontSize: 40, fontWeight: 800, lineHeight: 1.25, color: C.ink, opacity: sumTxt * (1 - note) }}>
        <span style={{ color: PUR }}>a</span> = 2 or 33/16
        <br />
        sum 65/16
      </div>
      <Card x={1000} y={720} w={880} start={at(scene, 5, 0.1)} border={PUR} style={{ opacity: note, padding: '10px 20px' }}>
        <div style={{ fontSize: 40, fontWeight: 800, textAlign: 'center', whiteSpace: 'nowrap' }}>
          count solutions as a dial turns <span style={{ color: C.muted }}>→</span> draw it
        </div>
      </Card>
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ x: number; y: number; w: number; start: number; letter: string; children: React.ReactNode }> = ({ x, y, w, start, letter, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, border: `5px solid ${RED}`, borderRadius: 26, padding: '14px 26px 14px 100px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, start) }}>
      <div style={{ position: 'absolute', left: 22, top: 18, width: 62, height: 62, borderRadius: '50%', background: RED, color: '#fff', fontSize: 40, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{letter}</div>
      {children}
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const bad = (s: number) => <span style={{ color: RED, fontWeight: 900, fontSize: 44, opacity: ease(f, s, 10) }}> ✗</span>;
  return (
    <>
      <TrapCard x={60} y={105} w={930} start={at(scene, 0, 0.05)} letter="A">
        <div style={{ display: 'flex', alignItems: 'center', gap: 22, whiteSpace: 'nowrap' }}>
          <Tex tex={`\\dfrac{33}{16}`} size={46} />
          <div style={{ border: `4px dashed ${C.muted}`, borderRadius: 16, padding: '2px 18px', color: C.muted, fontSize: 44, fontWeight: 800, opacity: ease(f, at(scene, 0, 0.55), 10) }}>+ 2 ?</div>
          <span style={{ fontSize: 40, fontWeight: 800, color: C.muted, opacity: ease(f, at(scene, 0, 0.55), 10) }}>missing</span>
        </div>
      </TrapCard>
      <TrapCard x={60} y={265} w={930} start={at(scene, 1, 0.05)} letter="B">
        <Tex tex={`\\dfrac{33}{16}+\\dfrac{32}{16}-\\dfrac{16}{16}=\\dfrac{49}{16}`} size={46} />
        <div style={{ marginTop: 6, whiteSpace: 'nowrap', opacity: ease(f, at(scene, 1, 0.5), 12) }}>
          <Tex tex={`${A}=-1:\\ (x+1)^2=0\\Rightarrow x=-1`} size={40} />
        </div>
        <div style={{ whiteSpace: 'nowrap', opacity: ease(f, at(scene, 1, 0.65), 12) }}>
          <Tex tex={`(x-1)^2=-3\\Rightarrow\\text{none}`} size={40} />
          {bad(at(scene, 1, 0.8))}
          <span style={{ fontSize: 40, fontWeight: 800, color: RED, opacity: ease(f, at(scene, 1, 0.8), 10) }}> 1 solution</span>
        </div>
      </TrapCard>
      <TrapCard x={1020} y={105} w={840} start={at(scene, 2, 0.05)} letter="D">
        <Tex tex={`\\dfrac{33}{16}+\\dfrac{48}{16}=\\dfrac{81}{16}`} size={46} />
        <div style={{ marginTop: 4, opacity: ease(f, at(scene, 2, 0.5), 12) }}>
          <Tex tex={`${A}=3\\ \\text{instead of}\\ ${A}=2`} size={40} />
        </div>
      </TrapCard>
      <div style={{ position: 'absolute', left: 1020, top: 325, width: 840, background: C.card, border: `5px solid ${RED}`, borderRadius: 26, padding: '12px 26px', opacity: ease(f, at(scene, 3, 0.05), 12), boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
        <div style={{ whiteSpace: 'nowrap' }}><Tex tex={`${A}=3:\\ ${g('x^2+2x-3=(x+3)(x-1)')}`} size={40} /></div>
        <div style={{ whiteSpace: 'nowrap', opacity: ease(f, at(scene, 3, 0.3), 12) }}><Tex tex={`${o('x^2-2x=x(x-2)')}`} size={40} /></div>
        <div style={{ opacity: ease(f, at(scene, 3, 0.6), 12), whiteSpace: 'nowrap' }}>
          <Tex tex={`x=-3,\\ 0,\\ 1,\\ 2`} size={48} />
          {bad(at(scene, 3, 0.75))}
          <span style={{ fontSize: 40, fontWeight: 800, color: RED, opacity: ease(f, at(scene, 3, 0.75), 10) }}> 4 solutions</span>
        </div>
      </div>
      <TrapCard x={60} y={610} w={1800} start={at(scene, 4, 0.05)} letter="E">
        <div style={{ whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 40 }}>
          <Tex tex={`-\\dfrac{16}{16}+\\dfrac{32}{16}+\\dfrac{48}{16}+\\dfrac{33}{16}=\\dfrac{97}{16}`} size={46} />
          <span style={{ fontSize: 40, fontWeight: 800, color: C.muted, opacity: ease(f, at(scene, 4, 0.5), 12) }}>−1 + 2 + 3 + 33/16 ✗</span>
        </div>
      </TrapCard>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 200, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 14, whiteSpace: 'nowrap' }}>
        <div style={fadeUp(f, at(scene, 0, 0.25))}><Tex tex={`x^4-(2${A}+8)x^2`} size={84} /></div>
        <div style={fadeUp(f, at(scene, 1, 0.1))}><Tex tex={`+32x+${A2}-8${A}=0`} size={84} /></div>
      </div>
      <Card x={300} y={470} w={1320} start={at(scene, 2, 0.15)} border={PUR}>
        <div style={{ fontSize: 54, fontWeight: 800, textAlign: 'center' }}>
          Sum of all <span style={{ color: PUR }}>a</span> with exactly <Mark on={at(scene, 2, 0.5)}>3</Mark> different real solutions?
        </div>
      </Card>
    </>
  );
};

const Try2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 90, top: 160, ...fadeUp(f, 4), background: C.card, borderRadius: 26, padding: '16px 30px', boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }}>
        <Tex tex={VEQ} size={60} />
      </div>
      <div style={{ position: 'absolute', left: 90, top: 340, fontSize: 48, fontWeight: 800, ...fadeUp(f, 8) }}>
        Sum of all <span style={{ color: PUR }}>a</span> with exactly 3 different real solutions?
      </div>
      <Countdown scene={scene} seconds={5} x={1560} y={560} tick={TICK} />
    </>
  );
};

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const R2 = 1050;
  const chip = (x: number, start: number, border: string, tex: string) => (
    <div style={{ position: 'absolute', left: x, top: 635, ...fadeUp(f, start) }}>
      <div style={{ background: C.card, borderRadius: 22, padding: '4px 24px', border: `5px solid ${border}`, whiteSpace: 'nowrap' }}>
        <Tex tex={tex} size={52} />
      </div>
    </div>
  );
  return (
    <>
      <Eq x={90} y={105} tex={`${A2}-(2x^2+8)${A}+(x^4-8x^2+32x)=0`} start={at(scene, 0, 0.1)} size={50} />
      <Eq x={90} y={200} tex={`\\Delta=64x^2-128x+64=64(x-1)^2`} start={at(scene, 0, 0.55)} size={54} />
      <div style={{ position: 'absolute', left: 90, top: 315, ...fadeUp(f, at(scene, 1, 0.15)), whiteSpace: 'nowrap', border: `6px solid ${C.primary}`, borderRadius: 22, padding: '4px 28px', background: C.card }}>
        <Tex tex={`(${g(`x^2+4x-${A}`)})(${o(`x^2-4x+8-${A}`)})=0`} size={54} />
      </div>
      <Eq x={90} y={440} tex={o(`(x-2)^2=${A}-4`)} start={at(scene, 2, 0.1)} size={54} />
      <Eq x={90} y={540} tex={`${A}=4:\\ x=2,\\ -2\\pm2\\sqrt2`} start={at(scene, 2, 0.45)} size={54} />
      <Eq x={R2} y={440} tex={`8x-8=0\\ \\Rightarrow\\ x=1`} start={at(scene, 3, 0.15)} size={54} />
      <Eq x={R2} y={540} tex={`${A}=1^2+4\\cdot1=5`} start={at(scene, 3, 0.55)} size={54} />
      <Note x={R2} y={650} w={200} start={at(scene, 4, 0.05)} size={40} color={C.muted}>
        the roots:
      </Note>
      {chip(R2 + 190, at(scene, 4, 0.15), GRN, g('-5'))}
      {chip(R2 + 380, at(scene, 4, 0.25), C.ink, '1')}
      {chip(R2 + 520, at(scene, 4, 0.35), ORG, o('3'))}
      <Eq x={90} y={700} tex={`4+5=9`} start={at(scene, 4, 0.55)} size={70} color={OK} />
      <AnswerChip x={1000} y={705} start={endOf(scene, 4) - 14} size={80}>
        9
      </AnswerChip>
      <Chime at={endOf(scene, 4) - 10} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const card = (y: number, start: number, children: React.ReactNode) => (
    <Card x={160} y={y} w={1600} start={start} style={{ padding: '26px 40px', fontSize: 50, fontWeight: 800, textAlign: 'center', lineHeight: 1.35 }}>
      {children}
    </Card>
  );
  return (
    <>
      {card(190, at(scene, 0, 0.1), <>Letter only as <span style={{ color: PUR }}>a</span> and <span style={{ color: PUR }}>a²</span>? <span style={{ color: C.muted }}>→</span> solve for that letter</>)}
      {card(470, at(scene, 1, 0.1), <>Two quadratics <span style={{ color: C.muted }}>→</span> 3 solutions = a <span style={{ color: GRN }}>double root</span> or a <span style={{ color: ORG }}>shared root</span></>)}
      <SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-flip': Sol1Flip,
  'sol1-formula': Sol1Formula,
  'sol1-count': Sol1Count,
  'sol1-table': Sol1Table,
  'sol1-shared': Sol1Shared,
  'sol2-curves': Sol2Curves,
  'sol2-slide': Sol2Slide,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail: the equation big, a dial knob labelled a, no tag. No bowls, no answers, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Which', <span key="t"><span style={{ color: PUR }}>a</span> Works?</span>]}>
    <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
      <div style={{ background: '#fff', borderRadius: 28, padding: '14px 24px', boxShadow: '0 10px 30px rgba(30,40,80,0.10)', textAlign: 'center' }}>
        <div style={{ whiteSpace: 'nowrap' }}><Tex tex={EQ1} size={58} /></div>
        <div style={{ whiteSpace: 'nowrap' }}><Tex tex={EQ2} size={58} /></div>
      </div>
      <svg viewBox="-190 -170 380 400" style={{ width: 300, height: 316, marginBottom: 12 }}>
        <Dial cx={0} cy={0} r={100} turn={35} />
      </svg>
    </div>
  </ThumbFrame>
);
