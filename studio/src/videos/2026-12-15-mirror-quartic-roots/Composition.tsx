import { Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { clamp, ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { PACIFICO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-15-mirror-quartic-roots';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const G = C.primary; // u = 4 side
const P = C.violet; // u = 6 side
const R = C.red; // traps
const col = (c: string, s: string) => T`{\color{${c}}${s}}`;
const EQ = T`x^4-10x^3+26x^2-10x+1=0`;
const SUM = T`\displaystyle\sum_{i=1}^{4}\dfrac{r_i}{r_i^2+1}`;

// 1 while visible: fades in at `start`, optionally out from `out`.
const vis = (f: number, start: number, out?: number) => ease(f, start, 12) * (out === undefined ? 1 : 1 - ease(f, out, 10));

// ---------- building blocks ----------

/** A maths row. `x` is the left edge (or the centre with `center`). */
const E: React.FC<{ x: number; y: number; tex: string; start: number; size?: number; color?: string; out?: number; center?: boolean; dim?: [number, number] }> = ({ x, y, tex, start, size = 64, color = C.ink, out, center, dim }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10)) * (dim ? 1 - ease(f, dim[0], 10) * (1 - dim[1]) : 1);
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
const Tag: React.FC<{ x: number; y: number; start: number; color?: string; fg?: string; size?: number; out?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, start, color = C.card, fg = C.ink, size = 40, out, center, children }) => {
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

/** Square-ish fraction tile centred on (x, y). */
const Tile: React.FC<{ x: number; y: number; tex: string; color: string; start: number; op?: number; dashed?: boolean; size?: number; w?: number; h?: number; out?: number }> = ({ x, y, tex, color, start, op = 1, dashed, size = 56, w = 150, h = 185, out }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * op * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, display: 'flex', alignItems: 'center', justifyContent: 'center', background: C.card, borderRadius: 24, border: `6px ${dashed ? 'dashed' : 'solid'} ${color}`, boxShadow: '0 6px 18px rgba(30,40,80,0.08)', transform: s.transform, opacity: o }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Badge: React.FC<{ x: number; y: number; start: number; children: React.ReactNode }> = ({ x, y, start, children }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = pop(f, start, fps);
  return (
    <>
      <Sequence from={start} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      {s > 0 && (
        <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${s})`, background: C.green, color: '#fff', borderRadius: 40, padding: '16px 44px', display: 'flex', alignItems: 'center', gap: 26, fontSize: 110, fontWeight: 900, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>
          {children}
        </div>
      )}
    </>
  );
};

const CheckMark: React.FC<{ x: number; y: number; start: number; ok?: boolean; size?: number; out?: number }> = ({ x, y, start, ok = true, size = 54, out }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 8) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <svg width={size} height={size} viewBox="0 0 54 54" style={{ position: 'absolute', left: x, top: y, opacity: o }}>
      <circle cx={27} cy={27} r={27} fill={ok ? C.primary : R} />
      {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
    </svg>
  );
};

/** Answer-choice row (A..E), each chip lit when read. */
const CHOICES = [T`\dfrac{1}{3}`, T`\dfrac{5}{12}`, T`\dfrac{1}{2}`, T`\dfrac{2}{3}`, T`\dfrac{5}{6}`];
const ChoiceRow: React.FC<{ cx: number; y: number; starts: number[]; size?: number; left?: boolean }> = ({ cx, y, starts, size = 52, left }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: cx, top: y, transform: left ? undefined : 'translateX(-50%)', display: 'flex', gap: 22 }}>
      {CHOICES.map((c, i) => {
        const lit = ease(f, starts[i], 8) * (1 - ease(f, starts[i] + 50, 12));
        return (
          <div key={i} style={{ ...fadeUp(f, starts[i] - 8, 10), background: C.card, borderRadius: 18, padding: '12px 24px', fontWeight: 800, border: `5px solid ${lit > 0.5 ? C.amber : 'transparent'}`, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: C.muted, fontSize: 32, marginRight: 12 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={size} />
          </div>
        );
      })}
    </div>
  );
};

/** Coefficient chips with mirror arcs and a dashed mirror line through the middle chip. */
const ChipRow: React.FC<{ left: number; top: number; vals: string[]; w: number; gap: number; size: number; AH: number; starts: number[]; arcs: number; still?: boolean }> = ({ left, top, vals, w, gap, size, AH, starts, arcs, still }) => {
  const f = useCurrentFrame();
  const h = Math.round(size * 1.8);
  const X = (i: number) => i * (w + gap) + w / 2;
  const total = 5 * w + 4 * gap;
  const a1 = still ? 1 : ease(f, arcs, 22);
  const a2 = still ? 1 : ease(f, arcs + 12, 22);
  const dl = still ? 1 : ease(f, arcs + 24, 14);
  const colors = [P, G, C.ink, G, P];
  return (
    <div style={{ position: 'absolute', left, top, width: total, height: AH + h }}>
      <svg width={total} height={AH + h} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
        <path d={`M ${X(0)} ${AH - 6} C ${X(0)} 0 ${X(4)} 0 ${X(4)} ${AH - 6}`} fill="none" stroke={P} strokeWidth={9} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - a1} />
        <path d={`M ${X(1)} ${AH - 6} C ${X(1)} ${AH * 0.4} ${X(3)} ${AH * 0.4} ${X(3)} ${AH - 6}`} fill="none" stroke={G} strokeWidth={9} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - a2} />
        <line x1={X(2)} y1={AH * 0.12} x2={X(2)} y2={AH + h + 14} stroke={C.ink} strokeWidth={5} strokeDasharray="14 12" opacity={dl * 0.7} />
      </svg>
      {vals.map((v, i) => {
        const s = still ? { opacity: 1, transform: 'none' } : fadeUp(f, starts[i], 10);
        return (
          <div key={i} style={{ position: 'absolute', left: i * (w + gap), top: AH, width: w, height: h, display: 'flex', alignItems: 'center', justifyContent: 'center', background: C.card, borderRadius: 20, border: `6px solid ${(still || f >= arcs) ? colors[i] : C.line}`, fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', ...s }}>
            <Tex tex={v} size={size} />
          </div>
        );
      })}
    </div>
  );
};

/** Equation made of separate term pieces that light up as the voice reads them. */
const TermEq: React.FC<{ y: number; terms: string[]; size: number; lit: [number, number][]; x?: number; cx?: number }> = ({ y, terms, size, lit, cx = 960 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: cx, top: y, transform: 'translateX(-50%)', display: 'flex', gap: 14, whiteSpace: 'nowrap' }}>
      {terms.map((t, i) => {
        const l = lit[i] ? ease(f, lit[i][0], 6) * (1 - ease(f, lit[i][1], 10)) : 0;
        return (
          <span key={i} style={{ background: `rgba(12,194,129,${0.2 * l})`, borderRadius: 14, padding: '0 10px' }}>
            <Tex tex={t} size={size} />
          </span>
        );
      })}
    </div>
  );
};

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const slam = at(scene, 0, 0.12);
  const s = pop(f, slam, fps);
  const strike = ease(f, at(scene, 0, 0.62), 14);
  const dots = range(4);
  const X = (i: number) => 230 + i * 210;
  const DY = 690;
  const br = ease(f, at(scene, 1, 0.55), 20);
  return (
    <>
      <div style={{ position: 'absolute', left: 960, top: 95, transform: 'translateX(-50%)', whiteSpace: 'nowrap' }}>
        <Tex tex={EQ} size={84} />
      </div>
      <div style={{ position: 'absolute', left: 960, top: 200, transform: 'translateX(-50%)', whiteSpace: 'nowrap' }}>
        <Tex tex={SUM} size={88} />
      </div>
      {s > 0 && (
        <div style={{ position: 'absolute', left: 1420, top: 260, transform: `scale(${s}) rotate(${(1 - s) * -8}deg)`, background: C.card, border: `7px solid ${R}`, borderRadius: 30, padding: '16px 46px', boxShadow: '0 10px 34px rgba(239,67,67,0.22)' }}>
          <Tex tex={T`\dfrac{5}{12}\,?`} size={110} color={R} />
          <svg width={420} height={220} style={{ position: 'absolute', left: -20, top: -20 }}>
            <path d="M 20 20 L 400 200" stroke={R} strokeWidth={14} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - strike} />
          </svg>
        </div>
      )}
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        {[0, 1].map((k) => (
          <path key={k} d={`M ${X(2 * k)} ${DY - 60} Q ${(X(2 * k) + X(2 * k + 1)) / 2} ${DY - 150} ${X(2 * k + 1)} ${DY - 60}`} fill="none" stroke={C.muted} strokeWidth={7} strokeLinecap="round" strokeDasharray="4 14" pathLength={1} strokeDashoffset={0} opacity={br} />
        ))}
        {dots.map((i) => (
          <circle key={i} cx={X(i)} cy={DY} r={20} fill={C.ink} opacity={ease(f, at(scene, 1, 0.05 + i * 0.1), 8)} />
        ))}
      </svg>
      {dots.map((i) => (
        <div key={i} style={{ position: 'absolute', left: X(i) - 60, top: DY + 30, width: 120, textAlign: 'center', opacity: ease(f, at(scene, 1, 0.05 + i * 0.1), 8) }}>
          <Tex tex={`r_${i + 1}`} size={60} />
        </div>
      ))}
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const lit = (i: number, a: number, b: number): [number, number] => [at(scene, i, a), at(scene, i, a) + 36 + (b - a) * 0];
  return (
    <>
      <div style={{ position: 'absolute', left: 960, top: 340, transform: 'translateX(-50%)', textAlign: 'center', opacity: ease(f, 6, 10) * (1 - ease(f, at(scene, 1, 0.1), 10)) }}>
        <div style={{ fontFamily: PACIFICO, fontSize: 130, color: P }}>Vantee</div>
        <div style={{ fontSize: 44, fontWeight: 700, color: C.muted, marginTop: -6 }}>your math tutor</div>
      </div>
      <TermEq
        y={120}
        size={84}
        terms={['x^4', '-10x^3', '+26x^2', '-10x', '+1', '=0']}
        lit={[lit(1, 0.32, 0), lit(1, 0.52, 0), lit(1, 0.75, 0), lit(2, 0.0, 0), lit(2, 0.38, 0), lit(2, 0.72, 0)]}
      />
      <div style={{ position: 'absolute', left: 960, top: 245, transform: 'translateX(-50%)', whiteSpace: 'nowrap' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 24, ...fadeUp(f, at(scene, 3, 0)) }}>
          <span style={{ fontSize: 58, fontWeight: 800 }}>4 real roots:</span>
          <Tex tex={T`r_1,\ r_2,\ r_3,\ r_4`} size={64} />
        </div>
      </div>
      <E x={960} center y={335} tex={SUM} start={at(scene, 3, 0.42)} size={76} />
      <ChoiceRow cx={960} y={670} starts={[at(scene, 4, 0.15), at(scene, 4, 0.42), at(scene, 4, 0.7), at(scene, 5, 0.12), at(scene, 5, 0.55)]} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tiles = range(4);
  const dimAt = at(scene, 1, 0);
  const W = 1120;
  const cx = 960 - W / 2 + 0;
  void cx;
  // tiles: 4 cards centred in a row
  const tx = (i: number) => 960 + (i - 1.5) * 330;
  return (
    <>
      {tiles.map((i) => (
        <Tile key={i} x={tx(i) - 10} y={200} tex={T`\dfrac{r_${i + 1}}{r_${i + 1}^2+1}`} color={C.ink} start={at(scene, 0, 0.12 + i * 0.18)} w={250} h={170} size={62} op={1 - 0.55 * ease(f, dimAt, 12)} />
      ))}
      {[0, 1, 2].map((i) => (
        <div key={i} style={{ position: 'absolute', left: tx(i) + 145, top: 160, fontSize: 70, fontWeight: 900, color: C.muted, opacity: ease(f, at(scene, 0, 0.3 + i * 0.18), 8) * (1 - 0.55 * ease(f, dimAt, 12)) }}>+</div>
      ))}
      <ChipRow left={960 - 565} top={420} vals={['1', '-10', '26', '-10', '1']} w={190} gap={44} size={80} AH={190} starts={[0.3, 0.42, 0.55, 0.68, 0.8].map((t) => at(scene, 1, t))} arcs={at(scene, 2, 0.3)} />
      <Tag x={960} y={335} center start={at(scene, 2, 0.45)} color={C.violetSoft} fg={P} size={52}>palindrome!</Tag>
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <>
    <E x={110} y={130} tex={EQ} start={-20} size={64} />
    <E x={110} y={260} tex={SUM} start={-20} size={72} />
    <ChoiceRow cx={110} left y={560} starts={[-20, -20, -20, -20, -20]} size={46} />
    <Countdown scene={scene} seconds={5} x={1520} y={470} tick={TICK} />
  </>
);

// ----- solution 1: split -----
const BOX_X = 300;
const BOX_Y = 400;
const CW = 210;
const CH = 100;

const SolSplit: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const swap = at(scene, 6, 0.12);
  const clear = at(scene, 7, 0);
  const rowH = [T`x^2`, T`-ax`, T`1`];
  const colH = [T`x^2`, T`-bx`, T`1`];
  const rowH2 = [T`x^2`, col(G, T`-4x`), T`1`];
  const colH2 = [T`x^2`, col(P, T`-6x`), T`1`];
  const cells: [string, string][] = [
    [T`x^4`, T`x^4`], [T`-bx^3`, col(P, T`-6x^3`)], [T`x^2`, T`x^2`],
    [T`-ax^3`, col(G, T`-4x^3`)], [T`abx^2`, T`24x^2`], [T`-ax`, col(G, T`-4x`)],
    [T`x^2`, T`x^2`], [T`-bx`, col(P, T`-6x`)], [T`1`, T`1`],
  ];
  const lights: { cells: number[]; a: number; b: number; color: string }[] = [
    { cells: [1, 3], a: at(scene, 3, 0.08), b: at(scene, 4, 0), color: C.blue },
    { cells: [2, 4, 6], a: at(scene, 4, 0.1), b: at(scene, 5, 0), color: C.amber },
    { cells: [5, 7], a: at(scene, 6, 0.55), b: clear, color: G },
  ];
  const showBox = ease(f, at(scene, 2, 0), 12) * (1 - ease(f, clear, 10));
  const top = 0;
  void top;
  return (
    <>
      <E x={960} center y={105} tex={EQ} start={-20} size={52} out={clear} />
      <div style={{ opacity: 1 - ease(f, clear, 10) }}>
        <E x={960} center y={190} tex={T`(x^2-ax+1)(x^2-bx+1)`} start={at(scene, 1, 0.3)} size={68} />
        <Tag x={960} y={285} center start={at(scene, 1, 0.65)} out={at(scene, 2, 0)} color={C.violetSoft} fg={P} size={38}>two small palindromes</Tag>
      </div>
      {/* 3x3 box */}
      <div style={{ opacity: showBox }}>
        {[0, 1, 2].map((j) => (
          <div key={'c' + j} style={{ position: 'absolute', left: BOX_X + j * CW, top: BOX_Y - 78, width: CW, textAlign: 'center' }}>
            <Tex tex={f >= swap ? colH2[j] : colH[j]} size={50} />
          </div>
        ))}
        {[0, 1, 2].map((i) => (
          <div key={'r' + i} style={{ position: 'absolute', left: BOX_X - 150, top: BOX_Y + i * CH + 8, width: 140, textAlign: 'center' }}>
            <Tex tex={f >= swap ? rowH2[i] : rowH[i]} size={50} />
          </div>
        ))}
        {cells.map((c, k) => {
          const i = Math.floor(k / 3);
          const j = k % 3;
          const lit = lights.find((L) => L.cells.includes(k));
          const lv = lit ? ease(f, lit.a, 8) * (1 - ease(f, lit.b, 10)) : 0;
          const s = fadeUp(f, at(scene, 2, 0.35) + k * 5, 10);
          return (
            <div key={k} style={{ position: 'absolute', left: BOX_X + j * CW, top: BOX_Y + i * CH, width: CW, height: CH, display: 'flex', alignItems: 'center', justifyContent: 'center', background: lit && lv > 0 ? lit.color : C.card, border: `3px solid ${C.line}`, ...s, opacity: s.opacity }}>
              <div style={{ opacity: lit && lv > 0 ? 1 : 1 }}>
                <Tex tex={lit && lv > 0.4 ? `{\\color{#fff}${f >= swap ? c[1].replace(/\\color\{[^}]*\}/g, '') : c[0]}}` : f >= swap ? c[1] : c[0]} size={50} />
              </div>
            </div>
          );
        })}
      </div>
      {/* right column */}
      <div style={{ opacity: 1 - ease(f, clear, 10) }}>
        <E x={1130} y={330} tex={T`-(a+b)x^3=-10x^3`} start={at(scene, 3, 0.35)} size={52} color={C.blue} />
        <E x={1130} y={400} tex={T`a+b=10`} start={at(scene, 3, 0.7)} size={60} />
        <E x={1130} y={480} tex={T`(1+ab+1)x^2=26x^2`} start={at(scene, 4, 0.35)} size={52} color={C.amber} />
        <E x={1130} y={550} tex={T`ab+2=26`} start={at(scene, 4, 0.7)} size={60} />
        <E x={1130} y={620} tex={T`ab=24`} start={at(scene, 5, 0.12)} size={60} />
        <E x={1130} y={690} tex={T`?+?=10,\quad ?\times ?=24`} start={at(scene, 5, 0.5)} size={52} color={C.muted} out={swap} />
        <Tag x={1500} y={690} center start={swap} color={C.violetSoft} fg={P} size={64} out={clear}>4 and 6!</Tag>
        <E x={BOX_X} y={705} tex={T`-4x-6x=-10x`} start={at(scene, 6, 0.6)} size={56} />
        <CheckMark x={BOX_X + 580} y={722} start={at(scene, 6, 0.8)} out={clear} />
      </div>
      {/* factorisation */}
      <E x={560} center y={300} tex={T`(x^2-4x+1)`} start={at(scene, 7, 0.32)} size={78} color={G} />
      <E x={1240} center y={300} tex={T`(x^2-6x+1)`} start={at(scene, 7, 0.65)} size={78} color={P} />
      <E x={1560} y={300} tex={T`=0`} start={at(scene, 7, 0.65)} size={78} />
      <E x={560} center y={520} tex={T`16-4=12>0`} start={at(scene, 8, 0.12)} size={64} color={G} />
      <E x={1240} center y={520} tex={T`36-4=32>0`} start={at(scene, 8, 0.4)} size={64} color={P} />
      <Tag x={560} y={660} center start={at(scene, 8, 0.65)} color={G} fg="#fff" size={44}>2 real roots</Tag>
      <Tag x={1240} y={660} center start={at(scene, 8, 0.75)} color={P} fg="#fff" size={44}>2 real roots</Tag>
      <Tag x={560} y={440} center start={at(scene, 8, 0.05)} size={34} fg={C.muted}>discriminant</Tag>
      <Tag x={1240} y={440} center start={at(scene, 8, 0.33)} size={34} fg={C.muted}>discriminant</Tag>
    </>
  );
};

// ----- solution 1: the fraction -----
const SolFraction: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const clear = at(scene, 5, 0);
  const t0 = at(scene, 1, 0.38);
  const mv = ease(f, t0, 22);
  const mvO = ease(f, t0, 4) * (1 - ease(f, t0 + 44, 6));
  const dest = ease(f, t0 + 18, 10);
  const slot = (x: number, w: number, y: number, tex: string, o: number, color = C.ink) => (
    <div style={{ position: 'absolute', left: x, top: y, width: w, textAlign: 'center', whiteSpace: 'nowrap', opacity: o }}>
      <Tex tex={tex} size={64} color={color} />
    </div>
  );
  const L0 = 130;
  const fo = 1 - ease(f, clear, 10);
  const o0 = vis(f, 0);
  const o1 = vis(f, at(scene, 1, 0.1));
  // row 0 slots: r^2 (110) | -4r (150) | +1 (120) | =0 (130); row 1: r^2 (110) | +1 (120) | = (70) | 4r (130)
  const tsx = L0 + 110 + 75;
  const tdx = L0 + 110 + 120 + 70 + 65;
  const mx = tsx + (tdx - tsx) * mv - 75;
  const my = 150 + (255 - 150) * mv;
  const frac1 = f < at(scene, 2, 0.35) ? T`\dfrac{r}{r^2+1}` : T`\dfrac{r}{\boxed{r^2+1}}`;
  return (
    <div>
      <div style={{ opacity: fo }}>
        <div style={{ opacity: o0 }}>
          {slot(L0, 110, 150, 'r^2', 1)}
          {slot(L0 + 110, 150, 150, T`-4r`, 1 - 0.6 * ease(f, t0, 10), G)}
          {slot(L0 + 260, 120, 150, '+1', 1)}
          {slot(L0 + 380, 130, 150, '=0', 1)}
        </div>
        <div style={{ opacity: o1 }}>
          {slot(L0, 110, 255, 'r^2', 1)}
          {slot(L0 + 110, 120, 255, '+1', 1)}
          {slot(L0 + 230, 70, 255, '=', 1)}
          {slot(L0 + 300, 130, 255, T`4r`, dest, G)}
        </div>
        <div style={{ position: 'absolute', left: mx, top: my, width: 150, textAlign: 'center', whiteSpace: 'nowrap', opacity: mvO }}>
          <Tex tex={mv < 0.5 ? T`-4r` : T`4r`} size={64} color={G} />
        </div>
        <E x={L0} y={385} tex={frac1} start={at(scene, 2, 0.1)} size={72} />
        <E x={L0 + 330} y={385} tex={T`=\dfrac{r}{4r}`} start={at(scene, 2, 0.62)} size={72} out={at(scene, 3, 0.05)} color={G} />
        <E x={L0 + 330} y={385} tex={T`=\dfrac{\cancel{r}}{4\cancel{r}}`} start={at(scene, 3, 0.05)} size={72} color={G} />
        <E x={L0 + 620} y={385} tex={T`=\dfrac{1}{4}`} start={at(scene, 3, 0.5)} size={84} color={G} />
        <Tag x={L0} y={640} start={at(scene, 3, 0.6)} color={G} fg="#fff" size={40}>each green root</Tag>
        {/* purple side */}
        <E x={1100} y={150} tex={T`r^2-6r+1=0`} start={at(scene, 4, 0.0)} size={64} color={P} />
        <E x={1100} y={255} tex={T`r^2+1=6r`} start={at(scene, 4, 0.3)} size={64} color={P} />
        <E x={1100} y={385} tex={T`\dfrac{r}{r^2+1}=\dfrac{r}{6r}=\dfrac{1}{6}`} start={at(scene, 4, 0.55)} size={64} color={P} />
        <Tag x={1100} y={640} start={at(scene, 4, 0.75)} color={P} fg="#fff" size={40}>each purple root</Tag>
      </div>
      {[0, 1, 2, 3].map((i) => (
        <Tile key={i} x={690 + i * 180} y={250} tex={i < 2 ? T`\dfrac{1}{4}` : T`\dfrac{1}{6}`} color={i < 2 ? G : P} start={at(scene, 5, 0.05 + i * 0.22)} />
      ))}
      <E x={960} center y={380} tex={T`\dfrac{1}{4}\cdot 2+\dfrac{1}{6}\cdot 2`} start={at(scene, 6, 0.12)} size={68} />
      <E x={960} center y={580} tex={T`=\dfrac{1}{2}+\dfrac{1}{3}=\dfrac{5}{6}`} start={at(scene, 6, 0.4)} size={76} />
      <Badge x={1640} y={250} start={at(scene, 6, 0.9)}>
        <span>E</span>
        <Tex tex={T`\dfrac{5}{6}`} size={100} color="#fff" />
      </Badge>
    </div>
  );
};

// ----- solution 2 -----
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const A = at(scene, 4, 0);
  const B8 = at(scene, 8, 0);
  const C10 = at(scene, 10, 0);
  const C11 = at(scene, 11, 0);
  const C12 = at(scene, 12, 0);
  const fA = 1 - ease(f, A, 10);
  const fB = 1 - ease(f, B8, 10);
  const fB2 = 1 - ease(f, C10, 10);
  // number line
  const X = (u: number) => 160 + u * (1600 / 6);
  const Y = 560;
  const gr = 2 - Math.sqrt(3);
  const pr = 3 - 2 * Math.sqrt(2);
  const pts = [
    { x: X(pr), c: P, l: 'r', above: false, dx: 0, dy: 112, t: 0.0 },
    { x: X(gr), c: G, l: 'r', above: true, dx: -26, t: 0.1 },
    { x: X(1 / gr), c: G, l: '1/r', above: true, dx: 46, t: 0.2 },
    { x: X(1 / pr), c: P, l: '1/r', above: false, dx: 46, t: 0.3 },
  ];
  const nl = ease(f, C10, 14) * (1 - ease(f, C12, 12));
  const arcG = ease(f, at(scene, 10, 0.5), 22);
  const arcP = ease(f, at(scene, 10, 0.68), 22);
  const ellipse = (x1: number, x2: number, ry: number, up: boolean) => `M ${x1} ${Y} A ${(x2 - x1) / 2} ${ry} 0 0 ${up ? 1 : 0} ${x2} ${Y}`;
  return (
    <>
      {/* A: the fraction becomes 1/u */}
      <div style={{ opacity: fA }}>
        <Tag x={960} y={150} center start={at(scene, 0, 0.25)} color={C.violetSoft} fg={P} size={50}>made for palindrome polynomials</Tag>
        <E x={110} y={300} tex={T`\dfrac{r}{r^2+1}`} start={at(scene, 1, 0.05)} size={90} />
        <Tag x={440} y={300} start={at(scene, 1, 0.45)} color={C.blue} fg="#fff" size={44}>÷ r</Tag>
        <Tag x={440} y={410} start={at(scene, 1, 0.6)} color={C.blue} fg="#fff" size={44}>÷ r</Tag>
        <E x={560} y={300} tex={T`=\dfrac{1}{r+\dfrac{1}{r}}`} start={at(scene, 2, 0.35)} size={90} out={at(scene, 3, 0)} />
        <E x={560} y={300} tex={T`=\dfrac{1}{\boxed{r+\dfrac{1}{r}}}`} start={at(scene, 3, 0)} size={90} color={C.ink} />
        <E x={110} y={600} tex={T`u=r+\dfrac{1}{r}`} start={at(scene, 3, 0.2)} size={64} color={C.amber} />
        <E x={1260} y={300} tex={T`=\dfrac{1}{u}`} start={at(scene, 3, 0.6)} size={90} />
      </div>
      {/* B: the equation in u */}
      <div style={{ opacity: fB }}>
        <E x={960} center y={100} tex={EQ} start={at(scene, 4, 0.0)} size={52} />
        <Tag x={1480} y={104} start={at(scene, 4, 0.25)} color={C.blue} fg="#fff" size={44}>÷ x²</Tag>
        <Tag x={960} y={195} center start={at(scene, 4, 0.55)} out={at(scene, 5, 0)} size={38} fg={C.muted}>x = 0 is not a root</Tag>
        <E x={960} center y={270} tex={T`x^2-10x+26-\dfrac{10}{x}+\dfrac{1}{x^2}=0`} start={at(scene, 5, 0.1)} size={60} out={at(scene, 5, 0.5)} />
        <E x={960} center y={270} tex={T`x^2+\dfrac{1}{x^2}-10\left(x+\dfrac{1}{x}\right)+26=0`} start={at(scene, 5, 0.5)} size={60} out={at(scene, 6, 0)} />
        <E x={960} center y={235} tex={T`u=x+\dfrac{1}{x}`} start={at(scene, 6, 0.0)} size={56} color={C.amber} />
        <E x={960} center y={400} tex={T`u^2=x^2+2+\dfrac{1}{x^2}`} start={at(scene, 6, 0.3)} size={64} />
        <E x={1560} center y={440} tex={T`2=2\cdot x\cdot\dfrac{1}{x}`} start={at(scene, 6, 0.65)} size={60} color={C.ink} />
        <E x={960} center y={590} tex={T`x^2+\dfrac{1}{x^2}=u^2-2`} start={at(scene, 7, 0.3)} size={68} color={C.blue} />
      </div>
      <div style={{ opacity: fB2 }}>
        <E x={960} center y={170} tex={T`(u^2-2)-10u+26=0`} start={at(scene, 8, 0.3)} size={72} />
        <E x={960} center y={310} tex={T`u^2-10u+24=0`} start={at(scene, 8, 0.65)} size={72} />
        <E x={960} center y={450} tex={T`(u-4)(u-6)=0`} start={at(scene, 9, 0.15)} size={72} />
        <E x={640} center y={600} tex={T`u=4`} start={at(scene, 9, 0.6)} size={84} color={G} />
        <E x={1280} center y={600} tex={T`u=6`} start={at(scene, 9, 0.75)} size={84} color={P} />
      </div>
      {/* C: the aha */}
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: nl }}>
        <line x1={X(0)} y1={Y} x2={X(6)} y2={Y} stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
        {range(7).map((k) => (
          <line key={k} x1={X(k)} y1={Y - 14} x2={X(k)} y2={Y + 14} stroke={C.ink} strokeWidth={5} />
        ))}
        <text x={X(0)} y={Y + 62} fontSize={48} fontWeight={900} textAnchor="middle" fill={C.muted}>0</text>
        <path d={ellipse(pts[1].x, pts[2].x, 230, true)} fill="none" stroke={G} strokeWidth={9} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - arcG} />
        <path d={ellipse(pts[0].x, pts[3].x, 190, false)} fill="none" stroke={P} strokeWidth={9} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - arcP} />
        {pts.map((p, i) => {
          const o = ease(f, at(scene, 10, p.t), 8);
          return (
            <g key={i} opacity={o}>
              <circle cx={p.x} cy={Y} r={15} fill={p.c} stroke="#fff" strokeWidth={4} />
              <text x={p.x + p.dx} y={p.above ? Y - 40 : Y + (p.dy ?? 66)} fontSize={52} fontWeight={900} textAnchor="middle" fill={p.c}>{p.l}</text>
            </g>
          );
        })}
        <text x={(pts[1].x + pts[2].x) / 2} y={Y - 140} fontSize={64} fontWeight={900} textAnchor="middle" fill={G} opacity={arcG}>u = 4</text>
        <text x={(pts[0].x + pts[3].x) / 2} y={Y + 130} fontSize={64} fontWeight={900} textAnchor="middle" fill={P} opacity={arcP}>u = 6</text>
      </svg>
      <E x={300} y={140} tex={T`r\cdot\dfrac{1}{r}=1`} start={at(scene, 10, 0.5)} size={56} out={C11} />
      <E x={1080} y={140} tex={T`\dfrac{1}{r}+r=r+\dfrac{1}{r}`} start={at(scene, 10, 0.75)} size={56} out={C11} />
      <Tag x={1700} y={140} center start={at(scene, 10, 0.85)} color={C.amber} fg="#fff" size={44} out={C11}>same u</Tag>
      <E x={960} center y={110} tex={T`2\cdot\dfrac{1}{4}+2\cdot\dfrac{1}{6}=\dfrac{5}{6}`} start={at(scene, 11, 0.3)} size={76} out={C12} />
      <CheckMark x={1500} y={150} start={at(scene, 11, 0.85)} out={C12} />
      <div style={{ position: 'absolute', left: 130, top: 300, width: 780, ...fadeUp(f, at(scene, 12, 0.08)), background: C.card, borderRadius: 28, padding: '30px 36px', textAlign: 'center', boxShadow: '0 6px 24px rgba(30,40,80,0.1)', border: `6px solid ${G}` }}>
        <div style={{ fontSize: 56, fontWeight: 900, color: G }}>Split</div>
        <div style={{ fontSize: 46, fontWeight: 700 }}>friendly numbers</div>
      </div>
      <div style={{ position: 'absolute', left: 1010, top: 300, width: 780, ...fadeUp(f, at(scene, 12, 0.5)), background: C.card, borderRadius: 28, padding: '30px 36px', textAlign: 'center', boxShadow: '0 6px 24px rgba(30,40,80,0.1)', border: `6px solid ${P}` }}>
        <div style={{ fontSize: 56, fontWeight: 900, color: P }}>u = x + 1/x</div>
        <div style={{ fontSize: 44, fontWeight: 700 }}>any palindrome of degree 4</div>
      </div>
    </>
  );
};

// ----- traps -----
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cardAt = [at(scene, 0, 0.35), at(scene, 2, 0.1), at(scene, 3, 0.1), at(scene, 4, 0.1)];
  const cardEnd = [at(scene, 2, 0), at(scene, 3, 0), at(scene, 4, 0), at(scene, 5, 0)];
  const cards: { letter: string; tex: string }[] = [
    { letter: 'B', tex: T`\dfrac{1}{4}+\dfrac{1}{6}=\dfrac{5}{12}` },
    { letter: 'C', tex: T`2\cdot\dfrac{1}{4}=\dfrac{1}{2}` },
    { letter: 'A', tex: T`2\cdot\dfrac{1}{6}=\dfrac{1}{3}` },
    { letter: 'D', tex: T`4\cdot\dfrac{1}{6}=\dfrac{2}{3}` },
  ];
  // tile state: [green1, green2, purple1, purple2] opacity + dashed/purple override
  const t2 = at(scene, 0, 0.7); // second pair slides in (line 1 starts at 230)
  const second = ease(f, at(scene, 1, 0.1), 16);
  const L2 = f >= at(scene, 2, 0) && f < at(scene, 3, 0);
  const L3 = f >= at(scene, 3, 0) && f < at(scene, 4, 0);
  const L4 = f >= at(scene, 4, 0) && f < at(scene, 5, 0);
  const L5 = f >= at(scene, 5, 0);
  void t2;
  const tile = (i: number) => {
    const green = i < 2;
    const firstOfPair = i % 2 === 0;
    let op = 1;
    let color = green ? G : P;
    let dashed = false;
    if (f < at(scene, 2, 0)) op = firstOfPair ? 1 : second;
    if (L2) op = green ? 1 : 0.2;
    if (L3) op = green ? 0.2 : 1;
    if (L4) { color = P; dashed = true; op = 1; }
    if (L5) { op = 1; }
    return { op, color, dashed };
  };
  return (
    <>
      {cards.map((c, i) => {
        const o = vis(f, cardAt[i], cardEnd[i]);
        if (o <= 0) return null;
        return (
          <div key={i} style={{ position: 'absolute', left: 960, top: 150, transform: `translateX(-50%) translateY(${(1 - o) * 24}px)`, opacity: o, background: C.card, border: `6px solid ${R}`, borderRadius: 30, padding: '18px 48px', display: 'flex', alignItems: 'center', gap: 34, boxShadow: '0 8px 28px rgba(239,67,67,0.16)', whiteSpace: 'nowrap' }}>
            <span style={{ fontSize: 64, fontWeight: 900, color: R }}>{c.letter}</span>
            <Tex tex={c.tex} size={84} />
            <svg width={64} height={64} viewBox="0 0 54 54"><circle cx={27} cy={27} r={27} fill={R} /><path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} strokeLinecap="round" /></svg>
          </div>
        );
      })}
      <Tag x={960} y={710} center start={at(scene, 1, 0.3)} out={at(scene, 2, 0)} color={C.violetSoft} fg={P} size={46}>each u counts twice</Tag>
      {[0, 1, 2, 3].map((i) => {
        const st = tile(i);
        const green = i < 2;
        const startF = i === 0 ? -20 : i === 2 ? -20 : at(scene, 1, 0.1);
        const tx = i === 0 ? 700 : i === 1 ? 880 : i === 2 ? 1060 : 1240;
        // order: green1, green2, purple1, purple2
        const pos = [700, 880, 1060, 1240][i];
        void tx;
        return <Tile key={i} x={pos} y={570} tex={(green && !st.dashed) ? T`\dfrac{1}{4}` : T`\dfrac{1}{6}`} color={st.color} start={startF} op={st.op} dashed={st.dashed} />;
      })}
      <Tag x={960} y={710} center start={at(scene, 5, 0.2)} color={C.card} fg={C.ink} size={44}>2 roots with u = 4, 2 roots with u = 6</Tag>
    </>
  );
};

// ----- variant -----
const Variant: SceneComponent = ({ scene }) => {
  const lit = (i: number, a: number): [number, number] => [at(scene, i, a), at(scene, i, a) + 36];
  return (
    <>
      <TermEq y={100} size={84} terms={['x^4', '-8x^3', '+17x^2', '-8x', '+1', '=0']} lit={[lit(0, 0.1), lit(0, 0.34), lit(0, 0.62), lit(1, 0.0), lit(1, 0.22), lit(1, 0.4)]} />
      <Tag x={960} y={225} center start={at(scene, 1, 0.45)} color={C.card} size={48}>4 real roots</Tag>
      <E x={960} center y={330} tex={T`\displaystyle\sum\dfrac{r}{r^2+1}=\,?`} start={at(scene, 2, 0.25)} size={76} />
      <ChipRow left={960 - 440} top={560} vals={['1', '-8', '17', '-8', '1']} w={150} gap={34} size={64} AH={140} starts={[0.1, 0.2, 0.3, 0.4, 0.5].map((t) => at(scene, 1, t))} arcs={at(scene, 2, 0.5)} />
    </>
  );
};

const Try2: SceneComponent = ({ scene }) => (
  <>
    <E x={110} y={190} tex={T`x^4-8x^3+17x^2-8x+1=0`} start={-20} size={64} />
    <E x={110} y={340} tex={T`\displaystyle\sum\dfrac{r}{r^2+1}=\,?`} start={-20} size={80} />
    <Countdown scene={scene} seconds={5} x={1520} y={470} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const clear = at(scene, 3, 0);
  const fo = 1 - ease(f, clear, 10);
  return (
    <>
      <div style={{ opacity: fo }}>
        <E x={960} center y={105} tex={T`x^4-8x^3+17x^2-8x+1=0`} start={-20} size={56} />
        <Tag x={1480} y={112} start={at(scene, 0, 0.1)} color={C.blue} fg="#fff" size={44}>÷ x²</Tag>
        <E x={960} center y={190} tex={T`u=x+\dfrac{1}{x}`} start={at(scene, 0, 0.45)} size={56} color={C.amber} />
        <E x={960} center y={340} tex={T`(u^2-2)-8u+17=0`} start={at(scene, 1, 0.25)} size={64} />
        <E x={960} center y={440} tex={T`u^2-8u+15=0`} start={at(scene, 1, 0.6)} size={64} />
        <E x={960} center y={540} tex={T`(u-3)(u-5)=0`} start={at(scene, 2, 0.15)} size={64} />
        <E x={640} center y={650} tex={T`u=3`} start={at(scene, 2, 0.6)} size={72} color={G} />
        <E x={1280} center y={650} tex={T`u=5`} start={at(scene, 2, 0.75)} size={72} color={P} />
      </div>
      <E x={960} center y={170} tex={T`2\cdot\dfrac{1}{3}+2\cdot\dfrac{1}{5}=\dfrac{2}{3}+\dfrac{2}{5}`} start={at(scene, 3, 0.35)} size={80} />
      <E x={960} center y={450} tex={T`\dfrac{10}{15}+\dfrac{6}{15}=\dfrac{16}{15}`} start={at(scene, 4, 0.2)} size={92} />
      <Badge x={1660} y={560} start={at(scene, 4, 0.92)}>
        <Tex tex={T`\dfrac{16}{15}`} size={100} color="#fff" />
      </Badge>
    </>
  );
};

// ----- recap -----
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const X1 = 560;
  const X2 = 1360;
  const o1 = ease(f, at(scene, 1, 0.1), 12);
  const arc = ease(f, at(scene, 1, 0.3), 24);
  return (
    <>
      <div style={{ position: 'absolute', left: 960, top: 95, transform: 'translateX(-50%)', width: 1300 }}>
        <div style={{ ...fadeUp(f, at(scene, 0, 0.05)), opacity: ease(f, at(scene, 0, 0.05), 12) * (1 - 0.35 * ease(f, at(scene, 1, 0), 10)), background: C.card, borderRadius: 32, padding: '28px 44px', textAlign: 'center', boxShadow: '0 8px 28px rgba(30,40,80,0.1)', border: `6px solid ${P}` }}>
          <div style={{ fontSize: 58, fontWeight: 900, color: P }}>Palindrome coefficients?</div>
          <div style={{ fontSize: 52, fontWeight: 800, marginTop: 10 }}>Divide by x², let u = x + 1/x</div>
        </div>
      </div>
      <E x={960} center y={345} tex={T`\dfrac{r}{r^2+1}=\dfrac{1}{u}`} start={at(scene, 0, 0.55)} size={80} />
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        <line x1={X1 - 160} y1={720} x2={X2 + 160} y2={720} stroke={C.ink} strokeWidth={6} strokeLinecap="round" opacity={o1} />
        <path d={`M ${X1} 720 A ${(X2 - X1) / 2} 100 0 0 1 ${X2} 720`} fill="none" stroke={G} strokeWidth={9} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - arc} />
        <circle cx={X1} cy={720} r={15} fill={G} opacity={o1} />
        <circle cx={X2} cy={720} r={15} fill={G} opacity={o1} />
        <text x={X1} y={790} fontSize={52} fontWeight={900} textAnchor="middle" fill={G} opacity={o1}>r</text>
        <text x={X2 + 50} y={790} fontSize={52} fontWeight={900} textAnchor="middle" fill={G} opacity={o1}>1/r</text>
        <text x={(X1 + X2) / 2} y={595} fontSize={56} fontWeight={900} textAnchor="middle" fill={G} opacity={arc}>same u: count it twice</text>
      </svg>
      <SignOff start={at(scene, 2, 0.1)} text="You have got this!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-split': SolSplit,
  'sol1-fraction': SolFraction,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the trap + the mirror coefficients, never the answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Think It\u2019s', <span style={{ color: R }}>5/12?</span>]}>
    <div style={{ width: 676, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 36 }}>
      <div style={{ position: 'relative', width: 670, height: 120 + 86 }}>
        <ChipRow left={0} top={0} vals={['1', '-10', '26', '-10', '1']} w={126} gap={10} size={44} AH={120} starts={[0, 0, 0, 0, 0]} arcs={0} still />
      </div>
      <Tex tex={T`\displaystyle\sum\dfrac{r}{r^2+1}=\,?`} size={56} />
    </div>
  </ThumbFrame>
);

export type { Scene };
