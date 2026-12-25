import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, Explainer, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { Tex } from '../../lib/Tex';
import { Text } from '../../lib/ui';

export const SLUG = '2026-12-25-seven-choose-two-apart';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`);
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
const GREY = '#64748b';
const PUR = C.violet;
const GRN = C.primary;
const RED = C.red;
const OK = C.green;
const BLU = C.blue;
const AMB = C.amber;
const NEVER = 1e9;
const tt = (scene: Scene) => (i: number, p = 0) => at(scene, i, p);

// ---------- primitives ----------
/** Absolutely-filled layer that fades in at s and out at o. */
const A: React.FC<{ s?: number; o?: number; dy?: number; z?: number; children: React.ReactNode }> = ({ s = 0, o = NEVER, dy = 16, z, children }) => {
  const f = useCurrentFrame();
  const a = ease(f, s, 12);
  const p = a * (1 - ease(f, o, 10));
  if (p < 0.01) return null;
  return <div style={{ position: 'absolute', inset: 0, zIndex: z, opacity: p, transform: `translateY(${(1 - a) * dy}px)` }}>{children}</div>;
};

const Tx: React.FC<{ x: number; y: number; w?: number; size?: number; color?: string; s?: number; o?: number; weight?: number; children: React.ReactNode }> = ({ x, y, w = 1500, size = 64, color = C.ink, s = 0, o, weight = 800, children }) => (
  <A s={s} o={o}>
    <Text x={x} y={y} w={w} align="center" size={size} color={color} weight={weight} style={{ whiteSpace: 'nowrap' }}>{children}</Text>
  </A>
);

const Chip: React.FC<{ cx: number; y: number; color: string; size?: number; s?: number; o?: number; children: React.ReactNode }> = ({ cx, y, color, size = 56, s = 0, o, children }) => (
  <A s={s} o={o}>
    <div style={{ position: 'absolute', left: cx, top: y, transform: 'translateX(-50%)', background: color, color: '#fff', borderRadius: 999, padding: '10px 36px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap' }}>{children}</div>
  </A>
);

const Card: React.FC<{ x: number; y: number; w: number; h: number; s?: number; o?: number; color?: string; children?: React.ReactNode }> = ({ x, y, w, h, s = 0, o, color, children }) => (
  <A s={s} o={o}>
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: C.card, borderRadius: 28, border: color ? `6px solid ${color}` : 'none', boxShadow: '0 8px 28px rgba(30,40,80,0.09)' }}>{children}</div>
  </A>
);

/** Icon (tick or cross) centred at (x, y). */
const Icon: React.FC<{ x: number; y: number; ok: boolean; s?: number; o?: number; d?: number }> = ({ x, y, ok, s = 0, o, d = 84 }) => {
  const f = useCurrentFrame();
  const k = pop(f, s);
  return (
    <A s={s} o={o}>
      <svg width={d} height={d} viewBox="0 0 54 54" style={{ position: 'absolute', left: x - d / 2, top: y - d / 2, transform: `scale(${Math.min(k, 1.15)})` }}>
        <circle cx={27} cy={27} r={27} fill={ok ? OK : RED} />
        {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
      </svg>
    </A>
  );
};

/** Curved line between two x positions at height y; depth > 0 dips downward, < 0 bulges up. Draws itself over 20 frames. */
const Arc: React.FC<{ x1: number; x2: number; y: number; depth: number; color: string; s: number; o?: number; arrow?: boolean; op?: number; width?: number }> = ({ x1, x2, y, depth, color, s, o, arrow, op = 1, width = 7 }) => {
  const f = useCurrentFrame();
  const p = ease(f, s, 20);
  const mx = (x1 + x2) / 2;
  const cy = y + 2 * depth;
  const ang = Math.atan2(y - cy, x2 - mx);
  const hx = x2;
  const L = 22;
  const pts = [[hx, y], [hx - L * Math.cos(ang - 0.45), y - L * Math.sin(ang - 0.45)], [hx - L * Math.cos(ang + 0.45), y - L * Math.sin(ang + 0.45)]];
  return (
    <A s={s} o={o}>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: op }}>
        <path d={`M ${x1} ${y} Q ${mx} ${cy} ${x2} ${y}`} stroke={color} strokeWidth={width} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
        {arrow && p > 0.85 && <polygon points={pts.map((q) => q.join(',')).join(' ')} fill={color} />}
      </svg>
    </A>
  );
};

/** Dashed vertical mirror line at x. */
const Mir: React.FC<{ x: number; y1: number; y2: number; s: number; o?: number; color?: string }> = ({ x, y1, y2, s, o, color = AMB }) => (
  <A s={s} o={o}>
    <div style={{ position: 'absolute', left: x - 3, top: y1, height: y2 - y1, borderLeft: `6px dashed ${color}`, opacity: 0.85 }} />
  </A>
);

/** Bracket over [x1, x2] with a label. */
const Brk: React.FC<{ x1: number; x2: number; y: number; color: string; label: string; s: number; o?: number; size?: number }> = ({ x1, x2, y, color, label, s, o, size = 52 }) => (
  <A s={s} o={o}>
    <div style={{ position: 'absolute', left: x1, top: y, width: x2 - x1, height: 22, borderLeft: `6px solid ${color}`, borderRight: `6px solid ${color}`, borderTop: `6px solid ${color}`, borderRadius: '10px 10px 0 0', boxSizing: 'border-box' }} />
    <div style={{ position: 'absolute', left: x1, top: y - size * 1.35, width: x2 - x1, textAlign: 'center', fontSize: size, fontWeight: 900, color }}>{label}</div>
  </A>
);

// ---------- sum of products ----------
const GC = '#0cc281';
const PC = '#7b61ff';
type Term = [number, number, number]; // n, first bottom, second bottom
const T7: Term[] = range(6).map((i): Term => [7, i, i + 2]);
const T6: Term[] = range(5).map((i): Term => [6, i, i + 2]);
const bt = (n: number, a: number, b: number) => `\\dbinom{${n}}{\\textcolor{${GC}}{${a}}}\\,\\dbinom{${n}}{\\textcolor{${PC}}{${b}}}`;

const Strike: React.FC<{ at: number; children: React.ReactNode }> = ({ at, children }) => {
  const f = useCurrentFrame();
  const w = ease(f, at, 14);
  return (
    <span style={{ position: 'relative', display: 'inline-block' }}>
      {children}
      <span style={{ position: 'absolute', left: -8, top: '52%', height: 10, width: `calc(${w * 100}% + ${16 * w}px)`, background: RED, borderRadius: 5 }} />
    </span>
  );
};

/** The sum, all terms written out, `per` terms a row. marks[i] = frame term i is highlighted; tags = frame the "+2" tags appear; nums = numbered tags; flipAt = purple bottoms flip to n - b. */
const Sum: React.FC<{ x: number; y: number; size: number; terms?: Term[]; per?: number; marks?: number[]; tags?: number; nums?: number; flipAt?: number; s?: number; o?: number }> = ({
  x, y, size, terms = T7, per = 3, marks = [], tags = NEVER, nums = NEVER, flipAt = NEVER, s = 0, o,
}) => {
  const f = useCurrentFrame();
  const cw = size * 6.9;
  const rows = Math.ceil(terms.length / per);
  const th = size * 2.9;
  const rh = th + (tags < NEVER || flipAt < NEVER ? 72 : size * 0.45);
  const flipped = f >= flipAt;
  return (
    <A s={s} o={o}>
      <div style={{ position: 'absolute', left: x - (cw * per) / 2, top: y, width: cw * per }}>
        {range(rows).map((r) => (
          <div key={r} style={{ display: 'flex', height: rh, alignItems: 'flex-start' }}>
            {terms.slice(r * per, r * per + per).map(([n, a, b], k) => {
              const i = r * per + k;
              const m = ease(f, marks[i] ?? NEVER, 14);
              const bb = flipped ? n - b : b;
              const tg = ease(f, tags, 12);
              const nm = ease(f, nums, 12);
              const tagTxt = flipped ? `${a} + ${bb} = ${a + bb}` : `+${b - a}`;
              return (
                <div key={k} style={{ width: cw, display: 'flex', alignItems: 'center', height: th, position: 'relative' }}>
                  <span style={{ fontSize: size, fontWeight: 900, width: size * 1.6, flexShrink: 0, textAlign: 'center', color: C.ink, visibility: i === 0 ? 'hidden' : 'visible' }}>+</span>
                  <div style={{ position: 'relative', width: size * 5.3, flexShrink: 0, boxSizing: 'border-box', textAlign: 'center', background: `rgba(12,194,129,${0.2 * m})`, borderRadius: 18, padding: '2px 0', boxShadow: m > 0.5 ? `0 0 0 5px rgba(12,194,129,${0.55 * m})` : undefined }}>
                    <Tex tex={bt(n, a, bb)} size={size} />
                    {tg > 0.01 && (
                      <div style={{ position: 'absolute', left: '50%', top: '100%', transform: `translateX(-50%) scale(${0.7 + 0.3 * tg})`, opacity: tg, background: flipped ? C.green : AMB, color: '#fff', borderRadius: 999, padding: '0 18px', fontSize: 40, lineHeight: '50px', marginTop: 6, fontWeight: 900, whiteSpace: 'nowrap' }}>{tagTxt}</div>
                    )}
                    {nm > 0.01 && (
                      <div style={{ position: 'absolute', left: -30, top: -26, opacity: nm, width: 54, height: 54, borderRadius: '50%', background: BLU, color: '#fff', fontSize: 40, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{i + 1}</div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </A>
  );
};

const CH = ['1001', '2002', '3003', '3432', '4004'];
const Chips: React.FC<{ x: number; y: number; start: (i: number) => number; size?: number; w?: number; gap?: number }> = ({ x, y, start, size = 56, w = 235, gap = 24 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap }}>
      {CH.map((c, i) => (
        <div key={i} style={{ ...fadeUp(f, start(i), 10), width: w, boxSizing: 'border-box', background: C.card, borderRadius: 22, padding: '10px 0', fontSize: size, fontWeight: 900, textAlign: 'center', boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}>
          <span style={{ color: C.muted, fontSize: size * 0.62, marginRight: 12 }}>{'ABCDE'[i]}</span>
          {c}
        </div>
      ))}
    </div>
  );
};

/** Question card: header line + the sum inside. */
const QCard: React.FC<{ x: number; y: number; w: number; h: number; head: string; terms?: Term[]; size: number; marks?: number[]; tags?: number; s?: number }> = ({ x, y, w, h, head, terms, size, marks, tags, s = 2 }) => (
  <>
    <Card x={x} y={y} w={w} h={h} s={s} />
    <Tx x={x + w / 2} y={y + 20} w={w} size={52} color={C.muted} s={s}>{head}</Tx>
    <Sum x={x + w / 2} y={y + 100} size={size} terms={terms} marks={marks} tags={tags} s={s} />
  </>
);

// ---------- row 7 ----------
const V7 = [1, 7, 21, 35, 35, 21, 7, 1];
const CX = (i: number) => 330 + 180 * i;
const Row7: React.FC<{ cy?: number; fill: (i: number) => number; labels?: number; ring?: (i: number, f: number) => string | undefined; s?: number; o?: number; ch?: number }> = ({ cy = 330, fill, labels = NEVER, ring, s = 0, o, ch = 110 }) => {
  const f = useCurrentFrame();
  return (
    <A s={s} o={o}>
      {V7.map((v, i) => {
        const k = ease(f, fill(i), 10);
        const lb = ease(f, labels, 12);
        const r = ring?.(i, f);
        return (
          <div key={i}>
            {labels < NEVER && lb > 0.01 && (
              <div style={{ position: 'absolute', left: CX(i) - 75, top: cy - ch / 2 - 150, width: 150, textAlign: 'center', opacity: lb }}>
                <Tex tex={`\\dbinom{7}{${i}}`} size={46} />
              </div>
            )}
            <div style={{ position: 'absolute', left: CX(i) - 75, top: cy - ch / 2, width: 150, height: ch, boxSizing: 'border-box', borderRadius: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900, background: k > 0.5 ? '#fff' : 'rgba(255,255,255,0.7)', border: k > 0.5 ? '4px solid #d5dae6' : '5px dashed #cbd2e0', boxShadow: r ? `0 0 0 8px ${r}` : '0 4px 12px rgba(30,40,80,0.08)', color: C.ink }}>
              <span style={{ opacity: k, transform: `scale(${0.7 + 0.3 * k})` }}>{v}</span>
            </div>
          </div>
        );
      })}
    </A>
  );
};

/** Bracket under cells i and i+2 that slides: idx steps at frames[]. */
const UBrk: React.FC<{ frames: number[]; y: number; label: string; s: number; o?: number }> = ({ frames, y, label, s, o }) => {
  const f = useCurrentFrame();
  let idx = 0;
  frames.forEach((fr, k) => {
    idx = k === 0 ? 0 : idx + ease(f, fr, 14);
  });
  const x1 = CX(idx);
  const x2 = CX(idx + 2);
  return (
    <A s={s} o={o}>
      <div style={{ position: 'absolute', left: x1, top: y, width: x2 - x1, height: 38, borderLeft: `6px solid ${PC}`, borderRight: `6px solid ${PC}`, borderBottom: `6px solid ${PC}`, borderRadius: '0 0 12px 12px', boxSizing: 'border-box' }} />
      <div style={{ position: 'absolute', left: x1, top: y + 44, width: x2 - x1, textAlign: 'center', fontSize: 50, fontWeight: 900, color: PC }}>{label}</div>
    </A>
  );
};

const Dots: React.FC<{ x: number; y: number; n: number; pitch?: number; r?: number; col: (i: number) => string | undefined; s?: number; o?: number }> = ({ x, y, n, pitch = 110, r = 36, col, s = 0, o }) => (
  <A s={s} o={o}>
    {range(n).map((i) => {
      const c = col(i);
      return <div key={i} style={{ position: 'absolute', left: x + (i - (n - 1) / 2) * pitch - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: '50%', boxSizing: 'border-box', background: c ?? 'transparent', border: c ? 'none' : '5px solid #cbd2e0' }} />;
    })}
  </A>
);

// ---------- kids ----------
const KX = (i: number) => 180 + 115 * i;
const KG = 300;
const KP = 470;
const sel = (f: number, stages: [number, number[]][]) => {
  let r: number[] = [];
  stages.forEach(([fr, v]) => {
    if (f >= fr) r = v;
  });
  return r;
};
const Kids: React.FC<{ g: [number, number[]][]; p: [number, number[]][]; ring?: (row: number, i: number, f: number) => string | undefined; s?: number; o?: number; labelsAt?: number }> = ({ g, p, ring, s = 0, o, labelsAt = 0 }) => {
  const f = useCurrentFrame();
  const gs = sel(f, g);
  const ps = sel(f, p);
  const shirt = (row: number, i: number, on: boolean, col: string) => {
    const r = ring?.(row, i, f);
    const cy = row === 0 ? KG : KP;
    return (
      <div key={`${row}-${i}`} style={{ position: 'absolute', left: KX(i) - 42, top: cy - 42, width: 84, height: 84, borderRadius: '50%', boxSizing: 'border-box', background: on ? col : `${col}1a`, border: on ? 'none' : `5px solid ${col}66`, boxShadow: r ? `0 0 0 8px ${r}` : undefined, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        {on && (
          <svg width={50} height={50} viewBox="0 0 54 54">
            <path d="M12 28 L23 39 L42 17" stroke="#fff" strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        )}
      </div>
    );
  };
  return (
    <A s={s} o={o}>
      <Tx x={525} y={196} w={800} size={46} color={GC} s={labelsAt}>7 green</Tx>
      <Tx x={525} y={354} w={800} size={46} color={PC} s={labelsAt}>7 purple</Tx>
      {range(7).map((i) => shirt(0, i, gs.includes(i), GC))}
      {range(7).map((i) => shirt(1, i, ps.includes(i), PC))}
    </A>
  );
};

// ============================== intro ==============================
const Intro: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  return (
    <>
      <Sum x={960} y={50} size={62} s={-30} />
      <Tx x={960} y={470} size={170} color={RED} s={-30}>
        <Strike at={t(1, 0.05)}>3432?</Strike>
      </Tx>
      <Tx x={960} y={700} size={62} color={C.muted} s={t(1, 0.45)}>one more step first</Tx>
    </>
  );
};

// ============================== question ==============================
const Question: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  return (
    <>
      <QCard x={160} y={50} w={1600} h={490} head="What is the value of this sum?" size={52} s={2}
        marks={[t(1, 0.55), t(2, 0.3), t(2, 0.6), t(2, 0.75), t(2, 0.9), t(3, 0.12)]} />
      <Chips x={299} y={610} start={(i) => t(0, 0.5 + i * 0.07)} size={60} w={250} />
    </>
  );
};

// ============================== asked ==============================
const Asked: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  return (
    <>
      <Sum x={960} y={60} size={62} s={-30} tags={t(2, 0.35)} nums={t(3, 0.35)} />
      <A s={t(1, 0.1)} o={t(2, 0)}>
        <div style={{ position: 'absolute', left: 330, top: 545 }}>
          <Tex tex="\dbinom{7}{2}" size={96} />
        </div>
      </A>
      <Dots x={1150} y={615} n={7} s={t(1, 0.3)} o={t(2, 0)} col={(i) => (i === 1 || i === 4 ? GC : undefined)} />
      <Tx x={1150} y={705} size={56} color={C.muted} s={t(1, 0.5)} o={t(2, 0)}>pick 2 out of 7</Tx>
      <Tx x={960} y={700} size={62} s={t(2, 0.45)} o={t(3, 0)}>second bottom = first bottom + 2</Tx>
      <Tx x={960} y={700} size={62} color={BLU} s={t(3, 0.4)}>6 terms to add</Tx>
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={100} y={130} w={1150} h={440} head="What is the value of this sum?" size={44} s={-30} />
    <Chips x={100} y={640} start={() => -30} size={48} w={200} gap={20} />
    <Countdown scene={scene} seconds={5} x={1570} y={400} tick={TICK} />
  </>
);

// ============================== sol1-row ==============================
const Row1: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const fills = [t(1, 0.45), t(1, 0.75), t(2, 0.75), t(3, 0.75), t(4, 0.3), t(4, 0.42), t(4, 0.54), t(4, 0.66)];
  return (
    <>
      <Row7 fill={(i) => fills[i]} labels={t(0, 0.35)} s={-30} />
      <Mir x={960} y1={180} y2={400} s={t(4, 0.1)} />
      <Tx x={960} y={470} size={66} s={t(2, 0.35)} o={t(3, 0)}>(7 × 6) ÷ 2 = <span style={{ color: GC }}>21</span></Tx>
      <Tx x={960} y={570} size={50} color={C.muted} s={t(2, 0.6)} o={t(3, 0)}>A then B = B then A</Tx>
      <Tx x={960} y={470} size={66} s={t(3, 0.35)} o={t(4, 0)}>(7 × 6 × 5) ÷ 6 = <span style={{ color: GC }}>35</span></Tx>
      <Tx x={960} y={570} size={50} color={C.muted} s={t(3, 0.6)} o={t(4, 0)}>3 things: 3 × 2 × 1 = 6 orders</Tx>
      <A s={t(4, 0.55)}>
        <div style={{ position: 'absolute', left: 0, width: 1920, top: 440, textAlign: 'center' }}>
          <Tex tex="\dbinom{7}{4}=\dbinom{7}{3}" size={58} />
        </div>
      </A>
      <Dots x={960} y={650} n={7} s={t(4, 0.6)} col={(i) => (i < 4 ? GC : undefined)} />
      <Mir x={1015} y1={600} y2={700} s={t(4, 0.7)} color={C.muted} />
      <Tx x={795} y={715} w={400} size={44} color={GC} s={t(4, 0.75)}>4 to take</Tx>
      <Tx x={1180} y={715} w={400} size={44} color={C.muted} s={t(4, 0.8)}>3 to leave</Tx>
    </>
  );
};

// ============================== sol1-mult ==============================
const Mult: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const left = [
    ['1 × 21 = 21', t(1, 0.5)],
    ['7 × 35 = 245', t(2, 0.6)],
    ['21 × 35 = 735', t(3, 0.6)],
  ] as const;
  const right = [
    ['35 × 21 = 735', t(4, 0.25)],
    ['35 × 7 = 245', t(4, 0.55)],
    ['21 × 1 = 21', t(4, 0.85)],
  ] as const;
  const ringAt = (i: number, f: number) => {
    const k = f >= t(4, 0.7) ? 5 : f >= t(4, 0.4) ? 4 : f >= t(4, 0.1) ? 3 : f >= t(3, 0) ? 2 : f >= t(2, 0) ? 1 : 0;
    return i === k || i === k + 2 ? PC : undefined;
  };
  return (
    <>
      <Row7 fill={() => -30} labels={-30} s={-30} ring={ringAt} />
      <UBrk frames={[0, t(2, 0), t(3, 0), t(4, 0.1), t(4, 0.4), t(4, 0.7)]} y={400} label="2 apart" s={t(0, 0.5)} />
      {left.map(([s, fr], i) => (
        <Tx key={s} x={540} y={560 + i * 95} w={700} size={60} s={fr}>{s}</Tx>
      ))}
      {right.map(([s, fr], i) => (
        <Tx key={s} x={1380} y={560 + i * 95} w={700} size={60} s={fr}>{s}</Tx>
      ))}
    </>
  );
};

// ============================== sol1-add ==============================
const Badge: React.FC<{ x: number; y: number; text: string; start: number }> = ({ x, y, text, start }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  return (
    <>
      <Sequence from={start} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      {s > 0 && (
        <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(-50%) scale(${s})`, background: C.green, color: '#fff', borderRadius: 999, padding: '10px 70px', fontSize: 110, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>{text}</div>
      )}
    </>
  );
};
const Add: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  return (
    <>
      <Tx x={520} y={110} w={800} size={46} color={C.muted} s={t(0, 0.1)}>terms 1 to 3</Tx>
      <Tx x={520} y={190} w={800} size={70} s={t(0, 0.2)}>21 + 245 + 735</Tx>
      <Tx x={520} y={290} w={800} size={84} color={GC} s={t(0, 0.6)}>= 1001</Tx>
      <Tx x={1400} y={110} w={800} size={46} color={C.muted} s={t(1, 0.05)}>terms 4 to 6</Tx>
      <Tx x={1400} y={190} w={800} size={70} s={t(1, 0.1)}>735 + 245 + 21</Tx>
      <Tx x={1400} y={290} w={800} size={84} color={GC} s={t(1, 0.2)}>= 1001</Tx>
      <Tx x={960} y={470} size={96} s={t(1, 0.3)}>2 × 1001 = <span style={{ opacity: ease(useCurrentFrame(), t(1, 0.62), 8) }}>2002</span></Tx>
      <Badge x={960} y={620} text="B · 2002" start={t(1, 0.97)} />
    </>
  );
};

// ============================== sol2-story ==============================
const Story: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const g: [number, number[]][] = [[t(2, 0.2), [2]], [t(3, 0.2), [2, 5]], [t(4, 0), []]];
  const p: [number, number[]][] = [[t(2, 0.2), [1, 4, 5]], [t(3, 0.2), [0, 1, 4, 5]], [t(4, 0), []]];
  const gl = (row: number, i: number, ff: number) => (row === 0 && ff >= t(1, 0.4) && ff < t(2, 0.2) ? GC : row === 1 && ff >= t(1, 0.4) && ff < t(2, 0.2) ? PC : undefined);
  return (
    <>
      <Tx x={1330} y={40} w={700} size={44} color={C.muted} s={-30}>Solution 1: 2002</Tx>
      <Kids g={g} p={p} s={t(0, 0.3)} labelsAt={t(0, 0.4)} ring={gl} />
      <A s={t(1, 0.35)} o={t(3, 0.05)}>
        <div style={{ position: 'absolute', left: 1000, top: 150, width: 900, textAlign: 'center' }}>
          <Tex tex={`\\dbinom{\\textcolor{${GC}}{7}}{1}\\dbinom{\\textcolor{${PC}}{7}}{3}`} size={84} />
        </div>
      </A>
      <Tx x={1450} y={430} w={900} size={72} s={t(2, 0.5)} o={t(3, 0.1)}>1 + 3 = <span style={{ color: BLU }}>4 kids</span></Tx>
      <A s={t(3, 0.1)} o={t(4, 0)}>
        <div style={{ position: 'absolute', left: 1000, top: 150, width: 900, textAlign: 'center', background: C.bg }}>
          <Tex tex={`\\dbinom{7}{2}\\dbinom{7}{4}`} size={84} />
        </div>
      </A>
      <Tx x={1450} y={430} w={900} size={72} s={t(3, 0.5)} o={t(4, 0)}>2 + 4 = <span style={{ color: BLU }}>6 kids</span></Tx>
      {['term 1: 2 kids', 'term 2: 4 kids', 'term 3: 6 kids', '…'].map((s, i) => (
        <Tx key={i} x={1450} y={150 + i * 100} w={800} size={64} s={t(4, 0.12 + i * 0.1)}>{s}</Tx>
      ))}
      <Tx x={1450} y={600} w={800} size={64} color={RED} s={t(4, 0.65)}>different sizes</Tx>
    </>
  );
};

// ============================== sol2-flip ==============================
const Flip: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const g: [number, number[]][] = [[-30, [2]], [t(3, 0), [2, 5]], [t(4, 0), []]];
  const p: [number, number[]][] = [[-30, [1, 4, 5]], [t(2, 0.25), [0, 2, 3, 6]], [t(3, 0), [0, 1, 4, 5]], [t(3, 0.45), [2, 3, 6]], [t(4, 0), []]];
  const ring = (row: number, i: number, ff: number) => {
    if (row !== 1 || ff < t(1, 0.4) || ff >= t(2, 0.25)) return undefined;
    return [1, 4, 5].includes(i) ? AMB : BLU;
  };
  const tx = (tex: string, s: number, o: number, y = 150) => (
    <A s={s} o={o}>
      <div style={{ position: 'absolute', left: 1000, top: y, width: 900, textAlign: 'center' }}>
        <Tex tex={tex} size={76} />
      </div>
    </A>
  );
  const pur = (k: number) => `\\textcolor{${PC}}{${k}}`;
  const list = [0, 1, 2, 3, 4, 5].map((a) => `\\dbinom{7}{\\textcolor{${GC}}{${a}}}\\dbinom{7}{${pur(5 - a)}}\\;{\\color{#333}${a}+${5 - a}=5}`);
  return (
    <>
      <Kids g={g} p={p} labelsAt={-30} o={t(4, 0)} ring={ring} />
      <Chip cx={525} y={590} color={PC} size={52} s={t(0, 0.3)} o={t(4, 0)}>flip the purple side</Chip>
      {tx(`\\dbinom{7}{${pur(3)}}=\\dbinom{7}{${pur(4)}}`, t(1, 0.45), t(2, 0.25))}
      <Tx x={1450} y={410} w={900} size={52} color={C.muted} s={t(1, 0.7)} o={t(2, 0.25)}>35 = 35: same number of ways</Tx>
      {tx(`\\dbinom{7}{1}\\dbinom{7}{${pur(4)}}`, t(2, 0.3), t(3, 0))}
      <Tx x={1450} y={430} w={900} size={72} s={t(2, 0.6)} o={t(3, 0)}>1 + 4 = <span style={{ color: BLU }}>5 kids</span></Tx>
      {tx(`\\dbinom{7}{4}=\\dbinom{7}{3}`, t(3, 0.05), t(3, 0.45))}
      {tx(`\\dbinom{7}{2}\\dbinom{7}{${pur(3)}}`, t(3, 0.5), t(4, 0))}
      <Tx x={1450} y={430} w={900} size={72} s={t(3, 0.6)} o={t(4, 0)}>2 + 3 = <span style={{ color: BLU }}>5 kids</span></Tx>
      {list.map((tex, i) => (
        <A key={i} s={t(4, 0.1 + i * 0.12)}>
          <div style={{ position: 'absolute', left: i % 2 === 0 ? 160 : 1000, top: 130 + Math.floor(i / 2) * 210, width: 800, textAlign: 'center' }}>
            <Tex tex={tex} size={66} />
          </div>
        </A>
      ))}
      <Tx x={960} y={760} size={50} color={C.muted} s={t(4, 0.75)}>flipping changes WHICH kids, not HOW MANY ways</Tx>
    </>
  );
};

// ============================== sol2-count ==============================
const Count: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const f = useCurrentFrame();
  const list = [0, 1, 2, 3, 4, 5];
  const flyP = ease(f, t(1, 0.45), 40);
  const fromX = (i: number) => 970 + 130 * i;
  const samples = [
    [fromX(2), 270, GC, 800 - 60 + 0],
    [fromX(5), 270, GC, 0],
    [fromX(0), 400, PC, 0],
    [fromX(3), 400, PC, 0],
    [fromX(6), 400, PC, 0],
  ];
  return (
    <>
      <Tx x={1330} y={40} w={700} size={44} color={C.muted} s={-30}>Solution 1: 2002</Tx>
      {list.map((a) => {
        const lit = f >= t(0, 0.2 + a * 0.1);
        return (
          <A key={a} s={-30}>
            <div style={{ position: 'absolute', left: 30, top: 140 + a * 112, width: 760, height: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: 20, background: lit ? C.primarySoft : 'transparent', outline: a === 2 && f >= t(1, 0.4) ? `5px solid ${BLU}` : undefined }}>
              <Tex tex={`\\tbinom{7}{\\textcolor{${GC}}{${a}}}\\tbinom{7}{\\textcolor{${PC}}{${5 - a}}}\\;{\\color{#333}${a}+${5 - a}=5}`} size={50} />
            </div>
          </A>
        );
      })}
      <A s={t(1, 0.1)} o={t(2, 0)}>
        <div style={{ position: 'absolute', left: 840, top: 150, width: 1040, height: 380, borderRadius: 30, background: '#fff', border: `6px solid ${BLU}`, boxSizing: 'border-box' }} />
        <Tx x={1360} y={160} w={800} size={56} color={BLU} s={t(1, 0.1)}>14 kids</Tx>
        {range(14).map((k) => {
          const row = k < 7 ? 0 : 1;
          const i = k % 7;
          const grp = row === 0 ? i === 2 || i === 5 : [0, 3, 6].includes(i);
          const pr = grp ? 1 - flyP : 1;
          return <div key={k} style={{ position: 'absolute', left: fromX(i) - 30 + 0, top: (row === 0 ? 270 : 400) - 30, width: 60, height: 60, borderRadius: '50%', background: row === 0 ? GC : PC, opacity: grp ? (f >= t(1, 0.35) ? 0.35 + 0.65 * pr : 1) : 0.45, boxShadow: grp && f >= t(1, 0.35) && f < t(1, 0.45) ? `0 0 0 8px ${AMB}` : undefined }} />;
        })}
        {samples.map(([x, y, c], k) => {
          const tx = 650 + 26 * k;
          const ty = 140 + 2 * 112 + 50;
          return flyP > 0.01 ? (
            <div key={k} style={{ position: 'absolute', left: (x as number) + (tx - (x as number)) * flyP - 20, top: (y as number) + (ty - (y as number)) * flyP - 20, width: 40, height: 40, borderRadius: '50%', background: c as string, opacity: flyP < 1 ? 1 : 0.9 }} />
          ) : null;
        })}
      </A>
      <A s={t(2, 0.35)}>
        <div style={{ position: 'absolute', left: 840, top: 125, width: 1040, textAlign: 'center' }}>
          <Tex tex={`\\text{sum}=\\dbinom{14}{5}`} size={72} />
        </div>
      </A>
      <A s={t(3, 0.4)} o={t(4, 0.35)}>
        <div style={{ position: 'absolute', left: 840, top: 355, width: 1040, textAlign: 'center' }}>
          <Tex tex={`=\\dfrac{14\\cdot13\\cdot12\\cdot11\\cdot10}{120}`} size={60} />
        </div>
      </A>
      <A s={t(4, 0.35)}>
        <div style={{ position: 'absolute', left: 840, top: 355, width: 1040, textAlign: 'center' }}>
          <Tex tex={`=\\dfrac{14\\cdot13\\cdot\\cancel{12}\\cdot11\\cdot\\cancel{10}}{\\cancel{120}}`} size={60} />
        </div>
      </A>
      <Tx x={1360} y={550} w={1000} size={40} color={C.muted} s={t(3, 0.7)} o={t(6, 0)}>5 × 4 × 3 × 2 × 1 = 120 orders</Tx>
      <Tx x={1360} y={600} w={1000} size={48} color={RED} s={t(4, 0.5)} o={t(6, 0)}>12 × 10 = 120</Tx>
      <Tx x={1360} y={655 - 85 * ease(f, t(6, 0.05), 14)} w={1000} size={64} color={GC} s={t(5, 0.45)}>14 × 13 × 11 = 2002</Tx>
      <Icon x={1560} y={66} ok s={t(5, 0.75)} d={60} />
      <Card x={840} y={700} w={500} h={95} s={t(6, 0.35)} color={GC}>
        <div style={{ textAlign: 'center', lineHeight: '83px', fontSize: 40, fontWeight: 800 }}>short row: multiply</div>
      </Card>
      <Card x={1380} y={700} w={500} h={95} s={t(6, 0.65)} color={PC}>
        <div style={{ textAlign: 'center', lineHeight: '83px', fontSize: 40, fontWeight: 800 }}>long row: one big pick</div>
      </Card>
      <Badge x={0} y={-500} text="" start={t(5, 0.8)} />
    </>
  );
};

// ============================== traps ==============================
const TCard: React.FC<{ s: number; o?: number; y?: number; children: React.ReactNode }> = ({ s, o, y = 100, children }) => (
  <Card x={260} y={y} w={1400} h={140} s={s} o={o} color={RED}>
    <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 70, fontWeight: 900, whiteSpace: 'nowrap' }}>{children}</div>
  </Card>
);
const Traps: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const bc = (k: number) => `\\tbinom{14}{${k}}`;
  return (
    <>
      <TCard s={-30} o={t(2, 0)}>
        <span style={{ color: C.muted, marginRight: 24 }}>D</span>
        <Tex tex={`${bc(7)}=3432`} size={72} />
      </TCard>
      <Icon x={1590} y={170} ok={false} s={t(0, 0.6)} o={t(2, 0)} d={84} />
      <Row7 cy={340} fill={() => t(1, 0.1)} s={t(1, 0.1)} o={t(2, 0)} ch={90} />
      <Row7 cy={470} fill={() => t(1, 0.3)} s={t(1, 0.3)} o={t(2, 0)} ch={90} />
      {V7.map((_, i) => (
        <A key={i} s={t(1, 0.35)} o={t(2, 0)}>
          <div style={{ position: 'absolute', left: CX(i) - 3, top: 388, height: 38, borderLeft: `6px solid ${RED}` }} />
        </A>
      ))}
      <Tx x={960} y={560} size={44} s={t(1, 0.5)} o={t(2, 0)}>1² + 7² + 21² + 35² + 35² + 21² + 7² + 1² = 3432</Tx>
      <Chip cx={960} y={650} color={AMB} size={50} s={t(1, 0.75)} o={t(2, 0)}>ours: 2 apart</Chip>
      <TCard s={t(2, 0)} o={t(3, 0)} y={200}>
        <span style={{ color: C.muted, marginRight: 24 }}>C</span>
        <Tex tex={`${bc(6)}=3003`} size={70} />
      </TCard>
      <Tx x={960} y={420} size={64} color={RED} s={t(2, 0.6)} o={t(3, 0)}>6 kids ✕</Tx>
      <Tx x={960} y={520} size={64} color={C.green} s={t(2, 0.8)} o={t(3, 0)}>5 kids ✓</Tx>
      <TCard s={t(3, 0)} o={t(4, 0)} y={160}>
        <span style={{ color: C.muted, marginRight: 24 }}>A</span>21 + 245 + 735 = 1001
      </TCard>
      {[['735', t(3, 0.4)], ['245', t(3, 0.5)], ['21', t(3, 0.6)]].map(([s, fr], i) => (
        <Chip key={i} cx={640 + i * 320} y={400} color="#b6bccb" size={64} s={fr as number} o={t(4, 0)}>{s}</Chip>
      ))}
      <Tx x={960} y={520} size={56} color={C.muted} s={t(3, 0.7)} o={t(4, 0)}>not added yet</Tx>
      <TCard s={t(4, 0)} y={200}>
        <span style={{ color: C.muted, marginRight: 24 }}>E</span>2 × 1001 <span style={{ margin: '0 20px', color: RED }}>× 2</span> = 4004
      </TCard>
      <Tx x={960} y={420} size={56} color={C.muted} s={t(4, 0.6)}>doubled one time too many</Tx>
    </>
  );
};

// ============================== variant ==============================
const VCard: React.FC<{ x: number; y: number; w: number; marks?: number[]; tags: number; s?: number }> = ({ x, y, w, marks, tags, s = -30 }) => (
  <QCard x={x} y={y} w={w} h={545} head="What is the value of this sum?" size={46} terms={T6} marks={marks} tags={tags} s={s} />
);
const Variant: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  return <VCard x={160} y={100} w={1600} s={2} tags={t(0, 0.75)} marks={[t(1, 0.5), NEVER, NEVER, NEVER, t(1, 0.8)]} />;
};
const Try2: SceneComponent = ({ scene }) => (
  <>
    <VCard x={100} y={130} w={1150} tags={-30} />
    <Countdown scene={scene} seconds={5} x={1570} y={400} tick={TICK} />
  </>
);

const VSol: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const pur = (k: number) => `\\textcolor{${PC}}{${k}}`;
  const rows = [0, 1, 2, 3, 4].map((a) => `\\tbinom{6}{\\textcolor{${GC}}{${a}}}\\tbinom{6}{${pur(4 - a)}}\\;{\\color{#333}${a}+${4 - a}=4}`);
  const rs = [t(0, 0.55), t(1, 0.55), t(1, 0.7), t(1, 0.8), t(1, 0.9)];
  const eq = (tex: string, s: number, o: number) => (
    <A s={s} o={o}>
      <div style={{ position: 'absolute', left: 940, top: 700, width: 940, textAlign: 'center' }}>
        <Tex tex={tex} size={54} />
      </div>
    </A>
  );
  return (
    <>
      <Sum x={460} y={140} size={48} per={2} terms={T6} s={-30} />
      {rows.map((tex, i) => (
        <A key={i} s={rs[i]} o={t(3, 0)}>
          <div style={{ position: 'absolute', left: 940, top: 120 + i * 105, width: 940, textAlign: 'center' }}>
            <Tex tex={tex} size={50} />
          </div>
        </A>
      ))}
      {eq(`\\tbinom{6}{2}=\\tbinom{6}{${pur(4)}}`, t(0, 0.35), t(1, 0))}
      {eq(`\\tbinom{6}{3}=\\tbinom{6}{3}`, t(1, 0.3), t(2, 0.1))}
      <Tx x={460} y={622} w={860} size={50} s={t(2, 0.1)} o={t(3, 0)}>6 green + 6 purple = 12 kids</Tx>
      <A s={t(2, 0.45)} o={t(3, 0)}>
        <div style={{ position: 'absolute', left: 30, top: 695, width: 860, textAlign: 'center' }}>
          <Tex tex={`\\dbinom{12}{4}`} size={60} />
        </div>
      </A>
      <A s={t(3, 0.05)}>
        <div style={{ position: 'absolute', left: 940, top: 120, width: 940, textAlign: 'center' }}>
          <Tex tex={`\\dbinom{12}{4}`} size={72} />
        </div>
      </A>
      <A s={t(3, 0.4)}>
        <div style={{ position: 'absolute', left: 940, top: 350, width: 940, textAlign: 'center' }}>
          <Tex tex={`=\\dfrac{12\\cdot11\\cdot10\\cdot9}{24}`} size={56} />
        </div>
      </A>
      <Tx x={1410} y={535} w={940} size={40} color={C.muted} s={t(3, 0.75)}>4 × 3 × 2 × 1 = 24 orders</Tx>
      <Tx x={1410} y={600} w={940} size={46} color={C.muted} s={t(3, 0.9)}>12 × 10 ÷ 24 = 5</Tx>
      <Tx x={1410} y={665} w={940} size={64} color={GC} s={t(4, 0.25)}>= 11 × 5 × 9 = 495</Tx>
      <Tx x={430} y={640} w={800} size={42} color={C.muted} s={t(4, 0.8)}>15 + 120 + 225 + 120 + 15 = 495</Tx>
      <Badge x={0} y={-500} text="" start={t(4, 0.85)} />
    </>
  );
};

// ============================== recap ==============================
const Recap: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  return (
    <>
      <Sum x={480} y={140} size={48} per={2} s={-30} tags={t(0, 0.2)} flipAt={t(0, 0.55)} />
      <Tx x={1400} y={110} w={900} size={64} color={GC} s={t(1, 0.1)}>bottoms add to 5</Tx>
      <Tx x={1400} y={200} w={900} size={50} s={t(1, 0.3)}>0 + 5, 1 + 4, 2 + 3,</Tx>
      <Tx x={1400} y={270} w={900} size={50} s={t(1, 0.4)}>3 + 2, 4 + 1, 5 + 0: every split</Tx>
      <A s={t(1, 0.65)}>
        <div style={{ position: 'absolute', left: 940, top: 420, width: 940, textAlign: 'center' }}>
          <Tex tex={`\\dbinom{14}{5}=2002`} size={100} />
        </div>
      </A>
      <SignOff start={t(2, 0.1)} text="Now go try the variant again without me!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-row': Row1,
  'sol1-mult': Mult,
  'sol1-add': Add,
  'sol2-story': Story,
  'sol2-flip': Flip,
  'sol2-count': Count,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null);

// ============================== thumbnail ==============================
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Row 7,', <span key="a" style={{ color: RED }}>two apart?</span>]}>
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10, alignItems: 'flex-start' }}>
      <Tex tex={`${bt(7, 0, 2)}+`} size={80} />
      <Tex tex={`${bt(7, 1, 3)}+\\cdots`} size={80} />
    </div>
  </ThumbFrame>
);
