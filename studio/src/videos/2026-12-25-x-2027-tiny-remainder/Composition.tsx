import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-25-x-2027-tiny-remainder';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
const T = String.raw;
const ON = -99; // start frame meaning "already there"

const VI = C.violet; // x parts, a
const GR = C.primary; // plain numbers, b
const GY = C.muted; // whole divisors that drop out
const AM = C.amber; // sign flips
const RD = C.red; // traps
const cv = (s: string) => T`{\color{#7b61ff}${s}}`;
const cg = (s: string) => T`{\color{#0cc281}${s}}`;
const cy = (s: string) => T`{\color{#8a91a0}${s}}`;
const ca = (s: string) => T`{\color{#f59f0a}${s}}`;
const cr = (s: string) => T`{\color{#ef4343}${s}}`;
const cb = (s: string) => T`{\color{#3c83f6}${s}}`;

// ---------- building blocks ----------
type EqP = { x: number; y: number; tex: string; start?: number; off?: number; size?: number; color?: string; w?: number; center?: boolean; scale?: boolean };
/** One row of maths, fading up at `start` and (optionally) out at `off`. Scene-local frames. */
const Eq: React.FC<EqP> = ({ x, y, tex, start = ON, off, size = 64, color = C.ink, w = 1500, center, scale }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (off === undefined ? 1 : fadeTo(f, off, 0, 10));
  if (o <= 0) return null;
  const pp = scale ? pop(f, start, 30) : 1;
  return (
    <div style={{ position: 'absolute', left: center ? x - w / 2 : x, top: y, width: center ? w : undefined, textAlign: center ? 'center' : undefined, whiteSpace: 'nowrap', transform: scale ? `scale(${0.5 + 0.5 * pp})` : s.transform, opacity: o }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Fade: React.FC<{ off?: number; start?: number; children: React.ReactNode }> = ({ off, start, children }) => {
  const f = useCurrentFrame();
  const o = (off === undefined ? 1 : fadeTo(f, off, 0, 10)) * (start === undefined ? 1 : ease(f, start, 12));
  return o <= 0 ? null : <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Words: React.FC<{ x: number; y: number; start?: number; off?: number; size?: number; color?: string; weight?: number; w?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, start = ON, off, size = 48, color = C.ink, weight = 800, w = 900, center, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (off === undefined ? 1 : fadeTo(f, off, 0, 10));
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: center ? x - w / 2 : x, top: y, width: w, textAlign: center ? 'center' : 'left', fontSize: size, fontWeight: weight, color, whiteSpace: 'nowrap', lineHeight: 1.2, transform: s.transform, opacity: o }}>{children}</div>;
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start?: number; off?: number; border?: string; bg?: string; children?: React.ReactNode }> = ({ x, y, w, h, start = ON, off, border = C.line, bg = C.card, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (off === undefined ? 1 : fadeTo(f, off, 0, 10));
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: bg, border: `5px solid ${border}`, borderRadius: 30, boxShadow: '0 10px 36px rgba(30,40,80,0.08)', transform: s.transform, opacity: o }}>{children}</div>;
};

const Bar: React.FC<{ x: number; y: number; w: number; h?: number; color: string; start: number; off?: number; r?: number }> = ({ x, y, w, h = 12, color, start, off, r = 6 }) => {
  const f = useCurrentFrame();
  const o = off === undefined ? 1 : fadeTo(f, off, 0, 10);
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 16), height: h, borderRadius: r, background: color, opacity: o }} />;
};

/** Arrow with a label above it: the "leaves" / "swap" arrow. */
const Arrow: React.FC<{ w?: number; label: string; color?: string; size?: number }> = ({ w = 280, label, color = GY, size = 38 }) => (
  <div style={{ position: 'relative', width: w, height: 100, flex: 'none' }}>
    <div style={{ position: 'absolute', left: 0, right: 0, top: 0, textAlign: 'center', fontSize: size, fontWeight: 900, color }}>{label}</div>
    <svg width={w} height={100} viewBox={`0 0 ${w} 100`} style={{ position: 'absolute', left: 0, top: 0 }}>
      <line x1={10} y1={66} x2={w - 18} y2={66} stroke={color} strokeWidth={9} strokeLinecap="round" />
      <polygon points={`${w - 6},66 ${w - 34},48 ${w - 34},84`} fill={color} />
    </svg>
  </div>
);

/** The machine row: a power on the left, an arrow labelled "leaves", its small leftover on the right. */
const Machine: React.FC<{ x: number; y: number; left: string; right: string; label?: string; start?: number; off?: number; size?: number; aw?: number; color?: string; rstart?: number }> = ({ x, y, left, right, label = 'leaves', start = ON, off, size = 72, aw = 280, color = GY, rstart }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (off === undefined ? 1 : fadeTo(f, off, 0, 10));
  if (o <= 0) return null;
  const rs = rstart === undefined ? 1 : ease(f, rstart, 12);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 14, whiteSpace: 'nowrap', transform: s.transform, opacity: o }}>
      <Tex tex={left} size={size} />
      <div style={{ opacity: rs }}><Arrow w={aw} label={label} color={color} /></div>
      <div style={{ opacity: rs }}><Tex tex={right} size={size} /></div>
    </div>
  );
};

/** Red diagonal strike over a box (x, y, w) that draws at `start`. */
const Strike: React.FC<{ x: number; y: number; w: number; start: number; h?: number }> = ({ x, y, w, start, h = 10 }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 12);
  if (p <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * p, height: h, background: RD, borderRadius: h / 2, transform: 'rotate(-10deg)', transformOrigin: 'left center' }} />;
};

/** A pinned tool card (top right): x² → x − 1, x³ → −1 ... */
const Tool: React.FC<{ x: number; w: number; start: number; tex: string; off?: number }> = ({ x, w, start, tex, off }) => {
  const f = useCurrentFrame();
  const p = pop(f, start, 30);
  const o = (off === undefined ? 1 : fadeTo(f, off, 0, 10)) * ease(f, start, 8);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: 108, width: w, height: 140, boxSizing: 'border-box', background: C.card, border: `5px solid ${VI}`, borderRadius: 26, boxShadow: '0 10px 30px rgba(123,97,255,0.18)', transform: `scale(${0.6 + 0.4 * p})`, opacity: o, textAlign: 'center' }}>
      <div style={{ position: 'absolute', left: 18, top: 6, fontSize: 24, fontWeight: 900, color: VI }}>swap</div>
      <div style={{ paddingTop: 40 }}><Tex tex={tex} size={56} /></div>
    </div>
  );
};
const TOOL1 = T`x^2\to x-1`;
const TOOL2 = T`x^3\to-1`;
const Tools: React.FC<{ a?: number; b?: number }> = ({ a = ON, b }) => (
  <>
    <Tool x={1060} w={380} start={a} tex={TOOL1} />
    {b !== undefined && <Tool x={1470} w={380} start={b} tex={TOOL2} />}
  </>
);

const CHOICES = ['32', '42', '43', '50', '52'];
const Chips: React.FC<{ x: number; y: number; lit?: (i: number) => number; green?: number; start?: number; size?: number }> = ({ x, y, lit = () => 9999, green, start = ON, size = 44 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20, ...s }}>
      {CHOICES.map((c, i) => {
        const l = ease(f, lit(i), 8);
        const win = green !== undefined && i === 0 && f >= green;
        return (
          <div key={i} style={{ background: win ? 'rgba(33,196,93,0.2)' : C.card, borderRadius: 18, padding: '10px 24px', fontSize: size, fontWeight: 800, border: `5px solid ${win ? C.green : l > 0 ? `rgba(123,97,255,${l})` : C.line}`, transform: `scale(${1 + 0.06 * l})`, color: win ? C.green : C.ink, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: C.muted, fontSize: size * 0.72, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

/** The full question card. `hl[i]` = [on, off] frames for term i (0-5), divisor (6), "ax + b" (7), "2a + 3b = ?" (8). */
const QCard: React.FC<{ x?: number; y?: number; w?: number; hl?: [number, number][]; lit?: (i: number) => number; chipsAt?: number }> = ({ x = 90, y = 125, w = 1740, hl = [], lit, chipsAt }) => {
  const f = useCurrentFrame();
  const bg = (i: number) => {
    const h = hl[i];
    const a = h ? ease(f, h[0], 8) * (1 - ease(f, h[1], 8)) : 0;
    return { background: `rgba(123,97,255,${0.2 * a})`, borderRadius: 14, padding: '0 8px', margin: '0 -8px' } as const;
  };
  const S = 68;
  const part = (i: number, tex: string, size = S) => <span key={i} style={{ ...bg(i), display: 'inline-block' }}><Tex tex={tex} size={size} /></span>;
  const row = { display: 'flex', alignItems: 'center', gap: 26, height: 100, whiteSpace: 'nowrap' } as const;
  return (
    <>
      <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', padding: '20px 40px 26px', background: C.card, borderRadius: 34, boxShadow: '0 10px 40px rgba(30,40,80,0.08)' }}>
        <div style={row}>
          <Tex tex={T`P(x)=`} size={S} />
          {part(0, T`x^{2027}`)}
          {part(1, T`+3x^{2024}`)}
        </div>
        <div style={row}>
          {part(2, T`+5x^{1012}`)}
          {part(3, T`+7x^2`)}
          {part(4, T`+9x`)}
          {part(5, T`+11`)}
        </div>
        <div style={row}>
          <span style={{ fontSize: 44, fontWeight: 800, color: GY }}>divided by</span>
          {part(6, T`x^2-x+1`)}
        </div>
        <div style={row}>
          <span style={{ fontSize: 44, fontWeight: 800, color: GY }}>remainder</span>
          {part(7, T`ax+b`)}
          <span style={{ width: 20 }} />
          {part(8, T`2a+3b=\,?`)}
        </div>
      </div>
      <Chips x={x + 20} y={y + 480} lit={lit} start={chipsAt === undefined ? ON : chipsAt} />
    </>
  );
};

// ---------- scenes ----------
const NUM = T`x^{2027}+3x^{2024}+5x^{1012}+7x^2+9x+11`;

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const land = at(scene, 0, 0.4);
  const p = pop(f, land, 30);
  const drop = at(scene, 1, 0.12);
  const d = ease(f, drop, 28);
  return (
    <>
      <Eq x={960} y={140} w={1800} center tex={T`\dfrac{${NUM}}{x^2-x+1}`} size={72} />
      <Eq x={960} y={380} w={1800} center tex={T`\text{remainder }ax+b`} size={64} start={6} />
      <Eq x={560} y={520} tex={T`2a+3b=`} size={96} start={10} />
      <div style={{ position: 'absolute', left: 1090, top: 520, width: 150, height: 120, border: `6px dashed ${VI}`, borderRadius: 24, opacity: ease(f, 10, 12) * (1 - ease(f, land, 6)), display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Tex tex="?" size={96} color={VI} />
      </div>
      {p > 0 && (
        <div style={{ position: 'absolute', left: 1075, top: 505, width: 180, height: 150, borderRadius: 28, background: C.card, border: `6px solid ${C.line}`, boxShadow: '0 12px 36px rgba(30,40,80,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 100, fontWeight: 900, transform: `scale(${p})` }}>
          50
        </div>
      )}
      <Strike x={1070} y={600} w={200} start={at(scene, 0, 0.8)} />
      <div style={{ position: 'absolute', left: 1145, top: 640 + d * 190, width: 90, height: 90, borderRadius: 45, background: RD, color: '#fff', fontSize: 80, fontWeight: 900, lineHeight: '84px', textAlign: 'center', opacity: ease(f, drop - 8, 8) * (1 - ease(f, drop + 24, 14)), transform: `rotate(${d * 40}deg)` }}>−</div>
    </>
  );
};

const QUESTION_CARD_HL = (s: Scene): [number, number][] => [
  [at(s, 0, 0.35), at(s, 0, 0.7)],
  [at(s, 0, 0.68), at(s, 1, 0.0)],
  [at(s, 1, 0.05), at(s, 1, 0.3)],
  [at(s, 1, 0.3), at(s, 1, 0.55)],
  [at(s, 1, 0.55), at(s, 1, 0.75)],
  [at(s, 1, 0.75), at(s, 2, 0.0)],
  [at(s, 2, 0.1), at(s, 3, 0.0)],
  [at(s, 3, 0.1), at(s, 3, 0.5)],
  [at(s, 3, 0.55), at(s, 4, 0.0)],
];
const Question: SceneComponent = ({ scene }) => <QCard hl={QUESTION_CARD_HL(scene)} lit={(i) => at(scene, 4, 0.1 + i * 0.17)} />;

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const dots = [];
  for (let i = 0; i < 23; i++) {
    const r = Math.floor(i / 7);
    const c = i % 7;
    const rest = i >= 21;
    const t = at(scene, 0, 0.05 + i * 0.015);
    dots.push(<div key={i} style={{ position: 'absolute', left: 140 + c * 66, top: 160 + r * 76, width: 46, height: 46, borderRadius: 23, background: rest ? GR : '#c3c9d6', opacity: ease(f, t, 8), transform: `scale(${0.5 + 0.5 * ease(f, t, 8)})` }} />);
  }
  const split = ease(f, at(scene, 2, 0.05), 16);
  return (
    <>
      {dots}
      <Eq x={720} y={230} tex={T`23=3\cdot7+${cg('2')}`} size={96} start={at(scene, 0, 0.45)} />
      <Words x={140} y={462} start={at(scene, 1, 0.0)} size={44} color={GY} w={900}>P(x)</Words>
      <div style={{ position: 'absolute', left: 140, top: 520, width: 1130, height: 110, borderRadius: 20, background: '#c3c9d6', opacity: ease(f, at(scene, 1, 0.05), 12), display: 'flex', alignItems: 'center', gap: 16, paddingLeft: 30, boxSizing: 'border-box', whiteSpace: 'nowrap', fontSize: 44, fontWeight: 800, color: '#fff' }}>
        <span>whole multiples of</span>
        <Tex tex={T`x^2-x+1`} size={52} color="#fff" />
      </div>
      <div style={{ position: 'absolute', left: 1290, top: 520, display: 'flex', gap: 10, opacity: ease(f, at(scene, 1, 0.5), 12) }}>
        <div style={{ width: split > 0.5 ? 170 : 350, height: 110, borderRadius: 20, background: split > 0.5 ? VI : GR, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff' }}>
          {split > 0.5 ? <Tex tex="ax" size={64} color="#fff" /> : <span style={{ fontSize: 44, fontWeight: 900 }}>leftover</span>}
        </div>
        {split > 0.5 && (
          <div style={{ width: 170, height: 110, borderRadius: 20, background: GR, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff' }}>
            <Tex tex="b" size={64} color="#fff" />
          </div>
        )}
      </div>
      <Words x={1290} y={645} start={at(scene, 1, 0.55)} size={40} color={GR} w={520}>the small leftover</Words>
      <Eq x={140} y={700} tex={T`\text{goal: }2a+3b`} size={68} start={at(scene, 2, 0.6)} />
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1220} x={70} />
    <Countdown scene={scene} seconds={5} x={1560} y={470} tick={TICK} />
  </>
);

const Swap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const drop = ease(f, at(scene, 2, 0.1), 18);
  const pill = fadeUp(f, at(scene, 0, 0.3));
  const pillOut = fadeTo(f, at(scene, 0, 0.75), 0, 10);
  return (
    <>
      <Eq x={100} y={150} tex={T`x^{2027}`} size={150} />
      <div style={{ position: 'absolute', left: 700, top: 195, background: C.card, border: `5px solid ${C.line}`, borderRadius: 999, padding: '10px 34px', fontSize: 44, fontWeight: 800, color: GY, ...pill, opacity: (pill.opacity as number) * pillOut }}>long division?</div>
      <Machine x={100} y={360} left={T`x^2`} right={T`?`} start={at(scene, 0, 0.55)} off={at(scene, 1, 0.85)} size={96} rstart={at(scene, 0, 0.7)} />
      <Machine x={100} y={360} left={T`x^2`} right={T`${cv('x')}${cg('-1')}`} start={at(scene, 1, 0.85)} size={96} />
      <div style={{ position: 'absolute', left: 100, top: 620, display: 'flex', alignItems: 'center', gap: 20, whiteSpace: 'nowrap', opacity: ease(f, at(scene, 1, 0.05), 12) }}>
        <Tex tex={T`x^2=`} size={80} />
        <div style={{ transform: `translateY(${drop * 90}px)`, opacity: 1 - drop * 0.85 }}><Tex tex={cy(T`(x^2-x+1)`)} size={80} /></div>
        <Tex tex={T`+\,(${cv('x')}${cg('-1')})`} size={80} />
      </div>
      <Tools a={at(scene, 2, 0.45)} />
    </>
  );
};

const Cube: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const fin = at(scene, 2, 0.45);
  return (
    <>
      <Tools />
      <Tool x={1470} w={380} start={at(scene, 3, 0.45)} tex={TOOL2} />
      <Eq x={100} y={290} tex={T`x^3=x\cdot x^2\to x(x-1)=x^2-x`} size={72} start={at(scene, 0, 0.3)} />
      <Eq x={100} y={425} tex={T`x^2-x`} size={72} start={at(scene, 1, 0.05)} />
      <Machine x={360} y={405} left="" right={T`(x-1)-x`} label="swap" aw={260} start={at(scene, 1, 0.45)} size={72} color={VI} />
      <Eq x={100} y={560} tex={T`x-1-x`} size={80} start={at(scene, 2, 0.05)} off={fin} />
      <Eq x={100} y={560} tex={T`${cr(T`\cancel{x}`)}-1\;${cr(T`-\,\cancel{x}`)}`} size={80} start={fin} />
      <Eq x={520} y={560} tex={T`=-1`} size={80} start={at(scene, 2, 0.75)} color={GR} scale />
      <div style={{ position: 'absolute', left: 100, top: 700, background: VI, color: '#fff', borderRadius: 999, padding: '10px 30px', fontSize: 44, fontWeight: 900, opacity: ease(f, at(scene, 3, 0.1), 12) }}>shrinking machine</div>
      <Eq x={640} y={690} tex={TOOL2} size={80} start={at(scene, 3, 0.3)} />
    </>
  );
};

const First: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const xs = [0, 1, 3, 4, 5];
  const pairs = at(scene, 2, 0.12);
  const tokens = xs.map((k, i) => (
    <div key={i} style={{ position: 'absolute', left: 720 + k * 130, top: 330, width: 110, height: 80, borderRadius: 40, background: i === 4 && f >= at(scene, 2, 0.6) ? AM : C.card, color: i === 4 && f >= at(scene, 2, 0.6) ? '#fff' : C.ink, border: `5px solid ${i === 4 ? AM : C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, at(scene, 2, 0.02 + i * 0.03), 8) * fadeTo(f, at(scene, 3, 0), 0, 10), boxSizing: 'border-box', fontSize: 50, fontWeight: 900 }}>−1</div>
  ));
  const gap = <div key="gap" style={{ position: 'absolute', left: 720 + 2 * 130, top: 322, width: 110, textAlign: 'center', fontSize: 70, fontWeight: 900, color: GY, opacity: ease(f, at(scene, 2, 0.08), 8) * fadeTo(f, at(scene, 3, 0), 0, 10) }}>…</div>;
  return (
    <>
      <Tools b={ON} />
      <Eq x={100} y={330} tex={T`x^{2027}`} size={120} />
      <Eq x={720} y={290} tex={T`2027=3\cdot675+2`} size={64} start={at(scene, 0, 0.1)} off={at(scene, 2, 0)} />
      <Eq x={720} y={385} tex={T`x^{2027}=(${ca('x^3')})^{675}\cdot x^2`} size={64} start={at(scene, 0, 0.55)} off={at(scene, 2, 0)} />
      <Eq x={720} y={480} tex={T`\to(${ca('-1')})^{675}\cdot x^2`} size={64} start={at(scene, 1, 0.3)} off={at(scene, 2, 0)} />
      {tokens}
      {gap}
      <Bar x={720} y={430} w={240} color={GR} start={pairs} off={at(scene, 3, 0)} />
      <Bar x={1110} y={430} w={240} color={GR} start={pairs + 20} off={at(scene, 3, 0)} />
      <Words x={720} y={450} start={pairs + 6} off={at(scene, 3, 0)} size={44} color={GR} w={420}>−1 · −1 = 1</Words>
      <Words x={1110} y={450} start={pairs + 26} off={at(scene, 3, 0)} size={44} color={GR} w={300}>= 1</Words>
      <Eq x={720} y={540} tex={T`675\text{ is odd}\to-1`} size={64} start={at(scene, 2, 0.6)} off={at(scene, 3, 0)} color={AM} />
      <Eq x={720} y={330} tex={T`-x^2\to-(x-1)=${cg('1')}${cv('-x')}`} size={72} start={at(scene, 3, 0.1)} />
      <Card x={100} y={520} w={540} h={120} start={at(scene, 3, 0.65)} border={VI}>
        <div style={{ paddingTop: 22, textAlign: 'center' }}><Tex tex={T`x^{2027}\to${cg('1')}${cv('-x')}`} size={60} /></div>
      </Card>
    </>
  );
};

const Others: SceneComponent = ({ scene }) => {
  const out = at(scene, 2, 0);
  return (
    <>
      <Tools b={ON} />
      <Eq x={100} y={300} tex={T`3x^{2024}`} size={96} off={out} />
      <Eq x={100} y={300} tex={T`5x^{1012}`} size={96} start={out + 6} />
      <Eq x={720} y={290} tex={T`2024=3\cdot674+2`} size={64} start={at(scene, 0, 0.1)} off={out} />
      <Eq x={720} y={385} tex={T`(-1)^{674}=1\;\text{ (even}\to+1\text{)}`} size={64} start={at(scene, 0, 0.55)} off={out} />
      <Machine x={720} y={485} left={T`x^2`} right={T`x-1`} label="swap" aw={220} start={at(scene, 1, 0.1)} off={out} size={64} color={VI} />
      <Eq x={720} y={600} tex={T`3(x-1)=3x-3`} size={64} start={at(scene, 1, 0.5)} off={out} />
      <Card x={100} y={470} w={560} h={110} start={at(scene, 1, 0.8)} border={VI}>
        <div style={{ paddingTop: 20, textAlign: 'center' }}><Tex tex={T`3x^{2024}\to${cv('3x')}${cg('-3')}`} size={54} /></div>
      </Card>
      <Eq x={720} y={290} tex={T`1012=3\cdot337+1`} size={64} start={at(scene, 2, 0.1)} />
      <Eq x={720} y={385} tex={T`(-1)^{337}=-1\;\text{ (odd}\to-1\text{)}`} size={64} start={at(scene, 2, 0.55)} />
      <Eq x={720} y={485} tex={T`(-1)\cdot x=-x`} size={64} start={at(scene, 3, 0.1)} />
      <Eq x={720} y={600} tex={T`5\cdot(-x)=-5x`} size={64} start={at(scene, 3, 0.55)} />
      <Card x={100} y={610} w={560} h={110} start={at(scene, 3, 0.8)} border={VI}>
        <div style={{ paddingTop: 20, textAlign: 'center' }}><Tex tex={T`5x^{1012}\to${cv('-5x')}`} size={54} /></div>
      </Card>
    </>
  );
};

const Add: SceneComponent = ({ scene }) => {
  const rows: { term: string; xs: string; num: string; at: number }[] = [
    { term: T`x^{2027}`, xs: '-x', num: '+1', at: ON },
    { term: T`3x^{2024}`, xs: '3x', num: '-3', at: ON },
    { term: T`5x^{1012}`, xs: '-5x', num: '', at: ON },
    { term: T`7x^2`, xs: '7x', num: '-7', at: at(scene, 0, 0.35) },
    { term: T`9x+11`, xs: '9x', num: '11', at: at(scene, 0, 0.6) },
  ];
  const t3 = at(scene, 3, 0);
  const g = at(scene, 3, 0.8);
  const chime = at(scene, 3, 1);
  return (
    <>
      <Tools b={ON} />
      <Fade off={t3}>
        <Card x={90} y={262} w={1740} h={466} />
        <Words x={760} y={272} center w={300} size={44} color={VI}>x part</Words>
        <Words x={1480} y={272} center w={300} size={44} color={GR}>number</Words>
        {rows.map((r, i) => {
          const y = 335 + i * 76;
          return (
            <div key={i}>
              <Eq x={270} y={y} w={380} center tex={r.term} size={54} start={r.at} />
              <Eq x={760} y={y} w={300} center tex={r.xs} size={54} color={VI} start={r.at} />
              {r.num && <Eq x={1480} y={y} w={300} center tex={r.num} size={54} color={GR} start={r.at} />}
            </div>
          );
        })}
        <Eq x={1000} y={745} w={1500} center tex={T`7(x-1)=7x-7`} size={54} start={at(scene, 0, 0.4)} off={at(scene, 1, 0.1)} color={GY} />
        <Eq x={760} y={740} w={760} center tex={T`-1+3-5+7+9`} size={56} color={VI} start={at(scene, 1, 0.15)} />
        <Eq x={1060} y={740} tex={T`=13`} size={56} color={VI} start={at(scene, 1, 0.88)} />
        <Eq x={1480} y={740} w={560} center tex={T`1-3-7+11`} size={56} color={GR} start={at(scene, 2, 0.2)} />
        <Eq x={1705} y={740} tex={T`=2`} size={56} color={GR} start={at(scene, 2, 0.88)} />
      </Fade>
      <Eq x={100} y={230} tex={T`a=13`} size={120} color={VI} start={at(scene, 3, 0.1)} />
      <Eq x={760} y={230} tex={T`b=2`} size={120} color={GR} start={at(scene, 3, 0.2)} />
      <Eq x={100} y={440} tex={T`2\cdot13+3\cdot2=26+6=`} size={84} start={at(scene, 3, 0.4)} />
      <Eq x={1180} y={420} tex="32" size={120} color={C.green} start={g} scale />
      <Chips x={100} y={650} start={at(scene, 3, 0.55)} green={g} />
      <Sequence from={chime} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      <Confetti x={1500} y={450} start={chime} seed={5} />
    </>
  );
};

const Pair: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t1 = at(scene, 1, 0);
  const terms = [T`x^{2027}`, T`+3x^{2024}`, T`+5x^{1012}`, T`+7x^2`, T`+9x`, T`+11`];
  const dropAt = at(scene, 2, 0.6);
  const dr = ease(f, dropAt, 16);
  const flip = ease(f, at(scene, 3, 0.55), 10);
  const posX = [210, 380, 640, 900, 1085, 1240];
  return (
    <>
      <Tools b={ON} />
      <Eq x={100} y={290} tex={T`x^3\to-1,\;\text{so}\;x^3+1\to-1+1=0`} size={72} start={at(scene, 0, 0.1)} off={t1} />
      <Eq x={100} y={430} tex={T`(x+1)(x^2-x+1)=x^3+1`} size={56} start={at(scene, 0, 0.6)} off={t1} color={GY} />
      <Eq x={100} y={300} tex={T`P(x)=`} size={60} start={t1 + 4} />
      {terms.map((t, i) => {
        const gone = i === 0 ? dr : 0;
        const col = i === 0 && dr > 0 ? GY : C.ink;
        const second = i === 1;
        return (
          <div key={i} style={{ position: 'absolute', left: posX[i] + 150, top: 300 + gone * 40, whiteSpace: 'nowrap', opacity: ease(f, t1 + 4, 12) * (1 - gone * 0.7) * (second ? 1 - flip : 1) }}>
            <Tex tex={t} size={60} color={col} />
          </div>
        );
      })}
      <div style={{ position: 'absolute', left: posX[1] + 150, top: 300, whiteSpace: 'nowrap', opacity: flip }}><Tex tex={T`+${cv('2x^{2024}')}`} size={60} /></div>
      <Bar x={360} y={395} w={410} color={AM} start={t1 + 18} off={at(scene, 2, 0)} h={10} />
      <Eq x={565} y={410} w={600} center tex={T`2027-2024=3`} size={56} start={t1 + 30} off={at(scene, 2, 0)} color={AM} />
      <Eq x={100} y={470} tex={T`x^{2027}+x^{2024}=x^{2024}(x^3+1)\to0`} size={64} start={at(scene, 2, 0.1)} />
      {[0, 1, 2].map((i) => (
        <div key={i} style={{ position: 'absolute', left: 300 + i * 180, top: 640, width: 150, height: 100, borderRadius: 20, background: i === 0 ? '#c3c9d6' : VI, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, at(scene, 3, 0.05 + i * 0.1), 10) * (i === 0 ? 1 - 0.0 : 1), transform: `translateY(${i === 0 ? ease(f, at(scene, 3, 0.4), 14) * 40 : 0}px)` }}>
          <Tex tex={T`x^{2024}`} size={52} color="#fff" />
        </div>
      ))}
      <Eq x={900} y={640} tex={T`\to${cv('2x^{2024}')}`} size={72} start={at(scene, 3, 0.6)} />
      <Words x={100} y={660} start={at(scene, 3, 0.05)} size={40} color={GY} w={180}>3 of</Words>
    </>
  );
};

const Jump: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const out1 = at(scene, 1, 0);
  const nodes = [{ x: 260, t: T`x^n` }, { x: 760, t: T`x^{n-3}` }, { x: 1260, t: T`x^{n-6}` }];
  const arc = (x0: number, x1: number, y: number, h: number, col: string, p: number) => (
    <path d={`M ${x0} ${y} Q ${(x0 + x1) / 2} ${y - h} ${x1} ${y}`} fill="none" stroke={col} strokeWidth={9} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
  );
  return (
    <>
      <Tools b={ON} />
      <Fade off={out1}>
        <Eq x={100} y={740} tex={T`x^n=x^3\cdot x^{n-3}\to-x^{n-3}`} size={56} start={at(scene, 0, 0.1)} />
        <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
          {arc(300, 720, 400, 170, AM, ease(f, at(scene, 0, 0.1), 16))}
          {arc(800, 1220, 400, 170, AM, ease(f, at(scene, 0, 0.3), 16))}
          {arc(300, 1220, 520, -160, GR, ease(f, at(scene, 0, 0.6), 18))}
        </svg>
        {nodes.map((n, i) => <Eq key={i} x={n.x + 20} y={410} w={300} center tex={n.t} size={64} start={at(scene, 0, 0.02 + i * 0.05)} />)}
        <Words x={510} y={250} center w={400} start={at(scene, 0, 0.15)} size={44} color={AM}>−3: flip</Words>
        <Words x={1010} y={250} center w={500} start={at(scene, 0, 0.35)} size={44} color={AM}>−3: flip back</Words>
        <Words x={760} y={640} center w={700} start={at(scene, 0, 0.65)} size={48} color={GR}>−6: no change</Words>
      </Fade>
      <Eq x={100} y={270} tex={T`2024-6\cdot337=2`} size={64} start={out1 + 6} off={at(scene, 2, 0)} />
      <Machine x={100} y={390} left={T`x^{2024}`} right={T`x^2`} label="same leftover" aw={360} start={at(scene, 1, 0.3)} off={at(scene, 2, 0)} size={72} />
      <Machine x={100} y={540} left={T`2x^{2024}`} right={T`2x^2`} label="same leftover" aw={360} start={at(scene, 1, 0.6)} off={at(scene, 2, 0)} size={72} />
      <Eq x={100} y={270} tex={T`1012-6\cdot168=4`} size={64} start={at(scene, 2, 0.05)} />
      <Machine x={100} y={390} left={T`x^{1012}`} right={T`x^4`} label="same leftover" aw={360} start={at(scene, 2, 0.2)} size={72} />
      <Eq x={100} y={540} tex={T`x^4=x^3\cdot x\to${cv('-x')}`} size={72} start={at(scene, 2, 0.5)} />
      <Eq x={100} y={680} tex={T`5x^{1012}\to${cv('-5x')}`} size={72} start={at(scene, 2, 0.8)} />
    </>
  );
};

const Finish: SceneComponent = ({ scene }) => {
  const out = at(scene, 1, 0);
  const out2 = at(scene, 3, 0);
  return (
    <>
      <Tools b={ON} />
      <Eq x={100} y={290} tex={T`${cb('2x^2')}${cv('-5x')}${cb('+7x^2')}${cv('+9x')}+11`} size={80} start={at(scene, 0, 0.1)} off={out} />
      <Eq x={100} y={420} tex={T`=${cb('9x^2')}${cv('+4x')}+11`} size={80} start={at(scene, 0, 0.6)} off={out} />
      <Eq x={100} y={550} tex={T`2+7=9\qquad-5+9=4`} size={56} start={at(scene, 0, 0.45)} off={out} color={GY} />
      <Eq x={100} y={290} tex={T`9x^2\to9(x-1)=9x-9`} size={72} start={at(scene, 1, 0.1)} off={out2} />
      <Eq x={100} y={420} tex={T`9x-9+4x+11`} size={72} start={at(scene, 1, 0.55)} off={out2} />
      <Eq x={100} y={550} tex={T`${cv('13x')}${cg('+2')}`} size={110} start={at(scene, 2, 0.1)} off={out2} />
      <Eq x={700} y={570} tex={T`2\cdot13+3\cdot2=32`} size={72} start={at(scene, 2, 0.6)} off={out2} color={C.green} />
      <Card x={160} y={290} w={1600} h={400} start={at(scene, 3, 0.1)} border={VI}>
        <div style={{ padding: '40px 0', textAlign: 'center' }}>
          <Tex tex={T`x^n+x^{n-3}\to0`} size={96} />
          <div style={{ marginTop: 40, fontSize: 56, fontWeight: 900, color: VI }}>Two powers 3 apart? The pair cancels.</div>
          <div style={{ marginTop: 14, fontSize: 40, fontWeight: 800, color: GY }}>(when x³ leaves −1)</div>
        </div>
      </Card>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const defs: { chip: string; r1: string; r2: string }[] = [
    { chip: T`\text{D: }x^3\to{+1}`, r1: T`11x^2+14x+11\to25x`, r2: T`2\cdot25+3\cdot0=50` },
    { chip: T`\text{E: }x^{1012}\to{+x}`, r1: T`{+5x}\text{ not }{-5x}\to23x+2`, r2: T`2\cdot23+3\cdot2=52` },
    { chip: T`\text{B: }5x^{1012}\text{ skipped}`, r1: T`18x+2`, r2: T`2\cdot18+3\cdot2=42` },
    { chip: T`\text{C: }3a+2b`, r1: T`\text{right: }13x+2`, r2: T`3\cdot13+2\cdot2=43` },
  ];
  return (
    <>
      <Eq x={640} y={104} tex={T`\text{right: }13x+2\to${cg('32')}`} size={52} color={C.green} />
      {defs.map((d, i) => {
        const y = 180 + i * 160;
        const s = at(scene, i, 0.05);
        const k = ease(f, at(scene, i, 0.82), 14);
        return (
          <div key={i}>
            <Card x={90} y={y} w={1740} h={144} start={s} border={k > 0 ? RD : C.line} />
            <Eq x={130} y={y + 42} tex={d.chip} size={52} start={s + 4} color={k > 0 ? RD : C.ink} />
            <Eq x={780} y={y - 2} tex={d.r1} size={52} start={at(scene, i, 0.35)} />
            <Eq x={780} y={y + 62} tex={d.r2} size={52} start={at(scene, i, 0.55)} />
            {k > 0 && <div style={{ position: 'absolute', left: 1700, top: y + 40, fontSize: 80, fontWeight: 900, color: RD, opacity: k, transform: `scale(${0.6 + 0.4 * k})` }}>✗</div>}
          </div>
        );
      })}
    </>
  );
};

const VDIV = T`x^2+x+1`;
const VP = T`x^{100}+2x^{50}+5x+4`;
const VariantQ: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const ring = ease(f, at(scene, 0, 0.55), 14);
  return (
    <>
      <Words x={100} y={215} start={at(scene, 0, 0.0)} size={44} color={GY} w={300}>divisor</Words>
      <div style={{ position: 'absolute', left: 460, top: 190, display: 'flex', alignItems: 'center', gap: 6, opacity: ease(f, at(scene, 0, 0.05), 12) }}>
        <Tex tex={T`x^2`} size={110} />
        <div style={{ borderRadius: 60, border: `${8 * ring}px solid ${AM}`, padding: '0 14px', boxShadow: ring > 0 ? '0 0 0 6px rgba(245,159,10,0.18)' : undefined }}><Tex tex="+" size={110} /></div>
        <Tex tex={T`x+1`} size={110} />
      </div>
      <Words x={100} y={415} start={at(scene, 1, 0.0)} size={44} color={GY} w={300}>divide</Words>
      <Eq x={460} y={385} tex={VP} size={104} start={at(scene, 1, 0.05)} />
      <Eq x={100} y={600} tex={T`\text{remainder}=\;?`} size={104} start={at(scene, 2, 0.1)} />
    </>
  );
};

const Try2: SceneComponent = ({ scene }) => (
  <>
    <Eq x={100} y={190} tex={VP} size={84} />
    <Eq x={100} y={320} tex={T`\div\,(${VDIV})`} size={84} />
    <Card x={100} y={500} w={900} h={190} border={VI} start={20}>
      <div style={{ paddingTop: 36, textAlign: 'center' }}><Tex tex={T`x^3\to\,?`} size={110} color={VI} /></div>
    </Card>
    <Countdown scene={scene} seconds={5} x={1560} y={470} tick={TICK} />
  </>
);

const VTOOL1 = T`x^2\to-x-1`;
const VSol: SceneComponent = ({ scene }) => {
  const c = at(scene, 6, 1);
  return (
    <>
      <Tool x={1000} w={440} start={at(scene, 0, 0.6)} tex={VTOOL1} />
      <Tool x={1470} w={380} start={at(scene, 2, 0.4)} tex={T`x^3\to+1`} />
      <Fade off={at(scene, 3, 0)}>
        <Eq x={100} y={290} tex={T`x^2=${cy(T`(x^2+x+1)`)}+(${cv('-x')}${cg('-1')})`} size={64} start={at(scene, 0, 0.2)} />
        <Eq x={100} y={420} tex={T`x^3=x\cdot x^2\to x(-x-1)=-x^2-x`} size={60} start={at(scene, 1, 0.1)} />
        <Eq x={100} y={540} tex={T`-x^2-x\to-(-x-1)-x=x+1-x`} size={60} start={at(scene, 1, 0.55)} />
        <Eq x={100} y={660} tex={T`=${cg('1')}`} size={100} start={at(scene, 2, 0.1)} />
      </Fade>
      <Fade off={at(scene, 5, 0)} start={at(scene, 3, 0)}>
        <Eq x={100} y={290} tex={T`100=3\cdot33+1`} size={64} start={at(scene, 3, 0.1)} />
        <Machine x={100} y={390} left={T`x^{100}`} right={cv('x')} start={at(scene, 3, 0.55)} size={72} aw={240} />
        <Eq x={100} y={530} tex={T`50=3\cdot16+2`} size={64} start={at(scene, 4, 0.1)} />
        <Eq x={100} y={640} tex={T`2x^{50}\to2x^2\to2(-x-1)=-2x-2`} size={64} start={at(scene, 4, 0.5)} />
      </Fade>
      <Fade start={at(scene, 5, 0)}>
        <Eq x={100} y={290} tex={T`x-2x+5x=${cv('4x')}`} size={90} start={at(scene, 5, 0.1)} off={at(scene, 6, 0)} />
        <Eq x={100} y={430} tex={T`-2+4=${cg('2')}`} size={90} start={at(scene, 5, 0.55)} off={at(scene, 6, 0)} />
      </Fade>
      <Eq x={100} y={300} tex={T`\text{remainder}=`} size={96} start={at(scene, 6, 0.3)} />
      <Eq x={760} y={285} tex={T`${cv('4x')}${cg('+2')}`} size={130} start={at(scene, 6, 0.6)} scale />
      <Sequence from={c} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      <Confetti x={1400} y={420} start={c} seed={9} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const out = fadeTo(f, at(scene, 2, 0.02), 0, 10);
  return (
    <>
      <div style={{ opacity: out }}>
        <Machine x={130} y={140} left={T`x^{\text{giant}}`} right={T`\text{small}`} start={at(scene, 0, 0.05)} size={84} aw={300} />
        <Card x={130} y={390} w={1000} h={150} start={at(scene, 0, 0.3)} border={VI}>
          <div style={{ paddingTop: 36, textAlign: 'center' }}><Tex tex={T`x^2-x+1:\;x^3\to-1`} size={64} /></div>
        </Card>
        <Card x={130} y={590} w={1000} h={150} start={at(scene, 0, 0.6)} border={VI}>
          <div style={{ paddingTop: 36, textAlign: 'center' }}><Tex tex={T`x^2+x+1:\;x^3\to+1`} size={64} /></div>
        </Card>
        <Words x={1180} y={410} start={at(scene, 1, 0.15)} size={46} color={AM} w={680}>odd flips → −</Words>
        <Words x={1180} y={470} start={at(scene, 1, 0.45)} size={46} color={AM} w={680}>even flips → +</Words>
      </div>
      <SignOff start={at(scene, 2, 0.1)} text="Now go try the variant again without me!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  's1-swap': Swap,
  's1-cube': Cube,
  's1-first': First,
  's1-others': Others,
  's1-add': Add,
  's2-pair': Pair,
  's2-jump': Jump,
  's2-finish': Finish,
  traps: Traps,
  'variant-q': VariantQ,
  try2: Try2,
  'variant-sol': VSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the giant power over the divisor, an arrow to a dashed "?" box. No x³, no x − 1, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a" style={{ whiteSpace: 'nowrap' }}>What's Left</span>, <span key="b" style={{ color: RD }}>Over?</span>]}>
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
      <Tex tex={T`x^{2027}`} size={150} />
      <Tex tex={T`+3x^{2024}+\cdots`} size={60} color={GY} />
      <div style={{ width: 500, height: 9, background: C.ink, borderRadius: 5, margin: '8px 0' }} />
      <Tex tex={T`x^2-x+1`} size={84} />
      <div style={{ fontSize: 64, fontWeight: 900, color: GY, lineHeight: 1 }}>↓</div>
      <div style={{ width: 190, height: 105, border: `8px dashed ${VI}`, borderRadius: 26, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Tex tex="?" size={84} color={VI} />
      </div>
    </div>
  </ThumbFrame>
);
