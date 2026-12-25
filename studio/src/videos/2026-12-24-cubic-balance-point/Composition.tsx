import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { BAD, Curve, Dot, Eq, Lbl, Note, Pillx, Pl, QCard, Stage, Terms, type Box, type Mapper, type Win } from './parts';

export const SLUG = '2026-12-24-cubic-balance-point';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
const T = String.raw;

const PA = C.violet; // a
const PB = C.primary; // b
const GOLD = C.amber; // balance point
const CURVE = C.blue;
const ca = (s: string) => T`{\color{#7b61ff}${s}}`;
const cb = (s: string) => T`{\color{#0cc281}${s}}`;
const cg = (s: string) => T`{\color{#f59f0a}${s}}`;

// ---------- maths (same numbers as verify.py) ----------
const F = (n: number) => n ** 3 - 3 * n ** 2 + 5 * n;
const solve = (t: number) => {
  let lo = -3;
  let hi = 4;
  for (let i = 0; i < 60; i++) {
    const m = (lo + hi) / 2;
    if (F(m) < t) lo = m;
    else hi = m;
  }
  return (lo + hi) / 2;
};
const AN = solve(1); // ≈ 0.2291, never printed
const BN = solve(5); // ≈ 1.7709, never printed

const GBOX: Box = [1000, 110, 800, 720];
const GWIN: Win = [-0.6, 2.6, -1.5, 7.5];

/** The graph of the rule: about 250 px per input unit, 85 px per output unit, y up, clipped. */
const Graph: React.FC<{ id: string; box?: Box; opacity?: number; curve?: number; yt?: number[]; xt?: boolean; extra?: (P: Mapper) => React.ReactNode }> = ({ id, box = GBOX, opacity = 1, curve = 1, yt = [], xt = true, extra }) => (
  <Stage>
    <Pl id={id} box={box} win={GWIN} opacity={opacity}>
      {(P) => (
        <>
          {xt && [0, 1, 2].map((n) => <Lbl key={n} p={[P(n, 0)[0] + (n === 0 ? 24 : 0), P(0, -0.42)[1]]} size={40} color={C.muted}>{n}</Lbl>)}
          {yt.map((v) => <Lbl key={v} p={[P(-0.44, v)[0], P(0, v)[1]]} size={40} color={C.muted}>{v}</Lbl>)}
          <Lbl p={P(2.55, -1.1)} anchor="end" size={38} color={C.muted}>input n</Lbl>
          <Lbl p={P(-0.55, 7.15)} anchor="start" size={38} color={C.muted}>output</Lbl>
          <Curve fn={F} P={P} win={GWIN} progress={curve} width={11} color={CURVE} />
          {extra?.(P)}
        </>
      )}
    </Pl>
  </Stage>
);

const HL: React.FC<{ P: Mapper; y: number; color: string; p?: number; dash?: boolean; width?: number; n0?: number }> = ({ P, y, color, p = 1, dash = true, width = 6, n0 = -0.3 }) => {
  if (p <= 0) return null;
  const [x0, py] = P(n0, y);
  const [x1] = P(GWIN[1], y);
  return <line x1={x0} y1={py} x2={x0 + (x1 - x0) * p} y2={py} stroke={color} strokeWidth={width} strokeDasharray={dash ? '22 14' : undefined} />;
};

/** A cell centred at cx, with an optional strike line that draws at frame `strike`. */
const Cx: React.FC<{ cx: number; y: number; tex: string; start: number; size?: number; color?: string; strike?: number; w?: number; hl?: string }> = ({ cx, y, tex, start, size = 56, color = C.ink, strike, w = 240, hl }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  if ((s.opacity as number) <= 0) return null;
  const sp = strike === undefined ? 0 : ease(f, strike, 12);
  return (
    <div style={{ position: 'absolute', left: cx - w / 2, top: y, width: w, textAlign: 'center', whiteSpace: 'nowrap', transform: s.transform, opacity: (s.opacity as number) * (1 - 0.55 * sp), ...(hl && { background: hl, borderRadius: 18 }) }}>
      <Tex tex={tex} size={size} color={color} />
      {sp > 0 && <div style={{ position: 'absolute', left: '10%', top: '56%', height: 9, width: `${sp * 80}%`, background: BAD, borderRadius: 5, transform: 'rotate(-12deg)' }} />}
    </div>
  );
};

const ChoiceRow: React.FC<{ y: number; x?: number; lit?: (i: number) => number; show?: number; green?: boolean; strike?: number }> = ({ y, x = 110, lit = () => 0, show = 0, green = false, strike }) => {
  const f = useCurrentFrame();
  const items = ['0', '1', '2', '4', '6'];
  const sp = strike === undefined ? 0 : ease(f, strike, 14);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 26, opacity: ease(f, show, 14) }}>
      {items.map((c, i) => {
        const l = ease(f, lit(i), 8);
        const win = green && i === 2;
        return (
          <div key={i} style={{ position: 'relative', background: win ? 'rgba(33,196,93,0.18)' : C.card, borderRadius: 20, padding: '12px 30px', fontSize: 56, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', border: `5px solid ${win ? C.green : `rgba(123,97,255,${l})`}`, transform: `scale(${1 + 0.06 * l})`, opacity: win ? 1 : 0.6 + 0.4 * l - 0.45 * sp }}>
            <span style={{ color: C.muted, fontSize: 36, marginRight: 14 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={56} />
            {sp > 0 && !win && <div style={{ position: 'absolute', left: 8, top: '50%', height: 8, width: `${sp * 90}%`, background: BAD, borderRadius: 4, transform: 'rotate(-14deg)' }} />}
          </div>
        );
      })}
    </div>
  );
};

/** Output arcs between two cells of a table: a curved line with a label. */
const Arc: React.FC<{ x0: number; x1: number; y: number; h: number; color: string; start: number; end?: number; label: string; dy?: number }> = ({ x0, x1, y, h, color, start, end, label, dy = 0 }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 18);
  const o = end === undefined ? 1 : fadeTo(f, end, 0, 10);
  if (p <= 0 || o <= 0) return null;
  const mx = (x0 + x1) / 2;
  return (
    <g opacity={o}>
      <path d={`M ${x0} ${y} Q ${mx} ${y + h * 2} ${x1} ${y}`} fill="none" stroke={color} strokeWidth={8} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
      <Lbl p={[mx, y + h + 34 + dy]} size={46} color={color} opacity={p}>{label}</Lbl>
    </g>
  );
};

const Fulcrum: React.FC<{ cx: number; y: number; start: number; label: React.ReactNode; color?: string; size?: number }> = ({ cx, y, start, label, color = GOLD, size = 46 }) => {
  const f = useCurrentFrame();
  const s = pop(f, start, 30);
  if (s <= 0) return null;
  return (
    <>
      <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
        <g transform={`translate(${cx} ${y}) scale(${s})`}>
          <polygon points="0,0 -60,100 60,100" fill={color} />
          <line x1={-230} y1={0} x2={230} y2={0} stroke={color} strokeWidth={14} strokeLinecap="round" />
        </g>
      </svg>
      <div style={{ position: 'absolute', left: cx + 90, top: y + 20, whiteSpace: 'nowrap', fontSize: size, fontWeight: 900, color, opacity: s }}>{label}</div>
    </>
  );
};

// ---------- scenes ----------
const RULE = T`n^3-3n^2+5n`;

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = at(scene, 1, 0.45);
  const wig = (k: number) => (f < g ? 0 : Math.sin((f - g) / 3 + k) * 3);
  const row = (y: number, letter: string, col: string, out: string, t: number) => (
    <>
      <div style={{ position: 'absolute', left: 170, top: y, width: 130, height: 130, borderRadius: 65, background: col, color: '#fff', fontSize: 84, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', ...fadeUp(f, 0) }}>{letter}</div>
      <div style={{ position: 'absolute', left: 330, top: y + 12, fontSize: 80, fontWeight: 900, color: C.muted, ...fadeUp(f, 4) }}>→</div>
      <div style={{ position: 'absolute', left: 470, top: y, height: 130, boxSizing: 'border-box', padding: '0 40px', display: 'flex', alignItems: 'center', background: C.card, border: `6px solid ${C.line}`, borderRadius: 30, boxShadow: '0 8px 28px rgba(30,40,80,0.08)', ...fadeUp(f, 4) }}>
        <Tex tex={RULE} size={70} />
      </div>
      <div style={{ position: 'absolute', left: 1230, top: y + 12, fontSize: 80, fontWeight: 900, color: C.muted, ...fadeUp(f, 6) }}>→</div>
      <div style={{ position: 'absolute', left: 1360, top: y - 10, fontSize: 150, fontWeight: 900, color: col, transform: `scale(${0.4 + 0.6 * pop(f, t, 30)})`, opacity: pop(f, t, 30) }}>{out}</div>
    </>
  );
  const card = (x: number, label: string, k: number, d: number) => (
    <div style={{ position: 'absolute', left: x, top: 660, width: 740, height: 150, boxSizing: 'border-box', background: C.card, borderRadius: 36, border: `8px solid ${C.ink}`, boxShadow: '0 10px 34px rgba(30,40,80,0.10)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 70, fontWeight: 900, transform: `rotate(${wig(k)}deg)`, ...fadeUp(f, d) }}>
      {label}
    </div>
  );
  return (
    <>
      {row(150, 'a', PA, '1', at(scene, 0, 0.45))}
      {row(340, 'b', PB, '5', at(scene, 0, 0.8))}
      <div style={{ position: 'absolute', left: 0, right: 0, top: 500, textAlign: 'center', whiteSpace: 'nowrap', ...fadeUp(f, at(scene, 1, 0.05)) }}>
        <Tex tex={T`a+b=\;?`} size={110} />
      </div>
      {card(120, 'more than 3', 0, at(scene, 1, 0.3))}
      {card(1060, 'less than 3', 2, at(scene, 1, 0.38))}
    </>
  );
};

const EQ_A = T`a^3-3a^2+5a=1`;
const EQ_B = T`b^3-3b^2+5b=5`;

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <QCard x={110} y={140} w={1700} size={52}>
        <div>Real numbers <Tex tex="a" size={54} /> and <Tex tex="b" size={54} /> satisfy</div>
        <div style={{ marginTop: 6 }}><Mark on={at(scene, 1, 0.5)}><Tex tex={EQ_A} size={62} /></Mark></div>
        <div style={{ marginTop: 6 }}><Mark on={at(scene, 2, 0.5)}><Tex tex={EQ_B} size={62} /></Mark></div>
        <div style={{ marginTop: 6 }}>What is <Mark on={at(scene, 3, 0.2)}><Tex tex="a+b" size={58} /></Mark>?</div>
      </QCard>
      <ChoiceRow y={670} lit={(i) => at(scene, 4, 0.04 + i * 0.18)} show={0} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const q = fadeTo(f, at(scene, 2, 0.3), 0, 12);
  const pill = (x: number, y: number, t: string, col: string, start: number, size = 64) => (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', background: col, color: '#fff', borderRadius: 999, padding: '8px 36px', fontSize: size, fontWeight: 900, ...fadeUp(f, start) }}>{t}</div>
  );
  const glow = ease(f, at(scene, 0, 0.5), 20);
  return (
    <>
      <Eq x={110} y={140} tex={T`${ca('a')}^3-3${ca('a')}^2+5${ca('a')}=1`} start={0} size={66} />
      <Eq x={110} y={250} tex={T`${cb('b')}^3-3${cb('b')}^2+5${cb('b')}=5`} start={4} size={66} />
      <div style={{ position: 'absolute', left: 1000, top: 160, whiteSpace: 'nowrap', background: C.card, border: `7px solid rgba(245,159,10,${glow})`, borderRadius: 30, padding: '6px 34px', ...fadeUp(f, at(scene, 0, 0.35)) }}>
        <Tex tex={T`(\;\;)^3-3(\;\;)^2+5(\;\;)`} size={68} />
      </div>
      <Note x={1000} y={280} w={800} start={at(scene, 0, 0.55)} size={46} color={C.muted}>one shared rule</Note>
      {pill(110, 400, 'a → 1', PA, at(scene, 1, 0.1))}
      {pill(110, 530, 'b → 5', PB, at(scene, 1, 0.45))}
      <div style={{ position: 'absolute', left: 700, top: 400, opacity: q }}>
        <div style={{ ...fadeUp(f, at(scene, 1, 0.55)), fontSize: 66, fontWeight: 900, color: C.muted }}>a = ?</div>
        <div style={{ ...fadeUp(f, at(scene, 1, 0.65)), fontSize: 66, fontWeight: 900, color: C.muted, marginTop: 52 }}>b = ?</div>
      </div>
      {pill(110, 700, 'a + b = ?', C.ink, at(scene, 2, 0.3), 84)}
    </>
  );
};

const Try: SceneComponent = ({ scene }) => (
  <>
    <QCard x={90} y={140} w={1160} size={50}>
      <div style={{ marginBottom: 6 }}><Tex tex={EQ_A} size={60} /></div>
      <div style={{ marginBottom: 6 }}><Tex tex={EQ_B} size={60} /></div>
      <div>What is <Tex tex="a+b" size={56} />?</div>
    </QCard>
    <ChoiceRow x={90} y={560} />
    <Countdown scene={scene} seconds={5} x={1560} y={470} tick={TICK} />
  </>
);

// ---- Solution 1 ----
const TCX = (i: number) => 195 + 190 * i; // table column centre, i = 0..4 for inputs -1..3
const TIN = [-1, 0, 1, 2, 3];

const Table: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const hl = ease(f, at(scene, 3, 0.2), 14);
  const hlIn = ease(f, at(scene, 5, 0.75), 14);
  // [column index, input start line/frac, output string, output start]
  const cols: { i: number; inStart: number; out: string; outStart: number }[] = [
    { i: 1, inStart: at(scene, 0, 0.5), out: '0', outStart: at(scene, 1, 0.4) },
    { i: 2, inStart: at(scene, 0, 0.6), out: '3', outStart: at(scene, 1, 0.92) },
    { i: 3, inStart: at(scene, 0, 0.7), out: '6', outStart: at(scene, 2, 0.5) },
    { i: 0, inStart: at(scene, 4, 0.1), out: '-9', outStart: at(scene, 4, 0.45) },
    { i: 4, inStart: at(scene, 4, 0.1), out: '15', outStart: at(scene, 4, 0.85) },
  ];
  const lbl = (y: number, t: string) => <div style={{ position: 'absolute', left: 90, top: y, fontSize: 40, fontWeight: 800, color: C.muted, ...fadeUp(f, 0) }}>{t}</div>;
  return (
    <>
      {lbl(150, 'input n')}
      {lbl(300, 'output')}
      {cols.map((c) => (
        <div key={c.i}>
          <Cx cx={TCX(c.i)} y={190} w={170} tex={String(TIN[c.i])} start={c.inStart} size={70} color={c.i === 2 && hlIn > 0 ? GOLD : C.ink} hl={c.i === 2 ? `rgba(245,159,10,${0.25 * hlIn})` : undefined} />
          <Cx cx={TCX(c.i)} y={340} w={170} tex={c.out} start={c.outStart} size={70} color={c.i === 2 && hl > 0 ? GOLD : C.ink} hl={c.i === 2 ? `rgba(245,159,10,${0.25 * hl})` : undefined} />
        </div>
      ))}
      <Stage>
        <Arc x0={TCX(2)} x1={TCX(1)} y={450} h={60} color={C.blue} start={at(scene, 3, 0.35)} dy={0} end={at(scene, 4, 0.05)} label="3 below" />
        <Arc x0={TCX(2)} x1={TCX(3)} y={450} h={60} color={C.blue} start={at(scene, 3, 0.55)} dy={52} end={at(scene, 4, 0.05)} label="3 above" />
        <Arc x0={TCX(2)} x1={TCX(0)} y={450} h={80} color={C.blue} start={at(scene, 5, 0.1)} label="12 below" />
        <Arc x0={TCX(2)} x1={TCX(4)} y={450} h={80} color={C.blue} start={at(scene, 5, 0.3)} label="12 above" />
      </Stage>
      <Fulcrum cx={TCX(2)} y={720} start={at(scene, 5, 0.75)} label={<>balance point<span style={{ color: C.ink }}> ?</span></>} />
      {/* working */}
      <Eq x={1110} y={150} tex={RULE} start={at(scene, 0, 0.3)} size={60} />
      <Eq x={1110} y={260} tex={T`1:\;1-3+5=3`} start={at(scene, 1, 0.6)} size={58} />
      <Eq x={1110} y={350} tex={T`2:\;8-12+10=6`} start={at(scene, 2, 0.15)} size={58} />
      <Eq x={1110} y={440} tex={T`2^3=8,\,3{\cdot}2^2=12,\,5{\cdot}2=10`} start={at(scene, 2, 0.3)} size={48} color={C.muted} />
      <Eq x={1110} y={560} tex={T`-1:\;-1-3-5=-9`} start={at(scene, 4, 0.35)} size={58} />
      <Eq x={1110} y={650} tex={T`3:\;27-27+15=15`} start={at(scene, 4, 0.75)} size={58} />
    </>
  );
};

const SCX = [790, 1040, 1290, 1540]; // column centres: 1, x, x², x³
const Shift: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const strike = at(scene, 4, 0.5);
  const sp = ease(f, at(scene, 0, 0.6), 16);
  const chk = f >= at(scene, 5, 0.3);
  const hdr = ['1', 'x', 'x^2', 'x^3'];
  return (
    <>
      <Eq x={90} y={140} tex={T`\text{input}=1+x`} start={at(scene, 0, 0.45)} size={68} />
      {/* tiny number line */}
      <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: sp }}>
        <line x1={1100} y1={205} x2={1800} y2={205} stroke={C.muted} strokeWidth={6} strokeLinecap="round" />
        <line x1={1450} y1={183} x2={1450} y2={227} stroke={C.ink} strokeWidth={8} />
        <line x1={1450} y1={155} x2={1450 + 220 * sp} y2={155} stroke={PA} strokeWidth={9} strokeLinecap="round" />
        <polygon points={`${1450 + 220 * sp},155 ${1450 + 220 * sp - 24},139 ${1450 + 220 * sp - 24},171`} fill={PA} />
      </svg>
      <Stage>
        <Lbl p={[1450, 252]} size={46} color={C.ink} opacity={sp}>1</Lbl>
        <Lbl p={[1640, 252]} size={46} color={PA} opacity={sp}>step x</Lbl>
      </Stage>
      <Note x={1100} y={140} w={340} start={at(scene, 0, 0.8)} size={40} color={C.muted}>x can be negative</Note>
      {hdr.map((h, i) => <Cx key={h} cx={SCX[i]} y={290} tex={h} start={at(scene, 1, 0.0)} size={52} color={C.muted} />)}
      {/* rows */}
      <Eq x={90} y={360} tex={T`(1+x)^3=`} start={at(scene, 1, 0.2)} size={54} />
      {['1', '3x', '3x^2', 'x^3'].map((t, i) => <Cx key={i} cx={SCX[i]} y={360} tex={i ? '+' + t : t} start={at(scene, 1, 0.35 + i * 0.13)} size={54} strike={i === 2 ? strike : undefined} />)}
      <Eq x={90} y={450} tex={T`-3(1+x)^2=`} start={at(scene, 2, 0.1)} size={54} />
      {['-3', '-6x', '-3x^2'].map((t, i) => <Cx key={i} cx={SCX[i]} y={450} tex={t} start={at(scene, 2, 0.4 + i * 0.15)} size={54} strike={i === 2 ? strike : undefined} />)}
      <Eq x={90} y={540} tex={T`5(1+x)=`} start={at(scene, 3, 0.1)} size={54} />
      {['5', '+5x'].map((t, i) => <Cx key={i} cx={SCX[i]} y={540} tex={t} start={at(scene, 3, 0.4 + i * 0.2)} size={54} />)}
      {/* output row */}
      <div style={{ position: 'absolute', left: 70, top: 625, width: 1580, height: 6, background: C.line, ...fadeUp(f, at(scene, 5, 0.1)) }} />
      <Eq x={90} y={655} tex={T`\text{output}=`} start={at(scene, 5, 0.1)} size={54} />
      {['3', '+2x', '', '+x^3'].map((t, i) => t && <Cx key={i} cx={SCX[i]} y={655} tex={t} start={at(scene, 5, 0.25 + i * 0.1)} size={56} color={C.ink} />)}
      <div style={{ position: 'absolute', left: 640, top: 645, width: 1000, height: 100, boxSizing: 'border-box', border: `7px solid ${GOLD}`, borderRadius: 24, opacity: ease(f, at(scene, 5, 0.55), 12) }} />
      {/* small inset */}
      <Eq x={90} y={790} tex={T`(1+x)^3=(1+x)(1+2x+x^2)`} start={at(scene, 1, 0.1)} end={at(scene, 2, 0.1)} size={48} color={C.muted} />
      <Eq x={90} y={790} tex={T`(1+x)^2=1+2x+x^2`} start={at(scene, 2, 0.2)} end={at(scene, 3, 0.1)} size={48} color={C.muted} />
      <div style={{ position: 'absolute', left: 640, top: 770, whiteSpace: 'nowrap', background: GOLD, color: '#fff', borderRadius: 999, padding: '4px 22px', fontSize: 40, fontWeight: 900, ...fadeUp(f, at(scene, 5, 0.3)) }}>
        balance point {chk ? '✓' : '?'}
      </div>
    </>
  );
};

const Flip: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const gl = (a: number) => ease(f, a, 18);
  const flipT = ease(f, at(scene, 3, 0.15), 40); // 0 → 1 : b's arrow swings onto a
  const arrowEnd = 1 + (BN - 1) * (1 - 2 * flipT);
  const climb = ease(f, at(scene, 4, 0.2), 90);
  const stepsOn = ease(f, at(scene, 5, 0.3), 18);
  const chime = at(scene, 6, 0.92);
  const fade4 = fadeTo(f, at(scene, 4, 0.0), 0, 10);
  const AX = -0.8; // output height of the step arrows
  const arrow = (P: Mapper, n0: number, n1: number, col: string, op = 1) => {
    const [x0, y0] = P(n0, AX);
    const [x1] = P(n1, AX);
    const d = x1 >= x0 ? 1 : -1;
    return (
      <g opacity={op}>
        <line x1={x0} y1={y0} x2={x1 - d * 22} y2={y0} stroke={col} strokeWidth={9} strokeLinecap="round" />
        <polygon points={`${x1},${y0} ${x1 - d * 28},${y0 - 17} ${x1 - d * 28},${y0 + 17}`} fill={col} />
      </g>
    );
  };
  return (
    <>
      <div style={{ opacity: fade4 }}>
        <Eq x={90} y={130} tex={T`3+2x+x^3=1`} start={at(scene, 0, 0.1)} size={56} />
        <Eq x={90} y={215} tex={T`${ca(T`2x+x^3=-2`)}`} start={at(scene, 0, 0.5)} size={60} box={PA} />
        <Eq x={90} y={330} tex={T`3+2x+x^3=5`} start={at(scene, 1, 0.1)} size={56} />
        <Eq x={90} y={415} tex={T`${cb(T`2x+x^3=2`)}`} start={at(scene, 1, 0.5)} size={60} box={PB} />
        <Eq x={90} y={535} tex={T`x\to-x`} start={at(scene, 2, 0.2)} size={56} />
        <Eq x={90} y={615} tex={T`2x+x^3\to-(2x+x^3)`} start={at(scene, 2, 0.55)} size={56} />
        <Eq x={90} y={715} tex={T`-(2)=-2\;\checkmark`} start={at(scene, 3, 0.4)} size={58} color={PB} />
      </div>
      <Eq x={90} y={140} tex={T`x\!\uparrow\;\Rightarrow\;2x\!\uparrow,\;x^3\!\uparrow`} start={at(scene, 4, 0.1)} end={at(scene, 5, 0.0)} size={54} />
      <Note x={90} y={270} w={800} start={at(scene, 4, 0.3)} end={at(scene, 5, 0.0)} size={52} color={CURVE}>always climbs</Note>
      <Eq x={90} y={140} tex={T`${ca('a')}=1-\text{step}`} start={at(scene, 5, 0.15)} size={68} />
      <Eq x={90} y={250} tex={T`${cb('b')}=1+\text{step}`} start={at(scene, 5, 0.5)} size={68} />
      <Eq x={90} y={420} tex={T`(1-\text{step})+(1+\text{step})`} start={at(scene, 6, 0.1)} end={at(scene, 6, 0.4)} size={58} />
      <Eq x={90} y={420} tex={T`(1-\cancel{\text{step}})+(1+\cancel{\text{step}})`} start={at(scene, 6, 0.4)} size={58} />
      <Eq x={90} y={510} tex={T`=1+1=2`} start={at(scene, 6, 0.55)} size={68} />
      <Sequence from={chime} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      {pop(f, chime, 30) > 0 && (
        <div style={{ position: 'absolute', left: 90, top: 660, whiteSpace: 'nowrap', background: C.green, color: '#fff', borderRadius: 999, padding: '6px 54px', fontSize: 100, fontWeight: 900, transform: `scale(${pop(f, chime, 30)})`, transformOrigin: 'left center', boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>2 · C</div>
      )}
      <Confetti x={300} y={700} start={chime} seed={7} />
      <Graph
        id="gflip"
        yt={[1, 3, 5, 6]}
        extra={(P) => {
          const g3 = P(1, 3);
          const dA = pop(f, at(scene, 0, 0.8), 30);
          const dB = pop(f, at(scene, 1, 0.8), 30);
          const [lx] = P(1.92, 0);
          return (
            <>
              <HL P={P} y={1} color={PA} p={gl(at(scene, 0, 0.45))} dash width={6} />
              <HL P={P} y={5} color={PB} p={gl(at(scene, 1, 0.45))} dash width={6} />
              <line x1={lx} y1={P(0, 1)[1]} x2={lx} y2={P(0, 3)[1]} stroke={PA} strokeWidth={7} opacity={gl(at(scene, 0, 0.7))} />
              <line x1={lx} y1={P(0, 3)[1]} x2={lx} y2={P(0, 5)[1]} stroke={PB} strokeWidth={7} opacity={gl(at(scene, 1, 0.7))} />
              <Lbl p={[lx + 14, P(0, 2)[1]]} anchor="start" size={38} color={PA} opacity={gl(at(scene, 0, 0.75))}>2 below</Lbl>
              <Lbl p={[lx + 14, P(0, 4)[1]]} anchor="start" size={38} color={PB} opacity={gl(at(scene, 1, 0.75))}>2 above</Lbl>
              <Dot p={g3} color={GOLD} r={19} s={pop(f, at(scene, 0, 0.1), 30)} />
              <Dot p={P(AN, 1)} color={PA} r={19} s={dA} />
              <Lbl p={[P(AN, 1)[0] - 34, P(AN, 1)[1] + 6]} size={52} color={PA} opacity={dA}>a</Lbl>
              <Dot p={P(BN, 5)} color={PB} r={19} s={dB} />
              <Lbl p={[P(BN, 5)[0] - 34, P(BN, 5)[1] - 6]} size={52} color={PB} opacity={dB}>b</Lbl>
              {/* b's step flips onto a */}
              {f >= at(scene, 3, 0.0) && f < at(scene, 5, 0.0) && arrow(P, 1, arrowEnd, PB, 0.9)}
              {/* a climbing dot */}
              {f >= at(scene, 4, 0.2) && f < at(scene, 5, 0.0) && <Dot p={P(-0.2 + 2.4 * climb, F(-0.2 + 2.4 * climb))} color={C.ink} r={16} />}
              {/* equal steps on the axis */}
              {arrow(P, 1, AN, PA, stepsOn)}
              {arrow(P, 1, BN, PB, stepsOn)}
              <Lbl p={[(P(AN, 0)[0] + P(1, 0)[0]) / 2, P(0, AX)[1] + 40]} size={38} color={PA} opacity={stepsOn}>step</Lbl>
              <Lbl p={[(P(BN, 0)[0] + P(1, 0)[0]) / 2, P(0, AX)[1] + 40]} size={38} color={PB} opacity={stepsOn}>step</Lbl>
              <Dot p={[P(1, 0)[0], P(0, AX)[1]]} color={GOLD} r={12} s={stepsOn} />
            </>
          );
        }}
      />
    </>
  );
};

// ---- Solution 2 ----
const Add: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const o1 = fadeTo(f, at(scene, 3, 0.0), 0, 12); // rows 120–320
  const o2 = fadeTo(f, at(scene, 4, 0.0), 0, 12); // rows 430, 520
  return (
    <>
      <div style={{ opacity: o1 }}>
        <Eq x={140} y={140} tex={T`3+2x+x^3=1`} start={at(scene, 0, 0.2)} size={58} color={C.muted} />
        <Eq x={140} y={225} tex={T`3+2y+y^3=5`} start={at(scene, 0, 0.5)} size={58} color={C.muted} />
        <Eq x={140} y={310} tex={T`${ca('a')}=1+x`} start={at(scene, 1, 0.2)} size={62} />
        <Eq x={760} y={310} tex={T`${cb('b')}=1+y`} start={at(scene, 1, 0.5)} size={62} />
        <Note x={1300} y={318} w={560} start={at(scene, 1, 0.65)} size={42} color={C.muted}>x: a's step, y: b's step</Note>
      </div>
      <div style={{ opacity: o2 }}>
        <Eq x={140} y={430} tex={T`${ca(T`x^3+2x=-2`)}`} start={at(scene, 2, 0.15)} size={62} />
        <Eq x={140} y={520} tex={T`${cb(T`y^3+2y=2`)}`} start={at(scene, 2, 0.5)} size={62} />
      </div>
      <Eq x={140} y={630} tex={T`x^3+y^3+2x+2y=0`} start={at(scene, 3, 0.1)} size={64} />
      <Eq x={1180} y={640} tex={T`-2+2=0`} start={at(scene, 3, 0.4)} size={58} color={C.muted} />
      <Eq x={140} y={430} tex={T`x^3+y^3=${cg('(x+y)')}(x^2-xy+y^2)`} start={at(scene, 4, 0.2)} size={58} />
      <Eq x={140} y={520} tex={T`2x+2y=2${cg('(x+y)')}`} start={at(scene, 4, 0.6)} size={58} />
      <Eq x={140} y={750} tex={T`${cg('(x+y)')}(x^2-xy+y^2+2)=0`} start={at(scene, 5, 0.35)} size={64} box={GOLD} />
    </>
  );
};

const Positive: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const o3 = fadeTo(f, at(scene, 3, 0.05), 0, 12);
  const card = (x: number, tex: React.ReactNode, col: string, start: number) => (
    <div style={{ position: 'absolute', left: x, top: 260, width: 800, boxSizing: 'border-box', background: C.card, border: `7px solid ${col}`, borderRadius: 32, padding: '36px 44px', fontSize: 58, fontWeight: 900, lineHeight: 1.3, boxShadow: '0 10px 34px rgba(30,40,80,0.09)', ...fadeUp(f, start) }}>
      {tex}
    </div>
  );
  return (
    <>
      <div style={{ opacity: o3 }}>
        <Eq x={110} y={140} tex={T`x^2-xy+y^2=\tfrac12\left[x^2+y^2+(x-y)^2\right]`} start={at(scene, 0, 0.1)} size={58} />
        <Eq x={110} y={235} tex={T`x^2+y^2+x^2-2xy+y^2=2x^2-2xy+2y^2`} start={at(scene, 0, 0.55)} size={50} color={C.muted} />
        <Eq x={110} y={330} tex={T`x^2\ge0,\;\;y^2\ge0,\;\;(x-y)^2\ge0`} start={at(scene, 1, 0.1)} size={58} />
        <Eq x={110} y={440} tex={T`x^2-xy+y^2+2\ge2`} start={at(scene, 1, 0.55)} size={60} />
        <Note x={1050} y={450} w={760} start={at(scene, 2, 0.1)} size={54} color={PB}>≥ 2, so not 0</Note>
        <Eq x={110} y={570} tex={T`x+y=0`} start={at(scene, 2, 0.35)} size={64} box={GOLD} />
        <Eq x={760} y={575} tex={T`(x+y)(x^2-xy+y^2+2)=0`} start={at(scene, 1, 0.4)} size={54} />
        <Eq x={110} y={690} tex={T`a+b=(1+x)+(1+y)=2+(x+y)=2`} start={at(scene, 2, 0.6)} size={60} />
      </div>
      {card(110, <>sum of cubes<br />→ add and factor</>, PA, at(scene, 3, 0.1))}
      {card(1010, <>picture<br />→ balance point</>, GOLD, at(scene, 3, 0.45))}
    </>
  );
};

// ---- traps ----
const TrapCard: React.FC<{ x: number; y: number; start: number; end: number; bad: string; tag: string; good: string }> = ({ x, y, start, end, bad, tag, good }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * fadeTo(f, end, 0, 10);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 840, height: 205, boxSizing: 'border-box', background: C.card, border: `6px solid ${BAD}`, borderRadius: 28, padding: '14px 30px', transform: s.transform, opacity: o, boxShadow: '0 6px 22px rgba(30,40,80,0.07)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 18, whiteSpace: 'nowrap' }}>
        <span style={{ fontSize: 52, fontWeight: 900, color: BAD }}>✗</span>
        <Tex tex={bad} size={54} />
        {tag && <span style={{ background: BAD, color: '#fff', borderRadius: 999, padding: '0 22px', fontSize: 40, fontWeight: 900 }}>{tag}</span>}
      </div>
      <div style={{ whiteSpace: 'nowrap', marginTop: 4, display: 'flex', alignItems: 'center', gap: 14 }}>
        <span style={{ fontSize: 46, fontWeight: 900, color: C.green }}>✓</span>
        <Tex tex={good} size={48} color={C.green} />
      </div>
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const end = at(scene, 4, 0.0);
  const p5 = (a: number) => ease(f, a, 18);
  return (
    <>
      <ChoiceRow y={135} x={90} green strike={at(scene, 6, 0.35)} />
      <TrapCard x={90} y={295} start={at(scene, 0, 0.1)} end={end} bad={T`1+5=6`} tag="outputs" good={T`a+b\text{ adds inputs}`} />
      <TrapCard x={980} y={295} start={at(scene, 1, 0.1)} end={end} bad={T`5-1=4`} tag="outputs" good={T`a+b\text{ adds inputs}`} />
      <TrapCard x={90} y={525} start={at(scene, 2, 0.1)} end={end} bad={T`a=-b\;\to\;0`} tag="" good={T`(a-1)=-(b-1)`} />
      <TrapCard x={980} y={525} start={at(scene, 3, 0.1)} end={end} bad={T`0+1=1`} tag="" good={T`0+1+1=2`} />
      <Eq x={90} y={290} tex={T`${ca(T`0<a<1`)}`} start={at(scene, 5, 0.25)} size={70} />
      <Eq x={90} y={390} tex={T`${cb(T`1<b<2`)}`} start={at(scene, 5, 0.6)} size={70} />
      <Eq x={90} y={505} tex={T`0+1<a+b<1+2`} start={at(scene, 6, 0.1)} size={64} />
      <Eq x={90} y={600} tex={T`1<a+b<3`} start={at(scene, 6, 0.5)} size={72} box={GOLD} />
      <div style={{ position: 'absolute', left: 640, top: 614, whiteSpace: 'nowrap', background: C.card, border: `7px solid ${C.green}`, borderRadius: 28, padding: '8px 24px', fontSize: 44, fontWeight: 900, ...fadeUp(f, at(scene, 6, 0.75)) }}>
        less than 3 <span style={{ color: C.green }}>✓</span>
      </div>
      <Graph
        id="gtrap"
        opacity={ease(f, at(scene, 4, 0.0), 14)}
        yt={[1, 3, 5, 6]}
        curve={ease(f, at(scene, 4, 0.05), 30)}
        extra={(P) => {
          const [bx0, by0] = P(0, GWIN[3]);
          const [bx1, by1] = P(0, GWIN[2]);
          const [x0] = P(0, 0);
          const [x1] = P(1, 0);
          const [x2] = P(2, 0);
          const bA = p5(at(scene, 5, 0.2));
          const bB = p5(at(scene, 5, 0.55));
          return (
            <>
              <rect x={x0} y={by0} width={x1 - x0} height={by1 - by0} fill={PA} opacity={0.16 * bA} />
              <rect x={x1} y={by0} width={x2 - x1} height={by1 - by0} fill={PB} opacity={0.16 * bB} />
              <HL P={P} y={1} color={PA} p={p5(at(scene, 4, 0.5))} dash width={6} />
              <HL P={P} y={5} color={PB} p={p5(at(scene, 5, 0.5))} dash width={6} />
              <Dot p={P(0, 0)} color={C.ink} r={16} s={pop(f, at(scene, 4, 0.25), 30)} />
              <Dot p={P(1, 3)} color={C.ink} r={16} s={pop(f, at(scene, 4, 0.4), 30)} />
              <Dot p={P(2, 6)} color={C.ink} r={16} s={pop(f, at(scene, 5, 0.75), 30)} />
              <Dot p={P(AN, 1)} color={PA} r={18} s={pop(f, at(scene, 5, 0.1), 30)} />
              <Dot p={P(BN, 5)} color={PB} r={18} s={pop(f, at(scene, 5, 0.45), 30)} />
              <Lbl p={[P(AN, 1)[0] - 32, P(AN, 1)[1] + 4]} size={50} color={PA} opacity={bA}>a</Lbl>
              <Lbl p={[P(BN, 5)[0] - 32, P(BN, 5)[1] - 4]} size={50} color={PB} opacity={bB}>b</Lbl>
              <Lbl p={[P(0.05, 0)[0], P(0, 7.0)[1]]} size={42} color={CURVE} anchor="start" opacity={p5(at(scene, 4, 0.6))}>always climbs</Lbl>
            </>
          );
        }}
      />
    </>
  );
};

// ---- variant ----
const RULE2 = T`n^3-6n^2+15n`;

const VariantQ: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 250, top: 120, background: C.card, border: `6px solid ${C.line}`, borderRadius: 34, padding: '14px 60px', boxShadow: '0 8px 28px rgba(30,40,80,0.08)', ...fadeUp(f, at(scene, 0, 0.2)) }}>
        <Tex tex={RULE2} size={110} />
      </div>
      <div style={{ position: 'absolute', left: 250, top: 380, display: 'flex', gap: 120, whiteSpace: 'nowrap', fontSize: 120, fontWeight: 900 }}>
        <div style={{ color: PA, ...fadeUp(f, at(scene, 1, 0.12)) }}>a → 9</div>
        <div style={{ color: PB, ...fadeUp(f, at(scene, 1, 0.3)) }}>b → 19</div>
      </div>
      <div style={{ position: 'absolute', left: 250, top: 600, whiteSpace: 'nowrap', ...fadeUp(f, at(scene, 1, 0.55)) }}>
        <Tex tex={T`a+b=\;?`} size={120} />
      </div>
    </>
  );
};

const Try2: SceneComponent = ({ scene }) => (
  <>
    <QCard x={90} y={110} w={1160} size={54}>
      <div><Tex tex={T`n^3-6n^2+15n`} size={72} /></div>
      <div style={{ marginTop: 8 }}>
        <span style={{ color: PA, fontWeight: 900 }}>a → 9</span>
        <span style={{ marginLeft: 50, color: PB, fontWeight: 900 }}>b → 19</span>
      </div>
      <div style={{ marginTop: 8 }}><Tex tex={T`a+b=\;?`} size={72} /></div>
    </QCard>
    <Countdown scene={scene} seconds={5} x={1560} y={470} tick={TICK} />
  </>
);

const VCX = (i: number) => 195 + 230 * i;
const VAns: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const o1 = fadeTo(f, at(scene, 2, 0.0), 0, 12);
  const chime = at(scene, 4, 0.92);
  const strike = at(scene, 2, 0.8);
  const vx = [1, 2, 3];
  const outs = ['10', '14', '18'];
  const rows = ['1-6+15=10', '8-24+30=14', '27-54+45=18'];
  const vcx = [840, 1090, 1340, 1590];
  return (
    <>
      <div style={{ opacity: o1 }}>
        <div style={{ position: 'absolute', left: 60, top: 150, fontSize: 36, fontWeight: 800, color: C.muted, ...fadeUp(f, 0) }}>n</div>
        <div style={{ position: 'absolute', left: 60, top: 280, fontSize: 36, fontWeight: 800, color: C.muted, ...fadeUp(f, 0) }}>out</div>
        {vx.map((n, i) => (
          <div key={n}>
            <Cx cx={VCX(i) + 40} y={150} w={200} tex={String(n)} start={at(scene, 0, 0.1 + i * 0.1)} size={72} hl={i === 1 ? `rgba(245,159,10,${0.25 * ease(f, at(scene, 1, 0.4), 12)})` : undefined} />
            <Cx cx={VCX(i) + 40} y={280} w={200} tex={outs[i]} start={at(scene, 0, 0.3 + i * 0.2)} size={72} color={i === 1 && f >= at(scene, 1, 0.4) ? GOLD : C.ink} hl={i === 1 ? `rgba(245,159,10,${0.25 * ease(f, at(scene, 1, 0.4), 12)})` : undefined} />
          </div>
        ))}
        <Stage>
          <Arc x0={VCX(1) + 40} x1={VCX(0) + 40} y={430} h={55} color={C.blue} start={at(scene, 1, 0.2)}  label="4 below" />
          <Arc x0={VCX(1) + 40} x1={VCX(2) + 40} y={430} h={55} color={C.blue} start={at(scene, 1, 0.4)} dy={50} label="4 above" />
        </Stage>
        <Fulcrum cx={VCX(1) + 40} y={660} start={at(scene, 1, 0.75)} label="balance point" />
        {rows.map((r, i) => <Eq key={i} x={1130} y={150 + i * 110} tex={T`${vx[i]}:\;${r}`} start={at(scene, 0, 0.1 + i * 0.25)} size={56} />)}
      </div>
      {/* n = 2 + x column table */}
      <Eq x={60} y={145} tex={T`n=2+x`} start={at(scene, 2, 0.05)} size={56} color={GOLD} />
      {['1', 'x', 'x^2', 'x^3'].map((h, i) => <Cx key={h} cx={vcx[i]} y={145} tex={h} start={at(scene, 2, 0.05)} size={50} color={C.muted} />)}
      <Eq x={60} y={225} tex={T`(2+x)^3=`} start={at(scene, 2, 0.02)} size={52} />
      {['8', '+12x', '+6x^2', '+x^3'].map((t, i) => <Cx key={i} cx={vcx[i]} y={225} tex={t} start={at(scene, 2, 0.02 + i * 0.02)} size={52} strike={i === 2 ? strike : undefined} />)}
      <Eq x={60} y={305} tex={T`-6(2+x)^2=`} start={at(scene, 2, 0.10)} size={52} />
      {['-24', '-24x', '-6x^2'].map((t, i) => <Cx key={i} cx={vcx[i]} y={305} tex={t} start={at(scene, 2, 0.10 + i * 0.02)} size={52} strike={i === 2 ? strike : undefined} />)}
      <Eq x={60} y={385} tex={T`15(2+x)=`} start={at(scene, 2, 0.18)} size={52} />
      {['30', '+15x'].map((t, i) => <Cx key={i} cx={vcx[i]} y={385} tex={t} start={at(scene, 2, 0.18 + i * 0.02)} size={52} />)}
      <div style={{ position: 'absolute', left: 50, top: 470, width: 1620, height: 6, background: C.line, ...fadeUp(f, at(scene, 2, 0.28)) }} />
      <Eq x={60} y={490} tex={T`\text{total}=`} start={at(scene, 2, 0.28)} size={52} />
      {['14', '+3x', '', '+x^3'].map((t, i) => t && <Cx key={i} cx={vcx[i]} y={490} tex={t} start={at(scene, 2, [0.34, 0.46, 0, 0.62][i])} size={54} />)}
      <Eq x={140} y={600} tex={T`${ca(T`3x+x^3=-5`)}`} start={at(scene, 3, 0.15)} size={60} />
      <Eq x={900} y={600} tex={T`${cb(T`3x+x^3=5`)}`} start={at(scene, 3, 0.5)} size={60} />
      <Note x={140} y={685} w={1100} start={at(scene, 3, 0.75)} size={46} color={C.muted}>3x and x³ both climb</Note>
      <Eq x={140} y={750} tex={T`(2-\text{step})+(2+\text{step})`} start={at(scene, 4, 0.2)} size={58} />
      <Eq x={900} y={750} tex={T`=4`} start={at(scene, 4, 0.6)} size={62} />
      <Answer x={1700} y={700} value="4" start={chime} chime={CHIME} />
      <Confetti x={1700} y={680} start={chime} seed={11} />
    </>
  );
};

// ---- recap ----
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const out = fadeTo(f, at(scene, 2, 0.02), 0, 10);
  const card: React.CSSProperties = { position: 'absolute', background: C.card, borderRadius: 36, boxShadow: '0 10px 40px rgba(30,40,80,0.08)', boxSizing: 'border-box', padding: '30px 44px' };
  const s = pop(f, at(scene, 0, 0.3), 30);
  const ar = ease(f, at(scene, 0, 0.5), 20);
  return (
    <div style={{ opacity: out }}>
      <div style={{ ...card, left: 90, top: 140, width: 960, height: 680, ...fadeUp(f, 4) }} />
      <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
        <g transform={`translate(570 560) scale(${s || 0.001})`}>
          <polygon points="0,0 -70,120 70,120" fill={GOLD} />
          <line x1={-340} y1={0} x2={340} y2={0} stroke={GOLD} strokeWidth={14} strokeLinecap="round" />
        </g>
        <g opacity={ar}>
          <line x1={570} y1={400} x2={570 - 270 * ar} y2={400} stroke={PA} strokeWidth={11} strokeLinecap="round" />
          <polygon points={`${570 - 270 * ar},400 ${570 - 270 * ar + 30},382 ${570 - 270 * ar + 30},418`} fill={PA} />
          <line x1={570} y1={400} x2={570 + 270 * ar} y2={400} stroke={PB} strokeWidth={11} strokeLinecap="round" />
          <polygon points={`${570 + 270 * ar},400 ${570 + 270 * ar - 30},382 ${570 + 270 * ar - 30},418`} fill={PB} />
        </g>
      </svg>
      <Stage>
        <Lbl p={[390, 340]} size={46} color={PA} opacity={ar}>step</Lbl>
        <Lbl p={[750, 340]} size={46} color={PB} opacity={ar}>step</Lbl>
        <Lbl p={[260, 480]} size={46} color={PA} opacity={ease(f, at(scene, 0, 0.6), 12)}>2 below</Lbl>
        <Lbl p={[880, 480]} size={46} color={PB} opacity={ease(f, at(scene, 0, 0.65), 12)}>2 above</Lbl>
      </Stage>
      <div style={{ position: 'absolute', left: 150, top: 180, fontSize: 52, fontWeight: 900, color: CURVE, ...fadeUp(f, at(scene, 0, 0.7)) }}>always climbs</div>
      <div style={{ position: 'absolute', left: 190, top: 730, fontSize: 46, fontWeight: 900, color: GOLD, ...fadeUp(f, at(scene, 0, 0.5)) }}>balance point</div>
      <div style={{ ...card, left: 1110, top: 140, width: 730, height: 680, ...fadeUp(f, at(scene, 1, 0.0)) }}>
        <div style={{ fontSize: 40, fontWeight: 900, color: C.primary }}>Quick tip</div>
        <div style={{ marginTop: 30, opacity: 0.55 }}><Tex tex={T`n^3-3n^2:\;3\div3=1`} size={52} /></div>
        <div style={{ marginTop: 50, ...fadeUp(f, at(scene, 1, 0.3)) }}><Tex tex={T`n^3-6n^2:\;6\div3=2`} size={58} /></div>
        <div style={{ marginTop: 40, fontSize: 48, fontWeight: 800, color: GOLD, ...fadeUp(f, at(scene, 1, 0.7)) }}>= the balance point</div>
      </div>
    </div>
  );
};
const RecapEnd: SceneComponent = ({ scene }) => (
  <>
    <Recap scene={scene} />
    <SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />
  </>
);

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try,
  'sol1-table': Table,
  'sol1-shift': Shift,
  'sol1-flip': Flip,
  'sol2-add': Add,
  'sol2-positive': Positive,
  traps: Traps,
  'variant-q': VariantQ,
  try2: Try2,
  'variant-a': VAns,
  recap: RecapEnd,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the climbing curve, purple dot a at height 1, green dot b at height 5, dashed guides. No numbers on the input axis, no 2.
export const Thumb: React.FC = () => {
  const box: Box = [40, 40, 600, 640];
  const win: Win = [-0.6, 2.6, -1.5, 7.5];
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a" style={{ whiteSpace: 'nowrap' }}>a + b</span>, <span key="b" style={{ color: '#ef4343', whiteSpace: 'nowrap' }}>= ?</span>]}>
      <div style={{ position: 'relative', width: 660, height: 700 }}>
        <svg viewBox="0 0 660 700" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
          <Pl id="th" box={box} win={win}>
            {(P) => (
              <>
                <HL P={P} y={1} color={PA} width={8} n0={0} />
                <HL P={P} y={5} color={PB} width={8} n0={0} />
                <Curve fn={F} P={P} win={win} width={16} color={CURVE} />
                <Dot p={P(AN, 1)} color={PA} r={26} />
                <Dot p={P(BN, 5)} color={PB} r={26} />
                <Lbl p={[P(-0.3, 1)[0], P(0, 1)[1]]} size={64} color={PA}>1</Lbl>
                <Lbl p={[P(-0.3, 5)[0], P(0, 5)[1]]} size={64} color={PB}>5</Lbl>
                <Lbl p={[P(AN, 1)[0] + 62, P(0, 1)[1] + 36]} size={64} color={PA}>a</Lbl>
                <Lbl p={[P(BN, 5)[0] + 62, P(0, 5)[1] + 36]} size={64} color={PB}>b</Lbl>
              </>
            )}
          </Pl>
        </svg>
      </div>
    </ThumbFrame>
  );
};
