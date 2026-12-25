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

export const SLUG = '2026-12-24-ann-bob-fussy-five';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const RED = C.red;
const GRN = C.green;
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


// ---------- kids, spots, books ----------

const GR = C.primary; // Ann
const VI = C.violet; // Bob
const GRY = '#9aa1b0';
const TC: Record<string, { s: string; f: string }> = {
  Ann: { s: GR, f: '#d5f5e8' },
  Bob: { s: VI, f: '#e4dfff' },
  Cal: { s: GRY, f: '#eceef3' },
  Dee: { s: GRY, f: '#eceef3' },
  Eve: { s: GRY, f: '#eceef3' },
};
const LEFT: Record<number, number> = { 5: 462, 6: 360, 7: 258 };
const PX = (i: number, n = 5) => LEFT[n] + 204 * i + 90;
const ROW_Y = 510; // spot centre; spot top = 420

/** A kid token: coloured name, face (mood 1 smile, -1 frown, 0 none). */
const Tok: React.FC<{ x: number; y?: number; n: string; mood?: number; o?: number; dy?: number; ring?: string; nameO?: number; r?: number }> = ({ x, y = ROW_Y, n, mood = 0, o = 1, dy = 0, ring, nameO = 1, r = 78 }) => {
  if (o <= 0) return null;
  const k = TC[n];
  const u = r / 78;
  return (
    <g opacity={o} transform={`translate(${x} ${y + dy}) scale(${u})`}>
      {ring && <circle r={92} fill="none" stroke={ring} strokeWidth={8} />}
      <circle r={78} fill={k.f} stroke={k.s} strokeWidth={7} />
      <text y={mood ? -26 : 4} fill={C.ink} fontFamily={NUNITO} fontWeight={900} fontSize={40} textAnchor="middle" dominantBaseline="central" opacity={nameO}>
        {n}
      </text>
      {mood !== 0 && (
        <g stroke={C.ink} strokeWidth={6} fill="none" strokeLinecap="round">
          <circle cx={-20} cy={8} r={3} fill={C.ink} />
          <circle cx={20} cy={8} r={3} fill={C.ink} />
          {mood > 0 ? <path d="M-24 28 Q0 54 24 28" /> : <path d="M-24 50 Q0 26 24 50" />}
        </g>
      )}
    </g>
  );
};

const Spot: React.FC<{ x: number; y?: number; o?: number; glow?: string; dim?: number }> = ({ x, y = ROW_Y, o = 1, glow, dim = 1 }) =>
  o <= 0 ? null : <rect x={x - 90} y={y - 90} width={180} height={180} rx={30} fill={glow ? `${glow}22` : '#eef0f4'} stroke={glow ?? C.line} strokeWidth={glow ? 8 : 5} opacity={o * dim} />;

const Spots: React.FC<{ n?: number; y?: number; o?: number }> = ({ n = 5, y = ROW_Y, o = 1 }) => (
  <>
    {range(n).map((i) => (
      <Spot key={i} x={PX(i, n)} y={y} o={o} />
    ))}
  </>
);

/** Rounded bracket over spots a..b (inclusive). */
const Brk: React.FC<{ a: number; b: number; color: string; o?: number; y?: number; n?: number }> = ({ a, b, color, o = 1, y = ROW_Y, n = 5 }) =>
  o <= 0 ? null : <rect x={PX(a, n) - 100} y={y - 100} width={PX(b, n) - PX(a, n) + 200} height={200} rx={44} fill={color} fillOpacity={0.1} stroke={color} strokeWidth={7} strokeDasharray="18 12" opacity={o} />;

/** "first" / "last" flags above the row ends. */
const Flags: React.FC<{ o?: number }> = ({ o = 1 }) => (
  <>
    <Text x={PX(0) - 90} y={355} w={300} size={40} weight={800} color={C.muted} style={{ opacity: o }}>
      ◂ first
    </Text>
    <Text x={PX(4) + 90 - 300} y={355} w={300} size={40} weight={800} color={C.muted} align="left" style={{ opacity: o, textAlign: 'right' }}>
      last ▸
    </Text>
  </>
);

const Cross: React.FC<{ x: number; y?: number; o?: number; s?: number }> = ({ x, y = ROW_Y, o = 1, s = 1 }) =>
  o <= 0 ? null : (
    <g opacity={o} transform={`translate(${x} ${y}) scale(${s})`}>
      <circle r={30} fill={RED} />
      <path d="M-12 -12 L12 12 M12 -12 L-12 12" stroke="#fff" strokeWidth={7} strokeLinecap="round" />
    </g>
  );

/** Two overlapping circles (Ann first / Bob last), optional box. */
const Venn2: React.FC<{ cx: number; cy: number; r: number; d: number; id: string; box?: { x: number; y: number; w: number; h: number }; o?: number; red?: number; good?: number; lensRing?: number; lensText?: string; labels?: boolean; fs?: number }> = ({ cx, cy, r, d, id, box, o = 1, red = 0, good = 0, lensRing = 0, lensText, labels, fs = 48 }) => {
  if (o <= 0) return null;
  const cl = cx - d / 2;
  const cr = cx + d / 2;
  const h = Math.sqrt(r * r - (d * d) / 4); // half the lens height
  return (
    <g opacity={o}>
      <defs>
        <clipPath id={`v2-${id}`}>
          <circle cx={cl} cy={cy} r={r} />
        </clipPath>
      </defs>
      {box && (
        <>
          <rect x={box.x} y={box.y} width={box.w} height={box.h} rx={28} fill={C.card} stroke={C.line} strokeWidth={5} />
          <rect x={box.x} y={box.y} width={box.w} height={box.h} rx={28} fill={GRN} fillOpacity={0.2 * good} />
        </>
      )}
      <g>
        <circle cx={cl} cy={cy} r={r} fill="#fff" />
        <circle cx={cr} cy={cy} r={r} fill="#fff" />
        <circle cx={cl} cy={cy} r={r} fill={GR} fillOpacity={0.2} />
        <circle cx={cr} cy={cy} r={r} fill={VI} fillOpacity={0.2} />
        <circle cx={cr} cy={cy} r={r} fill="#5b3fa0" fillOpacity={0.25} clipPath={`url(#v2-${id})`} />
        {red > 0 && (
          <>
            <circle cx={cl} cy={cy} r={r} fill={RED} fillOpacity={0.35 * red} />
            <circle cx={cr} cy={cy} r={r} fill={RED} fillOpacity={0.35 * red} />
          </>
        )}
        <circle cx={cl} cy={cy} r={r} fill="none" stroke={GR} strokeWidth={7} />
        <circle cx={cr} cy={cy} r={r} fill="none" stroke={VI} strokeWidth={7} />
      </g>
      {lensRing > 0 && <path d={`M${cx} ${cy - h} A${r} ${r} 0 0 1 ${cx} ${cy + h} A${r} ${r} 0 0 1 ${cx} ${cy - h} Z`} fill="none" stroke={C.ink} strokeWidth={9} strokeLinejoin="round" opacity={lensRing} />}
      {labels && (
        <>
          <text x={cl - (r - d / 2) / 2 - 12} y={cy - 28} fill={GR} fontFamily={NUNITO} fontWeight={900} fontSize={34} textAnchor="middle" dominantBaseline="central">Ann</text>
          <text x={cr + (r - d / 2) / 2 + 12} y={cy - 28} fill={VI} fontFamily={NUNITO} fontWeight={900} fontSize={34} textAnchor="middle" dominantBaseline="central">Bob</text>
        </>
      )}
      {lensText && (
        <text x={cx} y={cy} fill={C.ink} fontFamily={NUNITO} fontWeight={900} fontSize={fs + 8} textAnchor="middle" dominantBaseline="central">{lensText}</text>
      )}
    </g>
  );
};

/** A book spine. kind: 'atlas' | 'comic' | 'plain'. */
const Book: React.FC<{ x: number; y: number; kind: 'atlas' | 'comic' | 'plain'; h?: number; o?: number; named?: number; ring?: string; w?: number }> = ({ x, y, kind, h = 210, o = 1, named = 1, ring, w = 150 }) => {
  if (o <= 0) return null;
  const col = kind === 'atlas' ? GR : kind === 'comic' ? VI : GRY;
  const fill = kind === 'atlas' ? '#d5f5e8' : kind === 'comic' ? '#e4dfff' : '#eceef3';
  const on = kind === 'plain' ? 0 : named;
  return (
    <g opacity={o}>
      {ring && <rect x={x - w / 2 - 12} y={y - h / 2 - 12} width={w + 24} height={h + 24} rx={26} fill="none" stroke={ring} strokeWidth={8} />}
      <rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx={16} fill={on > 0.5 ? fill : '#eceef3'} stroke={on > 0.5 ? col : GRY} strokeWidth={7} />
      <rect x={x - w / 2 + 14} y={y - h / 2 + 22} width={w - 28} height={10} rx={5} fill={on > 0.5 ? col : GRY} opacity={0.6} />
      <rect x={x - w / 2 + 14} y={y + h / 2 - 32} width={w - 28} height={10} rx={5} fill={on > 0.5 ? col : GRY} opacity={0.6} />
      {kind !== 'plain' && (
        <text x={x} y={y} fill={C.ink} fontFamily={NUNITO} fontWeight={900} fontSize={42} textAnchor="middle" dominantBaseline="central" opacity={on}>
          {kind}
        </text>
      )}
    </g>
  );
};

// ---------- question card ----------

const CHOICES = ['42', '66', '72', '78', '96'];

const ChoiceRow: React.FC<{ y: number; lit?: (i: number) => number; hi?: number; start?: number }> = ({ y, lit, hi, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 230, top: y, display: 'flex', gap: 22 }}>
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

const cardStyle: React.CSSProperties = { position: 'absolute', left: 100, top: 165, width: 1720, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '22px 50px', fontSize: 46, fontWeight: 600, lineHeight: 1.35, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' };

const QCard: React.FC<{ marks?: [number, number, number]; names?: [number, number, number, number] }> = ({ marks = [-999, -999, -999], names = [-999, -999, -999, -999] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ ...cardStyle, ...fadeUp(f, 0, 8) }}>
      <Mark on={marks[0]}>
        Five kids, including <Nm on={names[0]} c={GR}>Ann</Nm> and <Nm on={names[1]} c={VI}>Bob</Nm>, line up in a row.
      </Mark>{' '}
      <Mark on={marks[1]}>
        <Nm on={names[2]} c={GR}>Ann</Nm> does not want to be first, and <Nm on={names[3]} c={VI}>Bob</Nm> does not want to be last.
      </Mark>{' '}
      <Mark on={marks[2]}>How many orders are possible?</Mark>
    </div>
  );
};

const VCard: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <div style={{ ...cardStyle, ...fadeUp(f, 0, 8) }}>
      Seven different books go on a shelf in a row. One is an <span style={{ color: GR, fontWeight: 900 }}>atlas</span>, and one is a <span style={{ color: VI, fontWeight: 900 }}>comic</span>. The atlas can't be first, and the comic can't be last. How many orders?
    </div>
  );
};

// orders used on several scenes
const BAD = ['Ann', 'Cal', 'Dee', 'Eve', 'Bob']; // both unhappy
const HAPPY = ['Cal', 'Ann', 'Dee', 'Bob', 'Eve']; // both happy

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t0 = at(scene, 0, 0.5);
  const p = ease(f, t0, 28);
  const happy = f >= t0 + 14;
  return (
    <>
      <Stage>
        <Spots o={ease(f, 0, 4)} />
        {BAD.map((n, i) => {
          const j = HAPPY.indexOf(n);
          const moves = n === 'Ann' || n === 'Bob' || n === 'Cal' || n === 'Eve';
          const hop = moves ? Math.sin(Math.PI * p) * -60 : 0;
          const mood = n === 'Ann' || n === 'Bob' ? (happy ? 1 : f >= at(scene, 0, 0.12) ? -1 : 0) : 0;
          return <Tok key={n} x={lerp(PX(i), PX(j), p)} n={n} mood={mood} dy={hop} nameO={ease(f, 0, 6)} />;
        })}
      </Stage>
      <Chip x={PX(0)} y={290} center size={44} color={GR} fill={C.primarySoft} style={fadeUp(f, at(scene, 0, 0.15))}>
        not first
      </Chip>
      <Chip x={PX(4)} y={290} center size={44} color={VI} fill="#e4dfff" style={fadeUp(f, at(scene, 0, 0.3))}>
        not last
      </Chip>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const y = 590;
  return (
    <>
      <QCard
        marks={[at(scene, 0, 0.05), at(scene, 1, 0.05), at(scene, 2, 0.05)]}
        names={[at(scene, 0, 0.5), at(scene, 0, 0.7), at(scene, 1, 0.05), at(scene, 1, 0.65)]}
      />
      <Stage>
        <Spots y={y} />
        {BAD.map((n, i) => {
          const mood = n === 'Ann' ? (f >= at(scene, 1, 0.3) ? -1 : 0) : n === 'Bob' ? (f >= at(scene, 1, 0.8) ? -1 : 0) : 0;
          return <Tok key={n} x={PX(i)} y={y} n={n} mood={mood} nameO={n === 'Ann' || n === 'Bob' ? 1 : 0} />;
        })}
      </Stage>
      <ChoiceRow
        y={745}
        start={at(scene, 2, 0.05)}
        lit={(i) => {
          const st = at(scene, 2, 0.45 + i * 0.1);
          return f >= st && f < st + 14 ? 1 : 0;
        }}
      />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const y = 590;
  const t1 = at(scene, 1, 0.1);
  const p = ease(f, t1, 26);
  return (
    <>
      <QCard />
      <Stage>
        <Spots y={y} />
        {BAD.map((n, i) => {
          const j = HAPPY.indexOf(n);
          const named = n === 'Ann' || n === 'Bob' ? 1 : ease(f, at(scene, 0, 0.3 + (n === 'Cal' ? 0 : n === 'Dee' ? 0.18 : 0.36)), 8);
          const mood = n === 'Ann' || n === 'Bob' ? (f >= t1 + 12 ? 1 : -1) : 0;
          return <Tok key={n} x={lerp(PX(i), PX(j), p)} y={y} dy={Math.sin(Math.PI * p) * -50} n={n} mood={mood} nameO={named} />;
        })}
      </Stage>
      <Chip x={960} y={745} center size={44} color={C.primary} fill={C.primarySoft} style={fadeUp(f, at(scene, 1, 0.45))}>
        Ann not first, Bob not last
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
          <Stage>
            {range(7).map((i) => (
              <Book key={i} x={PX(i, 7)} y={500} h={150} kind={i === 2 ? 'atlas' : i === 4 ? 'comic' : 'plain'} />
            ))}
          </Stage>
        </>
      ) : (
        <>
          <QCard />
          <ChoiceRow y={400} start={-100} />
        </>
      )}
      <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.62)', transformOrigin: `960px ${variant ? 590 : 530}px`, opacity: ease(f, 0, 6) }}>
        <Countdown scene={scene} seconds={5} x={960} y={variant ? 880 : 800} tick={TICK} />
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

const CountTxt: React.FC<{ x: number; y: number; n: number; start: number; color?: string }> = ({ x, y, n, start, color = VI }) => {
  const f = useCurrentFrame();
  return (
    <Text x={x} y={y} w={120} size={68} weight={900} color={color} align="center" style={fadeUp(f, start, 10)}>
      {n}
    </Text>
  );
};

const S1All: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cnt = [5, 4, 3, 2, 1];
  const t = [0.03, 0.22, 0.41, 0.59, 0.73];
  const l3 = at(scene, 1);
  return (
    <>
      <SolTitle start={4}>All orders (no rules)</SolTitle>
      <Stage>
        <Spots />
        {HAPPY.map((n, i) => {
          const p = ease(f, at(scene, 1, t[i]), 12);
          return <Tok key={n} x={PX(i)} n={n} dy={(1 - p) * -70} o={p} />;
        })}
      </Stage>
      {cnt.map((n, i) => (
        <CountTxt key={i} x={PX(i)} y={325} n={n} start={at(scene, 1, t[i]) - 4} />
      ))}
      <Build
        x={960}
        y={650}
        size={64}
        center
        steps={[
          { tex: '5', at: l3 },
          { tex: '5 \\times 4', at: at(scene, 1, t[1]) },
          { tex: '5 \\times 4 \\times 3', at: at(scene, 1, t[2]) },
          { tex: '5 \\times 4 \\times 3 \\times 2', at: at(scene, 1, t[3]) },
          { tex: '5 \\times 4 \\times 3 \\times 2 \\times 1', at: at(scene, 1, t[4]) },
          { tex: '5 \\times 4 \\times 3 \\times 2 \\times 1 = 120', at: at(scene, 1, 0.88) },
        ]}
      />
      <Chip x={1400} y={118} size={42} style={fadeUp(f, at(scene, 1, 0.88))}>
        <span style={{ color: C.ink }}>120</span>
        <span style={{ color: C.muted, fontSize: 36 }}>all orders</span>
      </Chip>
    </>
  );
};

const S1Bad: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const rowA = ['Ann', 'Cal', 'Dee', 'Eve', 'Bob'];
  const rowB = ['Cal', 'Dee', 'Eve', 'Ann', 'Bob'];
  const sw = ease(f, L(2), 10);
  const cnt = [4, 3, 2, 1];
  return (
    <>
      <SolTitle start={4}>When is a kid unhappy?</SolTitle>
      <Stage>
        <Spots />
        <g opacity={1 - sw}>
          <Brk a={1} b={4} color={GR} o={ease(f, L(0, 0.72), 10)} />
          {rowA.map((n, i) => {
            if (i === 0) return <Tok key={n} x={PX(0)} n="Ann" mood={f >= L(0, 0.5) ? -1 : 0} o={ease(f, L(0, 0.35), 8)} />;
            const p = ease(f, L(1, 0.02 + (i - 1) * 0.1), 10);
            return <Tok key={n} x={PX(i)} n={n} o={p} dy={(1 - p) * -60} />;
          })}
        </g>
        <g opacity={sw}>
          <Brk a={0} b={3} color={VI} o={ease(f, L(2, 0.4), 10)} />
          {rowB.map((n, i) => {
            if (i === 4) return <Tok key={n} x={PX(4)} n="Bob" mood={f >= L(2, 0.3) ? -1 : 0} />;
            const p = ease(f, L(2, 0.5 + i * 0.1), 10);
            return <Tok key={n} x={PX(i)} n={n} o={p} dy={(1 - p) * -60} />;
          })}
        </g>
      </Stage>
      <div style={{ opacity: 1 - sw }}>
        {cnt.map((n, i) => (
          <CountTxt key={i} x={PX(i + 1)} y={325} n={n} start={L(1, 0.15 + i * 0.12)} color={GR} />
        ))}
      </div>
      <div style={{ opacity: sw }}>
        {cnt.map((n, i) => (
          <CountTxt key={i} x={PX(i)} y={325} n={n} start={L(2, 0.55 + i * 0.1)} />
        ))}
      </div>
      <Eq x={110} y={650} tex="\text{Ann first: } 4 \times 3 \times 2 \times 1 = 24" start={L(1, 0.8)} size={52} color={GR} />
      <Eq x={110} y={735} tex="\text{Bob last: } 4 \times 3 \times 2 \times 1 = 24" start={L(2, 0.85)} size={52} color={VI} />
    </>
  );
};

const S1Both: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <SolTitle start={4}>Both unhappy at once</SolTitle>
      <Stage>
        <Spots />
        <Brk a={1} b={3} color={C.muted} o={ease(f, L(1, 0.05), 10)} />
        <Tok x={PX(0)} n="Ann" mood={-1} o={ease(f, L(0, 0.3), 8)} />
        <Tok x={PX(4)} n="Bob" mood={-1} o={ease(f, L(0, 0.45), 8)} />
        {['Cal', 'Dee', 'Eve'].map((n, i) => {
          const p = ease(f, L(1, 0.1 + i * 0.12), 10);
          return <Tok key={n} x={PX(i + 1)} n={n} o={p} dy={(1 - p) * -60} />;
        })}
        <Venn2 id="b" cx={520} cy={745} r={85} d={100} o={ease(f, L(0, 0.55), 12)} lensRing={ease(f, L(1, 0.7), 12)} lensText={f >= L(1, 0.75) ? '6' : undefined} />
      </Stage>
      {[{ x: 270, t: 'Ann first', c: GR }, { x: 772, t: 'Bob last', c: VI }].map((g) => (
        <Text key={g.t} x={g.x} y={682} w={220} size={44} weight={900} color={g.c} align="center" style={fadeUp(f, L(0, 0.55))}>
          {g.t}
          <div style={{ color: C.ink, fontSize: 50 }}>24</div>
        </Text>
      ))}
      {[3, 2, 1].map((n, i) => (
        <CountTxt key={i} x={PX(i + 1)} y={325} n={n} start={L(1, 0.12 + i * 0.12)} />
      ))}
      <Eq x={900} y={625} tex="3 \times 2 \times 1 = 6" start={L(1, 0.8)} size={52} />
      <Eq x={900} y={697} tex="-\,6 \text{ twice}" start={L(2, 0.3)} size={52} color={RED} />
      <Eq x={900} y={769} tex="+\,6 \text{ once}" start={L(2, 0.72)} size={52} color={GRN} />
    </>
  );
};

const S1Total: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const fin = L(1, 0.55);
  return (
    <>
      <SolTitle start={4}>Subtract, then add back</SolTitle>
      <Build
        x={960}
        y={320}
        size={92}
        center
        steps={[
          { tex: '120', at: L(0, 0.02) },
          { tex: '120 - 24', at: L(0, 0.3) },
          { tex: '120 - 24 - 24', at: L(0, 0.5) },
          { tex: '120 - 24 - 24 + 6', at: L(0, 0.72) },
          { tex: '120 - 24 - 24 + 6 = 78', at: fin },
        ]}
      />
      {f >= fin - 4 && (
        <>
          <Confetti x={960} y={620} start={fin + 4} seed={7} />
          <Answer x={960} y={620} value="78" start={fin + 4} />
        </>
      )}
      <ChoiceRow y={800} start={-100} hi={f >= fin ? 3 : undefined} />
    </>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const fin = L(6, 0.02);
  const out = 1 - ease(f, fin - 2, 10);
  const slate = ['Cal', 'Dee', 'Eve'];
  const l3 = L(3);
  const cyc = f < L(3, 0.2) ? 0 : f < L(3, 0.45) ? 1 : f < L(3, 0.7) ? 2 : 0;
  const l5 = L(5);
  // main row state per line
  let toks: { n: string; i: number; mood?: number }[] = [];
  if (f < L(1, 0.2)) toks = [];
  else if (f < l3) toks = [{ n: 'Bob', i: 0, mood: 1 }, { n: 'Ann', i: 2, mood: 1 }];
  else if (f < l5) toks = [{ n: slate[cyc], i: 0 }];
  else toks = [{ n: 'Cal', i: 0 }, { n: 'Bob', i: 1, mood: 1 }, { n: 'Dee', i: 2 }, { n: 'Eve', i: 3 }, { n: 'Ann', i: 4, mood: 1 }];
  const mini = ['Ann', 'Bob', 'Cal', 'Dee', 'Eve'];
  const ends = ease(f, L(0, 0.2), 10) * (1 - ease(f, L(1, 0.1), 10));
  return (
    <>
      <SolTitle start={4}>Fill the two ends first</SolTitle>
      <div style={{ opacity: out }}>
        <Stage>
          {range(5).map((i) => {
            const end = i === 0 || i === 4;
            return <Spot key={i} x={PX(i)} glow={end && ends > 0 ? GRN : undefined} dim={end ? 1 : 1 - 0.55 * ends} />;
          })}
          <Brk a={1} b={4} color={VI} o={ease(f, L(2, 0.1), 10) * (1 - ease(f, l3, 8))} />
          <Brk a={1} b={3} color={C.muted} o={ease(f, l5, 10)} />
          {toks.map((t) => (
            <Tok key={`${t.n}${t.i}`} x={PX(t.i)} n={t.n} mood={t.mood ?? 0} />
          ))}
          {f < l3 && [['Cal', 1], ['Dee', 3], ['Eve', 4]].map(([n, i], k) => <Tok key={n as string} x={PX(i as number)} n={n as string} o={ease(f, L(2, 0.35 + k * 0.08), 8)} />)}
          {f >= L(4, 0.25) && f < l5 && <Spot x={PX(4)} glow={GRN} />}
        </Stage>
        <Text x={PX(2)} y={345} w={400} size={44} weight={900} color={C.muted} align="center" style={fadeUp(f, l5 + 20)}>
          6 ways
        </Text>
        <Text x={110} y={615} w={800} size={42} weight={900} color={VI} style={fadeUp(f, L(1, 0.5))}>
          Case 1: Bob first
        </Text>
        <Eq x={110} y={665} tex="4 \times 3 \times 2 \times 1 = 24" start={L(2, 0.5)} size={54} />
        <Text x={1000} y={615} w={850} size={42} weight={900} color={C.muted} style={fadeUp(f, L(3, 0.05))}>
          Case 2: Cal, Dee or Eve first
        </Text>
        <Build
          x={1000}
          y={665}
          size={54}
          steps={[
            { tex: '3', at: L(3, 0.8) },
            { tex: '3 \\times (5 - 2)', at: L(4, 0.7) },
            { tex: '3 \\times 3', at: L(4, 0.95) },
            { tex: '3 \\times 3 \\times 6 = 54', at: L(5, 0.75) },
          ]}
        />
        {mini.map((n, i) => {
          const gone = n === 'Bob' || n === 'Cal';
          const o = ease(f, L(4, 0.05 + i * 0.03), 8) * (1 - ease(f, l5, 8));
          return (
            <svg key={n} viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: o }}>
              <Tok x={1060 + 150 * i} y={795} n={n} r={46} o={gone && f >= L(4, 0.35) ? 0.45 : 1} nameO={1} />
              {gone && <Cross x={1060 + 150 * i + 36} y={765} s={0.8} o={ease(f, L(4, 0.35 + (n === 'Bob' ? 0 : 0.12)), 8)} />}
            </svg>
          );
        })}
      </div>
      {f >= fin - 2 && (
        <>
          <Eq x={960} y={300} center tex="24 + 54 = 78" start={fin} size={110} />
          <div style={{ position: 'absolute', left: 1375, top: 310, ...fadeUp(f, fin + 12) }}>
            <Mk ok size={96} />
          </div>
        </>
      )}
      <Chip x={960} y={560} center size={48} color={C.primary} fill={C.primarySoft} style={fadeUp(f, L(7, 0.45))}>
        Rules about a few spots? Fill those first
      </Chip>
    </>
  );
};

const Part: React.FC<{ from: number; to: number; children: React.ReactNode }> = ({ from, to, children }) => {
  const f = useCurrentFrame();
  if (f < from - 2 || f > to + 12) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: fadeTo(f, to - 4, 0, 10) }}>{children}</div>;
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const end = scene.frames;
  return (
    <>
      <Part from={0} to={L(1)}>
        <TrapCard x={100} y={190} letter="C" value="72" start={4} />
        <Eq x={600} y={190} tex="120 - 24 - 24 \; \cancel{+\,6} = 72" start={L(0, 0.3)} size={58} />
        <Chip x={600} y={290} size={40} color={RED} fill="rgba(239,67,67,0.1)" style={fadeUp(f, L(0, 0.55))}>
          the 6 never comes back
        </Chip>
        <Stage>
          <Venn2 id="tc" cx={1230} cy={590} r={120} d={150} o={ease(f, L(0, 0.6), 10)} labels lensText="6" fs={44} />
        </Stage>
      </Part>
      <Part from={L(1)} to={L(2)}>
        <TrapCard x={100} y={190} letter="B" value="66" start={L(1) + 4} />
        <Eq x={600} y={190} tex="120 - 24 - 24 \; {\color{#ef4343}-\,6} = 66" start={L(1, 0.3)} size={58} />
        <Chip x={600} y={290} size={40} color={RED} fill="rgba(239,67,67,0.1)" style={fadeUp(f, L(1, 0.5))}>
          minus 6 instead of plus 6
        </Chip>
      </Part>
      <Part from={L(2)} to={L(3)}>
        <TrapCard x={100} y={190} letter="E" value="96" start={L(2) + 4} />
        <Eq x={600} y={190} tex="120 - 24 = 96" start={L(2, 0.1)} size={58} />
        <Stage>
          <g opacity={ease(f, L(2, 0.4), 10)}>
            {range(5).map((i) => (
              <Spot key={i} x={740 + 204 * i + 90} y={520} />
            ))}
            {['Cal', 'Ann', 'Dee', 'Eve', 'Bob'].map((n, i) => (
              <Tok key={n} x={740 + 204 * i + 90} y={520} n={n} mood={n === 'Ann' ? 1 : n === 'Bob' ? -1 : 0} ring={n === 'Bob' ? RED : undefined} />
            ))}
          </g>
        </Stage>
        <Text x={1646} y={640} w={420} size={46} weight={900} color={RED} align="center" style={fadeUp(f, L(2, 0.6))}>
          Bob is still last
        </Text>
      </Part>
      <Part from={L(3)} to={L(4)}>
        <TrapCard x={100} y={190} letter="A" value="42" start={L(3) + 4} />
        <Eq x={600} y={190} tex="24 + 24 - 6 = 42" start={L(3, 0.4)} size={58} />
      </Part>
      <Part from={L(4)} to={end + 20}>
        <Stage>
          <Venn2
            id="tw"
            cx={1090}
            cy={540}
            r={150}
            d={190}
            box={{ x: 640, y: 250, w: 1100, h: 520 }}
            red={ease(f, L(4, 0.25), 14)}
            good={ease(f, L(4, 0.55), 14)}
            labels
            lensText="6"
          />
        </Stage>
        <Text x={670} y={690} w={600} size={44} weight={900} color="#14833b" style={fadeUp(f, L(4, 0.6))}>
          happy: we want these
        </Text>
        <Text x={600} y={190} w={1100} size={44} weight={900} color={RED} style={fadeUp(f, L(4, 0.3))}>
          red = unhappy orders (24 + 24 − 6)
        </Text>
      </Part>
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <VCard />
      <Stage>
        {range(7).map((i) => {
          const p = ease(f, L(0, 0.1 + i * 0.05), 10);
          return <Book key={i} x={PX(i, 7)} y={500} h={150} kind={i === 2 ? 'atlas' : i === 4 ? 'comic' : 'plain'} o={p} named={ease(f, L(0, i === 2 ? 0.55 : 0.75), 8)} />;
        })}
      </Stage>
      <Chip x={PX(1, 7) + 100} y={640} center size={44} color={GR} fill={C.primarySoft} style={fadeUp(f, L(1, 0.35))}>
        atlas not first
      </Chip>
      <Chip x={PX(5, 7) - 100} y={640} center size={44} color={VI} fill="#e4dfff" style={fadeUp(f, L(1, 0.75))}>
        comic not last
      </Chip>
    </>
  );
};

/** Book positions per state: atlas / comic spot, the plain books fill the rest in order. */
const BSTATES = [
  { a: 2, c: 4 },
  { a: 0, c: 4 }, // atlas locked first
  { a: 2, c: 6 }, // comic locked last
  { a: 0, c: 6 }, // both
];
const bookX = (st: { a: number; c: number }, id: 'atlas' | 'comic' | number) => {
  if (id === 'atlas') return PX(st.a, 7);
  if (id === 'comic') return PX(st.c, 7);
  const free = range(7).filter((i) => i !== st.a && i !== st.c);
  return PX(free[id], 7);
};

const VAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const bps = [0, L(2, 0.1), L(3, 0.45), L(4, 0.1)];
  let k = 0;
  bps.forEach((b, i) => {
    if (f >= b) k = i;
  });
  const p = k === 0 ? 1 : ease(f, bps[k], 16);
  const prev = BSTATES[Math.max(0, k - 1)];
  const cur = BSTATES[k];
  const mv = (id: 'atlas' | 'comic' | number) => lerp(bookX(prev, id), bookX(cur, id), p);
  const fin = L(5, 0.02);
  const out = 1 - ease(f, fin - 2, 10);
  const ringA = k === 1 || k === 3 ? RED : undefined;
  const ringC = k === 2 || k === 3 ? RED : undefined;
  return (
    <>
      <SolTitle start={4}>Seven books</SolTitle>
      <div style={{ opacity: out }}>
        <Stage>
          {range(5).map((i) => (
            <Book key={i} x={mv(i)} y={380} h={170} kind="plain" />
          ))}
          <Book x={mv('atlas')} y={380} h={170} kind="atlas" ring={ringA} />
          <Book x={mv('comic')} y={380} h={170} kind="comic" ring={ringC} />
        </Stage>
        <Build
          x={110}
          y={500}
          size={50}
          steps={[
            { tex: '\\text{no rules: } 7', at: L(0, 0.25) },
            { tex: '\\text{no rules: } 7 \\times 6', at: L(0, 0.38) },
            { tex: '\\text{no rules: } 7 \\times 6 \\times 5', at: L(0, 0.48) },
            { tex: '\\text{no rules: } 7 \\times 6 \\times 5 \\times 4', at: L(0, 0.63) },
            { tex: '\\text{no rules: } 7 \\times 6 \\times 5 \\times 4 \\times 3', at: L(0, 0.74) },
            { tex: '\\text{no rules: } 7 \\times 6 \\times 5 \\times 4 \\times 3 \\times 2', at: L(0, 0.84) },
            { tex: '\\text{no rules: } 7 \\times 6 \\times 5 \\times 4 \\times 3 \\times 2 \\times 1', at: L(0, 0.93) },
            { tex: '\\text{no rules: } 7 \\times 6 \\times 5 \\times 4 \\times 3 \\times 2 \\times 1 = 5040', at: L(1, 0.4) },
          ]}
        />
        <Build
          x={110}
          y={580}
          size={50}
          steps={[
            { tex: '\\text{atlas first: } 6', at: L(2, 0.27) },
            { tex: '\\text{atlas first: } 6 \\times 5', at: L(2, 0.39) },
            { tex: '\\text{atlas first: } 6 \\times 5 \\times 4', at: L(2, 0.53) },
            { tex: '\\text{atlas first: } 6 \\times 5 \\times 4 \\times 3', at: L(2, 0.67) },
            { tex: '\\text{atlas first: } 6 \\times 5 \\times 4 \\times 3 \\times 2', at: L(2, 0.8) },
            { tex: '\\text{atlas first: } 6 \\times 5 \\times 4 \\times 3 \\times 2 \\times 1', at: L(2, 0.93) },
            { tex: '\\text{atlas first: } 6 \\times 5 \\times 4 \\times 3 \\times 2 \\times 1 = 720', at: L(3, 0.2) },
          ]}
        />
        <Eq x={110} y={660} tex="\text{comic last: } 720" start={L(3, 0.7)} size={50} />
        <Eq x={110} y={740} tex="\text{both: } 5 \times 4 \times 3 \times 2 \times 1 = 120" start={L(4, 0.55)} size={50} />
      </div>
      {f >= fin - 2 && (
        <>
          <Build
            x={960}
            y={300}
            size={80}
            center
            steps={[
              { tex: '5040', at: fin },
              { tex: '5040 - 720', at: L(5, 0.3) },
              { tex: '5040 - 720 - 720', at: L(5, 0.5) },
              { tex: '5040 - 720 - 720 + 120', at: L(5, 0.72) },
            ]}
          />
          {f >= L(6, 0.3) && <Eq x={960} y={440} center tex="= 3720" start={L(6, 0.3)} size={104} color={GRN} />}
        </>
      )}
      {f >= L(6, 0.95) && (
        <>
          <Confetti x={960} y={650} start={L(6, 0.95)} seed={11} />
          <Chip x={960} y={600} center size={54} color={GRN} fill="rgba(33,196,93,0.12)" style={fadeUp(f, L(6, 0.95))}>
            3720 orders
          </Chip>
          <Answer x={1690} y={470} value="3720" start={L(6, 0.95)} />
        </>
      )}
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Stage>
        <Venn2
          id="rc"
          cx={1350}
          cy={520}
          r={130}
          d={170}
          box={{ x: 1000, y: 340, w: 700, h: 420 }}
          red={ease(f, L(0, 0.35), 14)}
          good={ease(f, L(0, 0.5), 14)}
          lensRing={ease(f, L(1, 0.3), 14)}
        />
        <line x1={1350} y1={312} x2={1350} y2={418} stroke={C.ink} strokeWidth={6} strokeLinecap="round" opacity={ease(f, L(1, 0.6), 10)} />
      </Stage>
      <Text x={110} y={250} w={880} size={58} weight={900} color={C.ink} style={fadeUp(f, L(0, 0.1))}>All orders</Text>
      <Text x={110} y={340} w={880} size={58} weight={900} color={GR} style={fadeUp(f, L(0, 0.35))}>− Ann first</Text>
      <Text x={110} y={430} w={880} size={58} weight={900} color={VI} style={fadeUp(f, L(0, 0.6))}>− Bob last</Text>
      <Text x={110} y={540} w={880} size={58} weight={900} color={GRN} style={fadeUp(f, L(1, 0.2))}>+ both, added back once</Text>
      <Text x={1350} y={685} w={640} size={44} weight={900} color="#14833b" align="center" style={fadeUp(f, L(0, 0.6))}>
        happy orders
      </Text>
      <Text x={1350} y={250} w={760} size={44} weight={900} align="center" style={fadeUp(f, L(1, 0.6))}>
        taken away twice, add back once
      </Text>
      <SignOff start={L(2, 0.1)} text="See you soon!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(false),
  'sol1-all': S1All,
  'sol1-bad': S1Bad,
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
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh → poster.jpg): five spots, two frowning kids, no numbers.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a">Can both</span>, <span key="b" style={{ color: RED }}>smile?</span>]}>
    <svg viewBox="0 0 660 640" style={{ width: '100%', height: '100%' }}>
      {['Ann', 'Cal', 'Dee', 'Eve', 'Bob'].map((n, i) => (
        <g key={n}>
          <rect x={5 + 130 * i} y={250} width={120} height={140} rx={24} fill="#eef0f4" stroke={C.line} strokeWidth={4} />
          <Tok x={65 + 130 * i} y={320} n={n} r={60} mood={n === 'Ann' || n === 'Bob' ? -1 : 0} nameO={n === 'Ann' || n === 'Bob' ? 1 : 0} />
        </g>
      ))}
    </svg>
  </ThumbFrame>
);

export type { Scene };
