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

export const SLUG = '2026-12-21-last-digit-on-top';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const PUR = C.violet;
const MID = '#f5a524';
const NAVY = '#1f2a44';
const PL = [PUR, MID, GRN];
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
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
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
    const toks = after.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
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
const pt = (c: string, s: string | number) => T`\textcolor{${c}}{${s}}`;
const mc = (s: string | number) => T`\textcolor{#f5a524}{${s}}`;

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
  x, y, start, end = INF, color, size = 48, center = false, soft = false, children,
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
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = true, w, children,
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

const cw = (t: string, color: string) => <span style={{ color }}>{t}</span>;
const tp = (s: string) => T`\textcolor{#7b61ff}{\text{${s}}}`;
const tm = (s: string) => T`\textcolor{#f5a524}{\text{${s}}}`;
const tg = (s: string) => T`\textcolor{#0cc281}{\text{${s}}}`;
const BLUE = C.blue;

/** Scene-relative frame of the nth spoken `word` (exact token from words.json) of line i. */
const w = (s: Scene, i: number, word: string, nth = 0, off = 0) => {
  const ws = WS(s, i);
  let seen = 0;
  for (const [t, fr] of ws) if (t === word && seen++ === nth) return s.lines[i].from + fr + off;
  throw new Error(`word "${word}" #${nth} not in line ${i} of ${s.id}`);
};

// ---------- the arcade scoreboard ----------
const BW = 690;
const Board: React.FC<{ cx: number; y: number; scale?: number; digits?: (string | number)[]; at?: number[]; lamp?: [number, number]; win?: boolean; start?: number; end?: number; labels?: boolean }> = ({
  cx, y, scale = 1, digits = ['?', '?', '?'], at: ats = [0, 0, 0], lamp, win = false, start = 0, end = INF, labels = false,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const th = labels ? 260 : 190;
  const ty = labels ? 84 : 20;
  const lit = (!!lamp && f >= lamp[0] && f < lamp[1]) || (win && f >= ats[2] + 14);
  return (
    <div style={{ position: 'absolute', left: cx - BW / 2, top: y, width: BW, height: th, transformOrigin: '50% 0', transform: `scale(${scale})`, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)), background: NAVY, borderRadius: 36, boxShadow: '0 10px 30px rgba(31,42,68,0.30)' }}>
      {labels && <div style={{ position: 'absolute', left: 36, top: 14, fontSize: 48, fontWeight: 900, letterSpacing: 5, color: '#9fb0d6' }}>SCORE</div>}
      {[0, 1, 2].map((i) => {
        const on = String(digits[i]) !== '?' && f >= ats[i];
        const p = on ? Math.min(1.08, pop(f, ats[i])) : 1;
        return (
          <div key={i} style={{ position: 'absolute', left: 30 + i * 166, top: ty, width: 150, height: 150, boxSizing: 'border-box', borderRadius: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 112, fontWeight: 900, transform: `scale(${p})`,
            background: on ? PL[i] : 'rgba(255,255,255,0.07)', color: on ? '#fff' : PL[i], border: on ? 'none' : `5px solid ${PL[i]}`, opacity: on ? 1 : 0.7 }}>
            {on ? digits[i] : '?'}
          </div>
        );
      })}
      <div style={{ position: 'absolute', left: 535, top: ty + 13, width: 124, height: 124, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900,
        background: lit ? OK : '#3a4668', color: lit ? '#fff' : '#7d8bb0', boxShadow: lit ? `0 0 40px ${OK}` : 'none' }}>
        {labels ? 'WIN' : ''}
      </div>
    </div>
  );
};

const Cabinet: React.FC<{ o?: number }> = ({ o = 1 }) => {
  if (o <= 0.01) return null;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o }}>
      <div style={{ position: 'absolute', left: 500, top: 130, width: 920, height: 530, boxSizing: 'border-box', borderRadius: '60px 60px 26px 26px', background: '#2b2f5a', border: '6px solid #171b3a', boxShadow: '0 14px 40px rgba(31,42,68,0.25)' }} />
      <div style={{ position: 'absolute', left: 540, top: 148, width: 840, height: 70, borderRadius: 20, background: PUR, color: '#fff', fontSize: 52, fontWeight: 900, letterSpacing: 12, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>ARCADE</div>
      <div style={{ position: 'absolute', left: 560, top: 232, width: 800, height: 300, borderRadius: 30, background: '#0e1430' }} />
      <div style={{ position: 'absolute', left: 540, top: 560, width: 840, height: 80, borderRadius: 20, background: '#3a3f78' }} />
      <div style={{ position: 'absolute', left: 690, top: 566, width: 10, height: 30, background: '#aeb4d8', borderRadius: 5 }} />
      <div style={{ position: 'absolute', left: 673, top: 566, width: 44, height: 44, borderRadius: '50%', background: RED }} />
      {[PUR, MID, GRN].map((c, i) => <div key={i} style={{ position: 'absolute', left: 1000 + i * 90, top: 582, width: 46, height: 46, borderRadius: '50%', background: c }} />)}
    </div>
  );
};

// ---------- small pieces ----------
const nd = (n: string) => <span>{n.split('').map((c, i) => <span key={i} style={{ color: PL[i] }}>{c}</span>)}</span>;
const Dots: React.FC<{ n: number }> = ({ n }) => (
  <span style={{ display: 'inline-flex', gap: 10, alignItems: 'center' }}>
    {Array.from({ length: n }, (_, i) => <span key={i} style={{ width: 30, height: 30, borderRadius: '50%', background: GRN, display: 'inline-block' }} />)}
  </span>
);
const Swap: React.FC<{ a: string; b: string; at: number; color: string }> = ({ a, b, at: t, color }) => {
  const f = useCurrentFrame();
  return <span style={{ color, fontWeight: 900 }}>{f >= t ? b : a}</span>;
};
const Tag: React.FC<{ color: string; children: React.ReactNode }> = ({ color, children }) => (
  <span style={{ background: color, color: '#fff', borderRadius: 999, padding: '0 24px', fontSize: 48, fontWeight: 900, whiteSpace: 'nowrap' }}>{children}</span>
);
const AnsBox: React.FC<{ value: string; at: number; w?: number }> = ({ value, at: t, w: bw = 170 }) => {
  const f = useCurrentFrame();
  const on = f >= t;
  return (
    <span style={{ display: 'inline-flex', width: bw, height: 84, boxSizing: 'border-box', alignItems: 'center', justifyContent: 'center', border: `5px ${on ? 'solid' : 'dashed'} ${on ? OK : MET}`, borderRadius: 18, background: on ? 'rgba(33,196,93,0.14)' : '#fff', fontSize: 64, fontWeight: 900, color: OK, transform: `scale(${on ? Math.min(1.12, pop(f, t)) : 1})` }}>
      {on ? value : ''}
    </span>
  );
};
const Slot: React.FC<{ x: number; y: number; start: number; lit: number; color: string }> = ({ x, y, start, lit, color }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const on = f >= lit;
  return <div style={{ position: 'absolute', left: x, top: y, width: 150, height: 150, boxSizing: 'border-box', borderRadius: 24, border: `6px ${on ? 'solid' : 'dashed'} ${on ? color : MET}`, background: on ? `${color}22` : '#fff', opacity: ease(f, start, 8), boxShadow: on ? `0 0 ${14 * Math.min(1, ease(f, lit, 10))}px ${color}` : 'none' }} />;
};
const Arrow: React.FC<{ x: number; y: number; len: number; start: number; up?: boolean; color?: string }> = ({ x, y, len, start, up = false, color = MET }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = ease(f, start, 14);
  return (
    <div style={{ position: 'absolute', left: x - 6, top: y, width: 12, height: len, opacity: p }}>
      <div style={{ position: 'absolute', left: 0, top: up ? 22 : 0, width: 12, height: len - 22, background: color, borderRadius: 6 }} />
      <div style={{ position: 'absolute', left: -19, top: up ? 0 : len - 30, width: 0, height: 0, borderLeft: '25px solid transparent', borderRight: '25px solid transparent', ...(up ? { borderBottom: `32px solid ${color}` } : { borderTop: `32px solid ${color}` }) }} />
    </div>
  );
};
const Glow: React.FC<{ x: number; y: number; w: number; h: number; start: number; color?: string; end?: number }> = ({ x, y, w: gw, h, start, color = MID, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: gw, height: h, boxSizing: 'border-box', borderRadius: 24, border: `5px solid ${color}`, background: `${color}1f`, opacity: ease(f, start, 8) }} />;
};

// ---------- question card, choices ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; s?: number; m1?: number; m2?: number; m3?: number }> = ({ x = 60, y = 150, w: cwid, sz, s = 0, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: cwid, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, s, 8) }}>
      How many {mk(m1, 'three-digit numbers')} have a {mk(m2, 'units digit')} that is {mk(m3, 'greater than the sum of the other two digits')}?
    </div>
  );
};
const VCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m?: number }> = ({ x = 60, y = 140, w: cwid, sz, m = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: cwid, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      How many three-digit numbers have a {mk(m, <span style={{ color: PUR, fontWeight: 900 }}>FIRST</span>)} digit greater than the sum of the other two digits?
    </div>
  );
};
const CHOICES = ['36', '45', '84', '100', '120'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, whiteSpace: 'nowrap', ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 4 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ position: 'relative', whiteSpace: 'nowrap', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? PUR : 'transparent'}`, borderRadius: 18, padding: '6px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : PUR, fontWeight: 900 }}>{'ABCDE'[i]}</span> {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- the staircase of row bars ----------
type Band = { n: number; at: number; color?: string };
type SRow = { label: string; labelAt?: number; count?: string; countAt?: number; bands: Band[]; pulse?: number; grey?: boolean };
const Stairs: React.FC<{ rows: SRow[]; y0: number; pitch: number; sq: number; gap: number; labelX?: number; countX?: number; barX?: number; color?: string; glow?: [number, number, number][]; end?: number }> = ({
  rows, y0, pitch, sq, gap, labelX = 60, countX = 138, barX = 232, color = GRN, glow = [], end = INF,
}) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, end - 7, 7) }}>
      {glow.map(([k, s, wd], gi) => (f >= s ? <div key={gi} style={{ position: 'absolute', left: labelX - 14, top: y0 + k * pitch - 2, width: wd, height: pitch + 2, boxSizing: 'border-box', borderRadius: 18, border: `5px solid ${MID}`, background: 'rgba(245,165,36,0.12)', opacity: ease(f, s, 8) }} /> : null))}
      {rows.map((r, k) => {
        const cy = y0 + k * pitch + pitch / 2;
        let j = 0;
        const la = r.labelAt ?? 0;
        return (
          <div key={k}>
            {r.label !== '' && f >= la && (
              <div style={{ position: 'absolute', left: labelX, top: cy - 30, width: 60, height: 60, borderRadius: '50%', background: color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, transform: `scale(${Math.min(1.1, pop(f, la))})` }}>{r.label}</div>
            )}
            {r.count !== undefined && f >= (r.countAt ?? 0) && (() => {
              const t = r.countAt ?? 0;
              const pl = r.pulse !== undefined ? Math.sin(Math.PI * Math.min(1, Math.max(0, (f - r.pulse) / 22))) : 0;
              return <div style={{ position: 'absolute', left: countX, top: cy - 31, fontSize: 48, fontWeight: 900, color: r.grey ? MET : C.ink, opacity: ease(f, t, 6), transform: `scale(${(r.grey ? 1 : Math.min(1.15, pop(f, t))) * (1 + 0.3 * pl)})`, transformOrigin: '0 50%' }}>{r.count}</div>;
            })()}
            {r.bands.map((b, bi) => {
              const stag = b.n <= 6 ? 4 : b.n <= 15 ? 2 : 1;
              return Array.from({ length: b.n }, (_, i) => {
                const idx = j++;
                const s = b.at + i * stag;
                if (f < s) return null;
                return <div key={`${bi}-${i}`} style={{ position: 'absolute', left: barX + idx * (sq + gap), top: cy - sq / 2, width: sq, height: sq, borderRadius: 3, background: b.color ?? color, opacity: ease(f, s, 5) }} />;
              });
            })}
          </div>
        );
      })}
    </div>
  );
};
const tri = (n: number) => (n * (n - 1)) / 2; // the row for last digit n

/** Mini bars for the trap cards: one thin bar per last digit 2..9. */
const MiniBars: React.FC<{ x: number; y: number; start: number; lit: number[]; litAt: number; litColor?: string; pitch?: number }> = ({ x, y, start, lit, litAt, litColor = RED, pitch = 26 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: ease(f, start, 8) }}>
      {[2, 3, 4, 5, 6, 7, 8, 9].map((d, k) => {
        const on = lit.includes(d) && f >= litAt;
        return <div key={d} style={{ position: 'absolute', left: 0, top: k * pitch, width: tri(d) * 9 + 9, height: pitch - 8, borderRadius: 4, background: on ? litColor : '#d5d9e6' }} />;
      })}
    </div>
  );
};

const RowChip: React.FC<{ x: number; y: number; start: number; num: string }> = ({ x, y, start, num }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', background: '#fff', border: '4px solid #cfd4e2', borderRadius: 999, padding: '0 20px', fontSize: 48, fontWeight: 900, lineHeight: 1.15, opacity: ease(f, start, 6), transform: `scale(${Math.min(1.1, pop(f, start))})`, transformOrigin: '0 50%' }}>{nd(num)}</div>;
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const rl = w(scene, 0, 'last'), rb = w(scene, 0, 'beats'), ro = w(scene, 0, 'other'), rt = w(scene, 0, 'two'), rc_ = w(scene, 0, 'combined');
  return (
    <>
      <Cabinet />
      <Board cx={960} y={262} labels lamp={[rc_, rc_ + 40]} />
      <Chip x={90} y={330} start={0} color="#cfd4e2" soft size={60}><span style={{ color: C.ink }}>Marcus</span></Chip>
      <EqSplit x={960} y={705} center size={66} parts={[
        [cw('last', GRN), rl], [W('>'), rb], [cw('first', PUR), ro], [W('+'), ro], [cw('middle', MID), rt],
        [<span key="w">→ <span style={{ color: OK, fontWeight: 900 }}>WIN</span></span>, rc_],
      ]} />
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 16);
  return (
    <>
      <Cabinet o={1 - ease(f, 0, 12)} />
      <Board cx={960 + (235 - 960) * k} y={262 + (128 - 262) * k} scale={1 - 0.5 * k} labels={k < 0.5} />
      <QCard y={290} w={1800} sz={52} s={14} m1={w(scene, 1, 'three-digit')} m2={w(scene, 2, 'units')} m3={w(scene, 2, 'greater')} />
      <ChoiceRow x={60} y={540} size={60} start={18} pulses={[w(scene, 3, 'thirty-six'), w(scene, 3, 'forty-five'), w(scene, 3, 'eighty-four'), w(scene, 3, 'one'), w(scene, 3, 'one', 1)]} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const fUnits = w(scene, 0, 'last'), fFirst = w(scene, 1, 'first'), fMid = w(scene, 1, 'middle');
  const e1 = w(scene, 2, 'nine', 1), e2 = w(scene, 3, 'thirteen');
  return (
    <>
      <QCard y={130} w={1800} sz={48} />
      <ChoiceRow x={60} y={318} size={48} />
      <EqSplit x={60} y={430} size={66} parts={[
        [cw('units', GRN), fUnits], [W('>'), w(scene, 1, 'greater')], [cw('first', PUR), fFirst], [W('+'), w(scene, 1, 'plus')], [cw('middle', MID), fMid],
      ]} />
      <Slot x={80} y={520} start={fUnits} lit={fFirst} color={PUR} />
      <Slot x={260} y={520} start={fUnits} lit={fMid} color={MID} />
      <Slot x={440} y={520} start={fUnits} lit={fUnits} color={GRN} />
      <Label x={155} y={686} start={fFirst} color={PUR}>first</Label>
      <Label x={335} y={686} start={fMid} color={MID}>middle</Label>
      <Label x={515} y={686} start={fUnits} color={GRN}>units</Label>
      <Label x={155} y={748} start={w(scene, 2, 'zero')} color={C.muted} weight={700}>1 to 9</Label>
      <Label x={335} y={748} start={w(scene, 2, 'middle')} color={C.muted} weight={700}>0 to 9</Label>
      {/* example 109 */}
      <Board cx={1140} y={440} scale={0.5} win digits={[1, 0, 9]} start={e1 - 51} at={[e1 - 51, e1 - 45, e1 - 39]} />
      <EqSplit x={1340} y={452} size={62} parts={[[T`${tp('1')} + ${tm('0')} < ${tg('9')}`, w(scene, 2, 'nine', 1)], [<span key="ok" style={{ color: OK, fontWeight: 900 }}>✓</span>, w(scene, 2, 'one', 2)]]} />
      {/* example 213 */}
      <Board cx={1140} y={590} scale={0.5} digits={[2, 1, 3]} start={e2} at={[e2, e2 + 5, e2 + 10]} />
      <EqSplit x={1340} y={602} size={62} parts={[[T`${tp('2')} + ${tm('1')} = ${tg('3')}`, w(scene, 3, 'three')]]} />
      <Chip x={1340} y={690} start={w(scene, 3, 'ties')} color={RED} soft size={50}>tie ✗</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard y={150} w={1240} sz={48} />
    <ChoiceRow x={60} y={430} size={48} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: one last digit at a time ----------
const Rows: SceneComponent = ({ scene }) => {
  const Y0 = 175, P = 68;
  const ry = (k: number) => Y0 + k * P;
  const B3 = BLUE;
  const rows: SRow[] = [
    { label: '0', labelAt: w(scene, 1, 'zero'), count: '0', countAt: w(scene, 1, 'nothing'), grey: true, bands: [] },
    { label: '1', labelAt: w(scene, 1, 'one'), count: '0', countAt: w(scene, 1, 'fits'), grey: true, bands: [] },
    { label: '2', labelAt: w(scene, 1, 'two'), count: '1', countAt: w(scene, 1, 'works'), bands: [{ n: 1, at: w(scene, 1, 'works') }], pulse: w(scene, 6, 'one', 1) },
    { label: '3', labelAt: w(scene, 2, 'three'), count: '3', countAt: w(scene, 3, 'three', 2), bands: [{ n: 3, at: w(scene, 3, 'three', 2) }], pulse: w(scene, 6, 'three') },
    { label: '4', labelAt: w(scene, 5, 'four'), count: '6', countAt: w(scene, 5, 'six'), bands: [{ n: 1, at: w(scene, 5, 'one'), color: PUR }, { n: 2, at: w(scene, 5, 'two'), color: MID }, { n: 3, at: w(scene, 5, 'three'), color: B3 }], pulse: w(scene, 6, 'six') },
    { label: '5', labelAt: w(scene, 6, 'ten'), count: '10', countAt: w(scene, 6, 'ten'), bands: [{ n: 10, at: w(scene, 6, 'ten') }] },
    { label: '6', labelAt: w(scene, 6, 'fifteen'), count: '15', countAt: w(scene, 6, 'fifteen'), bands: [{ n: 15, at: w(scene, 6, 'fifteen') }] },
    { label: '7', labelAt: w(scene, 7, 'twenty-one'), count: '21', countAt: w(scene, 7, 'twenty-one'), bands: [{ n: 21, at: w(scene, 7, 'twenty-one') }] },
    { label: '8', labelAt: w(scene, 7, 'twenty-eight'), count: '28', countAt: w(scene, 7, 'twenty-eight'), bands: [{ n: 28, at: w(scene, 7, 'twenty-eight') }] },
    { label: '9', labelAt: w(scene, 7, 'nine'), count: '36', countAt: w(scene, 7, 'nine'), bands: [{ n: 36, at: w(scene, 7, 'nine') }] },
  ];
  const cardEnd = at(scene, 6);
  return (
    <>
      <Label x={60} y={118} center={false} size={48} color={GRN} start={w(scene, 0, 'last')}>last digit</Label>
      <Stairs rows={rows} y0={Y0} pitch={P} sq={20} gap={3} glow={[[9, w(scene, 7, 'thirty-six'), 1090]]} />
      {/* row 2: 102 */}
      <RowChip x={330} y={ry(2) + 3} start={w(scene, 1, 'one', 1)} num="102" />
      {/* row 3: front sum, then the three numbers */}
      <EqSplit x={330} y={ry(3) - 8} size={64} parts={[[W('front sum ='), w(scene, 2, 'front')], [W('1'), w(scene, 2, 'one')], [W('or 2'), w(scene, 2, 'or')]]} />
      <RowChip x={900} y={ry(3) + 3} start={w(scene, 3, 'three')} num="103" />
      <RowChip x={1050} y={ry(3) + 3} start={w(scene, 3, 'thirteen')} num="113" />
      <RowChip x={1200} y={ry(3) + 3} start={w(scene, 3, 'two')} num="203" />
      {/* why three: front sum 1 -> 1 way, 2 -> 2 ways */}
      <Card x={960} y={540} w={900} h={230} start={w(scene, 4, 'front')} end={cardEnd} color="#c7ccdd" />
      <EqSplit x={1000} y={560} size={64} end={cardEnd} parts={[[W('front sum'), w(scene, 4, 'sum')], [W('1'), w(scene, 4, 'one')], [W('→ 1 way'), w(scene, 4, 'one', 1)], [<Dots key="d1" n={1} />, w(scene, 4, 'way')]]} />
      <EqSplit x={1000} y={660} size={64} end={cardEnd} parts={[[W('front sum'), w(scene, 4, 'sum', 1)], [W('2'), w(scene, 4, 'two')], [W('→ 2 ways'), w(scene, 4, 'two', 1)], [<Dots key="d2" n={2} />, w(scene, 4, 'ways')]]} />
      {/* row 4: 1 + 2 + 3 = 6 */}
      <EqSplit x={400} y={ry(4) - 8} size={64} parts={[[T`1`, w(scene, 5, 'one')], [T`+ 2`, w(scene, 5, 'two')], [T`+ 3`, w(scene, 5, 'three')], [T`= 6`, w(scene, 5, 'six')]]} lastColor={GRN} />
    </>
  );
};

// ---------- solution 1: add the rows ----------
const Add: SceneComponent = ({ scene }) => {
  const Y0 = 140, P = 78;
  const D = [2, 3, 4, 5, 6, 7, 8, 9];
  const rows: SRow[] = D.map((d) => ({ label: String(d), count: String(tri(d)), bands: [{ n: tri(d), at: -200 }] }));
  const grp = (k0: number, n: number, s: number, color: string) => <Glow key={k0} x={44} y={Y0 + k0 * P + 3} w={700} h={n * P - 4} start={s} color={color} />;
  const end3 = at(scene, 3);
  const endL = lineEnd(scene, 3);
  return (
    <>
      <Stairs rows={rows} y0={Y0} pitch={P} sq={12} gap={2} />
      {grp(0, 4, w(scene, 0, 'one'), MID)}
      {grp(4, 2, w(scene, 1, 'fifteen'), PUR)}
      {grp(6, 2, w(scene, 1, 'twenty-eight'), BLUE)}
      <EqSplit x={820} y={150} size={64} parts={[[T`1`, w(scene, 0, 'one')], [T`+ 3`, w(scene, 0, 'three')], [T`+ 6`, w(scene, 0, 'six')], [T`+ 10`, w(scene, 0, 'ten')], [T`= 20`, w(scene, 0, 'twenty')]]} lastColor={OK} />
      <EqSplit x={820} y={255} size={64} parts={[[T`15`, w(scene, 1, 'fifteen')], [T`+ 21`, w(scene, 1, 'twenty-one')], [T`= 36`, w(scene, 1, 'thirty-six')]]} lastColor={OK} />
      <EqSplit x={820} y={355} size={64} parts={[[T`28`, w(scene, 1, 'twenty-eight')], [T`+ 36`, w(scene, 1, 'thirty-six', 1)], [T`= 64`, w(scene, 1, 'sixty-four')]]} lastColor={OK} />
      <EqSplit x={820} y={480} size={64} parts={[[T`20`, w(scene, 2, 'twenty')], [T`+ 36`, w(scene, 2, 'thirty-six')], [T`+ 64`, w(scene, 2, 'sixty-four')], [T`=`, w(scene, 2, 'comes')], [<AnsBox key="b" value="120" at={end3} />, w(scene, 2, 'comes')]]} />
      <ChoiceRow x={780} y={640} size={48} start={w(scene, 2, 'comes')} greenAt={end3} />
      <Confetti x={1450} y={520} start={end3} seed={3} />
      <Chime start={endL} />
    </>
  );
};

// ---------- solution 2: the code ladder ----------
const BX = [560, 960, 1360];
const BY = 420, BHT = 140, BWD = 230;
const CodeBox: React.FC<{ i: number; start: number; value?: string; at: number }> = ({ i, start, value, at: t }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const on = value !== undefined && f >= t;
  return (
    <div style={{ position: 'absolute', left: BX[i] - BWD / 2, top: BY, width: BWD, height: BHT, boxSizing: 'border-box', borderRadius: 24, border: `6px ${on ? 'solid' : 'dashed'} ${on ? NAVY : MET}`, background: on ? '#fff' : 'rgba(255,255,255,0.5)', opacity: ease(f, start, 8), display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 104, fontWeight: 900, color: NAVY, transform: `scale(${on ? Math.min(1.08, pop(f, t)) : 1})` }}>
      {on ? value : ''}
    </div>
  );
};
const Less: React.FC<{ x: number; start: number; glow?: number }> = ({ x, start, glow = INF }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const g = f >= glow ? 1 : 0;
  return <div style={{ position: 'absolute', left: x - 40, top: BY + 10, width: 80, textAlign: 'center', fontSize: 100, fontWeight: 900, color: OK, opacity: ease(f, start, 8), textShadow: g ? `0 0 24px ${OK}` : 'none', transform: `scale(${1 + 0.25 * g * Math.sin(Math.PI * Math.min(1, (f - glow) / 24))})` }}>&lt;</div>;
};

const Code: SceneComponent = ({ scene }) => {
  const t217 = w(scene, 2, 'two');
  const L3 = at(scene, 3);
  const lessA = w(scene, 3, 'less'), lessB = w(scene, 4, 'less');
  return (
    <>
      <Board cx={960} y={125} scale={0.8} win digits={[2, 1, 7]} at={[t217, t217 + 5, t217 + 10]} />
      <Arrow x={960} y={292} len={110} start={w(scene, 0, 'into')} />
      <CodeBox i={0} start={w(scene, 0, 'three')} value="1" at={w(scene, 2, 'one')} />
      <CodeBox i={1} start={w(scene, 0, 'three')} value="3" at={w(scene, 2, 'three')} />
      <CodeBox i={2} start={w(scene, 0, 'three')} value="7" at={w(scene, 2, 'seven')} />
      <EqSplit x={BX[0]} y={572} center size={64} parts={[[cw('first', PUR), w(scene, 1, 'first')], [W('− 1'), w(scene, 1, 'one')]]} />
      <EqSplit x={BX[1]} y={572} center size={64} parts={[[cw('first', PUR), w(scene, 1, 'first', 1)], [W('+'), w(scene, 1, 'added')], [cw('middle', MID), w(scene, 1, 'added')]]} />
      <EqSplit x={BX[2]} y={572} center size={64} parts={[[cw('last', GRN), w(scene, 1, 'last')]]} />
      <Eq x={BX[0]} y={655} center start={w(scene, 2, 'one')} end={L3} tex={T`2 - 1 = 1`} size={60} />
      <Eq x={BX[1]} y={655} center start={w(scene, 2, 'three')} end={L3} tex={T`2 + 1 = 3`} size={60} />
      <Less x={760} start={w(scene, 2, 'strictly')} glow={lessA} />
      <Less x={1160} start={w(scene, 2, 'strictly', 0, 6)} glow={lessB} />
      <Chip x={1530} y={470} start={w(scene, 2, 'strictly')} color={OK} size={50}>strictly up</Chip>
      <EqSplit x={100} y={640} size={64} parts={[[T`${tm('middle')} = 0`, w(scene, 3, 'zero')], [T`\Rightarrow\ \text{front sum} = ${tp('first')}`, w(scene, 3, 'first')]]} />
      <EqSplit x={100} y={722} size={64} parts={[[T`${tp('first')} - 1`, w(scene, 3, 'first')], [T`<`, w(scene, 3, 'less')], [T`\text{front sum}`, w(scene, 3, 'front')]]} />
      <EqSplit x={980} y={722} size={64} parts={[[T`\text{front sum}`, w(scene, 4, 'front')], [T`<`, w(scene, 4, 'less')], [T`${tg('last')}`, w(scene, 4, 'last')], [<Tag key="r" color={OK}>our rule</Tag>, w(scene, 4, 'our')]]} />
    </>
  );
};

// ---------- solution 2: going back ----------
const Back: SceneComponent = ({ scene }) => {
  const L5 = at(scene, 4), L7 = at(scene, 6);
  const endL = lineEnd(scene, 6);
  const t3 = w(scene, 1, 'three'), t2 = w(scene, 1, 'two', 1), t9 = at(scene, 2);
  return (
    <>
      <Win from={0} to={L5}>
        <Board cx={960} y={125} scale={0.8} win digits={[3, 2, 9]} at={[t3, t2, t9]} />
        <Arrow x={960} y={292} len={110} start={w(scene, 0, 'back')} up />
        <CodeBox i={0} start={0} value="2" at={w(scene, 0, 'two')} />
        <CodeBox i={1} start={0} value="5" at={w(scene, 0, 'five')} />
        <CodeBox i={2} start={0} value="9" at={w(scene, 0, 'nine')} />
        <EqSplit x={BX[0]} y={572} center size={64} parts={[[cw('first', PUR), 0], [W('− 1'), 0]]} />
        <EqSplit x={BX[1]} y={572} center size={64} parts={[[cw('first', PUR), 0], [W('+'), 0], [cw('middle', MID), 0]]} />
        <EqSplit x={BX[2]} y={572} center size={64} parts={[[cw('last', GRN), 0]]} />
        <EqSplit x={90} y={650} size={62} parts={[[T`2`, w(scene, 1, 'two')], [T`+ 1`, w(scene, 1, 'one')], [T`= 3`, t3], [<Tag key="f" color={PUR}>first</Tag>, t3]]} />
        <EqSplit x={640} y={650} size={62} parts={[[T`3 +`, w(scene, 1, 'middle')], [<Swap key="s" a="?" b="2" at={t2} color={MID} />, w(scene, 1, 'makes')], [T`= 5`, w(scene, 1, 'five')], [<Tag key="m" color={MID}>middle</Tag>, t2]]} />
        <EqSplit x={1360} y={650} size={62} parts={[[T`3 + 2 < 9`, w(scene, 2, 'three', 1)], [<span key="ok" style={{ color: OK, fontWeight: 900 }}>✓</span>, w(scene, 2, 'works')]]} />
      </Win>
      <EqSplit x={90} y={745} size={64} parts={[[W('number ⇄'), w(scene, 3, 'number')], [W('3 different digits'), w(scene, 3, 'three')], [W('from 0'), w(scene, 3, 'zero')], [W('to 9'), w(scene, 3, 'nine')]]} />
      <EqSplit x={100} y={170} size={76} parts={[[T`10`, w(scene, 4, 'ten')], [T`\times 9`, w(scene, 4, 'nine')], [T`\times 8`, w(scene, 4, 'eight')], [T`= 720`, w(scene, 4, 'seven')]]} />
      <EqSplit x={100} y={300} size={76} parts={[[T`720 \div`, w(scene, 5, 'divide')], [T`6`, w(scene, 5, 'six')], [T`=`, w(scene, 5, 'get')], [<AnsBox key="b" value="120" at={L7} w={200} />, w(scene, 5, 'get')]]} />
      <Chip x={100} y={420} start={w(scene, 5, 'six')} color={PUR} soft size={50}>6 orders of the same 3 digits</Chip>
      <ChoiceRow x={100} y={530} size={48} start={w(scene, 5, 'divide')} greenAt={L7} />
      <Confetti x={800} y={330} start={L7} seed={5} />
      <Chip x={90} y={645} start={w(scene, 7, 'when')} color={GRN} soft size={48}>When to use it: long rows → one choice of 3 digits</Chip>
      <Chime start={endL} />
    </>
  );
};

// ---------- traps ----------
const TCW = 880, TCH = 350;
const TrapCard: React.FC<{ x: number; y: number; start: number; dimAt?: number; head: string; strikeAt: number; children: React.ReactNode }> = ({ x, y, start, dimAt = INF, head, strikeAt, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const [letter, val] = head.split(' ');
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: TCW, height: TCH, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - 0.55 * ease(f, dimAt, 10)) }}>
      <div style={{ position: 'absolute', left: 30, top: 14, fontSize: 60, fontWeight: 900, whiteSpace: 'nowrap' }}><span style={{ color: RED }}>{letter}</span> {val}</div>
      <Strike x={24} y={52} w={186} start={strikeAt} />
      {children}
    </div>
  );
};
const Slash: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x - 50, top: y - 5, width: 100 * ease(f, start, 10), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-55deg)' }} />;
};
const Traps: SceneComponent = ({ scene }) => {
  const s = [0, 1, 2, 3].map((i) => at(scene, i));
  const f = useCurrentFrame();
  const X = [60, 980], Y = [130, 500];
  // strike frames are scene-relative; TrapCard is scene-relative too (it only shifts the layout), so Strike uses scene frames directly
  return (
    <>
      <TrapCard x={X[0]} y={Y[0]} start={s[0]} dimAt={s[1]} head="A 36" strikeAt={w(scene, 0, 'what')}>
        <MiniBars x={40} y={106} start={w(scene, 0, 'only')} lit={[9]} litAt={w(scene, 0, 'nine')} />
        <EqSplit x={380} y={150} size={64} parts={[[W('only last digit'), w(scene, 0, 'last')], [cw('9', GRN), w(scene, 0, 'nine')]]} />
      </TrapCard>
      <TrapCard x={X[1]} y={Y[0]} start={s[1]} dimAt={s[2]} head="B 45" strikeAt={w(scene, 1, 'what')}>
        <Label x={40} y={130} center={false} size={50} color={RED} start={w(scene, 1, 'ties')}>only the ties</Label>
        <Board cx={190} y={210} scale={0.45} digits={[2, 1, 3]} at={[w(scene, 1, 'thirteen'), w(scene, 1, 'thirteen') + 4, w(scene, 1, 'thirteen') + 8]} />
        <EqSplit x={370} y={212} size={60} parts={[[T`2 + 1 = 3`, w(scene, 1, 'thirteen')]]} />
      </TrapCard>
      <TrapCard x={X[0]} y={Y[1]} start={s[2]} dimAt={s[3]} head="C 84" strikeAt={w(scene, 2, 'what')}>
        <Label x={40} y={130} center={false} size={50} color={RED} start={w(scene, 2, 'skipped')}>skip every middle 0</Label>
        <Board cx={190} y={210} scale={0.45} win digits={[1, 0, 9]} at={[w(scene, 2, 'nine'), w(scene, 2, 'nine') + 4, w(scene, 2, 'nine') + 8]} />
        <Slash x={190 - 3} y={210 + 43} start={w(scene, 2, 'nine') + 14} />
      </TrapCard>
      <TrapCard x={X[1]} y={Y[1]} start={s[3]} head="D 100" strikeAt={w(scene, 3, 'what')}>
        <MiniBars x={40} y={100} start={w(scene, 3, 'last')} lit={[6, 7, 8, 9]} litAt={w(scene, 3, 'six')} pitch={18} />
        <Label x={380} y={110} center={false} size={50} color={RED} start={w(scene, 3, 'last')}>only last digits</Label>
        <EqSplit x={380} y={170} size={64} parts={[[cw('6', GRN), w(scene, 3, 'six')], [W('to'), w(scene, 3, 'through')], [cw('9', GRN), w(scene, 3, 'nine')]]} />
        <EqSplit x={30} y={258} size={56} parts={[[T`36`, w(scene, 4, 'thirty-six')], [T`+ 28`, w(scene, 4, 'twenty-eight')], [T`+ 21`, w(scene, 4, 'twenty-one')], [T`+ 15`, w(scene, 4, 'fifteen')], [T`= 100`, w(scene, 4, 'one')]]} lastColor={RED} />
        {f >= w(scene, 4, 'is') && <svg style={{ position: 'absolute', left: 0, top: 0 }} width={868} height={338}><line x1={24} y1={235} x2={844} y2={30} stroke={RED} strokeWidth={12} strokeLinecap="round" strokeDasharray={900} strokeDashoffset={900 * (1 - ease(f, w(scene, 4, 'is'), 14))} /></svg>}
      </TrapCard>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const fFirst = w(scene, 0, 'first'), fOther = w(scene, 0, 'other');
  const t412 = w(scene, 1, 'four');
  return (
    <>
      <VCard w={1800} sz={60} m={fFirst} />
      <Slot x={100} y={400} start={fFirst} lit={fFirst} color={PUR} />
      <Slot x={280} y={400} start={fOther} lit={fOther} color={MID} />
      <Slot x={460} y={400} start={fOther} lit={fOther} color={GRN} />
      <Label x={175} y={566} start={fFirst} color={PUR}>first</Label>
      <Label x={355} y={566} start={fOther} color={MID}>middle</Label>
      <Label x={535} y={566} start={fOther} color={GRN}>units</Label>
      <EqSplit x={780} y={440} size={72} parts={[[cw('first', PUR), fFirst], [W('>'), w(scene, 0, 'beat')], [cw('middle', MID), w(scene, 0, 'sum')], [W('+'), w(scene, 0, 'sum')], [cw('units', GRN), fOther]]} />
      <Board cx={1130} y={640} scale={0.7} win digits={[4, 1, 2]} start={t412} at={[t412, t412 + 5, t412 + 10]} />
      <EqSplit x={1400} y={660} size={64} parts={[[T`${tp('4')} > ${tm('1')} + ${tg('2')}`, w(scene, 1, 'four', 1)], [<span key="ok" style={{ color: OK, fontWeight: 900 }}>✓</span>, w(scene, 1, 'two')]]} />
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VCard w={1240} sz={54} m={0} />
    <Board cx={560} y={520} scale={0.7} digits={[4, 1, 2]} />
    <EqSplit x={850} y={540} size={64} parts={[[T`${tp('4')} > ${tm('1')} + ${tg('2')}`, 0], [<span key="ok" style={{ color: OK, fontWeight: 900 }}>✓</span>, 0]]} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const Y0 = 175, P = 74;
  const t1 = w(scene, 0, 'one'), L3 = at(scene, 3);
  const ABOVE = w(scene, 1, 'and');
  const mid = (k: number): SRow => ({ label: '', bands: [{ n: tri(k + 2), at: ABOVE + (k - 3) * 8 }] });
  const rows: SRow[] = [
    { label: '1', labelAt: w(scene, 1, 'one'), count: '1', countAt: w(scene, 1, 'one'), bands: [{ n: 1, at: w(scene, 1, 'one') }] },
    { label: '2', labelAt: w(scene, 1, 'three'), count: '3', countAt: w(scene, 1, 'three'), bands: [{ n: 3, at: w(scene, 1, 'three') }] },
    { label: '3', labelAt: w(scene, 1, 'six'), count: '6', countAt: w(scene, 1, 'six'), bands: [{ n: 6, at: w(scene, 1, 'six') }] },
    mid(3), mid(4), mid(5), mid(6), mid(7),
    { label: '9', labelAt: w(scene, 1, 'nine'), count: '45', countAt: w(scene, 1, 'forty-five'), bands: [{ n: 45, at: w(scene, 1, 'forty-five') }] },
  ];
  const endL = lineEnd(scene, 3);
  return (
    <>
      <Label x={60} y={118} center={false} size={48} color={PUR} start={w(scene, 1, 'rows')}>first digit</Label>
      <Stairs rows={rows} y0={Y0} pitch={P} sq={14} gap={2} color={PUR} barX={232} />
      <Label x={90} y={Y0 + 3 * P + 40} start={ABOVE} size={70} color={C.muted}>⋮</Label>
      {/* L1 */}
      <Board cx={1380} y={540} scale={0.7} win digits={[1, 0, 0]} at={[t1, t1 + 5, t1 + 10]} />
      <EqSplit x={1380} y={705} center size={64} parts={[[T`0 + 0`, w(scene, 0, 'zero')], [T`< 1`, t1], [<span key="ok" style={{ color: OK, fontWeight: 900 }}>✓</span>, w(scene, 0, 'works')]]} />
      {/* L3, L4 */}
      <EqSplit x={420} y={205} size={64} parts={[[T`1 + 3 + 6 + \cdots + 45`, w(scene, 2, 'rows')], [T`=`, w(scene, 2, 'get')], [<AnsBox key="b" value="165" at={L3} />, w(scene, 2, 'get')]]} />
      <Chip x={420} y={320} start={w(scene, 2, 'nine')} color={PUR} soft size={50}>9 rows</Chip>
      <Confetti x={1000} y={250} start={L3} seed={7} />
      <Chime start={endL} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  return (
    <>
      <Card x={160} y={210} w={1600} h={200} start={0} color={GRN} />
      <EqSplit x={220} y={260} size={76} parts={[[W('Fix the winning digit'), w(scene, 0, 'fix')], [W('→ count each row'), w(scene, 0, 'count')], [W('→ add'), w(scene, 0, 'add')]]} />
      <Card x={160} y={470} w={1600} h={200} start={w(scene, 0, 'or')} color={PUR} />
      <EqSplit x={220} y={520} size={76} parts={[[W('Trade each number'), w(scene, 0, 'trade')], [W('for 3 different digits'), w(scene, 0, 'for')]]} />
      <SignOff start={at(scene, 1, 0.1)} text="Thanks for counting with me today!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-rows': Rows,
  'sol1-add': Add,
  'sol2-code': Code,
  'sol2-back': Back,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the scoreboard 217 with the WIN lamp lit and 2 + 1 < 7. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Which', 'Scores', <span key="w" style={{ color: RED }}>Win?</span>]}>
    <div style={{ position: 'relative', width: 680, height: 560 }}>
      <Board cx={340} y={60} scale={0.95} digits={[2, 1, 7]} at={[-20, -20, -20]} start={-20} labels lamp={[-20, INF]} />
      <div style={{ position: 'absolute', left: 0, top: 370, width: 680, display: 'flex', justifyContent: 'center' }}>
        <Tex tex={T`${pt(PUR, '2')} + ${pt(MID, '1')} < ${pt(GRN, '7')}`} size={110} />
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
void interpolate;
void clamp;
void CHIME;
