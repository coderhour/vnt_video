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

export const SLUG = '2026-12-15-grid-lines-by-three';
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
const MET = '#8d9ab3';
const NEU = '#e8eaf1';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];

/** Scene-relative frame of a spoken phrase in line i (word timing from the WAV's voiced segments, words.json). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9'-]+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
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
    const toks = after.toLowerCase().split(/[^a-z0-9'-]+/).filter(Boolean);
    for (let k = 0; k + toks.length <= ws.length; k++) {
      if (toks.every((t, j) => ws[k + j][0] === t)) { cur = k + toks.length; break; }
    }
    if (!cur) throw new Error(`after "${after}" not in line ${i} of ${s.id}`);
  }
  return words.split(' ').map((w) => {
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

const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;
const W = (t: string) => <span>{t}</span>;

// ---------- building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 56, color = C.ink, center = false,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 46, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 44, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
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

// ---------- data: the 27 remainder grids ----------
const GRY = '#9aa3ad';
const RCOL = [GRY, GRN, VIO];
const LINES: number[][] = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [6, 4, 2]]; // rows, cols, diagonals (rising: g, e, c)
const LCOL = [GRN, GRN, GRN, VIO, VIO, VIO, AMB, AMB];
const R27: number[][] = (() => {
  const out: number[][] = [];
  for (let n = 0; n < 19683; n++) {
    const g: number[] = [];
    let m = n;
    for (let k = 8; k >= 0; k--) { g[k] = m % 3; m = Math.floor(m / 3); }
    if (LINES.every(([a, b, c]) => (g[a] + g[b] + g[c]) % 3 === 0)) out.push(g);
  }
  if (out.length !== 27) throw new Error('expected 27 remainder grids');
  return out;
})();
const CONST = [0, 1, 2].map((r) => new Array(9).fill(r) as number[]);
const MIXED = R27.filter((g) => new Set(g).size > 1);
const WALLG = [...CONST, ...MIXED];
const EX = [0, 1, 2, 2, 0, 1, 1, 2, 0];
const EXI = WALLG.findIndex((g) => g.join() === EX.join());
const WX = 300, WY = 150, WP = 112, WGAP = 30, WS_ = 96;
const slotXY = (k: number) => ({ x: WX + (k >= 3 ? WGAP : 0) + Math.floor(k / 3) * WP, y: WY + (k % 3) * WP });

// ---------- grid, line bars, minis ----------
type CS = { t: string; bg?: string; fg?: string; at: number; end?: number; fs?: number };
type GC = { s?: CS[]; glow?: [number, number] };
const rem = (v: number, at_: number, end?: number): CS => ({ t: String(v), bg: RCOL[v], fg: '#fff', at: at_, end });
const Grid: React.FC<{ cx: number; cy: number; cell: number; gap?: number; start?: number; end?: number; cells?: GC[] }> = ({ cx, cy, cell, gap = 6, start = 0, end = INF, cells = [] }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const S = 3 * cell + 4 * gap;
  const bw = Math.max(3, Math.round(cell / 28));
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      <div style={{ position: 'absolute', left: cx - S / 2, top: cy - S / 2, width: S, height: S, boxSizing: 'border-box', border: `${bw}px solid #333333`, borderRadius: cell * 0.18, background: '#fbfbfd' }} />
      {Array.from({ length: 9 }, (_, k) => {
        const c = cells[k] || {};
        const st = (c.s || []).filter((x) => f >= x.at && (x.end === undefined || f < x.end)).pop();
        const glow = c.glow && f >= c.glow[0] && f < c.glow[1];
        const x = cx - S / 2 + gap + (k % 3) * (cell + gap);
        const y = cy - S / 2 + gap + Math.floor(k / 3) * (cell + gap);
        const fs = st?.fs ?? (cell >= 64 ? Math.max(48, Math.round(cell * 0.42)) : 0);
        const sc = st ? 0.7 + 0.3 * ease(f, st.at, 8) : 1;
        return (
          <div key={k} style={{ position: 'absolute', left: x, top: y, width: cell, height: cell, boxSizing: 'border-box', borderRadius: cell * 0.14, background: glow ? 'rgba(245,159,10,0.14)' : st?.bg ?? '#fff', border: glow ? `6px dashed ${AMB}` : `${Math.max(2, Math.round(cell / 50))}px solid ${st?.bg ?? '#d5d9e6'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap', fontSize: fs, fontWeight: 900, color: glow && st?.bg ? C.ink : st?.fg ?? C.ink }}>
            {st && fs > 0 && <span style={{ transform: `scale(${sc})` }}>{st.t}</span>}
          </div>
        );
      })}
    </div>
  );
};
const cc = (cx: number, cy: number, cell: number, gap: number, k: number) => ({ x: cx + ((k % 3) - 1) * (cell + gap), y: cy + (Math.floor(k / 3) - 1) * (cell + gap) });
/** A translucent bar over the three cells of line `line`, with an optional round tag (✓ / ?) beyond its far end. */
const Bar: React.FC<{ cx: number; cy: number; cell: number; gap?: number; line: number; start: number; end?: number; color: string; tag?: string; tagAt?: number; tagEnd?: number; tagColor?: string }> = ({
  cx, cy, cell, gap = 6, line, start, end = INF, color, tag, tagAt, tagEnd = INF, tagColor = OK,
}) => {
  const f = useCurrentFrame();
  const L = LINES[line];
  const p0 = cc(cx, cy, cell, gap, L[0]);
  const p1 = cc(cx, cy, cell, gap, L[2]);
  const len = Math.hypot(p1.x - p0.x, p1.y - p0.y);
  const ang = Math.atan2(p1.y - p0.y, p1.x - p0.x);
  const th = cell * 0.74;
  const show = f >= start && f < end;
  const ta = tagAt ?? start + 8;
  const tp = { x: p1.x + Math.cos(ang) * (cell / 2 + 54), y: p1.y + Math.sin(ang) * (cell / 2 + 54) };
  return (
    <>
      {show && (
        <div style={{ position: 'absolute', left: p0.x, top: p0.y, width: 0, height: 0, transform: `rotate(${ang}rad)`, transformOrigin: '0 0', opacity: 1 - ease(f, end - 7, 7) }}>
          <div style={{ position: 'absolute', left: -th / 2, top: -th / 2, width: (len + th) * ease(f, start, 10), height: th, boxSizing: 'border-box', borderRadius: th / 2, background: `${color}33`, border: `5px solid ${color}` }} />
        </div>
      )}
      {tag && f >= ta && f < tagEnd && (
        <div style={{ position: 'absolute', left: tp.x - 34, top: tp.y - 34, width: 68, height: 68, borderRadius: '50%', background: tagColor, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, transform: `scale(${Math.min(1.1, pop(f, ta))})`, opacity: 1 - ease(f, tagEnd - 7, 7) }}>{tag}</div>
      )}
    </>
  );
};

/** A tiny remainder grid (colour only; the legend says what a colour means). x, y = top-left. */
const Mini: React.FC<{ x: number; y: number; g: number[]; size?: number; start?: number; end?: number; ring?: string; dash?: boolean; dim?: number; line?: number; lineColor?: string; lineAt?: number }> = ({
  x, y, g, size = WS_, start = 0, end = INF, ring, dash = false, dim = 1, line, lineColor = AMB, lineAt = 0,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const pad = Math.round(size * 0.05), gp = Math.round(size * 0.03);
  const t = (size - 2 * pad - 2 * gp) / 3;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: size, height: size, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) * dim }}>
      <div style={{ position: 'absolute', inset: 0, boxSizing: 'border-box', border: '3px solid #333333', borderRadius: size * 0.12, background: '#fbfbfd' }} />
      {g.map((v, k) => (
        <div key={k} style={{ position: 'absolute', left: pad + (k % 3) * (t + gp), top: pad + Math.floor(k / 3) * (t + gp), width: t, height: t, borderRadius: t * 0.18, background: RCOL[v] }} />
      ))}
      {ring && <div style={{ position: 'absolute', left: -10, top: -10, right: -10, bottom: -10, boxSizing: 'border-box', border: `6px ${dash ? 'dashed' : 'solid'} ${ring}`, borderRadius: size * 0.2 }} />}
      {line !== undefined && <Bar cx={size / 2} cy={size / 2} cell={t} gap={gp} line={line} start={lineAt} color={lineColor} />}
    </div>
  );
};
const Frame: React.FC<{ x: number; y: number; w: number; h: number; color: string; start: number; end?: number; dash?: boolean }> = ({ x, y, w, h, color, start, end = INF, dash }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', border: `6px ${dash ? 'dashed' : 'solid'} ${color}`, borderRadius: 24, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }} />;
};
/** The 3 x 9 wall of all 27 remainder grids (3 one-colour grids first). */
const Wall: React.FC<{ start?: number; end?: number; hide?: number; hideUntil?: number; spread?: number }> = ({ start = 0, end = INF, hide = -1, hideUntil = 0, spread = 1 }) => (
  <>
    {WALLG.map((g, k) => {
      const p = slotXY(k);
      return <Mini key={k} x={p.x} y={p.y} g={g} start={k === hide ? hideUntil : start + k * spread} end={end} />;
    })}
  </>
);

/** Colour key, top right: remainder tile <- the numbers it stands for. */
const Legend: React.FC<{ start: number; end?: number; v5?: number; pulse?: number }> = ({ start, end = INF, v5 = INF, pulse = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const pl = pulse < INF ? Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulse) / 26))) : 0;
  const rows: [number, string, boolean][] = [[0, '3', false], [1, '1 or 4', true], [2, f >= v5 ? '2 or 5' : '2', f >= v5]];
  return (
    <div style={{ position: 'absolute', left: 1440, top: 112, width: 440, boxSizing: 'border-box', background: '#fff', borderRadius: 24, padding: '10px 22px', boxShadow: '0 6px 24px rgba(30,40,80,0.10)', opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      {rows.map(([r, txt, x2], i) => (
        <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 16, height: 62, fontSize: 48, fontWeight: 800, whiteSpace: 'nowrap' }}>
          <span style={{ width: 56, height: 56, borderRadius: 14, background: RCOL[r], color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900 }}>{r}</span>
          <span>← {txt}</span>
          {x2 && <span style={{ background: AMB, color: '#fff', borderRadius: 999, padding: '0 16px', fontSize: 48, transform: `scale(${1 + 0.18 * (i === 1 || f >= v5 ? pl : 0)})` }}>×2</span>}
        </div>
      ))}
    </div>
  );
};

// ---------- question card and choices ----------
const QCard: React.FC<{ x: number; y: number; w: number; sz: number; m?: number[] }> = ({ x, y, w, sz, m = [] }) => {
  const f = useCurrentFrame();
  const mk = (i: number, t: string) => (m[i] === undefined ? <span>{t}</span> : <Mark on={m[i]}>{t}</Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      Each of the 9 cells of a {mk(0, '3×3 grid')} is filled with a number from {mk(1, '{1, 2, 3, 4}')}. For how many such grids is the sum of the three numbers in {mk(2, 'every row, every column, and each of the two main diagonals')} {mk(3, 'a multiple of 3')}?
    </div>
  );
};
const CH = ['512', '562', '704', '706', '720'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18, whiteSpace: 'nowrap', ...fadeUp(f, start, 8) }}>
      {CH.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 3 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 22px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : C.muted, marginRight: 10 }}>{'ABCDE'[i]}</span>{c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};
const Circle: React.FC<{ x: number; y: number; start: number; end?: number; bg: string; fg?: string; d?: number; children: React.ReactNode }> = ({ x, y, start, end = INF, bg, fg = '#fff', d = 100, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x - d / 2, top: y - d / 2, width: d, height: d, borderRadius: '50%', background: bg, color: fg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: Math.round(d * 0.6), fontWeight: 900, transform: `scale(${Math.min(1.1, pop(f, start))})`, opacity: 1 - ease(f, end - 7, 7), boxShadow: '0 3px 10px rgba(30,40,80,0.18)' }}>{children}</div>;
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s0 = wf(scene, 0, 'count');
  const pill = wf(scene, 0, 'multiple');
  const nums = wf(scene, 0, 'grids');
  return (
    <>
      <Grid cx={960} cy={450} cell={180} />
      {LINES.map((_, i) => (
        <Bar key={i} cx={960} cy={450} cell={180} gap={6} line={i} start={s0 + i * 8} end={s0 + i * 8 + 24} color={LCOL[i]} tag="?" tagColor={AMB} tagAt={s0 + i * 8 + 10} />
      ))}
      {[1, 2, 3, 4].map((n, i) => (
        <Circle key={n} x={150 + i * 114} y={450} start={nums + i * 5} bg={C.card} fg={C.ink} d={100}>{n}</Circle>
      ))}
      <div style={{ position: 'absolute', left: 1430, top: 360, width: 440, boxSizing: 'border-box', textAlign: 'center', opacity: ease(f, pill, 10), transform: `scale(${0.9 + 0.1 * ease(f, pill, 12)})`, background: C.card, border: `5px solid ${C.line}`, borderRadius: 40, padding: '10px 20px', fontSize: 56, fontWeight: 900, lineHeight: 1.2, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
        sum = multiple of <span style={{ color: GRN }}>3</span>
      </div>
    </>
  );
};

// ---------- question ----------
const SAMPLE = [4, 2, 1, 3, 3, 1, 2, 4, 3];
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const one = wf(scene, 1, 'one');
  const L3 = at(scene, 2);
  const cells: GC[] = SAMPLE.map((v, i) => ({ s: [{ t: String(v), fg: '#8a91a0', at: one + i * 4, end: L3 }] }));
  const pulses = sq(scene, 3, 'five five seven seven seven');
  return (
    <>
      <Grid cx={960 - 540 * k} cy={450 - 20 * k} cell={180 - 50 * k} cells={cells} />
      <QCard x={700} y={150} w={1180} sz={48} m={[wf(scene, 1, 'three by three'), one, wf(scene, 2, 'every row'), wf(scene, 2, 'multiple of')]} />
      <ChoiceRow x={720} y={570} size={48} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const GX = 1640, GY = 690, GC_ = 90;
  const t = (p: string, o = 0) => wf(scene, 0, p, 0, o);
  const rp = t('numbers');
  const cells: GC[] = [4, 4, 1].map((v, i) => ({ s: [{ t: String(v), fg: C.ink, at: t('repeat') + i * 5 }] }));
  return (
    <>
      <QCard x={60} y={130} w={1800} sz={48} />
      <ChoiceRow x={60} y={455} size={48} />
      <Grid cx={GX} cy={GY} cell={GC_} cells={cells} />
      {[0, 1, 2].map((i) => <Bar key={i} cx={GX} cy={GY} cell={GC_} line={i} start={t('three rows') + i * 6} end={t('three rows') + i * 6 + 22} color={GRN} />)}
      {[3, 4, 5].map((i) => <Bar key={i} cx={GX} cy={GY} cell={GC_} line={i} start={t('three columns') + (i - 3) * 6} end={t('three columns') + (i - 3) * 6 + 22} color={VIO} />)}
      {[6, 7].map((i) => <Bar key={i} cx={GX} cy={GY} cell={GC_} line={i} start={t('two diagonals') + (i - 6) * 8} end={t('two diagonals') + (i - 6) * 8 + 26} color={AMB} />)}
      <EqSplit x={100} y={575} size={64} parts={[[W('3 rows'), t('three rows')], [W('+ 3 columns'), t('three columns')], [W('+ 2 diagonals'), t('two diagonals')], [W('= 8 lines'), t('two diagonals', 30)]]} />
      <Chip x={100} y={700} start={rp} color={VIO} soft size={52}>numbers may repeat</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={150} w={1240} sz={48} />
    <ChoiceRow x={60} y={530} size={48} />
    <Grid cx={200} cy={730} cell={70} gap={6} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: remainders ----------
const BINS: [number, number][] = [[480, 0], [960, 1], [1440, 2]];
const Remainders: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2);
  const col = wf(scene, 2, "let's count");
  const p = ease(f, col, 22);
  const sortAt: Record<number, number> = { 3: wf(scene, 1, 'three'), 2: wf(scene, 1, 'two'), 1: wf(scene, 1, 'one'), 4: wf(scene, 1, 'four') };
  const dest: Record<number, [number, number, number]> = { 3: [480, 690, 0], 2: [1440, 690, 2], 1: [900, 690, 1], 4: [1020, 690, 1] };
  const two = wf(scene, 2, 'two numbers');
  return (
    <>
      <div style={{ position: 'absolute', inset: 0, transformOrigin: '960px 560px', transform: `translate(${700 * p}px, ${-390 * p}px) scale(${1 - 0.8 * p})`, opacity: 1 - p }}>
        {BINS.map(([bx, r]) => {
          const glow = r === 1 && f >= two;
          return (
            <div key={r} style={{ position: 'absolute', left: bx - 200, top: 520, width: 400, height: 250, boxSizing: 'border-box', borderRadius: 28, background: '#fff', border: `6px solid ${RCOL[r]}`, boxShadow: glow ? `0 0 ${16 + 10 * Math.sin(f / 5)}px ${GRN}` : '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, L1, 10), textAlign: 'center', paddingTop: 12, fontSize: 52, fontWeight: 900, color: RCOL[r] }}>
              remainder {r}
            </div>
          );
        })}
        {[1, 2, 3, 4].map((n, i) => {
          const hx = 600 + 200 * i, hy = 300;
          const s = sortAt[n];
          const m = ease(f, s, 22);
          const [dx, dy, r] = dest[n];
          const x = hx + (dx - hx) * m, y = hy + (dy - hy) * m;
          const d = 120 - 20 * m;
          return (
            <div key={n} style={{ position: 'absolute', left: x - d / 2, top: y - d / 2, width: d, height: d, borderRadius: '50%', background: m > 0.5 ? RCOL[r] : C.card, color: m > 0.5 ? '#fff' : C.ink, border: `5px solid ${m > 0.5 ? RCOL[r] : '#cfd4e2'}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 72 - 12 * m, fontWeight: 900, opacity: ease(f, 0, 10), boxShadow: '0 3px 10px rgba(30,40,80,0.18)' }}>{n}</div>
          );
        })}
        <Label x={960} y={440} start={wf(scene, 0, 'remainder')} end={L1} size={60} weight={900}>÷ 3 → remainder</Label>
        <Chip x={1100} y={430} start={two} end={col} color={AMB} size={56}>×2 · two numbers!</Chip>
      </div>
      <Legend start={col + 8} />
      <Grid cx={700} cy={470} cell={170} start={col + 10} />
    </>
  );
};

// ---------- solution 1: force ----------
const Force: SceneComponent = ({ scene }) => {
  const GX = 700, GY = 470, GCE = 170;
  const L = (i: number) => at(scene, i);
  const t = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const free = [t(0, 'top left'), t(0, 'top middle'), t(0, 'middle left')];
  const spin = [L(1) + 8, L(1) + 14, L(1) + 20];
  const val = [t(2, 'zero'), t(2, 'one'), t(2, 'two')];
  const cF = sq(scene, 2, 'two', 'needs')[0], gF = sq(scene, 2, 'one', 'needs')[0];
  const eF = t(3, 'zero');
  const hF = sq(scene, 4, 'two', 'force')[0], fF = sq(scene, 4, 'one', 'force')[0], iF = sq(scene, 4, 'zero', 'force')[0];
  const idxs = [0, 1, 3];
  const cells: GC[] = Array.from({ length: 9 }, () => ({}));
  idxs.forEach((ci, j) => {
    cells[ci] = { glow: [free[j], val[j]], s: [{ t: 'free', fg: AMB, at: free[j], end: spin[j] }, ...Array.from({ length: Math.max(1, Math.ceil((val[j] - spin[j]) / 4)) }, (_, q): CS => ({ t: String(q % 3), fg: C.muted, at: spin[j] + q * 4, end: Math.min(val[j], spin[j] + q * 4 + 4) })), rem(EX[ci], val[j])] };
  });
  cells[2] = { s: [rem(2, cF)] };
  cells[6] = { s: [rem(1, gF)] };
  cells[4] = { s: [rem(0, eF)] };
  cells[7] = { s: [rem(2, hF)] };
  cells[5] = { s: [rem(1, fF)] };
  cells[8] = { s: [rem(0, iF)] };
  const k6 = L(6) + 4;
  const sh = ease(useCurrentFrame(), k6, 30);
  const slot = slotXY(EXI);
  const scx = WX + (EXI >= 3 ? WGAP : 0) + Math.floor(EXI / 3) * WP + WS_ / 2;
  void slot;
  const scy = slotXY(EXI).y + WS_ / 2;
  const cx = GX + (scx - GX) * sh, cy = GY + (scy - GY) * sh, cell = GCE + (27 - GCE) * sh, gap = 6 - 3 * sh;
  const NX = 1150;
  const e1 = sq(scene, 1, 'three three three twenty-seven', 'each');
  const notesEnd = L(6);
  const bar = (line: number, a: number, b: number, color = AMB, extra: Partial<React.ComponentProps<typeof Bar>> = {}) => (
    <Bar key={`${line}-${a}`} cx={GX} cy={GY} cell={GCE} line={line} start={a} end={b} color={color} {...extra} />
  );
  return (
    <>
      <Legend start={0} />
      <Grid cx={cx} cy={cy} cell={cell} gap={gap} cells={cells} end={L(6) + 4 + 34} />
      {/* L3 */}
      {bar(0, t(2, 'top row'), L(3))}
      {bar(3, t(2, 'left column'), L(3))}
      {/* L4 */}
      {bar(7, t(3, 'rising diagonal'), L(4))}
      {/* L5 */}
      {bar(4, t(4, 'middle column'), t(4, 'middle row'), AMB, { tag: '✓', tagAt: hF, tagEnd: L(5) })}
      {bar(1, t(4, 'middle row'), t(4, 'other diagonal'), AMB, { tag: '✓', tagAt: fF, tagEnd: L(5) })}
      {bar(6, t(4, 'other diagonal'), t(4, 'then'), AMB, { tag: '✓', tagAt: iF, tagEnd: L(5) })}
      {/* L6 */}
      {bar(2, t(5, 'bottom row'), t(5, 'right column'), OK, { tag: '✓', tagEnd: L(6) })}
      {bar(5, t(5, 'right column'), t(5, 'solution'), OK, { tag: '✓', tagEnd: L(6) })}
      <EqSplit x={NX} y={340} end={notesEnd} size={64} parts={[[T`3`, e1[0]], [T`\times 3`, e1[1]], [T`\times 3 =`, e1[2]], [T`27`, e1[3]], [W('starts'), e1[3] + 6]]} lastColor={GRN} />
      <EqSplit x={NX} y={450} end={notesEnd} parts={[[T`1 + 2 + 0 = 3`, t(5, 'three')]]} />
      <EqSplit x={NX} y={550} end={notesEnd} parts={[[T`2 + 1 + 0 = 3`, t(5, 'three', 0, 10)]]} />
      <Chip x={NX} y={650} start={t(5, 'solution')} end={notesEnd} color={VIO} soft size={52}>Solution 2: why?</Chip>
      {/* L7 */}
      <Wall start={L(6) + 24} spread={1} hide={EXI} hideUntil={L(6) + 38} />
      <Label x={WX} y={510} center={false} start={t(6, 'twenty-seven')} size={64} weight={900}>27 remainder grids</Label>
    </>
  );
};

// ---------- solution 1: weigh ----------
const Weigh: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const t = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const ZX = 1620, ZY = 570, ZC = 160;
  const flip1 = t(2, 'one or four'), flipB = t(2, 'zeros'), flipC = t(2, 'twos');
  const zc: GC[] = EX.map((r) => ({ s: [rem(r, t(1, 'three zeros')), { t: r === 1 ? '1 or 4' : r === 0 ? '3' : '2', bg: RCOL[r], fg: '#fff', at: r === 1 ? flip1 : r === 0 ? flipB : flipC, fs: r === 1 ? 48 : 70 }] }));
  const ones = L(3), eq = 600;
  const rowY = (k: number) => WY + k * WP + 48 - 30;
  const l6 = L(5), l7 = L(6);
  const end7 = lineEnd(scene, 6);
  return (
    <>
      <Legend start={0} pulse={flip1} />
      <Wall start={0} />
      <Label x={900} y={500} center={false} size={52} color={C.muted} start={t(0, 'twenty-seven')} end={L(1)}>27 grids in all</Label>
      {/* L1 */}
      <Frame x={WX - 10} y={WY - 10} w={WS_ + 20} h={3 * WP - 16 + 20} color={OK} start={t(0, 'one remainder')} />
      <Label x={WX - 10} y={500} center={false} size={52} color={OK} start={t(0, 'one remainder')}>same: 3</Label>
      {/* L2 */}
      <Frame x={WX + WGAP + WP - 10} y={WY - 10} w={8 * WP - 16 + 20} h={3 * WP - 16 + 20} color={VIO} start={L(1)} />
      <Label x={WX + 400} y={500} center={false} size={52} color={VIO} start={L(1)}>the other 24</Label>
      <Mini x={WX + WGAP + WP + 0} y={WY} g={EX} ring={AMB} start={t(1, 'three zeros')} />
      <Win from={t(1, 'three zeros')} to={L(3)}>
        <Grid cx={ZX} cy={ZY} cell={ZC} cells={zc} />
        <Chip x={160} y={590} start={t(1, 'zeros')} end={L(3)} color={GRY} size={56}>0: 3</Chip>
        <Chip x={420} y={590} start={t(1, 'ones')} end={L(3)} color={GRN} size={56}>1: 3</Chip>
        <Chip x={680} y={590} start={t(1, 'twos')} end={L(3)} color={VIO} size={56}>2: 3</Chip>
      </Win>
      {/* L4 */}
      <Frame x={WX - 10} y={WY + WP - 10} w={WS_ + 20} h={WS_ + 20} color={GRN} start={t(3, 'all ones')} end={L(4)} />
      <Label x={165} y={rowY(1)} center={false} size={52} color={OK} start={t(3, 'five')} end={L(4)}>512</Label>
      <Label x={165} y={rowY(0)} center={false} size={52} color={C.muted} start={t(3, 'zeros')} end={L(4)}>1</Label>
      <Label x={165} y={rowY(2)} center={false} size={52} color={VIO} start={t(3, 'twos')} end={L(4)}>1</Label>
      <EqSplit x={100} y={eq} end={L(4)} parts={[[T`2^9`, t(3, 'ninth')], [T`= 512`, t(3, 'five')]]} lastColor={OK} />
      {/* L5 */}
      <EqSplit x={100} y={eq} end={l6} parts={[[T`2^3`, t(4, 'cubed')], [T`= 8 \text{ each}`, t(4, 'eight')]]} />
      <EqSplit x={100} y={eq + 100} end={l6} parts={[[T`24 \times 8`, t(4, 'twenty-four times')], [T`= 192`, t(4, 'ninety-two')]]} lastColor={GRN} />
      {/* L6, L7 */}
      <Win from={l6} to={INF}>
        <EqSplit x={100} y={eq + 40} parts={[[T`512`, l6 + 2], [T`+ 1`, sq(scene, 5, 'plus one')[0]], [T`+ 1`, sq(scene, 5, 'plus plus one', 'twelve')[1]], [T`+ 192`, t(5, 'ninety-two')], [T`= 706`, l7 + 2]]} lastColor={OK} />
        <ChoiceRow x={700} y={750} size={48} greenAt={end7} start={l6 + 10} />
        <Confetti x={1500} y={450} start={end7} seed={7} />
      </Win>
      <Chime start={end7} />
      <div style={{ display: 'none' }}>{f}</div>
    </>
  );
};

// ---------- solution 2 ----------
const Dial: React.FC<{ x: number; y: number; label: string; start: number; setAt: number; val: number; end?: number }> = ({ x, y, label, start, setAt, val, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const v = f < setAt ? Math.floor(f / 5) % 3 : val;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 16, whiteSpace: 'nowrap', fontSize: 52, fontWeight: 800, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      <span>{label}</span>
      <span style={{ width: 76, height: 76, borderRadius: 18, background: f < setAt ? '#e8eaf1' : RCOL[v], color: f < setAt ? C.muted : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, transform: `scale(${f >= setAt ? Math.min(1.12, pop(f, setAt)) : 1})` }}>{v}</span>
    </div>
  );
};
const Arrow: React.FC<{ x1: number; y1: number; x2: number; y2: number; start: number; color: string }> = ({ x1, y1, x2, y2, start, color }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = ease(f, start, 14);
  const ex = x1 + (x2 - x1) * p, ey = y1 + (y2 - y1) * p;
  const a = Math.atan2(y2 - y1, x2 - x1);
  const hx = (d: number) => ex - 30 * Math.cos(a + d), hy = (d: number) => ey - 30 * Math.sin(a + d);
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080 }}>
      <line x1={x1} y1={y1} x2={ex} y2={ey} stroke={color} strokeWidth={10} strokeLinecap="round" />
      <polyline points={`${hx(0.5)},${hy(0.5)} ${ex},${ey} ${hx(-0.5)},${hy(-0.5)}`} fill="none" stroke={color} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};
const Sol2: SceneComponent = ({ scene }) => {
  const GX = 760, GY = 470, GCE = 170;
  const L = (i: number) => at(scene, i);
  const t = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const NX = 1150;
  const setS = t(1, 'top left'), setR = t(1, 'right step'), setD = t(1, 'down step');
  const fill = [
    [0, setS], [1, t(2, 'adds')], [2, t(2, 'step', 0, 0, 0)],
    [3, t(2, 'down')], [4, t(2, 'down', 0, 6)], [5, t(2, 'down', 0, 12)],
    [6, t(2, 'down step', 0, 0, 0) + 4], [7, t(2, 'down step', 0, 6)], [8, t(2, 'down step', 0, 12)],
  ];
  const cells: GC[] = Array.from({ length: 9 }, () => ({}));
  fill.forEach(([k, a]) => { cells[k] = { s: [rem(EX[k], a)] }; });
  const lw: [number, number, number][] = [[0, 0, 46], [3, 46, 93], [6, 93, 147], [7, 147, 200]];
  const named = ['top row: right step', 'left column: down step', 'diagonal: right + down', 'rising: right − down'];
  const allBars = Array.from({ length: 8 }, (_, i) => t(4, 'multiple') + i * 8);
  const rows = [0, 1, 2].map((i) => 58 + i * 24);
  return (
    <>
      <Grid cx={GX} cy={GY} cell={GCE} cells={cells} />
      {/* L1 */}
      <Chip x={NX} y={150} start={0} color={GRN} size={56}>Build it from steps</Chip>
      <Chip x={NX} y={620} start={t(0, 'twenty-seven')} end={L(2)} color={OK} size={52}>27 grids</Chip>
      <Dial x={NX} y={260} label="start" start={t(1, 'start')} setAt={setS + 10} val={0} end={L(3)} />
      <Dial x={NX} y={350} label="right step" start={t(1, 'right step') - 20} setAt={setR + 10} val={1} end={L(3)} />
      <Dial x={NX} y={440} label="down step" start={t(1, 'down step') - 20} setAt={setD + 10} val={2} end={L(3)} />
      <Arrow x1={540} y1={170} x2={990} y2={170} start={setR + 10} color={GRN} />
      <Label x={1010} y={128} center={false} size={56} color={GRN} start={setR + 10}>+1</Label>
      <Arrow x1={445} y1={240} x2={445} y2={700} start={setD + 10} color={VIO} />
      <Label x={330} y={440} center={false} size={56} color={VIO} start={setD + 10}>+2</Label>
      <EqSplit x={NX} y={540} end={L(2)} parts={[[T`3`, t(1, 'three choices')], [T`\times 3 \times 3 =`, t(1, 'each')], [T`27`, t(1, 'twenty-seven')]]} lastColor={GRN} />
      {/* L3 */}
      <Chip x={NX} y={540} start={t(2, 'remainders wrap')} end={L(3)} color={GRY} soft size={52}>3 → 0 and 4 → 1</Chip>
      <Chip x={NX} y={630} start={t(2, 'two') + 4} end={L(3)} color={OK} size={52}>same as before!</Chip>
      {/* L4 */}
      {lw.map(([ln, a, b], i) => (
        <Bar key={ln} cx={GX} cy={GY} cell={GCE} line={ln} start={L(3) + a} end={L(3) + b} color={AMB} />
      ))}
      {named.map((s, i) => <Label key={i} x={NX} y={540} center={false} size={52} color={AMB} start={L(3) + lw[i][1]} end={L(3) + lw[i][2]}>{s}</Label>)}
      <Chip x={NX} y={260} start={t(3, 'start')} end={L(4)} color={GRN} soft size={52}>start</Chip>
      <Chip x={NX} y={350} start={t(3, 'start', 0, 0, 1)} end={L(4)} color={GRN} soft size={52}>start + step</Chip>
      <Chip x={NX} y={440} start={t(3, 'start', 0, 0, 2)} end={L(4)} color={GRN} soft size={52}>start + 2 steps</Chip>
      {/* L5 */}
      <EqSplit x={NX} y={260} end={L(5)} size={64} parts={[[W('3 starts'), t(4, 'three starts')], [W('+ 3 steps'), t(4, 'three steps')]]} />
      <Chip x={NX} y={370} start={t(4, 'multiple')} end={L(5)} color={OK} size={56}>multiple of 3 ✓</Chip>
      {allBars.map((a, i) => <Bar key={i} cx={GX} cy={GY} cell={GCE} line={i} start={a} end={a + 22} color={OK} />)}
      {/* L6 */}
      {rows.map((a, i) => <Bar key={i} cx={GX} cy={GY} cell={GCE} line={i} start={L(5) + a} end={L(5) + a + 24} color={VIO} />)}
      <Chip x={NX} y={260} start={t(5, 'zero', 0, 0, 1)} end={L(6)} color={VIO} soft size={52}>0, 1, 2 once each</Chip>
      <Chip x={NX} y={350} start={t(5, 'three of each')} end={L(6)} color={OK} size={52}>three of each</Chip>
      <Grid cx={1560} cy={650} cell={100} start={t(5, 'so')} end={L(6)} cells={[0, 0, 0, 1, 1, 1, 2, 2, 2].map((v, i) => ({ s: [rem(v, t(5, 'so') + 4 + i * 2)] }))} />
      {[3, 4, 5].map((ln, i) => <Bar key={ln} cx={1560} cy={650} cell={100} line={ln} start={t(5, 'so') + 24 + i * 16} end={t(5, 'so') + 24 + i * 16 + 18} color={VIO} />)}
      {/* L7 */}
      <Chip x={NX} y={260} start={L(6)} color={VIO} size={56}>When to use it?</Chip>
      <Chip x={NX} y={360} start={t(6, 'be sure')} color={GRN} soft size={52}>to be sure:</Chip>
      <Chip x={NX} y={450} start={t(6, 'missing')} color={GRN} soft size={52}>no grid is missing</Chip>
      <Chip x={NX} y={540} start={t(6, 'extra')} color={GRN} soft size={52}>none is extra</Chip>
    </>
  );
};

// ---------- traps ----------
const TCard: React.FC<{ x: number; y: number; w: number; h: number; start: number; a0: number; a1: number; head: string; children: React.ReactNode }> = ({ x, y, w, h, start, a0, a1, head, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const on = f >= a0 && f < a1;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, start, 10) * (on ? 1 : 0.4) }}>
      <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }} />
      <div style={{ position: 'absolute', left: x + 30, top: y + 14, fontSize: 56, fontWeight: 900, color: RED }}>{head}</div>
      {children}
    </div>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const t = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const CY1 = 130, CY2 = 495, CW = 890, CH_ = 350;
  const green = t(1, 'five hundred') + 40;
  return (
    <>
      {/* A, 512 */}
      <TCard x={40} y={CY1} w={CW} h={CH_} start={0} a0={0} a1={L(1)} head="A · 512">
        <Mini x={70} y={225} g={CONST[1]} size={96} start={4} />
        <EqSplit x={220} y={228} color={RED} parts={[[T`2^9 = 512`, 6]]} />
        <Label x={70} y={355} center={false} size={48} color={RED} start={t(0, 'misses')}>misses grids with 2s and 3s</Label>
        <Mini x={800} y={350} g={EX} size={96} start={t(0, 'misses')} ring={RED} />
      </TCard>
      {/* C, 704 */}
      <TCard x={970} y={CY1} w={CW} h={CH_} start={L(1)} a0={L(1)} a1={L(2)} head="C · 704">
        <Mini x={1010} y={225} g={CONST[0]} size={96} start={t(1, 'skips')} ring={RED} dash />
        <Mini x={1130} y={225} g={CONST[2]} size={96} start={t(1, 'skips')} ring={RED} dash end={green} />
        <Mini x={1130} y={225} g={CONST[2]} size={96} start={green} ring={OK} />
        <Label x={1010} y={355} center={false} size={48} color={RED} start={t(1, 'skips')} end={green}>skipped</Label>
        <Label x={1010} y={355} center={false} size={48} color={OK} start={green}>1 each</Label>
        <EqSplit x={1290} y={228} color={RED} parts={[[T`512 + 192 = 704`, t(1, 'five hundred')]]} />
      </TCard>
      {/* B, 562 */}
      <TCard x={40} y={CY2} w={CW} h={CH_} start={L(2)} a0={L(2)} a1={L(4)} head="B · 562">
        <Win from={L(2)} to={L(3)}>
          <Mini x={70} y={600} g={EX} size={150} line={7} lineColor={RED} lineAt={t(2, 'second diagonal')} start={t(2, 'second diagonal')} />
          <Label x={270} y={610} center={false} size={60} color={RED} start={t(2, 'cut')}>÷ 3 ?</Label>
          <EqSplit x={270} y={700} color={RED} parts={[[T`27 \div 3`, t(2, 'count')], [T`= 9 \text{ grids?}`, t(2, 'three')]]} />
        </Win>
        <Win from={L(3)} to={INF}>
          <Label x={70} y={560} center={false} size={52} color={RED} start={t(3, 'nine')}>9 remainder grids?</Label>
          <EqSplit x={70} y={622} color={RED} parts={[[T`512`, t(3, 'five hundred')], [T`+ 2`, t(3, 'two')], [T`+ 6 \times 8`, t(3, 'six')], [T`= 562`, t(3, 'eight', 0, 8)]]} />
          <Strike x={60} y={660} w={560} start={t(3, 'comes')} />
          <Mini x={70} y={715} g={EX} size={110} line={7} lineColor={OK} lineAt={t(3, 'comes')} start={t(3, 'rule')} />
          <Chip x={220} y={700} start={t(3, 'free')} color={OK} soft size={52}>comes free</Chip>
          <Chip x={220} y={766} start={t(3, 'free', 0, 20)} color={OK} size={52}>27 grids, not 9</Chip>
        </Win>
      </TCard>
      {/* E, 720 */}
      <TCard x={970} y={CY2} w={CW} h={CH_} start={L(4)} a0={L(4)} a1={INF} head="E · 720">
        {[EX, WALLG[5], CONST[0], CONST[2]].map((g, i) => (
          <Mini key={i} x={1010 + 120 * i} y={575} g={g} size={96} start={t(4, 'twenty-six')} />
        ))}
        <Label x={1500} y={600} center={false} size={52} color={RED} start={t(4, 'twenty-six')}>26 grids</Label>
        {[0, 1, 2, 3].map((i) => (
          <Label key={i} x={1058 + 120 * i} y={685} size={52} color={RED} start={t(4, 'eight') + i * 3} end={i >= 2 ? t(5, 'just one') : INF}>×8</Label>
        ))}
        {[2, 3].map((i) => <Label key={i} x={1058 + 120 * i} y={685} size={52} color={OK} start={t(5, 'just one')}>1</Label>)}
        <EqSplit x={1010} y={765} color={RED} parts={[[T`512`, t(5, 'five hundred')], [T`+ 26 \times 8`, t(5, 'twenty-six')], [T`= 720`, t(5, 'eight', 0, 6)]]} />
        <Strike x={1000} y={802} w={600} start={t(5, 'but')} />
      </TCard>
    </>
  );
};

// ---------- variant ----------
const NumRow: React.FC<{ x: number; y: number; starts: number[]; d?: number }> = ({ x, y, starts, d = 100 }) => (
  <>
    {[1, 2, 3, 4, 5].map((n, i) => <Circle key={n} x={x + i * 114} y={y} start={starts[i]} bg={n === 5 ? AMB : GRN} d={d}>{n}</Circle>)}
  </>
);
const Variant: SceneComponent = ({ scene }) => {
  const t = (p: string) => wf(scene, 0, p);
  return (
    <>
      <Grid cx={470} cy={470} cell={170} />
      <Chip x={800} y={170} start={0} color={GRN} size={60}>Your turn!</Chip>
      <NumRow x={830} y={330} starts={sq(scene, 0, 'one two three four five', 'now')} />
      <Chip x={800} y={440} start={t('eight')} color={VIO} soft size={54}>same 8 lines</Chip>
      <Chip x={800} y={540} start={t('eight') + 14} color={VIO} soft size={54}>every sum: multiple of 3</Chip>
      <Chip x={800} y={650} start={t('how')} color={GRN} size={60}>How many?</Chip>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Grid cx={400} cy={480} cell={130} />
    <Chip x={800} y={170} start={0} color={GRN} size={56}>Your turn!</Chip>
    <NumRow x={830} y={330} starts={[0, 0, 0, 0, 0]} />
    <Chip x={800} y={440} start={0} color={VIO} soft size={52}>every sum: multiple of 3</Chip>
    <Countdown scene={scene} seconds={5} x={1650} y={590} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const t = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const ZX = 1620, ZY = 570, ZC = 160;
  const v5 = t(0, 'two and five');
  const one4 = t(2, 'ones'), two5 = t(2, 'twos');
  const zc: GC[] = EX.map((r) => ({ s: [rem(r, L(2)), ...(r === 1 ? [{ t: '1 or 4', bg: GRN, fg: '#fff', at: one4, fs: 48 }] : r === 2 ? [{ t: '2 or 5', bg: VIO, fg: '#fff', at: two5, fs: 48 }] : [])] }));
  const end5 = lineEnd(scene, 5);
  const rowY = (k: number) => WY + k * WP + 18;
  const fr = (k: number, c: string, a: number, b: number) => <Frame x={WX - 10} y={WY + k * WP - 10} w={WS_ + 20} h={WS_ + 20} color={c} start={a} end={b} />;
  return (
    <>
      <Legend start={0} v5={v5} pulse={v5} />
      <Wall start={0} spread={1} />
      <Label x={WX} y={500} center={false} size={52} color={C.muted} start={t(0, 'twenty-seven')} end={L(1)}>27 grids</Label>
      {/* L2 */}
      <Win from={L(1)} to={L(2)}>
        {fr(1, GRN, t(1, 'ones'), INF)}
        {fr(2, VIO, t(1, 'twos'), INF)}
        {fr(0, GRY, t(1, 'zeros'), INF)}
        <Label x={190} y={rowY(1)} center={false} size={52} color={OK} start={t(1, 'give')}>512</Label>
        <Label x={190} y={rowY(2)} center={false} size={52} color={VIO} start={t(1, 'give', 0, 4)}>512</Label>
        <Label x={190} y={rowY(0)} center={false} size={52} color={C.muted} start={t(1, 'zeros')}>1</Label>
        <EqSplit x={100} y={600} parts={[[T`2^9 = 512`, t(1, 'five')]]} lastColor={OK} />
      </Win>
      {/* L3 */}
      <Win from={L(2)} to={L(3)}>
        <Grid cx={ZX} cy={ZY} cell={ZC} cells={zc} />
        <EqSplit x={100} y={600} parts={[[T`8 \times 8`, t(2, 'eight times')], [T`= 64`, t(2, 'sixty-four')]]} />
        <Chip x={100} y={700} start={t(2, 'three', 0, 0, 0)} color={GRN} size={52}>3 × 1 or 4</Chip>
        <Chip x={560} y={700} start={t(2, 'three', 0, 0, 1)} color={VIO} size={52}>3 × 2 or 5</Chip>
      </Win>
      {/* L4 */}
      <Win from={L(3)} to={L(4)}>
        <EqSplit x={100} y={600} parts={[[T`24 \times 64`, L(3) + 4], [T`= 1{,}536`, t(3, 'thousand')]]} />
      </Win>
      {/* L5, L6 */}
      <Win from={L(4)} to={INF}>
        <EqSplit x={100} y={640} parts={[[T`512`, L(4) + 2], [T`+ 512`, t(4, 'twice')], [T`+ 1`, t(4, 'plus')], [T`+ 1{,}536`, t(4, 'plus', 0, 0, 1)], [T`= 2{,}561`, L(5) + 4]]} lastColor={OK} />
        <Chip x={1150} y={625} start={end5} color={OK} size={72}>2,561 grids</Chip>
        <Confetti x={1450} y={650} start={end5} seed={11} />
      </Win>
      <Chime start={end5} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const t = (i: number, p: string) => wf(scene, i, p);
  const g3 = t(0, 'three cells');
  const cells: GC[] = EX.map((r, i) => ({ glow: [0, 1].includes(i) || i === 3 ? [g3, L(1)] : undefined, s: [rem(r, 0)] }));
  return (
    <>
      <Win from={0} to={L(1)}>
        <Label x={100} y={170} center={false} size={64} weight={900} start={t(0, 'count')} w={1500}>Count the remainder patterns first.</Label>
        <Label x={100} y={260} center={false} size={64} weight={900} color={GRN} start={g3} w={1500}>Here, 3 cells decide everything.</Label>
        <Grid cx={960} cy={620} cell={120} cells={cells} start={t(0, 'remainder')} />
      </Win>
      <Win from={L(1)} to={L(2) + 400}>
        <Label x={100} y={190} center={false} size={64} weight={900} start={t(1, 'then')} w={1200}>Then weigh each pattern by how many real numbers fit each cell.</Label>
        <Chip x={100} y={420} start={t(1, 'real')} color={VIO} size={64}>1 or 4 → ×2</Chip>
        <Legend start={t(1, 'real')} />
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="Happy grid hunting!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-remainders': Remainders,
  'sol1-force': Force,
  'sol1-weigh': Weigh,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the grid of "?" tiles with all eight lines ending in "÷ 3 ?". No answer, no choices.
export const Thumb: React.FC = () => {
  const CELL = 120, P = 132, X0 = 70, Y0 = 100;
  const ctr = (k: number) => ({ x: X0 + (k % 3) * P + CELL / 2, y: Y0 + Math.floor(k / 3) * P + CELL / 2 });
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a" style={{ fontSize: 84 }}>Rows, Columns</span>, <span key="b" style={{ color: RED, fontSize: 84 }}>AND Diagonals</span>]}>
      <div style={{ position: 'relative', width: 660, height: 600 }}>
        {Array.from({ length: 9 }, (_, k) => {
          const p = ctr(k);
          return <div key={k} style={{ position: 'absolute', left: p.x - CELL / 2, top: p.y - CELL / 2, width: CELL, height: CELL, boxSizing: 'border-box', borderRadius: 22, background: VT, border: `6px solid ${VIO}`, color: VIO, fontSize: 84, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>?</div>;
        })}
        {LINES.map((L, i) => {
          const a = ctr(L[0]), b = ctr(L[2]);
          const ang = Math.atan2(b.y - a.y, b.x - a.x);
          const len = Math.hypot(b.x - a.x, b.y - a.y);
          const tp = i === 6 ? { x: b.x + 130, y: b.y + 120 } : i === 7 ? { x: b.x + 130, y: b.y - 120 } : { x: b.x + Math.cos(ang) * 92, y: b.y + Math.sin(ang) * 92 };
          return (
            <div key={i}>
              <div style={{ position: 'absolute', left: a.x, top: a.y, width: len, height: 0, transform: `rotate(${ang}rad)`, transformOrigin: '0 0', borderTop: `12px solid ${LCOL[i]}88`, borderRadius: 6 }} />
              <div style={{ position: 'absolute', left: tp.x - 55, top: tp.y - 32, width: 110, height: 64, borderRadius: 30, background: AMB, color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap' }}>÷3?</div>
            </div>
          );
        })}
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
void interpolate;
void clamp;
void Card;
void Badge;
void Eq;
void gc;
void vc;
void rc;
