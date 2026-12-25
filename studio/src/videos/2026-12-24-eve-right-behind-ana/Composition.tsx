import { useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { NUNITO } from '../../lib/fonts';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Answer, Text } from '../../lib/ui';
import { staticFile } from 'remotion';

export const SLUG = '2026-12-24-eve-right-behind-ana';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const RED = C.red;
const GRN = C.green;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const SLATE = '#8d95a6';
const ORG = '#f59e0b';

// ---------- kids ----------

const COL: Record<string, [string, string]> = {
  Ana: [C.primary, '#d3f5e7'], Eve: [C.primary, '#d3f5e7'], Ben: [C.violet, '#e4dfff'], Cal: [ORG, '#fdeccb'],
  Dan: [C.blue, '#dbe8ff'], Fay: [SLATE, '#eceef3'],
  Lia: [C.primary, '#d3f5e7'], Max: [C.primary, '#d3f5e7'], Noa: [C.violet, '#e4dfff'], Oz: [ORG, '#fdeccb'], Pam: [SLATE, '#eceef3'],
};

type TokP = { cx: number; cy: number; n: string; w?: number; h?: number; fs?: number; o?: number; ring?: string; rot?: number; s?: number };
const Tok: React.FC<TokP> = ({ cx, cy, n, w = 170, h = 170, fs = 46, o = 1, ring, rot = 0, s = 1 }) =>
  o <= 0 ? null : (
    <div style={{ position: 'absolute', left: cx - w / 2, top: cy - h / 2, width: w, height: h, boxSizing: 'border-box', borderRadius: Math.min(w, h) * 0.2, background: COL[n][1], border: `${ring ? 9 : 6}px solid ${ring ?? COL[n][0]}`, color: C.ink, fontSize: fs, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: o, transform: `rotate(${rot}deg) scale(${s})`, boxShadow: '0 6px 16px rgba(30,40,80,0.10)' }}>
      {n}
    </div>
  );

const Spot: React.FC<{ cx: number; cy: number; o?: number }> = ({ cx, cy, o = 1 }) =>
  o <= 0 ? null : <div style={{ position: 'absolute', left: cx - 90, top: cy - 90, width: 180, height: 180, borderRadius: 30, background: '#eceef3', opacity: o }} />;

/** Outline round a glued pair; w = 384 for two big tokens. */
const Blk: React.FC<{ cx: number; cy: number; w?: number; h?: number; o?: number; color?: string; r?: number; bw?: number }> = ({ cx, cy, w = 384, h = 206, o = 1, color = C.primary, r = 40, bw = 8 }) =>
  o <= 0 ? null : <div style={{ position: 'absolute', left: cx - w / 2, top: cy - h / 2, width: w, height: h, boxSizing: 'border-box', borderRadius: r, border: `${bw}px solid ${color}`, background: 'rgba(12,194,129,0.08)', opacity: o }} />;

/** Centre x of spot i in a row of n spots (180 wide, 24 apart). */
const X = (n: number, i: number) => (1920 - (n * 204 - 24)) / 2 + 90 + 204 * i;

/** Dashed gap caret pointing up at a gap. */
const Caret: React.FC<{ x: number; y: number; o?: number; color?: string; n?: string }> = ({ x, y, o = 1, color = C.violet, n }) =>
  o <= 0 ? null : (
    <div style={{ position: 'absolute', left: x - 30, top: y, width: 60, opacity: o, textAlign: 'center' }}>
      <svg width={60} height={44} viewBox="0 0 60 44">
        <path d="M6 40 L30 6 L54 40" fill="none" stroke={color} strokeWidth={7} strokeDasharray="12 9" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      {n && <div style={{ fontSize: 44, fontWeight: 900, color, lineHeight: 1 }}>{n}</div>}
    </div>
  );

const Mk: React.FC<{ ok: boolean; size?: number; x: number; y: number; o?: number }> = ({ ok, size = 76, x, y, o = 1 }) =>
  o <= 0 ? null : (
    <svg width={size} height={size} viewBox="0 0 54 54" style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, opacity: o }}>
      <circle cx={27} cy={27} r={27} fill={ok ? GRN : RED} />
      {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
    </svg>
  );

const Eq: React.FC<{ x: number; y: number; tex: string; start: number; size?: number; color?: string; center?: boolean; o?: number }> = ({ x, y, tex, start, size = 62, color = C.ink, center, o = 1 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: center ? 'translateX(-50%)' : undefined }}>
      <div style={{ ...fadeUp(f, start), opacity: ease(f, start, 14) * o }}>
        <Tex tex={tex} size={size} color={color} />
      </div>
    </div>
  );
};

const Lbl: React.FC<{ x: number; y: number; start: number; size?: number; color?: string; w?: number; o?: number; children: React.ReactNode }> = ({ x, y, start, size = 46, color = C.ink, w = 900, o = 1, children }) => {
  const f = useCurrentFrame();
  return (
    <Text x={x} y={y} w={w} size={size} weight={800} color={color} align="center" style={{ ...fadeUp(f, start), opacity: ease(f, start, 12) * o }}>
      {children}
    </Text>
  );
};

/** Curved arrow between two x positions (head at x2). */
const Arrow: React.FC<{ x1: number; x2: number; y: number; h?: number; o?: number; color?: string }> = ({ x1, x2, y, h = 50, o = 1, color = C.violet }) => {
  if (o <= 0) return null;
  const mx = (x1 + x2) / 2;
  const dx = x2 - mx;
  const ang = (Math.atan2(2 * h, dx) * 180) / Math.PI;
  return (
    <g opacity={o}>
      <path d={`M${x1} ${y} Q${mx} ${y - 2 * h} ${x2} ${y}`} fill="none" stroke={color} strokeWidth={8} strokeLinecap="round" />
      <polygon points="0,0 -26,-14 -26,14" fill={color} transform={`translate(${x2} ${y}) rotate(${ang})`} />
    </g>
  );
};

/** Mini row of pieces ('AE' = the Ana Eve block). */
const Mini: React.FC<{ left: number; y: number; pcs: string[]; o?: number; ring?: string; blk?: [string, string] }> = ({ left, y, pcs, o = 1, ring, blk = ['Ana', 'Eve'] }) => {
  const tw = 110;
  let x = left;
  const out: React.ReactNode[] = [];
  pcs.forEach((p, i) => {
    if (p === 'AE') {
      out.push(<Blk key={`b${i}`} cx={x + 128} cy={y} w={240} h={72} r={16} bw={4} o={o} />);
      out.push(<Tok key={`a${i}`} cx={x + 14 + tw / 2} cy={y} n={blk[0]} w={tw} h={64} fs={34} o={o} />);
      out.push(<Tok key={`e${i}`} cx={x + 14 + tw + 8 + tw / 2} cy={y} n={blk[1]} w={tw} h={64} fs={34} o={o} />);
      x += 262;
    } else {
      out.push(<Tok key={p} cx={x + tw / 2} cy={y} n={p} w={tw} h={64} fs={34} o={o} ring={ring === p ? RED : undefined} />);
      x += tw + 14;
    }
  });
  return <>{out}</>;
};

// ---------- clue chips and the question card ----------

const CHIP_X = [100, 440, 780, 1120];
const Clue: React.FC<{ i: number; start: number; y?: number; grey?: number; hi?: boolean }> = ({ i, start, y = 372, grey = 0, hi }) => {
  const f = useCurrentFrame();
  const pairs = [['Ana', 'Ben'], ['Ben', 'Cal'], ['Dan', 'Cal'], ['Ana', 'Eve']];
  const [a, b] = pairs[i];
  const nm = (n: string) => <span style={{ color: COL[n][0], fontWeight: 900 }}>{n}</span>;
  return (
    <div style={{ position: 'absolute', left: CHIP_X[i], top: y, ...fadeUp(f, start, 10), opacity: ease(f, start, 10) * (1 - 0.7 * grey), background: C.card, border: `5px solid ${hi ? C.primary : C.line}`, borderRadius: 22, padding: '6px 24px', fontSize: 46, fontWeight: 700, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
      {i < 3 ? <>{nm(a)} … {nm(b)}</> : <>{nm(b)} right behind {nm(a)}</>}
    </div>
  );
};

const CHOICES = ['10', '12', '15', '20', '30'];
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

const Nm: React.FC<{ n: string; on: number }> = ({ n, on }) => {
  const f = useCurrentFrame();
  return <span style={{ color: f >= on ? COL[n][0] : undefined, fontWeight: f >= on ? 900 : undefined }}>{n}</span>;
};

const QCard: React.FC<{ on?: number[] }> = ({ on = [] }) => {
  const f = useCurrentFrame();
  const o = (i: number) => on[i] ?? -999;
  return (
    <div style={{ position: 'absolute', left: 100, top: 150, width: 1720, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '20px 44px', fontSize: 40, fontWeight: 600, lineHeight: 1.4, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0, 8) }}>
      Six kids, <Nm n="Ana" on={o(0)} />, <Nm n="Ben" on={o(1)} />, <Nm n="Cal" on={o(2)} />, <Nm n="Dan" on={o(3)} />, <Nm n="Eve" on={o(4)} /> and <Nm n="Fay" on={o(5)} />, line up in a row.{' '}
      <Nm n="Ana" on={o(6)} /> is somewhere ahead of <Nm n="Ben" on={o(6)} />, and <Nm n="Ben" on={o(6)} /> is somewhere ahead of <Nm n="Cal" on={o(6)} />.{' '}
      <Nm n="Dan" on={o(7)} /> is somewhere ahead of <Nm n="Cal" on={o(7)} />. <Nm n="Eve" on={o(8)} /> is right behind <Nm n="Ana" on={o(8)} />. How many orders are possible?
    </div>
  );
};

/** Six kids in a loose group (no line that fits any clue). */
const LOOSE_ORDER = ['Cal', 'Fay', 'Ana', 'Dan', 'Ben', 'Eve'];
const Loose: React.FC<{ cy: number; size: number; names?: string[]; o?: number }> = ({ cy, size, names = LOOSE_ORDER, o = 1 }) => {
  const sp = size * 1.3;
  const dy = [-20, 26, -8, 22, -24, 10];
  const rot = [-6, 5, -3, 6, -5, 4];
  return (
    <>
      {names.map((n, i) => (
        <Tok key={n} cx={960 + (i - (names.length - 1) / 2) * sp} cy={cy + dy[i]} n={n} w={size} h={size} fs={size * 0.28} rot={rot[i]} o={o} />
      ))}
    </>
  );
};

/** x position that steps through xs, starting move k at starts[k]. */
const hop = (f: number, starts: number[], xs: number[], dur = 12) => {
  let x = xs[0];
  starts.forEach((s, k) => {
    if (k > 0) x = f >= s ? lerp(xs[k - 1], xs[k], ease(f, s, dur)) : x;
  });
  return x;
};

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      {range(4).map((i) => (
        <div key={i} style={{ position: 'absolute', left: 115 + i * 430, top: 150, width: 400, height: 120, boxSizing: 'border-box', borderRadius: 26, background: C.card, border: `5px dashed ${C.line}`, color: C.muted, fontSize: 64, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', ...fadeUp(f, at(scene, 0, 0.1 + i * 0.12), 10) }}>
          ?
        </div>
      ))}
      {range(6).map((i) => (
        <Spot key={i} cx={X(6, i)} cy={440} o={ease(f, 4, 8)} />
      ))}
      <Loose cy={660} size={150} />
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <QCard on={[a(0, 0.18), a(0, 0.3), a(0, 0.42), a(0, 0.54), a(0, 0.66), a(0, 0.8), a(1, 0.1), a(2, 0.05), a(2, 0.55)]} />
      <Clue i={0} start={a(1, 0.15)} />
      <Clue i={1} start={a(1, 0.6)} />
      <Clue i={2} start={a(2, 0.1)} />
      <Clue i={3} start={a(2, 0.6)} />
      <ChoiceRow y={478} start={a(3, 0)} lit={(i) => { const st = a(3, 0.15 + i * 0.15); return f >= st && f < st + 14 ? 1 : 0; }} />
      <Loose cy={730} size={130} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const yA = 290;
  const yB = 590;
  const benX = f < a(0, 0.5) ? lerp(X(5, 3), X(5, 1), ease(f, a(0, 0.22), 16)) : lerp(X(5, 1), X(5, 3), ease(f, a(0, 0.62), 16));
  const fadeAB = 1 - ease(f, a(2, 0), 10);
  const cross = ease(f, a(1, 0.62), 8);
  return (
    <>
      <div style={{ opacity: fadeAB }}>
        {range(5).map((i) => (
          <Spot key={i} cx={X(5, i)} cy={yA} />
        ))}
        <Tok cx={X(5, 0)} cy={yA} n="Ana" />
        <Tok cx={benX} cy={yA} n="Ben" />
        <Lbl x={960} y={yA + 105} start={a(0, 0.05)} color={C.violet}>somewhere ahead</Lbl>
        {range(4).map((i) => (
          <Spot key={i} cx={X(4, i)} cy={yB} o={ease(f, a(1, 0), 10)} />
        ))}
        <Tok cx={X(4, 0)} cy={yB} n="Ana" o={ease(f, a(1, 0), 10)} />
        <Tok cx={X(4, 1)} cy={yB} n="Cal" o={cross} />
        <Tok cx={lerp(X(4, 1), X(4, 2), cross)} cy={yB} n="Eve" o={ease(f, a(1, 0), 10)} />
        <Blk cx={(X(4, 0) + X(4, 1)) / 2} cy={yB} o={ease(f, a(1, 0.15), 10) * (1 - cross)} />
        <Mk ok x={X(4, 3) + 160} y={yB} o={ease(f, a(1, 0.4), 8) * (1 - cross)} />
        <Mk ok={false} x={X(4, 3) + 160} y={yB} o={cross} />
        <Lbl x={960} y={yB + 105} start={a(1, 0.05)} color={C.primary}>right behind: nobody between</Lbl>
      </div>
      <Tok cx={960} cy={440} n="Fay" o={ease(f, a(2, 0.05), 12)} />
      <Lbl x={960} y={560} start={a(2, 0.2)} color={SLATE}>no clue about Fay</Lbl>
    </>
  );
};

const makePause = (variant: boolean): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      {variant ? <VarBoard scene={scene} pause /> : (
        <>
          <QCard />
          <ChoiceRow y={380} start={-100} />
        </>
      )}
      <div style={{ opacity: ease(f, 6, 10) }}>
        <Countdown scene={scene} seconds={5} x={960} y={variant ? 800 : 735} tick={TICK} />
      </div>
    </>
  );
};

// Row geometry: four pieces (block, Ben, Cal, Dan) closed up, left edge 462.
const BLK = 654;
const P4 = { Ana: 552, Eve: 756, Ben: 960, Cal: 1164, Dan: 1368 };

const S1Glue: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const y = 470;
  const g = ease(f, a(0, 0.3), 30);
  const sw = ease(f, a(2, 0.78), 26);
  const away = ease(f, a(1, 0.08), 24);
  const START = { Ana: 400, Ben: 640, Cal: 880, Dan: 1120, Eve: 1360 };
  const px = (n: 'Ana' | 'Eve' | 'Ben' | 'Cal' | 'Dan') => lerp(START[n], P4[n], g);
  const calX = lerp(px('Cal'), P4.Dan, sw);
  const danX = lerp(px('Dan'), P4.Cal, sw);
  const bx = (x: number) => x - 0;
  return (
    <>
      <Blk cx={BLK} cy={y} o={ease(f, a(0, 0.55), 10)} />
      <Tok cx={px('Ana')} cy={y} n="Ana" />
      <Tok cx={px('Eve')} cy={y} n="Eve" />
      <Tok cx={px('Ben')} cy={y} n="Ben" />
      <Tok cx={calX} cy={y} n="Cal" />
      <Tok cx={danX} cy={y} n="Dan" />
      <Tok cx={lerp(1640, 1700, away)} cy={lerp(y, 700, away)} n="Fay" o={1 - 0.45 * away} />
      <Lbl x={1700} y={550} start={a(1, 0.3)} size={40} w={300} color={SLATE}>waits</Lbl>
      <Stage>
        <Arrow x1={bx(BLK)} x2={P4.Ben} y={y - 100} h={50} o={ease(f, a(2, 0.08), 10)} />
        <Arrow x1={P4.Ben} x2={bx(calX)} y={y - 100} h={50} o={ease(f, a(2, 0.28), 10)} />
        <Arrow x1={bx(danX)} x2={bx(calX)} y={y - 100} h={Math.abs(danX - calX) / 4 + 20} o={ease(f, a(2, 0.48), 10) * (1 - ease(f, a(2, 0.72), 6))} color={C.blue} />
      </Stage>
    </>
  );
};

/** Three pieces (block, Ben, Cal), left edge 558. */
const S1Dan: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const y = 400;
  const xs = [546, 954, 1158];
  const starts = [a(1, 0.2), a(1, 0.42), a(1, 0.66)];
  const dx = hop(f, [0, ...starts.slice(1)], xs);
  const rows = [['Dan', 'AE', 'Ben', 'Cal'], ['AE', 'Dan', 'Ben', 'Cal'], ['AE', 'Ben', 'Dan', 'Cal']];
  return (
    <>
      <Blk cx={750} cy={y} />
      <Tok cx={648} cy={y} n="Ana" />
      <Tok cx={852} cy={y} n="Eve" />
      <Tok cx={1056} cy={y} n="Ben" />
      <Tok cx={1260} cy={y} n="Cal" />
      {xs.map((x, k) => (
        <Caret key={k} x={x} y={y + 108} o={ease(f, a(1, 0.05), 10)} />
      ))}
      <Tok cx={dx} cy={205} n="Dan" w={140} h={140} o={ease(f, a(0, 0.15), 12)} />
      {rows.map((r, k) => (
        <Mini key={k} left={560} y={630 + k * 75} pcs={r} o={ease(f, starts[k] + 22, 10)} />
      ))}
      <Eq x={1400} y={690} tex="3" size={110} start={a(2, 0.1)} color={C.violet} />
      <Lbl x={1550} y={700} start={a(2, 0.2)} w={300} size={50} color={C.violet}>orders</Lbl>
    </>
  );
};

const S1Fay: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const y = 470;
  const gaps = [450, 654, 1062, 1266, 1470];
  const starts = range(5).map((k) => a(1, 0.3 + k * 0.13));
  const fx = hop(f, [0, ...starts.slice(1)], gaps, 10);
  const bad = ease(f, a(1, 0.04), 8) * (1 - ease(f, a(1, 0.28), 8));
  return (
    <>
      <ChoiceRow y={160} start={-100} hi={f >= a(3, 0.32) ? 2 : undefined} />
      <Blk cx={858} cy={y} />
      <Tok cx={552} cy={y} n="Dan" />
      <Tok cx={756} cy={y} n="Ana" />
      <Tok cx={960} cy={y} n="Eve" />
      <Tok cx={1164} cy={y} n="Ben" />
      <Tok cx={1368} cy={y} n="Cal" />
      {gaps.map((x, k) => (
        <Caret key={k} x={x} y={y + 108} n={String(k + 1)} o={ease(f, a(0, 0.15 + k * 0.14), 10)} />
      ))}
      <Caret x={858} y={y + 108} color={RED} o={bad} />
      <Mk ok={false} x={858} y={y + 190} size={60} o={bad} />
      <Tok cx={fx} cy={290} n="Fay" w={150} h={150} o={ease(f, a(1, 0.2), 12)} />
      {f < a(3, 0.32) ? <Eq x={960} y={680} center tex="3 \times 5" start={a(2, 0.55)} /> : <Eq x={960} y={680} center tex="3 \times 5 = 15" start={a(3, 0.32)} color={GRN} />}
      <Answer x={1640} y={640} value="C" start={a(3, 0.95)} chime={CHIME} />
    </>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const grey = (i: number) => (i === 3 ? 0 : i === 0 ? 1 - ease(f, a(5, 0.1), 10) : 1 - ease(f, a(4, 0.1), 10));
  const early = f < a(5, 0);
  const y = 390;
  const five = [['Ana', 450], ['Eve', 654], ['Ben', 858], ['Cal', 1062], ['Dan', 1266], ['Fay', 1470]] as const;
  const swp = f < a(5, 0.5) ? ease(f, a(5, 0.3), 22) : f < a(6, 0.5) ? 1 - ease(f, a(6, 0.2), 22) : 0;
  const rowY = 470;
  const blockX = lerp(654, 858, swp);
  const benX = lerp(960, 552, swp);
  const barW = 360;
  const barL = 240;
  const names = ['block', 'Ben', 'Cal', 'Dan'];
  const bcol = [C.primary, C.violet, ORG, C.blue];
  return (
    <>
      {range(4).map((i) => (
        <Clue key={i} i={i} start={4} y={160} grey={grey(i)} hi={i === 3} />
      ))}
      {early && (
        <div style={{ opacity: 1 - ease(f, a(5, 0), 8) }}>
          <Blk cx={552} cy={y} o={ease(f, a(0, 0.5), 10)} />
          {five.map(([n, x]) => (
            <Tok key={n} cx={x} cy={y} n={n} w={n === 'Ana' || n === 'Eve' ? 170 : 170} o={n === 'Ana' || n === 'Eve' ? 1 : ease(f, a(1, 0.1 + 'BenCalDanFay'.indexOf(n) * 0.05), 10)} />
          ))}
          {range(4).map((i) => (
            <div key={i} style={{ position: 'absolute', left: barL + i * barW, top: 520, width: barW, height: 84, boxSizing: 'border-box', background: bcol[i] + (i === 2 ? '' : '33'), border: `5px solid ${bcol[i]}`, color: C.ink, fontSize: 40, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, a(3, 0.15 + i * 0.12), 10) * (i === 2 ? 1 : 1 - 0.7 * ease(f, a(4, 0.1), 12)), ...(i === 2 ? { background: '#fdeccb' } : {}) }}>
              last: {names[i]}
            </div>
          ))}
          <Eq x={960} y={622} center tex="5 \times 4 \times 3 \times 2 \times 1 = 120" start={a(2, 0.35)} size={58} />
          <Eq x={960} y={712} center tex="120 \div 4 = 30" start={a(4, 0.5)} size={58} color={ORG} />
        </div>
      )}
      {!early && (
        <>
          <Blk cx={blockX} cy={rowY} />
          <Tok cx={blockX - 102} cy={rowY} n="Ana" />
          <Tok cx={blockX + 102} cy={rowY} n="Eve" />
          <Tok cx={benX} cy={rowY} n="Ben" />
          <Tok cx={1164} cy={rowY} n="Dan" />
          <Tok cx={1368} cy={rowY} n="Cal" />
          <Mk ok={swp < 0.5} x={1640} y={rowY} o={ease(f, a(5, 0.05), 8)} />
          <Lbl x={960} y={rowY + 120} start={a(5, 0.05)} w={1300} color={swp < 0.5 ? GRN : RED}>{swp < 0.5 ? 'block ahead of Ben' : 'Ben ahead of block'}</Lbl>
          <Eq x={960} y={650} center tex="30 \div 2 = 15" start={a(6, 0.35)} color={GRN} o={1 - ease(f, a(7, 0), 8)} />
          <div style={{ position: 'absolute', left: 260, top: 700, width: 1400, boxSizing: 'border-box', background: C.primarySoft, border: `5px solid ${C.primary}`, borderRadius: 26, padding: '14px 30px', fontSize: 44, fontWeight: 800, textAlign: 'center', ...fadeUp(f, a(7, 0.3)) }}>
            Clues about who is ahead? Count all, then keep a share.
          </div>
        </>
      )}
    </>
  );
};

const TrapCard: React.FC<{ letter: string; value: string; start: number; end?: number }> = ({ letter, value, start, end = 99999 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 100, top: 160, width: 400, boxSizing: 'border-box', background: C.card, border: `6px solid ${RED}`, borderRadius: 26, padding: '12px 28px', display: 'flex', alignItems: 'center', gap: 22, fontSize: 64, fontWeight: 900, boxShadow: '0 8px 30px rgba(239,67,67,0.16)', opacity: ease(f, start, 8) * (1 - ease(f, end, 8)), transform: `translateY(${(1 - ease(f, start, 10)) * 24}px)` }}>
      <span style={{ color: C.muted, fontSize: 44 }}>{letter}</span>
      <span style={{ color: RED }}>{value}</span>
      <svg width={58} height={58} viewBox="0 0 54 54" style={{ marginLeft: 'auto' }}>
        <circle cx={27} cy={27} r={27} fill={RED} />
        <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />
      </svg>
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const y = 480;
  const gaps = [450, 654, 1062, 1266, 1470];
  const rowAt = (i: number, t = 0) => a(i, t);
  const p1 = f < a(2, 0);
  const p2 = f >= a(2, 0) && f < a(4, 0);
  const p3 = f >= a(4, 0) && f < a(5, 0);
  const p4 = f >= a(5, 0);
  const fayBack = ease(f, a(1, 0.5), 16);
  const danBack = ease(f, a(2, 0.4), 18);
  const flip = ease(f, a(5, 0.4), 22);
  return (
    <>
      <TrapCard letter="B" value="12" start={rowAt(0, 0)} end={a(2, 0)} />
      <TrapCard letter="D" value="20" start={a(2, 0)} end={a(4, 0)} />
      <TrapCard letter="A" value="10" start={a(4, 0)} end={a(5, 0)} />
      <TrapCard letter="E" value="30" start={a(5, 0)} />
      {p1 && (
        <>
          <Blk cx={858} cy={y} />
          <Tok cx={552} cy={y} n="Dan" />
          <Tok cx={756} cy={y} n="Ana" />
          <Tok cx={960} cy={y} n="Eve" />
          <Tok cx={1164} cy={y} n="Ben" />
          <Tok cx={1368} cy={y} n="Cal" ring={fayBack < 0.3 ? RED : undefined} />
          <Lbl x={1368} y={y - 150} start={a(0, 0.4)} w={300} size={40} color={RED} o={1 - fayBack}>stuck last</Lbl>
          {gaps.slice(0, 4).map((x, k) => (
            <Caret key={k} x={x} y={y + 108} o={ease(f, a(0, 0.3 + k * 0.1), 10)} />
          ))}
          <Caret x={1470} y={y + 108} color={RED} o={ease(f, a(1, 0.05), 8)} />
          <Mk ok={false} x={1470} y={y + 190} size={60} o={ease(f, a(1, 0.1), 8) * (1 - fayBack)} />
          <Eq x={960} y={700} center tex="3 \times 4 = 12" start={a(1, 0.25)} color={RED} />
          <Tok cx={lerp(1700, 1560, fayBack)} cy={lerp(y + 260, y, fayBack)} n="Fay" w={150} h={150} o={ease(f, a(1, 0.4), 10)} />
          <Mk ok x={1780} y={y} size={64} o={fayBack} />
        </>
      )}
      {p2 && (
        <>
          <Blk cx={654} cy={y} />
          <Tok cx={552} cy={y} n="Ana" />
          <Tok cx={756} cy={y} n="Eve" />
          <Tok cx={960} cy={y} n="Ben" />
          <Tok cx={1164} cy={y} n="Cal" />
          <Tok cx={lerp(1368, 1368, danBack)} cy={lerp(y - 190, y, danBack)} n="Dan" ring={danBack > 0.9 ? RED : undefined} />
          <Mk ok={false} x={1368} y={y + 130} size={64} o={ease(f, a(3, 0.5), 8)} />
          <Eq x={960} y={700} center tex="4 \times 5 = 20" start={a(3, 0.15)} color={RED} />
        </>
      )}
      {p3 && (
        <>
          <Mini left={560} y={440} pcs={['Dan', 'AE', 'Ben', 'Cal']} />
          <Mini left={560} y={520} pcs={['AE', 'Dan', 'Ben', 'Cal']} />
          <div style={{ position: 'absolute', left: 560, top: 488 + 80 + 12, width: 590, height: 64, boxSizing: 'border-box', border: `5px dashed ${RED}`, borderRadius: 18, color: RED, fontSize: 36, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, a(4, 0.35), 10) }}>
            missed one!
          </div>
          <Eq x={960} y={700} center tex="2 \times 5 = 10" start={a(4, 0.6)} color={RED} />
        </>
      )}
      {p4 && (
        <>
          <Blk cx={960} cy={y} w={384} />
          <Tok cx={lerp(858, 1062, flip)} cy={y + Math.sin(Math.PI * flip) * -40} n="Ana" />
          <Tok cx={lerp(1062, 858, flip)} cy={y + Math.sin(Math.PI * flip) * 40} n="Eve" />
          <Mk ok={false} x={1280} y={y} size={72} o={ease(f, a(5, 0.65), 8)} />
          <Eq x={960} y={700} center tex="2 \times 15 = 30" start={a(5, 0.75)} color={RED} />
        </>
      )}
    </>
  );
};

const VarBoard: React.FC<{ scene: Scene; pause?: boolean }> = ({ scene, pause }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const L = pause ? 0 : a(0, 0);
  const names = ['Lia', 'Max', 'Noa', 'Oz', 'Pam'];
  const pos: [number, number, number][] = [[620, 540, -5], [820, 580, 4], [1020, 530, -3], [1220, 580, 5], [1420, 540, -4]];
  const chip = (x: number, o: number, content: React.ReactNode) => (
    <div style={{ position: 'absolute', left: x, top: 240, opacity: o, background: C.card, border: `5px solid ${C.line}`, borderRadius: 22, padding: '6px 24px', fontSize: 46, fontWeight: 700, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>{content}</div>
  );
  const nm = (n: string) => <span style={{ color: COL[n][0], fontWeight: 900 }}>{n}</span>;
  const st = pause ? -99 : 0;
  const up = pause ? -150 : 0;
  return (
    <>
      <Lbl x={960} y={150} start={L + 2} size={52} w={1700} color={C.violet}>Your turn: five kids in a line. How many orders?</Lbl>
      {chip(100, ease(f, pause ? -99 : a(0, 0.55), 10), <>{nm('Max')} right behind {nm('Lia')}</>)}
      {chip(660, ease(f, pause ? -99 : a(1, 0.15), 10), <>{nm('Lia')} … {nm('Oz')}</>)}
      {chip(960, ease(f, pause ? -99 : a(1, 0.4), 10), <>{nm('Noa')} … {nm('Oz')}</>)}
      {names.map((n, i) => (
        <Tok key={n} cx={pos[i][0] + 40} cy={pos[i][1] + 40 + up} n={n} w={150} h={150} fs={42} rot={pos[i][2]} o={ease(f, st + 4 + i * 3, 8)} />
      ))}
      <Lbl x={1420 + 40} y={672 + up} start={pause ? -99 : a(1, 0.65)} size={38} w={300} color={SLATE}>no clue</Lbl>
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => <VarBoard scene={scene} />;

const VAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const y = 330;
  // pieces block, Noa, Oz: left edge 564 + ... block 384, Noa 180, Oz 180
  const bx = 564 + 192;
  const early = f < a(1, 0);
  const rowX = { Lia: bx - 102, Max: bx + 102, Noa: 564 + 384 + 24 + 90, Oz: 564 + 384 + 24 + 180 + 24 + 90 };
  const fall = ease(f, a(0, 0.5), 20);
  const gaps = [552, 768 + 36, 0, 0];
  void gaps;
  const gx = [564 - 12, 564 + 384 + 12, 564 + 384 + 24 + 180 + 12, 564 + 384 + 24 + 180 + 24 + 180 + 12];
  const starts = range(4).map((k) => a(2, 0.2 + k * 0.1));
  const px = hop(f, [0, ...starts.slice(1)], gx, 10);
  return (
    <>
      <Blk cx={bx} cy={y} o={ease(f, a(0, 0.2), 10)} />
      <Tok cx={rowX.Lia} cy={y} n="Lia" />
      <Tok cx={rowX.Max} cy={y} n="Max" />
      <Tok cx={rowX.Noa} cy={y} n="Noa" />
      <Tok cx={rowX.Oz} cy={y} n="Oz" />
      <Tok cx={lerp(1720, 1720, fall)} cy={lerp(y, 720, fall)} n="Pam" w={150} h={150} o={early ? 1 - 0.4 * fall : 0} />
      {!early && (
        <>
          <Mini left={560} y={595} pcs={['AE', 'Noa', 'Oz']} blk={['Lia', 'Max']} o={ease(f, a(1, 0.15), 10)} />
          <Mini left={560} y={670} pcs={['Noa', 'AE', 'Oz']} blk={['Lia', 'Max']} o={ease(f, a(1, 0.5), 10)} />
          <Eq x={1360} y={580} tex="2" size={100} start={a(1, 0.7)} color={C.violet} />
          <Lbl x={1560} y={600} start={a(1, 0.75)} w={280} size={50} color={C.violet}>orders</Lbl>
        </>
      )}
      {!early && range(4).map((k) => <Caret key={k} x={gx[k]} y={y + 108} n={String(k + 1)} o={ease(f, a(2, 0.05 + k * 0.1), 10)} />)}
      {!early && <Tok cx={px} cy={y - 190} n="Pam" w={130} h={130} fs={40} o={ease(f, a(2, 0.15), 10)} />}
      {f < a(3, 0.42) ? <Eq x={960} y={740} center tex="2 \times 4" start={a(2, 0.7)} /> : <Eq x={960} y={740} center tex="2 \times 4 = 8" start={a(3, 0.42)} color={GRN} />}
      <Answer x={1600} y={800} value="8" start={a(3, 0.95)} chime={CHIME} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const y = 480;
  const g = ease(f, a(0, 0.25), 24);
  const fay = ease(f, a(1, 0.3), 18);
  const ana = X(6, 0);
  return (
    <>
      {range(6).map((i) => (
        <Spot key={i} cx={X(6, i)} cy={y} />
      ))}
      <Blk cx={(X(6, 0) + X(6, 1)) / 2} cy={y} o={ease(f, a(0, 0.65), 10)} w={384} />
      <Tok cx={ana} cy={y} n="Ana" />
      <Tok cx={lerp(X(6, 2), X(6, 1), g)} cy={y} n="Eve" />
      <Tok cx={lerp(X(6, 1), X(6, 2), g)} cy={y} n="Dan" />
      <Tok cx={X(6, 3)} cy={y} n="Ben" />
      <Tok cx={X(6, 4)} cy={y} n="Cal" />
      <Tok cx={X(6, 5)} cy={lerp(240, y, fay)} n="Fay" o={ease(f, a(1, 0.2), 8)} />
      <Lbl x={960} y={650} start={a(0, 0.5)} w={1500} color={C.primary}>glue the kids who stand together</Lbl>
      <Lbl x={960} y={730} start={a(1, 0.5)} w={1500} color={SLATE}>no-clue kid goes in last</Lbl>
      <SignOff start={a(2, 0.1)} text="Keep exploring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(false),
  'sol1-glue': S1Glue,
  'sol1-dan': S1Dan,
  'sol1-fay': S1Fay,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: makePause(true),
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style" /> : null;

/** Thumb: Ana in a middle spot of an empty dashed line, the other five in a loose group with a question mark. No numbers. */
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a">Behind</span>, <span key="b" style={{ color: RED }}>Ana?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 560, fontFamily: NUNITO }}>
      {range(6).map((i) => (
        <div key={i} style={{ position: 'absolute', left: i * 112, top: 60, width: 98, height: 98, borderRadius: 20, border: i === 2 ? 'none' : `6px dashed ${C.line}`, boxSizing: 'border-box' }} />
      ))}
      <div style={{ position: 'absolute', left: 224, top: 60, width: 98, height: 98, borderRadius: 20, background: COL.Ana[1], border: `7px solid ${COL.Ana[0]}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 38, fontWeight: 900 }}>Ana</div>
      <div style={{ position: 'absolute', left: 0, top: 12, fontSize: 34, fontWeight: 900, color: C.muted }}>front</div>
      {(['Ben', 'Cal', 'Dan', 'Eve', 'Fay'] as const).map((n, i) => (
        <div key={n} style={{ position: 'absolute', left: [0, 150, 300, 40, 190][i], top: [250, 230, 255, 410, 420][i], width: 120, height: 120, borderRadius: 24, background: COL[n][1], border: `8px solid ${COL[n][0]}`, boxSizing: 'border-box', transform: `rotate(${[-8, 6, -4, 7, -6][i]}deg)` }} />
      ))}
      <div style={{ position: 'absolute', left: 490, top: 260, fontSize: 250, fontWeight: 900, color: C.violet, lineHeight: 1 }}>?</div>
    </div>
  </ThumbFrame>
);
