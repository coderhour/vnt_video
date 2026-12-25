import { Audio, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { clamp, ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-25-four-roots-one-ratio';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const G = C.primary; // inner pair
const P = C.violet; // outer pair
const R = C.red; // traps
const EQ = T`x^4-63x^3+ax^2-bx+81=0`;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

// ---------- building blocks ----------

/** A maths row. `x` is the left edge (or the centre with `center`). */
const E: React.FC<{ x: number; y: number; tex: string; start: number; size?: number; color?: string; out?: number; center?: boolean }> = ({ x, y, tex, start, size = 64, color = C.ink, out, center }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: center ? 'translateX(-50%)' : undefined }}>
      <div style={{ ...s, opacity: o }}>
        <Tex tex={tex} size={size} color={color} />
      </div>
    </div>
  );
};

/** Rounded label. */
const Tag: React.FC<{ x: number; y: number; start: number; color?: string; fg?: string; size?: number; out?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, start, color = C.card, fg = C.ink, size = 44, out, center, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: center ? 'translateX(-50%)' : undefined }}>
      <div style={{ ...s, opacity: o, background: color, color: fg, borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>{children}</div>
    </div>
  );
};

const Badge: React.FC<{ x: number; y: number; start: number; chimeAt?: number; out?: number; children: React.ReactNode }> = ({ x, y, start, chimeAt, out, children }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = pop(f, start, fps);
  const o = out === undefined ? 1 : 1 - ease(f, out, 10);
  return (
    <>
      <Sequence from={chimeAt ?? start} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      {s > 0 && o > 0 && (
        <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `translate(-50%,-50%) scale(${s})`, background: C.green, color: '#fff', borderRadius: 40, padding: '14px 44px', display: 'flex', alignItems: 'center', gap: 26, fontSize: 96, fontWeight: 900, boxShadow: '0 16px 40px rgba(33,196,93,0.35)', whiteSpace: 'nowrap' }}>
          {children}
        </div>
      )}
    </>
  );
};

const CheckMark: React.FC<{ x: number; y: number; start: number; out?: number; size?: number }> = ({ x, y, start, out, size = 54 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 8) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <svg width={size} height={size} viewBox="0 0 54 54" style={{ position: 'absolute', left: x, top: y, opacity: o }}>
      <circle cx={27} cy={27} r={27} fill={C.primary} />
      <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

/** Equation of separate pieces: lit (green wash), ring (amber box from a frame), dim (fade from a frame). */
type Piece = { tex: string; lit?: [number, number]; ring?: number; dim?: number; show?: number };
const Eq: React.FC<{ y: number; size: number; pieces: Piece[]; cx?: number; left?: boolean }> = ({ y, size, pieces, cx = 960, left }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: cx, top: y, transform: left ? undefined : 'translateX(-50%)', display: 'flex', gap: 10, whiteSpace: 'nowrap' }}>
      {pieces.map((p, i) => {
        const l = p.lit ? ease(f, p.lit[0], 6) * (1 - ease(f, p.lit[1], 10)) : 0;
        const ring = p.ring !== undefined ? ease(f, p.ring, 8) : 0;
        const dim = (p.dim !== undefined ? 1 - 0.7 * ease(f, p.dim, 12) : 1) * (p.show !== undefined ? ease(f, p.show, 10) : 1);
        return (
          <span key={i} style={{ background: `rgba(12,194,129,${0.22 * l})`, borderRadius: 14, padding: '0 8px', border: `5px solid rgba(245,159,10,${ring})`, opacity: dim }}>
            <Tex tex={p.tex} size={size} />
          </span>
        );
      })}
    </div>
  );
};
const EQ_PIECES = ['x^4', '-63x^3', '+ax^2', '-bx', '+81', '=0'];

/** Answer-choice row (A..E): each chip is ringed in turn, and `green` marks one as the answer. */
const CHOICES = ['486', '495', '504', '549', '567'];
const ChoiceRow: React.FC<{ cx: number; y: number; starts?: number[]; size?: number; left?: boolean; green?: number }> = ({ cx, y, starts, size = 56, left, green }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: cx, top: y, transform: left ? undefined : 'translateX(-50%)', display: 'flex', gap: 22, whiteSpace: 'nowrap' }}>
      {CHOICES.map((c, i) => {
        const lit = starts ? ease(f, starts[i], 8) * (1 - ease(f, starts[i] + 45, 12)) : 0;
        const ok = green === i;
        return (
          <div key={i} style={{ background: ok ? C.green : C.card, color: ok ? '#fff' : C.ink, borderRadius: 18, padding: '10px 24px', fontWeight: 800, border: `5px solid ${lit > 0.5 ? C.amber : 'transparent'}`, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: ok ? '#fff' : C.muted, fontSize: 32, marginRight: 12 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={size} color={ok ? '#fff' : C.ink} />
          </div>
        );
      })}
    </div>
  );
};

/** The two facts, as a strip under the chapter pill. */
const Strip: React.FC<{ start: number }> = ({ start }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: 620, right: 0, top: 108, display: 'flex', justifyContent: 'center', gap: 36, whiteSpace: 'nowrap', ...s }}>
      {[T`r_1+r_2+r_3+r_4=63`, T`r_1r_2r_3r_4=81`].map((t, i) => (
        <div key={i} style={{ background: C.card, border: `4px solid ${C.line}`, borderRadius: 24, padding: '2px 26px', boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
          <Tex tex={t} size={52} />
        </div>
      ))}
    </div>
  );
};

// ---------- the ladder of roots ----------
const CX = [420, 780, 1140, 1500];
const CARD_W = 230;
const CARD_H = 170;
const CARD_TOP = 380;

type Card = { tex?: string; label?: string; color?: string; start: number; dashed?: boolean; sub?: string; subStart?: number };
type Arrow = { tex: string; color?: string; start: number };
type Bracket = { tex: string; color: string; start: number; out?: number; tex2?: string; swap?: number };

const LadderCard: React.FC<{ c: Card; x: number }> = ({ c, x }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, c.start);
  const o = s.opacity as number;
  const color = c.color ?? C.ink;
  return (
    <div style={{ position: 'absolute', left: x - CARD_W / 2, top: CARD_TOP, width: CARD_W, height: CARD_H, display: 'flex', alignItems: 'center', justifyContent: 'center', background: C.card, borderRadius: 26, border: `6px ${c.dashed ? 'dashed' : 'solid'} ${c.dashed ? C.line : color}`, boxShadow: '0 6px 18px rgba(30,40,80,0.08)', transform: s.transform, opacity: o, fontSize: 52, fontWeight: 800, color }}>
      {c.tex ? <Tex tex={c.tex} size={48} color={color} /> : c.label}
      {c.sub && (
        <div style={{ position: 'absolute', left: '50%', top: -66, transform: 'translateX(-50%)', opacity: ease(f, c.subStart ?? c.start, 10) }}>
          <Tex tex={c.sub} size={48} color={C.muted} />
        </div>
      )}
    </div>
  );
};

const Ladder: React.FC<{ cards: (Card | null)[]; arrows?: (Arrow | null)[]; outer?: Bracket; inner?: Bracket }> = ({ cards, arrows, outer, inner }) => {
  const f = useCurrentFrame();
  const br = (b: Bracket, x1: number, x2: number, y: number, color: string) => {
    const p = ease(f, b.start, 20) * (b.out === undefined ? 1 : 1 - ease(f, b.out, 10));
    return (
      <>
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: p > 0 ? 1 : 0 }}>
          <path d={`M ${x1} ${CARD_TOP + CARD_H + 12} L ${x1} ${y} L ${x2} ${y} L ${x2} ${CARD_TOP + CARD_H + 12}`} fill="none" stroke={color} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
        </svg>
        <div style={{ position: 'absolute', left: (x1 + x2) / 2, top: y + 14, transform: 'translateX(-50%)', opacity: p, whiteSpace: 'nowrap' }}>
          <Tex tex={b.tex2 && b.swap !== undefined && f >= b.swap ? b.tex2 : b.tex} size={56} color={color} />
        </div>
      </>
    );
  };
  return (
    <>
      {cards.map((c, i) => (c ? <LadderCard key={i} c={c} x={CX[i]} /> : null))}
      {arrows?.map((a, i) => {
        if (!a) return null;
        const x1 = CX[i] + 70;
        const x2 = CX[i + 1] - 70;
        const m = (x1 + x2) / 2;
        const p = ease(f, a.start, 16);
        const col = a.color ?? C.muted;
        return (
          <div key={i}>
            <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
              <path d={`M ${x1} ${CARD_TOP - 6} Q ${m} ${CARD_TOP - 90} ${x2} ${CARD_TOP - 6}`} fill="none" stroke={col} strokeWidth={7} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
              <path d={`M ${x2 - 22} ${CARD_TOP - 34} L ${x2} ${CARD_TOP - 6} L ${x2 - 36} ${CARD_TOP - 8}`} fill="none" stroke={col} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" opacity={ease(f, a.start + 12, 6)} />
            </svg>
            <div style={{ position: 'absolute', left: m, top: CARD_TOP - 58, transform: 'translate(-50%,-100%)', opacity: p, whiteSpace: 'nowrap' }}>
              <Tex tex={a.tex} size={48} color={col} />
            </div>
          </div>
        );
      })}
      {inner && br(inner, CX[1], CX[2], 590, G)}
      {outer && br(outer, CX[0], CX[3], 702, P)}
    </>
  );
};

// ---------- ladybug zoom ----------
const WIDTHS = [20, 48, 115, 276];
const Bug: React.FC<{ w: number }> = ({ w }) => (
  <svg width={w} height={w * 0.9} viewBox="0 -4 100 90" style={{ flex: 'none' }}>
    <ellipse cx={50} cy={48} rx={48} ry={36} fill="#e0483a" />
    <line x1={50} y1={14} x2={50} y2={84} stroke="#2a2a33" strokeWidth={3} />
    <circle cx={50} cy={12} r={14} fill="#2a2a33" />
    {[[30, 40, 7], [70, 40, 7], [27, 62, 6], [73, 62, 6], [40, 26, 4], [60, 26, 4]].map(([x, y, r], i) => (
      <circle key={i} cx={x} cy={y} r={r} fill="#2a2a33" />
    ))}
  </svg>
);

const ZoomFrames: React.FC<{ cx0: number; pitch: number; S: number; top: number; arrowStarts: number[]; swap?: number; arrowSize?: number }> = ({ cx0, pitch, S, top, arrowStarts, swap, arrowSize = 52 }) => {
  const f = useCurrentFrame();
  const k = S / 300;
  return (
    <>
      {WIDTHS.map((w, i) => (
        <div key={i} style={{ position: 'absolute', left: cx0 + i * pitch - S / 2, top, width: S, height: S, overflow: 'hidden', background: '#eef6ff', border: `${Math.max(3, 6 * k)}px solid ${C.line}`, borderRadius: 24 * k, display: 'flex', alignItems: 'center', justifyContent: 'center', boxSizing: 'border-box' }}>
          <Bug w={w * k} />
        </div>
      ))}
      {[0, 1, 2].map((i) => {
        const lit = ease(f, arrowStarts[i], 8);
        const sw = swap !== undefined ? ease(f, swap, 10) : 0;
        return (
          <div key={i} style={{ position: 'absolute', left: cx0 + i * pitch + pitch / 2, top: top + S / 2 - 40, transform: 'translateX(-50%)', whiteSpace: 'nowrap', color: sw > 0.5 ? P : lit > 0.5 ? C.amber : C.muted }}>
            <Tex tex={sw > 0.5 ? T`\times y^2` : T`\times\,?`} size={arrowSize} color={sw > 0.5 ? P : lit > 0.5 ? C.amber : C.muted} />
          </div>
        );
      })}
    </>
  );
};

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const b = ease(f, at(scene, 1, 0.05), 14);
  const slide = ease(f, at(scene, 1, 0.5), 26);
  const eqIn = ease(f, at(scene, 1, 0.75), 14);
  return (
    <>
      <ZoomFrames cx0={360} pitch={400} S={300} top={150} arrowStarts={[at(scene, 0, 0.2), at(scene, 0, 0.45), at(scene, 0, 0.7)]} />
      <Tag x={960} y={50} center start={-20} color="rgba(255,255,255,0.0)" fg={C.muted} size={36}>picture only, not to scale</Tag>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: b * (1 - eqIn) }}>
        {WIDTHS.map((w, i) => {
          const x = 360 + i * 400;
          const y = lerp(500, 640, slide);
          return <path key={i} d={`M ${x - w / 2} ${y - 16} L ${x - w / 2} ${y} L ${x + w / 2} ${y} L ${x + w / 2} ${y - 16}`} fill="none" stroke={P} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />;
        })}
      </svg>
      <E x={960} center y={640} tex={EQ} start={at(scene, 1, 0.75)} size={84} />
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const lit = (i: number, a: number): [number, number] => [at(scene, i, a), at(scene, i, a) + 40];
  const pieces: Piece[] = EQ_PIECES.map((tex, i) => ({
    tex,
    lit: [lit(0, 0.55), lit(0, 0.72), lit(1, 0.3), lit(1, 0.52), lit(1, 0.72), lit(1, 0.9)][i],
  }));
  return (
    <>
      <div style={{ position: 'absolute', left: 140, top: 110, width: 1640, height: 600, background: C.card, borderRadius: 40, boxShadow: '0 10px 36px rgba(30,40,80,0.1)' }} />
      <Eq y={150} size={80} pieces={pieces} />
      <div style={{ position: 'absolute', left: 960, top: 290, transform: 'translateX(-50%)', textAlign: 'center', fontSize: 54, fontWeight: 700, lineHeight: 1.4, whiteSpace: 'nowrap' }}>
        has <Mark on={at(scene, 2, 0.05)}>four distinct positive real roots</Mark>
        <br />
        that form a <Mark on={at(scene, 2, 0.45)}>geometric progression</Mark>. What is <Mark on={at(scene, 2, 0.8)}>a</Mark>?
      </div>
      <ChoiceRow cx={960} y={540} starts={[0.1, 0.28, 0.46, 0.64, 0.82].map((t) => at(scene, 3, t))} />
      <div style={{ opacity: ease(f, 0, 1) }} />
    </>
  );
};

const LADDER_ROOT: Card[] = [0, 1, 2, 3].map((i) => ({ label: 'root', start: 0, color: C.ink })).map((c, i) => ({ ...c, start: 0 + i }));

const Asked: SceneComponent = ({ scene }) => {
  const pieces: Piece[] = EQ_PIECES.map((tex, i) => ({
    tex,
    lit: i === 5 ? [at(scene, 0, 0.05), at(scene, 0, 0.45)] : undefined,
    ring: i === 2 ? at(scene, 1, 0.15) : undefined,
    dim: i === 3 ? at(scene, 1, 0.5) : undefined,
  }));
  return (
    <>
      <Eq y={135} size={72} pieces={pieces} />
      <Ladder
        cards={LADDER_ROOT.map((c, i) => ({ ...c, start: at(scene, 0, 0.3 + i * 0.15) }))}
        arrows={[0, 1, 2].map((i) => ({ tex: T`\times\,?`, start: at(scene, 0, 0.6 + i * 0.12) }))}
      />
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <>
    <Eq left cx={110} y={170} size={60} pieces={EQ_PIECES.map((tex) => ({ tex }))} />
    <ChoiceRow left cx={110} y={380} size={50} />
    <Countdown scene={scene} seconds={5} x={1560} y={470} tick={TICK} />
  </>
);

// ----- solution 1 -----
const SolSums: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const o1 = at(scene, 1, 0);
  const o2 = at(scene, 2, 0);
  const o3 = at(scene, 3, 0);
  const six = [T`r_1r_2`, T`r_1r_3`, T`r_1r_4`, T`r_2r_3`, T`r_2r_4`, T`r_3r_4`];
  const rows = [3, 2, 1];
  let k = 0;
  return (
    <>
      <Strip start={at(scene, 2, 0.75)} />
      <E x={960} center y={200} tex={T`(x-r_1)(x-r_2)(x-r_3)(x-r_4)`} start={at(scene, 0, 0.5)} size={76} />
      {/* line 0: four neutral dots */}
      <div style={{ opacity: 1 - ease(f, o1, 10) }}>
        {range(4).map((i) => (
          <div key={i} style={{ position: 'absolute', left: 480 + i * 320 - 60, top: 420, width: 120, textAlign: 'center', ...fadeUp(f, at(scene, 0, 0.7 + i * 0.07)) }}>
            <div style={{ width: 36, height: 36, borderRadius: 18, background: C.ink, margin: '0 auto 6px' }} />
            <Tex tex={`r_${i + 1}`} size={60} />
          </div>
        ))}
      </div>
      {/* line 1: pick -r from one factor, x from the others */}
      {range(4).map((i) => (
        <E key={i} x={300 + i * 330} y={330} tex={`-r_${i + 1}x^3`} start={at(scene, 1, 0.12 + i * 0.12)} size={60} out={o2} />
      ))}
      <E x={960} center y={450} tex={T`-(r_1+r_2+r_3+r_4)x^3=-63x^3`} start={at(scene, 1, 0.62)} size={66} out={o2} />
      <Tag x={960} y={575} center start={at(scene, 1, 0.82)} out={o2} color={C.violetSoft} fg={P} size={52}>the roots add to 63</Tag>
      {/* line 2: pick -r from all four */}
      <E x={960} center y={330} tex={T`(-r_1)(-r_2)(-r_3)(-r_4)=+r_1r_2r_3r_4`} start={at(scene, 2, 0.15)} size={64} out={o3} />
      <E x={960} center y={450} tex={T`r_1r_2r_3r_4=81`} start={at(scene, 2, 0.55)} size={72} out={o3} />
      <Tag x={960} y={575} center start={at(scene, 2, 0.8)} out={o3} color={C.violetSoft} fg={P} size={52}>the roots multiply to 81</Tag>
      {/* line 3: pick -r twice; the six pairs */}
      <E x={960} center y={320} tex={T`(-r_1)(-r_2)x^2=+r_1r_2x^2`} start={at(scene, 3, 0.08)} size={60} />
      {rows.map((n, ri) =>
        range(n).map((ci) => {
          const idx = k++;
          return (
            <div key={idx} style={{ position: 'absolute', left: 330 + ci * 230, top: 420 + ri * 100, width: 200, height: 80, display: 'flex', alignItems: 'center', justifyContent: 'center', background: C.card, borderRadius: 20, border: `5px solid ${C.ink}`, ...fadeUp(f, at(scene, 3, 0.22 + idx * 0.07)), boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>
              <Tex tex={six[idx]} size={52} />
            </div>
          );
        }),
      )}
      <E x={1020} y={500} tex={T`a=\text{the sum of these 6}`} start={at(scene, 3, 0.8)} size={60} />
    </>
  );
};

const SolPairs: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const o1 = at(scene, 1, 0);
  const o2 = at(scene, 2, 0);
  const o3 = at(scene, 3, 0);
  const lab = T`\times\dfrac{q}{p}`;
  void f;
  return (
    <>
      <Strip start={-20} />
      <Ladder
        cards={[
          { tex: T`\dfrac{p^2}{q}`, color: P, start: at(scene, 1, 0.55), sub: 'r_1' },
          { tex: 'p', color: G, start: at(scene, 0, 0.15), sub: 'r_2' },
          { tex: 'q', color: G, start: at(scene, 0, 0.3), sub: 'r_3' },
          { tex: T`\dfrac{q^2}{p}`, color: P, start: at(scene, 1, 0.2), sub: 'r_4' },
        ]}
        arrows={[
          { tex: lab, color: G, start: at(scene, 1, 0.6) },
          { tex: lab, color: G, start: at(scene, 0, 0.55) },
          { tex: lab, color: G, start: at(scene, 1, 0.25) },
        ]}
        outer={{ tex: T`pq`, color: P, start: at(scene, 3, 0.2), tex2: '9', swap: at(scene, 4, 0.5) }}
        inner={{ tex: T`pq`, color: G, start: at(scene, 3, 0.35), tex2: '9', swap: at(scene, 4, 0.5) }}
      />
      {/* ghost placeholders for the two outer cards before they are filled */}
      <E x={960} center y={650} tex={T`p\cdot\dfrac{q}{p}=q`} start={at(scene, 0, 0.6)} size={64} out={o1} />
      <E x={960} center y={650} tex={T`q\cdot\dfrac{q}{p}=\dfrac{q^2}{p}\qquad p\div\dfrac{q}{p}=\dfrac{p^2}{q}`} start={at(scene, 1, 0.45)} size={60} out={o2} />
      <E x={960} center y={650} tex={T`\dfrac{p^2}{q}\cdot\dfrac{q^2}{p}=\dfrac{p^2q^2}{pq}=pq`} start={at(scene, 2, 0.3)} size={64} out={o3} />
      <E x={1300} center y={716} tex={T`pq\cdot pq=81`} start={at(scene, 3, 0.55)} size={56} out={at(scene, 4, 0.1)} />
      <E x={640} center y={735} tex={T`pq=9`} start={at(scene, 4, 0.55)} size={84} color={G} />
      <Tag x={1000} y={765} start={at(scene, 4, 0.75)} color={C.card} size={44}>positive, so not −9</Tag>
    </>
  );
};

const RECT = { x0: 700, y0: 470, cw: [300, 500], rh: [140, 200] };
const CELL_CX = [RECT.x0 + RECT.cw[0] / 2, RECT.x0 + RECT.cw[0] + RECT.cw[1] / 2];
const CELL_CY = [RECT.y0 + RECT.rh[0] / 2, RECT.y0 + RECT.rh[0] + RECT.rh[1] / 2];

const SolRect: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const rectIn = ease(f, at(scene, 1, 0.1), 16);
  // chips: [outer pair, inner pair, then the four mixed ones]
  const chips = [
    { tex: T`r_1r_4`, to: [1650, 380] },
    { tex: T`r_2r_3`, to: [1650, 480] },
    { tex: T`r_1r_2`, to: [CELL_CX[0], CELL_CY[0]] },
    { tex: T`r_1r_3`, to: [CELL_CX[0], CELL_CY[1]] },
    { tex: T`r_2r_4`, to: [CELL_CX[1], CELL_CY[0]] },
    { tex: T`r_3r_4`, to: [CELL_CX[1], CELL_CY[1]] },
  ];
  return (
    <>
      <Strip start={-20} />
      {chips.map((c, i) => {
        const x0 = 330 + i * 252;
        const y0 = lerp(420, 245, ease(f, at(scene, 1, 0), 14));
        const fly = i < 2 ? ease(f, at(scene, 1, 0.05 + i * 0.1), 22) : ease(f, at(scene, 2, 0.05 + (i - 2) * 0.14), 22);
        const x = lerp(x0, c.to[0], fly);
        const y = lerp(y0, c.to[1], fly);
        const nine = i < 2 ? ease(f, at(scene, 0, 0.55 + i * 0.1), 10) : 0;
        const col = i === 0 ? P : i === 1 ? G : C.ink;
        const tint = nine > 0.5 ? col : C.ink;
        return (
          <div key={i} style={{ position: 'absolute', left: x - 95, top: y - 38, width: 190, height: 76, display: 'flex', alignItems: 'center', justifyContent: 'center', background: C.card, borderRadius: 20, border: `5px solid ${tint}`, ...fadeUp(f, at(scene, 0, 0.05 + i * 0.05)), boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>
            <Tex tex={nine > 0.5 ? '9' : c.tex} size={52} color={nine > 0.5 ? col : C.ink} />
          </div>
        );
      })}
      {/* rectangle sketch */}
      <div style={{ opacity: rectIn }}>
        {range(4).map((k) => {
          const i = Math.floor(k / 2);
          const j = k % 2;
          const x = RECT.x0 + (j ? RECT.cw[0] : 0);
          const y = RECT.y0 + (i ? RECT.rh[0] : 0);
          return <div key={k} style={{ position: 'absolute', left: x, top: y, width: RECT.cw[j], height: RECT.rh[i], border: `4px solid ${C.ink}`, boxSizing: 'border-box', background: j ? 'rgba(123,97,255,0.07)' : 'rgba(12,194,129,0.07)' }} />;
        })}
        {[T`p=r_2`, T`q=r_3`].map((t, i) => (
          <div key={i} style={{ position: 'absolute', left: RECT.x0 - 230, top: RECT.y0 + (i ? RECT.rh[0] + RECT.rh[1] / 2 : RECT.rh[0] / 2) - 42, width: 200, display: 'flex', justifyContent: 'flex-end' }}>
            <Tex tex={t} size={56} color={G} />
          </div>
        ))}
        {[T`\text{smallest}=r_1`, T`\text{biggest}=r_4`].map((t, j) => (
          <div key={j} style={{ position: 'absolute', left: RECT.x0 + (j ? RECT.cw[0] : 0), top: RECT.y0 - 74, width: RECT.cw[j], display: 'flex', justifyContent: 'center', whiteSpace: 'nowrap' }}>
            <Tex tex={t} size={48} color={P} />
          </div>
        ))}
        <div style={{ position: 'absolute', left: 170, top: RECT.y0 + RECT.rh[0] / 2 + RECT.rh[1] / 2 - 10, fontSize: 44, fontWeight: 900, color: G, whiteSpace: 'nowrap', opacity: ease(f, at(scene, 2, 0.6), 10) }}>inner sum</div>
        <div style={{ position: 'absolute', left: RECT.x0 + 400, top: RECT.y0 - 170, transform: 'translateX(-50%)', fontSize: 44, fontWeight: 900, color: P, whiteSpace: 'nowrap', opacity: ease(f, at(scene, 2, 0.6), 10) }}>outer sum</div>
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
          <path d={`M ${RECT.x0 - 232} ${RECT.y0 + 8} L ${RECT.x0 - 250} ${RECT.y0 + 8} L ${RECT.x0 - 250} ${RECT.y0 + 332} L ${RECT.x0 - 232} ${RECT.y0 + 332}`} fill="none" stroke={G} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ease(f, at(scene, 2, 0.6), 18)} />
          <path d={`M ${RECT.x0 + 8} ${RECT.y0 - 84} L ${RECT.x0 + 8} ${RECT.y0 - 106} L ${RECT.x0 + 792} ${RECT.y0 - 106} L ${RECT.x0 + 792} ${RECT.y0 - 84}`} fill="none" stroke={P} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ease(f, at(scene, 2, 0.6), 18)} />
        </svg>
        <Tag x={1710} y={700} center start={at(scene, 1, 0.5)} color="rgba(255,255,255,0)" fg={C.muted} size={36}>sketch, not to scale</Tag>
      </div>
      <Tag x={1650} y={540} center start={at(scene, 1, 0.3)} color={C.card} size={44}>18 = 9 + 9</Tag>
      <E x={960} center y={215} tex={T`a=18+(\text{inner sum})(\text{outer sum})`} start={at(scene, 2, 0.7)} size={60} />
    </>
  );
};

const SolCube: SceneComponent = ({ scene }) => {
  const o3 = at(scene, 3, 0);
  const o4 = at(scene, 4, 0);
  return (
    <>
      <Strip start={-20} />
      <E x={960} center y={215} tex={T`n=p+q`} start={at(scene, 0, 0.1)} size={72} color={G} />
      <E x={960} center y={295} tex={T`\text{outer sum}=63-n`} start={at(scene, 0, 0.55)} size={72} color={P} />
      <E x={960} center y={400} tex={T`\dfrac{q^2}{p}=\dfrac{q^2\cdot q}{p\cdot q}=\dfrac{q^3}{pq}=\dfrac{q^3}{9}`} start={at(scene, 1, 0.5)} size={60} out={at(scene, 2, 0)} />
      <E x={500} center y={400} tex={T`\dfrac{q^2}{p}=\dfrac{q^3}{9}`} start={at(scene, 2, 0)} size={60} out={o3} />
      <E x={1330} center y={400} tex={T`\dfrac{p^2}{q}=\dfrac{p^3}{pq}=\dfrac{p^3}{9}`} start={at(scene, 2, 0.15)} size={60} out={o3} />
      <E x={960} center y={610} tex={T`\text{outer sum}=\dfrac{p^3+q^3}{9}`} start={at(scene, 2, 0.7)} size={60} color={P} out={o3} />
      <E x={960} center y={420} tex={T`(p+q)^3=p^3+3p^2q+3pq^2+q^3`} start={at(scene, 3, 0.25)} size={60} out={o4} />
      <E x={960} center y={530} tex={T`3p^2q+3pq^2=3pq(p+q)`} start={at(scene, 3, 0.5)} size={60} out={o4} />
      <E x={960} center y={650} tex={T`n^3=p^3+q^3+27n`} start={at(scene, 3, 0.72)} size={72} out={o4} />
      <Tag x={1480} y={670} start={at(scene, 3, 0.85)} out={o4} color={C.violetSoft} fg={P} size={44}>3pq = 3 · 9 = 27</Tag>
      <E x={960} center y={460} tex={T`p^3+q^3=n^3-27n`} start={at(scene, 4, 0.2)} size={72} />
      <E x={960} center y={590} tex={T`\text{outer sum}=\dfrac{n^3-27n}{9}`} start={at(scene, 4, 0.6)} size={72} color={P} />
    </>
  );
};

const SolSolve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const o2 = at(scene, 2, 0);
  const o3 = at(scene, 3, 0);
  const o4 = at(scene, 4, 0);
  const rect = ease(f, at(scene, 4, 0.25), 16);
  return (
    <>
      <Strip start={-20} />
      <E x={960} center y={235} tex={T`\dfrac{n^3-27n}{9}=63-n`} start={at(scene, 0, 0.05)} size={72} out={o2} />
      <E x={960} center y={445} tex={T`n^3-27n=567-9n`} start={at(scene, 0, 0.45)} size={72} out={o2} />
      <Tag x={1400} y={460} start={at(scene, 0, 0.75)} out={o2} color={C.card} size={44}>9 · 63 = 567</Tag>
      <E x={960} center y={580} tex={T`n^3-18n=567`} start={at(scene, 1, 0.45)} size={84} out={o4} />
      <E x={960} center y={660} tex={T`9^3-18\cdot9=729-162=567`} start={at(scene, 2, 0.3)} size={64} out={o3} />
      <CheckMark x={1500} y={672} start={at(scene, 2, 0.8)} out={o3} />
      <E x={960} center y={650} tex={T`n(n^2-18)=567`} start={at(scene, 3, 0.15)} size={72} out={o4} />
      <Tag x={500} y={755} center start={at(scene, 3, 0.4)} out={o4} color={C.violetSoft} fg={P} size={46}>n &gt; 0 ↑</Tag>
      <Tag x={960} y={755} center start={at(scene, 3, 0.55)} out={o4} color={C.violetSoft} fg={P} size={46}>n² − 18 &gt; 0 ↑</Tag>
      <Tag x={1400} y={755} center start={at(scene, 3, 0.75)} out={o4} color={C.green} fg="#fff" size={46}>only n = 9</Tag>
      {/* line 4: the rectangle returns, small */}
      <div style={{ opacity: rect * (1 - ease(f, at(scene, 5, 0.05), 10)) }}>
        <div style={{ position: 'absolute', left: 700, top: 320, width: 540, height: 100, background: 'rgba(123,97,255,0.1)', border: `5px solid ${C.ink}`, boxSizing: 'border-box' }} />
        <div style={{ position: 'absolute', left: 360, top: 345, fontSize: 48, fontWeight: 900, color: G, whiteSpace: 'nowrap' }}>inner sum 9</div>
        <div style={{ position: 'absolute', left: 700, top: 240, fontSize: 48, fontWeight: 900, color: P, whiteSpace: 'nowrap' }}>outer sum 54</div>
        <div style={{ position: 'absolute', left: 1280, top: 345, fontSize: 36, color: C.muted, fontWeight: 700 }}>sketch</div>
      </div>
      <E x={960} center y={480} tex={T`63-9=54`} start={at(scene, 4, 0.6)} size={72} color={P} out={at(scene, 5, 0)} />
      <E x={960} center y={320} tex={T`9\times54=486`} start={at(scene, 5, 0.12)} size={80} />
      <Eq y={450} size={80} pieces={[{ tex: T`486+18`, show: at(scene, 5, 0.5) }, { tex: T`=504`, show: at(scene, 5, 0.71) }]} />
      <Badge x={960} y={680} start={at(scene, 5, 0.88)} chimeAt={at(scene, 5, 1)}>
        <Tex tex="504" size={96} color="#fff" />
        <span style={{ fontSize: 64 }}>C</span>
      </Badge>
      <Confetti x={960} y={680} start={at(scene, 5, 0.88)} seed={504} />
    </>
  );
};

// ----- solution 2 -----
const Sol2Middle: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const o1 = at(scene, 1, 0);
  const o2 = at(scene, 2, 0);
  const o3 = at(scene, 3, 0);
  const m = pop(f, at(scene, 0, 0.7), 30);
  return (
    <>
      <Strip start={-20} />
      <div style={{ opacity: 1 - ease(f, o3, 10) }}>
      <Ladder
        cards={[
          { tex: T`\dfrac{3}{y^3}`, color: P, start: at(scene, 2, 0.5) },
          { tex: T`\dfrac{3}{y}`, color: G, start: at(scene, 1, 0.3) },
          { tex: '3y', color: G, start: at(scene, 1, 0.45) },
          { tex: '3y^3', color: P, start: at(scene, 2, 0.65) },
        ]}
        arrows={[0, 1, 2].map((i) => ({ tex: T`\times y^2`, color: P, start: at(scene, 2, 0.15 + i * 0.1) }))}
      />
      {[0, 3].map((i) => (
        <div key={i} style={{ position: 'absolute', left: CX[i] - CARD_W / 2, top: CARD_TOP, width: CARD_W, height: CARD_H, border: `6px dashed ${C.line}`, borderRadius: 26, boxSizing: 'border-box', opacity: ease(f, 0, 6) * (1 - ease(f, at(scene, 2, 0.5), 8)) }} />
      ))}
      {[1, 2].map((i) => (
        <div key={i} style={{ position: 'absolute', left: CX[i] - CARD_W / 2, top: CARD_TOP, width: CARD_W, height: CARD_H, border: `6px dashed ${C.line}`, borderRadius: 26, boxSizing: 'border-box', opacity: ease(f, 0, 6) * (1 - ease(f, at(scene, 1, 0.3), 8)) }} />
      ))}
      {m > 0 && (
        <div style={{ position: 'absolute', left: 960, top: CARD_TOP + CARD_H / 2, transform: `translate(-50%,-50%) scale(${m})`, width: 84, height: 84, borderRadius: 42, background: C.amber, color: '#fff', fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: 1 - ease(f, at(scene, 1, 0.3), 8) }}>3</div>
      )}
      </div>
      <E x={960} center y={600} tex={T`81=3\cdot3\cdot3\cdot3=3^4`} start={at(scene, 0, 0.35)} size={76} out={o1} />
      <E x={900} center y={610} tex={T`\dfrac{3}{y}\cdot3y=9`} start={at(scene, 1, 0.55)} size={76} out={o2} />
      <CheckMark x={1230} y={640} start={at(scene, 1, 0.8)} out={o2} />
      <E x={960} center y={610} tex={T`3y\div\dfrac{3}{y}=y^2`} start={at(scene, 2, 0.2)} size={76} out={o3} />
      <E x={960} center y={330} tex={T`\dfrac{3}{y^3}+\dfrac{3}{y}+3y+3y^3=63`} start={at(scene, 3, 0.1)} size={64} />
      <E x={960} center y={560} tex={T`\dfrac{1}{y^3}+\dfrac{1}{y}+y+y^3=21`} start={at(scene, 3, 0.55)} size={64} />
    </>
  );
};

const Sol2Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const o1 = at(scene, 1, 0);
  const o2 = at(scene, 2, 0);
  const o3 = at(scene, 3, 0);
  const o4 = at(scene, 4, 0);
  const o5 = at(scene, 5, 0);
  const tip = fadeUp(f, at(scene, 5, 0.2));
  return (
    <>
      <Strip start={-20} />
      <E x={960} center y={225} tex={T`w=y+\dfrac{1}{y}`} start={at(scene, 0, 0.1)} size={72} out={o1} />
      <E x={960} center y={430} tex={T`w^3=y^3+3y+\dfrac{3}{y}+\dfrac{1}{y^3}`} start={at(scene, 0, 0.4)} size={68} out={o1} />
      <E x={960} center y={600} tex={T`=y^3+\dfrac{1}{y^3}+3w`} start={at(scene, 0, 0.75)} size={68} out={o1} />
      <E x={960} center y={225} tex={T`\text{outer part}=y^3+\dfrac{1}{y^3}=w^3-3w`} start={at(scene, 1, 0.1)} size={64} color={P} out={o2} />
      <E x={960} center y={395} tex={T`\text{inner part}=y+\dfrac{1}{y}=w`} start={at(scene, 1, 0.35)} size={64} color={G} out={o2} />
      <E x={960} center y={570} tex={T`(w^3-3w)+w=21`} start={at(scene, 1, 0.6)} size={68} out={o2} />
      <E x={960} center y={705} tex={T`w^3-2w=21`} start={at(scene, 1, 0.8)} size={84} out={o3} />
      <E x={960} center y={225} tex={T`3^3-2\cdot3=27-6=21`} start={at(scene, 2, 0.15)} size={68} out={o3} />
      <CheckMark x={1500} y={237} start={at(scene, 2, 0.4)} out={o3} />
      <E x={700} center y={360} tex={T`w(w^2-2)=21`} start={at(scene, 2, 0.5)} size={68} out={o3} />
      <Tag x={1000} y={375} start={at(scene, 2, 0.7)} out={o3} color={C.violetSoft} fg={P} size={44}>both parts grow: only w = 3</Tag>
      <E x={960} center y={225} tex={T`3w=3\cdot3=9`} start={at(scene, 3, 0.1)} size={72} color={G} out={o4} />
      <E x={960} center y={330} tex={T`63-9=54`} start={at(scene, 3, 0.35)} size={72} color={P} out={o4} />
      <E x={960} center y={460} tex={T`a=18+9\cdot54=504`} start={at(scene, 3, 0.6)} size={76} out={o4} />
      <Badge x={960} y={680} start={at(scene, 3, 0.88)} chimeAt={at(scene, 3, 1)} out={o4}>
        <Tex tex="504" size={96} color="#fff" />
      </Badge>
      <E x={960} center y={225} tex={T`w^2=y^2+2+\dfrac{1}{y^2}=9`} start={at(scene, 4, 0.2)} size={72} out={o5} />
      <E x={960} center y={430} tex={T`y^2=7-\dfrac{1}{y^2}`} start={at(scene, 4, 0.5)} size={72} out={o5} />
      <Tag x={1400} y={480} center start={at(scene, 4, 0.75)} out={o5} color={C.violetSoft} fg={P} size={52}>a little under 7</Tag>
      <div style={{ opacity: ease(f, o4, 12) }}>
        <ZoomFrames cx0={420} pitch={360} S={135} top={600} arrowStarts={[-99, -99, -99]} swap={at(scene, 4, 0.85)} arrowSize={44} />
      </div>
      <div style={{ position: 'absolute', left: 960, top: 230, transform: `translateX(-50%) ${tip.transform ?? ''}`, opacity: tip.opacity, background: C.card, border: `6px solid ${C.amber}`, borderRadius: 32, padding: '22px 44px', width: 1250, textAlign: 'center', fontSize: 54, fontWeight: 800, boxShadow: '0 8px 28px rgba(30,40,80,0.1)' }}>
        Product is a fourth power (81 = 3⁴)?
        <br />
        Build around the middle, 3.
      </div>
    </>
  );
};

// ----- traps -----
const TrapCard: React.FC<{ x: number; y: number; w: number; h: number; start: number; strike: number; sh?: number; children: React.ReactNode }> = ({ x, y, w, h, start, strike, sh = h, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const k = ease(f, strike, 14);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, background: C.card, borderRadius: 30, boxShadow: '0 8px 26px rgba(30,40,80,0.1)', border: `6px solid ${k > 0.5 ? R : C.line}`, ...s, opacity: (s.opacity as number) * (1 - 0.25 * k) }}>
      {children}
      <svg width={w} height={h} style={{ position: 'absolute', left: -6, top: -6 }}>
        <path d={`M 30 ${sh - 20} L ${w - 30} 20`} stroke={R} strokeWidth={12} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - k} opacity={0.85} />
      </svg>
    </div>
  );
};
const Dashed: React.FC<{ tex: string; start: number }> = ({ tex, start }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ border: `5px dashed ${C.muted}`, borderRadius: 18, padding: '4px 22px', opacity: ease(f, start, 10) }}>
      <Tex tex={tex} size={50} color={C.muted} />
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const s = (i: number) => at(scene, i, 0.05);
  const e = (i: number) => at(scene, i, 0.97);
  const cw = 530;
  const ctr: React.CSSProperties = { position: 'absolute', left: 0, right: 0, textAlign: 'center' };
  return (
    <>
      <ChoiceRow cx={960} y={100} green={2} />
      <TrapCard x={110} y={225} w={cw} h={240} start={s(0)} strike={e(0)}>
        <div style={{ ...ctr, top: 20 }}><Tex tex={T`9\times54=486`} size={60} /></div>
        <div style={{ ...ctr, top: 120, display: 'flex', gap: 24, justifyContent: 'center' }}>
          <Dashed tex={T`+9`} start={at(scene, 0, 0.7)} />
          <Dashed tex={T`+9`} start={at(scene, 0, 0.78)} />
        </div>
      </TrapCard>
      <TrapCard x={695} y={225} w={cw} h={240} start={s(1)} strike={e(1)}>
        <div style={{ ...ctr, top: 20 }}><Tex tex={T`486+9=495`} size={60} /></div>
        <div style={{ ...ctr, top: 120, display: 'flex', justifyContent: 'center' }}>
          <Dashed tex={T`+9`} start={at(scene, 1, 0.6)} />
        </div>
      </TrapCard>
      <TrapCard x={1280} y={225} w={cw} h={240} start={s(2)} strike={e(2)} sh={115}>
        <div style={{ ...ctr, top: 20 }}><Tex tex={T`486+63=549`} size={60} /></div>
        <div style={{ ...ctr, top: 150 }}><Tex tex={T`486+18=504`} size={56} color={C.green} /></div>
      </TrapCard>
      <TrapCard x={110} y={488} w={1700} h={360} start={s(3)} strike={e(3)}>
        <div style={{ position: 'absolute', left: 50, top: 12 }}>
          <E x={0} y={0} tex={T`9\times63=567=b`} start={at(scene, 3, 0.1)} size={56} />
          <E x={0} y={66} tex={T`(\text{outer pair})\times p=9p`} start={at(scene, 3, 0.35)} size={50} />
          <E x={0} y={132} tex={T`(\text{inner pair})\times\text{biggest}=9\times\text{biggest}`} start={at(scene, 3, 0.5)} size={50} />
          <E x={0} y={198} tex={T`\text{every triple}=\text{a full pair}\times\text{one more root}`} start={at(scene, 3, 0.7)} size={50} />
          <E x={0} y={262} tex={T`\text{so } b=9\times(\text{sum of the roots})`} start={at(scene, 3, 0.8)} size={50} />
        </div>
      </TrapCard>
    </>
  );
};

// ----- variant -----
const VarQ: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const lit = (i: number, a: number): [number, number] => [at(scene, i, a), at(scene, i, a) + 40];
  const pieces: Piece[] = ['x^4', '-112x^3', '+ax^2', '-bx', '+16', '=0'].map((tex, i) => ({
    tex,
    lit: i === 1 ? lit(0, 0.3) : i === 4 ? lit(0, 0.65) : i === 2 ? lit(1, 0.55) : undefined,
  }));
  return (
    <>
      <div style={{ position: 'absolute', left: 140, top: 150, width: 1640, height: 520, background: C.card, borderRadius: 40, boxShadow: '0 10px 36px rgba(30,40,80,0.1)', opacity: ease(f, -5, 1) }} />
      <Eq y={190} size={80} pieces={pieces} />
      <div style={{ position: 'absolute', left: 960, top: 330, transform: 'translateX(-50%)', textAlign: 'center', fontSize: 52, fontWeight: 700, lineHeight: 1.4, whiteSpace: 'nowrap' }}>
        four distinct positive real roots
        <br />
        in geometric progression. What is a?
      </div>
      <Tag x={560} y={540} center start={at(scene, 0, 0.35)} color={C.violetSoft} fg={P} size={48}>roots add to 112</Tag>
      <Tag x={1340} y={540} center start={at(scene, 0, 0.7)} color={C.violetSoft} fg={P} size={48}>roots multiply to 16</Tag>
    </>
  );
};

const Try2: SceneComponent = ({ scene }) => (
  <>
    <Eq left cx={110} y={190} size={60} pieces={['x^4', '-112x^3', '+ax^2', '-bx', '+16', '=0'].map((tex) => ({ tex }))} />
    <div style={{ position: 'absolute', left: 110, top: 340, fontSize: 50, fontWeight: 700, lineHeight: 1.4 }}>
      four distinct positive real roots
      <br />
      in geometric progression. What is a?
    </div>
    <Countdown scene={scene} seconds={5} x={1560} y={470} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const o1 = at(scene, 1, 0);
  const o3 = at(scene, 3, 0);
  const o4 = at(scene, 4, 0);
  const lad = 1 - ease(f, o1, 10);
  const m = pop(f, at(scene, 0, 0.7), 30);
  return (
    <>
      <div style={{ opacity: lad }}>
        <Ladder
          cards={[0, 1, 2, 3].map((i) => ({ label: 'root', start: -20 + i, color: C.ink }))}
          outer={{ tex: '4', color: P, start: at(scene, 0, 0.3) }}
          inner={{ tex: '4', color: G, start: at(scene, 0, 0.42) }}
        />
        {m > 0 && (
          <div style={{ position: 'absolute', left: 960, top: CARD_TOP + CARD_H / 2, transform: `translate(-50%,-50%) scale(${m})`, width: 84, height: 84, borderRadius: 42, background: C.amber, color: '#fff', fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>2</div>
        )}
        <E x={960} center y={210} tex={T`4\times4=16=2^4`} start={at(scene, 0, 0.1)} size={72} />
      </div>
      <E x={960} center y={185} tex={T`\dfrac{2}{y^3}+\dfrac{2}{y}+2y+2y^3=112`} start={at(scene, 1, 0.05)} size={64} out={o3} />
      <E x={960} center y={355} tex={T`\dfrac{1}{y^3}+\dfrac{1}{y}+y+y^3=56`} start={at(scene, 1, 0.45)} size={64} out={o3} />
      <E x={960} center y={525} tex={T`w^3-2w=56`} start={at(scene, 1, 0.75)} size={84} out={o3} />
      <Tag x={1290} y={545} start={at(scene, 1, 0.85)} out={o3} color={C.violetSoft} fg={P} size={44}>w = y + 1/y, as before</Tag>
      <E x={960} center y={690} tex={T`4^3-2\cdot4=64-8=56`} start={at(scene, 2, 0.25)} size={68} out={o3} />
      <CheckMark x={1460} y={702} start={at(scene, 2, 0.6)} out={o3} />
      <Tag x={1500} y={700} center start={at(scene, 2, 0.5)} out={o3} color={C.green} fg="#fff" size={52}>w = 4</Tag>
      <E x={960} center y={215} tex={T`\text{inner sum}=\dfrac{2}{y}+2y=2w`} start={at(scene, 3, 0.05)} size={64} color={G} out={o4} />
      <E x={960} center y={380} tex={T`2w=2\cdot4=8`} start={at(scene, 3, 0.3)} size={76} color={G} out={o4} />
      <E x={960} center y={520} tex={T`112-8=104`} start={at(scene, 3, 0.65)} size={76} color={P} out={o4} />
      <E x={960} center y={230} tex={T`8\times104=832`} start={at(scene, 4, 0.1)} size={76} />
      <Eq y={360} size={76} pieces={[{ tex: T`832+4+4`, show: at(scene, 4, 0.45) }, { tex: T`=840`, show: at(scene, 4, 0.84) }]} />
      <Badge x={960} y={600} start={at(scene, 4, 0.9)} chimeAt={at(scene, 4, 1)}>
        <Tex tex="840" size={96} color="#fff" />
      </Badge>
    </>
  );
};

// ----- recap -----
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const o1 = at(scene, 1, 0);
  const lad = 1 - ease(f, o1, 10);
  const s1 = ease(f, o1 + 4, 12);
  return (
    <>
      <div style={{ opacity: lad }}>
        <Ladder
          cards={[
            { tex: T`\dfrac{p^2}{q}`, color: P, start: -20 },
            { tex: 'p', color: G, start: -20 },
            { tex: 'q', color: G, start: -20 },
            { tex: T`\dfrac{q^2}{p}`, color: P, start: -20 },
          ]}
          outer={{ tex: T`\text{same product}`, color: P, start: at(scene, 0, 0.4) }}
          inner={{ tex: T`\text{same product}`, color: G, start: at(scene, 0, 0.55) }}
        />
      </div>
      <div style={{ opacity: s1 }}>
        {range(4).map((k) => {
          const i = Math.floor(k / 2);
          const j = k % 2;
          return <div key={k} style={{ position: 'absolute', left: RECT.x0 + (j ? RECT.cw[0] : 0), top: 330 + (i ? RECT.rh[0] : 0), width: RECT.cw[j], height: RECT.rh[i], border: `4px solid ${C.ink}`, boxSizing: 'border-box', background: j ? 'rgba(123,97,255,0.07)' : 'rgba(12,194,129,0.07)' }} />;
        })}
        <div style={{ position: 'absolute', left: RECT.x0, top: 270, width: 800, textAlign: 'center', fontSize: 44, fontWeight: 800, color: P }}>outer sum</div>
        <div style={{ position: 'absolute', left: 440, top: 330 + 140 + 90, fontSize: 44, fontWeight: 800, color: G }}>inner sum</div>
      </div>
      <E x={960} center y={740} tex={T`a=\text{product}+\text{product}+(\text{inner sum})(\text{outer sum})`} start={at(scene, 1, 0.45)} size={56} />
      <SignOff start={at(scene, 2, 0.1)} text="Keep that pencil moving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-sums': SolSums,
  'sol1-pairs': SolPairs,
  'sol1-rect': SolRect,
  'sol1-cube': SolCube,
  'sol1-solve': SolSolve,
  'sol2-middle': Sol2Middle,
  'sol2-solve': Sol2Solve,
  traps: Traps,
  'variant-q': VarQ,
  try2: Try2,
  'variant-a': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the polynomial with a missing a, four equal root cards. Never the answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['What\u2019s', <span style={{ color: R }}>Missing?</span>]}>
    <div style={{ width: 660, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
      <Tex tex={T`x^4-63x^3`} size={72} />
      <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
        <Tex tex="+" size={72} />
        <div style={{ border: `6px dashed ${R}`, borderRadius: 18, padding: '0 22px' }}>
          <Tex tex="?" size={72} color={R} />
        </div>
        <Tex tex="x^2" size={72} />
      </div>
      <Tex tex={T`-bx+81`} size={72} />
      <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginTop: 36 }}>
        {range(4).map((i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <div style={{ width: 118, height: 90, borderRadius: 20, border: `6px solid ${C.ink}`, background: C.card, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 30, fontWeight: 800 }}>root</div>
            {i < 3 && <span style={{ fontSize: 44, fontWeight: 900, color: C.muted, width: 40, textAlign: 'center' }}>×</span>}
          </div>
        ))}
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
void interpolate;
void clamp;
