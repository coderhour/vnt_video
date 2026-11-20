import React from 'react';
import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-11-19-powers-of-2-lead-1';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const ONE = C.primary; // leading 1
const AMB = '#f5a524'; // leading 2
const LAB = C.violet; // row labels
const OK = C.green;
const RED = C.red;
const INK = C.ink;
const MUTED = C.muted;
const EMPTY = '#cfd5e2';

const cv = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

// ---------- voice timing (words.json = speech timing of every WAV) ----------
type WJ = Record<string, [string, number][] | [number, number][]>;
const WJS = WORDS as unknown as WJ;
/** Scene-relative frame of a spoken phrase in line i. `skip` = which word of the phrase to return, `nth` = which occurrence. */
const wf = (s: Scene, i: number, phrase: string, skip = 0, nth = 0) => {
  const ws = WJS[`${s.id}:${i}`] as [string, number][];
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1];
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
const segs = (s: Scene, i: number) => (WJS[`${s.id}:${i}:segs`] as [number, number][]).map(([a, b]) => [s.lines[i].from + a, s.lines[i].from + b] as const);
/** Frame just after the last spoken sound of line i. */
const lineEnd = (s: Scene, i: number) => {
  const g = segs(s, i);
  return g[g.length - 1][1] + 6;
};
/** Frame where speech resumes after the longest silence in line i (the <short pause>). */
const pauseEnd = (s: Scene, i: number, idx?: number) => {
  const g = segs(s, i);
  if (idx !== undefined) return g[idx][0];
  let best = 1;
  let gap = -1;
  for (let k = 1; k < g.length; k++) {
    const d = g[k][0] - g[k - 1][1];
    if (d > gap) {
      gap = d;
      best = k;
    }
  }
  return g[best][0];
};
/** Stagger step so n items starting at t0 finish before `limit`. */
const step = (t0: number, limit: number, n: number, max = 8) => Math.max(2, Math.min(max, Math.floor((limit - t0) / Math.max(1, n))));

// ---------- small building blocks ----------
const Chip: React.FC<{ x: number; y: number; start: number; color?: string; size?: number; pad?: number; end?: number; cx?: boolean; solid?: boolean; dashed?: boolean; strike?: number; children: React.ReactNode }> = ({ x, y, start, color = INK, size = 50, pad = 30, end, cx = false, solid = false, dashed = false, strike, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (end !== undefined ? fadeTo(f, end, 0, 10) : 1);
  if (o <= 0.01) return null;
  const sp = strike !== undefined ? ease(f, strike, 14) : 0;
  const inner = (
    <div style={{ position: 'relative', background: solid ? color : C.card, border: `5px ${dashed ? 'dashed' : 'solid'} ${color}`, color: solid ? '#fff' : color, borderRadius: 999, padding: `4px ${pad}px`, fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 6px 20px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', gap: 14, opacity: o, transform: `translateY(${(1 - ease(f, start, 10)) * 24}px)` }}>
      {children}
      {sp > 0 && <div style={{ position: 'absolute', left: -8, top: '50%', height: 8, width: `calc(${sp * 100}% + 16px)`, background: RED, borderRadius: 5, marginTop: -4 }} />}
    </div>
  );
  return cx ? <div style={{ position: 'absolute', left: x - 700, top: y, width: 1400, display: 'flex', justifyContent: 'center' }}>{inner}</div> : <div style={{ position: 'absolute', left: x, top: y }}>{inner}</div>;
};

/** Plain text at (x, y); `align: center` centres on x. `strike` draws a red line through it from that frame. */
const Tx: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; strike?: number; align?: 'left' | 'center'; w?: number; dim?: number; children: React.ReactNode }> = ({ x, y, start, end, size = 52, color = INK, weight = 800, strike, align = 'left', w = 1000, dim, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (end !== undefined ? fadeTo(f, end, 0, 10) : 1) * (dim !== undefined ? fadeTo(f, dim, 0.3, 10) : 1);
  if (o <= 0.01) return null;
  const sp = strike !== undefined ? ease(f, strike, 14) : 0;
  const inner = (
    <div style={{ position: 'relative', display: 'inline-block', whiteSpace: 'nowrap', fontSize: size, fontWeight: weight, color, lineHeight: 1.2 }}>
      {children}
      {sp > 0 && <div style={{ position: 'absolute', left: -10, top: '52%', height: 8, width: `calc(${sp * 100}% + 20px)`, background: RED, borderRadius: 5 }} />}
    </div>
  );
  return (
    <div style={{ position: 'absolute', left: align === 'center' ? x - w / 2 : x, top: y, width: align === 'center' ? w : undefined, textAlign: align, opacity: o, transform: `translateY(${(1 - ease(f, start, 10)) * 14}px)` }}>
      {inner}
    </div>
  );
};

/** An equation row built from pieces that each appear on their own word. `tex` renders pieces with KaTeX. */
const Eq: React.FC<{ x: number; y: number; pieces: [string, number, string?][]; size?: number; align?: 'left' | 'center'; w?: number; end?: number; strike?: number; color?: string; tex?: boolean }> = ({ x, y, pieces, size = 60, align = 'left', w = 1200, end, strike, color = INK, tex = false }) => {
  const f = useCurrentFrame();
  const first = Math.min(...pieces.map((p) => p[1]));
  const o = end !== undefined ? fadeTo(f, end, 0, 10) : 1;
  if (o <= 0.01 || f < first) return null;
  const sp = strike !== undefined ? ease(f, strike, 16) : 0;
  return (
    <div style={{ position: 'absolute', left: align === 'center' ? x - w / 2 : x, top: y, width: align === 'center' ? w : undefined, display: 'flex', justifyContent: align === 'center' ? 'center' : 'flex-start', opacity: o }}>
      <div style={{ position: 'relative', display: 'flex', gap: '0.3em', whiteSpace: 'nowrap', fontSize: size, fontWeight: 900, color, lineHeight: 1.25, alignItems: 'center' }}>
        {pieces.map(([t, st, col], i) => (
          <span key={i} style={{ ...fadeUp(f, st, 10), color: col ?? color }}>
            {tex ? <Tex tex={t} size={size} color="inherit" /> : t}
          </span>
        ))}
        {sp > 0 && <div style={{ position: 'absolute', left: -14, top: '52%', height: 9, width: `calc(${sp * 100}% + 28px)`, background: RED, borderRadius: 5 }} />}
      </div>
    </div>
  );
};

const Chime: React.FC<{ at: number }> = ({ at: a }) => (
  <Sequence from={a} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Badge: React.FC<{ x: number; y: number; start: number; value: string; label?: string; r?: number }> = ({ x, y, start, value, label, r = 100 }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 10);
  if (p <= 0.01) return null;
  const sc = 1 + 0.12 * Math.sin(Math.PI * cv((f - start) / 14, 0, 1));
  return (
    <>
      <div style={{ position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: r * 0.95, fontWeight: 900, opacity: p, transform: `scale(${p * sc})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>
        {value}
      </div>
      {label && <div style={{ position: 'absolute', left: x - 200, top: y + r + 14, width: 400, textAlign: 'center', fontSize: 46, fontWeight: 900, color: OK, opacity: p }}>{label}</div>}
    </>
  );
};

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from: number; to?: number; children: React.ReactNode }> = ({ from, to, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, from, 10) * (to !== undefined ? fadeTo(f, to, 0, 10) : 1);
  if (o <= 0.01) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

/** A white card behind a working area. */
const Panel: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number }> = ({ x, y, w, h, start, end }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end !== undefined ? fadeTo(f, end, 0, 10) : 1);
  if (o <= 0.01) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, background: C.card, borderRadius: 32, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', opacity: o }} />;
};

/** A big number, optionally with the first digit ringed. Left-aligned at x. */
const Big: React.FC<{ x: number; y: number; start: number; text: string; size?: number; color?: string; ring?: number; ringColor?: string; end?: number; strike?: number }> = ({ x, y, start, text, size = 72, color = INK, ring, ringColor = ONE, end, strike }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (end !== undefined ? fadeTo(f, end, 0, 10) : 1);
  if (o <= 0.01) return null;
  const rp = ring !== undefined ? ease(f, ring, 10) : 0;
  const dw = size * 0.58;
  const sp = strike !== undefined ? ease(f, strike, 14) : 0;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `translateY(${(1 - ease(f, start, 10)) * 14}px)`, fontSize: size, fontWeight: 900, lineHeight: 1.2, whiteSpace: 'nowrap', color }}>
      <span style={{ color: rp > 0.5 ? ringColor : color }}>{text[0]}</span>
      {text.slice(1)}
      {rp > 0.01 && <div style={{ position: 'absolute', left: -(dw * 0.1), top: size * 0.02, width: dw * 1.25, height: size * 1.16, border: `${Math.max(4, size / 14)}px solid ${ringColor}`, borderRadius: '50%', opacity: rp, transform: `scale(${1.4 - 0.4 * rp})` }} />}
      {sp > 0 && <div style={{ position: 'absolute', left: -10, top: '52%', height: 8, width: `calc(${sp * 100}% + 20px)`, background: RED, borderRadius: 5 }} />}
    </div>
  );
};

const Crown: React.FC<{ x: number; y: number; w?: number; color?: string }> = ({ x, y, w = 120, color = AMB }) => (
  <svg style={{ position: 'absolute', left: x, top: y }} width={w} height={w * 0.62} viewBox="0 0 100 62">
    <path d="M6 58 L0 10 L28 32 L50 0 L72 32 L100 10 L94 58 Z" fill={color} />
  </svg>
);

// ---------- the digit-rows table (sol1 -> sol2 -> traps -> recap) ----------
const FMT = (n: number) => n.toLocaleString('en-US');
const ROWS = range(10).map((i) => ({ r: i + 1, ks: range(30).map((k) => k + 1).filter((k) => String(Math.pow(2, k)).length === i + 1) }));
const TOP = 140;
const PITCH = 66;
const rowY = (r: number) => TOP + (r - 1) * PITCH;
const pitchOf = (r: number) => (ROWS[r - 1].ks.length === 4 ? 290 : 340);
const colX = (r: number, c: number) => 330 + c * pitchOf(r);
const estW = (t: string) => {
  const d = t.replace(/,/g, '').length;
  return d * 27.5 + (t.length - d) * 13;
};
const TAGX = 1560;

type TP = {
  label?: (r: number) => number;
  num?: (r: number, c: number) => number;
  ring?: (r: number) => number | undefined;
  amber?: (r: number, c: number) => number | undefined;
  pulse?: (r: number, c: number) => number[];
  tag?: (r: number) => number | undefined;
  others?: (f: number) => number;
  all?: (f: number) => number;
  labelOp?: number;
};
const DTable: React.FC<TP> = (p) => {
  const f = useCurrentFrame();
  const all = p.all ? p.all(f) : 1;
  if (all <= 0.01) return null;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: all }}>
      {ROWS.map(({ r, ks }) => {
        const y = rowY(r);
        const lo = ease(f, p.label ? p.label(r) : -999, 10) * (p.labelOp ?? 1);
        return (
          <React.Fragment key={r}>
            <div style={{ position: 'absolute', left: 50, top: y, width: 250, fontSize: 40, fontWeight: 800, color: LAB, lineHeight: '56px', opacity: lo }}>
              {r} digit{r > 1 ? 's' : ''}
            </div>
            {ks.map((k, c) => {
              const t = FMT(Math.pow(2, k));
              const x = colX(r, c);
              const o = ease(f, p.num ? p.num(r, c) : -999, 8) * (c === 0 ? 1 : p.others ? p.others(f) : 1);
              if (o <= 0.01) return null;
              const rs = c === 0 ? p.ring?.(r) : undefined;
              const as = p.amber?.(r, c);
              const rp = rs !== undefined ? ease(f, rs, 10) : 0;
              const ap = as !== undefined ? ease(f, as, 10) : 0;
              const pl = (p.pulse?.(r, c) ?? []).reduce((a, s) => Math.max(a, Math.sin(Math.PI * cv((f - s) / 16, 0, 1))), 0);
              const ts = c === 0 ? p.tag?.(r) : undefined;
              const tp = ts !== undefined ? ease(f, ts, 10) : 0;
              const col = ap > 0.5 ? AMB : rp > 0.5 ? ONE : INK;
              return (
                <React.Fragment key={k}>
                  <div style={{ position: 'absolute', left: x, top: y, opacity: o, fontSize: 46, fontWeight: 900, lineHeight: '56px', whiteSpace: 'nowrap', color: INK, transform: `scale(${1 + 0.2 * pl})`, transformOrigin: 'left center' }}>
                    <span style={{ color: col }}>{t[0]}</span>
                    {t.slice(1)}
                  </div>
                  {rp > 0.01 && <div style={{ position: 'absolute', left: x - 8, top: y - 2, width: 46, height: 60, border: `5px solid ${ONE}`, borderRadius: '50%', opacity: rp, transform: `scale(${1.4 - 0.4 * rp})` }} />}
                  {ap > 0.01 && <div style={{ position: 'absolute', left: x - 8, top: y - 2, width: 46, height: 60, border: `5px solid ${AMB}`, borderRadius: '50%', opacity: ap, transform: `scale(${1.4 - 0.4 * ap})` }} />}
                  {tp > 0.01 && (
                    <>
                      <div style={{ position: 'absolute', left: x + estW(t) + 24, top: y + 28, width: Math.max(0, TAGX - 20 - (x + estW(t) + 24)), borderTop: `4px dotted ${EMPTY}`, opacity: tp }} />
                      <div style={{ position: 'absolute', left: TAGX, top: y - 2, opacity: tp, transform: `scale(${1 + 0.18 * pl})`, transformOrigin: 'left center' }}>
                        <Tex tex={`2^{${k}}`} size={46} color={INK} />
                      </div>
                    </>
                  )}
                </React.Fragment>
              );
            })}
          </React.Fragment>
        );
      })}
    </div>
  );
};

/** Column of "2 digits" ... "10 digits" chips, each with an optional counter and green ring. */
const RowChips: React.FC<{ x: number; y: number; start: (i: number) => number; ring?: (i: number) => number | undefined; count?: (i: number) => number | undefined; pitch?: number }> = ({ x, y, start, ring, count, pitch = 66 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {range(9).map((i) => {
        const o = ease(f, start(i), 10);
        if (o <= 0.01) return null;
        const rs = ring?.(i);
        const rp = rs !== undefined ? ease(f, rs, 10) : 0;
        const cs = count?.(i);
        const cp = cs !== undefined ? ease(f, cs, 8) : 0;
        return (
          <div key={i} style={{ position: 'absolute', left: x, top: y + i * pitch, opacity: o, transform: `translateY(${(1 - o) * 16}px)` }}>
            <div style={{ position: 'absolute', left: -90, top: 0, width: 70, textAlign: 'right', fontSize: 44, fontWeight: 900, lineHeight: '56px', color: OK, opacity: cp }}>{i + 1}</div>
            <div style={{ background: C.card, border: `4px solid ${rp > 0.5 ? ONE : EMPTY}`, borderRadius: 999, padding: '0 26px', fontSize: 40, fontWeight: 800, lineHeight: '50px', color: LAB, whiteSpace: 'nowrap', width: 'fit-content' }}>{i + 2} digits</div>
          </div>
        );
      })}
    </>
  );
};

// ---------- question card + choices ----------
const CHOICES = ['7', '8', '9', '10', '11'];
const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number; size?: number; hl?: { i: number; at: number }; pulse?: (i: number) => number }> = ({ x, y, start, size = 56, hl, pulse }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 16 }}>
      {CHOICES.map((v, i) => {
        const h = hl && hl.i === i ? ease(f, hl.at, 10) : 0;
        return (
          <div key={v} style={{ ...fadeUp(f, start(i), 10), transform: `translateY(${(1 - ease(f, start(i), 10)) * 24}px) scale(${1 + (pulse ? 0.18 * Math.sin(Math.PI * cv((f - pulse(i)) / 16, 0, 1)) : 0)})`, background: h > 0.5 ? OK : C.card, color: h > 0.5 ? '#fff' : INK, borderRadius: 18, padding: '4px 22px', display: 'flex', alignItems: 'center', boxShadow: '0 4px 14px rgba(30,40,80,0.07)', fontSize: size, fontWeight: 900 }}>
            <span style={{ color: h > 0.5 ? '#fff' : MUTED, fontSize: size * 0.64, fontWeight: 800, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {v}
          </div>
        );
      })}
    </div>
  );
};

const ColMark: React.FC<{ on: number; bg: string; children: React.ReactNode }> = ({ on, bg, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 18);
  return <span style={{ backgroundImage: `linear-gradient(${bg}, ${bg})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 4px', fontWeight: p > 0 ? 800 : 600 }}>{children}</span>;
};
const QCard: React.FC<{ x: number; y: number; w: number; size?: number; start?: number; mark?: number }> = ({ x, y, w, size = 50, start = 0, mark = -999 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 30, padding: '24px 40px', fontSize: size, fontWeight: 600, lineHeight: 1.45, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, start) }}>
      How many of the numbers{' '}
      <span style={{ whiteSpace: 'nowrap' }}>
        <Tex tex="2^{1}, 2^{2}, 2^{3}, \ldots, 2^{30}" size={size + 6} />
      </span>{' '}
      have <ColMark on={mark} bg={C.primarySoft}>1 as their first digit</ColMark>?
    </div>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (p: string, k = 0) => wf(scene, 0, p, k);
  const tOne = w('more start with one', 3);
  const tAny = w('any other digit');
  const tTh = w('thirty powers');
  const TW = 176;
  const TH = 96;
  const G = 14;
  const X0 = 90;
  const Y0 = 150;
  return (
    <>
      {range(30).map((i) => {
        const col = i % 6;
        const row = Math.floor(i / 6);
        const o = ease(f, i, 8);
        return (
          <div key={i} style={{ position: 'absolute', left: X0 + col * (TW + G), top: Y0 + row * (TH + G), width: TW, height: TH, background: C.card, border: `3px solid ${C.line}`, borderRadius: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: o, transform: `scale(${0.85 + 0.15 * o})`, boxShadow: '0 4px 12px rgba(30,40,80,0.06)' }}>
            <Tex tex={`2^{${i + 1}}`} size={50} />
          </div>
        );
      })}
      <Tx x={X0 + (6 * TW + 5 * G) / 2} y={Y0 + 5 * TH + 4 * G + 30} start={tTh} size={48} color={MUTED} align="center" w={800}>
        30 powers of 2
      </Tx>
      {/* the winner: a big 1 with a crown */}
      {f >= tOne - 4 && (
        <>
          <Crown x={1428} y={Y0 - 10 - (1 - ease(f, tOne, 12)) * 20} w={130} />
          <div style={{ position: 'absolute', left: 1400, top: Y0 + 85, width: 190, height: 190, borderRadius: 40, background: ONE, color: '#fff', fontSize: 150, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, tOne, 10), transform: `scale(${0.7 + 0.3 * ease(f, tOne, 12)})`, boxShadow: '0 14px 36px rgba(12,194,129,0.35)' }}>1</div>
          <Tx x={1495} y={Y0 + 300} start={tOne + 6} size={46} color={ONE} align="center" w={560}>
            most common first digit
          </Tx>
        </>
      )}
      {range(8).map((i) => {
        const o = ease(f, tAny + i * 3, 10);
        if (o <= 0.01) return null;
        return (
          <div key={i} style={{ position: 'absolute', left: 1290 + i * 72, top: 560, width: 64, height: 64, borderRadius: 14, background: C.card, border: `3px solid ${C.line}`, color: MUTED, fontSize: 40, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: o }}>
            {i + 2}
          </div>
        );
      })}
    </>
  );
};

const Strip: React.FC<{ x: number; y: number; start: number; hl?: number }> = ({ x, y, start, hl }) => {
  const f = useCurrentFrame();
  return (
    <>
      {range(30).map((i) => {
        const o = ease(f, start + i, 8);
        const h = hl !== undefined ? ease(f, hl + i, 8) : 0;
        return <div key={i} style={{ position: 'absolute', left: x + i * 53, top: y, width: 46, height: 46, borderRadius: 10, background: h > 0.5 ? C.primarySoft : C.card, border: `3px solid ${h > 0.5 ? ONE : C.line}`, opacity: o }} />;
      })}
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const s = (i: number, t: number) => at(scene, i, t);
  const tThirty = wf(scene, 1, 'thirty numbers');
  return (
    <>
      <QCard x={160} y={160} w={1600} size={50} start={4} mark={wf(scene, 1, 'one as their first digit')} />
      <Strip x={165} y={450} start={s(0, 0.3)} hl={tThirty} />
      <Tx x={960} y={510} start={tThirty} size={46} color={MUTED} align="center" w={600}>
        30 numbers
      </Tx>
      <ChoiceRow x={560} y={630} start={(i) => 10 + i * 3} pulse={(i) => wf(scene, 2, ['seven', 'eight', 'nine', 'ten', 'eleven'][i])} size={60} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, k = 0, n = 0) => wf(scene, i, p, k, n);
  const nums = ['2', '4', '8', '16'];
  const xs = [260, 560, 860, 1190];
  const t4 = (k: number) => w(0, 'two four eight sixteen', k);
  const endChain = w(1, 'the first digit');
  return (
    <>
      {nums.map((n, i) => (
        <Tx key={n} x={xs[i]} y={190} start={t4(i)} end={endChain} size={96} weight={900} align="center" w={260}>
          {n}
        </Tx>
      ))}
      {[0, 1, 2].map((i) => (
        <Tx key={i} x={(xs[i] + xs[i + 1]) / 2} y={206} start={t4(i + 1)} end={endChain} size={52} color={LAB} align="center" w={200}>
          ×2 →
        </Tx>
      ))}
      <Tx x={1460} y={190} start={t4(3) + 8} end={endChain} size={96} weight={900} align="center" w={200} color={MUTED}>
        …
      </Tx>
      {/* far-left digit */}
      <Chip x={960} y={170} start={w(1, 'the first digit')} color={INK} size={54} cx>
        first digit = the one on the far left
      </Chip>
      <Big x={640} y={330} start={w(1, 'sixteen starts with one')} text="16" size={150} ring={w(1, 'sixteen starts with one', 3)} />
      <Tx x={720} y={510} start={w(1, 'sixteen starts with one', 3)} size={48} color={ONE} align="center" w={500}>
        starts with 1
      </Tx>
      <Big x={1110} y={330} start={w(1, 'thirty two starts with three')} text="32" size={150} ring={w(1, 'thirty two starts with three', 4)} ringColor={MUTED} />
      <Tx x={1190} y={510} start={w(1, 'thirty two starts with three', 4)} size={48} color={MUTED} align="center" w={500}>
        starts with 3
      </Tx>
      <Chip x={960} y={640} start={w(2, 'we count')} color={ONE} size={54} cx solid>
        count the powers with a far-left 1
      </Chip>
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={100} y={170} w={1020} size={44} start={-30} mark={-30} />
    <ChoiceRow x={100} y={520} start={() => -30} size={50} />
    <Countdown scene={scene} seconds={5} x={1500} y={480} tick={TICK} />
  </>
);

// ---- Solution 1: list the powers in rows ----
const Sol1: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, k = 0, n = 0) => wf(scene, i, p, k, n);
  const tS = w(0, 'start at two', 2);
  const tL = w(1, 'same number of digits');
  const tK = w(4, 'keep doubling');
  const tEnd = w(4, 'two to the thirtieth', 3);
  const t1024 = w(4, 'one thousand twenty four');
  const rest = ROWS.flatMap(({ r, ks }) => ks.map((k, c) => ({ r, c, k }))).filter(({ r, c }) => !(r === 1) && !(r === 2) && !(r === 3) && !(r === 4 && c === 0));
  const st = step(tK, tEnd - 14, rest.length, 4);
  const numAt = (r: number, c: number) => {
    if (r === 1) return c === 0 ? tS : [0, w(2, 'two four eight', 1), w(2, 'two four eight', 2)][c];
    if (r === 2) return [w(2, 'sixteen thirty two sixty four', 0), w(2, 'sixteen thirty two sixty four', 1), w(2, 'sixteen thirty two sixty four', 3)][c];
    if (r === 3) return [w(3, 'one hundred twenty eight'), w(3, 'two hundred fifty six'), w(3, 'five hundred twelve')][c];
    if (r === 4 && c === 0) return t1024;
    const idx = rest.findIndex((o) => o.r === r && o.c === c);
    return tK + idx * st;
  };
  return (
    <>
      <Tx x={450} y={rowY(1) - 4} start={tS + 4} end={tL} size={56} color={LAB}>
        ×2 →
      </Tx>
      <DTable label={(r) => tL + 4 + (r - 1) * 6} num={numAt} tag={(r) => (r === 10 ? tEnd : undefined)} />
    </>
  );
};

const Sol1Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, k = 0, n = 0) => wf(scene, i, p, k, n);
  const tC = w(0, 'circle every');
  const stR = step(tC, at(scene, 1, 0) - 10, 9, 8);
  const ringT = (r: number) => (r >= 2 ? tC + (r - 2) * stR : undefined);
  const t3 = [w(1, 'sixteen'), w(1, 'one hundred twenty eight'), w(1, 'one thousand twenty four')];
  const six = ['fourteenth', 'seventeenth', 'twentieth', 'twenty fourth', 'twenty seventh', 'thirtieth'].map((p) => w(2, p));
  const sixRow = [5, 6, 7, 8, 9, 10];
  const tag = (r: number) => (r === 10 ? -999 : r >= 5 ? six[r - 5] - 6 : undefined);
  const pulse = (r: number, c: number) => {
    if (c !== 0) return [];
    if (r >= 2 && r <= 4) return [t3[r - 2]];
    if (r >= 5) return [six[r - 5]];
    return [];
  };
  const amberT = w(4, 'six start with two');
  const tCnt = w(4, 'opening fact');
  const amb: Record<string, number> = { '1,0': 0, '3,1': 1, '4,1': 2, '6,1': 3, '7,1': 4, '9,1': 5 };
  const tagFade = (g: number) => 1 - ease(f, tCnt, 10) * (1 - g);
  const tNine = pauseEnd(scene, 3);
  const tEq = w(3, 'three plus six', 1);
  return (
    <>
      <DTable ring={ringT} pulse={pulse} tag={(r) => (f >= tCnt ? undefined : tag(r))} amber={(r, c) => { const v = amb[`${r},${c}`]; return v === undefined ? undefined : amberT + v * 8; }} />
      {/* counting chips: 3 + 6 = 9 */}
      <Chip x={1480} y={134} start={w(1, "that's three", 1)} color={ONE} size={54} solid pad={22}>
        3
      </Chip>
      <Tx x={1578} y={140} start={tEq} size={64} color={INK} weight={900}>
        +
      </Tx>
      <Chip x={1640} y={134} start={w(2, "that's six", 1)} color={ONE} size={54} solid pad={22}>
        6
      </Chip>
      <Tx x={1740} y={140} start={w(3, 'three plus six', 2) + 10} size={64} color={INK} weight={900}>
        =
      </Tx>
      <Chip x={1790} y={134} start={tNine} color={OK} size={54} solid pad={22}>
        9
      </Chip>
      <Chip x={1510} y={226} start={w(3, 'choice c')} color={OK} size={50} solid>
        Choice C
      </Chip>
      <Chime at={lineEnd(scene, 3)} />
      {/* opening fact tally */}
      <Win from={tCnt}>
        <Crown x={TAGX - 20} y={rowY(4) + 6} w={90} />
        <Tx x={TAGX + 80} y={rowY(4) - 6} start={tCnt} size={50} color={ONE}>
          1: 9
        </Tx>
        <Tx x={TAGX - 20} y={rowY(5) + 10} start={amberT} size={50} color={AMB}>
          2: 6
        </Tx>
        <Tx x={TAGX - 20} y={rowY(6) + 30} start={w(4, 'no other digit')} size={44} color={MUTED}>
          others:
        </Tx>
        <Tx x={TAGX - 20} y={rowY(7) + 14} start={w(4, 'no other digit')} size={44} color={MUTED}>
          3 or fewer
        </Tx>
      </Win>
    </>
  );
};

// ---- Solution 2: one circle per row ----
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, k = 0, n = 0) => wf(scene, i, p, k, n);
  const L = (i: number) => at(scene, i, 0);
  const PX = 900;
  const o0 = ease(f, 0, 16);
  const tBr = w(0, 'exactly one circle');
  const t1 = (i: number) => w(1, ['five hundred twelve', 'under one thousand'][i]);
  const rowTicks = range(9).map((i) => w(6, 'every row gets') + i * 6);
  const tkEnd = lineEnd(scene, 6);
  const fl = (a: number, b: number) => ease(f, a, 10) * fadeTo(f, b, 0, 10); // visible between lines a..b
  const e1 = L(3);
  const e3 = L(4);
  return (
    <>
      <DTable ring={(r) => (r >= 2 ? -999 : undefined)} label={() => -999} num={() => -999} others={() => ease(f, 0, 1) * 0} />
      {/* bracket down the first column */}
      <Win from={tBr} to={L(1)}>
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          <path d={`M650 ${rowY(2) + 4} L676 ${rowY(2) + 4} L676 ${rowY(10) + 52} L650 ${rowY(10) + 52}`} stroke={ONE} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <path d={`M676 ${(rowY(2) + rowY(10) + 56) / 2} L${PX} ${(rowY(2) + rowY(10) + 56) / 2}`} stroke={ONE} strokeWidth={5} strokeDasharray="3 12" strokeLinecap="round" />
        </svg>
      </Win>
      <Panel x={PX} y={130} w={960} h={700} start={0} />
      <div style={{ opacity: o0 }} />
      {/* L0 */}
      <Win from={0} to={L(1)}>
        <Tx x={PX + 480} y={250} start={0} size={72} color={ONE} align="center" w={900} weight={900}>
          exactly ONE circle
        </Tx>
        <Tx x={PX + 480} y={355} start={w(0, 'always the first number')} size={60} color={INK} align="center" w={900}>
          per row
        </Tx>
        <Tx x={PX + 480} y={445} start={w(0, 'always the first number')} size={60} color={INK} align="center" w={900}>
          always the first number
        </Tx>
      </Win>
      {/* L1..L3: the first-number argument */}
      <Win from={L(1)} to={L(3)}>
        <Big x={PX + 60} y={165} start={t1(0)} text="512" size={84} />
        <Tx x={PX + 60} y={275} start={t1(0)} size={40} color={LAB}>
          3 digits
        </Tx>
        <Tx x={PX + 330} y={180} start={t1(0) + 4} size={60} color={LAB}>
          ×2 →
        </Tx>
        <Big x={PX + 570} y={165} start={w(1, 'one thousand twenty four')} text="1,024" size={84} ring={w(2, 'starts with one', 2)} />
        <Tx x={PX + 570} y={275} start={w(1, 'one thousand twenty four')} size={40} color={LAB}>
          4 digits
        </Tx>
        <Eq x={PX + 60} y={345} pieces={[['512 < 1,000', t1(1)]]} size={64} />
        <Eq x={PX + 60} y={445} pieces={[['→ 2 × 512 < 2,000', w(2, 'under two thousand')]]} size={64} />
        <Eq x={PX + 60} y={555} pieces={[['1,000 ≤ 1,024 < 2,000', w(2, 'a four digit number')]]} size={64} />
        <Chip x={PX + 60} y={665} start={w(2, 'starts with one')} color={ONE} size={50} solid>
          starts with 1
        </Chip>
      </Win>
      <Win from={L(3)} to={L(4)}>
        <Big x={PX + 60} y={165} start={w(3, 'same with sixteen')} text="8" size={84} />
        <Tx x={PX + 60} y={275} start={w(3, 'same with sixteen')} size={40} color={LAB}>
          1 digit
        </Tx>
        <Tx x={PX + 330} y={180} start={w(3, 'same with sixteen') + 4} size={60} color={LAB}>
          ×2 →
        </Tx>
        <Big x={PX + 570} y={165} start={w(3, 'same with sixteen')} text="16" size={84} ring={w(3, 'sixteen is under twenty')} />
        <Tx x={PX + 570} y={275} start={w(3, 'same with sixteen')} size={40} color={LAB}>
          2 digits
        </Tx>
        <Eq x={PX + 60} y={345} pieces={[['8 < 10', w(3, 'eight is under ten', 2)]]} size={64} />
        <Eq x={PX + 60} y={445} pieces={[['→ 16 < 20', w(3, 'sixteen is under twenty', 3)]]} size={64} />
      </Win>
      {/* L4: the rest of the row */}
      <Win from={L(4)} to={L(5)}>
        {['1,024', '2,048', '4,096', '8,192'].map((t, i) => (
          <Big key={t} x={PX + 50 + i * 225} y={165} start={L(4) + 4 + i * 4} text={t} size={60} ring={i === 0 ? L(4) + 4 : undefined} color={i === 0 ? INK : MUTED} />
        ))}
        <Chip x={PX + 275} y={250} start={w(4, 'two thousand or more') - 6} color={MUTED} size={42}>
          these start with 2 or more
        </Chip>
        <Eq x={PX + 50} y={385} pieces={[['double 1,000 or more', w(4, 'one thousand or more')]]} size={58} />
        <Eq x={PX + 50} y={485} pieces={[['→ 2,000 or more', w(4, 'two thousand or more')]]} size={58} />
        <Chip x={PX + 50} y={625} start={w(4, 'no more ones')} color={RED} size={50}>
          no more 1s
        </Chip>
      </Win>
      <Win from={L(5)} to={L(6)}>
        <Eq x={PX + 50} y={205} pieces={[['3-digit number < 1,000', w(5, 'three digit number')]]} size={62} />
        <Eq x={PX + 50} y={325} pieces={[['→ double < 2,000', w(5, 'under two thousand')]]} size={62} />
        <Eq x={PX + 50} y={445} pieces={[['→ 4 digits at most', w(5, 'four digits at most')]]} size={62} color={OK} />
      </Win>
      <Win from={L(6)} to={L(7)}>
        <Tx x={PX + 480} y={250} start={L(6)} size={64} color={ONE} align="center" w={900} weight={900}>
          every row 2 to 10:
        </Tx>
        <Tx x={PX + 480} y={340} start={L(6)} size={64} color={ONE} align="center" w={900} weight={900}>
          exactly one circle
        </Tx>
        <Tx x={PX + 480} y={480} start={w(6, 'except the one digit row')} size={56} color={MUTED} align="center" w={900}>
          except the 1-digit row
        </Tx>
      </Win>
      <Win from={L(7)}>
        {['2', '4', '8'].map((t, i) => (
          <Big key={t} x={PX + 120 + i * 270} y={210} start={w(7, 'two four and eight') + i * 6} text={t} size={110} color={INK} />
        ))}
        <Tx x={PX + 480} y={400} start={w(7, 'starts at two')} size={52} color={INK} align="center" w={900}>
          starts at 2: nothing smaller to double
        </Tx>
        <Chip x={PX + 480} y={520} start={w(7, 'no one')} color={MUTED} size={56} cx>
          no 1
        </Chip>
      </Win>
      {/* ticks on the table */}
      {range(9).map((i) => {
        const o = ease(f, rowTicks[i], 8) * fadeTo(f, L(7) + 40, 1, 10);
        if (o <= 0.01) return null;
        return (
          <svg key={i} style={{ position: 'absolute', left: 700, top: rowY(i + 2) + 4, opacity: o, transform: `scale(${0.6 + 0.4 * o})` }} width={48} height={48} viewBox="0 0 54 54">
            <circle cx={27} cy={27} r={27} fill={ONE} />
            <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        );
      })}
      <Chip x={420} y={rowY(1) - 4} start={tkEnd - 20} color={MUTED} size={40} pad={20}>
        no 1
      </Chip>
    </>
  );
};

const Sol2Rows: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, k = 0, n = 0) => wf(scene, i, p, k, n);
  const L = (i: number) => at(scene, i, 0);
  const tThirty = w(0, 'two to the thirtieth');
  const tTen = w(1, 'two to the tenth');
  const tThirtyB = w(1, 'two to the thirtieth');
  const tBig = w(2, 'one billion');
  const tDig = w(2, 'ten digits');
  return (
    <>
      <Win from={0} to={L(1)}>
        <Eq x={960} y={230} pieces={[['2^{30}', 0], ['=', tThirty], ['?', tThirty + 8]]} tex size={150} align="center" w={1400} />
        <Chip x={960} y={470} start={w(0, 'number of digits')} color={LAB} size={60} cx>
          how many digits?
        </Chip>
      </Win>
      <Win from={L(1)}>
        <Eq x={200} y={190} pieces={[['2^{10}', tTen], ['=', tTen + 10], ['1{,}024', w(1, 'one thousand twenty four')]]} tex size={84} />
        <Eq x={200} y={340} pieces={[['2^{30}', tThirtyB], ['=', tThirtyB + 8], ['1{,}024', w(1, 'that')], ['\\times\\, 1{,}024', w(1, 'times itself', 0, 0)], ['\\times\\, 1{,}024', w(1, 'times itself', 0, 1)]]} tex size={84} />
      </Win>
      <Win from={L(2)}>
        <Tx x={200} y={500} start={tBig} size={84} color={INK} weight={900}>
          <span style={{ display: 'inline-block', position: 'relative' }}>
            = 1,073,741,824
            <svg style={{ position: 'absolute', left: 100, top: 100 }} width={560} height={40} viewBox="0 0 560 40">
              <path d="M2 2 L2 30 L558 30 L558 2" stroke={ONE} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={0.9} />
            </svg>
          </span>
        </Tx>
        <Chip x={560} y={650} start={tDig} color={ONE} size={60} solid>
          10 digits
        </Chip>
      </Win>
      <Win from={L(3)}>
        <div style={{ position: 'absolute', inset: 0, background: C.bg }} />
        <RowChips x={400} y={150} start={(i) => w(3, 'two digits') + i * 5} ring={(i) => w(3, 'nine circles') + i * 5} />
        <Eq x={880} y={300} pieces={[['10 - 2 + 1 =', w(3, 'ten minus two plus one')], ['9', w(3, 'nine rows'), OK]]} tex size={84} />
        <Tx x={880} y={450} start={w(3, 'nine rows')} size={56} color={INK}>
          rows
        </Tx>
        <Chip x={880} y={560} start={w(3, 'nine circles')} color={ONE} size={56} solid>
          9 circles
        </Chip>
      </Win>
      <Win from={L(4)}>
        <div style={{ position: 'absolute', inset: 0, background: C.bg }} />
        <div style={{ position: 'absolute', left: 260, top: 210, width: 520, height: 230, background: C.card, borderRadius: 28, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 62, fontWeight: 900, color: MUTED, ...fadeUp(useCurrentFrame(), w(4, 'when would you pick')) }}>
          write the list
        </div>
        <div style={{ position: 'absolute', left: 940, top: 210, width: 720, height: 230, background: C.card, border: `6px solid ${ONE}`, borderRadius: 28, boxShadow: '0 8px 30px rgba(12,194,129,0.18)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 62, fontWeight: 900, color: ONE, ...fadeUp(useCurrentFrame(), w(4, 'when would you pick')) }}>
          one circle per row
        </div>
        <Chip x={960} y={540} start={w(4, 'too long')} color={LAB} size={52} cx>
          long list? just find the last power's digits
        </Chip>
      </Win>
    </>
  );
};

// ---- traps ----
const FAKE = range(28).map((i) => [2, 4, 8, 1][i % 4]);
const CP = 62;
const CX0 = 100;
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, k = 0, n = 0) => wf(scene, i, p, k, n);
  const L = (i: number) => at(scene, i, 0);
  const hdr = (i: number, t: string, x = 100, y = 150) => (
    <Chip x={x} y={y} start={L(i)} end={i === 5 ? undefined : L(i + 1)} color={RED} size={58} solid>
      {t}
    </Chip>
  );
  const tRow = w(1, 'then two four eight one again');
  const tCells = tRow;
  const stC = step(tCells, w(1, 'every fourth power') - 4, 28, 3);
  const tRed = w(1, 'every fourth power');
  const stR = step(tRed, w(1, 'twenty eighth') + 10, 7, 8);
  const strikeT = w(2, 'two to the fifth');
  const nineS = step(w(3, 'count the rows'), lineEnd(scene, 3), 9, 8);
  return (
    <>
      {hdr(0, 'A: 7')}
      {hdr(1, 'A: 7')}
      {hdr(2, 'A: 7')}
      {hdr(3, 'B: 8')}
      {hdr(4, 'D: 10', 1450, 140)}
      {hdr(5, 'E: 11')}
      {/* A, line 0: the first-digit-only chain */}
      <Win from={0} to={L(1)}>
        {[['2', 'two four eight then sixteen', 0], ['4', '', 1], ['8', '', 2]].map(([t, _p, k]) => (
          <Tx key={t as string} x={260 + (k as number) * 280} y={300} start={w(0, 'two four eight then sixteen', k as number)} size={110} weight={900} align="center" w={200}>
            {t as string}
          </Tx>
        ))}
        <Tx x={400} y={316} start={w(0, 'two four eight then sixteen', 1)} size={64} color={MUTED} align="center" w={100}>
          →
        </Tx>
        <Tx x={680} y={316} start={w(0, 'two four eight then sixteen', 2)} size={64} color={MUTED} align="center" w={100}>
          →
        </Tx>
        <Tx x={1040} y={316} start={w(0, 'two four eight then sixteen', 4)} size={64} color={MUTED} align="center" w={100}>
          →
        </Tx>
        <Tx x={1260} y={300} start={w(0, 'two four eight then sixteen', 4)} size={110} weight={900} align="center" w={260}>
          <span>1</span>
          <span style={{ color: RED, opacity: 0.55, textDecoration: 'line-through' }}>6</span>
        </Tx>
        <Tx x={960} y={480} start={w(0, 'doubling only the first digit')} size={56} color={RED} align="center" w={1400}>
          keep only the first digit
        </Tx>
      </Win>
      {/* A, line 1: 2, 4, 8, 1 repeating, a 1 every fourth power */}
      <Win from={L(1)} to={L(3)}>
        {FAKE.map((d, i) => {
          const t = tCells + i * stC;
          const red = d === 1 ? ease(f, tRed + (Math.floor(i / 4)) * stR, 10) : 0;
          const o = ease(f, t, 6);
          if (o <= 0.01) return null;
          const x = CX0 + i * CP;
          const strike = i === 4 ? ease(f, strikeT + 18, 10) : 0;
          return (
            <React.Fragment key={i}>
              <div style={{ position: 'absolute', left: x, top: 330, width: CP - 6, height: 76, borderRadius: 14, background: red > 0.5 ? 'rgba(239,67,67,0.14)' : C.card, border: `3px solid ${red > 0.5 ? RED : C.line}`, color: red > 0.5 ? RED : INK, opacity: o, fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{d}</div>
              {red > 0.5 && (
                <div style={{ position: 'absolute', left: x - 22, top: 416, width: CP + 38, textAlign: 'center', opacity: red }}>
                  <Tex tex={`2^{${i + 1}}`} size={42} color={RED} />
                </div>
              )}
              {strike > 0.01 && (
                <svg style={{ position: 'absolute', left: x - 4, top: 326, opacity: strike }} width={CP + 2} height={84} viewBox="0 0 60 84">
                  <path d="M6 14 L54 70 M54 14 L6 70" stroke={RED} strokeWidth={8} strokeLinecap="round" />
                </svg>
              )}
            </React.Fragment>
          );
        })}
        <Chip x={960} y={520} start={w(1, "that's seven", 1)} end={L(2)} color={RED} size={70} cx solid>
          7
        </Chip>
        <Win from={L(2)}>
          <div style={{ position: 'absolute', left: CX0 - 14, top: 365, width: 28 * CP + 20, height: 9, background: RED, borderRadius: 5, opacity: 0.8 * ease(f, strikeT + 30, 14) }} />
          <Tx x={960} y={560} start={strikeT} size={96} weight={900} align="center" w={1200}>
            2<sup style={{ fontSize: 56 }}>5</sup> = <span style={{ border: `6px solid ${INK}`, borderRadius: 999, padding: '0 14px' }}>3</span>2
          </Tx>
          <Tx x={960} y={700} start={w(2, 'starts with three')} size={50} color={RED} align="center" w={1200}>
            it starts with 3, not 2
          </Tx>
        </Win>
      </Win>
      {/* B: 10 - 2 = 8 */}
      <Win from={L(3)} to={L(4)}>
        <Eq x={120} y={300} pieces={[['10 - 2 = 8', w(3, 'ten digits minus two digits')]]} tex size={90} strike={w(3, 'rows two through ten')} color={INK} />
        <RowChips x={1230} y={150} start={(i) => w(3, 'rows two through ten') + i * 4} count={(i) => w(3, 'count the rows') + i * nineS} />
      </Win>
      {/* D: every row circled, one-digit row too */}
      <Win from={L(4)} to={L(5)}>
        <DTable label={() => -999} num={() => -999} ring={(r) => (r >= 2 ? w(4, 'every row a circle') + (r - 2) * 5 : undefined)} others={() => 0.3} />
        <Big x={0} y={0} start={9999} text="" />
        {(() => {
          const t1 = w(4, 'the one digit row too');
          const p = ease(f, t1, 10);
          return (
            <>
              <div style={{ position: 'absolute', left: 330 - 13, top: rowY(1) - 2, width: 54, height: 60, border: `5px solid ${RED}`, borderRadius: '50%', opacity: p }} />
              <div style={{ position: 'absolute', left: 310, top: rowY(1) + 26, height: 8, width: 780 * ease(f, w(4, 'two four and eight'), 16), background: RED, borderRadius: 5 }} />
            </>
          );
        })()}
        <Chip x={1180} y={rowY(1) - 4} start={w(4, 'no one')} color={RED} size={40} pad={20}>
          no 1
        </Chip>
      </Win>
      {/* E: eleven digits */}
      <Win from={L(5)}>
        <Eq x={160} y={260} pieces={[['2^{30} = 1{,}073{,}741{,}824', w(5, 'two to the thirtieth')]]} tex size={74} />
        <Chip x={420} y={470} start={w(5, 'it has ten')} color={ONE} size={56} solid>
          10 digits
        </Chip>
        <Chip x={860} y={470} start={w(5, 'eleven digits')} color={RED} size={56} dashed strike={w(5, 'it has ten') - 4}>
          11 digits
        </Chip>
        <Eq x={160} y={650} pieces={[['rows 1 to 11 → 11', w(5, 'rows')]]} size={56} color={RED} />
      </Win>
    </>
  );
};

// ---- variant ----
const Variant: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, k = 0) => wf(scene, i, p, k);
  return (
    <>
      <Eq x={960} y={250} pieces={[['2^{1}, 2^{2}, \\ldots, 2^{35}', w(0, 'two to the thirty fifth', 0) - 40]]} tex size={110} align="center" w={1700} />
      <Chip x={960} y={490} start={w(1, 'thirty five numbers')} color={LAB} size={60} cx>
        35 numbers
      </Chip>
      <Chip x={960} y={620} start={w(1, 'start with one')} color={ONE} size={60} cx solid>
        how many start with 1?
      </Chip>
    </>
  );
};

const Try2: SceneComponent = ({ scene }) => (
  <>
    <div style={{ position: 'absolute', left: 100, top: 230, width: 1020, background: C.card, borderRadius: 30, padding: '30px 40px', boxShadow: '0 8px 30px rgba(30,40,80,0.07)', fontSize: 48, fontWeight: 600, lineHeight: 1.5 }}>
      How many of <Tex tex="2^{1}, 2^{2}, \ldots, 2^{35}" size={56} /> have <span style={{ background: C.primarySoft, borderRadius: 8, padding: '0 4px', fontWeight: 800 }}>1 as their first digit</span>?
    </div>
    <Countdown scene={scene} seconds={5} x={1500} y={480} tick={TICK} />
  </>
);

const VAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, k = 0, n = 0) => wf(scene, i, p, k, n);
  const L = (i: number) => at(scene, i, 0);
  const tAns = pauseEnd(scene, 3, 2);
  return (
    <>
      <Win from={0} to={L(2)}>
        <Eq x={160} y={150} pieces={[['35 = 30 + 5', w(0, 'thirty five')]]} tex size={64} />
        <Eq x={160} y={250} pieces={[['2^{35} = 2^{30} \\times 2^{5}', w(0, 'two to the thirty fifth')]]} tex size={64} />
        <Eq x={160} y={350} pieces={[['2^{5} = 32', w(0, 'thirty two')]]} tex size={64} />
        <Eq x={160} y={490} pieces={[['1{,}073{,}741{,}824 \\times 32 = 34{,}359{,}738{,}368', w(1, 'one billion')]]} tex size={58} />
        <Chip x={160} y={600} start={w(1, 'over thirty two billion')} color={MUTED} size={44}>
          over 32 billion
        </Chip>
        <Chip x={560} y={600} start={w(1, 'under a hundred billion')} color={MUTED} size={44}>
          under 100 billion
        </Chip>
        <Chip x={1060} y={600} start={w(1, 'eleven digits')} color={LAB} size={50} solid>
          11 digits
        </Chip>
      </Win>
      <Win from={L(2)} to={L(3)}>
        <Tx x={110} y={220} start={w(2, "eleven digit row's first number")} size={44} color={LAB}>
          11 digits
        </Tx>
        <Big x={400} y={200} start={w(2, "eleven digit row's first number")} text="17,179,869,184" size={58} ring={w(2, 'two to the thirty fourth')} />
        <Big x={1000} y={200} start={w(2, "eleven digit row's first number")} text="34,359,738,368" size={58} color={MUTED} />
        <div style={{ position: 'absolute', left: 400, top: 280, ...fadeUp(f, w(2, 'two to the thirty fourth')) }}>
          <Tex tex="2^{34}" size={48} color={INK} />
        </div>
        <Eq x={110} y={420} pieces={[['34{,}359{,}738{,}368 \\div 2 = 17{,}179{,}869{,}184', w(2, "it's half")]]} tex size={54} />
        <Chip x={110} y={540} start={w(2, 'seventeen billion')} color={ONE} size={50}>
          about 17 billion
        </Chip>
      </Win>
      <Win from={L(3)}>
        <Eq x={200} y={190} pieces={[['11 - 2 + 1 =', w(3, 'eleven minus')], ['10', tAns, OK]]} tex size={120} />
        <Chip x={300} y={420} start={w(3, 'two digits')} color={LAB} size={52}>
          2 digits
        </Chip>
        <Tx x={560} y={426} start={w(3, 'two digits')} size={60} color={MUTED}>
          …
        </Tx>
        <Chip x={680} y={420} start={w(3, 'eleven digits')} color={LAB} size={52}>
          11 digits
        </Chip>
        <Badge x={1500} y={330} start={tAns} value="10" r={110} />
      </Win>
      <Chime at={lineEnd(scene, 3)} />
    </>
  );
};

// ---- recap ----
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, k = 0, n = 0) => wf(scene, i, p, k, n);
  const L = (i: number) => at(scene, i, 0);
  const rows: [string, string[]][] = [
    ['1 digit', ['2', '4', '8']],
    ['2 digits', ['16', '32', '64']],
    ['3 digits', ['128', '256', '512']],
    ['4 digits', ['1,024', '2,048', '…']],
  ];
  return (
    <>
      <Win from={0} to={L(2)}>
        <Panel x={150} y={150} w={1020} h={460} start={0} />
        {rows.map(([lab, ns], r) => (
          <React.Fragment key={lab}>
            <Tx x={190} y={185 + r * 100} start={w(0, 'sort the powers') + r * 8} size={44} color={LAB}>
              {lab}
            </Tx>
            {ns.map((n, c) => (
              <Big key={c} x={470 + c * 220} y={178 + r * 100} start={w(0, 'sort the powers') + r * 8 + c * 3} text={n} size={56} ring={r >= 1 && c === 0 ? w(1, "each row's first number") + r * 6 : undefined} color={r >= 1 && c > 0 && f >= w(1, 'the rest of that row') ? MUTED : INK} />
            ))}
          </React.Fragment>
        ))}
        <Tx x={1450} y={250} start={w(1, "each row's first number")} size={46} color={ONE} align="center" w={500}>
          first number: starts with 1
        </Tx>
        <Tx x={1450} y={400} start={w(1, 'the rest of that row')} size={46} color={MUTED} align="center" w={500}>
          the rest: no
        </Tx>
        <Tx x={660} y={640} start={w(0, 'how many digits')} size={52} color={LAB} align="center" w={1000}>
          sort by number of digits
        </Tx>
      </Win>
      <Win from={L(2)}>
        <Panel x={160} y={160} w={1600} h={300} start={L(2)} />
        <Eq x={960} y={230} pieces={[['\\text{count} = (\\text{digits of the last power}) - 1', w(2, "count the last power's digits")]]} tex size={64} align="center" w={1500} />
        <Eq x={420} y={510} pieces={[['2^{30}:\\; 10 - 1 = 9', w(2, 'take away one')]]} tex size={58} />
        <Eq x={1060} y={510} pieces={[['2^{35}:\\; 11 - 1 = 10', w(2, 'take away one') + 10]]} tex size={58} />
      </Win>
      <SignOff start={at(scene, 3, 0.1)} text="Keep doubling!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  sol1: Sol1,
  'sol1-count': Sol1Count,
  sol2: Sol2,
  'sol2-rows': Sol2Rows,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, poster.jpg): a doubling ladder where only 16 and 128 lead with a green 1, then 2^30 = [?].
// No count, no 9, no choices.
export const Thumb: React.FC = () => {
  const cell = (t: string, lead: boolean, key: string) => (
    <div key={key} style={{ background: C.card, border: `4px solid ${lead ? ONE : C.line}`, borderRadius: 22, padding: '4px 22px', fontSize: 86, fontWeight: 900, color: INK, boxShadow: '0 6px 18px rgba(30,40,80,0.08)' }}>
      <span style={{ color: lead ? ONE : INK }}>{t[0]}</span>
      {t.slice(1)}
    </div>
  );
  const arrow = (k: string) => (
    <div key={k} style={{ fontSize: 64, fontWeight: 900, color: MUTED }}>
      →
    </div>
  );
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Why does', <span key="a"><span style={{ color: ONE }}>1</span> keep</span>, 'leading?']}>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 26 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>{[cell('2', false, 'a'), arrow('1'), cell('4', false, 'b'), arrow('2'), cell('8', false, 'c')]}</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>{[cell('16', true, 'd'), arrow('3'), cell('32', false, 'e'), arrow('4'), cell('64', false, 'f')]}</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>{[cell('128', true, 'g'), arrow('5'), <div key="h" style={{ fontSize: 86, fontWeight: 900, color: MUTED }}>…</div>]}</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 18, marginTop: 8 }}>
          <Tex tex="2^{30} =" size={86} />
          <div style={{ width: 120, height: 120, borderRadius: 26, border: `8px solid ${ONE}`, background: C.primarySoft, color: ONE, fontSize: 100, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>?</div>
        </div>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
