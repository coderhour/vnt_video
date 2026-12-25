import { Audio, Sequence, useCurrentFrame } from 'remotion';
import { ease, range } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Answer } from '../../lib/ui';
import { Card, Chip, col, NEVER, Svg, T2, T5, TexAt, TICK, win, CHIME } from './parts';
import { Chips } from './scenes1';

const L = at;
const t2 = col(T2, '2');
const t5 = col(T5, '5');

// ============================================================ rulers: x = 200 + 1600 v
const RY = [220, 420, 620];
const RN = [16, 20, 25];
const TAGS = ['\\dfrac{1}{16}', '\\dfrac{1}{20}', '\\dfrac{1}{25}'];
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
const tx = (k: number, n: number) => 200 + (1600 * k) / n;

type RulerProps = { i: number; drawStart: number; drawEnd: number; pulses?: [number, number][]; o?: number };
/** Ticks draw left to right between drawStart and drawEnd; `pulses` = [simplest denominator, frame] make those ticks taller. */
const Ruler: React.FC<RulerProps> = ({ i, drawStart, drawEnd, pulses = [], o = 1 }) => {
  const f = useCurrentFrame();
  const n = RN[i];
  const y = RY[i];
  return (
    <g opacity={o}>
      <rect x={200} y={y - 3} width={1600} height={6} rx={3} fill={C.ink} opacity={0.35} />
      {[0, n].map((k) => (
        <rect key={k} x={tx(k, n) - 3} y={y - 40} width={6} height={50} fill={C.muted} />
      ))}
      {range(n - 1).map((j) => {
        const k = j + 1;
        const d = n / gcd(k, n);
        const prog = ease(f, drawStart + ((drawEnd - drawStart) * k) / n, 6);
        const pulse = pulses.reduce((a, [pd, pf]) => (pd === d ? Math.max(a, ease(f, pf, 8) * (1 - ease(f, pf + 40, 10))) : a), 0);
        const h = 50 + 30 * pulse;
        return <rect key={k} x={tx(k, n) - 2.5} y={y - h + 10} width={5} height={h} fill={pulse > 0.2 ? C.primary : C.ink} opacity={prog} />;
      })}
    </g>
  );
};

const Tags: React.FC<{ upTo: number; starts: number[] }> = ({ upTo, starts }) => (
  <>
    {TAGS.slice(0, upTo).map((t, i) => (
      <TexAt key={i} x={105} y={RY[i] - 50} w={150} start={starts[i]} size={48} tex={t} />
    ))}
  </>
);

export const Sol2Rulers: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => L(scene, i, t);
  const chipsAt = (i: number, labels: string[]) =>
    labels.map((lb, j) => (
      <Chip key={lb} x={1010 + j * 190} y={RY[i] + 14} color={i === 0 ? T2 : i === 1 ? T5 : C.blue} start={l(4, 0.12 + (i * 0.1 + j * 0.05))} size={48}>{lb}</Chip>
    ));
  return (
    <>
      <Svg>
        <Ruler i={0} drawStart={l(1, 0.05)} drawEnd={l(1, 0.35)} pulses={[[2, l(1, 0.45)], [4, l(1, 0.6)], [8, l(1, 0.75)]]} />
        <Ruler i={1} drawStart={l(2, 0.05)} drawEnd={l(2, 0.35)} pulses={[[4, l(2, 0.45)], [5, l(2, 0.6)], [10, l(2, 0.75)]]} />
        <Ruler i={2} drawStart={l(3, 0.05)} drawEnd={l(3, 0.6)} />
      </Svg>
      <Tags upTo={3} starts={[l(0, 0.1), l(0, 0.2), l(0, 0.3)]} />
      <Chip x={700} y={RY[0] + 14} color={C.primary} start={l(1, 0.85)} solid size={48}>15 marks</Chip>
      <Chip x={700} y={RY[1] + 14} color={C.primary} start={l(2, 0.85)} solid size={48}>19 marks</Chip>
      <Chip x={700} y={RY[2] + 14} color={C.primary} start={l(3, 0.75)} solid size={48}>24 marks</Chip>
      {chipsAt(0, ['2', '4', '8', '16'])}
      {chipsAt(1, ['5', '10', '20'])}
      {chipsAt(2, ['25'])}
    </>
  );
};

// ============================================================ overlap
const Link: React.FC<{ x: number; y1: number; y2: number; color: string; start: number; label: string }> = ({ x, y1, y2, color, start, label }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 14);
  return (
    <>
      <Svg>
        {p > 0 && <line x1={x} y1={y1} x2={x} y2={y1 + (y2 - y1) * p} stroke={color} strokeWidth={8} strokeLinecap="round" />}
      </Svg>
      <TexAt x={x + 12} y={(y1 + y2) / 2 - 38} w={150} align="left" start={start + 6} size={48} tex={label} color={color} />
    </>
  );
};

export const Sol2Overlap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const zoom = win(f, l(3, 0.45), l(4, 0));
  return (
    <>
      <Svg>
        <Ruler i={0} drawStart={-100} drawEnd={-100} />
        <Ruler i={1} drawStart={-100} drawEnd={-100} />
        <Ruler i={2} drawStart={-100} drawEnd={-100} />
      </Svg>
      <Tags upTo={3} starts={[-100, -100, -100]} />
      {[[1, 4], [2, 4], [3, 4]].map(([k, n], j) => (
        <Link key={j} x={tx(k, n)} y1={RY[0] + 4} y2={RY[1] - 36} color={C.green} start={l(0, 0.5 + j * 0.14)} label={`\\dfrac{${k}}{${n}}`.replace('\\dfrac{2}{4}', '\\dfrac12')} />
      ))}
      {[1, 2, 3, 4].map((k, j) => (
        <Link key={j} x={tx(k, 5)} y1={RY[1] + 4} y2={RY[2] - 36} color={C.violet} start={l(2, 0.3 + j * 0.12)} label={`\\dfrac{${k}}{5}`} />
      ))}
      <TexAt x={960} y={665} w={1700} start={l(1, 0.25)} end={l(2, 0)} size={56} tex="\text{divide 16 and 20: }2,\ 4" />
      <TexAt x={960} y={750} w={1700} start={l(1, 0.5)} end={l(2, 0)} size={52} tex="\text{bottom 2: }1/2\quad\text{bottom 4: }1/4,\ 3/4\quad\Rightarrow\ 3\text{ repeats}" />
      <TexAt x={960} y={720} w={1700} start={l(2, 0.5)} end={l(3, 0)} size={60} tex="4\text{ repeats}" />
      <TexAt x={960} y={730} w={1700} start={l(3, 0.1)} end={l(4, 0)} size={52} tex={`16=${t2}\\times${t2}\\times${t2}\\times${t2},\\quad 25=${t5}\\times${t5},\\quad \\text{no shared factor}`} />
      {zoom > 0 && (
        <div style={{ position: 'absolute', left: 1000, top: 240, width: 860, height: 440, background: '#fff', borderRadius: 28, boxShadow: '0 10px 40px rgba(30,40,80,0.2)', opacity: zoom, border: `4px solid ${C.line}` }}>
          <div style={{ position: 'absolute', left: 380, top: 40, width: 10, height: 130, background: T2 }} />
          <div style={{ position: 'absolute', left: 480, top: 40, width: 10, height: 130, background: C.blue }} />
          <div style={{ position: 'absolute', left: 20, top: 190, width: 360, textAlign: 'right', whiteSpace: 'nowrap' }}><Tex tex="\dfrac{7}{16}=0.4375" size={48} /></div>
          <div style={{ position: 'absolute', left: 490, top: 190, width: 360, whiteSpace: 'nowrap' }}><Tex tex="\dfrac{11}{25}=0.44" size={48} /></div>
          <div style={{ position: 'absolute', left: 0, right: 0, bottom: 28, textAlign: 'center', fontSize: 52, fontWeight: 900, color: C.red }}>close, not equal</div>
        </div>
      )}
      <TexAt x={960} y={640} w={1700} start={l(4, 0.1)} end={l(5, 0)} size={60} tex="15+19+24=58" />
      <TexAt x={960} y={712} w={1700} start={l(4, 0.55)} end={l(5, 0)} size={64} tex="58-3-4=51" color={C.green} />
      <Chip x={380} y={700} color={C.primary} start={l(5, 0.45)} solid size={46}>few rulers → count marks, remove repeats</Chip>
    </>
  );
};

// ============================================================ traps
export const Traps: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => L(scene, i, t);
  const hdr = (i: number, txt: string, bad = true) => (
    <Card x={620} y={110} w={680} start={l(i, 0.03)} end={l(i + 1, 0)} border={bad ? C.red : C.green} size={52}><div style={{ textAlign: 'center' }}>{txt}</div></Card>
  );
  const terms = [[2, 1], [4, 3], [5, 4], [8, 7], [10, 9], [16, 15], [20, 19], [25, 24]];
  return (
    <>
      {hdr(0, 'Choice A · 31')}
      <TexAt x={960} y={330} w={1700} start={l(0, 0.25)} end={l(1, 0)} size={72} tex="1+2+4+8+4+4+8=31" />
      <TexAt x={960} y={500} w={1700} start={l(0, 0.55)} end={l(1, 0)} size={64} tex={`\\text{missing }25=${t5}\\times${t5}:\\ +20`} />
      {hdr(1, 'Choice B · 43')}
      <TexAt x={960} y={330} w={1700} start={l(1, 0.25)} end={l(2, 0)} size={84} tex="51-8=43" />
      <TexAt x={960} y={500} w={1700} start={l(1, 0.55)} end={l(2, 0)} size={64} tex="\text{missing }16:\ -8" />
      {hdr(2, 'Choice D · 58')}
      <TexAt x={960} y={330} w={1700} start={l(2, 0.25)} end={l(3, 0)} size={84} tex="15+19+24=58" />
      <TexAt x={960} y={500} w={1700} start={l(2, 0.55)} end={l(3, 0)} size={64} tex="7\text{ repeats still inside}" />
      {hdr(3, 'Choice E · 82')}
      <Terms terms={terms} start={l(3, 0.2)} end={l(4, 0)} />
      <TexAt x={960} y={620} w={1700} start={l(3, 0.7)} end={l(4, 0)} size={64} tex="1+3+4+7+9+15+19+24=82" />
      {hdr(4, 'Choice E · 82')}
      <Six scene={scene} />
    </>
  );
};
const Terms: React.FC<{ terms: number[][]; start: number; end: number }> = ({ terms, start, end }) => {
  const f = useCurrentFrame();
  return (
    <>
      {terms.map(([b, n], i) => {
        const o = win(f, start + i * 4, end);
        return (
          <div key={i} style={{ position: 'absolute', left: 140 + i * 205, top: 270, width: 190, opacity: o, textAlign: 'center' }}>
            <div style={{ fontSize: 48, fontWeight: 900, color: C.violet }}>bottom {b}</div>
            <div style={{ fontSize: 80, fontWeight: 900, marginTop: 12 }}>{n}</div>
          </div>
        );
      })}
    </>
  );
};
const Six: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const fr = ['\\dfrac12', '\\dfrac24', '\\dfrac48', '\\dfrac{5}{10}', '\\dfrac{8}{16}', '\\dfrac{10}{20}'];
  const st = (i: number) => L(scene, 4, 0.08 + i * 0.12);
  const n = fr.filter((_, i) => f >= st(i)).length;
  const o = ease(f, L(scene, 4, 0.03), 10);
  return (
    <>
      {fr.map((t, i) => (
        <div key={i} style={{ position: 'absolute', left: 120 + i * 290, top: 330, width: 260, textAlign: 'center', opacity: ease(f, st(i), 10), whiteSpace: 'nowrap' }}>
          <Tex tex={t + (i < 5 ? '\\ =' : '')} size={64} />
        </div>
      ))}
      <div style={{ position: 'absolute', left: 560, top: 540, width: 800, textAlign: 'center', fontSize: 80, fontWeight: 900, color: C.red, opacity: o }}>counted {n} {n === 1 ? 'time' : 'times'}</div>
    </>
  );
};

// ============================================================ variant
const VCard: React.FC<{ x: number; y: number; w: number; size?: number; hl?: number }> = ({ x, y, w, size = 52, hl = NEVER }) => {
  const f = useCurrentFrame();
  const p = ease(f, hl, 18);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 40px', fontSize: size, fontWeight: 700, lineHeight: 1.5, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      <div>How many <b>different numbers</b> between <Tex tex="0" size={size + 6} /> and <Tex tex="1" size={size + 6} /> can be</div>
      <div>written as <Tex tex="\dfrac{a}{b}" size={size + 12} /> with <Tex tex="1\le a<b\le" size={size + 4} />{' '}
        <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 6px' }}><Tex tex="40" size={size + 8} /></span>
        {' '}and</div>
      <div>are <b>terminating decimals</b>?</div>
    </div>
  );
};
export const Variant: SceneComponent = ({ scene }) => (
  <VCard x={100} y={150} w={1720} hl={L(scene, 0, 0.5)} />
);
export const Try2: SceneComponent = ({ scene }) => (
  <>
    <VCard x={100} y={110} w={1250} size={44} />
    <Countdown scene={scene} seconds={5} x={1600} y={520} tick={TICK} />
  </>
);

// ============================================================ variant-sol
export const VariantSol: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => L(scene, i, t);
  const f = useCurrentFrame();
  const old = [2, 4, 5, 8, 10, 16, 20, 25];
  const odd39 = range(20).map((i) => 2 * i + 1);
  void f;
  return (
    <>
      <Chips nums={old} x={100} y={130} cols={8} w={96} h={66} start={l(0, 0.2)} lit={() => true} />
      <TexAt x={1260} y={134} w={500} align="left" start={l(0, 0.55)} size={64} tex="\to\ 51" />
      <Chips nums={range(10).map((i) => 31 + i)} x={440} y={260} cols={10} w={96} h={70} start={l(1, 0.1)} end={l(3, 0)} lit={(n) => n === 32 || n === 40} />
      <TexAt x={480} y={350} w={700} align="left" start={l(1, 0.5)} end={l(2, 0)} size={52} tex={`32=${t2}\\times${t2}\\times${t2}\\times${t2}\\times${t2}`} />
      <TexAt x={1300} y={350} w={600} align="left" start={l(1, 0.7)} end={l(2, 0)} size={52} tex={`40=${t2}\\times${t2}\\times${t2}\\times${t5}`} />
      <TexAt x={960} y={450} w={1500} start={l(2, 0.45)} end={l(3, 0)} size={64} tex="\text{odd tops of }32:\ 16" />
      <TexAt x={1000} y={340} w={800} align="left" start={l(3, 0)} size={64} tex="32:\ 16" />
      <Chips nums={odd39} x={280} y={340} cols={5} w={92} h={64} start={l(3, 0.15)} lit={() => true} strike={(n) => n % 10 === 5} strikeAt={l(3, 0.55)} />
      <TexAt x={1000} y={450} w={700} align="left" start={l(3, 0.75)} size={72} tex="40:\ 20-4=16" />
      <TexAt x={960} y={700} w={1700} start={l(4, 0.3)} size={88} tex="51+16+16=83" color={C.green} />
      <Sequence from={l(4, 0.95)} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
    </>
  );
};

// ============================================================ recap
export const Recap: SceneComponent = ({ scene }) => (
  <>
    <TexAt x={960} y={220} w={1700} start={L(scene, 0, 0.2)} size={88} tex="\dfrac24,\ \dfrac48\ \to\ \dfrac12" />
    <Chip x={720} y={460} color={C.primary} start={L(scene, 0, 0.6)} solid size={56}>count once</Chip>
    <Chip x={420} y={600} color={C.violet} start={L(scene, 1, 0.3)} solid size={56}>simplest bottom: only 2s and 5s</Chip>
    <SignOff start={L(scene, 2, 0.1)} text="Now go try the variant again without me!" />
  </>
);
void [Answer, CHIME];
