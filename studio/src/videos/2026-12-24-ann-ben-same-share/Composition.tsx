import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import type { Timeline } from '../../lib/Explainer';

export const SLUG = '2026-12-24-ann-ben-same-share';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;

/** n frames spread evenly over fractions t0..t1 of line i. */
const sp = (s: Scene, i: number, n: number, t0: number, t1: number) =>
  Array.from({ length: n }, (_, k) => at(s, i, n === 1 ? t0 : t0 + ((t1 - t0) * k) / (n - 1)));
/** Value of the last [frame, value] pair at or before f (null before the first). */
const seq = <V,>(f: number, pairs: [number, V][]): V | null => {
  let v: V | null = null;
  for (const [t, x] of pairs) if (f >= t) v = x;
  return v;
};


const W = (t: string) => <span>{t}</span>;

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX, nodes are plain 0.78x text. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: i === parts.length - 1 && lastColor ? lastColor : color }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; rot?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 48, center = false, soft = false, rot = 0, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) rotate(${rot}deg) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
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

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
};

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: value.length > 2 ? 100 : 120, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** Small round "=" (a tie) or ">" badge, inline. */
const EqBadge: React.FC<{ sym?: string; color?: string; size?: number }> = ({ sym = '=', color = AMB, size = 56 }) => (
  <span style={{ display: 'inline-flex', width: size, height: size, borderRadius: '50%', background: color, color: '#fff', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.85, fontWeight: 900, lineHeight: 1 }}>{sym}</span>
);

// ---------- kids and candies ----------
const NAMES = ['Ann', 'Ben', 'Cy', 'Dee'];
const KC = [GRN, GRN, VIO, AMB]; // Ann and Ben share one colour
const HAIR = ['#f59f0a', '#7b4a2a', '#2b2b2b', '#ef4343'];
const CW = 300, CH = 270, CG = 30;
const ROW_W = 4 * CW + 3 * CG;
const CANDY = ['#f97316', '#ef4343', '#f59f0a', '#ec4899', '#facc15'];

const Face: React.FC<{ i: number }> = ({ i }) => (
  <svg width={86} height={86} viewBox="0 0 86 86">
    <circle cx={43} cy={46} r={32} fill="#ffd8a8" />
    <path d="M11 44 A32 32 0 0 1 75 44 Q60 28 43 30 Q26 28 11 44 Z" fill={HAIR[i]} />
    <circle cx={32} cy={50} r={4} fill="#333" />
    <circle cx={54} cy={50} r={4} fill="#333" />
    <path d="M32 62 Q43 71 54 62" stroke="#333" strokeWidth={4} fill="none" strokeLinecap="round" />
  </svg>
);

type KidVal = string | number | null;
/** The four kid cards. `vals` = what each card shows (null = empty plate). `link` = frame the "=" between Ann and Ben appears (pulses). */
const KidRow: React.FC<{
  cx: number; y: number; scale?: number; start?: number; end?: number; vals?: KidVal[]; link?: number; pulse?: boolean; ring?: { i: number; at: number } | null;
}> = ({ cx, y, scale = 1, start = 0, end = INF, vals = [null, null, null, null], link = INF, pulse = false, ring = null }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const pp = pulse && f >= link ? 1 + 0.14 * Math.sin(f / 6) : 1;
  return (
    <div style={{ position: 'absolute', left: cx - (ROW_W * scale) / 2, top: y, width: ROW_W, height: CH + 80, transformOrigin: '0 0', transform: `scale(${scale})`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      {NAMES.map((n, i) => {
        const v = vals[i];
        const rg = ring && ring.i === i && f >= ring.at;
        return (
          <div key={n} style={{ position: 'absolute', left: i * (CW + CG), top: 60, width: CW, height: CH, boxSizing: 'border-box', borderRadius: 34, background: i < 2 ? 'rgba(12,194,129,0.10)' : '#fff', border: `7px solid ${KC[i]}`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            {scale >= 0.8 && <div style={{ marginTop: 14 }}><Face i={i} /></div>}
            <div style={{ fontSize: scale < 0.8 ? Math.round(50 / scale) : 56, fontWeight: 900, lineHeight: 1.1, marginTop: scale < 0.8 ? 14 : 0 }}>{n}</div>
            <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              {v === null ? (
                <div style={{ width: 72, height: 72, borderRadius: '50%', border: '5px dashed #c5cad8' }} />
              ) : (
                <div style={{ fontSize: 100, fontWeight: 900, color: KC[i], lineHeight: 1 }}>{v}</div>
              )}
            </div>
            {rg && <div style={{ position: 'absolute', inset: -14, borderRadius: 42, border: `7px dashed ${VIO}` }} />}
          </div>
        );
      })}
      {f >= link && (
        <div style={{ position: 'absolute', left: CW + CG / 2 - 38, top: 60 + CH / 2 - 38, transform: `scale(${pop(f, link) * pp})` }}><EqBadge size={76} color={GRN} /></div>
      )}
    </div>
  );
};

const PILE_ROWS: Record<number, number[]> = { 11: [4, 4, 3], 12: [4, 4, 4] };
/** One pile of n candies, centred on (cx, cy). */
const Pile: React.FC<{ cx: number; cy: number; n: number; scale?: number; start?: number; end?: number }> = ({ cx, cy, n, scale = 1, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const D = 58, DX = 66, DY = 54;
  const dots: { x: number; y: number }[] = [];
  PILE_ROWS[n].forEach((cnt, r) => {
    for (let k = 0; k < cnt; k++) dots.push({ x: (k - (cnt - 1) / 2) * DX, y: -r * DY });
  });
  return (
    <div style={{ position: 'absolute', left: cx, top: cy, width: 0, height: 0, transform: `scale(${scale})`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      {dots.map((d, i) => (
        <div key={i} style={{ position: 'absolute', left: d.x - D / 2, top: d.y - D / 2, width: D, height: D, borderRadius: '50%', background: CANDY[i % CANDY.length], border: '4px solid rgba(255,255,255,0.7)', boxShadow: '0 4px 10px rgba(30,40,80,0.2)' }}>
          <div style={{ position: 'absolute', left: 10, top: 8, width: 14, height: 14, borderRadius: '50%', background: 'rgba(255,255,255,0.6)' }} />
        </div>
      ))}
    </div>
  );
};
/** A single candy dot (absolute, centred on x, y). */
const Dot: React.FC<{ x: number; y: number; i: number; d?: number; o?: number }> = ({ x, y, i, d = 58, o = 1 }) => (
  <div style={{ position: 'absolute', left: x - d / 2, top: y - d / 2, width: d, height: d, borderRadius: '50%', background: CANDY[i % CANDY.length], border: '4px solid rgba(255,255,255,0.7)', boxShadow: '0 4px 10px rgba(30,40,80,0.2)', opacity: o, boxSizing: 'border-box' }} />
);

// ---------- question card and choices ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number; m4?: number; variant?: boolean }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF, m4 = INF, variant = false }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      {variant ? (
        <>The four kids share 12 identical candies. Ann and Ben get the same number, and a kid may get none. In how many ways can the candies be shared?</>
      ) : (
        <>{mk(m1, 'Ann, Ben, Cy and Dee')} share {mk(m2, '11 identical candies')}. {mk(m3, 'Ann and Ben get the same number')}, and {mk(m4, 'a kid may get none')}. In how many ways can the candies be shared?</>
      )}
    </div>
  );
};
const CHOICES = ['6', '30', '36', '42', '364'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 3 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ position: 'relative', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 28px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})`, whiteSpace: 'nowrap' }}>
            <span style={{ color: green ? '#fff' : VIO, marginRight: 14 }}>{'ABCDE'[i]}</span>{c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- the case table ----------
type Way = [number, number, 'g' | 'n'];
type TRow = { a: number; aAt?: number; left?: [number, number]; ways?: Way[]; hl?: [number, number]; hot?: number; strike?: number };
const RH = 62;
const Table: React.FC<{ x: number; y: number; rows: TRow[]; headAt?: number; leftHeadAt?: number; three?: boolean; end?: number; aHead?: string; ca?: number }> = ({ x, y, rows, headAt = 0, leftHeadAt = INF, three = true, end = INF, aHead = 'Ann, Ben get', ca = 330 }) => {
  const f = useCurrentFrame();
  if (f < headAt || f >= end) return null;
  const CA = ca, CL = three ? 300 : 0, CWY = 190;
  const wx = x + CA + CL;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, headAt, 10) * (1 - ease(f, end - 7, 7)) }}>
      <div style={{ position: 'absolute', left: x, top: y, width: CA, textAlign: 'center', fontSize: 48, fontWeight: 900, color: GRN, whiteSpace: 'nowrap' }}>{aHead}</div>
      {three && f >= leftHeadAt && <div style={{ position: 'absolute', left: x + CA, top: y, width: CL, textAlign: 'center', fontSize: 48, fontWeight: 900, color: VIO, opacity: ease(f, leftHeadAt, 8), whiteSpace: 'nowrap' }}>candies left</div>}
      <div style={{ position: 'absolute', left: wx, top: y, width: CWY, textAlign: 'center', fontSize: 48, fontWeight: 900, color: C.ink }}>ways</div>
      <div style={{ position: 'absolute', left: x, top: y + 62, width: CA + CL + CWY, height: 5, borderRadius: 3, background: C.line }} />
      {rows.map((r, k) => {
        const ry = y + 74 + k * RH;
        const aa = r.aAt ?? -1;
        const w = r.ways ? seq(f, r.ways.map(([v, t, c]) => [t, [v, c, t] as [number, 'g' | 'n', number]] as [number, [number, 'g' | 'n', number]])) : null;
        const hl = r.hl && f >= r.hl[0] && f < r.hl[1];
        const hot = r.hot !== undefined && f >= r.hot && f < r.hot + 36 ? Math.sin(Math.PI * (f - r.hot) / 36) : 0;
        const bad = r.strike !== undefined && f >= r.strike;
        return (
          <div key={k}>
            <div style={{ position: 'absolute', left: x, top: ry, width: CA + CL + CWY, height: RH - 6, borderRadius: 16, background: bad ? 'rgba(239,67,67,0.10)' : hl ? 'rgba(245,159,10,0.20)' : '#fff', border: `3px solid ${bad ? RED : hl ? AMB : C.line}`, opacity: ease(f, aa, 8) }} />
            <div style={{ position: 'absolute', left: x, top: ry, width: CA, height: RH - 6, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, color: bad ? RED : C.ink, opacity: ease(f, aa, 8), transform: `scale(${aa < 0 ? 1 : pop(f, aa)})` }}>{r.a}</div>
            {three && r.left && f >= r.left[1] && (
              <div style={{ position: 'absolute', left: x + CA, top: ry, width: CL, height: RH - 6, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, r.left[1])})` }}>
                <div style={{ background: bad ? 'rgba(239,67,67,0.16)' : 'rgba(123,97,255,0.16)', color: bad ? RED : VIO, borderRadius: 999, padding: '0 26px', fontSize: 48, fontWeight: 900, lineHeight: 1.1 }}>{r.left[0]}</div>
              </div>
            )}
            {w && (
              <div style={{ position: 'absolute', left: wx, top: ry, width: CWY, height: RH - 6, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, w[2])})` }}>
                <div style={{ background: w[1] === 'g' ? OK : '#d5d9e4', color: w[1] === 'g' ? '#fff' : '#555', borderRadius: 999, padding: '0 28px', fontSize: 50, fontWeight: 900, lineHeight: 1.1, minWidth: 90, textAlign: 'center' }}>{w[0]}</div>
              </div>
            )}
            {hot > 0 && <div style={{ position: 'absolute', left: wx + 14, top: ry - 4, width: CWY - 28, height: RH + 2, borderRadius: 999, border: `6px solid ${AMB}`, opacity: hot }} />}
            {bad && <Strike x={x + 20} y={ry + RH / 2 - 8} w={CA + CL + CWY - 40} start={r.strike!} />}
          </div>
        );
      })}
    </div>
  );
};

const KID_Y = 105, KID_S = 0.55;
const RX = 960; // right panel x beside the table

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => (
  <>
    <Pile cx={960} cy={380} n={11} />
    <Chip x={1300} y={250} start={at(scene, 0, 0.15)} color={AMB} soft size={56}>11 candies</Chip>
    <Chip x={1340} y={410} start={at(scene, 0, 0.3)} color={VIO} soft size={56}>4 kids</Chip>
    <KidRow cx={960} y={470} link={at(scene, 0, 0.55)} pulse />
  </>
);

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const pulses = sp(scene, 3, 5, 0.12, 0.8);
  return (
    <>
      <KidRow cx={960} y={470 - 385 * k} scale={1 - 0.45 * k} link={0} pulse />
      <Pile cx={1700} cy={230} n={11} scale={0.55} start={20} />
      <QCard y={290} w={1800} sz={50} m1={at(scene, 1, 0.45)} m2={at(scene, 1, 0.75)} m3={at(scene, 2, 0.1)} m4={at(scene, 2, 0.6)} />
      <ChoiceRow x={120} y={620} size={56} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1800} sz={48} y={125} />
    <ChoiceRow x={60} y={390} size={48} />
    <KidRow cx={960} y={470} scale={0.55} link={at(scene, 0, 0.1)} pulse />
    <Chip x={560} y={690} center start={at(scene, 0, 0.55)} color={GRN} soft size={56}>0 = 0 counts</Chip>
    <Chip x={1250} y={690} center start={at(scene, 1, 0.1)} color={VIO} soft size={56}>Cy, Dee: any amounts</Chip>
  </>
);

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={150} />
    <ChoiceRow x={60} y={640} size={48} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const SolCases: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const r = sp(scene, 1, 5, 0.12, 0.8); // rows 1..5 and their "uses"
  const z = at(scene, 2, 0.78);
  const rows: TRow[] = [0, 1, 2, 3, 4, 5, 6].map((a) => ({ a, aAt: a === 0 ? z : a < 6 ? r[a - 1] + 6 : at(scene, 2, 0.1), ...(a === 6 ? { strike: at(scene, 2, 0.35) } : {}) }));
  const val: KidVal = seq(f, [[r[0], 1], [r[1], 2], [r[2], 3], [r[3], 4], [r[4], 5], [L3, null]] as [number, KidVal][]);
  return (
    <>
      <KidRow cx={960} y={KID_Y} scale={KID_S} vals={[val, val, null, null]} link={0} />
      <Table x={80} y={290} rows={rows} headAt={at(scene, 0, 0.55)} />
      {[2, 4, 6, 8, 10].map((u, k) => (
        <EqSplit key={u} x={RX + 40} y={300 + k * 80} size={58} end={L3} parts={[[W(`${k + 1} each uses`), r[k]], [T`${u}`, r[k] + 8]]} lastColor={VIO} />
      ))}
      <Chip x={RX + 40} y={330} start={at(scene, 2, 0.1)} color={RED} soft size={54}>6 each needs 12 &gt; 11</Chip>
      <Label x={RX + 40} y={440} center={false} size={54} color={GRN} start={at(scene, 2, 0.7)}>cases: 0 to 5</Label>
      {void L2}
    </>
  );
};

const LEFTS = [11, 9, 7, 5, 3, 1];
const WAYS = [12, 10, 8, 6, 4, 2];
const SolRest: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const cells = sp(scene, 0, 12, 0.5, 0.98);
  const lt = [at(scene, 0, 0.12), at(scene, 2, 0.28), at(scene, 2, 0.72), at(scene, 3, 0.2), at(scene, 3, 0.6), at(scene, 4, 0.25)];
  const wt = [at(scene, 1, 0.12), at(scene, 2, 0.45), at(scene, 2, 0.93), at(scene, 3, 0.42), at(scene, 3, 0.88), at(scene, 4, 0.9)];
  const rows: TRow[] = LEFTS.map((l, k) => ({ a: k, aAt: -1, left: [l, lt[k]], ways: [[WAYS[k], wt[k], 'g']] }));
  const hs = [at(scene, 0, 0.1), at(scene, 2, 0.12), at(scene, 2, 0.58), at(scene, 3, 0.05), at(scene, 3, 0.5), at(scene, 4, 0.05)];
  const he = [L2, at(scene, 2, 0.55), L4 - 1, at(scene, 3, 0.48), L5, INF];
  rows.forEach((r, k) => { r.hl = [hs[k], he[k]]; });
  const cur = seq(f, hs.map((h, k) => [h, k] as [number, number])) ?? 0;
  const c2 = sp(scene, 4, 2, 0.5, 0.72);
  return (
    <>
      <KidRow cx={960} y={KID_Y} scale={KID_S} vals={[cur, cur, null, null]} link={0} />
      <Table x={80} y={290} rows={rows} leftHeadAt={lt[0]} />
      <Label x={RX + 40} y={305} center={false} size={48} color={VIO} start={at(scene, 0, 0.4)} end={at(scene, 1, 0.3)}>Cy takes (Dee gets the rest)</Label>
      {Array.from({ length: 12 }, (_, n) => (
        <Win key={n} from={cells[n]} to={at(scene, 1, 0.3)}>
          <div style={{ position: 'absolute', left: RX + 40 + (n % 6) * 120, top: 375 + Math.floor(n / 6) * 100, width: 84, height: 84, borderRadius: '50%', background: VIO, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900 }}>{n}</div>
        </Win>
      ))}
      <Chip x={RX + 40} y={330} start={at(scene, 1, 0.45)} color={GRN} soft size={56}>ways = left + 1</Chip>
      {[['Cy 1, Dee 0', c2[0]], ['Cy 0, Dee 1', c2[1]]].map(([t, s], i) => (
        <Win key={i} from={s as number}>
          <div style={{ position: 'absolute', left: RX + 40 + i * 440, top: 460, width: 400, height: 110, boxSizing: 'border-box', background: '#fff', border: `5px solid ${AMB}`, borderRadius: 26, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, color: VIO }}>{t}</div>
        </Win>
      ))}
    </>
  );
};

const SolTotal: SceneComponent = ({ scene }) => {
  const ws = sp(scene, 0, 6, 0.3, 0.85);
  const rows: TRow[] = LEFTS.map((l, k) => ({ a: k, aAt: -1, left: [l, -1], ways: [[WAYS[k], -1, 'g']], hot: ws[k] }));
  const s42 = at(scene, 1, 0.12);
  const end = at(scene, 1, 0.85);
  return (
    <>
      <Table x={80} y={290} rows={rows} leftHeadAt={0} />
      <EqSplit x={RX + 20} y={330} size={66} end={s42} parts={[[T`12`, ws[0]], [T`+ 10`, ws[1]], [T`+ 8`, ws[2]], [T`+ 6`, ws[3]], [T`+ 4`, ws[4]], [T`+ 2 = ?`, ws[5]]]} />
      <EqSplit x={RX + 20} y={330} size={66} parts={[[T`12 + 10 + 8 + 6 + 4 + 2`, s42 - 2]]} />
      <EqSplit x={RX + 20} y={450} size={120} parts={[[T`= 42`, s42]]} lastColor={OK} />
      <ChoiceRow x={RX - 100} y={750} size={48} greenAt={s42} />
      <Confetti x={1700} y={560} start={end} seed={42} />
      <Badge x={1700} y={560} value="42" start={end} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2 ----------
const ODD_X = (i: number) => 330 + i * 100;
const SolOdd: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L3 = at(scene, 2), L4 = at(scene, 3);
  const mv = ease(f, at(scene, 2, 0.5), 22);
  const bund = sp(scene, 3, 5, 0.5, 0.9);
  return (
    <>
      <Chip x={100} y={130} start={at(scene, 0, 0.1)} color={GRN} soft size={54}>Ann + Ben: even</Chip>
      <Chip x={100} y={225} start={at(scene, 0, 0.7)} color={AMB} soft size={54}>11: odd</Chip>
      <Chip x={100} y={320} start={at(scene, 1, 0.1)} color={VIO} soft size={54}>Cy + Dee: odd</Chip>
      <Chip x={100} y={415} start={at(scene, 1, 0.55)} color={VIO} soft size={50}>one odd, one even</Chip>
      <Win from={at(scene, 0, 0.55)}>
        {Array.from({ length: 11 }, (_, i) => (
          i === 0 && f >= at(scene, 2, 0.5)
            ? <Dot key={i} i={i} x={ODD_X(0) + (1330 - ODD_X(0)) * mv} y={640 - 210 * mv} />
            : <Dot key={i} i={i} x={ODD_X(i)} y={640} />
        ))}
      </Win>
      <Label x={1330} y={450} size={50} color={VIO} start={at(scene, 2, 0.5)}>Cy&apos;s extra</Label>
      <Chip x={1100} y={140} start={at(scene, 2, 0.8)} color={GRN} soft size={56}>10 left</Chip>
      {bund.map((b, k) => (
        <Win key={k} from={b}>
          <div style={{ position: 'absolute', left: ODD_X(1 + 2 * k) - 42, top: 640 - 42, width: 100 + 84, height: 84, boxSizing: 'border-box', borderRadius: 42, border: `6px solid ${GRN}` }} />
        </Win>
      ))}
      <Label x={ODD_X(5)} y={720} size={54} color={GRN} start={at(scene, 3, 0.9)}>5 bundles of 2</Label>
      {void L3}{void L4}
    </>
  );
};

const BINS = [100, 700, 1300];
const SolCount: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L5 = at(scene, 4);
  const w = [at(scene, 1, 0.55), at(scene, 2, 0.45), at(scene, 2, 0.62), at(scene, 2, 0.74), at(scene, 2, 0.84), at(scene, 2, 0.95)];
  const rows: TRow[] = [6, 5, 4, 3, 2, 1].map((v, k) => ({ a: k, aAt: -1, ways: [[v, w[k], 'g']], hl: [w[k] - 20, w[k] + 30] as [number, number] }));
  const mv = ease(f, at(scene, 4, 0.2), 24);
  const sum = sp(scene, 3, 6, 0.1, 0.65);
  return (
    <>
      {BINS.map((bx, i) => (
        <Win key={i} from={at(scene, 0, 0.1 + 0.15 * i)}>
          <div style={{ position: 'absolute', left: bx, top: 125, width: 520, height: 185, boxSizing: 'border-box', borderRadius: 28, background: '#fff', border: `5px solid ${[GRN, VIO, AMB][i]}` }} />
          <Label x={bx + 260} y={133} start={0} size={50} weight={900} color={[GRN, VIO, AMB][i]}>{['Ann + Ben', 'Cy', 'Dee'][i]}</Label>
        </Win>
      ))}
      <Win from={at(scene, 0, 0.45)}>
        <Dot i={0} x={BINS[0] + 120} y={250} d={50} />
        <Dot i={1} x={BINS[0] + 180} y={250} d={50} />
        <Label x={BINS[0] + 360} y={211} start={0} size={50} weight={900} color={GRN}>1 + 1</Label>
      </Win>
      <Win from={at(scene, 0, 0.1)} to={INF}>
        <Dot i={3} x={BINS[1] + 260 + (BINS[2] - BINS[1]) * mv} y={227} d={50} />
      </Win>
      <Label x={BINS[1] + 260 + (BINS[2] - BINS[1]) * mv} y={257} size={40} color={C.muted} start={0}>extra</Label>
      <Table x={100} y={335} rows={rows} three={false} aHead="Ann+Ben bundles" ca={440} />
      <EqSplit x={800} y={410} size={64} end={at(scene, 3)} parts={[[W('5 bundles left'), at(scene, 1, 0.4)], [W('→ 6 ways'), w[0]]]} lastColor={OK} />
      <EqSplit x={800} y={500} size={64} end={at(scene, 3)} parts={[[W('4 bundles left'), at(scene, 2, 0.25)], [W('→ 5 ways'), w[1]]]} lastColor={OK} />
      <Chip x={800} y={610} start={w[0] + 12} end={at(scene, 3)} color={GRN} soft size={50}>ways = left + 1</Chip>
      <EqSplit x={800} y={410} size={64} end={L5} parts={[[T`6 + 5 + 4 + 3 + 2 + 1 =`, sum[0]], [T`21`, sum[5]]]} lastColor={OK} />
      <EqSplit x={800} y={410} size={64} parts={[[T`6 + 5 + 4 + 3 + 2 + 1 =`, L5], [T`21`, L5 + 2]]} lastColor={OK} />
      <EqSplit x={800} y={510} size={84} end={at(scene, 5)} parts={[[T`2 \times 21 = ?`, at(scene, 4, 0.55)]]} />
      <EqSplit x={800} y={510} size={84} parts={[[T`2 \times 21 = 42`, at(scene, 5, 0.1)], [W('✓'), at(scene, 5, 0.1) + 10]]} lastColor={OK} />
      <Chip x={800} y={640} start={at(scene, 6, 0.1)} color={VIO} size={60}>When to use it</Chip>
      <Chip x={800} y={735} start={at(scene, 6, 0.55)} color={GRN} soft size={50}>Big total, long list of cases</Chip>
    </>
  );
};

const TrapCard: React.FC<{ x: number; y: number; value: string; from: number; to: number; children?: React.ReactNode }> = ({ x, y, value, from, to, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1) return null;
  const o = ease(f, from, 10) * (1 - 0.62 * ease(f, to, 10));
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o }}>
      <div style={{ position: 'absolute', left: x, top: y, width: 870, height: 345, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }} />
      <div style={{ position: 'absolute', left: x + 34, top: y + 8, fontSize: 80, fontWeight: 900, color: RED }}>{value}</div>
      {children}
    </div>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const P: [number, number][] = [[60, 125], [990, 125], [60, 485], [990, 485]];
  const row = (c: number, k: number): [number, number] => [P[c][0] + 34, P[c][1] + 92 + k * 72];
  const sums = sp(scene, 3, 6, 0.1, 0.55);
  return (
    <>
      <TrapCard x={P[0][0]} y={P[0][1]} value="6" from={L(0)} to={L(1)}>
        <EqSplit x={row(0, 0)[0]} y={row(0, 0)[1]} size={62} parts={[[W('only the 6 rows'), at(scene, 0, 0.2)]]} />
        <EqSplit x={row(0, 1)[0]} y={row(0, 1)[1]} size={62} parts={[[W('Cy, Dee still share the rest'), at(scene, 0, 0.6)]]} />
      </TrapCard>
      <TrapCard x={P[1][0]} y={P[1][1]} value="30" from={L(1)} to={L(2)}>
        <EqSplit x={row(1, 1)[0]} y={row(1, 1)[1]} size={56} parts={[[T`42 - 12 = 30`, at(scene, 1, 0.5)]]} />
        <EqSplit x={row(1, 0)[0]} y={row(1, 0)[1]} size={62} parts={[[W('row 0 left out'), at(scene, 1, 0.3)]]} />
        <Chip x={row(1, 2)[0]} y={row(1, 2)[1] + 10} start={at(scene, 1, 0.8)} color={RED} soft size={50}>12 ways missing</Chip>
      </TrapCard>
      <TrapCard x={P[2][0]} y={P[2][1]} value="36" from={L(2)} to={L(4)}>
        <EqSplit x={row(2, 0)[0]} y={row(2, 0)[1]} size={62} parts={[[W('added the candies left:'), at(scene, 2, 0.5)]]} />
        <EqSplit x={row(2, 1)[0]} y={row(2, 1)[1]} size={50} parts={[[T`11 + 9 + 7 + 5 + 3 + 1`, sums[0]]]} />
        <Strike x={row(2, 1)[0] - 6} y={row(2, 1)[1] + 36} w={600} start={at(scene, 3, 0.7)} />
        <Chip x={row(2, 2)[0]} y={row(2, 2)[1] + 8} start={at(scene, 3, 0.8)} color={RED} soft size={50}>each row: 1 way short</Chip>
      </TrapCard>
      <TrapCard x={P[3][0]} y={P[3][1]} value="364" from={L(4)} to={INF}>
        <EqSplit x={row(3, 0)[0]} y={row(3, 0)[1]} size={62} parts={[[W('no matching rule'), at(scene, 4, 0.3)]]} />
        <Chip x={row(3, 1)[0]} y={row(3, 1)[1] + 8} start={at(scene, 4, 0.5)} color={RED} soft size={50}>Ann ≠ Ben allowed</Chip>
        <EqSplit x={row(3, 2)[0]} y={row(3, 2)[1] + 26} size={62} parts={[[W('every way to share'), at(scene, 4, 0.7)]]} />
      </TrapCard>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Label x={960} y={105} size={62} weight={900} start={at(scene, 1)}>How many ways?</Label>
    <Label x={960} y={185} size={60} weight={800} color={GRN} start={at(scene, 1, 0.2)}>Ann and Ben: the same number</Label>
    <Pile cx={960} cy={425} n={12} />
    <Chip x={1300} y={300} start={at(scene, 0, 0.5)} color={AMB} soft size={56}>12 candies</Chip>
    <Chip x={1340} y={430} start={at(scene, 0, 0.3)} color={VIO} soft size={56}>4 kids</Chip>
    <KidRow cx={960} y={500} link={at(scene, 1, 0.1)} />
  </>
);

const Pause2: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={150} variant />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = sp(scene, 0, 7, 0.45, 0.98);
  const vals = [13, 11, 9, 7, 5, 3, 1];
  const wt = [at(scene, 1, 0.38), at(scene, 1, 0.92), at(scene, 2, 0.5), at(scene, 2, 0.65), at(scene, 2, 0.78), at(scene, 2, 0.92), at(scene, 3, 0.55)];
  const lt = [at(scene, 1, 0.14), at(scene, 1, 0.66), ...wt.slice(2, 6).map((t) => t - 10), at(scene, 3, 0.25)];
  const rows: TRow[] = vals.map((v, k) => ({ a: k, aAt: a[k], left: [12 - 2 * k, lt[k]], ways: [[v, wt[k], 'g']], hot: wt[k] }));
  const layers = sp(scene, 4, 7, 0.25, 0.62);
  const s49 = at(scene, 5, 0.12);
  const end = at(scene, 5, 0.85);
  const G = 60, GX = 1440, GY = 300;
  return (
    <>
      <Table x={80} y={290} rows={rows} headAt={at(scene, 0, 0.3)} leftHeadAt={at(scene, 1)} />
      {Array.from({ length: 49 }, (_, n) => {
        const r = Math.floor(n / 7), c = n % 7, k = Math.max(r, c);
        if (f < layers[k]) return null;
        return <div key={n} style={{ position: 'absolute', left: GX + c * G, top: GY + r * G, width: G - 4, height: G - 4, borderRadius: 10, background: k % 2 ? VIO : GRN, opacity: ease(f, layers[k], 8) }} />;
      })}
      <EqSplit x={950} y={340} size={80} end={s49} parts={[[T`7 \times 7 = ?`, at(scene, 4, 0.78)]]} />
      <EqSplit x={950} y={340} size={80} parts={[[T`7 \times 7 =`, s49 - 2], [T`49`, s49]]} lastColor={OK} />
      <Confetti x={1160} y={640} start={end} seed={49} />
      <Badge x={1160} y={640} value="49" start={end} />
      <Chime start={end} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  return (
    <>
      <KidRow cx={960} y={KID_Y + 40} scale={0.5} link={at(scene, 0, 0.1)} end={L2} />
      <Label x={960} y={380} start={at(scene, 0, 0.15)} end={L2} size={76} weight={900} color={GRN}>Fix the matching amount first</Label>
      <Chip x={960} y={520} center start={at(scene, 0, 0.55)} end={L2} color={VIO} soft size={54}>then count how Cy and Dee share the rest</Chip>
      <Label x={960} y={260} start={at(scene, 1, 0.5)} end={L3 + 400} size={84} weight={900} color={AMB}>Don&apos;t forget zero</Label>
      <Chip x={960} y={420} center start={at(scene, 1, 0.55)} end={L3 + 400} color={GRN} soft size={56}><EqBadge size={54} color={GRN} /> 0 each is a case</Chip>
      <SignOff start={at(scene, 2, 0.1)} text="See you at the next puzzle!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-cases': SolCases,
  'sol1-rest': SolRest,
  'sol1-total': SolTotal,
  'sol2-odd': SolOdd,
  'sol2-count': SolCount,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): Ann and Ben tied with "=", Cy and Dee beside them, a pile of candies above. No answer, no choices, no split.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Same for', <span key="u" style={{ color: RED }}>Both?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 620 }}>
      <Pile cx={330} cy={200} n={11} scale={1.05} start={-20} />
      <KidRow cx={330} y={290} scale={0.5} start={-20} link={-20} />
    </div>
  </ThumbFrame>
);

export type { Scene };
