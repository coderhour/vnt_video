import { Audio, Easing, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Check, Mark, Pill, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-15-even-split-trap';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const RED = C.red;
const GRN = C.green;
const VIO = C.violet;
const AMB = C.amber;
const BLU = C.blue;
const col = (c: string, t: string) => String.raw`\textcolor{${c}}{${t}}`;
const P = col(VIO, 'p');

// ---------- helpers ----------
type Align = 'c' | 'l' | 'r';
/** A KaTeX row at (x, y): x is the centre ('c'), left edge ('l') or right edge ('r'); fades up at `start`, out at `out`. */
const TR: React.FC<{ y: number; tex: string; size?: number; color?: string; start: number; x?: number; align?: Align; out?: number; opacity?: number; dur?: number; style?: React.CSSProperties }> = ({
  y, tex, size = 64, color, start, x = 960, align = 'c', out, opacity = 1, dur = 14, style,
}) => {
  const f = useCurrentFrame();
  const p = ease(f, start, dur);
  const o = p * (out === undefined ? 1 : 1 - ease(f, out, 12)) * opacity;
  if (o <= 0) return null;
  const box: React.CSSProperties = align === 'c' ? { left: x - 960, width: 1920, justifyContent: 'center' } : align === 'l' ? { left: x, width: 1920, justifyContent: 'flex-start' } : { left: x - 1920, width: 1920, justifyContent: 'flex-end' };
  return (
    <div style={{ position: 'absolute', top: y, display: 'flex', whiteSpace: 'nowrap', ...box, opacity: o, transform: `translateY(${(1 - p) * 20}px)`, ...style }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

/** Crossfade between two rows at the same spot (A fades out as B fades in). */
const Swap: React.FC<{ y: number; a: string; b: string; at: number; size?: number; x?: number; align?: Align; start?: number; dur?: number }> = ({ y, a, b, at: t, size = 70, x = 960, align = 'c', start = 0, dur = 14 }) => (
  <>
    <TR y={y} tex={a} size={size} start={start} x={x} align={align} out={t} />
    <TR y={y} tex={b} size={size} start={t} x={x} align={align} dur={dur} />
  </>
);

const Card: React.FC<{ x: number; y: number; w: number; h?: number; start: number; out?: number; border?: string; bg?: string; children: React.ReactNode; style?: React.CSSProperties }> = ({
  x, y, w, h, start, out, border = C.line, bg = C.card, children, style,
}) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: bg, border: `5px solid ${border}`, borderRadius: 28, boxShadow: '0 8px 28px rgba(30,40,80,0.09)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap', gap: 6, padding: '14px 24px', opacity: o, transform: `translateY(${(1 - ease(f, start, 12)) * 22}px)`, ...style }}>
      {children}
    </div>
  );
};

const Cross: React.FC<{ start: number; size?: number }> = ({ start, size = 80 }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  if (s <= 0) return null;
  return (
    <svg width={size} height={size} viewBox="0 0 54 54" style={{ transform: `scale(${s})`, flex: 'none' }}>
      <circle cx={27} cy={27} r={27} fill={RED} />
      <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6.5} strokeLinecap="round" />
    </svg>
  );
};

const Cap: React.FC<{ x: number; y: number; w?: number; start: number; size?: number; color?: string; align?: 'left' | 'center'; out?: number; children: React.ReactNode }> = ({ x, y, w = 600, start, size = 44, color = C.muted, align = 'center', out, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return <Text x={x} y={y} w={w} size={size} color={color} align={align} style={{ opacity: o, whiteSpace: 'nowrap' }}>{children}</Text>;
};

/** The question, as shown on every early scene. */
const QBlock: React.FC<{ cx: number; y: number; start: number; size?: number; ask?: boolean }> = ({ cx, y, start, size = 76, ask = true }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: cx - 450, top: y, width: 900, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, ...fadeUp(f, start) }}>
      <Tex tex="x+y=6" size={size} />
      <Tex tex="(x^2+4)(y^2+4)" size={size} />
      {ask && <div style={{ fontSize: 54, fontWeight: 800, color: C.muted }}>smallest = <span style={{ color: VIO }}>?</span></div>}
    </div>
  );
};

const CH = ['100', '144', '160', '169', '196'];
/** Choice row; lit(i) in 0..1 lights a choice in a neutral violet while it is read. */
const ChoiceRow: React.FC<{ x: number; y: number; w: number; h: number; size: number; start: number; lit?: (i: number) => number }> = ({ x, y, w, h, size, start, lit }) => {
  const f = useCurrentFrame();
  const gap = 20;
  return (
    <>
      {CH.map((c, i) => {
        const l = lit ? lit(i) : 0;
        return (
          <div key={i} style={{ position: 'absolute', left: x + i * (w + gap), top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: 24, background: l > 0 ? `rgba(123,97,255,${0.06 + 0.12 * l})` : C.card, border: `5px solid ${l > 0 ? `rgba(123,97,255,${0.15 + 0.85 * l})` : C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16, transform: `scale(${1 + 0.05 * l})`, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', ...fadeUp(f, start + i * 3, 10) }}>
            <span style={{ color: l > 0 ? VIO : C.muted, fontSize: 48, fontWeight: 900 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={size} />
          </div>
        );
      })}
    </>
  );
};
const win = (f: number, s: number, e: number, last = false) => ease(f, s, 6) * (last ? 1 : 1 - ease(f, e, 8));

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const bx = (v: number) => 260 + v * (1400 / 6);
  const w = ease(f, at(scene, 1, 0.05), 40);
  return (
    <>
      <Card x={90} y={130} w={760} h={420} start={0} border={C.line}>
        <Tex tex="x+y=6" size={84} />
        <Tex tex="(x^2+4)(y^2+4)" size={84} />
        <div style={{ fontSize: 58, fontWeight: 800, color: C.muted }}>smallest = <span style={{ color: VIO }}>?</span></div>
      </Card>
      <Card x={890} y={170} w={980} h={160} start={at(scene, 0, 0.05)} border={RED} bg="#fff5f5" style={{ flexDirection: 'row', gap: 26 }}>
        <Tex tex={String.raw`x=3,\ y=3\ \to\ 13\times13=${col(RED, '169')}`} size={50} />
        <Cross start={at(scene, 0, 0.86)} />
      </Card>
      <Stage>
        {w > 0 && (
          <g>
            <rect x={bx(0)} y={660} width={(bx(3) - bx(0)) * w} height={90} rx={12} fill={BLU} opacity={0.9} />
            <rect x={bx(3)} y={660} width={(bx(6) - bx(3)) * w} height={90} rx={12} fill={AMB} opacity={0.9} />
            <line x1={bx(3)} y1={640} x2={bx(3)} y2={770} stroke="#fff" strokeWidth={6} opacity={w} />
          </g>
        )}
      </Stage>
      {w > 0.6 && (
        <>
          <Cap x={bx(1.5)} y={668} w={300} size={60} color="#fff" start={at(scene, 1, 0.3)}>3</Cap>
          <Cap x={bx(4.5)} y={668} w={300} size={60} color="#fff" start={at(scene, 1, 0.3)}>3</Cap>
          <TR y={580} tex="x" size={60} color={BLU} start={at(scene, 1, 0.3)} x={bx(1.5)} />
          <TR y={580} tex="y" size={60} color={AMB} start={at(scene, 1, 0.3)} x={bx(4.5)} />
          <Card x={bx(3) - 190} y={780} w={380} start={at(scene, 1, 0.55)} border={RED} bg="#fff5f5" style={{ padding: '4px 20px' }}>
            <div style={{ fontSize: 44, fontWeight: 900, color: RED }}>even split = trap</div>
          </Card>
        </>
      )}
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l3 = scene.lines[3].from, n3 = scene.lines[3].frames;
  const l4 = scene.lines[4].from, n4 = scene.lines[4].frames;
  const lit = (i: number) => {
    const wins: [number, number, boolean][] = [
      [l3 + n3 * 0.0, l3 + n3 * 0.3, false],
      [l3 + n3 * 0.3, l3 + n3 * 0.63, false],
      [l3 + n3 * 0.65, l3 + n3 * 1.0, false],
      [l4 + n4 * 0.0, l4 + n4 * 0.45, false],
      [l4 + n4 * 0.5, l4 + n4 * 1.0, false],
    ];
    const [s, e, last] = wins[i];
    return win(f, s, e, last);
  };
  return (
    <>
      <TR y={120} tex="x+y=6" size={88} start={0} />
      <Cap x={960} y={250} w={1200} size={52} color={C.ink} start={at(scene, 2, 0.0)}>What is the smallest possible value of</Cap>
      <TR y={320} tex="(x^2+4)(y^2+4)" size={96} start={at(scene, 2, 0.1)} />
      <Cap x={960} y={450} w={1200} size={50} start={at(scene, 1, 0.5)}>x and y are real numbers</Cap>
      <ChoiceRow x={112} y={560} w={312} h={150} size={72} start={at(scene, 1, 0.2)} lit={lit} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 130, textAlign: 'center', fontSize: 66, fontWeight: 700, ...fadeUp(f, 4) }}>
        x and y can be any <Mark on={at(scene, 0, 0.1)}>real numbers</Mark>
      </div>
      {['-2', '0.5', String.raw`\sqrt2`].map((t, i) => (
        <Card key={i} x={560 + i * 280} y={260} w={240} h={120} start={at(scene, 0, 0.4 + i * 0.15)} border={C.line}>
          <Tex tex={t} size={72} />
        </Card>
      ))}
      <div style={{ position: 'absolute', left: 0, right: 0, top: 480, textAlign: 'center', fontSize: 62, fontWeight: 700, ...fadeUp(f, at(scene, 1, 0.0)) }}>
        Rule: <Mark on={at(scene, 1, 0.1)}><Tex tex="x+y=6" size={72} /></Mark>
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 620, textAlign: 'center', fontSize: 62, fontWeight: 700, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 22, ...fadeUp(f, at(scene, 1, 0.45)) }}>
        Goal: the <Mark on={at(scene, 1, 0.55)}>smallest</Mark> value of <Tex tex="(x^2+4)(y^2+4)" size={72} />
      </div>
    </>
  );
};

// ---------- pause scenes ----------
const Try1: SceneComponent = ({ scene }) => (
  <>
    <QBlock cx={520} y={150} start={0} size={80} />
    <ChoiceRow x={112} y={720} w={312} h={120} size={64} start={0} />
    <Countdown scene={scene} seconds={5} x={1450} y={440} tick={TICK} />
  </>
);

// ---------- sol1-expand ----------
const SolExpand: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const terms: [string, number][] = [['x^2y^2', 0.08], ['+\\,4x^2', 0.34], ['+\\,4y^2', 0.6], ['+\\,16', 0.85]];
  const hl = ease(f, at(scene, 2, 0.05), 14);
  const T = (i: number) => {
    const s = pop(f, at(scene, 1, terms[i][1]));
    return { opacity: Math.min(1, s), transform: `scale(${0.6 + 0.4 * Math.min(1.1, s)})` };
  };
  return (
    <>
      <TR y={130} tex="(x^2+4)(y^2+4)" size={84} start={0} />
      <Cap x={960} y={250} w={800} size={44} start={at(scene, 0, 0.3)}>multiply it out</Cap>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 330, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 6, opacity: ease(f, at(scene, 1, 0), 8) }}>
        <Tex tex="=" size={78} />
        <span style={{ ...T(0), display: 'inline-block', padding: '0 12px' }}><Tex tex={terms[0][0]} size={78} /></span>
        <span style={{ display: 'inline-flex', background: `rgba(245,159,10,${0.2 * hl})`, borderRadius: 14, padding: '0 12px' }}>
          <span style={{ ...T(1), display: 'inline-block', padding: '0 8px' }}><Tex tex={terms[1][0]} size={78} /></span>
          <span style={{ ...T(2), display: 'inline-block', padding: '0 8px' }}><Tex tex={terms[2][0]} size={78} /></span>
        </span>
        <span style={{ ...T(3), display: 'inline-block', padding: '0 12px' }}><Tex tex={terms[3][0]} size={78} /></span>
      </div>
      <TR y={520} tex={String.raw`=x^2y^2+${col(AMB, '4(x^2+y^2)')}+16`} size={84} start={at(scene, 2, 0.35)} />
    </>
  );
};

// ---------- sol1-p ----------
const SolP: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sp = pop(f, at(scene, 0, 0.1));
  const t0 = at(scene, 4, 0.08), t1 = at(scene, 4, 0.5);
  const ty = interpolate(f, [t0, t1], [430, 560], { ...clamp, easing: Easing.bezier(0.33, 0, 0.2, 1) });
  const flip = f > (t0 + t1) / 2;
  const to = ease(f, t0 - 6, 6) * (1 - ease(f, t1 + 4, 8));
  return (
    <>
      {sp > 0 && (
        <div style={{ position: 'absolute', left: 80, top: 300, background: VIO, color: '#fff', borderRadius: 40, padding: '22px 44px', transform: `scale(${sp})`, transformOrigin: 'left center', boxShadow: '0 12px 30px rgba(123,97,255,0.35)' }}>
          <Tex tex="p=xy" size={104} />
        </div>
      )}
      <div style={{ position: 'absolute', left: 80, top: 530, fontSize: 44, fontWeight: 700, color: C.muted, opacity: ease(f, at(scene, 0, 0.5), 12) }}>one letter for the product</div>
      <Swap y={140} a={String.raw`x^2y^2+4(x^2+y^2)+16`} b={String.raw`${col(VIO, 'p^2')}+4(x^2+y^2)+16`} at={at(scene, 1, 0.35)} size={72} x={1830} align="r" />
      <TR y={310} tex={String.raw`(x+y)^2=6^2=36`} size={66} start={at(scene, 2, 0.45)} x={1830} align="r" />
      <TR y={430} tex={String.raw`36=x^2+y^2+2${P}`} size={66} start={at(scene, 3, 0.4)} x={1830} align="r" />
      <TR y={560} tex={String.raw`x^2+y^2=36-2${P}`} size={66} start={t1 + 4} x={1830} align="r" />
      {to > 0 && (
        <div style={{ position: 'absolute', top: ty, right: 1920 - 1830, opacity: to, whiteSpace: 'nowrap' }}>
          <Tex tex={flip ? String.raw`-2${P}` : String.raw`+2${P}`} size={66} />
        </div>
      )}
    </>
  );
};

// ---------- sol1-square ----------
const SolSquare: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const LX = 620;
  const under = String.raw`=\underset{\phantom{\ge0}}{(${P}-4)^2}+144`;
  const lab = String.raw`=\underset{\ge0}{(${P}-4)^2}+144`;
  return (
    <>
      <Swap y={130} a={String.raw`${col(VIO, 'p^2')}+4(x^2+y^2)+16`} b={String.raw`${col(VIO, 'p^2')}+4(36-2${P})+16`} at={at(scene, 0, 0.15)} size={74} x={LX} />
      <TR y={240} tex={String.raw`=${col(VIO, 'p^2')}+144-8${P}+16`} size={56} start={at(scene, 1, 0.05)} x={LX} opacity={0.6} />
      <TR y={320} tex={String.raw`=${col(VIO, 'p^2')}-8${P}+160`} size={78} start={at(scene, 1, 0.45)} x={LX} />
      <Card x={1010} y={250} w={850} h={190} start={at(scene, 2, 0.12)} border={VIO} bg={C.violetSoft}>
        <Tex tex={String.raw`${col(VIO, 'p^2')}-8${P}=(${P}-4)^2-16`} size={58} />
        <div style={{ fontSize: 40, fontWeight: 800, color: C.muted }}>complete the square</div>
      </Card>
      <TR y={470} tex={String.raw`=(${P}-4)^2-16+160`} size={70} start={at(scene, 3, 0.05)} x={LX} />
      <Swap y={590} a={under} b={lab} at={at(scene, 4, 0.12)} size={84} x={LX} start={at(scene, 3, 0.45)} dur={10} />
      <Card x={1060} y={560} w={760} h={150} start={at(scene, 4, 0.55)} border={C.muted}>
        <Tex tex={String.raw`\text{product}\ \ge\ 144`} size={74} />
      </Card>
    </>
  );
};

// ---------- sol1-check ----------
const SolCheck: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const X = (v: number) => 260 + v * (1400 / 6);
  const LY = 375;
  // d: generic values, stepping around, then lands on root five
  const raw: [number, number][] = [
    [at(scene, 1, 0.1), 1.5], [at(scene, 1, 0.55), 1.5], [at(scene, 1, 0.75), 0.8],
    [at(scene, 2, 0.2), 0.8], [at(scene, 2, 0.35), 2.0], [at(scene, 2, 0.7), 2.0], [at(scene, 2, 0.85), 1.2],
    [at(scene, 4, 0.02), 1.2], [at(scene, 4, 0.3), Math.sqrt(5)],
  ];
  const keys: [number, number][] = [];
  raw.forEach(([t, v]) => keys.push([Math.max(t, (keys[keys.length - 1]?.[0] ?? -1) + 1), v]));
  const d = interpolate(f, keys.map((k) => k[0]), keys.map((k) => k[1]), { ...clamp, easing: Easing.bezier(0.33, 0, 0.2, 1) });
  const show = ease(f, at(scene, 1, 0.08), 14);
  // header: "p = 4 possible?" big then shrinks to the top
  const mv = ease(f, at(scene, 1, 0), 18);
  const hs = 1 - 0.45 * mv;
  const hy = 330 - 270 * mv;
  const bs = pop(f, at(scene, 5, 0.78));
  const chimeAt = at(scene, 5, 0.99);
  const xs = X(3 + d), ys = X(3 - d), m = X(3);
  const arrow = (x1: number, x2: number, c: string) => {
    const dir = Math.sign(x2 - x1) || 1;
    return (
      <g stroke={c} fill={c}>
        <line x1={x1} y1={480} x2={x2 - dir * 16} y2={480} strokeWidth={8} strokeLinecap="round" />
        <path d={`M${x2} 480 l${-dir * 30} -18 l0 36 z`} stroke="none" />
      </g>
    );
  };
  return (
    <>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: hy, display: 'flex', justifyContent: 'center', transform: `scale(${hs})`, transformOrigin: 'center top', ...fadeUp(f, 0) }}>
        <Tex tex={String.raw`${P}=4\ \text{possible?}`} size={128} />
      </div>
      <Stage>
        <g opacity={show}>
          <line x1={X(0) - 30} y1={LY} x2={X(6) + 30} y2={LY} stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
          {range(7).map((i) => (
            <g key={i}>
              <line x1={X(i)} y1={LY - 14} x2={X(i)} y2={LY + 14} stroke={C.ink} strokeWidth={5} />
              <text x={X(i)} y={LY + 62} fontSize={i === 3 ? 56 : 48} fontWeight={i === 3 ? 900 : 700} textAnchor="middle" fill={i === 3 ? VIO : C.muted}>{i}</text>
            </g>
          ))}
          <line x1={m} y1={LY - 70} x2={m} y2={LY} stroke={VIO} strokeWidth={5} strokeDasharray="10 8" />
          {arrow(m, xs, BLU)}
          {arrow(m, ys, AMB)}
          <circle cx={xs} cy={LY} r={22} fill={BLU} stroke="#fff" strokeWidth={5} />
          <circle cx={ys} cy={LY} r={22} fill={AMB} stroke="#fff" strokeWidth={5} />
        </g>
      </Stage>
      {show > 0.3 && (
        <>
          <div style={{ position: 'absolute', left: xs - 150, width: 300, top: 262, display: 'flex', justifyContent: 'center', opacity: show }}><Tex tex="x=3+d" size={54} color={BLU} /></div>
          <div style={{ position: 'absolute', left: ys - 150, width: 300, top: 262, display: 'flex', justifyContent: 'center', opacity: show }}><Tex tex="y=3-d" size={54} color={AMB} /></div>
          <div style={{ position: 'absolute', left: (m + xs) / 2 - 40, width: 80, top: 492, display: 'flex', justifyContent: 'center', opacity: show }}><Tex tex="d" size={56} color={BLU} /></div>
          <div style={{ position: 'absolute', left: (m + ys) / 2 - 40, width: 80, top: 492, display: 'flex', justifyContent: 'center', opacity: show }}><Tex tex="d" size={56} color={AMB} /></div>
        </>
      )}
      <TR y={650} tex={String.raw`xy=(3+d)(3-d)=9-d^2\le9`} size={62} start={at(scene, 2, 0.5)} x={180} align="l" />
      <TR y={735} tex={String.raw`9-d^2=4\ \Rightarrow\ d^2=5`} size={62} start={at(scene, 3, 0.55)} x={180} align="l" />
      <TR y={565} tex={String.raw`3+\sqrt5\approx5.24`} size={54} color={BLU} start={at(scene, 4, 0.35)} x={X(3 + Math.sqrt(5))} />
      <TR y={565} tex={String.raw`3-\sqrt5\approx0.76`} size={54} color={AMB} start={at(scene, 4, 0.5)} x={X(3 - Math.sqrt(5))} />
      <Sequence from={chimeAt} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
      {bs > 0 && (
        <div style={{ position: 'absolute', left: 1330, top: 665, width: 420, height: 170, borderRadius: 36, background: GRN, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 22, transform: `scale(${bs})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>
          <span style={{ fontSize: 80, fontWeight: 900, opacity: 0.85 }}>B</span>
          <span style={{ fontSize: 110, fontWeight: 900 }}>144</span>
        </div>
      )}
    </>
  );
};

// ---------- sol2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const gone = at(scene, 7, -0.02);
  const o = 1 - ease(f, gone, 14);
  const four = col(AMB, '4');
  const twoSq = col(AMB, '2^2');
  const cx = col(AMB, String.raw`\cancel{8xy}`);
  return (
    <>
      <div style={{ opacity: o }}>
        <TR y={120} tex={String.raw`(x^2+${four})(y^2+${four})`} size={72} start={0} out={at(scene, 0, 0.45)} />
        <TR y={120} tex={String.raw`(x^2+${twoSq})(y^2+${twoSq})`} size={72} start={at(scene, 0, 0.45)} out={at(scene, 1, 0.12)} />
        <TR y={110} tex={String.raw`\underbrace{(x^2+2^2)}_{\text{sum of two squares}}\qquad\ \underbrace{(y^2+2^2)}_{\text{sum of two squares}}`} size={72} start={at(scene, 1, 0.12)} />
        <Pill x={500} y={410} color={VIO} style={{ fontSize: 44, opacity: ease(f, at(scene, 2, 0.2), 12) * (1 - ease(f, at(scene, 3, 0), 10)) }}>product = again a sum of two squares</Pill>
        <TR y={410} tex={String.raw`(x^2+2^2)(y^2+2^2)=(xy-4)^2+(2x+2y)^2`} size={60} start={at(scene, 3, 0.5)} />
        <Swap y={500} a={String.raw`(xy-4)^2=x^2y^2-8xy+16`} b={String.raw`(xy-4)^2=x^2y^2${cx.replace('8xy', '-8xy')}+16`} at={at(scene, 6, 0.12)} size={58} start={at(scene, 4, 0.55)} />
        <Swap y={595} a={String.raw`(2x+2y)^2=4x^2+8xy+4y^2`} b={String.raw`(2x+2y)^2=4x^2${cx.replace('8xy', '+8xy')}+4y^2`} at={at(scene, 6, 0.12)} size={58} start={at(scene, 5, 0.55)} />
        <TR y={690} tex={String.raw`x^2y^2+4x^2+4y^2+16=(x^2+4)(y^2+4)`} size={58} start={at(scene, 6, 0.5)} x={300} align="l" />
        <div style={{ position: 'absolute', left: 1620, top: 695, opacity: ease(f, at(scene, 6, 0.7), 12), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14, fontSize: 48, fontWeight: 800, color: GRN }}>
          <svg width={60} height={60} viewBox="0 0 54 54"><circle cx={27} cy={27} r={27} fill={GRN} /><path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
          same
        </div>
      </div>
      <TR y={150} tex={String.raw`2x+2y=2(x+y)=2\times6=12`} size={72} start={at(scene, 7, 0.0)} out={at(scene, 10, 0)} />
      <TR y={270} tex={String.raw`12^2=144`} size={78} start={at(scene, 7, 0.55)} out={at(scene, 10, 0)} />
      <TR y={410} tex={String.raw`(x^2+4)(y^2+4)=(xy-4)^2+144`} size={72} start={at(scene, 8, 0.4)} out={at(scene, 10, 0)} />
      <TR y={550} tex={String.raw`(xy-4)^2=0\ \text{when}\ xy=4`} size={66} start={at(scene, 9, 0.4)} x={300} align="l" out={at(scene, 10, 0)} />
      <div style={{ position: 'absolute', left: 1500, top: 560, whiteSpace: 'nowrap', opacity: (1 - ease(f, at(scene, 10, 0), 10)) }}><Check x={0} y={0} start={at(scene, 9, 0.7)}>can happen</Check></div>
      <Card x={180} y={200} w={1560} h={470} start={at(scene, 10, 0.1)} border={VIO} bg={C.violetSoft} style={{ gap: 22 }}>
        <div style={{ background: VIO, color: '#fff', borderRadius: 999, padding: '6px 30px', fontSize: 44, fontWeight: 900 }}>TIP</div>
        <div style={{ fontSize: 56, fontWeight: 800 }}>(sum of squares) × (sum of squares)</div>
        <Tex tex={String.raw`(a^2+b^2)(c^2+d^2)=(ac-bd)^2+(ad+bc)^2`} size={56} />
        <div style={{ fontSize: 48, fontWeight: 800, color: C.muted }}>= two squares again</div>
      </Card>
    </>
  );
};

// ---------- traps (graph) ----------
const gf = (x: number) => (x * x + 4) * ((6 - x) ** 2 + 4);
const GX = (x: number) => 200 + (x + 0.5) * (1500 / 7);
const GY = (y: number) => 760 - (y - 130) * (610 / 75);
const R5 = Math.sqrt(5);
const curve = range(141).map((i) => -0.5 + (i * 7) / 140);
const PATH = curve.map((x, i) => `${i ? 'L' : 'M'}${GX(x).toFixed(1)} ${GY(gf(x)).toFixed(1)}`).join(' ');

const Trap: React.FC<{ letter: string; tex: string; start: number; out?: number; cross?: number }> = ({ letter, tex, start, out, cross }) => (
  <Card x={400} y={120} w={1120} h={140} start={start} out={out} border={RED} bg="#fff5f5" style={{ flexDirection: 'row', gap: 26 }}>
    <div style={{ background: RED, color: '#fff', borderRadius: 18, padding: '4px 22px', fontSize: 56, fontWeight: 900 }}>{letter}</div>
    <Tex tex={tex} size={56} />
    {cross !== undefined && <Cross start={cross} size={72} />}
  </Card>
);

const Dot: React.FC<{ x: number; y: number; start: number; color?: string; r?: number; faint?: boolean }> = ({ x, y, start, color = RED, r = 17, faint }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  if (s <= 0) return null;
  return <circle cx={GX(x)} cy={GY(y)} r={r * s} fill={color} stroke="#fff" strokeWidth={5} opacity={faint ? 0.4 : 1} />;
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const draw = ease(f, 14, 120);
  const pulse = (f - at(scene, 3, 0.05)) / 28;
  const pr = f >= at(scene, 3, 0.05) && f < at(scene, 3, 0.05) + 100 ? (pulse % 1) : -1;
  const x0 = GX(-0.5);
  const xe = 6.49;
  return (
    <>
      <Stage>
        <g opacity={ease(f, 0, 10)}>
          <line x1={x0} y1={GY(130)} x2={GX(6.5)} y2={GY(130)} stroke={C.ink} strokeWidth={5} />
          <line x1={x0} y1={GY(130)} x2={x0} y2={GY(205)} stroke={C.ink} strokeWidth={5} />
          {range(7).map((i) => (
            <g key={i}>
              <line x1={GX(i)} y1={GY(130)} x2={GX(i)} y2={GY(130) + 12} stroke={C.ink} strokeWidth={4} />
              <text x={GX(i)} y={GY(130) + 52} fontSize={44} fontWeight={700} textAnchor="middle" fill={C.muted}>{i}</text>
            </g>
          ))}
          {[140, 160, 180, 200].map((v) => (
            <g key={v}>
              <line x1={x0 - 12} y1={GY(v)} x2={x0} y2={GY(v)} stroke={C.ink} strokeWidth={4} />
              <text x={x0 - 22} y={GY(v) + 15} fontSize={44} fontWeight={700} textAnchor="end" fill={C.muted}>{v}</text>
            </g>
          ))}
          <path d={`M${x0 - 20} ${GY(133)} l40 -10 M${x0 - 20} ${GY(133) - 14} l40 -10`} stroke={C.muted} strokeWidth={5} strokeLinecap="round" />
        </g>
        <path d={PATH} pathLength={1} fill="none" stroke={BLU} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={1} strokeDashoffset={1 - draw} />
        {/* D: the bump */}
        {pr >= 0 && <circle cx={GX(3)} cy={GY(169)} r={17 + pr * 46} fill="none" stroke={RED} strokeWidth={6} opacity={1 - pr} />}
        <Dot x={3} y={169} start={at(scene, 1, 0.55)} />
        {/* the two minima */}
        <Dot x={3 - R5} y={144} start={at(scene, 3, 0.45)} color={GRN} />
        <Dot x={3 + R5} y={144} start={at(scene, 3, 0.55)} color={GRN} />
        {/* C */}
        <Dot x={0} y={160} start={at(scene, 4, 0.55)} />
        <Dot x={6} y={160} start={at(scene, 4, 0.7)} faint />
        {/* E */}
        <Dot x={xe} y={gf(xe)} start={at(scene, 6, 0.55)} />
      </Stage>
      <Cap x={GX(3)} y={690} w={760} size={40} start={at(scene, 0, 0.5)}>y-axis starts at 130 (zigzag = break)</Cap>
      <Trap letter="D" tex={String.raw`x=y=3:\ 13\times13=169`} start={at(scene, 1, 0.1)} out={at(scene, 4, 0.0)} />
      <TR y={GY(169) - 130} tex={String.raw`${P}=9\ \text{(largest)}`} size={52} start={at(scene, 2, 0.35)} x={GX(3)} out={at(scene, 4, 0.0)} />
      <TR y={GY(144) + 26} tex={col(GRN, '144')} size={56} start={at(scene, 3, 0.5)} x={GX(3 - R5)} />
      <TR y={GY(144) + 26} tex={col(GRN, '144')} size={56} start={at(scene, 3, 0.6)} x={GX(3 + R5)} />
      <Trap letter="C" tex={String.raw`x=0,\ y=6:\ 4\times40=160`} start={at(scene, 4, 0.1)} out={at(scene, 6, 0.0)} />
      <TR y={GY(160) - 100} tex={String.raw`${P}=0`} size={56} start={at(scene, 5, 0.35)} x={GX(0) + 110} />
      <Trap letter="E" tex={String.raw`196:\ x\approx6.49,\ y\approx-0.49`} start={at(scene, 6, 0.1)} out={at(scene, 7, 0.0)} />
      <Trap letter="A" tex={String.raw`(xy-4)^2+144\ge144>100`} start={at(scene, 7, 0.1)} cross={at(scene, 7, 0.6)} />
    </>
  );
};

// ---------- variant ----------
const VariantCard: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => (
  <Card x={x} y={y} w={1000} h={330} start={start} border={VIO} bg={C.violetSoft}>
    <div style={{ background: VIO, color: '#fff', borderRadius: 999, padding: '4px 28px', fontSize: 44, fontWeight: 900 }}>Your turn</div>
    <Tex tex="x+y=2" size={92} />
    <Tex tex={String.raw`\text{Smallest }(x^2+4)(y^2+4)\,?`} size={60} />
  </Card>
);
const Variant: SceneComponent = ({ scene }) => <VariantCard x={460} y={190} start={at(scene, 0, 0.1)} />;
const Try2: SceneComponent = ({ scene }) => (
  <>
    <VariantCard x={70} y={230} start={0} />
    <Countdown scene={scene} seconds={5} x={1450} y={500} tick={TICK} />
  </>
);

// ---------- variant-answer ----------
const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const LX = 100;
  const XA = (v: number) => 400 + v * 300; // x-line around 1
  const d = 0.65;
  const PX = (v: number) => 200 + (v + 2) * (1500 / 7); // p-line
  const PY = 735;
  const l2 = ease(f, at(scene, 2, 0.1), 14) * (1 - ease(f, at(scene, 5, 0.0), 12));
  const l3 = ease(f, at(scene, 3, 0.1), 14);
  const bs = pop(f, at(scene, 5, 0.9));
  const dot = pop(f, at(scene, 4, 0.1));
  return (
    <>
      <TR y={105} tex={String.raw`x^2+y^2=4-2${P}`} size={58} start={at(scene, 0, 0.3)} x={LX} align="l" />
      <TR y={190} tex={String.raw`${col(VIO, 'p^2')}+4(4-2${P})+16=${col(VIO, 'p^2')}-8${P}+32`} size={54} start={at(scene, 1, 0.3)} x={LX} align="l" />
      <TR y={275} tex={String.raw`=(${P}-4)^2+16`} size={64} start={at(scene, 1, 0.65)} x={LX} align="l" />
      <Stage>
        <g opacity={l2}>
          <line x1={XA(-0.15)} y1={470} x2={XA(2.15)} y2={470} stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
          {[0, 1, 2].map((i) => (
            <g key={i}>
              <line x1={XA(i)} y1={456} x2={XA(i)} y2={484} stroke={C.ink} strokeWidth={5} />
              <text x={XA(i)} y={540} fontSize={48} fontWeight={i === 1 ? 900 : 700} textAnchor="middle" fill={i === 1 ? VIO : C.muted}>{i}</text>
            </g>
          ))}
          <circle cx={XA(1 + d)} cy={470} r={20} fill={BLU} stroke="#fff" strokeWidth={5} />
          <circle cx={XA(1 - d)} cy={470} r={20} fill={AMB} stroke="#fff" strokeWidth={5} />
        </g>
        <g opacity={l3}>
          <rect x={PX(-2) - 20} y={PY - 16} width={PX(1) - PX(-2) + 20} height={32} rx={16} fill={BLU} opacity={0.35} />
          <line x1={PX(-2) - 20} y1={PY} x2={PX(5) + 30} y2={PY} stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
          {[-2, -1, 0, 1, 2, 3, 4, 5].map((i) => (
            <g key={i}>
              <line x1={PX(i)} y1={PY - 14} x2={PX(i)} y2={PY + 14} stroke={C.ink} strokeWidth={5} />
              <text x={PX(i)} y={PY + 62} fontSize={44} fontWeight={i === 1 || i === 4 ? 900 : 700} textAnchor="middle" fill={i === 1 ? VIO : i === 4 ? RED : C.muted}>{i}</text>
            </g>
          ))}
        </g>
        {dot > 0 && <circle cx={PX(1)} cy={PY} r={22 * dot} fill={VIO} stroke="#fff" strokeWidth={5} />}
      </Stage>
      <TR y={355} tex="x=1+d" size={54} color={BLU} start={at(scene, 2, 0.15)} x={XA(1 + d)} out={at(scene, 5, 0.0)} />
      <TR y={355} tex="y=1-d" size={54} color={AMB} start={at(scene, 2, 0.25)} x={XA(1 - d)} out={at(scene, 5, 0.0)} />
      <TR y={420} tex={String.raw`${P}=xy=1-d^2`} size={62} start={at(scene, 2, 0.6)} x={1250} align="l" out={at(scene, 5, 0.0)} />
      <TR y={PY - 130} tex={String.raw`${P}\le1`} size={72} start={at(scene, 3, 0.2)} x={PX(-0.5)} />
      <div style={{ position: 'absolute', left: PX(4) - 36, top: PY - 112, opacity: ease(f, at(scene, 3, 0.45), 8) }}>
        <Cross start={at(scene, 3, 0.55)} size={72} />
      </div>
      <Card x={1160} y={520} w={700} h={90} start={at(scene, 4, 0.35)} out={at(scene, 5, 0.0)} border={VIO} style={{ padding: '4px 16px' }}>
        <Tex tex={String.raw`${P}=1\ \text{at}\ x=y=1`} size={56} />
      </Card>
      <TR y={380} tex={String.raw`(${P}-4)^2=(1-4)^2=9`} size={62} start={at(scene, 5, 0.1)} x={LX} align="l" />
      <TR y={480} tex={String.raw`9+16=${col(GRN, '25')}`} size={74} start={at(scene, 5, 0.66)} x={LX} align="l" />
      <Sequence from={at(scene, 5, 0.99)} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
      {bs > 0 && (
        <div style={{ position: 'absolute', left: 640, top: 470, width: 220, height: 130, borderRadius: 30, background: GRN, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 96, fontWeight: 900, transform: `scale(${bs})`, boxShadow: '0 12px 30px rgba(33,196,93,0.35)' }}>25</div>
      )}
      <Card x={1000} y={400} w={860} h={110} start={at(scene, 6, 0.12)} border={GRN} style={{ padding: '4px 16px' }}>
        <Tex tex={String.raw`(1+4)(1+4)=5\times5=25`} size={52} />
      </Card>
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => (
  <>
    <Card x={160} y={150} w={1600} h={220} start={at(scene, 0, 0.1)} border={VIO} bg={C.violetSoft} style={{ gap: 12 }}>
      <div style={{ fontSize: 50, fontWeight: 900, color: VIO }}>Rule 1</div>
      <Tex tex={String.raw`x+y\ \text{fixed}\ \to\ \text{rewrite with}\ ${P}=xy`} size={64} />
    </Card>
    <Card x={160} y={410} w={1600} h={420} start={at(scene, 1, 0.1)} border={VIO} bg={C.violetSoft} style={{ gap: 12 }}>
      <div style={{ fontSize: 50, fontWeight: 900, color: VIO }}>Rule 2</div>
      <Tex tex={String.raw`\text{best }${P}\ \to\ \text{can it happen?}`} size={64} />
      <Tex tex={String.raw`${P}\le\left(\dfrac{x+y}{2}\right)^2`} size={64} />
    </Card>
    <SignOff start={at(scene, 2, 0.1)} text="You have got this!" />
  </>
);

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-expand': SolExpand,
  'sol1-p': SolP,
  'sol1-square': SolSquare,
  'sol1-check': SolCheck,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the trap (3 + 3 on the bump) and the problem, no answer.
const TX = (x: number) => 30 + ((x + 0.5) * 600) / 7;
const TY = (y: number) => 300 - ((y - 130) * 280) / 75;
const TPATH = range(101).map((i) => {
  const x = -0.5 + (i * 7) / 100;
  return `${i ? 'L' : 'M'}${TX(x).toFixed(1)} ${TY(gf(x)).toFixed(1)}`;
}).join(' ');
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={["Think It's", <span style={{ color: RED }}>169?</span>]}>
    <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 4 }}>
      <Tex tex="x+y=6" size={68} />
      <Tex tex="(x^2+4)(y^2+4)" size={60} />
      <div style={{ fontSize: 56, fontWeight: 900, color: C.muted }}>min = <span style={{ color: VIO }}>?</span></div>
      <svg viewBox="0 0 660 330" style={{ width: '100%', height: 330, marginTop: 10 }}>
        <path d={TPATH} fill="none" stroke={BLU} strokeWidth={13} strokeLinecap="round" strokeLinejoin="round" />
        <circle cx={TX(3)} cy={TY(169)} r={22} fill={RED} stroke="#fff" strokeWidth={6} />
        <rect x={TX(3) - 82} y={TY(169) - 108} width={164} height={66} rx={33} fill={RED} />
        <text x={TX(3)} y={TY(169) - 60} fontSize={46} fontWeight={900} fill="#fff" textAnchor="middle">3 + 3</text>
      </svg>
    </div>
  </ThumbFrame>
);

export type { Scene };
