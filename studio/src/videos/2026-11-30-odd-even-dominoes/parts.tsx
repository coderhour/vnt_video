import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, range } from '../../lib/anim';
import { type Scene, at } from '../../lib/Explainer';
import { C } from '../../lib/theme';

export const SLUG = '2026-11-30-odd-even-dominoes';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`);
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

export const OD = '#7b61ff';
export const EV = '#f5a524';
export const EVT = '#c47d00';
export const RD = '#ef4343';
export const GN = '#21c45d';
export const GREY = '#b4bccb';

/** Window opacity: fades in at a (a < 0 = already there), fades out at b. */
export const win = (f: number, a: number, b?: number) => (a < 0 ? 1 : ease(f, a, 10)) * (b === undefined ? 1 : 1 - ease(f, b, 10));

/** Frame where `phrase` starts (w = 0) or ends (w = 1) in line i, from its share of the line's characters. */
export const wt = (s: Scene, i: number, phrase: string, w = 0) => {
  const t = s.lines[i].text.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ');
  const k = t.indexOf(phrase);
  if (k < 0) throw new Error(`wt: "${phrase}" not in line ${i} of ${s.id}`);
  return at(s, i, Math.min(0.97, ((k + w * phrase.length) / t.length) * 0.94 + 0.02));
};
export const endOf = (s: Scene, i: number, before = 14) => s.lines[i].from + s.lines[i].frames - before;

export const Chime: React.FC<{ at: number; volume?: number }> = ({ at: a, volume = 0.3 }) => (
  <Sequence from={a} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={volume} />
  </Sequence>
);

/** Centre-anchored (or left-anchored) fading box. */
export const Pos: React.FC<{ x: number; y: number; a: number; b?: number; anchor?: 'c' | 'l'; sc?: number; style?: React.CSSProperties; children?: React.ReactNode }> = ({ x, y, a, b, anchor = 'c', sc = 1, style, children }) => {
  const f = useCurrentFrame();
  const o = win(f, a, b);
  if (o < 0.01) return null;
  const rise = a < 0 ? 0 : (1 - ease(f, a, 12)) * 14;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(${anchor === 'c' ? '-50%' : '0'}, calc(-50% + ${rise}px)) scale(${sc})`, opacity: o, whiteSpace: 'nowrap', ...style }}>
      {children}
    </div>
  );
};

export const Tx: React.FC<{ x: number; y: number; a: number; b?: number; size?: number; color?: string; weight?: number; anchor?: 'c' | 'l'; children: React.ReactNode }> = ({ x, y, a, b, size = 56, color = C.ink, weight = 800, anchor = 'c', children }) => (
  <Pos x={x} y={y} a={a} b={b} anchor={anchor} style={{ fontSize: size, fontWeight: weight, color, lineHeight: 1.2 }}>{children}</Pos>
);

export const Cd: React.FC<{ x: number; y: number; a: number; b?: number; w?: number; color?: string; bg?: string; sc?: number; style?: React.CSSProperties; children?: React.ReactNode }> = ({ x, y, a, b, w, color, bg = C.card, sc = 1, style, children }) => (
  <Pos x={x} y={y} a={a} b={b} sc={sc} style={{ width: w, boxSizing: 'border-box', background: bg, borderRadius: 28, padding: '16px 30px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', border: color ? `6px solid ${color}` : undefined, textAlign: 'center', ...style }}>
    {children}
  </Pos>
);

export const O: React.FC = () => <span style={{ color: OD }}>O</span>;
export const E: React.FC = () => <span style={{ color: EVT }}>E</span>;

// ---------- tiles ----------
export type TS = 'plain' | 'odd' | 'even' | 'oddF' | 'evenF' | 'green' | 'red';
const TSTYLE: Record<TS, { bg: string; bd: string; fg: string }> = {
  plain: { bg: '#fff', bd: '#c4cad6', fg: C.ink },
  odd: { bg: 'rgba(123,97,255,0.15)', bd: OD, fg: C.ink },
  even: { bg: 'rgba(245,165,36,0.2)', bd: EV, fg: C.ink },
  oddF: { bg: OD, bd: OD, fg: '#fff' },
  evenF: { bg: EV, bd: EV, fg: '#fff' },
  green: { bg: GN, bd: GN, fg: '#fff' },
  red: { bg: RD, bd: RD, fg: '#fff' },
};
export const Tl: React.FC<{ n: number | string; x: number; y: number; size?: number; st?: TS; o?: number; ring?: string | null }> = ({ n, x, y, size = 110, st = 'plain', o = 1, ring }) => {
  if (o < 0.01) return null;
  const s = TSTYLE[st];
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, boxSizing: 'border-box', borderRadius: size * 0.2, background: s.bg, border: `${Math.max(3, size * 0.04)}px solid ${s.bd}`, color: s.fg, fontSize: size * 0.5, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: o, boxShadow: ring ? `0 0 0 7px ${ring}` : '0 3px 10px rgba(30,40,80,0.06)' }}>
      {n}
    </div>
  );
};

/** Mark card O / E / blank ('_'). */
export const Mk: React.FC<{ ch: string; x: number; y: number; size?: number; o?: number; sc?: number; ring?: string | null }> = ({ ch, x, y, size = 84, o = 1, sc = 1, ring }) => {
  if (o < 0.01) return null;
  const blank = ch === '_';
  const bg = ch === 'O' ? OD : ch === 'E' ? EV : 'transparent';
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, boxSizing: 'border-box', borderRadius: size * 0.2, background: bg, border: blank ? `4px dashed ${GREY}` : 'none', color: '#fff', fontSize: size * 0.67, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: o, transform: `scale(${sc})`, boxShadow: ring ? `0 0 0 6px ${ring}` : undefined }}>
      {blank ? '' : ch}
    </div>
  );
};

// ---------- figure A (number tiles) ----------
export const ax = (n: number) => 180 + 141 * (n - 1);

// ---------- figure B (dominoes) ----------
export const domX = (i: number, x0 = 260) => x0 + 280 * (i - 1);
export const tilePos = (n: number, x0: number, y: number) => ({ x: domX(Math.ceil(n / 2), x0) + (n % 2 ? -55 : 55), y });
export const Doms: React.FC<{ n?: number; x0?: number; y?: number; o?: number; st?: (n: number) => TS; ring?: (n: number) => string | null; frame?: (i: number) => number; frameRing?: (i: number) => string | null }> = ({ n = 6, x0 = 260, y = 300, o = 1, st, ring, frame, frameRing }) => (
  <>
    {range(n).map((k) => {
      const i = k + 1;
      const fo = (frame ? frame(i) : 1) * o;
      const fr = frameRing ? frameRing(i) : null;
      return (
        <div key={i}>
          {fo > 0.01 && <div style={{ position: 'absolute', left: domX(i, x0) - 110, top: y - 58, width: 220, height: 116, boxSizing: 'border-box', borderRadius: 28, background: '#fff', border: `4px solid ${fr ?? '#c4cad6'}`, opacity: fo, boxShadow: fr ? `0 0 0 6px ${fr}55` : '0 4px 14px rgba(30,40,80,0.07)' }} />}
          {[2 * i - 1, 2 * i].map((t) => {
            const p = tilePos(t, x0, y);
            return <Tl key={t} n={t} x={p.x} y={p.y} size={100} st={st ? st(t) : t % 2 ? 'odd' : 'even'} o={o} ring={ring ? ring(t) : null} />;
          })}
        </div>
      );
    })}
  </>
);

/** Row of mark cards under the dominoes. `mk(i)` gives the letter, or null for nothing. */
export const Marks: React.FC<{ n?: number; x0?: number; y: number; mk: (i: number) => string | null; sc?: (i: number) => number; ring?: (i: number) => string | null; o?: (i: number) => number }> = ({ n = 6, x0 = 260, y, mk, sc, ring, o }) => (
  <>
    {range(n).map((k) => {
      const i = k + 1;
      const ch = mk(i);
      return ch ? <Mk key={i} ch={ch} x={domX(i, x0)} y={y} sc={sc ? sc(i) : 1} ring={ring ? ring(i) : null} o={o ? o(i) : 1} /> : null;
    })}
  </>
);

// ---------- figure C (letter strings with gap slots) ----------
export type Bl = { gap: number; p: number };
export type Ct = { gap: number; color?: string; o?: number };
export const Str: React.FC<{ letters: string; x: number; y: number; pitch?: number; size?: number; blanks?: Bl[]; carets?: Ct[]; o?: number; frame?: string | null; slots?: boolean; ring?: (j: number) => string | null }> = ({ letters, x, y, pitch = 95, size = 76, blanks = [], carets = [], o = 1, frame, slots, ring }) => {
  if (o < 0.01) return null;
  const bw = size + 10;
  const bs = [...blanks].sort((a, b) => a.gap - b.gap);
  const lx = (j: number) => x + j * pitch + bw * bs.filter((b) => b.gap <= j).reduce((s, b) => s + b.p, 0);
  const slotC = (k: number) => x + (k - 0.5) * pitch + (bw * bs.filter((b) => b.gap < k).reduce((s, b) => s + b.p, 0) + bw * bs.filter((b) => b.gap <= k).reduce((s, b) => s + b.p, 0)) / 2;
  const first = lx(0) - size / 2 - 14;
  const last = lx(letters.length - 1) + size / 2 + 14;
  return (
    <div style={{ opacity: o }}>
      {frame && <div style={{ position: 'absolute', left: first - (slots ? 70 : 0), top: y - size / 2 - 22, width: last - first + (slots ? 140 : 0), height: size + 44, boxSizing: 'border-box', border: `7px solid ${frame}`, borderRadius: 26 }} />}
      {slots && range(letters.length + 1).map((k) => <div key={k} style={{ position: 'absolute', left: slotC(k) - 22, top: y - 36, width: 44, height: 72, boxSizing: 'border-box', borderRadius: 14, border: `4px dashed ${GREY}`, background: 'rgba(180,188,203,0.12)' }} />)}
      {letters.split('').map((ch, j) => <Mk key={j} ch={ch} x={lx(j)} y={y} size={size} ring={ring ? ring(j) : null} />)}
      {bs.map((b, n) => {
        const pos = x + (b.gap - 0.5) * pitch + bw * bs.slice(0, n).reduce((s, q) => s + q.p, 0) + (bw * b.p) / 2;
        return b.p > 0.01 ? <Mk key={`b${n}`} ch="_" x={pos} y={y - (1 - b.p) * 46} size={size - 6} o={Math.min(1, b.p * 1.5)} /> : null;
      })}
      {carets.map((c, n) => {
        const k = c.gap;
        const cx = slotC(k);
        return (c.o ?? 1) > 0.01 ? (
          <svg key={n} width={44} height={40} viewBox="0 0 44 40" style={{ position: 'absolute', left: cx - 22, top: y - size / 2 - 52, opacity: c.o ?? 1 }}>
            <polygon points="2,4 42,4 22,36" fill={c.color ?? RD} />
          </svg>
        ) : null;
      })}
    </div>
  );
};

// ---------- little icons ----------
export const Ck: React.FC<{ x: number; y: number; a: number; b?: number; size?: number }> = ({ x, y, a, b, size = 60 }) => (
  <Pos x={x} y={y} a={a} b={b}>
    <svg width={size} height={size} viewBox="0 0 54 54">
      <circle cx={27} cy={27} r={27} fill={GN} />
      <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  </Pos>
);
export const Xx: React.FC<{ x: number; y: number; a: number; b?: number; size?: number }> = ({ x, y, a, b, size = 60 }) => (
  <Pos x={x} y={y} a={a} b={b}>
    <svg width={size} height={size} viewBox="0 0 54 54">
      <circle cx={27} cy={27} r={27} fill={RD} />
      <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />
    </svg>
  </Pos>
);

/** Legend (odd / even) at the top right whenever marks are on screen. */
const Sw: React.FC<{ c: string; ch: string }> = ({ c, ch }) => (
  <span style={{ display: 'inline-flex', width: 46, height: 46, borderRadius: 10, background: c, color: '#fff', fontSize: 32, fontWeight: 900, alignItems: 'center', justifyContent: 'center' }}>{ch}</span>
);
export const Legend: React.FC<{ a: number; b?: number }> = ({ a, b }) => (
  <Pos x={1560} y={132} a={a} b={b} anchor="l" style={{ display: 'flex', gap: 26, fontSize: 36, fontWeight: 800, alignItems: 'center' }}>
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}><Sw c={OD} ch="O" />odd</span>
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}><Sw c={EV} ch="E" />even</span>
  </Pos>
);
