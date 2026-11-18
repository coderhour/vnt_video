import { useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { at, type Scene, type SceneComponent } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Confetti } from '../../lib/ui';
import { A_B, Arr, Dots, F, GREY, P, PathL, Nums, Streets, Tick, eio, wordPts, CRIM, INK2, type G, type Num, L } from './lat';
import { GE3, PASCAL, PATH_CARD } from './figs';
import { AMB, BLU, CHIME, Chime, GRN, Lbl, Mk, Say, TEAL, TICK, Tag, TokRow, VIO } from './parts';

const DEMO = 'RRBRBBRB';
const SWAPS: [number, number][] = [[0, 5], [2, 7], [1, 4], [3, 6], [0, 3], [2, 5]];

/** Slot-position of each card at frame f during the shuffle, and each card's final slot. */
const shuffle = (f: number, t0: number): { x: number[]; final: number[] } => {
  let slotOf = [0, 1, 2, 3, 4, 5, 6, 7]; // card -> slot
  const pos = (s: number) => s;
  const xs = slotOf.map(pos);
  let live: number[] | null = null;
  SWAPS.forEach(([a, b], j) => {
    const p = eio(f, t0 + j * 9, 10);
    const ca = slotOf.indexOf(a);
    const cb = slotOf.indexOf(b);
    if (p >= 1) {
      slotOf[ca] = b;
      slotOf[cb] = a;
    } else if (p > 0 && !live) {
      live = slotOf.map((s) => s);
      live[ca] = a + (b - a) * p;
      live[cb] = b + (a - b) * p;
    }
  });
  // final slots (all swaps applied)
  const fin = [0, 1, 2, 3, 4, 5, 6, 7];
  SWAPS.forEach(([a, b]) => {
    const ca = fin.indexOf(a);
    const cb = fin.indexOf(b);
    fin[ca] = b;
    fin[cb] = a;
  });
  const cur = live ?? slotOf;
  void xs;
  return { x: cur, final: fin };
};

const Card: React.FC<{ x: number; y: number; w?: number; color: string | null; flip: number }> = ({ x, y, w = 90, color, flip }) => {
  const h = (w * 126) / 90;
  const sx = Math.abs(Math.cos(Math.PI * flip));
  const front = flip > 0.5 && color !== null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: 10, border: '4px solid #fff', background: front ? color! : '#64748b', boxShadow: '0 4px 14px rgba(30,40,80,0.18)', transform: `scaleX(${sx})`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 900, fontSize: w * 0.55 }}>
      {!front && '?'}
    </div>
  );
};

const MkI: React.FC<{ ok: boolean; start: number }> = ({ ok, start }) => {
  const f = useCurrentFrame();
  return (
    <svg width={54} height={54} viewBox="0 0 54 54" style={{ flex: 'none', opacity: ease(f, start, 8) }}>
      <circle cx={27} cy={27} r={27} fill={ok ? C.primary : C.red} />
      {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
    </svg>
  );
};

const colOf = (ch: string) => (ch === 'R' ? CRIM : INK2);

const TexChips: React.FC<{ x: number; y: number; items: { tex: string; start: number; right?: number; dim?: number; tag?: React.ReactNode; tagStart?: number; dy?: number }[]; size?: number; out?: number }> = ({ x, y, items, size = 52, out }) => {
  const f = useCurrentFrame();
  const fo = out === undefined ? 1 : 1 - ease(f, out, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 14, opacity: fo }}>
      {items.map((c, i) => {
        const right = c.right === undefined ? 0 : ease(f, c.right, 8);
        const dim = c.dim === undefined ? 0 : ease(f, c.dim, 8);
        const bg = right > 0 ? C.green : dim > 0 ? '#d9dce4' : C.card;
        const fg = right > 0 ? '#fff' : dim > 0 ? '#7b8190' : C.ink;
        return (
          <div key={i} style={{ position: 'relative', ...fadeUp(f, c.start, 10), background: bg, color: fg, borderRadius: 18, padding: '8px 18px', fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ opacity: 0.6, fontSize: 32 }}>{'ABCDE'[i]}</span>
            <Tex tex={c.tex} size={size} />
            {c.tag && (
              <div style={{ position: 'absolute', left: -60, right: -60, top: 118 + (c.dy ?? 0), textAlign: 'center', fontSize: 36, fontWeight: 800, color: C.muted, whiteSpace: 'nowrap', opacity: ease(f, c.tagStart ?? 0, 8), display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 10 }}>
                {c.tag}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

const Q3 = 'What is the chance that at every moment, at least as many red cards as black cards are face up?';
const CH3 = ['\\dfrac{1}{14}', '\\dfrac{1}{5}', '\\dfrac{2}{5}', '\\dfrac{1}{2}', '\\dfrac{4}{5}'];

const CardsRow: React.FC<{ f: number; t0: number; flipT: (i: number) => number; faceDown?: boolean; x0?: number; y0?: number; w?: number; gap?: number; shuf?: boolean }> = ({ f, t0, flipT, faceDown, x0 = 120, y0 = 150, w = 90, gap = 105, shuf = true }) => {
  const sh = shuf ? shuffle(f, t0) : { x: [0, 1, 2, 3, 4, 5, 6, 7], final: [0, 1, 2, 3, 4, 5, 6, 7] };
  return (
    <>
      {sh.x.map((s, c) => {
        const fs = sh.final[c];
        const fl = faceDown ? 0 : ease(f, flipT(fs), 12);
        return <Card key={c} x={x0 + gap * s} y={y0} w={w} color={colOf(DEMO[fs])} flip={fl} />;
      })}
    </>
  );
};

// =====================================================================================
export const Ex3: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t = 0) => at(scene, i, t);
  const t0 = T(0, 0.26);
  const flip0 = T(0, 0.68);
  const flipT = (i: number) => flip0 + i * 11;
  // counters
  let r = 0;
  let b = 0;
  let bad = false;
  for (let i = 0; i < 8; i++) {
    if (f >= flipT(i) + 6) {
      if (DEMO[i] === 'R') r++;
      else b++;
      if (b > r) bad = true;
    }
  }
  const started = f >= flipT(0) + 6;
  return (
    <>
      <CardsRow f={f} t0={t0} flipT={flipT} />
      {started && (
        <div style={{ position: 'absolute', left: 120, top: 320, display: 'flex', alignItems: 'center', gap: 18, fontSize: 52, fontWeight: 900, opacity: ease(f, flipT(0), 8) }}>
          <span style={{ color: CRIM }}>red {r}</span>
          <span style={{ color: C.muted }}>·</span>
          <span style={{ color: INK2 }}>black {b}</span>
          <MkI ok={!bad} start={flipT(0) + 6} />
        </div>
      )}
      <div style={{ position: 'absolute', left: 990, top: 110, width: 890, background: C.card, borderRadius: 28, padding: '16px 34px', fontSize: 42, fontWeight: 800, lineHeight: 1.3, boxShadow: '0 8px 30px rgba(30,40,80,0.08)', opacity: ease(f, T(0, 0.3), 10) }}>
        <span>4 red cards and 4 black cards are shuffled and turned over one by one. </span>
        <span style={{ opacity: ease(f, T(1, 0.05), 10) }}>{Q3}</span>
      </div>
      <TexChips x={120} y={450} size={56} items={CH3.map((tex, i) => ({ tex, start: T(2, [0.12, 0.25, 0.4, 0.6, 0.85][i]) }))} />
    </>
  );
};

export const Try3: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <CardsRow f={f} t0={0} flipT={() => 0} faceDown shuf={false} />
      <div style={{ position: 'absolute', left: 990, top: 110, width: 890, background: C.card, borderRadius: 28, padding: '16px 34px', fontSize: 42, fontWeight: 800, lineHeight: 1.3, boxShadow: '0 8px 30px rgba(30,40,80,0.08)' }}>
        4 red cards and 4 black cards are shuffled and turned over one by one. {Q3}
      </div>
      <TexChips x={120} y={450} size={56} items={CH3.map((tex) => ({ tex, start: -20 }))} />
      <Countdown scene={scene} seconds={5} x={1420} y={690} tick={TICK} />
    </>
  );
};

// =====================================================================================
const OFF: [number, number][] = [[0, 1], [0, 2], [0, 3], [0, 4], [1, 2], [1, 3], [1, 4], [2, 3], [2, 4], [3, 4]];
const isOff = (x: number, y: number) => y > x;

export const Ex3Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t = 0) => at(scene, i, t);
  const g = GE3;
  const q = (i: number, t: number, d = 10) => F(f, T(i, t), d);
  const a = P(g, 2, 0);
  const b = P(g, 0, 2);
  // the demo order replays: card k flips and step k draws
  const rep0 = T(0, 0.56);
  const repT = (k: number) => rep0 + k * 14;
  const demo = wordPts(DEMO.replace(/B/g, 'U'));
  const prog = Math.min(8, Math.max(0, (f - rep0) / 14)) / 8;
  const small = 0.62;
  const cw = 90 * small;
  const gridO = q(0, 0.2);
  const old = 1 - q(8, 0.0, 8);
  // numbers
  const nums: Num[] = [];
  const add = (x: number, y: number, v: number | string, t: number, color?: string) => nums.push({ x, y, v, at: t, color });
  OFF.forEach(([x, y]) => add(x, y, 0, T(4, 0.1) + (x + y) * 2, GREY));
  [0, 1, 2, 3, 4].forEach((x) => add(x, 0, 1, T(4, 0.58) + x * 4));
  add(1, 1, 1, T(5, 0.25));
  add(2, 1, 2, T(5, 0.62));
  add(3, 1, 3, T(5, 0.78));
  add(4, 1, 4, T(5, 0.9));
  add(2, 2, 2, T(6, 0.2));
  add(3, 2, 5, T(6, 0.58));
  add(4, 2, 9, T(6, 0.9));
  add(3, 3, 5, T(7, 0.12));
  add(4, 3, 14, T(7, 0.5));
  add(4, 4, 14, T(7, 0.88));
  // line 10: strong motion beat
  const beat = T(8, 0.5);
  const glow = ease(f, T(8, 0.3), 12) * (1 - ease(f, T(8, 0.3) + 90, 20));
  const samples = [wordPts('RRRRUUUU'), wordPts('RURURURU'), wordPts('RRURUURU')];
  const sampleO = (i: number) => {
    const s = T(8, 0.34 + 0.14 * i);
    return ease(f, s, 6) * (1 - ease(f, s + 22, 8));
  };
  const chips = CH3.map((tex, i) => ({
    tex,
    start: T(8, 0.0),
    right: i === 1 ? T(8, 0.86) : undefined,
    dim: i === 3 ? T(9, 0.2) : i === 4 ? T(9, 0.78) : i === 2 ? T(10, 0.8) : i === 0 ? T(11, 0.6) : undefined,
    tag: i === 3 ? 'first card only' : i === 4 ? (<><Tex tex="\dfrac{56}{70}" size={40} /> bad paths</>) : i === 2 ? <Tex tex="\dfrac{14}{35}" size={40} /> : i === 0 ? (<><Tex tex="\dfrac{5}{70}" size={40} /> strictly ahead</>) : undefined,
    tagStart: i === 3 ? T(9, 0.24) : i === 4 ? T(9, 0.8) : i === 2 ? T(10, 0.82) : i === 0 ? T(11, 0.64) : undefined,
    dy: i === 3 ? 12 : 75,
  }));
  void beat;
  return (
    <>
      {/* shrunk cards at the top left */}
      {Array.from({ length: 8 }, (_, i) => {
        const fl = ease(f, repT(i), 10) * (f >= repT(i) ? 1 : 0) + (f >= repT(i) + 10 ? 0 : 0);
        return <Card key={i} x={120 + 105 * small * i} y={118} w={cw} color={colOf(DEMO[i])} flip={Math.min(1, fl)} />;
      })}
      <Stage>
        <defs>
          <pattern id="hatch" width="18" height="18" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <line x1="0" y1="0" x2="0" y2="18" stroke="#b6bfca" strokeWidth="5" />
          </pattern>
        </defs>
        <polygon points={[P(g, 0, 0), P(g, 0, 4), P(g, 4, 4)].map((p) => p.join(',')).join(' ')} fill="url(#hatch)" opacity={0.55 * q(2, 0.55)} />
        <polygon points={[P(g, 0, 0), P(g, 4, 0), P(g, 4, 4)].map((p) => p.join(',')).join(' ')} fill={GRN} opacity={0.2 * glow} />
        <Streets g={g} o={() => gridO} />
        <line x1={P(g, 0, 0)[0]} y1={P(g, 0, 0)[1]} x2={P(g, 0, 0)[0] + (P(g, 4, 4)[0] - P(g, 0, 0)[0]) * q(2, 0.2, 30)} y2={P(g, 0, 0)[1] + (P(g, 4, 4)[1] - P(g, 0, 0)[1]) * q(2, 0.2, 30)} stroke={SLATE} strokeWidth={6} strokeDasharray="18 12" />
        <Dots g={g} o={() => gridO} color={(x, y) => (isOff(x, y) && f >= T(4, 0.1) ? GREY : '#64748b')} />
        <A_B g={g} o={gridO} dB={[84, -6]} />
        <PathL g={g} pts={demo} prog={prog} o={gridO} />
        {samples.map((s, i) => <PathL key={i} g={g} pts={s} w={16} rc={GRN} uc={GRN} o={sampleO(i)} />)}
        <Arr p={P(g, 1, 0)} q={P(g, 1, 1)} color={TEAL} o={ease(f, T(5, 0.2), 8) * (1 - ease(f, T(5, 0.6), 8))} gap={34} w={9} head={24} />
        <Arr p={P(g, 0, 1)} q={P(g, 1, 1)} color={GREY} o={ease(f, T(5, 0.2), 8) * (1 - ease(f, T(5, 0.6), 8))} gap={34} w={9} head={24} />
        <Nums g={g} items={nums} />
      </Stage>
      {Array.from({ length: 8 }, (_, i) => <Tick key={i} at={repT(i)} v={0.12} />)}
      <L p={[a[0] + 120, a[1] + 62]} text="4 across" color={BLU} size={52} o={q(0, 0.82)} />
      <L p={[b[0] - 24 - 60, b[1] - 10]} text="4 up" color={AMB} size={52} anchor="end" o={q(0, 0.9)} />
      <L p={[P(g, 3, 2)[0] + 4, P(g, 3, 2)[1] - 54]} text="2 + 3" size={36} color="#64748b" o={q(6, 0.5)} />
      <L p={[P(g, 4, 2)[0] + 4, P(g, 4, 2)[1] - 54]} text="5 + 4" size={36} color="#64748b" o={q(6, 0.82)} />
      <L p={[P(g, 4, 3)[0] + 4, P(g, 4, 3)[1] - 54]} text="5 + 9" size={36} color="#64748b" o={q(7, 0.44)} />
      <L p={[P(g, 4, 4)[0] + 4, P(g, 4, 4)[1] - 54]} text="0 + 14" size={36} color="#64748b" o={q(7, 0.8)} />
      <L p={[P(g, 0, 1)[0] + 60, P(g, 0, 1)[1] + 60]} text="0" size={40} color={GREY} o={ease(f, T(5, 0.2), 8) * (1 - ease(f, T(5, 0.6), 8))} />
      {/* right panel */}
      <div style={{ opacity: old }}>
        {/* legend */}
        <div style={{ position: 'absolute', left: 1000, top: 240, display: 'flex', alignItems: 'center', gap: 20, opacity: q(0, 0.2) * (1 - q(2, 0.0, 8)) }}>
          <div style={{ width: 54, height: 76, borderRadius: 8, border: '3px solid #fff', background: CRIM, boxShadow: '0 3px 10px rgba(30,40,80,0.2)' }} />
          <span style={{ fontSize: 46, fontWeight: 900 }}>→</span>
          <span style={{ fontSize: 50, fontWeight: 900, color: BLU }}>right</span>
          <div style={{ width: 54, height: 76, borderRadius: 8, border: '3px solid #fff', background: INK2, boxShadow: '0 3px 10px rgba(30,40,80,0.2)', marginLeft: 40 }} />
          <span style={{ fontSize: 46, fontWeight: 900 }}>→</span>
          <span style={{ fontSize: 50, fontWeight: 900, color: AMB }}>up</span>
        </div>
        <div style={{ position: 'absolute', left: 1000, top: 480, display: 'flex', alignItems: 'center', gap: 16, fontSize: 44, fontWeight: 800, opacity: q(2, 0.75) * (1 - q(3, 0.0, 8)) }}>
          <MkI ok start={T(2, 0.75)} />
          <span>never above the diagonal</span>
        </div>
        <TokRow x={1000} y={325} toks={[{ tex: '\\binom{8}{4}', show: q(1, 0.55) }, { tex: '=', show: q(1, 0.75) }, { tex: '70', show: q(1, 0.85), color: GRN }]} size={84} />
        <Tag x={1400} y={337} start={T(1, 0.88)} color="#475569" size={40}>orders</Tag>
        <Tag x={1000} y={495} start={T(3, 0.15)} color={C.red} size={40}>blocked corners</Tag>
        <div style={{ position: 'absolute', left: 1000, top: 565, whiteSpace: 'nowrap', opacity: q(3, 0.2), display: 'flex', alignItems: 'center', gap: 16 }}>
          <Tex tex={PATH_CARD} size={60} />
          <MkI ok={false} start={T(3, 0.2)} />
        </div>
        <div style={{ position: 'absolute', left: 1000, top: 690, whiteSpace: 'nowrap', opacity: q(3, 0.6), display: 'flex', alignItems: 'center', gap: 16 }}>
          <Tex tex={PASCAL} size={60} />
          <MkI ok start={T(3, 0.6)} />
        </div>
      </div>
      <TexChips x={1010} y={110} size={48} items={chips} />
      <TokRow x={1010} y={415} toks={[{ tex: '\\dfrac{14}{70}', show: q(8, 0.58) }, { tex: '=', show: q(8, 0.74) }, { tex: '\\dfrac{1}{5}', show: q(8, 0.84), color: GRN }]} size={84} />
      <TokRow x={1010} y={665} toks={[{ tex: '\\dfrac{1}{2} \\times \\dfrac{14}{35} = \\dfrac{1}{5}', show: q(10, 0.5) }]} size={64} />
      <Mk x={1560} y={690} ok start={T(10, 0.9)} />
      <Chime at={T(8, 0.98)} />
      <Confetti x={1270} y={170} start={T(8, 0.9)} seed={5} />
    </>
  );
};

const SLATE = '#64748b';
void [CHIME, VIO, Say, fadeUp];
void ({} as Scene);
