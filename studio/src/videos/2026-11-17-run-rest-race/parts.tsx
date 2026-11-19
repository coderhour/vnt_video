import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-11-17-run-rest-race';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

export const OK = C.green;
export const ERR = C.red;
export const VIO = C.violet;
export const GRN = C.primary;
export const Stg = Stage;

// ---------- show/hide window ----------
export const Vis: React.FC<{ a?: number; b?: number; children: React.ReactNode }> = ({ a = -1, b = 1e9, children }) => {
  const f = useCurrentFrame();
  const o = (a < 0 ? 1 : ease(f, a, 8)) * (1 - ease(f, b, 8));
  if (o < 0.002) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

export const Card: React.FC<{ x: number; y: number; w: number; start: number; color?: string; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, w, start, color, style, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 30px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', border: color ? `6px solid ${color}` : undefined, ...fadeUp(f, start), opacity: ease(f, start, 14), ...style }}>
      {children}
    </div>
  );
};

export const Tag: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end, color = VIO, size = 44, center, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', opacity: o, transform: `translate(${center ? '-50%' : '0'}, ${(1 - o) * 14}px)` }}>
      {children}
    </div>
  );
};

export const Say: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end, size = 52, color = C.ink, weight = 800, center, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', fontSize: size, fontWeight: weight, color, opacity: o, transform: `translate(${center ? '-50%' : '0'}, ${(1 - o) * 16}px)` }}>{children}</div>
  );
};

/** KaTeX line at (x, y); `center` puts x at the middle. */
export const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({ x, y, start, end, tex, size = 52, color = C.ink, center }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o, transform: `translate(${center ? '-50%' : '0'}, ${(1 - o) * 16}px)` }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

export const MarkIcon: React.FC<{ ok: boolean; size?: number; x?: number; y?: number; start?: number }> = ({ ok, size = 54, x, y, start = 0 }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 10);
  return (
    <svg width={size} height={size} viewBox="0 0 54 54" style={{ position: x !== undefined ? 'absolute' : undefined, left: x, top: y, opacity: p, flex: '0 0 auto' }}>
      <circle cx={27} cy={27} r={27} fill={ok ? OK : ERR} />
      {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
    </svg>
  );
};

export const Chime: React.FC<{ at: number; volume?: number }> = ({ at, volume = 0.3 }) => (
  <Sequence from={at} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={volume} />
  </Sequence>
);


// ================= run-rest-race specific =================

export const ANN = C.violet;
export const BEN = C.primary;
export const AMB = C.amber;
export const REST = '#eceff3';
export const DONE = -999; // "already on screen" start frame
export type Pt = [number, number];
export type Mapper = (t: number, v: number) => Pt;

/** Ann's distance (m) at minute t: 300 m/min, run 3 / rest 2 (same formula as verify.py ann_pos). */
export const annPos = (t: number) => {
  const k = Math.floor(t / 5);
  const r = t - 5 * k;
  return 300 * (3 * k + Math.min(r, 3));
};

// ---------- the track (Figure A) ----------
export const Track: React.FC<{ x0: number; y: number; w: number; ann: number; ben: number; r?: number; start?: number; zz?: boolean }> = ({ x0, y, w, ann, ben, r = 26, start = DONE, zz }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12);
  const px = (m: number) => x0 + (m * w) / 3000;
  const off = r + 8;
  return (
    <Stage>
      <g opacity={o}>
        <line x1={x0} y1={y} x2={x0 + w} y2={y} stroke="#d5d9e2" strokeWidth={14} strokeLinecap="round" />
        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => (
          <line key={i} x1={px(i * 300)} y1={y - 14} x2={px(i * 300)} y2={y + 14} stroke="#b9bfcb" strokeWidth={3} />
        ))}
        <g transform={`translate(${x0} ${y})`}>
          <line x1={0} y1={0} x2={0} y2={-70} stroke={C.ink} strokeWidth={5} />
          <path d="M0 -70 L44 -56 L0 -42 Z" fill={C.red} />
        </g>
        <circle cx={px(ben)} cy={y + off} r={r} fill={BEN} />
        <text x={px(ben)} y={y + off + r * 0.36} fontSize={r * 1.15} fontWeight={900} fill="#fff" textAnchor="middle">B</text>
        <circle cx={px(ann)} cy={y - off} r={r} fill={ANN} />
        <text x={px(ann)} y={y - off + r * 0.36} fontSize={r * 1.15} fontWeight={900} fill="#fff" textAnchor="middle">A</text>
        {zz && <text x={px(ann) + r + 56} y={y - off + 14} fontSize={46} fontWeight={900} fill={ANN} fontStyle="italic">zz</text>}
      </g>
    </Stage>
  );
};

/** Text that changes over time: phases = [startFrame, text][]. */
export const Phased: React.FC<{ x: number; y: number; color: string; size?: number; phases: [number, string][]; end?: number }> = ({ x, y, color, size = 38, phases, end }) => {
  const f = useCurrentFrame();
  const cur = [...phases].reverse().find(([s]) => f >= s);
  if (!cur) return null;
  const o = ease(f, phases[0][0], 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '6px 26px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', opacity: o }}>
      {cur[1]}
    </div>
  );
};

// ---------- animated segment ----------
export const Seg: React.FC<{ map: Mapper; a: Pt; b: Pt; start: number; dur?: number; color: string; w?: number; dash?: string; opacity?: number }> = ({ map, a, b, start, dur = 26, color, w = 10, dash, opacity = 1 }) => {
  const f = useCurrentFrame();
  const p = start <= DONE ? 1 : ease(f, start, dur);
  if (p <= 0) return null;
  const [x1, y1] = map(...a);
  const [x2, y2] = map(...b);
  return <line x1={x1} y1={y1} x2={x1 + (x2 - x1) * p} y2={y1 + (y2 - y1) * p} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} opacity={opacity} />;
};

const fade = (f: number, s: number, d = 10) => (s <= DONE ? 1 : ease(f, s, d));

// ---------- Figure B: distance-time graph ----------
export const mapB: Mapper = (t, d) => [1010 + 54 * t, 760 - 0.15 * d];
export type SegSpec = { a: Pt; b: Pt; start: number; dur?: number; color: string };
export type HL = { t1: number; t2: number; color: string; start: number; end?: number };
export const GraphB: React.FC<{
  axAt: number;
  segs: SegSpec[];
  xTicks: [number, number][];
  yTicks: [number, number][];
  bands: [number, number, number][]; // t1, t2, start
  hls?: HL[];
  dots?: { t: number; d: number; n: number; start: number }[];
}> = ({ axAt, segs, xTicks, yTicks, bands, hls = [], dots = [] }) => {
  const f = useCurrentFrame();
  const ax = fade(f, axAt, 14);
  const [ox, oy] = mapB(0, 0);
  const top = mapB(0, 3000)[1] - 24;
  return (
    <Stage>
      {bands.map(([t1, t2, s], i) => (
        <g key={i} opacity={fade(f, s, 12)}>
          <rect x={mapB(t1, 0)[0]} y={top} width={(t2 - t1) * 54} height={oy - top} fill={REST} />
          <text x={mapB((t1 + t2) / 2, 0)[0]} y={oy - 16} fontSize={32} fontWeight={800} fill={C.muted} textAnchor="middle">rest</text>
        </g>
      ))}
      {hls.map((h, i) => {
        const o = ease(f, h.start, 10) * (h.end === undefined ? 1 : 1 - ease(f, h.end, 10));
        return <rect key={i} x={mapB(h.t1, 0)[0]} y={top} width={(h.t2 - h.t1) * 54} height={oy - top} fill={h.color} opacity={0.35 * o} />;
      })}
      <g opacity={ax}>
        <line x1={ox} y1={oy} x2={ox + 54 * 15 + 12} y2={oy} stroke={C.ink} strokeWidth={5} strokeLinecap="round" />
        <line x1={ox} y1={oy} x2={ox} y2={top - 8} stroke={C.ink} strokeWidth={5} strokeLinecap="round" />
        <text x={ox + 54 * 10.25} y={oy - 14} fontSize={36} fontWeight={700} fill={C.muted}>minutes</text>
        <text x={ox + 16} y={top + 40} fontSize={36} fontWeight={700} fill={C.muted}>meters</text>
      </g>
      {xTicks.map(([t, s]) => (
        <g key={t} opacity={fade(f, s, 10)}>
          <line x1={mapB(t, 0)[0]} y1={oy - 8} x2={mapB(t, 0)[0]} y2={oy + 10} stroke={C.ink} strokeWidth={4} />
          <text x={mapB(t, 0)[0]} y={oy + 56} fontSize={48} fontWeight={800} fill={C.ink} textAnchor="middle">{t}</text>
        </g>
      ))}
      {yTicks.map(([d, s]) => (
        <g key={d} opacity={fade(f, s, 10)}>
          <line x1={ox - 10} y1={mapB(0, d)[1]} x2={ox + 8} y2={mapB(0, d)[1]} stroke={C.ink} strokeWidth={4} />
          <text x={ox - 18} y={mapB(0, d)[1] + 17} fontSize={48} fontWeight={800} fill={C.ink} textAnchor="end">{d}</text>
        </g>
      ))}
      {segs.map((s, i) => (
        <Seg key={i} map={mapB} a={s.a} b={s.b} start={s.start} dur={s.dur} color={s.color} />
      ))}
      {dots.map((d) => {
        const p = pop(f, d.start, 30);
        if (d.start > f) return null;
        const [x, y] = mapB(d.t, d.d);
        return (
          <g key={d.n} transform={`translate(${x} ${y}) scale(${p})`}>
            <circle r={23} fill={AMB} stroke="#fff" strokeWidth={4} />
            <text y={11} fontSize={32} fontWeight={900} fill="#fff" textAnchor="middle">{d.n}</text>
          </g>
        );
      })}
    </Stage>
  );
};

// ---------- the table (Solution 1) ----------
export const ROWS = [
  { m: 0, a: 0, b: 0, lead: 'level' },
  { m: 3, a: 900, b: 600, lead: 'Ann' },
  { m: 5, a: 900, b: 1000, lead: 'Ben' },
  { m: 8, a: 1800, b: 1600, lead: 'Ann' },
  { m: 10, a: 1800, b: 2000, lead: 'Ben' },
  { m: 13, a: 2700, b: 2600, lead: 'Ann' },
  { m: 15, a: 2700, b: 3000, lead: 'Ben' },
];
export const REST_ROWS = [2, 4, 6];
export const TX = 150;
export const TY = 170;
export const TRH = 72;
const COLX = [0, 125, 345, 515]; // minute | Ann | Ben | leader (offsets from TX); width 750
export const rowY = (i: number) => TY + TRH * (i + 1);
export const Table: React.FC<{ head: number; m: (number | undefined)[]; ann: (number | undefined)[]; ben: (number | undefined)[]; lead: (number | undefined)[]; pulse?: number[] }> = ({ head, m, ann, ben, lead, pulse = [] }) => {
  const f = useCurrentFrame();
  const h = fade(f, head, 12);
  const cell = (s: number | undefined) => (s === undefined ? 0 : fade(f, s, 10));
  return (
    <>
      <div style={{ position: 'absolute', left: TX, top: TY, width: 750, height: TRH, opacity: h, borderBottom: `4px solid ${C.ink}` }}>
        {(['minute', 'Ann', 'Ben', 'leader'] as const).map((t, c) => (
          <div key={t} style={{ position: 'absolute', left: COLX[c] + (c === 0 ? 8 : 20), top: 16, fontSize: 36, fontWeight: 800, color: c === 1 ? ANN : c === 2 ? BEN : C.muted }}>{t}</div>
        ))}
      </div>
      {ROWS.map((r, i) => {
        const y = rowY(i);
        const pp = pulse[i] !== undefined ? ease(f, pulse[i], 8) * (1 - ease(f, pulse[i] + 8, 14)) : 0;
        return (
          <div key={i} style={{ position: 'absolute', left: TX, top: y, width: 750, height: TRH, borderBottom: `2px solid ${C.line}` }}>
            {REST_ROWS.includes(i) && ann[i] !== undefined && <div style={{ position: 'absolute', left: COLX[1], top: 4, width: 225, height: TRH - 8, borderRadius: 12, background: REST, opacity: cell(ann[i]) }} />}
            <div style={{ position: 'absolute', left: COLX[0] + 8, top: 8, fontSize: 50, fontWeight: 800, opacity: cell(m[i]) }}>{r.m}</div>
            <div style={{ position: 'absolute', left: COLX[1] + 20, top: 8, fontSize: 50, fontWeight: 800, color: ANN, opacity: cell(ann[i]) }}>{r.a}</div>
            {REST_ROWS.includes(i) && <div style={{ position: 'absolute', left: COLX[1] + 160, top: 26, fontSize: 26, fontWeight: 800, color: C.muted, opacity: cell(ann[i]) }}>rest</div>}
            <div style={{ position: 'absolute', left: COLX[2] + 20, top: 8, fontSize: 50, fontWeight: 800, color: BEN, opacity: cell(ben[i]) }}>{r.b}</div>
            <div style={{ position: 'absolute', left: COLX[3] + 20, top: 9, opacity: cell(lead[i]), transform: `scale(${1 + 0.3 * pp})`, transformOrigin: '0 50%' }}>
              {r.lead === 'level' ? (
                <span style={{ fontSize: 40, fontWeight: 800, color: C.muted, lineHeight: '54px' }}>level</span>
              ) : (
                <span style={{ display: 'inline-block', background: r.lead === 'Ann' ? ANN : BEN, color: '#fff', borderRadius: 999, padding: '2px 24px', fontSize: 40, fontWeight: 800, lineHeight: '50px' }}>{r.lead}</span>
              )}
            </div>
          </div>
        );
      })}
    </>
  );
};

/** Brackets between consecutive rows (left of the table), with count badges. */
export const Brackets: React.FC<{ start: number; amberAt: number; nums: number[] }> = ({ start, amberAt, nums }) => {
  const f = useCurrentFrame();
  return (
    <Stage>
      {[0, 1, 2, 3, 4, 5].map((k) => {
        const y1 = rowY(k) + TRH / 2 + 8;
        const y2 = rowY(k + 1) + TRH / 2 - 8;
        const o = ease(f, start + 4 * k, 10);
        const amber = k > 0 ? ease(f, amberAt, 10) : 0;
        const col = amber > 0.5 ? AMB : '#b9bfcb';
        const n = k > 0 ? nums[k - 1] : undefined;
        const bp = n === undefined ? 0 : pop(f, n, 30);
        return (
          <g key={k} opacity={o}>
            <path d={`M140 ${y1} H116 V${y2} H140`} fill="none" stroke={col} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
            {n !== undefined && n <= f && (
              <g transform={`translate(66 ${(y1 + y2) / 2}) scale(${bp})`}>
                <circle r={32} fill={AMB} />
                <text y={15} fontSize={44} fontWeight={900} fill="#fff" textAnchor="middle">{k}</text>
              </g>
            )}
          </g>
        );
      })}
    </Stage>
  );
};

// ---------- answer-choice row with wrong / right marks ----------
export const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number; bad?: Record<number, number>; good?: Record<number, number>; size?: number }> = ({ x, y, start, bad = {}, good = {}, size = 46 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 16 }}>
      {[2, 3, 4, 5, 6].map((v, i) => {
        const b = bad[i] !== undefined ? ease(f, bad[i], 8) : 0;
        const g = good[i] !== undefined ? ease(f, good[i], 8) : 0;
        return (
          <div key={i} style={{ ...fadeUp(f, start(i), 10), background: g > 0.5 ? C.green : b > 0.5 ? 'rgba(239,67,67,0.14)' : C.card, color: g > 0.5 ? '#fff' : b > 0.5 ? C.red : C.ink, border: `4px solid ${g > 0.5 ? C.green : b > 0.5 ? C.red : 'transparent'}`, borderRadius: 18, padding: '8px 22px', fontSize: size + 4, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', textDecoration: b > 0.5 ? 'line-through' : undefined, whiteSpace: 'nowrap' }}>
            <span style={{ color: g > 0.5 ? '#fff' : C.muted, fontSize: 30, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {v}
          </div>
        );
      })}
    </div>
  );
};

// ---------- gap graph (Figure C) ----------
export type BadgeState = { at: number; color?: string; op?: number };
export const GapGraph: React.FC<{
  map: Mapper;
  tEnd: number;
  top: number;
  bottom: number;
  pts: Pt[];
  segStart: number[];
  labels?: (string | null)[];
  labelAt?: number[];
  badges: { t: number; n: number; start: number; states?: BadgeState[] }[];
  axAt: number;
  halves?: boolean;
  r?: number;
  fs?: number;
  hl?: { t1: number; t2: number; color: string; start: number; end?: number };
  segDur?: number;
  annRight?: boolean;
  lblDx?: Record<number, number>;
  lblDy?: Record<number, number>;
}> = ({ map, tEnd, top, bottom, pts, segStart, labels = [], labelAt = [], badges, axAt, halves = true, r = 30, fs = 40, hl, segDur = 30, annRight, lblDx = {}, lblDy = {} }) => {
  const f = useCurrentFrame();
  const [x0, y0] = map(0, 0);
  const [x1] = map(tEnd, 0);
  const ax = fade(f, axAt, 14);
  return (
    <Stage>
      <g opacity={ax}>
        {halves && (
          <>
            <rect x={x0} y={top} width={x1 - x0} height={y0 - top} fill="rgba(123,97,255,0.08)" />
            <rect x={x0} y={y0} width={x1 - x0} height={bottom - y0} fill="rgba(12,194,129,0.08)" />
            <text x={annRight ? x1 - 4 : x0 + 14} y={top + 40} fontSize={36} fontWeight={800} fill={ANN} textAnchor={annRight ? "end" : "start"}>Ann ahead</text>
            <text x={x0 + 14} y={bottom - 14} fontSize={36} fontWeight={800} fill={BEN}>Ben ahead</text>
          </>
        )}
        <line x1={x0} y1={y0} x2={x1 + 10} y2={y0} stroke={C.ink} strokeWidth={5} strokeLinecap="round" />
        {halves && <text x={x0 - 14} y={y0 + 14} fontSize={38} fontWeight={800} fill={C.muted} textAnchor="end">level</text>}
      </g>
      {hl && <rect x={map(hl.t1, 0)[0]} y={top} width={map(hl.t2, 0)[0] - map(hl.t1, 0)[0]} height={bottom - top} fill={hl.color} opacity={0.3 * ease(f, hl.start, 10) * (hl.end === undefined ? 1 : 1 - ease(f, hl.end, 10))} />}
      {pts.slice(1).map((p, i) => {
        const a = pts[i];
        const col = p[1] > a[1] ? ANN : BEN;
        return <Seg key={i} map={map} a={a} b={p} start={segStart[i]} dur={segDur} color={col} w={r > 26 ? 10 : 8} />;
      })}
      {pts.map((p, i) => {
        const lab = labels[i];
        if (!lab) return null;
        const [x, y] = map(...p);
        const up = p[1] > 0;
        const o = fade(f, labelAt[i] ?? DONE, 10);
        const last = i === pts.length - 1;
        return (
          <g key={i} opacity={o}>
            <circle cx={x} cy={y} r={10} fill={up ? ANN : BEN} stroke="#fff" strokeWidth={3} />
            <text x={(last ? x + 40 : x) + (lblDx[i] ?? 0)} y={(up ? y - 24 : y + 58) + (lblDy[i] ?? 0)} fontSize={fs} fontWeight={900} fill={up ? ANN : BEN} textAnchor={last ? 'end' : 'middle'}>{lab}</text>
          </g>
        );
      })}
      {badges.map((b) => {
        const st = [...(b.states ?? [])].reverse().find((s) => s.at <= f);
        const p = b.start <= DONE ? 1 : pop(f, b.start, 30);
        if (b.start > f) return null;
        const [x, y] = map(b.t, 0);
        return (
          <g key={b.n} transform={`translate(${x} ${y}) scale(${p})`} opacity={st?.op ?? 1}>
            <circle r={r} fill={st?.color ?? AMB} stroke="#fff" strokeWidth={4} />
            <text y={r * 0.36} fontSize={r * 1.3} fontWeight={900} fill="#fff" textAnchor="middle">{b.n}</text>
          </g>
        );
      })}
    </Stage>
  );
};
