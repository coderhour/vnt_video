import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Choices, Mark } from '../../lib/ui';

export const SLUG = '2026-11-30-five-apart-gcd';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const OK = C.green;
const OK_S = 'rgba(33, 196, 93, 0.16)';
const VIO = C.violet;
const VIO_S = 'rgba(123, 97, 255, 0.14)';
const RED = C.red;
const RED_S = 'rgba(239, 67, 67, 0.10)';
const MUT = C.muted;
const AMB = C.amber;

// ---------- building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({ x, y, start, end = INF, tex, size = 56, color = C.ink, center = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({ x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = false, w, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, textAlign: center ? 'center' : 'left', opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      {children}
    </div>
  );
};

const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * (1 - ease(f, to - 8, 8)) }}>{children}</div>;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** A rounded pill with text (centre-anchored). */
const PillC: React.FC<{ x: number; y: number; start: number; end?: number; bg: string; size?: number; color?: string; children: React.ReactNode }> = ({ x, y, start, end = INF, bg, size = 44, color = '#fff', children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(-50%) scale(${pop(f, start)})`, opacity: 1 - ease(f, end - 7, 7), background: bg, color, borderRadius: 999, padding: '8px 34px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 6px 18px rgba(30,40,80,0.14)' }}>
      {children}
    </div>
  );
};

/** A sequence tile (centre-anchored). `hi` = frame from which it turns green. */
const Tile: React.FC<{ x: number; y: number; start: number; end?: number; w?: number; h?: number; hi?: number; hiColor?: string; bg?: string; idx?: React.ReactNode; idxPos?: 'above' | 'below'; idxEnd?: number; size?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, w = 160, h = 110, hi = INF, hiColor = OK, bg = '#fff', idx, idxPos = 'above', idxEnd = INF, size = 62, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const lit = f >= hi;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, transform: `scale(${s})`, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)) }}>
      <div style={{ width: w, height: h, boxSizing: 'border-box', borderRadius: 24, background: lit ? OK_S : bg, border: `6px solid ${lit ? hiColor : VIO}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, color: C.ink, whiteSpace: 'nowrap', boxShadow: '0 5px 16px rgba(30,40,80,0.09)' }}>
        {children}
      </div>
      {idx !== undefined && f < idxEnd && (
        <div style={{ position: 'absolute', left: 0, width: w, textAlign: 'center', ...(idxPos === 'above' ? { top: -64 } : { top: h + 8 }), opacity: 1 - ease(f, idxEnd - 7, 7) }}>
          <Tex tex={String(idx)} size={42} color={MUT} />
        </div>
      )}
    </div>
  );
};

const ArrowDefs: React.FC<{ id: string; color: string }> = ({ id, color }) => (
  <defs>
    <marker id={id} viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
      <path d="M0 0 L10 5 L0 10 Z" fill={color} />
    </marker>
  </defs>
);

/** Arc over a row of tiles from x1 to x2 (tile tops at y). `label` sits at the apex. */
const ArcOver: React.FC<{ x1: number; x2: number; y: number; rise: number; start: number; end?: number; dur?: number; color?: string; label?: React.ReactNode; labelBg?: string }> = ({ x1, x2, y, rise, start, end = INF, dur = 22, color = VIO, label, labelBg = C.bg }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, dur);
  const o = 1 - ease(f, end - 7, 7);
  const d = `M ${x1} ${y} C ${x1} ${y - rise * 1.3} ${x2} ${y - rise * 1.3} ${x2} ${y}`;
  return (
    <>
      <Stage>
        <path d={d} fill="none" stroke={color} strokeWidth={10} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} opacity={o} />
      </Stage>
      {label !== undefined && p > 0.85 && (
        <div style={{ position: 'absolute', left: (x1 + x2) / 2, top: y - rise * 0.975, transform: `translate(-50%, -50%) scale(${pop(f, start + dur - 4)})`, opacity: o, background: labelBg, borderRadius: 999, padding: '2px 26px', fontSize: 64, fontWeight: 900, color, whiteSpace: 'nowrap' }}>{label}</div>
      )}
    </>
  );
};

const Sticky: React.FC<{ start: number; end?: number }> = ({ start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: 960, top: 124, transform: 'translateX(-50%)', opacity: ease(f, start, 12) * (1 - ease(f, end - 7, 7)), background: '#fff', border: `5px solid ${VIO}`, borderRadius: 24, padding: '6px 40px', whiteSpace: 'nowrap', boxShadow: '0 5px 16px rgba(30,40,80,0.09)' }}>
      <Tex tex={T`a_{n+5} = 3a_n + 5a_{n+1}`} size={56} />
    </div>
  );
};

const CardBox: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string; bg?: string }> = ({ x, y, w, h, start, end = INF, color = RED, bg = '#fff' }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: bg, border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

const Cross: React.FC<{ x: number; y: number; start: number; end?: number; size?: number }> = ({ x, y, start, end = INF, size = 76 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: '50%', background: RED, color: '#fff', fontSize: size * 0.7, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, start)})`, opacity: 1 - ease(f, end - 7, 7) }}>✕</div>
  );
};

const Tick: React.FC<{ x: number; y: number; start: number; size?: number }> = ({ x, y, start, size = 64 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: '50%', background: OK, color: '#fff', fontSize: size * 0.65, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, start)})` }}>✓</div>
  );
};

// ---------- the question card ----------
const QCard: React.FC<{ v?: boolean; compact?: boolean; rows?: [number, number]; choices?: (i: number) => number }> = ({ v = false, compact = false, rows = [0, 0], choices }) => {
  const f = useCurrentFrame();
  const a2 = v ? 3 : 7;
  const hi = v ? 30 : 50;
  const gap = v ? 4 : 5;
  const x = compact ? 900 : 100;
  const w = compact ? 960 : 1720;
  const y = compact ? 150 : 160;
  const r1 = compact ? y + 40 : y + 60;
  const sz = compact ? 52 : 64;
  return (
    <>
      <CardBox x={x} y={y} w={w} h={compact ? (v ? 400 : 560) : v ? 340 : 470} start={0} color={VIO} />
      <Eq x={x + 50} y={r1} start={rows[0]} tex={T`a_1 = 1,\ \ a_2 = ${a2},\ \ a_{n+2} = a_{n+1} + a_n`} size={compact ? 46 : sz} />
      {compact ? (
        <>
          <Eq x={x + 50} y={r1 + 110} start={rows[1]} tex={T`\text{For how many } n,\ 1 \le n \le ${hi},`} size={sz - 4} />
          <Eq x={x + 50} y={r1 + 210} start={rows[1]} tex={T`\text{is } \gcd(a_n,\, a_{n+${gap}}) > 1\ ?`} size={sz - 4} />
        </>
      ) : (
        <Eq x={x + 50} y={r1 + 140} start={rows[1]} tex={T`\text{For how many } n,\ 1 \le n \le ${hi},\ \text{is } \gcd(a_n,\, a_{n+${gap}}) > 1\ ?`} size={58} />
      )}
      {choices && (
        <Choices
          x={compact ? x + 40 : 400}
          y={compact ? y + 400 : y + 340}
          start={choices}
          items={['0', '5', '10', '12', '25'].map((c) => <span key={c}>{c}</span>)}
        />
      )}
      <div style={{ display: 'none' }}>{f}</div>
    </>
  );
};

// ---------- the 5x10 board of spots ----------
const BX = 480;
const BCW = 120;
const BCH = 88;
const BG = 10;
const bpos = (s: number, y0: number, x0 = BX): [number, number] => [x0 + ((s - 1) % 10) * (BCW + BG) + BCW / 2, y0 + Math.floor((s - 1) / 10) * (BCH + BG) + BCH / 2];

const Board: React.FC<{ y0: number; spots: number; start: number; lit?: { s: number; at: number; color?: string }[]; tint?: boolean; x0?: number }> = ({ y0, spots, start, lit = [], tint = false, x0 = BX }) => {
  const f = useCurrentFrame();
  const rows = Math.ceil(spots / 10);
  return (
    <>
      {Array.from({ length: spots }, (_, i) => i + 1).map((s) => {
        const [cx, cy] = bpos(s, y0, x0);
        const l = lit.find((q) => q.s === s);
        const on = l && f >= l.at;
        const row = Math.floor((s - 1) / 10);
        const tintBg = tint ? (row < 2 ? VIO_S : row < 4 ? 'rgba(60,131,246,0.14)' : 'rgba(245,159,10,0.16)') : '#fff';
        return (
          <div key={s} style={{ position: 'absolute', left: cx - BCW / 2, top: cy - BCH / 2, width: BCW, height: BCH, boxSizing: 'border-box', borderRadius: 18, background: on ? l!.color ?? OK : tintBg, border: `3px solid ${on ? l!.color ?? OK : C.line}`, color: on ? '#fff' : C.ink, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 46, fontWeight: 800, transform: on ? `scale(${1 + 0.12 * (1 - ease(f, l!.at, 10))})` : undefined, opacity: ease(f, start + Math.floor(s / 3), 8) }}>
            {s}
          </div>
        );
      })}
      <div style={{ display: 'none' }}>{rows}</div>
    </>
  );
};

// =====================================================================================
// scene 1: intro
const CX = (k: number) => 280 + 190 * k;
const VALS = [1, 7, 8, 15, 23, 38, 61];
const Intro: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  return (
    <>
      {VALS.map((v, k) => (
        <Tile key={k} x={CX(k)} y={480} w={160} start={2 + k * 3} idx={`a_{${k + 1}}`} idxPos="below">
          {v}
        </Tile>
      ))}
      <Label x={CX(7) + 20} y={452} start={20} size={80} color={MUT} center>…</Label>
      <ArcOver x1={CX(0)} x2={CX(5)} y={480 - 62} rise={200} start={L(0, 0.3)} label="?" />
      {['Never', 'Sometimes', 'Always'].map((t, i) => (
        <div key={t} style={{ position: 'absolute', left: 480 + i * 480 - 190, top: 690, width: 380, height: 130, boxSizing: 'border-box', borderRadius: 30, background: '#fff', border: `6px solid ${C.line}`, color: C.ink, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 66, fontWeight: 900, boxShadow: '0 5px 16px rgba(30,40,80,0.09)', transform: `scale(${pop(f, L(0, 0.5 + i * 0.15))})`, opacity: ease(f, L(0, 0.5 + i * 0.15), 6) }}>
          {t}
        </div>
      ))}
    </>
  );
};

// scene 2: question
const Question: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return <QCard rows={[2, 6]} choices={(i) => L(4, 0.1 + i * 0.17)} />;
};

// scene 3: asked
const Asked: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const sums: [number, string][] = [[2, T`1+7=8`], [3, T`7+8=15`]];
  return (
    <>
      {VALS.slice(0, 5).map((v, k) => (
        <Tile key={k} x={CX(k)} y={330} start={L(0, 0.08 + k * 0.17)} idx={`a_{${k + 1}}`} idxPos="below">
          {v}
        </Tile>
      ))}
      {sums.map(([k, tex]) => (
        <Eq key={k} x={CX(k)} y={k === 2 ? 450 : 510} start={L(0, 0.08 + k * 0.17 + 0.07)} tex={tex} size={48} color={MUT} center />
      ))}
      <Label x={CX(5) + 20} y={302} start={L(0, 0.95)} end={L(1, 0.05)} size={80} color={MUT} center>…</Label>
      <Tile x={CX(5)} y={330} start={L(1, 0.25)} idx="a_6" idxPos="below">38</Tile>
      <Tile x={CX(6)} y={330} start={L(1, 0.25)} bg="#f1f2f7" idx="a_7" idxPos="below">61</Tile>
      <ArcOver x1={CX(0)} x2={CX(5)} y={330 - 62} rise={150} start={L(1, 0.3)} label="5 steps" />
      <div style={{ position: 'absolute', left: 140, top: 620, fontSize: 56, fontWeight: 800, opacity: ease(f, L(2, 0.05), 10) }}>
        <Tex tex={T`\text{Count the spots } n`} size={56} />{' '}
        <Mark on={L(2, 0.25)}><Tex tex={T`1 \le n \le 50`} size={56} /></Mark>
        <Tex tex={T`\text{ where }`} size={56} />{' '}
        <Mark on={L(2, 0.6)}><Tex tex={T`\gcd(a_n, a_{n+5}) > 1`} size={56} /></Mark>
      </div>
    </>
  );
};

// scene 4: try1
const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard compact rows={[0, 0]} choices={() => 0} />
    <Countdown scene={scene} seconds={5} x={500} y={560} tick={TICK} />
  </>
);

// scene 5: sol1-test
const ROWS: [number, number, number][] = [[1, 1, 38], [2, 7, 61], [3, 8, 99], [4, 15, 160], [5, 23, 259]];
const RY = [240, 340, 440, 540, 700];
const COLX = [215, 440, 760, 1080];
const SolTest: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const starts = [L(1, 0.04), L(1, 0.38), L(1, 0.72), L(2, 0.04), L(3, 0.04)];
  return (
    <>
      <Eq x={COLX[0]} y={130} start={L(0, 0.2)} tex="n" size={56} center color={MUT} />
      <Eq x={COLX[1]} y={130} start={L(0, 0.2)} tex="a_n" size={56} center color={MUT} />
      <Eq x={COLX[2]} y={130} start={L(0, 0.2)} tex="a_{n+5}" size={56} center color={MUT} />
      <Label x={COLX[3]} y={136} start={L(0, 0.2)} size={42} color={MUT} center>shared factor</Label>
      {ROWS.map(([n, a, b], r) => {
        const hot = n === 4;
        const s = starts[r];
        if (f < s) return null;
        return (
          <div key={n} style={{ position: 'absolute', left: 90, top: RY[r], width: 1150, height: 84, boxSizing: 'border-box', borderRadius: 24, background: hot ? OK_S : '#fff', border: `5px solid ${hot ? OK : C.line}`, ...fadeUp(f, s, 10) }}>
            {[n, a, b].map((v, c) => (
              <div key={c} style={{ position: 'absolute', left: COLX[c] - 90 - 100, width: 200, top: 0, height: 74, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, color: hot && c > 0 ? OK : C.ink }}>
                {v}
              </div>
            ))}
            <div style={{ position: 'absolute', left: COLX[3] - 90 - 100, width: 200, top: 0, height: 74, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: hot ? 66 : 48, fontWeight: 900, color: hot ? OK : MUT, opacity: hot ? ease(f, L(2, 0.68), 8) : ease(f, s + 8, 8) }}>
              {hot ? '5' : 'none'}
            </div>
          </div>
        );
      })}
      <Eq x={COLX[1] + 20} y={626} start={L(2, 0.3)} tex={T`15 = 3 \cdot 5`} size={46} color={OK} center />
      <Eq x={COLX[2] + 20} y={626} start={L(2, 0.42)} tex={T`160 = 32 \cdot 5`} size={46} color={OK} center />
      <PillC x={1590} y={696} start={L(3, 0.6)} bg={VIO} size={46}>sometimes… but WHEN?</PillC>
    </>
  );
};

// scene 6: sol1-unfold
const UX = (k: number) => 185 + 310 * k;
const UY = 540;
const UTEX = ['a', 'b', 'a+b', 'a+2b', '2a+3b', '3a+5b'];
const SolUnfold: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const st = [L(0, 0.2), L(0, 0.55), L(1, 0.2), L(1, 0.45), L(1, 0.72), L(2, 0.42)];
  const yb = UY + 55;
  return (
    <>
      {UTEX.map((t, k) => (
        <Tile key={k} x={UX(k)} y={UY} w={290} start={st[k]} hiColor={VIO} size={56} hi={k === 5 ? L(2, 0.5) : INF}>
          <Tex tex={t} size={58} />
        </Tile>
      ))}
      <Eq x={UX(0)} y={UY - 175} start={L(0, 0.3)} end={L(2, 0.05)} tex={T`a = a_n`} size={50} color={VIO} center />
      <Eq x={UX(1)} y={UY - 175} start={L(0, 0.65)} end={L(2, 0.05)} tex={T`b = a_{n+1}`} size={50} color={VIO} center />
      <Stage>
        <ArrowDefs id="plusarrow" color={MUT} />
        {[2, 3, 4].map((k) => {
          const p = ease(f, st[k] + 4, 14) * (1 - ease(f, (st[k + 1] ?? INF) - 6, 8));
          if (p <= 0) return null;
          return (
            <g key={k} opacity={p}>
              <path d={`M ${UX(k - 1)} ${yb} Q ${(UX(k - 1) + UX(k)) / 2 - 40} ${yb + 90} ${UX(k) - 30} ${yb + 6}`} fill="none" stroke={MUT} strokeWidth={6} markerEnd="url(#plusarrow)" strokeLinecap="round" />
              <path d={`M ${UX(k - 2)} ${yb} Q ${UX(k - 1)} ${yb + 230} ${UX(k) + 30} ${yb + 6}`} fill="none" stroke={MUT} strokeWidth={6} markerEnd="url(#plusarrow)" strokeLinecap="round" />
            </g>
          );
        })}
      </Stage>
      {[2, 3, 4].map((k) => (
        <Label key={k} x={UX(k)} y={yb + 100} start={st[k] + 8} end={st[k + 1] - 6} size={60} color={MUT} weight={900} center>+</Label>
      ))}
      <ArcOver x1={UX(0)} x2={UX(5)} y={UY - 62} rise={190} start={L(2, 0.12)} label="5 steps" />
      <Sticky start={L(2, 0.7)} />
    </>
  );
};

// scene 7: sol1-neighbours
const NX = (k: number) => 330 + 250 * k;
const NVALS = [1, 7, 8, 15, 23, 38];
const SolNeighbours: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const hopStart = L(2, 0.08);
  const dt = 24;
  const hops = [1, 2, 3, 4].reduce((s, j) => s + ease(f, hopStart + j * dt, 12), 0);
  const p = 4 - hops; // left tile index of the pair
  const bx = NX(p) - 105;
  const bw = 250 + 210;
  const cy = 450;
  return (
    <>
      <Sticky start={0} />
      <Win from={0} to={L(2)}>
        <Tile x={250} y={430} w={190} start={L(1, 0.15)} bg={VIO_S} size={44}><Tex tex="y-x" size={52} /></Tile>
        <Tile x={480} y={430} start={L(0, 0.15)} size={56}><Tex tex="x" size={62} /></Tile>
        <Tile x={710} y={430} start={L(0, 0.2)} size={56}><Tex tex="y" size={62} /></Tile>
        {[480, 710].map((x, i) => (
          <PillC key={x} x={x} y={262} start={L(0, 0.5 + i * 0.12)} bg={AMB} size={46}>d</PillC>
        ))}
        <Eq x={900} y={390} start={L(0, 0.55)} tex={T`d \mid x,\ d \mid y\ \Rightarrow\ d \mid y-x`} size={52} />
        <Stage>
          <ArrowDefs id="leftarrow" color={VIO} />
          <line x1={402} y1={430} x2={356} y2={430} stroke={VIO} strokeWidth={8} markerEnd="url(#leftarrow)" strokeLinecap="round" opacity={ease(f, L(1, 0.4), 10)} />
        </Stage>
        <Label x={480} y={560} start={L(1, 0.5)} size={46} color={VIO} center>y − x is the term just before</Label>
      </Win>
      <Win from={L(2)}>
        {NVALS.map((v, k) => (
          <Tile key={k} x={NX(k)} y={cy} w={170} start={L(2, 0.0 + k * 0.012)} idx={`a_{${k + 1}}`} idxPos="below">
            {v}
          </Tile>
        ))}
        <div style={{ position: 'absolute', left: bx, top: cy - 85, width: bw, height: 170, boxSizing: 'border-box', borderRadius: 34, border: `7px solid ${AMB}`, opacity: ease(f, hopStart - 6, 8) }} />
        <PillC x={bx + bw / 2} y={cy - 160} start={hopStart - 4} bg={AMB} size={46}>d</PillC>
        <Label x={NX(0) + 105} y={cy + 125} start={hopStart + 4 * dt + 12} size={50} color={OK} center>1 and 7 share nothing</Label>
        <Tick x={NX(0) + 105 + 350} y={cy + 150} start={hopStart + 4 * dt + 18} />
        <div style={{ position: 'absolute', left: 960, top: 700, transform: `translateX(-50%) rotate(-2deg) scale(${pop(f, L(2, 0.82))})`, opacity: ease(f, L(2, 0.82), 6), background: OK, color: '#fff', borderRadius: 24, padding: '14px 54px', fontSize: 66, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 10px 28px rgba(33,196,93,0.35)' }}>
          Neighbours share NO factor
        </div>
      </Win>
    </>
  );
};

// scene 8: sol1-five
const SolFive: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Sticky start={0} />
      <Eq x={160} y={250} start={L(0, 0.25)} tex={T`\text{prime } p \mid a \quad\text{and}\quad p \mid 3a + 5b`} size={56} />
      <Eq x={160} y={360} start={L(1, 0.2)} tex={T`p \mid 3a \ \Rightarrow\ p \mid 5b`} size={56} />
      <Eq x={160} y={470} start={L(2, 0.1)} tex={T`p \nmid b`} size={56} />
      <Label x={420} y={485} start={L(2, 0.12)} size={42} color={MUT}>a and b are neighbours</Label>
      <Eq x={1000} y={470} start={L(2, 0.62)} tex={T`\Rightarrow\ p = 5`} size={64} color={OK} />
      <Eq x={160} y={580} start={L(3, 0.2)} tex={T`5 \mid a \ \Rightarrow\ 5 \mid 3a + 5b`} size={56} />
      <CardBox x={160} y={700} w={1260} h={120} start={L(4, 0.45)} color={OK} bg={OK_S} />
      <Eq x={790} y={715} start={L(4, 0.5)} tex={T`\text{shares a factor} \iff 5 \mid a_n`} size={62} color={C.ink} center />
    </>
  );
};

// scene 9: sol1-list
const R1 = [1, 2, 3, 0, 3, 3, 1, 4, 0, 4];
const R2 = [4, 3, 2, 0, 2, 2, 4, 1, 0, 1];
const GCW = 125;
const GX = (k: number) => 150 + k * (GCW + 12) + GCW / 2;
const SolList: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const Y1 = 330;
  const Y2 = 490;
  const cell = (k: number, y: number, v: number, s: number, zeroAt: number, spot: number, ghost = false) => {
    const zero = v === 0 && f >= zeroAt;
    return (
      <div key={`${spot}`}>
        <div style={{ position: 'absolute', left: GX(k) - GCW / 2, top: y - 100, width: GCW, textAlign: 'center', fontSize: 38, fontWeight: 700, color: MUT, opacity: ease(f, s, 8) }}>{spot}</div>
        {f >= s && (
          <div style={{ position: 'absolute', left: GX(k) - GCW / 2, top: y - 45, width: GCW, height: 90, boxSizing: 'border-box', borderRadius: 20, background: zero ? OK : ghost ? 'transparent' : '#fff', border: `4px ${ghost ? 'dashed' : 'solid'} ${zero ? OK : ghost ? MUT : C.line}`, color: zero ? '#fff' : ghost ? MUT : C.ink, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 58, fontWeight: 900, transform: `scale(${pop(f, s)})` }}>
            {v}
          </div>
        )}
      </div>
    );
  };
  const zAt = L(5, 0.35);
  return (
    <>
      <Label x={150} y={130} start={L(0, 0.2)} size={46} color={MUT}>remainder when divided by 5, spot by spot</Label>
      {R1.map((v, k) => cell(k, Y1, v, L(2, 0.04 + k * 0.095), zAt + (k === 3 ? 0 : 20), k + 1))}
      {R2.map((v, k) => cell(k, Y2, v, L(3, 0.04 + k * 0.095), zAt + (k === 3 ? 40 : 60), k + 11))}
      {[1, 2].map((g, i) => cell(10 + i, Y2, g, L(4, 0.12 + i * 0.2), INF, 21 + i, true))}
      <Stage>
        <ArrowDefs id="looparrow" color={VIO} />
        {(() => {
          const p = ease(f, L(4, 0.5), 24);
          if (p <= 0) return null;
          const gx = (GX(10) + GX(11)) / 2;
          return (
            <path d={`M ${gx} ${Y2 + 52} C ${gx} ${Y2 + 150} 60 ${Y2 + 150} 60 ${Y2 - 70} C 60 ${Y1 - 20} 90 ${Y1} ${GX(0) - GCW / 2 - 6} ${Y1}`} fill="none" stroke={VIO} strokeWidth={9} strokeLinecap="round" markerEnd="url(#looparrow)" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
          );
        })()}
      </Stage>
      <Label x={560} y={Y2 + 120} start={L(4, 0.7)} size={52} color={VIO} center>repeats every 20 spots</Label>
      <Win from={L(1, 0.2)} to={L(2, 0.02)}>
        <Eq x={960} y={620} start={L(1, 0.35)} tex={T`3+0=3, \qquad 3+3=6 \to 6-5=1`} size={60} center />
      </Win>
      <Eq x={960} y={Y2 + 215} start={L(5, 0.6)} tex={T`\text{zeros at spots } 4, 9, 14, 19`} size={56} color={OK} center />
    </>
  );
};

// scene 10: sol1-count
const RND_Y0 = 170;
const SolCount: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const lit = [
    ...[4, 9, 14, 19].map((s, i) => ({ s, at: L(1, 0.04 + i * 0.045), color: OK })),
    ...[24, 29, 34, 39].map((s, i) => ({ s, at: L(1, 0.24 + i * 0.045), color: OK })),
    { s: 44, at: L(1, 0.7), color: OK },
    { s: 49, at: L(1, 0.84), color: OK },
  ];
  const br = (r0: number, r1: number, label: string, col: string, st: number) => {
    const y = RND_Y0 + r0 * (BCH + BG);
    const h = (r1 - r0) * (BCH + BG) - BG;
    return (
      <div key={label}>
        <div style={{ position: 'absolute', left: 432, top: y, width: 16, height: h, borderRadius: 8, background: col, opacity: ease(f, st, 10) }} />
        <div style={{ position: 'absolute', left: 60, top: y + h / 2 - 30, width: 350, textAlign: 'right', fontSize: 46, fontWeight: 900, color: col, opacity: ease(f, st, 10), whiteSpace: 'nowrap' }}>{label}</div>
      </div>
    );
  };
  return (
    <>
      <Board y0={RND_Y0} spots={50} start={0} lit={lit} tint />
      {br(0, 2, 'round 1', VIO, L(0, 0.4))}
      {br(2, 4, 'round 2', C.blue, L(0, 0.55))}
      {br(4, 5, '10 more', AMB, L(0, 0.8))}
      <Eq x={BX} y={705} start={L(2, 0.15)} tex={T`\color{#7b61ff}{4} + \color{#3c83f6}{4} + \color{#f59f0a}{2} =`} size={72} />
      {f >= L(3, 0.04) && (
        <div style={{ position: 'absolute', left: BX + 520, top: 696, transform: `scale(${pop(f, L(3, 0.04))})`, background: OK, color: '#fff', borderRadius: 999, padding: '0 54px', fontSize: 84, fontWeight: 900, height: 100, display: 'flex', alignItems: 'center', boxShadow: '0 10px 28px rgba(33,196,93,0.35)' }}>10</div>
      )}
      {f >= L(3, 0.2) && (
        <div style={{ position: 'absolute', left: BX + 800, top: 700, transform: `scale(${pop(f, L(3, 0.2))})`, background: '#fff', border: `6px solid ${OK}`, color: OK, borderRadius: 24, padding: '0 36px', fontSize: 56, fontWeight: 900, height: 92, display: 'flex', alignItems: 'center' }}>Choice C ✓</div>
      )}
      <Chime start={Math.min(scene.frames - 20, L(3, 0.9))} />
    </>
  );
};

// scene 11: sol2
const Sol2: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const col4 = (k: number, s: number) => ({ s, at: L(4, 0.28 + k * 0.075), color: OK });
  const lit = [4, 9, 14, 19, 24, 29, 34, 39, 44, 49].map((s, k) => (s === 4 ? { s, at: L(3, 0.12), color: OK } : col4(k, s)));
  const [hx1, hy1] = bpos(4, 170);
  const [hx2] = bpos(9, 170);
  const hp = ease(f, L(3, 0.45), 18);
  return (
    <>
      <Win from={0} to={L(3)}>
        <div style={{ position: 'absolute', left: 230, top: 150, display: 'flex', alignItems: 'flex-start', gap: 130, whiteSpace: 'nowrap', opacity: ease(f, L(0, 0.2), 10) }}>
          <Tex tex={T`a_{n+5} =`} size={72} />
          <div style={{ position: 'relative' }}>
            <Tex tex={T`3a_n`} size={72} />
            {f >= L(1, 0.3) && (
              <div style={{ position: 'absolute', left: 0, top: 118, opacity: ease(f, L(1, 0.5), 10), whiteSpace: 'nowrap', fontSize: 44, fontWeight: 800, color: OK }}>
                <div style={{ height: 8, borderRadius: 4, background: OK, width: 130, marginBottom: 6, transform: `scaleX(${ease(f, L(1, 0.5), 14)})`, transformOrigin: 'left' }} />
                same remainder
              </div>
            )}
          </div>
          <Tex tex="+" size={72} />
          <div style={{ position: 'relative' }}>
            <span style={{ opacity: 1 - ease(f, L(1, 0.2), 12) * 0.7 }}>
              <Tex tex={T`5a_{n+1}`} size={72} color={f >= L(1, 0.2) ? MUT : C.ink} />
            </span>
            {f >= L(1, 0.2) && (
              <div style={{ position: 'absolute', left: -10, top: 118, opacity: ease(f, L(1, 0.25), 10), whiteSpace: 'nowrap', fontSize: 44, fontWeight: 800, color: MUT }}>multiple of 5</div>
            )}
          </div>
        </div>
        <Eq x={230} y={440} start={L(2, 0.1)} tex={T`5 \mid a \ \Rightarrow\ 5 \mid 3a`} size={60} color={OK} />
        <Label x={1450} y={590} start={L(2, 0.6)} end={L(3)} size={40} color={MUT} center>3 has no factor 5</Label>
        <Eq x={230} y={560} start={L(2, 0.55)} tex={T`5 \nmid a \ \Rightarrow\ 5 \nmid 3a`} size={60} color={RED} />
      </Win>
      <Win from={L(3)}>
        <Board y0={170} spots={50} start={L(3)} lit={lit} />
        <Stage>
          {hp > 0 && (
            <path d={`M ${hx1} ${hy1 - BCH / 2 - 6} C ${hx1} ${hy1 - 90} ${hx2} ${hy1 - 90} ${hx2} ${hy1 - BCH / 2 - 6}`} fill="none" stroke={VIO} strokeWidth={9} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - hp} />
          )}
        </Stage>
        <Label x={(hx1 + hx2) / 2} y={hy1 - 145} start={L(3, 0.55)} end={L(4, 0.2)} size={52} color={VIO} center>+5</Label>
        <Label x={1000} y={690} start={L(4, 0.1)} end={L(5)} size={44} color={OK} center>spot 4 holds 15, then every 5th spot</Label>
        <Eq x={BX} y={705} start={L(5, 0.15)} tex={T`4,\ 9,\ 14,\ \dots,\ 49 \ \to\ 10 \text{ spots}`} size={60} color={C.ink} />
        <PillC x={960} y={790} start={L(6, 0.35)} bg={VIO} size={44}>Pick it when the rule shows the repeat</PillC>
      </Win>
    </>
  );
};

// scene 12: traps
const TRAPS = [
  { c: 'A', v: '0' },
  { c: 'B', v: '5' },
  { c: 'C', v: '10' },
  { c: 'D', v: '12' },
  { c: 'E', v: '25' },
];
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const verdict: Record<string, number> = { A: L(1, 0.9), D: L(3, 0.92), B: L(4, 0.92), E: L(5, 0.9) };
  const big = (c: string, v: string, s: number, e: number) => (
    <Label x={310} y={250} start={s} end={e} size={84} weight={900} color={RED}>
      <span style={{ color: MUT, fontSize: 56, marginRight: 18 }}>{c}</span>
      {v}
    </Label>
  );
  const CY = 230;
  return (
    <>
      {TRAPS.map((t, i) => {
        const ok = t.c === 'C';
        const done = ok || f >= verdict[t.c];
        return (
          <div key={t.c} style={{ position: 'absolute', left: 250 + i * 290, top: 130, width: 250, height: 76, boxSizing: 'border-box', borderRadius: 20, background: ok ? OK_S : done ? RED_S : '#fff', border: `4px solid ${ok ? OK : done ? RED : C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, fontSize: 42, fontWeight: 800, color: ok ? OK : done ? RED : C.ink }}>
            <span style={{ color: MUT, fontSize: 34 }}>{t.c}</span>
            {t.v}
            <span>{ok ? '✓' : done ? '✕' : ''}</span>
          </div>
        );
      })}
      {/* A */}
      <CardBox x={200} y={CY} w={1520} h={560} start={0} end={L(2)} />
      {big('A', '0', 4, L(2))}
      <Label x={310} y={380} start={L(0, 0.35)} end={L(2)} size={60}>far apart = neighbours?</Label>
      <Eq x={310} y={500} start={L(1, 0.3)} end={L(2)} tex={T`\gcd(15,\ 160) = 5`} size={64} color={OK} />
      <Label x={310} y={640} start={L(1, 0.6)} end={L(2)} size={50} color={RED}>far apart is not next door</Label>
      {/* D */}
      <CardBox x={200} y={CY} w={1520} h={560} start={L(2)} end={L(4)} />
      {big('D', '12', L(2, 0.05), L(4))}
      <Eq x={310} y={370} start={L(2, 0.3)} end={L(4)} tex={T`a_{n+4} = 2a_n + 3a_{n+1}`} size={58} />
      <Eq x={1060} y={370} start={L(2, 0.7)} end={L(4)} tex={T`\to\ \gcd(a_n, 3)`} size={58} />
      <Eq x={310} y={500} start={L(3, 0.2)} end={L(4)} tex={T`3 \mid a_n:\ \text{spots } 4, 8, \dots, 48 \ \to\ 12`} size={58} />
      <PillC x={960} y={650} start={L(3, 0.7)} end={L(4)} bg={RED} size={50}>wrong distance</PillC>
      {/* B */}
      <CardBox x={200} y={CY} w={1520} h={560} start={L(4)} end={L(5)} />
      {big('B', '5', L(4, 0.05), L(5))}
      <Label x={310} y={380} start={L(4, 0.3)} end={L(5)} size={54}>zeros every 10 steps?</Label>
      <Eq x={310} y={490} start={L(4, 0.5)} end={L(5)} tex={T`4,\ 14,\ 24,\ 34,\ 44 \ \to\ 5`} size={62} />
      <Label x={310} y={640} start={L(4, 0.75)} end={L(5)} size={46} color={RED}>but the zeros come every 5 steps</Label>
      {/* E */}
      <CardBox x={200} y={CY} w={1520} h={560} start={L(5)} />
      {big('E', '25', L(5, 0.05), INF)}
      <Eq x={310} y={400} start={L(5, 0.3)} tex={T`50 \div 2 = 25`} size={72} />
      <Label x={310} y={560} start={L(5, 0.55)} size={54} color={RED}>no reason behind it</Label>
    </>
  );
};

// scene 13: variant
const Variant: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return <QCard v rows={[L(0, 0.15), L(1, 0.1)]} />;
};

const Pause2: SceneComponent = ({ scene }) => (
  <>
    <QCard v compact rows={[0, 0]} />
    <Countdown scene={scene} seconds={5} x={500} y={560} tick={TICK} />
  </>
);

// scene 15: variant-answer
const VX = (k: number) => 330 + 250 * k;
const VA_TEX = ['a', 'b', 'a+b', 'a+2b', '2a+3b'];
const VAL2 = [1, 3, 4, 7, 11, 18];
const VarAnswer: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const ux = (k: number) => 330 + 310 * k;
  const lit = [2, 6, 10, 14, 18, 22, 26, 30].map((s, i) => ({ s, at: L(4, 0.08 + i * 0.075), color: OK }));
  const SX = 360;
  return (
    <>
      <Win from={0} to={L(2)}>
        {VA_TEX.map((t, k) => (
          <Tile key={k} x={ux(k)} y={430} w={290} start={L(0, 0.15 + k * 0.1)} hiColor={VIO} size={56} hi={k === 4 ? L(0, 0.6) : INF}>
            <Tex tex={t} size={58} />
          </Tile>
        ))}
        <ArcOver x1={ux(0)} x2={ux(4)} y={430 - 62} rise={180} start={L(0, 0.45)} label="4 steps" />
        <Eq x={960} y={600} start={L(1, 0.5)} tex={T`p \mid a,\ p \mid 2a+3b\ \Rightarrow\ p \mid 3b`} size={56} center />
        <Eq x={960} y={700} start={L(1, 0.8)} tex={T`\gcd(1,3)=1 \ \Rightarrow\ p = 3`} size={60} center color={OK} />
      </Win>
      <Win from={L(2)} to={L(4)}>
        {VAL2.map((v, k) => (
          <Tile key={k} x={VX(k) + 20} y={330} w={170} start={L(2, 0.04 + k * 0.08)} hi={k === 1 ? L(2, 0.7) : k === 5 ? L(2, 0.88) : INF} idx={`a_{${k + 1}}`}>
            {v}
          </Tile>
        ))}
        <Label x={VX(1) + 20} y={440} start={L(2, 0.72)} size={46} color={OK} center>spot 2</Label>
        <Label x={VX(5) + 20} y={440} start={L(2, 0.9)} size={46} color={OK} center>spot 6</Label>
        <Eq x={960} y={540} start={L(3, 0.1)} tex={T`2a + 3b \text{ has the remainder of } 2a`} size={56} center />
        <Eq x={960} y={650} start={L(3, 0.55)} tex={T`\Rightarrow\ \text{multiples of 3 every 4 steps}`} size={60} center color={OK} />
      </Win>
      <Win from={L(4)}>
        <Board y0={150} spots={30} start={L(4)} lit={lit} x0={SX + 100} />
        <Eq x={960} y={480} start={L(4, 0.5)} tex={T`2,\ 6,\ 10,\ \dots,\ 30`} size={60} center />
        {f >= L(4, 0.82) && (
          <div style={{ position: 'absolute', left: 840, top: 590, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 130, fontWeight: 900, transform: `scale(${pop(f, L(4, 0.82))})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>8</div>
        )}
      </Win>
      <Chime start={Math.min(scene.frames - 20, L(4, 0.97))} />
    </>
  );
};

// scene 16: recap
const Recap: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  return (
    <>
      <CardBox x={240} y={220} w={1440} h={420} start={4} color={VIO} />
      <div style={{ position: 'absolute', left: 240, top: 270, width: 1440, textAlign: 'center', fontSize: 74, fontWeight: 900, ...fadeUp(f, L(0, 0.12)) }}>
        Far term = <span style={{ color: VIO }}>two neighbours</span>
      </div>
      <div style={{ position: 'absolute', left: 240, top: 430, width: 1440, textAlign: 'center', fontSize: 74, fontWeight: 900, ...fadeUp(f, L(0, 0.55)) }}>
        Neighbours share <span style={{ color: OK }}>NO</span> factor
      </div>
      <SignOff start={at(scene, 1, 0.1)} text="Now go try the variant again without me!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-test': SolTest,
  'sol1-unfold': SolUnfold,
  'sol1-neighbours': SolNeighbours,
  'sol1-five': SolFive,
  'sol1-list': SolList,
  'sol1-count': SolCount,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the chain 1, 7, 8, 15, 23, 38, 61 and one arc from 1 to 38. No answer, no count, no choices.
export const Thumb: React.FC = () => {
  const tx = (k: number) => 52 + k * 92;
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Never or', <span key="t" style={{ color: RED, fontSize: 88 }}>Sometimes?</span>]}>
      <div style={{ position: 'relative', width: 660, height: 600 }}>
        <svg viewBox="0 0 660 600" style={{ position: 'absolute', inset: 0, width: 660, height: 600 }}>
          <path d={`M ${tx(0)} 360 C ${tx(0)} 60 ${tx(5)} 60 ${tx(5)} 360`} fill="none" stroke={VIO} strokeWidth={16} strokeLinecap="round" />
        </svg>
        <div style={{ position: 'absolute', left: (tx(0) + tx(5)) / 2, top: 77, transform: 'translate(-50%, 0)', background: C.bg, borderRadius: 999, padding: '0 24px', fontSize: 96, fontWeight: 900, color: VIO, whiteSpace: 'nowrap' }}>gcd?</div>
        {VALS.map((v, k) => (
          <div key={k} style={{ position: 'absolute', left: tx(k) - 42, top: 390, width: 84, height: 112, boxSizing: 'border-box', borderRadius: 18, background: '#fff', border: `6px solid ${VIO}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: v > 9 ? 50 : 62, fontWeight: 900, color: C.ink, boxShadow: '0 5px 14px rgba(30,40,80,0.12)' }}>
            {v}
          </div>
        ))}
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
void clamp;
