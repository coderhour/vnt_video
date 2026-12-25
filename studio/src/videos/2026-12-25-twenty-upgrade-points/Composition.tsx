import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Mark, Pill, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-25-twenty-upgrade-points';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GX = C.primary; // x, speed
const GY = C.violet; // y, power
const GZ = '#e08a00'; // z, armor (amber dark enough on light bg)
const COL = [GX, GY, GZ];
const cl = (hex: string, s: string) => `{\\color{${hex}}${s}}`;
const X = cl(GX, 'x');
const Y = cl(GY, 'y');
const Z = cl(GZ, 'z');
const CHOICES = ['139,968', '142,884', '143,748', '144,000', '147,000'];

// ---------- small helpers ----------
const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; out?: number }> = ({ y, tex, start, x = 100, size = 52, color = C.ink, out }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: o }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Box: React.FC<{ x: number; y: number; w: number; h: number; start: number; color?: string; out?: number }> = ({ x, y, w, h, start, color = C.green, out }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, border: `6px solid ${color}`, borderRadius: 20, opacity: o }} />;
};

const Fade: React.FC<{ out?: number; start?: number; children: React.ReactNode }> = ({ out, start, children }) => {
  const f = useCurrentFrame();
  const o = (start === undefined ? 1 : ease(f, start, 12)) * (out === undefined ? 1 : 1 - ease(f, out, 12));
  if (o <= 0) return null;
  return <div style={{ opacity: o }}>{children}</div>;
};

const ScoreTag: React.FC = () => (
  <div style={{ position: 'absolute', right: 60, top: 108, fontSize: 38, fontWeight: 800, color: C.muted }}>
    score = <Tex tex={`${X}\\cdot ${Y}^2\\cdot ${Z}^3`} size={40} />
  </div>
);

const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number; hl?: number; dim?: boolean }> = ({ x, y, start, hl, dim }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20 }}>
      {CHOICES.map((c, i) => {
        const h = i === 4 && hl !== undefined ? ease(f, hl, 8) : 0;
        return (
          <div key={c} style={{ ...fadeUp(f, start(i), 10), background: h > 0 ? C.green : C.card, color: h > 0 ? '#fff' : C.ink, ...(dim ? { opacity: 0.5 } : {}), borderRadius: 18, padding: '12px 22px', fontSize: 46, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ opacity: 0.6, fontSize: 32, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

// ---------- StatBars (shared figure) ----------
const X0 = 420;
const P = 48;
const RY = [330, 450, 570];
const NAMES = ['speed x', 'power y', 'armor z'];

type Cfg = [number, number, number];
/** One token moves per step, so every state in between still totals 20. */
const states = (a: Cfg, b: Cfg): Cfg[] => {
  const cur: Cfg = [...a];
  const out: Cfg[] = [[...cur]];
  while (cur.some((v, i) => v !== b[i])) {
    const i = cur.findIndex((v, k) => v > b[k]);
    const j = cur.findIndex((v, k) => v < b[k]);
    cur[i]--;
    cur[j]++;
    out.push([...cur]);
  }
  return out;
};
const cfgAt = (f: number, a: Cfg, b: Cfg, start: number, dur: number): Cfg => {
  const s = states(a, b);
  return s[Math.min(s.length - 1, Math.floor(ease(f, start, dur) * s.length))];
};

const LabelBadge: React.FC<{ i: number; o?: number; powers?: boolean }> = ({ i, o = 1, powers }) => (
  <div style={{ position: 'absolute', left: 100, top: RY[i] - 36, width: 300, display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: 14, opacity: o, fontSize: 44, fontWeight: 800 }}>
    <span style={{ color: COL[i] }}>{NAMES[i].split(' ')[0]}</span>
    <span style={{ width: 52, height: 52, borderRadius: 26, background: COL[i], color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 38 }}>{NAMES[i].split(' ')[1]}</span>
    {powers && <span />}
  </div>
);

const StatBars: React.FC<{ n: Cfg; labelO?: number[]; showCount?: boolean; opacity?: number }> = ({ n, labelO = [1, 1, 1], showCount = true, opacity = 1 }) => (
  <div style={{ opacity }}>
    {[0, 1, 2].map((i) => <LabelBadge key={i} i={i} o={labelO[i]} />)}
    <Stage>
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <line x1={X0 - 10} x2={X0 + 18 * P} y1={RY[i] + 36} y2={RY[i] + 36} stroke={C.line} strokeWidth={4} />
          {Array.from({ length: n[i] }, (_, k) => <circle key={k} cx={X0 + k * P + P / 2} cy={RY[i]} r={20} fill={COL[i]} />)}
          {showCount && n[i] > 0 && (
            <text x={X0 + n[i] * P + 14} y={RY[i]} fontFamily={NUNITO} fontWeight={900} fontSize={52} fill={COL[i]} dominantBaseline="central">{n[i]}</text>
          )}
        </g>
      ))}
    </Stage>
  </div>
);

// ---------- Robot ----------
const Robot: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <line x1={0} y1={-150} x2={0} y2={-120} stroke={C.ink} strokeWidth={8} strokeLinecap="round" />
    <circle cx={0} cy={-158} r={11} fill={C.red} />
    <rect x={-60} y={-120} width={120} height={90} rx={26} fill={C.card} stroke={C.ink} strokeWidth={8} />
    <circle cx={-24} cy={-78} r={11} fill={GX} />
    <circle cx={24} cy={-78} r={11} fill={GX} />
    <rect x={-72} y={-16} width={144} height={120} rx={26} fill={C.card} stroke={C.ink} strokeWidth={8} />
    <rect x={-100} y={-4} width={22} height={80} rx={11} fill={GY} />
    <rect x={78} y={-4} width={22} height={80} rx={11} fill={GY} />
    <rect x={-40} y={20} width={80} height={44} rx={12} fill={GZ} opacity={0.85} />
    <rect x={-50} y={108} width={34} height={44} rx={10} fill={C.ink} />
    <rect x={16} y={108} width={34} height={44} rx={10} fill={C.ink} />
  </g>
);

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const lo = [ease(f, at(scene, 0, 0.45), 10), ease(f, at(scene, 0, 0.62), 10), ease(f, at(scene, 0, 0.8), 10)];
  return (
    <>
      <StatBars n={[0, 0, 0]} labelO={lo} showCount={false} />
      <Stage>
        <Robot x={1560} y={430} s={1.1} />
        {Array.from({ length: 20 }, (_, k) => <circle key={k} cx={X0 + k * P + P / 2} cy={730} r={20} fill="#c3c8d4" />)}
      </Stage>
      <Text x={100} y={695} w={300} size={46} weight={900} color={C.muted} style={{ textAlign: 'right' }}>20 points</Text>
      <div style={{ position: 'absolute', left: 1300, top: 130, fontSize: 80, fontWeight: 900, ...fadeUp(f, at(scene, 1, 0.1)) }}>
        score <span style={{ color: C.violet }}>= ?</span>
      </div>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 100, top: 170, width: 1700, background: C.card, borderRadius: 32, padding: '40px 50px', fontSize: 54, fontWeight: 600, lineHeight: 1.7, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
        Positive integers <Tex tex={X} size={58} />, <Tex tex={Y} size={58} /> and <Tex tex={Z} size={58} /> satisfy{' '}
        <Mark on={at(scene, 0, 0.7)}><Tex tex={`${X}+${Y}+${Z}=20`} size={58} /></Mark>. What is the largest possible value of{' '}
        <Mark on={at(scene, 1, 0.55)}><Tex tex={`${X}${Y}^2${Z}^3`} size={58} /></Mark>?
      </div>
      <ChoiceRow x={100} y={600} start={() => 0} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const b = (c: string, label: string, start: number, w: number) => (
    <div style={{ width: w, textAlign: 'center', ...fadeUp(f, start) }}>
      <div style={{ height: 14, borderLeft: `6px solid ${c}`, borderRight: `6px solid ${c}`, borderBottom: `6px solid ${c}`, borderRadius: '0 0 12px 12px' }} />
      <div style={{ fontSize: 44, fontWeight: 800, color: c, marginTop: 6 }}>{label}</div>
    </div>
  );
  return (
    <>
      <Eq x={160} y={185} start={at(scene, 0, 0.1)} size={72} tex={`\\text{score} = ${X}\\cdot ${Y}^2\\cdot ${Z}^3`} />
      <Eq x={160} y={330} start={at(scene, 0, 0.5)} size={60} tex={`${X}+${Y}+${Z}=20`} />
      <Eq x={160} y={430} start={at(scene, 0, 0.75)} size={60} tex={`\\text{each}\\ \\ge 1`} />
      <div style={{ position: 'absolute', left: 160, top: 580, ...fadeUp(f, at(scene, 1, 0.2)) }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 26 }}>
          <div><Tex tex={`${X}`} size={80} /></div>
          <div style={{ fontSize: 60, color: C.muted, paddingTop: 14 }}>·</div>
          <div>
            <div style={{ display: 'flex', gap: 22 }}><Tex tex={Y} size={80} /><Tex tex={Y} size={80} /></div>
            {b(GY, 'twice', at(scene, 1, 0.35), 170)}
          </div>
          <div style={{ fontSize: 60, color: C.muted, paddingTop: 14 }}>·</div>
          <div>
            <div style={{ display: 'flex', gap: 22 }}><Tex tex={Z} size={80} /><Tex tex={Z} size={80} /><Tex tex={Z} size={80} /></div>
            {b(GZ, '3 times', at(scene, 1, 0.6), 260)}
          </div>
        </div>
      </div>
    </>
  );
};

const makePause = (tex: string, tex2: string): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 100, top: 230, width: 1100, whiteSpace: 'nowrap', background: C.card, borderRadius: 32, padding: '40px 50px', fontSize: 52, fontWeight: 600, lineHeight: 1.7, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 4) }}>
        <div><Tex tex={tex} size={56} /></div>
        <div><Tex tex={tex2} size={56} /></div>
      </div>
      <Countdown scene={scene} seconds={5} x={1570} y={480} tick={TICK} />
    </>
  );
};

const Guess: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const n = cfgAt(f, [6, 7, 7], [1, 1, 18], at(scene, 1, 0.05), 60);
  const r1 = fadeUp(f, at(scene, 0, 0.55));
  const r2 = fadeUp(f, at(scene, 1, 0.8));
  return (
    <>
      <ScoreTag />
      <StatBars n={n} />
      <div style={{ position: 'absolute', left: 420, top: 660, ...r1 }}>
        <Tex tex={`6\\cdot 7^2\\cdot 7^3 = 100{,}842`} size={52} />
      </div>
      <div style={{ position: 'absolute', left: 420, top: 740, ...r2 }}>
        <Tex tex={`1\\cdot 1^2\\cdot 18^3 = 5{,}832`} size={52} color={C.red} />
      </div>
      <div style={{ position: 'absolute', left: 1180, top: 690, fontSize: 56, fontWeight: 900, color: C.violet, ...fadeUp(f, at(scene, 2, 0.45)) }}>best balance = ?</div>
    </>
  );
};

const Bar: React.FC<{ x: number; y: number; parts: [number, string][]; unit: number; h?: number; o?: number }> = ({ x, y, parts, unit, h = 70, o = 1 }) => {
  let cx = x;
  return (
    <>
      {parts.map(([w, c], i) => {
        const px = cx;
        cx += w * unit;
        return <rect key={i} x={px + 2} y={y} width={w * unit - 4} height={h} rx={12} fill={c} opacity={o} />;
      })}
    </>
  );
};

const Even: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const o1 = ease(f, at(scene, 0, 0.1), 10);
  const o2 = ease(f, at(scene, 1, 0.1), 10);
  const out = 1 - ease(f, at(scene, 3, 0.0), 12);
  const o4 = ease(f, at(scene, 3, 0.05), 12);
  const hs = [70, 150, 100, 190, 60, 120];
  const lv1 = ease(f, at(scene, 3, 0.1), 25);
  const lv = ease(f, at(scene, 3, 0.6), 40);
  const mean = hs.reduce((a, b) => a + b, 0) / 6;
  const U = 50;
  const cell = (x0: number, y0: number, w: number, h: number, c: string) =>
    Array.from({ length: w * h }, (_, k) => <rect key={k} x={x0 + (k % w) * U} y={y0 + Math.floor(k / w) * U} width={U - 3} height={U - 3} rx={6} fill={c} opacity={0.85} />);
  return (
    <>
      <Fade out={at(scene, 3, 0)}>
        <Stage>
          <g opacity={o1}>
            <Bar x={300} y={190} unit={70} parts={[[3, GX], [5, GY]]} />
            <Bar x={300} y={290} unit={70} parts={[[4, GX], [4, GY]]} />
          </g>
          <g opacity={o2}>{cell(300, 440, 3, 5, GX)}{cell(700, 440, 4, 4, GY)}</g>
        </Stage>
        <Eq x={880} y={190} start={at(scene, 0, 0.1)} size={56} tex={`3+5=8`} />
        <Eq x={880} y={290} start={at(scene, 0, 0.5)} size={56} tex={`4+4=8`} />
        <Eq x={300} y={725} start={at(scene, 1, 0.25)} size={52} tex={`3\\cdot 5=15`} color={GX} />
        <Eq x={700} y={725} start={at(scene, 1, 0.55)} size={52} tex={`4\\cdot 4=16`} color={GY} />
        <Text x={970} y={430} w={760} size={40} weight={800} color={C.muted} style={fadeUp(f, at(scene, 2, 0.15))}>m = middle, d = step away</Text>
        <Eq x={970} y={500} start={at(scene, 2, 0.25)} size={48} color={C.muted} tex={`(m-d)(m+d)=m^2-d^2<m^2`} />
      </Fade>
      <Fade start={at(scene, 3, 0.05)}>
        <Stage>
          {hs.map((h, i) => {
            const pair = i === 3 || i === 4;
            const h1 = pair ? h + (125 - h) * lv1 : h;
            const hh = h1 + (mean - h1) * lv;
            return <rect key={i} x={480 + i * 170} y={600 - hh * 2} width={130} height={hh * 2} rx={14} fill={[GX, GY, GZ][i % 3]} opacity={0.9 * o4} />;
          })}
          <line x1={440} x2={1540} y1={602} y2={602} stroke={C.ink} strokeWidth={6} />
        </Stage>
        <Text x={400} y={650} w={1200} size={52} weight={900} color={C.violet} align="center" style={{ ...fadeUp(f, at(scene, 3, 0.5)), left: 400 }}>
          same sum, all equal → largest product
        </Text>
      </Fade>
      <div style={{ display: 'none' }}>{out}</div>
    </>
  );
};

const unequal: [number, string][] = [[6, GX], [3.5, GY], [3.5, GY], [7 / 3, GZ], [7 / 3, GZ], [7 / 3, GZ]];

const Parts: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const six = [X, Y, Y, Z, Z, Z];
  const sp = (i: number) => ease(f, at(scene, 0, 0.1 + i * 0.12), 8);
  const split = ease(f, at(scene, 2, 0.35), 18);
  const U = 60;
  return (
    <>
      <ScoreTag />
      <div style={{ position: 'absolute', left: 160, top: 180, display: 'flex', gap: 24, alignItems: 'center', opacity: 1 - 0.0 }}>
        {six.map((t, i) => (
          <div key={i} style={{ opacity: sp(i), transform: `scale(${0.7 + 0.3 * sp(i)})`, width: 90, height: 90, borderRadius: 24, background: C.card, border: `5px solid ${[GX, GY, GY, GZ, GZ, GZ][i]}`, display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative' }}>
            <Tex tex={t} size={56} />
            <div style={{ position: 'absolute', top: -22, right: -16, width: 38, height: 38, borderRadius: 19, background: C.ink, color: '#fff', fontSize: 26, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{i + 1}</div>
          </div>
        ))}
      </div>
      <Fade start={at(scene, 1, 0.05)} out={at(scene, 2, 0.0)}>
        <div style={{ position: 'absolute', left: 160, top: 340, whiteSpace: 'nowrap' }}>
          <Tex tex={`${X}+${Y}+${Y}+${Z}+${Z}+${Z}`} size={58} />
          <span style={{ color: C.red, fontSize: 64, fontWeight: 900, margin: '0 18px' }}>≠</span>
          <Tex tex="20" size={58} />
        </div>
        <Eq x={160} y={450} start={at(scene, 1, 0.45)} size={52} color={C.muted} tex={`\\text{it is}\\ ${X}+2${Y}+3${Z}`} />
      </Fade>
      <Fade start={at(scene, 2, 0.05)}>
        <Stage>
          {/* one bar of 20: x | y | z, then y and z split */}
          {split < 1 && <Bar x={300} y={300} unit={U} parts={[[6, GX], [7, GY], [7, GZ]]} h={80} o={1 - split} />}
          {split > 0 && <Bar x={300} y={300} unit={U} parts={unequal} h={80} o={split} />}
        </Stage>
        <div style={{ position: 'absolute', left: 300, top: 390, width: 360, textAlign: 'center', fontSize: 44, fontWeight: 800, color: GX, opacity: 1 - split }}>x</div>
        <div style={{ position: 'absolute', left: 300 + 6 * U, top: 390, width: 7 * U, textAlign: 'center', fontSize: 44, fontWeight: 800, color: GY, opacity: 1 - split }}>y</div>
        <div style={{ position: 'absolute', left: 300 + 13 * U, top: 390, width: 7 * U, textAlign: 'center', fontSize: 44, fontWeight: 800, color: GZ, opacity: 1 - split }}>z</div>
        <Eq x={160} y={420} start={at(scene, 2, 0.45)} size={50} tex={`${X}+\\dfrac{${Y}}{2}+\\dfrac{${Y}}{2}+\\dfrac{${Z}}{3}+\\dfrac{${Z}}{3}+\\dfrac{${Z}}{3}=20`} />
      </Fade>
      <Eq x={160} y={545} start={at(scene, 3, 0.15)} size={50} tex={`${X}\\left(\\dfrac{${Y}}{2}\\right)^2\\left(\\dfrac{${Z}}{3}\\right)^3=\\dfrac{${X}${Y}^2${Z}^3}{2\\cdot2\\cdot3\\cdot3\\cdot3}=\\dfrac{${X}${Y}^2${Z}^3}{108}`} />
      <Pill x={160} y={735} color={C.violet} style={{ ...fadeUp(f, at(scene, 4, 0.1)), fontSize: 38 }}>108 never changes</Pill>
      <Pill x={640} y={735} color={C.primary} style={{ ...fadeUp(f, at(scene, 4, 0.45)), fontSize: 38 }}>largest product ↔ top score</Pill>
    </>
  );
};

const Balance: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const U = 60;
  const lv = ease(f, at(scene, 0, 0.1), 40);
  const eq = 20 / 6;
  const parts: [number, string][] = unequal.map(([w, c]) => [w + (eq - w) * lv, c]);
  const px = (i: number) => 300 + i * eq * U;
  const bx = ease(f, at(scene, 1, 0.1), 10);
  const bz = ease(f, at(scene, 2, 0.1), 10);
  const flash = ease(f, at(scene, 2, 0.35), 6) * (1 - ease(f, at(scene, 2, 0.8), 10));
  const must = ease(f, at(scene, 3, 0.1), 12);
  const br = (i0: number, n: number, c: string, label: string, o: number, w = 8) => (
    <g opacity={o}>
      <path d={`M ${px(i0) + 6} 470 v 18 H ${px(i0 + n) - 6} v -18`} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" />
    </g>
  );
  const lab = (i0: number, n: number, tex: string, o: number, c: string) => (
    <div style={{ position: 'absolute', left: px(i0), top: 505, width: n * eq * U, display: 'flex', justifyContent: 'center', whiteSpace: 'nowrap', opacity: o }}>
      <Tex tex={tex} size={56} color={c} />
    </div>
  );
  return (
    <>
      <ScoreTag />
      <Stage>
        <Bar x={300} y={340} unit={U} parts={parts} h={90} />
        {br(0, 1, GX, '', bx, must > 0 ? 8 : 8)}
        {br(1, 2, GY, '', bx)}
        {br(3, 3, GZ, '', bz, 8 + 6 * flash)}
        {must > 0 && (
          <>
            <rect x={px(0)} y={334} width={eq * U} height={102} rx={16} fill="none" stroke={C.amber} strokeWidth={7} opacity={must} />
            <rect x={px(1)} y={334} width={2 * eq * U} height={102} rx={16} fill="none" stroke={C.amber} strokeWidth={7} opacity={must} />
          </>
        )}
      </Stage>
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <div key={i} style={{ position: 'absolute', left: px(i), top: 340, height: 90, width: eq * U, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', opacity: ease(f, at(scene, 0, 0.7), 10) }}>
          <Tex tex="3\tfrac13" size={48} color="#fff" />
        </div>
      ))}
      <Eq x={300} y={225} start={at(scene, 0, 0.55)} size={56} tex={`20\\div 6 = 3\\tfrac{1}{3}`} />
      {lab(0, 1, `${X}=3\\tfrac13`, bx, GX)}
      {lab(1, 2, `${Y}=6\\tfrac23`, bx, GY)}
      {lab(3, 3, `${Z}=10`, bz, GZ)}
      <Fade start={at(scene, 3, 0.1)}>
        <Pill x={300} y={640} color={C.amber} style={{ fontSize: 40 }}>x and y must be whole</Pill>
        <div style={{ position: 'absolute', left: 300, top: 740, fontSize: 52, fontWeight: 900, color: C.ink }}>splits nearby</div>
      </Fade>
    </>
  );
};

const Test: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const rows: { x: string; y: string; z: string; work: string; score: string; i: number; t: number; best?: boolean }[] = [
    { x: '4', y: '6', z: '10', work: '4\\cdot 36\\cdot 1{,}000=144\\cdot 1{,}000', score: '144{,}000', i: 1, t: 0.1 },
    { x: '3', y: '7', z: '10', work: '3\\cdot 49\\cdot 1{,}000=147\\cdot 1{,}000', score: '147{,}000', i: 2, t: 0.1, best: true },
    { x: '3', y: '6', z: '11', work: '3\\cdot 36\\cdot 1{,}331', score: '143{,}748', i: 3, t: 0.1 },
    { x: '4', y: '7', z: '9', work: '4\\cdot 49\\cdot 729', score: '142{,}884', i: 4, t: 0.1 },
    { x: '3', y: '8', z: '9', work: '3\\cdot 64\\cdot 729', score: '139{,}968', i: 4, t: 0.5 },
  ];
  const RYY = [290, 370, 450, 530, 610];
  return (
    <>
      <ScoreTag />
      <Eq x={100} y={130} start={at(scene, 0, 0.2)} size={50} tex={`${Z}=10:\\quad 10^3=1{,}000,\\quad ${X}+${Y}=10`} />
      <div style={{ position: 'absolute', left: 100, top: 218, display: 'flex', fontSize: 38, fontWeight: 800, color: C.muted, ...fadeUp(f, at(scene, 1, 0.0)) }}>
        <div style={{ width: 120, color: GX }}>x</div><div style={{ width: 120, color: GY }}>y</div><div style={{ width: 120, color: GZ }}>z</div><div style={{ width: 800 }}>working</div><div>score</div>
      </div>
      {rows.map((r, k) => {
        const s = at(scene, r.i, r.t);
        const win = r.best ? ease(f, at(scene, 5, 0.1), 10) : 0;
        return (
          <div key={k} style={{ position: 'absolute', left: 100, top: RYY[k], display: 'flex', alignItems: 'center', whiteSpace: 'nowrap', ...fadeUp(f, s) }}>
            <div style={{ width: 120 }}><Tex tex={r.x} size={52} color={GX} /></div>
            <div style={{ width: 120 }}><Tex tex={r.y} size={52} color={GY} /></div>
            <div style={{ width: 120 }}><Tex tex={r.z} size={52} color={GZ} /></div>
            <div style={{ width: 800 }}><Tex tex={r.work} size={48} /></div>
            <div style={{ borderRadius: 16, padding: '2px 14px', border: `6px solid ${win > 0 ? C.green : 'transparent'}` }}><Tex tex={r.score} size={52} color={r.best ? C.ink : C.ink} /></div>
            {r.best && (
              <div style={{ marginLeft: 22 }}>
                <Pill x={0} y={0} color={C.primary} style={{ position: 'relative', fontSize: 34 }}>best so far</Pill>
              </div>
            )}
          </div>
        );
      })}
      <ChoiceRow x={100} y={715} start={() => at(scene, 5, 0.0)} hl={at(scene, 5, 1.0)} />
      <Answer x={1700} y={650} value="E" start={at(scene, 5, 1.0)} chime={CHIME} />
    </>
  );
};

const Cap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const U = 40;
  const zs = ease(f, at(scene, 0, 0.15), 70) * 17 + 1;
  const nl = (v: number) => 300 + ((v - 1) / 17) * 1200;
  const z10 = 10;
  const bo = ease(f, at(scene, 2, 0.1), 14);
  return (
    <>
      <ScoreTag />
      <Fade out={at(scene, 1, 0.0)}>
        <Text x={100} y={190} w={1300} size={56} weight={900} color={C.violet}>Could a split far away win?</Text>
        <Stage>
          <line x1={nl(1)} x2={nl(18)} y1={460} y2={460} stroke={C.ink} strokeWidth={6} />
          {Array.from({ length: 18 }, (_, k) => <line key={k} x1={nl(k + 1)} x2={nl(k + 1)} y1={448} y2={472} stroke={C.ink} strokeWidth={4} />)}
          <circle cx={nl(zs)} cy={460} r={24} fill={GZ} />
        </Stage>
        <div style={{ position: 'absolute', left: nl(zs) - 100, top: 360, width: 200, textAlign: 'center' }}><Tex tex={Z} size={60} /></div>
        <div style={{ position: 'absolute', left: nl(1) - 30, top: 490, fontSize: 44, fontWeight: 800 }}>1</div>
        <div style={{ position: 'absolute', left: nl(18) - 30, top: 490, fontSize: 44, fontWeight: 800 }}>18</div>
      </Fade>
      <Fade start={at(scene, 1, 0.05)}>
        <Stage>
          <Bar x={300} y={140} unit={U} parts={[[z10, GZ], [z10, C.line]]} h={100} />
          {bo > 0 && <Bar x={300 + z10 * U} y={250} unit={U} parts={[[z10 / 3, GX], [z10 / 3, GY], [z10 / 3, GY]]} h={100} o={bo} />}
        </Stage>
        <div style={{ position: 'absolute', left: 300, top: 140, height: 100, width: z10 * U, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Tex tex="z" size={54} color="#fff" /></div>
        <div style={{ position: 'absolute', left: 300 + z10 * U, top: 140, height: 100, width: z10 * U, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap' }}><Tex tex={`L=20-${Z}`} size={52} color={C.muted} /></div>
        {[0, 1, 2].map((i) => (
          <div key={i} style={{ position: 'absolute', left: 300 + z10 * U + i * z10 * U / 3, top: 250, height: 100, width: z10 * U / 3, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: bo }}>
            <Tex tex={i === 0 ? 'x' : 'y/2'} size={i === 0 ? 54 : 48} color="#fff" />
          </div>
        ))}
      </Fade>
      <Eq x={1230} y={215} start={at(scene, 3, 0.1)} size={50} tex={`${X}=\\dfrac{L}{3},\\ ${Y}=\\dfrac{2L}{3}`} />
      <Eq x={160} y={365} start={at(scene, 4, 0.05)} size={50} tex={`${X}${Y}^2${Z}^3\\le \\dfrac{L}{3}\\left(\\dfrac{2L}{3}\\right)^2${Z}^3`} />
      <Eq x={160} y={490} start={at(scene, 4, 0.4)} size={50} tex={`=\\dfrac{4L^3}{27}\\,${Z}^3`} />
      <Eq x={160} y={662} start={at(scene, 4, 0.7)} size={52} tex={`=\\dfrac{4}{27}\\,(L\\cdot ${Z})^3`} />
      <Box x={130} y={644} w={580} h={170} start={at(scene, 4, 0.8)} />
      <Pill x={750} y={700} color={C.green} style={{ ...fadeUp(f, at(scene, 4, 0.8)), fontSize: 38 }}>limit</Pill>
    </>
  );
};

const Squeeze: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = [[10, 10, 100], [9, 11, 99], [8, 12, 96]];
  const k = 14;
  const last = at(scene, 4, 0.0);
  const bar = (v: number) => 200 + ((v - 140000) / 8000) * 900;
  return (
    <>
      <ScoreTag />
      <Eq x={100} y={175} start={0} size={54} tex={`L+${Z}=20`} />
      <Eq x={640} y={160} start={0} size={50} tex={`\\dfrac{4}{27}\\,(L\\cdot ${Z})^3`} />
      <Box x={620} y={135} w={420} h={175} start={at(scene, 0, 0.5)} />
      <Fade out={last}>
        <Stage>
          {m.map(([a, b], i) => (
            <rect key={i} x={170 + i * 560} y={480 - b * k} width={a * k} height={b * k} rx={8} fill={i === 0 ? C.primary : C.violet} opacity={0.85 * ease(f, at(scene, 1, 0.1 + i * 0.28), 10)} />
          ))}
        </Stage>
        {m.map(([a, b, p], i) => (
          <Eq key={i} x={170 + i * 560} y={500} start={at(scene, 1, 0.1 + i * 0.28)} size={50} tex={`${a}\\times ${b}=${p}`} />
        ))}
        <Text x={170} y={565} w={1500} size={40} weight={800} color={C.muted} style={fadeUp(f, at(scene, 1, 0.3))}>same half-perimeter 20, smaller area as it stretches</Text>
        <Pill x={170} y={620} color={C.violet} style={{ ...fadeUp(f, at(scene, 2, 0.15)), fontSize: 40 }}>← further from 10 → smaller →</Pill>
        <Eq x={170} y={705} start={at(scene, 3, 0.15)} size={50} tex={`\\dfrac{4}{27}\\cdot 99^3=143{,}748`} />
        <Pill x={850} y={735} color={C.amber} style={{ ...fadeUp(f, at(scene, 3, 0.5)), fontSize: 38 }}>z = 9 or z = 11</Pill>
      </Fade>
      <Fade start={last}>
        <Stage>
          <rect x={200} y={360} width={bar(143748) - 200} height={70} rx={12} fill={C.violet} />
          <rect x={200} y={470} width={bar(147000) - 200} height={70} rx={12} fill={C.green} />
          <path d="M 190 340 l 20 40 l -20 40 l 20 40" fill="none" stroke={C.ink} strokeWidth={6} />
        </Stage>
        <div style={{ position: 'absolute', left: bar(143748) + 24, top: 366, fontSize: 52, fontWeight: 900, color: C.violet }}>143,748</div>
        <div style={{ position: 'absolute', left: bar(147000) + 24, top: 476, fontSize: 52, fontWeight: 900, color: C.green }}>147,000</div>
        <Text x={200} y={570} w={1000} size={38} weight={700} color={C.muted}>(bars start at 140,000: the axis is broken)</Text>
        <Pill x={200} y={650} color={C.primary} style={{ fontSize: 60, ...fadeUp(f, at(scene, 4, 0.5)) }}>z = 10</Pill>
      </Fade>
    </>
  );
};

const Finish: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const vals = [81, 128, 147, 144, 125, 96, 63, 32, 9];
  const W = 188;
  const ring = ease(f, at(scene, 1, 0.1), 10);
  return (
    <>
      <ScoreTag />
      <div style={{ position: 'absolute', left: 110, top: 210, ...fadeUp(f, 0) }}>
        <Eq x={0} y={-60} start={at(scene, 0, 0.1)} size={48} color={C.muted} tex={`${X}\\cdot ${Y}^2\\ \\text{for}\\ ${X}+${Y}=10`} />
      </div>
      {vals.map((v, i) => {
        const s = at(scene, 0, 0.3 + i * 0.07);
        const win = i === 2;
        return (
          <div key={i} style={{ position: 'absolute', left: 110 + i * W, top: 300, width: W - 12, height: 230, borderRadius: 22, background: C.card, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', textAlign: 'center', ...fadeUp(f, s) }}>
            <div style={{ fontSize: 34, fontWeight: 800, marginTop: 14, color: GX }}>x = {i + 1}</div>
            <div style={{ fontSize: 34, fontWeight: 800, color: GY }}>y = {9 - i}</div>
            <div style={{ fontSize: 66, fontWeight: 900, marginTop: 10, color: win && ring > 0 ? C.green : C.ink }}>{v}</div>
          </div>
        );
      })}
      <div style={{ position: 'absolute', left: 110 + 2 * W - 6, top: 294, width: W, height: 242, borderRadius: 26, border: `8px solid ${C.green}`, opacity: ring }} />
      <Eq x={420} y={600} start={at(scene, 1, 0.4)} size={64} tex={`147\\times 1{,}000=147{,}000`} />
      <div style={{ position: 'absolute', left: 1330, top: 610, display: 'flex', alignItems: 'center', gap: 16, ...fadeUp(f, at(scene, 1, 0.75)) }}>
        <div style={{ width: 70, height: 70, borderRadius: 35, background: C.green, color: '#fff', fontSize: 46, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>E</div>
        <div style={{ fontSize: 50, fontWeight: 900, color: C.green }}>✓ proved</div>
      </div>
      <Pill x={420} y={740} color={C.violet} style={{ ...fadeUp(f, at(scene, 2, 0.55)), fontSize: 40 }}>Pick this when you need proof</Pill>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cards: { l: string; tex: string; note: string; i: number }[] = [
    { l: 'D', tex: `4\\cdot 6^2\\cdot 10^3=4\\cdot 36\\cdot 1{,}000=144{,}000`, note: 'x ↑, y ↓', i: 1 },
    { l: 'C', tex: `3\\cdot 6^2\\cdot 11^3=3\\cdot 36\\cdot 1{,}331=143{,}748`, note: 'y ↓, z +1', i: 2 },
    { l: 'B', tex: `4\\cdot 7^2\\cdot 9^3=4\\cdot 49\\cdot 729=142{,}884`, note: 'x ↑, y ↑, z −1', i: 3 },
    { l: 'A', tex: `3\\cdot 8^2\\cdot 9^3=3\\cdot 64\\cdot 729=139{,}968`, note: 'from 3, 7, 10: z → y', i: 4 },
  ];
  return (
    <>
      <Eq x={100} y={140} start={at(scene, 0, 0.3)} size={50} color={C.violet} tex={`\\text{best split for real numbers: } 3\\tfrac13,\\ 6\\tfrac23,\\ 10`} />
      {cards.map((c, k) => {
        const dim = k < 3 ? 1 - 0.55 * ease(f, at(scene, c.i + 1, 0.0), 10) : 1;
        return (
          <div key={c.l} style={{ position: 'absolute', left: 100, top: 270 + k * 135, display: 'flex', alignItems: 'center', gap: 24, whiteSpace: 'nowrap', opacity: dim, ...fadeUp(f, at(scene, c.i, 0.1)) }}>
            <div style={{ width: 70, height: 70, borderRadius: 18, background: C.red, color: '#fff', fontSize: 46, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{c.l}</div>
            <Tex tex={c.tex} size={48} />
            <div style={{ fontSize: 40, fontWeight: 800, color: C.red, marginLeft: 12 }}>{c.note}</div>
          </div>
        );
      })}
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 100, top: 220, width: 1500, background: C.card, borderRadius: 32, padding: '40px 50px', fontSize: 56, fontWeight: 600, lineHeight: 1.7, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
      Positive integers <Tex tex={X} size={60} /> and <Tex tex={Y} size={60} /> satisfy <Mark on={at(scene, 0, 0.5)}><Tex tex={`${X}+${Y}=12`} size={60} /></Mark>. What is the largest possible value of{' '}
      <Mark on={at(scene, 1, 0.55)}><Tex tex={`${X}^2${Y}^3`} size={60} /></Mark>?
    </div>
  );
};

const hill = (v: number) => v * v * Math.pow(12 - v, 3);
const VSolve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const U = 100;
  const eq = 12 / 5;
  const px = (i: number) => 300 + i * eq * U;
  const pcs: [number, string][] = [[eq, GX], [eq, GX], [eq, GY], [eq, GY], [eq, GY]];
  const b2 = ease(f, at(scene, 1, 0.1), 10);
  const nl = (v: number) => 300 + ((v - 1) / 10) * 1200;
  const H = 300;
  const base = 760;
  const pk = hill(4.8);
  const ptsCurve = Array.from({ length: 101 }, (_, k) => 1 + (k / 100) * 10).map((v) => `${nl(v)},${base - (hill(v) / pk) * H}`).join(' ');
  const draw = ease(f, at(scene, 2, 0.05), 40);
  return (
    <>
      <Stage>
        <Bar x={300} y={190} unit={U} parts={pcs} h={80} o={ease(f, at(scene, 0, 0.1), 12)} />
        <path d={`M ${px(0) + 6} 290 v 16 H ${px(2) - 6} v -16`} fill="none" stroke={GX} strokeWidth={8} strokeLinecap="round" opacity={b2} />
        <path d={`M ${px(2) + 6} 290 v 16 H ${px(5) - 6} v -16`} fill="none" stroke={GY} strokeWidth={8} strokeLinecap="round" opacity={b2} />
        <g opacity={ease(f, at(scene, 2, 0.05), 12)}>
          <line x1={nl(1)} x2={nl(11)} y1={base} y2={base} stroke={C.ink} strokeWidth={6} />
          <polyline points={ptsCurve} fill="none" stroke={C.violet} strokeWidth={8} strokeLinejoin="round" strokeDasharray={1} pathLength={1} strokeDashoffset={1 - draw} />
          {[4, 5].map((v) => (
            <g key={v} opacity={ease(f, at(scene, 2, 0.6), 10)}>
              <line x1={nl(v)} x2={nl(v)} y1={base} y2={base - (hill(v) / pk) * H} stroke={C.amber} strokeWidth={5} strokeDasharray="10 8" />
              <circle cx={nl(v)} cy={base - (hill(v) / pk) * H} r={14} fill={C.amber} />
            </g>
          ))}
        </g>
      </Stage>
      {[0, 1, 2, 3, 4].map((i) => (
        <div key={i} style={{ position: 'absolute', left: px(i), top: 190, height: 80, width: eq * U, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, at(scene, 0, 0.3 + i * 0.08), 10) }}>
          <Tex tex={i < 2 ? 'x/2' : 'y/3'} size={50} color="#fff" />
        </div>
      ))}
      <div style={{ position: 'absolute', left: 300, top: 318, width: 5 * eq * U, textAlign: 'center', fontSize: 40, fontWeight: 800, color: C.muted, ...fadeUp(f, at(scene, 0, 0.7)) }}>
        <Tex tex={`12\\div 5=2\\tfrac25\\ \\text{each}`} size={48} color={C.muted} />
      </div>
      <div style={{ position: 'absolute', left: px(0), top: 330, width: 2 * eq * U, textAlign: 'center', opacity: b2 }} />
      <Eq x={300} y={400} start={at(scene, 1, 0.1)} size={52} out={at(scene, 2, 0.0)} tex={`${X}=4\\tfrac45`} color={GX} />
      <Eq x={800} y={400} start={at(scene, 1, 0.5)} size={52} out={at(scene, 2, 0.0)} tex={`${Y}=7\\tfrac15`} color={GY} />
      <div style={{ position: 'absolute', left: nl(4) - 40, top: base + 16, width: 80, textAlign: 'center', fontSize: 52, fontWeight: 900, color: C.amber, opacity: ease(f, at(scene, 2, 0.6), 10) }}>4</div>
      <div style={{ position: 'absolute', left: nl(5) - 40, top: base + 16, width: 80, textAlign: 'center', fontSize: 52, fontWeight: 900, color: C.amber, opacity: ease(f, at(scene, 2, 0.6), 10) }}>5</div>
      <Eq x={1180} y={340} start={at(scene, 3, 0.1)} size={48} tex={`4^2\\cdot 8^3=16\\cdot 512=8{,}192`} />
      <Eq x={1180} y={440} start={at(scene, 4, 0.1)} size={48} tex={`5^2\\cdot 7^3=25\\cdot 343=8{,}575`} color={C.green} />
      <Answer x={1640} y={640} value="✓" start={at(scene, 4, 1.0)} chime={CHIME} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const U = 60;
  const lv = ease(f, at(scene, 1, 0.1), 40);
  const eq = 20 / 6;
  const parts: [number, string][] = unequal.map(([w, c]) => [w + (eq - w) * lv, c]);
  return (
    <>
      <Eq x={300} y={190} start={at(scene, 0, 0.1)} size={72} tex={`${X}^{1}\\quad ${Y}^{2}\\quad ${Z}^{3}`} />
      <Stage>
        <Bar x={300} y={340} unit={U} parts={parts} h={90} o={ease(f, at(scene, 0, 0.2), 12)} />
      </Stage>
      <Pill x={300} y={520} color={C.primary} style={{ ...fadeUp(f, at(scene, 1, 0.4)), fontSize: 42 }}>then test whole numbers nearby</Pill>
      <SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />
    </>
  );
};

const Q1 = `\\text{Positive integers, }${X}+${Y}+${Z}=20`;
const Q1b = `\\text{largest }${X}${Y}^2${Z}^3\\ =\\ ?`;
const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(Q1, Q1b),
  'sol1-guess': Guess,
  'sol1-even': Even,
  'sol1-parts': Parts,
  'sol1-balance': Balance,
  'sol1-test': Test,
  'sol2-cap': Cap,
  'sol2-squeeze': Squeeze,
  'sol2-finish': Finish,
  traps: Traps,
  variant: Variant,
  try2: makePause(`\\text{Positive integers, }${X}+${Y}=12`, `\\text{largest }${X}^2${Y}^3\\ =\\ ?`),
  'variant-solve': VSolve,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail: the robot + stat rows, no split, no answer.
export const Thumb: React.FC = () => {
  const rows = [6, 7, 7];
  const names: [string, string][] = [['speed', 'x'], ['power', 'y²'], ['armor', 'z³']];
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['How Much', <span style={{ color: C.red }}>Armor?</span>]}>
      <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
        <Robot x={122} y={330} s={1.15} />
        {rows.map((n, i) => {
          const y = 150 + i * 160;
          return (
            <g key={i}>
              <text x={250} y={y - 40} fontFamily={NUNITO} fontWeight={900} fontSize={46} fill={COL[i]}>{names[i][0]} {names[i][1]}</text>
              {Array.from({ length: n }, (_, k) => <circle key={k} cx={266 + k * 46} cy={y + 14} r={19} fill={COL[i]} />)}
              {i === 2 && <text x={266 + n * 46 + 10} y={y + 16} fontFamily={NUNITO} fontWeight={900} fontSize={80} fill={C.red} dominantBaseline="central">?</text>}
            </g>
          );
        })}
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
