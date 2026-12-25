import { Audio, Sequence, staticFile, useCurrentFrame, interpolate } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { Answer, Check, Confetti, Mark, Pill, Text } from '../../lib/ui';
import { SignOff } from '../../lib/Brand';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-gcf-six-lcm-360';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const BIG = 1e9;

// ---------- word timing ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
/** Scene-relative frame of a spoken phrase in line i (words.json); throws if the phrase is not there. */
const wf = (s: Scene, i: number, phrase: string, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k][1];
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
const from = (s: Scene, i: number) => s.lines[i].from;
/** Just after the last spoken word of line i (answer chimes). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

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
      {label === 'x' || label === 'y' || label === 'xy' ? <Tex tex={label} size={size + 10} color="#fff" /> : label}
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
  aAt?: number;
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
}> = ({ h: hOver, x, y, w = 400, k = 1, start, a, aAt = 0, b, bAt = 0, row, rowAt = 0, chips = [], tickAt = BIG, strikeAt = BIG, warnAt = BIG, compact = false, ghost = false, op = 1, circleAt = BIG }) => {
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
          (<span style={{ color: f >= aAt ? C.ink : C.muted }}>{f >= aAt ? a : '?'}</span>, <span style={{ color: bShown ? C.ink : C.muted }}>{bShown ? b : '?'}</span>)
          {circleAt < BIG && ease(f, circleAt, 10) > 0 && (
            <span style={{ position: 'absolute', left: '50%', top: -4, marginLeft: -128, width: 256, height: 108, borderRadius: 54, border: `7px solid ${C.red}`, opacity: ease(f, circleAt, 10) }} />
          )}
        </div>
        {!compact && row && (
          <div style={{ position: 'absolute', left: 0, right: 0, top: 116 * k, textAlign: 'center', whiteSpace: 'nowrap', opacity: ease(f, rowAt, 10) }}>
            <Tex tex={row} size={56 * k} />
          </div>
        )}
        {!compact && chip && (
          <div style={{ position: 'absolute', left: 0, right: 0, top: 214 * k, display: 'flex', justifyContent: 'center' }}>
            <div style={{ background: CHIP_COL[chip.kind], color: '#fff', borderRadius: 999, padding: '4px 28px', fontSize: 48 * Math.min(k, 1.2), fontWeight: 900, transform: `scale(${pop(f, chip.at, 30)})` }}>{chip.label}</div>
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

const PromptCard: React.FC<{ x: number; y: number; w: number; size: number; variant?: boolean; br?: boolean; m1: number; m2: number; m3: number; start: number }> = ({ x, y, w, size, variant, br, m1, m2, m3, start }) => {
  const f = useCurrentFrame();
  const [lim, g, l] = variant ? ['150', '5', '420'] : ['100', '6', '360'];
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 32, padding: '32px 44px', fontSize: size, fontWeight: 600, lineHeight: 1.5, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, start) }}>
      How many <Mark on={m1}>ordered pairs {variant ? '' : <span style={{ whiteSpace: 'nowrap' }}><Tex tex={T`(a, b)`} size={size - 2} /> </span>}of positive whole numbers{br ? <br /> : ' '}less than {lim}</Mark> have <Mark on={m2}>greatest common factor {g}</Mark>{br ? <br /> : ' '}and <Mark on={m3}>least common multiple {l}</Mark>?
    </div>
  );
};

const CHOICES = ['2', '4', '6', '8', '12'];

const ChoiceRow: React.FC<{ x: number; y: number; scale: number; start: (i: number) => number; hi?: number; hiAt?: number; pulse?: number[] }> = ({ x, y, scale, start, hi = -1, hiAt = BIG, pulse }) => {
  const f = useCurrentFrame();
  const g = ease(f, hiAt, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, transform: `scale(${scale})`, transformOrigin: '0 0' }}>
      {CHOICES.map((c, i) => {
        const on = i === hi ? g : 0;
        const t = pulse ? f - pulse[i] : -1;
        const p = t >= 0 && t < 18 ? 1 + 0.14 * Math.sin((t / 18) * Math.PI) : 1;
        return (
          <div key={c} style={{ ...fadeUp(f, start(i), 10), scale: String(p), background: on > 0 ? C.green : C.card, color: on > 0 ? '#fff' : C.ink, borderRadius: 18, padding: '12px 26px', fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: on > 0 ? '#fff' : C.muted, fontSize: 48, marginRight: 14 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

/** The "limit" bar the two numbers must stay under. */
const LimitBar: React.FC<{ x: number; y: number; w: number; start: number; label?: string }> = ({ x, y, w, start, label = 'less than 100' }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 14);
  return (
    <div style={{ opacity: p }}>
      <div style={{ position: 'absolute', left: x, top: y, width: w * p, height: 14, borderRadius: 7, background: C.red }} />
      <div style={{ position: 'absolute', left: x, width: w, top: y - 78, textAlign: 'center', fontSize: 56, fontWeight: 900, color: C.red }}>{label}</div>
    </div>
  );
};

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const slide = ease(f, 4, 30);
  const q = (x: number) => (
    <div style={{ position: 'absolute', left: x, top: 380, width: 340, height: 260, borderRadius: 40, background: C.card, border: `4px solid ${C.line}`, boxShadow: '0 10px 30px rgba(30,40,80,0.10)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 180, fontWeight: 900, color: C.primary }}>?</div>
  );
  return (
    <>
      <LimitBar x={460} y={300} w={1000} start={wf(scene, 0, 'under')} />
      <div style={{ transform: `translateX(${-500 * (1 - slide)}px)`, opacity: slide }}>{q(560)}</div>
      <div style={{ transform: `translateX(${500 * (1 - slide)}px)`, opacity: slide }}>{q(1020)}</div>
      <Text x={960} y={710} w={1200} size={60} weight={900} color={C.violet} align="center" style={fadeUp(f, wf(scene, 0, 'how many'))}>
        how many pairs?
      </Text>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pulse = [wf(scene, 3, 'two'), wf(scene, 3, 'four'), wf(scene, 3, 'six'), wf(scene, 3, 'eight'), wf(scene, 3, 'twelve')];
  return (
    <>
      <Text x={960} y={120} w={1200} size={50} weight={900} color={C.muted} align="center" style={fadeUp(f, 0)}>
        Today's question
      </Text>
      <PromptCard br x={130} y={200} w={1660} size={56} m1={wf(scene, 1, 'ordered')} m2={wf(scene, 2, 'greatest')} m3={wf(scene, 2, 'least')} start={4} />
      <ChoiceRow x={467} y={640} scale={1.3} start={(i) => 8 + i * 4} pulse={pulse} />
    </>
  );
};

const DefCard: React.FC<{ y: number; color: string; term: string; short: string; def: React.ReactNode; start: number; mark: number; defAt: number }> = ({ y, color, term, short, def, start, mark, defAt }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 180, top: y, width: 1480, background: C.card, borderRadius: 30, padding: '18px 40px', boxShadow: '0 6px 20px rgba(30,40,80,0.07)', ...fadeUp(f, start) }}>
      <div style={{ fontSize: 50, fontWeight: 900, color }}>
        <Mark on={mark}>{term}</Mark> <span style={{ color: C.muted, fontSize: 48 }}>({short})</span>
      </div>
      <div style={{ fontSize: 48, fontWeight: 700, marginTop: 4, whiteSpace: 'nowrap', opacity: ease(f, defAt, 12) }}>{def}</div>
    </div>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const swap = pop(f, wf(scene, 2, 'gives'), 30);
  const same = ease(f, wf(scene, 2, 'unless'), 12);
  const box: React.CSSProperties = { position: 'absolute', top: 640, width: 360, height: 130, background: C.card, borderRadius: 26, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 8px 24px rgba(30,40,80,0.09)' };
  return (
    <>
      <DefCard y={130} color={C.primary} term="greatest common factor" short="GCF" start={6} mark={wf(scene, 0, 'greatest')} defAt={wf(scene, 0, 'biggest')} def={<>= the biggest number that goes into both <Tex tex="a" size={48} /> and <Tex tex="b" size={48} /></>} />
      <DefCard y={370} color={C.violet} term="least common multiple" short="LCM" start={from(scene, 1)} mark={wf(scene, 1, 'least')} defAt={wf(scene, 1, 'smallest')} def={<>= the smallest positive number that <Tex tex="a" size={48} /> and <Tex tex="b" size={48} /> both go into</>} />
      <div style={{ ...box, left: 240, transform: `scale(${pop(f, wf(scene, 2, 'ordered'), 30)})` }}>
        <Tex tex={T`(a,\ b)`} size={72} />
      </div>
      <div style={{ position: 'absolute', left: 600, top: 640, width: 140, textAlign: 'center', fontSize: 90, fontWeight: 900, color: C.violet, lineHeight: '130px', opacity: swap }}>⇄</div>
      <div style={{ ...box, left: 740, transform: `scale(${swap})` }}>
        <Tex tex={T`(b,\ a)`} size={72} />
      </div>
      <Text x={1160} y={650} w={600} size={52} weight={800} color={C.violet} style={{ opacity: swap }}>
        a new pair
      </Text>
      <Text x={1160} y={722} w={700} size={48} weight={700} color={C.muted} style={{ opacity: same }}>
        same pair if <Tex tex={T`a = b`} size={48} />
      </Text>
    </>
  );
};

const makePause: SceneComponent = ({ scene }) => (
  <>
    <PromptCard x={100} y={140} w={1100} size={52} m1={BIG} m2={BIG} m3={BIG} start={4} />
    <ChoiceRow x={100} y={680} scale={1.1} start={() => 6} />
    <Countdown scene={scene} seconds={5} x={1550} y={490} tick={TICK} />
  </>
);

const makePause2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <PromptCard x={100} y={170} w={1100} size={54} variant m1={BIG} m2={BIG} m3={BIG} start={4} />
      <div style={{ position: 'absolute', left: 100, top: 660, fontSize: 60, fontWeight: 900, color: C.violet, ...fadeUp(f, 10) }}>Same idea. New numbers!</div>
      <Countdown scene={scene} seconds={5} x={1550} y={490} tick={TICK} />
    </>
  );
};

// ---------- Solution 1 ----------

const Sol1Split: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = from(scene, 2);
  const L3 = from(scene, 3);
  const merge = ease(f, wf(scene, 2, 'twelve'), 18);
  return (
    <>
      <Grp show={0} hide={L3 - 6}>
        <Ex x={200} y={140} tex={T`a = 6 \times x`} size={76} start={wf(scene, 0, 'write')} />
        <Ex x={200} y={260} tex={T`b = 6 \times y`} size={76} start={wf(scene, 0, 'and b')} />
        <Tile x={760} y={142} color={C.primary} label="6" start={wf(scene, 0, 'six', 1)} />
        <Tile x={926} y={142} color={C.violet} label="x" start={wf(scene, 0, 'x')} />
        <Tile x={760} y={262} color={C.primary} label="6" start={wf(scene, 0, 'six', 2)} />
        <Tile x={926} y={262} color={C.violet} label="y" start={wf(scene, 0, 'y')} />
        <Pill x={0} y={0} color={C.violet} style={{ left: 200, top: 395, fontSize: 56, ...fadeUp(f, wf(scene, 1, "can't")) }}>
          <Tex tex="x" size={56} color="#fff" /> and <Tex tex="y" size={56} color="#fff" /> share no factor bigger than 1
        </Pill>
      </Grp>
      <Grp show={L2 + 2} hide={L3 - 6}>
        {[540, 660].map((y) => (
          <div key={y}>
            {merge < 1 && (
              <>
                <Tile x={200} y={y} color={C.primary} label="6" start={wf(scene, 2, 'had')} op={1 - merge} />
                <Tile x={366} y={y} color={C.violet} label="2" start={wf(scene, 2, 'two')} op={1 - merge} />
              </>
            )}
            {merge > 0 && <Tile x={200} y={y} w={316} color={C.primary} label="12" start={wf(scene, 2, 'twelve')} op={merge} />}
          </div>
        ))}
        <Text x={620} y={562} w={1200} size={56} weight={800} style={{ opacity: ease(f, wf(scene, 2, 'would'), 10) }}>
          12 goes into both <Tex tex="a" size={56} /> and <Tex tex="b" size={56} />
        </Text>
        <Pill x={0} y={0} color={C.red} style={{ left: 620, top: 670, fontSize: 56, ...fadeUp(f, wf(scene, 2, 'too')) }}>
          GCF too big ✗
        </Pill>
      </Grp>
      <Grp show={L3 + 2}>
        <Text x={200} y={145} w={1000} size={56} weight={900} color={C.muted} style={fadeUp(f, wf(scene, 3, 'least'))}>
          the LCM needs
        </Text>
        <Tile x={200} y={240} w={220} h={120} size={72} color={C.primary} label="6" start={wf(scene, 3, 'six')} />
        <Tile x={436} y={240} w={300} h={120} size={72} color={C.violet} label="x" start={wf(scene, 3, 'x')} />
        <Tile x={752} y={240} w={300} h={120} size={72} color={C.violet} label="y" start={wf(scene, 3, 'y')} />
        <Ex x={200} y={400} tex={T`\text{LCM} = 6 \times x \times y`} size={80} start={wf(scene, 4, 'six')} />
        <Ex x={200} y={540} tex={T`6 \times xy = 360`} size={80} start={wf(scene, 5, 'equals')} />
        <Grp show={wf(scene, 5, 'divide')} hide={wf(scene, 5, 'sixty', 1)}>
          <Ex x={200} y={680} tex={T`xy = 360 \div 6`} size={80} start={wf(scene, 5, 'divide')} />
        </Grp>
        <Grp show={wf(scene, 5, 'sixty', 1)}>
          <Ex x={200} y={680} tex={T`xy = 360 \div 6 = 60`} size={80} color={C.primary} start={wf(scene, 5, 'sixty', 1) - 4} />
        </Grp>
      </Grp>
    </>
  );
};

const SX = [60, 510, 960, 1410];
const SW = 430;

const Sol1Pairs: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, p: string, nth = 0) => wf(scene, i, p, nth);
  const L5 = from(scene, 5);
  const out = ease(f, L5, 12);
  const mv = ease(f, L5 + 6, 30);
  const x3 = interpolate(mv, [0, 1], [SX[2], 500]);
  const x4 = interpolate(mv, [0, 1], [SX[3], 990]);
  const y = interpolate(mv, [0, 1], [330, 140]);
  const chips: [string, number][] = [
    [T`1 \times 60`, c(0, 'one')],
    [T`2 \times 30`, c(0, 'two')],
    [T`3 \times 20`, c(0, 'three')],
    [T`4 \times 15`, c(0, 'four')],
    [T`5 \times 12`, c(0, 'five')],
    [T`6 \times 10`, c(0, 'six')],
  ];
  const flipsAt = c(6, 'four');
  const B = lineEnd(scene, 6);
  return (
    <>
      <div style={{ opacity: 1 - out }}>
        {chips.map(([tex, start], i) => (
          <MathChip key={tex} x={75 + i * 300} y={150} w={270} tex={tex} start={start} size={60} strikeAt={i === 1 ? c(1, 'share') : i === 5 ? c(1, 'ten') : BIG} />
        ))}
        <Grp hide={from(scene, 1)}>
          <Ex x={0} y={330} center tex={T`x \times y = 60`} size={84} color={C.primary} start={0} />
        </Grp>
        <Grp show={c(1, 'share')} hide={from(scene, 2)}>
          <div style={{ position: 'absolute', left: 0, width: 1920, top: 300, textAlign: 'center', fontSize: 56, fontWeight: 900, color: C.red }}>those share a 2</div>
        </Grp>
        <PairCard w={SW} x={SX[0]} y={330} start={c(2, 'times')} a="6" aAt={c(2, 'six', 1)} b="360" bAt={c(2, 'three')} row={T`6 \times (1,\ 60)`} rowAt={c(2, 'times')} chips={[{ at: c(2, 'way over'), label: 'over 100', kind: 'bad' }]} strikeAt={c(2, 'one hundred')} />
        <PairCard w={SW} x={SX[1]} y={330} start={c(3, 'three')} a="18" aAt={c(3, 'eighteen')} b="120" bAt={c(3, 'one hundred')} row={T`6 \times (3,\ 20)`} rowAt={c(3, 'three')} chips={[{ at: c(3, 'still'), label: 'over 100', kind: 'bad' }]} strikeAt={c(3, 'too big')} />
      </div>
      <PairCard w={SW} x={x3} y={y} start={c(4, 'four')} a="24" aAt={c(4, 'twenty')} b="90" bAt={c(4, 'ninety')} row={T`6 \times (4,\ 15)`} rowAt={c(4, 'four')} chips={[{ at: c(4, 'keep'), label: 'fits', kind: 'ok' }]} tickAt={c(4, 'keep')} />
      <PairCard w={SW} x={x4} y={y} start={c(4, 'five')} a="30" aAt={c(4, 'thirty')} b="72" bAt={c(4, 'seventy')} row={T`6 \times (5,\ 12)`} rowAt={c(4, 'five')} chips={[{ at: c(4, 'keep'), label: 'fits', kind: 'ok' }]} tickAt={c(4, 'keep')} />
      {[500, 990].map((x, i) => (
        <div key={x}>
          <Grp show={c(5, 'two', 1)}>
            <div style={{ position: 'absolute', left: x, width: SW, top: 440, textAlign: 'center', fontSize: 70, fontWeight: 900, color: C.violet, lineHeight: '80px' }}>⇅</div>
          </Grp>
          <PairCard compact x={x} y={520} w={SW} start={flipsAt + i * 6} a={i ? '72' : '90'} b={i ? '30' : '24'} />
        </div>
      ))}
      <Ex x={120} y={260} tex={T`2 \times 2`} size={84} color={C.violet} start={c(5, 'two', 1)} />
      <Ex x={160} y={380} tex={T`= 4`} size={90} color={C.green} start={flipsAt} />
      <ChoiceRow x={470} y={725} scale={1.1} start={() => from(scene, 6)} hi={1} hiAt={B} />
      <Answer x={1660} y={400} value="B" start={B} chime={CHIME} />
      <Confetti x={960} y={380} start={B} seed={3} />
    </>
  );
};

// ---------- Solution 2 ----------

const Factor: React.FC<{ x: number; y: number; n: string; start: number; color?: string; w?: number }> = ({ x, y, n, start, color = C.primary, w = 100 }) => (
  <Tile x={x} y={y} w={w} h={90} color={color} label={n} start={start} />
);

const BoxCard: React.FC<{ x: number; y: number; w: number; h: number; name: string; start: number; hot?: boolean }> = ({ x, y, w, h, name, start, hot }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: 34, background: C.card, border: `5px solid ${C.line}`, boxShadow: '0 8px 24px rgba(30,40,80,0.08)', ...fadeUp(f, start) }}>
      <div style={{ position: 'absolute', left: 30, top: 8, fontSize: 60, fontWeight: 900, fontStyle: 'italic', color: hot ? C.violet : C.muted }}>{name}</div>
    </div>
  );
};

const Sol2Packs: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, p: string, nth = 0) => wf(scene, i, p, nth);
  const join = ease(f, c(3, 'together'), 20);
  const sym = (x: number, y: number, t: string, start: number) => (
    <div style={{ position: 'absolute', left: x, top: y, width: 60, textAlign: 'center', fontSize: 60, fontWeight: 900, lineHeight: '90px', opacity: ease(f, start, 8) }}>{t}</div>
  );
  const two = [c(1, 'two'), c(1, 'two', 1), c(1, 'two', 2)];
  const three = [c(1, 'three', 1), c(1, 'three', 2)];
  const ghost = ease(f, c(4, 'if both'), 10);
  return (
    <>
      <Ex x={200} y={130} tex={f < c(0, 'two') ? T`6 =` : T`6 = 2 \times 3`} size={72} start={c(0, 'prime')} />
      <Ex x={200} y={245} tex={T`360 =`} size={72} start={c(1, 'three')} />
      {[...two, ...three, c(1, 'five')].map((t, i) => (
        <div key={i}>
          {i > 0 && sym(420 + i * 150, 240, '×', t)}
          <Factor x={480 + i * 150} y={240} w={90} n={i < 3 ? '2' : i < 5 ? '3' : '5'} start={t} color={i < 3 ? C.primary : i < 5 ? C.violet : C.amber} />
        </div>
      ))}
      <BoxCard x={360} y={520} w={520} h={250} name="a" start={c(2, 'give')} />
      <BoxCard x={1040} y={520} w={520} h={250} name="b" start={c(2, 'give')} />
      <Tile x={400} y={640} color={C.ink} label="6" start={c(2, 'six')} />
      <Tile x={1080} y={640} color={C.ink} label="6" start={c(2, 'six') + 4} />
      <Text x={60} y={415} w={300} size={52} weight={900} color={C.muted} style={{ opacity: ease(f, c(2, 'missing'), 10) }}>
        left over:
      </Text>
      {join < 1 && (
        <>
          <Tile x={500 + 65 * join} y={400} w={110} h={90} color={C.primary} label="2" start={c(2, 'two more')} op={1 - join} />
          <Tile x={630 - 65 * join} y={400} w={110} h={90} color={C.primary} label="2" start={c(2, 'twos')} op={1 - join} />
        </>
      )}
      {join > 0 && <Factor x={540} y={400} w={160} n="4" start={c(3, 'together')} />}
      <Factor x={820} y={400} w={160} n="3" start={c(2, 'three')} color={C.violet} />
      <Factor x={1100} y={400} w={160} n="5" start={c(2, 'five')} color={C.amber} />
      {ghost > 0 &&
        [590, 1270].map((x) => (
          <div key={x} style={{ position: 'absolute', left: x, top: 640, width: 150, height: 92, borderRadius: 18, border: `6px dashed ${C.red}`, color: C.red, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, opacity: ghost }}>4</div>
        ))}
      <Pill x={0} y={0} color={C.red} style={{ left: 720, top: 786, fontSize: 48, padding: '4px 36px', ...fadeUp(f, c(4, 'grow')) }}>
        GCF grows ✗
      </Pill>
    </>
  );
};

/** A tile that moves through keyframes [frame, x, y, jump?]. */
const Pack: React.FC<{ n: string; color: string; keys: [number, number, number, boolean?][] }> = ({ n, color, keys }) => {
  const f = useCurrentFrame();
  let [, x, y] = keys[0];
  for (const [t, nx, ny, jump] of keys.slice(1)) {
    const p = jump ? Number(f >= t) : ease(f, t, 14);
    x += (nx - x) * p;
    y += (ny - y) * p;
  }
  return <Tile x={x} y={y} w={120} h={92} color={color} label={n} start={keys[0][0]} />;
};

const Val: React.FC<{ x: number; tex: string; show: number; hide?: number; color?: string }> = ({ x, tex, show, hide = BIG, color = C.ink }) => {
  const f = useCurrentFrame();
  if (f < show || f >= hide) return null;
  return (
    <div style={{ position: 'absolute', left: x, width: 560, top: 545, textAlign: 'center', whiteSpace: 'nowrap', ...fadeUp(f, show) }}>
      <Tex tex={tex} size={64} color={color} />
    </div>
  );
};

const PairPill: React.FC<{ x: number; y: number; text: string; start: number; color?: string }> = ({ x, y, text, start, color = C.green }) => {
  const f = useCurrentFrame();
  const s = pop(f, start, 30);
  if (s <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 420, height: 96, borderRadius: 48, background: color, color: '#fff', fontSize: 60, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${s})`, whiteSpace: 'nowrap' }}>{text}</div>
  );
};

const Sol2Fit: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, p: string, nth = 0) => wf(scene, i, p, nth);
  const toB3 = c(2, 'b');
  const toA3 = c(2, 'to a');
  const over = c(0, 'one hundred');
  const swapped = f >= c(3, 'swap'); // the boxes trade names: now b holds the 5
  return (
    <>
      <BoxCard x={100} y={300} w={560} h={230} name={swapped ? 'b' : 'a'} hot={swapped} start={0} />
      <BoxCard x={720} y={300} w={560} h={230} name={swapped ? 'a' : 'b'} hot={swapped} start={0} />
      <Tile x={140} y={400} w={120} color={C.ink} label="6" start={2} />
      <Tile x={760} y={400} w={120} color={C.ink} label="6" start={2} />
      {/* packs: 5 into a, 4 hovers over a then goes to b, 3 to b then a */}
      <Pack n="5" color={C.amber} keys={[[0, 830, 150], [c(0, 'five'), 290, 400]]} />
      <Pack n="4" color={C.primary} keys={[[0, 510, 150], [c(0, 'try'), 440, 180], [c(1, 'goes'), 910, 400]]} />
      <Pack n="3" color={C.violet} keys={[[0, 670, 150], [toB3, 1060, 400], [toA3, 440, 400, true]]} />
      <Val x={100} tex={T`6 \times 5 = 30`} show={c(0, 'thirty')} hide={c(0, 'thirty', 1)} />
      <Val x={100} tex={T`30 \times 4`} show={c(0, 'thirty', 1)} hide={over} color={C.red} />
      <Val x={100} tex={T`30 \times 4 = 120`} show={over} hide={c(1, 'goes')} color={C.red} />
      <Val x={100} tex={T`6 \times 5 = 30`} show={c(1, 'goes')} hide={toA3} />
      <Val x={100} tex={T`30 \times 3`} show={toA3} hide={c(2, 'ninety')} />
      <Val x={100} tex={T`30 \times 3 = 90`} show={c(2, 'ninety')} />
      <Val x={720} tex={T`6 \times 4 = 24`} show={c(1, 'twenty')} hide={toB3} />
      <Val x={720} tex={T`24 \times 3`} show={toB3} hide={c(2, 'seventy')} />
      <Val x={720} tex={T`24 \times 3 = 72`} show={c(2, 'seventy')} hide={toA3} />
      <Val x={720} tex={T`6 \times 4 = 24`} show={toA3} />
      <Grp show={over} hide={c(1, 'goes')}>
        <div style={{ position: 'absolute', left: 100, width: 560, top: 650, textAlign: 'center' }}>
          <div style={{ display: 'inline-block', background: C.red, color: '#fff', borderRadius: 999, padding: '6px 34px', fontSize: 52, fontWeight: 900 }}>over 100 ✗</div>
        </div>
      </Grp>
      <PairPill x={1380} y={160} text="(30, 72) ✓" start={c(2, 'seventy')} />
      <PairPill x={1380} y={280} text="(90, 24) ✓" start={c(2, 'twenty')} />
      <PairPill x={1380} y={420} text="(72, 30) ✓" start={c(3, 'swap')} color={C.violet} />
      <PairPill x={1380} y={540} text="(24, 90) ✓" start={c(3, 'swap') + 8} color={C.violet} />
      <Ex x={1420} y={670} tex={T`2 + 2 = 4`} size={72} color={C.green} start={c(3, 'four')} />
      <Grp show={from(scene, 4)}>
        <div style={{ position: 'absolute', left: 100, top: 690, width: 1180, background: C.card, border: `6px solid ${C.violet}`, borderRadius: 34, padding: '22px 0', textAlign: 'center', fontSize: 56, fontWeight: 900, whiteSpace: 'nowrap' }}>
          Tight limit? <span style={{ color: C.violet }}>Biggest pack first.</span>
        </div>
      </Grp>
    </>
  );
};

// ---------- traps ----------

const TrapHead: React.FC<{ letter: string; value: string; start: number; strikeAt?: number }> = ({ letter, value, start, strikeAt = BIG }) => {
  const f = useCurrentFrame();
  const k = ease(f, strikeAt, 12);
  return (
    <div style={{ position: 'absolute', left: 90, top: 150, width: 360, height: 210, background: C.card, borderRadius: 32, border: `6px solid ${C.red}`, boxShadow: '0 8px 24px rgba(239,67,67,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 22, ...fadeUp(f, start) }}>
      <span style={{ fontSize: 56, fontWeight: 800, color: C.muted }}>{letter}</span>
      <span style={{ fontSize: 130, fontWeight: 900, color: C.red }}>{value}</span>
      {k > 0 && (
        <svg width={360} height={210} style={{ position: 'absolute', left: -6, top: -6 }}>
          <line x1={30} y1={184} x2={30 + 300 * k} y2={184 - 160 * k} stroke={C.red} strokeWidth={12} strokeLinecap="round" />
        </svg>
      )}
    </div>
  );
};

/** A grid of compact pair cards: top row the pairs, second row their flips. */
const PairGrid: React.FC<{ pairs: [string, string][]; starts: number[]; flipStarts: number[]; ghost?: boolean; strike?: number[] }> = ({ pairs, starts, flipStarts, ghost, strike = [] }) => {
  const n = pairs.length;
  const w = n > 3 ? 312 : 340;
  const x = (i: number) => (n > 3 ? 545 + i * 325 : n === 3 ? 640 + i * 380 : 810 + i * 420);
  return (
    <>
      {pairs.map(([a, b], i) => (
        <div key={a}>
          <PairCard compact x={x(i)} y={170} w={w} start={starts[i]} a={a} b={b} strikeAt={strike[i]} />
          <PairCard compact ghost={ghost} x={x(i)} y={330} w={w} start={flipStarts[i]} a={b} b={a} strikeAt={strike[i]} op={ghost ? 0.7 : 1} />
        </div>
      ))}
    </>
  );
};

const Big: React.FC<{ y: number; start: number; color?: string; children: React.ReactNode }> = ({ y, start, color = C.red, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 540, width: 1300, top: y, textAlign: 'center', fontSize: 60, fontWeight: 900, color, whiteSpace: 'nowrap', ...fadeUp(f, start) }}>{children}</div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, p: string, nth = 0) => wf(scene, i, p, nth);
  const L = [0, 1, 2, 3, 4].map((i) => from(scene, i));
  const all4: [string, string][] = [['6', '360'], ['18', '120'], ['24', '90'], ['30', '72']];
  const splits = [T`1 \times 60`, T`2 \times 30`, T`3 \times 20`, T`4 \times 15`, T`5 \times 12`, T`6 \times 10`];
  const circ = ease(f, c(2, 'one hundred'), 10);
  return (
    <>
      {/* A: one order only */}
      <Grp show={L[0]} hide={L[1] - 4}>
        <TrapHead letter="A" value="2" start={L[0] + 4} strikeAt={c(0, 'order matters')} />
        <PairGrid pairs={[['24', '90'], ['30', '72']]} starts={[c(0, 'what'), c(0, 'counted')]} flipStarts={[c(0, 'only'), c(0, 'only') + 8]} ghost />
        <Big y={520} start={c(0, 'order matters')}>order matters</Big>
      </Grp>
      {/* C: kept (18, 120) */}
      <Grp show={L[1] + 2} hide={L[3] - 4}>
        <TrapHead letter="C" value="6" start={L[1] + 4} strikeAt={c(2, 'not just')} />
        <PairGrid
          pairs={[['24', '90'], ['30', '72'], ['18', '120']]}
          starts={[L[1] + 8, L[1] + 14, c(1, 'eighteen')]}
          flipStarts={[L[1] + 20, L[1] + 26, c(1, 'both')]}
          strike={[BIG, BIG, c(2, 'not just')]}
        />
        <Grp show={c(1, 'both')} hide={L[2]}>
          <Big y={520} start={c(1, 'both')}><Tex tex={T`3 \times 2 = 6`} size={76} color={C.red} /></Big>
        </Grp>
        {circ > 0 && (
          <div style={{ position: 'absolute', left: 1400 + 168, top: 178, width: 140, height: 112, borderRadius: 56, border: `8px solid ${C.red}`, opacity: circ }} />
        )}
        <Big y={520} start={c(2, 'over')}>120 is over 100</Big>
        <Big y={620} start={c(2, 'check')} color={C.violet}>check BOTH numbers</Big>
      </Grp>
      {/* D: forgot the limit */}
      <Grp show={L[3] + 2} hide={L[4] - 4}>
        <TrapHead letter="D" value="8" start={L[3] + 4} strikeAt={c(3, 'both ways')} />
        <PairGrid pairs={all4} starts={all4.map((_, i) => c(3, 'forgot') + i * 6)} flipStarts={all4.map((_, i) => c(3, 'both ways') - 20 + i * 4)} />
        <Big y={520} start={c(3, 'both ways')}><Tex tex={T`4 \times 2 = 8`} size={76} color={C.red} /></Big>
        <Big y={640} start={c(3, 'the limit')}>ignores the limit</Big>
      </Grp>
      {/* E: every split, no checks */}
      <Grp show={L[4] + 2}>
        <TrapHead letter="E" value="12" start={L[4] + 4} strikeAt={c(4, 'checks')} />
        {splits.map((t, i) => (
          <MathChip key={t} x={520 + i * 222} y={180} w={212} size={56} tex={t} start={c(4, 'kept') + i * 5} />
        ))}
        {['60 \\times 1', '30 \\times 2', '20 \\times 3', '15 \\times 4', '12 \\times 5', '10 \\times 6'].map((t, i) => (
          <MathChip key={t} x={520 + i * 222} y={320} w={212} size={56} tex={t} start={c(4, 'both ways') + i * 4} />
        ))}
        <Big y={490} start={c(4, 'both ways') + 20}><Tex tex={T`6 \times 2 = 12`} size={76} color={C.red} /></Big>
        <Big y={630} start={c(4, 'no')}>no checks</Big>
      </Grp>
    </>
  );
};

// ---------- variant ----------

const Variant: SceneComponent = ({ scene }) => (
  <PromptCard x={210} y={220} w={1500} size={60} variant m1={wf(scene, 0, 'ordered')} m2={wf(scene, 1, 'greatest')} m3={wf(scene, 1, 'least')} start={4} />
);

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, p: string, nth = 0) => wf(scene, i, p, nth);
  const L1 = from(scene, 1);
  const pill = pop(f, c(5, 'six'), 30);
  const chips: [string, number][] = [
    [T`1 \times 84`, c(1, 'one')],
    [T`3 \times 28`, c(1, 'three')],
    [T`4 \times 21`, c(1, 'four')],
    [T`7 \times 12`, c(1, 'seven')],
  ];
  return (
    <>
      <Grp show={0} hide={L1 - 4}>
        <Ex x={200} y={150} tex={T`a = 5 \times x`} size={76} start={c(0, 'five')} />
        <Ex x={200} y={260} tex={T`b = 5 \times y`} size={76} start={c(0, 'and five')} />
        <Tile x={760} y={152} color={C.primary} label="5" start={c(0, 'five')} />
        <Tile x={926} y={152} color={C.violet} label="x" start={c(0, 'x')} />
        <Tile x={760} y={262} color={C.primary} label="5" start={c(0, 'and five')} />
        <Tile x={926} y={262} color={C.violet} label="y" start={c(0, 'y')} />
        <Ex x={200} y={430} tex={T`420 \div 5 = 84`} size={84} start={c(0, 'eighty four')} />
        <Ex x={200} y={580} tex={T`xy = 84`} size={90} color={C.primary} start={c(0, 'eighty four', 1)} />
      </Grp>
      <Grp show={L1}>
        <Ex x={0} y={130} center tex={T`xy = 84`} size={76} color={C.primary} start={L1} />
        {chips.map(([t, start], i) => (
          <MathChip key={t} x={SX[i] + 50} y={260} w={330} tex={t} start={start} />
        ))}
        <PairCard w={SW} x={SX[0]} y={390} h={300} start={c(2, 'times')} a="5" aAt={c(2, 'five', 1)} b="420" row={T`5 \times (1,\ 84)`} bAt={c(2, 'four hundred')} chips={[{ at: c(2, 'too'), label: 'over 150', kind: 'bad' }]} strikeAt={c(2, 'too')} />
        <PairCard w={SW} x={SX[1]} y={390} h={300} start={c(3, 'fifteen')} a="15" b="140" bAt={c(3, 'one hundred')} row={T`5 \times (3,\ 28)`} chips={[{ at: c(3, 'all'), label: 'fits', kind: 'ok' }]} tickAt={c(3, 'all')} />
        <PairCard w={SW} x={SX[2]} y={390} h={300} start={c(3, 'twenty')} a="20" b="105" bAt={c(3, 'one hundred', 1)} row={T`5 \times (4,\ 21)`} chips={[{ at: c(3, 'all'), label: 'fits', kind: 'ok' }]} tickAt={c(3, 'all')} />
        <PairCard w={SW} x={SX[3]} y={390} h={300} start={c(3, 'thirty five')} a="35" b="60" bAt={c(3, 'sixty')} row={T`5 \times (7,\ 12)`} chips={[{ at: c(3, 'all'), label: 'fits', kind: 'ok' }]} tickAt={c(3, 'all')} />
        <Ex x={560} y={710} tex={T`3 \times 2`} size={84} color={C.violet} start={c(4, 'two')} />
      </Grp>
      {pill > 0 && (
        <div style={{ position: 'absolute', left: 930, top: 710, width: 460, height: 110, borderRadius: 55, background: C.green, color: '#fff', fontSize: 74, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pill})`, boxShadow: '0 12px 30px rgba(33,196,93,0.35)' }}>
          = 6 pairs
        </div>
      )}
      <Sequence from={lineEnd(scene, 5)} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
    </>
  );
};

// ---------- recap ----------

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, p: string, nth = 0) => wf(scene, i, p, nth);
  return (
    <>
      <Text x={960} y={140} w={1400} size={68} weight={900} align="center" style={fadeUp(f, c(0, 'write'))}>
        number = <span style={{ color: C.primary }}>GCF</span> × <span style={{ color: C.violet }}>partner</span>
      </Text>
      <Tile x={690} y={300} w={260} color={C.primary} label="GCF" start={c(0, 'greatest')} />
      <Tile x={966} y={300} w={260} color={C.violet} label="x" start={c(0, 'partner')} />
      <Tile x={690} y={420} w={260} color={C.primary} label="GCF" start={c(0, 'greatest') + 8} />
      <Tile x={966} y={420} w={260} color={C.violet} label="y" start={c(0, 'partner') + 8} />
      <Pill x={0} y={0} color={C.violet} style={{ left: 440, top: 600, fontSize: 56, ...fadeUp(f, c(1, "can't")) }}>
        <Tex tex="x" size={56} color="#fff" /> and <Tex tex="y" size={56} color="#fff" /> share no factor bigger than 1
      </Pill>
      <SignOff start={at(scene, 2, 0.1)} text="Happy pair hunting!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause,
  'sol1-split': Sol1Split,
  'sol1-pairs': Sol1Pairs,
  'sol2-packs': Sol2Packs,
  'sol2-fit': Sol2Fit,
  traps: Traps,
  variant: Variant,
  try2: makePause2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// Thumbnail (`<slug>-thumb`): two unknown numbers under the limit, the two clues; no pairs, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Do They', <span style={{ color: C.red }}>Fit?</span>]}>
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 26 }}>
      <div style={{ fontSize: 56, fontWeight: 900, color: C.red }}>less than 100</div>
      <div style={{ width: 560, height: 14, borderRadius: 7, background: C.red, marginTop: -16 }} />
      <div style={{ display: 'flex', gap: 30 }}>
        {[0, 1].map((i) => (
          <div key={i} style={{ width: 250, height: 250, borderRadius: 40, background: C.card, border: `4px solid ${C.line}`, boxShadow: '0 8px 30px rgba(30,40,80,0.10)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 180, fontWeight: 900, color: C.primary }}>?</div>
        ))}
      </div>
      <div style={{ display: 'flex', gap: 24 }}>
        {['GCF 6', 'LCM 360'].map((t, i) => (
          <div key={t} style={{ background: i ? C.violet : C.primary, color: '#fff', borderRadius: 999, padding: '8px 36px', fontSize: 60, fontWeight: 900, whiteSpace: 'nowrap' }}>{t}</div>
        ))}
      </div>
    </div>
  </ThumbFrame>
);
