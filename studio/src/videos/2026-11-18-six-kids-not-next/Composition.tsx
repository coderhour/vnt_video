import { Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ease, fadeTo, fadeUp, pop, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { NUNITO } from '../../lib/fonts';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti, Text } from '../../lib/ui';

export const SLUG = '2026-11-18-six-kids-not-next';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const ORG = '#f59e0b';
const PUR = C.violet;
const RED = C.red;
const GRN = C.green;
const INK2 = '#6b7280';
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

// ---------- small UI ----------

const Answer: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sc = pop(f, start, fps);
  return (
    <>
      <Sequence from={start} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      {sc > 0 && (
        <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: C.green, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: value.length > 2 ? 88 : 120, fontWeight: 900, transform: `scale(${sc})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
          {value}
        </div>
      )}
    </>
  );
};

const Mark: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 18);
  return (
    <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone', fontWeight: p > 0 ? 800 : 600 }}>
      {children}
    </span>
  );
};

/** A name that takes its pair colour when it is read. */
const Nm: React.FC<{ on: number; c: string; children: React.ReactNode }> = ({ on, c, children }) => {
  const f = useCurrentFrame();
  return <span style={{ color: f >= on ? c : undefined, fontWeight: f >= on ? 900 : undefined }}>{children}</span>;
};

const Chip: React.FC<{ x: number; y: number; color?: string; fill?: string; size?: number; center?: boolean; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, color = C.ink, fill = C.card, size = 44, center, style, children }) => (
  <div style={{ position: 'absolute', left: center ? x - 900 : x, top: y, width: center ? 1800 : undefined, display: center ? 'flex' : undefined, justifyContent: 'center', pointerEvents: 'none' }}>
    <div style={{ background: fill, border: `5px solid ${color === C.ink ? C.line : color}`, color, borderRadius: 22, padding: '8px 26px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', ...style }}>
      {children}
    </div>
  </div>
);

const Mk: React.FC<{ ok: boolean; size?: number }> = ({ ok, size = 48 }) => (
  <svg width={size} height={size} viewBox="0 0 54 54" style={{ verticalAlign: 'middle' }}>
    <circle cx={27} cy={27} r={27} fill={ok ? GRN : RED} />
    {ok ? (
      <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    ) : (
      <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />
    )}
  </svg>
);

/** KaTeX row; `strike` 0..1 draws a red bar through the whole row. */
const Eq: React.FC<{ x: number; y: number; tex: string; start: number; size?: number; color?: string; center?: boolean; strike?: number; o?: number }> = ({ x, y, tex, start, size = 58, color = C.ink, center, strike = 0, o = 1 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: center ? 'translateX(-50%)' : undefined, opacity: o }}>
      <div style={{ ...fadeUp(f, start), position: 'relative', display: 'inline-block' }}>
        <Tex tex={tex} size={size} color={color} />
        {strike > 0 && <div style={{ position: 'absolute', left: -10, right: -10, top: '50%', height: 9, marginTop: -4, borderRadius: 5, background: RED, transformOrigin: 'left', transform: `scaleX(${strike})` }} />}
      </div>
    </div>
  );
};

/** A row that grows term by term: each step replaces the previous one (same left edge, same size). */
const Build: React.FC<{ x: number; y: number; size?: number; color?: string; center?: boolean; steps: { tex: string; at: number }[] }> = ({ x, y, size = 60, color = C.ink, center, steps }) => {
  const f = useCurrentFrame();
  const cur = [...steps].reverse().find((s) => f >= s.at);
  if (!cur) return null;
  const idx = steps.indexOf(cur);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: center ? 'translateX(-50%)' : undefined, ...(idx === 0 ? fadeUp(f, cur.at, 10) : {}) }}>
      <Tex tex={cur.tex} size={size} color={color} />
    </div>
  );
};

const TrapCard: React.FC<{ x: number; y: number; letter: string; value: string; start: number; w?: number }> = ({ x, y, letter, value, start, w = 400 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, border: `6px solid ${RED}`, borderRadius: 26, padding: '12px 28px', display: 'flex', alignItems: 'center', gap: 22, fontSize: 64, fontWeight: 900, boxShadow: '0 8px 30px rgba(239,67,67,0.16)', ...fadeUp(f, start) }}>
      <span style={{ color: C.muted, fontSize: 44 }}>{letter}</span>
      <span style={{ color: RED }}>{value}</span>
      <span style={{ marginLeft: 'auto' }}>
        <Mk ok={false} size={58} />
      </span>
    </div>
  );
};

// ---------- kids, slots, blocks ----------

type KC = { s: string; f: string };
const KCOL: Record<string, KC> = {
  A: { s: ORG, f: '#fdeccb' },
  B: { s: ORG, f: '#fdeccb' },
  C: { s: PUR, f: '#e4dfff' },
  D: { s: PUR, f: '#e4dfff' },
  E: { s: '#9aa1b0', f: '#eceef3' },
  F: { s: '#9aa1b0', f: '#eceef3' },
};

const Kid: React.FC<{ x: number; y: number; l: string; r?: number; o?: number; plain?: boolean; dy?: number; ring?: string; s?: number; grey?: boolean }> = ({ x, y, l, r = 55, o = 1, plain, dy = 0, ring, s = 1, grey }) => {
  if (o <= 0) return null;
  const k = grey ? KCOL.E : KCOL[l];
  return (
    <g opacity={o} transform={`translate(${x} ${y + dy}) scale(${s})`}>
      {ring && <circle r={r + 14} fill="none" stroke={ring} strokeWidth={8} />}
      <circle r={r} fill={plain ? C.card : k.f} stroke={plain ? '#b9bfcc' : k.s} strokeWidth={7} />
      <text fill={C.ink} fontFamily={NUNITO} fontWeight={900} fontSize={r * 1.02} textAnchor="middle" dominantBaseline="central" y={2}>
        {l}
      </text>
    </g>
  );
};

const Slot: React.FC<{ x: number; y: number; w?: number; h?: number; o?: number }> = ({ x, y, w = 130, h = 130, o = 1 }) =>
  o <= 0 ? null : <rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx={26} fill={C.card} stroke={C.line} strokeWidth={5} opacity={o} />;

const Pill: React.FC<{ x: number; y: number; w: number; r: number; color: string; o?: number }> = ({ x, y, w, r, color, o = 1 }) =>
  o <= 0 ? null : <rect x={x - w / 2} y={y - r - 16} width={w} height={2 * r + 32} rx={r + 16} fill={color} fillOpacity={0.13} stroke={color} strokeWidth={7} opacity={o} />;

/** Red dashed "not next to" arc between two x positions with a cross at its top. */
const NotArc: React.FC<{ x1: number; x2: number; y: number; h?: number; o?: number }> = ({ x1, x2, y, h = 90, o = 1 }) => {
  if (o <= 0) return null;
  const mx = (x1 + x2) / 2;
  return (
    <g opacity={o}>
      <path d={`M${x1} ${y} Q${mx} ${y - 2 * h} ${x2} ${y}`} fill="none" stroke={RED} strokeWidth={8} strokeDasharray="16 12" strokeLinecap="round" />
      <circle cx={mx} cy={y - h} r={27} fill={C.card} stroke={RED} strokeWidth={6} />
      <path d={`M${mx - 11} ${y - h - 11} L${mx + 11} ${y - h + 11} M${mx + 11} ${y - h - 11} L${mx - 11} ${y - h + 11}`} stroke={RED} strokeWidth={7} strokeLinecap="round" />
    </g>
  );
};

/** Layout of pieces (1 to 3 kids each) along a row. */
type Placed = { p: string; cx: number; w: number; xs: number[] };
const place = (pcs: string[], r: number, center: number, gap = 24): Placed[] => {
  const ws = pcs.map((p) => (p.length === 1 ? 2 * r + 24 : p.length * 2 * r + (p.length - 1) * 12 + 40));
  const total = ws.reduce((a, b) => a + b, 0) + gap * (pcs.length - 1);
  let x = center - total / 2;
  return pcs.map((p, i) => {
    const cx = x + ws[i] / 2;
    x += ws[i] + gap;
    return { p, cx, w: ws[i], xs: [...p].map((_, k) => cx + (k - (p.length - 1) / 2) * (2 * r + 12)) };
  });
};
const pillColor = (p: string) => (p.split('').every((l) => KCOL[l].s === KCOL[p[0]].s) ? KCOL[p[0]].s : INK2);

/** Pieces in a row. flip[i] 0..1 reverses piece i with a hop; pillO[i] = pill opacity; ghost dims a piece. */
const Pieces: React.FC<{ pcs: string[]; center: number; y: number; r?: number; o?: number; flip?: number[]; pillO?: number[]; dim?: number[]; plain?: string; vg?: boolean }> = ({ pcs, center, y, r = 55, o = 1, flip = [], pillO = [], dim = [], plain, vg }) => {
  const pl = place(pcs, r, center);
  return (
    <g opacity={o}>
      {pl.map((q, i) =>
        q.p.length === 1 ? (
          <Slot key={`s${i}`} x={q.cx} y={y} w={q.w} h={2 * r + 30} o={dim[i] === undefined ? 1 : 1} />
        ) : (
          <Pill key={`p${i}`} x={q.cx} y={y} w={q.w} r={r} color={pillColor(q.p)} o={pillO[i] ?? 1} />
        ),
      )}
      {pl.map((q, i) =>
        [...q.p].map((l, k) => {
          const n = q.p.length;
          const fp = flip[i] ?? 0;
          const tx = lerp(q.xs[k], q.xs[n - 1 - k], fp);
          const hop = Math.sin(Math.PI * fp) * 46 * (k < n / 2 ? -1 : k > (n - 1) / 2 ? 1 : 0);
          return <Kid key={l} x={tx} y={y} dy={hop} l={l} r={r} o={dim[i] ?? 1} plain={plain?.includes(l)} grey={vg && (l === 'D' || l === 'E')} />;
        }),
      )}
    </g>
  );
};

// ---------- Venn tally ----------

type VennP = {
  cx: number; cy: number; r: number; d: number; bx: number; by: number; bw: number; bh: number;
  o?: number; names?: boolean; nums?: boolean; lensText?: string; lensGlow?: number; good?: number; goodText?: string;
  boxLabel?: string; red?: number; lensColor?: string; fs?: number; id: string; dash?: number;
};
const Venn: React.FC<VennP> = ({ cx, cy, r, d, bx, by, bw, bh, o = 1, names, nums = true, lensText, lensGlow = 0, good = 0, goodText, boxLabel, red = 0, lensColor, fs = 64, id, dash = 0 }) => {
  if (o <= 0) return null;
  const cl = cx - d / 2;
  const cr = cx + d / 2;
  return (
    <g opacity={o}>
      <defs>
        <clipPath id={`vc-${id}`}>
          <circle cx={cl} cy={cy} r={r} />
        </clipPath>
      </defs>
      <rect x={bx} y={by} width={bw} height={bh} rx={28} fill={C.card} stroke={C.line} strokeWidth={5} />
      <rect x={bx} y={by} width={bw} height={bh} rx={28} fill={GRN} fillOpacity={0.2 * good} />
      <circle cx={cl} cy={cy} r={r} fill="#fff" />
      <circle cx={cr} cy={cy} r={r} fill="#fff" />
      <circle cx={cl} cy={cy} r={r} fill={ORG} fillOpacity={0.2} />
      <circle cx={cr} cy={cy} r={r} fill={PUR} fillOpacity={0.2} />
      <circle cx={cr} cy={cy} r={r} fill={lensColor ?? '#5b3fa0'} fillOpacity={0.3} clipPath={`url(#vc-${id})`} />
      {red > 0 && (
        <>
          <circle cx={cl} cy={cy} r={r} fill={RED} fillOpacity={0.3 * red} />
          <circle cx={cr} cy={cy} r={r} fill={RED} fillOpacity={0.3 * red} />
        </>
      )}
      {lensGlow > 0 && <circle cx={cr} cy={cy} r={r} fill={GRN} fillOpacity={0.55 * lensGlow} clipPath={`url(#vc-${id})`} />}
      <circle cx={cl} cy={cy} r={r} fill="none" stroke={ORG} strokeWidth={7} strokeDasharray={dash ? `${dash} ${dash}` : undefined} />
      <circle cx={cr} cy={cy} r={r} fill="none" stroke={PUR} strokeWidth={7} />
      {nums && (
        <>
          <text x={cx - r} y={cy + (names ? 50 : 0)} fill={C.ink} fontFamily={NUNITO} fontWeight={900} fontSize={fs} textAnchor="middle" dominantBaseline="central">240</text>
          <text x={cx + r} y={cy + (names ? 50 : 0)} fill={C.ink} fontFamily={NUNITO} fontWeight={900} fontSize={fs} textAnchor="middle" dominantBaseline="central">240</text>
        </>
      )}
      {names && (
        <>
          <text x={cx - r} y={cy - 60} fill={ORG} fontFamily={NUNITO} fontWeight={800} fontSize={34} textAnchor="middle">Ann &amp; Ben</text>
          <text x={cx - r} y={cy - 22} fill={ORG} fontFamily={NUNITO} fontWeight={800} fontSize={34} textAnchor="middle">together</text>
          <text x={cx + r} y={cy - 60} fill={PUR} fontFamily={NUNITO} fontWeight={800} fontSize={34} textAnchor="middle">Cal &amp; Dee</text>
          <text x={cx + r} y={cy - 22} fill={PUR} fontFamily={NUNITO} fontWeight={800} fontSize={34} textAnchor="middle">together</text>
        </>
      )}
      {lensText && (
        <text x={cx} y={cy} fill={C.ink} fontFamily={NUNITO} fontWeight={900} fontSize={lensText === 'both' ? 36 : Math.max(48, fs - 6)} textAnchor="middle" dominantBaseline="central">{lensText}</text>
      )}
      {boxLabel && (
        <text x={bx + 26} y={by + 44} fill={C.ink} fontFamily={NUNITO} fontWeight={800} fontSize={38}>{boxLabel}</text>
      )}
      {goodText && (
        <text x={bx + bw - 28 - 0} y={by + bh - 40} fill={good > 0.5 ? '#14833b' : C.muted} fontFamily={NUNITO} fontWeight={900} fontSize={72} textAnchor="end" dominantBaseline="central">{goodText}</text>
      )}
    </g>
  );
};

const BigVenn = (p: Partial<VennP> & { id: string }) => (
  <Venn cx={1430} cy={440} r={200} d={260} bx={1000} by={190} bw={860} bh={535} fs={64} {...p} />
);
const MiniVenn = (p: Partial<VennP> & { id: string }) => (
  <Venn cx={1350} cy={560} r={130} d={170} bx={1030} by={395} bw={640} bh={330} fs={48} {...p} />
);

// ---------- question card ----------

const CHOICES = ['240', '288', '336', '384', '480'];

const ChoiceRow: React.FC<{ y: number; lit?: (i: number) => number; hi?: number; start?: number }> = ({ y, lit, hi, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 100, top: y, display: 'flex', gap: 22 }}>
      {CHOICES.map((c, i) => {
        const l = lit ? lit(i) : 0;
        const g = hi === i;
        return (
          <div key={c} style={{ ...fadeUp(f, start, 8), background: g ? 'rgba(33,196,93,0.22)' : l > 0.5 ? C.primarySoft : C.card, border: `4px solid ${g ? GRN : l > 0.5 ? C.primary : 'transparent'}`, borderRadius: 18, padding: '8px 26px', fontSize: 46, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: C.muted, fontSize: 34, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

const cardStyle: React.CSSProperties = { position: 'absolute', left: 100, top: 165, width: 1720, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '26px 50px', fontSize: 46, fontWeight: 600, lineHeight: 1.4, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' };

const QCard: React.FC<{ marks?: [number, number, number]; names?: [number, number, number, number] }> = ({ marks = [-999, -999, -999], names = [-999, -999, -999, -999] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ ...cardStyle, ...fadeUp(f, 0, 8) }}>
      <Mark on={marks[0]}>Six kids stand in a row.</Mark>{' '}
      <Mark on={marks[1]}>
        <Nm on={names[0]} c={ORG}>Ann</Nm> must not stand next to <Nm on={names[1]} c={ORG}>Ben</Nm>, and <Nm on={names[2]} c={PUR}>Cal</Nm> must not stand next to <Nm on={names[3]} c={PUR}>Dee</Nm>.
      </Mark>{' '}
      <Mark on={marks[2]}>How many orders are possible?</Mark>
    </div>
  );
};

const SX = (i: number, gap = 150, n = 6) => 960 + (i - (n - 1) / 2) * gap;

// ---------- scenes ----------

const ORDER = ['A', 'E', 'B', 'C', 'F', 'D'];

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const y = 700;
  const s = pop(f, at(scene, 0, 0.36));
  const strike = ease(f, at(scene, 0, 0.62), 8);
  return (
    <>
      <Stage>
        {range(6).map((i) => (
          <Slot key={i} x={SX(i)} y={y} o={ease(f, 0, 4)} />
        ))}
        {ORDER.map((l, i) => (
          <Kid key={l} x={SX(i)} y={y} l={l} />
        ))}
        <NotArc x1={SX(0)} x2={SX(2)} y={y - 75} h={90} />
        <NotArc x1={SX(3)} x2={SX(5)} y={y - 75} h={90} />
      </Stage>
      <Text x={(SX(0) + SX(2)) / 2} y={425} w={300} size={50} weight={900} color={C.ink} align="center">A ✕ B</Text>
      <Text x={(SX(3) + SX(5)) / 2} y={425} w={300} size={50} weight={900} color={C.ink} align="center">C ✕ D</Text>
      {s > 0 && (
        <div style={{ position: 'absolute', left: 960 - 330, top: 95, width: 660, textAlign: 'center', fontSize: 190, fontWeight: 900, color: RED, transform: `scale(${s}) rotate(-5deg)`, lineHeight: 1.1 }}>
          <span style={{ position: 'relative', display: 'inline-block' }}>
            480?
            <span style={{ position: 'absolute', left: -14, right: -14, top: '52%', height: 14, borderRadius: 7, background: RED, transformOrigin: 'left', transform: `scaleX(${strike})` }} />
          </span>
        </div>
      )}
      <Text x={960} y={290} w={900} size={54} weight={800} color={RED} align="center" style={fadeUp(f, at(scene, 0, 0.7))}>
        forgets one pair
      </Text>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const y = 700;
  const tint = f >= at(scene, 1, 0.18);
  return (
    <>
      <QCard
        marks={[at(scene, 0, 0.05), at(scene, 1, 0.05), at(scene, 2, 0.05)]}
        names={[at(scene, 1, 0.22), at(scene, 1, 0.4), at(scene, 1, 0.58), at(scene, 1, 0.8)]}
      />
      <ChoiceRow
        y={430}
        lit={(i) => {
          const st = at(scene, 2, 0.45 + i * 0.1);
          return f >= st && f < st + 14 ? 1 : 0;
        }}
      />
      <Stage>
        {range(6).map((i) => (
          <Slot key={i} x={SX(i)} y={y} />
        ))}
        {'ABCDEF'.split('').map((l, i) => (
          <Kid key={l} x={SX(i)} y={y} l={l} plain={!tint && 'ABCD'.includes(l)} />
        ))}
      </Stage>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const y = 560;
  const l2 = at(scene, 1);
  return (
    <>
      <QCard />
      <Stage>
        {range(6).map((i) => (
          <Slot key={i} x={SX(i)} y={y} />
        ))}
        {ORDER.map((l, i) => (
          <Kid key={l} x={SX(i)} y={y} l={l} />
        ))}
        <NotArc x1={SX(0)} x2={SX(2)} y={y - 75} h={80} o={ease(f, l2 + 8, 10)} />
        <NotArc x1={SX(3)} x2={SX(5)} y={y - 75} h={80} o={ease(f, l2 + 14, 10)} />
      </Stage>
      {[1, 4].map((i, k) => (
        <div key={i} style={{ position: 'absolute', left: SX(i) - 100, top: 640, width: 200, textAlign: 'center', ...fadeUp(f, at(scene, 0, 0.3 + k * 0.25)) }}>
          <div style={{ fontSize: 46, fontWeight: 900 }}>{i === 1 ? 'Eve' : 'Fay'}</div>
          <div style={{ fontSize: 34, fontWeight: 700, color: C.muted }}>anywhere</div>
        </div>
      ))}
      <Chip x={960} y={760} center size={40} color={C.primary} fill={C.primarySoft} style={fadeUp(f, l2 + 6)}>
        Count orders of all 6 kids with A, B apart AND C, D apart
      </Chip>
    </>
  );
};

const makePause = (variant: boolean): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      {variant ? (
        <>
          <VCard />
          <VRow y={490} arcs={false} />
        </>
      ) : (
        <>
          <QCard />
          <ChoiceRow y={430} start={-100} />
        </>
      )}
      <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.62)', transformOrigin: `960px ${variant ? 590 : 530}px`, opacity: ease(f, 0, 6) }}>
        <Countdown scene={scene} seconds={5} x={960} y={variant ? 850 : 790} tick={TICK} />
      </div>
    </>
  );
};

const SolTitle: React.FC<{ start: number; children: React.ReactNode }> = ({ start, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, top: 160, textAlign: 'center', fontSize: 56, fontWeight: 900, ...fadeUp(f, start) }}>{children}</div>
  );
};

const Chip720: React.FC<{ start: number }> = ({ start }) => {
  const f = useCurrentFrame();
  return (
    <Chip x={1400} y={118} size={42} style={fadeUp(f, start)}>
      <span style={{ color: C.ink }}>720</span>
      <span style={{ color: C.muted, fontSize: 36 }}>all orders</span>
    </Chip>
  );
};

const S1All: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const y = 440;
  const cnt = [6, 5, 4, 3, 2, 1];
  const t = [0.03, 0.5, 0.62, 0.74, 0.85, 0.94];
  const l2 = at(scene, 1);
  const l3 = at(scene, 2);
  return (
    <>
      <SolTitle start={4}>All orders (no rules)</SolTitle>
      <Stage>
        {range(6).map((i) => (
          <Slot key={i} x={SX(i)} y={y} />
        ))}
        {'ABCDEF'.split('').map((l, i) => {
          const st = at(scene, 1, t[i]);
          const p = ease(f, st, 12);
          return <Kid key={l} x={SX(i)} y={y} dy={(1 - p) * -70} o={p} l={l} />;
        })}
      </Stage>
      {cnt.map((n, i) => (
        <Text key={i} x={SX(i)} y={y - 160} w={120} size={72} weight={900} color={PUR} align="center" style={fadeUp(f, at(scene, 1, t[i]) - 4, 10)}>
          {n}
        </Text>
      ))}
      <Build
        x={960}
        y={620}
        size={64}
        center
        steps={[
          { tex: '6', at: l3 },
          { tex: '6 \\times 5', at: at(scene, 2, 0.16) },
          { tex: '6 \\times 5 \\times 4', at: at(scene, 2, 0.3) },
          { tex: '6 \\times 5 \\times 4 \\times 3', at: at(scene, 2, 0.43) },
          { tex: '6 \\times 5 \\times 4 \\times 3 \\times 2', at: at(scene, 2, 0.55) },
          { tex: '6 \\times 5 \\times 4 \\times 3 \\times 2 \\times 1', at: at(scene, 2, 0.66) },
          { tex: '6 \\times 5 \\times 4 \\times 3 \\times 2 \\times 1 = 720', at: at(scene, 2, 0.86) },
        ]}
      />
      <Chip720 start={at(scene, 2, 0.88)} />
      {f < l2 && null}
    </>
  );
};

const S1Glue: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const r = 55;
  const y = 330;
  const L0 = place(['A', 'C', 'B', 'D', 'E', 'F'], r, 960);
  const L1 = place(['AB', 'C', 'D', 'E', 'F'], r, 960);
  const L2 = place(['A', 'B', 'CD', 'E', 'F'], r, 960);
  const g = ease(f, at(scene, 0, 0.45), 22);
  const m = ease(f, at(scene, 4, 0.08), 24);
  const flipT = ease(f, at(scene, 3, 0.35), 20);
  const posL = (L: Placed[], l: string) => {
    for (const q of L) {
      const k = q.p.indexOf(l);
      if (k >= 0) return q.xs[k];
    }
    return 0;
  };
  const x1 = (l: string) => {
    // layout 1 with the AB block flipped (A and B swap)
    const base = posL(L1, l);
    if (l === 'A') return lerp(base, posL(L1, 'B'), flipT);
    if (l === 'B') return lerp(base, posL(L1, 'A'), flipT);
    return base;
  };
  const xOf = (l: string) => lerp(lerp(posL(L0, l), x1(l), g), posL(L2, l), m);
  const hop = (l: string) => (m > 0 ? 0 : Math.sin(Math.PI * flipT) * 42 * (l === 'A' ? -1 : l === 'B' ? 1 : 0));
  const pillAB = ease(f, at(scene, 0, 0.8), 10) * (1 - m);
  const pillCD = ease(f, at(scene, 4, 0.45), 10);
  const slotsO = ease(f, at(scene, 1, 0.05), 10) * (1 - m * 0.0);
  const l4 = at(scene, 3);
  const l5 = at(scene, 4);
  return (
    <>
      <div style={{ opacity: 1 - ease(f, at(scene, 4, 0.05), 8) }}>
        <SolTitle start={4}>Bad orders: Ann next to Ben</SolTitle>
      </div>
      {f >= at(scene, 4, 0.05) && <SolTitle start={at(scene, 4, 0.05)}>Bad orders: Cal next to Dee</SolTitle>}
      <Chip720 start={0} />
      <Stage>
        {L1.filter((q) => q.p.length === 1).map((q) => (
          <Slot key={q.p} x={lerp(q.cx, L2.find((z) => z.p === q.p)?.cx ?? q.cx, m)} y={y} w={q.w} h={2 * r + 30} o={slotsO} />
        ))}
        <Pill x={L1[0].cx} y={y} w={L1[0].w} r={r} color={ORG} o={pillAB} />
        <Pill x={L2[2].cx} y={y} w={L2[2].w} r={r} color={PUR} o={pillCD} />
        {'ABCDEF'.split('').map((l) => (
          <Kid key={l} x={xOf(l)} y={y} dy={hop(l)} l={l} r={r} />
        ))}
      </Stage>
      <Text x={1560} y={y - 28} w={300} size={52} weight={900} color={C.ink} style={fadeUp(f, at(scene, 1, 0.45))}>5 pieces</Text>
      <Text x={L1[0].cx} y={y + 90} w={300} size={48} weight={900} color={ORG} align="center" style={{ opacity: ease(f, l4 + 30, 8) * (1 - m) }}>2 ways</Text>
      <Text x={L2[2].cx} y={y + 90} w={300} size={48} weight={900} color={PUR} align="center" style={fadeUp(f, l5 + 20)}>same way</Text>
      <Eq x={250} y={530} tex="5 \times 4 \times 3 \times 2 \times 1 = 120" start={at(scene, 2, 0.3)} size={60} />
      <Eq x={250} y={630} tex="120 \times 2 = 240" start={at(scene, 3, 0.7)} size={60} color={ORG} />
      <Eq x={250} y={730} tex="120 \times 2 = 240" start={at(scene, 4, 0.6)} size={60} color={PUR} />
    </>
  );
};

const S1Both: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const r = 46;
  const y = 340;
  const cen = 500;
  const lensPulse = (() => {
    const s = at(scene, 0, 0.4);
    return f >= s && f < s + 40 ? Math.sin(((f - s) / 40) * Math.PI) : 0;
  })();
  const l2 = at(scene, 1);
  const l3 = at(scene, 2);
  const l4 = at(scene, 3);
  const f1 = ease(f, at(scene, 2, 0.05), 18);
  const f2 = ease(f, at(scene, 2, 0.3), 18);
  const m1 = ease(f, l4 + 18, 8);
  return (
    <>
      <Stage>
        <BigVenn
          id="b"
          names
          boxLabel="all orders 720"
          lensText={f >= at(scene, 2, 0.88) ? '96' : 'both'}
          lensGlow={Math.max(lensPulse, ease(f, l4 + 70, 10) * 0.8)}
          o={ease(f, 0, 12)}
        />
        {/* L4: two red minus marks, then the green +96 coming back */}
        {[1395, 1465].map((x, i) => (
          <g key={i} opacity={ease(f, l4 + 4 + i * 8, 8) * (1 - ease(f, l4 + 70, 10))}>
            <circle cx={x} cy={372} r={22} fill={RED} />
            <path d={`M${x - 11} 372 L${x + 11} 372`} stroke="#fff" strokeWidth={7} strokeLinecap="round" />
          </g>
        ))}
        <g opacity={m1}>
          <path d="M1430 560 L1430 506" stroke={GRN} strokeWidth={9} strokeLinecap="round" />
          <polygon points="1430,488 1412,516 1448,516" fill={GRN} />
        </g>
        <Pieces pcs={['AB', 'CD', 'E', 'F']} center={cen} y={y} r={r} o={ease(f, l2 + 4, 10)} flip={[f1, f2]} />
      </Stage>
      <div style={{ position: 'absolute', left: 1440, top: 560 + 2, width: 100, opacity: m1, fontSize: 52, fontWeight: 900, color: GRN, whiteSpace: 'nowrap', textShadow: '0 0 6px #fff, 0 0 6px #fff, 0 0 10px #fff' }}>+96</div>
      <Text x={1615} y={198} w={470} size={34} weight={800} color={C.muted} align="center" style={fadeUp(f, at(scene, 0, 0.35))}>counted in BOTH circles</Text>
      <Text x={cen} y={y + 80} w={400} size={46} weight={900} color={C.ink} align="center" style={fadeUp(f, l2 + 14)}>4 pieces</Text>
      <Eq x={110} y={480} tex="4 \times 3 \times 2 \times 1 = 24" start={at(scene, 1, 0.55)} size={58} />
      <Eq x={110} y={590} tex="24 \times 2 \times 2 = 96" start={at(scene, 2, 0.4)} size={58} />
      <Text x={110} y={720} w={800} size={46} weight={800} color={C.muted} style={{ opacity: m1 }}>
        {''}
      </Text>
    </>
  );
};

const S1Total: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = at(scene, 0);
  const l2 = at(scene, 1);
  const reveal = at(scene, 1, 0.5);
  const end = at(scene, 1, 0.9);
  const good = ease(f, reveal + 6, 14);
  return (
    <>
      <Confetti x={330} y={725} start={end} seed={5} />
      <Stage>
        <BigVenn id="t" names boxLabel="all orders 720" lensText="96" good={good} goodText={f >= reveal ? '336' : '?'} />
      </Stage>
      <Build
        x={110}
        y={240}
        size={64}
        steps={[
          { tex: '720', at: l1 + 4 },
          { tex: '720 - 240', at: at(scene, 0, 0.3) },
          { tex: '720 - 240 - 240', at: at(scene, 0, 0.55) },
          { tex: '720 - 240 - 240 + 96', at: at(scene, 0, 0.8) },
        ]}
      />
      <Eq x={110} y={350} tex="= 336" start={reveal} size={84} color={GRN} />
      <Chip x={110} y={465} size={50} color={GRN} fill="rgba(33,196,93,0.18)" style={fadeUp(f, reveal + 12)}>
        <span style={{ color: C.muted, fontSize: 38 }}>C</span> 336 <Mk ok size={46} />
      </Chip>
      <Answer x={330} y={725} value="336" start={end} />
      {f < l2 && null}
    </>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const l7 = L(6);
  const fade = fadeTo(f, l7, 0, 10);
  const cx = 880;
  const cy = 665;
  const barX = 640;
  const barW = 840;
  const cut = (240 / 720) * barW;
  const barP = ease(f, L(1, 0.35), 16);
  const rule = (n: number, label: string, col: string, on: number, y: number) => (
    <div style={{ position: 'absolute', left: 100, top: y, width: 460, boxSizing: 'border-box', background: f >= on ? col : C.card, color: f >= on ? '#fff' : C.ink, border: `5px solid ${f >= on ? col : C.line}`, borderRadius: 22, padding: '8px 22px', fontSize: 42, fontWeight: 900, ...fadeUp(f, Math.max(0, on - 14)) }}>
      Rule {n}: {label}
    </div>
  );
  return (
    <>
      <div style={{ opacity: fade }}>
        <SolTitle start={4}>One rule at a time</SolTitle>
        {rule(1, 'A ✕ B', ORG, L(0, 0.35), 250)}
        {rule(2, 'C ✕ D', PUR, L(2, 0.05), 340)}
        <Eq x={barX} y={245} tex="720 - 240 = 480" start={L(1, 0.2)} size={58} />
        {/* the bar: 720 with the glued 240 cut away */}
        <div style={{ position: 'absolute', left: barX, top: 335, width: barW, height: 62, borderRadius: 14, background: 'rgba(12,194,129,0.3)', border: `4px solid ${C.primary}`, opacity: ease(f, L(1, 0.3), 8) }} />
        <div style={{ position: 'absolute', left: barX + barW - cut, top: 335, width: cut, height: 62, borderRadius: 14, background: ORG, opacity: barP * (1 - 0.0), transform: `translateY(${barP * 0}px)` }} />
        <Text x={barX + barW - cut / 2} y={343} w={cut} size={44} weight={900} color="#fff" align="center" style={{ opacity: barP }}>240</Text>
        <Text x={barX + (barW - cut) / 2} y={343} w={barW - cut} size={44} weight={900} color={C.ink} align="center" style={{ opacity: ease(f, L(1, 0.7), 10) }}>480</Text>
        <Text x={barX + (barW - cut) / 2} y={402} w={barW - cut} size={36} weight={800} color={C.muted} align="center" style={{ opacity: ease(f, L(1, 0.75), 10) }}>(Ann, Ben apart)</Text>
        <Stage>
          <circle cx={cx} cy={cy} r={150} fill={PUR} fillOpacity={0.18} stroke={PUR} strokeWidth={7} opacity={ease(f, L(2, 0.35), 12)} />
          <circle cx={cx} cy={cy + 75} r={75} fill="#5b3fa0" fillOpacity={0.35} stroke={ORG} strokeWidth={6} strokeDasharray="12 10" opacity={ease(f, L(3, 0.35), 12)} />
        </Stage>
        <Text x={cx} y={cy - 200} w={420} size={36} weight={800} color={PUR} align="center" style={{ opacity: ease(f, L(2, 0.35), 12) }}>Cal &amp; Dee together</Text>
        <Text x={cx} y={cy - 85} w={260} size={64} weight={900} color={C.ink} align="center" style={{ opacity: ease(f, L(2, 0.45), 12) }}>240</Text>
        <Text x={cx} y={cy + 52} w={150} size={52} weight={900} color={C.ink} align="center" style={{ opacity: ease(f, L(3, 0.4), 12) }}>96</Text>
        <Chip x={110} y={470} size={34} style={fadeUp(f, L(2, 0.5))}>from Solution 1</Chip>
        <Chip x={110} y={620} size={36} color={ORG} style={fadeUp(f, L(3, 0.35))}>also Ann &amp; Ben together</Chip>
        <Chip x={110} y={705} size={36} color={RED} fill="rgba(239,67,67,0.1)" style={fadeUp(f, L(3, 0.7))}>already gone</Chip>
        <Eq x={1120} y={520} tex="240 - 96 = 144" start={L(4, 0.4)} size={58} />
        <Eq x={1120} y={635} tex="480 - 144 = 336" start={L(5, 0.4)} size={58} color={GRN} />
        <Check at={L(5, 0.8)} />
      </div>
      {f >= l7 - 6 && (
        <>
          <Chip x={960} y={330} center size={48} color={PUR} style={fadeUp(f, L(6, 0.05))}>Solution 1: subtract, then add back</Chip>
          <Chip x={960} y={460} center size={48} color={C.primary} fill={C.primarySoft} style={fadeUp(f, L(6, 0.12))}>Solution 2: only subtract</Chip>
        </>
      )}
    </>
  );
};

const Check: React.FC<{ at: number }> = ({ at: s }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 1120, top: 745, display: 'flex', alignItems: 'center', gap: 20, fontSize: 48, fontWeight: 900, color: GRN, ...fadeUp(f, s) }}>
      <Mk ok size={56} /> Same answer!
    </div>
  );
};

// ----- traps -----

const Part: React.FC<{ from: number; to: number; children: React.ReactNode }> = ({ from, to, children }) => {
  const f = useCurrentFrame();
  if (f < from - 2 || f > to + 12) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: fadeTo(f, to - 4, 0, 10) }}>{children}</div>;
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const lens = f >= L(3, 0.2) ? 'lens' : 'none';
  void lens;
  return (
    <>
      {/* E 480 */}
      <Part from={0} to={L(2)}>
        <TrapCard x={100} y={190} letter="E" value="480" start={4} />
        <Eq x={600} y={200} tex="720 - 240 = 480" start={L(0, 0.35)} size={58} />
        <Chip x={600} y={290} size={34} color={ORG} fill="rgba(245,158,11,0.13)" style={fadeUp(f, L(0, 0.55))}>
          240 = Ann &amp; Ben glued
        </Chip>
        <Stage>
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <Slot key={i} x={SX(i)} y={560} o={ease(f, L(1), 8)} />
          ))}
          {['A', 'E', 'C', 'D', 'B', 'F'].map((l, i) => (
            <Kid key={l} x={SX(i)} y={560} l={l} o={ease(f, L(1), 8)} />
          ))}
          <g opacity={ease(f, L(1, 0.3), 10)}>
            <rect x={SX(2) - 80} y={560 - 80} width={SX(3) - SX(2) + 160} height={160} rx={80} fill="none" stroke={RED} strokeWidth={9} />
          </g>
        </Stage>
        <Text x={SX(2) + 75} y={665} w={600} size={44} weight={900} color={RED} align="center" style={fadeUp(f, L(1, 0.4))}>C, D still neighbors</Text>
      </Part>
      {/* A 240 */}
      <Part from={L(2)} to={L(4)}>
        <TrapCard x={100} y={190} letter="A" value="240" start={L(2) + 4} />
        <Eq x={600} y={200} tex="720 - 240 - 240 = 240" start={L(2, 0.3)} size={58} strike={ease(f, L(3, 0.62), 10)} />
        <Stage>
          <MiniVenn id="ta" o={ease(f, L(3, 0.05), 10)} nums lensText="96" />
          {[0, 1].map((i) => (
            <g key={i} opacity={ease(f, L(3, 0.35 + i * 0.12), 8)}>
              <circle cx={1350} cy={i === 0 ? 492 : 632} r={20} fill={RED} />
              <path d={`M1340 ${i === 0 ? 492 : 632} L1360 ${i === 0 ? 492 : 632}`} stroke="#fff" strokeWidth={7} strokeLinecap="round" />
            </g>
          ))}
        </Stage>
        <Text x={1350} y={740} w={640} size={44} weight={900} color={RED} align="center" style={fadeUp(f, L(3, 0.5))}>96 taken away twice</Text>
      </Part>
      {/* B 288 */}
      <Part from={L(4)} to={L(6)}>
        <TrapCard x={100} y={190} letter="B" value="288" start={L(4) + 4} />
        <Eq x={600} y={200} tex="24 \times 2 = 48" start={L(4, 0.5)} size={58} strike={ease(f, L(5, 0.6), 10)} />
        <Eq x={600} y={300} tex="720 - 240 - 240 + 48 = 288" start={L(5, 0.15)} size={58} strike={ease(f, L(5, 0.62), 10)} />
        <Stage>
          <Pieces
            pcs={['AB', 'CD', 'E', 'F']}
            center={760}
            y={560}
            r={46}
            flip={[ease(f, L(4, 0.6), 18), ease(f, L(5, 0.45), 18)]}
            dim={[1, f >= L(4, 0.6) && f < L(5, 0.45) ? 0.4 : 1, 1, 1]}
          />
        </Stage>
        <Text x={760} y={650} w={600} size={44} weight={800} color={C.muted} align="center" style={{ opacity: ease(f, L(4, 0.75), 8) * (1 - ease(f, L(5, 0.4), 8)) }}>one block flips</Text>
        <Chip x={1290} y={520} size={44} color={GRN} fill="rgba(33,196,93,0.15)" style={fadeUp(f, L(5, 0.5))}>both can flip: 96</Chip>
      </Part>
      {/* D 384 */}
      <Part from={L(6)} to={L(7) + 400}>
        <TrapCard x={100} y={190} letter="D" value="384" start={L(6) + 4} />
        <Eq x={600} y={200} tex="240 + 240 - 96 = 384" start={L(6, 0.3)} size={58} strike={ease(f, L(7, 0.55), 10)} />
        <Stage>
          <MiniVenn id="td" lensText="96" good={ease(f, L(7, 0.45), 14)} red={ease(f, L(6, 0.55), 12)} />
        </Stage>
        <Text x={1350} y={738} w={640} size={40} weight={900} color={RED} align="center" style={fadeUp(f, L(7, 0.1))}>bad orders: some pair together</Text>
        <Text x={1050} y={402} w={160} size={34} weight={900} color="#14833b" style={fadeUp(f, L(7, 0.5))}>the good orders</Text>
        <Chip x={100} y={330} size={38} color={RED} fill="rgba(239,67,67,0.1)" style={fadeUp(f, L(7, 0.6))}>= bad orders, not the answer</Chip>
      </Part>
    </>
  );
};

// ----- variant -----

const VCARD_ORDER = ['B', 'D', 'A', 'E', 'C'];
const VCard: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <div style={{ ...cardStyle, fontSize: 48, fontWeight: 700, ...fadeUp(f, 0, 8) }}>
      <b>Your turn!</b> <b style={{ color: C.primary }}>5</b> kids stand in a row.
      <div style={{ fontSize: 44 }}>Ann must not stand next to Ben, nor next to Cal. How many orders?</div>
    </div>
  );
};

const NAMES: Record<string, string> = { A: 'Ann', B: 'Ben', C: 'Cal', D: 'Dee', E: 'Eve' };
const VRow: React.FC<{ y: number; names?: number; arcs?: boolean }> = ({ y, names = 0, arcs = true }) => {
  const f = useCurrentFrame();
  const pulse = 1;
  void pulse;
  return (
    <>
      <Stage>
        {range(5).map((i) => (
          <Slot key={i} x={SX(i, 200, 5)} y={y} />
        ))}
        {VCARD_ORDER.map((l, i) => (
          <Kid key={l} x={SX(i, 200, 5)} y={y} l={l} grey={l === 'D' || l === 'E'} />
        ))}
        {arcs && <NotArc x1={SX(2, 200, 5)} x2={SX(0, 200, 5)} y={y - 75} h={90} />}
        {arcs && <NotArc x1={SX(2, 200, 5)} x2={SX(4, 200, 5)} y={y - 75} h={125} />}
      </Stage>
      {names > -1000 && arcs &&
        VCARD_ORDER.map((l, i) => (
          <Text key={l} x={SX(i, 200, 5) - 90} y={y + 78} w={180} size={40} weight={800} color={C.muted} align="center" style={{ opacity: ease(f, names, 10) }}>
            {NAMES[l]}
          </Text>
        ))}
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  return (
    <>
      <VCard />
      <VRow y={620} names={at(scene, 0, 0.7)} />
    </>
  );
};

const VAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const r = 46;
  const p1 = fadeTo(f, L(3), 0, 10); // phase 1 (rows + piece rows) fades at L4
  const fin = L(6);
  const p2 = fadeTo(f, fin, 0, 10);
  const blockY = 300;
  const blockC = place(['BAC'], 55, 960)[0];
  const flip5 = ease(f, L(4, 0.5), 20);
  const pcs3 = place(['BAC', 'D', 'E'], r, 960);
  return (
    <>
      {/* phase 1 */}
      <div style={{ opacity: p1 }}>
        <Eq x={110} y={190} tex="5 \times 4 \times 3 \times 2 \times 1 = 120" start={L(0, 0.35)} size={56} />
        <Eq x={110} y={290} tex="4 \times 3 \times 2 \times 1 = 24" start={L(1, 0.5)} size={56} />
        <Eq x={110} y={390} tex="24 \times 2 = 48" start={L(2, 0.15)} size={56} />
        <Chip x={110} y={490} size={44} style={fadeUp(f, L(2, 0.6))}>
          Ann, Cal glued: 48
        </Chip>
        <Stage>
          <Pieces vg pcs={['AB', 'C', 'D', 'E']} center={1425} y={300} r={r} o={ease(f, L(1, 0.15), 10)} flip={[ease(f, L(2, 0.1), 18)]} />
          <Pieces vg pcs={['AC', 'B', 'D', 'E']} center={1425} y={500} r={r} o={ease(f, L(2, 0.55), 10)} />
        </Stage>
        <Text x={1425} y={370} w={400} size={44} weight={900} color={C.ink} align="center" style={fadeUp(f, L(1, 0.3))}>4 pieces</Text>
      </div>
      {/* phase 2 */}
      <div style={{ opacity: p2 }}>
        <Stage>
          <Pill x={blockC.cx} y={blockY} w={blockC.w + 30} r={55} color={INK2} o={ease(f, L(3, 0.4), 12)} />
          {['B', 'A', 'C'].map((l, k) => {
            const xs = blockC.xs.map((x, i) => (i === 0 || i === 2 ? x : x));
            const sw = k === 1 ? 0 : flip5;
            const tx = k === 1 ? xs[1] : lerp(xs[k], xs[2 - k], sw);
            const hop = k === 1 ? 0 : Math.sin(Math.PI * sw) * 46 * (k === 0 ? -1 : 1);
            return <Kid key={l} x={tx} y={blockY} dy={hop} l={l} r={55} o={ease(f, L(3, 0.2), 10)} ring={k === 1 ? GRN : undefined} />;
          })}
          <Pieces vg pcs={['BAC', 'D', 'E']} center={960} y={640} r={r} o={ease(f, L(5, 0.12), 10)} />
        </Stage>
        <Text x={960} y={400} w={800} size={46} weight={900} color={C.ink} align="center" style={fadeUp(f, L(3, 0.6))}>Ann between Ben and Cal</Text>
        <Text x={1300} y={268} w={400} size={48} weight={900} color={ORG} style={fadeUp(f, L(4, 0.6))}>2 ways</Text>
        <div style={{ opacity: fadeTo(f, L(5, 0.02), 0, 10) }}>
        <Chip x={960} y={500} center size={44} style={fadeUp(f, L(4, 0.55))}>
          <span style={{ position: 'relative' }}>
            2 × 2 = 4
            <span style={{ position: 'absolute', left: -8, right: -8, top: '52%', height: 8, borderRadius: 4, background: RED }} />
          </span>
        </Chip>
        <Text x={1180} y={505} w={300} size={46} weight={900} color={RED} style={fadeUp(f, L(4, 0.65))}>not 4</Text>
        </div>
        <Text x={960} y={718} w={600} size={44} weight={900} color={C.ink} align="center" style={fadeUp(f, L(5, 0.15))}>3 pieces</Text>
        <Eq x={110} y={560} tex="3 \times 2 \times 1 = 6" start={L(5, 0.45)} size={56} />
        <Eq x={110} y={660} tex="6 \times 2 = 12" start={L(5, 0.72)} size={56} />
      </div>
      {f >= fin - 4 && (
        <>
          <Confetti x={960} y={720} start={at(scene, 6, 0.92)} seed={9} />
          <Eq x={960} y={250} center tex="120 - 48 - 48 + 12" start={fin + 2} size={80} />
          <Eq x={960} y={370} center tex="= 36" start={at(scene, 6, 0.7)} size={96} color={GRN} />
          <Answer x={960} y={720} value="36" start={at(scene, 6, 0.92)} />
        </>
      )}
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <MiniVenn
          id="rc"
          nums={false}
          good={ease(f, at(scene, 0, 0.5), 12)}
          lensGlow={ease(f, at(scene, 1, 0.5), 14)}
          lensColor="#5b3fa0"
        />
      </Stage>
      <Text x={110} y={220} w={900} size={60} weight={900} color={C.ink} style={fadeUp(f, at(scene, 0, 0.1))}>All orders</Text>
      <Text x={110} y={320} w={900} size={60} weight={900} color={ORG} style={fadeUp(f, at(scene, 0, 0.45))}>− (first pair glued)</Text>
      <Text x={110} y={420} w={900} size={60} weight={900} color={PUR} style={fadeUp(f, at(scene, 0, 0.7))}>− (second pair glued)</Text>
      <Text x={110} y={540} w={900} size={60} weight={900} color={GRN} style={fadeUp(f, at(scene, 1, 0.2))}>+ (both glued)</Text>
      <Text x={110} y={625} w={900} size={42} weight={700} color={C.muted} style={fadeUp(f, at(scene, 1, 0.4))}>subtracted twice, so add back once</Text>
      <SignOff start={at(scene, 2, 0.1)} text="Go glue some blocks!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(false),
  'sol1-all': S1All,
  'sol1-glue': S1Glue,
  'sol1-both': S1Both,
  'sol1-total': S1Total,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: makePause(true),
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh → poster.jpg): six kids, two "not next to" pairs, no answer.
export const Thumb: React.FC = () => {
  const row1 = ['A', 'E', 'B'];
  const row2 = ['C', 'F', 'D'];
  const X = (i: number) => 120 + i * 200;
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a">Think</span>, <span key="b" style={{ color: RED }}>it’s 480?</span>]}>
      <svg viewBox="0 0 660 640" style={{ width: '100%', height: '100%' }}>
        {[row1, row2].map((row, ri) => {
          const y = ri === 0 ? 250 : 520;
          return (
            <g key={ri}>
              <NotArc x1={X(0)} x2={X(2)} y={y - 85} h={ri === 0 ? 90 : 60} />
              {row.map((l, i) => (
                <Kid key={l} x={X(i)} y={y} l={l} r={72} />
              ))}
            </g>
          );
        })}
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
