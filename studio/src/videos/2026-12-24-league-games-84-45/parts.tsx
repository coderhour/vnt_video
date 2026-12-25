import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { at, type Scene } from '../../lib/Explainer';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-24-league-games-84-45';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
export const T = String.raw;
export const NEVER = 1e9;
export const G4 = '#0cc281';
export const P3 = '#7b61ff';
export const O5 = '#f59e0b';
export const B7 = '#2f80ed';
export const OK = '#21c45d';
export const RED = '#ef4343';
export const INK = C.ink;
export const L = (s: Scene, i: number, t = 0) => at(s, i, t);
export const vis = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));
export const endOf = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 6;

/** Fading absolutely-positioned block (text, rows, cards). */
export const Abs: React.FC<{ x: number; y: number; t: number; end?: number; w?: number; center?: boolean; size?: number; color?: string; style?: React.CSSProperties; children: React.ReactNode }> = ({
  x, y, t, end, w, center, size = 50, color = INK, style, children,
}) => {
  const f = useCurrentFrame();
  const o = vis(f, t, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: center && w ? x - w / 2 : x, top: y, width: w, textAlign: center ? 'center' : 'left', opacity: o, transform: `translateY(${(1 - o) * 12}px)`, whiteSpace: 'nowrap', fontWeight: 800, fontSize: size, color, lineHeight: 1.2, ...style }}>
      {children}
    </div>
  );
};

export const Rw: React.FC<{ x: number; y: number; tex: string; t: number; end?: number; size?: number; color?: string; box?: string }> = ({ x, y, tex, t, end, size = 60, color, box }) => (
  <Abs x={x} y={y} t={t} end={end} style={box ? { border: `6px solid ${box}`, borderRadius: 22, padding: '6px 24px', background: '#fff' } : undefined}>
    <Tex tex={tex} size={size} color={color} />
  </Abs>
);

/** Factor tile: solid colour square (never a choice pill). */
export const FT: React.FC<{ cx: number; cy: number; n: string; c: string; t: number; end?: number; s?: number; pulse?: number }> = ({ cx, cy, n, c, t, end, s = 130, pulse }) => {
  const f = useCurrentFrame();
  const o = vis(f, t, end);
  if (o <= 0) return null;
  const pl = pulse !== undefined && f >= pulse && f < pulse + 70 ? 1 + 0.14 * Math.abs(Math.sin((f - pulse) / 7)) : 1;
  return (
    <div style={{ position: 'absolute', left: cx - s / 2, top: cy - s / 2, width: s, height: s, borderRadius: 14, background: c, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: s * 0.6, fontWeight: 900, opacity: o, transform: `scale(${Math.min(1.1, pop(f, t)) * pl})`, boxShadow: '0 6px 16px rgba(30,40,80,0.18)' }}>
      {n}
    </div>
  );
};

export const Glyph: React.FC<{ x: number; y: number; ok: boolean; t: number; end?: number; s?: number }> = ({ x, y, ok, t, end, s = 60 }) => {
  const f = useCurrentFrame();
  const o = vis(f, t, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x - s / 2, top: y - s / 2, width: s, height: s, borderRadius: '50%', background: ok ? OK : RED, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: s * 0.7, fontWeight: 900, opacity: o, transform: `scale(${Math.min(1.15, pop(f, t))})` }}>
      {ok ? '✓' : '✕'}
    </div>
  );
};

// ------------------------------------------------------------ widget "neighbours"
export type Note = { text: string; color?: string; t: number; end?: number };
export type Br = { label: string; t: number; mark?: { ok: boolean; t: number } };
export const TX = [660, 960, 1260];

const Bracket: React.FC<{ x1: number; x2: number; up: boolean; br: Br }> = ({ x1, x2, up, br }) => {
  const f = useCurrentFrame();
  const o = vis(f, br.t);
  const col = br.mark && f >= br.mark.t ? (br.mark.ok ? OK : RED) : INK;
  const cx = (x1 + x2) / 2;
  const d = up ? `M${x1} 400 V382 H${x2} V400` : `M${x1} 540 V558 H${x2} V540`;
  const ty = up ? 302 : 566;
  return (
    <>
      <svg style={{ position: 'absolute', left: 0, top: 0, opacity: o }} width={1920} height={1080}>
        <path d={d} fill="none" stroke={col} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <Abs x={cx} y={ty} t={br.t} w={120} center size={68} color={col} style={{ fontWeight: 900 }}>{br.label}</Abs>
      {br.mark && <Glyph x={cx + 92} y={ty + 40} ok={br.mark.ok} t={br.mark.t} />}
    </>
  );
};

export const Neigh: React.FC<{ t0?: number; tiles: string[]; cols?: (string | undefined)[]; notes?: (Note | undefined)[]; b84?: Br; b45?: Br; hide0?: boolean }> = ({
  t0 = 0, tiles, cols = [], notes = [], b84, b45, hide0,
}) => {
  const f = useCurrentFrame();
  const o = vis(f, t0);
  return (
    <>
      {tiles.map((s, i) =>
        i === 0 && hide0 ? null : (
          <div key={i} style={{ position: 'absolute', left: TX[i] - 100, top: 405, width: 200, height: 130, boxSizing: 'border-box', borderRadius: 26, border: `6px solid ${cols[i] ?? INK}`, background: cols[i] ? `${cols[i]}22` : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 68, fontWeight: 900, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - o) * 14}px)`, boxShadow: '0 4px 14px rgba(30,40,80,0.09)' }}>
            {s}
          </div>
        ),
      )}
      {b84 && <Bracket x1={TX[0] - 100} x2={TX[1] + 100} up br={b84} />}
      {b45 && <Bracket x1={TX[1] - 100} x2={TX[2] + 100} up={false} br={b45} />}
      {notes.map((n, i) => n && <Abs key={i} x={TX[i]} y={668} t={n.t} end={n.end} w={300} center size={48} color={n.color ?? INK}>{n.text}</Abs>)}
    </>
  );
};

// ------------------------------------------------------------ widget "checklist"
export type CRow = { slot: number; n: string; c: string; txt: string; t: number };
export const Checklist: React.FC<{ rows: CRow[]; x?: number; head?: number }> = ({ rows, x = 1450, head = 0 }) => (
  <>
    <Abs x={x} y={170} t={head} size={44} color={C.muted}>options</Abs>
    {rows.map((r) => (
      <div key={r.n}>
        <FT cx={x + 45} cy={290 + r.slot * 120} n={r.n} c={r.c} t={r.t} s={90} />
        <Abs x={x + 115} y={290 + r.slot * 120 - 31} t={r.t} size={52}>{r.txt}</Abs>
      </div>
    ))}
  </>
);

// ------------------------------------------------------------ question card / choices
export const Hl: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 18);
  return <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 4px', fontWeight: 900 }}>{children}</span>;
};

export const Card: React.FC<{ x: number; y: number; w: number; size: number; children: React.ReactNode }> = ({ x, y, w, size, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 34px', fontSize: size, fontWeight: 700, lineHeight: 1.42, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>{children}</div>
);

export const CH = ['4', '8', '12', '16', '24'];
export const Pills: React.FC<{ x: number; y: number; start: (i: number) => number; w?: number; size?: number; pitch?: number; green?: number; greenT?: number }> = ({ x, y, start, w = 300, size = 54, pitch = 345, green, greenT = NEVER }) => {
  const f = useCurrentFrame();
  const g = ease(f, greenT, 10);
  return (
    <>
      {CH.map((c, i) => {
        const isG = green === i && g > 0;
        return (
          <div key={i} style={{ position: 'absolute', left: x + i * pitch, top: y, width: w, height: size * 1.8, boxSizing: 'border-box', display: 'flex', alignItems: 'center', gap: 18, padding: '0 26px', ...fadeUp(f, start(i), 10), background: isG ? OK : '#fff', color: isG ? '#fff' : INK, borderRadius: 999, fontWeight: 900, border: `4px solid ${isG ? OK : C.line}`, boxShadow: '0 4px 14px rgba(30,40,80,0.09)' }}>
            <span style={{ color: isG ? '#fff' : C.muted, fontSize: size * 0.8 }}>{'ABCDE'[i]}</span>
            <span style={{ fontSize: size }}>{c}</span>
          </div>
        );
      })}
    </>
  );
};

export const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ------------------------------------------------------------ split 84 -> 4|3|7 (also variant and recap)
export type Part = [string, string];
export const Split: React.FC<{ scene: Scene; lbig: string; rbig: string; lparts: Part[]; rparts: Part[]; lTex: string; rTex: string; lNeed: string; rNeed: string; tBig: number; tL: number; tR: number; tLink: number }> = ({
  scene, lbig, rbig, lparts, rparts, lTex, rTex, lNeed, rNeed, tBig, tL, tR, tLink,
}) => {
  const f = useCurrentFrame();
  void scene;
  const cy = 335, W = 150, P = 170;
  const xs = (cx: number, n: number, i: number) => cx - ((n - 1) * P) / 2 + i * P;
  const LX = 560, RX = 1340;
  const lp = lparts.findIndex((p) => p[1] === P3), rp = rparts.findIndex((p) => p[1] === P3);
  const lx = xs(LX, lparts.length, lp), rx = xs(RX, rparts.length, rp);
  const link = ease(f, tLink, 16);
  const big = (txt: string, cx: number, t: number, end: number) => (
    <Abs x={cx} y={cy - 85} t={t} end={end} w={320} center style={{ height: 170, borderRadius: 24, background: '#eef0f7', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 130, fontWeight: 900, boxSizing: 'border-box' }}>{txt}</Abs>
  );
  return (
    <>
      {big(lbig, LX, tBig, tL)}
      {big(rbig, RX, tBig, tR)}
      {lparts.map((p, i) => <FT key={`l${i}`} cx={xs(LX, lparts.length, i)} cy={cy} n={p[0]} c={p[1]} t={tL + i * 6} s={W} pulse={p[1] === P3 ? tLink : undefined} />)}
      {rparts.map((p, i) => <FT key={`r${i}`} cx={xs(RX, rparts.length, i)} cy={cy} n={p[0]} c={p[1]} t={tR + i * 6} s={W} pulse={p[1] === P3 ? tLink : undefined} />)}
      <Rw x={LX - 120} y={470} tex={lTex} t={tL + 8} size={64} />
      <Abs x={LX} y={560} t={tL + 14} w={500} center size={46} color={C.muted}>{lNeed}</Abs>
      <Rw x={RX - 120} y={470} tex={rTex} t={tR + 8} size={64} />
      <Abs x={RX} y={560} t={tR + 14} w={500} center size={46} color={C.muted}>{rNeed}</Abs>
      {link > 0 && (
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          <path d={`M${lx} 255 Q${(lx + rx) / 2} 150 ${rx} 255`} fill="none" stroke={P3} strokeWidth={8} strokeDasharray="18 12" strokeLinecap="round" opacity={link} />
        </svg>
      )}
      <Abs x={(lx + rx) / 2} y={96} t={tLink + 10} w={700} center size={52} color={P3}>threes in both rules</Abs>
    </>
  );
};
