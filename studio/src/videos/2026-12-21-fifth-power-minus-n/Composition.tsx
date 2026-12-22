import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Mark } from '../../lib/ui';

export const SLUG = '2026-12-21-fifth-power-minus-n';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GRN = C.primary;
const VIO = C.violet;
const OK = C.green;
const RED = C.red;
const AMB = C.amber;
const INK = C.ink;
const GREY = '#b5bac6';
const rng = (n: number) => Array.from({ length: n }, (_, i) => i);
const SHADOW = '0 8px 30px rgba(30,40,80,0.07)';

// ---------- helpers ----------
const H: React.FC<{ t?: number; out?: number; children: React.ReactNode }> = ({ t = 0, out, children }) => {
  const f = useCurrentFrame();
  const q = ease(f, t, 12);
  const o = q * (out === undefined ? 1 : fadeTo(f, out, 0, 10));
  return o <= 0 ? null : <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: o, transform: `translateY(${(1 - q) * 16}px)`, pointerEvents: 'none' }}>{children}</div>;
};
const Tx: React.FC<{ x: number; y: number; tex: string; size?: number; color?: string; center?: boolean }> = ({ x, y, tex, size = 64, color = INK, center }) => (
  <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', lineHeight: 1.1, transform: center ? 'translateX(-50%)' : undefined }}>
    <Tex tex={tex} size={size} color={color} />
  </div>
);
const Tag: React.FC<{ x: number; y: number; t: number; out?: number; color?: string; size?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, t, out, color = INK, size = 52, center, children }) => (
  <H t={t} out={out}>
    <div style={{ position: 'absolute', left: x, top: y, fontSize: size, fontWeight: 900, color, whiteSpace: 'nowrap', lineHeight: 1.15, transform: center ? 'translateX(-50%)' : undefined }}>{children}</div>
  </H>
);
const Card: React.FC<{ x: number; y: number; w: number; children: React.ReactNode; border?: string; size?: number; t?: number; out?: number; center?: boolean }> = ({ x, y, w, children, border, size = 50, t = 0, out, center }) => (
  <H t={t} out={out}>
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, border: border ? `6px solid ${border}` : undefined, borderRadius: 28, padding: '18px 34px', fontSize: size, fontWeight: 800, lineHeight: 1.3, boxShadow: SHADOW, textAlign: center ? 'center' : undefined, whiteSpace: 'nowrap' }}>{children}</div>
  </H>
);
const Chip: React.FC<{ x: number; y: number; t: number; out?: number; color?: string; size?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, t, out, color = OK, size = 80, center, children }) => (
  <H t={t} out={out}>
    <div style={{ position: 'absolute', left: x, top: y, transform: center ? 'translateX(-50%)' : undefined, background: color, color: '#fff', borderRadius: 999, padding: '8px 52px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 12px 30px rgba(30,40,80,0.18)' }}>{children}</div>
  </H>
);
const Chime: React.FC<{ at: number }> = ({ at: a }) => (
  <Sequence from={a} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
const pulse = (f: number, t: number, d = 24) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - t) / d)));

const Mk: React.FC<{ ok: boolean; size?: number }> = ({ ok, size = 54 }) => (
  <svg width={size} height={size} viewBox="0 0 54 54">
    <circle cx={27} cy={27} r={27} fill={ok ? OK : RED} />
    {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
  </svg>
);
const MkAt: React.FC<{ x: number; y: number; ok: boolean; t: number; size?: number }> = ({ x, y, ok, t, size }) => {
  const f = useCurrentFrame();
  const p = Math.max(0, pop(f, t));
  return f < t ? null : (
    <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${p})` }}>
      <Mk ok={ok} size={size} />
    </div>
  );
};

// ---------- the four-piece strip ----------
const BX = [260, 620, 980, 1340];
const BW = 320;
const BY = 300;
const BH = 150;
const BCX = BX.map((x) => x + BW / 2);
const SYM = ['n-1', 'n', 'n+1', 'n^2+1'];
type FillItem = { n: string; f?: string; ft?: number };
type Fill = { t: number; out?: number; items: FillItem[] };
const Strip: React.FC<{ boxT?: number[]; sym?: { t: number; out?: number } | null; fills?: Fill[]; rings?: { i: number; t: number; color: string }[]; out?: number }> = ({ boxT = [-30, -30, -30, -30], sym = { t: -30 }, fills = [], rings = [], out }) => {
  const f = useCurrentFrame();
  const so = out === undefined ? 1 : fadeTo(f, out, 0, 10);
  return (
    <div style={{ opacity: so }}>
      {BX.map((x, i) => {
        const q = ease(f, boxT[i], 12);
        const ring = rings.filter((r) => r.i === i && f >= r.t).pop();
        if (q <= 0) return null;
        const so2 = sym ? ease(f, sym.t, 10) * (sym.out === undefined ? 1 : fadeTo(f, sym.out, 0, 10)) : 0;
        return (
          <div key={i} style={{ position: 'absolute', left: x, top: BY, width: BW, height: BH, boxSizing: 'border-box', border: `6px solid ${ring ? ring.color : GRN}`, background: ring ? (ring.color === RED ? 'rgba(239,67,67,0.1)' : C.card) : C.card, borderRadius: 26, boxShadow: SHADOW, opacity: q, transform: `translateY(${(1 - q) * 14}px)`, whiteSpace: 'nowrap' }}>
            {so2 > 0 && (
              <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: so2 }}>
                <Tex tex={SYM[i]} size={76} />
              </div>
            )}
            {fills.map((fl, k) => {
              const o = ease(f, fl.t, 10) * (fl.out === undefined ? 1 : fadeTo(f, fl.out, 0, 10));
              const it = fl.items[i];
              if (o <= 0 || !it) return null;
              const fo = it.f ? ease(f, it.ft ?? fl.t, 10) : 0;
              return (
                <div key={k} style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-start', paddingTop: 6, opacity: o }}>
                  <div style={{ fontSize: 68, fontWeight: 900, lineHeight: 1.1 }}>{it.n}</div>
                  <div style={{ opacity: fo, marginTop: 2 }}>{it.f ? <Tex tex={it.f} size={48} color={C.muted} /> : null}</div>
                </div>
              );
            })}
          </div>
        );
      })}
    </div>
  );
};

// ---------- the prime badge row ----------
const PR = [2, 3, 5, 7, 13, 19];
const BDX = [330, 594, 858, 1122, 1386, 1650];
const BTOP = 495;
const BD = 84;
type Ev = { t: number; ok: boolean | null; to?: number[]; out?: number };
const E = (t: number, ok: boolean | null, to?: number[], out?: number): Ev => ({ t, ok, to, out });
/** quiet green badges (done earlier, no arrows) */
const done = (...idx: number[]) => Object.fromEntries(idx.map((i) => [i, [E(-30, true)]])) as Record<number, Ev[]>;
const Badges: React.FC<{ y?: number; ev?: Record<number, Ev[]>; appear?: number[] | number; lit?: Record<number, [number, number?]>; dead?: number[]; deadT?: number; pulseAll?: number; out?: number }> = ({ y = BTOP, ev = {}, appear = -30, lit = {}, dead = [], deadT = -30, pulseAll, out }) => {
  const f = useCurrentFrame();
  const bo = out === undefined ? 1 : fadeTo(f, out, 0, 10);
  const conns: React.ReactNode[] = [];
  return (
    <div style={{ opacity: bo }}>
      {PR.map((p, i) => {
        const ap = Array.isArray(appear) ? appear[i] : appear;
        const q = ease(f, ap, 12);
        if (q <= 0) return null;
        const evs = (ev[i] ?? []).filter((e) => f >= e.t);
        const cur = evs.length ? evs[evs.length - 1] : undefined;
        const ok = cur ? cur.ok : null;
        const l = lit[i];
        const lp = l ? ease(f, l[0], 10) * (l[1] === undefined ? 1 : fadeTo(f, l[1], 0, 10)) : 0;
        const pa = pulseAll !== undefined ? pulse(f, pulseAll, 30) : 0;
        const dd = dead.includes(i) ? ease(f, deadT, 10) : 0;
        const bg = ok === true ? OK : ok === false ? RED : '#fff';
        const col = ok === true ? OK : ok === false ? RED : lp > 0 ? VIO : GREY;
        if (cur && cur.ok === true && cur.to) {
          cur.to.forEach((b, k) => {
            const x1 = BDX[i];
            const x2 = BCX[b] + (i % 3 - 1) * 36;
            const o = ease(f, cur.t, 10) * (cur.out === undefined ? 1 : fadeTo(f, cur.out, 0, 8));
            const ex = x2;
            const ey = BY + BH + 8;
            const ang = Math.atan2(ey - y, ex - x1);
            const hx = (r: number, d: number) => ex - Math.cos(ang) * r + Math.cos(ang + Math.PI / 2) * d;
            const hy = (r: number, d: number) => ey - Math.sin(ang) * r + Math.sin(ang + Math.PI / 2) * d;
            conns.push(
              <g key={`${i}-${k}`} opacity={o}>
                <path d={`M${x1} ${y - 4} L${ex - Math.cos(ang) * 10} ${ey - Math.sin(ang) * 10}`} stroke={OK} strokeWidth={5} fill="none" strokeLinecap="round" />
                <path d={`M${ex} ${ey} L${hx(24, 12)} ${hy(24, 12)} L${hx(24, -12)} ${hy(24, -12)} Z`} fill={OK} />
              </g>,
            );
          });
        }
        const mp = cur && cur.ok !== null ? Math.max(0, pop(f, cur.t)) : 0;
        return (
          <div key={p}>
            <div style={{ position: 'absolute', left: BDX[i] - BD / 2, top: y, width: BD, height: BD, boxSizing: 'border-box', borderRadius: '50%', background: bg, border: `${6 + 4 * lp}px solid ${col}`, color: ok === null ? (lp > 0 ? INK : '#9aa0ae') : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, opacity: q * (1 - 0.65 * dd), transform: `scale(${(0.8 + 0.2 * q) * (1 + 0.12 * lp + 0.14 * pa)})`, boxShadow: lp > 0 ? `0 0 ${40 * lp}px rgba(123,97,255,0.6)` : SHADOW }}>
              {p}
            </div>
            {dd > 0 && (
              <svg style={{ position: 'absolute', left: BDX[i] - BD / 2 - 10, top: y - 10 }} width={BD + 20} height={BD + 20} viewBox="0 0 104 104" opacity={dd}>
                <path d="M10 94 L94 10" stroke={RED} strokeWidth={9} strokeLinecap="round" />
              </svg>
            )}
            {mp > 0 && (
              <div style={{ position: 'absolute', left: BDX[i] + 20, top: y - 20, transform: `scale(${mp})` }}>
                <Mk ok={ok === true} size={40} />
              </div>
            )}
          </div>
        );
      })}
      <svg style={{ position: 'absolute', left: 0, top: 0, pointerEvents: 'none' }} width={1920} height={1080}>
        {conns}
      </svg>
    </div>
  );
};

// ---------- remainder panel ----------
type PRow = { p: string; base: string[]; bonus?: string[]; t: number; bonusT?: number; flash?: number; strike?: number; note?: string };
const Panel: React.FC<{ x?: number; y?: number; rows: PRow[]; size?: number; out?: number }> = ({ x = 1150, y = 610, rows, size = 54, out }) => {
  const f = useCurrentFrame();
  const po = out === undefined ? 1 : fadeTo(f, out, 0, 10);
  return (
    <div style={{ opacity: po }}>
      {rows.map((r, i) => {
        const q = ease(f, r.t, 12);
        if (q <= 0) return null;
        const bq = r.bonus ? ease(f, r.bonusT ?? r.t, 12) : 0;
        const st = r.strike !== undefined ? ease(f, r.strike, 10) : 0;
        const fl = r.flash !== undefined ? pulse(f, r.flash, 30) : 0;
        return (
          <div key={i} style={{ position: 'absolute', left: x, top: y + i * 76, display: 'flex', alignItems: 'center', gap: 14, whiteSpace: 'nowrap', fontSize: size, fontWeight: 900, opacity: q, transform: `translateX(${(1 - q) * 20}px)` }}>
            <span style={{ width: 96, color: INK }}>{r.p}:</span>
            <span>{r.base.join(', ')}</span>
            {r.bonus && (
              <span style={{ opacity: bq, color: VIO, textDecoration: st > 0.5 ? 'line-through' : undefined, textDecorationThickness: 6, transform: `scale(${1 + 0.18 * fl})`, background: fl > 0 ? 'rgba(123,97,255,0.2)' : undefined, borderRadius: 12, padding: '0 8px' }}>
                {r.bonus.join(', ')}
              </span>
            )}
            {r.note && <span style={{ opacity: bq || 1, color: VIO, fontSize: 46 }}>{r.note}</span>}
          </div>
        );
      })}
    </div>
  );
};

// ---------- remainder table ----------
const VALS = [1, 2, 5, 10, 17, 26, 37, 50, 65, 82, 101, 122, 145];
const TCX = (k: number) => 310 + k * 115;
const TR = 590;
const TV = 655;
const TM = 722;
const Table: React.FC<{ colT: number[]; label: string; xT?: (number | undefined)[]; greenT?: Record<number, number>; dimFrom?: number; dimT?: number; out?: number; hideRows?: boolean }> = ({ colT, label, xT = [], greenT = {}, dimFrom = 99, dimT = 1e6, out, hideRows }) => {
  const f = useCurrentFrame();
  const to = out === undefined ? 1 : fadeTo(f, out, 0, 10);
  const lab = (y: number, tex: string, t: number) => (
    <div style={{ position: 'absolute', left: 30, top: y, width: 220, textAlign: 'right', opacity: ease(f, t, 10), whiteSpace: 'nowrap' }}>
      <Tex tex={tex} size={52} color={C.muted} />
    </div>
  );
  const first = Math.min(...colT.filter((t) => t < 1e5));
  return (
    <div style={{ opacity: to }}>
      {!hideRows && lab(TR + 2, 'r', first)}
      {!hideRows && lab(TV + 2, 'r^2+1', first)}
      {lab(TM + 2, label, Math.min(...xT.filter((t): t is number => t !== undefined), 1e6))}
      {colT.map((t, k) => {
        const q = ease(f, t, 10);
        if (q <= 0) return null;
        const g = greenT[k] !== undefined ? ease(f, greenT[k], 10) : 0;
        const dim = k >= dimFrom ? 1 - 0.7 * ease(f, dimT, 12) : 1;
        const xs = xT[k];
        return (
          <div key={k} style={{ opacity: q * dim }}>
            <div style={{ position: 'absolute', left: TCX(k) - 52, top: TR, width: 104, height: 60, boxSizing: 'border-box', background: C.card, border: `4px solid ${C.line}`, borderRadius: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, color: C.muted }}>{k}</div>
            <div style={{ position: 'absolute', left: TCX(k) - 52, top: TV, width: 104, height: 60, boxSizing: 'border-box', background: g > 0 ? `rgba(33,196,93,${0.15 + 0.2 * g})` : C.card, border: `4px solid ${g > 0 ? OK : C.line}`, borderRadius: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, color: INK }}>{VALS[k]}</div>
            {xs !== undefined && g === 0 && <MkAt x={TCX(k) - 22} y={TM + 6} ok={false} t={xs} size={44} />}
          </div>
        );
      })}
    </div>
  );
};

// ---------- choices / question cards ----------
const CH = [20, 57, 77, 190, 209];
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; start?: (i: number) => number; hi?: number; hiT?: number; cross?: number; crossT?: number; out?: number }> = ({ x, y, size = 60, start = () => -30, hi, hiT = 0, cross, crossT = 0, out }) => {
  const f = useCurrentFrame();
  const w = size * 4.2;
  const gap = size * 0.8;
  const hl = hi !== undefined ? ease(f, hiT, 12) : 0;
  const cr = cross !== undefined ? ease(f, crossT, 12) : 0;
  return (
    <div style={{ opacity: out === undefined ? 1 : fadeTo(f, out, 0, 10) }}>
      {CH.map((c, i) => {
        const on = hi === i ? hl : 0;
        const cx = cross === i ? cr : 0;
        return (
          <div key={i} style={{ ...fadeUp(f, start(i), 10), position: 'absolute', left: x + i * (w + gap), top: y, width: w, boxSizing: 'border-box', textAlign: 'center', whiteSpace: 'nowrap', background: on > 0 ? `rgba(33,196,93,${0.2 + 0.5 * on})` : cx > 0 ? 'rgba(239,67,67,0.12)' : C.card, border: on > 0 ? `4px solid ${OK}` : cx > 0 ? `4px solid ${RED}` : '4px solid transparent', borderRadius: size * 0.4, padding: `${size * 0.18}px 0`, fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: C.muted, fontSize: size * 0.7, marginRight: size * 0.2 }}>{'ABCDE'[i]}</span>
            <span style={{ opacity: cx > 0 ? 0.6 : 1 }}>{c}</span>
            {cx > 0 && (
              <svg style={{ position: 'absolute', left: 0, top: 0 }} width={w} height={size * 1.36} viewBox={`0 0 ${w} ${size * 1.36}`}>
                <path d={`M16 ${size * 0.68} H${16 + (w - 32) * cx}`} stroke={RED} strokeWidth={8} strokeLinecap="round" />
              </svg>
            )}
          </div>
        );
      })}
    </div>
  );
};
const choiceX = (size: number) => (1920 - (5 * size * 4.2 + 4 * size * 0.8)) / 2;

const QCard: React.FC<{ x: number; y: number; w: number; size?: number; texSize?: number; nT?: number; mT?: number; sT?: number }> = ({ x, y, w, size = 52, texSize = 64, nT = 1e6, mT = 1e6, sT = 1e6 }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 34px', fontSize: size, fontWeight: 800, lineHeight: 1.5, boxShadow: SHADOW }}>
    What is the <Mark on={sT}>smallest</Mark> integer <i>n</i>
    {' > '}1 such that{' '}
    <Mark on={nT}>
      <Tex tex="n^5-n" size={texSize} />
    </Mark>{' '}
    is <Mark on={mT}>divisible by</Mark>{' '}
    <Mark on={mT}>
      <Tex tex="51870" size={texSize} />
    </Mark>
    ?
  </div>
);
const ExprCard: React.FC<{ y?: number; t?: number }> = ({ y = 100, t = -30 }) => (
  <Card x={160} y={y} w={1600} size={50} t={t} center>
    <Tex tex="n^5-n\ \ \text{divisible by}\ \ 51870=2\cdot3\cdot5\cdot7\cdot13\cdot19" size={54} />
  </Card>
);

// ---------- intro ----------
const N77: Fill = { t: -30, items: [{ n: '76', f: '4\\cdot19' }, { n: '77', f: '7\\cdot11' }, { n: '78', f: '6\\cdot13' }, { n: '5930', f: '10\\cdot593' }] };
const numX = (v: number) => 260 + (v / 80) * 1400;
const Intro: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const tick = (k: number) => s(0, 0.14 + 0.11 * k);
  const to = [2, 2, 3, 1, 2, 0];
  const ev = Object.fromEntries(PR.map((_, i) => [i, [E(tick(i), true, [to[i]], i < 5 ? tick(i + 1) + 8 : s(0, 0.92))]])) as Record<number, Ev[]>;
  const sl = ease(f, s(1, 0.05), 28);
  const stamp = pop(f, s(0, 0.93));
  return (
    <>
      <ExprCard />
      <Tag x={960} y={232} t={-30} size={50} center>
        n = 77
      </Tag>
      <Strip fills={[N77]} sym={null} />
      <Badges ev={ev} />
      {f >= s(0, 0.93) && (
        <div style={{ position: 'absolute', left: 620, top: 600, transform: `translateX(-50%) rotate(-6deg) scale(${Math.max(0, stamp)})`, border: `10px solid ${RED}`, color: RED, borderRadius: 24, padding: '4px 40px', fontSize: 80, fontWeight: 900, whiteSpace: 'nowrap', background: 'rgba(255,255,255,0.85)' }}>NOT the answer</div>
      )}
      <H t={s(1, 0)}>
        <div style={{ position: 'absolute', left: 260, top: 774, width: 1400, height: 8, background: C.line, borderRadius: 4 }} />
        {[0, 20, 40, 60, 80].map((v) => (
          <div key={v}>
            <div style={{ position: 'absolute', left: numX(v) - 3, top: 762, width: 6, height: 32, background: GREY }} />
            <div style={{ position: 'absolute', left: numX(v) - 60, top: 798, width: 120, textAlign: 'center', fontSize: 48, fontWeight: 800, color: C.muted }}>{v}</div>
          </div>
        ))}
        <div style={{ position: 'absolute', left: numX(77) - 16, top: 762, width: 32, height: 32, borderRadius: '50%', background: RED }} />
        <div style={{ position: 'absolute', left: numX(77) - 60, top: 692, width: 120, textAlign: 'center', fontSize: 56, fontWeight: 900, color: RED }}>77</div>
      </H>
      <H t={s(1, 0.05)}>
        <div style={{ position: 'absolute', left: 1000 + sl * 440, top: 690, background: VIO, color: '#fff', borderRadius: 999, width: 100, height: 76, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900, boxShadow: '0 10px 24px rgba(123,97,255,0.35)' }}>?</div>
      </H>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <H t={0}>
        <QCard x={120} y={90} w={1680} />
      </H>
      <H t={s(2, 0.05)}>
        <div style={{ position: 'absolute', left: 960, top: 330, transform: 'translateX(-50%)', whiteSpace: 'nowrap' }}>
          <Tex tex="51870=2\times3\times5\times7\times13\times19" size={76} />
        </div>
      </H>
      <Badges y={500} appear={PR.map((_, i) => s(2, 0.5 + 0.07 * i))} />
      <ChoiceRow x={choiceX(60)} y={680} size={60} start={(i) => s(3, 0.1 + i * 0.14)} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <QCard x={120} y={110} w={1680} nT={s(0, 0.2)} mT={s(0, 0.5)} sT={s(1, 0.55)} />
      <Badges y={500} pulseAll={s(0, 0.7)} />
      <H t={s(1, 0.05)}>
        <div style={{ position: 'absolute', left: 960, top: 660, transform: 'translateX(-50%)', display: 'flex', alignItems: 'center', gap: 28, whiteSpace: 'nowrap', opacity: 0.55 }}>
          <Tex tex="1^5-1=0" size={72} color={C.muted} />
        </div>
      </H>
      <Tag x={960} y={760} t={s(1, 0.12)} size={52} color={C.muted} center>
        skip: n &gt; 1
      </Tag>
    </>
  );
};

// ---------- pause cards ----------
const Pause1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={70} y={150} w={1250} size={42} texSize={54} />
    <ChoiceRow x={70} y={560} size={44} />
    <Countdown scene={scene} seconds={5} x={1600} y={540} tick={TICK} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <div style={{ position: 'absolute', left: 70, top: 190, width: 1250, boxSizing: 'border-box', background: C.card, border: `6px solid ${VIO}`, borderRadius: 28, padding: '20px 34px', fontSize: 54, fontWeight: 800, lineHeight: 1.5, boxShadow: SHADOW }}>
      Smallest <i>n</i> &gt; 1 such that <Tex tex="n^5-n" size={58} /> is divisible by <Tex tex="7410" size={58} />?
    </div>
    <Tx x={90} y={470} tex="7410=2\cdot3\cdot5\cdot13\cdot19" size={64} color={C.muted} />
    <Countdown scene={scene} seconds={5} x={1600} y={540} tick={TICK} />
  </>
);

// ---------- sol1-factor ----------
const Factor: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const out = s(2, 0);
  return (
    <>
      <H t={s(0, 0.15)} out={out}>
        <Tx x={960} y={150} tex="n^5-n" size={110} center />
      </H>
      <H t={s(1, 0.3)} out={out}>
        <Tx x={960} y={310} tex="=\ {\color{#7b61ff}n}\,(n^4-1)" size={100} center />
      </H>
      <H t={s(2, 0.03)}>
        <Tx x={960} y={125} tex="n^4-1=(n^2-1)(n^2+1)" size={60} center />
        <Tx x={960} y={205} tex="n^2-1=(n-1)(n+1)" size={60} center />
      </H>
      <Strip boxT={[s(2, 0.55), s(2, 0.65), s(2, 0.75), s(2, 0.85)]} sym={{ t: -30 }} />
      <Badges appear={PR.map((_, i) => s(3, 0.12 + 0.08 * i))} />
      <Tag x={960} y={640} t={s(3, 0.55)} size={58} color={VIO} center>
        each prime → at least one box
      </Tag>
    </>
  );
};

// ---------- sol1-free ----------
const CIRC = [2, 3, 7, 8];
const TAGS: Record<number, [string, string]> = { 0: ['n', GRN], 5: ['n', GRN], 1: ['n-1', C.blue], 6: ['n-1', C.blue], 4: ['n+1', AMB], 9: ['n+1', AMB] };
const SQ = [0, 1, 4, 9, 6, 5, 6, 9, 4, 1];
const FCX = (k: number) => 560 + k * 130;
const Free: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const ev = {
    0: [E(s(0, 0.55), true, [1])],
    1: [E(s(0, 0.85), true, [1])],
    2: [E(s(2, 0.8), true, [3])],
  };
  const ROW = [630, 700, 770];
  return (
    <>
      <Strip sym={{ t: -30 }} rings={[{ i: 3, t: s(2, 0.55), color: VIO }]} />
      <Badges ev={ev} lit={{ 0: [s(0, 0.3)], 1: [s(0, 0.6)], 2: [s(1, 0.9)] }} />
      <H t={s(0, 0.1)} out={s(1, 0)}>
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={400}>
          <path d="M260 294 V276 H1300 V294" stroke={VIO} strokeWidth={7} fill="none" strokeLinejoin="round" />
        </svg>
        <Tx x={780} y={206} tex="\text{3 in a row}" size={56} color={VIO} center />
      </H>
      <H t={s(1, 0.02)}>
        <div style={{ position: 'absolute', left: 30, top: ROW[0] + 4, width: 450, textAlign: 'right', fontSize: 50, fontWeight: 800, color: C.muted, whiteSpace: 'nowrap' }}>n ends in</div>
        <div style={{ position: 'absolute', left: 30, top: ROW[1] + 4, width: 450, textAlign: 'right', fontSize: 50, fontWeight: 800, color: C.muted, whiteSpace: 'nowrap' }}>
          <Tex tex="n^2" size={52} color={C.muted} /> ends in
        </div>
        {rng(10).map((k) => (
          <div key={k}>
            <div style={{ position: 'absolute', left: FCX(k) - 50, top: ROW[0], width: 100, height: 60, boxSizing: 'border-box', background: C.card, border: `4px solid ${C.line}`, borderRadius: 14, fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, s(1, 0.1 + 0.03 * k), 8) }}>{k}</div>
            <div style={{ position: 'absolute', left: FCX(k) - 50, top: ROW[1], width: 100, height: 60, boxSizing: 'border-box', background: C.card, border: `4px solid ${C.line}`, borderRadius: 14, fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, s(1, 0.3 + 0.03 * k), 8) }}>{SQ[k]}</div>
          </div>
        ))}
        {CIRC.map((k, j) => {
          const q = ease(f, s(1, 0.62 + 0.07 * j), 10);
          return <div key={k} style={{ position: 'absolute', left: FCX(k) - 62, top: ROW[0] - 10, width: 124, height: 154, boxSizing: 'border-box', border: `6px solid ${VIO}`, borderRadius: 24, opacity: q }} />;
        })}
      </H>
      {/* row 3: label + what happens */}
      <H t={s(2, 0.05)} out={s(3, 0)}>
        <div style={{ position: 'absolute', left: 30, top: ROW[2] + 2, width: 450, textAlign: 'right', fontSize: 50, fontWeight: 800, color: VIO, whiteSpace: 'nowrap' }}>
          <Tex tex="n^2+1" size={52} color={VIO} /> ends in
        </div>
        {CIRC.map((k) => (
          <div key={k} style={{ position: 'absolute', left: FCX(k) - 50, top: ROW[2], width: 100, textAlign: 'center', fontSize: 56, fontWeight: 900, color: VIO }}>
            {SQ[k] === 4 ? 5 : 0}
          </div>
        ))}
      </H>
      <H t={s(3, 0.02)}>
        <div style={{ position: 'absolute', left: 30, top: ROW[2] + 2, width: 450, textAlign: 'right', fontSize: 50, fontWeight: 800, color: C.muted, whiteSpace: 'nowrap' }}>5 divides →</div>
        {rng(10).map((k) => {
          if (CIRC.includes(k)) return null;
          const tg = TAGS[k];
          const o = ease(f, s(3, 0.1 + 0.07 * [0, 1, 4, 5, 6, 9].indexOf(k)), 10);
          return (
            <div key={k} style={{ position: 'absolute', left: FCX(k) - 62, top: ROW[2] - 2, width: 124, textAlign: 'center', whiteSpace: 'nowrap', opacity: o }}>
              <Tex tex={tg[0]} size={52} color={tg[1]} />
            </div>
          );
        })}
        {[2, 7].map((k) => (
          <div key={k} style={{ position: 'absolute', left: FCX(k) + 65 - 80, top: ROW[2] - 2, width: 160, textAlign: 'center', whiteSpace: 'nowrap', opacity: ease(f, s(3, 0.05), 10) }}>
            <Tex tex="n^2+1" size={52} color={VIO} />
          </div>
        ))}
      </H>
      <Tag x={594} y={574} t={s(3, 0.7)} size={46} color={OK} center>
        free
      </Tag>
    </>
  );
};

// ---------- sol1-seven ----------
const Seven: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const cols7 = rng(7).map((k) => s(2, 0.08 + 0.12 * k));
  const xT7 = rng(7).map((k) => s(3, 0.08 + 0.1 * k));
  const ev = { ...done(0, 1, 2), 3: [E(s(4, 0.15), true, [0, 1, 2])] };
  const gl = ease(f, s(1, 0.55), 14);
  return (
    <>
      <Strip sym={{ t: -30 }} rings={[{ i: 3, t: s(3, 0.4), color: RED }]} />
      <Badges ev={ev} lit={{ 3: [s(0, 0.05)] }} />
      <MkAt x={BX[3] + BW - 36} y={BY - 26} ok={false} t={s(3, 0.45)} size={58} />
      <H t={s(0, 0.3)} out={s(2, 0)}>
        <Tx x={700} y={610} tex="n=7q+r" size={72} center />
        <Tag x={1000} y={622} t={s(0, 0.55)} size={50} color={C.muted}>
          r = remainder: 0, 1, …, 6
        </Tag>
      </H>
      <H t={s(1, 0.1)} out={s(2, 0)}>
        <div style={{ position: 'absolute', left: 960, top: 710, transform: 'translateX(-50%)', whiteSpace: 'nowrap', opacity: 1 - gl }}>
          <Tex tex="n^2=7(7q^2+2qr)+r^2" size={68} />
        </div>
        <div style={{ position: 'absolute', left: 960, top: 710, transform: `translateX(-50%) scale(${1 + 0.05 * gl})`, whiteSpace: 'nowrap', opacity: gl }}>
          <Tex tex="n^2={\color{#b5bac6}7(7q^2+2qr)}+{\color{#7b61ff}r^2}" size={68} />
        </div>
        <Tag x={1450} y={722} t={s(1, 0.6)} size={50} color={VIO}>
          only r matters
        </Tag>
      </H>
      <Table colT={cols7.concat(rng(6).map(() => 1e6))} label="\div7" xT={xT7} out={s(4, 0)} />
      <Panel rows={[{ p: '7', base: ['0', '1', '6'], t: s(4, 0.55), note: '6 = −1' }]} />
    </>
  );
};

// ---------- sol1-thirteen ----------
const Thirteen: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const colT = rng(13).map((k) => (k < 7 ? -30 : s(0, 0.08 + 0.06 * (k - 7))));
  const xT = rng(13).map((k) => (k === 5 || k === 8 ? undefined : k < 7 ? -30 : s(0, 0.5 + 0.03 * (k - 7))));
  const ev = { ...done(0, 1, 2, 3), 4: [E(s(2, 0.1), true, [0, 1, 2])] };
  const arc = ease(f, s(1, 0.4), 16);
  return (
    <>
      <Strip sym={{ t: -30 }} />
      <Badges ev={ev} lit={{ 4: [s(0, 0.02)] }} />
      <Table colT={colT} label="\div13" xT={xT} greenT={{ 5: s(0, 0.75), 8: s(1, 0.2) }} out={s(2, 0)} />
      <H t={s(0, 0.78)} out={s(2, 0)}>
        <Tx x={TCX(5)} y={TM} tex="2\cdot13" size={48} color={OK} center />
      </H>
      <H t={s(1, 0.22)} out={s(2, 0)}>
        <Tx x={TCX(8)} y={TM} tex="5\cdot13" size={48} color={OK} center />
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          <path d={`M${TCX(5) + 10} ${TM + 58} Q${(TCX(5) + TCX(8)) / 2} ${TM + 100} ${TCX(8) - 10} ${TM + 58}`} stroke={VIO} strokeWidth={7} fill="none" strokeLinecap="round" strokeDasharray={600} strokeDashoffset={600 * (1 - arc)} />
        </svg>
        <Tx x={(TCX(5) + TCX(8)) / 2} y={TM + 62} tex="13-5" size={52} color={VIO} center />
        <Tx x={110} y={TM + 70} tex="(13-r)^2=13(13-2r)+r^2" size={46} />
      </H>
      <Panel rows={[{ p: '7', base: ['0', '1', '6'], t: s(2, 0.1) }, { p: '13', base: ['0', '1', '12'], bonus: ['5', '8'], t: s(2, 0.45), bonusT: s(2, 0.7), note: 'bonus' }]} />
    </>
  );
};

// ---------- sol1-nineteen ----------
const Nineteen: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const ev = { ...done(0, 1, 2, 3, 4), 5: [E(s(2, 0.55), true, [0, 1, 2])] };
  const xT = rng(13).map((k) => (k < 10 ? s(1, 0.1 + 0.07 * k) : undefined));
  return (
    <>
      <Strip sym={{ t: -30 }} />
      <Badges ev={ev} lit={{ 5: [s(0, 0.02)] }} />
      <Table colT={rng(13).map(() => -30)} label="\div19" xT={xT} dimFrom={10} dimT={s(0, 0.6)} out={s(2, 0)} />
      <H t={s(0, 0.12)} out={s(2, 0)}>
        <Tx x={110} y={TM + 70} tex="(19-r)^2=19(19-2r)+r^2" size={46} />
      </H>
      <H t={s(0, 0.5)} out={s(2, 0)}>
        <Tag x={1480} y={TM} t={0} size={46} color={VIO}>
          r = 10…18
        </Tag>
        <Tag x={1480} y={TM + 52} t={0} size={46} color={VIO}>
          mirrors 9…1
        </Tag>
        <Tx x={900} y={TM + 70} tex="10\leftrightarrow9,\ 18\leftrightarrow1" size={46} color={VIO} />
      </H>
      <Panel rows={[{ p: '7', base: ['0', '1', '6'], t: s(2, 0.05) }, { p: '13', base: ['0', '1', '12'], bonus: ['5', '8'], t: s(2, 0.1), note: 'bonus' }, { p: '19', base: ['0', '1', '18'], t: s(2, 0.45) }]} />
    </>
  );
};

// ---------- sol1-search ----------
const ALLROWS: PRow[] = [
  { p: '7', base: ['0', '1', '6'], t: -30 },
  { p: '13', base: ['0', '1', '12'], bonus: ['5', '8'], t: -30, note: '' },
  { p: '19', base: ['0', '1', '18'], t: -30 },
];
const SChip: React.FC<{ x: number; y: number; v: number; t: number; st?: [number, 'ok' | 'bad'][] }> = ({ x, y, v, t, st = [] }) => {
  const f = useCurrentFrame();
  const q = ease(f, t, 10);
  const cur = st.filter((e) => f >= e[0]).pop();
  const k = cur ? cur[1] : undefined;
  if (q <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 150, height: 104, boxSizing: 'border-box', opacity: q, background: k === 'ok' ? 'rgba(33,196,93,0.25)' : k === 'bad' ? 'rgba(239,67,67,0.1)' : '#eceef4', border: `6px solid ${k === 'ok' ? OK : k === 'bad' ? RED : GREY}`, borderRadius: 24, fontSize: 70, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: SHADOW }}>{v}</div>
  );
};
const Note: React.FC<{ x: number; y: number; t: number; ok?: boolean; children: React.ReactNode }> = ({ x, y, t, ok, children }) => {
  const f = useCurrentFrame();
  const q = ease(f, t, 10);
  if (q <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x - 15, top: y, width: 180, textAlign: 'center', opacity: q, fontSize: 48, fontWeight: 900, color: ok ? OK : RED, whiteSpace: 'nowrap' }}>{children}</div>
  );
};
const Search: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const g1 = [100, 270, 440];
  const g2 = [700, 870, 1040];
  const g3 = [1240, 1425, 1610];
  const Y = 170;
  const rem7 = [4, 5, 6, 2, 3, 4];
  const all = [...g1, ...g2];
  const vals = [18, 19, 20, 37, 38, 39];
  return (
    <>
      <Tx x={110} y={620} tex="n=19k-1,\ \ 19k,\ \ 19k+1" size={56} color={VIO} />
      {vals.map((v, i) => (
        <SChip key={v} x={all[i]} y={Y} v={v} t={s(1, 0.15 + 0.09 * i)} st={[[s(2, 0.55 + 0.05 * i), v === 20 ? 'ok' : 'bad'], ...(v === 20 ? ([[s(3, 0.15), 'bad']] as [number, 'ok' | 'bad'][]) : [])]} />
      ))}
      <Tag x={270} y={290} t={s(1, 0.5)} size={48} color={C.muted} center>
        19−1, 19, 19+1
      </Tag>
      <Tag x={870} y={290} t={s(1, 0.7)} size={48} color={C.muted} center>
        38−1, 38, 38+1
      </Tag>
      {vals.map((v, i) => (
        <Note key={v} x={all[i]} y={350} t={s(2, 0.12 + 0.1 * i)} ok={v === 20}>
          ÷7: {rem7[i]}
        </Note>
      ))}
      <H t={s(3, 0.1)}>
        <Tx x={520} y={430} tex="20=13+7" size={56} color={RED} center />
        <Tag x={520} y={500} t={0} size={48} color={RED} center>
          ÷13: 7 ✗
        </Tag>
      </H>
      {[56, 57, 58].map((v, i) => (
        <SChip key={v} x={g3[i]} y={Y} v={v} t={s(3, 0.62 + 0.08 * i)} st={v === 56 ? [[s(4, 0.3), 'bad']] : v === 57 ? [[s(4, 0.97), 'ok']] : []} />
      ))}
      <Note x={g3[0]} y={290} t={s(4, 0.08)} ok>÷7: 0</Note>
      <Note x={g3[0]} y={350} t={s(4, 0.28)}>÷13: 4</Note>
      <Note x={g3[1]} y={290} t={s(4, 0.5)} ok>÷7: 1</Note>
      <Note x={g3[1]} y={350} t={s(4, 0.72)} ok>÷13: 5</Note>
      <Note x={g3[1]} y={410} t={s(4, 0.88)} ok>÷19: 0</Note>
      <MkAt x={g3[0] + 130} y={Y - 22} ok={false} t={s(4, 0.3)} size={44} />
      <MkAt x={g3[1] + 130} y={Y - 22} ok t={s(4, 0.97)} size={44} />
      <Panel x={1260} y={600} size={50} rows={ALLROWS.map((r, i) => ({ ...r, t: -30, flash: i === 1 ? s(4, 0.74) : undefined, note: i === 1 ? '' : undefined }))} />
    </>
  );
};

// ---------- sol1-answer ----------
const Answer1: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const ev = Object.fromEntries(PR.map((_, i) => [i, [E(s(0, 0.1 + 0.07 * i), true)]])) as Record<number, Ev[]>;
  return (
    <>
      <Badges y={300} ev={ev} />
      <Chip x={960} y={470} t={s(0, 0.88)} size={130} center>
        57 · B
      </Chip>
      <ChoiceRow x={choiceX(60)} y={720} size={60} hi={1} hiT={s(0, 0.88)} />
      <Chime at={at(scene, 0, 0.97)} />
    </>
  );
};

// ---------- sol2 ----------
const N20: Fill = { t: -30, items: [{ n: '19', f: '\\text{prime}' }, { n: '20', f: '2^2\\cdot5' }, { n: '21', f: '3\\cdot7' }, { n: '401', f: '\\text{prime}' }] };
const Sol2: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const n20: Fill = { ...N20, t: s(1, 0.1), out: s(3, 0) };
  const n57: Fill = {
    t: s(3, 0.1),
    out: s(6, 0),
    items: [
      { n: '56', f: '7\\cdot8', ft: s(4, 0.1) },
      { n: '57', f: '3\\cdot19', ft: s(4, 0.4) },
      { n: '58', f: '2\\cdot29', ft: s(4, 0.75) },
      { n: '3250', f: '13\\cdot250', ft: s(5, 0.2) },
    ],
  };
  const ev = {
    0: [E(s(2, 0.2), true, [1]), E(s(3, 0), null), E(s(4, 0.85), true, [2])],
    1: [E(s(2, 0.3), true, [2]), E(s(3, 0), null), E(s(4, 0.5), true, [1])],
    2: [E(s(2, 0.4), true, [1]), E(s(3, 0), null), E(s(5, 0.5), true, [3])],
    3: [E(s(2, 0.3), true, [2]), E(s(3, 0), null), E(s(4, 0.2), true, [0])],
    4: [E(s(2, 0.55), false), E(s(3, 0), null), E(s(5, 0.3), true, [3])],
    5: [E(s(2, 0.45), true, [0]), E(s(3, 0), null), E(s(4, 0.55), true, [1])],
  } as Record<number, Ev[]>;
  const ar = ease(f, s(0, 0.4), 14);
  return (
    <>
      <ChoiceRow x={choiceX(56)} y={120} size={56} hi={1} hiT={s(5, 0.85)} cross={0} crossT={s(2, 0.8)} />
      <H t={s(0, 0.35)} out={s(1, 0)}>
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={400}>
          <path d={`M${choiceX(56) + 117} ${250 - 40 * ar} V270 M${choiceX(56) + 95} 248 L${choiceX(56) + 117} 274 L${choiceX(56) + 139} 248`} stroke={VIO} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <Tag x={choiceX(56) + 290} y={228} t={0} size={52} color={VIO}>
          smallest first
        </Tag>
      </H>
      <H t={s(1, 0.05)} out={s(3, 0)}>
        <Tag x={960} y={226} t={0} size={52} center>
          n = 20
        </Tag>
      </H>
      <H t={s(3, 0.05)}>
        <Tag x={960} y={226} t={0} size={52} center>
          n = 57
        </Tag>
      </H>
      <Strip boxT={[s(1, 0.05), s(1, 0.08), s(1, 0.11), s(1, 0.14)]} sym={{ t: -30, out: s(1, 0.1) }} fills={[n20, n57]} out={s(6, 0)} />
      <Badges ev={ev} appear={s(1, 0.4)} out={s(6, 0)} />
      <H t={s(2, 0.58)} out={s(3, 0)}>
        <Tx x={960} y={640} tex="401=13\cdot30+11" size={72} color={RED} center />
      </H>
      <H t={s(5, 0.2)} out={s(6, 0)}>
        <Tx x={960} y={640} tex="250=2\cdot5^3" size={72} center />
      </H>
      <Chip x={960} y={740} t={s(5, 0.85)} out={s(6, 0)} size={84} center>
        57 ✓
      </Chip>
      <Chip x={500} y={330} t={s(6, 0.1)} size={64} color={GRN} center>
        Solution 1: 57
      </Chip>
      <Chip x={1380} y={330} t={s(6, 0.25)} size={64} color={VIO} center>
        Solution 2: 57
      </Chip>
      <Card x={310} y={480} w={1300} size={54} border={C.line} t={s(6, 0.5)} center>
        choices given → test them
        <br />
        no choices → Solution 1
      </Card>
    </>
  );
};

// ---------- traps ----------
const MB: React.FC<{ y: number; bad?: number[]; t: number; out?: number }> = ({ y, bad = [], t, out }) => {
  const f = useCurrentFrame();
  const o = ease(f, t, 12) * (out === undefined ? 1 : fadeTo(f, out, 0, 10));
  return (
    <div style={{ opacity: o }}>
      {PR.map((p, i) => {
        const b = bad.includes(i);
        const cx = 960 + (i - 2.5) * 170;
        return (
          <div key={p}>
            <div style={{ position: 'absolute', left: cx - 48, top: y, width: 96, height: 96, borderRadius: '50%', background: b ? RED : OK, color: '#fff', fontSize: 54, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: SHADOW }}>{p}</div>
            <div style={{ position: 'absolute', left: cx + 22, top: y - 20 }}>
              <Mk ok={!b} size={44} />
            </div>
          </div>
        );
      })}
    </div>
  );
};
const THead: React.FC<{ letter: string; v: string; t: number; out: number }> = ({ letter, v, t, out }) => (
  <H t={t} out={out}>
    <div style={{ position: 'absolute', left: 960, top: 100, transform: 'translateX(-50%)', background: C.card, border: `7px solid ${RED}`, borderRadius: 28, padding: '8px 54px', fontSize: 76, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: SHADOW }}>
      Choice {letter}: <span style={{ color: RED }}>{v}</span>
    </div>
  </H>
);
const Traps: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const LX = (v: number) => 200 + (v * 1520) / 220;
  const pts: [number, string, string][] = [
    [20, RED, '20'],
    [57, OK, '57'],
    [77, AMB, '77'],
    [190, AMB, '190'],
    [209, AMB, '209'],
  ];
  return (
    <>
      {/* A */}
      <THead letter="A" v="20" t={0.05} out={s(1, 0)} />
      <MB y={290} bad={[4]} t={s(0, 0.2)} out={s(1, 0)} />
      <H t={s(0, 0.45)} out={s(1, 0)}>
        <Tx x={960} y={440} tex="401=13\cdot30+11" size={68} center />
        <Tag x={960} y={540} t={0} size={64} color={RED} center>
          forgot 13
        </Tag>
      </H>
      {/* C */}
      <THead letter="C" v="77" t={s(1, 0.05)} out={s(3, 0)} />
      <MB y={290} t={s(1, 0.2)} out={s(3, 0)} />
      <H t={s(1, 0.4)} out={s(3, 0)}>
        <Tx x={960} y={430} tex="76=4\cdot19,\ \ 77=7\cdot11,\ \ 78=6\cdot13" size={56} center />
        <Tag x={960} y={510} t={0} size={60} color={AMB} center>
          works, but 77 &gt; 57
        </Tag>
      </H>
      <H t={s(2, 0.05)} out={s(3, 0)}>
        <Panel x={430} y={610} size={56} rows={[{ p: '13', base: ['0', '1', '12'], bonus: ['5', '8'], t: -30, bonusT: -30, strike: s(2, 0.3) }]} />
        <Tx x={430} y={700} tex="77:\ 12\text{ from }13,\ 0\text{ from }7,\ 1\text{ from }19" size={52} />
        <Tag x={1180} y={620} t={s(2, 0.55)} size={56} color={VIO}>
          first fit: 77
        </Tag>
      </H>
      {/* D */}
      <THead letter="D" v="190" t={s(3, 0.05)} out={s(5, 0)} />
      <MB y={290} t={s(3, 0.2)} out={s(5, 0)} />
      <Tag x={960} y={440} t={s(3, 0.5)} out={s(5, 0)} size={60} color={AMB} center>
        works, but 190 &gt; 57
      </Tag>
      <H t={s(4, 0.1)} out={s(5, 0)}>
        <div style={{ position: 'absolute', left: 360, top: 530, width: 600, height: 100, boxSizing: 'border-box', border: `6px dashed ${RED}`, borderRadius: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 22, fontSize: 56, fontWeight: 900 }}>5: 0, 1, 4</div>
        <Tx x={1230} y={546} tex="57=11\cdot5+2" size={56} center color={RED} />
        <MkAt x={1450} y={548} ok={false} t={s(4, 0.45)} size={52} />
        <Tag x={960} y={680} t={s(4, 0.7)} size={64} color={OK} center>
          5 was free
        </Tag>
      </H>
      {/* E */}
      <THead letter="E" v="209" t={s(5, 0.05)} out={s(6, 0)} />
      <MB y={290} t={s(5, 0.2)} out={s(6, 0)} />
      <H t={s(5, 0.4)} out={s(6, 0)}>
        <Tx x={960} y={430} tex="209=11\cdot19" size={64} center />
        <Tag x={960} y={520} t={0} size={52} color={RED} center>
          both slips: no 5, 8 and an extra rule on 5
        </Tag>
      </H>
      {/* number line */}
      <H t={s(6, 0.05)}>
        <div style={{ position: 'absolute', left: 200, top: 396, width: 1520, height: 8, background: C.line, borderRadius: 4 }} />
        <div style={{ position: 'absolute', left: LX(77), top: 392, width: LX(220) - LX(77), height: 16, background: 'rgba(245,159,10,0.4)', borderRadius: 8 }} />
        {pts.map(([v, col, lab]) => (
          <div key={v} style={{ opacity: ease(f, s(6, 0.15 + (v === 57 ? 0.5 : v === 20 ? 0.1 : 0.3)), 10) }}>
            <div style={{ position: 'absolute', left: LX(v) - (v === 57 ? 26 : 20), top: 400 - (v === 57 ? 26 : 20), width: v === 57 ? 52 : 40, height: v === 57 ? 52 : 40, borderRadius: '50%', background: col }} />
            <div style={{ position: 'absolute', left: LX(v) - 70, top: 440, width: 140, textAlign: 'center', fontSize: 56, fontWeight: 900, color: col }}>{lab}</div>
          </div>
        ))}
        <Tag x={LX(20)} y={520} t={s(6, 0.2)} size={48} color={RED} center>
          fails
        </Tag>
        <Tag x={(LX(77) + LX(220)) / 2} y={520} t={s(6, 0.4)} size={52} color={AMB} center>
          works, too big
        </Tag>
        <Tag x={LX(57)} y={250} t={s(6, 0.7)} size={72} color={OK} center>
          SMALLEST
        </Tag>
        <svg style={{ position: 'absolute', left: LX(57) - 20, top: 330 }} width={40} height={50} viewBox="0 0 40 50" opacity={ease(f, s(6, 0.7), 10)}>
          <path d="M20 4 V40 M6 26 L20 44 L34 26" stroke={OK} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </H>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <H t={s(0, 0.1)}>
        <div style={{ position: 'absolute', left: 160, top: 130, width: 1600, boxSizing: 'border-box', background: C.card, border: `6px solid ${VIO}`, borderRadius: 28, padding: '20px 34px', fontSize: 54, fontWeight: 800, lineHeight: 1.5, boxShadow: SHADOW, textAlign: 'center' }}>
          Smallest <i>n</i> &gt; 1 such that{' '}
          <Tex tex="n^5-n" size={64} /> is divisible by <Tex tex="7410" size={64} />?
        </div>
      </H>
      <H t={s(1, 0.1)}>
        <Tx x={960} y={330} tex="7410=2\times3\times5\times13\times19" size={76} center />
      </H>
      <Badges y={500} appear={PR.map((_, i) => s(1, 0.4 + 0.07 * i))} dead={[3]} deadT={s(1, 0.8)} />
    </>
  );
};

// ---------- variant-answer ----------
const VAnswer: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const fl = pulse(f, s(1, 0.15), 30);
  const ev = {
    0: [E(s(0, 0.3), true)],
    1: [E(s(0, 0.4), true)],
    2: [E(s(0, 0.5), true)],
    4: [E(s(2, 0.6), true, [3])],
    5: [E(s(2, 0.45), true, [2])],
  } as Record<number, Ev[]>;
  const ev2 = {
    ...ev,
    0: [E(s(0, 0.3), true), E(s(2, 0.3), true, [1])],
    1: [E(s(0, 0.4), true), E(s(2, 0.4), true, [1])],
    2: [E(s(0, 0.5), true), E(s(2, 0.5), true, [3])],
  } as Record<number, Ev[]>;
  const fillV: Fill = { t: s(2, 0.05), items: [{ n: '17', f: '\\text{prime}' }, { n: '18', f: '2\\cdot3^2' }, { n: '19', f: '\\text{prime}' }, { n: '325', f: '25\\cdot13', ft: s(2, 0.55) }] };
  const g = ease(f, s(1, 0.5), 10);
  return (
    <>
      <H t={s(0, 0.05)} out={s(2, 0)}>
        <Tag x={960} y={110} t={0} size={52} color={C.muted} center>
          19’s list: 19 − 1, 19, 19 + 1, …
        </Tag>
      </H>
      <H t={s(0, 0.55)} out={s(2, 0)}>
        <div style={{ position: 'absolute', left: 960 - 75, top: 190, width: 150, height: 104, boxSizing: 'border-box', background: g > 0 ? 'rgba(33,196,93,0.25)' : '#eceef4', border: `6px solid ${g > 0 ? OK : GREY}`, borderRadius: 24, fontSize: 70, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: SHADOW }}>18</div>
        <Tx x={960} y={320} tex="18=19-1" size={64} center />
      </H>
      <H t={s(1, 0.1)} out={s(2, 0)}>
        <div style={{ position: 'absolute', left: 960, top: 630, transform: `translateX(-50%) scale(${1 + 0.1 * fl})`, background: 'rgba(123,97,255,0.14)', border: `5px solid ${VIO}`, borderRadius: 24, padding: '4px 36px', whiteSpace: 'nowrap' }}>
          <Tex tex="18=13+5" size={80} color={VIO} />
        </div>
        <Tag x={960} y={775} t={s(1, 0.3)} size={54} color={VIO} center>
          bonus remainder
        </Tag>
      </H>
      <Strip boxT={[s(2, 0.03), s(2, 0.03), s(2, 0.03), s(2, 0.03)]} sym={null} fills={[fillV]} />
      <Badges y={500} ev={ev2} lit={{ 4: [s(1, 0.1), s(2, 0)] }} dead={[3]} deadT={-30} />
      <Tag x={594} y={576} t={s(0, 0.6)} size={48} color={OK} center>
        free
      </Tag>
      <Chip x={700} y={650} t={s(3, 0.55)} size={110} center>
        18
      </Chip>
      <Tag x={1180} y={676} t={s(3, 0.78)} size={52} color={C.muted}>
        without 5, 8: 38
      </Tag>
      <Chime at={s(3, 0.58)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const out = s(2, 0);
  return (
    <>
      <Card x={160} y={140} w={1600} size={60} border={GRN} t={s(0, 0.15)} out={out} center>
        factor into primes
        <br />→ find each prime’s remainder list
      </Card>
      <Card x={160} y={440} w={1600} size={56} border={VIO} t={s(1, 0.12)} out={out} center>
        watch for bonus remainders (13: 5 and 8)
      </Card>
      <Card x={160} y={600} w={1600} size={56} border={OK} t={s(1, 0.55)} out={out} center>
        walk the most spread-out list
      </Card>
      <SignOff start={at(scene, 2, 0.1)} text="Now go try the variant again without me!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-factor': Factor,
  'sol1-free': Free,
  'sol1-seven': Seven,
  'sol1-thirteen': Thirteen,
  'sol1-nineteen': Nineteen,
  'sol1-search': Search,
  'sol1-answer': Answer1,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the four-piece strip over six prime badges (13 is the "?"). No 57, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Think', <span key="a">It&apos;s <span style={{ color: RED }}>77</span>?</span>]}>
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 28, whiteSpace: 'nowrap' }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'auto auto', gap: 14 }}>
        {SYM.map((t) => (
          <div key={t} style={{ minWidth: 250, boxSizing: 'border-box', border: `8px solid ${GRN}`, background: C.card, borderRadius: 26, padding: '12px 26px', display: 'flex', justifyContent: 'center', boxShadow: '0 8px 30px rgba(30,40,80,0.1)' }}>
            <Tex tex={`(${t})`.replace("(n)", "n")} size={68} />
          </div>
        ))}
      </div>
      <div style={{ display: 'flex', gap: 12 }}>
        {PR.map((p) => (
          <div key={p} style={{ position: 'relative', width: 84, height: 84, boxSizing: 'border-box', borderRadius: '50%', background: p === 13 ? VIO : '#fff', border: `7px solid ${p === 13 ? VIO : GREY}`, color: p === 13 ? '#fff' : '#8a91a0', fontSize: 44, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            {p}
            {p === 13 && <div style={{ position: 'absolute', top: -34, right: -14, background: AMB, color: '#fff', borderRadius: '50%', width: 46, height: 46, fontSize: 36, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>?</div>}
          </div>
        ))}
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
