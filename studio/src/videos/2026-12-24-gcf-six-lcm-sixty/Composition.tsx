import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { Answer, Confetti, Pill, Text } from '../../lib/ui';
import { SignOff } from '../../lib/Brand';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-gcf-six-lcm-sixty';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const BIG = 1e9;
const SLATE = '#59627a';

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
  throw new Error(`phrase "${phrase}" (${nth}) not in line ${i} of ${s.id}`);
};
const cue = (s: Scene) => (i: number, p: string, nth = 0) => wf(s, i, p, nth);
const from = (s: Scene, i: number) => s.lines[i].from;
/** Just after the last spoken word of line i (answer chimes). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- small helpers ----------

const Ex: React.FC<{ x: number; y: number; tex: string; size?: number; color?: string; start: number }> = ({ x, y, tex, size = 80, color = C.ink, start }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...fadeUp(f, start) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

/** A full-stage layer that is visible from `show` until `hide` (frames in the scene). */
const Grp: React.FC<{ show?: number; hide?: number; children: React.ReactNode }> = ({ show = -20, hide = BIG, children }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: ease(f, show, 10) * (1 - ease(f, hide, 10)) }}>{children}</div>;
};

const Tile: React.FC<{ x: number; y: number; w?: number; h?: number; color: string; label: string; start: number; size?: number; op?: number }> = ({ x, y, w = 150, h = 92, color, label, start, size = 56, op = 1 }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  if (s <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: 18, background: color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, transform: `scale(${s})`, opacity: op, boxShadow: '0 6px 16px rgba(30,40,80,0.12)', whiteSpace: 'nowrap' }}>
      {label === 'x' || label === 'y' ? <Tex tex={label} size={size + 10} color="#fff" /> : label}
    </div>
  );
};

/** A maths chip that can be struck out in red or turn green. */
const MathChip: React.FC<{ x: number; y: number; w: number; tex: string; start: number; strikeAt?: number; goodAt?: number }> = ({ x, y, w, tex, start, strikeAt = BIG, goodAt = BIG }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  const k = ease(f, strikeAt, 10);
  const g = ease(f, goodAt, 10);
  if (s <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: 100, boxSizing: 'border-box', borderRadius: 26, background: g > 0 ? '#e4f8ec' : C.card, border: `5px solid ${k > 0 ? C.red : g > 0 ? C.green : C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${s})`, boxShadow: '0 6px 20px rgba(30,40,80,0.08)' }}>
      <div style={{ opacity: 1 - 0.5 * k }}>
        <Tex tex={tex} size={64} />
      </div>
      {k > 0 && (
        <svg width={w} height={100} style={{ position: 'absolute', left: -5, top: -5 }}>
          <line x1={16} y1={88} x2={16 + (w - 32) * k} y2={88 - 76 * k} stroke={C.red} strokeWidth={9} strokeLinecap="round" />
        </svg>
      )}
    </div>
  );
};

const Arrow: React.FC<{ down?: boolean }> = ({ down }) => (
  <svg width={56} height={44} viewBox="0 0 56 44" style={{ verticalAlign: -4, transform: down ? 'rotate(90deg)' : undefined }}>
    <path d="M4 22 H48 M32 6 L48 22 L32 38" fill="none" stroke={C.primary} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

// ---------- the detective figure: suspects and clue notes ----------

/** A silhouette card, 1.1 × w tall, with a label on its chest. */
const Suspect: React.FC<{ w: number; label: string; color?: string; style?: React.CSSProperties }> = ({ w, label, color = SLATE, style }) => (
  <div style={{ width: w, height: w * 1.1, boxSizing: 'border-box', background: C.card, borderRadius: w * 0.13, border: `4px solid ${color === SLATE ? C.line : color}`, boxShadow: '0 8px 24px rgba(30,40,80,0.10)', overflow: 'hidden', ...style }}>
    <svg width="100%" height="100%" viewBox="0 0 200 220">
      <circle cx={100} cy={58} r={42} fill={color} />
      <path d="M12 224 C12 146 52 110 100 110 C148 110 188 146 188 224 Z" fill={color} />
      <text x={100} y={193} fontSize={76} fontWeight={900} fill="#fff" textAnchor="middle">{label}</text>
    </svg>
  </div>
);

const Note: React.FC<{ w: number; label?: string; color: string; size?: number; rot?: number; style?: React.CSSProperties }> = ({ w, label, color, size = 56, rot = 0, style }) => (
  <div style={{ width: w, height: size * 1.75, boxSizing: 'border-box', background: '#fff5d1', borderLeft: `12px solid ${color}`, borderRadius: 12, boxShadow: '0 6px 18px rgba(30,40,80,0.12)', display: 'flex', flexDirection: 'column', gap: 14, alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, color, whiteSpace: 'nowrap', transform: `rotate(${rot}deg)`, ...style }}>
    {label ?? [0.7, 0.5].map((p) => <div key={p} style={{ width: w * p, height: 10, borderRadius: 5, background: '#e2d5a4' }} />)}
  </div>
);

/** Two unknown suspects with the two clues beside them. */
const Case: React.FC<{ x: number; y: number; w: number; g: string; l: string; gAt?: number; lAt?: number; noteW?: number; size?: number }> = ({ x, y, w, g, l, gAt = -30, lAt = -30, noteW = 260, size = 52 }) => {
  const f = useCurrentFrame();
  const h = w * 1.1;
  const nx = x + 2 * w + 60;
  return (
    <>
      <div style={{ position: 'absolute', left: x, top: y }}><Suspect w={w} label="?" /></div>
      <div style={{ position: 'absolute', left: x + w + 20, top: y }}><Suspect w={w} label="?" /></div>
      <div style={{ position: 'absolute', left: nx, top: y + h / 4 - size * 0.95 + 2 }}>
        <Note w={noteW} color={C.primary} size={size} rot={-2} label={f >= gAt ? `GCF ${g}` : undefined} />
      </div>
      <div style={{ position: 'absolute', left: nx, top: y + (3 * h) / 4 - size * 0.8 - 2 }}>
        <Note w={noteW} color={C.violet} size={size} rot={1.5} label={f >= lAt ? `LCM ${l}` : undefined} />
      </div>
    </>
  );
};

// ---------- the question card and choices ----------

const Hi: React.FC<{ on?: number; children: React.ReactNode }> = ({ on = BIG, children }) => {
  const f = useCurrentFrame();
  return <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${ease(f, on, 18) * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8 }}>{children}</span>;
};

/** `br`: fixed line breaks (wide cards); `lineAt`: underline "larger" in red. */
const PromptCard: React.FC<{ x: number; y: number; w: number; size: number; variant?: boolean; br?: boolean; m?: [number, number, number]; lineAt?: number }> = ({ x, y, w, size, variant, br, m = [BIG, BIG, BIG], lineAt = BIG }) => {
  const f = useCurrentFrame();
  const [g, l] = variant ? ['4', '80'] : ['6', '60'];
  const nl = br ? <br /> : ' ';
  const u = ease(f, lineAt, 14);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '20px 44px', fontSize: size, fontWeight: 700, lineHeight: 1.36, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }}>
      Two positive integers have <Hi on={m[0]}>greatest common factor {g}</Hi>{nl}and <Hi on={m[1]}>least common multiple {l}</Hi>. What is the <Hi on={m[2]}>sum</Hi>{nl}<Hi on={m[2]}>of all possible values of the{' '}
        <span style={{ position: 'relative', color: u > 0.5 ? C.red : undefined }}>
          larger
          {u > 0 && <span style={{ position: 'absolute', left: 0, bottom: -4, width: `${100 * u}%`, height: 9, borderRadius: 5, background: C.red }} />}
        </span>{' '}
        number</Hi>?
    </div>
  );
};

const CHOICES = ['30', '60', '72', '90', '108'];

const ChoiceRow: React.FC<{ y: number; scale?: number; cx?: number; hiAt?: number; pulse?: number[] }> = ({ y, scale = 1, cx = 960, hiAt = BIG, pulse }) => {
  const f = useCurrentFrame();
  const g = ease(f, hiAt, 10);
  return (
    <div style={{ position: 'absolute', left: cx, top: y, display: 'flex', gap: 22, transform: `scale(${scale}) translateX(-50%)`, transformOrigin: '0 0' }}>
      {CHOICES.map((c, i) => {
        const on = i === 3 && g > 0;
        const t = pulse ? f - pulse[i] : -1;
        const p = t >= 0 && t < 18 ? 1 + 0.14 * Math.sin((t / 18) * Math.PI) : 1;
        return (
          <div key={c} style={{ transform: `scale(${p})`, background: on ? C.green : C.card, color: on ? '#fff' : C.ink, borderRadius: 18, padding: '8px 26px', fontSize: 52, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: on ? '#fff' : C.muted, marginRight: 14 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

// ---------- the pair card ----------

type PRow = { t: string; at: number; bad?: boolean };

const PairCard: React.FC<{ x: number; y: number; w?: number; h?: number; start: number; a: string; aAt?: number; b: string; bAt?: number; rows?: PRow[]; outAt?: number; okAt?: number; bigAt?: number; ghostAt?: number }> = ({ x, y, w = 410, h = 270, start, a, aAt = -30, b, bAt = -30, rows = [], outAt = BIG, okAt = BIG, bigAt = BIG, ghostAt = BIG }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  if (s <= 0) return null;
  const out = ease(f, outAt, 10);
  const ok = f >= okAt;
  const gh = ease(f, ghostAt, 10);
  const num = (n: string, t: number, big?: boolean) => <span style={{ color: f < t ? C.muted : big ? C.violet : C.ink }}>{f < t ? '?' : n}</span>;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: 30, background: out > 0 ? '#fff0f0' : gh > 0 ? 'transparent' : C.card, border: `6px ${gh > 0 ? 'dashed' : 'solid'} ${out > 0 ? C.red : gh > 0 ? C.muted : ok ? C.green : C.line}`, transform: `scale(${s})`, opacity: 1 - 0.45 * gh, boxShadow: gh > 0 ? undefined : '0 8px 24px rgba(30,40,80,0.09)', textAlign: 'center', whiteSpace: 'nowrap', fontWeight: 900 }}>
      <div style={{ opacity: 1 - 0.25 * out, ...(rows.length === 0 && { height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }) }}>
        <div style={{ fontSize: 72, lineHeight: '98px', marginTop: rows.length ? 6 : 0 }}>
          ({num(a, aAt)}, {num(b, bAt, f >= bigAt)})
        </div>
        {rows.map((r) => (
          <div key={r.t} style={{ fontSize: 52, lineHeight: '68px', color: r.bad ? C.red : C.green, opacity: ease(f, r.at, 8) }}>{r.t}</div>
        ))}
      </div>
      {out > 0 && <div style={{ position: 'absolute', left: 0, right: 0, bottom: 10, fontSize: 56, lineHeight: '68px', color: C.red, transform: `scale(${pop(f, outAt)})` }}>Out!</div>}
      {ok && (
        <svg width={64} height={64} viewBox="0 0 54 54" style={{ position: 'absolute', right: -20, top: -22, transform: `scale(${pop(f, okAt)})` }}>
          <circle cx={27} cy={27} r={27} fill={C.green} />
          <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
    </div>
  );
};

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = cue(scene);
  const sweep = ease(f, 8, 40) - 0.5 * ease(f, c(0, 'track'), 24);
  const notes = [c(0, 'two', 1), c(0, 'clues')];
  return (
    <>
      <div style={{ position: 'absolute', left: 430, top: 170 }}><Suspect w={360} label="?" /></div>
      <div style={{ position: 'absolute', left: 850, top: 170 }}><Suspect w={360} label="?" /></div>
      {notes.map((t, i) => (
        <div key={i} style={{ position: 'absolute', left: 1290, top: 210 + i * 190, transform: `scale(${pop(f, t)})` }}>
          <Note w={290} size={72} color={i ? C.violet : C.primary} rot={i ? 3 : -4} />
        </div>
      ))}
      <svg width={300} height={300} viewBox="0 0 300 300" style={{ position: 'absolute', left: 520 + 420 * sweep, top: 500 }}>
        <line x1={178} y1={178} x2={272} y2={272} stroke={C.amber} strokeWidth={30} strokeLinecap="round" />
        <circle cx={110} cy={110} r={88} fill="rgba(60,131,246,0.16)" stroke={C.ink} strokeWidth={18} />
        <path d="M58 100 A 56 56 0 0 1 100 58" fill="none" stroke="#fff" strokeWidth={12} strokeLinecap="round" />
      </svg>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = cue(scene);
  const pulse = [c(4, 'thirty'), c(4, 'sixty'), c(4, 'seventy'), c(4, 'ninety'), c(4, 'one hundred')];
  return (
    <>
      <PromptCard br x={160} y={122} w={1600} size={58} m={[c(1, 'greatest'), c(2, 'least'), c(3, 'sum')]} />
      <Case x={200} y={438} w={220} g="6" l="60" gAt={c(1, 'six')} lAt={c(2, 'sixty')} noteW={290} size={60} />
      <div style={{ position: 'absolute', left: 1040, top: 474, width: 750, whiteSpace: 'nowrap', boxSizing: 'border-box', border: `6px solid ${C.violet}`, background: C.card, borderRadius: 30, padding: '16px 20px', textAlign: 'center', fontSize: 52, fontWeight: 900, lineHeight: 1.35, ...fadeUp(f, c(3, 'sum')) }}>
        Goal: the sum of all
        <br />
        possible <span style={{ color: C.violet }}>LARGER</span> numbers
      </div>
      <ChoiceRow y={722} scale={1.2} pulse={pulse} />
    </>
  );
};

const DefCard: React.FC<{ y: number; color: string; term: string; def: string; start: number; defAt: number }> = ({ y, color, term, def, start, defAt }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 820, top: y, width: 1060, height: 168, boxSizing: 'border-box', background: C.card, borderLeft: `12px solid ${color}`, borderRadius: 26, padding: '12px 32px', boxShadow: '0 6px 20px rgba(30,40,80,0.07)', whiteSpace: 'nowrap', ...fadeUp(f, start) }}>
      <div style={{ fontSize: 56, fontWeight: 900, color }}>{term} =</div>
      <div style={{ fontSize: 50, fontWeight: 700, opacity: ease(f, defAt, 12) }}>{def}</div>
    </div>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = cue(scene);
  const L2 = from(scene, 2);
  const big = ease(f, c(2, 'larger'), 12);
  const slot = (hot: number): React.CSSProperties => ({ position: 'absolute', width: 150, height: 92, boxSizing: 'border-box', borderRadius: 20, background: hot > 0 ? C.violet : C.card, border: `5px solid ${hot > 0 ? C.violet : C.line}`, color: hot > 0 ? '#fff' : C.muted, fontSize: 60, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' });
  return (
    <>
      <PromptCard br x={260} y={118} w={1400} size={48} />
      <ChoiceRow y={366} />
      <Case x={90} y={560} w={190} g="6" l="60" noteW={250} />
      <Grp hide={L2 - 4}>
        <DefCard y={474} color={C.primary} term="GCF" def="the biggest number that goes into both" start={c(0, 'greatest')} defAt={c(0, 'biggest')} />
        <DefCard y={660} color={C.violet} term="LCM" def="the smallest positive number both go into" start={c(1, 'least')} defAt={c(1, 'smallest')} />
      </Grp>
      <Grp show={L2}>
        {/* blank pairs, fading off: no hint of how many there are */}
        {[1, 0.55, 0.22].map((o, i) => (
          <div key={i} style={{ opacity: o * ease(f, c(2, 'every') + i * 7, 10) }}>
            <div style={{ ...slot(0), left: 900, top: 472 + i * 124 }}>?</div>
            <div style={{ ...slot(big), left: 1070, top: 472 + i * 124 }}>?</div>
            {i < 2 && <div style={{ position: 'absolute', left: 1240, top: 534 + i * 124, fontSize: 64, fontWeight: 900, lineHeight: '92px', color: C.violet, opacity: ease(f, c(2, 'add'), 10) }}>+</div>}
          </div>
        ))}
        <Text x={1330} y={490} w={520} size={56} weight={900} style={fadeUp(f, c(2, 'every'))}>every pair</Text>
        <Text x={1330} y={600} w={520} size={56} weight={900} color={C.violet} style={fadeUp(f, c(2, 'add'))}>
          add just the
          <br />
          larger numbers
        </Text>
      </Grp>
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <>
    <PromptCard x={90} y={130} w={1130} size={52} />
    <Case x={200} y={478} w={190} g="6" l="60" noteW={260} size={56} />
    <ChoiceRow y={722} cx={655} />
    <Countdown scene={scene} seconds={5} x={1550} y={490} tick={TICK} />
  </>
);

const Try2: SceneComponent = ({ scene }) => (
  <>
    <PromptCard variant x={90} y={150} w={1130} size={56} />
    <Case x={200} y={560} w={210} g="4" l="80" noteW={280} size={58} />
    <Countdown scene={scene} seconds={5} x={1550} y={490} tick={TICK} />
  </>
);

// ---------- Solution 1 ----------

const Sol1List: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = cue(scene);
  const said: Record<number, number> = { 6: c(2, 'six', 1), 12: c(2, 'twelve'), 30: c(2, 'thirty'), 60: c(2, 'sixty', 1) };
  const L3 = from(scene, 3);
  const gone = ease(f, said[60], 14);
  return (
    <>
      <Tile x={210} y={140} w={690} h={110} size={60} color={C.primary} label="multiples of 6" start={c(0, 'multiples')} />
      <Tile x={1020} y={140} w={690} h={110} size={60} color={C.violet} label="go into 60" start={c(1, 'goes')} />
      <Grp hide={c(2, 'which') + 8}>
        {[600, 990].map((x) => (
          <div key={x} style={{ position: 'absolute', left: x, top: 340 }}><Suspect w={330} label="?" /></div>
        ))}
      </Grp>
      {[6, 12, 18, 24, 30, 36, 42, 48, 54, 60].map((n, i) => {
        const t = said[n];
        const s = pop(f, c(2, 'which') + 8 + i * 4);
        return (
          <div key={n} style={{ position: 'absolute', left: 78 + i * 178, top: 320, opacity: t === undefined ? 1 - 0.8 * gone : 1, transform: `scale(${s})` }}>
            <Suspect w={162} label={String(n)} color={t !== undefined && f >= t ? C.primary : SLATE} />
          </div>
        );
      })}
      <Grp show={L3}>
        <div style={{ position: 'absolute', left: 230, top: 590 }}><Suspect w={180} label="n" /></div>
        <div style={{ position: 'absolute', left: 430, top: 590 }}><Suspect w={180} label="n" /></div>
        <Ex x={680} y={600} tex={T`\text{GCF} = \text{LCM} = n`} size={72} start={c(3, 'gcf')} />
        <Text x={680} y={704} w={1100} size={56} weight={900} color={C.red} style={fadeUp(f, c(3, 'same'))}>but 6 is not 60</Text>
        <svg width={420} height={220} style={{ position: 'absolute', left: 220, top: 580, opacity: ease(f, c(3, "can't"), 8) }}>
          <line x1={6} y1={95} x2={404} y2={40} stroke={C.red} strokeWidth={12} strokeLinecap="round" />
        </svg>
      </Grp>
    </>
  );
};

const PX = [70, 520, 970, 1420];
const PW = 420;

const Sol1Check: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = cue(scene);
  const L = scene.lines.map((_, i) => from(scene, i));
  const END = lineEnd(scene, 6);
  // the suspect tried as the larger number
  const larger = [{ n: 12, t: c(0, 'twelve'), to: L[1] }, { n: 30, t: c(1, 'thirty'), to: L[3] }, { n: 60, t: c(3, 'sixty'), to: L[5] }];
  const lift = [ease(f, c(5, 'thirty'), 22), ease(f, c(5, 'sixty'), 22)];
  const reveal = c(6, 'ninety');
  return (
    <>
      <Confetti x={960} y={560} start={END} seed={5} />
      <Grp hide={L[5] - 4}>
        {[6, 12, 30, 60].map((n, i) => {
          const hot = larger.some((s) => s.n === n && f >= s.t && f < s.to);
          return (
            <div key={n} style={{ position: 'absolute', left: 560 + i * 206, top: 122 }}><Suspect w={180} label={String(n)} color={hot ? C.violet : SLATE} /></div>
          );
        })}
        <Text x={100} y={186} w={440} size={52} weight={900} color={C.violet} style={fadeUp(f, c(0, 'larger'))}>larger one?</Text>
      </Grp>
      <Grp show={L[5]}>
        <ChoiceRow y={180} scale={1.2} hiAt={END} />
      </Grp>
      <PairCard x={PX[0]} w={PW} y={370} start={L[0] + 4} a="6" aAt={c(0, 'six')} b="12" bAt={c(0, 'twelve')} rows={[{ t: 'LCM 12 ✗', at: c(0, 'twelve', 1), bad: true }]} outAt={c(0, 'out')} />
      <PairCard x={PX[1]} w={PW} y={370} start={L[1] + 4} a="6" aAt={c(1, 'six')} b="30" bAt={c(1, 'thirty')} rows={[{ t: 'LCM 30 ✗', at: c(1, 'thirty', 1), bad: true }]} outAt={c(1, 'out')} />
      <PairCard x={PX[2]} w={PW} y={370} start={L[2] + 4} a="12" aAt={c(2, 'twelve')} b="30" bAt={c(2, 'thirty')} rows={[{ t: 'LCM 60 ✓', at: c(2, 'sixty') }, { t: 'GCF 6 ✓', at: c(2, 'six') }]} okAt={c(2, 'works')} bigAt={c(5, 'larger')} />
      <PairCard x={PX[3]} w={PW} y={370} start={L[3] + 4} a="6" aAt={c(3, 'six')} b="60" bAt={c(3, 'sixty')} rows={[{ t: 'LCM 60 ✓', at: c(4, 'sixty', 1) }, { t: 'GCF 6 ✓', at: c(4, 'six', 1) }]} okAt={c(4, 'works')} bigAt={c(5, 'larger')} />
      <Grp show={L[3]} hide={L[5] - 4}>
        <Tile x={110} y={700} w={610} h={100} size={50} color={SLATE} label="smaller goes into 60" start={c(3, 'goes')} />
        <Tile x={760} y={700} w={560} h={100} size={50} color={C.primary} label="so GCF = smaller" start={c(3, "it's")} />
        <Tile x={1360} y={700} w={450} h={100} size={50} color={C.violet} label="smaller = 6" start={c(3, 'must')} op={ease(f, c(3, 'six') - 2, 6)} />
      </Grp>
      {/* the two larger numbers lift out of their cards */}
      {['30', '60'].map((n, i) => {
        const p = lift[i];
        const x0 = PX[2 + i] + 220;
        const x1 = i ? 830 : 540;
        return p > 0 ? (
          <div key={n} style={{ position: 'absolute', left: x0 + (x1 - x0) * p, top: 385 + 295 * p, width: 130, textAlign: 'center', fontSize: 72 + 38 * p, fontWeight: 900, lineHeight: 1.2, color: C.violet }}>{n}</div>
        ) : null;
      })}
      <Text x={750} y={680} w={100} size={100} weight={900} align="center" style={{ lineHeight: 1.32, opacity: ease(f, c(5, 'add'), 8) }}>+</Text>
      <Text x={1040} y={680} w={100} size={100} weight={900} align="center" style={{ lineHeight: 1.32, opacity: ease(f, c(5, 'sum'), 8) }}>=</Text>
      {f >= reveal && <div style={{ position: 'absolute', left: 1110, top: 664, width: 190, textAlign: 'center', fontSize: 140, fontWeight: 900, lineHeight: 1.16, color: C.green, transform: `scale(${pop(f, reveal)})` }}>90</div>}
      <div style={{ position: 'absolute', left: 0, top: 0, transform: 'scale(0.66)', transformOrigin: '1540px 745px' }}>
        <Answer x={1540} y={745} value="D" start={END} chime={CHIME} />
      </div>
    </>
  );
};

// ---------- Solution 2 ----------

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = cue(scene);
  const L2 = from(scene, 2);
  const L3 = c(3, 'it') - 6; // the "too big" step stays up until the voice moves on
  const merge = ease(f, c(2, 'twelve'), 18);
  return (
    <>
      <div style={{ position: 'absolute', left: 220, top: 0 }}>
      <Grp hide={L3}>
        {['x', 'y'].map((v, i) => (
          <div key={v}>
            <Text x={200} y={146 + i * 125} w={620} size={60} weight={900} style={fadeUp(f, c(0, 'write'))}>{i ? 'other number' : 'one number'} =</Text>
            <Tile x={760} y={142 + i * 125} color={C.primary} label="6" start={c(0, 'six', i)} />
            <Text x={922} y={142 + i * 125} w={50} size={64} weight={900} align="center" style={{ left: 922, opacity: ease(f, c(0, v), 8) }}>×</Text>
            <Tile x={984} y={142 + i * 125} color={C.violet} label={v} start={c(0, v)} />
          </div>
        ))}
        <Pill x={200} y={404} color={C.violet} style={{ fontSize: 56, ...fadeUp(f, c(1, "can't")) }}>
          <Tex tex="x" size={60} color="#fff" /> and <Tex tex="y" size={60} color="#fff" /> share no factor bigger than 1
        </Pill>
      </Grp>
      <Grp show={L2} hide={L3}>
        {[560, 680].map((y) => (
          <div key={y}>
            {merge < 1 && (
              <>
                <Tile x={200} y={y} color={C.primary} label="6" start={c(2, 'six')} op={1 - merge} />
                <Text x={357} y={y + 4} w={50} size={64} weight={900} style={{ opacity: ease(f, c(2, 'six'), 8) * (1 - merge) }}>×</Text>
                <Tile x={404} y={y} color={C.violet} label="2" start={c(2, 'two')} op={1 - merge} />
              </>
            )}
            {merge > 0 && <Tile x={200} y={y} w={354} color={C.red} label="12" start={c(2, 'twelve')} op={merge} />}
          </div>
        ))}
        <Text x={600} y={570} w={1200} size={56} weight={800} style={{ opacity: ease(f, c(2, 'would'), 10) }}>12 goes into both numbers</Text>
        <Pill x={600} y={680} color={C.red} style={{ fontSize: 56, ...fadeUp(f, c(2, 'too')) }}>GCF too big ✗</Pill>
      </Grp>
      </div>
      <Grp show={L3}>
        <Text x={140} y={135} w={800} size={56} weight={900} color={C.muted} >the LCM needs</Text>
        <Tile x={140} y={225} w={180} h={110} size={72} color={C.primary} label="6" start={c(3, 'six')} />
        <Tile x={340} y={225} w={240} h={110} size={72} color={C.violet} label="x" start={c(3, 'x')} />
        <Tile x={600} y={225} w={240} h={110} size={72} color={C.violet} label="y" start={c(3, 'y')} />
        <Ex x={140} y={380} tex={T`\text{LCM} = 6 \times x \times y`} start={c(4, 'six')} />
        <Ex x={140} y={520} tex={f < c(5, 'sixty') ? T`6 \times xy` : T`6 \times xy = 60`} start={c(5, 'six')} />
        <Ex x={140} y={660} tex={f < c(5, 'ten') ? T`xy = 60 \div 6` : T`xy = 60 \div 6 = 10`} color={C.primary} start={c(5, 'divide')} />
        {/* the splits, then the pairs */}
        <MathChip x={1000} y={225} w={320} tex={T`1 \times 10`} start={c(6, 'one')} goodAt={c(6, 'neither')} />
        <MathChip x={1000} y={375} w={320} tex={T`2 \times 5`} start={c(6, 'two')} goodAt={c(6, 'neither')} />
        <Grp hide={from(scene, 7) - 4}>
          <Text x={1360} y={284} w={480} size={54} weight={900} color={C.green} style={fadeUp(f, c(6, 'neither'))}>
            no shared
            <br />
            factor ✓
          </Text>
        </Grp>
        {[225, 375].map((y) => (
          <Text key={y} x={1345} y={y + 10} w={160} size={60} weight={900} color={C.primary} style={{ opacity: ease(f, c(7, 'times'), 8) }}>×6 <Arrow /></Text>
        ))}
        <PairCard x={1530} y={225} w={330} h={110} start={c(7, 'six', 1)} a="6" b="60" bAt={c(7, 'sixty')} bigAt={c(7, 'sixty', 1)} />
        <PairCard x={1530} y={375} w={330} h={110} start={c(7, 'twelve')} a="12" b="30" bAt={c(7, 'thirty')} bigAt={c(7, 'thirty', 1)} />
        <Ex x={1000} y={510} tex={f < c(7, 'thirty', 1) ? T`60` : f < c(7, 'ninety') ? T`60 + 30` : T`60 + 30 = 90`} size={88} color={C.green} start={c(7, 'sixty', 1)} />
      </Grp>
      <Grp show={from(scene, 8)}>
        <div style={{ position: 'absolute', left: 1000, top: 654, width: 840, boxSizing: 'border-box', background: C.card, border: `6px solid ${C.violet}`, borderRadius: 30, padding: '10px 0', textAlign: 'center', fontSize: 52, fontWeight: 900, lineHeight: 1.35 }}>
          Long suspect list?
          <br />
          <span style={{ color: C.violet }}>Use factor × partner.</span>
        </div>
      </Grp>
    </>
  );
};

// ---------- traps ----------

const TrapHead: React.FC<{ letter: string; value: string; start: number; strikeAt: number }> = ({ letter, value, start, strikeAt }) => {
  const f = useCurrentFrame();
  const k = ease(f, strikeAt, 12);
  return (
    <div style={{ position: 'absolute', left: 100, top: 200, width: 420, height: 230, boxSizing: 'border-box', background: C.card, borderRadius: 32, border: `6px solid ${C.red}`, boxShadow: '0 8px 24px rgba(239,67,67,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 24, ...fadeUp(f, start) }}>
      <span style={{ fontSize: 64, fontWeight: 800, color: C.muted }}>{letter}</span>
      <span style={{ fontSize: 130, fontWeight: 900, color: C.red }}>{value}</span>
      {k > 0 && (
        <svg width={420} height={230} style={{ position: 'absolute', left: -6, top: -6 }}>
          <line x1={36} y1={200} x2={36 + 348 * k} y2={200 - 170 * k} stroke={C.red} strokeWidth={12} strokeLinecap="round" />
        </svg>
      )}
    </div>
  );
};

const Big: React.FC<{ y: number; start: number; children: React.ReactNode }> = ({ y, start, children }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: 600, width: 1240, top: y, textAlign: 'center', fontSize: 60, fontWeight: 900, color: C.red, whiteSpace: 'nowrap', ...fadeUp(f, start) }}>{children}</div>;
};

/** Numbers of a trap sum with a tag under each. */
const TagSum: React.FC<{ y: number; items: { n: string; at: number; tag: string; tagAt: number }[]; total: string; totalAt: number; gap: number }> = ({ y, items, total, totalAt, gap }) => {
  const f = useCurrentFrame();
  const x0 = 1220 - ((items.length + 1) * gap) / 2;
  const cell = (i: number): React.CSSProperties => ({ position: 'absolute', left: x0 + i * gap, width: gap, top: y, textAlign: 'center', fontSize: 92, fontWeight: 900, whiteSpace: 'nowrap' });
  const sign = (i: number, s: string, t: number) => <div style={{ ...cell(i), left: x0 + i * gap - gap / 2, opacity: ease(f, t, 8) }}>{s}</div>;
  return (
    <>
      {items.map((it, i) => (
        <div key={it.n}>
          <div style={{ ...cell(i), color: it.tag === 'larger' ? C.violet : C.ink, ...fadeUp(f, it.at) }}>{it.n}</div>
          {i > 0 && sign(i, '+', it.at)}
          <div style={{ ...cell(i), top: y + 130, fontSize: 48, color: it.tag === 'larger' ? C.violet : C.red, opacity: ease(f, it.tagAt, 10) }}>{it.tag}</div>
        </div>
      ))}
      {sign(items.length, '=', totalAt)}
      <div style={{ ...cell(items.length), marginLeft: total.length > 2 ? 26 : 0, ...fadeUp(f, totalAt) }}>{total}</div>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = cue(scene);
  const L = scene.lines.map((_, i) => from(scene, i));
  const drop = c(1, 'sixty', 1);
  const sm = c(2, 'twelve', 1);
  const all = c(3, 'get');
  return (
    <>
      <Grp hide={L[1]}>
        <TrapHead letter="A" value="30" start={-20} strikeAt={c(0, 'only')} />
        <PairCard x={680} y={225} w={500} h={180} start={c(0, 'found')} a="12" b="30" bigAt={0} />
        <PairCard x={1260} y={225} w={500} h={180} start={c(0, 'only')} a="6" b="60" ghostAt={0} />
        <Big y={500} start={c(0, 'only')}>one pair is missing</Big>
      </Grp>
      <Grp show={L[1]} hide={L[2]}>
        <TrapHead letter="B" value="60" start={-20} strikeAt={drop} />
        <PairCard x={680} y={225} w={500} h={180} start={c(1, 'keeps')} a="6" b="60" bigAt={0} />
        <PairCard x={1260} y={225} w={500} h={180} start={drop} a="12" b="30" ghostAt={0} />
        <Big y={500} start={drop}>the other pair is dropped</Big>
      </Grp>
      <Grp show={L[2]} hide={L[3]}>
        <TrapHead letter="C" value="72" start={-20} strikeAt={sm} />
        <TagSum y={215} gap={300} items={[{ n: '60', at: c(2, 'sixty'), tag: 'larger', tagAt: sm - 10 }, { n: '12', at: c(2, 'twelve'), tag: 'smaller', tagAt: sm }]} total="72" totalAt={c(2, 'twelve') + 12} />
        <PairCard x={970} y={510} w={500} h={150} start={c(2, 'but')} a="12" b="30" bigAt={0} />
        <Big y={700} start={sm}>12 is not the larger one</Big>
      </Grp>
      <Grp show={L[3]} hide={L[4]}>
        <TrapHead letter="E" value="108" start={-20} strikeAt={all} />
        <TagSum y={215} gap={236} items={['6', '60', '12', '30'].map((n, i) => ({ n, at: c(3, 'is') + i * 3, tag: i % 2 ? 'larger' : 'smaller', tagAt: all }))} total="108" totalAt={all} />
        <Big y={520} start={all}>smaller numbers don't count</Big>
      </Grp>
      <Grp show={L[4]}>
        <PromptCard br x={160} y={220} w={1600} size={58} lineAt={c(4, 'larger')} />
        <Text x={960} y={590} w={1500} size={68} weight={900} color={C.violet} align="center" style={fadeUp(f, c(4, 'reread'))}>Reread, then add.</Text>
      </Grp>
    </>
  );
};

// ---------- variant ----------

const Variant: SceneComponent = ({ scene }) => {
  const c = cue(scene);
  return (
    <>
      <PromptCard br variant x={160} y={140} w={1600} size={58} m={[c(0, 'gcf'), c(0, 'lcm'), c(1, 'sum')]} />
      <Case x={515} y={500} w={270} g="4" l="80" gAt={c(0, 'four')} lAt={c(0, 'eighty')} noteW={300} size={64} />
    </>
  );
};

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = cue(scene);
  const hundred = c(5, 'one hundred');
  return (
    <>
      <Ex x={186} y={130} tex={f < c(0, 'twenty') ? T`80 \div 4` : T`80 \div 4 = 20`} start={c(0, 'eighty')} />
      <Ex x={1266} y={130} tex={T`x \times y = 20`} color={C.primary} start={c(0, 'x')} />
      <MathChip x={210} y={280} w={440} tex={T`1 \times 20`} start={c(1, 'one')} goodAt={c(3, 'times')} />
      <MathChip x={740} y={280} w={440} tex={T`2 \times 10`} start={c(1, 'two')} strikeAt={c(2, 'share')} />
      <MathChip x={1270} y={280} w={440} tex={T`4 \times 5`} start={c(1, 'four')} goodAt={c(3, 'times')} />
      <Text x={960} y={400} w={500} size={54} weight={900} color={C.red} align="center" style={fadeUp(f, c(2, 'share'))}>share a 2 ✗</Text>
      {[210, 1270].map((x) => (
        <Text key={x} x={x + 220} y={392} w={300} size={56} weight={900} color={C.primary} align="center" style={{ opacity: ease(f, c(3, 'times'), 8) }}>×4 <Arrow down /></Text>
      ))}
      <PairCard x={210} y={484} w={440} h={130} start={c(3, 'four', 1)} a="4" b="80" bAt={c(3, 'eighty')} bigAt={c(4, 'eighty')} />
      <PairCard x={1270} y={484} w={440} h={130} start={c(3, 'sixteen')} a="16" b="20" bAt={c(3, 'twenty')} bigAt={c(4, 'twenty')} />
      <Ex x={580} y={680} tex={f < c(4, 'twenty') ? T`80` : f < c(4, 'sum') ? T`80 + 20` : T`80 + 20 =`} size={104} start={c(4, 'eighty')} />
      {f >= hundred && <div style={{ position: 'absolute', left: 1190, top: 686, width: 270, height: 140, borderRadius: 40, background: C.green, color: '#fff', fontSize: 110, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, hundred)})` }}>100</div>}
      <Sequence from={lineEnd(scene, 5)} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
    </>
  );
};

// ---------- recap ----------

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = cue(scene);
  return (
    <>
      <Text x={960} y={170} w={1400} size={76} weight={900} align="center" style={fadeUp(f, c(0, 'write'))}>
        number = <span style={{ color: C.primary }}>GCF</span> × <span style={{ color: C.violet }}>partner</span>
      </Text>
      {['x', 'y'].map((v, i) => (
        <div key={v}>
          <Tile x={620} y={340 + i * 140} w={300} h={116} size={68} color={C.primary} label="GCF" start={c(0, 'greatest') + i * 8} />
          <Text x={960} y={352 + i * 140} w={60} size={68} weight={900} align="center" style={{ opacity: ease(f, c(0, 'times'), 8) }}>×</Text>
          <Tile x={1000} y={340 + i * 140} w={300} h={116} size={68} color={C.violet} label={v} start={c(0, 'partner') + i * 8} />
        </div>
      ))}
      <Text x={960} y={660} w={1500} size={64} weight={900} align="center" style={fadeUp(f, c(1, 'every'))}>every pair, then reread</Text>
      <SignOff start={at(scene, 1, 0.5)} text="Case closed!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-list': Sol1List,
  'sol1-check': Sol1Check,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// Thumbnail (`<slug>-thumb`): two unknown suspects and the two clues; no pair, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Who Are', <span style={{ color: C.red }}>They?</span>]}>
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 40 }}>
      <div style={{ display: 'flex', gap: 24 }}>
        <Note w={290} size={68} color={C.primary} rot={-3} label="GCF 6" />
        <Note w={310} size={68} color={C.violet} rot={2} label="LCM 60" />
      </div>
      <div style={{ display: 'flex', gap: 30 }}>
        <Suspect w={290} label="?" />
        <Suspect w={290} label="?" />
      </div>
    </div>
  </ThumbFrame>
);
