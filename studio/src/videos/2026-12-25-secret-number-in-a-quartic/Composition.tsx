import { Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-25-secret-number-in-a-quartic';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const G = C.primary; // first bracket x^2+x-4
const P = C.violet; // second bracket x^2-x-5
const O = C.amber; // the secret number
const R = C.red; // traps
const OK = C.green;
const EQ = T`x^4-10x^2-x+20=0`;
const VEQ = T`x^4-18x^2+x+72=0`;
const col = (c: string, s: string) => T`{\color{${c}}${s}}`;
const FA = T`\dfrac{-1+\sqrt{17}}2`;
const FD = T`\dfrac{1+\sqrt{21}}2`;
const CHOICES = [FA, T`\dfrac{1+\sqrt{13}}2`, T`\dfrac{1+\sqrt{17}}2`, FD, T`\dfrac{1+\sqrt{29}}2`];
const clampU = (v: number) => Math.max(0, Math.min(1, v));

// ---------- building blocks ----------

const E: React.FC<{ x: number; y: number; tex: string; start: number; size?: number; color?: string; out?: number; center?: boolean; dim?: number }> = ({ x, y, tex, start, size = 64, color = C.ink, out, center, dim }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10)) * (dim === undefined ? 1 : 1 - 0.65 * ease(f, dim, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: center ? 'translateX(-50%)' : undefined }}>
      <div style={{ ...s, opacity: o }}>
        <Tex tex={tex} size={size} color={color} />
      </div>
    </div>
  );
};

const Tag: React.FC<{ x: number; y: number; start: number; color?: string; fg?: string; size?: number; out?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, start, color = C.card, fg = C.ink, size = 40, out, center, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: center ? 'translateX(-50%)' : undefined }}>
      <div style={{ ...s, opacity: o, background: color, color: fg, borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', gap: 12 }}>{children}</div>
    </div>
  );
};

const Badge: React.FC<{ x: number; y: number; start: number; out?: number; children: React.ReactNode }> = ({ x, y, start, out, children }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = pop(f, start, fps);
  const o = out === undefined ? 1 : 1 - ease(f, out, 10);
  return (
    <>
      <Sequence from={start} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      {s > 0 && o > 0 && (
        <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `translate(-50%,-50%) scale(${s})`, background: OK, color: '#fff', borderRadius: 40, padding: '14px 40px', display: 'flex', alignItems: 'center', gap: 26, fontSize: 90, fontWeight: 900, boxShadow: '0 16px 40px rgba(33,196,93,0.35)', whiteSpace: 'nowrap' }}>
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
      <circle cx={27} cy={27} r={27} fill={ok ? OK : R} />
      {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
    </svg>
  );
};

/** Answer choices A..E in one neutral style, each lit when read. `wrap` = max row width (then it wraps, left-aligned). */
const ChoiceRow: React.FC<{ cx: number; y: number; starts: number[]; size?: number; left?: boolean; width?: number }> = ({ cx, y, starts, size = 56, left, width }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: cx, top: y, width, transform: left ? undefined : 'translateX(-50%)', display: 'flex', flexWrap: 'wrap', gap: 20, justifyContent: left ? 'flex-start' : 'center' }}>
      {CHOICES.map((c, i) => {
        const lit = ease(f, starts[i], 8) * (1 - ease(f, starts[i] + 40, 12));
        return (
          <div key={i} style={{ ...fadeUp(f, starts[i] - 8, 10), background: C.card, borderRadius: 18, padding: '8px 22px', fontWeight: 800, border: `5px solid ${lit > 0.5 ? C.amber : 'transparent'}`, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', display: 'flex', alignItems: 'center', whiteSpace: 'nowrap' }}>
            <span style={{ color: C.muted, fontSize: 34, marginRight: 12 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={size} />
          </div>
        );
      })}
    </div>
  );
};

/** Equation of separate pieces that light up as the voice reads them. */
const TermEq: React.FC<{ y: number; terms: string[]; size: number; lit: ([number, number] | undefined)[]; cx?: number }> = ({ y, terms, size, lit, cx = 960 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: cx, top: y, transform: 'translateX(-50%)', display: 'flex', gap: 14, whiteSpace: 'nowrap' }}>
      {terms.map((t, i) => {
        const l = lit[i] ? ease(f, lit[i][0], 6) * (1 - ease(f, lit[i][1], 10)) : 0;
        return (
          <span key={i} style={{ background: `rgba(245,159,10,${0.25 * l})`, borderRadius: 14, padding: '0 10px', display: 'inline-block' }}>
            <Tex tex={t} size={size} />
          </span>
        );
      })}
    </div>
  );
};
const EQ_TERMS = ['x^4', '-10x^2', '-x', '+20', '=0'];

const Sweep: React.FC<{ a: number; b: number; color?: string; children: React.ReactNode }> = ({ a, b, color = C.amber, children }) => {
  const f = useCurrentFrame();
  const p = clampU((f - a) / Math.max(1, b - a));
  return <span style={{ backgroundImage: `linear-gradient(${color},${color})`, backgroundSize: `${p * 100}% 14px`, backgroundPosition: '0 96%', backgroundRepeat: 'no-repeat' }}>{children}</span>;
};

const Strip: React.FC<{ eq?: string; out?: number }> = ({ eq = EQ, out }) => <E x={960} center y={28} tex={eq} start={-20} size={50} out={out} />;

const Fade: React.FC<{ out?: number; children: React.ReactNode }> = ({ out, children }) => {
  const f = useCurrentFrame();
  return <div style={{ opacity: out === undefined ? 1 : 1 - ease(f, out, 10) }}>{children}</div>;
};

// ---------- number line: x_px = 960 + 200 x ----------
const NX = (x: number) => 960 + 200 * x;
type Dot = { x: number; color: string; start: number; grey?: number; label?: string; note?: string; above?: boolean; lstart?: number; tag?: string };

const NumLine: React.FC<{ y: number; dots: Dot[]; band?: [number, number, number]; out?: number; from?: number }> = ({ y, dots, band, out, from }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (from !== undefined && f < from) return null;
  return (
    <Fade out={out}>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        {band && <rect x={NX(band[0])} y={y - 34} width={NX(band[1]) - NX(band[0])} height={68} fill={P} opacity={0.25 * ease(f, band[2], 12)} rx={8} />}
        <line x1={150} y1={y} x2={1770} y2={y} stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
        {range(9).map((i) => {
          const x = i - 4;
          return (
            <g key={i}>
              <line x1={NX(x)} y1={y - 14} x2={NX(x)} y2={y + 14} stroke={C.ink} strokeWidth={5} />
              <text x={NX(x)} y={y + 66} fontSize={48} fontWeight={800} textAnchor="middle" fill={x === 3 ? C.ink : C.muted}>{x}</text>
            </g>
          );
        })}
        <line x1={NX(3)} y1={y - 90} x2={NX(3)} y2={y + 14} stroke={C.ink} strokeWidth={5} strokeDasharray="14 10" />
        {dots.map((d, i) => {
          const s = pop(f, d.start, fps);
          const gy = d.grey === undefined ? 0 : ease(f, d.grey, 14);
          return (
            <g key={i} transform={`translate(${NX(d.x)} ${y}) scale(${s})`}>
              <circle r={20} fill={gy > 0.5 ? '#c3c8d4' : d.color} stroke="#fff" strokeWidth={6} />
            </g>
          );
        })}
      </svg>
      {dots.map((d, i) =>
        d.label ? (
          <div key={'l' + i} style={{ position: 'absolute', left: NX(d.x), top: d.above ? y - 235 : y + 100, transform: 'translateX(-50%)', textAlign: 'center', whiteSpace: 'nowrap' }}>
            <div style={fadeUp(f, d.lstart ?? d.start)}>
              <Tex tex={d.label} size={54} color={d.color} />
              {d.note && <div style={{ fontSize: 34, fontWeight: 800, color: C.muted }}>{d.note}</div>}
            </div>
          </div>
        ) : null,
      )}
    </Fade>
  );
};

// ---------- product table ----------
const TX = [290, 520, 750];
const TY = [405, 550, 695];
const HEAD_COLS = ['x^2', '-kx', 'w'];
const HEAD_ROWS = ['x^2', '+kx', '+m'];
const CELLS = [T`x^4`, T`-kx^3`, T`wx^2`, T`kx^3`, T`-k^2x^2`, T`kwx`, T`mx^2`, T`-kmx`, T`mw`];
type CellSpec = { from: number; lit?: [number, number]; strike?: number };

const Table: React.FC<{ headFrom: number; cells: CellSpec[]; slide?: number }> = ({ headFrom, cells, slide = -20 }) => {
  const f = useCurrentFrame();
  const sl = ease(f, slide, 16);
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: sl, transform: `translateX(${(1 - sl) * -90}px)` }}>
      {HEAD_COLS.map((h, j) => (
        <div key={'c' + j} style={{ position: 'absolute', left: TX[j] - 110, top: 235, width: 220, height: 90, display: 'flex', alignItems: 'center', justifyContent: 'center', ...fadeUp(f, headFrom + j * 5, 10) }}>
          <Tex tex={h} size={60} color={P} />
        </div>
      ))}
      {HEAD_ROWS.map((h, i) => (
        <div key={'r' + i} style={{ position: 'absolute', left: 20, top: TY[i] - 45, width: 130, height: 90, display: 'flex', alignItems: 'center', justifyContent: 'center', ...fadeUp(f, headFrom + i * 5, 10) }}>
          <Tex tex={h} size={60} color={G} />
        </div>
      ))}
      {cells.map((c, k) => {
        const i = Math.floor(k / 3);
        const j = k % 3;
        const lv = c.lit ? ease(f, c.lit[0], 8) * (1 - ease(f, c.lit[1], 12)) : 0;
        const s = fadeUp(f, c.from, 10);
        const st = c.strike === undefined ? 0 : ease(f, c.strike, 12);
        return (
          <div key={k} style={{ position: 'absolute', left: TX[j] - 110, top: TY[i] - 65, width: 220, height: 130, background: C.card, border: `4px solid ${lv > 0.4 ? O : C.line}`, borderRadius: 12, boxShadow: lv > 0.4 ? `0 0 0 6px ${O}44` : undefined, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            {f >= c.from && (
              <div style={{ opacity: s.opacity, transform: s.transform, position: 'relative', whiteSpace: 'nowrap' }}>
                <Tex tex={CELLS[k]} size={54} color={st > 0.5 ? C.muted : C.ink} />
                <div style={{ position: 'absolute', left: -6, top: '50%', height: 8, width: `${st * 108}%`, background: R, borderRadius: 4 }} />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const q = 1 + 0.12 * Math.sin(Math.PI * clampU((f - 12) / 40));
  const lp = (k: number) => 1 + 0.12 * Math.sin(Math.PI * clampU((f - at(scene, 1, 0.25 + k * 0.35)) / 26));
  return (
    <>
      <E x={760} center y={130} tex={EQ} start={-20} size={104} />
      <div style={{ position: 'absolute', left: 1470, top: 130, transform: `scale(${q})`, width: 120, height: 120, borderRadius: 60, background: O, color: '#fff', fontSize: 90, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>?</div>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        <line x1={150} y1={540} x2={1770} y2={540} stroke={C.ink} strokeWidth={8} strokeLinecap="round" />
        <line x1={960} y1={400} x2={960} y2={560} stroke={C.ink} strokeWidth={7} strokeDasharray="14 10" />
        <text x={960} y={630} fontSize={80} fontWeight={900} textAnchor="middle" fill={C.ink}>3</text>
        <path d="M 900 470 L 640 470 M 690 435 L 640 470 L 690 505" stroke={C.blue} strokeWidth={12} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M 1020 470 L 1280 470 M 1230 435 L 1280 470 L 1230 505" stroke={C.red} strokeWidth={12} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <div style={{ position: 'absolute', left: 520, top: 335, transform: `translateX(-50%) scale(${lp(0)})`, fontSize: 64, fontWeight: 900, color: C.blue }}>below 3?</div>
      <div style={{ position: 'absolute', left: 1400, top: 335, transform: `translateX(-50%) scale(${lp(1)})`, fontSize: 64, fontWeight: 900, color: C.red }}>above 3?</div>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const lit = (i: number, a: number): [number, number] => [at(scene, i, a), at(scene, i, a) + 36];
  return (
    <>
      <TermEq y={90} size={90} terms={EQ_TERMS} lit={[lit(0, 0.1), lit(0, 0.3), lit(0, 0.5), lit(0, 0.7), lit(0, 0.88)]} />
      <div style={{ position: 'absolute', left: 960, top: 290, transform: 'translateX(-50%)', textAlign: 'center', fontSize: 66, fontWeight: 800, whiteSpace: 'nowrap' }}>
        What is the <Sweep a={at(scene, 1, 0.3)} b={at(scene, 1, 0.5)}>largest</Sweep> <Sweep a={at(scene, 1, 0.5)} b={at(scene, 1, 0.65)} color={P}>real</Sweep> solution?
      </div>
      <ChoiceRow cx={960} y={520} width={1860} size={50} starts={[at(scene, 2, 0.15), at(scene, 2, 0.6), at(scene, 3, 0.15), at(scene, 3, 0.6), at(scene, 4, 0.2)]} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (t: number) => at(scene, 0, t);
  const arr = ease(f, a(0.3), 14);
  return (
    <>
      <E x={250} center y={235} tex={T`x=\ ?`} start={a(0.05)} size={100} />
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        <path d="M 450 290 L 580 290 M 540 255 L 580 290 L 540 325" stroke={C.ink} strokeWidth={10} fill="none" strokeLinecap="round" opacity={arr} />
      </svg>
      <E x={1120} center y={235} tex={T`x^4-10x^2-x+20`} start={a(0.45)} size={80} />
      <E x={1660} center y={235} tex={T`=0`} start={a(0.62)} size={80} color={OK} />
      <Tag x={960} y={520} center start={a(0.8)} size={60} color={C.violetSoft} fg={P}>largest x that works</Tag>
    </>
  );
};

const QCard: React.FC<{ y?: number }> = ({ y = 120 }) => (
  <>
    <E x={110} y={y} tex={EQ} start={-20} size={76} />
    <div style={{ position: 'absolute', left: 110, top: y + 120, fontSize: 52, fontWeight: 800, width: 1000 }}>What is the largest real solution?</div>
  </>
);

const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard />
    <ChoiceRow cx={110} left width={1050} y={400} starts={[-20, -20, -20, -20, -20]} size={52} />
    <Countdown scene={scene} seconds={5} x={1560} y={470} tick={TICK} />
  </>
);

// ----- solution 1 -----
const BR = (a: string, b: string) => T`{\color{${G}}(${a})}{\color{${P}}(${b})}`;

const SolSplit: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t: number) => at(scene, i, t);
  const l3 = a(3, 0);
  const cells: CellSpec[] = range(9).map((k) => ({ from: a(3, 0.15 + 0.2 * Math.floor(k / 3)), strike: k === 1 || k === 3 ? a(3, 0.88) : undefined }));
  return (
    <>
      <Strip />
      <Fade out={l3}>
        <E x={960} center y={230} tex={BR('\\ \\ \\ \\ ?\\ \\ \\ \\ ', '\\ \\ \\ \\ ?\\ \\ \\ \\ ') + '=0'} start={a(0, 0.35)} size={96} out={a(1, 0)} />
        <E x={960} center y={230} tex={BR('x^2+\\ \\ \\ ', 'x^2+\\ \\ \\ ') + '=0'} start={a(1, 0.15)} size={96} out={a(2, 0)} />
        <E x={960} center y={230} tex={BR('x^2+kx+\\ \\ \\ ', 'x^2-kx+\\ \\ \\ ') + '=0'} start={a(2, 0.2)} size={90} />
        <E x={960} center y={440} tex={T`x^2\cdot x^2=x^4`} start={a(1, 0.55)} size={76} out={a(2, 0)} />
        <E x={960} center y={440} tex={T`-kx^3+kx^3=0`} start={a(2, 0.55)} size={76} />
        <Tag x={960} y={600} center start={a(2, 0.75)} size={50} color={C.violetSoft} fg={P}>no x³ term</Tag>
      </Fade>
      <E x={1390} center y={150} tex={BR('x^2+kx+m', 'x^2-kx+w') + '=0'} start={a(3, 0.05)} size={52} />
      <Table headFrom={a(3, 0.08)} cells={cells} slide={a(3, 0.0)} />
      <Tag x={1390} y={300} center start={a(3, 0.9)} size={40} fg={R}>the two x³ cells cancel</Tag>
    </>
  );
};

const MROWS: { tex: string; y: number }[] = [
  { tex: T`mw=20`, y: 125 },
  { tex: T`kw-km=k(w-m)=-1`, y: 207 },
  { tex: T`k=1\ \text{or}\ k=-1`, y: 289 },
  { tex: T`w-m=-1\ \Rightarrow\ w=m-1`, y: 371 },
  { tex: T`m+w-k^2=-10`, y: 453 },
  { tex: T`m+w=-9`, y: 535 },
  { tex: T`m=-4,\ \ w=-5`, y: 617 },
  { tex: T`(-4)(-5)=20`, y: 699 },
];

const SolMatch: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t: number) => at(scene, i, t);
  const g = (i: number): [number, number] => [a(i, 0), a(i + 1, 0)];
  const cells: CellSpec[] = range(9).map((k) => {
    const w: Record<number, [number, number]> = { 8: g(0), 5: g(1), 7: g(1), 2: g(4), 4: g(4), 6: g(4) };
    // the corner glows again on line 6
    const lit = k === 8 && f >= a(6, 0) ? ([a(6, 0), a(6, 0) + 60] as [number, number]) : w[k];
    return { from: -20, lit, strike: k === 1 || k === 3 ? -20 : undefined };
  });
  const starts = [a(0, 0.3), a(1, 0.35), a(2, 0.3), a(3, 0.15), a(4, 0.25), a(5, 0.12), a(5, 0.65), a(6, 0.4)];
  return (
    <>
      <Strip />
      <Table headFrom={-20} cells={cells} />
      {MROWS.map((r, i) => (
        <E key={i} x={910} y={r.y} tex={r.tex} start={starts[i]} size={46} color={i === 7 || i === 6 ? G : C.ink} />
      ))}
      <Tag x={1700} y={453} start={a(4, 0.7)} size={38} fg={C.muted}>k² = 1</Tag>
      <Tag x={1340} y={289} start={a(2, 0.55)} size={38} fg={C.muted}>⇄ use k = 1</Tag>
      <E x={1400} y={625} tex={T`-4+(-5)=-9`} start={a(5, 0.85)} size={40} color={C.muted} />
      <CheckMark x={1500} y={705} start={a(6, 0.7)} />
    </>
  );
};

const SolSolve: SceneComponent = ({ scene }) => {
  const a = (i: number, t: number) => at(scene, i, t);
  return (
    <>
      <Strip />
      <E x={960} center y={130} tex={BR('x^2+x-4', 'x^2-x-5') + '=0'} start={a(0, 0.25)} size={76} />
      <E x={480} center y={270} tex={col(G, 'x^2+x-4=0')} start={a(1, 0.3)} size={64} />
      <E x={1440} center y={270} tex={col(P, 'x^2-x-5=0')} start={a(1, 0.3)} size={64} />
      <E x={960} center y={400} tex={T`x=\dfrac{-b\pm\sqrt{b^2-4c}}{2}`} start={a(2, 0.05)} size={50} color={C.muted} />
      <Tag x={1500} y={430} center start={a(2, 0.1)} size={34} fg={C.muted}>for x² + bx + c = 0</Tag>
      <E x={480} center y={560} tex={col(G, T`1^2-4(-4)=1+16=17`)} start={a(2, 0.5)} size={46} />
      <E x={480} center y={660} tex={col(G, T`x=\dfrac{-1\pm\sqrt{17}}2`)} start={a(3, 0.35)} size={64} />
      <E x={1440} center y={560} tex={col(P, T`(-1)^2-4(-5)=1+20=21`)} start={a(4, 0.35)} size={46} />
      <E x={1440} center y={660} tex={col(P, T`x=\dfrac{1\pm\sqrt{21}}2`)} start={a(5, 0.35)} size={64} />
    </>
  );
};

const SolPick: SceneComponent = ({ scene }) => {
  const a = (i: number, t: number) => at(scene, i, t);
  const dots: Dot[] = [
    { x: (-1 - Math.sqrt(17)) / 2, color: G, start: a(0, 0.25), grey: a(0, 0.75) },
    { x: (1 - Math.sqrt(21)) / 2, color: P, start: a(0, 0.4), grey: a(0, 0.75) },
    { x: (-1 + Math.sqrt(17)) / 2, color: G, start: a(0, 0.55), label: FA, lstart: a(1, 0.5), note: '≈ 1.56', above: true },
    { x: (1 + Math.sqrt(21)) / 2, color: P, start: a(0, 0.7), label: FD, lstart: a(2, 0.5), note: '≈ 2.79' },
  ];
  return (
    <>
      <Strip />
      <E x={110} y={125} tex={T`\sqrt{16}<\sqrt{17}<\sqrt{25}`} start={a(1, 0.15)} size={48} />
      <E x={110} y={215} tex={T`\dfrac{-1+\sqrt{17}}2<\dfrac42=2`} start={a(1, 0.6)} size={48} color={G} />
      <E x={1010} y={125} tex={T`\sqrt{16}<\sqrt{21}<\sqrt{25}`} start={a(2, 0.15)} size={48} />
      <E x={1010} y={215} tex={T`\dfrac{1+4}2=2\tfrac12,\ \ \dfrac{1+5}2=3`} start={a(2, 0.6)} size={48} color={P} />
      <NumLine y={570} dots={dots} band={[2.5, 3, a(2, 0.7)]} />
      <Tag x={NX(-0.6)} y={730} center start={a(3, 0.3)} size={48} color={OK} fg="#fff">✓ below 3</Tag>
      <Badge x={60} y={720} start={a(3, 0.92)}>
        <span>D</span>
        <Tex tex={FD} size={56} color="#fff" />
      </Badge>
    </>
  );
};

// ----- solution 2 -----
const SolHidden: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t: number) => at(scene, i, t);
  const sw = ease(f, a(1, 0.55), 12);
  const hi = (n: string) => col(O, n);
  const plain = T`x^4-${hi('10')}x^2-x+${hi('20')}=0`;
  return (
    <>
      <Strip />
      <E x={960} center y={135} tex={f >= a(0, 0.1) ? plain : EQ} start={-20} size={76} />
      <E x={500} center y={270} tex={T`${hi('10')}=2\cdot${hi('5')}`} start={a(0, 0.3)} size={62} />
      <E x={1420} center y={270} tex={T`${hi('20')}=${hi('5')}^2-${hi('5')}`} start={a(0, 0.6)} size={62} />
      <div style={{ opacity: 1 - sw }}>
        <E x={960} center y={390} tex={T`x^4-2\cdot${hi('5')}x^2-x+${hi('5')}^2-${hi('5')}=0`} start={a(1, 0.15)} size={64} />
      </div>
      <div style={{ opacity: sw }}>
        <E x={960} center y={390} tex={T`x^4-2${hi('a')}x^2-x+${hi('a')}^2-${hi('a')}=0`} start={a(1, 0.55)} size={64} />
      </div>
      <Tag x={1500} y={395} start={a(2, 0.3)} size={38}>x: fixed</Tag>
      <Tag x={1500} y={465} start={a(2, 0.55)} size={38} color={O} fg="#fff">a: unknown</Tag>
      <E x={960} center y={540} tex={T`${hi('a')}^2-(2x^2+1)${hi('a')}+(x^4-x)=0`} start={a(3, 0.4)} size={76} />
      <E x={960} center y={670} tex={T`-2x^2a-a=-(2x^2+1)a`} start={a(3, 0.75)} size={44} color={C.muted} />
      <Tag x={960} y={755} center start={a(4, 0.55)} size={46} color={O} fg="#fff">a = 5 is one solution</Tag>
    </>
  );
};

const SolFormula: SceneComponent = ({ scene }) => {
  const a = (i: number, t: number) => at(scene, i, t);
  const f = useCurrentFrame();
  const cx = ease(f, a(1, 0.55), 10);
  return (
    <>
      <Strip />
      <E x={600} center y={150} tex={T`{\color{${P}}(2x^2+1)}^2-4{\color{${G}}(x^4-x)}`} start={a(0, 0.3)} size={56} />
      <Tag x={380} y={232} center start={a(0, 0.5)} size={34} color={C.violetSoft} fg={P}>middle</Tag>
      <Tag x={810} y={232} center start={a(0, 0.75)} size={34} color={C.primarySoft} fg={G}>end</Tag>
      <div style={{ opacity: 1 - cx }}>
        <E x={600} center y={330} tex={T`4x^4+4x^2+1-4x^4+4x`} start={a(1, 0.1)} size={56} />
      </div>
      <div style={{ opacity: cx }}>
        <E x={600} center y={330} tex={T`\cancel{4x^4}+4x^2+1-\cancel{4x^4}+4x`} start={a(1, 0.55)} size={56} />
      </div>
      <E x={600} center y={440} tex={T`=4x^2+4x+1`} start={a(1, 0.8)} size={56} />
      <E x={600} center y={550} tex={T`=(2x+1)^2`} start={a(2, 0.1)} size={64} color={G} />
      <E x={110} y={660} tex={T`(2x+1)(2x+1)=4x^2+2x+2x+1`} start={a(2, 0.3)} size={42} color={C.muted} />
      <E x={1400} center y={200} tex={T`a=\dfrac{2x^2+1\pm(2x+1)}2`} start={a(2, 0.6)} size={60} />
      <E x={1400} center y={410} tex={T`(+)\ \dfrac{2x^2+2x+2}2=x^2+x+1`} start={a(3, 0.1)} size={52} color={G} />
      <E x={1400} center y={600} tex={T`(-)\ \dfrac{2x^2-2x}2=x^2-x`} start={a(3, 0.55)} size={52} color={P} />
    </>
  );
};

const SolBack: SceneComponent = ({ scene }) => {
  const a = (i: number, t: number) => at(scene, i, t);
  const hi = (n: string) => col(O, n);
  return (
    <>
      <Strip />
      <E x={480} center y={150} tex={col(G, T`x^2+x+1=`) + hi('5')} start={a(0, 0.5)} size={70} />
      <E x={1440} center y={150} tex={col(P, T`x^2-x=`) + hi('5')} start={a(0, 0.75)} size={70} />
      <E x={480} center y={290} tex={col(G, 'x^2+x-4=0')} start={a(1, 0.2)} size={70} />
      <E x={1440} center y={290} tex={col(P, 'x^2-x-5=0')} start={a(1, 0.3)} size={70} />
      <E x={960} center y={430} tex={BR('x^2+x-4', 'x^2-x-5') + '=0'} start={a(1, 0.5)} size={50} color={C.muted} />
      <Tag x={960} y={540} center start={a(1, 0.6)} out={a(1, 0.88)} size={44} color={OK} fg="#fff">same!</Tag>
      <Badge x={960} y={700} start={a(1, 0.92)} out={a(2, 0.05)}>
        <span>D</span>
        <Tex tex={FD} size={70} color="#fff" />
      </Badge>
      <Tag x={960} y={650} center start={a(2, 0.35)} size={50} color={C.violetSoft} fg={P}>One number builds the others? Solve for that number.</Tag>
    </>
  );
};

// ----- traps -----
const TrapCard: React.FC<{ x: number; y: number; w: number; letter: string; start: number; out?: number; children: React.ReactNode }> = ({ x, y, w, letter, start, out, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, ...s, opacity: o, background: C.card, border: `5px solid ${R}`, borderRadius: 26, padding: '14px 28px', display: 'flex', alignItems: 'center', gap: 26, boxShadow: '0 6px 22px rgba(239,67,67,0.14)' }}>
      <span style={{ fontSize: 70, fontWeight: 900, color: R, minWidth: 60 }}>{letter}</span>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>{children}</div>
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t: number) => at(scene, i, t);
  const dots: Dot[] = [
    { x: (-1 + Math.sqrt(17)) / 2, color: G, start: a(0, 0.35), label: T`\text{a solution}`, lstart: a(0, 0.45), above: true },
    { x: (1 + Math.sqrt(21)) / 2, color: P, start: a(0, 0.65), label: T`\text{larger}`, lstart: a(0, 0.7) },
  ];
  const strike = (t: number) => ease(f, t, 12);
  const X: React.FC<{ s: number }> = ({ s }) => <span style={{ fontSize: 60, fontWeight: 900, color: R, opacity: strike(s) }}>✗</span>;
  return (
    <>
      <Fade out={a(1, 0)}>
        <TrapCard x={60} y={130} w={900} letter="A" start={a(0, 0.1)}>
          <Tex tex={FA + T`\approx1.56`} size={54} />
        </TrapCard>
        <NumLine y={650} dots={dots} />
      </Fade>
      <TrapCard x={60} y={130} w={1800} letter="C" start={a(1, 0.1)} out={a(3, 0)}>
        <Tex tex={T`\dfrac{1+\sqrt{17}}2`} size={50} />
        <Tex tex={T`(x^2+x-{\color{${R}}5})(x^2-x-{\color{${R}}4})=0`} size={56} />
        <div style={{ fontSize: 40, fontWeight: 800, color: R, ...fadeUp(f, a(1, 0.5)) }}>−4 and −5 swapped into the wrong brackets</div>
      </TrapCard>
      <TrapCard x={60} y={470} w={1800} letter="" start={a(2, 0.1)} out={a(3, 0)}>
        <Tex tex={T`{\color{${R}}-4x+5x=+x}\quad\text{but the question has}\ -x`} size={52} />
        <Tex tex={T`(x^2+x-5)(x^2-x-4)=x^4-10x^2+x+20`} size={52} />
      </TrapCard>
      <TrapCard x={60} y={130} w={880} letter="B" start={a(3, 0.1)}>
        <Tex tex={T`x^2-x-3=0`} size={52} />
        <Tex tex={T`1+12=13`} size={52} />
        <Tex tex={T`\dfrac{1+\sqrt{13}}2`} size={56} />
      </TrapCard>
      <TrapCard x={980} y={130} w={880} letter="E" start={a(3, 0.5)}>
        <Tex tex={T`x^2-x-7=0`} size={52} />
        <Tex tex={T`1+28=29`} size={52} />
        <Tex tex={T`\dfrac{1+\sqrt{29}}2`} size={56} />
      </TrapCard>
      <div style={{ position: 'absolute', left: 800, top: 140, ...fadeUp(f, a(4, 0.05)) }}><X s={a(4, 0.05)} /></div>
      <div style={{ position: 'absolute', left: 1750, top: 140 }}><X s={a(4, 0.2)} /></div>
      <E x={960} center y={500} tex={T`\dfrac{-1\pm\sqrt{17}}2,\ \ \dfrac{1\pm\sqrt{21}}2`} start={a(4, 0.05)} size={52} color={C.muted} />
      <Tag x={960} y={690} center start={a(4, 0.2)} size={38} fg={C.muted}>our four solutions</Tag>
      <E x={480} center y={765} tex={T`20\div3\ \text{is not whole}`} start={a(4, 0.45)} size={46} color={R} />
      <E x={1440} center y={765} tex={T`20\div7\ \text{is not whole}`} start={a(4, 0.7)} size={46} color={R} />
    </>
  );
};

// ----- variant -----
const VarQ: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const p = 1 + 0.2 * Math.sin(Math.PI * clampU((f - at(scene, 0, 0.55)) / 24));
  return (
    <>
      <div style={{ position: 'absolute', left: 960, top: 230, transform: 'translateX(-50%)', whiteSpace: 'nowrap' }}>
        <div style={{ display: 'flex', gap: 14, ...fadeUp(f, -20) }}>
          {['x^4', '-18x^2', '+x', '+72', '=0'].map((t, i) => (
            <span key={i} style={{ display: 'inline-block', transform: i === 2 ? `scale(${p})` : undefined }}>
              <Tex tex={t} size={100} color={i === 2 ? R : C.ink} />
            </span>
          ))}
        </div>
      </div>
      <div style={{ position: 'absolute', left: 960, top: 440, transform: 'translateX(-50%)', whiteSpace: 'nowrap' }}>
        <div style={{ fontSize: 66, fontWeight: 800, ...fadeUp(f, at(scene, 1, 0.1)) }}>What is the largest real solution this time?</div>
      </div>
    </>
  );
};

const Try2: SceneComponent = ({ scene }) => (
  <>
    <E x={110} y={160} tex={VEQ} start={-20} size={76} />
    <div style={{ position: 'absolute', left: 110, top: 290, fontSize: 52, fontWeight: 800, width: 1000 }}>What is the largest real solution?</div>
    <Countdown scene={scene} seconds={5} x={1560} y={470} tick={TICK} />
  </>
);

const VarSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t: number) => at(scene, i, t);
  const hi = (n: string) => col(O, n);
  const g3 = a(3, 0);
  const g5 = a(5, 0);
  const sw = ease(f, a(2, 0.55), 12);
  const dots: Dot[] = [
    { x: (-1 + Math.sqrt(37)) / 2, color: G, start: a(5, 0.1), label: T`\dfrac{-1+\sqrt{37}}2`, note: '≈ 2.54', above: true },
    { x: (1 + Math.sqrt(33)) / 2, color: P, start: a(5, 0.25), label: T`\dfrac{1+\sqrt{33}}2`, note: '≈ 3.37' },
  ];
  return (
    <>
      <Strip eq={VEQ} />
      <Fade out={g3}>
        <E x={500} center y={140} tex={T`${hi('18')}=2\cdot${hi('9')}`} start={a(0, 0.3)} size={60} />
        <E x={1420} center y={140} tex={T`${hi('72')}=${hi('9')}^2-${hi('9')}`} start={a(0, 0.6)} size={60} />
        <E x={960} center y={250} tex={T`a^2-(2x^2+1)a+(x^4+x)=0`} start={a(1, 0.3)} size={60} />
        <E x={960} center y={360} tex={T`(2x^2+1)^2-4(x^4+x)=4x^2-4x+1=(2x-1)^2`} start={a(1, 0.65)} size={50} />
        <div style={{ opacity: 1 - sw }}>
          <E x={960} center y={480} tex={T`a=x^2+x\quad\text{or}\quad a=x^2-x+1`} start={a(2, 0.15)} size={56} />
        </div>
        <div style={{ opacity: sw }}>
          <E x={960} center y={480} tex={T`${hi('9')}=x^2+x\quad\text{or}\quad${hi('9')}=x^2-x+1`} start={a(2, 0.55)} size={56} />
        </div>
      </Fade>
      <Fade out={g5}>
        <E x={480} center y={130} tex={col(G, 'x^2+x-9=0')} start={a(3, 0.1)} size={58} />
        <E x={1440} center y={130} tex={col(P, 'x^2-x-8=0')} start={a(3, 0.1)} size={58} />
        <E x={480} center y={230} tex={T`1+36=37`} start={a(3, 0.35)} size={50} />
        <E x={1440} center y={230} tex={T`1+32=33`} start={a(3, 0.35)} size={50} />
        <E x={480} center y={320} tex={T`\dfrac{-1+\sqrt{37}}2`} start={a(3, 0.65)} size={60} color={G} />
        <E x={1440} center y={320} tex={T`\dfrac{1+\sqrt{33}}2`} start={a(3, 0.65)} size={60} color={P} />
        <E x={480} center y={500} tex={T`\sqrt{37}<7:\ \dfrac{-1+7}2=3`} start={a(4, 0.1)} size={48} />
        <E x={1440} center y={500} tex={T`\sqrt{33}>5:\ \dfrac{1+5}2=3`} start={a(4, 0.5)} size={48} />
        <E x={480} center y={640} tex={T`\text{first}<3`} start={a(4, 0.3)} size={56} color={G} />
        <E x={1440} center y={640} tex={T`\text{second}>3`} start={a(4, 0.8)} size={56} color={P} />
      </Fade>
      <NumLine y={420} dots={dots} from={a(5, 0) - 12} />
      <div style={{ opacity: ease(f, a(5, 0.05), 10) }} />
      <Badge x={960} y={780} start={a(5, 0.92)}>
        <Tex tex={T`\dfrac{1+\sqrt{33}}2`} size={80} color="#fff" />
      </Badge>
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t: number) => at(scene, i, t);
  const hi = (n: string) => col(O, n);
  const sw = ease(f, a(0, 0.6), 14);
  return (
    <>
      <div style={{ opacity: 1 - sw }}>
        <E x={960} center y={180} tex={T`10=2\cdot${hi('5')},\ \ 20=${hi('5')}^2-${hi('5')}`} start={a(0, 0.1)} size={84} />
      </div>
      <div style={{ opacity: sw }}>
        <E x={960} center y={180} tex={T`10=2${hi('a')},\ \ 20=${hi('a')}^2-${hi('a')}`} start={a(0, 0.6)} size={84} />
      </div>
      <E x={960} center y={360} tex={T`\downarrow`} start={a(0, 0.65)} size={70} color={C.muted} />
      <E x={960} center y={470} tex={T`${hi('a')}^2-(2x^2+1)${hi('a')}+(x^4-x)=0`} start={a(1, 0.1)} size={70} />
      <Tag x={960} y={640} center start={a(1, 0.45)} size={50} color={C.violetSoft} fg={P}>only a and a² → quadratic in a</Tag>
      <SignOff start={a(2, 0.1)} text="Keep exploring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-split': SolSplit,
  'sol1-match': SolMatch,
  'sol1-solve': SolSolve,
  'sol1-pick': SolPick,
  'sol2-hidden': SolHidden,
  'sol2-formula': SolFormula,
  'sol2-back': SolBack,
  traps: Traps,
  variant: VarQ,
  try2: Try2,
  'variant-sol': VarSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the equation and a bare number line with 3 marked, never the secret number, factors or roots.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Above', <span style={{ color: R }}>3?</span>]}>
    <div style={{ width: 660, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 30 }}>
      <div style={{ whiteSpace: 'nowrap' }}>
        <Tex tex={EQ} size={44} />
      </div>
      <svg width={660} height={330} viewBox="0 0 660 330">
        <line x1={10} y1={230} x2={650} y2={230} stroke={C.ink} strokeWidth={10} strokeLinecap="round" />
        <line x1={330} y1={110} x2={330} y2={250} stroke={C.ink} strokeWidth={8} strokeDasharray="16 12" />
        <text x={330} y={320} fontSize={72} fontWeight={900} textAnchor="middle" fill={C.ink}>3</text>
        <rect x={235} y={20} width={190} height={84} rx={42} fill={P} />
        <text x={330} y={79} fontSize={52} fontWeight={900} textAnchor="middle" fill="#fff">x = ?</text>
        <path d="M 225 62 L 120 62 M 150 36 L 120 62 L 150 88" stroke={P} strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M 435 62 L 540 62 M 510 36 L 540 62 L 510 88" stroke={P} strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
  </ThumbFrame>
);
