import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, pop, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti } from '../../lib/ui';
import WORDS from './words.json';

export const SLUG = '2026-12-28-cubic-with-squared-roots';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const INF = 1e9;
const GRN = '#0cc281'; // minus brackets, squared roots
const VIO = '#7b61ff'; // plus brackets, the roots r, s, t
const ORG = '#f59e0b';
const RED = C.red;
const OK = C.green;
const BLU = C.blue;
const GREYB = '#cfd5e3';

const gr = (s: string) => `\\textcolor{${GRN}}{${s}}`;
const vi = (s: string) => `\\textcolor{${VIO}}{${s}}`;
const or = (s: string) => `\\textcolor{${ORG}}{${s}}`;
const gy = (s: string) => `\\textcolor{#b4bac8}{${s}}`;

// ---------- word timing (words.json) ----------
const isWord = (x: unknown): x is [string, number] => Array.isArray(x) && typeof x[0] === 'string' && typeof x[1] === 'number';
const WS = (s: Scene, i: number): [string, number][] => {
  const entry = Object.entries(WORDS).find(([k]) => k === `${s.id}:${i}`);
  if (!entry) throw new Error(`no words for ${s.id}:${i}`);
  const raw: unknown = entry[1];
  if (!Array.isArray(raw)) throw new Error(`bad words for ${s.id}:${i}`);
  return raw.filter(isWord).flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
};
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
/** Scene-relative frame of a spoken phrase in line i (`skip` = word of the phrase to return, `nth` = which occurrence). Throws when absent. */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const tk = toks(phrase);
  let seen = 0;
  for (let k = 0; k + tk.length <= ws.length; k++) {
    if (tk.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frames of a run of spoken words in order (other words in between are skipped). */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const tk = toks(after);
    for (let k = 0; k + tk.length <= ws.length; k++) {
      if (tk.every((t, j) => ws[k + j][0] === t)) {
        cur = k + tk.length;
        break;
      }
    }
    if (!cur) throw new Error(`after "${after}" not in line ${i} of ${s.id}`);
  }
  return words.split(' ').map((w) => {
    let k = cur;
    while (k < ws.length && ws[k][0] !== w) k++;
    if (k >= ws.length) throw new Error(`word "${w}" not found in line ${i} of ${s.id}`);
    cur = k + 1;
    return s.lines[i].from + ws[k][1];
  });
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- primitives ----------
/** Fading item at (x, y), centred (or left-anchored), visible from frame s to e. */
const Fd: React.FC<{ x: number; y: number; s?: number; e?: number; left?: boolean; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, s = -99, e = INF, left, style, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, s, 10) * (1 - ease(f, e, 10));
  if (p < 0.003) return null;
  const rise = (1 - ease(f, s, 10)) * 16;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(${left ? '0' : '-50%'}, calc(-50% + ${rise}px))`, opacity: p, whiteSpace: 'nowrap', ...style }}>{children}</div>
  );
};

const G: React.FC<{ s?: number; e?: number; children: React.ReactNode }> = ({ s = -99, e = INF, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, s, 10) * (1 - ease(f, e, 10));
  if (p < 0.003) return null;
  return <AbsoluteFill style={{ opacity: p }}>{children}</AbsoluteFill>;
};

const T: React.FC<{ tex: string; size?: number; color?: string }> = ({ tex, size = 64, color }) => <Tex tex={tex} size={size} color={color} />;

const Txt: React.FC<{ size?: number; color?: string; weight?: number; children: React.ReactNode }> = ({ size = 52, color = C.ink, weight = 800, children }) => (
  <div style={{ fontSize: Math.max(48, size), fontWeight: weight, color, whiteSpace: 'nowrap' }}>{children}</div>
);

const Pill: React.FC<{ bg: string; color?: string; size?: number; children: React.ReactNode; outline?: boolean; style?: React.CSSProperties }> = ({ bg, color = '#fff', size = 50, children, outline, style }) => (
  <div style={{ background: outline ? '#fff' : bg, color: outline ? bg : color, border: outline ? `5px solid ${bg}` : undefined, borderRadius: 999, padding: '6px 30px', fontSize: Math.max(48, size), fontWeight: 900, whiteSpace: 'nowrap', ...style }}>{children}</div>
);

const Ck: React.FC<{ size?: number; color?: string }> = ({ size = 70, color = OK }) => (
  <svg width={size} height={size} viewBox="0 0 54 54">
    <circle cx={27} cy={27} r={27} fill={color} />
    <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const Cross: React.FC<{ size?: number }> = ({ size = 90 }) => (
  <svg width={size} height={size} viewBox="0 0 54 54">
    <circle cx={27} cy={27} r={27} fill={RED} />
    <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={7} fill="none" strokeLinecap="round" />
  </svg>
);

const Strike: React.FC<{ s: number; children: React.ReactNode; color?: string }> = ({ s, children, color = RED }) => {
  const f = useCurrentFrame();
  const p = ease(f, s, 12);
  return (
    <div style={{ position: 'relative', display: 'inline-block' }}>
      {children}
      <div style={{ position: 'absolute', left: -6, top: '56%', height: 9, width: `calc(${p * 100}% + 12px)`, background: color, borderRadius: 5, transform: 'translateY(-50%) rotate(-2deg)', transformOrigin: 'left center' }} />
    </div>
  );
};

/** Amber ring around its children once frame `s` passes. */
const Ring: React.FC<{ s: number; children: React.ReactNode; color?: string }> = ({ s, children, color = ORG }) => {
  const f = useCurrentFrame();
  const p = ease(f, s, 10);
  return <span style={{ display: 'inline-block', border: `6px solid ${p > 0.02 ? color : 'transparent'}`, borderRadius: 22, padding: '0 14px', opacity: 1, transform: `scale(${1 + 0.05 * (1 - p)})` }}>{children}</span>;
};

const Box: React.FC<{ x: number; y: number; w: number; h: number; color: string; bg?: string; s?: number; e?: number; children?: React.ReactNode }> = ({ x, y, w, h, color, bg, s = -99, e = INF, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, s, 12) * (1 - ease(f, e, 10));
  if (p < 0.003) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', border: `5px solid ${color}`, background: bg ?? 'transparent', borderRadius: 28, opacity: p }}>{children}</div>;
};

type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; end?: number }> = ({ x, y, parts, size = 64, center = false, end = INF }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y - size * 0.7, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          {typeof t === 'string' ? <Tex tex={/^= ./.test(t) ? `{}${t}` : t} size={size} /> : t}
        </span>
      ))}
    </div>
  );
};

// ---------- figure: three locked roots, squared ----------
const LOCK_X = [560, 960, 1360];
const TOP_Y = 330;
const BOT_Y = 610;
const LockGlyph: React.FC<{ rot: number }> = ({ rot }) => (
  <div style={{ position: 'absolute', right: -26, top: -34, width: 76, height: 76, borderRadius: '50%', background: '#fff', boxShadow: '0 3px 10px rgba(30,40,80,0.18)', display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `rotate(${rot}deg)` }}>
    <svg width={44} height={52} viewBox="0 0 40 48">
      <path d="M10 22 V14 a10 10 0 0 1 20 0 V22" stroke={C.ink} strokeWidth={5} fill="none" strokeLinecap="round" />
      <rect x={4} y={22} width={32} height={24} rx={5} fill={ORG} />
    </svg>
  </div>
);
const FigChip: React.FC<{ x: number; y: number; tex: string; bg: string; scale?: number; lock?: number }> = ({ x, y, tex, bg, scale = 1, lock }) => (
  <div style={{ position: 'absolute', left: x - 75, top: y - 65, width: 150, height: 130, boxSizing: 'border-box', paddingTop: tex.includes('^') ? 20 : 0, borderRadius: 30, background: bg, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${scale})`, boxShadow: '0 5px 16px rgba(30,40,80,0.16)' }}>
    <T tex={tex} size={90} color="#fff" />
    {lock !== undefined && <LockGlyph rot={lock} />}
  </div>
);
type LocksProps = {
  cx: number; cy: number; s: number;
  top?: number[]; // frames the r, s, t chips appear
  bot?: number[]; // frames the arrows run and r², s², t² appear (omit = hidden)
  labels?: boolean;
  shake?: [number, number];
  pulse?: number[];
  e?: number;
};
const Locks: React.FC<LocksProps> = ({ cx, cy, s, top = [-99, -99, -99], bot, labels, shake, pulse = [], e = INF }) => {
  const f = useCurrentFrame();
  const o = 1 - ease(f, e, 10);
  if (o < 0.003) return null;
  const sh = shake ? ease(f, shake[0], 4) * (1 - ease(f, shake[1], 6)) : 0;
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transform: `translate(${cx - 960}px, ${cy - 470}px) scale(${s})`, transformOrigin: '960px 470px', opacity: o }}>
      {labels && (
        <>
          <div style={{ position: 'absolute', left: 250, top: TOP_Y, transform: 'translate(-50%,-50%)', fontSize: 52, fontWeight: 800, color: C.muted, whiteSpace: 'nowrap' }}>first cubic</div>
          {bot && <div style={{ position: 'absolute', left: 250, top: BOT_Y, transform: 'translate(-50%,-50%)', fontSize: 64, fontWeight: 900, color: C.muted }}>Q</div>}
        </>
      )}
      {LOCK_X.map((x, i) => {
        const p = pop(f, top[i]);
        if (p < 0.003) return null;
        const pl = pulse[i] !== undefined ? ease(f, pulse[i], 6) * (1 - ease(f, pulse[i] + 16, 10)) : 0;
        const rot = Math.sin(f / 1.7 + i * 1.9) * 9 * sh;
        return (
          <div key={i}>
            <FigChip x={x} y={TOP_Y} tex={['r', 's', 't'][i]} bg={VIO} scale={p} lock={rot} />
            {pl > 0.01 && <div style={{ position: 'absolute', left: x - 100, top: TOP_Y - 90, width: 200, height: 180, borderRadius: 44, border: `8px solid ${ORG}`, opacity: pl, boxSizing: 'border-box' }} />}
          </div>
        );
      })}
      {bot &&
        LOCK_X.map((x, i) => {
          const a = ease(f, bot[i], 12);
          if (a < 0.003) return null;
          const y1 = TOP_Y + 65 + 14;
          const y2 = BOT_Y - 65 - 14;
          const yy = y1 + (y2 - y1) * a;
          return (
            <div key={i}>
              <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
                <line x1={x} y1={y1} x2={x} y2={yy - (a > 0.9 ? 8 : 0)} stroke={C.ink} strokeWidth={8} strokeLinecap="round" />
                {a > 0.9 && <polygon points={`${x - 20},${y2 - 26} ${x + 20},${y2 - 26} ${x},${y2}`} fill={C.ink} />}
              </svg>
              {labels && <div style={{ position: 'absolute', left: x + 26, top: 470, transform: 'translateY(-50%)', fontSize: 52, fontWeight: 800, color: C.muted, opacity: a }}>square</div>}
              <FigChip x={x} y={BOT_Y} tex={`${['r', 's', 't'][i]}^2`} bg={GRN} scale={pop(f, bot[i] + 10)} />
            </div>
          );
        })}
    </div>
  );
};

// ---------- choices ----------
const CHOICES = ['−9', '−1', '1', '9', '10'];
const Chips: React.FC<{ x0: number; y: number; w?: number; gap?: number; starts: number[]; hl?: number[]; lit?: number; litAt?: number }> = ({ x0, y, w = 190, gap = 12, starts, hl = [], lit, litAt = 0 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {CHOICES.map((c, i) => {
        const p = ease(f, starts[i] ?? -99, 10);
        if (p < 0.003) return null;
        const l = lit === i ? ease(f, litAt, 12) : 0;
        const h = hl[i] !== undefined && f >= hl[i] && f < Math.min(hl[i] + 40, hl[i + 1] ?? INF);
        return (
          <div key={c} style={{ position: 'absolute', left: x0 + i * (w + gap), top: y, width: w, height: 96, opacity: p, transform: `translateY(${(1 - p) * 16}px)`, boxSizing: 'border-box', background: l > 0.4 ? 'rgba(33,196,93,0.16)' : h ? 'rgba(60,131,246,0.14)' : C.card, borderRadius: 22, border: `${l > 0.4 ? 8 : 5}px solid ${l > 0.4 ? OK : h ? BLU : GREYB}`, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ fontSize: 48, fontWeight: 800, color: C.muted }}>{'ABCDE'[i]}</span>
            <span style={{ fontSize: 56, fontWeight: 900, color: C.ink }}>{c}</span>
            {l > 0.01 && (
              <div style={{ position: 'absolute', right: -18, top: -28, opacity: l, transform: `scale(${0.6 + 0.4 * l})` }}>
                <Ck size={62} />
              </div>
            )}
          </div>
        );
      })}
    </>
  );
};

// ---------- the question card (question, try1) ----------
const QCard: React.FC<{ x: number; y?: number; w?: number; act?: number; ringAt?: number }> = ({ x, y = 120, w = 1080, act = -1, ringAt = INF }) => {
  const part = (i: number): React.CSSProperties => ({ background: act === i ? 'rgba(60,131,246,0.13)' : 'transparent', borderRadius: 16, padding: '4px 14px', margin: '2px 0' });
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', padding: '18px 22px', textAlign: 'center', fontSize: 48, fontWeight: 600, lineHeight: 1.3 }}>
      <div style={{ ...part(0), padding: '4px 0', whiteSpace: 'nowrap' }}>
        The three roots of this equation are <T tex="r" size={56} />, <T tex="s" size={56} /> and <T tex="t" size={56} />.
      </div>
      <div style={part(1)}>
        <T tex="x^3 - 3x^2 + 4x - 1 = 0" size={60} />
      </div>
      <div style={part(2)}>
        A cubic <T tex="Q(x)" size={56} />, with leading coefficient <T tex="1" size={56} />, has roots <T tex="r^2" size={56} />, <T tex="s^2" size={56} /> and <T tex="t^2" size={56} />.
      </div>
      <div style={part(3)}>
        What is{' '}
        <Ring s={ringAt}>
          <T tex="Q(1)" size={60} />
        </Ring>
        ?
      </div>
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const one = wf(scene, 0, 'one');
  const wrong = wf(scene, 0, 'wrong');
  return (
    <AbsoluteFill>
      <Fd x={900} y={170} s={one}>
        <Strike s={wrong}>
          <T tex="Q(1) = 1" size={96} />
        </Strike>
      </Fd>
      <Fd x={1290} y={170} s={wrong}>
        <Cross size={96} />
      </Fd>
      <Locks cx={960} cy={500} s={1} bot={[-99, -99, -99]} labels shake={[wf(scene, 1, 'hidden'), wf(scene, 1, 'them')]} />
    </AbsoluteFill>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number) => at(scene, i, 0);
  const act = [0, 1, 2, 3, 4].find((i) => f >= l(i) && f < l(i + 1)) ?? -1;
  const starts = [0.02, 0.03, 0.04, 0.05, 0.06].map((t) => at(scene, 0, t));
  const hl = [wf(scene, 4, 'negative nine'), wf(scene, 4, 'negative one'), wf(scene, 4, 'negative one one', 2), wf(scene, 4, 'one nine', 1), wf(scene, 4, 'ten')];
  return (
    <AbsoluteFill>
      <Locks cx={410} cy={400} s={0.62} pulse={[wf(scene, 0, 'r'), wf(scene, 0, 's'), wf(scene, 0, 't')]} bot={[wf(scene, 2, 'r squared'), wf(scene, 2, 's squared'), wf(scene, 2, 't squared')]} />
      <QCard x={800} act={act} ringAt={wf(scene, 3, 'q of one')} />
      <Chips x0={800} y={715} w={206} starts={starts} hl={hl} />
    </AbsoluteFill>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const eqS = wf(scene, 0, 'makes');
  const x3 = wf(scene, 1, 'x cubed');
  const comp = wf(scene, 2, 'complex');
  return (
    <AbsoluteFill>
      <Fd x={960} y={150} s={wf(scene, 0, 'a root')} e={eqS}>
        <Pill bg={VIO} size={64}>r</Pill>
      </Fd>
      <Fd x={960} y={150} s={eqS}>
        <T tex={`${or('r')}^3 - 3${or('r')}^2 + 4${or('r')} - 1 = 0`} size={72} />
      </Fd>
      <Fd x={640} y={272} s={wf(scene, 1, 'q starts')}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <T tex="Q(x) =" size={72} />
          <Ring s={x3}>
            <T tex="x^3" size={72} />
          </Ring>
          <T tex="+ \cdots" size={72} />
        </div>
      </Fd>
      <Fd x={1380} y={272} s={wf(scene, 1, 'no other')}>
        <Pill bg={ORG} size={48} outline>nothing else in front</Pill>
      </Fd>
      <Fd x={640} y={384} s={wf(scene, 2, 'messy decimal')}>
        <Pill bg={RED} size={48} outline>1 messy decimal</Pill>
      </Fd>
      <Fd x={1290} y={384} s={comp}>
        <Pill bg={BLU} size={48} outline>2 complex numbers</Pill>
      </Fd>
      <Locks cx={960} cy={655} s={0.86} bot={[0, 0, 0]} shake={[wf(scene, 2, 'messy'), wf(scene, 2, 'numbers')]} />
    </AbsoluteFill>
  );
};

// ---------- pause ----------
const Try1: SceneComponent = ({ scene }) => (
  <AbsoluteFill>
    <QCard x={40} />
    <Chips x0={40} y={715} w={206} starts={[0, 0, 0, 0, 0]} />
    <Locks cx={1500} cy={235} s={0.56} bot={[0, 0, 0]} />
    <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.8)', transformOrigin: '1500px 640px' }}>
      <Countdown scene={scene} seconds={5} x={1500} y={640} tick={TICK} />
    </div>
  </AbsoluteFill>
);

// ---------- the two bracket boxes (sol1-split L5 .. sol1-finish) ----------
const GB_Y = 130;
const PB_Y = 270;
const BOX_H = 120;
const BOX_W = 1180;
type Lab = [number, string][];
const SideLabel: React.FC<{ y: number; items: Lab; color: string }> = ({ y, items, color }) => {
  const f = useCurrentFrame();
  const cur = [...items].reverse().find(([s]) => f >= s);
  if (!cur) return null;
  const p = ease(f, cur[0], 12);
  return (
    <div style={{ position: 'absolute', left: 1590, top: y, transform: `translate(-50%,-50%) scale(${0.85 + 0.15 * p})`, opacity: p, whiteSpace: 'nowrap' }}>
      <T tex={cur[1]} size={64} color={color} />
    </div>
  );
};
const TwoBoxes: React.FC<{ g: number; gb: number[]; p: number; pb: number[]; gl?: Lab; pl?: Lab; e?: number }> = ({ g, gb, p, pb, gl = [], pl = [], e = INF }) => (
  <G e={e}>
    <Box x={60} y={GB_Y} w={BOX_W} h={BOX_H} color={GRN} bg="rgba(12,194,129,0.07)" s={g} />
    <Box x={60} y={PB_Y} w={BOX_W} h={BOX_H} color={VIO} bg="rgba(123,97,255,0.07)" s={p} />
    <Fd x={290} y={GB_Y + BOX_H / 2} s={g}>
      <Pill bg={GRN} size={48} style={{ padding: '0 22px' }}>minus brackets</Pill>
    </Fd>
    <Fd x={290} y={PB_Y + BOX_H / 2} s={p}>
      <Pill bg={VIO} size={48} style={{ padding: '0 22px' }}>plus brackets</Pill>
    </Fd>
    <Fd x={850} y={GB_Y + BOX_H / 2} s={gb[0]}>
      <div style={{ display: 'flex', gap: 6 }}>
        {['r', 's', 't'].map((v, i) => (
          <Fd key={v} x={0} y={0} s={gb[i]} style={{ position: 'relative', left: 0, top: 0, transform: 'none' }}>
            <T tex={gr(`(1 - ${v})`)} size={64} />
          </Fd>
        ))}
      </div>
    </Fd>
    <Fd x={850} y={PB_Y + BOX_H / 2} s={pb[0]}>
      <div style={{ display: 'flex', gap: 6 }}>
        {['r', 's', 't'].map((v, i) => (
          <Fd key={v} x={0} y={0} s={pb[i]} style={{ position: 'relative', left: 0, top: 0, transform: 'none' }}>
            <T tex={vi(`(1 + ${v})`)} size={64} />
          </Fd>
        ))}
      </div>
    </Fd>
    <SideLabel y={GB_Y + BOX_H / 2} items={gl} color={GRN} />
    <SideLabel y={PB_Y + BOX_H / 2} items={pl} color={VIO} />
  </G>
);

// ---------- sol1-split ----------
const Sol1Split: SceneComponent = ({ scene }) => {
  const l = (i: number) => at(scene, i, 0);
  const brk = [0, 1, 2].map((k) => wf(scene, 1, 'x minus', 1, 0, k));
  const BX = [700, 1010, 1320];
  const RT = ['r', 's', 't'];
  const bs = [wf(scene, 5, 'three minus brackets'), wf(scene, 5, 'three plus brackets')];
  return (
    <AbsoluteFill>
      <G e={l(5)}>
        <Fd x={290} y={190} s={wf(scene, 0, 'roots of q')} e={l(2)}>
          <Txt size={48} color={C.muted}>roots of Q</Txt>
        </Fd>
        {BX.map((x, k) => (
          <FlyChip key={k} x={x} y0={190} y1={330} s={brk[k]} first={wf(scene, 0, 'roots of q', 2, 6 * k)} tex={`${RT[k]}^2`} />
        ))}
        <Fd x={400} y={330} s={wf(scene, 1, 'q of x')} e={l(3)}>
          <T tex="Q(x) =" size={72} />
        </Fd>
        {BX.map((x, k) => (
          <Fd key={k} x={x} y={330} s={brk[k]} e={l(3)}>
            <T tex={`(x - ${gr(`${RT[k]}^2`)})`} size={72} />
          </Fd>
        ))}
        <EqSplit
          x={370}
          y={480}
          size={72}
          parts={[
            ['Q(1) =', wf(scene, 2, 'plug in one')],
            [`(1 - ${gr('r^2')})`, wf(scene, 2, 'one minus r')],
            [`(1 - ${gr('s^2')})`, wf(scene, 2, 'others match')],
            [`(1 - ${gr('t^2')})`, wf(scene, 2, 'others match', 0, 10)],
          ]}
        />
        <EqSplit
          x={270}
          y={640}
          size={72}
          parts={[
            ['1 - r^2 =', wf(scene, 3, 'one is one squared')],
            ['1^2 - r^2', wf(scene, 3, 'one squared', 1)],
          ]}
        />
        <Fd x={1470} y={640} s={wf(scene, 3, 'difference')}>
          <Pill bg={BLU} size={48} outline>difference of two squares</Pill>
        </Fd>
        <EqSplit
          x={270}
          y={780}
          size={72}
          parts={[
            ['=', wf(scene, 4, 'it splits')],
            [gr('(1 - r)'), wf(scene, 4, 'one minus r')],
            [vi('(1 + r)'), wf(scene, 4, 'one plus r')],
          ]}
        />
      </G>
      <Fd x={60} y={500} left s={l(5)}>
        <T tex={`Q(1) = (1 - ${gr('r^2')})(1 - ${gr('s^2')})(1 - ${gr('t^2')})`} size={64} />
      </Fd>
      <Fd x={60} y={630} left s={wf(scene, 5, 'six brackets')}>
        <T tex={`= ${RT.map((v) => gr(`(1 - ${v})`) + vi(`(1 + ${v})`)).join('')}`} size={64} />
      </Fd>
      <TwoBoxes
        g={bs[0]}
        gb={[bs[0], bs[0] + 5, bs[0] + 10]}
        p={bs[1]}
        pb={[bs[1], bs[1] + 5, bs[1] + 10]}
      />
    </AbsoluteFill>
  );
};

const FlyChip: React.FC<{ x: number; y0: number; y1: number; s: number; first: number; tex: string }> = ({ x, y0, y1, s, first, tex }) => {
  const f = useCurrentFrame();
  const a = ease(f, first, 10);
  const m = ease(f, s, 14);
  const o = a * (1 - ease(f, s + 8, 8));
  if (o < 0.003) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y0 + (y1 - y0) * m, transform: 'translate(-50%,-50%)', opacity: o, background: GRN, borderRadius: 24, padding: '2px 34px', whiteSpace: 'nowrap' }}>
      <T tex={tex} size={64} color="#fff" />
    </div>
  );
};

// ---------- sol1-key ----------
const Arrow: React.FC<{ s: number; e?: number; yFrom: number; yTo: number; xFrom: number; color: string }> = ({ s, e = INF, yFrom, yTo, xFrom, color }) => {
  const f = useCurrentFrame();
  const p = ease(f, s, 14) * (1 - ease(f, e, 10));
  if (p < 0.003) return null;
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: p }}>
      <path d={`M ${xFrom} ${yFrom} H 1290 V ${yTo} H 1280`} stroke={color} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <polygon points={`1250,${yTo} 1282,${yTo - 18} 1282,${yTo + 18}`} fill={color} />
    </svg>
  );
};

const Sol1Key: SceneComponent = ({ scene }) => {
  const l = (i: number) => at(scene, i, 0);
  const xm = [0, 1, 2].map((k) => wf(scene, 1, 'x minus', 0, 0, k));
  const om = [0, 1, 2].map((k) => wf(scene, 2, 'one minus', 0, 0, k));
  const plug = wf(scene, 4, 'plug in negative one');
  const sgn = [wf(scene, 6, 'three'), wf(scene, 6, 'minus'), wf(scene, 6, 'signs')];
  return (
    <AbsoluteFill>
      <TwoBoxes
        g={-99}
        gb={[-99, -99, -99]}
        p={-99}
        pb={[-99, -99, -99]}
        gl={[[wf(scene, 3, 'p of one'), '= P(1)']]}
        pl={[[wf(scene, 7, 'negative of'), '= -P(-1)']]}
      />
      {/* rows A, B, C */}
      <EqSplit x={60} y={490} size={64} end={l(4)} parts={[['P(x) = x^3 - 3x^2 + 4x - 1', wf(scene, 0, 'p of x')]]} />
      <EqSplit
        x={60}
        y={600}
        size={64}
        end={l(4)}
        parts={[
          ['P(x) =', wf(scene, 1, 'p of x')],
          ['(x - r)', xm[0]],
          ['(x - s)', xm[1]],
          ['(x - t)', xm[2]],
        ]}
      />
      <EqSplit
        x={60}
        y={710}
        size={64}
        end={l(4)}
        parts={[
          ['P(1) =', wf(scene, 2, 'plug in x')],
          [gr('(1 - r)'), om[0]],
          [gr('(1 - s)'), om[1]],
          [gr('(1 - t)'), om[2]],
        ]}
      />
      <Arrow s={wf(scene, 3, 'multiply')} e={l(4)} xFrom={1070} yFrom={710} yTo={GB_Y + BOX_H / 2} color={GRN} />
      {/* rows D, E, F */}
      <EqSplit
        x={60}
        y={490}
        size={64}
        end={l(7)}
        parts={[
          ['P(-1) =', plug],
          [
            <Ring key="r" s={wf(scene, 4, 'first bracket')}>
              <T tex="(-1 - r)" size={64} />
            </Ring>,
            plug + 4,
          ],
          ['(-1 - s)', plug + 8],
          ['(-1 - t)', plug + 12],
        ]}
      />
      <EqSplit
        x={60}
        y={620}
        size={64}
        end={l(7)}
        parts={[
          ['-1 - r =', wf(scene, 5, "that's")],
          ['-(1 + r)', wf(scene, 5, 'one plus r')],
        ]}
      />
      <Fd x={1130} y={620} s={wf(scene, 5, 'all three')} e={l(7)}>
        <Pill bg={ORG} size={48} outline>same for s and t</Pill>
      </Fd>
      <EqSplit
        x={60}
        y={750}
        size={72}
        end={l(7)}
        parts={[
          [`${'(-)'}`, sgn[0]],
          ['(-)', sgn[0] + 8],
          ['(-)', sgn[0] + 16],
          [<span key="eq" style={{ color: RED }}><T tex="= \,-" size={72} color={RED} /></span>, wf(scene, 6, 'one minus sign', 0)],
        ]}
      />
      <EqSplit
        x={60}
        y={600}
        size={64}
        parts={[
          ['P(-1) = -', wf(scene, 7, 'so')],
          [vi('(1 + r)(1 + s)(1 + t)'), wf(scene, 7, 'three plus')],
        ]}
      />
      <Arrow s={wf(scene, 7, 'negative of')} xFrom={1190} yFrom={600} yTo={PB_Y + BOX_H / 2} color={VIO} />
    </AbsoluteFill>
  );
};

// ---------- sol1-finish ----------
const Sol1Finish: SceneComponent = ({ scene }) => {
  const l = (i: number) => at(scene, i, 0);
  const one = sq(scene, 0, 'one three four one one', 'p of one is');
  const neg = sq(scene, 1, 'one three four one nine', 'p of negative one is minus');
  const end3 = lineEnd(scene, 3);
  const dAt = wf(scene, 3, 'choice d');
  return (
    <AbsoluteFill>
      <TwoBoxes
        g={-99}
        gb={[-99, -99, -99]}
        p={-99}
        pb={[-99, -99, -99]}
        gl={[[-99, '= P(1)'], [one[4], '= P(1) = 1']]}
        pl={[[-99, '= -P(-1)'], [wf(scene, 2, 'positive nine', 1), '= -(-9) = 9']]}
      />
      <EqSplit
        x={60}
        y={480}
        size={72}
        end={l(2)}
        parts={[
          ['P(1) =', wf(scene, 0, 'p of one')],
          ['1', one[0]],
          ['{}- 3', one[1]],
          ['{}+ 4', one[2]],
          ['{}- 1', one[3]],
          ['= 1', one[4]],
        ]}
      />
      <EqSplit
        x={60}
        y={590}
        size={72}
        end={l(3)}
        parts={[
          ['P(-1) =', wf(scene, 1, 'p of negative one')],
          ['-1', neg[0] - 8],
          ['{}- 3', neg[1] - 8],
          ['{}- 4', neg[2] - 8],
          ['{}- 1', neg[3] - 8],
          ['= -9', wf(scene, 1, 'minus nine', 1)],
        ]}
      />
      <Fd x={1470} y={480} s={wf(scene, 0, 'p of one')} e={l(2)}>
        <T tex="P(x) = x^3 - 3x^2 + 4x - 1" size={56} color={C.muted} />
      </Fd>
      <Fd x={60} y={700} left s={wf(scene, 1, 'minus one', 0)} e={l(2)}>
        <div style={{ display: 'flex', gap: 28 }}>
          {[
            ['x^3', '-1', neg[0]],
            ['-3x^2', '-3', neg[1]],
            ['4x', '-4', neg[2]],
          ].map(([a, b, s]) => (
            <Fd key={a} x={0} y={0} s={Number(s)} style={{ position: 'relative', left: 0, top: 0, transform: 'none' }}>
              <div style={{ background: C.card, border: `4px solid ${GREYB}`, borderRadius: 20, padding: '2px 22px' }}>
                <T tex={`${a} \\to ${b}`} size={56} />
              </div>
            </Fd>
          ))}
        </div>
      </Fd>
      <EqSplit
        x={60}
        y={750}
        size={72}
        end={l(3)}
        parts={[
          ['-(-9)', wf(scene, 2, 'flip the sign')],
          ['= +9', wf(scene, 2, 'positive nine', 1)],
        ]}
      />
      <EqSplit
        x={960}
        y={540}
        size={96}
        center
        parts={[
          ['Q(1) = 1 \\times 9', wf(scene, 3, 'so q of one')],
          [<T key="r" tex="{}= 9" size={96} color={OK} />, wf(scene, 3, 'which is nine', 2)],
        ]}
      />
      <Chips x0={960 - (5 * 200 + 4 * 16) / 2} y={680} w={200} gap={16} starts={range(5).map(() => l(3))} lit={3} litAt={dAt} />
      <Sequence from={end3} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      <Confetti x={960} y={540} start={end3} seed={4} />
    </AbsoluteFill>
  );
};

// ---------- sol2 ----------
type Tk = { a: string; b: string; ax: number; bx: number; odd: boolean };
const TOKS: Tk[] = [
  { a: 'x^3', b: 'x^3', ax: 600, bx: 685, odd: true },
  { a: '-3x^2', b: '3x^2', ax: 790, bx: 1090, odd: false },
  { a: '+4x', b: '+4x', ax: 990, bx: 825, odd: true },
  { a: '-1', b: '+1', ax: 1140, bx: 1230, odd: false },
];
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number) => at(scene, i, 0);
  const slide = wf(scene, 1, 'put');
  const mv = ease(f, slide + 10, 36);
  const swap = mv > 0.5;
  const Y_PY = 'y(y + 4)^2 = (3y + 1)^2';
  const rts = ['r', 's', 't'].map((v) => wf(scene, 7, `${v} squared`));
  const hid = l(7);
  return (
    <AbsoluteFill>
      {/* the cubic, then the two sides */}
      <G s={wf(scene, 0, 'build')} e={l(2)}>
        {TOKS.map((t, i) => {
          const x = t.ax + (t.bx - t.ax) * mv;
          const y = 200 - (t.odd ? 0 : 36 * Math.sin(Math.PI * mv));
          return (
            <div key={i} style={{ position: 'absolute', left: x, top: y, transform: 'translate(-50%,-50%)', whiteSpace: 'nowrap' }}>
              <T tex={swap ? t.b : t.a} size={72} color={t.odd ? ORG : BLU} />
            </div>
          );
        })}
        <div style={{ position: 'absolute', left: 1290, top: 200, transform: 'translate(-50%,-50%)', opacity: 1 - ease(f, slide + 14, 10) }}>
          <T tex="= 0" size={72} />
        </div>
        <div style={{ position: 'absolute', left: 965, top: 200, transform: 'translate(-50%,-50%)', opacity: ease(f, slide + 24, 10) }}>
          <T tex="=" size={72} />
        </div>
      </G>
      <Fd x={770} y={285} s={wf(scene, 1, 'odd powers')} e={l(2)}>
        <Txt size={48} color={ORG}>odd powers</Txt>
      </Fd>
      <Fd x={1170} y={285} s={wf(scene, 1, 'even powers')} e={l(2)}>
        <Txt size={48} color={BLU}>even powers</Txt>
      </Fd>
      <Fd x={960} y={200} s={l(2)} e={hid}>
        <T tex="x^3 + 4x = 3x^2 + 1" size={72} />
      </Fd>
      <Fd x={960} y={330} s={wf(scene, 3, 'the left side')} e={hid}>
        <T tex="x(x^2 + 4) = 3x^2 + 1" size={72} />
      </Fd>
      <Fd x={960} y={460} s={wf(scene, 4, 'square both')} e={hid}>
        <T tex={`${or('x^2')}(${or('x^2')} + 4)^2 = (3${or('x^2')} + 1)^2`} size={72} />
      </Fd>
      <Fd x={1600} y={460} s={wf(scene, 4, 'call it y')} e={hid}>
        <Pill bg={ORG} size={48}>x² = y</Pill>
      </Fd>
      <Fd x={960} y={590} s={wf(scene, 5, 'y times')} e={hid}>
        <T tex={Y_PY} size={72} />
      </Fd>
      <Fd x={700} y={720} s={wf(scene, 6, 'move everything')} e={l(8)}>
        <T tex="y(y + 4)^2 - (3y + 1)^2 = 0" size={64} />
      </Fd>
      <Fd x={1560} y={720} s={wf(scene, 6, 'starts with')} e={hid}>
        <Pill bg={VIO} size={48} outline>starts with y³</Pill>
      </Fd>
      <Fd x={960} y={300} s={rts[0]} e={l(8)}>
        <T tex="x = r \;\Rightarrow\; y = r^2" size={72} />
      </Fd>
      {/* roots drop onto the row */}
      <G s={rts[0] - 4} e={l(8)}>
        {rts.map((s, k) => {
          const p = ease(f, s, 14);
          return (
            <div key={k} style={{ position: 'absolute', left: 660 + 300 * k, top: 580 - (1 - p) * 140, transform: 'translate(-50%,-50%)', opacity: p, background: GRN, borderRadius: 24, padding: '2px 34px' }}>
              <T tex={`${['r', 's', 't'][k]}^2`} size={64} color="#fff" />
            </div>
          );
        })}
      </G>
      <Fd x={960} y={470} s={wf(scene, 7, 'three different')} e={l(8)}>
        <Pill bg={ORG} size={48} outline>three different numbers</Pill>
      </Fd>
      <Fd x={960} y={200} s={wf(scene, 8, 'this must be')} e={l(12)}>
        <T tex="Q(y) = y(y + 4)^2 - (3y + 1)^2" size={64} />
      </Fd>
      <Fd x={960} y={500} s={wf(scene, 8, 'at most')} e={l(9)}>
        <Pill bg={BLU} size={48} outline>a cubic: at most 3 roots</Pill>
      </Fd>
      {/* plug in y = 1 */}
      <Fd x={960} y={300} s={wf(scene, 9, 'plug in y')} e={l(12)}>
        <T tex="y = 1" size={64} color={ORG} />
      </Fd>
      <Fd x={480} y={400} s={wf(scene, 9, 'left part')} e={l(12)}>
        <T tex="y(y + 4)^2" size={64} />
      </Fd>
      <Fd x={480} y={500} s={wf(scene, 9, 'one times')} e={l(12)}>
        <T tex="1 \times (1 + 4)^2" size={64} />
      </Fd>
      <Fd x={480} y={600} s={wf(scene, 9, 'five squared')} e={l(12)}>
        <T tex={`= 1 \\times ${or('5')}^2`} size={64} />
      </Fd>
      <Fd x={480} y={700} s={wf(scene, 9, 'twenty five')} e={l(12)}>
        <T tex="= 25" size={64} />
      </Fd>
      <Fd x={1400} y={400} s={wf(scene, 10, 'right part')} e={l(12)}>
        <T tex="(3y + 1)^2" size={64} />
      </Fd>
      <EqSplit x={1400} y={500} center end={l(12)} parts={[['3 + 1', wf(scene, 10, 'three plus one')], ['= 4', wf(scene, 10, 'four')]]} />
      <EqSplit x={1400} y={600} center end={l(12)} parts={[['4^2', wf(scene, 10, 'squared')], ['= 16', wf(scene, 10, 'sixteen')]]} />
      <EqSplit
        x={960}
        y={790}
        size={80}
        center
        end={l(12)}
        parts={[
          ['25 - 16', wf(scene, 11, 'twenty five')],
          ['= 9', wf(scene, 11, 'nine again')],
          [<Ck key="ck" size={70} />, wf(scene, 11, 'nine again')],
        ]}
      />
      {/* Q(3): which method needs square roots? */}
      <Fd x={960} y={170} s={wf(scene, 12, 'q of three')}>
        <T tex="Q(3)" size={80} />
      </Fd>
      <Fd x={520} y={470} s={wf(scene, 12, 'when would')}>
        <div style={{ width: 800, height: 440, boxSizing: 'border-box', background: C.card, border: `6px solid ${GRN}`, borderRadius: 32, padding: 30, textAlign: 'center', boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
          <Txt size={56} color={GRN} weight={900}>Solution 1</Txt>
          <div style={{ marginTop: 26, display: 'flex', justifyContent: 'center' }}>
            <Strike s={wf(scene, 12, 'square root')}>
              <T tex="\sqrt{3}" size={110} />
            </Strike>
          </div>
          <div style={{ marginTop: 26 }}>
            <Txt size={48} color={C.muted}>needs a square root</Txt>
          </div>
        </div>
      </Fd>
      <Fd x={1400} y={470} s={wf(scene, 12, 'for something')}>
        <div style={{ width: 800, height: 440, boxSizing: 'border-box', background: C.card, border: `6px solid ${VIO}`, borderRadius: 32, padding: 30, textAlign: 'center', boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
          <Txt size={56} color={VIO} weight={900}>Solution 2</Txt>
          <div style={{ marginTop: 26 }}>
            <T tex="y = 3" size={110} />
          </div>
          <div style={{ marginTop: 26 }}>
            <Txt size={48} color={C.muted}>no square roots at all</Txt>
          </div>
        </div>
      </Fd>
    </AbsoluteFill>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ x: number; y: number; s: number; letter: string; val: string; children: React.ReactNode }> = ({ x, y, s, letter, val, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, s, 12);
  if (p < 0.003) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y + (1 - p) * 20, width: 880, height: 350, boxSizing: 'border-box', background: C.card, border: `5px solid ${RED}`, borderRadius: 28, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: p }}>
      <div style={{ position: 'absolute', left: 26, top: 14 }}>
        <Pill bg={RED} size={48} style={{ padding: '0 28px' }}>{letter}  {val}</Pill>
      </div>
      {children}
    </div>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const st = [0, 1, 2, 3].map((i) => at(scene, i, 0.02));
  return (
    <AbsoluteFill>
      {/* C: stops at P(1) */}
      <TrapCard x={60} y={125} s={st[0]} letter="C" val="1">
        <Fd x={230} y={190} s={wf(scene, 0, 'stops')}>
          <div style={{ border: `6px solid ${GRN}`, borderRadius: 22, padding: '4px 22px', background: 'rgba(12,194,129,0.1)' }}>
            <T tex="P(1) = 1" size={60} />
          </div>
        </Fd>
        <Fd x={650} y={190} s={wf(scene, 0, 'only')}>
          <div style={{ border: `6px dashed ${GREYB}`, borderRadius: 22, padding: '4px 22px' }}>
            <T tex={gy('-P(-1)')} size={60} />
          </div>
        </Fd>
        <Fd x={440} y={290} s={wf(scene, 0, 'only')}>
          <Txt size={48} color={RED}>plus brackets left out</Txt>
        </Fd>
      </TrapCard>
      {/* A: no sign flip */}
      <TrapCard x={980} y={125} s={st[1]} letter="A" val="−9">
        <Fd x={440} y={125} s={wf(scene, 1, 'forgets')}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
            <T tex="1 \times {}" size={64} />
            <Ring s={wf(scene, 1, 'forgets', 0, 8)} color={RED}>
              <T tex="(-9)" size={64} />
            </Ring>
          </div>
        </Fd>
        <Fd x={440} y={214} s={wf(scene, 1, 'forgets', 0, 4)}>
          <Txt size={48} color={RED}>no sign flip</Txt>
        </Fd>
        <Fd x={440} y={290} s={wf(scene, 1, 'three flips')}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <T tex="(-)(-)(-)" size={56} />
            <span style={{ opacity: ease(f, wf(scene, 1, 'one minus sign'), 10) }}>
              <T tex="= -" size={56} color={OK} />
            </span>
          </div>
        </Fd>
      </TrapCard>
      {/* E: adds */}
      <TrapCard x={60} y={485} s={st[2]} letter="E" val="10">
        <Fd x={440} y={185} s={wf(scene, 2, 'adding')}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <T tex="1" size={72} />
            <span style={{ border: `7px solid ${RED}`, borderRadius: '50%', padding: '0 14px' }}>
              <T tex="+" size={72} color={RED} />
            </span>
            <T tex="9 = 10" size={72} />
          </div>
        </Fd>
        <Fd x={440} y={280} s={wf(scene, 2, 'instead')}>
          <Txt size={48} color={RED}>adds, doesn’t multiply</Txt>
        </Fd>
      </TrapCard>
      {/* B: Q(0) */}
      <TrapCard x={980} y={485} s={st[3]} letter="B" val="−1">
        <Fd x={440} y={185} s={wf(scene, 3, 'plugging zero')}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
            <Ring s={wf(scene, 3, 'plugging zero', 0, 10)} color={RED}>
              <T tex="Q(0)" size={60} />
            </Ring>
            <T tex="= 0 \times 4^2 - 1^2 = -1" size={60} />
          </div>
        </Fd>
        <Fd x={440} y={290} s={wf(scene, 3, 'we need')}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <Txt size={48} color={RED}>wrong input, we need</Txt>
            <T tex="Q(1)" size={60} color={OK} />
          </div>
        </Fd>
      </TrapCard>
    </AbsoluteFill>
  );
};

// ---------- variant ----------
const VEQ = 'x^3 - 2x^2 - x + 5 = 0';
const Variant: SceneComponent = ({ scene }) => {
  const l = (i: number) => at(scene, i, 0);
  return (
    <AbsoluteFill>
      <Fd x={960} y={170} s={wf(scene, 0, 'your turn')} e={l(1)}>
        <Pill bg={C.primary} size={64}>Your turn!</Pill>
      </Fd>
      <Fd x={960} y={170} s={wf(scene, 1, 'x cubed')}>
        <T tex={VEQ} size={80} />
      </Fd>
      <Locks cx={960} cy={425} s={0.7} bot={[0, 0, 0]} />
      <Fd x={960} y={640} s={wf(scene, 2, 'q starts')}>
        <T tex="Q(x) = x^3 + \cdots" size={64} />
      </Fd>
      <Fd x={960} y={768} s={wf(scene, 2, 'q of four')}>
        <Ring s={wf(scene, 2, 'q of four')}>
          <T tex="Q(4) = \,?" size={72} />
        </Ring>
      </Fd>
    </AbsoluteFill>
  );
};
const Try2: SceneComponent = ({ scene }) => (
  <AbsoluteFill>
    <Fd x={520} y={200}>
      <T tex={VEQ} size={72} />
    </Fd>
    <Fd x={520} y={330}>
      <T tex="Q(x) = x^3 + \cdots" size={64} />
    </Fd>
    <Fd x={520} y={460}>
      <T tex="Q(4) = \,?" size={96} />
    </Fd>
    <Locks cx={520} cy={690} s={0.62} bot={[0, 0, 0]} />
    <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.9)', transformOrigin: '1440px 540px' }}>
      <Countdown scene={scene} seconds={5} x={1440} y={540} tick={TICK} />
    </div>
  </AbsoluteFill>
);

// ---------- variant-answer ----------
const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const p2 = sq(scene, 1, 'eight eight two five three', 'p of two is');
  const m2 = sq(scene, 2, 'eight eight two five nine', 'p of negative two is minus');
  const end3 = lineEnd(scene, 3);
  return (
    <AbsoluteFill>
      <Fd x={960} y={160} s={wf(scene, 0, 'four is')}>
        <T tex="P(x) = x^3 - 2x^2 - x + 5" size={60} />
      </Fd>
      <EqSplit
        x={300}
        y={290}
        size={64}
        parts={[
          ['4 - r^2 =', wf(scene, 0, 'four minus r')],
          ['2^2 - r^2 =', wf(scene, 0, 'four minus r', 0, 14)],
          ['(2 - r)(2 + r)', wf(scene, 0, 'two minus r')],
        ]}
      />
      <EqSplit
        x={300}
        y={420}
        size={64}
        parts={[
          ['P(2) =', wf(scene, 1, 'p of two')],
          ['8', p2[0]],
          ['{}- 8', p2[1]],
          ['{}- 2', p2[2]],
          ['{}+ 5', p2[3]],
          ['= 3', p2[4]],
        ]}
      />
      <EqSplit
        x={300}
        y={540}
        size={64}
        parts={[
          ['P(-2) =', wf(scene, 2, 'p of negative two')],
          ['-8', m2[0] - 8],
          ['{}- 8', m2[1] - 8],
          ['{}+ 2', m2[2] - 6],
          ['{}+ 5', m2[3]],
          ['= -9', m2[4]],
        ]}
      />
      <EqSplit x={300} y={660} size={64} parts={[['-(-9)', wf(scene, 3, 'flip the sign')], ['= 9', wf(scene, 3, 'then multiply', 1)]]} />
      <Fd x={1560} y={420} s={wf(scene, 1, 'p of two')}>
        <Pill bg={GRN} size={48}>minus brackets</Pill>
      </Fd>
      <Fd x={1560} y={660} s={wf(scene, 3, 'flip the sign')}>
        <Pill bg={VIO} size={48}>plus brackets</Pill>
      </Fd>
      <Fd x={960} y={780} s={wf(scene, 3, 'three times')}>
        <div style={{ border: `6px solid ${OK}`, borderRadius: 26, padding: '6px 36px', background: 'rgba(33,196,93,0.08)' }}>
          <div style={{ display: 'flex', gap: 16 }}>
            <T tex="Q(4) = 3 \times 9" size={72} />
            <span style={{ opacity: ease(f, wf(scene, 3, 'twenty seven'), 8) }}>
              <T tex="= 27" size={72} />
            </span>
          </div>
        </div>
      </Fd>
      <Sequence from={end3} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      <Confetti x={960} y={780} start={end3} seed={9} />
    </AbsoluteFill>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => (
  <AbsoluteFill>
    <Fd x={960} y={230} s={wf(scene, 0, 'the big idea')}>
      <T tex="a^2 - r^2 = (a - r)(a + r)" size={100} />
    </Fd>
    <Fd x={500} y={420} s={wf(scene, 1, 'plug a')}>
      <T tex="P(a)" size={80} color={GRN} />
    </Fd>
    <Fd x={920} y={420} s={wf(scene, 1, 'negative a')}>
      <T tex="P(-a)" size={80} color={VIO} />
    </Fd>
    <Fd x={1420} y={420} s={wf(scene, 1, 'count')}>
      <T tex="(-)(-)(-)" size={80} color={RED} />
    </Fd>
    <Locks cx={960} cy={690} s={0.62} top={[0, 0, 0]} />
    <SignOff start={at(scene, 2, 0.1)} text="Now go try the variant again without me!" />
  </AbsoluteFill>
);

// ---------- thumbnail ----------
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Locked', 'for', <span key="g" style={{ color: RED }}>Good?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 640 }}>
      {[110, 330, 550].map((x, i) => (
        <div key={i}>
          <FigChip x={x} y={140} tex={['r', 's', 't'][i]} bg={VIO} lock={0} />
          <svg width={660} height={640} style={{ position: 'absolute', left: 0, top: 0 }}>
            <line x1={x} y1={235} x2={x} y2={382} stroke={C.ink} strokeWidth={10} strokeLinecap="round" />
            <polygon points={`${x - 24},${360} ${x + 24},${360} ${x},${400}`} fill={C.ink} />
          </svg>
          <FigChip x={x} y={500} tex={`${['r', 's', 't'][i]}^2`} bg={GRN} />
        </div>
      ))}
    </div>
  </ThumbFrame>
);

const SCENES: Record<string, SceneComponent> = {
  intro: Intro, question: Question, asked: Asked, try1: Try1, 'sol1-split': Sol1Split, 'sol1-key': Sol1Key,
  'sol1-finish': Sol1Finish, sol2: Sol2, traps: Traps, variant: Variant, try2: Try2, 'variant-answer': VariantAnswer, recap: Recap,
};
export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;
