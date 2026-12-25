import { Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ease, pop, range } from '../../lib/anim';
import { at, type Scene } from '../../lib/Explainer';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-25-ten-kids-two-taller';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

/** Frame (scene-relative) of 0-based line i, a fraction t into it (same numbering as the brief). */
export const L = (scene: Scene, i: number, t = 0) => at(scene, i, t);
export const NEVER = 1e9;
export const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));
export const RED = C.red;
export const GREEN = '#0cc281'; // kid
export const GREY = '#94a3c4';
export const PURPLE = '#7b61ff';
export const ORANGE = '#f59e0b';
export const NAVY = '#1e3a8a';
export const tR = (s: string) => `{\\color{#ef4343}${s}}`;
export const tG = (s: string) => `{\\color{#21c45d}${s}}`;

// ---------------------------------------------------------------- generic bits
export const Lbl: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; w?: number; align?: 'left' | 'center' | 'right'; weight?: number; children: React.ReactNode }> = ({ x, y, start, end, color = C.ink, size = 48, w = 700, align = 'left', weight = 800, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const left = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
  return <div style={{ position: 'absolute', left, top: y, width: w, textAlign: align, fontSize: size, fontWeight: weight, color, opacity: o, transform: `translateY(${(1 - o) * 12}px)`, whiteSpace: 'nowrap', lineHeight: 1.2 }}>{children}</div>;
};

export const Chip: React.FC<{ x: number; y: number; start: number; color: string; size?: number; solid?: boolean; end?: number; children: React.ReactNode }> = ({ x, y, start, color, size = 44, solid, end, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `translateY(${(1 - o) * 14}px)`, whiteSpace: 'nowrap', background: solid ? color : '#fff', color: solid ? '#fff' : color, border: `4px solid ${color}`, borderRadius: 999, padding: '4px 26px', fontSize: size, fontWeight: 900 }}>
      {children}
    </div>
  );
};

export const Mk: React.FC<{ x: number; y: number; ok: boolean; start: number; size?: number; end?: number }> = ({ x, y, ok, start, size = 56, end }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = pop(f, start, fps) * (end === undefined ? 1 : 1 - ease(f, end, 8));
  if (s <= 0.01) return null;
  const col = ok ? C.green : C.red;
  return (
    <svg style={{ position: 'absolute', left: x, top: y, transform: `scale(${s})` }} width={size} height={size} viewBox="0 0 54 54">
      <circle cx={27} cy={27} r={27} fill={col} />
      {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M16 16 L38 38 M38 16 L16 38" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
    </svg>
  );
};

/** One KaTeX expression that fades in (and optionally out). `box` outlines it. */
export const TexRow: React.FC<{ x: number; y: number; tex: string; start: number; end?: number; size?: number; color?: string; w?: number; box?: string; glow?: number }> = ({ x, y, tex, start, end, size = 56, color, w, box, glow }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const g = glow === undefined ? 0 : Math.sin(Math.min(1, Math.max(0, (f - glow) / 30)) * Math.PI);
  return (
    <div style={{ position: 'absolute', left: w ? x - w / 2 : x, top: y, width: w, display: 'flex', justifyContent: w ? 'center' : undefined, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - o) * 14}px) scale(${1 + 0.06 * g})`, ...(box ? { border: `5px solid ${box}`, background: `${box}22`, borderRadius: 16, padding: '0 16px', width: w ? w : undefined } : {}) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

/** Highlighted phrase inside a question card. */
export const Hl: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 18);
  return (
    <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone', padding: '0 4px', fontWeight: 800 }}>
      {children}
    </span>
  );
};

export const Card: React.FC<{ x: number; y: number; w: number; size?: number; start: number; end?: number; color?: string; children: React.ReactNode }> = ({ x, y, w, size = 48, start, end, color, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 24, padding: '14px 32px', fontSize: size, fontWeight: 800, lineHeight: 1.3, opacity: o, transform: `translateY(${(1 - o) * 16}px)`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...(color ? { border: `5px solid ${color}` } : {}) }}>
      {children}
    </div>
  );
};
/** Arrow (arc over the bars) between two points, drawn in as it appears. */
export const Arc: React.FC<{ x1: number; y1: number; x2: number; y2: number; start: number; end?: number; color?: string; bulge?: number; w?: number }> = ({ x1, y1, x2, y2, start, end, color = GREEN, bulge = 60, w = 8 }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const mx = (x1 + x2) / 2;
  const my = Math.min(y1, y2) - bulge;
  const p = ease(f, start, 14);
  const d = `M${x1} ${y1} Q${mx} ${my} ${x2} ${y2}`;
  // arrow head at the end, along the tangent
  const ax = x2 - mx, ay = y2 - my;
  const len = Math.hypot(ax, ay) || 1;
  const ux = ax / len, uy = ay / len;
  const hx = [x2, x2 - 26 * ux + 14 * uy, x2 - 26 * ux - 14 * uy];
  const hy = [y2, y2 - 26 * uy - 14 * ux, y2 - 26 * uy + 14 * ux];
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: o }} width={1920} height={1080}>
      <path d={d} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - p} />
      {p > 0.9 && <polygon points={`${hx[0]},${hy[0]} ${hx[1]},${hy[1]} ${hx[2]},${hy[2]}`} fill={color} />}
    </svg>
  );
};
/** Round "2" chip (or any text) with optional cross-out. */
export const Dot: React.FC<{ x: number; y: number; d?: number; color?: string; start: number; end?: number; cross?: number; size?: number; children: React.ReactNode }> = ({ x, y, d = 84, color = NAVY, start, end, cross, size = 52, children }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const c = cross === undefined ? 0 : ease(f, cross, 10);
  return (
    <div style={{ position: 'absolute', left: x - d / 2, top: y - d / 2, width: d, height: d, borderRadius: '50%', background: c > 0.5 ? '#fde4e4' : color, color: c > 0.5 ? RED : '#fff', border: c > 0.5 ? `5px solid ${RED}` : '5px solid #fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, opacity: o, transform: `scale(${pop(f, start, fps)})`, boxShadow: '0 4px 10px rgba(30,40,80,0.15)' }}>
      {children}
      {c > 0 && <svg style={{ position: 'absolute', left: 0, top: 0 }} width={d} height={d}><line x1={8} y1={d - 8} x2={8 + (d - 16) * c} y2={d - 8 - (d - 16) * c} stroke={RED} strokeWidth={8} strokeLinecap="round" /></svg>}
    </div>
  );
};

// ---------------------------------------------------------------- kids
export const KID = '#8fa0c4'; // neutral blue-grey
export const KH = (k: number) => 440 - 34 * (k - 1);
export const FY = 700; // floor y
export const LX = (n: number, i: number) => 700 + 190 * (i - (n - 1) / 2); // build layout: line of n kids
export const TX = (i: number) => 330 + 140 * i; // ten-line layout
export const PAD = 1200;

type KidP = { k: number; x: number; fy?: number; s?: number; lift?: number; color?: string; op?: number; num?: number; ring?: string; ghost?: boolean; face?: boolean };
export const Kid: React.FC<KidP> = ({ k, x, fy = FY, s = 1, lift = 0, color = KID, op = 1, num = 1, ring, ghost, face = true }) => {
  if (op <= 0.01) return null;
  const h = KH(k);
  return (
    <div style={{ position: 'absolute', left: x - 55, top: fy - lift - h, width: 110, height: h, transform: `scale(${s})`, transformOrigin: 'center bottom', opacity: op, boxSizing: 'border-box', borderRadius: '24px 24px 8px 8px', background: ghost ? `${color}26` : color, border: ghost ? `5px dashed ${color}` : '3px solid #ffffffaa', boxShadow: ring ? `0 0 0 7px ${ring}` : lift > 4 ? '0 14px 24px rgba(30,40,80,0.2)' : '0 3px 8px rgba(30,40,80,0.12)' }}>
      {face && !ghost && (
        <svg width={104} height={70} style={{ position: 'absolute', left: 0, top: 6 }}>
          <circle cx={36} cy={24} r={7} fill="#fff" />
          <circle cx={64} cy={24} r={7} fill="#fff" />
          <circle cx={33} cy={24} r={3.5} fill="#333" />
          <circle cx={61} cy={24} r={3.5} fill="#333" />
          <path d="M34 42 Q50 56 68 42" stroke="#fff" strokeWidth={5} fill="none" strokeLinecap="round" />
        </svg>
      )}
      {num > 0.01 && <div style={{ position: 'absolute', left: 0, right: 0, bottom: s < 1 ? -4 : 4, textAlign: 'center', fontSize: Math.max(48, 48 / s) /* never under 48 px on screen */, fontWeight: 900, color: ghost ? color : '#fff', opacity: num, lineHeight: 1.1, transform: `scale(${0.7 + 0.3 * Math.min(1, num)})` }}>{k}</div>}
    </div>
  );
};

/** Floor line plus the small FRONT stage (front is always on the LEFT). */
export const Floor: React.FC<{ x0?: number; x1?: number; fy?: number; o?: number; sign?: boolean }> = ({ x0 = 250, x1 = 1700, fy = FY, o = 1, sign = true }) => (
  <>
    <div style={{ position: 'absolute', left: x0, top: fy, width: x1 - x0, height: 6, borderRadius: 3, background: '#c5cbd9', opacity: o }} />
    {sign && (
      <div style={{ opacity: o }}>
        <div style={{ position: 'absolute', left: 60, top: fy - 40, width: 170, height: 46, borderRadius: 8, background: '#dfe4f2', border: '3px solid #c5cbd9' }} />
        <div style={{ position: 'absolute', left: 140, top: fy - 112, width: 10, height: 74, background: '#c5cbd9' }} />
        <div style={{ position: 'absolute', left: 65, top: fy - 168, width: 160, height: 60, borderRadius: 14, background: PURPLE, color: '#fff', whiteSpace: 'nowrap', fontSize: 33, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', letterSpacing: 0 }}>◀ FRONT</div>
      </div>
    )}
  </>
);

/** Dashed seat / pad outline on the floor. */
export const Seat: React.FC<{ x: number; o?: number; glow?: number; fy?: number; w?: number }> = ({ x, o = 1, glow = 0, fy = FY, w = 110 }) => (
  <div style={{ position: 'absolute', left: x - w / 2, top: fy - 70, width: w, height: 70, boxSizing: 'border-box', borderRadius: '16px 16px 6px 6px', border: `5px dashed ${glow > 0.05 ? GREEN : GREY}`, background: glow > 0.05 ? `${GREEN}33` : '#ffffff88', boxShadow: glow > 0.05 ? `0 0 ${30 * glow}px ${GREEN}` : undefined, opacity: o }} />
);

export type Mv = { t: number; to: number; dur?: number; lift?: number };
/** Pixel x and lift of a kid that starts at x0 and follows `moves` (lift, slide, drop). */
export const trk = (f: number, x0: number, moves: Mv[] = []): { x: number; lift: number } => {
  let cur = x0;
  let lift = 0;
  for (const m of moves) {
    const d = m.dur ?? 18;
    const p = ease(f, m.t, d);
    const lp = Math.min(1, Math.max(0, (f - m.t) / d));
    lift = Math.max(lift, (m.lift ?? 0) * Math.min(1, Math.sin(lp * Math.PI) * 2.2));
    cur = cur + (m.to - cur) * p;
  }
  return { x: cur, lift };
};

export type Try = { s: number; open: number; stay?: boolean; leave?: number };
/** Moves for inserting kid `nk` into line `old` (kids front to back) through a list of tries (gap opens, kid steps in, maybe steps back out). */
export const insertPlan = (old: number[], nk: number, tries: Try[], from = PAD): Record<number, Mv[]> => {
  const m = old.length;
  const out: Record<number, Mv[]> = {};
  tries.forEach((tr) => {
    old.forEach((k, i) => (out[k] ??= []).push({ t: tr.open, to: LX(m + 1, i < tr.s ? i : i + 1), dur: 14 }));
    (out[nk] ??= []).push({ t: tr.open + 12, to: LX(m + 1, tr.s), dur: 20, lift: 60 });
    if (!tr.stay && tr.leave !== undefined) {
      (out[nk] ??= []).push({ t: tr.leave, to: from, dur: 20, lift: 60 });
      old.forEach((k, i) => out[k].push({ t: tr.leave! + 8, to: LX(m, i), dur: 14 }));
    }
  });
  return out;
};
export const withKid = (old: number[], nk: number, s: number) => [...old.slice(0, s), nk, ...old.slice(s)];

/** Floor arrow at x for a spot: grey, then green (tG), or red (tR); the tick or cross sits inside; label under it. */
export const Spot: React.FC<{ x: number; start: number; label?: string; tG?: number; tR?: number; end?: number; lsize?: number }> = ({ x, start, label, tG = NEVER, tR = NEVER, end, lsize = 48 }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const red = f >= tR, green = !red && f >= tG;
  const col = red ? RED : green ? GREEN : GREY;
  return (
    <>
      <svg style={{ position: 'absolute', left: x - 45, top: FY + 8, opacity: o, transform: `scale(${1 + 0.12 * Math.sin(Math.min(1, Math.max(0, (f - (red ? tR : tG)) / 14)) * Math.PI)})` }} width={90} height={76} viewBox="0 0 90 76">
        <polygon points="45,0 90,48 66,48 66,76 24,76 24,48 0,48" fill={col} />
        {(red || green) && <text x={45} y={60} textAnchor="middle" fontSize={40} fontWeight={900} fill="#fff">{red ? '✗' : '✓'}</text>}
      </svg>
      {label && <div style={{ position: 'absolute', left: x - 140, top: FY + 80, width: 280, textAlign: 'center', fontSize: lsize, fontWeight: 900, color: red ? RED : green ? GREEN : C.muted, opacity: o, whiteSpace: 'nowrap', lineHeight: 1.1 }}>{label}</div>}
    </>
  );
};

/** Bracket (ticks toward the things it groups), with an optional label in the middle. */
export const Brace: React.FC<{ x0: number; x1: number; y: number; start: number; end?: number; up?: boolean; color?: string; label?: string; lsize?: number; gap?: number }> = ({ x0, x1, y, start, end, up, color = PURPLE, label, lsize = 48, gap = 360 }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const d = up ? 14 : -14; // tick direction
  const p = ease(f, start, 16);
  const mid = (x0 + x1) / 2;
  const x1e = x0 + (x1 - x0) * p;
  const hasGap = !!label;
  const seg = (a: number, b: number) => `M${a} ${y} L${b} ${y}`;
  return (
    <>
      <svg style={{ position: 'absolute', left: 0, top: 0, opacity: o }} width={1920} height={1080}>
        <path d={`M${x0} ${y + d} L${x0} ${y}`} stroke={color} strokeWidth={7} strokeLinecap="round" />
        {hasGap ? <><path d={seg(x0, Math.max(x0, mid - gap / 2))} stroke={color} strokeWidth={7} strokeLinecap="round" /><path d={seg(Math.min(x1e, mid + gap / 2), x1e)} stroke={color} strokeWidth={7} strokeLinecap="round" /></> : <path d={seg(x0, x1e)} stroke={color} strokeWidth={7} strokeLinecap="round" />}
        {p > 0.95 && <path d={`M${x1} ${y + d} L${x1} ${y}`} stroke={color} strokeWidth={7} strokeLinecap="round" />}
      </svg>
      {label && <div style={{ position: 'absolute', left: mid - gap / 2, top: y - lsize * 0.62, width: gap, textAlign: 'center', fontSize: lsize, fontWeight: 900, color, opacity: o, whiteSpace: 'nowrap', lineHeight: 1.2 }}>{label}</div>}
    </>
  );
};

/** Green answer pill with the chime at `chime` frame. */
export const Badge: React.FC<{ x: number; y: number; text: string; start: number; chime: number }> = ({ x, y, text, start, chime }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = pop(f, start, fps);
  return (
    <>
      <Sequence from={chime} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.28} />
      </Sequence>
      {s > 0 && <div style={{ position: 'absolute', left: x - 260, top: y - 60, width: 520, height: 120, borderRadius: 999, background: C.green, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 84, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 12px 30px rgba(33,196,93,0.35)', whiteSpace: 'nowrap' }}>{text}</div>}
    </>
  );
};

/** Horizontal tick (soft chime) at a frame, no visual. */
export const Chime: React.FC<{ at: number }> = ({ at: a }) => (
  <Sequence from={a} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.22} />
  </Sequence>
);

/** Dashed level line (a height check). */
export const Level: React.FC<{ y: number; x0: number; x1: number; start: number; end?: number; color?: string }> = ({ y, x0, x1, start, end, color = PURPLE }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const p = ease(f, start, 20);
  return <svg style={{ position: 'absolute', left: 0, top: 0, opacity: o }} width={1920} height={1080}><line x1={x1} y1={y} x2={x1 + (x0 - x1) * p} y2={y} stroke={color} strokeWidth={6} strokeDasharray="16 12" strokeLinecap="round" /></svg>;
};

export const CHOICES = [13122, 19683, 39366, 59049, 3628800];
export const ChoicePills: React.FC<{ x: number; y: number; start: (i: number) => number; size?: number; gap?: number; always?: boolean }> = ({ x, y, start, size = 44, gap = 20, always }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap }}>
      {CHOICES.map((c, i) => {
        const o = always ? 1 : ease(f, start(i), 10);
        return (
          <div key={i} style={{ opacity: o, transform: `translateY(${(1 - o) * 14}px)`, background: C.card, borderRadius: 18, padding: '10px 22px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}>
            <span style={{ color: C.muted, fontSize: size * 0.72, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

export const QuestionCard: React.FC<{ x: number; y: number; w: number; size: number; hl?: number[]; text?: 'main' | 'variant' }> = ({ x, y, w, size, hl = [], text = 'main' }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 36px', fontSize: size, fontWeight: 700, lineHeight: 1.35, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
    {text === 'main' ? (
      <>Ten kids of <Hl on={hl[0] ?? NEVER}>different heights</Hl> stand in a line, one behind another. For every kid, <Hl on={hl[1] ?? NEVER}>at most 2 of the kids in front of them are taller than them</Hl>. <Hl on={hl[2] ?? NEVER}>How many orders</Hl> of the ten kids are possible?</>
    ) : (
      <><Hl on={hl[0] ?? NEVER}>Six</Hl> kids of different heights stand in a line, one behind another. For every kid, <Hl on={hl[1] ?? NEVER}>at most 3</Hl> of the kids in front of them are taller than them. How many orders of the six kids are possible?</>
    )}
  </div>
);

export const mergePlans = (...ps: Record<number, Mv[]>[]) => {
  const out: Record<number, Mv[]> = {};
  ps.forEach((p) => Object.entries(p).forEach(([k, v]) => ((out[Number(k)] ??= []).push(...v))));
  return out;
};

type PK = { kids: number[]; plan: Record<number, Mv[]>; appear?: Record<number, number>; x0?: (k: number) => number; color?: (k: number, f: number) => string | undefined; ring?: (k: number, f: number) => string | undefined; num?: number | ((k: number) => number); op?: number; fy?: number; s?: number; dx?: (k: number) => number };
/** Kids that follow a move plan (x from `trk`), appearing at their `appear` frame. */
export const PlanKids: React.FC<PK> = ({ kids, plan, appear, x0, color, ring, num = 1, op = 1, fy, s }) => {
  const f = useCurrentFrame();
  return (
    <>
      {kids.map((k) => {
        const tr = trk(f, x0 ? x0(k) : PAD, plan[k]);
        const a = appear?.[k];
        const o = (a === undefined ? 1 : ease(f, a, 10)) * op;
        return <Kid key={k} k={k} x={tr.x} lift={tr.lift} op={o} color={color?.(k, f)} ring={ring?.(k, f)} num={typeof num === 'function' ? num(k) : num} fy={fy} s={s} />;
      })}
    </>
  );
};

/** Right-hand tally row: `i` = row number (0-based). */
export const Tally: React.FC<{ i: number; text: string; start: number; end?: number }> = ({ i, text, start, end }) => (
  <Lbl x={1340} y={260 + 80 * i} start={start} end={end} size={52} color={PURPLE} w={540}>{text}</Lbl>
);

/** A row like `1 · 2 · 3`: item j sits at x + step*j (centre), its dot half a step to the left. */
export const Items: React.FC<{ x: number; y: number; items: { t: string; start: number; end?: number; color?: string }[]; step?: number; size?: number; end?: number }> = ({ x, y, items, step = 76, size = 64, end: allEnd }) => (
  <>
    {items.map((it, j) => (
      <div key={j}>
        {j > 0 && <Lbl x={x + step * j - step / 2} y={y} w={step} align="center" size={size} color={C.muted} start={it.start} end={it.end ?? allEnd}>·</Lbl>}
        <Lbl x={x + step * j} y={y} w={step} align="center" size={size} weight={900} color={it.color ?? C.ink} start={it.start} end={it.end ?? allEnd}>{it.t}</Lbl>
      </div>
    ))}
  </>
);
