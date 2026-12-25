import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, pop, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti } from '../../lib/ui';

export const SLUG = '2026-12-25-ann-more-books-than-ben';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const ANN = '#7b61ff';
const BEN = '#3c83f6';
const CYA = '#f59f0a';
const RED = C.red;
const OK = C.green;
const GREYB = '#cfd5e3';
const NAVY = '#39405a';
const BOOK = '#6b8f86';

const L = (s: Scene) => (i: number, t = 0) => at(s, i, t);

// ---------- primitives ----------
const Fd: React.FC<{ x: number; y: number; s?: number; e?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, s = -99, e = 1e9, style, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, s, 10) * (1 - ease(f, e, 10));
  if (p < 0.003) return null;
  const rise = (1 - ease(f, s, 10)) * 16;
  return <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, calc(-50% + ${rise}px))`, opacity: p, whiteSpace: 'nowrap', ...style }}>{children}</div>;
};
const G: React.FC<{ s?: number; e?: number; to?: number; children: React.ReactNode }> = ({ s = -99, e = 1e9, to = 0, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, s, 10) * (1 - ease(f, e, 10) * (1 - to));
  if (p < 0.003) return null;
  return <AbsoluteFill style={{ opacity: p }}>{children}</AbsoluteFill>;
};
const T: React.FC<{ tex: string; size?: number; color?: string }> = ({ tex, size = 64, color }) => <Tex tex={tex} size={size} color={color} />;
const Txt: React.FC<{ size?: number; color?: string; weight?: number; children: React.ReactNode }> = ({ size = 52, color = C.ink, weight = 800, children }) => (
  <div style={{ fontSize: size, fontWeight: weight, color, whiteSpace: 'nowrap' }}>{children}</div>
);
const Pill: React.FC<{ bg: string; size?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ bg, size = 50, style, children }) => (
  <div style={{ background: bg, color: '#fff', borderRadius: 999, padding: '8px 36px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', ...style }}>{children}</div>
);
const Ck: React.FC<{ size?: number }> = ({ size = 70 }) => (
  <svg width={size} height={size} viewBox="0 0 54 54">
    <circle cx={27} cy={27} r={27} fill={OK} />
    <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
const Xm: React.FC<{ size?: number }> = ({ size = 70 }) => (
  <svg width={size} height={size} viewBox="0 0 54 54">
    <circle cx={27} cy={27} r={27} fill={RED} />
    <path d="M16 16 L38 38 M38 16 L16 38" stroke="#fff" strokeWidth={6} strokeLinecap="round" />
  </svg>
);
const Box: React.FC<{ w: number; h: number; border?: string; bg?: string; style?: React.CSSProperties; children?: React.ReactNode }> = ({ w, h, border = GREYB, bg = C.card, style, children }) => (
  <div style={{ width: w, height: h, boxSizing: 'border-box', background: bg, borderRadius: 26, border: `6px solid ${border}`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', ...style }}>{children}</div>
);
const BoxAt: React.FC<{ x: number; y: number; w: number; h: number; border?: string; bg?: string; s?: number; e?: number; style?: React.CSSProperties; children?: React.ReactNode }> = ({ x, y, w, h, border, bg, s = -99, e = 1e9, style, children }) => (
  <Fd x={x} y={y} s={s} e={e}><Box w={w} h={h} border={border} bg={bg} style={style}>{children}</Box></Fd>
);
const Chime: React.FC<{ at: number }> = ({ at: s }) => (
  <Sequence from={s} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
/** Red cross-out line over a box of width w (diagonal when h > 0). */
const Strike: React.FC<{ cx: number; cy: number; w: number; s: number; h?: number }> = ({ cx, cy, w, s, h = 0 }) => {
  const f = useCurrentFrame();
  const p = ease(f, s, 12);
  if (p < 0.003) return null;
  return (
    <svg width={w + 20} height={h + 20} style={{ position: 'absolute', left: cx - w / 2 - 10, top: cy - h / 2 - 10, overflow: 'visible' }}>
      <line x1={10} y1={10 + h} x2={10 + w * p} y2={10 + h - h * p} stroke={RED} strokeWidth={9} strokeLinecap="round" />
    </svg>
  );
};

/** A case (Ann, Ben, Cy) with coloured digits. */
const Cs: React.FC<{ v: (number | string)[]; size?: number; dim?: boolean }> = ({ v, size = 56, dim = false }) => (
  <span style={{ fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', opacity: dim ? 0.5 : 1 }}>
    (<span style={{ color: ANN }}>{v[0]}</span>, <span style={{ color: BEN }}>{v[1]}</span>, <span style={{ color: CYA }}>{v[2]}</span>)
  </span>
);
const CsHdr: React.FC<{ size?: number }> = ({ size = 40 }) => (
  <span style={{ fontSize: size, fontWeight: 800, color: C.muted, whiteSpace: 'nowrap' }}>
    (<span style={{ color: ANN }}>Ann</span>, <span style={{ color: BEN }}>Ben</span>, <span style={{ color: CYA }}>Cy</span>)
  </span>
);

// ---------- books, trays, shelf ----------
type K = 'A' | 'B' | 'C';
const KC: Record<K, string> = { A: ANN, B: BEN, C: CYA };
const KN: Record<K, string> = { A: 'Ann', B: 'Ben', C: 'Cy' };
type St = { s: number; A?: number[]; B?: number[]; C?: number[]; L?: number[]; arc?: number };
const GEO = {
  full: { sc: 1, cx: { A: 360, B: 960, C: 1560 }, tw: 480, top: 330, bot: 550, pitch: 58, loose: { cx: 960, bot: 790, pitch: 80 }, hy: 285, ns: 52, bs: 64, bf: 40 },
  half: { sc: 0.7, cx: { A: 205, B: 505, C: 805 }, tw: 270, top: 170, bot: 300, pitch: 36, loose: { cx: 505, bot: 450, pitch: 42 }, hy: 135, ns: 40, bs: 48, bf: 32 },
};
type Loc = { k: K | 'L'; i: number; len: number };
const locOf = (st: St, n: number): Loc | null => {
  for (const k of ['A', 'B', 'C', 'L'] as const) {
    const a = st[k];
    if (a) {
      const i = a.indexOf(n);
      if (i >= 0) return { k, i, len: a.length };
    }
  }
  return null;
};

const Book: React.FC<{ n: number; x: number; y: number; sc: number; op?: number }> = ({ n, x, y, sc, op = 1 }) => {
  const w = 44 * sc;
  const h = 150 * sc;
  return (
    <div style={{ position: 'absolute', left: x - w / 2, top: y - h, width: w, height: h, boxSizing: 'border-box', background: BOOK, borderRadius: 8 * sc, border: `${Math.max(2, 3 * sc)}px solid #4f7167`, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: sc >= 1 ? 38 : 30, fontWeight: 900, opacity: op, boxShadow: '0 3px 8px rgba(30,40,80,0.18)' }}>
      {n}
    </div>
  );
};

type HlMode = 'glow' | 'red' | 'grey';
const Shelf: React.FC<{
  geo?: 'full' | 'half'; dy?: number; states: St[]; trays?: boolean; badges?: boolean; s?: number; e?: number;
  hl?: Partial<Record<K, [number, number, HlMode]>>; pulse?: [number, number];
}> = ({ geo = 'full', dy = 0, states, trays = true, badges = true, s = -99, e = 1e9, hl = {}, pulse }) => {
  const f = useCurrentFrame();
  const g = GEO[geo];
  const op = ease(f, s, 10) * (1 - ease(f, e, 10));
  if (op < 0.003) return null;
  let idx = -1;
  states.forEach((st, i) => { if (f >= st.s) idx = i; });
  const bi = idx <= 0 ? idx : f >= states[idx].s + 14 ? idx : idx - 1;
  const cnt = (k: K) => (bi < 0 ? 0 : states[bi][k]?.length ?? 0);
  const xy = (o: Loc) => (o.k === 'L'
    ? { x: g.loose.cx + (o.i - (o.len - 1) / 2) * g.loose.pitch, y: g.loose.bot + dy }
    : { x: g.cx[o.k] + (o.i - (o.len - 1) / 2) * g.pitch, y: g.bot - 8 + dy });
  return (
    <AbsoluteFill style={{ opacity: op }}>
      {trays && (['A', 'B', 'C'] as K[]).map((k) => {
        const h = hl[k];
        const on = h && f >= h[0] && f < h[1] ? h[2] : null;
        const col = on === 'red' ? RED : on === 'grey' ? GREYB : KC[k];
        const pl = pulse && f >= pulse[0] && f < pulse[1] && k !== 'C' ? 1 + 0.16 * Math.max(0, Math.sin((f - pulse[0]) / 5)) : 1;
        return (
          <div key={k}>
            <div style={{ position: 'absolute', left: g.cx[k] - g.tw / 2, top: g.top + dy, width: g.tw, height: g.bot - g.top, boxSizing: 'border-box', borderRadius: 24, border: `6px solid ${col}`, background: on === 'red' ? '#ef434320' : `${col}14`, boxShadow: on === 'glow' ? `0 0 44px ${col}` : 'none', opacity: on === 'grey' ? 0.55 : 1 }} />
            <Fd x={g.cx[k] - (badges ? 45 : 0)} y={g.hy + dy}><Txt size={g.ns} weight={900} color={col}>{KN[k]}</Txt></Fd>
            {badges && (
              <div style={{ position: 'absolute', left: g.cx[k] + (geo === 'full' ? 95 : 75) - g.bs / 2, top: g.hy + dy - g.bs / 2, width: g.bs, height: g.bs, borderRadius: '50%', background: col, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: g.bf + 8, fontWeight: 900, transform: `scale(${pl})` }}>{cnt(k)}</div>
            )}
          </div>
        );
      })}
      {idx >= 0 && range(7).map((j) => {
        const n = j + 1;
        const st = states[idx];
        const cur = locOf(st, n);
        const prev = idx > 0 ? locOf(states[idx - 1], n) : null;
        if (!cur && !prev) return null;
        const p = ease(f, st.s + (cur ? cur.i * 3 : 0), 24);
        let x = 0, y = 0, o = 1;
        if (cur && prev) {
          const a = xy(prev), b = xy(cur);
          x = a.x + (b.x - a.x) * p;
          y = a.y + (b.y - a.y) * p;
          if (st.arc && prev.k !== cur.k) y += Math.sin(Math.PI * p) * st.arc * (prev.k === 'A' ? -1 : 1);
        } else if (cur) {
          const b = xy(cur);
          x = b.x; y = b.y; o = idx === 0 ? ease(f, st.s, 10) : p;
        } else if (prev) {
          const a = xy(prev);
          x = a.x; y = a.y; o = 1 - p;
        }
        return <Book key={n} n={n} x={x} y={y} sc={g.sc} op={o} />;
      })}
    </AbsoluteFill>
  );
};

// ---------- the plan strip ----------
const SX3 = [790, 1130, 1470];
const STRIP = ['all ways', '− ties', '÷ 2'];
const Strip: React.FC<{ y: number; s?: number; e?: number; glow?: [number, number, number][]; vals?: [number, number, string][] }> = ({ y, s = -99, e = 1e9, glow = [], vals = [] }) => {
  const f = useCurrentFrame();
  const p = ease(f, s, 12) * (1 - ease(f, e, 10));
  if (p < 0.003) return null;
  const dx = y > 200 ? -170 : 0;
  return (
    <AbsoluteFill style={{ opacity: p, transform: `translateX(${dx}px)` }}>
      {STRIP.map((t, i) => {
        const on = glow.some((g) => g[0] === i && f >= g[1] && f < g[2]);
        return (
          <div key={i}>
            <div style={{ position: 'absolute', left: SX3[i] - 140, top: y - 40, width: 280, height: 80, boxSizing: 'border-box', borderRadius: 22, border: `6px solid ${on ? ANN : GREYB}`, background: on ? C.violetSoft : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 46, fontWeight: 900, color: C.ink, boxShadow: on ? `0 0 30px ${ANN}66` : '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${on ? 1.06 : 1})` }}>{t}</div>
            {i < 2 && <Fd x={(SX3[i] + SX3[i + 1]) / 2} y={y}><Txt size={56} weight={900} color="#8a91a0">→</Txt></Fd>}
          </div>
        );
      })}
      {vals.map(([i, vs, text]) => (
        <Fd key={i} x={SX3[i]} y={y + 66} s={vs}><Pill bg={NAVY} size={42} style={{ padding: '2px 26px' }}>{text}</Pill></Fd>
      ))}
    </AbsoluteFill>
  );
};

// ---------- the five answer choices ----------
const CH = [707, 777, 903, 1414, 1806];
const ChoiceRow: React.FC<{ y: number; s?: number; hl?: (i: number, f: number) => number; size?: number }> = ({ y, s = -99, hl, size = 54 }) => {
  const f = useCurrentFrame();
  const p = ease(f, s, 12);
  if (p < 0.003) return null;
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, top: y, transform: 'translateY(-50%)', display: 'flex', justifyContent: 'center', gap: 24, opacity: p }}>
      {CH.map((v, i) => {
        const h = hl ? hl(i, f) : 0;
        return (
          <div key={i} style={{ transform: `scale(${1 + 0.07 * h})`, background: h > 0.5 ? C.violetSoft : '#fff', border: `6px solid ${h > 0.5 ? ANN : GREYB}`, color: C.ink, borderRadius: 22, padding: '8px 26px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', whiteSpace: 'nowrap' }}>
            <span style={{ color: C.muted, fontSize: size * 0.7, marginRight: 14 }}>{'ABCDE'[i]}</span>
            {v}
          </div>
        );
      })}
    </div>
  );
};

// ---------- the question card ----------
const Mk: React.FC<{ on: number; col: string; children: React.ReactNode }> = ({ on, col, children }) => {
  const f = useCurrentFrame();
  return <span style={{ backgroundImage: `linear-gradient(${col}, ${col})`, backgroundSize: `${ease(f, on, 18) * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, fontWeight: 800 }}>{children}</span>;
};
const QCard: React.FC<{ y: number; s?: number; m1?: number; m2?: number; m3?: number }> = ({ y, s = -99, m1 = 1e9, m2 = 1e9, m3 = 1e9 }) => {
  const f = useCurrentFrame();
  const p = ease(f, s, 12);
  if (p < 0.003) return null;
  return (
    <div style={{ position: 'absolute', left: 120, top: y, width: 1680, boxSizing: 'border-box', opacity: p, transform: `translateY(${(1 - p) * 20}px)`, background: C.card, borderRadius: 28, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', padding: '18px 34px', fontSize: 48, fontWeight: 600, lineHeight: 1.45 }}>
      <Mk on={m1} col={C.primarySoft}>Seven different books</Mk> are given to <span style={{ color: ANN, fontWeight: 800 }}>Ann</span>, <span style={{ color: BEN, fontWeight: 800 }}>Ben</span> and <span style={{ color: CYA, fontWeight: 800 }}>Cy</span> so that each of them gets{' '}
      <Mk on={m2} col={C.primarySoft}>at least one book</Mk>. In how many of these ways does{' '}
      <Mk on={m3} col={C.violetSoft}>Ann get more books than Ben</Mk>?
    </div>
  );
};
const VCard: React.FC<{ m?: number }> = ({ m = 1e9 }) => (
  <div style={{ position: 'absolute', left: 120, top: 110, width: 1680, boxSizing: 'border-box', background: C.card, borderRadius: 28, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', padding: '18px 34px', fontSize: 48, fontWeight: 600, lineHeight: 1.45 }}>
    <Mk on={m} col={C.primarySoft}>Six</Mk> different books. Each kid gets at least one. In how many ways does <span style={{ color: ANN, fontWeight: 800 }}>Ann</span> get more books than <span style={{ color: BEN, fontWeight: 800 }}>Ben</span>?
  </div>
);

const PauseCountdown: React.FC<{ scene: Scene; y: number; scale?: number }> = ({ scene, y, scale = 0.66 }) => (
  <div style={{ position: 'absolute', inset: 0, transform: `scale(${scale})`, transformOrigin: `960px ${y}px` }}>
    <Countdown scene={scene} seconds={5} x={960} y={y} tick={TICK} />
  </div>
);

const ALL7 = [1, 2, 3, 4, 5, 6, 7];

// =====================================================================================
// intro
// =====================================================================================
const Intro: SceneComponent = ({ scene }) => {
  const l = L(scene);
  return (
    <AbsoluteFill>
      <Shelf states={[{ s: 0, A: [1, 4, 6], B: [2, 5, 7], C: [3] }]} pulse={[l(1, 0.1), l(1, 0.9)]} />
      <Fd x={960} y={150} s={4}><Box w={360} h={150} border={RED} bg="#fdecec"><Txt size={96} weight={900} color={RED}>903?</Txt></Box></Fd>
      <Strike cx={960} cy={150} w={320} h={60} s={l(0, 0.72)} />
      <Fd x={660} y={440} s={l(1, 0.1)}><Txt size={100} weight={900} color={C.ink}>=</Txt></Fd>
      <Fd x={660} y={640} s={l(1, 0.3)}><Pill bg={RED} size={52}>tie</Pill></Fd>
    </AbsoluteFill>
  );
};

// =====================================================================================
// question
// =====================================================================================
const Question: SceneComponent = ({ scene }) => {
  const l = L(scene);
  const win = (i: number, f2: number) => {
    const w: [number, number][] = [[l(2, 0.25), l(2, 0.45)], [l(2, 0.5), l(2, 0.7)], [l(2, 0.75), l(2, 0.98)], [l(3, 0.05), l(3, 0.5)], [l(3, 0.55), l(3, 1)]];
    return f2 >= w[i][0] && f2 < w[i][1] ? 1 : 0;
  };
  return (
    <AbsoluteFill>
      <QCard y={110} s={4} m1={l(0, 0.06)} m2={l(0, 0.7)} m3={l(1, 0.35)} />
      <ChoiceRow y={500} s={l(2, 0)} hl={win} />
      <Shelf trays={false} badges={false} states={[{ s: 0, L: ALL7 }]} />
    </AbsoluteFill>
  );
};

// =====================================================================================
// asked
// =====================================================================================
const Asked: SceneComponent = ({ scene }) => {
  const l = L(scene);
  return (
    <AbsoluteFill>
      <Shelf e={l(1, 0.02)} states={[{ s: 0, A: [1, 2, 3], B: [4], C: [5, 6, 7] }, { s: l(0, 0.55), A: [1, 2, 5], B: [4], C: [3, 6, 7], arc: 70 }]} />
      <Fd x={960} y={680} s={l(0, 0.78)} e={l(1, 0.02)}><Pill bg="#5a6178" size={52}>a different way</Pill></Fd>
      <Fd x={960} y={230} s={l(1, 0.02)}><Txt size={120} weight={900}><span style={{ color: ANN }}>Ann</span> &gt; <span style={{ color: BEN }}>Ben</span></Txt></Fd>
      <Fd x={520} y={430} s={l(1, 0.3)}><CsHdr /></Fd>
      <Fd x={1400} y={430} s={l(1, 0.6)}><CsHdr /></Fd>
      <BoxAt x={520} y={590} w={700} h={200} border={OK} s={l(1, 0.3)}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 28 }}>
          <Cs v={[3, 1, 3]} size={84} /><Ck size={70} />
        </div>
      </BoxAt>
      <BoxAt x={1400} y={590} w={700} h={200} border={RED} s={l(1, 0.6)}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 28 }}>
          <Cs v={[2, 2, 3]} size={84} /><Xm size={70} /><Pill bg={RED} size={44}>tie</Pill>
        </div>
      </BoxAt>
    </AbsoluteFill>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <AbsoluteFill>
    <QCard y={110} />
    <ChoiceRow y={500} size={50} />
    <PauseCountdown scene={scene} y={715} scale={0.58} />
  </AbsoluteFill>
);

// =====================================================================================
// Solution 1
// =====================================================================================
const Sol1Plan: SceneComponent = ({ scene }) => {
  const l = L(scene);
  return (
    <AbsoluteFill>
      <Shelf geo="half" dy={30} hl={{ B: [l(0, 0.1), l(1, 0), 'glow'], C: [l(2, 0.45), 1e9, 'red'] }} states={[{ s: 0, L: ALL7 }, { s: l(2, 0.25), A: [1, 2, 3, 4], B: [5, 6, 7] }]} />
      <BoxAt x={1440} y={330} w={800} h={420} border={GREYB} s={l(0, 0.3)} />
      <Fd x={1440} y={180} s={l(0, 0.35)}><CsHdr size={48} /></Fd>
      <Fd x={190} y={640} s={l(1, 0.15)}><Pill bg={BEN} size={46}>1 · Ben</Pill></Fd>
      <Fd x={400} y={640} s={l(1, 0.15)}><Txt size={56} weight={900} color="#8a91a0">→</Txt></Fd>
      <Fd x={600} y={640} s={l(1, 0.35)}><Pill bg={ANN} size={46}>2 · Ann</Pill></Fd>
      <Fd x={775} y={640} s={l(1, 0.35)}><Txt size={56} weight={900} color="#8a91a0">→</Txt></Fd>
      <Fd x={1080} y={640} s={l(1, 0.55)}><Pill bg={CYA} size={46}>3 · Cy gets the rest</Pill></Fd>
      <Fd x={300} y={790} s={l(2, 0.3)}><Cs v={[4, 3, 0]} size={80} /></Fd>
      <Fd x={780} y={790} s={l(2, 0.4)}><T tex={'4 + 3 = 7'} size={72} /></Fd>
      <Strike cx={300} cy={790} w={300} s={l(2, 0.6)} />
      <Fd x={1440} y={300} s={l(2, 0.72)}><Pill bg={BEN} size={54}>Ben has 1</Pill></Fd>
      <Fd x={1440} y={430} s={l(2, 0.86)}><Pill bg={BEN} size={54}>Ben has 2</Pill></Fd>
    </AbsoluteFill>
  );
};

const COLS = { case: 1110, a: 1400, w: 1690 };
const Sol1One: SceneComponent = ({ scene }) => {
  const l = L(scene);
  const RY = (i: number) => 310 + i * 105;
  const rows: { v: number[]; a?: [string, number]; w?: [string, number]; dead?: boolean; s: number }[] = [
    { v: [2, 1, 4], a: ['15', l(2, 0.92)], w: ['7 \\times 15 = 105', l(5, 0.1)], s: l(1, 0.2) },
    { v: [3, 1, 3], a: ['20', l(3, 0.92)], w: ['7 \\times 20 = 140', l(5, 0.35)], s: l(1, 0.35) },
    { v: [4, 1, 2], a: ['15', l(4, 0.22)], w: ['7 \\times 15 = 105', l(5, 0.6)], s: l(1, 0.5) },
    { v: [5, 1, 1], a: ['6', l(4, 0.62)], w: ['7 \\times 6 = 42', l(5, 0.85)], s: l(1, 0.65) },
    { v: [6, 1, 0], dead: true, s: l(1, 0.8) },
  ];
  return (
    <AbsoluteFill>
      <Shelf geo="half" dy={30} states={[
        { s: 0, L: ALL7 },
        { s: l(0, 0.4), B: [3], L: [1, 2, 4, 5, 6, 7] },
        { s: l(2, 0.05), A: [1, 2], B: [3], L: [4, 5, 6, 7] },
        { s: l(3, 0.05), A: [1, 2, 4], B: [3], L: [5, 6, 7] },
        { s: l(4, 0.1), A: [1, 2, 4, 5], B: [3], C: [6, 7] },
        { s: l(4, 0.6), A: [1, 2, 4, 5, 6], B: [3], C: [7] },
      ]} />
      <Fd x={1430} y={130} s={l(0, 0.2)}><Txt size={48} weight={900}>Ben has 1: 7 ways, 6 books left</Txt></Fd>
      <Fd x={COLS.case} y={212} s={l(1, 0.1)}><Txt size={38} weight={800} color={C.muted}>case</Txt></Fd>
      <Fd x={COLS.a} y={212} s={l(1, 0.1)}><Txt size={38} weight={800} color={C.muted}>Ann&apos;s choices</Txt></Fd>
      <Fd x={COLS.w} y={212} s={l(1, 0.1)}><Txt size={38} weight={800} color={C.muted}>ways</Txt></Fd>
      {rows.map((r, i) => (
        <div key={i}>
          <Fd x={COLS.case} y={RY(i)} s={r.s}><div style={{ opacity: r.dead ? 0.45 : 1 }}><Cs v={r.v} size={56} /></div></Fd>
          {r.dead && <Strike cx={COLS.case} cy={RY(i)} w={270} s={r.s + 14} />}
          {r.a && <Fd x={COLS.a} y={RY(i)} s={r.a[1]}><T tex={r.a[0]} size={60} /></Fd>}
          {r.w && <Fd x={COLS.w} y={RY(i)} s={r.w[1]}><T tex={r.w[0]} size={52} /></Fd>}
        </div>
      ))}
      <Fd x={480} y={580} s={l(2, 0.05)} e={l(3, 0)}><T tex={'6 \\times 5 = 30'} size={72} /></Fd>
      <G s={l(2, 0.3)} e={l(3, 0)}>
        <Fd x={300} y={680}><Pill bg={BOOK} size={48} style={{ padding: '4px 30px' }}>1, 2</Pill></Fd>
        <Fd x={480} y={680}><Txt size={60} weight={900} color="#8a91a0">=</Txt></Fd>
        <Fd x={660} y={680}><Pill bg={BOOK} size={48} style={{ padding: '4px 30px' }}>2, 1</Pill></Fd>
      </G>
      <Fd x={480} y={790} s={l(2, 0.62)} e={l(3, 0)}><T tex={'30 \\div 2 = 15'} size={72} /></Fd>
      <Fd x={480} y={580} s={l(3, 0.05)} e={l(4, 0)}><T tex={'6 \\times 5 \\times 4 = 120'} size={72} /></Fd>
      <Fd x={480} y={680} s={l(3, 0.3)} e={l(4, 0)}><T tex={'3 \\times 2 \\times 1 = 6 \\text{ orders}'} size={60} /></Fd>
      <Fd x={480} y={790} s={l(3, 0.62)} e={l(4, 0)}><T tex={'120 \\div 6 = 20'} size={72} /></Fd>
    </AbsoluteFill>
  );
};

const Sol1Two: SceneComponent = ({ scene }) => {
  const l = L(scene);
  const RY = (i: number) => 330 + i * 115;
  return (
    <AbsoluteFill>
      <Shelf geo="half" dy={30} states={[
        { s: 0, L: ALL7 },
        { s: l(0, 0.5), B: [2, 5], L: [1, 3, 4, 6, 7] },
        { s: l(1, 0.35), A: [1, 3, 4], B: [2, 5], C: [6, 7] },
        { s: l(2, 0.3), A: [1, 3, 4, 6], B: [2, 5], C: [7] },
      ]} />
      <Fd x={1430} y={100} s={l(0, 0.1)}><Txt size={56} weight={900}>Ben has 2</Txt></Fd>
      <Fd x={1430} y={185} s={l(0, 0.05)} style={{ opacity: 0.55 }}><T tex={'\\text{Ben has 1: } 105,\\ 140,\\ 105,\\ 42'} size={48} color="#6b7385" /></Fd>
      <Fd x={1110} y={265} s={l(1, 0.1)}><Txt size={38} weight={800} color={C.muted}>case</Txt></Fd>
      <Fd x={1400} y={265} s={l(1, 0.1)}><Txt size={38} weight={800} color={C.muted}>Cy&apos;s pick</Txt></Fd>
      <Fd x={1700} y={265} s={l(1, 0.1)}><Txt size={38} weight={800} color={C.muted}>ways</Txt></Fd>
      <Fd x={1110} y={RY(0)} s={l(1, 0.12)}><Cs v={[3, 2, 2]} size={56} /></Fd>
      <Fd x={1110} y={RY(1)} s={l(2, 0.1)}><Cs v={[4, 2, 1]} size={56} /></Fd>
      <Fd x={1400} y={RY(0)} s={l(1, 0.9)}><T tex={'10'} size={60} /></Fd>
      <Fd x={1400} y={RY(1)} s={l(2, 0.8)}><T tex={'5'} size={60} /></Fd>
      <Fd x={1700} y={RY(0)} s={l(3, 0.15)}><T tex={'21 \\times 10 = 210'} size={52} /></Fd>
      <Fd x={1700} y={RY(1)} s={l(3, 0.6)}><T tex={'21 \\times 5 = 105'} size={52} /></Fd>
      <Fd x={480} y={580} s={l(0, 0.3)}><T tex={'7 \\times 6 \\div 2 = 21 \\text{ pairs}'} size={60} /></Fd>
      <Fd x={480} y={690} s={l(1, 0.5)} e={l(2, 0)}><T tex={'5 \\times 4 \\div 2 = 10'} size={64} /></Fd>
      <Fd x={480} y={690} s={l(2, 0.3)}><T tex={'\\text{Cy keeps 1 book: } 5'} size={56} /></Fd>
    </AbsoluteFill>
  );
};

const Sol1Total: SceneComponent = ({ scene }) => {
  const l = L(scene);
  const cards: { v: number[]; n: number }[] = [
    { v: [2, 1, 4], n: 105 }, { v: [3, 1, 3], n: 140 }, { v: [4, 1, 2], n: 105 }, { v: [5, 1, 1], n: 42 }, { v: [3, 2, 2], n: 210 }, { v: [4, 2, 1], n: 105 },
  ];
  const f = useCurrentFrame();
  const slide = ease(f, l(0, 0.3), 26);
  const target: Record<number, number> = { 0: 700, 2: 960, 5: 1220 };
  const hlw: Record<number, [number, number]> = { 1: [l(1, 0.05), l(1, 0.5)], 3: [l(1, 0.5), l(2, 0)], 4: [l(2, 0), 1e9] };
  return (
    <AbsoluteFill>
      <Fd x={960} y={170} s={l(0, 0.02)}><CsHdr size={44} /></Fd>
      {cards.map((c, i) => {
        const moves = i in target;
        const x = 215 + i * 290 + (moves ? (target[i] - (215 + i * 290)) * slide : 0);
        const y = 330 + (moves ? 270 * slide : 0);
        const h = hlw[i];
        const on = h && f >= h[0] && f < h[1];
        return (
          <Fd key={i} x={x} y={y} s={l(0, 0.02 + i * 0.03)}>
            <Box w={260} h={210} border={on ? ANN : GREYB} bg={on ? C.violetSoft : C.card} style={{ flexDirection: 'column', gap: 4 }}>
              <Cs v={c.v} size={50} />
              <Txt size={88} weight={900}>{c.n}</Txt>
            </Box>
          </Fd>
        );
      })}
      <Fd x={960} y={790} s={l(0, 0.7)} e={l(1, 0.05)}><T tex={'3 \\times 105 = 315'} size={84} /></Fd>
      <Fd x={960} y={790} s={l(1, 0.1)} e={l(1, 0.5)}><T tex={'315 + 140 = 455'} size={84} /></Fd>
      <Fd x={960} y={790} s={l(1, 0.55)} e={l(2, 0)}><T tex={'455 + 42 = 497'} size={84} /></Fd>
      <Fd x={740} y={790} s={l(2, 0.05)}><T tex={'497 + 210 ='} size={84} /></Fd>
      <Fd x={1250} y={790} s={l(2, 0.78)}>
        <div style={{ background: OK, color: '#fff', borderRadius: 30, padding: '4px 40px', fontSize: 84, fontWeight: 900, transform: `scale(${pop(f, l(2, 0.78))})`, boxShadow: '0 12px 30px rgba(33,196,93,0.35)' }}>707 · A</div>
      </Fd>
      <Confetti x={1250} y={790} start={l(2, 0.78)} seed={7} />
      <Chime at={l(2, 0.9)} />
    </AbsoluteFill>
  );
};

// =====================================================================================
// Solution 2
// =====================================================================================
const PAIRS: [number[], number[]][] = [[[4, 2, 1], [2, 4, 1]], [[3, 1, 3], [1, 3, 3]], [[5, 1, 1], [1, 5, 1]]];
const Sol2Swap: SceneComponent = ({ scene }) => {
  const l = L(scene);
  const f = useCurrentFrame();
  const flip = ease(f, l(0, 0.8) + 14, 12) * (1 - ease(f, l(2, 0.05) + 14, 12));
  return (
    <AbsoluteFill>
      <Shelf e={l(2, 0.4)} states={[
        { s: 0, A: [1, 2, 5, 6], B: [3, 7], C: [4] },
        { s: l(0, 0.8), A: [3, 7], B: [1, 2, 5, 6], C: [4], arc: 90 },
        { s: l(2, 0.05), A: [1, 2, 5, 6], B: [3, 7], C: [4], arc: 90 },
      ]} />
      <Fd x={960} y={190} s={l(0, 0.3)} e={l(2, 0.4)}>
        <div style={{ position: 'relative', fontSize: 100, fontWeight: 900, whiteSpace: 'nowrap' }}>
          <div style={{ opacity: 1 - flip }}><span style={{ color: ANN }}>Ann</span> &gt; <span style={{ color: BEN }}>Ben</span></div>
          <div style={{ position: 'absolute', inset: 0, opacity: flip }}><span style={{ color: BEN }}>Ben</span> &gt; <span style={{ color: ANN }}>Ann</span></div>
        </div>
      </Fd>
      <Fd x={1560} y={640} s={l(1, 0.4)} e={l(2, 0.05)}><Pill bg={CYA} size={46}>Cy stays put</Pill></Fd>
      <Fd x={520} y={200} s={l(2, 0.45)} e={l(3, 0)}><Txt size={64} weight={900} color={ANN}>Ann ahead</Txt></Fd>
      <Fd x={1400} y={200} s={l(2, 0.45)} e={l(3, 0)}><Txt size={64} weight={900} color={BEN}>Ben ahead</Txt></Fd>
      {PAIRS.map((p, i) => (
        <div key={i}>
          <Fd x={520} y={340 + i * 130} s={l(2, 0.5 + i * 0.13)} e={l(3, 0)}><Cs v={p[0]} size={84} /></Fd>
          <Fd x={960} y={340 + i * 130} s={l(2, 0.5 + i * 0.13)} e={l(3, 0)}><Txt size={80} weight={900} color="#8a91a0">⇄</Txt></Fd>
          <Fd x={1400} y={340 + i * 130} s={l(2, 0.5 + i * 0.13)} e={l(3, 0)}><Cs v={p[1]} size={84} /></Fd>
        </div>
      ))}
      <Fd x={960} y={760} s={l(2, 0.86)} e={l(3, 0)}><Pill bg="#5a6178" size={52}>same size</Pill></Fd>
      <Shelf s={l(3, 0)} e={l(4, 0.05)} states={[
        { s: l(3, 0), A: [1, 5], B: [2, 6], C: [3, 4, 7] },
        { s: l(3, 0.4), A: [2, 6], B: [1, 5], C: [3, 4, 7], arc: 90 },
      ]} />
      <Fd x={960} y={660} s={l(3, 0.62)} e={l(4, 0.05)}><Pill bg="#5a6178" size={52}>still a tie</Pill></Fd>
      <Strip y={480} s={l(4, 0.2)} glow={[[0, l(4, 0.25), l(4, 0.5)], [1, l(4, 0.5), l(4, 0.75)], [2, l(4, 0.75), 1e9]]} />
    </AbsoluteFill>
  );
};

const Chev: React.FC<{ x: number; y: number; col: string; op: number }> = ({ x, y, col, op }) => (
  <svg width={26} height={30} style={{ position: 'absolute', left: x - 13, top: y - 15, opacity: op }} viewBox="0 0 26 30">
    <path d="M13 28 L3 12 L10 12 L10 2 L16 2 L16 12 L23 12 Z" fill={col} />
  </svg>
);
const Sol2All: SceneComponent = ({ scene }) => {
  const l = L(scene);
  const f = useCurrentFrame();
  const offs: [K, number][] = [['A', -34], ['B', 0], ['C', 34]];
  const row = 1 - ease(f, l(3, 0), 10);
  const cardsOn: [number, string, number][] = [[420, 'no Ann', l(2, 0.35)], [960, 'no Ben', l(2, 0.55)], [1500, 'no Cy', l(2, 0.75)]];
  const lit = (i: number) => (i !== 1 && f >= l(3, 0.2) && f < l(4, 0) ? 1 : 0);
  return (
    <AbsoluteFill>
      <Strip y={90} glow={[[0, 0, l(4, 0.95)]]} vals={[[0, l(4, 0.9), '1806']]} />
      {/* seven books, three arrows each */}
      <G e={l(3, 0)}>
        {ALL7.map((n) => {
          const x = 960 + (n - 4) * 120;
          const op = ease(f, l(0, 0.02 + n * 0.05), 10);
          return (
            <div key={n}>
              <Book n={n} x={x} y={330} sc={1} op={op * row} />
              {offs.map(([k, dx], j) => {
                const opA = k === 'A' ? 1 - 0.8 * ease(f, l(1, 0.3), 12) : 1;
                return <Chev key={k} x={x + dx} y={370} col={k === 'A' && f >= l(1, 0.3) ? '#c4c9d6' : KC[k]} op={ease(f, l(0, 0.4 + j * 0.1), 10) * opA} />;
              })}
            </div>
          );
        })}
      </G>
      <Fd x={960} y={445} s={l(1, 0.3)} e={l(2, 0)}><Pill bg={ANN} size={44}>Ann gets nothing</Pill></Fd>
      <Fd x={960} y={535} s={l(0, 0.5)} e={l(1, 0.6)}><T tex={'3 \\times 3 \\times 3 \\times 3 \\times 3 \\times 3 \\times 3 = 3^7 = 2187'} size={64} /></Fd>
      <Fd x={960} y={525} s={l(2, 0.05)} e={l(3, 0)}><T tex={'2^7 = 128'} size={80} /></Fd>
      {cardsOn.map(([x, t, s], i) => (
        <BoxAt key={t} x={x} y={650} w={440} h={110} border={lit(i) ? ANN : GREYB} bg={lit(i) ? C.violetSoft : C.card} s={s} e={l(4, 0)}>
          <Txt size={52} weight={900}>{t} <span style={{ color: C.muted }}>128</span></Txt>
        </BoxAt>
      ))}
      <Fd x={960} y={790} s={l(2, 0.85)} e={l(4, 0)}><T tex={'3 \\times 128 = 384'} size={76} /></Fd>
      <Shelf geo="half" dy={70} s={l(3, 0.02)} e={l(4, 0)} states={[{ s: l(3, 0.02), B: ALL7 }]} />
      <Fd x={1400} y={310} s={l(3, 0.5)} e={l(4, 0)}><Pill bg={RED} size={46}>taken off twice</Pill></Fd>
      {/* line 4 */}
      {([['Ann', ANN, 360], ['Ben', BEN, 960], ['Cy', CYA, 1560]] as [string, string, number][]).map(([n, c, x], i) => (
        <Fd key={n} x={x} y={300} s={l(4, 0.04 + i * 0.1)}><Pill bg={c} size={46}>{n} has all 7</Pill></Fd>
      ))}
      <Fd x={960} y={410} s={l(4, 0.3)}><T tex={'+\\ 3'} size={84} /></Fd>
      <Fd x={730} y={560} s={l(4, 0.4)}><T tex={'2187 - 384 + 3 ='} size={88} /></Fd>
      <Fd x={1340} y={560} s={l(4, 0.68)}><T tex={'1806'} size={96} /></Fd>
    </AbsoluteFill>
  );
};

const Sol2Ties: SceneComponent = ({ scene }) => {
  const l = L(scene);
  const RY = (i: number) => 300 + i * 120;
  const X = { c: 210, a: 640, b: 1190, w: 1660 };
  return (
    <AbsoluteFill>
      <Strip y={90} glow={[[1, 0, 1e9]]} vals={[[0, -99, '1806'], [1, l(4, 0.88), '392']]} />
      <Fd x={X.c} y={225} s={l(0, 0.1)}><Txt size={38} weight={800} color={C.muted}>case</Txt></Fd>
      <Fd x={X.a} y={225} s={l(0, 0.1)}><Txt size={38} weight={800} color={ANN}>Ann</Txt></Fd>
      <Fd x={X.b} y={225} s={l(0, 0.1)}><Txt size={38} weight={800} color={BEN}>Ben</Txt></Fd>
      <Fd x={X.w} y={225} s={l(0, 0.1)}><Txt size={38} weight={800} color={C.muted}>ways</Txt></Fd>
      {/* row 0 */}
      <Fd x={X.c} y={RY(0)} s={l(0, 0.1)}><Cs v={[1, 1, 5]} size={56} /></Fd>
      <Fd x={X.a} y={RY(0)} s={l(0, 0.3)}><T tex={'7'} size={60} /></Fd>
      <Fd x={X.b} y={RY(0)} s={l(0, 0.5)}><T tex={'6'} size={60} /></Fd>
      <Fd x={X.w} y={RY(0)} s={l(0, 0.7)}><T tex={'7 \\times 6 = 42'} size={56} /></Fd>
      {/* row 1 */}
      <Fd x={X.c} y={RY(1)} s={l(1, 0.05)}><Cs v={[2, 2, 3]} size={56} /></Fd>
      <Fd x={X.a} y={RY(1)} s={l(1, 0.1)}><T tex={'21'} size={60} /></Fd>
      <Fd x={X.a} y={RY(1) + 52} s={l(1, 0.1)}><Txt size={32} weight={700} color={C.muted}>from before</Txt></Fd>
      <Fd x={X.b} y={RY(1)} s={l(1, 0.3)}><T tex={'5 \\times 4 \\div 2 = 10'} size={52} /></Fd>
      <Fd x={X.w} y={RY(1)} s={l(1, 0.75)}><T tex={'21 \\times 10 = 210'} size={52} /></Fd>
      {/* row 2 */}
      <Fd x={X.c} y={RY(2)} s={l(2, 0.05)}><Cs v={[3, 3, 1]} size={56} /></Fd>
      <Fd x={X.a} y={RY(2)} s={l(2, 0.1)}><T tex={'7 \\times 6 \\times 5 \\div 6 = 35'} size={48} /></Fd>
      <Fd x={X.a} y={RY(2) + 58} s={l(2, 0.5)}><Txt size={48} weight={700} color={C.muted}>3 × 2 × 1 = 6 orders</Txt></Fd>
      <Fd x={X.b} y={RY(2)} s={l(3, 0.15)}><T tex={'4'} size={60} /></Fd>
      <Fd x={X.w} y={RY(2)} s={l(3, 0.5)}><T tex={'35 \\times 4 = 140'} size={52} /></Fd>
      {/* row 3 */}
      <Fd x={X.c} y={RY(3)} s={l(4, 0.05)}><div style={{ opacity: 0.5 }}><Cs v={[4, 4, '?']} size={56} /></div></Fd>
      <Strike cx={X.c} cy={RY(3)} w={250} s={l(4, 0.2)} />
      <Fd x={1190} y={RY(3)} s={l(4, 0.2)}><T tex={'4 + 4 = 8 > 7'} size={60} color={RED} /></Fd>
      <Fd x={960} y={800} s={l(4, 0.6)}><T tex={'42 + 210 + 140 = 392'} size={80} /></Fd>
    </AbsoluteFill>
  );
};

const Sol2Half: SceneComponent = ({ scene }) => {
  const l = L(scene);
  const f = useCurrentFrame();
  const split = ease(f, l(1, 0.1), 20);
  return (
    <AbsoluteFill>
      <Strip y={90} glow={[[0, 0, l(1, 0)], [1, 0, l(1, 0)], [2, l(1, 0), 1e9]]} vals={[[0, -99, '1806'], [1, -99, '392']]} />
      <Fd x={960} y={270} s={l(0, 0.1)}><T tex={'1806 - 392 = 1414'} size={96} /></Fd>
      <Fd x={960} y={450} s={l(1, 0.02)}>
        <div style={{ display: 'flex', width: 1200, height: 110, gap: split * 16 }}>
          <div style={{ flex: 1, background: ANN, borderRadius: split > 0.05 ? '22px 0 0 22px' : 22, color: '#fff', fontSize: 50, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>Ann ahead</div>
          <div style={{ flex: 1, background: BEN, borderRadius: split > 0.05 ? '0 22px 22px 0' : 22, color: '#fff', fontSize: 50, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>Ben ahead</div>
        </div>
      </Fd>
      <Fd x={960} y={580} s={l(1, 0.4)}><T tex={'1414 \\div 2 = 707'} size={84} /></Fd>
      <Fd x={960} y={690} s={l(1, 0.78)}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}><Ck size={64} /><Txt size={52} weight={900} color={OK}>Solution 1: 707</Txt></div>
      </Fd>
      <Chime at={l(1, 0.9)} />
      <G s={l(2, 0.03)}>
        <BoxAt x={520} y={780} w={780} h={100} border={ANN} s={l(2, 0.05)}><Txt size={46} weight={900}>short list → cases</Txt></BoxAt>
        <BoxAt x={1400} y={780} w={780} h={100} border={BEN} s={l(2, 0.45)}><Txt size={44} weight={900}>same rules for two → trade</Txt></BoxAt>
      </G>
    </AbsoluteFill>
  );
};

// =====================================================================================
// traps
// =====================================================================================
const Traps: SceneComponent = ({ scene }) => {
  const l = L(scene);
  const f = useCurrentFrame();
  const Head: React.FC<{ letter: string; val: number; s: number; out: number }> = ({ letter, val, s, out }) => (
    <>
      <Fd x={420} y={200} s={s}><Txt size={80} weight={900}><span style={{ color: C.muted }}>{letter}</span> <span style={{ textDecoration: f >= out ? 'line-through' : 'none', textDecorationColor: RED, textDecorationThickness: 8, color: f >= out ? RED : C.ink }}>{val}</span></Txt></Fd>
      {f >= out && <Fd x={640} y={200}><div style={{ transform: `scale(${pop(f, out)})` }}><Xm size={84} /></div></Fd>}
    </>
  );
  return (
    <AbsoluteFill>
      <BoxAt x={960} y={470} w={1640} h={640} border={GREYB} />
      {/* C */}
      <G s={l(0, 0.02)} e={l(1, 0.02)}>
        <Head letter="C" val={903} s={l(0, 0.02)} out={l(0, 0.92)} />
        <Fd x={960} y={410} s={l(0, 0.25)}><T tex={'1806 \\div 2 = 903'} size={110} /></Fd>
        <Fd x={960} y={600} s={l(0, 0.55)}><Pill bg={RED} size={52}>ties still inside</Pill></Fd>
      </G>
      {/* B */}
      <G s={l(1, 0.02)} e={l(3, 0.02)}>
        <Head letter="B" val={777} s={l(1, 0.02)} out={l(2, 0.92)} />
        {([[[1, 1, 5], '42', 0.15], [[2, 2, 3], '210', 0.3]] as [number[], string, number][]).map(([v, n, t], i) => (
          <div key={i}>
            <Fd x={420} y={340 + i * 100} s={l(1, t)}><Cs v={v} size={60} /></Fd>
            <Fd x={640} y={340 + i * 100} s={l(1, t)}><T tex={`\\to ${n}`} size={60} /></Fd>
          </div>
        ))}
        <Fd x={530} y={540} s={l(1, 0.42)}>
          <div style={{ border: `5px dashed ${RED}`, borderRadius: 18, padding: '6px 26px', display: 'flex', alignItems: 'center', gap: 20 }}>
            <Cs v={[3, 3, 1]} size={60} /><T tex={'\\to 140'} size={60} color={RED} />
          </div>
        </Fd>
        <Fd x={530} y={640} s={l(1, 0.5)}><Txt size={46} weight={800} color={RED}>missing from the list</Txt></Fd>
        <Fd x={1290} y={340} s={l(1, 0.3)}><T tex={'42 + 210 = 252'} size={64} /></Fd>
        <Fd x={1290} y={450} s={l(1, 0.6)}><T tex={'(1806 - 252) \\div 2 = 777'} size={56} /></Fd>
        <Fd x={1290} y={580} s={l(2, 0.1)}><T tex={'140 \\div 2 = 70'} size={72} /></Fd>
        <Fd x={1290} y={690} s={l(2, 0.45)}><T tex={'777 = 707 + 70'} size={72} /></Fd>
      </G>
      {/* D */}
      <G s={l(3, 0.02)} e={l(4, 0.02)}>
        <Head letter="D" val={1414} s={l(3, 0.02)} out={l(3, 0.93)} />
        <Fd x={960} y={340} s={l(3, 0.15)}><T tex={'1806 - 392 = 1414'} size={84} /></Fd>
        <Fd x={960} y={510} s={l(3, 0.45)}>
          <div style={{ display: 'flex', width: 1300, height: 120, gap: 14 }}>
            <div style={{ flex: 1, background: ANN, borderRadius: '24px 0 0 24px', color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>Ann ahead 707</div>
            <div style={{ flex: 1, background: BEN, borderRadius: '0 24px 24px 0', color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>Ben ahead 707</div>
          </div>
        </Fd>
        <Fd x={960} y={670} s={l(3, 0.65)}><Pill bg={RED} size={50}>both halves are inside</Pill></Fd>
      </G>
      {/* E */}
      <G s={l(4, 0.02)}>
        <Head letter="E" val={1806} s={l(4, 0.02)} out={l(4, 0.93)} />
        <Fd x={960} y={410} s={l(4, 0.2)}><T tex={'2187 - 384 + 3 = 1806'} size={96} /></Fd>
        <Fd x={960} y={600} s={l(4, 0.55)}><Pill bg={RED} size={52}>no Ann &gt; Ben rule</Pill></Fd>
      </G>
    </AbsoluteFill>
  );
};

// =====================================================================================
// variant
// =====================================================================================
const Variant: SceneComponent = ({ scene }) => {
  const l = L(scene);
  return (
    <AbsoluteFill>
      <VCard m={l(0, 0.1)} />
      <Shelf dy={30} badges={false} states={[{ s: 0, L: [1, 2, 3, 4, 5, 6] }]} />
    </AbsoluteFill>
  );
};
const Try2: SceneComponent = ({ scene }) => (
  <AbsoluteFill>
    <VCard />
    <PauseCountdown scene={scene} y={560} />
  </AbsoluteFill>
);

const VariantAnswer: SceneComponent = ({ scene }) => {
  const l = L(scene);
  const f = useCurrentFrame();
  const ans = l(3, 0.87);
  return (
    <AbsoluteFill>
      <Strip y={90} glow={[[0, 0, l(1, 0)], [1, l(1, 0), l(3, 0)], [2, l(3, 0), 1e9]]} vals={[[0, l(0, 0.95), '540'], [1, l(2, 0.92), '120']]} />
      <G e={l(1, 0)}>
        <Fd x={960} y={270} s={l(0, 0.05)}><T tex={'3^6 = 729'} size={84} /></Fd>
        <Fd x={960} y={410} s={l(0, 0.35)}><T tex={'3 \\times 2^6 = 3 \\times 64 = 192'} size={84} /></Fd>
        <Fd x={960} y={550} s={l(0, 0.7)}><T tex={'729 - 192 + 3 = 540'} size={84} /></Fd>
      </G>
      <G s={l(1, 0.02)} e={l(3, 0)}>
        <Fd x={230} y={290} s={l(1, 0.05)}><Cs v={[1, 1, 4]} size={60} /></Fd>
        <Fd x={900} y={290} s={l(1, 0.1)}><T tex={'6 \\times 5 = 30'} size={72} /></Fd>
        <Fd x={230} y={470} s={l(1, 0.45)}><Cs v={[2, 2, 2]} size={60} /></Fd>
        <Fd x={900} y={470} s={l(1, 0.8)}><T tex={'15 \\times 6 = 90'} size={72} /></Fd>
        <Fd x={1560} y={440} s={l(1, 0.5)}><T tex={'6 \\times 5 \\div 2 = 15'} size={52} /></Fd>
        <Fd x={1560} y={520} s={l(1, 0.65)}><T tex={'4 \\times 3 \\div 2 = 6'} size={52} /></Fd>
        <Fd x={230} y={660} s={l(2, 0.05)}><div style={{ opacity: 0.5 }}><Cs v={[3, 3, 0]} size={60} /></div></Fd>
        <Strike cx={230} cy={660} w={250} s={l(2, 0.2)} />
        <Fd x={900} y={660} s={l(2, 0.2)}><Pill bg={CYA} size={46}>Cy gets nothing</Pill></Fd>
        <Fd x={960} y={790} s={l(2, 0.6)}><T tex={'30 + 90 = 120'} size={84} /></Fd>
      </G>
      <Fd x={960} y={330} s={l(3, 0.05)}><T tex={'540 - 120 = 420'} size={96} /></Fd>
      <Fd x={800} y={560} s={l(3, 0.45)}><T tex={'420 \\div 2 ='} size={96} /></Fd>
      {f >= ans && (
        <div style={{ position: 'absolute', left: 1280 - 130, top: 560 - 80, width: 260, height: 160, borderRadius: 30, background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 100, fontWeight: 900, transform: `scale(${pop(f, ans)})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>210</div>
      )}
      <Chime at={l(3, 1)} />
    </AbsoluteFill>
  );
};

// =====================================================================================
// recap
// =====================================================================================
const Recap: SceneComponent = ({ scene }) => {
  const l = L(scene);
  return (
    <AbsoluteFill>
      <Shelf states={[
        { s: 0, A: [1, 2, 5], B: [3, 6], C: [4, 7] },
        { s: l(0, 0.35), A: [3, 6], B: [1, 2, 5], C: [4, 7], arc: 90 },
      ]} />
      <Fd x={960} y={660} s={l(0, 0.7)}><Pill bg="#5a6178" size={56}>Ann ahead = Ben ahead</Pill></Fd>
      <Fd x={960} y={800} s={l(1, 0.1)}><T tex={'(\\text{all ways} - \\text{ties}) \\div 2'} size={84} /></Fd>
      <SignOff start={at(scene, 2, 0.1)} text="You have got this!" />
    </AbsoluteFill>
  );
};

// =====================================================================================
// thumbnail
// =====================================================================================
const MiniTray: React.FC<{ x: number; y: number; w: number; h: number; k: K; books: number[]; sc: number; nameSize: number }> = ({ x, y, w, h, k, books, sc, nameSize }) => (
  <>
    <div style={{ position: 'absolute', left: x, top: y - nameSize * 1.25, width: w, textAlign: 'center', fontSize: nameSize, fontWeight: 900, color: KC[k] }}>{KN[k]}</div>
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: 24, border: `7px solid ${KC[k]}`, background: `${KC[k]}14` }} />
    {books.map((n, i) => <Book key={n} n={n} x={x + w / 2 + (i - (books.length - 1) / 2) * 58 * sc} y={y + h - 8} sc={sc} />)}
  </>
);
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Just', <span key="a" style={{ color: RED }}>Halve It?</span>]}>
    <div style={{ position: 'relative', width: 680, height: 620 }}>
      <MiniTray x={0} y={130} w={290} h={240} k="A" books={[1, 2, 3, 4]} sc={1} nameSize={52} />
      <MiniTray x={390} y={130} w={290} h={240} k="B" books={[5, 6]} sc={1} nameSize={52} />
      <div style={{ position: 'absolute', left: 340, top: 250, transform: 'translate(-50%, -50%)', fontSize: 160, fontWeight: 900, color: C.ink }}>&gt;</div>
      <MiniTray x={190} y={470} w={300} h={140} k="C" books={[7]} sc={0.7} nameSize={42} />
    </div>
  </ThumbFrame>
);

const SCENES: Record<string, SceneComponent> = {
  intro: Intro, question: Question, asked: Asked, try1: Try1, 'sol1-plan': Sol1Plan, 'sol1-one': Sol1One, 'sol1-two': Sol1Two,
  'sol1-total': Sol1Total, 'sol2-swap': Sol2Swap, 'sol2-all': Sol2All, 'sol2-ties': Sol2Ties, 'sol2-half': Sol2Half, traps: Traps,
  variant: Variant, try2: Try2, 'variant-a': VariantAnswer, recap: Recap,
};
export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;
