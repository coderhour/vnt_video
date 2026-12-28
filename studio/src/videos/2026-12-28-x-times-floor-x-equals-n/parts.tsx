import React from 'react';
import { Easing, interpolate, useCurrentFrame } from 'remotion';
import { clamp, ease } from '../../lib/anim';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { Sequence, Audio } from 'remotion';
import { C } from '../../lib/theme';
import { staticFile } from 'remotion';
import { type Scene } from '../../lib/Explainer';
import WORDS from './words.json';

export const SLUG = '2026-12-28-x-times-floor-x-equals-n';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
export const NEVER = 1e9;
/** Scene-relative frame of the nth time a word is spoken in line i (words.json); an unknown word throws. */
export const W = (s: Scene, i: number, word: string, nth = 0) => {
  const hits = ((WORDS as unknown as Record<string, [string, number][]>)[`${s.id}:${i}`] ?? []).filter(([w]) => w === word);
  if (!hits[nth]) throw new Error(`${s.id}:${i} never says "${word}" (${nth})`);
  return s.lines[i].from + hits[nth][1];
};
export const Svg = Stage;
/** Eased value through keyframes [frame, value] (the spinning line's slope). */
export const keys = (f: number, k: [number, number][]) => interpolate(f, k.map((a) => a[0]), k.map((a) => a[1]), { ...clamp, easing: Easing.inOut(Easing.ease) });
export const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));


export const Lbl: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; w?: number; align?: 'left' | 'center' | 'right'; weight?: number; children: React.ReactNode }> = ({ x, y, start, end, color = C.ink, size = 48, w = 800, align = 'left', weight = 800, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const left = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
  return <div style={{ position: 'absolute', left, top: y, width: w, textAlign: align, fontSize: size, fontWeight: weight, color, opacity: o, transform: `translateY(${(1 - o) * 12}px)`, whiteSpace: 'nowrap', lineHeight: 1.2 }}>{children}</div>;
};

export const TexAt: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; w?: number; align?: 'left' | 'center' }> = ({ x, y, start, end, tex, size = 64, color = C.ink, w = 900, align = 'center' }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: align === 'center' ? x - w / 2 : x, top: y, width: w, textAlign: align, opacity: o, transform: `translateY(${(1 - o) * 14}px)`, whiteSpace: 'nowrap' }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

export const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; solid?: boolean; children: React.ReactNode }> = ({ x, y, start, end, color, size = 44, solid, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `translateY(${(1 - o) * 14}px)`, whiteSpace: 'nowrap', background: solid ? color : '#fff', color: solid ? '#fff' : color, border: `4px solid ${color}`, borderRadius: 999, padding: '4px 26px', fontSize: size, fontWeight: 900 }}>
      {children}
    </div>
  );
};

export const Mk: React.FC<{ x: number; y: number; ok: boolean; start: number; size?: number }> = ({ x, y, ok, start, size = 56 }) => {
  const f = useCurrentFrame();
  const s = ease(f, start, 10);
  if (s <= 0.01) return null;
  const col = ok ? C.green : C.red;
  return (
    <svg style={{ position: 'absolute', left: x, top: y, transform: `scale(${s})` }} width={size} height={size} viewBox="0 0 54 54">
      <circle cx={27} cy={27} r={27} fill={col} />
      {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M16 16 L38 38 M38 16 L16 38" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
    </svg>
  );
};

export const Card: React.FC<{ x: number; y: number; w: number; start: number; end?: number; border?: string; bg?: string; size?: number; children: React.ReactNode }> = ({ x, y, w, start, end, border, bg = '#fff', size = 44, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: bg, borderRadius: 28, padding: '16px 34px', fontSize: size, fontWeight: 800, lineHeight: 1.3, border: border ? `5px solid ${border}` : undefined, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: o, transform: `translateY(${(1 - o) * 14}px)` }}>
      {children}
    </div>
  );
};


// ---------------------------------------------------------------- floor strip (x line on top, product line below)
export const GREEN = C.primary;
export const PURPLE = C.violet;
export type StripProps = {
  cx: number; y: number; neg?: boolean; floorN: number;
  xTicks: string[]; pTicks: string[]; // 4 ticks each, left to right (x line / product line)
  tX: number; tP: number; tTicks?: number; // frames: x line, product line, middle ticks lit
  slide?: number; // 0..1: dot slides along x, product follows (stops at the open end)
  tOpenX: number; tOpenP: number; // frames: the open end's labels
  hit?: [number, number];
};
export const Strip: React.FC<StripProps> = ({ cx, y, neg, xTicks, pTicks, tX, tP, tTicks = NEVER, tOpenX, tOpenP, slide, hit = [0, 1, 2] }) => {
  const f = useCurrentFrame();
  const col = neg ? PURPLE : GREEN;
  const px = (i: number) => cx - 250 + (i * 500) / 3;
  const y2 = y + 220;
  const oX = ease(f, tX, 10), oP = ease(f, tP, 10), oT = ease(f, tTicks, 10);
  const line = (yy: number, o: number, labels: string[], lit: boolean) => (
    <g opacity={o}>
      <line x1={px(0)} y1={yy} x2={px(0) + (px(3) - px(0)) * Math.min(1, o * 1.4)} y2={yy} stroke={col} strokeWidth={14} strokeLinecap="round" />
      <circle cx={px(0)} cy={yy} r={14} fill={col} />
      <circle cx={px(3)} cy={yy} r={12} fill="#fff" stroke={col} strokeWidth={6} />
      {[0, 1, 2, 3].map((i) => <line key={i} x1={px(i)} y1={yy - 18} x2={px(i)} y2={yy + 18} stroke={lit && hit.includes(i) ? col : C.muted} strokeWidth={lit && hit.includes(i) ? 7 : 3} opacity={0.9} />)}
    </g>
  );
  const tick = (yy: number, labels: string[], o: number, lit: boolean, tOpen: number) => (
    <g opacity={o}>
      {labels.map((l, i) => (
        <foreignObject key={i} x={px(i) - 90} y={yy + 20} width={180} height={150} style={{ overflow: 'visible' }}>
          <div style={{ textAlign: 'center', whiteSpace: 'nowrap', color: lit && hit.includes(i) ? col : C.ink, fontWeight: 900, opacity: i === 3 ? ease(f, tOpen, 8) : i > 0 ? oT : 1 }}><Tex tex={l} size={56} /></div>
        </foreignObject>
      ))}
    </g>
  );
  const sl = slide ?? 0;
  return (
    <g>
      {[0, 1, 2, 3].map((i) => <line key={i} x1={px(i)} y1={y} x2={px(i)} y2={y2} stroke={C.line} strokeWidth={3} strokeDasharray="6 8" opacity={Math.min(oX, oP)} />)}
      {line(y, oX, xTicks, false)}
      {tick(y, xTicks, oX, false, tOpenX)}
      {line(y2, oP, pTicks, oT > 0)}
      {tick(y2, pTicks, oP, oT > 0, tOpenP)}
      {slide !== undefined && slide > 0 && (
        <g>
          <circle cx={px(0) + (px(3) - px(0)) * 0.97 * sl} cy={y} r={18} fill={C.amber} stroke="#fff" strokeWidth={4} />
          <circle cx={px(0) + (px(3) - px(0)) * 0.97 * sl} cy={y2} r={18} fill={C.amber} stroke="#fff" strokeWidth={4} />
        </g>
      )}
    </g>
  );
};

// ---------------------------------------------------------------- triangle of rows (row k centred on k^2)
const CW = 96, CH = 84, CX = 700, CY = (k: number) => (k === 10 ? 700 : k === 0 ? 600 : 200 + (k - 1) * 100);
export const Cell: React.FC<{ x: number; y: number; label: string; kind: 'g' | 'p' | 'sq' | 'gap' | 'dim' | 'ghost'; o?: number; w?: number; strike?: boolean; sc?: number }> = ({ x, y, label, kind, o = 1, w = CW, strike, sc = 1 }) => {
  if (o <= 0) return null;
  const st: React.CSSProperties =
    kind === 'g' ? { background: C.primarySoft, border: `4px solid ${GREEN}` }
    : kind === 'p' ? { background: C.violetSoft, border: `4px solid ${PURPLE}` }
    : kind === 'sq' ? { background: `linear-gradient(90deg, ${C.violetSoft} 50%, ${C.primarySoft} 50%)`, border: `4px solid ${C.ink}` }
    : kind === 'gap' ? { background: 'rgba(239,67,67,0.14)', border: `4px dashed ${C.red}`, color: C.red }
    : kind === 'dim' ? { background: '#fff', border: `4px dashed ${C.muted}`, color: C.muted }
    : { background: 'transparent', border: 'none', color: C.muted };
  return (
    <div style={{ position: 'absolute', left: x - w / 2, top: y, width: w, height: CH, boxSizing: 'border-box', borderRadius: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, letterSpacing: label.length > 2 ? -3 : 0, fontWeight: 900, opacity: o, transform: `scale(${(0.9 + 0.1 * o) * sc})`, textDecoration: strike ? 'line-through' : undefined, ...st }}>{label}</div>
  );
};
/** rowT[k] = frame row k appears (NEVER = hidden); gapT[k] = frame its gap cell appears; slideK = row that slides in (frame range). */
export const Tri: React.FC<{ rowT: Record<number, number>; gapT?: Record<number, number>; slide?: { k: number; from: number }; splitAt?: number; pulse?: number; labelsAt?: number }> = ({ rowT, gapT = {}, slide, splitAt = NEVER, pulse = NEVER, labelsAt }) => {
  const f = useCurrentFrame();
  const ks = [1, 2, 3, 4, 10];
  const pul = (k: number) => (k === 1 || k === 4 || k === 10 || k === 16 ? 1 : 1) * (1 + 0.12 * Math.max(0, Math.sin(((f - pulse) / 12) * Math.PI)) * (f > pulse && f < pulse + 36 ? 1 : 0));
  return (
    <>
      {ks.map((k) => {
        const o = ease(f, rowT[k] ?? NEVER, 10);
        const y = CY(k);
        const sl = slide && slide.k === k ? ease(f, slide.from, 28) : 1;
        const isSplit = !(slide && slide.k === k) || f >= splitAt;
        const sqC = k * k;
        const cells: React.ReactNode[] = [];
        const left = k === 10 ? [[-4, '91'], [-3, '92'], [-2, '…'], [-1, '99']] as [number, string][] : Array.from({ length: k - 1 }, (_, i) => [-(k - 1) + i, String(sqC - (k - 1) + i)] as [number, string]);
        const right = k === 10 ? [] : Array.from({ length: k - 1 }, (_, i) => [i + 1, String(sqC + i + 1)] as [number, string]);
        left.forEach(([d, t]) => cells.push(<Cell key={`l${d}`} x={CX + d * 100 - (1 - sl) * 130} y={y} label={t} kind={t === '…' ? 'ghost' : 'p'} o={o} />));
        right.forEach(([d, t]) => cells.push(<Cell key={`r${d}`} x={CX + d * 100 + (1 - sl) * 130} y={y} label={t} kind="g" o={o} />));
        const sqKind = isSplit ? 'sq' : 'p';
        const psc = k === 1 || k === 4 || k === 10 ? pul(k) : 1;
        const sqs = (
          <React.Fragment key="sq">
            <Cell x={CX - (1 - sl) * 130} y={y} label={String(sqC)} kind={sqKind} o={o} sc={psc} />
            {!isSplit && <Cell x={CX + (1 - sl) * 130} y={y} label={String(sqC)} kind="g" o={o} />}
          </React.Fragment>
        );
        const lab = ease(f, rowT[k] ?? NEVER, 10);
        return (
          <g key={k}>
            <foreignObject x={0} y={0} width={1920} height={1080} style={{ pointerEvents: 'none' }}><div style={{ position: 'relative' }}>
              {cells}{sqs}
              <div style={{ position: 'absolute', left: 0, top: y + 13, width: 243, textAlign: 'right', letterSpacing: k === 10 ? -1 : 0, fontSize: 48, fontWeight: 800, color: PURPLE, opacity: lab * (k === 1 ? 1 : 1) }}>{`floor −${k}`}</div>
              {k < 10 && <div style={{ position: 'absolute', left: 1160, top: y + 13, width: 170, whiteSpace: 'nowrap', fontSize: 48, fontWeight: 800, color: GREEN, opacity: lab }}>{`floor ${k}`}</div>}
              {k === 10 && <div style={{ position: 'absolute', left: 880, top: y + 13, width: 190, whiteSpace: 'nowrap', fontSize: 48, fontWeight: 800, color: GREEN, opacity: lab }}>floor 10</div>}
            </div></foreignObject>
            {gapT[k] !== undefined && (
              <foreignObject x={0} y={0} width={1920} height={1080}><div style={{ position: 'relative' }}>
                <Cell x={CX + (k === 10 ? 1 : k) * 100} y={y} label={String(k * k + k)} kind={k === 10 ? 'dim' : 'gap'} o={ease(f, gapT[k], 10)} strike={k === 10} />
              </div></foreignObject>
            )}
          </g>
        );
      })}
      <foreignObject x={0} y={0} width={1920} height={1080}><div style={{ position: 'relative' }}>
        <div style={{ position: 'absolute', left: CX - 30, top: 596, width: 60, textAlign: 'center', fontSize: 56, fontWeight: 900, color: C.muted, opacity: ease(f, rowT[10] ?? NEVER, 10) }}>⋮</div>
      </div></foreignObject>
    </>
  );
};
export const gapY = CY;

// ---------------------------------------------------------------- tables (floor / numbers / how many)
export const Tbl: React.FC<{ rows: { a: string; b: string; c: string; t: number; dim?: boolean }[]; head: [string, string, string]; col: string; y0?: number }> = ({ rows, head, col, y0 = 150 }) => {
  const f = useCurrentFrame();
  const X = [260, 620, 940];
  return (
    <>
      {head.map((h, i) => <Lbl key={i} x={X[i]} w={380} align="center" y={y0} size={48} color={C.muted} start={0}>{h}</Lbl>)}
      {rows.map((r, i) => {
        const y = y0 + 70 + i * 92;
        const o = ease(f, r.t, 10);
        const dots = r.a === '⋮';
        return (
          <div key={i} style={{ position: 'absolute', left: 0, top: y, width: 1200, opacity: o * (r.dim ? 0.4 : 1) }}>
            {[r.a, r.b, r.c].map((s, j) => (
              <div key={j} style={{ position: 'absolute', left: X[j] - 190, width: 380, textAlign: 'center', fontSize: 52, fontWeight: 900, color: dots ? C.muted : j === 0 ? col : j === 2 ? C.ink : C.ink, whiteSpace: 'nowrap' }}>{dots && j > 0 ? '' : s}</div>
            ))}
            {!dots && <div style={{ position: 'absolute', left: 80, top: 76, width: 1020, height: 2, background: C.line }} />}
          </div>
        );
      })}
    </>
  );
};

// ---------------------------------------------------------------- graph y = x floor(x)
export const O: [number, number] = [620, 775];
export const GP = (x: number, y: number): [number, number] => [O[0] + 120 * x, O[1] - 39 * y];
export type Piece = { id: string; n: number; a: [number, number]; b: [number, number]; col: string };
export const PIECES: Piece[] = [
  { id: 'r1', n: 1, a: [1, 1], b: [2, 2], col: GREEN }, { id: 'r2', n: 2, a: [2, 4], b: [3, 6], col: GREEN }, { id: 'r3', n: 3, a: [3, 9], b: [4, 12], col: GREEN },
  { id: 'l1', n: -1, a: [-1, 1], b: [0, 0], col: PURPLE }, { id: 'l2', n: -2, a: [-2, 4], b: [-1, 2], col: PURPLE }, { id: 'l3', n: -3, a: [-3, 9], b: [-2, 6], col: PURPLE }, { id: 'l4', n: -4, a: [-4, 16], b: [-3, 12], col: PURPLE },
];
export const Axes2: React.FC<{ yl?: [number, number][]; showX?: boolean }> = ({ yl = [], showX = true }) => (
  <g>
    <line x1={100} y1={O[1]} x2={1140} y2={O[1]} stroke={C.muted} strokeWidth={3} />
    <line x1={O[0]} y1={O[1] + 8} x2={O[0]} y2={110} stroke={C.muted} strokeWidth={3} />
    {showX && [-4, -3, -2, -1, 1, 2, 3, 4].map((k) => (
      <g key={k}><line x1={GP(k, 0)[0]} y1={O[1] - 6} x2={GP(k, 0)[0]} y2={O[1] + 6} stroke={C.muted} strokeWidth={3} /><text x={GP(k, 0)[0]} y={O[1] + 50} textAnchor="middle" fontSize={48} fontWeight={800} fill={C.muted}>{k < 0 ? `−${-k}` : k}</text></g>
    ))}
    <text x={1152} y={O[1] + 14} fontSize={48} fontWeight={800} fill={C.muted}>x</text>
    <text x={O[0] + 14} y={136} fontSize={48} fontWeight={800} fill={C.muted}>y</text>
    {yl.map(([v, o]) => o > 0 && <text key={v} opacity={o} x={O[0] - 46} y={GP(0, v)[1] + 14} textAnchor="end" fontSize={48} fontWeight={900} fill={C.ink} stroke={C.bg} strokeWidth={9} paintOrder="stroke">{v}</text>)}
  </g>
);
/** t[id] = draw progress; hi = id drawn bold (others dimmed); dots follow progress. */
export const GraphF: React.FC<{ t: Record<string, number>; hi?: string[]; dimOthers?: boolean; w?: number; zero?: number; hiProg?: number }> = ({ t, hi = [], dimOthers, w = 9, zero = 0, hiProg = 1 }) => (
  <g strokeLinecap="round">
    {zero > 0 && (
      <g opacity={zero}>
        <line x1={GP(0, 0)[0]} y1={GP(0, 0)[1]} x2={GP(1, 0)[0]} y2={GP(1, 0)[1]} stroke={C.muted} strokeWidth={w} />
        <circle cx={GP(1, 0)[0]} cy={GP(1, 0)[1]} r={12} fill="#fff" stroke={C.muted} strokeWidth={6} />
      </g>
    )}
    {PIECES.map((p) => {
      const pr = t[p.id] ?? 0;
      if (pr <= 0) return null;
      const h = hi.includes(p.id);
      const a = GP(...p.a), b0 = GP(...p.b);
      const k = h ? Math.min(pr, hiProg === 1 ? 1 : 1) : pr;
      const b: [number, number] = [a[0] + (b0[0] - a[0]) * k, a[1] + (b0[1] - a[1]) * k];
      const o = dimOthers && !h ? 0.3 : 1;
      return (
        <g key={p.id} opacity={o}>
          <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={p.col} strokeWidth={h ? w + 6 : w} />
          <circle cx={a[0]} cy={a[1]} r={h ? 15 : 12} fill={p.col} stroke="#fff" strokeWidth={3} />
          {pr >= 0.98 && <circle cx={b0[0]} cy={b0[1]} r={12} fill="#fff" stroke={p.col} strokeWidth={6} />}
        </g>
      );
    })}
    {zero > 0 && <circle cx={GP(0, 0)[0]} cy={GP(0, 0)[1]} r={12} fill={C.muted} opacity={zero} />}
  </g>
);
export const DashedAt: React.FC<{ v: number; x0: number; x1: number; o: number }> = ({ v, x0, x1, o }) => o <= 0 ? null : <line x1={GP(x0, 0)[0]} y1={GP(0, v)[1]} x2={GP(x0, 0)[0] + (GP(x1, 0)[0] - GP(x0, 0)[0]) * o} y2={GP(0, v)[1]} stroke={C.red} strokeWidth={6} strokeDasharray="14 12" strokeLinecap="round" />;
