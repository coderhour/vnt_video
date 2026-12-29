import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-number-times-own-factorial';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const PLUS = C.blue;
const MINUS = C.amber;
const MINUST = '#b86f00';
const INK = C.ink;

// ---------- timing (words.json) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
/** Scene-relative frame of a spoken phrase in line i (throws when it is not there). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const t = toks(phrase);
  let seen = 0;
  for (let k = 0; k + t.length <= ws.length; k++) {
    if (t.every((x, j) => ws[k + j][0] === x)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- building blocks ----------
type Part = [string, number];
/** Several KaTeX parts on one baseline, each fading in at its own frame. The `{}` keeps the normal gap after a "!" (never "3!=" or "10!−1"). */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(48, size * 0.78), fontWeight: 800, color: i === parts.length - 1 && lastColor ? lastColor : color }}>
          <Tex tex={i ? `{}${t}` : t} size={Math.max(56, size)} color={i === parts.length - 1 && lastColor ? lastColor : color} />
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 50, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: Math.max(48, size), fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 10)) * 12}px)`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * (1 - ease(f, to - 8, 8)) }}>{children}</div>;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Cross: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <svg width={64} height={64} viewBox="0 0 54 54" style={{ position: 'absolute', left: x, top: y, transform: `scale(${pop(f, start)})` }}>
      <circle cx={27} cy={27} r={27} fill={RED} />
      <path d="M16 16 L38 38 M38 16 L16 38" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />
    </svg>
  );
};

// ---------- the question ----------
const TERM = (n: number) => T`${n}\times${n}!`;
const CH = [T`9!-1`, T`10!-2`, T`10!-1`, T`10!`, T`11!-1`];
const PIECES = [TERM(1), T`+\,${TERM(2)}`, T`+\,${TERM(3)}`, T`+\,\cdots`, T`+\,${TERM(9)}`];

/** The prompt card: "What is 1×1! + … + 9×9! ?" with each term lit when it is spoken. */
const QCard: React.FC<{ y?: number; hl?: number[]; q?: number }> = ({ y = 160, hl = [], q = -99 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 60, top: y, width: 1800, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '22px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14, whiteSpace: 'nowrap', opacity: ease(f, 0, 10) }}>
      <div style={{ fontSize: 56, fontWeight: 800, marginRight: 8 }}>What is</div>
      {PIECES.map((p, i) => (
        <div key={i} style={{ position: 'relative', padding: '4px 8px', borderRadius: 14 }}>
          <div style={{ position: 'absolute', inset: 0, borderRadius: 14, background: C.primarySoft, opacity: ease(f, hl[i] ?? INF, 14) * (1 - ease(f, (hl[i] ?? INF) + 50, 14)) }} />
          <div style={{ position: 'relative' }}><Tex tex={p} size={56} /></div>
        </div>
      ))}
      <div style={{ fontSize: 64, fontWeight: 900, marginLeft: 30, color: VIO, opacity: q < 0 ? 1 : 0.35 + 0.65 * ease(f, q, 10) }}>?</div>
    </div>
  );
};

/** The bank's "Here n! = …", shown whenever the kid has to think. */
const Def: React.FC<{ x: number; y: number; end?: number }> = ({ x, y, end }) => (
  <Label x={x} y={y} start={0} end={end} size={60}><Tex tex={T`n!=1\times2\times\cdots\times n`} size={60} /></Label>
);

const ChoiceRow: React.FC<{ y: number; size?: number; pulses?: number[]; start?: number; left?: boolean }> = ({ y, size = 56, pulses = [], start = 40, left }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 60, top: y, width: 1800, display: 'flex', justifyContent: left ? 'flex-start' : 'center', gap: left ? 8 : 16, opacity: ease(f, start, 14) }}>
      {CH.map((c, i) => {
        const p = pulses[i] ?? INF;
        const s = 1 + 0.08 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - p) / 26)));
        return (
          <div key={i} style={{ transform: `scale(${s})`, background: C.card, border: '4px solid transparent', borderRadius: 18, padding: left ? '6px 12px' : '6px 20px', boxShadow: '0 4px 14px rgba(30,40,80,0.07)', display: 'flex', alignItems: 'center', gap: left ? 8 : 12, whiteSpace: 'nowrap' }}>
            <span style={{ color: C.muted, fontSize: size * 0.8, fontWeight: 800 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={size} />
          </div>
        );
      })}
    </div>
  );
};

// ---------- the +/- ladder (each term a gap between neighbours) ----------
type LRow = { p: string; m: string } | 'dots';
const PW = 270;
const PH = 108;
const BX = 70;
const MX = 410;
const Ladder: React.FC<{
  x: number; y: number; rows: LRow[]; rowAt: number[]; mAt?: number[];
  links?: [number, number, number][]; strikes?: [number, number, number][]; greenAt?: number;
  hideP?: number; hideM?: number; terms?: string[]; end?: number; pitch?: number;
}> = ({ x, y, rows, rowAt, mAt, links = [], strikes = [], greenAt = INF, hideP = -1, hideM = -1, terms, end = INF, pitch = 120 }) => {
  const f = useCurrentFrame();
  const out = 1 - ease(f, end - 8, 8);
  if (out <= 0) return null;
  const last = rows.length - 1;
  const dx = terms ? 330 : 0; // room for "3 × 3! =" in front of the pieces
  const sP = (i: number) => Math.min(...strikes.filter((s) => s[0] === i).map((s) => s[2]), INF);
  const sM = (i: number) => Math.min(...strikes.filter((s) => s[1] === i).map((s) => s[2]), INF);
  const piece = (i: number, kind: 'p' | 'm', tex: string) => {
    const sAt = kind === 'p' ? sP(i) : sM(i);
    const g = (kind === 'm' && i === 0) || (kind === 'p' && i === last);
    const gl = g ? ease(f, greenAt, 14) : 0;
    const prog = ease(f, sAt, 10);
    const hidden = i === last && f < (kind === 'p' ? hideP : hideM);
    const col = kind === 'p' ? PLUS : MINUST;
    const mA = kind === 'm' && mAt ? ease(f, mAt[i], 10) : 1;
    return (
      <div style={{ position: 'absolute', left: dx + (kind === 'p' ? BX : MX), top: 0, width: PW, height: PH, boxSizing: 'border-box', borderRadius: 18, background: gl > 0.5 ? C.primarySoft : kind === 'p' ? 'rgba(60,131,246,0.14)' : 'rgba(245,159,10,0.2)', border: gl > 0.5 ? `5px solid ${GRN}` : '5px solid transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: gl > 0.5 ? `0 0 24px ${GRN}` : 'none', opacity: mA }}>
        <div style={{ opacity: 1 - 0.2 * prog }}><Tex tex={hidden ? T`\square\,!` : tex} size={60} color={gl > 0.5 ? C.ink : col} /></div>
        {prog > 0 && <div style={{ position: 'absolute', left: 8, top: PH / 2 - 5, width: (PW - 16) * prog, height: 6, borderRadius: 5, background: RED, transform: 'rotate(-3deg)' }} />}
      </div>
    );
  };
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: out }}>
      {rows.map((r, i) => {
        const o = ease(f, rowAt[i], 10);
        return (
          <div key={i} style={{ position: 'absolute', left: 0, top: i * pitch, width: dx + MX + PW + 20, height: PH, opacity: o, transform: `translateY(${(1 - o) * 14}px)` }}>
            {r === 'dots' ? (
              [...(terms ? [185] : []), dx + (BX + MX + PW) / 2].map((cx) => (
                <div key={cx} style={{ position: 'absolute', left: cx - 40, top: 6, width: 80, textAlign: 'center', fontSize: 72, fontWeight: 900, color: C.muted }}>⋮</div>
              ))
            ) : (
              <>
                {i > 0 && <div style={{ position: 'absolute', left: 0, top: 18, fontSize: 64, fontWeight: 900, color: C.muted }}>+</div>}
                {terms && (
                  <>
                    <div style={{ position: 'absolute', left: 60, top: 0, width: 250, height: PH, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Tex tex={terms[i]} size={60} /></div>
                    <div style={{ position: 'absolute', left: dx - 4, top: 10, fontSize: 64, fontWeight: 900, color: C.muted }}>=</div>
                  </>
                )}
                {piece(i, 'p', r.p)}
                <div style={{ position: 'absolute', left: dx + BX + PW + 14, top: 0, width: MX - BX - PW - 28, textAlign: 'center', fontSize: 84, fontWeight: 900, lineHeight: '108px', color: C.muted }}>−</div>
                {piece(i, 'm', r.m)}
              </>
            )}
          </div>
        );
      })}
      <svg style={{ position: 'absolute', left: 0, top: 0, width: MX + PW + 40, height: rows.length * pitch, overflow: 'visible' }}>
        {links.map(([a, b, lat], k) => {
          const p = ease(f, lat, 12);
          if (p <= 0) return null;
          // straight from the "+" number to the same number with a "−", one row down (grey: runs into the ⋮)
          const [x1, y1, x2, y2] = [BX + PW / 2 + 55, a * pitch + PH / 2 + 18, MX + PW / 2 - 55, b * pitch + PH / 2 - 18];
          const [u, v] = rows[b] === 'dots' ? [0, 0.42] : rows[a] === 'dots' ? [0.62, 1] : [0, 1];
          const q = (t: number) => `${dx + x1 + (x2 - x1) * t} ${y1 + (y2 - y1) * t}`;
          return <path key={k} d={`M ${q(u)} L ${q(u + (v - u) * p)}`} fill="none" stroke={u > 0 || v < 1 ? C.muted : RED} strokeWidth={7} strokeLinecap="round" />;
        })}
      </svg>
    </div>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const go = wf(scene, 0, 'added up');
  const q = wf(scene, 0, 'can you');
  return (
    <>
      <div style={{ position: 'absolute', left: 560, top: 540, width: 800, height: 220, boxSizing: 'border-box', borderRadius: 36, background: C.card, border: `6px solid ${VIO}`, boxShadow: '0 8px 30px rgba(30,40,80,0.10)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 70px', opacity: ease(f, 20, 12) }}>
        <div style={{ fontSize: 150, fontWeight: 900, color: VIO, lineHeight: 1 }}>+</div>
        <div style={{ width: 200, height: 140, borderRadius: 22, background: C.primarySoft, border: `5px solid ${GRN}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 110, fontWeight: 900, color: GRN, opacity: ease(f, q, 8), transform: `scale(${q > f ? 0.6 : pop(f, q)})` }}>?</div>
      </div>
      {Array.from({ length: 9 }, (_, i) => {
        const s0 = i * 4;
        const s1 = go + i * 3;
        const m = ease(f, s1, 18);
        const x0 = i < 5 ? 300 + i * 270 : 435 + (i - 5) * 270;
        const y0 = i < 5 ? 170 : 310;
        const x = x0 + (960 - (x0 + 120)) * m;
        const y = y0 + (610 - y0) * m;
        return (
          <div key={i} style={{ position: 'absolute', left: x, top: y, width: 240, height: 110, boxSizing: 'border-box', borderRadius: 20, background: C.card, border: `4px solid ${GRN}`, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 14px rgba(30,40,80,0.10)', opacity: ease(f, s0, 10) * (1 - ease(f, s1 + 10, 8)), transform: `scale(${1 - 0.5 * m})` }}>
            <Tex tex={TERM(i + 1)} size={56} />
          </div>
        );
      })}
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const hl = [wf(scene, 2, 'one times one'), wf(scene, 2, 'two times two'), wf(scene, 2, 'three times three'), wf(scene, 3, 'keep going'), wf(scene, 3, 'nine times nine')];
  const pulses = [wf(scene, 4, 'nine'), wf(scene, 4, 'ten'), wf(scene, 4, 'ten', 0, 0, 1), wf(scene, 5, 'ten'), wf(scene, 5, 'eleven')];
  return (
    <>
      <QCard hl={hl} q={wf(scene, 3, 'what is')} />
      <EqSplit x={960} y={340} center size={64} parts={[
        [T`n!`, wf(scene, 1, 'n factorial')], [T`=1`, wf(scene, 1, 'means one', 1)], [T`\times 2`, wf(scene, 1, 'times two', 1)],
        [T`\times 3`, wf(scene, 1, 'times three', 1)], [T`\times\cdots\times n`, wf(scene, 1, 'all the way')],
      ]} />
      <ChoiceRow y={560} size={64} pulses={pulses} start={40} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1);
  const g0 = wf(scene, 1, 'alone is');
  const grow = ease(f, g0 - 20, 40);
  return (
    <>
      <QCard />
      <ChoiceRow y={330} size={56} start={-99} />
      <Def x={960} y={640} end={L1} />
      <EqSplit x={780} y={455} center size={64} parts={[
        [T`3\times3!`, wf(scene, 0, 'three times three factorial')], [T`=3\times6`, wf(scene, 0, 'three times six', 2)], [T`=18`, wf(scene, 0, 'eighteen')],
      ]} />
      <Win from={L1}>
        <Label x={200} y={560} center={false} start={wf(scene, 1, 'nine times nine')} size={64} color={VIO}>9 × 9!</Label>
        <div style={{ position: 'absolute', left: 200, top: 650, width: 20 + 1450 * grow, height: 70, borderRadius: 16, background: VIO, opacity: ease(f, wf(scene, 1, 'nine times nine'), 10) }} />
        <Chip x={1460} y={540} center start={wf(scene, 1, 'over three million')} color={RED} size={56}>over 3 million</Chip>
        <Label x={935} y={740} start={wf(scene, 1, 'nine times nine')} size={48} color={C.muted}>(not drawn to scale)</Label>
      </Win>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard />
    <ChoiceRow y={330} size={56} start={-99} left />
    <Def x={680} y={600} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ----- Solution 1: start small -----
const ROWS: [number, number, number, number, string][] = [[1, 1, 1, 2, '2!'], [2, 4, 5, 6, '3!'], [3, 18, 23, 24, '4!'], [4, 96, 119, 120, '5!']];
const COLX = [200, 600, 990, 1310, 1620];
const PROD = ['1 × 1', '2 × 2', '3 × 6', '4 × 24'];
const Sol1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tA = [wf(scene, 1, 'one times one'), wf(scene, 1, 'add two', 1), wf(scene, 2, 'add three', 1), wf(scene, 2, 'add four', 1)];
  const mA = [tA[0], wf(scene, 1, 'two times two'), wf(scene, 2, 'three times six'), wf(scene, 2, 'four times twenty four')];
  const nA = [wf(scene, 1, 'is one', 1), wf(scene, 1, 'which is four', 2), wf(scene, 2, 'eighteen'), wf(scene, 2, 'ninety six')];
  const sA = [wf(scene, 1, 'is one', 1), wf(scene, 1, 'is five', 1), wf(scene, 2, 'twenty three'), wf(scene, 2, 'one hundred nineteen')];
  const pA = [wf(scene, 3, 'two'), wf(scene, 3, 'six'), wf(scene, 3, 'twenty four'), wf(scene, 3, 'one hundred twenty')];
  const fA = wf(scene, 3, 'factorials');
  const lessAt = wf(scene, 4, 'one less');
  const cell = (c: number, y: number, s: number, txt: React.ReactNode, color: string) => (
    <div style={{ position: 'absolute', left: COLX[c] - 220, top: y, width: 440, textAlign: 'center', fontSize: 64, fontWeight: 900, color, opacity: ease(f, s, 10), transform: `translateY(${(1 - ease(f, s, 12)) * 12}px)` }}>{txt}</div>
  );
  const head = (c: number, s: number, t: string) => (
    <div style={{ position: 'absolute', left: COLX[c] - 170, top: 190, width: 340, textAlign: 'center', fontSize: 48, fontWeight: 800, color: C.muted, opacity: ease(f, s, 10) }}>{t}</div>
  );
  const glow = ease(f, lessAt, 14);
  return (
    <>
      {head(0, wf(scene, 0, 'few terms'), 'terms added')}
      {head(1, wf(scene, 0, 'few terms'), 'new term')}
      {head(2, wf(scene, 0, 'watch the total'), 'total')}
      {head(3, wf(scene, 3, 'add one'), 'total + 1')}
      {head(4, fA, 'factorial')}
      <div style={{ position: 'absolute', left: 60, top: 283 + 3 * 105, width: 1800, height: 100, borderRadius: 22, background: C.primarySoft, border: `4px solid ${GRN}`, opacity: glow, boxSizing: 'border-box' }} />
      {ROWS.map(([n, nt, tot, p1, fac], i) => {
        const y = 290 + i * 105;
        return (
          <div key={i}>
            {cell(0, y, tA[i], String(n), C.ink)}
            {cell(1, y, mA[i], <>{PROD[i]}<span style={{ opacity: ease(f, nA[i], 10) }}> = {nt}</span></>, VIO)}
            {cell(2, y, sA[i], String(tot), C.ink)}
            {cell(3, y, pA[i], String(p1), PLUS)}
            {cell(4, y, fA + i * 6, fac, GRN)}
          </div>
        );
      })}
      <Chip x={960} y={745} center start={wf(scene, 4, 'five factorial')} color={GRN} size={60}>
        <Tex tex={T`\text{total}=5!-1`} size={60} color="#fff" />
      </Chip>
    </>
  );
};

// ----- Solution 1: why it keeps going -----
const Block: React.FC<{ x: number; y: number; w: number; start: number; end?: number; label: string; notch?: number; color?: string; slideFrom?: number }> = ({ x, y, w, start, end = INF, label, notch = INF, color = VIO, slideFrom = 0 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const e = ease(f, start, 14);
  return (
    <div style={{ position: 'absolute', left: x, top: y + (1 - e) * slideFrom, width: w, height: 120, boxSizing: 'border-box', borderRadius: 18, background: color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: e * (1 - ease(f, end - 8, 8)), boxShadow: '0 4px 14px rgba(30,40,80,0.12)' }}>
      <Tex tex={label} size={64} color="#fff" />
      {f >= notch && (
        <div style={{ position: 'absolute', right: -6, top: -60, background: RED, color: '#fff', borderRadius: 14, padding: '0 22px', fontSize: 52, fontWeight: 900, lineHeight: '56px', transform: `scale(${pop(f, notch)})` }}>−1</div>
      )}
    </div>
  );
};
const Steps: React.FC<{ y: number; at: number[]; end?: number }> = ({ y, at: A, end = INF }) => {
  const f = useCurrentFrame();
  const H = [130, 210, 290];
  const L = [T`5!-1`, T`6!-1`, T`7!-1`];
  return (
    <div style={{ opacity: 1 - ease(f, end - 8, 8) }}>
      {L.map((t, i) => (
        <div key={i} style={{ position: 'absolute', left: 200 + i * 450, top: y - H[i] + (1 - ease(f, A[i], 14)) * 40, width: 400, height: H[i], boxSizing: 'border-box', borderRadius: 18, background: i === 0 ? GRN : VIO, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, A[i], 12) }}>
          <Tex tex={t} size={64} color="#fff" />
          <div style={{ position: 'absolute', top: H[i] + 8, width: 400, textAlign: 'center', fontSize: 48, fontWeight: 800, color: C.muted }}>{4 + i} terms</div>
        </div>
      ))}
      <div style={{ position: 'absolute', left: 1580, top: y - 140, fontSize: 110, fontWeight: 900, color: C.muted, opacity: ease(f, A[3], 12) }}>⋯</div>
    </div>
  );
};
const Sol1Why: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const bx = (i: number) => 260 + i * 240;
  const six = wf(scene, 2, 'six factorial');
  const fuse = ease(f, six, 22);
  const fin = wf(scene, 5, 'ten factorial');
  return (
    <>
      {/* L1 */}
      <Win from={0} to={L(1)}>
        <Chip x={960} y={330} center start={2} color={GRN} soft size={60}>after 4 terms: <Tex tex={T`5!-1`} size={60} /></Chip>
        <Chip x={960} y={480} center start={wf(scene, 0, 'five times five factorial')} color={VIO} size={60}><Tex tex={T`+\,5\times5!`} size={60} color="#fff" /></Chip>
      </Win>
      {/* L2: one block 5!, five more slide in */}
      <Block x={bx(0)} y={420} w={200} start={wf(scene, 1, 'one five')} end={six - 4} label={T`5!`} notch={wf(scene, 1, 'minus one')} />
      {[1, 2, 3, 4, 5].map((i) => (
        <Block key={i} x={bx(i)} y={420} w={200} start={wf(scene, 1, 'five more') + (i - 1) * 8} end={six - 4} label={T`5!`} slideFrom={-80} />
      ))}
      <EqSplit x={960} y={620} center size={72} end={six} parts={[[T`6\times5!`, wf(scene, 1, 'six of them')], [T`-1`, wf(scene, 1, 'minus one', 0, 0, 1)]]} />
      {/* L3: fuse into 6! */}
      <Block x={bx(0)} y={420} w={1400 + 40 * (1 - fuse)} start={six - 4} end={L(3)} label={T`6!`} notch={six + 4} color={GRN} />
      <EqSplit x={960} y={620} center size={72} end={L(3)} parts={[[T`6\times5!`, six], [T`=6!`, six]]} />
      <EqSplit x={960} y={740} center size={80} end={L(3)} lastColor={GRN} parts={[[T`6!-1`, wf(scene, 2, 'six factorial', 0, 0, 1)]]} />
      {/* L4: staircase */}
      <Steps y={740} end={L(4)} at={[wf(scene, 3, 'every step'), wf(scene, 3, 'every step'), wf(scene, 3, 'new term'), wf(scene, 3, 'next factorial')]} />
      {/* L5 */}
      <Label x={960} y={200} start={wf(scene, 4, 'ninth term')} size={80}>after 9 terms:</Label>
      <Label x={960} y={330} start={wf(scene, 4, 'is')} end={fin} size={150} color={VIO}>?</Label>
      <EqSplit x={960} y={330} center size={140} lastColor={GRN} parts={[[T`10!`, fin], [T`-1`, wf(scene, 5, 'minus one')]]} />
      <Chip x={960} y={560} center start={wf(scene, 5, 'choice c')} color={OK} size={72}>C · <Tex tex={T`10!-1`} size={72} color="#fff" /> ✓</Chip>
      <Confetti x={960} y={600} start={lineEnd(scene, 5)} seed={5} />
      <Chime start={lineEnd(scene, 5)} />
      {void f}
    </>
  );
};

// ----- Solution 2: make it cancel -----
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const four = wf(scene, 0, 'four factorial');
  const copies = wf(scene, 0, 'four copies');
  const three = wf(scene, 0, 'three factorial');
  const away = wf(scene, 1, 'copy away');
  const rows: LRow[] = [{ p: T`2!`, m: T`1!` }, { p: T`3!`, m: T`2!` }, { p: T`4!`, m: T`3!` }, 'dots', { p: T`10!`, m: T`9!` }];
  const tenAt = wf(scene, 4, 'ten factorial');
  const cancelAt = wf(scene, 4, 'cancel');
  return (
    <>
      {/* L1-L2: a bar 4! cut into four copies of 3! */}
      <Win from={0} to={L(2)}>
        <Label x={960} y={225} start={four} size={72} color={VIO}>
          <Tex tex={T`4!`} size={72} color={VIO} />
        </Label>
        <div style={{ position: 'absolute', left: 360, top: 340, width: 1200, height: 8, background: VIO, borderRadius: 4, opacity: ease(f, four, 10) }} />
        {[0, 1, 2, 3].map((i) => (
          <div key={i} style={{ position: 'absolute', left: 360 + i * 300, top: 380, width: 288, height: 140, boxSizing: 'border-box', borderRadius: 18, background: i === 3 && f >= away ? 'rgba(123,97,255,0.12)' : VIO, border: i === 3 && f >= away ? `5px dashed ${VIO}` : 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, copies + i * 6, 10) * (i === 3 ? 1 - 0.7 * ease(f, away, 14) : 1) }}>
            <span style={{ opacity: ease(f, three, 10) }}><Tex tex={T`3!`} size={72} color={i === 3 && f >= away ? VIO : '#fff'} /></span>
          </div>
        ))}
        <Label x={810} y={550} start={wf(scene, 1, 'three copies')} size={64} color={GRN}><Tex tex={T`3\times3!`} size={64} color={GRN} /></Label>
        <EqSplit x={960} y={670} center size={72} parts={[[T`3\times3!`, wf(scene, 1, 'three times three')], [T`=4!`, wf(scene, 1, 'four factorial')], [T`-3!`, wf(scene, 1, 'minus')]]} />
      </Win>
      {/* L3-L6: the ladder */}
      <EqSplit x={1180} y={420} size={64} end={L(3)} parts={[[T`3\times3!=4!-3!`, L(2)]]} />
      <Ladder x={60} y={170} rows={rows} pitch={120} terms={[TERM(1), TERM(2), TERM(3), '', TERM(9)]}
        rowAt={[wf(scene, 2, 'two factorial'), wf(scene, 2, 'three factorial'), wf(scene, 2, 'and so on') - 6, wf(scene, 2, 'and so on'), wf(scene, 2, 'and so on') + 6]}
        links={[[0, 1, wf(scene, 3, 'each one')], [1, 2, wf(scene, 3, 'each one', 0, 18)], [2, 3, wf(scene, 3, 'each one', 0, 36)], [3, 4, wf(scene, 3, 'each one', 0, 54)]]}
        strikes={[[0, 1, cancelAt], [1, 2, cancelAt + 8], [2, 3, cancelAt + 16], [3, 4, cancelAt + 24]]}
        greenAt={wf(scene, 4, 'left')} hideP={tenAt} hideM={wf(scene, 3, 'nine factorial')} />
      <Win from={L(3)} to={L(4)}>
        <Chip x={1180} y={250} start={wf(scene, 3, 'with a plus')} color={PLUS} size={56}>once +</Chip>
        <Chip x={1180} y={380} start={wf(scene, 3, 'with a minus')} color={MINUS} size={56}>once −</Chip>
      </Win>
      <EqSplit x={1180} y={270} size={72} lastColor={GRN} parts={[[T`10!`, tenAt], [T`-1!`, wf(scene, 4, 'minus one')]]} />
      <EqSplit x={1180} y={400} size={72} lastColor={GRN} parts={[[T`=10!-1`, wf(scene, 4, 'just one')]]} />
      <Win from={L(5)}>
        <div style={{ position: 'absolute', left: 1140, top: 550, width: 720, boxSizing: 'border-box', background: C.card, border: `5px solid ${VIO}`, borderRadius: 28, padding: '22px 34px', fontSize: 52, fontWeight: 800, lineHeight: 1.25, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, wf(scene, 5, 'when would you'), 12) }}>
          Pick it when each term is a gap between two neighbors.
        </div>
      </Win>
    </>
  );
};

// ----- traps -----
const Tiles: React.FC<{ y: number; items: { tex: string; out?: number; extra?: number }[]; par?: [string, string, number][] }> = ({ y, items, par = [] }) => {
  const f = useCurrentFrame();
  return (
    <>
      {items.map((it, i) => {
        const x = 240 + i * 370;
        const o = it.out ?? INF;
        const ex = it.extra ?? -1;
        const hidden = ex >= 0 && f < ex;
        const pr = par[i];
        return (
          <div key={i}>
            {i > 0 && <div style={{ position: 'absolute', left: x - 40, top: y + 18, width: 40, textAlign: 'center', fontSize: 56, fontWeight: 900, color: C.muted, opacity: hidden ? 0 : ease(f, 0, 10) * (1 - ease(f, Math.min(o, items[i - 1].out ?? INF), 10)) }}>+</div>}
            <div style={{ position: 'absolute', left: x, top: y, width: 330, height: 110, boxSizing: 'border-box', borderRadius: 22, background: C.card, border: `5px ${ex >= 0 ? 'dashed' : 'solid'} ${ex >= 0 ? RED : f >= o ? C.muted : GRN}`, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', opacity: hidden ? 0 : ease(f, 0, 10) * (1 - 0.3 * ease(f, o, 10)) }}>
              <Tex tex={it.tex} size={60} color={ex >= 0 ? RED : INK} />
              {f >= o && <div style={{ position: 'absolute', left: 14, top: 48, width: 302 * ease(f, o, 10), height: 7, borderRadius: 5, background: RED, transform: 'rotate(-3deg)' }} />}
            </div>
            {pr && (
              <div style={{ position: 'absolute', left: x, top: y + 125, width: 330, textAlign: 'center', fontSize: 56, fontWeight: 900, color: pr[0] === 'odd' ? GRN : MINUST, opacity: ease(f, pr[2], 10) }}>{pr[1]}</div>
            )}
          </div>
        );
      })}
    </>
  );
};
const T1 = (n: number) => ({ tex: TERM(n) });
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const head = (letter: string, v: string, a: number, e: number) => (
    <Chip x={60} y={165} start={a} end={e} color={RED} size={56}>{letter} · <Tex tex={v} size={56} color="#fff" /></Chip>
  );
  const dots = { tex: T`\cdots` };
  return (
    <>
      {/* D */}
      <Win from={0} to={L(1)}>
        {head('D', T`10!`, wf(scene, 0, 'choice d'), L(1))}
        <Tiles y={300} items={[T1(1), T1(2), dots, T1(9)]} />
        <EqSplit x={840} y={520} size={96} parts={[[T`10!`, wf(scene, 0, 'ten factorial')]]} />
        <EqSplit x={1030} y={520} size={96} color={C.muted} parts={[[T`-\,1`, wf(scene, 0, 'subtract')]]} />
        <div style={{ position: 'absolute', left: 1030, top: 582, width: 160 * ease(useCurrentFrame(), wf(scene, 0, 'leftover'), 10), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-28deg)' }} />
        <Label x={960} y={700} start={wf(scene, 0, 'forget')} size={56} color={RED}>forgot the leftover 1</Label>
      </Win>
      {/* A */}
      <Win from={L(1)} to={L(2)}>
        {head('A', T`9!-1`, wf(scene, 1, 'choice a'), L(2))}
        <Tiles y={300} items={[T1(1), dots, T1(8), { tex: TERM(9), out: wf(scene, 1, 'stop at') }]} />
        <EqSplit x={960} y={520} center size={64} parts={[[T`1\times1!+\cdots+8\times8!=9!-1`, wf(scene, 1, 'eight times eight')]]} />
        <Label x={960} y={700} start={wf(scene, 1, 'stop at')} size={56} color={RED}>stopped one term early</Label>
      </Win>
      {/* E */}
      <Win from={L(2)} to={L(3)}>
        {head('E', T`11!-1`, wf(scene, 2, 'choice e'), L(3))}
        <Tiles y={300} items={[T1(1), dots, T1(9), { tex: TERM(10), extra: wf(scene, 2, 'one term too far') }]} />
        <EqSplit x={960} y={520} center size={64} parts={[[T`1\times1!+\cdots+10\times10!=11!-1`, wf(scene, 2, 'ten times ten')]]} />
        <Label x={960} y={700} start={wf(scene, 2, 'too far')} size={56} color={RED}>one term too many</Label>
      </Win>
      {/* B */}
      <Win from={L(3)} to={L(4)}>
        {head('B', T`10!-2`, wf(scene, 3, 'choice b'), L(4))}
        <Tiles y={300} items={[{ tex: TERM(1), out: wf(scene, 3, 'first term') }, T1(2), dots, T1(9)]} />
        <EqSplit x={960} y={520} center size={72} parts={[[T`(10!-1)-1=10!-2`, wf(scene, 3, 'left out')]]} />
        <Label x={960} y={700} start={wf(scene, 3, 'left out')} size={56} color={RED}>left out the first term</Label>
      </Win>
      {/* parity */}
      <Win from={L(4)}>
        <Label x={960} y={185} start={wf(scene, 4, 'quick check')} size={60} color={VIO}>Quick check: odd or even?</Label>
        <Tiles y={290} items={[T1(1), T1(2), T1(3), dots]} par={[
          ['odd', 'odd', wf(scene, 4, 'odd')], ['even', 'even', wf(scene, 4, 'even')],
          ['even', 'even', wf(scene, 4, 'even', 0, 8)], ['even', '⋯', wf(scene, 4, 'even', 0, 16)],
        ]} />
        <Label x={960} y={500} start={wf(scene, 4, 'a two inside')} size={52} color={MINUST}>every factorial from 2! on has a factor 2</Label>
        <Label x={960} y={610} start={wf(scene, 5, 'sum is odd')} size={96} color={GRN}>the sum is odd</Label>
        <Chip x={560} y={750} center start={wf(scene, 5, 'rules out')} color={RED} soft size={56}>B · <Tex tex={T`10!-2`} size={56} color={RED} /></Chip>
        <Chip x={1360} y={750} center start={wf(scene, 5, 'rules out')} color={RED} soft size={56}>D · <Tex tex={T`10!`} size={56} color={RED} /></Chip>
        <Cross x={770} y={762} start={wf(scene, 5, 'b')} />
        <Cross x={1500} y={762} start={wf(scene, 5, 'd')} />
      </Win>
    </>
  );
};

// ----- variant -----
const VCard: React.FC<{ x: number; y: number; w: number; t: number[] }> = ({ x, y, w, t }) => (
  <>
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: 170, boxSizing: 'border-box', background: C.card, borderRadius: 28, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }} />
    <EqSplit x={x + 50} y={y + 40} size={64} parts={[[T`3\times3!`, t[0]], [T`+4\times4!`, t[1]], [T`+\cdots+7\times7!`, t[2]], [T`=\;?`, t[3]]]} />
  </>
);
/** "two factorials": empty boxes, because "?!" would read as punctuation. */
const TwoFac: React.FC<{ start: number }> = ({ start }) => (
  <EqSplit x={715} y={560} center size={96} color={VIO} parts={[[T`\square\,!\;-\;\square\,!`, start]]} />
);
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={150} start={0} color={GRN} size={56}>Your turn!</Chip>
    <VCard x={100} y={290} w={1230} t={[wf(scene, 0, 'three times three'), wf(scene, 0, 'four times four'), wf(scene, 1, 'seven times seven'), wf(scene, 1, 'can you')]} />
    <TwoFac start={wf(scene, 1, 'two factorials')} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={150} start={0} color={GRN} size={56}>Your turn!</Chip>
    <VCard x={100} y={290} w={1230} t={[0, 0, 0, 0]} />
    <TwoFac start={0} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const end = lineEnd(scene, 4);
  const rows: LRow[] = [{ p: T`4!`, m: T`3!` }, { p: T`5!`, m: T`4!` }, 'dots', { p: T`8!`, m: T`7!` }];
  const so = wf(scene, 1, 'and so on');
  const cn = wf(scene, 1, 'cancels');
  const slot = (x: number, tex: string, s: number) => (
    <div style={{ position: 'absolute', left: x, top: 250, width: 240, height: 120, boxSizing: 'border-box', borderRadius: 20, border: `5px ${f >= s ? 'solid' : 'dashed'} ${f >= s ? GRN : C.muted}`, background: f >= s ? C.primarySoft : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, wf(scene, 2, 'only pieces'), 10) }}>
      {f >= s && <Tex tex={tex} size={72} />}
    </div>
  );
  return (
    <>
      <Ladder x={40} y={170} rows={rows} pitch={130} terms={[TERM(3), TERM(4), '', TERM(7)]}
        rowAt={[wf(scene, 0, 'four factorial'), wf(scene, 0, 'five factorial'), so, wf(scene, 1, 'eight factorial')]}
        mAt={[wf(scene, 0, 'three factorial'), wf(scene, 0, 'four factorial', 0, 0, 1), so, wf(scene, 1, 'seven factorial')]}
        links={[[0, 1, cn], [1, 2, so], [2, 3, at(scene, 2)]]}
        strikes={[[0, 1, cn], [1, 2, so], [2, 3, at(scene, 2)]]}
        greenAt={wf(scene, 2, 'left')} />
      {slot(1130, T`8!`, wf(scene, 3, 'eight factorial'))}
      <Label x={1430} y={262} start={wf(scene, 2, 'only pieces')} size={96} color={C.ink}>−</Label>
      {slot(1490, T`3!`, wf(scene, 3, 'three factorial'))}
      <EqSplit x={1130} y={450} size={72} parts={[[T`=40{,}320`, wf(scene, 4, 'forty thousand')], [T`-6`, wf(scene, 4, 'six')]]} />
      <EqSplit x={1130} y={580} size={80} lastColor={GRN} parts={[[T`=40{,}314`, wf(scene, 4, 'forty thousand three hundred fourteen')]]} />
      <Confetti x={1720} y={640} start={end} seed={11} />
      <Chime start={end} />
    </>
  );
};

// ----- recap -----
const Recap: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1);
  const rows: LRow[] = [{ p: T`2!`, m: T`1!` }, { p: T`3!`, m: T`2!` }, 'dots', { p: T`10!`, m: T`9!` }];
  const cn = wf(scene, 1, 'cancels');
  return (
    <>
      <EqSplit x={960} y={170} center size={80} end={at(scene, 2)} parts={[[T`n\times n!`, wf(scene, 0, 'each term')], [T`=(n+1)!`, wf(scene, 0, 'next factorial')], [T`-n!`, wf(scene, 0, 'its own factorial')]]} />
      <Ladder x={560} y={340} rows={rows} pitch={110} end={at(scene, 2)}
        rowAt={[L1 + 2, L1 + 8, L1 + 14, L1 + 20]}
        links={[[0, 1, cn], [1, 2, cn + 8], [2, 3, cn + 16]]}
        strikes={[[0, 1, cn], [1, 2, cn + 8], [2, 3, cn + 16]]}
        greenAt={wf(scene, 1, 'only')} />
      <SignOff start={at(scene, 2, 0.1)} text="See you next time!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-small': Sol1,
  'sol1-why': Sol1Why,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): big products stacked by a "+". No answer, no choices.
export const Thumb: React.FC = () => {
  const tile = (t: string) => (
    <div style={{ background: '#fff', border: `6px solid ${GRN}`, borderRadius: 26, padding: '6px 34px', boxShadow: '0 6px 18px rgba(30,40,80,0.12)' }}><Tex tex={t} size={64} /></div>
  );
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Nine', <span key="b" style={{ color: RED }}>Big</span>, 'Products']}>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
        {tile(TERM(1))}
        <div style={{ fontSize: 64, fontWeight: 900, color: VIO, lineHeight: 1 }}>+</div>
        {tile(TERM(2))}
        <div style={{ fontSize: 64, fontWeight: 900, color: VIO, lineHeight: 1 }}>+</div>
        {tile(TERM(3))}
        <div style={{ fontSize: 64, fontWeight: 900, color: VIO, lineHeight: 1 }}>+ ⋯</div>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
