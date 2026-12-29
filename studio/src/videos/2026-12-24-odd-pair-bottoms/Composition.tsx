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

export const SLUG = '2026-12-24-odd-pair-bottoms';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary; // tops, "how many"
const VIO = C.violet; // bottoms, the half
const OK = C.green; // survivors, correct
const RED = C.red;
const BLU = C.blue; // plus piece
const AMB = C.amber; // minus piece
const MET = '#8d9ab3';

type Words = Record<string, [string, number][]>;
/** Scene-relative frame of the nth spoken `word` in line i (words.json = whisper-aligned word starts). Throws when missing. */
const wd = (s: Scene, i: number, word: string, nth = 0, off = 0) => {
  const ws = (WORDS as unknown as Words)[`${s.id}:${i}`];
  let n = 0;
  for (const [t, f] of ws) {
    if (t === word && n++ === nth) return s.lines[i].from + f + off;
  }
  throw new Error(`word "${word}" #${nth} not in ${s.id}:${i}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = (WORDS as unknown as Words)[`${s.id}:${i}`];
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- blocks ----------
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * (1 - ease(f, to - 8, 8)) }}>{children}</div>;
};

const Lbl: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 56, color = C.ink, weight = 800, center = true, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)), transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 14}px)` }}>
      {children}
    </div>
  );
};

const Pill: React.FC<{ x: number; y: number; start: number; end?: number; color: string; soft?: boolean; size?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, soft = false, size = 56, center = true, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${pop(f, start)})`, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 32px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Line: React.FC<{ x: number; y: number; center?: boolean; gap?: number; children: React.ReactNode }> = ({ x, y, center = true, gap = 16, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap, whiteSpace: 'nowrap', transform: `translateX(${center ? '-50%' : '0'})` }}>{children}</div>
);
const Op: React.FC<{ tex: string; start: number; size?: number; color?: string; end?: number }> = ({ tex, start, size = 64, color = C.ink, end = INF }) => {
  const f = useCurrentFrame();
  return (
    <span style={{ display: 'inline-block', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)), transform: `translateY(${(1 - ease(f, start, 10)) * 12}px)` }}>
      <Tex tex={tex} size={size} color={color} />
    </span>
  );
};

/** A fraction whose top and bottom appear on their own words. Strings are KaTeX. */
const Fr: React.FC<{ top: React.ReactNode; bot: React.ReactNode; ts: number; bs: number; size?: number; tc?: string; bc?: string; end?: number; pulse?: number; tags?: [number, number]; tagText?: string }> = ({
  top, bot, ts, bs, size = 64, tc = GRN, bc = VIO, end = INF, pulse = INF, tags, tagText = '',
}) => {
  const f = useCurrentFrame();
  const r = (n: React.ReactNode, c: string) => (typeof n === 'string' ? <Tex tex={n} size={size} color={c} /> : n);
  const pl = pulse < INF ? Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulse) / 26))) : 0;
  const part = (s: number): React.CSSProperties => ({ margin: '-6px 0', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 10}px)` });
  const tag = (s: number, pos: React.CSSProperties) => (
    <div style={{ position: 'absolute', right: 0, ...pos, opacity: ease(f, s, 8), transform: `scale(${pop(f, s)})`, background: AMB, color: '#fff', borderRadius: 999, padding: '0 22px', fontSize: 52, fontWeight: 900 }}>{tagText}</div>
  );
  return (
    <div style={{ position: 'relative', display: 'inline-flex', flexDirection: 'column', alignItems: 'center', padding: tags ? '0 150px 0 8px' : '0 8px', opacity: 1 - ease(f, end - 7, 7), transform: `scale(${1 + 0.14 * pl})` }}>
      <div style={{ ...part(ts), display: 'flex' }}>{r(top, tc)}</div>
      <div style={{ height: 6, minWidth: size, background: C.ink, borderRadius: 3, margin: '2px 0', width: tags ? 'calc(100% - 158px)' : '100%', opacity: ease(f, ts, 8) }} />
      <div style={{ ...part(bs), display: 'flex' }}>{r(bot, bc)}</div>
      {tags && (
        <>
          {tag(tags[0], { top: 0 })}
          {tag(tags[1], { bottom: 0 })}
        </>
      )}
    </div>
  );
};

const Cross: React.FC<{ start: number; color?: string; children: React.ReactNode }> = ({ start, color = RED, children }) => {
  const f = useCurrentFrame();
  return (
    <span style={{ position: 'relative', display: 'inline-flex' }}>
      {children}
      <span style={{ position: 'absolute', left: -4, right: -4, top: '50%', height: 9, borderRadius: 5, background: color, transform: `scaleX(${ease(f, start, 10)}) rotate(-6deg)`, transformOrigin: '0 50%' }} />
    </span>
  );
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- the sum row: terms 1/(a×b), a ring can mark one number ----------
type Mk = [number, number?, string?]; // ring from, to, colour
const mkP = (f: number, m?: Mk) => (!m ? 0 : ease(f, m[0], 8) * (m[1] === undefined ? 1 : 1 - ease(f, m[1], 8)));
const Nm: React.FC<{ n: number; size: number; m?: Mk }> = ({ n, size, m }) => {
  const f = useCurrentFrame();
  const p = mkP(f, m);
  const c = m?.[2] ?? VIO;
  return (
    <span style={{ position: 'relative', display: 'inline-block', padding: '0 6px', transform: `scale(${1 + 0.1 * p})` }}>
      <span style={{ position: 'absolute', inset: -2, borderRadius: 16, border: `${p > 0.05 ? 5 : 0}px solid ${c}`, background: `${c}22`, opacity: p }} />
      <span style={{ position: 'relative' }}><Tex tex={String(n)} size={size} color={p > 0.5 ? c : C.ink} /></span>
    </span>
  );
};
const Term: React.FC<{ a: number; b: number; size?: number; ma?: Mk; mb?: Mk; hl?: [number, number] }> = ({ a, b, size = 56, ma, mb, hl }) => {
  const f = useCurrentFrame();
  const h = hl ? ease(f, hl[0], 8) * (1 - ease(f, hl[1], 8)) : 0;
  return (
    <span style={{ display: 'inline-flex', flexDirection: 'column', alignItems: 'center', padding: '2px 8px', borderRadius: 18, background: `rgba(12,194,129,${0.2 * h})`, outline: `${h > 0.05 ? 4 : 0}px solid rgba(12,194,129,${0.9 * h})` }}>
      <span style={{ margin: '-6px 0' }}><Tex tex="1" size={size} /></span>
      <span style={{ height: 6, alignSelf: 'stretch', background: C.ink, borderRadius: 3, margin: '8px 0' }} />
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 2, whiteSpace: 'nowrap', margin: '-6px 0' }}>
        <Nm n={a} size={size} m={ma} />
        <Tex tex={T`\times`} size={size} />
        <Nm n={b} size={size} m={mb} />
      </span>
    </span>
  );
};
type It = { a: number; b: number; s?: number; hl?: [number, number]; ma?: Mk; mb?: Mk; dots?: false } | { dots: true; s?: number };
const SumRow: React.FC<{ items: It[]; size?: number; q?: number }> = ({ items, size = 56, q }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, whiteSpace: 'nowrap' }}>
      {items.map((it, i) => (
        <span key={i} style={{ display: 'inline-flex', alignItems: 'center', gap: 8, opacity: it.s === undefined ? 1 : ease(f, it.s, 8) }}>
          {i > 0 && <Tex tex="+" size={size} />}
          {it.dots ? <Tex tex={T`\cdots`} size={size} /> : <Term a={it.a} b={it.b} size={size} ma={it.ma} mb={it.mb} hl={it.hl} />}
        </span>
      ))}
      {q !== undefined && <Op tex={T`=\;?`} start={q} size={size} />}
    </div>
  );
};
const t = (a: number, b: number, o: Partial<Extract<It, { a: number }>> = {}): It => ({ a, b, ...o });
const FULL: It[] = [t(1, 3), t(3, 5), t(5, 7), { dots: true }, t(19, 21)];
const VAR: It[] = [t(3, 5), t(5, 7), { dots: true }, t(11, 13)];
const Row: React.FC<{ y: number; items: It[]; size?: number; q?: number }> = ({ y, items, size = 56, q }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, top: y, display: 'flex', justifyContent: 'center', ...fadeUp(f, 0, 8) }}>
      <SumRow items={items} size={size} q={q} />
    </div>
  );
};
const QCard: React.FC<{ y: number; items: It[]; size?: number }> = ({ y, items, size = 56 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 40, top: y, width: 1840, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '10px 28px 14px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, whiteSpace: 'nowrap', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, 0, 8) }}>
      <span style={{ fontSize: 52, fontWeight: 800 }}>What is</span>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <SumRow items={items} size={size} />
        <Tex tex="?" size={size} />
      </div>
    </div>
  );
};

// ---------- the five choices ----------
const CHOICE: [number, number][] = [[1, 21], [10, 21], [1, 2], [19, 21], [20, 21]];
const ChoiceRow: React.FC<{ y: number; size?: number; lit?: number[]; dim?: boolean; okAt?: number; bad?: Record<number, number>; start?: number; left?: boolean }> = ({
  y, size = 52, lit = [], dim = false, okAt = INF, bad = {}, start = 0, left = false,
}) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, top: y, display: 'flex', justifyContent: left ? 'flex-start' : 'center', paddingLeft: left ? 90 : 0, gap: 22, whiteSpace: 'nowrap', ...fadeUp(f, start, 8) }}>
      {CHOICE.map(([tp, bt], i) => {
        const on = lit[i] ?? (dim ? INF : 0);
        const light = f >= on;
        const p = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - on) / 24)));
        const ok = i === 1 && f >= okAt;
        const x = bad[i] !== undefined && f >= bad[i];
        return (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, background: ok ? OK : C.card, color: ok ? '#fff' : C.ink, border: `4px solid ${x ? RED : ok ? OK : light && dim ? VIO : 'transparent'}`, borderRadius: 20, padding: '12px 22px', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', opacity: light ? 1 : 0.35, transform: `scale(${1 + 0.1 * p * (dim ? 1 : 0)})` }}>
            <span style={{ fontSize: 48, fontWeight: 900, color: ok ? '#fff' : VIO }}>{'ABCDE'[i]}</span>
            <Tex tex={T`\dfrac{${tp}}{${bt}}`} size={size} color={x ? RED : ok ? '#fff' : C.ink} />
            {ok && <span style={{ fontSize: 52, fontWeight: 900 }}>✓</span>}
            {x && <span style={{ fontSize: 52, fontWeight: 900, color: RED }}>✗</span>}
          </div>
        );
      })}
    </div>
  );
};

const RedCard: React.FC<{ x: number; y: number; start: number; end?: number; letter: string; t: number; b: number; ts: number; bs: number }> = ({ x, y, start, end = INF, letter, t: tp, b, ts, bs }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 26, padding: '8px 40px', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      <span style={{ fontSize: 72, fontWeight: 900, color: RED }}>{letter}</span>
      <Fr top={String(tp)} bot={String(b)} ts={ts} bs={bs} size={64} tc={RED} bc={RED} />
    </div>
  );
};

// ---------- the difference ladder: plus piece (blue) and minus piece (amber) per row ----------
type Cell = { tex: string; s: number; strike?: number; green?: number };
type LR = { sign?: boolean; p?: Cell; m?: Cell; dots?: number };
const LX = 480, LY = 150, LS = 56;
const SW = 56, PW = 130, MW = 200;
const Piece: React.FC<{ c: Cell; col: string; w: number }> = ({ c, col, w }) => {
  const f = useCurrentFrame();
  const g = c.green !== undefined && f >= c.green;
  const pu = c.green !== undefined ? Math.sin(Math.PI * Math.min(1, Math.max(0, (f - c.green) / 26))) : 0;
  const st = c.strike !== undefined ? ease(f, c.strike, 10) : 0;
  return (
    <div style={{ position: 'relative', width: w, display: 'flex', justifyContent: 'center', opacity: ease(f, c.s, 8) * (1 - 0.55 * st), transform: `scale(${1 + 0.16 * pu})` }}>
      <span style={{ margin: '-8px 0' }}><Tex tex={c.tex} size={LS} color={g ? OK : col} /></span>
      <div style={{ position: 'absolute', left: 8, right: 8, top: '50%', height: 8, borderRadius: 4, background: '#6b7385', transform: `scaleX(${st}) rotate(-8deg)`, transformOrigin: '0 50%' }} />
    </div>
  );
};
const RH = (r: LR) => (r.dots !== undefined ? 70 : 150);
const Ladder: React.FC<{ rows: LR[]; half: number }> = ({ rows, half }) => {
  const f = useCurrentFrame();
  const first = Math.min(...rows.map((r) => r.p?.s ?? r.m?.s ?? r.dots ?? INF));
  const ys = rows.map((_, i) => rows.slice(0, i).reduce((a, r) => a + RH(r), 0));
  const H = rows.reduce((a, r) => a + RH(r), 0);
  return (
    <>
      <div style={{ position: 'absolute', left: LX - 40, top: LY - 10, width: SW + PW + MW + 80, height: H + 10, boxSizing: 'border-box', borderLeft: `7px solid ${MET}`, borderRight: `7px solid ${MET}`, borderRadius: 30, opacity: ease(f, first, 10) }} />
      <div style={{ position: 'absolute', left: 60, top: LY + H / 2 - 150, display: 'flex', alignItems: 'center', gap: 22, opacity: ease(f, half, 10), transform: `scale(${pop(f, half)})`, transformOrigin: '50% 50%' }}>
        <Tex tex={T`\dfrac12`} size={140} color={VIO} />
        <Tex tex={T`\times`} size={90} />
      </div>
      <Lbl x={60} y={LY + H / 2 + 205} start={half} size={48} color={VIO} center={false}>take half of<br />every row</Lbl>
      {rows.map((r, i) => (
        <div key={i} style={{ position: 'absolute', left: LX, top: LY + ys[i], height: RH(r), display: 'flex', alignItems: 'center', whiteSpace: 'nowrap' }}>
          {r.dots !== undefined ? (
            <div style={{ width: SW + PW + MW, textAlign: 'center', fontSize: 72, fontWeight: 900, color: MET, opacity: ease(f, r.dots, 8) }}>⋮</div>
          ) : (
            <>
              <div style={{ width: SW, opacity: r.sign ? ease(f, r.p!.s, 8) : 0 }}><Tex tex="+" size={LS} /></div>
              {r.p && <Piece c={r.p} col={BLU} w={PW} />}
              {r.m && <Piece c={r.m} col={AMB} w={MW} />}
            </>
          )}
        </div>
      ))}
    </>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = () => {
  const f = useCurrentFrame();
  const g = (k: number): Mk => [24 + k * 11, 24 + k * 11 + 22];
  const items: It[] = [t(1, 3, { ma: g(0), mb: g(1) }), t(3, 5, { ma: g(2), mb: g(3) }), t(5, 7, { ma: g(4), mb: g(5) }), { dots: true }, t(19, 21, { ma: g(6), mb: g(7) })];
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, top: 290, display: 'flex', justifyContent: 'center', ...fadeUp(f, 0, 12) }}>
      <SumRow items={items} size={76} />
    </div>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const w = (i: number, word: string, nth = 0) => wd(scene, i, word, nth);
  const items: It[] = [
    t(1, 3, { hl: [w(1, 'one'), w(1, 'plus')] }),
    t(3, 5, { hl: [w(1, 'plus'), w(1, 'plus', 1)] }),
    t(5, 7, { hl: [w(1, 'plus', 1), at(scene, 2)] }),
    { dots: true },
    t(19, 21, { hl: [w(2, 'one'), at(scene, 3)] }),
  ];
  const lit = [w(3, 'a'), w(3, 'b'), w(3, 'c'), w(4, 'd'), w(4, 'e')];
  return (
    <>
      <QCard y={170} items={items} size={60} />
      <ChoiceRow y={520} dim lit={lit} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, word: string, nth = 0) => wd(scene, i, word, nth);
  const end = at(scene, 1);
  const r = (word: string): Mk => [w(0, word), end];
  const items: It[] = [t(1, 3, { ma: r('one') }), t(3, 5, { ma: r('three') }), t(5, 7, { ma: r('five') }), { dots: true }, t(19, 21, { ma: r('nineteen') })];
  const s0 = w(1, 'one'), s1 = w(1, 'twenty');
  const odd = w(1, 'odd');
  return (
    <>
      <Row y={140} items={items} size={56} />
      <ChoiceRow y={345} size={48} />
      {Array.from({ length: 20 }, (_, i) => {
        const n = i + 1;
        const s = s0 + ((s1 - s0) * i) / 19;
        const on = n % 2 === 1 ? f >= odd + ((n - 1) / 2) * 5 : false;
        return (
          <div key={n} style={{ position: 'absolute', left: 120 + i * 84, top: 530, width: 78, height: 84, boxSizing: 'border-box', borderRadius: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900,
            background: on ? VIO : '#fff', color: on ? '#fff' : C.ink, border: `4px solid ${on ? VIO : C.line}`, opacity: ease(f, s, 8) }}>{n}</div>
        );
      })}
      <Pill x={960} y={670} start={w(1, 'ten')} color={GRN} soft size={60}>10 fractions</Pill>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <Row y={140} items={FULL} q={0} />
    <ChoiceRow y={370} size={48} left />
    <Countdown scene={scene} seconds={5} x={1500} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: add and watch ----------
const RY = (i: number) => 196 + i * 155;
const Sol1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, tt = 0) => at(scene, i, tt);
  const w = (i: number, word: string, nth = 0, off = 0) => wd(scene, i, word, nth, off);
  const colored = f >= w(5, 'top');
  const lastRing = (): Mk => [w(5, 'last'), L(6), VIO];
  const rows = [
    { a: 1, b: 3, fs: w(1, 'one'), ts: w(1, "that's"), top: '1', bot: '3' },
    { a: 3, b: 5, fs: w(2, 'three'), ts: w(2, "that's"), top: '2', bot: '5' },
    { a: 5, b: 7, fs: w(3, 'five'), ts: w(3, "that's"), top: '3', bot: '7' },
    { a: 7, b: 9, fs: w(6, 'one'), ts: w(7, 'four'), top: '4', bot: '9' },
  ];
  const done = w(7, 'nine', 1); // the test is complete
  const pul = [w(4, 'one'), w(4, 'two'), w(4, 'three')];
  return (
    <>
      <Win from={0} to={w(0, 'fraction') + 12}>
        <Row y={330} items={FULL} size={56} />
      </Win>
      <Win from={0} to={L(8) + 6}>
        <Lbl x={482} y={128} start={w(0, 'fraction')} size={52} color={MET}>fraction</Lbl>
        <Lbl x={790} y={128} start={w(0, 'total')} size={52} color={MET}>added so far</Lbl>
        {rows.map((r, i) => (
          <div key={i}>
            <div style={{ position: 'absolute', left: 60, width: 500, top: RY(i), display: 'flex', justifyContent: 'flex-end', opacity: ease(f, r.fs, 8) }}>
              <Term a={r.a} b={r.b} size={52} mb={i < 3 ? lastRing() : undefined} />
            </div>
            <div style={{ position: 'absolute', left: 640, width: 300, top: RY(i), display: 'flex', justifyContent: 'center', transform: `scale(${1 + 0.06 * ease(f, L(4), 12)})` }}>
              <Fr top={r.top} bot={r.bot} ts={r.ts} bs={r.ts} size={52} tc={colored ? GRN : C.ink} bc={colored ? VIO : C.ink} pulse={i < 3 ? pul[i] : INF} end={i === 3 ? w(7, 'four') : INF} />
            </div>
          </div>
        ))}
        {/* row 4: 28/63 then 4/9 */}
        <div style={{ position: 'absolute', left: 640, width: 300, top: RY(3), display: 'flex', justifyContent: 'center' }}>
          <Fr top="28" bot="63" ts={w(6, 'twenty-eight')} bs={w(6, 'twenty-eight')} size={52} tc={C.ink} bc={C.ink} end={w(7, 'four')} />
        </div>
        <div style={{ position: 'absolute', left: 640, width: 300, top: RY(3), display: 'flex', justifyContent: 'center', opacity: ease(f, w(7, 'four'), 6) }}>
          <Fr top="4" bot="9" ts={w(7, 'four')} bs={w(7, 'four')} size={52} tc={f >= done ? OK : GRN} bc={f >= done ? OK : VIO} pulse={done} />
        </div>
        {f >= done && <Lbl x={1010} y={RY(3) + 36} start={done} size={72} color={OK} weight={900}>✓</Lbl>}
        {/* L6: bottoms link to the last odd number of each row */}
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={900}>
          {[0, 1, 2].map((i) => (
            <g key={i} opacity={ease(f, w(5, 'bottom') + i * 4, 10) * (1 - ease(f, L(6), 8))} stroke={VIO} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round">
              <path d={`M 578 ${RY(i) + 110} L 730 ${RY(i) + 110}`} />
              <path d={`M 712 ${RY(i) + 92} L 732 ${RY(i) + 110} L 712 ${RY(i) + 128}`} />
            </g>
          ))}
        </svg>
      </Win>

      {/* work panel */}
      <Win from={L(1)} to={L(2)}>
        <Line x={1000} y={200} center={false}>
          <Op tex={T`1\times3=`} start={w(1, 'one')} size={72} />
          <Op tex="3" start={w(1, 'three', 1)} size={72} color={VIO} />
        </Line>
        <Line x={1000} y={340} center={false} gap={30}>
          <Op tex={T`\dfrac{1}{3}`} start={w(1, 'one', 1)} size={80} color={GRN} />
        </Line>
        <Lbl x={1100} y={400} start={w(1, 'first')} size={52} color={MET} center={false}>first fraction</Lbl>
      </Win>
      <Win from={L(2)} to={L(3)}>
        <Line x={1000} y={170} center={false}>
          <Op tex={T`3\times5=`} start={w(2, 'three')} size={72} />
          <Op tex="15" start={w(2, 'fifteen')} size={72} color={VIO} />
        </Line>
        <Line x={1000} y={300} center={false}>
          <Op tex={T`\dfrac{1}{3}=`} start={w(2, 'one')} size={56} />
          <Op tex={T`\dfrac{5}{15}`} start={w(2, 'five', 1)} size={56} />
        </Line>
        <Line x={1000} y={460} center={false}>
          <Op tex={T`\dfrac{5}{15}+\dfrac{1}{15}=`} start={w(2, 'adding')} size={56} />
          <Op tex={T`\dfrac{6}{15}`} start={w(2, 'six')} size={56} />
          <Op tex={T`=\dfrac{2}{5}`} start={w(2, "that's")} size={56} />
        </Line>
      </Win>
      <Win from={L(3)} to={L(4)}>
        <Line x={1000} y={170} center={false}>
          <Op tex={T`5\times7=`} start={w(3, 'five')} size={72} />
          <Op tex="35" start={w(3, 'thirty-five')} size={72} color={VIO} />
        </Line>
        <Line x={1000} y={300} center={false}>
          <Op tex={T`\dfrac{2}{5}=`} start={w(3, 'two')} size={56} />
          <Op tex={T`\dfrac{14}{35}`} start={w(3, 'fourteen')} size={56} />
        </Line>
        <Line x={1000} y={460} center={false}>
          <Op tex={T`\dfrac{14}{35}+\dfrac{1}{35}=`} start={w(3, 'adding')} size={56} />
          <Op tex={T`\dfrac{15}{35}`} start={w(3, 'fifteen')} size={56} />
          <Op tex={T`=\dfrac{3}{7}`} start={w(3, "that's")} size={56} />
        </Line>
      </Win>
      {/* L6: the pattern named */}
      <Win from={L(5)} to={L(6)}>
        <Line x={1000} y={250} center={false}>
          <Fr top="3" bot="7" ts={w(5, 'top')} bs={w(5, 'bottom')} size={110} tc={GRN} bc={VIO} />
        </Line>
      </Win>
      <Win from={L(5)} to={L(6)}>
        <Pill x={1240} y={280} start={w(5, 'counts')} color={GRN} soft size={56} center={false}>how many fractions</Pill>
        <Pill x={1240} y={440} start={w(5, 'last')} color={VIO} soft size={56} center={false}>last odd number</Pill>
      </Win>
      <Win from={L(6)} to={L(7)}>
        <Line x={1000} y={170} center={false}>
          <Op tex={T`7\times9=`} start={w(6, 'seven')} size={72} />
          <Op tex="63" start={w(6, 'sixty-three')} size={72} color={VIO} />
        </Line>
        <Line x={1000} y={300} center={false}>
          <Op tex={T`\dfrac{3}{7}=`} start={w(6, 'three')} size={56} />
          <Op tex={T`\dfrac{27}{63}`} start={w(6, 'twenty-seven')} size={56} />
        </Line>
        <Line x={1000} y={460} center={false}>
          <Op tex={T`\dfrac{27}{63}+\dfrac{1}{63}=`} start={w(6, 'so')} size={56} />
          <Op tex={T`\dfrac{28}{63}`} start={w(6, 'twenty-eight')} size={56} />
        </Line>
      </Win>
      <Win from={L(7)} to={L(8)}>
        <Line x={1000} y={200} center={false} gap={20}>
          <Fr top="28" bot="63" ts={w(7, 'divide')} bs={w(7, 'divide')} size={72} tc={C.ink} bc={C.ink} tags={[w(7, 'seven'), w(7, 'seven', 0, 4)]} tagText="÷ 7" />
          <Op tex="=" start={w(7, 'four')} size={72} />
          <Fr top="4" bot="9" ts={w(7, 'four')} bs={w(7, 'four')} size={72} tc={GRN} bc={VIO} />
        </Line>
        <Pill x={1000} y={520} start={w(7, 'four', 1)} color={GRN} soft size={56} center={false}>4 fractions</Pill>
        <Pill x={1420} y={520} start={w(7, 'ending')} color={VIO} soft size={56} center={false}>ends at 9</Pill>
      </Win>

      {/* L9-L10: all ten fractions */}
      <Win from={L(8)} to={INF}>
        <Pill x={510} y={290} start={w(8, 'ten')} color={GRN} soft size={60}>10 fractions</Pill>
        <Pill x={1500} y={450} start={w(8, 'twenty-one')} color={VIO} soft size={60}>last odd number: 21</Pill>
        <Lbl x={790} y={300} start={w(8, 'ten', 0, 8)} size={64} color={GRN} weight={900}>→</Lbl>
        <Lbl x={1110} y={455} start={w(8, 'twenty-one', 0, 8)} size={64} color={VIO} weight={900}>←</Lbl>
        {/* the empty fraction frame, filled on the reveal */}
        <div style={{ position: 'absolute', left: 890, top: 280, width: 140, height: 100, boxSizing: 'border-box', border: `5px dashed ${GRN}`, borderRadius: 18, background: '#fff' }} />
        <div style={{ position: 'absolute', left: 860, top: 390, width: 200, height: 8, borderRadius: 4, background: C.ink }} />
        <div style={{ position: 'absolute', left: 890, top: 410, width: 140, height: 100, boxSizing: 'border-box', border: `5px dashed ${VIO}`, borderRadius: 18, background: '#fff' }} />
        <Lbl x={960} y={295} start={w(9, 'ten')} size={72} color={GRN} weight={900}>10</Lbl>
        <Lbl x={960} y={425} start={w(9, 'twenty-one')} size={72} color={VIO} weight={900}>21</Lbl>
        <Pill x={960} y={600} start={w(9, 'b')} color={OK} size={80}>choice B ✓</Pill>
        <Confetti x={960} y={450} start={w(9, 'b')} seed={5} />
      </Win>
      <Chime start={lineEnd(scene, 9)} />
    </>
  );
};

// ---------- solution 2: split and cancel ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const w = (i: number, word: string, nth = 0, off = 0) => wd(scene, i, word, nth, off);
  const rows: LR[] = [
    { p: { tex: '1', s: w(5, 'one'), green: w(7, 'one') }, m: { tex: T`-\dfrac13`, s: w(5, 'one', 1), strike: w(6, 'they') } },
    { sign: true, p: { tex: T`\dfrac13`, s: w(5, 'one', 2), strike: w(6, 'they') }, m: { tex: T`-\dfrac15`, s: w(5, 'one', 3), strike: w(6, 'they', 0, 10) } },
    { sign: true, p: { tex: T`\dfrac15`, s: w(5, 'one', 4), strike: w(6, 'they', 0, 10) }, m: { tex: T`-\dfrac17`, s: w(5, 'one', 5), strike: w(6, 'they', 0, 20) } },
    { dots: w(5, 'seven', 0, 2) },
    { sign: true, p: { tex: T`\dfrac{1}{19}`, s: w(5, 'seven', 0, 8), strike: w(6, 'they', 0, 32) }, m: { tex: T`-\dfrac{1}{21}`, s: w(5, 'seven', 0, 8), green: w(7, 'minus') } },
  ];
  const end = lineEnd(scene, 8);
  return (
    <>
      {/* L1 */}
      <Win from={0} to={L(1)}>
        <Lbl x={960} y={330} start={w(0, 'pattern')} size={96} weight={900}>A pattern… <span style={{ color: VIO }}>but why?</span></Lbl>
      </Win>
      {/* L2-L3 */}
      <Win from={L(1)} to={w(3, 'three')}>
        <Line x={960} y={150} gap={6}>
          <Op tex={T`\dfrac13`} start={w(1, 'one')} size={64} color={BLU} />
          <Op tex={T`-\dfrac15`} start={w(1, 'minus')} size={64} color={AMB} />
          <Op tex={T`=\dfrac{5}{15}`} start={w(1, 'five', 1)} size={64} color={BLU} />
          <Op tex={T`-\dfrac{3}{15}`} start={w(1, 'minus', 1)} size={64} color={AMB} />
          <Op tex={T`=\dfrac{2}{15}`} start={w(1, 'two')} size={64} color={VIO} />
        </Line>
      </Win>
      <Win from={L(2)} to={w(3, 'three')}>
        <Line x={960} y={340} gap={20}>
          <Op tex={T`\dfrac{1}{15}=`} start={w(2, 'one')} size={64} color={OK} />
          <Op tex={T`\dfrac12\times`} start={w(2, 'half')} size={64} color={VIO} />
          <Op tex={T`\dfrac{2}{15}`} start={w(2, 'that')} size={64} />
        </Line>
        {/* a bar of two cells, one lit */}
        {[0, 1].map((k) => (
          <div key={k} style={{ position: 'absolute', left: 660 + k * 300, top: 535, width: 300, height: 180, boxSizing: 'border-box', borderRadius: 20, border: `5px solid ${k === 0 ? OK : MET}`, background: k === 0 && f >= w(2, 'half') ? 'rgba(33,196,93,0.28)' : '#fff', opacity: ease(f, w(2, 'second'), 10), display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            {k === 0 && <Tex tex={T`\dfrac{1}{15}`} size={56} color={OK} />}
          </div>
        ))}
        <Lbl x={960} y={730} start={w(2, 'second')} size={52} color={MET}>the whole bar is 2/15</Lbl>
      </Win>
      {/* L4: two apart */}
      <Win from={L(3)} to={L(4)}>
        {[[450, 1, 3, w(3, 'every')], [960, 3, 5, w(3, 'three')], [1470, 19, 21, w(3, 'every', 0, 14)]].map(([cx, a, b, s], i) => (
          <PairArc key={i} cx={cx} y={200} a={String(a)} b={String(b)} start={s} />
        ))}
        <Lbl x={960} y={470} start={w(3, 'apart')} size={64} color={VIO}>two apart</Lbl>
        <Pill x={960} y={570} start={w(3, 'top')} color={AMB} size={60}>top: 5 − 3 = 2</Pill>
        <Lbl x={960} y={680} start={w(3, 'every')} size={52} color={MET}>every pair is 2 apart</Lbl>
      </Win>
      {/* L5: the rule */}
      <Win from={L(4)} to={w(5, 'one')}>
        <Line x={960} y={290} gap={14}>
          <Op tex={T`\dfrac{1}{3\times5}=`} start={w(4, 'each')} size={80} />
          <Op tex={T`\dfrac12`} start={w(4, 'half')} size={80} color={VIO} />
          <Op tex={T`\Bigl(\dfrac13`} start={w(4, 'one')} size={80} color={BLU} />
          <Op tex={T`-\dfrac15\Bigr)`} start={w(4, 'minus')} size={80} color={AMB} />
        </Line>
        <Pill x={900} y={560} start={w(4, 'first')} color={BLU} soft size={56}>first number</Pill>
        <Pill x={1360} y={560} start={w(4, 'second')} color={AMB} soft size={56}>second number</Pill>
      </Win>
      {/* L6-L10: the ladder */}
      <Win from={L(5)} to={INF}>
        <Ladder rows={rows} half={w(5, 'one')} />
      </Win>
      <Win from={L(6)} to={w(7, 'one')}>
        <Lbl x={960} y={572} start={w(6, 'meets')} size={52} color={MET} center={false}>1/7 and 1/19 cancel too:</Lbl>
        <Lbl x={960} y={640} start={w(6, 'meets')} size={52} color={MET} center={false}>their partners are in the ⋮ rows</Lbl>
      </Win>
      <Win from={L(7)} to={INF}>
        <Lbl x={1250} y={150} start={w(7, 'survive')} size={56} color={OK}>only the ends survive</Lbl>
      </Win>
      <Win from={L(8)} to={INF}>
        <Line x={960} y={225} center={false} gap={6}>
          <Op tex={T`1-\dfrac{1}{21}=`} start={w(8, 'one')} size={56} />
          <Op tex={T`\dfrac{20}{21}`} start={w(8, 'twenty')} size={56} color={OK} />
        </Line>
        <Line x={960} y={395} center={false} gap={6}>
          <Op tex={T`\dfrac12\times\dfrac{20}{21}=`} start={w(8, 'half')} size={56} />
          <Op tex={T`\dfrac{10}{21}`} start={w(8, 'ten')} size={64} color={OK} />
        </Line>
        <Confetti x={1560} y={470} start={w(8, 'ten')} seed={7} />
      </Win>
      <Win from={L(9)} to={INF}>
        <Pill x={1000} y={620} start={w(9, 'when')} color={VIO} size={56} center={false}>when to use it</Pill>
        <Pill x={1480} y={623} start={w(9, 'sure')} color={OK} soft size={52} center={false}>to be sure</Pill>
      </Win>
      <Win from={L(9)} to={INF}>
        <Pill x={1000} y={725} start={w(9, 'pattern')} color={AMB} soft size={52} center={false}>pattern hard to spot</Pill>
      </Win>
      <Chime start={end} />
    </>
  );
};

const PairArc: React.FC<{ cx: number; y: number; a: string; b: string; start: number }> = ({ cx, y, a, b, start }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: cx - 190, top: y, width: 380, height: 230, opacity: ease(f, start, 8) }}>
      <svg width={380} height={170} style={{ position: 'absolute', left: 0, top: 0 }}>
        <path d="M 95 134 Q 190 24 285 134" fill="none" stroke={VIO} strokeWidth={7} strokeLinecap="round" strokeDasharray={300} strokeDashoffset={300 * (1 - ease(f, start + 4, 14))} />
        <path d="M 270 108 L 287 136 L 256 132" fill="none" stroke={VIO} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" opacity={ease(f, start + 12, 6)} />
      </svg>
      <div style={{ position: 'absolute', left: 140, top: 4, width: 100, textAlign: 'center', fontSize: 56, fontWeight: 900, color: VIO, opacity: ease(f, start + 4, 10) }}>+2</div>
      <div style={{ position: 'absolute', left: 20, top: 130, width: 150, textAlign: 'center', fontSize: 80, fontWeight: 900 }}>{a}</div>
      <div style={{ position: 'absolute', left: 210, top: 130, width: 150, textAlign: 'center', fontSize: 80, fontWeight: 900 }}>{b}</div>
    </div>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const w = (i: number, word: string, nth = 0, off = 0) => wd(scene, i, word, nth, off);
  const bad = { 4: w(0, 'forget'), 2: w(1, 'drop'), 3: w(2, 'copies'), 0: w(4, 'just') };
  const BX = 620, BW = 1100;
  const bx = (v: number) => BX + BW * v;
  return (
    <>
      {/* L1: E forgot the half */}
      <Win from={0} to={L(1)}>
        <RedCard x={100} y={300} start={w(0, 'e')} letter="E" t={20} b={21} ts={w(0, 'twenty')} bs={w(0, 'twenty-one')} />
        <div style={{ position: 'absolute', left: 740, top: 310, width: 120, height: 120, boxSizing: 'border-box', border: `6px dashed ${VIO}`, borderRadius: 22, opacity: ease(f, w(0, 'is'), 10) }} />
        <Line x={880} y={300} center={false}>
          <Op tex={T`\times\dfrac{20}{21}`} start={w(0, 'is')} size={72} />
        </Line>
        <Pill x={880} y={500} start={w(0, 'get')} color={VIO} soft size={56} center={false}>the half is missing</Pill>
      </Win>
      {/* L2: C dropped 1/21 */}
      <Win from={L(1)} to={L(2)}>
        <RedCard x={100} y={300} start={w(1, 'c')} letter="C" t={1} b={2} ts={w(1, 'one')} bs={w(1, 'two')} />
        <Line x={700} y={300} center={false} gap={8}>
          <Op tex={T`\dfrac12\times\Bigl(1-`} start={w(1, 'drop')} size={72} />
          <span style={{ opacity: ease(f, w(1, 'drop'), 8) }}>
            <Cross start={w(1, 'end')}><Tex tex={T`\dfrac{1}{21}`} size={72} color={RED} /></Cross>
          </span>
          <Op tex={T`\Bigr)`} start={w(1, 'drop')} size={72} />
        </Line>
        <Pill x={700} y={520} start={w(1, 'but')} color={RED} soft size={56} center={false}>nothing cancels 1/21</Pill>
      </Win>
      {/* L3: D copied 19 and 21 */}
      <Win from={L(2)} to={L(3)}>
        <RedCard x={100} y={300} start={w(2, 'd')} letter="D" t={19} b={21} ts={w(2, 'nineteen')} bs={w(2, 'twenty-one')} />
        <div style={{ position: 'absolute', left: 900, top: 230, opacity: ease(f, w(2, 'last'), 8) }}>
          <Term a={19} b={21} size={72} ma={[w(2, 'copies'), INF, RED]} mb={[w(2, 'copies'), INF, RED]} />
        </div>
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={900} opacity={ease(f, w(2, 'copies'), 10)}>
          <defs>
            <marker id="ah" markerWidth="6" markerHeight="6" refX="4" refY="3" orient="auto"><path d="M 0 0 L 6 3 L 0 6" fill="none" stroke={RED} strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" /></marker>
          </defs>
          <g stroke={RED} strokeWidth={7} fill="none" strokeLinecap="round">
            <path d="M 956 458 C 930 600, 560 600, 345 372" markerEnd="url(#ah)" />
            <path d="M 1128 458 C 1110 680, 540 700, 345 492" markerEnd="url(#ah)" />
          </g>
        </svg>
      </Win>
      {/* L4: D is beyond one half */}
      <Win from={L(3)} to={L(4)}>
        <RedCard x={100} y={235} start={0} letter="D" t={19} b={21} ts={0} bs={0} />
        <div style={{ position: 'absolute', left: BX, top: 305, width: BW, height: 36, borderRadius: 18, background: '#e3e6ee' }} />
        {[[0, '0', MET], [0.5, T`\dfrac12`, VIO], [1, '1', MET]].map(([v, tx, col], i) => (
          <div key={i}>
            <div style={{ position: 'absolute', left: bx(v as number) - 4, top: 293, width: 8, height: 60, borderRadius: 4, background: col as string, opacity: i === 1 ? ease(f, w(3, 'than'), 8) : 1 }} />
            <div style={{ position: 'absolute', left: bx(v as number) - 60, top: 360, width: 120, display: 'flex', justifyContent: 'center', opacity: i === 1 ? ease(f, w(3, 'than'), 8) : 1 }}>
              <Tex tex={tx as string} size={60} color={col as string} />
            </div>
          </div>
        ))}
        <div style={{ position: 'absolute', left: bx(19 / 21) - 16, top: 278, width: 0, height: 0, borderLeft: '16px solid transparent', borderRight: '16px solid transparent', borderTop: `24px solid ${RED}`, opacity: ease(f, w(3, 'more'), 8) }} />
        <Lbl x={bx(19 / 21)} y={112} start={w(3, 'more')} size={60}><Tex tex={T`\dfrac{19}{21}`} size={60} color={RED} /></Lbl>
        <Line x={860} y={470} gap={8}>
          <Op tex={T`\dfrac12\times\dfrac{20}{21}<\dfrac12`} start={w(3, 'half')} size={64} />
        </Line>
      </Win>
      {/* L5: A is the leftover end piece */}
      <Win from={L(4)} to={INF}>
        <RedCard x={100} y={300} start={w(4, 'a')} letter="A" t={1} b={21} ts={w(4, 'one')} bs={w(4, 'twenty-one')} />
        {[[1 / 21, RED, T`\dfrac{1}{21}`, w(4, 'leftover'), 300], [1 / 3, VIO, T`\dfrac13`, w(4, 'one', 1), 460]].map(([v, col, tx, s, y], i) => (
          <div key={i}>
            <div style={{ position: 'absolute', left: 700, top: y as number, width: 1100 * (v as number) * ease(f, s as number, 16), height: 60, borderRadius: 16, background: col as string }} />
            <Lbl x={700 + 1100 * (v as number) + 40} y={(y as number) - 40} start={(s as number) + 6} center={false} size={60}><Tex tex={tx as string} size={60} color={col as string} /></Lbl>
          </div>
        ))}
        <Lbl x={960} y={585} start={w(4, 'leftover')} size={56} color={MET}>bars drawn to scale</Lbl>
      </Win>
      <ChoiceRow y={672} size={48} okAt={0} bad={bad} />
    </>
  );
};

// ---------- variant ----------
const VarCard: React.FC<{ items: It[]; q?: number }> = ({ items, q = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 40, top: 150, width: 1840, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 28px', display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, 0, 8) }}>
      <SumRow items={items} size={60} q={q} />
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => {
  const w = (i: number, word: string, nth = 0) => wd(scene, i, word, nth);
  const items: It[] = [t(3, 5, { s: w(0, 'one') - 6 }), t(5, 7, { s: w(0, 'one', 1) - 6 }), { dots: true, s: w(1, 'keep') }, t(11, 13, { s: w(1, 'one') - 4 })];
  return (
    <>
      <VarCard items={items} q={w(1, "what's")} />
      <Pill x={960} y={500} start={w(0, 'starts')} color={VIO} soft size={64}>a later start</Pill>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VarCard items={VAR} q={0} />
    <Countdown scene={scene} seconds={5} x={960} y={622} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const w = (i: number, word: string, nth = 0, off = 0) => wd(scene, i, word, nth, off);
  const mid = w(1, 'again');
  const rows: LR[] = [
    { p: { tex: T`\dfrac13`, s: L(1), green: w(1, 'one') }, m: { tex: T`-\dfrac15`, s: L(1), strike: mid } },
    { sign: true, p: { tex: T`\dfrac15`, s: L(1), strike: mid }, m: { tex: T`-\dfrac17`, s: L(1), strike: mid + 8 } },
    { dots: L(1) },
    { sign: true, p: { tex: T`\dfrac{1}{11}`, s: L(1), strike: mid + 16 }, m: { tex: T`-\dfrac{1}{13}`, s: L(1), green: w(1, 'one', 2) } },
  ];
  return (
    <>
      <Win from={0} to={L(1)}>
        <Row y={160} items={VAR} size={56} />
        <Pill x={620} y={520} start={w(0, 'two')} color={VIO} soft size={64}>2 apart</Pill>
        <Pill x={1240} y={520} start={w(0, 'so', 0, -10)} color={VIO} size={64}>take half</Pill>
      </Win>
      <Win from={L(1)} to={L(2)}>
        <Ladder rows={rows} half={L(1)} />
        <Lbl x={1250} y={300} start={w(1, 'not')} size={64} color={MET}>first piece: not 1</Lbl>
      </Win>
      <Win from={L(2)} to={INF}>
        <Line x={960} y={150} gap={6}>
          <Op tex={T`\dfrac13=`} start={w(2, 'one')} size={56} color={BLU} />
          <Op tex={T`\dfrac{13}{39}`} start={w(2, 'thirteen')} size={56} color={BLU} />
        </Line>
        <Line x={960} y={320} gap={6}>
          <Op tex={T`\dfrac{1}{13}=`} start={w(2, 'one', 1)} size={56} color={AMB} />
          <Op tex={T`\dfrac{3}{39}`} start={w(2, 'three', 1)} size={56} color={AMB} />
        </Line>
        <Line x={960} y={490} gap={6}>
          <Op tex={T`\dfrac{13}{39}-\dfrac{3}{39}=`} start={w(2, 'difference')} size={56} />
          <Op tex={T`\dfrac{10}{39}`} start={w(2, 'ten')} size={56} />
        </Line>
        <Line x={960} y={655} gap={6}>
          <Op tex={T`\dfrac12\times\dfrac{10}{39}=`} start={w(2, 'half')} size={56} color={VIO} />
          <Op tex={T`\dfrac{5}{39}`} start={w(3, 'five')} size={72} color={OK} />
        </Line>
        <Confetti x={1500} y={700} start={w(3, 'five')} seed={13} />
      </Win>
      <Chime start={lineEnd(scene, 3)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const w = (i: number, word: string, nth = 0, off = 0) => wd(scene, i, word, nth, off);
  return (
    <>
      <Win from={0} to={L(1)}>
        <Line x={960} y={300} gap={14}>
          <Op tex={T`\dfrac{1}{a\times b}=`} start={w(0, 'split')} size={80} />
          <Op tex={T`\dfrac12`} start={w(0, 'into')} size={80} color={VIO} />
          <Op tex={T`\Bigl(\dfrac1a`} start={w(0, 'difference')} size={80} color={BLU} />
          <Op tex={T`-\dfrac1b\Bigr)`} start={w(0, 'difference', 0, 14)} size={80} color={AMB} />
        </Line>
        <Pill x={960} y={560} start={w(0, 'difference', 0, 14)} color={VIO} soft size={60}>when b = a + 2</Pill>
        <Lbl x={960} y={680} start={w(0, 'so', 0, -9)} size={60} color={OK}>the middle pieces cancel</Lbl>
      </Win>
      <Win from={L(1)} to={L(2)}>
        {[[w(1, 'which'), '1', 'which ends are left?'], [w(1, 'do'), '2', 'take half?']].map(([s, n, tx], i) => (
          <div key={i} style={{ position: 'absolute', left: 360, top: 250 + i * 190, width: 1200, height: 140, boxSizing: 'border-box', display: 'flex', alignItems: 'center', gap: 36, padding: '0 40px', background: '#fff', border: `6px solid ${VIO}`, borderRadius: 32, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, s as number, 10), transform: `translateY(${(1 - ease(f, s as number, 12)) * 20}px)` }}>
            <span style={{ fontSize: 72, fontWeight: 900, color: VIO }}>{n}</span>
            <span style={{ fontSize: 64, fontWeight: 800 }}>{tx}</span>
          </div>
        ))}
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="See you next time!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  sol1: Sol1,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the sum and a big question mark. No answer, no pieces, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Find the', <span key="u" style={{ color: RED }}>Secret</span>]}>
    <div style={{ width: 690, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
      <SumRow items={[t(1, 3), t(3, 5), { dots: true }]} size={64} />
      <SumRow items={[{ dots: true }, t(19, 21)]} size={64} />
      <div style={{ fontSize: 190, fontWeight: 900, color: VIO, lineHeight: 1 }}>?</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
