import { Fragment } from 'react';
import { staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, range } from '../../lib/anim';
import { Explainer, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-28-split-2025-digits-by-27';
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`);

const T = String.raw;
const GREEN = C.green;
const VIO = C.violet;
const RED = C.red;
const GOLD = '#f2a900';
const GREY = '#d5d9e4';

const pulse = (f: number, a: number, b: number) => ease(f, a, 5) * (1 - ease(f, b, 5));

// ---------- word timing (words.json) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] => {
  const w = (WORDS as unknown as Words)[`${s.id}:${i}`];
  if (!w) throw new Error(`no words for ${s.id}:${i}`);
  return w.flatMap(([x, f]) => x.split('-').map((p): [string, number] => [p, f]));
};
/** Scene-relative frame of a spoken phrase in line i; a phrase that isn't found throws. */
const wf = (s: Scene, i: number, phrase: string, nth = 0, off = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" (#${nth}) not in line ${i} of ${s.id}`);
};
/** Frames of a run of spoken words in order (other words in between are skipped). */
const sq = (s: Scene, i: number, words: string) => {
  const ws = WS(s, i);
  let cur = 0;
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
const K = (s: Scene) => (i: number, phrase: string, nth = 0, off = 0) => wf(s, i, phrase, nth, off);

// ---------- layout (base coordinates, 1920x1080) ----------
const COLS4 = [740, 900, 1060, 1220];
const COLS3 = [900, 1060, 1220];
const NAMES4 = ['Th', 'H', 'T', 'O'];
const NAMES3 = ['H', 'T', 'O'];
const Y = { lbl: 140, slot: 198, r1: 300, r2: 440, rule: 525, ans: 600, badge: 745 };
const PX = 1330; // right panel
const PW = 550;

// ---------- generic helpers ----------
const Fade: React.FC<{ start: number; out?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ start, out, children, style }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', whiteSpace: 'nowrap', ...style, ...s, opacity: o }}>{children}</div>;
};

/** A whole group of absolutely placed things that fades out together. */
const Gp: React.FC<{ out?: number; children: React.ReactNode }> = ({ out, children }) => {
  const f = useCurrentFrame();
  const o = out === undefined ? 1 : 1 - ease(f, out, 12);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: o }}>{children}</div>;
};

const Scaled: React.FC<{ s?: number; tx?: number; ty?: number; children: React.ReactNode }> = ({ s = 1, tx = 0, ty = 0, children }) => (
  <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transformOrigin: '0 0', transform: `translate(${tx}px, ${ty}px) scale(${s})` }}>{children}</div>
);

const Eq: React.FC<{ x: number; y: number; tex: string; start: number; out?: number; size?: number; color?: string; w?: number }> = ({ x, y, tex, start, out, size = 64, color = C.ink, w }) => (
  <Fade start={start} out={out} style={{ left: w ? x - w / 2 : x, top: y, width: w, textAlign: w ? 'center' : 'left' }}>
    <Tex tex={tex} size={size} color={color} />
  </Fade>
);

type Part = [string, number];
/** Several KaTeX parts on one baseline, each fading in when it is spoken. `swap` = [part index, frame, new tex]. */
const PartsRow: React.FC<{ parts: Part[]; size?: number; color?: string; lastColor?: string; swap?: [number, number, string] }> = ({ parts, size = 60, color = C.ink, lastColor, swap }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ display: 'flex', alignItems: 'baseline', whiteSpace: 'nowrap' }}>
      {parts.map(([t, s], i) => {
        const raw = swap && swap[0] === i && f >= swap[1] ? swap[2] : t;
        const op = /^([-+=]|\\times)/.test(raw);
        const tex = op ? `{}${raw}` : raw; // the empty group gives a leading operator its space on both sides
        const col = i === parts.length - 1 && lastColor ? lastColor : color;
        return (
          <span key={i} style={{ display: 'inline-block', marginLeft: i > 0 && !op ? 14 : 0, opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
            <Tex tex={tex} size={size} color={col} />
          </span>
        );
      })}
    </div>
  );
};
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; swap?: [number, number, string]; out?: number }> = ({ x, y, parts, size = 60, center, color, lastColor, swap, out }) => {
  const f = useCurrentFrame();
  const o = out === undefined ? 1 : 1 - ease(f, out, 10);
  if (f < parts[0][1] || o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: center ? 'translateX(-50%)' : undefined, opacity: o }}>
      <PartsRow parts={parts} size={size} color={color} lastColor={lastColor} swap={swap} />
    </div>
  );
};

const Note: React.FC<{ x: number; y: number; start: number; out?: number; color?: string; size?: number; w?: number; center?: boolean; weight?: number; children: React.ReactNode }> = ({ x, y, start, out, color = C.ink, size = 48, w, center, weight = 800, children }) => (
  <Fade start={start} out={out} style={{ left: center && w ? x - w / 2 : x, top: y, fontSize: Math.max(48, size), fontWeight: weight, color, width: w, textAlign: center ? 'center' : 'left', whiteSpace: 'normal', lineHeight: 1.25 }}>
    {children}
  </Fade>
);

const Mk: React.FC<{ x: number; y: number; ok: boolean; start: number; size?: number; out?: number }> = ({ x, y, ok, start, size = 64, out }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 8) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <svg width={size} height={size} viewBox="0 0 54 54" style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `scale(${0.7 + 0.3 * o})` }}>
      <circle cx={27} cy={27} r={27} fill={ok ? GREEN : RED} />
      {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
    </svg>
  );
};

type ChipKind = 'plain' | 'ok' | 'bad' | 'violet' | 'grey' | 'okline';
/** Chip: x is the left edge, or the centre when w is given. */
const Chip: React.FC<{ x: number; y: number; start: number; out?: number; kind?: ChipKind; size?: number; w?: number; flash?: [number, number]; pad?: string; children: React.ReactNode }> = ({ x, y, start, out, kind = 'plain', size = 52, w, flash, pad = '8px 24px', children }) => {
  const f = useCurrentFrame();
  const bg = kind === 'ok' ? GREEN : kind === 'bad' ? RED : kind === 'violet' ? VIO : kind === 'grey' ? '#e6e8ef' : C.card;
  const fg = kind === 'plain' || kind === 'grey' || kind === 'okline' ? C.ink : '#fff';
  const pl = flash ? pulse(f, flash[0], flash[1]) : 0;
  return (
    <Fade start={start} out={out} style={{ left: w ? x - w / 2 : x, top: y, width: w }}>
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', background: bg, color: fg, borderRadius: 18, padding: pad, fontSize: Math.max(48, size), fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', border: kind === 'okline' ? `5px solid ${GREEN}` : undefined, outline: pl > 0 ? `${6 * pl}px solid ${GOLD}` : undefined, transform: `scale(${1 + 0.06 * pl})` }}>
        {children}
      </div>
    </Fade>
  );
};

const PillBig: React.FC<{ x: number; y: number; w: number; start: number; out?: number; color?: string; size?: number; children: React.ReactNode }> = ({ x, y, w, start, out, color = GREEN, size = 72, children }) => (
  <Fade start={start} out={out} style={{ left: x - w / 2, top: y, width: w, textAlign: 'center' }}>
    <div style={{ display: 'inline-block', background: color, color: '#fff', borderRadius: 999, padding: '8px 48px', fontSize: Math.max(48, size), fontWeight: 900 }}>{children}</div>
  </Fade>
);

// ---------- digit tiles ----------
type TK = 'n' | 'faint' | 'q' | 'ans' | 'vio' | 'ok' | 'bad';
const TILE_STYLE: Record<TK, { bg: string; border: string; color: string; dash?: boolean }> = {
  n: { bg: C.card, border: GREY, color: C.ink },
  faint: { bg: 'rgba(255,255,255,0.45)', border: '#e8ebf2', color: '#c3c8d4' },
  q: { bg: C.card, border: GREY, color: C.muted, dash: true },
  ans: { bg: 'rgba(33,196,93,0.10)', border: '#9ad8b4', color: '#4b8f67' },
  vio: { bg: C.violetSoft, border: VIO, color: VIO },
  ok: { bg: 'rgba(33,196,93,0.12)', border: GREEN, color: C.ink },
  bad: { bg: 'rgba(239,67,67,0.10)', border: RED, color: RED },
};

const Tile: React.FC<{ d: string; x: number; y: number; start?: number; out?: number; kind?: TK; glow?: [number, number]; fs?: number }> = ({ d, x, y, start = -20, out, kind = 'n', glow, fs }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 12);
  const o = p * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  const st = TILE_STYLE[kind];
  const gl = glow ? pulse(f, glow[0], glow[1]) : 0;
  return (
    <div style={{ position: 'absolute', left: x - 60, top: y - 65 + (1 - p) * 18, width: 120, height: 130, opacity: o, boxSizing: 'border-box', borderRadius: 22, background: st.bg, border: `5px ${st.dash ? 'dashed' : 'solid'} ${st.border}`, boxShadow: gl > 0 ? `0 0 ${30 * gl}px ${8 * gl}px ${GOLD}` : '0 4px 14px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: fs ?? (d.length > 1 ? 52 : 84), fontWeight: 900, color: st.color, whiteSpace: 'nowrap' }}>
      {d}
    </div>
  );
};

/** One number as a row of tiles, right-aligned to the columns. Leading zeros are faint. */
const NumRow: React.FC<{ digits: string | string[]; cols: number[]; y: number; start?: number; stagger?: number; out?: number; kinds?: (TK | undefined)[]; glow?: [number, number] }> = ({ digits, cols, y, start = -20, stagger = 4, out, kinds, glow }) => {
  const ds = typeof digits === 'string' ? digits.split('') : digits;
  let lead = true;
  return (
    <>
      {ds.map((d, i) => {
        const isLead = lead && d === '0' && i < ds.length - 1;
        if (d !== '0') lead = false;
        const k: TK = kinds?.[i] ?? (isLead ? 'faint' : d === '?' ? 'q' : 'n');
        return <Tile key={i} d={d} x={cols[i + cols.length - ds.length]} y={y} start={start + i * stagger} out={out} kind={k} glow={glow} />;
      })}
    </>
  );
};

/** Column labels, plus sign, rule line and the fixed answer row. */
const Frame: React.FC<{ cols: number[]; ans: string; start?: number; out?: number; labels?: boolean; rowLabels?: boolean; ansStart?: number; ansGlow?: [number, number]; pn?: string }> = ({ cols, ans, start = -20, out, labels = true, rowLabels = false, ansStart, ansGlow, pn = 'partner = 2025 − n' }) => {
  const names = cols.length === 4 ? NAMES4 : NAMES3;
  return (
    <>
      {labels && cols.map((x, i) => (
        <Note key={i} x={x} y={Y.lbl - 48} w={120} center start={start} out={out} size={48} color={C.muted}>{names[i]}</Note>
      ))}
      <Note x={cols[0] - 120} y={Y.r2 - 56} w={80} center start={start} out={out} size={84} color={C.muted} weight={900}>+</Note>
      <Fade start={start} out={out} style={{ left: cols[0] - 90, top: Y.rule - 3, width: cols[cols.length - 1] - cols[0] + 180, height: 6, background: 'rgba(51,51,51,0.35)', borderRadius: 3 }}>{null}</Fade>
      <NumRow digits={ans} cols={cols} y={Y.ans} start={ansStart ?? start + 8} out={out} kinds={ans.split('').map(() => 'ans' as TK)} glow={ansGlow} />
      {rowLabels && (
        <>
          <Note x={90} y={Y.r1 - 40} w={480} start={start} out={out} size={64} weight={900} color={C.ink}>
            <div style={{ textAlign: 'right' }}>n</div>
          </Note>
          <Note x={90} y={Y.r2 - 58} w={480} start={start} out={out} size={48} weight={800} color={C.ink}>
            <div style={{ textAlign: 'right' }}>{pn.split('|').map((l, i) => <div key={i}>{l}</div>)}</div>
          </Note>
        </>
      )}
    </>
  );
};

/** A purple carry "1" that hops from column `col+1` into the slot above column `col`. */
const Carry: React.FC<{ cols: number[]; col: number; start: number; hop?: boolean; out?: number }> = ({ cols, col, start, hop = true, out }) => {
  const f = useCurrentFrame();
  const x2 = cols[col];
  const x1 = cols[col + 1];
  const o = ease(f, start - 6, 6) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  const p = hop ? ease(f, start, 24) : 1;
  const tx = x1 + (x2 - x1) * p;
  const ty = Y.slot - 4 * 44 * p * (1 - p);
  const trail = hop ? 1 - ease(f, start + 24, 20) * 0.6 : 0;
  return (
    <>
      {hop && (
        <svg style={{ position: 'absolute', left: 0, top: 0, opacity: o * trail * 0.7, pointerEvents: 'none' }} width={1920} height={1080}>
          <path d={`M${x1} ${Y.slot} Q${(x1 + x2) / 2} ${Y.slot - 88} ${x2} ${Y.slot}`} stroke={VIO} strokeWidth={5} strokeDasharray="4 12" strokeLinecap="round" fill="none" />
        </svg>
      )}
      <div style={{ position: 'absolute', left: tx - 30, top: ty - 33, width: 60, height: 66, opacity: o, borderRadius: 14, background: C.violetSoft, border: `4px solid ${VIO}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, color: VIO }}>1</div>
    </>
  );
};

/** Column-pair total badge under the answer row. `plus` = a purple "+1" for the carry coming in. */
const Badge: React.FC<{ cols: number[]; col: number; lines: string[]; start: number; out?: number; kind?: 'plain' | 'bad' | 'ok'; size?: number; plus?: boolean }> = ({ cols, col, lines, start, out, kind = 'plain', size = 52, plus }) => (
  <Fade start={start} out={out} style={{ left: cols[col] - 78, top: Y.badge - 52, width: 156 }}>
    <div style={{ boxSizing: 'border-box', background: C.card, border: `4px solid ${kind === 'bad' ? RED : kind === 'ok' ? GREEN : GREY}`, borderRadius: 18, padding: '4px 0', textAlign: 'center', fontSize: size, fontWeight: 900, lineHeight: 1.12, boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>
      {lines.map((l, i) => <div key={i} style={i > 0 ? { fontSize: Math.max(48, size * 0.92), color: C.muted } : undefined}>{i === 0 ? l : l}{i === 0 && plus ? <span style={{ color: VIO }}>+1</span> : null}</div>)}
    </div>
  </Fade>
);

/** Number of ways for a column, under its badge. */
const Ways: React.FC<{ cols: number[]; col: number; n: number; start: number; out?: number }> = ({ cols, col, n, start, out }) => (
  <Chip x={cols[col]} y={772} w={116} start={start} out={out} kind="ok" size={48} pad="2px 16px">{n}</Chip>
);

const ColBand: React.FC<{ cols: number[]; col: number; start: number; out?: number }> = ({ cols, col, start, out }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: cols[col] - 76, top: 228, width: 152, height: 442, borderRadius: 28, background: 'rgba(242,169,0,0.14)', border: `4px solid rgba(242,169,0,0.55)`, opacity: o }} />;
};

/** Digit-total card on the right panel; the total shows when it is said. */
const DSum: React.FC<{ x?: number; y: number; start: number; totalAt: number; out?: number; expr: string; total: string }> = ({ x = PX, y, start, totalAt, out, expr, total }) => {
  const f = useCurrentFrame();
  return (
    <Fade start={start} out={out} style={{ left: x, top: y, width: PW }}>
      <div style={{ boxSizing: 'border-box', background: C.card, borderRadius: 24, padding: '14px 24px 8px', boxShadow: '0 6px 20px rgba(30,40,80,0.09)' }}>
        <div style={{ fontSize: 48, fontWeight: 800, color: C.muted }}>digit total</div>
        <div style={{ fontSize: 50, fontWeight: 900, lineHeight: 1.2 }}>{expr}</div>
        <div style={{ fontSize: 100, fontWeight: 900, color: GREEN, lineHeight: 1.1, opacity: ease(f, totalAt, 8) }}>= {total}</div>
      </div>
    </Fade>
  );
};

/** 0-9 strip with the digits that work lit (right panel). */
const Strip: React.FC<{ lo: number; hi: number; start: number; lit: number; out?: number; label: string }> = ({ lo, hi, start, lit, out, label }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  const p = ease(f, lit, 10);
  return (
    <div style={{ position: 'absolute', left: PX, top: 160, width: PW, opacity: o }}>
      <div style={{ fontSize: 52, fontWeight: 800 }}>{label}</div>
      <div style={{ display: 'flex', marginTop: 12 }}>
        {range(10).map((d) => {
          const on = p > 0.5 && d >= lo && d <= hi;
          return (
            <div key={d} style={{ width: 55, height: 80, boxSizing: 'border-box', borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 50, fontWeight: 900, background: on ? GREEN : C.card, color: on ? '#fff' : C.muted, border: `3px solid ${on ? GREEN : GREY}` }}>{d}</div>
          );
        })}
      </div>
    </div>
  );
};

// ---------- question cards ----------
const CHOICES = ['694', '840', '984', '1104', '1624'];
const QCard: React.FC<{ scene?: Scene; x?: number; y?: number; w?: number; size?: number; start?: number }> = ({ scene, x = 100, y = 140, w = 1720, size = 54, start = 0 }) => {
  const f = useCurrentFrame();
  const t = (i: number, ph: string) => (scene ? wf(scene, i, ph) : 99999);
  const tx = (s: string) => <Tex tex={s} size={size + 2} />;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '28px 44px', fontSize: size, fontWeight: 600, lineHeight: 1.55, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, start) }}>
      Let {tx('S(m)')} be the sum of the digits of {tx('m')}. For how many integers {tx('n')} with{' '}
      <Mark on={t(1, 'from')}>{tx(T`1 \le n \le 2024`)}</Mark> is <Mark on={t(2, 'add')}>{tx(T`{S(n) + S(2025 - n)}`)}</Mark>{' '}
      <Mark on={t(3, 'divisible')}>divisible by {tx('27')}</Mark>?
    </div>
  );
};

const VCard: React.FC<{ scene?: Scene; x?: number; y?: number; w?: number; size?: number }> = ({ scene, x = 100, y = 190, w = 1720, size = 58 }) => {
  const f = useCurrentFrame();
  const tx = (s: string) => <Tex tex={s} size={size + 2} />;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '30px 44px', fontSize: size, fontWeight: 600, lineHeight: 1.55, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
      How many {tx('n')} with <Mark on={scene ? wf(scene, 0, 'one') : 0}>{tx(T`1 \le n \le 323`)}</Mark> make the digit sum of {tx('n')} plus the digit sum of{' '}
      <Mark on={scene ? wf(scene, 0, 'three') : 0}>{tx('324 - n')}</Mark> divisible by {tx('27')}?
    </div>
  );
};

const ChoiceRow: React.FC<{ x: number; y: number; lit?: number[]; ok?: number; size?: number }> = ({ x, y, lit, ok, size = 60 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22 }}>
      {CHOICES.map((v, i) => {
        const good = ok !== undefined && i === 2 && ease(f, ok, 10) > 0;
        const pl = lit ? pulse(f, lit[i], lit[i] + 40) : 0;
        return (
          <div key={i} style={{ position: 'relative', background: good ? GREEN : C.card, color: good ? '#fff' : C.ink, borderRadius: 18, padding: '10px 26px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', outline: pl > 0 ? `${6 * pl}px solid ${GOLD}` : undefined }}>
            <span style={{ color: good ? '#fff' : C.muted, fontSize: Math.max(48, size), marginRight: 12 }}>{'ABCDE'[i]}</span>
            {v}
            {good && <Mk x={size * 2.3} y={-30} ok start={ok!} size={56} />}
          </div>
        );
      })}
    </div>
  );
};

// ---------- the two hook boards ----------
const TwoBoards: React.FC<{ p: number; glow?: [number, number]; wig?: number }> = ({ p, glow, wig = 99999 }) => {
  const f = useCurrentFrame();
  const s = 0.7 - 0.28 * p;
  const top = 220 + (650 - 220) * p;
  const ty = top - 235 * s;
  const boards: [number, string, string, number][] = [
    [520, '1000', '1025', 0],
    [1400, '0999', '1026', 1],
  ];
  return (
    <>
      {boards.map(([cx, a, b, k]) => {
        const w = pulse(f, wig + 14 * k, wig + 14 * k + 22);
        return (
          <Scaled key={k} s={s} tx={cx - 980 * s} ty={ty}>
            <Frame cols={COLS4} ans="2025" labels={false} start={-20} ansStart={-20} ansGlow={p === 0 ? glow : undefined} />
            <NumRow digits={a} cols={COLS4} y={Y.r1} start={-20 + k * 4} stagger={3} />
            <NumRow digits={b} cols={COLS4} y={Y.r2} start={-12 + k * 4} stagger={3} />
            <div style={{ position: 'absolute', left: 620, top: 750, width: 720, display: 'flex', justifyContent: 'center', opacity: 1 - p, transform: `scale(${1 + 0.07 * w})` }}>
              <div style={{ background: C.card, borderRadius: 24, padding: '8px 36px', fontSize: 78, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', outline: `${6 * w}px solid ${GOLD}` }}>
                digits add to <span style={{ color: GOLD }}>?</span>
              </div>
            </div>
          </Scaled>
        );
      })}
    </>
  );
};

// ---------- pause ----------
/** The empty column board, small, under the pause card. */
const PauseBoard: React.FC<{ cols: number[]; ans: string }> = ({ cols, ans }) => (
  <Scaled s={0.55} tx={725 - 0.55 * ((cols[0] + cols[cols.length - 1]) / 2)} ty={465}>
    <Frame cols={cols} ans={ans} labels={false} start={-20} />
    <NumRow digits={cols.map(() => '?')} cols={cols} y={Y.r1} />
    <NumRow digits={cols.map(() => '?')} cols={cols} y={Y.r2} />
  </Scaled>
);
const makePause = (kind: 'q' | 'v'): SceneComponent => ({ scene }) => (
  <>
    {kind === 'q' ? (
      <>
        <QCard x={100} y={150} w={1250} size={48} />
        <ChoiceRow x={100} y={475} size={48} />
        <PauseBoard cols={COLS4} ans="2025" />
      </>
    ) : (
      <>
        <VCard x={100} y={190} w={1250} size={48} />
        <PauseBoard cols={COLS3} ans="324" />
      </>
    )}
    <Countdown scene={scene} seconds={5} x={1620} y={600} tick={TICK} />
  </>
);

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const k = K(scene);
  const f = useCurrentFrame();
  const g = k(1, 'guess');
  const m = k(0, 'two thousand');
  return (
    <>
      <Fade start={-20} style={{ left: 460, top: 100, width: 1000, textAlign: 'center', fontSize: 54, fontWeight: 900 }}>Which pair&apos;s digits add up to more?</Fade>
      <TwoBoards p={0} glow={[m, m + 30]} wig={g} />
      <Fade start={g} style={{ left: 760, top: 720, width: 400, textAlign: 'center' }}>
        <div style={{ display: 'inline-block', background: C.primary, color: '#fff', borderRadius: 999, padding: '6px 54px', fontSize: 80, fontWeight: 900, transform: `scale(${1 + 0.05 * pulse(f, g + 14, g + 30)})` }}>Guess!</div>
      </Fade>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const k = K(scene);
  const f = useCurrentFrame();
  const p = ease(f, 0, 24);
  return (
    <>
      <TwoBoards p={p} />
      <QCard scene={scene} x={100} y={130} w={1720} size={54} start={4} />
      <ChoiceRow x={160} y={520} lit={[k(4, 'six'), k(4, 'eight'), k(4, 'nine'), k(4, 'one thousand one'), k(4, 'or')]} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const k = K(scene);
  const o = k(1, 'thirty');
  return (
    <>
      <Frame cols={COLS4} ans="2025" rowLabels start={-20} pn="partner|= 2025 − n" />
      <NumRow digits="????" cols={COLS4} y={Y.r1} start={-16} stagger={3} out={o} />
      <NumRow digits="????" cols={COLS4} y={Y.r2} start={-12} stagger={3} out={o} />
      <NumRow digits="0030" cols={COLS4} y={Y.r1} start={o + 2} stagger={4} />
      <NumRow digits="1995" cols={COLS4} y={Y.r2} start={k(1, 'one thousand')} stagger={4} />
      <Chip x={PX - 20} y={Y.r1 - 40} start={k(1, 'three')} size={52}>3 + 0 = 3</Chip>
      <Chip x={PX - 20} y={Y.r2 - 40} start={k(1, 'twenty four')} size={52}>1+9+9+5 = 24</Chip>
      <PillBig x={PX + 240} y={Y.rule + 20} w={440} start={k(1, 'twenty seven')} size={64}>3 + 24 = 27</PillBig>
      <Chip x={980} y={745} w={1300} start={k(0, 'a multiple')} size={50}>digit total = a multiple of 27</Chip>
    </>
  );
};

// ----- Solution 1: count the carries -----
const SolCarry: SceneComponent = ({ scene }) => {
  const k = K(scene);
  const o1 = scene.lines[1].from;
  const t9 = k(0, 'nine', 0, -4);
  const hop3 = k(4, 'carries', 0, -6);
  return (
    <>
      <Frame cols={COLS4} ans="2025" start={-20} />
      <NumRow digits="1000" cols={COLS4} y={Y.r1} start={-16} stagger={3} out={o1} />
      <NumRow digits="1025" cols={COLS4} y={Y.r2} start={-12} stagger={3} out={o1} />
      <NumRow digits="0999" cols={COLS4} y={Y.r1} start={o1 + 2} stagger={3} />
      <NumRow digits="1026" cols={COLS4} y={Y.r2} start={o1 + 6} stagger={3} />
      <DSum y={210} start={k(0, 'the digits')} totalAt={t9} out={t9 + 64} expr="1+0+0+0 + 1+0+2+5" total="9" />
      <DSum y={210} start={k(1, 'the digits')} totalAt={k(1, 'thirty six', 0, -4)} expr="9+9+9 + 1+0+2+6" total="36" />
      {/* L2: the ones column */}
      <ColBand cols={COLS4} col={3} start={k(2, 'add')} out={k(3, 'a')} />
      <Chip x={COLS4[3]} y={Y.badge - 40} w={300} start={k(2, 'nine')} out={k(3, 'a')} size={56}>9 + 6 = 15</Chip>
      <Chip x={PX} y={540} start={k(2, 'write')} out={k(3, 'a')} size={52}>write 5</Chip>
      <Carry cols={COLS4} col={2} start={k(2, 'carry')} />
      {/* L3: it costs nine */}
      <Eq x={980} y={Y.badge - 60} w={1300} tex={T`10 \to 1`} size={80} start={k(3, 'ten')} out={k(4, 'this')} />
      <Chip x={PX} y={510} start={k(3, 'nine')} kind="bad" size={60}>−9</Chip>
      <Note x={PX} y={620} w={PW} start={k(3, 'every')} size={56} color={RED} weight={900}>Every carry costs 9</Note>
      {/* L4: three carries */}
      <Carry cols={COLS4} col={1} start={hop3} />
      <Carry cols={COLS4} col={0} start={hop3 + 14} />
      <Chip x={PX + 130} y={510} start={hop3 + 20} kind="bad" size={60}>−9</Chip>
      <Chip x={PX + 260} y={510} start={hop3 + 34} kind="bad" size={60}>−9</Chip>
      <EqSplit
        x={880}
        y={Y.badge - 60}
        center
        size={72}
        parts={[[T`\underbrace{9}_{\text{digits of 2025}}`, k(4, 'nine')], [T`+ 3 \times 9`, k(4, 'three', 1)], [T`= 36`, k(4, 'thirty six')]]}
      />
    </>
  );
};

const RuleCard: React.FC<{ lines: string[]; size: number; w: number; bord?: number }> = ({ lines, size, w, bord = 5 }) => (
  <div style={{ boxSizing: 'border-box', width: w, background: C.card, border: `${bord}px solid ${VIO}`, borderRadius: 28, padding: '14px 24px', textAlign: 'center', fontSize: size, fontWeight: 900, lineHeight: 1.25, boxShadow: '0 8px 24px rgba(30,40,80,0.12)' }}>
    {lines.map((l, i) => <div key={i} style={i === lines.length - 1 ? { color: VIO } : undefined}>{l}</div>)}
  </div>
);

const SolTwo: SceneComponent = ({ scene }) => {
  const k = K(scene);
  const f = useCurrentFrame();
  const rows: [string, string, boolean][] = [
    ['0 carries', '9', false],
    ['1 carry', '18', false],
    ['2 carries', '27', true],
    ['3 carries', '36', false],
  ];
  const tot = [k(2, 'nine'), k(2, 'eighteen'), k(2, 'twenty seven'), k(2, 'thirty six')];
  const o1 = scene.lines[1].from;
  const dim = k(3, 'multiple');
  return (
    <>
      {/* L0: big rule card */}
      <Fade start={k(0, 'the two')} out={o1} style={{ left: 330, top: 190, width: 1260 }}>
        <div style={{ boxSizing: 'border-box', background: C.card, border: `6px solid ${VIO}`, borderRadius: 32, padding: '30px 40px', textAlign: 'center', fontSize: 84, fontWeight: 900, lineHeight: 1.3, boxShadow: '0 8px 24px rgba(30,40,80,0.12)' }}>
          <div style={{ opacity: ease(f, k(0, 'the two'), 8) }}>digit sum of n</div>
          <div style={{ opacity: ease(f, k(0, 'add'), 8) }}>+ digit sum of partner</div>
          <div style={{ color: VIO }}>
            <span style={{ opacity: ease(f, k(0, 'to'), 8) }}>= </span>
            <span style={{ opacity: ease(f, k(0, 'nine'), 8) }}>9</span>
            <span style={{ opacity: ease(f, k(0, 'plus'), 8) }}> + 9 × carries</span>
          </div>
        </div>
      </Fade>
      <Fade start={k(0, 'nine')} out={o1} style={{ left: 330, top: 700, width: 1260, textAlign: 'center', fontSize: 56, fontWeight: 800, color: VIO }}>the first 9 is 2 + 0 + 2 + 5</Fade>
      {/* L1..: board + small rule card */}
      <Gp>
        <Frame cols={COLS4} ans="2025" start={o1 + 2} labels />
        <NumRow digits="0999" cols={COLS4} y={Y.r1} start={o1 + 2} stagger={0} />
        <NumRow digits="1026" cols={COLS4} y={Y.r2} start={o1 + 2} stagger={0} />
        <Carry cols={COLS4} col={2} start={k(1, 'three')} />
        <Carry cols={COLS4} col={1} start={k(1, 'three', 0, 10)} />
        <Carry cols={COLS4} col={0} start={k(1, 'three', 0, 20)} />
        <Fade start={o1 + 4} out={dim} style={{ left: PX, top: 130, width: PW }}>
          <RuleCard lines={['digit total', '= 9 + 9 × carries']} size={48} w={PW} />
        </Fade>
        <Tile d="1" x={COLS4[0] - 160} y={Y.ans} start={k(1, 'fifth')} kind="q" />
        <Mk x={COLS4[0] - 160 - 84} y={Y.ans - 90} ok={false} start={k(1, 'fifth', 0, 14)} size={64} />
        <Mk x={COLS4[0] - 160 - 28} y={Y.slot - 30} ok={false} start={k(1, 'a carry')} size={56} />
        <Note x={COLS4[0] - 160} y={Y.ans + 76} w={420} center start={k(1, 'thousands')} size={48} color={RED}>no carry out here</Note>
        {/* L2: the table */}
        {rows.map(([lab, t, good], i) => {
          const g = good ? 0 : ease(f, dim, 10);
          return (
            <Fade key={i} start={k(2, 'zero', 0, 6 * i)} style={{ left: PX, top: 330 + i * 100, width: PW, height: 82 }}>
              <div style={{ boxSizing: 'border-box', width: PW, height: 82, background: C.card, borderRadius: 18, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 26px', fontSize: 52, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', opacity: 1 - 0.62 * g, border: good && ease(f, k(3, 'twenty seven'), 10) > 0 ? `5px solid ${GREEN}` : '5px solid transparent' }}>
                <span>{lab}</span>
                <span style={{ fontWeight: 900, opacity: ease(f, tot[i], 8) }}>{t}</span>
              </div>
            </Fade>
          );
        })}
        <Chip x={PX + PW / 2} y={180} w={PW} start={k(3, 'exactly')} kind="okline" size={56}>exactly 2 carries</Chip>
      </Gp>
    </>
  );
};

const SolColumns: SceneComponent = ({ scene }) => {
  const k = K(scene);
  const m = k(0, 'matching');
  return (
    <>
      <Frame cols={COLS4} ans="2025" start={-20} />
      <NumRow digits="????" cols={COLS4} y={Y.r1} start={-16} stagger={3} />
      <NumRow digits="????" cols={COLS4} y={Y.r2} start={-12} stagger={3} />
      {range(4).map((i) => (
        <Tile key={i} d={'2025'[i]} x={COLS4[i]} y={Y.ans} start={-20} kind="ans" glow={[m + 22 * i, m + 22 * i + 24]} />
      ))}
      <Badge cols={COLS4} col={3} lines={['5', 'or 15']} start={k(1, 'five')} />
      <Badge cols={COLS4} col={2} lines={['2', 'or 12']} start={k(1, 'two')} />
      <Badge cols={COLS4} col={1} lines={['0', 'or 10']} start={k(2, 'zero')} />
      <Badge cols={COLS4} col={0} lines={['2']} start={k(2, 'exactly')} />
      <Note x={PX} y={250} w={PW} start={k(1, 'counting')} size={52} color={VIO}>counting a carry in</Note>
    </>
  );
};

const SolCase1: SceneComponent = ({ scene }) => {
  const k = K(scene);
  const f = useCurrentFrame();
  const names = ['ones + tens', 'tens + hundreds', 'ones + hundreds'];
  const lit = k(0, 'case one');
  const zero = k(1, 'zero');
  const ten = k(2, 'ten');
  return (
    <>
      <Frame cols={COLS4} ans="2025" start={-20} />
      <NumRow digits="????" cols={COLS4} y={Y.r1} start={-16} stagger={3} />
      <NumRow digits="????" cols={COLS4} y={Y.r2} start={-12} stagger={3} />
      {names.map((n, i) => {
        const on = i === 0 && f >= lit;
        return (
          <Fade key={n} start={k(0, 'pick', 0, 8 * i)} style={{ left: PX, top: 170 + i * 100, width: PW }}>
            <div style={{ boxSizing: 'border-box', width: PW, textAlign: 'center', background: C.card, borderRadius: 18, padding: '8px 0', fontSize: 52, fontWeight: 900, border: `5px solid ${on ? GREEN : GREY}`, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', color: on || i === 0 ? C.ink : C.muted }}>{n}</div>
          </Fade>
        );
      })}
      <Carry cols={COLS4} col={2} start={k(0, 'ones', 0, 4)} />
      {/* L1: the carry from the tens lands over the hundreds */}
      <Carry cols={COLS4} col={1} start={k(1, 'carry')} />
      <Badge cols={COLS4} col={1} lines={['0']} start={k(1, 'hundreds', 1)} out={ten} />
      <Mk x={COLS4[1] - 32} y={Y.badge + 22} ok={false} start={zero} out={ten} size={64} />
      {/* L2: so the hundreds make ten and carry again */}
      <Badge cols={COLS4} col={1} lines={['10']} start={ten} kind="bad" />
      <Carry cols={COLS4} col={0} start={k(2, 'third')} />
      <PillBig x={PX + PW / 2} y={560} w={PW} start={k(2, 'impossible')} color={RED} size={64}>impossible</PillBig>
      <Note x={PX} y={470} w={PW} start={k(2, 'third')} size={52} color={VIO}>a third carry</Note>
    </>
  );
};

const CaseBoard: React.FC<{ carries: number[]; carryAt: number[] }> = ({ carries, carryAt }) => (
  <>
    <Frame cols={COLS4} ans="2025" start={-20} />
    <NumRow digits="????" cols={COLS4} y={Y.r1} start={-16} stagger={3} />
    <NumRow digits="????" cols={COLS4} y={Y.r2} start={-12} stagger={3} />
    {carries.map((c, i) => <Carry key={c} cols={COLS4} col={c} start={carryAt[i]} />)}
  </>
);

const Prod: React.FC<{ nums: string[]; at: number[]; res: string; resAt: number; y?: number; size?: number }> = ({ nums, at: ts, res, resAt, y = 560, size = 60 }) => (
  <>
    <EqSplit x={PX} y={y} size={size} parts={nums.map((n, i): Part => [i === 0 ? n : T`\times ${n}`, ts[i]])} />
    <Eq x={PX} y={y + 100} tex={`= ${res}`} size={96} start={resAt} color={GREEN} />
  </>
);

const SolCase2: SceneComponent = ({ scene }) => {
  const k = K(scene);
  const pairs = [k(1, 'five'), k(1, 'twelve'), k(1, 'nine'), k(1, 'and')];
  return (
    <>
      <CaseBoard carries={[1, 0]} carryAt={[k(0, 'tens'), k(0, 'hundreds')]} />
      {/* L1: pair totals, ones up; a carry coming in is shown in purple */}
      <Badge cols={COLS4} col={3} lines={['5']} start={pairs[0]} />
      <Badge cols={COLS4} col={2} lines={['12']} start={pairs[1]} />
      <Badge cols={COLS4} col={1} lines={['9']} start={pairs[2]} plus />
      <Badge cols={COLS4} col={0} lines={['1']} start={pairs[3]} plus />
      {/* L2-L5: ways per column */}
      <Strip lo={0} hi={5} start={k(2, 'ones')} lit={k(2, 'zero')} out={k(3, 'tens')} label="ones digit of n" />
      <Strip lo={3} hi={9} start={k(3, 'tens')} lit={k(3, 'three')} out={k(4, 'hundreds')} label="tens digit of n" />
      <Strip lo={0} hi={9} start={k(4, 'hundreds')} lit={k(4, 'any')} out={k(5, 'thousands')} label="hundreds digit" />
      <Strip lo={0} hi={1} start={k(5, 'thousands')} lit={k(5, 'thousands', 0, 20)} out={k(5, 'six')} label="thousands digit" />
      <Note x={PX} y={335} w={PW} start={k(2, 'six')} out={k(3, 'tens')} size={56} color={GREEN} weight={900}>6 ways</Note>
      <Note x={PX} y={335} w={PW} start={k(3, 'seven')} out={k(4, 'hundreds')} size={56} color={GREEN} weight={900}>7 ways</Note>
      <Note x={PX} y={335} w={PW} start={k(4, 'ten', 1)} out={k(5, 'thousands')} size={56} color={GREEN} weight={900}>10 ways</Note>
      <Note x={PX} y={335} w={PW} start={k(5, 'two')} out={k(5, 'six')} size={56} color={GREEN} weight={900}>2 ways</Note>
      <Eq x={PX} y={440} tex={T`2 + 3 = 5`} size={64} start={k(2, 'its')} out={k(3, 'tens')} />
      <Note x={PX} y={540} w={PW} start={k(2, 'its')} out={k(3, 'tens')} size={48} color={C.muted}>the partner&apos;s digit is fixed</Note>
      <Ways cols={COLS4} col={3} n={6} start={k(2, 'six')} />
      <Ways cols={COLS4} col={2} n={7} start={k(3, 'seven')} />
      <Ways cols={COLS4} col={1} n={10} start={k(4, 'ten', 1)} />
      <Ways cols={COLS4} col={0} n={2} start={k(5, 'two')} />
      <Prod nums={['6', '7', '10', '2']} at={sq(scene, 5, 'six seven ten two')} res="840" resAt={k(5, 'eight hundred forty')} />
    </>
  );
};

const SolCase3: SceneComponent = ({ scene }) => {
  const k = K(scene);
  return (
    <>
      <CaseBoard carries={[2, 0]} carryAt={[k(0, 'ones'), k(0, 'hundreds')]} />
      <Badge cols={COLS4} col={3} lines={['15']} start={k(0, 'fifteen')} />
      <Badge cols={COLS4} col={2} lines={['1']} start={k(0, 'one')} plus />
      <Badge cols={COLS4} col={1} lines={['10']} start={k(0, 'ten')} />
      <Badge cols={COLS4} col={0} lines={['1']} start={k(0, 'one', 1)} plus />
      <Strip lo={6} hi={9} start={k(1, 'ones')} lit={k(1, 'six')} out={k(1, 'tens')} label="ones digit of n" />
      <Strip lo={0} hi={1} start={k(1, 'tens')} lit={k(1, 'zero')} out={k(2, 'hundreds')} label="tens digit of n" />
      <Strip lo={1} hi={9} start={k(2, 'hundreds')} lit={k(2, 'one')} out={k(2, 'thousands')} label="hundreds digit" />
      <Strip lo={0} hi={1} start={k(2, 'thousands')} lit={k(2, 'thousands', 0, 20)} out={k(3, 'four')} label="thousands digit" />
      <Note x={PX} y={335} w={PW} start={k(1, 'four')} out={k(1, 'tens')} size={56} color={GREEN} weight={900}>4 ways</Note>
      <Note x={PX} y={335} w={PW} start={k(1, 'two')} out={k(2, 'hundreds')} size={56} color={GREEN} weight={900}>2 ways</Note>
      <Eq x={PX} y={440} tex={T`1 + \text{carry } 1 = 2`} size={60} start={k(1, 'tens')} out={k(2, 'hundreds')} />
      <Note x={PX} y={335} w={PW} start={k(2, 'nine', 1)} out={k(2, 'thousands')} size={56} color={GREEN} weight={900}>9 ways</Note>
      <Note x={PX} y={335} w={PW} start={k(2, 'two')} out={k(3, 'four')} size={56} color={GREEN} weight={900}>2 ways</Note>
      <Ways cols={COLS4} col={3} n={4} start={k(1, 'four')} />
      <Ways cols={COLS4} col={2} n={2} start={k(1, 'two')} />
      <Ways cols={COLS4} col={1} n={9} start={k(2, 'nine', 1)} />
      <Ways cols={COLS4} col={0} n={2} start={k(2, 'two')} />
      <Prod nums={['4', '2', '9', '2']} at={sq(scene, 3, 'four two nine two')} res="144" resAt={k(3, 'one hundred')} y={300} />
    </>
  );
};

const SolAnswer: SceneComponent = ({ scene }) => {
  const k = K(scene);
  const end = lineEnd(scene, 0);
  return (
    <>
      <EqSplit x={960} y={150} center size={110} parts={[['840', k(0, 'eight')], ['+ 144', k(0, 'one')], ['= 984', k(0, 'nine')]]} />
      <ChoiceRow x={160} y={440} ok={end} lit={[k(0, 'eight', 0, -999), k(0, 'eight', 0, -999), k(0, 'c'), k(0, 'c', 0, -999), k(0, 'c', 0, -999)]} />
      <Answer x={960} y={725} value="984" start={end} chime={CHIME} />
      <Confetti x={960} y={725} start={end} seed={7} />
    </>
  );
};

// ----- Solution 2: take away the rest -----
const Sol2: SceneComponent = ({ scene }) => {
  const k = K(scene);
  const f = useCurrentFrame();
  const q = (a: string[]) => a;
  const rowsY = [366, 456, 546, 636, 726];
  const pat = [q(['2', '0', '2', '5']), q(['2', '0', '1', '15']), q(['1', '10', '2', '5']), q([]), q(['1', '9', '11', '15'])];
  const labels = ['no carries', 'ones only', 'hundreds only', 'tens only', 'all three'];
  const start = [k(2, 'no'), k(3, 'one'), k(4, 'one'), k(5, 'a'), k(6, 'three')];
  const prods: [string[], number[], string, number][] = [
    [['6', '3', '1', '3'], sq(scene, 2, 'six three one three'), '54', k(2, 'fifty four')],
    [['4', '2', '1', '3'], sq(scene, 3, 'four two one three'), '24', k(3, 'twenty four')],
    [['6', '3', '9', '2'], sq(scene, 4, 'six three nine two'), '324', k(4, 'three hundred')],
    [[], [], '', 0],
    [['4', '8', '10', '2'], sq(scene, 6, 'four eight ten two'), '640', k(6, 'six hundred')],
  ];
  return (
    <>
      <PillBig x={960} y={360} w={1700} start={k(0, 'count')} out={scene.lines[1].from} color={VIO} size={72}>all splits − the ones we don&apos;t want</PillBig>
      <Eq x={90} y={125} tex={T`n = 0 \text{ to } 2025`} size={64} start={k(1, 'zero')} />
      <EqSplit
        x={420}
        y={205}
        size={64}
        swap={[5, k(7, 'nine hundred'), T`= 984`]}
        lastColor={GREEN}
        parts={[
          ['2026', k(1, 'two thousand', 1)],
          [T`- 54`, k(2, 'fifty four')],
          [T`- 24`, k(3, 'twenty four')],
          [T`- 324`, k(4, 'three hundred')],
          [T`- 640`, k(6, 'six hundred')],
          [T`= \,?`, k(1, 'splits')],
        ]}
      />
      {/* the two extra ends */}
      <Chip x={960} y={122} w={400} start={k(2, 'includes')} out={k(3, 'one')} kind="violet" size={48}>0 + 2025</Chip>
      <Chip x={1420} y={122} w={400} start={k(2, 'includes', 0, 28)} out={k(3, 'one')} kind="violet" size={48}>2025 + 0</Chip>
      {/* column names over the pair totals */}
      {NAMES4.map((n, j) => (
        <Note key={n} x={1255 + j * 150} y={300} w={134} center start={start[0] + 4 * j} color={C.muted}>{n}</Note>
      ))}
      {rowsY.map((y, i) => (
        <Fragment key={i}>
          <Fade start={start[i]} style={{ left: 90, top: y + 8, width: 330, fontSize: 48, fontWeight: 900, color: i === 3 ? C.muted : C.ink }}>{labels[i]}</Fade>
          {i !== 3 && (
            <>
              <EqSplit x={480} y={y} size={60} parts={[...prods[i][0].map((n, j): Part => [j === 0 ? n : T`\times ${n}`, prods[i][1][j]]), [`= ${prods[i][2]}`, prods[i][3]]]} lastColor={RED} />
              {pat[i].map((v, j) => (
                <Chip key={j} x={1255 + j * 150} y={y + 3} w={134} start={start[i] + 4 * j} kind="grey" size={52} pad="2px 16px">{v}</Chip>
              ))}
            </>
          )}
        </Fragment>
      ))}
      <Mk x={470} y={rowsY[3] + 2} ok={false} start={k(5, 'impossible')} size={64} />
      <Note x={560} y={rowsY[3] + 8} w={900} start={k(5, 'impossible')} size={48} color={RED}>impossible: hundreds carry too</Note>
    </>
  );
};

// ----- traps -----
const TrapCard: React.FC<{ x: number; y: number; w?: number; letter: string; start: number; rows: Part[][]; note?: string; noteAt?: number }> = ({ x, y, w = 850, letter, start, rows, note, noteAt = start }) => (
  <Fade start={start} style={{ left: x, top: y, width: w }}>
    <div style={{ boxSizing: 'border-box', width: w, background: C.card, borderRadius: 26, border: `5px solid ${RED}`, padding: '12px 28px', boxShadow: '0 6px 20px rgba(239,67,67,0.12)', display: 'flex', alignItems: 'center', gap: 22 }}>
      <div style={{ width: 70, height: 70, flexShrink: 0, borderRadius: 35, background: RED, color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{letter}</div>
      <div style={{ minHeight: 80 * rows.length }}>
        {rows.map((r, i) => <div key={i} style={{ height: 80 }}><PartsRow parts={r} size={62} /></div>)}
        {note ? <NoteIn at={noteAt}>{note}</NoteIn> : null}
      </div>
    </div>
  </Fade>
);
const NoteIn: React.FC<{ at: number; children: React.ReactNode }> = ({ at: a, children }) => {
  const f = useCurrentFrame();
  return <div style={{ fontSize: 48, fontWeight: 800, color: C.muted, opacity: ease(f, a, 8), whiteSpace: 'nowrap' }}>{children}</div>;
};

const Traps: SceneComponent = ({ scene }) => {
  const k = K(scene);
  return (
    <>
      <TrapCard
        x={70}
        y={130}
        w={1780}
        letter="A"
        start={k(0, 'choice')}
        rows={[
          [[T`\textcolor{#ef4343}{\cancel{9}} + 9 \times \text{carries}`, k(0, 'forget')]],
          [[T`0 \text{ or } 3 \text{ carries:}`, k(1, 'zero')], ['54', k(1, 'fifty four')], [T`+ 640`, k(1, 'six hundred')], [T`= 694`, k(1, 'forty', 0, 24)], [T`\;(\text{with } n = 0,\ 2025)`, k(1, 'forty', 0, 40)]],
        ]}
      />
      <TrapCard x={70} y={345} letter="B" start={k(2, 'choice')} rows={[[['840', k(2, 'eight')], [T`+ \textcolor{#c3c8d4}{144}`, k(2, 'one hundred')]]]} note="case two alone" noteAt={k(2, 'case')} />
      <TrapCard
        x={990}
        y={345}
        letter="D"
        start={k(3, 'choice')}
        rows={[[['2025 \\to', k(3, 'split')], [T`2\textcolor{#ef4343}{20}5`, k(3, 'two thousand')]]]}
        note="0 and 2 swapped: 1104"
        noteAt={k(3, 'by')}
      />
      <TrapCard
        x={70}
        y={555}
        letter="E"
        start={k(4, 'choice')}
        rows={[
          [['1624', k(4, 'one thousand')], [T`= 984 + 640`, k(4, 'lets')]],
        ]}
        note="36 isn't a multiple of 27"
        noteAt={k(4, 'but')}
      />
    </>
  );
};

// ----- variant -----
const Variant: SceneComponent = ({ scene }) => <VCard scene={scene} x={160} y={250} w={1600} size={64} />;

const VarAnswer: SceneComponent = ({ scene }) => {
  const k = K(scene);
  const ends = lineEnd(scene, 3);
  const s3 = scene.lines[3].from;
  return (
    <>
      <Frame cols={COLS3} ans="324" start={-20} />
      <NumRow digits="???" cols={COLS3} y={Y.r1} start={-16} stagger={3} />
      <NumRow digits="???" cols={COLS3} y={Y.r2} start={-12} stagger={3} />
      {/* L0 */}
      <EqSplit x={PX} y={170} size={64} parts={[[T`3 + 2 + 4`, k(0, 'three')], [T`= 9`, k(0, 'nine')]]} out={k(1, 'only')} />
      <EqSplit x={PX} y={290} size={64} parts={[[T`9 + 2 \times 9 = 27`, k(0, 'once')]]} out={k(1, 'only')} />
      {/* L1 */}
      <Tile d="1" x={COLS3[0] - 160} y={Y.ans} start={k(1, 'only')} kind="q" />
      <Mk x={COLS3[0] - 160 - 84} y={Y.ans - 90} ok={false} start={k(1, 'only', 0, 14)} size={64} />
      <Note x={COLS3[0] - 270} y={Y.ans + 76} w={340} center start={k(1, 'only', 0, 20)} size={48} color={RED}>no carry out</Note>
      <Carry cols={COLS3} col={1} start={k(1, 'carry')} />
      <Carry cols={COLS3} col={0} start={k(1, 'both')} />
      <Badge cols={COLS3} col={2} lines={['14']} start={k(1, 'fourteen')} />
      <Badge cols={COLS3} col={1} lines={['11']} start={k(1, 'eleven')} plus />
      <Badge cols={COLS3} col={0} lines={['2']} start={k(1, 'two')} plus />
      {/* L2 */}
      <Strip lo={5} hi={9} start={k(2, 'ones')} lit={k(2, 'fourteen')} out={k(2, 'tens')} label="ones digit of n" />
      <Strip lo={2} hi={9} start={k(2, 'tens')} lit={k(2, 'eleven')} out={k(2, 'hundreds')} label="tens digit of n" />
      <Strip lo={0} hi={2} start={k(2, 'hundreds')} lit={k(2, 'two')} out={s3} label="hundreds digit" />
      <Note x={PX} y={335} w={PW} start={k(2, 'five')} out={k(2, 'tens')} size={56} color={GREEN} weight={900}>5 ways</Note>
      <Note x={PX} y={335} w={PW} start={k(2, 'eight')} out={k(2, 'hundreds')} size={56} color={GREEN} weight={900}>8 ways</Note>
      <Note x={PX} y={335} w={PW} start={k(2, 'three')} out={s3} size={56} color={GREEN} weight={900}>3 ways</Note>
      <Ways cols={COLS3} col={2} n={5} start={k(2, 'five')} />
      <Ways cols={COLS3} col={1} n={8} start={k(2, 'eight')} />
      <Ways cols={COLS3} col={0} n={3} start={k(2, 'three')} />
      {/* L3 */}
      <EqSplit x={PX} y={400} size={66} parts={[...sq(scene, 3, 'five eight three').map((t, i): Part => [i === 0 ? '5' : i === 1 ? T`\times 8` : T`\times 3`, t]), [T`= 120`, k(3, 'one hundred')]]} lastColor={GREEN} />
      <Answer x={PX + 275} y={700} value="120" start={ends} chime={CHIME} />
      <Confetti x={PX + 275} y={700} start={ends} seed={11} />
    </>
  );
};

// ----- recap -----
const Recap: SceneComponent = ({ scene }) => {
  const k = K(scene);
  const f = useCurrentFrame();
  const a = k(1, 'digit');
  const b = k(1, 'carry');
  const c = k(1, 'counted');
  const sp = (st: number): React.CSSProperties => ({ opacity: ease(f, st, 8), display: 'inline-block', whiteSpace: 'pre', transform: `translateY(${(1 - ease(f, st, 10)) * 14}px)` });
  return (
    <>
      <Fade start={k(0, 'every')} style={{ left: 160, top: 170, width: 1600, textAlign: 'center', fontSize: 112, fontWeight: 900 }}>
        Each carry costs <span style={{ color: RED }}>9</span>
      </Fade>
      <Fade start={k(0, 'carry')} style={{ left: 0, top: 345, width: 1920, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 36 }}>
        <div style={{ background: C.violetSoft, border: `5px solid ${VIO}`, borderRadius: 22, width: 130, height: 140, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 90, fontWeight: 900, color: VIO }}>1</div>
        <div style={{ background: RED, color: '#fff', borderRadius: 18, padding: '4px 30px', fontSize: 80, fontWeight: 900 }}>−9</div>
      </Fade>
      <div style={{ position: 'absolute', left: 80, top: 560, width: 1760, textAlign: 'center', fontSize: 80, fontWeight: 900, whiteSpace: 'nowrap' }}>
        <span style={sp(a)}>digit total</span>
        <span style={{ ...sp(b), color: VIO }}> → carries</span>
        <span style={sp(c)}> → count pairs</span>
      </div>
      <SignOff start={k(2, 'keep')} text="Keep that pencil moving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause('q'),
  'sol1-carry': SolCarry,
  'sol1-two': SolTwo,
  'sol1-columns': SolColumns,
  'sol1-case1': SolCase1,
  'sol1-case2': SolCase2,
  'sol1-case3': SolCase3,
  'sol1-answer': SolAnswer,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: makePause('v'),
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail: the 999 + 1026 column board with a big "digits: ?" chip. No carries, no 36, no 984.
const tile = (c: string, faint: boolean) => (
  <div style={{ width: 84, height: 96, boxSizing: 'border-box', borderRadius: 18, background: faint ? 'rgba(255,255,255,0.5)' : C.card, border: `5px solid ${faint ? '#e8ebf2' : GREY}`, color: faint ? '#c3c8d4' : C.ink, fontSize: 70, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 5px 14px rgba(30,40,80,0.10)' }}>{c}</div>
);
const trow = (s: string) => {
  let lead = true;
  return (
    <div style={{ display: 'flex', gap: 10 }}>
      {s.split('').map((c, i) => {
        const faint = lead && c === '0' && i < s.length - 1;
        if (c !== '0') lead = false;
        return <span key={i}>{tile(c, faint)}</span>;
      })}
    </div>
  );
};

export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Guess', 'the', <span key="t" style={{ color: RED }}>Total!</span>]}>
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 8 }}>
      {trow('0999')}
      <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
        <span style={{ fontSize: 70, fontWeight: 900, color: C.muted, width: 50, textAlign: 'center' }}>+</span>
        {trow('1026')}
      </div>
      <div style={{ width: '100%', height: 6, background: 'rgba(51,51,51,0.35)', borderRadius: 3 }} />
      <div style={{ display: 'flex', gap: 10 }}>
        {'2025'.split('').map((c, i) => (
          <div key={i} style={{ width: 84, textAlign: 'center', fontSize: 70, fontWeight: 900, color: '#4b8f67' }}>{c}</div>
        ))}
      </div>
      <div style={{ alignSelf: 'center', marginTop: 28, background: C.card, border: `7px solid ${GOLD}`, borderRadius: 30, padding: '8px 40px', fontSize: 96, fontWeight: 900, color: GOLD, boxShadow: '0 6px 18px rgba(30,40,80,0.12)', whiteSpace: 'nowrap' }}>digits: ?</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
