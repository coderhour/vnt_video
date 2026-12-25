import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { NUNITO } from '../../lib/fonts';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Choices, Pill, Text } from '../../lib/ui';

export const SLUG = '2026-12-25-two-swapped-cubics';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GRN = C.primary; // x
const VIO = C.violet; // y
const RED = C.red;
const OK = C.green;
const X = `\\textcolor{${GRN}}{x}`;
const Y = `\\textcolor{${VIO}}{y}`;
/** Colours every x green and every y purple (skips LaTeX commands, so never put x or y inside \text{}). */
const E = (s: string) => s.replace(/(\\[a-zA-Z]+)|([xy])/g, (_m, cmd, l) => (cmd ? cmd : l === 'x' ? X : Y));
const T: React.FC<{ tex: string; size?: number; color?: string }> = ({ tex, size = 56, color }) => <Tex tex={E(tex)} size={size} color={color} />;
const EQ1 = 'x^3=6x-y';
const EQ2 = 'y^3=6y-x';
const NUMS = ['4', '6', '7', '8', '9'];
const choiceItems = () => NUMS.map((c, i) => <span key={i}>{c}</span>);
const BOXED: React.CSSProperties = { border: `6px solid ${GRN}`, borderRadius: 20, padding: '2px 24px', background: C.card };
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

const endOf = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames;
const Chime: React.FC<{ at: number }> = ({ at: fr }) => (
  <Sequence from={Math.max(0, fr)} durationInFrames={70} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const vis = (f: number, start: number, end?: number) => ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 8));

/** One maths row. `x` set = left aligned at x; otherwise centred on the screen. */
const Eq: React.FC<{ plain?: boolean; y: number; tex: string; start: number; end?: number; x?: number; size?: number; color?: string; style?: React.CSSProperties }> = ({ plain, y, tex, start, end, x, size = 56, color = C.ink, style }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const op = (s.opacity as number) * (end === undefined ? 1 : 1 - ease(f, end, 8));
  if (op <= 0.001) return null;
  const inner = (
    <div style={{ whiteSpace: 'nowrap', ...s, opacity: op, ...style }}>
      <Tex tex={plain ? tex : E(tex)} size={size} color={color} />
    </div>
  );
  return x === undefined ? (
    <div style={{ position: 'absolute', left: 0, width: 1920, top: y, display: 'flex', justifyContent: 'center' }}>{inner}</div>
  ) : (
    <div style={{ position: 'absolute', left: x, top: y }}>{inner}</div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; color: string; end?: number; size?: number; center?: boolean; fill?: string; textColor?: string; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, start, color, end, size = 48, center, fill = C.card, textColor = C.ink, style, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const op = (s.opacity as number) * (end === undefined ? 1 : 1 - ease(f, end, 8));
  if (op <= 0.001) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', background: fill, color: textColor, border: `5px solid ${color}`, borderRadius: 22, padding: '8px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', display: 'flex', alignItems: 'center', gap: 16, ...s, opacity: op, transform: `${center ? 'translateX(-50%) ' : ''}${s.transform}`, ...style }}>
      {children}
    </div>
  );
};

const Note: React.FC<{ x: number; y: number; w?: number; start: number; end?: number; size?: number; color?: string; align?: 'left' | 'center'; weight?: number; children: React.ReactNode }> = ({ x, y, w = 800, start, end, size = 46, color = C.ink, align = 'left', weight = 800, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const op = (s.opacity as number) * (end === undefined ? 1 : 1 - ease(f, end, 8));
  if (op <= 0.001) return null;
  return (
    <Text x={x} y={y} w={w} size={size} weight={weight} color={color} align={align} style={{ ...s, opacity: op }}>
      {children}
    </Text>
  );
};

const Hl: React.FC<{ on: number; color?: string; children: React.ReactNode }> = ({ on, color = C.primarySoft, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 14);
  return (
    <span style={{ backgroundImage: `linear-gradient(${color}, ${color})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 10, padding: '2px 8px', display: 'inline-flex', alignItems: 'center' }}>
      {children}
    </span>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; start: number; end?: number; border?: string; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, w, start, end, border, style, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const op = (s.opacity as number) * (end === undefined ? 1 : 1 - ease(f, end, 8));
  if (op <= 0.001) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 26, padding: '18px 30px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', border: border ? `5px solid ${border}` : undefined, ...s, opacity: op, ...style }}>
      {children}
    </div>
  );
};

const AnswerChip: React.FC<{ x: number; y: number; start: number; size?: number; children: React.ReactNode }> = ({ x, y, start, size = 90, children }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  if (s <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(-50%) scale(${s})`, whiteSpace: 'nowrap', background: OK, color: '#fff', borderRadius: 40, padding: '10px 50px', fontSize: size, fontWeight: 900, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>
      {children}
    </div>
  );
};

const CheckRow: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number }> = ({ x, y, start, end, tex, size = 52 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const op = (s.opacity as number) * (end === undefined ? 1 : 1 - ease(f, end, 8));
  if (op <= 0.001) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 22, whiteSpace: 'nowrap', ...s, opacity: op }}>
      <Tex tex={E(tex)} size={size} />
      <svg width={54} height={54} viewBox="0 0 54 54">
        <circle cx={27} cy={27} r={27} fill={OK} />
        <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
  );
};

/** Strikes the children out corner to corner from `on` (diagonal, so a minus sign inside stays readable). */
const Strike: React.FC<{ on: number; color?: string; children: React.ReactNode }> = ({ on, color = RED, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 14);
  return (
    <div style={{ position: 'relative', display: 'inline-block' }}>
      {children}
      {p > 0 && (
        <svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none" style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
          <line x1={0} y1={85} x2={100 * p} y2={85 - 70 * p} stroke={color} strokeWidth={8} strokeLinecap="round" vectorEffect="non-scaling-stroke" />
        </svg>
      )}
    </div>
  );
};

// ---- the 2 x 2 table of cases (big, with headers) ----
type G = { top: number; hh: number; ch: number };
const GRID1: G = { top: 105, hh: 85, ch: 300 };
const GRID2: G = { top: 210, hh: 75, ch: 205 };
const COLX = [500, 1190];
const COLW = [670, 650];
const cell = (g: G, c: number, r: number) => ({ x: COLX[c], y: g.top + g.hh + 10 + r * (g.ch + 10), w: COLW[c], h: g.ch });
const BOX_CR = [[0, 0], [1, 0], [0, 1], [1, 1]];

const Badge: React.FC<{ x: number; y: number; n: number; size?: number }> = ({ x, y, n, size = 56 }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: size, height: size, borderRadius: size / 2, background: C.ink, color: '#fff', fontSize: size * 0.66, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{n}</div>
);

const Grid: React.FC<{ g: G; hdr: [string, string]; rhdr: [string, string]; start: number; lit: number[] }> = ({ g, hdr, rhdr, start, lit }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <>
      {[0, 1].map((c) => (
        <div key={c} style={{ position: 'absolute', left: COLX[c], top: g.top, width: COLW[c], height: g.hh, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap', ...s, background: `rgba(12,194,129,${0.2 * Math.max(lit[c], lit[c + 2])})`, borderRadius: 18 }}>
          <T tex={hdr[c]} size={52} />
        </div>
      ))}
      {[0, 1].map((r) => (
        <div key={r} style={{ position: 'absolute', left: 60, top: g.top + g.hh + 10 + r * (g.ch + 10), width: 425, height: g.ch, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap', ...s, background: `rgba(12,194,129,${0.2 * Math.max(lit[r * 2], lit[r * 2 + 1])})`, borderRadius: 18 }}>
          <T tex={rhdr[r]} size={46} />
        </div>
      ))}
      {BOX_CR.map(([c, r], i) => {
        const b = cell(g, c, r);
        return (
          <div key={i}>
            <div style={{ position: 'absolute', left: b.x, top: b.y, width: b.w, height: b.h, background: C.card, borderRadius: 24, border: `${lit[i] > 0.5 ? 7 : 4}px solid ${lit[i] > 0.5 ? GRN : C.line}`, boxShadow: lit[i] > 0.5 ? '0 0 26px rgba(12,194,129,0.4)' : '0 4px 14px rgba(30,40,80,0.06)', ...s }} />
            <div style={{ opacity: s.opacity as number }}>
              <Badge x={b.x + 12} y={b.y + 10} n={i + 1} />
            </div>
          </div>
        );
      })}
    </>
  );
};

/** Maths inside a cell of the big grid. */
const Cw: React.FC<{ g: G; box: number; dy: number; tex: string; start: number; end?: number; dx?: number; size?: number; color?: string; plain?: boolean }> = ({ g, box, dy, tex, start, end, dx = 24, size = 52, color, plain }) => {
  const b = cell(g, BOX_CR[box][0], BOX_CR[box][1]);
  return <Eq plain={plain} x={b.x + dx} y={b.y + dy} tex={tex} start={start} end={end} size={size} color={color} />;
};
const PAIR_STYLE: React.CSSProperties = { border: `4px solid ${OK}`, borderRadius: 16, padding: '0 8px', background: '#fff' };
const Pairs: React.FC<{ g: G; box: number; dy: number; tex: string[]; start: number[]; dx?: number; gap?: number; widths: number[] }> = ({ g, box, dy, tex, start, dx = 24, gap = 16, widths }) => {
  const b = cell(g, BOX_CR[box][0], BOX_CR[box][1]);
  let x = b.x + dx;
  return (
    <>
      {tex.map((t, i) => {
        const el = <Eq key={i} x={x} y={b.y + dy} tex={t} start={start[i]} size={46} style={PAIR_STYLE} />;
        x += widths[i] + gap;
        return el;
      })}
    </>
  );
};
const CountTag: React.FC<{ g: G; box: number; text: string; start: number; color?: string }> = ({ g, box, text, start, color = OK }) => {
  const f = useCurrentFrame();
  const p = pop(f, start);
  if (p <= 0) return null;
  const b = cell(g, BOX_CR[box][0], BOX_CR[box][1]);
  return (
    <div style={{ position: 'absolute', left: b.x + b.w - 90, top: b.y - 26, width: 70, height: 70, borderRadius: 35, background: color, color: '#fff', fontSize: 50, boxShadow: '0 3px 10px rgba(0,0,0,0.2)', fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${p})` }}>
      {text}
    </div>
  );
};

// ---- the small / growing table (counts only) ----
const MT: React.FC<{ x0: number; y0: number; cw: number; chh: number; gap?: number; counts: (string | null)[]; grey?: number[]; start?: number; tags?: string[]; tagStart?: number; big?: number }> = ({ x0, y0, cw, chh, gap = 10, counts, grey = [0, 0, 0, 0], start = 0, tags, tagStart = 0, big = 0 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <>
      {BOX_CR.map(([c, r], i) => {
        const x = x0 + c * (cw + gap);
        const y = y0 + r * (chh + gap);
        const gr = grey[i];
        return (
          <div key={i} style={{ position: 'absolute', left: x, top: y, width: cw, height: chh, borderRadius: 22, background: gr > 0.5 ? '#e9ebf1' : C.card, border: `4px solid ${C.line}`, boxShadow: '0 4px 14px rgba(30,40,80,0.06)', opacity: s.opacity === undefined ? 1 : (s.opacity as number) * (1 - 0.55 * gr), display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div style={{ position: 'absolute', left: 8, top: 6 }}>
              <Badge x={0} y={0} n={i + 1} size={big > 0.5 ? 56 : 40} />
            </div>
            {counts[i] !== null && (
              <div style={{ fontSize: Math.min(96, chh * 0.5), fontWeight: 900, color: counts[i] === '?' ? C.muted : OK, marginTop: big > 0.5 ? -50 : 0 }}>{counts[i]}</div>
            )}
            {tags && (
              <div style={{ position: 'absolute', left: 0, bottom: 34, width: '100%', textAlign: 'center', fontSize: 48, fontWeight: 800, color: C.ink, whiteSpace: 'nowrap', ...fadeUp(f, tagStart + i * 6) }}>{tags[i]}</div>
            )}
          </div>
        );
      })}
    </>
  );
};

// ============================ scenes ============================

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const p1 = ease(f, at(scene, 0, 0.3), 40);
  const p2 = ease(f, at(scene, 1, 0) + 4, 36);
  const bump = Math.sin(Math.PI * p1);
  const row = (r: 0 | 1) => {
    const orig = r === 0 ? ['x', 'x', 'y'] : ['y', 'y', 'x'];
    const sw = orig.map((c) => (c === 'x' ? 'y' : 'x'));
    const chars = p1 < 0.5 ? orig : sw;
    const col = (c: string) => (c === 'x' ? GRN : VIO);
    const L = (c: string, k: number, pre = '', post = '') => (
      <span key={k} style={{ display: 'inline-block', transform: `translate(${(r === 0 ? 1 : -1) * 26 * bump}px, ${(r === 0 ? -1 : 1) * 46 * bump}px)` }}>
        <Tex tex={`${pre}\\textcolor{${col(c)}}{${c}}${post}`} size={116} />
      </span>
    );
    const y = lerp(r === 0 ? 150 : 340, r === 0 ? 340 : 150, p2);
    return (
      <div key={r} style={{ position: 'absolute', left: 0, width: 1920, top: y, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 14, whiteSpace: 'nowrap' }}>
        {L(chars[0], 0, '', '^3')}
        <Tex tex="=" size={116} />
        <Tex tex="6" size={116} />
        {L(chars[1], 1)}
        <span style={{ opacity: 1 - bump }}><Tex tex="-" size={116} /></span>
        {L(chars[2], 2)}
      </div>
    );
  };
  return (
    <>
      {row(0)}
      {row(1)}
      <Chip x={960} y={600} start={at(scene, 1, 0.7)} color={OK} size={70} center>
        <span style={{ color: OK }}>✓</span> same!
      </Chip>
    </>
  );
};

const QCard: React.FC<{ start: number; hl?: number[]; hlWords?: [number, number] }> = ({ start, hl = [0, 0], hlWords }) => (
  <>
    <Card x={120} y={100} w={1680} start={start} style={{ height: 560, padding: '24px 40px' }}>
      <div style={{ fontSize: 40, fontWeight: 800, color: VIO }}>AMC 10-style</div>
      <div style={{ fontSize: 50, fontWeight: 700, textAlign: 'center', marginTop: 4 }}>
        How many {hlWords ? <Hl on={hlWords[0]}>ordered pairs</Hl> : 'ordered pairs'} (x, y) of {hlWords ? <Hl on={hlWords[1]}>real numbers</Hl> : 'real numbers'}
        <br />
        satisfy both equations?
      </div>
    </Card>
    {[EQ1, EQ2].map((e, i) => (
      <div key={i} style={{ position: 'absolute', left: 200, width: 1520, top: 330 + i * 140, display: 'flex', justifyContent: 'center' }}>
        <div style={{ padding: '4px 36px', borderRadius: 22, background: `rgba(12,194,129,${0.2 * hl[i]})`, border: `4px solid rgba(12,194,129,${hl[i]})` }}>
          <T tex={e} size={80} />
        </div>
      </div>
    ))}
  </>
);

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (s: number, e: number) => ease(f, s, 8) * (1 - ease(f, e, 8));
  const hl = [a(at(scene, 0, 0.3), at(scene, 0, 0.62)), a(at(scene, 0, 0.62), at(scene, 1, 0))];
  return (
    <>
      <QCard start={0} hl={hl} hlWords={[at(scene, 1, 0.3), at(scene, 1, 0.65)]} />
      <Choices x={560} y={700} start={(i) => at(scene, 2, 0.05 + i * 0.17)} items={choiceItems()} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l0 = at(scene, 0, 0);
  const dot = (v: number, start: number) => (
    <div style={{ position: 'absolute', left: 960 + v * 200 - 16, top: 544, width: 32, height: 32, borderRadius: 16, background: C.ink, border: '4px solid #fff', opacity: ease(f, start, 8) }} />
  );
  return (
    <>
      <div style={{ position: 'absolute', left: 360, top: 558, width: 1200, height: 6, background: C.ink, borderRadius: 3, opacity: vis(f, l0) }} />
      {[-3, -2, -1, 0, 1, 2, 3].map((n) => (
        <div key={n} style={{ opacity: vis(f, l0) }}>
          <div style={{ position: 'absolute', left: 960 + n * 200 - 3, top: 545, width: 6, height: 32, background: C.ink }} />
          <Text x={960 + n * 200} y={585} w={120} size={48} weight={800} align="center">{n < 0 ? `−${-n}` : `${n}`}</Text>
        </div>
      ))}
      {dot(-2, l0 + 25)}
      {dot(0, l0 + 40)}
      {dot(1.7321, l0 + 55)}
      <Eq x={960 + 1.7321 * 200 - 50} y={440} tex="\sqrt{3}" start={l0 + 60} size={64} plain />
      <Note x={960} y={690} w={1400} start={at(scene, 0, 0.6)} size={52} color={VIO} align="center" weight={900}>negatives and roots are allowed</Note>
      <Card x={420} y={110} w={1080} start={at(scene, 1, 0.1)} style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 30, padding: '20px 30px' }}>
        <Tex tex="(1,2)" size={84} />
        <Tex tex="\ne" size={84} color={RED} />
        <Tex tex="(2,1)" size={84} />
      </Card>
      <Note x={960} y={290} w={1080} start={at(scene, 1, 0.4)} size={48} color={C.muted} align="center">example, not a solution</Note>
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <>
    <Card x={90} y={110} w={1000} start={4} style={{ padding: '10px 30px' }}>
      <div style={{ fontSize: 44, fontWeight: 800, color: VIO, marginBottom: 6 }}>AMC 10-style</div>
      {[EQ1, EQ2].map((e, i) => (
        <div key={i} style={{ height: 100, display: 'flex', alignItems: 'center', whiteSpace: 'nowrap' }}><T tex={e} size={76} /></div>
      ))}
    </Card>
    <Note x={90} y={470} w={1200} start={8} size={52} color={C.ink}>How many ordered pairs (x, y) of real numbers?</Note>
    <Choices x={90} y={640} start={() => 8} items={choiceItems()} />
    <Countdown scene={scene} seconds={5} x={1480} y={560} tick={TICK} />
  </>
);

const Sol1Add: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Eq x={90} y={115} tex={EQ1} size={60} start={4} />
      <Eq x={90} y={270} tex={EQ2} size={60} start={4} />
      <Note x={110} y={178} w={120} size={80} weight={900} start={l(0, 0.3)} end={l(3, 0)} color={VIO}>+</Note>
      <Note x={110} y={178} w={120} size={100} weight={900} start={l(3, 0.05)} color={RED}>−</Note>
      <Note x={800} y={150} w={180} size={90} weight={900} start={l(5, 0.1)} color={C.muted}>⇄</Note>
      <Eq x={1020} y={115} tex="6x-x=5x" size={56} start={l(1, 0.15)} />
      <Eq x={1020} y={200} tex="6y-y=5y" size={56} start={l(1, 0.5)} />
      <Eq x={1020} y={310} tex="x^3+y^3=5x+5y" size={56} start={l(2, 0.1)} />
      <Eq x={1020} y={405} tex="x^3+y^3=5(x+y)" size={60} start={l(2, 0.5)} style={BOXED} />
      <Pill x={1700} y={415} color={C.ink} style={{ fontSize: 44, ...fadeUp(f, l(2, 0.55)) }}>sum</Pill>
      <Eq x={90} y={370} tex="(6x-y)-(6y-x)=7x-7y" size={52} start={l(3, 0.45)} />
      <Eq x={90} y={520} tex="x^3-y^3=7(x-y)" size={60} start={l(4, 0.4)} style={BOXED} />
      <Pill x={780} y={535} color={C.ink} style={{ fontSize: 44, ...fadeUp(f, l(4, 0.5)) }}>difference</Pill>
      <Card x={90} y={650} w={1740} start={l(5, 0.3)} style={{ height: 180, padding: 0 }}>{null}</Card>
      <Eq x={130} y={665} tex="(\text{sum eq}+\text{difference eq})\div 2=x^3=6x-y" size={50} start={l(5, 0.4)} />
      <Eq x={130} y={745} tex="(\text{sum eq}-\text{difference eq})\div 2=y^3=6y-x" size={50} start={l(5, 0.65)} />
    </>
  );
};

const SOLID = (c: string, t: string) => `{\\color{${c}}\\cancel{${t}}}`;
const Sol1Factor: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => at(scene, i, t);
  const E4 = l(4, 0);
  const AMB = C.amber;
  return (
    <>
      <Eq x={90} y={110} tex="x^3+y^3=(x+y)(x^2-xy+y^2)" size={60} start={l(0, 0.4)} end={E4} />
      <Eq plain x={90} y={215} tex="x^3-x^2y+xy^2+x^2y-xy^2+y^3" size={52} start={l(1, 0.1)} end={l(1, 0.5)} />
      <Eq plain x={90} y={215} tex={`x^3${SOLID(RED, '-x^2y')}${SOLID(AMB, '+xy^2')}${SOLID(RED, '+x^2y')}${SOLID(AMB, '-xy^2')}+y^3`} size={52} start={l(1, 0.5)} end={E4} />
      <Eq x={90} y={300} tex="=x^3+y^3" size={52} start={l(1, 0.75)} end={E4} />
      <Eq x={90} y={390} tex="\colorbox{#cdf5e5}{$(x+y)$}(x^2-xy+y^2)=5\colorbox{#cdf5e5}{$(x+y)$}" size={58} start={l(2, 0.1)} end={E4} />
      <Chip x={1400} y={395} start={l(2, 0.5)} color={RED} size={52} end={E4}>
        <Strike on={l(2, 0.7)}><Tex tex="\div(x+y)" size={56} color={RED} /></Strike>
      </Chip>
      <Note x={90} y={485} w={900} start={l(2, 0.75)} end={E4} size={50} color={RED}>x + y could be 0!</Note>
      <Eq x={90} y={570} tex="(x+y)(x^2-xy+y^2-5)=0" size={56} start={l(3, 0.1)} />
      <Eq x={90} y={675} tex="x+y=0\quad\text{or}\quad x^2-xy+y^2=5" size={56} start={l(3, 0.55)} />
      <Eq x={90} y={110} tex="x^3-y^3=(x-y)(x^2+xy+y^2)" size={60} start={l(4, 0.1)} />
      <Eq x={90} y={215} tex="(x-y)(x^2+xy+y^2-7)=0" size={56} start={l(4, 0.4)} />
      <Eq x={90} y={320} tex="x-y=0\quad\text{or}\quad x^2+xy+y^2=7" size={56} start={l(4, 0.7)} />
    </>
  );
};

const HDR: [string, string] = ['x+y=0', 'x^2-xy+y^2=5'];
const RHDR: [string, string] = ['x-y=0', 'x^2+xy+y^2=7'];
const Sol1Grid: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const g = GRID1;
  const act = (a: number, b: number) => ease(f, a, 8) * (1 - ease(f, b, 8));
  const lit = [act(l(1, 0), l(2, 0)), act(l(2, 0), l(4, 0)), act(l(4, 0), scene.frames + 50), 0];
  return (
    <>
      <Grid g={g} hdr={HDR} rhdr={RHDR} start={l(0, 0.35)} lit={lit} />
      <Cw g={g} box={0} dy={70} tex="y=-x\ \text{and}\ y=x" start={l(1, 0.15)} />
      <Cw g={g} box={0} dy={140} tex="\to\ x=0" start={l(1, 0.4)} />
      <Pairs g={g} box={0} dy={215} tex={['(0,0)']} start={[l(1, 0.6)]} widths={[150]} />
      <CountTag g={g} box={0} text="1" start={l(1, 0.8)} />
      <Cw g={g} box={1} dy={70} tex="x^2-x\cdot x+x^2=5" start={l(2, 0.3)} />
      <Cw g={g} box={1} dy={140} tex="\to\ x^2=5" start={l(2, 0.6)} />
      <Pairs g={g} box={1} dy={215} tex={['(\\sqrt5,\\sqrt5)', '(-\\sqrt5,-\\sqrt5)']} start={[l(3, 0.35), l(3, 0.55)]} widths={[250, 330]} />
      <CountTag g={g} box={1} text="2" start={l(3, 0.8)} />
      <Cw g={g} box={2} dy={56} tex="x^2+x(-x)+(-x)^2=7" start={l(4, 0.2)} size={46} />
      <Cw g={g} box={2} dy={120} tex="x^2-x^2+x^2=7\ \to\ x^2=7" start={l(4, 0.45)} size={42} />
      <Pairs g={g} box={2} dy={205} tex={['(\\sqrt7,-\\sqrt7)', '(-\\sqrt7,\\sqrt7)']} start={[l(5, 0.35), l(5, 0.55)]} widths={[275, 275]} />
      <CountTag g={g} box={2} text="2" start={l(5, 0.8)} />
    </>
  );
};

const Sol1Last: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const W = l(5, 0);
  const G6 = l(6, 0);
  const grow = ease(f, G6, 26);
  const c4 = f >= l(4, 0.55) ? '4' : '?';
  const nodeBox: React.CSSProperties = { position: 'absolute', background: '#fff', border: `4px solid ${C.line}`, borderRadius: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap' };
  const lines: [number, number, number][] = [[0, 0, 0.5], [0, 1, 0.58], [1, 0, 0.66], [1, 1, 0.74]];
  const ny = [665, 755];
  return (
    <>
      <MT x0={lerp(90, 140, grow)} y0={lerp(115, 120, grow)} cw={lerp(150, 780, grow)} chh={lerp(130, 270, grow)} gap={lerp(10, 20, grow)} counts={['1', '2', '2', c4]} start={4} tags={['sum 0, difference 0', 'sum ≠ 0, difference 0', 'sum 0, difference ≠ 0', 'sum ≠ 0, difference ≠ 0']} tagStart={l(6, 0.35)} big={grow} />
      <Eq x={470} y={110} tex="x^2-xy+y^2=5" size={52} start={l(0, 0.05)} end={W} />
      <Eq x={470} y={185} tex="x^2+xy+y^2=7" size={52} start={l(0, 0.2)} end={W} />
      <Eq x={470} y={270} tex="2x^2+2y^2=12\ \to\ x^2+y^2=6" size={52} start={l(0, 0.55)} end={W} />
      <Chip x={1330} y={125} start={l(0, 0.45)} end={l(1, 0.05)} color={VIO} size={44}>add</Chip>
      <Chip x={1330} y={125} start={l(1, 0.1)} end={W} color={RED} size={44}>subtract</Chip>
      <Eq x={470} y={355} tex="2xy=7-5=2\ \to\ xy=1" size={52} start={l(1, 0.35)} end={W} />
      <Eq x={470} y={450} tex="(x+y)^2=x^2+y^2+2xy=6+2=8" size={52} start={l(2, 0.3)} end={l(5, 0)} />
      <Eq x={470} y={540} tex="(x-y)^2=x^2+y^2-2xy=6-2=4" size={52} start={l(3, 0.3)} end={l(5, 0)} />
      <Eq x={470} y={655} tex="x+y=2\sqrt2\ \text{or}\ -2\sqrt2" size={52} start={l(4, 0.1)} end={l(5, 0)} />
      <Eq x={470} y={745} tex="x-y=2\ \text{or}\ -2" size={52} start={l(4, 0.25)} end={l(5, 0)} />
      <div style={{ opacity: vis(f, l(4, 0.4), l(5, 0)) }}>
        <svg width={1920} height={860} style={{ position: 'absolute', left: 0, top: 0 }}>
          {lines.map(([a, b, t], i) => (
            <line key={i} x1={1470} y1={ny[a] + 36} x2={1650} y2={ny[b] + 36} stroke={i === 0 || i === 3 ? GRN : VIO} strokeWidth={7} strokeLinecap="round" opacity={ease(f, l(4, t), 10)} />
          ))}
        </svg>
        {['2\\sqrt2', '-2\\sqrt2'].map((t, i) => (
          <div key={i} style={{ ...nodeBox, left: 1270, top: ny[i], width: 200, height: 72 }}><Tex tex={t} size={50} /></div>
        ))}
        {['2', '-2'].map((t, i) => (
          <div key={i} style={{ ...nodeBox, left: 1650, top: ny[i], width: 130, height: 72 }}><Tex tex={t} size={52} /></div>
        ))}
        <Text x={1270} y={610} w={200} size={46} weight={800} color={C.muted} align="center">sum</Text>
        <Text x={1580} y={610} w={260} size={46} weight={800} color={C.muted} align="center">difference</Text>
      </div>
      <Note x={90} y={600} w={340} start={l(4, 0.6)} end={l(5, 0)} size={44} color={C.muted}>sum and difference fix x and y</Note>
      <Eq x={470} y={400} tex="x+y=2\sqrt2,\ x-y=2" size={52} start={l(5, 0.1)} end={G6} />
      <Eq x={470} y={475} tex="\to\ x=\sqrt2+1,\ y=\sqrt2-1" size={52} start={l(5, 0.2)} end={G6} />
      <CheckRow x={470} y={555} start={l(5, 0.35)} end={G6} tex="xy=(\sqrt2+1)(\sqrt2-1)=2-1=1" size={52} />
      <CheckRow x={470} y={635} start={l(5, 0.5)} end={G6} tex="x^3=7+5\sqrt2=6x-y" size={52} />
      <Note x={90} y={715} w={500} start={l(5, 0.65)} end={G6} size={44} color={C.muted}>the other three:</Note>
      <Eq x={90} y={770} tex="(\sqrt2-1,\sqrt2+1)\ \ (1-\sqrt2,-1-\sqrt2)\ \ (-1-\sqrt2,1-\sqrt2)" size={48} start={l(5, 0.7)} end={G6} />
      <Eq x={560} y={715} tex="1+2+2+4=9" size={76} start={l(7, 0.76)} />
      <AnswerChip x={1450} y={715} start={endOf(scene, 7) - 20} size={76}>E: 9</AnswerChip>
      <Chime at={endOf(scene, 7) - 10} />
    </>
  );
};

const Sol2Ratio: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Eq x={90} y={122} tex={EQ1} size={56} start={4} />
      <Eq x={90} y={200} tex={EQ2} size={56} start={4} />
      <Eq x={1000} y={105} tex="x=0\ \to\ 0=0-y\ \to\ y=0" size={52} start={l(0, 0.3)} />
      <Eq x={1000} y={180} tex="y=0\ \to\ x=0" size={52} start={l(0, 0.55)} />
      <Chip x={1000} y={265} start={l(0, 0.75)} color={OK} size={56}><Tex tex="(0,0)" size={60} /></Chip>
      <Eq x={1000} y={395} tex="r=\dfrac{y}{x}" size={68} start={l(1, 0.25)} />
      <Eq x={1400} y={415} tex="y=rx" size={68} start={l(1, 0.6)} />
      <Chip x={1400} y={530} start={l(1, 0.8)} color={C.muted} size={46}>x and y are not 0</Chip>
      <Eq x={90} y={290} tex="x^2=6-\dfrac{y}{x}=6-r" size={56} start={l(2, 0.3)} />
      <Eq x={90} y={445} tex="y^2=6-\dfrac{x}{y}=6-\dfrac{1}{r}" size={56} start={l(3, 0.3)} />
      <Eq x={90} y={655} tex="y^2=r^2x^2\ \to\ r^2(6-r)=6-\dfrac{1}{r}" size={56} start={l(4, 0.35)} style={{ ...BOXED, padding: '14px 24px' }} />
    </>
  );
};

// ---- the picture: lines y = r x through 0, origin (1400, 450), 120 px per unit
const OX = 1400;
const OY = 450;
const PU = 120;
const RS = [1, -1, 3 + 2 * Math.SQRT2, 3 - 2 * Math.SQRT2];
const RCOL = [GRN, VIO, C.amber, C.blue];
const px = (x: number) => OX + PU * x;
const py = (y: number) => OY - PU * y;
const Picture: React.FC<{ lineStart: number[]; dotStart: number[]; originStart: number }> = ({ lineStart, dotStart, originStart }) => {
  const f = useCurrentFrame();
  return (
    <svg width={1920} height={860} style={{ position: 'absolute', left: 0, top: 0 }}>
      <rect x={px(-3)} y={py(3)} width={6 * PU} height={6 * PU} fill="#fff" stroke={C.line} strokeWidth={4} rx={10} />
      {[-2, -1, 1, 2].map((n) => (
        <g key={n} stroke={C.line} strokeWidth={2}>
          <line x1={px(n)} y1={py(-3)} x2={px(n)} y2={py(3)} />
          <line x1={px(-3)} y1={py(n)} x2={px(3)} y2={py(n)} />
        </g>
      ))}
      <line x1={px(-3)} y1={py(0)} x2={px(3)} y2={py(0)} stroke={C.muted} strokeWidth={4} />
      <line x1={px(0)} y1={py(-3)} x2={px(0)} y2={py(3)} stroke={C.muted} strokeWidth={4} />
      {RS.map((r, i) => {
        const p = ease(f, lineStart[i], 22);
        const ex = Math.abs(r) <= 1 ? 3 : 3 / Math.abs(r);
        const x = ex * p;
        const d = pop(f, dotStart[i]);
        const sx = Math.sqrt(6 - r);
        return (
          <g key={i}>
            <line x1={px(-x)} y1={py(-r * x)} x2={px(x)} y2={py(r * x)} stroke={RCOL[i]} strokeWidth={7} strokeLinecap="round" />
            {d > 0 && [-1, 1].map((s) => <circle key={s} cx={px(s * sx)} cy={py(s * r * sx)} r={17 * d} fill={RCOL[i]} stroke="#fff" strokeWidth={5} />)}
          </g>
        );
      })}
      {f >= originStart && <circle cx={px(0)} cy={py(0)} r={18 * pop(f, originStart)} fill={C.ink} stroke="#fff" strokeWidth={5} />}
    </svg>
  );
};

const Sol2Lines: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => at(scene, i, t);
  const G = l(3, 0);
  const rows: [string, number][] = [
    ['6r^3-r^4=6r-1', 115],
    ['r^4-6r^3+6r-1=0', 205],
    ['(r^4-1)-6r(r^2-1)=0', 295],
    ['(r^2-1)(r^2+1)-6r(r^2-1)=0', 385],
    ['(r^2-1)(r^2-6r+1)=0', 475],
  ];
  const rs = [0.05, 0.25, 0.45, 0.62, 0.8];
  return (
    <>
      {rows.map(([t, y], i) => (
        <Eq key={i} x={90} y={y} tex={t} size={i === 4 ? 56 : 52} start={l(0, rs[i])} end={i === 0 ? l(0, rs[4]) : G} style={i === 4 ? BOXED : undefined} />
      ))}
      <Eq x={1000} y={115} tex="r^2=1\ \to\ r=1,\ -1" size={52} start={l(1, 0.15)} end={G} />
      <Eq x={1000} y={210} tex="r^2-6r+9=8\ \to\ (r-3)^2=8" size={52} start={l(1, 0.4)} end={G} />
      <Eq x={1000} y={305} tex="r=3\pm2\sqrt2" size={56} start={l(1, 0.7)} end={G} />
      <Eq x={1000} y={420} tex="2\sqrt2<3\ \Rightarrow\ 3+2\sqrt2<6" size={50} start={l(2, 0.15)} end={G} />
      <Eq x={1000} y={510} tex="x^2=6-r>0,\ \ x=\pm\sqrt{6-r}" size={50} start={l(2, 0.45)} end={G} />
      <Eq x={1000} y={600} tex="y=rx" size={56} start={l(2, 0.75)} end={G} />
      {/* the picture */}
      <PictureWrap start={G} lineStart={[l(3, 0.02), l(3, 0.12), l(3, 0.22), l(3, 0.32)]} dotStart={[l(3, 0.1), l(3, 0.2), l(3, 0.3), l(3, 0.4)]} originStart={l(3, 0.5)} />
      {RS.map((r, i) => (
        <Chip key={i} x={90} y={115 + i * 92} start={l(3, 0.02 + i * 0.1)} color={RCOL[i]} size={50} style={{ padding: '2px 22px' }}>
          <Tex tex={i < 2 ? `r=${r}` : `r=3${i === 2 ? '+' : '-'}2\\sqrt2`} size={52} />
        </Chip>
      ))}
      <Eq x={90} y={520} tex="4\times 2+1=9" size={72} start={l(3, 0.7)} />
      <Card x={90} y={620} w={900} start={l(4, 0.15)} border={VIO} style={{ padding: '10px 28px' }}>
        <div style={{ fontSize: 46, fontWeight: 900, lineHeight: 1.35 }}>swapped twins → add and subtract</div>
        <div style={{ fontSize: 46, fontWeight: 900, lineHeight: 1.35 }}>ratio → see where the pairs live</div>
      </Card>
    </>
  );
};
const PictureWrap: React.FC<{ start: number; lineStart: number[]; dotStart: number[]; originStart: number }> = ({ start, ...rest }) => {
  const f = useCurrentFrame();
  const o = vis(f, start);
  if (o <= 0.001) return null;
  return (
    <div style={{ opacity: o }}>
      <Picture {...rest} />
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const g = (a: number, b: number) => ease(f, a, 12) * (b < 0 ? 1 : 1 - ease(f, b, 12));
  const grey = [
    Math.max(g(l(0, 0.2), l(1, 0)), g(l(1, 0.2), l(2, 0)), g(l(3, 0.2), -1)),
    Math.max(g(l(0, 0.2), l(1, 0)), g(l(1, 0.2), l(2, 0))),
    Math.max(g(l(0, 0.2), l(1, 0)), g(l(2, 0.2), l(3, 0))),
    0,
  ];
  const TCard: React.FC<{ start: number; end?: number; label: string; count: string; children: React.ReactNode }> = ({ start, end, label, count, children }) => {
    const o = vis(f, start, end);
    if (o <= 0.001) return null;
    return (
      <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 800, opacity: o }}>
        <div style={{ position: 'absolute', left: 520, top: 110, width: 1310, height: 640, background: '#fff', borderRadius: 26, border: `5px solid ${RED}`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }} />
        <div style={{ position: 'absolute', left: 560, top: 126, display: 'flex', gap: 20, alignItems: 'center' }}>
          <div style={{ background: RED, color: '#fff', borderRadius: 999, padding: '4px 30px', fontSize: 52, fontWeight: 900 }}>Choice {label}</div>
          <div style={{ fontSize: 76, fontWeight: 900, whiteSpace: 'nowrap' }}><Tex tex={count} size={80} /></div>
        </div>
        {children}
      </div>
    );
  };
  return (
    <>
      <MT x0={90} y0={120} cw={170} chh={150} counts={['1', '2', '2', '4']} start={2} grey={grey} />
      <TCard start={4} end={l(1, 0)} label="A" count="9-1-2-2=4">
        <div style={{ position: 'absolute', left: 560, top: 300, display: 'flex', gap: 60, opacity: ease(f, l(0, 0.4), 10) }}>
          <Strike on={l(0, 0.55)}><Tex tex="\div(x+y)" size={72} color={RED} /></Strike>
          <Strike on={l(0, 0.7)}><Tex tex="\div(x-y)" size={72} color={RED} /></Strike>
        </div>
        <Note x={560} y={470} w={1200} start={l(0, 0.75)} size={50} color={RED}>boxes 1, 2 and 3 are thrown away</Note>
      </TCard>
      <TCard start={l(1, 0)} end={l(2, 0)} label="B" count="9-3=6">
        <PairRow y={300} x={560} tex={['(0,0)', '(\\sqrt5,\\sqrt5)', '(-\\sqrt5,-\\sqrt5)']} widths={[190, 310, 390]} start={[l(1, 0.35), l(1, 0.5), l(1, 0.65)]} />
        <Note x={560} y={470} w={1200} start={l(1, 0.7)} size={50} color={RED}>the pairs with x = y are missed</Note>
      </TCard>
      <TCard start={l(2, 0)} end={l(3, 0)} label="C" count="9-2=7">
        <PairRow y={300} x={560} tex={['(\\sqrt7,-\\sqrt7)', '(-\\sqrt7,\\sqrt7)']} widths={[330, 330]} start={[l(2, 0.35), l(2, 0.5)]} />
        <Note x={560} y={470} w={1200} start={l(2, 0.65)} size={50} color={RED}>the pairs with y = −x are missed</Note>
      </TCard>
      <TCard start={l(3, 0)} label="D" count="9-1=8">
        <CheckRow x={560} y={290} start={l(3, 0.3)} tex="x^3=6x-y:\ \ 0^3=6\cdot 0-0" size={58} />
        <CheckRow x={560} y={400} start={l(3, 0.5)} tex="y^3=6y-x:\ \ 0^3=6\cdot 0-0" size={58} />
        <Note x={560} y={540} w={1200} start={l(3, 0.7)} size={50} color={RED}>(0, 0) works, so it counts</Note>
      </TCard>
    </>
  );
};
const PairRow: React.FC<{ x: number; y: number; tex: string[]; widths: number[]; start: number[] }> = ({ x, y, tex, widths, start }) => {
  let cx = x;
  return (
    <>
      {tex.map((t, i) => {
        const el = <Eq key={i} x={cx} y={y} tex={t} start={start[i]} size={52} style={PAIR_STYLE} />;
        cx += widths[i] + 24;
        return el;
      })}
    </>
  );
};

const HC = (n: number) => `\\colorbox{#fdecc8}{$${n}$}`;
const VEQ1 = `x^3=${HC(3)}x-${HC(2)}y`;
const VEQ2 = `y^3=${HC(3)}y-${HC(2)}x`;
const Variant: SceneComponent = ({ scene }) => {
  return (
    <>
      <Card x={90} y={110} w={1000} start={0} style={{ padding: '10px 40px' }}>
        {[VEQ1, VEQ2].map((e, i) => (
          <div key={i} style={{ height: 130, display: 'flex', alignItems: 'center', whiteSpace: 'nowrap' }}>
            <T tex={e} size={88} />
          </div>
        ))}
      </Card>
      <Chip x={90} y={470} start={at(scene, 1, 0.2)} color={VIO} size={56}>How many ordered pairs of real numbers?</Chip>
    </>
  );
};

const Try2: SceneComponent = ({ scene }) => (
  <>
    <Card x={90} y={110} w={1000} start={4} style={{ padding: '10px 40px' }}>
      {[VEQ1, VEQ2].map((e, i) => (
        <div key={i} style={{ height: 100, display: 'flex', alignItems: 'center', whiteSpace: 'nowrap' }}><T tex={e} size={76} /></div>
      ))}
    </Card>
    <MT x0={90} y0={410} cw={220} chh={170} counts={['?', '?', '?', '?']} start={8} />
    <Countdown scene={scene} seconds={5} x={1480} y={560} tick={TICK} />
  </>
);

const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const g = GRID2;
  const act = (a: number, b: number) => ease(f, a, 8) * (1 - ease(f, b, 8));
  const lit = [act(l(1, 0), l(2, 0)), act(l(1, 0.4), l(3, 0)), act(l(2, 0.5), l(4, 0)), act(l(3, 0), scene.frames + 50)];
  return (
    <>
      <Eq x={90} y={122} tex="x^3+y^3=1(x+y)" size={52} start={l(0, 0.2)} />
      <Eq x={1000} y={122} tex="x^3-y^3=5(x-y)" size={52} start={l(0, 0.4)} />
      <Grid g={g} hdr={['x+y=0', 'x^2-xy+y^2=1']} rhdr={['x-y=0', 'x^2+xy+y^2=5']} start={l(0, 0.55)} lit={lit} />
      <Pairs g={g} box={0} dy={100} tex={['(0,0)']} start={[l(1, 0.1)]} widths={[150]} />
      <CountTag g={g} box={0} text="1" start={l(1, 0.4)} />
      <Cw g={g} box={1} dy={8} dx={88} tex="x^2=1" start={l(1, 0.55)} />
      <Pairs g={g} box={1} dy={105} tex={['(1,1)', '(-1,-1)']} start={[l(1, 0.7), l(1, 0.82)]} widths={[145, 255]} />
      <CountTag g={g} box={1} text="2" start={l(1, 0.92)} />
      <Cw g={g} box={2} dy={8} dx={88} tex="x^2=5" start={l(2, 0.1)} />
      <Pairs g={g} box={2} dy={105} tex={['(\\sqrt5,-\\sqrt5)', '(-\\sqrt5,\\sqrt5)']} start={[l(2, 0.35), l(2, 0.5)]} widths={[275, 275]} />
      <CountTag g={g} box={2} text="2" start={l(2, 0.7)} />
      <Cw g={g} box={3} dy={4} dx={88} tex="x^2+y^2=3" start={l(3, 0.3)} size={48} />
      <Cw g={g} box={3} dy={62} dx={88} tex="xy=2" start={l(3, 0.55)} size={48} />
      <Cw g={g} box={3} dy={128} dx={24} tex="(x-y)^2=3-4=-1" start={l(4, 0.3)} size={48} color={RED} />
      <Note x={cell(g, 1, 1).x + 592} y={cell(g, 1, 1).y + 126} w={70} start={l(4, 0.6)} size={60} weight={900} color={RED}>✗</Note>
      <CountTag g={g} box={3} text="0" start={l(4, 0.75)} color={C.muted} />
      <Eq x={90} y={725} tex="1+2+2+0=5" size={64} start={l(5, 0.9)} />
      <AnswerChip x={900} y={720} start={endOf(scene, 5) - 20} size={64}>5</AnswerChip>
      <Chime at={endOf(scene, 5) - 10} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s1 = at(scene, 0, 0.1);
  const s2 = at(scene, 1, 0.1);
  return (
    <>
      <Card x={100} y={110} w={800} start={s1} style={{ height: 660, textAlign: 'center' }}>{null}</Card>
      <Eq x={170} y={150} tex={EQ1} size={70} start={s1} />
      <Chip x={170} y={265} start={at(scene, 0, 0.3)} color={VIO} size={60} style={{ padding: '2px 26px' }}>+ &nbsp;and&nbsp; −</Chip>
      <Eq x={170} y={375} tex={EQ2} size={70} start={s1 + 4} />
      <Pill x={170} y={540} color={C.ink} style={{ fontSize: 56, ...fadeUp(f, at(scene, 0, 0.6)) }}>factor</Pill>
      <Card x={960} y={110} w={860} start={s2} style={{ height: 660 }}>{null}</Card>
      <MT x0={1100} y0={170} cw={250} chh={170} counts={[null, null, null, null]} start={s2} />
      <div style={{ position: 'absolute', left: 1100, top: 560, ...fadeUp(f, at(scene, 1, 0.4)) }}>
        <Strike on={at(scene, 1, 0.55)}>
          <Tex tex="\div\,0\ ?" size={90} color={RED} />
        </Strike>
      </div>
      <SignOff start={at(scene, 2, 0.1)} text="Keep that pencil moving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-add': Sol1Add,
  'sol1-factor': Sol1Factor,
  'sol1-grid': Sol1Grid,
  'sol1-last': Sol1Last,
  'sol2-ratio': Sol2Ratio,
  'sol2-lines': Sol2Lines,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail: the two equations on a card + a big "( ? , ? )". No count, no 0, no factoring.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Find', 'every', <span key="o" style={{ color: RED }}>one</span>]}>
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 26 }}>
      <div style={{ background: '#fff', borderRadius: 30, padding: '12px 40px', boxShadow: '0 10px 30px rgba(30,40,80,0.1)' }}>
        {[EQ1, EQ2].map((e, i) => (
          <div key={i} style={{ height: 130, display: 'flex', alignItems: 'center', whiteSpace: 'nowrap' }}>
            <T tex={e} size={96} />
          </div>
        ))}
      </div>
      <div style={{ background: RED, color: '#fff', borderRadius: 999, padding: '2px 56px', fontSize: 110, fontWeight: 900, whiteSpace: 'nowrap' }}>( ? , ? )</div>
    </div>
  </ThumbFrame>
);
