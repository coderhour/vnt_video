import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-01-dont-solve-for-r';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const BLU = C.blue;
const AMB = C.amber;
const INK = C.ink;
const GREY = '#9aa3b5';

// ---------- geometry (screen px, y down). True figure: r = (3+sqrt5)/2, so [ABP] = 1/4 exactly ----------
type Pt = [number, number];
const A: Pt = [420, 140];
const B: Pt = [180, 760];
const Cc: Pt = [960, 760];
const lerp = (p: Pt, q: Pt, t: number): Pt => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
const inter = (p1: Pt, p2: Pt, p3: Pt, p4: Pt): Pt => {
  const d = (p1[0] - p2[0]) * (p3[1] - p4[1]) - (p1[1] - p2[1]) * (p3[0] - p4[0]);
  const t = ((p1[0] - p3[0]) * (p3[1] - p4[1]) - (p1[1] - p3[1]) * (p3[0] - p4[0])) / d;
  return lerp(p1, p2, t);
};
const mk = (r: number) => {
  const D = lerp(B, Cc, r / (r + 1));
  const E = lerp(Cc, A, r / (r + 1));
  return { D, E, P: inter(A, D, B, E) };
};
const R0 = (3 + Math.sqrt(5)) / 2;
const T = mk(R0);
const MID = mk(1);
const pstr = (pts: Pt[]) => pts.map((p) => p.join(',')).join(' ');
const cen = (pts: Pt[]): Pt => [pts.reduce((a, p) => a + p[0], 0) / pts.length, pts.reduce((a, p) => a + p[1], 0) / pts.length];

type Fill = { pts: Pt[]; color: string; start: number; end?: number; op?: number; stroke?: number; pulse?: boolean };
const POLY = {
  abp: [A, B, T.P] as Pt[],
  dpe: [T.D, T.P, T.E] as Pt[],
  cdpe: [Cc, T.D, T.P, T.E] as Pt[],
  cde: [Cc, T.D, T.E] as Pt[],
  abd: [A, B, T.D] as Pt[],
  bce: [B, Cc, T.E] as Pt[],
  bpd: [B, T.P, T.D] as Pt[],
};

const vis = (f: number, start: number, end = INF, d = 8) => ease(f, start, d) * (1 - ease(f, end - d, d));

const FillPoly: React.FC<{ fl: Fill }> = ({ fl }) => {
  const f = useCurrentFrame();
  if (f < fl.start || f >= (fl.end ?? INF)) return null;
  const o = vis(f, fl.start, fl.end, 10) * (fl.pulse ? 0.75 + 0.25 * Math.sin((f - fl.start) / 4) : 1);
  return <polygon points={pstr(fl.pts)} fill={fl.color} fillOpacity={(fl.op ?? 0.3) * o} stroke={fl.stroke ? fl.color : 'none'} strokeWidth={fl.stroke ?? 0} strokeOpacity={o} strokeLinejoin="round" />;
};

const Seg: React.FC<{ a: Pt; b: Pt; color?: string; w?: number; start: number; end?: number; dash?: boolean }> = ({ a, b, color = INK, w = 5, start, end = INF, dash }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 14);
  const q = lerp(a, b, p);
  return <line x1={a[0]} y1={a[1]} x2={q[0]} y2={q[1]} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash ? '12 12' : undefined} opacity={1 - ease(f, end - 8, 8)} />;
};

/** Dashed height from `from` to the line a-b, with a right-angle mark. */
const Height: React.FC<{ from: Pt; a: Pt; b: Pt; start: number; end?: number; color?: string }> = ({ from, a, b, start, end = INF, color = INK }) => {
  const dx = b[0] - a[0], dy = b[1] - a[1];
  const t = ((from[0] - a[0]) * dx + (from[1] - a[1]) * dy) / (dx * dx + dy * dy);
  const foot = lerp(a, b, t);
  const L = Math.hypot(dx, dy), v: Pt = [dx / L, dy / L];
  const hu = Math.hypot(from[0] - foot[0], from[1] - foot[1]);
  const u: Pt = [(from[0] - foot[0]) / hu, (from[1] - foot[1]) / hu];
  const s = 30;
  const m = `${foot[0] + v[0] * s},${foot[1] + v[1] * s} ${foot[0] + (v[0] + u[0]) * s},${foot[1] + (v[1] + u[1]) * s} ${foot[0] + u[0] * s},${foot[1] + u[1] * s}`;
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <g opacity={vis(f, start, end, 8)}>
      <Seg a={from} b={foot} color={color} w={4} start={start} dash />
      <polyline points={m} fill="none" stroke={color} strokeWidth={4} opacity={ease(f, start + 12, 6)} />
    </g>
  );
};

const SvgText: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; anchor?: 'start' | 'middle' | 'end'; children: React.ReactNode }> = ({ x, y, start, end = INF, size = 54, color = INK, anchor = 'middle', children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <text x={x} y={y} fontSize={size} fontWeight={900} fill={color} textAnchor={anchor} opacity={vis(f, start, end, 8)} stroke="#f6f7fb" strokeWidth={8} paintOrder="stroke">{children}</text>;
};

const Dot: React.FC<{ p: Pt; start: number; r?: number; color?: string }> = ({ p, start, r = 9, color = INK }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <circle cx={p[0]} cy={p[1]} r={r * Math.min(1.15, pop(f, start))} fill={color} />;
};

/** Chip pinned to a figure position (HTML, absolute). */
const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; soft?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, color, size = 52, soft, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${Math.min(1.08, pop(f, start))})`, opacity: vis(f, start, end, 7), whiteSpace: 'nowrap', background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '4px 24px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.12)' }}>
      {children}
    </div>
  );
};

/** The figure. Hidden pieces: pass a start frame to show (0 = from the first frame). */
const Fig: React.FC<{ g?: ReturnType<typeof mk>; fills?: Fill[]; ad?: number; be?: number; pts?: number; pp?: number; lineOp?: number; extra?: React.ReactNode; scale?: number; ox?: number; oy?: number; labelOp?: number }> = ({
  g = T, fills = [], ad, be, pts, pp, lineOp = 1, extra, scale = 1, ox = 0, oy = 0, labelOp = 1,
}) => {
  const { D, E, P } = g;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} viewBox="0 0 1920 1080">
      <g transform={`translate(${ox} ${oy}) scale(${scale})`}>
        <polygon points={pstr([A, B, Cc])} fill="#fff" fillOpacity={0.7} />
        {fills.map((fl, i) => <FillPoly key={i} fl={fl} />)}
        <g opacity={lineOp}>
          {ad !== undefined && <Seg a={A} b={D} start={ad} />}
          {be !== undefined && <Seg a={B} b={E} start={be} />}
        </g>
        {extra}
        <polygon points={pstr([A, B, Cc])} fill="none" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        <g opacity={labelOp}>
          <SvgText x={A[0] - 40} y={A[1] + 16} start={0} anchor="end">A</SvgText>
          <SvgText x={B[0] - 38} y={B[1] + 48} start={0}>B</SvgText>
          <SvgText x={Cc[0] + 40} y={Cc[1] + 48} start={0}>C</SvgText>
          {pts !== undefined && (
            <>
              <Dot p={D} start={pts} />
              <Dot p={E} start={pts} />
              <SvgText x={D[0]} y={D[1] + 56} start={pts}>D</SvgText>
              <SvgText x={E[0] + 40} y={E[1] + 14} start={pts}>E</SvgText>
            </>
          )}
          {pp !== undefined && (
            <>
              <Dot p={P} start={pp} />
              <SvgText x={P[0] - 36} y={P[1] + 20} start={pp} anchor="end">P</SvgText>
            </>
          )}
        </g>
      </g>
    </svg>
  );
};

// ---------- right-panel pieces ----------
const PX = 1030;
const Rw: React.FC<{ y: number; start: number; end?: number; tex: string; size?: number; color?: string; x?: number; box?: string; soft?: string }> = ({ y, start, end = INF, tex, size = 56, color = INK, x = PX, box, soft }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: vis(f, start, end, 8), transform: `translateY(${(1 - ease(f, start, 12)) * 20}px)`, ...(box ? { border: `6px solid ${box}`, borderRadius: 20, padding: '6px 26px', background: soft ?? '#fff' } : {}) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Pillx: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; children: React.ReactNode }> = ({ x, y, start, end = INF, color, size = 46, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', background: color, color: '#fff', borderRadius: 999, padding: '8px 30px', fontSize: size, fontWeight: 900, display: 'flex', alignItems: 'center', gap: 10, opacity: vis(f, start, end, 8), transform: `translateY(${(1 - ease(f, start, 12)) * 20}px)` }}>
      {children}
    </div>
  );
};

const Box: React.FC<{ x: number; y: number; w: number; start: number; end?: number; color?: string; border?: string; size?: number; children: React.ReactNode }> = ({ x, y, w, start, end = INF, color = '#fff', border = C.line, size = 46, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: color, border: `5px solid ${border}`, borderRadius: 24, padding: '14px 28px', fontSize: size, fontWeight: 800, lineHeight: 1.3, boxShadow: '0 6px 20px rgba(30,40,80,0.08)', opacity: vis(f, start, end, 8), transform: `translateY(${(1 - ease(f, start, 12)) * 20}px)` }}>
      {children}
    </div>
  );
};

const Cross: React.FC<{ x: number; y: number; s: number; start: number; end?: number }> = ({ x, y, s, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 12);
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: vis(f, start, end, 8) }} width={1920} height={1080}>
      <g stroke={RED} strokeWidth={12} strokeLinecap="round">
        <line x1={x - s} y1={y - s} x2={x - s + 2 * s * p} y2={y - s + 2 * s * p} />
        <line x1={x + s} y1={y - s} x2={x + s - 2 * s * p} y2={y - s + 2 * s * p} />
      </g>
    </svg>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-3deg)', transformOrigin: '0 50%' }} />;
};

const CH = ['\\dfrac{1}{30}', '\\dfrac{1}{24}', '\\dfrac{1}{20}', '\\dfrac{1}{12}', '\\dfrac{1}{5}'];
const ChoiceRow: React.FC<{ y: number; start: number; hi?: number; hiStart?: number; dimOthers?: boolean }> = ({ y, start, hi, hiStart = INF, dimOthers }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: PX + 26, top: y, display: 'flex', gap: 10, ...fadeUp(f, start, 10) }}>
      {CH.map((c, i) => {
        const on = hi === i && f >= hiStart;
        return (
          <div key={i} style={{ background: on ? OK : '#fff', color: on ? '#fff' : INK, borderRadius: 18, padding: '8px 14px', display: 'flex', alignItems: 'center', gap: 8, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', opacity: dimOthers && hi !== undefined && hi !== i && f >= hiStart ? 0.45 : 1, transform: on ? `scale(${1 + 0.06 * Math.min(1, pop(f, hiStart))})` : undefined }}>
            <span style={{ color: on ? '#fff' : C.muted, fontSize: 32, fontWeight: 800 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={48} />
          </div>
        );
      })}
    </div>
  );
};

const QCard: React.FC<{ scene?: Scene; y?: number; all?: boolean }> = ({ scene, y = 120, all }) => {
  const st = (i: number) => (all || !scene ? -100 : at(scene, i));
  const p = (i: number): React.CSSProperties => fadeUp(useCurrentFrame(), st(i), 12);
  return (
    <Box x={PX - 20} y={y} w={890} start={all || !scene ? -100 : 0} border={C.line} size={42}>
      <div style={p(0)}>Points D and E lie on sides BC and CA of triangle ABC.</div>
      <div style={{ ...p(1), margin: '4px 0' }}><Tex tex="\dfrac{BD}{DC}=\dfrac{CE}{EA}" size={50} /></div>
      <div style={p(2)}>Segments AD and BE cross at P.</div>
      <div style={{ ...p(3), margin: '4px 0' }}><Tex tex="[ABP]=\dfrac14\,[ABC]" size={50} /></div>
      <div style={p(4)}>What fraction of [ABC] is [DPE]?</div>
    </Box>
  );
};

const QCompact: React.FC<{ lines: [string, string] }> = ({ lines }) => (
  <Box x={PX - 20} y={100} w={890} start={-100} size={44}>
    <div>{lines[0]}</div>
    <div>{lines[1]}</div>
  </Box>
);

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const cue = (s: Scene, i: number, t = 0) => at(s, i, t);
const endOf = (s: Scene, i: number) => at(s, i, 0.93);

const ABPCHIP = (start = 0, end = INF) => <Chip x={372} y={420} start={start} end={end} color={GRN} size={50}>1/4</Chip>;
const FABP = (start = 0, end?: number): Fill => ({ pts: POLY.abp, color: GRN, start, end, op: 0.3 });
const FDPE = (start = 0, end?: number, pulse = false): Fill => ({ pts: POLY.dpe, color: VIO, start, end, op: 0.55, stroke: 4, pulse });

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const mids: Pt[] = [MID.D, MID.E];
  return (
    <>
      <Fig fills={[FABP(), FDPE()]} ad={0} be={0} pts={0} pp={0} />
      {ABPCHIP()}
      {mids.map((m, i) => (
        <g key={i}>
          <svg style={{ position: 'absolute', left: 0, top: 0, opacity: 0.5 * ease(f, 20 + i * 8, 10) }} width={1920} height={1080}>
            <circle cx={m[0]} cy={m[1]} r={20} fill="none" stroke={GREY} strokeWidth={5} strokeDasharray="6 6" />
          </svg>
          <Cross x={m[0]} y={m[1]} s={18} start={at(scene, 0, 0.62) + i * 6} />
        </g>
      ))}
      <Box x={1180} y={220} w={600} start={4} color="#fff" border={RED}>
        <div style={{ textAlign: 'center', fontSize: 150, fontWeight: 900, color: RED, lineHeight: 1.2 }}>1/12?</div>
      </Box>
      <Strike x={1215} y={330} w={530} start={at(scene, 0, 0.6)} />
      <Pillx x={1300} y={470} start={at(scene, 0, 0.62)} color={RED} size={58}>It&apos;s wrong.</Pillx>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => cue(scene, i, t);
  const mid = (a: Pt, b: Pt, t: number) => lerp(a, b, t);
  return (
    <>
      <Fig ad={s(2, 0.15)} be={s(2, 0.5)} pts={s(0, 0.5)} pp={s(2, 0.85)}
        fills={[FABP(s(3, 0.2)), FDPE(s(4, 0.15))]}
        extra={
          <>
            <Seg a={B} b={T.D} color={AMB} w={13} start={s(1, 0.1)} end={s(2)} />
            <Seg a={Cc} b={T.E} color={AMB} w={13} start={s(1, 0.15)} end={s(2)} />
            <Seg a={T.D} b={Cc} color={BLU} w={13} start={s(1, 0.5)} end={s(2)} />
            <Seg a={T.E} b={A} color={BLU} w={13} start={s(1, 0.55)} end={s(2)} />
          </>
        } />
      {f >= s(0, 0.3) && f < s(1) && (
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          {[T.D, T.E].map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r={16 + 14 * ease(f, s(0, 0.3), 10)} fill="none" stroke={AMB} strokeWidth={6} opacity={0.9 - 0.4 * Math.sin(f / 4)} />)}
        </svg>
      )}
      <Chip x={372} y={420} start={s(3, 0.3)} color={GRN} size={50}>1/4</Chip>
      <QCard scene={scene} all />
      <ChoiceRow y={665} start={12} />
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        <circle cx={mid(T.P, T.P, 0)[0]} cy={T.P[1]} r={0} />
      </svg>
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => cue(scene, i, t);
  return (
    <>
      <Fig ad={0} be={0} pts={0} pp={0} fills={[FABP(s(0, 0.5)), FDPE(s(1, 0.4), undefined, true)]} />
      <Chip x={372} y={420} start={s(0, 0.55)} color={GRN} size={50}>1/4</Chip>
      <Pillx x={PX} y={170} start={s(0, 0.1)} color={INK} size={54}><Tex tex="[ABC]=1" size={50} color="#fff" /></Pillx>
      <Pillx x={PX} y={300} start={s(0, 0.5)} color={GRN} size={54}><Tex tex="[ABP]=1/4" size={50} color="#fff" /></Pillx>
      <Pillx x={PX} y={470} start={s(1, 0.1)} color={AMB} size={50}>same ratio on both sides</Pillx>
      <Pillx x={PX} y={590} start={s(1, 0.55)} color={VIO} size={54}>Find <Tex tex="[DPE]" size={54} color="#fff" /></Pillx>
    </>
  );
};

const Pause: React.FC<{ scene: Scene; lines: [string, string]; ab: boolean }> = ({ scene, lines, ab }) => (
  <>
    <Fig ad={0} be={0} pts={0} pp={0} fills={[FABP(), FDPE(0, undefined, true)]} />
    <Chip x={372} y={420} start={0} color={GRN} size={50}>{ab ? '1/4' : '1/6'}</Chip>
    <QCompact lines={lines} />
    <ChoiceRow y={330} start={0} />
    <Countdown scene={scene} seconds={5} x={1460} y={700} tick={TICK} label={<span />} />
  </>
);
const Pause1: SceneComponent = ({ scene }) => <Pause scene={scene} ab lines={['BD/DC = CE/EA. AD and BE cross at P.', '[ABP] = 1/4 of [ABC]. Find [DPE] / [ABC].']} />;

// ---------- solution 1 ----------
/** Ratio label + brace along side a->b outside the triangle. */
const Brace: React.FC<{ a: Pt; b: Pt; out: Pt; start: number; end?: number; label: string; color: string; ld?: number }> = ({ a, b, out, start, end = INF, label, color, ld }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const a2: Pt = [a[0] + out[0], a[1] + out[1]], b2: Pt = [b[0] + out[0], b[1] + out[1]];
  const m = lerp(a2, b2, 0.5);
  return (
    <g opacity={vis(f, start, end, 8)}>
      <line x1={a2[0]} y1={a2[1]} x2={b2[0]} y2={b2[1]} stroke={color} strokeWidth={9} strokeLinecap="round" />
      <line x1={a2[0]} y1={a2[1]} x2={a[0] + out[0] * 0.3} y2={a[1] + out[1] * 0.3} stroke={color} strokeWidth={5} />
      <line x1={b2[0]} y1={b2[1]} x2={b[0] + out[0] * 0.3} y2={b[1] + out[1] * 0.3} stroke={color} strokeWidth={5} />
      <text x={m[0] + out[0] * 0.55} y={m[1] + (ld ?? out[1] * 0.55 + 18)} fontSize={58} fontWeight={900} fill={color} textAnchor="middle" stroke="#f6f7fb" strokeWidth={8} paintOrder="stroke">{label}</text>
    </g>
  );
};

const braces = (s: number, end = INF) => (
  <>
    <Brace a={B} b={T.D} out={[0, 70]} ld={-12} start={s} end={end} label="r" color={AMB} />
    <Brace a={T.D} b={Cc} out={[0, 70]} ld={-12} start={s} end={end} label="1" color={BLU} />
    <Brace a={Cc} b={T.E} out={[62, 18]} start={s} end={end} label="r" color={AMB} />
    <Brace a={T.E} b={A} out={[62, 18]} start={s} end={end} label="1" color={BLU} />
  </>
);

const SolRatio: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => cue(scene, i, t);
  const ey = FABP; void ey;
  return (
    <>
      <Fig ad={0} be={0} pts={0} pp={0} labelOp={1}
        fills={[
          { pts: POLY.abd, color: BLU, start: s(2, 0.3), end: s(4), op: 0.26 },
          { pts: POLY.bce, color: AMB, start: s(4, 0.2), op: 0.26 },
          { pts: POLY.abd, color: BLU, start: s(4), op: 0.1 },
        ]}
        extra={
          <>
            <Height from={A} a={B} b={Cc} start={s(2, 0.45)} end={s(4)} />
            <Height from={B} a={Cc} b={A} start={s(4, 0.35)} />
            {braces(s(0, 0.2))}
          </>
        } />
      <Rw y={150} start={s(1, 0.3)} tex="BD=\dfrac{r}{r+1}\cdot BC" size={52} />
      <Rw y={300} start={s(3, 0.25)} tex="[ABD]=\dfrac{r}{r+1}" color={BLU} size={52} />
      <Rw y={450} start={s(4, 0.55)} tex="[BCE]=\dfrac{r}{r+1}" color="#c47a00" size={52} />
    </>
  );
};

const SolTrick: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => cue(scene, i, t);
  const flash = f >= s(0, 0.45) && f < s(1) ? 0.5 + 0.5 * Math.sin((f - s(0, 0.45)) / 3) : 0;
  return (
    <>
      <Fig ad={0} be={0} pts={0} pp={0}
        fills={[
          { pts: POLY.abd, color: BLU, start: 0, end: s(1, 0.1), op: 0.26 },
          { pts: POLY.bce, color: AMB, start: 0, end: s(1, 0.1), op: 0.26 },
          { pts: POLY.bpd, color: RED, start: s(0, 0.45), end: s(1, 0.1), op: 0.2 + 0.4 * flash, stroke: 5 },
          FABP(s(1, 0.1)),
          { pts: POLY.cdpe, color: AMB, start: s(1, 0.2), end: s(3), op: 0.3, stroke: 4 },
          FDPE(s(3, 0.2)),
          { pts: POLY.cde, color: BLU, start: s(3, 0.2), op: 0.3, stroke: 4 },
        ]}
        extra={<Seg a={T.D} b={T.E} color={INK} w={5} start={s(3, 0.2)} dash />} />
      {ABPCHIP(s(1, 0.1))}
      <Chip x={700} y={640} start={s(2, 0.3)} end={s(3)} color={AMB} size={54}>1/4</Chip>
      <Rw y={120} start={s(0, 0.5)} tex="[ABD]-[BPD]" size={52} />
      <Rw y={200} start={s(0, 0.5)} tex="=[BCE]-[BPD]" size={52} />
      <Rw y={310} start={s(1, 0.5)} tex="[ABP]=[CDPE]" size={52} />
      <Rw y={410} start={s(2, 0.4)} tex="[CDPE]=\dfrac14" color="#c47a00" size={52} />
      <Rw y={560} start={s(3, 0.55)} tex="[DPE]=\dfrac14-[CDE]" box={VIO} size={52} />
    </>
  );
};

const SolCorner: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => cue(scene, i, t);
  const e1 = ease(f, s(2, 0.05), 40), e2 = ease(f, s(2, 0.5), 40);
  const Bm = lerp(B, T.D, e1), Am = lerp(A, T.E, e2);
  return (
    <>
      <Fig ad={0} be={0} pts={0} pp={0} lineOp={0.25}
        fills={[{ pts: POLY.cde, color: BLU, start: 0, op: 0.35, stroke: 4 }]}
        extra={
          <>
            <Seg a={T.D} b={Cc} color={AMB} w={14} start={s(1, 0.1)} />
            <Seg a={Cc} b={T.E} color={VIO} w={14} start={s(1, 0.55)} />
            {f >= s(2, 0.02) && f < s(3) && <polygon points={pstr([Cc, Bm, Am])} fill={GRN} fillOpacity={0.12} stroke={GRN} strokeWidth={6} strokeDasharray="14 10" />}
          </>
        } />
      <Rw y={100} start={s(1, 0.1)} tex="CD=\dfrac{1}{r+1}\,CB" color="#c47a00" size={50} />
      <Rw y={245} start={s(1, 0.55)} tex="CE=\dfrac{r}{r+1}\,CA" color={VIO} size={50} />
      <Rw y={390} start={s(2, 0.1)} tex="\text{area}\times\dfrac{1}{r+1}" size={50} />
      <Rw y={535} start={s(2, 0.55)} tex="\text{area}\times\dfrac{r}{r+1}" size={50} />
      <Rw y={685} start={s(3, 0.3)} tex="[CDE]=\dfrac{r}{(r+1)^2}" box={BLU} size={52} />
    </>
  );
};

const Bubble: React.FC<{ x: number; y: number; r: number; start: number; end?: number; color: string; children: React.ReactNode }> = ({ x, y, r, start, end = INF, color, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: '50%', background: color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: Math.max(44, r * 0.85), fontWeight: 900, whiteSpace: 'nowrap', transform: `scale(${pop(f, start)})`, opacity: vis(f, start, end, 7), boxShadow: '0 6px 18px rgba(30,40,80,0.2)' }}>
      {children}
    </div>
  );
};

const Pivot: React.FC<{ p: Pt; start: number; end?: number }> = ({ p, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <polygon points={`${p[0]},${p[1] + 12} ${p[0] - 24},${p[1] + 52} ${p[0] + 24},${p[1] + 52}`} fill={INK} opacity={vis(f, start, end, 8)} />;
};

const SolMass: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => cue(scene, i, t);
  return (
    <>
      <Fig ad={0} be={0} pts={0} pp={0} extra={
        <>
          <Pivot p={T.D} start={s(2, 0.3)} />
          <Pivot p={T.E} start={s(3, 0.3)} />
        </>
      } />
      <Pillx x={PX} y={130} start={s(0, 0.5)} color={VIO} size={54}>Mass points</Pillx>
      {f >= s(1, 0.1) && (
        <svg style={{ position: 'absolute', left: 0, top: 0, opacity: vis(f, s(1, 0.1), INF, 10) }} width={1920} height={1080}>
          <g>
            <rect x={1150} y={545} width={580} height={22} rx={11} fill={INK} />
            <circle cx={1500} cy={500} r={46} fill={AMB} />
            <circle cx={1210} cy={520} r={24} fill={BLU} />
          </g>
          <polygon points="1440,567 1385,640 1495,640" fill={GREY} />
          <text x={1470} y={720} fontSize={46} fontWeight={800} fill={INK} textAnchor="middle">heavier end, closer to the pivot</text>
        </svg>
      )}
      <Bubble x={112} y={706} r={40} start={s(2, 0.45)} color={BLU}>1</Bubble>
      <Bubble x={1050} y={706} r={52} start={s(2, 0.7)} color={AMB}>r</Bubble>
      <Bubble x={525} y={100} r={60} start={s(3, 0.55)} color={VIO}>r²</Bubble>
    </>
  );
};

const SolAbp: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => cue(scene, i, t);
  return (
    <>
      <Fig ad={0} be={0} pts={0} pp={0}
        fills={[{ pts: POLY.abd, color: BLU, start: s(2, 0.3), end: s(3), op: 0.16 }, FABP(s(3, 0.4))]}
        extra={
          <>
            <Seg a={A} b={T.D} color={VIO} w={10} start={s(0, 0.2)} end={s(3)} />
            <Pivot p={T.P} start={s(0, 0.6)} end={s(3)} />
          </>
        } />
      <Bubble x={830} y={680} r={56} start={s(0, 0.15)} color={BLU}>1+r</Bubble>
      <Bubble x={112} y={706} r={40} start={0} color={BLU}>1</Bubble>
      <Bubble x={1050} y={706} r={52} start={0} end={s(4)} color={AMB}>r</Bubble>
      <Bubble x={525} y={100} r={60} start={0} color={VIO}>r²</Bubble>
      <Rw y={110} start={s(1, 0.5)} tex="AP:PD=(r+1):r^2" size={52} />
      <Rw y={200} start={s(2, 0.4)} tex="\dfrac{AP}{AD}=\dfrac{r+1}{r^2+r+1}" size={52} />
      <Rw y={350} start={s(3, 0.4)} tex="[ABP]=\dfrac{r+1}{r^2+r+1}\cdot\dfrac{r}{r+1}" size={50} />
      <Rw y={490} start={s(4, 0.15)} tex="=\dfrac{\cancel{r+1}}{r^2+r+1}\cdot\dfrac{r}{\cancel{r+1}}" size={50} />
      <Rw y={640} start={s(4, 0.55)} tex="[ABP]=\dfrac{r}{r^2+r+1}" box={GRN} size={52} />
    </>
  );
};

const AnsBadge: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - 150, top: y - 150, width: 300, height: 300, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, start)})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>
      <div style={{ fontSize: 58, fontWeight: 900, lineHeight: 1, marginBottom: 6 }}>C</div>
      <Tex tex="\dfrac{1}{20}" size={70} color="#fff" />
    </div>
  );
};

const SolSolve: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => cue(scene, i, t);
  const ans = endOf(scene, 7);
  return (
    <>
      <Fig ad={0} be={0} pts={0} pp={0}
        fills={[
          { pts: POLY.cde, color: BLU, start: s(5), end: s(7), op: 0.3, stroke: 4 },
          FDPE(s(7, 0.3), undefined, true),
          FABP(s(7, 0.3), s(7, 0.31)),
        ]} />
      <ChoiceRow y={705} start={0} hi={2} hiStart={ans} dimOthers />
      {/* L0 */}
      <Rw y={110} start={s(0, 0.1)} end={s(2)} tex="\dfrac{r}{r^2+r+1}=\dfrac14" size={52} />
      <Rw y={250} start={s(0, 0.6)} end={s(2)} tex="r^2+r+1=4r" size={52} />
      <Rw y={350} start={s(1, 0.3)} end={s(2)} tex="r^2-3r+1=0" box={GRN} size={52} />
      {/* L2-L4 */}
      <Rw y={110} start={s(2, 0.35)} end={s(5)} tex="r=\dfrac{3+\sqrt5}{2}" size={52} />
      <Rw x={PX + 420} y={135} start={s(2, 0.75)} end={s(5)} tex="\text{(or }\tfrac{3-\sqrt5}{2}=\tfrac1r\text{)}" size={38} color={C.muted} />
      <Rw y={260} start={s(3, 0.3)} end={s(5)} tex="r+1=\dfrac{5+\sqrt5}{2}" size={52} />
      <Rw y={410} start={s(4, 0.3)} end={s(5)} tex="(r+1)^2=\dfrac{15+5\sqrt5}{2}" size={52} />
      {/* L5-L6 */}
      <Rw y={100} start={s(5, 0.15)} end={s(6)} tex="[CDE]=\dfrac{\dfrac{3+\sqrt5}{\cancel{2}}}{\dfrac{15+5\sqrt5}{\cancel{2}}}" size={50} />
      <Rw y={425} start={s(5, 0.6)} end={s(6)} tex="[CDE]=\dfrac{3+\sqrt5}{15+5\sqrt5}" size={52} />
      <Rw y={110} start={s(6)} end={s(7)} tex="[CDE]=\dfrac{3+\sqrt5}{15+5\sqrt5}" size={52} />
      <Rw y={260} start={s(6, 0.1)} end={s(7)} tex="15+5\sqrt5=5\,(3+\sqrt5)" size={52} />
      <Rw y={370} start={s(6, 0.55)} end={s(7)} tex="[CDE]=\dfrac15" box={BLU} size={52} />
      {/* L7 */}
      <Rw y={120} start={s(7, 0.1)} end={s(7, 0.62)} tex="[DPE]=\dfrac14-\dfrac15" size={52} />
      <Rw y={120} start={s(7, 0.62)} tex="[DPE]=\dfrac14-\dfrac15=\dfrac{1}{20}" box={VIO} size={52} />
      <AnsBadge x={1440} y={470} start={ans} />
      <Chime start={ans} />
    </>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => cue(scene, i, t);
  const fly = ease(f, s(5, 0.08), 28);
  return (
    <>
      <Fig ad={0} be={0} pts={0} pp={0} lineOp={0.6} fills={[{ pts: POLY.cde, color: BLU, start: s(3), op: 0.3, stroke: 4 }]} />
      <Rw y={110} start={s(0, 0.4)} end={s(3)} tex="r^2-3r+1=0" size={52} />
      <Rw y={200} start={s(1, 0.3)} end={s(3)} tex="\dfrac{r^2}{r}-\dfrac{3r}{r}+\dfrac{1}{r}=0" size={52} />
      <Rw y={340} start={s(1, 0.65)} end={s(3)} tex="r-3+\dfrac1r=0" size={52} />
      <Rw y={490} start={s(2, 0.3)} end={s(3)} tex="r+\dfrac1r=3" box={GRN} soft="rgba(12,194,129,0.12)" size={52} />
      <Chip x={1580} y={565} start={s(2, 0.45)} end={s(3)} color={INK} soft size={54}><Tex tex="\sqrt5" size={54} color={INK} /></Chip>
      <Cross x={1580} y={565} s={36} start={s(2, 0.6)} end={s(3)} />
      <Rw y={100} start={s(3)} tex="r+\dfrac1r=3" box={GRN} soft="rgba(12,194,129,0.12)" size={52} />
      <Rw y={250} start={s(3, 0.35)} end={s(6, 0.45)} tex="\dfrac{1}{[CDE]}=\dfrac{(r+1)^2}{r}" size={52} />
      <Rw y={420} start={s(4, 0.3)} end={s(6, 0.45)} tex="=\dfrac{r^2+2r+1}{r}=r+2+\dfrac1r" size={50} />
      {f >= s(5, 0.05) && f < s(5, 0.05) + 40 && (
        <div style={{ position: 'absolute', left: PX + 300 + (62 - 300) * fly, top: 140 + (590 - 140) * fly, border: `6px solid ${GRN}`, borderRadius: 14, padding: '0 16px', background: '#fff', opacity: 1 - ease(f, s(5, 0.05) + 30, 8) }}>
          <Tex tex="3" size={52} />
        </div>
      )}
      <Rw y={590} start={s(5, 0.05) + 28} end={s(6, 0.45)} tex="=3+2=5" size={52} />
      <Rw y={680} start={s(5, 0.55)} end={s(6, 0.45)} tex="[CDE]=\dfrac15" box={BLU} size={52} />
      <Rw y={560} start={s(6, 0.45)} tex="[CDE]=\dfrac15" box={BLU} size={52} />
      <Box x={PX - 20} y={330} w={890} start={s(6, 0.5)} color="#fff" border={GRN} size={46}>Only need r + 1/r? Don&apos;t solve for r.</Box>
    </>
  );
};

const Card: React.FC<{ x?: number; y: number; start: number; color: string; children: React.ReactNode; w?: number }> = ({ x = PX - 20, y, start, color, children, w = 890 }) => (
  <Box x={x} y={y} w={w} start={start} border={color} size={48}>{children}</Box>
);

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => cue(scene, i, t);
  const midF = f >= s(1, 0.05) && f < s(3);
  const m = MID;
  const mc = cen([Cc, m.D, m.E]);
  void mc;
  return (
    <>
      {!midF && (
        <Fig ad={0} be={0} pts={0} pp={0}
          fills={[
            FABP(),
            ...(f >= s(3) ? [{ pts: POLY.cde, color: BLU, start: s(3, 0.15), op: 0.4, stroke: 5 } as Fill, FDPE(s(3, 0.2), undefined, true)] : []),
          ]} />
      )}
      {midF && (
        <Fig g={m} ad={0} be={0} pts={0} pp={0}
          fills={[
            { pts: [A, B, m.P], color: RED, start: s(1, 0.1), op: 0.22, stroke: 4 },
            { pts: [Cc, m.D, m.E], color: BLU, start: s(2, 0.2), op: 0.3, stroke: 4 },
            { pts: [m.D, m.P, m.E], color: VIO, start: s(2, 0.5), op: 0.5, stroke: 4 },
          ]} />
      )}
      {!midF && f >= s(0) && f < s(3) && ABPCHIP()}
      {midF && <Chip x={365} y={470} start={s(1, 0.5)} color={RED} size={50}>1/3</Chip>}
      {midF && <Chip x={760} y={600} start={s(2, 0.3)} color={BLU} size={48}>[CDE] = 1/4</Chip>}
      {f >= s(3) && <Chip x={372} y={420} start={s(3)} color={GRN} size={50}>1/4</Chip>}
      {/* D */}
      <Card y={110} start={s(0, 0.2)} color={RED}><span style={{ color: RED }}>D</span>&nbsp; 1/12: the midpoint trap</Card>
      <Rw y={250} start={s(1, 0.55)} end={s(3)} tex="\text{midpoints: }r=1,\ [ABP]=\dfrac13" size={50} color={RED} />
      <Rw y={375} start={s(2, 0.2)} end={s(3)} tex="[CDE]=\dfrac{1}{(1+1)^2}=\dfrac14" size={46} color={BLU} />
      <Rw y={530} start={s(2, 0.65)} end={s(3)} tex="\dfrac13-\dfrac14=\dfrac{1}{12}" box={RED} size={52} />
      {/* E */}
      <Card y={270} start={s(3, 0.2)} color={AMB}><span style={{ color: '#c47a00' }}>E</span>&nbsp; 1/5 is <b>[CDE]</b>, not [DPE]</Card>
      {/* A, B */}
      <Card y={400} start={s(4, 0.2)} color={C.muted} w={430}><span style={{ color: RED }}>A</span>&nbsp; 1/30</Card>
      <Card x={PX + 440} y={400} start={s(4, 0.45)} color={C.muted} w={430}><span style={{ color: RED }}>B</span>&nbsp; 1/24</Card>
      <Rw y={520} start={s(5, 0.3)} tex="\dfrac14-\dfrac{1}{30}=\dfrac{13}{60}\ne\dfrac15" size={50} />
      <Rw y={670} start={s(5, 0.6)} tex="\dfrac14-\dfrac{1}{24}=\dfrac{5}{24}\ne\dfrac15" size={50} />
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => cue(scene, i, t);
  return (
    <>
      <Fig ad={0} be={0} pts={0} pp={0} fills={[FABP(), FDPE(s(1, 0.3), undefined, true)]} />
      <Chip x={372} y={420} start={0} color={GRN} size={50}>1/6</Chip>
      <Card y={170} start={s(0, 0.3)} color={GRN}>Same setup, but now <Tex tex="[ABP]=\dfrac16" size={52} /></Card>
      <Card y={380} start={s(1, 0.2)} color={VIO}><Tex tex="[DPE]=\ ?" size={60} /></Card>
      <div style={{ position: 'absolute', left: PX, top: 560, fontSize: 42, fontWeight: 700, color: C.muted, opacity: ease(useCurrentFrame(), s(0, 0.5), 10) }}>(the picture is not to scale)</div>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => <Pause scene={scene} ab={false} lines={['Same setup, but now [ABP] = 1/6 of [ABC].', 'Find [DPE] / [ABC].']} />;

const VarAnswer: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => cue(scene, i, t);
  const end = endOf(scene, 2);
  return (
    <>
      <Fig ad={0} be={0} pts={0} pp={0} fills={[FABP(), { pts: POLY.cdpe, color: AMB, start: s(0, 0.1), end: s(2), op: 0.25, stroke: 4 }, { pts: POLY.cde, color: BLU, start: s(2), op: 0.3, stroke: 4 }, FDPE(s(2, 0.3), undefined, true)]} />
      <Chip x={372} y={420} start={0} color={GRN} size={50}>1/6</Chip>
      <Rw y={110} start={s(0, 0.15)} end={s(2)} tex="[CDPE]=\dfrac16" size={52} />
      <Rw y={250} start={s(0, 0.6)} end={s(2)} tex="r^2+r+1=6r" size={52} />
      <Rw y={345} start={s(1, 0.15)} end={s(2)} tex="r+1+\dfrac1r=6" size={52} />
      <Rw y={480} start={s(1, 0.45)} end={s(2)} tex="r+\dfrac1r=5" size={52} />
      <Rw y={615} start={s(1, 0.7)} end={s(2)} tex="r+2+\dfrac1r=7" size={52} />
      <Rw y={190} start={s(2, 0.3)} tex="[CDE]=\dfrac17" box={BLU} size={52} />
      <Rw y={380} start={s(2, 0.65)} tex="[DPE]=\dfrac16-\dfrac17=\dfrac{1}{42}" box={OK} size={52} />
      <Chime start={end} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => cue(scene, i, t);
  return (
    <>
      <Fig ad={0} be={0} pts={0} pp={0} scale={0.6} ox={40} oy={190} fills={[FABP(), FDPE()]} />
      <Box x={PX - 20} y={250} w={890} start={s(0, 0.1)} border={GRN} size={58}>
        <div>Messy <b>r</b>?</div>
        <div>Use <Tex tex="r+\dfrac1r" size={60} /> whole.</div>
      </Box>
      <SignOff start={at(scene, 1, 0.1)} text="You have got this!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-ratio': SolRatio,
  'sol1-trick': SolTrick,
  'sol1-corner': SolCorner,
  'sol1-mass': SolMass,
  'sol1-abp': SolAbp,
  'sol1-solve': SolSolve,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the triangle with the quarter and the sliver. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Think', <span key="a">It&apos;s <span style={{ color: RED }}>1/12</span>?</span>]}>
    <svg width={660} height={660} viewBox="110 80 900 800">
      <polygon points={pstr(POLY.abp)} fill={GRN} fillOpacity={0.32} />
      <polygon points={pstr(POLY.dpe)} fill={VIO} fillOpacity={0.6} stroke={VIO} strokeWidth={6} strokeLinejoin="round" />
      <polygon points={pstr([A, B, Cc])} fill="none" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
      <line x1={A[0]} y1={A[1]} x2={T.D[0]} y2={T.D[1]} stroke={INK} strokeWidth={8} />
      <line x1={B[0]} y1={B[1]} x2={T.E[0]} y2={T.E[1]} stroke={INK} strokeWidth={8} />
      <text x={382} y={450} fontSize={76} fontWeight={900} fill="#0a8f60" textAnchor="middle">1/4</text>
      <text x={716} y={600} fontSize={130} fontWeight={900} fill={VIO} textAnchor="middle">?</text>
    </svg>
  </ThumbFrame>
);

export type { Scene };
