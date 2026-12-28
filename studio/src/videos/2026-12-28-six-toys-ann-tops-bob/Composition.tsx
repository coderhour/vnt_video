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

export const SLUG = '2026-12-28-six-toys-ann-tops-bob';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const ANN = '#7b61ff';
const BOB = '#3c83f6';
const CYA = '#f59f0a';
const RED = C.red;
const OK = C.green;
const GREYB = '#cfd5e3';
const NAVY = '#39405a';
const TOY = '#6b8f86';
const INF = 1e9;

const L = (s: Scene) => (i: number, t = 0) => at(s, i, t);

// ---------- spoken-word timing (words.json) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
/** Scene-relative frame of a spoken phrase in line i (throws when the phrase is not there). */
const wf = (s: Scene, i: number, phrase: string, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes and strikes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- primitives ----------
const Fd: React.FC<{ x: number; y: number; s?: number; e?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, s = -99, e = INF, style, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, s, 10) * (1 - ease(f, e, 10));
  if (p < 0.003) return null;
  const rise = (1 - ease(f, s, 10)) * 16;
  return <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, calc(-50% + ${rise}px))`, opacity: p, whiteSpace: 'nowrap', ...style }}>{children}</div>;
};
const G: React.FC<{ s?: number; e?: number; to?: number; children: React.ReactNode }> = ({ s = -99, e = INF, to = 0, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, s, 10) * (1 - ease(f, e, 10) * (1 - to));
  if (p < 0.003) return null;
  return <AbsoluteFill style={{ opacity: p }}>{children}</AbsoluteFill>;
};
const T: React.FC<{ tex: string; size?: number; color?: string }> = ({ tex, size = 64, color }) => <Tex tex={tex} size={size} color={color} />;
const Txt: React.FC<{ size?: number; color?: string; weight?: number; children: React.ReactNode }> = ({ size = 52, color = C.ink, weight = 800, children }) => (
  <div style={{ fontSize: Math.max(48, size), fontWeight: weight, color, whiteSpace: 'nowrap' }}>{children}</div>
);
const Pill: React.FC<{ bg: string; size?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ bg, size = 50, style, children }) => (
  <div style={{ background: bg, color: '#fff', borderRadius: 999, padding: '8px 36px', fontSize: Math.max(48, size), fontWeight: 900, whiteSpace: 'nowrap', ...style }}>{children}</div>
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
const BoxAt: React.FC<{ x: number; y: number; w: number; h: number; border?: string; bg?: string; s?: number; e?: number; style?: React.CSSProperties; children?: React.ReactNode }> = ({ x, y, w, h, border, bg, s = -99, e = INF, style, children }) => (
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
/** Several KaTeX parts on one baseline, each fading in at its own frame (a total shows only when it is said). */
type Part = [string, number];
const Parts: React.FC<{ x: number; y: number; parts: Part[]; size?: number; color?: string; end?: number }> = ({ x, y, parts, size = 72, color = C.ink, end = INF }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', transform: 'translate(-50%, -50%)', opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          <Tex tex={`{}${t}`} size={size} color={color} />
        </span>
      ))}
    </div>
  );
};

/** A case (Ann, Bob, Cy) with coloured digits. */
const Cs: React.FC<{ v: (number | string)[]; size?: number; dim?: boolean }> = ({ v, size = 56, dim = false }) => (
  <span style={{ fontSize: Math.max(48, size), fontWeight: 900, whiteSpace: 'nowrap', opacity: dim ? 0.5 : 1 }}>
    (<span style={{ color: ANN }}>{v[0]}</span>, <span style={{ color: BOB }}>{v[1]}</span>, <span style={{ color: CYA }}>{v[2]}</span>)
  </span>
);
const CsHdr: React.FC<{ size?: number }> = ({ size = 48 }) => (
  <span style={{ fontSize: Math.max(48, size), fontWeight: 800, color: C.muted, whiteSpace: 'nowrap' }}>
    (<span style={{ color: ANN }}>Ann</span>, <span style={{ color: BOB }}>Bob</span>, <span style={{ color: CYA }}>Cy</span>)
  </span>
);

// ---------- toys, trays ----------
type K = 'A' | 'B' | 'C';
const KC: Record<K, string> = { A: ANN, B: BOB, C: CYA };
const KN: Record<K, string> = { A: 'Ann', B: 'Bob', C: 'Cy' };
type St = { s: number; A?: number[]; B?: number[]; C?: number[]; L?: number[]; arc?: number };
const GEO = {
  full: { size: 90, gap: 14, cx: { A: 360, B: 960, C: 1560 }, tw: 480, top: 330, bot: 550, hy: 285, ns: 52, bs: 64, bf: 40, loose: { cx: 960, y: 685, pitch: 114 }, nx: 95 },
  half: { size: 60, gap: 6, cx: { A: 205, B: 505, C: 805 }, tw: 280, top: 165, bot: 305, hy: 130, ns: 48, bs: 62, bf: 40, loose: { cx: 505, y: 440, pitch: 72 }, nx: 80 },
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

// one simple shape per toy: car, ball, kite, boat, drum, robot (the number is a label, never a count)
const SHAPES: Record<number, { svg: React.ReactNode; nx: number; ny: number }> = {
  1: { nx: 45, ny: 50, svg: (<><rect x={22} y={14} width={46} height={34} rx={10} /><rect x={5} y={32} width={80} height={34} rx={12} /><circle cx={26} cy={68} r={11} fill="#3d4f4a" /><circle cx={64} cy={68} r={11} fill="#3d4f4a" /></>) },
  2: { nx: 45, ny: 45, svg: (<><circle cx={45} cy={45} r={39} /><path d="M10 30 Q45 52 80 30" fill="none" stroke="#a9c4bb" strokeWidth={4} /></>) },
  3: { nx: 45, ny: 38, svg: (<><polygon points="45,3 82,36 45,72 8,36" /><path d="M45 72 Q35 80 45 84 Q55 88 45 90" fill="none" stroke="#4f7167" strokeWidth={4} /></>) },
  4: { nx: 45, ny: 66, svg: (<><rect x={43} y={4} width={5} height={40} /><polygon points="48,6 48,40 80,40" /><polygon points="5,44 85,44 70,84 20,84" /></>) },
  5: { nx: 45, ny: 55, svg: (<><rect x={9} y={24} width={72} height={58} rx={12} /><ellipse cx={45} cy={25} rx={36} ry={11} fill="#86a79d" /><path d="M24 6 L42 24 M66 6 L48 24" stroke="#4f7167" strokeWidth={5} strokeLinecap="round" /></>) },
  6: { nx: 45, ny: 48, svg: (<><rect x={17} y={17} width={56} height={62} rx={12} /><rect x={5} y={36} width={12} height={22} rx={5} /><rect x={73} y={36} width={12} height={22} rx={5} /><rect x={42} y={5} width={6} height={14} /><circle cx={45} cy={6} r={6} /></>) },
};
const Toy: React.FC<{ n: number; x: number; y: number; size: number; op?: number }> = ({ n, x, y, size, op = 1 }) => {
  const sh = SHAPES[n];
  const k = size / 90;
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, opacity: op, filter: 'drop-shadow(0 3px 5px rgba(30,40,80,0.2))' }}>
      <svg width={size} height={size} viewBox="0 0 90 90" fill={TOY} stroke="#4f7167" strokeWidth={3} strokeLinejoin="round">{sh.svg}</svg>
      <div style={{ position: 'absolute', left: sh.nx * k - 20, top: sh.ny * k - 20, width: 40, height: 40, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: Math.max(30, 36 * k), fontWeight: 900, textShadow: '0 1px 3px rgba(0,0,0,0.35)' }}>{n}</div>
    </div>
  );
};

type HlMode = 'glow' | 'red' | 'grey';
const Trays: React.FC<{
  geo?: 'full' | 'half'; dy?: number; states: St[]; trays?: boolean; badges?: boolean; s?: number; e?: number;
  hl?: Partial<Record<K, [number, number, HlMode]>>; pulse?: [number, number]; names?: boolean;
}> = ({ geo = 'full', dy = 0, states, trays = true, badges = true, s = -99, e = INF, hl = {}, pulse, names = true }) => {
  const f = useCurrentFrame();
  const g = GEO[geo];
  const op = ease(f, s, 10) * (1 - ease(f, e, 10));
  if (op < 0.003) return null;
  let idx = -1;
  states.forEach((st, i) => { if (f >= st.s) idx = i; });
  const bi = idx <= 0 ? idx : f >= states[idx].s + 14 ? idx : idx - 1;
  const cnt = (k: K) => (bi < 0 ? 0 : states[bi][k]?.length ?? 0);
  const yc = (g.top + g.bot) / 2 + dy;
  const py = g.size + g.gap;
  const xy = (o: Loc) => {
    if (o.k === 'L') return { x: g.loose.cx + (o.i - (o.len - 1) / 2) * g.loose.pitch, y: g.loose.y + dy };
    if (o.len <= 4) return { x: g.cx[o.k] + (o.i - (o.len - 1) / 2) * py, y: yc };
    const r = o.i < 3 ? 0 : 1;
    const c = r ? o.len - 3 : 3;
    return { x: g.cx[o.k] + ((r ? o.i - 3 : o.i) - (c - 1) / 2) * py, y: yc + (r - 0.5) * py };
  };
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
            {names && <Fd x={g.cx[k] - (badges ? 45 : 0)} y={g.hy + dy}><Txt size={g.ns} weight={900} color={col}>{KN[k]}</Txt></Fd>}
            {badges && (
              <div style={{ position: 'absolute', left: g.cx[k] + g.nx - g.bs / 2, top: g.hy + dy - g.bs / 2, width: g.bs, height: g.bs, borderRadius: '50%', background: col, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: g.bf + 8, fontWeight: 900, transform: `scale(${pl})` }}>{cnt(k)}</div>
            )}
          </div>
        );
      })}
      {idx >= 0 && range(6).map((j) => {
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
        return <Toy key={n} n={n} x={x} y={y} size={g.size} op={o} />;
      })}
    </AbsoluteFill>
  );
};

// ---------- the plan strip ----------
const SX3 = [790, 1100, 1410];
const STRIP = ['all ways', '− ties', '÷ 2'];
const Strip: React.FC<{ y: number; s?: number; e?: number; glow?: [number, number, number][]; vals?: [number, number, string][] }> = ({ y, s = -99, e = INF, glow = [], vals = [] }) => {
  const f = useCurrentFrame();
  const p = ease(f, s, 12) * (1 - ease(f, e, 10));
  if (p < 0.003) return null;
  const move = y > 200 ? 'translateX(-140px) scale(1.5)' : 'translateX(-60px)';
  return (
    <AbsoluteFill style={{ opacity: p, transform: move, transformOrigin: `1100px ${y}px` }}>
      {STRIP.map((t, i) => {
        const on = glow.some((g) => g[0] === i && f >= g[1] && f < g[2]);
        return (
          <div key={i}>
            <div style={{ position: 'absolute', left: SX3[i] - 120, top: y - 40, width: 240, height: 80, boxSizing: 'border-box', borderRadius: 22, border: `6px solid ${on ? ANN : GREYB}`, background: on ? C.violetSoft : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, color: C.ink, boxShadow: on ? `0 0 30px ${ANN}66` : '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${on ? 1.06 : 1})` }}>{t}</div>
            {i < 2 && <Fd x={(SX3[i] + SX3[i + 1]) / 2} y={y}><Txt size={56} weight={900} color="#8a91a0">→</Txt></Fd>}
          </div>
        );
      })}
      {vals.map(([i, vs, text]) => (
        <Fd key={i} x={SX3[i]} y={y + 66} s={vs}><Pill bg={NAVY} size={48} style={{ padding: '0px 26px' }}>{text}</Pill></Fd>
      ))}
    </AbsoluteFill>
  );
};

// ---------- the five answer choices ----------
const CH = [210, 225, 270, 294, 420];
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
            <span style={{ color: C.muted, fontSize: Math.max(48, size * 0.7), marginRight: 14 }}>{'ABCDE'[i]}</span>
            {v}
          </div>
        );
      })}
    </div>
  );
};

// ---------- the question cards ----------
const Mk: React.FC<{ on: number; col: string; children: React.ReactNode }> = ({ on, col, children }) => {
  const f = useCurrentFrame();
  return <span style={{ backgroundImage: `linear-gradient(${col}, ${col})`, backgroundSize: `${ease(f, on, 18) * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, fontWeight: 800 }}>{children}</span>;
};
const Names: React.FC = () => (
  <>
    <span style={{ color: ANN, fontWeight: 800 }}>Ann</span>, <span style={{ color: BOB, fontWeight: 800 }}>Bob</span> and <span style={{ color: CYA, fontWeight: 800 }}>Cy</span>
  </>
);
const QCard: React.FC<{ y: number; s?: number; m1?: number; m2?: number; m3?: number }> = ({ y, s = -99, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  const p = ease(f, s, 12);
  if (p < 0.003) return null;
  return (
    <div style={{ position: 'absolute', left: 120, top: y, width: 1680, boxSizing: 'border-box', opacity: p, transform: `translateY(${(1 - p) * 20}px)`, background: C.card, borderRadius: 28, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', padding: '18px 34px', fontSize: 48, fontWeight: 600, lineHeight: 1.45 }}>
      <Mk on={m1} col={C.primarySoft}>Six different toys</Mk> are given to three children, <Names />, so that each child gets{' '}
      <Mk on={m2} col={C.primarySoft}>at least one toy</Mk>. In how many ways can this be done so that{' '}
      <Mk on={m3} col={C.violetSoft}>Ann gets more toys than Bob</Mk>?
    </div>
  );
};
const VCard: React.FC<{ m?: number }> = ({ m = INF }) => (
  <div style={{ position: 'absolute', left: 120, top: 126, width: 1680, boxSizing: 'border-box', background: C.card, borderRadius: 28, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', padding: '18px 34px', fontSize: 48, fontWeight: 600, lineHeight: 1.45 }}>
    <Mk on={m} col={C.primarySoft}>Five</Mk> different toys. Each kid gets at least one. In how many ways does <span style={{ color: ANN, fontWeight: 800 }}>Ann</span> get more toys than <span style={{ color: BOB, fontWeight: 800 }}>Bob</span>?
  </div>
);

const PauseCountdown: React.FC<{ scene: Scene; y: number; scale?: number }> = ({ scene, y, scale = 0.66 }) => (
  <div style={{ position: 'absolute', inset: 0, transform: `scale(${scale})`, transformOrigin: `960px ${y}px` }}>
    <Countdown scene={scene} seconds={5} x={960} y={y} tick={TICK} />
  </div>
);

const ALL6 = [1, 2, 3, 4, 5, 6];

// =====================================================================================
// intro
// =====================================================================================
const Intro: SceneComponent = ({ scene }) => {
  return (
    <AbsoluteFill>
      <Trays states={[{ s: 0, A: [1, 5], B: [2, 6], C: [3, 4] }]} pulse={[wf(scene, 1, 'ann'), wf(scene, 1, 'tie')]} />
      <Fd x={960} y={150} s={4}><Box w={360} h={150} border={RED} bg="#fdecec"><Txt size={96} weight={900} color={RED}>270?</Txt></Box></Fd>
      <Strike cx={960} cy={150} w={320} h={60} s={wf(scene, 0, 'wrong')} />
      <Fd x={660} y={440} s={wf(scene, 1, 'ann')}><Txt size={100} weight={900} color={C.ink}>=</Txt></Fd>
      <Fd x={660} y={640} s={wf(scene, 1, 'tie', -6)}><Pill bg={RED} size={52}>tie</Pill></Fd>
    </AbsoluteFill>
  );
};

// =====================================================================================
// question
// =====================================================================================
const Question: SceneComponent = ({ scene }) => {
  const win = (i: number, f2: number) => {
    const w: [number, number][] = [
      [wf(scene, 2, 'two hundred ten'), wf(scene, 2, 'choice', -4, 1)],
      [wf(scene, 2, 'two hundred twenty five'), wf(scene, 2, 'choice', -4, 2)],
      [wf(scene, 2, 'two hundred seventy'), at(scene, 3, 0)],
      [wf(scene, 3, 'two hundred ninety four'), wf(scene, 3, 'choice', -4, 1)],
      [wf(scene, 3, 'four hundred twenty'), at(scene, 4, 0)],
    ];
    return f2 >= w[i][0] && f2 < w[i][1] ? 1 : 0;
  };
  return (
    <AbsoluteFill>
      <QCard y={126} s={4} m1={wf(scene, 0, 'six')} m2={wf(scene, 0, 'at least')} m3={wf(scene, 1, 'ann', 0)} />
      <ChoiceRow y={500} s={14} hl={win} />
      <Trays trays={false} badges={false} states={[{ s: 0, L: ALL6 }]} />
    </AbsoluteFill>
  );
};

// =====================================================================================
// asked
// =====================================================================================
const Asked: SceneComponent = ({ scene }) => {
  const l = L(scene);
  const swap = wf(scene, 0, 'which');
  return (
    <AbsoluteFill>
      <Trays e={l(1, 0.02)} states={[{ s: 0, A: [1, 2, 3], B: [4], C: [5, 6] }, { s: swap, A: [1, 2, 5], B: [4], C: [3, 6], arc: 70 }]} />
      <Fd x={960} y={680} s={swap + 28} e={l(1, 0.02)}><Pill bg="#5a6178" size={52}>a different way</Pill></Fd>
      <Fd x={960} y={230} s={l(1, 0.02)}><Txt size={120} weight={900}><span style={{ color: ANN }}>Ann</span> &gt; <span style={{ color: BOB }}>Bob</span></Txt></Fd>
      <Fd x={520} y={430} s={wf(scene, 1, 'more')}><CsHdr /></Fd>
      <Fd x={1400} y={430} s={wf(scene, 1, 'tie', -10)}><CsHdr /></Fd>
      <BoxAt x={520} y={590} w={700} h={200} border={OK} s={wf(scene, 1, 'more')}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 28 }}>
          <Cs v={[3, 1, 2]} size={84} /><Ck size={70} />
        </div>
      </BoxAt>
      <BoxAt x={1400} y={590} w={700} h={200} border={RED} s={wf(scene, 1, 'tie', -10)}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 28 }}>
          <Cs v={[2, 2, 2]} size={84} /><Xm size={70} /><Pill bg={RED} size={48}>tie</Pill>
        </div>
      </BoxAt>
    </AbsoluteFill>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <AbsoluteFill>
    <QCard y={126} />
    <ChoiceRow y={465} size={50} />
    <PauseCountdown scene={scene} y={690} scale={0.56} />
  </AbsoluteFill>
);

// =====================================================================================
// Solution 1
// =====================================================================================
const Sol1Plan: SceneComponent = ({ scene }) => {
  const l = L(scene);
  const w = (i: number, p: string, off = 0, nth = 0) => wf(scene, i, p, off, nth);
  return (
    <AbsoluteFill>
      <Trays geo="half" dy={30} hl={{ B: [w(0, 'bob'), l(1, 0), 'glow'], C: [w(2, 'four'), INF, 'red'] }} states={[
        { s: 0, L: ALL6 },
        { s: w(2, 'three'), B: [1, 2, 3], L: [4, 5, 6] },
        { s: w(2, 'four'), A: [4, 5, 6], B: [1, 2, 3] },
      ]} />
      <BoxAt x={1440} y={330} w={800} h={420} border={GREYB} s={w(0, 'cases')} />
      <Fd x={1440} y={190} s={w(0, 'cases', 10)}><CsHdr size={48} /></Fd>
      <Fd x={245} y={400} s={w(2, 'four')}><Pill bg={RED} size={48}>needs 1 more</Pill></Fd>
      <Fd x={190} y={640} s={w(1, "bob's")}><Pill bg={BOB} size={48}>1 · Bob</Pill></Fd>
      <Fd x={400} y={640} s={w(1, "bob's", 10)}><Txt size={56} weight={900} color="#8a91a0">→</Txt></Fd>
      <Fd x={600} y={640} s={w(1, "ann's")}><Pill bg={ANN} size={48}>2 · Ann</Pill></Fd>
      <Fd x={775} y={640} s={w(1, "ann's", 10)}><Txt size={56} weight={900} color="#8a91a0">→</Txt></Fd>
      <Fd x={1080} y={640} s={w(1, 'cy')}><Pill bg={CYA} size={48}>3 · Cy gets the rest</Pill></Fd>
      <Fd x={480} y={790} s={w(2, 'seven')}><T tex={'3 + 4 = 7'} size={72} /></Fd>
      <Fd x={1050} y={790} s={w(2, 'toys')}><Pill bg={RED} size={52}>only 6 toys</Pill></Fd>
      <Fd x={1440} y={300} s={w(2, 'one toy')}><Pill bg={BOB} size={54}>Bob has 1</Pill></Fd>
      <Fd x={1440} y={430} s={w(2, 'or two')}><Pill bg={BOB} size={54}>Bob has 2</Pill></Fd>
    </AbsoluteFill>
  );
};

const COLS = { case: 1110, a: 1400, w: 1690 };
const Sol1One: SceneComponent = ({ scene }) => {
  const l = L(scene);
  const w = (i: number, p: string, off = 0, nth = 0) => wf(scene, i, p, off, nth);
  const RY = (i: number) => 310 + i * 105;
  const rows: { v: number[]; a?: [string, number]; w?: [string, number]; dead?: boolean; s: number }[] = [
    { v: [2, 1, 3], a: ['10', w(2, 'ten')], w: ['6 \\times 10 = 60', w(4, 'sixty')], s: w(1, 'two') },
    { v: [3, 1, 2], a: ['10', w(3, 'ten')], w: ['6 \\times 10 = 60', w(4, 'sixty', 0, 1)], s: w(1, 'three') },
    { v: [4, 1, 1], a: ['5', w(3, 'five ways')], w: ['6 \\times 5 = 30', w(4, 'thirty')], s: w(1, 'four') },
    { v: [5, 1, 0], dead: true, s: w(1, 'all') },
  ];
  return (
    <AbsoluteFill>
      <Trays geo="half" dy={30} states={[
        { s: 0, L: ALL6 },
        { s: w(0, 'toy'), B: [3], L: [1, 2, 4, 5, 6] },
        { s: w(2, 'two of five'), A: [1, 2], B: [3], L: [4, 5, 6] },
        { s: w(3, 'three'), A: [1, 2, 4], B: [3], L: [5, 6] },
        { s: w(3, 'two toys'), A: [1, 2, 4], B: [3], C: [5, 6] },
        { s: w(3, 'four'), A: [1, 2, 4, 5], B: [3], L: [6] },
        { s: w(3, 'one toy'), A: [1, 2, 4, 5], B: [3], C: [6] },
      ]} />
      <Fd x={1430} y={130} s={w(0, 'say')}><Txt size={48} weight={900}>Bob has 1: 6 ways, 5 toys left</Txt></Fd>
      <Fd x={COLS.case} y={212} s={w(1, 'now')}><Txt size={48} weight={800} color={C.muted}>case</Txt></Fd>
      <Fd x={COLS.a} y={212} s={w(1, 'now')}><Txt size={48} weight={800} color={C.muted}>Ann&apos;s choices</Txt></Fd>
      <Fd x={COLS.w + 20} y={212} s={w(1, 'now')}><Txt size={48} weight={800} color={C.muted}>ways</Txt></Fd>
      {rows.map((r, i) => (
        <div key={i}>
          <Fd x={COLS.case} y={RY(i)} s={r.s}><div style={{ opacity: r.dead ? 0.45 : 1 }}><Cs v={r.v} size={56} /></div></Fd>
          {r.dead && <Strike cx={COLS.case} cy={RY(i)} w={270} s={w(1, 'with')} />}
          {r.a && <Fd x={COLS.a} y={RY(i)} s={r.a[1]}><T tex={r.a[0]} size={60} /></Fd>}
          {r.w && <Fd x={COLS.w} y={RY(i)} s={r.w[1]}><T tex={r.w[0]} size={52} /></Fd>}
        </div>
      ))}
      <Fd x={480} y={600} s={w(2, 'five', 0, 1)} e={w(2, 'twenty')}><T tex={'5 \\times 4'} size={72} /></Fd>
      <Fd x={480} y={600} s={w(2, 'twenty')} e={l(3, 0)}><T tex={'5 \\times 4 = 20'} size={72} /></Fd>
      <G s={w(2, 'pair')} e={l(3, 0)}>
        <Fd x={300} y={700}><Pill bg={TOY} size={48} style={{ padding: '4px 30px' }}>1, 2</Pill></Fd>
        <Fd x={480} y={700}><Txt size={60} weight={900} color="#8a91a0">=</Txt></Fd>
        <Fd x={660} y={700}><Pill bg={TOY} size={48} style={{ padding: '4px 30px' }}>2, 1</Pill></Fd>
      </G>
      <Parts x={480} y={800} size={72} end={l(3, 0)} parts={[['20 \\div 2', w(2, 'twice')], ['= 10', w(2, 'ten')]]} />
      <Parts x={480} y={620} size={72} end={w(3, 'four')} parts={[['3 \\text{ of } 5', w(3, 'three')], ['\\to 10', w(3, 'ten')]]} />
      <Fd x={480} y={730} s={w(3, 'pick')} e={w(3, 'four')}><Txt size={52} weight={800} color={C.muted}>pick the 2 left over</Txt></Fd>
      <Parts x={480} y={620} size={72} parts={[['4 \\text{ of } 5', w(3, 'four')], ['\\to 5', w(3, 'five ways')]]} />
      <Fd x={480} y={730} s={w(3, 'pick', 0, 1)}><Txt size={52} weight={800} color={C.muted}>pick the 1 left over</Txt></Fd>
    </AbsoluteFill>
  );
};

const Sol1Two: SceneComponent = ({ scene }) => {
  const l = L(scene);
  const w = (i: number, p: string, off = 0, nth = 0) => wf(scene, i, p, off, nth);
  const RY = (i: number) => 380 + i * 130;
  return (
    <AbsoluteFill>
      <Trays geo="half" dy={30} states={[
        { s: 0, L: ALL6 },
        { s: w(0, 'two'), B: [2, 5], L: [1, 3, 4, 6] },
        { s: w(1, 'three'), A: [1, 3, 4], B: [2, 5], L: [6] },
        { s: w(2, 'cy'), A: [1, 3, 4], B: [2, 5], C: [6] },
      ]} />
      <Fd x={1430} y={125} s={w(0, 'bob')}><Txt size={56} weight={900}>Bob has 2</Txt></Fd>
      <Fd x={1430} y={205} s={l(0, 0.05)} style={{ opacity: 0.55 }}><T tex={'\\text{Bob has 1: } 60,\\ 60,\\ 30'} size={56} color="#6b7385" /></Fd>
      <Fd x={1110} y={295} s={w(1, 'now')}><Txt size={48} weight={800} color={C.muted}>case</Txt></Fd>
      <Fd x={1400} y={295} s={w(1, 'now')}><Txt size={48} weight={800} color={C.muted}>Cy&apos;s pick</Txt></Fd>
      <Fd x={1700} y={295} s={w(1, 'now')}><Txt size={48} weight={800} color={C.muted}>ways</Txt></Fd>
      <Fd x={1110} y={RY(0)} s={w(1, 'three')}><Cs v={[3, 2, 1]} size={56} /></Fd>
      <Fd x={1110} y={RY(1)} s={w(1, 'all')}><div style={{ opacity: 0.45 }}><Cs v={[4, 2, 0]} size={56} /></div></Fd>
      <Strike cx={1110} cy={RY(1)} w={270} s={w(1, 'with')} />
      <Fd x={1400} y={RY(0)} s={w(2, 'four')}><T tex={'4'} size={60} /></Fd>
      <Fd x={1700} y={RY(0)} s={w(2, 'fifteen')}><T tex={'15 \\times 4 = 60'} size={52} /></Fd>
      <Parts x={480} y={600} parts={[['6 \\times 5 \\div 2', w(0, 'six')], ['= 15 \\text{ pairs}', w(0, 'fifteen')]]} size={60} />
    </AbsoluteFill>
  );
};

const Sol1Total: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, off = 0, nth = 0) => wf(scene, i, p, off, nth);
  const l = L(scene);
  const cards: { v: number[]; n: number }[] = [
    { v: [2, 1, 3], n: 60 }, { v: [3, 1, 2], n: 60 }, { v: [4, 1, 1], n: 30 }, { v: [3, 2, 1], n: 60 },
  ];
  const f = useCurrentFrame();
  const slide = ease(f, w(0, 'sixty'), 26);
  const target: Record<number, number> = { 0: 650, 1: 960, 3: 1270 };
  const ans = w(1, 'two hundred ten');
  return (
    <AbsoluteFill>
      <Fd x={960} y={170} s={l(0, 0.02)}><CsHdr size={48} /></Fd>
      {cards.map((c, i) => {
        const moves = i in target;
        const x0 = 330 + i * 420;
        const x = x0 + (moves ? (target[i] - x0) * slide : 0);
        const y = 330 + (moves ? 270 * slide : 0);
        const on = i === 2 && f >= w(1, 'thirty');
        return (
          <Fd key={i} x={x} y={y} s={l(0, 0.02 + i * 0.03)}>
            <Box w={300} h={210} border={on ? ANN : GREYB} bg={on ? C.violetSoft : C.card} style={{ flexDirection: 'column', gap: 4 }}>
              <Cs v={c.v} size={50} />
              <Txt size={88} weight={900}>{c.n}</Txt>
            </Box>
          </Fd>
        );
      })}
      <Parts x={960} y={800} parts={[['3 \\times 60', w(0, 'three', 0, 0)], ['= 180', w(0, 'one hundred eighty')]]} size={84} end={w(1, 'add')} />
      <Fd x={740} y={800} s={w(1, 'add')}><T tex={'180 + 30 ='} size={84} /></Fd>
      <Fd x={1250} y={800} s={ans}>
        <div style={{ background: OK, color: '#fff', borderRadius: 30, padding: '4px 40px', fontSize: 84, fontWeight: 900, transform: `scale(${pop(f, ans)})`, boxShadow: '0 12px 30px rgba(33,196,93,0.35)' }}>210 · A</div>
      </Fd>
      <Confetti x={1250} y={800} start={ans} seed={7} />
      <Chime at={lineEnd(scene, 1)} />
    </AbsoluteFill>
  );
};

// =====================================================================================
// Solution 2
// =====================================================================================
const PAIRS: [number[], number[]][] = [[[4, 1, 1], [1, 4, 1]], [[3, 2, 1], [2, 3, 1]], [[3, 1, 2], [1, 3, 2]], [[2, 1, 3], [1, 2, 3]]];
const Sol2Swap: SceneComponent = ({ scene }) => {
  const l = L(scene);
  const w = (i: number, p: string, off = 0, nth = 0) => wf(scene, i, p, off, nth);
  const f = useCurrentFrame();
  const t1 = w(1, 'more');
  const t2 = w(2, 'trade');
  const flip = ease(f, w(1, 'now'), 12) * (1 - ease(f, t2 + 14, 12));
  const hdr = w(2, 'one with ann');
  return (
    <AbsoluteFill>
      <Trays e={w(2, 'so')} states={[
        { s: 0, A: [1, 2, 5, 6], B: [3], C: [4] },
        { s: t1, A: [3], B: [1, 2, 5, 6], C: [4], arc: 90 },
        { s: t2, A: [1, 2, 5, 6], B: [3], C: [4], arc: 90 },
      ]} />
      <Fd x={960} y={190} s={w(0, 'ann')} e={w(2, 'so')}>
        <div style={{ position: 'relative', fontSize: 100, fontWeight: 900, whiteSpace: 'nowrap' }}>
          <div style={{ opacity: 1 - flip }}><span style={{ color: ANN }}>Ann</span> &gt; <span style={{ color: BOB }}>Bob</span></div>
          <div style={{ position: 'absolute', inset: 0, opacity: flip }}><span style={{ color: BOB }}>Bob</span> &gt; <span style={{ color: ANN }}>Ann</span></div>
        </div>
      </Fd>
      <Fd x={1560} y={640} s={w(1, "cy's")} e={t2}><Pill bg={CYA} size={48}>Cy stays put</Pill></Fd>
      <Fd x={520} y={200} s={hdr} e={l(3, 0)}><Txt size={64} weight={900} color={ANN}>Ann ahead</Txt></Fd>
      <Fd x={1400} y={200} s={w(2, 'one with bob')} e={l(3, 0)}><Txt size={64} weight={900} color={BOB}>Bob ahead</Txt></Fd>
      {PAIRS.map((p, i) => (
        <div key={i}>
          <Fd x={520} y={325 + i * 115} s={w(2, 'pair', i * 9)} e={l(3, 0)}><Cs v={p[0]} size={84} /></Fd>
          <Fd x={960} y={325 + i * 115} s={w(2, 'pair', i * 9)} e={l(3, 0)}><Txt size={80} weight={900} color="#8a91a0">⇄</Txt></Fd>
          <Fd x={1400} y={325 + i * 115} s={w(2, 'pair', i * 9)} e={l(3, 0)}><Cs v={p[1]} size={84} /></Fd>
        </div>
      ))}
      <Fd x={960} y={785} s={w(2, 'one with bob', 8)} e={l(3, 0)}><Pill bg="#5a6178" size={52}>same number of ways</Pill></Fd>
      <Trays s={l(3, 0)} e={w(4, 'so')} states={[
        { s: l(3, 0), A: [1, 5], B: [2, 6], C: [3, 4] },
        { s: w(3, 'trade'), A: [2, 6], B: [1, 5], C: [3, 4], arc: 90 },
      ]} />
      <Fd x={960} y={660} s={w(3, 'still')} e={w(4, 'so')}><Pill bg="#5a6178" size={52}>still a tie</Pill></Fd>
      <Strip y={480} s={w(4, 'plan')} glow={[[0, w(4, 'count'), w(4, 'take')], [1, w(4, 'take'), w(4, 'and')], [2, w(4, 'and'), INF]]} />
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
  const w = (i: number, p: string, off = 0, nth = 0) => wf(scene, i, p, off, nth);
  const f = useCurrentFrame();
  const offs: [K, number][] = [['A', -36], ['B', 0], ['C', 36]];
  const toBob = w(3, 'bob');
  const row = 1 - ease(f, toBob, 10);
  const cardsOn: [number, string, number][] = [[420, 'no Ann', w(2, 'sixty four')], [960, 'no Bob', w(2, 'bob')], [1500, 'no Cy', w(2, 'cy')]];
  const lit = (i: number) => (i !== 1 && f >= w(3, 'ann') && f < l(4, 0) ? 1 : 0);
  return (
    <AbsoluteFill>
      <Strip y={105} glow={[[0, 0, l(4, 0.95)]]} vals={[[0, w(4, 'five hundred forty', 20), '540']]} />
      <G e={toBob}>
        {ALL6.map((n) => {
          const x = 960 + (n - 3.5) * 140;
          const op = ease(f, l(0, 0.02 + n * 0.05), 10);
          return (
            <div key={n}>
              <Toy n={n} x={x} y={300} size={90} op={op * row} />
              {offs.map(([k, dx], j) => {
                const opA = k === 'A' ? 1 - 0.8 * ease(f, w(1, 'ann'), 12) : 1;
                return <Chev key={k} x={x + dx} y={388} col={k === 'A' && f >= w(1, 'ann') ? '#c4c9d6' : KC[k]} op={ease(f, w(0, 'each', 8 + j * 8), 10) * opA} />;
              })}
            </div>
          );
        })}
      </G>
      <Fd x={960} y={470} s={w(1, 'ann')} e={l(2, 0)}><Pill bg={ANN} size={48}>Ann gets nothing</Pill></Fd>
      <Parts x={960} y={560} size={64} end={w(1, 'ann')} parts={[['3 \\times 3 \\times 3 \\times 3 \\times 3 \\times 3', w(0, 'each')], ['= 3^6', w(0, 'three to the sixth')], ['= 729', w(0, 'seven hundred twenty nine')]]} />
      <Parts x={960} y={535} size={80} end={l(3, 0)} parts={[['2^6', w(2, 'two')], ['= 64', w(2, 'sixty four')]]} />
      {cardsOn.map(([x, t, s], i) => (
        <BoxAt key={t} x={x} y={640} w={440} h={110} border={lit(i) ? ANN : GREYB} bg={lit(i) ? C.violetSoft : C.card} s={s} e={l(4, 0)}>
          <Txt size={52} weight={900}>{t} <span style={{ color: C.muted }}>64</span></Txt>
        </BoxAt>
      ))}
      <Parts x={960} y={765} size={76} end={l(4, 0)} parts={[['3 \\times 64', w(2, 'one hundred ninety two', -20)], ['= 192', w(2, 'one hundred ninety two')]]} />
      <Trays geo="half" dy={70} s={toBob} e={l(4, 0)} states={[{ s: toBob, B: ALL6 }]} />
      <Fd x={1400} y={310} s={w(3, 'took')} e={l(4, 0)}><Pill bg={RED} size={48}>taken off twice</Pill></Fd>
      {([['Ann', ANN, 360], ['Bob', BOB, 960], ['Cy', CYA, 1560]] as [string, string, number][]).map(([n, c, x], i) => (
        <Fd key={n} x={x} y={300} s={w(4, 'any', i * 14)}><Pill bg={c} size={48}>{n} has all 6</Pill></Fd>
      ))}
      <Fd x={960} y={410} s={w(4, 'add')}><T tex={'+\\ 3'} size={84} /></Fd>
      <Fd x={830} y={560} s={w(4, 'add', 8)}><T tex={'729 - 192 + 3 ='} size={88} /></Fd>
      <Fd x={1315} y={560} s={w(4, 'five hundred forty')}><T tex={'540'} size={96} /></Fd>
    </AbsoluteFill>
  );
};

const Sol2Ties: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, off = 0, nth = 0) => wf(scene, i, p, off, nth);
  const RY = (i: number) => 320 + i * 125;
  const X = { c: 210, a: 640, b: 1190, w: 1660 };
  return (
    <AbsoluteFill>
      <Strip y={105} glow={[[1, 0, INF]]} vals={[[0, -99, '540'], [1, w(2, 'one hundred twenty', 20), '120']]} />
      <Fd x={X.c} y={245} s={w(0, 'one')}><Txt size={48} weight={800} color={C.muted}>case</Txt></Fd>
      <Fd x={X.a} y={245} s={w(0, 'one')}><Txt size={48} weight={800} color={ANN}>Ann</Txt></Fd>
      <Fd x={X.b} y={245} s={w(0, 'one')}><Txt size={48} weight={800} color={BOB}>Bob</Txt></Fd>
      <Fd x={X.w} y={245} s={w(0, 'one')}><Txt size={48} weight={800} color={C.muted}>ways</Txt></Fd>
      <Fd x={X.c} y={RY(0)} s={w(0, 'one')}><Cs v={[1, 1, 4]} size={56} /></Fd>
      <Fd x={X.a} y={RY(0)} s={w(0, 'six')}><T tex={'6'} size={60} /></Fd>
      <Fd x={X.b} y={RY(0)} s={w(0, 'five')}><T tex={'5'} size={60} /></Fd>
      <Fd x={X.w} y={RY(0)} s={w(0, 'thirty')}><T tex={'6 \\times 5 = 30'} size={56} /></Fd>
      <Fd x={X.c} y={RY(1)} s={w(1, 'two')}><Cs v={[2, 2, 2]} size={56} /></Fd>
      <Fd x={X.a} y={RY(1) - 16} s={w(1, 'fifteen')}><T tex={'15'} size={60} /></Fd>
      <Fd x={X.a} y={RY(1) + 44} s={w(1, 'fifteen')}><Txt size={48} weight={700} color={C.muted}>from before</Txt></Fd>
      <Parts x={X.b} y={RY(1)} size={52} parts={[['4 \\times 3 \\div 2', w(1, 'two of the')], ['= 6', w(1, 'six')]]} />
      <Fd x={X.w} y={RY(1)} s={w(1, 'ninety')}><T tex={'15 \\times 6 = 90'} size={52} /></Fd>
      <Fd x={X.c} y={RY(2)} s={w(2, 'three')}><div style={{ opacity: 0.5 }}><Cs v={[3, 3, 0]} size={56} /></div></Fd>
      <Strike cx={X.c} cy={RY(2)} w={250} s={w(2, 'nothing')} />
      <Fd x={X.b} y={RY(2)} s={w(2, 'cy')}><Pill bg={CYA} size={48}>Cy gets nothing</Pill></Fd>
      <Parts x={960} y={770} size={80} parts={[['30 + 90', w(2, 'we have')], ['= 120', w(2, 'one hundred twenty')]]} />
    </AbsoluteFill>
  );
};

const Sol2Half: SceneComponent = ({ scene }) => {
  const l = L(scene);
  const w = (i: number, p: string, off = 0, nth = 0) => wf(scene, i, p, off, nth);
  const f = useCurrentFrame();
  const half = w(1, 'half');
  const split = ease(f, half + 6, 20);
  return (
    <AbsoluteFill>
      <Strip y={105} glow={[[0, 0, half], [1, 0, half], [2, half, INF]]} vals={[[0, -99, '540'], [1, -99, '120']]} />
      <Parts x={960} y={270} size={96} parts={[['540 - 120', w(0, 'five hundred forty')], ['= 420', w(0, 'four hundred twenty')]]} />
      <Fd x={960} y={450} s={half - 6}>
        <div style={{ display: 'flex', width: 1200, height: 110, gap: split * 16 }}>
          <div style={{ flex: 1, background: ANN, borderRadius: split > 0.05 ? '22px 0 0 22px' : 22, color: '#fff', fontSize: 50, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{split > 0.05 ? 'Ann ahead' : '420'}</div>
          <div style={{ flex: 1, background: BOB, borderRadius: split > 0.05 ? '0 22px 22px 0' : 22, color: '#fff', fontSize: 50, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{split > 0.05 ? 'Bob ahead' : ''}</div>
        </div>
      </Fd>
      <Parts x={960} y={590} size={84} parts={[['420 \\div 2', half], ['= 210', w(1, 'two hundred ten')]]} />
      <Fd x={960} y={690} s={w(1, 'matches')}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}><Ck size={64} /><Txt size={52} weight={900} color={OK}>Solution 1: 210</Txt></div>
      </Fd>
      <Chime at={lineEnd(scene, 1)} />
      <G s={l(2, 0.03)}>
        <BoxAt x={520} y={785} w={780} h={100} border={ANN} s={w(2, 'use')}><Txt size={48} weight={900}>short list → cases</Txt></BoxAt>
        <BoxAt x={1400} y={785} w={780} h={100} border={BOB} s={w(2, 'use the')}><Txt size={48} weight={900}>same rules for two → trade</Txt></BoxAt>
      </G>
    </AbsoluteFill>
  );
};

// =====================================================================================
// traps
// =====================================================================================
const Traps: SceneComponent = ({ scene }) => {
  const l = L(scene);
  const w = (i: number, p: string, off = 0, nth = 0) => wf(scene, i, p, off, nth);
  const f = useCurrentFrame();
  const Head: React.FC<{ letter: string; val: number; s: number; out: number }> = ({ letter, val, s, out }) => (
    <>
      <Fd x={420} y={222} s={s}><Txt size={80} weight={900}><span style={{ color: C.muted }}>{letter}</span> <span style={{ textDecoration: f >= out ? 'line-through' : 'none', textDecorationColor: RED, textDecorationThickness: 8, color: f >= out ? RED : C.ink }}>{val}</span></Txt></Fd>
      {f >= out && <Fd x={640} y={222}><div style={{ transform: `scale(${pop(f, out)})` }}><Xm size={84} /></div></Fd>}
    </>
  );
  return (
    <AbsoluteFill>
      <BoxAt x={960} y={470} w={1640} h={640} border={GREYB} />
      {/* C */}
      <G s={l(0, 0.02)} e={l(1, 0.02)}>
        <Head letter="C" val={270} s={l(0, 0.02)} out={w(0, 'still')} />
        <Fd x={960} y={410} s={w(0, 'cuts')}><T tex={'540 \\div 2 = 270'} size={110} /></Fd>
        <Fd x={960} y={600} s={w(0, 'ties')}><Pill bg={RED} size={52}>ties still inside</Pill></Fd>
      </G>
      {/* B */}
      <G s={l(1, 0.02)} e={l(3, 0.02)}>
        <Head letter="B" val={225} s={l(1, 0.02)} out={w(2, 'sneak')} />
        <Fd x={420} y={340} s={w(1, 'ties')}><Cs v={[2, 2, 2]} size={60} /></Fd>
        <Fd x={660} y={340} s={w(1, 'ties')}><T tex={'\\to 90'} size={60} /></Fd>
        <Fd x={540} y={470} s={w(1, 'one toy')}>
          <div style={{ border: `5px dashed ${RED}`, borderRadius: 18, padding: '6px 26px', display: 'flex', alignItems: 'center', gap: 20 }}>
            <Cs v={[1, 1, 4]} size={60} /><span style={{ opacity: f >= w(2, 'thirty') ? 1 : 0 }}><T tex={'\\to 30'} size={60} color={RED} /></span>
          </div>
        </Fd>
        <Fd x={540} y={590} s={w(1, 'one toy')}><Txt size={48} weight={800} color={RED}>missing from the list</Txt></Fd>
        <Fd x={1290} y={340} s={w(1, 'what')}><T tex={'(540 - 90) \\div 2 = 225'} size={56} /></Fd>
        <Fd x={1290} y={500} s={w(2, 'half')}><T tex={'30 \\div 2 = 15'} size={72} /></Fd>
        <Fd x={1290} y={620} s={w(2, 'fifteen')}><T tex={'210 + 15 = 225'} size={72} /></Fd>
      </G>
      {/* D */}
      <G s={l(3, 0.02)} e={l(7, 0.02)}>
        <Head letter="D" val={294} s={l(3, 0.02)} out={w(6, 'two hundred ninety four')} />
        <G s={w(3, 'what')} e={l(4, 0)}>
          <Fd x={560} y={400}><Cs v={[4, 2, 0]} size={96} /></Fd>
          <Fd x={1200} y={400}><Pill bg={RED} size={52}>Cy gets nothing</Pill></Fd>
          <Fd x={960} y={560}><Pill bg="#5a6178" size={52}>breaks: at least one toy</Pill></Fd>
        </G>
        <G s={l(4, 0.02)} e={l(6, 0)}>
          <Parts x={960} y={300} size={72} parts={[['3^6', w(4, 'all')], ['= 729', w(4, 'seven hundred twenty nine')]]} />
          <Fd x={470} y={420} s={w(4, 'two new')}><Txt size={56} weight={900}>0 and 0</Txt></Fd>
          <Fd x={470} y={530} s={w(4, 'two new', 10)}><Txt size={56} weight={900}>3 and 3</Txt></Fd>
          <Fd x={760} y={420} s={w(4, 'two new')}><Txt size={56} weight={900} color={C.muted}>→</Txt></Fd>
          <Fd x={760} y={530} s={w(4, 'two new', 10)}><Txt size={56} weight={900} color={C.muted}>→</Txt></Fd>
          <Fd x={960} y={420} s={w(5, 'one way')}><T tex={'1'} size={72} /></Fd>
          <Fd x={1330} y={420} s={w(5, 'one way', 6)}><Txt size={48} weight={800} color={C.muted}>Cy has all 6</Txt></Fd>
          <Parts x={1100} y={530} size={60} parts={[['6 \\times 5 \\times 4 \\div 6', w(5, 'three toys')], ['= 20', w(5, 'twenty')]]} />
          <Fd x={1100} y={606} s={w(5, 'three toys', 8)}><Txt size={48} weight={800} color={C.muted}>each trio shows up 6 times</Txt></Fd>
          <Parts x={960} y={712} size={80} parts={[['1 + 120 + 20', w(5, 'that')], ['= 141', w(5, 'one hundred forty one')]]} />
        </G>
        <Parts x={960} y={400} size={96} parts={[['729 - 141', w(6, 'take')], ['= 588', w(6, 'five hundred eighty eight')]]} />
        <Parts x={960} y={580} size={96} parts={[['588 \\div 2', w(6, 'half')], ['= 294', w(6, 'two hundred ninety four')]]} />
      </G>
      {/* E */}
      <G s={l(7, 0.02)}>
        <Head letter="E" val={420} s={l(7, 0.02)} out={w(7, "bob's")} />
        <Fd x={960} y={370} s={w(7, 'takes')}><T tex={'540 - 120 = 420'} size={96} /></Fd>
        <Fd x={960} y={540} s={w(7, 'never')}>
          <div style={{ display: 'flex', width: 1300, height: 120, gap: 14 }}>
            <div style={{ flex: 1, background: ANN, borderRadius: '24px 0 0 24px', color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>Ann ahead 210</div>
            <div style={{ flex: 1, background: BOB, borderRadius: '0 24px 24px 0', color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>Bob ahead 210</div>
          </div>
        </Fd>
        <Fd x={960} y={690} s={w(7, "bob's")}><Pill bg={RED} size={50}>Bob&apos;s wins are still inside</Pill></Fd>
      </G>
    </AbsoluteFill>
  );
};

// =====================================================================================
// variant
// =====================================================================================
const Variant: SceneComponent = ({ scene }) => (
  <AbsoluteFill>
    <VCard m={wf(scene, 0, 'five')} />
    <Trays dy={55} badges={false} states={[{ s: 0, L: [1, 2, 3, 4, 5] }]} />
  </AbsoluteFill>
);
const Try2: SceneComponent = ({ scene }) => (
  <AbsoluteFill>
    <VCard />
    <Trays trays={false} badges={false} dy={-280} states={[{ s: 0, L: [1, 2, 3, 4, 5] }]} />
    <PauseCountdown scene={scene} y={650} />
  </AbsoluteFill>
);

const VariantAnswer: SceneComponent = ({ scene }) => {
  const l = L(scene);
  const w = (i: number, p: string, off = 0, nth = 0) => wf(scene, i, p, off, nth);
  const f = useCurrentFrame();
  const ans = w(3, 'fifty', 0, 2);
  const tie = w(4, 'fifty');
  return (
    <AbsoluteFill>
      <Strip y={105} glow={[[0, 0, l(1, 0)], [1, l(1, 0), l(3, 0)], [2, l(3, 0), INF]]} vals={[[0, w(0, 'one hundred fifty', 20), '150'], [1, w(2, 'fifty', 20), '50']]} />
      <G e={l(1, 0)}>
        <Parts x={960} y={270} size={84} parts={[['3^5', w(0, 'three')], ['= 243', w(0, 'two hundred forty three')]]} />
        <Parts x={960} y={410} size={84} parts={[['3 \\times 2^5', w(0, 'minus')], ['= 3 \\times 32', w(0, 'thirty two')], ['= 96', w(0, 'thirty two', 30)]]} />
        <Parts x={960} y={550} size={84} parts={[['243 - 96 + 3', w(0, 'plus')], ['= 150', w(0, 'one hundred fifty')]]} />
      </G>
      <G s={l(1, 0.02)} e={l(3, 0)}>
        <Fd x={230} y={290} s={w(1, 'one')}><Cs v={[1, 1, 3]} size={60} /></Fd>
        <Parts x={900} y={290} size={72} parts={[['5 \\times 4', w(1, 'five times four')], ['= 20', w(1, 'twenty')]]} />
        <Fd x={230} y={470} s={w(1, 'two toys')}><Cs v={[2, 2, 1]} size={60} /></Fd>
        <Parts x={900} y={470} size={72} parts={[['10', w(1, 'ten')], ['\\times 3', w(1, 'three pairs')], ['= 30', w(1, 'thirty')]]} />
        <Fd x={1560} y={410} s={w(1, 'ten')}><T tex={'5 \\times 4 \\div 2 = 10'} size={52} /></Fd>
        <Fd x={1560} y={500} s={w(1, 'three pairs')}><T tex={'3 \\times 2 \\div 2 = 3'} size={52} /></Fd>
        <Fd x={230} y={660} s={w(2, 'three')}><div style={{ opacity: 0.5 }}><Cs v={[3, 3, '?']} size={60} /></div></Fd>
        <Strike cx={230} cy={660} w={250} s={w(2, 'would')} />
        <Fd x={900} y={660} s={w(2, 'six')}><T tex={'3 + 3 = 6 > 5'} size={72} color={RED} /></Fd>
        <Parts x={960} y={790} size={84} parts={[['20 + 30', w(2, 'so')], ['= 50', w(2, 'fifty')]]} />
      </G>
      <Parts x={960} y={290} size={96} parts={[['150 - 50', w(3, 'one hundred fifty')], ['= 100', w(3, 'one hundred', 0, 1)]]} />
      <Parts x={640} y={470} size={96} parts={[['100 \\div 2 =', w(3, 'half')]]} />
      {f >= ans && (
        <div style={{ position: 'absolute', left: 1120 - 130, top: 470 - 80, width: 260, height: 160, borderRadius: 30, background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 100, fontWeight: 900, transform: `scale(${pop(f, ans)})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>50</div>
      )}
      <Chime at={lineEnd(scene, 3)} />
      <G s={tie}>
        <Fd x={960} y={660} s={tie}>
          <div style={{ display: 'flex', width: 1500, height: 110, gap: 14 }}>
            <div style={{ flex: 1, background: ANN, borderRadius: '22px 0 0 22px', color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>Ann ahead 50</div>
            <div style={{ flex: 1, background: '#8a91a0', color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>tie 50</div>
            <div style={{ flex: 1, background: BOB, borderRadius: '0 22px 22px 0', color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>Bob ahead 50</div>
          </div>
        </Fd>
        <Fd x={960} y={770} s={w(4, 'just')}><Pill bg="#5a6178" size={52}>just luck</Pill></Fd>
      </G>
    </AbsoluteFill>
  );
};

// =====================================================================================
// recap
// =====================================================================================
const Recap: SceneComponent = ({ scene }) => (
  <AbsoluteFill>
    <Trays states={[
      { s: 0, A: [1, 2, 3], B: [4], C: [5, 6] },
      { s: wf(scene, 0, 'trade'), A: [4], B: [1, 2, 3], C: [5, 6], arc: 90 },
    ]} />
    <Fd x={960} y={650} s={wf(scene, 0, 'both')}><Pill bg="#5a6178" size={56}>Ann ahead = Bob ahead</Pill></Fd>
    <Fd x={960} y={770} s={wf(scene, 1, 'take')}><T tex={'(\\text{all ways} - \\text{ties}) \\div 2'} size={84} /></Fd>
    <SignOff start={at(scene, 2, 0.1)} text="You have got this!" />
  </AbsoluteFill>
);

// =====================================================================================
// thumbnail
// =====================================================================================
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Who Gets', <span key="a" style={{ color: RED }}>More?</span>]}>
    <div style={{ position: 'relative', width: 680, height: 620 }}>
      {ALL6.map((n, i) => <Toy key={n} n={n} x={45 + i * 118} y={60} size={90} />)}
      {(['A', 'B', 'C'] as K[]).map((k, i) => (
        <div key={k}>
          <div style={{ position: 'absolute', left: i * 240, top: 190, width: 200, textAlign: 'center', fontSize: 56, fontWeight: 900, color: KC[k] }}>{KN[k]}</div>
          <div style={{ position: 'absolute', left: i * 240, top: 260, width: 200, height: 260, boxSizing: 'border-box', borderRadius: 24, border: `7px solid ${KC[k]}`, background: `${KC[k]}14` }} />
          {k !== 'C' && (
            <div style={{ position: 'absolute', left: i * 240 + 100 - 45, top: 390, width: 90, height: 90, borderRadius: '50%', background: KC[k], color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900 }}>?</div>
          )}
        </div>
      ))}
    </div>
  </ThumbFrame>
);

const SCENES: Record<string, SceneComponent> = {
  intro: Intro, question: Question, asked: Asked, try1: Try1, 'sol1-plan': Sol1Plan, 'sol1-one': Sol1One, 'sol1-two': Sol1Two,
  'sol1-total': Sol1Total, 'sol2-swap': Sol2Swap, 'sol2-all': Sol2All, 'sol2-ties': Sol2Ties, 'sol2-half': Sol2Half, traps: Traps,
  variant: Variant, try2: Try2, 'variant-a': VariantAnswer, recap: Recap,
};
export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;
