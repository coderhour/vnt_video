import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-ann-ben-cy-in-order';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
const W = (t: string) => <span>{t}</span>;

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

/** Small round badge, inline ("≥", "=", …). */
const Sym: React.FC<{ sym?: string; color?: string; size?: number }> = ({ sym = '≥', color = VIO, size = 56 }) => (
  <span style={{ display: 'inline-flex', width: size, height: size, borderRadius: '50%', background: color, color: '#fff', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.8, fontWeight: 900, lineHeight: 1 }}>{sym}</span>
);

// ---------- coins, kids, stairs ----------
const HAIR = ['#f59f0a', '#7b4a2a', '#2b2b2b'];
const NAMES = ['Ann', 'Ben', 'Cy'];
const CW = 360, CH = 270, CG = 130;
const ROW_W = 3 * CW + 2 * CG;
const GOLD = '#facc15', GOLD_D = '#d9a406';

const Face: React.FC<{ i: number }> = ({ i }) => (
  <svg width={86} height={86} viewBox="0 0 86 86">
    <circle cx={43} cy={46} r={32} fill="#ffd8a8" />
    <path d="M11 44 A32 32 0 0 1 75 44 Q60 28 43 30 Q26 28 11 44 Z" fill={HAIR[i]} />
    <circle cx={32} cy={50} r={4} fill="#333" />
    <circle cx={54} cy={50} r={4} fill="#333" />
    <path d="M32 62 Q43 71 54 62" stroke="#333" strokeWidth={4} fill="none" strokeLinecap="round" />
  </svg>
);

/** The three kid cards with "≥" badges between them; every card empty (a dashed plate). */
const KidRow: React.FC<{ cx: number; y: number; scale?: number; start?: number; end?: number; geAt?: number }> = ({ cx, y, scale = 1, start = 0, end = INF, geAt = 0 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: cx - (ROW_W * scale) / 2, top: y, width: ROW_W, height: CH + 60, transformOrigin: '0 0', transform: `scale(${scale})`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      {NAMES.map((n, i) => (
        <div key={n} style={{ position: 'absolute', left: i * (CW + CG), top: 30, width: CW, height: CH, boxSizing: 'border-box', borderRadius: 34, background: i === 0 ? 'rgba(12,194,129,0.10)' : '#fff', border: `7px solid ${i === 0 ? GRN : '#cfd4e2'}`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          {scale >= 0.8 && <div style={{ marginTop: 14 }}><Face i={i} /></div>}
          <div style={{ fontSize: scale < 0.8 ? Math.round(50 / scale) : 56, fontWeight: 900, lineHeight: 1.1, marginTop: scale < 0.8 ? 14 : 0 }}>{n}</div>
          <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div style={{ width: 72, height: 72, borderRadius: '50%', border: '5px dashed #c5cad8' }} />
          </div>
        </div>
      ))}
      {[0, 1].map((i) => f >= geAt && (
        <div key={i} style={{ position: 'absolute', left: i * (CW + CG) + CW + CG / 2 - 45, top: 30 + CH / 2 - 45, transform: `scale(${pop(f, geAt)})` }}><Sym size={90} /></div>
      ))}
    </div>
  );
};

const PILE_ROWS: Record<number, number[]> = { 10: [4, 3, 2, 1], 11: [4, 3, 3, 1] };
/** A heap of n coins (a triangle), centred on (cx, cy). */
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
        <div key={i} style={{ position: 'absolute', left: d.x - D / 2, top: d.y - D / 2, width: D, height: D, borderRadius: '50%', background: GOLD, border: `5px solid ${GOLD_D}`, boxSizing: 'border-box', boxShadow: '0 4px 10px rgba(30,40,80,0.2)' }}>
          <div style={{ position: 'absolute', left: 11, top: 11, right: 11, bottom: 11, borderRadius: '50%', border: `3px solid ${GOLD_D}`, opacity: 0.6 }} />
        </div>
      ))}
    </div>
  );
};

const SW = 64, SGAP = 14, STEP = 20, SLOT = 238;
/** Three coin stacks (Ann, Ben, Cy) standing on y: a legal share is a staircase going down or level. bad = a share that breaks the order. */
const Stairs: React.FC<{ x: number; y: number; v: [number, number, number]; start: number; end?: number; bad?: boolean; scale?: number }> = ({ x, y, v, start, end = INF, bad = false, scale = 1 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const w = 3 * SW + 2 * SGAP;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: 0, transformOrigin: '0 100%', transform: `scale(${scale * (0.85 + 0.15 * pop(f, start))})`, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      {v.map((n, k) => (
        <div key={k} style={{ position: 'absolute', left: k * (SW + SGAP), top: 0, width: SW, opacity: bad ? 0.55 : 1 }}>
          {Array.from({ length: n }, (_, j) => (
            <div key={j} style={{ position: 'absolute', left: 0, top: -(j + 1) * STEP - 4, width: SW, height: 24, borderRadius: 12, background: GOLD, border: `4px solid ${GOLD_D}`, boxSizing: 'border-box', boxShadow: '0 2px 4px rgba(30,40,80,0.18)' }} />
          ))}
          <div style={{ position: 'absolute', left: 0, top: 8, width: SW, textAlign: 'center', fontSize: 48, fontWeight: 900, color: C.muted, lineHeight: 1.1 }}>{'ABC'[k]}</div>
        </div>
      ))}
      <div style={{ position: 'absolute', left: 0, top: 2, width: w, height: 4, borderRadius: 2, background: '#c5cad8' }} />
      {bad && (
        <>
          <div style={{ position: 'absolute', left: -6, top: -100, width: w + 12, height: 12, borderRadius: 6, background: RED, transform: 'rotate(28deg)' }} />
          <div style={{ position: 'absolute', left: -6, top: -100, width: w + 12, height: 12, borderRadius: 6, background: RED, transform: 'rotate(-28deg)' }} />
        </>
      )}
    </div>
  );
};

// ---------- question card and choices ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number; m4?: number; m5?: number; variant?: boolean; start?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF, m4 = INF, m5 = INF, variant = false, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, start, 8) }}>
      {mk(m1, 'Ann, Ben and Cy')} share {mk(m2, `${variant ? 11 : 10} identical coins`)}. {mk(m3, 'Ann gets at least as many as Ben')}, and {mk(m4, 'Ben gets at least as many as Cy')}. {mk(m5, 'A kid may get none.')} In how many ways can the coins be shared?
    </div>
  );
};
const CHOICES = ['8', '12', '14', '22', '66'];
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

// ---------- a table of cases ----------
type GCell = { kind?: 'plain' | 'pill' | 'ways' | 'dim'; parts: [string, number][] };
type GRow = { cells: (GCell | null)[]; boxAt?: number; hl?: [number, number]; hot?: number };
const RH = 62;
const GTable: React.FC<{ x: number; y: number; cols: { head: string; w: number; color: string }[]; headAt: number; rows: GRow[]; end?: number }> = ({ x, y, cols, headAt, rows, end = INF }) => {
  const f = useCurrentFrame();
  if (f < headAt || f >= end) return null;
  const tw = cols.reduce((s, c) => s + c.w, 0);
  const off = cols.map((_, i) => cols.slice(0, i).reduce((s, c) => s + c.w, 0));
  const vis = (t: number) => (t < 0 ? 1 : ease(f, t, 8));
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, headAt, 10) * (1 - ease(f, end - 7, 7)) }}>
      {cols.map((c, i) => (
        <div key={i} style={{ position: 'absolute', left: x + off[i], top: y, width: c.w, textAlign: 'center', fontSize: 48, fontWeight: 900, color: c.color, whiteSpace: 'nowrap' }}>{c.head}</div>
      ))}
      <div style={{ position: 'absolute', left: x, top: y + 62, width: tw, height: 5, borderRadius: 3, background: C.line }} />
      {rows.map((r, k) => {
        const ry = y + 74 + k * RH;
        const hl = r.hl && f >= r.hl[0] && f < r.hl[1];
        const hot = r.hot !== undefined && f >= r.hot && f < r.hot + 36 ? Math.sin(Math.PI * (f - r.hot) / 36) : 0;
        return (
          <div key={k}>
            <div style={{ position: 'absolute', left: x, top: ry, width: tw, height: RH - 6, borderRadius: 16, background: hl ? 'rgba(245,159,10,0.20)' : '#fff', border: `3px solid ${hl ? AMB : C.line}`, opacity: vis(r.boxAt ?? -1) }} />
            {r.cells.map((c, i) => {
              if (!c) return null;
              const kind = c.kind ?? 'plain';
              const first = c.parts[0][1];
              if (f < first - 1) return null;
              const body = c.parts.map(([t, s], j) => <span key={j} style={{ opacity: vis(s), whiteSpace: 'pre' }}>{t}</span>);
              return (
                <div key={i} style={{ position: 'absolute', left: x + off[i], top: ry, width: cols[i].w, height: RH - 6, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${first < 0 ? 1 : pop(f, first)})`, opacity: first < 0 ? 1 : ease(f, first, 6) }}>
                  {kind === 'plain' && <div style={{ fontSize: 52, fontWeight: 900, color: C.ink, whiteSpace: 'nowrap' }}>{body}</div>}
                  {kind === 'dim' && <div style={{ fontSize: 52, fontWeight: 900, color: '#9aa2b4', whiteSpace: 'nowrap' }}>{body}</div>}
                  {kind === 'pill' && <div style={{ background: 'rgba(123,97,255,0.16)', color: VIO, borderRadius: 999, padding: '0 26px', fontSize: 48, fontWeight: 900, lineHeight: 1.1 }}>{body}</div>}
                  {kind === 'ways' && <div style={{ background: OK, color: '#fff', borderRadius: 999, padding: '0 28px', fontSize: 50, fontWeight: 900, lineHeight: 1.1, minWidth: 90, textAlign: 'center' }}>{body}</div>}
                </div>
              );
            })}
            {hot > 0 && <div style={{ position: 'absolute', left: x + tw - cols[cols.length - 1].w + 14, top: ry - 4, width: cols[cols.length - 1].w - 28, height: RH + 2, borderRadius: 999, border: `6px solid ${AMB}`, opacity: hot }} />}
          </div>
        );
      })}
    </div>
  );
};

// Solution 1 table: Ann | Ben + Cy | ways
const COLS1 = [{ head: 'Ann', w: 200, color: GRN }, { head: 'Ben + Cy', w: 430, color: VIO }, { head: 'ways', w: 170, color: C.ink }];
const TX = 60, TY = 150;
type R1 = { a: number; bc: string[]; n: number };
const DATA1: R1[] = [
  { a: 10, bc: ['0 0'], n: 1 }, { a: 9, bc: ['1 0'], n: 1 }, { a: 8, bc: ['2 0', '1 1'], n: 2 }, { a: 7, bc: ['3 0', '2 1'], n: 2 },
  { a: 6, bc: ['4 0', '3 1', '2 2'], n: 3 }, { a: 5, bc: ['5 0', '4 1', '3 2'], n: 3 }, { a: 4, bc: ['4 2', '3 3'], n: 2 },
];
/** Rows of the solution-1 table: `st[a]` = frames for that row (aAt, bc pieces, ways); a row without `st` entry is shown finished (-1) or absent. */
const rows1 = (st: Record<number, { a: number; bc: number[]; w: number; hl?: [number, number]; hot?: number }>, done: number[] = []): GRow[] =>
  DATA1.map((r) => {
    const s = st[r.a];
    const fin = done.includes(r.a);
    if (!s && !fin) return { cells: [{ parts: [[String(r.a), -2]] }, null, null], boxAt: -1 };
    return {
      boxAt: s ? s.a : -1, hl: s?.hl, hot: s?.hot,
      cells: [
        { parts: [[String(r.a), -1]] },
        { parts: r.bc.map((t, i) => [(i ? ', ' : '') + t, s ? s.bc[i] : -1] as [string, number]) },
        { kind: 'ways', parts: [[String(r.n), s ? s.w : -1]] },
      ],
    };
  });
const SX = 890, SBASE = 560;

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => (
  <>
    <Pile cx={960} cy={380} n={10} />
    <Chip x={1300} y={250} start={at(scene, 0, 0.1)} color={AMB} soft size={56}>10 coins</Chip>
    <Chip x={1340} y={370} start={at(scene, 0, 0.27)} color={VIO} soft size={56}>3 kids</Chip>
    <Chip x={300} y={250} start={at(scene, 0, 0.45)} color={GRN} soft size={56}>ties are fine</Chip>
    <KidRow cx={960} y={470} geAt={at(scene, 0, 0.45)} />
  </>
);

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const pulses = [0.36, 0.48, 0.6, 0.72, 0.87].map((t) => at(scene, 3, t));
  return (
    <>
      <KidRow cx={960} y={470 - 360 * k} scale={1 - 0.45 * k} start={-20} geAt={-20} />
      <Pile cx={1700} cy={230} n={10} scale={0.55} start={20} />
      <QCard start={18} y={290} w={1800} sz={50} m1={at(scene, 1, 0.38)} m2={at(scene, 1, 0.7)} m3={at(scene, 2, 0.04)} m4={at(scene, 2, 0.42)} m5={at(scene, 2, 0.78)} />
      <ChoiceRow x={120} y={660} size={56} pulses={pulses} start={at(scene, 3, 0.2)} />
    </>
  );
};

// ---------- asked ----------
const Bars: React.FC<{ x: number; heights: number[]; start: number; mark: 'ok' | 'no'; markAt: number }> = ({ x, heights, start, mark, markAt }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: 12, width: 480, height: 900, opacity: ease(f, start, 10) }}>
      {heights.map((h, i) => (
        <div key={i}>
          <div style={{ position: 'absolute', left: 40 + i * 140, top: 770 - h, width: 110, height: h, borderRadius: 14, background: GOLD, border: `5px solid ${GOLD_D}`, boxSizing: 'border-box' }} />
          <div style={{ position: 'absolute', left: 40 + i * 140, top: 776, width: 110, textAlign: 'center', fontSize: 48, fontWeight: 900, color: C.muted }}>{NAMES[i][0]}</div>
        </div>
      ))}
      {f >= markAt && (
        <div style={{ position: 'absolute', left: 440, top: 640, transform: `scale(${pop(f, markAt)})`, fontSize: 110, fontWeight: 900, color: mark === 'ok' ? OK : RED, lineHeight: 1 }}>{mark === 'ok' ? '✓' : '✗'}</div>
      )}
    </div>
  );
};
const Asked: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1800} sz={48} y={122} />
    <ChoiceRow x={60} y={412} size={48} />
    <Chip x={100} y={512} start={at(scene, 0, 0.1)} color={VIO} soft size={52}><Sym size={52} /> means more, or the same</Chip>
    <Chip x={1060} y={512} start={at(scene, 0, 0.62)} color={GRN} soft size={52}>ties are allowed</Chip>
    <Bars x={60} heights={[170, 120, 70]} start={at(scene, 1, 0.1)} mark="ok" markAt={at(scene, 1, 0.3)} />
    <Bars x={690} heights={[120, 120, 120]} start={at(scene, 1, 0.34)} mark="ok" markAt={at(scene, 1, 0.5)} />
    <Bars x={1320} heights={[70, 120, 170]} start={at(scene, 1, 0.66)} mark="no" markAt={at(scene, 1, 0.8)} />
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
const SolTop: SceneComponent = ({ scene }) => {
  const A = (i: number, t: number) => at(scene, i, t);
  const aAt = [10, 9, 8, 7, 6, 5, 4].map((_, k) => A(0, 0.5 + 0.07 * k));
  const st: Parameters<typeof rows1>[0] = {
    10: { a: aAt[0], bc: [A(1, 0.12)], w: A(1, 0.22), hl: [A(1, 0), A(1, 0.25)] },
    9: { a: aAt[1], bc: [A(1, 0.32)], w: A(1, 0.9), hl: [A(1, 0.25), A(2, 0)] },
    8: { a: aAt[2], bc: [A(2, 0.5), A(2, 0.72)], w: A(2, 0.9), hl: [A(2, 0), A(3, 0)] },
    7: { a: aAt[3], bc: [A(3, 0.47), A(3, 0.68)], w: A(3, 0.88), hl: [A(3, 0), INF] },
  };
  const rows = rows1(st).map((r, k) => (k >= 4 ? { ...r, cells: [{ parts: [[String(DATA1[k].a), aAt[k]]] as [string, number][] }, null, null] as GRow['cells'], boxAt: aAt[k] } : r));
  const sx = (i: number) => SX + i * SLOT;
  return (
    <>
      <GTable x={TX} y={TY} cols={COLS1} headAt={A(0, 0.25)} rows={rows} />
      <Stairs x={sx(0)} y={SBASE} v={[10, 0, 0]} start={A(1, 0.12)} end={A(1, 0.26)} />
      <Stairs x={sx(0)} y={SBASE} v={[9, 1, 0]} start={A(1, 0.32)} end={A(2, 0)} />
      <Stairs x={sx(1)} y={SBASE} v={[9, 0, 1]} start={A(1, 0.62)} end={A(2, 0)} bad />
      <Stairs x={sx(0)} y={SBASE} v={[8, 2, 0]} start={A(2, 0.5)} end={A(3, 0)} />
      <Stairs x={sx(1)} y={SBASE} v={[8, 1, 1]} start={A(2, 0.72)} end={A(3, 0)} />
      <Stairs x={sx(0)} y={SBASE} v={[7, 3, 0]} start={A(3, 0.47)} />
      <Stairs x={sx(1)} y={SBASE} v={[7, 2, 1]} start={A(3, 0.68)} />
    </>
  );
};

const SolLow: SceneComponent = ({ scene }) => {
  const A = (i: number, t: number) => at(scene, i, t);
  const st: Parameters<typeof rows1>[0] = {
    6: { a: -1, bc: [A(0, 0.45), A(0, 0.62), A(0, 0.78)], w: A(0, 0.92), hl: [A(0, 0), A(1, 0)] },
    5: { a: -1, bc: [A(1, 0.4), A(1, 0.58), A(1, 0.77)], w: A(1, 0.92), hl: [A(1, 0), A(2, 0)] },
    4: { a: -1, bc: [A(2, 0.62), A(2, 0.8)], w: A(2, 0.93), hl: [A(2, 0), A(3, 0)] },
  };
  const rows = rows1(st, [10, 9, 8, 7]);
  const sx = (i: number) => SX + i * SLOT;
  const e = A(3, 0.3);
  return (
    <>
      <GTable x={TX} y={TY} cols={COLS1} headAt={-1} rows={rows} />
      <Stairs x={sx(0)} y={SBASE} v={[6, 4, 0]} start={A(0, 0.45)} end={A(1, 0)} />
      <Stairs x={sx(1)} y={SBASE} v={[6, 3, 1]} start={A(0, 0.62)} end={A(1, 0)} />
      <Stairs x={sx(2)} y={SBASE} v={[6, 2, 2]} start={A(0, 0.78)} end={A(1, 0)} />
      <Stairs x={sx(0)} y={SBASE} v={[5, 5, 0]} start={A(1, 0.4)} end={A(2, 0)} />
      <Stairs x={sx(1)} y={SBASE} v={[5, 4, 1]} start={A(1, 0.58)} end={A(2, 0)} />
      <Stairs x={sx(2)} y={SBASE} v={[5, 3, 2]} start={A(1, 0.77)} end={A(2, 0)} />
      <Stairs x={sx(0)} y={SBASE} v={[4, 6, 0]} start={A(2, 0.32)} end={A(3, 0)} bad />
      <Stairs x={sx(1)} y={SBASE} v={[4, 5, 1]} start={A(2, 0.42)} end={A(3, 0)} bad />
      <Stairs x={sx(2)} y={SBASE} v={[4, 4, 2]} start={A(2, 0.62)} end={A(3, 0)} />
      <Stairs x={sx(3)} y={SBASE} v={[4, 3, 3]} start={A(2, 0.8)} end={A(3, 0)} />
      <Chip x={900} y={190} start={A(3, 0.02)} color={GRN} soft size={56}>Ann gets 3 or fewer</Chip>
      <Label x={900} y={300} center={false} size={54} color={C.ink} start={e}>nobody has more than 3</Label>
      <EqSplit x={900} y={400} size={68} parts={[[T`3`, A(3, 0.4)], [T`+ 3`, A(3, 0.47)], [T`+ 3`, A(3, 0.54)], [T`= 9`, A(3, 0.65)]]} />
      <Chip x={900} y={520} start={A(3, 0.74)} color={RED} soft size={54}>9 &lt; 10, not enough</Chip>
    </>
  );
};

const SolTotal: SceneComponent = ({ scene }) => {
  const A = (i: number, t: number) => at(scene, i, t);
  const ns = [0.02, 0.16, 0.3, 0.44, 0.58, 0.72, 0.86].map((t) => A(0, t));
  const rows = rows1({}, [10, 9, 8, 7, 6, 5, 4]).map((r, k) => ({ ...r, hot: ns[k] }));
  const vals = [1, 1, 2, 2, 3, 3, 2];
  const end = A(1, 0.85);
  return (
    <>
      <GTable x={TX} y={TY} cols={COLS1} headAt={-1} rows={rows} />
      <EqSplit x={900} y={330} size={66} parts={vals.map((v, k) => [k ? T`+ ${v}` : T`${v}`, ns[k]] as Part).concat([[T`= ?`, A(0, 0.93)] as Part])} end={A(1, 0)} />
      <EqSplit x={900} y={330} size={66} parts={vals.map((v, k) => [k ? T`+ ${v}` : T`${v}`, A(1, 0) - 1] as Part).concat([[T`=`, A(1, 0) - 1] as Part])} />
      <EqSplit x={900} y={430} size={120} parts={[[T`14`, A(1, 0.05)]]} lastColor={OK} />
      <ChoiceRow x={900} y={650} size={48} greenAt={A(1, 0.5)} />
      <Confetti x={1700} y={190} start={end} seed={14} />
      <Badge x={1700} y={190} value="14" start={end} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2 ----------
const COLS2 = [{ head: 'Cy', w: 150, color: AMB }, { head: 'left', w: 170, color: VIO }, { head: 'Ben', w: 290, color: C.ink }, { head: 'ways', w: 170, color: C.ink }];
type R2 = { cy: number; left: number; ben: string; n: number };
const rows2 = (data: R2[], st: { cy: number; left: number; ben: number; w: number; hl?: [number, number]; hot?: number }[] | null): GRow[] =>
  data.map((r, k) => {
    const s = st ? st[k] : null;
    return {
      boxAt: s ? s.cy : -1, hl: s?.hl, hot: s?.hot,
      cells: [
        { parts: [[String(r.cy), s ? s.cy : -1]] },
        { kind: 'pill', parts: [[String(r.left), s ? s.left : -1]] },
        { parts: [[r.ben, s ? s.ben : -1]] },
        { kind: 'ways', parts: [[String(r.n), s ? s.w : -1]] },
      ],
    };
  });
const DATA2: R2[] = [{ cy: 0, left: 10, ben: '0–5', n: 6 }, { cy: 1, left: 9, ben: '1–4', n: 4 }, { cy: 2, left: 8, ben: '2–4', n: 3 }, { cy: 3, left: 7, ben: '3', n: 1 }];
const DATA3: R2[] = [{ cy: 0, left: 11, ben: '0–5', n: 6 }, { cy: 1, left: 10, ben: '1–5', n: 5 }, { cy: 2, left: 9, ben: '2–4', n: 3 }, { cy: 3, left: 8, ben: '3–4', n: 2 }];

const BenChips: React.FC<{ x: number; y: number; vals: number[]; starts: number[]; end?: number }> = ({ x, y, vals, starts, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <>
      {vals.map((v, i) => f >= starts[i] && (
        <div key={i} style={{ position: 'absolute', left: x + i * 96, top: y, width: 80, height: 80, borderRadius: '50%', background: VIO, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, transform: `scale(${Math.min(1, pop(f, starts[i]))})`, opacity: 1 - ease(f, end - 7, 7), boxShadow: '0 3px 10px rgba(30,40,80,0.18)' }}>{v}</div>
      ))}
    </>
  );
};

const Sol2Cy: SceneComponent = ({ scene }) => {
  const A = (i: number, t: number) => at(scene, i, t);
  const st = [
    { cy: A(1, 0.04), left: A(1, 0.3), ben: A(1, 0.8), w: A(1, 0.9), hl: [A(1, 0), A(2, 0)] as [number, number] },
    { cy: A(2, 0.02), left: A(2, 0.3), ben: A(2, 0.8), w: A(2, 0.9), hl: [A(2, 0), A(3, 0)] as [number, number] },
    { cy: A(3, 0.02), left: A(3, 0.4), ben: A(3, 0.8), w: A(3, 0.9), hl: [A(3, 0), A(4, 0)] as [number, number] },
    { cy: A(4, 0.02), left: A(4, 0.4), ben: A(4, 0.55), w: A(4, 0.9), hl: [A(4, 0), A(5, 0)] as [number, number] },
  ];
  const L6 = A(5, 0);
  return (
    <>
      <GTable x={TX} y={TY} cols={COLS2} headAt={A(0, 0.3)} rows={rows2(DATA2, st)} />
      <Chip x={900} y={200} start={A(0, 0.55)} end={A(1, 0)} color={AMB} soft size={54}>Cy: the smallest share</Chip>
      <Label x={900} y={180} center={false} size={52} color={VIO} start={A(1, 0.5)} end={L6}>Ben&apos;s share</Label>
      <BenChips x={900} y={250} vals={[0, 1, 2, 3, 4, 5]} starts={[0.66, 0.7, 0.74, 0.78, 0.82, 0.86].map((t) => A(1, t))} end={A(2, 0)} />
      <Chip x={900} y={360} start={A(1, 0.4)} end={A(2, 0)} color={AMB} soft size={52}>Ben: at most half</Chip>
      <BenChips x={900} y={250} vals={[1, 2, 3, 4]} starts={[0.45, 0.55, 0.65, 0.75].map((t) => A(2, t))} end={A(3, 0)} />
      <Chip x={900} y={360} start={A(2, 0.45)} end={A(3, 0)} color={VIO} soft size={52}>at least 1, at most 4</Chip>
      <BenChips x={900} y={250} vals={[2, 3, 4]} starts={[0.5, 0.62, 0.74].map((t) => A(3, t))} end={A(4, 0)} />
      <BenChips x={900} y={250} vals={[3]} starts={[A(4, 0.55)]} end={A(5, 0)} />
      <Stairs x={900} y={560} v={[4, 3, 3]} start={A(4, 0.75)} end={A(5, 0)} />
      <EqSplit x={900} y={280} size={70} parts={[[T`4`, A(5, 0.35)], [T`+ 4`, A(5, 0.44)], [T`+ 4`, A(5, 0.53)], [T`= 12`, A(5, 0.7)]]} />
      <Chip x={900} y={420} start={A(5, 0.82)} color={RED} soft size={54}>12 &gt; 10, too many</Chip>
    </>
  );
};

const Sol2Total: SceneComponent = ({ scene }) => {
  const A = (i: number, t: number) => at(scene, i, t);
  const ns = [0.05, 0.3, 0.52, 0.72].map((t) => A(0, t));
  const L3 = A(2, 0);
  const end = A(1, 0.85);
  const rows = rows2(DATA2, null).map((r, k) => ({ ...r, hot: ns[k] }));
  return (
    <>
      <GTable x={TX} y={TY} cols={COLS2} headAt={-1} rows={rows} end={L3} />
      <EqSplit x={900} y={330} size={70} end={L3} parts={[[T`6`, ns[0]], [T`+ 4`, ns[1]], [T`+ 3`, ns[2]], [T`+ 1`, ns[3]], [T`= ?`, A(0, 0.9)]]} />
      <EqSplit x={900} y={450} size={110} end={L3} parts={[[T`14`, A(1, 0.1)], [W('✓'), A(1, 0.3)]]} lastColor={OK} />
      <Confetti x={1700} y={250} start={end} seed={15} />
      <Win from={end} to={L3}><Badge x={1700} y={250} value="14" start={end} /></Win>
      <Chime start={end} />
      <Chip x={960} y={330} center start={A(2, 0.0)} color={VIO} size={60}>When to use it</Chip>
      <Chip x={960} y={450} center start={A(2, 0.5)} color={GRN} soft size={52}>Few possible amounts for the smallest share → a short list</Chip>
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
      <div style={{ position: 'absolute', left: x, top: y, width: 870, height: 345, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }} />
      <div style={{ position: 'absolute', left: x + 34, top: y + 8, fontSize: 80, fontWeight: 900, color: RED }}>{value}</div>
      {children}
    </div>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const A = (i: number, t: number) => at(scene, i, t);
  const P: [number, number][] = [[60, 122], [990, 122], [60, 482], [990, 482]];
  const row = (c: number, k: number): [number, number] => [P[c][0] + 34, P[c][1] + 92 + k * 62];
  const perms = ['7 2 1', '7 1 2', '2 7 1', '2 1 7', '1 7 2', '1 2 7'];
  return (
    <>
      <TrapCard x={P[0][0]} y={P[0][1]} value="8" from={A(0, 0.04)} to={A(2, 0)}>
        <EqSplit x={row(0, 0)[0]} y={row(0, 0)[1]} size={62} parts={[[T`4`, A(0, 0.68)], [T`+ 3`, A(0, 0.8)], [T`+ 1`, A(0, 0.9)]]} />
        <div style={{ position: 'absolute', left: row(0, 1)[0], top: row(0, 1)[1] + 4 }}>
          <Label x={0} y={0} center={false} size={52} color="#9aa2b4" start={A(1, 0.5)}>Cy gets 0: 6 ways</Label>
        </div>
        <EqSplit x={row(0, 2)[0]} y={row(0, 2)[1]} size={62} parts={[[T`8`, A(1, 0.7)], [T`+ 6`, A(1, 0.78)], [T`= 14`, A(1, 0.9)]]} lastColor={OK} />
      </TrapCard>
      <TrapCard x={P[1][0]} y={P[1][1]} value="12" from={A(2, 0)} to={A(4, 0)}>
        <Label x={P[1][0] + 170} y={P[1][1] + 28} center={false} size={52} start={A(2, 0.5)}>list cut after Ann 5</Label>
        <EqSplit x={row(1, 1)[0]} y={P[1][1] + 98} size={56} parts={[[T`1`, A(2, 0.55)], [T`+ 1`, A(2, 0.62)], [T`+ 2`, A(2, 0.7)], [T`+ 2`, A(2, 0.78)], [T`+ 3`, A(2, 0.86)], [T`+ 3`, A(2, 0.94)]]} />
        <Label x={row(1, 2)[0]} y={P[1][1] + 168} center={false} size={52} color={GRN} start={A(3, 0.15)}>missed: Ann gets 4</Label>
        <Chip x={row(1, 3)[0]} y={P[1][1] + 240} start={A(3, 0.55)} color={AMB} soft size={48}>4 4 2</Chip>
        <Chip x={row(1, 3)[0] + 270} y={P[1][1] + 240} start={A(3, 0.8)} color={AMB} soft size={48}>4 3 3</Chip>
      </TrapCard>
      <TrapCard x={P[2][0]} y={P[2][1]} value="66" from={A(4, 0)} to={A(5, 0)}>
        <Label x={row(2, 0)[0]} y={row(2, 0)[1]} center={false} size={52} start={A(4, 0.3)}>every way to share 10 coins</Label>
        <Label x={row(2, 1)[0]} y={row(2, 1)[1]} center={false} size={52} color={RED} start={A(4, 0.72)}>no order rule at all</Label>
      </TrapCard>
      <TrapCard x={P[3][0]} y={P[3][1]} value="22" from={A(5, 0)} to={INF}>
        <EqSplit x={P[3][0] + 200} y={P[3][1] + 16} size={62} parts={[[T`66`, A(5, 0.5)], [T`\div 3`, A(5, 0.68)], [T`= 22`, A(5, 0.82)]]} />
        <Strike x={P[3][0] + 194} y={P[3][1] + 58} w={365} start={A(6, 0.88)} />
        {perms.map((p, k) => (
          <Chip key={p} x={row(3, 1)[0] + (k % 3) * 250} y={P[3][1] + 130 + Math.floor(k / 3) * 100} start={A(6, 0.3 + 0.09 * k)} color={VIO} soft size={48}>{p}</Chip>
        ))}
      </TrapCard>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Label x={960} y={105} size={62} weight={900} start={at(scene, 1, 0.05)}>How many ways?</Label>
    <Label x={960} y={185} size={60} weight={800} color={GRN} start={at(scene, 1, 0.3)}>Ann ≥ Ben ≥ Cy</Label>
    <Pile cx={960} cy={455} n={11} />
    <Chip x={1300} y={300} start={at(scene, 0, 0.55)} color={AMB} soft size={56}>11 coins</Chip>
    <KidRow cx={960} y={500} geAt={at(scene, 1, 0.3)} />
  </>
);

const Pause2: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={150} variant />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const A = (i: number, t: number) => at(scene, i, t);
  const st = [
    { cy: A(0, 0.45), left: A(0, 0.35), ben: A(0, 0.72), w: A(0, 0.93), hl: [A(0, 0.35), A(1, 0)] as [number, number] },
    { cy: A(1, 0.02), left: A(1, 0.25), ben: A(1, 0.6), w: A(1, 0.88), hl: [A(1, 0), A(2, 0)] as [number, number] },
    { cy: A(2, 0.02), left: A(2, 0.2), ben: A(2, 0.6), w: A(2, 0.9), hl: [A(2, 0), A(3, 0)] as [number, number] },
    { cy: A(3, 0.02), left: A(3, 0.2), ben: A(3, 0.55), w: A(3, 0.9), hl: [A(3, 0), A(4, 0)] as [number, number] },
  ];
  const ns = [0.55, 0.67, 0.78, 0.88].map((t) => A(4, t));
  const end = A(5, 0.8);
  const rows = rows2(DATA3, st).map((r, k) => ({ ...r, hot: ns[k] }));
  return (
    <>
      <GTable x={TX} y={TY} cols={COLS2} headAt={A(0, 0.15)} rows={rows} />
      <EqSplit x={900} y={200} size={70} end={A(4, 0.55)} parts={[[T`4`, A(4, 0.1)], [T`+ 4`, A(4, 0.16)], [T`+ 4`, A(4, 0.22)], [T`= 12`, A(4, 0.31)]]} />
      <Chip x={1388} y={200} start={A(4, 0.38)} end={A(4, 0.55)} color={RED} soft size={48}>12 &gt; 11, too many</Chip>
      <EqSplit x={900} y={330} size={70} parts={[[T`6`, ns[0]], [T`+ 5`, ns[1]], [T`+ 3`, ns[2]], [T`+ 2`, ns[3]], [T`= ?`, A(4, 0.95)]]} end={A(5, 0)} />
      <EqSplit x={900} y={330} size={70} parts={[[T`6`, A(5, 0) - 1], [T`+ 5`, A(5, 0) - 1], [T`+ 3`, A(5, 0) - 1], [T`+ 2`, A(5, 0) - 1]]} />
      <EqSplit x={900} y={440} size={120} parts={[[T`= 16`, A(5, 0.05)]]} lastColor={OK} />
      <Confetti x={1700} y={640} start={end} seed={16} />
      <Badge x={1700} y={640} value="16" start={end} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const A = (i: number, t: number) => at(scene, i, t);
  const L2 = A(1, 0), L3 = A(2, 0);
  return (
    <>
      <Label x={960} y={150} start={A(0, 0.3)} end={L2} size={84} weight={900} color={GRN}>Biggest share first</Label>
      <Stairs x={784} y={700} v={[6, 3, 1]} start={A(0, 0.5)} end={L2} scale={1.6} />
      <Label x={960} y={150} start={A(1, 0.05)} end={L3 + 400} size={84} weight={900} color={AMB}>Know why the list stops</Label>
      <EqSplit x={960} y={330} center size={80} parts={[[T`3`, A(1, 0.4)], [T`+ 3`, A(1, 0.48)], [T`+ 3`, A(1, 0.56)], [T`= 9`, A(1, 0.66)]]} end={L3 + 400} />
      <Chip x={960} y={470} center start={A(1, 0.75)} end={L3 + 400} color={RED} soft size={56}>9 &lt; 10</Chip>
      <SignOff start={A(2, 0.1)} text="Happy counting!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-top': SolTop,
  'sol1-low': SolLow,
  'sol1-total': SolTotal,
  'sol2-cy': Sol2Cy,
  'sol2-total': Sol2Total,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): a heap of 10 coins above three empty cards Ann ≥ Ben ≥ Cy. No answer, no split.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Ties', <span key="u" style={{ color: RED }}>Allowed?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 620 }}>
      <Pile cx={330} cy={250} n={10} scale={1.05} start={-20} />
      <KidRow cx={330} y={330} scale={0.46} start={-20} geAt={-20} />
    </div>
  </ThumbFrame>
);

export type { Scene };
