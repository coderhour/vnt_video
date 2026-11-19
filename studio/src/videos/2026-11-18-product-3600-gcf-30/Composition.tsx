import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { Answer, Check, Confetti, Mark, Pill, Text } from '../../lib/ui';
import { SignOff } from '../../lib/Brand';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { interpolate } from 'remotion';

export const SLUG = '2026-11-18-product-3600-gcf-30';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const GREEN_SOFT = 'rgba(12, 194, 129, 0.22)';
const VIOLET_SOFT = 'rgba(123, 97, 255, 0.20)';
const RED_SOFT = 'rgba(239, 67, 67, 0.12)';
const BIG = 1e9;

/** Frame (in the scene) = line i start + `fr` frames. Cues come from the WAV voiced-segment timings. */
const cue = (s: Scene, i: number, fr: number) => (s.lines[i] ? s.lines[i].from + fr : s.frames);

// ---------- small helpers ----------

const Ex: React.FC<{ x: number; y: number; tex: string; size?: number; color?: string; start: number; center?: boolean }> = ({ x, y, tex, size = 64, color = C.ink, start, center }) => {
  const f = useCurrentFrame();
  const style: React.CSSProperties = center
    ? { position: 'absolute', left: 0, width: 1920, top: y, textAlign: 'center', whiteSpace: 'nowrap', ...fadeUp(f, start) }
    : { position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...fadeUp(f, start) };
  return (
    <div style={style}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

/** A full-stage layer that is visible from `show` until `hide` (frames in the scene). */
const Grp: React.FC<{ show?: number; hide?: number; to?: number; children: React.ReactNode }> = ({ show = 0, hide = BIG, to = 0, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, show, 10) * (1 - ease(f, hide, 10) * (1 - to));
  return <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: o, pointerEvents: 'none' }}>{children}</div>;
};

const Tile: React.FC<{ x: number; y: number; w?: number; h?: number; color: string; label: string; start: number; size?: number; op?: number }> = ({ x, y, w = 150, h = 92, color, label, start, size = 56, op = 1 }) => {
  const f = useCurrentFrame();
  const s = pop(f, start, 30);
  if (s <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: 18, background: color === C.primary ? C.primary : color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, fontStyle: label === 'x' || label === 'y' || label === 'xy' ? 'italic' : 'normal', transform: `scale(${s})`, opacity: op, boxShadow: '0 6px 16px rgba(30,40,80,0.12)', whiteSpace: 'nowrap' }}>
      {label}
    </div>
  );
};

/** A maths chip (white rounded box) that can be struck out in red or ticked in green. */
const MathChip: React.FC<{ x: number; y: number; w: number; tex: string; start: number; size?: number; strikeAt?: number; goodAt?: number; op?: number }> = ({ x, y, w, tex, start, size = 64, strikeAt = BIG, goodAt = BIG, op = 1 }) => {
  const f = useCurrentFrame();
  const s = pop(f, start, 30);
  const k = ease(f, strikeAt, 10);
  const g = ease(f, goodAt, 10);
  if (s <= 0) return null;
  const h = 100;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: 26, background: g > 0 ? `rgba(33,196,93,${0.10 + 0.12 * g})` : C.card, border: `${k > 0 || g > 0 ? 6 : 3}px solid ${k > 0 ? C.red : g > 0 ? C.green : C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${s})`, opacity: op, boxShadow: '0 6px 20px rgba(30,40,80,0.08)' }}>
      <div style={{ opacity: 1 - 0.55 * k }}>
        <Tex tex={tex} size={size} />
      </div>
      {k > 0 && (
        <svg width={w} height={h} style={{ position: 'absolute', left: -6, top: -6, overflow: 'visible' }}>
          <line x1={14} y1={h - 10} x2={14 + (w - 28) * k} y2={h - 10 - (h - 20) * k} stroke={C.red} strokeWidth={9} strokeLinecap="round" />
        </svg>
      )}
    </div>
  );
};

// ---------- the pair card ----------

type ChipSpec = { at: number; label: string; kind: 'ok' | 'bad' | 'ask' };
const CHIP_COL = { ok: C.green, bad: C.red, ask: C.violet };

const PairCard: React.FC<{
  x: number;
  y: number;
  w?: number;
  k?: number;
  start: number;
  a: string;
  b?: string;
  bAt?: number;
  row?: string;
  rowAt?: number;
  chips?: ChipSpec[];
  tickAt?: number;
  strikeAt?: number;
  warnAt?: number;
  compact?: boolean;
  ghost?: boolean;
  op?: number;
  circleAt?: number;
  h?: number;
}> = ({ h: hOver, x, y, w = 400, k = 1, start, a, b, bAt = 0, row, rowAt = 0, chips = [], tickAt = BIG, strikeAt = BIG, warnAt = BIG, compact = false, ghost = false, op = 1, circleAt = BIG }) => {
  const f = useCurrentFrame();
  const s = pop(f, start, 30);
  if (s <= 0) return null;
  const h = hOver ?? (compact ? 130 : 300 * k);
  const st = ease(f, strikeAt, 12);
  const wr = ease(f, warnAt, 8) > 0 ? 0.5 + 0.5 * Math.sin((f - warnAt) / 3.2) : 0;
  const tk = pop(f, tickAt, 30);
  const bShown = b !== undefined && f >= bAt;
  const chip = [...chips].reverse().find((c) => f >= c.at);
  const border = st > 0 ? C.red : wr > 0 ? C.red : tickAt < BIG && f >= tickAt && !compact ? C.green : ghost ? C.line : C.line;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, transform: `scale(${s})`, opacity: op, transformOrigin: 'center' }}>
      <div style={{ position: 'absolute', inset: 0, borderRadius: 30 * (compact ? 0.8 : 1), background: st > 0 || wr > 0 ? 'rgba(255,240,240,1)' : ghost ? 'rgba(255,255,255,0.4)' : C.card, border: `${st > 0 || wr > 0 || (tickAt < BIG && f >= tickAt) ? 7 : 3}px ${ghost ? 'dashed' : 'solid'} ${border}`, boxShadow: wr > 0 ? `0 0 ${20 + 24 * wr}px rgba(239,67,67,${0.3 + 0.4 * wr})` : '0 8px 24px rgba(30,40,80,0.09)' }} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, opacity: 1 - 0.5 * st }}>
        <div style={{ position: 'absolute', left: 0, right: 0, top: compact ? 24 : 18 * k, textAlign: 'center', fontSize: (compact ? 64 : 76) * (compact ? 1 : k), fontWeight: 900, whiteSpace: 'nowrap' }}>
          ({a}, <span style={{ color: bShown ? C.ink : C.muted }}>{bShown ? b : '?'}</span>)
          {circleAt < BIG && ease(f, circleAt, 10) > 0 && (
            <span style={{ position: 'absolute', left: '50%', top: -4, marginLeft: -128, width: 256, height: 108, borderRadius: 54, border: `7px solid ${C.red}`, opacity: ease(f, circleAt, 10) }} />
          )}
        </div>
        {!compact && row && (
          <div style={{ position: 'absolute', left: 0, right: 0, top: 128 * k, textAlign: 'center', whiteSpace: 'nowrap', opacity: ease(f, rowAt, 10) }}>
            <Tex tex={row} size={48 * k * Math.min(1, w / 520)} />
          </div>
        )}
        {!compact && chip && (
          <div style={{ position: 'absolute', left: 0, right: 0, top: 212 * k, display: 'flex', justifyContent: 'center' }}>
            <div style={{ background: CHIP_COL[chip.kind], color: '#fff', borderRadius: 999, padding: '4px 28px', fontSize: 44 * Math.min(k, 1.2), fontWeight: 900, transform: `scale(${pop(f, chip.at, 30)})` }}>{chip.label}</div>
          </div>
        )}
      </div>
      {st > 0 && (
        <svg width={w} height={h} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
          <line x1={28} y1={28} x2={28 + (w - 56) * st} y2={28 + (h - 56) * st} stroke={C.red} strokeWidth={10} strokeLinecap="round" />
          <circle cx={w - 6} cy={6} r={32 * st} fill={C.red} />
          <path d={`M ${w - 18} -6 L ${w + 6} 18 M ${w + 6} -6 L ${w - 18} 18`} stroke="#fff" strokeWidth={7} strokeLinecap="round" opacity={st} />
        </svg>
      )}
      {tickAt < BIG && tk > 0 && !compact && st === 0 && wr === 0 && (
        <svg width={64} height={64} viewBox="0 0 54 54" style={{ position: 'absolute', right: -14, top: -16, transform: `scale(${tk})` }}>
          <circle cx={27} cy={27} r={27} fill={C.green} />
          <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
      {wr > 0 && (
        <div style={{ position: 'absolute', right: -22, top: -26, width: 72, height: 72, borderRadius: '50%', background: C.red, color: '#fff', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>?</div>
      )}
    </div>
  );
};

// ---------- the question card and choices ----------

const PromptCard: React.FC<{ x: number; y: number; w: number; size: number; n: string; g: string; m1: number; m2: number; start: number }> = ({ x, y, w, size, n, g, m1, m2, start }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 32, padding: '32px 44px', fontSize: size, fontWeight: 600, lineHeight: 1.5, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, start) }}>
      How many <Mark on={m1}>ordered pairs <span style={{ whiteSpace: 'nowrap' }}><Tex tex={T`(a, b)`} size={size - 2} /></span> of positive whole numbers have <span style={{ whiteSpace: 'nowrap' }}><Tex tex={T`a \times b = ${n}`} size={size - 2} /></span></Mark> and <Mark on={m2}>greatest common factor {g}</Mark>?
    </div>
  );
};

const CHOICES = ['1', '2', '3', '4', '6'];

const ChoiceRow: React.FC<{ x: number; y: number; scale: number; start: (i: number) => number; hi?: number; hiAt?: number }> = ({ x, y, scale, start, hi = -1, hiAt = BIG }) => {
  const f = useCurrentFrame();
  const g = ease(f, hiAt, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, transform: `scale(${scale})`, transformOrigin: '0 0' }}>
      {CHOICES.map((c, i) => {
        const on = i === hi ? g : 0;
        return (
          <div key={c} style={{ ...fadeUp(f, start(i), 10), background: on > 0 ? C.green : C.card, color: on > 0 ? '#fff' : C.ink, borderRadius: 18, padding: '12px 26px', fontSize: 44, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: on > 0 ? '#fff' : C.muted, fontSize: 32, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <PairCard h={340} x={600} y={250} w={720} k={1.5} start={4} a="60" b="60" bAt={4} row={T`60 \times 60 = 3600`} rowAt={cue(scene, 0, 55)} tickAt={cue(scene, 0, 88)} warnAt={cue(scene, 0, 120)} />
      <Text x={960} y={640} w={1200} size={46} weight={800} color={C.muted} align="center" style={fadeUp(f, cue(scene, 0, 118))}>
        a trap?
      </Text>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Text x={960} y={110} w={1200} size={50} weight={900} color={C.muted} align="center" style={fadeUp(f, 0)}>
        Today's question
      </Text>
      <PromptCard x={210} y={190} w={1500} size={56} n="3600" g="30" m1={cue(scene, 1, 8)} m2={cue(scene, 2, 5)} start={cue(scene, 0, 4)} />
      <ChoiceRow x={490} y={600} scale={1.45} start={(i) => 8 + i * 4} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const swap = pop(f, cue(scene, 2, 28), 30);
  const same = ease(f, cue(scene, 2, 112), 12);
  return (
    <>
      <div style={{ position: 'absolute', left: 230, top: 135, width: 1460, background: C.card, borderRadius: 30, padding: '20px 40px', boxShadow: '0 6px 20px rgba(30,40,80,0.07)', ...fadeUp(f, cue(scene, 0, 6)) }}>
        <div style={{ fontSize: 50, fontWeight: 900, color: C.primary }}>
          <Mark on={cue(scene, 0, 20)}>greatest common factor</Mark> <span style={{ color: C.muted, fontSize: 40 }}>(GCF)</span>
        </div>
        <div style={{ fontSize: 52, fontWeight: 700, marginTop: 6, opacity: ease(f, cue(scene, 0, 67), 12) }}>
          = the biggest number that goes into both <Tex tex="a" size={52} /> and <Tex tex="b" size={52} />
        </div>
      </div>
      <Pill x={230} y={420} color={C.primary} style={{ fontSize: 66, padding: '8px 40px', ...fadeUp(f, cue(scene, 1, 20)) }}>
        GCF = exactly 30
      </Pill>
      <Check x={900} y={410} start={cue(scene, 1, 26)}>30 goes into both</Check>
      <Check x={900} y={490} start={cue(scene, 1, 98)}>nothing bigger does</Check>
      {/* ordered: swap */}
      <div style={{ position: 'absolute', left: 280, top: 650, width: 360, height: 130, background: C.card, borderRadius: 26, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 8px 24px rgba(30,40,80,0.09)', transform: `scale(${pop(f, cue(scene, 2, 8), 30)})` }}>
        <Tex tex={T`(a,\ b)`} size={72} />
      </div>
      <div style={{ position: 'absolute', left: 640, top: 650, width: 140, textAlign: 'center', fontSize: 90, fontWeight: 900, color: C.violet, lineHeight: '130px', opacity: swap }}>⇄</div>
      <div style={{ position: 'absolute', left: 780, top: 650, width: 360, height: 130, background: C.card, borderRadius: 26, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 8px 24px rgba(30,40,80,0.09)', transform: `scale(${swap})` }}>
        <Tex tex={T`(b,\ a)`} size={72} />
      </div>
      <Text x={1200} y={668} w={600} size={48} weight={800} color={C.violet} style={{ opacity: swap }}>
        a new pair
      </Text>
      <Text x={1200} y={735} w={640} size={44} weight={700} color={C.muted} style={{ opacity: same }}>
        same pair if <Tex tex={T`a = b`} size={44} />
      </Text>
    </>
  );
};

const makePause: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <PromptCard x={100} y={150} w={1000} size={52} n="3600" g="30" m1={BIG} m2={BIG} start={4} />
      <ChoiceRow x={140} y={620} scale={1.2} start={() => 6} />
      <Countdown scene={scene} seconds={5} x={1500} y={490} tick={TICK} />
      <div style={{ opacity: 0 * f }} />
    </>
  );
};

const makePause2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <PromptCard x={100} y={170} w={1000} size={54} n="432" g="6" m1={BIG} m2={BIG} start={4} />
      <div style={{ position: 'absolute', left: 100, top: 590, fontSize: 60, fontWeight: 900, color: C.violet, ...fadeUp(f, 10) }}>Same idea. New numbers!</div>
      <Countdown scene={scene} seconds={5} x={1500} y={490} tick={TICK} />
    </>
  );
};

// ---------- Solution 1 ----------

const CX = [55, 509, 963, 1417];
const CW = 440;
const CY = 330;

const Sol1List: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = cue(scene, 1, 0);
  const L2 = cue(scene, 2, 0);
  const L3 = cue(scene, 3, 0);
  const ticks = [80, 109, 141, 163].map((fr) => cue(scene, 3, fr));
  const vals = [30, 60, 90, 120];
  const nx = (v: number) => 240 + (v / 120) * 1440;
  return (
    <>
      <Grp show={0} hide={L1 - 4}>
        <Check x={300} y={190} start={cue(scene, 0, 30)}>
          30 goes into <Tex tex="a" size={50} />
        </Check>
        <Check x={1050} y={190} start={cue(scene, 0, 100)}>
          30 goes into <Tex tex="b" size={50} />
        </Check>
        <Pill x={0} y={0} color={C.primary} style={{ left: 480, top: 340, fontSize: 56, ...fadeUp(f, cue(scene, 0, 170)) }}>
          both are multiples of 30
        </Pill>
      </Grp>
      <Grp show={L1 + 4} hide={L3 - 4}>
        <Text x={300} y={190} w={1400} size={56} weight={800} style={fadeUp(f, cue(scene, 1, 10))}>
          each one is at least 30
        </Text>
        <div style={{ position: 'absolute', left: 300, top: 300, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 22, fontSize: 56, fontWeight: 800, ...fadeUp(f, cue(scene, 1, 108)) }}>
          the other is at most <Tex tex={T`3600 \div 30`} size={60} />
        </div>
        <Ex x={300} y={450} tex={T`3600 \div 30 = 120`} size={84} color={C.primary} start={cue(scene, 2, 10)} />
        <Pill x={300} y={610} color={C.violet} style={{ fontSize: 50, ...fadeUp(f, cue(scene, 2, 70)) }}>
          multiples of 30, up to 120
        </Pill>
      </Grp>
      <Grp show={L3 + 2}>
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
          <line x1={nx(0)} y1={170} x2={nx(120)} y2={170} stroke={C.ink} strokeWidth={8} strokeLinecap="round" />
          {[0, 30, 60, 90, 120].map((v) => (
            <line key={v} x1={nx(v)} y1={150} x2={nx(v)} y2={190} stroke={C.ink} strokeWidth={6} />
          ))}
        </svg>
        <div style={{ position: 'absolute', left: nx(0) - 40, top: 196, width: 80, textAlign: 'center', fontSize: 48, fontWeight: 800, color: C.muted }}>0</div>
        {vals.map((v, i) => {
          const p = pop(f, ticks[i], 30);
          return (
            <div key={v}>
              <div style={{ position: 'absolute', left: nx(v) - 14, top: 156, width: 28, height: 28, borderRadius: '50%', background: C.primary, transform: `scale(${p})` }} />
              <div style={{ position: 'absolute', left: nx(v) - 80, top: 196, width: 160, textAlign: 'center', fontSize: 56, fontWeight: 900, color: C.primary, opacity: ease(f, ticks[i], 8) }}>{v}</div>
            </div>
          );
        })}
      </Grp>
      {vals.map((v, i) => (
        <PairCard w={CW} key={v} x={CX[i]} y={CY} start={cue(scene, 3, 196 + i * 3)} a={String(v)} />
      ))}
    </>
  );
};

const Sol1Check: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, fr: number) => cue(scene, i, fr);
  const L6 = scene.lines[6].from;
  const out = ease(f, L6, 12); // failed cards leave
  // survivors glide to the middle and up
  const mv = ease(f, L6 + 20, 36);
  const x1 = interpolate(mv, [0, 1], [CX[0], 500]);
  const x4 = interpolate(mv, [0, 1], [CX[3], 1020]);
  const y = interpolate(mv, [0, 1], [CY, 250]);
  const glow = ease(f, L6 + 60, 20);
  return (
    <>
      {/* card 1 */}
      <PairCard w={CW} x={x1} y={y} start={c(0, 9)} a="30" b="120" bAt={c(0, 50)} row={T`30 \times 120 = 3600`} rowAt={c(0, 70)} chips={[{ at: c(1, 125), label: 'GCF 30', kind: 'ok' }]} tickAt={c(1, 175)} />
      <Grp show={c(0, 117)} hide={L6}>
        <div style={{ position: 'absolute', left: CX[0], width: CW, top: 660, textAlign: 'center', fontSize: 42, fontWeight: 800, color: C.primary }}>both multiples of 30</div>
      </Grp>
      {/* card 2 */}
      <div style={{ opacity: 1 - out }}>
        <PairCard w={CW} x={CX[1]} y={CY} start={c(2, 9)} a="60" b="60" bAt={c(2, 52)} row={T`60 \times 60 = 3600`} rowAt={c(2, 84)} chips={[{ at: c(2, 140), label: 'GCF = ?', kind: 'ask' }, { at: c(3, 90), label: 'GCF 60', kind: 'bad' }]} strikeAt={c(3, 160)} />
        <Grp show={c(2, 84)} hide={c(3, 150)} to={0}>
          <div style={{ position: 'absolute', left: CX[1] + CW - 70, top: CY - 8, width: 64, height: 64 }}>
            <svg width={64} height={64} viewBox="0 0 54 54">
              <circle cx={27} cy={27} r={27} fill={C.green} />
              <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
        </Grp>
        {/* card 3 */}
        <PairCard w={CW} x={CX[2]} y={CY} start={c(4, 8)} a="90" b="40" bAt={c(4, 150)} row={T`3600 \div 90 = 40`} rowAt={c(4, 70)} strikeAt={c(4, 235)} />
        <Grp show={c(4, 178)}>
          <div style={{ position: 'absolute', left: CX[2] - 40, width: 520, top: 660, textAlign: 'center', fontSize: 42, fontWeight: 800, color: C.red }}>40 is not a multiple of 30</div>
        </Grp>
      </div>
      {/* card 4 */}
      <PairCard w={CW} x={x4} y={y} start={c(5, 8)} a="120" b="30" bAt={c(5, 72)} row={T`120 \times 30 = 3600`} rowAt={c(5, 85)} chips={[{ at: c(5, 178), label: 'GCF 30', kind: 'ok' }]} tickAt={c(5, 178)} />
      {/* flipped arrow */}
      <Grp show={c(5, 140)} hide={L6 + 10}>
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
          <path d={`M ${CX[3] + 220} ${CY - 30} C ${CX[3] + 220} 190, ${CX[0] + 220} 190, ${CX[0] + 220} ${CY - 30}`} stroke={C.violet} strokeWidth={8} fill="none" strokeLinecap="round" strokeDasharray="6 16" />
          <path d={`M ${CX[0] + 190} ${CY - 66} L ${CX[0] + 220} ${CY - 24} L ${CX[0] + 250} ${CY - 66}`} stroke={C.violet} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <div style={{ position: 'absolute', left: 700, width: 520, top: 110, textAlign: 'center', fontSize: 50, fontWeight: 900, color: C.violet }}>flipped</div>
      </Grp>
      {/* answer */}
      {glow > 0 && (
        <div style={{ position: 'absolute', left: 500 - 14, top: 250 - 14, width: CW + 28, height: 328, borderRadius: 40, boxShadow: `0 0 ${50 * glow}px rgba(33,196,93,${0.55 * glow})`, pointerEvents: 'none' }} />
      )}
      {glow > 0 && (
        <div style={{ position: 'absolute', left: 1020 - 14, top: 250 - 14, width: CW + 28, height: 328, borderRadius: 40, boxShadow: `0 0 ${50 * glow}px rgba(33,196,93,${0.55 * glow})`, pointerEvents: 'none' }} />
      )}
      <Grp show={c(6, 101)}>
        <Pill x={0} y={0} color={C.green} style={{ left: 760, top: 600, fontSize: 64, padding: '10px 50px' }}>
          2 pairs
        </Pill>
      </Grp>
      <ChoiceRow x={470} y={740} scale={1.2} start={(i) => c(6, 68 + i * 4)} hi={1} hiAt={c(6, 143)} />
      <Answer x={1700} y={500} value="B" start={c(6, 143)} chime={CHIME} />
    </>
  );
};

// ---------- Solution 2 ----------

const Sol2Split: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, fr: number) => cue(scene, i, fr);
  const L2 = c(2, 0);
  const L3 = c(3, 0);
  const merge = ease(f, c(1, 190), 22);
  const e1 = c(1, 12);
  return (
    <>
      <Grp show={0} hide={L2 - 2}>
        <Ex x={200} y={150} tex={T`a = 30 \times x`} size={76} start={c(0, 65)} />
        <Ex x={200} y={250} tex={T`b = 30 \times y`} size={76} start={c(0, 147)} />
        <Tile x={1000} y={152} color={C.primary} label="30" start={c(0, 100)} />
        <Tile x={1166} y={152} color={C.violet} label="x" start={c(0, 112)} />
        <Tile x={1000} y={252} color={C.primary} label="30" start={c(0, 180)} />
        <Tile x={1166} y={252} color={C.violet} label="y" start={c(0, 192)} />
        <Ex x={200} y={400} tex={T`a \times b = 30 \times 30 \times x \times y`} size={64} start={e1} />
        <Ex x={200} y={500} tex={T`= 900 \times xy`} size={72} color={C.primary} start={c(1, 177)} />
        {/* tiles: 30 30 x y  ->  900 | xy */}
        {merge < 1 && (
          <>
            <Tile x={1240 + 14 * merge} y={402} w={110} h={86} color={C.primary} label="30" start={e1 + 4} size={50} op={1 - merge} />
            <Tile x={1364 - 14 * merge} y={402} w={110} h={86} color={C.primary} label="30" start={e1 + 8} size={50} op={1 - merge} />
            <Tile x={1488 + 8 * merge} y={402} w={110} h={86} color={C.violet} label="x" start={e1 + 12} size={50} op={1 - merge} />
            <Tile x={1612 - 8 * merge} y={402} w={110} h={86} color={C.violet} label="y" start={e1 + 16} size={50} op={1 - merge} />
          </>
        )}
        {merge > 0 && <Tile x={1240} y={402} w={236} h={86} color={C.primary} label="900" start={c(1, 205)} size={54} />}
        {merge > 0 && <Tile x={1500} y={402} w={220} h={86} color={C.violet} label="xy" start={c(1, 207)} size={54} />}
      </Grp>
      <Grp show={L2 + 2}>
        <Ex x={200} y={150} tex={T`900 \times xy = 3600`} size={80} start={c(2, 14)} />
        <Grp show={c(2, 150)} hide={c(2, 222)}><Ex x={200} y={260} tex={T`xy = 3600 \div 900`} size={80} start={c(2, 157)} /></Grp>
        <Grp show={c(2, 222)}><Ex x={200} y={260} tex={T`xy = 3600 \div 900 = 4`} size={80} color={C.primary} start={c(2, 224)} /></Grp>
      </Grp>
      <Grp show={L3 + 4}>
        <Pill x={0} y={0} color={C.violet} style={{ left: 200, top: 430, fontSize: 56, ...fadeUp(f, c(3, 12)) }}>
          <Tex tex="x" size={56} color="#fff" /> and <Tex tex="y" size={56} color="#fff" /> share no factor bigger than 1
        </Pill>
      </Grp>
      <Grp show={c(4, 4)} hide={c(4, 106)}>
        <Tile x={200} y={590} color={C.primary} label="30" start={c(4, 8)} w={150} />
        <Tile x={364} y={590} color={C.violet} label="2" start={c(4, 40)} w={150} />
        <Tile x={200} y={700} color={C.primary} label="30" start={c(4, 10)} w={150} />
        <Tile x={364} y={700} color={C.violet} label="2" start={c(4, 44)} w={150} />
      </Grp>
      <Grp show={c(4, 100)}>
        <Tile x={200} y={590} color={C.primary} label="60" start={c(4, 108)} w={314} />
        <Tile x={200} y={700} color={C.primary} label="60" start={c(4, 110)} w={314} />
        <Text x={800} y={600} w={900} size={56} weight={800} style={{ opacity: ease(f, c(4, 144), 10) }}>
          60 goes into both <Tex tex="a" size={56} /> and <Tex tex="b" size={56} />
        </Text>
        <Pill x={0} y={0} color={C.red} style={{ left: 800, top: 700, fontSize: 56, ...fadeUp(f, c(4, 210)) }}>
          GCF too big ✗
        </Pill>
      </Grp>
    </>
  );
};

const Sol2Pairs: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, fr: number) => cue(scene, i, fr);
  return (
    <>
      <Text x={960} y={120} w={1000} size={56} weight={900} color={C.muted} align="center" style={fadeUp(f, c(0, 8))}>
        <Tex tex={T`x \times y = 4`} size={60} color={C.muted} />
      </Text>
      <MathChip x={300} y={220} w={300} tex={T`1 \times 4`} start={c(0, 40)} goodAt={c(2, 42)} />
      <MathChip x={810} y={220} w={300} tex={T`2 \times 2`} start={c(0, 92)} strikeAt={c(1, 70)} />
      <MathChip x={1320} y={220} w={300} tex={T`4 \times 1`} start={c(0, 136)} goodAt={c(2, 42)} />
      <Grp show={c(1, 90)}>
        <div style={{ position: 'absolute', left: 710, width: 500, top: 340, textAlign: 'center', fontSize: 50, fontWeight: 900, color: C.red }}>share a 2</div>
      </Grp>
      <Grp show={c(1, 128)} hide={c(2, 10)}>
        <div style={{ position: 'absolute', left: 560, width: 800, top: 430, textAlign: 'center', whiteSpace: 'nowrap' }}>
          <Tex tex={T`30 \times 2 = 60 \;\to\; (60, 60)`} size={62} color={C.red} />
        </div>
      </Grp>
      <Ex x={200} y={470} tex={T`(30 \times 1,\ 30 \times 4) = (30,\ 120)`} size={62} start={c(2, 125)} />
      <Ex x={200} y={570} tex={T`(30 \times 4,\ 30 \times 1) = (120,\ 30)`} size={62} start={c(2, 236)} />
      <Grp show={c(3, 12)}>
        <Pill x={0} y={0} color={C.green} style={{ left: 200, top: 690, fontSize: 52 }}>
          same 2 pairs as Solution 1
        </Pill>
      </Grp>
      <Grp show={c(3, 80)}>
        <Pill x={0} y={0} color={C.violet} style={{ left: 1000, top: 690, fontSize: 52 }}>
          huge product? use this
        </Pill>
      </Grp>
    </>
  );
};

// ---------- traps ----------

const TrapHead: React.FC<{ letter: string; value: string; start: number }> = ({ letter, value, start }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 140, top: 150, width: 380, height: 210, background: C.card, borderRadius: 32, border: `6px solid ${C.red}`, boxShadow: '0 8px 24px rgba(239,67,67,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 22, ...fadeUp(f, start) }}>
      <span style={{ fontSize: 56, fontWeight: 800, color: C.muted }}>{letter}</span>
      <span style={{ fontSize: 130, fontWeight: 900, color: C.red }}>{value}</span>
    </div>
  );
};

const TRX = [600, 970, 1340];

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, fr: number) => cue(scene, i, fr);
  const bounds = [0, 1, 2, 3, 4, 5].map((i) => c(i, 0));
  const win = (i: number, extra = 0) => ({ show: bounds[i] + 2, hide: (bounds[i + 1] ?? scene.frames) - 4 + extra });
  // L3-L4 share the E card
  const e34 = { show: bounds[3] + 2, hide: bounds[5] - 4 };
  const flip = ease(f, c(4, 14), 22); // flipped row slides onto its twins
  const flipY = interpolate(flip, [0, 1], [400, 190]);
  const flash = (i: number) => {
    const t = f - (c(4, 36) + i * 5);
    return t > 0 && t < 14 ? 1 - t / 14 : 0;
  };
  return (
    <>
      {/* L0: C 3 */}
      <Grp {...win(0)}>
        <TrapHead letter="C" value="3" start={c(0, 6)} />
        <PairCard compact x={TRX[0]} y={190} w={340} start={c(0, 60)} a="30" b="120" />
        <PairCard compact x={TRX[1]} y={190} w={340} start={c(0, 80)} a="60" b="60" circleAt={c(0, 100)} />
        <PairCard compact x={TRX[2]} y={190} w={340} start={c(0, 100)} a="120" b="30" />
        <div style={{ position: 'absolute', left: TRX[1], top: 360, width: 340, textAlign: 'center' }}>
          <div style={{ display: 'inline-block', background: C.red, color: '#fff', borderRadius: 999, padding: '6px 30px', fontSize: 52, fontWeight: 900, ...fadeUp(f, c(0, 140)) }}>GCF 60</div>
        </div>
      </Grp>
      {/* L1: A 1 */}
      <Grp {...win(1)}>
        <TrapHead letter="A" value="1" start={c(1, 6)} />
        <PairCard compact x={TRX[0]} y={190} w={340} start={c(1, 64)} a="30" b="120" />
        <PairCard compact ghost x={TRX[1]} y={190} w={340} start={c(1, 100)} a="120" b="30" op={0.8} />
        <Text x={TRX[1] - 60} y={350} w={460} size={50} weight={900} color={C.red} align="center" style={fadeUp(f, c(1, 150))}>
          order matters
        </Text>
      </Grp>
      {/* L2: D 4 */}
      <Grp {...win(2)}>
        <TrapHead letter="D" value="4" start={c(2, 8)} />
        {[30, 60, 90, 120].map((v, i) => {
          const at0 = c(2, 118 + i * 14);
          const p = pop(f, at0, 30);
          return (
            <div key={v}>
              <div style={{ position: 'absolute', left: 600 + i * 270, top: 170, width: 240, textAlign: 'center', fontSize: 64, fontWeight: 900, color: C.violet, opacity: ease(f, at0, 8) }}>{i + 1}</div>
              <div style={{ position: 'absolute', left: 600 + i * 270, top: 260, width: 240, height: 110, borderRadius: 26, background: C.card, border: `4px solid ${C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 66, fontWeight: 900, transform: `scale(${p})`, boxShadow: '0 6px 18px rgba(30,40,80,0.08)' }}>
                {v}
              </div>
            </div>
          );
        })}
        <Text x={600} y={410} w={1000} size={52} weight={900} color={C.red} style={fadeUp(f, c(2, 170))}>
          counted all 4, no check
        </Text>
      </Grp>
      {/* L3-L4: E 6 */}
      <Grp {...e34}>
        <TrapHead letter="E" value="6" start={c(3, 6)} />
        {[['30', '120'], ['60', '60'], ['120', '30']].map(([a, b], i) => (
          <PairCard key={a} compact x={TRX[i]} y={190} w={340} start={c(3, 62 + i * 14)} a={a} b={b} />
        ))}
        {[['120', '30'], ['60', '60'], ['30', '120']].map(([a, b], i) => (
          <div key={a} style={{ position: 'absolute', left: 0, top: 0 }}>
            <PairCard compact x={TRX[2 - i]} y={flipY} w={340} start={c(3, 170 + i * 8)} a={a} b={b} op={0.95} />
            {flash(i) > 0 && <div style={{ position: 'absolute', left: TRX[2 - i] - 12, top: 178, width: 364, height: 154, borderRadius: 36, border: `8px solid ${C.red}`, opacity: flash(i) }} />}
          </div>
        ))}
        <Ex x={140} y={420} tex={T`3 \times 2 = 6`} size={72} start={c(3, 200)} />
        <Grp show={c(4, 118)}>
          <div style={{ position: 'absolute', left: 620, width: 700, top: 400, textAlign: 'center' }}>
            <div style={{ display: 'inline-block', background: C.red, color: '#fff', borderRadius: 999, padding: '8px 40px', fontSize: 58, fontWeight: 900 }}>counted twice</div>
          </div>
        </Grp>
        {ease(f, c(4, 148), 12) > 0 && (
          <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
            <line x1={120} y1={520} x2={120 + 400 * ease(f, c(4, 148), 12)} y2={520 - 90 * ease(f, c(4, 148), 12)} stroke={C.red} strokeWidth={10} strokeLinecap="round" />
          </svg>
        )}
      </Grp>
      {/* L5: habit */}
      <Grp {...win(5, 0)} hide={BIG}>
        <div style={{ position: 'absolute', left: 230, top: 150, width: 1460, background: C.card, borderRadius: 34, border: `5px solid ${C.violet}`, padding: '30px 50px', fontSize: 56, fontWeight: 800, lineHeight: 1.4, boxShadow: '0 8px 30px rgba(30,40,80,0.08)', ...fadeUp(f, c(5, 10)) }}>
          A common factor isn't always the <span style={{ color: C.violet }}>GREATEST</span> one. Check nothing bigger fits.
        </div>
        <PairCard compact x={300} y={450} w={340} start={c(5, 130)} a="60" b="60" />
        <Check x={700} y={440} start={c(5, 142)}>30 goes in</Check>
        <Text x={700} y={535} w={900} size={48} weight={900} color={C.red} style={fadeUp(f, c(5, 168))}>
          but 60 does too!
        </Text>
      </Grp>
    </>
  );
};

// ---------- variant ----------

const Variant: SceneComponent = ({ scene }) => (
  <PromptCard x={210} y={210} w={1500} size={60} n="432" g="6" m1={cue(scene, 0, 40)} m2={cue(scene, 1, 6)} start={cue(scene, 0, 6)} />
);

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, fr: number) => cue(scene, i, fr);
  const L2 = c(2, 0);
  const pill = pop(f, c(5, 92), 30);
  return (
    <>
      <Grp show={0} hide={L2 - 2}>
        <Ex x={200} y={150} tex={T`a = 6 \times x`} size={76} start={c(0, 12)} />
        <Ex x={200} y={250} tex={T`b = 6 \times y`} size={76} start={c(0, 68)} />
        <Tile x={1000} y={152} color={C.primary} label="6" start={c(0, 40)} />
        <Tile x={1166} y={152} color={C.violet} label="x" start={c(0, 52)} />
        <Tile x={1000} y={252} color={C.primary} label="6" start={c(0, 95)} />
        <Tile x={1166} y={252} color={C.violet} label="y" start={c(0, 107)} />
        <Ex x={200} y={380} tex={T`6 \times 6 = 36`} size={72} start={c(0, 168)} color={C.primary} />
        <Ex x={200} y={500} tex={T`36 \times xy = 432`} size={72} start={c(1, 10)} />
        <Grp show={c(1, 128)} hide={c(1, 213)}><Ex x={200} y={610} tex={T`xy = 432 \div 36`} size={72} start={c(1, 135)} /></Grp>
        <Grp show={c(1, 213)}><Ex x={200} y={610} tex={T`xy = 432 \div 36 = 12`} size={72} color={C.primary} start={c(1, 215)} /></Grp>
      </Grp>
      <Grp show={L2 + 2}>
        <Ex x={0} y={130} center tex={T`xy = 12`} size={76} color={C.primary} start={L2 + 4} />
        <MathChip x={360} y={250} w={320} tex={T`1 \times 12`} start={c(2, 10)} goodAt={c(4, 48)} />
        <MathChip x={800} y={250} w={320} tex={T`2 \times 6`} start={c(2, 90)} strikeAt={c(3, 50)} />
        <MathChip x={1240} y={250} w={320} tex={T`3 \times 4`} start={c(2, 133)} goodAt={c(4, 165)} />
        <MathChip x={360} y={368} w={320} tex={T`12 \times 1`} start={c(2, 172)} size={56} op={0.5} goodAt={c(5, 15)} />
        <MathChip x={800} y={368} w={320} tex={T`6 \times 2`} start={c(2, 176)} size={56} op={0.5} strikeAt={c(3, 118)} />
        <MathChip x={1240} y={368} w={320} tex={T`4 \times 3`} start={c(2, 180)} size={56} op={0.5} goodAt={c(5, 40)} />
        <Grp show={c(3, 30)}>
          <div style={{ position: 'absolute', left: 700, width: 520, top: 480, textAlign: 'center', fontSize: 50, fontWeight: 900, color: C.red }}>share a 2</div>
        </Grp>
        <Ex x={200} y={545} tex={T`1 \times 12 \to (6 \times 1,\ 6 \times 12) = (6,\ 72)`} size={54} start={c(4, 48)} />
        <Ex x={200} y={625} tex={T`3 \times 4 \to (6 \times 3,\ 6 \times 4) = (18,\ 24)`} size={54} start={c(4, 165)} />
        <Ex x={1330} y={545} tex={T`(72,\ 6)`} size={54} start={c(5, 15)} color={C.violet} />
        <Ex x={1330} y={625} tex={T`(24,\ 18)`} size={54} start={c(5, 40)} color={C.violet} />
      </Grp>
      {pill > 0 && (
        <div style={{ position: 'absolute', left: 960 - 230, top: 722, width: 460, height: 104, borderRadius: 52, background: C.green, color: '#fff', fontSize: 74, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pill})`, boxShadow: '0 12px 30px rgba(33,196,93,0.35)' }}>
          4 pairs
        </div>
      )}
      <Sequence from={c(5, 119)} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
    </>
  );
};

// ---------- recap ----------

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, fr: number) => cue(scene, i, fr);
  return (
    <>
      <Grp show={0} hide={c(3, 8)}>
        <Text x={960} y={120} w={1400} size={64} weight={900} align="center" style={fadeUp(f, c(0, 45))}>
          number = <span style={{ color: C.primary }}>GCF</span> × <span style={{ color: C.violet }}>partner</span>
        </Text>
        <Tile x={560} y={260} w={260} color={C.primary} label="GCF" start={c(0, 80)} />
        <Tile x={836} y={260} w={260} color={C.violet} label="x" start={c(0, 100)} />
        <Tile x={560} y={370} w={260} color={C.primary} label="GCF" start={c(0, 115)} />
        <Tile x={836} y={370} w={260} color={C.violet} label="y" start={c(0, 135)} />
        <Ex x={0} y={520} center tex={T`x \times y = \text{product} \div \text{GCF} \div \text{GCF}`} size={64} start={c(1, 10)} />
        <Pill x={0} y={0} color={C.violet} style={{ left: 360, top: 660, fontSize: 52, ...fadeUp(f, c(2, 7)) }}>
          <Tex tex="x" size={52} color="#fff" /> and <Tex tex="y" size={52} color="#fff" /> share no factor bigger than 1
        </Pill>
      </Grp>
      <Confetti x={960} y={380} start={c(3, 14)} seed={7} />
      <SignOff start={c(3, 10)} text="Happy factoring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause,
  'sol1-list': Sol1List,
  'sol1-check': Sol1Check,
  'sol2-split': Sol2Split,
  'sol2-pairs': Sol2Pairs,
  traps: Traps,
  variant: Variant,
  try2: makePause2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

void clamp;
void range;
void at;

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the trap pair 60 x 60 with a "GCF = 30?" question, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Why Not', <span style={{ color: C.red }}>60 × 60?</span>]}>
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22 }}>
      <div style={{ position: 'relative', background: C.card, borderRadius: 40, padding: '26px 40px', boxShadow: '0 8px 30px rgba(30,40,80,0.10)', textAlign: 'center', border: `6px solid ${C.green}` }}>
        <div style={{ fontSize: 120, fontWeight: 900, whiteSpace: 'nowrap' }}>(60, 60)</div>
        <div><Tex tex={T`60 \times 60 = 3600`} size={66} /></div>
        <svg width={78} height={78} viewBox="0 0 54 54" style={{ position: 'absolute', right: -26, top: -30 }}>
          <circle cx={27} cy={27} r={27} fill={C.green} />
          <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
      <div style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '8px 46px', fontSize: 78, fontWeight: 900 }}>
        GCF = 30 <span style={{ color: '#fff' }}>?</span>
      </div>
    </div>
  </ThumbFrame>
);
