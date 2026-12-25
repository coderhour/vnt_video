import { Audio, AbsoluteFill, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { NUNITO } from '../../lib/fonts';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti, Mark } from '../../lib/ui';

export const SLUG = '2026-12-24-ben-shadow-four-to-six';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`);
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const G = C.primary; // Ben
const PU = C.violet; // distance from the post
const OK = C.green;
const RED = C.red;
const INK = C.ink;
const BLUE = C.blue; // Mia
const LAMPC = '#f5b301'; // lamp light
const SHADOW = '#69707f';
const T = String.raw;
const FONT = `${NUNITO}, sans-serif`;

const vis = (f: number, start: number, end?: number) => ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
const pulse = (f: number, t: number) => 1 + 0.25 * Math.max(0, 1 - Math.abs(f - t - 8) / 10);

/** Frame (inside the scene) where `word` (nth occurrence) is spoken in line i: its place in the text, spread over the clip. */
const wt = (s: Scene, i: number, word: string, nth = 0, off = 0): number => {
  const txt = s.lines[i].text.replace(/<[^>]+>\s?/g, '').toLowerCase();
  let idx = -1;
  for (let k = 0; k <= nth; k++) {
    idx = txt.indexOf(word.toLowerCase(), idx + 1);
    if (idx < 0) throw new Error(`word "${word}" #${nth} not in ${s.id}[${i}]: ${txt}`);
  }
  return at(s, i, 0.05 + 0.88 * (idx / txt.length)) + off;
};
/** End of line i's speech. */
const wend = (s: Scene, i: number, off = 0) => at(s, i, 0.93) + off;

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
const TexAt: React.FC<{ x: number; y: number; tex: string; start: number; end?: number; size?: number; color?: string }> = ({ x, y, tex, start, end, size = 58, color = INK }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - o) * 16}px)` }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};
/** The same maths line growing in stages: each item swaps in at its frame. */
const TexSeq: React.FC<{ x: number; y: number; items: { tex: string; at: number }[]; end?: number; size?: number; color?: string }> = ({ x, y, items, end, size = 58, color = INK }) => {
  const f = useCurrentFrame();
  const endO = end === undefined ? 1 : 1 - ease(f, end, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: endO }}>
      {items.map((it, i) => {
        const nxt = items[i + 1];
        const o = ease(f, it.at, i === 0 ? 12 : 8) * (nxt && f >= nxt.at + 8 ? 0 : 1);
        if (o <= 0.01) return null;
        return (
          <div key={i} style={{ position: i === 0 ? 'relative' : 'absolute', left: 0, top: 0, opacity: o, transform: i === 0 ? `translateY(${(1 - o) * 16}px)` : undefined }}>
            <Tex tex={it.tex} size={size} color={color} />
          </div>
        );
      })}
    </div>
  );
};

/** Answer badge with chime (place after Confetti). */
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
// Units (before scale k): foot of the post at x = 0, y up.
// Off-scale (verify.py): lamp 550, Ben 110, spot 1 x 400 / shadow 100, spot 2 x 760 / shadow 190.
// True (48 px = 1 ft): lamp 630, Ben 180, spot 1 x 480 / shadow 192, spot 2 x 720 / shadow 288.
type Cfg = { L: number; h: number; x1: number; s1: number; x2: number; s2: number; k: number; bx: number; color: string };
const OFF: Cfg = { L: 550, h: 110, x1: 400, s1: 100, x2: 760, s2: 190, k: 0.78, bx: 60, color: G };
const TRUE: Cfg = { L: 630, h: 180, x1: 480, s1: 192, x2: 720, s2: 288, k: 0.72, bx: 60, color: G };
const MIA: Cfg = { L: 480, h: 120, x1: 360, s1: 120, x2: 600, s2: 200, k: 0.9, bx: 60, color: BLUE };
const GY = 640;
type Geo = { L: number; h: number; f1: number; t1: number; f2: number; t2: number; X: (x: number) => number; Y: (y: number) => number; color: string };
const mkGeo = (c: Cfg, wx?: number): Geo => {
  const f2 = wx ?? c.x2;
  const t2 = wx === undefined ? c.x2 + c.s2 : wx + (c.h * wx) / (c.L - c.h);
  return { L: c.L * c.k, h: c.h * c.k, f1: c.x1 * c.k, t1: (c.x1 + c.s1) * c.k, f2: f2 * c.k, t2: t2 * c.k, X: (x) => c.bx + x, Y: (y) => GY - y, color: c.color };
};

const Person: React.FC<{ x: number; top: number; color: string; o: number }> = ({ x, top, color, o }) =>
  o <= 0.01 ? null : (
    <g opacity={o}>
      <rect x={x - 17} y={top + 34} width={34} height={GY - top - 34} rx={15} fill={color} />
      <circle cx={x} cy={top + 17} r={17} fill={color} />
    </g>
  );

const Halo: React.FC<{ x: number; y: number; o?: number; size?: number; color?: string; anchor?: 'start' | 'middle' | 'end'; children: React.ReactNode }> = ({ x, y, o = 1, size = 52, color = INK, anchor = 'middle', children }) =>
  o <= 0.01 ? null : (
    <text x={x} y={y} fontSize={size} fontWeight={900} fill={color} textAnchor={anchor} opacity={o} fontFamily={FONT} stroke={C.bg} strokeWidth={size * 0.22} paintOrder="stroke" strokeLinejoin="round">
      {children}
    </text>
  );

type FigP = {
  cfg?: Cfg;
  p1?: number; // person at spot 1 (opacity)
  p2?: number;
  r1?: number; // ray drawn fraction
  r2?: number;
  sh1?: number; // shadow bar growth
  sh2?: number;
  walk?: number; // walk arrow drawn fraction
  wx?: number; // a walking Ben at this x (units): replaces spot 2
  shift?: number;
  under?: (g: Geo) => React.ReactNode;
  over?: (g: Geo) => React.ReactNode;
};
const Fig: React.FC<FigP> = ({ cfg = OFF, p1 = 1, p2 = 1, r1 = 1, r2 = 1, sh1 = 1, sh2 = 1, walk = 0, wx, shift = 0, under, over }) => {
  const g = mkGeo(cfg, wx);
  const { X, Y } = g;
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
  return (
    <Stage>
      <g transform={`translate(${shift} 0)`}>
        {under?.(g)}
        <line x1={X(-50)} y1={GY} x2={X(Math.max(g.t1, g.t2) + 12)} y2={GY} stroke="#c3c9d6" strokeWidth={8} strokeLinecap="round" />
        {[
          [g.f1, g.t1, sh1, p1],
          [g.f2, g.t2, sh2, p2],
        ].map(([f0, t0, s, o], i) => (
          <rect key={i} x={X(f0)} y={GY + 4} width={Math.max(0, (t0 - f0) * s)} height={52} rx={14} fill={SHADOW} opacity={0.85 * o} />
        ))}
        <rect x={X(0) - 7} y={Y(g.L)} width={14} height={g.L} fill="#6b7280" />
        <rect x={X(0) - 26} y={GY - 8} width={52} height={12} rx={6} fill="#6b7280" />
        {ray(g.t1, r1, p1)}
        {ray(g.t2, r2, p2)}
        <circle cx={X(0)} cy={Y(g.L)} r={58} fill={LAMPC} opacity={0.2} />
        <circle cx={X(0)} cy={Y(g.L)} r={26} fill={LAMPC} stroke="#d99a00" strokeWidth={4} />
        <Person x={X(g.f1)} top={Y(g.h)} color={g.color} o={p1} />
        <Person x={X(g.f2)} top={Y(g.h)} color={g.color} o={p2} />
        {walk > 0.01 && (
          <g opacity={p1 * p2}>
            <line x1={X(g.f1) + 30} y1={Y(g.h * 0.4)} x2={X(g.f1) + 30 + (X(g.f2) - X(g.f1) - 64) * walk} y2={Y(g.h * 0.4)} stroke={INK} strokeWidth={9} strokeLinecap="round" />
            {walk > 0.9 && <path d={`M${X(g.f2) - 46} ${Y(g.h * 0.4) - 15} L${X(g.f2) - 30} ${Y(g.h * 0.4)} L${X(g.f2) - 46} ${Y(g.h * 0.4) + 15}`} stroke={INK} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" />}
          </g>
        )}
        {over?.(g)}
      </g>
    </Stage>
  );
};

/** Shadow numbers (white, inside the bars) and the walk label. */
const Labels: React.FC<{ g: Geo; s1?: string; s2?: string; o1?: number; o2?: number; wk?: string; ow?: number; wcolor?: string; szw?: number; sz1?: number; sz2?: number }> = ({ g, s1 = '4', s2 = '6', o1 = 0, o2 = 0, wk = '?', ow = 0, wcolor = INK, szw = 1, sz1 = 1, sz2 = 1 }) => {
  const { X, Y } = g;
  return (
    <>
      <text x={X((g.f1 + g.t1) / 2)} y={GY + 44} fontSize={52 * sz1} fontWeight={900} fill="#fff" textAnchor="middle" opacity={o1} fontFamily={FONT}>{s1}</text>
      <text x={X((g.f2 + g.t2) / 2)} y={GY + 44} fontSize={52 * sz2} fontWeight={900} fill="#fff" textAnchor="middle" opacity={o2} fontFamily={FONT}>{s2}</text>
      <Halo x={X((g.f1 + g.f2) / 2)} y={Y(g.h * 0.4) - 20} o={ow} color={wcolor} size={60 * szw}>{wk}</Halo>
    </>
  );
};

/** Bracket under the ground (x1 → x2 from the post), label sitting on the line. */
const Brk: React.FC<{ g: Geo; x1?: number; x2: number; label: React.ReactNode; color?: string; dashed?: boolean; o: number; size?: number; row?: number }> = ({ g, x1 = 0, x2, label, color = PU, dashed, o, size = 52, row = 0 }) => {
  if (o <= 0.01) return null;
  const y = GY + 95 + row * 70;
  const xa = g.X(x1);
  const xb = g.X(x2);
  return (
    <g opacity={o}>
      <line x1={xa} y1={y} x2={xb} y2={y} stroke={color} strokeWidth={8} strokeDasharray={dashed ? '18 12' : undefined} strokeLinecap="round" />
      <line x1={xa} y1={y - 16} x2={xa} y2={y + 16} stroke={color} strokeWidth={8} strokeLinecap="round" />
      <line x1={xb} y1={y - 16} x2={xb} y2={y + 16} stroke={color} strokeWidth={8} strokeLinecap="round" />
      <Halo x={(xa + xb) / 2} y={y - 22} color={color} size={size}>{label}</Halo>
    </g>
  );
};

const Poly: React.FC<{ pts: [number, number][]; fill: string; o: number }> = ({ pts, fill, o }) =>
  o <= 0.01 ? null : <polygon points={pts.map((p) => p.join(',')).join(' ')} fill={fill} opacity={o} />;

const Ring: React.FC<{ x: number; y: number; r: number; color: string; o: number }> = ({ x, y, r, color, o }) =>
  o <= 0.01 ? null : <circle cx={x} cy={y} r={r} fill="none" stroke={color} strokeWidth={7} opacity={o} />;

/** Right-angle mark with its corner at (x, y); dx/dy = ±1 point into the triangle. */
const RA: React.FC<{ x: number; y: number; dx: number; dy: number; o: number; s?: number }> = ({ x, y, dx, dy, o, s = 36 }) =>
  o <= 0.01 ? null : <path d={`M${x + dx * s} ${y} L${x + dx * s} ${y - dy * s} L${x} ${y - dy * s}`} stroke={INK} strokeWidth={6} fill="none" opacity={o} />;

const Lock: React.FC<{ x: number; y: number; color: string; o: number }> = ({ x, y, color, o }) =>
  o <= 0.01 ? null : (
    <g opacity={o} transform={`translate(${x} ${y})`}>
      <path d="M-14 -4 V-16 a14 14 0 0 1 28 0 V-4" fill="none" stroke={color} strokeWidth={7} strokeLinecap="round" />
      <rect x={-22} y={-6} width={44} height={36} rx={8} fill={color} />
    </g>
  );

const NotToScale: React.FC<{ y?: number }> = ({ y = 150 }) => (
  <Tag x={150} y={y} start={0} color="#8a91a0" size={34}>Not drawn to scale</Tag>
);

// ---------- question card ----------
const PX = 830;
const PW = 1050;
const QCard: React.FC<{ scene: Scene; size: number; marks?: boolean }> = ({ scene, size, marks = true }) => {
  const M = (i: number, word: string, text: string) => (marks ? <Mark on={wt(scene, i, word)}>{text}</Mark> : <>{text}</>);
  return (
    <Card x={PX} y={150} w={PW} start={0} style={{ fontSize: size, fontWeight: 600, lineHeight: 1.3, padding: '14px 28px 18px' }}>
      <div style={{ display: 'inline-block', background: PU, color: '#fff', borderRadius: 999, padding: '2px 20px', fontSize: 30, fontWeight: 800, marginBottom: 6 }}>AMC 8-style</div>
      <div>
        Ben stands on flat ground, {M(1, 'ten feet', '10 feet from a lamp post.')} {M(2, 'four feet', 'His shadow is 4 feet long.')} {M(3, 'six feet', 'He walks straight away from the post until his shadow is 6 feet long.')} {M(4, 'how many', 'How many feet did he walk?')}
      </div>
    </Card>
  );
};
const CH = ['2', '5', '6', '10', '15'];
const CHW = ['two', 'five', 'six', 'ten', 'fifteen'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulseAt?: (i: number) => number }> = ({ x, y, size, pulseAt }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18, whiteSpace: 'nowrap' }}>
      {CH.map((c, i) => {
        const s = pulseAt ? pulse(f, pulseAt(i)) : 1;
        const o = pulseAt ? ease(f, pulseAt(i) - 6, 8) : 1;
        return (
          <div key={i} style={{ background: C.card, borderRadius: 18, padding: '8px 22px', display: 'flex', alignItems: 'center', gap: 10, fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', transform: `scale(${s})`, opacity: o }}>
            <span style={{ color: C.muted, fontSize: size * 0.7, fontWeight: 800 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

const SmallCount: React.FC<{ scene: Scene; cx: number; top: number; k?: number }> = ({ scene, cx, top, k = 0.55 }) => (
  <div style={{ position: 'absolute', left: cx - 230 * k, top, width: 460, height: 504, transform: `scale(${k})`, transformOrigin: '0 0' }}>
    <Countdown scene={scene} seconds={5} x={230} y={260} tick={TICK} />
  </div>
);

const offLabels = (g: Geo, o = 1, ow = 1) => <Labels g={g} o1={o} o2={o} ow={ow} />;
const ten = (g: Geo, o = 1) => <Brk g={g} x2={g.f1} label="10" o={o} />;

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = ease(f, 10, scene.lines[0].frames - 20);
  const wx = OFF.x1 + (OFF.x2 - OFF.x1) * m;
  return (
    <Bg>
      <Fig p2={1} wx={wx} p1={0.35} sh1={1} over={() => null} />
      <NotToScale />
    </Bg>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t10 = wt(scene, 1, 'ten feet');
  const t4 = wt(scene, 2, 'four feet');
  const t6 = wt(scene, 3, 'six feet');
  const tw = wt(scene, 3, 'walks');
  const tc = at(scene, 4, 0);
  return (
    <Bg>
      <Fig
        p1={ease(f, 0, 1)}
        p2={ease(f, tw, 10)}
        r2={ease(f, tw, 16)}
        sh2={ease(f, tw, 16)}
        walk={ease(f, tw, 16)}
        over={(g) => (
          <>
            {ten(g, vis(f, t10))}
            <Labels g={g} o1={ease(f, t4, 8)} o2={ease(f, t6, 8)} ow={ease(f, tc, 8)} sz1={pulse(f, t4)} sz2={pulse(f, t6)} szw={pulse(f, tc)} />
          </>
        )}
      />
      <NotToScale />
      <QCard scene={scene} size={42} />
      <ChoiceRow x={PX} y={600} size={54} pulseAt={(i) => wt(scene, 4, CHW[i])} />
    </Bg>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t1 = at(scene, 1, 0);
  const q = vis(f, 4, t1 - 6);
  const glow = ease(f, t1 + 30, 12);
  return (
    <Bg>
      <Fig
        walk={1}
        over={(g) => (
          <>
            {ten(g)}
            <Labels g={g} o1={1} o2={1} ow={1} szw={1 + 0.2 * Math.sin(Math.max(0, f - t1 - 30) / 5) * glow} />
            <Halo x={g.X(g.f1) - 30} y={g.Y(g.h / 2) + 22} anchor="end" o={q} size={80}>?</Halo>
            <Halo x={g.X(0) + 40} y={g.Y(g.L / 2) + 22} anchor="start" o={q} size={80}>?</Halo>
            <Ring x={g.X((g.f1 + g.f2) / 2)} y={g.Y(g.h * 0.4)} r={64} color={LAMPC} o={glow * (0.6 + 0.4 * Math.sin(f / 6))} />
          </>
        )}
      />
      <NotToScale />
      <Tag x={PX} y={250} start={t1 + 20} color={INK} size={64}>How far did he walk?</Tag>
    </Bg>
  );
};

// ---------- try1 ----------
const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <Fig walk={1} over={(g) => <>{ten(g)}{offLabels(g)}</>} />
    <NotToScale />
    <QCard scene={scene} size={38} marks={false} />
    <ChoiceRow x={PX} y={452} size={50} />
    <SmallCount scene={scene} cx={1355} top={535} />
  </Bg>
);

// ---------- sol1-shape ----------
const Shape: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t0 = at(scene, 0, 0.35);
  const t1 = at(scene, 1, 0.3);
  const t2 = at(scene, 2, 0.2);
  const t3 = at(scene, 3, 0.15);
  const t4 = at(scene, 4, 0.15);
  const dash = ease(f, t1, 20);
  return (
    <Bg>
      <Fig
        cfg={TRUE}
        shift={260}
        p2={0}
        r2={0}
        sh2={0}
        r1={ease(f, t0, 24)}
        under={(g) => (
          <>
            <Poly pts={[[g.X(g.f1), GY], [g.X(g.f1), g.Y(g.h)], [g.X(g.t1), GY]]} fill="rgba(12,194,129,0.30)" o={ease(f, t2, 12)} />
            <Poly pts={[[g.X(0), g.Y(g.L)], [g.X(0), g.Y(g.h)], [g.X(g.f1), g.Y(g.h)]]} fill="rgba(123,97,255,0.16)" o={ease(f, t3, 12)} />
          </>
        )}
        over={(g) => {
          const ang = Math.atan2(g.L, -g.t1);
          const r = 56;
          const ax = g.X(g.t1) - r;
          const bx = g.X(g.t1) + r * Math.cos(ang);
          const by = GY - r * Math.sin(ang);
          const xe = g.X(g.f1) + (g.X(0) - g.X(g.f1)) * dash;
          return (
            <>
              <line x1={g.X(g.f1)} y1={g.Y(g.h)} x2={xe} y2={g.Y(g.h)} stroke={INK} strokeWidth={5} strokeDasharray="14 10" opacity={dash > 0 ? 1 : 0} />
              <RA x={g.X(0)} y={g.Y(g.h)} dx={1} dy={1} o={ease(f, t3, 10)} />
              <RA x={g.X(g.f1)} y={GY} dx={1} dy={1} s={26} o={ease(f, t2 + 8, 10)} />
              <path d={`M${ax} ${GY} A${r} ${r} 0 0 1 ${bx} ${by}`} stroke={RED} strokeWidth={7} fill="none" opacity={ease(f, t4, 12)} />
              <path d={`M${g.X(g.f1) - r} ${g.Y(g.h)} A${r} ${r} 0 0 1 ${g.X(g.f1) + r * Math.cos(ang)} ${g.Y(g.h) - r * Math.sin(ang)}`} stroke={RED} strokeWidth={7} fill="none" opacity={ease(f, t4, 12)} />
              <Halo x={g.X(g.f1) - 26} y={g.Y(g.h / 2) + 16} anchor="end" o={ease(f, t2, 10)} color={G} size={44}>Ben's height</Halo>
              <Halo x={g.X(g.t1) + 18} y={GY + 40} anchor="start" o={ease(f, t2 + 14, 10)} color={G} size={44}>shadow</Halo>
              <Halo x={g.X(0) - 24} y={g.Y((g.L + g.h) / 2)} anchor="end" o={ease(f, t3, 10)} color={PU} size={40}>post above</Halo>
              <Halo x={g.X(0) - 24} y={g.Y((g.L + g.h) / 2) + 44} anchor="end" o={ease(f, t3, 10)} color={PU} size={40}>his head</Halo>
              <Brk g={g} x2={g.f1} label="distance" o={ease(f, t3 + 12, 10)} size={44} />
            </>
          );
        }}
      />
    </Bg>
  );
};

// ---------- sol1-ratio ----------
const Ratio: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t0 = at(scene, 0, 0.2);
  const t1 = at(scene, 1, 0.1);
  const t2 = at(scene, 2, 0.3);
  const t3 = at(scene, 3, 0.15);
  const t3b = at(scene, 3, 0.55);
  return (
    <Bg>
      <Fig
        cfg={TRUE}
        p2={0}
        r2={0}
        sh2={0}
        under={(g) => (
          <>
            <Poly pts={[[g.X(g.f1), GY], [g.X(g.f1), g.Y(g.h)], [g.X(g.t1), GY]]} fill="rgba(12,194,129,0.30)" o={1} />
            <Poly pts={[[g.X(0), g.Y(g.L)], [g.X(0), g.Y(g.h)], [g.X(g.f1), g.Y(g.h)]]} fill="rgba(123,97,255,0.16)" o={1} />
          </>
        )}
        over={(g) => (
          <>
            <line x1={g.X(0)} y1={g.Y(g.h)} x2={g.X(g.f1)} y2={g.Y(g.h)} stroke={INK} strokeWidth={5} strokeDasharray="14 10" />
            <Lock x={g.X(g.f1) - 52} y={g.Y(g.h / 2)} color={G} o={ease(f, t0, 10)} />
            <Lock x={g.X(0) + 44} y={g.Y((g.L + g.h) / 2)} color={PU} o={ease(f, t0 + 14, 10)} />
            <Brk g={g} x2={g.f1} label="10" o={ease(f, t2, 10)} />
            <Labels g={g} o1={ease(f, t2, 10)} s1="4" />
          </>
        )}
      />
      <Card x={PX} y={170} w={PW} start={t0 - 10} color={G} style={{ fontSize: 50, fontWeight: 800, lineHeight: 1.3 }}>
        When Ben walks, <span style={{ color: G }}>his height</span> and <span style={{ color: PU }}>the post above his head</span> stay the same.
      </Card>
      <Card x={PX} y={400} w={PW} start={t1} color={LAMPC} style={{ fontSize: 46, fontWeight: 900, textAlign: 'center' }}>
        shadow : distance = always the same
      </Card>
      <TexAt x={PX} y={560} tex={T`\text{shadow} : \text{distance} = 4 : 10`} start={t2} size={60} />
      <TexAt x={PX} y={660} tex={T`\text{shadow} : \text{distance} = 2 : 5`} start={t3b} size={60} />
      <Tag x={PX} y={770} start={t3} color={LAMPC} size={44}>halve both</Tag>
    </Bg>
  );
};

// ---------- sol1-find ----------
const Blocks: React.FC<{ y: number; n: number; label: string; text: string; color: string; times: number[]; w?: number; label2?: string; t2?: number }> = ({ y, n, label, label2, t2, text, color, times, w = 150 }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Tag x={PX} y={y - 70} start={times[0] - 10} color={color} size={42}>{label2 && t2 !== undefined && f >= t2 ? label2 : label}</Tag>
      {Array.from({ length: n }, (_, i) => (
        <div key={i} style={{ position: 'absolute', left: PX + i * (w + 14), top: y, width: w, height: 90, borderRadius: 20, background: color, color: '#fff', fontSize: 62, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, times[i], 8), transform: `scale(${0.7 + 0.3 * ease(f, times[i], 8)})` }}>{text}</div>
      ))}
    </>
  );
};
const Find: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = [0.25, 0.5, 0.75].map((t) => at(scene, 0, t));
  const b = [0.3, 0.5, 0.7].map((t) => at(scene, 1, t));
  const t15 = wt(scene, 1, 'fifteen');
  const t2 = at(scene, 2, 0.25);
  const t3 = at(scene, 3, 0.05);
  const tBadge = wend(scene, 3, -4);
  return (
    <Bg>
      <Fig
        cfg={TRUE}
        p2={ease(f, a[0] - 20, 10)}
        r2={ease(f, a[0] - 20, 14)}
        sh2={ease(f, a[0] - 20, 14)}
        walk={ease(f, t3, 14)}
        over={(g) => (
          <>
            <Labels g={g} o1={1} o2={ease(f, a[0] - 20, 10)} s2="6" ow={ease(f, t3, 10)} wk="5" wcolor={OK} />
            <Brk g={g} x2={g.f2} label="15" o={ease(f, t15, 10) * (1 - ease(f, t2, 8))} />
            <Brk g={g} x2={g.f1} label="10" o={ease(f, t2, 10)} />
            <Brk g={g} x2={g.f2} label="15" o={ease(f, t2, 10)} row={1} />
          </>
        )}
      />
      <Blocks y={190} n={3} label="shadow 6 ft" text="2" color={G} times={a} />
      <Blocks y={380} n={3} label="distance" label2="distance 15 ft" t2={t15} text="5" color={PU} times={[b[0], b[1], b[2]]} />
      <TexAt x={PX} y={540} tex={T`15 - 10`} start={t2} size={72} />
      <TexAt x={PX + 330} y={540} tex={T`= \color{#21c45d}{5}`} start={t3} size={72} />
      <Confetti x={1640} y={640} start={tBadge} seed={5} />
      <Badge x={1640} y={720} w={420} start={tBadge} text={<><span>B</span><span>5</span></>} />
    </Bg>
  );
};

// ---------- sol2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t1 = at(scene, 1, 0.15);
  const t2 = at(scene, 1, 0.55);
  const t3 = at(scene, 2, 0.1);
  const t4 = at(scene, 3, 0.2);
  const t5 = at(scene, 4, 0.0);
  const glow = ease(f, t2, 10) * (1 - ease(f, t3 + 40, 10)) * (0.7 + 0.3 * Math.sin(f / 5));
  return (
    <Bg>
      <Fig
        cfg={TRUE}
        walk={ease(f, t4, 14)}
        over={(g) => {
          const extra = (g.t2 - g.f2) * (96 / 288);
          return (
            <>
              <rect x={g.X(g.t2) - extra} y={GY + 4} width={extra} height={52} rx={14} fill={LAMPC} opacity={0.9 * ease(f, t2, 10) * (0.55 + 0.45 * glow)} />
              <Labels g={g} o1={1} o2={1} s2="6" ow={ease(f, t4, 10)} wk="5" wcolor={OK} />
            </>
          );
        }}
      />
      <TexSeq x={PX} y={170} size={72} items={[{ tex: T`\text{shadow: } 4 \to 6`, at: t1 }, { tex: T`\text{shadow: } 4 \to 6 \quad (+2)`, at: t2 }]} end={t5 - 6} />
      <Card x={PX} y={320} w={PW} start={t3} end={t5 - 6} color={LAMPC} style={{ fontSize: 60, fontWeight: 900, textAlign: 'center' }}>
        2 ft of shadow <span style={{ color: PU }}>↔</span> 5 ft of distance
      </Card>
      <Card x={PX} y={540} w={PW} start={t4} end={t5 - 6} color={INK} style={{ fontSize: 60, fontWeight: 900, textAlign: 'center' }}>
        So he walked <span style={{ color: OK }}>5 ft</span>
      </Card>
      <Card x={PX} y={240} w={PW} start={t5} color={PU} style={{ fontSize: 54, fontWeight: 800, lineHeight: 1.3 }}>
        <div style={{ color: PU, marginBottom: 8 }}>Use it when</div>
        you want how far something moved, not where it ended up.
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
      <div style={{ fontSize: 44, fontWeight: 800, color: INK }}>{children}</div>
    </div>
  </Card>
);
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = [0, 1, 2, 3].map((i) => at(scene, i, 0));
  const h = (i: number) => ease(f, s[i] + 12, 10) * (i < 3 ? 1 - ease(f, s[i + 1], 10) : 1);
  const end = at(scene, 3, 1) + 40;
  return (
    <Bg>
      <Fig
        cfg={TRUE}
        over={(g) => {
          const extra = (g.t2 - g.f2) * (96 / 288);
          return (
            <>
              <Labels g={g} o1={1} o2={1} s2="6" />
              <rect x={g.X(g.t2) - extra} y={GY + 4} width={extra} height={52} rx={14} fill={RED} opacity={0.85 * h(0)} />
              <Ring x={g.X((g.f2 + g.t2) / 2)} y={GY + 30} r={66} color={RED} o={h(1)} />
              <Brk g={g} x2={g.f1} label="10" color={RED} o={h(2)} />
              <Brk g={g} x2={g.f2} label="15" color={RED} o={h(3)} />
            </>
          );
        }}
      />
      <TrapCard y={160} letter="A" num="2" start={s[0]} end={end}>how much the shadow grew</TrapCard>
      <TrapCard y={330} letter="C" num="6" start={s[1]} end={end}>the new shadow</TrapCard>
      <TrapCard y={500} letter="D" num="10" start={s[2]} end={end}>where he started</TrapCard>
      <TrapCard y={670} letter="E" num="15" start={s[3]} end={end}>where he ended</TrapCard>
    </Bg>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ start: (i: number) => number; size: number }> = ({ start, size }) => {
  const f = useCurrentFrame();
  return (
    <Card x={PX} y={150} w={PW} start={0} color={PU} style={{ fontSize: size, fontWeight: 700, lineHeight: 1.3, padding: '14px 28px 18px' }}>
      <div style={{ display: 'inline-block', background: PU, color: '#fff', borderRadius: 999, padding: '2px 20px', fontSize: 30, fontWeight: 800, marginBottom: 6 }}>Your turn</div>
      <div style={{ opacity: vis(f, start(0)) }}>Mia stands 12 feet from a lamp post, and her shadow is 3 feet long.</div>
      <div style={{ opacity: vis(f, start(1)) }}>She walks straight away until her shadow is 7 feet long.</div>
      <div style={{ opacity: vis(f, start(1) + 40) }}>How far did she walk?</div>
    </Card>
  );
};
const VFrame: React.FC = () => <div style={{ position: 'absolute', left: 30, top: 130, width: 770, height: 700, borderRadius: 36, border: `6px solid ${PU}`, background: 'rgba(123,97,255,0.05)' }} />;
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t0 = wt(scene, 0, 'twelve');
  const t0b = wt(scene, 0, 'three feet');
  const t1 = wt(scene, 1, 'walks');
  const t1b = wt(scene, 1, 'seven feet');
  return (
    <Bg>
      <VFrame />
      <Fig
        cfg={MIA}
        p1={ease(f, 0, 10)}
        p2={ease(f, t1, 12)}
        r2={ease(f, t1, 16)}
        sh2={ease(f, t1b - 10, 14)}
        walk={ease(f, t1, 16)}
        over={(g) => (
          <>
            <Brk g={g} x2={g.f1} label="12" o={vis(f, t0)} />
            <Labels g={g} s1="3" s2="7" o1={ease(f, t0b, 8)} o2={ease(f, t1b, 8)} ow={ease(f, t1 + 20, 8)} wcolor={INK} />
          </>
        )}
      />
      <NotToScale y={160} />
      <VCard start={(i) => [at(scene, 0, 0), t1][i]} size={46} />
    </Bg>
  );
};
const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <VFrame />
    <Fig cfg={MIA} walk={1} over={(g) => (
      <>
        <Brk g={g} x2={g.f1} label="12" o={1} />
        <Labels g={g} s1="3" s2="7" o1={1} o2={1} ow={1} />
      </>
    )} />
    <NotToScale y={160} />
    <VCard start={() => -999} size={40} />
    <SmallCount scene={scene} cx={1355} top={535} />
  </Bg>
);

// ---------- variant-answer ----------
const VAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a1 = at(scene, 0, 0.1);
  const a2 = at(scene, 0, 0.6);
  const b1 = at(scene, 1, 0.1);
  const b2 = at(scene, 1, 0.6);
  const c = at(scene, 2, 0.35);
  const d = at(scene, 3, 0.0);
  const tChime = wend(scene, 3, 0);
  const e1 = at(scene, 4, 0.1);
  const e2 = at(scene, 4, 0.45);
  const e3 = at(scene, 4, 0.75);
  const fadeA = e1 - 6;
  return (
    <Bg>
      <VFrame />
      <Fig
        cfg={MIA}
        walk={f >= d ? 1 : 1}
        over={(g) => (
          <>
            <Brk g={g} x2={g.f1} label="12" o={1} />
            <Labels g={g} s1="3" s2="7" o1={1} o2={1} ow={1} wk={f >= d ? '16' : '?'} wcolor={f >= d ? OK : INK} szw={f >= d ? 0.85 : 1} />
          </>
        )}
      />
      <NotToScale y={160} />
      <TexSeq x={PX} y={160} size={64} items={[{ tex: T`3 \leftrightarrow 12`, at: a1 }, { tex: T`3 \leftrightarrow 12 \qquad 1 \leftrightarrow 4`, at: a2 }]} end={fadeA} />
      <TexSeq x={PX} y={290} size={64} items={[{ tex: T`\text{shadow: } 3 \to 7`, at: b1 }, { tex: T`\text{shadow: } 3 \to 7 \quad (+4)`, at: b2 }]} end={fadeA} />
      <TexAt x={PX} y={420} tex={T`4 \times 4`} start={c} end={fadeA} size={72} />
      <TexAt x={PX + 280} y={420} tex={T`= \color{#21c45d}{16}`} start={d} end={fadeA} size={72} />
      <Confetti x={1620} y={640} start={tChime} seed={9} />
      <Badge x={1620} y={700} w={420} start={tChime} text={<><span>16</span><span style={{ fontSize: 56 }}>ft</span></>} />
      <TexSeq x={PX} y={200} size={72} items={[{ tex: T`7 \times 4 = 28`, at: e1 }]} />
      <TexSeq x={PX} y={340} size={72} items={[{ tex: T`28 - 12 = 16`, at: e2 }, { tex: T`28 - 12 = 16\ \color{#21c45d}{\checkmark}`, at: e3 }]} />
    </Bg>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t1 = at(scene, 1, 0.0);
  const t2 = at(scene, 2, 0);
  const m = ease(f, 10, scene.lines[0].frames - 20);
  const wx = TRUE.x1 + (TRUE.x2 - TRUE.x1) * m;
  return (
    <Bg>
      <Fig cfg={TRUE} p1={0.3} p2={1} wx={wx} />
      <Card x={PX} y={170} w={PW} start={5} end={t2} color={LAMPC} style={{ fontSize: 54, fontWeight: 800, lineHeight: 1.3 }}>
        <span style={{ color: G }}>shadow</span> : <span style={{ color: PU }}>distance</span> stays the same
      </Card>
      <Tag x={PX} y={400} start={t1 + 20} end={t2} color={PU} size={64}>the spot?</Tag>
      <Tag x={PX + 400} y={400} start={t1 + 60} end={t2} color={OK} size={64}>the walk?</Tag>
      <SignOff start={t2} text="See you next time!" />
    </Bg>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-shape': Shape,
  'sol1-ratio': Ratio,
  'sol1-find': Find,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style" /> : null);

// ---------- thumbnail: "Ben Backs Away?" ----------
export const Thumb: React.FC = () => {
  const k = 0.64;
  const bx = 40;
  const gy = 520;
  const L = 550 * k;
  const h = 110 * k;
  const f1 = 400 * k;
  const t1 = 500 * k;
  const f2 = 760 * k;
  const t2 = 950 * k;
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
    <ThumbFrame chip="AMC 8 Practice" lines={['Ben Backs', <span key="a" style={{ color: RED }}>Away?</span>]}>
      <svg viewBox="-35 0 735 640" style={{ width: '100%', height: '100%' }}>
        <line x1={bx - 30} y1={gy} x2={bx + t2 + 30} y2={gy} stroke="#c3c9d6" strokeWidth={9} strokeLinecap="round" />
        <rect x={bx + f1} y={gy + 4} width={t1 - f1} height={50} rx={14} fill={SHADOW} opacity={0.6} />
        <rect x={bx + f2} y={gy + 4} width={t2 - f2} height={50} rx={14} fill={SHADOW} />
        <text x={bx + (f1 + t1) / 2} y={gy + 43} fontSize={46} fontWeight={900} fill="#fff" textAnchor="middle" fontFamily={FONT}>4</text>
        <text x={bx + (f2 + t2) / 2} y={gy + 43} fontSize={46} fontWeight={900} fill="#fff" textAnchor="middle" fontFamily={FONT}>6</text>
        <rect x={bx - 9} y={gy - L} width={18} height={L} fill="#6b7280" />
        {ray(t1, 0.5)}
        {ray(t2, 1)}
        <circle cx={bx} cy={gy - L} r={70} fill={LAMPC} opacity={0.25} />
        <circle cx={bx} cy={gy - L} r={30} fill={LAMPC} stroke="#d99a00" strokeWidth={5} />
        {person(f1, 0.45)}
        {person(f2, 1)}
        <line x1={bx + f1 + 30} y1={gy - h * 0.4} x2={bx + f2 - 40} y2={gy - h * 0.4} stroke={INK} strokeWidth={9} strokeLinecap="round" />
        <path d={`M${bx + f2 - 58} ${gy - h * 0.4 - 15} L${bx + f2 - 42} ${gy - h * 0.4} L${bx + f2 - 58} ${gy - h * 0.4 + 15}`} stroke={INK} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <text x={bx + (f1 + f2) / 2 + 6} y={gy - h * 0.4 - 24} fontSize={110} fontWeight={900} fill={INK} textAnchor="middle" fontFamily={FONT} stroke={C.bg} strokeWidth={14} paintOrder="stroke">?</text>
      </svg>
    </ThumbFrame>
  );
};
