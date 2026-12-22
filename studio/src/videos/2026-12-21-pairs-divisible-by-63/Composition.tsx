import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { Answer, Mark } from '../../lib/ui';
import { SignOff } from '../../lib/Brand';
import { ThumbFrame } from '../../lib/Thumb';
import { NUNITO } from '../../lib/fonts';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-21-pairs-divisible-by-63';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GOOD = C.green; // cells that work
const TRAP = C.red;
const NINE = C.violet; // the 9-part
const SEVEN = C.primary; // the 7-part
const AMBER = C.amber;
const BLUE = C.blue;
const CHOICES = ['13', '26', '28', '48', '52'];
const T = String.raw;
const tc = (col: string, tex: string) => `\\textcolor{${col}}{${tex}}`;
const rem = (x: number, y: number) => (x * x + x * y + y * y) % 7;

// ---------- helpers ----------

const Eq: React.FC<{ x?: number; y: number; tex: string; start: number; size?: number; color?: string; out?: number }> = ({
  x = 0, y, tex, start, size = 56, color = C.ink, out,
}) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : fadeTo(f, out, 0, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o, transform: s.transform }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Tag: React.FC<{ x: number; y: number; start: number; color?: string; size?: number; w?: number; center?: boolean; out?: number; weight?: number; children: React.ReactNode }> = ({
  x, y, start, color = C.ink, size = 44, w, center, out, weight = 900, children,
}) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : fadeTo(f, out, 0, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: center ? x - (w ?? 800) / 2 : x, top: y, width: w, textAlign: center ? 'center' : 'left', fontSize: size, fontWeight: weight, color, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.25, opacity: o, transform: s.transform }}>
      {children}
    </div>
  );
};

const Box: React.FC<{ x: number; y: number; w: number; h: number; start: number; bg?: string; border?: string; radius?: number; out?: number; children?: React.ReactNode }> = ({
  x, y, w, h, start, bg = C.card, border = C.line, radius = 18, out, children,
}) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start, 10);
  const o = (s.opacity as number) * (out === undefined ? 1 : fadeTo(f, out, 0, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: radius, background: bg, border: `4px solid ${border}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16, whiteSpace: 'nowrap', fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.06)', opacity: o, transform: s.transform }}>
      {children}
    </div>
  );
};

/** Fades a whole group of children out from frame `at`. */
const Out: React.FC<{ at: number; children: React.ReactNode }> = ({ at: a, children }) => {
  const f = useCurrentFrame();
  const o = fadeTo(f, a, 0, 12);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

/** Check or cross, popping in at `start`. (x, y) = centre. */
const Mk: React.FC<{ kind: 'ok' | 'no' | 'grey'; x: number; y: number; start: number; size?: number }> = ({ kind, x, y, start, size = 64 }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  if (s <= 0) return null;
  const col = kind === 'ok' ? C.green : kind === 'no' ? C.red : '#9aa1b0';
  return (
    <svg width={size} height={size} viewBox="0 0 54 54" style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, transform: `scale(${s})` }}>
      <circle cx={27} cy={27} r={27} fill={col} />
      {kind === 'ok' ? (
        <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      ) : (
        <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />
      )}
    </svg>
  );
};

const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
    {children}
  </svg>
);

const Trophy: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    <path d="M25 8 H75 V35 Q75 60 50 62 Q25 60 25 35 Z" fill="#f5b50a" />
    <path d="M25 18 H10 Q10 40 28 44 M75 18 H90 Q90 40 72 44" stroke="#f5b50a" strokeWidth={6} fill="none" />
    <rect x={45} y={62} width={10} height={16} fill="#f5b50a" />
    <rect x={30} y={78} width={40} height={11} rx={4} fill="#d99a05" />
  </svg>
);

const Sfx: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={Math.max(0, start)} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- question card + choices ----------

const QuestionCard: React.FC<{ x: number; y: number; w: number; size: number; start: number; mark?: { pairs?: number; div?: number } }> = ({ x, y, w, size, start, mark = {} }) => {
  const f = useCurrentFrame();
  const M = (on: number | undefined, children: React.ReactNode) => (on === undefined ? <>{children}</> : <Mark on={on}>{children}</Mark>);
  const t = size * 1.05;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 32, padding: '30px 48px', fontSize: size, fontWeight: 700, lineHeight: 1.45, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, start) }}>
      <div style={{ whiteSpace: 'nowrap' }}>
        Pick whole numbers <Tex tex="a" size={t} /> and <Tex tex="b" size={t} />, with <Tex tex="1\le a\le 42" size={t} /> and <Tex tex="1\le b\le 42" size={t} />.
      </div>
      <div style={{ whiteSpace: 'nowrap' }}>
        For {M(mark.pairs, 'how many ordered pairs')} <Tex tex="(a,b)" size={t} /> is <Tex tex="a^2+ab+b^2" size={t} /> {M(mark.div, <>divisible by <Tex tex="63?" size={t} /></>)}
      </div>
    </div>
  );
};

const ChoiceRow: React.FC<{ x: number; y: number; size?: number; start: (i: number) => number; ok?: number; okStart?: number; gap?: number }> = ({ x, y, size = 44, start, ok, okStart = 0, gap = 20 }) => {
  const f = useCurrentFrame();
  const g = ok === undefined ? 0 : ease(f, okStart, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap }}>
      {CHOICES.map((c, i) => {
        const isOk = i === ok && g > 0.5;
        return (
          <div key={i} style={{ ...fadeUp(f, start(i), 10), background: isOk ? 'rgba(33,196,93,0.2)' : C.card, border: `4px solid ${isOk ? C.green : 'transparent'}`, borderRadius: 18, padding: '10px 22px', fontSize: size, fontWeight: 800, boxShadow: isOk ? '0 0 30px rgba(33,196,93,0.55)' : '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}>
            <span style={{ color: C.muted, fontSize: size * 0.72, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

// ---------- Scene: intro ----------

const NumCard: React.FC<{ x: number; y: number; name: string; letter: string; color: string; num: number | null }> = ({ x, y, name, letter, color, num }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: 420, height: 400, background: C.card, border: `5px solid ${color}`, borderRadius: 32, boxSizing: 'border-box', boxShadow: '0 8px 30px rgba(30,40,80,0.08)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
    <div style={{ fontSize: 56, fontWeight: 900, color }}>{name}: {letter}</div>
    <div style={{ fontSize: 170, fontWeight: 900, color: num === null ? C.muted : C.ink, lineHeight: 1.1 }}>{num === null ? '?' : num}</div>
    <div style={{ fontSize: 48, fontWeight: 800, color: C.muted }}>1 – 42</div>
  </div>
);

const SAMPLES: [number, number][] = [[5, 17], [20, 3], [41, 41]];

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = [at(scene, 1, 0.08), at(scene, 1, 0.38), at(scene, 1, 0.68)];
  const idx = f >= t[2] ? 2 : f >= t[1] ? 1 : f >= t[0] ? 0 : -1;
  const pair = idx < 0 ? null : SAMPLES[idx];
  return (
    <>
      <NumCard x={110} y={170} name="Maya" letter="a" color={BLUE} num={pair ? pair[0] : null} />
      <NumCard x={560} y={170} name="Leo" letter="b" color={AMBER} num={pair ? pair[1] : null} />
      {idx >= 0 && <Mk kind="grey" x={535} y={680} start={t[idx] + 6} size={90} />}
      <Eq x={1090} y={190} start={-100} size={104} tex="a^2+ab+b^2" />
      {idx >= 0 && <Tag x={450} y={735} start={t[idx] + 8} size={44} color={C.muted}>no prize</Tag>}
      <Tag x={1090} y={370} start={-100} size={100} color={NINE}>÷ 63 ?</Tag>
      <div style={{ position: 'absolute', left: 1240, top: 540 }}>
        <Trophy size={190} />
      </div>
    </>
  );
};

// ---------- Scene: question / name / try ----------

const Question: SceneComponent = ({ scene }) => (
  <>
    <QuestionCard x={100} y={160} w={1700} size={50} start={at(scene, 0, 0)} mark={{ pairs: at(scene, 1, 0.3), div: at(scene, 1, 0.65) }} />
    <ChoiceRow x={110} y={560} size={52} start={(i) => at(scene, 2, 0.12 + i * 0.17)} />
  </>
);

const NameScene: SceneComponent = () => (
  <>
    <QuestionCard x={100} y={160} w={1700} size={50} start={-100} />
    <ChoiceRow x={110} y={560} size={52} start={() => -100} />
  </>
);

const PauseScene = (seconds: number): SceneComponent => ({ scene }) => (
  <>
    <QuestionCard x={60} y={150} w={1330} size={38} start={-100} />
    <ChoiceRow x={60} y={460} size={46} gap={14} start={() => -100} />
    <Countdown scene={scene} seconds={seconds} x={1640} y={520} tick={TICK} />
  </>
);

// ---------- Scene: asked ----------

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const ox = 170;
  const oy = 190;
  const cell = 100;
  const n = 6;
  const dot = (a: number, b: number, color: string, start: number, k: string) => {
    const p = pop(f, start);
    return <circle key={k} cx={ox + (a - 0.5) * cell} cy={oy + (b - 0.5) * cell} r={36 * Math.min(1, p)} fill={color} />;
  };
  const p5 = pop(f, at(scene, 0, 0.8));
  return (
    <>
      <Svg>
        {range(n).flatMap((i) => range(n).map((j) => <rect key={`${i}-${j}`} x={ox + i * cell} y={oy + j * cell} width={cell} height={cell} fill="#fff" stroke={C.line} strokeWidth={2} />))}
        {range(n).map((i) => (
          <g key={i}>
            <text x={ox + (i + 0.5) * cell} y={oy - 16} fontFamily={NUNITO} fontWeight={800} fontSize={40} textAnchor="middle" fill={C.muted}>{i + 1}</text>
            <text x={ox - 18} y={oy + (i + 0.5) * cell + 14} fontFamily={NUNITO} fontWeight={800} fontSize={40} textAnchor="end" fill={C.muted}>{i + 1}</text>
          </g>
        ))}
        {dot(1, 2, BLUE, at(scene, 0, 0.12), 'a')}
        {dot(2, 1, AMBER, at(scene, 0, 0.45), 'b')}
        <circle cx={ox + 4.5 * cell} cy={oy + 4.5 * cell} r={36 * Math.min(1, p5)} fill={NINE} />
      </Svg>
      <Tag x={ox + 1.2 * n * cell} y={oy - 110} start={0} center w={n * cell} size={44} color={C.muted}>Maya's a →</Tag>
      <Eq x={880} y={200} start={at(scene, 0, 0.2)} size={80} tex={T`${tc(BLUE, '(1,2)')}\;\neq\;${tc(AMBER, '(2,1)')}`} />
      <Tag x={880} y={320} start={at(scene, 0, 0.3)} size={44} color={C.muted}>two different dots: the order counts</Tag>
      <Box x={880} y={440} w={760} h={110} start={at(scene, 0, 0.75)} border={NINE} bg={C.violetSoft}>
        <Tex tex="(5,5)" size={60} />
        <span style={{ fontSize: 44 }}>is allowed</span>
      </Box>
      <Eq x={880} y={640} start={at(scene, 1, 0.3)} size={84} tex={T`42\times42=1764`} />
      <Tag x={880} y={760} start={at(scene, 1, 0.6)} size={44} color={C.muted}>pairs to check</Tag>
    </>
  );
};

// ---------- Scene: sol1-rewrite ----------

const Rewrite: SceneComponent = ({ scene }) => (
  <>
    <Eq x={130} y={160} start={at(scene, 0, 0.12)} size={84} tex={T`63=${tc(NINE, '9')}\times${tc(SEVEN, '7')}`} />
    <Tag x={800} y={185} start={at(scene, 0, 0.55)} size={50} color={NINE}>9 first</Tag>
    <Eq x={130} y={290} start={at(scene, 1, 0.3)} size={68} tex={T`a^2+ab+b^2=(a-b)^2+3ab`} />
    <Eq x={130} y={410} start={at(scene, 2, 0.15)} size={58} tex={T`(a-b)^2=a^2-2ab+b^2`} />
    <Eq x={130} y={505} start={at(scene, 2, 0.5)} size={58} tex={T`a^2-2ab+b^2+3ab=a^2+ab+b^2`} />
    <Eq x={130} y={610} start={at(scene, 3, 0.15)} size={64} tex="3ab" />
    <Tag x={290} y={625} start={at(scene, 3, 0.25)} size={46} color={NINE}>is a multiple of 3</Tag>
    <Eq x={810} y={610} start={at(scene, 3, 0.55)} size={64} tex="(a-b)^2" />
    <Tag x={1120} y={625} start={at(scene, 3, 0.65)} size={46} color={NINE}>must be one too</Tag>
    <Box x={130} y={725} w={1100} h={100} start={at(scene, 4, 0.55)} border={NINE} bg={C.violetSoft}>
      <span style={{ fontSize: 56 }}>a − b is a multiple of 3</span>
    </Box>
  </>
);

// ---------- Scene: sol1-nine ----------

const Nine: SceneComponent = ({ scene }) => (
  <>
    <Eq x={100} y={170} start={at(scene, 0, 0.1)} size={64} tex="(a-b)^2" />
    <Tag x={400} y={185} start={at(scene, 0, 0.15)} size={46} color={C.muted} out={at(scene, 0, 0.5)}>multiple of 3</Tag>
    <Tag x={400} y={185} start={at(scene, 0, 0.55)} size={50} color={NINE}>multiple of 9</Tag>
    <Eq x={100} y={300} start={at(scene, 1, 0.1)} size={64} tex="3ab" />
    <Tag x={290} y={315} start={at(scene, 1, 0.15)} size={44} color={NINE}>must be a multiple of 9</Tag>
    <Eq x={100} y={410} start={at(scene, 1, 0.6)} size={64} tex="ab" />
    <Tag x={290} y={425} start={at(scene, 1, 0.65)} size={44} color={NINE}>a multiple of 3</Tag>
    <Tag x={100} y={545} start={at(scene, 2, 0.1)} size={46}>a or b is a multiple of 3</Tag>
    <Tag x={100} y={625} start={at(scene, 2, 0.3)} size={46}>a − b is a multiple of 3</Tag>
    <Box x={640} y={690} w={330} h={110} start={at(scene, 2, 0.65)} border={NINE} bg={C.violetSoft} radius={26}>
      <span style={{ fontSize: 62, fontWeight: 900, color: NINE }}>BOTH are</span>
    </Box>
    <Eq x={1080} y={170} start={at(scene, 3, 0.15)} size={56} tex={T`a=1,\;b=4`} />
    <Eq x={1080} y={255} start={at(scene, 3, 0.35)} size={56} tex={T`1+4+16=21=3\times7`} />
    <Mk kind="ok" x={1120} y={400} start={at(scene, 3, 0.65)} size={58} />
    <Tag x={1180} y={372} start={at(scene, 3, 0.65)} size={44}>divisible by 3</Tag>
    <Mk kind="no" x={1120} y={485} start={at(scene, 3, 0.85)} size={58} />
    <Tag x={1180} y={457} start={at(scene, 3, 0.85)} size={44} color={TRAP}>not by 9</Tag>
    <Eq x={1080} y={570} start={at(scene, 4, 0.1)} size={52} tex={T`(3x)^2+(3x)(3y)+(3y)^2`} />
    <Eq x={1080} y={650} start={at(scene, 4, 0.4)} size={52} tex={T`=\colorbox{#e3dcff}{$9$}x^2+\colorbox{#e3dcff}{$9$}xy+\colorbox{#e3dcff}{$9$}y^2`} />
    <Box x={1080} y={740} w={300} h={80} start={at(scene, 4, 0.75)} border={NINE} bg={C.violetSoft} radius={40}>
      <span style={{ fontSize: 46, fontWeight: 900, color: NINE }}>9 done</span>
    </Box>
    <Mk kind="ok" x={1430} y={780} start={at(scene, 4, 0.85)} size={56} />
  </>
);

// ---------- Scene: sol1-table ----------

const Table7: React.FC<{ ox: number; oy: number; cell: number; headStart: number; numStart: (r: number) => number; greenStart: (r: number) => number; patStart: number }> = ({
  ox, oy, cell, headStart, numStart, greenStart, patStart,
}) => {
  const f = useCurrentFrame();
  const W = 7 * cell;
  const h = ease(f, headStart, 10);
  const pat = ease(f, patStart, 10);
  return (
    <g opacity={h}>
      {range(7).flatMap((r) => range(7).map((c) => {
        const good = rem(r, c) === 0;
        const gs = good ? greenStart(r) : 1e9;
        const p = gs < 1e8 ? Math.min(1, pop(f, gs)) : 0;
        const no = ease(f, numStart(r) + c * 2, 8);
        let stroke = C.line;
        let sw = 2;
        if (good && r >= 1 && p > 0 && pat > 0) {
          stroke = c === (2 * r) % 7 ? NINE : AMBER;
          sw = 6;
        } else if (p > 0) {
          stroke = GOOD;
          sw = 4;
        }
        return (
          <g key={`${r}-${c}`}>
            <rect x={ox + c * cell} y={oy + r * cell} width={cell} height={cell} fill="#fff" stroke={C.line} strokeWidth={2} />
            {p > 0 && <rect x={ox + c * cell + 3} y={oy + r * cell + 3} width={cell - 6} height={cell - 6} rx={10} fill="rgba(33,196,93,0.38)" stroke={stroke} strokeWidth={sw} opacity={p} />}
            <text x={ox + (c + 0.5) * cell} y={oy + (r + 0.5) * cell + 15} fontFamily={NUNITO} fontWeight={p > 0.5 ? 900 : 700} fontSize={p > 0.5 ? 50 : 46} textAnchor="middle" fill={p > 0.5 ? '#0f7a37' : C.ink} opacity={no}>{rem(r, c)}</text>
          </g>
        );
      }))}
      <g opacity={h}>
        {range(7).map((i) => (
          <g key={i}>
            <text x={ox + (i + 0.5) * cell} y={oy - 14} fontFamily={NUNITO} fontWeight={900} fontSize={46} textAnchor="middle" fill={C.ink}>{i}</text>
            <text x={ox - 18} y={oy + (i + 0.5) * cell + 15} fontFamily={NUNITO} fontWeight={900} fontSize={46} textAnchor="end" fill={C.ink}>{i}</text>
          </g>
        ))}
        <text x={ox + W + 18} y={oy - 14} fontFamily={NUNITO} fontWeight={900} fontSize={48} textAnchor="start" fill={C.ink}>y →</text>
        <text x={ox - 18} y={oy - 66} fontFamily={NUNITO} fontWeight={900} fontSize={48} textAnchor="end" fill={C.ink}>x ↓</text>
      </g>
      <rect x={ox} y={oy} width={W} height={W} fill="none" stroke={C.ink} strokeOpacity={0.35} strokeWidth={3} />
    </g>
  );
};

const Table: SceneComponent = ({ scene }) => {
  const l4 = at(scene, 3, 0);
  return (
    <>
      <Out at={l4}>
        <Eq x={100} y={160} start={at(scene, 0, 0.1)} size={64} tex={T`a=3x,\;b=3y`} />
        <Eq x={100} y={250} start={at(scene, 0, 0.5)} size={56} tex={T`1\le x,y\le14`} />
        <Eq x={100} y={350} start={at(scene, 1, 0.1)} size={56} tex={T`a^2+ab+b^2=9\,\boxed{x^2+xy+y^2}`} />
        <Tag x={100} y={450} start={at(scene, 1, 0.55)} size={48} color={SEVEN}>this part needs a 7</Tag>
        <Eq x={100} y={560} start={at(scene, 2, 0.1)} size={60} tex={T`x\to x+7`} />
        <Tag x={100} y={650} start={at(scene, 2, 0.3)} size={46} color={SEVEN}>adds a multiple of 7</Tag>
        <Tag x={100} y={720} start={at(scene, 2, 0.6)} size={46} color={C.muted}>so only remainders by 7 matter</Tag>
      </Out>
      <Svg>
        <Table7
          ox={1000} oy={190} cell={92}
          headStart={at(scene, 3, -0.05)}
          numStart={(r) => at(scene, 3, 0.1 + r * 0.11)}
          greenStart={(r) => (r === 0 ? at(scene, 4, 0.55) : at(scene, 5, 0.05 + (r - 1) * 0.15))}
          patStart={at(scene, 5, 0.8)}
        />
      </Svg>
      <Eq x={100} y={170} start={at(scene, 3, 0.2)} size={56} tex={T`x^2+xy+y^2\bmod 7`} />
      <Tag x={100} y={285} start={at(scene, 3, 0.7)} size={42} color={C.muted}>green = remainder 0</Tag>
      <Box x={100} y={350} w={300} h={84} start={at(scene, 5, 0.85)} border={NINE}><span style={{ fontSize: 50, color: NINE, fontWeight: 900 }}>y = 2x</span></Box>
      <Box x={440} y={350} w={300} h={84} start={at(scene, 5, 0.9)} border={AMBER}><span style={{ fontSize: 50, color: AMBER, fontWeight: 900 }}>y = 4x</span></Box>
      <Eq x={100} y={490} start={at(scene, 6, 0.1)} size={52} tex={T`x^2+x(2x)+(2x)^2`} out={at(scene, 7, 0)} />
      <Eq x={100} y={565} start={at(scene, 6, 0.4)} size={52} tex={T`=x^2+2x^2+4x^2=7x^2`} out={at(scene, 7, 0)} />
      <Eq x={100} y={490} start={at(scene, 7, 0.1)} size={52} tex={T`x^2+x(4x)+(4x)^2`} />
      <Eq x={100} y={565} start={at(scene, 7, 0.4)} size={52} tex={T`=x^2+4x^2+16x^2=21x^2`} />
      <Eq x={100} y={720} start={at(scene, 8, 0.25)} size={76} color="#0f7a37" tex={T`1+6\times2=13`} />
    </>
  );
};

// ---------- Scene: sol1-blocks ----------

const GREEN7: [number, number][] = range(7).flatMap((r) => range(7).map((c): [number, number] => [r, c])).filter(([r, c]) => rem((r + 1) % 7, (c + 1) % 7) === 0);

const Blocks14: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const ox = 260;
  const oy = 190;
  const cell = 46;
  const B = 7 * cell;
  const pos = [[0, 0], [1, 0], [0, 1], [1, 1]] as const; // [col block, row block]
  const from = [0, 0, 0, 1];
  const t0 = [at(scene, 0, 0.08), at(scene, 0, 0.3), at(scene, 0, 0.5), at(scene, 0, 0.72)];
  return (
    <>
      <Svg>
        {range(14).flatMap((i) => range(14).map((j) => <rect key={`${i}-${j}`} x={ox + i * cell} y={oy + j * cell} width={cell} height={cell} fill="#fff" stroke={C.line} strokeWidth={1.5} />))}
        {pos.map(([bx, by], k) => {
          if (f < t0[k]) return null;
          const fp = pos[from[k]];
          const p = k === 0 ? 1 : ease(f, t0[k], 20);
          const dx = (fp[0] - bx) * B * (1 - p);
          const dy = (fp[1] - by) * B * (1 - p);
          const o = k === 0 ? ease(f, t0[0], 10) : 1;
          return (
            <g key={k} transform={`translate(${ox + bx * B + dx},${oy + by * B + dy})`} opacity={o}>
              {GREEN7.map(([r, c]) => <rect key={`${r}-${c}`} x={c * cell + 3} y={r * cell + 3} width={cell - 6} height={cell - 6} rx={7} fill="rgba(33,196,93,0.5)" stroke={GOOD} strokeWidth={3} />)}
            </g>
          );
        })}
        <rect x={ox} y={oy} width={14 * cell} height={14 * cell} fill="none" stroke={C.ink} strokeOpacity={0.4} strokeWidth={4} />
        <line x1={ox + B} y1={oy} x2={ox + B} y2={oy + 2 * B} stroke={C.ink} strokeOpacity={0.55} strokeWidth={5} />
        <line x1={ox} y1={oy + B} x2={ox + 2 * B} y2={oy + B} stroke={C.ink} strokeOpacity={0.55} strokeWidth={5} />
        {['1–7', '8–14'].map((t, i) => (
          <g key={t}>
            <text x={ox + (i + 0.5) * B} y={oy - 16} fontFamily={NUNITO} fontWeight={900} fontSize={42} textAnchor="middle" fill={C.ink}>{t}</text>
            <text x={ox - 18} y={oy + (i + 0.5) * B + 15} fontFamily={NUNITO} fontWeight={900} fontSize={42} textAnchor="end" fill={C.ink}>{t}</text>
          </g>
        ))}
        <text x={ox + 2 * B + 18} y={oy - 16} fontFamily={NUNITO} fontWeight={900} fontSize={48} textAnchor="start" fill={C.ink}>y →</text>
        <text x={ox - 130} y={oy - 16} fontFamily={NUNITO} fontWeight={900} fontSize={48} textAnchor="end" fill={C.ink}>x ↓</text>
      </Svg>
      <Tag x={1000} y={190} start={at(scene, 0, 0.1)} size={46} color={C.muted}>every remainder shows up twice</Tag>
      <Tag x={1000} y={275} start={at(scene, 0, 0.42)} size={54}>×2 across</Tag>
      <Tag x={1000} y={350} start={at(scene, 0, 0.72)} size={54}>×2 down</Tag>
      <Tag x={1000} y={460} start={at(scene, 1, 0.25)} size={58} color="#0f7a37">each green cell ×4</Tag>
      <Eq x={1000} y={550} start={at(scene, 2, 0.42)} size={92} color="#0f7a37" tex={T`4\times13=52`} />
      <ChoiceRow x={990} y={730} size={42} gap={12} start={() => at(scene, 2, 0.3)} ok={4} okStart={at(scene, 2, 0.6)} />
      <Sfx start={at(scene, 2, 0.64)} />
    </>
  );
};

// ---------- Scene: sol2-factor ----------

const Factor: SceneComponent = ({ scene }) => (
  <>
    <Eq x={110} y={160} start={at(scene, 0, 0.1)} size={60} tex={T`a=3x,\;b=3y`} />
    <Eq x={700} y={160} start={at(scene, 0, 0.4)} size={60} tex={T`\boxed{x^2+xy+y^2}`} />
    <Eq x={110} y={290} start={at(scene, 1, 0.2)} size={76} tex={T`(x-2y)(x-4y)`} />
    <Eq x={110} y={400} start={at(scene, 2, 0.2)} size={76} tex={T`=x^2-6xy+8y^2`} />
    <Eq x={110} y={530} start={at(scene, 3, 0.1)} size={56} tex={T`(x^2+xy+y^2)-(x^2-6xy+8y^2)=7xy-7y^2`} />
    <Tag x={110} y={620} start={at(scene, 3, 0.65)} size={50} color={SEVEN}>multiple of 7</Tag>
    <Tag x={110} y={715} start={at(scene, 4, 0.15)} size={50}>7 divides the sum  ⇔  7 divides the product</Tag>
    <Tag x={1000} y={315} start={at(scene, 5, 0.1)} size={50} color={SEVEN}>7 is prime, so it divides</Tag>
    <Box x={1000} y={395} w={360} h={100} start={at(scene, 5, 0.35)} border={BLUE}><Tex tex="x-2y" size={58} /></Box>
    <Tag x={1385} y={420} start={at(scene, 5, 0.5)} size={46}>or</Tag>
    <Box x={1460} y={395} w={360} h={100} start={at(scene, 5, 0.6)} border={AMBER}><Tex tex="x-4y" size={58} /></Box>
  </>
);

// ---------- Scene: sol2-count ----------

const NumCell: React.FC<{ x: number; y: number; v: number | string; start: number; color?: string; bg?: string }> = ({ x, y, v, start, color = C.ink, bg = '#fff' }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 8);
  if (p <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 96, height: 84, borderRadius: 16, background: bg, border: `3px solid ${C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, color, opacity: p, boxSizing: 'border-box' }}>{v}</div>
  );
};

const Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const X0 = 480;
  const row = (y: number, label: string, vals: (number | string)[], start: (i: number) => number, color: string, bg: string) => (
    <>
      <Tag x={110} y={y + 14} start={start(0)} size={46} color={color} w={340}>{label}</Tag>
      {vals.map((v, i) => <NumCell key={i} x={X0 + i * 110} y={y} v={v} start={start(i)} color={color === C.ink ? C.ink : color} bg={bg} />)}
    </>
  );
  const l4 = at(scene, 3, 0);
  const vc = ease(f, at(scene, 3, 0.1), 12);
  const hit = ease(f, at(scene, 5, 0.2), 12);
  return (
    <>
      <Out at={l4}>
        {row(180, 'y', [1, 2, 3, 4, 5, 6, 7], (i) => at(scene, 0, 0.05), C.muted, '#fff')}
        {row(290, '2y mod 7', [2, 4, 6, 1, 3, 5, 0], (i) => at(scene, 0, 0.2 + i * 0.09), BLUE, 'rgba(60,131,246,0.12)')}
        <Tag x={1270} y={305} start={at(scene, 0, 0.85)} size={40} color={BLUE}>each remainder once</Tag>
        {row(400, '4y mod 7', [4, 1, 5, 2, 6, 3, 0], (i) => at(scene, 2, 0.5 + i * 0.05), AMBER, 'rgba(245,159,10,0.14)')}
        <Eq x={110} y={525} start={at(scene, 1, 0.15)} size={52} tex={T`x=3,\;y=5:\;3-10=-7`} />
        <Mk kind="ok" x={910} y={555} start={at(scene, 1, 0.45)} size={52} />
        <Eq x={110} y={610} start={at(scene, 1, 0.55)} size={52} tex={T`x=3,\;y=12:\;3-24=-21`} />
        <Mk kind="ok" x={980} y={640} start={at(scene, 1, 0.85)} size={52} />
        <Eq x={110} y={715} start={at(scene, 2, 0.3)} size={64} color="#0f7a37" tex={T`14\times2=28\;\;+\,28`} />
      </Out>
      <Svg>
        <g opacity={vc}>
          <circle cx={480} cy={470} r={215} fill="rgba(60,131,246,0.16)" stroke={BLUE} strokeWidth={6} />
          <circle cx={780} cy={470} r={215} fill="rgba(245,159,10,0.18)" stroke={AMBER} strokeWidth={6} />
          <text x={400} y={490} fontFamily={NUNITO} fontWeight={900} fontSize={72} textAnchor="middle" fill={BLUE}>28</text>
          <text x={860} y={490} fontFamily={NUNITO} fontWeight={900} fontSize={72} textAnchor="middle" fill={AMBER}>28</text>
          <text x={630} y={500} fontFamily={NUNITO} fontWeight={900} fontSize={100} textAnchor="middle" fill={hit > 0.5 ? '#0f7a37' : C.ink}>{hit > 0.5 ? '4' : '?'}</text>
        </g>
      </Svg>
      <Tag x={330} y={190} start={at(scene, 3, 0.2)} size={46} color={BLUE} w={300} center>x − 2y works</Tag>
      <Tag x={930} y={190} start={at(scene, 3, 0.3)} size={46} color={AMBER} w={300} center>x − 4y works</Tag>
      <Eq x={1100} y={200} start={at(scene, 4, 0.2)} size={62} tex={T`2y\equiv x\equiv4y`} />
      <Tag x={1100} y={300} start={at(scene, 4, 0.55)} size={46}>so the gap, 2y, is a multiple of 7</Tag>
      <Eq x={1100} y={400} start={at(scene, 5, 0.2)} size={48} tex={T`(7,7),(7,14),(14,7),(14,14)`} />
      <Eq x={1100} y={490} start={at(scene, 5, 0.6)} size={64} tex={T`2\times2=4`} />
      <Eq x={1100} y={600} start={at(scene, 6, 0.3)} size={86} color="#0f7a37" tex={T`28+28-4=52`} />
      <Box x={150} y={735} w={1600} h={92} start={at(scene, 7, 0.35)} border={SEVEN} bg={C.primarySoft}>
        <span style={{ fontSize: 48, color: C.ink }}>Sum stuck? Look for a hidden product.</span>
      </Box>
    </>
  );
};

// ---------- Scene: traps ----------

const TrapCard: React.FC<{ x: number; y: number; start: number; title: string; children: React.ReactNode }> = ({ x, y, start, title, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 820, height: 330, borderRadius: 28, background: '#fff', border: `5px solid ${TRAP}`, boxSizing: 'border-box', padding: '16px 30px', boxShadow: '0 8px 24px rgba(239,67,67,0.12)', ...fadeUp(f, start) }}>
      <div style={{ fontSize: 52, fontWeight: 900, color: TRAP }}>{title}</div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 34, marginTop: 14 }}>{children}</div>
    </div>
  );
};

const MiniBlocks: React.FC<{ size: number; start: number }> = ({ size, start }) => {
  const f = useCurrentFrame();
  const g = 12;
  const s = (size - g) / 2;
  const o = ease(f, start, 12);
  return (
    <div style={{ position: 'relative', width: size, height: size, flexShrink: 0, opacity: o }}>
      {[0, 1, 2, 3].map((k) => (
        <div key={k} style={{ position: 'absolute', left: (k % 2) * (s + g), top: Math.floor(k / 2) * (s + g), width: s, height: s, borderRadius: 12, boxSizing: 'border-box', background: k === 0 ? 'rgba(33,196,93,0.38)' : '#eceef3', border: `5px solid ${k === 0 ? GOOD : '#d5d9e3'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, color: C.muted }}>
          {k === 0 ? '13' : '?'}
        </div>
      ))}
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const strike = ease(f, at(scene, 1, 0.55), 10);
  return (
    <>
      <TrapCard x={100} y={150} start={at(scene, 0, 0.05)} title="Choice A: 13">
        <MiniBlocks size={190} start={at(scene, 0, 0.2)} />
        <div style={{ fontSize: 42, fontWeight: 800, lineHeight: 1.25 }}>one block only. The other three are missing!</div>
      </TrapCard>
      <TrapCard x={980} y={150} start={at(scene, 1, 0.05)} title="Choice B: 26">
        <div style={{ position: 'relative', display: 'inline-block' }}>
          <Tex tex={T`13\times2=26`} size={64} />
          <div style={{ position: 'absolute', left: -8, right: -8, top: '50%', height: 8, borderRadius: 4, background: TRAP, transform: `rotate(-4deg) scaleX(${strike})` }} />
        </div>
        <div style={{ opacity: ease(f, at(scene, 1, 0.7), 10), display: 'flex', alignItems: 'center', gap: 14, fontSize: 40, fontWeight: 800, color: '#0f7a37' }}>
          <span>but</span><Tex tex={T`13\times4`} size={64} color="#0f7a37" />
        </div>
      </TrapCard>
      <TrapCard x={100} y={510} start={at(scene, 2, 0.05)} title="Choice C: 28">
        <div style={{ whiteSpace: 'nowrap', flexShrink: 0 }}><Tex tex={T`4\times7=28`} size={64} /></div>
        <div style={{ fontSize: 40, fontWeight: 800, lineHeight: 1.25, opacity: ease(f, at(scene, 2, 0.5), 10) }}>one partner per row: 1 + 6 cells</div>
      </TrapCard>
      <TrapCard x={980} y={510} start={at(scene, 3, 0.05)} title="Choice D: 48">
        <div style={{ whiteSpace: 'nowrap', flexShrink: 0 }}><Tex tex={T`4\times12=48`} size={64} /></div>
        <div style={{ fontSize: 40, fontWeight: 800, lineHeight: 1.25, opacity: ease(f, at(scene, 3, 0.5), 10) }}>the (0,0) cell is missing in each block</div>
      </TrapCard>
    </>
  );
};

// ---------- Scene: variant ----------

const VariantCard: React.FC<{ start: number; mark?: number; w?: number; size?: number }> = ({ start, mark, w = 1700, size = 54 }) => {
  const f = useCurrentFrame();
  const t = size * 1.05;
  return (
    <div style={{ position: 'absolute', left: 100, top: 190, width: w, background: C.card, borderRadius: 32, padding: '34px 48px', fontSize: size, fontWeight: 700, lineHeight: 1.5, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, start) }}>
      Now <Tex tex="1\le a\le 78" size={t} /> and <Tex tex="1\le b\le 78" size={t} />. How many ordered pairs <Tex tex="(a,b)" size={t} /> make{' '}
      <Tex tex="a^2+ab+b^2" size={t} />{' '}
      <span style={{ whiteSpace: 'nowrap' }}>{mark === undefined ? <>divisible by <Tex tex="117" size={t} /></> : <Mark on={mark}>divisible by <Tex tex="117" size={t} /></Mark>}?</span>
    </div>
  );
};

const Variant: SceneComponent = ({ scene }) => (
  <>
    <VariantCard start={at(scene, 0, 0.4)} mark={at(scene, 1, 0.5)} />
    <Tag x={100} y={600} start={at(scene, 1, 0.7)} size={50} color={C.muted}>same method, new numbers</Tag>
  </>
);

const Try2: SceneComponent = ({ scene }) => (
  <>
    <VariantCard start={-100} w={1330} size={46} />
    <Countdown scene={scene} seconds={5} x={1640} y={520} tick={TICK} />
  </>
);

// ---------- Scene: variant-sol ----------

const VariantSol: SceneComponent = ({ scene }) => (
  <>
    <Out at={at(scene, 4, 0)}>
      <Eq x={110} y={160} start={at(scene, 0, 0.15)} size={72} tex={T`117=${tc(NINE, '9')}\times${tc(AMBER, '13')}`} />
      <Eq x={700} y={168} start={at(scene, 0, 0.6)} size={56} tex={T`a=3x,\;b=3y`} />
      <Eq x={110} y={290} start={at(scene, 1, 0.2)} size={56} tex={T`x=1,\;y=3:\;1+3+9=13`} />
      <Eq x={110} y={390} start={at(scene, 2, 0.15)} size={56} tex={T`x=1,\;y=9:\;1+9+81=91=7\times13`} />
      <Tag x={110} y={485} start={at(scene, 2, 0.65)} size={46} color={C.muted}>only two in row 1</Tag>
      <Eq x={110} y={580} start={at(scene, 3, 0.15)} size={60} tex={T`y=3x\;\text{or}\;9x`} />
    </Out>
    <Out at={at(scene, 4, 0)}>
      <Eq x={110} y={690} start={at(scene, 3, 0.55)} size={64} color="#0f7a37" tex={T`1+12\times2=25`} />
      <Tag x={720} y={712} start={at(scene, 3, 0.7)} size={44} color={C.muted}>cells per block</Tag>
    </Out>
    <Eq x={110} y={170} start={at(scene, 4, 0)} size={64} color="#0f7a37" tex={T`1+12\times2=25`} />
    <Tag x={720} y={192} start={at(scene, 4, 0)} size={44} color={C.muted}>cells per block</Tag>
    <Eq x={110} y={290} start={at(scene, 4, 0.12)} size={64} tex={T`x,y\le26`} />
    <Tag x={110} y={400} start={at(scene, 4, 0.3)} size={46}>78 = 3 × 26 and 26 = 2 × 13</Tag>
    <Tag x={110} y={475} start={at(scene, 4, 0.4)} size={46} color={C.muted}>so 2 blocks across, 2 down</Tag>
    <Eq x={110} y={590} start={at(scene, 4, 0.8)} size={90} color="#0f7a37" tex={T`4\times25=100`} />
    <Answer x={1500} y={520} value="100" start={at(scene, 4, 0.88)} chime={CHIME} />
  </>
);

// ---------- Scene: recap ----------

const Recap: SceneComponent = ({ scene }) => (
  <>
    <div style={{ position: 'absolute', left: 150, top: 160, transform: 'scale(0.62)', transformOrigin: 'top left', opacity: ease(useCurrentFrame(), at(scene, 0, 0.05), 10) }}>
      <NumCard x={0} y={0} name="Maya" letter="a" color={BLUE} num={null} />
    </div>
    <div style={{ position: 'absolute', left: 430, top: 160, transform: 'scale(0.62)', transformOrigin: 'top left', opacity: ease(useCurrentFrame(), at(scene, 0, 0.1), 10) }}>
      <NumCard x={0} y={0} name="Leo" letter="b" color={AMBER} num={null} />
    </div>
    <Tag x={760} y={170} start={at(scene, 0, 0.3)} size={92} color="#0f7a37">52 winning pairs</Tag>
    <Tag x={760} y={300} start={at(scene, 0, 0.55)} size={62}>out of 1764</Tag>
    <Box x={150} y={480} w={1620} h={340} start={at(scene, 1, 0.1)} border={NINE} bg={C.card} radius={32}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 18, whiteSpace: 'normal', padding: '0 40px' }}>
        <div style={{ fontSize: 52, fontWeight: 900, color: NINE }}>Split the divisor: 63 = 9 × 7</div>
        <div style={{ fontSize: 44, opacity: ease(useCurrentFrame(), at(scene, 1, 0.35), 10) }}>The 9 forces a and b to be multiples of 3.</div>
        <div style={{ fontSize: 44, opacity: ease(useCurrentFrame(), at(scene, 1, 0.6), 10) }}>A remainder table handles the 7.</div>
      </div>
    </Box>
    <SignOff start={at(scene, 2, 0.1)} text="Happy solving!" />
  </>
);

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  name: NameScene,
  asked: Asked,
  try1: PauseScene(5),
  'sol1-rewrite': Rewrite,
  'sol1-nine': Nine,
  'sol1-table': Table,
  'sol1-blocks': Blocks14,
  'sol2-factor': Factor,
  'sol2-count': Count,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`2026-12-21-pairs-divisible-by-63-thumb`): two number cards, the sum over 63, a faint grey "?" grid. No answer.
export const Thumb: React.FC = () => {
  const card = (letter: string, color: string) => (
    <div style={{ width: 250, height: 130, borderRadius: 26, background: '#fff', border: `6px solid ${color}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16, fontWeight: 900, boxShadow: '0 6px 18px rgba(30,40,80,0.08)' }}>
      <span style={{ fontSize: 84, color }}>{letter}</span>
      <span style={{ fontSize: 44, color: C.muted }}>1–42</span>
    </div>
  );
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Which', 'Pairs', 'Win?']}>
      <div style={{ position: 'relative', width: '100%', height: '100%', background: C.card, borderRadius: 36, boxShadow: '0 8px 28px rgba(30,40,80,0.07)', display: 'flex', flexDirection: 'column', alignItems: 'center', paddingTop: 26, gap: 4 }}>
        <div style={{ display: 'flex', gap: 24 }}>{card('a', BLUE)}{card('b', AMBER)}</div>
        <div style={{ marginTop: 6 }}><Tex tex="a^2+ab+b^2" size={84} /></div>
        <div style={{ fontSize: 76, fontWeight: 900, color: NINE, lineHeight: 1 }}>÷ 63</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 30px)', gap: 3, marginTop: 14, opacity: 0.35 }}>
          {range(49).map((i) => <div key={i} style={{ width: 30, height: 30, borderRadius: 6, background: '#eceef3', color: C.muted, fontSize: 22, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>?</div>)}
        </div>
      </div>
    </ThumbFrame>
  );
};
