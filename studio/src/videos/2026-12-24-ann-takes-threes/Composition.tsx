import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-ann-takes-threes';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const W = (t: string) => <span>{t}</span>;

/** Frame just before the end of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 4;

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX, nodes are plain text. */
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

// ---------- kids and candies ----------
const NAMES = ['Ann', 'Ben', 'Cy'];
const KCOL = [GRN, AMB, VIO];
const HAIR = ['#f59f0a', '#7b4a2a', '#2b2b2b'];
const CW = 300, CH = 270, CG = 30;
const ROW_W = 3 * CW + 2 * CG;
const CANDY = ['#f97316', '#ef4343', '#f59f0a', '#ec4899', '#facc15'];

const Face: React.FC<{ i: number; grumpy?: boolean }> = ({ i, grumpy = false }) => (
  <svg width={86} height={86} viewBox="0 0 86 86">
    <circle cx={43} cy={46} r={32} fill="#ffd8a8" />
    <path d="M11 44 A32 32 0 0 1 75 44 Q60 28 43 30 Q26 28 11 44 Z" fill={HAIR[i]} />
    <circle cx={32} cy={52} r={4} fill="#333" />
    <circle cx={54} cy={52} r={4} fill="#333" />
    {grumpy && <path d="M24 42 L38 47 M62 42 L48 47" stroke="#333" strokeWidth={4} strokeLinecap="round" />}
    {grumpy ? <path d="M34 64 L52 64" stroke="#333" strokeWidth={4} fill="none" strokeLinecap="round" /> : <path d="M32 62 Q43 71 54 62" stroke="#333" strokeWidth={4} fill="none" strokeLinecap="round" />}
  </svg>
);

type KidVal = string | number | null;
/** The three kid cards (Ann green, Ben amber, Cy violet). `lift` raises a card; `ring` = dashed ring on card i. */
const KidRow: React.FC<{
  cx: number; y: number; scale?: number; start?: number; end?: number; vals?: KidVal[]; lift?: number[]; ring?: { i: number; at: number } | null;
}> = ({ cx, y, scale = 1, start = 0, end = INF, vals = [null, null, null], lift = [0, 0, 0], ring = null }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: cx - (ROW_W * scale) / 2, top: y, width: ROW_W, height: CH + 80, transformOrigin: '0 0', transform: `scale(${scale})`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      {NAMES.map((n, i) => {
        const v = vals[i];
        return (
          <div key={n} style={{ position: 'absolute', left: i * (CW + CG), top: 60 - lift[i], width: CW, height: CH, boxSizing: 'border-box', borderRadius: 34, background: i === 0 ? 'rgba(12,194,129,0.10)' : '#fff', border: `7px solid ${KCOL[i]}`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            {scale >= 0.8 && <div style={{ marginTop: 14 }}><Face i={i} /></div>}
            <div style={{ fontSize: scale < 0.8 ? Math.round(50 / scale) : 56, fontWeight: 900, lineHeight: 1.1, marginTop: scale < 0.8 ? 14 : 0 }}>{n}</div>
            <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              {v === null ? (
                <div style={{ width: 72, height: 72, borderRadius: '50%', border: '5px dashed #c5cad8' }} />
              ) : (
                <div style={{ fontSize: 100, fontWeight: 900, color: KCOL[i], lineHeight: 1 }}>{v}</div>
              )}
            </div>
            {ring && ring.i === i && f >= ring.at && <div style={{ position: 'absolute', inset: -14, borderRadius: 42, border: `7px dashed ${VIO}` }} />}
          </div>
        );
      })}
    </div>
  );
};

const PILE_ROWS: Record<number, number[]> = { 10: [4, 3, 2, 1], 7: [3, 3, 1] };
/** One pile of n candies (a triangle), centred on (cx, cy). */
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

/** The leftover candies in a row with one divider: Ben's part (amber) on the left, Cy's (violet) on the right. It steps 0..n over [t0, t1]. */
const SP = 68;
const Strip: React.FC<{ x: number; y: number; n: number; t0: number; t1: number; start: number; end?: number }> = ({ x, y, n, t0, t1, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const d = f < t0 ? null : Math.min(n, Math.floor(((f - t0) / Math.max(1, t1 - t0)) * (n + 1)));
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      {Array.from({ length: n }, (_, i) => (
        <div key={i} style={{ position: 'absolute', left: i * SP, top: -28, width: 56, height: 56, borderRadius: '50%', background: d === null ? CANDY[i % CANDY.length] : i < d ? AMB : VIO, border: '4px solid rgba(255,255,255,0.7)', boxShadow: '0 4px 10px rgba(30,40,80,0.2)' }} />
      ))}
      {d !== null && <div style={{ position: 'absolute', left: d * SP - 9, top: -58, width: 8, height: 116, borderRadius: 4, background: C.ink }} />}
      {d !== null && (
        <>
          <div style={{ position: 'absolute', left: 0, top: 50, fontSize: 48, fontWeight: 900, color: AMB, whiteSpace: 'nowrap' }}>Ben {d}</div>
          <div style={{ position: 'absolute', left: Math.max(n * SP - 12 - 130, 190), top: 50, fontSize: 48, fontWeight: 900, color: VIO, whiteSpace: 'nowrap' }}>Cy {n - d}</div>
        </>
      )}
    </div>
  );
};

/** Small round number chips ("0 3 6 9"). */
const Nums: React.FC<{ x: number; y: number; digits: number[]; starts: number[]; color: string; end?: number; d?: number; fs?: number }> = ({ x, y, digits, starts, color, end = INF, d = 72, fs = 0.62 }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <>
      {digits.map((v, i) => f >= starts[i] && (
        <div key={i} style={{ position: 'absolute', left: x + i * (d + 12), top: y, width: d, height: d, borderRadius: '50%', boxSizing: 'border-box', transform: `scale(${Math.min(1, pop(f, starts[i]))})`, opacity: ease(f, starts[i], 6) * (1 - ease(f, end - 7, 7)),
          background: v === 0 ? '#9aa2b4' : color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: Math.round(d * fs), fontWeight: 900, boxShadow: '0 3px 10px rgba(30,40,80,0.18)' }}>
          {v}
        </div>
      ))}
    </>
  );
};

// ---------- question card and choices ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number; m4?: number; variant?: boolean }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF, m4 = INF, variant = false }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      {variant ? (
        <>Ann, Ben and Cy share 7 identical candies. The number Ann gets is even, and 0 counts. Ben or Cy may get none. In how many ways can the candies be shared?</>
      ) : (
        <>{mk(m1, 'Ann, Ben and Cy')} share {mk(m2, '10 identical candies')}. The number Ann gets is {mk(m3, 'a multiple of 3, and 0 counts')}. {mk(m4, 'Ben or Cy may get none.')} In how many ways can the candies be shared?</>
      )}
    </div>
  );
};
const CHOICES = ['18', '24', '26', '30', '66'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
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

// ---------- a table whose cells appear one by one ----------
type Cell = [React.ReactNode, number] | null;
type TCol = { h: string; w: number; color?: string };
type TRow = { cells: Cell[]; hl?: [number, number] };
const pill = (v: React.ReactNode, color: string, solid = false) => (
  <div style={{ background: solid ? color : `${color}29`, color: solid ? '#fff' : color, borderRadius: 999, padding: '0 26px', fontSize: 48, fontWeight: 900, lineHeight: 1.2, minWidth: 80, textAlign: 'center', whiteSpace: 'nowrap' }}>{v}</div>
);
const big = (v: React.ReactNode, color: string = C.ink) => <div style={{ fontSize: 52, fontWeight: 900, color, whiteSpace: 'nowrap' }}>{v}</div>;
const GTable: React.FC<{ x: number; y: number; cols: TCol[]; rows: TRow[]; rowH?: number; end?: number }> = ({ x, y, cols, rows, rowH = 80, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const tw = cols.reduce((s, c) => s + c.w, 0);
  let cx0 = x;
  const xs = cols.map((c) => { const v = cx0; cx0 += c.w; return v; });
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, end - 7, 7) }}>
      {cols.map((c, j) => (
        <div key={j} style={{ position: 'absolute', left: xs[j], top: y, width: c.w, textAlign: 'center', fontSize: 46, fontWeight: 900, color: c.color ?? C.ink, whiteSpace: 'nowrap' }}>{c.h}</div>
      ))}
      <div style={{ position: 'absolute', left: x, top: y + 62, width: tw, height: 5, borderRadius: 3, background: C.line }} />
      {rows.map((r, k) => {
        const ry = y + 74 + k * rowH;
        const first = Math.min(...r.cells.filter((c): c is [React.ReactNode, number] => !!c).map((c) => c[1]));
        const hl = r.hl && f >= r.hl[0] && f < r.hl[1];
        return (
          <div key={k}>
            <div style={{ position: 'absolute', left: x, top: ry, width: tw, height: rowH - 8, borderRadius: 16, background: hl ? 'rgba(245,159,10,0.20)' : '#fff', border: `3px solid ${hl ? AMB : C.line}`, opacity: ease(f, first, 8) }} />
            {r.cells.map((c, j) => c && f >= c[1] - 1 && (
              <div key={j} style={{ position: 'absolute', left: xs[j], top: ry, width: cols[j].w, height: rowH - 8, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, c[1], 6), transform: `scale(${Math.min(1.1, pop(f, c[1]))})` }}>{c[0]}</div>
            ))}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => (
  <>
    <Pile cx={960} cy={350} n={10} />
    <KidRow cx={960} y={470} />
    <Chip x={1125} y={440} center start={at(scene, 0, 0.22)} color={VIO} soft size={50}>any number</Chip>
    <Chip x={630} y={440} center start={at(scene, 0, 0.62)} color={GRN} soft size={56}>rule ?</Chip>
  </>
);

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const pulses = [0.36, 0.47, 0.6, 0.73, 0.85].map((t) => at(scene, 3, t));
  return (
    <>
      <KidRow cx={960} y={470 - 460 * k} scale={1 - 0.5 * k} />
      <Pile cx={1700} cy={230} n={10} scale={0.55} start={20} />
      <Chip x={120} y={190} start={at(scene, 2, 0.2)} color={GRN} soft size={44}>Ann: multiple of 3, 0 counts</Chip>
      <Chip x={930} y={190} start={at(scene, 2, 0.72)} color={VIO} soft size={44}>Ben, Cy: may get none</Chip>
      <QCard y={300} w={1800} sz={50} m1={at(scene, 1, 0.4)} m2={at(scene, 1, 0.78)} m3={at(scene, 2, 0.15)} m4={at(scene, 2, 0.68)} />
      <ChoiceRow x={120} y={640} size={56} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1800} sz={48} y={135} />
    <ChoiceRow x={60} y={410} size={48} />
    <Chip x={100} y={535} start={at(scene, 0, 0.35)} color={GRN} soft size={50}>Identical candies: only the AMOUNTS matter</Chip>
    <Chip x={100} y={635} start={at(scene, 1, 0.12)} color={GRN} soft size={50}>Ann: multiple of 3, and 0 counts</Chip>
    <Chip x={100} y={735} start={at(scene, 1, 0.5)} color={VIO} soft size={50}>Ben and Cy: any number</Chip>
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
const NL_X = 100, NL_S = 130, NL_Y = 530;
const nx = (i: number) => NL_X + i * NL_S;
const SolAnn: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const hopAt = [0.2, 0.3, 0.4].map((t) => at(scene, 1, t));
  const lend = at(scene, 1, 0.58);
  return (
    <>
      <KidRow cx={960} y={105} scale={0.55} lift={[30, 0, 0]} ring={{ i: 0, at: at(scene, 0, 0.55) }} />
      <Win from={at(scene, 1, 0.05)}>
        <div style={{ position: 'absolute', left: nx(0) - 20, top: NL_Y - 4, width: nx(12) - nx(0) + 40, height: 8, borderRadius: 4, background: C.line }} />
        {Array.from({ length: 13 }, (_, i) => (
          <div key={i}>
            <div style={{ position: 'absolute', left: nx(i) - 2, top: NL_Y - 14, width: 4, height: 28, background: C.muted }} />
            <div style={{ position: 'absolute', left: nx(i) - 40, top: NL_Y + 18, width: 80, textAlign: 'center', fontSize: 48, fontWeight: 800, color: i === 12 && f >= lend ? RED : C.ink }}>{i}</div>
          </div>
        ))}
        {[0, 3, 6, 9].map((v, k) => f >= (k === 0 ? at(scene, 1, 0.22) : hopAt[k - 1] + 6) && (
          <div key={v} style={{ position: 'absolute', left: nx(v) - 22, top: NL_Y - 22, width: 44, height: 44, borderRadius: '50%', background: GRN, transform: `scale(${pop(f, k === 0 ? at(scene, 1, 0.22) : hopAt[k - 1] + 6)})` }} />
        ))}
        {f >= lend && <div style={{ position: 'absolute', left: nx(12) - 22, top: NL_Y - 22, width: 44, height: 44, borderRadius: '50%', background: RED, transform: `scale(${pop(f, lend)})` }} />}
        <svg width={1920} height={540} style={{ position: 'absolute', left: 0, top: 0 }}>
          {[0, 3, 6, 9].map((v, k) => {
            const s = k === 3 ? lend - 14 : hopAt[k];
            const p = k === 3 ? ease(f, lend - 14, 14) : ease(f, s, 14);
            return <path key={v} d={`M${nx(v)} ${NL_Y - 24} Q${(nx(v) + nx(v + 3)) / 2} ${NL_Y - 190} ${nx(v + 3)} ${NL_Y - 24}`} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} stroke={k === 3 ? RED : GRN} strokeWidth={7} fill="none" strokeLinecap="round" />;
          })}
        </svg>
        {[0, 3, 6, 9].map((v, k) => (
          <Label key={v} x={(nx(v) + nx(v + 3)) / 2} y={NL_Y - 160} size={44} color={k === 3 ? RED : GRN} start={(k === 3 ? lend - 14 : hopAt[k]) + 8}>+3</Label>
        ))}
      </Win>
      <Chip x={1530} y={650} center start={lend + 8} color={RED} soft size={50}>12 is more than 10</Chip>
      <Label x={100} y={742} center={false} size={50} color={GRN} start={at(scene, 1, 0.22)}>Ann takes:</Label>
      <Nums x={390} y={730} digits={[0, 3, 6, 9]} starts={[0.24, 0.33, 0.42, 0.5].map((t) => at(scene, 1, t))} color={GRN} />
      <Chip x={800} y={734} start={at(scene, 1, 0.9)} color={GRN} size={50}>4 cases</Chip>
    </>
  );
};

const CASE_COLS: TCol[] = [{ h: 'Ann', w: 170, color: GRN }, { h: 'left', w: 170, color: VIO }, { h: 'Ben can have', w: 380 }, { h: 'ways', w: 170 }];
const SolCases: SceneComponent = ({ scene }) => {
  const a = (i: number, t: number) => at(scene, i, t);
  const mkRow = (v: number, i: number, left: number, ben: string, lt: number, bt: number, wv: number, wi: number, wt: number): TRow => ({
    cells: [[big(v, GRN), a(i, 0.04)], [pill(left, VIO), a(i, lt)], [pill(ben, AMB), a(i, bt)], [pill(wv, OK, true), a(wi, wt)]],
  });
  const rows: TRow[] = [
    { ...mkRow(0, 0, 10, '0 to 10', 0.25, 0.55, 11, 1, 0.88), hl: [a(0, 0), a(2, 0)] },
    { ...mkRow(3, 2, 7, '0 to 7', 0.35, 0.62, 8, 2, 0.85), hl: [a(2, 0), a(3, 0)] },
    { ...mkRow(6, 3, 4, '0 to 4', 0.3, 0.6, 5, 3, 0.85), hl: [a(3, 0), a(4, 0)] },
    { ...mkRow(9, 4, 1, '0 or 1', 0.3, 0.58, 2, 4, 0.88), hl: [a(4, 0), a(5, 0)] },
  ];
  const nums = Array.from({ length: 11 }, (_, i) => i);
  return (
    <>
      <GTable x={60} y={130} cols={CASE_COLS} rows={rows} />
      <Strip x={1010} y={300} n={10} start={a(0, 0.2)} end={a(2, 0)} t0={a(0, 0.62)} t1={a(0, 0.96)} />
      <Strip x={1010} y={300} n={7} start={a(2, 0.1)} end={a(3, 0)} t0={a(2, 0.55)} t1={a(2, 0.95)} />
      <Strip x={1010} y={300} n={4} start={a(3, 0.1)} end={a(4, 0)} t0={a(3, 0.55)} t1={a(3, 0.95)} />
      <Strip x={1010} y={300} n={1} start={a(4, 0.1)} end={a(5, 0)} t0={a(4, 0.6)} t1={a(4, 0.95)} />
      <Nums x={1010} y={470} digits={nums} starts={nums.map((i) => a(1, 0.1 + i * 0.055))} color={AMB} end={a(2, 0)} d={68} fs={0.71} />
      <Chip x={1010} y={570} start={a(1, 0.8)} end={a(2, 0)} color={OK} size={52}>11 numbers</Chip>
      {[0, 1, 2].map((k) => (
        <Chip key={k} x={960} y={130 + 74 + k * 80 + 56} start={a(5, 0.4 + k * 0.17)} color={RED} soft size={44}>↓ −3</Chip>
      ))}
    </>
  );
};

const SolAnswer: SceneComponent = ({ scene }) => {
  const a = (i: number, t: number) => at(scene, i, t);
  const end = lineEnd(scene, 1);
  return (
    <>
      <EqSplit x={960} y={190} center size={110} parts={[[T`11`, a(0, 0.3)], [T`+ 8`, a(0, 0.45)], [T`+ 5`, a(0, 0.58)], [T`+ 2 =`, a(0, 0.72)], [T`?`, a(0, 0.88)]]} />
      <EqSplit x={960} y={350} center size={140} parts={[[T`= 26`, a(1, 0.15)]]} lastColor={OK} />
      <ChoiceRow x={300} y={640} size={64} greenAt={a(1, 0.7)} />
      <Confetti x={1700} y={330} start={end} seed={26} />
      <Badge x={1700} y={330} value="26" start={end} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2 ----------
const BEN_COLS: TCol[] = [{ h: 'Ben', w: 260, color: AMB }, { h: 'Ann can take', w: 420, color: GRN }, { h: 'choices', w: 200 }];
const BY = 140, BRH = 100;
const benRows = (s: Scene | null): TRow[] => {
  const a = (i: number, t: number) => (s ? at(s, i, t) : -20);
  const chips = (vals: number[]) => (
    <div style={{ display: 'flex', gap: 12 }}>
      {vals.map((v, k) => (
        <div key={k} style={{ width: 64, height: 64, borderRadius: '50%', background: v === 0 ? '#9aa2b4' : GRN, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 44, fontWeight: 900 }}>{v}</div>
      ))}
    </div>
  );
  return [
    { cells: [[big('0, 1', AMB), a(1, 0.12)], [chips([0, 3, 6, 9]), a(1, 0.5)], [pill(4, OK, true), a(1, 0.92)]] },
    { cells: [[big('2, 3, 4', AMB), a(2, 0.1)], [chips([0, 3, 6]), a(2, 0.5)], [pill(3, OK, true), a(2, 0.92)]] },
    { cells: [[big('5, 6, 7', AMB), a(3, 0.1)], [chips([0, 3]), a(3, 0.5)], [pill(2, OK, true), a(3, 0.92)]] },
    { cells: [[big('8, 9, 10', AMB), a(4, 0.1)], [chips([0]), a(4, 0.55)], [pill(1, OK, true), a(4, 0.9)]] },
  ];
};
const SolBen: SceneComponent = ({ scene }) => {
  const a = (i: number, t: number) => at(scene, i, t);
  const notes = ['Ben 0 or 1: at least 9 left', 'Ben 2 to 4: 6 to 8 left', 'Ben 5 to 7: 3 to 5 left', 'Ben 8 to 10: 2 or fewer left'];
  return (
    <>
      <KidRow cx={1480} y={BY} scale={0.55} lift={[0, 30, 0]} ring={{ i: 2, at: a(5, 0.1) }} />
      <GTable x={80} y={BY} cols={BEN_COLS} rows={benRows(scene)} rowH={BRH} />
      {notes.map((n, k) => (
        <Chip key={k} x={1060} y={420} start={a(k + 1, 0.3)} end={a(k + 2, 0)} color={AMB} soft size={50}>{n}</Chip>
      ))}
      <Chip x={1260} y={360} start={a(5, 0.15)} color={VIO} soft size={50}>Cy: the rest</Chip>
    </>
  );
};

const SolTotal: SceneComponent = ({ scene }) => {
  const a = (i: number, t: number) => at(scene, i, t);
  const L3 = a(2, 0);
  const prods: [string, string, number][] = [[T`2 \times 4 =`, T`8`, 0.05], [T`3 \times 3 =`, T`9`, 0.28], [T`3 \times 2 =`, T`6`, 0.52], [T`3 \times 1 =`, T`3`, 0.76]];
  const card = (x: number, col: string, title: string, sub: string, eq: string, extra?: React.ReactNode) => (
    <>
      <div style={{ position: 'absolute', left: x, top: 150, width: 800, height: 520, boxSizing: 'border-box', background: '#fff', border: `6px solid ${col}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }} />
      <div style={{ position: 'absolute', left: x + 40, top: 180, fontSize: 64, fontWeight: 900, color: col }}>{title}</div>
      <div style={{ position: 'absolute', left: x + 40, top: 290, fontSize: 56, fontWeight: 800 }}>{sub}</div>
      <div style={{ position: 'absolute', left: x + 40, top: 410 }}><Tex tex={eq} size={70} /></div>
      {extra}
    </>
  );
  return (
    <>
      <GTable x={80} y={BY} cols={BEN_COLS} rows={benRows(null)} rowH={BRH} end={L3} />
      <Label x={980} y={140} center={false} size={48} color={C.muted} start={a(0, 0.02)} end={L3}>Ben's numbers × choices</Label>
      {prods.map(([l, r, t], k) => (
        <EqSplit key={k} x={980} y={BY + 74 + k * BRH + 6} size={66} end={L3} parts={[[l, a(0, t)], [r, a(0, t + 0.08)]]} lastColor={OK} />
      ))}
      <EqSplit x={100} y={680} size={80} end={L3} parts={[[T`8`, a(1, 0.05)], [T`+ 9`, a(1, 0.15)], [T`+ 6`, a(1, 0.27)], [T`+ 3 =`, a(1, 0.4)], [T`26`, a(1, 0.58)]]} lastColor={OK} />
      <Chip x={1010} y={686} start={a(1, 0.85)} end={L3} color={OK} soft size={56}>it matches ✓</Chip>
      <Win from={L3 + 4}>
        {card(80, GRN, 'Start with Ann', 'a short list', T`11 + 8 + 5 + 2 = 26`)}
        {card(1000, AMB, 'Start with Ben', '11 numbers to check', T`8 + 9 + 6 + 3 = 26`)}
      </Win>
      <Chip x={480} y={570} center start={a(2, 0.48)} color={GRN} size={54}>4 cases</Chip>
      <Chip x={480} y={700} center start={a(2, 0.78)} color={OK} soft size={54}>shorter ✓</Chip>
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
      <div style={{ position: 'absolute', left: x, top: y, width: 870, height: 350, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }} />
      <div style={{ position: 'absolute', left: x + 34, top: y + 8, fontSize: 80, fontWeight: 900, color: RED }}>{value}</div>
      {children}
    </div>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const a = (i: number, t: number) => at(scene, i, t);
  const P: [number, number][] = [[60, 128], [990, 128], [60, 492], [990, 492]];
  const row = (c: number, k: number): [number, number] => [P[c][0] + 34, P[c][1] + 100 + k * 100];
  return (
    <>
      <TrapCard x={P[0][0]} y={P[0][1]} value="24" from={a(0, 0.1)} to={a(1, 0)}>
        <EqSplit x={row(0, 0)[0]} y={row(0, 0)[1]} size={62} parts={[[W('Ann: 0, 3, 6,'), a(0, 0.3)], [<span key="m" style={{ color: RED }}>9 missing</span>, a(0, 0.45)]]} />
        <EqSplit x={row(0, 1)[0]} y={row(0, 1)[1]} size={62} parts={[[T`26 - 2 =`, a(0, 0.65)], [T`24`, a(0, 0.82)]]} lastColor={RED} />
      </TrapCard>
      <TrapCard x={P[1][0]} y={P[1][1]} value="66" from={a(1, 0.1)} to={a(2, 0)}>
        <EqSplit x={row(1, 0)[0]} y={row(1, 0)[1]} size={62} parts={[[W('no rule for Ann'), a(1, 0.3)]]} />
        <EqSplit x={row(1, 1)[0]} y={row(1, 1)[1]} size={62} parts={[[W('all ways to share 10:'), a(1, 0.55)], [T`66`, a(1, 0.8)]]} lastColor={RED} />
      </TrapCard>
      <TrapCard x={P[2][0]} y={P[2][1]} value="18" from={a(2, 0.1)} to={a(3, 0)}>
        <EqSplit x={row(2, 0)[0]} y={row(2, 0)[1]} size={56} parts={[[W('Ben, Cy: at least 1 each'), a(2, 0.38)]]} />
        <EqSplit x={row(2, 1)[0]} y={row(2, 1)[1]} size={62} parts={[[T`9`, a(2, 0.64)], [T`+ 6`, a(2, 0.72)], [T`+ 3`, a(2, 0.79)], [T`+ 0 =`, a(2, 0.86)], [T`18`, a(2, 0.93)]]} lastColor={RED} />
      </TrapCard>
      <TrapCard x={P[3][0]} y={P[3][1] + 0} value="30" from={a(3, 0.1)} to={INF}>
        <EqSplit x={row(3, 0)[0]} y={row(3, 0)[1]} size={62} parts={[[W('one too many per case'), a(3, 0.3)]]} />
        <EqSplit x={row(3, 1)[0]} y={row(3, 1)[1]} size={62} parts={[[T`12`, a(3, 0.55)], [T`+ 9`, a(3, 0.68)], [T`+ 6`, a(3, 0.78)], [T`+ 3 =`, a(3, 0.88)], [T`30`, a(3, 0.96)]]} lastColor={RED} />
      </TrapCard>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Label x={960} y={105} size={62} weight={900} start={at(scene, 1, 0.78)}>How many ways?</Label>
    <Pile cx={960} cy={425} n={7} />
    <Chip x={1300} y={300} start={at(scene, 0, 0.55)} color={AMB} soft size={56}>7 candies</Chip>
    <Chip x={100} y={300} start={at(scene, 1, 0.2)} color={GRN} soft size={50}>Ann: even, 0 counts</Chip>
    <Chip x={100} y={400} start={at(scene, 1, 0.5)} color={VIO} soft size={50}>Ben, Cy: may get none</Chip>
    <KidRow cx={960} y={500} />
  </>
);

const Pause2: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={150} variant />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const a = (i: number, t: number) => at(scene, i, t);
  const end = lineEnd(scene, 5);
  const mkRow = (v: number, vt: number, left: number, ben: string, lt: number, bt: number, wv: number, wt: number, wi: number, hl: [number, number]): TRow => ({
    cells: [[big(v, GRN), vt], [pill(left, VIO), lt], [pill(ben, AMB), bt], [pill(wv, OK, true), wt]], hl, ...(wi ? {} : {}),
  });
  const rows: TRow[] = [
    mkRow(0, a(0, 0.27), 7, '0 to 7', a(1, 0.3), a(1, 0.55), 8, a(1, 0.85), 1, [a(1, 0), a(2, 0)]),
    mkRow(2, a(0, 0.35), 5, '0 to 5', a(2, 0.15), a(2, 0.28), 6, a(2, 0.4), 1, [a(2, 0), a(2, 0.5)]),
    mkRow(4, a(0, 0.43), 3, '0 to 3', a(2, 0.55), a(2, 0.68), 4, a(2, 0.85), 1, [a(2, 0.5), a(3, 0)]),
    mkRow(6, a(0, 0.5), 1, '0 or 1', a(3, 0.6), a(3, 0.72), 2, a(3, 0.92), 1, [a(3, 0), a(4, 0)]),
  ];
  return (
    <>
      <GTable x={60} y={130} cols={CASE_COLS} rows={rows} />
      <Chip x={1000} y={200} start={a(0, 0.62)} color={RED} soft size={50}>8 is more than 7</Chip>
      <Chip x={1000} y={300} start={a(0, 0.86)} color={GRN} size={50}>4 cases</Chip>
      <EqSplit x={1000} y={420} size={76} parts={[[T`8`, a(4, 0.15)], [T`+ 6`, a(4, 0.35)], [T`+ 4`, a(4, 0.52)], [T`+ 2 =`, a(4, 0.7)], [T`?`, a(4, 0.88)]]} />
      <EqSplit x={1000} y={540} size={130} parts={[[T`= 20`, a(5, 0.2)]]} lastColor={OK} />
      <Confetti x={1700} y={700} start={end} seed={20} />
      <Badge x={1700} y={700} value="20" start={end} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const a = (i: number, t: number) => at(scene, i, t);
  const L3 = a(2, 0);
  const f = useCurrentFrame();
  return (
    <>
      <KidRow cx={960} y={105} scale={0.55} lift={[30, 0, 0]} end={L3} />
      <Label x={960} y={470} size={64} weight={900} color={GRN} start={a(0, 0.15)} end={L3}>Start with the kid who has the rule</Label>
      <Nums x={792} y={360} digits={[0, 3, 6, 9]} starts={[0.55, 0.65, 0.75, 0.85].map((t) => a(0, t))} color={GRN} end={L3} />
      {f >= a(1, 0.72) && f < L3 && <div style={{ position: 'absolute', left: 782, top: 350, width: 92, height: 92, boxSizing: 'border-box', borderRadius: '50%', border: `7px dashed ${VIO}`, opacity: ease(f, a(1, 0.72), 8) }} />}
      <Label x={960} y={565} size={58} weight={900} color={VIO} start={a(1, 0.08)} end={L3}>Then count how the others share the rest</Label>
      <Strip x={724} y={710} n={7} start={a(1, 0.1)} end={L3} t0={a(1, 0.25)} t1={a(1, 0.65)} />
      <SignOff start={a(2, 0.1)} text="See you next time!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-ann': SolAnn,
  'sol1-cases': SolCases,
  'sol1-answer': SolAnswer,
  'sol2-ben': SolBen,
  'sol2-total': SolTotal,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): Ann with crossed arms and a "x3" tag, a pile of 10, Ben and Cy small. No answer, no table, no split.
const ThumbKid: React.FC<{ i: number; w: number; h: number }> = ({ i, w, h }) => (
  <div style={{ width: w, height: h, boxSizing: 'border-box', borderRadius: 28, border: `7px solid ${KCOL[i]}`, background: '#fff', boxShadow: '0 6px 24px rgba(30,40,80,0.10)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontSize: 40, fontWeight: 900 }}>
    <Face i={i} />
    {NAMES[i]}
  </div>
);
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['One', 'Picky', <span key="u" style={{ color: RED }}>Kid</span>]}>
    <div style={{ position: 'relative', width: 660, height: 620 }}>
      <Pile cx={500} cy={250} n={10} scale={0.85} start={-20} />
      <div style={{ position: 'absolute', left: 10, top: 70, width: 330, height: 440, boxSizing: 'border-box', borderRadius: 40, border: `9px solid ${GRN}`, background: 'rgba(12,194,129,0.10)', boxShadow: '0 8px 30px rgba(30,40,80,0.12)', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <div style={{ marginTop: 26, transform: 'scale(2.3)', transformOrigin: '50% 0' }}><Face i={0} grumpy /></div>
        <svg width={320} height={110} viewBox="-30 0 320 110" style={{ marginTop: 130, overflow: 'visible' }}>
          <path d="M20 20 L240 90 M240 20 L20 90" stroke="#d9a066" strokeWidth={46} strokeLinecap="round" />
          <path d="M20 20 L240 90 M240 20 L20 90" stroke="#ffd8a8" strokeWidth={34} strokeLinecap="round" />
        </svg>
        <div style={{ fontSize: 60, fontWeight: 900, marginTop: 4 }}>Ann</div>
      </div>
      <div style={{ position: 'absolute', left: 230, top: 20, background: RED, color: '#fff', borderRadius: 999, padding: '2px 34px', fontSize: 96, fontWeight: 900, transform: 'rotate(8deg)', boxShadow: '0 6px 18px rgba(0,0,0,0.2)' }}>×3</div>
      <div style={{ position: 'absolute', left: 360, top: 400 }}><ThumbKid i={1} w={140} h={170} /></div>
      <div style={{ position: 'absolute', left: 515, top: 400 }}><ThumbKid i={2} w={140} h={170} /></div>
    </div>
  </ThumbFrame>
);

export type { Scene };
