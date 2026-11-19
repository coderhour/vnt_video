import { Audio, AbsoluteFill, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { NUNITO } from '../../lib/fonts';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti, Mark } from '../../lib/ui';
import { SPEECH } from './speech';

export const SLUG = '2026-11-18-lamp-shadow-walk';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`);
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const G = C.primary; // Zoe and her numbers
const PU = C.violet; // the lamp, H
const OK = C.green;
const RED = C.red;
const INK = C.ink;
const MUT = C.muted;
const BLUE = C.blue;
const LAMPC = '#f5b301'; // lamp light
const SHADOW = '#69707f';
const T = String.raw;
const FONT = `${NUNITO}, sans-serif`;

const vis = (f: number, start: number, end?: number) => ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
const pulse = (f: number, t: number) => 1 + 0.25 * Math.max(0, 1 - Math.abs(f - t - 8) / 10);
const lerp = (a: [number, number], m: number) => a[0] + (a[1] - a[0]) * m;

/** Frame (inside the scene) where `word` (nth occurrence) starts being spoken in line i, from the WAV's speech span and silence gaps. */
const wt = (s: Scene, i: number, word: string, nth = 0, off = 0): number => {
  const l = s.lines[i];
  const txt = l.text;
  let idx = -1;
  for (let k = 0; k <= nth; k++) {
    idx = txt.indexOf(word, idx + 1);
    if (idx < 0) throw new Error(`word "${word}" #${nth} not in ${s.id}[${i}]: ${txt}`);
  }
  const before = txt.slice(0, idx).replace(/<[^>]+>\s?/g, '');
  const plain = txt.replace(/<[^>]+>\s?/g, '');
  const sp = SPEECH[`${s.id}:${i}`];
  const gaps = [...sp.gaps].filter((g) => g[0] > sp.a + 3 && g[1] < sp.b - 3).sort((x, y) => x[0] - y[0]);
  const D = sp.b - sp.a - gaps.reduce((acc, g) => acc + (g[1] - g[0]), 0);
  let remain = (before.length / plain.length) * D;
  let cur = sp.a;
  for (const g of gaps) {
    const seg = g[0] - cur;
    if (remain <= seg) break;
    remain -= seg;
    cur = g[1];
  }
  // a pause tag sitting right before the word: start after the pause
  return l.from + Math.round(cur + remain) + off;
};
/** End of line i's speech. */
const wend = (s: Scene, i: number, off = 0) => s.lines[i].from + SPEECH[`${s.id}:${i}`].b + off;

// ---------- html pieces ----------
const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;

const Card: React.FC<{ x: number; y: number; w: number; start: number; end?: number; color?: string; style?: React.CSSProperties; children?: React.ReactNode }> = ({ x, y, w, start, end, color, style, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 28px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', border: color ? `6px solid ${color}` : undefined, ...fadeUp(f, start), opacity: vis(f, start, end), ...style }}>
      {children}
    </div>
  );
};
const Tag: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; children: React.ReactNode }> = ({ x, y, start, end, color = PU, size = 46, children }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end);
  return <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '6px 26px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - o) * 14}px)` }}>{children}</div>;
};
const TexAt: React.FC<{ x: number; y: number; tex: string; start: number; end?: number; size?: number; color?: string; box?: string }> = ({ x, y, tex, start, end, size = 58, color = INK, box }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - o) * 16}px)`, ...(box ? { border: `6px solid ${box}`, borderRadius: 20, padding: '2px 22px', background: C.card } : {}) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};
/** The same maths line growing in stages: each item swaps in (crossfade-free) at its frame. */
const TexSeq: React.FC<{ x: number; y: number; items: { tex: string; at: number }[]; end?: number; size?: number; color?: string; box?: string }> = ({ x, y, items, end, size = 58, color = INK, box }) => {
  const f = useCurrentFrame();
  const endO = end === undefined ? 1 : 1 - ease(f, end, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: endO }}>
      {items.map((it, i) => {
        const nxt = items[i + 1];
        const o = ease(f, it.at, i === 0 ? 12 : 8) * (nxt && f >= nxt.at + 8 ? 0 : 1);
        if (o <= 0.01) return null;
        return (
          <div key={i} style={{ position: i === 0 ? 'relative' : 'absolute', left: 0, top: 0, opacity: o, transform: i === 0 ? `translateY(${(1 - o) * 16}px)` : undefined, ...(box ? { border: `6px solid ${box}`, borderRadius: 20, padding: '2px 22px', background: C.card } : {}) }}>
            <Tex tex={it.tex} size={size} color={color} />
          </div>
        );
      })}
    </div>
  );
};
const Txt: React.FC<{ x: number; y: number; start: number; end?: number; w?: number; size?: number; color?: string; align?: 'left' | 'center'; children: React.ReactNode }> = ({ x, y, start, end, w = 800, size = 48, color = INK, align = 'left', children }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end);
  return <div style={{ position: 'absolute', left: align === 'center' ? x - w / 2 : x, top: y, width: w, fontSize: size, fontWeight: 800, color, textAlign: align, lineHeight: 1.25, opacity: o, transform: `translateY(${(1 - o) * 16}px)` }}>{children}</div>;
};

/** Answer badge with optional chime (place after Confetti). */
const Badge: React.FC<{ x: number; y: number; w?: number; text: React.ReactNode; start: number }> = ({ x, y, w = 360, text, start }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = pop(f, start, fps);
  return (
    <>
      <Sequence from={start} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      {s > 0 && (
        <div style={{ position: 'absolute', left: x - w / 2, top: y - 80, width: w, height: 160, borderRadius: 80, background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 28, fontSize: 88, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
          {text}
        </div>
      )}
    </>
  );
};

// ---------- the figure ----------
type Cfg = { lamp: [number, number]; h: [number, number]; f1: [number, number]; t1: [number, number]; f2: [number, number]; t2: [number, number]; sc: [number, number]; color: string; bx: number; txt: { h: string; s1: string; s2: string; w: string } };
// Off-scale until the answer: lamp 420 vs Zoe 150, spot 1 feet 189 / tip 294, spot 2 feet 342 / tip 532 (verify.py checks the ratios).
// To-scale (m = 1): 30 px per foot (lamp 600 = 20 ft, Zoe 150 = 5 ft, feet 360 = 12 ft, tips 480 / 720).
const ZC: Cfg = { lamp: [420, 600], h: [150, 150], f1: [189, 360], t1: [294, 480], f2: [342, 540], t2: [532, 720], sc: [1, 0.8], color: G, bx: 190, txt: { h: '5', s1: '4', s2: '6', w: '6' } };
// Variant (Sam 6 ft, shadows 3 and 5, walk 10): off-scale lamp 570, to-scale 15 px per foot.
const VC: Cfg = { lamp: [570, 540], h: [150, 90], f1: [252, 225], t1: [342, 270], f2: [420, 375], t2: [570, 450], sc: [0.92, 0.92], color: BLUE, bx: 150, txt: { h: '6', s1: '3', s2: '5', w: '10' } };
const GY = 725;
type Geo = { bx: number; L: number; h: number; f1: number; t1: number; f2: number; t2: number; X: (x: number) => number; Y: (y: number) => number; color: string; txt: Cfg['txt'] };
const mkGeo = (c: Cfg, m: number): Geo => {
  const s = lerp(c.sc, m);
  return { bx: c.bx, L: lerp(c.lamp, m) * s, h: lerp(c.h, m) * s, f1: lerp(c.f1, m) * s, t1: lerp(c.t1, m) * s, f2: lerp(c.f2, m) * s, t2: lerp(c.t2, m) * s, X: (x) => c.bx + x, Y: (y) => GY - y, color: c.color, txt: c.txt };
};

const Person: React.FC<{ x: number; top: number; color: string; o: number }> = ({ x, top, color, o }) =>
  o <= 0.01 ? null : (
    <g opacity={o}>
      <rect x={x - 17} y={top + 34} width={34} height={GY - top - 34} rx={15} fill={color} />
      <circle cx={x} cy={top + 17} r={17} fill={color} />
    </g>
  );

const Halo: React.FC<{ x: number; y: number; o?: number; size?: number; color?: string; anchor?: 'start' | 'middle' | 'end'; halo?: number; children: React.ReactNode }> = ({ x, y, o = 1, size = 52, color = INK, anchor = 'middle', halo = 0.22, children }) =>
  o <= 0.01 ? null : (
    <text x={x} y={y} fontSize={size} fontWeight={900} fill={color} textAnchor={anchor} opacity={o} fontFamily={FONT} stroke={C.bg} strokeWidth={size * halo} paintOrder="stroke" strokeLinejoin="round">
      {children}
    </text>
  );

type FigP = {
  v?: 'z' | 's';
  m?: number;
  p1?: number;
  p2?: number;
  g1?: number; // spot 1 ghost factor
  g2?: number;
  sh1?: number;
  sh2?: number;
  r1?: number;
  r2?: number;
  walk?: number;
  glow?: number;
  shift?: number;
  under?: (g: Geo) => React.ReactNode;
  over?: (g: Geo) => React.ReactNode;
};
const Fig: React.FC<FigP> = ({ v = 'z', m = 0, p1 = 1, p2 = 1, g1 = 1, g2 = 1, sh1 = 1, sh2 = 1, r1 = 1, r2 = 1, walk = 0, glow = 0, shift = 0, under, over }) => {
  const g = mkGeo(v === 'z' ? ZC : VC, m);
  const { X, Y } = g;
  const o1 = p1 * g1;
  const o2 = p2 * g2;
  const ray = (t: number, r: number, o: number) => {
    const x2 = X(0) + (X(t) - X(0)) * r;
    const y2 = Y(g.L) + (GY - Y(g.L)) * r;
    return (
      o * r > 0.01 && (
        <g opacity={o}>
          <line x1={X(0)} y1={Y(g.L)} x2={x2} y2={y2} stroke={LAMPC} strokeWidth={16} opacity={0.22} strokeLinecap="round" />
          <line x1={X(0)} y1={Y(g.L)} x2={x2} y2={y2} stroke={LAMPC} strokeWidth={4.5} strokeLinecap="round" />
        </g>
      )
    );
  };
  const color = g.color;
  return (
    <Stage>
      <g transform={`translate(${shift} 0)`}>
        {under?.(g)}
        <line x1={X(-70)} y1={GY} x2={X(g.t2 + 90)} y2={GY} stroke="#c3c9d6" strokeWidth={8} strokeLinecap="round" />
        {[
          [g.f1, g.t1, sh1, o1],
          [g.f2, g.t2, sh2, o2],
        ].map(([f0, t0, s, o], i) => (
          <rect key={i} x={X(f0)} y={GY + 4} width={Math.max(0, (t0 - f0) * s)} height={52} rx={14} fill={SHADOW} opacity={0.85 * o} />
        ))}
        <rect x={X(0) - 7} y={Y(g.L)} width={14} height={g.L} fill="#6b7280" />
        <rect x={X(0) - 26} y={GY - 8} width={52} height={12} rx={6} fill="#6b7280" />
        {ray(g.t1, r1, o1)}
        {ray(g.t2, r2, o2)}
        <circle cx={X(0)} cy={Y(g.L)} r={58 + 14 * glow} fill={LAMPC} opacity={0.2 + 0.2 * glow} />
        <circle cx={X(0)} cy={Y(g.L)} r={26} fill={LAMPC} stroke="#d99a00" strokeWidth={4} />
        <Person x={X(g.f1)} top={Y(g.h)} color={color} o={o1} />
        <Person x={X(g.f2)} top={Y(g.h)} color={color} o={o2} />
        {walk > 0.01 && (
          <g opacity={p1 * p2}>
            <line x1={X(g.f1) + 30} y1={Y(g.h * 0.4)} x2={X(g.f1) + 30 + (X(g.f2) - X(g.f1) - 64) * walk} y2={Y(g.h * 0.4)} stroke={BLUE} strokeWidth={9} strokeLinecap="round" />
            {walk > 0.9 && <path d={`M${X(g.f2) - 46} ${Y(g.h * 0.4) - 15} L${X(g.f2) - 30} ${Y(g.h * 0.4)} L${X(g.f2) - 46} ${Y(g.h * 0.4) + 15}`} stroke={BLUE} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" />}
          </g>
        )}
        {over?.(g)}
      </g>
    </Stage>
  );
};

/** Standard figure labels: height, the two shadows (white, inside the bars), the walk, the lamp. */
const Labels: React.FC<{ g: Geo; hl1?: number; hl2?: number; sl1?: number; sl2?: number; wk?: number; lamp?: { t: string; o: number; size?: number; color?: string }; px?: Partial<Record<'h' | 's1' | 's2' | 'w', number>>; hlSide?: boolean; s1ink?: boolean }> = ({ g, hl1 = 0, hl2 = 0, sl1 = 0, sl2 = 0, wk = 0, lamp, px = {}, s1ink }) => {
  const { X, Y } = g;
  const sz = (k: 'h' | 's1' | 's2' | 'w') => 52 * (px[k] ?? 1);
  return (
    <>
      <Halo x={X(g.f1) - 28} y={Y(g.h / 2) + 18} anchor="end" o={hl1} color={g.color} size={sz('h')}>{g.txt.h}</Halo>
      <Halo x={X(g.f2) + 28} y={Y(g.h / 2) + 18} anchor="start" o={hl2} color={g.color} size={sz('h')}>{g.txt.h}</Halo>
      {s1ink ? (
        <Halo x={X((g.f1 + g.t1) / 2)} y={GY + 44} o={sl1} color={INK} size={sz('s1')}>{g.txt.s1}</Halo>
      ) : (
        <text x={X((g.f1 + g.t1) / 2)} y={GY + 44} fontSize={sz('s1')} fontWeight={900} fill="#fff" textAnchor="middle" opacity={sl1} fontFamily={FONT}>{g.txt.s1}</text>
      )}
      <text x={X((g.f2 + g.t2) / 2)} y={GY + 44} fontSize={sz('s2')} fontWeight={900} fill="#fff" textAnchor="middle" opacity={sl2} fontFamily={FONT}>{g.txt.s2}</text>
      <Halo x={X((g.f1 + g.f2) / 2)} y={Y(g.h * 0.4) - 20} o={wk} color={BLUE} size={sz('w')}>{g.txt.w}</Halo>
      {lamp && <Halo x={X(0) + 40} y={Y(g.L * 0.5) + 24} anchor="start" o={lamp.o} color={lamp.color ?? PU} size={lamp.size ?? 80}>{lamp.t}</Halo>}
    </>
  );
};

/** Bracket under the ground (x1 → x2 from the post), label sitting on the line. */
const Brk: React.FC<{ g: Geo; x1?: number; x2: number; label: React.ReactNode; color?: string; dashed?: boolean; o: number; size?: number }> = ({ g, x1 = 0, x2, label, color = LAMPC, dashed, o, size = 52 }) => {
  if (o <= 0.01) return null;
  const y = GY + 90;
  const xa = g.X(x1);
  const xb = g.X(x2);
  return (
    <g opacity={o}>
      <line x1={xa} y1={y} x2={xb} y2={y} stroke={color} strokeWidth={8} strokeDasharray={dashed ? '18 12' : undefined} strokeLinecap="round" />
      <line x1={xa} y1={y - 16} x2={xa} y2={y + 16} stroke={color} strokeWidth={8} strokeLinecap="round" />
      <line x1={xb} y1={y - 16} x2={xb} y2={y + 16} stroke={color} strokeWidth={8} strokeLinecap="round" />
      <Halo x={(xa + xb) / 2} y={y + size * 0.34} color={color === LAMPC ? '#b07d00' : color} size={size} halo={0.36}>{label}</Halo>
    </g>
  );
};

const Poly: React.FC<{ pts: [number, number][]; fill: string; o: number; stroke?: string }> = ({ pts, fill, o, stroke }) =>
  o <= 0.01 ? null : <polygon points={pts.map((p) => p.join(',')).join(' ')} fill={fill} opacity={o} stroke={stroke} strokeWidth={stroke ? 4 : 0} />;

const Ring: React.FC<{ x: number; y: number; r: number; color: string; o: number }> = ({ x, y, r, color, o }) =>
  o <= 0.01 ? null : <circle cx={x} cy={y} r={r} fill="none" stroke={color} strokeWidth={7} opacity={o} />;

/** Right-angle mark with its corner at (x, y); dx/dy = ±1 point into the triangle. */
const RA: React.FC<{ x: number; y: number; dx: number; dy: number; o: number; s?: number }> = ({ x, y, dx, dy, o, s = 36 }) =>
  o <= 0.01 ? null : <path d={`M${x + dx * s} ${y} L${x + dx * s} ${y - dy * s} L${x} ${y - dy * s}`} stroke={INK} strokeWidth={6} fill="none" opacity={o} />;

/** Pulse on a figure label size. */
const px1 = (f: number, t: number) => pulse(f, t);

// ---------- question card (question / try1 / pause) ----------
const PX = 830; // right panel
const PW = 1050;
const QCard: React.FC<{ scene: Scene; y?: number; size: number; marks?: boolean }> = ({ scene, y = 150, size, marks = true }) => {
  const M = (i: number, word: string, text: string) => (marks ? <Mark on={wt(scene, i, word)}>{text}</Mark> : <>{text}</>);
  return (
    <Card x={PX} y={y} w={PW} start={0} style={{ fontSize: size, fontWeight: 600, lineHeight: 1.3, padding: '14px 28px 18px' }}>
      <div style={{ display: 'inline-block', background: PU, color: '#fff', borderRadius: 999, padding: '2px 20px', fontSize: 30, fontWeight: 800, marginBottom: 6 }}>AMC 8-style</div>
      <div>
        {M(0, 'five feet', 'Zoe is 5 feet tall')} and stands near a lamp post on flat ground. {M(1, 'four feet', 'Her shadow is 4 feet long.')} {M(2, 'six feet', 'She walks 6 feet')} straight away from the post, and {M(2, 'now six', 'her shadow is now 6 feet long.')} {M(3, 'How tall', 'How tall is the lamp post, in feet?')}
      </div>
    </Card>
  );
};
const CH = ['9', '10', '12', '15', '20'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulseAt?: (i: number) => number }> = ({ x, y, size, pulseAt }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18, whiteSpace: 'nowrap' }}>
      {CH.map((c, i) => {
        const s = pulseAt ? pulse(f, pulseAt(i)) : 1;
        return (
          <div key={i} style={{ background: C.card, borderRadius: 18, padding: '8px 22px', display: 'flex', alignItems: 'center', gap: 10, fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', transform: `scale(${s})` }}>
            <span style={{ color: C.muted, fontSize: size * 0.7, fontWeight: 800 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

/** Smaller countdown ring (the figure owns the left half). */
const SmallCount: React.FC<{ scene: Scene; cx: number; top: number; k?: number }> = ({ scene, cx, top, k = 0.55 }) => (
  <div style={{ position: 'absolute', left: cx - 230 * k, top, width: 460, height: 504, transform: `scale(${k})`, transformOrigin: '0 0' }}>
    <Countdown scene={scene} seconds={5} x={230} y={260} tick={TICK} />
  </div>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tWalk = wt(scene, 0, 'six feet');
  const tH = wt(scene, 0, 'height');
  return (
    <Bg>
      <Fig
        shift={480}
        g1={0.4}
        walk={ease(f, tWalk, 16)}
        glow={Math.max(0, 1 - Math.abs(f - tH - 10) / 14)}
        over={(g) => (
          <>
            <Labels g={g} wk={ease(f, tWalk, 10)} px={{ w: pulse(f, tWalk) }} lamp={{ t: '?', o: 1, size: 80 * pulse(f, tH) }} />
          </>
        )}
      />
    </Bg>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const shift = 480 * (1 - ease(f, 0, 26));
  return (
    <Bg>
      <Fig
        shift={shift}
        g1={0.4}
        walk={ease(f, wt(scene, 2, 'six feet'), 16)}
        over={(g) => (
          <Labels g={g} s1ink hl2={ease(f, wt(scene, 0, 'five'), 8)} sl1={ease(f, wt(scene, 1, 'four'), 8)} sl2={ease(f, wt(scene, 2, 'now six'), 8)} wk={ease(f, wt(scene, 2, 'six feet'), 8)} lamp={{ t: '?', o: 1 }} px={{ h: pulse(f, wt(scene, 0, 'five')), s1: pulse(f, wt(scene, 1, 'four')), s2: pulse(f, wt(scene, 2, 'now six')), w: pulse(f, wt(scene, 2, 'six feet')) }} />
        )}
      />
      <QCard scene={scene} size={42} />
      <ChoiceRow x={PX} y={600} size={54} pulseAt={(i) => wt(scene, 3, ['nine', 'ten', 'twelve', 'fifteen', 'twenty'][i])} />
    </Bg>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t0 = wt(scene, 0, 'One straight');
  const t1 = wt(scene, 1, 'never told');
  const t2 = wt(scene, 1, 'We want');
  const glow = ease(f, t0 + 20, 14) * (1 - ease(f, t1, 10));
  return (
    <Bg>
      <Fig
        g1={0.4}
        walk={1}
        glow={0.3 + 0.7 * glow}
        over={(g) => (
          <>
            <Labels g={g} s1ink hl2={1} sl1={1} sl2={1} wk={1} lamp={{ t: '?', o: 1 }} />
            <Ring x={g.X(g.f2)} y={Y0(g, g.h)} r={26} color={LAMPC} o={glow} />
            <Ring x={g.X(g.t2)} y={GY} r={26} color={LAMPC} o={glow} />
            <Ring x={g.X(g.f1)} y={Y0(g, g.h)} r={26} color={LAMPC} o={glow * 0.5} />
            <Ring x={g.X(g.t1)} y={GY} r={26} color={LAMPC} o={glow * 0.5} />
            <Brk g={g} x2={g.f1} label="?" dashed o={vis(f, t1 + 4)} size={72} />
          </>
        )}
      />
      <Card x={PX} y={170} w={PW} start={t0} color={LAMPC} style={{ fontSize: 50, fontWeight: 800, lineHeight: 1.3 }}>
        One straight ray of light: lamp top, then the top of her head, then the tip of her shadow.
      </Card>
      <Card x={PX} y={450} w={PW} start={t1} style={{ fontSize: 50, fontWeight: 800, lineHeight: 1.3 }}>
        Never told: how far Zoe starts from the post.
      </Card>
      <Tag x={PX} y={650} start={t2} color={PU} size={60}>lamp height = ?</Tag>
    </Bg>
  );
};
const Y0 = (g: Geo, y: number) => g.Y(y);

// ---------- try1 ----------
const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <Fig g1={0.4} walk={1} over={(g) => <Labels g={g} s1ink hl2={1} sl1={1} sl2={1} wk={1} lamp={{ t: '?', o: 1 }} />} />
    <QCard scene={scene} size={38} marks={false} />
    <ChoiceRow x={PX} y={452} size={50} />
    <SmallCount scene={scene} cx={1355} top={535} />
  </Bg>
);

// ---------- sol1 ----------
const Sol1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, word: string, nth = 0, off = 0) => wt(scene, i, word, nth, off);
  const tH = w(0, 'H, and');
  const tD = w(0, 'd.');
  const tBig = w(1, 'big right');
  const tSmall = w(1, 'small one');
  const tRA = w(2, 'right angle');
  const tArc = w(2, 'share the angle');
  const t5 = w(3, 'five to four');
  const tBigC = w(3, "lamp's triangle");
  const tBr = w(4, 'bottom runs');
  const tDp4 = w(4, 'd plus four');
  const tRow1 = w(5, 'four H');
  const tRow1b = w(5, "That's");
  const cardsEnd = w(5, 'four H', 0, -4);
  return (
    <Bg>
      <Fig
        p2={0}
        r2={0}
        sh2={0}
        under={(g) => (
          <>
            <Poly pts={[[g.X(0), GY], [g.X(0), g.Y(g.L)], [g.X(g.t1), GY]]} fill="rgba(123,97,255,0.16)" o={ease(f, tBig, 12)} />
            <Poly pts={[[g.X(g.f1), GY], [g.X(g.f1), g.Y(g.h)], [g.X(g.t1), GY]]} fill="rgba(12,194,129,0.30)" o={ease(f, tSmall, 12)} />
          </>
        )}
        over={(g) => {
          const ang = Math.atan2(g.L, -g.t1);
          const r = 56;
          const ax = g.X(g.t1) - r;
          const bx = g.X(g.t1) + r * Math.cos(ang);
          const by = GY - r * Math.sin(ang);
          return (
            <>
              <RA x={g.X(0)} y={GY} dx={1} dy={1} o={ease(f, tRA, 10)} />
              <RA x={g.X(g.f1)} y={GY} dx={1} dy={1} s={26} o={ease(f, tRA + 12, 10)} />
              <path d={`M${ax} ${GY} A${r} ${r} 0 0 1 ${bx} ${by}`} stroke={RED} strokeWidth={7} fill="none" opacity={ease(f, tArc, 12)} />
              <Labels g={g} hl1={ease(f, t5, 10)} sl1={ease(f, t5, 10)} lamp={{ t: 'H', o: ease(f, tH, 10) }} />
              <Brk g={g} x2={g.f1} label="d" o={vis(f, tD - 12, tBr)} />
              <Brk g={g} x2={g.t1} label="d + 4" o={vis(f, tDp4 - 8)} />
              {/* the d bracket draws at 'starting distance' */}
            </>
          );
        }}
      />
      <Card x={PX} y={300} w={720} start={t5} end={cardsEnd} color={G} style={{ fontSize: 46, fontWeight: 800 }}>
        <span style={{ color: G }}>Zoe's triangle</span>
        <div><Tex tex={T`\text{height} : \text{bottom} = 5 : 4`} size={50} /></div>
      </Card>
      <Card x={PX} y={500} w={720} start={tBigC} end={cardsEnd} color={PU} style={{ fontSize: 46, fontWeight: 800 }}>
        <span style={{ color: PU }}>The lamp's triangle</span>
        <div style={{ position: 'relative', height: 76 }}>
          <div style={{ position: 'absolute', opacity: 1 - ease(f, tBr, 10) }}><Tex tex={T`\text{height} : \text{bottom} = 5 : 4`} size={50} /></div>
          <div style={{ position: 'absolute', opacity: ease(f, tBr + 6, 10) }}><Tex tex={T`H : (d + 4) = 5 : 4`} size={50} /></div>
        </div>
      </Card>
      <TexAt x={PX} y={150} tex={T`4H = 5 \times (d + 4)`} start={tRow1} size={56} />
      <TexAt x={PX} y={225} tex={T`\phantom{4H} = 5d + 20`} start={tRow1b} size={56} />
    </Bg>
  );
};

// ---------- sol1-second ----------
const Sol1Second: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, word: string, nth = 0, off = 0) => wt(scene, i, word, nth, off);
  const tWalk = w(0, 'After the walk');
  const tDp6 = w(0, 'd plus six');
  const tSix = w(0, 'six-foot');
  const tDp12 = w(0, 'd plus twelve');
  const tNow = w(1, 'Now height');
  const t56 = w(1, 'five to six');
  const tRow2 = w(1, 'So six H');
  const tRow2b = w(1, 'or five d');
  const tBoth = w(2, 'Both have');
  const t3a = w(3, 'Six H minus');
  const t3b = w(3, 'is two H');
  const t3c = w(3, 'Sixty minus');
  const t3d = w(3, 'is forty');
  const t3e = w(3, 'So two H');
  const t3f = w(3, 'is forty', 1);
  const tTw = w(4, 'twenty');
  const tBadge = w(4, 'E.');
  const t5a = w(5, 'Four H');
  const t5b = w(5, 'is eighty');
  const t5c = w(5, 'so eighty');
  const t5d = w(5, 'and d is');
  const t5e = w(5, 'twelve');
  const t6a = w(6, 'Twelve plus');
  const t6b = w(6, 'sixteen');
  const t6c = w(6, 'Twenty to');
  const t6d = w(6, 'It works');
  const m = ease(f, tTw + 6, 34);
  const hold1 = f >= w(5, 'Four H', 0, -6); // spot 1 comes back for the check
  const gh2 = hold1 ? 0.4 : 1;
  const gh1 = hold1 ? 1 : 0.4;
  const tFade3 = w(5, 'Four H', 0, -8);
  const tFadeTop = w(6, 'Twelve plus', 0, -8);
  return (
    <Bg>
      <Fig
        m={m}
        p1={1}
        g1={gh1}
        g2={gh2}
        p2={ease(f, tWalk, 10)}
        r2={ease(f, tWalk, 14)}
        sh2={ease(f, tWalk, 14)}
        under={(g) => (
          <>
            <Poly pts={[[g.X(0), GY], [g.X(0), g.Y(g.L)], [g.X(g.t2), GY]]} fill="rgba(123,97,255,0.14)" o={ease(f, tNow, 12) * (hold1 ? 0 : 1)} />
            <Poly pts={[[g.X(g.f2), GY], [g.X(g.f2), g.Y(g.h)], [g.X(g.t2), GY]]} fill="rgba(12,194,129,0.30)" o={ease(f, tNow, 12) * (hold1 ? 0 : 1)} />
            <Poly pts={[[g.X(0), GY], [g.X(0), g.Y(g.L)], [g.X(g.t1), GY]]} fill="rgba(123,97,255,0.14)" o={ease(f, tFade3, 12) * ease(f, t6c - 10, 10) * 0 + (f >= t6a ? ease(f, t6a, 12) : 0)} />
            <Poly pts={[[g.X(g.f1), GY], [g.X(g.f1), g.Y(g.h)], [g.X(g.t1), GY]]} fill="rgba(12,194,129,0.30)" o={f >= t6a ? ease(f, t6a, 12) : 0} />
          </>
        )}
        over={(g) => (
          <>
            <Labels
              g={g}
              hl1={0}
              hl2={ease(f, t56, 10) * (hold1 ? 0 : 1)}
              sl1={0.4 * (hold1 ? 2.5 : 1)}
              sl2={ease(f, tSix, 10)}
              lamp={{ t: f >= tTw ? '20' : 'H', o: 1, color: f >= tTw ? OK : PU }}
            />
            <Halo x={g.X(g.f1) - 28} y={g.Y(g.h / 2) + 18} anchor="end" o={hold1 ? ease(f, t6c, 10) : 0} color={G}>5</Halo>
            <Brk g={g} x2={g.f2} label="d + 6" o={vis(f, tDp6, tDp12 - 4)} />
            <Brk g={g} x2={g.t2} label="d + 12" o={vis(f, tDp12) * (hold1 ? 0 : 1)} />
            <Brk g={g} x2={g.f1} label={f >= t5e ? '12' : 'd'} dashed o={vis(f, t5d, t6a - 4)} color={f >= t5e ? OK : LAMPC} />
            <Brk g={g} x2={g.t1} label={f >= t6b ? '12 + 4 = 16' : '12 + 4'} o={vis(f, t6a)} />
          </>
        )}
      />
      {/* rows 1-2 from sol1, row 2 new */}
      <TexAt x={PX} y={150} tex={T`4H = 5 \times (d + 4)`} start={-999} end={tFade3} size={56} />
      <TexSeq x={PX} y={225} end={tFade3} size={56} items={[{ tex: T`\phantom{4H} = 5d + 20`, at: -999 }, { tex: T`\phantom{4H} = \fcolorbox{#f59f0a}{#fff3d6}{$5d$} + 20`, at: tBoth }]} />
      <TexAt x={PX} y={325} tex={T`6H = 5 \times (d + 12)`} start={tRow2} end={tFade3} size={56} />
      <TexSeq x={PX} y={400} end={tFade3} size={56} items={[{ tex: T`\phantom{6H} = 5d + 60`, at: tRow2b }, { tex: T`\phantom{6H} = \fcolorbox{#f59f0a}{#fff3d6}{$5d$} + 60`, at: tBoth }]} />
      <Tag x={PX + 700} y={325} start={t56} end={t3a} color={G} size={44}>5 : 6</Tag>
      <TexSeq x={PX} y={510} end={tFade3} size={54} items={[{ tex: T`6H - 4H`, at: t3a }, { tex: T`6H - 4H = 2H`, at: t3b }]} />
      <TexSeq x={PX} y={580} end={tFade3} size={54} items={[{ tex: T`60 - 20`, at: t3c }, { tex: T`60 - 20 = 40`, at: t3d }]} />
      <TexSeq x={PX} y={650} end={tFade3} size={54} items={[{ tex: T`2H`, at: t3e }, { tex: T`2H = 40`, at: t3f }]} />
      <TexAt x={PX} y={730} tex={T`\color{#21c45d}{H = 20}`} start={tTw} end={tFade3} size={84} />
      <Confetti x={1620} y={560} start={tBadge} seed={7} />
      <Badge x={1640} y={600} w={340} start={tBadge} text={<><span>E</span><span>20</span></>} />
      {/* check */}
      <TexSeq x={PX} y={150} size={56} items={[{ tex: T`4H`, at: t5a }, { tex: T`4H = 80`, at: t5b }]} end={tFadeTop} />
      <TexSeq x={PX} y={235} size={56} items={[{ tex: T`80`, at: t5c }, { tex: T`80 = 5d + 20`, at: t5c + 18 }]} end={tFadeTop} />
      <TexSeq x={PX} y={320} size={56} items={[{ tex: T`d =`, at: t5d }, { tex: T`d = \color{#21c45d}{12}`, at: t5e }]} end={tFadeTop} />
      <TexSeq x={PX} y={170} size={60} items={[{ tex: T`12 + 4`, at: t6a }, { tex: T`12 + 4 = 16`, at: t6b }]} />
      <TexSeq x={PX} y={290} size={60} items={[{ tex: T`20 : 16 = 5 : 4`, at: t6c }, { tex: T`20 : 16 = 5 : 4\ \color{#21c45d}{\checkmark}`, at: t6d }]} />
    </Bg>
  );
};

// ---------- sol2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, word: string, nth = 0, off = 0) => wt(scene, i, word, nth, off);
  const tLine = w(0, 'Draw a flat');
  const tTop = w(1, 'Above it');
  const tHm5 = w(1, 'H minus five');
  const tD = w(1, 'd.');
  const tBel = w(2, 'Below the head');
  const t5 = w(2, 'tall side five');
  const tShw = w(2, 'the shadow.');
  const tSame = w(2, 'Same shape');
  const tWalks = w(3, 'as Zoe walks');
  const tPart = w(3, 'always the same');
  const tExtra = w(4, 'extra shadow');
  const t46 = w(4, 'four to six');
  const t2 = w(4, 'two more');
  const tWk = w(4, 'six feet walked');
  const t26 = w(5, 'Two out');
  const t13 = w(5, 'one third.');
  const tSo5 = w(5, 'So five');
  const t15 = w(6, 'fifteen');
  const tH15 = w(6, 'Add her');
  const t20 = w(6, 'twenty');
  const tWhen = w(7, 'When would');
  const e5 = w(5, 'Two out', 0, -8);
  const two = ease(f, tWalks, 12);
  const dash = ease(f, tLine, 20);
  const showF = (t: number) => ease(f, t, 12);
  return (
    <Bg>
      <Fig
        m={1}
        p2={two}
        r2={two}
        sh2={two}
        g1={1}
        walk={ease(f, tExtra + 10, 14)}
        under={(g) => (
          <>
            <Poly pts={[[g.X(0), g.Y(g.L)], [g.X(0), g.Y(g.h)], [g.X(g.f2), g.Y(g.h)]]} fill="rgba(123,97,255,0.12)" o={showF(tTop) * two} />
            <Poly pts={[[g.X(g.f2), GY], [g.X(g.f2), g.Y(g.h)], [g.X(g.t2), GY]]} fill="rgba(12,194,129,0.20)" o={showF(tBel) * two} />
            <Poly pts={[[g.X(0), g.Y(g.L)], [g.X(0), g.Y(g.h)], [g.X(g.f1), g.Y(g.h)]]} fill="rgba(123,97,255,0.30)" o={showF(tTop)} />
            <Poly pts={[[g.X(g.f1), GY], [g.X(g.f1), g.Y(g.h)], [g.X(g.t1), GY]]} fill="rgba(12,194,129,0.34)" o={showF(tBel)} />
          </>
        )}
        over={(g) => {
          const xe = g.X(0) + (g.X(g.f1) - g.X(0)) * (1 - dash);
          const xe2 = g.X(0) + (g.X(g.f2) - g.X(0)) * (1 - dash);
          const moreLen = (g.t2 - g.f2) * (2 / 6);
          return (
            <>
              <line x1={g.X(g.f1)} y1={g.Y(g.h)} x2={xe} y2={g.Y(g.h)} stroke={INK} strokeWidth={5} strokeDasharray="14 10" opacity={dash > 0 ? 1 : 0} />
              <line x1={g.X(g.f2)} y1={g.Y(g.h)} x2={xe2} y2={g.Y(g.h)} stroke={INK} strokeWidth={5} strokeDasharray="14 10" opacity={two} />
              <Halo x={g.X(g.f1 / 2)} y={g.Y(g.h) - 16} o={showF(tD)} color={PU}>d</Halo>
              {/* post: lamp above her head, and her height below */}
              <Halo x={g.X(0) - 24} y={g.Y((g.L + g.h) / 2) + 18} anchor="end" o={showF(tHm5) * (f >= t15 ? 0 : 1)} color={PU}>{'H − 5'}</Halo>
              <Halo x={g.X(0) - 24} y={g.Y((g.L + g.h) / 2) + 18} anchor="end" o={showF(t15)} color={OK}>15</Halo>
              <Halo x={g.X(g.f1) - 28} y={g.Y(g.h / 2) + 18} anchor="end" o={showF(t5)} color={G}>5</Halo>
              <Halo x={g.X((g.f1 + g.t1) / 2)} y={GY + 100} o={showF(tShw) * (1 - ease(f, tWalks, 10))} color={INK} size={46}>shadow</Halo>
              <text x={g.X((g.f1 + g.t1) / 2)} y={GY + 44} fontSize={52} fontWeight={900} fill="#fff" textAnchor="middle" fontFamily={FONT} opacity={showF(t46)}>4</text>
              <text x={g.X((g.f2 + g.t2) / 2)} y={GY + 44} fontSize={52} fontWeight={900} fill="#fff" textAnchor="middle" fontFamily={FONT} opacity={showF(t46) * two}>6</text>
              <rect x={g.X(g.t2) - moreLen} y={GY + 4} width={moreLen} height={52} rx={14} fill={LAMPC} opacity={0.9 * ease(f, t2, 10)} />
              <Halo x={g.X((g.f1 + g.f2) / 2)} y={g.Y(g.h * 0.4) - 20} o={ease(f, tWk, 10)} color={BLUE}>6</Halo>
              <Halo x={g.X(0) + 40} y={g.Y(g.L * 0.5) + 24} anchor="start" o={f >= t20 ? 1 : 0} color={OK} size={80}>{'20'}</Halo>
            </>
          );
        }}
      />
      <Card x={PX} y={170} w={PW} start={tSame} end={tWalks + 30} color={OK} style={{ fontSize: 56, fontWeight: 900, textAlign: 'center' }}>Same shape!</Card>
      <Card x={PX} y={170} w={PW} start={tPart} end={e5} color={PU} style={{ fontSize: 50, fontWeight: 800, lineHeight: 1.3 }}>
        The tall sides stay the same, so the shadow is always the same <span style={{ color: G }}>part</span> of her distance.
      </Card>
      <Tag x={PX} y={480} start={t2} end={e5} color={LAMPC} size={54}>+2 shadow</Tag>
      <Tag x={PX} y={590} start={tWk} end={e5} color={BLUE} size={54}>+6 walk</Tag>
      <TexSeq x={PX} y={150} size={64} items={[{ tex: T`\dfrac{2}{6}`, at: t26 }, { tex: T`\dfrac{2}{6} = \dfrac{1}{3}`, at: t13 }]} end={tWhen - 6} />
      <TexAt x={PX} y={335} tex={T`5 = \dfrac{1}{3} \times (H - 5)`} start={tSo5} end={tWhen - 6} size={64} />
      <TexSeq x={PX} y={510} size={64} items={[{ tex: T`H - 5`, at: w(6, 'H minus') }, { tex: T`H - 5 = 15`, at: t15 }]} end={tWhen - 6} />
      <TexSeq x={PX} y={625} size={64} items={[{ tex: T`H = 15 + 5`, at: tH15 }, { tex: T`H = 15 + 5 = \color{#21c45d}{20}`, at: t20 }]} end={tWhen - 6} />
      <Card x={PX} y={240} w={PW} start={tWhen} color={PU} style={{ fontSize: 54, fontWeight: 800, lineHeight: 1.3 }}>
        <div style={{ color: PU, marginBottom: 8 }}>When to use it</div>
        You know how much the shadow GREW, but not where she stood.
      </Card>
    </Bg>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ y: number; letter: string; num: string; start: number; end: number; children: React.ReactNode }> = ({ y, letter, num, start, end, children }) => (
  <Card x={PX} y={y} w={PW} start={start} end={end} color={RED} style={{ height: 140, padding: '10px 24px' }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 24, height: '100%' }}>
      <div style={{ width: 76, height: 76, borderRadius: 38, background: RED, color: '#fff', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{letter}</div>
      <div style={{ fontSize: 84, fontWeight: 900, color: RED, minWidth: 130 }}>{num}</div>
      <div style={{ fontSize: 48, fontWeight: 800, color: INK }}>{children}</div>
    </div>
  </Card>
);
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, word: string, nth = 0, off = 0) => wt(scene, i, word, nth, off);
  const tA = w(0, 'Choice A');
  const tB = w(1, 'Choice B');
  const tC = w(2, 'Choice C');
  const tD = w(3, 'Choice D');
  const tH = w(4, 'A great habit');
  const end = tH - 4;
  const hA = ease(f, w(0, 'added'), 10) * (1 - ease(f, tB, 10));
  const hB = ease(f, w(1, 'added'), 10) * (1 - ease(f, tC, 10));
  const hC = ease(f, w(2, 'a real distance'), 10) * (1 - ease(f, tD, 10));
  const hD = ease(f, w(3, 'only the part'), 10) * (1 - ease(f, tH, 10));
  const h5 = ease(f, w(3, "her own"), 10) * (1 - ease(f, tH, 10));
  return (
    <Bg>
      <Fig
        m={1}
        walk={0}
        over={(g) => (
          <>
            <Halo x={g.X(g.f1) - 28} y={g.Y(g.h / 2) + 18} anchor="end" o={hA + h5 * 0} color={RED}>5</Halo>
            <text x={g.X((g.f1 + g.t1) / 2)} y={GY + 44} fontSize={52} fontWeight={900} fill="#fff" textAnchor="middle" fontFamily={FONT} opacity={Math.max(hA, hB)}>4</text>
            <text x={g.X((g.f2 + g.t2) / 2)} y={GY + 44} fontSize={52} fontWeight={900} fill="#fff" textAnchor="middle" fontFamily={FONT} opacity={hB}>6</text>
            <Ring x={g.X((g.f1 + g.t1) / 2)} y={GY + 30} r={46} color={RED} o={Math.max(hA, hB)} />
            <Ring x={g.X((g.f2 + g.t2) / 2)} y={GY + 30} r={64} color={RED} o={hB} />
            <Ring x={g.X(g.f1 - 22 - 8)} y={g.Y(g.h / 2)} r={40} color={RED} o={hA} />
            <Brk g={g} x2={g.f1} label="12" color={RED} dashed o={hC} />
            <rect x={g.X(0) - 10} y={g.Y(g.L)} width={20} height={g.L - g.h} rx={8} fill={RED} opacity={0.85 * hD} />
            <rect x={g.X(0) - 10} y={g.Y(g.h)} width={20} height={g.h} rx={8} fill={G} opacity={0.85 * h5} />
            <Halo x={g.X(0) - 26} y={g.Y((g.L + g.h) / 2) + 18} anchor="end" o={hD} color={RED}>15</Halo>
            <Halo x={g.X(0) - 26} y={g.Y(g.h / 2) + 18} anchor="end" o={h5} color={G}>5</Halo>
          </>
        )}
      />
      <TrapCard y={160} letter="A" num="9" start={tA} end={end}>
        <Tex tex={T`5 + 4`} size={56} />
      </TrapCard>
      <TrapCard y={330} letter="B" num="10" start={tB} end={end}>
        <Tex tex={T`4 + 6`} size={56} />
      </TrapCard>
      <TrapCard y={500} letter="C" num="12" start={tC} end={end}>
        <span style={{ fontSize: 42 }}>a distance, not a height</span>
      </TrapCard>
      <TrapCard y={670} letter="D" num="15" start={tD} end={end}>
        <span style={{ fontSize: 42 }}>only above her head</span>
        <span style={{ opacity: ease(f, w(3, "her own"), 10) }}> <Tex tex={T`+\,5 = 20`} size={50} /></span>
      </TrapCard>
      <Card x={PX} y={250} w={PW} start={tH} color={G} style={{ fontSize: 58, fontWeight: 800, lineHeight: 1.3 }}>
        Before you add two numbers, say what each one measures.
      </Card>
    </Bg>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ w: number; start: (i: number) => number; size: number; y?: number; h?: number }> = ({ w, start, size, y = 150 }) => {
  const f = useCurrentFrame();
  return (
    <Card x={PX} y={y} w={w} start={0} color={PU} style={{ fontSize: size, fontWeight: 700, lineHeight: 1.3, padding: '14px 28px 18px' }}>
      <div style={{ display: 'inline-block', background: PU, color: '#fff', borderRadius: 999, padding: '2px 20px', fontSize: 30, fontWeight: 800, marginBottom: 6 }}>Your turn</div>
      <div style={{ opacity: vis(f, start(0)) }}>Sam is 6 feet tall, and his shadow from a lamp post is 3 feet long.</div>
      <div style={{ opacity: vis(f, start(1)) }}>He walks 10 feet straight away from the post, and his shadow is now 5 feet long.</div>
      <div style={{ opacity: vis(f, start(2)) }}>How tall is this lamp post?</div>
    </Card>
  );
};
const VFrame: React.FC = () => <div style={{ position: 'absolute', left: 30, top: 140, width: 770, height: 703, borderRadius: 36, border: `6px solid ${PU}`, background: 'rgba(123,97,255,0.05)' }} />;
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, word: string, nth = 0, off = 0) => wt(scene, i, word, nth, off);
  const t0 = w(0, 'Sam');
  const t0b = w(0, 'three feet');
  const t1 = w(1, 'walks');
  const t1b = w(1, 'five feet');
  const t2 = w(2, 'How tall');
  return (
    <Bg>
      <VFrame />
      <Fig
        v="s"
        p1={ease(f, t0, 10)}
        p2={ease(f, t1 + 10, 12)}
        r1={ease(f, t0b, 14)}
        sh1={ease(f, t0b, 14)}
        r2={ease(f, t1b, 14)}
        sh2={ease(f, t1b, 14)}
        g1={1 - 0.6 * ease(f, t1 + 10, 10)}
        walk={ease(f, t1, 16)}
        over={(g) => <Labels g={g} hl1={ease(f, t0, 10) * (1 - ease(f, t1 + 10, 8) * 0.6)} sl1={ease(f, t0b, 10) * (1 - ease(f, t1 + 10, 8) * 0.6)} sl2={ease(f, t1b, 10)} wk={ease(f, w(1, 'ten feet'), 10)} lamp={{ t: '?', o: ease(f, t2, 10), size: 80 * pulse(f, t2) }} />}
      />
      <VCard w={PW} start={(i) => [t0, t1, t2][i]} size={46} />
    </Bg>
  );
};
const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <VFrame />
    <Fig v="s" g1={0.4} walk={1} over={(g) => <Labels g={g} hl2={1} sl1={0.4} sl2={1} wk={1} lamp={{ t: '?', o: 1 }} />} />
    <VCard w={PW} start={() => -999} size={40} />
    <SmallCount scene={scene} cx={1355} top={535} />
  </Bg>
);

// ---------- variant-answer ----------
const VAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, word: string, nth = 0, off = 0) => wt(scene, i, word, nth, off);
  const t2 = w(0, 'two more');
  const t10 = w(0, 'ten more');
  const t210 = w(1, 'Two out');
  const t15 = w(1, 'one fifth.');
  const tSo6 = w(1, 'So six');
  const t5x6 = w(2, 'five times six');
  const t30 = w(2, 'thirty.');
  const tAdd = w(2, 'Add Sam');
  const t36 = w(2, 'thirty-six');
  const tChime = wend(scene, 2, -6);
  const tCh = w(3, 'Check');
  const t15d = w(3, 'fifteen');
  const t4a = w(4, 'Fifteen plus');
  const t4b = w(4, 'eighteen');
  const t4c = w(4, 'Thirty-six to');
  const t4d = w(4, 'It works');
  const m = ease(f, t36 + 6, 36);
  const fadeA = w(4, 'Fifteen plus', 0, -8);
  const fadeB = w(3, 'Check', 0, -8);
  return (
    <Bg>
      <VFrame />
      <Fig
        v="s"
        m={m}
        g1={f >= tCh ? 1 : 0.4}
        g2={f >= tCh ? 0.4 : 1}
        walk={f >= tCh ? 0 : 1}
        under={(g) => (
          <>
            <Poly pts={[[g.X(0), g.Y(g.L)], [g.X(0), g.Y(g.h)], [g.X(g.f2), g.Y(g.h)]]} fill="rgba(123,97,255,0.16)" o={ease(f, t5x6, 12) * (f >= tCh ? 0 : 1)} />
          </>
        )}
        over={(g) => {
          const moreLen = (g.t2 - g.f2) * (2 / 5);
          const ch = f >= tCh;
          return (
            <>
              <Labels g={g} hl1={0} hl2={ch ? 0 : 1} sl1={ch ? 1 : 0.4} sl2={ch ? 0.4 : 1} wk={ch ? 0 : 1} lamp={{ t: f >= t36 ? '36' : '?', o: 1, color: f >= t36 ? OK : PU, size: 80 }} />
              <Halo x={g.X(g.f1) - 28} y={g.Y(g.h / 2) + 18} anchor="end" o={ch ? 1 : 0} color={BLUE}>6</Halo>
              <rect x={g.X(g.t2) - moreLen} y={GY + 4} width={moreLen} height={52} rx={14} fill={LAMPC} opacity={0.9 * ease(f, t2, 10) * (ch ? 0 : 1)} />
              <Halo x={g.X(0) - 26} y={g.Y((g.L + g.h) / 2) + 18} anchor="end" o={ease(f, t30, 10) * (ch ? 0 : 1)} color={PU}>30</Halo>
              <Brk g={g} x2={g.f1} label="15" dashed o={vis(f, t15d, t4a - 4)} color={OK} />
              <Brk g={g} x2={g.t1} label="18" o={vis(f, t4b)} />
            </>
          );
        }}
      />
      <Tag x={PX} y={150} start={t2} end={fadeB} color={LAMPC} size={50}>+2 shadow</Tag>
      <Tag x={PX + 360} y={150} start={t10} end={fadeB} color={BLUE} size={50}>+10 walk</Tag>
      <TexSeq x={PX} y={250} size={56} items={[{ tex: T`\dfrac{2}{10}`, at: t210 }, { tex: T`\dfrac{2}{10} = \dfrac{1}{5}`, at: t15 }]} end={fadeB} />
      <TexAt x={PX} y={405} tex={T`6 = \dfrac{1}{5} \times \text{(lamp above his head)}`} start={tSo6} end={fadeB} size={52} />
      <TexSeq x={PX} y={535} size={64} items={[{ tex: T`5 \times 6`, at: t5x6 }, { tex: T`5 \times 6 = 30`, at: t30 }]} end={fadeB} />
      <TexSeq x={PX} y={645} size={72} items={[{ tex: T`30 + 6 =`, at: tAdd }, { tex: T`30 + 6 = \color{#21c45d}{36}`, at: t36 + 2 }]} end={fadeB} />
      <Confetti x={1560} y={720} start={tChime} seed={21} />
      <Badge x={1600} y={760} w={420} start={tChime} text={<><span>36</span><span style={{ fontSize: 56 }}>ft</span></>} />
      <TexAt x={PX} y={190} tex={T`3 = \dfrac{1}{5} \times \text{distance}`} start={tCh + 10} end={fadeA} size={60} />
      <TexSeq x={PX} y={370} size={64} items={[{ tex: T`\text{distance} =`, at: t15d - 8 }, { tex: T`\text{distance} = \color{#21c45d}{15}`, at: t15d }]} end={fadeA} />
      <TexSeq x={PX} y={200} size={64} items={[{ tex: T`15 + 3`, at: t4a }, { tex: T`15 + 3 = 18`, at: t4b }]} />
      <TexSeq x={PX} y={340} size={64} items={[{ tex: T`36 : 18 = 6 : 3`, at: t4c }, { tex: T`36 : 18 = 6 : 3\ \color{#21c45d}{\checkmark}`, at: t4d }]} />
    </Bg>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, word: string, nth = 0, off = 0) => wt(scene, i, word, nth, off);
  const t0 = w(0, 'Draw the ray');
  const t1 = w(1, 'Shadow to');
  const t2 = w(2, 'With two spots');
  const t3 = w(3, 'Next time', 0, -4);
  return (
    <Bg>
      <Fig
        m={1}
        p2={0}
        r2={0}
        sh2={0}
        r1={ease(f, t0 + 20, 24)}
        glow={ease(f, t0 + 20, 20)}
        under={(g) => (
          <>
            <Poly pts={[[g.X(0), g.Y(g.L)], [g.X(0), g.Y(g.h)], [g.X(g.f1), g.Y(g.h)]]} fill="rgba(123,97,255,0.30)" o={ease(f, t1, 12)} />
            <Poly pts={[[g.X(g.f1), GY], [g.X(g.f1), g.Y(g.h)], [g.X(g.t1), GY]]} fill="rgba(12,194,129,0.34)" o={ease(f, t1, 12)} />
          </>
        )}
        over={(g) => (
          <>
            <Ring x={g.X(g.f1)} y={g.Y(g.h)} r={24} color={LAMPC} o={ease(f, t0 + 20, 12)} />
            <Ring x={g.X(g.t1)} y={GY} r={24} color={LAMPC} o={ease(f, t0 + 30, 12)} />
          </>
        )}
      />
      <Card x={PX} y={170} w={PW} start={t0} end={t3} color={LAMPC} style={{ fontSize: 46, fontWeight: 800, lineHeight: 1.3 }}>
        Draw the ray: lamp top, head, shadow tip.
      </Card>
      <Card x={PX} y={350} w={PW} start={t1} end={t3} color={PU} style={{ fontSize: 48, fontWeight: 800, lineHeight: 1.3 }}>
        <span style={{ color: G }}>shadow</span> : <span style={{ color: G }}>distance</span> = <span style={{ color: G }}>person's height</span> : <span style={{ color: PU }}>lamp above the head</span>
      </Card>
      <Card x={PX} y={545} w={PW} start={t2} end={t3} color={G} style={{ fontSize: 48, fontWeight: 800, lineHeight: 1.3 }}>
        Two spots: extra shadow : extra walk = the same ratio. Then add the person's height back.
      </Card>
      <SignOff start={t3} text="Measure it at night!" />
    </Bg>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  sol1: Sol1,
  'sol1-second': Sol1Second,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style" /> : null);

// ---------- thumbnail: "Walk 6 ft. Grow 2 ft. How tall?" ----------
export const Thumb: React.FC = () => {
  const S = 0.9;
  const bx = 120;
  const gy = 560;
  const L = 420 * S;
  const h = 150 * S;
  const f1 = 189 * S;
  const t1 = 294 * S;
  const f2 = 342 * S;
  const t2 = 532 * S;
  const person = (x: number, o: number) => (
    <g opacity={o}>
      <rect x={bx + x - 17} y={gy - h + 34} width={34} height={h - 34} rx={15} fill={G} />
      <circle cx={bx + x} cy={gy - h + 17} r={17} fill={G} />
    </g>
  );
  const ray = (t: number, o: number) => (
    <g opacity={o}>
      <line x1={bx} y1={gy - L} x2={bx + t} y2={gy} stroke={LAMPC} strokeWidth={16} opacity={0.25} strokeLinecap="round" />
      <line x1={bx} y1={gy - L} x2={bx + t} y2={gy} stroke={LAMPC} strokeWidth={5} strokeLinecap="round" />
    </g>
  );
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Walk 6 ft.', 'Grow 2 ft.', <span key="a" style={{ color: PU }}>How tall?</span>]}>
      <svg viewBox="0 0 700 640" style={{ width: '100%', height: '100%' }}>
        <line x1={bx - 50} y1={gy} x2={bx + t2 + 70} y2={gy} stroke="#c3c9d6" strokeWidth={9} strokeLinecap="round" />
        <rect x={bx + f1} y={gy + 4} width={t1 - f1} height={50} rx={14} fill={SHADOW} opacity={0.45} />
        <rect x={bx + f2} y={gy + 4} width={t2 - f2} height={50} rx={14} fill={SHADOW} />
        <text x={bx + (f1 + t1) / 2} y={gy + 43} fontSize={46} fontWeight={900} fill="#fff" textAnchor="middle" fontFamily={FONT} opacity={0.6}>4</text>
        <text x={bx + (f2 + t2) / 2} y={gy + 43} fontSize={46} fontWeight={900} fill="#fff" textAnchor="middle" fontFamily={FONT}>6</text>
        <rect x={bx - 9} y={gy - L} width={18} height={L} fill="#6b7280" />
        {ray(t1, 0.4)}
        {ray(t2, 1)}
        <circle cx={bx} cy={gy - L} r={80} fill={LAMPC} opacity={0.25} />
        <circle cx={bx} cy={gy - L} r={34} fill={LAMPC} stroke="#d99a00" strokeWidth={5} />
        <text x={bx + 52} y={gy - L / 2 + 40} fontSize={150} fontWeight={900} fill={PU} fontFamily={FONT} stroke={C.bg} strokeWidth={16} paintOrder="stroke">?</text>
        {person(f1, 0.4)}
        {person(f2, 1)}
        <line x1={bx + f1 + 30} y1={gy - h * 0.4} x2={bx + f2 - 40} y2={gy - h * 0.4} stroke={BLUE} strokeWidth={9} strokeLinecap="round" />
        <path d={`M${bx + f2 - 58} ${gy - h * 0.4 - 15} L${bx + f2 - 42} ${gy - h * 0.4} L${bx + f2 - 58} ${gy - h * 0.4 + 15}`} stroke={BLUE} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <text x={bx + (f1 + f2) / 2 + 4} y={gy - h * 0.4 - 22} fontSize={46} fontWeight={900} fill={BLUE} textAnchor="middle" fontFamily={FONT} stroke={C.bg} strokeWidth={10} paintOrder="stroke">6</text>
        <text x={bx + f2 + 30} y={gy - h / 2 + 18} fontSize={46} fontWeight={900} fill={G} fontFamily={FONT} stroke={C.bg} strokeWidth={10} paintOrder="stroke">5</text>
      </svg>
    </ThumbFrame>
  );
};

void range;
