import { staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO, PACIFICO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-11-15-workers-wall';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GREEN = C.primary; // workers n
const VIO = C.violet; // added strip
const RED = C.red; // lost strip / traps
const INK = C.ink; // days d
const OK = C.green; // answer
const AMBER = C.amber;
const HAT = '#f5b50a';
const SKIN = '#f1c9a0';
const BODY = '#3c83f6';
const BRICK = '#e0865f';
const BRICK_D = '#b4593a';

const MINUS = '−';

// ---------- numbers (same as verify.py) ----------
// n workers, d days, work n*d. Clue: (n-3)(d+4) = n*d = (n-5)(d+10). Answer n = 9, d = 8.
const N = 9;
const D = 8;
const WORK = N * D;

// ---------- the work rectangle (schematic, not the real numbers) ----------
const UX = 640 / 12; // px per worker-unit (drawn crew is 12 wide, NOT the answer)
const UY = 25; // px per day-unit
const X0 = 200;
const BASE = 800;

const ClipLbl: React.FC<{ x: number; y: number; text: string; color?: string; size?: number; o?: number; anchor?: 'start' | 'middle' | 'end'; rot?: number }> = ({ x, y, text, color = INK, size = 52, o = 1, anchor = 'middle', rot }) =>
  o <= 0 ? null : (
    <text x={x} y={y} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor={anchor} dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={8} strokeLinejoin="round" transform={rot ? `rotate(${rot} ${x} ${y})` : undefined}>
      {text}
    </text>
  );

type FigProps = {
  d: number; // days (schematic units)
  k: number; // workers sent home (units)
  e: number; // extra days (units)
  rect?: number; // 0..1 draw
  lost?: number; // 0..1 red strip
  slide?: number; // 0..1 red strip slides right, dashed outline stays
  add?: number; // 0..1 violet strip grows
  labN?: number;
  labD?: number;
  labK?: number;
  labAdd?: number;
  kStr: string;
  eStr: string;
  restStr: string;
  tile?: number;
  slideDist?: number; // px the red strip slides (default: clear of the dashed outline)
  vanish?: boolean; // red strip fades out as it slides
  stripO?: number; // extra opacity multiplier for the slid strip
};

const Fig: React.FC<FigProps> = ({ d, k, e, rect = 1, lost = 0, slide = 0, add = 0, labN = 0, labD = 0, labK = 0, labAdd = 0, kStr, eStr, restStr, tile = 0, slideDist, vanish = false, stripO = 1 }) => {
  const W = 12 * UX;
  const H = d * UY;
  const top = BASE - H;
  const xs = X0 + (12 - k) * UX;
  const sx = slide * (slideDist ?? k * UX + 30);
  const addH = e * UY * add;
  const midRest = (X0 + xs) / 2;
  const gw = W - (lost > 0 ? k * UX * slide : 0); // the green job rectangle loses the vacated strip (dashed outline only)
  return (
    <g>
      {rect > 0 && (
        <>
          <rect x={X0} y={top} width={gw} height={H} fill={GREEN} opacity={0.15 * Math.min(1, rect * 1.5)} />
          <rect x={X0} y={top} width={gw} height={H} fill="none" stroke={GREEN} strokeWidth={5} rx={4} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - rect} />
        </>
      )}
      {/* lost strip: dashed outline stays, the strip itself slides right */}
      {lost > 0 && slide > 0 && <rect x={xs} y={top} width={k * UX} height={H} fill="none" stroke={RED} strokeWidth={5} strokeDasharray="14 10" opacity={slide * lost} />}
      {lost > 0 && (
        <g transform={`translate(${sx} 0)`} opacity={lost * (vanish ? 1 - slide : 1 - 0.3 * slide) * stripO}>
          <rect x={xs} y={top} width={k * UX} height={H} fill={RED} fillOpacity={0.22} stroke={RED} strokeWidth={5} />
          <ClipLbl x={xs + (k * UX) / 2} y={top + H / 2} text="d" color={RED} o={labK} size={56} />
          <ClipLbl x={xs + (k * UX) / 2} y={top - 30} text={kStr} color={RED} o={labK} size={56} />
        </g>
      )}
      {add > 0 && (
        <>
          <rect x={X0} y={top - addH} width={xs - X0} height={addH} fill={VIO} fillOpacity={0.18} stroke={VIO} strokeWidth={5} />
          <ClipLbl x={midRest} y={top - e * UY - 32} text={restStr} color={VIO} o={labAdd} size={56} />
          <ClipLbl x={X0 - 40} y={top - addH / 2} text={eStr} color={VIO} o={labAdd} size={56} />
        </>
      )}
      <ClipLbl x={X0 + W / 2 - 60} y={BASE - 36} text="n workers" color={GREEN} o={labN} size={50} />
      <ClipLbl x={X0 - 56} y={top + H / 2} text="d days" color={INK} o={labD} size={50} rot={-90} />
      {tile > 0 && (
        <g opacity={tile}>
          <rect x={X0 + 10} y={top + 10} width={60} height={60} fill={GREEN} fillOpacity={0.4} stroke={GREEN} strokeWidth={4} rx={6} />
          <text x={X0 + 86} y={top + 42} fill={INK} fontFamily={NUNITO} fontWeight={800} fontSize={48} dominantBaseline="central">
            1 worker-day
          </text>
        </g>
      )}
    </g>
  );
};

// ---------- icons ----------
const Worker: React.FC<{ x: number; y: number; s?: number; o?: number; dx?: number }> = ({ x, y, s = 1, o = 1, dx = 0 }) =>
  o <= 0 ? null : (
    <g opacity={o} transform={`translate(${x + dx} ${y}) scale(${s})`}>
      <rect x={-19} y={-50} width={38} height={44} rx={13} fill={BODY} />
      <circle cx={0} cy={-64} r={15} fill={SKIN} />
      <path d="M -18 -68 A 18 18 0 0 1 18 -68 Z" fill={HAT} />
      <rect x={-22} y={-69} width={44} height={6} rx={3} fill={HAT} />
    </g>
  );

const XS: React.FC<{ x: number; y: number; o?: number; s?: number }> = ({ x, y, o = 1, s = 24 }) =>
  o <= 0 ? null : (
    <g opacity={o} stroke={RED} strokeWidth={s * 0.32} strokeLinecap="round">
      <line x1={x - s} y1={y - s} x2={x + s} y2={y + s} />
      <line x1={x + s} y1={y - s} x2={x - s} y2={y + s} />
    </g>
  );

const CK: React.FC<{ x: number; y: number; o?: number; s?: number }> = ({ x, y, o = 1, s = 28 }) =>
  o <= 0 ? null : (
    <g opacity={o}>
      <circle cx={x} cy={y} r={s} fill={OK} />
      <path d={`M ${x - s * 0.5} ${y + s * 0.05} L ${x - s * 0.1} ${y + s * 0.45} L ${x + s * 0.55} ${y - s * 0.4}`} stroke="#fff" strokeWidth={s * 0.25} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );

const CalIcon: React.FC<{ size?: number; color?: string }> = ({ size = 46, color = '#fff' }) => (
  <svg width={size} height={size} viewBox="0 0 46 46">
    <rect x={4} y={8} width={38} height={34} rx={7} fill="none" stroke={color} strokeWidth={4} />
    <rect x={4} y={8} width={38} height={11} rx={5} fill={color} />
    <line x1={14} y1={3} x2={14} y2={13} stroke={color} strokeWidth={4} strokeLinecap="round" />
    <line x1={32} y1={3} x2={32} y2={13} stroke={color} strokeWidth={4} strokeLinecap="round" />
  </svg>
);

/** Half-built wall of bricks (the number of bricks means nothing). */
const Wall: React.FC<{ x: number; y: number; k?: number; o?: number; full?: boolean }> = ({ x, y, k = 1, o = 1, full }) => {
  const rows = [6, 6, 5, 4, 3, 2];
  return (
    <g opacity={o} transform={`translate(${x} ${y}) scale(${k})`}>
      <rect x={-14} y={-336} width={786} height={350} rx={10} fill="none" stroke="#c9cfdb" strokeWidth={5} strokeDasharray="16 12" />
      {rows.map((n, r) =>
        range(full ? 6 : n).map((c) => (
          <rect key={`${r}-${c}`} x={(r % 2) * 56 + c * 116} y={-(r + 1) * 54} width={110} height={48} rx={8} fill={BRICK} stroke={BRICK_D} strokeWidth={4} />
        )),
      )}
    </g>
  );
};

const Fence: React.FC<{ x: number; y: number; k?: number; o?: number }> = ({ x, y, k = 1, o = 1 }) => (
  <g opacity={o} transform={`translate(${x} ${y}) scale(${k})`}>
    <rect x={-6} y={-150} width={632} height={18} rx={6} fill="#c79a6b" stroke="#9a6f43" strokeWidth={4} />
    <rect x={-6} y={-80} width={632} height={18} rx={6} fill="#c79a6b" stroke="#9a6f43" strokeWidth={4} />
    {range(7).map((i) => (
      <path key={i} d={`M ${i * 100} 0 L ${i * 100} -190 L ${i * 100 + 26} -216 L ${i * 100 + 52} -190 L ${i * 100 + 52} 0 Z`} fill="#e3b88a" stroke="#9a6f43" strokeWidth={4} strokeLinejoin="round" />
    ))}
  </g>
);

// ---------- html helpers ----------
const Eq: React.FC<{ x: number; y: number; parts: { tex: string; start: number; color?: string }[]; size?: number; end?: number; box?: string; boxStart?: number }> = ({ x, y, parts, size = 60, end, box, boxStart = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14, opacity: end !== undefined ? fadeTo(f, end, 0, 10) : 1, ...(box && { border: `5px solid ${box}`, borderRadius: 22, padding: '2px 26px', background: C.card, opacity: (end !== undefined ? fadeTo(f, end, 0, 10) : 1) * ease(f, boxStart, 10) }) }}>
      {parts.map((p, i) => (
        <span key={i} style={{ opacity: ease(f, p.start, 12), transform: `translateY(${(1 - ease(f, p.start, 12)) * 16}px)` }}>
          <Tex tex={p.tex} size={size} color={p.color} />
        </span>
      ))}
    </div>
  );
};

const TexRow: React.FC<{ x: number; y: number; tex: string; start: number; size?: number; color?: string; end?: number }> = ({ x, y, tex, start, size = 60, color, end }) => (
  <Eq x={x} y={y} parts={[{ tex, start, color }]} size={size} end={end} />
);

const TextRow: React.FC<{ x: number; y: number; start: number; size?: number; color?: string; weight?: number; end?: number; children: React.ReactNode }> = ({ x, y, start, size = 48, color = INK, weight = 800, end, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', fontSize: size, fontWeight: weight, color, ...fadeUp(f, start), ...(end !== undefined && { opacity: ease(f, start, 14) * fadeTo(f, end, 0, 10) }) }}>
      {children}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; color?: string; fill?: boolean; size?: number; pad?: number; end?: number; children: React.ReactNode }> = ({ x, y, start, color = INK, fill = false, size = 52, pad = 30, end, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: fill ? color : C.card, border: `5px solid ${color}`, color: fill ? '#fff' : color, borderRadius: 999, padding: `4px ${pad}px`, fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 6px 20px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', gap: 14, ...fadeUp(f, start, 10), ...(end !== undefined && { opacity: ease(f, start, 10) * fadeTo(f, end, 0, 10) }) }}>
      {children}
    </div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; start?: number; size?: number; color?: string; children: React.ReactNode }> = ({ x, y, w, start = 0, size = 48, color, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 32, padding: '28px 44px', fontSize: size, fontWeight: 600, lineHeight: 1.5, textWrap: 'balance', boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...(color && { border: `5px solid ${color}` }), ...fadeUp(f, start) }}>
      {children}
    </div>
  );
};

const ANSWERS = ['4', '6', '8', '9', '12'];

const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number; pulse?: (i: number) => number; size?: number; ring?: (i: number) => string | undefined; lit?: { i: number; at: number } }> = ({ x, y, start, pulse, size = 56, ring, lit }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 16 }}>
      {ANSWERS.map((v, i) => {
        const on = pulse ? Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulse(i)) / 26))) : 0;
        const rc = ring?.(i);
        const isLit = lit && lit.i === i && f >= lit.at;
        const border = isLit ? OK : rc;
        return (
          <div key={v} style={{ ...fadeUp(f, start(i), 10), background: isLit ? 'rgba(33,196,93,0.16)' : C.card, borderRadius: 18, padding: '8px 22px', display: 'flex', alignItems: 'center', border: border ? `5px solid ${border}` : '5px solid transparent', boxShadow: on > 0.05 ? `0 0 0 ${5 * on}px ${VIO}` : '0 4px 14px rgba(30,40,80,0.07)', transform: `scale(${1 + 0.07 * on})` }}>
            <span style={{ color: C.muted, fontSize: 38, fontWeight: 800, marginRight: 12 }}>{'ABCDE'[i]}</span>
            <span style={{ fontSize: size, fontWeight: 900 }}>{v}</span>
          </div>
        );
      })}
    </div>
  );
};

const QUESTION = (scene?: Scene, lines?: [number, number, number]) => {
  const m = (i: number, t: number) => (scene ? at(scene, i, t) : 9999);
  const [a, b, c] = lines ?? [1, 2, 3];
  return (
    <>
      A crew of workers, all working at the same speed, is hired to build a wall.{' '}
      <Mark on={m(a, 0.5)}>With 3 fewer workers, the job would take 4 more days.</Mark>{' '}
      <Mark on={m(b, 0.1)}>With 5 fewer workers, it would take 10 more days.</Mark>{' '}
      <Mark on={m(c, 0.55)}>How many workers were hired?</Mark>
    </>
  );
};

// ---------- scenes ----------
// intro crowd: 4 rows of hard-hats that run off the left edge (never countable, never 4/6/8/9/12 on a row)
const CROWD: { x: number; y: number }[] = range(4).flatMap((r) => range(11).map((c) => ({ x: -10 + c * 86 + (r % 2) * 43 + ((c * 7 + r * 3) % 5) * 3, y: 440 + r * 120 })));
const GONE3 = [16, 17, 27]; // indices into CROWD
const GONE5 = [16, 17, 27, 28, 38];

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  // one spoken line: first half = three fewer, second half = five fewer + the question
  const s = (i: number, t: number) => at(scene, 0, i * 0.5 + t * 0.5);
  const leave3 = ease(f, s(0, 0.22), 10) * (1 - ease(f, s(1, 0.0), 6));
  const leave5 = ease(f, s(1, 0.14), 10);
  const op = (i: number) => {
    const in3 = GONE3.includes(i);
    const in5 = GONE5.includes(i);
    if (in3) return 1 - Math.max(leave3, leave5);
    if (in5) return 1 - leave5;
    return 1;
  };
  const cross = (i: number) => (GONE3.includes(i) ? Math.max(leave3, leave5) * (1 - leave5 * 0) : GONE5.includes(i) ? leave5 : 0);
  return (
    <>
      <Stage>
        <Wall x={1110} y={800} />
        {CROWD.map((p, i) => (
          <Worker key={i} x={p.x} y={p.y} s={1.25} o={op(i)} />
        ))}
        {CROWD.map((p, i) => {
          const c = cross(i);
          const showX = (GONE3.includes(i) && f < s(1, 0.0)) || (GONE5.includes(i) && f >= s(1, 0.1));
          return showX && c > 0 && c < 1 ? <XS key={`x${i}`} x={p.x} y={p.y - 50} o={Math.sin(Math.PI * c)} s={30} /> : null;
        })}
      </Stage>
      <Chip x={1130} y={220} start={s(0, 0.55)} color={VIO} fill end={s(1, 0.1)}>
        <CalIcon />
        +4 days
      </Chip>
      <Chip x={1130} y={220} start={s(1, 0.38)} color={VIO} fill>
        <CalIcon />
        +10 days
      </Chip>
      <Chip x={250} y={190} start={s(1, 0.78)} color={GREEN} fill size={64} pad={36}>
        n = ?
      </Chip>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Card x={120} y={170} w={1680} size={48}>
        {QUESTION(scene, [2, 3, 3])}
      </Card>
      <ChoiceRow x={120} y={600} start={(i) => 14 + i * 3} pulse={(i) => at(scene, 4, 0.2 + i * 0.14)} />
      <div style={{ position: 'absolute', left: 120, top: 700, ...fadeUp(f, at(scene, 0, 0.1)) }}>
        <span style={{ fontFamily: PACIFICO, fontSize: 84, color: VIO }}>Vantee</span>
        <span style={{ fontSize: 38, fontWeight: 700, color: C.muted, marginLeft: 20 }}>your math tutor</span>
      </div>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  return (
    <>
      <Chip x={140} y={170} start={s(0, 0.45)} color={GREEN} size={56}>
        n = workers hired
      </Chip>
      <Chip x={140} y={280} start={s(0, 0.75)} color={INK} size={56}>
        d = days the job takes
      </Chip>
      <Chip x={140} y={420} start={s(1, 0.05)} color={GREEN} size={54}>
        fewer workers ↓
      </Chip>
      <TextRow x={640} y={425} start={s(1, 0.15)} size={64} weight={900} color={C.muted}>
        →
      </TextRow>
      <Chip x={740} y={420} start={s(1, 0.2)} color={INK} size={54}>
        more days ↑
      </Chip>
      <Stage>
        <Wall x={1280} y={560} k={0.36} o={ease(f, s(1, 0.55), 12)} full />
      </Stage>
      <TextRow x={1280} y={575} start={s(1, 0.6)} size={48} color={C.muted}>
        same wall
      </TextRow>
      <Chip x={140} y={560} start={s(2, 0.15)} color={GREEN} size={64} pad={40}>
        Find n
      </Chip>
      <ChoiceRow x={120} y={720} start={() => 4} size={52} />
    </>
  );
};

const Pause: React.FC<{ scene: Scene; children: React.ReactNode; choices?: boolean }> = ({ scene, children, choices }) => (
  <>
    <Card x={100} y={180} w={980} size={42}>
      {children}
    </Card>
    {choices && <ChoiceRow x={100} y={690} start={() => 10} size={52} />}
    <Countdown scene={scene} seconds={5} x={1440} y={480} tick={TICK} />
  </>
);

const Pause1: SceneComponent = ({ scene }) => <Pause scene={scene} choices>{QUESTION()}</Pause>;

const Sol1Rect: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const e = (i: number, t: number, d = 14) => ease(f, s(i, t), d);
  // strip-swap copies fly to the right panel, bottom-aligned
  const fly = e(7, 0.1, 22);
  const copyO = e(7, 0.12, 8) * (1 - e(8, 0.12, 10));
  const sc = 1 - 0.2 * fly;
  const redO: Pt = [X0 + 9 * UX + 3 * UX + 30, BASE - 12 * UY]; // slid strip (top-left)
  const vioO: Pt = [X0, BASE - 12 * UY - 4 * UY];
  const redD: Pt = [1060, BASE - 12 * UY * 0.8];
  const vioD: Pt = [1350, BASE - 4 * UY * 0.8];
  const lerp = (a: Pt, b: Pt): Pt => [a[0] + (b[0] - a[0]) * fly, a[1] + (b[1] - a[1]) * fly];
  const rp = lerp(redO, redD);
  const vp = lerp(vioO, vioD);
  const pulse = 1 + 0.06 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - s(7, 0.75)) / 24)));
  const w0 = 12 * UX;
  return (
    <>
      <Chip x={200} y={130} start={4} color={GREEN} size={50} end={s(2, 0)}>
        Measure the job in worker-days
      </Chip>
      {/* line 1: one worker x one day = one square */}
      <Stage>
        <g opacity={e(1, 0.1) * (1 - e(2, 0.0, 10))}>
          <Worker x={1090} y={410} s={1.9} />
          <ClipLbl x={1190} y={355} text="×" color={INK} size={72} />
          <ClipLbl x={1470} y={355} text="=" color={INK} size={72} />
          <rect x={1530} y={310} width={90} height={90} fill={GREEN} fillOpacity={0.4} stroke={GREEN} strokeWidth={5} rx={8} />
          <ClipLbl x={1575} y={460} text="1 worker-day" color={GREEN} size={50} />
        </g>
      </Stage>
      <div style={{ position: 'absolute', left: 1250, top: 322, opacity: e(1, 0.3) * (1 - e(2, 0.0, 10)) }}>
        <div style={{ background: VIO, color: '#fff', borderRadius: 16, padding: '4px 20px', display: 'flex', alignItems: 'center', gap: 10, fontSize: 48, fontWeight: 900 }}>
          <CalIcon size={44} />1 day
        </div>
      </div>
      <Stage>
        <Fig
          d={12}
          k={3}
          e={4}
          rect={e(2, 0, 30)}
          lost={e(4, 0.1, 12)}
          slide={e(4, 0.5, 18)}
          stripO={1 - e(7, 0.12, 8)}
          add={e(6, 0.1, 30)}
          labN={e(2, 0.35, 10)}
          labD={e(2, 0.6, 10)}
          labK={e(4, 0.3, 10)}
          labAdd={e(6, 0.45, 10)}
          kStr="3"
          eStr="4"
          restStr={`n ${MINUS} 3`}
          tile={e(3, 0.05, 10) * (1 - e(4, 0, 8))}
        />
        {/* three workers leave */}
        {[0, 1, 2].map((i) => {
          const out = e(4, 0.5, 16);
          return <Worker key={i} x={700 + i * 60} y={425} s={0.95} o={e(4, 0.05, 8) * (1 - out)} dx={out * 120} />;
        })}
        {/* strip-swap copies */}
        <g opacity={copyO}>
          <g transform={`translate(${rp[0]} ${rp[1]}) scale(${sc})`}>
            <rect width={3 * UX} height={12 * UY} fill={RED} fillOpacity={0.22} stroke={RED} strokeWidth={5} transform={`scale(${pulse})`} />
          </g>
          <g transform={`translate(${vp[0]} ${vp[1]}) scale(${sc})`}>
            <rect width={9 * UX} height={4 * UY} fill={VIO} fillOpacity={0.18} stroke={VIO} strokeWidth={5} transform={`scale(${pulse})`} />
          </g>
          <ClipLbl x={1290} y={BASE - 60} text="=" color={INK} size={110} o={e(7, 0.55, 8)} />
        </g>
      </Stage>
      <div style={{ position: 'absolute', left: 1000, top: 170 }}>
        <Eq x={0} y={0} parts={[{ tex: '\\text{work} = n \\times d', start: s(3, 0.55), color: INK }]} size={64} />
      </div>
      <Eq
        x={1000}
        y={330}
        size={64}
        box={VIO}
        boxStart={s(8, 0.1)}
        parts={[
          { tex: '3 \\times d', start: s(8, 0.12), color: RED },
          { tex: '=', start: s(8, 0.3), color: INK },
          { tex: `4 \\times (n ${MINUS} 3)`, start: s(8, 0.45), color: VIO },
        ]}
      />
      <TextRow x={1000} y={250} start={s(8, 0.2)} size={48} color={VIO} weight={900}>
        clue 1
      </TextRow>
      <div style={{ display: 'none' }}>{w0}</div>
    </>
  );
};

const Sol1Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const e = (i: number, t: number, d = 14) => ease(f, s(i, t), d);
  const morph = e(4, 0.55, 10);
  return (
    <>
      <Stage>
        <Fig d={14} k={5} e={10} rect={1} lost={e(0, 0.15, 12)} slide={e(0, 0.6, 18)} slideDist={90} vanish add={e(1, 0.2, 26)} labN={1} labD={1} labK={e(0, 0.3, 10)} labAdd={e(1, 0.6, 10)} kStr="5" eStr="10" restStr={`n ${MINUS} 5`} />
      </Stage>
      {/* clue 1 stays small at the top */}
      <TextRow x={1000} y={135} start={2} size={44} color={VIO} weight={900}>
        clue 1
      </TextRow>
      <Eq
        x={1150}
        y={118}
        size={48}
        parts={[
          { tex: '3 \\times d', start: 2, color: RED },
          { tex: '=', start: 2, color: INK },
          { tex: `4 \\times (n ${MINUS} 3)`, start: 2, color: VIO },
        ]}
      />
      {/* clue 2 */}
      <TextRow x={1000} y={216} start={s(2, 0.2)} size={44} color={VIO} weight={900} end={s(4, 0)}>
        clue 2
      </TextRow>
      <Eq
        x={1170}
        y={200}
        size={60}
        end={s(4, 0)}
        parts={[
          { tex: '5 \\times d', start: s(2, 0.2), color: RED },
          { tex: '=', start: s(2, 0.45), color: INK },
          { tex: `10 \\times (n ${MINUS} 5)`, start: s(2, 0.55), color: VIO },
        ]}
      />
      <TextRow x={1300} y={272} start={s(3, 0.1)} size={44} color={C.muted} end={s(4, 0)}>
        ÷ 5
      </TextRow>
      <TextRow x={1640} y={272} start={s(3, 0.15)} size={44} color={C.muted} end={s(4, 0)}>
        ÷ 5
      </TextRow>
      <TexRow x={1000} y={338} tex={`d = 2 \\times (n ${MINUS} 5)`} start={s(3, 0.5)} size={60} color={INK} />
      {/* line 4: put d into clue 1 */}
      <div style={{ opacity: 1 - morph }}>
        <TexRow x={1000} y={420} tex={`3 \\times 2 \\times (n ${MINUS} 5) = 4 \\times (n ${MINUS} 3)`} start={s(4, 0.3)} size={60} />
      </div>
      <div style={{ opacity: morph }}>
        <TexRow x={1000} y={420} tex={`6 \\times (n ${MINUS} 5) = 4 \\times (n ${MINUS} 3)`} start={s(4, 0.55)} size={60} />
      </div>
      <TexRow x={1000} y={510} tex={`6n ${MINUS} 30 = 4n ${MINUS} 12`} start={s(5, 0.55)} size={60} />
      <Chip x={1000} y={598} start={s(6, 0.15)} color={RED} size={44} pad={20} end={s(7, 0.2)}>
        {MINUS}4n
      </Chip>
      <Chip x={1180} y={598} start={s(6, 0.2)} color={GREEN} size={44} pad={20} end={s(7, 0.2)}>
        +30
      </Chip>
      <TexRow x={1000} y={660} tex="2n = 18" start={s(6, 0.7)} size={64} end={s(7, 0.28)} />
      <TexRow x={1000} y={650} tex="n = 9" start={s(7, 0.3)} size={96} color={OK} />
      <Chip x={1420} y={662} start={s(7, 0.55)} color={OK} size={52}>
        D 9
      </Chip>
      <Answer x={1730} y={700} value="9" start={s(7, 1) - 20} chime={CHIME} />
    </>
  );
};

type GCell = { c: number; r: number; p1: number; p2: number };

const Sol1Check: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const e = (i: number, t: number, d = 14) => ease(f, s(i, t), d);
  const CELL = 34;
  const GX = 190;
  const cells: GCell[] = range(9).flatMap((c) => range(8).map((r) => ({ c, r, p1: 0, p2: 0 })));
  // step 1: 9x8 -> 6x12 (the 3 right columns go on top). step 2: 6x12 -> 4x18 (2 right columns go on top)
  const pos1 = (c: number, r: number): Pt => (c < 6 ? [c, r] : [((c - 6) * 8 + r) % 6, 8 + Math.floor(((c - 6) * 8 + r) / 6)]);
  const pos2 = (c: number, r: number): Pt => (c < 4 ? [c, r] : [((c - 4) * 12 + r) % 4, 12 + Math.floor(((c - 4) * 12 + r) / 4)]);
  const t1 = (c: number) => ease(f, s(2, 0.25) + (c - 6) * 7, 14);
  const t2 = (c: number) => ease(f, s(2, 0.68) + (c - 4) * 7, 14);
  const place = (c0: number, r0: number): { xy: Pt; moved: boolean } => {
    const a: Pt = [c0, r0];
    const b = pos1(c0, r0);
    const p1 = c0 >= 6 ? t1(c0) : 0;
    const x1 = a[0] + (b[0] - a[0]) * p1;
    const y1 = a[1] + (b[1] - a[1]) * p1;
    const c2 = b[0];
    const r2 = b[1];
    const d = pos2(c2, r2);
    const p2 = c2 >= 4 ? t2(c2) : 0;
    // while stage 2 runs, the cell sits at its stage-1 spot blended to its stage-2 spot
    const x = p2 > 0 ? c2 + (d[0] - c2) * p2 : x1;
    const y = p2 > 0 ? r2 + (d[1] - r2) * p2 : y1;
    return { xy: [x, y], moved: p1 > 0 || p2 > 0 };
  };
  const w = f >= s(2, 0.68) + 10 ? 4 : f >= s(2, 0.25) + 14 ? 6 : 9;
  const h = 72 / w;
  const cur = f >= s(2, 0.68) + 10 ? 2 : f >= s(2, 0.25) + 14 ? 1 : 0;
  void cur;
  const gOp = e(1, 0.05, 10);
  return (
    <>
      <TexRow x={700} y={170} tex={`d = 2 \\times (9 ${MINUS} 5) = 2 \\times 4 = 8`} start={s(0, 0.25)} size={60} />
      <Stage>
        <g opacity={gOp}>
          {cells.map(({ c, r }) => {
            const { xy, moved } = place(c, r);
            return <rect key={`${c}-${r}`} x={GX + xy[0] * CELL} y={BASE - (xy[1] + 1) * CELL} width={CELL} height={CELL} fill={moved ? VIO : GREEN} fillOpacity={moved ? 0.4 : 0.3} stroke={moved ? VIO : GREEN} strokeWidth={2} />;
          })}
          <ClipLbl x={GX + (w * CELL) / 2} y={BASE - h * CELL - 34} text={String(w)} color={GREEN} size={56} />
          <ClipLbl x={GX - 48} y={BASE - (h * CELL) / 2} text={String(h)} color={INK} size={56} />
        </g>
      </Stage>
      <TexRow x={700} y={290} tex="9 \times 8 = 72" start={s(1, 0.4)} size={64} />
      <TexRow x={700} y={400} tex="6 \times 12 = 72" start={s(2, 0.3)} size={64} />
      <TexRow x={700} y={510} tex="4 \times 18 = 72" start={s(2, 0.72)} size={64} />
      <Stage>
        <CK x={1330} y={438} o={e(2, 0.45, 8)} s={30} />
        <CK x={1330} y={548} o={e(2, 0.88, 8)} s={30} />
      </Stage>
      <div style={{ position: 'absolute', left: 1280, top: 640, fontSize: 130, fontWeight: 900, color: OK, ...fadeUp(f, s(1, 0.4)) }}>
        {WORK}
        <span style={{ fontSize: 44, color: C.muted, marginLeft: 16 }}>worker-days</span>
      </div>
    </>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const COLS = [140, 320, 560, 960, 1210, 1730];
  const HEAD = ['choice', 'workers n', `days d = 2(n ${MINUS} 5)`, 'n × d', `(n ${MINUS} 3) × (d + 4)`, ''];
  const ROWS: { cells: string[]; ok?: boolean; grey?: boolean; amber?: boolean }[] = [
    { cells: ['A', '4', '', '', ''], grey: true },
    { cells: ['B', '6', '2', '12', `3 × 6 = 18`] },
    { cells: ['C', '8', '6', '48', `5 × 10 = 50`], amber: true },
    { cells: ['D', '9', '8', '72', `6 × 12 = 72`], ok: true },
    { cells: ['E', '12', '14', '168', `9 × 18 = 162`] },
  ];
  const Y0 = 288;
  const DY = 78;
  const hp = ease(f, s(0, 0.4), 12);
  return (
    <>
      <div style={{ position: 'absolute', left: 140, top: 215, opacity: hp, display: 'flex', fontSize: 46, fontWeight: 800, color: C.muted, whiteSpace: 'nowrap' }}>
        {HEAD.map((h, i) => (
          <div key={i} style={{ position: 'absolute', left: COLS[i] - 140, width: 400 }}>
            {h}
          </div>
        ))}
      </div>
      <Chip x={720} y={128} start={s(1, 0.5)} color={VIO} size={46}>
        <Tex tex={`d = 2 \\times (n ${MINUS} 5)`} size={46} color={VIO} />
      </Chip>
      {ROWS.map((r, i) => {
        const st = s(i + 2, 0.12);
        const p = ease(f, st, 12);
        return (
          <div key={i} style={{ position: 'absolute', left: 120, top: Y0 + i * DY, width: 1680, height: 70, borderRadius: 20, background: r.ok ? 'rgba(33,196,93,0.16)' : C.card, border: r.ok ? `5px solid ${OK}` : r.amber ? `5px solid ${AMBER}` : '5px solid transparent', opacity: p * (r.grey ? 0.55 : 1), transform: `translateY(${(1 - p) * 16}px)`, fontSize: 52, fontWeight: 800, color: r.grey ? C.muted : INK, boxShadow: '0 4px 14px rgba(30,40,80,0.06)' }}>
            {r.cells.map((c, j) => (
              <div key={j} style={{ position: 'absolute', left: COLS[j] - 120, top: 4, whiteSpace: 'nowrap', color: j === 1 ? GREEN : undefined }}>
                {c}
              </div>
            ))}
            <div style={{ position: 'absolute', left: COLS[5] - 120, top: 4, fontSize: 52, fontWeight: 900, color: r.ok ? OK : r.grey ? RED : RED, whiteSpace: 'nowrap' }}>
              {r.grey ? '' : r.ok ? '✓' : '✗'}
            </div>
            {r.grey && (
              <div style={{ position: 'absolute', left: 580 - 120, top: 4, fontSize: 46, fontWeight: 800, color: RED, whiteSpace: 'nowrap', opacity: ease(f, st + 8, 10) }}>can't send 5 home</div>
            )}
            {r.amber && (
              <div style={{ position: 'absolute', left: 1530 - 120, top: 8, fontSize: 40, fontWeight: 800, color: AMBER, whiteSpace: 'nowrap', opacity: ease(f, st + 10, 10) }}>so close</div>
            )}
          </div>
        );
      })}
      <Card x={300} y={690} w={1320} size={46} color={OK} start={s(7, 0.25)}>
        <div style={{ textAlign: 'center', fontWeight: 900 }}>Few choices + quick checks → test them</div>
      </Card>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const e = (i: number, t: number, d = 14) => ease(f, s(i, t), d);
  const ring = (i: number) => (i === 3 ? undefined : RED);
  const rowY = (k: number) => 290 + k * 86;
  const Tag: React.FC<{ y: number; start: number; letter: string; val: string }> = ({ y, start, letter, val }) => (
    <div style={{ position: 'absolute', left: 140, top: y, display: 'flex', alignItems: 'center', gap: 12, background: C.card, border: `5px solid ${RED}`, borderRadius: 16, padding: '2px 20px', fontSize: 50, fontWeight: 900, whiteSpace: 'nowrap', ...fadeUp(f, start, 10) }}>
      <span style={{ color: C.muted, fontSize: 36 }}>{letter}</span>
      {val}
    </div>
  );
  return (
    <>
      <ChoiceRow x={140} y={150} start={() => 4} ring={(i) => (f >= s(0, 0.45) ? ring(i) : undefined)} />
      <Tag y={rowY(0)} start={s(1, 0.1)} letter="A" val="4" />
      <TexRow x={380} y={rowY(0) - 6} tex={`9 ${MINUS} 5 = 4`} start={s(1, 0.4)} size={60} />
      <TextRow x={760} y={rowY(0) + 6} start={s(1, 0.6)} size={46} color={C.muted}>
        crew after 5 go home
      </TextRow>
      <Tag y={rowY(1)} start={s(2, 0.1)} letter="B" val="6" />
      <TexRow x={380} y={rowY(1) - 6} tex={`9 ${MINUS} 3 = 6`} start={s(2, 0.4)} size={60} />
      <TextRow x={760} y={rowY(1) + 6} start={s(2, 0.6)} size={46} color={C.muted}>
        crew after 3 go home
      </TextRow>
      <Tag y={rowY(2)} start={s(3, 0.1)} letter="C" val="8" />
      <TexRow x={380} y={rowY(2) - 6} tex="d = 8" start={s(3, 0.35)} size={60} />
      <TextRow x={640} y={rowY(2) + 6} start={s(3, 0.5)} size={46} color={C.muted}>
        days, not workers
      </TextRow>
      <Chip x={1100} y={rowY(2) + 2} start={s(3, 0.7)} color={AMBER} size={44} pad={22}>
        Read what's asked!
      </Chip>
      <Tag y={rowY(3)} start={s(4, 0.1)} letter="E" val="12" />
      <TexRow x={380} y={rowY(3) - 6} tex="12 \times 12 = 144" start={s(4, 0.72)} size={60} />
      <TexRow x={900} y={rowY(3) - 4} tex={`3 \\times 12 = 4 \\times 9`} start={s(4, 0.42)} size={48} color={C.muted} />
      <TextRow x={1330} y={rowY(3) + 6} start={s(4, 0.42)} size={40} color={C.muted}>
        (from clue 1)
      </TextRow>
      <Stage>
        <CK x={168} y={rowY(4) + 38} o={e(5, 0.5, 8)} s={30} />
        <XS x={168} y={rowY(5) + 38} o={e(6, 0.6, 8)} s={24} />
      </Stage>
      <TexRow x={380} y={rowY(4) - 6} tex="9 \times 16 = 144" start={s(5, 0.15)} size={60} />
      <TextRow x={900} y={rowY(4) + 6} start={s(5, 0.5)} size={46} color={OK}>
        passes clue 1
      </TextRow>
      <TexRow x={380} y={rowY(5) - 6} tex="7 \times 22 = 154 \ne 144" start={s(6, 0.2)} size={60} color={RED} />
      <Chip x={1340} y={rowY(5) + 2} start={s(6, 0.75)} color={AMBER} size={44} pad={22}>
        check BOTH clues
      </Chip>
    </>
  );
};

const VARIANT = (scene?: Scene) => {
  const m = (i: number, t: number) => (scene ? at(scene, i, t) : 9999);
  return (
    <>
      A crew builds a fence. <Mark on={m(0, 0.45)}>With 2 fewer workers, it takes 2 more days.</Mark>{' '}
      <Mark on={m(1, 0.05)}>With 6 fewer workers, it takes 12 more days.</Mark> <Mark on={m(1, 0.55)}>How many workers are in the crew?</Mark>
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => (
  <>
    <Card x={100} y={180} w={1020} size={46}>
      {VARIANT(scene)}
    </Card>
    <Stage>
      <Fence x={1180} y={560} k={0.8} o={1} />
    </Stage>
  </>
);

const Pause2: SceneComponent = ({ scene }) => <Pause scene={scene}>{VARIANT()}</Pause>;

const VAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const e = (i: number, t: number, d = 14) => ease(f, s(i, t), d);
  const second = f >= s(2, 0);
  return (
    <>
      <Stage>
        {!second ? (
          <Fig d={10} k={2} e={2} rect={1} lost={e(0, 0.25, 12)} slide={0} add={e(0, 0.5, 20)} labN={1} labD={1} labK={e(0, 0.4, 10)} labAdd={e(0, 0.7, 10)} kStr="2" eStr="2" restStr={`n ${MINUS} 2`} />
        ) : (
          <Fig d={12} k={6} e={12} rect={1} lost={e(2, 0.05, 12)} slide={0} add={e(2, 0.15, 24)} labN={1} labD={1} labK={e(2, 0.1, 10)} labAdd={e(2, 0.4, 10)} kStr="6" eStr="12" restStr={`n ${MINUS} 6`} />
        )}
      </Stage>
      <TexRow x={1000} y={150} tex={`2 \\times d = 2 \\times (n ${MINUS} 2)`} start={s(0, 0.8)} size={60} end={s(2, 0)} />
      <TexRow x={1000} y={240} tex={`d = n ${MINUS} 2`} start={s(1, 0.3)} size={60} end={s(4, 0)} />
      <TexRow x={1000} y={330} tex={`6 \\times d = 12 \\times (n ${MINUS} 6)`} start={s(2, 0.45)} size={60} end={s(4, 0)} />
      <TexRow x={1000} y={420} tex={`d = 2 \\times (n ${MINUS} 6)`} start={s(2, 0.8)} size={60} end={s(4, 0)} />
      <TexRow x={1000} y={510} tex={`n ${MINUS} 2 = 2n ${MINUS} 12`} start={s(3, 0.15)} size={60} end={s(4, 0)} />
      <TexRow x={1000} y={680} tex="n = 10" start={s(3, 0.8)} size={96} color={OK} />
      <Answer x={1700} y={420} value="10" start={s(3, 1) - 20} chime={CHIME} />
      <TexRow x={1000} y={150} tex={`d = 10 ${MINUS} 2 = 8`} start={s(4, 0.2)} size={60} />
      <TexRow x={1000} y={240} tex="10 \times 8 = 80" start={s(4, 0.6)} size={60} />
      <TexRow x={1000} y={330} tex="8 \times 10 = 80" start={s(5, 0.1)} size={60} />
      <TexRow x={1000} y={420} tex="4 \times 20 = 80" start={s(5, 0.5)} size={60} />
      <Stage>
        <CK x={1500} y={368} o={e(5, 0.3, 8)} s={28} />
        <CK x={1500} y={458} o={e(5, 0.7, 8)} s={28} />
      </Stage>
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const Row: React.FC<{ y: number; start: number; icon: React.ReactNode; children: React.ReactNode }> = ({ y, start, icon, children }) => (
    <div style={{ position: 'absolute', left: 140, top: y, width: 1640, background: C.card, borderRadius: 30, padding: '26px 40px', display: 'flex', alignItems: 'center', gap: 34, fontSize: 52, fontWeight: 800, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, start) }}>
      <svg width={200} height={110} viewBox="0 0 200 110">
        {icon}
      </svg>
      <div>{children}</div>
    </div>
  );
  return (
    <>
      <Row
        y={170}
        start={s(0, 0.2)}
        icon={
          <g>
            <rect x={20} y={15} width={160} height={80} fill={GREEN} fillOpacity={0.18} stroke={GREEN} strokeWidth={5} rx={4} />
          </g>
        }
      >
        Work = workers × days. It never changes.
      </Row>
      <Row
        y={340}
        start={s(1, 0.2)}
        icon={
          <g>
            <rect x={10} y={10} width={40} height={90} fill={RED} fillOpacity={0.22} stroke={RED} strokeWidth={5} />
            <text x={100} y={58} fontFamily={NUNITO} fontWeight={900} fontSize={60} textAnchor="middle" dominantBaseline="central" fill={INK}>
              =
            </text>
            <rect x={120} y={55} width={72} height={30} fill={VIO} fillOpacity={0.18} stroke={VIO} strokeWidth={5} />
          </g>
        }
      >
        Lost strip = added strip.
      </Row>
      <Row
        y={510}
        start={s(2, 0.2)}
        icon={
          <g>
            <CK x={100} y={55} s={42} />
          </g>
        }
      >
        One equation per clue, then solve. Check BOTH clues.
      </Row>
      <SignOff start={at(scene, 3, 0.1)} text="Keep building!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-rect': Sol1Rect,
  'sol1-solve': Sol1Solve,
  'sol1-check': Sol1Check,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the work rectangle with the strip leaving and the
// extra days on top, plus a crowd of hard-hats running off the edge. No 9, 8, 72, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['How big', 'is the', <span key="c" style={{ color: VIO }}>crew?</span>]}>
    <svg viewBox="0 0 660 660" style={{ width: '100%', height: '100%' }}>
      {range(2).flatMap((r) => range(11).map((i) => <Worker key={`${r}-${i}`} x={24 + i * 66 + r * 12} y={110 + r * 92} s={1.15} />))}
      <rect x={40} y={350} width={360} height={264} fill={GREEN} fillOpacity={0.15} stroke={GREEN} strokeWidth={7} rx={6} />
      <rect x={310} y={350} width={90} height={264} fill="none" stroke={RED} strokeWidth={6} strokeDasharray="14 10" />
      <rect x={440} y={350} width={90} height={264} fill={RED} fillOpacity={0.22} stroke={RED} strokeWidth={7} />
      <rect x={40} y={262} width={270} height={88} fill={VIO} fillOpacity={0.2} stroke={VIO} strokeWidth={7} />
      <text x={175} y={306} fontFamily={NUNITO} fontWeight={900} fontSize={52} fill={VIO} textAnchor="middle" dominantBaseline="central">
        +4 days
      </text>
      <text x={485} y={316} fontFamily={NUNITO} fontWeight={900} fontSize={46} fill={RED} textAnchor="middle" dominantBaseline="central">
        {MINUS}3 workers
      </text>
    </svg>
  </ThumbFrame>
);

export type { Scene };
