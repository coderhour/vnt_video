import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-ann-over-ben-over-cy';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;

/** Scene-relative frame where `phrase` is spoken in line i (position in the text, mapped onto the line's frames). */
const wf = (s: Scene, i: number, phrase: string, nth = 0, off = 0) => {
  const l = s.lines[i];
  const txt = l.text.toLowerCase();
  let k = -1;
  for (let n = 0; n <= nth; n++) {
    k = txt.indexOf(phrase.toLowerCase(), k + 1);
    if (k < 0) throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
  }
  return l.from + Math.round(l.frames * (0.03 + 0.9 * (k / txt.length))) + off;
};
/** Frames of words said in order in line i, each searched after the previous one (and after `after`). */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const l = s.lines[i];
  const txt = l.text.toLowerCase();
  let cur = after ? txt.indexOf(after.toLowerCase()) + after.length : 0;
  if (cur < 0) throw new Error(`after "${after}" not in line ${i} of ${s.id}`);
  return words.toLowerCase().split(/\s+/).map((w) => {
    const k = txt.indexOf(w, cur);
    if (k < 0) throw new Error(`word "${w}" not in line ${i} of ${s.id}`);
    cur = k + w.length;
    return l.from + Math.round(l.frames * (0.03 + 0.9 * (k / txt.length)));
  });
};
/** Frame just before the end of line i (answer chimes go here, so they never cover the spoken number). */
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 8;
const seq = <V,>(f: number, pairs: [number, V][]): V | null => {
  let v: V | null = null;
  for (const [t, x] of pairs) if (f >= t) v = x;
  return v;
};

const W = (t: string) => <span>{t}</span>;

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', opacity: 1 - ease(f, end - 7, 7) }}>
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

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number; rot?: number }> = ({ x, y, w, start, end = INF, rot = -2 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: `rotate(${rot}deg)`, transformOrigin: '0 50%' }} />;
};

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

const EqBadge: React.FC<{ size?: number }> = ({ size = 56 }) => (
  <span style={{ display: 'inline-flex', width: size, height: size, borderRadius: '50%', background: AMB, color: '#fff', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.85, fontWeight: 900, lineHeight: 1 }}>=</span>
);

// ---------- the three kids on a podium (Cy lowest on the left, Ann highest on the right) ----------
const KIDS = ['Cy', 'Ben', 'Ann'];
const KCOL = [VIO, AMB, GRN];
const HAIR = ['#2b2b2b', '#7b4a2a', '#f59f0a'];
const DROP = [110, 55, 0];
const CW = 300, CH = 270, CG = 30;
const POD_W = 3 * CW + 2 * CG;
const POD_H = CH + 110 + 60 + 60;
const CANDY = ['#f97316', '#ef4343', '#f59f0a', '#ec4899', '#facc15'];

const Face: React.FC<{ hair: string }> = ({ hair }) => (
  <svg width={86} height={86} viewBox="0 0 86 86">
    <circle cx={43} cy={46} r={32} fill="#ffd8a8" />
    <path d="M11 44 A32 32 0 0 1 75 44 Q60 28 43 30 Q26 28 11 44 Z" fill={hair} />
    <circle cx={32} cy={50} r={4} fill="#333" />
    <circle cx={54} cy={50} r={4} fill="#333" />
    <path d="M32 62 Q43 71 54 62" stroke="#333" strokeWidth={4} fill="none" strokeLinecap="round" />
  </svg>
);

type KidVal = string | number | null;
/** vals = [Cy, Ben, Ann] (null = empty plate); ring = dashed outline round one card. */
const Podium: React.FC<{ cx: number; y: number; scale?: number; start?: number; end?: number; vals?: KidVal[]; ring?: { i: number; at: number } | null }> = ({
  cx, y, scale = 1, start = 0, end = INF, vals = [null, null, null], ring = null,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const small = scale < 0.8;
  return (
    <div style={{ position: 'absolute', left: cx - (POD_W * scale) / 2, top: y, width: POD_W, height: POD_H, transformOrigin: '0 0', transform: `scale(${scale})`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      {KIDS.map((n, i) => {
        const v = vals[i];
        const top = 20 + DROP[i];
        return (
          <div key={n}>
            <div style={{ position: 'absolute', left: i * (CW + CG), top: top + CH, width: CW, height: 60 + 110 - DROP[i] + 40, background: `${KCOL[i]}22`, borderRadius: '0 0 18px 18px', border: `4px solid ${KCOL[i]}66`, borderTop: 'none', boxSizing: 'border-box' }} />
            <div style={{ position: 'absolute', left: i * (CW + CG), top, width: CW, height: CH, boxSizing: 'border-box', borderRadius: 34, background: '#fff', border: `7px solid ${KCOL[i]}`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              {!small && <div style={{ marginTop: 14 }}><Face hair={HAIR[i]} /></div>}
              <div style={{ fontSize: small ? 100 : 56, fontWeight: 900, lineHeight: 1.1, marginTop: small ? 10 : 0 }}>{n}</div>
              <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                {v === null ? (
                  <div style={{ width: 72, height: 72, borderRadius: '50%', border: '5px dashed #c5cad8' }} />
                ) : (
                  <div style={{ fontSize: 100, fontWeight: 900, color: i === 2 ? GRN : C.ink, lineHeight: 1 }}>{v}</div>
                )}
              </div>
              {ring && ring.i === i && f >= ring.at && <div style={{ position: 'absolute', inset: -14, borderRadius: 42, border: `7px dashed ${RED}` }} />}
            </div>
          </div>
        );
      })}
    </div>
  );
};

const PILE_ROWS: Record<number, number[]> = { 12: [5, 4, 3], 10: [4, 3, 2, 1] };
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

// ---------- question card and choices ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number; m4?: number; ten?: boolean }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF, m4 = INF, ten = false }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      {mk(m1, 'Ann, Ben and Cy')} share {mk(m2, ten ? '10 identical candies' : '12 identical candies')}. {mk(m3, 'Ann gets more than Ben, and Ben gets more than Cy.')} {mk(m4, 'Cy may get none.')} In how many ways can the candies be shared?
    </div>
  );
};
const CHOICES = ['7', '12', '14', '19', '72'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 1 && f >= greenAt;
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

// ---------- the case table: one row per Cy amount, the Ben-Ann splits as chips ----------
type Pair = { b: number; a: number; ok: boolean; at: number; ring?: number };
type TRow = { cy: number; at: number; pairs: Pair[]; ways?: [number, number]; hot?: number };
const RH = 82;
const oks = (xs: number[][], ats: number[], ring?: [number, number]): Pair[] => xs.map(([b, a], k) => ({ b, a, ok: true, at: ats[k], ring: ring && ring[0] === k ? ring[1] : undefined }));
const TX = 100, T_CY = 170, T_PAIRS = 1290, T_WAYS = 210;
const CasesTable: React.FC<{ y: number; rows: TRow[]; headAt?: number; end?: number }> = ({ y, rows, headAt = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f < headAt || f >= end) return null;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, headAt, 10) * (1 - ease(f, end - 7, 7)) }}>
      <div style={{ position: 'absolute', left: TX, top: y, width: T_CY, textAlign: 'center', fontSize: 48, fontWeight: 900, color: VIO }}>Cy</div>
      <div style={{ position: 'absolute', left: TX + T_CY, top: y, width: T_PAIRS, textAlign: 'center', fontSize: 48, fontWeight: 900, color: C.ink }}>Ben – Ann</div>
      <div style={{ position: 'absolute', left: TX + T_CY + T_PAIRS, top: y, width: T_WAYS, textAlign: 'center', fontSize: 48, fontWeight: 900, color: C.ink }}>ways</div>
      <div style={{ position: 'absolute', left: TX, top: y + 62, width: T_CY + T_PAIRS + T_WAYS, height: 5, borderRadius: 3, background: C.line }} />
      {rows.map((r, k) => {
        const ry = y + 74 + k * RH;
        const hot = r.hot !== undefined && f >= r.hot && f < r.hot + 36 ? Math.sin((Math.PI * (f - r.hot)) / 36) : 0;
        return (
          <div key={k} style={{ opacity: ease(f, r.at, 8) }}>
            <div style={{ position: 'absolute', left: TX, top: ry, width: T_CY + T_PAIRS + T_WAYS, height: RH - 8, borderRadius: 18, background: '#fff', border: `3px solid ${C.line}` }} />
            <div style={{ position: 'absolute', left: TX, top: ry, width: T_CY, height: RH - 8, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, r.at)})` }}>
              <div style={{ background: 'rgba(123,97,255,0.16)', color: VIO, borderRadius: 999, padding: '0 26px', fontSize: 50, fontWeight: 900, lineHeight: 1.1 }}>{r.cy}</div>
            </div>
            <div style={{ position: 'absolute', left: TX + T_CY + 10, top: ry, height: RH - 8, display: 'flex', alignItems: 'center', gap: 14 }}>
              {r.pairs.map((p, j) => f >= p.at && (
                <div key={j} style={{ position: 'relative', transform: `scale(${pop(f, p.at)})`, whiteSpace: 'nowrap', border: `4px solid ${p.ok ? OK : RED}`, background: p.ok ? '#fff' : 'rgba(239,67,67,0.10)', color: p.ok ? C.ink : RED, textDecoration: p.ok ? 'none' : 'line-through', borderRadius: 999, padding: '0 20px', fontSize: 46, fontWeight: 900, lineHeight: 1.25 }}>
                  {p.b}–{p.a}
                  {p.ring !== undefined && f >= p.ring && <div style={{ position: 'absolute', inset: -9, borderRadius: 999, border: `6px dashed ${VIO}` }} />}
                </div>
              ))}
            </div>
            {r.ways && f >= r.ways[1] && (
              <div style={{ position: 'absolute', left: TX + T_CY + T_PAIRS, top: ry, width: T_WAYS, height: RH - 8, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, r.ways[1])})` }}>
                <div style={{ background: OK, color: '#fff', borderRadius: 999, padding: '0 28px', fontSize: 50, fontWeight: 900, lineHeight: 1.1, minWidth: 90, textAlign: 'center' }}>{r.ways[0]}</div>
              </div>
            )}
            {hot > 0 && <div style={{ position: 'absolute', left: TX + T_CY + T_PAIRS + 20, top: ry - 2, width: T_WAYS - 40, height: RH - 4, borderRadius: 999, border: `6px solid ${AMB}`, opacity: hot }} />}
          </div>
        );
      })}
    </div>
  );
};

/** All four rows of the twelve-candy table, finished (times only matter for the first scene that builds them). */
const SPLITS: { cy: number; ok: [number, number][]; no: [number, number][]; ways: number }[] = [
  { cy: 0, ok: [[1, 11], [2, 10], [3, 9], [4, 8], [5, 7]], no: [[6, 6]], ways: 5 },
  { cy: 1, ok: [[2, 9], [3, 8], [4, 7], [5, 6]], no: [[6, 5]], ways: 4 },
  { cy: 2, ok: [[3, 7], [4, 6]], no: [[5, 5]], ways: 2 },
  { cy: 3, ok: [[4, 5]], no: [], ways: 1 },
];
const doneRows = (n: number): TRow[] =>
  SPLITS.slice(0, n).map((s) => ({
    cy: s.cy, at: -1, ways: [s.ways, -1],
    pairs: [...s.ok.map(([b, a]) => ({ b, a, ok: true, at: -1 })), ...s.no.map(([b, a]) => ({ b, a, ok: false, at: -1 }))],
  }));

// ---------- the triangle of dots: row = Cy's amount, column = Ben's amount (Ann gets the rest) ----------
const DX = 46, GX = 120, GY = 155;
const inA = (c: number, b: number) => 2 * b === 12 - c; // Ann = Ben
const inB = (c: number, b: number) => b === c; // Ben = Cy
const inC = (c: number, b: number) => b === 12 - 2 * c; // Ann = Cy
const Tri: React.FC<{ rowAt?: (c: number) => number; color?: (c: number, b: number, f: number) => string; centre?: number; end?: number }> = ({ rowAt = () => -1, color, centre = INF, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const out: React.ReactNode[] = [];
  for (let c = 0; c <= 12; c++) {
    for (let b = 0; b <= 12 - c; b++) {
      const s = rowAt(c);
      const col = color ? color(c, b, f) : VIO;
      const isC = c === 4 && b === 4 && f >= centre;
      out.push(
        <div key={`${c}-${b}`} style={{ position: 'absolute', left: GX + b * DX, top: GY + c * DX, width: 34, height: 34, borderRadius: '50%', background: col, opacity: ease(f, s, 6) * (1 - ease(f, end - 7, 7)), transform: `scale(${isC ? 1.5 : 1})`, border: isC ? `6px solid ${RED}` : 'none', boxSizing: 'border-box', transition: 'none' }} />,
      );
    }
  }
  return <>{out}</>;
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const nt = wf(scene, 0, 'no ties');
  return (
    <>
      <Pile cx={960} cy={300} n={12} />
      <Chip x={1300} y={230} start={wf(scene, 0, 'pile')} color={AMB} soft size={56}>12 candies</Chip>
      <Podium cx={960} y={370} scale={0.9} />
      <Win from={nt}>
        <div style={{ position: 'absolute', left: 1580, top: 400 }}><EqBadge size={110} /></div>
        <Strike x={1582} y={508} w={150} rot={-45} start={nt + 8} />
      </Win>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const pulses = [wf(scene, 3, 'seven'), wf(scene, 3, 'twelve'), wf(scene, 3, 'fourteen'), wf(scene, 3, 'nineteen'), wf(scene, 3, 'seventy')];
  return (
    <>
      <Podium cx={960} y={430 - 380 * k} scale={1 - 0.5 * k} />
      <Pile cx={1700} cy={230} n={12} scale={0.55} start={20} />
      <QCard y={300} w={1800} sz={50} m1={wf(scene, 1, 'ann, ben')} m2={wf(scene, 1, 'twelve identical')} m3={wf(scene, 2, 'ann gets')} m4={wf(scene, 2, 'cy may')} />
      <ChoiceRow x={120} y={640} size={56} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1800} sz={48} y={130} />
    <ChoiceRow x={60} y={430} size={48} />
    <Chip x={100} y={560} start={wf(scene, 0, 'all that matters')} color={GRN} soft size={52}>Only the AMOUNTS matter</Chip>
    <Chip x={100} y={670} start={wf(scene, 1, "ann's")} color={GRN} soft size={52}>Ann: the biggest</Chip>
    <Chip x={720} y={670} start={wf(scene, 1, "cy's")} color={VIO} soft size={52}>Cy: the smallest</Chip>
    <Chip x={1340} y={670} start={wf(scene, 1, 'three different')} color={AMB} soft size={52}>all different</Chip>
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
const PODX = 560, PODY = 120, PODS = 0.5;
const SolStart: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const four = wf(scene, 1, 'four or more');
  const vals: KidVal[] = f >= wf(scene, 1, 'five') ? ['4+', '5+', '6+'] : f >= four ? ['4+', null, null] : [null, null, null];
  const s = sq(scene, 2, 'four plus five plus six', '');
  const rowAt = [wf(scene, 2, 'cy gets zero'), wf(scene, 2, 'one'), wf(scene, 2, 'two'), wf(scene, 2, 'three')];
  return (
    <>
      <Podium cx={PODX} y={PODY} scale={PODS} vals={vals} ring={{ i: 0, at: at(scene, 0, 0.1) }} />
      <EqSplit x={900} y={180} size={70} parts={[[T`4`, s[0]], [T`+ 5`, s[1]], [T`+ 6`, s[2]], [T`= 15`, wf(scene, 2, 'fifteen')]]} lastColor={RED} />
      <Chip x={1500} y={190} start={wf(scene, 2, 'too many')} color={RED} soft size={50}>too many</Chip>
      <CasesTable y={385} headAt={at(scene, 0, 0.2)} rows={[0, 1, 2, 3].map((c) => ({ cy: c, at: rowAt[c], pairs: [] }))} />
      {void L2}
    </>
  );
};

const SolCases: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const ts = (i: number, words: string, after: string) => sq(scene, i, words, after);
  const b0 = ts(0, 'one two three four five', 'ben can have');
  const b1 = ts(1, 'two three four five', 'ben can have');
  const b2 = ts(3, 'three four', 'ben can have');
  const rows: TRow[] = [
    { cy: 0, at: -1, ways: [5, wf(scene, 0, 'five ways')], pairs: [[1, 11], [2, 10], [3, 9], [4, 8], [5, 7]].map(([b, a], k) => ({ b, a, ok: true, at: b0[k] })).concat([{ b: 6, a: 6, ok: false, at: wf(scene, 0, 'they tie') }]) },
    { cy: 1, at: -1, ways: [4, wf(scene, 1, 'four ways')], pairs: oks([[2, 9], [3, 8], [4, 7], [5, 6]], b1, [3, at(scene, 2, 0.1)]).concat([{ b: 6, a: 5, ok: false, at: wf(scene, 2, 'with six') }]) },
    { cy: 2, at: -1, ways: [2, wf(scene, 3, 'two ways')], pairs: [[3, 7], [4, 6]].map(([b, a], k) => ({ b, a, ok: true, at: b2[k] })).concat([{ b: 5, a: 5, ok: false, at: wf(scene, 3, 'they tie') }]) },
    { cy: 3, at: -1, ways: [1, wf(scene, 4, 'one way')], pairs: [{ b: 4, a: 5, ok: true, at: wf(scene, 4, 'ben has') }] },
  ];
  const cy = seq<number>(f, [[0, 0], [at(scene, 1), 1], [at(scene, 3), 2], [at(scene, 4), 3]]) ?? 0;
  const bn = seq<number>(f, [[at(scene, 2), 5], [wf(scene, 2, 'with six'), 6], [at(scene, 3), -1], [at(scene, 4), 4]]);
  const an = seq<number>(f, [[at(scene, 2), 6], [wf(scene, 2, 'with six'), 5], [at(scene, 3), -1], [at(scene, 4), 5]]);
  const sh = bn !== null && bn > 0;
  return (
    <>
      <Podium cx={PODX + 400} y={PODY} scale={PODS} vals={[cy, sh ? bn : null, sh ? an : null]} />
      <CasesTable y={385} rows={rows} />
    </>
  );
};

const SolAnswer: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const e = sq(scene, 0, 'five plus four plus two plus one', 'cases');
  const w = wf(scene, 1, 'twelve');
  const end = lineEnd(scene, 1);
  return (
    <>
      <EqSplit x={160} y={150} size={96} parts={[[T`5`, e[0]], [T`+ 4`, e[1]], [T`+ 2`, e[2]], [T`+ 1`, e[3]], [T`=`, e[3] + 12]]} />
      <Label x={850} y={150} center={false} size={120} weight={900} color={VIO} start={e[3] + 12} end={w}>?</Label>
      <EqSplit x={850} y={166} size={96} parts={[[W('12 ways'), w]]} lastColor={OK} />
      <ChoiceRow x={160} y={400} size={56} greenAt={w} />
      <Confetti x={1640} y={640} start={end} seed={12} />
      <Badge x={1640} y={640} value="12" start={end} />
      <Chime start={end} />
      <Chip x={160} y={560} start={wf(scene, 2, 'number of candies')} color={AMB} soft size={54}>12 candies</Chip>
      <Chip x={620} y={560} start={wf(scene, 2, 'number of candies', 0, 4)} color={OK} soft size={54}>12 ways</Chip>
      <Chip x={160} y={680} start={wf(scene, 2, 'coincidence')} color={RED} size={56} rot={-3}>just a coincidence</Chip>
      {void L2}{void L3}
    </>
  );
};

// ---------- solution 2 ----------
const Sol2All: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const rows = sq(scene, 2, 'twelve eleven', 'thirteen plus');
  const t0 = L3 + 6, t1 = wf(scene, 2, 'one', 1);
  const rowAt = (c: number) => (c === 0 ? wf(scene, 1, 'thirteen ways') - 40 : t0 + Math.round(((t1 - t0) * (c - 1)) / 11));
  const frame = at(scene, 0, 0.3);
  void rows;
  return (
    <>
      <Win from={frame}>
        <div style={{ position: 'absolute', left: GX - 30, top: GY - 30, width: 13 * DX + 40, height: 13 * DX + 40, borderRadius: 26, border: `5px dashed ${C.muted}` }} />
      </Win>
      <Chip x={900} y={140} start={wf(scene, 0, 'no rule at all')} color={C.muted} soft size={52}>no rule</Chip>
      <Label x={900} y={250} center={false} size={50} color={GRN} start={wf(scene, 1, 'if cy gets none')} end={INF}>row = Cy’s amount</Label>
      <Label x={900} y={330} center={false} size={50} color={VIO} start={wf(scene, 1, 'ben can have')}>Cy 0: Ben 0 to 12</Label>
      <Chip x={900} y={420} start={wf(scene, 1, 'thirteen ways')} color={GRN} size={56}>13 ways</Chip>
      <Tri rowAt={rowAt} color={(c) => (c === 0 ? GRN : VIO)} />
      <EqSplit x={900} y={540} size={64} parts={[[T`13 + 12 + 11 + \ldots + 1`, t0], [T`= 91`, t1]]} lastColor={OK} />
    </>
  );
};

const tieColor = (f: number, a: number, b: number, c: number) => (cc: number, bb: number) => {
  if (inA(cc, bb) && f >= a) return AMB;
  if (inB(cc, bb) && f >= b) return GRN;
  if (inC(cc, bb) && f >= c) return '#ec4899';
  return '#c9c2f5';
};
const Sol2Ties: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = at(scene, 0, 0.25), b = wf(scene, 1, 'ben and cy'), c = wf(scene, 1, 'so can ann', 0, 0) || b + 40;
  const cen = wf(scene, 2, 'four, four, four');
  const col = tieColor(f, a, b, c);
  return (
    <>
      <Tri rowAt={() => -1} color={(cc, bb) => col(cc, bb)} centre={cen} />
      <Chip x={900} y={130} start={a} color={AMB} soft size={50}>Ann = Ben: 7 ways</Chip>
      <Chip x={900} y={230} start={b} color={GRN} soft size={50}>Ben = Cy: 7 ways</Chip>
      <Chip x={900} y={330} start={c} color="#ec4899" soft size={50}>Ann = Cy: 7 ways</Chip>
      <EqSplit x={900} y={440} size={70} parts={[[T`3 \times 7 = 21`, wf(scene, 1, 'three times')]]} />
      <Label x={900} y={540} center={false} size={50} color={RED} start={cen}>4 4 4 counted ×3</Label>
      <EqSplit x={900} y={620} size={70} parts={[[T`21 - 2 =`, wf(scene, 2, 'twenty-one minus')], [T`19`, wf(scene, 2, 'nineteen')]]} lastColor={OK} />
    </>
  );
};

const PERMS: [number, number, number][] = [[7, 4, 1], [7, 1, 4], [4, 7, 1], [4, 1, 7], [1, 7, 4], [1, 4, 7]];
const Sol2Orders: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  const keep = wf(scene, 1, 'only one');
  const px = 760;
  return (
    <>
      <Tri rowAt={() => -1} end={L2} color={(c, b) => (inA(c, b) || inB(c, b) || inC(c, b) ? '#c9c2f5' : VIO)} />
      <EqSplit x={900} y={130} size={84} end={L2} parts={[[T`91 - 19`, at(scene, 0, 0.05)], [T`= 72`, wf(scene, 0, 'seventy-two')]]} lastColor={OK} />
      <Win from={L2} to={L4}>
        {['Ann', 'Ben', 'Cy'].map((n, i) => (
          <div key={n} style={{ position: 'absolute', left: px + i * 150, top: 120, width: 140, textAlign: 'center', fontSize: 48, fontWeight: 900, color: [GRN, AMB, VIO][i] }}>{n}</div>
        ))}
        {PERMS.map((p, k) => {
          const mine = k === 0;
          const dim = f >= keep && !mine;
          return (
            <div key={k} style={{ position: 'absolute', left: px - 10, top: 190 + k * 76, display: 'flex', opacity: dim ? 0.3 : 1, background: mine && f >= keep ? 'rgba(33,196,93,0.16)' : 'transparent', borderRadius: 16, border: mine && f >= keep ? `4px solid ${OK}` : '4px solid transparent', padding: '0 0' }}>
              {p.map((v, i) => (
                <div key={i} style={{ width: 150, textAlign: 'center', fontSize: 56, fontWeight: 900, color: mine && f >= keep ? OK : C.ink }}>{v}</div>
              ))}
            </div>
          );
        })}
        <Chip x={px + 500} y={300} start={wf(scene, 1, 'six orders')} color={VIO} soft size={52}>6 orders</Chip>
      </Win>
      <EqSplit x={px + 500} y={420} size={74} end={INF} parts={[[T`72 \div 6 =`, L3 + 6], [T`12`, wf(scene, 2, 'twelve')]]} lastColor={OK} />
      <Chip x={960} y={540} center start={wf(scene, 3, 'when would')} color={VIO} size={56}>When to use it</Chip>
      <Chip x={960} y={640} center start={wf(scene, 3, 'too many')} color={GRN} soft size={50}>too many cases to list</Chip>
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ x: number; y: number; value: string; from: number; to: number; children?: React.ReactNode }> = ({ x, y, value, from, to, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1) return null;
  const o = ease(f, from, 10) * (1 - 0.62 * ease(f, to, 10));
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o }}>
      <div style={{ position: 'absolute', left: x, top: y, width: 870, height: 340, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }} />
      <div style={{ position: 'absolute', left: x + 34, top: y + 8, fontSize: 80, fontWeight: 900, color: RED }}>{value}</div>
      {children}
    </div>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const P: [number, number][] = [[60, 125], [990, 125], [60, 485], [990, 485]];
  const row = (c: number, k: number): [number, number] => [P[c][0] + 34, P[c][1] + 92 + k * 74];
  return (
    <>
      <TrapCard x={P[0][0]} y={P[0][1]} value="E  72" from={L(0)} to={L(1)}>
        <EqSplit x={row(0, 0)[0]} y={row(0, 0)[1]} size={62} parts={[[W('any order of 3 amounts'), wf(scene, 0, 'any order')]]} />
        <EqSplit x={row(0, 1)[0]} y={row(0, 1)[1]} size={62} parts={[[T`72 = 6 \times 12`, wf(scene, 0, 'any order', 0, 12)]]} />
      </TrapCard>
      <TrapCard x={P[1][0]} y={P[1][1]} value="A  7" from={L(1)} to={L(2)}>
        <EqSplit x={row(1, 0)[0]} y={row(1, 0)[1]} size={62} parts={[[W('Cy must get 1 or more'), wf(scene, 1, 'cy had to get')]]} />
        <EqSplit x={row(1, 1)[0]} y={row(1, 1)[1]} size={62} parts={[[T`4 + 2 + 1 = 7`, wf(scene, 1, 'cy had to get', 0, 14)]]} />
        <EqSplit x={row(1, 2)[0]} y={row(1, 2)[1]} size={58} parts={[[W('missing: Cy 0, 5 ways'), wf(scene, 1, 'five more')]]} />
      </TrapCard>
      <TrapCard x={P[2][0]} y={P[2][1]} value="D  19" from={L(2)} to={L(3)}>
        <EqSplit x={row(2, 0)[0]} y={row(2, 0)[1]} size={62} parts={[[W('every tie allowed'), wf(scene, 2, 'every kind')]]} />
        <EqSplit x={row(2, 1)[0]} y={row(2, 1)[1]} size={62} parts={[[W('8   2   2'), wf(scene, 2, 'eight')], [<EqBadge key="e" size={46} />, wf(scene, 2, 'two, two')]]} />
      </TrapCard>
      <TrapCard x={P[3][0]} y={P[3][1]} value="C  14" from={L(3)} to={INF}>
        <EqSplit x={row(3, 0)[0]} y={row(3, 0)[1]} size={62} parts={[[W('Ann may tie Ben'), wf(scene, 3, 'just ann')], [T`12 + 2 = 14`, wf(scene, 3, 'ann and ben', 0, 6)]]} />
        <EqSplit x={row(3, 1)[0]} y={row(3, 1)[1]} size={62} parts={[[W('6   6   0'), wf(scene, 4, 'six and six')], [<EqBadge key="e" size={46} />, wf(scene, 4, 'six and six', 0, 8)]]} />
        <EqSplit x={row(3, 2)[0]} y={row(3, 2)[1]} size={62} parts={[[W('5   5   2'), wf(scene, 4, 'five and five')], [<EqBadge key="e" size={46} />, wf(scene, 4, 'five and five', 0, 8)]]} />
      </TrapCard>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Label x={960} y={100} size={62} weight={900} start={at(scene, 1)}>How many ways?</Label>
    <Pile cx={960} cy={330} n={10} />
    <Chip x={1300} y={240} start={wf(scene, 0, 'ten')} color={AMB} soft size={56}>10 candies</Chip>
    <Podium cx={960} y={400} scale={0.75} />
  </>
);

const Pause2: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={150} ten />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L5 = at(scene, 4);
  const b1 = sq(scene, 1, 'one two three four', 'ben can have');
  const b2 = sq(scene, 2, 'two three four', 'ben can have');
  const rows: TRow[] = [
    { cy: 0, at: wf(scene, 0, 'zero'), ways: [4, wf(scene, 1, 'four ways')], pairs: [[1, 9], [2, 8], [3, 7], [4, 6]].map(([b, a], k) => ({ b, a, ok: true, at: b1[k] })).concat([{ b: 5, a: 5, ok: false, at: wf(scene, 1, 'they tie') }]) },
    { cy: 1, at: wf(scene, 0, 'one'), ways: [3, wf(scene, 2, 'three ways')], pairs: [[2, 7], [3, 6], [4, 5]].map(([b, a], k) => ({ b, a, ok: true, at: b2[k] })).concat([{ b: 5, a: 4, ok: false, at: wf(scene, 2, 'passes ann') }]) },
    { cy: 2, at: wf(scene, 0, 'two'), ways: [1, wf(scene, 3, 'one way')], pairs: [{ b: 3, a: 5, ok: true, at: wf(scene, 3, 'ben has') }, { b: 4, a: 4, ok: false, at: wf(scene, 3, 'they tie') }] },
  ];
  const s = sq(scene, 0, 'three plus four plus five', 'could cy get three');
  const sum = sq(scene, 4, 'four plus three plus one', '');
  const end = lineEnd(scene, 5);
  const cy = seq<number>(f, [[0, 0], [L2, 0], [at(scene, 2), 1], [at(scene, 3), 2]]);
  void sum;
  return (
    <>
      <Podium cx={PODX} y={PODY} scale={PODS} vals={[f >= L2 ? cy : f >= wf(scene, 0, 'could cy get three') ? 3 : null, null, null]} />
      <EqSplit x={900} y={130} size={74} end={L2} parts={[[T`3`, s[0]], [T`+ 4`, s[1]], [T`+ 5`, s[2]], [T`= 12`, wf(scene, 0, 'twelve')]]} lastColor={RED} />
      <Chip x={900} y={240} start={wf(scene, 0, 'too many')} end={L2} color={RED} soft size={50}>too many for 10</Chip>
      <CasesTable y={385} rows={rows} />
      <EqSplit x={900} y={150} size={80} parts={[[T`4 + 3 + 1 =`, L5 + 6], [T`8`, wf(scene, 5, 'eight')]]} lastColor={OK} />
      <Confetti x={1640} y={830} start={end} seed={8} />
      <Badge x={1640} y={830} value="8" start={end} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  return (
    <>
      <Label x={960} y={110} start={at(scene, 0, 0.1)} end={L2} size={78} weight={900} color={VIO}>Start with the smallest</Label>
      <Podium cx={960} y={220} scale={0.8} end={L2} ring={null} vals={['?', null, null]} />
      <Chip x={960} y={640} center start={wf(scene, 0, 'case by case')} end={L2} color={GRN} soft size={54}>then go case by case</Chip>
      <CasesTable y={130} headAt={L2} end={L3} rows={doneRows(4)} />
      <Chip x={960} y={600} center start={wf(scene, 1, 'catch up')} end={L3} color={AMB} soft size={54}><EqBadge size={54} /> Ben catches up: stop</Chip>
      <Chip x={960} y={700} center start={wf(scene, 1, 'pass her')} end={L3} color={RED} soft size={54}>or passes Ann: stop</Chip>
      <SignOff start={at(scene, 2, 0.1)} text="Share nicely!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-start': SolStart,
  'sol1-cases': SolCases,
  'sol1-answer': SolAnswer,
  'sol2-all': Sol2All,
  'sol2-ties': Sol2Ties,
  'sol2-orders': Sol2Orders,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): a pile of candies over the empty podium. No answer, no split, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['No Ties', <span key="u" style={{ color: RED }}>Allowed</span>]}>
    <div style={{ position: 'relative', width: 660, height: 620 }}>
      <Pile cx={330} cy={190} n={12} scale={1.05} start={-20} />
      <Podium cx={330} y={290} scale={0.66} start={-20} />
    </div>
  </ThumbFrame>
);

export type { Scene };
