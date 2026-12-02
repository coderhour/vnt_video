import { Audio, Sequence, useCurrentFrame } from 'remotion';
import { staticFile } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-01-reseat-no-neighbors';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const GOLD = '#f5b301';

// ---------- word timing ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] => {
  const raw = (WORDS as unknown as Words)[`${s.id}:${i}`];
  const out: [string, number][] = [];
  for (const [t, fr] of raw) for (const p of t.split('-')) out.push([p, fr]);
  return out;
};
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
/** Scene-relative frame of a spoken phrase in line i. */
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
/** Frames of a run of spoken words in order (others skipped); `after` = a phrase to start behind. */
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
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;

// ---------- friends ----------
const FR = [
  { n: 'Amir', c: '#0cc281' },
  { n: 'Bella', c: '#7b61ff' },
  { n: 'Cleo', c: '#f5a524' },
  { n: 'Dina', c: '#e8508c' },
  { n: 'Ezra', c: '#3b82f6' },
  { n: 'Faye', c: '#64748b' },
];

const Face: React.FC<{ id: number; r: number; sad?: boolean }> = ({ id, r, sad }) => (
  <svg width={2 * r} height={2 * r} viewBox="-50 -50 100 100" style={{ display: 'block', overflow: 'visible', filter: 'drop-shadow(0 4px 6px rgba(30,40,80,0.22))' }}>
    <circle r={46} fill={FR[id].c} stroke="#fff" strokeWidth={5} />
    <circle cx={-16} cy={-10} r={6.5} fill="#fff" />
    <circle cx={16} cy={-10} r={6.5} fill="#fff" />
    {sad ? (
      <path d="M-17 26 Q0 10 17 26" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />
    ) : (
      <path d="M-18 13 Q0 33 18 13" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />
    )}
    {id === 5 && <polygon points="40,-62 46,-46 63,-46 49,-36 54,-20 40,-30 26,-20 31,-36 17,-46 34,-46" fill={GOLD} stroke="#fff" strokeWidth={3} />}
  </svg>
);

// ---------- generic building blocks ----------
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
  x, y, start, end = INF, color, size = 52, center = false, soft = false, children,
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
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = true, w, children,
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

const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- the chair row ----------
type KF = [number, number, number?]; // [frame, slot, dy]: from this frame the token eases to (slot, dy)
type TokSpec = { id: number; path: KF[]; end?: number; ident?: [number, number][]; q?: boolean; nm?: number; sad?: boolean };
type LinkSpec = { a: number; b: number; start: number; end?: number; tag?: 'x' | 'together'; lvl?: number; pulse?: boolean };

const geo = (cx: number, Y: number, n = 5, sp = 210, k = 1) => ({ cx, Y, n, sp: sp * k, k, r: 55 * k, x: (s: number) => cx + (s - (n - 1) / 2) * sp * k });
type Geo = ReturnType<typeof geo>;

const posAt = (path: KF[], f: number): [number, number] => {
  let i = 0;
  while (i + 1 < path.length && path[i + 1][0] <= f) i++;
  const cur = path[i];
  const prev = path[i - 1] ?? cur;
  const p = i === 0 ? 1 : ease(f, cur[0], 16);
  return [prev[1] + (cur[1] - prev[1]) * p, (prev[2] ?? 0) + ((cur[2] ?? 0) - (prev[2] ?? 0)) * p];
};

const Chairs: React.FC<{ g: Geo; start: number; gold?: number }> = ({ g, start, gold }) => {
  const f = useCurrentFrame();
  const mid = (g.n - 1) / 2;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, start, 10) }}>
      {Array.from({ length: g.n }, (_, i) => (
        <div key={i}>
          <div style={{ position: 'absolute', left: g.x(i) - 70 * g.k, top: g.Y + 62 * g.k, width: 140 * g.k, height: 22 * g.k, borderRadius: 10 * g.k, background: '#cbd2e2' }} />
          <div style={{ position: 'absolute', left: g.x(i) - 56 * g.k, top: g.Y + 80 * g.k, width: 12 * g.k, height: 24 * g.k, background: '#b3bbcf' }} />
          <div style={{ position: 'absolute', left: g.x(i) + 44 * g.k, top: g.Y + 80 * g.k, width: 12 * g.k, height: 24 * g.k, background: '#b3bbcf' }} />
        </div>
      ))}
      {gold !== undefined && Number.isInteger(mid) && (
        <div style={{ position: 'absolute', left: g.x(mid) - 100 * g.k, top: g.Y - 76 * g.k, width: 200 * g.k, height: 190 * g.k, boxSizing: 'border-box', border: `6px solid ${GOLD}`, borderRadius: 28, background: 'rgba(245,179,1,0.10)', opacity: ease(f, gold, 12) }} />
      )}
    </div>
  );
};

const NameTxt: React.FC<{ id: number; o: number; size?: number }> = ({ id, o, size = 48 }) => (
  <div style={{ position: 'absolute', left: 0, right: 0, textAlign: 'center', fontSize: size, fontWeight: 800, color: FR[id].c === '#f5a524' ? '#c9831a' : FR[id].c, opacity: o, whiteSpace: 'nowrap' }}>{FR[id].n}</div>
);

const Row: React.FC<{ g: Geo; toks: TokSpec[]; links?: LinkSpec[]; names?: boolean; chairs?: boolean; chairsStart?: number; gold?: number; children?: React.ReactNode }> = ({
  g, toks: tl, links = [], names = true, chairs = true, chairsStart = 0, gold, children,
}) => {
  const f = useCurrentFrame();
  const r = g.r;
  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      {chairs && <Chairs g={g} start={chairsStart} gold={gold} />}
      {links.map((l, i) => {
        const end = l.end ?? INF;
        if (f < l.start || f >= end) return null;
        const x1 = g.x(l.a) + r + 6, x2 = g.x(l.b) - r - 6;
        const p = ease(f, l.start, 10);
        const pulse = l.pulse ? 0.65 + 0.35 * Math.sin((f - l.start) / 5) : 1;
        const mx = (x1 + x2) / 2;
        const tagY = g.Y - 130 - (l.lvl ?? 0) * 70;
        return (
          <div key={i} style={{ position: 'absolute', inset: 0, opacity: p * pulse * (1 - ease(f, end - 7, 7)) }}>
            <div style={{ position: 'absolute', left: x1, top: g.Y - 4, width: (x2 - x1) * p, height: 0, borderTop: `9px dashed ${RED}` }} />
            {l.tag === 'x' && <div style={{ position: 'absolute', left: mx - 40, top: g.Y - 100, width: 80, textAlign: 'center', fontSize: 60, fontWeight: 900, color: RED, transform: `scale(${pop(f, l.start)})` }}>✗</div>}
            {l.tag === 'together' && <div style={{ position: 'absolute', left: mx - 150, top: tagY, width: 300, textAlign: 'center', fontSize: 50, fontWeight: 900, color: RED, whiteSpace: 'nowrap', transform: `scale(${pop(f, l.start)})` }}>✗ together</div>}
          </div>
        );
      })}
      {tl.map((t, i) => {
        const first = t.path[0][0];
        const end = t.end ?? INF;
        if (f < first || f >= end) return null;
        const [slot, dy] = posAt(t.path, f);
        const x = g.x(slot);
        const y = g.Y + dy * g.k;
        const sc = Math.min(1.08, pop(f, first));
        const o = ease(f, first, 5) * (1 - ease(f, end - 8, 8));
        let cur = t.id, prev = t.id, pr = 1;
        for (const [fr, nid] of t.ident ?? []) if (f >= fr) { prev = cur; cur = nid; pr = ease(f, fr, 10); }
        const nm = t.nm ?? (names ? first : INF);
        const nameO = f >= nm ? ease(f, nm, 8) : 0;
        const lift = Math.min(1, Math.max(0, -dy / 40));
        const nameTop = y + 106 * g.k - 48 * g.k * lift;
        if (t.q) {
          return (
            <div key={i} style={{ position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: '50%', boxSizing: 'border-box', border: `7px dashed ${VIO}`, color: VIO, fontSize: 80 * g.k, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: o, transform: `scale(${sc})` }}>?</div>
          );
        }
        return (
          <div key={i}>
            <div style={{ position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, opacity: o, transform: `scale(${sc})` }}>
              <div style={{ position: 'absolute', inset: 0, opacity: cur === prev ? 1 : 1 - pr }}><Face id={prev} r={r} sad={t.sad} /></div>
              {cur !== prev && <div style={{ position: 'absolute', inset: 0, opacity: pr }}><Face id={cur} r={r} sad={t.sad} /></div>}
            </div>
            {names && (
              <div style={{ position: 'absolute', left: x - 130, top: nameTop, width: 260, opacity: o * nameO }}>
                <div style={{ position: 'relative', height: 60 }}>
                  <NameTxt id={prev} o={cur === prev ? 1 : 1 - pr} />
                  {cur !== prev && <NameTxt id={cur} o={pr} />}
                </div>
              </div>
            )}
          </div>
        );
      })}
      {children}
    </div>
  );
};

/** Curved double arrow above the row between two slots (a swap). */
const Arc: React.FC<{ g: Geo; a: number; b: number; start: number; end?: number; lift?: number; color?: string }> = ({ g, a, b, start, end = INF, lift = 60, color = AMB }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const x1 = g.x(a), x2 = g.x(b);
  const y = g.Y - g.r - 10;
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: 1 - ease(f, end - 7, 7) }}>
      <path d={`M${x1} ${y} Q${(x1 + x2) / 2} ${y - 2 * lift} ${x2} ${y}`} fill="none" stroke={color} strokeWidth={9} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ease(f, start, 18)} />
      <g opacity={ease(f, start + 12, 6)} fill={color}>
        <polygon points={`${x1 - 16},${y - 22} ${x1 + 16},${y - 22} ${x1},${y + 6}`} />
        <polygon points={`${x2 - 16},${y - 22} ${x2 + 16},${y - 22} ${x2},${y + 6}`} />
      </g>
    </svg>
  );
};

const Bracket: React.FC<{ g: Geo; a: number; b: number; start: number; end?: number; color?: string; solid?: boolean }> = ({ g, a, b, start, end = INF, color = VIO, solid = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const x1 = g.x(a) - g.r - 16, x2 = g.x(b) + g.r + 16;
  return (
    <div style={{ position: 'absolute', left: x1, top: g.Y - g.r - 16, width: x2 - x1, height: 2 * g.r + 32, boxSizing: 'border-box', border: `6px ${solid ? 'solid' : 'dashed'} ${color}`, borderRadius: 36, background: solid ? 'rgba(123,97,255,0.10)' : 'none', opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }} />
  );
};

// ---------- row cards ----------
const RowCard: React.FC<{
  x: number; y: number; ids: number[]; start: number; k?: number; tick?: number; ts?: number[];
  morph?: { to: number[]; at: number }; block?: [number, number]; bad?: [number, number, number]; hi?: [number, number]; end?: number;
}> = ({ x, y, ids, start, k = 1, tick, ts, morph, block, bad, hi, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const sp = 76 * k, r = 32 * k, W = 5 * sp + 24 * k, H = 92 * k;
  const sx = (s: number) => 12 * k + sp * (s + 0.5);
  const mp = morph ? ease(f, morph.at, 22) : 0;
  const px = (i: number) => {
    if (!morph) return sx(i);
    const j = morph.to.indexOf(ids[i]);
    return sx(i) + (sx(j) - sx(i)) * mp;
  };
  const py = (i: number) => (morph ? -Math.sin(Math.PI * mp) * 26 * k * (i % 2 ? 1 : -1) : 0);
  const isBad = bad && f >= bad[2];
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: W, height: H, boxSizing: 'border-box', background: '#fff', border: `4px solid ${isBad ? RED : C.line}`, borderRadius: 22 * k, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', ...fadeUp(f, start, 10), opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      {block && (() => {
        const xa = px(block[0]), xb = px(block[1]);
        const l = Math.min(xa, xb) - r - 7 * k;
        return <div style={{ position: 'absolute', left: l - 4, top: H / 2 - r - 7 * k - 4, width: Math.abs(xa - xb) + 2 * r + 14 * k, height: 2 * r + 14 * k, boxSizing: 'border-box', border: `5px solid ${VIO}`, borderRadius: 22 * k, background: 'rgba(123,97,255,0.12)' }} />;
      })()}
      {hi && f >= hi[1] && <div style={{ position: 'absolute', left: px(hi[0]) - r - 8 * k - 4, top: H / 2 - r - 8 * k - 4, width: 2 * r + 16 * k, height: 2 * r + 16 * k, boxSizing: 'border-box', border: `6px solid ${GOLD}`, borderRadius: '50%' }} />}
      {bad && f >= bad[2] && (
        <>
          <div style={{ position: 'absolute', left: sx(bad[0]) + r, top: H / 2 - 4 - 4, width: sx(bad[1]) - sx(bad[0]) - 2 * r, height: 0, borderTop: `8px solid ${RED}` }} />
        </>
      )}
      {ids.map((id, i) => {
        if (ts && f < ts[i]) return null;
        return (
          <div key={i} style={{ position: 'absolute', left: px(i) - r - 4, top: H / 2 - r + py(i) - 4, transform: `scale(${ts ? Math.min(1, pop(f, ts[i])) : 1})` }}>
            <Face id={id} r={r} />
          </div>
        );
      })}
      {bad && f >= bad[2] && <div style={{ position: 'absolute', left: (sx(bad[0]) + sx(bad[1])) / 2 - 30 - 4, top: -50, width: 60, textAlign: 'center', fontSize: 56, fontWeight: 900, color: RED, transform: `scale(${pop(f, bad[2])})` }}>✗</div>}
      {tick !== undefined && f >= tick && (
        <div style={{ position: 'absolute', right: -16, top: -18, width: 46, height: 46, transform: `scale(${pop(f, tick)})` }}>
          <svg width={46} height={46} viewBox="0 0 54 54"><circle cx={27} cy={27} r={27} fill={OK} /><path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </div>
      )}
    </div>
  );
};

const flip = (a: number[]) => [...a].reverse();
const mir = (a: number[]) => a.map((v) => 4 - v);

// ---------- legend, tally, question card, choices ----------
const Legend: React.FC<{ start?: number; faye?: boolean; end?: number }> = ({ start = 0, faye = false, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const ids = faye ? [0, 1, 2, 3, 5] : [0, 1, 2, 3, 4];
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, top: 112, display: 'flex', justifyContent: 'center', gap: 34, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      {ids.map((id) => (
        <div key={id} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <Face id={id} r={26} />
          <span style={{ fontSize: 48, fontWeight: 800, color: FR[id].c === '#f5a524' ? '#c9831a' : FR[id].c }}>{FR[id].n}</span>
        </div>
      ))}
    </div>
  );
};

const Tally: React.FC<{ x: number; y: number; n: number; rows: [number, number, number][]; end?: number }> = ({ x, y, n, rows, end = INF }) => {
  const f = useCurrentFrame();
  const first = Math.min(...rows.map((r) => (r[2] < 0 ? 0 : r[2])));
  if (f < first || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 470, height: 28 + Math.max(2, rows.filter((r) => r[2] < 0 || f >= r[2]).length) * 76, boxSizing: 'border-box', background: '#fff', border: `4px solid ${C.line}`, borderRadius: 28, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, first, 8) * (1 - ease(f, end - 7, 7)) }}>
      {rows.map(([id, cnt, st], i) => {
        if (st >= 0 && f < st) return null;
        const p = st < 0 ? 1 : pop(f, st);
        return (
          <div key={i} style={{ position: 'absolute', left: 28, top: 14 + i * 76, display: 'flex', alignItems: 'center', gap: 16, transform: `scale(${Math.min(1.06, p)})`, transformOrigin: '0 50%', opacity: st < 0 ? 1 : ease(f, st, 6) }}>
            <Face id={id} r={28} />
            <span style={{ fontSize: 56, fontWeight: 900, whiteSpace: 'nowrap' }}>{FR[id].n}: {cnt}</span>
          </div>
        );
      })}
    </div>
  );
};

const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number; m4?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF, m4 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      Five friends sit in {mk(m1, 'a row of 5 chairs')}. They {mk(m2, 'stand up and sit down again')} in the same row. In how many new seatings are {mk(m3, 'no two friends who sat side by side before')} {mk(m4, 'now sitting side by side')}?
    </div>
  );
};

const CHOICES = ['2', '10', '14', '16', '44'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 14, background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : C.muted, fontWeight: 800 }}>{'ABCDE'[i]}</span>
            <span>{c}{green ? ' ✓' : ''}</span>
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const OLD_LINKS = (start: number, step: number, extra: Partial<LinkSpec> = {}): LinkSpec[] => [0, 1, 2, 3].map((i) => ({ a: i, b: i + 1, start: start + i * step, ...extra }));
const stat = (ids: number[], at0 = 0, step = 4): TokSpec[] => ids.map((id, i) => ({ id, path: [[at0 + i * step, i] as KF] }));

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = geo(960, 520, 5, 250);
  const chat = wf(scene, 0, 'chatty');
  return (
    <>
      <Row g={g} toks={stat([0, 1, 2, 3, 4])} names={false} links={OLD_LINKS(wf(scene, 0, 'old neighbors'), 5, { pulse: true })} />
      {[0, 2, 4].map((s, i) => {
        const st = chat + i * 6;
        return f >= st ? (
          <div key={s} style={{ position: 'absolute', left: g.x(s) - 90, top: g.Y - 215, width: 180, textAlign: 'center', boxSizing: 'border-box', background: '#fff', border: `4px solid ${C.line}`, borderRadius: 30, padding: '4px 0', fontSize: 50, fontWeight: 800, color: C.muted, transform: `scale(${pop(f, st)})`, opacity: ease(f, st, 6) }}>chat!</div>
        ) : null;
      })}
      <Chip x={960} y={185} center start={wf(scene, 0, 'mr')} color={VIO} soft size={52}>Mr. Reyes</Chip>
      <Chip x={960} y={680} center start={wf(scene, 0, 'five')} color={GRN} size={60}>5 friends</Chip>
      <div style={{ position: 'absolute', left: 1700 - 70, top: 330 - 70, width: 140, height: 140, borderRadius: '50%', background: VIO, color: '#fff', fontSize: 100, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${f >= wf(scene, 0, 'how many') ? pop(f, wf(scene, 0, 'how many')) : 0})` }}>?</div>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const g = geo(960, 175, 5, 210, 0.5);
  const pulses = ['two', 'ten', 'fourteen', 'sixteen', 'forty'].map((p) => wf(scene, 3, p));
  return (
    <>
      <Row g={g} toks={stat([0, 1, 2, 3, 4], 0, 0)} names={false} links={OLD_LINKS(0, 0)} />
      <QCard y={250} w={1800} sz={52} m1={wf(scene, 1, 'row of five chairs')} m2={wf(scene, 1, 'sit down again')} m3={wf(scene, 2, 'no two friends')} m4={wf(scene, 3, 'now sitting')} />
      <ChoiceRow x={120} y={570} size={58} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const g = geo(960, 430, 5, 250);
  const nm = ['amir', 'bella', 'cleo', 'dina', 'ezra'].map((n) => wf(scene, 0, n));
  const t: TokSpec[] = [0, 1, 2, 3, 4].map((id) => ({ id, path: [[0, id] as KF], nm: nm[id] }));
  const lk: LinkSpec[] = [
    { a: 0, b: 1, start: wf(scene, 1, 'amir and bella', 2), tag: 'together', lvl: 0 },
    { a: 1, b: 2, start: wf(scene, 1, 'bella and cleo', 2), tag: 'together', lvl: 1 },
    { a: 2, b: 3, start: wf(scene, 1, 'cleo and dina', 2), tag: 'together', lvl: 0 },
    { a: 3, b: 4, start: wf(scene, 1, 'dina and ezra', 2), tag: 'together', lvl: 1 },
  ];
  return (
    <>
      <Row g={g} toks={t} links={lk} />
      <Chip x={960} y={700} center start={wf(scene, 1, 'same')} color={RED} soft size={56}>Rule: no red pair side by side</Chip>
    </>
  );
};

// ---------- pause cards ----------
const Pause: SceneComponent = ({ scene }) => {
  const g = geo(640, 725, 5, 210, 0.7);
  const t: TokSpec[] = [0, 1, 2, 3, 4].map((id) => ({ id, path: [[0, id] as KF], nm: 0 }));
  return (
    <>
      <QCard w={1260} sz={48} y={150} />
      <ChoiceRow x={60} y={545} size={48} />
      <Row g={g} toks={t} links={OLD_LINKS(0, 0)} />
      <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
    </>
  );
};

// ---------- solution 1: who takes the middle chair ----------
const g1 = geo(620, 340, 5, 210);

const SolAmir: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const mid = w(0, 'middle');
  const amirF = w(1, 'amir'), bellaF = w(1, 'bella'), cantF = w(1, "can't"), takesF = w(1, 'takes'), leftF = w(1, 'left');
  const dinaH = w(2, 'dina'), ezraH = w(2, 'ezra'), withE = w(2, 'with ezra', 1), cleoF = w(2, 'cleo'), dinaDrop = w(2, 'dina', 0, 0, 1), sbs = w(2, 'side by side');
  const endTry = at(scene, 2) + 232;
  const d3 = w(3, 'dina'), c3 = w(3, 'cleo'), e3 = w(3, 'ezra'), eith = w(3, 'either');
  const mirror = w(4, 'swap');
  const t: TokSpec[] = [
    { id: 0, q: true, path: [[mid, 2]], end: amirF + 2 },
    { id: 0, path: [[amirF, 2]], ident: [[w(4, 'ezra', 0, 0, 1), 4]] },
    { id: 1, nm: leftF + 10, path: [[bellaF, 1], [takesF, 1, -112], [leftF, 0, 0]], ident: [[w(4, 'dina'), 3]], sad: false },
    { id: 3, nm: dinaDrop + 8, path: [[dinaH, 0.55, -112], [dinaDrop, 4, 0]], end: endTry },
    { id: 4, nm: withE + 8, path: [[ezraH, 1.45, -112], [withE, 1, 0]], end: endTry },
    { id: 2, path: [[cleoF, 3]], end: endTry },
    { id: 3, path: [[d3, 1]], ident: [[w(4, 'dina'), 1]] },
    { id: 2, path: [[c3, 3], [eith + 6, 3.5, -80], [eith + 22, 4, 0]] },
    { id: 4, path: [[e3, 4], [eith + 6, 3.5, 78], [eith + 22, 3, 0]] },
  ];
  // identity swaps in L4: Amir<->Ezra, Bella<->Dina (Cleo stays)
  t[1].ident = [[w(4, 'ezra', 0, 0, 1) - 4, 4]];
  t[2].ident = [[w(4, 'dina', 0, 0, 0) + 4, 3]];
  t[6].ident = [[w(4, 'dina', 0, 0, 0) + 4, 1]];
  t[8].ident = [[w(4, 'ezra', 0, 0, 1) - 4, 0]];
  const lk: LinkSpec[] = [
    { a: 1, b: 2, start: cantF, end: takesF + 6, tag: 'x' },
    { a: 3, b: 4, start: sbs, end: endTry, tag: 'x' },
  ];
  const c1 = [1, 3, 0, 2, 4], c2 = [1, 3, 0, 4, 2];
  const two = w(3, 'two'), rows = w(3, 'rows'), flp = w(3, 'flip'), four = w(3, 'four');
  const gx = [60, 480];
  const cy = [572, 676];
  const m4 = w(4, 'four');
  return (
    <>
      <Legend />
      <Row g={g1} toks={t} links={lk} gold={mid}>
        <Arc g={g1} a={2} b={3} start={w(4, 'amir')} lift={45} />
        <Arc g={g1} a={0} b={1} start={w(4, 'bella')} lift={45} />
      </Row>
      <Label x={gx[0]} y={502} center={false} size={50} color={GRN} start={two - 4}>Amir in the middle</Label>
      <RowCard x={gx[0]} y={cy[0]} ids={c1} start={two} tick={two + 10} hi={[2, two]} />
      <RowCard x={gx[0]} y={cy[1]} ids={c2} start={rows + 4} tick={rows + 14} hi={[2, rows + 4]} />
      <RowCard x={gx[1]} y={cy[0]} ids={c1} start={flp} morph={{ to: flip(c1), at: flp + 10 }} tick={flp + 36} hi={[2, flp]} />
      <RowCard x={gx[1]} y={cy[1]} ids={c2} start={flp + 4} morph={{ to: flip(c2), at: flp + 14 }} tick={flp + 40} hi={[2, flp + 4]} />
      <Chip x={947} y={625} center start={two} end={four} color={GRN} size={64}>2</Chip>
      <Chip x={947} y={625} center start={four} color={GRN} size={64}>4</Chip>
      <Label x={1010} y={502} center={false} size={50} color={'#3b82f6'} start={w(4, 'four')}>Ezra in the middle: 4</Label>
      {[mir(c1), mir(c2), mir(flip(c1)), mir(flip(c2))].map((ids, i) => (
        <RowCard key={i} x={i < 2 ? 1010 : 1430} y={cy[i % 2]} ids={ids} start={m4 + (i % 4) * 6} tick={m4 + 18 + i * 6} hi={[2, m4 + i * 6]} end={INF} />
      ))}
      <Tally x={1330} y={235} n={2} rows={[[0, 4, four], [4, 4, m4]]} />
    </>
  );
};

const SolRest: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const L2 = at(scene, 2), L4 = at(scene, 4), L5 = at(scene, 5);
  const end = lineEnd(scene, 5);
  const t: TokSpec[] = [
    { id: 2, path: [[0, 2]], end: L2 },
    { id: 0, path: [[w(0, 'amir'), 1]], end: L2 },
    { id: 4, path: [[w(0, 'ezra'), 3]], end: L2 },
    { id: 1, path: [[w(0, 'bella', 0, 0, 0) + 0, 4]], end: L2 },
    { id: 3, path: [[w(0, 'dina'), 0]], end: L2 },
    { id: 1, path: [[w(2, 'bella'), 2]], end: L4, ident: [[w(3, 'mirrors') + 8, 3]] },
    { id: 3, path: [[w(2, 'dina'), 1]], end: L4, ident: [[w(3, 'mirrors') + 8, 1]] },
    { id: 4, path: [[w(2, 'ezra'), 3]], end: L4, ident: [[w(3, 'mirrors') + 8, 0]] },
    { id: 0, path: [[w(2, 'amir'), 0]], end: L4, ident: [[w(3, 'mirrors') + 8, 4]] },
    { id: 2, path: [[w(2, 'cleo'), 4]], end: L4 },
  ];
  const mirrorF = w(3, 'mirrors');
  const A1 = [3, 0, 2, 4, 1];
  const B1 = [0, 3, 1, 4, 2];
  const aTs = sq(scene, 1, 'dina amir cleo ezra bella');
  const fl = w(1, 'flipped');
  const two3 = w(3, 'two'), rows3 = w(3, 'rows');
  const mB = w(3, 'two', 0, 0, 1);
  const sum = sq(scene, 4, 'four four two two two');
  return (
    <>
      <Legend />
      <Win from={0} to={L4}>
        <Row g={g1} toks={t} gold={0}>
          <Arc g={g1} a={1} b={2} start={mirrorF} lift={45} end={L4} />
          <Arc g={g1} a={0} b={3} start={mirrorF + 4} lift={80} end={L4} color={VIO} />
        </Row>
        <Label x={60} y={502} center={false} size={50} color={AMB} start={at(scene, 1)}>Cleo in the middle</Label>
        <RowCard x={60} y={572} ids={A1} start={at(scene, 1)} ts={aTs} tick={aTs[4] + 16} hi={[2, at(scene, 1)]} />
        <RowCard x={480} y={572} ids={A1} start={fl} morph={{ to: flip(A1), at: fl + 10 }} tick={fl + 36} hi={[2, fl]} />
        <Label x={60} y={664} center={false} size={50} color={VIO} start={at(scene, 3)}>Bella in the middle</Label>
        <RowCard x={60} y={740} ids={B1} start={two3} tick={two3 + 12} hi={[2, two3]} />
        <RowCard x={480} y={740} ids={B1} start={rows3} morph={{ to: flip(B1), at: rows3 + 10 }} tick={rows3 + 36} hi={[2, rows3]} />
        <Label x={1010} y={664} center={false} size={50} color={'#e8508c'} start={mB}>Dina in the middle: 2</Label>
        {[mir(B1), flip(mir(B1))].map((ids, i) => (
          <RowCard key={i} x={i ? 1430 : 1010} y={740} ids={ids} start={mB + i * 8} tick={mB + 18 + i * 8} hi={[2, mB + i * 8]} />
        ))}
      </Win>
      <Tally x={1330} y={190} n={5} rows={[[0, 4, -1], [4, 4, -1], [2, 2, w(1, 'two')], [1, 2, rows3 + 6], [3, 2, mB]]} />
      <EqSplit x={100} y={390} size={96} parts={[['4', sum[0]], ['+\\,4', sum[1]], ['+\\,2', sum[2]], ['+\\,2', sum[3]], ['+\\,2', sum[4]], [T`=\,${gc('14')}`, L5 + w(5, 'fourteen') - L5]]} />
      <ChoiceRow x={100} y={640} size={60} start={L5} greenAt={end} />
      <Confetti x={780} y={650} start={end} seed={14} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: glue Bella and Dina ----------
const COLX = [60, 530, 1000];
const Sol2: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L5 = at(scene, 5), L9 = at(scene, 9);
  const gb = geo(960, 430, 5, 230);
  const bellaB = w(3, 'bella'), dinaB = w(3, 'dina'), glue = w(3, 'glue');
  const A1 = [1, 3, 0, 2, 4], A2 = [1, 3, 0, 4, 2];
  const B1 = [0, 2, 4, 1, 3], B2 = [2, 0, 4, 1, 3];
  const C1 = [2, 4, 1, 3, 0], C2 = [4, 1, 3, 0, 2];
  const groups: { x: number; c1: number[]; c2: number[]; b1: [number, number]; b2: [number, number]; l: number; ts1: number[]; s2: number; chip: number }[] = [
    { x: COLX[0], c1: A1, c2: A2, b1: [0, 1], b2: [0, 1], l: 5, ts1: sq(scene, 5, 'bella dina amir cleo ezra'), s2: w(5, 'either'), chip: w(5, 'two', 0, 0, 0) },
    { x: COLX[1], c1: B1, c2: B2, b1: [3, 4], b2: [3, 4], l: 6, ts1: [w(6, 'amir'), w(6, 'cleo'), w(6, 'ezra'), w(6, 'bella'), w(6, 'dina')], s2: w(6, 'either'), chip: w(6, 'two') },
    { x: COLX[2], c1: C1, c2: C2, b1: [2, 3], b2: [1, 2], l: 7, ts1: [w(7, 'cleo'), w(7, 'ezra'), w(7, 'bella'), w(7, 'dina'), w(7, 'amir')], s2: w(7, 'either'), chip: w(7, 'two') },
  ];
  // group A's two-rows chip: the line ends "Two rows." -> second "two"? line 5 has only one 'two' (the rows count)
  const ys = [352, 456, 620, 726];
  const flipF = w(8, 'flip');
  const eq = sq(scene, 8, 'two six six', 'six more');
  return (
    <>
      <Legend />
      {/* L0-L1: who may sit next to whom */}
      <Win from={0} to={L2}>
        <Label x={400} y={265} size={48} color={C.muted} start={w(0, 'bella')}>may sit next to</Label>
        <Label x={1210} y={265} size={48} color={C.muted} start={w(0, 'dina', 0, 0, 1)}>may sit next to</Label>
        {[
          { big: 1, bx: 250, small: [3, 4], sx: [560, 760], t: [w(0, 'bella'), w(0, 'dina', 0, 0, 0), w(0, 'ezra')], strike: 0 },
          { big: 3, bx: 1060, small: [0, 1], sx: [1370, 1570], t: [w(0, 'dina', 0, 0, 1), w(0, 'amir'), w(0, 'bella', 0, 0, 1)], strike: 1 },
        ].map((b, bi) => (
          <div key={bi}>
            <FaceAt id={b.big} r={70} x={b.bx} y={430} start={b.t[0]} name />
            <ArrowAt x={b.bx + 100} y={415} start={b.t[1] - 6} />
            {b.small.map((sid, si) => (
              <FaceAt key={si} id={sid} r={44} x={b.sx[si]} y={430} start={b.t[si + 1]} name />
            ))}
            <CrossAt x={b.sx[0]} y={430} start={w(1, 'just')} />
            <Label x={b.sx[1]} y={560} size={50} color={GRN} start={w(1, 'an end')} weight={900}>→ end chair</Label>
          </div>
        ))}
        <Label x={960} y={190} size={62} weight={900} start={L1} color={GRN}>First case: apart</Label>
      </Win>
      {/* L2: two rows */}
      <Win from={L2} to={L3}>
        <Label x={960} y={190} size={62} weight={900} start={L2} color={GRN}>First case: apart</Label>
        <RowCard x={100} y={330} k={1.8} ids={[1, 4, 2, 0, 3]} start={L2} ts={[w(2, 'bella'), w(2, 'ezra'), w(2, 'cleo'), w(2, 'amir'), w(2, 'dina')]} tick={w(2, 'cleo') + 16} />
        <RowCard x={100} y={540} k={1.8} ids={[1, 4, 2, 0, 3]} start={w(2, 'two') - 24} morph={{ to: flip([1, 4, 2, 0, 3]), at: w(2, 'two') - 14 }} tick={w(2, 'two') + 16} />
        <Chip x={1000} y={470} center start={w(2, 'two')} color={GRN} size={72}>2</Chip>
      </Win>
      {/* L3-L4: the glued block */}
      <Win from={L3} to={L5}>
        <Label x={960} y={190} size={62} weight={900} start={L3} color={VIO}>Second case: together</Label>
        <Row g={gb} chairs={false} toks={[
          { id: 1, path: [[bellaB, 0.2], [glue, 1.55]] },
          { id: 3, path: [[dinaB, 3.8], [glue, 2.45]] },
        ]}>
          <Bracket g={gb} a={1.55} b={2.45} start={w(3, 'block')} solid />
        </Row>
        <Label x={960} y={620} size={56} weight={900} color={VIO} start={w(3, 'block')}>one block</Label>
        <Chip x={500} y={410} center start={w(4, 'left')} color={VIO} soft size={56}>Ezra or end</Chip>
        <Chip x={1420} y={410} center start={w(4, 'right')} color={VIO} soft size={56}>Amir or end</Chip>
      </Win>
      {/* L5-L8: the cards */}
      <Win from={L5} to={L9}>
        <Label x={960} y={190} size={62} weight={900} start={L5} color={VIO}>Second case: together</Label>
        {groups.map((gp, gi) => (
          <div key={gi}>
            <RowCard k={1.1} x={gp.x} y={ys[0]} ids={gp.c1} start={gp.ts1[0] - 4} ts={gp.ts1} block={gp.b1} tick={Math.max(...gp.ts1) + 16} />
            <RowCard k={1.1} x={gp.x} y={ys[1]} ids={gp.c2} start={gp.s2} block={gp.b2} tick={gp.s2 + 16} />
            <Chip x={gp.x + 222} y={264} center start={gp.chip} color={GRN} size={60}>2</Chip>
            <RowCard k={1.1} x={gp.x} y={ys[2]} ids={gp.c1} start={flipF + gi * 5} block={gp.b1} morph={{ to: flip(gp.c1), at: flipF + 12 + gi * 5 }} tick={flipF + 40 + gi * 5} />
            <RowCard k={1.1} x={gp.x} y={ys[3]} ids={gp.c2} start={flipF + gi * 5 + 2} block={gp.b2} morph={{ to: flip(gp.c2), at: flipF + 14 + gi * 5 }} tick={flipF + 42 + gi * 5} />
          </div>
        ))}
        <Label x={60} y={554} center={false} size={50} color={VIO} start={w(8, 'reads')}>Flip each row: block Dina, Bella</Label>
        <Chip x={1700} y={300} center start={w(8, 'six')} color={VIO} size={72}>6</Chip>
        <Chip x={1700} y={640} center start={w(8, 'six', 0, 0, 1)} color={VIO} soft size={60}>6 more</Chip>
        <EqSplit x={1500} y={480} size={72} parts={[['2', eq[0]], ['+\\,6', eq[1]], ['+\\,6', eq[2]]]} />
      </Win>
      {/* L9: the total */}
      <Win from={L9}>
        <EqSplit x={960} y={290} center size={110} parts={[['2 + 6 + 6', L9 + 2], [T`=\,${gc('14')}`, w(9, 'fourteen')]]} />
        <PillAt start={w(9, 'pick')} />
      </Win>
    </>
  );
};

const PillAt: React.FC<{ start: number }> = ({ start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: 190, top: 520, width: 1540, boxSizing: 'border-box', background: '#fff', border: `5px solid ${VIO}`, borderRadius: 36, padding: '18px 40px', fontSize: 56, fontWeight: 800, lineHeight: 1.3, textAlign: 'center', ...fadeUp(f, start, 12) }}>
      <span style={{ color: VIO, fontWeight: 900 }}>When to use it: </span>a couple of friends with very few allowed neighbors → place them first
    </div>
  );
};

const FaceAt: React.FC<{ id: number; r: number; x: number; y: number; start: number; name?: boolean }> = ({ id, r, x, y, start, name }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, transform: `scale(${Math.min(1.08, pop(f, start))})`, opacity: ease(f, start, 5) }}>
      <Face id={id} r={r} />
      {name && <div style={{ position: 'absolute', left: -60, top: 2 * r + 4, width: 2 * r + 120, textAlign: 'center', fontSize: 48, fontWeight: 800, color: FR[id].c === '#f5a524' ? '#c9831a' : FR[id].c }}>{FR[id].n}</div>}
    </div>
  );
};
const ArrowAt: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x, top: y - 8, fontSize: 84, fontWeight: 900, color: C.muted, opacity: ease(f, start, 8), lineHeight: 1 }}>→</div>;
};
const CrossAt: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x - 50, top: y - 58, width: 100, textAlign: 'center', fontSize: 120, fontWeight: 900, color: RED, lineHeight: 1, transform: `scale(${pop(f, start)})`, textShadow: '0 0 6px #fff, 0 0 6px #fff' }}>✗</div>;
};

// ---------- traps ----------
const TrapHead: React.FC<{ letter: string; value: string; start: number; end?: number; vstart?: number }> = ({ letter, value, start, end = INF, vstart }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: 100, top: 200, display: 'flex', alignItems: 'center', gap: 20, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      <div style={{ background: RED, color: '#fff', borderRadius: 18, padding: '4px 26px', fontSize: 72, fontWeight: 900 }}>{letter}</div>
      <div style={{ fontSize: 80, fontWeight: 900, color: RED, opacity: vstart === undefined ? 1 : ease(f, vstart, 8), transform: `scale(${vstart === undefined ? 1 : Math.min(1.1, pop(f, vstart))})` }}>{value}</div>
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const L1 = at(scene, 1), L2 = at(scene, 3), L4 = at(scene, 5), L5 = at(scene, 6);
  const e = sq(scene, 2, 'amir dina bella ezra cleo');
  const sum4 = sq(scene, 5, 'four two two two');
  const cardW = 1800;
  return (
    <>
      <Legend />
      {/* E 44 */}
      <Card x={60} y={170} w={cardW} h={620} start={0} end={L2} />
      <TrapHead letter="E" value="44" start={w(0, 'choice')} end={L2} vstart={w(0, 'forty')} />
      <Label x={100} y={330} center={false} size={60} color={C.ink} start={w(0, 'only')} end={L2} weight={800}>Rule used: nobody in their old chair</Label>
      <Strike x={96} y={366} w={1010} start={L1 + 6} end={L2} />
      <Label x={100} y={400} center={false} size={56} color={GRN} start={w(1, 'neighbors')} end={L2} weight={900}>Our rule: no old neighbors side by side</Label>
      <RowCard x={100} y={520} k={1.5} ids={[0, 3, 1, 4, 2]} start={w(2, 'the')} ts={e} hi={[0, e[0] + 4]} tick={w(2, 'works', 0, -6)} end={L2} />
      <Label x={780} y={560} center={false} size={56} color={GOLD} start={w(2, 'keeps')} end={L2} weight={900}>Amir stays in his old chair</Label>
      <Chip x={780} y={640} start={w(2, 'works')} end={L2} color={OK} size={56}>allowed!</Chip>
      {/* D 16 */}
      <Card x={60} y={170} w={cardW} h={640} start={L2} end={L4} />
      <TrapHead letter="D" value="16" start={w(3, 'choice')} end={L4} vstart={w(3, 'sixteen')} />
      <EqSplit x={100} y={320} size={76} end={L4} parts={[['4', w(3, 'four')], ['+\\,4', w(3, 'four', 0, 6)], [T`+\,${rc('4')}`, w(3, 'four', 0, 10)], ['+\\,2', w(3, 'two')], ['+\\,2', w(3, 'two', 0, 6)], ['=\\,16', w(3, 'two', 0, 14)]]} />
      <Label x={100} y={430} center={false} size={52} color={RED} start={w(3, 'cleo')} end={L4} weight={900}>if Cleo's case gave 4</Label>
      <EqSplit x={100} y={510} size={76} end={L4} parts={[['2', w(4, 'two')], ['\\times\\,2', w(4, 'two', 0, 0, 1)], ['=\\,4', w(4, 'chairs')]]} />
      <RowCard x={620} y={510} k={1.5} ids={[1, 0, 2, 4, 3]} start={w(4, 'but')} bad={[0, 1, w(4, 'amir')]} end={L4} />
      <Label x={620} y={650} center={false} size={52} color={RED} start={w(4, 'amir')} end={L4} weight={900}>Bella and Amir were neighbors</Label>
      {/* B 10 */}
      <Card x={60} y={170} w={cardW} h={560} start={L4} end={L5} />
      <TrapHead letter="B" value="10" start={w(5, 'choice')} end={L5} vstart={w(5, 'ten')} />
      <EqSplit x={100} y={340} size={84} end={L5} parts={[['4', sum4[0]], ['+\\,2', sum4[1]], ['+\\,2', sum4[2]], ['+\\,2', sum4[3]], ['=\\,10', sum4[3] + 4]]} />
      <Label x={100} y={480} center={false} size={56} color={RED} start={w(5, "ezra's")} end={L5} weight={900}>Ezra's case is missing</Label>
      {/* A 2 */}
      <Card x={60} y={170} w={cardW} h={560} start={L5} />
      <TrapHead letter="A" value="2" start={w(6, 'choice')} vstart={w(6, 'two')} />
      <RowCard x={100} y={340} k={1.4} ids={[1, 4, 2, 0, 3]} start={w(6, 'bella', 0, 0, 0)} tick={w(6, 'bella') + 14} />
      <RowCard x={760} y={340} k={1.4} ids={[3, 0, 2, 4, 1]} start={w(6, 'dina')} tick={w(6, 'dina') + 14} />
      <EqSplit x={1400} y={350} size={80} parts={[['=\\,2', w(6, 'apart')]]} />
      <Label x={100} y={520} center={false} size={56} color={RED} start={w(6, 'stopped')} weight={900}>Second case forgotten</Label>
    </>
  );
};

// ---------- variant ----------
const gv = geo(760, 300, 4, 230);
const FiveChairs: React.FC<{ start: number }> = ({ start }) => {
  const f = useCurrentFrame();
  const g = geo(960, 640, 5, 230);
  if (f < start) return null;
  return (
    <>
      <Chairs g={g} start={start} />
      <Label x={960} y={770} size={56} weight={900} color={GRN} start={start + 4}>5 chairs</Label>
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const t: TokSpec[] = [0, 1, 2, 3].map((id, i) => ({ id, path: [[w(0, ['amir', 'bella', 'cleo', 'dina'][i]), id] as KF] }));
  const faye = w(0, 'faye');
  return (
    <>
      <Row g={gv} toks={[...t, { id: 5, path: [[faye, 6.7], [faye + 24, 4.45]] }]} links={[0, 1, 2].map((i) => ({ a: i, b: i + 1, start: w(0, 'sat') + i * 5 }))}>
        <FiveChairs start={w(0, 'five')} />
      </Row>
      <Chip x={1438} y={480} center start={w(1, 'faye', 0, 0, 0)} color={GRN} soft size={52}>no old neighbors</Chip>
      <Label x={960} y={580} size={56} weight={900} color={VIO} start={w(1, 'how')}>How many seatings?</Label>
    </>
  );
};

const Pause2: SceneComponent = ({ scene }) => {
  const g = geo(560, 730, 4, 180, 0.8);
  const t: TokSpec[] = [0, 1, 2, 3].map((id) => ({ id, path: [[0, id] as KF] }));
  return (
    <>
      <Chip x={60} y={150} start={0} color={GRN} size={52}>Your turn!</Chip>
      <div style={{ position: 'absolute', left: 60, top: 235, width: 1260, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.4 }}>
        Amir, Bella, Cleo and Dina sat in a row. Now Faye joins them in 5 chairs. Again, no old neighbors may sit side by side. How many seatings are there?
      </div>
      <Row g={g} toks={[...t, { id: 5, path: [[0, 4.2]] }]} links={[0, 1, 2].map((i) => ({ a: i, b: i + 1, start: 0 }))} />
      <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
    </>
  );
};

// ---------- variant answer ----------
const gv2 = geo(620, 310, 5, 210);
const VarAnswer: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4), L5 = at(scene, 5), L6 = at(scene, 6);
  const end = lineEnd(scene, 6);
  const mid0 = w(0, 'middle');
  const mirr3 = w(3, 'mirrors'), mirr4 = w(4, 'mirrors');
  const t0: TokSpec[] = [
    { id: 5, q: true, path: [[mid0, 2]], end: w(0, 'faye') + 2 },
    { id: 5, path: [[w(0, 'faye'), 2]], end: L3 },
  ];
  const t3: TokSpec[] = [
    { id: 0, path: [[w(3, 'amir'), 2]], end: L4, ident: [[mirr3 + 8, 3]] },
    { id: 1, path: [[w(3, 'bella'), 0]], end: L4, ident: [[mirr3 + 8, 2]] },
    { id: 3, path: [[w(3, 'rows') + 4, 1]], end: L4, ident: [[mirr3 + 8, 0]] },
    { id: 5, path: [[w(3, 'rows') + 8, 3]], end: L4 },
    { id: 2, path: [[w(3, 'rows') + 12, 4]], end: L4, ident: [[mirr3 + 8, 1]] },
  ];
  const t4: TokSpec[] = [
    { id: 1, path: [[w(4, 'bella'), 2]], end: L5, ident: [[mirr4 + 8, 2]] },
    { id: 3, path: [[w(4, 'dina'), 1]], end: L5, ident: [[mirr4 + 8, 0]] },
    { id: 5, path: [[w(4, 'faye'), 3]], end: L5 },
    { id: 0, path: [[w(4, 'beside') + 4, 0]], end: L5, ident: [[mirr4 + 8, 3]] },
    { id: 2, path: [[w(4, 'her') + 6, 4]], end: L5, ident: [[mirr4 + 8, 1]] },
  ];
  // after the mirror in line 5: Bella <-> Cleo and Amir <-> Dina
  const c5 = [0, 3, 1, 5, 2];
  const two5 = w(4, 'two'), twoM = w(4, 'two', 0, 0, 1);
  const eq = sq(scene, 5, 'eight four four two two');
  const eq2 = sq(scene, 2, 'two two two eight', 'ways to pick sides');
  return (
    <>
      <Legend faye />
      <Win from={0} to={L3}>
        <Row g={gv2} toks={t0} gold={mid0}>
          <Bracket g={gv2} a={0} b={1} start={w(0, 'pairs')} />
          <Bracket g={gv2} a={3} b={4} start={w(0, 'pairs')} />
        </Row>
        <Label x={g0x(0.5)} y={430} size={50} color={VIO} start={w(0, 'pairs')} weight={900}>pair</Label>
        <Label x={g0x(3.5)} y={430} size={50} color={VIO} start={w(0, 'pairs')} weight={900}>pair</Label>
      </Win>
      <Win from={L1} to={L3}>
        <PairPill x={100} y={510} a={0} b={3} start={w(1, 'old neighbors')} dim />
        <PairPill x={640} y={510} a={1} b={2} start={w(1, 'old neighbors') + 6} bad />
        <PairPill x={100} y={610} a={0} b={2} start={w(1, 'amir with') + 0} good />
        <PairPill x={640} y={610} a={1} b={3} start={w(1, 'bella with')} good />
      </Win>
      <Win from={L2} to={L3}>
        <Chip x={300} y={720} center start={w(2, 'orders')} color={GRN} soft size={52}>2 orders</Chip>
        <Chip x={800} y={720} center start={w(2, 'sides')} color={GRN} soft size={52}>2 sides</Chip>
        <EqSplit x={1010} y={716} size={64} parts={[['2', eq2[0]], ['\\times\\,2', eq2[1]], ['\\times\\,2', eq2[2]], [T`=\,${gc('8')}`, eq2[3]]]} />
      </Win>
      <Win from={L3} to={L5}>
        <Row g={gv2} toks={[...t3, ...t4]} gold={w(3, 'middle')}>
          <Arc g={gv2} a={2} b={3} start={mirr3} end={L4} lift={40} />
          <Arc g={gv2} a={0} b={4} start={mirr3 + 4} end={L4} lift={70} color={VIO} />
          <Arc g={gv2} a={1} b={0} start={mirr4} end={L5} lift={40} />
          <Arc g={gv2} a={2} b={4} start={mirr4 + 4} end={L5} lift={70} color={VIO} />
        </Row>
        <RowCard x={60} y={540} ids={c5} start={two5} tick={two5 + 12} hi={[2, two5]} />
        <RowCard x={480} y={540} ids={c5} start={two5 + 4} morph={{ to: flip(c5), at: two5 + 14 }} tick={two5 + 40} hi={[2, two5 + 4]} />
        <RowCard x={60} y={650} ids={[3, 0, 2, 5, 1]} start={twoM} tick={twoM + 12} hi={[2, twoM]} />
        <RowCard x={480} y={650} ids={flip([3, 0, 2, 5, 1])} start={twoM + 6} tick={twoM + 18} hi={[2, twoM + 6]} />
      </Win>
      <Tally x={1330} y={190} n={5} rows={[[5, 8, w(2, 'eight')], [0, 4, w(3, 'four')], [3, 4, w(3, 'four', 0, 0, 1)], [1, 2, two5], [2, 2, twoM]]} />
      <Win from={L5}>
        <EqSplit x={100} y={400} size={90} parts={[['8', eq[0]], ['+\\,4', eq[1]], ['+\\,4', eq[2]], ['+\\,2', eq[3]], ['+\\,2', eq[4]], [T`=\,${gc('20')}`, L6 + 4]]} />
        <Chip x={100} y={640} start={end} color={OK} size={76}>20 seatings</Chip>
        <Confetti x={620} y={610} start={end} seed={20} />
      </Win>
      <Chime start={end} />
    </>
  );
};
const g0x = (s: number) => gv2.x(s);

const PairPill: React.FC<{ x: number; y: number; a: number; b: number; start: number; good?: boolean; bad?: boolean; dim?: boolean }> = ({ x, y, a, b, start, good, bad, dim }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const col = good ? OK : bad ? RED : C.muted;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 12, boxSizing: 'border-box', background: '#fff', border: `5px solid ${col}`, borderRadius: 24, padding: '8px 22px', fontSize: 48, fontWeight: 800, opacity: ease(f, start, 8), transform: `translateY(${(1 - ease(f, start, 10)) * 14}px)` }}>
      <Face id={a} r={28} /><span>{FR[a].n}</span><span style={{ color: C.muted }}>+</span><Face id={b} r={28} /><span>{FR[b].n}</span>
      {bad && <span style={{ color: RED, fontWeight: 900 }}>✗</span>}
      {good && <span style={{ color: OK, fontWeight: 900 }}>✓</span>}
      {dim && null}
    </div>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1);
  const g = geo(960, 660, 5, 230);
  const pick = wf(scene, 0, 'pick'), tr = wf(scene, 0, 'try'), cnt = wf(scene, 0, 'count');
  const cyc = wf(scene, 0, 'every');
  const idAt = (fr: number) => [0, 1, 2, 3, 4][Math.min(4, Math.max(0, Math.floor((fr - cyc) / 14)))];
  const t: TokSpec[] = [{ id: 0, path: [[pick, 2]], nm: pick, ident: [1, 2, 3, 4].map((k) => [cyc + k * 14, k] as [number, number]) }];
  void idAt;
  return (
    <>
      <Win from={0} to={L1 + 380}>
        <Row g={g} toks={t} gold={pick} />
        <Chip x={420} y={190} start={pick} color={GOLD} size={60}>1. Pick one chair</Chip>
        <Chip x={420} y={300} start={tr} color={GRN} size={60}>2. Try every friend in it</Chip>
        <Chip x={420} y={410} start={cnt} color={VIO} size={60}>3. Count the rows around it</Chip>
      </Win>
      <SignOff start={at(scene, 1, 0.1)} text="Happy reseating!" />
      <span style={{ display: 'none' }}>{f}</span>
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-amir': SolAmir,
  'sol1-rest': SolRest,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the old row with red links, an arrow to empty chairs. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Split Them', <span key="u" style={{ color: RED }}>Up?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 560, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 26 }}>
      <div style={{ display: 'flex', alignItems: 'center' }}>
        {[0, 1, 2, 3, 4].map((id, i) => (
          <div key={id} style={{ display: 'flex', alignItems: 'center' }}>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <Face id={id} r={42} />
              <div style={{ width: 84, height: 14, borderRadius: 7, background: '#cbd2e2', marginTop: 6 }} />
            </div>
            {i < 4 && <div style={{ width: 36, height: 0, borderTop: `9px dashed ${RED}`, marginTop: -20 }} />}
          </div>
        ))}
      </div>
      <div style={{ fontSize: 110, fontWeight: 900, color: VIO, lineHeight: 0.9 }}>↓</div>
      <div style={{ display: 'flex', gap: 36 }}>
        {[0, 1, 2, 3, 4].map((i) => (
          <div key={i} style={{ width: 84, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <div style={{ fontSize: 80, fontWeight: 900, color: VIO, lineHeight: 1, marginBottom: 2 }}>?</div>
            <div style={{ width: 84, height: 14, borderRadius: 7, background: '#cbd2e2' }} />
          </div>
        ))}
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
