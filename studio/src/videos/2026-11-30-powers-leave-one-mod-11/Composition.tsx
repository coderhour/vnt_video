import { staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-11-30-powers-leave-one-mod-11';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const TEAL = '#0ea5b7';
const RED = C.red;
const GC: Record<number, string> = { 1: C.primary, 2: C.amber, 5: C.violet, 10: TEAL };
const GC7: Record<number, string> = { 1: C.primary, 2: C.amber, 3: TEAL, 6: C.violet };

// ---------- the maths (same as verify.py) ----------
const powTable = (m: number, n: number, nb: number) => range(n).map((i) => range(nb).map((j) => Math.pow(i + 1, j + 1) % m)); // exact for these sizes
const firstOne = (row: number[]) => row.indexOf(1) + 1;
const T11 = (() => {
  // r^b mod 11 with modular multiplication, so no big numbers
  return range(10).map((i) => {
    let v = 1;
    return range(10).map(() => ((v = (v * (i + 1)) % 11), v));
  });
})();
const F11 = T11.map(firstOne); // 1,10,5,5,5,10,10,10,5,2
const T7 = powTable(7, 6, 6);
const F7 = T7.map(firstOne); // 1,3,6,3,6,2

// ---------- small helpers ----------
const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));
const bump = (f: number, a: number, len = 18) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - a) / len)));

const Card: React.FC<{ x: number; y: number; w: number; h?: number; border?: string; bg?: string; style?: React.CSSProperties; children?: React.ReactNode }> = ({ x, y, w, h, border = C.line, bg = C.card, style, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: bg, borderRadius: 28, border: `5px solid ${border}`, boxShadow: '0 8px 28px rgba(30,40,80,0.08)', ...style }}>{children}</div>
);

const Tx: React.FC<{ x: number; y: number; tex: string; size?: number; color?: string; style?: React.CSSProperties; center?: number }> = ({ x, y, tex, size = 56, color = C.ink, style, center }) => (
  <div style={{ position: 'absolute', left: center === undefined ? x : x - center / 2, width: center, top: y, whiteSpace: 'nowrap', textAlign: center === undefined ? 'left' : 'center', ...style }}>
    <Tex tex={tex} size={size} color={color} />
  </div>
);

const Lab: React.FC<{ x: number; y: number; w?: number; size?: number; color?: string; weight?: number; align?: 'left' | 'center'; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, w = 800, size = 44, color = C.ink, weight = 800, align = 'left', style, children }) => (
  <div style={{ position: 'absolute', left: align === 'center' ? x - w / 2 : x, top: y, width: w, fontSize: size, fontWeight: weight, color, textAlign: align, lineHeight: 1.25, ...style }}>{children}</div>
);

const Pill: React.FC<{ x: number; y: number; color: string; w?: number; size?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, color, w, size = 38, style, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: color, color: '#fff', borderRadius: 999, padding: '8px 26px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', textAlign: 'center', lineHeight: 1.2, ...style }}>{children}</div>
);

/** Content for line i of a scene fades in at its start and out when line i+1 begins (the last item stays). */
const Swap: React.FC<{ scene: Scene; items: React.ReactNode[]; keepLast?: boolean }> = ({ scene, items, keepLast = true }) => {
  const f = useCurrentFrame();
  return (
    <>
      {items.map((n, i) => {
        if (n === null || n === undefined) return null;
        const s = at(scene, i, 0.03);
        const out = i < items.length - 1 || !keepLast ? 1 - ease(f, at(scene, i + 1, 0) - 6, 6) : 1;
        return <div key={i} style={{ ...fadeUp(f, s), opacity: ease(f, s, 14) * out }}>{n}</div>;
      })}
    </>
  );
};

// ---------- the power table (SVG) ----------
type TableProps = {
  f: number;
  vals: number[][];
  first: number[];
  gc: Record<number, string>;
  x0: number;
  y0: number;
  cw: number;
  ch: number;
  fs: number;
  rv?: (r: number, b: number) => number; // frame the cell appears (default: always visible)
  fpAt?: (r: number) => number; // frame the "first power" cell appears (default: never)
  rowAt?: (r: number) => number; // frame the row chip gets its group colour (default: never)
  dim?: (r: number) => number; // 0..1
  tint?: (r: number) => number; // 0..1 group tint
  cols?: { b: number; at: number; to?: number; color: string; count?: number }[];
  rings?: { r: number; b: number; at: number; color: string }[];
  showFp?: boolean;
};
const HH = 60; // header height

const PTable: React.FC<TableProps> = ({ f, vals, first, gc, x0, y0, cw, ch, fs, rv = () => -9999, fpAt = () => 1e9, rowAt = () => 1e9, dim = () => 0, tint = () => 0, cols = [], rings = [], showFp = true }) => {
  const n = vals.length;
  const nb = vals[0].length;
  const lw = 60;
  const cx = (b: number) => x0 + lw + (b - 1) * cw;
  const cy = (r: number) => y0 + HH + (r - 1) * ch;
  const fpx = x0 + lw + nb * cw + 14;
  const fpw = 84;
  return (
    <g fontFamily={NUNITO}>
      <text x={x0 + lw / 2} y={y0 + HH / 2} fontSize={26} fontWeight={800} fill={C.muted} textAnchor="middle" dominantBaseline="central">r \ b</text>
      {range(nb).map((j) => (
        <text key={j} x={cx(j + 1) + cw / 2} y={y0 + HH / 2} fontSize={34} fontWeight={800} fill={C.muted} textAnchor="middle" dominantBaseline="central">{j + 1}</text>
      ))}
      {showFp && (
        <g>
          <text x={fpx + fpw / 2} y={y0 + HH / 2 - 14} fontSize={26} fontWeight={800} fill={C.muted} textAnchor="middle" dominantBaseline="central">first</text>
          <text x={fpx + fpw / 2} y={y0 + HH / 2 + 14} fontSize={26} fontWeight={800} fill={C.muted} textAnchor="middle" dominantBaseline="central">power</text>
        </g>
      )}
      {cols.map((c, i) => {
        const o = win(f, c.at, c.to);
        if (o <= 0) return null;
        return <rect key={i} x={cx(c.b) - 2} y={y0 + HH - 4} width={cw + 4} height={n * ch + 8} rx={12} fill={c.color} fillOpacity={0.18 * o} stroke={c.color} strokeWidth={6} strokeOpacity={o} />;
      })}
      {range(n).map((i) => {
        const r = i + 1;
        const op = 1 - 0.72 * dim(r);
        const g = gc[first[i]];
        const ra = rowAt(r);
        const chipC = f >= ra ? g : C.muted;
        const t = tint(r);
        return (
          <g key={r} opacity={op}>
            {t > 0 && <rect x={x0 + 4} y={cy(r) + 2} width={lw + nb * cw - 4} height={ch - 4} rx={10} fill={g} fillOpacity={0.2 * t} />}
            <rect x={x0 + 4} y={cy(r) + 4} width={lw - 8} height={ch - 8} rx={12} fill={chipC} />
            <text x={x0 + lw / 2} y={cy(r) + ch / 2 + 2} fontSize={r === 10 ? 34 : 38} fontWeight={900} fill="#fff" textAnchor="middle" dominantBaseline="central">{r}</text>
            {range(nb).map((j) => {
              const b = j + 1;
              const v = vals[i][j];
              const t0 = rv(r, b);
              const s = t0 < -1000 ? 1 : pop(f, t0, 30);
              const vis = t0 < -1000 ? 1 : ease(f, t0, 6);
              const one = v === 1;
              const px = cx(b) + cw / 2;
              const py = cy(r) + ch / 2;
              return (
                <g key={b}>
                  <rect x={cx(b) + 3} y={cy(r) + 3} width={cw - 6} height={ch - 6} rx={10} fill={C.card} stroke={C.line} strokeWidth={2} />
                  {vis > 0 && (
                    <g transform={`translate(${px} ${py}) scale(${0.55 + 0.45 * Math.min(s, 1.15)})`} opacity={vis}>
                      {one && <rect x={-cw / 2 + 3} y={-ch / 2 + 3} width={cw - 6} height={ch - 6} rx={10} fill={C.green} />}
                      <text x={0} y={3} fontSize={fs} fontWeight={800} fill={one ? '#fff' : C.ink} textAnchor="middle" dominantBaseline="central">{v}</text>
                    </g>
                  )}
                </g>
              );
            })}
            {showFp && f >= fpAt(r) && (
              <g transform={`translate(${fpx + fpw / 2} ${cy(r) + ch / 2}) scale(${Math.min(1.1, pop(f, fpAt(r), 30))})`}>
                <rect x={-fpw / 2 + 6} y={-ch / 2 + 4} width={fpw - 12} height={ch - 8} rx={12} fill={g} />
                <text x={0} y={3} fontSize={40} fontWeight={900} fill="#fff" textAnchor="middle" dominantBaseline="central">{first[i]}</text>
              </g>
            )}
          </g>
        );
      })}
      {cols.map((c, i) => {
        if (c.count === undefined) return null;
        const o = ease(f, c.at + 6, 10) * (c.to === undefined ? 1 : 1 - ease(f, c.to, 8));
        return (
          <g key={`n${i}`} opacity={o}>
            <text x={cx(c.b) + cw / 2} y={cy(n) + ch + 36} fontSize={46} fontWeight={900} fill={c.color} textAnchor="middle" dominantBaseline="central">{c.count}</text>
          </g>
        );
      })}
      {rings.map((rg, i) => {
        const o = ease(f, rg.at, 8);
        if (o <= 0) return null;
        const sc = 1 + 0.12 * (1 - o);
        return <rect key={`r${i}`} x={cx(rg.b) - 2} y={cy(rg.r) - 2} width={cw + 4} height={ch + 4} rx={14} fill="none" stroke={rg.color} strokeWidth={7} opacity={o} transform={`translate(${cx(rg.b) + cw / 2} ${cy(rg.r) + ch / 2}) scale(${sc}) translate(${-(cx(rg.b) + cw / 2)} ${-(cy(rg.r) + ch / 2)})`} />;
      })}
    </g>
  );
};

const T11P = { vals: T11, first: F11, gc: GC, x0: 80, y0: 140, cw: 62, ch: 60, fs: 48 };
/** The mod-11 table with everything visible. */
const Table11: React.FC<Partial<TableProps>> = (p) => {
  const f = useCurrentFrame();
  return (
    <Stage>
      <PTable f={f} {...T11P} fpAt={() => -9999} rowAt={() => -9999} {...p} />
    </Stage>
  );
};

// ---------- question card ----------
const QTex = 'a,b \\in \\{1,2,\\dots,100\\}';
const QuestionCard: React.FC<{ x: number; y: number; w: number; o?: number; style?: React.CSSProperties }> = ({ x, y, w, o = 1, style }) => (
  <Card x={x} y={y} w={w} border={C.primary} style={{ padding: '26px 36px', opacity: o, ...style }}>
    <div style={{ fontSize: 46, fontWeight: 700, lineHeight: 1.5, color: C.ink }}>
      For how many ordered pairs <Tex tex="(a, b)" size={50} />, each from 1 to 100, is <Tex tex="a^b - 1" size={50} /> divisible by 11?
    </div>
  </Card>
);
const CHOICES = ['2170', '2430', '2530', '2890', '3250'];
const ChoiceRow: React.FC<{ x: number; y: number; o?: number; active?: (i: number) => number }> = ({ x, y, o = 1, active = () => 0 }) => (
  <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18, opacity: o }}>
    {CHOICES.map((c, i) => {
      const a = active(i);
      return (
        <div key={i} style={{ background: a > 0.05 ? C.violetSoft : C.card, border: `4px solid ${a > 0.05 ? C.violet : 'transparent'}`, borderRadius: 18, padding: '10px 24px', fontSize: 52, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', transform: `scale(${1 + 0.14 * a})` }}>
          <span style={{ color: C.muted, fontSize: 36, marginRight: 12 }}>{'ABCDE'[i]}</span>
          {c}
        </div>
      );
    })}
  </div>
);

// ============================================================ intro
const FR = 11;
const CAND = 34; // 33 dealt (3 each) + 1 left
const FRIEND_C: [number, number] = [620, 470];
const friendPos = (k: number): [number, number] => {
  const a = ((-90 + (360 / FR) * k) * Math.PI) / 180;
  return [FRIEND_C[0] + 300 * Math.cos(a), FRIEND_C[1] + 300 * Math.sin(a)];
};
const SLOTS: [number, number][] = [[-16, -12], [16, -12], [0, 16]];
const pilePos = (i: number): [number, number] => {
  if (i === CAND - 1) return FRIEND_C;
  const a = i * 2.4;
  const r = 12 + 9 * Math.sqrt(i);
  return [FRIEND_C[0] + r * Math.cos(a), FRIEND_C[1] + r * Math.sin(a)];
};
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const d0 = at(scene, 0, 0.45);
  const d1 = at(scene, 1, 0.9);
  const step = (d1 - d0) / (CAND - 1);
  const glow = ease(f, d1 - 4, 12);
  const pulse = 0.5 + 0.5 * Math.sin(f / 5);
  return (
    <>
      <Stage>
        {range(FR).map((k) => {
          const [x, y] = friendPos(k);
          return <circle key={k} cx={x} cy={y} r={54} fill={C.card} stroke={C.primary} strokeWidth={5} opacity={ease(f, 4 + k * 2, 10)} />;
        })}
        {range(CAND).map((i) => {
          const p0 = pilePos(i);
          const dealt = i < CAND - 1;
          const k = i % FR;
          const round = Math.floor(i / FR);
          const [fx, fy] = friendPos(k);
          const sl = SLOTS[Math.min(round, 2)];
          const dest: [number, number] = [fx + sl[0], fy + sl[1]];
          const t = dealt ? ease(f, d0 + i * step, 12) : 0;
          const x = p0[0] + (dest[0] - p0[0]) * t;
          const y = p0[1] + (dest[1] - p0[1]) * t;
          const last = !dealt;
          return (
            <g key={i}>
              {last && glow > 0 && <circle cx={x} cy={y} r={30 + 14 * pulse} fill={C.amber} opacity={0.35 * glow} />}
              <circle cx={x} cy={y} r={last ? 15 : 12} fill={last ? C.amber : '#ff8fb1'} stroke="#fff" strokeWidth={3} opacity={ease(f, 8, 12)} />
            </g>
          );
        })}
      </Stage>
      <Tx x={FRIEND_C[0]} y={FRIEND_C[1] + 92} tex="a^b" size={64} center={200} style={{ opacity: 1 - ease(f, d0 + 24 * step, 14) }} />
      <Lab x={FRIEND_C[0]} y={FRIEND_C[1] + 78} w={420} size={48} color={C.amber} align="center" weight={900} style={{ opacity: glow, textShadow: '0 0 12px #fff' }}>1 left over!</Lab>
      <Lab x={1260} y={190} w={600} size={52} weight={800} style={fadeUp(f, 10)}>11 friends, <Tex tex="a^b" size={56} /> candies</Lab>
      <Tx x={1260} y={330} tex="a^b \div 11" size={78} style={fadeUp(f, 24)} />
      <Lab x={1260} y={480} w={600} size={80} color={C.green} weight={900} style={{ opacity: glow }}>remainder 1</Lab>
    </>
  );
};

// ============================================================ question
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const offs = [0.1, 0.3, 0.5, 0.68, 0.85];
  return (
    <>
      <Lab x={960} y={130} w={1700} size={46} color={C.muted} align="center" style={fadeUp(f, 4)}>AMC 10-style question</Lab>
      <QuestionCard x={110} y={210} w={1700} o={ease(f, at(scene, 0, 0), 16)} />
      <ChoiceRow x={150} y={560} o={ease(f, at(scene, 1, 0), 10)} active={(i) => bump(f, at(scene, 1, offs[i]), 30)} />
      <Lab x={150} y={700} w={1500} size={40} color={C.muted} weight={700} style={{ opacity: ease(f, at(scene, 2, 0), 10) }}>(a and b are whole numbers)</Lab>
    </>
  );
};

// ============================================================ asked
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const gx = 1320;
  const gy = 250;
  const gs = 440;
  const p1 = ease(f, at(scene, 1, 0.05), 16);
  return (
    <>
      <Card x={100} y={170} w={1100} h={170} border={C.primary} style={{ opacity: ease(f, 4, 14), padding: '26px 34px' }}>
        <div style={{ fontSize: 50, fontWeight: 800, lineHeight: 1.45 }}>
          <Tex tex="a^b" size={60} /> leaves <span style={{ color: C.green }}>remainder 1</span> when divided by 11
        </div>
      </Card>
      <Tx x={110} y={380} tex="a^b - 1 \text{ divisible by } 11" size={50} color={C.muted} style={{ opacity: ease(f, at(scene, 0, 0.5), 12) }} />
      <Tx x={110} y={620} tex="100 \times 100 = 10{,}000 \text{ pairs}" size={66} style={fadeUp(f, at(scene, 1, 0.05))} />
      <Stage>
        <g opacity={p1}>
          {range(21).map((i) => (
            <g key={i}>
              <line x1={gx + (gs / 20) * i} y1={gy} x2={gx + (gs / 20) * i} y2={gy + gs} stroke={C.violet} strokeOpacity={0.45} strokeWidth={2} />
              <line x1={gx} y1={gy + (gs / 20) * i} x2={gx + gs} y2={gy + (gs / 20) * i} stroke={C.violet} strokeOpacity={0.45} strokeWidth={2} />
            </g>
          ))}
          <rect x={gx} y={gy} width={gs} height={gs} fill={C.violet} fillOpacity={0.12} stroke={C.violet} strokeWidth={6} />
          <text x={gx + gs / 2} y={gy - 28} fontSize={44} fontWeight={900} fill={C.violet} textAnchor="middle" fontFamily={NUNITO}>100 values of b</text>
          <text x={gx - 30} y={gy + gs / 2} fontSize={44} fontWeight={900} fill={C.violet} textAnchor="middle" fontFamily={NUNITO} transform={`rotate(-90 ${gx - 30} ${gy + gs / 2})`}>100 values of a</text>
        </g>
      </Stage>
      <Lab x={gx + gs / 2} y={gy + gs + 14} w={520} size={44} color={C.red} align="center" style={{ opacity: ease(f, at(scene, 1, 0.55), 12) }}>too many to check!</Lab>
    </>
  );
};

// ============================================================ pause cards
const makePause = (variant: boolean): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      {variant ? <VariantCard o={ease(f, 4, 12)} /> : <QuestionCard x={80} y={150} w={1000} o={ease(f, 4, 12)} />}
      {!variant && <ChoiceRow x={80} y={430} o={ease(f, 10, 10)} />}
      <Countdown scene={scene} seconds={5} x={1500} y={520} tick={TICK} />
    </>
  );
};

// ============================================================ sol1-remainder
const SolRemainder: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a1 = at(scene, 1, 0.05);
  const a2 = at(scene, 2, 0.05);
  const a3 = at(scene, 3, 0.05);
  return (
    <>
      <Lab x={110} y={135} w={1500} size={54} color={C.primary} weight={900} style={fadeUp(f, 4)}>Strategy 1: a table of remainders</Lab>
      <Tx x={110} y={230} tex="13 = 2 + 11" size={66} style={fadeUp(f, a1)} />
      <Tx x={110} y={330} tex="13^2 = 169 = 15 \cdot 11 + 4" size={66} style={fadeUp(f, at(scene, 1, 0.45))} />
      <Tx x={110} y={430} tex="2^2 = 4" size={66} style={fadeUp(f, at(scene, 1, 0.7))} />
      <Pill x={1000} y={345} color={C.violet} size={42} style={{ opacity: ease(f, at(scene, 1, 0.55), 10) }}>remainder 4</Pill>
      <Pill x={1000} y={445} color={C.violet} size={42} style={{ opacity: ease(f, at(scene, 1, 0.75), 10) }}>remainder 4</Pill>
      {range(11).map((k) => {
        const zero = k === 10;
        const v = zero ? 0 : k + 1;
        const x = 150 + k * 128;
        const o = ease(f, a2 + k * 6, 8);
        return (
          <div key={k} style={{ position: 'absolute', left: x, top: 560, width: 108, height: 96, boxSizing: 'border-box', borderRadius: 22, background: zero ? '#d4d8e0' : C.primary, color: '#fff', fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: o, transform: `scale(${0.6 + 0.4 * o})` }}>
            {v}
          </div>
        );
      })}
      <Stage>
        {(() => {
          const o = ease(f, a2 + 10 * 6 + 14, 8);
          const x = 150 + 10 * 128 + 54;
          return <g opacity={o} stroke={RED} strokeWidth={12} strokeLinecap="round"><line x1={x - 36} y1={575} x2={x + 36} y2={641} /><line x1={x + 36} y1={575} x2={x - 36} y2={641} /></g>;
        })()}
      </Stage>
      <Lab x={150} y={668} w={1300} size={36} color={C.muted} weight={700} style={{ opacity: ease(f, a2 + 40, 10) }}>the remainders we need: 1 to 10</Lab>
      <Tx x={110} y={730} tex="(11k)^b = 11 \cdot (\dots)" size={60} style={fadeUp(f, a3)} />
      <Pill x={1100} y={740} color="#8a91a0" size={42} style={{ opacity: ease(f, at(scene, 3, 0.45), 10) }}>remainder 0: never works</Pill>
    </>
  );
};

// ============================================================ sol1-table
const SolTable: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l0 = scene.lines[0].from;
  // cell reveal frames
  const rv = (r: number, b: number): number => {
    if (r === 2) return b <= 4 ? at(scene, 0, 0.12 + 0.17 * (b - 1)) : at(scene, 1, 0.08 + 0.12 * (b - 5));
    if (r === 1) return at(scene, 3, 0.1 + 0.07 * (b - 1));
    if (r === 10) return at(scene, 4, 0.15 + 0.06 * (b - 1));
    if (r === 3 || r === 4 || r === 5 || r === 9) return at(scene, 5, 0.04 + 0.07 * (b - 1) + 0.0 * r);
    return at(scene, 6, 0.04 + 0.09 * (b - 1));
  };
  const fpAt = (r: number) => {
    if (r === 2) return at(scene, 2, 0.45);
    if (r === 1) return at(scene, 3, 0.85);
    if (r === 10) return at(scene, 4, 0.85);
    if ([3, 4, 5, 9].includes(r)) return at(scene, 5, 0.8);
    return at(scene, 6, 0.8);
  };
  const rowAt = (r: number) => (r === 2 ? at(scene, 2, 0.45) : fpAt(r));
  const rings = [
    { r: 2, b: 10, at: at(scene, 2, 0.15), color: GC[10] },
    ...[3, 4, 5, 9].map((r) => ({ r, b: 5, at: at(scene, 5, 0.8), color: GC[5] })),
    ...[6, 7, 8].map((r) => ({ r, b: 10, at: at(scene, 6, 0.8), color: GC[10] })),
  ];
  void l0;
  return (
    <>
      <Table11 rv={rv} fpAt={fpAt} rowAt={rowAt} rings={rings} />
      <Swap
        scene={scene}
        items={[
          <>
            <Lab x={920} y={150} w={900} size={46} color={C.muted}>Powers of 2, keep only the remainder</Lab>
            <Tx x={920} y={230} tex="2,\ 4,\ 8,\ 16" size={72} />
            <Tx x={1050} y={350} tex="16 \to 5" size={80} color={C.violet} style={{ opacity: ease(f, at(scene, 0, 0.68), 10) }} />
            <Lab x={920} y={470} w={900} size={40} color={C.muted} weight={700} style={{ opacity: ease(f, at(scene, 0, 0.72), 10) }}>16 = 11 + 5</Lab>
          </>,
          <>
            <Lab x={920} y={150} w={900} size={46} color={C.muted}>Keep doubling, keep the remainder</Lab>
            <Tx x={920} y={240} tex="10 \to 9 \to 7 \to 3 \to 6 \to 1" size={64} />
            <Pill x={920} y={400} color={C.green} size={44} style={{ opacity: ease(f, at(scene, 1, 0.8), 10) }}>a 1 at last!</Pill>
          </>,
          <>
            <Pill x={920} y={160} color={GC[10]} size={48}>first 1 at power 10</Pill>
            <Tx x={920} y={290} tex="2^{10} \to 1" size={80} />
          </>,
          <>
            <Pill x={920} y={160} color={GC[1]} size={48}>r = 1: first 1 at power 1</Pill>
            <Tx x={920} y={290} tex="1^b = 1" size={80} />
          </>,
          <>
            <Pill x={920} y={160} color={GC[2]} size={48}>r = 10: first 1 at power 2</Pill>
            <Tx x={920} y={290} tex="10 \times 10 = 100 = 9 \cdot 11 + 1" size={62} />
          </>,
          <>
            <Pill x={920} y={160} color={GC[5]} size={48}>r = 3, 4, 5, 9: power 5</Pill>
            <Lab x={920} y={290} w={900} size={44} color={C.muted}>the ringed 1s in column 5</Lab>
          </>,
          <>
            <Pill x={920} y={160} color={GC[10]} size={48}>r = 2, 6, 7, 8: power 10</Pill>
            <Lab x={920} y={290} w={900} size={44} color={C.muted}>the ringed 1s in column 10</Lab>
          </>,
        ]}
      />
    </>
  );
};

// ============================================================ sol1-exps
const BR_Y = (r: number) => 140 + HH + (r - 1) * 60;
const SolExps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const dim = (r: number) => (r === 3 ? 0 : 0.8 * ease(f, 4, 12));
  const ba = at(scene, 0, 0.35);
  const bx = (b: number) => 80 + 60 + (b - 1) * 62;
  const rows: [number, string, string][] = [
    [1, 'b = 1, 2, \\dots, 100 \\;\\to\\; 100', ''],
    [2, 'b = 2, 4, \\dots, 100 \\;\\to\\; 50', ''],
    [5, 'b = 5, 10, \\dots, 100 \\;\\to\\; 20', ''],
    [10, 'b = 10, 20, \\dots, 100 \\;\\to\\; 10', ''],
  ];
  const st = [at(scene, 2, 0.1), at(scene, 2, 0.55), at(scene, 3, 0.1), at(scene, 3, 0.55)];
  return (
    <>
      <Table11 dim={dim} tint={(r) => (r === 3 ? 0.9 * ease(f, 4, 12) : 0)} showFp />
      <Stage>
        {[[1, 5], [6, 10]].map(([a, b], i) => {
          const o = ease(f, ba + i * 14, 12);
          const y = BR_Y(3) + 66;
          const x1 = bx(a) + 4;
          const x2 = bx(b) + 58;
          return (
            <g key={i} opacity={o} fill="none" stroke={C.violet} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round">
              <path d={`M ${x1} ${y - 6} L ${x1} ${y + 6} L ${x2} ${y + 6} L ${x2} ${y - 6}`} />
              <rect x={(x1 + x2) / 2 - 90} y={y + 12} width={180} height={58} rx={29} fill={C.violet} stroke="none" />
              <text x={(x1 + x2) / 2} y={y + 42} fontSize={36} fontWeight={900} fill="#fff" stroke="none" textAnchor="middle" dominantBaseline="central" fontFamily={NUNITO}>5 steps</text>
            </g>
          );
        })}
      </Stage>
      <Swap
        scene={scene}
        items={[
          <Lab x={920} y={170} w={900} size={52} color={C.violet} weight={900}>r = 3 repeats every 5 steps</Lab>,
          <Lab x={920} y={170} w={940} size={52} weight={900}>good b = multiples of the first power</Lab>,
        ]}
      />
      {rows.map(([p, tex], i) => (
        <div key={i} style={fadeUp(f, st[i])}>
          <Pill x={900} y={290 + i * 110} color={GC[p]} w={300} size={36}>first power {p}</Pill>
          <Tx x={1220} y={284 + i * 110} tex={tex} size={46} />
        </div>
      ))}
    </>
  );
};

// ============================================================ sol1-count
const SolCount: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const gx = 215;
  const gy = 215;
  const cw = 68;
  const ch = 60;
  const colOrder = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 0];
  const l1 = at(scene, 1, 0.05);
  const l2 = at(scene, 2, 0.05);
  return (
    <>
      <Stage>
        <g fontFamily={NUNITO}>
          {colOrder.map((rem, c) => (
            <text key={c} x={gx + c * cw + cw / 2} y={gy - 30} fontSize={44} fontWeight={900} fill={rem === 1 ? C.green : rem === 0 ? C.muted : C.ink} textAnchor="middle" dominantBaseline="central">{rem}</text>
          ))}
          <text x={40} y={gy - 30} fontSize={32} fontWeight={800} fill={C.muted} dominantBaseline="central">remainder</text>
          {range(9).map((blk) => {
            const o = ease(f, 6 + blk * 5, 8);
            return (
              <g key={blk} opacity={o}>
                <text x={gx - 12} y={gy + blk * ch + ch / 2} fontSize={32} fontWeight={800} fill={C.muted} textAnchor="end" dominantBaseline="central">{blk * 11 + 1}–{blk * 11 + 11}</text>
                {colOrder.map((rem, c) => (
                  <g key={c}>
                    <rect x={gx + c * cw + 2} y={gy + blk * ch + 2} width={cw - 4} height={ch - 4} rx={8} fill={rem === 1 ? C.green : rem === 0 ? '#d4d8e0' : C.card} stroke={C.line} strokeWidth={2} />
                    <text x={gx + c * cw + cw / 2} y={gy + blk * ch + ch / 2 + 2} fontSize={40} fontWeight={800} fill={rem === 1 ? '#fff' : C.ink} textAnchor="middle" dominantBaseline="central">{blk * 11 + c + 1}</text>
                  </g>
                ))}
              </g>
            );
          })}
          {/* the lone 100 */}
          <g opacity={ease(f, l2, 10)}>
            <text x={gx - 12} y={gy + 9 * ch + 18 + ch / 2} fontSize={32} fontWeight={800} fill={C.muted} textAnchor="end" dominantBaseline="central">then</text>
            <rect x={gx + 2} y={gy + 9 * ch + 20} width={cw * 2 - 4} height={ch - 4} rx={8} fill={C.green} stroke={C.amber} strokeWidth={6} />
            <text x={gx + cw} y={gy + 9 * ch + 20 + ch / 2 - 2} fontSize={44} fontWeight={900} fill="#fff" textAnchor="middle" dominantBaseline="central">100</text>
          </g>
          {/* remainder-1 column highlight */}
          <rect x={gx - 2} y={gy - 6} width={cw + 4} height={9 * ch + 12} rx={10} fill="none" stroke={C.green} strokeWidth={6} opacity={ease(f, l1 + 20, 10)} />
        </g>
      </Stage>
      <Swap
        scene={scene}
        items={[
          <Lab x={1010} y={170} w={870} size={52} weight={900}>values of a, by remainder</Lab>,
          <>
            <Tx x={1010} y={170} tex="1\text{ to }99 = 9 \text{ blocks of } 11" size={60} />
            <Pill x={1010} y={300} color={C.primary} size={46}>9 of each remainder</Pill>
          </>,
          <>
            <Tx x={1010} y={170} tex="100 = 9 \cdot 11 + 1" size={72} />
            <Pill x={1010} y={310} color={C.green} size={46}>remainder 1: 10 values</Pill>
            <Pill x={1010} y={410} color={C.violet} size={46} style={{ opacity: ease(f, at(scene, 2, 0.5), 10) }}>every other remainder: 9</Pill>
            <Lab x={1010} y={510} w={870} size={36} color={C.muted} weight={700} style={{ opacity: ease(f, at(scene, 2, 0.65), 10) }}>(remainder 0 has 9 too, but it never works)</Lab>
          </>,
        ]}
      />
    </>
  );
};

// ============================================================ sol1-total
const SolTotal: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const gr = (r: number) => F11[r - 1];
  const lineOf = (r: number) => (gr(r) === 1 ? 0 : gr(r) === 2 ? 1 : gr(r) === 5 ? 2 : 3);
  const tintAt = (r: number) => ease(f, at(scene, lineOf(r), 0.05), 12);
  const R: [string, string, number, string][] = [
    ['r = 1', '10 \\times 100 = 1000', 1, 'power 1'],
    ['r = 10', '9 \\times 50 = 450', 2, 'power 2'],
    ['r = 3, 4, 5, 9', '4 \\times 9 \\times 20 = 720', 5, 'power 5'],
    ['r = 2, 6, 7, 8', '4 \\times 9 \\times 10 = 360', 10, 'power 10'],
  ];
  return (
    <>
      <Table11 tint={tintAt} fpAt={() => -9999} rowAt={() => -9999} />
      {R.map(([lab, tex, g], i) => (
        <div key={i} style={fadeUp(f, at(scene, i, 0.12))}>
          <Pill x={900} y={150 + i * 100} color={GC[g]} w={330} size={36}>{lab}</Pill>
          <Tx x={1260} y={140 + i * 100} tex={tex} size={52} />
        </div>
      ))}
      <Tx x={900} y={560} tex="1000 + 450 + 720 + 360 = 2530" size={58} color={C.green} style={fadeUp(f, at(scene, 4, 0.3))} />
      <Answer x={1640} y={770} value="C" start={at(scene, 4, 0.9)} chime={CHIME} />
    </>
  );
};

// ============================================================ sol2-columns
const SolCols: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const groups: { bs: number[]; line: number; count: number; color: string }[] = [
    { bs: [1, 3, 7, 9], line: 2, count: 1, color: GC[1] },
    { bs: [2, 4, 6, 8], line: 3, count: 2, color: GC[2] },
    { bs: [5], line: 4, count: 5, color: GC[5] },
    { bs: [10], line: 5, count: 10, color: GC[10] },
  ];
  const cols = groups.flatMap((g) => g.bs.map((b) => ({ b, at: at(scene, g.line, 0.05), color: g.color, count: g.count })));
  const texts: [string, string, string][] = [
    ['b odd, not a multiple of 5', 'only r = 1', GC[1]],
    ['b even, not a multiple of 10', 'r = 1 and r = 10', GC[2]],
    ['b an odd multiple of 5', 'r = 1, 3, 4, 5, 9', GC[5]],
    ['b a multiple of 10', 'all ten remainders', GC[10]],
  ];
  return (
    <>
      <Table11 cols={cols} fpAt={() => 1e9} showFp={false} />
      <Lab x={900} y={740} w={950} size={36} color={C.muted} weight={800} style={{ opacity: ease(f, at(scene, 2, 0.4), 12) }}>number under a column = how many 1s it holds</Lab>
      <Swap
        scene={scene}
        items={[
          <Lab x={920} y={170} w={900} size={50} weight={900}>read down the columns</Lab>,
          <>
            <Lab x={920} y={170} w={900} size={50} weight={900}>Fix b. Which remainders give 1?</Lab>
          </>,
        ]}
        keepLast={false}
      />
      {texts.map(([a, b2, col], i) => (
        <div key={i} style={fadeUp(f, at(scene, 2 + i, 0.08))}>
          <Pill x={900} y={160 + i * 120} color={col} w={820} size={38}>{a}</Pill>
          <Lab x={1010} y={224 + i * 120} w={800} size={40} color={col} weight={900} style={{ whiteSpace: 'nowrap' }}>{b2}</Lab>
        </div>
      ))}
      <Lab x={900} y={660} w={950} size={42} color={C.muted} weight={800} style={{ opacity: ease(f, at(scene, 5, 0.55), 12) }}>b = 11 to 100 repeat b = 1 to 10</Lab>
    </>
  );
};

// ============================================================ sol2-count
const SolCount2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const kinds: [string, number, number, string][] = [
    ['b odd, not × 5', 40, 1, GC[1]],
    ['b even, not × 10', 40, 2, GC[2]],
    ['b odd × 5', 10, 5, GC[5]],
    ['b × 10', 10, 10, GC[10]],
  ];
  const flash = bump(f, at(scene, 3, 0.1), 40);
  return (
    <>
      {kinds.map(([lab, cnt, ones, col], i) => (
        <div key={i} style={fadeUp(f, at(scene, 0, 0.1 + 0.2 * i))}>
          <Card x={100 + i * 440} y={140} w={410} h={300} border={col} style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 40, fontWeight: 800, marginTop: 18, color: col }}>{lab}</div>
            <div style={{ fontSize: 96, fontWeight: 900, lineHeight: 1.1, marginTop: 2 }}>{cnt}</div>
            <div style={{ fontSize: 34, fontWeight: 800, color: C.muted }}>values of b</div>
            <div style={{ fontSize: 40, fontWeight: 900, color: col }}>{ones} {ones === 1 ? 'one' : 'ones'} each</div>
          </Card>
        </div>
      ))}
      <Tx x={100} y={470} tex="40 \cdot 1 + 40 \cdot 2 + 10 \cdot 5 + 10 \cdot 10 = 40 + 80 + 50 + 100 = 270" size={54} style={fadeUp(f, at(scene, 1, 0.1))} />
      <Tx x={100} y={575} tex="9 \times 270 = 2430" size={64} style={fadeUp(f, at(scene, 2, 0.3))} />
      <Card x={960} y={565} w={860} h={100} border={C.amber} bg="#fff8e8" style={{ opacity: ease(f, at(scene, 3, 0.05), 10), transform: `scale(${1 + 0.06 * flash})`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <span style={{ fontSize: 42, fontWeight: 900 }}>a = 100: remainder 1, works for all 100 b</span>
      </Card>
      <Tx x={100} y={700} tex="2430 + 100 = 2530" size={72} color={C.green} style={fadeUp(f, at(scene, 4, 0.15))} />
      <Lab x={960} y={705} w={900} size={38} color={C.muted} weight={800} style={{ opacity: ease(f, at(scene, 5, 0.1), 12) }}>Pick this when sorting exponents is easier.</Lab>
    </>
  );
};

// ============================================================ traps
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cards: { line: number; y: number; tex: string; tag: string }[] = [
    { line: 0, y: 140, tex: '9 \\times 100 + 450 + 720 + 360 = 2430', tag: 'B' },
    { line: 1, y: 262, tex: '1000 + 450 + 72 \\times 10 = 2170', tag: 'A' },
    { line: 3, y: 500, tex: '1000 + 450 + 72 \\times 20 = 2890', tag: 'D' },
  ];
  const rings = [
    ...[3, 4, 5, 9].map((r) => ({ r, b: 5, at: at(scene, 2, 0.35), color: GC[5] })),
    { r: 2, b: 5, at: at(scene, 3, 0.55), color: RED },
  ];
  return (
    <>
      <Table11 rings={rings} fpAt={() => -9999} rowAt={() => -9999} />
      {cards.map((c, i) => (
        <div key={i} style={fadeUp(f, at(scene, c.line, 0.1))}>
          <Card x={900} y={c.y} w={960} h={112} border={RED} bg="#fff5f5">
            <div style={{ position: 'absolute', left: 22, top: 22, width: 70, height: 70, borderRadius: 35, background: RED, color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{c.tag}</div>
            <Tx x={112} y={18} tex={c.tex} size={44} />
          </Card>
        </div>
      ))}
      <Lab x={900} y={385} w={960} size={36} color={C.muted} weight={800} style={{ opacity: ease(f, at(scene, 1, 0.6), 10) * (1 - ease(f, at(scene, 2, 0), 8)) }}>(72 = 8 other remainders × 9 values)</Lab>
      <div style={fadeUp(f, at(scene, 2, 0.1))}>
        <Lab x={900} y={385} w={960} size={44} color={GC[5]} weight={900}>r = 3, 4, 5, 9 already hit 1 at power 5</Lab>
      </div>
      <Lab x={900} y={622} w={960} size={40} color={RED} weight={900} style={{ opacity: ease(f, at(scene, 3, 0.55), 10) }}>but r = 2 has 10 at column 5, not 1</Lab>
      <div style={fadeUp(f, at(scene, 4, 0.1))}>
        <Card x={900} y={690} w={960} h={112} border={RED} bg="#fff5f5">
          <div style={{ position: 'absolute', left: 22, top: 22, width: 70, height: 70, borderRadius: 35, background: RED, color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>E</div>
          <Tx x={112} y={18} tex="3250 > 2890 > 2530" size={50} />
        </Card>
      </div>
    </>
  );
};

// ============================================================ variant
const VariantCard: React.FC<{ o?: number }> = ({ o = 1 }) => (
  <Card x={80} y={150} w={1000} border={C.violet} style={{ padding: '26px 36px', opacity: o }}>
    <div style={{ fontSize: 46, fontWeight: 700, lineHeight: 1.6 }}>
      <Tex tex="1 \le a \le 50" size={54} />, <Tex tex="1 \le b \le 30" size={54} />
      <br />
      How many pairs with <Tex tex="7 \mid a^b - 1" size={54} />?
    </div>
  </Card>
);
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <VariantCard o={ease(f, at(scene, 0, 0.5), 12)} />
      <Lab x={110} y={470} w={1500} size={44} color={C.muted} weight={800} style={{ opacity: ease(f, at(scene, 1, 0.1), 12) }}>Same idea, new numbers.</Lab>
    </>
  );
};

// ============================================================ variant-sol
const SolVariant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const fpAt = (r: number) => (r === 1 || r === 6 ? at(scene, 0, 0.55 + (r === 6 ? 0.2 : 0)) : [2, 4].includes(r) ? at(scene, 1, 0.25) : at(scene, 1, 0.65));
  return (
    <>
      <Stage>
        <PTable f={f} vals={T7} first={F7} gc={GC7} x0={80} y0={140} cw={80} ch={64} fs={48} fpAt={fpAt} rowAt={fpAt} />
      </Stage>
      <Lab x={920} y={150} w={900} size={44} color={C.muted} style={{ opacity: ease(f, 6, 12) * (1 - ease(f, at(scene, 2, 0) - 6, 6)) }}>first power that gives 1</Lab>
      <div style={fadeUp(f, at(scene, 2, 0.1))}>
        <Tx x={920} y={150} tex="50 = 7 \cdot 7 + 1" size={64} />
        <Pill x={920} y={270} color={C.green} size={42}>remainder 1: 8 values</Pill>
        <Pill x={920} y={360} color={C.violet} size={42}>every other remainder: 7</Pill>
      </div>
      <Tx x={80} y={620} tex="8 \times 30 + 7 \times 15 + 14 \times 10 + 14 \times 5" size={60} style={fadeUp(f, at(scene, 3, 0.15))} />
      <Tx x={80} y={720} tex="240 + 105 + 140 + 70 = 555" size={72} color={C.green} style={fadeUp(f, at(scene, 4, 0.2))} />
      <Answer x={1640} y={720} value="555" start={at(scene, 4, 0.95)} chime={CHIME} />
    </>
  );
};

// ============================================================ recap
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const steps: [string, string][] = [
    ['1', 'Sort the bases by remainder'],
    ['2', 'Find the first power that gives 1'],
    ['3', 'Good exponents = its multiples'],
  ];
  return (
    <>
      {steps.map(([n, t], i) => (
        <div key={i} style={fadeUp(f, at(scene, i === 2 ? 1 : 0, 0.1 + (i === 1 ? 0.45 : 0) + (i === 2 ? 0.0 : 0)))}>
          <Card x={100 + i * 590} y={190} w={560} h={300} border={C.primary} style={{ padding: '30px 30px', textAlign: 'center' }}>
            <div style={{ width: 84, height: 84, borderRadius: 42, background: C.primary, color: '#fff', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 18px' }}>{n}</div>
            <div style={{ fontSize: 46, fontWeight: 900, lineHeight: 1.25 }}>{t}</div>
          </Card>
        </div>
      ))}
      <div style={fadeUp(f, at(scene, 1, 0.55))}>
        <Card x={100} y={560} w={1740} h={130} border={C.amber} bg="#fff8e8" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <span style={{ fontSize: 50, fontWeight: 900 }}>Watch for the extra value at the end!</span>
        </Card>
      </div>
      <SignOff start={at(scene, 2, 0.1)} text="Happy solving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(false),
  'sol1-remainder': SolRemainder,
  'sol1-table': SolTable,
  'sol1-exps': SolExps,
  'sol1-count': SolCount,
  'sol1-total': SolTotal,
  'sol2-columns': SolCols,
  'sol2-count': SolCount2,
  traps: Traps,
  variant: Variant,
  try2: makePause(true),
  'variant-sol': SolVariant,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail: the mod-11 power table with its 1-cells glowing. No answer, no choices.
export const Thumb: React.FC = () => {
  const cs = 64;
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Only 1', <span style={{ color: C.primary }}>Left Over?</span>]}>
      <svg viewBox="0 0 660 660" style={{ width: '100%', height: '100%', overflow: 'visible' }} fontFamily={NUNITO}>
        <defs>
          <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="6" result="b" />
            <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
        </defs>
        {T11.map((row, i) => row.map((v, j) => {
          const one = v === 1 && i < 3; // a taste, never every solution
          const x = 10 + j * cs;
          const y = 10 + i * cs;
          return (
            <g key={`${i}-${j}`}>
              <rect x={x + 3} y={y + 3} width={cs - 6} height={cs - 6} rx={10} fill={one ? C.green : C.card} stroke={one ? '#fff' : C.line} strokeWidth={2} filter={one ? 'url(#glow)' : undefined} />
              <text x={x + cs / 2} y={y + cs / 2 + 2} fontSize={38} fontWeight={900} fill={one ? '#fff' : C.ink} textAnchor="middle" dominantBaseline="central">{v}</text>
            </g>
          );
        }))}
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
