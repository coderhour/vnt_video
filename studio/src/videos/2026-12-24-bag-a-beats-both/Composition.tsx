import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { Explainer, at, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-bag-a-beats-both';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const RED = C.red;
const GREY = '#8d9ab3';
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const gc = (s: string | number) => T`\textcolor{#21c45d}{${s}}`;

// ---------- building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 64, color = C.ink, center = true,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = true, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; soft?: boolean; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 48, soft = false, center = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${pop(f, start)})`, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * (1 - ease(f, to - 8, 8)) }}>{children}</div>;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
);

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - 130, top: y - 130, width: 260, height: 260, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 120, fontWeight: 900, transform: `scale(${pop(f, start)})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>{value}</div>
  );
};

const Mk: React.FC<{ x: number; y: number; start: number; end?: number; kind: 'ok' | 'bad'; size?: number }> = ({ x, y, start, end = INF, kind, size = 90 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const col = kind === 'ok' ? OK : RED;
  return (
    <svg style={{ position: 'absolute', left: x, top: y, transform: `scale(${pop(f, start)})`, overflow: 'visible' }} width={size} height={size} viewBox="0 0 60 60">
      <circle cx={30} cy={30} r={28} fill={col} />
      {kind === 'ok' ? <path d="M15 31 L26 42 L46 19" fill="none" stroke="#fff" strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
        : <path d="M19 19 L41 41 M41 19 L19 41" fill="none" stroke="#fff" strokeWidth={7} strokeLinecap="round" />}
    </svg>
  );
};


const Slot: React.FC<{ x: number; y: number; size: number; start: number; end?: number }> = ({ x, y, size, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: size, height: size, boxSizing: 'border-box', borderRadius: size * 0.2, border: `6px dashed ${GREY}`, opacity: ease(f, start, 8), transform: `scale(${pop(f, start)})` }} />;
};

const LC: Record<string, string> = { A: '#0cc281', B: '#7b61ff', C: '#f5a524' };
const CHOICES = [10, 15, 21, 25, 55];
const MG = '#9aa5bf'; // marble grey: every marble is the same
const BXS = [420, 960, 1500]; // big bag centres

// ---------- marbles and bags ----------
const Marble: React.FC<{ x: number; y: number; r?: number; color?: string; start?: number; end?: number }> = ({ x, y, r = 26, color = MG, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: '50%', boxSizing: 'border-box', border: '3px solid rgba(30,40,80,0.28)',
      background: `radial-gradient(circle at 34% 30%, rgba(255,255,255,0.75), ${color} 60%)`, transform: `scale(${pop(f, start)})`, opacity: 1 - ease(f, end - 6, 6) }} />
  );
};
/** centre of slot i inside a bag (filled from the bottom row up) */
const slot = (cx: number, top: number, w: number, h: number, i: number, r = 26) => {
  const step = 2 * r + 6, cols = Math.floor((w - 24) / step);
  return { x: cx - ((cols - 1) * step) / 2 + (i % cols) * step, y: top + h - 14 - r - Math.floor(i / cols) * step };
};
const Bag: React.FC<{ cx: number; top: number; k: 'A' | 'B' | 'C'; w?: number; h?: number; glow?: number; start?: number; q?: boolean; size?: number; dim?: boolean }> = ({
  cx, top, k, w = 340, h = 230, glow = 0, start = 0, q = false, size = 64, dim = false,
}) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const col = LC[k], chipH = size * 1.2 + 8;
  return (
    <div style={{ position: 'absolute', left: cx - w / 2, top, width: w, height: h, opacity: ease(f, start, 10) * (dim ? 0.45 : 1) }}>
      <div style={{ position: 'absolute', inset: 0, boxSizing: 'border-box', border: `8px solid ${col}`, borderTop: 'none', borderRadius: '0 0 56px 56px', background: `${col}18`, boxShadow: glow > 0 ? `0 0 ${60 * glow}px ${18 * glow}px ${col}99` : 'none' }} />
      <div style={{ position: 'absolute', left: -10, top: -5, width: w + 20, height: 12, borderRadius: 6, background: col }} />
      <div style={{ position: 'absolute', left: w / 2, top: -(chipH + 14), transform: 'translateX(-50%)', background: col, color: '#fff', borderRadius: 999, padding: '0 34px', lineHeight: `${chipH}px`, fontSize: size, fontWeight: 900 }}>{k}</div>
      {q && <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 110, fontWeight: 900, color: col, opacity: 0.55 }}>?</div>}
    </div>
  );
};
const Marbles: React.FC<{ cx: number; top: number; w?: number; h?: number; n: number; r?: number; start: number; step?: number; skip?: number }> = ({ cx, top, w = 340, h = 230, n, r = 26, start, step = 5, skip = 0 }) => (
  <>
    {Array.from({ length: n }, (_, i) => i).filter((i) => i >= skip).map((i) => { const p = slot(cx, top, w, h, i, r); return <Marble key={i} x={p.x} y={p.y} r={r} start={start + (i - skip) * step} />; })}
  </>
);
const Pile: React.FC<{ n: number; x0: number; y0: number; per: number; r?: number; start: number; step?: number }> = ({ n, x0, y0, per, r = 24, start, step = 3 }) => (
  <>
    {Array.from({ length: n }, (_, i) => <Marble key={i} x={x0 + (i % per) * (2 * r + 6)} y={y0 + Math.floor(i / per) * (2 * r + 6)} r={r} start={start + i * step} />)}
  </>
);

// ---------- question card + choices ----------
const QCard: React.FC<{ x: number; y: number; w: number; size: number; marks?: number[]; variant?: boolean }> = ({ x, y, w, size, marks = [], variant = false }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: '#fff', borderRadius: 30, padding: '24px 36px', fontSize: size, fontWeight: 600, lineHeight: 1.3, color: C.ink, boxShadow: '0 6px 24px rgba(30,40,80,0.10)', opacity: ease(f, 0, 12) }}>
      {variant ? (
        <>Now Nina has <Mark on={marks[0] ?? INF}>14 identical marbles</Mark> and the same three bags. Bag A must hold more marbles than bags B and C together. A bag may be empty. How many ways?</>
      ) : (
        <>Nina puts <Mark on={marks[0] ?? INF}>9 identical marbles</Mark> into bags A, B and C. Bag A must hold <Mark on={marks[1] ?? INF}>more marbles than bags B and C together</Mark>. <Mark on={marks[2] ?? INF}>A bag may be empty.</Mark> In how many ways can she do this?</>
      )}
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; start?: number; pulses?: number[]; green?: number; greenStart?: number }> = ({ x, y, size = 60, start = 4, pulses = [], green, greenStart = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 30 }}>
      {CHOICES.map((v, i) => {
        const hot = pulses[i] !== undefined ? 1 - ease(f, pulses[i] + 6, 14) : 0;
        const isG = green === i && f >= greenStart;
        return (
          <div key={v} style={{ opacity: ease(f, start + i * 4, 8), transform: `scale(${(0.7 + 0.3 * pop(f, start + i * 4)) * (1 + (pulses[i] !== undefined && f >= pulses[i] ? 0.12 * hot : 0))})`, minWidth: size * 2, textAlign: 'center', boxSizing: 'border-box',
            background: isG ? OK : '#fff', color: isG ? '#fff' : C.ink, border: `4px solid ${isG ? OK : '#d9def0'}`, borderRadius: 24, padding: '8px 24px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>{<span style={{ fontSize: size * 0.6, color: isG ? '#fff' : GREY, marginRight: 12 }}>{'ABCDE'[i]})</span>}{v}</div>
        );
      })}
    </div>
  );
};

// ---------- the list (sol1-list and variant-answer) ----------
const COLA = 170, COLL = 450, COLW = 1700;
const Cell: React.FC<{ cx: number; y: number; w?: number; start: number; bg: string; color?: string; border?: string; children: React.ReactNode }> = ({ cx, y, w = 120, start, bg, color = '#fff', border, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: cx - w / 2, top: y, width: w, height: 66, boxSizing: 'border-box', borderRadius: 18, background: bg, color, border: border ? `5px solid ${border}` : 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, transform: `scale(${pop(f, start)})` }}>{children}</div>
  );
};
const ListRow: React.FC<{ y: number; a: number; left: number; start: number; waysAt: number; ways: number; pairsAt?: number; hot?: boolean }> = ({ y, a, left, start, waysAt, ways, pairsAt, hot }) => (
  <>
    <Cell cx={COLA} y={y} start={start} bg={LC.A}>{a}</Cell>
    <Cell cx={COLL} y={y} start={start + 4} bg="#eef0fa" color={C.ink}>{left}</Cell>
    {pairsAt !== undefined && Array.from({ length: left + 1 }, (_, b) => (
      <Eq key={b} x={640 + b * 170} y={y + 4} center={false} start={pairsAt + b * 5} tex={T`(\textcolor{#7b61ff}{${b}},\textcolor{#f5a524}{${left - b}})`} size={52} />
    ))}
    <Cell cx={COLW} y={y} start={waysAt} bg="#fff" color={C.ink} border={hot ? OK : '#d9def0'}>{ways}</Cell>
  </>
);
const ListHead: React.FC = () => (
  <>
    <Label x={COLA} y={128} start={0} size={48} color={GREY}>in A</Label>
    <Label x={COLL} y={128} start={0} size={48} color={GREY}>left for B + C</Label>
    <Label x={COLW} y={128} start={0} size={48} color={GREY}>ways</Label>
  </>
);

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = at(scene, 0, 0.4);
  const pile = [0, 1, 2, 3].map((i) => ({ x: 960 + (i - 1.5) * 58, y: 72 })).concat([0, 1, 2, 3, 4].map((i) => ({ x: 960 + (i - 2) * 58, y: 130 })));
  return (
    <>
      {BXS.map((cx, i) => <Bag key={i} cx={cx} top={330} k={(['A', 'B', 'C'] as const)[i]} start={4 + i * 6} q />)}
      {pile.map((p, i) => <Marble key={i} x={p.x} y={p.y} start={at(scene, 0, 0.05) + i * 2} />)}
      {f >= s && (
        <div style={{ opacity: ease(f, s, 12) }}>
          <svg style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }} width={1920} height={1080}>
            <line x1={720} y1={785} x2={1200} y2={735} stroke={C.ink} strokeWidth={14} strokeLinecap="round" />
            <polygon points="960,760 915,835 1005,835" fill="#c9cfe3" />
          </svg>
          <Chip x={720} y={690} center start={s} color={LC.A} size={52}>A</Chip>
          <Chip x={1200} y={640} center start={s + 6} color={C.violet} size={52}>B + C</Chip>
        </div>
      )}
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const pulses = CHOICES.map((_, i) => at(scene, 4, 0.14 + i * 0.14));
  const XS = [560, 980, 1400];
  return (
    <>
      <QCard x={60} y={120} w={1800} size={52} marks={[at(scene, 1, 0.5), at(scene, 2, 0.15), at(scene, 2, 0.7)]} />
      {XS.map((cx, i) => <Bag key={i} cx={cx} top={500} h={170} w={300} size={56} k={(['A', 'B', 'C'] as const)[i]} start={at(scene, 0, 0.3) + i * 5} />)}
      <Pile n={9} x0={110} y0={540} per={3} r={22} start={at(scene, 1, 0.3)} />
      <ChoiceRow x={500} y={730} size={56} start={at(scene, 4, 0)} pulses={pulses} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1);
  const sw = ease(f, at(scene, 0, 0.25), 26);
  const arc = 70 * Math.sin(Math.PI * sw);
  const row = (y: number, nb: number, nc: number, start: number) => (
    <>
      <Chip x={190} y={y} start={start} color={LC.B} size={56}>B</Chip>
      {Array.from({ length: nb }, (_, i) => <Marble key={i} x={400 + i * 80} y={y + 40} r={34} start={start + 6 + i * 5} />)}
      <Chip x={800} y={y} start={start} color={LC.C} size={56}>C</Chip>
      {Array.from({ length: nc }, (_, i) => <Marble key={i} x={1000 + i * 80} y={y + 40} r={34} start={start + 6 + i * 5} />)}
    </>
  );
  return (
    <>
      <Win to={L1}>
        <Marble x={lerp(780, 1020, sw)} y={340 - arc} r={64} />
        <Marble x={lerp(1020, 780, sw)} y={340 + arc} r={64} />
        <Chip x={960} y={520} center start={at(scene, 0, 0.75)} color={OK} size={64}>same</Chip>
      </Win>
      <Win from={L1}>
        {row(300, 3, 1, at(scene, 1, 0.15))}
        {row(480, 1, 3, at(scene, 1, 0.5))}
        <Label x={1530} y={410} start={at(scene, 1, 0.65)} size={56} color={LC.B}>different ways</Label>
        <Chip x={190} y={150} start={at(scene, 1, 0.8)} color={LC.A} size={56}>A  ?</Chip>
      </Win>
    </>
  );
};

const Try: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={120} w={1240} size={48} />
    <ChoiceRow x={60} y={600} size={52} />
    <Countdown scene={scene} seconds={5} x={1600} y={560} tick={TICK} />
  </>
);

const Sol1Least: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const TOP = 290;
  const mvAt = at(scene, 3, 0.2);
  const mv = ease(f, mvAt, 24);
  const from = slot(BXS[2], TOP, 340, 230, 1), to = slot(BXS[0], TOP, 340, 230, 4);
  const moved = f >= mvAt + 24;
  const bcx = (BXS[1] + BXS[2]) / 2;
  const L3 = at(scene, 3);
  return (
    <>
      <Bag cx={BXS[0]} top={TOP} k="A" glow={ease(f, at(scene, 0, 0.3), 20)} />
      <Bag cx={BXS[1]} top={TOP} k="B" />
      <Bag cx={BXS[2]} top={TOP} k="C" />
      <Marbles cx={BXS[0]} top={TOP} n={4} start={at(scene, 1, 0.25)} />
      <Marbles cx={BXS[1]} top={TOP} n={3} start={at(scene, 1, 0.6)} />
      <Marbles cx={BXS[2]} top={TOP} n={1} start={at(scene, 1, 0.75)} />
      {f < mvAt && <Marble x={from.x} y={from.y} start={at(scene, 1, 0.85)} />}
      {f >= mvAt && !moved && <Marble x={lerp(from.x, to.x, mv)} y={lerp(from.y, to.y, mv) - 90 * Math.sin(Math.PI * mv)} />}
      {moved && <Marble x={to.x} y={to.y} />}
      <Label x={BXS[0]} y={545} start={at(scene, 1, 0.3)} size={84} color={LC.A}>{moved ? '5' : '4'}</Label>
      {f >= at(scene, 1, 0.65) && (
        <div style={{ position: 'absolute', left: BXS[1] - 170, top: 560, width: BXS[2] - BXS[1] + 340, height: 14, boxSizing: 'border-box', borderLeft: `6px solid ${GREY}`, borderRight: `6px solid ${GREY}`, borderBottom: `6px solid ${GREY}`, opacity: ease(f, at(scene, 1, 0.65), 10) }} />
      )}
      <Label x={bcx} y={585} start={at(scene, 1, 0.7)} size={84} color={GREY}>{moved ? '4' : '5'}</Label>
      <Win from={at(scene, 2, 0.1)} to={L3}>
        <Eq x={960} y={700} start={at(scene, 2, 0.1)} tex={T`\textcolor{#ef4343}{4 > 5}`} size={110} />
        <Mk x={1230} y={715} start={at(scene, 2, 0.3)} kind="bad" />
        <Label x={1560} y={725} start={at(scene, 2, 0.4)} size={60} color={RED}>too few</Label>
      </Win>
      <Win from={L3 + 20}>
        <Eq x={960} y={700} start={L3 + 20} tex={T`\textcolor{#21c45d}{5 > 4}`} size={110} />
        <Mk x={1230} y={715} start={at(scene, 3, 0.55)} kind="ok" />
        <Chip x={1560} y={715} center start={at(scene, 3, 0.7)} color={OK} size={60}>5 or more</Chip>
      </Win>
    </>
  );
};

const Sol1List: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const Y = (k: number) => 205 + 84 * k;
  const end = at(scene, 8, 0.8);
  return (
    <>
      <ListHead />
      <ListRow y={Y(0)} a={5} left={4} start={L(1) + 2} pairsAt={at(scene, 2, 0.1)} waysAt={at(scene, 2, 0.75)} ways={5} />
      <ListRow y={Y(1)} a={6} left={3} start={L(3) + 2} pairsAt={at(scene, 3, 0.15)} waysAt={at(scene, 3, 0.8)} ways={4} />
      <ListRow y={Y(2)} a={7} left={2} start={at(scene, 5, 0.05)} waysAt={at(scene, 5, 0.2)} ways={3} />
      <ListRow y={Y(3)} a={8} left={1} start={at(scene, 5, 0.4)} waysAt={at(scene, 5, 0.55)} ways={2} />
      <ListRow y={Y(4)} a={9} left={0} start={at(scene, 5, 0.75)} waysAt={at(scene, 5, 0.9)} ways={1} />
      <svg style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: ease(f, L(4) + 10, 10) * (1 - ease(f, L(6), 8)) }} width={1920} height={1080}>
        <path d="M 55 215 L 55 545 M 30 520 L 55 550 L 80 520" fill="none" stroke={LC.A} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
        <path d="M 1838 215 L 1838 545 M 1813 520 L 1838 550 L 1863 520" fill="none" stroke={C.violet} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <Label x={960} y={650} start={at(scene, 4, 0.3)} end={L(6)} size={56} color={C.violet}>+1 in A, one fewer way</Label>
      <Win from={L(6)} to={L(7)}>
        <div style={{ position: 'absolute', left: 110, top: 632, width: 1650, height: 12, borderRadius: 6, background: RED }} />
        <Label x={960} y={655} start={L(6) + 6} size={56} color={RED}>only 9 marbles</Label>
      </Win>
      <Eq x={960} y={650} start={at(scene, 7, 0.5)} end={at(scene, 8, 0.08)} tex={T`5 + 4 + 3 + 2 + 1`} size={80} />
      <Eq x={960} y={650} start={at(scene, 8, 0.08)} tex={T`5 + 4 + 3 + 2 + 1 = ${gc(15)}`} size={80} />
      <ChoiceRow x={620} y={760} size={52} start={at(scene, 7, 0.3)} green={1} greenStart={end} />
      <Confetti x={1000} y={660} start={end} seed={3} />
      <Chime start={end} />
    </>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const XS = [560, 980, 1400], TOP = 240, W = 300, H = 170, R = 24;
  const SX = (i: number) => 960 + (i - 2.5) * 150, SY = 560;
  const pile = [[849, 590], [923, 590], [997, 590], [1071, 590]];
  const s1 = [0, 2, 3, 5], s2 = [0, 1, 2, 3];
  const d1 = [1, 4], d2 = [4, 5];
  const t2 = ease(f, at(scene, 3, 0.7), 20);
  const p2 = ease(f, at(scene, 2, 0.15), 26);
  const col = (i: number) => (f >= at(scene, 3, 0.7) + 10 ? LC.A : f >= at(scene, 3, 0.1) ? [LC.A, LC.B, LC.B, LC.C][i] : MG);
  const mx = (i: number) => (f < L(2) ? pile[i][0] : lerp(lerp(pile[i][0], SX(s1[i]), p2), SX(s2[i]), t2));
  const my = (i: number) => (f < L(2) ? pile[i][1] : lerp(pile[i][1], SY, p2));
  const stick = (i: number, a: number, b: number, color: string, start: number, sw = 0) => {
    const x = SX(lerp(a, b, sw)), dy = (1 - ease(f, start, 14)) * -150;
    return <div key={i} style={{ position: 'absolute', left: x - 8, top: SY - 62 + dy, width: 16, height: 124, borderRadius: 8, background: color, opacity: ease(f, start, 8) }} />;
  };
  const swap = ease(f, at(scene, 5, 0.55), 24);
  return (
    <>
      {XS.map((cx, i) => <Bag key={i} cx={cx} top={TOP} w={W} h={H} size={56} k={(['A', 'B', 'C'] as const)[i]} glow={i === 0 ? ease(f, at(scene, 0, 0.5), 20) * 0.6 : 0} />)}
      {[0, 1, 2, 3, 4].map((i) => {
        const p = slot(XS[0], TOP, W, H, i, R), st = at(scene, 0, 0.08) + i * 7, d = (1 - ease(f, st, 18)) * 320;
        return f >= st ? <Marble key={i} x={p.x} y={p.y - d} r={R} start={st} /> : null;
      })}
      <Label x={XS[0]} y={418} start={at(scene, 0, 0.75)} size={48} color={LC.A}>5 locked in</Label>
      <Label x={(XS[1] + XS[2]) / 2} y={418} start={at(scene, 1, 0.55)} size={48} color={C.violet}>B + C: at most 4</Label>
      <Win from={L(1) + 4} to={L(4)}>
        {[0, 1, 2, 3].map((i) => <Marble key={i} x={mx(i)} y={my(i)} r={34} color={col(i)} start={L(1) + 4 + i * 5} />)}
        {f >= L(2) + 12 && f < at(scene, 3, 0.7) && stick(0, d1[0], d1[0], C.ink, at(scene, 2, 0.5))}
        {f >= L(2) + 12 && f < at(scene, 3, 0.7) && stick(1, d1[1], d1[1], C.ink, at(scene, 2, 0.6))}
      </Win>
      <Win from={L(3)} to={L(4)}>
        <Win from={0} to={at(scene, 3, 0.7)}>
          <Chip x={SX(0)} y={645} center start={at(scene, 3, 0.1)} color={LC.A} size={52}>A +1</Chip>
          <Chip x={SX(2.5)} y={645} center start={at(scene, 3, 0.3)} color={LC.B} size={52}>B 2</Chip>
          <Chip x={SX(5)} y={645} center start={at(scene, 3, 0.5)} color={LC.C} size={52}>C 1</Chip>
        </Win>
        <Win from={at(scene, 3, 0.2)} to={at(scene, 3, 0.7)}>
          <Label x={960} y={735} start={at(scene, 3, 0.5)} size={56}>bags: 6, 2, 1</Label>
        </Win>
        <Chip x={SX(1.5)} y={645} center start={at(scene, 3, 0.78)} color={LC.A} size={52}>A +4</Chip>
        <Label x={1330} y={645} start={at(scene, 3, 0.85)} size={52} color={GREY}>two empty parts</Label>
      </Win>
      {f >= at(scene, 3, 0.7) && f < L(4) && (
        <>{stick(2, d1[0], d2[0], C.ink, 0, t2)}{stick(3, d1[1], d2[1], C.ink, 0, t2)}</>
      )}
      <Win from={L(4)} to={L(7)}>
        {[0, 1, 2, 3, 4, 5].map((i) => <Slot key={i} x={SX(i) - 50} y={SY - 50} size={100} start={L(4) + 2 + i * 3} />)}
        <Chip x={960} y={650} center start={at(scene, 4, 0.5)} end={L(5)} color={C.violet} size={60}>choose 2 spots</Chip>
        {f >= at(scene, 5, 0.3) && <>{stick(4, 1, 4, C.violet, at(scene, 5, 0.3), swap)}{stick(5, 4, 1, LC.C, at(scene, 5, 0.35), swap)}</>}
        <Win from={L(5)} to={at(scene, 5, 0.72)}><Label x={960} y={630} start={L(5)} size={52}>1st divider: 6 spots, 2nd: 5 left</Label></Win>
        <Label x={960} y={630} start={at(scene, 5, 0.75)} size={52} color={OK}>same arrangement</Label>
        <Eq x={700} y={715} start={at(scene, 5, 0.15)} tex={T`6 \times 5 = 30`} size={72} />
        <Eq x={1300} y={715} start={at(scene, 5, 0.8)} end={L(6)} tex={T`30 \div 2`} size={72} />
        <Eq x={1300} y={715} start={L(6)} tex={T`30 \div 2 = ${gc(15)}`} size={72} />
        <Mk x={1620} y={715} start={at(scene, 6, 0.5)} kind="ok" />
      </Win>
      <Chip x={960} y={560} center start={L(7) + 4} color={C.violet} size={64}>many marbles: use dividers</Chip>
      <Chime start={at(scene, 6, 0.85)} />
    </>
  );
};

const Bar: React.FC<{ x: number; y: number; n: number; ghost?: boolean; start: number }> = ({ x, y, n, ghost, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: n * 64, height: 26, boxSizing: 'border-box', borderRadius: 10, background: ghost ? 'transparent' : LC.A, border: ghost ? `4px dashed ${RED}` : 'none', opacity: ease(f, start, 8) }} />;
};
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const Y = [150, 265, 380, 495];
  const val = (i: number, v: string, s: number) => <Chip x={90} y={Y[i]} start={s} color={RED} size={60} soft>{v}</Chip>;
  return (
    <>
      {val(0, 'E) 55', L(0) + 4)}<Label x={420} y={Y[0] + 8} center={false} start={at(scene, 0, 0.5)} size={52} color={GREY}>every split, the rule ignored</Label>
      {val(1, 'C) 21', L(1) + 4)}<Eq x={420} y={Y[1] + 4} center={false} start={at(scene, 1, 0.5)} tex={T`15 + 6 = 21`} size={60} />
      <Eq x={1060} y={Y[1] + 4} center={false} start={L(2) + 6} tex={T`\textcolor{#ef4343}{4 > 5}`} size={60} /><Mk x={1310} y={Y[1] + 8} start={at(scene, 2, 0.4)} kind="bad" size={80} />
      {val(2, 'A) 10', L(3) + 4)}<Eq x={420} y={Y[2] + 4} center={false} start={at(scene, 3, 0.5)} tex={T`4 + 3 + 2 + 1 = 10`} size={60} />
      <Label x={1110} y={Y[2] + 8} center={false} start={at(scene, 3, 0.75)} size={48} color={GREY}>no row for A = 5</Label>
      {val(3, 'D) 25', L(4) + 4)}<Eq x={420} y={Y[3] + 4} center={false} start={at(scene, 4, 0.5)} tex={T`5 \times 5 = 25`} size={60} />
      {[0, 1, 2, 3, 4].map((i) => <Bar key={`g${i}`} x={420} y={645 + i * 36} n={5} ghost start={L(5) + 4 + i * 4} />)}
      {[5, 4, 3, 2, 1].map((n, i) => <Bar key={i} x={420} y={645 + i * 36} n={n} start={at(scene, 5, 0.35) + i * 6} />)}
      <Label x={850} y={650} center={false} start={at(scene, 5, 0.6)} size={48} color={GREY}>the rows shrink</Label>
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={120} w={1800} size={52} variant marks={[at(scene, 0, 0.25)]} />
    {[560, 980, 1400].map((cx, i) => <Bag key={i} cx={cx} top={490} h={140} w={300} size={56} k={(['A', 'B', 'C'] as const)[i]} start={at(scene, 0, 0.4) + i * 5} />)}
    <Pile n={14} x0={380} y0={680} per={7} r={24} start={at(scene, 0, 0.2)} />
    <Chip x={1330} y={690} start={at(scene, 0, 0.7)} color={C.violet} size={56}>A &gt; B + C</Chip>
  </>
);
const Try2: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={110} w={1240} size={48} variant />
    <Pile n={14} x0={110} y0={560} per={7} r={24} start={4} />
    <Chip x={600} y={570} start={10} color={C.violet} size={56}>A &gt; B + C</Chip>
    <Countdown scene={scene} seconds={5} x={1600} y={560} tick={TICK} />
  </>
);

const VariantAnswer: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const Y = (k: number) => 195 + 70 * k;
  const end = at(scene, 4, 0.8);
  const rows: [number, number, number][] = [[8, 6, 7], [9, 5, 6], [10, 4, 5], [11, 3, 4], [12, 2, 3], [13, 1, 2], [14, 0, 1]];
  const st = [L(1) + 4, at(scene, 2, 0.05), at(scene, 2, 0.38), at(scene, 2, 0.45), at(scene, 2, 0.52), at(scene, 2, 0.59), at(scene, 2, 0.68)];
  return (
    <>
      <Win to={L(1)}>
        <Eq x={960} y={250} start={at(scene, 0, 0.35)} tex={T`\textcolor{#ef4343}{7 = 7}`} size={150} />
        <Label x={960} y={470} start={at(scene, 0, 0.7)} size={60} color={RED}>a tie is not more</Label>
      </Win>
      <Win from={L(1)}>
        <ListHead />
        {rows.map(([a, l, w], k) => <ListRow key={a} y={Y(k)} a={a} left={l} start={st[k]} waysAt={st[k] + 6} ways={w} />)}
      </Win>
      <Eq x={960} y={715} start={L(3) + 10} end={end} tex={T`7 + 6 + 5 + 4 + 3 + 2 + 1`} size={72} />
      <Eq x={960} y={715} start={end} tex={T`7 + 6 + 5 + 4 + 3 + 2 + 1 = ${gc(28)}`} size={72} />
      <Confetti x={1000} y={735} start={end} seed={9} />
      <Chime start={end} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const TOP = 290;
  return (
    <>
      <Win to={at(scene, 1, 0.1)}>
        <Bag cx={BXS[0]} top={TOP} k="A" glow={ease(f, at(scene, 0, 0.2), 20)} />
        <Bag cx={BXS[1]} top={TOP} k="B" />
        <Bag cx={BXS[2]} top={TOP} k="C" />
        <Marbles cx={BXS[0]} top={TOP} n={5} start={at(scene, 0, 0.25)} />
        <Marbles cx={BXS[1]} top={TOP} n={2} start={at(scene, 0, 0.65)} />
        <Marbles cx={BXS[2]} top={TOP} n={2} start={at(scene, 0, 0.72)} />
        <Chip x={BXS[0]} y={565} center start={at(scene, 0, 0.3)} color={LC.A} size={56}>fix bag A first</Chip>
        <Chip x={(BXS[1] + BXS[2]) / 2} y={565} center start={at(scene, 0, 0.7)} color={C.violet} size={56}>then split the rest</Chip>
      </Win>
      <SignOff start={at(scene, 1, 0.2)} text="See you next time!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try,
  'sol1-least': Sol1Least,
  'sol1-list': Sol1List,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style" /> : null;

const TB: React.FC<{ cx: number; bottom: number; w: number; h: number; k: 'A' | 'B' | 'C' }> = ({ cx, bottom, w, h, k }) => (
  <div style={{ position: 'absolute', left: cx - w / 2, top: bottom - h, width: w, height: h, borderRadius: '12px 12px 44px 44px', background: LC[k], color: '#fff', fontSize: h * 0.55, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 6px 14px rgba(30,40,80,0.2)' }}>{k}</div>
);
/** Thumb: a big closed bag A outweighing small bags B and C on a balance, a "9 marbles" tag. No counts, no answer. */
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['How Many', <span key="a" style={{ color: RED }}>Splits?</span>]}>
    <div style={{ position: 'relative', width: 640, height: 600 }}>
      <div style={{ position: 'absolute', left: 285, top: 230, width: 70, height: 270, background: '#c9cfe3', clipPath: 'polygon(50% 0, 100% 100%, 0 100%)' }} />
      <div style={{ position: 'absolute', left: 190, top: 495, width: 260, height: 22, borderRadius: 11, background: '#c9cfe3' }} />
      <div style={{ position: 'absolute', left: 90, top: 222, width: 460, height: 16, borderRadius: 8, background: C.ink, transform: 'rotate(-12deg)' }} />
      <TB cx={95} bottom={274} w={190} h={170} k="A" />
      <TB cx={430} bottom={207} w={100} h={84} k="B" />
      <TB cx={540} bottom={183} w={100} h={84} k="C" />
      <div style={{ position: 'absolute', left: 320, top: 540, transform: 'translateX(-50%)', whiteSpace: 'nowrap', border: `5px solid ${C.violet}`, color: C.violet, borderRadius: 999, padding: '0 30px', lineHeight: '66px', fontSize: 44, fontWeight: 900, background: '#fff' }}>9 marbles</div>
    </div>
  </ThumbFrame>
);
