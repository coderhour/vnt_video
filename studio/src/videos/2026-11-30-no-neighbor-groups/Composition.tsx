import React from 'react';
import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, Explainer, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { Answer, Confetti } from '../../lib/ui';

export const SLUG = '2026-11-30-no-neighbor-groups';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GC = ['#0cc281', '#7b61ff', '#f59e0b', '#0ea5e9'];
const RED = C.red;
const INK = C.ink;
const MUTED = C.muted;
const F = (f: number, a: number, d = 12) => ease(f, a, d);
const vis = (f: number, s: number, e?: number, fi = 12, fo = 10) => F(f, s, fi) * (e === undefined ? 1 : 1 - F(f, e, fo));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const SPLIT = [[1, 4, 7], [2, 5], [3, 8], [6]];
const GRP: Record<number, number> = {};
SPLIT.forEach((g, gi) => g.forEach((n) => (GRP[n] = gi)));

// ---------------------------------------------------------------- primitives
const Tok: React.FC<{ x: number; y: number; n: number | string; color?: string; size?: number; o?: number; s?: number; font?: number }> = ({ x, y, n, color, size = 90, o = 1, s = 1, font }) => (
  <div
    style={{
      position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: '50%', boxSizing: 'border-box',
      background: color ?? '#fff', border: `4px solid ${color ?? '#b8bfd0'}`, color: color ? '#fff' : INK,
      display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900, fontSize: font ?? Math.round(size * 0.56),
      opacity: o, transform: `scale(${s})`, boxShadow: color ? '0 4px 10px rgba(30,40,80,0.12)' : 'none',
    }}
  >
    {n}
  </div>
);

const Bub: React.FC<{ x: number; y: number; w: number; h: number; color: string; o?: number; blocked?: number; dashed?: boolean; label?: string }> = ({ x, y, w, h, color, o = 1, blocked = 0, dashed = false, label }) => {
  const bc = blocked > 0.5 ? RED : color;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, opacity: o }}>
      <div style={{ position: 'absolute', inset: 0, borderRadius: 40, boxSizing: 'border-box', border: `5px ${dashed || blocked > 0.5 ? 'dashed' : 'solid'} ${bc}`, background: blocked > 0.5 ? 'rgba(239,67,67,0.08)' : color + '22', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 38, fontWeight: 800, color: bc }}>
        {label}
      </div>
      {blocked > 0 && (
        <div style={{ position: 'absolute', left: w - 30, top: -26, width: 52, height: 52, borderRadius: '50%', background: RED, color: '#fff', fontSize: 30, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${blocked})`, boxShadow: '0 4px 10px rgba(239,67,67,0.4)' }}>✕</div>
      )}
    </div>
  );
};

const Tag: React.FC<{ x: number; y: number; children: React.ReactNode; color?: string; bg?: string; size?: number; o?: number; style?: React.CSSProperties }> = ({ x, y, children, color = '#fff', bg = INK, size = 40, o = 1, style }) => (
  <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) translateY(${(1 - o) * 16}px)`, opacity: o, background: bg, color, borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', ...style }}>{children}</div>
);

const Txt: React.FC<{ x: number; y: number; children: React.ReactNode; size?: number; color?: string; o?: number; weight?: number; w?: number; align?: 'left' | 'center' }> = ({ x, y, children, size = 44, color = INK, o = 1, weight = 800, w = 700, align = 'center' }) => (
  <div style={{ position: 'absolute', left: align === 'center' ? x - w / 2 : x, top: y, width: w, textAlign: align, fontSize: size, fontWeight: weight, color, opacity: o, lineHeight: 1.2 }}>{children}</div>
);

const Card: React.FC<{ x: number; y: number; w: number; h: number; o?: number; border?: string; children: React.ReactNode; style?: React.CSSProperties }> = ({ x, y, w, h, o = 1, border, children, style }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', opacity: o, transform: `translateY(${(1 - o) * 20}px)`, background: C.card, borderRadius: 28, border: border ? `5px solid ${border}` : undefined, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...style }}>{children}</div>
);

const Arr: React.FC<{ x1: number; y1: number; x2: number; y2: number; color: string; o?: number; w?: number; dash?: string; head?: number }> = ({ x1, y1, x2, y2, color, o = 1, w = 7, dash, head = 24 }) => {
  if (o <= 0) return null;
  const dx = x2 - x1;
  const dy = y2 - y1;
  const L = Math.hypot(dx, dy) || 1;
  const ux = dx / L;
  const uy = dy / L;
  const bx = x2 - ux * head;
  const by = y2 - uy * head;
  return (
    <g opacity={o}>
      <line x1={x1} y1={y1} x2={bx} y2={by} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} />
      <polygon points={`${x2},${y2} ${bx - uy * head * 0.5},${by + ux * head * 0.5} ${bx + uy * head * 0.5},${by - ux * head * 0.5}`} fill={color} />
    </g>
  );
};

const XMark: React.FC<{ x: number; y: number; o?: number; size?: number }> = ({ x, y, o = 1, size = 56 }) => (
  <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: '50%', background: RED, color: '#fff', fontSize: size * 0.58, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: o, transform: `scale(${0.5 + 0.5 * o})`, boxShadow: '0 4px 12px rgba(239,67,67,0.4)' }}>✕</div>
);

const SplitCard: React.FC<{ x: number; y: number; big: string; small: string; o?: number; w?: number; h?: number; big2?: number; small2?: number }> = ({ x, y, big, small, o = 1, w = 640, h = 200, big2 = 70, small2 = 44 }) => (
  <Card x={x - w / 2} y={y - h / 2} w={w} h={h} o={o} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
    <div style={{ fontSize: big2, fontWeight: 900, lineHeight: 1 }}>{big}</div>
    <div style={{ fontSize: small2, fontWeight: 800, color: MUTED, lineHeight: 1.1 }}>{small}</div>
  </Card>
);

// ---------------------------------------------------------------- split layout (bubbles with tokens)
const splitLayout = (cx: number, cy: number, slot = 100, gap = 40, h = 140) => {
  const ws = SPLIT.map((g) => g.length * slot + 24);
  const total = ws.reduce((a, b) => a + b, 0) + gap * (SPLIT.length - 1);
  let x = cx - total / 2;
  const bub = SPLIT.map((g, gi) => {
    const b = { x, y: cy - h / 2, w: ws[gi], h };
    x += ws[gi] + gap;
    return b;
  });
  const tok: Record<number, [number, number]> = {};
  SPLIT.forEach((g, gi) => g.forEach((n, j) => (tok[n] = [bub[gi].x + 12 + slot * (j + 0.5), cy])));
  return { bub, tok };
};

const rowPos = (n: number, cx: number, y: number, sp = 130): [number, number] => [cx + (n - 4.5) * sp, y];

/** Tokens hop from a row into the valid split {1,4,7}{2,5}{3,8}{6}; `swap` slides groups 2 and 3 past each other. */
const SplitView: React.FC<{ f: number; cy: number; start: (n: number) => number; dur?: number; bubO?: number; swap?: number; ticks?: (n: number) => number; o?: number }> = ({ f, cy, start, dur = 24, bubO = 1, swap = 0, ticks, o = 1 }) => {
  const L = splitLayout(960, cy);
  const sh = (gi: number): [number, number] => {
    if (gi !== 1 && gi !== 2) return [0, 0];
    const d = L.bub[2].x - L.bub[1].x;
    const sgn = gi === 1 ? 1 : -1;
    return [d * sgn * swap, Math.sin(Math.PI * swap) * 50 * sgn];
  };
  return (
    <>
      {L.bub.map((b, gi) => {
        const [dx, dy] = sh(gi);
        return <Bub key={gi} x={b.x + dx} y={b.y + dy} w={b.w} h={b.h} color={GC[gi]} o={bubO * o} />;
      })}
      {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => {
        const p = F(f, start(n), dur);
        const r = rowPos(n, 960, cy);
        const t = L.tok[n];
        const [dx, dy] = sh(GRP[n]);
        const x = lerp(r[0], t[0], p) + dx * (p > 0.99 ? 1 : 0);
        const y = lerp(r[1], t[1], p) - 90 * Math.sin(Math.PI * p) + dy * (p > 0.99 ? 1 : 0);
        return (
          <React.Fragment key={n}>
            <Tok x={x} y={y} n={n} color={p > 0.5 ? GC[GRP[n]] : undefined} o={o} />
            {ticks && ticks(n) > 0 && (
              <div style={{ position: 'absolute', left: x - 18, top: y + 56, width: 36, height: 36, borderRadius: '50%', background: C.green, color: '#fff', fontSize: 24, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ticks(n), transform: `scale(${0.5 + 0.5 * ticks(n)})` }}>✓</div>
            )}
          </React.Fragment>
        );
      })}
    </>
  );
};

// ---------------------------------------------------------------- mini split (tree nodes)
const MS_SLOT = 70;
const msWidth = (gs: number[][]) => gs.reduce((a, g) => a + g.length * MS_SLOT + 14, 0) + (gs.length - 1) * 16;
const MiniSplit: React.FC<{ gs: number[][]; x: number; y: number; o?: number; blocked?: number; blockedIdx?: number; g0?: number }> = ({ gs, x, y, o = 1, blocked = 0, blockedIdx = -1, g0 = 0 }) => {
  let cx = x;
  return (
    <div style={{ opacity: o, transform: `translateY(${(1 - o) * 14}px)` }}>
      {gs.map((g, gi) => {
        const w = g.length * MS_SLOT + 14;
        const bx = cx;
        cx += w + 16;
        return (
          <React.Fragment key={gi}>
            <Bub x={bx} y={y} w={w} h={88} color={GC[gi + g0]} blocked={gi === blockedIdx ? blocked : 0} />
            {g.map((n, j) => (
              <Tok key={n} x={bx + 7 + MS_SLOT * (j + 0.5)} y={y + 44} n={n} color={GC[gi + g0]} size={66} font={48} />
            ))}
          </React.Fragment>
        );
      })}
    </div>
  );
};

// ---------------------------------------------------------------- the table
const V = [[1, 0, 0, 0], [0, 1, 0, 0], [0, 1, 1, 0], [0, 1, 3, 1], [0, 1, 7, 6], [0, 1, 15, 25], [0, 1, 31, 90], [0, 1, 63, 301]];
type Hl = { r: number; c: number; color: string; o: number };
type TArr = { from: [number, number]; to: [number, number]; color: string; o: number };
const cellX = (c: number) => 100 + c * 150 + 75;
const cellY = (r: number) => 110 + r * 70 + 35;
const Tbl: React.FC<{
  x: number; y: number; s?: number; grid?: number; labels?: number; axis?: boolean;
  rev: (r: number, c: number) => number; q?: [number, number][]; hl?: Hl[]; colHl?: number; arrows?: TArr[];
}> = ({ x, y, s = 1, grid = 1, labels = 1, axis = false, rev, q = [], hl = [], colHl = 0, arrows = [] }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: 700, height: 680, transform: `scale(${s})`, transformOrigin: '0 0' }}>
    <div style={{ position: 'absolute', left: 100, width: 600, top: 0, textAlign: 'center', fontSize: 40, fontWeight: 800, color: MUTED, opacity: labels }}>groups</div>
    {axis && <div style={{ position: 'absolute', left: -14, top: 440, transform: 'translate(-50%,-50%) rotate(-90deg)', fontSize: 40, fontWeight: 800, color: MUTED, opacity: labels, whiteSpace: 'nowrap' }}>numbers placed</div>}
    {[0, 1, 2, 3].map((c) => (
      <div key={c} style={{ position: 'absolute', left: cellX(c) - 70, width: 140, top: 50, height: 56, textAlign: 'center', fontSize: 50, fontWeight: 900, color: INK, opacity: labels, background: colHl > 0 && c === 3 ? 'rgba(123,97,255,0.25)' : undefined, borderRadius: 14 }}>{c + 1}</div>
    ))}
    {colHl > 0 && <div style={{ position: 'absolute', left: cellX(3) - 76, top: 46, width: 152, height: 640, borderRadius: 20, border: `6px solid ${GC[1]}`, boxSizing: 'border-box', opacity: colHl }} />}
    {[...Array(8)].map((_, r) => (
      <React.Fragment key={r}>
        <div style={{ position: 'absolute', left: 0, width: 90, top: cellY(r) - 31, height: 62, textAlign: 'center', lineHeight: '62px', fontSize: 50, fontWeight: 900, color: INK, opacity: labels }}>{r + 1}</div>
        {[0, 1, 2, 3].map((c) => {
          const p = rev(r, c);
          const h = hl.find((k) => k.r === r && k.c === c);
          const isQ = q.some((k) => k[0] === r && k[1] === c) && p <= 0;
          return (
            <div
              key={c}
              style={{
                position: 'absolute', left: cellX(c) - 70, top: cellY(r) - 31, width: 140, height: 62, boxSizing: 'border-box', borderRadius: 14,
                background: h ? h.color + '33' : C.card, border: h ? `5px solid ${h.color}` : `3px solid ${C.line}`, opacity: grid,
                display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 50, fontWeight: 900,
                transform: h ? `scale(${1 + 0.08 * h.o})` : undefined, zIndex: h ? 2 : 1,
                color: V[r][c] === 0 ? '#b3b9c8' : INK,
              }}
            >
              {p > 0 ? <span style={{ opacity: p, transform: `scale(${0.6 + 0.4 * p})`, display: 'inline-block' }}>{V[r][c]}</span> : isQ ? <span style={{ color: '#b3b9c8' }}>?</span> : null}
            </div>
          );
        })}
      </React.Fragment>
    ))}
    <svg width={700} height={680} style={{ position: 'absolute', left: 0, top: 0, pointerEvents: 'none', zIndex: 3 }}>
      {arrows.map((a, i) => {
        const x1 = cellX(a.from[1]);
        const y1 = cellY(a.from[0]);
        const x2 = cellX(a.to[1]);
        const y2 = cellY(a.to[0]);
        const dx = x2 - x1;
        const dy = y2 - y1;
        const L = Math.hypot(dx, dy);
        const ux = dx / L;
        const uy = dy / L;
        const t = a.o;
        if (Math.abs(ux) < 0.01) return <Arr key={i} x1={x1 + 50} y1={y1 + 12} x2={x1 + 50} y2={lerp(y1 + 12, y2 - 22, t)} color={a.color} o={Math.min(1, t * 3)} w={9} head={22} />;
        return <Arr key={i} x1={x1 + ux * 52} y1={y1 + uy * 40} x2={lerp(x1 + ux * 52, x2 - ux * 62, t)} y2={lerp(y1 + uy * 40, y2 - uy * 40, t)} color={a.color} o={Math.min(1, t * 3)} w={9} head={26} />;
      })}
    </svg>
  </div>
);

const revAt = (f: number, start: (r: number, c: number) => number | null, dur = 10) => (r: number, c: number) => {
  const s = start(r, c);
  return s === null ? 0 : F(f, s, dur);
};

// ---------------------------------------------------------------- shared question pieces
const PROMPT = 'In how many ways can the numbers 1 to 8 be split into 4 nonempty groups, with no order among the groups, so that no group holds two consecutive numbers?';
const CHOICES = ['63', '90', '301', '350', '1701'];
const Chip: React.FC<{ x: number; y: number; i: number; o?: number; lit?: number; green?: boolean; dim?: boolean; size?: number }> = ({ x, y, i, o = 1, lit = 0, green = false, dim = false, size = 52 }) => (
  <div style={{
    position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${1 + 0.12 * lit})`, opacity: o * (dim ? 0.35 : 1), whiteSpace: 'nowrap',
    background: green ? C.green : lit > 0.5 ? C.primarySoft : C.card, color: green ? '#fff' : INK, borderRadius: 20, padding: '10px 28px', fontSize: size, fontWeight: 900,
    border: `4px solid ${green ? C.green : lit > 0.5 ? C.primary : C.line}`, boxShadow: '0 4px 14px rgba(30,40,80,0.08)',
  }}>
    <span style={{ color: green ? '#e9fff0' : MUTED, fontSize: size * 0.7, marginRight: 12 }}>{'ABCDE'[i]}</span>{CHOICES[i]}
  </div>
);

const NeutralRow: React.FC<{ y: number; o?: number; sp?: number; ghost?: (n: number) => number; size?: number }> = ({ y, o = 1, sp = 130, ghost, size = 90 }) => (
  <>
    {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => {
      const [x, yy] = rowPos(n, 960, y, sp);
      return <Tok key={n} x={x} y={yy} n={n} o={o * (ghost ? 1 - 0.85 * ghost(n) : 1)} size={size} />;
    })}
  </>
);

// ================================================================ scenes
const Intro: React.FC<{ scene: Scene }> = ({ scene }) => {
  const f = useCurrentFrame();
  const s2 = at(scene, 0, 0.42);
  const cy = lerp(300, 240, F(f, s2, 18));
  return (
    <>
      <SplitView f={f} cy={cy} start={(n) => 6 + (n - 1) * 3} dur={22} bubO={F(f, 10, 16)} />
      <SplitCard x={500} y={620} big="1 to 8" small="no neighbors, 4 groups" o={F(f, s2 + 6, 14)} />
      <Txt x={960} y={535} size={140} weight={900} color={C.ink} o={F(f, s2 + 14, 12)} w={200}>=</Txt>
      <Tag x={960} y={470} bg={GC[1]} size={64} o={F(f, s2 + 22, 12)}>?</Tag>
      <SplitCard x={1420} y={620} big="1 to 7" small="any way, 3 groups" o={F(f, s2 + 14, 14)} />
    </>
  );
};

const Question: React.FC<{ scene: Scene }> = ({ scene }) => {
  const f = useCurrentFrame();
  const lit = [at(scene, 3, 0.04), at(scene, 3, 0.36), at(scene, 3, 0.68), at(scene, 4, 0.04), at(scene, 4, 0.5)];
  return (
    <>
      <NeutralRow y={185} sp={150} o={F(f, 0, 12)} />
      <Card x={160} y={300} w={1600} h={290} o={F(f, 4, 14)}>
        <div style={{ padding: '28px 44px', fontSize: 52, fontWeight: 700, lineHeight: 1.3, textAlign: 'center' }}>{PROMPT}</div>
      </Card>
      {CHOICES.map((_, i) => {
        const xs = [250, 520, 800, 1100, 1450];
        return <Chip key={i} x={xs[i] + 130} y={690} i={i} o={F(f, at(scene, 3, 0), 12) * (0.55 + 0.45 * F(f, lit[i], 8))} lit={pulseLit(f, lit[i])} />;
      })}
    </>
  );
};
const pulseLit = (f: number, s: number) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - s) / 40)));

const Asked: React.FC<{ scene: Scene }> = ({ scene }) => {
  const f = useCurrentFrame();
  const s1 = at(scene, 1, 0);
  const s2 = at(scene, 2, 0);
  const s3 = at(scene, 3, 0);
  const swap = F(f, at(scene, 2, 0.2), 30);
  const splitO = 1 - F(f, s3, 10);
  const tk = (n: number) => F(f, s1 + 50 + n * 7, 8) * (1 - F(f, s2, 8));
  // scene L3: token 3 sits in a bubble, token 4 bounces off it, then starts its own group
  const a = F(f, s3 + 12, 18);
  const bounce = F(f, at(scene, 3, 0.18), 12) * (1 - F(f, at(scene, 3, 0.32), 12));
  const move = F(f, at(scene, 3, 0.6), 22);
  const t4x = move > 0 ? lerp(800, 1200, move) : lerp(1000, 800, F(f, at(scene, 3, 0.1), 14)) + 130 * (bounce > 0 ? 0 : 0) - bounce * 60 * 0;
  const t4y = 300 - 80 * Math.sin(Math.PI * move);
  const t4xb = move > 0 ? t4x : lerp(1000, 800, F(f, at(scene, 3, 0.1), 14)) + bounce * 70;
  return (
    <>
      <NeutralRow y={260} o={F(f, 0, 14) * (1 - F(f, s1, 6))} />
      <SplitView f={f} cy={260} start={(n) => s1 + 4 + (n - 1) * 3} dur={22} bubO={F(f, s1 + 2, 20)} swap={swap} ticks={tk} o={splitO} />
      <Tag x={420} y={470} bg={GC[0]} o={vis(f, s1 + 18, s2, 12, 8)}>4 groups</Tag>
      <Tag x={800} y={470} bg={GC[1]} o={vis(f, s1 + 60, s2, 12, 8)}>no group empty</Tag>
      <Tag x={1290} y={470} bg={GC[3]} o={vis(f, s1 + 100, s2, 12, 8)}>each of 1 to 8 once</Tag>
      <Tag x={960} y={470} bg={INK} size={52} o={vis(f, at(scene, 2, 0.5), s3, 12, 8)}>swapped groups = same way</Tag>
      {/* neighbors */}
      <Bub x={520} y={230} w={160} h={140} color={GC[0]} o={a} />
      <Tok x={600} y={300} n={3} color={GC[0]} o={a} />
      <Bub x={1130} y={230} w={160} h={140} color={GC[1]} o={a} dashed />
      <Tok x={t4xb < 1130 ? t4xb : t4x} y={t4y} n={4} color={move > 0.5 ? GC[1] : undefined} o={a} />
      <XMark x={690} y={300} o={bounce * 1} />
      <Tag x={860} y={470} bg={RED} size={46} o={vis(f, at(scene, 3, 0.35), undefined, 12)}>3 and 4: different groups</Tag>
    </>
  );
};

const QuestionCardSmall: React.FC<{ o?: number; y?: number }> = ({ o = 1, y = 150 }) => (
  <Card x={70} y={y} w={1000} h={340} o={o}>
    <div style={{ padding: '26px 36px', fontSize: 46, fontWeight: 700, lineHeight: 1.3 }}>{PROMPT}</div>
  </Card>
);

const Try1: React.FC<{ scene: Scene }> = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <QuestionCardSmall o={F(f, 0, 12)} />
      {CHOICES.map((_, i) => {
        const pos = [[200, 650], [490, 650], [790, 650], [330, 760], [720, 760]][i];
        return <Chip key={i} x={pos[0] + 40} y={pos[1]} i={i} o={F(f, 6 + i * 3, 10)} size={48} />;
      })}
      <Countdown scene={scene} seconds={5} x={1480} y={540} tick={TICK} />
    </>
  );
};

const Place: React.FC<{ scene: Scene }> = ({ scene }) => {
  const f = useCurrentFrame();
  const s1 = at(scene, 1, 0.1);
  const s2 = at(scene, 2, 0);
  const s3 = at(scene, 3, 0.2);
  const d1 = F(f, s1, 24);
  const t1x = lerp(rowPos(1, 960, 190, 150)[0], 480, d1);
  const t1y = lerp(190, 560, d1) - 60 * Math.sin(Math.PI * d1);
  const t2in = F(f, s2, 20);
  const t2x = lerp(rowPos(2, 960, 190, 150)[0], 720, t2in);
  const t2y = lerp(190, 370, t2in);
  const ba = F(f, s3, 12);
  return (
    <>
      <NeutralRow y={190} sp={150} ghost={(n) => (n === 1 ? (d1 > 0 ? 1 : 0) : n === 2 ? t2in : 0)} />
      <Bub x={400} y={490} w={160} h={140} color={GC[0]} o={F(f, s1 - 6, 10)} blocked={ba} />
      <Bub x={880} y={490} w={160} h={140} color={GC[2]} dashed o={F(f, s2 + 10, 14)} />
      {d1 > 0 && <Tok x={t1x} y={t1y} n={1} color={GC[0]} />}
      {t2in > 0 && <Tok x={t2x} y={t2y} n={2} />}
      <Stage>
        <Arr x1={690} y1={410} x2={540} y2={480} color={GC[0]} o={vis(f, s2 + 20, s3)} />
        <Arr x1={690} y1={410} x2={560} y2={480} color={RED} o={ba} dash="10 8" />
        <Arr x1={750} y1={410} x2={930} y2={480} color={GC[2]} o={vis(f, s2 + 14)} />
      </Stage>
      <XMark x={650} y={440} o={ba} size={48} />
      <Txt x={480} y={660} size={44} color={ba > 0.5 ? RED : GC[0]} o={F(f, s2 + 24, 12)} w={420}>{ba > 0.5 ? 'holds 1, the number just before' : 'join an old group'}</Txt>
      <Txt x={960} y={660} size={44} color={GC[2]} o={F(f, s2 + 24, 12)} w={420}>start a new group</Txt>
    </>
  );
};

const Small: React.FC<{ scene: Scene }> = ({ scene }) => {
  const f = useCurrentFrame();
  const s1 = at(scene, 1, 0);
  const s2 = at(scene, 2, 0);
  const s3 = at(scene, 3, 0);
  const s4 = at(scene, 4, 0);
  const A = [[1], [2]];
  const B1 = [[1, 3], [2]];
  const B2 = [[1], [2], [3]];
  const C1 = [[1, 3], [2], [4]];
  const C2a = [[1, 4], [2], [3]];
  const C2b = [[1], [2, 4], [3]];
  const ax = 60;
  const bx = 520;
  const cx = 1060;
  const yA = 480;
  const yB1 = 250;
  const yB2 = 640;
  const yC1 = 250;
  const yC2a = 560;
  const yC2b = 700;
  const eb = F(f, at(scene, 1, 0.35), 8) * (1 - F(f, at(scene, 1, 0.7), 10));
  return (
    <>
      <Tag x={960} y={125} bg={INK} size={46} o={F(f, 0, 12)}>1, 2, 3, 4 into 3 groups</Tag>
      {/* node A: {1}{2} */}
      <MiniSplit gs={[[1]]} x={ax} y={yA} o={F(f, s1, 12)} blocked={eb} blockedIdx={0} />
      <div style={{ position: 'absolute', left: 0, top: 0 }}>
        <MiniSplit gs={[[2]]} x={ax + 100} y={yA} g0={1} o={F(f, at(scene, 1, 0.7), 12)} />
      </div>
      <Tag x={150} y={420} bg={RED} size={48} o={vis(f, at(scene, 1, 0.4), at(scene, 2, 0), 12, 8)}>2 can't join 1</Tag>
      <Stage>
        <Arr x1={256} y1={500} x2={510} y2={yB1 + 60} color={GC[0]} o={F(f, s2, 14)} />
        <Arr x1={256} y1={540} x2={510} y2={yB2 + 30} color={GC[2]} o={F(f, s3, 14)} />
        <Arr x1={800} y1={yB1 + 44} x2={1040} y2={yC1 + 44} color={GC[0]} o={F(f, at(scene, 2, 0.45), 14)} />
        <Arr x1={830} y1={yB2 + 30} x2={1040} y2={yC2a + 44} color={GC[0]} o={F(f, at(scene, 3, 0.42), 14)} />
        <Arr x1={830} y1={yB2 + 60} x2={1040} y2={yC2b + 44} color={GC[1]} o={F(f, at(scene, 3, 0.55), 14)} />
      </Stage>
      <Tag x={345} y={360} bg={C.card} color={GC[0]} size={48} o={F(f, s2 + 6, 12)} style={{ border: `3px solid ${GC[0]}` }}>3 joins 1</Tag>
      <Tag x={290} y={640} bg={C.card} color={GC[2]} size={48} o={F(f, s3 + 6, 12)} style={{ border: `3px solid ${GC[2]}` }}>3 starts group 3</Tag>
      {/* top branch */}
      <MiniSplit gs={B1} x={bx} y={yB1} o={F(f, s2 + 8, 14)} blocked={F(f, at(scene, 2, 0.3), 8)} blockedIdx={0} />
      <MiniSplit gs={C1} x={cx} y={yC1} o={F(f, at(scene, 2, 0.5), 14)} />
      <Tag x={920} y={yC1 - 28} bg={C.card} color={RED} size={48} o={F(f, at(scene, 2, 0.35), 12)} style={{ border: `3px solid ${RED}` }}>4: new group</Tag>
      <Tag x={1550} y={yC1 + 44} bg={GC[0]} size={52} o={F(f, at(scene, 2, 0.85), 12)}>1 way</Tag>
      {/* bottom branch */}
      <MiniSplit gs={B2} x={bx} y={yB2} o={F(f, s3 + 8, 14)} blocked={F(f, at(scene, 3, 0.3), 8)} blockedIdx={2} />
      <MiniSplit gs={C2a} x={cx} y={yC2a} o={F(f, at(scene, 3, 0.45), 14)} />
      <MiniSplit gs={C2b} x={cx} y={yC2b} o={F(f, at(scene, 3, 0.58), 14)} />
      <Tag x={930} y={yC2a - 8} bg={C.card} color={GC[0]} size={48} o={F(f, at(scene, 3, 0.5), 12)} style={{ border: `3px solid ${GC[0]}` }}>4 joins 1</Tag>
      <Tag x={930} y={yC2b + 100} bg={C.card} color={GC[1]} size={48} o={F(f, at(scene, 3, 0.6), 12)} style={{ border: `3px solid ${GC[1]}` }}>4 joins 2</Tag>
      <Tag x={1590} y={yC2a + 100} bg={GC[1]} size={52} o={F(f, at(scene, 3, 0.88), 12)}>2 ways</Tag>
      {/* total */}
      <div style={{ position: 'absolute', left: 1480, top: 400, transform: `scale(${pop(f, at(scene, 4, 0.15))})`, transformOrigin: 'center' }}>
        {f >= at(scene, 4, 0.15) && <div style={{ background: C.green, color: '#fff', borderRadius: 30, padding: '12px 36px', fontSize: 72, fontWeight: 900, whiteSpace: 'nowrap' }}>1 + 2 = 3</div>}
      </div>
      {s4 < 0 && null}
    </>
  );
};

const TX = 330;
const TY = 105;
const Table: React.FC<{ scene: Scene }> = ({ scene }) => {
  const f = useCurrentFrame();
  const s1 = at(scene, 1, 0);
  const small = vis(f, at(scene, 1, 0.78), at(scene, 2, 0), 12, 8);
  const col4 = vis(f, at(scene, 2, 0.35), at(scene, 3, 0), 12, 8);
  const tgt = F(f, at(scene, 3, 0), 12);
  const s5 = at(scene, 5, 0);
  const rev = revAt(f, (r, c) => {
    if (r < 4) return s1 + 8 + (r * 4 + c) * 2;
    if (r === 4) return c === 2 ? at(scene, 5, 0.85) : at(scene, 5, 0.95) + c * 4;
    return null;
  });
  const hl: Hl[] = [];
  if (small > 0) hl.push({ r: 3, c: 2, color: C.green, o: small });
  if (tgt > 0) hl.push({ r: 4, c: 2, color: INK, o: tgt });
  const a1 = F(f, at(scene, 3, 0.2), 20);
  const a2 = F(f, at(scene, 4, 0.15), 20);
  return (
    <>
      <Tbl x={TX} y={TY} axis grid={F(f, at(scene, 0, 0.2), 20)} labels={F(f, s1, 12)} rev={rev} q={[[4, 2]]} hl={hl} colHl={col4}
        arrows={[{ from: [3, 1], to: [4, 2], color: GC[0], o: a1 }, { from: [3, 2], to: [4, 2], color: GC[1], o: a2 }]} />
      <Card x={1090} y={150} w={790} h={150} o={small} border={C.green}>
        <div style={{ padding: '18px 30px', fontSize: 46, fontWeight: 800, textAlign: 'center', lineHeight: 1.25 }}>4 numbers, 3 groups: <span style={{ color: C.green }}>3</span><br />our small case</div>
      </Card>
      <Card x={1090} y={150} w={790} h={150} o={col4} border={GC[1]}>
        <div style={{ padding: '18px 30px', fontSize: 46, fontWeight: 800, textAlign: 'center', lineHeight: 1.25 }}>never more than<br /><span style={{ color: GC[1] }}>4 columns</span></div>
      </Card>
      <Tag x={1370} y={390} bg={GC[0]} size={46} o={F(f, at(scene, 3, 0.3), 12)}>↖ new group</Tag>
      <Tag x={1500} y={490} bg={GC[1]} size={46} o={F(f, at(scene, 4, 0.2), 12)}>↑ × (groups − 1)</Tag>
      <div style={{ position: 'absolute', left: 1100, top: 590, ...fadeUp(f, at(scene, 5, 0.3)) }}>
        {f >= at(scene, 5, 0.3) && <Tex tex={'\\textcolor{#7b61ff}{3 \\times 2} + \\textcolor{#0cc281}{1} = 7'} size={76} />}
      </div>
      {s5 < 0 && null}
    </>
  );
};

const Fill: React.FC<{ scene: Scene }> = ({ scene }) => {
  const f = useCurrentFrame();
  const s1 = at(scene, 1, 0);
  const s4 = at(scene, 4, 0);
  const W = [at(scene, 0, 0.1), at(scene, 0, 0.3), at(scene, 0, 0.5), at(scene, 0, 0.7)];
  const CELL: [number, number][] = [[5, 2], [5, 3], [6, 2], [7, 2]];
  const WORK = ['\\textcolor{#7b61ff}{7 \\times 2} + \\textcolor{#0cc281}{1} = 15', '\\textcolor{#7b61ff}{6 \\times 3} + \\textcolor{#0cc281}{7} = 25', '\\textcolor{#7b61ff}{15 \\times 2} + \\textcolor{#0cc281}{1} = 31', '\\textcolor{#7b61ff}{31 \\times 2} + \\textcolor{#0cc281}{1} = 63'];
  const WE = [W[1], W[2], W[3], s1];
  const rev = revAt(f, (r, c) => {
    if (r < 5) return -20;
    if (r === 6 && c === 3) return at(scene, 1, 0.8);
    if (r === 7 && c === 3) return at(scene, 3, 0.85);
    const k = CELL.findIndex((q) => q[0] === r && q[1] === c);
    if (k >= 0) return W[k] + 4;
    return at(scene, 0, 0.02) + (r - 5) * 3 + c * 2;
  });
  const hl: Hl[] = [];
  const arrows: TArr[] = [];
  CELL.forEach(([r, c], k) => {
    const o = vis(f, W[k], WE[k], 8, 8);
    if (o > 0) {
      hl.push({ r, c, color: INK, o }, { r: r - 1, c, color: GC[1], o }, { r: r - 1, c: c - 1, color: GC[0], o });
      arrows.push({ from: [r - 1, c], to: [r, c], color: GC[1], o: F(f, W[k] + 2, 12) }, { from: [r - 1, c - 1], to: [r, c], color: GC[0], o: F(f, W[k] + 5, 12) });
    }
  });
  const s2 = at(scene, 2, 0);
  const s3 = at(scene, 3, 0);
  const h1 = vis(f, s1 + 4, s2, 12, 10);
  const h2 = vis(f, s2 + 4, s3, 12, 10);
  if (h1 > 0) hl.push({ r: 5, c: 3, color: GC[1], o: h1 }, { r: 5, c: 2, color: GC[0], o: h1 }, { r: 6, c: 3, color: INK, o: h1 });
  if (h2 > 0) hl.push({ r: 6, c: 3, color: GC[1], o: h2 }, { r: 6, c: 2, color: GC[0], o: h2 }, { r: 7, c: 3, color: INK, o: h2 });
  if (h1 > 0) arrows.push({ from: [5, 3], to: [6, 3], color: GC[1], o: F(f, s1 + 8, 16) }, { from: [5, 2], to: [6, 3], color: GC[0], o: F(f, s1 + 12, 16) });
  if (h2 > 0) arrows.push({ from: [6, 3], to: [7, 3], color: GC[1], o: F(f, s2 + 8, 16) }, { from: [6, 2], to: [7, 3], color: GC[0], o: F(f, s2 + 12, 16) });
  const ans = at(scene, 4, 0.9);
  const work = 1 - F(f, s4, 8);
  return (
    <>
      <Tbl x={TX} y={TY} axis rev={rev} q={[[6, 3], [7, 3]]} hl={hl} arrows={arrows} />
      {WORK.map((t, k) => {
        const o = vis(f, W[k], WE[k], 8, 8);
        return o > 0 ? <div key={k} style={{ position: 'absolute', left: 1100, top: 190, opacity: o }}><Tex tex={t} size={70} /></div> : null;
      })}
      <div style={{ position: 'absolute', left: 1100, top: 190, opacity: work * F(f, s1 + 20, 10) }}>
        {f >= s1 && <Tex tex={'\\textcolor{#7b61ff}{25 \\times 3} + \\textcolor{#0cc281}{15} = 90'} size={70} />}
      </div>
      <div style={{ position: 'absolute', left: 1100, top: 340, opacity: work * F(f, s2 + 20, 10) }}>
        {f >= s2 && <Tex tex={'\\textcolor{#7b61ff}{90 \\times 3} + \\textcolor{#0cc281}{31}'} size={70} />}
      </div>
      <div style={{ position: 'absolute', left: 1100, top: 470, opacity: work * F(f, s3 + 6, 10) }}>
        {f >= s3 && <Tex tex={'= 270 + 31'} size={70} />}
      </div>
      <div style={{ position: 'absolute', left: 1100, top: 600, opacity: work * F(f, at(scene, 3, 0.75), 10) }}>
        {f >= at(scene, 3, 0.75) && <Tex tex={'= 301'} size={84} color={INK} />}
      </div>
      {/* answer */}
      {[0, 1, 2].map((i) => <Chip key={i} x={[1230, 1480, 1730][i]} y={560} i={i} o={F(f, s4 + 4, 12)} lit={0} green={i === 2 && f >= ans} dim={i !== 2 && f >= ans} size={48} />)}
      {[3, 4].map((i) => <Chip key={i} x={[1350, 1640][i - 3]} y={650} i={i} o={F(f, s4 + 4, 12)} dim={f >= ans} size={48} />)}
      <Answer x={1480} y={330} value="301" start={ans} chime={CHIME} />
      <Confetti x={1480} y={330} start={ans} seed={7} />
    </>
  );
};

const Match: React.FC<{ scene: Scene }> = ({ scene }) => {
  const f = useCurrentFrame();
  const s1 = at(scene, 1, 0);
  const s2 = at(scene, 2, 0);
  const s3 = at(scene, 3, 0);
  const s4 = at(scene, 4, 0);
  const s5 = at(scene, 5, 0);
  const s6 = at(scene, 6, 0);
  const topX = (i: number) => 560 + (i - 1) * 120;
  const botX = (n: number) => 560 + (n - 2) * 120;
  const yT = 185;
  const yB = 335;
  const demo = 1 - F(f, s6, 10);
  const in1 = F(f, s2 + 10, 20);
  const hov = (cx: number, ys: number) => ys;
  void hov;
  return (
    <>
      <Txt x={40} y={yT - 30} size={44} color={GC[1]} align="left" w={330} o={F(f, 0, 12)}>No rule</Txt>
      <Txt x={40} y={yB - 30} size={44} color={GC[0]} align="left" w={380} o={F(f, 6, 12)}>Neighbor rule</Txt>
      {[1, 2, 3, 4, 5, 6, 7].map((i) => <Tok key={i} x={topX(i)} y={yT} n={i} size={96} font={52} o={F(f, 4 + i * 2, 10)} />)}
      {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => {
        const y = n === 1 ? lerp(yB, yB, in1) : yB;
        return <Tok key={n} x={botX(n)} y={y} n={n} size={96} font={52} color={n === 1 && in1 > 0.5 ? GC[0] : undefined} o={F(f, 8 + n * 2, 10)} />;
      })}
      <Bub x={botX(1) - 66} y={yB - 66} w={132} h={132} color={GC[0]} o={in1} />
      <Tag x={botX(1)} y={yB + 88} bg={GC[0]} size={48} o={F(f, s2 + 24, 12)}>head start</Tag>
      <Stage>
        {[1, 2, 3, 4, 5, 6, 7].map((i) => (
          <Arr key={i} x1={topX(i)} y1={yT + 54} x2={topX(i)} y2={yB - 54} color={GC[2]} w={6} head={18} o={F(f, s3 + 6 + i * 8, 10)} />
        ))}
      </Stage>
      {/* left demo: no rule */}
      <Tok x={480} y={530} n={3} size={96} font={52} o={demo * F(f, s1, 12)} />
      <Bub x={270} y={610} w={120} h={100} color={GC[0]} o={demo * F(f, s1 + 6, 12)} />
      <Tok x={330} y={660} n={1} size={84} font={50} color={GC[0]} o={demo * F(f, s1 + 6, 12)} />
      <Bub x={420} y={610} w={120} h={100} color={GC[1]} o={demo * F(f, s1 + 10, 12)} />
      <Tok x={480} y={660} n={2} size={84} font={50} color={GC[1]} o={demo * F(f, s1 + 10, 12)} />
      <Bub x={570} y={610} w={120} h={100} color={GC[2]} dashed o={demo * F(f, s1 + 14, 12)} label="new" />
      <Stage>
        {[330, 480, 630].map((x, i) => <Arr key={i} x1={480} y1={578} x2={x} y2={600} color={MUTED} w={5} head={16} o={demo * F(f, s1 + 22 + i * 6, 10)} />)}
      </Stage>
      {/* right demo: neighbor rule */}
      <Tok x={1330} y={530} n={4} size={96} font={52} o={demo * F(f, s4, 12)} />
      {[0, 1, 2].map((i) => (
        <React.Fragment key={i}>
          <Bub x={1105 - 60 + i * 150} y={610} w={120} h={100} color={GC[i]} o={demo * F(f, s4 + 4 + i * 4, 12)} blocked={i === 2 ? F(f, s4 + 24, 10) : 0} />
          <Tok x={1105 + i * 150} y={660} n={i + 1} size={84} font={50} color={GC[i]} o={demo * F(f, s4 + 4 + i * 4, 12)} />
        </React.Fragment>
      ))}
      <Bub x={1555 - 60} y={610} w={120} h={100} color={GC[3]} dashed o={demo * F(f, s4 + 16, 12)} label="new" />
      <Stage>
        {[1105, 1255, 1405, 1555].map((x, i) => <Arr key={i} x1={1330} y1={578} x2={x} y2={600} color={i === 2 ? RED : MUTED} dash={i === 2 ? '8 6' : undefined} w={5} head={16} o={demo * F(f, s4 + 20 + i * 5, 10)} />)}
      </Stage>
      <Txt x={888} y={600} size={48} color={GC[0]} o={demo * vis(f, s4 + 6, s5, 12, 8)} w={340}>+1 group</Txt>
      <Txt x={888} y={655} size={48} color={RED} o={demo * vis(f, s4 + 20, s5, 12, 8)} w={340}>−1 blocked</Txt>
      <Txt x={888} y={590} size={130} weight={900} color={C.green} o={demo * F(f, s5 + 20, 12)} w={200}>=</Txt>
      <Txt x={480} y={722} size={48} color={INK} o={demo * F(f, s5 + 8, 12)} w={500}>2 old + new<br />= 3 choices</Txt>
      <Txt x={1330} y={722} size={48} color={INK} o={demo * F(f, s5 + 14, 12)} w={680}>3 old − 1 blocked + new<br />= 3 choices</Txt>
      {/* equation */}
      <SplitCard x={500} y={650} big="1 to 8" small="4 groups, no neighbors" w={720} h={210} o={F(f, s6 + 6, 14)} />
      <Txt x={960} y={590} size={140} weight={900} o={F(f, s6 + 14, 12)} w={200}>=</Txt>
      <SplitCard x={1420} y={650} big="1 to 7" small="3 groups, any way" w={720} h={210} o={F(f, s6 + 14, 14)} />
    </>
  );
};

const BOX_W = 310;
const BX0 = 40;
const BY = 370;
const boxX = (b: number) => BX0 + b * (BOX_W + 20);
const slotPos = (b: number, k: number): [number, number] => [boxX(b) + 3 + 38 + (k % 4) * 76, BY + 120 + Math.floor(k / 4) * 84];
const assignPos = (as: number[]) => {
  const cnt = [0, 0, 0];
  return as.map((b) => slotPos(b, cnt[b]++));
};
const A1 = [0, 1, 2, 0, 2, 1, 0];
const A2 = [1, 2, 1, 2, 2, 1, 1];
const A3 = [0, 0, 0, 0, 0, 0, 0];
const A4 = [0, 1, 2, 0, 1, 2, 0];
const P1 = assignPos(A1);
const P2 = assignPos(A2);
const P3 = assignPos(A3);
const P4 = assignPos(A4);

const Incl: React.FC<{ scene: Scene }> = ({ scene }) => {
  const f = useCurrentFrame();
  const s1 = at(scene, 1, 0);
  const s2 = at(scene, 2, 0);
    const s3 = at(scene, 4, 0);
  const s4 = at(scene, 5, 0);
  const s5 = at(scene, 6, 0);
  const s6 = at(scene, 7, 0);
  const rowX = (n: number): [number, number] => [525 + (n - 4) * 105, 190];
  const crossA = vis(f, s2 + 20, s3, 12, 10);
  const pick = vis(f, at(scene, 2, 0.4), at(scene, 2, 0.65), 12, 8);
  const crossBC = vis(f, s3 + 20, s4, 12, 10);
  const ok = F(f, s4 + 20, 12);
  const tokPos = (i: number): [number, number] => {
    const a = F(f, s1 + i * 5, 24);
    const b = F(f, s2 + 4 + i * 3, 22);
    const c = F(f, s3 + 4 + i * 3, 22);
    const d = F(f, s4 + 4 + i * 3, 22);
    const R = rowX(i + 1);
    let x = lerp(R[0], P1[i][0], a);
    let y = lerp(R[1], P1[i][1], a) - 50 * Math.sin(Math.PI * a);
    x = lerp(x, P2[i][0], b); y = lerp(y, P2[i][1], b);
    x = lerp(x, P3[i][0], c); y = lerp(y, P3[i][1], c);
    x = lerp(x, P4[i][0], d); y = lerp(y, P4[i][1], d);
    return [x, y];
  };
  const rows: { s: number; label: string; tex: string; color?: string; y: number }[] = [
    { s: at(scene, 1, 0.55), label: 'every pick', tex: '3^7 = 2187', y: 150 },
    { s: at(scene, 3, 0.3), label: 'empty box:\n3 × 2 each', tex: '-\\,3 \\times 2^7 = -384', y: 270 },
    { s: at(scene, 4, 0.55), label: 'taken out twice', tex: '+\\,3', y: 390 },
    { s: at(scene, 5, 0.5), label: 'every box used', tex: '= 1806', y: 510 },
    { s: at(scene, 6, 0.6), label: 'labels shuffled', tex: '1806 \\div 6 = 301', y: 630, color: C.green },
  ];
  return (
    <>
      {[0, 1, 2].map((b) => (
        <React.Fragment key={b}>
          <Bub x={boxX(b)} y={BY} w={BOX_W} h={250} color={GC[b]} o={F(f, 4 + b * 4, 14)} />
          <div style={{ position: 'absolute', left: boxX(b) + 20, top: BY + 8, fontSize: 56, fontWeight: 900, color: GC[b], opacity: F(f, 4 + b * 4, 14) }}>{'ABC'[b]}</div>
        </React.Fragment>
      ))}
      {[0, 1, 2, 3, 4, 5, 6].map((i) => {
        const [x, y] = tokPos(i);
        return <Tok key={i} x={x} y={y} n={i + 1} size={70} font={46} o={F(f, 2 + i * 2, 10)} />;
      })}
      <Stage>
        <g opacity={crossA}>
          <line x1={boxX(0) + 20} y1={BY + 20} x2={boxX(0) + BOX_W - 20} y2={BY + 230} stroke={RED} strokeWidth={10} strokeLinecap="round" />
          <line x1={boxX(0) + BOX_W - 20} y1={BY + 20} x2={boxX(0) + 20} y2={BY + 230} stroke={RED} strokeWidth={10} strokeLinecap="round" />
        </g>
        {[1, 2].map((b) => (
          <g key={b} opacity={crossBC}>
            <line x1={boxX(b) + 20} y1={BY + 20} x2={boxX(b) + BOX_W - 20} y2={BY + 230} stroke={RED} strokeWidth={10} strokeLinecap="round" />
            <line x1={boxX(b) + BOX_W - 20} y1={BY + 20} x2={boxX(b) + 20} y2={BY + 230} stroke={RED} strokeWidth={10} strokeLinecap="round" />
          </g>
        ))}
      </Stage>
      <Tag x={boxX(0) + 190} y={BY + 290} bg={RED} size={44} o={crossA}>box A left empty</Tag>
      <Tag x={500} y={BY + 372} bg={INK} size={48} o={pick}>3 ways to pick the empty box</Tag>
      <Tag x={500} y={BY + 372} bg={GC[1]} size={48} o={vis(f, at(scene, 2, 0.65), s3, 12, 10)}>each number: 2 other boxes</Tag>
      <Tag x={boxX(1) + 175} y={BY + 290} bg={RED} size={40} o={crossBC}>B and C empty: out twice</Tag>
      {[0, 1, 2].map((b) => <Tag key={b} x={boxX(b) + 155} y={BY + 290} bg={C.green} size={40} o={ok * (1 - F(f, s5, 8))}>✓ used</Tag>)}
      {/* label shuffles */}
      {['ABC', 'ACB', 'BAC', 'BCA', 'CAB', 'CBA'].map((t, i) => (
        <Tag key={t} x={140 + (i % 3) * 270} y={690 + Math.floor(i / 3) * 80} bg={C.card} color={INK} size={46} o={vis(f, s5 + 10 + i * 8, s6, 10, 8)} style={{ border: `3px solid ${C.line}` }}>{t}</Tag>
      ))}
      <Card x={60} y={640} w={940} h={190} o={F(f, s6, 14)} border={C.primary}>
        <div style={{ padding: '22px 30px', fontSize: 48, fontWeight: 800, textAlign: 'center', lineHeight: 1.25 }}>No-neighbor rule? Shrink by one, then count freely.</div>
      </Card>
      {rows.map((r, i) => (
        <div key={i} style={{ position: 'absolute', left: 1050, top: r.y, display: 'flex', alignItems: 'center', gap: 22, whiteSpace: 'nowrap', ...fadeUp(f, r.s) }}>
          <div style={{ width: 280, fontSize: 36, fontWeight: 800, color: MUTED, whiteSpace: 'pre-line', lineHeight: 1.15 }}>{r.label}</div>
          <Tex tex={r.tex} size={r.color ? 64 : 58} color={r.color ?? INK} />
        </div>
      ))}
    </>
  );
};

const TrapCard: React.FC<{ y: number; o: number; ch: number; title: string; sub: string; tag?: React.ReactNode }> = ({ y, o, title, sub, tag }) => (
  <Card x={60} y={y} w={1060} h={160} o={o} border={RED} style={{ padding: '14px 30px', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
    <div style={{ fontSize: 58, fontWeight: 900, color: RED, lineHeight: 1.05 }}>{title}</div>
    <div style={{ fontSize: 40, fontWeight: 700, color: INK, lineHeight: 1.2, marginTop: 4 }}>{sub}</div>
    {tag}
  </Card>
);

const Traps: React.FC<{ scene: Scene }> = ({ scene }) => {
  const f = useCurrentFrame();
  const s3 = at(scene, 3, 0);
  const s4 = at(scene, 4, 0);
  const tblO = F(f, s3, 14);
  const h90 = vis(f, s3 + 24, s4, 12, 10);
  const h63 = vis(f, s4 + 20);
  const hl: Hl[] = [];
  if (h90 > 0) hl.push({ r: 6, c: 3, color: RED, o: h90 });
  if (h63 > 0) hl.push({ r: 7, c: 2, color: RED, o: h63 }, { r: 7, c: 3, color: C.green, o: h63 });
  return (
    <>
      <TrapCard y={125} o={F(f, at(scene, 0, 0.05), 14)} ch={0} title="E  1701" sub="every split of 1 to 8 into 4 groups, rule ignored" />
      <TrapCard y={305} o={F(f, at(scene, 1, 0.05), 14)} ch={1} title="D  350" sub="1 to 7 into 4 groups" />
      <div style={{ position: 'absolute', left: 610, top: 330, display: 'flex', gap: 24, alignItems: 'center', fontSize: 52, fontWeight: 900, opacity: F(f, at(scene, 2, 0.12), 12) }}>
        <span style={{ color: C.green }}>8 → 7 ✓</span>
        <span style={{ color: RED }}>4 → 3 ✗</span>
      </div>
      <TrapCard y={485} o={F(f, s3 + 4, 14)} ch={2} title="B  90" sub="7 numbers, 4 groups: one number early" />
      <TrapCard y={665} o={F(f, s4 + 4, 14)} ch={3} title="A  63" sub="8 numbers, but only 3 groups" />
      <div style={{ opacity: tblO }}>
        <Tbl x={1160} y={130} s={0.96} rev={() => 1} hl={hl} />
      </div>
    </>
  );
};

const Variant: React.FC<{ scene: Scene }> = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Card x={200} y={170} w={1520} h={260} o={F(f, 4, 14)} border={GC[1]}>
        <div style={{ padding: '30px 50px', fontSize: 66, fontWeight: 800, lineHeight: 1.25, textAlign: 'center' }}>Split 1 to 7 into 3 groups, no two consecutive numbers together.</div>
      </Card>
      {[1, 2, 3, 4, 5, 6, 7].map((n) => <Tok key={n} x={960 + (n - 4) * 140} y={640} n={n} o={F(f, 14 + n * 3, 10)} />)}
    </>
  );
};

const Try2: React.FC<{ scene: Scene }> = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Card x={70} y={170} w={1000} h={400} o={F(f, 0, 12)} border={GC[1]}>
        <div style={{ padding: '30px 40px', fontSize: 58, fontWeight: 800, lineHeight: 1.25, textAlign: 'center' }}>Split 1 to 7 into 3 groups, no two consecutive numbers together.</div>
      </Card>
      {[1, 2, 3, 4, 5, 6, 7].map((n) => <Tok key={n} x={160 + (n - 1) * 135} y={700} n={n} o={F(f, 6, 10)} />)}
      <Countdown scene={scene} seconds={5} x={1480} y={540} tick={TICK} />
    </>
  );
};

const VBX = 60;
const VBY = 360;
const vbx = (b: number) => VBX + b * (BOX_W + 20);
const vslot = (b: number, k: number): [number, number] => [vbx(b) + 41 + (k % 4) * 76, VBY + 120 + Math.floor(k / 4) * 84];
const vassign = (as: number[]) => {
  const cnt = [0, 0];
  return as.map((b) => vslot(b, cnt[b]++));
};
const VP1 = vassign([0, 1, 0, 1, 1, 0]);
const VP2 = vassign([1, 1, 1, 1, 1, 1]);
const VP3 = vassign([0, 0, 0, 0, 0, 0]);

const VariantSol: React.FC<{ scene: Scene }> = ({ scene }) => {
  const f = useCurrentFrame();
  const s1 = at(scene, 1, 0);
  const s2 = at(scene, 2, 0);
  const s3 = at(scene, 3, 0);
  const rowX = (n: number): [number, number] => [380 + (n - 3.5) * 100, 305];
  const xa = vis(f, s2 + 14, at(scene, 2, 0.5), 12, 8);
  const xb = vis(f, at(scene, 2, 0.55), s3, 12, 10);
  const tokPos = (i: number): [number, number] => {
    const a = F(f, s1 + 6 + i * 6, 22);
    const b = F(f, s2 + 4, 20);
    const c = F(f, at(scene, 2, 0.5), 20);
    const d = F(f, s3 + 4, 20);
    const R = rowX(i + 1);
    let x = lerp(R[0], VP1[i][0], a);
    let y = lerp(R[1], VP1[i][1], a) - 50 * Math.sin(Math.PI * a);
    x = lerp(x, VP2[i][0], b); y = lerp(y, VP2[i][1], b);
    x = lerp(x, VP3[i][0], c); y = lerp(y, VP3[i][1], c);
    x = lerp(x, VP1[i][0], d); y = lerp(y, VP1[i][1], d);
    return [x, y];
  };
  const hl: Hl[] = [{ r: 6, c: 2, color: C.green, o: vis(f, s3 + 30) }];
  const rowsT = [
    { s: at(scene, 1, 0.7), tex: '2^6 = 64', y: 380, c: INK },
    { s: at(scene, 2, 0.75), tex: '64 - 2 = 62', y: 490, c: INK },
    { s: at(scene, 3, 0.55), tex: '62 \\div 2 = 31', y: 600, c: C.green },
  ];
  const end = at(scene, 3, 0.9);
  return (
    <>
      <SplitCard x={330} y={190} big="1 to 7, 3 groups" small="no neighbors" w={540} h={150} big2={46} small2={38} o={F(f, 0, 14)} />
      <Txt x={640} y={130} size={90} weight={900} o={F(f, 12, 12)} w={120}>=</Txt>
      <SplitCard x={950} y={190} big="1 to 6, 2 groups" small="any way" w={540} h={150} big2={46} small2={38} o={F(f, 8, 14)} />
      {[0, 1].map((b) => (
        <React.Fragment key={b}>
          <Bub x={vbx(b)} y={VBY} w={BOX_W} h={250} color={GC[b]} o={F(f, s1, 14)} blocked={b === 0 ? xa : b === 1 ? xb : 0} />
          <div style={{ position: 'absolute', left: vbx(b) + 20, top: VBY + 8, fontSize: 56, fontWeight: 900, color: GC[b], opacity: F(f, s1, 14) }}>{'AB'[b]}</div>
        </React.Fragment>
      ))}
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const [x, y] = tokPos(i);
        return <Tok key={i} x={x} y={y} n={i + 1} size={70} font={46} o={F(f, s1 + i * 3, 8)} />;
      })}
      <Tag x={vbx(0) + 155} y={VBY + 290} bg={RED} size={48} o={xa}>A empty</Tag>
      <Tag x={vbx(1) + 155} y={VBY + 290} bg={RED} size={48} o={xb}>B empty</Tag>
      {['A B', 'B A'].map((t, i) => <Tag key={t} x={130 + i * 250} y={730} bg={C.card} color={INK} size={46} o={F(f, s3 + 10 + i * 10, 10)} style={{ border: `3px solid ${C.line}` }}>{t}</Tag>)}
      {rowsT.map((r, i) => (
        <div key={i} style={{ position: 'absolute', left: 740, top: r.y, whiteSpace: 'nowrap', ...fadeUp(f, r.s) }}>
          <Tex tex={r.tex} size={i === 2 ? 66 : 60} color={r.c} />
        </div>
      ))}
      <div style={{ opacity: F(f, s3 + 14, 14) }}>
        <Tbl x={1215} y={180} s={0.96} rev={() => 1} hl={hl} />
      </div>
      <Sequence from={end} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
    </>
  );
};

const Recap: React.FC<{ scene: Scene }> = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Card x={160} y={190} w={1600} h={470} o={F(f, 0, 16)} border={C.primary}>
        <div style={{ padding: '36px 50px', textAlign: 'center' }}>
          <div style={{ fontSize: 84, fontWeight: 900, color: C.primary, lineHeight: 1.1 }}>No neighbors? Build in order.</div>
          <div style={{ fontSize: 60, fontWeight: 800, marginTop: 26, lineHeight: 1.25, ...fadeUp(f, at(scene, 1, 0)) }}>Each number loses one choice:<br />one fewer number, one fewer group.</div>
          <div style={{ marginTop: 26, display: 'inline-flex', alignItems: 'center', gap: 30, fontSize: 56, fontWeight: 900, color: GC[1], ...fadeUp(f, at(scene, 1, 0.4)) }}>
            <span>1 to 8, 4 groups</span><span style={{ color: INK }}>→</span><span>1 to 7, 3 groups</span>
          </div>
        </div>
      </Card>
      <SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  place: Place,
  small: Small,
  table: Table,
  fill: Fill,
  match: Match,
  incl: Incl,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10 Practice" /> : null;

// YouTube thumbnail (`<slug>-thumb`): tokens 1 to 8 in four bubbles, tokens 3 and 4 kept apart. No answer, no choices.
export const Thumb: React.FC = () => {
  const slot = 112;
  const mk = (gs: number[][], x0: number, y: number, gis: number[]) => {
    let x = x0;
    return gs.map((g, k) => {
      const w = g.length * slot + 24;
      const bx = x;
      x += w + 26;
      return (
        <React.Fragment key={k}>
          <Bub x={bx} y={y} w={w} h={140} color={GC[gis[k]]} />
          {g.map((n, j) => <Tok key={n} x={bx + 12 + slot * (j + 0.5)} y={y + 70} n={n} color={GC[gis[k]]} size={100} font={62} />)}
        </React.Fragment>
      );
    });
  };
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a">Rule Costs</span>, <span key="b"><span style={{ color: C.violet }}>One?</span></span>]}>
      <div style={{ position: 'relative', width: 680, height: 600 }}>
        <div style={{ position: 'absolute', left: -40, top: 0 }}>
          {mk([[1, 4, 7], [2, 5]], 20, 30, [0, 1])}
          {mk([[3, 8], [6]], 20, 200, [2, 3])}
        </div>
        <Tok x={170} y={500} n={3} color={GC[2]} size={110} font={68} />
        <div style={{ position: 'absolute', left: 235, top: 495, width: 210, height: 12, background: RED, borderRadius: 6, opacity: 0.9 }} />
        <XMark x={340} y={501} size={74} />
        <Tok x={510} y={500} n={4} color={GC[0]} size={110} font={68} />
      </div>
    </ThumbFrame>
  );
};
