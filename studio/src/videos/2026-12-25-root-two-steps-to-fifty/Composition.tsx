import { staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { Answer, Choices } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-25-root-two-steps-to-fifty';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const VIO = C.violet;
const GRN = C.primary;
const RED = C.red;
const AMB = C.amber;
const GREY = '#d5d9e3';
const R2 = Math.SQRT2;
void clamp;

// ---------- small building blocks ----------
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({ x, y, start, end = INF, tex, size = 56, color = C.ink, center = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

type Part = [string | React.ReactNode, number];
/** Several parts on one row, each fading in at its own frame. Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; end?: number }> = ({ x, y, parts, size = 56, center = false, end = INF }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 36, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.8, fontWeight: 800 }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; strike?: number; children: React.ReactNode }> = ({ x, y, start, end = INF, color, size = 46, center = false, soft = false, strike = INF, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const s = ease(f, strike, 8);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${pop(f, start)})`, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)) * (1 - 0.35 * s), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14, background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
      {s > 0 && <div style={{ position: 'absolute', left: -8, top: '50%', width: `${s * 112}%`, height: 8, borderRadius: 4, background: RED === color ? '#222' : RED, transform: 'rotate(-8deg)' }} />}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, size = 44, color = C.ink, weight = 800, center = true, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 12)) * 14}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)), fontSize: size, fontWeight: weight, color }}>
      {children}
    </div>
  );
};

const Mk: React.FC<{ x: number; y: number; start: number; end?: number; ok: boolean }> = ({ x, y, start, end, ok }) => (
  <Label x={x} y={y} start={start} end={end} center={false} size={56} weight={900} color={ok ? C.green : RED}>
    {ok ? '✓' : '✗'}
  </Label>
);

const QTEXT = (k: '2' | '3') => (
  <>
    How many of the integers <Tex tex="1, 2, 3, \ldots, 50" size={52} /> equal <Tex tex={T`\lfloor k\sqrt{${k}}\rfloor`} size={52} /> for some positive integer <Tex tex="k" size={52} />?
  </>
);
const QCard: React.FC<{ x?: number; y: number; w: number; k?: '2' | '3'; size?: number }> = ({ x = 60, y, w, k = '2', size = 52 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '24px 36px', fontSize: size, fontWeight: 700, lineHeight: 1.45, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, -10, 1) }}>
      {QTEXT(k)}
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number }> = ({ x, y }) => <Choices x={x} y={y} start={() => -20} items={['25', '34', '35', '36', '37']} />;

// ---------- the number-line figure (180 px per unit, 0 at x = 120) ----------
const X = (v: number) => 120 + 180 * v;
const HIT_BOX = [1, 2, 4, 5, 7, 8]; // floor(k * sqrt 2), k = 1..6
const ARC_H = 70;

type NLProps = { ly: number; ticksFrom?: number; boxFrom?: number; hops?: number[]; hitFrom?: number[]; skipFrom?: number; labels?: boolean; box1Edges?: number };
const NL: React.FC<NLProps> = ({ ly, ticksFrom = 0, boxFrom = INF, hops = [], hitFrom = [], skipFrom = INF, labels = true, box1Edges = INF }) => {
  const f = useCurrentFrame();
  const bo = ease(f, boxFrom, 12);
  return (
    <>
      <Stage>
        <g opacity={ease(f, ticksFrom, 10)}>
          <line x1={X(0) - 40} x2={X(9) + 40} y1={ly} y2={ly} stroke="#9aa3b8" strokeWidth={5} strokeLinecap="round" />
          {Array.from({ length: 10 }, (_, i) => (
            <line key={i} x1={X(i)} x2={X(i)} y1={ly - 12} y2={ly + 12} stroke="#9aa3b8" strokeWidth={4} />
          ))}
        </g>
        {Array.from({ length: 9 }, (_, n) => {
          const k = HIT_BOX.indexOf(n);
          const hit = k >= 0 && f >= (hitFrom[k] ?? INF);
          const skip = (n === 3 || n === 6) && f >= skipFrom;
          const fill = hit ? GRN : skip ? GREY : '#fff';
          return (
            <g key={n} opacity={bo * (n === 0 ? 0.4 : 1)}>
              <rect x={X(n) + 3} y={ly + 3} width={174} height={100} rx={10} fill={fill} stroke={hit ? GRN : '#b8bfd0'} strokeWidth={4} />
              <text x={X(n) + 90} y={ly + 76} textAnchor="middle" fontSize={56} fontWeight={900} fill={hit ? '#fff' : skip ? C.muted : C.ink}>{n}</text>
            </g>
          );
        })}
        {Array.from({ length: 10 }, (_, i) => (
          <text key={i} x={X(i)} y={ly + 150} textAnchor="middle" fontSize={40} fontWeight={700} fill={C.muted} opacity={ease(f, ticksFrom + 4, 10)}>{i}</text>
        ))}
        {hops.map((s, i) => {
          const a = X(i * R2), b = X((i + 1) * R2), p = ease(f, s, 16);
          if (p <= 0) return null;
          return (
            <g key={i}>
              <path d={`M ${a} ${ly} Q ${(a + b) / 2} ${ly - 2 * ARC_H} ${b} ${ly}`} fill="none" stroke={VIO} strokeWidth={8} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
              {p > 0.95 && <circle cx={b} cy={ly} r={9 * Math.min(1, pop(f, s + 14))} fill={VIO} />}
            </g>
          );
        })}
        {f >= box1Edges && (
          <g opacity={ease(f, box1Edges, 8)}>
            <rect x={X(1)} y={ly} width={180} height={106} rx={10} fill="none" stroke={VIO} strokeWidth={8} />
            <circle cx={X(1)} cy={ly} r={14} fill={C.ink} />
            <circle cx={X(2)} cy={ly} r={14} fill="#fff" stroke={C.ink} strokeWidth={6} />
          </g>
        )}
      </Stage>
      {labels && hops.map((s, i) => (
        <div key={i} style={{ position: 'absolute', left: X((i + 0.5) * R2) - 40, top: ly - ARC_H - 72, width: 80, textAlign: 'center', opacity: ease(f, s + 6, 10) }}>
          <Tex tex={T`\sqrt2`} size={48} color={VIO} />
        </div>
      ))}
    </>
  );
};

/** One enlarged half-open box [n, n+1) from x0 to x0 + w: solid dot at the left edge, open dot at the right edge. */
const BoxDetail: React.FC<{ x0: number; w: number; ly: number; n: number; start?: number; fill?: string; label?: boolean; inner?: React.ReactNode }> = ({ x0, w, ly, n, start = 0, fill = '#fff', label = true, inner }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12);
  return (
    <>
      <Stage>
        <g opacity={o}>
          <line x1={x0 - 90} x2={x0 + w + 90} y1={ly} y2={ly} stroke="#9aa3b8" strokeWidth={5} strokeLinecap="round" />
          <rect x={x0} y={ly} width={w} height={120} rx={12} fill={fill} stroke="#b8bfd0" strokeWidth={4} />
          <circle cx={x0} cy={ly} r={15} fill={C.ink} />
          <circle cx={x0 + w} cy={ly} r={15} fill="#fff" stroke={C.ink} strokeWidth={6} />
          <text x={x0} y={ly + 190} textAnchor="middle" fontSize={48} fontWeight={800} fill={C.ink}>{n}</text>
          <text x={x0 + w} y={ly + 190} textAnchor="middle" fontSize={48} fontWeight={800} fill={C.ink}>{n + 1}</text>
          {label && <text x={x0 + w / 2} y={ly + 84} textAnchor="middle" fontSize={64} fontWeight={900} fill={C.muted}>box {n}</text>}
        </g>
        {inner}
      </Stage>
    </>
  );
};

/** Edge zoom: boxes 48..52 at 300 px per unit (x0 = 210), landings are [value, label, frame, boxHitFrame]. */
const ZX = (v: number) => 210 + 300 * (v - 48);
const Zoom: React.FC<{ ly: number; from: number; to?: number; landings: [number, string, number][]; showNum?: boolean }> = ({ ly, from, to = INF, landings, showNum = true }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o }}>
      <Stage>
        <line x1={ZX(48) - 60} x2={ZX(53) + 40} y1={ly} y2={ly} stroke="#9aa3b8" strokeWidth={5} strokeLinecap="round" />
        {[48, 49, 50, 51, 52].map((n) => {
          const hit = landings.some(([v, , s]) => Math.floor(v) === n && f >= s + 8);
          return (
            <g key={n}>
              <rect x={ZX(n) + 3} y={ly + 3} width={294} height={96} rx={10} fill={hit ? GRN : '#fff'} stroke={hit ? GRN : '#b8bfd0'} strokeWidth={4} />
              <text x={ZX(n) + 150} y={ly + 74} textAnchor="middle" fontSize={56} fontWeight={900} fill={hit ? '#fff' : C.ink}>{n}</text>
            </g>
          );
        })}
        {[48, 49, 50, 51, 52, 53].map((n) => (
          <g key={n}>
            <line x1={ZX(n)} x2={ZX(n)} y1={ly - 12} y2={ly + 12} stroke="#9aa3b8" strokeWidth={4} />
            <text x={ZX(n)} y={ly + 150} textAnchor="middle" fontSize={40} fontWeight={700} fill={C.muted}>{n}</text>
          </g>
        ))}
        {landings.map(([v, , s], i) => f >= s && <circle key={i} cx={ZX(v)} cy={ly} r={13 * Math.min(1, pop(f, s))} fill={VIO} />)}
      </Stage>
      {landings.map(([v, lab, s], i) => (
        <div key={i} style={{ position: 'absolute', left: ZX(v) - 120, top: ly - 76, width: 240, textAlign: 'center', fontSize: 48, fontWeight: 900, color: VIO, opacity: ease(f, s, 8) }}>
          {lab}
          {showNum && <span style={{ display: 'none' }} />}
        </div>
      ))}
    </div>
  );
};

const Pause: React.FC<{ scene: Scene; k?: '2' | '3'; choices?: boolean }> = ({ scene, k = '2', choices = true }) => (
  <>
    <QCard w={1240} y={choices ? 150 : 230} k={k} size={48} />
    {choices && <ChoiceRow x={60} y={560} />}
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const hops = [0, 1, 2, 3, 4, 5].map((i) => 22 + i * 19);
  return (
    <>
      <Eq x={960} y={110} center start={2} tex={T`\lfloor k\sqrt{2}\rfloor`} size={150} />
      <NL ly={640} boxFrom={0} ticksFrom={0} hops={hops} hitFrom={hops.map((h) => h + 14)} skipFrom={150} />
      <Chip x={960} y={365} center start={at(scene, 0, 0.3)} color={RED} size={74} strike={at(scene, 0, 0.55)}>35?</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1800} y={130} size={56} />
    <ChoiceRow x={60} y={368} />
    <Eq x={960} y={470} center start={at(scene, 1, 0.3)} tex={T`\lfloor t\rfloor=\text{greatest integer}\le t`} size={60} />
    <div style={{ opacity: 0.55 }}>
      <NL ly={640} boxFrom={0} hops={[0, 1, 2, 3, 4, 5].map(() => -20)} hitFrom={[-20, -20, -20, -20, -20, -20]} skipFrom={-20} labels={false} />
    </div>
  </>
);

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const rows: [number, number, string[]][] = [
    [0, 110, [T`\sqrt1<\sqrt2<\sqrt4`, T`\to\ 1<\sqrt2<2`, T`\to\ \lfloor\sqrt2\rfloor=1`]],
    [1, 235, [T`2\sqrt2=\sqrt8`, T`\to\ \sqrt4<\sqrt8<\sqrt9`, T`\to\ \lfloor2\sqrt2\rfloor=2`]],
    [2, 360, [T`3\sqrt2=\sqrt{18}`, T`\to\ \sqrt{16}<\sqrt{18}<\sqrt{25}`, T`\to\ \lfloor3\sqrt2\rfloor=4`]],
  ];
  return (
    <div style={{ position: 'absolute', inset: 0, transform: 'translateY(40px)' }}>
      {rows.map(([i, y, p]) => (
        <EqSplit key={i} x={90} y={y} size={50} parts={[[p[0], at(scene, i, 0.05)], [p[1], at(scene, i, 0.3)], [p[2], at(scene, i, 0.65)]]} />
      ))}
      <Eq x={960} y={510} center start={at(scene, 2, 0.8)} tex={T`1,\ 2,\ \underline{\ \ \ },\ 4`} size={80} />
      <Chip x={1330} y={520} start={at(scene, 2, 0.85)} color={C.muted} soft size={48}>3 skipped</Chip>
      <Chip x={960} y={680} center start={at(scene, 3, 0.4)} color={GRN} size={56}>How many of 1 to 50 get hit?</Chip>
    </div>
  );
};

// ---------- solution 1 ----------
const Walk: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2);
  const hops = [0, 1, 2, 3, 4, 5].map((i) => 18 + i * 20);
  const hitAt = [0, 1, 2, 3, 4, 5].map((i) => L2 + 10 + i * 9);
  return (
    <>
      <NL ly={440} hops={hops} boxFrom={L1 + 6} box1Edges={at(scene, 1, 0.4)} hitFrom={hitAt} skipFrom={L2 + 70} />
      <Label x={1780} y={400} start={L2 + 60} size={72} weight={900} color={C.muted}>…</Label>
      <Eq x={X(1) + 90} y={680} center start={at(scene, 1, 0.5)} tex={T`1\le \text{position}<2`} size={56} />
    </>
  );
};

const Distinct: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), f = useCurrentFrame();
  const x0 = 400, w = 700, ly = 330;
  const dA = x0 + 0.2 * w, dB = x0 + 0.72 * w;
  return (
    <>
      <Win to={L2}>
        <BoxDetail x0={x0} w={w} ly={ly} n={7} label={false} />
        <Stage>
          <circle cx={dA} cy={ly + 60} r={16} fill={VIO} opacity={ease(f, at(scene, 0, 0.35), 8)} />
          <circle cx={dB} cy={ly + 60} r={16} fill={VIO} opacity={ease(f, at(scene, 0, 0.45), 8)} />
          <path d={`M ${dA} ${ly + 150} V ${ly + 175} H ${dB} V ${ly + 150}`} fill="none" stroke={C.ink} strokeWidth={5} opacity={ease(f, at(scene, 0, 0.6), 10)} />
          {f >= L1 && (
            <path d={`M ${dA} ${ly} Q ${dA + 0.707 * 700} ${ly - 260} ${dA + R2 * 700} ${ly}`} fill="none" stroke={VIO} strokeWidth={9} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ease(f, L1 + 6, 20)} />
          )}
        </Stage>
        <Label x={(dA + dB) / 2} y={ly + 205} start={at(scene, 0, 0.65)} size={52} weight={800}>less than 1 apart</Label>
        <Label x={dA + 0.707 * 700} y={ly - 225} start={L1 + 22} size={52} weight={800} color={VIO}><Tex tex={T`\sqrt2`} size={56} color={VIO} /></Label>
        <Label x={x0 + w + 130} y={ly + 20} start={L1 + 30} size={44} weight={800} color={RED} center={false}>sticks out</Label>
        <Eq x={960} y={650} center start={at(scene, 1, 0.55)} tex={T`\sqrt2>1,\ \text{because } 2>1`} size={60} />
      </Win>
      <Win from={L2}>
        {[0, 1, 2, 3, 4].map((i) => {
          const x = 700 + i * 200, s = at(scene, 2, 0.1 + i * 0.07);
          return (
            <div key={i} style={{ position: 'absolute', inset: 0, opacity: ease(f, s, 10) }}>
              <Stage>
                <circle cx={x} cy={210} r={22} fill={VIO} />
                <line x1={x} x2={x} y1={250} y2={350} stroke={C.ink} strokeWidth={5} />
                <path d={`M ${x - 14} ${335} L ${x} ${355} L ${x + 14} ${335}`} fill="none" stroke={C.ink} strokeWidth={5} />
                <path d={`M ${x - 14} ${265} L ${x} ${245} L ${x + 14} ${265}`} fill="none" stroke={C.ink} strokeWidth={5} />
                <rect x={x - 55} y={370} width={110} height={110} rx={12} fill={GRN} />
              </Stage>
            </div>
          );
        })}
        <Label x={90} y={180} start={at(scene, 2, 0.1)} center={false} size={52} color={VIO}>landings</Label>
        <Label x={90} y={405} start={at(scene, 2, 0.1)} center={false} size={52} color={GRN}>boxes</Label>
        <Label x={1760} y={375} start={at(scene, 2, 0.5)} center={false} size={64} weight={900} color={C.muted}>…</Label>
        <Chip x={960} y={600} center start={at(scene, 2, 0.45)} color={GRN} size={58}>count boxes = count steps</Chip>
      </Win>
    </>
  );
};

const Bound: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), f = useCurrentFrame();
  const x0 = 400, w = 700, ly = 330;
  return (
    <>
      <Win to={L1}>
        <BoxDetail x0={x0} w={w} ly={ly} n={1} />
        <Stage>
          <circle cx={x0 + (R2 - 1) * w} cy={ly} r={16} fill={VIO} opacity={ease(f, at(scene, 0, 0.5), 8)} />
        </Stage>
        <Label x={x0 + (R2 - 1) * w} y={ly - 100} start={at(scene, 0, 0.5)} size={52} color={VIO}><Tex tex={T`\sqrt2\approx1.41`} size={52} color={VIO} /></Label>
      </Win>
      <Win from={L1}>
        <BoxDetail x0={x0} w={w} ly={ly} n={50} start={L1} />
      </Win>
      <Label x={x0 + w / 2} y={ly + 260} start={at(scene, 1, 0.55)} end={L2} size={52}>floor is 50 everywhere in here</Label>
      <Eq x={760} y={650} center start={at(scene, 2, 0.55)} tex={T`k\sqrt2<50`} size={60} color={C.muted} />
      {f >= at(scene, 2, 0.7) && <div style={{ position: 'absolute', left: 580, top: 690, width: 360, height: 8, background: RED, transform: 'rotate(-6deg)', borderRadius: 4, opacity: ease(f, at(scene, 2, 0.7), 8) }} />}
      <div style={{ position: 'absolute', left: 1100, top: 625, padding: '6px 28px', border: `6px solid ${GRN}`, borderRadius: 18, opacity: ease(f, at(scene, 2, 0.35), 10), transform: `scale(${pop(f, at(scene, 2, 0.35))})` }}>
        <Tex tex={T`k\sqrt2<51`} size={68} />
      </div>
    </>
  );
};

const Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const ys = [225, 315, 405, 495, 585, 675];
  const L = (i: number, t = 0.05) => at(scene, i, t);
  const end5 = at(scene, 5, 1);
  return (
    <div style={{ position: 'absolute', inset: 0, transform: 'translateY(40px)' }}>
      <div style={{ position: 'absolute', left: 120, top: 110, padding: '0 24px', border: `6px solid ${GRN}`, borderRadius: 18 }}>
        <Tex tex={T`k\sqrt2<51`} size={56} />
      </div>
      <EqSplit x={120} y={ys[0]} size={56} parts={[[T`(k\sqrt2)^2=k^2\cdot2=2k^2`, L(0, 0.2)], [T`<\ 51^2`, L(1, 0.05)]]} />
      <EqSplit x={120} y={ys[1]} size={56} parts={[[T`51^2=2601`, L(1, 0.15)], [T`\Rightarrow\ 2k^2<2601`, L(1, 0.6)]]} />
      <EqSplit x={120} y={ys[2]} size={56} parts={[[T`k^2<1300.5`, L(2, 0.5)], [T`(2601\div2)`, L(2, 0.5)]]} />
      <EqSplit x={120} y={ys[3]} size={56} parts={[[T`36^2=1296`, L(3, 0.2)], [T`<1300.5`, L(3, 0.6)]]} />
      <Mk x={900} y={ys[3] - 6} start={L(3, 0.7)} ok />
      <EqSplit x={120} y={ys[4]} size={56} parts={[[T`37^2=1369`, L(4, 0.2)], [T`>1300.5`, L(4, 0.6)]]} />
      <Mk x={900} y={ys[4] - 6} start={L(4, 0.7)} ok={false} />
      <EqSplit x={120} y={ys[5]} size={56} parts={[[T`k=1,2,\ldots,36`, L(5, 0.15)], [<span key="p" style={{ color: GRN, fontWeight: 900, fontSize: 52 }}>36 different numbers</span>, L(5, 0.55)]]} />
      <Answer x={1650} y={430} value="36" start={end5} chime={CHIME} />
      <Chip x={1650} y={580} center start={end5 + 4} color={C.green} size={52}>Choice D</Chip>
      <div style={{ display: 'none' }}>{f}</div>
    </div>
  );
};

// ---------- solution 2 ----------
const Block: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const ly = 470, a0 = 200, S = 180;
  const hops = [0, 1, 2, 3, 4].map((i) => at(scene, 0, 0.1 + i * 0.12));
  const L2 = at(scene, 2);
  const barW = 7 * S, sliver = (5 * R2 - 7) * S;
  return (
    <div style={{ position: 'absolute', inset: 0, transform: 'translateY(40px)' }}>
      <Eq x={a0} y={110} start={at(scene, 1, 0.3)} tex={T`5\sqrt2=\sqrt{25\cdot2}=\sqrt{50}`} size={60} />
      <Eq x={a0} y={205} start={at(scene, 2, 0.1)} tex={T`\sqrt{49}=7`} size={60} />
      <Stage>
        <line x1={a0 - 30} x2={a0 + 5 * R2 * S + 40} y1={ly} y2={ly} stroke="#9aa3b8" strokeWidth={5} strokeLinecap="round" />
        {hops.map((s, i) => {
          const a = a0 + i * R2 * S, b = a0 + (i + 1) * R2 * S, p = ease(f, s, 16);
          return p > 0 && (
            <g key={i}>
              <path d={`M ${a} ${ly} Q ${(a + b) / 2} ${ly - 2 * ARC_H} ${b} ${ly}`} fill="none" stroke={VIO} strokeWidth={8} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
              {p > 0.95 && <circle cx={b} cy={ly} r={9} fill={VIO} />}
            </g>
          );
        })}
        {f >= at(scene, 0, 0.75) && (
          <path d={`M ${a0} ${ly + 40} V ${ly + 60} H ${a0 + 5 * R2 * S} V ${ly + 40}`} fill="none" stroke={C.ink} strokeWidth={5} opacity={ease(f, at(scene, 0, 0.75), 10)} />
        )}
        <g opacity={ease(f, L2 + 20, 12)}>
          <rect x={a0} y={640} width={barW} height={64} rx={8} fill={VIO + '33'} stroke={VIO} strokeWidth={5} />
          <rect x={a0 + barW} y={640} width={Math.max(sliver, 4)} height={64} fill={AMB} />
          <line x1={a0 + barW} x2={a0 + barW} y1={ly + 20} y2={640} stroke="#9aa3b8" strokeWidth={3} strokeDasharray="8 8" />
          <text x={a0 + barW / 2} y={688} textAnchor="middle" fontSize={50} fontWeight={900} fill={VIO}>7</text>
        </g>
        <g opacity={ease(f, L2 + 60, 12)}>
          <line x1={a0 + barW + sliver / 2} y1={640} x2={1640} y2={600} stroke={AMB} strokeWidth={3} />
          <circle cx={1700} cy={640} r={110} fill="#fff" stroke={AMB} strokeWidth={6} />
          <rect x={1660} y={600} width={80} height={80} fill={AMB} />
        </g>
      </Stage>
      <Label x={a0 + 5 * R2 * S / 2} y={ly + 70} start={at(scene, 0, 0.75)} size={50}>1 block = 5 steps</Label>
      <Label x={1700} y={450} start={L2 + 60} size={48} color={AMB} weight={900}>extra</Label>
    </div>
  );
};

const Extra: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sx = 160, sy = 200, s = 360, t = 26; // 7x7 square, strips drawn fatter than they are
  const strips = ease(f, at(scene, 1, 0.45), 10);
  const crumb = ease(f, at(scene, 1, 0.65), 10);
  const sq = ease(f, at(scene, 1, 0.2), 10);
  return (
    <>
      <Stage>
        <g opacity={ease(f, at(scene, 0, 0.5), 12)}>
          <rect x={sx} y={sy} width={s} height={s} fill={VIO + '22'} stroke={VIO} strokeWidth={5} opacity={sq || 0.4} />
        </g>
        <g opacity={strips}>
          <rect x={sx + s} y={sy} width={t} height={s} fill={AMB} />
          <rect x={sx} y={sy + s} width={s} height={t} fill={AMB} />
        </g>
        <rect x={sx + s} y={sy + s} width={t} height={t} fill={RED} opacity={crumb} />
      </Stage>
      <Label x={sx + s / 2} y={sy + 130} start={at(scene, 1, 0.2)} size={64} color={VIO} weight={900}><Tex tex={T`7\times7=49`} size={52} color={VIO} /></Label>
      <Label x={sx + s + t + 16} y={sy + 125} start={at(scene, 1, 0.45)} size={52} color={AMB} center={false}><Tex tex={T`7\times\dfrac1{14}=\dfrac12`} size={48} color={AMB} /></Label>
      <Label x={sx + s / 2} y={sy + s + 40} start={at(scene, 1, 0.45)} size={52} color={AMB}><Tex tex={T`7\times\dfrac1{14}=\dfrac12`} size={48} color={AMB} /></Label>
      <Label x={sx + s + 10} y={sy + s + 40} start={at(scene, 1, 0.65)} size={44} color={RED} center={false}>crumb</Label>
      <Label x={sx + s / 2} y={sy + s + 174} start={at(scene, 1, 0.2)} size={40} color={C.muted} weight={700}>not to scale</Label>
      <Eq x={920} y={105} start={at(scene, 0, 0.5)} tex={T`\left(7+\dfrac1{14}\right)^2`} size={48} />
      <Eq x={920} y={250} start={at(scene, 1, 0.1)} tex={T`=7^2+2\cdot7\cdot\dfrac1{14}+\left(\dfrac1{14}\right)^2`} size={48} />
      <EqSplit x={920} y={408} size={50} parts={[[T`=49`, at(scene, 1, 0.3)], [T`+\,1`, at(scene, 1, 0.5)], [T`+\,\dfrac1{196}`, at(scene, 1, 0.68)], [T`>50`, at(scene, 1, 0.85)]]} />
      <Eq x={920} y={538} start={at(scene, 1, 0.5)} end={at(scene, 2)} tex={T`\dfrac12+\dfrac12=1`} size={52} color={AMB} />
      <Eq x={920} y={545} start={at(scene, 2, 0.1)} tex={T`(7+\text{extra})^2=50`} size={56} />
      <Eq x={920} y={655} start={at(scene, 2, 0.3)} tex={T`\text{extra}<\dfrac1{14}`} size={60} color={GRN} />
    </>
  );
};

const Edge: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const L1 = L(1), L4 = L(4), L5 = L(5);
  const bars = 7, bw = 190, sl = 14, bx = 200, by = 150;
  return (
    <div style={{ position: 'absolute', inset: 0, transform: 'translateY(30px)' }}>
      <Win to={L1}>
        <Stage>
          {Array.from({ length: bars }, (_, i) => {
            const s = L(0, 0.1 + i * 0.07), x = bx + i * (bw + sl + 6);
            return (
              <g key={i} opacity={ease(f, s, 10)}>
                <rect x={x} y={by} width={bw} height={64} rx={8} fill={VIO + '33'} stroke={VIO} strokeWidth={5} />
                <rect x={x + bw} y={by} width={sl} height={64} fill={AMB} />
                <text x={x + bw / 2} y={by + 48} textAnchor="middle" fontSize={50} fontWeight={900} fill={VIO}>7</text>
              </g>
            );
          })}
        </Stage>
        <Eq x={bx} y={260} start={L(0, 0.6)} tex={T`7\times7=49`} size={60} />
        <Eq x={bx + 520} y={260} start={L(0, 0.75)} tex={T`+\ 7\text{ extras}`} size={60} color={AMB} />
        <Eq x={bx} y={380} start={L(0, 0.88)} tex={T`7\times5=35\text{ steps}`} size={60} color={VIO} />
      </Win>
      <Win from={L1} to={L4}>
        <Eq x={120} y={105} start={L(1, 0.05)} end={L(2)} tex={T`7\times\text{extra}<\dfrac7{14}=\dfrac12`} size={52} />
        <Eq x={120} y={257} start={L(1, 0.5)} tex={T`49<35\sqrt2<49\dfrac12`} size={52} />
        <Eq x={120} y={105} start={L(2, 0.1)} tex={T`1<\sqrt2<1\dfrac12`} size={52} />
        <Eq x={900} y={105} start={L(2, 0.55)} end={L(3)} tex={T`\left(1\dfrac12\right)^2=2\dfrac14>2`} size={48} color={C.muted} />
        <Eq x={900} y={130} start={L(3, 0.2)} tex={T`49+1=50`} size={52} />
        <Eq x={900} y={257} start={L(3, 0.35)} tex={T`49\dfrac12+1\dfrac12=51`} size={52} />
        <Eq x={120} y={416} start={L(3, 0.55)} tex={T`50<36\sqrt2<51`} size={60} color={GRN} />
      </Win>
      <Zoom ly={625} from={L(1, 0.5)} to={L4} landings={[[49.497, 'step 35', L(1, 0.55)], ...(L(3, 0.5) < INF ? ([[50.912, 'step 36', L(3, 0.55)]] as [number, string, number][]) : [])]} />
      <Win from={L4} to={L5}>
        <Eq x={960} y={230} center start={L4 + 4} tex={T`36\text{ steps}\ \leftrightarrow\ 36\text{ boxes}`} size={72} />
        <Chip x={960} y={400} center start={L(4, 0.55)} color={C.green} size={60}>Choice D</Chip>
      </Win>
      <Win from={L5}>
        <div style={{ position: 'absolute', left: 960, top: 170, transform: `translateX(-50%) scale(${pop(f, L5 + 2)})`, background: '#fff', borderRadius: 32, padding: '34px 60px', boxShadow: '0 8px 30px rgba(30,40,80,0.12)', border: `6px solid ${VIO}`, textAlign: 'center' }}>
          <div style={{ fontSize: 48, fontWeight: 800, color: VIO }}>When to pick this one</div>
          <div style={{ fontSize: 64, fontWeight: 900, marginTop: 14 }}>check the edge,</div>
          <div style={{ fontSize: 64, fontWeight: 900 }}>small numbers only</div>
        </div>
      </Win>
    </div>
  );
};

// ---------- traps ----------
const Trap: React.FC<{ x?: number; y?: number; start: number; end?: number; tag: string }> = ({ x = 120, y = 100, start, end, tag }) => (
  <Chip x={x} y={y} start={start} end={end} color={RED} size={56}>{tag}</Chip>
);
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const x2 = 1100;
  return (
    <div style={{ position: 'absolute', inset: 0, transform: 'translateY(40px)' }}>
      {/* C */}
      <Win to={L(2)}>
        <Trap start={4} tag="Choice C: 35" />
        <Eq x={120} y={210} start={L(0, 0.2)} tex={T`k\sqrt2<50\ \Rightarrow\ 2k^2<2500\ \Rightarrow\ k^2<1250`} size={52} />
        <EqSplit x={120} y={330} size={56} parts={[[T`35^2=1225`, L(0, 0.6)]]} />
        <Mk x={620} y={324} start={L(0, 0.72)} ok />
        <EqSplit x={800} y={330} size={56} parts={[[T`36^2=1296`, L(0, 0.78)]]} />
        <Mk x={1310} y={324} start={L(0, 0.9)} ok={false} />
        <Win from={L(1)}>
          <div style={{ position: 'absolute', inset: 0, background: C.bg }} />
        </Win>
        <Trap start={L(1)} tag="Choice C: 35" />
        <Zoom ly={470} from={L(1, 0.15)} landings={[[50.912, 'step 36', L(1, 0.2)]]} />
        <Eq x={120} y={210} start={L(1, 0.3)} tex={T`36\sqrt2\approx50.91`} size={48} color={C.muted} center={false} />
        <Eq x={120} y={310} start={L(1, 0.55)} tex={T`\lfloor36\sqrt2\rfloor=50\ \text{counts}`} size={60} color={GRN} />
      </Win>
      {/* E */}
      <Win from={L(2)} to={L(3)}>
        <Trap start={L(2)} tag="Choice E: 37" />
        <EqSplit x={120} y={210} parts={[[
          <span key="k" style={{ display: 'flex', alignItems: 'baseline' }}>
            <Tex tex={T`k=\;\;`} size={60} />
            <span style={{ position: 'relative' }}>
              <Tex tex="0" size={60} color={f >= L(2, 0.8) ? RED : C.ink} />
              <span style={{ position: 'absolute', left: -10, right: -10, top: '50%', height: 8, borderRadius: 4, background: RED, transform: 'rotate(-35deg)', opacity: ease(f, L(2, 0.8), 8) }} />
            </span>
            <Tex tex={T`,1,2,\ldots,36`} size={60} />
          </span>, L(2, 0.2)]]} />
        <Label x={1000} y={218} center={false} start={L(2, 0.35)} size={52} color={RED}>37 values</Label>
        <EqSplit x={120} y={340} size={60} parts={[[T`\lfloor0\cdot\sqrt2\rfloor=0`, L(2, 0.5)]]} />
        <Label x={120} y={470} center={false} start={L(2, 0.65)} size={56}>0 is not in 1 to 50</Label>
      </Win>
      {/* B */}
      <Win from={L(3)} to={L(5)}>
        <Trap start={L(3)} tag="Choice B: 34" />
        <Zoom ly={470} from={L(3, 0.1)} landings={[[48.083, 'step 34', L(3, 0.25)], ...(f >= L(4, 0.2) ? ([[49.497, 'step 35', L(4, 0.25)], [50.912, 'step 36', L(4, 0.45)]] as [number, string, number][]) : [])]} />
        <Eq x={120} y={240} start={L(3, 0.4)} tex={T`34\sqrt2\approx48.08`} size={48} color={C.muted} />
        <Eq x={1100} y={230} start={L(4, 0.6)} tex={T`34+2=36`} size={72} color={GRN} />
      </Win>
      {/* A */}
      <Win from={L(5)}>
        <Trap start={L(5)} tag="Choice A: 25" />
        <Eq x={120} y={210} start={L(5, 0.2)} tex={T`2,\ 4,\ 6,\ \ldots,\ 50`} size={64} />
        <Eq x={120} y={330} start={L(5, 0.6)} tex={T`50\div2=25`} size={64} />
        <Win from={L(6)}>
          <div style={{ position: 'absolute', inset: 0, background: C.bg }} />
          <Trap start={L(6)} tag="Choice A: 25" />
          <Stage>
            <path d={`M ${x2 - 900} 470 Q ${x2 - 900 + 180} ${470 - 190} ${x2 - 900 + 360} 470`} fill="none" stroke={RED} strokeWidth={9} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ease(f, L(6, 0.1), 18)} />
            <path d={`M ${x2 - 900} 640 Q ${x2 - 900 + 127} ${640 - 2 * ARC_H} ${x2 - 900 + R2 * 180} 640`} fill="none" stroke={VIO} strokeWidth={9} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ease(f, L(6, 0.35), 18)} />
            <line x1={x2 - 930} x2={x2 - 480} y1={470} y2={470} stroke="#9aa3b8" strokeWidth={4} />
            <line x1={x2 - 930} x2={x2 - 480} y1={640} y2={640} stroke="#9aa3b8" strokeWidth={4} />
          </Stage>
          <Label x={x2 - 720} y={285} start={L(6, 0.2)} size={56} color={RED} weight={900}>2</Label>
          <Label x={x2 - 773} y={478} start={L(6, 0.3)} size={56} color={VIO}><Tex tex={T`\sqrt2`} size={56} color={VIO} /></Label>
          <Label x={x2 - 560} y={540} start={L(6, 0.6)} size={52} color={C.ink} center={false}>shorter, so more boxes</Label>
        </Win>
      </Win>
    </div>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1);
  return (
    <>
      <Win to={L1}>
        <Eq x={960} y={250} center start={at(scene, 0, 0.1)} tex={T`\lfloor k\sqrt{2}\rfloor\ \to\ \lfloor k\sqrt{\color{#7b61ff}3}\rfloor`} size={110} />
        <Chip x={960} y={500} center start={at(scene, 0, 0.55)} color={VIO} size={56}>2 changes to 3</Chip>
      </Win>
      <Win from={L1}>
        <QCard x={160} y={270} w={1600} k="3" size={56} />
      </Win>
    </>
  );
};

const VariantSolve: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0.05) => at(scene, i, t);
  const end5 = L(5, 1);
  const ys = [105, 215, 325, 435, 545];
  return (
    <div style={{ position: 'absolute', inset: 0, transform: 'translateY(40px)' }}>
      <EqSplit x={120} y={ys[0]} size={56} parts={[[T`\sqrt3>1`, L(0, 0.1)], [<span key="a" style={{ fontSize: 46, fontWeight: 800, color: GRN }}>every landing has its own box</span>, L(0, 0.55)]]} />
      <Eq x={120} y={ys[1]} start={L(1, 0.3)} tex={T`k\sqrt3<51`} size={60} />
      <Label x={560} y={ys[1] + 6} start={L(1, 0.3)} size={44} center={false} color={C.muted}>box 50 ends before 51</Label>
      <Eq x={120} y={ys[2]} start={L(2, 0.45)} tex={T`3k^2<2601`} size={60} />
      <EqSplit x={120} y={ys[3]} size={60} parts={[[T`k^2<867`, L(3, 0.5)], [T`(2601\div3)`, L(3, 0.5)]]} />
      <EqSplit x={120} y={ys[4]} size={56} parts={[[T`29^2=841`, L(4, 0.1)], [<span key="ok" style={{ color: C.green, fontSize: 56, fontWeight: 900 }}>✓</span>, L(4, 0.35)], [T`30^2=900`, L(4, 0.55)], [<span key="no" style={{ color: RED, fontSize: 56, fontWeight: 900 }}>✗</span>, L(4, 0.85)]]} />
      <Answer x={1600} y={380} value="29" start={end5} chime={CHIME} />
    </div>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2);
  const hops = [0, 1, 2, 3, 4, 5].map(() => -30);
  return (
    <>
      <Win to={L1}>
        <NL ly={520} boxFrom={-10} hops={hops} hitFrom={hops} skipFrom={-10} />
        <Chip x={960} y={250} center start={at(scene, 0, 0.35)} color={VIO} size={60}>step &gt; 1 → no box hit twice</Chip>
      </Win>
      <Win from={L1} to={L2 + 30}>
        <BoxDetail x0={600} w={700} ly={300} n={50} start={L1} />
        <Chip x={960} y={600} center start={at(scene, 1, 0.5)} color={GRN} size={64}>cutoff 51</Chip>
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="Now go try the variant again without me!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: ({ scene }) => <Pause scene={scene} />,
  'sol1-walk': Walk,
  'sol1-distinct': Distinct,
  'sol1-bound': Bound,
  'sol1-solve': Solve,
  'sol2-block': Block,
  'sol2-extra': Extra,
  'sol2-edge': Edge,
  traps: Traps,
  variant: Variant,
  try2: ({ scene }) => <Pause scene={scene} k="3" choices={false} />,
  'variant-solve': VariantSolve,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): boxes 1 to 5 with the first four root-two landings. No answer, no 36, no landing near 50.
export const Thumb: React.FC = () => {
  const U = 108, x0 = 20, ly = 190, H = 110;
  const px = (v: number) => x0 + U * v;
  const hit = [1, 2, 4, 5];
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Who Gets', <span key="g" style={{ color: RED }}>Skipped?</span>]}>
      <div style={{ position: 'relative', width: 680, height: 600, fontFamily: 'inherit' }}>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 10, textAlign: 'center' }}>
          <Tex tex={T`\lfloor k\sqrt2\rfloor`} size={118} />
        </div>
        <svg width={680} height={600} style={{ position: 'absolute', left: 0, top: 0 }}>
          <line x1={x0 - 10} x2={px(6) + 10} y1={ly + 150} y2={ly + 150} stroke="#9aa3b8" strokeWidth={7} strokeLinecap="round" />
          {[1, 2, 3, 4, 5].map((n) => (
            <g key={n}>
              <rect x={px(n) + 3} y={ly + 150} width={U - 6} height={H} rx={12} fill={hit.includes(n) ? GRN : GREY} stroke={hit.includes(n) ? GRN : '#b8bfd0'} strokeWidth={4} />
              <text x={px(n) + U / 2} y={ly + 150 + 80} textAnchor="middle" fontSize={72} fontWeight={900} fill={hit.includes(n) ? '#fff' : C.muted}>{n}</text>
            </g>
          ))}
          {[1, 2, 3, 4].map((k) => {
            const a = px((k - 1) * R2), b = px(k * R2);
            return <path key={k} d={`M ${a} ${ly + 150} Q ${(a + b) / 2} ${ly + 150 - 150} ${b} ${ly + 150}`} fill="none" stroke={VIO} strokeWidth={13} strokeLinecap="round" />;
          })}
          {[1, 2, 3, 4].map((k) => <circle key={k} cx={px(k * R2)} cy={ly + 150} r={11} fill={VIO} />)}
        </svg>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
