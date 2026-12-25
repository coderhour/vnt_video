import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, Explainer, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { Answer } from '../../lib/ui';

export const SLUG = '2026-12-24-at-least-double-cards';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
const NEVER = 1e9;
const GREEN = '#0cc281', RED = '#ef4343', VIO = '#7b61ff', GREY = '#d8dce6', AMB = '#f59f0a';
const L = at;

const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));

// ---------------------------------------------------------------- small pieces
const Lbl: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; w?: number; align?: 'left' | 'center'; children: React.ReactNode }> = ({ x, y, start, end, color = C.ink, size = 48, w = 800, align = 'left', children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: align === 'center' ? x - w / 2 : x, top: y, width: w, textAlign: align, fontSize: size, fontWeight: 800, color, opacity: o, transform: `translateY(${(1 - o) * 12}px)`, whiteSpace: 'nowrap', lineHeight: 1.2 }}>{children}</div>;
};

const TexAt: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; w?: number }> = ({ x, y, start, end, tex, size = 64, color = C.ink, w = 900 }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x - w / 2, top: y, width: w, textAlign: 'center', opacity: o, transform: `translateY(${(1 - o) * 14}px)`, whiteSpace: 'nowrap' }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; solid?: boolean; children: React.ReactNode }> = ({ x, y, start, end, color, size = 48, solid, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `translateY(${(1 - o) * 14}px)`, whiteSpace: 'nowrap', background: solid ? color : '#fff', color: solid ? '#fff' : color, border: `4px solid ${color}`, borderRadius: 999, padding: '4px 26px', fontSize: size, fontWeight: 900 }}>
      {children}
    </div>
  );
};

const Box: React.FC<{ x: number; y: number; w: number; start: number; end?: number; border?: string; size?: number; children: React.ReactNode }> = ({ x, y, w, start, end, border, size = 48, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: '#fff', borderRadius: 28, padding: '14px 32px', fontSize: size, fontWeight: 800, lineHeight: 1.35, border: border ? `5px solid ${border}` : undefined, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: o, transform: `translateY(${(1 - o) * 14}px)` }}>
      {children}
    </div>
  );
};

const Mk: React.FC<{ x: number; y: number; ok: boolean; start: number; end?: number; size?: number }> = ({ x, y, ok, start, end, size = 56 }) => {
  const f = useCurrentFrame();
  const s = win(f, start, end);
  if (s <= 0.01) return null;
  return (
    <svg style={{ position: 'absolute', left: x, top: y, transform: `scale(${s})` }} width={size} height={size} viewBox="0 0 54 54">
      <circle cx={27} cy={27} r={27} fill={ok ? GREEN : RED} />
      {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M16 16 L38 38 M38 16 L16 38" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
    </svg>
  );
};

/** One playing card: a number, or a face-down back (with an optional "?"), or an empty dashed slot. */
const PC: React.FC<{ x: number; y: number; n?: number | string; back?: boolean; q?: boolean; slot?: boolean; w?: number; h?: number; o?: number; ring?: string; fs?: number }> = ({ x, y, n, back, q, slot, w = 110, h = 150, o = 1, ring, fs }) => {
  if (o <= 0.01) return null;
  const size = fs ?? Math.round(h * 0.42);
  const base: React.CSSProperties = { position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: 18, opacity: o, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900, fontSize: size };
  if (slot) return <div style={{ ...base, border: `4px dashed ${C.line}` }} />;
  if (back) return <div style={{ ...base, background: `repeating-linear-gradient(45deg, ${VIO}, ${VIO} 10px, #9a86ff 10px, #9a86ff 20px)`, border: `5px solid #fff`, boxShadow: '0 6px 20px rgba(60,40,160,0.25)', color: '#fff' }}>{q ? '?' : ''}</div>;
  return <div style={{ ...base, background: '#fff', border: `5px solid ${ring ?? C.line}`, boxShadow: '0 6px 20px rgba(30,40,80,0.10)', color: C.ink }}>{n}</div>;
};

/** A row of numbered cards 1..n, centred; `skip` slots are empty. */
const Deck: React.FC<{ n: number; y: number; w?: number; h?: number; gap?: number; start: number; skip?: [number, number][]; o?: number }> = ({ n, y, w = 110, h = 150, gap = 22, start, skip = [], o = 1 }) => {
  const f = useCurrentFrame();
  const x0 = (1920 - (n * w + (n - 1) * gap)) / 2;
  return (
    <>
      {range(n).map((i) => {
        const a = ease(f, start + 3 * i, 10);
        const sk = skip.find(([k]) => k === i + 1);
        const s = sk ? ease(f, sk[1], 10) : 0;
        return (
          <div key={i}>
            <PC x={x0 + i * (w + gap)} y={y + (1 - a) * 20} w={w} h={h} n={i + 1} o={a * o * (1 - s)} />
            {sk && <PC x={x0 + i * (w + gap)} y={y} w={w} h={h} slot o={s * o} />}
          </div>
        );
      })}
    </>
  );
};
const deckX = (n: number, i: number, w = 110, gap = 22) => (1920 - (n * w + (n - 1) * gap)) / 2 + (i - 1) * (w + gap);

// ---------------------------------------------------------------- the staircase table
type Geo = { N: number; R: number; x0: number; cw: number; y0: number; ry: number };
const G10: Geo = { N: 10, R: 6, x0: 560, cw: 125, y0: 250, ry: 88 };
const G12: Geo = { N: 12, R: 7, x0: 450, cw: 110, y0: 240, ry: 84 };
const cellX = (g: Geo, b: number) => g.x0 + (b - 2) * g.cw;
const cellY = (g: Geo, a: number) => g.y0 + (a - 1) * g.ry;
const colMid = (g: Geo, b: number) => cellX(g, b) + (g.cw - 10) / 2;

const Tbl: React.FC<{
  g: Geo; frameAt: number; st: (a: number, b: number) => number; rowHl?: (a: number, f: number) => number; colHl?: (b: number, f: number) => number;
  glow?: (a: number, b: number, f: number) => number; o?: number; scale?: number; tx?: number; ty?: number; labels?: boolean;
}> = ({ g, frameAt, st, rowHl, colHl, glow, o = 1, scale = 1, tx = 0, ty = 0, labels = true }) => {
  const f = useCurrentFrame();
  const fr = ease(f, frameAt, 12) * o;
  const cw = g.cw - 10, ch = g.ry - 10;
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transformOrigin: '0 0', transform: `translate(${tx}px, ${ty}px) scale(${scale})`, opacity: fr }}>
      {labels && <div style={{ position: 'absolute', left: Math.max(g.x0, 680), top: g.y0 - 150, fontSize: 44, fontWeight: 800, color: C.muted, whiteSpace: 'nowrap' }}>larger card →</div>}
      {labels && <div style={{ position: 'absolute', left: 110, top: g.y0 - 88, fontSize: 44, fontWeight: 800, color: C.muted, whiteSpace: 'nowrap' }}>smaller ↓</div>}
      {range(g.N - 1).map((i) => {
        const b = i + 2, ch1 = colHl ? colHl(b, f) : 0;
        return <div key={b} style={{ position: 'absolute', left: cellX(g, b), top: g.y0 - 88, width: cw, textAlign: 'center', fontSize: 60, fontWeight: 900, color: ch1 > 0.05 ? VIO : C.muted }}>{b}</div>;
      })}
      {range(g.R).map((i) => {
        const a = i + 1, h = rowHl ? rowHl(a, f) : 0;
        return (
          <div key={a} style={{ position: 'absolute', left: g.x0 - 110, top: cellY(g, a), width: 90, height: ch, borderRadius: 20, background: h > 0.05 ? VIO : 'transparent', color: h > 0.05 ? '#fff' : C.muted, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 60, fontWeight: 900 }}>{a}</div>
        );
      })}
      {range(g.R).flatMap((i) => range(g.N - 1 - i).map((j) => {
        const a = i + 1, b = a + 1 + j, good = b >= 2 * a, s = ease(f, st(a, b), 8), cH = colHl ? colHl(b, f) : 0, gl = glow ? glow(a, b, f) : 0;
        const bg = good ? GREEN : GREY;
        return (
          <div key={`${a}-${b}`} style={{ position: 'absolute', left: cellX(g, b), top: cellY(g, a), width: cw, height: ch, borderRadius: 16, boxSizing: 'border-box', background: s > 0 ? bg : '#fff', opacity: s > 0 ? 0.35 + 0.65 * s : 1, border: `4px solid ${gl > 0.05 ? AMB : cH > 0.05 ? VIO : C.line}`, boxShadow: gl > 0.05 ? `0 0 ${30 * gl}px ${AMB}` : cH > 0.05 && good ? `0 0 0 5px rgba(123,97,255,0.35)` : undefined, transform: `scale(${1 + 0.12 * gl})`, zIndex: gl > 0.05 ? 2 : 0 }} />
        );
      }))}
    </div>
  );
};

/** Question card with highlight marks (frames) on three phrases. */
const QText: React.FC<{ x: number; y: number; w: number; size?: number; marks?: number[]; start?: number }> = ({ x, y, w, size = 48, marks = [NEVER, NEVER, NEVER], start = 0 }) => {
  const f = useCurrentFrame();
  const M = (i: number, t: React.ReactNode) => {
    const a = ease(f, marks[i], 8);
    return <span style={{ background: `rgba(123,97,255,${0.18 * a})`, boxShadow: `0 0 0 ${6 * a}px rgba(123,97,255,${0.18 * a})`, borderRadius: 8, color: a > 0 ? '#5b3fe0' : undefined }}>{t}</span>;
  };
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 36px', fontSize: size, fontWeight: 700, lineHeight: 1.45, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 10) }}>
      Ten cards are {M(0, 'numbered 1 to 10')}. Two cards are {M(1, 'drawn at random without replacement')}. What is the probability that {M(2, 'the larger number is at least twice the smaller number')}?
    </div>
  );
};

const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number; lit?: number; litAt?: number; size?: number }> = ({ x, y, start, lit = -1, litAt = NEVER, size = 52 }) => {
  const f = useCurrentFrame();
  const vals = ['1/3', '4/9', '1/2', '5/9', '2/3'];
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22 }}>
      {vals.map((v, i) => {
        const on = i === lit ? ease(f, litAt, 10) : 0, a = ease(f, start(i), 10);
        return (
          <div key={i} style={{ opacity: a, transform: `translateY(${(1 - a) * 14}px) scale(${1 + 0.06 * on})`, background: on > 0 ? 'rgba(12,194,129,0.16)' : '#fff', border: `5px solid ${on > 0 ? GREEN : C.line}`, borderRadius: 20, padding: '6px 24px', fontSize: size, fontWeight: 900, display: 'flex', gap: 14, alignItems: 'baseline', whiteSpace: 'nowrap' }}>
            <span style={{ color: on > 0 ? GREEN : C.muted, fontSize: size * 0.7 }}>{'ABCDE'[i]}</span>{v}
          </div>
        );
      })}
    </div>
  );
};

// ============================================================ intro
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = L(scene, 0, 0.45);
  const lift = ease(f, t, 16);
  return (
    <>
      <Deck n={10} y={520} start={-60} skip={[[4, t], [8, t]]} />
      <PC x={deckX(10, 4)} y={520 - 380 * lift} back q o={lift} />
      <PC x={deckX(10, 8)} y={520 - 380 * lift} back q o={lift} />
      <Chip x={760} y={345} color={VIO} solid size={64} start={L(scene, 0, 0.7)}>at least ×2?</Chip>
    </>
  );
};

// ============================================================ question
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const lift = ease(f, L(scene, 2, 0.3), 16);
  const marks = [L(scene, 1, 0.55), L(scene, 2, 0.5), L(scene, 3, 0.45)];
  return (
    <>
      <QText x={120} y={130} w={1680} size={46} marks={marks} start={L(scene, 1, 0)} />
      <Deck n={10} y={590} start={-60} skip={[[4, L(scene, 2, 0.3)], [7, L(scene, 2, 0.3)]]} />
      <PC x={deckX(10, 4)} y={590 - 190 * lift} back q o={lift} />
      <PC x={deckX(10, 7)} y={590 - 190 * lift} back q o={lift} />
      <ChoiceRow x={400} y={770} start={(i) => L(scene, 4, 0.1 + 0.16 * i)} />
    </>
  );
};

// ============================================================ asked
const Asked: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => L(scene, i, t);
  const pair = (i: number, a: number, b: number, tex: string, chip: string, ok: boolean, end?: number) => (
    <>
      <PC x={560} y={230} n={a} w={140} h={190} o={win(useCurrentFrame(), l(i, 0.05), end)} />
      <PC x={1000} y={230} n={b} w={140} h={190} o={win(useCurrentFrame(), l(i, 0.15), end)} />
      <TexAt x={630} y={470} w={500} size={80} start={l(i, 0.4)} end={end} tex={tex} />
      <Chip x={900} y={480} color={ok ? GREEN : RED} size={52} start={l(i, 0.7)} end={end}>{chip}</Chip>
      <Mk x={ok ? 1250 : 1370} y={486} ok={ok} start={l(i, 0.82)} end={end} size={56} />
    </>
  );
  return (
    <>
      {pair(0, 3, 8, '2\\times3=6', '8 is past 6', true, l(1, 0))}
      {pair(1, 6, 9, '2\\times6=12', '9 is short of 12', false)}
    </>
  );
};

// ============================================================ try1
const Try1: SceneComponent = ({ scene }) => (
  <>
    <QText x={80} y={120} w={1180} size={46} />
    <ChoiceRow x={80} y={470} start={() => 0} size={48} />
    <Countdown scene={scene} seconds={5} x={1560} y={560} tick={TICK} />
  </>
);

// ============================================================ sol1-total
const SolTotal: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const backs = win(f, l(0, 0.2), l(2, 0.0));
  const merge = ease(f, l(2, 0.55), 18);
  return (
    <>
      <PC x={640} y={240} back q o={backs} w={140} h={190} />
      <PC x={900} y={240} back q o={backs} w={140} h={190} />
      <Lbl x={710} y={170} w={300} align="center" start={l(1, 0.1)} end={l(2, 0)} color={VIO}>10 choices</Lbl>
      <Lbl x={970} y={170} w={300} align="center" start={l(1, 0.35)} end={l(2, 0)} color={VIO}>9 choices</Lbl>
      <Chip x={1120} y={290} color={VIO} start={l(0, 0.6)} end={l(1, 0)}>how many pairs?</Chip>
      <TexAt x={960} y={680} size={110} start={l(1, 0.65)} end={l(3, 0)} tex={'10\\times9=90'} />
      {/* line 3: 3,8 and 8,3 are one pair */}
      <PC x={640} y={240} n={3} w={140} h={190} o={win(f, l(2, 0.1), l(3, 0))} ring={VIO} />
      <PC x={820} y={240} n={8} w={140} h={190} o={win(f, l(2, 0.1), l(3, 0))} ring={VIO} />
      <PC x={640} y={240 + 200 * (1 - merge)} n={8} w={140} h={190} o={win(f, l(2, 0.25), l(3, 0)) * (1 - merge)} />
      <PC x={820} y={240 + 200 * (1 - merge)} n={3} w={140} h={190} o={win(f, l(2, 0.25), l(3, 0)) * (1 - merge)} />
      <Chip x={1100} y={330} color={RED} start={l(2, 0.3)} end={l(2, 0.55)}>counted twice</Chip>
      <Chip x={1100} y={330} color={GREEN} solid start={l(2, 0.6)} end={l(3, 0)}>one pair</Chip>
      <TexAt x={960} y={290} size={96} start={l(3, 0.05)} tex={'90'} color={C.muted} w={400} />
      <TexAt x={960} y={470} size={130} start={l(3, 0.45)} tex={'90\\div2=45'} color={GREEN} />
    </>
  );
};

// ============================================================ sol1-list
const ROWS: [number, number][] = [[0, 0], [1, 0.05], [2, 0.05], [3, 0.05], [4, 0.0], [4, 0.5], [5, 0.15]]; // [line, t] where row a starts
const SolList: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => L(scene, i, t);
  const rowStart = (a: number) => l(ROWS[a][0], ROWS[a][1]);
  const rowEnd = (a: number) => (a < 6 ? rowStart(a + 1) : NEVER);
  const good = [0, 9, 7, 5, 3, 1, 0];
  const st = (a: number, b: number) => {
    const [i, t0] = ROWS[a];
    if (b < 2 * a) return l(i, t0);
    const k = b - 2 * a; // 0-based among good cells of the row
    return l(i, t0 + 0.15 + 0.07 * k);
  };
  const cnt = (a: number) => rowStart(a) + (a === 1 ? 105 : 80);
  return (
    <>
      <Tbl g={G10} frameAt={l(0, 0.1)} st={st} rowHl={(a, f) => win(f, a === 1 ? l(0, 0.55) : rowStart(a), rowEnd(a))} />
      <Lbl x={1130} y={100} w={700} start={l(0, 0.6)} size={48} color={VIO}>fix the smaller card</Lbl>
      {range(5).map((i) => {
        const a = i + 1;
        return (
          <Chip key={a} x={1710} y={cellY(G10, a) + 4} color={GREEN} solid size={48} start={a <= 3 ? l(ROWS[a][0], 0.78) : cnt(a)}>{good[a]}</Chip>
        );
      })}
      <Chip x={130} y={cellY(G10, 6) + 4} color={RED} size={48} start={l(5, 0.25)}>needs 12</Chip>
      <Mk x={1710} y={cellY(G10, 6) + 12} ok={false} start={l(5, 0.4)} size={52} />
      <Chip x={130} y={cellY(G10, 6) - 100} color={GREEN} solid size={52} start={l(5, 0.78)}>list done</Chip>
    </>
  );
};

// ============================================================ sol1-add
const SolAdd: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => L(scene, i, t);
  return (
    <>
      <TexAt x={960} y={130} w={1500} size={110} start={l(0, 0.3)} end={l(0, 0.8)} tex={'9+7+5+3+1\\phantom{=25}'} />
      <TexAt x={960} y={130} w={1500} size={110} start={l(0, 0.8)} tex={'9+7+5+3+1=25'} />
      <TexAt x={600} y={320} w={500} size={120} start={l(1, 0.2)} tex={'\\dfrac{25}{45}'} />
      <Chip x={800} y={430} color={VIO} start={l(1, 0.55)} end={l(2, 0.85)} size={52}>÷ 5, top and bottom</Chip>
      <TexAt x={1500} y={320} w={500} size={140} start={l(2, 0.25)} tex={'\\dfrac{5}{9}'} color={GREEN} />
      <Mk x={1740} y={440} ok start={l(2, 0.4)} size={64} />
      <ChoiceRow x={400} y={720} start={() => 0} lit={3} litAt={l(2, 0.55)} />
      <Answer x={1000} y={560} value="D" start={l(2, 0.9)} chime={CHIME} />
    </>
  );
};

// ============================================================ sol2
const G10S: Geo = { ...G10, R: 5 }; // no row 6: it has no good cells
const CNT = [0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5];
const Sol2: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => L(scene, i, t);
  const colT = (b: number): number => (b <= 3 ? l(1, 0.2 + 0.2 * (b - 2)) : b <= 5 ? l(2, 0.45 + 0.2 * (b - 4)) : l(3, [0.05, 0.2, 0.4, 0.55, 0.8][b - 6]));
  const colEnd = l(4, 0);
  const dim = 1 - ease(useCurrentFrame(), l(4, 0.05), 12);
  return (
    <>
      <Tbl g={G10S} frameAt={0} st={() => l(0, 0.1)} o={dim} colHl={(b, f) => win(f, colT(b), colEnd)} />
      <Lbl x={1130} y={100} w={700} start={l(0, 0.35)} end={l(4, 0)} size={48} color={VIO}>smaller ≤ half of larger</Lbl>
      {range(9).map((i) => {
        const b = i + 2;
        return <Chip key={b} x={colMid(G10, b) - 40} y={cellY(G10, 6) + 45} color={GREEN} solid size={48} start={colT(b) + 6} end={colEnd}>{CNT[b]}</Chip>;
      })}
      {range(9).map((i) => {
        const b = i + 2;
        return <Chip key={`t${b}`} x={colMid(G10, b) - 40} y={130} color={GREEN} solid size={48} start={colEnd} end={l(5, 0)}>{CNT[b]}</Chip>;
      })}
      <TexAt x={960} y={230} w={1400} size={84} start={l(4, 0.2)} tex={'1+1+2+2+3+3+4+4=20'} />
      <TexAt x={960} y={420} w={1000} size={120} start={l(4, 0.6)} tex={'20+5=25'} color={GREEN} />
      <Chip x={470} y={620} color={VIO} size={56} start={l(5, 0.4)}>a second count to check the first</Chip>
    </>
  );
};

// ============================================================ traps
const EXACT: [number, number][] = [[1, 2], [2, 4], [3, 6], [4, 8], [5, 10]];
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const g1 = (k: number) => l(1, 0.3 + 0.14 * k);
  const glow = (a: number, b: number, fr: number) => {
    const k = EXACT.findIndex(([x, y]) => x === a && y === b);
    if (k < 0) return 0;
    return win(fr, g1(k), l(3, 0));
  };
  const px = 1440, dim = 1 - 0.75 * ease(f, l(3, 0.05), 12);
  return (
    <>
      <Tbl g={G10} frameAt={0} st={() => 0} o={dim} glow={glow} scale={0.8} ty={60} labels={false} />
      <Chip x={px} y={130} color={RED} size={52} start={l(0, 0.1)} end={l(3, 0)}>B  4/9</Chip>
      <Lbl x={px} y={240} w={440} start={l(0, 0.5)} end={l(3, 0)} size={44} color={RED}>MORE than twice</Lbl>
      <Lbl x={px} y={360} w={440} start={l(1, 0.5)} end={l(3, 0)} size={44} color={AMB}>exact doubles</Lbl>
      <TexAt x={px + 200} y={460} w={440} size={64} start={l(2, 0.1)} end={l(3, 0)} tex={'25-5=20'} />
      <TexAt x={px + 200} y={570} w={440} size={64} start={l(2, 0.45)} end={l(3, 0)} tex={'\\dfrac{20}{45}=\\dfrac{4}{9}'} color={RED} />
      <Chip x={px} y={130} color={RED} size={52} start={l(3, 0.1)} end={l(4, 0)}>C  1/2</Chip>
      <TexAt x={px + 200} y={270} w={440} size={64} start={l(3, 0.45)} end={l(4, 0)} tex={'45\\div2=22.5'} />
      <Chip x={px} y={400} color={RED} size={48} start={l(3, 0.7)} end={l(4, 0)}>22.5 pairs?</Chip>
      <Mk x={px + 360} y={408} ok={false} start={l(3, 0.8)} end={l(4, 0)} size={52} />
      <Chip x={px} y={130} color={RED} size={52} start={l(4, 0.1)} end={l(5, 0)}>A  1/3</Chip>
      <TexAt x={px + 200} y={270} w={440} size={64} start={l(4, 0.35)} end={l(5, 0)} tex={'\\dfrac{15}{45}=\\dfrac{1}{3}'} color={RED} />
      <Lbl x={px} y={480} w={440} start={l(4, 0.7)} end={l(5, 0)} size={48} color={RED}>at least 3 times</Lbl>
      <Chip x={px} y={130} color={RED} size={52} start={l(5, 0.1)}>E  2/3</Chip>
      <TexAt x={px + 200} y={270} w={440} size={64} start={l(5, 0.35)} tex={'\\dfrac{30}{45}=\\dfrac{2}{3}'} color={RED} />
      <Lbl x={px} y={480} w={440} start={l(5, 0.7)} size={48} color={RED}>our list has 25</Lbl>
    </>
  );
};

// ============================================================ variant
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const lift = ease(f, L(scene, 1, 0.4), 16);
  return (
    <>
      <Box x={420} y={140} w={1080} start={L(scene, 0, 0.15)} border={VIO} size={56}>Now 12 cards: 1 to 12</Box>
      <Deck n={12} y={560} w={100} h={140} gap={16} start={L(scene, 0, 0.3)} skip={[[3, L(scene, 1, 0.4)], [9, L(scene, 1, 0.4)]]} />
      <PC x={deckX(12, 3, 100, 16)} y={560 - 190 * lift} w={100} h={140} back q o={lift} />
      <PC x={deckX(12, 9, 100, 16)} y={560 - 190 * lift} w={100} h={140} back q o={lift} />
    </>
  );
};

const Try2: SceneComponent = ({ scene }) => (
  <>
    <Box x={120} y={150} w={1180} start={0} border={VIO} size={52}>12 cards, numbered 1 to 12. Two are drawn at random. What is the chance that the larger number is at least twice the smaller?</Box>
    <Countdown scene={scene} seconds={5} x={1560} y={560} tick={TICK} />
  </>
);

// ============================================================ variant-answer
const VA_ROWS: [number, number][] = [[1, 0.1], [1, 0.55], [2, 0.05], [2, 0.3], [2, 0.55], [2, 0.8], [3, 0.1]]; // [line, t] row a starts (index a-1)
const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const rs = (a: number) => l(VA_ROWS[a - 1][0], VA_ROWS[a - 1][1]);
  const re = (a: number) => (a < 7 ? rs(a + 1) : l(4, 0));
  const st = (a: number, b: number) => (b < 2 * a ? rs(a) : rs(a) + 8 + 5 * (b - 2 * a));
  const good = [11, 9, 7, 5, 3, 1];
  const dim = 1 - ease(f, l(4, 0.05), 12);
  return (
    <>
      <TexAt x={960} y={180} w={1400} size={120} start={l(0, 0.1)} end={l(1, 0)} tex={'12\\times11=132'} />
      <TexAt x={960} y={400} w={1400} size={120} start={l(0, 0.65)} end={l(1, 0)} tex={'132\\div2=66'} color={VIO} />
      <Tbl g={G12} frameAt={l(1, 0)} st={st} o={dim} rowHl={(a, fr) => win(fr, rs(a), re(a))} />
      <Chip x={1330} y={40} color={VIO} size={48} start={l(1, 0.1)} end={l(4, 0)}>66 pairs</Chip>
      {range(6).map((i) => (
        <Chip key={i} x={1700} y={cellY(G12, i + 1) + 2} color={GREEN} solid size={48} start={rs(i + 1) + (i >= 2 ? 35 : 70)} end={l(4, 0)}>{good[i]}</Chip>
      ))}
      <Chip x={60} y={cellY(G12, 7) + 2} color={RED} size={44} start={l(3, 0.3)} end={l(4, 0)}>needs 14</Chip>
      <Mk x={1700} y={cellY(G12, 7) + 8} ok={false} start={l(3, 0.5)} end={l(4, 0)} size={52} />
      <TexAt x={960} y={260} w={1600} size={100} start={l(4, 0.2)} end={l(4, 0.8)} tex={'11+9+7+5+3+1\\phantom{=36}'} />
      <TexAt x={960} y={260} w={1600} size={100} start={l(4, 0.8)} end={l(5, 0)} tex={'11+9+7+5+3+1=36'} />
      <TexAt x={960} y={240} w={900} size={150} start={l(5, 0.2)} end={l(6, 0)} tex={'\\dfrac{36}{66}'} />
      <Chip x={1180} y={300} color={VIO} size={52} start={l(5, 0.6)} end={l(6, 0)}>÷ 6</Chip>
      <Box x={700} y={230} w={520} start={l(6, 0.2)} border={GREEN} size={48}><div style={{ display: 'flex', justifyContent: 'center', padding: '30px 0' }}><Tex tex={'\\dfrac{6}{11}'} size={150} color={GREEN} /></div></Box>
      <Mk x={1260} y={330} ok start={l(6, 0.45)} size={80} />
      <Sequence from={l(6, 0.9)}><Audio src={CHIME} volume={0.3} /></Sequence>
    </>
  );
};

// ============================================================ recap
const Recap: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => L(scene, i, t);
  const steps = ['fix the smaller', 'count the larger', 'add'];
  return (
    <>
      {steps.map((s, i) => (
        <Chip key={s} x={[140, 720, 1350][i]} y={380} color={[VIO, VIO, GREEN][i]} solid={i === 2} size={60} start={l(0, 0.25 + 0.25 * i)} end={l(1, 0)}>{s}</Chip>
      ))}
      <Lbl x={635} y={385} w={80} start={l(0, 0.4)} end={l(1, 0)} size={60} color={C.muted}>→</Lbl>
      <Lbl x={1265} y={385} w={80} start={l(0, 0.65)} end={l(1, 0)} size={60} color={C.muted}>→</Lbl>
      <SignOff start={l(1, 0.1)} text="See you next time!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-total': SolTotal,
  'sol1-list': SolList,
  'sol1-add': SolAdd,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style" /> : null;

/** Thumb: two big cards, "4" and "?", on a fan of card backs. No fraction, no staircase. */
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Twice', <span key="e" style={{ color: C.red }}>as Big?</span>]}>
    <div style={{ position: 'relative', width: 640, height: 520 }}>
      {[-24, -12, 0, 12, 24].map((r, i) => (
        <div key={i} style={{ position: 'absolute', left: 250 + r * 6, top: 20 + Math.abs(r), width: 190, height: 260, borderRadius: 26, transform: `rotate(${r}deg)`, background: `repeating-linear-gradient(45deg, ${VIO}, ${VIO} 12px, #9a86ff 12px, #9a86ff 24px)`, border: '7px solid #fff', boxShadow: '0 8px 24px rgba(60,40,160,0.3)' }} />
      ))}
      <div style={{ position: 'absolute', left: 30, top: 190, width: 280, height: 340, borderRadius: 34, background: '#fff', border: `8px solid ${C.line}`, boxShadow: '0 12px 30px rgba(30,40,80,0.25)', transform: 'rotate(-7deg)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 210, fontWeight: 900, color: C.ink }}>4</div>
      <div style={{ position: 'absolute', left: 340, top: 170, width: 280, height: 340, borderRadius: 34, background: '#fff', border: `8px solid ${GREEN}`, boxShadow: '0 12px 30px rgba(30,40,80,0.25)', transform: 'rotate(7deg)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 210, fontWeight: 900, color: GREEN }}>?</div>
    </div>
  </ThumbFrame>
);
