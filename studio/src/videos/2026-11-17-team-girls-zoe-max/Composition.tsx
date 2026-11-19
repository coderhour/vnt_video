import { staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { Tex } from '../../lib/Tex';
import { Answer, Confetti, Mark, Text } from '../../lib/ui';
import { SignOff } from '../../lib/Brand';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-11-17-team-girls-zoe-max';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

type P = [number, number];
const lerpP = (a: P, b: P, t: number): P => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
/** Position of a token that starts at `home` and slides to each target in turn (each move starts at its frame). */
const seq = (f: number, home: P, moves: [number, P][], dur = 14): P => {
  let cur = home;
  for (const [s, t] of moves) {
    const p = ease(f, s, dur);
    if (p <= 0) break;
    if (p < 1) return lerpP(cur, t, p);
    cur = t;
  }
  return cur;
};

// ---------- field geometry (px, before the field's own scale) ----------
const G = (i: number): P => [170 + 105 * i, 645];
const B = (i: number): P => [1160 + 105 * i, 645];
const TG = (i: number): P => [170 + 105 * i, 765];
const TB = (i: number): P => [1160 + 105 * i, 765];
const SLY = 480;
const SL = (j: number, n = 5): P => [960 - ((n - 1) * 55) + 110 * j, SLY];
const KIDS = ['g0', 'g1', 'g2', 'g3', 'g4', 'b0', 'b1', 'b2', 'b3', 'b4', 'b5'];
const home = (id: string): P => (id[0] === 'g' ? G(+id[1]) : B(+id[1]));
const NEVER = 1e9;

type KS = { p: P; s?: number; dim?: number; glow?: number; op?: number; tag?: number; ring?: string };
const baseKids = (over: Record<string, Partial<KS>> = {}): Record<string, KS> => {
  const o: Record<string, KS> = {};
  for (const id of KIDS) o[id] = { p: home(id), tag: 1, ...(over[id] ?? {}) };
  return o;
};

// ---------- a kid token ----------

const Kid: React.FC<{ x: number; y: number; girl: boolean; s?: number; dim?: number; glow?: number; op?: number; name?: string; star?: boolean; nameOp?: number; ring?: string; fs?: number }> = ({
  x, y, girl, s = 84, dim = 0, glow = 0, op = 1, name, star, nameOp = 1, ring, fs = 48,
}) => {
  const col = dim > 0.5 ? '#c6ccd9' : girl ? C.violet : C.primary;
  return (
    <g opacity={op * (dim > 0.5 ? 0.55 : 1)}>
      {glow > 0 && <circle cx={x} cy={y - 0.02 * s} r={0.66 * s} fill={C.amber} opacity={0.3 * glow} stroke={ring ?? C.amber} strokeWidth={5} strokeOpacity={glow} />}
      <circle cx={x} cy={y - 0.22 * s} r={0.2 * s} fill={col} />
      <path d={`M ${x - 0.36 * s} ${y + 0.4 * s} Q ${x - 0.36 * s} ${y + 0.02 * s} ${x} ${y + 0.02 * s} Q ${x + 0.36 * s} ${y + 0.02 * s} ${x + 0.36 * s} ${y + 0.4 * s} Z`} fill={col} />
      {star && <text x={x + 0.34 * s} y={y - 0.3 * s} fontSize={0.5 * s} fill={C.amber} fontFamily={NUNITO} fontWeight={900}>★</text>}
      {name && nameOp > 0 && (
        <text x={x} y={y - 0.42 * s - 12} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={fs} fill={C.ink} opacity={nameOp}>
          {name}
        </text>
      )}
    </g>
  );
};

type FieldProps = {
  k?: number; kids: Record<string, KS>; slots?: number; slotOp?: number; slotTint?: number; op?: number; panelOp?: number;
  trayG?: number; trayB?: number; labelG?: string; labelB?: string; labelOp?: number; behind?: React.ReactNode; front?: React.ReactNode; slotLabel?: boolean;
};

/** Two benches, the team slots, the sit-out trays and the kid tokens; scaled about the bottom centre (960, 810). */
const Field: React.FC<FieldProps> = ({ k = 0.85, kids, slots = 5, slotOp = 1, slotTint = 0, op = 1, panelOp = 1, trayG = 0, trayB = 0, labelG = '5 girls', labelB = '6 boys', labelOp = 1, behind, front, slotLabel = true }) => {
  const ls = 1 / k;
  return (
    <Stage>
      <g opacity={op} transform={`translate(960 810) scale(${k}) translate(-960 -810)`}>
        <g opacity={panelOp}>
          <rect x={110} y={545} width={540} height={160} rx={30} fill={C.violetSoft} />
          <rect x={1110} y={545} width={640} height={160} rx={30} fill={C.primarySoft} />
          <text x={650} y={528} textAnchor="end" fontFamily={NUNITO} fontWeight={900} fontSize={52 * Math.max(1, ls * 0.9)} fill={C.violet} opacity={labelOp}>{labelG}</text>
          <text x={1750} y={528} textAnchor="end" fontFamily={NUNITO} fontWeight={900} fontSize={52 * Math.max(1, ls * 0.9)} fill="#0a9a67" opacity={labelOp}>{labelB}</text>
        </g>
        {[trayG, trayB].map((o, i) =>
          o > 0 ? (
            <g key={i} opacity={o}>
              <rect x={i ? 1110 : 110} y={716} width={i ? 640 : 540} height={96} rx={24} fill="#eceef4" stroke="#c3c9d6" strokeWidth={4} strokeDasharray="12 10" />
              <text x={i ? 1735 : 635} y={800} textAnchor="end" fontFamily={NUNITO} fontWeight={800} fontSize={40} fill={C.muted}>sits out</text>
            </g>
          ) : null,
        )}
        {slotOp > 0 && (
          <g opacity={slotOp}>
            {range(slots).map((j) => {
              const [x, y] = SL(j, slots);
              return <rect key={j} x={x - 48} y={y - 48} width={96} height={96} rx={22} fill={j < slotTint ? C.violetSoft : 'none'} stroke={j < slotTint ? C.violet : '#c3c9d6'} strokeWidth={5} strokeDasharray="12 10" />;
            })}
            {slotLabel && (
              <text x={960} y={SLY - 62} textAnchor="middle" fontFamily={NUNITO} fontWeight={800} fontSize={52 * Math.max(1, ls * 0.9)} fill={C.muted}>
                team of {slots}
              </text>
            )}
          </g>
        )}
        {behind}
        {KIDS.map((id) => {
          const ks = kids[id];
          if (!ks) return null;
          const name = id === 'g0' ? 'Zoe' : id === 'b0' ? 'Max' : undefined;
          return <Kid key={id} x={ks.p[0]} y={ks.p[1]} girl={id[0] === 'g'} s={ks.s} dim={ks.dim} glow={ks.glow} op={ks.op} name={name} star={id === 'g0'} nameOp={ks.tag ?? 1} ring={ks.ring} fs={48 * ls} />;
        })}
        {front}
      </g>
    </Stage>
  );
};

const slotToKid = (p: P): P => p;

// ---------- small UI helpers ----------

const Card: React.FC<{ x: number; y: number; w: number; h: number; border?: string; style?: React.CSSProperties; children?: React.ReactNode }> = ({ x, y, w, h, border, style, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, background: C.card, borderRadius: 28, boxShadow: '0 8px 28px rgba(30,40,80,0.07)', border: border ? `6px solid ${border}` : undefined, boxSizing: 'border-box', ...style }}>{children}</div>
);

const Eq: React.FC<{ x: number; y: number; tex: string; start: number; end?: number; size?: number; color?: string; center?: boolean }> = ({ x, y, tex, start, end = NEVER, size = 60, color = C.ink, center }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (1 - ease(f, end, 8));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: center ? x - 700 : x, width: center ? 1400 : undefined, textAlign: center ? 'center' : undefined, top: y, whiteSpace: 'nowrap', transform: s.transform, opacity: o }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

/** Shows `pre` until `swap`, then `post` (a spoken result never shows before it is said). */
const Reveal: React.FC<{ x: number; y: number; pre: string; post: string; start: number; swap: number; size?: number; color?: string; postColor?: string }> = ({ x, y, pre, post, start, swap, size = 64, color = C.ink, postColor }) => {
  const f = useCurrentFrame();
  const a = ease(f, start, 12);
  const out = ease(f, swap, 5), b = ease(f, swap + 5, 6); // ponytail: fade out then in, no overlap of different-width texs
  return (
    <div style={{ position: 'absolute', left: x - 700, width: 1400, textAlign: 'center', top: y, whiteSpace: 'nowrap', opacity: a, transform: `translateY(${(1 - a) * 24}px)` }}>
      <div style={{ opacity: 1 - out }}><Tex tex={pre} size={size} color={color} /></div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 0, opacity: b }}><Tex tex={post} size={size} color={postColor ?? color} /></div>
    </div>
  );
};

const Tag: React.FC<{ x: number; y: number; w?: number; start: number; end?: number; color?: string; size?: number; align?: 'left' | 'center'; children: React.ReactNode }> = ({ x, y, w = 800, start, end = NEVER, color = C.ink, size = 50, align = 'center', children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start, 10);
  const o = (s.opacity as number) * (1 - ease(f, end, 8));
  if (o <= 0) return null;
  return <Text x={x} y={y} w={w} size={size} weight={900} color={color} align={align} style={{ transform: s.transform, opacity: o, whiteSpace: 'nowrap' }}>{children}</Text>;
};

const Cell: React.FC<{ x: number; y: number; w: number; h?: number; start: number; color?: string; border?: string; size?: number; strike?: number; flash?: number; op?: number; children: React.ReactNode }> = ({
  x, y, w, h = 62, start, color = C.ink, border = C.line, size = 54, strike = 0, flash = 0, op = 1, children,
}) => {
  const f = useCurrentFrame();
  const p = pop(f, start);
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - w / 2, top: y, width: w, height: h, borderRadius: 16, background: C.card, border: `5px solid ${flash > 0 ? C.amber : border}`, boxShadow: flash > 0 ? `0 0 0 8px rgba(245,159,10,${0.35 * flash})` : undefined, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, color, whiteSpace: 'nowrap', transform: `scale(${Math.min(1.04, p)})`, opacity: op }}>
      {children}
      {strike > 0 && <div style={{ position: 'absolute', left: 6, right: 6, top: '50%', height: 8, borderRadius: 4, background: C.red, transform: 'translateY(-50%)', opacity: strike }} />}
    </div>
  );
};

const CX = [380, 900, 1420];
const CCOL = [C.violet, C.blue, C.amber];
const HEADS = ['3 girls + 2 boys', '4 girls + 1 boy', '5 girls + 0 boys'];

/** Case header chip; `lit` 0..1 fills it with the column colour. */
const Head: React.FC<{ i: number; y: number; start: number; lit?: number; text?: string; h?: number; size?: number; cross?: number; x?: number; w?: number; color?: string }> = ({ i, y, start, lit = 0, text, h = 70, size = 44, cross = 0, x, w = 450, color }) => {
  const f = useCurrentFrame();
  const col = color ?? CCOL[i];
  return (
    <div style={{ position: 'absolute', left: (x ?? CX[i]) - w / 2, top: y, width: w, height: h, borderRadius: 999, boxSizing: 'border-box', background: lit > 0.5 ? col : C.card, border: `5px solid ${col}`, color: lit > 0.5 ? '#fff' : col, fontSize: size, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap', ...fadeUp(f, start, 12) }}>
      {text ?? HEADS[i]}
      {cross > 0 && <div style={{ position: 'absolute', left: 18, right: 18, top: '50%', height: 8, borderRadius: 4, background: C.red, transform: 'translateY(-50%)', opacity: cross }} />}
    </div>
  );
};

const RowLabel: React.FC<{ y: number; start: number; color?: string; children: string; h?: number }> = ({ y, start, color = C.muted, children, h = 62 }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: 30, width: 120, textAlign: 'right', top: y, height: h, lineHeight: `${h}px`, fontSize: 44, fontWeight: 900, color, ...fadeUp(f, start, 10) }}>{children}</div>;
};

const Q5 = (
  <>
    A team of <Mark on={NEVER}>5</Mark> is chosen from 6 boys and 5 girls. The team must have more girls than boys. Zoe (a girl) and Max (a boy) will not both be on the team. How many teams are possible?
  </>
);

const CHOICES = ['146', '147', '151', '177', '181'];
/** Answer chips, 56 px. `lit(i)` 0..1, `color(i)` outline when lit, `show(i)` start frame. */
const ChoiceRow: React.FC<{ x: number; y: number; show: (i: number) => number; lit?: (i: number) => number; color?: (i: number) => string; dimOthers?: boolean }> = ({ x, y, show, lit = () => 0, color = () => C.primary }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20 }}>
      {CHOICES.map((c, i) => {
        const l = lit(i);
        return (
          <div key={i} style={{ ...fadeUp(f, show(i), 10), background: l > 0.5 ? color(i) : C.card, color: l > 0.5 ? '#fff' : C.ink, border: `5px solid ${l > 0.5 ? color(i) : C.line}`, borderRadius: 20, padding: '8px 26px', fontSize: 56, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}>
            <span style={{ opacity: 0.6, fontSize: 44, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

const QCard: React.FC<{ x: number; y: number; w: number; h: number; size?: number; children: React.ReactNode; start?: number }> = ({ x, y, w, h, size = 46, children, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <Card x={x} y={y} w={w} h={h} style={fadeUp(f, start)}>
      <div style={{ position: 'absolute', left: 44, right: 44, top: 28, fontSize: size, fontWeight: 600, lineHeight: 1.4 }}>{children}</div>
    </Card>
  );
};

// ---------- red "not both" link ----------
const Link: React.FC<{ a: P; b: P; op?: number; cross?: boolean; dashed?: boolean; bend?: number }> = ({ a, b, op = 1, cross = true, dashed = false, bend = 0 }) => {
  if (op <= 0) return null;
  const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2 - bend;
  const cx = (a[0] + b[0]) / 2, cy = (a[1] + b[1]) / 2 - 2 * bend;
  return (
    <g opacity={op}>
      <path d={`M ${a[0]} ${a[1]} Q ${cx} ${cy} ${b[0]} ${b[1]}`} stroke={C.red} strokeWidth={12} fill="none" strokeLinecap="round" strokeDasharray={dashed ? '4 22' : undefined} />
      {cross && (
        <g stroke={C.red} strokeWidth={11} strokeLinecap="round">
          <line x1={mx - 24} y1={my - 24} x2={mx + 24} y2={my + 24} />
          <line x1={mx + 24} y1={my - 24} x2={mx - 24} y2={my + 24} />
        </g>
      )}
    </g>
  );
};

// ============================ scenes ============================

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = at(scene, 0, 0.5);
  const e = ease(f, t, 12);
  const kids = baseKids({ g0: { glow: e, ring: C.red, tag: e }, b0: { glow: e, ring: C.red, tag: e } });
  return (
    <>
      <Field k={1} kids={kids} slotLabel labelOp={1}
        behind={<Link a={[170, 700]} b={[1160, 700]} op={e} dashed bend={-100} />} />
      <div style={{ position: 'absolute', left: 1300, top: 175, width: 300, textAlign: 'center', ...fadeUp(f, 0) }}>
        <svg width={150} height={190} viewBox="0 0 150 190" style={{ display: 'block', margin: '0 auto' }}>
          <rect x={14} y={22} width={122} height={160} rx={16} fill={C.card} stroke={C.muted} strokeWidth={7} />
          <rect x={46} y={6} width={58} height={30} rx={10} fill={C.muted} />
          {[70, 100, 130].map((y) => <line key={y} x1={38} y1={y} x2={112} y2={y} stroke={C.line} strokeWidth={8} strokeLinecap="round" />)}
        </svg>
        <div style={{ fontSize: 52, fontWeight: 900, color: C.muted }}>Coach</div>
      </div>
      <Tag x={665} y={712} w={500} start={t + 6} color={C.red} size={56}>not both!</Tag>
    </>
  );
};

const QUESTION_TEXT = (a: number[]) => (
  <>
    A team of <Mark on={a[0]}>5</Mark> is chosen from <Mark on={a[1]}>6 boys</Mark> and <Mark on={a[2]}>5 girls</Mark>. The team must have <Mark on={a[3]}>more girls than boys</Mark>. Zoe (a girl) and Max (a boy) will <Mark on={a[4]}>not both</Mark> be on the team. How many teams are possible?
  </>
);

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const kids = baseKids({ g0: { tag: ease(f, 0, 10) }, b0: { tag: ease(f, 0, 10) } });
  return (
    <>
      <QCard x={120} y={150} w={1680} h={245} size={46}>
        {QUESTION_TEXT([at(scene, 1, 0.2), at(scene, 1, 0.55), at(scene, 1, 0.8), at(scene, 2, 0.1), at(scene, 2, 0.6)])}
      </QCard>
      <Field k={0.72} kids={kids} slotLabel={false} />
      <ChoiceRow x={190} y={415} show={(i) => at(scene, 3, 0.32 + 0.12 * i)} />
    </>
  );
};

const MiniTeam: React.FC<{ x: number; y: number; start: number; zoe: boolean; max: boolean; bad?: boolean }> = ({ x, y, start, zoe, max, bad }) => {
  const f = useCurrentFrame();
  const col = bad ? C.red : C.green;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 380, height: 230, background: C.card, borderRadius: 26, border: `6px solid ${col}`, boxSizing: 'border-box', boxShadow: '0 8px 24px rgba(30,40,80,0.08)', ...fadeUp(f, start, 12) }}>
      <svg width={368} height={218} viewBox="0 0 368 218">
        <Kid x={100} y={110} girl s={96} dim={zoe ? 0 : 1} name="Zoe" fs={48} />
        <Kid x={268} y={110} girl={false} s={96} dim={max ? 0 : 1} name="Max" fs={48} />
        {bad ? (
          <g stroke={C.red} strokeWidth={12} strokeLinecap="round"><line x1={168} y1={110} x2={200} y2={110} /></g>
        ) : null}
        <g transform="translate(184 188)">
          {bad ? (
            <g stroke={C.red} strokeWidth={10} strokeLinecap="round"><line x1={-14} y1={-14} x2={14} y2={14} /><line x1={14} y1={-14} x2={-14} y2={14} /></g>
          ) : (
            <path d="M -16 0 L -4 12 L 18 -14" stroke={C.green} strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          )}
        </g>
      </svg>
    </div>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1, 0);
  const L2 = at(scene, 2, 0);
    const moves = (id: string, slot: number): [number, P][] => [[at(scene, 2, 0.05), SL(slot)]];
  const team = ['g1', 'g2', 'g3', 'b1', 'b2'];
  const shuf = (id: string, i: number) => {
    const order2 = ['b1', 'g1', 'g2', 'b2', 'g3'];
    const order3 = ['g2', 'b2', 'g3', 'b1', 'g1'];
    return seq(f, home(id), [...moves(id, i), [at(scene, 2, 0.4), SL(order2.indexOf(id))], [at(scene, 2, 0.62), SL(order3.indexOf(id))]]);
  };
  const kids = baseKids();
  team.forEach((id, i) => (kids[id] = { p: shuf(id, i), tag: 1 }));
  return (
    <>
      <Field kids={kids} slotTint={ease(f, at(scene, 0, 0.15), 10) > 0.5 && f < L2 ? 3 : 0} />
      <Tag x={820} y={345} w={380} start={at(scene, 0, 0.1)} end={L1} color={C.violet} size={50}>5 players</Tag>
      <Tag x={1150} y={345} w={560} start={at(scene, 0, 0.45)} end={L1} color={C.violet} size={50}>at least 3 girls</Tag>
      <div style={{ opacity: f >= L1 ? 1 - ease(f, L2, 8) : 0 }}>
        <MiniTeam x={120} y={165} start={at(scene, 1, 0.05)} zoe max={false} />
        <MiniTeam x={540} y={165} start={at(scene, 1, 0.3)} zoe={false} max />
        <MiniTeam x={960} y={165} start={at(scene, 1, 0.5)} zoe={false} max={false} />
        <MiniTeam x={1380} y={165} start={at(scene, 1, 0.75)} zoe max bad />
      </div>
      <Tag x={960} y={345} w={700} start={at(scene, 2, 0.7)} color={C.green} size={56}>same team!</Tag>
      <Card x={540} y={175} w={840} h={110} border={C.green} style={{ opacity: ease(f, at(scene, 2, 0.55), 12), display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 62, fontWeight: 900 }}>Count the teams</Card>
    </>
  );
};

const makePause = (variant: boolean): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      {variant ? (
        <QCard x={110} y={150} w={1150} h={330} size={46}>
          A team of <Mark on={0}>4</Mark> is chosen from 6 boys and 5 girls. The team must have more girls than boys. Zoe and Max will not both be on the team. How many teams are possible?
        </QCard>
      ) : (
        <>
          <QCard x={110} y={150} w={1150} h={350} size={46}>{Q5}</QCard>
          <ChoiceRow x={110} y={535} show={() => 0} />
        </>
      )}
      <Countdown scene={scene} seconds={5} x={1560} y={470} tick={TICK} />
      <div style={{ opacity: ease(f, 0, 10) }} />
    </>
  );
};

// ---------- solution 1 ----------

const TABLE_Y = { head: 150, a: 235, b: 305, box: 378 };

const Sol1Cases: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const tagFade = 1 - ease(f, L(0, 0.35), 10);
  const fieldOut = 1 - ease(f, L(7, 0.05), 10);
  const lit = (i: number) => {
    const marks = [L(1, 0.25), L(1, 0.55), L(1, 0.8)];
    const ends = [L(1, 0.55), L(1, 0.8), L(2)];
    return f >= marks[i] && f < ends[i] ? 1 : f >= L(2) && i === 0 && f < L(5) ? 1 : f >= L(5) && i === 1 && f < L(6) ? 1 : f >= L(6) && i === 2 ? 1 : 0;
  };
  const kids = baseKids({ g0: { tag: tagFade }, b0: { tag: tagFade } });
  // girls: g0..g2 rise at L2, g3,g4 sit out; back at L3 (g4 then g3 sit out), L5: g2 sits out; L6: all rise
  const girl = (i: number): P => {
    const h = G(i);
    if (i <= 2) return seq(f, h, [[L(2, 0.35), SL(i)], [L(3, 0.02), h], [L(5, 0.05), h], [L(6, 0.15), SL(i)]]);
    if (i === 3) return seq(f, h, [[L(2, 0.35), TG(0)], [L(3, 0.02), h], [L(3, 0.62), TG(1)], [L(5, 0.05), h], [L(6, 0.15), SL(3)]]);
    return seq(f, h, [[L(2, 0.35), TG(1)], [L(3, 0.02), h], [L(3, 0.45), TG(0)], [L(5, 0.05), h], [L(6, 0.15), SL(4)]]);
  };
  // L5: girl g2 slides to the tray (after all five glow)
  const g2: P = seq(f, G(2), [[L(2, 0.35), SL(2)], [L(3, 0.02), G(2)], [L(5, 0.4), TG(0)], [L(6, 0.15), SL(2)]]);
  const glowG = (i: number) => (f >= L(3, 0.2) && f < L(3, 0.45) ? 1 : f >= L(3, 0.45) && f < L(3, 0.62) && i < 4 ? 1 : f >= L(5, 0.15) && f < L(5, 0.4) ? 1 : 0);
  for (let i = 0; i < 5; i++) kids[`g${i}`] = { ...kids[`g${i}`], p: i === 2 ? g2 : girl(i), glow: glowG(i) };
  // swap of the two sit-outs at the end of L3
  const sw = ease(f, L(3, 0.85), 10);
  if (sw > 0 && f < L(5, 0.05)) {
    kids.g3.p = lerpP(TG(1), TG(0), sw);
    kids.g4.p = lerpP(TG(0), TG(1), sw);
  }
  // boys: L4 two sit out (b5,b4); L5 one rises (b3 lifts); L6 boys grey out
  const boyDim = ease(f, L(6, 0.1), 10);
  const lift = ease(f, L(5, 0.6), 10);
  for (let i = 0; i < 6; i++) {
    let p = B(i);
    if (i === 5) p = seq(f, B(5), [[L(4, 0.1), TB(0)], [L(5, 0.05), B(5)]]);
    if (i === 4) p = seq(f, B(4), [[L(4, 0.25), TB(1)], [L(5, 0.05), B(4)]]);
    if (i === 3) p = [B(3)[0], B(3)[1] - 40 * lift];
    kids[`b${i}`] = { ...kids[`b${i}`], p, dim: boyDim, glow: i === 3 ? lift : 0 };
  }
  const trayGo = ease(f, L(2, 0.3), 8) * (1 - ease(f, L(6, 0.1), 8));
  const trayBo = ease(f, L(4, 0.05), 8) * (1 - ease(f, L(5, 0.05), 8));
  const slotOp = f < L(3, 0.0) ? ease(f, L(2, 0.2), 8) : ease(f, L(6, 0.1), 10);
  const hd = [L(0, 0.55), L(0, 0.7), L(0, 0.85)];
  return (
    <>
      <Tag x={960} y={400} w={900} start={L(0, 0.3)} end={L(1)} color={C.muted} size={48}>ignore Zoe and Max for now</Tag>
      {range(3).map((i) => <Head key={i} i={i} y={TABLE_Y.head} start={hd[i]} lit={lit(i)} />)}
      <div style={{ opacity: fieldOut }}>
        <Field kids={kids} slotOp={slotOp} trayG={trayGo} trayB={trayBo} slotLabel={false} />
        <Tag x={1560} y={440} w={620} start={L(2, 0.5)} end={L(3, 0.0)} color={C.violet} size={46}>3 play = 2 sit out</Tag>
        <Eq x={960} y={470} center tex="(5 \times 4) \div 2 = 10" start={L(3, 0.68)} end={L(4, 0.0)} size={58} />
        <Tag x={1480} y={440} w={480} start={L(3, 0.86)} end={L(4)} color={C.violet} size={46}>same pair</Tag>
        <Eq x={960} y={462} center tex="(6 \times 5) \div 2 = 15" start={L(4, 0.3)} end={L(5, 0.0)} size={56} />
        <Eq x={960} y={535} center tex="10 \times 15 = 150" start={L(4, 0.6)} end={L(5, 0.0)} size={56} />
        <Eq x={960} y={480} center tex="5 \times 6 = 30" start={L(5, 0.78)} end={L(6)} size={58} />
      </div>
      <Cell x={CX[0]} y={TABLE_Y.a} w={420} start={L(3, 0.95)} color={C.violet} border={C.violet}>girls: 10</Cell>
      <Cell x={CX[0]} y={TABLE_Y.b} w={420} start={L(4, 0.45)} color={C.violet} border={C.violet}>boys: 15</Cell>
      <Cell x={CX[0]} y={TABLE_Y.box} w={260} h={70} start={L(4, 0.85)} border={C.violet} size={60}>150</Cell>
      <Cell x={CX[1]} y={TABLE_Y.a} w={420} start={L(5, 0.3)} color={C.blue} border={C.blue}>girls: 5</Cell>
      <Cell x={CX[1]} y={TABLE_Y.b} w={420} start={L(5, 0.55)} color={C.blue} border={C.blue}>boys: 6</Cell>
      <Cell x={CX[1]} y={TABLE_Y.box} w={260} h={70} start={L(5, 0.9)} border={C.blue} size={60}>30</Cell>
      <Cell x={CX[2]} y={TABLE_Y.box} w={260} h={70} start={L(6, 0.8)} border={C.amber} size={60}>1</Cell>
      <Reveal x={960} y={520} pre="150 + 30 + 1 = \;?" post="150 + 30 + 1 = 181" start={L(7, 0.3)} swap={L(7, 0.72)} size={84} />
      <Tag x={960} y={650} w={1200} start={L(7, 0.5)} color={C.violet} size={54}>teams with more girls</Tag>
    </>
  );
};

const Sol1Both: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const fieldOut = 1 - ease(f, L(6, 0.35), 10);
  const tagIn = ease(f, 0, 10);
  const kids = baseKids({ g0: { tag: tagIn }, b0: { tag: tagIn } });
  const zoe: P = seq(f, G(0), [[L(0, 0.35), SL(0)]]);
  const max: P = seq(f, B(0), [[L(0, 0.5), SL(4)], [L(5, 0.1), B(0)]]);
  kids.g0 = { ...kids.g0, p: zoe, glow: f >= L(1, 0.05) && f < L(2) ? 1 : 0 };
  kids.b0 = { ...kids.b0, p: max, dim: ease(f, L(5, 0.1), 8) };
  kids.g1 = { ...kids.g1, p: seq(f, G(1), [[L(1, 0.25), SL(1)]]) };
  kids.g2 = { ...kids.g2, p: seq(f, G(2), [[L(1, 0.35), SL(2)]]) };
  kids.g3 = { ...kids.g3, p: seq(f, G(3), [[L(3, 0.45), SL(3)]]) };
  kids.g4 = { ...kids.g4, p: seq(f, G(4), [[L(4, 0.3), TG(0)], [L(5, 0.1), SL(4)]]) };
  kids.b1 = { ...kids.b1, p: seq(f, B(1), [[L(2, 0.25), SL(3)], [L(3, 0.05), B(1)]]), dim: ease(f, L(5, 0.1), 8) };
  for (const id of ['b2', 'b3', 'b4', 'b5']) kids[id] = { ...kids[id], dim: ease(f, L(5, 0.1), 8) };
  const lk = ease(f, L(0, 0.55), 10) * (1 - ease(f, L(5, 0.1), 8));
  const max5 = f < L(3) ? SL(4) : SL(4);
  const fl = fieldOut;
  const chipLit = ease(f, L(6, 0.95), 4);
  return (
    <>
      {range(3).map((i) => <Head key={i} i={i} y={150} start={0} h={62} size={42} />)}
      <RowLabel y={225} start={0}>all</RowLabel>
      <RowLabel y={295} start={L(0, 0.7)} color={C.red}>bad</RowLabel>
      {[150, 30, 1].map((v, i) => <Cell key={i} x={CX[i]} y={225} w={260} h={62} start={0} border={CCOL[i]}>{v}</Cell>)}
      <div style={{ position: 'absolute', left: CX[2] + 150, top: 225, height: 62, display: 'flex', alignItems: 'center', fontSize: 50, fontWeight: 900, color: C.ink }}>= 181</div>
      <Cell x={CX[0]} y={295} w={260} h={62} start={L(2, 0.85)} color={C.red} border={C.red}>30</Cell>
      <Cell x={CX[1]} y={295} w={260} h={62} start={L(4, 0.85)} color={C.red} border={C.red}>4</Cell>
      <Cell x={CX[2]} y={295} w={260} h={62} start={L(5, 0.55)} color={C.red} border={C.red}>0</Cell>
      <div style={{ opacity: fl }}>
        <Field kids={kids} slotLabel={false} trayG={ease(f, L(4, 0.25), 8) * (1 - ease(f, L(5, 0.1), 8))} labelG={f >= L(1, 0.1) && f < L(3) ? 'other 4' : '5 girls'} labelB={f >= L(2, 0.1) && f < L(3) ? 'other 5' : '6 boys'}
          behind={<Link a={[SL(0)[0], SLY + 56]} b={[SL(4)[0], SLY + 56]} op={lk} bend={0} />} />
        <Tag x={SL(2)[0] * 0 + 960} y={415} w={400} start={L(0, 0.6)} end={L(1)} color={C.red} size={50}>both</Tag>
        <Eq x={960} y={365} center tex="(4 \times 3) \div 2 = 6" start={L(1, 0.65)} end={L(2, 0.25)} color={C.red} size={56} />
        <Eq x={660} y={365} center tex="(4 \times 3) \div 2 = 6" start={L(2, 0.25)} end={L(3)} color={C.red} size={56} />
        <Eq x={1240} y={365} center tex="6 \times 5 = 30" start={L(2, 0.55)} end={L(3)} color={C.red} size={56} />
        <Tag x={960} y={365} w={700} start={L(3, 0.4)} end={L(4)} color={C.red} size={50}>must be Max</Tag>
        <Tag x={960} y={365} w={800} start={L(4, 0.5)} end={L(5)} color={C.red} size={50}>3 of 4 = 1 sits out</Tag>
        <Eq x={960} y={365} center tex="30 + 4 = 34" start={L(5, 0.65)} end={L(6, 0.3)} color={C.red} size={58} />
      </div>
      <Reveal x={960} y={365} pre="181 - 34 = \;?" post="181 - 34 = 147" start={L(6, 0.3)} swap={L(6, 0.88)} size={66} postColor={C.green} />
      <Confetti x={960} y={600} start={L(6, 0.9)} seed={31} />
      <Answer x={960} y={610} value="147" chime={CHIME} start={L(6, 0.9)} />
      <div style={{ position: 'absolute', left: 740, top: 760, opacity: ease(f, L(6, 0.9), 8) }}>
        <div style={{ background: chipLit > 0.5 ? C.green : C.card, color: chipLit > 0.5 ? '#fff' : C.ink, border: `5px solid ${chipLit > 0.5 ? C.green : C.line}`, borderRadius: 20, padding: '8px 36px', fontSize: 56, fontWeight: 900 }}>
          <span style={{ opacity: 0.6, fontSize: 44, marginRight: 12 }}>B</span>147
        </div>
      </div>
      <div style={{ display: 'none' }}>{String(max5)}</div>
    </>
  );
};

// ---------- solution 2 ----------

const LX = [230, 510, 790];
const RX = [1130, 1410, 1690];
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const maxOut = ease(f, L(1, 0.1), 10) * (1 - ease(f, L(5, 0.05), 10));
  const fieldOut = 1 - ease(f, L(8, 0.3), 10);
  const kids = baseKids();
  kids.b0 = { ...kids.b0, dim: maxOut, glow: ease(f, L(5, 0.3), 10), tag: 1 };
  kids.g0 = { ...kids.g0, dim: ease(f, L(5, 0.2), 8) * (1 - 0), glow: f >= L(1, 0.5) && f < L(5) ? 1 : 0 };
  kids.g4 = { ...kids.g4, p: seq(f, G(4), [[L(3, 0.25), TG(0)], [L(4, 0.05), G(4)], [L(6, 0.15), TG(0)]]) };
  kids.b3 = { ...kids.b3, p: [B(3)[0], B(3)[1] - 40 * ease(f, L(6, 0.6), 10)], glow: ease(f, L(6, 0.6), 10) };
  const lab = f >= L(5, 0.15) ? '4 girls left' : '5 girls';
  const trayG = f >= L(3, 0.25) && f < L(4, 0.05) ? 1 : f >= L(6, 0.15) ? 1 : 0;
  const lit = (a: number, b: number) => (f >= a && f < b ? 1 : 0);
  return (
    <>
      <div style={{ opacity: ease(f, L(0, 0.25), 10) }}>
        <svg width={1920} height={260} viewBox="0 0 1920 260" style={{ position: 'absolute', left: 0, top: 130 }}>
          <path d="M 930 90 Q 700 90 620 80" stroke={C.muted} strokeWidth={7} fill="none" strokeLinecap="round" />
          <path d="M 990 90 Q 1220 90 1300 80" stroke={C.muted} strokeWidth={7} fill="none" strokeLinecap="round" />
          <Kid x={960} y={95} girl={false} s={100} name="Max" fs={46} />
        </svg>
        <div style={{ position: 'absolute', left: 340, top: 168, width: 280, textAlign: 'center', fontSize: 54, fontWeight: 900, color: C.red, ...fadeUp(f, L(0, 0.4)) }}>Max out</div>
        <div style={{ position: 'absolute', left: 1300, top: 168, width: 280, textAlign: 'center', fontSize: 54, fontWeight: 900, color: C.primary, ...fadeUp(f, L(0, 0.55)) }}>Max in</div>
      </div>
      {/* left branch */}
      {range(3).map((i) => <Head key={`l${i}`} i={i} x={LX[i]} w={250} y={280} h={58} size={40} start={L(1, 0.5)} text={`${i + 3} girls`} lit={lit(L(2, 0.05), L(3)) * (i === 0 ? 1 : 0) + lit(L(3, 0.05), L(4)) * (i === 1 ? 1 : 0) + lit(L(4, 0.05), L(5)) * (i === 2 ? 1 : 0)} />)}
      <Cell x={LX[0]} y={345} w={230} start={L(2, 0.9)} border={C.violet} size={50}>100</Cell>
      <Cell x={LX[1]} y={345} w={230} start={L(3, 0.9)} border={C.blue} size={50}>25</Cell>
      <Cell x={LX[2]} y={345} w={230} start={L(4, 0.2)} border={C.amber} size={50}>1</Cell>
      <Eq x={115} y={412} tex="3\text{ girls: }10" start={L(2, 0.1)} end={L(3)} size={48} />
      <Eq x={115} y={472} tex="2\text{ of 5 boys: }(5 \times 4) \div 2 = 10" start={L(2, 0.4)} end={L(3)} size={48} />
      <Eq x={540} y={412} tex="10 \times 10 = 100" start={L(2, 0.75)} end={L(3)} size={48} />
      <Eq x={115} y={412} tex="4\text{ girls: }5" start={L(3, 0.15)} end={L(4)} size={48} />
      <Eq x={115} y={472} tex="1\text{ of the 5 boys: }5" start={L(3, 0.45)} end={L(4)} size={48} />
      <Eq x={640} y={412} tex="5 \times 5 = 25" start={L(3, 0.8)} end={L(4)} size={48} />
      <Eq x={115} y={430} tex="100 + 25 + 1 = 126" start={L(4, 0.4)} size={56} color={C.violet} />
      {/* right branch */}
      {range(3).map((i) => <Head key={`r${i}`} i={i} x={RX[i]} w={250} y={280} h={58} size={40} start={L(5, 0.5)} text={`${i + 3} girls`} lit={lit(L(6, 0.05), L(7, 0.1)) * (i === 0 ? 1 : 0) + lit(L(7, 0.1), L(8)) * (i === 1 ? 1 : 0)} />)}
      <Cell x={RX[0]} y={345} w={230} start={L(7, 0.4)} border={C.violet} size={50}>20</Cell>
      <Cell x={RX[1]} y={345} w={230} start={L(7, 0.65)} border={C.blue} size={50}>1</Cell>
      <Cell x={RX[2]} y={345} w={230} start={L(7, 0.8)} border={C.red} color={C.muted} size={40} strike={ease(f, L(7, 0.82), 8)}>no Max</Cell>
      <Eq x={1010} y={412} tex="3\text{ of 4 girls: }4" start={L(6, 0.2)} end={L(7)} size={48} />
      <Eq x={1010} y={472} tex="1\text{ of 5 boys: }5" start={L(6, 0.6)} end={L(7)} size={48} />
      <Eq x={1010} y={430} tex="4 \times 5 = 20" start={L(7, 0.1)} end={L(8)} size={52} />
      <Tag x={1650} y={412} w={420} start={L(7, 0.82)} color={C.red} size={40}>no room for Max</Tag>
      <Eq x={1010} y={472} tex="20 + 1 = 21" start={L(8, 0.15)} size={56} color={C.primary} />
      <div style={{ opacity: fieldOut }}>
        <Field kids={kids} slotOp={0} trayG={trayG} labelG={lab} labelB={f >= L(1, 0.1) && f < L(5, 0.05) ? '5 boys' : '6 boys'} />
        <Tag x={880} y={615} w={400} start={L(1, 0.7)} end={L(5)} color={C.green} size={46}>Zoe is welcome!</Tag>
      </div>
      <Reveal x={960} y={565} pre="21 + 126 = \;?" post="21 + 126 = 147" start={L(8, 0.35)} swap={L(8, 0.78)} size={80} postColor={C.green} />
      <Card x={380} y={680} w={1160} h={120} border={C.green} style={{ opacity: ease(f, L(9, 0.35), 12), display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900 }}>
        One yes/no question splits the problem
      </Card>
    </>
  );
};

// ---------- traps ----------

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const litIdx = f >= L(4) ? 0 : f >= L(3) ? 3 : f >= L(1) ? 2 : f >= L(0) ? 4 : -1;
  const lit = (i: number) => (i === litIdx || (i === 1 && false) ? 1 : 0);
  const colr = (i: number) => (i === 1 ? C.green : C.red);
  const dimBad = ease(f, L(0, 0.3), 10) * (1 - ease(f, L(1, 0.0), 10));
  const cellOp = (row: 'a' | 'b', i: number) => {
    if (row === 'a') return 1;
    if (f < L(1)) return 1 - 0.7 * dimBad;
    if (f < L(2)) return i === 0 ? 1 : 0.3;
    if (f < L(3)) return i === 0 ? 1 : 0.3;
    if (f < L(4)) return i === 1 ? 1 : 0.3;
    return 1;
  };
  const flash = (i: number) => (f >= L(2, 0.5) && f < L(3) && i === 1 ? 1 : f >= L(3, 0.5) && f < L(4) && i === 0 ? 1 : f >= L(5, 0.3) && (i === 1) ? 1 : 0);
  const struck = ease(f, L(4, 0.3), 8) * (1 - ease(f, L(5), 8));
  const tiny = ease(f, L(5, 0.3), 10);
  return (
    <>
      <ChoiceRow x={190} y={150} show={() => 0} lit={lit} color={colr} />
      <div style={{ position: 'absolute', left: 190, top: 150, width: 1, height: 1 }} />
      {range(3).map((i) => <Head key={i} i={i} y={260} h={56} size={38} w={400} start={0} text={`${i + 3} girls`} x={[520, 960, 1400][i]} />)}
      <RowLabel y={330} start={0}>all</RowLabel>
      <RowLabel y={400} start={0} color={C.red}>bad</RowLabel>
      {[150, 30, 1].map((v, i) => (
        <Cell key={i} x={[520, 960, 1400][i]} y={330} w={240} h={62} start={0} border={CCOL[i]} strike={i === 2 ? struck : 0} flash={i === 2 ? tiny : 0}>{v}</Cell>
      ))}
      {[30, 4, 0].map((v, i) => (
        <Cell key={i} x={[520, 960, 1400][i]} y={400} w={240} h={62} start={0} border={C.red} color={C.red} op={cellOp('b', i)} flash={i === 1 ? Math.max(flash(1), tiny) : flash(0) * (i === 0 ? 1 : 0)}>{v}</Cell>
      ))}
      <Tag x={960} y={555} w={1300} start={L(0, 0.45)} end={L(1)} color={C.red} size={54}>forgot the rule</Tag>
      <Tag x={960} y={470} w={400} start={L(2, 0.5)} end={L(3)} color={C.amber} size={46}>missed</Tag>
      <Tag x={520} y={470} w={400} start={L(3, 0.5)} end={L(4)} color={C.amber} size={46}>missed</Tag>
      <Eq x={960} y={555} center tex="181 - 30 = 151" start={L(2, 0.05)} end={L(3)} size={64} color={C.red} />
      <Eq x={960} y={555} center tex="181 - 4 = 177" start={L(3, 0.35)} end={L(4)} size={64} color={C.red} />
      <Eq x={960} y={555} center tex="150 + 30 - 34 = 146" start={L(4, 0.5)} end={L(5)} size={64} color={C.red} />
      <Card x={210} y={620} w={1500} h={150} border={C.green} style={{ opacity: ease(f, L(5, 0.15), 12), display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', fontSize: 52, fontWeight: 900, lineHeight: 1.25, padding: '0 40px' }}>
        Check the rule in EVERY case, even the tiny ones.
      </Card>
    </>
  );
};

// ---------- variant ----------

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const kids = baseKids();
  return (
    <>
      <QCard x={120} y={150} w={1680} h={240} size={46}>
        A team of <Mark on={at(scene, 0, 0.45)}>4</Mark> is chosen from 6 boys and 5 girls. The team must have more girls than boys. Zoe and Max will not both be on the team. How many teams are possible?
      </QCard>
      <Field k={0.72} kids={kids} slots={4} />
      <div style={{ opacity: ease(f, 0, 6) * 0 }} />
    </>
  );
};

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const fieldOut = ease(f, L(2, 0.2), 10) * (1 - ease(f, L(4, 0.3), 10));
  const kids = baseKids();
  kids.g0 = { ...kids.g0, p: seq(f, G(0), [[L(3, 0.2), SL(0, 4)]]) };
  kids.g1 = { ...kids.g1, p: seq(f, G(1), [[L(3, 0.4), SL(1, 4)]]) };
  kids.g2 = { ...kids.g2, p: seq(f, G(2), [[L(3, 0.5), SL(2, 4)]]) };
  kids.b0 = { ...kids.b0, p: seq(f, B(0), [[L(2, 0.5), SL(3, 4)]]), glow: ease(f, L(2, 0.7), 10) };
  const lockT = ease(f, L(2, 0.5), 10);
  const lit = (i: number) => (i === 0 && f >= L(0, 0.1)) || (i === 1 && f >= L(0, 0.4) ? 1 : 0);
  return (
    <>
      <Head i={0} y={150} start={L(0, 0.1)} lit={1} text="3 girls + 1 boy" size={42} h={62} />
      <Head i={1} y={150} start={L(0, 0.4)} lit={1} text="4 girls + 0 boys" size={42} h={62} />
      <Head i={2} y={150} start={L(0, 0.7)} text="2 girls + 2 boys" size={42} h={62} color={C.red} cross={ease(f, L(0, 0.78), 8)} />
      <Tag x={CX[2]} y={225} w={440} start={L(0, 0.8)} color={C.red} size={44}>tie</Tag>
      <div style={{ display: 'none' }}>{String(lit(0))}</div>
      <RowLabel y={225} start={L(1, 0.1)}>all</RowLabel>
      <Cell x={CX[0]} y={225} w={380} start={L(1, 0.15)} border={C.violet} size={50}>
        <Tex tex="10 \times 6 = 60" size={50} />
      </Cell>
      <Cell x={CX[1]} y={225} w={380} start={L(1, 0.65)} border={C.blue} size={50}>5</Cell>
      <RowLabel y={297} start={L(2, 0.1)} color={C.red}>bad</RowLabel>
      <Cell x={CX[0]} y={297} w={380} start={L(3, 0.85)} border={C.red} color={C.red} size={50}>6</Cell>
      <Tag x={CX[0]} y={303} w={400} start={L(2, 0.5)} end={L(3, 0.8)} color={C.red} size={40}>Max is the only boy</Tag>
      <Cell x={CX[1]} y={297} w={380} start={L(2, 0.75)} border={C.green} color={C.green} size={44}>no boys: safe</Cell>
      <div style={{ opacity: fieldOut }}>
        <Field kids={kids} slots={4} slotLabel={false} />
      </div>
      <Eq x={960} y={372} center tex="60 + 5 = 65" start={L(1, 0.85)} end={L(2)} size={58} />
      <Eq x={960} y={372} center tex="(4 \times 3) \div 2 = 6" start={L(3, 0.7)} end={L(4)} size={58} color={C.red} />
      <Reveal x={960} y={372} pre="65 - 6 = \;?" post="65 - 6 = 59" start={L(4, 0.15)} swap={L(4, 0.8)} size={66} postColor={C.green} />
      <Confetti x={960} y={640} start={L(4, 0.9)} seed={47} />
      <Answer x={960} y={650} value="59" chime={CHIME} start={L(4, 0.9)} />
    </>
  );
};

// ---------- recap ----------

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Card x={160} y={190} w={1600} h={170} style={{ ...fadeUp(f, at(scene, 0, 0.05)), display: 'flex', alignItems: 'center', gap: 36, padding: '0 40px' }}>
        <svg width={230} height={110} viewBox="0 0 230 110">
          {range(3).map((i) => <rect key={i} x={6 + i * 76} y={14} width={64} height={82} rx={14} fill={CCOL[i]} opacity={0.85} />)}
        </svg>
        <div style={{ fontSize: 52, fontWeight: 800, lineHeight: 1.25 }}>Sort the teams into cases by how many girls, and count each case.</div>
      </Card>
      <Card x={160} y={440} w={1600} h={170} style={{ ...fadeUp(f, at(scene, 1, 0.05)), display: 'flex', alignItems: 'center', gap: 36, padding: '0 40px' }}>
        <svg width={230} height={110} viewBox="0 0 230 110">
          <Link a={[62, 62]} b={[168, 62]} bend={0} />
          <Kid x={50} y={62} girl s={76} fs={30} />
          <Kid x={180} y={62} girl={false} s={76} fs={30} />
        </svg>
        <div style={{ fontSize: 52, fontWeight: 800, lineHeight: 1.25 }}>Take away the teams with both of the forbidden pair, case by case.</div>
      </Card>
      <SignOff start={at(scene, 2, 0.1)} text="Pick your teams wisely!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(false),
  'sol1-cases': Sol1Cases,
  'sol1-both': Sol1Both,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: makePause(true),
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): a team of five with Zoe and Max linked by a red cross, no answer.
export const Thumb: React.FC = () => {
  const xs = range(5).map((i) => 70 + i * 135);
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Zoe + Max?', <span key="n" style={{ color: C.red }}>Not both!</span>]}>
      <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
        {range(5).map((i) => <Kid key={`tg${i}`} x={60 + i * 140} y={85} girl s={70} op={0.35} />)}
        {range(6).map((i) => <Kid key={`tb${i}`} x={45 + i * 118} y={575} girl={false} s={66} op={0.35} />)}
        {xs.map((x, i) => <rect key={i} x={x - 60} y={270} width={120} height={120} rx={26} fill="none" stroke="#c3c9d6" strokeWidth={6} strokeDasharray="14 12" />)}
        <path d={`M ${xs[0]} 215 Q ${(xs[0] + xs[3]) / 2} 70 ${xs[3]} 215`} stroke={C.red} strokeWidth={14} fill="none" strokeLinecap="round" strokeDasharray="4 24" />
        <g stroke={C.red} strokeWidth={14} strokeLinecap="round">
          <line x1={(xs[0] + xs[3]) / 2 - 28} y1={105} x2={(xs[0] + xs[3]) / 2 + 28} y2={161} />
          <line x1={(xs[0] + xs[3]) / 2 + 28} y1={105} x2={(xs[0] + xs[3]) / 2 - 28} y2={161} />
        </g>
        <Kid x={xs[0]} y={335} girl s={120} name="Zoe" star fs={56} />
        <Kid x={xs[1]} y={335} girl s={120} />
        <Kid x={xs[2]} y={335} girl s={120} />
        <Kid x={xs[3]} y={335} girl={false} s={120} name="Max" fs={56} />
        <Kid x={xs[4]} y={335} girl={false} s={120} />
      </svg>
    </ThumbFrame>
  );
};

void clamp;
void slotToKid;
export type { Scene };
