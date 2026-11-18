import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { ZH_FONT as NUNITO } from '../../lib/fonts';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { AMB, BLU, GRN, Lbl, PINK, TEAL, VIO } from './parts';

// ---------- small icons ----------

/** Car with its bottom-centre at (x, y), 110 px wide, facing right (flip = face left). */
export const Car: React.FC<{ x: number; y: number; color?: string; flip?: boolean; o?: number }> = ({ x, y, color = VIO, flip = false, o = 1 }) =>
  o <= 0 ? null : (
    <g transform={`translate(${x} ${y}) scale(${flip ? -1 : 1} 1)`} opacity={o}>
      <path d="M -55 -10 L -55 -26 Q -55 -34 -46 -36 L -26 -40 L -14 -56 L 24 -56 L 38 -40 L 50 -36 Q 55 -34 55 -26 L 55 -10 Z" fill={color} />
      <path d="M -10 -50 L -20 -38 L 6 -38 L 6 -50 Z M 14 -50 L 14 -38 L 32 -38 L 22 -50 Z" fill="#fff" opacity={0.85} />
      <circle cx={-30} cy={-8} r={13} fill={C.ink} />
      <circle cx={30} cy={-8} r={13} fill={C.ink} />
      <circle cx={-30} cy={-8} r={5} fill="#fff" />
      <circle cx={30} cy={-8} r={5} fill="#fff" />
    </g>
  );

/** Bus with bottom-centre at (x, y), 150 px wide, facing right. */
export const Bus: React.FC<{ x: number; y: number; o?: number }> = ({ x, y, o = 1 }) =>
  o <= 0 ? null : (
    <g transform={`translate(${x} ${y})`} opacity={o}>
      <rect x={-75} y={-70} width={150} height={56} rx={12} fill={VIO} />
      {[-58, -26, 6, 38].map((wx) => <rect key={wx} x={wx} y={-62} width={22} height={20} rx={4} fill="#fff" opacity={0.9} />)}
      <rect x={62} y={-60} width={10} height={36} rx={3} fill="#fff" opacity={0.9} />
      <circle cx={-42} cy={-12} r={14} fill={C.ink} />
      <circle cx={42} cy={-12} r={14} fill={C.ink} />
      <circle cx={-42} cy={-12} r={5} fill="#fff" />
      <circle cx={42} cy={-12} r={5} fill="#fff" />
    </g>
  );

/** Runner (stick figure) with feet at (x, y). */
export const Runner: React.FC<{ x: number; y: number; color?: string; o?: number }> = ({ x, y, color = VIO, o = 1 }) =>
  o <= 0 ? null : (
    <g transform={`translate(${x} ${y})`} opacity={o} stroke={color} strokeWidth={9} strokeLinecap="round" fill="none">
      <circle cx={6} cy={-84} r={11} fill={color} stroke="none" />
      <path d="M 4 -68 L -4 -36 M -4 -36 L -24 -12 M -4 -36 L 14 -22 L 12 0 M 4 -62 L 24 -50 M 4 -62 L -16 -50 L -26 -58" />
    </g>
  );

/** Oval track with three lap arrows. Centre (x, y). */
export const Track: React.FC<{ x: number; y: number; o?: number; s?: number }> = ({ x, y, o = 1, s = 1 }) =>
  o <= 0 ? null : (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
      <rect x={-150} y={-90} width={300} height={180} rx={90} fill="#fff" stroke={C.line} strokeWidth={6} />
      <rect x={-96} y={-40} width={192} height={80} rx={40} fill={C.bg} stroke={C.line} strokeWidth={6} />
      {[0, 1, 2].map((i) => {
        const a = (i * 120 - 90) * (Math.PI / 180);
        const px = Math.cos(a) * 118;
        const py = Math.sin(a) * 62;
        const ang = (a + Math.PI / 2) * (180 / Math.PI);
        return (
          <g key={i} transform={`translate(${px} ${py}) rotate(${ang})`}>
            <path d="M -16 8 L 0 -14 L 16 8 Z" fill={[VIO, AMB, GRN][i]} />
          </g>
        );
      })}
    </g>
  );

// ---------- Figure 1: the trip ----------

export type TripLabel = { text: string; color: string; dx?: number };

/** Road with Home / Lake, a right arrow above it (30 mph) and a left arrow below it (60 mph). */
export const Trip: React.FC<{
  x0?: number;
  x1?: number;
  y?: number;
  gap?: number;
  fs?: number;
  carOut?: number; // 0..1 along the road
  carBack?: number;
  outLabels?: TripLabel[];
  backLabels?: TripLabel[];
  ends?: boolean;
  o?: number;
}> = ({ x0 = 260, x1 = 1400, y = 440, gap = 80, fs = 52, carOut = 0, carBack = 0, outLabels, backLabels, ends = true, o = 1 }) => {
  const mid = (x0 + x1) / 2;
  const yo = y - gap;
  const yb = y + gap;
  const ca = x0 + 55 + (x1 - x0 - 110) * carOut;
  const cb = x1 - 55 - (x1 - x0 - 110) * carBack;
  const ol = outLabels ?? [{ text: '30 英里/时', color: VIO }];
  const bl = backLabels ?? [{ text: '60 英里/时', color: VIO }];
  return (
    <g opacity={o}>
      <line x1={x0} y1={y} x2={x1} y2={y} stroke="#b3b8c6" strokeWidth={16} strokeLinecap="round" />
      <line x1={x0 + 10} y1={y} x2={x1 - 10} y2={y} stroke="#fff" strokeWidth={4} strokeDasharray="22 22" />
      {ends && (
        <>
          <circle cx={x0} cy={y} r={20} fill={C.ink} />
          <circle cx={x1} cy={y} r={20} fill={C.ink} />
          <Lbl p={[x0 - 40, y]} text="家" anchor="end" size={fs} />
          <Lbl p={[x1 + 40, y]} text="湖边" anchor="start" size={fs} />
        </>
      )}
      <line x1={x0 + 20} y1={yo} x2={x1 - 40} y2={yo} stroke={VIO} strokeWidth={9} strokeLinecap="round" />
      <path d={`M ${x1 - 62} ${yo - 22} L ${x1 - 24} ${yo} L ${x1 - 62} ${yo + 22}`} fill="none" stroke={VIO} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
      <line x1={x1 - 20} y1={yb} x2={x0 + 40} y2={yb} stroke={VIO} strokeWidth={9} strokeLinecap="round" />
      <path d={`M ${x0 + 62} ${yb - 22} L ${x0 + 24} ${yb} L ${x0 + 62} ${yb + 22}`} fill="none" stroke={VIO} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
      <Car x={ca} y={yo - 6} />
      <Car x={cb} y={yb - 6} flip />
      {ol.map((l, i) => <Lbl key={i} p={[mid + (l.dx ?? 0), yo - 90]} text={l.text} color={l.color} size={fs} />)}
      {bl.map((l, i) => <Lbl key={i} p={[mid + (l.dx ?? 0), yb + 56]} text={l.text} color={l.color} size={fs} />)}
    </g>
  );
};

// ---------- d-r-t table (HTML over the stage) ----------

export type Cell = { tex?: string; text?: string; color?: string; show?: number; bg?: string; size?: number };
export type Row = { label: string; cells: [Cell, Cell, Cell]; show?: number; hl?: number };

/** Header `label | d | r | t` + rows. Empty cells show a light dot. */
export const DRTable: React.FC<{
  x: number;
  y: number;
  head: string;
  rows: Row[];
  cw?: [number, number, number, number];
  rh?: number;
  size?: number;
  o?: number;
  hdr?: [number, number, number]; // header glow per column d, r, t
}> = ({ x, y, head, rows, cw = [220, 200, 200, 240], rh = 84, size = 56, o = 1, hdr = [0, 0, 0] }) => {
  const xs = [x, x + cw[0], x + cw[0] + cw[1], x + cw[0] + cw[1] + cw[2]];
  const W = cw.reduce((a, b) => a + b, 0);
  const heads = [`{\\color{#0cc281}d}`, `{\\color{#7b61ff}r}`, `{\\color{#f59f0a}t}`];
  const hc = [GRN, VIO, AMB];
  return (
    <div style={{ opacity: o }}>
      <div style={{ position: 'absolute', left: x, top: y, width: W, height: rh * (rows.length + 1), background: '#fff', borderRadius: 22, boxShadow: '0 6px 22px rgba(30,40,80,0.08)' }} />
      {[0, 1, 2].map((j) => hdr[j] > 0 && <div key={j} style={{ position: 'absolute', left: xs[j + 1], top: y, width: cw[j + 1], height: rh * (rows.length + 1), background: hc[j], opacity: 0.16 * hdr[j], borderRadius: 18 }} />)}
      <div style={{ position: 'absolute', left: x, top: y, width: cw[0], height: rh, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 46, fontWeight: 800, color: C.muted }}>{head}</div>
      {[0, 1, 2].map((j) => (
        <div key={j} style={{ position: 'absolute', left: xs[j + 1], top: y, width: cw[j + 1], height: rh, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Tex tex={heads[j]} size={size} />
        </div>
      ))}
      <div style={{ position: 'absolute', left: x + 20, top: y + rh - 2, width: W - 40, height: 4, background: C.line, borderRadius: 2 }} />
      {rows.map((r, i) => {
        const ry = y + rh * (i + 1);
        const ro = r.show ?? 1;
        return (
          <div key={i} style={{ opacity: ro }}>
            {(r.hl ?? 0) > 0 && <div style={{ position: 'absolute', left: x + 8, top: ry + 4, width: W - 16, height: rh - 8, background: C.primarySoft, opacity: r.hl, borderRadius: 16 }} />}
            <div style={{ position: 'absolute', left: x, top: ry, width: cw[0], height: rh, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 46, fontWeight: 800, color: C.ink }}>{r.label}</div>
            {r.cells.map((c, j) => {
              const s = c.show ?? 0;
              return (
                <div key={j} style={{ position: 'absolute', left: xs[j + 1] + 6, top: ry + 6, width: cw[j + 1] - 12, height: rh - 12, display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: 14, background: c.bg ?? 'transparent' }}>
                  <span style={{ position: 'absolute', fontSize: 50, fontWeight: 900, color: '#c9cdd8', opacity: 1 - s }}>·</span>
                  <span style={{ opacity: s, transform: `scale(${0.7 + 0.3 * s})`, fontSize: c.size ?? size, fontWeight: 900, color: c.color ?? C.ink, whiteSpace: 'nowrap' }}>
                    {c.tex ? <Tex tex={c.tex} size={c.size ?? size} color={c.color} /> : c.text}
                  </span>
                </div>
              );
            })}
          </div>
        );
      })}
    </div>
  );
};

// ---------- Figure 5: the hour bars ----------

export type BarsProps = {
  ox: number; // origin of the axes
  oy: number;
  k: number; // px per mile
  w?: number; // column width
  gap?: number;
  axes?: number;
  grow?: [number, number, number];
  tags?: number;
  cut?: number; // white cut lines at 40 and 50
  ca?: [number, number]; // chunk A: slide, drop
  cb?: [number, number];
  tint?: number; // chunks wear their own tint (0 = look like the bar)
  recolor?: number; // tints blend back into bar green
  labs?: [number, number, number]; // top labels (30 / 30 / 60)
  hourLabels?: number;
  line40?: number;
  line45?: number;
  fs?: number;
  children?: React.ReactNode;
};

export const Bars: React.FC<BarsProps> = ({ ox, oy, k, w = 220, gap = 40, axes = 1, grow = [1, 1, 1], tags = 1, cut = 0, ca = [0, 0], cb = [0, 0], tint = 0, recolor = 0, labs = [0, 0, 0], hourLabels = 1, line40 = 0, line45 = 0, fs = 48, children }) => {
  const xc = (i: number) => ox + 40 + i * (w + gap);
  const Y = (mi: number) => oy - mi * k;
  const barFill = 'rgba(12,194,129,0.30)';
  const mix = tint * (1 - recolor);
  const top3 = 60 * grow[2];
  const baseTop = Math.min(40, top3);
  const bTop = Math.max(40, Math.min(50, top3));
  const aTop = Math.max(50, top3);
  const dxA = -2 * (w + gap) * ca[0];
  const dyA = 20 * k * ca[1];
  const dxB = -(w + gap) * cb[0];
  const dyB = 10 * k * cb[1];
  const movedA = ca[0] > 0;
  const movedB = cb[0] > 0;
  const Fill = (x: number, y0: number, y1: number) => <rect x={x} y={y1} width={w} height={Math.max(0, y0 - y1)} fill={barFill} />;
  const Out = (x: number, y0: number, y1: number, stroke: string, sw: number, o: number) =>
    o <= 0 ? null : <rect x={x} y={y1} width={w} height={Math.max(0, y0 - y1)} fill="none" stroke={stroke} strokeWidth={sw} strokeLinejoin="round" opacity={o} />;
  const Rect = (x: number, y0: number, y1: number, fill: string, stroke: string, sw = 6, o = 1) => (
    <rect x={x} y={y1} width={w} height={Math.max(0, y0 - y1)} fill={fill} stroke={stroke} strokeWidth={sw} strokeLinejoin="round" opacity={o} />
  );
  const lab = (i: number, text: string, level: number, o: number) => <Lbl key={i} p={[xc(i) + w / 2, Y(level) - 34]} text={text} color={GRN} size={56} o={o} />;
  return (
    <g>
      {/* axes */}
      <g opacity={axes}>
        <line x1={ox} y1={oy} x2={ox} y2={oy - 63 * k} stroke={C.ink} strokeWidth={5} strokeLinecap="round" />
        <line x1={ox} y1={oy} x2={xc(2) + w + 40} y2={oy} stroke={C.ink} strokeWidth={5} strokeLinecap="round" />
        {[0, 30, 60].map((m) => (
          <g key={m}>
            <line x1={ox - 10} y1={Y(m)} x2={ox + 10} y2={Y(m)} stroke={C.ink} strokeWidth={5} />
            <Lbl p={[ox - 22, Y(m)]} text={String(m)} anchor="end" size={fs} color={GRN} />
          </g>
        ))}
        <Lbl p={[ox - 22, oy - 63 * k - 40]} text="英里" anchor="end" size={fs} color={GRN} />
        {[0, 1, 2].map((i) => <Lbl key={i} p={[xc(i) + w / 2, oy + 48]} text={`第${i + 1}小时`} color={AMB} size={fs} o={hourLabels} />)}
      </g>
      {/* bar 1 and 2 */}
      {[0, 1].map((i) => grow[i] > 0 && Rect(xc(i), Y(0), Y(30 * grow[i]), barFill, GRN))}
      {/* bar 3 = base + B + A: fills only, outlines appear with the cut */}
      {grow[2] > 0 && Fill(xc(2), Y(0), Y(baseTop))}
      {grow[2] > 0 && Out(xc(2), Y(0), Y(top3), GRN, 6, 1 - cut)}
      {grow[2] > 0 && Out(xc(2), Y(0), Y(baseTop), GRN, 6, cut)}
      {top3 > 40 && (
        <g transform={`translate(${dxB} ${dyB})`}>
          {Fill(xc(2), Y(40), Y(bTop))}
          {Out(xc(2), Y(40), Y(bTop), GRN, 6, cut * (1 - mix))}
          {mix > 0 && <rect x={xc(2)} y={Y(bTop)} width={w} height={Math.max(0, Y(40) - Y(bTop))} fill={TEAL} fillOpacity={0.45 * mix} stroke={TEAL} strokeWidth={8} strokeOpacity={mix} strokeLinejoin="round" />}
          {movedB && cb[1] < 1 && <Lbl p={[xc(2) + w / 2, Y(45)]} text="10" size={52} color={C.ink} />}
        </g>
      )}
      {top3 > 50 && (
        <g transform={`translate(${dxA} ${dyA})`}>
          {Fill(xc(2), Y(50), Y(aTop))}
          {Out(xc(2), Y(50), Y(aTop), GRN, 6, cut * (1 - mix))}
          {mix > 0 && <rect x={xc(2)} y={Y(aTop)} width={w} height={Math.max(0, Y(50) - Y(aTop))} fill={PINK} fillOpacity={0.45 * mix} stroke={PINK} strokeWidth={8} strokeOpacity={mix} strokeLinejoin="round" />}
          {movedA && ca[1] < 1 && <Lbl p={[xc(2) + w / 2, Y(55)]} text="10" size={52} color={C.ink} />}
        </g>
      )}
      {/* cut lines */}
      {cut > 0 && !movedA && [40, 50].map((m) => <line key={m} x1={xc(2) - 4} y1={Y(m)} x2={xc(2) + w * cut + 4} y2={Y(m)} stroke="#fff" strokeWidth={7} />)}
      {/* tags */}
      <g opacity={tags}>
        <Lbl p={[xc(0) + w / 2, Y(15)]} text="30 英里/时" color={VIO} size={40} o={grow[0]} />
        <Lbl p={[xc(1) + w / 2, Y(15)]} text="30 英里/时" color={VIO} size={40} o={grow[1]} />
        <Lbl p={[xc(2) + w / 2, Y(20)]} text="60 英里/时" color={VIO} size={40} o={grow[2]} />
      </g>
      {/* top labels */}
      {lab(0, '30', 30, labs[0])}
      {lab(1, '30', 30, labs[1])}
      {lab(2, '60', 60, labs[2])}
      {/* 40 line */}
      {line40 > 0 && (
        <g>
          <line x1={ox + 10} y1={Y(40)} x2={ox + 10 + (xc(2) + w + 30 - ox) * line40} y2={Y(40)} stroke={BLU} strokeWidth={7} strokeDasharray="22 14" />
          <Lbl p={[ox - 22, Y(40)]} text="40" anchor="end" size={fs + 8} color={BLU} o={line40} />
        </g>
      )}
      {line45 > 0 && <line x1={ox + 10} y1={Y(45)} x2={ox + 10 + (xc(2) + w + 30 - ox) * line45} y2={Y(45)} stroke={C.red} strokeWidth={7} strokeDasharray="22 14" />}
      {children}
    </g>
  );
};

/** Which-frame helper kept local so figures stay pure. */
export const E = (f: number, a: number, d = 12) => ease(f, a, d);
export { NUNITO, useCurrentFrame };
