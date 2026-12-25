import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-ann-tops-ben-candies';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const MET = '#8d9ab3';
const NEU = '#e8eaf1';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
const W = (t: string) => <span>{t}</span>;
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9'-]+/).filter(Boolean);

/** Scene-relative frame of a spoken phrase in line i (word timing from the WAV's voiced segments, words.json). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const tk = toks(phrase);
  let seen = 0;
  for (let k = 0; k + tk.length <= ws.length; k++) {
    if (tk.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frames of a run of spoken words in order (other words in between are skipped); `after` = a phrase to start behind. */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const tk = toks(after);
    for (let k = 0; k + tk.length <= ws.length; k++) {
      if (tk.every((t, j) => ws[k + j][0] === t)) { cur = k + tk.length; break; }
    }
    if (!cur) throw new Error(`after "${after}" not in line ${i} of ${s.id}`);
  }
  return toks(words).map((w) => {
    let k = cur;
    while (k < ws.length && ws[k][0] !== w) k++;
    if (k >= ws.length) throw new Error(`word "${w}" not found in line ${i} of ${s.id}`);
    cur = k + 1;
    return s.lines[i].from + ws[k][1];
  });
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};
/** Value of the last [frame, value] pair at or before f (null before the first). */
const seq = <V,>(f: number, pairs: [number, V][]): V | null => {
  let v: V | null = null;
  for (const [t, x] of pairs) if (f >= t) v = x;
  return v;
};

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
const NAMES = ['Ann', 'Ben', 'Cy'];
const HAIR = ['#f59f0a', '#7b4a2a', '#2b2b2b'];
const KCOL = [GRN, AMB, VIO];
const CW = 300, CH = 270, CG = 30;
const ROW_W = 3 * CW + 2 * CG;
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
const Crown: React.FC = () => (
  <svg width={78} height={52} viewBox="0 0 78 52">
    <path d="M6 46 L2 10 L24 26 L39 4 L54 26 L76 10 L72 46 Z" fill={AMB} stroke="#d98200" strokeWidth={3} strokeLinejoin="round" />
    <circle cx={39} cy={34} r={5} fill="#fff" />
  </svg>
);

type KidVal = string | number | null;
/** The three kid cards. `vals` = what each card shows (null = empty plate); `crown` = the kid ahead (0 Ann, 1 Ben, -1 = tie). */
const KidRow: React.FC<{ cx: number; y: number; scale?: number; start?: number; end?: number; vals?: KidVal[]; crown?: number; lift?: number; crownAt?: number; qAt?: number; lit?: number[] }> = ({
  cx, y, scale = 1, start = 0, end = INF, vals = [null, null, null], crown = 0, lift = 0, crownAt = INF, qAt = INF, lit = [],
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const cp = f >= crownAt ? 1 + 0.35 * Math.sin(Math.PI * Math.min(1, (f - crownAt) / 24)) : 1;
  return (
    <div style={{ position: 'absolute', left: cx - (ROW_W * scale) / 2, top: y, width: ROW_W, height: CH + 60, transformOrigin: '0 0', transform: `scale(${scale})`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      {NAMES.map((n, i) => {
        const v = vals[i];
        const ann = i === 0;
        const top = i === crown;
        const on = top || (lit[i] !== undefined && f >= lit[i]);
        return (
          <div key={n} style={{ position: 'absolute', left: i * (CW + CG), top: 60 - (ann ? lift : 0), width: CW, height: CH, boxSizing: 'border-box', borderRadius: 34, background: top ? (ann ? 'rgba(12,194,129,0.10)' : 'rgba(245,159,10,0.10)') : '#fff', border: `7px solid ${on ? KCOL[i] : '#cfd4e2'}`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            {top && <div style={{ position: 'absolute', top: -46, left: CW / 2 - 39 - 7, transform: `scale(${cp})`, transformOrigin: '50% 100%' }}><Crown /></div>}
            {ann && f >= qAt && <div style={{ position: 'absolute', top: -150, left: 0, width: CW - 14, textAlign: 'center', fontSize: 100, fontWeight: 900, color: VIO, opacity: ease(f, qAt, 10) }}>?</div>}
            {scale >= 0.8 && <div style={{ marginTop: 6, height: 86 }}><Face i={i} /></div>}
            <div style={{ fontSize: scale < 0.8 ? Math.round(50 / scale) : 56, fontWeight: 900, lineHeight: 1.1, marginTop: scale < 0.8 ? 14 : 0 }}>{n}</div>
            <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              {v === null ? (
                <div style={{ width: 72, height: 72, borderRadius: '50%', border: '5px dashed #c5cad8' }} />
              ) : (
                <div style={{ fontSize: scale < 0.8 ? 110 : 88, fontWeight: 900, color: KCOL[i], lineHeight: 1 }}>{v}</div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};

const PILE_ROWS: Record<number, number[]> = { 8: [3, 3, 2], 7: [3, 2, 2] };
/** One pile of n candies (a triangle), centred on (cx, cy). */
const Pile: React.FC<{ cx: number; cy: number; n: number; scale?: number; start?: number; end?: number }> = ({ cx, cy, n, scale = 1, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const D = 58, DX = 66, DY = 54;
  const rows = PILE_ROWS[n];
  const dots: { x: number; y: number }[] = [];
  rows.forEach((cnt, r) => {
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
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number; m4?: number; variant?: boolean }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF, m4 = INF, variant = false }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      {variant ? (
        <>Ann, Ben and Cy share 7 identical candies. A kid may get none. In how many ways can they share the candies so that Ann gets more than Ben?</>
      ) : (
        <>{mk(m1, 'Ann, Ben and Cy')} share {mk(m2, '8 identical candies')}. {mk(m3, 'A kid may get none.')} In how many ways can they share the candies so that {mk(m4, 'Ann gets more than Ben')}?</>
      )}
    </div>
  );
};
const CHOICES = ['10', '20', '25', '40', '45'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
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

// ---------- the case table (solution 1) ----------
const PAIRS: [number, number][][] = [0, 1, 2, 3, 4, 5, 6, 7, 8].map((k) => {
  const n = 8 - k;
  const out: [number, number][] = [];
  for (let a = n; a > n - a; a--) out.push([a, n - a]);
  return out;
});
const TX = 60, TY = 130, RH = 70, C1 = 210, C2 = 260, C3 = 170;
type TRow = { at: number; ways?: number; hot?: number; hl?: [number, number] };
const Table: React.FC<{ rows: (TRow | null)[]; headAt?: number }> = ({ rows, headAt = 0 }) => {
  const f = useCurrentFrame();
  if (f < headAt) return null;
  const W3 = C1 + C2 + C3;
  const head = (x: number, w: number, t: string, c: string) => <div style={{ position: 'absolute', left: x, top: TY, width: w, textAlign: 'center', fontSize: 48, fontWeight: 900, color: c }}>{t}</div>;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, headAt, 10) }}>
      {head(TX, C1, 'Cy gets', VIO)}
      {head(TX + C1, C2, 'Ann + Ben', C.ink)}
      {head(TX + C1 + C2, C3, 'ways', OK)}
      <div style={{ position: 'absolute', left: TX, top: TY + 64, width: W3, height: 5, borderRadius: 3, background: C.line }} />
      {rows.map((r, k) => {
        if (!r || f < r.at) return null;
        const ry = TY + 76 + k * RH;
        const hl = r.hl && f >= r.hl[0] && f < r.hl[1];
        const hot = r.hot !== undefined && f >= r.hot && f < r.hot + 30 ? Math.sin(Math.PI * (f - r.hot) / 30) : 0;
        const cell = (x: number, w: number, c: React.ReactNode) => <div style={{ position: 'absolute', left: x, top: ry, width: w, height: RH - 8, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900 }}>{c}</div>;
        return (
          <div key={k} style={{ opacity: ease(f, r.at, 8) }}>
            <div style={{ position: 'absolute', left: TX, top: ry, width: W3, height: RH - 8, borderRadius: 16, background: hl || hot > 0 ? 'rgba(245,159,10,0.20)' : '#fff', border: `3px solid ${hl || hot > 0 ? AMB : C.line}` }} />
            {cell(TX, C1, <span style={{ color: VIO }}>{k}</span>)}
            {cell(TX + C1, C2, 8 - k)}
            {r.ways !== undefined && f >= r.ways && cell(TX + C1 + C2, C3, <div style={{ background: PAIRS[k].length ? OK : '#d5d9e4', color: PAIRS[k].length ? '#fff' : '#555', borderRadius: 999, minWidth: 90, textAlign: 'center', lineHeight: 1.12, transform: `scale(${pop(f, r.ways)})` }}>{PAIRS[k].length}</div>)}
          </div>
        );
      })}
    </div>
  );
};
const done: TRow = { at: -10, ways: -10 };
const RCX = 1305; // centre of the right-hand area beside the table
/** The splits of one row as chips "a–b", each appearing at its own frame. */
const Splits: React.FC<{ y: number; k: number; starts: number[]; end?: number; label?: boolean; size?: number }> = ({ y, k, starts, end = INF, label = false, size = 52 }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <>
      {label && f >= starts[0] && <div style={{ position: 'absolute', left: 800, top: y + 8, fontSize: 48, fontWeight: 900, color: VIO, opacity: ease(f, starts[0], 8) }}>Cy {k}:</div>}
      {PAIRS[k].map(([a, b], i) => (
        <Chip key={i} x={(label ? 990 : 830) + i * 220} y={y} start={starts[i]} end={end} color={GRN} soft size={size}>{a}–{b}</Chip>
      ))}
    </>
  );
};
/** What the kid cards show while a row's splits are read out. */
const cardsAt = (f: number, list: { k: number; starts: number[] }[]): KidVal[] => {
  let v: KidVal[] = [null, null, null];
  for (const { k, starts } of list) starts.forEach((t, i) => { if (f >= t) v = [PAIRS[k][i][0], PAIRS[k][i][1], k]; });
  return v;
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => (
  <>
    <Pile cx={960} cy={320} n={8} />
    <Chip x={1270} y={240} start={wf(scene, 0, 'candy')} color={AMB} soft size={56}>8 candies</Chip>
    <KidRow cx={960} y={500} crownAt={wf(scene, 0, 'ann')} qAt={wf(scene, 0, 'ann')} />
  </>
);

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const pulses = [wf(scene, 3, 'ten'), wf(scene, 3, 'twenty'), wf(scene, 3, 'twenty-five'), wf(scene, 3, 'forty'), wf(scene, 3, 'forty-five')];
  return (
    <>
      <KidRow cx={960} y={500 - 390 * k} scale={1 - 0.45 * k} />
      <Pile cx={1600} cy={230} n={8} scale={0.6} start={20} />
      <QCard y={330} w={1800} sz={50} m1={wf(scene, 1, 'ann ben')} m2={wf(scene, 1, 'eight identical')} m3={wf(scene, 2, 'may get none')} m4={wf(scene, 2, 'ann gets more')} />
      <ChoiceRow x={120} y={660} size={56} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1800} sz={48} y={120} />
    <ChoiceRow x={60} y={306} size={48} />
    <Label x={100} y={420} center={false} color={C.muted} start={wf(scene, 0, 'the candies')}>What we know</Label>
    <Chip x={100} y={492} start={wf(scene, 0, 'identical')} color={GRN} soft size={50}>Identical candies: only the AMOUNTS matter</Chip>
    <Chip x={100} y={600} start={wf(scene, 1, 'ann')} color={GRN} soft size={56}>Ann &gt; Ben</Chip>
    <Chip x={500} y={602} start={wf(scene, 1, 'tie')} color={AMB} soft size={50}><EqBadge size={50} /> a tie doesn&apos;t count</Chip>
    <Chip x={100} y={712} start={wf(scene, 1, 'cy')} color={VIO} soft size={52}>Cy: any amount</Chip>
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
const SolCy: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L4 = at(scene, 3);
  const pr = sq(scene, 2, 'eight zero seven one six two five three');
  const starts = [pr[0], pr[2], pr[4], pr[6]];
  const row0 = wf(scene, 1, 'none');
  const tie = wf(scene, 3, 'four');
  const ahead = wf(scene, 3, 'after');
  const vals: KidVal[] = f >= tie ? (f >= ahead ? [3, 5, 0] : [4, 4, 0]) : f >= starts[0] ? cardsAt(f, [{ k: 0, starts }]) : [null, null, f >= row0 ? 0 : null];
  return (
    <>
      <Table headAt={wf(scene, 0, 'one case')} rows={[{ at: row0, ways: wf(scene, 2, 'four ways'), hl: [row0, INF] }]} />
      <KidRow cx={RCX} y={100} vals={vals} crown={f >= ahead ? 1 : f >= tie ? -1 : 0} />
      <Chip x={RCX} y={480} center start={wf(scene, 0, 'cy has')} end={at(scene, 1)} color={VIO} soft size={52}>Cy: no rule to follow</Chip>
      <Chip x={RCX} y={480} center start={wf(scene, 1, 'ann needs')} end={at(scene, 2)} color={GRN} soft size={52}>Ann needs the bigger part</Chip>
      <Splits y={480} k={0} starts={starts} />
      <Chip x={830} y={600} start={tie} color={AMB} soft size={52}>4–4 <EqBadge size={50} /> tie</Chip>
      <Strike x={830} y={638} w={270} start={wf(scene, 3, 'tie', 0, 6)} />
      <Chip x={1200} y={600} start={ahead} color={MET} soft size={52}>3–5: Ben ahead</Chip>
    </>
  );
};

const rowsUpTo = (n: number): (TRow | null)[] => Array.from({ length: n }, () => done);

const SolMore: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const words = ['seven zero six one five two four three', 'six zero five one four two', 'five zero four one three two'];
  const groups = [1, 2, 3].map((k, i) => {
    const w = sq(scene, i, words[i], 'left');
    return { k, starts: PAIRS[k].map((_, j) => w[2 * j]), row: wf(scene, i, 'cy gets'), ways: wf(scene, i, i === 0 ? 'four ways' : 'three ways') };
  });
  const rows: (TRow | null)[] = [{ at: -10, ways: -10 }, ...groups.map((g, i) => ({ at: g.row, ways: g.ways, hl: [g.row, i < 2 ? groups[i + 1].row : INF] as [number, number] }))];
  let vals = cardsAt(f, groups);
  for (const g of groups) if (f >= g.row && f < g.starts[0]) vals = [null, null, g.k];
  return (
    <>
      <Table rows={rows} />
      <KidRow cx={RCX} y={100} vals={vals} />
      {groups.map((g, i) => <Splits key={g.k} y={480 + i * 112} k={g.k} starts={g.starts} label />)}
    </>
  );
};

const SolRest: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = sq(scene, 0, 'four zero three one', 'get');
  const b = sq(scene, 0, 'three zero two one', 'they get');
  const s4 = [a[0], a[2]], s5 = [b[0], b[2]];
  const s6 = [wf(scene, 1, 'two and zero')], s7 = [wf(scene, 1, 'one and zero')];
  const r4 = wf(scene, 0, 'give cy'), r5 = wf(scene, 0, 'give cy', 0, 0, 1), r6 = wf(scene, 1, 'give cy'), r7 = wf(scene, 1, 'give cy', 0, 0, 1), r8 = wf(scene, 2, 'cy takes');
  const two = wf(scene, 0, 'two ways'), one = wf(scene, 1, 'one way'), z = wf(scene, 2, 'zero ways');
  const tie = wf(scene, 2, 'tie');
  const rows: (TRow | null)[] = [...rowsUpTo(4),
    { at: r4, ways: two, hl: [r4, r5] }, { at: r5, ways: two, hl: [r5, r6] },
    { at: r6, ways: one, hl: [r6, r7] }, { at: r7, ways: one, hl: [r7, r8] }, { at: r8, ways: z, hl: [r8, INF] }];
  let vals = cardsAt(f, [{ k: 4, starts: s4 }, { k: 5, starts: s5 }, { k: 6, starts: s6 }, { k: 7, starts: s7 }]);
  for (const [k, row, first] of [[4, r4, s4[0]], [5, r5, s5[0]], [6, r6, s6[0]], [7, r7, s7[0]]]) if (f >= row && f < first) vals = [null, null, k];
  if (f >= r8) vals = f >= tie ? [0, 0, 8] : [null, null, 8];
  return (
    <>
      <Table rows={rows} />
      <KidRow cx={RCX} y={100} vals={vals} crown={f >= tie ? -1 : 0} />
      <Splits size={48} y={455} k={4} starts={s4} label />
      <Splits size={48} y={548} k={5} starts={s5} label />
      <Splits size={48} y={641} k={6} starts={s6} label />
      <Splits size={48} y={734} k={7} starts={s7} label />
      <Label x={1290} y={742} center={false} color={VIO} weight={900} start={r8}>Cy 8:</Label>
      <Chip x={1450} y={734} start={tie} color={AMB} soft size={48}>0–0 <EqBadge size={50} /> tie</Chip>
    </>
  );
};

const SolTotal: SceneComponent = ({ scene }) => {
  const ws = sq(scene, 0, 'four four three three two two one one zero', 'cases');
  const rows: TRow[] = PAIRS.map((_, k) => ({ at: -10, ways: -10, hot: ws[k] }));
  const s20 = wf(scene, 1, 'twenty');
  const end = lineEnd(scene, 1);
  return (
    <>
      <Table rows={rows} />
      <Label x={RCX} y={160} size={56} color={C.muted} start={0}>Add the ways</Label>
      <EqSplit x={RCX} y={270} center size={64} parts={PAIRS.map((p, k) => [k === 0 ? `${p.length}` : `{+}\\:${p.length}`, ws[k]] as Part)} />
      <EqSplit x={RCX - 190} y={450} center size={120} parts={[[T`= 20`, s20]]} lastColor={OK} />
      <ChoiceRow x={800} y={750} size={48} greenAt={s20} />
      <Confetti x={RCX + 210} y={540} start={end} seed={20} />
      <Badge x={RCX + 210} y={540} value="20" start={end} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: one dot per way ----------
const DX = 74, DY = 72, DD = 56;
type DotLook = { c: string; s?: number; hollow?: boolean; ring?: boolean };
/** Triangle of dots: row k = Cy's amount (0 at the top), position in the row = Ann's amount. Each row is centred, so ties sit on the middle line. */
const Tri: React.FC<{ n: number; cx: number; y: number; starts: (k: number, a: number) => number; look?: (k: number, a: number, f: number) => DotLook; labelAt?: (k: number) => number; counts?: boolean }> = ({ n, cx, y, starts, look, labelAt = () => 0, counts = true }) => {
  const f = useCurrentFrame();
  return (
    <>
      {Array.from({ length: n + 1 }, (_, k) => {
        const len = n - k + 1;
        const ry = y + k * DY;
        return (
          <div key={k}>
            {f >= labelAt(k) && <div style={{ position: 'absolute', left: 40, top: ry - 33, width: 150, textAlign: 'right', fontSize: 48, fontWeight: 900, color: VIO, opacity: ease(f, labelAt(k), 8) }}>Cy {k}</div>}
            {Array.from({ length: len }, (_, a) => {
              const t = starts(k, a);
              if (f < t) return null;
              const l = look ? look(k, a, f) : { c: VIO };
              const x = cx + (a - (len - 1) / 2) * DX;
              return (
                <div key={a} style={{ position: 'absolute', left: x - DD / 2, top: ry - DD / 2, width: DD, height: DD, borderRadius: '50%', boxSizing: 'border-box', background: l.hollow ? '#fff' : l.c, border: l.hollow ? `6px solid ${l.c}` : 'none', boxShadow: l.ring ? `0 0 0 8px ${C.ink}` : '0 3px 8px rgba(30,40,80,0.18)', transform: `scale(${Math.min(1.2, pop(f, t)) * (l.s ?? 1)})`, opacity: ease(f, t, 6) }} />
              );
            })}
            {counts && f >= starts(k, len - 1) + 6 && <div style={{ position: 'absolute', left: cx + ((len - 1) / 2) * DX + 48, top: ry - 33, fontSize: 48, fontWeight: 900, color: C.ink, opacity: ease(f, starts(k, len - 1) + 6, 8) }}>{len}</div>}
          </div>
        );
      })}
    </>
  );
};
const TCX = 540, TY0 = 190;
const RX2 = 1420;

const Sol2All: SceneComponent = ({ scene }) => {
  const r0a = wf(scene, 1, 'from zero'), r0b = wf(scene, 1, 'to eight', 1);
  const r1 = wf(scene, 2, 'eight ways');
  const rest0 = wf(scene, 2, 'each extra'), rest1 = wf(scene, 2, 'fewer');
  const rowAt = (k: number) => (k === 1 ? r1 : Math.round(rest0 + ((rest1 - rest0) * (k - 2)) / 6));
  const starts = (k: number, a: number) => (k === 0 ? Math.round(r0a + ((r0b - r0a) * a) / 8) : rowAt(k) + a);
  const s = sq(scene, 3, 'nine eight seven one forty-five');
  return (
    <>
      <Tri n={8} cx={TCX} y={TY0} starts={starts} labelAt={(k) => (k === 0 ? wf(scene, 1, 'if cy') : rowAt(k))} />
      <Chip x={RX2} y={170} center start={wf(scene, 0, 'no rule')} color={VIO} size={60}>No rule at all</Chip>
      <Chip x={RX2} y={300} center start={wf(scene, 0, 'no rule', 0, 12)} color={VIO} soft size={52}>one dot = one way</Chip>
      <Chip x={RX2} y={420} center start={wf(scene, 1, 'ann can')} color={GRN} soft size={52}>Across: Ann gets 0, 1, 2…</Chip>
      <EqSplit x={RX2} y={560} center size={72} parts={[[T`9`, s[0]], [T`{+}\:8`, s[1]], [T`{+}\:7`, s[2]], [T`{+}\:\cdots`, wf(scene, 3, 'all the way')], [T`{+}\:1`, s[3]]]} />
      <EqSplit x={RX2} y={680} center size={110} parts={[[T`= 45`, s[4]]]} lastColor={OK} />
    </>
  );
};

/** Card "Ann a · Ben b · Cy c". */
const Split3: React.FC<{ x: number; y: number; v: [number, number, number]; start: number; end?: number }> = ({ x, y, v, start, end = INF }) => (
  <Chip x={x} y={y} center start={start} end={end} color={v[0] > v[1] ? GRN : MET} soft size={52}>
    <span style={{ color: GRN }}>Ann {v[0]}</span><span style={{ color: '#b97400' }}>Ben {v[1]}</span><span style={{ color: VIO }}>Cy {v[2]}</span>
  </Chip>
);

const Sol2Swap: SceneComponent = ({ scene }) => {
  const tw = sq(scene, 0, 'zero one two three four', 'have');
  const minus = wf(scene, 1, 'minus');
  const annW = wf(scene, 2, 'ann'), benW = wf(scene, 2, 'ben');
  const swap = wf(scene, 2, 'swap');
  const L4 = at(scene, 3);
  const look = (k: number, a: number, f: number): DotLook => {
    const b = 8 - k - a;
    if (a === b) {
      const t = tw[a];
      if (f >= minus) return { c: AMB, hollow: true };
      if (f < t) return { c: VIO };
      return { c: AMB, s: 1 + 0.35 * Math.sin(Math.PI * Math.min(1, (f - t) / 20)) };
    }
    const ring = f >= swap && f < L4 && k === 1 && (a === 5 || a === 2);
    if (a > b && f >= annW) return { c: GRN, ring };
    if (a < b && f >= benW) return { c: '#9aa2b4', ring };
    return { c: VIO };
  };
  const t40 = wf(scene, 1, 'forty', 0, 0, 0);
  const half = wf(scene, 3, 'half'), twenty = wf(scene, 3, 'twenty'), match = wf(scene, 3, 'matches');
  const L5 = at(scene, 4);
  return (
    <>
      <Tri n={8} cx={TCX} y={TY0} starts={() => -20} look={look} counts={false} labelAt={() => -20} />
      <Chip x={RX2} y={130} center start={tw[0]} color={AMB} soft size={52}><EqBadge size={48} /> ties: Ann = Ben</Chip>
      <EqSplit x={RX2} y={240} center size={66} parts={[[W('5 ties'), wf(scene, 1, 'five ties')]]} />
      <EqSplit x={RX2} y={320} center size={72} parts={[[T`45 - 5`, wf(scene, 1, 'forty-five')], [T`= 40`, wf(scene, 1, 'leaves', 0, 8)]]} lastColor={GRN} />
      <Split3 x={RX2} y={430} v={[5, 2, 1]} start={swap} />
      <Label x={RX2} y={524} size={48} color={C.muted} start={swap + 10}>⇅ swap Ann and Ben</Label>
      <Split3 x={RX2} y={596} v={[2, 5, 1]} start={wf(scene, 2, 'becomes')} />
      <EqSplit x={RX2} y={710} center size={84} parts={[[T`40 \div 2`, half], [T`= 20`, twenty], [W('✓'), match]]} lastColor={OK} />
      <Win from={L5}>
        <div style={{ position: 'absolute', left: 990, top: 110, width: 880, height: 750, background: C.bg }} />
        <Chip x={RX2} y={270} center start={L5} color={VIO} size={64}>When to use it</Chip>
        <Chip x={RX2} y={420} center start={wf(scene, 4, 'you can')} color={GRN} soft size={52}>You can swap two people…</Chip>
        <Chip x={RX2} y={540} center start={wf(scene, 4, 'nothing else')} color={GRN} soft size={52}>…and nothing else changes</Chip>
      </Win>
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
      <div style={{ position: 'absolute', left: x, top: y, width: 870, height: 348, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }} />
      <div style={{ position: 'absolute', left: x + 34, top: y + 8, fontSize: 80, fontWeight: 900, color: RED }}>{value}</div>
      {children}
    </div>
  );
};

const LISTS = ['8 0 0', '7 1 0', '6 2 0', '5 3 0', '4 4 0', '6 1 1', '5 2 1', '4 3 1', '4 2 2', '3 3 2'];
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const P: [number, number][] = [[60, 122], [990, 122], [60, 490], [990, 490]];
  const row = (c: number, k: number): [number, number] => [P[c][0] + 34, P[c][1] + 100 + k * 74];
  const list = wf(scene, 3, 'listing'), five = wf(scene, 3, 'five');
  const one = wf(scene, 4, 'ann five'), other = wf(scene, 4, 'ann five', 0, 0, 1);
  return (
    <>
      <Win to={L(4)}>
        <TrapCard x={P[0][0]} y={P[0][1]} value="45" from={0} to={L(1)}>
          <EqSplit x={row(0, 0)[0]} y={row(0, 0)[1]} size={58} parts={[[W('no rule for Ann'), wf(scene, 0, 'no rule')]]} />
          <EqSplit x={row(0, 1)[0]} y={row(0, 1)[1]} size={58} parts={[[W('every way to share 8'), wf(scene, 0, 'every way')]]} />
        </TrapCard>
        <TrapCard x={P[1][0]} y={P[1][1]} value="40" from={L(1)} to={L(2)}>
          <EqSplit x={row(1, 0)[0]} y={row(1, 0)[1]} size={62} parts={[[T`45 - 5 = 40`, wf(scene, 1, 'ties')]]} />
          <EqSplit x={row(1, 1)[0]} y={row(1, 1)[1]} size={58} parts={[[W('stopping here'), wf(scene, 1, 'stopping')]]} />
          <Chip x={row(1, 2)[0]} y={row(1, 2)[1] - 4} start={wf(scene, 1, 'ben wins')} color={RED} size={52}>Ben wins half of them</Chip>
        </TrapCard>
        <TrapCard x={P[2][0]} y={P[2][1]} value="25" from={L(2)} to={L(3)}>
          <EqSplit x={row(2, 0)[0]} y={row(2, 0)[1]} size={58} parts={[[W('ties left in:'), wf(scene, 2, 'letting')]]} />
          <EqSplit x={row(2, 1)[0]} y={row(2, 1)[1]} size={66} parts={[[T`20`, wf(scene, 2, 'twenty plus')], [T`{+}\:5`, wf(scene, 2, 'plus five')]]} />
          <Strike x={row(2, 1)[0] - 6} y={row(2, 1)[1] + 40} w={240} start={wf(scene, 2, 'but')} />
          <Chip x={row(2, 1)[0] + 330} y={row(2, 1)[1]} start={wf(scene, 2, 'not more')} color={RED} size={56} rot={-4}>tie ≠ more</Chip>
        </TrapCard>
        <TrapCard x={P[3][0]} y={P[3][1]} value="10" from={L(3)} to={INF}>
          <Chip x={P[3][0] + 220} y={P[3][1] + 14} start={wf(scene, 3, 'no names')} color={RED} soft size={48}>no names</Chip>
          {LISTS.map((t, i) => (
            <Label key={t} x={P[3][0] + 30 + (i % 5) * 166} y={P[3][1] + 140 + Math.floor(i / 5) * 90} center={false} size={52} color={t === '5 2 1' && f >= five ? VIO : C.ink} start={list + i * 4}>
              <span style={{ background: t === '5 2 1' && f >= five ? 'rgba(123,97,255,0.18)' : 'transparent', borderRadius: 14, padding: '0 10px' }}>{t}</span>
            </Label>
          ))}
        </TrapCard>
      </Win>
      <Win from={L(4)}>
        <Label x={960} y={105} size={64} weight={900} start={L(4)}>Names matter!</Label>
        <KidRow cx={960} y={200} scale={0.72} start={one} vals={[5, 2, 1]} />
        <KidRow cx={960} y={490} scale={0.72} start={other} vals={[5, 1, 2]} />
        <Chip x={1600} y={470} center start={wf(scene, 4, 'another')} color={OK} size={52}>2 ways!</Chip>
      </Win>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Label x={960} y={105} size={62} weight={900} start={at(scene, 1)}>How many ways?</Label>
    <Label x={960} y={190} size={60} color={GRN} start={wf(scene, 1, 'ann')}>Ann &gt; Ben</Label>
    <Pile cx={960} cy={420} n={7} />
    <Chip x={1260} y={330} start={wf(scene, 0, 'seven')} color={AMB} soft size={56}>7 candies</Chip>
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
  const rowW = sq(scene, 0, 'eight seven six one', 'ways');
  const down = wf(scene, 0, 'all the way down');
  const one = rowW[3];
  const rowAt = (k: number) => (k < 3 ? rowW[k] : Math.round(down + ((one - down) * (k - 3)) / 4));
  const tw = sq(scene, 1, 'zero one two three', 'have');
  const halves = wf(scene, 2, 'ann is');
  const look = (k: number, a: number, f: number): DotLook => {
    const b = 7 - k - a;
    if (a === b) {
      const t = tw[a];
      if (f >= wf(scene, 2, 'minus')) return { c: AMB, hollow: true };
      return f < t ? { c: VIO } : { c: AMB, s: 1 + 0.35 * Math.sin(Math.PI * Math.min(1, (f - t) / 20)) };
    }
    if (f >= halves) return { c: a > b ? GRN : '#9aa2b4' };
    return { c: VIO };
  };
  const makes = wf(scene, 2, 'makes');
  const s16 = wf(scene, 3, 'sixteen');
  const cases = sq(scene, 4, 'four three three two two one one zero', 'way');
  const end = lineEnd(scene, 3);
  return (
    <>
      <Tri n={7} cx={TCX} y={TY0 + 40} starts={(k, a) => rowAt(k) + a} look={look} labelAt={rowAt} />
      <EqSplit x={1000} y={130} size={60} parts={[[T`8`, rowW[0]], [T`{+}\:7`, rowW[1]], [T`{+}\:6`, rowW[2]], [T`{+}\:\cdots`, down], [T`{+}\:1`, one], [T`= 36`, wf(scene, 0, 'thirty-six')]]} />
      <Chip x={1000} y={250} start={wf(scene, 1, 'four ties')} color={AMB} soft size={52}><EqBadge size={48} /> 4 ties</Chip>
      <EqSplit x={1000} y={370} size={70} parts={[[T`36 - 4`, at(scene, 2)], [T`= 32`, wf(scene, 2, 'thirty-two')]]} lastColor={GRN} />
      <EqSplit x={1000} y={490} size={80} end={s16} parts={[[T`32 \div 2 = \,?`, makes]]} />
      <EqSplit x={1000} y={490} size={80} parts={[[T`32 \div 2 =`, s16], [T`16`, s16]]} lastColor={OK} />
      <Label x={800} y={640} center={false} color={VIO} start={wf(scene, 4, 'check')}>Case by case, Cy 0 to 7:</Label>
      <EqSplit x={800} y={710} size={56} parts={[...[4, 3, 3, 2, 2, 1, 1, 0].map((v, i) => [i === 0 ? `${v}` : `{+}\\:${v}`, cases[i]] as Part), [T`= 16`, wf(scene, 4, 'matches')] as Part, [W('✓'), wf(scene, 4, 'matches', 0, 6)] as Part]} />
      <Confetti x={1720} y={470} start={end} seed={16} />
      <Badge x={1720} y={470} value="16" start={end} />
      <Chime start={end} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  return (
    <>
      <Label x={960} y={160} size={72} weight={900} color={GRN} start={0} end={L2}>The big idea</Label>
      <Chip x={960} y={320} center start={wf(scene, 0, 'count every')} end={L2} color={VIO} soft size={60}>1. count every way</Chip>
      <Chip x={960} y={460} center start={wf(scene, 0, 'take out')} end={L2} color={AMB} soft size={60}>2. take out the ties</Chip>
      <Chip x={960} y={600} center start={wf(scene, 0, 'then split')} end={L2} color={GRN} soft size={60}>3. split the rest in half</Chip>
      <Win from={L2} to={L3 + 400}>
        <Label x={960} y={130} size={72} weight={900} color={GRN} start={L2}>Why it&apos;s fair</Label>
        <KidRow cx={960} y={230} scale={0.72} start={L2} vals={[5, 2, 1]} />
        <Label x={960} y={495} color={C.muted} start={wf(scene, 1, 'swapped')}>⇅ swap Ann and Ben</Label>
        <KidRow cx={960} y={550} scale={0.72} start={wf(scene, 1, 'into')} vals={[2, 5, 1]} crown={1} />
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="Happy sharing!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-cy': SolCy,
  'sol1-more': SolMore,
  'sol1-rest': SolRest,
  'sol1-total': SolTotal,
  'sol2-all': Sol2All,
  'sol2-swap': Sol2Swap,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): Ann and Ben big with a "?" between them, Cy smaller, a pile of 8. No answer, no split.
const ThumbKid: React.FC<{ i: number; x: number; y: number; s: number }> = ({ i, x, y, s }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: 250, height: 250, boxSizing: 'border-box', transform: `scale(${s})`, transformOrigin: '0 0', borderRadius: 34, background: '#fff', border: `8px solid ${KCOL[i]}`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
    {i === 0 && <div style={{ position: 'absolute', top: -48, left: 78 }}><Crown /></div>}
    <div style={{ transform: 'scale(1.4)', margin: 16 }}><Face i={i} /></div>
    <div style={{ fontSize: 68, fontWeight: 900 }}>{NAMES[i]}</div>
  </div>
);
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Who Gets', <span key="u" style={{ color: RED }}>More?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 620 }}>
      <Pile cx={330} cy={140} n={8} scale={1.2} start={-20} />
      <ThumbKid i={0} x={0} y={230} s={1} />
      <ThumbKid i={1} x={410} y={230} s={1} />
      <div style={{ position: 'absolute', left: 250, top: 260, width: 160, textAlign: 'center', fontSize: 170, fontWeight: 900, color: VIO }}>?</div>
      <ThumbKid i={2} x={245} y={490} s={0.68} />
    </div>
  </ThumbFrame>
);

export type { Scene };
void interpolate;
void clamp;
