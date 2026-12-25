import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-clock-tips-from-noon';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary; // minute hand + its trail
const VIO = C.violet; // hour hand + its trail
const OK = C.green;
const RED = C.red;
const AMB = C.amber;
const RX = 860; // right column
const LM = 198; // minute hand 9 cm (22 px per cm)
const LH = 132; // hour hand 6 cm
const LM2 = 195; // variant: 10 cm (19.5 px per cm, so the tip stays inside the numerals)
const LH2 = 156; // variant: 8 cm

// ---------- the clock (clock coordinates: centre 0,0, face radius 300, angles clockwise from the 12) ----------
const pt = (r: number, deg: number) => ({ x: r * Math.sin((deg * Math.PI) / 180), y: -r * Math.cos((deg * Math.PI) / 180) });
const P = (cx: number, cy: number, s: number, r: number, deg: number) => ({ x: cx + s * r * Math.sin((deg * Math.PI) / 180), y: cy - s * r * Math.cos((deg * Math.PI) / 180) });
const arcPath = (a1: number, a2: number, r: number) => {
  const p1 = pt(r, a1);
  const p2 = pt(r, a2);
  return `M${p1.x} ${p1.y} A${r} ${r} 0 ${a2 - a1 > 180 ? 1 : 0} 1 ${p2.x} ${p2.y}`;
};

/** A tip's trail along its own circle: `turns` = how far round (full laps are a whole circle). */
const Trail: React.FC<{ r: number; turns: number; color: string; w?: number; op?: number }> = ({ r, turns, color, w = 12, op = 1 }) => {
  const full = Math.floor(turns + 1e-6);
  const frac = turns - full;
  return (
    <g opacity={op}>
      {full >= 1 && <circle r={r} fill="none" stroke={color} strokeWidth={w} />}
      {frac > 0.002 && <path d={arcPath(0, Math.min(359.9, frac * 360), r)} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" />}
    </g>
  );
};

type CG = { t?: number; lm?: number; lh?: number; mini?: boolean; trailM?: number; trailH?: number; dimHour?: boolean; hl?: 'min' | 'hour' | null; hlOp?: number; nums?: boolean };
/** Face + trails + hands. t = hours after noon: the minute hand makes t turns, the hour hand t/12 of a turn. */
const ClockG: React.FC<CG> = ({ t = 0, lm = LM, lh = LH, mini = false, trailM = 0, trailH = 0, dimHour = false, hl = null, hlOp = 0, nums = true }) => {
  const mp = pt(lm, 360 * t);
  const hp = pt(lh, 30 * t);
  const k = mini ? 1.7 : 1;
  return (
    <>
      <circle r={300} fill="#fff" stroke="#b9bfce" strokeWidth={8} />
      {Array.from({ length: 12 }, (_, i) => {
        const a = pt(298, i * 30), b = pt(mini ? 250 : 272, i * 30);
        return <line key={i} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="#8d9ab3" strokeWidth={mini ? 14 : 7} strokeLinecap="round" />;
      })}
      {!mini && nums && Array.from({ length: 12 }, (_, i) => {
        const n = i + 1;
        const p = pt(240, n * 30);
        return <text key={n} x={p.x} y={p.y} fontSize={52} fontWeight={900} textAnchor="middle" dominantBaseline="central" fill="#98a2b8">{n}</text>;
      })}
      {hl === 'min' && trailM > 0 && <Trail r={lm} turns={trailM} color={GRN} w={34 * k} op={0.28 * hlOp} />}
      {hl === 'hour' && trailH > 0 && <Trail r={lh} turns={trailH} color={VIO} w={34 * k} op={0.28 * hlOp} />}
      {trailM > 0 && <Trail r={lm} turns={trailM} color={GRN} w={13 * k} />}
      {trailH > 0 && <Trail r={lh} turns={trailH} color={VIO} w={13 * k} />}
      <g opacity={dimHour ? 0.2 : 1}>
        <line x1={0} y1={0} x2={hp.x} y2={hp.y} stroke={VIO} strokeWidth={20 * k} strokeLinecap="round" />
        <circle cx={hp.x} cy={hp.y} r={15 * k} fill={VIO} stroke="#fff" strokeWidth={5} />
      </g>
      <line x1={0} y1={0} x2={mp.x} y2={mp.y} stroke={GRN} strokeWidth={11 * k} strokeLinecap="round" />
      <circle cx={mp.x} cy={mp.y} r={15 * k} fill={GRN} stroke="#fff" strokeWidth={5} />
      <circle r={18 * (mini ? 1.4 : 1)} fill={C.ink} />
    </>
  );
};

const Clock: React.FC<CG & { cx: number; cy: number; s: number; opacity?: number; children?: React.ReactNode }> = ({ cx, cy, s, opacity = 1, children, ...rest }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0, opacity }} width={1920} height={1080} viewBox="0 0 1920 1080">
    <g transform={`translate(${cx} ${cy}) scale(${s})`}>
      <ClockG {...rest} />
      {children}
    </g>
  </svg>
);

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};
const W = (t: string, color?: string, size = 52) => <span style={{ fontSize: size, fontWeight: 800, color }}>{t}</span>;

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 50, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, textAlign: center && w ? 'center' : 'left', fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Box: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string; fill?: string }> = ({ x, y, w, h, start, end = INF, color = RED, fill = '#fff' }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: fill, border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 6;

// ---------- choices ----------
const CHS = [T`\dfrac{5\pi}{4}`, T`\dfrac{5\pi}{2}`, T`\dfrac{15\pi}{4}`, T`5\pi`, T`30\pi`];
const ChoiceRow: React.FC<{ x: number; y: number; greenAt?: number; start?: number }> = ({ x, y, greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, ...fadeUp(f, start, 10) }}>
      {CHS.map((c, i) => {
        const green = i === 1 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 14, background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : 'transparent'}`, borderRadius: 18, padding: '6px 24px', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${Math.min(1.12, gp)})` }}>
            <span style={{ fontSize: 44, fontWeight: 900, color: green ? '#fff' : VIO }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={46} color={green ? '#fff' : C.ink} />
            {green && <span style={{ fontSize: 50, fontWeight: 900 }}>✓</span>}
          </div>
        );
      })}
    </div>
  );
};

const QTEXT = 'At noon both hands of a clock point straight up. The minute hand is 9 cm long and the hour hand is 6 cm long. When the tip of the minute hand has moved 45π cm, how far has the tip of the hour hand moved?';
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number }> = ({ x = RX, y = 110, w, sz }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.35, ...fadeUp(f, 0, 10) }}>{QTEXT}</div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const n = scene.lines[0].frames;
  const t = (4 / 3) * ease(f, 8, n - 12); // to 1:20, so the hour tip's short trail shows
  return <Clock cx={960} cy={450} s={1} t={t} trailM={t} trailH={t / 12} opacity={ease(f, 0, 6)} />;
};

// ---------- question ----------
const QCX = 420, QCY = 400, QS = 0.7;
const Question: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const a = P(QCX, QCY, QS, 0, 0);
  void a;
  return (
    <>
      <Clock cx={QCX} cy={QCY} s={QS} />
      <QCard w={1020} sz={44} />
      <Chip x={QCX - 300} y={QCY - 170} center start={L3 + 20} color={GRN} soft size={48}>9 cm</Chip>
      <Chip x={QCX + 300} y={QCY - 110} center start={L3 + 50} color={VIO} soft size={48}>6 cm</Chip>
      <Chip x={RX} y={520} start={L4 + 10} color={GRN} soft size={46}>minute tip: 45π cm</Chip>
      <Chip x={RX + 480} y={520} start={L4 + 70} color={VIO} soft size={46}>hour tip: ? cm</Chip>
      <ChoiceRow x={140} y={685} start={L5} />
    </>
  );
};

// ---------- asked ----------
const ACX = 340, ACY = 400, AS = 0.66;
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 0), L2 = at(scene, 1);
  const hl = ease(f, L1 + 30, 12) * (1 - ease(f, L2, 12));
  return (
    <>
      <Clock cx={ACX} cy={ACY} s={AS} t={1.3} trailM={1.3} trailH={1.3 / 12} hl="min" hlOp={hl} />
      <Label x={RX} y={160} start={L1 + 40} center={false} w={1000} size={58} weight={900} color={GRN}>How far = the length of the curved path</Label>
      <Chip x={RX} y={380} start={L2 + 10} color={GRN} size={56}>minute tip: 45π ✓</Chip>
      <Chip x={RX} y={480} start={L2 + 60} color={VIO} size={56}>hour tip: ?</Chip>
      <ChoiceRow x={140} y={685} />
    </>
  );
};

// ---------- pause cards ----------
const Pause: SceneComponent = ({ scene }) => (
  <>
    <Clock cx={250} cy={380} s={0.55} />
    <QCard x={470} y={110} w={880} sz={44} />
    <ChoiceRow x={60} y={685} />
    <Countdown scene={scene} seconds={5} x={1600} y={560} tick={TICK} />
  </>
);

// ---------- solution 1: find the time ----------
const SCX = 400, SCY = 440, SS = 0.8;
const SolTime: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [L1, L2, L3, L4, L5, L6] = [0, 1, 2, 3, 4, 5].map((i) => at(scene, i));
  const n4 = scene.lines[3].frames, n5 = scene.lines[4].frames;
  let t = 0.25 * ease(f, 6, scene.lines[0].frames - 10);
  if (f >= L4) t = 0.25 + 0.75 * ease(f, L4 + 6, Math.round(n4 * 0.8));
  if (f >= L5) t = f < L5 + 10 ? 1 - ease(f, L5, 10) : 2.5 * ease(f, L5 + 12, Math.round(n5 * 0.9) - 12);
  const hourOn = f < L2;
  const lap = t < 1 ? '1st turn' : t < 2 ? '2nd turn' : t < 2.499 ? 'half a turn more' : '2½ turns';
  const m = P(SCX, SCY, SS, 110, 360 * 0.25);
  return (
    <>
      <Clock cx={SCX} cy={SCY} s={SS} t={t} trailM={t} trailH={hourOn ? t / 12 : 0} dimHour={f >= L2} hl="min" hlOp={ease(f, L2, 10)} />
      {/* L1: both hands, one stopwatch */}
      <Chip x={RX} y={150} start={L1 + 6} end={L2} color={GRN} soft size={52}>minute tip</Chip>
      <Chip x={RX} y={300} start={L1 + 14} end={L2} color={VIO} soft size={52}>hour tip</Chip>
      <svg style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, L1 + 40, 10) * (1 - ease(f, L2 - 7, 7)) }} width={1920} height={1080}>
        <path d="M1210 180 L1330 235" stroke={GRN} strokeWidth={8} fill="none" strokeLinecap="round" />
        <path d="M1180 335 L1330 275" stroke={VIO} strokeWidth={8} fill="none" strokeLinecap="round" />
      </svg>
      <Chip x={1340} y={210} start={L1 + 40} end={L2} color={AMB} size={54}>same time</Chip>
      {/* L2 */}
      <Label x={RX} y={170} start={L2 + 6} end={L3} center={false} w={1000} size={56} color={GRN} weight={900}>Minute tip: we know how far it went</Label>
      {/* L3 */}
      <Label x={m.x - 10} y={m.y + 18} start={L3 + 40} end={L4} size={60} color={GRN} weight={900}>r = 9</Label>
      <EqSplit x={RX} y={170} size={64} end={L4} parts={[[T`\text{once around} = 2 \times \pi \times r`, L3 + 50]]} />
      {/* L4 */}
      <EqSplit x={RX} y={170} size={64} parts={[[T`2 \times \pi \times 9 = 18\pi`, L4 + 8]]} lastColor={GRN} />
      <Chip x={RX} y={290} start={L4 + 60} color={GRN} soft size={52}>1 turn = 1 hour</Chip>
      {/* L5 */}
      <EqSplit x={RX} y={440} size={64} parts={[[T`45\pi \div 18\pi`, L5 + 20], [W('= 2½', GRN, 68), at(scene, 4, 0.7)]]} />
      {f >= L5 && f < L6 && <Chip x={SCX} y={715} center start={L5 + 12} color={GRN} soft size={50}>{lap}</Chip>}
      {/* L6 */}
      <Chip x={SCX} y={715} center start={L6 + 4} color={GRN} soft size={56}>2:30</Chip>
      <Chip x={RX} y={600} start={L6 + 30} color={GRN} size={58}>2½ hours</Chip>
    </>
  );
};

// ---------- solution 1: the hour hand ----------
const HX = 790, HY = 430, HR = 170;
const Ring: React.FC<{ scene: Scene }> = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const n5 = scene.lines[4].frames;
  const draw = ease(f, L2 + 6, 30);
  const split = ease(f, L3 + 10, 20);
  const glow = f >= L3 + 40 ? 0.5 + 0.5 * Math.sin((f - L3 - 40) / 6) : 0;
  const fill = 2.5 * ease(f, L5 + 10, Math.round(n5 * 0.7));
  const gap = 1.6 * split;
  return (
    <>
    <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} viewBox="0 0 1920 1080">
      <g transform={`translate(${HX} ${HY})`}>
        {f >= L2 + 6 && split < 0.05 && <circle r={HR} fill="none" stroke={VIO} strokeWidth={26} strokeDasharray={`${2 * Math.PI * HR * draw} ${2 * Math.PI * HR}`} transform="rotate(-90)" />}
        {split >= 0.05 && Array.from({ length: 12 }, (_, i) => {
          const a1 = 30 * i + gap, a2 = 30 * (i + 1) - gap;
          const fl = Math.max(0, Math.min(1, fill - i));
          return (
            <g key={i}>
              <path d={arcPath(a1, a2, HR)} fill="none" stroke={i === 0 && f < L5 ? VIO : '#d9d3ff'} strokeWidth={26 + (i === 0 && f < L5 ? 10 * glow : 0)} />
              {fl > 0 && <path d={arcPath(a1, a1 + (a2 - a1) * fl, HR)} fill="none" stroke={VIO} strokeWidth={30} />}
            </g>
          );
        })}
      </g>
    </svg>
      <Label x={HX} y={HY - 50} start={L2 + 30} end={L3} size={64} weight={900} color={VIO}>12π</Label>
      <Label x={HX} y={HY - 50} start={L3 + 30} size={56} weight={900} color={VIO}>12 hours</Label>
      <Label x={HX + 68} y={HY - HR - 82} start={L4 + 60} end={L5} size={60} weight={900} color={VIO}>π</Label>
      {f >= L5 + 10 && (
        <>
          <Label x={P(HX, HY, 1, HR + 62, 15).x} y={P(HX, HY, 1, HR + 62, 15).y - 30} start={L5 + 10} size={48} color={VIO} weight={900}>1</Label>
          <Label x={P(HX, HY, 1, HR + 62, 45).x} y={P(HX, HY, 1, HR + 62, 45).y - 30} start={L5 + 10 + Math.round(n5 * 0.28)} size={48} color={VIO} weight={900}>2</Label>
          <Label x={P(HX, HY, 1, HR + 62, 75).x} y={P(HX, HY, 1, HR + 62, 75).y - 30} start={L5 + 10 + Math.round(n5 * 0.5)} size={48} color={VIO} weight={900}>½</Label>
        </>
      )}
    </>
  );
};
const HCX = 330, HCY = 430, HS = 0.7;
const SolHour: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [L1, L2, L3, L4, L5, L6] = [0, 1, 2, 3, 4, 5].map((i) => at(scene, i));
  const lab = P(HCX, HCY, HS, 40, 30 * 2.5);
  void lab;
  return (
    <>
      <Clock cx={HCX} cy={HCY} s={HS} t={2.5} trailH={f >= L5 ? 2.5 / 12 : 0} dimHour={false}>
        {f >= L1 && (
          <circle r={LH} fill="none" stroke={VIO} strokeWidth={10} strokeDasharray="22 16" opacity={ease(f, L1 + 10, 14) * (1 - ease(f, L2 + 10, 12))} />
        )}
      </Clock>
      <Label x={HCX} y={HCY + 235} start={L1 + 20} end={L3} size={56} weight={900} color={VIO}>radius 6</Label>
      <Ring scene={scene} />
      <EqSplit x={1060} y={150} size={60} parts={[[T`2 \times \pi \times 6 = 12\pi`, L2 + 14]]} />
      <EqSplit x={1060} y={270} size={60} parts={[[T`12\pi \div 12 = \pi`, L4 + 8]]} lastColor={VIO} />
      <Chip x={1060} y={370} start={L4 + 70} color={VIO} soft size={50}>π cm per hour</Chip>
      <EqSplit x={1060} y={480} size={64} end={L6} parts={[[W('2½ × π = ?', C.ink, 68), L5 + 20]]} />
      <Box x={1030} y={480} w={780} h={150} start={L6 + 6} color={OK} />
      <EqSplit x={1070} y={500} size={76} color={OK} parts={[[W('2½ × π =', C.ink, 68), L6], [T`5\pi/2`, L6 + 10], [W('cm', OK, 68), L6 + 14]]} />
      <ChoiceRow x={140} y={700} start={L6} greenAt={L6 + 12} />
      <Chime start={lineEnd(scene, 5)} />
    </>
  );
};

// ---------- solution 2: compare the tips ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [L1, L2, L3, L4, L5, L6, L7] = [0, 1, 2, 3, 4, 5, 6].map((i) => at(scene, i));
  const t1 = (4 / 3) * ease(f, 6, scene.lines[0].frames - 20);
  return (
    <>
      {/* L1: the two tips */}
      {f < L2 && (
        <>
          <Clock cx={960} cy={450} s={0.95} t={t1} trailM={t1} trailH={t1 / 12} opacity={ease(f, 0, 6) * (1 - ease(f, L2 - 7, 7))} />
          <Chip x={420} y={400} center start={L1 + 6} end={L2} color={GRN} soft size={56}>minute tip</Chip>
          <Chip x={1500} y={400} center start={L1 + 14} end={L2} color={VIO} soft size={56}>hour tip</Chip>
        </>
      )}
      {/* L2: turns */}
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        {Array.from({ length: 12 }, (_, i) => (
          <circle key={i} cx={150 + i * 62} cy={180} r={24} fill="none" stroke={GRN} strokeWidth={9} opacity={f >= L2 + 6 + i * 6 && f < L7 ? 1 : 0} />
        ))}
        <circle cx={960} cy={180} r={30} fill="none" stroke={VIO} strokeWidth={10} opacity={f >= L2 + 90 && f < L7 ? 1 : 0} />
        <rect x={130} y={311} width={360} height={34} rx={17} fill={GRN} opacity={f >= L3 + 6 && f < L7 ? 1 : 0} />
        <rect x={130} y={361} width={240} height={34} rx={17} fill={VIO} opacity={f >= L3 + 20 && f < L7 ? 1 : 0} />
      </svg>
      <EqSplit x={1060} y={110} size={60} end={L7} parts={[[T`12 : 1`, L2 + 6], [T`\to \dfrac{1}{12}`, L2 + 110]]} lastColor={GRN} />
      <Label x={510} y={297} start={L3 + 6} end={L7} center={false} size={52} color={GRN} weight={900}>9</Label>
      <Label x={390} y={347} start={L3 + 20} end={L7} center={false} size={52} color={VIO} weight={900}>6</Label>
      <EqSplit x={1060} y={305} size={60} end={L7} parts={[[T`\dfrac{6}{9} = \dfrac{2}{3}`, L3 + 40]]} />
      {/* L4 */}
      <EqSplit x={130} y={425} size={64} end={L7} parts={[[T`\dfrac{2}{3} \times \dfrac{1}{12} = \dfrac{1}{18}`, L4 + 10]]} lastColor={OK} />
      {/* L5 */}
      <Box x={110} y={600} w={1000} h={110} start={L5 + 4} end={L7} color={VIO} />
      <EqSplit x={150} y={613} size={60} end={L7} parts={[[W('hour tip', VIO, 58), L5 + 8], [W('= 1/18 of', C.ink, 58), L5 + 20], [W('minute tip', GRN, 58), L5 + 30]]} />
      {/* L6 */}
      <EqSplit x={130} y={730} size={64} end={L7} lastColor={OK} parts={[[T`45\pi \div 18 = 5\pi/2`, L6 + 14]]} />
      <Chip x={900} y={735} start={L6 + 50} end={L7} color={OK} size={56}>✓</Chip>
      <Chime start={lineEnd(scene, 5)} />
      {/* L7 */}
      <Box x={330} y={250} w={1260} h={330} start={L7 + 6} color={GRN} />
      <Label x={960} y={290} start={L7 + 10} size={72} weight={900} color={GRN}>Two distances,</Label>
      <Label x={960} y={410} start={L7 + 30} size={80} weight={900}>no time needed</Label>
    </>
  );
};

// ---------- traps ----------
const CARD_Y = 130, CARD_H = 705, CARD_W = 420;
const KX: Record<string, number> = { A: 50, C: 520, D: 990, E: 1460 };
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [L1, L2, L3, L4, L5] = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  const card = (k: 'A' | 'C' | 'D' | 'E', tex: string | React.ReactNode, s: number, clockExtra: React.ReactNode, rows: [string | React.ReactNode, number][], note: React.ReactNode, noteAt: number) => {
    const x = KX[k];
    return (
      <>
        <Box x={x} y={CARD_Y} w={CARD_W} h={CARD_H} start={s} color={RED} />
        <div style={{ position: 'absolute', left: x + 24, top: CARD_Y + 26, width: 66, height: 66, borderRadius: '50%', background: RED, color: '#fff', fontSize: 48, fontWeight: 900, display: f >= s + 4 ? 'flex' : 'none', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, s + 4)})` }}>{k}</div>
        <EqSplit x={x + 110} y={CARD_Y + 28} size={60} lastColor={RED} parts={[[tex, s + 8]]} />
        <Clock cx={x + CARD_W / 2} cy={CARD_Y + 235} s={0.32} mini opacity={ease(f, s + 8, 10)}>{clockExtra}</Clock>
        {rows.map(([r, rs], i) => <EqSplit key={i} x={x + 28} y={CARD_Y + 365 + i * 80} size={54} parts={[[r, rs]]} />)}
        <Label x={x + 28} y={CARD_Y + 365 + rows.length * 80 + 10} start={noteAt} center={false} w={CARD_W - 56} size={46} color={RED}>{note}</Label>
      </>
    );
  };
  return (
    <>
      {card('A', T`5\pi/4`, L1, <path d={arcPath(0, 180, LH)} fill="none" stroke={RED} strokeWidth={26} strokeLinecap="round" />, [[T`6\pi`, L1 + 40]], 'only half of the way around', L1 + 80)}
      {card('C', T`15\pi/4`, L2, <circle r={LM} fill="none" stroke={RED} strokeWidth={26} />, [[T`18\pi`, L2 + 40]], "the minute tip's circle: wrong circle", L2 + 80)}
      {card('D', T`5\pi`, L3, <path d={arcPath(0, 180, LM)} fill="none" stroke={RED} strokeWidth={26} strokeLinecap="round" />, [[T`45\pi \div 9\pi`, L3 + 40], [T`= 5\text{ turns}`, L3 + 90]], '5 hours?', L4 + 6)}
      {f >= L4 && <EqSplit x={KX.D + 28} y={CARD_Y + 365 + 160 + 70} size={50} parts={[[W('5 = 2 × 2½', RED, 50), L4 + 30]]} />}
      {card('E', T`30\pi`, L5, <path d={arcPath(0, 359.9, LH)} fill="none" stroke={RED} strokeWidth={26} />, [[W('2½ × 12π', C.ink, 54), L5 + 40], [W('= 30π', C.ink, 54), L5 + 80]], '30 hours!', L5 + 120)}
    </>
  );
};

// ---------- variant ----------
const VCX = 460, VCY = 410, VS = 0.76;
const VText = 'A bigger clock starts at noon. The minute hand is 10 cm long and the hour hand is 8 cm long. The hour tip has moved 4π cm. How far has the minute tip moved?';
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1);
  return (
    <>
      <Clock cx={VCX} cy={VCY} s={VS} lm={LM2} lh={LH2} />
      <Chip x={VCX - 320} y={VCY - 170} center start={at(scene, 0, 0.5)} color={GRN} soft size={48}>10 cm</Chip>
      <Chip x={VCX + 310} y={VCY - 110} center start={at(scene, 0, 0.8)} color={VIO} soft size={48}>8 cm</Chip>
      <div style={{ position: 'absolute', left: 900, top: 130, width: 960, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 46, fontWeight: 700, lineHeight: 1.35, ...fadeUp(f, 0, 10) }}>{VText}</div>
      <Chip x={900} y={470} start={L2 + 10} color={VIO} soft size={50}>hour tip: 4π cm</Chip>
      <Chip x={900} y={560} start={L2 + 60} color={GRN} soft size={50}>minute tip: ? cm</Chip>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Clock cx={250} cy={380} s={0.55} lm={LM2} lh={LH2} />
    <div style={{ position: 'absolute', left: 470, top: 130, width: 900, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 44, fontWeight: 700, lineHeight: 1.35 }}>{VText}</div>
    <Chip x={470} y={560} start={0} color={VIO} soft size={50}>hour tip: 4π cm</Chip>
    <Chip x={470} y={650} start={0} color={GRN} soft size={50}>minute tip: ? cm</Chip>
    <Countdown scene={scene} seconds={5} x={1600} y={560} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [L1, L2, L3, L4, L5] = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  const n2 = scene.lines[1].frames, n3 = scene.lines[2].frames;
  let t = 0;
  if (f >= L2) t = 3 * ease(f, L2 + 10, Math.round(n2 * 0.7));
  if (f >= L3) t = f < L3 + 8 ? 3 * (1 - ease(f, L3, 8)) : 3 * ease(f, L3 + 10, Math.round(n3 * 0.8));
  const lap = t < 1 ? 'turn 1' : t < 2 ? 'turn 2' : 'turn 3';
  const minOn = f >= L3;
  return (
    <>
      <Clock cx={VCX} cy={VCY} s={VS} lm={LM2} lh={LH2} t={t} trailM={minOn ? t : 0} trailH={f >= L2 ? t / 12 : 0}>
        {f >= L1 && f < L2 && <circle r={LH2} fill="none" stroke={VIO} strokeWidth={10} strokeDasharray="22 16" opacity={ease(f, L1 + 10, 14)} />}
      </Clock>
      <EqSplit x={RX + 40} y={90} size={60} parts={[[T`2 \times \pi \times 8 = 16\pi`, L1 + 20]]} />
      <EqSplit x={RX + 40} y={190} size={60} parts={[[T`4\pi = \dfrac{1}{4} \text{ of } 16\pi`, L2 + 14]]} />
      <Chip x={RX + 40} y={350} start={at(scene, 1, 0.55)} color={VIO} size={54}>3 hours</Chip>
      <EqSplit x={RX + 40} y={450} size={60} parts={[[T`2 \times \pi \times 10 = 20\pi`, L3 + 30]]} />
      {minOn && f < L4 && <Chip x={VCX} y={705} center start={L3 + 10} color={GRN} soft size={50}>{lap}</Chip>}
      <EqSplit x={RX + 40} y={560} size={64} end={L5} parts={[[T`3 \times 20\pi = ?`, L4 + 12]]} />
      <Box x={RX + 10} y={550} w={640} h={150} start={L5 + 6} color={OK} />
      <EqSplit x={RX + 50} y={565} size={80} lastColor={OK} parts={[[T`60\pi\ \text{cm}`, L5 + 10]]} />
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [L1, L2, L3] = [0, 1, 2].map((i) => at(scene, i));
  const fl = (s: number, text: string, color: string, x: number) => (
    <Chip x={x} y={150} start={s} end={L3 + 400} color={color} soft size={50}>{text}</Chip>
  );
  const arrowOp = (s: number) => ease(f, s, 10);
  return (
    <>
      {fl(L1 + 10, "one tip's distance", GRN, 120)}
      {fl(L1 + 70, 'time', AMB, 780)}
      {fl(L1 + 130, "other tip's distance", VIO, 1105)}
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        <path d="M625 190 L755 190 M740 175 L760 190 L740 205" stroke={C.muted} strokeWidth={8} fill="none" strokeLinecap="round" opacity={arrowOp(L1 + 50)} />
        <path d="M975 190 L1075 190 M1060 175 L1080 190 L1060 205" stroke={C.muted} strokeWidth={8} fill="none" strokeLinecap="round" opacity={arrowOp(L1 + 110)} />
        <g opacity={ease(f, L2, 12) * (1 - ease(f, L3 + 393, 7))}>
          <g transform="translate(560 540)">
            <circle r={200} fill="none" stroke="#d6f3e8" strokeWidth={14} />
            <g transform={`scale(${200 / LM})`}><Trail r={LM} turns={2.5 * ease(f, L2 + 8, 70)} color={GRN} w={14 * (LM / 200)} /></g>
          </g>
          <g transform="translate(1260 540)">
            <circle r={130} fill="none" stroke="#e5e0ff" strokeWidth={14} />
            <g transform={`scale(${130 / LH})`}><Trail r={LH} turns={(2.5 / 12) * ease(f, L2 + 8, 70)} color={VIO} w={14 * (LH / 130)} /></g>
          </g>
        </g>
      </svg>
      <Label x={560} y={760} start={L2 + 20} end={L3 + 400} size={50} color={GRN} weight={900}>its own circle</Label>
      <Label x={1260} y={760} start={L2 + 30} end={L3 + 400} size={50} color={VIO} weight={900}>its own circle</Label>
      <SignOff start={at(scene, 2, 0.1)} text="Bye for now!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-time': SolTime,
  'sol1-hour': SolHour,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the clock a little after noon, both tips with a trail. No answer, no choices.
export const Thumb: React.FC = () => {
  const t = 4 / 3;
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['One Clock,', 'Two', <span key="a" style={{ color: RED }}>Trips?</span>]}>
      <svg width={680} height={700} viewBox="-340 -330 680 700">
        <g transform="scale(0.84) translate(0 -20)">
          <ClockG t={t} trailM={t} trailH={t / 12} nums={false} />
        </g>
        <g transform="translate(0 292)">
          <rect x={-320} y={-34} width={290} height={68} rx={34} fill={GRN} />
          <text x={-175} y={2} fontSize={46} fontWeight={900} fill="#fff" textAnchor="middle" dominantBaseline="central">45π cm</text>
          <rect x={30} y={-34} width={290} height={68} rx={34} fill={VIO} />
          <text x={175} y={2} fontSize={46} fontWeight={900} fill="#fff" textAnchor="middle" dominantBaseline="central">? cm</text>
        </g>
        <text x={-35} y={92} fontSize={50} fontWeight={900} fill={GRN} stroke="#fff" strokeWidth={9} paintOrder="stroke">9 cm</text>
        <text x={-138} y={-42} fontSize={50} fontWeight={900} fill={VIO} stroke="#fff" strokeWidth={9} paintOrder="stroke">6 cm</text>
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
