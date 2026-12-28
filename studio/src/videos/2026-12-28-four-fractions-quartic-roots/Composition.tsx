import { Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { PACIFICO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-28-four-fractions-quartic-roots';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const G = '#0cc281'; // u1 and its roots
const V = '#7b61ff'; // u2 and its roots
const R = '#ef4343'; // traps
const INF = 1e9;
const col = (c: string, s: string) => T`{\color{${c}}${s}}`;
const EQ = T`x^4-4x^3+7x^2-6x+1=0`;
const SUM = T`\displaystyle\sum_{i=1}^{4}\dfrac{1}{r_i^2-2r_i+5}`;

// ---------- word timing (words.json) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));

/** Scene-relative frame of a spoken phrase in line i (throws when not spoken). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frames of a run of spoken words in order. */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const toks = after.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
    for (let k = 0; k + toks.length <= ws.length; k++) {
      if (toks.every((t, j) => ws[k + j][0] === t)) { cur = k + toks.length; break; }
    }
    if (!cur) throw new Error(`after "${after}" not in line ${i} of ${s.id}`);
  }
  return words.split(' ').map((w) => {
    let k = cur;
    while (k < ws.length && ws[k][0] !== w) k++;
    if (k >= ws.length) throw new Error(`word "${w}" not found in line ${i} of ${s.id}`);
    cur = k + 1;
    return s.lines[i].from + ws[k][1];
  });
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- building blocks ----------
const E: React.FC<{ x: number; y: number; tex: string; start: number; size?: number; color?: string; out?: number; center?: boolean }> = ({ x, y, tex, start, size = 64, color = C.ink, out = INF, center }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: center ? 'translateX(-50%)' : undefined }}>
      <div style={{ ...s, opacity: o }}>
        <Tex tex={tex} size={size} color={color} />
      </div>
    </div>
  );
};

type Part = [string, number];
/** Several KaTeX parts on one baseline, each fading in when spoken. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; out?: number }> = ({ x, y, parts, size = 64, center, color = C.ink, out = INF }) => {
  const f = useCurrentFrame();
  const o0 = 1 - ease(f, out, 10);
  if (f < parts[0][1] || o0 <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 16, alignItems: 'baseline', transform: center ? 'translateX(-50%)' : undefined, opacity: o0 }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          <Tex tex={i > 0 && /^[+-]/.test(t) && !parts[i - 1][0].endsWith('=') ? `${t[0]}\\:${t.slice(1)}` : t} size={size} color={color} />
        </span>
      ))}
    </div>
  );
};

const Tag: React.FC<{ x: number; y: number; start: number; color?: string; fg?: string; size?: number; out?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, start, color = C.card, fg = C.ink, size = 48, out = INF, center, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: center ? 'translateX(-50%)' : undefined }}>
      <div style={{ ...s, opacity: o, background: color, color: fg, borderRadius: 999, padding: '8px 28px', fontSize: Math.max(48, size), fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>{children}</div>
    </div>
  );
};

const Tile: React.FC<{ x: number; y: number; tex: string; color: string; start: number; op?: number; size?: number; w?: number; h?: number; out?: number }> = ({ x, y, tex, color, start, op = 1, size = 56, w = 150, h = 185, out = INF }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * op * (1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, display: 'flex', alignItems: 'center', justifyContent: 'center', background: C.card, borderRadius: 24, border: `6px solid ${color}`, boxShadow: '0 6px 18px rgba(30,40,80,0.08)', transform: s.transform, opacity: o }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Plus: React.FC<{ x: number; y: number; start: number; out?: number }> = ({ x, y, start, out = INF }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 8) * (1 - ease(f, out, 10));
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x - 30, top: y - 40, width: 60, textAlign: 'center', fontSize: 64, fontWeight: 900, color: C.muted, opacity: o }}>+</div>;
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
        <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${s})`, background: C.green, color: '#fff', borderRadius: 40, padding: '36px 44px', display: 'flex', alignItems: 'center', gap: 26, fontSize: 110, fontWeight: 900, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>
          {children}
        </div>
      )}
    </>
  );
};

const Cross: React.FC<{ size?: number }> = ({ size = 64 }) => (
  <svg width={size} height={size} viewBox="0 0 54 54"><circle cx={27} cy={27} r={27} fill={R} /><path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} strokeLinecap="round" /></svg>
);

const CHOICES = [T`\dfrac{7}{11}`, T`\dfrac{10}{11}`, T`\dfrac{12}{11}`, T`\dfrac{14}{11}`, T`\dfrac{18}{11}`];
const ChoiceRow: React.FC<{ cx: number; y: number; starts: number[]; size?: number; left?: boolean; shown?: number }> = ({ cx, y, starts, size = 52, left, shown }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: cx, top: y, transform: left ? undefined : 'translateX(-50%)', display: 'flex', gap: 22 }}>
      {CHOICES.map((c, i) => {
        const lit = ease(f, starts[i], 8) * (1 - ease(f, starts[i] + 50, 12));
        return (
          <div key={i} style={{ ...fadeUp(f, shown ?? starts[i] - 8, 10), whiteSpace: 'nowrap', background: C.card, borderRadius: 18, padding: '12px 24px', fontWeight: 800, border: `5px solid ${lit > 0.5 ? C.amber : 'transparent'}`, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: C.muted, fontSize: 48, marginRight: 12 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={size} />
          </div>
        );
      })}
    </div>
  );
};

const TermEq: React.FC<{ y: number; terms: string[]; size: number; lit: [number, number][] }> = ({ y, terms, size, lit }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 960, top: y, transform: 'translateX(-50%)', display: 'flex', gap: 14, whiteSpace: 'nowrap' }}>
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

/** u-tree: two u values, two "root" dots each. */
const Tree: React.FC<{ y: number; dx: number; dy: number; starts: number[]; labelAt?: number; cx1?: number; cx2?: number }> = ({ y, dx, dy, starts, labelAt, cx1 = 600, cx2 = 1320 }) => {
  const f = useCurrentFrame();
  const nodes = [{ cx: cx1, c: G, t: T`u_1`, s: starts[0] }, { cx: cx2, c: V, t: T`u_2`, s: starts[2] }];
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        {nodes.map((n, k) =>
          [-1, 1].map((d, j) => {
            const a = ease(f, starts[k * 2 + 1] + j * 6, 14);
            return (
              <g key={`${k}${j}`} opacity={a}>
                <line x1={n.cx} y1={y + 44} x2={n.cx + d * dx} y2={y + dy} stroke={n.c} strokeWidth={7} strokeLinecap="round" />
                <circle cx={n.cx + d * dx} cy={y + dy} r={20} fill={n.c} />
              </g>
            );
          }),
        )}
      </svg>
      {nodes.map((n, k) => (
        <div key={k}>
          <div style={{ position: 'absolute', left: n.cx - 50, top: y - 50, width: 100, height: 100, borderRadius: '50%', background: n.c, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, n.s, 8), transform: `scale(${Math.min(1.1, pop(f, n.s))})` }}>
            <Tex tex={n.t} size={60} color="#fff" />
          </div>
          {[-1, 1].map((d, j) => (
            <div key={j} style={{ position: 'absolute', left: n.cx + d * dx - 70, top: y + dy + 28, width: 140, textAlign: 'center', fontSize: 48, fontWeight: 800, color: n.c, opacity: ease(f, labelAt ?? starts[k * 2 + 1] + j * 6, 10) }}>root</div>
          ))}
        </div>
      ))}
    </>
  );
};

// ---------- scenes ----------
// number line to scale: 160 px per unit, x = 1 at px 960, line at y = 600
const DOTS = [{ x: 834, y: 600, off: false }, { x: 1086, y: 600, off: false }, { x: 960, y: 396, off: true }, { x: 960, y: 804, off: true }];

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const p0 = at(scene, 0, 0.12);
  const pulse = (f >= p0 && f < p0 + 70 ? Math.sin((Math.PI * (f - p0)) / 35) : 0);
  return (
    <>
      <E x={960} center y={110} tex={EQ} start={-20} size={76} />
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        <line x1={700} y1={600} x2={1220} y2={600} stroke={C.ink} strokeWidth={6} strokeLinecap="round" opacity={ease(f, 0, 14)} />
        {DOTS.map((d, i) => (
          <circle key={i} cx={d.x} cy={d.y} r={20 + (d.off ? 8 * Math.max(0, pulse) : 0)} fill={C.ink} opacity={ease(f, 4 + i * 4, 8)} />
        ))}
      </svg>
      <Tag x={1010} y={370} start={at(scene, 0, 0.3)} fg={R} size={48}>not real</Tag>
      <Tag x={1010} y={775} start={at(scene, 0, 0.36)} fg={R} size={48}>not real</Tag>
      {range(4).map((i) => (
        <Tile key={i} x={1320 + i * 150} y={600} tex={T`\dfrac{1}{\square}`} color={C.ink} start={wf(scene, 1, 'fractions', 0, i * 8)} w={110} h={170} size={56} />
      ))}
      {range(3).map((i) => (
        <Plus key={i} x={1320 + i * 150 + 75} y={600} start={wf(scene, 1, 'fractions', 0, 12 + i * 8)} />
      ))}
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w1 = sq(scene, 1, 'fourth four cubed seven squared');
  const w2 = sq(scene, 2, 'six one zero');
  const lw = (t: number): [number, number] => [t - 4, t + 40];
  const glow = (a: number, b: number) => `rgba(12,194,129,${0.2 * ease(f, a, 6) * (1 - ease(f, b, 10))})`;
  return (
    <>
      <div style={{ position: 'absolute', left: 320, top: 370, transform: 'translateX(-50%)', textAlign: 'center', opacity: ease(f, 6, 10) * (1 - ease(f, at(scene, 1, 0.1), 10)) }}>
        <div style={{ fontFamily: PACIFICO, fontSize: 110, color: V }}>Vantee</div>
        <div style={{ fontSize: 48, fontWeight: 700, color: C.muted, marginTop: -6 }}>your math tutor</div>
      </div>
      <TermEq y={120} size={84} terms={['x^4', '-4x^3', '+7x^2', '-6x', '+1', '=0']} lit={[lw(w1[0]), lw(w1[2]), lw(w1[4]), lw(w2[0]), lw(w2[1]), lw(w2[2])]} />
      <div style={{ position: 'absolute', left: 960, top: 245, transform: 'translateX(-50%)', whiteSpace: 'nowrap' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 24, borderRadius: 14, padding: '0 14px', background: glow(wf(scene, 3, 'four'), at(scene, 4, 0)) }}>
          <span style={{ fontSize: 58, fontWeight: 800 }}>4 complex roots:</span>
          <Tex tex={T`r_1,\ r_2,\ r_3,\ r_4`} size={64} />
        </div>
      </div>
      <div style={{ position: 'absolute', left: 620, top: 345, width: 680, height: 275, borderRadius: 18, background: glow(wf(scene, 4, 'one'), at(scene, 5, 0)) }} />
      <E x={960} center y={335} tex={SUM} start={-20} size={76} />
      <ChoiceRow cx={960} y={640} size={48} shown={-20} starts={[...sq(scene, 5, 'seven ten twelve'), ...sq(scene, 6, 'fourteen eighteen')]} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tx = (i: number) => 960 + (i - 1.5) * 440;
  const L1 = at(scene, 1, 0);
  const L2 = at(scene, 2, 0);
  const box = f >= wf(scene, 2, 'squared');
  return (
    <>
      {range(4).map((i) => (
        <Tile key={i} x={tx(i)} y={230} tex={i === 0 && box ? col(C.ink, T`\dfrac{1}{${col(C.amber, 'r_1^2-2r_1')}+5}`) : T`\dfrac{1}{r_${i + 1}^2-2r_${i + 1}+5}`} color={i === 0 && box ? C.amber : C.ink} start={wf(scene, 0, 'four', 0, 6 + i * 12)} w={400} h={190} size={48} />
      ))}
      {range(3).map((i) => (
        <Plus key={i} x={tx(i) + 220} y={230} start={wf(scene, 0, 'four', 0, 14 + i * 12)} />
      ))}
      <Tag x={960} y={470} center start={wf(scene, 1, 'square')} out={L2} color={C.violetSoft} fg={V}>complex roots: √−1 is allowed</Tag>
      <Tag x={960} y={570} center start={wf(scene, 1, 'same')} out={L2} color={C.card}>same algebra rules</Tag>
      <E x={960} center y={350} tex={EQ} start={-20} size={72} />
      <E x={960} center y={490} tex={T`\boxed{r^2-2r}\ ?`} start={wf(scene, 2, 'squared')} size={84} color={C.amber} />
      <ChoiceRow cx={960} y={675} starts={[-90, -90, -90, -90, -90]} size={48} />
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <>
    <E x={110} y={130} tex={EQ} start={-20} size={64} />
    <E x={110} y={260} tex={SUM} start={-20} size={72} />
    <ChoiceRow cx={110} left y={560} starts={[-90, -90, -90, -90, -90]} size={52} />
    <Countdown scene={scene} seconds={5} x={1520} y={470} tick={TICK} />
  </>
);

// ----- solution 1 -----
const Sol1Group: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L4 = at(scene, 4, 0);
  const L7 = at(scene, 7, 0);
  const u1 = wf(scene, 5, 'u one');
  const u2 = wf(scene, 5, 'u two');
  const sq1 = sq(scene, 7, 'one two two');
  const wait = ease(f, L7, 10);
  return (
    <>
      <E x={960} center y={115} tex={EQ} start={-20} size={56} />
      <E x={960} center y={210} tex={T`u=x^2-2x`} start={wf(scene, 0, 'letter')} size={72} color={C.amber} />
      <E x={960} center y={315} tex={T`u^2=x^4-4x^3+4x^2`} start={wf(scene, 1, 'square')} size={68} out={L4} />
      <E x={960} center y={425} tex={T`\boxed{x^4-4x^3+4x^2}+3x^2-6x+1=0`} start={wf(scene, 2, 'three')} size={68} out={L4} />
      <E x={960} center y={560} tex={T`7x^2=4x^2+3x^2`} start={wf(scene, 2, 'three')} size={64} out={L4} />
      <EqSplit x={960} center y={670} out={L4} size={68} parts={[[T`3x^2-6x=`, wf(scene, 3, 'and')], [T`3(x^2-2x)`, wf(scene, 3, 'three', 0, 0, 1)], [T`=3u`, wf(scene, 3, 'just')]]} />
      <E x={960} center y={340} tex={T`u^2+3u+1=0`} start={wf(scene, 4, 'so')} size={104} out={L7} />
      <E x={700} center y={540} tex={T`u_1`} start={u1} size={96} color={G} out={L7} />
      <E x={1220} center y={540} tex={T`u_2`} start={u2} size={96} color={V} out={L7} />
      <E x={700} center y={700} tex={T`x^2-2x-u_1=0`} start={wf(scene, 6, 'solve')} size={72} color={G} out={L7} />
      <Tag x={1300} y={705} center start={wf(scene, 6, 'quadratic')} out={L7} color={C.card}>quadratic: 2 roots</Tag>
      <div style={{ opacity: wait }}>
        <Tree y={400} dx={150} dy={190} starts={[wf(scene, 7, 'u one'), sq1[0], wf(scene, 7, 'u two'), sq1[2]]} />
      </div>
    </>
  );
};

const Sol1Add: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1, 0);
  const L5 = at(scene, 5, 0);
  const L8 = at(scene, 8, 0);
  const starts0 = [wf(scene, 0, 'same'), wf(scene, 0, 'twice'), wf(scene, 0, 'same', 0, 10), wf(scene, 0, 'twice', 0, 10)];
  const [t1a, t1b] = [wf(scene, 3, 'front'), wf(scene, 3, 'last')];
  const f = useCurrentFrame();
  const poly = T`(u-u_1)(u-u_2)=u^2\:${col(f >= t1a ? G : C.ink, T`-\:(u_1+u_2)u`)}+${f >= t1b ? col(V, T`u_1u_2`) : T`u_1u_2`}`;
  const sq4 = sq(scene, 4, 'three product one', 'the sum');
  return (
    <>
      <E x={960} center y={125} tex={T`\dfrac{1}{r^2-2r+5}=\dfrac{1}{u+5}`} start={wf(scene, 0, 'each')} size={76} out={L1} />
      {range(4).map((i) => (
        <Tile key={i} x={960 + (i - 1.5) * 410} y={440} tex={i < 2 ? T`\dfrac{1}{u_1+5}` : T`\dfrac{1}{u_2+5}`} color={i < 2 ? G : V} start={starts0[i]} w={300} h={190} size={56} out={L1} />
      ))}
      {range(3).map((i) => (
        <Plus key={i} x={960 + (i - 1.5) * 410 + 205} y={440} start={starts0[i + 1]} out={L1} />
      ))}
      <E x={960} center y={110} tex={T`2\left(\dfrac{1}{u_1+5}+\dfrac{1}{u_2+5}\right)`} start={wf(scene, 1, 'times')} size={60} />
      <E x={960} center y={350} tex={poly} start={wf(scene, 2, 'multiply')} size={64} out={L5} />
      <E x={960} center y={470} tex={T`u^2\:${col(G, T`+\:3u`)}+${col(V, '1')}`} start={wf(scene, 4, 'match')} size={64} out={L5} />
      <E x={560} center y={610} tex={T`u_1+u_2=-3`} start={sq4[0]} size={64} color={G} out={L5} />
      <E x={1360} center y={610} tex={T`u_1u_2=1`} start={sq4[2]} size={64} color={V} out={L5} />
      <E x={1500} center y={360} tex={T`u_1+u_2=-3`} start={L5} size={60} color={G} out={L8} />
      <E x={1500} center y={460} tex={T`u_1u_2=1`} start={L5} size={60} color={V} out={L8} />
      <E x={110} y={330} tex={T`\dfrac{(u_1+5)+(u_2+5)}{(u_1+5)(u_2+5)}`} start={wf(scene, 5, 'pair')} size={68} out={L8} />
      <EqSplit x={110} y={535} out={L8} parts={[[T`(u_1+5)+(u_2+5)=`, wf(scene, 5, 'top')], [T`-3+10`, wf(scene, 5, 'minus')], [T`=7`, wf(scene, 5, 'seven')]]} />
      <EqSplit x={110} y={645} out={L8} parts={[[T`(u_1+5)(u_2+5)=`, wf(scene, 6, 'new')], [T`u_1u_2`, wf(scene, 6, 'times')], [T`+5(u_1+u_2)`, wf(scene, 6, 'five')], [T`+25`, wf(scene, 6, 'twenty')]]} />
      <EqSplit x={110} y={750} out={L8} parts={[[T`=1`, wf(scene, 7, 'one')], [T`-15`, wf(scene, 7, 'fifteen')], [T`+25`, wf(scene, 7, 'twenty')], [T`=11`, wf(scene, 7, 'eleven')]]} />
      <EqSplit x={960} center y={380} parts={[[T`=2\cdot\dfrac{7}{11}`, wf(scene, 8, 'seven')], [T`=\dfrac{14}{11}`, wf(scene, 8, 'fourteen')]]} size={92} />
      <Badge x={1500} y={640} start={wf(scene, 8, 'd')}>
        <span>D</span>
        <Tex tex={T`\dfrac{14}{11}`} size={100} color="#fff" />
      </Badge>
    </>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; start: number; color: string; title: string; sub: string; big: string }> = ({ x, y, w, start, color, title, sub, big }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, ...fadeUp(f, start), background: C.card, borderRadius: 28, padding: '28px 36px', textAlign: 'center', boxShadow: '0 6px 24px rgba(30,40,80,0.1)', border: `6px solid ${color}` }}>
      <div style={{ fontSize: 56, fontWeight: 900, color }}>{title}</div>
      <div style={{ marginTop: 14 }}><Tex tex={big} size={64} color={color} /></div>
      <div style={{ fontSize: 48, fontWeight: 700, marginTop: 14 }}>{sub}</div>
    </div>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const L5 = at(scene, 5, 0);
  const L7 = at(scene, 7, 0);
  const L9 = at(scene, 9, 0);
  return (
    <>
      <E x={110} y={130} tex={T`\dfrac{1}{\boxed{x^2-2x+5}}`} start={0} size={64} color={C.ink} out={L7} />
      <E x={700} y={150} tex={T`v=x^2-2x+5=u+5`} start={wf(scene, 1, 'let')} size={68} color={V} out={L7} />
      <E x={700} y={250} tex={T`u=v-5`} start={wf(scene, 1, 'minus')} size={68} color={V} out={L7} />
      <E x={960} center y={430} tex={T`(v-5)^2+3(v-5)+1=0`} start={wf(scene, 2, 'put')} size={72} out={L7} />
      <EqSplit x={960} center y={540} out={L5} parts={[[T`(v-5)^2=`, wf(scene, 3, 'square')], [T`v^2`, wf(scene, 3, 'squared')], [T`-10v`, wf(scene, 3, 'ten')], [T`+25`, wf(scene, 3, 'twenty')]]} />
      <EqSplit x={960} center y={640} out={L5} parts={[[T`3(v-5)=`, wf(scene, 4, 'three')], [T`3v`, wf(scene, 4, 'three', 0, 0, 1)], [T`-15`, wf(scene, 4, 'fifteen')], [T`\;+1`, wf(scene, 4, 'one')]]} />
      <E x={960} center y={560} tex={T`v^2-7v+11=0`} start={wf(scene, 5, 'collect')} size={96} out={L7} />
      <E x={560} center y={730} tex={T`v_1+v_2=7`} start={wf(scene, 6, 'seven')} size={68} color={V} out={L7} />
      <E x={1340} center y={730} tex={T`v_1v_2=11`} start={wf(scene, 6, 'eleven')} size={68} color={V} out={L7} />
      <EqSplit x={960} center y={250} out={L9} size={72} parts={[[T`\dfrac{1}{v_1}+\dfrac{1}{v_2}=`, wf(scene, 7, 'one')], [T`\dfrac{v_1+v_2}{v_1v_2}`, wf(scene, 7, 'sum')], [T`=\dfrac{7}{11}`, wf(scene, 7, 'seven')]]} />
      <EqSplit x={960} center y={520} out={L9} size={88} parts={[[T`2\cdot\dfrac{7}{11}`, wf(scene, 8, 'double')], [T`=\dfrac{14}{11}`, wf(scene, 8, 'fourteen')]]} />
      <Card x={130} y={300} w={780} start={wf(scene, 9, 'which')} color={G} title="Name the piece" big={T`u=x^2-2x`} sub="then use sums and products" />
      <Card x={1010} y={300} w={780} start={wf(scene, 9, 'name')} color={V} title="Name the whole bottom" big={T`v=x^2-2x+5`} sub="no long product" />
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cardAt = [wf(scene, 0, 'seven'), wf(scene, 2, 'ten'), wf(scene, 3, 'twelve'), wf(scene, 4, 'eighteen')];
  const cardEnd = [at(scene, 2, 0), at(scene, 3, 0), at(scene, 4, 0), INF];
  const cards = [
    { letter: 'A', tex: T`\dfrac{7}{11}` },
    { letter: 'B', tex: T`\dfrac{5+5}{11}` },
    { letter: 'C', tex: T`2\cdot\dfrac{6}{11}` },
    { letter: 'E', tex: T`2\cdot\dfrac{-1+10}{11}` },
  ];
  const second = ease(f, wf(scene, 1, 'each'), 16);
  const x = (i: number) => 960 + (i - 1.5) * 380;
  return (
    <>
      {cards.map((c, i) => {
        const o = ease(f, cardAt[i], 10) * (1 - ease(f, cardEnd[i], 10));
        if (o <= 0) return null;
        return (
          <div key={i} style={{ position: 'absolute', left: 960, top: 130, transform: `translateX(-50%) translateY(${(1 - o) * 24}px)`, opacity: o, background: C.card, border: `6px solid ${R}`, borderRadius: 30, padding: '18px 48px', display: 'flex', alignItems: 'center', gap: 34, boxShadow: '0 8px 28px rgba(239,67,67,0.16)', whiteSpace: 'nowrap' }}>
            <span style={{ fontSize: 64, fontWeight: 900, color: R }}>{c.letter}</span>
            <Tex tex={c.tex} size={84} />
            <Cross />
          </div>
        );
      })}
      <E x={960} center y={400} tex={T`\cancel{-3+10=6}`} start={wf(scene, 3, 'six')} out={at(scene, 4, 0)} size={64} color={R} />
      {range(4).map((i) => (
        <Tile key={i} x={x(i)} y={610} tex={i < 2 ? T`\dfrac{1}{u_1+5}` : T`\dfrac{1}{u_2+5}`} color={i < 2 ? G : V} start={i % 2 === 0 ? -20 : wf(scene, 1, 'each')} op={i % 2 === 0 ? 1 : second} w={300} h={190} size={56} />
      ))}
      <Tag x={960} y={740} center start={wf(scene, 1, 'counts')} out={at(scene, 2, 0)} color={C.violetSoft} fg={V}>each u counts twice</Tag>
      <E x={960} center y={720} tex={T`u_1+u_2=-3`} start={wf(scene, 5, 'three')} size={80} color={G} />
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const a = sq(scene, 0, 'fourth four cubed nine squared');
  const b = sq(scene, 1, 'ten two zero');
  const lw = (t: number): [number, number] => [t - 4, t + 40];
  return (
    <>
      <TermEq y={160} size={84} terms={['x^4', '+4x^3', '+9x^2', '+10x', '+2', '=0']} lit={[lw(a[0]), lw(a[2]), lw(a[4]), lw(b[0]), lw(b[1]), lw(b[2])]} />
      <Tag x={960} y={300} center start={wf(scene, 2, 'four')} color={C.card}>4 complex roots</Tag>
      <E x={960} center y={430} tex={T`\displaystyle\sum\dfrac{1}{r^2+2r+7}=\,?`} start={wf(scene, 2, 'one')} size={84} />
    </>
  );
};

const Try2: SceneComponent = ({ scene }) => (
  <>
    <E x={110} y={190} tex={T`x^4+4x^3+9x^2+10x+2=0`} start={-20} size={64} />
    <E x={110} y={340} tex={T`\displaystyle\sum\dfrac{1}{r^2+2r+7}=\,?`} start={-20} size={80} />
    <Countdown scene={scene} seconds={5} x={1520} y={470} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1, 0);
  const L2 = at(scene, 2, 0);
  const L3 = at(scene, 3, 0);
  const x2 = wf(scene, 0, 'x', 0, 0, 1);
  return (
    <>
      <E x={960} center y={90} tex={T`x^4+4x^3+9x^2+10x+2=0`} start={-20} size={56} />
      <E x={960} center y={170} tex={T`u=x^2+2x`} start={wf(scene, 0, 'let')} size={64} color={C.amber} out={L1} />
      <E x={960} center y={270} tex={T`u^2=x^4+4x^3+4x^2`} start={x2} size={60} out={L1} />
      <E x={960} center y={370} tex={T`5x^2+10x+2=5u+2`} start={wf(scene, 0, 'equation')} size={60} out={L1} />
      <E x={960} center y={470} tex={T`u^2+5u+2=0`} start={wf(scene, 0, 'five')} size={76} out={L2} />
      <E x={960} center y={190} tex={T`v=u+7`} start={wf(scene, 1, 'plus')} size={72} color={V} out={L3} />
      <E x={960} center y={300} tex={T`u=v-7`} start={wf(scene, 1, 'minus')} size={72} color={V} out={L3} />
      <E x={960} center y={400} tex={T`(v-7)^2+5(v-7)+2=0`} start={wf(scene, 2, 'we')} size={68} out={L3} />
      <EqSplit x={960} center y={540} out={L3} parts={[[T`(v^2-14v+49)`, wf(scene, 2, 'get')], [T`+(5v-35)`, wf(scene, 2, 'five')], [T`+2=0`, wf(scene, 2, 'two')]]} />
      <E x={960} center y={230} tex={T`v^2-9v+16=0`} start={wf(scene, 3, 'squared')} size={92} />
      <E x={560} center y={410} tex={T`v_1+v_2=9`} start={wf(scene, 3, 'nine', 0, 0, 1)} size={68} color={V} />
      <E x={1360} center y={410} tex={T`v_1v_2=16`} start={wf(scene, 3, 'sixteen', 0, 0, 1)} size={68} color={V} />
      <EqSplit x={960} center y={570} size={88} parts={[[T`2\cdot\dfrac{9}{16}`, wf(scene, 4, 'nine')], [T`=\dfrac{18}{16}`, wf(scene, 4, 'eighteen')], [T`=\dfrac{9}{8}`, wf(scene, 4, 'eight')]]} />
      <Badge x={1680} y={670} start={lineEnd(scene, 4)}>
        <Tex tex={T`\dfrac{9}{8}`} size={100} color="#fff" />
      </Badge>
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t1 = wf(scene, 1, 'sum');
  const rs = wf(scene, 1, 'count');
  return (
    <>
      <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, at(scene, 2, 0), 10) }}>
      <Tag x={960} y={110} center start={wf(scene, 0, 'letter')} color={C.violetSoft} fg={V}>a piece repeats: give it one letter</Tag>
      <E x={960} center y={200} tex={T`x^4-4x^3+7x^2-6x+1`} start={0} size={76} />
      <E x={960} center y={275} tex={T`\downarrow`} start={wf(scene, 0, 'smaller')} size={60} color={C.muted} />
      <E x={960} center y={380} tex={T`u^2+3u+1`} start={wf(scene, 0, 'smaller')} size={92} color={G} />
      <Tag x={960} y={506} center start={t1} color={C.card}>sum and product</Tag>
      <Tree y={640} dx={110} dy={95} cx1={600} cx2={1320} starts={[t1 + 6, rs, t1 + 16, rs + 12]} />
      <Tag x={960} y={655} center start={rs} color={C.card}>2 roots each</Tag>
      </div>
      <SignOff start={at(scene, 2, 0.1)} text="Happy solving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-group': Sol1Group,
  'sol1-add': Sol1Add,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the number line with two roots on it and two off it; no answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Two', 'Aren\u2019t', <span key="r" style={{ color: R }}>Real</span>]}>
    <div style={{ width: 676, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20 }}>
      <div style={{ whiteSpace: 'nowrap' }}><Tex tex={EQ} size={40} /></div>
      <svg width={600} height={420} viewBox="0 0 600 420">
        <line x1={110} y1={210} x2={490} y2={210} stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
        {[[218, 210, C.ink], [422, 210, C.ink], [320, 40, R], [320, 380, R]].map(([x, y, c], i) => (
          <circle key={i} cx={x as number} cy={y as number} r={22} fill={c as string} />
        ))}
      </svg>
    </div>
  </ThumbFrame>
);

export type { Scene };
