import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Mark, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-15-four-step-loops';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

type Pt = [number, number];
const GREEN = C.primary;
const VIO = C.violet;
const RED = C.red;
const AMB = C.amber;
const OK = C.green;
const GHOST = '#b8bfcc';
const CC = '{\\color{#f59f0a}c}';
const NC = '{\\color{#f59f0a}13-c}';

const c01 = (v: number) => Math.max(0, Math.min(1, v));
const e = (f: number, s: number, d = 12) => ease(f, s, d);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

// ---------- chips ----------

type Mode = 'plain' | 'lit' | 'grey' | 'c' | 'red' | 'ok';
type Box = [number, number, number, number]; // x, y, half width, half height

const chipDims = (t: string, s: number) => {
  const r = 48 * s;
  const fs = 56 * s;
  const w = Math.max(2 * r, t.length * 0.58 * fs + (t.length > 2 ? 44 * s : 0));
  return { r, fs, hw: w / 2 };
};
const boxOf = (x: number, y: number, t: string, s = 1): Box => {
  const d = chipDims(t, s);
  return [x, y, d.hw, d.r];
};

const Chip: React.FC<{ x: number; y: number; t: string; m?: Mode; s?: number; o?: number; ring?: number; scale?: number }> = ({ x, y, t, m = 'plain', s = 1, o = 1, ring = 0, scale = 1 }) => {
  if (o <= 0.01 || scale <= 0.01) return null;
  const { r, hw } = chipDims(t, s);
  const fs = Math.max(48, 56 * s) * (t.length > 3 ? 0.86 : 1);
  const st: Record<Mode, { fill: string; stroke: string; text: string; op: number }> = {
    plain: { fill: C.card, stroke: C.muted, text: C.ink, op: 1 },
    lit: { fill: C.primarySoft, stroke: GREEN, text: C.ink, op: 1 },
    grey: { fill: C.card, stroke: GHOST, text: GHOST, op: 0.45 },
    c: { fill: '#fff7e6', stroke: AMB, text: AMB, op: 1 },
    red: { fill: '#fdeaea', stroke: RED, text: RED, op: 1 },
    ok: { fill: GREEN, stroke: GREEN, text: '#fff', op: 1 },
  };
  const k = st[m];
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`} opacity={o * k.op}>
      {ring > 0 && <rect x={-hw - 10} y={-r - 10} width={2 * hw + 20} height={2 * r + 20} rx={r + 10} fill="none" stroke={GREEN} strokeWidth={8} opacity={ring} />}
      <rect x={-hw} y={-r} width={2 * hw} height={2 * r} rx={r} fill={k.fill} stroke={k.stroke} strokeWidth={6} />
      <text x={0} y={2} fill={k.text} fontFamily={NUNITO} fontWeight={900} fontSize={fs} textAnchor="middle" dominantBaseline="central">{t}</text>
    </g>
  );
};

// ---------- arrows ----------

const edgeDist = (hw: number, hh: number, ux: number, uy: number) => Math.min(hw / (Math.abs(ux) || 1e-6), hh / (Math.abs(uy) || 1e-6));

const Arr: React.FC<{ a: Box; b: Box; p?: number; color?: string; w?: number; bow?: number; glow?: number; o?: number; dash?: boolean; head?: boolean }> = ({ a, b, p = 1, color = GREEN, w = 8, bow = 0, glow = 0, o = 1, dash = false, head = true }) => {
  if (p <= 0) return null;
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const ctrl: Pt = [(a[0] + b[0]) / 2 - dy * bow, (a[1] + b[1]) / 2 + dx * bow];
  const un = (v: Pt): Pt => { const l = Math.hypot(v[0], v[1]) || 1; return [v[0] / l, v[1] / l]; };
  const u1 = un([ctrl[0] - a[0], ctrl[1] - a[1]]);
  const u2 = un([b[0] - ctrl[0], b[1] - ctrl[1]]);
  const ga = edgeDist(a[2], a[3], u1[0], u1[1]) + 8;
  const gb = edgeDist(b[2], b[3], -u2[0], -u2[1]) + 8;
  const S: Pt = [a[0] + u1[0] * ga, a[1] + u1[1] * ga];
  const tip: Pt = [b[0] - u2[0] * gb, b[1] - u2[1] * gb];
  const hs = 26;
  const base: Pt = head ? [tip[0] - u2[0] * hs, tip[1] - u2[1] * hs] : tip;
  const d = `M ${S[0]} ${S[1]} Q ${ctrl[0]} ${ctrl[1]} ${base[0]} ${base[1]}`;
  const pts = `${base[0] + u2[0] * hs},${base[1] + u2[1] * hs} ${base[0] - u2[1] * hs * 0.55},${base[1] + u2[0] * hs * 0.55} ${base[0] + u2[1] * hs * 0.55},${base[1] - u2[0] * hs * 0.55}`;
  return (
    <g opacity={o}>
      {glow > 0 && <path d={d} fill="none" stroke={AMB} strokeWidth={w * 2.8} strokeLinecap="round" opacity={0.5 * glow} />}
      <path d={d} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" pathLength={1} strokeDasharray={dash ? '0.03 0.03' : 1} strokeDashoffset={dash ? 0 : 1 - p} opacity={dash ? p : 1} />
      {head && <polygon points={pts} fill={color} stroke={color} strokeWidth={2} strokeLinejoin="round" opacity={c01((p - 0.8) / 0.2)} />}
    </g>
  );
};

const Dashed: React.FC<{ a: Pt; b: Pt; p: number; color?: string; o?: number }> = ({ a, b, p, color = VIO, o = 1 }) => {
  if (p <= 0) return null;
  return <line x1={a[0]} y1={a[1]} x2={mix(a[0], b[0], p)} y2={mix(a[1], b[1], p)} stroke={color} strokeWidth={6} strokeDasharray="4 14" strokeLinecap="round" opacity={o} />;
};

// ---------- the loop square ----------

type Corner = { t: string; m?: Mode; at?: number; ring?: number; hide?: boolean };
type LoopProps = {
  cx: number; cy: number; side: number; s?: number; corners: [Corner, Corner, Corner, Corner];
  arr?: number[]; // progress, in the order the arrows are walked
  dir?: 'cw' | 'ccw'; bow?: number; glow?: number[]; arrOp?: number; arrColors?: string[];
  diag?: [number, number]; diagO?: number; o?: number; cornerGap?: number;
};
const cornerPos = (cx: number, cy: number, side: number): Pt[] => [[cx - side / 2, cy - side / 2], [cx + side / 2, cy - side / 2], [cx + side / 2, cy + side / 2], [cx - side / 2, cy + side / 2]];

const Loop: React.FC<LoopProps> = ({ cx, cy, side, s = 1, corners, arr = [1, 1, 1, 1], dir = 'cw', bow = 0, glow = [0, 0, 0, 0], arrOp = 1, arrColors, diag = [0, 0], diagO = 1, o = 1 }) => {
  const f = useCurrentFrame();
  const P = cornerPos(cx, cy, side);
  const B = corners.map((c, i) => boxOf(P[i][0], P[i][1], c.t, s));
  const seq = dir === 'cw' ? [0, 1, 2, 3, 0] : [0, 3, 2, 1, 0];
  return (
    <g opacity={o}>
      <Dashed a={P[0]} b={P[2]} p={diag[0]} o={diagO} />
      <Dashed a={P[1]} b={P[3]} p={diag[1]} o={diagO} />
      {range(4).map((k) => (
        <Arr key={k} a={B[seq[k]]} b={B[seq[k + 1]]} p={arr[k] ?? 1} bow={bow} glow={glow[k] ?? 0} o={arrOp} color={arrColors?.[k] ?? GREEN} />
      ))}
      {corners.map((c, i) => {
        if (c.hide) return null;
        const start = c.at;
        const sc = start === undefined ? 1 : pop(f, start);
        const op = start === undefined ? 1 : e(f, start, 6);
        return <Chip key={i} x={P[i][0]} y={P[i][1]} t={c.t} m={c.m ?? 'plain'} s={s} o={op} scale={sc} ring={c.ring ?? 0} />;
      })}
    </g>
  );
};

// ---------- dominoes ----------

type DomProps = { x: number; yt: number; yb: number; top: string; bot: string; s?: number; o?: number; bg?: 'plain' | 'ring' | 'lit' | 'grey' | 'red'; mt?: Mode; mb?: Mode; scale?: number; nobg?: boolean };
const Dom: React.FC<DomProps> = ({ x, yt, yb, top, bot, s = 1, o = 1, bg = 'plain', mt = 'plain', mb = 'plain', scale = 1, nobg }) => {
  if (o <= 0.01) return null;
  const r = 48 * s;
  const stroke = bg === 'ring' ? GREEN : bg === 'lit' ? VIO : bg === 'red' ? RED : bg === 'grey' ? GHOST : C.line;
  const sw = bg === 'plain' || bg === 'grey' ? 4 : 8;
  const cy = (yt + yb) / 2;
  const half = (yb - yt) / 2 + r + 16;
  return (
    <g opacity={o * (bg === 'grey' ? 0.55 : 1)} transform={`translate(${x} ${cy}) scale(${scale}) translate(${-x} ${-cy})`}>
      {!nobg && <rect x={x - r - 16} y={cy - half} width={2 * r + 32} height={2 * half} rx={34} fill={bg === 'lit' ? C.violetSoft : bg === 'red' ? '#fdeaea' : C.card} stroke={stroke} strokeWidth={sw} />}
      <Chip x={x} y={yt} t={top} m={mt} s={s} />
      <Chip x={x} y={yb} t={bot} m={mb} s={s} />
    </g>
  );
};
const DX = (n: number) => 460 + 200 * (n - 1);

// ---------- html helpers ----------

const vis = (f: number, start: number, end?: number) => (end === undefined ? 1 : 1 - e(f, end, 10)) * e(f, start, 12);

const Tx: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({ x, y, start, end, tex, size = 60, color, center }) => {
  const f = useCurrentFrame();
  if (f < start || vis(f, start, end) <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: center ? 'translateX(-50%)' : undefined, ...(center ? {} : fadeUp(f, start, 12)), opacity: vis(f, start, end) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Words: React.FC<{ x: number; y: number; start: number; end?: number; w?: number; size?: number; color?: string; weight?: number; align?: 'left' | 'center'; children: React.ReactNode }> = ({ x, y, start, end, w = 800, size = 52, color = C.ink, weight = 800, align = 'left', children }) => {
  const f = useCurrentFrame();
  if (f < start || vis(f, start, end) <= 0) return null;
  return (
    <Text x={x} y={y} w={w} size={size} weight={weight} color={color} align={align} style={{ ...fadeUp(f, start, 12), opacity: vis(f, start, end), whiteSpace: 'nowrap' }}>
      {children}
    </Text>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; border?: string }> = ({ x, y, w, h, start, end, border }) => {
  const f = useCurrentFrame();
  if (f < start || vis(f, start, end) <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, background: C.card, borderRadius: 24, border: border ? `5px solid ${border}` : undefined, boxShadow: '0 6px 22px rgba(30,40,80,0.07)', opacity: vis(f, start, end), boxSizing: 'border-box' }} />;
};

const Letter: React.FC<{ x: number; y: number; start: number; end?: number; ch: string; color?: string }> = ({ x, y, start, end, ch, color = RED }) => {
  const f = useCurrentFrame();
  const o = end === undefined ? 1 : 1 - e(f, end, 10);
  if (f < start || o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x - 40, top: y - 40, width: 80, height: 80, borderRadius: '50%', background: color, color: '#fff', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, start)})`, opacity: o }}>
      {ch}
    </div>
  );
};

const Badge: React.FC<{ x: number; y: number; start: number; chime?: boolean; color?: string; children: React.ReactNode }> = ({ x, y, start, chime = true, color = GREEN, children }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  return (
    <>
      {chime && <Sequence from={start} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>}
      {s > 0 && (
        <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '8px 40px', fontSize: 64, fontWeight: 900, whiteSpace: 'nowrap', transform: `scale(${s})`, transformOrigin: 'left center', boxShadow: '0 12px 30px rgba(33,196,93,0.35)' }}>
          {children}
        </div>
      )}
    </>
  );
};

const PillTag: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; children: React.ReactNode }> = ({ x, y, start, end, color, size = 48, children }) => {
  const f = useCurrentFrame();
  const o = end === undefined ? 1 : 1 - e(f, end, 10);
  if (f < start || o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(-50%) scale(${pop(f, start)})`, background: color, color: '#fff', borderRadius: 999, padding: '6px 34px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', opacity: o }}>
      {children}
    </div>
  );
};

/** Red cross / green tick marks drawn in SVG, popping in at `start`. */
const Cross: React.FC<{ x: number; y: number; start: number; end?: number; r?: number }> = ({ x, y, start, end, r = 30 }) => {
  const f = useCurrentFrame();
  const o = end === undefined ? 1 : 1 - e(f, end, 8);
  if (f < start || o <= 0) return null;
  return (
    <g transform={`translate(${x} ${y}) scale(${pop(f, start)})`} opacity={o}>
      <circle r={r} fill={RED} />
      <path d={`M ${-r * 0.4} ${-r * 0.4} L ${r * 0.4} ${r * 0.4} M ${r * 0.4} ${-r * 0.4} L ${-r * 0.4} ${r * 0.4}`} stroke="#fff" strokeWidth={r * 0.2} strokeLinecap="round" />
    </g>
  );
};
const Tick: React.FC<{ x: number; y: number; start: number; end?: number; r?: number }> = ({ x, y, start, end, r = 30 }) => {
  const f = useCurrentFrame();
  const o = end === undefined ? 1 : 1 - e(f, end, 8);
  if (f < start || o <= 0) return null;
  return (
    <g transform={`translate(${x} ${y}) scale(${pop(f, start)})`} opacity={o}>
      <circle r={r} fill={OK} />
      <path d={`M ${-r * 0.45} ${r * 0.02} L ${-r * 0.1} ${r * 0.38} L ${r * 0.5} ${-r * 0.36}`} stroke="#fff" strokeWidth={r * 0.2} strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </g>
  );
};

/** A bracket over a span of dominoes. */
const Bracket: React.FC<{ x1: number; x2: number; y: number; start: number; end?: number; color?: string; label?: string }> = ({ x1, x2, y, start, end, color = VIO, label }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end);
  if (f < start || o <= 0) return null;
  return (
    <g opacity={o}>
      <path d={`M ${x1} ${y + 26} V ${y} H ${x2} V ${y + 26}`} fill="none" stroke={color} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - e(f, start, 14)} />
      {label && <text x={(x1 + x2) / 2} y={y - 18} textAnchor="middle" fill={color} fontFamily={NUNITO} fontWeight={900} fontSize={48}>{label}</text>}
    </g>
  );
};

const QCard: React.FC<{ f: number; scene: Scene; top?: number }> = ({ f, scene, top = 140 }) => (
  <div style={{ position: 'absolute', left: 100, top, width: 1720, background: C.card, borderRadius: 32, padding: '30px 50px', fontSize: 58, fontWeight: 600, lineHeight: 1.5, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
    <div>How many <Mark on={at(scene, 1, 0.1)}>functions <Tex tex="f" size={60} /></Mark> from <Tex tex="\{1,2,\dots,12\}" size={60} /> to itself satisfy</div>
    <div style={{ marginTop: 6 }}>
      <Mark on={at(scene, 2, 0.1)}><Tex tex="f(f(n)) = 13 - n" size={66} /></Mark> for every <Tex tex="n" size={60} /> ?
    </div>
  </div>
);

const CHOICES = ['15', '60', '120', '720', '960'];
const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number; size?: number }> = ({ x, y, start, size = 62 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 24 }}>
      {CHOICES.map((c, i) => (
        <div key={c} style={{ ...fadeUp(f, start(i), 10), background: C.card, borderRadius: 20, padding: '14px 32px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
          <span style={{ color: C.muted, fontSize: 40, marginRight: 14 }}>{'ABCDE'[i]}</span>
          {c}
        </div>
      ))}
    </div>
  );
};

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const l2 = L(1, 0.1);
  return (
    <>
      <Stage>
        {range(12).map((k) => {
          const st = L(0, 0.35) + k * 5;
          const b = Math.sin(Math.PI * c01((f - st) / 16));
          return <Chip key={k} x={300 + 120 * k} y={420} t={String(k + 1)} scale={1 + 0.2 * b} />;
        })}
      </Stage>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 150, textAlign: 'center' }}>
        <Tex tex="f(f(n)) = 13 - n" size={72} />
      </div>
      {f >= l2 && (
        <>
          <div style={{ position: 'absolute', left: 620, top: 600, transform: `translateX(-50%) scale(${pop(f, l2)})`, background: C.card, border: `6px solid ${VIO}`, borderRadius: 40, padding: '10px 40px', fontSize: 62, fontWeight: 900, whiteSpace: 'nowrap', color: VIO }}>more than 100?</div>
          <div style={{ position: 'absolute', left: 1300, top: 600, transform: `translateX(-50%) scale(${pop(f, l2 + 8)})`, background: C.card, border: `6px solid ${GREEN}`, borderRadius: 40, padding: '10px 40px', fontSize: 62, fontWeight: 900, whiteSpace: 'nowrap', color: GREEN }}>fewer?</div>
          <Words x={1005} y={622} start={l2 + 4} w={120} size={44} color={C.muted} align="center">vs</Words>
        </>
      )}
      <PillTag x={960} y={740} start={at(scene, 1, 0.6)} color={AMB} size={48}>Guess!</PillTag>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cs = [at(scene, 3, 0.05), at(scene, 3, 0.4), at(scene, 3, 0.7), at(scene, 4, 0.05), at(scene, 4, 0.55)];
  return (
    <>
      <QCard f={f} scene={scene} />
      <ChoiceRow x={100} y={560} start={(i) => cs[i]} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const fold = L(2, 0.08);
  const fp = e(f, fold, 34);
  const early = f < L(2, 0);
  const arc = e(f, L(3, 0.1), 22);
  const flash = (t0: number) => 1 + 0.22 * Math.sin(Math.PI * c01((f - t0) / 16));
  const chips = range(12).map((k) => {
    const n = k + 1;
    const row: Pt = [300 + 120 * k, 330];
    const dom: Pt = n <= 6 ? [DX(n), 330] : [DX(13 - n), 500];
    const x = mix(row[0], dom[0], fp);
    const y = mix(row[1], dom[1], fp);
    const sc = n === 1 || n === 12 ? flash(L(2, 0.5)) : n === 2 || n === 11 ? flash(L(2, 0.66)) : 1;
    return <Chip key={n} x={x} y={y} t={String(n)} s={0.9} scale={sc} m={n === 4 && early && f >= L(0, 0.2) ? 'lit' : n === 9 && early && f >= L(1, 0.35) ? 'lit' : 'plain'} />;
  });
  const q: Box = boxOf(960, 600, '?', 0.9);
  return (
    <>
      <Stage>
        {fp > 0.95 && range(6).map((k) => <rect key={k} x={DX(k + 1) - 62} y={330 - 62} width={124} height={500 - 330 + 124} rx={34} fill={C.card} stroke={C.line} strokeWidth={4} opacity={e(f, fold + 30, 10)} />)}
        {chips}
        {early && (
          <g opacity={1 - e(f, L(2, 0), 8)}>
            <Chip x={960} y={600} t="?" s={0.9} o={e(f, L(0, 0.35), 8)} />
            <Arr a={boxOf(660, 330, '4', 0.9)} b={q} p={e(f, L(0, 0.35), 22)} color={GREEN} />
            <Arr a={q} b={boxOf(1260, 330, '9', 0.9)} p={e(f, L(1, 0.15), 22)} color={GREEN} />
          </g>
        )}
        {fp > 0.95 && <Arr a={boxOf(460, 330, '1', 0.9)} b={boxOf(460, 500, '12', 0.9)} bow={1.0} p={arc} color={VIO} w={9} />}
      </Stage>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 110, textAlign: 'center' }}><Tex tex="f(f(n)) = 13 - n" size={64} /></div>
      <Tx x={770} y={470} start={L(0, 0.4)} end={L(2, 0)} tex="f" size={64} color={GREEN} />
      <Tx x={1130} y={470} start={L(1, 0.3)} end={L(2, 0)} tex="13 - 4 = 9" size={56} />
      {range(6).map((k) => (
        <Tx key={k} x={DX(k + 1) - 70} y={590} start={L(2, 0.34 + 0.05 * k)} tex="=\,13" size={48} color={C.muted} />
      ))}
      <Tx x={170} y={380} start={L(3, 0.25)} tex="f,\ f" size={64} color={VIO} />
    </>
  );
};

const makePause = (text: React.ReactNode, choices = true): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 100, top: 160, width: 940, background: C.card, borderRadius: 32, padding: '30px 44px', fontSize: 54, fontWeight: 700, lineHeight: 1.5, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 4) }}>
        {text}
      </div>
      {choices && <ChoiceRow x={100} y={640} start={() => 4} size={54} />}
      <Countdown scene={scene} seconds={5} x={1480} y={470} tick={TICK} />
    </>
  );
};

const Sol1Loop: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const pulse = (k: number) => Math.sin(Math.PI * c01((f - (L(5, 0.12) + k * 22)) / 30));
  const glow = [0, 1, 2, 3].map((k) => (f >= L(5) ? pulse(k) : 0));
  const arr = [e(f, L(0, 0.45), 20), e(f, L(1, 0.4), 20), e(f, L(3, 0.3), 20), e(f, L(4, 0.35), 20)];
  const corners: [Corner, Corner, Corner, Corner] = [
    { t: '1', at: 3 },
    { t: 'c', m: 'c', at: L(0, 0.35), ring: f >= L(2, 0.1) && f < L(3, 0) ? 1 : 0 },
    { t: '12', at: L(1, 0.1) },
    { t: '13 − c', m: 'c', at: L(3, 0.05) },
  ];
  const diag2 = e(f, L(6, 0.05), 20);
  return (
    <>
      <Stage>
        <Loop cx={560} cy={450} side={320} corners={corners} arr={arr} glow={glow} diag={[e(f, L(1, 0.05), 24), diag2]} />
      </Stage>
      <div style={{ position: 'absolute', left: 560, top: 450, transform: 'translate(-50%,-50%)' }}>
        {f >= L(1, 0.15) && f < L(5, 0.05) && <PillTag x={0} y={-30} start={L(1, 0.15)} end={L(5, 0)} color={VIO} size={36}>partner of 1</PillTag>}
      </div>
      <PillTag x={560} y={425} start={L(5, 0.35)} end={L(6, 0)} color={GREEN} size={44}>loop of 4</PillTag>
      <Tx x={900} y={150} start={L(0, 0.55)} tex={`f(1) = ${CC}`} size={56} />
      <Tx x={900} y={245} start={L(1, 0.55)} tex={`f(${CC}) = 12`} size={56} />
      <Tx x={1380} y={252} start={L(1, 0.65)} tex="f(f(1)) = 12" size={46} color={VIO} />
      <Tx x={900} y={340} start={L(2, 0.35)} tex={`\\text{goal: } f(f(${CC})) = ${NC}`} size={50} color={C.muted} />
      <Tx x={900} y={435} start={L(3, 0.45)} tex={`f(12) = ${NC}`} size={56} />
      <Tx x={1380} y={442} start={L(3, 0.6)} tex={`f(f(${CC})) = ${NC}`} size={44} color={VIO} />
      <Tx x={900} y={530} start={L(4, 0.5)} tex={`f(${NC}) = 1`} size={56} />
      <Tx x={1380} y={537} start={L(4, 0.65)} tex="f(f(12)) = 1" size={44} color={VIO} />
      <Tx x={900} y={650} start={L(6, 0.3)} tex="1 + 12 = 13" size={56} color={VIO} />
      <Tx x={900} y={735} start={L(6, 0.6)} tex={`${CC} + (${NC}) = 13`} size={56} color={VIO} />
    </>
  );
};

const Sol1C: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const ex = f >= L(3, 0);
  const arr = ex ? [e(f, L(3, 0.35), 14), e(f, L(3, 0.5), 14), e(f, L(3, 0.65), 14), e(f, L(3, 0.8), 14)] : [1, 1, 1, 1];
  const corners: [Corner, Corner, Corner, Corner] = ex
    ? [{ t: '1' }, { t: '2', m: 'c' }, { t: '12' }, { t: '11', m: 'c' }]
    : [{ t: '1' }, { t: 'c', m: 'c' }, { t: '12' }, { t: '13 − c', m: 'c' }];
  const d5 = (k: number) => L(4, 0.1 + 0.2 * k);
  const pairs: [string, string][] = [['1', '12'], ['2', '11'], ['12', '1'], ['11', '2']];
  return (
    <>
      <Stage>
        <Loop cx={310} cy={440} side={250} s={0.85} corners={corners} arr={arr} arrOp={ex ? 1 : 0.5} diag={[f >= L(4, 0) ? 1 : 0, f >= L(4, 0) ? 1 : 0]} diagO={0.5} />
        {range(12).map((k) => {
          const n = k + 1;
          const edge = n === 1 || n === 12;
          return <Chip key={n} x={660 + 100 * k} y={600} t={String(n)} s={0.85} o={e(f, L(2, 0.1), 10) * (1 - e(f, L(3, 0), 8))} m={f >= L(2, 0.35) ? (edge ? 'grey' : 'lit') : 'plain'} />;
        })}
        <Cross x={1790} y={195} start={L(0, 0.75)} end={L(3, 0)} />
        <Cross x={1790} y={410} start={L(1, 0.85)} end={L(3, 0)} />
        {pairs.map((p, k) => <Tick key={k} x={k % 2 === 0 ? 1090 : 1560} y={k < 2 ? 640 : 740} start={d5(k) + 10} />)}
      </Stage>
      <Tx x={620} y={160} start={L(0, 0.2)} end={L(3, 0)} tex="c=1?\ \ f(1)=1\Rightarrow f(f(1))=1\ne 12" size={50} />
      <Tx x={620} y={290} start={L(1, 0.1)} end={L(3, 0)} tex="c=12?\ \ f(1)=12\Rightarrow f(12)=f(f(1))=12" size={50} />
      <Tx x={620} y={365} start={L(1, 0.55)} end={L(3, 0)} tex="\Rightarrow f(f(12))=12\ne 1" size={50} />
      <PillTag x={1060} y={700} start={L(2, 0.55)} end={L(3, 0)} color={GREEN} size={56}>10 choices</PillTag>
      {pairs.map((p, k) => (
        <Tx key={k} x={k % 2 === 0 ? 700 : 1170} y={k < 2 ? 610 : 710} start={d5(k)} tex={`${p[0]} \\Rightarrow ${p[1]}`} size={58} color={VIO} />
      ))}
      <Words x={620} y={535} start={L(4, 0.05)} size={48} w={1000} color={C.muted}>two steps = the partner (sum 13)</Words>
    </>
  );
};

const Sol1Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const rowX = (n: number) => 300 + 120 * (n - 1);
  const Y0 = 200;
  const SQ = [480, 960, 1440];
  const SY = 500;
  const SIDE = 220;
  const S = 0.85;
  const flies = [L(0, 0.58), L(2, 0.58), L(3, 0.62)];
  const sets: number[][] = [[1, 2, 12, 11], [3, 4, 10, 9], [5, 6, 8, 7]]; // TL, TR, BR, BL
  const landed = flies.map((t) => f >= t + 5 * 3 + 26);
  const used = (n: number) => sets.some((st, k) => f >= flies[k] && st.includes(n));
  const mode = (n: number): Mode => {
    if (f < L(0, 0.15)) return 'plain';
    if (used(n)) return 'grey';
    if (f < L(1, 0)) return n === 1 || n === 12 ? 'grey' : 'lit';
    if (f < L(2, 0.05)) return 'plain';
    if (f < L(3, 0)) return n === 3 || n === 10 ? 'grey' : n >= 4 && n <= 9 ? 'lit' : 'plain';
    if (f < L(3, 0.3)) return 'plain';
    return n === 5 || n === 8 ? 'grey' : 'lit';
  };
  const ringOn = (n: number) => {
    if (n === 2) return f >= L(0, 0.45) && f < flies[0] + 20 ? 1 : 0;
    if (n === 3) return f >= L(1, 0.4) && f < flies[1] + 10 ? 1 : 0;
    if (n === 4) return f >= L(2, 0.4) && f < flies[1] + 20 ? 1 : 0;
    if (n === 5) return f >= L(3, 0.1) && f < flies[2] + 10 ? 1 : 0;
    if (n === 6) return f >= L(3, 0.45) && f < flies[2] + 20 ? 1 : 0;
    return 0;
  };
  const glow = (n: number) => (n === 3 && f >= L(1, 0.4) ? 1 : 0);
  void glow;
  const arrStart = flies.map((t) => t + 5 * 3 + 26);
  const flyChips = sets.map((st, k) =>
    st.map((n, j) => {
      const t0 = flies[k] + 5 * j;
      const p = e(f, t0, 26);
      if (f < t0 || landed[k]) return null;
      const P = cornerPos(SQ[k], SY, SIDE)[j];
      return <Chip key={`${k}-${j}`} x={mix(rowX(n), P[0], p)} y={mix(Y0, P[1], p)} t={String(n)} s={S} />;
    }),
  );
  const loops = sets.map((st, k) => {
    if (!landed[k]) return null;
    return (
      <Loop key={k} cx={SQ[k]} cy={SY} side={SIDE} s={S} corners={st.map((n) => ({ t: String(n) })) as [Corner, Corner, Corner, Corner]} arr={[0, 1, 2, 3].map((j) => e(f, arrStart[k] + 6 * j, 14))} diag={[e(f, arrStart[k] + 28, 14), e(f, arrStart[k] + 28, 14)]} diagO={0.5} />
    );
  });
  const cnt = f >= L(3, 0.62) ? '10\\times 6\\times 2' : f >= L(2, 0.55) ? '10\\times 6' : '10';
  const cStart = f >= L(3, 0.62) ? L(3, 0.62) : f >= L(2, 0.55) ? L(2, 0.55) : L(0, 0.75);
  const eq = f >= L(4, 0.05);
  return (
    <>
      <Stage>
        {range(12).map((k) => <Chip key={k} x={rowX(k + 1)} y={Y0} t={String(k + 1)} s={0.9} m={mode(k + 1)} ring={ringOn(k + 1)} />)}
        {flyChips}
        {loops}
      </Stage>
      {f >= L(0, 0.75) && (
        <div style={{ position: 'absolute', left: 420, top: 690, whiteSpace: 'nowrap', ...fadeUp(f, cStart, 8) }}>
          <Tex tex={eq ? '10\\times 6\\times 2 = 120' : cnt} size={88} color={eq ? OK : undefined} />
        </div>
      )}
      {f >= L(1, 0.4) && f < L(2, 0) && <Words x={1100} y={715} start={L(1, 0.4)} size={52} color={C.muted}>8 numbers left</Words>}
      <Badge x={1250} y={705} start={at(scene, 4, 0.88)}>C &nbsp;120</Badge>
    </>
  );
};

const TEAM_BR: [number, number][] = [[1, 2], [3, 4], [5, 6]];
const Sol2Teams: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const doms = range(6).map((k) => {
    const n = k + 1;
    const slide = e(f, L(0, 0.05 + 0.08 * k), 18);
    const flashT = (t0: number) => 1 + 0.12 * Math.sin(Math.PI * c01((f - t0) / 14));
    let bg: DomProps['bg'] = 'plain';
    let sc = 1;
    const ph3 = f >= L(2, 0) && f < L(3, 0);
    if (ph3) {
      if (f < L(2, 0.5)) {
        if (n === 1) bg = 'ring';
        else sc = flashT(L(2, 0.1 + 0.06 * (n - 2)));
      } else {
        if (n <= 2) bg = 'grey';
        else if (n === 3) bg = 'ring';
        else sc = flashT(L(2, 0.58 + 0.07 * (n - 4)));
      }
    }
    return <Dom key={n} x={DX(n)} yt={330} yb={500} top={String(n)} bot={String(13 - n)} bg={bg} scale={sc} o={slide} />;
  });
  const br = (i: number) => TEAM_BR[i];
  return (
    <>
      <Stage>
        {doms}
        {br(0) && [0, 1, 2].map((i) => {
          const [a, b] = br(i);
          const st = i === 0 ? L(1, 0.15) : i === 1 ? L(1, 0.55) : L(1, 0.72);
          return <Bracket key={`a${i}`} x1={DX(a) - 62} x2={DX(b) + 62} y={226} start={st} end={L(2, 0)} />;
        })}
        {[0, 1, 2].map((i) => {
          const [a, b] = br(i);
          return <Bracket key={`b${i}`} x1={DX(a) - 62} x2={DX(b) + 62} y={226} start={L(3, 0.55 + 0.1 * i)} />;
        })}
      </Stage>
      {range(6).map((k) => <Tx key={k} x={DX(k + 1) - 70} y={590} start={L(0, 0.15 + 0.08 * k)} tex="=\,13" size={48} color={C.muted} />)}
      <Words x={DX(1)} y={110} w={560} start={L(1, 0.2)} end={L(2, 0)} size={48} color={VIO} align="center">team = 1 loop</Words>
      <Words x={960} y={690} w={900} start={L(1, 0.75)} end={L(2, 0)} size={60} color={VIO} align="center" weight={900}>3 teams of 2</Words>
      <Tx x={960} y={680} start={L(2, 0.38)} end={L(2, 0.5)} tex="5" size={96} center color={AMB} />
      <Tx x={960} y={680} start={L(2, 0.5)} end={L(3, 0)} tex="5 \times 3" size={96} center color={AMB} />
      <Tx x={960} y={680} start={L(3, 0.1)} tex="5 \times 3 \times 1 = 15" size={96} center color={GREEN} />
    </>
  );
};

const Sol2Join: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  // L1: team 1/12 + 2/11 becomes a square (TL 1, TR 2, BR 12, BL 11)
  const m = e(f, L(0, 0.2), 40);
  const Pq = cornerPos(560, 450, 300);
  const nums: [string, Pt, Pt][] = [
    ['1', [DX(1), 330], Pq[0]], ['2', [DX(2), 330], Pq[1]], ['12', [DX(1), 500], Pq[2]], ['11', [DX(2), 500], Pq[3]],
  ];
  const showRow = f < L(0, 0.2) + 46;
  const phase1 = f < L(2, 0);
  const squareCorners: [Corner, Corner, Corner, Corner] = [{ t: '1' }, { t: '2' }, { t: '12' }, { t: '11' }];
  // L2: two copies
  const firstL = e(f, L(1, 0.2), 14);
  const rest = (t: number) => [firstL, e(f, L(1, 0.5), 14), e(f, L(1, 0.58), 14), e(f, L(1, 0.66), 14)].map((v, i) => (i === 0 ? v : v * t));
  void rest;
  const cwArr = [e(f, L(1, 0.2), 14), e(f, L(1, 0.5), 14), e(f, L(1, 0.58), 14), e(f, L(1, 0.66), 14)];
  const ccwArr = [e(f, L(1, 0.35), 14), e(f, L(1, 0.5), 14), e(f, L(1, 0.58), 14), e(f, L(1, 0.66), 14)];
  const firstCols = [AMB, GREEN, GREEN, GREEN];
  const l2 = f >= L(1, 0) && f < L(2, 0);
  const l3 = f >= L(2, 0) && f < L(3, 0);
  const tail = f >= L(3, 0) && f < L(5, 0);
  const link = f >= L(5, 0);
  // L4+: dominoes with brackets
  const DY = 250;
  return (
    <>
      <Stage>
        {showRow && nums.map(([t, a, b], i) => (
          <Chip key={t} x={mix(a[0], b[0], m)} y={mix(a[1], b[1], m)} t={t} />
        ))}
        {f < L(0, 0.2) + 46 && f < L(1, 0) && range(2).map((k) => (
          <rect key={k} x={DX(k + 1) - 62} y={330 - 62} width={124} height={500 - 330 + 124} rx={34} fill="none" stroke={C.line} strokeWidth={4} opacity={1 - m} />
        ))}
        {(f >= L(0, 0.2) + 46) && f < L(2, 0) && (
          <Loop cx={560} cy={450} side={300} corners={squareCorners} arr={f < L(1, 0) ? [0, 0, 0, 0] : cwArr} arrColors={firstCols} diag={[e(f, L(0, 0.7), 20), e(f, L(0, 0.8), 20)]} diagO={0.6} />
        )}
        {l2 && <Loop cx={1360} cy={450} side={300} corners={squareCorners} dir="ccw" arr={ccwArr} arrColors={firstCols} diag={[1, 1]} diagO={0.6} o={e(f, L(1, 0.3), 12)} />}
        {l3 && (
          <g>
            <Loop cx={960} cy={420} side={300} corners={squareCorners} bow={0.14} arr={[e(f, L(2, 0.1), 16), e(f, L(2, 0.1), 16), e(f, L(2, 0.1), 16), e(f, L(2, 0.1), 16)]} o={e(f, L(2, 0), 8)} />
            <Loop cx={960} cy={420} side={300} corners={squareCorners.map((c) => ({ ...c, hide: true })) as [Corner, Corner, Corner, Corner]} dir="ccw" bow={-0.14} arr={[1, 1, 1, 1].map(() => e(f, L(2, 0.25), 16))} arrColors={[VIO, VIO, VIO, VIO]} o={e(f, L(2, 0), 8)} />
            <g opacity={e(f, L(2, 0.5), 14)} transform="translate(960 420)">
              <path d="M -52 -26 A 58 58 0 1 1 -52 26" fill="none" stroke={AMB} strokeWidth={8} strokeLinecap="round" />
              <polygon points="-70,-14 -34,-30 -44,-2" fill={AMB} transform="rotate(-8 -52 -26)" />
              <polygon points="-70,14 -34,30 -44,2" fill={AMB} transform="rotate(8 -52 26)" />
            </g>
          </g>
        )}
        {tail && range(6).map((k) => <Dom key={k} x={DX(k + 1)} yt={DY} yb={DY + 150} top={String(k + 1)} bot={String(12 - k)} s={0.85} o={e(f, L(3, 0), 12)} />)}
        {tail && [0, 1, 2].map((i) => <Bracket key={i} x1={DX(TEAM_BR[i][0]) - 62} x2={DX(TEAM_BR[i][1]) + 62} y={DY - 100} start={L(3, 0)} />)}
      </Stage>
      {l2 && <Words x={560} y={650} w={600} start={L(1, 0.05)} size={48} color={C.muted} align="center">clockwise</Words>}
      {l2 && <Words x={1360} y={650} w={700} start={L(1, 0.3)} size={48} color={C.muted} align="center">counterclockwise</Words>}
      {l2 && <PillTag x={960} y={740} start={L(1, 0.72)} end={L(2, 0)} color={GREEN} size={48}>first step chosen, rest forced</PillTag>}
      {l3 && <Words x={960} y={650} w={1200} start={L(2, 0.5)} size={56} color={VIO} align="center" weight={900}>same loop, opposite directions</Words>}
      {tail && [0, 1, 2].map((i) => <Tx key={i} x={(DX(TEAM_BR[i][0]) + DX(TEAM_BR[i][1])) / 2} y={DY + 230} start={L(3, 0.1 + 0.12 * i)} tex="\times 2" size={60} color={VIO} center />)}
      {tail && <Tx x={960} y={DY + 330} start={L(3, 0.5)} tex="2\times 2\times 2 = 2^3 = 8" size={80} center />}
      {f >= L(4, 0) && f < L(5, 0) && <Tx x={960} y={DY + 450} start={L(4, 0.1)} tex="15 \times 8 = 120" size={96} center color={GREEN} />}
      {link && (
        <div style={{ position: 'absolute', left: 0, width: 1920, top: 250, display: 'flex', justifyContent: 'center', alignItems: 'flex-start', gap: 36, fontWeight: 900, fontSize: 130, ...fadeUp(f, L(5, 0.1)) }}>
          <span>10</span><span style={{ color: C.muted }}>=</span>
          <div style={{ textAlign: 'center' }}><div>5</div><div style={{ fontSize: 44, color: GREEN, lineHeight: 1.1, marginTop: 8, opacity: e(f, L(5, 0.45), 10) }}>teammates<br />for 1/12</div></div>
          <span style={{ color: C.muted }}>×</span>
          <div style={{ textAlign: 'center' }}><div>2</div><div style={{ fontSize: 44, color: VIO, lineHeight: 1.1, marginTop: 8, opacity: e(f, L(5, 0.7), 10) }}>directions</div></div>
        </div>
      )}
      {f >= L(6, 0.1) && <PillTag x={960} y={640} start={L(6, 0.1)} color={VIO} size={56}>names every factor</PillTag>}
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const hdr = (ch: string, val: string, start: number, end?: number) => (
    <>
      <Letter x={170} y={215} start={start} end={end} ch={ch} />
      <Words x={250} y={178} start={start} end={end} size={64} w={300} color={RED} weight={900}>{val}</Words>
    </>
  );
  const f6 = e(f, L(3, 0.35), 12);
  return (
    <>
      {/* A */}
      <Card x={100} y={150} w={1720} h={280} start={L(0, 0.05)} end={L(1, 0)} border={RED} />
      {hdr('A', '15', L(0, 0.1), L(1, 0))}
      <Tx x={600} y={185} start={L(0, 0.3)} end={L(1, 0)} tex="15\ \text{teams}" size={72} />
      <Tx x={600} y={290} start={L(0, 0.6)} end={L(1, 0)} tex="15\ {\color{#ef4343}\cancel{\times 8}}" size={80} />
      {/* B */}
      <Card x={100} y={150} w={1720} h={330} start={L(1, 0.05)} end={L(2, 0)} border={RED} />
      {hdr('B', '60', L(1, 0.1), L(2, 0))}
      <Tx x={600} y={185} start={L(1, 0.3)} end={L(2, 0)} tex="15\times 2\times 2" size={80} color={RED} />
      <Tx x={600} y={310} start={L(1, 0.65)} end={L(2, 0)} tex="15\times 2\times 2\times {\color{#21c45d}2}\ \text{(one per team)}" size={62} color={C.muted} />
      {/* D */}
      <Card x={100} y={150} w={1720} h={540} start={L(2, 0.05)} end={L(5, 0)} border={RED} />
      {hdr('D', '720', L(2, 0.1), L(5, 0))}
      <div style={{ position: 'absolute', left: 600, top: 170, display: 'flex', alignItems: 'center', gap: 10, opacity: vis(f, L(2, 0.2), L(5, 0)) }}>
        <Tex tex="15\times" size={80} />
        <div style={{ borderRadius: 60, border: `6px solid ${RED}`, padding: '0 22px', background: f >= L(3, 0.15) ? '#fdeaea' : 'transparent', borderColor: f >= L(3, 0.15) ? RED : 'transparent' }}><Tex tex="6" size={80} /></div>
        <Tex tex="\times 8" size={80} />
      </div>
      <Tx x={1120} y={185} start={L(2, 0.3)} end={L(5, 0)} tex="6 = 3!" size={72} color={VIO} />
      <div style={{ position: 'absolute', left: 300, top: 340, display: 'flex', gap: 40, opacity: vis(f, L(2, 0.5), L(5, 0)) }}>
        {['1st team', '2nd team', '3rd team'].map((t, i) => (
          <div key={t} style={{ ...fadeUp(f, L(2, 0.5 + 0.1 * i), 10), width: 360, textAlign: 'center', background: C.violetSoft, border: `5px solid ${VIO}`, borderRadius: 28, padding: '14px 0', fontSize: 54, fontWeight: 800, color: VIO }}>{t}</div>
        ))}
      </div>
      <Words x={960} y={462} w={1500} start={L(3, 0.2)} end={L(5, 0)} size={56} color={RED} align="center">same split, counted 6 times</Words>
      <Tx x={960} y={535} start={L(4, 0.35)} end={L(5, 0)} tex="720 \div 6 = 120" size={104} color={OK} center />
      {/* E */}
      <Card x={100} y={150} w={1720} h={190} start={L(5, 0.05)} border={RED} />
      {hdr('E', '960', L(5, 0.1))}
      <Tx x={600} y={175} start={L(5, 0.3)} tex="15\times 4^3 = 15\times 64" size={80} />
      <Stage>
        {f >= L(6, 0) && (
          <g>
            <Chip x={600} y={560} t="1" o={e(f, L(6, 0.05), 8)} />
            <Chip x={960} y={560} t="2" o={e(f, L(6, 0.05), 8)} />
            <Chip x={1320} y={560} t="12" o={e(f, L(6, 0.05), 8)} m={f >= L(6, 0.7) ? 'ok' : 'plain'} />
            <Chip x={960} y={745} t="1" o={e(f, L(6, 0.05), 8)} />
            <Arr a={boxOf(600, 560, '1')} b={boxOf(960, 560, '2')} p={e(f, L(6, 0.15), 18)} color={AMB} />
            <Arr a={boxOf(960, 560, '2')} b={boxOf(1320, 560, '12')} p={e(f, L(6, 0.6), 18)} color={GREEN} />
            <Arr a={boxOf(960, 560, '2')} b={boxOf(960, 745, '3')} p={e(f, L(6, 0.35), 18)} color={GHOST} dash />
            <Cross x={1040} y={655} start={L(6, 0.5)} r={34} />
          </g>
        )}
      </Stage>
      {f >= L(6, 0) && (
        <>
          <Words x={780} y={450} w={360} start={L(6, 0.2)} size={48} color={AMB} align="center">1 → 2</Words>
          <Words x={1140} y={450} w={360} start={L(6, 0.65)} size={48} color={OK} align="center">forced</Words>
          <Words x={1090} y={700} w={600} start={L(6, 0.5)} size={48} color={RED}>not free</Words>
        </>
      )}
      <div style={{ opacity: 0 * f6 }} />
    </>
  );
};

const VARIANT_TEXT = (
  <>
    <Tex tex="f:\{1,\dots,8\}\to\{1,\dots,8\}" size={64} />
  </>
);
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <div style={{ position: 'absolute', left: 100, top: 150, width: 1720, background: C.card, borderRadius: 32, padding: '30px 50px', fontSize: 58, fontWeight: 600, lineHeight: 1.6, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
        <div style={{ opacity: e(f, L(0, 0.3), 10) }}>{VARIANT_TEXT}</div>
        <div style={{ opacity: e(f, L(1, 0.15), 10) }}><Tex tex="f(f(n)) = 9 - n" size={70} /></div>
        <div style={{ opacity: e(f, L(1, 0.7), 10), color: GREEN, fontWeight: 900 }}>How many functions?</div>
      </div>
      <Stage>
        {range(8).map((k) => <Chip key={k} x={560 + 120 * k} y={640} t={String(k + 1)} o={e(f, L(0, 0.4 + 0.05 * k), 10)} />)}
      </Stage>
    </>
  );
};

const VariantAns: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const five = f >= L(4, 0);
  const DV = (n: number) => 250 + 170 * (n - 1);
  const mode = (n: number): Mode => {
    if (f < L(1, 0.05)) return 'plain';
    if (f < L(2, 0.05)) return n === 1 || n === 8 ? 'grey' : 'lit';
    if (f < L(3, 0)) return n === 3 || n === 6 ? 'grey' : n === 4 || n === 5 ? 'lit' : n === 2 || n === 7 || n === 1 || n === 8 ? 'grey' : 'plain';
    return 'plain';
  };
  const ringN = (n: number) => (n === 3 && f >= L(2, 0.2) && f < L(3, 0) ? 1 : 0);
  const tops = [1, 2, 3, 4];
  const sq: [Corner, Corner, Corner, Corner] = [{ t: '1' }, { t: '2' }, { t: '8' }, { t: '7' }];
  const dom5 = (n: number) => DX(n) + 0;
  return (
    <>
      <Stage>
        {!five && tops.map((n, k) => (
          <Dom key={n} x={DV(n)} yt={300} yb={470} top={String(n)} bot={String(9 - n)} s={0.85} o={e(f, L(0, 0.1 + 0.1 * k), 14)} mt={mode(n)} mb={mode(9 - n)} />
        ))}
        {!five && range(4).map((k) => (
          <g key={`r${k}`}>{ringN(k + 1) > 0 && <rect x={DV(k + 1) - 62} y={300 - 62} width={124} height={170 + 124} rx={34} fill="none" stroke={GREEN} strokeWidth={8} />}</g>
        ))}
        {!five && f >= L(1, 0.45) && <Loop cx={1380} cy={420} side={280} s={0.85} corners={sq} arr={[e(f, L(1, 0.55), 16), e(f, L(1, 0.65), 16), e(f, L(1, 0.75), 16), e(f, L(1, 0.85), 16)]} diag={[e(f, L(1, 0.7), 16), e(f, L(1, 0.7), 16)]} diagO={0.5} o={1 - e(f, L(3, 0), 8)} />}
        {five && range(5).map((k) => <Dom key={k} x={dom5(k + 1)} yt={300} yb={470} top={String(k + 1)} bot={String(10 - k)} o={e(f, L(4, 0.05 + 0.05 * k), 14)} bg={k === 4 ? 'red' : 'plain'} />)}
        {five && [0, 1].map((i) => <Bracket key={i} x1={dom5(2 * i + 1) - 62} x2={dom5(2 * i + 2) + 62} y={206} start={L(4, 0.35 + 0.1 * i)} />)}
        {five && <Cross x={dom5(5)} y={206 + 10} start={L(4, 0.6)} r={36} />}
      </Stage>
      {!five && tops.map((n, k) => <Tx key={n} x={DV(n) - 52} y={560} start={L(0, 0.3 + 0.1 * k)} tex="=\,9" size={48} color={C.muted} />)}
      {five && range(5).map((k) => <Tx key={k} x={dom5(k + 1) - 70} y={590} start={L(4, 0.1 + 0.05 * k)} tex="=\,11" size={48} color={C.muted} />)}
      {!five && f >= L(1, 0.35) && f < L(2, 0) && <Tx x={300} y={690} start={L(1, 0.35)} tex="6" size={96} color={AMB} />}
      {!five && f >= L(2, 0) && f < L(3, 0) && <Tx x={300} y={690} start={L(2, 0.5)} tex="6\times 2 = 12" size={96} color={AMB} />}
      {!five && f >= L(2, 0) && f < L(3, 0) && <Badge x={950} y={700} start={L(2, 0.88)}>12</Badge>}
      {!five && f >= L(3, 0) && <Bracket1 start={L(3, 0.1)} />}
      {!five && f >= L(3, 0) && <Words x={300} y={640} w={1000} start={L(3, 0.15)} size={48} color={C.muted}>1/8 picks a teammate: 3 choices</Words>}
      {!five && f >= L(3, 0) && <Tx x={300} y={710} start={L(3, 0.55)} tex="3\times 2\times 2 = 12" size={96} color={GREEN} />}
      {five && <Tx x={1500} y={330} start={L(4, 0.72)} tex="0" size={150} color={RED} />}
      {five && <Words x={DX(5)} y={655} w={500} start={L(4, 0.72)} size={44} color={RED} align="center">one pair left over</Words>}
    </>
  );
};
// two brackets over the four dominoes of the variant (1/8+2/7, 3/6+4/5)
const Bracket1: React.FC<{ start: number }> = ({ start }) => {
  const DV = (n: number) => 250 + 170 * (n - 1);
  return (
    <Stage>
      <Bracket x1={DV(1) - 62} x2={DV(2) + 62} y={206} start={start} />
      <Bracket x1={DV(3) - 62} x2={DV(4) + 62} y={206} start={start + 8} />
    </Stage>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const P = cornerPos(560, 450, 320);
  const dp = e(f, L(0, 0.35), 24);
  return (
    <>
      <Stage>
        <Loop cx={560} cy={450} side={320} corners={[{ t: '1' }, { t: '?', m: 'c' }, { t: '12' }, { t: '?', m: 'c' }]} diag={[0, 0]} />
        <Arr a={boxOf(P[0][0], P[0][1], '1')} b={boxOf(P[2][0], P[2][1], '12')} bow={0.0} p={dp} color={VIO} w={10} o={f >= L(0, 0.35) ? 1 : 0} />
      </Stage>
      <Tx x={570} y={325} start={L(0, 0.45)} tex="f,\ f" size={60} color={VIO} />
      <Words x={1000} y={260} w={840} start={L(0, 0.55)} size={58} color={VIO} weight={900}>2 steps = the partner</Words>
      <Card x={960} y={150} w={920} h={300} start={L(1, 0.1)} border={GREEN} />
      <Words x={1000} y={180} w={840} start={L(1, 0.2)} size={52} color={C.muted}>count:</Words>
      <Words x={1000} y={260} w={840} start={L(1, 0.3)} size={54}>ways to team up the pairs</Words>
      <Words x={1000} y={350} w={840} start={L(1, 0.6)} size={54} color={VIO}>× 2 for each loop</Words>
      <SignOff start={L(2, 0.1)} text="Keep exploring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(<>How many functions <Tex tex="f" size={56} /> on <Tex tex="\{1,\dots,12\}" size={56} /> have <Tex tex="f(f(n)) = 13 - n" size={56} />?</>),
  'sol1-loop': Sol1Loop,
  'sol1-c': Sol1C,
  'sol1-count': Sol1Count,
  'sol2-teams': Sol2Teams,
  'sol2-join': Sol2Join,
  traps: Traps,
  variant: Variant,
  try2: makePause(<>How many functions <Tex tex="f" size={56} /> on <Tex tex="\{1,\dots,8\}" size={56} /> have <Tex tex="f(f(n)) = 9 - n" size={56} />?</>, false),
  'variant-ans': VariantAns,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail: the rule over one loop square (1, ?, 12, ?). No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['More Than', <><span style={{ color: RED }}>100</span>?</>]}>
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%' }}>
      <div style={{ whiteSpace: 'nowrap' }}><Tex tex="f(f(n)) = 13 - n" size={76} /></div>
      <svg viewBox="0 0 660 440" style={{ width: '100%', height: 440 }}>
        <Loop cx={330} cy={215} side={270} corners={[{ t: '1' }, { t: '?', m: 'c' }, { t: '12' }, { t: '?', m: 'c' }]} diag={[1, 0]} />
      </svg>
    </div>
  </ThumbFrame>
);

export type { Scene };
