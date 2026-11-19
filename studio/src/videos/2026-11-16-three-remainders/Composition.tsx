import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-11-16-three-remainders';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const BL = C.blue; // divided by 4
const VI = C.violet; // divided by 7 (and by 5 in the variant)
const AM = C.amber; // divided by 9
const GR = C.primary; // steps / jumps
const RD = C.red; // traps
const OK = C.green; // the answer
const GREY = '#9aa3b5';
const NEVER = 1e6;

// ---------- numbers (same as verify.py) ----------
const fits = (n: number) => n % 4 === 3 && n % 7 === 2 && n % 9 === 5;
const sols: number[] = [];
for (let n = 100; n < 1100; n++) if (fits(n)) sols.push(n);
if (sols.join() !== '275,527,779,1031') throw new Error('numbers changed');

// ---------- pieces ----------
const Lbl: React.FC<{ x: number; y: number; text: string; color?: string; size?: number; o?: number; anchor?: 'start' | 'middle' | 'end'; weight?: number }> = ({ x, y, text, color = C.ink, size = 48, o = 1, anchor = 'middle', weight = 900 }) =>
  o <= 0 ? null : (
    <text x={x} y={y} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={weight} fontSize={size} textAnchor={anchor} dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={8} strokeLinejoin="round">
      {text}
    </text>
  );

const XS: React.FC<{ x: number; y: number; o?: number; s?: number }> = ({ x, y, o = 1, s = 22 }) =>
  o <= 0 ? null : (
    <g opacity={o} stroke={RD} strokeWidth={s * 0.32} strokeLinecap="round">
      <line x1={x - s} y1={y - s} x2={x + s} y2={y + s} />
      <line x1={x + s} y1={y - s} x2={x - s} y2={y + s} />
    </g>
  );

const CK: React.FC<{ x: number; y: number; o?: number; s?: number; col?: string }> = ({ x, y, o = 1, s = 26, col = OK }) =>
  o <= 0 ? null : (
    <g opacity={o}>
      <circle cx={x} cy={y} r={s} fill={col} />
      <path d={`M ${x - s * 0.5} ${y + s * 0.05} L ${x - s * 0.1} ${y + s * 0.45} L ${x + s * 0.55} ${y - s * 0.4}`} stroke="#fff" strokeWidth={s * 0.25} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );

/** HTML tick / cross at (x, y) = centre, with a pop-in. */
const Mk: React.FC<{ x: number; y: number; kind: 'ok' | 'no'; start: number; s?: number; col?: string }> = ({ x, y, kind, start, s = 30, col }) => {
  const f = useCurrentFrame();
  const p = pop(f, start);
  if (p <= 0) return null;
  return (
    <svg width={s * 2 + 20} height={s * 2 + 20} viewBox={`${-s - 10} ${-s - 10} ${s * 2 + 20} ${s * 2 + 20}`} style={{ position: 'absolute', left: x - s - 10, top: y - s - 10, transform: `scale(${p})` }}>
      {kind === 'ok' ? <CK x={0} y={0} s={s} col={col} /> : <XS x={0} y={0} s={s * 0.75} />}
    </svg>
  );
};

const Eq: React.FC<{ x: number; y: number; tex: string; start: number; size?: number; color?: string; end?: number }> = ({ x, y, tex, start, size = 58, color, end }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end !== undefined ? fadeTo(f, end, 0, 10) : 1);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - ease(f, start, 12)) * 16}px)` }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const TextRow: React.FC<{ x: number; y: number; start: number; size?: number; color?: string; weight?: number; end?: number; w?: number; align?: 'left' | 'center'; children: React.ReactNode }> = ({ x, y, start, size = 48, color = C.ink, weight = 800, end, w, align = 'left', children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 14) * (end !== undefined ? fadeTo(f, end, 0, 10) : 1);
  return (
    <div style={{ position: 'absolute', left: align === 'center' && w ? x - w / 2 : x, top: y, width: w, textAlign: align, whiteSpace: 'nowrap', fontSize: size, fontWeight: weight, color, opacity: o, transform: `translateY(${(1 - ease(f, start, 14)) * 24}px)` }}>
      {children}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; color?: string; bg?: string; size?: number; pad?: number; end?: number; children: React.ReactNode }> = ({ x, y, start, color = C.ink, bg = C.card, size = 48, pad = 28, end, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: bg, border: `5px solid ${color}`, color, borderRadius: 999, padding: `4px ${pad}px`, fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 6px 20px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', gap: 14, ...fadeUp(f, start, 10), ...(end !== undefined && { opacity: ease(f, start, 10) * fadeTo(f, end, 0, 10) }) }}>
      {children}
    </div>
  );
};

/** A centered chip (width-independent). */
const CChip: React.FC<{ y: number; start: number; color?: string; size?: number; end?: number; children: React.ReactNode }> = ({ y, start, color = C.ink, size = 52, end, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 0, width: 1920, top: y, display: 'flex', justifyContent: 'center', opacity: ease(f, start, 10) * (end !== undefined ? fadeTo(f, end, 0, 10) : 1), transform: `translateY(${(1 - ease(f, start, 10)) * 20}px)` }}>
      <div style={{ background: C.card, border: `5px solid ${color}`, color, borderRadius: 999, padding: '6px 38px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 6px 20px rgba(30,40,80,0.08)' }}>{children}</div>
    </div>
  );
};

const Sweep: React.FC<{ on: number; color: string; children: React.ReactNode }> = ({ on, color, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 18);
  return (
    <span style={{ backgroundImage: `linear-gradient(${color}, ${color})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 6px', fontWeight: p > 0 ? 900 : 600 }}>{children}</span>
  );
};

// ---------- Figure A: the three test badges ----------
type Mark = { at: number; kind: 'ok' | 'no' | 'q' };
const BADGE_COL: Record<number, string> = { 4: BL, 7: VI, 5: VI, 9: AM };

const Badge: React.FC<{ x: number; y: number; d: number; r: number; start?: number; marks?: Mark[]; glow?: number; w?: number; h?: number; size?: number; end?: number; o?: number }> = ({ x, y, d, r, start = 0, marks = [], glow = 0, w = 300, h = 96, size = 52, end, o = 1 }) => {
  const f = useCurrentFrame();
  const col = BADGE_COL[d];
  const p = ease(f, start, 10);
  const op = p * (end !== undefined ? fadeTo(f, end, 0, 10) : 1) * o;
  if (op <= 0) return null;
  const m = [...marks].filter((q) => q.at <= f).sort((a, b) => a.at - b.at).pop();
  const g = glow > 0 ? Math.sin(Math.PI * Math.min(1, Math.max(0, (f - glow) / 40))) : 0;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: 24, border: `5px solid ${col}`, background: `${col}22`, display: 'flex', alignItems: 'center', justifyContent: 'flex-start', paddingLeft: 22, gap: 10, fontSize: size, fontWeight: 900, color: col, whiteSpace: 'nowrap', opacity: op, transform: `translateY(${(1 - p) * 18}px) scale(${1 + 0.07 * g})`, boxShadow: g > 0.02 ? `0 0 ${34 * g}px ${col}` : '0 4px 14px rgba(30,40,80,0.07)' }}>
      <span>
        ÷{d} <span style={{ fontFamily: 'sans-serif' }}>→</span> {r}
      </span>
      {m && m.kind === 'q' && <span style={{ position: 'absolute', right: 20, color: C.muted, fontSize: size * 1.1 }}>?</span>}
      {m && m.kind !== 'q' && <Mk x={w - 44} y={h / 2} kind={m.kind} start={m.at} s={size * 0.45} col={m.kind === 'ok' ? col : undefined} />}
    </div>
  );
};

const BX = [450, 810, 1170];

// ---------- question card ----------
const CHOICES = ['275', '527', '755', '779', '1031'];
const CW = 300;
const CGAP = 26;

const ChoiceRow: React.FC<{ y: number; start: (i: number) => number; pulse?: (i: number) => number; red?: Record<number, number>; size?: number; w?: number; gap?: number; x?: number }> = ({ y, start, pulse, red = {}, size = 54, w = CW, gap = CGAP, x }) => {
  const f = useCurrentFrame();
  const left = x ?? (1920 - (5 * w + 4 * gap)) / 2;
  return (
    <div style={{ position: 'absolute', left, top: y, display: 'flex', gap }}>
      {CHOICES.map((v, i) => {
        const on = pulse ? Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulse(i)) / 26))) : 0;
        const isRed = red[i] !== undefined ? ease(f, red[i], 8) : 0;
        return (
          <div key={v} style={{ ...fadeUp(f, start(i), 10), width: w, justifyContent: 'center', background: isRed > 0 ? '#fdeaea' : C.card, borderRadius: 18, padding: '8px 0', display: 'flex', alignItems: 'center', boxShadow: isRed > 0 ? `0 0 0 ${5 * Math.max(isRed, on)}px ${RD}` : on > 0.05 ? `0 0 0 ${5 * on}px ${VI}` : '0 4px 14px rgba(30,40,80,0.07)', transform: `scale(${1 + 0.07 * on})` }}>
            <span style={{ color: C.muted, fontSize: size * 0.62, fontWeight: 800, marginRight: 12 }}>{'ABCDE'[i]}</span>
            <span style={{ fontSize: size, fontWeight: 900, color: isRed > 0 ? RD : C.ink }}>{v}</span>
          </div>
        );
      })}
    </div>
  );
};

const QCard: React.FC<{ y?: number; mL?: number; m4?: number; m7?: number; m9?: number }> = ({ y = 140, mL = NEVER, m4 = NEVER, m7 = NEVER, m9 = NEVER }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 100, top: y, width: 1720, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '22px 44px', fontSize: 50, fontWeight: 600, lineHeight: 1.45, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0, 6) }}>
      What is the <Sweep on={mL} color={C.primarySoft}>largest three-digit number</Sweep> that leaves{' '}
      <Sweep on={m4} color="rgba(60,131,246,0.28)">a remainder of 3 when divided by 4</Sweep>,{' '}
      <Sweep on={m7} color="rgba(123,97,255,0.25)">a remainder of 2 when divided by 7</Sweep>, and{' '}
      <Sweep on={m9} color="rgba(245,159,10,0.32)">a remainder of 5 when divided by 9</Sweep>?
    </div>
  );
};

const BadgeRow: React.FC<{ y: number; starts?: number[]; marks?: Mark[][]; ds?: [number, number][]; glow?: (number | undefined)[]; end?: number; w?: number; h?: number; size?: number; xs?: number[] }> = ({ y, starts = [0, 0, 0], marks = [[], [], []], ds = [[4, 3], [7, 2], [9, 5]], glow = [], end, w, h, size, xs = BX }) => (
  <>
    {ds.map(([d, r], i) => (
      <Badge key={i} x={xs[i]} y={y} d={d} r={r} start={starts[i]} marks={marks[i]} glow={glow[i]} end={end} w={w} h={h} size={size} />
    ))}
  </>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const s = (t: number) => at(scene, 0, t);
  const oks = (t: number): Mark[][] => [[{ at: s(t), kind: 'ok' }], [{ at: s(t + 0.1), kind: 'ok' }], [{ at: s(t + 0.2), kind: 'ok' }]];
  const f = useCurrentFrame();
  return (
    <>
      <QCard />
      <ChoiceRow y={430} start={(i) => 4 + i * 2} pulse={(i) => (i === 0 ? s(0.12) : NEVER)} />
      <BadgeRow y={620} starts={[2, 2, 2]} marks={oks(0.2)} />
      <Chip x={165} y={528} start={s(0.62)} color={RD} size={44} pad={22}>
        still wrong
      </Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const s = (i: number, t: number) => at(scene, i, t);
  return (
    <>
      <QCard mL={s(1, 0.5)} m4={s(2, 0.05)} m7={s(2, 0.6)} m9={s(3, 0.35)} />
      <ChoiceRow y={430} start={() => 0} pulse={(i) => s(4, [0.1, 0.27, 0.43, 0.64, 0.84][i])} />
      <BadgeRow y={600} starts={[s(2, 0.15), s(2, 0.7), s(3, 0.45)]} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const blk = fadeTo(f, s(1, 0.02), 0, 12);
  const dots = Array.from({ length: 11 }, (_, i) => i);
  const dx = (i: number) => 960 - 5 * 84 + i * 84 + (i >= 8 ? 40 : i >= 4 ? 20 : 0);
  return (
    <>
      <Badge x={BX[0]} y={150} d={4} r={3} />
      <Badge x={BX[1]} y={150} d={7} r={2} start={s(1, 0.02)} />
      <Badge x={BX[2]} y={150} d={9} r={5} start={s(1, 0.06)} />
      <Stage>
        <g opacity={blk}>
          {dots.map((i) => {
            const k = pop(f, s(0, 0.12) + i * 3);
            const col = i < 8 ? BL : GREY;
            return <circle key={i} cx={dx(i)} cy={400} r={30 * k} fill={col} />;
          })}
          <rect x={dx(0) - 44} y={350} width={dx(3) - dx(0) + 88} height={100} rx={26} fill="none" stroke={BL} strokeWidth={5} opacity={ease(f, s(0, 0.45), 10)} />
          <rect x={dx(4) - 44} y={350} width={dx(7) - dx(4) + 88} height={100} rx={26} fill="none" stroke={BL} strokeWidth={5} opacity={ease(f, s(0, 0.55), 10)} />
        </g>
      </Stage>
      <div style={{ opacity: blk }}>
        <Eq x={760} y={490} tex={'11 = 8 + 3'} start={s(0, 0.55)} size={72} />
        <TextRow x={960} y={610} w={1200} align="center" start={s(0, 0.75)} size={52} color={BL}>
          3 more than a multiple of 4
        </TextRow>
      </div>
      <CChip y={380} start={s(1, 0.3)} color={GR} size={60}>
        pass all <span style={{ color: BL }}>3</span> tests
      </CChip>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 520, display: 'flex', justifyContent: 'center', ...fadeUp(f, s(1, 0.62), 12) }}>
        <div style={{ background: C.card, border: `5px solid ${OK}`, borderRadius: 999, padding: '6px 38px', fontSize: 60, fontWeight: 900, color: C.ink, boxShadow: '0 6px 20px rgba(30,40,80,0.08)' }}>
          <Sweep on={s(1, 0.7)} color={C.primarySoft}>LARGEST</Sweep> with three digits
        </div>
      </div>
    </>
  );
};

// ---------- pause ----------
const PauseCard: React.FC<{ scene: Scene; head: string; chips?: boolean; badges?: [number, number][]; children: React.ReactNode }> = ({ scene, head, chips, badges, children }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 80, top: 150, width: 1120, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '28px 44px', boxShadow: '0 8px 30px rgba(30,40,80,0.07)', fontSize: 50, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 4) }}>
        <div style={{ fontSize: 40, fontWeight: 700, color: C.muted, marginBottom: 8 }}>{head}</div>
        {children}
      </div>
      {chips && <ChoiceRow y={560} start={() => 8} size={46} w={208} gap={16} x={80} />}
      {badges && <BadgeRow y={chips ? 700 : 480} ds={badges} xs={[80, 400, 720]} w={300} />}
      <Countdown scene={scene} seconds={5} x={1560} y={480} tick={TICK} />
    </>
  );
};
const Pause1: SceneComponent = ({ scene }) => (
  <PauseCard scene={scene} head="Largest three-digit number" chips badges={[[4, 3], [7, 2], [9, 5]]}>
    Remainder <span style={{ color: BL }}>3</span> when divided by <span style={{ color: BL }}>4</span>, <span style={{ color: VI }}>2</span> by <span style={{ color: VI }}>7</span>, <span style={{ color: AM }}>5</span> by <span style={{ color: AM }}>9</span>.
  </PauseCard>
);
const Pause2: SceneComponent = ({ scene }) => (
  <PauseCard scene={scene} head="Your turn" badges={[[4, 1], [5, 2], [9, 3]]}>
    Find the largest three-digit number that fits these three rules.
  </PauseCard>
);

// ---------- Solution 1: list ----------
const FirstRows = [5, 14, 23, 32];
const LY = (i: number) => 300 + i * 100;

const First: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const ring = ease(f, s(5, 0.15), 12);
  return (
    <>
      <Badge x={BX[0]} y={140} d={4} r={3} marks={[{ at: s(4, 0.75), kind: 'ok' }]} />
      <Badge x={BX[1]} y={140} d={7} r={2} marks={[{ at: s(3, 0.6), kind: 'ok' }]} />
      <Badge x={BX[2]} y={140} d={9} r={5} glow={s(0, 0.4)} marks={[{ at: s(1, 0.9), kind: 'ok' }]} />
      <TextRow x={640} y={300} start={s(0, 0.6)} size={48} color={AM} end={s(2, 0)}>
        start with the biggest divisor: 9
      </TextRow>
      {FirstRows.map((n, i) => {
        const st = s(1, 0.34 + i * 0.16);
        const grey = i === 3 && f >= s(3, 0.05);
        return (
          <div key={n} style={{ position: 'absolute', left: 250, top: LY(i) - 6, width: 190, height: 82, boxSizing: 'border-box', borderRadius: 22, border: `5px solid ${grey ? GREY : AM}`, background: `${grey ? GREY : AM}22`, fontSize: 60, fontWeight: 900, color: grey ? GREY : AM, display: 'flex', alignItems: 'center', justifyContent: 'center', ...fadeUp(f, st, 10), ...(grey && { opacity: 0.55 }) }}>
            {n}
          </div>
        );
      })}
      {[0, 1, 2].map((i) => (
        <TextRow key={i} x={470} y={LY(i) + 44} start={s(1, 0.4 + i * 0.16)} size={44} color={GR} weight={900}>
          +9
        </TextRow>
      ))}
      {/* seven test */}
      <Eq x={640} y={LY(0) - 2} tex={'5 \\to 5'} start={s(2, 0.3)} size={58} color={VI} end={s(5, 0)} />
      <Eq x={640} y={LY(1) - 2} tex={'14 = 2 \\times 7 \\to 0'} start={s(2, 0.62)} size={58} color={VI} end={s(5, 0)} />
      <Eq x={640} y={LY(2) - 2} tex={'23 = 21 + 2 \\to 2'} start={s(3, 0.4)} size={58} color={VI} end={s(5, 0)} />
      <Eq x={1230} y={LY(2) - 2} tex={'23 = 20 + 3 \\to 3'} start={s(4, 0.3)} size={58} color={BL} end={s(5, 0)} />
      <Stage>
        <g opacity={fadeTo(f, s(5, 0), 0, 10)}>
          <XS x={600} y={LY(0) + 36} o={ease(f, s(2, 0.38), 8)} />
          <XS x={600} y={LY(1) + 36} o={ease(f, s(2, 0.74), 8)} />
          <CK x={600} y={LY(2) + 36} o={ease(f, s(3, 0.5), 8)} col={VI} s={24} />
          <CK x={1190} y={LY(2) + 36} o={ease(f, s(4, 0.4), 8)} col={BL} s={24} />
        </g>
        <rect x={232} y={LY(2) - 20} width={226} height={108} rx={30} fill="none" stroke={OK} strokeWidth={8} opacity={ring} />
      </Stage>
      <Chip x={640} y={LY(2) - 10} start={s(5, 0.2)} color={OK} size={52}>
        smallest that fits
      </Chip>
    </>
  );
};

// ---------- step ----------
const Step: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const q = ease(f, s(0, 0.45), 12);
  const lab252 = ease(f, s(4, 0.75), 10);
  const arcCol = lab252 > 0.01 ? GR : C.muted;
  return (
    <>
      <Stage>
        <rect x={110} y={450} width={200} height={110} rx={26} fill={`${AM}22`} stroke={GR} strokeWidth={6} />
        <text x={210} y={508} fill={GR} fontFamily={NUNITO} fontWeight={900} fontSize={72} textAnchor="middle" dominantBaseline="central">
          23
        </text>
        <g opacity={q}>
          <path d="M 330 450 Q 530 330 700 450" fill="none" stroke={arcCol} strokeWidth={8} strokeLinecap="round" strokeDasharray={lab252 > 0.01 ? '0' : '4 16'} />
          <path d="M 676 410 L 706 452 L 656 458" fill="none" stroke={arcCol} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
          <rect x={720} y={450} width={150} height={110} rx={26} fill="none" stroke={C.muted} strokeWidth={5} strokeDasharray="12 9" />
        </g>
        <Lbl x={510} y={350} text="?" size={90} color={C.muted} o={q * (1 - lab252)} />
        <Lbl x={510} y={350} text="+252" size={64} color={GR} o={lab252} />
        <Lbl x={795} y={508} text="?" size={72} color={C.muted} o={q} />
      </Stage>
      {/* L1 */}
      <Eq x={900} y={170} tex={'+4,\\ +8,\\ +12,\\dots'} start={s(1, 0.2)} size={64} color={BL} end={s(2, 0)} />
      <TextRow x={900} y={270} start={s(1, 0.5)} size={48} color={BL} end={s(2, 0)}>
        same remainder, divided by 4
      </TextRow>
      {/* L2 */}
      {[
        ['multiple of 4', BL, 0.1],
        ['multiple of 7', VI, 0.4],
        ['multiple of 9', AM, 0.7],
      ].map(([t, c, d], i) => (
        <Chip key={i} x={900} y={170 + i * 100} start={s(2, d as number)} color={c as string} size={52} end={s(3, 0)}>
          {t}
        </Chip>
      ))}
      {/* L3 */}
      <Eq x={900} y={170} tex={'4,\\ \\ 7,\\ \\ 9'} start={s(3, 0.2)} size={72} end={s(4, 0)} />
      <TextRow x={900} y={290} start={s(3, 0.4)} size={48} color={C.muted} end={s(4, 0)}>
        no shared factor above one
      </TextRow>
      <Eq x={900} y={400} tex={'4 \\times 7 \\times 9'} start={s(3, 0.7)} size={72} end={s(4, 0)} />
      {/* L4 */}
      <Eq x={900} y={200} tex={'4 \\times 7 = 28'} start={s(4, 0.3)} size={72} />
      <Eq x={900} y={320} tex={'28 \\times 9 = \\mathbf{252}'} start={s(4, 0.7)} size={72} color={GR} />
      {/* L5 */}
      <Chip x={900} y={470} start={s(5, 0.3)} color={GR} size={52}>
        every gap = multiple of 252
      </Chip>
    </>
  );
};

// ---------- Figure B: the number ladder ----------
const AX0 = 160;
const SC = 1.6;
const lx = (n: number) => AX0 + SC * n;

const Ladder: React.FC<{ y: number; faint?: number; band?: boolean }> = ({ y, faint = 1, band = true }) => (
  <g opacity={faint}>
    {band && <rect x={lx(100)} y={y - 20} width={lx(999) - lx(100)} height={40} rx={8} fill={GR} opacity={0.22} />}
    <line x1={lx(0)} y1={y} x2={lx(1040)} y2={y} stroke={C.ink} strokeWidth={5} strokeLinecap="round" />
    {Array.from({ length: 11 }, (_, i) => i * 100).map((n) => (
      <g key={n}>
        <line x1={lx(n)} y1={y - 14} x2={lx(n)} y2={y + 14} stroke={n === 1000 ? RD : C.ink} strokeWidth={n === 1000 ? 8 : 4} />
        <Lbl x={lx(n)} y={y + 52} text={String(n)} size={46} color={n === 1000 ? RD : C.muted} weight={800} />
      </g>
    ))}
  </g>
);

const Dot: React.FC<{ n: number; y: number; start: number; col?: string; label?: boolean; size?: number; ly?: number }> = ({ n, y, start, col = C.ink, label = true, size = 52, ly }) => {
  const f = useCurrentFrame();
  const p = pop(f, start);
  if (p <= 0) return null;
  return (
    <g>
      <circle cx={lx(n)} cy={y} r={17 * p} fill={col} stroke="#fff" strokeWidth={4} />
      {label && <Lbl x={lx(n)} y={ly ?? y - 58} text={String(n)} size={size} color={col} o={Math.min(1, p)} />}
    </g>
  );
};

const Arc: React.FC<{ a: number; b: number; y: number; start: number; label?: string; col?: string; dur?: number; hi?: number }> = ({ a, b, y, start, label = '+252', col = GR, dur = 14, hi = 110 }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, dur);
  if (p <= 0) return null;
  const x1 = lx(a);
  const x2 = lx(b);
  const top = y - 90;
  return (
    <g opacity={p}>
      <path d={`M ${x1 + 6} ${top} Q ${(x1 + x2) / 2} ${top - hi} ${x2 - 8} ${top}`} fill="none" stroke={col} strokeWidth={7} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
      <path d={`M ${x2 - 30} ${top - 22} L ${x2 - 6} ${top + 2} L ${x2 - 36} ${top + 12}`} fill="none" stroke={col} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" opacity={p > 0.9 ? 1 : 0} />
      <Lbl x={(x1 + x2) / 2} y={top - hi / 2 - 36} text={label} size={48} color={col} />
    </g>
  );
};

const Trio: React.FC<{ x: number; y: number; start: number; ds?: number[] }> = ({ x, y, start, ds = [4, 7, 9] }) => {
  const f = useCurrentFrame();
  return (
    <g>
      {ds.map((d, i) => (
        <CK key={i} x={x - 36 + i * 36} y={y} s={14} col={BADGE_COL[d]} o={pop(f, start + i * 3)} />
      ))}
    </g>
  );
};

// ---------- climb ----------
const AY = 620;
const Climb: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const win = f >= s(3, 0.82);
  const t0 = s(0, 0.04);
  const t1 = s(0, 0.34);
  const t2 = s(0, 0.6);
  const t3 = s(0, 0.84);
  const dcol = (n: number) => (n === 779 && win ? OK : n === 1031 && f >= s(1, 0.5) ? RD : C.ink);
  return (
    <>
      <Stage>
        <Ladder y={AY} />
        <Lbl x={(lx(100) + lx(999)) / 2} y={AY + 112} text="three digits" size={48} color={GR} o={ease(f, 0, 10)} />
        <Dot n={23} y={AY} start={t0} col={dcol(23)} />
        <Arc a={23} b={275} y={AY} start={t1 - 12} hi={110} />
        <Dot n={275} y={AY} start={t1} col={dcol(275)} />
        <Arc a={275} b={527} y={AY} start={t2 - 12} hi={110} />
        <Dot n={527} y={AY} start={t2} col={dcol(527)} />
        <Arc a={527} b={779} y={AY} start={t3 - 12} hi={110} />
        <Dot n={779} y={AY} start={t3} col={dcol(779)} />
        <Arc a={779} b={1031} y={AY} start={s(1, 0.1)} col={RD} hi={110} />
        <Dot n={1031} y={AY} start={s(1, 0.4)} col={dcol(1031)} />
        <Trio x={lx(23)} y={AY + 170} start={t0 + 6} />
        <Trio x={lx(275)} y={AY + 170} start={t1 + 6} />
        <Trio x={lx(527)} y={AY + 170} start={t2 + 6} />
        <Trio x={lx(779)} y={AY + 170} start={t3 + 6} />
        <Lbl x={lx(1031) - 12} y={AY + 170} text="4 digits" size={48} color={RD} o={ease(f, s(1, 0.6), 10)} />
      </Stage>
      <Eq x={150} y={150} tex={'777 = 7 \\times 111'} start={s(2, 0.3)} size={58} color={VI} />
      <Eq x={150} y={240} tex={'779 = 777 + 2'} start={s(2, 0.65)} size={58} color={VI} />
      <Answer x={1230} y={235} value="779" start={s(3, 0.82)} chime={CHIME} />
      <Chip x={1380} y={205} start={s(3, 0.85)} color={OK} size={52}>
        Choice D
      </Chip>
    </>
  );
};

// ---------- plus5 ----------
const Plus5: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const RX = 520;
  const e = s(3, 0.05);
  return (
    <>
      <Badge x={100} y={190} d={4} r={3} marks={[{ at: s(6, 0.7), kind: 'ok' }]} />
      <Badge x={100} y={320} d={7} r={2} marks={[{ at: s(6, 0.8), kind: 'ok' }]} />
      <Badge x={100} y={450} d={9} r={5} marks={[{ at: s(6, 0.6), kind: 'q' }]} />
      <Eq x={RX} y={160} tex={'\\text{our number} + 5\\ ?'} start={s(0, 0.5)} size={64} end={e} />
      <Eq x={RX} y={260} tex={'3 \\text{ more} + 5 = 8 \\text{ more}'} start={s(1, 0.3)} size={58} color={BL} end={e} />
      <TextRow x={RX + 740} y={266} start={s(1, 0.75)} size={44} color={BL} end={e}>
        multiple of 4
      </TextRow>
      <Eq x={RX} y={360} tex={'2 \\text{ more} + 5 = 7 \\text{ more}'} start={s(2, 0.3)} size={58} color={VI} end={e} />
      <TextRow x={RX + 740} y={366} start={s(2, 0.75)} size={44} color={VI} end={e}>
        multiple of 7
      </TextRow>
      <Stage>
        <g opacity={fadeTo(f, e, 0, 10)}>
          <CK x={RX + 700} y={290} o={ease(f, s(1, 0.75), 8)} col={BL} s={24} />
          <CK x={RX + 700} y={390} o={ease(f, s(2, 0.75), 8)} col={VI} s={24} />
        </g>
      </Stage>
      <Eq x={RX} y={160} tex={'\\text{our number} + 5 = \\text{multiple of } \\mathbf{28}'} start={s(3, 0.4)} size={60} />
      <TextRow x={RX} y={245} start={s(3, 0.7)} size={44} color={GR} end={s(4, 0.1)}>
        4 and 7 have no common factor
      </TextRow>
      <Eq x={RX} y={270} tex={'\\text{our number: at most } 999'} start={s(4, 0.2)} size={56} />
      <Eq x={RX} y={360} tex={'\\text{plus } 5\\text{: at most } 1004'} start={s(4, 0.6)} size={56} />
      <Eq x={RX} y={490} tex={'28 \\times 36 = 1008'} start={s(5, 0.15)} size={60} color={RD} />
      <Eq x={RX} y={580} tex={'28 \\times 35 = 980'} start={s(5, 0.6)} size={60} color={OK} />
      <Stage>
        <XS x={RX + 620} y={522} o={ease(f, s(5, 0.4), 8)} />
        <CK x={RX + 590} y={612} o={ease(f, s(5, 0.85), 8)} />
      </Stage>
      <Eq x={RX} y={690} tex={'980 - 5 = 975'} start={s(6, 0.25)} size={64} />
    </>
  );
};

// ---------- down ----------
const REM = [3, 2, 1, 0, 8, 7, 6, 5];
const CY = (i: number) => 150 + i * 82;
const Down: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const RX = 640;
  const e1 = s(1, 0);
  const e1b = s(2, 0);
  const e2 = s(3, 0);
  const e3 = s(5, 0);
  const chipT = (i: number) => s(4, 0.1 + i * 0.1);
  return (
    <>
      {/* L0 */}
      <Eq x={RX} y={170} tex={'\\text{number} \\to \\text{digit sum}'} start={s(0, 0.35)} size={62} end={e1} />
      <TextRow x={RX} y={270} start={s(0, 0.65)} size={50} color={AM} end={e1}>
        same remainder, divided by 9
      </TextRow>
      {/* L1 */}
      {[10, 100, 1000].map((n, i) => (
        <div key={n} style={{ position: 'absolute', left: RX + i * 330, top: 160, ...fadeUp(f, s(1, 0.25 + i * 0.2), 10), opacity: ease(f, s(1, 0.25 + i * 0.2), 10) * fadeTo(f, e1b, 0, 10), display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 6 }}>
          <div style={{ border: `5px solid ${AM}`, background: `${AM}22`, borderRadius: 22, padding: '2px 26px', fontSize: 60, fontWeight: 900, color: AM }}>{n}</div>
          <div style={{ fontSize: 44, fontWeight: 900, color: GR, whiteSpace: 'nowrap' }}>= {n - 1} + 1</div>
        </div>
      ))}
      <TextRow x={RX} y={370} start={s(1, 0.8)} size={50} color={AM} end={e1b}>
        each is 1 more than a multiple of 9
      </TextRow>
      {/* L2 */}
      <Eq x={RX} y={170} tex={'9 + 7 + 5 = 21'} start={s(2, 0.3)} size={64} end={e2} />
      <Eq x={RX} y={265} tex={'21 \\to 3'} start={s(2, 0.55)} size={64} color={AM} end={e2} />
      <Eq x={RX} y={360} tex={'3 \\ne 5'} start={s(2, 0.8)} size={64} color={RD} end={e2} />
      {/* L3 */}
      <Eq x={RX} y={170} tex={'28 = 27 + 1'} start={s(3, 0.3)} size={64} end={e3} />
      <TextRow x={RX + 520} y={184} start={s(3, 0.4)} size={44} color={AM} end={e3}>
        27 = multiple of 9
      </TextRow>
      <Eq x={RX} y={270} tex={'-28 \\to \\text{remainder} - 1'} start={s(3, 0.6)} size={60} color={GR} end={e3} />
      <Eq x={RX} y={370} tex={'0 \\to 8 \\text{ (wraps)}'} start={s(3, 0.82)} size={60} color={C.muted} end={e3} />
      {/* L4 chips */}
      {REM.map((r, i) => (
        <div key={i} style={{ position: 'absolute', left: 130, top: CY(i), width: 104, height: 70, boxSizing: 'border-box', borderRadius: 20, border: `5px solid ${i === 7 && f >= s(4, 0.95) ? OK : AM}`, background: `${AM}22`, color: AM, fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', ...fadeUp(f, chipT(i), 8) }}>
          {r}
        </div>
      ))}
      {REM.slice(0, 7).map((_, i) => (
        <TextRow key={i} x={256} y={CY(i) + 40} start={chipT(i + 1)} size={36} color={GR} weight={900}>
          −28
        </TextRow>
      ))}
      <Stage>
        <path d={`M 120 ${CY(3) + 46} Q 60 ${CY(3) + 76} 120 ${CY(4) + 24}`} fill="none" stroke={AM} strokeWidth={5} strokeLinecap="round" opacity={ease(f, chipT(4), 8)} />
        <CK x={256} y={CY(7) + 35} o={ease(f, s(4, 0.98), 8)} s={24} />
      </Stage>
      <TextRow x={390} y={540} start={s(4, 0.88)} size={58} color={GR} end={e3}>
        7 steps
      </TextRow>
      {/* L5 */}
      <Eq x={RX} y={170} tex={'7 \\times 28 = 196'} start={s(5, 0.4)} size={66} />
      <Eq x={RX} y={270} tex={'975 - 196 = 779'} start={s(5, 0.82)} size={72} color={OK} />
      <Sequence from={s(5, 0.97)} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      {/* L6 */}
      <Chip x={RX} y={400} start={s(6, 0.4)} color={GR} size={50}>
        answer near the top → start from the top
      </Chip>
    </>
  );
};

// ---------- traps ----------
const TY = 660;
const TrapDot: React.FC<{ n: number; start: number; label?: boolean; col?: string }> = ({ n, start, label = true, col = RD }) => {
  const f = useCurrentFrame();
  const p = pop(f, start);
  const pulse = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - start) / 30)));
  if (p <= 0) return null;
  return (
    <g>
      <circle cx={lx(n)} cy={TY} r={(17 + 12 * pulse) * p} fill={col} stroke="#fff" strokeWidth={4} />
      {label && <Lbl x={lx(n)} y={TY - 58} text={String(n)} size={52} color={col} />}
    </g>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const chipAt = (i: number) => (i === 0 ? s(0, 0.2) : i === 1 ? s(1, 0.2) : i === 4 ? s(2, 0.2) : i === 2 ? s(3, 0.2) : NEVER);
  const red: Record<number, number> = { 0: s(0, 0.2), 1: s(1, 0.2), 4: s(2, 0.2), 2: s(3, 0.2) };
  const e5 = s(5, 0);
  const e6 = s(6, 0);
  return (
    <>
      <ChoiceRow y={140} start={() => 0} red={red} size={48} w={250} gap={20} />
      <Stage>
        <Ladder y={TY} faint={0.45} />
        <g opacity={0.5}>
          {[23, 779].map((n) => (
            <circle key={n} cx={lx(n)} cy={TY} r={15} fill={C.ink} />
          ))}
        </g>
        <TrapDot n={275} start={chipAt(0)} />
        <TrapDot n={527} start={chipAt(1)} />
        <TrapDot n={1031} start={chipAt(4)} />
        <TrapDot n={755} start={chipAt(2)} />
      </Stage>
      <Chip x={lx(275) - 280} y={470} start={s(0, 0.35)} color={RD} size={48} end={s(1, 0)}>
        fits, but 2nd in the list
      </Chip>
      <Chip x={lx(527) - 250} y={470} start={s(1, 0.35)} color={RD} size={48} end={s(2, 0)}>
        fits, 3rd in the list
      </Chip>
      <Chip x={lx(1031) - 190} y={470} start={s(2, 0.35)} color={RD} size={48} end={s(3, 0)}>
        4 digits
      </Chip>
      {/* L3 */}
      <div style={{ position: 'absolute', left: 120, top: 270, ...fadeUp(f, s(3, 0.4), 12), opacity: ease(f, s(3, 0.4), 12) * fadeTo(f, s(4, 0), 0, 10), fontSize: 58, fontWeight: 900, color: RD, whiteSpace: 'nowrap' }}>
        one short of a multiple
      </div>
      <TextRow x={120} y={350} start={s(3, 0.7)} size={48} color={BL} end={s(4, 0)}>
        like the 4 rule
      </TextRow>
      {/* L4 */}
      <Eq x={120} y={270} tex={'3 \\times 252 = 756'} start={s(4, 0.3)} size={60} end={e5} />
      <Eq x={120} y={360} tex={'756 - 1 = 755'} start={s(4, 0.6)} size={60} color={RD} end={e5} />
      <Badge x={1200} y={290} d={4} r={3} start={s(4, 0.55)} marks={[{ at: s(4, 0.85), kind: 'ok' }]} end={e6} />
      {/* L5 */}
      <Eq x={120} y={270} tex={'749 = 7 \\times 107'} start={s(5, 0.3)} size={60} end={e6} />
      <Eq x={120} y={360} tex={'755 = 749 + 6'} start={s(5, 0.65)} size={60} color={RD} end={e6} />
      <Badge x={1200} y={400} d={7} r={2} start={s(5, 0.7)} marks={[{ at: s(5, 0.88), kind: 'no' }]} end={e6} />
      <Eq x={1530} y={400} tex={'6 \\ne 2'} start={s(5, 0.88)} size={56} color={RD} end={e6} />
      {/* L6 */}
      <CChip y={245} start={s(6, 0.25)} color={GR} size={52}>
        check <b>EVERY</b> rule + the three-digit range
      </CChip>
      <BadgeRow y={370} starts={[s(6, 0.4), s(6, 0.5), s(6, 0.6)]} />
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  return (
    <>
      <div style={{ position: 'absolute', left: 260, top: 190, width: 1400, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '28px 44px', fontSize: 56, fontWeight: 600, textAlign: 'center', boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 4) }}>
        Find the <Sweep on={s(0, 0.45)} color={C.primarySoft}>largest three-digit number</Sweep> that fits three rules.
      </div>
      <BadgeRow y={420} ds={[[4, 1], [5, 2], [9, 3]]} starts={[s(1, 0.1), s(1, 0.4), s(1, 0.72)]} />
    </>
  );
};

// ---------- variant answer ----------
const VAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const VL = [3, 12, 21];
  const e3 = s(3, 0);
  const RX = 640;
  const LYv = (i: number) => 290 + i * 100;
  return (
    <>
      <BadgeRow
        y={140}
        ds={[[4, 1], [5, 2], [9, 3]]}
        end={e3}
        marks={[[{ at: s(1, 0.05), kind: 'no' }, { at: s(2, 0.75), kind: 'ok' }], [{ at: s(0, 0.8), kind: 'ok' }], [{ at: s(0, 0.2), kind: 'ok' }]]}
      />
      {VL.map((n, i) => (
        <div key={n} style={{ position: 'absolute', left: 250, top: LYv(i) - 6, width: 190, height: 82, boxSizing: 'border-box', borderRadius: 22, border: `5px solid ${AM}`, background: `${AM}22`, fontSize: 60, fontWeight: 900, color: AM, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, s(0, 0.12 + i * 0.12), 10) * fadeTo(f, e3, 0, 10), transform: `translateY(${(1 - ease(f, s(0, 0.12 + i * 0.12), 10)) * 24}px)` }}>
          {n}
        </div>
      ))}
      {[0, 1].map((i) => (
        <TextRow key={i} x={470} y={LYv(i) + 44} start={s(0, 0.2 + i * 0.12)} size={44} color={GR} weight={900} end={e3}>
          +9
        </TextRow>
      ))}
      <Eq x={RX} y={LYv(1) - 2} tex={'12 = 10 + 2'} start={s(0, 0.7)} size={58} color={VI} end={e3} />
      <Eq x={1180} y={LYv(1) - 2} tex={'12 \\to 0'} start={s(1, 0.1)} size={58} color={BL} end={e3} />
      <Stage>
        <g opacity={fadeTo(f, e3, 0, 10)}>
          <CK x={RX + 440} y={LYv(1) + 36} o={ease(f, s(0, 0.85), 8)} col={VI} s={24} />
          <XS x={1180 + 290} y={LYv(1) + 36} o={ease(f, s(1, 0.22), 8)} />
        </g>
      </Stage>
      <Eq x={RX} y={LYv(1) + 120} tex={'5 \\times 9 = 45'} start={s(1, 0.65)} size={62} color={GR} end={e3} />
      <Eq x={RX} y={LYv(1) + 220} tex={'12 + 45 = 57'} start={s(2, 0.25)} size={62} end={e3} />
      <Eq x={RX} y={LYv(1) + 320} tex={'57 = 56 + 1'} start={s(2, 0.6)} size={62} color={BL} end={e3} />
      <Eq x={400} y={200} tex={'4 \\times 5 \\times 9 = 180'} start={s(3, 0.3)} size={68} color={GR} end={s(4, 0)} />
      <Eq x={400} y={310} tex={'6 \\times 180 = 1080'} start={s(3, 0.7)} size={68} color={RD} end={s(4, 0)} />
      <Stage>
        <g opacity={fadeTo(f, s(4, 0), 0, 10)}>
          <XS x={1300} y={346} o={ease(f, s(3, 0.8), 8)} s={26} />
        </g>
      </Stage>
      <TextRow x={1360} y={310} start={s(3, 0.85)} size={50} color={RD} end={s(4, 0)}>
        too many
      </TextRow>
      <Eq x={400} y={250} tex={'5 \\times 180 = 900'} start={s(4, 0.25)} size={68} />
      <Eq x={400} y={360} tex={'57 + 900 = 957'} start={s(4, 0.75)} size={72} color={OK} />
      <Sequence from={s(4, 0.97)} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const card = (i: number, color: string, children: React.ReactNode, w = 1700) => (
    <div style={{ position: 'absolute', left: 110, top: 230 + i * 220, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '28px 44px', borderLeft: `14px solid ${color}`, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', fontSize: 54, fontWeight: 900, color, lineHeight: 1.25, ...fadeUp(f, s(i, 0.15)) }}>
      {children}
    </div>
  );
  return (
    <>
      {card(0, GR, '1. Find the smallest number that passes every test.')}
      {card(1, VI, '2. Step by the smallest jump that\'s a multiple of every divisor, as high as the range allows.')}
      <SignOff start={s(2, 0.1)} text="Happy puzzling!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  first: First,
  step: Step,
  climb: Climb,
  plus5: Plus5,
  down: Down,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the three test badges, each passed by 275. No answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a"><span style={{ color: C.red }}>275</span> fits.</span>, <span key="b" style={{ fontSize: 76 }}>Still wrong!</span>]}>
    <div style={{ position: 'relative', width: 640, height: 560 }}>
      {([[4, 3], [7, 2], [9, 5]] as [number, number][]).map(([d, r], i) => (
        <Badge key={i} x={20} y={20 + i * 150} d={d} r={r} w={600} h={130} size={78} start={-100} marks={[{ at: -100, kind: 'ok' }]} />
      ))}
      <div style={{ position: 'absolute', left: 0, top: 480, width: 640, textAlign: 'center', fontSize: 52, fontWeight: 900, color: C.muted }}>largest 3-digit?</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
