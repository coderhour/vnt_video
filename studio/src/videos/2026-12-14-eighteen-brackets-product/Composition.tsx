import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-14-eighteen-brackets-product';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary; // tops
const VIO = C.violet; // bottoms
const OK = C.green;
const RED = C.red;
const AMB = C.amber;
const MET = '#8d9ab3';

type Words = Record<string, [string, number][]>;
/** Scene-relative frame of the nth spoken `word` in line i (words.json = whisper-aligned word starts). */
const wd = (s: Scene, i: number, word: string, nth = 0, off = 0) => {
  const ws = (WORDS as unknown as Words)[`${s.id}:${i}`];
  let n = 0;
  for (const [t, f] of ws) {
    if (t === word && n++ === nth) return s.lines[i].from + f + off;
  }
  throw new Error(`word "${word}" #${nth} not in ${s.id}:${i}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = (WORDS as unknown as Words)[`${s.id}:${i}`];
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- blocks ----------
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * (1 - ease(f, to - 8, 8)) }}>{children}</div>;
};

const Lbl: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 56, color = C.ink, weight = 800, center = true, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)), transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 14}px)` }}>
      {children}
    </div>
  );
};

const Pill: React.FC<{ x: number; y: number; start: number; end?: number; color: string; soft?: boolean; size?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, soft = false, size = 56, center = true, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${pop(f, start)})`, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 32px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

/** A row of items on one baseline; every item fades in by itself. */
const Line: React.FC<{ x: number; y: number; center?: boolean; gap?: number; children: React.ReactNode }> = ({ x, y, center = true, gap = 16, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap, whiteSpace: 'nowrap', transform: `translateX(${center ? '-50%' : '0'})` }}>{children}</div>
);
const Op: React.FC<{ tex: string; start: number; size?: number; color?: string; end?: number }> = ({ tex, start, size = 64, color = C.ink, end = INF }) => {
  const f = useCurrentFrame();
  return (
    <span style={{ display: 'inline-block', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)), transform: `translateY(${(1 - ease(f, start, 10)) * 12}px)` }}>
      <Tex tex={tex} size={size} color={color} />
    </span>
  );
};

/** A fraction whose top and bottom appear on their own words. Strings are KaTeX. */
const Fr: React.FC<{ top: React.ReactNode; bot: React.ReactNode; ts: number; bs: number; size?: number; tc?: string; bc?: string; end?: number; pulse?: number; tags?: [number, number] }> = ({
  top, bot, ts, bs, size = 64, tc = GRN, bc = VIO, end = INF, pulse = INF, tags,
}) => {
  const f = useCurrentFrame();
  const r = (n: React.ReactNode, c: string) => (typeof n === 'string' ? <Tex tex={n} size={size} color={c} /> : n);
  const pl = pulse < INF ? Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulse) / 26))) : 0;
  const part = (s: number): React.CSSProperties => ({ opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 10}px)` });
  return (
    <div style={{ position: 'relative', display: 'inline-flex', flexDirection: 'column', alignItems: 'center', padding: tags ? '0 150px 0 8px' : '0 8px', opacity: 1 - ease(f, end - 7, 7) }}>
      <div style={{ ...part(ts), display: 'flex', transform: `translateY(${(1 - ease(f, ts, 10)) * 10}px) scale(${1 + 0.28 * pl})` }}>{r(top, tc)}</div>
      <div style={{ height: 6, minWidth: size, background: C.ink, borderRadius: 3, margin: '2px 0', width: tags ? 'calc(100% - 158px)' : '100%', opacity: ease(f, ts, 8) }} />
      <div style={{ ...part(bs), display: 'flex' }}>{r(bot, bc)}</div>
      {tags && (
        <>
          <div style={{ position: 'absolute', right: 0, top: 0, opacity: ease(f, tags[0], 8), transform: `scale(${pop(f, tags[0])})`, background: AMB, color: '#fff', borderRadius: 999, padding: '0 22px', fontSize: 52, fontWeight: 900 }}>÷ 2</div>
          <div style={{ position: 'absolute', right: 0, bottom: 0, opacity: ease(f, tags[1], 8), transform: `scale(${pop(f, tags[1])})`, background: AMB, color: '#fff', borderRadius: 999, padding: '0 22px', fontSize: 52, fontWeight: 900 }}>÷ 2</div>
        </>
      )}
    </div>
  );
};

/** A struck-through piece (the wrong idea). */
const Cross: React.FC<{ start: number; children: React.ReactNode }> = ({ start, children }) => {
  const f = useCurrentFrame();
  return (
    <span style={{ position: 'relative', display: 'inline-flex' }}>
      {children}
      <span style={{ position: 'absolute', left: -4, right: -4, top: '50%', height: 9, borderRadius: 5, background: RED, transform: `scaleX(${ease(f, start, 10)}) rotate(-6deg)`, transformOrigin: '0 50%' }} />
    </span>
  );
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- the product, one KaTeX piece per bracket ----------
const BR = (a: number, b: number) => T`\left(1\!+\!\dfrac{1}{${a}\!\times\!${b}}\right)`;
const FULL = [BR(1, 3), BR(2, 4), BR(3, 5), T`\cdots`, BR(18, 20)];
const VAR = [BR(2, 4), BR(3, 5), T`\cdots`, BR(9, 11)];
const Prod: React.FC<{ items: string[]; size?: number; hl?: Record<number, [number, number]> }> = ({ items, size = 56, hl = {} }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 4, whiteSpace: 'nowrap' }}>
      {items.map((t, i) => {
        const h = hl[i];
        const p = h ? ease(f, h[0], 8) * (1 - ease(f, h[1], 8)) : 0;
        return (
          <span key={i} style={{ display: 'inline-block', padding: '4px 6px', borderRadius: 18, background: `rgba(12,194,129,${0.2 * p})`, outline: `${p > 0.05 ? 4 : 0}px solid rgba(12,194,129,${0.9 * p})`, transform: `scale(${1 + 0.04 * p})` }}>
            <Tex tex={t} size={size} />
          </span>
        );
      })}
    </div>
  );
};
const PRow: React.FC<{ y: number; size?: number; hl?: Record<number, [number, number]> }> = ({ y, size = 56, hl }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, top: y, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 12, ...fadeUp(f, 0, 8) }}>
      <Prod items={FULL} size={size} hl={hl} />
      <Tex tex="?" size={size} />
    </div>
  );
};
const QBar: React.FC<{ y: number; size?: number; hl?: Record<number, [number, number]>; start?: number }> = ({ y, size = 56, hl, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 40, top: y, width: 1840, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '10px 28px 14px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, whiteSpace: 'nowrap', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, start, 8) }}>
      <span style={{ fontSize: 52, fontWeight: 800 }}>What is</span>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <Prod items={FULL} size={size} hl={hl} />
        <Tex tex="?" size={size} />
      </div>
    </div>
  );
};

// ---------- the five choices ----------
const CHOICE: [number, number][] = [[19, 20], [36, 19], [19, 10], [40, 21], [20, 9]];
const ChoiceRow: React.FC<{ y: number; size?: number; lit?: number[]; dim?: boolean; okAt?: number; bad?: Record<number, number>; start?: number; end?: number; left?: boolean }> = ({
  y, size = 52, lit = [], dim = false, okAt = INF, bad = {}, start = 0, end = INF, left = false,
}) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, top: y, display: 'flex', justifyContent: left ? 'flex-start' : 'center', paddingLeft: left ? 90 : 0, gap: 22, whiteSpace: 'nowrap', opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICE.map(([t, b], i) => {
        const on = lit[i] ?? (dim ? INF : 0);
        const light = f >= on;
        const p = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - on) / 24)));
        const ok = i === 2 && f >= okAt;
        const x = bad[i] !== undefined && f >= bad[i];
        return (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, background: ok ? OK : C.card, color: ok ? '#fff' : C.ink, border: `4px solid ${x ? RED : ok ? OK : light && dim ? VIO : 'transparent'}`, borderRadius: 20, padding: '4px 22px', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', opacity: light ? 1 : 0.35, transform: `scale(${1 + 0.1 * p * (dim ? 1 : 0)})` }}>
            <span style={{ fontSize: 48, fontWeight: 900, color: ok ? '#fff' : VIO }}>{'ABCDE'[i]}</span>
            <Tex tex={T`\dfrac{${t}}{${b}}`} size={size} color={x ? RED : ok ? '#fff' : C.ink} />
            {ok && <span style={{ fontSize: 52, fontWeight: 900 }}>✓</span>}
            {x && <span style={{ fontSize: 52, fontWeight: 900, color: RED }}>✗</span>}
          </div>
        );
      })}
    </div>
  );
};

// ---------- dot grids ----------
const Dots: React.FC<{ x: number; y: number; rows: number; cols: number; pitch: number; dot: number; color: string; start: number; stagger?: number; end?: number }> = ({
  x, y, rows, cols, pitch, dot, color, start, stagger = 0.4, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: cols * pitch, height: rows * pitch, opacity: 1 - ease(f, end - 7, 7) }}>
      {Array.from({ length: rows * cols }, (_, i) => (
        <div key={i} style={{ position: 'absolute', left: (i % cols) * pitch + (pitch - dot) / 2, top: Math.floor(i / cols) * pitch + (pitch - dot) / 2, width: dot, height: dot, borderRadius: '50%', background: color, transform: `scale(${Math.min(1, pop(f, start + i * stagger))})` }} />
      ))}
    </div>
  );
};

// ---------- the tally board ----------
type Col = { k: number; top: number; bot: number; ts: number; bs: number; cancel?: number; glow?: number; glowRow?: 'top' | 'bot' | 'both' };
const Tally: React.FC<{ cols: Col[]; x0: number; y: number; cw: number; rh: number; start: number; end?: number; tickH?: number }> = ({ cols, x0, y, cw, rh, start, end = INF, tickH = 46 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const n = cols.length;
  const hy = y, ty = y + 62, by = y + 62 + rh + 8;
  const H = by + rh - hy;
  const tick = (cx: number, j: number, cnt: number, s: number, color: string, ry: number) => (
    <div key={`${ry}${j}`} style={{ position: 'absolute', left: cx + (j - (cnt - 1) / 2) * 24 - 5, top: ry + (rh - tickH) / 2, width: 10, height: tickH, borderRadius: 5, background: color, transform: `scaleY(${ease(f, s + j * 6, 6)})` }} />
  );
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <div style={{ position: 'absolute', left: x0 - 230, top: ty, width: 210, height: rh, textAlign: 'right', fontSize: 48, fontWeight: 900, color: GRN, lineHeight: `${rh}px` }}>top</div>
      <div style={{ position: 'absolute', left: x0 - 230, top: by, width: 210, height: rh, textAlign: 'right', fontSize: 48, fontWeight: 900, color: VIO, lineHeight: `${rh}px` }}>bottom</div>
      {[ty, by].map((ry) => (
        <div key={ry} style={{ position: 'absolute', left: x0, top: ry, width: n * cw, height: rh, background: '#fff', borderRadius: 16, boxShadow: '0 3px 12px rgba(30,40,80,0.08)' }} />
      ))}
      {cols.map((c, i) => {
        const x = x0 + i * cw, cx = x + cw / 2;
        const cp = c.cancel !== undefined ? ease(f, c.cancel, 12) : 0;
        const gp = c.glow !== undefined ? pop(f, c.glow) : 0;
        const gr = c.glowRow ?? 'both';
        const gy = gr === 'bot' ? by : gr === 'top' ? ty : hy;
        const gh = gr === 'both' ? H : gr === 'top' ? rh : rh;
        return (
          <div key={c.k}>
            {i > 0 && <div style={{ position: 'absolute', left: x - 1, top: ty, width: 2, height: 2 * rh + 8, background: C.line }} />}
            <div style={{ position: 'absolute', left: x, top: hy, width: cw, textAlign: 'center', fontSize: 48, fontWeight: 900, color: cp > 0.5 ? MET : C.ink, opacity: 1 - 0.5 * cp }}>{c.k}</div>
            <div style={{ opacity: 1 - 0.75 * cp }}>
              {Array.from({ length: c.top }, (_, j) => tick(cx, j, c.top, c.ts, GRN, ty))}
              {Array.from({ length: c.bot }, (_, j) => tick(cx, j, c.bot, c.bs, VIO, by))}
            </div>
            {cp > 0 && (
              <svg style={{ position: 'absolute', left: x, top: hy, opacity: cp }} width={cw} height={H}>
                <line x1={8} y1={H - 4} x2={cw - 8} y2={ty - hy + 4} stroke="#6b7385" strokeWidth={7} strokeLinecap="round" />
              </svg>
            )}
            {c.glow !== undefined && (
              <div style={{ position: 'absolute', left: x - 3, top: gy - 3, width: cw + 6, height: gh + 6, boxSizing: 'border-box', border: `6px solid ${AMB}`, borderRadius: 16, background: 'rgba(245,159,10,0.14)', opacity: Math.min(1, gp), transform: `scale(${0.9 + 0.1 * gp})` }} />
            )}
          </div>
        );
      })}
    </div>
  );
};

/** counts for bracket n = lo..hi: tops (n+1)^2 -> k = n+1 twice; bottoms n and n+2. */
const counts = (lo: number, hi: number) => {
  const top: Record<number, number> = {}, bot: Record<number, number> = {};
  for (let n = lo; n <= hi; n++) {
    top[n + 1] = (top[n + 1] ?? 0) + 2;
    bot[n] = (bot[n] ?? 0) + 1;
    bot[n + 2] = (bot[n + 2] ?? 0) + 1;
  }
  return { top, bot };
};

// ---------- the bracket track ----------
const TX = (n: number) => 92 + (n - 1) * 90;
const Track: React.FC<{ y: number; start: number; end?: number; lit?: (n: number) => number; dim?: Record<number, [number, number]>; ghost?: [number, number] }> = ({ y, start, end = INF, lit = () => INF, dim = {}, ghost = [INF, INF] }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      {Array.from({ length: 18 }, (_, i) => {
        const n = i + 1;
        const on = f >= lit(n);
        const d = dim[n] !== undefined && f >= dim[n][0] && f < dim[n][1];
        return (
          <div key={n} style={{ position: 'absolute', left: TX(n) - 42, top: y, width: 84, height: 70, boxSizing: 'border-box', borderRadius: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 800,
            background: on ? GRN : '#fff', color: on ? '#fff' : C.ink, border: `4px solid ${on ? GRN : C.line}`, opacity: d ? 0.3 : 1 }}>{n}</div>
        );
      })}
      {f >= ghost[0] && f < ghost[1] && (
        <div style={{ position: 'absolute', left: TX(19) - 42, top: y, width: 84, height: 70, boxSizing: 'border-box', borderRadius: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 800, color: RED, border: `4px dashed ${RED}`, background: '#fff', transform: `scale(${pop(f, ghost[0])})` }}>19</div>
      )}
    </div>
  );
};

type KF = { f: number; tile: number; label?: string; t?: string; b?: string; ts?: number; bs?: number; green?: boolean; dur?: number };
const RunBadge: React.FC<{ kfs: KF[]; y: number }> = ({ kfs, y }) => {
  const f = useCurrentFrame();
  let ci = -1;
  kfs.forEach((k, i) => { if (f >= k.f) ci = i; });
  if (ci < 0) return null;
  const k = kfs[ci];
  const prev = ci > 0 ? kfs[ci - 1] : k;
  const p = ci > 0 ? ease(f, k.f, k.dur ?? 16) : 1;
  const tx = TX(prev.tile) + (TX(k.tile) - TX(prev.tile)) * p;
  const cx = Math.max(300, Math.min(1700, tx));
  const col = k.green ? OK : VIO;
  return (
    <div>
      <div style={{ position: 'absolute', left: cx, top: y - Math.sin(Math.PI * p) * (ci > 0 ? 24 : 0), minWidth: 300, height: 170, boxSizing: 'border-box', padding: '0 34px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#fff', border: `6px solid ${col}`, borderRadius: 36, boxShadow: '0 10px 30px rgba(30,40,80,0.14)', transform: `translateX(-50%) scale(${pop(f, kfs[0].f)})` }}>
        {k.label ? (
          <span style={{ fontSize: 52, fontWeight: 900, color: VIO }}>{k.label}</span>
        ) : (
          <Fr top={k.t!} bot={k.b!} ts={k.ts ?? k.f} bs={k.bs ?? k.f} size={60} tc={k.green ? OK : GRN} bc={k.green ? OK : VIO} />
        )}
      </div>
      <div style={{ position: 'absolute', left: tx - 18, top: y + 170 - 2, width: 0, height: 0, borderLeft: '18px solid transparent', borderRight: '18px solid transparent', borderTop: `22px solid ${col}` }} />
    </div>
  );
};

const RedCard: React.FC<{ x: number; y: number; start: number; end?: number; letter: string; t: number; b: number; ts: number; bs: number }> = ({ x, y, start, end = INF, letter, t, b, ts, bs }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 26, padding: '8px 40px', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      <span style={{ fontSize: 72, fontWeight: 900, color: RED }}>{letter}</span>
      <Fr top={String(t)} bot={String(b)} ts={ts} bs={bs} size={64} tc={RED} bc={RED} />
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const died = wd(scene, 0, 'died');
  const help = wd(scene, 0, 'can');
  return (
    <>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 270, display: 'flex', justifyContent: 'center', ...fadeUp(f, 0, 12) }}>
        <Prod items={FULL} size={56} />
      </div>
      <Pill x={960} y={150} start={wd(scene, 0, 'eighteen')} color={GRN} soft size={56}>18 brackets</Pill>
      {/* the dead calculator */}
      <div style={{ position: 'absolute', left: 470, top: 590, width: 190, height: 260, borderRadius: 30, background: '#aeb5c4', boxShadow: '0 10px 28px rgba(30,40,80,0.2)', padding: 18, boxSizing: 'border-box', ...fadeUp(f, 0, 12) }}>
        <div style={{ height: 78, borderRadius: 14, background: '#262a35', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 60, fontWeight: 900, color: RED, opacity: ease(f, died, 6), }}>✕</div>
        <div style={{ marginTop: 20, display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 14 }}>
          {Array.from({ length: 9 }, (_, i) => <div key={i} style={{ height: 30, borderRadius: 10, background: '#8991a3' }} />)}
        </div>
      </div>
      <Lbl x={565} y={520} start={wd(scene, 0, 'wendell')} size={56} color={VIO}>Wendell</Lbl>
      <Pill x={1060} y={670} start={help} color={VIO} size={80}>Can you help?</Pill>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const hl = {
    0: [wd(scene, 1, 'one'), wd(scene, 1, 'one', 3, -8)] as [number, number],
    1: [wd(scene, 1, 'one', 3), at(scene, 2)] as [number, number],
    3: [wd(scene, 2, 'going'), wd(scene, 2, 'one', 0, -8)] as [number, number],
    4: [wd(scene, 2, 'one'), at(scene, 3)] as [number, number],
  };
  const lit = [wd(scene, 3, 'a'), wd(scene, 3, 'b'), wd(scene, 3, 'c'), wd(scene, 4, 'd'), wd(scene, 4, 'e')];
  return (
    <>
      <QBar y={170} hl={hl} />
      <ChoiceRow y={500} dim lit={lit} />
    </>
  );
};

// ---------- asked ----------
const Arc: React.FC<{ cx: number; y: number; a: string; b: string; start: number; arcAt: number }> = ({ cx, y, a, b, start, arcAt }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: cx - 190, top: y, width: 380, height: 230, opacity: ease(f, start, 8) }}>
      <svg width={380} height={170} style={{ position: 'absolute', left: 0, top: 0 }}>
        <path d="M 95 134 Q 190 24 285 134" fill="none" stroke={VIO} strokeWidth={7} strokeLinecap="round" strokeDasharray={300} strokeDashoffset={300 * (1 - ease(f, arcAt, 14))} />
        <path d="M 270 108 L 287 136 L 256 132" fill="none" stroke={VIO} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" opacity={ease(f, arcAt + 8, 6)} />
      </svg>
      <div style={{ position: 'absolute', left: 140, top: 4, width: 100, textAlign: 'center', fontSize: 56, fontWeight: 900, color: VIO, opacity: ease(f, arcAt, 10) }}>+2</div>
      <div style={{ position: 'absolute', left: 30, top: 130, width: 130, textAlign: 'center', fontSize: 80, fontWeight: 900 }}>{a}</div>
      <div style={{ position: 'absolute', left: 220, top: 130, width: 130, textAlign: 'center', fontSize: 80, fontWeight: 900 }}>{b}</div>
    </div>
  );
};
const Asked: SceneComponent = ({ scene }) => {
  const two = wd(scene, 0, 'two', 1);
  return (
    <>
      <PRow y={140} hl={{ 0: [wd(scene, 0, 'starting'), at(scene, 1)] }} />
      <ChoiceRow y={330} size={48} />
      <Arc cx={560} y={460} a="1" b="3" start={two - 4} arcAt={two} />
      <Arc cx={1360} y={460} a="2" b="4" start={two - 4} arcAt={two + 6} />
      <Lbl x={960} y={565} start={wd(scene, 0, 'apart')} size={56} color={VIO}>two apart</Lbl>
      <Line x={100} y={680} center={false} gap={18}>
        <Op tex={T`\text{first number:}\;1,\;2,\;3,\;\ldots,\;18`} start={at(scene, 1, 0.04)} size={60} />
      </Line>
      <Pill x={1230} y={680} start={wd(scene, 1, 'eighteen', 1)} color={GRN} soft size={60} center={false}>18 brackets</Pill>
      <Line x={100} y={765} center={false}>
        <Op tex={T`\text{product}=\;?`} start={wd(scene, 1, 'product')} size={64} />
      </Line>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <PRow y={140} />
    <ChoiceRow y={370} size={48} left />
    <Countdown scene={scene} seconds={5} x={1500} y={612} tick={TICK} />
  </>
);

// ---------- solution 1: squares ----------
const CW = 420, CX = (i: number) => 75 + i * 450, CY = 405, CH = 440;
const SqCard: React.FC<{ i: number; start: number; litFrom: number; slide?: boolean; bracket?: string; children: React.ReactNode }> = ({ i, start, litFrom, slide = false, bracket, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const lit = f >= litFrom;
  const p = ease(f, start, 14);
  return (
    <div style={{ position: 'absolute', left: CX(i) + (slide ? (1 - p) * 500 : 0), top: CY, width: CW, height: CH, boxSizing: 'border-box', background: '#fff', border: `6px solid ${lit ? VIO : C.line}`, borderRadius: 28, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: (lit ? 1 : 0.55) * p, transform: slide ? undefined : `translateY(${(1 - p) * 20}px)` }}>
      {bracket && <div style={{ position: 'absolute', left: 0, right: 0, top: 12, display: 'flex', justifyContent: 'center' }}><Tex tex={bracket} size={56} /></div>}
      {children}
    </div>
  );
};
/** A row inside a card, absolute within the card. */
const CRow: React.FC<{ y: number; children: React.ReactNode }> = ({ y, children }) => (
  <div style={{ position: 'absolute', left: 0, right: 0, top: y, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 10, whiteSpace: 'nowrap' }}>{children}</div>
);

const Squares: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const w = (i: number, word: string, nth = 0, off = 0) => wd(scene, i, word, nth, off);
  const BRK = (n: number) => T`1+\dfrac{1}{${n}\times${n + 2}}`;
  const pulse = w(3, 'look');
  const sq = [w(4, 'four'), w(4, 'nine'), w(4, 'sixteen'), w(4, 'twenty-five')];
  const gridN = [2, 3, 4, 5];
  const perfect = w(4, 'perfect');
  const dotsA = w(5, 'two'), dotsG = w(5, 'plus'), move = w(5, "that's");
  const POS_A = (i: number) => (i < 8 ? [(i % 4) * 72, 36 + Math.floor(i / 4) * 72] : [4 * 72 + 24, 72]);
  const POS_B = (i: number) => [(i % 3) * 72, Math.floor(i / 3) * 72];
  const mv = ease(f, move, 26);
  return (
    <>
      {/* L1-L5: the four cards */}
      <Win from={0} to={L(5)}>
        <Lbl x={960} y={190} start={w(0, 'first')} end={L(4)} size={64}>One fraction per bracket</Lbl>
        <SqCard i={0} start={w(0, 'each')} litFrom={w(0, 'each')} bracket={BRK(1)}>
          <CRow y={160}>
            <Op tex={T`1\times3=`} start={w(1, 'one')} size={56} />
            <Op tex="3" start={w(1, 'three', 1)} size={56} />
          </CRow>
          <CRow y={246}>
            <Op tex={T`=`} start={w(1, 'one', 1)} size={56} />
            <Fr top="4" bot="3" ts={w(1, 'four')} bs={w(1, 'three', 3)} size={56} pulse={pulse} />
          </CRow>
        </SqCard>
        <SqCard i={1} start={w(0, 'each', 0, 6)} litFrom={L(2)} bracket={BRK(2)}>
          <CRow y={160}>
            <Op tex={T`2\times4=`} start={w(2, 'two')} size={56} />
            <Op tex="8" start={w(2, 'eight')} size={56} />
          </CRow>
          <CRow y={246}>
            <Op tex={T`=`} start={w(2, 'nine', 0, -12)} size={56} />
            <Fr top="9" bot="8" ts={w(2, 'nine')} bs={w(2, 'eight', 1)} size={56} pulse={pulse} />
          </CRow>
        </SqCard>
        <SqCard i={2} start={w(0, 'each', 0, 12)} litFrom={L(3)} bracket={BRK(3)}>
          <CRow y={246}>
            <Op tex={T`=`} start={w(3, 'sixteen', 0, -10)} size={56} />
            <Fr top="16" bot="15" ts={w(3, 'sixteen')} bs={w(3, 'fifteen')} size={56} pulse={pulse} />
          </CRow>
        </SqCard>
        <SqCard i={3} start={w(3, 'twenty-five', 0, -10)} litFrom={w(3, 'twenty-five')} slide>
          <CRow y={150}>
            <Fr top="25" bot="24" ts={w(3, 'twenty-five')} bs={w(3, 'twenty-four')} size={56} pulse={pulse} />
          </CRow>
        </SqCard>
        {/* L5: the tops lift off as square dot grids */}
        {gridN.map((n, i) => (
          <div key={n}>
            <Dots x={CX(i) + CW / 2 - (n * 32) / 2 - 40} y={385 - n * 32} rows={n} cols={n} pitch={32} dot={24} color={GRN} start={sq[i]} stagger={0.6} />
            <Lbl x={CX(i) + CW / 2 + (i === 1 ? -(n * 32) / 2 - 90 : (n * 32) / 2 + 10)} y={385 - n * 16 - 36} start={sq[i] + 6} size={56} color={GRN} weight={900} center={false}>{String([4, 9, 16, 25][i])}</Lbl>
          </div>
        ))}
        <Pill x={960} y={130} start={perfect} color={OK} size={64}>perfect squares!</Pill>
      </Win>
      <Confetti x={960} y={300} start={w(4, 'squares')} seed={3} />
      {/* L6: 2x4 + 1 = 3x3 */}
      <Win from={L(5)} to={L(6)}>
        <div style={{ position: 'absolute', left: 200, top: 300, width: 420, height: 260 }}>
          {Array.from({ length: 9 }, (_, i) => {
            const a = POS_A(i), b = POS_B(i);
            const s = i < 8 ? dotsA + i * 2 : dotsG;
            return (
              <div key={i} style={{ position: 'absolute', left: a[0] + (b[0] - a[0]) * mv, top: a[1] + (b[1] - a[1]) * mv, width: 56, height: 56, borderRadius: '50%', background: i < 8 ? VIO : GRN, transform: `scale(${Math.min(1, pop(f, s))})` }} />
            );
          })}
        </div>
        <Line x={900} y={320} center={false}>
          <Op tex={T`2\times4+1=`} start={dotsA} size={72} />
          <Op tex="9" start={w(5, 'nine')} size={72} color={GRN} />
        </Line>
        <Line x={900} y={450} center={false}>
          <Op tex={T`9=`} start={move} size={72} color={GRN} />
          <Op tex={T`3\times3`} start={w(5, 'three')} size={72} />
        </Line>
      </Win>
      {/* L7: neighbors of k */}
      <Win from={L(6)} to={L(7)}>
        <div style={{ position: 'absolute', left: 560, top: 346, width: 800 * ease(f, L(6) + 4, 24), height: 8, borderRadius: 4, background: MET }} />
        {[[660, T`k-1`, w(6, 'neighbors', 0, 4), VIO], [1260, T`k+1`, w(6, 'neighbors', 0, 12), VIO], [960, 'k', w(6, 'number'), GRN]].map(([x, tex, s, col], i) => (
          <div key={i}>
            <div style={{ position: 'absolute', left: (x as number) - 18, top: 332, width: 36, height: 36, borderRadius: '50%', background: col as string, transform: `scale(${Math.min(1, pop(f, s as number))})` }} />
            <Lbl x={x as number} y={385} start={s as number} size={56} color={col as string} weight={900}><Tex tex={tex as string} size={56} color={col as string} /></Lbl>
          </div>
        ))}
        <Line x={960} y={560}>
          <Op tex={T`(k-1)\times(k+1)`} start={w(6, 'multiply')} size={64} />
          <Op tex={T`+\,1\,=`} start={w(6, 'add')} size={64} />
          <Op tex={T`k\times k`} start={w(6, 'get')} size={64} color={GRN} />
        </Line>
      </Win>
      {/* L8: last bracket */}
      <Win from={L(7)} to={INF}>
        <Line x={960} y={210} gap={20}>
          <Op tex={T`1+\dfrac{1}{18\times20}`} start={w(7, 'last')} size={72} />
          <Op tex="=" start={w(7, 'nineteen')} size={72} />
          <Fr top={T`\textcolor{#0cc281}{19\times19}`} bot={T`\textcolor{#7b61ff}{18\times20}`} ts={w(7, 'nineteen')} bs={w(7, 'eighteen')} size={72} />
        </Line>
        <div style={{ position: 'absolute', left: 560, top: 596, width: 800 * ease(f, w(7, 'over'), 20), height: 8, borderRadius: 4, background: MET }} />
        {[[660, '18', VIO, w(7, 'eighteen')], [960, '19', GRN, w(7, 'nineteen')], [1260, '20', VIO, w(7, 'twenty')]].map(([x, t, col, s], i) => (
          <div key={i}>
            <div style={{ position: 'absolute', left: (x as number) - 18, top: 582, width: 36, height: 36, borderRadius: '50%', background: col as string, transform: `scale(${Math.min(1, pop(f, s as number))})` }} />
            <Lbl x={x as number} y={635} start={s as number} size={64} color={col as string} weight={900}>{t as string}</Lbl>
          </div>
        ))}
      </Win>
    </>
  );
};

// ---------- solution 1: the tally ----------
const TOPS = [T`(2\times2)`, T`\times(3\times3)`, T`\times(4\times4)\times\cdots`, T`\times(19\times19)`];
const BOTS = [T`(1\times3)`, T`\times(2\times4)`, T`\times(3\times5)\times\cdots`, T`\times(18\times20)`];
const Tally1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const w = (i: number, word: string, nth = 0, off = 0) => wd(scene, i, word, nth, off);
  const topS = [w(0, 'two'), w(0, 'three'), w(0, 'up'), w(0, 'nineteen')];
  const botS = [w(1, 'one'), w(1, 'two'), w(1, 'up'), w(1, 'eighteen')];
  const board = L(2) + 6;
  const cnc = L(3) + w(3, 'cancel', 0) - L(3);
  const cols: Col[] = [];
  for (let k = 1; k <= 20; k++) {
    const mid = k >= 3 && k <= 18;
    const c: Col = { k, top: 0, bot: 0, ts: INF, bs: INF };
    if (mid) {
      c.top = 2; c.bot = 2;
      c.ts = w(2, 'twice', 0) + (k - 3) * 0.7;
      c.bs = w(2, 'twice', 1) - 12 + (k - 3) * 0.7;
      c.cancel = cnc + (k - 3) * 1.6;
    } else if (k === 2 || k === 19) {
      c.top = 2; c.bot = 1;
      c.ts = w(3, 'twice');
      c.bs = w(3, 'once');
      c.glow = k === 2 ? w(3, 'two') : w(3, 'nineteen');
    } else {
      c.bot = 1;
      c.bs = k === 1 ? w(4, 'one') : w(4, 'twenty');
      c.glow = c.bs;
      c.glowRow = 'both';
    }
    cols.push(c);
  }
  cols[1].glowRow = 'both'; cols[18].glowRow = 'both';
  const row = (pieces: string[], starts: number[], y: number, color: string) => (
    <Line x={960} y={y} gap={6}>
      {pieces.map((p, i) => <Op key={i} tex={p} start={starts[i]} size={56} color={color} />)}
    </Line>
  );
  const eqAt = L(5);
  const end7 = lineEnd(scene, 6);
  return (
    <>
      <Win from={0} to={eqAt}>
        {row(TOPS, topS, 128, GRN)}
        <div style={{ position: 'absolute', left: 300, top: 232, width: 1320 * ease(f, topS[0], 30), height: 7, background: C.ink, borderRadius: 4 }} />
        {row(BOTS, botS, 252, VIO)}
        <Tally cols={cols} x0={290} y={352} cw={78} rh={74} start={board} />
        <Line x={960} y={625}>
          <Fr top={T`2\times19`} bot={T`1\times20`} ts={w(4, 'two', 0)} bs={w(4, 'one', 1)} size={64} />
        </Line>
      </Win>
      <Win from={eqAt} to={INF}>
        <Line x={960} y={290} gap={20}>
          <Fr top={T`2\times19`} bot={T`1\times20`} ts={eqAt - 30} bs={eqAt - 30} size={72} />
          <Op tex="=" start={eqAt + 2} size={72} />
          <Fr top="38" bot="20" ts={w(5, 'thirty-eight')} bs={w(5, 'twenty')} size={72} tags={[w(5, 'halve'), w(5, 'both')]} />
          <Op tex="=" start={w(6, 'nineteen', 0, -4)} size={72} />
          <Fr top="19" bot="10" ts={w(6, 'nineteen')} bs={w(6, 'ten', 0)} size={110} tc={OK} bc={OK} pulse={w(6, 'ten')} />
        </Line>
        <Confetti x={1500} y={330} start={w(6, 'ten')} seed={7} />
        <ChoiceRow y={690} size={52} start={L(6)} okAt={w(6, 'c')} />
      </Win>
      <Chime start={end7} />
    </>
  );
};

// ---------- solution 2 ----------
const TRK = 345;
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const w = (i: number, word: string, nth = 0, off = 0) => wd(scene, i, word, nth, off);
  const kfs: KF[] = [
    { f: w(0, 'running'), tile: 1, label: 'running product' },
    { f: L(1), tile: 1, t: '4', b: '3', ts: L(1), bs: w(1, 'three') },
    { f: w(1, 'three', 1), tile: 2, t: '3', b: '2', ts: w(1, 'three', 1), bs: w(1, 'two') },
    { f: w(2, 'eight'), tile: 3, t: '8', b: '5', ts: w(2, 'eight'), bs: w(2, 'five') },
    { f: w(2, 'five', 1), tile: 4, t: '5', b: '3', ts: w(2, 'five', 1), bs: w(2, 'three') },
    { f: w(4, 'after'), tile: 18, label: '…', dur: 44 },
    { f: w(4, 'thirty-eight'), tile: 18, t: '38', b: '20', ts: w(4, 'thirty-eight'), bs: w(4, 'twenty') },
    { f: L(5), tile: 18, t: '19', b: '10', ts: L(5), bs: w(5, 'ten'), green: true },
  ];
  const hopS = w(5, 'every'), hopE = w(5, 'holds');
  const lit = (n: number) => (f >= L(5) ? hopS + ((n - 1) / 17) * (hopE - hopS - 20) : INF);
  const slots = [400, 800, 1200, 1600];
  const RY = 530;
  const slot = (x: number, node: React.ReactNode) => <div style={{ position: 'absolute', left: x, top: RY, transform: 'translateX(-50%)' }}>{node}</div>;
  const dotP = Math.min(1, Math.max(0, (f - hopS) / (hopE - hopS - 20)));
  const arcLbl = (xa: number, xb: number, y: number, txt: string, col: string, s: number, up: boolean) => (
    <div key={`${txt}${xa}`} style={{ opacity: ease(f, s, 10) }}>
      <svg style={{ position: 'absolute', left: xa, top: y, overflow: 'visible' }} width={xb - xa} height={50}>
        <path d={up ? `M 0 50 Q ${(xb - xa) / 2} -14 ${xb - xa} 50` : `M 0 0 Q ${(xb - xa) / 2} 64 ${xb - xa} 0`} fill="none" stroke={col} strokeWidth={6} strokeLinecap="round" />
      </svg>
      <div style={{ position: 'absolute', left: (xa + xb) / 2 - 60, top: up ? y - 56 : y + 48, width: 120, textAlign: 'center', fontSize: 52, fontWeight: 900, color: col }}>{txt}</div>
    </div>
  );
  return (
    <>
      <Track y={TRK} start={w(0, 'multiply')} lit={lit} />
      <RunBadge kfs={kfs} y={TRK - 196} />
      {f >= hopS && f < hopE + 6 && (
        <div style={{ position: 'absolute', left: TX(1) + (TX(18) - TX(1)) * dotP - 22, top: TRK - 40 - Math.abs(Math.sin(dotP * 18 * Math.PI)) * 22, width: 44, height: 44, borderRadius: '50%', background: OK }} />
      )}
      <Win from={L(1)} to={L(2)}>
        <Line x={960} y={RY}>
          <Fr top="4" bot="3" ts={L(1)} bs={w(1, 'three')} />
          <Op tex={T`\times`} start={w(1, 'times')} />
          <Fr top="9" bot="8" ts={w(1, 'nine')} bs={w(1, 'eight')} />
          <Op tex="=" start={w(1, 'makes')} />
          <Fr top="3" bot="2" ts={w(1, 'three', 1)} bs={w(1, 'two')} />
        </Line>
      </Win>
      <Win from={L(2)} to={L(3)}>
        <Line x={960} y={RY}>
          <Fr top="3" bot="2" ts={L(2) - 20} bs={L(2) - 20} />
          <Op tex={T`\times`} start={L(2)} />
          <Fr top="16" bot="15" ts={w(2, 'sixteen')} bs={w(2, 'fifteen')} />
          <Op tex="=" start={w(2, 'makes')} />
          <Fr top="8" bot="5" ts={w(2, 'eight')} bs={w(2, 'five')} />
        </Line>
      </Win>
      <Win from={L(3)} to={L(5)}>
        {slot(slots[0], <Fr top="4" bot="3" ts={w(3, 'four')} bs={w(3, 'three')} />)}
        {slot(slots[1], <Fr top="3" bot="2" ts={L(3) - 20} bs={L(3) - 20} end={w(3, 'six', 0, 6)} />)}
        {slot(slots[1], <Fr top="6" bot="4" ts={w(3, 'six')} bs={w(3, 'four', 1)} />)}
        {slot(slots[2], <Fr top="8" bot="5" ts={w(3, 'eight')} bs={w(3, 'five')} />)}
        {slot(slots[3], <Fr top="5" bot="3" ts={L(3) - 20} bs={L(3) - 20} end={w(3, 'ten', 0, 6)} />)}
        {slot(slots[3], <Fr top="10" bot="6" ts={w(3, 'ten')} bs={w(3, 'six')} />)}
        {[0, 1, 2].map((i) => arcLbl(slots[i] + 40, slots[i + 1] - 40, RY - 10, '+2', GRN, w(4, 'two') + i * 5, true))}
        {[0, 1, 2].map((i) => arcLbl(slots[i] + 40, slots[i + 1] - 40, RY + 168, '+1', VIO, w(4, 'one') + i * 5, false))}
      </Win>
      <Win from={L(6)} to={INF}>
        <Pill x={960} y={500} start={w(6, 'when', 0, 0)} color={GRN} size={60}>When to use it</Pill>
        <Pill x={960} y={640} start={w(6, 'no')} color={VIO} soft size={52}>no shortcut in sight? a few steps show the pattern</Pill>
      </Win>
    </>
  );
};

// ---------- traps ----------
const TT = 150;
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const w = (i: number, word: string, nth = 0, off = 0) => wd(scene, i, word, nth, off);
  const bad = { 1: lineEnd(scene, 0), 3: lineEnd(scene, 1), 0: wd(scene, 4, 'too'), 4: lineEnd(scene, 6) };
  const litAll = (n: number) => (n <= 18 ? w(2, 'exactly') + n * 3 : INF);
  return (
    <>
      <Track y={TT} start={0} dim={{ 18: [w(0, 'stopped'), L(1)] }} ghost={[w(1, 'too'), L(2)]} lit={litAll} />
      {/* L1: B stops one early */}
      <Win from={0} to={L(1)}>
        <RedCard x={100} y={300} start={w(0, 'b')} letter="B" t={36} b={19} ts={w(0, 'thirty-six')} bs={w(0, 'nineteen')} />
        <div style={{ position: 'absolute', left: TX(17) - 16, top: TT + 76, width: 0, height: 0, borderLeft: '16px solid transparent', borderRight: '16px solid transparent', borderBottom: `20px solid ${RED}`, opacity: ease(f, w(0, 'stopped'), 8) }} />
        <div style={{ position: 'absolute', left: TX(17) - 100, top: TT + 104, width: 200, height: 170, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#fff', border: `6px solid ${RED}`, borderRadius: 28, opacity: ease(f, w(0, 'stopped'), 8) }}>
          <Fr top="36" bot="19" ts={0} bs={0} size={60} tc={RED} bc={RED} />
        </div>
        <Lbl x={TX(17)} y={TT + 290} start={w(0, 'stopped')} size={48} color={RED}>stopped early</Lbl>
      </Win>
      {/* L2: D one too many */}
      <Win from={L(1)} to={L(2)}>
        <RedCard x={100} y={300} start={w(1, 'd')} letter="D" t={40} b={21} ts={w(1, 'forty')} bs={w(1, 'twenty-one')} />
        <Lbl x={TX(19)} y={TT + 84} start={w(1, 'too')} size={48} color={RED}>19 × 21</Lbl>
      </Win>
      {/* L3: exactly 18 */}
      <Win from={L(2)} to={L(3)}>
        <Lbl x={TX(1) + 40} y={TT + 84} start={w(2, 'one')} size={48}>1 × 3</Lbl>
        <Lbl x={TX(18) - 60} y={TT + 84} start={w(2, 'eighteen')} size={48}>18 × 20</Lbl>
        <Pill x={960} y={400} start={w(2, 'exactly')} color={GRN} soft size={64}>18 brackets</Pill>
      </Win>
      {/* L4-L5: A, recall */}
      <Win from={L(3)} to={L(5)}>
        <RedCard x={100} y={300} start={w(3, 'a')} letter="A" t={19} b={20} ts={w(3, 'nineteen')} bs={w(3, 'twenty')} />
      </Win>
      <Win from={L(3)} to={L(4)}>
        <Line x={1180} y={320} gap={26}>
          <Fr top={<span style={{ display: 'flex', alignItems: 'center', gap: 8 }}><Cross start={w(3, 'two')}><Tex tex="2" size={64} color={GRN} /></Cross><Tex tex={T`\times19`} size={64} color={GRN} /></span>} bot={T`1\times20`} ts={w(3, 'crossed')} bs={w(3, 'crossed')} size={64} />
          <Op tex={T`\to`} start={w(3, 'top')} size={64} />
          <Fr top="19" bot="20" ts={w(3, 'top')} bs={w(3, 'top')} size={64} />
        </Line>
      </Win>
      <Win from={L(4)} to={L(5)}>
        <Line x={700} y={280} center={false}>
          <Op tex={T`\text{each bracket}>1`} start={w(4, 'bigger')} size={64} />
        </Line>
        <Line x={700} y={380} center={false}>
          <Op tex={T`\text{product}>1`} start={w(4, 'product')} size={64} />
        </Line>
        <Line x={700} y={470} center={false}>
          <Op tex={T`\dfrac{19}{20}<1`} start={w(4, 'bigger', 1)} size={64} color={RED} />
        </Line>
      </Win>
      {/* L6-L7: E */}
      <RedCard x={100} y={300} start={w(5, 'e')} letter="E" t={20} b={9} ts={w(5, 'twenty')} bs={w(5, 'nine')} />
      <Win from={L(5)} to={L(6)}>
        <Line x={700} y={300} center={false}>
          <Op tex={T`\dfrac{20}{9}>2`} start={w(5, 'two')} size={64} />
        </Line>
        <Line x={700} y={470} center={false}>
          <Op tex={T`\text{top}<2\times\text{bottom}`} start={w(5, 'top')} size={64} />
        </Line>
      </Win>
      <Win from={L(6)} to={INF}>
        <Line x={700} y={330} center={false}>
          <Op tex={T`38<`} start={w(6, 'thirty-eight')} size={72} />
          <Op tex={T`2\times20`} start={w(6, 'two')} size={72} />
          <Op tex={T`=40`} start={w(6, 'forty')} size={72} />
        </Line>
        <Line x={700} y={450} center={false}>
          <Op tex={T`\text{answer}<2`} start={w(6, 'under')} size={72} color={OK} />
        </Line>
      </Win>
      <ChoiceRow y={700} size={48} okAt={0} bad={bad} />
    </>
  );
};

// ---------- variant ----------
const VarCard: React.FC<{ hl?: Record<number, [number, number]>; q?: number }> = ({ hl, q = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 40, top: 150, width: 1840, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 28px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16, whiteSpace: 'nowrap', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, 0, 8) }}>
      <Prod items={VAR} size={60} hl={hl} />
      <Op tex={T`=\;?`} start={q} size={60} />
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => (
  <VarCard hl={{ 0: [wd(scene, 0, 'one'), at(scene, 1)], 1: [wd(scene, 0, 'one', 3), at(scene, 1)], 3: [wd(scene, 1, 'one'), INF] }} q={wd(scene, 1, "what's")} />
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VarCard q={0} />
    <Countdown scene={scene} seconds={5} x={960} y={622} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const w = (i: number, word: string, nth = 0, off = 0) => wd(scene, i, word, nth, off);
  const { top, bot } = counts(2, 9);
  const cols: Col[] = [];
  for (let k = 2; k <= 11; k++) {
    const mid = k >= 4 && k <= 9;
    const c: Col = { k, top: top[k] ?? 0, bot: bot[k] ?? 0, ts: L(1), bs: L(1) + 8 };
    if (mid) c.cancel = w(1, 'four') + (k - 4) * 3;
    if (k === 3) { c.glow = w(1, 'three'); c.glowRow = 'top'; }
    if (k === 10) { c.glow = w(1, 'ten'); c.glowRow = 'top'; }
    if (k === 2) { c.glow = w(1, 'two'); c.glowRow = 'bot'; }
    if (k === 11) { c.glow = w(1, 'eleven'); c.glowRow = 'bot'; }
    cols.push(c);
  }
  const end = lineEnd(scene, 3);
  return (
    <>
      <Win from={0} to={L(2)}>
        <Dots x={470} y={314} rows={3} cols={3} pitch={44} dot={34} color={GRN} start={w(0, 'three')} stagger={1.5} end={L(1)} />
        <Lbl x={536} y={550} start={w(0, 'three')} end={L(1)} size={64} color={GRN} weight={900}><Tex tex={T`3\times3`} size={64} color={GRN} /></Lbl>
        <Lbl x={960} y={330} start={w(0, 'up')} end={L(1)} size={72} weight={900}>⋯</Lbl>
        <Dots x={1240} y={230} rows={10} cols={10} pitch={30} dot={22} color={GRN} start={w(0, 'ten')} stagger={0.12} end={L(1)} />
        <Lbl x={1390} y={550} start={w(0, 'ten')} end={L(1)} size={64} color={GRN} weight={900}><Tex tex={T`10\times10`} size={64} color={GRN} /></Lbl>
        <Tally cols={cols} x0={260} y={300} cw={140} rh={100} start={L(1)} tickH={64} />
      </Win>
      <Win from={L(2)} to={INF}>
        <Line x={150} y={300} center={false}>
          <Op tex={T`3\times10=`} start={w(2, 'three')} size={72} />
          <Op tex="30" start={w(2, 'thirty')} size={72} color={GRN} />
        </Line>
        <Line x={150} y={420} center={false}>
          <Op tex={T`2\times11=`} start={w(2, 'two')} size={72} />
          <Op tex="22" start={w(2, 'twenty-two')} size={72} color={VIO} />
        </Line>
        <Line x={1000} y={290} center={false} gap={20}>
          <Fr top="30" bot="22" ts={w(2, 'cut')} bs={w(2, 'cut')} size={72} tags={[w(2, 'half'), w(2, 'half', 0, 4)]} />
          <Op tex="=" start={L(3)} size={72} />
          <Fr top="15" bot="11" ts={L(3)} bs={w(3, 'eleven')} size={110} tc={OK} bc={OK} pulse={w(3, 'eleven')} />
        </Line>
        <Confetti x={1560} y={360} start={w(3, 'eleven')} seed={11} />
      </Win>
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const w = (i: number, word: string, nth = 0, off = 0) => wd(scene, i, word, nth, off);
  const cols: Col[] = [];
  const { top, bot } = counts(1, 18);
  for (let k = 1; k <= 20; k++) {
    const c: Col = { k, top: top[k] ?? 0, bot: bot[k] ?? 0, ts: L(1) + 6, bs: L(1) + 10 };
    if (k >= 3 && k <= 18) c.cancel = w(1, 'cancels') + (k - 3) * 1.5;
    else { c.glow = w(1, 'only'); c.glowRow = 'both'; }
    cols.push(c);
  }
  const grid = w(0, 'squares');
  return (
    <>
      <Win from={0} to={L(1)}>
        <Line x={700} y={330} gap={24}>
          <Op tex={T`1+\dfrac{1}{3\times5}`} start={w(0, 'turn')} size={72} />
          <Op tex="=" start={w(0, 'one')} size={72} />
          <Fr top="16" bot="15" ts={w(0, 'one')} bs={w(0, 'fraction')} size={72} pulse={grid} />
        </Line>
        <Dots x={1230} y={290} rows={4} cols={4} pitch={44} dot={34} color={GRN} start={grid} stagger={1.2} />
        <Lbl x={1318} y={490} start={grid + 8} size={48} color={GRN}>square top</Lbl>
        <div style={{ opacity: ease(f, w(0, 'turn'), 10) }} />
      </Win>
      <Win from={L(1)} to={L(2)}>
        <Tally cols={cols} x0={330} y={240} cw={72} rh={90} start={L(1)} />
        <Lbl x={960} y={640} start={w(1, 'survive', 0, -6)} size={64} color={AMB}>only the ends survive</Lbl>
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="Square tops are everywhere once you start looking. Happy hunting!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-squares': Squares,
  'sol1-tally': Tally1,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the product and a dead calculator. No answer, no choices, no squares hint.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Multiply', <span key="u" style={{ color: RED }}>Them All?</span>]}>
    <div style={{ width: 690, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
      <div style={{ display: 'flex', alignItems: 'center' }}>
        <Tex tex={BR(1, 3)} size={72} />
        <Tex tex={T`\cdots`} size={72} />
      </div>
      <div style={{ display: 'flex', alignItems: 'center' }}>
        <Tex tex={T`\cdots`} size={72} />
        <Tex tex={BR(18, 20)} size={72} />
      </div>
      <div style={{ marginTop: 8, width: 130, height: 180, borderRadius: 24, background: '#aeb5c4', boxShadow: '0 8px 20px rgba(30,40,80,0.25)', padding: 12, boxSizing: 'border-box', transform: 'rotate(-6deg)' }}>
        <div style={{ height: 56, borderRadius: 10, background: '#262a35', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 44, fontWeight: 900, color: RED }}>✕</div>
        <div style={{ marginTop: 12, display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
          {Array.from({ length: 9 }, (_, i) => <div key={i} style={{ height: 20, borderRadius: 7, background: '#8991a3' }} />)}
        </div>
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
