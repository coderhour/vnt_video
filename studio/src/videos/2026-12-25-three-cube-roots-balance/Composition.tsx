import { Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Mark, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-25-three-cube-roots-balance';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const G = '#0cc281'; // u = cube root of x+2
const V = '#7b61ff'; // v = cube root of x-2
const W = '#f59e0b'; // w = cube root of 5x
const GR = '#9aa1b0';
const RED = C.red;
const INK = C.ink;

const col = (c: string, s: string) => T`\textcolor{${c}}{${s}}`;
const RU = T`\sqrt[3]{x+2}`;
const RV = T`\sqrt[3]{x-2}`;
const RW = T`\sqrt[3]{5x}`;
const EQ = `${col(G, RU)}+${col(V, RV)}=${col(W, RW)}`;
const EQ2 = `${col(G, T`\sqrt[3]{x+5}`)}+${col(V, T`\sqrt[3]{x-5}`)}=${col(W, T`\sqrt[3]{2x}`)}`;

const mix = (a: string, b: string, t: number) => {
  const p = (h: string, i: number) => parseInt(h.slice(1 + 2 * i, 3 + 2 * i), 16);
  return '#' + [0, 1, 2].map((i) => Math.round(p(a, i) + (p(b, i) - p(a, i)) * t).toString(16).padStart(2, '0')).join('');
};

// ---------- small helpers ----------
const fu = (f: number, start: number, mult = 1): React.CSSProperties => {
  const o = fadeUp(f, start);
  return { ...o, opacity: (o.opacity as number) * mult };
};
const At: React.FC<{ x: number; y: number; tex: string; size: number; color?: string; style?: React.CSSProperties }> = ({ x, y, tex, size, color, style }) => (
  <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...style }}>
    <Tex tex={tex} size={size} color={color} />
  </div>
);
const Mid: React.FC<{ cx: number; y: number; tex: string; size: number; color?: string; style?: React.CSSProperties }> = ({ cx, y, tex, size, color, style }) => (
  <div style={{ position: 'absolute', left: cx - 900, width: 1800, top: y, display: 'flex', justifyContent: 'center', whiteSpace: 'nowrap', ...style }}>
    <Tex tex={tex} size={size} color={color} />
  </div>
);
const Lab: React.FC<{ cx: number; y: number; w?: number; size?: number; color?: string; weight?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ cx, y, w = 700, size = 52, color = INK, weight = 900, style, children }) => (
  <Text x={cx} y={y} w={w} size={size} weight={weight} color={color} align="center" style={style}>{children}</Text>
);
const CPill: React.FC<{ y: number; color: string; style?: React.CSSProperties; children: React.ReactNode }> = ({ y, color, style, children }) => (
  <div style={{ position: 'absolute', left: 0, right: 0, top: y, display: 'flex', justifyContent: 'center', ...style }}>
    <div style={{ background: color, color: '#fff', borderRadius: 999, padding: '10px 34px', fontSize: 44, fontWeight: 900, whiteSpace: 'nowrap' }}>{children}</div>
  </div>
);
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
const Badge: React.FC<{ x: number; y: number; start: number; children: React.ReactNode; w?: number; fs?: number }> = ({ x, y, start, children, w = 240, fs = 110 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = pop(f, start, fps);
  return (
    <>
      <Chime start={start} />
      {p > 0 && (
        <div style={{ position: 'absolute', left: x - w / 2, top: y - 120, width: w, height: 240, borderRadius: 120, background: C.green, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: fs, fontWeight: 900, transform: `scale(${p})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)', whiteSpace: 'nowrap' }}>{children}</div>
      )}
    </>
  );
};
const Tag: React.FC<{ x: number; y: number; color?: string; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, color = C.violet, style, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '6px 26px', fontSize: 40, fontWeight: 900, whiteSpace: 'nowrap', ...style }}>{children}</div>
);

const Pinned: React.FC<{ tex?: string; o?: number }> = ({ tex = EQ, o = 1 }) => (
  <Mid cx={960} y={108} tex={tex} size={54} style={{ opacity: o }} />
);

/** Number line: 0 at x = 960, 200 px per unit, integer ticks -4..4. */
const NL: React.FC<{ y: number; o?: number; labels?: boolean }> = ({ y, o = 1, labels = true }) => (
  <g opacity={o}>
    <line x1={140} y1={y} x2={1780} y2={y} stroke={INK} strokeWidth={6} strokeLinecap="round" />
    {[-4, -3, -2, -1, 0, 1, 2, 3, 4].map((k) => (
      <g key={k}>
        <line x1={960 + 200 * k} y1={y - 14} x2={960 + 200 * k} y2={y + 14} stroke={INK} strokeWidth={5} />
        {labels && (
          <text x={960 + 200 * k} y={y + 56} fontFamily={NUNITO} fontWeight={800} fontSize={44} fill={INK} textAnchor="middle">{k < 0 ? `\u2212${-k}` : k}</text>
        )}
      </g>
    ))}
  </g>
);

// ---------- the seesaw ----------
type Blk = { dx: number; h?: number; tex?: string; w?: number; bh?: number; fs?: number; c?: string; o?: number; s?: number };

/** Fulcrum tip at (cx, cy); beam half-length H; tilt in degrees (+ = right end down, the bigger side goes DOWN). */
const Seesaw: React.FC<{ cx: number; cy: number; H?: number; tilt: number; blocks: Blk[]; o?: number; tri?: number }> = ({ cx, cy, H = 480, tilt, blocks, o = 1, tri = 120 }) => {
  const th = (tilt * Math.PI) / 180;
  const sn = Math.sin(th);
  const cs = Math.cos(th);
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: o }}>
      <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080 }}>
        <path d={`M ${cx} ${cy + 4} L ${cx - tri * 0.62} ${cy + tri} L ${cx + tri * 0.62} ${cy + tri} Z`} fill={GR} stroke={GR} strokeWidth={10} strokeLinejoin="round" />
        <rect x={cx - tri * 1.1} y={cy + tri - 4} width={tri * 2.2} height={16} rx={8} fill={INK} opacity={0.75} />
        <line x1={cx - H * cs} y1={cy - H * sn} x2={cx + H * cs} y2={cy + H * sn} stroke={INK} strokeWidth={18} strokeLinecap="round" />
        <circle cx={cx} cy={cy} r={16} fill={C.card} stroke={INK} strokeWidth={8} />
      </svg>
      {blocks.map((b, i) => {
        const w = b.w ?? 230;
        const bh = b.bh ?? 96;
        const h = b.h ?? bh / 2 + 14;
        const px = cx + b.dx * cs + h * sn;
        const py = cy + b.dx * sn - h * cs;
        const c = b.c ?? GR;
        return (
          <div key={i} style={{ position: 'absolute', left: px - w / 2, top: py - bh / 2, width: w, height: bh, border: `${Math.max(6, bh / 14)}px solid ${c}`, borderRadius: bh / 4, background: C.card, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: b.o ?? 1, transform: `scale(${b.s ?? 1})`, boxShadow: '0 6px 20px rgba(30,40,80,0.10)', whiteSpace: 'nowrap' }}>
            {b.tex && <Tex tex={b.tex} size={b.fs ?? 52} color={INK} />}
          </div>
        );
      })}
    </div>
  );
};

/** Blocks for the big seesaw: two left roots, one right root. */
const bigBlocks = (colored: number, pl = 1, pr = 1): Blk[] => [
  { dx: -370, tex: RU, c: mix(GR, G, colored), s: pl },
  { dx: -115, tex: RV, c: mix(GR, V, colored), s: pl },
  { dx: 330, tex: RW, c: mix(GR, W, colored), s: pr },
];
const smallBlocks = (l1: string, l2: string, r: string, o = 1): Blk[] => [
  { dx: -215, tex: l1, w: 150, bh: 90, fs: 48, c: G, o },
  { dx: -55, tex: l2, w: 150, bh: 90, fs: 48, c: V, o },
  { dx: 190, tex: r, w: 170, bh: 90, fs: 48, c: W, o },
];

const pulse = (f: number, s: number, d = 14) => 1 + 0.14 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - s) / d)));

// ---------- cards ----------
const Legend: React.FC<{ f: number; starts: number[]; flip?: number }> = ({ f, starts, flip }) => {
  const items: [string, string][] = [[T`u^3=x+2`, G], [T`v^3=x-2`, V], [T`w^3=5x`, W], [T`u+v=w`, INK]];
  return (
    <>
      {items.map(([t, c], i) => {
        if (starts[i] == null) return null;
        const fl = flip != null ? ease(f, flip + i * 4, 18) : 0;
        return (
          <div key={i} style={{ position: 'absolute', left: 1380, top: 200 + i * 100, width: 440, height: 92, border: `7px solid ${c}`, borderRadius: 22, background: C.card, display: 'flex', alignItems: 'center', justifyContent: 'center', ...fadeUp(f, starts[i]), transform: `translateY(${(1 - ease(f, starts[i], 14)) * 24}px) rotateX(${fl * 360}deg)`, boxShadow: '0 6px 20px rgba(30,40,80,0.08)' }}>
            <Tex tex={t} size={54} color={c} />
          </div>
        );
      })}
    </>
  );
};

/** A candidate-answer card: grey with "?" until tested, green with a tick once it ties. */
const NumCard: React.FC<{ x: number; y: number; w?: number; h?: number; tex: string; ok?: number; q?: boolean; o?: number; size?: number }> = ({ x, y, w = 340, h = 150, tex, ok = 0, q = true, o = 1, size = 84 }) => {
  const c = mix(GR, C.green, ok);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, border: `8px solid ${c}`, borderRadius: 28, background: ok > 0.5 ? 'rgba(33,196,93,0.12)' : C.card, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: o, boxShadow: '0 8px 24px rgba(30,40,80,0.08)' }}>
      <Tex tex={tex} size={size} color={ok > 0.5 ? INK : '#6b7280'} />
      {q && ok < 0.5 && <div style={{ position: 'absolute', right: 14, top: 2, fontSize: 56, fontWeight: 900, color: GR }}>?</div>}
      {ok > 0.5 && <div style={{ position: 'absolute', right: -18, top: -26, width: 58, height: 58, borderRadius: 29, background: C.green, color: '#fff', fontSize: 40, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${ok})` }}>{'\u2713'}</div>}
    </div>
  );
};

const ChoiceRow: React.FC<{ x: number; y: number; f: number; start: (i: number) => number; hi?: number; dim?: number[]; dimO?: number; size?: number }> = ({ x, y, f, start, hi, dim = [], dimO = 0, size = 48 }) => (
  <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, whiteSpace: 'nowrap' }}>
    {['4', '5', '8', '10', '20'].map((v, i) => {
      const lit = hi === i;
      return (
        <div key={i} style={{ ...fadeUp(f, start(i), 10), opacity: ease(f, start(i), 10) * (dim.includes(i) ? 1 - 0.75 * dimO : 1), background: lit ? 'rgba(33,196,93,0.18)' : C.card, border: lit ? `6px solid ${C.green}` : '6px solid transparent', borderRadius: 18, padding: '10px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
          <span style={{ color: C.muted, fontSize: 34, marginRight: 12 }}>{'ABCDE'[i]}</span>
          {v}
        </div>
      );
    })}
  </div>
);

// ---------- the question card ----------
const QCard: React.FC<{ eqColors?: [string, string, string]; mark1?: number; mark2?: number; y?: number; x?: number; w?: number; eqSize?: number; variant?: boolean; ts?: number }> = ({ eqColors = [INK, INK, INK], mark1 = 1e9, mark2 = 1e9, y = 130, x = 960, w = 1800, eqSize = 76, variant, ts = 52 }) => {
  const tex = variant
    ? `${col(eqColors[0], T`\sqrt[3]{x+5}`)}+${col(eqColors[1], T`\sqrt[3]{x-5}`)}=${col(eqColors[2], T`\sqrt[3]{2x}`)}`
    : `${col(eqColors[0], RU)}+${col(eqColors[1], RV)}=${col(eqColors[2], RW)}`;
  return (
    <>
      <Text x={x} y={y} w={w} size={ts} weight={700} align="center">
        {variant ? (
          <>Sum of the squares of all real <span>x</span>?</>
        ) : (
          <>What is the <Mark on={mark1}>sum of the squares</Mark> of <Mark on={mark2}>all real numbers</Mark> x with</>
        )}
      </Text>
      <Mid cx={x} y={y + 105} tex={tex} size={eqSize} />
    </>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const a = l(1, 0);
  const d = scene.lines[1].frames;
  // level -> left down -> right down -> level
  const k = (t: number) => a + Math.round(d * t);
  const tilt = -8 * ease(f, k(0.1), 12) + 16 * ease(f, k(0.38), 14) - 8 * ease(f, k(0.72), 14);
  const pl = pulse(f, l(0, 0.05), 24);
  const pr = pulse(f, l(0, 0.5), 24);
  return (
    <>
      <Seesaw cx={960} cy={640} tilt={tilt} blocks={bigBlocks(0, pl, pr)} />
      <div style={{ position: 'absolute', left: 760, width: 400, top: 300, textAlign: 'center', fontSize: 190, fontWeight: 900, color: C.violet, lineHeight: 1 }}>?</div>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const c = (t: number, to: string) => mix(INK, to, ease(f, l(0, t), 12));
  return (
    <>
      <QCard eqColors={[c(0.05, G), c(0.38, V), c(0.7, W)]} mark1={l(1, 0.4)} mark2={l(1, 0.7)} y={150} />
      <ChoiceRow x={560} y={470} f={f} start={(i) => l(2, 0.12 + i * 0.17)} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const step = (x: number, w: number, t: string, st: number) => (
    <div style={{ position: 'absolute', left: x, top: 215, width: w, background: C.card, border: `6px solid ${C.violet}`, borderRadius: 22, padding: '10px 0', textAlign: 'center', fontSize: 48, fontWeight: 800, whiteSpace: 'nowrap', ...fu(f, st) }}>{t}</div>
  );
  const arrow = (x: number, st: number) => <div style={{ position: 'absolute', left: x, top: 222, fontSize: 56, fontWeight: 900, color: C.violet, opacity: ease(f, st, 8) }}>{'\u2192'}</div>;
  const nl = ease(f, l(1, 0.05), 14);
  return (
    <>
      <Pinned />
      {step(100, 640, 'find every x that ties', l(0, 0.05))}
      {arrow(760, l(0, 0.3))}
      {step(830, 400, 'square each', l(0, 0.4))}
      {arrow(1250, l(0, 0.6))}
      {step(1320, 260, 'add', l(0, 0.7))}
      <Stage>
        <NL y={500} o={nl} />
        <g opacity={nl}>
          <line x1={990} y1={430} x2={1700} y2={430} stroke={G} strokeWidth={14} strokeLinecap="round" />
          <path d="M 1730 430 L 1690 405 L 1690 455 Z" fill={G} />
          <line x1={930} y1={430} x2={220} y2={430} stroke={V} strokeWidth={14} strokeLinecap="round" />
          <path d="M 190 430 L 230 405 L 230 455 Z" fill={V} />
        </g>
      </Stage>
      <Lab cx={1330} y={350} w={600} size={44} color={G} style={{ opacity: nl }}>x can be positive</Lab>
      <Lab cx={590} y={350} w={600} size={44} color={V} style={{ opacity: nl }}>or negative</Lab>
      <div style={{ position: 'absolute', left: 500, top: 600, width: 920, height: 220, background: C.card, border: `6px solid ${C.line}`, borderRadius: 26, ...fu(f, l(1, 0.5)) }} />
      <Mid cx={960} y={612} tex={T`(-2)^3=(-2)(-2)(-2)=-8`} size={54} style={fu(f, l(1, 0.5))} />
      <Mid cx={960} y={715} tex={T`\sqrt[3]{-8}=-2`} size={62} color={C.violet} style={fu(f, l(1, 0.8))} />
    </>
  );
};

const makePause = (variant: boolean) => {
  const P: SceneComponent = ({ scene }) => {
    const f = useCurrentFrame();
    return (
      <>
        <QCard x={700} w={1300} y={130} ts={44} eqSize={64} variant={variant} eqColors={[G, V, W]} mark1={0} mark2={0} />
        {!variant && <ChoiceRow x={140} y={420} f={f} start={() => 0} />}
        <Countdown scene={scene} seconds={5} x={1640} y={470} tick={TICK} />
      </>
    );
  };
  return P;
};
const Try1 = makePause(false);
const Try2 = makePause(true);

// ---------- solution 1 ----------
const Name: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  // letters drop under the pinned roots
  const drop = (cx: number, c: string, s: string, st: number) => {
    const p = ease(f, st, 14);
    return (
      <div style={{ position: 'absolute', left: cx - 40, width: 80, top: 160 + (1 - p) * -60, textAlign: 'center', fontSize: 64, fontWeight: 900, color: c, opacity: p }}>{s}</div>
    );
  };
  return (
    <>
      <Pinned />
      {drop(715, G, 'u', l(0, 0.1))}
      {drop(998, V, 'v', l(0, 0.22))}
      {drop(1247, W, 'w', l(0, 0.34))}
      <Mid cx={620} y={330} tex={`${col(G, 'u')}+${col(V, 'v')}=${col(W, 'w')}`} size={110} style={fu(f, l(0, 0.6))} />
      <Legend f={f} starts={[l(1, 0.35), l(1, 0.55), l(1, 0.8)]} />
    </>
  );
};

/** A row whose `(u+v)` slot is measured, so the w that flies in lands on it. */
const SlotRow: React.FC<{ x: number; y: number; f: number; fly0: number; fly1: number; size: number }> = ({ x, y, f, fly0, fly1, size }) => {
  const ref = useRef<HTMLSpanElement>(null);
  const [off, setOff] = useState<[number, number]>([520, 40]);
  const measure = () => {
    const e = ref.current;
    if (e && (Math.abs(e.offsetLeft - off[0]) > 1 || Math.abs(e.offsetWidth - off[1]) > 1)) setOff([e.offsetLeft, e.offsetWidth]);
  };
  useLayoutEffect(measure);
  useEffect(() => {
    document.fonts.ready.then(measure);
    const t = setTimeout(measure, 300);
    return () => clearTimeout(t);
  });
  const p = ease(f, fly0, fly1 - fly0);
  const glow = ease(f, fly0 - 14, 10);
  const sx = x + off[0] + off[1] / 2;
  const fx = 1600 + (sx - 1600) * p;
  const fy = 490 + (y + size * 0.55 - 490) * p - Math.sin(Math.PI * p) * 80;
  return (
    <>
      <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center' }}>
        <Tex tex={T`u^3+v^3+3uv`} size={size} />
        <span ref={ref} style={{ display: 'inline-block', background: `rgba(245,158,11,${0.38 * glow})`, borderRadius: 14, padding: '0 6px', opacity: 1 - (p >= 1 ? 1 : 0) }}>
          <Tex tex={T`(u+v)`} size={size} />
        </span>
      </div>
      {p > 0 && <div style={{ position: 'absolute', left: fx - 30, top: fy - 10, fontSize: size * 1.1, fontWeight: 900, color: W, opacity: p < 1 ? 1 : 0, lineHeight: 1 }}>w</div>}
      {p >= 1 && <div style={{ position: 'absolute', left: x + off[0] + 4, top: y + 2, fontSize: size * 1.0, fontWeight: 900, color: W, fontStyle: 'italic', lineHeight: 1.3 }}>w</div>}
    </>
  );
};

const Cube: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const fade12 = 1 - ease(f, l(2, 0.1), 12);
  return (
    <>
      <Pinned />
      <Legend f={f} starts={[-100, -100, -100, l(0, 0)]} />
      <At x={100} y={200} tex={T`(u+v)^3=w^3`} size={64} style={fu(f, l(0, 0.2))} />
      <div style={{ position: 'absolute', left: 92, top: 196, width: 340, height: 86, borderRadius: 16, background: `rgba(245,158,11,${0.25 * ease(f, l(0, 0.4), 10)})`, zIndex: -1 }} />
      <At x={100} y={280} tex={T`(u+v)^2=u^2+2uv+v^2`} size={56} style={fu(f, l(1, 0.05), fade12 * (1 - ease(f, l(1, 0.3), 8)))} />
      <At x={100} y={300} tex={T`(u^2+2uv+v^2)(u+v)`} size={56} style={fu(f, l(1, 0.35), fade12)} />
      <At x={100} y={410} tex={T`u^3+3u^2v+3uv^2+v^3`} size={60} style={fu(f, l(1, 0.65))} />
      <At x={100} y={500} tex={T`3u^2v+3uv^2=3uv(u+v)`} size={58} style={fu(f, l(2, 0.35))} />
      <div style={{ opacity: ease(f, l(2, 0.7), 10) }}>
        <SlotRow x={100} y={585} f={f} fly0={l(3, 0.3)} fly1={l(3, 0.6)} size={62} />
      </div>
      <At x={100} y={675} tex={T`\boxed{u^3+v^3+3uvw=w^3}`} size={66} style={fu(f, l(3, 0.7))} />
    </>
  );
};

const SolX: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const o = (i: number) => 1 - ease(f, l(i, 0), 10); // fades rows out at the start of line i
  const early = o(3);
  const mid = o(5);
  return (
    <>
      <Pinned />
      <Legend f={f} starts={[-100, -100, -100]} flip={l(0, 0)} />
      {/* [0] */}
      <At x={100} y={200} tex={T`(x+2)+(x-2)+3uvw=5x`} size={58} style={fu(f, l(0, 0.3), early * (1 - ease(f, l(1, 0.05), 10)))} />
      <At x={100} y={200} tex={T`(x\cancel{+2})+(x\cancel{-2})+3uvw=5x`} size={58} style={{ opacity: ease(f, l(1, 0.05), 10) * early }} />
      <At x={100} y={300} tex={T`2x+3uvw=5x`} size={60} style={fu(f, l(1, 0.5), early)} />
      <At x={100} y={390} tex={T`3uvw=3x`} size={60} style={fu(f, l(1, 0.75), early)} />
      <Tag x={560} y={398} color={C.violet} style={fu(f, l(1, 0.85), early)}>{'\u2212'} 2x on both sides</Tag>
      <At x={100} y={500} tex={T`\boxed{x=uvw}`} size={72} style={{ ...fu(f, l(2, 0.4)), top: 500 - 300 * ease(f, l(3, 0), 14) }} />
      {/* [3] */}
      <At x={100} y={310} tex={T`x^3=u^3v^3w^3`} size={60} style={fu(f, l(3, 0.2), mid)} />
      <At x={100} y={400} tex={`x^3=${col(G, '(x+2)')}${col(V, '(x-2)')}${col(W, '(5x)')}`} size={60} style={fu(f, l(3, 0.6), mid)} />
      <At x={100} y={490} tex={T`(x+2)(x-2)=x^2-2x+2x-4=x^2-4`} size={52} style={fu(f, l(4, 0.1), mid)} />
      <At x={100} y={575} tex={T`x^3=5x(x^2-4)`} size={60} style={fu(f, l(4, 0.45), mid)} />
      <At x={100} y={660} tex={T`x^3=5x^3-20x`} size={60} style={fu(f, l(4, 0.75), mid)} />
      {/* [5] */}
      <At x={100} y={310} tex={T`0=4x^3-20x`} size={64} style={fu(f, l(5, 0.2))} />
      <At x={100} y={405} tex={T`4x(x^2-5)=0`} size={64} style={fu(f, l(5, 0.65))} />
      {/* [6] */}
      <At x={100} y={500} tex={T`x=0`} size={68} style={fu(f, l(6, 0.1))} />
      <At x={520} y={500} tex={T`\text{or}\;\;x^2=5`} size={68} style={fu(f, l(6, 0.3))} />
      <NumCard x={100} y={650} tex={'0'} o={ease(f, l(6, 0.45), 10)} />
      <NumCard x={520} y={650} tex={T`\sqrt5`} o={ease(f, l(6, 0.65), 10)} />
      <NumCard x={940} y={650} tex={T`-\sqrt5`} o={ease(f, l(6, 0.85), 10)} />
    </>
  );
};

const Check: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const out = (i: number) => 1 - ease(f, l(i, 0), 10);
  const ok = (i: number, t = 0.95) => ease(f, l(i, t), 10);
  const ok7 = ok(1, 0.98);
  return (
    <>
      <Pinned />
      <NumCard x={1480} y={200} h={150} w={340} tex={'0'} ok={ok7} />
      <NumCard x={1480} y={390} h={150} w={340} tex={T`\sqrt5`} ok={ok(5, 0.95)} />
      <NumCard x={1480} y={580} h={150} w={340} tex={T`-\sqrt5`} ok={ok(6, 0.95)} />
      <Tag x={100} y={200} style={{ ...fu(f, l(0, 0.3)), opacity: ease(f, l(0, 0.3), 10) * out(2) }}>test in the ORIGINAL equation</Tag>
      {/* [1] zero */}
      <At x={100} y={300} tex={T`\sqrt[3]{2}+\sqrt[3]{-2}=0`} size={62} style={fu(f, l(1, 0.25), out(2))} />
      <At x={100} y={400} tex={T`\sqrt[3]{5\cdot0}=0`} size={62} style={fu(f, l(1, 0.6), out(2))} />
      {/* [2] right side */}
      <At x={100} y={200} tex={T`\sqrt5\cdot\sqrt5\cdot\sqrt5=5\sqrt5`} size={56} style={fu(f, l(2, 0.2), out(3))} />
      <At x={100} y={275} tex={T`\sqrt[3]{5\sqrt5}=\sqrt5`} size={62} color={W} style={{ ...fu(f, l(2, 0.55)), opacity: ease(f, l(2, 0.55), 12) * out(6), top: 275 - 75 * ease(f, l(3, 0), 12) }} />
      {/* [3] u */}
      <At x={100} y={290} tex={T`\left(\dfrac{\sqrt5+1}{2}\right)^2=\dfrac{6+2\sqrt5}{4}=\dfrac{3+\sqrt5}{2}`} size={52} style={fu(f, l(3, 0.15), out(4))} />
      <At x={100} y={480} tex={T`\dfrac{3+\sqrt5}{2}\cdot\dfrac{\sqrt5+1}{2}=\dfrac{8+4\sqrt5}{4}=\sqrt5+2`} size={52} style={fu(f, l(3, 0.5), out(4))} />
      <At x={100} y={650} tex={T`\sqrt[3]{\sqrt5+2}=\dfrac{\sqrt5+1}{2}`} size={60} color={G} style={{ ...fu(f, l(3, 0.85)), opacity: ease(f, l(3, 0.85), 10) * out(6), top: 650 - 360 * ease(f, l(4, 0), 12) }} />
      {/* [4] v */}
      <At x={800} y={290} tex={T`\sqrt[3]{\sqrt5-2}=\dfrac{\sqrt5-1}{2}`} size={60} color={V} style={fu(f, l(4, 0.15), out(6))} />
      <At x={100} y={440} tex={T`\left(\dfrac{\sqrt5-1}{2}\right)^3=\dfrac{3-\sqrt5}{2}\cdot\dfrac{\sqrt5-1}{2}`} size={52} style={fu(f, l(4, 0.4), out(5))} />
      <At x={100} y={655} tex={T`=\dfrac{4\sqrt5-8}{4}=\sqrt5-2`} size={52} style={fu(f, l(4, 0.7), out(5))} />
      {/* [5] sum */}
      <At x={100} y={450} tex={T`\dfrac{\sqrt5\cancel{+1}}{2}+\dfrac{\sqrt5\cancel{-1}}{2}=\dfrac{2\sqrt5}{2}=\sqrt5`} size={56} style={fu(f, l(5, 0.2), out(6))} />
      {/* [6] negative */}
      <At x={100} y={200} tex={T`\sqrt[3]{-\sqrt5+2}+\sqrt[3]{-\sqrt5-2}`} size={56} style={{ ...fu(f, l(6, 0.1)), opacity: ease(f, l(6, 0.1), 12) * out(7) }} />
      <At x={100} y={290} tex={T`=-\dfrac{\sqrt5-1}{2}-\dfrac{\sqrt5+1}{2}=-\sqrt5`} size={56} style={{ ...fu(f, l(6, 0.35)), opacity: ease(f, l(6, 0.35), 12) * out(7) }} />
      <At x={100} y={450} tex={T`\sqrt[3]{-5\sqrt5}=-\sqrt5`} size={62} color={W} style={{ ...fu(f, l(6, 0.6)), opacity: ease(f, l(6, 0.6), 12) * out(7) }} />
      {/* [7] */}
      <At x={100} y={290} tex={T`0^2+(\sqrt5)^2+(-\sqrt5)^2=0+5+5`} size={62} style={fu(f, l(7, 0.1), 1 - ease(f, l(7, 0.85), 6))} />
      <At x={100} y={290} tex={T`0^2+(\sqrt5)^2+(-\sqrt5)^2=0+5+5=10`} size={62} style={{ opacity: ease(f, l(7, 0.85), 6) }} />
      <ChoiceRow x={100} y={440} f={f} start={() => l(7, 0.05)} hi={f >= l(7, 0.85) ? 3 : undefined} />
      <Badge x={700} y={680} start={l(7, 0.93)} w={320}>D · 10</Badge>
    </>
  );
};

// ---------- solution 2 ----------
const Flip: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const a1 = ease(f, l(1, 0.3), 14);
  const m = ease(f, l(2, 0.1), 14);
  return (
    <>
      <Pinned />
      <Stage>
        <NL y={700} />
        <g opacity={ease(f, l(0, 0.3), 12)}>
          <circle cx={960} cy={700} r={22} fill={C.green} />
          <path d="M 950 700 L 958 709 L 972 691" stroke="#fff" strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </g>
        <g opacity={a1}>
          <line x1={1040} y1={268} x2={1170} y2={372} stroke={G} strokeWidth={9} strokeLinecap="round" />
          <path d="M 1185 384 L 1148 376 L 1168 352 Z" fill={G} />
          <line x1={1170} y1={268} x2={1040} y2={372} stroke={V} strokeWidth={9} strokeLinecap="round" />
          <path d="M 1025 384 L 1062 376 L 1042 352 Z" fill={V} />
        </g>
        <g opacity={m}>
          <line x1={960} y1={575} x2={960} y2={670} stroke={C.violet} strokeWidth={6} strokeDasharray="14 12" />
          <path d="M 1300 580 Q 960 480 620 580" fill="none" stroke={C.violet} strokeWidth={7} strokeDasharray="2 0" />
          <path d="M 1290 580 L 1320 605 L 1268 600 Z" fill={C.violet} />
          <path d="M 630 580 L 600 605 L 652 600 Z" fill={C.violet} />
          <circle cx={1300} cy={700} r={20} fill={C.card} stroke={C.violet} strokeWidth={8} />
          <circle cx={620} cy={700} r={20} fill={C.card} stroke={C.violet} strokeWidth={8} />
        </g>
      </Stage>
      <Lab cx={960} y={200} w={600} size={44} color={C.green} style={{ opacity: ease(f, l(0, 0.3), 12) * (1 - a1) }}>x = 0 ties</Lab>
      <At x={200} y={225} tex={`\\sqrt[3]{-x+2}=-${col(V, RV)}`} size={56} style={fu(f, l(1, 0.15))} />
      <At x={200} y={325} tex={`\\sqrt[3]{-x-2}=-${col(G, RU)}`} size={56} style={fu(f, l(1, 0.4))} />
      <At x={200} y={430} tex={`\\sqrt[3]{5(-x)}=-${col(W, RW)}`} size={56} style={fu(f, l(1, 0.7))} />
      <Tag x={1240} y={285} style={{ opacity: a1 }}>trade places</Tag>
      <Lab cx={1300} y={605} w={200} size={56} color={C.violet} style={{ opacity: m }}>x</Lab>
      <Lab cx={620} y={605} w={200} size={56} color={C.violet} style={{ opacity: m }}>{'\u2212'}x</Lab>
      <Lab cx={960} y={520} w={400} size={44} color={C.violet} style={{ opacity: m }}>mirror</Lab>
    </>
  );
};

const Squeeze: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const swap = l(1, 0);
  const x2 = 1 - ease(f, swap, 8);
  const x3 = ease(f, swap + 10, 10);
  const tilt = 8 * ease(f, l(0, 0.55), 14) * (1 - ease(f, swap, 10)) - 8 * ease(f, l(3, 0.5), 14);
  const q = ease(f, swap + 6, 10) * (1 - ease(f, l(3, 0.45), 8));
  const bars2 = ease(f, l(0, 0.55), 16) * (1 - ease(f, swap, 8));
  const bars3 = ease(f, l(3, 0.5), 16) * (1 - ease(f, l(4, 0.4), 12));
  const bandO = ease(f, l(4, 0.3), 14);
  const bandM = ease(f, l(5, 0.1), 14);
  const rowO = 1 - ease(f, l(4, 0.25), 10);
  const bx = 1000;
  const bar = (y: number, segs: [number, string][], o: number, lab: string) => {
    let x = bx;
    return (
      <g opacity={o}>
        <text x={bx} y={y - 10} fontFamily={NUNITO} fontWeight={800} fontSize={40} fill={INK}>{lab}</text>
        {segs.map(([w, c], i) => {
          const r = <rect key={i} x={x} y={y} width={w} height={56} rx={10} fill={c} fillOpacity={0.85} />;
          x += w;
          return r;
        })}
      </g>
    );
  };
  return (
    <>
      <Pinned />
      <Seesaw cx={480} cy={520} H={300} tri={90} tilt={tilt} blocks={[...smallBlocks(T`\sqrt[3]{4}`, T`\sqrt[3]{0}`, T`\sqrt[3]{10}`, x2), ...smallBlocks(T`\sqrt[3]{5}`, '1', T`\sqrt[3]{15}`, x3)].map((b, i) => (i < 3 ? b : { ...b, o: x3 }))} />
      <div style={{ position: 'absolute', left: 330, width: 300, top: 275, textAlign: 'center', fontSize: 120, fontWeight: 900, color: C.violet, opacity: q, lineHeight: 1 }}>?</div>
      <Stage>
        {bar(250, [[476, G], [0, V]], bars2, 'left')}
        {bar(350, [[646, W]], bars2, 'right')}
        {bar(250, [[513, G], [300, V]], bars3, 'left')}
        {bar(350, [[740, W]], bars3, 'right')}
        <line x1={1750} y1={225} x2={1750} y2={420} stroke={INK} strokeWidth={5} strokeDasharray="12 10" opacity={ease(f, l(3, 0.55), 10) * (1 - ease(f, l(4, 0.4), 10))} />
        <rect x={1360} y={690} width={200} height={110} rx={12} fill={C.violet} opacity={0.18 * bandO} />
        <rect x={360} y={690} width={200} height={110} rx={12} fill={C.violet} opacity={0.18 * bandM} />
        <NL y={770} />
        <g opacity={ease(f, l(0, 0.8), 10)}><circle cx={1360} cy={770} r={0} /></g>
      </Stage>
      <Tag x={1262} y={685} color={W} style={{ opacity: ease(f, l(0, 0.85), 10) * (1 - ease(f, swap, 8)), transform: 'scale(0.9)' }}>right wins</Tag>
      <Tag x={1470} y={685} color={G} style={{ opacity: ease(f, l(3, 0.9), 10) * (1 - ease(f, l(4, 0), 8)) }}>left wins</Tag>
      <Lab cx={1460} y={697} w={400} size={44} color={C.violet} style={{ opacity: bandO }}>tie!</Lab>
      <At x={420} y={190} tex={T`x=2`} size={64} style={{ opacity: ease(f, l(0, 0.1), 10) * x2 * rowO }} />
      <At x={420} y={190} tex={T`x=3`} size={64} style={{ opacity: x3 * rowO }} />
      <At x={1000} y={435} tex={T`1.5^3=3.375<5\Rightarrow\sqrt[3]{5}>1.5`} size={50} style={fu(f, l(2, 0.1), rowO)} />
      <At x={1000} y={510} tex={T`\sqrt[3]{5}+1>2.5`} size={54} style={fu(f, l(2, 0.6), rowO)} />
      <At x={1000} y={585} tex={T`2.5^3=15.625>15\Rightarrow\sqrt[3]{15}<2.5`} size={50} style={fu(f, l(3, 0.1), rowO * (1 - ease(f, l(4, 0.25), 10)))} />
      <At x={1000} y={230} tex={T`2^2=4,\;\;3^2=9,\;\;4<x^2<9`} size={52} style={fu(f, l(4, 0.5))} />
      <At x={1000} y={330} tex={T`8<0+x^2+x^2<18`} size={60} style={fu(f, l(5, 0.45))} />
      <div style={{ position: 'absolute', left: 1000, top: 440 }}>
        <ChoiceRow x={0} y={0} f={f} start={(i) => l(5, 0.5 + i * 0.05)} hi={f >= l(5, 0.8) ? 3 : undefined} dim={[0, 1, 2, 4]} dimO={ease(f, l(5, 0.8), 14)} size={44} />
      </div>
      <Chime start={l(5, 0.93)} />
      <CPill y={540} color={C.violet} style={{ left: 940, opacity: ease(f, l(6, 0.2), 12) }}>Choices far apart? Squeeze!</CPill>
      <Lab cx={1430} y={620} w={800} size={40} color={C.muted} weight={700} style={{ opacity: ease(f, l(6, 0.5), 12) }}>one mirror pair: from Solution 1</Lab>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const vis = (i: number) => ease(f, l(i, 0) - 2, 8) * (i < 4 ? 1 - ease(f, l(i + 1, 0) - 6, 8) : 1);
  const head = (i: number, letter: string, val: string) => (
    <div style={{ position: 'absolute', left: 100, top: 190, width: 1720, height: 600, border: `8px solid ${RED}`, borderRadius: 34, background: C.card, opacity: vis(i), boxShadow: '0 10px 30px rgba(239,67,67,0.12)' }}>
      <div style={{ position: 'absolute', left: 60, top: 70, width: 180, height: 180, borderRadius: 90, background: RED, color: '#fff', fontSize: 110, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{letter}</div>
      <div style={{ position: 'absolute', left: 60, top: 280, width: 180, textAlign: 'center', fontSize: 100, fontWeight: 900, color: RED, whiteSpace: 'nowrap' }}>{val}</div>
    </div>
  );
  const v = (i: number) => ({ opacity: vis(i) });
  const slide = ease(f, l(0, 0.5), 18);
  const circ = ease(f, l(3, 0.45), 14);
  const fall = ease(f, l(4, 0.78), 26);
  return (
    <>
      {head(0, 'B', '5')}
      {head(1, 'A', '4')}
      {head(2, 'C', '8')}
      {head(3, 'E', '20')}
      {head(4, '!', '\u00f7x')}
      <At x={460} y={260} tex={T`(\sqrt5)^2=5`} size={78} style={{ ...fu(f, l(0, 0.2)), ...v(0), opacity: ease(f, l(0, 0.2), 12) * vis(0) }} />
      <At x={460 + (1 - slide) * 1100} y={420} tex={T`(-\sqrt5)^2=5`} size={78} color={RED} style={{ opacity: slide * vis(0) }} />
      <Tag x={1180} y={440} color={RED} style={{ opacity: slide * vis(0) }}>forgotten!</Tag>
      <At x={460} y={240} tex={T`x=2`} size={78} style={{ opacity: ease(f, l(1, 0.1), 10) * vis(1) }} />
      <At x={460} y={360} tex={T`\sqrt[3]{x-2}=0`} size={78} style={{ opacity: ease(f, l(1, 0.4), 10) * vis(1) }} />
      <At x={460} y={480} tex={T`2^2=4`} size={78} style={{ opacity: ease(f, l(1, 0.75), 10) * vis(1) }} />
      <At x={460} y={240} tex={T`2^2+(-2)^2=8`} size={72} style={{ opacity: ease(f, l(2, 0.1), 10) * vis(2) }} />
      <At x={460} y={560} tex={T`\sqrt[3]{4}<\sqrt[3]{10}`} size={64} style={{ opacity: ease(f, l(2, 0.55), 10) * vis(2) }} />
      <Seesaw cx={1470} cy={520} H={280} tri={90} tilt={8} o={ease(f, l(2, 0.45), 10) * vis(2)} blocks={smallBlocks(T`\sqrt[3]{4}`, T`\sqrt[3]{0}`, T`\sqrt[3]{10}`)} />
      <At x={460} y={250} tex={T`4x^2=20`} size={80} style={{ opacity: ease(f, l(3, 0.2), 10) * vis(3) }} />
      <Stage>
        <ellipse cx={484} cy={305} rx={28} ry={50} fill="none" stroke={RED} strokeWidth={8} opacity={circ * vis(3)} />
      </Stage>
      <At x={460} y={420} tex={T`x^2=5`} size={80} style={{ opacity: ease(f, l(3, 0.7), 10) * vis(3) }} />
      <At x={460} y={240} tex={T`4x^3=20x`} size={72} style={{ opacity: ease(f, l(4, 0.1), 10) * vis(4) }} />
      <Tag x={900} y={252} color={RED} style={{ opacity: ease(f, l(4, 0.3), 10) * vis(4) }}>{'\u00f7'} x</Tag>
      <At x={460} y={360} tex={T`4x^2=20`} size={72} style={{ opacity: ease(f, l(4, 0.4), 10) * vis(4) }} />
      <div style={{ position: 'absolute', left: 1300 + fall * 220, top: 300 + fall * fall * 700, transform: `rotate(${fall * 50}deg)`, opacity: ease(f, l(4, 0.5), 8) * vis(4) * (1 - ease(f, l(4, 0.78) + 12, 10)) }}>
        <NumCard x={0} y={0} w={240} h={130} tex={'x=0'} q={false} size={64} />
      </div>
      <Tag x={460} y={560} color={RED} style={{ opacity: ease(f, l(4, 0.75), 10) * vis(4), fontSize: 44 }}>0{'\u00b2'} = 0, but still a solution</Tag>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const c = (t: number, to: string) => mix(INK, to, ease(f, l(0, t), 12));
  const goal = pulse(f, l(1, 0.1), 40);
  return (
    <>
      <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transform: `scale(1)` }}>
        <QCard variant eqColors={[c(0.05, G), c(0.38, V), c(0.7, W)]} y={250} eqSize={80} />
      </div>
      <div style={{ position: 'absolute', left: 560, top: 238, width: 800, height: 88, border: `6px solid ${C.violet}`, borderRadius: 24, opacity: ease(f, l(1, 0.1), 10) * (goal - 1) / 0.14, transform: `scale(${goal})` }} />
    </>
  );
};

const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const out = (i: number) => 1 - ease(f, l(i, 0), 10);
  const cancel = ease(f, l(1, 0.15), 10);
  return (
    <>
      <Pinned tex={EQ2} />
      <NumCard x={1480} y={200} tex={T`-5`} o={ease(f, l(2, 0.5), 10)} ok={ease(f, l(3, 0.9), 10)} />
      <NumCard x={1480} y={390} tex={'5'} o={ease(f, l(2, 0.62), 10)} ok={ease(f, l(3, 0.4), 10)} />
      <NumCard x={1480} y={580} tex={'0'} o={ease(f, l(2, 0.78), 10)} ok={ease(f, l(4, 0.9), 10)} />
      <At x={100} y={200} tex={T`u^3+v^3+3uvw=w^3`} size={60} style={fu(f, l(0, 0.1), out(3))} />
      <At x={100} y={290} tex={T`(x+5)+(x-5)+3uvw=2x`} size={60} style={fu(f, l(0, 0.45), out(3))} />
      <At x={100} y={380} tex={T`2x+3uvw=2x`} size={60} style={{ ...fu(f, l(0, 0.75), out(3)), opacity: ease(f, l(0, 0.75), 12) * out(3) * (1 - cancel) }} />
      <At x={100} y={380} tex={T`\cancel{2x}+3uvw=\cancel{2x}`} size={60} style={{ opacity: cancel * out(3) }} />
      <At x={100} y={470} tex={T`3uvw=0`} size={60} style={fu(f, l(1, 0.5), out(3))} />
      <At x={100} y={555} tex={T`uvw=0`} size={64} style={fu(f, l(1, 0.8), out(3))} />
      <At x={100} y={660} tex={T`x+5=0`} size={60} style={fu(f, l(2, 0.45), out(3))} />
      <At x={500} y={660} tex={T`x-5=0`} size={60} style={fu(f, l(2, 0.6), out(3))} />
      <At x={900} y={660} tex={T`2x=0`} size={60} style={fu(f, l(2, 0.8), out(3))} />
      <At x={100} y={250} tex={T`\sqrt[3]{10}+\sqrt[3]{0}=\sqrt[3]{10}`} size={60} style={{ ...fu(f, l(3, 0.25)), opacity: ease(f, l(3, 0.25), 12) * out(4) }} />
      <At x={100} y={370} tex={T`\sqrt[3]{0}+\sqrt[3]{-10}=\sqrt[3]{-10}`} size={60} style={{ ...fu(f, l(3, 0.7)), opacity: ease(f, l(3, 0.7), 12) * out(4) }} />
      <At x={100} y={300} tex={T`\sqrt[3]{5}+\sqrt[3]{-5}=0=\sqrt[3]{0}`} size={62} style={{ ...fu(f, l(4, 0.5)), opacity: ease(f, l(4, 0.5), 12) * out(5) }} />
      <At x={100} y={300} tex={T`25+25+0`} size={72} style={fu(f, l(5, 0.1), 1 - ease(f, l(5, 0.5), 6))} />
      <At x={100} y={300} tex={T`25+25+0=50`} size={72} style={{ opacity: ease(f, l(5, 0.5), 6) }} />
      <Badge x={470} y={600} start={l(5, 0.93)} w={300}>50</Badge>
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const chainO = 1 - ease(f, l(1, 0), 10);
  const chip = (x: number, w: number, t: string, st: number) => (
    <div style={{ position: 'absolute', left: x, top: 330, width: w, background: C.card, border: `6px solid ${C.violet}`, borderRadius: 22, padding: '14px 0', textAlign: 'center', fontSize: 48, fontWeight: 800, whiteSpace: 'nowrap', ...fu(f, st, chainO) }}>{t}</div>
  );
  const ar = (x: number, st: number) => <div style={{ position: 'absolute', left: x, top: 335, fontSize: 56, fontWeight: 900, color: C.violet, opacity: ease(f, st, 8) * chainO }}>{'\u2192'}</div>;
  const o1 = ease(f, l(1, 0.05), 12);
  const mk = (): Blk[] => [
    { dx: -150, w: 100, bh: 80, c: G },
    { dx: -30, w: 100, bh: 80, c: V },
    { dx: 140, w: 120, bh: 80, c: W },
  ];
  const ts = [8 * ease(f, l(1, 0.15), 12), -8 * ease(f, l(1, 0.4), 12), 0];
  const tk = ease(f, l(1, 0.78), 10);
  return (
    <>
      {chip(100, 460, 'cube both sides', l(0, 0.2))}
      {ar(580, l(0, 0.4))}
      {chip(660, 600, 'swap u + v for w', l(0, 0.5))}
      {ar(1280, l(0, 0.65))}
      {chip(1360, 460, 'test every answer', l(0, 0.78))}
      {[0, 1, 2].map((k) => (
        <Seesaw key={k} cx={360 + 600 * k} cy={560} H={240} tri={90} tilt={ts[k]} o={o1} blocks={mk()} />
      ))}
      <Mid cx={360} y={700} tex={T`x=2`} size={64} style={{ opacity: o1 * ease(f, l(1, 0.15), 12) }} />
      <Mid cx={960} y={700} tex={T`x=3`} size={64} style={{ opacity: o1 * ease(f, l(1, 0.4), 12) }} />
      <Mid cx={1560} y={700} tex={T`x=\sqrt5`} size={64} style={{ opacity: o1 * tk }} />
      <div style={{ position: 'absolute', left: 1560 - 36, top: 300, width: 72, height: 72, borderRadius: 36, background: C.green, color: '#fff', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: tk, transform: `scale(${tk})` }}>{'\u2713'}</div>
      <SignOff start={at(scene, 2, 0.1)} text="You have got this!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-name': Name,
  'sol1-cube': Cube,
  'sol1-x': SolX,
  'sol1-check': Check,
  'sol2-flip': Flip,
  'sol2-squeeze': Squeeze,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the big seesaw tipped right, two roots on the left pan, one on the right. No x value, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Will It', <span key="h" style={{ color: RED, whiteSpace: 'nowrap' }}>Balance?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 600 }}>
      <div style={{ position: 'absolute', left: -78, top: 70, width: 1920, height: 1080, transform: 'scale(0.42)', transformOrigin: '0 0' }}>
        <Seesaw
          cx={960 + 0}
          cy={640}
          H={780}
          tri={170}
          tilt={8}
          blocks={[
            { dx: -470, h: 90, tex: RU, w: 540, bh: 160, fs: 100, c: G },
            { dx: -470, h: 90 + 175, tex: RV, w: 540, bh: 160, fs: 100, c: V },
            { dx: 470, h: 90, tex: RW, w: 440, bh: 160, fs: 100, c: W },
          ]}
        />
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
