import { useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { C } from '../../lib/theme';

export const GRN = '#0cc281';
export const PUR = '#7b61ff';
export type Seq = [number, string][];
const pick = (f: number, s: Seq) => {
  let r = s[0][1];
  for (const [st, tx] of s) if (f >= st) r = tx;
  return r;
};
const stampOf = (f: number, s: Seq) => s.reduce((a, [st]) => (f >= st ? st : a), s[0][0]);

const A1 = 'M 700 318 Q 960 262 1220 318';
const A2 = 'M 1220 542 Q 960 598 700 542';

const Spy: React.FC<{ cx: number; cy: number; color: string }> = ({ cx, cy, color }) => (
  <g>
    <rect x={cx - 130} y={cy - 125} width={260} height={300} rx={50} fill="#2b3a67" />
    <circle cx={cx} cy={cy - 175} r={52} fill="#f2c9a0" />
    <rect x={cx - 40} y={cy - 190} width={80} height={22} rx={8} fill="#1f2a4d" />
    <ellipse cx={cx} cy={cy - 205} rx={95} ry={15} fill="#1f2a4d" />
    <path d={`M ${cx - 55} ${cy - 205} Q ${cx} ${cy - 275} ${cx + 55} ${cy - 205} Z`} fill="#1f2a4d" />
    <rect x={cx - 130} y={cy - 125} width={260} height={14} rx={7} fill={color} opacity={0.9} />
  </g>
);

const Badge: React.FC<{ cx: number; cy: number; color: string; seq: Seq; big: boolean; bob: number }> = ({ cx, cy, color, seq, big, bob }) => {
  const f = useCurrentFrame();
  const txt = pick(f, seq);
  const p = pop(f, stampOf(f, seq));
  const sc = seq.length > 1 && f - stampOf(f, seq) < 20 ? 0.85 + 0.15 * Math.min(1, p) : 1;
  return (
    <div style={{ position: 'absolute', left: cx - 110, top: cy - 110 + bob, width: 220, height: 220, borderRadius: 36, background: '#fff', border: `10px solid ${color}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: big ? 150 : 110, fontWeight: 900, color, transform: `scale(${sc})`, boxShadow: '0 10px 28px rgba(30,40,80,0.18)' }}>
      {txt}
    </div>
  );
};

/** The two spies with badges (full size at 1920x1080 coordinates; scaled by `s`, placed by tx/ty). */
export const Figure: React.FC<{
  s?: number; tx?: number; ty?: number; pSeq: Seq; qSeq: Seq;
  arrow1?: number; arrow2?: number; lab1?: number; lab2?: number; chip?: number; bob?: number;
  n?: string; flipAt?: number; hl1?: number; hl2?: number; thumb?: boolean; out?: number; labels?: boolean;
}> = ({ s = 1, tx = 0, ty = 0, pSeq, qSeq, arrow1 = 1e9, arrow2 = 1e9, lab1 = 1e9, lab2 = 1e9, chip = 1e9, bob, n = '6', flipAt, hl1 = 1e9, hl2 = 1e9, thumb, out, labels = true }) => {
  const f = useCurrentFrame();
  const o = out === undefined ? 1 : 1 - ease(f, out, 10);
  if (o <= 0.01) return null;
  const bb = bob === undefined ? 0 : -Math.sin(Math.min(1, Math.max(0, (f - bob) / 24)) * Math.PI) * 22;
  const ln = flipAt !== undefined && f >= flipAt ? '4' : n;
  const flash = flipAt !== undefined ? 1 - ease(f, flipAt, 30) : 0;
  const a1 = ease(f, arrow1, 22);
  const a2 = ease(f, arrow2, 22);
  const lsz = thumb ? 130 : 56;
  const hl = (st: number) => (f >= st && f < st + 40 ? { background: C.primarySoft, borderRadius: 14 } : {});
  const lab = (y: number, st: number, hs: number, a: React.ReactNode) => {
    const e = ease(f, st, 12);
    return e > 0.01 ? (
      <div style={{ position: 'absolute', left: 560, width: 800, top: y - lsz * 0.7, textAlign: 'center', fontSize: lsz, fontWeight: 900, whiteSpace: 'nowrap', opacity: e, color: C.ink }}>
        <span style={{ padding: '0 14px', ...hl(hs) }}>{a}</span>
      </div>
    ) : null;
  };
  const N = <span style={{ color: flash > 0.05 ? C.red : C.ink }}>{ln}</span>;
  const head = (c: string, d: string, a: number) => {
    if (a < 0.999) return null;
    const dx = d === 'r' ? [1220, 318, 260, 56] : [700, 542, -260, -56];
    const L = Math.hypot(dx[2], dx[3]);
    const ux = dx[2] / L, uy = dx[3] / L;
    const x = dx[0], y = dx[1];
    return <polygon points={`${x + ux * 4},${y + uy * 4} ${x - ux * 38 - uy * 22},${y - uy * 38 + ux * 22} ${x - ux * 38 + uy * 22},${y - uy * 38 - ux * 22}`} fill={c} />;
  };
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transformOrigin: '0 0', transform: `translate(${tx}px,${ty}px) scale(${s})`, opacity: o, pointerEvents: 'none' }}>
      <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080 }}>
        <g transform={`translate(0,${bb})`}><Spy cx={560} cy={430} color={GRN} /></g>
        <g transform={`translate(0,${bb})`}><Spy cx={1360} cy={430} color={PUR} /></g>
        <path d={A1} fill="none" stroke={GRN} strokeWidth={12} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - a1} opacity={a1 > 0 ? 1 : 0} />
        {head(GRN, 'r', a1)}
        <path d={A2} fill="none" stroke={PUR} strokeWidth={12} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - a2} opacity={a2 > 0 ? 1 : 0} />
        {head(PUR, 'l', a2)}
      </svg>
      <Badge cx={560} cy={430} color={GRN} seq={pSeq} big={!!thumb} bob={bb} />
      <Badge cx={1360} cy={430} color={PUR} seq={qSeq} big={!!thumb} bob={bb} />
      {labels && thumb && (
        <>
          <div style={{ position: 'absolute', left: 560, width: 800, top: 100, textAlign: 'center', fontSize: lsz, fontWeight: 900, color: GRN, whiteSpace: 'nowrap' }}>6<span style={{ color: PUR }}>q</span> − 1</div>
          <div style={{ position: 'absolute', left: 560, width: 800, top: 610, textAlign: 'center', fontSize: lsz, fontWeight: 900, color: PUR, whiteSpace: 'nowrap' }}>6<span style={{ color: GRN }}>p</span> − 1</div>
        </>
      )}
      {labels && !thumb && (
        <>
          {lab(245, lab1, hl1, <><b style={{ color: GRN }}>p</b> divides {N}<b style={{ color: PUR }}>q</b> − 1</>)}
          {lab(640, lab2, hl2, <><b style={{ color: PUR }}>q</b> divides {N}<b style={{ color: GRN }}>p</b> − 1</>)}
        </>
      )}
      {!thumb && ease(f, chip, 12) > 0.01 && (
        <div style={{ position: 'absolute', left: 860, top: 408, width: 200, height: 64, borderRadius: 32, background: C.card, border: `4px solid ${C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, opacity: ease(f, chip, 12) }}>
          <span style={{ color: GRN }}>p</span>&nbsp;&lt;&nbsp;<span style={{ color: PUR }}>q</span>
        </div>
      )}
    </div>
  );
};

export const MINI = { s: 0.3, tx: 1380, ty: 62 };
