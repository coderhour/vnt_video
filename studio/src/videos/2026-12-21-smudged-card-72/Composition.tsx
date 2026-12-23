import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-21-smudged-card-72';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const VT = 'rgba(123, 97, 255, 0.16)';
const AMB = C.amber;
const RED = C.red;
const CREAM = '#fdf8ee';
const BROWN = '139, 90, 43';

type SC = SceneComponent;
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`] ?? [];

/** Scene-relative frame of a spoken phrase (lower-case words, space separated) in line i; the line start if not found. */
const wf = (s: Scene, i: number, phrase: string, nth = 0): number => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/\s+/);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k][1];
    }
  }
  return s.lines[i].from;
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  const l = s.lines[i];
  return Math.min(l.from + l.frames - 4, l.from + (ws.length ? ws[ws.length - 1][1] : 0) + 14);
};

const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
const A_ = vc('A');
const B_ = vc('B');
const C_ = vc('C');
const V: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ color: VIO, fontStyle: 'italic', fontWeight: 900 }}>{children}</span>;
const tx = (s: string) => <span>{s}</span>;

// ---------- small building blocks ----------
type PartDef = [React.ReactNode, number];
/** Parts on one baseline, each fading in at its own frame (a string is KaTeX, a node is shown as is). */
const Parts: React.FC<{ x: number; y: number; parts: PartDef[]; size?: number; center?: boolean; color?: string; end?: number; gap?: number; wrap?: number }> = ({
  x, y, parts, size = 56, center = false, color = C.ink, end = INF, gap = 14, wrap,
}) => {
  const f = useCurrentFrame();
  const first = Math.min(...parts.map((p) => p[1]));
  if (f < first - 1 || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: wrap, transform: center ? 'translateX(-50%)' : undefined, display: 'flex', flexWrap: wrap ? 'wrap' : 'nowrap', gap: `4px ${gap}px`, alignItems: 'center', whiteSpace: 'nowrap', fontSize: Math.max(48, size * 0.9), fontWeight: 800, color, lineHeight: 1.25, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([n, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          {typeof n === 'string' ? <Tex tex={n} size={Math.max(56, size)} color={color} /> : n}
        </span>
      ))}
    </div>
  );
};

const pill = (txt: React.ReactNode, col: string, solid = false, size = 56) => (
  <span style={{ display: 'inline-block', background: solid ? col : '#fff', color: solid ? '#fff' : col, border: `4px solid ${col}`, borderRadius: 999, padding: '4px 26px', fontWeight: 900, fontSize: size, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>{txt}</span>
);

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 52, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Box: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color: string; fill?: string; alpha?: number }> = ({ x, y, w, h, start, end = INF, color, fill = '#fff', alpha = 1 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: fill, border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) * alpha }} />;
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
};

/** A group that fades in at `from` and out at `to`; `dim` fades it to that opacity from `dimAt`. */
const Win: React.FC<{ from?: number; to?: number; dimAt?: number; dim?: number; children: React.ReactNode }> = ({ from = 0, to = INF, dimAt = INF, dim = 0.3, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8)) * (1 - ease(f, dimAt, 10) * (1 - dim));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Tick: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={20} layout="none">
    <Audio src={TICK} volume={0.15} />
  </Sequence>
);

const NumBadge: React.FC<{ x: number; y: number; w: number; h: number; value: string; label: string; start: number }> = ({ x, y, w, h, value, label, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: 44, background: OK, color: '#fff', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, start)})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)', fontWeight: 900, lineHeight: 1 }}>
      <div style={{ fontSize: 150 }}>{value}</div>
      <div style={{ fontSize: 60 }}>{label}</div>
    </div>
  );
};

const CheckRow: React.FC<{ x: number; y: number; start: number; end?: number; children: React.ReactNode }> = ({ x, y, start, end = INF, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 20, fontSize: 52, fontWeight: 800, whiteSpace: 'nowrap', opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start) }}>
      <svg width={60} height={60} viewBox="0 0 54 54">
        <circle cx={27} cy={27} r={27} fill={OK} />
        <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      {children}
    </div>
  );
};

// ---------- the coffee-stained library card ----------
type Pose = { cx: number; top: number; scale: number };
const SMALL: Pose = { cx: 336, top: 118, scale: 0.55 };
const TW = 120, TH = 150, TG = 10, TX0 = 36, TY0 = 78;
type OvT = [string, number, number?];
type CardProps = Pose & {
  from?: Pose; moveAt?: number; moveDur?: number;
  tiles?: string[]; tileStart?: number[];
  blot?: number[]; badge?: number; pulse?: number[]; marks?: number[];
  over?: Record<number, OvT | OvT[]>;
  dim?: [number, number[]]; group?: [number, number, number, number?]; hot?: [number, number][];
  cup?: boolean;
};
const LibCard: React.FC<CardProps> = (p) => {
  const f = useCurrentFrame();
  const { tiles = ['1', 'A', '2', 'B', '3', 'C'], tileStart = [], blot = [-99, -99, -99], badge = -99, pulse = [], marks = [], over = {}, hot = [], moveAt = 0, moveDur = 18 } = p;
  const m = p.from ? ease(f, moveAt, moveDur) : 1;
  const lerp = (a: number, b: number) => a + (b - a) * m;
  const cx = p.from ? lerp(p.from.cx, p.cx) : p.cx;
  const top = p.from ? lerp(p.from.top, p.top) : p.top;
  const sc = p.from ? lerp(p.from.scale, p.scale) : p.scale;
  const tx0 = (i: number) => TX0 + i * (TW + TG);
  const letterIdx = [1, 3, 5];
  const bp = f >= badge ? pop(f, badge) : 0;
  const pl = pulse.reduce((a, s) => a + Math.sin(Math.PI * Math.min(1, Math.max(0, (f - s) / 22))), 0) * 0.14;
  const cupP = ease(f, 0, 12);
  const ovOf = (i: number): OvT | undefined => {
    const l = over[i];
    if (!l) return undefined;
    const arr = (Array.isArray(l[0]) ? l : [l]) as OvT[];
    return arr.find((o) => f >= o[1] && f < (o[2] ?? INF));
  };
  return (
    <div style={{ position: 'absolute', left: cx - 520, top, width: 1040, height: 300, transformOrigin: '50% 0', transform: `scale(${sc})` }}>
      <div style={{ position: 'absolute', left: 0, top: 0, width: 1000, height: 300, boxSizing: 'border-box', background: CREAM, border: '6px solid #d9cfb8', borderRadius: 30, boxShadow: '0 10px 30px rgba(60,40,10,0.14)' }}>
        {sc >= 0.8 && <div style={{ position: 'absolute', left: TX0, top: 12, fontSize: 48, fontWeight: 900, letterSpacing: 8, color: '#a99a78' }}>LIBRARY</div>}
        <div style={{ position: 'absolute', left: TX0, top: 244, width: 770, height: 36, background: 'repeating-linear-gradient(90deg,#4a4a4a 0 3px,transparent 3px 8px,#4a4a4a 8px 12px,transparent 12px 15px,#4a4a4a 15px 16px,transparent 16px 24px)', opacity: 0.55 }} />
      </div>
      {tiles.map((t, i) => {
        const letter = /[A-Z]/.test(t);
        const shown = f >= (tileStart[i] ?? -99);
        const h = hot.find(([k, s]) => k === i && f >= s);
        const dimmed = p.dim && f >= p.dim[0] && p.dim[1].includes(i);
        const ov = ovOf(i);
        const ovOn = !!ov;
        return (
          <div key={i} style={{ position: 'absolute', left: tx0(i), top: TY0, width: TW, height: TH, boxSizing: 'border-box', borderRadius: 22,
            background: !shown ? 'transparent' : ovOn ? '#fff3d6' : letter ? '#efeaff' : '#fff',
            border: `6px solid ${!shown ? '#e3dcc8' : h || ovOn ? AMB : letter ? VIO : '#d9cfb8'}`, opacity: dimmed ? 0.28 : 1 }} />
        );
      })}
      {letterIdx.map((ti, k) => {
        const s = blot[k];
        if (f < s) return null;
        const q = pop(f, s);
        const cxb = tx0(ti) + TW / 2;
        return (
          <div key={k} style={{ position: 'absolute', left: cxb - 88, top: TY0 + TH / 2 - 88, width: 176, height: 176, borderRadius: '50%', boxSizing: 'border-box', transform: `scale(${q})`, opacity: Math.min(1, ease(f, s, 5)),
            background: `radial-gradient(circle, rgba(${BROWN},0.30) 0 55%, rgba(${BROWN},0.42) 70%, rgba(${BROWN},0.0) 72%)`, border: `7px solid rgba(${BROWN},0.38)` }} />
        );
      })}
      {tiles.map((t, i) => {
        const letter = /[A-Z]/.test(t);
        const shown = f >= (tileStart[i] ?? -99);
        const dimmed = p.dim && f >= p.dim[0] && p.dim[1].includes(i);
        const ov = ovOf(i);
        const ovOn = !!ov;
        const mk = marks[letterIdx.indexOf(i)];
        const txt = ov ? ov[0] : t;
        if (!shown) return null;
        return (
          <div key={i} style={{ position: 'absolute', left: tx0(i), top: TY0, width: TW, height: TH, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 104, fontWeight: 900, lineHeight: 1,
            color: ovOn ? C.ink : letter ? VIO : C.ink, fontStyle: letter && !ovOn ? 'italic' : 'normal', opacity: (dimmed ? 0.28 : 1) * (mk !== undefined && f >= mk ? 0 : 1) }}>
            {txt}
          </div>
        );
      })}
      {marks.map((s, k) => {
        if (f < s) return null;
        return (
          <div key={k} style={{ position: 'absolute', left: tx0(letterIdx[k]), top: TY0 - 6, width: TW, height: TH, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 130, fontWeight: 900, color: VIO, transform: `scale(${pop(f, s)})` }}>?</div>
        );
      })}
      {p.group && f >= p.group[2] && f < (p.group[3] ?? INF) && (
        <div style={{ position: 'absolute', left: tx0(p.group[0]) - 12, top: TY0 - 12, width: (p.group[1] - p.group[0]) * (TW + TG) + TW + 24, height: TH + 24, boxSizing: 'border-box', border: `7px solid ${AMB}`, borderRadius: 28, opacity: ease(f, p.group[2], 8) }} />
      )}
      {f >= badge && (
        <div style={{ position: 'absolute', left: 812, top: 94, width: 218, height: 112, borderRadius: 56, background: VIO, color: '#fff', fontSize: 90, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap', transform: `scale(${bp * (1 + pl)})`, boxShadow: '0 8px 20px rgba(80,60,200,0.35)' }}>÷ 72</div>
      )}
      {p.cup && f < 28 && (
        <div style={{ position: 'absolute', left: 520, top: -150 + cupP * 40, width: 120, height: 104, transformOrigin: '30% 70%', transform: `rotate(${12 + cupP * 118}deg)`, opacity: 1 - ease(f, 14, 12) }}>
          <div style={{ position: 'absolute', inset: 0, background: '#fff', border: '7px solid #bdb5a3', borderRadius: '8px 8px 46px 46px', boxSizing: 'border-box', overflow: 'hidden' }}>
            <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 28, background: '#6b4423' }} />
          </div>
          <div style={{ position: 'absolute', right: -36, top: 18, width: 40, height: 50, border: '8px solid #bdb5a3', borderLeft: 'none', borderRadius: '0 30px 30px 0', boxSizing: 'border-box' }} />
        </div>
      )}
    </div>
  );
};

// ---------- the question card and the five value chips (no A-E letters: A, B, C are the puzzle's digits) ----------
const NUM = T`\underline{1}\,\underline{${A_}}\,\underline{2}\,\underline{${B_}}\,\underline{3}\,\underline{${C_}}`;
const INFV = 1e9;
const mk = (on: number, children: React.ReactNode) => (on >= INFV ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x: number; y: number; w: number; sz: number; m1?: number; m3?: number }> = ({ x, y, w, sz, m1 = INFV, m3 = INFV }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      In the {mk(m1, <>six-digit number <Tex tex={NUM} size={sz + 2} /></>)}, <V>A</V>, <V>B</V> and <V>C</V> are digits. How many such numbers are {mk(m3, 'divisible by 72')}?
    </div>
  );
};
const CH = ['5', '8', '10', '11', '12'];
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; pulses?: number[]; lit?: boolean; greenAt?: number; start?: number; gap?: number; pad?: number }> = ({ x, y, size = 52, pulses = [], lit = false, greenAt = INF, start = 0, gap = 18, pad = 24 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap, whiteSpace: 'nowrap', ...fadeUp(f, start, 8) }}>
      {CH.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const on = lit || (pulses[i] !== undefined && f >= pulses[i]);
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: `6px ${pad}px`, fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', opacity: on || green ? 1 : 0.5, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- the row table (solution 1): one row per B ----------
const COLS = { B: { x: 700, w: 110 }, C: { x: 810, w: 110 }, F: { x: 920, w: 370 }, A: { x: 1290, w: 120 }, N: { x: 1410, w: 330 } } as const;
type ColKey = keyof typeof COLS;
const ROW0 = 192, RH = 62;
const FV = [8, 13, 10, 15, 12, 17, 14, 19, 16, 21];
const AV = [1, 5, 8, 3, 6, 1, 4, 8, 2, 6];
const NV = ['112032', '152136', '182232', '132336', '162432', '112536', '142632', '182736', '122832', '162936'];
const NONE = Array.from({ length: 10 }, () => -99);
const Tbl: React.FC<{ hdr: Partial<Record<ColKey, number>>; cells: Partial<Record<ColKey, number[]>>; tint: number[]; hl?: [number, number, number?][]; glow?: number; scan?: [number, number]; box?: number; brk?: number }> = ({
  hdr, cells, tint, hl, glow = INF, scan, box, brk,
}) => {
  const f = useCurrentFrame();
  const keys = Object.keys(COLS) as ColKey[];
  const right = Math.max(...keys.map((k) => (hdr[k] === undefined ? 0 : ease(f, hdr[k] as number, 10) * (COLS[k].x + COLS[k].w - 690))));
  const rowY = (i: number) => ROW0 + RH * i;
  return (
    <>
      {tint.map((s, i) => f >= s && (
        <div key={`t${i}`} style={{ position: 'absolute', left: 690, top: rowY(i), width: right + 4, height: RH - 4, borderRadius: 14, background: i % 2 === 0 ? 'rgba(12,194,129,0.14)' : 'rgba(123,97,255,0.14)', opacity: ease(f, s, 8) }} />
      ))}
      {keys.map((k) => hdr[k] !== undefined && f >= (hdr[k] as number) && (
        <div key={`h${k}`} style={{ position: 'absolute', left: COLS[k].x, top: 124, width: COLS[k].w, height: 60, textAlign: 'center', fontSize: 48, fontWeight: 900, lineHeight: '60px', whiteSpace: 'nowrap', color: k === 'B' || k === 'C' || k === 'A' ? VIO : C.ink, fontStyle: k === 'B' || k === 'C' || k === 'A' ? 'italic' : 'normal', opacity: ease(f, hdr[k] as number, 8) }}>
          {k === 'F' ? <span>6 + <V>B</V> + <V>C</V></span> : k === 'N' ? 'number' : k}
        </div>
      ))}
      {keys.map((k) => (cells[k] ?? []).map((s, i) => {
        if (f < s) return null;
        const val = k === 'B' ? String(i) : k === 'C' ? String(i % 2 === 0 ? 2 : 6) : k === 'F' ? String(FV[i]) : k === 'A' ? String(AV[i]) : NV[i];
        const g = k === 'N' && f >= glow + i * 2;
        return (
          <div key={`${k}${i}`} style={{ position: 'absolute', left: COLS[k].x, top: rowY(i), width: COLS[k].w, height: RH - 4, textAlign: 'center', fontSize: 52, fontWeight: 900, lineHeight: `${RH - 4}px`, whiteSpace: 'nowrap', color: g ? OK : C.ink, opacity: ease(f, s, 8), transform: `scale(${g ? 1 + 0.08 * Math.sin(Math.PI * Math.min(1, (f - glow - i * 2) / 14)) : 1})` }}>
            {val}
          </div>
        );
      }))}
      {(hl ?? []).map((h, k) => f >= h[1] && f < (h[2] ?? INF) && (
        <div key={`hl${k}`} style={{ position: 'absolute', left: 686, top: rowY(h[0]) - 3, width: right + 12, height: RH + 2, boxSizing: 'border-box', border: `5px solid ${AMB}`, borderRadius: 16, opacity: ease(f, h[1], 6) }} />
      ))}
      {scan && f >= scan[0] && f < scan[0] + scan[1] + 12 && (
        <div style={{ position: 'absolute', left: COLS.F.x, top: ROW0 + (RH * 10 - 12) * Math.min(1, (f - scan[0]) / scan[1]), width: COLS.F.w, height: 12, borderRadius: 6, background: AMB, boxShadow: `0 0 18px ${AMB}`, opacity: 1 - ease(f, scan[0] + scan[1], 12) }} />
      )}
      {box !== undefined && f >= box && (
        <div style={{ position: 'absolute', left: COLS.F.x - 6, top: ROW0 - 6, width: COLS.F.w + 12, height: RH * 10 + 8, boxSizing: 'border-box', border: `6px solid ${AMB}`, borderRadius: 18, opacity: ease(f, box, 8) }} />
      )}
      {brk !== undefined && f >= brk && (
        <div style={{ position: 'absolute', left: 668, top: ROW0, width: 18, height: RH * 10 * ease(f, brk, 14), boxSizing: 'border-box', border: `7px solid ${VIO}`, borderRight: 'none', borderRadius: '12px 0 0 12px' }} />
      )}
    </>
  );
};
const evenOddTint = (e: number, o: number) => Array.from({ length: 10 }, (_, i) => (i % 2 === 0 ? e : o));
const FULL_BC = { B: NONE, C: NONE };

// ====================== scenes ======================
const Intro: SC = ({ scene }) => {
  const t72 = wf(scene, 0, 'seventy-two');
  return <LibCard cx={960} top={330} scale={1} blot={[6, 12, 18]} badge={t72} pulse={[t72 + 6, t72 + 30]} cup />;
};

const Question: SC = ({ scene }) => {
  const pulses = ['five', 'eight', 'ten', 'eleven', 'twelve'].map((w) => wf(scene, 3, w));
  return (
    <>
      <LibCard {...SMALL} from={{ cx: 960, top: 330, scale: 1 }} moveDur={20} />
      <QCard x={60} y={310} w={1800} sz={54} m1={wf(scene, 1, 'six-digit')} m3={wf(scene, 3, 'divisible')} />
      <ChoiceRow x={60} y={570} pulses={pulses} />
      <Chip x={700} y={150} start={wf(scene, 2, 'digits', 1)} color={VIO} soft size={52}>digits may repeat</Chip>
    </>
  );
};

const Asked: SC = ({ scene }) => (
  <>
    <LibCard cx={960} top={250} scale={0.9} from={SMALL} moveDur={18} marks={[wf(scene, 0, 'fill'), wf(scene, 0, 'three'), wf(scene, 0, 'blanks')]} />
    <Chip x={960} y={600} center start={wf(scene, 0, 'counting')} color={VIO} size={60}>count every filling</Chip>
  </>
);

const Try1: SC = ({ scene }) => (
  <>
    <LibCard {...SMALL} />
    <QCard x={60} y={310} w={1250} sz={54} />
    <ChoiceRow x={60} y={620} lit />
    <Countdown scene={scene} seconds={5} x={1600} y={600} tick={TICK} />
  </>
);

const Split: SC = ({ scene }) => {
  const w = (i: number, p: string) => wf(scene, i, p);
  return (
    <>
      <LibCard {...SMALL} />
      <Parts x={1000} y={330} center size={110} gap={20} parts={[['72\\;=', w(0, 'seventy-two')], [gc(8), w(0, 'eight')], [T`\times`, w(0, 'times')], [vc(9), w(0, 'nine')]]} />
      <Parts x={1000} y={500} center size={56} parts={[[tx('share no factor except'), w(0, 'share')], ['1', w(0, 'one')]]} />
      <Parts x={1000} y={650} center size={56} gap={26} parts={[
        [pill('÷ 8 ✓', GRN), w(1, 'eight')], [pill('÷ 9 ✓', VIO), w(1, 'nine')], [tx('→'), w(1, 'and')], [pill('÷ 72 ✓', OK, true), w(1, 'seventy-two')],
      ]} />
    </>
  );
};

const Thirties: React.FC<{ start: number; hit: number; end: number }> = ({ start, hit, end }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <>
      {Array.from({ length: 10 }, (_, i) => {
        const s = start + i * 3;
        if (f < s) return null;
        const on = i === 2 && f >= hit;
        const off = f >= hit && !on;
        return (
          <div key={i} style={{ position: 'absolute', left: 470 + i * 116, top: 540, width: 104, height: 76, boxSizing: 'border-box', borderRadius: 18, background: on ? OK : '#fff', color: on ? '#fff' : C.ink, border: `4px solid ${on ? OK : '#cfd4e2'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, opacity: ease(f, s, 6) * (off ? 0.4 : 1) * (1 - ease(f, end - 7, 7)), transform: `scale(${on ? 1 + 0.12 * Math.sin(Math.PI * Math.min(1, (f - hit) / 16)) : 1})` }}>
          {30 + i}
          </div>
        );
      })}
    </>
  );
};

const Eight: SC = ({ scene }) => {
  const w = (i: number, p: string, n = 0) => wf(scene, i, p, n);
  const L = (i: number) => at(scene, i, 0);
  const BC = (x: number, bv: string, cv: string, s: number, e: number) => (
    <>
      <Chip x={x} y={450} start={s} end={e} color={VIO} soft center size={52}><span><V>B</V> = {bv}</span></Chip>
      <Chip x={x} y={620} start={s} end={e} color={GRN} soft center size={52}><span><V>C</V> = {cv}</span></Chip>
    </>
  );
  const t98 = w(3, 'two'), t107 = w(3, 'to'), t117 = w(3, 'b');
  const e4 = L(4);
  return (
    <>
      <LibCard {...SMALL}
        dim={[w(0, 'last'), [0, 1, 2]]} group={[3, 5, w(0, 'b'), L(1)]}
        over={{ 3: ['0', w(1, 'zero'), L(2)], 5: ['2', w(1, 'two'), L(2)] }} />
      <Parts x={700} y={130} size={96} color={GRN} parts={[['\\div 8', 0]]} end={e4} />
      {/* L1 */}
      <Parts x={80} y={330} size={64} gap={18} end={L(1)} parts={[['1000', w(0, 'one')], [tx('divides by'), w(0, 'divides')], ['8', w(0, 'eight', 1)]]} />
      <Parts x={80} y={450} size={56} gap={16} end={L(1)} parts={[[tx('only the last'), w(0, 'only')], ['3', w(0, 'three')], [tx('digits matter'), w(0, 'digits')]]} />
      {/* L2: B zero */}
      <Parts x={80} y={330} size={56} gap={16} end={L(2)} parts={[[`${B_}\\,=`, w(1, 'b')], ['0', w(1, 'zero')], [tx('need a multiple of'), w(1, 'need')], ['8', w(1, 'eight')]]} />
      <Parts x={1050} y={452} center size={64} end={L(2)} parts={[[`0\\,3\\,${C_}`, w(1, 'thirties')]]} />
      <Thirties start={w(1, 'thirties')} hit={w(1, 'thirty-two')} end={L(2) + 75} />
      <Parts x={1050} y={650} center size={72} end={L(2) + 75} parts={[[`${C_}\\,=`, w(1, 'c')], ['2', w(1, 'two')]]} />
      {/* L3: B one */}
      <Parts x={80} y={330} size={56} gap={16} end={L(3)} parts={[[`${B_}\\,=`, w(2, 'b')], ['1', w(2, 'one')]]} />
      <Parts x={80} y={450} size={64} gap={18} end={L(3)} parts={[['136', w(2, 'one', 1)], ['=\\,8', w(2, 'eight')], [T`\times`, w(2, 'times')], ['17', w(2, 'seventeen')]]} />
      <Parts x={80} y={600} size={72} end={L(3) + 75} parts={[[`${C_}\\,=`, w(2, 'c')], ['6', w(2, 'six')]]} />
      {/* L4: 200 is a multiple of 8, B + 2 */}
      <Parts x={80} y={330} size={64} gap={18} end={e4} parts={[['200', w(3, 'two')], [tx('is a multiple of'), w(3, 'is')], ['8', w(3, 'eight')]]} />
      {BC(520, '0', '2', w(3, 'adding'), e4)}
      {BC(960, '2', '2', t98, e4)}
      {BC(1400, '4', '2', t117, e4)}
      <Parts x={740} y={440} center size={52} end={e4} parts={[[T`+2 \to`, t98]]} />
      <Parts x={740} y={520} center size={52} color={AMB} end={e4} parts={[['+200', t98]]} />
      <Parts x={1180} y={440} center size={52} end={e4} parts={[[T`+2 \to`, t117]]} />
      <Parts x={1180} y={520} center size={52} color={AMB} end={e4} parts={[['+200', t117]]} />
      <Parts x={740} y={715} center size={52} color={GRN} end={e4} parts={[[tx('same'), w(3, 'never')]]} />
      <Parts x={1180} y={715} center size={52} color={GRN} end={e4} parts={[[tx('same'), w(3, 'never')]]} />
      {/* L5: the table's B and C columns */}
      <Win from={e4}>
        <Parts x={80} y={330} size={56} gap={14} parts={[[tx('even'), w(4, 'even')], [<V key="b">B</V>, w(4, 'b')], [T`\to\,${C_}\,=`, w(4, 'c')], ['2', w(4, 'two')]]} />
        <Parts x={80} y={440} size={56} gap={14} parts={[[tx('odd'), w(4, 'odd')], [<V key="b">B</V>, w(4, 'b', 1)], [T`\to\,${C_}\,=`, w(4, 'c', 1)], ['6', w(4, 'six')]]} />
        <Chip x={80} y={580} start={w(4, 'one', 0)} color={GRN} size={52}>one <i>C</i> per row</Chip>
      </Win>
      <Tbl hdr={{ B: e4 + 2, C: w(4, 'c') }}
        cells={{ B: Array.from({ length: 10 }, (_, i) => e4 + 6 + i * 3), C: Array.from({ length: 10 }, (_, i) => (i % 2 === 0 ? w(4, 'two') : w(4, 'six')) + Math.floor(i / 2) * 5) }}
        tint={evenOddTint(w(4, 'even'), w(4, 'odd'))} />
    </>
  );
};

const Nine: SC = ({ scene }) => {
  const w = (i: number, p: string, n = 0) => wf(scene, i, p, n);
  const L = (i: number) => at(scene, i, 0);
  const done = { B: Array.from({ length: 10 }, () => -99), C: Array.from({ length: 10 }, () => -99) };
  const fCells = FV.map((_, r) => (r === 0 ? w(1, 'eight') : r === 1 ? w(2, 'thirteen') : w(4, 'from') + Math.round(((r - 2) * (w(4, 'twenty-one') - w(4, 'from'))) / 7)));
  const aCells = AV.map((_, r) => (r === 0 ? w(1, 'one', 0) + 0 : r === 1 ? w(2, 'five') : w(5, 'exactly') + Math.round(((r - 2) * (w(5, 'a') - w(5, 'exactly'))) / 7)));
  const nCells = NV.map((_, r) => w(6, 'number') + 4 + r * 5);
  return (
    <>
      <LibCard {...SMALL} hot={[[0, w(0, 'one')], [2, w(0, 'two')], [4, w(0, 'three')]]} />
      <Parts x={60} y={320} size={80} color={VIO} parts={[['\\div 9', w(0, 'nine')]]} end={L(7)} />
      {/* L1 */}
      <Parts x={60} y={430} size={56} end={L(1)} parts={[['1', w(0, 'one')], ['+\\,2', w(0, 'two')], ['+\\,3', w(0, 'three')], ['=\\,6', w(0, 'six')]]} />
      <Parts x={60} y={530} size={56} end={L(1) + 45} parts={[['6', w(0, 'then')], [`+\\,${A_}`, w(0, 'a')], [`+\\,${B_}`, w(0, 'b')], [`+\\,${C_}`, w(0, 'c')]]} />
      {/* L2 */}
      <Parts x={60} y={430} size={56} end={L(2)} parts={[['6', w(1, 'six')], ['+\\,0', w(1, 'zero', 1)], ['+\\,2', w(1, 'two')], ['=\\,8', w(1, 'eight')]]} />
      <Parts x={60} y={530} size={56} end={L(2) + 75} parts={[['8\\,+', w(1, 'only')], ['1', w(1, 'one')], ['=\\,9', w(1, 'nine')]]} />
      {/* L3 */}
      <Parts x={60} y={430} size={56} end={L(4)} parts={[['6', w(2, 'six')], ['+\\,1', w(2, 'one', 1)], ['+\\,6', w(2, 'six', 1)], ['=\\,13', w(2, 'thirteen')]]} />
      <Parts x={60} y={530} size={56} end={L(4)} parts={[['13\\,+', w(2, 'only')], ['5', w(2, 'five')], ['=\\,18', w(2, 'eighteen')]]} />
      {/* L4: the warning */}
      <Box x={50} y={620} w={600} h={210} start={L(3)} end={L(5)} color={AMB} fill="#fff8e8" />
      <Parts x={80} y={640} size={52} end={L(5)} parts={[[tx('fixed part'), w(3, 'fixed')], ['9', w(3, 'nine')], [tx('or'), w(3, 'or')], ['18', w(3, 'eighteen')]]} />
      <Parts x={80} y={730} size={56} end={L(5)} parts={[[`${A_}\\,=\\,0`, w(3, 'zero')], [tx('or'), w(3, 'or', 1)], [`${A_}\\,=\\,9`, w(3, 'nine', 1)]]} />
      {/* L5: fixed column */}
      <Parts x={60} y={430} size={90} gap={22} end={L(5)} parts={[['8', w(4, 'eight')], ['\\ldots', w(4, 'up')], ['21', w(4, 'twenty-one')]]} />
      {/* L6: no 9 or 18 */}
      <Chip x={60} y={430} start={w(5, 'nine')} end={L(7)} color={RED} soft size={52}>9</Chip>
      <Chip x={190} y={430} start={w(5, 'eighteen')} end={L(7)} color={RED} soft size={52}>18</Chip>
      <CheckRow x={60} y={540} start={w(5, 'exactly')} end={L(7)}>one <V>A</V> per row</CheckRow>
      {/* L7 */}
      <Parts x={60} y={650} size={56} end={L(7)} parts={[[`${B_}:\\,0`, w(6, 'zero')], ['to\\,9', w(6, 'to')]]} />
      <ChoiceRow x={60} y={760} size={48} gap={8} pad={16} lit start={L(6)} greenAt={w(7, 'ten')} />
      {/* L8 */}
      <NumBadge x={60} y={330} w={540} h={250} value="10" label="numbers" start={w(7, 'ten')} />
      <Tbl hdr={{ B: -99, C: -99, F: w(0, 'b'), A: w(1, 'only'), N: w(6, 'number') }}
        cells={{ ...done, F: fCells, A: aCells, N: nCells }}
        tint={evenOddTint(-99, -99)} hl={[[0, w(1, 'zero'), L(2)], [1, w(2, 'one'), L(3)]]} glow={w(7, 'ten')} scan={[L(5), 90]} box={w(4, 'column')} brk={w(6, 'zero')} />
      <Chime start={lineEnd(scene, 7)} />
    </>
  );
};

// ---------- solution 2: aim at the totals ----------
const Totals: React.FC<{ move: number; start: number; at9: number; at18: number; at27: number; end: number }> = ({ move, start, at9, at18, at27, end }) => {
  const f = useCurrentFrame();
  const m = ease(f, move, 14);
  return (
    <Parts x={1100 + 180 * m} y={640 - 510 * m} center gap={22} end={end} parts={[[pill('9', GRN, true), at9], [pill('18', GRN, true), at18], [pill('27', GRN, true), at27]]} />
  );
  void start;
};
const PairChips: React.FC<{ x: number; y: number; pairs: [number, number][]; starts: number[]; color: string }> = ({ x, y, pairs, starts, color }) => (
  <>
    {pairs.map(([a, b], i) => (
      <Chip key={i} x={x + i * 200} y={y} start={starts[i]} color={color} soft size={48}>({a},{b})</Chip>
    ))}
  </>
);

const Sol2: SC = ({ scene }) => {
  const w = (i: number, p: string, n = 0) => wf(scene, i, p, n);
  const L = (i: number) => at(scene, i, 0);
  const t19 = w(2, 'nineteen');
  const t5a = w(3, 'five'), t5b = w(5, 'more');
  const pair = (i: number, wd: string) => w(i, wd);
  const eL = L(8);
  return (
    <>
      <LibCard {...SMALL} />
      {/* L1 */}
      <Chip x={1100} y={330} center start={w(0, 'aim')} end={L(2)} color={VIO} soft size={52}>aim at the digit total</Chip>
      <Parts x={1100} y={420} center size={60} end={L(2)} parts={[[`${C_}\\,=`, w(0, 'c')], ['2', w(0, 'two')], [tx('or'), w(0, 'or')], ['6', w(0, 'six')]]} />
      <Parts x={1100} y={510} center size={60} end={L(2)} parts={[['8\\,\\le', w(0, 'eight')], [T`\text{digit total}`, w(0, 'total')], ['\\le\\,30', w(0, 'thirty')]]} />
      {/* L2 */}
      <Totals move={L(2)} start={L(1)} at9={w(1, 'nine')} at18={Math.round((w(1, 'nine') + w(1, 'or')) / 2)} at27={w(1, 'twenty-seven')} end={L(8)} />
      {/* L3-L6: the two panels */}
      <Win from={L(2)} to={w(6, 'gives')}>
        <Box x={40} y={312} w={940} h={520} start={L(2)} color={GRN} fill="#f3fcf8" />
        <Box x={1000} y={312} w={880} h={520} start={L(4)} color={VIO} fill="#f7f5ff" />
      </Win>
      <Win from={L(2)} to={w(6, 'gives')}>
        {/* teal: even B, C = 2 */}
        <Parts x={70} y={330} size={56} gap={14} parts={[[tx('even'), w(2, 'even')], [<span key="b"><V>B</V>,</span>, w(2, 'b')], [`${C_}\\,=`, w(2, 'c')], ['2', w(2, 'two')]]} />
        <Parts x={70} y={398} size={56} parts={[['6\\,+\\,2', w(2, 'two')], ['=\\,8', w(2, 'eight')]]} />
        <Parts x={70} y={464} size={56} parts={[['8', w(2, 'eight')], [`+\\,${A_}`, w(2, 'a')], [`+\\,${B_}`, w(2, 'b', 1)]]} />
        <Parts x={70} y={530} size={56} parts={[[`${A_}\\,+\\,${B_}\\,=`, w(2, 'so')], ['1', w(2, 'one')]]} />
        <Parts x={70} y={596} size={56} parts={[[`${A_}\\,+\\,${B_}\\,=`, w(2, 'or')], ['10', w(2, 'ten')]]} />
        <Parts x={70} y={748} size={56} color="#a0a6b5" parts={[[`${A_}\\,+\\,${B_}\\,=`, w(2, 'never')], ['19', t19]]} />
        <Parts x={560} y={752} size={52} color={RED} parts={[[tx('too big'), t19 + 8]]} />
        <Strike x={64} y={788} w={420} start={t19 + 8} />
        <PairChips x={440} y={530} pairs={[[1, 0]]} starts={[w(3, 'zero')]} color={GRN} />
        <PairChips x={70} y={668} pairs={[[8, 2], [6, 4], [4, 6], [2, 8]]} starts={[w(3, 'two'), w(3, 'four'), w(3, 'six'), w(3, 'eight')]} color={GRN} />
        {/* purple: odd B, C = 6 */}
        <Parts x={1030} y={330} size={56} gap={14} parts={[[tx('odd'), w(4, 'odd')], [<span key="b"><V>B</V>,</span>, w(4, 'b')], [`${C_}\\,=`, w(4, 'c')], ['6', w(4, 'six')]]} />
        <Parts x={1030} y={398} size={56} parts={[['6\\,+\\,6', w(4, 'six')], ['=\\,12', w(4, 'twelve')]]} />
        <Parts x={1030} y={464} size={56} parts={[['12', w(4, 'twelve')], [`+\\,${A_}`, w(4, 'a')], [`+\\,${B_}`, w(4, 'b', 1)]]} />
        <Parts x={1030} y={530} size={56} parts={[[`${A_}\\,+\\,${B_}\\,=`, w(4, 'so')], ['6', w(4, 'six', 1)]]} />
        <PairChips x={1030} y={598} pairs={[[5, 1], [3, 3], [1, 5]]} starts={[pair(5, 'one'), pair(5, 'three'), pair(5, 'five')]} color={VIO} />
        <Parts x={1030} y={672} size={56} parts={[[`${A_}\\,+\\,${B_}\\,=`, w(4, 'or')], ['15', w(4, 'fifteen')]]} />
        <PairChips x={1030} y={742} pairs={[[8, 7], [6, 9]]} starts={[pair(5, 'seven'), pair(5, 'nine')]} color={VIO} />
      </Win>
      <Chip x={500} y={322} start={w(3, 'five')} end={w(6, 'gives')} color={GRN} size={52}>5 numbers</Chip>
      <Chip x={1500} y={322} start={t5b} end={w(6, 'gives')} color={VIO} size={52}>5 more</Chip>
      {/* L7, L8: 5 + 5 = 10 */}
      <Box x={420} y={380} w={1080} h={270} start={w(6, 'gives')} color="#d9dce8" />
      <Parts x={960} y={430} center size={120} gap={34} parts={[[gc(5), w(6, 'gives')], ['+', w(6, 'gives')], [vc(5), w(6, 'gives')], ['=', w(6, 'gives')], [gc(10), w(7, 'ten')]]} />
      <Chime start={lineEnd(scene, 7)} />
      {/* L9 */}
      <Parts x={960} y={690} center size={52} color="#8a91a0" parts={[[tx('When to use it'), w(8, 'when')]]} />
      <Parts x={960} y={750} center size={52} parts={[[pill('sort by digit totals instead of walking every row', VIO, false, 52), w(8, 'when', 1)]]} />
      <Win from={0} to={0}>{null}</Win>
      <div style={{ display: 'none' }}>{eL}{t5a}</div>
    </>
  );
};

// ---------- traps ----------
const TCard: React.FC<{ x: number; y: number; w: number; h: number; start: number; from: number; to: number; children: React.ReactNode }> = ({ x, y, w, h, start, from, to, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const o = ease(f, start, 10) * (1 - 0.62 * ease(f, to, 12)) ;
  void from;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o }}>
      <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }} />
      {children}
    </div>
  );
};
const bigN = (v: string, size: number) => <span style={{ fontSize: size, fontWeight: 900, color: RED }}>{v}</span>;
const Traps: SC = ({ scene }) => {
  const w = (i: number, p: string, n = 0) => wf(scene, i, p, n);
  const L = (i: number) => at(scene, i, 0);
  const sq = (x: number, y: number, i: number, s: number, even: boolean) => (
    <Parts key={i} x={x + i * 80} y={y} size={52} parts={[[<span key="s" style={{ display: 'inline-block', width: 72, height: 60, lineHeight: '60px', textAlign: 'center', borderRadius: 12, background: even ? OK : '#e5e7ee', color: even ? '#fff' : '#9aa1b0', fontWeight: 900, fontSize: 48 }}>{i}</span>, s]]} />
  );
  return (
    <>
      {/* 11 */}
      <TCard x={40} y={130} w={940} h={700} start={0} from={0} to={L(3)}>
        <Parts x={80} y={150} size={96} parts={[[bigN('11', 110), w(0, 'eleven')]]} />
        <Parts x={290} y={158} wrap={640} size={52} parts={[[tx('tested'), w(0, 'tested')], ['8', w(0, 'eight')], [tx('on only the last'), w(0, 'only')], ['2', w(0, 'two')], [tx('digits'), w(0, 'digits')]]} />
        <Parts x={80} y={330} size={56} gap={14} parts={[[`${C_}\\,=`, w(1, 'c')], ['2', w(1, 'two')], [tx('for every'), w(1, 'for')], [<V key="b">B</V>, w(1, 'b')]]} />
        <Strike x={70} y={372} w={560} start={w(1, "isn't")} />
        <Parts x={80} y={430} size={56} gap={14} color={RED} parts={[['132', w(1, 'one')], [tx('is not a multiple of'), w(1, "isn't")], ['8', w(1, 'eight')]]} />
        <Parts x={80} y={528} size={52} gap={14} color={RED} parts={[['5', w(2, 'five')], [tx('fake odd rows'), w(2, 'fake')]]} />
        {[1, 3, 5, 7, 9].map((b, i) => (
          <OddTile key={b} x={80 + i * 180} y={612} b={b} start={w(2, 'fake') + i * 10} hl={i === 0 ? w(2, 'row') : INF} />
        ))}
        <Chip x={80} y={742} start={w(2, 'zero')} color={VIO} soft size={52}><V>A</V> = 0</Chip>
        <Chip x={290} y={742} start={w(2, 'nine')} color={VIO} soft size={52}><V>A</V> = 9</Chip>
      </TCard>
      {/* 5 */}
      <TCard x={1020} y={130} w={860} h={225} start={L(3)} from={L(3)} to={L(4)}>
        <Parts x={1050} y={150} size={96} parts={[[bigN('5', 96), w(3, 'five')]]} />
        <Parts x={1170} y={138} size={52} parts={[[tx('only'), w(3, 'only')], [`${C_}\\,=`, w(3, 'c')], ['2', w(3, 'two')]]} />
        <Parts x={1170} y={204} size={52} parts={[[tx('odd rows dropped'), w(3, 'dropped')]]} />
        {Array.from({ length: 10 }, (_, i) => sq(1040, 284, i, i % 2 === 0 ? w(3, 'two') + (i / 2) * 4 : w(3, 'dropped') + ((i - 1) / 2) * 4, i % 2 === 0))}
      </TCard>
      {/* 8 */}
      <TCard x={1020} y={367} w={860} h={225} start={L(4)} from={L(4)} to={L(5)}>
        <Parts x={1050} y={387} size={96} parts={[[bigN('8', 96), w(4, 'eight')]]} />
        <Parts x={1170} y={383} wrap={680} size={52} gap={16} parts={[[tx('aimed at'), w(4, 'aimed')], [pill('9', GRN, false, 48), w(4, 'nine')], [pill('18', GRN, false, 48), w(4, 'eighteen')], [pill('missed 27', RED, true, 48), w(4, 'twenty-seven')]]} />
      </TCard>
      {/* 12 */}
      <TCard x={1020} y={604} w={860} h={250} start={L(5)} from={L(5)} to={INF}>
        <Parts x={1050} y={624} size={96} parts={[[bigN('12', 96), w(5, 'twelve')]]} />
        <Parts x={1190} y={618} wrap={470} size={52} parts={[[tx('needs'), w(5, 'need')], ['2', w(5, 'two')], [tx('rows where'), w(5, 'rows')], [`${A_}\\,=\\,0`, w(5, 'zero')], [tx('or'), w(5, 'or')], ['9', w(5, 'nine')]]} />
        <Parts x={1050} y={762} size={48} gap={20} color="#8a91a0" parts={FV.map((v, i) => [tx(String(v)), w(5, 'checked') + i * 2] as PartDef)} />
        <Chip x={1690} y={626} start={w(5, 'none')} color={OK} size={48}>none</Chip>
      </TCard>
    </>
  );
};
const OddTile: React.FC<{ x: number; y: number; b: number; start: number; hl: number }> = ({ x, y, b, start, hl }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 165, height: 124, boxSizing: 'border-box', borderRadius: 20, border: `5px solid ${f >= hl ? AMB : '#e9a0a0'}`, background: '#fff', transform: `scale(${pop(f, start)})`, opacity: ease(f, start, 6), display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, lineHeight: 1.1 }}>
      <div><V>B</V> {b}</div>
      <div style={{ color: RED }}><span style={{ fontStyle: 'italic' }}>C</span> 2</div>
    </div>
  );
};

// ---------- variant ----------
const VPOSE = { cx: 760, top: 270, scale: 1 };
const VTILES = ['1', 'A', '3', 'B', '5', 'C'];
const Variant: SC = ({ scene }) => {
  const w = (i: number, p: string) => wf(scene, i, p);
  const ts = [w(0, 'one'), w(0, 'a'), w(0, 'three'), w(0, 'b'), w(0, 'five'), w(0, 'c')];
  return (
    <>
      <Parts x={760} y={160} center size={72} color={GRN} parts={[[tx('Your turn!'), w(0, 'your')]]} />
      <LibCard {...VPOSE} tiles={VTILES} tileStart={ts} blot={[ts[1], ts[3], ts[5]]} badge={w(1, 'seventy-two')} pulse={[w(1, 'seventy-two') + 8]} />
      <Parts x={760} y={640} center size={56} gap={12} parts={[[tx('How many such numbers are divisible by'), w(1, 'how')], ['72?', w(1, 'seventy-two')]]} />
    </>
  );
};
const Try2: SC = ({ scene }) => (
  <>
    <LibCard {...VPOSE} tiles={VTILES} badge={-99} />
    <Parts x={760} y={640} center size={56} gap={12} parts={[[tx('How many such numbers are divisible by'), 0], ['72?', 0]]} />
    <Countdown scene={scene} seconds={5} x={1600} y={600} tick={TICK} />
  </>
);

const VAnswer: SC = ({ scene }) => {
  const w = (i: number, p: string, n = 0) => wf(scene, i, p, n);
  const L = (i: number) => at(scene, i, 0);
  const Bstrip = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
  const others = Bstrip.filter((b) => b !== 7);
  return (
    <>
      <LibCard {...SMALL} tiles={VTILES} badge={-99}
        group={[3, 5, w(0, 'b'), L(2)]}
        over={{ 3: [['0', w(0, 'fifty-six'), L(1)], ['1', w(1, 'one'), L(2)], ['7', w(2, 'seven'), L(3)]], 5: [['6', w(0, 'six'), L(1)], ['2', w(1, 'two'), L(2)], ['2', w(2, 'two'), L(3)]] }} />
      {/* L1 */}
      <Parts x={80} y={340} size={64} gap={18} end={L(1)} parts={[['56', w(0, 'fifty-six')], ['=\\,8', w(0, 'eight')], [T`\times`, w(0, 'times')], ['7', w(0, 'seven')]]} />
      <Parts x={80} y={450} size={56} gap={14} end={L(2)} parts={[[tx('even'), w(0, 'even')], [<V key="b">B</V>, w(0, 'b', 1)], [tx('→'), w(0, 'takes')], [`${C_}\\,=`, w(0, 'c', 1)], ['6', w(0, 'six')]]} />
      {/* L2 */}
      <Parts x={1000} y={340} size={64} gap={18} end={L(3)} parts={[['152', w(1, 'one')], ['=\\,8', w(1, 'eight')], [T`\times`, w(1, 'times')], ['19', w(1, 'nineteen')]]} />
      <Parts x={1000} y={450} size={56} gap={14} end={L(3)} parts={[[tx('odd'), w(1, 'odd')], [<V key="b">B</V>, w(1, 'b')], [tx('→'), w(1, 'takes')], [`${C_}\\,=`, w(1, 'c')], ['2', w(1, 'two')]]} />
      {/* L3 */}
      <Box x={66} y={436} w={560} h={92} start={w(2, 'already')} end={L(4)} color={AMB} fill="rgba(245,159,10,0.12)" />
      <Parts x={80} y={340} size={60} gap={16} end={L(4)} parts={[['1', w(2, 'one')], ['+\\,3', w(2, 'three')], ['+\\,5', w(2, 'five')], ['=\\,9', w(2, 'nine', 1)]]} />
      <Parts x={80} y={450} size={60} gap={16} end={L(4)} parts={[['9', w(2, 'row')], ['+\\,7', w(2, 'seven')], ['+\\,2', w(2, 'two')], ['=\\,18', w(2, 'eighteen')]]} />
      <Parts x={660} y={456} size={52} color={AMB} end={L(3)} parts={[[tx('already!'), w(2, 'already')]]} />
      {/* L4: one A per row, two for B = 7 */}
      <Parts x={200} y={604} size={56} parts={[[<V key="b">B</V>, w(3, 'row')]]} end={INF} />
      <Parts x={200} y={694} size={56} parts={[[<V key="a">A</V>, w(3, 'row')]]} end={INF} />
      {Bstrip.map((b) => (
        <Parts key={`b${b}`} x={290 + b * 86} y={600} size={52} parts={[[<span key="t" style={{ display: 'inline-block', width: 76, height: 72, lineHeight: '72px', textAlign: 'center', borderRadius: 14, background: b === 7 ? 'rgba(245,159,10,0.25)' : VT, border: `4px solid ${b === 7 ? AMB : VIO}`, boxSizing: 'border-box', fontWeight: 900, fontSize: 48 }}>{b}</span>, w(3, 'row')]]} />
      ))}
      {others.map((b, k) => (
        <Parts key={`a${b}`} x={290 + b * 86} y={690} size={52} parts={[[<span key="t" style={{ display: 'inline-block', width: 76, height: 68, lineHeight: '68px', textAlign: 'center', borderRadius: 14, background: '#fff', border: `4px solid ${VIO}`, boxSizing: 'border-box', color: VIO, fontStyle: 'italic', fontWeight: 900, fontSize: 48 }}>A</span>, w(3, 'every') + k * 5]]} />
      ))}
      <Parts x={290 + 7 * 86} y={690} size={52} parts={[[<span key="t" style={{ display: 'inline-block', width: 76, height: 68, lineHeight: '68px', textAlign: 'center', borderRadius: 14, background: OK, boxSizing: 'border-box', color: '#fff', fontWeight: 900, fontSize: 48 }}>0</span>, w(3, 'zero')]]} />
      <Parts x={290 + 7 * 86} y={768} size={52} parts={[[<span key="t" style={{ display: 'inline-block', width: 76, height: 68, lineHeight: '68px', textAlign: 'center', borderRadius: 14, background: OK, boxSizing: 'border-box', color: '#fff', fontWeight: 900, fontSize: 48 }}>9</span>, w(3, 'nine')]]} />
      <Parts x={1210} y={696} size={52} color={GRN} parts={[[<span key="t">one <V>A</V> each</span>, w(3, 'just')]]} />
      <NumBadge x={1400} y={300} w={440} h={250} value="11" label="numbers" start={w(4, 'eleven')} />
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

const Recap: SC = ({ scene }) => {
  const w = (i: number, p: string, n = 0) => wf(scene, i, p, n);
  return (
    <>
      <Parts x={960} y={140} center size={110} gap={22} parts={[['72\\;=', w(0, 'seventy-two')], [gc(8), w(0, 'eight')], [T`\times`, w(0, 'and')], [vc(9), w(0, 'nine')]]} />
      <Box x={100} y={330} w={800} h={170} start={w(0, 'last')} color={GRN} fill="#f3fcf8" />
      <Parts x={140} y={385} size={56} gap={14} parts={[[tx('last'), w(0, 'last')], ['3', w(0, 'three')], [tx('digits'), w(0, 'digits')], [`\\to\\,${C_}`, w(0, 'c')]]} />
      <Box x={1020} y={330} w={800} h={170} start={w(0, 'digit')} color={VIO} fill="#f7f5ff" />
      <Parts x={1060} y={385} size={56} gap={14} parts={[[tx('digit total'), w(0, 'digit')], [`\\to\\,${A_}`, w(0, 'a')]]} />
      <Box x={100} y={560} w={1720} h={230} start={w(1, 'just')} color={AMB} fill="#fff8e8" />
      <Parts x={140} y={590} size={56} gap={14} parts={[[tx('fixed part already a multiple of'), w(1, 'already')], ['9', w(1, 'nine')]]} />
      <Parts x={140} y={680} size={56} gap={14} parts={[[<V key="a">A</V>, w(1, 'then')], [tx('gets'), w(1, 'gets')], ['2', w(1, 'two')], [tx('choices:'), w(1, 'choices')], ['0', w(1, 'zero')], [tx('and'), w(1, 'and')], ['9', w(1, 'nine', 1)]]} />
      <SignOff start={at(scene, 2, 0.1)} text="Have a sweet week!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro, question: Question, asked: Asked, try1: Try1,
  'sol1-split': Split, 'sol1-eight': Eight, 'sol1-nine': Nine, sol2: Sol2, traps: Traps,
  variant: Variant, try2: Try2, 'variant-answer': VAnswer, recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the coffee-stained card, no answer, no choices, no table.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Fill the', <span key="u" style={{ color: RED }}>Blanks?</span>]}>
    <div style={{ position: 'relative', width: 670, height: 520, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 44 }}>
      <div style={{ position: 'relative', width: 650, height: 210, boxSizing: 'border-box', background: CREAM, border: '6px solid #d9cfb8', borderRadius: 28, boxShadow: '0 10px 30px rgba(60,40,10,0.18)' }}>
        {['1', 'A', '2', 'B', '3', 'C'].map((t, i) => {
          const letter = /[A-Z]/.test(t);
          return (
            <div key={i} style={{ position: 'absolute', left: 20 + i * 102, top: 36, width: 94, height: 132, boxSizing: 'border-box', borderRadius: 18, background: letter ? '#efeaff' : '#fff', border: `6px solid ${letter ? VIO : '#d9cfb8'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 100, fontWeight: 900, color: letter ? VIO : C.ink, fontStyle: letter ? 'italic' : 'normal' }}>{t}</div>
          );
        })}
        {[1, 3, 5].map((i) => (
          <div key={i} style={{ position: 'absolute', left: 20 + i * 102 + 47 - 58, top: 36 + 66 - 58, width: 116, height: 116, borderRadius: '50%', boxSizing: 'border-box', background: `rgba(${BROWN},0.30)`, border: `7px solid rgba(${BROWN},0.42)` }} />
        ))}
        {[1, 3, 5].map((i) => (
          <div key={`l${i}`} style={{ position: 'absolute', left: 20 + i * 102, top: 36, width: 94, height: 132, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 100, fontWeight: 900, color: VIO, fontStyle: 'italic' }}>{'ABC'[(i - 1) / 2]}</div>
        ))}
      </div>
      <div style={{ background: VIO, color: '#fff', borderRadius: 999, padding: '4px 56px', fontSize: 110, fontWeight: 900, boxShadow: '0 6px 16px rgba(30,40,80,0.25)', transform: 'rotate(-4deg)' }}>÷ 72</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
void Tick;
