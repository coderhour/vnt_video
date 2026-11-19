import { Audio, Sequence, useCurrentFrame, useVideoConfig, staticFile } from 'remotion';
import { ease, fadeTo, fadeUp, mulberry32, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-11-18-gifts-at-least-one';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

type Pt = [number, number];

const GRN = C.green;
const PUR = C.violet;
const RED = C.red;
const GOLD = '#f5b50a';
const KC = ['#0cc281', '#7b61ff', '#f59e0b', '#3b82f6', '#ec4899', '#14b8a6'];
const NAMES = ['Ava', 'Ben', 'Cara', 'Dev', 'Eli', 'Finn'];
const INI = 'ABCDEF';
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const pulse = (f: number, a: number, b: number) => ease(f, a, 5) * (1 - ease(f, b, 5));

/** Answer badge (ui.Answer) with a smaller font for 3-digit values. */
const Answer: React.FC<{ x: number; y: number; value: string; start: number; chime: string }> = ({ x, y, value, start, chime }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sc = pop(f, start, fps);
  return (
    <>
      <Sequence from={start} durationInFrames={60} layout="none">
        <Audio src={chime} volume={0.3} />
      </Sequence>
      {sc > 0 && (
        <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: C.green, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: value.length > 2 ? 88 : 120, fontWeight: 900, transform: `scale(${sc})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
          {value}
        </div>
      )}
    </>
  );
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** Highlight (ui.Mark) without the side padding that widened the gap after it. */
const Mark: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 18);
  return (
    <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone', fontWeight: p > 0 ? 800 : 600 }}>
      {children}
    </span>
  );
};

// ---------- drawing helpers (pixels, inside <Stage>) ----------

const starPts = (cx: number, cy: number, R: number) =>
  range(10)
    .map((i) => {
      const a = ((-90 + 36 * i) * Math.PI) / 180;
      const r = i % 2 ? R * 0.45 : R;
      return `${cx + Math.cos(a) * r},${cy + Math.sin(a) * r}`;
    })
    .join(' ');

const Star: React.FC<{ x: number; y: number; r?: number; o?: number }> = ({ x, y, r = 24, o = 1 }) =>
  o <= 0 ? null : <polygon points={starPts(x, y, r * (0.6 + 0.4 * o))} fill={GOLD} stroke="#fff" strokeWidth={3} strokeLinejoin="round" opacity={o} />;

/** A kid: coloured circle with the initial, name under it; lucky (0..1) adds a gold ring and star. */
const Kid: React.FC<{ x: number; y: number; k: number; r?: number; o?: number; lucky?: number; name?: boolean; fs?: number }> = ({ x, y, k, r = 40, o = 1, lucky = 0, name = true, fs = 50 }) =>
  o <= 0 ? null : (
    <g opacity={o}>
      {lucky > 0 && <circle cx={x} cy={y} r={r + 10} fill="none" stroke={GOLD} strokeWidth={7} opacity={lucky} />}
      <circle cx={x} cy={y} r={r} fill={KC[k]} />
      <text x={x} y={y + 2} fill="#fff" fontFamily={NUNITO} fontWeight={900} fontSize={fs} textAnchor="middle" dominantBaseline="central">
        {INI[k]}
      </text>
      {name && (
        <text x={x} y={y + r + 32} fill={C.ink} fontFamily={NUNITO} fontWeight={800} fontSize={38} textAnchor="middle" dominantBaseline="central">
          {NAMES[k]}
        </text>
      )}
      {lucky > 0 && <Star x={x + r * 0.82} y={y - r * 0.82} r={24} o={lucky} />}
    </g>
  );

/** A gift box in kid k's colour with the initial on a white badge; lucky = gold outline. */
const Gift: React.FC<{ x: number; y: number; k: number; s?: number; o?: number; lucky?: number; rot?: number }> = ({ x, y, k, s = 72, o = 1, lucky = 0, rot = 0 }) =>
  o <= 0 ? null : (
    <g opacity={o} transform={`rotate(${rot} ${x} ${y})`}>
      {lucky > 0 && <rect x={x - s / 2 - 7} y={y - s / 2 - 7} width={s + 14} height={s + 14} rx={16} fill="none" stroke={GOLD} strokeWidth={7} opacity={lucky} />}
      <rect x={x - s / 2} y={y - s / 2} width={s} height={s} rx={10} fill={KC[k]} />
      <rect x={x - s * 0.09} y={y - s / 2} width={s * 0.18} height={s} fill="#fff" opacity={0.45} />
      <rect x={x - s / 2} y={y - s * 0.09} width={s} height={s * 0.18} fill="#fff" opacity={0.45} />
      <ellipse cx={x - s * 0.15} cy={y - s / 2 - s * 0.07} rx={s * 0.15} ry={s * 0.09} fill="none" stroke={KC[k]} strokeWidth={s * 0.06} />
      <ellipse cx={x + s * 0.15} cy={y - s / 2 - s * 0.07} rx={s * 0.15} ry={s * 0.09} fill="none" stroke={KC[k]} strokeWidth={s * 0.06} />
      <circle cx={x} cy={y} r={s * 0.27} fill="#fff" />
      <text x={x} y={y + 2} fill={KC[k]} fontFamily={NUNITO} fontWeight={900} fontSize={s * 0.36} textAnchor="middle" dominantBaseline="central">
        {INI[k]}
      </text>
    </g>
  );

const Slot: React.FC<{ x: number; y: number; s?: number; o?: number }> = ({ x, y, s = 72, o = 1 }) =>
  o <= 0 ? null : <rect x={x - s / 2} y={y - s / 2} width={s} height={s} rx={12} fill="none" stroke={C.line} strokeWidth={5} strokeDasharray="10 9" opacity={o} />;

/** Arrow a -> b, bent sideways by `bend` px; p = draw progress. */
const Arrow: React.FC<{ a: Pt; b: Pt; bend?: number; color?: string; o?: number; p?: number; w?: number; gap?: number; dash?: string }> = ({ a, b, bend = 0, color = C.ink, o = 1, p = 1, w = 7, gap = 0, dash }) => {
  if (o <= 0 || p <= 0) return null;
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const L = Math.hypot(dx, dy) || 1;
  const u: Pt = [dx / L, dy / L];
  const n: Pt = [-u[1], u[0]];
  const s: Pt = [a[0] + u[0] * gap, a[1] + u[1] * gap];
  const e: Pt = [b[0] - u[0] * gap, b[1] - u[1] * gap];
  const c: Pt = [(s[0] + e[0]) / 2 + n[0] * bend, (s[1] + e[1]) / 2 + n[1] * bend];
  const tx = e[0] - c[0];
  const ty = e[1] - c[1];
  const tl = Math.hypot(tx, ty) || 1;
  const d: Pt = [tx / tl, ty / tl];
  const m: Pt = [-d[1], d[0]];
  const pt = (uu: number, v: number) => `${e[0] - d[0] * uu + m[0] * v},${e[1] - d[1] * uu + m[1] * v}`;
  return (
    <g opacity={o}>
      <path d={`M${s[0]} ${s[1]} Q${c[0]} ${c[1]} ${e[0]} ${e[1]}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" pathLength={1} strokeDasharray={dash ?? 1} strokeDashoffset={dash ? 0 : 1 - p} />
      {p > 0.92 && <polygon points={`${e[0]},${e[1]} ${pt(30, 15)} ${pt(30, -15)}`} fill={color} />}
    </g>
  );
};

const Mk: React.FC<{ ok: boolean; size?: number; o?: number }> = ({ ok, size = 48, o = 1 }) => (
  <svg width={size} height={size} viewBox="0 0 54 54" style={{ opacity: o, verticalAlign: 'middle' }}>
    <circle cx={27} cy={27} r={27} fill={ok ? GRN : RED} />
    {ok ? (
      <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    ) : (
      <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />
    )}
  </svg>
);

const Chip: React.FC<{ x: number; y: number; color?: string; fill?: string; size?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, color = C.ink, fill = C.card, size = 44, style, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, background: fill, border: `5px solid ${color === C.ink ? C.line : color}`, color, borderRadius: 22, padding: '8px 26px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', ...style }}>
    {children}
  </div>
);

const Eq: React.FC<{ x: number; y: number; tex: string; start: number; size?: number; color?: string; center?: boolean; until?: number }> = ({ x, y, tex, start, size = 58, color = C.ink, center, until }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: center ? 'translateX(-50%)' : undefined, opacity: until === undefined ? 1 : fadeTo(f, until, 0, 8) }}>
      <div style={fadeUp(f, start)}>
        <Tex tex={tex} size={size} color={color} />
      </div>
    </div>
  );
};

/** A row of separate Tex pieces that fade in one by one (gap keeps "=" and numbers apart). */
type Part = { tex: string; start: number; color?: string; pad?: number };
const Parts: React.FC<{ x: number; y: number; parts: Part[]; size?: number; gap?: number; o?: number }> = ({ x, y, parts, size = 58, gap = 18, o = 1 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap, whiteSpace: 'nowrap', opacity: o }}>
      {parts.map((p, i) => (
        <div key={i} style={{ ...fadeUp(f, p.start, 10), marginLeft: p.pad ?? 0 }}>
          <Tex tex={p.tex} size={size} color={p.color ?? C.ink} />
        </div>
      ))}
    </div>
  );
};

/** Trap card: red border + X, e.g. "E  120". */
const TrapCard: React.FC<{ x: number; y: number; letter: string; value: string; start: number; w?: number }> = ({ x, y, letter, value, start, w = 380 }) => {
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

const Note: React.FC<{ x: number; y: number; start: number; size?: number; color?: string; w?: number; children: React.ReactNode }> = ({ x, y, start, size = 40, color = C.muted, w, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, fontSize: size, fontWeight: 800, color, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, ...fadeUp(f, start) }}>{children}</div>
  );
};

// ---------- the kid row ----------

const SX = (i: number, gap = 230, n = 5) => 960 + (i - (n - 1) / 2) * gap;
const PERM5 = [2, 4, 1, 0, 3]; // gift owner held by kid i (nobody has their own)
const KY = 660; // kid circle y in the question scenes
const GY = 800; // gift y under the kid row

const KidRow: React.FC<{ n?: number; gap?: number; y?: number; kids?: number; gifts?: (number | null)[]; luckies?: number[]; gy?: number; o?: number; gs?: number; names?: boolean; r?: number; fs?: number }> = ({
  n = 5, gap = 230, y = KY, kids = 1, gifts, luckies, gy = GY, o = 1, gs = 72, names = true, r = 40, fs = 50,
}) => (
  <g opacity={o}>
    {range(n).map((i) => (
      <Kid key={i} x={SX(i, gap, n)} y={y} k={i} r={r} fs={fs} name={names} o={kids} lucky={luckies?.[i] ?? 0} />
    ))}
    {gifts &&
      gifts.map((g, i) => (g === null ? <Slot key={i} x={SX(i, gap, n)} y={gy} s={gs} /> : <Gift key={i} x={SX(i, gap, n)} y={gy} k={g} s={gs} lucky={luckies?.[i] ?? 0} />))}
  </g>
);

const CHOICES = ['44', '60', '76', '96', '120'];

const ChoiceRow: React.FC<{ y: number; lit?: (i: number) => number; start?: (i: number) => number }> = ({ y, lit, start }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 100, top: y, display: 'flex', gap: 22 }}>
      {CHOICES.map((c, i) => {
        const l = lit ? lit(i) : 0;
        return (
          <div key={c} style={{ ...fadeUp(f, start ? start(i) : 4, 10), background: l > 0.5 ? C.primarySoft : C.card, border: `4px solid ${l > 0.5 ? C.primary : 'transparent'}`, borderRadius: 18, padding: '8px 26px', fontSize: 46, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: C.muted, fontSize: 34, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

const QCard: React.FC<{ mark: number }> = ({ mark }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 100, top: 160, width: 1720, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '24px 50px', fontSize: 44, fontWeight: 600, lineHeight: 1.35, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
      Five kids each bring a gift. The gifts are mixed up and handed back at random, one to each kid. In how many ways does <Mark on={mark}>at least one</Mark> kid get back their own gift?
    </div>
  );
};

const VCard: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 100, top: 165, width: 1720, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '26px 50px', fontSize: 52, fontWeight: 700, lineHeight: 1.4, textWrap: 'balance', boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
      <b style={{ color: C.primary }}>6</b> kids swap gifts. In how many ways is <b>at least one</b> kid lucky?
    </div>
  );
};

// ---------- side table: shuffles with nobody lucky ----------

type TRow = { k: string; v: string; start: number; hl?: [number, number] };
const ToolTable: React.FC<{ rows: TRow[]; start?: number }> = ({ rows, start = -100 }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 1330, top: 160, width: 540, fontSize: 46, fontWeight: 900, color: PUR, ...fadeUp(f, start) }}>Nobody lucky</div>
      {rows.map((r, i) => {
        const h = r.hl ? pulse(f, r.hl[0], r.hl[1]) : 0;
        return (
          <div key={i} style={{ position: 'absolute', left: 1330, top: 232 + i * 88, width: 540, height: 72, boxSizing: 'border-box', display: 'flex', alignItems: 'center', gap: 20, padding: '0 30px', background: h > 0.4 ? C.primarySoft : C.card, border: `4px solid ${h > 0.4 ? C.primary : C.line}`, borderRadius: 20, fontSize: 46, fontWeight: 800, color: C.muted, ...fadeUp(f, r.start) }}>
            <span>{r.k}</span>
            <span>→</span>
            <span style={{ fontSize: 60, fontWeight: 900, color: C.ink }}>{r.v}</span>
          </div>
        );
      })}
    </>
  );
};

// ---------- pause scenes ----------

const makePause = (variant: boolean): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      {variant ? (
        <>
          <VCard />
          <Stage>
            <KidRow n={6} gap={200} y={380} gy={530} gifts={[3, 5, 0, 1, 2, 4]} />
          </Stage>
        </>
      ) : (
        <>
          <QCard mark={-100} />
          <ChoiceRow y={430} start={() => -100} />
        </>
      )}
      <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.62)', transformOrigin: `960px ${variant ? 560 : 530}px`, opacity: ease(f, 0, 6) }}>
        <Countdown scene={scene} seconds={5} x={960} y={variant ? 900 : 800} tick={TICK} />
      </div>
    </>
  );
};

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const rnd = mulberry32(11);
  const pile = range(5).map(() => [960 + (rnd() - 0.5) * 520, 400 + (rnd() - 0.5) * 120] as Pt);
  const land = Math.max(50, Math.round(scene.frames * 0.45));
  const e = ease(f, land, 30);
  return (
    <>
      <Stage>
        <KidRow y={KY} kids={ease(f, 0, 8)} />
        {range(5).map((k) => {
          const slotX = SX(PERM5.indexOf(k));
          const fall = 1 - ease(f, k * 3, 16);
          const jit = 1 - e;
          const px = pile[k][0] + Math.sin(f * 0.17 + k * 1.9) * 70 * jit;
          const py = pile[k][1] + Math.cos(f * 0.21 + k * 2.3) * 40 * jit - fall * 340;
          return <Gift key={k} x={lerp(px, slotX, e)} y={lerp(py, GY, e)} k={k} rot={Math.sin(f * 0.13 + k * 2) * 24 * jit} />;
        })}
      </Stage>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 130, textAlign: 'center', fontSize: 210, fontWeight: 900, color: PUR, lineHeight: 1, opacity: ease(f, land + 6, 14), transform: `scale(${0.85 + 0.15 * ease(f, land + 6, 14)})` }}>?</div>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <QCard mark={at(scene, 1, 0.35)} />
      <ChoiceRow
        y={440}
        lit={(i) => {
          const s = at(scene, 2, 0.28 + i * 0.14);
          return f >= s && f < s + 20 ? 1 : 0;
        }}
      />
      <Stage>
        <KidRow gifts={PERM5} />
      </Stage>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = at(scene, 1);
  const l2 = at(scene, 2);
  const labelO = fadeTo(f, l2, 0, 8);
  const lucky = ease(f, at(scene, 1, 0.35), 10);
  const tiles: { t: string; at: number; ok: boolean; nock?: boolean }[] = [
    { t: '0', at: at(scene, 2, 0.72), ok: false },
    { t: '1', at: at(scene, 2, 0.05), ok: true },
    { t: '2', at: at(scene, 2, 0.3), ok: true },
    { t: '3', at: at(scene, 2, 0.4), ok: true },
    { t: '4', at: at(scene, 2, 0.5), ok: true, nock: true },
    { t: '5', at: at(scene, 2, 0.55), ok: true },
  ];
  return (
    <>
      <QCard mark={-100} />
      <ChoiceRow y={440} start={() => -100} />
      <div style={{ opacity: labelO }}>
        <Chip x={100} y={528} color={C.primary} fill={C.primarySoft} size={40} style={fadeUp(f, l1 + 6)}>
          lucky = gets their own gift back
        </Chip>
        <Chip x={1020} y={528} color={PUR} fill={C.violetSoft} size={40} style={fadeUp(f, at(scene, 1, 0.65))}>
          goal: at least 1 lucky kid
        </Chip>
      </div>
      <div style={{ position: 'absolute', left: 100, top: 524, display: 'flex', gap: 18, opacity: 1 - labelO }}>
        {tiles.map((t, i) => {
          const done = f >= t.at;
          return (
            <div key={i} style={{ ...fadeUp(f, l2 + i * 3, 10), width: 210, height: 80, boxSizing: 'border-box', borderRadius: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, fontSize: 48, fontWeight: 900, background: done ? (t.ok ? 'rgba(33,196,93,0.16)' : '#eceef3') : C.card, border: `4px solid ${done ? (t.ok ? GRN : C.line) : C.line}`, color: done && !t.ok ? C.muted : C.ink, textDecoration: done && !t.ok ? 'line-through' : 'none', boxShadow: '0 4px 14px rgba(30,40,80,0.06)' }}>
              {t.t} <span style={{ fontSize: 34, fontWeight: 800, color: C.muted, textDecoration: 'none' }}>lucky</span>
              {done && t.ok && !t.nock && <Mk ok size={36} />}
            </div>
          );
        })}
      </div>
      <Stage>
        <KidRow gifts={[0, null, null, null, null]} luckies={[lucky, 0, 0, 0, 0]} />
      </Stage>
    </>
  );
};

// ----- Solution 1 -----

const Total: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = at(scene, 1);
  const l2 = at(scene, 2);
  const picks = [at(scene, 1, 0.08), at(scene, 1, 0.3), at(scene, 1, 0.52), at(scene, 1, 0.66), at(scene, 1, 0.8)];
  const take = [2, 4, 1, 0, 3]; // which pool gift kid i takes
  const poolX = (k: number) => 960 + (k - 2) * 130;
  const slotX = (i: number) => SX(i);
  const early = fadeTo(f, l2, 0, 8);
  return (
    <>
      <Text x={960} y={160} w={900} size={64} weight={900} color={C.ink} align="center" style={{ ...fadeUp(f, 0), opacity: ease(f, 0, 12) * early }}>
        All ways
      </Text>
      {range(5).map((i) => (
        <div key={i} style={{ position: 'absolute', left: slotX(i) - 80, top: 466, width: 160, textAlign: 'center', fontSize: 72, fontWeight: 900, color: PUR, opacity: ease(f, picks[i] - 6, 8) * early }}>
          {5 - i}
        </div>
      ))}
      <Stage>
        <g opacity={early}>
          <KidRow y={600} gy={745} gs={80} />
          {range(5).map((i) => {
            const k = take[i];
            const e = ease(f, picks[i], 18);
            const x = lerp(poolX(k), slotX(i), e);
            const y = lerp(320, 745, e);
            const sc = f < l1 ? 0 : 1;
            return sc ? <Gift key={i} x={x} y={y} k={k} s={80} o={ease(f, l1, 8)} /> : null;
          })}
        </g>
      </Stage>
      <Eq x={960} y={290} tex="5 \times 4 \times 3 \times 2 \times 1 = 120" start={at(scene, 2, 0.35)} size={86} center />
      <Chip x={960 - 230} y={440} color={GRN} fill="rgba(33,196,93,0.12)" size={64} style={fadeUp(f, at(scene, 2, 0.8))}>
        120 ways in all
      </Chip>
    </>
  );
};

const Tools: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = at(scene, 1);
  const l2 = at(scene, 2);
  const l3 = at(scene, 3);
  const l4 = at(scene, 4);
  // L0: two kids swap
  const s0 = ease(f, at(scene, 0, 0.3), 24);
  const o0 = fadeTo(f, l1, 0, 8);
  // L1: three kids
  const tri: Pt[] = [[480, 300], [660, 590], [300, 590]]; // A top, B right, C left
  const rowsA = [[1, 2, 0], [2, 0, 1]];
  const phase2 = f >= at(scene, 1, 0.5);
  const ph = phase2 ? 1 : 0;
  const p1 = ease(f, at(scene, 1, ph ? 0.52 : 0.12), 18);
  const o1 = ease(f, l1, 8) * fadeTo(f, l2, 0, 8);
  const cols3 = [930, 1060, 1190];
  // L2: four kids
  const o2 = ease(f, l2, 8) * fadeTo(f, l3, 0, 8);
  const k4 = [220, 500, 780, 1060];
  // L3: forced rows
  const o3 = ease(f, l3, 8);
  const cols4 = [260, 400, 540, 680];
  const R3 = [[1, 0, 3, 2], [2, 0, 3, 1], [3, 0, 1, 2]];
  return (
    <>
      <ToolTable
        rows={[
          { k: '2 kids', v: '1', start: at(scene, 0, 0.78) },
          { k: '3 kids', v: '2', start: at(scene, 1, 0.9) },
          { k: '4 kids', v: '9', start: at(scene, 4, 0.7) },
        ]}
        start={at(scene, 0, 0.1)}
      />
      <Stage>
        {/* L0 */}
        <g opacity={o0 * ease(f, 0, 8)}>
          <Kid x={420} y={420} k={0} r={46} />
          <Kid x={840} y={420} k={1} r={46} />
          <Gift x={lerp(420, 840, s0)} y={lerp(280, 580, s0)} k={0} s={90} />
          <Gift x={lerp(840, 420, s0)} y={lerp(280, 580, s0)} k={1} s={90} />
        </g>
        {/* L1 */}
        <g opacity={o1}>
          {rowsA[ph].map((g, i) => {
            // gift g (owner) flows to kid i
            return <Arrow key={`${ph}-${i}`} a={tri[g]} b={tri[i]} bend={ph ? 40 : 40} color={ph ? C.blue : PUR} p={p1} w={8} gap={62} />;
          })}
          {tri.map((p, i) => (
            <Kid key={i} x={p[0]} y={p[1]} k={i} r={46} name={false} />
          ))}
          {cols3.map((x, c) => (
            <Kid key={c} x={x} y={250} k={c} r={30} fs={36} name={false} />
          ))}
          {rowsA.map((row, r) =>
            row.map((g, c) => <Gift key={`${r}-${c}`} x={cols3[c]} y={360 + r * 110} k={g} s={80} o={ease(f, at(scene, 1, r ? 0.62 : 0.3), 10)} />),
          )}
        </g>
        {/* L2 */}
        <g opacity={o2}>
          {k4.map((x, i) => (
            <Kid key={i} x={x} y={470} k={i} r={46} />
          ))}
          <Gift x={k4[0]} y={290} k={0} s={90} />
          {[1, 2, 3].map((i) => (
            <Arrow key={i} a={[k4[0], 290]} b={[k4[i], 470]} bend={i === 1 ? -30 : -70} color={GRN} dash="14 12" w={7} gap={62} o={ease(f, at(scene, 2, 0.45 + i * 0.12), 10)} />
          ))}
        </g>
        {/* L3 */}
        <g opacity={o3}>
          {cols4.map((x, c) => (
            <Kid key={c} x={x} y={250} k={c} r={30} fs={36} name={false} />
          ))}
          {R3.map((row, r) =>
            row.map((g, c) => {
              const y = 360 + r * 110;
              const fillAt = c === 1 ? at(scene, 3, 0.1) : c === 0 ? at(scene, 3, 0.4 + r * 0.12) : at(scene, 3, 0.7 + r * 0.05);
              const o = ease(f, fillAt, 10);
              return (
                <g key={`${r}-${c}`}>
                  <Slot x={cols4[c]} y={y} s={80} o={1 - o} />
                  <Gift x={cols4[c]} y={y} k={g} s={80} o={o} />
                </g>
              );
            }),
          )}
          <rect x={cols4[1] - 52} y={360 - 52} width={104} height={110 * 2 + 104} rx={20} fill="none" stroke={GRN} strokeWidth={6} strokeDasharray="12 10" opacity={ease(f, l3 + 6, 10)} />
        </g>
      </Stage>
      {/* L1 text labels */}
      <div style={{ opacity: o2 }}>
        <Chip x={640} y={600} color={GRN} fill="rgba(33,196,93,0.12)" size={60} style={fadeUp(f, at(scene, 2, 0.75))}>
          3 choices
        </Chip>
      </div>
      {R3.map((_, r) => (
        <Note key={r} x={820} y={340 + r * 110} start={at(scene, 3, 0.85)} size={40} color={C.muted}>
          <span style={{ opacity: o3 }}>rest forced</span>
        </Note>
      ))}
      <Eq x={260} y={655} tex="3 \times 3 = 9" start={l4 + 4} size={84} color={GRN} />
    </>
  );
};

const CASE_X = 80;
const CY = (i: number) => 170 + i * 82;

/** One row of the "sort by lucky kids" table: label + pieces. */
const CaseRow: React.FC<{ i: number; label: string; parts: Part[]; start: number; size?: number; ly?: number; lw?: number }> = ({ i, label, parts, start, size = 56, ly, lw = 300 }) => {
  const f = useCurrentFrame();
  const y = ly ?? CY(i);
  return (
    <>
      <div style={{ position: 'absolute', left: CASE_X, top: y + 6, width: lw, fontSize: 46, fontWeight: 900, color: PUR, whiteSpace: 'nowrap', ...fadeUp(f, start) }}>{label}</div>
      <Parts x={CASE_X + lw + 20} y={y} parts={parts.map((p) => (p.tex.startsWith('=') ? { ...p, pad: 14 } : p))} size={size} gap={4} />
    </>
  );
};

const PAIRS = ['AB', 'AC', 'AD', 'AE', 'BC', 'BD', 'BE', 'CD', 'CE', 'DE'];

const Cases: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [l2, l3, l4, l5] = [at(scene, 2), at(scene, 3), at(scene, 4), at(scene, 5)];
  const rows: TRow[] = [
    { k: '2 kids', v: '1', start: -100, hl: [at(scene, 3, 0.7), at(scene, 3, 0.95)] },
    { k: '3 kids', v: '2', start: -100, hl: [at(scene, 2, 0.5), at(scene, 2, 0.75)] },
    { k: '4 kids', v: '9', start: -100, hl: [at(scene, 0, 0.55), at(scene, 0, 0.95)] },
  ];
  const strip2 = ease(f, l2, 8) * fadeTo(f, l3, 0, 8);
  const strip3 = ease(f, l3, 8) * fadeTo(f, l4, 0, 8);
  const strip4 = ease(f, l4, 8) * fadeTo(f, l5, 0, 8);
  const eliDrop = ease(f, at(scene, 4, 0.4), 18);
  return (
    <>
      <ToolTable rows={rows} />
      <CaseRow i={0} label="exactly 1" start={at(scene, 0, 0.05)} parts={[{ tex: '5', start: at(scene, 0, 0.22) }, { tex: '{}\\times 9', start: at(scene, 0, 0.75) }, { tex: '= 45', start: at(scene, 1, 0.35), color: GRN }]} />
      <Note x={760} y={CY(0) + 14} start={at(scene, 0, 0.8)} size={36}>pick who, the other 4 miss</Note>
      <CaseRow i={1} label="exactly 2" start={at(scene, 2, 0.05)} parts={[{ tex: '10', start: at(scene, 2, 0.5) }, { tex: '{}\\times 2', start: at(scene, 2, 0.62) }, { tex: '= 20', start: at(scene, 2, 0.8), color: GRN }]} />
      <CaseRow i={2} label="exactly 3" start={at(scene, 3, 0.05)} parts={[{ tex: '10', start: at(scene, 3, 0.55) }, { tex: '{}\\times 1', start: at(scene, 3, 0.72) }, { tex: '= 10', start: at(scene, 3, 0.85), color: GRN }]} />
      <CaseRow i={3} label="exactly 4" start={at(scene, 4, 0.05)} parts={[{ tex: '0', start: at(scene, 4, 0.6), color: RED }]} />
      <Note x={CASE_X + 330 + 60} y={CY(3) + 14} start={at(scene, 4, 0.6)} size={40} color={RED}>impossible</Note>
      <CaseRow i={4} label="exactly 5" start={at(scene, 4, 0.7)} parts={[{ tex: '1', start: at(scene, 4, 0.78) }]} />

      {/* L2 pairs */}
      <div style={{ opacity: strip2 }}>
        {PAIRS.map((p, i) => (
          <Chip key={p} x={80 + i * 128} y={700} size={42} style={{ ...fadeUp(f, at(scene, 2, 0.08 + i * 0.03), 8), padding: '6px 14px', width: 112, justifyContent: 'center' }}>
            {p}
          </Chip>
        ))}
        <Chip x={1400} y={700} color={GRN} fill="rgba(33,196,93,0.12)" size={56} style={fadeUp(f, at(scene, 2, 0.4))}>
          10 pairs
        </Chip>
      </div>
      {/* L3 groups */}
      <div style={{ opacity: strip3 }}>
        {[['ABC', 'DE'], ['ADE', 'BC']].map(([g, r], i) => (
          <div key={g} style={{ position: 'absolute', left: 80 + i * 560, top: 700, display: 'flex', alignItems: 'center', gap: 16, fontSize: 40, fontWeight: 800, color: C.muted, ...fadeUp(f, at(scene, 3, 0.18 + i * 0.12), 10) }}>
            <span style={{ background: C.card, border: `5px solid ${GOLD}`, borderRadius: 18, padding: '6px 18px', color: C.ink, fontSize: 44, fontWeight: 900 }}>{g}</span>
            <span>leaves out</span>
            <span style={{ background: C.card, border: `5px solid ${C.line}`, borderRadius: 18, padding: '6px 18px', color: C.ink, fontSize: 44, fontWeight: 900 }}>{r}</span>
          </div>
        ))}
        <Chip x={1230} y={700} color={GRN} fill="rgba(33,196,93,0.12)" size={56} style={fadeUp(f, at(scene, 3, 0.45))}>
          10 groups
        </Chip>
      </div>
      {/* L4 four stars, then Eli */}
      <Stage>
        <g opacity={strip4}>
          {range(5).map((i) => {
            const x = 300 + i * 150;
            const star = i < 4 ? ease(f, at(scene, 4, 0.06 + i * 0.05), 8) : ease(f, at(scene, 4, 0.55), 8);
            return (
              <g key={i}>
                <Kid x={x} y={690} k={i} r={34} fs={42} name={false} lucky={star} />
                {i < 4 && <Gift x={x} y={770} k={i} s={50} lucky={star} o={ease(f, at(scene, 4, 0.04), 8)} />}
                {i === 4 && <Gift x={x} y={lerp(610, 770, eliDrop)} k={4} s={50} lucky={star} o={ease(f, at(scene, 4, 0.3), 8)} />}
              </g>
            );
          })}
        </g>
      </Stage>
      {/* L5 total */}
      <CaseRow
        i={5}
        ly={610}
        label="total"
        start={l5 + 2}
        size={62}
        parts={[
          { tex: '45', start: at(scene, 5, 0.04) },
          { tex: '{}+ 20', start: at(scene, 5, 0.15) },
          { tex: '{}+ 10', start: at(scene, 5, 0.26) },
          { tex: '{}+ 0', start: at(scene, 5, 0.37) },
          { tex: '{}+ 1', start: at(scene, 5, 0.48) },
          { tex: '= 76', start: at(scene, 5, 0.66), color: GRN },
        ]}
      />
      <Confetti x={1600} y={690} start={at(scene, 5, 0.66)} seed={5} />
      <Answer x={1600} y={690} value="76" start={at(scene, 5, 0.66)} chime={CHIME} />
      <Chip x={1130} y={705} color={GRN} fill="rgba(33,196,93,0.12)" size={52} style={fadeUp(f, at(scene, 5, 0.82))}>
        Choice C
      </Chip>
    </>
  );
};

// ----- Solution 2 -----

type EqTerm = { tex: string; start: number; color?: string };
const EqRow: React.FC<{ terms: EqTerm[]; o?: number }> = ({ terms, o = 1 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 80, top: 160, display: 'flex', alignItems: 'center', gap: 22, whiteSpace: 'nowrap', opacity: o }}>
      {terms.map((t, i) => (
        <div key={i} style={fadeUp(f, t.start, 10)}>
          <Tex tex={t.tex} size={76} color={t.color ?? C.ink} />
        </div>
      ))}
    </div>
  );
};

const OX = (i: number) => 150 + i * 190;
const OKY = 380;
const OGY = 540;

const permAt = (f: number, steps: { t: number; perm: (number | null)[] }[]) => {
  let idx = 0;
  steps.forEach((s, i) => {
    if (f >= s.t) idx = i;
  });
  const cur = steps[idx];
  const prev = steps[Math.max(0, idx - 1)];
  return { cur: cur.perm, prev: prev.perm, e: idx === 0 ? 1 : ease(f, cur.t, 16) };
};

const Overlaps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [l1, l2, l3, l4, l5, l6] = [1, 2, 3, 4, 5, 6].map((i) => at(scene, i));
  const titleO = ease(f, 0, 10) * fadeTo(f, l2 - 4, 0, 8);
  const steps = [
    { t: 0, perm: [0, 2, 3, 4, 1] },
    { t: at(scene, 1, 0.4), perm: [0, 3, 4, 1, 2] },
    { t: at(scene, 1, 0.7), perm: [0, 4, 1, 2, 3] },
    { t: l3, perm: [0, 1, 3, 4, 2] },
    { t: l5, perm: [0, 1, 2, 4, 3] },
  ];
  const { cur, prev, e } = permAt(f, steps);
  const luck = [
    ease(f, at(scene, 1, 0.1), 10),
    f >= l3 ? ease(f, at(scene, 3, 0.4), 10) : 0,
    f >= l5 ? ease(f, at(scene, 5, 0.05), 10) : 0,
    0,
    0,
  ];
  const chipsO = ease(f, at(scene, 2, 0.3), 8);
  const tr = f >= l5;
  return (
    <>
      <div style={{ position: 'absolute', left: 80, top: 168, fontSize: 64, fontWeight: 900, color: PUR, opacity: titleO }}>add, then fix the double counting</div>
      <EqRow
        terms={[
          { tex: '120', start: at(scene, 2, 0.75) },
          { tex: '{}- 60', start: at(scene, 4, 0.82), color: RED },
          { tex: '{}+ 20', start: at(scene, 6, 0.75), color: GRN },
        ]}
      />
      <Stage>
        <g>
          {range(5).map((i) => (
            <Kid key={i} x={OX(i)} y={OKY} k={i} r={40} lucky={luck[i]} o={ease(f, 4, 10)} />
          ))}
          {range(5).map((k) => {
            const si = prev.indexOf(k);
            const sj = cur.indexOf(k);
            return <Gift key={k} x={lerp(OX(si), OX(sj), e)} y={OGY} k={k} s={76} lucky={luck[sj]} o={ease(f, 8, 10)} />;
          })}
        </g>
      </Stage>
      {/* L1 */}
      <Eq x={80} y={640} tex="4 \times 3 \times 2 \times 1 = 24" start={at(scene, 1, 0.55)} size={70} until={l2} />
      {/* L2 chips */}
      <div style={{ opacity: chipsO * fadeTo(f, l4, 0, 8) }}>
        <div style={{ position: 'absolute', left: 80, top: 620, display: 'flex', gap: 16 }}>
          {range(5).map((i) => {
            const hot = i < 2 ? pulse(f, at(scene, 3, 0.1), at(scene, 3, 0.8)) : 0;
            return (
              <div key={i} style={{ ...fadeUp(f, at(scene, 2, 0.28 + i * 0.05), 8), display: 'flex', alignItems: 'center', gap: 10, background: hot > 0.4 ? 'rgba(245,181,10,0.18)' : C.card, border: `4px solid ${hot > 0.4 ? GOLD : C.line}`, borderRadius: 18, padding: '6px 16px', fontSize: 46, fontWeight: 900 }}>
                <span style={{ width: 42, height: 42, borderRadius: 21, background: KC[i], color: '#fff', fontSize: 30, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{INI[i]}</span>
                24
              </div>
            );
          })}
        </div>
        <Note x={1090} y={632} start={at(scene, 2, 0.28)} size={40}>lucky ways each</Note>
      </div>
      <Eq x={80} y={715} tex="5 \times 24 = 120" start={at(scene, 2, 0.6)} size={70} until={l3} />
      {/* L3 counted twice */}
      <div style={{ opacity: fadeTo(f, l4, 0, 8) }}>
        <Note x={80} y={725} start={at(scene, 3, 0.3)} size={46} color="#b7790a">Ava and Ben both lucky: counted twice</Note>
      </div>
      {/* L4 equation */}
      <Eq x={80} y={640} tex="10 \times 6 = 60" start={at(scene, 4, 0.5)} size={70} color={RED} until={l5} />
      {/* L5 tracker */}
      <div style={{ position: 'absolute', left: 1180, top: 250, width: 680, opacity: tr ? 1 : 0 }}>
        <Parts x={0} y={40} size={72} parts={[{ tex: '+3', start: at(scene, 5, 0.3), color: GRN }]} />
        <Note x={210} y={60} start={at(scene, 5, 0.3)} size={42}>added 3 times</Note>
        <Parts x={0} y={140} size={72} parts={[{ tex: '{}- 3', start: at(scene, 5, 0.5), color: RED }]} />
        <Note x={210} y={160} start={at(scene, 5, 0.5)} size={42}>taken away 3 times</Note>
        <div style={{ position: 'absolute', left: 0, top: 240, width: 620, height: 5, background: C.line, opacity: ease(f, at(scene, 5, 0.62), 8) }} />
        <Parts x={0} y={255} size={72} parts={[{ tex: '0', start: at(scene, 5, 0.65), color: RED }]} />
        <Note x={210} y={275} start={at(scene, 5, 0.65)} size={42} color={RED}>so far: gone!</Note>
        <Parts x={0} y={360} size={72} parts={[{ tex: '{}+ 1', start: at(scene, 5, 0.82), color: GRN }]} />
        <Note x={210} y={380} start={at(scene, 5, 0.82)} size={42}>add it back</Note>
      </div>
      {/* L6 */}
      <Eq x={80} y={640} tex="10 \times 2 = 20" start={at(scene, 6, 0.4)} size={70} color={GRN} />
    </>
  );
};

const OverlapsFinish: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [l1, l2] = [at(scene, 1), at(scene, 2)];
  const four = ease(f, at(scene, 0, 0.12), 10);
  const five = ease(f, at(scene, 0, 0.72), 10);
  return (
    <>
      <EqRow
        terms={[
          { tex: '120', start: -100 },
          { tex: '{}- 60', start: -100, color: RED },
          { tex: '{}+ 20', start: -100, color: GRN },
          { tex: '{}- 5', start: at(scene, 0, 0.5), color: RED },
          { tex: '{}+ 1', start: at(scene, 0, 0.9), color: GRN },
          { tex: '= 76', start: l1 + 28, color: GRN },
        ]}
        o={fadeTo(f, l2, 0, 8)}
      />
      <div style={{ opacity: fadeTo(f, l2, 0, 8) }}>
        <Stage>
          {range(5).map((i) => (
            <Kid key={i} x={OX(i)} y={OKY} k={i} r={40} lucky={i < 4 ? four : i === 4 ? five : 0} />
          ))}
          {range(5).map((i) => (
            <Gift key={i} x={OX(i)} y={OGY} k={i} s={76} lucky={i < 4 ? four : five} />
          ))}
        </Stage>
        <Eq x={80} y={640} tex="5 \times 1 = 5" start={at(scene, 0, 0.4)} size={70} color={RED} />
        <Note x={620} y={656} start={at(scene, 0, 0.7)} size={46}>all five: 1</Note>
      </div>
      <div style={{ opacity: fadeTo(f, l2, 0, 8) }}>
        <Note x={OX(4) - 60} y={290} start={at(scene, 0, 0.52)} size={36}>forced</Note>
      </div>
      <Chime start={l1 + 28} />
      <Chip x={560} y={420} color={PUR} fill={C.violetSoft} size={60} style={fadeUp(f, l2 + 6)}>
        Pick me when there are lots of kids
      </Chip>
    </>
  );
};

// ----- traps -----

const TRY = [170, 330, 490, 650];

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l5 = at(scene, 5);
  const o = fadeTo(f, l5, 0, 8);
  const l2 = at(scene, 2);
  return (
    <>
      <div style={{ opacity: o }}>
        <TrapCard x={80} y={TRY[0]} letter="A" value="44" start={at(scene, 0, 0.05)} />
        <Parts x={520} y={TRY[0] + 4} size={58} parts={[{ tex: '120 - 76 = 44', start: at(scene, 0, 0.35) }]} />
        <Note x={520} y={TRY[0] + 80} start={at(scene, 0, 0.6)} size={40} color={RED}>nobody lucky: the opposite!</Note>

        <TrapCard x={80} y={TRY[1]} letter="B" value="60" start={at(scene, 1, 0.05)} />
        <Parts x={520} y={TRY[1] + 4} size={58} parts={[{ tex: '120 - 60 = 60', start: at(scene, 1, 0.5) }]} />
        <Note x={520} y={TRY[1] + 80} start={at(scene, 1, 0.65)} size={40} color={RED}>stopped halfway</Note>
        <Parts x={1180} y={TRY[1] + 4} size={62} parts={[{ tex: '+3', start: at(scene, 2, 0.3), color: GRN }, { tex: '{}- 3', start: at(scene, 2, 0.5), color: RED }, { tex: '= 0', start: at(scene, 2, 0.7) }]} />
        <Note x={1180} y={TRY[1] + 80} start={l2 + 20} size={40} color={RED}>it vanishes!</Note>

        <TrapCard x={80} y={TRY[2]} letter="D" value="96" start={at(scene, 3, 0.05)} />
        <Parts x={520} y={TRY[2] + 4} size={58} parts={[{ tex: '120 - 24 = 96', start: at(scene, 3, 0.4) }]} />
        <Note x={520} y={TRY[2] + 80} start={at(scene, 3, 0.55)} size={40} color={RED}>only one kid’s 24 taken away</Note>

        <TrapCard x={80} y={TRY[3]} letter="E" value="120" start={at(scene, 4, 0.05)} />
        <Parts x={520} y={TRY[3] + 4} size={58} parts={[{ tex: '5 \\times 4 \\times 3 \\times 2 \\times 1 = 120', start: at(scene, 4, 0.4) }]} />
        <Note x={520} y={TRY[3] + 80} start={at(scene, 4, 0.6)} size={40} color={RED}>every way, even nobody lucky</Note>
      </div>
      <div style={{ opacity: ease(f, l5, 10) }}>
        <Chip x={960 - 680} y={250} color={C.primary} fill={C.primarySoft} size={66} style={{ whiteSpace: 'nowrap', width: 1360, justifyContent: 'center', textAlign: 'center', ...fadeUp(f, l5 + 4) }}>
          At least one? Ask what’s left out.
        </Chip>
        <div style={{ position: 'absolute', left: 960 - 190, top: 480, width: 380, height: 100, boxSizing: 'border-box', borderRadius: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14, fontSize: 56, fontWeight: 900, background: '#eceef3', border: `4px solid ${C.line}`, color: C.muted, textDecoration: 'line-through', ...fadeUp(f, at(scene, 5, 0.5)) }}>
          0 lucky
        </div>
      </div>
    </>
  );
};

// ----- variant -----

const P6 = [3, 5, 0, 1, 2, 4]; // gift owner held by kid i after the shuffle
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const fay = Math.min(1, pop(f, at(scene, 0, 0.12), 30));
  const e = ease(f, at(scene, 0, 0.45), 40);
  return (
    <>
      <VCard />
      <Stage>
        {range(6).map((i) => (
          <Kid key={i} x={SX(i, 200, 6)} y={470} k={i} o={i === 5 ? fay : 1} />
        ))}
        {range(6).map((k) => {
          const x0 = SX(k, 200, 6);
          const x1 = SX(P6.indexOf(k), 200, 6);
          const wob = Math.sin(e * Math.PI) * 24 * (k % 2 ? 1 : -1);
          return <Gift key={k} x={lerp(x0, x1, e)} y={620 + wob} k={k} s={76} o={k === 5 ? fay : 1} />;
        })}
      </Stage>
    </>
  );
};

const VAnswer: SceneComponent = ({ scene }) => {
  const l6 = at(scene, 6);
  const rows: TRow[] = [
    { k: '2 kids', v: '1', start: -100 },
    { k: '3 kids', v: '2', start: -100 },
    { k: '4 kids', v: '9', start: -100, hl: [at(scene, 2, 0.7), at(scene, 2, 0.95)] },
    { k: '5 kids', v: '44', start: at(scene, 0, 0.1), hl: [at(scene, 0, 0.55), at(scene, 0, 0.95)] },
  ];
  return (
    <>
      <ToolTable rows={rows} />
      <CaseRow i={0} label="exactly 1" start={at(scene, 0, 0.05)} parts={[{ tex: '6', start: at(scene, 0, 0.3) }, { tex: '{}\\times 44', start: at(scene, 0, 0.78) }, { tex: '= 264', start: at(scene, 1, 0.45), color: GRN }]} />
      <CaseRow i={1} label="exactly 2" start={at(scene, 2, 0.04)} parts={[{ tex: '15', start: at(scene, 2, 0.45) }, { tex: '{}\\times 9', start: at(scene, 2, 0.6) }, { tex: '= 135', start: at(scene, 2, 0.85), color: GRN }]} />
      <Note x={820} y={CY(1) + 14} start={at(scene, 2, 0.1)} size={36} w={480}>5 with Finn + 10 without</Note>
      <CaseRow i={2} label="exactly 3" start={at(scene, 3, 0.04)} parts={[{ tex: '20', start: at(scene, 3, 0.45) }, { tex: '{}\\times 2', start: at(scene, 3, 0.6) }, { tex: '= 40', start: at(scene, 3, 0.85), color: GRN }]} />
      <Note x={820} y={CY(2) + 14} start={at(scene, 3, 0.1)} size={36} w={480}>10 with Finn + 10 without</Note>
      <CaseRow i={3} label="exactly 4" start={at(scene, 4, 0.04)} parts={[{ tex: '15', start: at(scene, 4, 0.25) }, { tex: '{}\\times 1', start: at(scene, 4, 0.55) }, { tex: '= 15', start: at(scene, 4, 0.85), color: GRN }]} />
      <Note x={820} y={CY(3) + 14} start={at(scene, 4, 0.1)} size={36} w={480}>each leaves out a pair</Note>
      <CaseRow i={4} label="exactly 5" start={at(scene, 5, 0.05)} parts={[{ tex: '0', start: at(scene, 5, 0.3), color: RED }]} />
      <Note x={CASE_X + 330 + 60} y={CY(4) + 14} start={at(scene, 5, 0.3)} size={40} color={RED}>impossible</Note>
      <CaseRow i={5} label="exactly 6" start={at(scene, 5, 0.55)} parts={[{ tex: '1', start: at(scene, 5, 0.7) }]} />
      <CaseRow
        i={6}
        label="total"
        start={l6 + 2}
        size={60}
        parts={[
          { tex: '264', start: at(scene, 6, 0.04) },
          { tex: '{}+ 135', start: at(scene, 6, 0.14) },
          { tex: '{}+ 40', start: at(scene, 6, 0.26) },
          { tex: '{}+ 15', start: at(scene, 6, 0.34) },
          { tex: '{}+ 1', start: at(scene, 6, 0.44) },
          { tex: '= 455', start: at(scene, 6, 0.7), color: GRN },
        ]}
      />
      <Confetti x={1590} y={710} start={at(scene, 6, 0.7)} seed={8} />
      <Answer x={1590} y={710} value="455" start={at(scene, 6, 0.7)} chime={CHIME} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l2 = at(scene, 2);
  const o = fadeTo(f, l2, 0, 8);
  const bar = ease(f, at(scene, 1, 0.3), 24);
  const W = 1500;
  const w76 = (76 / 120) * W;
  return (
    <>
      <div style={{ opacity: o }}>
        <Chip x={110} y={190} color={C.primary} fill={C.primarySoft} size={52} style={{ whiteSpace: 'normal', width: 790, justifyContent: 'center', textAlign: 'center', padding: '24px 30px', ...fadeUp(f, at(scene, 0, 0.3)) }}>
          Sort by exactly how many
        </Chip>
        <Chip x={1010} y={190} color={PUR} fill={C.violetSoft} size={52} style={{ whiteSpace: 'normal', width: 800, justifyContent: 'center', textAlign: 'center', padding: '24px 30px', ...fadeUp(f, at(scene, 0, 0.55)) }}>
          Add the groups, fix the overlaps
        </Chip>
        <div style={{ position: 'absolute', left: 210, top: 480, width: W, height: 110, borderRadius: 30, background: '#eceef3', overflow: 'hidden', opacity: ease(f, at(scene, 1, 0.2), 10) }}>
          <div style={{ position: 'absolute', left: 0, top: 0, width: w76 * bar, height: 110, background: GRN }} />
          <div style={{ position: 'absolute', left: w76, top: 0, width: (W - w76) * bar, height: 110, background: RED, opacity: 0.85 }} />
          <div style={{ position: 'absolute', left: 0, top: 0, width: w76, height: 110, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 64, fontWeight: 900, opacity: ease(f, at(scene, 1, 0.45), 8) }}>76</div>
          <div style={{ position: 'absolute', left: w76, top: 0, width: W - w76, height: 110, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 64, fontWeight: 900, opacity: ease(f, at(scene, 1, 0.65), 8) }}>44</div>
        </div>
        <Note x={210} y={610} start={at(scene, 1, 0.45)} size={44} color={GRN}>someone lucky</Note>
        <Note x={210 + w76 + 20} y={610} start={at(scene, 1, 0.65)} size={44} color={RED}>nobody</Note>
        <Eq x={960} y={690} tex="76 + 44 = 120" start={at(scene, 1, 0.85)} size={72} center />
      </div>
      <SignOff start={at(scene, 2, 0.1)} text="Happy counting!" />
      <Confetti x={960} y={380} start={at(scene, 2, 0.3)} seed={3} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(false),
  total: Total,
  tools: Tools,
  cases: Cases,
  overlaps: Overlaps,
  'overlaps-finish': OverlapsFinish,
  traps: Traps,
  variant: Variant,
  try2: makePause(true),
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): five kids, scrambled gifts, one in mid-air with "?". No stars, no numbers.
export const Thumb: React.FC = () => {
  const xs = [90, 210, 330, 450, 570];
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Anyone', 'Get Their', <span key="o" style={{ color: C.primary }}>Own?</span>]}>
      <svg viewBox="0 0 660 640" style={{ width: '100%', height: '100%' }}>
        {xs.map((x, i) => (
          <Kid key={i} x={x} y={330} k={i} r={52} fs={62} name={false} />
        ))}
        {PERM5.map((g, i) => (i === 1 ? null : <Gift key={i} x={xs[i]} y={480} k={g} s={96} />))}
        <Gift x={xs[1] + 20} y={150} k={PERM5[1]} s={130} rot={-14} />
        <text x={xs[1] + 160} y={130} fill={PUR} fontFamily={NUNITO} fontWeight={900} fontSize={170} textAnchor="middle" dominantBaseline="central">?</text>
        <Arrow a={[xs[1] + 20, 232]} b={[xs[1], 410]} bend={-26} color={C.muted} dash="14 14" w={8} />
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
