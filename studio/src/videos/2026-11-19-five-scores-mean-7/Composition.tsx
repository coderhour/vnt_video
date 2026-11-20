import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { C } from '../../lib/theme';
import { Confetti } from '../../lib/ui';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-11-19-five-scores-mean-7';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const HIGH = C.violet; // the two high scores
const LOW = C.amber; // the two low scores
const MIDC = C.primary; // the middle score (the median)
const OK = C.green;
const RED = C.red;
const INK = C.ink;
const MUTED = C.muted;
const EMPTY = '#cfd5e2';
const MINUS = '−';
const TIMES = '×';

const cv = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const lerp = (a: number, b: number, p: number) => a + (b - a) * p;

// ---------- voice timing (words.json = speech timing of every WAV, see scratchpad words_five.py) ----------
type WJ = Record<string, [string, number][] | [number, number][]>;
const WJS = WORDS as unknown as WJ;
/** Scene-relative frame of a spoken phrase in line i. `skip` = which word of the phrase to return, `nth` = which occurrence. */
const wf = (s: Scene, i: number, phrase: string, skip = 0, nth = 0) => {
  const ws = WJS[`${s.id}:${i}`] as [string, number][];
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1];
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Speech segments (start, end) of line i, scene-relative. */
const segs = (s: Scene, i: number) => (WJS[`${s.id}:${i}:segs`] as [number, number][]).map(([a, b]) => [s.lines[i].from + a, s.lines[i].from + b] as const);
/** Frame just after the last spoken sound of line i. */
const lineEnd = (s: Scene, i: number) => {
  const g = segs(s, i);
  return g[g.length - 1][1] + 6;
};

// ---------- small building blocks ----------
const Chip: React.FC<{ x: number; y: number; start: number; color?: string; size?: number; pad?: number; end?: number; cx?: boolean; solid?: boolean; dashed?: boolean; children: React.ReactNode }> = ({ x, y, start, color = INK, size = 50, pad = 30, end, cx = false, solid = false, dashed = false, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (end !== undefined ? fadeTo(f, end, 0, 10) : 1);
  if (o <= 0.01) return null;
  const inner = (
    <div style={{ background: solid ? color : C.card, border: `5px ${dashed ? 'dashed' : 'solid'} ${color}`, color: solid ? '#fff' : color, borderRadius: 999, padding: `4px ${pad}px`, fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 6px 20px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', gap: 14, opacity: o, transform: `translateY(${(1 - ease(f, start, 10)) * 24}px)` }}>
      {children}
    </div>
  );
  return cx ? <div style={{ position: 'absolute', left: x - 700, top: y, width: 1400, display: 'flex', justifyContent: 'center' }}>{inner}</div> : <div style={{ position: 'absolute', left: x, top: y }}>{inner}</div>;
};

/** Plain text at (x, y); `align: center` centres on x. `strike` draws a red line through it from that frame. */
const Tx: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; strike?: number; align?: 'left' | 'center'; w?: number; dim?: number; children: React.ReactNode }> = ({ x, y, start, end, size = 52, color = INK, weight = 800, strike, align = 'left', w = 1000, dim, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (end !== undefined ? fadeTo(f, end, 0, 10) : 1) * (dim !== undefined ? fadeTo(f, dim, 0.35, 10) : 1);
  if (o <= 0.01) return null;
  const sp = strike !== undefined ? ease(f, strike, 14) : 0;
  const inner = (
    <div style={{ position: 'relative', display: 'inline-block', whiteSpace: 'nowrap', fontSize: size, fontWeight: weight, color, lineHeight: 1.2 }}>
      {children}
      {sp > 0 && <div style={{ position: 'absolute', left: -10, top: '52%', height: 8, width: `calc(${sp * 100}% + 20px)`, background: RED, borderRadius: 5 }} />}
    </div>
  );
  return (
    <div style={{ position: 'absolute', left: align === 'center' ? x - w / 2 : x, top: y, width: align === 'center' ? w : undefined, textAlign: align, opacity: o, transform: `translateY(${(1 - ease(f, start, 10)) * 14}px)` }}>
      {inner}
    </div>
  );
};

/** An equation row built from pieces that each appear on their own word. `strike` crosses out the whole row. */
const Eq: React.FC<{ x: number; y: number; pieces: [string, number, string?][]; size?: number; align?: 'left' | 'center'; w?: number; end?: number; strike?: number; color?: string }> = ({ x, y, pieces, size = 60, align = 'left', w = 1200, end, strike, color = INK }) => {
  const f = useCurrentFrame();
  const first = Math.min(...pieces.map((p) => p[1]));
  const o = end !== undefined ? fadeTo(f, end, 0, 10) : 1;
  if (o <= 0.01 || f < first) return null;
  const sp = strike !== undefined ? ease(f, strike, 16) : 0;
  return (
    <div style={{ position: 'absolute', left: align === 'center' ? x - w / 2 : x, top: y, width: align === 'center' ? w : undefined, display: 'flex', justifyContent: align === 'center' ? 'center' : 'flex-start', opacity: o }}>
      <div style={{ position: 'relative', display: 'flex', gap: '0.3em', whiteSpace: 'nowrap', fontSize: size, fontWeight: 900, color, lineHeight: 1.2 }}>
        {pieces.map(([t, st, col], i) => (
          <span key={i} style={{ ...fadeUp(f, st, 10), color: col ?? color }}>
            {t}
          </span>
        ))}
        {sp > 0 && <div style={{ position: 'absolute', left: -14, top: '52%', height: 9, width: `calc(${sp * 100}% + 28px)`, background: RED, borderRadius: 5 }} />}
      </div>
    </div>
  );
};

const Chime: React.FC<{ at: number }> = ({ at: a }) => (
  <Sequence from={a} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Badge: React.FC<{ x: number; y: number; start: number; value: string; label?: string; r?: number }> = ({ x, y, start, value, label, r = 100 }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 10);
  if (p <= 0.01) return null;
  const sc = 1 + 0.12 * Math.sin(Math.PI * cv((f - start) / 14, 0, 1));
  return (
    <>
      <div style={{ position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: r * 0.95, fontWeight: 900, opacity: p, transform: `scale(${p * sc})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>
        {value}
      </div>
      {label && (
        <div style={{ position: 'absolute', left: x - 200, top: y + r + 14, width: 400, textAlign: 'center', fontSize: 46, fontWeight: 900, color: OK, opacity: p }}>{label}</div>
      )}
    </>
  );
};

const Win: React.FC<{ from: number; to?: number; children: React.ReactNode }> = ({ from, to, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, from, 10) * (to !== undefined ? fadeTo(f, to, 0, 10) : 1);
  if (o <= 0.01) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

// ---------- the score line-up: five rounded cards, left = lowest ----------
type LC = { v?: string; c?: string; at?: number; soft?: boolean; dx?: number; dy?: number; o?: number };
type Geo = { x: number; y: number; cw: number; ch: number; gap: number; fs: number };
const BIG: Geo = { x: 455, y: 330, cw: 170, ch: 150, gap: 40, fs: 78 };
const MINI: Geo = { x: 1566, y: 150, cw: 52, ch: 70, gap: 14, fs: 40 };
const geoMix = (a: Geo, b: Geo, p: number): Geo => ({ x: lerp(a.x, b.x, p), y: lerp(a.y, b.y, p), cw: lerp(a.cw, b.cw, p), ch: lerp(a.ch, b.ch, p), gap: lerp(a.gap, b.gap, p), fs: lerp(a.fs, b.fs, p) });
const cardX = (g: Geo, i: number) => g.x + i * (g.cw + g.gap);
const cardCx = (g: Geo, i: number) => cardX(g, i) + g.cw / 2;

const Lineup: React.FC<{ g: Geo; cards: LC[]; o?: number }> = ({ g, cards, o = 1 }) => {
  const f = useCurrentFrame();
  if (o <= 0.01) return null;
  return (
    <>
      {cards.map((cd, i) => {
        const filled = cd.v !== undefined && f >= (cd.at ?? -999);
        const bump = filled ? Math.sin(Math.PI * cv((f - (cd.at ?? -999)) / 10, 0, 1)) : 0;
        const c = cd.c ?? EMPTY;
        const bg = filled ? (cd.soft ? `${c}2e` : c) : C.card;
        const fg = filled ? (cd.soft ? c : '#fff') : cd.c ? c : MUTED;
        const txt = filled ? cd.v! : '?';
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: cardX(g, i) + (cd.dx ?? 0),
              top: g.y + (cd.dy ?? 0),
              width: g.cw,
              height: g.ch,
              boxSizing: 'border-box',
              borderRadius: g.cw * 0.14,
              border: `${Math.max(3, g.cw * 0.035)}px solid ${c}`,
              background: bg,
              color: fg,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: g.fs * (txt.length > 2 ? 0.8 : 1),
              fontWeight: 900,
              opacity: o * (cd.o ?? 1),
              transform: `scale(${1 + 0.14 * bump})`,
              boxShadow: g.cw > 100 ? '0 6px 18px rgba(30,40,80,0.08)' : undefined,
            }}
          >
            {txt}
          </div>
        );
      })}
    </>
  );
};

/** Card colours once the middle is fixed: low pair amber, 8 green, high pair violet. */
const sorted = (opts: { mid?: string; midAt?: number; hi?: boolean; lo?: boolean; hiAt?: number; loAt?: number }): LC[] => [
  { c: opts.lo ? LOW : undefined, soft: true, v: opts.lo ? '?' : undefined, at: opts.loAt ?? -999 },
  { c: opts.lo ? LOW : undefined, soft: true, v: opts.lo ? '?' : undefined, at: opts.loAt ?? -999 },
  { c: MIDC, v: opts.mid, at: opts.midAt ?? -999 },
  { c: opts.hi ? HIGH : undefined, soft: true, v: opts.hi ? '?' : undefined, at: opts.hiAt ?? -999 },
  { c: opts.hi ? HIGH : undefined, soft: true, v: opts.hi ? '?' : undefined, at: opts.hiAt ?? -999 },
];
const FRIEND = ['#ef6b6b', '#f59f0a', '#0cc281', '#3c83f6', '#7b61ff'];

// ---------- question card + choices ----------
const CHOICES = ['10', '12', '13', '14', '16'];
const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number; size?: number }> = ({ x, y, start, size = 56 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 16 }}>
      {CHOICES.map((v, i) => (
        <div key={v} style={{ ...fadeUp(f, start(i), 10), background: C.card, color: INK, borderRadius: 18, padding: '4px 22px', display: 'flex', alignItems: 'center', boxShadow: '0 4px 14px rgba(30,40,80,0.07)', fontSize: size, fontWeight: 900 }}>
          <span style={{ color: MUTED, fontSize: size * 0.64, fontWeight: 800, marginRight: 12 }}>{'ABCDE'[i]}</span>
          {v}
        </div>
      ))}
    </div>
  );
};

const ColMark: React.FC<{ on: number; bg: string; children: React.ReactNode }> = ({ on, bg, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 18);
  return <span style={{ backgroundImage: `linear-gradient(${bg}, ${bg})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 4px', fontWeight: p > 0 ? 800 : 600 }}>{children}</span>;
};
const SOFT_INK = 'rgba(51,51,51,0.14)';
const QCard: React.FC<{ x: number; y: number; w: number; size?: number; start?: number; m?: number[] }> = ({ x, y, w, size = 48, start = 0, m = [] }) => {
  const f = useCurrentFrame();
  const k = (i: number) => m[i] ?? -999;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 30, padding: '24px 40px', fontSize: size, fontWeight: 600, lineHeight: 1.38, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, start) }}>
      Five friends each scored a <ColMark on={k(0)} bg={C.violetSoft}>different whole number</ColMark> of points <ColMark on={k(1)} bg={C.primarySoft}>from 1 to 12</ColMark>. The <ColMark on={k(2)} bg={SOFT_INK}>mean score is 7</ColMark> and the <ColMark on={k(3)} bg={C.violetSoft}>median score is 8</ColMark>. <ColMark on={k(4)} bg={C.primarySoft}>How many different sets</ColMark> of five scores are possible?
    </div>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tF = wf(scene, 0, 'five friends');
  const tT = wf(scene, 0, 'no ties');
  const tC = wf(scene, 0, 'two clues');
  const cards: LC[] = range(5).map((i) => ({ c: FRIEND[i] }));
  return (
    <>
      {range(5).map((i) => {
        const p = ease(f, tF + i * 4, 12);
        const cx = cardCx(BIG, i);
        return <div key={i} style={{ position: 'absolute', left: cx - 52, top: 190 - (1 - p) * 30, width: 104, height: 104, borderRadius: '50%', background: FRIEND[i], opacity: p, boxShadow: '0 8px 20px rgba(30,40,80,0.15)' }} />;
      })}
      <Lineup g={BIG} cards={cards} o={ease(f, 2, 10)} />
      <Chip x={960} y={560} start={tT} color={RED} size={54} cx>
        no ties
      </Chip>
      <Chip x={660} y={690} start={tC} color={INK} size={50} cx dashed>
        clue ?
      </Chip>
      <Chip x={1260} y={690} start={tC + 12} color={INK} size={50} cx dashed>
        clue ?
      </Chip>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const g: Geo = { x: 630, y: 650, cw: 120, ch: 110, gap: 30, fs: 54 };
  return (
    <>
      <QCard x={200} y={190} w={1520} size={48} start={4} m={[wf(scene, 0, 'different whole number'), wf(scene, 0, 'from one to twelve'), wf(scene, 1, 'mean score is seven'), wf(scene, 1, 'median score is eight'), wf(scene, 2, 'how many different sets')]} />
      <ChoiceRow x={560} y={510} start={(i) => 6 + i * 2} size={56} />
      <Lineup g={g} cards={range(5).map((i) => ({ c: FRIEND[i] }))} o={ease(f, s(0, 0.1), 12) * 0.85} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = [0, 1, 2, 3, 4];
  const b = [2, 4, 0, 3, 1];
  const row = (order: number[], y: number, start: number) =>
    order.map((k, j) => (
      <div key={j} style={{ position: 'absolute', left: 430 + j * 110, top: y, width: 90, height: 90, borderRadius: 18, background: FRIEND[k], opacity: ease(f, start + j * 3, 10) }} />
    ));
  return (
    <>
      <Chip x={620} y={190} start={wf(scene, 0, 'the mean is seven')} color={INK} size={60} cx>
        mean = 7
      </Chip>
      <Chip x={1220} y={190} start={wf(scene, 0, 'the median is eight')} color={MIDC} size={60} cx>
        median = 8
      </Chip>
      <Chip x={620} y={330} start={wf(scene, 1, 'no two friends tie')} color={RED} size={54} cx>
        no ties
      </Chip>
      <Chip x={1220} y={330} start={wf(scene, 1, 'from one to twelve')} color={INK} size={54} cx>
        1 to 12
      </Chip>
      {row(a, 500, wf(scene, 2, 'counting sets'))}
      {row(b, 640, wf(scene, 2, 'only the five'))}
      <Tx x={1030} y={575} start={wf(scene, 2, 'only the five')} size={70} color={MUTED} weight={900}>
        =
      </Tx>
      <Chip x={1300} y={585} start={wf(scene, 2, 'not who')} color={HIGH} size={50} solid>
        same set
      </Chip>
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={100} y={170} w={1020} size={42} start={-30} m={[-30, -30, -30, -30, -30]} />
    <ChoiceRow x={100} y={540} start={() => -30} size={50} />
    <Countdown scene={scene} seconds={5} x={1500} y={480} tick={TICK} />
  </>
);

// ---- Solution 1: fix the middle ----
const Setup: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, skip = 0, nth = 0) => wf(scene, i, p, skip, nth);
  const tMid = w(1, 'is eight');
  const t7 = w(3, 'take away');
  const t4 = at(scene, 4, 0);
  const tHi = w(4, 'two high scores');
  const tLo = w(4, 'two low ones');
  const cards = sorted({ mid: '8', midAt: tMid, hi: f >= tHi, lo: f >= tLo, hiAt: -999, loAt: -999 });
  cards.forEach((c, i) => {
    if (i === 2 && f < w(1, 'the median')) c.c = undefined;
    if (i === 2) c.o = 1 - 0.7 * ease(f, t7, 10) * (1 - ease(f, t4, 10));
    if (i === 2 && f >= t4) c.o = 1;
  });
  const braceTop = 285;
  const bracket = (x1: number, x2: number, o: number, color = INK) =>
    o > 0.01 ? <path d={`M ${x1} ${braceTop + 22} L ${x1} ${braceTop} L ${x2} ${braceTop} L ${x2} ${braceTop + 22}`} fill="none" stroke={color} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" opacity={o} /> : null;
  const x0 = cardX(BIG, 0);
  const x4 = cardX(BIG, 4) + BIG.cw;
  const tTot = w(2, 'five times seven');
  const oTot = ease(f, tTot, 12) * (1 - ease(f, t7, 10));
  const o27 = ease(f, t7, 12) * (1 - ease(f, t4, 10));
  return (
    <>
      <Lineup g={BIG} cards={cards} />
      {/* L0 arrow: lowest -> highest */}
      <Win from={w(0, 'from lowest')} to={at(scene, 1, 0.5)}>
        <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
          <line x1={x0 + 160} y1={560} x2={x4 - 160} y2={560} stroke={MUTED} strokeWidth={8} strokeLinecap="round" />
          <path d={`M ${x4 - 190} 536 L ${x4 - 156} 560 L ${x4 - 190} 584`} fill="none" stroke={MUTED} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <Tx x={x0 + 85} y={580} start={0} size={46} color={MUTED} align="center" w={300}>
          lowest
        </Tx>
        <Tx x={x4 - 85} y={580} start={0} size={46} color={MUTED} align="center" w={300}>
          highest
        </Tx>
      </Win>
      {/* L1: the median is the middle */}
      <Chip x={cardCx(BIG, 2)} y={236} start={w(1, 'the median')} end={at(scene, 2, 0)} color={MIDC} size={46} cx pad={22}>
        median = middle
      </Chip>
      {/* L2: total 35 */}
      <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
        {bracket(x0, x4, oTot)}
        {bracket(x0, cardX(BIG, 1) + BIG.cw, o27)}
        {bracket(cardX(BIG, 3), x4, o27)}
        {o27 > 0.01 && <line x1={cardX(BIG, 1) + BIG.cw} y1={braceTop} x2={cardX(BIG, 3)} y2={braceTop} stroke={INK} strokeWidth={9} strokeDasharray="4 18" strokeLinecap="round" opacity={o27} />}
      </svg>
      <Chip x={960} y={196} start={w(2, 'thirty five')} end={t7} color={INK} size={52} cx>
        total 35
      </Chip>
      <Chip x={960} y={196} start={w(3, 'twenty seven')} end={t4} color={INK} size={52} cx>
        27
      </Chip>
      <Eq x={960} y={650} align="center" pieces={[[`5 ${TIMES} 7 =`, tTot], ['35', w(2, 'thirty five')]]} end={t7} />
      <Eq x={960} y={650} align="center" pieces={[[`35 ${MINUS} 8 =`, w(3, 'thirty five minus eight')], ['27', w(3, 'twenty seven')]]} end={t4} />
      {/* L4: ranges */}
      <Chip x={cardCx(BIG, 3) / 2 + cardCx(BIG, 4) / 2} y={236} start={w(4, 'nine to twelve')} color={HIGH} size={50} cx pad={24}>
        9 to 12
      </Chip>
      <Chip x={cardCx(BIG, 0) / 2 + cardCx(BIG, 1) / 2} y={236} start={w(4, 'one to seven')} color={LOW} size={50} cx pad={24}>
        1 to 7
      </Chip>
      <Tx x={cardCx(BIG, 3) / 2 + cardCx(BIG, 4) / 2} y={500} start={tHi} size={46} color={HIGH} align="center" w={380}>
        high pair
      </Tx>
      <Tx x={cardCx(BIG, 0) / 2 + cardCx(BIG, 1) / 2} y={500} start={tLo} size={46} color={LOW} align="center" w={380}>
        low pair
      </Tx>
    </>
  );
};

// ---------- the list table (Solution 1 and the variant) ----------
const COL = { hp: 80, sum: 330, need: 450, low: 790, ways: 1530 };
const ROW0 = 285;
const STEP = 72;
const rowY = (k: number) => ROW0 + STEP * k;

type RowSpec = {
  y: number;
  hp: string;
  tHp: number;
  sum: string;
  tSum: number;
  need: string; // e.g. "27 − 19 =" (prefix) or ''
  needRes: string;
  tNeed: number;
  tRes: number;
  chips: [string, number][];
  ways: string;
  tWays: number;
  slideFromY?: number; // chips slide down from this y (the row above) instead of fading in
  needMuted?: boolean;
};

const Chp: React.FC<{ x: number; y: number; start: number; text: string; slide?: number; strike?: number; unstrike?: number; grey?: boolean; color?: string }> = ({ x, y, start, text, slide, strike, unstrike, grey, color }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, slide !== undefined ? 18 : 10);
  if (p <= 0.01) return null;
  const yy = slide !== undefined ? lerp(slide, y, p) : y + (1 - p) * 14;
  const sp = (strike !== undefined ? ease(f, strike, 12) : 0) * (unstrike !== undefined ? 1 - ease(f, unstrike, 10) : 1);
  const col = grey ? MUTED : color ?? LOW;
  return (
    <div style={{ position: 'absolute', left: x, top: yy, opacity: slide !== undefined ? Math.min(1, p * 3) : p, background: grey ? '#eef0f5' : C.card, border: `4px solid ${col}`, borderRadius: 16, padding: '0 16px', fontSize: 46, fontWeight: 800, color: grey ? MUTED : INK, whiteSpace: 'nowrap', lineHeight: 1.25, boxShadow: '0 3px 10px rgba(30,40,80,0.06)' }}>
      {text}
      {sp > 0 && <div style={{ position: 'absolute', left: -8, top: '50%', height: 7, width: `calc(${sp * 100}% + 16px)`, background: RED, borderRadius: 4 }} />}
    </div>
  );
};

const TRow: React.FC<{ r: RowSpec }> = ({ r }) => (
  <>
    <Tx x={COL.hp} y={r.y} start={r.tHp} size={52} color={HIGH}>
      {r.hp}
    </Tx>
    <Tx x={COL.sum} y={r.y} start={r.tSum} size={52}>
      {r.sum}
    </Tx>
    <Eq
      x={COL.need}
      y={r.y}
      size={52}
      color={r.needMuted ? MUTED : INK}
      pieces={r.need ? [[r.need, r.tNeed], [r.needRes, r.tRes, LOW]] : [[r.needRes, r.tRes, r.needMuted ? MUTED : LOW]]}
    />
    {r.chips.map(([t, st], j) => (
      <Chp key={j} x={COL.low + j * 175} y={r.y + 2} start={st} text={t} slide={r.slideFromY} />
    ))}
    <Tx x={COL.ways} y={r.y} start={r.tWays} size={56} color={OK} weight={900}>
      {r.ways}
    </Tx>
  </>
);

const Heads: React.FC<{ start: number }> = ({ start }) => (
  <>
    {([['high pair', COL.hp], ['sum', COL.sum], ['low pair needs', COL.need], ['low pairs', COL.low], ['ways', COL.ways]] as [string, number][]).map(([t, x]) => (
      <Tx key={t} x={x} y={228} start={start} size={30} color={MUTED} weight={800}>
        {t}
      </Tx>
    ))}
  </>
);

const List: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, skip = 0, nth = 0) => wf(scene, i, p, skip, nth);
  const shrink = ease(f, 0, 34);
  const g = geoMix(BIG, MINI, shrink);
  const cards = sorted({ mid: '8', midAt: -999, hi: true, lo: true });
  const r0: RowSpec = { y: rowY(0), hp: '9, 10', tHp: w(1, 'nine and ten'), sum: '19', tSum: w(1, 'nineteen'), need: `27 ${MINUS} 19 =`, tNeed: w(1, 'twenty seven minus nineteen'), needRes: '8', tRes: w(1, 'leaves eight', 1), chips: [['1 + 7', w(2, 'one plus seven')], ['2 + 6', w(2, 'two plus six')], ['3 + 5', w(2, 'three plus five')]], ways: '3', tWays: w(2, 'three ways') };
  const r1: RowSpec = { y: rowY(1), hp: '9, 11', tHp: w(3, 'nine and eleven'), sum: '20', tSum: w(3, 'make twenty', 1), need: '', needRes: '7', tNeed: 0, tRes: w(3, 'leaving seven', 1), chips: [['1 + 6', w(3, 'one and six')], ['2 + 5', w(3, 'two and five')], ['3 + 4', w(3, 'three and four')]], ways: '3', tWays: w(3, 'three more') };
  const r2: RowSpec = { y: rowY(2), hp: '9, 12', tHp: w(4, 'nine and twelve'), sum: '21', tSum: w(4, 'twenty one'), need: '', needRes: '6', tNeed: 0, tRes: w(4, 'leaving six', 1), chips: [['1 + 5', w(4, 'one and five')], ['2 + 4', w(4, 'two and four')]], ways: '2', tWays: w(4, 'two ways') };
  const r3: RowSpec = { y: rowY(3), hp: '10, 11', tHp: w(5, 'ten and eleven'), sum: '21', tSum: w(5, 'twenty one'), need: '', needRes: '6', tNeed: 0, tRes: w(5, 'same two low pairs'), chips: [['1 + 5', w(5, 'same two low pairs')], ['2 + 4', w(5, 'same two low pairs') + 4]], ways: '2', tWays: w(5, 'two more'), slideFromY: rowY(2), needMuted: true };
  const r4: RowSpec = { y: rowY(4), hp: '10, 12', tHp: w(6, 'ten and twelve'), sum: '22', tSum: w(6, 'twenty two'), need: '', needRes: '5', tNeed: 0, tRes: w(6, 'leaving five', 1), chips: [['1 + 4', w(6, 'one and four')], ['2 + 3', w(6, 'two and three')]], ways: '2', tWays: w(6, 'two ways') };
  const r5: RowSpec = { y: rowY(5), hp: '11, 12', tHp: w(7, 'eleven and twelve'), sum: '23', tSum: w(7, 'twenty three'), need: '', needRes: '4', tNeed: 0, tRes: w(7, 'leaving four', 1), chips: [['1 + 3', w(7, 'one plus three')]], ways: '1', tWays: w(7, 'one way') };
  const tAll = w(8, 'six high pairs');
  const t13 = segs(scene, 8)[3][0]; // "thirteen" (after the short pause)
  const tEnd = lineEnd(scene, 8);
  const glow = ease(f, tAll, 14);
  return (
    <>
      <Lineup g={g} cards={cards} />
      <Tx x={80} y={140} start={w(0, 'low pair gets')} size={54} color={INK}>
        low pair = 27 {MINUS} high pair sum
      </Tx>
      <Heads start={w(0, 'pick')} />
      {glow > 0.01 && (
        <>
          <div style={{ position: 'absolute', left: 56, top: rowY(0) - 8, width: 250, height: STEP * 6 + 4, borderRadius: 24, background: HIGH, opacity: 0.13 * glow }} />
          <div style={{ position: 'absolute', left: COL.ways - 30, top: rowY(0) - 8, width: 120, height: STEP * 6 + 4, borderRadius: 24, background: OK, opacity: 0.16 * glow }} />
        </>
      )}
      <TRow r={r0} />
      <Chp x={COL.low + 3 * 175} y={rowY(0) + 2} start={w(2, 'four plus four')} text="4 + 4" grey strike={w(2, 'a tie') - 6} />
      <Tx x={COL.low + 3 * 175 + 6} y={rowY(0) - 30} start={w(2, 'a tie')} size={32} color={RED} weight={900}>
        tie!
      </Tx>
      <TRow r={r1} />
      <TRow r={r2} />
      <TRow r={r3} />
      <TRow r={r4} />
      <TRow r={r5} />
      <Chip x={1750} y={300} start={tAll} color={HIGH} size={36} cx pad={14}>
        6 high pairs
      </Chip>
      <Eq x={80} y={735} size={62} pieces={[[`3 + 3 + 2 + 2 + 2 + 1 =`, w(8, 'three plus three')], ['13', t13, OK]]} />
      <Confetti x={1770} y={540} start={tEnd} seed={19} />
      <Badge x={1770} y={540} start={tEnd} value="13" label="choice C" r={100} />
      <Chime at={tEnd} />
    </>
  );
};

// ---- Solution 2: match the sums ----
const Match: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, skip = 0, nth = 0) => wf(scene, i, p, skip, nth);
  const tCards = w(0, 'two short lists');
  const y = (j: number) => 290 + j * 88;
  const hi: [string, string[], number][] = [
    ['19', ['9 + 10'], w(1, 'nineteen')],
    ['20', ['9 + 11'], w(1, 'twenty')],
    ['21', ['9 + 12', '10 + 11'], w(1, 'twenty one')],
    ['22', ['10 + 12'], w(1, 'twenty two')],
    ['23', ['11 + 12'], w(1, 'twenty three')],
  ];
  const lo: [string, number][] = [
    ['8 has 3', w(2, 'eight has three')],
    ['7 has 3', w(2, 'seven has three')],
    ['6 has 2', w(2, 'six has two')],
    ['5 has 2', w(2, 'five has two')],
    ['4 has 1', w(2, 'four has one')],
  ];
  const tCon = [w(3, 'nineteen goes'), w(3, 'twenty with seven'), w(3, 'and so on'), w(3, 'and so on') + 8, w(3, 'and so on') + 16];
  const tProd = w(4, 'add three', 1);
  const glow = ease(f, w(4, 'two times two'), 12);
  return (
    <>
      {/* column cards */}
      <div style={{ position: 'absolute', left: 90, top: 170, width: 840, height: 560, borderRadius: 32, background: C.violetSoft, border: `5px solid ${HIGH}`, opacity: ease(f, tCards, 12) }} />
      <div style={{ position: 'absolute', left: 1090, top: 170, width: 460, height: 560, borderRadius: 32, background: 'rgba(245,159,10,0.14)', border: `5px solid ${LOW}`, opacity: ease(f, tCards, 12) }} />
      <Tx x={510} y={186} start={tCards} size={50} color={HIGH} align="center" w={700} weight={900}>
        high pairs
      </Tx>
      <Tx x={1320} y={186} start={tCards} size={50} color={LOW} align="center" w={400} weight={900}>
        low pairs
      </Tx>
      {hi.map(([sum, prs, t], j) => (
        <div key={sum}>
          <Tx x={130} y={y(j)} start={t} size={58} weight={900}>
            {sum}
          </Tx>
          {prs.map((p, k) => (
            <Chp key={p} x={260 + k * 235} y={y(j) + 4} start={t + 4} text={p} color={HIGH} />
          ))}
        </div>
      ))}
      <Chip x={792} y={y(2) + 2} start={w(1, 'twice')} color={HIGH} size={40} solid pad={14}>
        {TIMES}2
      </Chip>
      {lo.map(([t, st], j) => (
        <Tx key={t} x={1160} y={y(j)} start={st} size={58} weight={900}>
          {t}
        </Tx>
      ))}
      {/* connectors */}
      <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
        {range(5).map((j) => {
          const p = ease(f, tCon[j], 12);
          const hot = j === 2 ? glow : 0;
          return p > 0.01 ? <line key={j} x1={940} y1={y(j) + 36} x2={940 + 140 * p} y2={y(j) + 36} stroke={hot > 0.05 ? OK : INK} strokeWidth={6 + 6 * hot} strokeLinecap="round" /> : null;
        })}
      </svg>
      <Chip x={1010} y={116} start={w(3, 'twenty seven')} color={INK} size={40} cx pad={20}>
        adds to 27
      </Chip>
      <Eq
        x={90}
        y={748}
        size={58}
        end={w(5, 'high side')}
        pieces={[
          ['3', tProd],
          ['+', w(4, 'plus three')],
          ['3', w(4, 'plus three', 1)],
          ['+', w(4, 'two times two') - 4],
          [`2 ${TIMES} 2`, w(4, 'two times two'), glow > 0.5 ? OK : INK],
          ['+', w(4, 'plus two', 0, 1)],
          ['2', w(4, 'plus two', 1, 1)],
          ['+', w(4, 'plus one')],
          ['1 =', w(4, 'plus one', 1)],
          ['13', w(4, 'thirteen'), OK],
        ]}
      />
      <Chip x={960} y={742} start={w(5, 'high side')} color={INK} size={44} cx pad={26}>
        high side and low side only meet at the total {'→'} two short lists
      </Chip>
    </>
  );
};

// ---- Common traps ----
const TrapPill: React.FC<{ from: number; to: number; letter: string; value: string }> = ({ from, to, letter, value }) => (
  <Chip x={960} y={150} start={from} end={to} color={RED} size={56} cx solid pad={34}>
    <span style={{ opacity: 0.85 }}>Choice {letter}</span> {value}
  </Chip>
);

const MiniCard: React.FC<{ x: number; y: number; start: number; w?: number; top: string; bottom: string; bStart?: number; color?: string; dim?: number; strike?: number }> = ({ x, y, start, w = 230, top, bottom, bStart, color = INK, dim, strike }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 10);
  if (p <= 0.01) return null;
  const sp = strike !== undefined ? ease(f, strike, 14) : 0;
  const d = dim !== undefined ? fadeTo(f, dim, 0.4, 10) : 1;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: 150, boxSizing: 'border-box', borderRadius: 22, background: C.card, border: `4px solid ${EMPTY}`, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', opacity: p * d, transform: `translateY(${(1 - p) * 18}px)`, textAlign: 'center' }}>
      <div style={{ fontSize: 50, fontWeight: 900, color, marginTop: 12 }}>{top}</div>
      <div style={{ fontSize: 46, fontWeight: 900, color: OK, opacity: bStart === undefined ? 1 : ease(f, bStart, 10), marginTop: 6 }}>{bottom}</div>
      {sp > 0 && <div style={{ position: 'absolute', left: -8, top: '50%', height: 9, width: `calc(${sp * 100}% + 16px)`, background: RED, borderRadius: 5 }} />}
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, skip = 0, nth = 0) => wf(scene, i, p, skip, nth);
  const L = (i: number) => at(scene, i, 0);
  const cx6 = (k: number) => 205 + k * 254;
  // L1 data: old need -> new need, ways
  const old = [8, 7, 6, 6, 5, 4];
  const ways16 = [3, 3, 3, 3, 2, 2];
  const hps = ['9, 10', '9, 11', '9, 12', '10, 11', '10, 12', '11, 12'];
  const ways13 = [3, 3, 2, 2, 2, 1];
  // L3 low-score cards
  const fence = 1 - ease(f, w(3, 'but seven'), 12);
  const sevenOk = ease(f, w(3, 'but seven'), 12);
  return (
    <>
      {/* L0: choice E 16 */}
      <TrapPill from={L(0)} to={L(1)} letter="E" value="16" />
      <Win from={w(0, 'the mean')} to={L(1)}>
        <Tx x={560} y={330} start={0} size={76} color={RED} align="center" w={600} weight={900}>
          total {MINUS} 7
        </Tx>
        <Tx x={560} y={440} start={w(0, 'the mean')} size={50} color={RED} align="center" w={600}>
          mean
        </Tx>
        <Tx x={1360} y={330} start={w(0, 'the median')} size={76} color={OK} align="center" w={600} weight={900}>
          total {MINUS} 8
        </Tx>
        <Tx x={1360} y={440} start={w(0, 'the median')} size={50} color={OK} align="center" w={600}>
          median
        </Tx>
      </Win>
      {/* L1: 35 - 7 = 28 */}
      <TrapPill from={L(1)} to={L(2)} letter="E" value="16" />
      <Win from={L(1)} to={L(2)}>
        <Eq x={960} y={250} align="center" w={1200} pieces={[[`35 ${MINUS} 7 =`, w(1, 'thirty five minus seven')], ['28', w(1, 'twenty eight')]]} strike={lineEnd(scene, 1) - 20} />
        {range(6).map((k) => (
          <MiniCard key={k} x={cx6(k) - 115} y={395} start={w(1, 'every low pair') + k * 4} top={`${old[k]} → ${old[k] + 1}`} bottom={`${ways16[k]} ways`} bStart={w(1, 'grows to')} color={RED} />
        ))}
        <Eq x={960} y={595} align="center" w={1400} size={58} pieces={[['3 + 3 + 3 + 3 + 2 + 2 =', w(1, 'grows to')], ['16', w(1, 'sixteen'), RED]]} />
      </Win>
      {/* L2: choice A 10 */}
      <TrapPill from={L(2)} to={L(3)} letter="A" value="10" />
      <Win from={L(2)} to={L(3)}>
        {range(6).map((k) => (
          <MiniCard key={k} x={cx6(k) - 115} y={300} start={w(2, 'choice a') + k * 3} top={hps[k]} bottom={`${ways13[k]} ${ways13[k] === 1 ? 'way' : 'ways'}`} color={HIGH} dim={k === 0 ? w(2, 'skipped nine and ten') : undefined} strike={k === 0 ? w(2, 'skipped nine and ten') + 8 : undefined} />
        ))}
        <Eq x={960} y={540} align="center" w={1200} pieces={[[`13 ${MINUS} 3 =`, w(2, 'that loses')], ['10', w(2, 'three sets', 1) + 2, RED]]} />
      </Win>
      {/* L3: choice B 12 */}
      <TrapPill from={L(3)} to={L(4)} letter="B" value="12" />
      <Win from={L(3)} to={L(4)}>
        {range(7).map((k) => {
          const x = 330 + k * 180;
          const isSeven = k === 6;
          const col = isSeven ? (sevenOk > 0.5 ? OK : RED) : LOW;
          return (
            <div key={k} style={{ position: 'absolute', left: x, top: 330, width: 140, height: 120, boxSizing: 'border-box', borderRadius: 22, border: `6px solid ${col}`, background: C.card, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900, color: col, opacity: ease(f, w(3, 'choice b') + k * 2, 10) }}>
              {k + 1}
            </div>
          );
        })}
        {fence > 0.01 && (
          <>
            <div style={{ position: 'absolute', left: 330 + 6 * 180 - 20, top: 290, width: 0, height: 200, borderLeft: `10px dashed ${RED}`, opacity: ease(f, w(3, 'below seven'), 10) * fence, transform: `translateX(${(1 - fence) * 30}px)` }} />
            <Tx x={330 + 3 * 180 + 70} y={230} start={w(3, 'below seven')} end={w(3, 'but seven')} size={46} color={RED} align="center" w={500} weight={900}>
              below 7
            </Tx>
          </>
        )}
        <Chp x={900} y={540} start={w(3, 'below seven')} text="1 + 7" strike={w(3, 'throws out')} unstrike={w(3, 'but seven')} />
        <Eq x={1100} y={620} w={800} size={52} pieces={[[`13 ${MINUS} 1 =`, w(3, 'thirteen minus one')], ['12', w(3, 'thirteen minus one', 1) + 6, RED]]} strike={w(3, 'but seven')} />
        <Tx x={330 + 6 * 180 + 70} y={480} start={w(3, 'below eight')} size={46} color={OK} align="center" w={360} weight={900}>
          7 &lt; 8 {'✓'} allowed
        </Tx>
      </Win>
      {/* L4: choice D 14 */}
      <TrapPill from={L(4)} to={L(5 as number)} letter="D" value="14" />
      <Win from={L(4)}>
        <Chp x={870} y={290} start={w(4, 'one tie')} text="4 + 4" grey />
        <Eq x={960} y={450} align="center" w={1200} pieces={[[`13 + 1 =`, w(4, 'one tie', 1)], ['14', w(4, 'four plus four'), RED]]} strike={w(4, 'every score')} />
        <Tx x={960} y={580} start={w(4, 'every score')} size={56} color={RED} align="center" w={600} weight={900}>
          no ties!
        </Tx>
      </Win>
      <Chp x={870} y={290} start={w(4, 'every score')} text="4 + 4" grey strike={w(4, 'every score') + 6} />
    </>
  );
};

// ---- Your turn: a variant ----
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, skip = 0, nth = 0) => wf(scene, i, p, skip, nth);
  return (
    <>
      <Tx x={960} y={150} start={w(0, 'your turn')} size={84} color={OK} align="center" w={900} weight={900}>
        Your turn!
      </Tx>
      <Lineup g={{ ...BIG, y: 370 }} cards={range(5).map(() => ({}))} o={ease(f, 8, 12)} />
      <Chip x={720} y={265} start={w(0, 'different whole number')} color={HIGH} size={50} cx>
        all different
      </Chip>
      <Chip x={1200} y={265} start={w(0, 'from one to twelve')} color={INK} size={50} cx>
        1 to 12
      </Chip>
      <Chip x={640} y={580} start={w(1, 'the mean is six')} color={INK} size={56} cx>
        mean = 6
      </Chip>
      <Chip x={1170} y={580} start={w(1, 'the median is seven')} color={MIDC} size={56} cx>
        median = 7
      </Chip>
      <Chip x={910} y={700} start={w(1, 'how many sets')} color={HIGH} size={54} cx solid>
        how many sets?
      </Chip>
    </>
  );
};

const Try2: SceneComponent = ({ scene }) => {
  const g: Geo = { x: 130, y: 400, cw: 150, ch: 130, gap: 26, fs: 64 };
  return (
    <>
      <Tx x={130} y={170} start={-30} size={64} color={OK} weight={900}>
        Your turn!
      </Tx>
      <Chip x={190} y={270} start={-30} color={INK} size={48} pad={22}>
        mean = 6
      </Chip>
      <Chip x={520} y={270} start={-30} color={MIDC} size={48} pad={22}>
        median = 7
      </Chip>
      <Lineup g={g} cards={range(5).map(() => ({}))} />
      <Chip x={130} y={600} start={-30} color={INK} size={44} pad={22}>
        all different
      </Chip>
      <Chip x={520} y={600} start={-30} color={INK} size={44} pad={22}>
        1 to 12
      </Chip>
      <Chip x={130} y={700} start={-30} color={HIGH} size={48} solid>
        how many sets?
      </Chip>
      <Countdown scene={scene} seconds={5} x={1500} y={480} tick={TICK} />
    </>
  );
};

const VAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, skip = 0, nth = 0) => wf(scene, i, p, skip, nth);
  const shrink = ease(f, at(scene, 2, 0), 34);
  const g = geoMix(BIG, MINI, shrink);
  const tHi = w(1, 'eight to twelve');
  const tLo = w(1, 'one to six');
  const cards = sorted({ mid: '7', midAt: w(0, 'median seven', 1), hi: f >= tHi, lo: f >= tLo });
  const tL2 = at(scene, 2, 0);
  const rows: RowSpec[] = [
    { y: rowY(0), hp: '8, 9', tHp: w(2, 'eight and nine'), sum: '17', tSum: w(2, 'seventeen'), need: '', needRes: '6', tNeed: 0, tRes: w(2, 'leaving six', 1), chips: [['1 + 5', w(2, 'leaving six', 1)], ['2 + 4', w(2, 'leaving six', 1) + 6]], ways: '2', tWays: w(2, 'two ways') },
    { y: rowY(1), hp: '8, 10', tHp: w(2, 'eight and ten'), sum: '18', tSum: w(2, 'eighteen'), need: '', needRes: '5', tNeed: 0, tRes: w(2, 'leaving five', 1), chips: [['1 + 4', w(2, 'leaving five', 1)], ['2 + 3', w(2, 'leaving five', 1) + 6]], ways: '2', tWays: w(2, 'two ways', 0, 1) },
    { y: rowY(2), hp: '8, 11', tHp: w(3, 'eight and eleven'), sum: '19', tSum: w(3, 'nineteen'), need: '', needRes: '4', tNeed: 0, tRes: w(3, 'leaving four', 1), chips: [['1 + 3', w(3, 'leaving four', 1)]], ways: '1', tWays: w(3, 'one way') },
    { y: rowY(3), hp: '9, 10', tHp: w(3, 'nine and ten'), sum: '19', tSum: w(3, 'nineteen'), need: '', needRes: '4', tNeed: 0, tRes: w(3, 'leaving four', 1), chips: [['1 + 3', w(3, 'leaving four', 1)]], ways: '1', tWays: w(3, 'one way') },
    { y: rowY(4), hp: '8, 12', tHp: w(4, 'eight and twelve'), sum: '20', tSum: w(4, 'make twenty', 1), need: '', needRes: '3', tNeed: 0, tRes: w(4, 'leaving three', 1), chips: [['1 + 2', w(4, 'one plus two')]], ways: '1', tWays: w(4, 'one way') },
    { y: rowY(5), hp: '9, 11', tHp: w(4, 'nine and eleven'), sum: '20', tSum: w(4, 'make twenty', 1), need: '', needRes: '3', tNeed: 0, tRes: w(4, 'leaving three', 1), chips: [['1 + 2', w(4, 'one plus two')]], ways: '1', tWays: w(4, 'one way') },
  ];
  const tBlock = w(5, 'bigger high pairs');
  const tSmall = w(5, 'too small');
  const tSum = w(5, 'two plus two');
  const t8 = segs(scene, 5)[segs(scene, 5).length - 1][0];
  const tEnd = lineEnd(scene, 5);
  return (
    <>
      <Lineup g={g} cards={cards} />
      <Eq x={960} y={560} align="center" pieces={[[`5 ${TIMES} 6 =`, w(0, 'five times six')], ['30', w(0, 'thirty')]]} end={tL2 - 20} />
      <Eq x={960} y={650} align="center" pieces={[[`30 ${MINUS} 7 =`, w(0, 'take away')], ['23', w(0, 'twenty three')]]} end={tL2 - 20} />
      <Chip x={cardCx(BIG, 3) / 2 + cardCx(BIG, 4) / 2} y={228} start={tHi} end={tL2} color={HIGH} size={50} cx pad={24}>
        8 to 12
      </Chip>
      <Chip x={cardCx(BIG, 0) / 2 + cardCx(BIG, 1) / 2} y={228} start={tLo} end={tL2} color={LOW} size={50} cx pad={24}>
        1 to 6
      </Chip>
      <Tx x={80} y={140} start={w(1, 'each low pair')} size={54} color={INK}>
        low pair = 23 {MINUS} high pair sum
      </Tx>
      <Heads start={tL2 + 10} />
      {rows.map((r, k) => (
        <TRow key={k} r={r} />
      ))}
      <Tx x={80} y={rowY(6) + 4} start={tBlock} end={tSum - 4} size={44} color={MUTED}>
        9, 12 · 10, 11 · 10, 12 · 11, 12: leave 2 or less
      </Tx>
      <Tx x={80} y={rowY(6) + 4} start={tBlock} end={tSum - 4} size={44} color="transparent" strike={tSmall}>
        9, 12 · 10, 11 · 10, 12 · 11, 12: leave 2 or less
      </Tx>
      <Chip x={1330} y={rowY(6)} start={tSmall} end={tSum - 4} color={RED} size={40} pad={18}>
        too small
      </Chip>
      <Eq x={80} y={rowY(6)} size={58} pieces={[[`2 + 2 + 1 + 1 + 1 + 1 =`, tSum], ['8', t8, OK]]} />
      <Confetti x={1770} y={540} start={tEnd} seed={23} />
      <Badge x={1770} y={540} start={tEnd} value="8" label="8 sets" r={100} />
      <Chime at={tEnd} />
    </>
  );
};

// ---- Recap ----
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, skip = 0, nth = 0) => wf(scene, i, p, skip, nth);
  const t1 = at(scene, 1, 0);
  const g: Geo = { ...BIG, y: 330 };
  const x01 = (cardCx(g, 0) + cardCx(g, 1)) / 2;
  const x34 = (cardCx(g, 3) + cardCx(g, 4)) / 2;
  return (
    <>
      <Win from={0} to={t1}>
        <Chip x={960} y={260} start={w(0, 'the median fixes')} color={MIDC} size={64} cx>
          median {'→'} the middle score
        </Chip>
        <Chip x={960} y={420} start={w(0, 'the mean gives')} color={INK} size={64} cx>
          mean {'→'} the total
        </Chip>
      </Win>
      <Lineup g={g} cards={sorted({ hi: true, lo: true, mid: '' }).map((c, i) => (i === 2 ? { c: MIDC } : c))} o={ease(f, t1, 12)} />
      <Tx x={x34} y={500} start={w(1, 'a high pair')} size={50} color={HIGH} align="center" w={400} weight={900}>
        high pair
      </Tx>
      <Tx x={x01} y={500} start={w(1, 'a low pair')} size={50} color={LOW} align="center" w={400} weight={900}>
        low pair
      </Tx>
      <Chip x={960} y={640} start={w(1, 'list them')} color={INK} size={54} cx>
        list in order
      </Chip>
      <SignOff start={at(scene, 2, 0.1)} text="Line them up, and keep counting!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  setup: Setup,
  list: List,
  match: Match,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, poster.jpg): two clue tags over five score cards "? ? 8 ? ?" (middle green),
// "no ties" under them. No total, no list, no answer, no choices.
export const Thumb: React.FC = () => {
  const cw = 112;
  const gap = 14;
  const x0 = (700 - (5 * cw + 4 * gap)) / 2;
  const y = 290;
  const h = 170;
  const Tag: React.FC<{ x: number; y: number; w: number; color: string; children: string }> = ({ x, y: ty, w: tw, color, children }) => (
    <g>
      <rect x={x} y={ty} width={tw} height={84} rx={42} fill={C.card} stroke={color} strokeWidth={7} />
      <text x={x + tw / 2} y={ty + 44} textAnchor="middle" dominantBaseline="central" fontFamily={NUNITO} fontWeight={900} fontSize={50} fill={color}>
        {children}
      </text>
    </g>
  );
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['How Many', 'Score', <span key="s" style={{ color: HIGH }}>Sets?</span>]}>
      <svg viewBox="0 0 700 640" style={{ width: '100%', height: '100%' }}>
        <Tag x={50} y={110} w={280} color={INK}>
          mean 7
        </Tag>
        <Tag x={360} y={110} w={310} color={MIDC}>
          median 8
        </Tag>
        {range(5).map((i) => {
          const x = x0 + i * (cw + gap);
          const mid = i === 2;
          const c = mid ? MIDC : i < 2 ? LOW : HIGH;
          return (
            <g key={i}>
              <rect x={x} y={y} width={cw} height={h} rx={20} fill={mid ? c : C.card} stroke={c} strokeWidth={8} />
              <text x={x + cw / 2} y={y + h / 2 + 2} textAnchor="middle" dominantBaseline="central" fontFamily={NUNITO} fontWeight={900} fontSize={mid ? 92 : 84} fill={mid ? '#fff' : c}>
                {mid ? '8' : '?'}
              </text>
            </g>
          );
        })}
        <Tag x={190} y={520} w={320} color={RED}>
          no ties
        </Tag>
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
