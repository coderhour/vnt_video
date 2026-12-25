import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, mulberry32, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, Explainer, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { Answer, Text } from '../../lib/ui';

export const SLUG = '2026-12-25-zero-one-cube-corners';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`);
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
const PUR = '#7b61ff';
const GRN = '#0cc281';
const RED = C.red;
const OK = C.green;
const AMB = '#f59e0b';
const TEAL = '#0891b2';
const GREY = '#9aa3ad';
const NEVER = 1e9;
const tt = (scene: Scene) => (i: number, p = 0) => at(scene, i, p);

// ---------- primitives ----------
const A: React.FC<{ s?: number; o?: number; dy?: number; z?: number; children: React.ReactNode }> = ({ s = 0, o = NEVER, dy = 16, z, children }) => {
  const f = useCurrentFrame();
  const a = ease(f, s, 12);
  const p = a * (1 - ease(f, o, 10));
  if (p < 0.01) return null;
  return <div style={{ position: 'absolute', inset: 0, zIndex: z, opacity: p, transform: `translateY(${(1 - a) * dy}px)` }}>{children}</div>;
};

/** Centred text at x (panel centre is 1410). */
const Tx: React.FC<{ x: number; y: number; w?: number; size?: number; color?: string; s?: number; o?: number; weight?: number; children: React.ReactNode }> = ({ x, y, w = 900, size = 64, color = C.ink, s = 0, o, weight = 800, children }) => (
  <A s={s} o={o}>
    <Text x={x} y={y} w={w} align="center" size={size} color={color} weight={weight} style={{ whiteSpace: 'nowrap' }}>{children}</Text>
  </A>
);
/** Left-aligned text. */
const Tl: React.FC<{ x: number; y: number; size?: number; color?: string; s?: number; o?: number; weight?: number; children: React.ReactNode }> = ({ x, y, size = 60, color = C.ink, s = 0, o, weight = 800, children }) => (
  <A s={s} o={o}>
    <Text x={x} y={y} w={900} size={size} color={color} weight={weight} style={{ whiteSpace: 'nowrap' }}>{children}</Text>
  </A>
);

const Chip: React.FC<{ cx: number; y: number; color: string; size?: number; s?: number; o?: number; children: React.ReactNode }> = ({ cx, y, color, size = 52, s = 0, o, children }) => (
  <A s={s} o={o}>
    <div style={{ position: 'absolute', left: cx, top: y, transform: 'translateX(-50%)', background: color, color: '#fff', borderRadius: 999, padding: '8px 34px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap' }}>{children}</div>
  </A>
);

const Card: React.FC<{ x: number; y: number; w: number; h: number; s?: number; o?: number; color?: string; children?: React.ReactNode }> = ({ x, y, w, h, s = 0, o, color, children }) => (
  <A s={s} o={o}>
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: C.card, borderRadius: 28, border: color ? `6px solid ${color}` : 'none', boxShadow: '0 8px 28px rgba(30,40,80,0.09)' }}>{children}</div>
  </A>
);

const Mk: React.FC<{ ok: boolean; d?: number }> = ({ ok, d = 44 }) => (
  <svg width={d} height={d} viewBox="0 0 54 54" style={{ flex: 'none' }}>
    <circle cx={27} cy={27} r={27} fill={ok ? OK : RED} />
    {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
  </svg>
);
const Icon: React.FC<{ x: number; y: number; ok: boolean; s?: number; o?: number; d?: number }> = ({ x, y, ok, s = 0, o, d = 72 }) => {
  const f = useCurrentFrame();
  const k = pop(f, s);
  return (
    <A s={s} o={o}>
      <div style={{ position: 'absolute', left: x - d / 2, top: y - d / 2, transform: `scale(${Math.min(k, 1.15)})` }}><Mk ok={ok} d={d} /></div>
    </A>
  );
};

/** A sum line: expression, then a green "even" or red "odd" tag with its tick or cross. */
const Sum: React.FC<{ x: number; y: number; expr: React.ReactNode; ok: boolean; word?: string; size?: number; s: number; o?: number; center?: boolean; neutral?: boolean }> = ({ x, y, expr, ok, word, size = 60, s, o, center, neutral }) => (
  <A s={s} o={o}>
    <div style={{ position: 'absolute', left: center ? x - 450 : x, width: center ? 900 : undefined, top: y, display: 'flex', alignItems: 'center', justifyContent: center ? 'center' : undefined, gap: 22, whiteSpace: 'nowrap', fontSize: size, fontWeight: 900 }}>
      {expr}
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10, background: neutral ? AMB : ok ? OK : RED, color: '#fff', borderRadius: 999, padding: neutral ? '2px 22px' : '2px 22px 2px 10px', fontSize: size * 0.72 }}>
        {!neutral && <Mk ok={ok} d={size * 0.62} />}{word ?? (ok ? 'even' : 'odd')}
      </span>
    </div>
  </A>
);

// ---------- the solid (cube or prism) ----------
type V = 0 | 1 | '?' | null;
type Lab = Array<[number, V]>;
const lb = (init: V, ...ch: Array<[number, V]>): Lab => [[-9999, init], ...ch];
const N8: V[] = [null, null, null, null, null, null, null, null];
/** Build 8 per-corner label timelines from stages: a stage = [frame, all 8 labels]. */
const stages = (init: V[], ...st: Array<[number, V[]]>): Lab[] => init.map((v, i) => lb(v, ...st.map(([fr, a]): [number, V] => [fr, a[i]])));
const U = (a: V[], u: Record<number, V>): V[] => a.map((v, i) => (i in u ? u[i] : v));
const fixedLabs = (a: V[]): Lab[] => a.map((v) => lb(v));
// corner id = x + 2y + 4z (x right, y back, z top). Running example: bottom FL, FR, BR, BL = 1, 0, 0, 1.
const COPY: V[] = [1, 0, 1, 0, 1, 0, 1, 0];
const FLIP: V[] = [1, 0, 1, 0, 0, 1, 0, 1];
const CHECK: V[] = [1, 0, 0, 1, 0, 1, 1, 0];
const CHECK2: V[] = [0, 1, 1, 0, 1, 0, 0, 1];
const ZERO: V[] = [0, 0, 0, 0, 0, 0, 0, 0];

const CUBE = {
  pts: Array.from({ length: 8 }, (_, id): [number, number] => [300 + 340 * (id & 1) + 170 * ((id >> 1) & 1), 760 - 130 * ((id >> 1) & 1) - 340 * (id >> 2)]),
  faces: { bottom: [0, 1, 3, 2], top: [4, 5, 7, 6], front: [0, 1, 5, 4], back: [2, 3, 7, 6], left: [0, 2, 6, 4], right: [1, 3, 7, 5] } as Record<string, number[]>,
  edges: [[0, 1], [1, 3], [3, 2], [2, 0], [4, 5], [5, 7], [7, 6], [6, 4], [0, 4], [1, 5], [3, 7], [2, 6]] as Array<[number, number]>,
  hidden: 2, half: 4, c: [555, 525] as [number, number],
};
const PRISM = {
  pts: [[300, 760], [700, 760], [560, 630], [300, 420], [700, 420], [560, 290]] as Array<[number, number]>,
  faces: { bottom: [0, 1, 2], top: [3, 4, 5], front: [0, 1, 4, 3], left: [0, 2, 5, 3], right: [1, 2, 5, 4] } as Record<string, number[]>,
  edges: [[0, 1], [1, 2], [2, 0], [3, 4], [4, 5], [5, 3], [0, 3], [1, 4], [2, 5]] as Array<[number, number]>,
  hidden: 2, half: 3, c: [500, 525] as [number, number],
};
type Shape = typeof CUBE;
const FACE_ORDER = ['bottom', 'front', 'right', 'back', 'left', 'top'];
const faceSums = (v: V[]) => FACE_ORDER.map((n) => CUBE.faces[n].reduce((a, i) => a + (v[i] as number), 0));

type Wash = { face: string; s: number; o?: number; color?: string };
type Pair = { c: number; s: number; o?: number; kind: 'match' | 'diff' | 'none' };
type Thick = { a: number; b: number; s: number; o?: number };

const valAt = (lab: Lab, f: number): [V, number] => {
  let v = lab[0][1];
  let s = -9999;
  for (let i = 1; i < lab.length; i++) {
    const [fs, x] = lab[i];
    if (f >= fs) {
      if (x !== v) s = fs;
      v = x;
    }
  }
  return [v, s];
};

const Disc: React.FC<{ x: number; y: number; v: V; k: number; ring?: string }> = ({ x, y, v, k, ring }) => (
  <g transform={`translate(${x} ${y}) scale(${k})`}>
    {ring && <circle r={54} fill="none" stroke={ring} strokeWidth={8} />}
    {v === null ? (
      <circle r={12} fill={GREY} />
    ) : (
      <>
        <circle r={40} fill={v === 1 ? PUR : '#fff'} stroke={v === 1 || v === '?' ? PUR : C.ink} strokeWidth={5} strokeDasharray={v === '?' ? '9 7' : undefined} />
        <text textAnchor="middle" dominantBaseline="central" y={3} fontSize={48} fontWeight={900} fill={v === 1 ? '#fff' : v === '?' ? PUR : C.ink}>{v}</text>
      </>
    )}
  </g>
);

const Solid: React.FC<{
  shape?: Shape; labs: Lab[]; fixed?: (f: number) => V[]; washes?: Wash[]; pairs?: Pair[]; thick?: Thick[]; ring?: (id: number, f: number) => string | undefined;
  sc?: (id: number, f: number) => number; scale?: number; cx?: number; cy?: number; s?: number; o?: number; ew?: number;
}> = ({ shape = CUBE, labs, fixed, washes = [], pairs = [], thick = [], ring, sc, scale = 1, cx, cy, s = -9999, o = NEVER, ew = 6 }) => {
  const f = useCurrentFrame();
  const vis = ease(f, s, 10) * (1 - ease(f, o, 10));
  if (vis < 0.01) return null;
  const [mx, my] = shape.c;
  const X = cx ?? mx;
  const Y = cy ?? my;
  const win = (a: { s: number; o?: number }) => ease(f, a.s, 8) * (1 - ease(f, a.o ?? NEVER, 8));
  const fx = fixed ? fixed(f) : null;
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: vis, transform: `translate(${X - mx * scale}px, ${Y - my * scale}px) scale(${scale})`, transformOrigin: '0 0' }}>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
        {washes.map((w, i) => {
          const a = win(w);
          return a > 0.01 ? <polygon key={i} points={shape.faces[w.face].map((id) => shape.pts[id].join(',')).join(' ')} fill={w.color ?? GRN} opacity={0.25 * a} /> : null;
        })}
        {shape.edges.map(([a, b], i) => (
          <line key={i} x1={shape.pts[a][0]} y1={shape.pts[a][1]} x2={shape.pts[b][0]} y2={shape.pts[b][1]} stroke={GREY} strokeWidth={ew} strokeLinecap="round" strokeDasharray={a === shape.hidden || b === shape.hidden ? `${ew * 2.2} ${ew * 2}` : undefined} />
        ))}
        {thick.map((e, i) => {
          const a = win(e);
          return a > 0.01 ? <line key={i} x1={shape.pts[e.a][0]} y1={shape.pts[e.a][1]} x2={shape.pts[e.b][0]} y2={shape.pts[e.b][1]} stroke={C.ink} strokeWidth={16} strokeLinecap="round" opacity={a} /> : null;
        })}
        {pairs.map((p, i) => {
          const a = win(p);
          if (a < 0.01) return null;
          const [px, py] = shape.pts[p.c];
          const col = p.kind === 'match' ? TEAL : p.kind === 'diff' ? AMB : GREY;
          return <rect key={i} x={px - 56} y={py - 56} width={112} height={340 + 112} rx={56} fill="none" stroke={col} strokeWidth={8} opacity={a} />;
        })}
        {shape.pts.map(([x, y], id) => {
          const [v, vs] = fx ? [fx[id], -9999] as [V, number] : valAt(labs[id], f);
          const k = (vs > -100 ? 0.55 + 0.45 * Math.min(pop(f, vs), 1.25) : 1) * (sc ? sc(id, f) : 1);
          return <Disc key={id} x={x} y={y} v={v} k={k} ring={ring?.(id, f)} />;
        })}
      </svg>
    </div>
  );
};

// ---------- question text, choices, faces ----------
const hl = (a: number): React.CSSProperties => ({ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${a * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 4px', fontWeight: a > 0 ? 900 : 700 });
const QCard: React.FC<{ x?: number; y: number; w?: number; h: number; size: number; m1?: number; m2?: number; variant?: boolean; s?: number }> = ({ x = 960, y, w = 900, h, size, m1 = NEVER, m2 = NEVER, variant, s = 2 }) => {
  const f = useCurrentFrame();
  const a = ease(f, m1, 18);
  const b = ease(f, m2, 18);
  return (
    <Card x={x} y={y} w={w} h={h} s={s}>
      <div style={{ padding: '24px 36px', fontSize: size, fontWeight: 700, lineHeight: 1.4 }}>
        {variant ? (
          <>Label each corner of a triangular prism 0 or 1. In how many labelings do <span style={hl(a)}>all 5 faces</span> have an <span style={hl(b)}>even sum</span>?</>
        ) : (
          <>Each of the <span style={hl(a)}>8 vertices</span> of a cube is labeled 0 or 1. In how many labelings does each of the <span style={hl(b)}>6 faces</span> have an <span style={hl(b)}>even sum</span> of labels?</>
        )}
      </div>
    </Card>
  );
};
const CH = ['2', '4', '8', '16', '32'];
const Chips: React.FC<{ x: number; y: number; start: (i: number) => number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 16 }}>
      {CH.map((c, i) => (
        <div key={i} style={{ ...fadeUp(f, start(i), 10), width: 164, boxSizing: 'border-box', background: C.card, borderRadius: 22, padding: '10px 0', fontSize: 54, fontWeight: 900, textAlign: 'center', boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}>
          <span style={{ color: C.muted, fontSize: 36, marginRight: 10 }}>{'ABCDE'[i]}</span>
          {c}
        </div>
      ))}
    </div>
  );
};

/** Flat 2×2 face with four discs (TL, TR, BR, BL). */
const Face4: React.FC<{ cx: number; cy: number; v: V[]; s: number; o?: number }> = ({ cx, cy, v, s, o }) => {
  const d = 90;
  const p: Array<[number, number]> = [[-d, -d], [d, -d], [d, d], [-d, d]];
  return (
    <A s={s} o={o}>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        <rect x={cx - d} y={cy - d} width={2 * d} height={2 * d} fill={GRN} opacity={0.25} stroke={GREY} strokeWidth={6} />
        {p.map(([dx, dy], i) => <Disc key={i} x={cx + dx} y={cy + dy} v={v[i]} k={1} />)}
      </svg>
    </A>
  );
};

/** The "number of 1s" table. */
const Table: React.FC<{ s: number; rows: Array<{ txt: string; col: string; s: number } | null>; rowS?: (i: number) => number }> = ({ s, rows, rowS }) => {
  const f = useCurrentFrame();
  return (
    <A s={s}>
      <Text x={1260} y={290} w={300} align="center" size={44} color={C.muted}>number of 1s</Text>
      <Text x={1630} y={290} w={200} align="center" size={44} color={C.muted}>ways</Text>
      {['0', '2', '4', '6', '8'].map((n, i) => {
        const r = rows[i];
        const y = 350 + i * 82;
        const show = ease(f, rowS ? rowS(i) : s, 10);
        return (
          <div key={n} style={{ opacity: show }}>
            <Text x={1260} y={y} w={300} align="center" size={60} weight={900}>{n}</Text>
            <div style={{ position: 'absolute', left: 1630 - 80, top: y + 4, width: 160, height: 66, borderRadius: 16, background: C.card, border: `4px solid ${r && f >= r.s ? r.col : '#d5dae6'}`, boxSizing: 'border-box' }} />
            <Text x={1630} y={y} w={160} align="center" size={60} weight={900} color={r && f >= r.s ? r.col : C.muted}>{r && f >= r.s ? r.txt : '?'}</Text>
          </div>
        );
      })}
    </A>
  );
};

// ============================== intro ==============================
const TOG = (() => {
  const r = mulberry32(11);
  return Array.from({ length: 200 }, () => Math.floor(r() * 8));
})();
const flick = (f: number): V[] => {
  const v = [1, 0, 0, 1, 0, 1, 1, 0];
  const k = Math.floor(f / 7);
  for (let j = 0; j <= k; j++) v[TOG[j]] ^= 1;
  if (Object.values(CUBE.faces).every((fc) => fc.reduce((a, i) => a + v[i], 0) % 2 === 0)) v[0] ^= 1; // never a valid labeling
  return v as V[];
};
const Intro: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const washes = FACE_ORDER.map((face, i) => ({ face, s: 4 + i * 30, o: 4 + i * 30 + 26 }));
  return (
    <>
      <Solid labs={fixedLabs(N8)} fixed={flick} washes={washes} s={-9999} />
      <Tx x={1410} y={330} size={130} color={GRN} s={t(0, 0.08)} o={t(1, 0)}>even?</Tx>
      <Card x={1010} y={110} w={800} h={210} s={t(1, 0.05)}>
        <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 140, fontWeight: 900 }}>20</div>
      </Card>
      <Chip cx={1410} y={360} color={AMB} size={64} s={t(1, 0.4)}>bigger?</Chip>
      <Card x={1010} y={500} w={800} h={210} s={t(1, 0.7)}>
        <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 66, fontWeight: 900, whiteSpace: 'nowrap' }}>number of ways = <span style={{ color: PUR, marginLeft: 16 }}>?</span></div>
      </Card>
    </>
  );
};

// ============================== question ==============================
const Question: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const faces = FACE_ORDER.map((face, i) => ({ face, s: t(1, 0.04 + i * 0.15), o: t(1, 0.04 + i * 0.15) + 22 }));
  return (
    <>
      <Solid
        labs={fixedLabs(N8)} washes={faces}
        ring={(id, f) => (f >= t(0, 0.5) && f < t(1, 0) ? PUR : undefined)}
        sc={(id, f) => (f >= t(0, 0.5) && f < t(1, 0) ? 1 + 0.35 * Math.max(0, Math.sin((f - t(0, 0.5)) / 6 - id * 0.3)) : 1)}
      />
      <QCard y={110} h={360} size={48} m1={t(0, 0.5)} m2={t(1, 0.4)} />
      <Chips x={968} y={540} start={(i) => (i < 3 ? t(2, 0.08 + i * 0.3) : t(3, 0.1 + (i - 3) * 0.4))} />
      <Chip cx={1410} y={720} color={PUR} size={50} s={t(4, 0.1)}>Hi, I'm Vantee.</Chip>
    </>
  );
};

// ============================== asked ==============================
const Asked: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const L1 = t(1, 0);
  const L2 = t(2, 0);
  const A4 = (id: number, v: V, s: number): Lab => lb(null, [s, v]);
  const labs: Lab[] = N8.map((_, id) => (id === 0 ? A4(id, 1, t(0, 0.5)) : id === 1 ? A4(id, 1, t(0, 0.58)) : id === 5 ? A4(id, 0, t(0, 0.66)) : id === 4 ? A4(id, 1, t(0, 0.74)) : lb(null)));
  const one = (k: number): Lab[] => N8.map((_, id) => lb(id === k ? 1 : 0));
  return (
    <>
      <Solid labs={labs} washes={[{ face: 'front', s: t(0, 0.3) }]} o={L1} />
      <Tx x={1410} y={150} size={88} s={t(0, 0.1)} o={L1}>vertex = corner</Tx>
      <Sum x={1410} y={420} center expr={<>1 + 1 + 0 + 1 = 3</>} ok={false} word="odd" size={64} s={t(0, 0.82)} o={L1} />
      {[0, 1, 2].map((i) => (
        <Face4 key={i} cx={[400, 960, 1520][i]} cy={290} v={[[0, 0, 0, 0], [1, 0, 1, 0], [1, 1, 1, 1]][i] as V[]} s={t(1, 0.1 + i * 0.22)} o={L2} />
      ))}
      {['0 + 0 + 0 + 0 = 0', '1 + 0 + 1 + 0 = 2', '1 + 1 + 1 + 1 = 4'].map((e, i) => (
        <Tx key={i} x={[400, 960, 1520][i]} y={470} w={540} size={50} s={t(1, 0.2 + i * 0.22)} o={L2}>{e}</Tx>
      ))}
      {[0, 1, 2].map((i) => <Icon key={i} x={[400, 960, 1520][i]} y={610} ok s={t(1, 0.3 + i * 0.22)} o={L2} />)}
      <Chip cx={960} y={690} color={OK} size={64} s={t(1, 0.78)} o={L2}>0 is even</Chip>
      <Solid labs={one(0)} scale={0.55} cx={480} cy={360} s={L2} />
      <Solid labs={one(1)} scale={0.55} cx={1440} cy={360} s={t(2, 0.35)} />
      <Tx x={960} y={290} w={300} size={110} color={C.muted} s={t(2, 0.35)}>≠</Tx>
      <Tx x={960} y={600} size={64} s={t(2, 0.4)}>different labelings</Tx>
      <Tx x={960} y={700} w={1500} size={42} color={C.muted} s={t(2, 0.6)} weight={700}>these two break the rule; they only show "different"</Tx>
    </>
  );
};

// ============================== pause cards ==============================
const Try1: SceneComponent = ({ scene }) => (
  <>
    <Solid labs={fixedLabs(N8)} />
    <QCard y={105} h={215} size={40} s={-30} />
    <Countdown scene={scene} seconds={5} x={1410} y={585} tick={TICK} />
  </>
);
const Try2: SceneComponent = ({ scene }) => (
  <>
    <Solid shape={PRISM} labs={fixedLabs([null, null, null, null, null, null])} />
    <QCard y={105} h={215} size={40} variant s={-30} />
    <Countdown scene={scene} seconds={5} x={1410} y={585} tick={TICK} />
  </>
);

// ============================== sol1-bottom ==============================
const Bottom: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const f = useCurrentFrame();
  const L1 = t(1, 0);
  const labs: Lab[] = N8.map((_, id) => (id === 0 ? lb(null, [t(2, 0.22), 1]) : id === 1 ? lb(null, [t(2, 0.3), 0]) : id === 3 ? lb(null, [t(2, 0.38), 0]) : id === 2 ? lb(null, [t(2, 0.85), 1]) : lb(null)));
  const ring = (id: number, f: number) => {
    if (f < L1) {
      const s0 = t(0, 0.12 + id * 0.09);
      return f >= s0 && f < s0 + 18 ? TEAL : undefined;
    }
    if ([0, 1, 3].includes(id) && f >= t(1, 0.2) && f < t(2, 0.8)) return GRN;
    if (id === 2 && f >= t(2, 0.85)) return AMB;
    return undefined;
  };
  return (
    <>
      <Solid labs={labs} ring={ring} washes={[{ face: 'bottom', s: t(2, 0.5), o: t(2, 0.85), color: RED }, { face: 'bottom', s: t(2, 0.9) }]} />
      <A s={t(0, 0.1)} o={L1}>
        <Text x={980} y={170} w={900} size={64} weight={900} style={{ whiteSpace: 'nowrap' }}>
          {Array.from({ length: 8 }, (_, i) => (
            <span key={i} style={{ opacity: ease(f, t(0, 0.12 + i * 0.09), 6) }}>{i ? ' × ' : ''}<span style={{ color: PUR }}>2</span></span>
          ))}
        </Text>
        <Text x={980} y={270} w={900} size={104} weight={900} style={{ whiteSpace: 'nowrap' }}>= <span style={{ color: PUR }}>256</span></Text>
      </A>
      <Chip cx={1100} y={150} color={GRN} size={50} s={t(1, 0.2)}>free</Chip>
      <Tl x={1240} y={146} size={62} s={t(1, 0.3)}>2 × 2 × 2</Tl>
      <Sum x={980} y={300} expr={<>1 + 0 + 0 = 1</>} ok={false} s={t(2, 0.5)} o={t(2, 0.85)} />
      <Sum x={980} y={300} expr={<>1 + 0 + 0 + 1 = 2</>} ok s={t(2, 0.9)} />
      <Chip cx={1160} y={400} color={AMB} size={50} s={t(2, 0.87)}>last corner: forced</Chip>
      <Tx x={1410} y={520} size={60} s={t(3, 0.1)}>3 free, 1 forced</Tx>
      <Tx x={1410} y={620} size={90} s={t(3, 0.6)}>2 × 2 × 2 = <span style={{ color: OK }}>8</span> ways</Tx>
    </>
  );
};

// ============================== sol1-side ==============================
const Side: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const L3 = t(3, 0);
  const bot: V[] = [1, 0, 1, 0, null, null, null, null];
  const labs: Lab[] = N8.map((_, id) =>
    id < 4 ? lb(bot[id]) : id === 4 ? lb('?', [t(1, 0.1), 1], [t(3, 0.05), 0]) : id === 5 ? lb(null, [t(2, 0.45), 0], [t(3, 0.05), null], [t(3, 0.6), 1]) : lb(null),
  );
  const pairs: Pair[] = [
    { c: 4, s: t(0, 0.5), o: t(1, 0.1), kind: 'none' },
    { c: 4, s: t(1, 0.1), o: t(3, 0.05), kind: 'match' },
    { c: 4, s: t(3, 0.05), kind: 'diff' },
    { c: 5, s: t(2, 0.3), o: t(3, 0.05), kind: 'match' },
    { c: 5, s: t(3, 0.55), kind: 'diff' },
  ];
  return (
    <>
      <Solid labs={labs} pairs={pairs} washes={[{ face: 'front', s: t(2, 0.1), o: L3 }, { face: 'front', s: t(3, 0.88) }]} ring={(id, f) => (id === 4 && f >= t(0, 0.2) && f < t(1, 0.1) ? GRN : undefined)} />
      <A s={t(0, 0.25)} o={t(1, 0.1)}>
        <div style={{ position: 'absolute', left: 90, top: 395, background: GRN, color: '#fff', borderRadius: 999, padding: '4px 24px', fontSize: 44, fontWeight: 900 }}>free</div>
      </A>
      <Tx x={1410} y={140} size={64} s={t(0, 0.6)} o={t(1, 0.1)}>match or different?</Tx>
      <Chip cx={1410} y={140} color={TEAL} s={t(1, 0.15)} o={L3}>match</Chip>
      <Tx x={1410} y={250} size={58} s={t(1, 0.4)} o={L3}>0 + 0 = 0 or 1 + 1 = 2</Tx>
      <Sum x={1410} y={340} center expr={null} ok word="always even" size={50} s={t(1, 0.75)} o={L3} />
      <Sum x={1410} y={470} center expr={<>2 + 0 = 2</>} ok s={t(2, 0.7)} o={L3} />
      <Tx x={1410} y={560} size={46} color={C.muted} s={t(2, 0.35)} o={L3} weight={700}>pair 1: 1 + 1 = 2 · pair 2: 0 + 0 = 0</Tx>
      <Chip cx={1410} y={140} color={AMB} s={t(3, 0.1)}>different</Chip>
      <Sum x={1410} y={250} center expr={<>0 + 1 = 1</>} ok={false} neutral s={t(3, 0.25)} />
      <Sum x={1410} y={340} center expr={<>0 + 1 = 1</>} ok={false} neutral s={t(3, 0.72)} />
      <Sum x={1410} y={470} center expr={<>front: 1 + 1 = 2</>} ok s={t(3, 0.9)} />
    </>
  );
};

// ============================== sol1-around ==============================
const Around: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const L1 = t(1, 0);
  const L2 = t(2, 0);
  const diff = stages([1, 0, 1, 0, 0, 1, null, null], [t(0, 0.3), [1, 0, 1, 0, 0, 1, null, 1]], [t(0, 0.65), [1, 0, 1, 0, 0, 1, 0, 1]]);
  const match = stages([1, 0, 1, 0, 1, 0, null, null], [t(0, 0.4), [1, 0, 1, 0, 1, 0, null, 0]], [t(0, 0.75), [1, 0, 1, 0, 1, 0, 1, 0]]);
  const pairs: Pair[] = [
    { c: 4, s: -9999, kind: 'diff' }, { c: 5, s: -9999, kind: 'diff' },
    { c: 7, s: t(0, 0.25), kind: 'diff' }, { c: 6, s: t(0, 0.6), kind: 'diff' },
  ];
  const walk = [4, 5, 7, 6];
  const ring = (id: number, f: number) => {
    const j = walk.indexOf(id);
    if (j < 0) return undefined;
    const s0 = t(1, 0.1 + j * 0.2);
    return f >= s0 && f < s0 + 28 ? (j === 0 ? GRN : AMB) : undefined;
  };
  return (
    <>
      <Solid labs={diff} o={L2} pairs={pairs} ring={ring} washes={[{ face: 'right', s: t(0, 0.12), o: t(0, 0.45) }, { face: 'back', s: t(0, 0.5), o: L1 }]} />
      <Solid labs={match} o={L2} scale={0.62} cx={1410} cy={410} pairs={[4, 5, 7, 6].map((c, i): Pair => ({ c, s: i < 2 ? -9999 : t(0, i === 2 ? 0.4 : 0.75), kind: 'match' }))} />
      <Tx x={555} y={140} w={600} size={56} color={AMB} s={t(0, 0.1)} o={L2}>different</Tx>
      <Tx x={1410} y={140} w={600} size={56} color={TEAL} s={t(0, 0.1)} o={L2}>match</Tx>
      <A s={t(1, 0.3)} o={L2}>
        <Text x={1410} y={690} w={900} align="center" size={50} weight={900} style={{ whiteSpace: 'nowrap' }}>
          <span style={{ color: GRN }}>free</span> → <span style={{ color: AMB }}>forced</span> → <span style={{ color: AMB }}>forced</span> → <span style={{ color: AMB }}>forced</span>
        </Text>
      </A>
      <Solid labs={fixedLabs(COPY)} s={L2} scale={0.72} cx={480} cy={520} pairs={[4, 5, 6, 7].map((c): Pair => ({ c, s: t(2, 0.35), kind: 'match' }))} />
      <Solid labs={fixedLabs(FLIP)} s={L2} scale={0.72} cx={1440} cy={520} pairs={[4, 5, 6, 7].map((c): Pair => ({ c, s: t(2, 0.7), kind: 'diff' }))} />
      <Chip cx={480} y={140} color={TEAL} size={72} s={t(2, 0.3)}>copy</Chip>
      <Chip cx={1440} y={140} color={AMB} size={72} s={t(2, 0.65)}>flip</Chip>
      <Tx x={480} y={745} w={800} size={46} s={t(2, 0.4)}>bottom 1 0 0 1 · top 1 0 0 1</Tx>
      <Tx x={1440} y={745} w={800} size={46} s={t(2, 0.75)}>bottom 1 0 0 1 · top 0 1 1 0</Tx>
    </>
  );
};

// ============================== sol1-check ==============================
const Check: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const L1 = t(1, 0);
  const L2 = t(2, 0);
  const L3 = t(3, 0);
  const labs: Lab[] = N8.map((_, id) => lb(COPY[id], [t(1, 0.55), FLIP[id]], [L2, COPY[id]], [t(3, 0.1), FLIP[id]]));
  const f = useCurrentFrame();
  const names = ['bottom', 'front', 'right', 'back', 'left', 'top'];
  const doneAt = (i: number) => (i < 4 ? -999 : i === 4 ? t(1, 0.9) : t(3, 0.85));
  return (
    <>
      <Solid
        labs={labs}
        washes={[{ face: 'left', s: t(1, 0.05), o: L2 }, { face: 'top', s: t(2, 0.1), o: L3 }, { face: 'top', s: t(3, 0.15) }]}
        pairs={[
          { c: 4, s: t(1, 0.15), o: t(1, 0.55), kind: 'match' }, { c: 6, s: t(1, 0.15), o: t(1, 0.55), kind: 'match' },
          { c: 4, s: t(1, 0.55), o: L2, kind: 'diff' }, { c: 6, s: t(1, 0.55), o: L2, kind: 'diff' },
        ]}
      />
      {names.map((n, i) => {
        const d = f >= doneAt(i);
        const y = 90 + i * 74;
        return (
          <A key={n} s={t(0, 0.05 + i * 0.1)}>
            <div style={{ position: 'absolute', left: 980, top: y, display: 'flex', alignItems: 'center', gap: 20, fontSize: 50, fontWeight: 900, whiteSpace: 'nowrap', color: d ? C.ink : C.muted }}>
              {d ? <Mk ok d={46} /> : <div style={{ width: 46, height: 46, borderRadius: 23, border: `5px dashed ${GREY}`, boxSizing: 'border-box' }} />}
              {n}
              {!d && <span style={{ fontSize: 40, fontWeight: 700 }}>· not used yet</span>}
            </div>
          </A>
        );
      })}
      <Tl x={980} y={580} size={58} color={TEAL} s={t(1, 0.3)} o={L2}>copy: 2 + 2 = 4</Tl>
      <Tl x={980} y={665} size={58} color={AMB} s={t(1, 0.7)} o={L2}>flip: 1 + 1 = 2</Tl>
      <Tl x={980} y={580} size={58} s={t(2, 0.25)} o={L3}>bottom: 1 + 0 + 0 + 1 = 2</Tl>
      <Tl x={980} y={665} size={58} color={TEAL} s={t(2, 0.6)} o={L3}>copy top: 2 = same</Tl>
      <Tl x={980} y={580} size={58} s={t(3, 0.2)}>bottom has 2 ones</Tl>
      <Tl x={980} y={665} size={58} color={AMB} s={t(3, 0.55)}>flip top: 4 − 2 = 2 ones</Tl>
    </>
  );
};

// ============================== sol1-total ==============================
const Total1: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const f = useCurrentFrame();
  return (
    <>
      <Solid labs={fixedLabs(COPY)} />
      <Tx x={1410} y={150} size={150} s={t(0, 0.2)} o={t(1, 0)}>8 × 2</Tx>
      <Tx x={1410} y={150} size={150} s={t(1, 0.02)}>8 × 2 = <span style={{ color: OK, opacity: ease(f, t(1, 0.15), 8) }}>16</span></Tx>
      <Tx x={1410} y={340} size={46} color={C.muted} s={t(0, 0.4)} weight={700}>8 for the bottom × 2 for the top</Tx>
      <Chip cx={1410} y={450} color={GRN} size={60} s={t(1, 0.72)}>Choice D</Chip>
      <Answer x={1410} y={680} value="16" start={t(1, 1)} chime={CHIME} />
    </>
  );
};

// ============================== sol2-sort ==============================
const Sort: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const labs: Lab[] = N8.map(() => lb(null, [t(2, 0.05), 0], [t(2, 0.45), 1]));
  return (
    <>
      <Solid labs={labs} washes={[{ face: 'bottom', s: t(1, 0.1), o: t(1, 0.4) }, { face: 'top', s: t(1, 0.4), o: t(2, 0) }]} />
      <Tx x={1410} y={100} size={62} s={t(0, 0.1)}>sort by the number of 1s</Tx>
      <Tx x={1410} y={195} size={56} color={OK} s={t(1, 0.45)}>even + even = even</Tx>
      <Table
        s={t(1, 0.6)} rowS={(i) => t(1, 0.62 + i * 0.07)}
        rows={[{ txt: '1', col: OK, s: t(2, 0.3) }, null, null, null, { txt: '1', col: OK, s: t(2, 0.8) }]}
      />
    </>
  );
};

// ============================== sol2-two ==============================
const Two: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const L1 = t(1, 0);
  const L2 = t(2, 0);
  const a: V[] = [1, 1, 0, 0, 0, 0, 0, 0];
  const b = U(a, { 1: 0, 5: 1 });
  const c = U(b, { 5: 0, 7: 1 });
  const six: V[] = [0, 0, 1, 1, 1, 1, 1, 1];
  const labs = stages(ZERO, [t(0, 0.1), a], [t(0, 0.4), b], [t(0, 0.7), c], [L2 + 4, six]);
  return (
    <>
      <Solid
        labs={labs}
        washes={[
          { face: 'right', s: t(0, 0.12), o: t(0, 0.38), color: RED }, { face: 'right', s: t(0, 0.42), o: t(0, 0.68), color: RED },
          { face: 'right', s: t(0, 0.72), o: L2, color: RED }, { face: 'right', s: t(2, 0.15), color: RED },
        ]}
      />
      <Tx x={1410} y={100} size={62} s={t(0, 0.05)} o={L2}>exactly two 1s</Tx>
      <Tx x={1410} y={100} size={62} s={L2 + 4}>six 1s, two 0s</Tx>
      <Sum x={1410} y={200} center expr={<>sum 1</>} ok={false} s={t(1, 0.2)} o={L2} />
      <Sum x={1410} y={200} center expr={<>0 + 1 + 1 + 1 = 3</>} ok={false} size={54} s={t(2, 0.5)} />
      <Table
        s={-9999}
        rows={[{ txt: '1', col: OK, s: -9999 }, { txt: '0', col: RED, s: t(1, 0.55) }, null, { txt: '0', col: RED, s: t(2, 0.75) }, { txt: '1', col: OK, s: -9999 }]}
      />
      <Tx x={1260} y={760} w={500} size={40} color={C.muted} s={t(1, 0.55)} weight={700}>two 1s never works</Tx>
    </>
  );
};

// ============================== sol2-four ==============================
const MINI = 0.4;
const miniLabs = (ones: number[]) => fixedLabs(Array.from({ length: 8 }, (_, i): V => (ones.includes(i) ? 1 : 0)));
const FULLS = Object.values(CUBE.faces);
const OPPS = CUBE.edges.filter(([a, b]) => a < 7 - b).map(([a, b]) => [a, b, 7 - b, 7 - a]);
const Strip: React.FC<{ sets: number[][]; s: number; o?: number }> = ({ sets, s, o }) => (
  <>
    {sets.map((ones, i) => (
      <Solid key={i} labs={miniLabs(ones)} scale={MINI} cx={1090 + (i % 3) * 300} cy={i < 3 ? 300 : 540} s={s + i * 5} o={o} />
    ))}
  </>
);
const Four: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const S1: V[] = [1, '?', 1, '?', '?', '?', '?', '?'];
  const S2 = U(S1, { 1: 0, 3: 0 });
  const S3 = U(S2, { 4: 0, 6: 0 });
  const S4 = U(S3, { 5: 1, 7: 1 });
  const labs = stages(COPY, [t(1, 0.05), S1], [t(2, 0.25), S2], [t(2, 0.6), S3], [t(3, 0.3), S4], [t(4, 0.1), CHECK], [t(4, 0.5), CHECK2]);
  const L5 = t(5, 0);
  const cases: Array<[V[], string]> = [[COPY, 'a full face'], [FLIP, 'opposite edges'], [CHECK, 'checkerboard']];
  return (
    <>
      <Solid
        labs={labs} o={L5}
        washes={[{ face: 'bottom', s: t(2, 0.1), o: t(2, 0.4) }, { face: 'left', s: t(2, 0.4), o: t(3, 0) }]}
        thick={[{ a: 0, b: 2, s: t(1, 0.2), o: t(4, 0) }, { a: 5, b: 7, s: t(3, 0.5), o: t(4, 0) }]}
      />
      <Tx x={1410} y={100} size={56} color={PUR} s={t(0, 0.1)} o={t(1, 0)}>Case 1: a full face</Tx>
      <Tx x={1410} y={100} size={56} color={PUR} s={t(1, 0.1)} o={t(4, 0)}>Case 2: two 1s share an edge</Tx>
      <Tx x={1410} y={100} size={56} color={PUR} s={t(4, 0.05)} o={L5}>Case 3: no two 1s are neighbors</Tx>
      <Strip sets={FULLS} s={t(0, 0.3)} o={t(1, 0)} />
      <Tx x={1410} y={680} size={110} color={OK} s={t(0, 0.85)} o={t(1, 0)}>6</Tx>
      <Tl x={980} y={230} size={54} s={t(2, 0.28)} o={t(3, 0)}>bottom: 1 + 1 + 0 + 0 = 2</Tl>
      <Tl x={980} y={320} size={54} s={t(2, 0.65)} o={t(3, 0)}>left: 1 + 1 + 0 + 0 = 2</Tl>
      <Strip sets={OPPS} s={t(3, 0.55)} o={t(4, 0)} />
      <Tx x={1410} y={680} size={110} color={OK} s={t(3, 0.9)} o={t(4, 0)}>6</Tx>
      <Strip sets={[[0, 3, 5, 6], [1, 2, 4, 7]]} s={t(4, 0.4)} o={L5} />
      <Tx x={1410} y={680} size={110} color={OK} s={t(4, 0.85)} o={L5}>2</Tx>
      {cases.map(([v, name], i) => {
        const x = [380, 960, 1540][i];
        return (
          <div key={name}>
            <Solid labs={fixedLabs(v)} scale={0.55} cx={x} cy={355} s={L5 + i * 6} />
            <Tx x={x} y={125} w={500} size={48} color={C.muted} s={L5 + i * 6}>{name}</Tx>
            <A s={t(5, 0.3 + i * 0.12)}>
              {faceSums(v).map((n, j) => (
                <div key={j} style={{ position: 'absolute', left: x - 208 + j * 70, top: 575, width: 64, height: 70, boxSizing: 'border-box', borderRadius: 14, border: `4px solid ${OK}`, background: C.card, fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{n}</div>
              ))}
            </A>
          </div>
        );
      })}
      <Tx x={960} y={685} w={1500} size={42} color={C.muted} s={t(5, 0.3)} weight={700}>face sums: bottom · front · right · back · left · top</Tx>
    </>
  );
};

// ============================== sol2-total ==============================
const Total2: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const parts: Array<[string, string, string]> = [['1', 'no 1s', PUR], ['1', 'eight 1s', PUR], ['6', 'a full face', GRN], ['6', 'opposite edges', GRN], ['2', 'checkerboard', AMB]];
  return (
    <>
      {parts.map(([n, name, col], i) => (
        <div key={i}>
          <Tx x={230 + i * 300} y={170} w={280} size={130} color={col} s={t(0, 0.1 + i * 0.14)}>{n}</Tx>
          <Tx x={230 + i * 300} y={330} w={290} size={38} color={C.muted} s={t(0, 0.15 + i * 0.14)} weight={700}>{name}</Tx>
          {i < 4 && <Tx x={380 + i * 300} y={170} w={60} size={110} color={C.muted} s={t(0, 0.15 + i * 0.14)}>+</Tx>}
        </div>
      ))}
      <Tx x={960} y={440} size={130} s={t(0, 0.86)}>= <span style={{ color: OK }}>16</span></Tx>
      <Sequence from={t(0, 1)} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
      <Card x={160} y={640} w={760} h={120} s={t(1, 0.3)} color={PUR}>
        <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 46, fontWeight: 900, whiteSpace: 'nowrap' }}>Speed: copy or flip</div>
      </Card>
      <Card x={1000} y={640} w={760} h={120} s={t(1, 0.6)} color={GRN}>
        <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 40, fontWeight: 900, whiteSpace: 'nowrap' }}>See the patterns: count the 1s</div>
      </Card>
    </>
  );
};

// ============================== traps ==============================
const Trap: React.FC<{ x: number; y: number; head: string; s: number; children: React.ReactNode }> = ({ x, y, head, s, children }) => (
  <Card x={x} y={y} w={880} h={340} s={s} color={RED}>
    <div style={{ position: 'absolute', left: 26, top: 14, fontSize: 60, fontWeight: 900, color: RED }}>{head}</div>
    {children}
  </Card>
);
const Struck: React.FC<{ children: string }> = ({ children }) => (
  <span style={{ position: 'relative', textDecoration: 'line-through', color: RED }}>
    2<span style={{ position: 'absolute', top: '100%', left: '50%', transform: 'translateX(-50%)', fontSize: 36, textDecoration: 'none' }}>{children}</span>
  </span>
);
const Traps: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const abs = (x: number, y: number, size: number, color: string, txt: React.ReactNode, w = 820): React.ReactNode => (
    <div style={{ position: 'absolute', left: x, top: y, width: w, fontSize: size, fontWeight: 900, color, whiteSpace: 'nowrap' }}>{txt}</div>
  );
  return (
    <>
      <Trap x={50} y={120} head="A · 2" s={t(0, 0.05)}>
        {abs(30, 120, 58, C.ink, <>all 0s + all 1s = <span style={{ color: RED }}>2</span></>)}
        {abs(30, 210, 46, C.muted, 'only 2 labelings counted')}
      </Trap>
      <Trap x={990} y={120} head="B · 4" s={t(1, 0.05)}>
        <A s={t(1, 0.1)} o={t(2, 0)}>{abs(30, 110, 50, C.ink, <>256 ÷ 2 ÷ 2 ÷ 2 ÷ 2 ÷ 2 ÷ 2 = <span style={{ color: RED }}>4</span></>)}</A>
        <A s={t(2, 0.1)}>
          {abs(30, 110, 50, C.muted, <>256 ÷ 2 ÷ 2 ÷ 2 ÷ 2 ÷ <Struck>left</Struck> ÷ <Struck>top</Struck></>)}
        </A>
        <A s={t(2, 0.7)}>{abs(30, 230, 54, C.ink, <>256 ÷ 2 ÷ 2 ÷ 2 ÷ 2 = <span style={{ color: OK }}>16</span></>)}</A>
      </Trap>
      <Trap x={50} y={490} head="C · 8" s={t(3, 0.05)}>
        {abs(30, 120, 58, C.ink, <>bottom only: <span style={{ color: RED }}>8</span></>)}
        <A s={t(3, 0.6)}>{abs(30, 215, 54, OK, '× 2 for the top')}</A>
      </Trap>
      <Trap x={990} y={490} head="E · 32" s={t(4, 0.05)}>
        {abs(30, 100, 58, C.ink, <>8 × 2 × 2 = <span style={{ color: RED }}>32</span></>)}
        <A s={t(4, 0.3)}>
          {abs(30, 180, 46, C.ink, <>1st top corner: free, × 2</>)}
          {abs(30, 240, 46, RED, <>2nd top corner: forced, not free</>)}
        </A>
      </Trap>
    </>
  );
};

// ============================== variant ==============================
const Variant: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const faces = ['front', 'left', 'right', 'bottom', 'top'].map((face, i) => ({ face, s: t(1, 0.08 + i * 0.17), o: t(1, 0.08 + i * 0.17) + 24 }));
  return (
    <>
      <Solid
        shape={PRISM} labs={fixedLabs([null, null, null, null, null, null])} washes={faces}
        ring={(id, f) => (f >= t(0, 0.45) && f < t(1, 0) ? PUR : undefined)}
        sc={(id, f) => (f >= t(0, 0.45) && f < t(1, 0) ? 1 + 0.35 * Math.max(0, Math.sin((f - t(0, 0.45)) / 6 - id * 0.4)) : 1)}
      />
      <QCard y={110} h={250} size={48} variant m1={t(1, 0.1)} m2={t(1, 0.5)} s={t(0, 0.1)} />
      <Chip cx={1410} y={440} color={PUR} size={52} s={t(0, 0.5)}>6 corners: 3 + 3</Chip>
      <Chip cx={1410} y={550} color={GRN} size={52} s={t(1, 0.1)}>5 faces</Chip>
    </>
  );
};

// ============================== variant-sol ==============================
const Tri: React.FC<{ x: number; y: number; v: V[]; s: number; o?: number }> = ({ x, y, v, s, o }) => {
  const p: Array<[number, number]> = [[40, 150], [250, 150], [145, 40]];
  return (
    <A s={s} o={o}>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        <polygon points={p.map(([a, b]) => `${x + a},${y + b}`).join(' ')} fill={GRN} opacity={0.2} stroke={GREY} strokeWidth={6} />
        {p.map(([a, b], i) => <Disc key={i} x={x + a} y={y + b} v={v[i]} k={1} />)}
      </svg>
    </A>
  );
};
const VSol: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const L1 = t(1, 0);
  const L4 = t(4, 0);
  const copy: V[] = [1, 1, 0, 1, 1, 0];
  const flip: V[] = [1, 1, 0, 0, 0, 1];
  const labs0 = fixedLabs([null, null, null, null, null, null]);
  const sides = ['front', 'left', 'right'].map((face, i) => ({ face, s: t(1, 0.4 + i * 0.14), o: t(1, 0.4 + i * 0.14) + 22 }));
  const tris: V[][] = [[0, 0, 0], [1, 1, 0], [1, 0, 1], [0, 1, 1]];
  return (
    <>
      <Solid shape={PRISM} labs={labs0} o={L1} ring={(id, f) => (id < 2 ? (f >= t(0, 0.25) ? GRN : undefined) : id === 2 ? (f >= t(0, 0.4) ? AMB : undefined) : undefined)} />
      {tris.map((v, i) => <Tri key={i} x={[980, 1400][i % 2]} y={[110, 380][i >> 1]} v={v} s={t(0, 0.35 + i * 0.1)} o={L1} />)}
      <Tx x={1410} y={640} size={96} s={t(0, 0.8)} o={L1}><span style={{ color: OK }}>4</span> ways</Tx>
      <Solid shape={PRISM} labs={fixedLabs(copy)} s={L1} o={L4} scale={0.7} cx={540} cy={470} washes={[...sides, { face: 'top', s: t(2, 0.2), o: L4 }]} />
      <Solid shape={PRISM} labs={fixedLabs(flip)} s={L1} o={L4} scale={0.7} cx={1380} cy={470} washes={[...sides, { face: 'top', s: t(3, 0.2), o: L4, color: RED }]} />
      <Chip cx={540} y={120} color={TEAL} size={64} s={t(1, 0.2)} o={L4}>copy</Chip>
      <Chip cx={1380} y={120} color={AMB} size={64} s={t(1, 0.3)} o={L4}>flip</Chip>
      <Sum x={540} y={690} center expr={<>top: 2</>} ok s={t(2, 0.35)} o={L4} size={52} />
      <Sum x={1380} y={690} center expr={<>top: 3 − 2 = 1</>} ok={false} s={t(3, 0.4)} o={L4} size={52} />
      <Tx x={960} y={230} size={150} s={t(4, 0.35)}>4 × 1 = <span style={{ color: OK }}>4</span></Tx>
      <Tx x={960} y={430} w={1400} size={50} color={C.muted} s={t(4, 0.5)} weight={700}>4 bottoms × 1 top (the copy)</Tx>
      <Answer x={960} y={650} value="4" start={t(4, 1)} chime={CHIME} />
    </>
  );
};

// ============================== recap ==============================
const Recap: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  return (
    <>
      <Card x={210} y={125} w={1500} h={175} s={t(0, 0.1)}>
        <div style={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontSize: 54, fontWeight: 900, whiteSpace: 'nowrap', lineHeight: 1.3 }}>
          <div>let each rule force one label</div>
          <div style={{ color: GRN }}>then check the rules you haven't used yet</div>
        </div>
      </Card>
      <Solid labs={fixedLabs(COPY)} scale={0.62} cx={480} cy={500} s={t(1, 0.05)} washes={[{ face: 'left', s: t(1, 0.3) }, { face: 'top', s: t(1, 0.45) }]} />
      <Solid shape={PRISM} labs={fixedLabs([1, 1, 0, 0, 0, 1])} scale={0.62} cx={1440} cy={500} s={t(1, 0.05)} washes={[{ face: 'top', s: t(1, 0.6), color: RED }]} />
      <Sum x={480} y={700} center expr={<>left + top: already even</>} ok word="" size={46} s={t(1, 0.4)} />
      <Sum x={1440} y={700} center expr={<>top: no flips</>} ok={false} word="" size={46} s={t(1, 0.65)} />
      <SignOff start={t(2, 0.1)} text="Keep exploring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-bottom': Bottom,
  'sol1-side': Side,
  'sol1-around': Around,
  'sol1-check': Check,
  'sol1-total': Total1,
  'sol2-sort': Sort,
  'sol2-two': Two,
  'sol2-four': Four,
  'sol2-total': Total2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null);

// ============================== thumbnail ==============================
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['More Than', <span key="a" style={{ color: RED }}>20?</span>]}>
    <div style={{ position: 'relative', width: 600, height: 560 }}>
      <Solid labs={fixedLabs([1, 0, 1, 0, '?', '?', '?', '?'])} washes={[{ face: 'front', s: -9999 }]} scale={1} cx={300} cy={280} ew={10} />
    </div>
  </ThumbFrame>
);
