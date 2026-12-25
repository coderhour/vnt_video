import { Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-25-quartic-hidden-square';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const P = C.violet; // x² parts
const B = C.blue; // −3x parts
const O = C.amber; // last part (−1), never the error red
const G = C.primary; // p and q
const R = C.red; // traps
const EQ = T`x^4-6x^3+7x^2+6x+1=0`;
const col = (c: string, s: string) => T`{\color{${c}}${s}}`;

const vis = (f: number, start: number, out?: number) => ease(f, start, 12) * (out === undefined ? 1 : 1 - ease(f, out, 10));

// ---------- building blocks ----------

const E: React.FC<{ x: number; y: number; tex: string; start: number; size?: number; color?: string; out?: number; center?: boolean; dim?: number }> = ({ x, y, tex, start, size = 64, color = C.ink, out, center, dim }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10)) * (dim === undefined ? 1 : 1 - 0.7 * ease(f, dim, 10));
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
      <div style={{ ...s, opacity: o, background: color, color: fg, borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>{children}</div>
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

/** Answer-choice row (A..E), all in the same neutral style, each lit when read. */
const CHOICES = ['3', '7', '9', '11', '22'];
const ChoiceRow: React.FC<{ cx: number; y: number; starts: number[]; size?: number; left?: boolean }> = ({ cx, y, starts, size = 60, left }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: cx, top: y, transform: left ? undefined : 'translateX(-50%)', display: 'flex', gap: 22 }}>
      {CHOICES.map((c, i) => {
        const lit = ease(f, starts[i], 8) * (1 - ease(f, starts[i] + 40, 12));
        return (
          <div key={i} style={{ ...fadeUp(f, starts[i] - 8, 10), background: C.card, borderRadius: 18, padding: '12px 26px', fontWeight: 800, border: `5px solid ${lit > 0.5 ? C.amber : 'transparent'}`, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: C.muted, fontSize: 32, marginRight: 12 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={size} />
          </div>
        );
      })}
    </div>
  );
};

/** Equation of separate pieces that light up as the voice reads them (optional one-off pulse per piece). */
const TermEq: React.FC<{ y: number; terms: string[]; size: number; lit: ([number, number] | undefined)[]; cx?: number; pulse?: Record<number, number> }> = ({ y, terms, size, lit, cx = 960, pulse = {} }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: cx, top: y, transform: 'translateX(-50%)', display: 'flex', gap: 14, whiteSpace: 'nowrap' }}>
      {terms.map((t, i) => {
        const l = lit[i] ? ease(f, lit[i][0], 6) * (1 - ease(f, lit[i][1], 10)) : 0;
        const p = pulse[i] === undefined ? 0 : Math.sin(Math.PI * clampU((f - pulse[i]) / 24));
        return (
          <span key={i} style={{ background: `rgba(12,194,129,${0.2 * l})`, borderRadius: 14, padding: '0 10px', display: 'inline-block', transform: `scale(${1 + 0.2 * p}) rotate(${-6 * p}deg)` }}>
            <Tex tex={t} size={size} />
          </span>
        );
      })}
    </div>
  );
};
const clampU = (v: number) => Math.max(0, Math.min(1, v));

/** Text with a highlighter underline that sweeps in over [a, b]. */
const Sweep: React.FC<{ a: number; b: number; color?: string; children: React.ReactNode }> = ({ a, b, color = C.amber, children }) => {
  const f = useCurrentFrame();
  const p = clampU((f - a) / Math.max(1, b - a));
  return <span style={{ backgroundImage: `linear-gradient(${color},${color})`, backgroundSize: `${p * 100}% 14px`, backgroundPosition: '0 96%', backgroundRepeat: 'no-repeat' }}>{children}</span>;
};

// ---------- the multiplication box ----------
const BX = [400, 610, 820];
const BY = [360, 520, 680];
type Head = { from: number; tex: string; color: string }[];
type Cell = { from: number; tex: string; lit?: [number, number]; litColor?: string };

const Box: React.FC<{ top: Head[]; side: Head[]; cells: Cell[]; slide?: number }> = ({ top, side, cells, slide = -20 }) => {
  const f = useCurrentFrame();
  const sl = ease(f, slide, 16);
  const hd = (h: Head, x: number, y: number, key: string) => {
    const cur = [...h].reverse().find((e) => e.from <= f);
    if (!cur) return null;
    return (
      <div key={key} style={{ position: 'absolute', left: x - 100, top: y - 45, width: 200, height: 90, display: 'flex', alignItems: 'center', justifyContent: 'center', ...fadeUp(f, cur.from, 10) }}>
        <Tex tex={cur.tex} size={60} color={cur.color} />
      </div>
    );
  };
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: sl, transform: `translateX(${(1 - sl) * -90}px)` }}>
      <div style={{ position: 'absolute', left: 230 - 60, top: 240 - 45, width: 120, height: 90, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Tex tex={T`\times`} size={56} color={C.muted} />
      </div>
      {top.map((h, j) => hd(h, BX[j], 240, 't' + j))}
      {side.map((h, i) => hd(h, 230, BY[i], 's' + i))}
      {cells.map((c, k) => {
        const i = Math.floor(k / 3);
        const j = k % 3;
        const lv = c.lit ? ease(f, c.lit[0], 8) * (1 - ease(f, c.lit[1], 12)) : 0;
        const s = fadeUp(f, c.from, 10);
        return (
          <div key={k} style={{ position: 'absolute', left: BX[j] - 100, top: BY[i] - 75, width: 200, height: 150, background: C.card, border: `4px solid ${lv > 0.4 ? c.litColor ?? O : C.line}`, borderRadius: 12, boxShadow: lv > 0.4 ? `0 0 0 6px ${(c.litColor ?? O)}33` : undefined, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            {c.from < 100000 && f >= c.from && (
              <div style={{ opacity: s.opacity, transform: s.transform }}>
                <Tex tex={c.tex} size={62} />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

const cell = (from: number, tex: string, lit?: [number, number], litColor?: string): Cell => ({ from, tex, lit, litColor });
const NEVER = 1e6;

/** The finished box of solution 1, everything on screen from frame `from`. */
const FINAL_TOP: Head[] = [[{ from: -20, tex: 'x^2', color: P }], [{ from: -20, tex: '-3x', color: B }], [{ from: -20, tex: '-1', color: O }]];
const FINAL_CELLS: Cell[] = [
  cell(-20, col(P, 'x^4')), cell(-20, col(B, '-3x^3')), cell(-20, col(O, '-x^2')),
  cell(-20, col(B, '-3x^3')), cell(-20, '9x^2'), cell(-20, '3x'),
  cell(-20, col(O, '-x^2')), cell(-20, '3x'), cell(-20, '1'),
];

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = pop(f, 0, fps);
  const strike = ease(f, at(scene, 0, 0.62), 14);
  const card = ease(f, at(scene, 1, 0.1), 14);
  return (
    <>
      <div style={{ position: 'absolute', left: 960, top: 125, transform: 'translateX(-50%)', whiteSpace: 'nowrap' }}>
        <Tex tex={EQ} size={90} />
      </div>
      <div style={{ position: 'absolute', left: 960, top: 290, transform: `translateX(-50%) scale(${0.6 + 0.4 * s})`, background: C.card, border: `7px solid ${R}`, borderRadius: 30, padding: '16px 56px', boxShadow: '0 10px 34px rgba(239,67,67,0.22)' }}>
        <Tex tex={T`22\,?`} size={130} color={R} />
        <svg width={460} height={240} style={{ position: 'absolute', left: -20, top: -20 }}>
          <path d="M 20 20 L 440 220" stroke={R} strokeWidth={14} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - strike} />
        </svg>
      </div>
      <div style={{ position: 'absolute', left: 960, top: 600, transform: `translateX(-50%) translateY(${(1 - card) * 30}px)`, opacity: card, background: C.card, borderRadius: 30, padding: '26px 44px', display: 'flex', alignItems: 'center', gap: 22, whiteSpace: 'nowrap', fontSize: 52, fontWeight: 800, boxShadow: '0 8px 28px rgba(30,40,80,0.1)', border: `6px solid ${P}` }}>
        <span>the sum of the squares of the</span>
        <span style={{ filter: 'blur(13px)', color: P, fontWeight: 900 }}>distinct</span>
        <span>solutions</span>
        <svg width={90} height={90} viewBox="0 0 90 90">
          <circle cx={36} cy={36} r={26} fill="none" stroke={P} strokeWidth={9} />
          <path d="M 56 56 L 82 82" stroke={P} strokeWidth={11} strokeLinecap="round" />
        </svg>
      </div>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const lit = (i: number, a: number): [number, number] => [at(scene, i, a), at(scene, i, a) + 36];
  return (
    <>
      <TermEq y={120} size={84} terms={['x^4', '-6x^3', '+7x^2', '+6x', '+1', '=0']} lit={[lit(0, 0.4), lit(0, 0.6), lit(0, 0.8), lit(1, 0.0), lit(1, 0.35), lit(1, 0.6)]} />
      <div style={{ position: 'absolute', left: 960, top: 290, transform: 'translateX(-50%)', textAlign: 'center', fontSize: 62, fontWeight: 800, lineHeight: 1.35, whiteSpace: 'nowrap' }}>
        <div>
          What is the <Sweep a={at(scene, 2, 0.1)} b={at(scene, 2, 0.45)}>sum of the squares</Sweep> of the
        </div>
        <div>
          <Sweep a={at(scene, 2, 0.5)} b={at(scene, 2, 0.9)} color={P}>distinct real solutions</Sweep> of this equation?
        </div>
      </div>
      <ChoiceRow cx={960} y={600} starts={[0.1, 0.28, 0.46, 0.64, 0.82].map((t) => at(scene, 3, t))} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sq = (x: number, o: number, k: number) => <rect key={k} x={x - 45} y={335} width={90} height={90} rx={14} fill={P} opacity={o} />;
  const tr = (x: number, o: number, k: number) => <path key={k} d={`M ${x} 330 L ${x + 52} 428 L ${x - 52} 428 Z`} fill={O} opacity={o} />;
  const o = (t: number) => ease(f, at(scene, 0, t), 8);
  const arr = ease(f, at(scene, 0, 0.62), 14);
  const words = ['solve', 'square', 'add'];
  return (
    <>
      <div style={{ position: 'absolute', left: 960, top: 100, transform: 'translateX(-50%)', whiteSpace: 'nowrap', fontSize: 96, fontWeight: 900 }}>
        <div style={fadeUp(f, at(scene, 0, 0.05))}>
          <Sweep a={at(scene, 0, 0.1)} b={at(scene, 0, 0.3)}>distinct</Sweep> <span style={{ color: C.muted }}>=</span> <span style={{ color: P, opacity: ease(f, at(scene, 0, 0.3), 10) }}>different</span>
        </div>
      </div>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        {sq(500, o(0.3), 0)}
        {sq(650, o(0.4), 1)}
        {tr(800, o(0.5), 2)}
        <path d="M 930 380 L 1040 380 M 1010 355 L 1040 380 L 1010 405" stroke={C.ink} strokeWidth={9} fill="none" strokeLinecap="round" opacity={arr} />
        {sq(1180, arr, 3)}
        {tr(1330, arr, 4)}
      </svg>
      <Tag x={575} y={460} center start={at(scene, 0, 0.45)} size={38} fg={C.muted}>the same one twice</Tag>
      <Tag x={1255} y={460} center start={at(scene, 0, 0.7)} size={38} fg={P}>count each once</Tag>
      {words.map((w, i) => (
        <Tag key={w} x={560 + i * 400} y={640} center start={at(scene, 1, 0.1 + i * 0.28)} size={64} color={i === 1 ? P : C.card} fg={i === 1 ? '#fff' : C.ink}>
          {w}
        </Tag>
      ))}
      {[0, 1].map((i) => (
        <div key={i} style={{ position: 'absolute', left: 740 + i * 400, top: 640, fontSize: 64, fontWeight: 900, color: C.muted, opacity: ease(f, at(scene, 1, 0.25 + i * 0.28), 8) }}>→</div>
      ))}
    </>
  );
};

const QCard: React.FC<{ x: number; y: number; size?: number }> = ({ x, y, size = 64 }) => (
  <>
    <E x={x} y={y} tex={EQ} start={-20} size={size} />
    <div style={{ position: 'absolute', left: x, top: y + 110, fontSize: 46, fontWeight: 800, lineHeight: 1.3, width: 900 }}>
      What is the sum of the squares of the distinct real solutions?
    </div>
  </>
);

const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={110} y={130} />
    <ChoiceRow cx={110} left y={560} starts={[-20, -20, -20, -20, -20]} size={50} />
    <Countdown scene={scene} seconds={5} x={1520} y={470} tick={TICK} />
  </>
);

const Strip: React.FC<{ out?: number }> = ({ out }) => <E x={1110} center y={60} tex={EQ} start={-20} size={48} out={out} />;

// ----- solution 1 -----
const SolGuess: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const lit = (i: number, a: number, b: number): [number, number] => [at(scene, i, a), at(scene, i, b)];
  const l2 = at(scene, 2, 0);
  const fo = 1 - ease(f, l2, 10);
  return (
    <>
      <TermEq
        y={140}
        size={84}
        terms={['x^4', '-6x^3', '+7x^2', '+6x', '+1', '=0']}
        lit={[lit(1, 0.2, 0.95), undefined, undefined, undefined, lit(1, 0.62, 0.98), undefined]}
        pulse={{ 0: at(scene, 0, 0.55) }}
      />
      <div style={{ opacity: fo }}>
        <E x={560} center y={290} tex={T`x^4=x^2\cdot x^2`} start={at(scene, 1, 0.3)} size={76} color={P} />
        <E x={1360} center y={290} tex={T`1=1\cdot 1`} start={at(scene, 1, 0.72)} size={76} color={O} />
      </div>
      <E x={1300} center y={330} tex={T`(\ ?\ )(\ ?\ )`} start={at(scene, 2, 0.1)} size={88} />
      <Tag x={1300} y={460} center start={at(scene, 2, 0.3)} color={C.violetSoft} fg={P} size={46}>same thing twice</Tag>
      <Box top={[[], [], []]} side={[[], [], []]} cells={range(9).map((k) => cell(NEVER + k, ''))} slide={l2} />
    </>
  );
};

const CHECKS = [
  { tex: col(P, 'x^4'), y: 300 },
  { tex: col(B, '-6x^3'), y: 410 },
  { tex: col(P, '+7x^2'), y: 520 },
  { tex: '+6x', y: 630 },
  { tex: col(O, '+1'), y: 740 },
];

const SolBox: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t: number) => at(scene, i, t);
  const lt = (i: number, t: number, j: number): [number, number] => [a(i, t), a(j, 0.1)];
  const top: Head[] = [
    [{ from: a(0, 0.12), tex: 'x^2', color: P }],
    [{ from: a(2, 0.1), tex: '-3x', color: B }],
    [{ from: a(3, 0.08), tex: '?', color: C.muted }, { from: a(5, 0.4), tex: '-1', color: O }],
  ];
  const side: Head[] = [
    [{ from: a(0, 0.2), tex: 'x^2', color: P }],
    [{ from: a(2, 0.1), tex: '-3x', color: B }],
    [{ from: a(3, 0.08), tex: '?', color: C.muted }, { from: a(5, 0.4), tex: '-1', color: O }],
  ];
  const cells: Cell[] = [
    cell(a(0, 0.5), col(P, 'x^4'), lt(0, 0.5, 1), P), cell(a(1, 0.15), col(B, '-3x^3'), lt(1, 0.15, 2), B), cell(a(6, 0.1), col(O, '-x^2'), lt(6, 0.1, 7), O),
    cell(a(1, 0.15), col(B, '-3x^3'), lt(1, 0.15, 2), B), cell(a(6, 0.1), '9x^2', lt(6, 0.1, 7), O), cell(a(4, 0.15), '3x', lt(4, 0.15, 5), O),
    cell(a(6, 0.1), col(O, '-x^2'), lt(6, 0.1, 7), O), cell(a(4, 0.15), '3x', lt(4, 0.15, 5), O), cell(a(3, 0.5), '1', lt(3, 0.5, 4), O),
  ];
  const ticks = [a(0, 0.85), a(1, 0.9), a(6, 0.62), a(4, 0.9), a(3, 0.9)];
  const pulse = (k: number) => 1 + 0.18 * Math.sin(Math.PI * clampU((f - a(6, 0.85)) / 24)) * (k >= 0 ? 1 : 0);
  return (
    <>
      <Strip />
      <Box top={top} side={side} cells={cells} />
      <Tag x={1762} y={175} center start={a(0, 0.3)} size={36} fg={C.muted}>we need</Tag>
      {CHECKS.map((c, k) => (
        <div key={k} style={{ position: 'absolute', left: 1645, top: c.y - 40, width: 235, height: 84, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 14px 0 22px', background: C.card, borderRadius: 20, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', border: `4px solid ${C.line}`, transform: `scale(${pulse(k)})`, ...fadeUp(f, a(0, 0.3) + k * 6, 10) }}>
          <Tex tex={c.tex} size={46} />
          <div style={{ width: 54, height: 54 }} />
        </div>
      ))}
      {CHECKS.map((c, k) => (
        <CheckMark key={k} x={1645 + 235 - 14 - 54} y={c.y - 25} start={ticks[k]} size={54} />
      ))}
      <E x={1020} y={250} tex={T`-6x^3=-3x^3+(-3x^3)`} start={a(1, 0.3)} size={46} color={B} />
      <E x={1020} y={345} tex={T`x^2\cdot(-3x)=-3x^3`} start={a(2, 0.3)} size={50} />
      <E x={1020} y={440} tex={T`1\cdot 1=1`} start={a(3, 0.3)} size={50} dim={a(5, 0.5)} />
      <E x={1260} y={440} tex={T`(-1)(-1)=1`} start={a(3, 0.6)} size={50} color={O} />
      <E x={1020} y={535} tex={T`+6x=3x+3x`} start={a(4, 0.35)} size={50} />
      <E x={1020} y={630} tex={T`(-3x)(-1)=+3x`} start={a(5, 0.15)} size={50} color={O} />
      <E x={1020} y={725} tex={T`-1+9-1=7`} start={a(6, 0.3)} size={50} />
      <E x={1420} y={725} tex={T`\to\ 7x^2`} start={a(6, 0.55)} size={46} color={P} />
    </>
  );
};

const ZeroTokens: React.FC<{ y: number; start: number; label?: [string, string]; x0?: number }> = ({ y, start, label, x0 = 1480 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {[0, 1].map((i) => {
        const s = ease(f, start + i * 8, 10);
        return (
          <div key={i} style={{ position: 'absolute', left: x0 + i * 140, top: y, width: 100, height: 100, borderRadius: 50, border: `7px solid ${G}`, background: label ? G : 'transparent', color: '#fff', fontSize: 64, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: s, transform: `scale(${0.6 + 0.4 * s})` }}>
            {label ? label[i] : ''}
          </div>
        );
      })}
    </>
  );
};

const SolZero: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t: number) => at(scene, i, t);
  const shrink = ease(f, a(0, 0.05), 24);
  const sc = 1 - 0.4 * shrink;
  const tx = -18 * shrink;
  const ty = 336 * shrink;
  return (
    <>
      <Strip />
      <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transformOrigin: '0 0', transform: `translate(${tx}px,${ty}px) scale(${sc})` }}>
        <Box top={FINAL_TOP} side={FINAL_TOP} cells={FINAL_CELLS} />
      </div>
      <E x={1230} center y={165} tex={T`(x^2-3x-1)^2=0`} start={a(0, 0.15)} size={80} />
      <E x={1230} center y={295} tex={T`\square^2=0\ \Rightarrow\ \square=0`} start={a(0, 0.6)} size={64} out={a(1, 0.1)} />
      <E x={1230} center y={295} tex={T`x^2-3x-1=0`} start={a(1, 0.2)} size={80} color={G} />
      <E x={1230} center y={415} tex={T`x=\dfrac{3\pm\sqrt{\boxed{9+4}}}{2}`} start={a(2, 0.1)} size={68} />
      <E x={1230} center y={665} tex={T`(-3)^2-4\cdot 1\cdot(-1)=9+4=13`} start={a(2, 0.5)} size={52} />
      <Tag x={1130} y={770} center start={a(3, 0.1)} size={44} color={C.card}>13 &gt; 0, so 2 different real solutions</Tag>
      <ZeroTokens y={750} start={a(3, 0.3)} x0={1560} />
    </>
  );
};

const SolSum: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t: number) => at(scene, i, t);
  const lbl = f >= a(0, 0.35);
  return (
    <>
      <Strip />
      <ZeroTokens y={150} start={a(0, 0.0)} x0={150} label={lbl ? ['p', 'q'] : undefined} />
      <E x={1110} center y={165} tex={T`x^2-3x-1=(x-p)(x-q)`} start={a(0, 0.4)} size={72} />
      <E x={960} center y={275} tex={T`(x-p)(x-q)=x^2-(p+q)x+pq`} start={a(1, 0.1)} size={64} out={a(2, 0)} />
      <E x={960} center y={385} tex={T`-(p+q)=-3\qquad pq=-1`} start={a(1, 0.35)} size={60} out={a(2, 0)} />
      <E x={620} center y={500} tex={T`\boxed{p+q=3}`} start={a(1, 0.55)} size={68} color={G} />
      <E x={1260} center y={500} tex={T`\boxed{p\times q=-1}`} start={a(1, 0.78)} size={68} color={G} />
      <E x={960} center y={650} tex={T`(p+q)^2=p^2+q^2+2pq`} start={a(2, 0.15)} size={68} out={a(3, 0)} />
      <E x={900} center y={650} tex={T`p^2+q^2=3^2-2(-1)`} start={a(3, 0.15)} size={68} out={a(4, 0)} />
      <Tag x={1340} y={665} start={a(3, 0.5)} out={a(4, 0)} size={44} color={C.violetSoft} fg={P}>3² = 9</Tag>
      <E x={900} center y={650} tex={T`p^2+q^2=9+2=11`} start={a(4, 0.1)} size={68} />
      <Badge x={1560} y={745} start={a(4, 0.86)}>
        <Tex tex={T`11`} size={110} color="#fff" />
        <span style={{ fontSize: 80 }}>D</span>
      </Badge>
      <Confetti x={1560} y={745} start={a(4, 0.86)} seed={11} />
    </>
  );
};

// ----- solution 2 -----
const COEF = ['1', '-6', '7', '6', '1'];
const Mirror: React.FC<{ left: number; top: number; w: number; gap: number; size: number; AH: number; starts: number[]; arcs: number }> = ({ left, top, w, gap, size, AH, starts, arcs }) => {
  const f = useCurrentFrame();
  const h = Math.round(size * 1.8);
  const X = (i: number) => i * (w + gap) + w / 2;
  const total = 5 * w + 4 * gap;
  const a1 = ease(f, arcs, 22);
  const a2 = ease(f, arcs + 12, 22);
  const dl = ease(f, arcs + 24, 14);
  const colors = [G, P, C.ink, P, G];
  return (
    <div style={{ position: 'absolute', left, top, width: total, height: AH + h }}>
      <svg width={total} height={AH + h} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
        <path d={`M ${X(0)} ${AH - 6} C ${X(0)} 0 ${X(4)} 0 ${X(4)} ${AH - 6}`} fill="none" stroke={G} strokeWidth={9} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - a1} />
        <path d={`M ${X(1)} ${AH - 6} C ${X(1)} ${AH * 0.4} ${X(3)} ${AH * 0.4} ${X(3)} ${AH - 6}`} fill="none" stroke={P} strokeWidth={9} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - a2} />
        <line x1={X(2)} y1={AH * 0.12} x2={X(2)} y2={AH + h + 14} stroke={C.ink} strokeWidth={5} strokeDasharray="14 12" opacity={dl * 0.7} />
      </svg>
      {COEF.map((v, i) => (
        <div key={i} style={{ position: 'absolute', left: i * (w + gap), top: AH, width: w, height: h, display: 'flex', alignItems: 'center', justifyContent: 'center', background: C.card, borderRadius: 20, border: `6px solid ${f >= arcs ? colors[i] : C.line}`, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', ...fadeUp(f, starts[i], 10) }}>
          <Tex tex={v} size={size} />
        </div>
      ))}
    </div>
  );
};

const SolDivide: SceneComponent = ({ scene }) => {
  const a = (i: number, t: number) => at(scene, i, t);
  return (
    <>
      <Strip />
      <div style={{ opacity: 1 - ease(useCurrentFrame(), a(1, 0.1), 10) }}>
        <Mirror left={960 - 565} top={190} w={190} gap={44} size={80} AH={190} starts={[0.05, 0.14, 0.23, 0.32, 0.41].map((t) => a(0, t))} arcs={a(0, 0.6)} />
        <Tag x={960} y={610} center start={a(0, 0.8)} size={52} color={C.violetSoft} fg={P} out={a(1, 0.1)}>sign flips</Tag>
      </div>
      <E x={960} center y={185} tex={T`x^2-6x+7+\dfrac{6}{x}+\dfrac{1}{x^2}=0`} start={a(1, 0.55)} size={68} />
      <Tag x={960} y={405} center start={a(1, 0.05)} out={a(2, 0.1)} size={44} color={C.card} fg={C.muted}>x = 0 gives 1, not 0</Tag>
      <Tag x={1560} y={225} start={a(1, 0.3)} size={44} color={B} fg="#fff">÷ x²</Tag>
      <E x={960} center y={480} tex={T`\left(x^2+\dfrac{1}{x^2}\right)-6\left(x-\dfrac{1}{x}\right)+7=0`} start={a(2, 0.2)} size={64} />
      <E x={960} center y={650} tex={T`-6\cdot\left(-\dfrac{1}{x}\right)=+\dfrac{6}{x}`} start={a(2, 0.6)} size={52} color={C.muted} />
    </>
  );
};

const SolT: SceneComponent = ({ scene }) => {
  const a = (i: number, t: number) => at(scene, i, t);
  const g = a(3, 0);
  const end = a(4, 0);
  return (
    <>
      <E x={1060} center y={75} tex={T`\left(${col(B, 'x^2+\\dfrac{1}{x^2}')}\right)-6\left(${col(O, 'x-\\dfrac{1}{x}')}\right)+7=0`} start={-20} size={48} out={end} />
      <E x={960} center y={235} tex={T`t=x-\dfrac{1}{x}`} start={a(0, 0.3)} size={76} color={O} out={g} />
      <E x={960} center y={435} tex={T`t^2=x^2-2\cdot x\cdot\dfrac{1}{x}+\dfrac{1}{x^2}=x^2-2+\dfrac{1}{x^2}`} start={a(1, 0.25)} size={52} out={g} />
      <E x={960} center y={580} tex={T`x\cdot\dfrac{1}{x}=1`} start={a(1, 0.6)} size={46} color={C.muted} out={a(2, 0)} />
      <E x={960} center y={610} tex={T`x^2+\dfrac{1}{x^2}=t^2+2`} start={a(2, 0.3)} size={56} color={B} out={end} />
      <E x={960} center y={245} tex={T`${col(B, 't^2+2')}-6${col(O, 't')}+7=0`} start={a(3, 0.25)} size={72} />
      <E x={960} center y={370} tex={T`t^2-6t+9=0`} start={a(3, 0.65)} size={72} />
      <E x={960} center y={520} tex={T`(t-3)^2=0\ \Rightarrow\ t=3`} start={a(4, 0.35)} size={80} color={G} />
    </>
  );
};

const Tip: React.FC<{ x: number; y: number; start: number; color: string; head: string; body: string }> = ({ x, y, start, color, head, body }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 800, ...fadeUp(f, start), background: C.card, borderRadius: 28, padding: '30px 36px', textAlign: 'center', boxShadow: '0 6px 24px rgba(30,40,80,0.1)', border: `6px solid ${color}` }}>
      <div style={{ fontSize: 56, fontWeight: 900, color }}>{head}</div>
      <div style={{ fontSize: 46, fontWeight: 700 }}>{body}</div>
    </div>
  );
};

const SolFinish: SceneComponent = ({ scene }) => {
  const a = (i: number, t: number) => at(scene, i, t);
  const g = a(3, 0);
  return (
    <>
      <Strip out={g} />
      <E x={500} center y={150} tex={T`x-\dfrac{1}{x}=3`} start={a(0, 0.12)} size={72} out={g} />
      <E x={500} center y={340} tex={T`x^2-1=3x`} start={a(0, 0.4)} size={72} out={g} />
      <E x={500} center y={450} tex={T`x^2=3x+1`} start={a(0, 0.68)} size={72} color={G} out={g} />
      <E x={1390} center y={170} tex={T`p^2=3p+1`} start={a(1, 0.1)} size={64} out={g} />
      <E x={1390} center y={270} tex={T`q^2=3q+1`} start={a(1, 0.25)} size={64} out={g} />
      <div style={{ position: 'absolute', left: 1090, top: 365, width: 600, height: 5, background: C.ink, opacity: ease(useCurrentFrame(), a(1, 0.5), 10) * (1 - ease(useCurrentFrame(), g, 10)) }} />
      <E x={1390} center y={400} tex={T`p^2+q^2=3(p+q)+2`} start={a(1, 0.6)} size={60} out={g} />
      <E x={500} center y={610} tex={T`x^2=3x+1\ \text{is}\ x^2-3x-1=0`} start={a(2, 0.1)} size={48} color={C.muted} out={g} />
      <E x={500} center y={710} tex={T`\text{so}\ p+q=3`} start={a(2, 0.25)} size={56} out={g} />
      <E x={1330} center y={640} tex={T`3\cdot 3+2=9+2=11`} start={a(2, 0.45)} size={60} color={G} out={g} />
      <CheckMark x={1760} y={650} start={a(2, 0.85)} out={g} />
      <Tip x={100} y={280} start={a(3, 0.08)} color={P} head="Squares at both ends" body="try the box" />
      <Tip x={1020} y={280} start={a(3, 0.5)} color={G} head="1, −6, 7, 6, 1" body="almost a mirror: divide by x²" />
    </>
  );
};

// ----- traps -----
const GX = 990;
const GY = 700;
const gpx = (x: number) => GX + (x + 1.05) * 170;
const gpy = (y: number) => GY - y * 45;
const QF = (x: number) => (x * x - 3 * x - 1) ** 2;
const ROOTS = [(3 - Math.sqrt(13)) / 2, (3 + Math.sqrt(13)) / 2];

const StrikeRow: React.FC<{ tex: string; wrong?: string; size?: number; strike?: number; color?: string; start: number }> = ({ tex, wrong, size = 48, strike, color = C.ink, start }) => {
  const f = useCurrentFrame();
  const k = strike === undefined ? 0 : ease(f, strike, 12);
  return (
    <div style={{ display: 'flex', alignItems: 'center', alignSelf: 'flex-start', whiteSpace: 'nowrap', ...fadeUp(f, start) }}>
      <Tex tex={tex} size={size} color={color} />
      {wrong && (
        <div style={{ position: 'relative' }}>
          <Tex tex={wrong} size={size} color={color} />
          <svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none" style={{ position: 'absolute', left: 0, top: 0 }}>
            <line x1={0} y1={95} x2={100} y2={5} stroke={R} strokeWidth={8} strokeLinecap="round" vectorEffect="non-scaling-stroke" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - k} />
          </svg>
        </div>
      )}
    </div>
  );
};

const TrapCard: React.FC<{ y: number; letters: string; start: number; out?: number; children: React.ReactNode }> = ({ y, letters, start, out, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: 50, top: y, width: 900, ...s, opacity: o, background: C.card, border: `5px solid ${R}`, borderRadius: 26, padding: '12px 28px', display: 'flex', alignItems: 'center', gap: 26, boxShadow: '0 6px 22px rgba(239,67,67,0.14)' }}>
      <span style={{ fontSize: 60, fontWeight: 900, color: R, minWidth: 70 }}>{letters}</span>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>{children}</div>
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t: number) => at(scene, i, t);
  const draw = ease(f, a(1, 0.05), 40);
  const pts = range(121).map((k) => {
    const x = -1.05 + (5.1 * k) / 120;
    return `${k === 0 ? 'M' : 'L'} ${gpx(x).toFixed(1)} ${gpy(QF(x)).toFixed(1)}`;
  });
  const gv = ease(f, a(1, 0), 12);
  return (
    <>
      <TrapCard y={135} letters="E" start={a(0, 0.3)} out={a(2, 0)}>
        <StrikeRow tex={T`(x^2-3x-1)(x^2-3x-1)`} start={a(0, 0.35)} />
        <StrikeRow tex={T`2(p^2+q^2)=2\cdot 11=\,`} wrong="22" start={a(0, 0.6)} strike={a(1, 0)} />
      </TrapCard>
      <TrapCard y={135} letters="A C" start={a(2, 0.05)}>
        <StrikeRow tex={T`p+q=3`} start={a(2, 0.08)} />
        <StrikeRow tex={T`(p+q)^2=3^2=\,`} wrong="9" start={a(2, 0.35)} strike={a(2, 0.78)} />
        <StrikeRow tex={T`p^2+q^2\ne(p+q)^2`} start={a(2, 0.6)} color={C.muted} />
      </TrapCard>
      <TrapCard y={420} letters="B" start={a(3, 0.05)}>
        <StrikeRow tex={T`(x^2-3x+1)^2\ \text{has}\ -6x`} start={a(3, 0.08)} />
        <StrikeRow tex={T`p\times q=\,`} wrong="+1" start={a(3, 0.3)} strike={a(3, 0.9)} />
        <StrikeRow tex={T`3^2-2(1)=9-2=\,`} wrong="7" start={a(3, 0.45)} strike={a(3, 0.9)} />
      </TrapCard>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: gv }}>
        <line x1={GX - 10} y1={GY} x2={1880} y2={GY} stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
        <line x1={gpx(0)} y1={GY + 10} x2={gpx(0)} y2={190} stroke={C.muted} strokeWidth={4} />
        <path d={pts.join(' ')} fill="none" stroke={P} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} />
        {ROOTS.map((r, i) => {
          const o = ease(f, a(1, 0.45 + i * 0.12), 8);
          return (
            <g key={i} opacity={o}>
              <circle cx={gpx(r)} cy={GY} r={17} fill={G} stroke="#fff" strokeWidth={5} />
              <text x={gpx(r)} y={GY + 76} fontSize={56} fontWeight={900} textAnchor="middle" fill={G}>{i === 0 ? 'p' : 'q'}</text>
            </g>
          );
        })}
        <text x={gpx(1.5)} y={GY + 62} fontSize={44} fontWeight={900} textAnchor="middle" fill={C.muted}>y = 0</text>
      </svg>
      <Tag x={gpx(1.5)} y={115} center start={a(1, 0.7)} size={44} color={C.violetSoft} fg={P}>each counts once</Tag>
    </>
  );
};

// ----- variant -----
const VarQ: SceneComponent = ({ scene }) => {
  const lit = (i: number, t: number): [number, number] => [at(scene, i, t), at(scene, i, t) + 36];
  return (
    <>
      <TermEq y={150} size={84} terms={['x^4', '-10x^3', '+19x^2', '+30x', '+9', '=0']} lit={[lit(0, 0.1), lit(0, 0.4), lit(0, 0.68), lit(1, 0.0), lit(1, 0.35), lit(1, 0.62)]} />
      <div style={{ position: 'absolute', left: 960, top: 350, transform: 'translateX(-50%)', textAlign: 'center', fontSize: 62, fontWeight: 800, lineHeight: 1.35, whiteSpace: 'nowrap' }}>
        <div style={fadeUp(useCurrentFrame(), at(scene, 2, 0.05))}>
          <div>What is the sum of the squares of the</div>
          <div>distinct real solutions this time?</div>
        </div>
      </div>
    </>
  );
};

const VEQ = T`x^4-10x^3+19x^2+30x+9=0`;
const Try2: SceneComponent = ({ scene }) => (
  <>
    <E x={110} y={180} tex={VEQ} start={-20} size={64} />
    <div style={{ position: 'absolute', left: 110, top: 300, fontSize: 48, fontWeight: 800, width: 900, lineHeight: 1.3 }}>What is the sum of the squares of the distinct real solutions?</div>
    <Countdown scene={scene} seconds={5} x={1520} y={470} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t: number) => at(scene, i, t);
  const top: Head[] = [[{ from: -20, tex: 'x^2', color: P }], [{ from: a(0, 0.15), tex: '-5x', color: B }], [{ from: a(1, 0.78), tex: '-3', color: O }]];
  const side = top;
  const cells: Cell[] = [
    cell(-20, col(P, 'x^4')), cell(a(0, 0.3), col(B, '-5x^3'), [a(0, 0.3), a(1, 0)], B), cell(a(2, 0.1), col(O, '-3x^2'), [a(2, 0.1), a(3, 0)], O),
    cell(a(0, 0.3), col(B, '-5x^3'), [a(0, 0.3), a(1, 0)], B), cell(a(2, 0.1), '25x^2', [a(2, 0.1), a(3, 0)], O), cell(a(1, 0.35), '15x', [a(1, 0.35), a(2, 0)], O),
    cell(a(2, 0.1), col(O, '-3x^2'), [a(2, 0.1), a(3, 0)], O), cell(a(1, 0.35), '15x', [a(1, 0.35), a(2, 0)], O), cell(a(1, 0.1), '9', [a(1, 0.1), a(2, 0)], O),
  ];
  const g = a(3, 0);
  const g5 = a(5, 0);
  return (
    <>
      <E x={1110} center y={85} tex={VEQ} start={-20} size={46} />
      <Box top={top} side={side} cells={cells} />
      <div style={{ opacity: 1 - ease(f, g, 10) }}>
        <E x={1020} y={250} tex={T`-10x^3=-5x^3+(-5x^3)`} start={a(0, 0.35)} size={50} color={B} />
        <E x={1020} y={345} tex={T`(\pm 3)^2=9`} start={a(1, 0.12)} size={50} />
        <E x={1020} y={440} tex={T`+30x=15x+15x`} start={a(1, 0.35)} size={50} />
        <E x={1020} y={535} tex={T`(-5x)(-3)=+15x`} start={a(1, 0.6)} size={50} color={O} />
        <E x={1020} y={630} tex={T`-3+25-3=19`} start={a(2, 0.3)} size={56} />
        <CheckMark x={1790} y={640} start={a(2, 0.8)} out={g} />
      </div>
      <div style={{ opacity: 1 - ease(f, g5, 10) }}>
        <E x={1000} y={250} tex={T`(x^2-5x-3)^2=0`} start={a(3, 0.05)} size={56} />
        <E x={1000} y={340} tex={T`x^2-5x-3=0`} start={a(3, 0.2)} size={56} color={G} />
        <E x={1000} y={450} tex={T`p+q=5`} start={a(3, 0.5)} size={60} color={G} />
        <E x={1380} y={450} tex={T`p\times q=-3`} start={a(3, 0.75)} size={60} color={G} />
        <E x={1000} y={570} tex={T`25+12=37>0`} start={a(4, 0.2)} size={60} />
        <Tag x={1000} y={690} start={a(4, 0.55)} size={44}>2 different real solutions</Tag>
      </div>
      <E x={1420} center y={250} tex={T`p^2+q^2=5^2-2(-3)`} start={a(5, 0.1)} size={64} />
      <E x={1420} center y={370} tex={T`=25+6`} start={a(5, 0.4)} size={64} />
      <Badge x={1420} y={600} start={a(5, 0.86)}>
        <Tex tex={T`31`} size={120} color="#fff" />
      </Badge>
    </>
  );
};

// ----- recap -----
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t: number) => at(scene, i, t);
  return (
    <>
      <E x={960} center y={110} tex={T`\ {\color{#7b61ff}x^4}\ \cdots\ {\color{#f59f0a}+1}`} start={a(0, 0.05)} size={96} />
      <E x={960} center y={290} tex={T`\downarrow`} start={a(0, 0.4)} size={72} color={C.muted} />
      <E x={960} center y={410} tex={T`(\ \square\ )^2\ ?`} start={a(0, 0.55)} size={96} color={G} />
      <E x={960} center y={600} tex={T`p^2+q^2=(p+q)^2-2pq`} start={a(1, 0.1)} size={72} />
      <Tag x={960} y={740} center start={a(1, 0.55)} size={52} color={C.violetSoft} fg={P}>distinct = count once</Tag>
      <div style={{ display: 'none' }}>{f}</div>
      <SignOff start={a(2, 0.1)} text="Keep exploring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-guess': SolGuess,
  'sol1-box': SolBox,
  'sol1-zero': SolZero,
  'sol1-sum': SolSum,
  'sol2-divide': SolDivide,
  'sol2-t': SolT,
  'sol2-finish': SolFinish,
  traps: Traps,
  'variant-q': VarQ,
  try2: Try2,
  'variant-a': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the W-shaped graph touching the axis, never the answer or the factored form.
export const Thumb: React.FC = () => {
  const ux = 124;
  const uy = 31;
  const x0 = 10;
  const base = 360;
  const px = (x: number) => x0 + (x + 1.05) * ux;
  const py = (y: number) => base - y * uy;
  const d = range(121).map((k) => {
    const x = -1.05 + (5.1 * k) / 120;
    return `${k === 0 ? 'M' : 'L'} ${px(x).toFixed(1)} ${py(QF(x)).toFixed(1)}`;
  });
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Add the', <span style={{ color: R }}>squares?</span>]}>
      <div style={{ width: 660, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20 }}>
        <div style={{ whiteSpace: 'nowrap' }}><Tex tex={EQ} size={42} /></div>
        <svg width={660} height={440} viewBox="0 0 660 440">
          <line x1={0} y1={base} x2={660} y2={base} stroke={C.ink} strokeWidth={10} strokeLinecap="round" />
          <path d={d.join(' ')} fill="none" stroke={P} strokeWidth={15} strokeLinecap="round" strokeLinejoin="round" />
          {ROOTS.map((r, i) => (
            <g key={i}>
              <circle cx={px(r)} cy={base} r={22} fill={G} stroke="#fff" strokeWidth={6} />
              <text x={px(r)} y={base + 72} fontSize={64} fontWeight={900} textAnchor="middle" fill={G}>?</text>
            </g>
          ))}
        </svg>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
