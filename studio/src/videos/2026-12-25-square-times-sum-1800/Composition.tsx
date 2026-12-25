import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, Explainer, at } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti, Mark } from '../../lib/ui';

export const SLUG = '2026-12-25-square-times-sum-1800';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`);
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const OR = '#f59f0a'; // gap d = x - y
const BL = '#3c83f6'; // sum x + y
const PU = '#7b61ff'; // x
const GR = '#21c45d'; // y
const RD = C.red;
const GAP = `{\\color{${OR}}(x-y)}`;
const SUM = `{\\color{${BL}}(x+y)}`;
const EQ = 'x^3+y^3=x^2y+xy^2+1800';
const CH = ['4', '6', '8', '10', '16'];

/** Frame (scene-relative) where `needle` starts in line i. */
const W = (scene: Scene, i: number, needle: string) => {
  const line = scene.lines[i];
  const t = line.text.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
  const k = t.toLowerCase().indexOf(needle.toLowerCase());
  if (k < 0) throw new Error(`"${needle}" not in line ${i}: ${t}`);
  return line.from + Math.round((k / t.length) * line.frames * 0.9);
};
const endV = (scene: Scene, i: number, off = -6) => scene.lines[i].from + scene.lines[i].frames + off;

/** Absolutely placed block that fades up at `s` and (optionally) out at `e`. */
const A: React.FC<{ x: number; y: number; s: number; e?: number; w?: number; c?: boolean; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, s, e, w = 1000, c, style, children }) => {
  const f = useCurrentFrame();
  const o = e === undefined ? 1 : 1 - ease(f, e, 10);
  const st = fadeUp(f, s, 12);
  return (
    <div style={{ position: 'absolute', left: c ? x - w / 2 : x, top: y, width: c ? w : undefined, textAlign: c ? 'center' : 'left', whiteSpace: 'nowrap', ...style, ...st, opacity: (st.opacity as number) * o }}>
      {children}
    </div>
  );
};
const T: React.FC<{ x: number; y: number; s: number; e?: number; tex: string; size?: number; color?: string; c?: boolean; w?: number; style?: React.CSSProperties }> = ({ tex, size = 56, color, ...r }) => (
  <A {...r}><Tex tex={tex} size={size} color={color} /></A>
);
const Tag: React.FC<{ x: number; y: number; s: number; e?: number; color?: string; c?: boolean; w?: number; size?: number; pad?: number; children: React.ReactNode }> = ({ color = C.violet, size = 40, pad = 26, children, ...r }) => (
  <A {...r}>
    <span style={{ display: 'inline-block', background: color, color: '#fff', borderRadius: 999, padding: `6px ${pad}px`, fontSize: size, fontWeight: 900 }}>{children}</span>
  </A>
);
const PTag: React.FC<{ x: number; y: number; s: number; e?: number; w: number; color: string; top: string; bot: string }> = ({ color, top, bot, ...r }) => (
  <A {...r} c>
    <span style={{ display: 'inline-block', background: color, color: '#fff', borderRadius: 28, padding: '4px 10px', fontSize: 38, fontWeight: 900, lineHeight: 1.1 }}>{top}<br />{bot}</span>
  </A>
);
const Card: React.FC<{ x: number; y: number; s: number; e?: number; w?: number; border?: string; children: React.ReactNode }> = ({ x, y, s, e, w, border = C.line, children }) => (
  <A x={x} y={y} s={s} e={e} style={{ background: C.card, borderRadius: 20, padding: '10px 28px', border: `4px solid ${border}`, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', width: w, boxSizing: 'border-box' }}>{children}</A>
);
const Chime: React.FC<{ at: number }> = ({ at: a }) => (
  <Sequence from={a} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
const Cross: React.FC<{ x: number; y: number; s: number; e?: number; r?: number }> = ({ x, y, s, e, r = 34 }) => {
  const f = useCurrentFrame();
  const p = ease(f, s, 10) * (e === undefined ? 1 : 1 - ease(f, e, 8));
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, pointerEvents: 'none' }} viewBox="0 0 1920 1080">
      <g opacity={p} stroke={RD} strokeWidth={10} strokeLinecap="round">
        <line x1={x - r} y1={y - r} x2={x + r} y2={y + r} />
        <line x1={x + r} y1={y - r} x2={x - r} y2={y + r} />
      </g>
    </svg>
  );
};
const Sv: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080 }} viewBox="0 0 1920 1080">{children}</svg>
);
const Pair: React.FC<{ x: number; y: number; s: number; e?: number; tex: string; color?: string; border?: string }> = ({ x, y, s, e, tex, color, border }) => (
  <Card x={x} y={y} s={s} e={e} border={border ?? C.line}><Tex tex={tex} size={48} color={color} /></Card>
);

// ---------- shared question card ----------
const ChoiceRow: React.FC<{ x: number; y: number; lit?: (i: number) => number; green?: boolean; ring?: number; ringAt?: number }> = ({ x, y, lit, green, ring = 0, ringAt = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22 }}>
      {CH.map((c, i) => {
        const l = lit ? ease(f, lit(i), 8) : 0;
        const g = green && i === 2;
        return (
          <div key={i} style={{ background: g ? C.primary : l > 0.5 ? C.violetSoft : C.card, color: g ? '#fff' : C.ink, border: `4px solid ${g ? C.primary : l > 0.5 ? C.violet : C.line}`, borderRadius: 18, padding: '10px 28px', fontSize: 52, fontWeight: 800, transform: `scale(${1 + 0.08 * l})`, position: 'relative', whiteSpace: 'nowrap' }}>
            <span style={{ color: g ? '#fff' : C.muted, fontSize: 34, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}
            {i === 4 && ring > 0 && (
              <svg width={170} height={110} viewBox="0 0 170 110" style={{ position: 'absolute', left: -10, top: -14, opacity: ease(f, ringAt, 6) }}>
                <ellipse cx={85} cy={55} rx={78} ry={46} fill="none" stroke={RD} strokeWidth={7} strokeDasharray="10 9" strokeDashoffset={-ring * 30} pathLength={1} />
              </svg>
            )}
          </div>
        );
      })}
    </div>
  );
};

const QCard: React.FC<{ n?: string; mark?: number[]; hl?: number; x?: number; y?: number; choices?: boolean; lit?: (i: number) => number; s?: number }> = ({ n = '1800', mark = [], hl = 0, x = 270, y = 150, choices = true, lit, s = 0 }) => {
  const f = useCurrentFrame();
  const parts = ['x^3', '+y^3', '=', 'x^2y', '+xy^2', `+${n}`];
  return (
    <>
      <A x={x} y={y} s={s} style={{ fontSize: 50, fontWeight: 700, lineHeight: 1.4 }}>
        How many <Mark on={mark[0] ?? 99999}>ordered pairs of integers</Mark> (x, y) satisfy
      </A>
      <A x={x} y={y + 90} s={s}>
        {parts.map((p, i) => {
          const l = ease(f, hl + i * 14, 8);
          const big = n !== '1800' && i === 5 ? ease(f, mark[1] ?? 99999, 10) : 0;
          return (
            <span key={i} style={{ display: 'inline-block', background: l > 0.5 || big > 0.5 ? C.violetSoft : 'transparent', borderRadius: 10, padding: '0 6px', marginRight: 4 }}>
              <Tex tex={p} size={84} color={big > 0.5 ? RD : undefined} />
            </span>
          );
        })}
      </A>
      {choices && <ChoiceRow x={x} y={y + 250} lit={lit} />}
    </>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t16 = W(scene, 0, 'sixteen');
  const tx = W(scene, 0, 'wrong');
  const t1 = at(scene, 1, 0);
  return (
    <>
      <T x={960} y={120} s={0} c w={1700} tex={EQ} size={104} />
      <A x={960} y={270} s={0} c w={1700} style={{ fontSize: 60, fontWeight: 800 }}>How many integer pairs (x, y)?</A>
      <Tag x={960} y={375} s={t16} c w={400} color={C.violet} size={64}>16</Tag>
      <Cross x={1150} y={415} s={tx} r={30} />
      {Array.from({ length: 16 }, (_, i) => {
        const r = Math.floor(i / 4);
        const c = i % 4;
        const wob = [2, 5, 9, 12].includes(i) ? Math.sin((f - t1) / 5 + i) * 5 * ease(f, t1 + 10, 10) : 0;
        return (
          <div key={i} style={{ position: 'absolute', left: 285 + c * 350, top: 490 + r * 88, width: 320, height: 72, borderRadius: 16, background: C.card, border: `3px dashed ${C.line}`, boxShadow: '0 3px 10px rgba(30,40,80,0.06)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 50, fontWeight: 800, color: C.muted, opacity: ease(f, t1 + i * 2, 8), transform: `translateY(${wob}px) rotate(${wob * 0.6}deg)` }}>
            ( ? , ? )
          </div>
        );
      })}
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const l0 = scene.lines[0];
  return (
    <QCard hl={l0.from + 20} mark={[at(scene, 1, 0.25)]} lit={(i) => at(scene, 2, 0.1 + i * 0.15)} />
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const n1 = at(scene, 1, 0.05);
  const n2 = at(scene, 2, 0.05);
  const n3 = at(scene, 3, 0.05);
  const nl = [-3, -2, -1, 0, 1, 2, 3];
  return (
    <>
      <T x={960} y={130} s={0} c w={1700} tex={EQ} size={84} />
      <A x={0} y={0} s={n1} e={n2}>
        <Sv>
          <line x1={330} y1={470} x2={1590} y2={470} stroke="#98a2b3" strokeWidth={6} />
          <rect x={330} y={452} width={cx(0) - 330} height={36} rx={18} fill={OR} opacity={0.35} />
          {nl.map((t) => (
            <g key={t}>
              <line x1={cx(t)} y1={450} x2={cx(t)} y2={490} stroke="#98a2b3" strokeWidth={6} />
              <circle cx={cx(t)} cy={470} r={t < 0 ? 18 : 10} fill={t < 0 ? OR : '#98a2b3'} opacity={t < 0 ? ease(f, n1 + 6 + (t + 3) * 8, 8) : 1} />
            </g>
          ))}
        </Sv>
        {nl.map((t) => (
          <div key={t} style={{ position: 'absolute', left: cx(t) - 60, top: 505, width: 120, textAlign: 'center' }}>
            <Tex tex={t < 0 ? `-${-t}` : `${t}`} size={56} color={t < 0 ? OR : undefined} />
          </div>
        ))}
      </A>
      <Tag x={960} y={620} s={n1 + 20} e={n2} c w={1400} color={OR} size={46}>integers: …, −2, −1, 0, 1, 2, …</Tag>
      <T x={620} y={380} s={n2} e={n3} c w={500} tex="(a,\,b)" size={84} />
      <T x={960} y={380} s={n2 + 10} e={n3} c w={200} tex="\neq" size={84} color={RD} />
      <T x={1300} y={380} s={n2 + 20} e={n3} c w={500} tex="(b,\,a)" size={84} />
      <Tag x={960} y={540} s={n2 + 40} e={n3} c w={900} color={C.violet} size={46}>2 different pairs</Tag>
      <Tag x={960} y={340} s={n3} c w={900} color={C.primary} size={64}>How many pairs?</Tag>
      <Tag x={960} y={500} s={n3 + 30} c w={900} color={C.violet} size={50}>look for structure</Tag>
    </>
  );
};
const cx = (t: number) => 960 + t * 200;

// ---------- try ----------
const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={110} y={170} />
    <Countdown scene={scene} seconds={5} x={1560} y={580} tick={TICK} />
  </>
);

// ---------- sol1-factor ----------
const S1Factor: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0.05) => at(scene, i, t);
  const f = useCurrentFrame();
  const o2 = s(2, 0);
  const pop5 = ease(f, s(4, 0.55), 12);
  const gapC = (on: boolean) => (on ? GAP : '(x-y)');
  return (
    <>
      <T x={270} y={135} s={s(0)} tex="x^3+y^3-x^2y-xy^2=1800" />
      <T x={270} y={235} s={s(1)} tex="(x^3-x^2y)-(xy^2-y^3)=1800" />
      <T x={1230} y={245} s={s(1, 0.2)} tex="-xy^2+y^3=-(xy^2-y^3)" size={48} style={{ color: C.muted }} />
      <A x={270} y={335} s={s(1, 0.45)}>
        <Tex tex={`{\\color{${PU}}x^2}${f >= o2 ? GAP : '(x-y)'}-{\\color{${GR}}y^2}${f >= o2 ? GAP : '(x-y)'}=1800`} size={56} />
      </A>
      <A x={270} y={435} s={s(2, 0.3)}>
        <Tex tex={`${gapC(true)}(x^2-y^2)=1800`} size={56} />
      </A>
      <T x={1190} y={445} s={s(3)} tex="x^2-y^2=(x-y)(x+y)" size={52} />
      <T x={270} y={555} s={s(4, 0.05)} tex={`${GAP}${GAP}${SUM}=1800`} />
      <A x={270} y={675} s={s(4, 0.55)} style={{ border: `6px solid ${C.primary}`, borderRadius: 22, padding: '10px 36px', background: C.primarySoft, transform: `scale(${0.9 + 0.1 * pop5})` }}>
        <Tex tex={`{\\color{${OR}}(x-y)}^2${SUM}=1800`} size={78} />
      </A>
    </>
  );
};

// ---------- sol1-list ----------
const TILE = [330, 440, 550, 800, 910, 1160, 1270];
const TCOL = [2, 2, 2, 3, 3, 5, 5];
const S1List: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0.05) => at(scene, i, t);
  const chips = [1, 2, 3, 5, 6, 10, 15, 30];
  const chipT = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => at(scene, 5, 0.38 + i * 0.07));
  const pm = s(6, 0.05);
  return (
    <>
      <T x={960} y={125} s={0} c w={1700} tex={`{\\color{${OR}}d}^2\\cdot ${SUM.replace('(x+y)', '(x+y)')}=1800`} size={78} />
      <Tag x={400} y={240} s={s(0, 0.15)} color={OR} size={38}>gap d = x − y</Tag>
      <Tag x={770} y={240} s={s(0, 0.4)} color={BL} size={38}>x + y: sum</Tag>
      <A x={1100} y={250} s={s(0, 0.65)} style={{ fontSize: 36, fontWeight: 800, color: OR }}>d &lt; 0 is OK, d² &gt; 0</A>
      <T x={270} y={330} s={s(1)} tex={`{\\color{${OR}}d}^2\\ \\text{divides}\\ 1800`} size={56} />
      <T x={270} y={405} s={s(2)} tex="1800=2^3\cdot 3^2\cdot 5^2" size={56} />
      {TILE.map((x, i) => {
        const p = ease(f, s(2, 0.45 + i * 0.05), 8);
        const used2 = i < 2 && f >= s(3, 0.3);
        const used3 = (i === 3 || i === 4) && f >= s(4, 0.2);
        const used5 = (i === 5 || i === 6) && f >= s(4, 0.6);
        const on = used2 || used3 || used5;
        return (
          <div key={i} style={{ position: 'absolute', left: x, top: 495, width: 90, height: 90, borderRadius: 16, background: on ? C.primarySoft : C.card, border: `5px solid ${on ? C.primary : C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, opacity: p, transform: `scale(${0.7 + 0.3 * p})` }}>
            {TCOL[i]}
          </div>
        );
      })}
      <div style={{ position: 'absolute', left: 660, top: 495, width: 90, height: 90, borderRadius: 16, border: `5px dashed ${RD}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, color: RD, opacity: ease(f, s(3, 0.65), 10) * (1 - ease(f, s(4, 0), 8)) }}>2</div>
      <A x={270} y={610} s={s(3, 0.2)} e={s(4, 0)} style={{ fontSize: 44, fontWeight: 800 }}>
        <Tex tex={`d=2\\ \\Rightarrow\\ d^2=2\\cdot 2`} size={52} /> <span style={{ color: C.primary }}>✓</span>
      </A>
      <A x={270} y={685} s={s(3, 0.6)} e={s(4, 0)} style={{ fontSize: 44, fontWeight: 800 }}>
        <Tex tex={`d=2\\cdot2\\ \\Rightarrow\\ d^2=2^4`} size={52} /> <span style={{ color: RD }}>✗ a fourth 2?</span>
      </A>
      <A x={270} y={610} s={s(4, 0.15)} e={s(5, 0)}>
        <Tex tex="d=3\ \Rightarrow\ d^2=3\cdot3" size={52} /> <span style={{ color: C.primary, fontSize: 44, fontWeight: 800 }}>✓</span>
      </A>
      <A x={270} y={685} s={s(4, 0.55)} e={s(5, 0)}>
        <Tex tex="d=5\ \Rightarrow\ d^2=5\cdot5" size={52} /> <span style={{ color: C.primary, fontSize: 44, fontWeight: 800 }}>✓</span>
      </A>
      {chips.map((c, i) => (
        <div key={c} style={{ position: 'absolute', left: 300 + i * 130, top: 610, width: 110, height: 100, borderRadius: 20, background: C.card, border: `4px solid ${C.violet}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, opacity: ease(f, chipT[i], 8) * (f >= s(6, 0) ? 1 : 1), transform: `scale(${0.7 + 0.3 * ease(f, chipT[i], 8)})` }}>
          <span style={{ color: RD, width: pm > 0 && f >= pm ? 'auto' : 0, overflow: 'hidden', opacity: ease(f, pm + i * 3, 6) }}>{f >= pm ? '±' : ''}</span>
          {c}
        </div>
      ))}
      <Tag x={1360} y={635} s={at(scene, 5, 0.8)} e={s(6, 0)} color={C.violet} size={40}>2 × 2 × 2 = 8 sizes</Tag>
      <Tag x={1360} y={635} s={pm + 10} color={C.violet} size={40}>16 gaps</Tag>
      <A x={0} y={0} s={pm}><ChoiceRow x={270} y={745} ring={ease(f, pm + 10, 24)} ringAt={pm + 14} /></A>
      <Tag x={1200} y={760} s={pm + 40} color={RD} size={44}>wait!</Tag>
    </>
  );
};

// ---------- sol1-check ----------
const NX = (t: number) => 960 + 300 * (t - 900);
const S1Check: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0.05) => at(scene, i, t);
  const half = s(1, 0.15);
  const p2 = s(2, 0.45);
  const ticks = [898, 899, 900, 901, 902];
  const lineP = ease(f, half, 14);
  return (
    <>
      <T x={960} y={125} s={0} c w={1700} tex={`{\\color{${OR}}d}^2\\cdot{\\color{${BL}}\\text{sum}}=1800`} size={70} />
      <T x={960} y={230} s={s(0, 0.1)} e={s(3, 0)} c w={1700} tex={`d=1:\\quad 1^2\\cdot\\text{sum}=1800\\ \\Rightarrow\\ \\text{sum}=1800`} size={56} />
      <T x={960} y={320} s={s(3, 0.1)} c w={1700} tex={`{\\color{${BL}}x+y}={\\color{${OR}}(x-y)}+{\\color{${GR}}2y}`} size={64} />
      <Tag x={1400} y={335} s={s(3, 0.5)} color={GR} size={40}>2y: always even</Tag>
      <Card x={420} y={420} s={s(4, 0.1)} border={C.primary}>
        <span style={{ fontSize: 50, fontWeight: 900 }}>gap and sum: both <span style={{ color: BL }}>even</span> or both <span style={{ color: OR }}>odd</span></span>
      </Card>
      <A x={0} y={0} s={half} e={s(5, 0)}>
        <Sv>
          <line x1={300} y1={680} x2={1620} y2={680} stroke="#98a2b3" strokeWidth={6} />
          {ticks.map((t) => <line key={t} x1={NX(t)} y1={658} x2={NX(t)} y2={702} stroke="#98a2b3" strokeWidth={6} />)}
          <path d={`M810 652 Q885 610 960 652`} fill="none" stroke={OR} strokeWidth={7} opacity={lineP} />
          <path d={`M960 652 Q1035 610 1110 652`} fill="none" stroke={OR} strokeWidth={7} opacity={lineP} />
          <circle cx={960} cy={680} r={16} fill={C.ink} opacity={lineP} />
          <circle cx={810} cy={680} r={18} fill={GR} opacity={ease(f, half + 14, 8)} />
          <circle cx={1110} cy={680} r={18} fill={f >= p2 ? RD : PU} opacity={ease(f, half + 14, 8)} />
        </Sv>
        {ticks.map((t) => (
          <div key={t} style={{ position: 'absolute', left: NX(t) - 80, top: 710, width: 160, textAlign: 'center' }}><Tex tex={`${t}`} size={52} /></div>
        ))}
        <div style={{ position: 'absolute', left: (f >= p2 ? 735 : 775) - 120, top: f >= p2 ? 530 : 590, width: 240, textAlign: 'center', opacity: ease(f, half + 14, 8) }}><Tex tex={f >= p2 ? '899\\dfrac12' : 'y'} size={52} color={GR} /></div>
        <div style={{ position: 'absolute', left: (f >= p2 ? 1185 : 1145) - 120, top: f >= p2 ? 530 : 590, width: 240, textAlign: 'center', opacity: ease(f, half + 14, 8) }}><Tex tex={f >= p2 ? '900\\dfrac12' : 'x'} size={52} color={f >= p2 ? RD : PU} /></div>
        <div style={{ position: 'absolute', left: 885 - 40, top: 548, width: 80, textAlign: 'center', opacity: lineP }}><Tex tex="1/2" size={48} color={OR} /></div>
        <div style={{ position: 'absolute', left: 1035 - 40, top: 548, width: 80, textAlign: 'center', opacity: lineP }}><Tex tex="1/2" size={48} color={OR} /></div>
        <div style={{ position: 'absolute', left: 960 - 330, top: 780, width: 660, textAlign: 'center', fontSize: 40, fontWeight: 800, color: C.muted, opacity: lineP }}>half the sum: 1800 ÷ 2 = 900</div>
      </A>
      <Cross x={1110} y={680} s={p2} e={s(5, 0)} r={26} />
      <Tag x={1500} y={530} s={p2} e={s(5, 0)} color={RD} size={42}>not an integer!</Tag>
      <T x={270} y={560} s={s(5, 0.05)} tex={`x=(\\text{sum}+\\text{gap})\\div 2`} size={56} />
      <A x={1170} y={565} s={s(5, 0.25)} style={{ fontSize: 44, fontWeight: 800, color: C.primary }}>even ÷ 2 ✓ integer</A>
      <T x={270} y={665} s={s(5, 0.45)} tex={`y=x-\\text{gap}`} size={56} />
      <A x={1170} y={670} s={s(5, 0.6)} style={{ fontSize: 44, fontWeight: 800, color: C.primary }}>✓ integer</A>
    </>
  );
};

// ---------- sol1-table ----------
const SIZES = [1, 2, 3, 5, 6, 10, 15, 30];
const SQ = [1, 4, 9, 25, 36, 100, 225, 900];
const SM = [1800, 450, 200, 72, 50, 18, 8, 2];
const OKc = [false, true, false, false, true, true, false, true];
const colX = (i: number) => 605 + 170 * i;
const S1Table: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0.05) => at(scene, i, t);
  const odd = [0, 2, 3, 6];
  const ev = [1, 4, 5, 7];
  const dimP = ease(f, endV(scene, 0, -20), 12);
  const t4 = s(4, 0.05);
  const fade4 = ease(f, t4, 12);
  const NLX = (t: number) => 960 + 45 * (t - 1);
  const lit = s(2, 0.05);
  const groups: [string, string, string][] = [
    ['2', '(226,\\,224)', '(224,\\,226)'],
    ['6', '(28,\\,22)', '(22,\\,28)'],
    ['10', '(14,\\,4)', '(4,\\,14)'],
    ['30', '(16,\\,-14)', '(-14,\\,16)'],
  ];
  return (
    <>
      <div style={{ opacity: 1 - 1 * fade4 }}>
        {['gap size', 'gap²', 'sum = 1800 ÷ gap²', 'match?'].map((l, r) => (
          <A key={l} x={90} y={158 + r * 90} s={0} style={{ fontSize: 40, fontWeight: 800, color: r === 2 ? BL : r === 0 ? OR : C.muted }}>{l}</A>
        ))}
        {SIZES.map((d, i) => {
          const op = odd.includes(i) ? 1 - 0.65 * dimP : 1;
          return (
            <div key={d} style={{ opacity: op }}>
              {f >= lit && i === 7 && <div style={{ position: 'absolute', left: colX(i) - 82, top: 140, width: 164, height: 460, borderRadius: 20, border: `6px solid ${C.primary}`, background: C.primarySoft }} />}
              <T x={colX(i)} y={145} s={0} c w={160} tex={`${d}`} size={56} color={OR} />
              <T x={colX(i)} y={235} s={0} c w={160} tex={`${SQ[i]}`} size={52} />
              <T x={colX(i)} y={325} s={0} c w={160} tex={`${SM[i]}`} size={52} color={BL} />
              {odd.includes(i) && <PTag x={colX(i)} y={495} s={s(0, 0.15 + 0.1 * odd.indexOf(i))} e={s(3, 0)} w={168} color={RD} top="odd" bot="even" />}
              {ev.includes(i) && <PTag x={colX(i)} y={495} s={s(1, 0.15 + 0.1 * ev.indexOf(i))} e={s(3, 0)} w={168} color={C.primary} top="even" bot="even" />}
              <A x={colX(i)} y={405} s={odd.includes(i) ? s(0, 0.2 + 0.1 * odd.indexOf(i)) : s(1, 0.2 + 0.1 * ev.indexOf(i))} c w={160} style={{ fontSize: 60, fontWeight: 900, color: OKc[i] ? C.primary : RD }}>{OKc[i] ? '✓' : '✗'}</A>
            </div>
          );
        })}
      </div>
      <A x={0} y={0} s={s(2, 0.05)} e={t4}>
        <Sv>
          <line x1={250} y1={730} x2={1670} y2={730} stroke="#98a2b3" strokeWidth={5} />
          {Array.from({ length: 35 }, (_, k) => k - 16).map((t) => <line key={t} x1={NLX(t)} y1={720} x2={NLX(t)} y2={740} stroke="#98a2b3" strokeWidth={3} />)}
          <path d={`M285 700 Q622 650 960 700`} fill="none" stroke={OR} strokeWidth={7} />
          <path d={`M960 700 Q1297 650 1635 700`} fill="none" stroke={OR} strokeWidth={7} />
          <circle cx={960} cy={730} r={14} fill={C.ink} />
          <circle cx={285} cy={730} r={20} fill={GR} />
          <circle cx={1635} cy={730} r={20} fill={PU} />
        </Sv>
        <div style={{ position: 'absolute', left: 285 - 140, top: 750, width: 280, textAlign: 'center' }}><Tex tex="y=-14" size={52} color={GR} /></div>
        <div style={{ position: 'absolute', left: 1635 - 140, top: 750, width: 280, textAlign: 'center' }}><Tex tex="x=16" size={52} color={PU} /></div>
        <div style={{ position: 'absolute', left: 622 - 40, top: 610, width: 80, textAlign: 'center' }}><Tex tex="15" size={52} color={OR} /></div>
        <div style={{ position: 'absolute', left: 1297 - 40, top: 610, width: 80, textAlign: 'center' }}><Tex tex="15" size={52} color={OR} /></div>
        <div style={{ position: 'absolute', left: 960 - 70, top: 750, width: 140, textAlign: 'center' }}><Tex tex="1" size={48} /></div>
      </A>
      <T x={620} y={525} s={s(3, 0.05)} e={t4} c w={700} tex={`d=30\\to(16,\\,-14)`} size={52} />
      <T x={1300} y={525} s={s(3, 0.45)} e={t4} c w={700} tex={`d=-30\\to(-14,\\,16)`} size={52} />
      {groups.map(([d, a, b], g) => {
        const gx = 390 + g * 380;
        const st = t4 + 6 + g * 12;
        return (
          <div key={d}>
            <A x={gx} y={270} s={st} c w={340} style={{ fontSize: 44, fontWeight: 900, color: OR }}>size {d}</A>
            <Pair x={gx - 140} y={330} s={st + 4} tex={a} />
            <Pair x={gx - 140} y={435} s={st + 14} tex={b} />
          </div>
        );
      })}
      <Tag x={270} y={745} s={s(4, 0.5)} color={C.violet} size={44}>4 sizes × 2 signs = 8 pairs</Tag>
      <A x={1480} y={715} s={s(4, 0.78)} style={{ background: C.primary, color: '#fff', borderRadius: 30, padding: '4px 36px', fontSize: 70, fontWeight: 900, border: '0' }}>8 · C</A>
      <Confetti x={1620} y={780} start={endV(scene, 4, -4)} seed={7} />
      <Chime at={endV(scene, 4, -4)} />
    </>
  );
};

// ---------- sol2 ----------
const S2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0.05) => at(scene, i, t);
  const o6 = ease(f, s(6, 0), 10);
  const ks = [1, 3, 5, 15];
  const ms = [225, 25, 9, 1];
  const ps = ['(226,\\,224)', '(28,\\,22)', '(14,\\,4)', '(16,\\,-14)'];
  return (
    <>
      <T x={960} y={125} s={0} c w={1700} tex={`{\\color{${OR}}d}^2\\cdot{\\color{${BL}}\\text{sum}}=1800`} size={70} />
      <div style={{ opacity: 1 - o6 }}>
        <T x={960} y={240} s={s(0)} e={s(1, 0.5)} c w={1700} tex={`\\text{both odd?}`} size={64} />
        <T x={960} y={240} s={s(1, 0.1)} c w={1700} tex={`\\text{odd}\\times\\text{odd}\\times\\text{odd}=\\text{odd}\\ \\not=\\ 1800`} size={60} />
        <Tag x={960} y={330} s={s(1, 0.6)} c w={900} color={C.primary} size={48}>so both even</Tag>
        <T x={960} y={430} s={s(2)} c w={1700} tex={`{\\color{${OR}}x-y=2k},\\qquad {\\color{${BL}}x+y=2m}`} size={64} />
        <T x={960} y={540} s={s(3)} c w={1700} tex={`(2k)^2\\cdot 2m=4k^2\\cdot 2m=8mk^2=1800`} size={64} />
        <T x={960} y={650} s={s(4)} c w={1700} tex={`mk^2=225`} size={72} style={{ color: C.primary }} />
        <Tag x={1320} y={662} s={s(4, 0.1)} color={C.muted} size={40}>÷ 8 both sides</Tag>
        <T x={960} y={755} s={s(5)} c w={1700} tex={`225=15^2,\\quad k=\\pm1,\\pm3,\\pm5,\\pm15`} size={56} />
      </div>
      <T x={960} y={235} s={s(6, 0.05)} c w={1700} tex={`x=m+k,\\qquad y=m-k`} size={60} />
      {['k', 'm', '(x,\\,y)'].map((l, r) => (
        <T key={l} x={270} y={330 + r * 95} s={s(6, 0.1)} tex={l} size={56} color={r === 0 ? OR : r === 1 ? BL : undefined} />
      ))}
      {ks.map((k, i) => {
        const st = s(6, 0.15 + i * 0.12);
        return (
          <div key={k}>
            <T x={680 + i * 335} y={330} s={st} c w={300} tex={`${k}`} size={56} color={OR} />
            <T x={680 + i * 335} y={425} s={st + 8} c w={300} tex={`${ms[i]}`} size={56} color={BL} />
            <Pair x={680 + i * 335 - 155} y={510} s={st + 16} tex={ps[i]} />
          </div>
        );
      })}
      <Tag x={540} y={640} s={s(6, 0.7)} color={C.violet} size={44}>± swaps</Tag>
      <Tag x={1020} y={640} s={s(6, 0.85)} color={C.primary} size={50}>8 pairs</Tag>
      <Card x={420} y={730} s={s(7, 0.1)} border={C.primary}>
        <span style={{ fontSize: 56, fontWeight: 900 }}>Even number? Halve first.</span>
      </Card>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0.05) => at(scene, i, t);
  const box: React.CSSProperties = { background: C.card, borderRadius: 24, border: `4px solid ${C.line}`, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', width: 860, height: 295, boxSizing: 'border-box' };
  const G = ({ x, y, st, children }: { x: number; y: number; st: number; children: React.ReactNode }) => <A x={x} y={y} s={st} style={box}>{children}</A>;
  const pos = ['(226,\\,224)', '(224,\\,226)', '(28,\\,22)', '(22,\\,28)', '(14,\\,4)', '(4,\\,14)'];
  const cell = (i: number) => ({ x: 30 + (i % 3) * 270, y: 66 + Math.floor(i / 3) * 70 });
  return (
    <>
      <ChoiceRow x={270} y={125} green />
      <G x={70} y={235} st={s(0)}>
        <A x={26} y={10} s={s(0, 0.05)} style={{ fontSize: 44, fontWeight: 900, color: RD }}>E · 16</A>
        <T x={26} y={80} s={s(0, 0.2)} tex="8\text{ sizes}\times 2=16" size={52} />
        <A x={26} y={140} s={s(0, 0.4)} style={{ fontSize: 40, fontWeight: 800, color: RD }}>✗ sizes 1, 3, 5, 15 fail</A>
        <T x={26} y={195} s={s(0, 0.7)} tex="16-8=8" size={56} style={{ color: C.primary }} />
      </G>
      <G x={990} y={235} st={s(1)}>
        <A x={26} y={10} s={s(1, 0.05)} style={{ fontSize: 44, fontWeight: 900, color: RD }}>A · 4</A>
        <T x={26} y={80} s={s(1, 0.2)} tex="d=2,\ 6,\ 10,\ 30" size={52} />
        <T x={26} y={140} s={s(1, 0.5)} tex="d=-2,\,-6,\,-10,\,-30" size={52} style={{ color: RD }} />
        <A x={26} y={205} s={s(1, 0.6)} style={{ fontSize: 38, fontWeight: 800, color: RD }}>✗ missing!</A>
      </G>
      <G x={70} y={545} st={s(2)}>
        <A x={26} y={8} s={s(2, 0.05)} style={{ fontSize: 44, fontWeight: 900, color: RD }}>B · 6</A>
        {pos.map((p, i) => (
          <T key={p} x={cell(i).x} y={cell(i).y - 8} s={s(2, 0.15 + i * 0.04)} tex={p} size={48} />
        ))}
        <T x={30} y={206} s={s(2, 0.6)} tex="(16,\,-14)" size={48} color={PU} />
        <T x={300} y={206} s={s(2, 0.68)} tex="(-14,\,16)" size={48} color={PU} />
        <T x={570} y={206} s={s(2, 0.8)} tex="6+2=8" size={52} style={{ color: C.primary }} />
      </G>
      <G x={990} y={545} st={s(3)}>
        <A x={26} y={10} s={s(3, 0.05)} style={{ fontSize: 44, fontWeight: 900, color: RD }}>D · 10</A>
        <T x={26} y={80} s={s(3, 0.2)} tex="8+2=10" size={56} />
        <A x={26} y={160} s={s(3, 0.5)} style={{ fontSize: 40, fontWeight: 800, color: RD }}>✗ e.g. gap 1 gives 900½</A>
      </G>
    </>
  );
};

// ---------- variant ----------
const VQ: SceneComponent = ({ scene }) => (
  <QCard n="432" choices={false} mark={[at(scene, 1, 0.1), at(scene, 0, 0.7)]} hl={at(scene, 0, 0.3)} />
);
const Try2: SceneComponent = ({ scene }) => (
  <>
    <QCard n="432" choices={false} x={110} y={230} />
    <Countdown scene={scene} seconds={5} x={1560} y={580} tick={TICK} />
  </>
);

const VS = [1, 2, 3, 4, 6, 12];
const VSUM = [432, 108, 48, 27, 12, 3];
const VOK = [false, true, false, false, true, false];
const vX = (i: number) => 640 + 200 * i;
const VA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0.05) => at(scene, i, t);
  const o6 = ease(f, s(6, 0), 10);
  return (
    <>
      <T x={960} y={125} s={s(0)} c w={1700} tex={`${GAP.replace('(x-y)', '(x-y)^2')}${SUM}=432`} size={72} />
      <div style={{ opacity: 1 - o6 }}>
        <T x={960} y={235} s={s(1, 0.05)} c w={1700} tex="432=2^4\cdot 3^3" size={60} />
        <A x={960} y={320} s={s(1, 0.3)} c w={1700} style={{ fontSize: 40, fontWeight: 800, color: C.muted }}>d holds at most two 2s and one 3</A>
        {['gap size', 'sum'].map((l, r) => (
          <A key={l} x={150} y={395 + r * 80} s={s(1, 0.5)} style={{ fontSize: 40, fontWeight: 800, color: r ? BL : OR }}>{l}</A>
        ))}
        <A x={150} y={555} s={s(1, 0.5)} style={{ fontSize: 40, fontWeight: 800, color: C.muted }}>match?</A>
        {VS.map((d, i) => {
          const bad1 = i === 0 || i === 2;
          const bad2 = i === 3 || i === 5;
          const mt = bad1 ? s(2, 0.3) : bad2 ? s(3, 0.3) : s(4, 0.15 + (i === 4 ? 0.4 : 0));
          return (
            <div key={d}>
              <T x={vX(i)} y={385} s={s(1, 0.55 + 0.05 * i)} c w={180} tex={`${d}`} size={56} color={OR} />
              <T x={vX(i)} y={465} s={s(1, 0.6 + 0.05 * i)} c w={180} tex={`${VSUM[i]}`} size={56} color={BL} />
              <A x={vX(i)} y={540} s={mt} c w={180} style={{ fontSize: 60, fontWeight: 900, color: VOK[i] ? C.primary : RD }}>{VOK[i] ? '✓' : '✗'}</A>
              {(bad1 || bad2) && <PTag x={vX(i)} y={605} s={mt} w={190} color={RD} top={bad1 ? 'odd' : 'even'} bot={bad1 ? 'even' : 'odd'} />}
              {VOK[i] && <PTag x={vX(i)} y={605} s={mt} w={190} color={C.primary} top="even" bot="even" />}
            </div>
          );
        })}
        <Tag x={vX(3)} y={710} s={s(3, 0.5)} c w={190} color={C.amber} size={32} pad={14}>new!</Tag>
        <Tag x={vX(5)} y={710} s={s(3, 0.5)} c w={190} color={C.amber} size={32} pad={14}>new!</Tag>
      </div>
      <T x={270} y={775} s={s(5, 0.05)} tex={`(55,\\,53)\\ (53,\\,55)\\ (9,\\,3)\\ (3,\\,9)`} size={56} />
      <Tag x={1330} y={785} s={s(5, 0.5)} color={C.primary} size={38}>2 sizes × 2 signs = 4 pairs</Tag>
      <T x={960} y={380} s={s(6, 0.1)} c w={1700} tex={`mk^2=432\\div8=54`} size={72} />
      <T x={960} y={510} s={s(6, 0.55)} c w={1700} tex={`k=\\pm1,\\ \\pm3`} size={72} />
      <Chime at={endV(scene, 5, -4)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => (
  <>
    <T x={960} y={220} s={at(scene, 0, 0.05)} c w={1700} tex={`{\\color{${OR}}(x-y)}^2\\,{\\color{${BL}}(x+y)}=1800`} size={96} />
    <Tag x={600} y={380} s={at(scene, 0, 0.45)} c w={500} color={OR} size={46}>square</Tag>
    <Tag x={980} y={380} s={at(scene, 0, 0.65)} c w={500} color={BL} size={46}>sum</Tag>
    <Card x={400} y={500} s={at(scene, 1, 0.1)} border={C.primary}><span style={{ fontSize: 52, fontWeight: 900 }}>✓ both even or both odd</span></Card>
    <Card x={400} y={620} s={at(scene, 1, 0.55)} border={C.primary}><span style={{ fontSize: 52, fontWeight: 900 }}>✓ + and − gaps</span></Card>
    <SignOff start={at(scene, 2, 0.1)} text="You have got this!" />
  </>
);

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-factor': S1Factor,
  'sol1-list': S1List,
  'sol1-check': S1Check,
  'sol1-table': S1Table,
  sol2: S2,
  traps: Traps,
  'variant-q': VQ,
  try2: Try2,
  'variant-a': VA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: import('../../lib/Explainer').Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null);

// ---------- thumbnail ----------
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a">Got them</span>, <span key="b" style={{ color: RD }}>all?</span>]}>
    <div style={{ position: 'relative', width: 640, height: 640, overflow: 'hidden' }}>
      <div style={{ position: 'absolute', left: 0, top: 10, width: 640, textAlign: 'center', whiteSpace: 'nowrap' }}><Tex tex="x^3+y^3=" size={80} /></div>
      <div style={{ position: 'absolute', left: 0, top: 140, width: 640, textAlign: 'center', whiteSpace: 'nowrap' }}><Tex tex="x^2y+xy^2+1800" size={64} /></div>
      {[0, 1, 2].map((i) => (
        <div key={i} style={{ position: 'absolute', left: 20 + i * 90, top: 300 + i * 90, width: 420, height: 130, borderRadius: 24, background: C.card, border: `5px solid ${C.violet}`, boxShadow: '0 8px 22px rgba(30,40,80,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 84, fontWeight: 900, color: C.muted, transform: `rotate(${i * 6 - 4}deg)` }}>
          ( ? , ? )
        </div>
      ))}
    </div>
  </ThumbFrame>
);
