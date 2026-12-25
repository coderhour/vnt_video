import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { NUNITO } from '../../lib/fonts';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Choices, Text } from '../../lib/ui';

export const SLUG = '2026-12-24-one-risky-division';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const VIO = C.violet; // x
const GRN = C.primary; // y
const ORG = C.amber; // z
const RED = C.red;
const OK = C.green;
const X = `\\textcolor{${VIO}}{x}`;
const Y = `\\textcolor{${GRN}}{y}`;
const Z = `\\textcolor{${ORG}}{z}`;
const EQ = [`${X}+${Y}${Z}=3`, `${Y}+${Z}${X}=3`, `${Z}+${X}${Y}=3`];
const EQ2 = EQ.map((e) => e.replace('=3', '=\\textcolor{#ef4343}{2}'));
const NUMS = ['2', '3', '4', '5', '6'];
const choiceItems = () => NUMS.map((c, i) => <span key={i}>{c}</span>);

const endOf = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames;
const Chime: React.FC<{ at: number }> = ({ at: fr }) => (
  <Sequence from={Math.max(0, fr)} durationInFrames={70} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const vis = (f: number, start: number, end?: number) => ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 8));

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

const Chip: React.FC<{ x: number; y: number; start: number; color: string; end?: number; size?: number; center?: boolean; fill?: string; textColor?: string; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, start, color, end, size = 48, center, fill = C.card, textColor = C.ink, style, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const op = (s.opacity as number) * (end === undefined ? 1 : 1 - ease(f, end, 8));
  if (op <= 0.001) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', background: fill, color: textColor, border: `5px solid ${color}`, borderRadius: 22, padding: '8px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', display: 'flex', alignItems: 'center', gap: 16, ...s, opacity: op, transform: `${center ? 'translateX(-50%) ' : ''}${s.transform}`, ...style }}>
      {children}
    </div>
  );
};

const Note: React.FC<{ x: number; y: number; w?: number; start: number; end?: number; size?: number; color?: string; align?: 'left' | 'center'; weight?: number; children: React.ReactNode }> = ({ x, y, w = 800, start, end, size = 46, color = C.ink, align = 'left', weight = 800, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const op = (s.opacity as number) * (end === undefined ? 1 : 1 - ease(f, end, 8));
  if (op <= 0.001) return null;
  return (
    <Text x={x} y={y} w={w} size={size} weight={weight} color={color} align={align} style={{ ...s, opacity: op }}>
      {children}
    </Text>
  );
};

const Hl: React.FC<{ on: number; color?: string; children: React.ReactNode }> = ({ on, color = C.primarySoft, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 14);
  return (
    <span style={{ backgroundImage: `linear-gradient(${color}, ${color})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 10, padding: '2px 8px', display: 'inline-flex', alignItems: 'center' }}>
      {children}
    </span>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; start: number; end?: number; border?: string; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, w, start, end, border, style, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const op = (s.opacity as number) * (end === undefined ? 1 : 1 - ease(f, end, 8));
  if (op <= 0.001) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 26, padding: '18px 30px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', border: border ? `5px solid ${border}` : undefined, ...s, opacity: op, ...style }}>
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

const CheckRow: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number }> = ({ x, y, start, end, tex, size = 52 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const op = (s.opacity as number) * (end === undefined ? 1 : 1 - ease(f, end, 8));
  if (op <= 0.001) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 22, whiteSpace: 'nowrap', ...s, opacity: op }}>
      <Tex tex={tex} size={size} />
      <svg width={54} height={54} viewBox="0 0 54 54">
        <circle cx={27} cy={27} r={27} fill={OK} />
        <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
  );
};

/** Strikes the children out corner to corner from `on` (diagonal, so a minus sign inside stays readable). */
const Strike: React.FC<{ on: number; color?: string; children: React.ReactNode }> = ({ on, color = RED, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 14);
  return (
    <div style={{ position: 'relative', display: 'inline-block' }}>
      {children}
      {p > 0 && (
        <svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none" style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
          <line x1={0} y1={85} x2={100 * p} y2={85 - 70 * p} stroke={color} strokeWidth={8} strokeLinecap="round" vectorEffect="non-scaling-stroke" />
        </svg>
      )}
    </div>
  );
};

/** The three equations, stacked on the left. `hl(i)` = 0..1 highlight, `box` = icy frame (z frozen). */
const EqPanel: React.FC<{ x?: number; y?: number; gap?: number; size?: number; start?: number; end?: number; hl?: (i: number) => number; tex?: string[]; box?: string }> = ({ x = 90, y = 130, gap = 105, size = 64, start = 0, end, hl, tex = EQ, box }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end);
  if (o <= 0.001) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, background: C.card, borderRadius: 26, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', border: box ? `5px dashed ${box}` : undefined }}>
      {tex.map((t, i) => {
        const h = hl ? hl(i) : 0;
        return (
          <div key={i} style={{ marginTop: i ? gap - 80 : 0, height: 80, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center' }}>
            <span style={{ background: `rgba(12,194,129,${0.18 * h})`, borderRadius: 12, padding: '0 14px', outline: h > 0.05 ? `4px solid rgba(12,194,129,${h})` : undefined }}>
              <Tex tex={t} size={size} />
            </span>
          </div>
        );
      })}
    </div>
  );
};

// ---- the tray of found triples: A,B = all equal, C,D,E = the 1,1,2 orders. Slots appear only when filled.
const TRAY: { tex: string; x: number; w: number }[] = [
  { tex: '(r_1,r_1,r_1)', x: 90, w: 290 },
  { tex: '(r_2,r_2,r_2)', x: 398, w: 290 },
  { tex: '(1,1,2)', x: 706, w: 215 },
  { tex: '(1,2,1)', x: 939, w: 215 },
  { tex: '(2,1,1)', x: 1172, w: 215 },
];
type TrayItem = { start?: number; dim?: number; glow?: number };
const Tray: React.FC<{ items: TrayItem[]; y?: number }> = ({ items, y = 770 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {TRAY.map((t, i) => {
        const it = items[i];
        if (!it || it.start === undefined) return null;
        const p = pop(f, it.start);
        if (p <= 0) return null;
        const dim = it.dim ?? 0;
        return (
          <div key={i} style={{ position: 'absolute', left: t.x, top: y, width: t.w, height: 70, display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#fff', borderRadius: 18, border: `5px solid ${(it.glow ?? 0) > 0.5 ? OK : C.line}`, boxShadow: (it.glow ?? 0) > 0.5 ? '0 0 22px rgba(33,196,93,0.55)' : '0 4px 14px rgba(30,40,80,0.07)', transform: `scale(${p})`, opacity: 1 - 0.72 * dim, whiteSpace: 'nowrap' }}>
            <Tex tex={t.tex} size={48} />
            {dim > 0.5 && <div style={{ position: 'absolute', right: -14, top: -20, width: 40, height: 40, borderRadius: 20, background: RED, color: '#fff', fontSize: 28, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: 1 / (1 - 0.72 * dim) * 1 }}>✗</div>}
          </div>
        );
      })}
    </>
  );
};

// ============================ scenes ============================

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = at(scene, 1, 0);
  const cross = ease(f, at(scene, 0, 0.55), 12);
  const shake = f > l1 + 4 && f < l1 + 24 ? Math.sin((f - l1) * 1.6) * 14 : 0;
  return (
    <>
      <EqPanel x={110} y={170} gap={150} size={84} start={0} />
      <div style={{ position: 'absolute', left: 1010, top: 200, width: 780, background: '#fff', border: `8px solid ${RED}`, borderRadius: 30, padding: '24px 30px', transform: 'rotate(-3deg)', boxShadow: '0 12px 30px rgba(239,67,67,0.18)', opacity: ease(f, 0, 6), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 24 }}>
        <Tex tex={`${X}=${Y}=${Z}\\ \\text{only}\\ \\to`} size={64} />
        <div style={{ position: 'relative' }}>
          <Tex tex="2" size={110} />
          <svg width={150} height={150} viewBox="0 0 150 150" style={{ position: 'absolute', left: -50, top: -20 }}>
            <path d="M25 25 L125 125 M125 25 L25 125" stroke={RED} strokeWidth={14} strokeLinecap="round" strokeDasharray={300} strokeDashoffset={300 * (1 - cross)} />
          </svg>
        </div>
      </div>
      <Chip x={1100 + shake} y={520} start={l1 + 4} color={RED} size={72} style={{ transform: `rotate(2deg)` }}>
        <Tex tex="\div\,0\ ?" size={84} color={RED} />
      </Chip>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const row = (i: number, y: number) => {
    const a = ease(f, at(scene, i + 2, 0), 8) * (1 - ease(f, at(scene, i + 3, 0), 8));
    return (
      <div key={i} style={{ position: 'absolute', left: 200, width: 1520, top: y, display: 'flex', justifyContent: 'center' }}>
        <div style={{ padding: '4px 36px', borderRadius: 22, background: `rgba(12,194,129,${0.2 * a})`, border: `4px solid rgba(12,194,129,${a})` }}>
          <Tex tex={EQ[i]} size={72} />
        </div>
      </div>
    );
  };
  const hl = at(scene, 1, 0.45);
  return (
    <>
      <Card x={120} y={110} w={1680} start={0} style={{ height: 600, padding: '24px 40px' }}>
        <div style={{ fontSize: 40, fontWeight: 800, color: VIO }}>AMC 10-style</div>
        <div style={{ fontSize: 50, fontWeight: 700, textAlign: 'center', marginTop: 4 }}>
          How many <Hl on={hl}>ordered triples</Hl> (x, y, z) of <Hl on={hl + 10}>real numbers</Hl> satisfy:
        </div>
      </Card>
      {[0, 1, 2].map((i) => row(i, 265 + i * 140))}
      <Choices x={560} y={742} start={(i) => at(scene, 5, 0.05 + i * 0.17)} items={choiceItems()} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const l1 = at(scene, 1, 0);
  const dot = (v: number, tex: string, start: number) => (
    <>
      <div style={{ position: 'absolute', left: 960 + v * 200 - 16, top: 544, width: 32, height: 32, borderRadius: 16, background: VIO, border: '4px solid #fff', opacity: ease(useCurrentFrame(), start, 8) }} />
      <Eq x={960 + v * 200 - 40} y={450} tex={tex} start={start} size={52} color={VIO} />
    </>
  );
  return (
    <>
      <Card x={420} y={120} w={1080} start={at(scene, 0, 0.3)} style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 30, padding: '20px 30px' }}>
        <Tex tex="(1,2,3)" size={84} />
        <Tex tex="\ne" size={84} color={RED} />
        <Tex tex="(3,2,1)" size={84} />
      </Card>
      <Note x={960} y={285} w={1080} start={at(scene, 0, 0.55)} size={50} color={VIO} align="center" weight={900}>order counts</Note>
      <Note x={960} y={345} w={1080} start={at(scene, 0, 0.7)} size={40} color={C.muted} align="center">just an example, not solutions</Note>
      <div style={{ position: 'absolute', left: 360, top: 558, width: 1200, height: 6, background: C.ink, borderRadius: 3, opacity: vis(useCurrentFrame(), l1) }} />
      {[-3, -2, -1, 0, 1, 2, 3].map((n) => (
        <div key={n} style={{ opacity: vis(useCurrentFrame(), l1) }}>
          <div style={{ position: 'absolute', left: 960 + n * 200 - 3, top: 545, width: 6, height: 32, background: C.ink }} />
          <Text x={960 + n * 200} y={585} w={120} size={46} weight={800} align="center">{n < 0 ? `−${-n}` : `${n}`}</Text>
        </div>
      ))}
      {dot(-0.5, '-\\tfrac{1}{2}', l1 + 25)}
      {dot(1.4142, '\\sqrt{2}', l1 + 50)}
      <Note x={960} y={680} w={1200} start={l1 + 70} size={56} color={VIO} align="center" weight={900}>negatives, roots: all allowed</Note>
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <>
    <EqPanel x={90} y={130} start={4} />
    <Choices x={90} y={640} start={() => 8} items={choiceItems()} />
    <Countdown scene={scene} seconds={5} x={1480} y={560} tick={TICK} />
  </>
);

const Sol1Subtract: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const sw1 = ease(f, l(0, 0.3), 12) * (1 - ease(f, l(0, 0.62), 12));
  const e1 = 1 - ease(f, l(0, 0.3), 10) + ease(f, l(0, 0.62), 10);
  const showSwap = f < l(1, 0);
  const slide = ease(f, l(5, 0.1), 40);
  return (
    <>
      <EqPanel start={0} hl={(i) => (i < 2 && f < l(3, 0) ? 0.6 * vis(f, l(0, 0.05)) : 0)} />
      {showSwap && (
        <>
          <div style={{ position: 'absolute', left: 980, top: 120, opacity: Math.min(1, e1) * vis(f, l(0, 0.05), l(0, 0.72)) }}>
            <Tex tex={EQ[0]} size={64} />
          </div>
          <div style={{ position: 'absolute', left: 980, top: 120, opacity: sw1 * vis(f, 0, l(0, 0.72)) }}>
            <Tex tex={`${Y}+${X}${Z}=3`} size={64} />
          </div>
          <Chip x={1480} y={115} start={l(0, 0.33)} color={VIO} size={40} end={l(0, 0.6)}>swap x ⇄ y</Chip>
          <Note x={1380} y={200} w={450} start={l(0, 0.4)} end={l(0, 0.62)} size={42} color={GRN}>same as the second</Note>
        </>
      )}
      <Eq x={980} y={105} tex={`(${EQ[0].replace('=3', '')})-(${EQ[1].replace('=3', '')})=\\textcolor{#ef4343}{\\cancel{3}}-\\textcolor{#ef4343}{\\cancel{3}}`} size={52} start={l(0, 0.8)} />
      <Eq x={980} y={195} tex={`${X}-${Y}+${Y}${Z}-${Z}${X}=0`} size={56} start={l(1, 0.35)} />
      <Eq x={980} y={290} tex={`${Y}${Z}-${Z}${X}=-${Z}(${X}-${Y})`} size={56} start={l(2, 0.3)} />
      <Eq x={980} y={375} tex={`-${Z}(${X}-${Y})=-${Z}\\cdot ${X}+${Z}\\cdot ${Y}`} size={48} color={C.muted} start={l(2, 0.62)} />
      <Eq x={980} y={470} tex={`(${X}-${Y})-${Z}(${X}-${Y})=0`} size={56} start={l(3, 0.15)} />
      <Eq x={980} y={565} tex={`(${X}-${Y})(1-${Z})=0`} size={68} start={l(3, 0.6)} style={{ border: `6px solid ${GRN}`, borderRadius: 22, padding: '4px 28px', background: C.card }} />
      <Card x={90} y={500} w={780} start={l(4, 0.1)} border={VIO} style={{ padding: '6px 26px' }}>
        <Tex tex={`${X}-${Y}=0\\ \\Rightarrow\\ ${X}=${Y}`} size={56} />
      </Card>
      <Card x={90} y={620} w={780} start={l(4, 0.5)} border={ORG} style={{ padding: '6px 26px' }}>
        <Tex tex={`1-${Z}=0\\ \\Rightarrow\\ ${Z}=1`} size={56} />
      </Card>
      <div style={{ position: 'absolute', left: 1500 - slide * 330, top: 690, whiteSpace: 'nowrap', opacity: ease(f, l(5, 0.05), 8) }}>
        <Strike on={l(5, 0.35)}><Tex tex={`\\div\\,(1-${Z})`} size={64} /></Strike>
      </div>
      <Note x={1500} y={712} w={400} start={l(5, 0.45)} size={48} color={RED}>1 − z could be 0!</Note>
    </>
  );
};

const Sol1Pairs: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const dim = ease(f, l(2, 0.1), 14);
  const rows: { tex: string; a: string; b: string; start: number }[] = [
    { tex: `(${X}-${Y})(1-${Z})=0`, a: `${X}=${Y}`, b: `${Z}=1`, start: 0 },
    { tex: `(${Y}-${Z})(1-${X})=0`, a: `${Y}=${Z}`, b: `${X}=1`, start: l(0, 0.45) },
    { tex: `(${Z}-${X})(1-${Y})=0`, a: `${Z}=${X}`, b: `${Y}=1`, start: l(1, 0.25) },
  ];
  return (
    <>
      <Note x={100} y={122} w={500} start={4} size={40} color={C.muted}>subtract, then factor</Note>
      <Note x={680} y={122} w={300} start={4} size={40} color={C.muted}>either…</Note>
      <Note x={1100} y={122} w={300} start={4} size={40} color={C.muted}>or…</Note>
      {rows.map((r, i) => (
        <div key={i}>
          <Eq x={100} y={175 + i * 118} tex={r.tex} size={60} start={Math.max(4, r.start)} />
          <Eq x={700} y={175 + i * 118} tex={r.a} size={64} start={Math.max(8, r.start + 8)} color={C.ink} style={{ outline: `4px solid rgba(12,194,129,${0.9 * ease(f, l(2, 0.2), 12)})`, borderRadius: 14, padding: '0 14px' }} />
          <Note x={935} y={185 + i * 118} w={120} start={Math.max(8, r.start + 10)} size={44} color={C.muted}>or</Note>
          <div style={{ opacity: 1 - 0.8 * dim }}>
            <Eq x={1100} y={175 + i * 118} tex={r.b} size={64} start={Math.max(8, r.start + 12)} />
          </div>
          {dim > 0.5 && (
            <div style={{ position: 'absolute', left: 1090, top: 205 + i * 118, width: 220, height: 8, background: RED, borderRadius: 4, opacity: dim }} />
          )}
        </div>
      ))}
      <Chip x={700} y={535} start={l(2, 0.35)} color={OK} size={64}>
        <Tex tex={`${X}=${Y}=${Z}`} size={72} />
      </Chip>
      <Note x={1180} y={560} w={600} start={l(2, 0.5)} size={42} color={C.muted}>if none of them is 1</Note>
      <Card x={90} y={690} w={800} start={l(3, 0.3)} border={OK} style={{ textAlign: 'center', padding: '8px 20px' }}>
        <div style={{ fontSize: 50, fontWeight: 900 }}>Case 1: all equal</div>
      </Card>
      <Card x={960} y={690} w={870} start={l(3, 0.6)} border={ORG} style={{ textAlign: 'center', padding: '8px 20px' }}>
        <div style={{ fontSize: 50, fontWeight: 900 }}>Case 2: at least one is 1</div>
      </Card>
    </>
  );
};

const Sol1Equal: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const t1 = ease(f, l(0, 0.45), 12);
  return (
    <>
      <div style={{ position: 'absolute', left: 90, top: 110, whiteSpace: 'nowrap', opacity: vis(f, 4) * (1 - t1) }}>
        <Tex tex={EQ[0]} size={68} />
      </div>
      <Eq x={90} y={110} tex="t+t\cdot t=3" size={68} start={l(0, 0.45)} />
      <Eq x={90} y={215} tex="t+t^2=3" size={68} start={l(1, 0.45)} />
      <Eq x={90} y={320} tex="t^2+t-3=0" size={68} start={l(2, 0.4)} />
      <Eq x={90} y={425} tex="t=\dfrac{-1\pm\sqrt{1+12}}{2}=\dfrac{-1\pm\sqrt{13}}{2}" size={64} start={l(3, 0.2)} />
      <Eq x={90} y={610} tex="r_1=\dfrac{-1+\sqrt{13}}{2}\approx 1.30,\quad r_2=\dfrac{-1-\sqrt{13}}{2}\approx -2.30" size={56} start={l(3, 0.65)} />
      <Chip x={1380} y={125} start={l(4, 0.45)} color={OK} size={60}>Case 1: 2</Chip>
      <Tray items={[{ start: l(4, 0.15) }, { start: l(4, 0.3) }]} />
    </>
  );
};

const Sol1One: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const Zl = (n: string) => `\\textcolor{${ORG}}{${n}}`;
  const rows = [
    { tex: `${X}+${Y}\\cdot ${Zl('1')}=3`, res: `${X}+${Y}=3`, s: l(0, 0.25), s2: l(1, 0.15) },
    { tex: `${Y}+${Zl('1')}\\cdot ${X}=3`, res: `${X}+${Y}=3`, s: l(0, 0.4), s2: l(1, 0.4) },
    { tex: `${Zl('1')}+${X}${Y}=3`, res: `${X}${Y}=2`, s: l(0, 0.55), s2: l(2, 0.7) },
  ];
  const k = Math.min(2, Math.floor(((f - l(6, 0.08)) / Math.max(1, scene.lines[6].frames * 0.27))));
  const cnt = f < l(6, 0.08) ? 0 : k + 1;
  const trip = (tex: string, x: number, start: number) => (
    <Card x={x} y={115} w={260} start={start} border={C.line} style={{ padding: '4px 6px', textAlign: 'center' }}>
      <Tex tex={tex} size={56} />
    </Card>
  );
  return (
    <>
      <Chip x={90} y={122} start={4} color={ORG} size={56} style={{ padding: '2px 22px' }}>
        <Tex tex={`${Z}=1`} size={60} />
      </Chip>
      {rows.map((r, i) => (
        <div key={i}>
          <Eq x={90} y={235 + i * 92} tex={r.tex} size={56} start={r.s} />
          <Eq x={520} y={235 + i * 92} tex={`\\to\\ ${r.res}`} size={56} start={r.s2} />
        </div>
      ))}
      <Eq x={90} y={520} tex="1+2=3,\quad 1\cdot 2=2" size={52} start={l(3, 0.55)} end={l(7, 0)} />
      <Eq x={90} y={610} tex="t^2-3t+2=(t-1)(t-2)" size={48} color={C.muted} start={l(3, 0.78)} end={l(7, 0)} />
      <Eq x={90} y={520} tex="\text{all equal and one is }1\to(1,1,1)" size={52} start={l(7, 0.04)} />
      <Eq x={90} y={610} tex="\text{but }1+1\cdot 1=2\ne 3" size={52} color={RED} start={l(7, 0.14)} />
      {trip(`(1,2,${Zl('1')})`, 1000, l(4, 0.1))}
      {trip(`(2,1,${Zl('1')})`, 1290, l(4, 0.3))}
      <Note x={1000} y={228} start={l(4, 0.5)} end={l(5, 0.15)} size={48} color={C.muted}>check (1, 2, 1):</Note>
      {['1+2\\cdot 1=3', '2+1\\cdot 1=3', '1+1\\cdot 2=3'].map((tex, i) => (
        <Eq key={i} x={1000} y={292 + i * 60} tex={tex} size={48} start={l(4, 0.6 + i * 0.1)} end={l(5, 0.15)} />
      ))}
      {trip('(1,1,2)', 1580, l(5, 0.15))}
      <Note x={1000} y={235} w={830} start={l(5, 0.3)} size={48} color={C.muted}>x = 1: (1,1,2), (1,2,1)<br />y = 1: (1,1,2), (2,1,1)</Note>
      {[0, 1, 2].map((j) => {
        const on = f >= l(6, 0.08);
        const visited = on && j <= k;
        return (
          <div key={j} style={{ position: 'absolute', left: 1000 + j * 150, top: 450, width: 120, height: 100, border: `5px solid ${visited ? ORG : C.line}`, borderRadius: 20, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, l(6, 0), 10), fontSize: 72, fontWeight: 900, color: on && j === k ? ORG : C.ink }}>
            {on && j === k ? 2 : 1}
          </div>
        );
      })}
      {cnt > 0 && <Note x={1480} y={462} w={300} start={l(6, 0.08)} size={64} color={ORG} weight={900}>×{cnt}</Note>}
      <Chip x={1000} y={575} start={l(6, 0.8)} color={OK} size={56}>Case 2: 3</Chip>
      <Eq x={1340} y={565} tex="2+3=5" size={76} start={l(7, 0.45)} />
      <AnswerChip x={1560} y={680} start={endOf(scene, 7) - 20} size={70}>
        D: 5
      </AnswerChip>
      <Chime at={endOf(scene, 7) - 10} />
      <Tray items={[{ start: -100 }, { start: -100 }, { start: l(5, 0.15) }, { start: l(4, 0.1) }, { start: l(4, 0.3) }]} />
    </>
  );
};

// ---- the line graph (equal scale, 80 px per unit, x and y from -4 to 4)
const GX = 1470;
const GY = 430;
const U = 80;
const gx = (x: number) => GX + U * x;
const gy = (y: number) => GY - U * y;
const Graph: React.FC<{ z: number; start: number; end?: number; dots?: number; cross?: number }> = ({ z, start, end, dots = 0, cross = 0 }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end);
  if (o <= 0.001) return null;
  const cx = 3 / (1 + z);
  return (
    <svg width={1920} height={880} style={{ position: 'absolute', left: 0, top: 0, opacity: o }}>
      <defs>
        <clipPath id="gclip">
          <rect x={gx(-4)} y={gy(4)} width={8 * U} height={8 * U} />
        </clipPath>
      </defs>
      <rect x={gx(-4)} y={gy(4)} width={8 * U} height={8 * U} fill="#fff" stroke={C.line} strokeWidth={4} rx={10} />
      {[-3, -2, -1, 1, 2, 3].map((n) => (
        <g key={n} stroke={C.line} strokeWidth={2}>
          <line x1={gx(n)} y1={gy(-4)} x2={gx(n)} y2={gy(4)} />
          <line x1={gx(-4)} y1={gy(n)} x2={gx(4)} y2={gy(n)} />
        </g>
      ))}
      <line x1={gx(-4)} y1={gy(0)} x2={gx(4)} y2={gy(0)} stroke={C.muted} strokeWidth={4} />
      <line x1={gx(0)} y1={gy(-4)} x2={gx(0)} y2={gy(4)} stroke={C.muted} strokeWidth={4} />
      <g clipPath="url(#gclip)">
        <line x1={gx(-4)} y1={gy(-4)} x2={gx(4)} y2={gy(4)} stroke={C.muted} strokeWidth={5} strokeDasharray="14 12" />
        <line x1={gx(3 - z * -9)} y1={gy(-9)} x2={gx(3 - z * 9)} y2={gy(9)} stroke={VIO} strokeWidth={8} />
        <line x1={gx(-9)} y1={gy(3 + z * 9)} x2={gx(9)} y2={gy(3 - z * 9)} stroke={GRN} strokeWidth={8} />
      </g>
      <text x={gx(4) + 14} y={gy(0) + 16} fontFamily={NUNITO} fontWeight={900} fontSize={48} fill={VIO}>x</text>
      <text x={gx(0) + 14} y={gy(4) + 44} fontFamily={NUNITO} fontWeight={900} fontSize={48} fill={GRN}>y</text>
      {[1, 2].map((i) => {
        const p: [number, number] = i === 1 ? [1, 2] : [2, 1];
        return <circle key={i} cx={gx(p[0])} cy={gy(p[1])} r={16 * dots} fill={ORG} stroke="#fff" strokeWidth={5} />;
      })}
      {cross > 0 && <circle cx={gx(cx)} cy={gy(cx)} r={18 * cross} fill="none" stroke={ORG} strokeWidth={8} />}
      {z === 0 && <circle cx={gx(3)} cy={gy(3)} r={14} fill={RED} stroke="#fff" strokeWidth={4} />}
    </svg>
  );
};

const Sol2Freeze: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const z = interpolate(f, [l(1, 0.05), l(1, 0.5), l(2, 0.05), l(2, 0.55)], [0, 1, 1, 2], clamp);
  const zl = Math.round(z * 10) / 10;
  const dots = pop(f, l(1, 0.6));
  const cross = f >= l(2, 0.58) ? pop(f, l(2, 0.58)) : 0;
  return (
    <>
      <EqPanel start={0} box="#8fd3ff" size={60} />
      <Chip x={600} y={138} start={l(0, 0.1)} color="#8fd3ff" size={44}>z frozen</Chip>
      <Chip x={600} y={235} start={l(0, 0.6)} color={ORG} size={52}>
        <Tex tex={`${Z}=1\\ ?`} size={56} />
      </Chip>
      <Graph z={z} start={0} dots={dots} cross={cross} />
      <div style={{ position: 'absolute', left: 960, top: 330, background: '#fff', border: `5px solid ${ORG}`, borderRadius: 20, padding: '2px 18px', fontSize: 52, fontWeight: 900, whiteSpace: 'nowrap', opacity: vis(f, 4) }}>
        z = {zl}
      </div>
      <Card x={90} y={470} w={830} start={l(0, 0.5)} end={l(1, 0)} border={RED} style={{ padding: '6px 24px' }}>
        <div style={{ fontSize: 48, fontWeight: 800 }}>z = 0 is just an example</div>
        <div style={{ fontSize: 48, fontWeight: 800, color: RED }}>third equation: 0 + 3·3 ≠ 3</div>
      </Card>
      <Card x={90} y={470} w={830} start={l(1, 0.3)} end={l(2, 0)} border={OK} style={{ padding: '6px 24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 24, whiteSpace: 'nowrap' }}><Tex tex={`${X}+${Y}=3`} size={52} /><span style={{ fontSize: 40, fontWeight: 800, color: C.muted }}>both lines are the same</span></div>
      </Card>
      <Eq x={90} y={640} tex={`${X}${Y}=2`} size={64} start={l(1, 0.62)} end={l(2, 0)} />
      <Eq x={90} y={470} tex={`(${X}-${Y})(1-${Z})=0`} size={60} start={l(2, 0.15)} />
      <Eq x={90} y={580} tex={`1-${Z}\\ne 0\\ \\Rightarrow\\ ${X}=${Y}`} size={60} start={l(2, 0.45)} />
      <Tray items={[{ start: undefined }, { start: undefined }, { start: undefined }, { start: l(1, 0.78) }, { start: l(1, 0.88) }]} />
    </>
  );
};

const Sol2Cubic: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Graph z={2} start={-100} end={4} />
      <Eq x={90} y={105} tex={`${Z}+${X}\\cdot ${X}=3`} size={56} start={l(0, 0.1)} />
      <Eq x={90} y={195} tex={`${Z}=3-${X}^2`} size={60} start={l(0, 0.55)} />
      <Eq x={90} y={290} tex={`${X}+${X}(3-${X}^2)=3`} size={56} start={l(1, 0.3)} />
      <Eq x={90} y={385} tex={`${X}+3${X}-${X}^3=3`} size={56} start={l(2, 0.2)} />
      <Eq x={90} y={480} tex={`${X}^3-4${X}+3=0`} size={64} start={l(2, 0.6)} style={{ border: `6px solid ${GRN}`, borderRadius: 20, padding: '2px 24px', background: C.card }} />
      <Eq x={1000} y={105} tex={`${X}=1:\\ \\ 1-4+3=0`} size={56} start={l(3, 0.45)} />
      <Chip x={1000} y={190} start={l(3, 0.7)} color={OK} size={48}>x − 1 is a factor</Chip>
      <Eq x={1000} y={280} tex={`(${X}-1)(${X}^2+${X}-3)=0`} size={58} start={l(4, 0.3)} />
      <Chip x={1000} y={375} start={l(4, 0.7)} color={VIO} size={48}>same as t² + t − 3 = 0</Chip>
      <Eq x={1000} y={480} tex={`${X}=1:\\ ${Z}=3-1^2=2`} size={52} start={l(5, 0.1)} />
      <Eq x={1000} y={550} tex={`${X}=r_1:\\ ${Z}=r_1`} size={52} start={l(5, 0.3)} />
      <Eq x={1000} y={620} tex={`${X}=r_2:\\ ${Z}=r_2`} size={52} start={l(5, 0.5)} />
      <Eq x={1450} y={550} tex="r^2+r-3=0" size={50} color={C.muted} start={l(5, 0.24)} />
      <Eq x={1450} y={620} tex="\to\ 3-r^2=r" size={50} color={C.muted} start={l(5, 0.3)} />
      <Note x={1000} y={698} w={330} start={l(5, 0.4)} size={48} color={ORG}>z is never 1</Note>
      <Eq x={1410} y={695} tex="3+2=5" size={56} start={l(5, 0.78)} />
      <Chip x={90} y={640} start={l(6, 0.3)} color={C.muted} size={48}>one split: z = 1 or not</Chip>
      <AnswerChip x={1800} y={690} start={endOf(scene, 5) - 20} size={64}>5</AnswerChip>
      <Chime at={endOf(scene, 5) - 10} />
      <Tray items={[{ start: l(5, 0.78) }, { start: l(5, 0.78) }, { start: l(5, 0.3) }, { start: -100 }, { start: -100 }]} />
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const TCard: React.FC<{ start: number; end?: number; label: string; count: string; children: React.ReactNode }> = ({ start, end, label, count, children }) => {
    const o = vis(f, start, end);
    if (o <= 0.001) return null;
    return (
      <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 760, opacity: o }}>
        <Card x={90} y={122} w={1740} start={start - 100} border={RED} style={{ height: 580, padding: 0, background: '#fff' }}>{null}</Card>
        <div style={{ position: 'absolute', left: 130, top: 138, display: 'flex', gap: 20, alignItems: 'center' }}>
          <div style={{ background: RED, color: '#fff', borderRadius: 999, padding: '4px 30px', fontSize: 52, fontWeight: 900 }}>Choice {label}</div>
          <div style={{ fontSize: 60, fontWeight: 900 }}>{count}</div>
        </div>
        {children}
      </div>
    );
  };
  const fade = (a: number, b: number) => ease(f, a, 12) * (1 - ease(f, b, 12));
  // tray state: which triples are lost
  const lostA = fade(l(0, 0.5), l(1, 0));
  const lostB = fade(l(1, 0.4), l(2, 0));
  const lostC = fade(l(2, 0.35), l(2, 0.78));
  const dimOf = [lostB, Math.max(lostB, lostC), lostA, lostA, lostA];
  const glowOf = [lostA, lostA, lostB, lostB, lostB];
  const trip = (tex: string, x: number, y: number, start: number, color = C.line) => (
    <div style={{ position: 'absolute', left: x, top: y, width: 230, textAlign: 'center', border: `5px solid ${color}`, borderRadius: 18, background: '#fff', padding: '2px 0', ...fadeUp(f, start) }}>
      <Tex tex={tex} size={48} />
    </div>
  );
  const cols: { hd: string; t: [string, string]; x: number }[] = [
    { hd: `${X}=1`, t: ['(1,1,2)', '(1,2,1)'], x: 130 },
    { hd: `${Y}=1`, t: ['(1,1,2)', '(2,1,1)'], x: 740 },
    { hd: `${Z}=1`, t: ['(2,1,1)', '(1,2,1)'], x: 1350 },
  ];
  const join = ease(f, l(4, 0.1), 16);
  const colsStart = l(3, 0.2);
  return (
    <>
      <TCard start={4} end={l(1, 0)} label="A" count="2">
        <Eq x={140} y={235} tex={`(${X}-${Y})(1-${Z})=0`} size={64} start={l(0, 0.15)} />
        <div style={{ position: 'absolute', left: 140, top: 340, opacity: ease(f, l(0, 0.3), 8), whiteSpace: 'nowrap' }}>
          <Strike on={l(0, 0.45)}><Tex tex={`\\div\\,(1-${Z})`} size={72} /></Strike>
        </div>
        <Chip x={140} y={470} start={l(0, 0.6)} color={RED} size={50}>leaves only x = y</Chip>
        <Note x={900} y={235} w={880} start={l(0, 0.7)} size={46} color={C.muted}>the three 1, 1, 2 triples are lost</Note>
      </TCard>
      <TCard start={l(1, 0)} end={l(2, 0)} label="B" count="3">
        <Chip x={140} y={240} start={l(1, 0.15)} color={ORG} size={56}>only the orders of 1, 1, 2</Chip>
        <Note x={140} y={400} w={1500} start={l(1, 0.45)} size={50} color={RED}>the two all-equal triples are lost</Note>
      </TCard>
      <TCard start={l(2, 0)} end={l(3, 0)} label="C" count="4">
        <Eq x={140} y={240} tex="1+3=4" size={96} start={l(2, 0.1)} />
        <Note x={140} y={400} w={1400} start={l(2, 0.3)} size={50} color={RED}>negative root dropped</Note>
        <CheckRow x={140} y={500} start={l(2, 0.8)} tex="-2.30+(-2.30)^2\approx 3" size={60} />
      </TCard>
      <TCard start={l(3, 0)} label="E" count="6">
        {cols.map((c, k) => (
          <div key={k}>
            <Eq x={c.x + 20} y={212} tex={c.hd} size={60} start={colsStart + k * 8} />
            {c.t.map((t, r) => trip(t, c.x, 300 + r * 90, colsStart + 14 + k * 8 + r * 6))}
          </div>
        ))}
        <svg width={1920} height={760} style={{ position: 'absolute', left: 0, top: 0 }}>
          <path d="M360 340 L740 340" stroke={ORG} strokeWidth={8} fill="none" strokeLinecap="round" strokeDasharray={380} strokeDashoffset={380 * (1 - join)} />
          <path d="M970 421 L1350 331" stroke={VIO} strokeWidth={8} fill="none" strokeLinecap="round" strokeDasharray={420} strokeDashoffset={420 * (1 - ease(f, l(4, 0.4), 16))} />
          <path d="M245 474 C245 565 1465 565 1465 474" stroke={GRN} strokeWidth={8} fill="none" strokeLinecap="round" strokeDasharray={1600} strokeDashoffset={1600 * (1 - ease(f, l(4, 0.6), 22))} />
        </svg>
        <Eq x={140} y={560} tex="2+2+2=6" size={64} start={l(3, 0.6)} />
        <Eq x={900} y={560} tex="6\div 2=3" size={64} start={l(4, 0.7)} />
      </TCard>
      <Tray items={TRAY.map((_, i) => ({ start: -100, dim: dimOf[i], glow: glowOf[i] }))} y={730} />
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const flip = ease(f, at(scene, 0, 0.55), 12);
  return (
    <>
      <div style={{ position: 'absolute', left: 90, top: 120, background: C.card, borderRadius: 26, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, 0) }}>
        {EQ.map((e, i) => (
          <div key={i} style={{ position: 'relative', height: 120, display: 'flex', alignItems: 'center', whiteSpace: 'nowrap' }}>
            <div style={{ opacity: 1 - flip }}><Tex tex={e} size={84} /></div>
            <div style={{ position: 'absolute', left: 0, opacity: flip }}><Tex tex={EQ2[i]} size={84} /></div>
          </div>
        ))}
      </div>
      <Chip x={90} y={560} start={at(scene, 1, 0.2)} color={VIO} size={62}>How many triples now?</Chip>
    </>
  );
};

const Try2: SceneComponent = ({ scene }) => (
  <>
    <EqPanel x={90} y={130} start={4} tex={EQ2} size={72} />
    <Chip x={90} y={640} start={8} color={VIO} size={56}>How many triples (x, y, z)?</Chip>
    <Countdown scene={scene} seconds={5} x={1480} y={560} tick={TICK} />
  </>
);

const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const mv = ease(f, l(2, 0.7), 28);
  // the (1,1,1) card slides onto the copy already in the tray, then merges (fades)
  const cardX = 1000 + (110 - 1000) * mv;
  const cardY = 486 + (770 - 486) * mv;
  const glow = ease(f, l(2, 0.7) + 26, 10) * (1 - ease(f, l(2, 0.7) + 44, 14));
  return (
    <>
      <Eq x={90} y={115} tex="t^2+t=2" size={64} start={l(0, 0.35)} />
      <Eq x={90} y={220} tex={`t^2+t-2=0`} size={64} start={l(0, 0.55)} />
      <Eq x={90} y={325} tex={`(t-1)(t+2)=0`} size={64} start={l(0, 0.63)} />
      <Eq x={90} y={430} tex={`t=1\\ \\text{or}\\ t=-2`} size={64} start={l(0, 0.7)} />
      <Eq x={1000} y={115} tex={`${Z}=1:\\ \\ ${X}+${Y}=2`} size={60} start={l(1, 0.2)} />
      <Eq x={1000} y={215} tex={`1+${X}${Y}=2\\ \\to\\ ${X}${Y}=1`} size={60} start={l(1, 0.55)} />
      <Eq x={1000} y={320} tex={`t^2-2t+1=(t-1)^2=0`} size={60} start={l(2, 0.15)} />
      <Eq x={1000} y={400} tex={`${X}=${Y}=1`} size={60} start={l(2, 0.45)} />
      {mv > 0 && mv < 1.01 && f < l(2, 0.7) + 60 && (
        <div style={{ position: 'absolute', left: cardX, top: cardY, width: 200, textAlign: 'center', background: '#fff', border: `5px solid ${C.line}`, borderRadius: 18, padding: '2px 0', opacity: 1 - ease(f, l(2, 0.7) + 28, 12), zIndex: 5 }}>
          <Tex tex="(1,1,1)" size={48} />
        </div>
      )}
      {f >= l(2, 0.15) && f < l(2, 0.7) && (
        <div style={{ position: 'absolute', left: 1000, top: 486, width: 200, textAlign: 'center', background: '#fff', border: `5px solid ${C.line}`, borderRadius: 18, padding: '2px 0', ...fadeUp(f, l(2, 0.55)) }}>
          <Tex tex="(1,1,1)" size={48} />
        </div>
      )}
      <Note x={1000} y={560} w={800} start={l(2, 0.8)} size={42} color={C.muted}>same triple, counted once</Note>
      <CheckRow x={1000} y={618} start={l(3, 0.35)} tex={`-2+(-2)(-2)=2`} size={48} />
      <AnswerChip x={1500} y={700} start={endOf(scene, 3) - 20} size={70}>2 triples</AnswerChip>
      <Chime at={endOf(scene, 3) - 10} />
      {/* variant tray: slot 0 = (1,1,1), slot 1 = (-2,-2,-2) */}
      {[['(1,1,1)', 90, l(0, 0.85)], ['(-2,-2,-2)', 330, l(0, 0.95)]].map(([t, x, st], i) => {
        const p = pop(f, st as number);
        return (
          <div key={i} style={{ position: 'absolute', left: x as number, top: 770, width: i ? 340 : 200, height: 70, display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#fff', borderRadius: 18, border: `5px solid ${i === 0 && glow > 0.3 ? OK : C.line}`, boxShadow: i === 0 && glow > 0.3 ? '0 0 26px rgba(33,196,93,0.7)' : '0 4px 14px rgba(30,40,80,0.07)', transform: `scale(${p})`, whiteSpace: 'nowrap' }}>
            <Tex tex={t as string} size={48} />
          </div>
        );
      })}
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s1 = at(scene, 0, 0.1);
  const s2 = at(scene, 1, 0.1);
  return (
    <>
      <Card x={100} y={130} w={780} start={s1} style={{ height: 620, textAlign: 'center' }}>
        <div style={{ fontSize: 46, fontWeight: 900, color: VIO }}>1. Swap, subtract, factor</div>
        <div style={{ marginTop: 70 }}><Tex tex={`${X}\\leftrightarrow ${Y}`} size={84} /></div>
        <div style={{ marginTop: 50 }}><Tex tex={`(${X}-${Y})(1-${Z})=0`} size={72} /></div>
      </Card>
      <Card x={1000} y={130} w={820} start={s2} style={{ height: 620, textAlign: 'center' }}>
        <div style={{ fontSize: 46, fontWeight: 900, color: VIO }}>2. Cases, then overlaps</div>
        <div style={{ marginTop: 30, display: 'inline-block' }}>
          <Strike on={at(scene, 1, 0.3)}>
            <Tex tex="\div\,(\text{maybe }0)" size={64} />
          </Strike>
        </div>
        <svg width={600} height={320} viewBox="0 0 600 320" style={{ display: 'block', margin: '20px auto 0', opacity: ease(f, at(scene, 1, 0.55), 14) }}>
          <circle cx={190} cy={160} r={150} fill="rgba(12,194,129,0.28)" stroke={GRN} strokeWidth={8} />
          <circle cx={410} cy={160} r={150} fill="rgba(245,159,10,0.28)" stroke={ORG} strokeWidth={8} />
          <text x={146} y={176} fontFamily={NUNITO} fontWeight={900} fontSize={48} fill={C.ink} textAnchor="middle">case 1</text>
          <text x={454} y={176} fontFamily={NUNITO} fontWeight={900} fontSize={48} fill={C.ink} textAnchor="middle">case 2</text>
        </svg>
        <div style={{ fontSize: 44, fontWeight: 800, marginTop: 10, opacity: ease(f, at(scene, 1, 0.75), 12) }}>count overlaps once</div>
      </Card>
      <SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-subtract': Sol1Subtract,
  'sol1-pairs': Sol1Pairs,
  'sol1-equal': Sol1Equal,
  'sol1-one': Sol1One,
  'sol2-freeze': Sol2Freeze,
  'sol2-cubic': Sol2Cubic,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail: the three equations in the three colours + one red question mark. No choices, no count, no triples, no (1 - z).
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a" style={{ color: RED }}>x = y</span>, <span key="b" style={{ color: RED }}>= z ?</span>]}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
      <div style={{ background: '#fff', borderRadius: 30, padding: '10px 36px', boxShadow: '0 10px 30px rgba(30,40,80,0.1)' }}>
        {EQ.map((e, i) => (
          <div key={i} style={{ height: 120, display: 'flex', alignItems: 'center', whiteSpace: 'nowrap' }}>
            <Tex tex={e} size={84} />
          </div>
        ))}
      </div>
      <div style={{ fontSize: 190, fontWeight: 900, color: RED, lineHeight: 1 }}>?</div>
    </div>
  </ThumbFrame>
);
