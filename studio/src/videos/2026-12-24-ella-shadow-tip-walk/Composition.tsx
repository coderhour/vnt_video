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

export const SLUG = '2026-12-24-ella-shadow-tip-walk';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`);
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const G = C.primary; // Ella, Omar
const PU = C.violet; // the lamp, the big triangle
const OK = C.green;
const RED = C.red;
const INK = C.ink;
const BLUE = C.blue;
const LAMPC = '#f5b301';
const SHADOW = '#69707f';
const AMB = '#f59f0a';
const T = String.raw;
const FONT = `${NUNITO}, sans-serif`;
const GY = 640;
const PX = 830;
const PW = 1050;

const vis = (f: number, start: number, end?: number) => ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
const pulse = (f: number, t: number) => 1 + 0.25 * Math.max(0, 1 - Math.abs(f - t - 8) / 10);

/** Approximate frame (in the scene) where `word` is spoken in line i: by its position in the text. */
const wf = (s: Scene, i: number, word: string, off = 0): number => {
  const l = s.lines[i];
  const idx = Math.max(0, l.text.indexOf(word));
  return l.from + 8 + Math.round((idx / l.text.length) * Math.max(0, l.frames - 20)) + off;
};
const lend = (s: Scene, i: number, off = 0) => s.lines[i].from + s.lines[i].frames + off;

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
const Tag: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; children: React.ReactNode }> = ({ x, y, start, end, color = PU, size = 48, children }) => {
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
/** A maths line that swaps to a longer version at a later frame. */
const TexSeq: React.FC<{ x: number; y: number; items: { tex: string; at: number }[]; end?: number; size?: number }> = ({ x, y, items, end, size = 58 }) => {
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
            <Tex tex={it.tex} size={size} color={INK} />
          </div>
        );
      })}
    </div>
  );
};

const Badge: React.FC<{ x: number; y: number; w?: number; text: React.ReactNode; start: number; chimeAt?: number }> = ({ x, y, w = 360, text, start, chimeAt = start }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = pop(f, start, fps);
  return (
    <>
      <Sequence from={chimeAt} durationInFrames={45} layout="none">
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
type Geo = { bx: number; L: number; h: number; X: (x: number) => number; Y: (y: number) => number; tip: (d: number) => number };
const mkG = (L: number, h: number, bx: number): Geo => ({ bx, L, h, X: (x) => bx + x, Y: (y) => GY - y, tip: (d) => (d * L) / (L - h) });
// off-scale before the pause (brief px x 0.7): post 336, Ella 140, start 140, walk 210 (verify.py checks the ratios)
const GO = mkG(336, 140, 180);
const O1 = 140;
const O2 = 350;
// the variant street, off-scale: post 336, Omar 119, start 112, walk 168
const GVO = mkG(336, 119, 180);
const V1 = 112;
const V2 = 280;
// to scale, metres: u px per metre
const gm = (u: number, bx: number) => mkG(4.8 * u, 1.2 * u, bx);

const Halo: React.FC<{ x: number; y: number; o?: number; size?: number; color?: string; anchor?: 'start' | 'middle' | 'end'; children: React.ReactNode }> = ({ x, y, o = 1, size = 52, color = INK, anchor = 'middle', children }) =>
  o <= 0.01 ? null : (
    <text x={x} y={y} fontSize={size} fontWeight={900} fill={color} textAnchor={anchor} opacity={o} fontFamily={FONT} stroke={C.bg} strokeWidth={size * 0.22} paintOrder="stroke" strokeLinejoin="round">
      {children}
    </text>
  );

type P = { d: number; o?: number; sh?: number; ray?: number; dot?: number };
const Person: React.FC<{ x: number; h: number; color: string; o: number }> = ({ x, h, color, o }) => {
  if (o <= 0.01) return null;
  const r = Math.min(17, h * 0.17);
  const top = GY - h;
  return (
    <g opacity={o}>
      <rect x={x - r} y={top + 2 * r} width={2 * r} height={h - 2 * r} rx={r * 0.9} fill={color} />
      <circle cx={x} cy={top + r} r={r} fill={color} />
    </g>
  );
};

type FigP = { g: Geo; ps: P[]; walk?: number; glow?: number; shift?: number; low?: boolean; reach?: number; color?: string; under?: React.ReactNode; over?: React.ReactNode; bg?: React.ReactNode };
const Fig: React.FC<FigP> = ({ g, ps, walk = 0, glow = 0, shift = 0, low, reach, color = G, under, over }) => {
  const f = useCurrentFrame();
  const { X, Y } = g;
  const maxTip = reach ?? Math.max(...ps.map((p) => g.tip(p.d)));
  const dotR = (k: number) => 16 * k * (1 + 0.18 * Math.sin(f / 5));
  return (
    <Stage>
      <g transform={`translate(${shift} 0)`}>
        {under}
        <line x1={X(-60)} y1={GY} x2={X(maxTip + 80)} y2={GY} stroke="#c3c9d6" strokeWidth={8} strokeLinecap="round" />
        {ps.map((p, i) => {
          const o = p.o ?? 1;
          const t = g.tip(p.d);
          const s = p.sh ?? 1;
          return <rect key={i} x={X(p.d)} y={GY + 4} width={Math.max(0, (t - p.d) * s)} height={32} rx={12} fill={SHADOW} opacity={0.85 * o} />;
        })}
        <rect x={X(0) - 7} y={Y(g.L)} width={14} height={g.L} fill="#6b7280" />
        <rect x={X(0) - 26} y={GY - 8} width={52} height={12} rx={6} fill="#6b7280" />
        {ps.map((p, i) => {
          const o = (p.o ?? 1) * (p.ray ?? 0);
          if (o <= 0.01) return null;
          const t = g.tip(p.d);
          const x2 = X(0) + (X(t) - X(0)) * (p.ray ?? 0);
          const y2 = Y(g.L) + (GY - Y(g.L)) * (p.ray ?? 0);
          return (
            <g key={i} opacity={p.o ?? 1}>
              <line x1={X(0)} y1={Y(g.L)} x2={x2} y2={y2} stroke={LAMPC} strokeWidth={14} opacity={0.22} strokeLinecap="round" />
              <line x1={X(0)} y1={Y(g.L)} x2={x2} y2={y2} stroke={LAMPC} strokeWidth={4.5} strokeLinecap="round" />
            </g>
          );
        })}
        <circle cx={X(0)} cy={Y(g.L)} r={52 + 14 * glow} fill={LAMPC} opacity={0.2 + 0.2 * glow} />
        <circle cx={X(0)} cy={Y(g.L)} r={24} fill={LAMPC} stroke="#d99a00" strokeWidth={4} />
        {ps.map((p, i) => (
          <Person key={i} x={X(p.d)} h={g.h} color={color} o={p.o ?? 1} />
        ))}
        {ps.map((p, i) => ((p.dot ?? 0) > 0.01 ? <circle key={i} cx={X(g.tip(p.d))} cy={GY} r={dotR(p.dot ?? 0)} fill={RED} stroke="#fff" strokeWidth={4} /> : null))}
        {walk > 0.01 && ps.length > 1 && (
          <g opacity={walk} transform={low ? `translate(0 ${GY + 62 - Y(g.h * 0.4)})` : undefined}>
            <line x1={X(ps[0].d) + 26} y1={Y(g.h * 0.4)} x2={X(ps[0].d) + 26 + (X(ps[1].d) - X(ps[0].d) - 56) * walk} y2={Y(g.h * 0.4)} stroke={BLUE} strokeWidth={9} strokeLinecap="round" />
            {walk > 0.9 && <path d={`M${X(ps[1].d) - 44} ${Y(g.h * 0.4) - 15} L${X(ps[1].d) - 30} ${Y(g.h * 0.4)} L${X(ps[1].d) - 44} ${Y(g.h * 0.4) + 15}`} stroke={BLUE} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" />}
          </g>
        )}
        {over}
      </g>
    </Stage>
  );
};

/** Labels on the figure: post, a person, the walk. Sizes >= 48. */
const PostLab: React.FC<{ g: Geo; o: number; t: string; color?: string; size?: number }> = ({ g, o, t, color = PU, size = 52 }) => (
  <Halo x={g.X(0) - 24} y={g.Y(g.L / 2) + 18} anchor="end" o={o} color={color} size={size}>{t}</Halo>
);
const PerLab: React.FC<{ g: Geo; d: number; o: number; t: string; color?: string; hi?: boolean }> = ({ g, d, o, t, color = G, hi }) => (
  <Halo x={g.X(d) - 24} y={g.Y(g.h * (hi ? 0.66 : 0.5)) + 18} anchor="end" o={o} color={color}>{t}</Halo>
);
const WalkLab: React.FC<{ g: Geo; d0: number; d1: number; o: number; t: string; up?: boolean; low?: boolean }> = ({ g, d0, d1, o, t, up, low }) => (
  <Halo x={g.X((d0 + d1) / 2)} y={low ? GY + 118 : up ? g.Y(g.h) - 40 : g.Y(g.h * 0.4) - 24} o={o} color={BLUE}>{t}</Halo>
);

const Poly: React.FC<{ pts: [number, number][]; fill: string; o: number; stroke?: string }> = ({ pts, fill, o, stroke }) =>
  o <= 0.01 ? null : <polygon points={pts.map((p) => p.join(',')).join(' ')} fill={fill} opacity={o} stroke={stroke} strokeWidth={stroke ? 5 : 0} strokeLinejoin="round" />;
const Ring: React.FC<{ x: number; y: number; r: number; ry?: number; color: string; o: number }> = ({ x, y, r, ry, color, o }) =>
  o <= 0.01 ? null : <ellipse cx={x} cy={y} rx={r} ry={ry ?? r} fill="none" stroke={color} strokeWidth={7} opacity={o} />;
const RA: React.FC<{ x: number; y: number; dx: number; o: number; s?: number }> = ({ x, y, dx, o, s = 30 }) =>
  o <= 0.01 ? null : <g opacity={o} fill="none">
      <path d={`M${x + dx * s} ${y} L${x + dx * s} ${y - s} L${x} ${y - s}`} stroke="#fff" strokeWidth={13} />
      <path d={`M${x + dx * s} ${y} L${x + dx * s} ${y - s} L${x} ${y - s}`} stroke={INK} strokeWidth={6} />
    </g>;

/** Ella-tall blocks stacked on the post (to the left of it). */
const Blocks: React.FC<{ g: Geo; n: number; starts: number[]; hi?: number; hiFrom?: number }> = ({ g, n, starts, hi = 0, hiFrom = 0 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {Array.from({ length: n }, (_, i) => {
        const o = ease(f, starts[i], 10);
        const top = i >= n - hi && hi > 0;
        return <rect key={i} x={g.X(0) - 104} y={g.Y((i + 1) * g.h) + 3} width={80} height={g.h - 6} rx={10} fill={top ? PU : G} opacity={0.75 * o * (i % 2 ? 1 : 0.85) * (top ? Math.max(0.55, ease(f, hiFrom, 10)) : 1)} stroke="#fff" strokeWidth={3} />;
      })}
    </>
  );
};

/** The ground side cut into 4 equal parts under the ground line. */
const PartsBar: React.FC<{ g: Geo; tipPx: number; starts: number[]; split: number; y?: number; label?: number }> = ({ g, tipPx, starts, split, y = GY + 60, label = 0 }) => {
  const f = useCurrentFrame();
  const w = tipPx / 4;
  return (
    <>
      {[0, 1, 2, 3].map((i) => {
        const o = ease(f, starts[i], 10);
        const col = split > 0.5 ? (i < 3 ? AMB : SHADOW) : PU;
        return <rect key={i} x={g.X(i * w) + 2} y={y} width={w - 4} height={52} rx={10} fill={col} opacity={0.8 * o} />;
      })}
      <Halo x={g.X(1.5 * w)} y={y + 108} o={label} color={AMB} size={48}>her distance</Halo>
      <Halo x={g.X(tipPx) + 18} y={y + 40} o={label} color={SHADOW} size={48} anchor="start">shadow</Halo>
    </>
  );
};

// ---------- question card, choices ----------
const QCard: React.FC<{ scene: Scene; y?: number; size: number; marks?: boolean }> = ({ scene, y = 150, size, marks = true }) => {
  const M = (i: number, word: string, text: string) => (marks ? <Mark on={wf(scene, i, word)}>{text}</Mark> : <>{text}</>);
  return (
    <Card x={PX} y={y} w={PW} start={0} style={{ fontSize: size, fontWeight: 600, lineHeight: 1.3, padding: '14px 28px 18px' }}>
      <div style={{ display: 'inline-block', background: PU, color: '#fff', borderRadius: 999, padding: '2px 20px', fontSize: 30, fontWeight: 800, marginBottom: 6 }}>AMC 8-style</div>
      <div>
        A lamp sits on top of {M(1, 'a post', 'a post 4.8 m tall.')} {M(2, 'Ella is', 'Ella is 1.2 m tall.')} On flat ground, {M(2, 'she walks', 'she walks 6 m')} in a straight line directly away from the post. {M(3, 'How many', 'How many meters does the tip of her shadow move?')}
      </div>
    </Card>
  );
};
const CH = ['2', '6', '8', '9', '24'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulseAt?: (i: number) => number; hi?: number; hiAt?: number; start?: number }> = ({ x, y, size, pulseAt, hi = -1, hiAt = 0, start = 0 }) => {
  const f = useCurrentFrame();
  const hv = hi >= 0 ? ease(f, hiAt, 10) : 0;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18, whiteSpace: 'nowrap', opacity: vis(f, start) }}>
      {CH.map((c, i) => {
        const s = pulseAt ? pulse(f, pulseAt(i)) : 1;
        const on = i === hi && hv > 0.5;
        return (
          <div key={i} style={{ background: on ? OK : C.card, color: on ? '#fff' : INK, borderRadius: 18, padding: '8px 22px', display: 'flex', alignItems: 'center', gap: 10, fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', transform: `scale(${s * (on ? 1.08 : 1)})` }}>
            <span style={{ color: on ? '#fff' : C.muted, fontSize: size * 0.7, fontWeight: 800 }}>{'ABCDE'[i]}</span>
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

// off-scale labelled figure used from the question to the pause
const OffFig: React.FC<{ shift?: number; ps?: P[]; walk?: number; glow?: number; over?: React.ReactNode; labels?: { post?: number; ella?: number; walk?: number; q?: number } }> = ({ shift = 0, ps, walk = 0, glow = 0, over, labels = {} }) => {
  const g = GO;
  return (
    <Fig
      g={g}
      shift={shift}
      reach={g.tip(O2)}
      low
      walk={walk}
      glow={glow}
      ps={ps ?? [{ d: O1, o: 0.4 }, { d: O2 }]}
      over={
        <>
          <PostLab g={g} o={labels.post ?? 0} t="4.8 m" />
          <PerLab g={g} d={O2} o={labels.ella ?? 0} t="1.2 m" hi />
          <WalkLab g={g} d0={O1} d1={O2} o={labels.walk ?? 0} t="6 m" low />
          <Halo x={g.X(g.tip(O2)) + 14} y={GY - 26} anchor="start" o={labels.q ?? 0} color={RED} size={64}>?</Halo>
          {over}
        </>
      }
    />
  );
};

// ---------- intro ----------
const Intro: SceneComponent = () => {
  const f = useCurrentFrame();
  const g = GO;
  const dc = O1 + (O2 - O1) * ease(f, 8, 100);
  return (
    <Bg>
      <Fig g={g} shift={400} reach={g.tip(O2)} glow={0.5 + 0.5 * Math.sin(f / 8)} ps={[{ d: O1, o: 0.3 }, { d: dc, dot: 1 }]} />
    </Bg>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const shift = 400 * (1 - ease(f, 0, 26));
  const tPost = wf(scene, 1, 'four point eight');
  const tElla = wf(scene, 2, 'one point two');
  const tWalk = wf(scene, 2, 'six meters');
  const tTip = wf(scene, 3, 'tip');
  const q = ease(f, tTip, 10);
  return (
    <Bg>
      <OffFig
        shift={shift}
        glow={Math.max(0, 1 - Math.abs(f - tPost - 10) / 14)}
        walk={ease(f, tWalk, 16)}
        ps={[{ d: O1, o: 0.4 * ease(f, tElla, 10), dot: 0.5 * q }, { d: O2, o: ease(f, tElla - 10, 10), dot: q }]}
        labels={{ post: ease(f, tPost, 8), ella: ease(f, tElla, 8), walk: ease(f, tWalk, 8), q }}
      />
      <QCard scene={scene} size={42} />
      <ChoiceRow x={PX} y={600} size={54} start={wf(scene, 4, 'Two')} pulseAt={(i) => wf(scene, 4, ['Two', 'six', 'eight', 'nine', 'twenty'][i])} />
    </Bg>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t0 = wf(scene, 0, 'The tip');
  const t1 = wf(scene, 1, 'We aren');
  const ray = ease(f, t0 + 6, 40);
  const g = GO;
  return (
    <Bg>
      <Fig
        g={g}
        reach={g.tip(O2)}
        low
        walk={1}
        glow={0.3}
        ps={[{ d: O1, o: 0.4, ray, dot: 0.5 }, { d: O2, ray, dot: 1 }]}
        over={
          <>
            <PostLab g={g} o={1} t="4.8 m" />
            <PerLab g={g} d={O2} o={1} t="1.2 m" hi />
            <WalkLab g={g} d0={O1} d1={O2} o={1} t="6 m" low />
            <Halo x={g.X(g.tip(O2)) + 14} y={GY - 26} anchor="start" o={1} color={RED} size={72}>?</Halo>
            <Ring x={g.X(O2)} y={g.Y(g.h)} r={26} color={LAMPC} o={ease(f, t0 + 30, 12)} />
          </>
        }
      />
      <Tag x={g.X(0) - 100} y={GY + 70} start={t1} color={AMB} size={52}>start: ?</Tag>
      <Card x={PX} y={170} w={PW} start={t0} color={LAMPC} style={{ fontSize: 50, fontWeight: 800, lineHeight: 1.3 }}>
        The tip: where the light just skims past the top of her head.
      </Card>
      <Card x={PX} y={430} w={PW} start={t1} style={{ fontSize: 50, fontWeight: 800, lineHeight: 1.3 }}>
        Start: not given. Walk: 6 m.
      </Card>
    </Bg>
  );
};

const Try1: SceneComponent = ({ scene }) => {
  return (
    <Bg>
      <OffFig ps={[{ d: O1, o: 0.4, dot: 0.5 }, { d: O2, dot: 1 }]} walk={1} labels={{ post: 1, ella: 1, walk: 1, q: 1 }} />
      <QCard scene={scene} size={38} marks={false} />
      <ChoiceRow x={PX} y={452} size={50} />
      <SmallCount scene={scene} cx={1355} top={535} />
    </Bg>
  );
};

// ---------- sol1-ray (to scale, 80 px per metre) ----------
const GR = gm(80, 230);
const R1 = 240; // 3 m
const Sol1Ray: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = GR;
  const t = g.tip(R1);
  const tRay = wf(scene, 0, 'Draw');
  const tBig = wf(scene, 1, 'big triangle');
  const tSmall = wf(scene, 1, 'Ella and her');
  const tRA = wf(scene, 2, 'right angle');
  const tArc = wf(scene, 2, 'share');
  const ang = Math.atan2(g.L, -t);
  const r = 38;
  const ax = g.X(t) - r;
  const bx = g.X(t) + r * Math.cos(ang);
  const by = GY - r * Math.sin(ang);
  return (
    <Bg>
      <Fig
        g={g}
        reach={t}
        ps={[{ d: R1, ray: ease(f, tRay, 40), dot: ease(f, tRay + 30, 10) }]}
        under={
          <>
            <Poly pts={[[g.X(0), GY], [g.X(0), g.Y(g.L)], [g.X(t), GY]]} fill="rgba(123,97,255,0.14)" stroke={PU} o={ease(f, tBig, 12)} />
            <Poly pts={[[g.X(R1), GY], [g.X(R1), g.Y(g.h)], [g.X(t), GY]]} fill="rgba(12,194,129,0.45)" o={ease(f, tSmall, 12)} />
          </>
        }
        over={
          <>
            <PostLab g={g} o={1} t="4.8 m" />
            <PerLab g={g} d={R1} o={1} t="1.2 m" />
            <RA x={g.X(0)} y={GY} dx={1} o={ease(f, tRA, 10)} />
            <RA x={g.X(R1)} y={GY} dx={1} s={24} o={ease(f, tRA + 14, 10)} />
            <path d={`M${ax} ${GY} A${r} ${r} 0 0 1 ${bx} ${by}`} stroke={RED} strokeWidth={7} fill="none" opacity={ease(f, tArc, 12)} />
          </>
        }
      />
      <Card x={PX} y={170} w={PW} start={tRay} end={tBig - 6} color={LAMPC} style={{ fontSize: 50, fontWeight: 800, lineHeight: 1.3 }}>
        Light ray: lamp, top of her head, tip of the shadow.
      </Card>
      <Card x={PX} y={170} w={PW} start={tBig} end={tRA - 6} color={PU} style={{ fontSize: 50, fontWeight: 800, lineHeight: 1.3 }}>
        <span style={{ color: PU }}>Big triangle</span>: post, ground, ray.
        <div style={{ opacity: ease(f, tSmall, 10) }}><span style={{ color: G }}>Small triangle</span>: Ella and her shadow.</div>
      </Card>
      <Card x={PX} y={170} w={PW} start={tRA} color={OK} style={{ fontSize: 50, fontWeight: 800, lineHeight: 1.3 }}>
        <div>Both: a right angle.</div>
        <div style={{ opacity: ease(f, tArc, 10) }}>Both: the same angle at the tip.</div>
        <div style={{ opacity: ease(f, lend(scene, 2, -50), 10), color: OK, fontSize: 60 }}>Same shape!</div>
      </Card>
    </Bg>
  );
};

// ---------- sol1-parts ----------
const Sol1Parts: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = GR;
  const t0 = at(scene, 0, 0.25);
  const t1 = at(scene, 1, 0.1);
  const t2 = at(scene, 2, 0.05);
  const tSplit = wf(scene, 2, 'Her shadow');
  const t3 = at(scene, 3, 0.05);
  const ph = ease(f, t3, 20);
  const dc = f >= t3 ? R1 + 100 * ph * Math.sin(((f - t3) / Math.max(1, scene.lines[3].frames - 10)) * Math.PI * 2) : R1;
  const tipPx = g.tip(dc);
  const bs = (a: number, b: number) => [0, 1, 2, 3].map((i) => a + (b - a) * (i / 3));
  const starts = f >= t2 ? [t2, t2, t2, t2] : bs(t1, at(scene, 1, 0.7));
  return (
    <Bg>
      <Fig g={g} reach={g.tip(R1 + 100)} ps={[{ d: dc, ray: 1 }]} under={<Blocks g={g} n={4} starts={bs(at(scene, 0, 0.45), at(scene, 0, 0.75))} />} over={<PostLab g={g} o={ease(f, t0, 8) * 0} t="" />} />
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        <PartsBar g={g} tipPx={tipPx} starts={starts} split={ease(f, tSplit, 8)} label={ease(f, tSplit, 10)} />
      </svg>
      <TexAt x={PX} y={170} tex={T`4 \times 1.2 = 4.8`} start={at(scene, 0, 0.55)} size={64} />
      <Card x={PX} y={330} w={PW} start={t1} color={PU} style={{ fontSize: 50, fontWeight: 800, lineHeight: 1.3 }}>
        Ground side of the big triangle: 4 shadows long.
      </Card>
      <Card x={PX} y={560} w={PW} start={t2} color={AMB} style={{ fontSize: 50, fontWeight: 800, lineHeight: 1.3 }}>
        4 equal parts: <span style={{ color: SHADOW }}>1 shadow</span> + <span style={{ color: AMB }}>3 her distance</span>
      </Card>
      <Tag x={PX} y={730} start={t3} color={G} size={50}>true wherever she stands</Tag>
    </Bg>
  );
};

// ---------- sol1-walk (to scale, 55 px per metre) ----------
const GW = gm(50, 200);
const W1 = 150; // 3 m
const W2 = 450; // 9 m
const Sol1Walk: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = GW;
  const t1 = g.tip(W1);
  const t2 = g.tip(W2);
  const tWalk = at(scene, 0, 0.05);
  const tEach = wf(scene, 0, 'each part');
  const tL2 = at(scene, 1, 0.02);
  const tAll = wf(scene, 1, 'Four parts');
  const tL3 = at(scene, 2, 0);
  const w = 50;
  const wA = ease(f, tWalk, 16);
  const rowA = GY + 70;
  const rowB = GY + 140;
  const ext = (i: number) => {
    const s = i < 3 ? tEach + i * 8 : tAll;
    return ease(f, s, 12);
  };
  return (
    <Bg>
      <Fig g={g} reach={t2} walk={wA} ps={[{ d: W1, o: f >= tWalk + 10 ? 0.45 : 1, ray: 1, dot: 1 }, { d: W2, o: ease(f, tWalk, 14), ray: 1, dot: ease(f, tWalk, 14) }]} over={
        <>
          <WalkLab g={g} d0={W1} d1={W2} o={wA} t="6 m" />
          {[0, 1, 2, 3].map((i) => (
            <rect key={`a${i}`} x={g.X(i * w) + 2} y={rowA} width={w - 4} height={50} rx={10} fill={i < 3 ? AMB : SHADOW} opacity={0.85} />
          ))}
          {[0, 1, 2, 3].map((i) => (
            <g key={`b${i}`} opacity={ease(f, tWalk + 10, 10)}>
              <rect x={g.X(i * 3 * w) + 2} y={rowB} width={w - 2} height={50} rx={10} fill={i < 3 ? AMB : SHADOW} opacity={0.85} />
              <rect x={g.X(i * 3 * w + w)} y={rowB} width={(2 * w) * ext(i) - 2} height={50} rx={10} fill={BLUE} />
              <text x={g.X(i * 3 * w + 2 * w)} y={rowB + 40} fontSize={48} fontWeight={900} fill="#fff" textAnchor="middle" fontFamily={FONT} opacity={ext(i) > 0.9 ? 1 : 0}>+2</text>
            </g>
          ))}
          {f >= tL3 && <line x1={g.X(t1)} y1={GY + 44} x2={g.X(t2)} y2={GY + 44} stroke={OK} strokeWidth={12} strokeLinecap="round" opacity={ease(f, tL3, 12)} />}
        </>
      } />
      <TexAt x={PX} y={160} tex={T`6 \div 3 = 2`} start={tEach} size={72} />
      <TexSeq x={PX} y={290} size={72} items={[{ tex: T`4 \times 2 =`, at: tAll }, { tex: T`4 \times 2 = \color{#21c45d}{8}`, at: tL3 }]} />
      <Card x={PX} y={430} w={PW} start={tL3} color={OK} style={{ fontSize: 120, fontWeight: 900, color: OK, textAlign: 'center', lineHeight: 1.1 }}>
        8 m
      </Card>
      <ChoiceRow x={PX} y={650} size={54} hi={2} hiAt={tL3 + 12} start={tL3 + 6} />
      <Confetti x={1560} y={380} start={tL3 + 4} seed={5} />
      <Badge x={1700} y={300} w={300} start={tL3 + 4} chimeAt={lend(scene, 2)} text={<><span>C</span></>} />
    </Bg>
  );
};

// ---------- sol1-check ----------
const Sol1Check: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = GW;
  const t1 = g.tip(W1);
  const t2 = g.tip(W2);
  const a = at(scene, 0, 0.1);
  const b = at(scene, 1, 0.05);
  const L2 = f >= b;
  const Flag: React.FC<{ x: number; y: number; start: number; color: string; children: string }> = ({ x, y, start, color, children }) => <Tag x={x - 34} y={y} start={start} color={color} size={46}>{children}</Tag>;
  return (
    <Bg>
      <Fig
        g={g}
        reach={t2}
        ps={L2 ? [{ d: W1, o: 0.45, ray: 1, dot: 1 }, { d: W2, ray: ease(f, b, 20), dot: ease(f, b + 10, 10) }] : [{ d: W1, ray: 1, dot: 1 }]}
        over={
          <>
            {(L2 ? [0, 3, 6, 9, 12] : [0, 1, 2, 3, 4]).map((m) => (
              <line key={m} x1={g.X(m * 50)} y1={GY - 14} x2={g.X(m * 50)} y2={GY + 14} stroke={AMB} strokeWidth={6} opacity={m === 0 ? 0 : 1} />
            ))}
          </>
        }
      />
      <Flag x={g.X(W1)} y={GY + 44} start={a} color={G}>3</Flag>
      <Flag x={g.X(t1)} y={GY + 122} start={a + 16} color={RED}>4</Flag>
      <Flag x={g.X(W2)} y={GY + 44} start={b} color={G}>9</Flag>
      <Flag x={g.X(t2)} y={GY + 122} start={b + 20} color={RED}>12</Flag>
      <TexAt x={PX} y={170} tex={T`\text{each part} = 1`} start={a} end={b - 6} size={60} />
      <TexAt x={PX} y={270} tex={T`\text{tip} = 3 + 1 = 4`} start={a + 16} end={b - 6} size={60} />
      <TexAt x={PX} y={170} tex={T`\text{each part} = 3`} start={b} size={60} />
      <TexAt x={PX} y={270} tex={T`\text{tip} = 9 + 3 = 12`} start={b + 20} size={60} />
      <TexAt x={PX} y={400} tex={T`12 - 4 = 8`} start={wf(scene, 1, "That's")} size={72} color={OK} />
    </Bg>
  );
};

// ---------- sol2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = GW;
  const t2 = g.tip(W2);
  const tLine = at(scene, 0, 0.35);
  const tBl = at(scene, 1, 0.05);
  const tTop = wf(scene, 1, 'Same shape');
  const t3 = at(scene, 2, 0.02);
  const t4 = at(scene, 3, 0.0);
  const tGrow = wf(scene, 3, 'one third of six');
  const t5 = at(scene, 4, 0.0);
  const t6 = at(scene, 5, 0.05);
  const dash = ease(f, tLine, 22);
  const bs = [tBl, tBl + 8, tBl + 16, tBl + 24];
  const growLen = (t2 - W2) * (2 / 3);
  const ang2 = Math.atan2(g.L - g.h, W2);
  return (
    <Bg>
      <Fig
        g={g}
        reach={t2}
        walk={1}
        ps={[{ d: W1, o: 0.45, ray: 1, dot: 1 }, { d: W2, ray: 1, dot: 1 }]}
        under={
          <>
            <Poly pts={[[g.X(0), g.Y(g.L)], [g.X(0), g.Y(g.h)], [g.X(W2), g.Y(g.h)]]} fill="rgba(123,97,255,0.28)" o={ease(f, tTop, 12)} />
            <Blocks g={g} n={4} starts={bs} hi={3} hiFrom={tTop} />
            <Poly pts={[[g.X(W2), GY], [g.X(W2), g.Y(g.h)], [g.X(t2), GY]]} fill="rgba(12,194,129,0.45)" o={ease(f, tTop, 12)} />
          </>
        }
        over={
          <>
            <line x1={g.X(W2)} y1={g.Y(g.h)} x2={g.X(W2) - (W2) * dash} y2={g.Y(g.h)} stroke={INK} strokeWidth={5} strokeDasharray="14 10" opacity={dash > 0 ? 1 : 0} />
            <rect x={g.X(t2) - growLen} y={GY + 4} width={growLen} height={32} rx={12} fill={AMB} opacity={ease(f, tGrow, 10)} />
            <WalkLab g={g} d0={W1} d1={W2} o={ease(f, t4, 10)} t="+6" />
            <Halo x={g.X(W2 * 0.4)} y={g.Y(g.h) - 16} o={ease(f, tLine + 20, 10) * (1 - ease(f, t4, 8))} color={AMB} size={48}>her distance</Halo>
            <RA x={g.X(0)} y={g.Y(g.h)} dx={1} s={24} o={ease(f, tTop, 10)} />
            <RA x={g.X(W2)} y={GY} dx={1} s={24} o={ease(f, tTop, 10)} />
            <path d={`M${g.X(W2) - 40} ${g.Y(g.h)} A40 40 0 0 1 ${g.X(W2) - 40 * Math.cos(ang2)} ${g.Y(g.h) - 40 * Math.sin(ang2)}`} stroke={RED} strokeWidth={7} fill="none" opacity={ease(f, tTop + 10, 10)} />
            <path d={`M${g.X(t2) - 40} ${GY} A40 40 0 0 1 ${g.X(t2) - 40 * Math.cos(ang2)} ${GY - 40 * Math.sin(ang2)}`} stroke={RED} strokeWidth={7} fill="none" opacity={ease(f, tTop + 10, 10)} />
          </>
        }
      />
      <Card x={PX} y={160} w={PW} start={tBl} end={t3 - 4} color={PU} style={{ fontSize: 50, fontWeight: 800, lineHeight: 1.3 }}>
        Post: 4 Ellas tall. Top triangle: 3 Ellas tall.
      </Card>
      <TexAt x={PX} y={160} tex={T`1 \text{ Ella} = \dfrac{1}{3} \text{ of } 3 \text{ Ellas}`} start={t3} end={t4 - 6} size={58} />
      <TexAt x={PX} y={320} tex={T`\text{shadow} = \dfrac{1}{3} \times \text{distance}`} start={wf(scene, 2, 'So her shadow')} end={t4 - 6} size={58} />
      <TexAt x={PX} y={160} tex={T`\text{walk } +6`} start={t4} size={64} color={BLUE} />
      <TexAt x={PX} y={270} tex={T`\dfrac{1}{3} \times 6 = 2`} start={tGrow} size={64} color={AMB} />
      <div style={{ position: 'absolute', left: PX, top: 520, display: 'flex', alignItems: 'center', gap: 12, opacity: vis(f, t5), fontSize: 60, fontWeight: 900, color: '#fff' }}>
        <div style={{ width: 240, height: 80, background: BLUE, borderRadius: 18, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>6</div>
        <div style={{ color: INK, fontSize: 64 }}>+</div>
        <div style={{ width: 80, height: 80, background: AMB, borderRadius: 18, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>2</div>
        <div style={{ color: INK, fontSize: 64 }}>=</div>
        <div style={{ width: 320, height: 80, background: OK, borderRadius: 18, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>8</div>
      </div>
      <Card x={PX} y={640} w={PW} start={t6} color={PU} style={{ fontSize: 50, fontWeight: 800, lineHeight: 1.3, textAlign: 'center' }}>
        How much does the shadow grow?
      </Card>
    </Bg>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ y: number; letter: string; num: string; start: number; children: React.ReactNode }> = ({ y, letter, num, start, children }) => (
  <Card x={PX} y={y} w={PW} start={start} color={RED} style={{ height: 140, padding: '10px 24px' }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 24, height: '100%' }}>
      <div style={{ flexShrink: 0, width: 76, height: 76, borderRadius: 38, background: RED, color: '#fff', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{letter}</div>
      <div style={{ fontSize: 84, fontWeight: 900, color: RED, minWidth: 130, flexShrink: 0 }}>{num}</div>
      <div style={{ fontSize: 46, fontWeight: 800, color: INK }}>{children}</div>
    </div>
  </Card>
);
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = GW;
  const t2 = g.tip(W2);
  const tB = at(scene, 0, 0.02);
  const tA = at(scene, 1, 0.02);
  const tE = at(scene, 2, 0.02);
  const tE2 = at(scene, 3, 0.02);
  const tD = at(scene, 4, 0.02);
  const hB = ease(f, tB, 10) * (1 - ease(f, tA, 10));
  const hA = ease(f, tA, 10) * (1 - ease(f, tE, 10));
  const hD = ease(f, tD, 10);
  const growLen = (t2 - W2) * (2 / 3);
  return (
    <Bg>
      <Fig
        g={g}
        reach={t2}
        walk={1}
        ps={[{ d: W1, o: 0.45, ray: 1, dot: 1 }, { d: W2, ray: 1, dot: 1 }]}
        over={
          <>
            <WalkLab g={g} d0={W1} d1={W2} o={1} t="6 m" />
            <Ring x={g.X((W1 + W2) / 2)} y={g.Y(g.h * 0.4) - 44} r={74} ry={36} color={RED} o={hB} />
            <rect x={g.X(t2) - growLen} y={GY + 4} width={growLen} height={32} rx={12} fill={AMB} opacity={hA} />
            <rect x={g.X(t2) - growLen} y={GY + 4} width={growLen} height={32} rx={12} fill={AMB} opacity={hD * 0.9} />
          </>
        }
      />
      <TrapCard y={160} letter="B" num="6" start={tB}>her own walk</TrapCard>
      <TrapCard y={330} letter="A" num="2" start={tA}>only the shadow's growth</TrapCard>
      <TrapCard y={500} letter="E" num="24" start={tE}>
        <span style={{ position: 'relative', display: 'inline-block', minWidth: 700, height: 80 }}>
          <span style={{ position: 'absolute', left: 0, top: 0, opacity: 1 - ease(f, tE2, 8) }}><Tex tex={T`6 \times 4`} size={58} /></span>
          <span style={{ position: 'absolute', left: 0, top: 0, height: 80, display: 'flex', alignItems: 'center', fontSize: 48, opacity: ease(f, tE2 + 6, 10), whiteSpace: 'nowrap' }}>4 = ground side : shadow</span>
        </span>
      </TrapCard>
      <TrapCard y={670} letter="D" num="9" start={tD}>
        <span style={{ fontSize: 50 }}>needs +3, but <Tex tex={T`6 \div 3 = 2`} size={54} /></span>
      </TrapCard>
    </Bg>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ start: (i: number) => number; size: number }> = ({ start, size }) => {
  const f = useCurrentFrame();
  return (
    <Card x={PX} y={150} w={PW} start={0} color={PU} style={{ fontSize: size, fontWeight: 700, lineHeight: 1.3, padding: '14px 28px 18px' }}>
      <div style={{ display: 'inline-block', background: PU, color: '#fff', borderRadius: 999, padding: '2px 20px', fontSize: 30, fontWeight: 800, marginBottom: 6 }}>Your turn</div>
      <div style={{ opacity: vis(f, start(0)) }}>A lamp sits on a post 30 ft tall. Omar is 5 ft tall.</div>
      <div style={{ opacity: vis(f, start(1)) }}>He walks 10 ft directly away from the post. How many feet does the tip of his shadow move?</div>
    </Card>
  );
};
const VarFig: React.FC<{ f1?: number; f2?: number; walk?: number; q?: number; post?: number; om?: number; wl?: number; glow?: number }> = ({ f1 = 1, f2 = 1, walk = 0, q = 0, post = 0, om = 0, wl = 0, glow = 0 }) => {
  const g = GVO;
  return (
    <Fig
      g={g}
      reach={g.tip(V2)}
      low
      walk={walk}
      glow={glow}
      color={BLUE}
      ps={[{ d: V1, o: 0.4 * f1, dot: 0.5 * q }, { d: V2, o: f2, dot: q }]}
      over={
        <>
          <PostLab g={g} o={post} t="30 ft" />
          <PerLab g={g} d={V2} o={om} t="5 ft" color={BLUE} hi />
          <WalkLab g={g} d0={V1} d1={V2} o={wl} t="10 ft" low />
          <Halo x={g.X(g.tip(V2)) + 20} y={GY - 26} anchor="start" o={q} color={RED} size={72}>?</Halo>
        </>
      }
    />
  );
};
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t0 = wf(scene, 0, 'thirty');
  const t0b = wf(scene, 0, 'five feet');
  const t1 = wf(scene, 1, 'He walks');
  const t1b = wf(scene, 1, 'ten feet');
  const t2 = wf(scene, 1, 'How many');
  return (
    <Bg>
      <VarFig f1={ease(f, t0b, 10)} f2={ease(f, t1, 12)} walk={ease(f, t1, 16)} post={ease(f, t0, 8)} om={ease(f, t0b, 8)} wl={ease(f, t1b, 8)} q={ease(f, t2, 10)} glow={Math.max(0, 1 - Math.abs(f - t0 - 10) / 14)} />
      <VCard start={(i) => [t0, t1][i]} size={44} />
    </Bg>
  );
};
const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <VarFig walk={1} q={1} post={1} om={1} wl={1} />
    <VCard start={() => -999} size={40} />
    <SmallCount scene={scene} cx={1355} top={535} />
  </Bg>
);

// ---------- variant-answer (to scale, 18 px per foot; the parts bar is drawn big on the right) ----------
const GV = mkG(420, 70, 200); // 14 px per foot
const VA1 = 140; // 10 ft
const VA2 = 280; // 20 ft
const VAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = GV;
  const t1 = g.tip(VA1);
  const t2 = g.tip(VA2);
  const t0 = at(scene, 0, 0.3);
  const t1l = at(scene, 1, 0.05);
  const t2l = at(scene, 2, 0.15);
  const tEach = wf(scene, 2, 'each part');
  const t3 = at(scene, 3, 0.0);
  const t4 = at(scene, 4, 0.0);
  const U = 44;
  const bx = PX + 20;
  const rowA = 270;
  const rowB = 440;
  const ext = (i: number) => ease(f, i < 5 ? tEach + i * 6 : t3 + 20, 12);
  return (
    <Bg>
      <Fig
        g={g}
        reach={t2}
        walk={ease(f, t2l, 16)}
        color={BLUE}
        ps={[{ d: VA1, o: f >= t2l ? 0.45 : 1, ray: 1, dot: 1 }, { d: VA2, o: ease(f, t2l, 12), ray: 1, dot: ease(f, t2l, 12) }]}
        over={
          <>
            <PostLab g={g} o={1} t="30 ft" />
            <PerLab g={g} d={VA1} o={1} t="5 ft" color={BLUE} />
            <WalkLab g={g} d0={VA1} d1={VA2} o={ease(f, t2l, 10)} t="10 ft" up />
            {f >= t4 && <line x1={g.X(t1)} y1={GY + 44} x2={g.X(t2)} y2={GY + 44} stroke={OK} strokeWidth={12} strokeLinecap="round" opacity={ease(f, t4, 12)} />}
          </>
        }
      />
      <TexAt x={PX} y={160} tex={T`30 = 6 \times 5`} start={at(scene, 0, 0.1)} size={64} />
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const o = ease(f, t0 + i * 5, 10);
          const split = f >= t1l;
          return <rect key={i} x={bx + i * U + 2} y={rowA} width={U - 4} height={56} rx={10} fill={split ? (i < 5 ? AMB : SHADOW) : PU} opacity={0.85 * o} />;
        })}
        <Halo x={bx + 2.5 * U} y={rowA + 114} o={ease(f, t1l, 10)} color={AMB} size={48}>his distance</Halo>
        <Halo x={bx + 6 * U + 16} y={rowA + 44} o={ease(f, t1l, 10)} color={SHADOW} size={48} anchor="start">shadow</Halo>
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <g key={`b${i}`} opacity={ease(f, tEach - 4, 10)}>
            <rect x={bx + i * 3 * U + 2} y={rowB} width={U - 2} height={56} rx={10} fill={i < 5 ? AMB : SHADOW} opacity={0.85} />
            <rect x={bx + i * 3 * U + U} y={rowB} width={2 * U * ext(i) - 2} height={56} rx={10} fill={BLUE} />
            <text x={bx + i * 3 * U + 2 * U} y={rowB + 44} fontSize={48} fontWeight={900} fill="#fff" textAnchor="middle" fontFamily={FONT} opacity={ext(i) > 0.9 ? 1 : 0}>+2</text>
          </g>
        ))}
      </svg>
      <TexAt x={PX} y={540} tex={T`10 \div 5 = 2`} start={tEach} size={64} />
      <TexSeq x={PX} y={650} size={72} items={[{ tex: T`6 \times 2 =`, at: t3 + 6 }, { tex: T`6 \times 2 = \color{#21c45d}{12}`, at: t4 }]} />
      <Confetti x={1560} y={720} start={t4} seed={9} />
      <Badge x={1640} y={740} w={420} start={t4} chimeAt={lend(scene, 4)} text={<><span>12</span><span style={{ fontSize: 56 }}>ft</span></>} />
    </Bg>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = GR;
  const t0 = at(scene, 0, 0.3);
  const t1 = at(scene, 1, 0.1);
  const t3 = at(scene, 2, 0.1);
  const tipFix = g.tip(R1);
  const dc = f >= t1 ? R1 + 100 * ease(f, t1, 20) * Math.sin(((f - t1) / 150) * Math.PI * 2) : R1;
  const t = g.tip(dc);
  const glow = ease(f, t0, 14);
  return (
    <Bg>
      <Fig
        g={g}
        reach={g.tip(R1 + 100)}
        ps={[{ d: dc, ray: 1, dot: 1 }]}
        glow={glow}
        under={
          <>
            <Poly pts={[[g.X(0), GY], [g.X(0), g.Y(g.L)], [g.X(t), GY]]} fill="rgba(123,97,255,0.18)" stroke={PU} o={glow} />
            <Poly pts={[[g.X(dc), GY], [g.X(dc), g.Y(g.h)], [g.X(t), GY]]} fill="rgba(12,194,129,0.5)" stroke={G} o={glow} />
          </>
        }
      />
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        <PartsBar g={g} tipPx={f >= t1 ? t : tipFix} starts={[t1, t1, t1, t1]} split={1} label={ease(f, t1, 10)} />
      </svg>
      <Card x={PX} y={170} w={PW} start={t0} end={t3} color={PU} style={{ fontSize: 50, fontWeight: 800, lineHeight: 1.3 }}>
        The light ray makes two triangles with the <span style={{ color: PU }}>same shape</span>.
      </Card>
      <Card x={PX} y={400} w={PW} start={t1} end={t3} color={AMB} style={{ fontSize: 50, fontWeight: 800, lineHeight: 1.3 }}>
        The shadow is always the same part of the ground from the post to the tip.
      </Card>
      <SignOff start={t3} text="Enjoy the walk!" />
    </Bg>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-ray': Sol1Ray,
  'sol1-parts': Sol1Parts,
  'sol1-walk': Sol1Walk,
  'sol1-check': Sol1Check,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style" /> : null);

// ---------- thumbnail: "Where's the Tip?" (off-scale street, no answer, no helper lines) ----------
export const Thumb: React.FC = () => {
  const bx = 70;
  const gy = 540;
  const L = 336;
  const h = 140;
  const d = 350;
  const t = (d * L) / (L - h);
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={["Where's", <span key="a">the <span style={{ color: C.red }}>Tip?</span></span>]}>
      <svg viewBox="0 0 700 640" style={{ width: '100%', height: '100%' }}>
        <line x1={bx - 40} y1={gy} x2={bx + t} y2={gy} stroke="#c3c9d6" strokeWidth={9} strokeLinecap="round" />
        <rect x={bx + d} y={gy + 4} width={t - d} height={44} rx={14} fill={SHADOW} />
        <rect x={bx - 9} y={gy - L} width={18} height={L} fill="#6b7280" />
        <line x1={bx} y1={gy - L} x2={bx + t} y2={gy} stroke={LAMPC} strokeWidth={16} opacity={0.25} strokeLinecap="round" />
        <line x1={bx} y1={gy - L} x2={bx + t} y2={gy} stroke={LAMPC} strokeWidth={5} strokeLinecap="round" />
        <circle cx={bx} cy={gy - L} r={70} fill={LAMPC} opacity={0.25} />
        <circle cx={bx} cy={gy - L} r={30} fill={LAMPC} stroke="#d99a00" strokeWidth={5} />
        <rect x={bx + d - 24} y={gy - h + 48} width={48} height={h - 48} rx={22} fill={G} />
        <circle cx={bx + d} cy={gy - h + 24} r={24} fill={G} />
        <circle cx={bx + t} cy={gy} r={22} fill={C.red} stroke="#fff" strokeWidth={5} />
        <text x={bx + t - 20} y={gy - 50} fontSize={140} fontWeight={900} fill={C.red} textAnchor="middle" fontFamily={FONT} stroke={C.bg} strokeWidth={16} paintOrder="stroke">?</text>
      </svg>
    </ThumbFrame>
  );
};
