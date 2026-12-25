import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti, Mark } from '../../lib/ui';

export const SLUG = '2026-12-24-four-copies-of-itself';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`);
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
const OK = C.green;
const ERR = C.red;
const VIO = C.violet; // the big rectangle
const GRN = C.primary; // the piece
const CH = [36, 48, 72, 96, 144];
const PX = 1100; // right panel x
const NEVER = 1e9;

const gT = (s: string) => `{\\color{#0cc281}${s}}`;
const vT = (s: string) => `{\\color{#7b61ff}${s}}`;
const rT = (s: string) => `{\\color{#ef4343}${s}}`;

// ---------- small helpers ----------
const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;
const op = (f: number, a: number, b?: number) => ease(f, a, 12) * (b === undefined ? 1 : 1 - ease(f, b, 10));

const Card: React.FC<{ x: number; y: number; w?: number; start: number; end?: number; color?: string; style?: React.CSSProperties; children?: React.ReactNode }> = ({ x, y, w, start, end, color, style, children }) => {
  const f = useCurrentFrame();
  const o = op(f, start, end);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 30px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', border: color ? `6px solid ${color}` : undefined, transform: `translateY(${(1 - o) * 24}px)`, ...style, opacity: o }}>
      {children}
    </div>
  );
};

const Say: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end, size = 56, color = C.ink, weight = 900, center, children }) => {
  const f = useCurrentFrame();
  const o = op(f, start, end);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', fontSize: size, fontWeight: weight, color, opacity: o, transform: `translate(${center ? '-50%' : '0'}, ${(1 - o) * 16}px)` }}>{children}</div>
  );
};

const Tag: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; children: React.ReactNode }> = ({ x, y, start, end, color = VIO, size = 44, children }) => {
  const f = useCurrentFrame();
  const o = op(f, start, end);
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - o) * 14}px)` }}>{children}</div>
  );
};

const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string }> = ({ x, y, start, end, tex, size = 60, color = C.ink }) => {
  const f = useCurrentFrame();
  const o = op(f, start, end);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - o) * 16}px)` }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

/** An equation whose tail appears later: the full row is drawn with its tail hidden (phantom), then the full row fades in over it. */
const EqTail: React.FC<{ x: number; y: number; head: string; tail: string; start: number; tailAt: number; end?: number; size?: number }> = ({ x, y, head, tail, start, tailAt, end, size = 64 }) => {
  const f = useCurrentFrame();
  const o = op(f, start, end);
  const t = ease(f, tailAt, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - o) * 16}px)` }}>
      <Tex tex={`${head} \\phantom{${tail}}`} size={size} />
      <div style={{ position: 'absolute', left: 0, top: 0, opacity: t }}>
        <Tex tex={`${head} ${tail}`} size={size} />
      </div>
    </div>
  );
};

const Chime: React.FC<{ at: number }> = ({ at: a }) => (
  <Sequence from={a} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Badge: React.FC<{ x: number; y: number; start: number; text: string }> = ({ x, y, start, text }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  if (s <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x - 200, top: y - 90, width: 400, height: 180, borderRadius: 44, background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 104, fontWeight: 900, whiteSpace: 'nowrap', transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>
      {text}
    </div>
  );
};

const MarkIcon: React.FC<{ ok: boolean; x: number; y: number; start: number; size?: number }> = ({ ok, x, y, start, size = 60 }) => {
  const f = useCurrentFrame();
  return (
    <svg width={size} height={size} viewBox="0 0 54 54" style={{ position: 'absolute', left: x, top: y, opacity: ease(f, start, 10) }}>
      <circle cx={27} cy={27} r={27} fill={ok ? OK : ERR} />
      {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
    </svg>
  );
};

const Fade: React.FC<{ a?: number; b?: number; children: React.ReactNode }> = ({ a = -99, b = NEVER, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, a, 10) * (1 - ease(f, b, 10));
  if (o < 0.003) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const ChoiceRow: React.FC<{ x: number; y: number; start: number; size?: number }> = ({ x, y, start, size = 48 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18 }}>
      {CH.map((c, i) => (
        <div key={i} style={{ ...fadeUp(f, start + i * 3, 10), background: C.card, color: C.ink, borderRadius: 18, padding: '10px 22px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
          <span style={{ opacity: 0.6, fontSize: size * 0.72, marginRight: 10 }}>{'ABCDE'[i]}</span>
          {c}
        </div>
      ))}
    </div>
  );
};

const NotToScale: React.FC<{ x: number; y: number; start?: number; end?: number }> = ({ x, y, start = 8, end }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: x, top: y, fontSize: 36, fontWeight: 700, color: C.muted, opacity: op(f, start, end), whiteSpace: 'nowrap' }}>not to scale</div>;
};

// ---------- figures ----------
type Box = { x: number; y: number; w: number; h: number };
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const lerpBox = (a: Box, b: Box, p: number): Box => ({ x: lerp(a.x, b.x, p), y: lerp(a.y, b.y, p), w: lerp(a.w, b.w, p), h: lerp(a.h, b.h, p) });

type Hi = { i: number; color: string; o: number };
/** A rectangle cut into n upright pieces by n-1 vertical lines (cuts: start frame of each line, or one frame for all). */
const Fig: React.FC<{ box: Box; n?: number; cuts?: number | number[]; tint?: number; hi?: Hi[]; stroke?: string; fill?: string; dur?: number; sw?: number }> = ({ box, n = 4, cuts = -99, tint = NEVER, hi = [], stroke = VIO, fill = '#fff', dur = 14, sw = 8 }) => {
  const f = useCurrentFrame();
  const { x, y, w, h } = box;
  const cw = w / n;
  const cs = (j: number) => (Array.isArray(cuts) ? cuts[j] : cuts);
  const tp = ease(f, tint, 14);
  return (
    <Stage>
      <rect x={x} y={y} width={w} height={h} fill={fill} />
      {tp > 0.01 && range(n).map((i) => <rect key={`t${i}`} x={x + i * cw} y={y} width={cw} height={h} fill={i % 2 ? C.violetSoft : C.primarySoft} opacity={tp} />)}
      {hi.map((p) => p.o > 0.01 && <rect key={`h${p.i}`} x={x + p.i * cw} y={y} width={cw} height={h} fill={p.color} opacity={p.o} />)}
      {range(n - 1).map((j) => {
        const q = ease(f, cs(j), dur);
        if (q <= 0) return null;
        const xx = x + (j + 1) * cw;
        return <line key={`c${j}`} x1={xx} y1={y} x2={xx} y2={y + h * q} stroke={C.ink} strokeWidth={6} />;
      })}
      <rect x={x} y={y} width={w} height={h} fill="none" stroke={stroke} strokeWidth={sw} />
    </Stage>
  );
};

/** Bracket under (or beside) a side with a label. */
const Span: React.FC<{ x1: number; x2: number; y: number; start: number; end?: number; label: string; color?: string; size?: number }> = ({ x1, x2, y, start, end, label, color = C.ink, size = 56 }) => {
  const f = useCurrentFrame();
  const o = op(f, start, end);
  return (
    <>
      <Stage>
        <g opacity={o} stroke={color} strokeWidth={5} fill="none">
          <path d={`M${x1} ${y - 10} L${x1} ${y + 10} M${x1} ${y} L${x2} ${y} M${x2} ${y - 10} L${x2} ${y + 10}`} />
        </g>
      </Stage>
      <Say x={(x1 + x2) / 2} y={y + 8} start={start} end={end} size={size} color={color} center>
        {label}
      </Say>
    </>
  );
};

const Qmark: React.FC<{ x: number; y: number; start: number; end?: number; r?: number }> = ({ x, y, start, end, r = 62 }) => {
  const f = useCurrentFrame();
  const s = pop(f, start) * (end === undefined ? 1 : 1 - ease(f, end, 8));
  if (s <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: r, background: '#fff', border: `8px solid ${C.ink}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: r * 1.5, fontWeight: 900, color: C.ink, transform: `scale(${s})` }}>
      ?
    </div>
  );
};

// the main rectangle: off-scale (12 : 7.2) until the pause, then true (12 : 6)
const SM: Box = { x: 160, y: 410, w: 520, h: 312 };
const TRUE: Box = { x: 140, y: 250, w: 840, h: 420 }; // pieces 210 x 420
const SQ = 70; // px per unit in TRUE

const Q = (
  <>
    A rectangle has a long side of 12. Three lines parallel to its short sides cut it into 4 congruent rectangles. Each small rectangle has the same shape as the big one. What is the area of the big rectangle?
  </>
);

// ---------- intro ----------
const INTRO: Box = { x: 510, y: 260, w: 900, h: 540 };
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c0 = at(scene, 0, 0.3);
  const pu = (i: number) => {
    const s = at(scene, 0, 0.72) + i * 6;
    return 0.5 * ease(f, s, 6) * (1 - ease(f, s + 8, 10));
  };
  return (
    <Bg>
      <Fig box={INTRO} cuts={[c0, c0 + 10, c0 + 20]} tint={-1} hi={range(4).map((i) => ({ i, color: GRN, o: pu(i) }))} />
      <Qmark x={INTRO.x + INTRO.w / 2} y={INTRO.y + INTRO.h / 2} start={at(scene, 0, 0.85)} />
    </Bg>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const box = lerpBox(INTRO, SM, ease(f, 0, 24));
  const cuts = [at(scene, 2, 0.45), at(scene, 2, 0.45) + 8, at(scene, 2, 0.45) + 16];
  const p4 = at(scene, 3, 0.2);
  const hi = [{ i: 0, color: GRN, o: 0.4 * ease(f, p4, 10) * (1 - ease(f, at(scene, 4, 0), 10)) }];
  const row = (n: number) => at(scene, 4, 0.55) + n * 3;
  return (
    <Bg>
      <Card x={120} y={125} w={1680} start={4} style={{ fontSize: 40, fontWeight: 600, lineHeight: 1.32, padding: '18px 34px' }}>
        A rectangle has a <Mark on={at(scene, 1, 0.55)}>long side of 12</Mark>. <Mark on={at(scene, 2, 0.2)}>Three lines parallel to its short sides</Mark> cut it into{' '}
        <Mark on={at(scene, 2, 0.75)}>4 congruent rectangles</Mark>. <Mark on={at(scene, 3, 0.1)}>Each small rectangle has the same shape as the big one</Mark>.{' '}
        <Mark on={at(scene, 4, 0.0)}>What is the area of the big rectangle?</Mark>
      </Card>
      <ChoiceRow x={900} y={640} start={row(0)} size={48} />
      <Fig box={box} cuts={cuts} hi={hi} tint={at(scene, 3, 0.1)} />
      <Span x1={SM.x} x2={SM.x + SM.w} y={SM.y + SM.h + 26} start={at(scene, 1, 0.75)} label="12" />
      <NotToScale x={SM.x + SM.w + 30} y={SM.y + SM.h / 2 - 20} />
      <Tag x={900} y={440} start={at(scene, 3, 0.35)} color={GRN} size={50}>same shape</Tag>
      <Fade a={at(scene, 3, 0.55)} b={at(scene, 4, 0.0)}>
        <Stage>
          <rect x={SM.x - 14} y={SM.y - 14} width={SM.w + 28} height={SM.h + 28} fill="none" stroke={VIO} strokeWidth={5} strokeDasharray="14 10" rx={10} />
        </Stage>
      </Fade>
    </Bg>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  return (
    <Bg>
      <Fig box={SM} tint={-1} />
      <Span x1={SM.x} x2={SM.x + SM.w} y={SM.y + SM.h + 26} start={-5} label="12" />
      <NotToScale x={SM.x + SM.w + 30} y={SM.y + SM.h + 30} start={-5} />
      <Say x={SM.x + SM.w + 30} y={SM.y + SM.h / 2 - 40} start={at(scene, 0, 0.55)} size={72} color={VIO}>w = ?</Say>
      <Card x={720} y={250} start={at(scene, 1, 0.45)} style={{ padding: '14px 30px' }}>
        <Tex tex={`\\dfrac{\\text{long}}{\\text{short}} \\text{ is the same in both}`} size={52} />
      </Card>
    </Bg>
  );
};

// ---------- try1 ----------
const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={120} y={130} w={1130} start={0} style={{ fontSize: 40, fontWeight: 600, lineHeight: 1.32, padding: '18px 30px' }}>
      {Q}
    </Card>
    <ChoiceRow x={120} y={450} start={-10} size={46} />
    <Fig box={{ x: 160, y: 560, w: 300, h: 180 }} tint={-1} />
    <Span x1={160} x2={460} y={760} start={0} label="12" size={48} />
    <NotToScale x={500} y={630} start={0} />
    <Countdown scene={scene} seconds={5} x={1560} y={470} tick={TICK} />
  </Bg>
);

// ---------- solution 1: piece ----------
const PIECE_C0 = { x: TRUE.x + SQ * 1.5, y: TRUE.y + 210 };
const MINI_C = { x: 1500, y: 340 };
const Sol1Piece: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const morph = ease(f, 0, 24);
  const box = lerpBox(SM, TRUE, morph);
  const l1 = at(scene, 0, 0.55);
  const pieceHi = ease(f, at(scene, 1, 0.1), 10);
  const lift = ease(f, at(scene, 4, 0.5), 36);
  const cx = lerp(PIECE_C0.x, MINI_C.x, lift);
  const cy = lerp(PIECE_C0.y, MINI_C.y, lift);
  const rot = -90 * lift;
  const sx = box.w / 4;
  const out = at(scene, 4, 0.0);
  return (
    <Bg>
      <Fig box={box} tint={-1} hi={lift > 0 ? [] : [{ i: 0, color: GRN, o: 0.45 * pieceHi }]} />
      {/* the piece that lifts out (drawn over its slot) */}
      {lift > 0 && (
        <Stage>
          <rect x={TRUE.x} y={TRUE.y} width={sx} height={TRUE.h} fill="none" stroke={GRN} strokeWidth={5} strokeDasharray="12 10" opacity={1 - lift * 0.5} />
          <g transform={`translate(${cx} ${cy}) rotate(${rot})`}>
            <rect x={-sx / 2} y={-TRUE.h / 2} width={sx} height={TRUE.h} fill="#e3f7ef" stroke={GRN} strokeWidth={8} />
          </g>
        </Stage>
      )}
      {/* 12 and the four 3s along the long side */}
      <Fade a={l1 - 4}>
        {range(4).map((i) => (
          <Say key={i} x={TRUE.x + sx * (i + 0.5)} y={TRUE.y + TRUE.h + 14} start={l1 + i * 6} size={56} color={GRN} center>
            3
          </Say>
        ))}
      </Fade>
      <Span x1={TRUE.x} x2={TRUE.x + TRUE.w} y={TRUE.y + TRUE.h + 105} start={2} label="12" />
      <Eq x={PX} y={200} start={at(scene, 0, 0.55)} end={out} tex="12 \div 4 = 3" size={68} />
      {/* line 2: w on the short side */}
      <Say x={TRUE.x + TRUE.w + 24} y={TRUE.y + TRUE.h / 2 - 40} start={at(scene, 1, 0.6)} size={72} color={VIO}>w</Say>
      <Say x={TRUE.x - 84} y={TRUE.y + TRUE.h / 2 - 40} start={at(scene, 1, 0.6)} end={at(scene, 4, 0.5)} size={72} color={GRN}>w</Say>
      {/* line 3: is 3 the long side? */}
      <Tag x={PX} y={340} start={at(scene, 2, 0.35)} end={out} color={GRN} size={50}>3 = long side?</Tag>
      {/* line 4: the two ratios */}
      <Eq x={PX + 20} y={460} start={at(scene, 3, 0.25)} end={out} tex={gT('\\dfrac{3}{w}')} size={72} />
      <Eq x={PX + 330} y={460} start={at(scene, 3, 0.55)} end={out} tex={vT('\\dfrac{12}{w}')} size={72} />
      <Say x={PX + 215} y={472} start={at(scene, 3, 0.85)} end={out} size={84} color={ERR} center>≠</Say>
      <Say x={PX + 40} y={650} start={at(scene, 3, 0.25)} end={out} size={36} color={C.muted} weight={700}>piece</Say>
      <Say x={PX + 320} y={650} start={at(scene, 3, 0.55)} end={out} size={36} color={C.muted} weight={700}>big one</Say>
      {/* line 5: the turned copy */}
      <Fade a={at(scene, 4, 0.9)}>
        <Say x={MINI_C.x} y={MINI_C.y - TRUE.h / 4 - 90} start={at(scene, 4, 0.9)} size={64} color={GRN} center>w</Say>
        <Say x={MINI_C.x + TRUE.h / 2 + 24} y={MINI_C.y - 36} start={at(scene, 4, 0.92)} size={64} color={GRN}>3</Say>
      </Fade>
      <Tag x={1180} y={560} start={at(scene, 4, 0.2)} color={VIO} size={46}>w = long side</Tag>
      <Tag x={1180} y={665} start={at(scene, 4, 0.35)} color={GRN} size={46}>3 = short side</Tag>
    </Bg>
  );
};

// ---------- solution 1: solve ----------
const Sol1Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const wv = at(scene, 2, 0.6);
  const six = ease(f, wv, 10);
  const endL = at(scene, 4, 0.0) + scene.lines[4].frames - 20;
  const R = { x: TRUE.x, y: 270, w: 840, h: 420 };
  return (
    <Bg>
      <Fig box={R} tint={-1} hi={[{ i: 0, color: GRN, o: 0.4 }]} />
      <Span x1={R.x} x2={R.x + R.w} y={R.y + R.h + 36} start={-5} label="12" />
      <Say x={R.x + R.w + 24} y={R.y + R.h / 2 - 40} start={-5} size={72} color={VIO}><span style={{ opacity: 1 - six }}>w</span></Say>
      <Say x={R.x + R.w + 24} y={R.y + R.h / 2 - 40} start={wv} size={72} color={VIO}>6</Say>
      <Eq x={PX} y={200} start={at(scene, 0, 0.15)} tex={`${vT('\\dfrac{12}{w}')} = ${gT('\\dfrac{w}{3}')}`} size={76} />
      <Eq x={PX} y={410} start={at(scene, 1, 0.55)} tex="12 \times 3 = w \times w" size={64} />
      <Eq x={PX} y={500} start={at(scene, 2, 0.0)} tex="36 = 6 \times 6" size={64} />
      <Eq x={PX + 420} y={500} start={wv} tex={`w = ${vT('6')}`} size={64} />
      <Eq x={PX} y={640} start={at(scene, 3, 0.1)} tex="12 \times 6 =" size={64} />
      <Confetti x={1650} y={700} start={endL - 6} seed={72} />
      <Badge x={1650} y={700} start={endL - 4} text="C · 72" />
      <Chime at={endL} />
    </Bg>
  );
};

// ---------- solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l4 = at(scene, 3, 0.0);
  const turnBack = ease(f, at(scene, 3, 0.2), 30);
  const barOut = at(scene, 3, 0.1);
  const R = TRUE;
  const mini = { x: PX, y: 290, w: 360, h: 240 };
  const demoOut = at(scene, 2, 0.0);
  const UC = { x: PX + 95, y: 440 }; // upright piece centre (190 x 380)
  return (
    <Bg>
      <Fig box={R} tint={-1} hi={[{ i: 0, color: GRN, o: 0.45 * ease(f, 2, 10) }]} />
      <Span x1={R.x} x2={R.x + R.w} y={R.y + R.h + 36} start={-5} label="12" />
      <Say x={R.x + R.w + 24} y={R.y + R.h / 2 - 40} start={-5} size={72} color={VIO}>w</Say>
      {/* line 1 */}
      <Tag x={PX} y={200} start={at(scene, 0, 0.45)} end={demoOut} color={GRN} size={50}>1/4 of the area</Tag>
      {/* line 2: a rectangle halved both ways */}
      <Fade a={at(scene, 1, 0.0)} b={demoOut}>
        <Stage>
          <rect x={mini.x} y={mini.y} width={mini.w} height={mini.h} fill="#fff" stroke={VIO} strokeWidth={6} />
          <rect x={mini.x} y={mini.y} width={mini.w / 2} height={mini.h / 2} fill={GRN} opacity={0.45 * ease(f, at(scene, 1, 0.6), 10)} />
          <line x1={mini.x + mini.w / 2} y1={mini.y} x2={mini.x + mini.w / 2} y2={mini.y + mini.h * ease(f, at(scene, 1, 0.15), 14)} stroke={C.ink} strokeWidth={5} />
          <line x1={mini.x} y1={mini.y + mini.h / 2} x2={mini.x + mini.w * ease(f, at(scene, 1, 0.3), 14)} y2={mini.y + mini.h / 2} stroke={C.ink} strokeWidth={5} />
        </Stage>
        <Eq x={PX} y={570} start={at(scene, 1, 0.6)} tex="\dfrac{1}{2} \times \dfrac{1}{2} = \dfrac{1}{4}" size={64} />
      </Fade>
      {/* line 3: the turned piece is half as long as 12 */}
      <Fade a={at(scene, 2, 0.1)} b={barOut}>
        <Stage>
          <rect x={PX} y={290} width={760} height={30} fill={VIO} opacity={0.85} rx={6} />
        </Stage>
        <Say x={PX + 380} y={215} start={at(scene, 2, 0.1)} size={56} color={VIO} center>12</Say>
        <Stage>
          <rect x={PX} y={390} width={380} height={190} fill="#e3f7ef" stroke={GRN} strokeWidth={8} opacity={1} />
        </Stage>
        <Say x={PX + 190} y={605} start={at(scene, 2, 0.55)} size={56} color={GRN} center>6</Say>
        <Say x={PX + 420} y={440} start={at(scene, 2, 0.5)} size={48} color={C.muted}>half of 12</Say>
      </Fade>
      {/* line 4: the piece turns back upright */}
      <Fade a={l4}>
        <Stage>
          <g transform={`translate(${lerp(PX + 190, UC.x, turnBack)} ${lerp(485, UC.y, turnBack)}) rotate(${-90 * (1 - turnBack)})`}>
            <rect x={-95} y={-190} width={190} height={380} fill="#e3f7ef" stroke={GRN} strokeWidth={8} />
          </g>
        </Stage>
        <Say x={UC.x} y={UC.y + 200} start={at(scene, 3, 0.45)} size={56} color={GRN} center>3</Say>
        <Say x={UC.x + 120} y={UC.y - 40} start={at(scene, 3, 0.45)} size={56} color={GRN}>w</Say>
        <Tag x={UC.x + 240} y={UC.y - 150} start={at(scene, 3, 0.65)} color={VIO} size={50}>6 = w</Tag>
      </Fade>
      {/* line 5 */}
      <Eq x={1400} y={560} start={at(scene, 4, 0.05)} tex="12 \times 6 = 72" size={60} />
      <MarkIcon ok x={1320} y={575} start={at(scene, 4, 0.35)} />
    </Bg>
  );
};

// ---------- traps ----------
const TrapChip: React.FC<{ x: number; y: number; letter: string; value: number; start: number; end?: number }> = ({ x, y, letter, value, start, end }) => {
  const f = useCurrentFrame();
  const o = op(f, start, end);
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: ERR, color: '#fff', borderRadius: 24, padding: '8px 30px', fontSize: 64, fontWeight: 900, whiteSpace: 'nowrap', opacity: o }}>
      <span style={{ opacity: 0.8, fontSize: 48, marginRight: 14 }}>{letter}</span>
      {value}
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const R = TRUE;
  const L = (i: number, t = 0) => at(scene, i, t);
  const gA = L(0, 0);
  const gB = L(1, 0);
  const gE = L(2, 0);
  const gD = L(4, 0);
  const sqE = { x: 140, y: 230, w: 450, h: 450 };
  const rD = { x: 140, y: 250, w: 600, h: 400 };
  const dSq = 420; // 6 x 6 on the 70 px scale
  return (
    <Bg>
      {/* A and B: the true rectangle */}
      <Fade a={-5} b={gE}>
        <Fig box={R} tint={-1} />
        <Span x1={R.x} x2={R.x + R.w} y={R.y + R.h + 36} start={-5} label="12" />
        <Fade a={gA + 20} b={gB}>
          <Stage>
            <rect x={R.x} y={R.y} width={dSq} height={dSq} fill={ERR} opacity={0.3} stroke={ERR} strokeWidth={8} />
          </Stage>
          <Say x={R.x + dSq / 2} y={R.y + dSq / 2 - 44} start={gA + 30} size={72} color={ERR} center>w × w</Say>
        </Fade>
        <Fade a={gB + 6} b={gE}>
          {range(4).map((i) => (
            <Say key={i} x={R.x + R.w / 8 + (i * R.w) / 4} y={R.y + R.h / 2 - 60} start={gB + 14 + i * 12} size={110} color={ERR} center>
              {i + 1}
            </Say>
          ))}
        </Fade>
      </Fade>
      {/* A text */}
      <Fade a={gA} b={gB}>
        <TrapChip x={PX} y={200} letter="A" value={36} start={gA + 4} />
        <Eq x={PX} y={330} start={gA + 40} tex={rT('w \\times w')} size={64} />
        <Eq x={PX} y={440} start={L(0, 0.6)} tex={`\\text{area} = ${vT('12')} \\times w`} size={64} />
      </Fade>
      {/* B text */}
      <Fade a={gB} b={gE}>
        <TrapChip x={PX} y={200} letter="B" value={48} start={gB + 4} />
        <Eq x={PX} y={330} start={gB + 40} tex={rT('12 \\times 4')} size={64} />
        <Say x={PX} y={440} start={L(1, 0.5)} size={56} color={ERR}>4 pieces ≠ 4 long</Say>
      </Fade>
      {/* E: a 12 by 12 square cut into 3 by 12 strips */}
      <Fade a={gE} b={gD}>
        <Fig box={sqE} stroke={ERR} tint={-1} cuts={[gE + 20, gE + 28, gE + 36]} hi={[{ i: 1, color: ERR, o: 0.3 * ease(f, L(3, 0.1), 10) }]} />
        <Span x1={sqE.x} x2={sqE.x + sqE.w} y={sqE.y + sqE.h + 36} start={gE + 8} label="12" />
        <Say x={sqE.x + sqE.w + 24} y={sqE.y + sqE.h / 2 - 40} start={gE + 8} size={64} color={C.ink}>12</Say>
        <TrapChip x={PX + 100} y={200} letter="E" value={144} start={gE + 4} />
        <Eq x={PX + 100} y={330} start={gE + 40} tex={rT('12 \\times 12')} size={64} />
        <Say x={PX + 100} y={440} start={L(2, 0.65)} size={52} color={ERR}>a square</Say>
        <Tag x={PX + 100} y={540} start={L(3, 0.2)} color={ERR} size={50}>3 × 12: no square</Tag>
      </Fade>
      {/* D: a 12 by 8 rectangle cut into 3 by 8 pieces */}
      <Fade a={gD}>
        <Fig box={rD} stroke={ERR} tint={-1} cuts={[gD + 10, gD + 16, gD + 22]} />
        <Span x1={rD.x} x2={rD.x + rD.w} y={rD.y + rD.h + 36} start={gD + 6} label="12" />
        <Say x={rD.x + rD.w + 24} y={rD.y + rD.h / 2 - 40} start={gD + 6} size={64}>8</Say>
        <TrapChip x={PX + 100} y={200} letter="D" value={96} start={gD + 4} />
        <Eq x={PX + 100} y={330} start={L(4, 0.6)} tex={rT('3 \\times 8')} size={64} />
        <Eq x={PX + 100} y={440} start={L(5, 0.05)} tex="12 < 2 \times 8" size={64} />
        <Eq x={PX + 100} y={540} start={L(5, 0.45)} tex="8 > 2 \times 3" size={64} />
        <Say x={PX + 100} y={650} start={L(5, 0.8)} size={52} color={ERR}>shapes don't match</Say>
      </Fade>
    </Bg>
  );
};

// ---------- variant ----------
const VOFF: Box = { x: 120, y: 240, w: 900, h: 420 }; // off-scale 15 : 7
const VTRUE: Box = { x: 120, y: 250, w: 900, h: 300 }; // 15 : 5
const Variant: SceneComponent = ({ scene }) => {
  const c = at(scene, 1, 0.25);
  return (
    <Bg>
      <Fig box={VOFF} n={9} cuts={range(8).map((j) => c + j * 7)} tint={at(scene, 1, 0.8)} />
      <Span x1={VOFF.x} x2={VOFF.x + VOFF.w} y={VOFF.y + VOFF.h + 36} start={at(scene, 0, 0.7)} label="15" />
      <NotToScale x={VOFF.x} y={VOFF.y + VOFF.h + 110} start={at(scene, 0, 0.9)} />
      <Say x={VOFF.x + VOFF.w + 24} y={VOFF.y + VOFF.h / 2 - 40} start={at(scene, 2, 0.3)} size={72} color={VIO}>?</Say>
      <Tag x={PX + 150} y={300} start={at(scene, 1, 0.9)} color={GRN} size={50}>8 lines → 9 pieces</Tag>
      <Tag x={PX + 150} y={400} start={at(scene, 2, 0.1)} color={VIO} size={50}>same shape</Tag>
    </Bg>
  );
};

const VQ = <>A rectangle has a long side of 15. Eight lines parallel to its short sides cut it into 9 congruent rectangles, each with the same shape as the big one. What is the area of the big rectangle?</>;
const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={120} y={130} w={1130} start={0} style={{ fontSize: 40, fontWeight: 600, lineHeight: 1.32, padding: '18px 30px' }}>
      {VQ}
    </Card>
    <Fig box={{ x: 160, y: 460, w: 660, h: 290 }} n={9} tint={-1} />
    <Span x1={160} x2={820} y={775} start={0} label="15" size={48} />
    <NotToScale x={850} y={585} start={0} />
    <Countdown scene={scene} seconds={5} x={1560} y={470} tick={TICK} />
  </Bg>
);

// ---------- variant answer ----------
const VAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const B = VTRUE;
  const RX = 1130; // right-hand rows, clear of the short-side label
  const l = (i: number, t = 0) => at(scene, i, t);
  const endL = l(5, 0) + scene.lines[5].frames - 14;
  const g = { x: RX, y: 300, w: 360, h: 240 };
  const dem = (k: number) => l(0, 0.3) + k * 8;
  const gridOut = l(1, 0);
  const hi = [{ i: 0, color: GRN, o: 0.45 * ease(f, l(3, 0.0), 10) }];
  return (
    <Bg>
      <Fig box={B} n={9} tint={-1} hi={hi} />
      <Span x1={B.x} x2={B.x + B.w} y={B.y + B.h + 36} start={-5} label="15" />
      <Say x={B.x + B.w + 24} y={B.y + B.h / 2 - 40} start={-5} end={l(3, 0.6)} size={72} color={VIO}>?</Say>
      <Say x={B.x + B.w + 24} y={B.y + B.h / 2 - 40} start={l(3, 0.6)} size={72} color={VIO}>5</Say>
      {/* line 1: 1/9 of the area, demo grid */}
      <Tag x={RX} y={200} start={l(0, 0.15)} color={GRN} size={50}>1/9 of the area</Tag>
      <Fade a={dem(0)} b={gridOut}>
        <Stage>
          <rect x={g.x} y={g.y} width={g.w} height={g.h} fill="#fff" stroke={VIO} strokeWidth={6} />
          <rect x={g.x} y={g.y} width={g.w / 3} height={g.h / 3} fill={GRN} opacity={0.45 * ease(f, dem(5), 10)} />
          {range(2).map((k) => (
            <g key={k}>
              <line x1={g.x + ((k + 1) * g.w) / 3} y1={g.y} x2={g.x + ((k + 1) * g.w) / 3} y2={g.y + g.h * ease(f, dem(k), 14)} stroke={C.ink} strokeWidth={5} />
              <line x1={g.x} y1={g.y + ((k + 1) * g.h) / 3} x2={g.x + g.w * ease(f, dem(k + 2), 14)} y2={g.y + ((k + 1) * g.h) / 3} stroke={C.ink} strokeWidth={5} />
            </g>
          ))}
        </Stage>
        <Eq x={RX} y={570} start={l(0, 0.5)} tex="\dfrac{1}{3} \times \dfrac{1}{3} = \dfrac{1}{9}" size={64} />
      </Fade>
      {/* line 2 */}
      <Eq x={RX} y={300} start={l(1, 0.35)} tex="\text{piece side} = \dfrac{1}{3} \times \text{big side}" size={52} />
      {/* line 3 */}
      <Eq x={RX} y={430} start={l(2, 0.45)} tex={`15 \\div 3 = ${vT('5')}`} size={68} />
      {/* line 4: less than 2 wide */}
      <Tag x={B.x - 10} y={B.y + B.h + 150} start={l(3, 0.15)} color={GRN} size={44}>each piece: less than 2 wide</Tag>
      <Tag x={RX} y={560} start={l(3, 0.6)} color={VIO} size={46}>5 = short side</Tag>
      {/* lines 5-6 */}
      <Eq x={RX} y={660} start={l(4, 0.05)} tex="15 \times 5 =" size={64} />
      <Confetti x={1690} y={760} start={endL - 6} seed={75} />
      <Badge x={1690} y={760} start={endL - 4} text="75" />
      <Chime at={endL} />
    </Bg>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = ease(f, at(scene, 0, 0.3), 12);
  const pc = { x: 900, y: 470, w: 240, h: 120 };
  const bg = { x: 180, y: 410, w: 480, h: 240 };
  const m1 = at(scene, 1, 0.0);
  return (
    <Bg>
      <Fade b={at(scene, 2, 0.0)}>
        <Stage>
          <rect x={bg.x} y={bg.y} width={bg.w} height={bg.h} fill="#fff" stroke={VIO} strokeWidth={8} opacity={ease(f, 2, 10)} />
          <rect x={pc.x} y={pc.y} width={pc.w} height={pc.h} fill="#e3f7ef" stroke={GRN} strokeWidth={8} opacity={g} />
        </Stage>
        <Say x={bg.x + bg.w / 2} y={bg.y + bg.h + 20} start={at(scene, 0, 0.4)} size={52} color={VIO} center>the whole</Say>
        <Say x={pc.x + pc.w / 2} y={pc.y + pc.h + 20} start={at(scene, 0, 0.4)} size={52} color={GRN} center>one piece, turned</Say>
        <Card x={140} y={150} w={1640} start={m1} style={{ textAlign: 'center', padding: '20px 30px' }}>
          <Tex tex={`${vT('\\dfrac{\\text{long}}{\\text{short}}')} \\;=\\; ${gT('\\dfrac{\\text{long}}{\\text{short}}')}`} size={64} />
        </Card>
      </Fade>
      <SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />
    </Bg>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-piece': Sol1Piece,
  'sol1-solve': Sol1Solve,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style" /> : null);

// ---------- thumbnail: the off-scale rectangle with its three cuts, 12 below, "?" on the short side ----------
export const Thumb: React.FC = () => {
  const x = 60;
  const y = 150;
  const w = 540;
  const h = 324;
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a">How <span style={{ color: ERR }}>Tall</span></span>, <span key="b">Is It?</span>]}>
      <svg viewBox="0 100 760 460" style={{ width: '100%', height: '100%' }}>
        <rect x={x} y={y} width={w} height={h} fill="#fff" />
        {range(4).map((i) => <rect key={i} x={x + (i * w) / 4} y={y} width={w / 4} height={h} fill={i % 2 ? C.violetSoft : C.primarySoft} />)}
        {[1, 2, 3].map((j) => <line key={j} x1={x + (j * w) / 4} y1={y} x2={x + (j * w) / 4} y2={y + h} stroke={C.ink} strokeWidth={10} />)}
        <rect x={x} y={y} width={w} height={h} fill="none" stroke={VIO} strokeWidth={14} />
        <path d={`M${x} ${y + h + 36} L${x} ${y + h + 60} M${x} ${y + h + 48} L${x + w} ${y + h + 48} M${x + w} ${y + h + 36} L${x + w} ${y + h + 60}`} stroke={C.ink} strokeWidth={8} fill="none" />
        <text x={x + w / 2} y={y + h + 130} textAnchor="middle" fontSize={84} fontWeight={900} fill={C.ink}>12</text>
        <circle cx={x + w + 80} cy={y + h / 2} r={60} fill="#fff" stroke={C.ink} strokeWidth={10} />
        <text x={x + w + 80} y={y + h / 2 + 38} textAnchor="middle" fontSize={104} fontWeight={900} fill={C.ink}>?</text>
      </svg>
    </ThumbFrame>
  );
};
