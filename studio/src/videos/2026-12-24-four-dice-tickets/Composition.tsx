import { Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-24-four-dice-tickets';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
const NEVER = 1e9;
const PURPLE = '#7b61ff';
const GREEN = '#0cc281';
const GREY = '#9aa1b0';
const RED = '#ef4343';
const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));
const tG = (s: string) => `{\\color{#21c45d}${s}}`;
const DX = [480, 800, 1120, 1440];
const DY = 330;
const SY = 520;

// ---------------------------------------------------------------- basic bits
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>{children}</svg>
);

const Lbl: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; w?: number; weight?: number; children: React.ReactNode }> = ({ x, y, start, end, color = C.ink, size = 48, w = 1000, weight = 800, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x - w / 2, top: y, width: w, textAlign: 'center', fontSize: size, fontWeight: weight, color, opacity: o, transform: `translateY(${(1 - o) * 12}px)`, whiteSpace: 'nowrap', lineHeight: 1.2 }}>{children}</div>;
};

const Chip: React.FC<{ x: number; y: number; start: number; color: string; size?: number; solid?: boolean; end?: number; children: React.ReactNode }> = ({ x, y, start, color, size = 44, solid, end, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x - 700, top: y, width: 1400, display: 'flex', justifyContent: 'center', opacity: o, transform: `translateY(${(1 - o) * 14}px)` }}>
      <div style={{ whiteSpace: 'nowrap', background: solid ? color : '#fff', color: solid ? '#fff' : color, border: `4px solid ${color}`, borderRadius: 999, padding: '4px 26px', fontSize: size, fontWeight: 900 }}>{children}</div>
    </div>
  );
};

/** Math row centred on x (w = box width). */
const TexRow: React.FC<{ x: number; y: number; tex: string; start: number; end?: number; size?: number; color?: string; w?: number }> = ({ x, y, tex, start, end, size = 56, color, w = 1700 }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x - w / 2, top: y, width: w, display: 'flex', justifyContent: 'center', whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - o) * 14}px)` }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Hl: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 18);
  return (
    <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 4px', fontWeight: 800 }}>{children}</span>
  );
};

const Chime: React.FC<{ at: number }> = ({ at: a }) => (
  <Sequence from={a} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
);
const endOf = (scene: Scene, i: number) => scene.lines[i].from + scene.lines[i].frames - 14;

const Mk: React.FC<{ x: number; y: number; start: number; size?: number }> = ({ x, y, start, size = 64 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = pop(f, start, fps);
  if (s <= 0.01) return null;
  return (
    <svg style={{ position: 'absolute', left: x, top: y, transform: `scale(${s})` }} width={size} height={size} viewBox="0 0 54 54">
      <circle cx={27} cy={27} r={27} fill={C.green} />
      <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

// ---------------------------------------------------------------- dice, tickets, arcs
const PIPS: Record<number, [number, number][]> = {
  1: [[2, 2]], 2: [[1, 1], [3, 3]], 3: [[1, 1], [2, 2], [3, 3]], 4: [[1, 1], [3, 1], [1, 3], [3, 3]],
  5: [[1, 1], [3, 1], [1, 3], [3, 3], [2, 2]], 6: [[1, 1], [1, 2], [1, 3], [3, 1], [3, 2], [3, 3]],
};
/** Die; shows "?" until frame `flip` (then `face`). start/end = visibility window. */
const Die: React.FC<{ cx: number; cy: number; s: number; face: number | '?'; flip?: number; start?: number; end?: number; ring?: string; op?: number; tint?: string }> = ({ cx, cy, s, face, flip, start = -999, end, ring, op = 1, tint }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end) * op;
  if (o <= 0) return null;
  const shown = flip !== undefined && f < flip ? '?' : face;
  return (
    <g opacity={o}>
      <rect x={cx - s / 2} y={cy - s / 2} width={s} height={s} rx={s * 0.16} fill={tint ?? '#fff'} stroke={ring ?? '#c9cedb'} strokeWidth={ring ? 10 : 4} />
      {shown === '?' ? (
        <text x={cx} y={cy + s * 0.2} textAnchor="middle" fontSize={s * 0.6} fontWeight={900} fill={PURPLE}>?</text>
      ) : PIPS[shown].map(([u, v], i) => <circle key={i} cx={cx - s / 2 + s * 0.25 * u} cy={cy - s / 2 + s * 0.25 * v} r={s * 0.085} fill="#333" />)}
    </g>
  );
};

const Ticket: React.FC<{ cx: number; cy: number; start: number; end?: number; text?: string; w?: number; h?: number; dashed?: boolean; color?: string; textSize?: number }> = ({ cx, cy, start, end, text = '1', w = 150, h = 80, dashed, color = GREEN, textSize = 52 }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  const s = Math.min(1.1, 0.7 + 0.3 * ease(f, start, 10));
  if (o <= 0) return null;
  return (
    <g opacity={o} transform={`translate(${cx} ${cy}) scale(${s}) translate(${-cx} ${-cy})`}>
      {dashed ? (
        <rect x={cx - w / 2} y={cy - h / 2} width={w} height={h} rx={14} fill="none" stroke={GREY} strokeWidth={5} strokeDasharray="14 10" />
      ) : (
        <>
          <rect x={cx - w / 2} y={cy - h / 2} width={w} height={h} rx={14} fill={color} />
          <circle cx={cx - w / 2} cy={cy} r={11} fill={C.bg} />
          <circle cx={cx + w / 2} cy={cy} r={11} fill={C.bg} />
          <text x={cx} y={cy + textSize * 0.36} textAnchor="middle" fontSize={textSize} fontWeight={900} fill="#fff">{text}</text>
        </>
      )}
    </g>
  );
};

/** Arc from die-top x1 to die-top x2 (arrow lands at x2), peak h above y. */
const Arc: React.FC<{ x1: number; x2: number; y: number; h: number; start: number; end?: number; color?: string; arrow?: boolean; sw?: number }> = ({ x1, x2, y, h, start, end, color = GREY, arrow = true, sw = 7 }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const p = ease(f, start, 14);
  const d = `M ${x1} ${y} Q ${(x1 + x2) / 2} ${y - 2 * h} ${x2} ${y}`;
  return (
    <g opacity={o}>
      <path d={d} fill="none" stroke={color} strokeWidth={sw} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
      {arrow && p > 0.9 && <polygon points={`${x2 - 16},${y - 22} ${x2 + 16},${y - 22} ${x2},${y}`} fill={color} />}
    </g>
  );
};

/** Slot box with maths inside, centred at (cx, cy). */
const SlotTex: React.FC<{ cx: number; cy: number; tex: string; start: number; end?: number; size?: number; color?: string; w?: number; h?: number }> = ({ cx, cy, tex, start, end, size = 56, color, w = 250, h = 170 }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: cx - w / 2, top: cy - h / 2, width: w, height: h, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#fff', border: `5px solid ${C.line}`, borderRadius: 24, opacity: o, transform: `scale(${0.85 + 0.15 * o})`, whiteSpace: 'nowrap' }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const FACES = [5, 2, 5, 3];

// ---------------------------------------------------------------- choices + question card
const CHOICE_TEX = ['\\dfrac{625}{216}', '3', '\\dfrac{671}{216}', '\\dfrac{7}{2}', '4'];
const Choices5: React.FC<{ x: number; y: number; start: (i: number) => number; size?: number; gap?: number; greenT?: number; always?: boolean }> = ({ x, y, start, size = 56, gap = 26, greenT = NEVER, always }) => {
  const f = useCurrentFrame();
  const g = ease(f, greenT, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap }}>
      {CHOICE_TEX.map((t, i) => {
        const isG = i === 2 && g > 0;
        const col = isG ? '#fff' : C.ink;
        return (
          <div key={i} style={{ ...(always ? {} : fadeUp(f, start(i), 10)), background: isG ? C.green : C.card, color: col, borderRadius: 20, padding: '20px 22px', display: 'flex', alignItems: 'center', gap: 12, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap', transform: `scale(${isG ? 1 + 0.06 * Math.sin(g * Math.PI) : 1})` }}>
            <span style={{ color: isG ? '#fff' : C.muted, fontSize: size * 0.7, fontWeight: 800 }}>{'ABCDE'[i]}</span>
            <Tex tex={t} size={size} color={col} />
          </div>
        );
      })}
    </div>
  );
};

const QCard: React.FC<{ x: number; y: number; w: number; size: number; hl?: number[] }> = ({ x, y, w, size, hl = [] }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 36px', fontSize: size, fontWeight: 700, lineHeight: 1.4, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
    <Hl on={hl[0] ?? NEVER}>Four fair six-sided dice</Hl> are rolled. What is the <Hl on={hl[1] ?? NEVER}>expected number</Hl> of <Hl on={hl[2] ?? NEVER}>different numbers</Hl> that appear?
  </div>
);

const SmallRow: React.FC<{ cy: number; s: number; xs?: number[]; start?: number }> = ({ cy, s, xs = DX, start }) => (
  <>{FACES.map((fc, k) => <Die key={k} cx={xs[k]} cy={cy} s={s} face={fc} start={start} />)}</>
);

// ============================================================ intro
const Intro: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  const tk = [a(0, 0.45), a(0, 0.62), a(0, 0.85)];
  return (
    <>
      <Svg>
        {range(13).map((i) => <rect key={i} x={i * 120} y={0} width={120} height={110} fill={i % 2 ? '#fff' : '#ef4343'} />)}
        {range(13).map((i) => <path key={`s${i}`} d={`M ${i * 120} 110 q 60 50 120 0 z`} fill={i % 2 ? '#fff' : '#ef4343'} />)}
        {FACES.map((fc, k) => <Die key={k} cx={DX[k]} cy={DY} s={200} face={fc} />)}
        <Ticket cx={DX[0]} cy={SY} start={tk[0]} />
        <Ticket cx={DX[1]} cy={SY} start={tk[1]} />
        <Ticket cx={DX[3]} cy={SY} start={tk[2]} />
      </Svg>
      <Chip x={960} y={640} start={a(0, 0.5)} end={a(1, 0)} color={GREEN} size={48}>1 ticket per different number</Chip>
      <Lbl x={960} y={720} size={84} color={PURPLE} weight={900} start={a(1, 0.08)}>Average tickets per turn = ?</Lbl>
    </>
  );
};

// ============================================================ question
const Question: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  const sh = [a(2, 0.35), a(2, 0.7), a(3, 0.1), a(3, 0.45), a(3, 0.8)];
  return (
    <>
      <QCard x={90} y={125} w={1740} size={52} hl={[a(0, 0.5), a(1, 0.3), a(1, 0.7)]} />
      <Svg><SmallRow cy={455} s={130} /></Svg>
      <Choices5 x={90} y={635} start={(i) => sh[i]} size={64} gap={30} />
    </>
  );
};

// ============================================================ asked
const Asked: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  const ex: [number[], number][] = [[[5, 2, 5, 3], 3], [[1, 1, 1, 1], 1], [[6, 4, 1, 2], 4]];
  return (
    <>
      <QCard x={90} y={125} w={1740} size={40} hl={[-999, -999, -999]} />
      <Svg>
        <SmallRow cy={400} s={150} />
        <Arc x1={DX[0]} x2={DX[2]} y={475} h={-70} start={a(1, 0.1)} end={a(2, 0)} arrow={false} />
        {[0, 1, 2].map((k) => <Ticket key={k} cx={640 + k * 320} cy={690} start={a(2, 0.35 + k * 0.15)} end={a(3, 0)} />)}
      </Svg>
      <Lbl x={800} y={580} size={46} color={GREY} start={a(1, 0.12)} end={a(2, 0)}>same number</Lbl>
      {[2, 3, 5].map((n, k) => <Chip key={n} x={640 + k * 320} y={650} start={a(1, 0.45 + k * 0.15)} end={a(2, 0)} color={PURPLE} size={56}>{n}</Chip>)}
      <Lbl x={960} y={780} size={52} color={C.ink} start={a(2, 0.2)} end={a(3, 0)}>3 different numbers → 3 tickets</Lbl>
      <Chip x={1500} y={650} start={a(2, 0.3)} end={a(3, 0)} color={GREY} size={44}>this roll</Chip>
      <Lbl x={960} y={540} size={52} color={PURPLE} start={a(3, 0.1)}>Expected number = average count over all rolls</Lbl>
      {ex.map(([r, n], k) => (
        <TexRow key={k} x={400 + k * 560} y={640} w={540} size={56} tex={`(${r.join(', ')}) \\to ${n}`} start={a(3, 0.3 + k * 0.15)} />
      ))}
      <Lbl x={960} y={740} size={64} color={C.muted} start={a(3, 0.8)}>…</Lbl>
    </>
  );
};

// ============================================================ try1
const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={110} y={125} w={1500} size={46} />
    <Choices5 x={110} y={520} start={() => 0} always size={50} gap={20} />
    <Countdown scene={scene} seconds={5} x={1600} y={560} tick={TICK} />
  </>
);

// ============================================================ sol1-idea
const Sol1Idea: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  const flip = [a(1, 0.1), a(1, 0.34), a(1, 0.56), a(1, 0.82)];
  return (
    <>
      <Svg>
        {FACES.map((fc, k) => <Die key={k} cx={DX[k]} cy={DY} s={200} face={fc} flip={flip[k]} />)}
        {[0, 1, 3].map((k) => <Ticket key={k} cx={DX[k]} cy={SY} start={flip[k] + 8} />)}
        <Ticket cx={DX[2]} cy={SY} start={flip[2] + 8} dashed />
        <Arc x1={DX[2]} x2={DX[0]} y={225} h={90} start={flip[2]} end={a(2, 0)} />
      </Svg>
      <Chip x={960} y={660} start={a(0, 0.3)} end={a(1, 0)} color={GREEN} size={48}>new number → 1 ticket</Chip>
      {[0, 1, 2, 3].map((k) => (
        <Lbl key={k} x={DX[k]} y={600} w={300} size={48} color={k === 2 ? GREY : GREEN} start={flip[k] + 6} end={a(3, 0)}>{k === 2 ? 'repeat' : 'new'}</Lbl>
      ))}
      <Lbl x={560} y={730} size={56} color={GREEN} start={a(2, 0.3)} end={a(3, 0)} w={600}>new dice = 3</Lbl>
      <Lbl x={960} y={730} size={64} start={a(2, 0.5)} end={a(3, 0)} w={100}>=</Lbl>
      <Lbl x={1380} y={730} size={56} color={PURPLE} start={a(2, 0.65)} end={a(3, 0)} w={700}>different numbers = 3</Lbl>
      <Chip x={DX[1]} y={610} start={a(3, 0.4)} end={a(4, 0)} color={GREEN} size={48}>ticket: 1 or 0</Chip>
      <TexRow x={960} y={700} tex={'\\text{average} = P(\\text{new})'} size={60} start={a(3, 0.65)} end={a(4, 0)} />
      {[0, 1, 2, 3].map((k) => (
        <TexRow key={k} x={DX[k]} y={590} w={300} tex={`P_${k + 1}`} size={60} color={PURPLE} start={a(4, 0.12 + k * 0.1)} />
      ))}
      {[0, 1, 2, 3].map((k) => <Lbl key={k} x={DX[k]} y={665} w={300} size={40} color={C.muted} start={a(4, 0.15 + k * 0.1)}>P(new)</Lbl>)}
      <TexRow x={900} y={745} tex={'E = P_1 + P_2 + P_3 + P_4'} size={64} start={a(4, 0.55)} w={1200} />
      <Chip x={1560} y={755} start={a(4, 0.8)} color={PURPLE} solid size={44}>averages always add</Chip>
    </>
  );
};

// ============================================================ sol1-dice
const Sol1Dice: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const foc = f >= a(4, 0) ? 3 : f >= a(2, 0) ? 2 : f >= a(1, 0) ? 1 : 0;
  const AY = 275, DYL = 380, SYL = 585;
  return (
    <>
      <Svg>
        {DX.map((x, k) => <Die key={k} cx={x} cy={DYL} s={200} face="?" ring={foc === k ? PURPLE : undefined} />)}
        {/* L1: die 2 -> die 1 */}
        <Arc x1={DX[1]} x2={DX[0]} y={AY} h={70} start={a(1, 0.2)} end={a(2, 0)} color={PURPLE} />
        {/* L2-L3: die 3 -> dice 1 and 2 */}
        <Arc x1={DX[2]} x2={DX[0]} y={AY} h={130} start={a(2, 0.3)} end={a(4, 0)} color={PURPLE} />
        <Arc x1={DX[2]} x2={DX[1]} y={AY} h={70} start={a(2, 0.45)} end={a(4, 0)} color={PURPLE} />
        {/* L4: die 4 -> dice 1, 2, 3 */}
        <Arc x1={DX[3]} x2={DX[0]} y={AY} h={190} start={a(4, 0.12)} color={PURPLE} />
        <Arc x1={DX[3]} x2={DX[1]} y={AY} h={130} start={a(4, 0.2)} color={PURPLE} />
        <Arc x1={DX[3]} x2={DX[2]} y={AY} h={70} start={a(4, 0.28)} color={PURPLE} />
        {/* L1 six faces */}
        {range(6).map((k) => <Die key={k} cx={960 + (k - 2.5) * 110} cy={740} s={84} face={k + 1} start={a(1, 0.55)} end={a(2, 0)} />)}
        <g opacity={win(f, a(1, 0.7), a(2, 0))}><path d="M 868 698 L 952 782 M 952 698 L 868 782" stroke={RED} strokeWidth={9} strokeLinecap="round" /></g>
      </Svg>
      <Lbl x={950} y={215} w={300} size={44} color={PURPLE} start={a(1, 0.25)} end={a(2, 0)}>miss</Lbl>
      <Lbl x={1000} y={60} w={300} size={44} color={PURPLE} start={a(2, 0.35)} end={a(3, 0)}>must miss</Lbl>
      <Lbl x={1330} y={200} w={300} size={44} color={PURPLE} start={a(2, 0.5)} end={a(3, 0)}>must miss</Lbl>
      <TexRow x={405} y={165} w={160} tex={'\\dfrac56'} size={48} color={PURPLE} start={a(3, 0.12)} end={a(4, 0)} />
      <TexRow x={725} y={170} w={160} tex={'\\dfrac56'} size={48} color={PURPLE} start={a(3, 0.2)} end={a(4, 0)} />
      <Lbl x={1660} y={160} w={300} size={44} color={PURPLE} start={a(4, 0.3)}>must miss</Lbl>
      <SlotTex cx={DX[0]} cy={SYL} tex={'1'} start={a(0, 0.55)} />
      <SlotTex cx={DX[1]} cy={SYL} tex={'\\dfrac56'} start={a(1, 0.6)} />
      <SlotTex cx={DX[2]} cy={SYL} tex={'\\dfrac{25}{36}'} start={a(3, 0.75)} />
      <SlotTex cx={DX[3]} cy={SYL} tex={'\\dfrac{125}{216}'} start={a(4, 0.75)} />
      <Lbl x={1560} y={715} w={400} size={48} color={C.ink} start={a(1, 0.6)} end={a(2, 0)}>5 of 6 are new</Lbl>
      <TexRow x={960} y={685} tex={'\\dfrac56 \\cdot \\dfrac56 = \\dfrac{25}{36}'} size={52} start={a(3, 0.5)} end={a(4, 0)} />
      <TexRow x={960} y={685} tex={'\\dfrac56 \\cdot \\dfrac56 \\cdot \\dfrac56 = \\dfrac{125}{216}'} size={52} start={a(4, 0.5)} />
    </>
  );
};

// ============================================================ sol1-add
const Sol1Add: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  const X = [260, 600, 940, 1280];
  const top = ['1', '\\dfrac56', '\\dfrac{25}{36}', '\\dfrac{125}{216}'];
  const nums = ['216', '180', '150', '125'];
  return (
    <>
      {top.map((t, k) => <TexRow key={k} x={X[k]} y={k === 0 ? 335 : 310} w={320} tex={t} size={64} start={a(0, 0.1 + k * 0.08)} />)}
      {[0, 1, 2].map((k) => <TexRow key={k} x={(X[k] + X[k + 1]) / 2} y={330} w={80} tex={'+'} size={64} start={a(0, 0.15 + k * 0.08)} />)}
      {nums.map((n, k) => (
        <span key={k}>
          <TexRow x={X[k]} y={545} w={320} tex={'\\dfrac{\\phantom{000}}{216}'} size={64} start={a(0, 0.6 + k * 0.05)} end={a(1, 0.1 + k * 0.22)} />
          <TexRow x={X[k]} y={545} w={320} tex={`\\dfrac{${n}}{216}`} size={64} start={a(1, 0.1 + k * 0.22)} />
        </span>
      ))}
      {[0, 1, 2].map((k) => <TexRow key={k} x={(X[k] + X[k + 1]) / 2} y={567} w={80} tex={'+'} size={64} start={a(0, 0.65)} />)}
      <TexRow x={1700} y={545} w={420} tex={`= ${tG('\\dfrac{671}{216}')}`} size={64} start={a(2, 0.5)} />
      <TexRow x={960} y={722} w={1400} tex={'3 = \\dfrac{648}{216} < \\dfrac{671}{216}'} size={44} start={a(3, 0.45)} />
      <Choices5 x={660} y={100} start={() => 0} always size={50} gap={24} greenT={endOf(scene, 2)} />
      <Chime at={endOf(scene, 2)} />
    </>
  );
};

// ============================================================ sol2
const BX = (k: number) => 160 + (k % 3) * 175;
const BYY = (k: number) => 280 + Math.floor(k / 3) * 215;
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const yes = [false, true, true, false, true, false];
  const lit = f >= a(1, 0.3) && f < a(2, 0.7);
  const fr = f >= a(8, 0.05);
  const PX = 1300;
  return (
    <>
      <Svg>
        <SmallRow cy={185} s={90} xs={[225, 375, 525, 675]} start={a(0, 0.3)} />
        {range(6).map((k) => {
          const o = ease(f, a(0, 0.1 + k * 0.06), 10);
          const st = lit ? (yes[k] ? 'yes' : 'no') : '';
          const purple = k === 0 && f >= a(3, 0) && f < a(8, 0.05);
          return (
            <g key={k} opacity={o}>
              <rect x={BX(k)} y={BYY(k)} width={130} height={180} rx={22} fill={st === 'yes' ? 'rgba(12,194,129,0.22)' : '#fff'} stroke={purple ? PURPLE : st === 'yes' ? GREEN : C.line} strokeWidth={purple ? 10 : 6} />
              {!fr && <text x={BX(k) + 65} y={BYY(k) + (st ? 95 : 110)} textAnchor="middle" fontSize={72} fontWeight={900} fill={purple ? PURPLE : C.ink}>{k + 1}</text>}
              {fr && <text x={BX(k) + 14} y={BYY(k) + 34} fontSize={32} fontWeight={900} fill={k === 0 ? PURPLE : C.muted}>{k + 1}</text>}
              {st && <text x={BX(k) + 65} y={BYY(k) + 165} textAnchor="middle" fontSize={36} fontWeight={900} fill={st === 'yes' ? '#0a8f60' : GREY}>{st}</text>}
            </g>
          );
        })}
        {/* L5: four "?" dice */}
        {range(4).map((k) => <Die key={k} cx={940 + k * 190} cy={270} s={90} face="?" start={a(5, 0.1 + k * 0.1)} end={a(7, 0)} />)}
      </Svg>
      {/* L8: the fraction on the boxes */}
      {range(6).map((k) => (
        <TexRow key={k} x={BX(k) + 65} y={BYY(k) + 52} w={130} tex={'\\dfrac{671}{1296}'} size={48} color={k === 0 ? PURPLE : undefined} start={k === 0 ? a(8, 0.05) : a(8, 0.25 + k * 0.08)} />
      ))}
      <Lbl x={PX} y={175} size={56} color={GREEN} start={a(2, 0.1)} end={a(3, 0)} w={1000}>3 yes → 3 different numbers</Lbl>
      <TexRow x={PX} y={290} w={1060} tex={'E = P(\\text{1 shows}) + \\cdots + P(\\text{6 shows})'} size={48} start={a(2, 0.5)} end={a(3, 0)} />
      {['once?', 'twice?', '3 times?', '4 times?'].map((t, k) => (
        <Chip key={t} x={840 + k * 250} y={260} start={a(3, 0.4 + k * 0.12)} end={a(4, 0.3)} color={PURPLE} size={44}>{t}</Chip>
      ))}
      <Chip x={PX - 100} y={260} start={a(4, 0.35)} end={a(5, 0)} color={RED} solid size={64}>never</Chip>
      {range(4).map((k) => <Lbl key={k} x={940 + k * 190} y={325} w={190} size={40} color={C.muted} start={a(5, 0.2 + k * 0.1)} end={a(7, 0)}>not 1</Lbl>)}
      {range(4).map((k) => <TexRow key={k} x={940 + k * 190} y={380} w={190} tex={'\\dfrac56'} size={56} color={PURPLE} start={a(5, 0.3 + k * 0.1)} end={a(7, 0)} />)}
      <TexRow x={1100} y={535} w={760} tex={'P(\\text{never}) = \\left(\\dfrac56\\right)^4'} size={60} start={a(5, 0.65)} end={a(7, 0)} />
      <TexRow x={1620} y={535} w={420} tex={'= \\dfrac{625}{1296}'} size={60} start={a(6, 0.3)} end={a(7, 0)} />
      <TexRow x={PX} y={185} w={1100} tex={'P(\\text{shows}) = 1 - \\dfrac{625}{1296} = \\dfrac{671}{1296}'} size={56} start={a(7, 0.35)} />
      <TexRow x={1050} y={345} w={500} tex={'6 \\times \\dfrac{671}{1296}'} size={64} start={a(8, 0.6)} />
      <TexRow x={1580} y={355} w={560} tex={'= \\dfrac{6 \\times 671}{6 \\times 216}'} size={56} start={a(9, 0.1)} end={a(9, 0.45)} />
      <TexRow x={1580} y={355} w={560} tex={'= \\dfrac{\\cancel{6} \\times 671}{\\cancel{6} \\times 216}'} size={56} start={a(9, 0.45)} />
      <TexRow x={1250} y={560} w={600} tex={`= ${tG('\\dfrac{671}{216}')}`} size={80} start={a(9, 0.8)} />
      <Chip x={360} y={720} start={a(10, 0.3)} color={PURPLE} solid size={44}>many dice → one power</Chip>
      <Chime at={endOf(scene, 9)} />
    </>
  );
};

// ============================================================ traps
const CardFrame: React.FC<{ start: number; end?: number; letter: string; val: string }> = ({ start, end, letter, val }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <>
      <div style={{ position: 'absolute', left: 120, top: 130, width: 1680, height: 660, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 32, opacity: o }} />
      <div style={{ position: 'absolute', left: 420, top: 100, opacity: o, background: RED, color: '#fff', borderRadius: 999, padding: '2px 28px', fontSize: 52, fontWeight: 900 }}>{letter}: {val}</div>
    </>
  );
};
const Strip: React.FC<{ x: number; start: number; text: string }> = ({ x, start, text }) => (
  <Chip x={x} y={20} start={start} color={RED} size={36}>{text}</Chip>
);
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const tX = [380, 680, 980, 1280];
  const bt = ['\\dfrac66', '\\dfrac56', '\\dfrac46', '\\dfrac36'];
  const roll = [5, 2, 5, 3];
  const ok = [false, true, true, false, true, false];
  void f;
  return (
    <>
      <Strip x={560} start={a(3, 0)} text="B: 3" />
      <Strip x={780} start={a(5, 0)} text="A: 625/216" />
      <Strip x={1040} start={a(6, 0)} text="D: 7/2" />
      {/* B */}
      <CardFrame start={a(0, 0)} end={a(3, 0)} letter="B" val="3" />
      {bt.map((t, k) => <TexRow key={k} x={tX[k] - 80} y={210} w={240} tex={t} size={64} start={a(0, 0.2 + k * 0.12)} end={a(3, 0)} />)}
      {[0, 1, 2].map((k) => <TexRow key={k} x={(tX[k] + tX[k + 1]) / 2 - 80} y={230} w={60} tex={'+'} size={64} start={a(0, 0.3)} end={a(3, 0)} />)}
      <TexRow x={1560} y={210} w={420} tex={'= \\dfrac{18}{6} = 3'} size={64} start={a(0, 0.75)} end={a(3, 0)} />
      <Svg>
        <Die cx={850} cy={440} s={90} face={5} start={a(1, 0.3)} end={a(2, 0)} />
        <Die cx={950} cy={440} s={90} face={5} start={a(1, 0.4)} end={a(2, 0)} />
      </Svg>
      <Lbl x={tX[2] - 80} y={520} w={1100} size={44} color={RED} start={a(1, 0.5)} end={a(2, 0)}>only one number used: 5 are still new</Lbl>
      <TexRow x={900} y={385} w={1100} tex={'\\dfrac46 = \\dfrac{24}{36} < \\dfrac{25}{36}'} size={52} start={a(2, 0.2)} end={a(3, 0)} />
      <TexRow x={900} y={545} w={1100} tex={'\\dfrac36 = \\dfrac{108}{216} < \\dfrac{125}{216}'} size={52} start={a(2, 0.45)} end={a(3, 0)} />
      <Chip x={1450} y={610} start={a(2, 0.7)} end={a(3, 0)} color={RED} solid size={52}>true average &gt; 3</Chip>
      {/* A */}
      <CardFrame start={a(3, 0)} end={a(5, 0)} letter="A" val="625/216" />
      <Svg>
        {range(6).map((k) => (
          <g key={k} opacity={win(f, a(3, 0.1 + k * 0.05), a(5, 0))}>
            <rect x={380 + k * 190} y={205} width={110} height={110} rx={18} fill={ok[k] ? 'rgba(12,194,129,0.2)' : '#fff'} stroke={ok[k] ? GREEN : RED} strokeWidth={6} />
            <text x={435 + k * 190} y={283} textAnchor="middle" fontSize={64} fontWeight={900} fill={C.ink}>{k + 1}</text>
          </g>
        ))}
      </Svg>
      {[0, 3, 5].map((k) => <Lbl key={k} x={435 + k * 190} y={325} w={190} size={40} color={RED} start={a(3, 0.45)} end={a(5, 0)}>missing</Lbl>)}
      <TexRow x={780} y={405} w={1200} tex={'6 \\times \\dfrac{625}{1296} = \\dfrac{625}{216}'} size={64} start={a(3, 0.6)} end={a(5, 0)} />
      <Chip x={1530} y={455} start={a(3, 0.8)} end={a(5, 0)} color={RED} size={44}>average missing</Chip>
      <TexRow x={960} y={590} w={1500} tex={'\\dfrac{625}{216} + \\dfrac{671}{216} = \\dfrac{1296}{216} = 6'} size={64} start={a(4, 0.5)} end={a(5, 0)} />
      {/* D */}
      <CardFrame start={a(5, 0)} end={a(6, 0)} letter="D" val="7/2" />
      <TexRow x={960} y={260} w={1500} tex={'\\dfrac{1+2+3+4+5+6}{6} = \\dfrac72'} size={72} start={a(5, 0.2)} end={a(6, 0)} />
      <Chip x={960} y={520} start={a(5, 0.6)} end={a(6, 0)} color={RED} solid size={52}>how big, not how many different</Chip>
      {/* E */}
      <CardFrame start={a(6, 0)} letter="E" val="4" />
      <Svg>
        {[1, 2, 4, 6].map((n, k) => <Die key={k} cx={400 + k * 150} cy={270} s={110} face={n} start={a(6, 0.05 + k * 0.05)} />)}
        {roll.map((n, k) => <Die key={k} cx={400 + k * 150} cy={490} s={110} face={n} start={a(6, 0.4 + k * 0.05)} />)}
        {[0, 2].map((k) => <rect key={k} x={400 + k * 150 - 68} y={490 - 68} width={136} height={136} rx={30} fill="none" stroke={RED} strokeWidth={8} opacity={win(f, a(6, 0.65))} />)}
      </Svg>
      <Lbl x={1250} y={230} w={600} size={52} color={C.ink} start={a(6, 0.1)}>4 every time?</Lbl>
      <Lbl x={1250} y={450} w={600} size={52} color={RED} start={a(6, 0.7)}>3 here</Lbl>
      <TexRow x={960} y={640} w={600} tex={'E < 4'} size={84} color={RED} start={a(6, 0.85)} />
    </>
  );
};

// ============================================================ spinner
const Spinner: React.FC<{ cx: number; cy: number; r: number; num?: number; ptr?: number }> = ({ cx, cy, r, num = 1, ptr = 2 }) => {
  const cols = ['#ffe4e0', '#fff1c9', '#dff7e9', '#dcebff', '#ebe4ff'];
  const pt = (th: number, rr: number): [number, number] => [cx + rr * Math.sin((th * Math.PI) / 180), cy - rr * Math.cos((th * Math.PI) / 180)];
  void num;
  const mid = (ptr + 0.5) * 72;
  const tip = pt(mid, r * 0.45);
  const b1 = pt(mid + 90, 16), b2 = pt(mid - 90, 16);
  return (
    <g>
      {range(5).map((k) => {
        const p0 = pt(k * 72, r), p1 = pt((k + 1) * 72, r);
        const t = pt(k * 72 + 36, r * 0.66);
        return (
          <g key={k}>
            <path d={`M ${cx} ${cy} L ${p0[0]} ${p0[1]} A ${r} ${r} 0 0 1 ${p1[0]} ${p1[1]} Z`} fill={cols[k]} stroke="#fff" strokeWidth={6} />
            <text x={t[0]} y={t[1] + 25} textAnchor="middle" fontSize={72} fontWeight={900} fill={C.ink}>{k + 1}</text>
          </g>
        );
      })}
      <circle cx={cx} cy={cy} r={r} fill="none" stroke={C.ink} strokeWidth={8} />
      <polygon points={`${tip[0]},${tip[1]} ${cx + (b1[0] - cx)},${cy + (b1[1] - cy)} ${cx + (b2[0] - cx)},${cy + (b2[1] - cy)}`} fill={C.ink} />
      <circle cx={cx} cy={cy} r={20} fill={C.ink} />
    </g>
  );
};
const VCard: React.FC<{ x: number; y: number; w: number; size: number; start: number }> = ({ x, y, w, size, start }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 36px', fontSize: size, fontWeight: 700, lineHeight: 1.4, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, start, 12) }}>
      5 equal parts, 1 to 5. Spin 3 times. What is the expected number of different numbers?
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Svg><Spinner cx={520} cy={440} r={250} /></Svg>
    <VCard x={960} y={200} w={880} size={54} start={at(scene, 0, 0.3)} />
  </>
);
const Try2: SceneComponent = ({ scene }) => (
  <>
    <Svg><Spinner cx={520} cy={440} r={250} /></Svg>
    <VCard x={900} y={110} w={560} size={40} start={-999} />
    <Countdown scene={scene} seconds={5} x={1600} y={680} tick={TICK} />
  </>
);

// ============================================================ variant-answer
const VariantAnswer: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  const SX = [1000, 1330, 1660];
  return (
    <>
      <Svg>
        <Spinner cx={330} cy={440} r={220} />
        {SX.map((x, k) => <circle key={k} cx={x} cy={230} r={70} fill="#fff" stroke={C.line} strokeWidth={6} />)}
        <Arc x1={SX[2]} x2={SX[0]} y={155} h={80} start={a(2, 0.2)} color={PURPLE} />
        <Arc x1={SX[2]} x2={SX[1]} y={155} h={40} start={a(2, 0.3)} color={PURPLE} />
      </Svg>
      {SX.map((x, k) => <Lbl key={k} x={x} y={205} w={140} size={40} color={C.muted} start={a(0, 0.05 + k * 0.05)}>{`spin ${k + 1}`}</Lbl>)}
      <Lbl x={1165} y={12} w={300} size={40} color={PURPLE} start={a(2, 0.3)}>must miss</Lbl>
      <TexRow x={SX[0]} y={330} w={300} tex={'1'} size={64} color={PURPLE} start={a(0, 0.5)} />
      <TexRow x={SX[1]} y={310} w={300} tex={'\\dfrac45'} size={64} color={PURPLE} start={a(1, 0.5)} />
      <TexRow x={SX[2] - 20} y={310} w={520} tex={'\\left(\\dfrac45\\right)^2 = \\dfrac{16}{25}'} size={56} color={PURPLE} start={a(2, 0.55)} />
      <TexRow x={1330} y={515} w={1000} tex={`\\dfrac{25 + 20 + 16}{25} = ${tG('\\dfrac{61}{25}')}`} size={60} start={a(3, 0.5)} />
      <TexRow x={1290} y={670} w={1200} tex={'5 \\left(1 - \\dfrac{64}{125}\\right) = \\dfrac{61}{25}'} size={52} start={a(4, 0.4)} />
      <Mk x={1720} y={675} start={a(4, 0.85)} size={56} />
      <Chime at={endOf(scene, 3)} />
    </>
  );
};

// ============================================================ recap
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Lbl x={480} y={110} w={800} size={54} color={GREEN} start={a(0, 0.1)}>each die: new?</Lbl>
      <Lbl x={1380} y={110} w={800} size={54} color={PURPLE} start={a(0, 0.3)}>each number: shows up?</Lbl>
      <Svg>
        {range(4).map((k) => <Die key={k} cx={230 + k * 170} cy={330} s={120} face={FACES[k]} start={a(0, 0.15 + k * 0.06)} />)}
        {range(6).map((k) => (
          <g key={k} opacity={win(f, a(0, 0.35 + k * 0.05))}>
            <rect x={1000 + k * 130} y={275} width={110} height={110} rx={18} fill="#fff" stroke={PURPLE} strokeWidth={6} />
            <text x={1055 + k * 130} y={352} textAnchor="middle" fontSize={64} fontWeight={900} fill={C.ink}>{k + 1}</text>
          </g>
        ))}
      </Svg>
      <TexRow x={960} y={470} w={1800} tex={'\\text{expected count} = \\text{sum of the chances of yes}'} size={56} start={a(1, 0.15)} />
      <TexRow x={960} y={620} w={1800} tex={'P(\\text{yes}) = 1 - P(\\text{never})'} size={72} start={a(2, 0.2)} />
      <SignOff start={at(scene, 3, 0.1)} text="See you at the next one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-idea': Sol1Idea,
  'sol1-dice': Sol1Dice,
  'sol1-add': Sol1Add,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;

/** Thumb: four dice 5, 2, 5, 3 in a staggered 2x2, tickets under three, one big "?" ticket. No answer. */
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a">How Many</span>, <span key="b" style={{ color: PURPLE }}>Different?</span>]}>
    <svg width={640} height={640} viewBox="0 0 640 640">
      <Die cx={140} cy={110} s={170} face={5} />
      <Die cx={440} cy={140} s={170} face={2} />
      <Ticket cx={140} cy={235} start={-999} w={130} h={64} textSize={44} />
      <Ticket cx={440} cy={265} start={-999} w={130} h={64} textSize={44} />
      <Die cx={170} cy={390} s={170} face={5} />
      <Die cx={470} cy={420} s={170} face={3} />
      <Ticket cx={470} cy={545} start={-999} w={130} h={64} textSize={44} />
      <Ticket cx={170} cy={560} start={-999} w={230} h={90} text="?" textSize={72} color={PURPLE} />
    </svg>
  </ThumbFrame>
);
