import { Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { at, type Scene } from '../../lib/Explainer';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-22-ball-in-cut-cone';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

/** Frame (scene-relative) of 0-based line i, a fraction t into it (same numbering as the brief). */
export const L = (scene: Scene, i: number, t = 0) => at(scene, i, t);
export const NEVER = 1e9;
export const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));

// remainder colours (same on both axes): 0 green, 1 purple, 2 amber
export const RC = ['#0cc281', '#7b61ff', '#f59e0b'];
export const RED = C.red;
export const NAVY = '#1e3a8a';
export const BLUE = '#3c83f6'; // case 1: same box
export const PINK = '#e0529c'; // case 2: rows / columns
export const TEAL = '#0891b2'; // spread-out patterns
export const tc = (r: number, s: string) => `{\\color{${RC[r % 3]}}${s}}`;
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


// ---------------------------------------------------------------- colours
export const GREEN = '#0cc281'; // r = 4 (top)
export const PURPLE = '#7b61ff'; // R = 9 (bottom)
export const ORANGE = '#f59f0a'; // height / right triangle / slant highlight
export const AMBER = '#f5b800';
export const tP = (s: string) => `{\\color{#7b61ff}${s}}`;
export const tGn = (s: string) => `{\\color{#0cc281}${s}}`;
export const tO = (s: string) => `{\\color{#f59f0a}${s}}`;

export type XY = [number, number];
export const Svg: React.FC<{ children: React.ReactNode; o?: number }> = ({ children, o = 1 }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0, opacity: o }} width={1920} height={1080}>{children}</svg>
);

// ---------------------------------------------------------------- 2D cross-section (maths coords, y up)
export type Map2 = { ox: number; oy: number; s: number };
export const P2 = (m: Map2, p: XY): XY => [m.ox + m.s * p[0], m.oy - m.s * p[1]];
/** Touch point of the circle with the right slant (corner (r,h) to (R,0)); the circle has radius h/2. */
export const touch = (R: number, r: number, h: number): XY => [r + (r * (R - r)) / (R + r), h - (r * h) / (R + r)];

export const Trap2D: React.FC<{ m: Map2; R: number; r: number; h: number; o?: number; circ?: number; glow?: number }> = ({ m, R, r, h, o = 1, circ = 1, glow = 0 }) => {
  const pts = [[-R, 0], [R, 0], [r, h], [-r, h]].map((p) => P2(m, p as XY).join(',')).join(' ');
  const [cx, cy] = P2(m, [0, h / 2]);
  return (
    <g opacity={o}>
      <polygon points={pts} fill="#fff" stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
      <circle cx={cx} cy={cy} r={(h / 2) * m.s} fill="rgba(123,97,255,0.10)" stroke="#555" strokeWidth={5} opacity={circ} />
      {glow > 0 && <circle cx={cx} cy={cy} r={(h / 2) * m.s} fill="none" stroke={AMBER} strokeWidth={14} opacity={glow * 0.6} />}
    </g>
  );
};

export const Seg: React.FC<{ m: Map2; a: XY; b: XY; color: string; w?: number; start: number; end?: number; dash?: string; dur?: number }> = ({ m, a, b, color, w = 10, start, end, dash, dur = 14 }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const p = ease(f, start, dur);
  const [x1, y1] = P2(m, a);
  const [x2, y2] = P2(m, b);
  return <line x1={x1} y1={y1} x2={x1 + (x2 - x1) * p} y2={y1 + (y2 - y1) * p} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} opacity={o} />;
};

export const Dot2: React.FC<{ m: Map2; p: XY; color?: string; r?: number; start: number; end?: number }> = ({ m, p, color = C.ink, r = 15, start, end }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const [x, y] = P2(m, p);
  return <circle cx={x} cy={y} r={r * pop(f, start, fps)} fill={color} stroke="#fff" strokeWidth={4} opacity={o} />;
};

/** n small tick marks across the middle of segment a-b. */
export const Ticks: React.FC<{ m: Map2; a: XY; b: XY; n: number; color: string; start: number; end?: number }> = ({ m, a, b, n, color, start, end }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const [x1, y1] = P2(m, a);
  const [x2, y2] = P2(m, b);
  const dx = x2 - x1, dy = y2 - y1;
  const L0 = Math.hypot(dx, dy);
  const ux = dx / L0, uy = dy / L0;
  const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
  return (
    <g opacity={o}>
      {range(n).map((i) => {
        const t = (i - (n - 1) / 2) * 16;
        const cx = mx + ux * t, cy = my + uy * t;
        return <line key={i} x1={cx - uy * 16} y1={cy + ux * 16} x2={cx + uy * 16} y2={cy - ux * 16} stroke={color} strokeWidth={6} strokeLinecap="round" />;
      })}
    </g>
  );
};

/** Right-angle square at `at`, sides going toward directions d1 and d2 (maths coords, unit-ish). */
export const RightAngle: React.FC<{ m: Map2; at: XY; d1: XY; d2: XY; size?: number; color: string; start: number }> = ({ m, at, d1, d2, size = 30, color, start }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10);
  if (o <= 0) return null;
  const [x, y] = P2(m, at);
  const a: XY = [x + d1[0] * size, y - d1[1] * size];
  const b: XY = [x + d2[0] * size, y - d2[1] * size];
  const c: XY = [a[0] + d2[0] * size, a[1] - d2[1] * size];
  return <polyline points={`${a.join(',')} ${c.join(',')} ${b.join(',')}`} fill="none" stroke={color} strokeWidth={6} opacity={o} />;
};

export const Poly2: React.FC<{ m: Map2; pts: XY[]; fill: string; stroke?: string; start: number; end?: number; dash?: string; sw?: number }> = ({ m, pts, fill, stroke, start, end, dash, sw = 6 }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return <polygon points={pts.map((p) => P2(m, p).join(',')).join(' ')} fill={fill} stroke={stroke ?? 'none'} strokeWidth={sw} strokeDasharray={dash} strokeLinejoin="round" opacity={o} />;
};

/** Label centred on a maths point plus a pixel offset. */
export const At: React.FC<{ m: Map2; p: XY; dx?: number; dy?: number; start: number; end?: number; color?: string; size?: number; children: React.ReactNode }> = ({ m, p, dx = 0, dy = 0, start, end, color = C.ink, size = 56, children }) => {
  const [x, y] = P2(m, p);
  return <Lbl x={x + dx} y={y + dy - size * 0.62} w={400} align="center" size={size} color={color} start={start} end={end}>{children}</Lbl>;
};

// ---------------------------------------------------------------- 3D frustum (two ellipses + glass ball)
export type F3 = { cx: number; cb: number; s: number; R: number; r: number; h: number };
const K3 = 0.3;
export const P3 = (g: F3, x: number, z: number): XY => [g.cx + g.s * x, g.cb - g.s * z];

export const Arrow2: React.FC<{ a: XY; b: XY; color: string; w?: number; o?: number }> = ({ a, b, color, w = 9, o = 1 }) => {
  if (o <= 0) return null;
  const dx = b[0] - a[0], dy = b[1] - a[1];
  const L0 = Math.hypot(dx, dy);
  const ux = dx / L0, uy = dy / L0;
  const head = (p: XY, s: number) => {
    const bx = p[0] - ux * 30 * s, by = p[1] - uy * 30 * s;
    return `${p[0]},${p[1]} ${bx - uy * 16},${by + ux * 16} ${bx + uy * 16},${by - ux * 16}`;
  };
  return (
    <g opacity={o}>
      <line x1={a[0] + ux * 20} y1={a[1] + uy * 20} x2={b[0] - ux * 20} y2={b[1] - uy * 20} stroke={color} strokeWidth={w} strokeLinecap="round" />
      <polygon points={head(a, -1)} fill={color} />
      <polygon points={head(b, 1)} fill={color} />
    </g>
  );
};

export const Frus3D: React.FC<{ g: F3; id: string; o?: number; glow?: number; ring?: number; dots?: number; diam?: number; slant?: number; radii?: number; rText?: string; RText?: string; slice?: number }> = ({ g, id, o = 1, glow = 0, ring = 0, dots = 0, diam = 0, slant = 0, radii = 0, rText = 'r = 4', RText = 'R = 9', slice = 0 }) => {
  const f = useCurrentFrame();
  const { R, r, h, s } = g;
  const rho = (h / 2) * s;
  const [bx, by] = P3(g, 0, 0);
  const [tx, ty] = P3(g, 0, h);
  const [bcx, bcy] = P3(g, 0, h / 2);
  const pul = 0.6 + 0.4 * Math.sin((f / 30) * Math.PI * 2);
  const [px, pz] = touch(R, r, h);
  const [rx0, ry0] = P3(g, 0, pz);
  const corners = [P3(g, -R, 0), P3(g, R, 0), P3(g, r, h), P3(g, -r, h)].map((p) => p.join(',')).join(' ');
  const frontArc = `M ${bx - R * s} ${by} A ${R * s} ${R * s * K3} 0 0 0 ${bx + R * s} ${by}`;
  const backArc = `M ${bx - R * s} ${by} A ${R * s} ${R * s * K3} 0 0 1 ${bx + R * s} ${by}`;
  return (
    <Svg o={o}>
      <defs>
        <radialGradient id={`${id}-ball`} cx="0.36" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#ffffff" stopOpacity={0.95} />
          <stop offset="0.35" stopColor="#c9bdff" stopOpacity={0.9} />
          <stop offset="1" stopColor="#6a52e6" stopOpacity={0.9} />
        </radialGradient>
        <filter id={`${id}-blur`}><feGaussianBlur stdDeviation={10} /></filter>
      </defs>
      <polygon points={corners} fill="rgba(123,97,255,0.07)" />
      <path d={backArc} fill="none" stroke="#9a9fb0" strokeWidth={4} strokeDasharray="10 9" />
      {glow > 0 && <circle cx={bcx} cy={bcy} r={rho + 14} fill={AMBER} opacity={glow * pul * 0.75} filter={`url(#${id}-blur)`} />}
      <circle cx={bcx} cy={bcy} r={rho} fill={`url(#${id}-ball)`} stroke="#4b39c9" strokeWidth={3} />
      <ellipse cx={bcx} cy={bcy} rx={rho} ry={rho * K3} fill="none" stroke="#fff" strokeWidth={3} opacity={0.55} />
      <ellipse cx={bcx - rho * 0.35} cy={bcy - rho * 0.45} rx={rho * 0.16} ry={rho * 0.1} fill="#fff" opacity={0.85} transform={`rotate(-30 ${bcx - rho * 0.35} ${bcy - rho * 0.45})`} />
      <path d={frontArc} fill="rgba(123,97,255,0.05)" stroke={C.ink} strokeWidth={6} />
      <ellipse cx={tx} cy={ty} rx={r * s} ry={r * s * K3} fill="rgba(255,255,255,0.45)" stroke={C.ink} strokeWidth={6} />
      <line x1={bx - R * s} y1={by} x2={tx - r * s} y2={ty} stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
      <line x1={bx + R * s} y1={by} x2={tx + r * s} y2={ty} stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
      {slant > 0 && <line x1={bx + R * s} y1={by} x2={tx + r * s} y2={ty} stroke={ORANGE} strokeWidth={14} strokeLinecap="round" opacity={slant} />}
      {ring > 0 && (
        <g opacity={ring}>
          <ellipse cx={rx0} cy={ry0} rx={px * s} ry={px * s * K3} fill="none" stroke={AMBER} strokeWidth={7} />
        </g>
      )}
      {dots > 0 && (
        <g opacity={dots}>
          <circle cx={bx} cy={by} r={13} fill={AMBER} stroke={C.ink} strokeWidth={4} />
          <circle cx={tx} cy={ty} r={13} fill={AMBER} stroke={C.ink} strokeWidth={4} />
        </g>
      )}
      {diam > 0 && <Arrow2 a={[bx, by]} b={[tx, ty]} color={PURPLE} o={diam} />}
      {radii > 0 && (
        <g opacity={radii}>
          <line x1={tx} y1={ty} x2={tx + r * s} y2={ty} stroke={GREEN} strokeWidth={8} strokeLinecap="round" />
          <circle cx={tx} cy={ty} r={9} fill={GREEN} />
          <line x1={bx} y1={by} x2={bx + R * s} y2={by} stroke={PURPLE} strokeWidth={8} strokeLinecap="round" />
          <circle cx={bx} cy={by} r={9} fill={PURPLE} />
          <text x={tx + r * s * 0.5} y={ty - r * s * K3 - 20} textAnchor="middle" fontSize={52} fontWeight={900} fill={GREEN} stroke="#fff" strokeWidth={8} paintOrder="stroke">{rText}</text>
          <text x={bx + R * s * 0.5} y={by + R * s * K3 + 56} textAnchor="middle" fontSize={52} fontWeight={900} fill={PURPLE} stroke="#fff" strokeWidth={8} paintOrder="stroke">{RText}</text>
        </g>
      )}
      {slice > 0 && (
        <polygon points={`${bx - R * s * slice - 26},${ty - 40} ${bx + R * s * slice + 26},${ty - 40} ${bx + R * s * slice + 26},${by + 30} ${bx - R * s * slice - 26},${by + 30}`} fill="rgba(60,131,246,0.20)" stroke="#3c83f6" strokeWidth={5} />
      )}
    </Svg>
  );
};

/** Round "?" badge. */
export const QBadge: React.FC<{ x: number; y: number; color: string; start: number; size?: number }> = ({ x, y, color, start, size = 36 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = pop(f, start, fps);
  if (s <= 0.01) return null;
  return (
    <Svg>
      <g transform={`translate(${x} ${y}) scale(${s})`}>
        <circle r={size} fill="#fff" stroke={color} strokeWidth={8} />
        <text y={size * 0.38} textAnchor="middle" fontSize={size * 1.15} fontWeight={900} fill={color}>?</text>
      </g>
    </Svg>
  );
};

// ---------------------------------------------------------------- question card + choices
export const CHOICES = ['266π', '388π', '507π', '532π', '676π'];
export const ChoicePills: React.FC<{ x: number; y: number; start: (i: number) => number; size?: number; gap?: number; green?: number; greenT?: number; red?: number; always?: boolean }> = ({ x, y, start, size = 48, gap = 24, green, greenT = NEVER, red, always }) => {
  const f = useCurrentFrame();
  const g = ease(f, greenT, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap }}>
      {CHOICES.map((c, i) => {
        const isG = green === i && g > 0;
        const isR = red === i;
        return (
          <div key={i} style={{ ...(always ? {} : fadeUp(f, start(i), 10)), background: isG ? C.green : isR ? C.red : C.card, color: isG || isR ? '#fff' : C.ink, borderRadius: 18, padding: '10px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap', transform: isG ? `scale(${1 + 0.08 * Math.sin(g * Math.PI)})` : undefined }}>
            <span style={{ color: isG || isR ? '#fff' : C.muted, fontSize: size * 0.72, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

export const QuestionCard: React.FC<{ x: number; y: number; w: number; size: number; hl?: number[]; o?: number }> = ({ x, y, w, size, hl = [], o = 1 }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 36px', fontSize: size, fontWeight: 700, lineHeight: 1.4, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: o }}>
    A cone has its <Hl on={hl[0] ?? NEVER}>top cut off</Hl>, parallel to the base. The two circular faces have <Hl on={hl[1] ?? NEVER}>radii <Tex tex="4" size={size} /> and <Tex tex="9" size={size} /></Hl>. A <Hl on={hl[2] ?? NEVER}>ball inside</Hl> touches both circular faces, and the slanted side all the way around. What is the <Hl on={hl[3] ?? NEVER}>volume</Hl> of the solid?
  </div>
);

/** Big green reveal of the answer (chime sits at `chimeAt`, the end of the line). */
export const Reveal: React.FC<{ x: number; y: number; w: number; tex: string; start: number; chimeAt: number; size?: number }> = ({ x, y, w, tex, start, chimeAt, size = 100 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = pop(f, start, fps);
  return (
    <>
      <Sequence from={chimeAt} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      {s > 0.01 && (
        <div style={{ position: 'absolute', left: x, top: y, width: w, height: size * 1.5, display: 'flex', alignItems: 'center', justifyContent: 'center', background: C.green, color: '#fff', borderRadius: 28, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)', whiteSpace: 'nowrap' }}>
          <Tex tex={tex} size={size} color="#fff" />
        </div>
      )}
    </>
  );
};

export const GN: F3 = { cx: 0, cb: 0, s: 0, R: 9, r: 4, h: 12 }; // main frustum shape (position filled in per scene)
export const mainG = (cx: number, cb: number, s: number): F3 => ({ cx, cb, s, R: 9, r: 4, h: 12 });
export const varG = (cx: number, cb: number, s: number): F3 => ({ cx, cb, s, R: 8, r: 2, h: 8 });
