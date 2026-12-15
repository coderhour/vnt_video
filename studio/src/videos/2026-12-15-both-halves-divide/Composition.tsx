import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { Choices, Mark, Pill } from '../../lib/ui';
import { SignOff } from '../../lib/Brand';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-15-both-halves-divide';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GF = C.primary; // front
const GB = C.violet; // back
const tc = (col: string, tex: string) => `\\textcolor{${col}}{${tex}}`;
const FR = tc(GF, '\\text{front}');
const BK = tc(GB, '\\text{back}');
const CHOICES = ['90', '130', '145', '155', '179'];

// ---------- helpers ----------

const Eq: React.FC<{ x?: number; y: number; tex: string; start: number; size?: number; color?: string; out?: number; center?: boolean }> = ({
  x = 0, y, tex, start, size = 56, color = C.ink, out, center = false,
}) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : fadeTo(f, out, 0, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: center ? 0 : x, right: center ? 0 : undefined, top: y, display: 'flex', justifyContent: center ? 'center' : 'flex-start', whiteSpace: 'nowrap', opacity: o, transform: s.transform }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Tag: React.FC<{ x: number; y: number; start: number; color?: string; size?: number; w?: number; center?: boolean; out?: number; children: React.ReactNode }> = ({
  x, y, start, color = C.ink, size = 42, w, center, out, children,
}) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : fadeTo(f, out, 0, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: center ? x - (w ?? 800) / 2 : x, top: y, width: w, textAlign: center ? 'center' : 'left', fontSize: size, fontWeight: 900, color, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.25, opacity: o, transform: s.transform }}>
      {children}
    </div>
  );
};

const Box: React.FC<{ x: number; y: number; w: number; h: number; start: number; bg?: string; border?: string; opacity?: number; radius?: number; children?: React.ReactNode }> = ({
  x, y, w, h, start, bg = C.card, border = C.line, opacity = 1, radius = 18, children,
}) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: radius, background: bg, border: `4px solid ${border}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16, whiteSpace: 'nowrap', fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.06)', opacity: (s.opacity as number) * opacity, transform: s.transform }}>
      {children}
    </div>
  );
};

const Ring: React.FC<{ x: number; y: number; w: number; h: number; start: number; color: string; radius?: number; out?: number }> = ({ x, y, w, h, start, color, radius = 20, out }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 12) * (out === undefined ? 1 : fadeTo(f, out, 0, 10));
  if (p <= 0) return null;
  return <div style={{ position: 'absolute', left: x - 6, top: y - 6, width: w + 12, height: h + 12, borderRadius: radius, border: `7px solid ${color}`, boxSizing: 'border-box', opacity: p }} />;
};

/** Green check or red cross, popping in at `start`. (x, y) = centre. */
const Mk: React.FC<{ kind: 'ok' | 'no'; x: number; y: number; start: number; size?: number }> = ({ kind, x, y, start, size = 64 }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  if (s <= 0) return null;
  const col = kind === 'ok' ? C.green : C.red;
  return (
    <svg width={size} height={size} viewBox="0 0 54 54" style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, transform: `scale(${s})` }}>
      <circle cx={27} cy={27} r={27} fill={col} />
      {kind === 'ok' ? (
        <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      ) : (
        <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />
      )}
    </svg>
  );
};

/** Digit tiles with a dashed cut after `nFront` tiles. Front green, back purple. */
const GAP = 12;
const CUT = 40;
const tileX = (x: number, i: number, size: number, nFront: number) => x + i * (size + GAP) + (i >= nFront ? CUT : 0);
const tilesW = (n: number, size: number) => n * size + (n - 1) * GAP + CUT;
const Tiles: React.FC<{ x: number; y: number; digits: string[]; nFront?: number; size?: number; start?: number; opacity?: number; labels?: number; tint?: 'normal' | 'bad' }> = ({
  x, y, digits, nFront = 2, size = 130, start = 0, opacity = 1, labels, tint = 'normal',
}) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start, 12);
  const o = (s.opacity as number) * opacity;
  const h = Math.round(size * 1.12);
  const lab = labels === undefined ? undefined : ease(f, labels, 12);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, opacity: o, transform: s.transform }}>
      {digits.map((d, i) => {
        const front = i < nFront;
        const col = front ? GF : GB;
        return (
          <div key={i} style={{ position: 'absolute', left: tileX(x, i, size, nFront), top: y, width: size, height: h, borderRadius: size * 0.16, background: front ? C.primarySoft : C.violetSoft, border: `${Math.max(3, size * 0.035)}px solid ${col}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.72, fontWeight: 900, color: tint === 'bad' && !front ? C.red : C.ink }}>
            {d}
          </div>
        );
      })}
      <div style={{ position: 'absolute', left: tileX(x, nFront, size, nFront) - (CUT + GAP) / 2 - 2, top: y - size * 0.12, height: h + size * 0.24, borderLeft: `${Math.max(3, size * 0.04)}px dashed ${C.muted}` }} />
      {lab !== undefined && lab > 0 && (
        <>
          <div style={{ position: 'absolute', left: x, top: y + h + 10, width: nFront * (size + GAP) - GAP, textAlign: 'center', fontSize: 42, fontWeight: 900, color: GF, opacity: lab }}>front</div>
          <div style={{ position: 'absolute', left: tileX(x, nFront, size, nFront), top: y + h + 10, width: (digits.length - nFront) * (size + GAP) - GAP, textAlign: 'center', fontSize: 42, fontWeight: 900, color: GB, opacity: lab }}>back</div>
        </>
      )}
    </div>
  );
};

/** A bar with a label inside. */
const Bar: React.FC<{ x: number; y: number; w: number; h: number; color: string; start: number; label?: string; soft?: boolean; grow?: number }> = ({ x, y, w, h, color, start, label, soft = true, grow = 18 }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, grow);
  if (p <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w * p, height: h, borderRadius: 18, background: soft ? (color === GF ? C.primarySoft : C.violetSoft) : color, border: `5px solid ${color}`, boxSizing: 'border-box', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 40, fontWeight: 900, color: C.ink, whiteSpace: 'nowrap' }}>
      {label}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; w: number; h: number; start: number; tex: string; size?: number; state?: 'ok' | 'no' | 'plain'; stateStart?: number }> = ({
  x, y, w, h, start, tex, size = 56, state = 'plain', stateStart = 0,
}) => {
  const f = useCurrentFrame();
  const p = state === 'plain' ? 0 : ease(f, stateStart, 12);
  const col = state === 'ok' ? C.green : C.red;
  return (
    <Box x={x} y={y} w={w} h={h} start={start} border={p > 0.5 ? col : C.line} bg={p > 0.5 ? (state === 'ok' ? 'rgba(33,196,93,0.12)' : 'rgba(239,67,67,0.12)') : C.card} opacity={state === 'no' ? 1 - p * 0.35 : 1}>
      <Tex tex={tex} size={size} color={state === 'no' && p > 0.5 ? C.red : C.ink} />
    </Box>
  );
};

// ---------- question card ----------

const QuestionCard: React.FC<{ x: number; y: number; w: number; size: number; start: number; mark?: { dv?: number; nz?: number; hm?: number } }> = ({ x, y, w, size, start, mark = {} }) => {
  const f = useCurrentFrame();
  const M = (on: number | undefined, children: React.ReactNode) => (on === undefined ? <>{children}</> : <Mark on={on}>{children}</Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 32, padding: '30px 48px', fontSize: size, fontWeight: 700, lineHeight: 1.4, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, start) }}>
      A four-digit number is cut into its <span style={{ color: GF, fontWeight: 900 }}>front</span> <Tex tex="\overline{ab}" size={size * 1.05} /> and its <span style={{ color: GB, fontWeight: 900 }}>back</span> <Tex tex="\overline{cd}" size={size * 1.05} />. It must be {M(mark.dv, 'divisible by both')}, with {M(mark.nz, <Tex tex="\overline{cd}\neq 0" size={size * 1.05} />)}. {M(mark.hm, 'How many')} such numbers are there?
    </div>
  );
};

// ---------- Scene: intro ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pulse = 1 + 0.06 * Math.sin((f / 30) * 2 * Math.PI * 1.4);
  const w = tilesW(4, 150);
  const x0 = (1920 - w) / 2 - 140;
  return (
    <>
      <Tiles x={x0} y={170} digits={['1', '2', '3', '6']} size={150} start={2} labels={at(scene, 0, 0.55)} />
      <Tiles x={x0} y={500} digits={['1', '2', '4', '8']} size={150} start={8} labels={at(scene, 0, 0.55)} />
      <div style={{ position: 'absolute', left: x0 + w + 70, top: 330, fontSize: 230, fontWeight: 900, color: C.amber, ...fadeUp(f, at(scene, 0, 0.5)) }}>?</div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 800, display: 'flex', justifyContent: 'center', opacity: ease(f, at(scene, 1, 0), 10), transform: `scale(${pulse})` }}>
        <Pill x={0} y={0} color={C.violet} style={{ position: 'static', fontSize: 52 }}>Guess now!</Pill>
      </div>
    </>
  );
};

// ---------- Scene: question ----------

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const exStart = at(scene, 3, 0.4);
  const collapse = ease(f, at(scene, 3, 0.72), 12);
  return (
    <>
      <Tiles x={1500} y={150} digits={['1', '2', '4', '8']} size={60} nFront={2} start={2} />
      <QuestionCard x={100} y={150} w={1380} size={50} start={2} mark={{ dv: at(scene, 2, 0.35), nz: at(scene, 4, 0.1), hm: at(scene, 4, 0.55) }} />
      <Choices x={100} y={540} items={CHOICES.map((c) => <Tex key={c} tex={c} size={52} />)} start={(i) => at(scene, 1, 0.6 + i * 0.07)} />
      <Eq x={130} y={690} start={exStart} size={64} tex={`1205\\;\\to\\;12\\,|\\,`} />
      <div style={{ position: 'absolute', left: 560, top: 690, ...fadeUp(f, exStart + 4), whiteSpace: 'nowrap' }}>
        <span style={{ position: 'relative' }}>
          <Tex tex="05" size={64} color={C.ink} />
          <span style={{ position: 'absolute', left: 0, right: 0, top: '50%', height: 5, background: C.red, opacity: collapse, transform: 'rotate(-8deg)' }} />
        </span>
      </div>
      <Eq x={700} y={690} start={at(scene, 3, 0.72)} size={64} color={GB} tex="\to\;5" />
    </>
  );
};

// ---------- Scene: asked ----------

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const x0 = 220;
  const box = (y: number, tex: string, start: number) => (
    <div style={{ position: 'absolute', left: 1020, top: y, display: 'flex', alignItems: 'center', gap: 26, ...fadeUp(f, start) }}>
      <div style={{ width: 64, height: 64, borderRadius: 14, border: `6px solid ${C.muted}`, background: C.card, boxSizing: 'border-box' }} />
      <Tex tex={tex} size={58} />
    </div>
  );
  return (
    <>
      <Tiles x={x0} y={230} digits={['a', 'b', 'c', 'd']} size={150} start={4} labels={at(scene, 0, 0.3)} />
      {box(250, `${FR}\\text{ divides }N`, at(scene, 0, 0.45))}
      {box(400, `${BK}\\text{ divides }N`, at(scene, 0, 0.75))}
    </>
  );
};

// ---------- Scene: pauses ----------

const PauseScene = (withChoices: boolean, seconds: number): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      {withChoices ? (
        <>
          <QuestionCard x={100} y={150} w={1200} size={44} start={2} />
          <Choices x={100} y={560} items={CHOICES.map((c) => <Tex key={c} tex={c} size={48} />)} start={() => 6} />
        </>
      ) : (
        <>
          <Tiles x={200} y={240} digits={['a', 'b', 'c']} nFront={1} size={150} start={2} labels={8} />
          <div style={{ position: 'absolute', left: 100, top: 560, width: 1000, fontSize: 48, fontWeight: 800, ...fadeUp(f, 6) }}>
            How many 3-digit numbers have <span style={{ color: GF }}>front</span> and <span style={{ color: GB }}>back</span> both dividing them?
          </div>
        </>
      )}
      <Countdown scene={scene} seconds={seconds} x={1560} y={540} tick={TICK} />
    </>
  );
};

// ---------- Scene: sol1-guesses ----------

const Guesses: SceneComponent = ({ scene }) => {
  const rows = [
    { y: 190, d: ['1', '2', '4', '8'], a: '1248\\div' + tc(GF, '12') + '=104', b: '1248\\div' + tc(GB, '48') + '=26', i: 0 },
    { y: 450, d: ['1', '2', '3', '6'], a: '1236\\div' + tc(GF, '12') + '=103', b: '1236\\div' + tc(GB, '36') + '=34\\text{ R }12', i: 2 },
  ];
  return (
    <>
      {rows.map((r, k) => (
        <div key={k}>
          <Tiles x={110} y={r.y} digits={r.d} size={100} start={0} />
          <Eq x={640} y={r.y + 14} start={at(scene, r.i, 0.25)} size={54} tex={r.a} />
          <Eq x={1200} y={r.y + 14} start={at(scene, r.i + 1, 0.2)} size={54} tex={r.b} />
        </div>
      ))}
      <Mk kind="ok" x={1128} y={482} start={at(scene, 2, 0.5)} size={40} />
      <Mk kind="ok" x={1840} y={256} start={at(scene, 1, 0.92)} size={72} />
      <Mk kind="no" x={1840} y={516} start={at(scene, 3, 0.92)} size={72} />
      <Tag x={960} y={700} start={at(scene, 4, 0.2)} size={58} center w={1500}>
        Why does <span style={{ color: GB }}>48</span> <span style={{ color: C.green }}>work</span>, but <span style={{ color: GB }}>36</span> <span style={{ color: C.red }}>doesn&apos;t</span>?
      </Tag>
    </>
  );
};

// ---------- Scene: sol1-front ----------

const FrontScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const hiA = ease(f, at(scene, 1, 0.1), 14);
  const hiB = ease(f, at(scene, 2, 0.3), 14);
  const blocks = 4;
  return (
    <>
      <Eq x={130} y={160} start={at(scene, 0, 0.1)} size={58} tex={`1248=12\\times100+48`} />
      <div style={{ position: 'absolute', left: 130, top: 270, display: 'flex', alignItems: 'center', gap: 14, ...fadeUp(f, at(scene, 0, 0.45)) }}>
        <Tex tex="N=" size={58} />
        <div style={{ borderRadius: 16, padding: '6px 18px', border: `5px solid ${hiA > 0.5 ? GF : 'transparent'}`, background: hiA > 0.5 ? C.primarySoft : 'transparent' }}>
          <Tex tex={`100\\cdot${FR}`} size={58} />
        </div>
        <Tex tex="+" size={58} />
        <div style={{ borderRadius: 16, padding: '6px 18px', border: `5px solid ${hiB > 0.5 ? GB : 'transparent'}`, background: hiB > 0.5 ? C.violetSoft : 'transparent' }}>
          <Tex tex={BK} size={58} />
        </div>
      </div>
      <div style={{ position: 'absolute', left: 250, top: 390, display: 'flex', alignItems: 'center', gap: 16, ...fadeUp(f, at(scene, 1, 0.4)) }}>
        <Mk kind="ok" x={0} y={0} start={at(scene, 1, 0.4)} size={52} />
        <div style={{ marginLeft: 40, fontSize: 44, fontWeight: 900, color: GF }}>front divides this</div>
      </div>
      <Eq x={130} y={480} start={at(scene, 2, 0.5)} size={58} tex={`${FR}\\text{ must divide }${BK}`} />
      {/* L3: back = k fronts as blocks */}
      {range(blocks).map((i) => (
        <Box key={i} x={130 + i * 138} y={620} w={124} h={92} start={at(scene, 3, 0.15 + i * 0.12)} border={GF} bg={C.primarySoft}>
          <span style={{ fontSize: 34, fontWeight: 900, color: GF }}>front</span>
        </Box>
      ))}
      <Tag x={130} y={730} start={at(scene, 3, 0.55)} size={42} color={GB}>back = k fronts</Tag>
      <Eq x={900} y={620} start={at(scene, 4, 0.1)} size={56} tex={`48=${tc(GB, '4')}\\times12`} />
      <Tag x={1370} y={628} start={at(scene, 4, 0.18)} size={44} color={C.green}>k = 4</Tag>
      <Eq x={900} y={720} start={at(scene, 4, 0.6)} size={56} tex={`36=${tc(C.red, '3')}\\times12`} />
      <Tag x={1370} y={728} start={at(scene, 4, 0.66)} size={44} color={C.red}>k = 3</Tag>
    </>
  );
};

// ---------- Scene: sol1-back ----------

const BackScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const bx = 140, LW = 1100, KW = 220, by = 250;
  const kx = bx + LW + 40;
  const sliceY = 560;
  const slices = 5;
  return (
    <>
      <Eq x={140} y={150} start={at(scene, 1, 0.55)} size={56} tex={`N=\\text{100 fronts}+\\text{k fronts}`} />
      <Bar x={bx} y={by} w={LW} h={90} color={GF} start={at(scene, 0, 0.3)} label="100 fronts" />
      <Bar x={kx} y={by} w={KW} h={90} color={GB} start={at(scene, 0, 0.5)} label="k fronts" />
      <Ring x={kx} y={by} w={KW} h={90} start={at(scene, 0, 0.75)} color={GB} out={at(scene, 2, 0)} />
      <Tag x={kx + KW / 2} y={by + 100} start={at(scene, 1, 0.8)} size={40} color={GB} center w={300}>back</Tag>
      <Ring x={bx} y={by} w={LW} h={90} start={at(scene, 3, 0.2)} color={GF} out={at(scene, 4, 0.1)} />
      <Tag x={bx + LW / 2} y={by + 100} start={at(scene, 1, 0.9)} size={40} color={GF} center w={500}>100 · front</Tag>
      <div style={{ position: 'absolute', left: kx - 40, top: by + 150, display: 'flex', alignItems: 'center', gap: 14, ...fadeUp(f, at(scene, 2, 0.5)) }}>
        <Mk kind="ok" x={0} y={0} start={at(scene, 2, 0.5)} size={48} />
        <div style={{ marginLeft: 36, fontSize: 38, fontWeight: 900, color: C.green, whiteSpace: 'nowrap' }}>free</div>
      </div>
      {/* L4: slice the long bar into groups of k */}
      {range(slices).map((i) => (
        <Bar key={i} x={bx + i * (LW / slices)} y={sliceY} w={LW / slices - 8} h={90} color={GB} start={at(scene, 4, 0.1 + i * 0.1)} label="k fronts" grow={10} />
      ))}
      <Tag x={bx} y={sliceY + 100} start={at(scene, 4, 0.5)} size={40} color={C.muted}>100 ÷ k groups</Tag>
      <Eq x={1380} y={sliceY - 10} start={at(scene, 4, 0.7)} size={76} tex={`k\\mid100`} />
      <Chip x={140} y={720} w={440} h={104} start={at(scene, 5, 0.1)} tex={`100\\div4=25`} size={54} state="ok" stateStart={at(scene, 5, 0.25)} />
      <Chip x={760} y={720} w={640} h={104} start={at(scene, 5, 0.45)} tex={`100\\div3=33\\text{ R }1`} size={54} state="no" stateStart={at(scene, 5, 0.6)} />
      <Mk kind="ok" x={640} y={772} start={at(scene, 5, 0.3)} size={56} />
      <Mk kind="no" x={1460} y={772} start={at(scene, 5, 0.65)} size={56} />
    </>
  );
};

// ---------- Scene: sol1-k ----------

const KScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const ks = [1, 2, 4, 5, 10, 20, 25, 50, 100];
  const fade = ease(f, at(scene, 1, 0.45), 14);
  const keep = ease(f, at(scene, 2, 0.15), 14);
  return (
    <>
      <Tag x={130} y={150} start={0} size={44} color={C.muted}>divisors of 100</Tag>
      {ks.map((k, i) => {
        const big = k >= 10;
        const x = 105 + i * 190;
        return (
          <div key={k}>
            <Chip x={x} y={240} w={170} h={110} start={at(scene, 0, 0.1 + i * 0.07)} tex={`${k}`} size={62} />
            {big && <div style={{ position: 'absolute', left: x, top: 240, width: 170, height: 110, borderRadius: 18, background: 'rgba(239,67,67,0.16)', border: `4px solid ${C.red}`, boxSizing: 'border-box', opacity: fade }} />}
            {!big && <div style={{ position: 'absolute', left: x, top: 240, width: 170, height: 110, borderRadius: 18, background: 'rgba(33,196,93,0.16)', border: `4px solid ${C.green}`, boxSizing: 'border-box', opacity: keep }} />}
          </div>
        );
      })}
      <Tag x={105 + 4 * 190 + 5 * 95 - 10} y={370} start={at(scene, 1, 0.5)} size={46} color={C.red} center w={900}>back ≥ 100: too big</Tag>
      <Eq x={130} y={470} start={at(scene, 1, 0.15)} size={58} tex={`\\text{front}\\ge10\\;\\Rightarrow\\;\\text{back}=k\\cdot\\text{front}\\ge10k`} />
      <Eq x={130} y={570} start={at(scene, 1, 0.5)} size={58} color={C.red} tex={`k\\ge10\\;\\Rightarrow\\;\\text{back}\\ge100`} />
      <Eq x={130} y={690} start={at(scene, 2, 0.4)} size={72} color={C.green} tex={`k=1,\\;2,\\;4,\\;5`} />
    </>
  );
};

// ---------- Scene: sol1-count ----------

const CountScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const rows = [
    { k: 1, cond: '1\\cdot\\text{front}\\le99', rng: '10–99', n: 90, ex: ['3', '7', '3', '7'], at0: 0, atN: 1 },
    { k: 2, cond: '2\\cdot\\text{front}\\le99', rng: '10–49', n: 40, ex: ['1', '2', '2', '4'], at0: 2, atN: 2 },
    { k: 4, cond: '4\\cdot\\text{front}\\le99', rng: '10–24', n: 15, ex: ['1', '2', '4', '8'], at0: 3, atN: 3 },
    { k: 5, cond: '5\\cdot\\text{front}\\le99', rng: '10–19', n: 10, ex: ['1', '9', '9', '5'], at0: 4, atN: 4 },
  ];
  const sumS = at(scene, 5, 0.1);
  const done = at(scene, 5, 0.9);
  const chime = at(scene, 5, 1);
  return (
    <>
      {rows.map((r, i) => {
        const y = 150 + i * 135;
        const s0 = at(scene, r.at0, 0.05);
        const sN = at(scene, r.atN, r.atN === 1 ? 0.2 : 0.3);
        return (
          <div key={r.k}>
            <Box x={100} y={y} w={1700} h={116} start={s0} />
            <Eq x={140} y={y + 22} start={s0} size={58} color={GB} tex={`k=${r.k}`} />
            <Eq x={380} y={y + 28} start={r.k === 1 ? at(scene, 1, 0.1) : s0} size={48} tex={r.cond} />
            <Tag x={780} y={y + 34} start={sN} size={48} color={C.muted}>fronts {r.rng}</Tag>
            <Eq x={1130} y={y + 20} start={sN} size={64} color={C.green} tex={`${r.n}`} />
            <Tiles x={1310} y={y + 18} digits={r.ex} size={62} start={s0 + 8} />
          </div>
        );
      })}
      <Eq x={130} y={730} start={sumS} size={68} tex={`90+40+15+10=`} />
      <Eq x={900} y={730} start={at(scene, 5, 0.65)} size={68} color={C.green} tex={`155`} />
      {f >= done && (
        <div style={{ position: 'absolute', left: 1180, top: 722, ...fadeUp(f, done, 8), transform: `scale(${pop(f, done)})`, transformOrigin: 'left center', background: C.green, color: '#fff', borderRadius: 999, padding: '8px 40px', fontSize: 66, fontWeight: 900, boxShadow: '0 12px 30px rgba(33,196,93,0.35)' }}>
          155 · D
        </div>
      )}
      <Sequence from={chime} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
    </>
  );
};

// ---------- Scene: sol2-build ----------

const BuildScene: SceneComponent = ({ scene }) => {
  const cancelAt = at(scene, 2, 0.45);
  return (
    <>
      <Eq x={130} y={140} start={at(scene, 0, 0.3)} size={54} tex={`N=100\\cdot${FR}+k\\cdot${FR}=${FR}\\times(100+k)`} />
      <Eq x={130} y={235} start={at(scene, 1, 0.1)} size={54} tex={`12\\times(100+4)=12\\times104=1248`} />
      <Eq x={130} y={320} start={at(scene, 2, 0.05)} size={54} out={cancelAt} tex={`\\dfrac{N}{${BK}}=\\dfrac{${FR}(100+k)}{k\\,${FR}}`} />
      <Eq x={130} y={320} start={cancelAt} size={54} tex={`\\dfrac{N}{${BK}}=\\dfrac{\\cancel{${FR}}(100+k)}{k\\,\\cancel{${FR}}}=\\dfrac{100+k}{k}`} />
      <Eq x={130} y={490} start={at(scene, 3, 0.1)} size={60} tex={`=\\dfrac{100}{k}+1`} />
      <Tag x={560} y={530} start={at(scene, 3, 0.55)} size={50} color={C.green}>so k must divide 100</Tag>
      <Box x={130} y={670} w={520} h={120} start={at(scene, 4, 0.15)}>
        <Tex tex={`k=4:\\;\\dfrac{104}{4}=26`} size={50} />
      </Box>
      <Box x={690} y={670} w={500} h={120} start={at(scene, 4, 0.45)}>
        <Tex tex={`1248\\div48=26`} size={50} />
      </Box>
      <Box x={1230} y={670} w={500} h={120} start={at(scene, 4, 0.75)}>
        <Tex tex={`2496\\div96=26`} size={50} />
      </Box>
    </>
  );
};

// ---------- Scene: sol2-stairs ----------

const Stairs: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const x0 = 130, bw = 18.4, base = 600, unit = 90;
  const groups = [
    { a: 10, b: 19, h: 4, col: GF, line: 0, tex: '10\\times4=40' },
    { a: 20, b: 24, h: 3, col: GB, line: 1, tex: '5\\times3=15' },
    { a: 25, b: 49, h: 2, col: C.blue, line: 2, tex: '25\\times2=50' },
    { a: 50, b: 99, h: 1, col: C.amber, line: 3, tex: '50\\times1=50' },
  ];
  return (
    <>
      {[1, 2, 3, 4].map((h) => (
        <div key={h}>
          <div style={{ position: 'absolute', left: x0 - 10, top: base - h * unit, width: 90 * bw + 20, borderTop: `2px dashed ${C.line}` }} />
          <div style={{ position: 'absolute', left: x0 - 70, top: base - h * unit - 30, fontSize: 48, fontWeight: 800, color: C.muted }}>{h}</div>
        </div>
      ))}
      <div style={{ position: 'absolute', left: x0 - 10, top: base, width: 90 * bw + 20, borderTop: `4px solid ${C.ink}` }} />
      {[10, 20, 25, 50, 99].map((n) => (
        <div key={n} style={{ position: 'absolute', left: x0 + (n - 10) * bw - 30, top: base + 12, width: 80, textAlign: 'center', fontSize: 48, fontWeight: 800, color: C.muted }}>{n}</div>
      ))}
      <Tag x={1180} y={200} start={4} size={38} color={C.muted}>bar height = how many k work</Tag>
      <Tag x={1400} y={base + 12} start={4} size={48} color={C.muted}>front →</Tag>
      {groups.map((g) => {
        const s = at(scene, g.line, 0.3);
        const p = ease(f, s, 22);
        const cx = x0 + ((g.a - 10 + g.b - 10 + 1) / 2) * bw;
        return (
          <div key={g.a}>
            {range(g.b - g.a + 1).map((i) => (
              <div key={i} style={{ position: 'absolute', left: x0 + (g.a - 10 + i) * bw + 1, top: base - g.h * unit * p, width: bw - 3, height: g.h * unit * p, background: g.col, borderRadius: 4 }} />
            ))}
            <Tag x={g.a === 20 ? x0 + 15 * bw + 6 : cx} y={base - g.h * unit - (g.a === 20 ? 56 : g.a === 10 ? 96 : 66)} start={s + 12} size={44} color={g.col} center={g.a !== 20} w={420}>
              <Tex tex={g.tex} size={44} color={g.col} />
            </Tag>
          </div>
        );
      })}
      <Eq x={130} y={690} start={at(scene, 4, 0.2)} size={60} tex={`40+15+50+50=`} />
      <Eq x={780} y={690} start={at(scene, 4, 0.6)} size={66} color={C.green} tex={`155`} />
      <Tag x={130} y={775} start={at(scene, 5, 0.35)} size={42} color={C.violet}>one-step test: is 100 ÷ k a whole number?</Tag>
    </>
  );
};

// ---------- Scene: traps ----------

const Traps: SceneComponent = ({ scene }) => {
  const cards = [
    { l: 'A', v: '90', tex: 'k=1', note: 'only the copies', col: C.red },
    { l: 'B', v: '130', tex: '90+40', note: 'stops at doubles', col: C.red },
    { l: 'C', v: '145', tex: '90+40+15', note: 'forgets k = 5', col: C.red },
    { l: 'E', v: '179', tex: '155+24', note: 'lets k = 3 in', col: C.red },
  ];
  return (
    <>
      {cards.map((c, i) => {
        const x = 100 + (i % 2) * 900;
        const y = 150 + Math.floor(i / 2) * 240;
        const s = at(scene, i, 0.1);
        return (
          <Box key={c.l} x={x} y={y} w={850} h={210} start={s} border={C.red} bg="rgba(239,67,67,0.08)">
            <div style={{ display: 'flex', alignItems: 'center', gap: 36 }}>
              <div style={{ fontSize: 76, fontWeight: 900, color: C.red }}>{c.l}  {c.v}</div>
              <div>
                <Tex tex={c.tex} size={52} />
                <div style={{ fontSize: 48, fontWeight: 800, color: C.muted }}>{c.note}</div>
              </div>
            </div>
          </Box>
        );
      })}
      <Eq x={130} y={650} start={at(scene, 4, 0.1)} size={76} color={C.red} tex={`3\\nmid100`} />
      <Tiles x={760} y={640} digits={['1', '2', '3', '6']} size={92} start={at(scene, 4, 0.5)} tint="bad" />
      <Mk kind="no" x={1290} y={700} start={at(scene, 4, 0.75)} size={72} />
    </>
  );
};

// ---------- Scene: variant ----------

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Tiles x={600} y={200} digits={['a', 'b', 'c']} nFront={1} size={170} start={at(scene, 0, 0.4)} labels={at(scene, 0, 0.6)} />
      <Tag x={960} y={540} start={at(scene, 1, 0.1)} size={54} center w={1500}>
        <span style={{ color: GF }}>front</span> and <span style={{ color: GB }}>back</span> must both divide it
      </Tag>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 650, textAlign: 'center', fontSize: 50, fontWeight: 900, color: C.red, ...fadeUp(f, at(scene, 1, 0.5)) }}>
        back can&apos;t be 00
      </div>
    </>
  );
};

// ---------- Scene: variant-solve ----------

const VariantSolve: SceneComponent = ({ scene }) => {
  const ks = [1, 2, 4, 5, 10];
  return (
    <>
      <Eq x={130} y={150} start={at(scene, 0, 0.2)} size={56} tex={`${BK}=k\\cdot${FR},\\quad k\\mid100`} />
      <Eq x={130} y={250} start={at(scene, 1, 0.1)} size={56} tex={`\\text{front}\\le9\\;\\Rightarrow\\;\\text{back}=k\\cdot\\text{front}\\le99`} />
      {ks.map((k, i) => (
        <Chip key={k} x={130 + i * 150} y={360} w={136} h={96} start={at(scene, 2, 0.1 + i * 0.06)} tex={`${k}`} size={54} state="ok" stateStart={at(scene, 2, 0.1 + i * 0.06) + 6} />
      ))}
      <Tag x={910} y={378} start={at(scene, 2, 0.4)} size={46} color={C.green}>all 9 fronts</Tag>
      <Eq x={130} y={480} start={at(scene, 2, 0.55)} size={58} tex={`5\\times9=45`} />
      <Tiles x={720} y={472} digits={['9', '9', '0']} nFront={1} size={64} start={at(scene, 2, 0.7)} />
      <Box x={130} y={600} w={540} h={104} start={at(scene, 3, 0.1)}>
        <Tex tex={`k=20:\\;\\text{fronts }1\\text{–}4\\;(480)`} size={40} />
      </Box>
      <Box x={710} y={600} w={540} h={104} start={at(scene, 3, 0.35)}>
        <Tex tex={`k=25:\\;\\text{fronts }1\\text{–}3\\;(375)`} size={40} />
      </Box>
      <Box x={1290} y={600} w={510} h={104} start={at(scene, 3, 0.6)}>
        <Tex tex={`k=50:\\;\\text{front }1\\;(150)`} size={40} />
      </Box>
      <Chip x={130} y={740} w={400} h={96} start={at(scene, 3, 0.8)} tex={`k=100`} size={50} state="no" stateStart={at(scene, 3, 0.85)} />
      <Tag x={560} y={758} start={at(scene, 3, 0.88)} size={40} color={C.red}>back ≥ 100</Tag>
    </>
  );
};

const VariantTotal: React.FC<Parameters<SceneComponent>[0]> = ({ scene }) => {
  const f = useCurrentFrame();
  const done = at(scene, 4, 0.9);
  return (
    <>
      <Eq x={1000} y={742} start={at(scene, 4, 0.1)} size={62} tex={`45+4+3+1=`} />
      {f >= at(scene, 4, 0.55) && (
        <div style={{ position: 'absolute', left: 1590, top: 740, fontSize: 72, fontWeight: 900, color: C.green, ...fadeUp(f, at(scene, 4, 0.55)) }}>53</div>
      )}
      <Sequence from={at(scene, 4, 1)} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
    </>
  );
};

// ---------- Scene: recap ----------

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const out = fadeTo(f, at(scene, 1, 0), 0, 10);
  return (
    <>
      <div style={{ opacity: out }}>
        <Tiles x={(1920 - tilesW(4, 120)) / 2} y={150} digits={['1', '2', '4', '8']} size={120} start={2} labels={8} />
        <Eq center y={370} start={at(scene, 0, 0.1)} size={64} tex={`N=100\\cdot${FR}+${BK}`} />
        <Box x={160} y={500} w={1600} h={170} start={at(scene, 0, 0.25)} border={C.primary}>
          <div style={{ whiteSpace: 'normal', textAlign: 'center', fontSize: 46, fontWeight: 900, lineHeight: 1.3, padding: '0 40px' }}>
            What divides the whole and one part of a sum also divides the other part.
          </div>
        </Box>
        <Tag x={960} y={705} start={at(scene, 0, 0.6)} size={42} color={C.muted} center w={1600}>
          The parts are <span style={{ color: GF }}>100·front</span> and <span style={{ color: GB }}>back</span>, not front and back.
        </Tag>
      </div>
      <SignOff start={at(scene, 1, 0.1)} text="You've got this!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: PauseScene(true, 5),
  'sol1-guesses': Guesses,
  'sol1-front': FrontScene,
  'sol1-back': BackScene,
  'sol1-k': KScene,
  'sol1-count': CountScene,
  'sol2-build': BuildScene,
  'sol2-stairs': Stairs,
  traps: Traps,
  variant: Variant,
  try2: PauseScene(false, 5),
  'variant-solve': (p) => (
    <>
      <VariantSolve {...p} />
      <VariantTotal scene={p.scene} />
    </>
  ),
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`2026-12-15-both-halves-divide-thumb`): two tile rows, no marks, no answer.
const ThumbRow: React.FC<{ digits: string[]; y: number }> = ({ digits, y }) => {
  const size = 118;
  const x = 40;
  return (
    <>
      <Tiles x={x} y={y} digits={digits} size={size} start={-100} />
      {[0, 1].map((k) => {
        const cx = k === 0 ? x + (2 * (size + GAP) - GAP) / 2 : tileX(x, 2, size, 2) + (2 * (size + GAP) - GAP) / 2;
        return (
          <div key={k} style={{ position: 'absolute', left: cx - 70, top: y + size * 1.12 + 6, width: 140, textAlign: 'center', fontSize: 46, fontWeight: 900, color: k === 0 ? GF : GB }}>÷ ?</div>
        );
      })}
    </>
  );
};

export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['1236 or', '1248?']}>
    <div style={{ position: 'relative', width: '100%', height: '100%', background: C.card, borderRadius: 36, boxShadow: '0 8px 28px rgba(30,40,80,0.07)' }}>
      <ThumbRow digits={['1', '2', '3', '6']} y={70} />
      <ThumbRow digits={['1', '2', '4', '8']} y={390} />
    </div>
  </ThumbFrame>
);
