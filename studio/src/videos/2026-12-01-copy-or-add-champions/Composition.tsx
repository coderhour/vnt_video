import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-01-copy-or-add-champions';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary; // even spot: copy
const VIO = C.violet; // odd spot: add
const RED = C.red;
const OK = C.green;
const GOLD = '#f5b301';
const GREY = '#9aa3b5';
const tG = (s: string) => T`\textcolor{#0cc281}{${s}}`;
const tV = (s: string) => T`\textcolor{#7b61ff}{${s}}`;
const tR = (s: string) => T`\textcolor{#ef4343}{${s}}`;
const tOK = T`\;\textcolor{#21c45d}{\checkmark}`;

// f(n) from the recurrence (same as verify.py)
const fm: Record<number, number> = { 1: 1 };
const F = (n: number): number => (fm[n] ??= n % 2 === 0 ? F(n / 2) : F((n - 1) / 2) + F((n + 1) / 2));

// ---------- building blocks ----------
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = true, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      {children}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 52, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${pop(f, start)})`, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

type Part = [string, number];
const Eq: React.FC<{ x: number; y: number; parts: Part[]; size?: number; left?: boolean; end?: number }> = ({ x, y, parts, size = 60, left = false, end = INF }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${left ? '0' : '-50%'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          <Tex tex={t} size={size} />
        </span>
      ))}
    </div>
  );
};

type Kind = 'e' | 'o' | 'n';
const KC: Record<Kind, [string, string]> = { e: [GRN, '#dcf7ee'], o: [VIO, '#ece8ff'], n: [GREY, '#eceef3'] };
const kindOf = (n: number): Kind => (n % 2 === 0 ? 'e' : 'o');

/** Spot tile centered on (x, y): spot number small on top, value big. */
const Tile: React.FC<{
  x: number; y: number; spot: string | number; val?: string | number; start?: number; valAt?: number; end?: number; kind?: Kind; size?: number;
  ring?: number; dim?: [number, number]; glow?: number; vcol?: [number, string]; grey?: number;
}> = ({ x, y, spot, val, start = 0, valAt, end = INF, kind, size = 120, ring, dim, glow, vcol, grey }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const k = kind ?? (typeof spot === 'number' ? kindOf(spot) : 'n');
  const [bc, bg] = KC[k];
  let o = ease(f, start, 6) * (1 - ease(f, end - 7, 7));
  if (dim && f >= dim[0]) o *= dim[1];
  if (grey !== undefined && f >= grey) o *= 0.35;
  let sc = pop(f, start);
  if (glow !== undefined && f >= glow) sc *= 1 + 0.1 * Math.max(0, Math.sin(Math.min(1, (f - glow) / 16) * Math.PI));
  const shown = val !== undefined && f >= (valAt ?? start);
  const vc = vcol && f >= vcol[0] ? vcol[1] : C.ink;
  const glowing = glow !== undefined && f >= glow;
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, boxSizing: 'border-box', borderRadius: size * 0.2, background: bg, border: `5px solid ${bc}`, opacity: o, transform: `scale(${sc})`,
      boxShadow: glowing ? `0 0 34px 6px ${bc}88` : '0 4px 12px rgba(30,40,80,0.12)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-start' }}>
      <div style={{ fontSize: size * 0.26, lineHeight: 1.1, fontWeight: 800, color: C.muted, marginTop: 4 }}>{spot}</div>
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', fontSize: size * (String(val).length > 2 ? 0.4 : 0.5), fontWeight: 900, color: vc, marginTop: -6, transform: shown ? `scale(${pop(f, valAt ?? start)})` : undefined, opacity: shown ? 1 : 0 }}>{val}</div>
      {ring !== undefined && f >= ring && (
        <div style={{ position: 'absolute', inset: -14, borderRadius: size * 0.2 + 12, border: `8px solid ${GOLD}`, boxShadow: `0 0 24px 4px ${GOLD}99`, transform: `scale(${pop(f, ring)})` }} />
      )}
    </div>
  );
};

/** Curved (or straight, lift 0) arrow from (x1,y1) to (x2,y2). Dashed = copy, solid = add. */
const Arc: React.FC<{ x1: number; y1: number; x2: number; y2: number; lift?: number; color: string; dashed?: boolean; start: number; end?: number; w?: number }> = ({
  x1, y1, x2, y2, lift = 0, color, dashed = false, start, end = INF, w = 7,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 16);
  const cx = (x1 + x2) / 2, cy = (y1 + y2) / 2 - lift;
  const dx = x2 - cx, dy = y2 - cy, len = Math.hypot(dx, dy) || 1;
  const ux = dx / len, uy = dy / len, hs = 24;
  const bx = x2 - ux * hs * 0.8, by = y2 - uy * hs * 0.8;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: 1 - ease(f, end - 7, 7) }}>
      <path d={`M${x1},${y1} Q${cx},${cy} ${bx},${by}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" pathLength={1}
        strokeDasharray={dashed ? '0.035 0.025' : '1'} strokeDashoffset={dashed ? 0 : 1 - p} opacity={dashed ? p : 1} />
      {p > 0.85 && <polygon points={`${x2},${y2} ${x2 - ux * hs - uy * hs * 0.5},${y2 - uy * hs + ux * hs * 0.5} ${x2 - ux * hs + uy * hs * 0.5},${y2 - uy * hs - ux * hs * 0.5}`} fill={color} />}
    </svg>
  );
};

const Strike: React.FC<{ x1: number; y1: number; x2: number; y2: number; start: number; end?: number }> = ({ x1, y1, x2, y2, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 12);
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080 }}>
      <line x1={x1} y1={y1} x2={x1 + (x2 - x1) * p} y2={y1 + (y2 - y1) * p} stroke={RED} strokeWidth={10} strokeLinecap="round" />
    </svg>
  );
};

const Bracket: React.FC<{ x1: number; x2: number; y: number; color: string; start: number; end?: number; up?: boolean }> = ({ x1, x2, y, color, start, end = INF, up = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 14), d = up ? 18 : -18;
  const xe = x1 + (x2 - x1) * p;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: 1 - ease(f, end - 7, 7) }}>
      <path d={`M${x1},${y + d} L${x1},${y} L${xe},${y} L${xe},${y + d}`} fill="none" stroke={color} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

const Chain: React.FC<{ x: number; y: number; spot: string; head?: string; val?: string; start: number; valAt?: number; ring?: number; ghost?: boolean; end?: number; w?: number }> = ({ x, y, spot, head, val, start, valAt, ring, ghost, end = INF, w = 190 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const shown = val !== undefined && f >= (valAt ?? start);
  return (
    <div style={{ position: 'absolute', left: x - w / 2, top: y - 70, width: w, height: 140, boxSizing: 'border-box', borderRadius: 26, background: ghost ? '#fff' : '#fff7dc', border: `6px ${ghost ? 'dashed' : 'solid'} ${ghost ? GREY : GOLD}`, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), transform: `scale(${pop(f, start)})`,
      display: 'flex', flexDirection: 'column', alignItems: 'center', boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      <div style={{ fontSize: 34, fontWeight: 800, color: C.muted, marginTop: 6 }}>{head ?? (spot ? `spot ${spot}` : 'value')}</div>
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', fontSize: 60, fontWeight: 900, color: shown ? C.ink : '#c3c8d4', transform: shown ? `scale(${pop(f, valAt ?? start)})` : undefined }}>{shown ? val : '?'}</div>
      {ring !== undefined && f >= ring && <div style={{ position: 'absolute', inset: -14, borderRadius: 36, border: `8px solid ${GOLD}`, boxShadow: `0 0 24px 4px ${GOLD}99`, transform: `scale(${pop(f, ring)})` }} />}
    </div>
  );
};

const lateCue = (s: Scene, i: number, back: number) => s.lines[i].from + Math.max(2, s.lines[i].frames - back);

// ---------- question card + choices ----------
const QCard: React.FC<{ starts: number[]; marks?: [number, number]; limit?: number; tags?: boolean }> = ({ starts, marks = [INF, INF], limit = 100, tags = false }) => {
  const f = useCurrentFrame();
  const rows = [
    <Tex key="a" tex={T`f(1)=1`} size={62} />,
    <Tex key="b" tex={tG(T`f(2n)=f(n)`)} size={62} />,
    <Tex key="c" tex={tV(T`f(2n+1)=f(n)+f(n+1)`)} size={62} />,
    <div key="d" style={{ fontSize: 52, fontWeight: 700, display: 'flex', gap: 12, alignItems: 'center' }}>
      <span>Find the</span>
      <Mark on={marks[0]}>largest</Mark>
      <Mark on={marks[1]}><Tex tex={T`f(n),\ 1\le n\le ${String(limit)}`} size={56} /></Mark>
    </div>,
  ];
  return (
    <>
      <div style={{ position: 'absolute', left: 60, top: 150, width: 1180, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, starts[0], 10) }}>
        {rows.map((r, i) => (
          <div key={i} style={{ ...fadeUp(f, starts[i], 12), height: 112, display: 'flex', alignItems: 'center', whiteSpace: 'nowrap' }}>{r}</div>
        ))}
      </div>
      {tags && (
        <>
          <Label x={1290} y={150 + 14 + 112 + 30} start={starts[1] + 6} size={50} color={GRN} center={false}>even spot: copy</Label>
          <Label x={1290} y={150 + 14 + 224 + 30} start={starts[2] + 6} size={50} color={VIO} center={false}>odd spot: add</Label>
        </>
      )}
    </>
  );
};

const VALS = ['13', '17', '19', '21', '34'];
const ChoiceRow: React.FC<{ cx: number; y: number; starts: number[]; hl?: { i: number; from: number; to?: number; color: string } }> = ({ cx, y, starts, hl }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: cx - 700, width: 1400, top: y, display: 'flex', justifyContent: 'center', gap: 22 }}>
      {VALS.map((v, i) => {
        const lit = hl && hl.i === i && f >= hl.from && f < (hl.to ?? INF);
        return (
          <div key={i} style={{ ...fadeUp(f, starts[i], 10), background: C.card, border: `5px solid ${lit ? hl!.color : 'transparent'}`, borderRadius: 18, padding: '8px 24px', fontSize: 52, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', display: 'flex', alignItems: 'center', gap: 10, whiteSpace: 'nowrap', color: lit ? hl!.color : C.ink }}>
            <span style={{ color: C.muted, fontSize: 38 }}>{'ABCDE'[i]}</span>
            {v}
          </div>
        );
      })}
    </div>
  );
};
const allAt = (n: number, s = 0) => Array.from({ length: n }, () => s);

// ---------- intro ----------
const IX = (i: number) => 200 + i * 150; // spots 1..8 -> i 0..7
const Intro: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const f = useCurrentFrame();
  const y = 380;
  const copyAt = at(scene, 0, 0.3), addAt = at(scene, 0, 0.65);
  const pulse = f >= L2 ? 1 + 0.08 * Math.sin(((f - L2) / 20) * Math.PI) : 1;
  return (
    <>
      {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
        <Tile key={n} x={IX(n - 1)} y={y} spot={n} val={F(n)} start={2 + n} />
      ))}
      <Label x={1400} y={y - 36} start={14} size={72} color={C.muted}>…</Label>
      <div style={{ position: 'absolute', left: 1640 - 100, top: y - 100, width: 200, height: 200, boxSizing: 'border-box', borderRadius: 36, background: '#fff7dc', border: `7px solid ${GOLD}`, display: 'flex', flexDirection: 'column', alignItems: 'center', transform: `scale(${pop(f, 16) * pulse})`, boxShadow: f >= L2 ? `0 0 40px 8px ${GOLD}88` : 'none' }}>
        <div style={{ fontSize: 40, fontWeight: 800, color: C.muted, marginTop: 8 }}>spot 100</div>
        <div style={{ fontSize: 100, fontWeight: 900, color: GOLD, lineHeight: 1.1 }}>?</div>
      </div>
      {[[1, 2], [2, 4], [3, 6], [4, 8]].map(([a, b], i) => (
        <Arc key={b} x1={IX(a - 1)} y1={y - 64} x2={IX(b - 1)} y2={y - 64} lift={110 + (b - a) * 25} color={GRN} dashed start={copyAt + i * 5} />
      ))}
      {[[1, 2, 3], [2, 3, 5], [3, 4, 7]].flatMap(([a, b, c], i) => [
        <Arc key={`${c}a`} x1={IX(a - 1)} y1={y + 64} x2={IX(c - 1)} y2={y + 64} lift={-(110 + (c - a) * 25)} color={VIO} start={addAt + i * 6} />,
        <Arc key={`${c}b`} x1={IX(b - 1)} y1={y + 64} x2={IX(c - 1)} y2={y + 64} lift={-(110 + (c - b) * 25)} color={VIO} start={addAt + i * 6} />,
      ])}
      <Label x={1500} y={140} start={copyAt} size={52} color={GRN}>even spots copy</Label>
      <Label x={IX(4)} y={640} start={addAt} size={52} color={VIO}>odd spots add</Label>
      <Chip x={1560} y={640} start={L2 + 6} color={GOLD} size={64}>max = ?</Chip>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const st = [0, 4, 8, 12].map((d) => at(scene, 0, 0) + d);
  const cs = [18, 21, 24, 27, 30].map((d) => at(scene, 0, 0) + d);
  return (
    <>
      <QCard starts={st} tags marks={[at(scene, 3, 0.35), at(scene, 3, 0.55)]} />
      <ChoiceRow cx={960} y={740} starts={cs} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const [L1, L2] = [0, 1].map((i) => at(scene, i));
  const f = useCurrentFrame();
  return (
    <>
      <Win from={0} to={INF}>
        <Label x={960} y={150} start={at(scene, 0, 0.1)} size={72}>
          <Mark on={at(scene, 0, 0.35)}>the BIGGEST value</Mark>
        </Label>
        <Chip x={700} y={330} start={at(scene, 0, 0.5)} color={GREY} soft size={64}>
          <Tex tex={T`f(100)`} size={64} />
        </Chip>
        <Strike x1={560} y1={350} x2={840} y2={305} start={at(scene, 0, 0.75)} />
        <Label x={1130} y={298} start={at(scene, 0, 0.78)} size={52} color={RED} center={false}>not this</Label>
      </Win>
      <Win from={L2} to={INF}>
        {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
          <Tile key={n} x={330 + (n - 1) * 180} y={560} spot={n} val={F(n)} start={L2 + n} dim={n % 2 === 0 ? [L2 + 20, 0.3] : undefined} glow={n % 2 === 1 ? L2 + 24 : undefined} />
        ))}
        <Label x={960} y={700} start={at(scene, 1, 0.55)} size={56} color={VIO}>new values only at odd spots</Label>
      </Win>
      <div style={{ display: 'none' }}>{f + L1}</div>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard starts={allAt(4)} />
    <ChoiceRow cx={650} y={740} starts={allAt(5)} />
    <Countdown scene={scene} seconds={5} x={1600} y={520} tick={TICK} />
  </>
);

// ---------- solution 1: table ----------
const TX = (i: number) => 200 + i * 190;
const Table: SceneComponent = ({ scene }) => {
  const yA = 300, yB = 520;
  const pos = (n: number): [number, number] => (n <= 8 ? [TX(n - 1), yA] : [TX(n - 9), yB]);
  const fillAt: number[] = [0, at(scene, 0, 0.2), at(scene, 0, 0.7), at(scene, 1, 0.85), at(scene, 2, 0.35), at(scene, 2, 0.9)];
  for (let n = 6; n <= 16; n++) fillAt[n] = at(scene, 3, 0.12) + (n - 6) * 8;
  const arrEnd = at(scene, 3, 0.02);
  const top = (n: number): [number, number] => [pos(n)[0], pos(n)[1] - 66];
  return (
    <>
      {Array.from({ length: 16 }, (_, i) => i + 1).map((n) => (
        <Tile key={n} x={pos(n)[0]} y={pos(n)[1]} spot={n} val={F(n)} start={0} valAt={fillAt[n] ?? 0} />
      ))}
      <Arc x1={top(1)[0]} y1={top(1)[1]} x2={top(2)[0]} y2={top(2)[1]} lift={90} color={GRN} dashed start={at(scene, 0, 0.6)} end={arrEnd} />
      <Arc x1={top(1)[0]} y1={top(1)[1]} x2={top(3)[0]} y2={top(3)[1]} lift={150} color={VIO} start={at(scene, 1, 0.3)} end={arrEnd} />
      <Arc x1={top(2)[0]} y1={top(2)[1]} x2={top(3)[0]} y2={top(3)[1]} lift={90} color={VIO} start={at(scene, 1, 0.35)} end={arrEnd} />
      <Arc x1={top(2)[0]} y1={top(2)[1]} x2={top(4)[0]} y2={top(4)[1]} lift={150} color={GRN} dashed start={at(scene, 2, 0.15)} end={arrEnd} />
      <Arc x1={top(2)[0]} y1={top(2)[1]} x2={top(5)[0]} y2={top(5)[1]} lift={200} color={VIO} start={at(scene, 2, 0.6)} end={arrEnd} />
      <Arc x1={top(3)[0]} y1={top(3)[1]} x2={top(5)[0]} y2={top(5)[1]} lift={90} color={VIO} start={at(scene, 2, 0.65)} end={arrEnd} />
      <Win from={at(scene, 1, 0.4)} to={at(scene, 2, 0)}>
        <Eq x={960} y={690} parts={[[T`1+1=2`, at(scene, 1, 0.45)]]} size={72} />
      </Win>
      <Win from={at(scene, 2, 0.6)} to={at(scene, 3, 0)}>
        <Eq x={960} y={690} parts={[[T`1+2=3`, at(scene, 2, 0.65)]]} size={72} />
      </Win>
    </>
  );
};

// ---------- solution 1: blocks ----------
const BCOL = ['#3c83f6', '#f59f0a', '#e0529c', '#14a3b8'];
const Blocks: SceneComponent = ({ scene }) => {
  const yA = 260, yB = 560;
  const pos = (n: number): [number, number] => (n <= 8 ? [TX(n - 1), yA] : [TX(n - 9), yB]);
  const L3 = at(scene, 4, 0);
  const brAt = [at(scene, 0, 0.55), at(scene, 1, 0.1), at(scene, 1, 0.38), at(scene, 1, 0.65)];
  const lbAt = [at(scene, 1, 0.08), at(scene, 1, 0.35), at(scene, 1, 0.6), at(scene, 1, 0.85)];
  const champ = [1, 3, 5, 7, 11, 13];
  const ringAt = at(scene, 2, 0.45);
  const lab = (x: number, y: number, t: string, c: number, s: number) => (
    <Label key={t + y} x={x} y={y} start={s} end={L3} size={52} color={BCOL[c]}>{t}</Label>
  );
  return (
    <>
      <Win from={0} to={L3}>
        {Array.from({ length: 16 }, (_, i) => i + 1).map((n) => (
          <Tile key={n} x={pos(n)[0]} y={pos(n)[1]} spot={n} val={F(n)} start={0} ring={champ.includes(n) ? ringAt : undefined} grey={n === 16 ? at(scene, 0, 0.6) : undefined} />
        ))}
        <Bracket x1={TX(0) - 60} x2={TX(0) + 60} y={yA + 90} color={BCOL[0]} start={brAt[0]} />
        <Bracket x1={TX(1) - 60} x2={TX(2) + 60} y={yA + 90} color={BCOL[1]} start={brAt[1]} />
        <Bracket x1={TX(3) - 60} x2={TX(6) + 60} y={yA + 90} color={BCOL[2]} start={brAt[2]} />
        <Bracket x1={TX(7) - 60} x2={TX(7) + 60} y={yA + 90} color={BCOL[3]} start={brAt[3]} />
        <Bracket x1={TX(0) - 60} x2={TX(6) + 60} y={yB + 90} color={BCOL[3]} start={brAt[3] + 6} />
        {lab(TX(0), yA + 100, '1', 0, lbAt[0])}
        {lab((TX(1) + TX(2)) / 2, yA + 100, '2–3', 1, lbAt[1])}
        {lab((TX(3) + TX(6)) / 2, yA + 100, '4–7', 2, lbAt[2])}
        {lab(TX(7), yA + 100, '8–', 3, lbAt[3])}
        {lab((TX(0) + TX(6)) / 2, yB + 100, '8–15', 3, lbAt[3])}
      </Win>
      <Win from={L3} to={INF}>
        <Label x={60} y={262} start={L3 + 4} size={48} color={C.muted} center={false}>champion values</Label>
        {[1, 2, 3, 5].map((v, i) => (
          <Chain key={v} x={620 + i * 270} y={290} spot="" head="value" val={String(v)} start={L3 + 8 + i * 8} w={190} />
        ))}
        <Label x={960} y={400} start={at(scene, 4, 0.55)} size={72} color={GOLD}>Fibonacci!</Label>
      </Win>
      <Win from={at(scene, 5, 0)} to={INF}>
        <Label x={60} y={562} start={at(scene, 5, 0.05)} size={48} color={C.muted} center={false}>champion spots</Label>
        {[1, 3, 5, 11].map((v, i) => (
          <Chain key={v} x={620 + i * 270} y={590} spot={String(v)} head="spot" val={String(v)} start={at(scene, 5, 0.3 + i * 0.15)} w={190} />
        ))}
        {[['×2+1', 0], ['×2−1', 1], ['×2+1', 2]].map(([t, i]) => (
          <Label key={String(i)} x={620 + (Number(i) + 0.5) * 270} y={700} start={at(scene, 6, 0.1 + Number(i) * 0.25)} size={56} color={GOLD}>{t}</Label>
        ))}
        {[0, 1, 2].map((i) => (
          <Arc key={i} x1={620 + i * 270 + 100} y1={590} x2={620 + (i + 1) * 270 - 104} y2={590} color={GOLD} start={at(scene, 6, 0.08 + i * 0.25)} />
        ))}
      </Win>
    </>
  );
};

// ---------- solution 1: chain ----------
const CX = (i: number) => 150 + i * 232;
const CHAIN: [string, string][] = [['1', '1'], ['3', '2'], ['5', '3'], ['11', '5'], ['21', '8'], ['43', '13'], ['85', '21'], ['171', '34']];
const SolChain: SceneComponent = ({ scene }) => {
  const [L1, L2, L3, L4, L5, L6, L7, L8] = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => at(scene, i));
  const y = 215;
  const startAt = [0, 0, 0, 0, at(scene, 0, 0.5), at(scene, 2, 0.05), at(scene, 3, 0.05), at(scene, 5, 0.3)];
  const valAt = [0, 0, 0, 0, at(scene, 1, 0.9), at(scene, 2, 0.9), at(scene, 3, 0.9), INF];
  const rowY = [380, 490, 600, 710];
  const row = (i: number, tex: string, s: number, e: number, size = 60) => <Eq key={tex} x={150} y={rowY[i]} left parts={[[tex, s]]} size={size} end={e} />;
  return (
    <>
      {CHAIN.slice(0, 7).map(([s, v], i) => (
        <Chain key={s} x={CX(i)} y={y} spot={s} val={v} start={startAt[i]} valAt={valAt[i]} ring={i === 6 ? at(scene, 6, 0.4) : undefined} w={200} />
      ))}
      <Chain x={CX(7)} y={y} spot="171" start={L6 + 6} ghost w={200} />
      <Strike x1={CX(7) - 90} y1={y + 70} x2={CX(7) + 90} y2={y - 70} start={at(scene, 5, 0.5)} />
      <Win from={L1} to={L2}>
        {row(0, T`11\times2-1=21`, at(scene, 0, 0.3), INF, 72)}
      </Win>
      <Win from={L2} to={L3}>
        {row(0, T`f(21)=f(10)+f(11)`, at(scene, 1, 0.1), INF)}
        {row(1, T`f(10)=f(5)=3`, at(scene, 1, 0.4), INF)}
        {row(2, T`=3+5=8`, at(scene, 1, 0.7), INF)}
      </Win>
      <Win from={L3} to={L4}>
        {row(0, T`43=21\times2+1`, at(scene, 2, 0.05), INF)}
        {row(1, T`f(43)=f(21)+f(22)`, at(scene, 2, 0.2), INF)}
        {row(2, T`=f(21)+f(11)`, at(scene, 2, 0.45), INF)}
        {row(3, T`=8+5=13`, at(scene, 2, 0.7), INF)}
        <Eq x={1000} y={rowY[1] + 4} left parts={[[tG(T`f(22)=f(11)`), at(scene, 2, 0.3)]]} size={52} />
      </Win>
      <Win from={L4} to={L5}>
        {row(0, T`85=43\times2-1`, at(scene, 3, 0.05), INF)}
        {row(1, T`f(85)=f(42)+f(43)`, at(scene, 3, 0.2), INF)}
        {row(2, T`=f(21)+f(43)`, at(scene, 3, 0.45), INF)}
        {row(3, T`=8+13=21`, at(scene, 3, 0.7), INF)}
        <Eq x={1000} y={rowY[1] + 4} left parts={[[tG(T`f(42)=f(21)`), at(scene, 3, 0.3)]]} size={52} />
      </Win>
      <Win from={L5} to={L6}>
        {['3+5=8', '5+8=13', '8+13=21'].map((t, i) => (
          <Eq key={t} x={400 + i * 560} y={470} parts={[[tV(t), at(scene, 4, 0.1 + i * 0.25)]]} size={72} />
        ))}
        <Label x={960} y={600} start={at(scene, 4, 0.7)} size={56} color={GOLD}>add the last two</Label>
      </Win>
      <Win from={L6} to={L7}>
        <Eq x={960} y={470} parts={[[tR(T`171>100`), at(scene, 5, 0.55)]]} size={88} />
      </Win>
      <Win from={L7} to={INF}>
        <Bracket x1={CX(6) - 100} x2={CX(6) + 100} y={y + 100} color={GOLD} start={at(scene, 6, 0.1)} />
        <Label x={CX(6)} y={y + 130} start={at(scene, 6, 0.15)} size={52} color={GOLD}>64–127</Label>
      </Win>
      <Win from={L8} to={INF}>
        <Label x={960} y={470} start={L8 + 4} size={72} color={C.ink}>Choice D</Label>
        <Answer x={960} y={660} value="21" start={lateCue(scene, 7, 0)} chime={CHIME} />
      </Win>
    </>
  );
};

// ---------- solution 2: pairs ----------
const Pairs: SceneComponent = ({ scene }) => {
  const [L1, L2, L3, L4, L5] = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  const py = 320, cy = 560, s = 140;
  const px = [800, 1000];
  const lx = [420, 620], rx = [1200, 1400];
  const keep = at(scene, 4, 0.3);
  const gx: [number, string] = [keep, GRN];
  return (
    <>
      <Win from={0} to={INF}>
        <Label x={960} y={150} start={at(scene, 0, 0.1)} size={64}>
          Prove: <Tex tex={T`f(n)\le21,\ n\le100`} size={60} />
        </Label>
      </Win>
      <Tile x={px[0]} y={py} spot="n" val="x" kind="n" size={s} start={L2} vcol={gx} />
      <Tile x={px[1]} y={py} spot="n+1" val="y" kind="n" size={s} start={L2 + 8} vcol={gx} />
      <Tile x={lx[0]} y={cy} spot="2n" val="x" kind="e" size={s} start={L3 + 10} vcol={gx} />
      <Tile x={lx[1]} y={cy} spot="2n+1" val="x+y" kind="o" size={s} start={L3 + 18} vcol={[keep, VIO]} />
      <Tile x={rx[0]} y={cy} spot="2n+1" val="x+y" kind="o" size={s} start={L4 + 10} vcol={[keep, VIO]} />
      <Tile x={rx[1]} y={cy} spot="2n+2" val="y" kind="e" size={s} start={L4 + 18} vcol={gx} />
      <Arc x1={px[0] - 20} y1={py + 74} x2={lx[0] + 10} y2={cy - 78} color={GRN} dashed start={L3 + 4} />
      <Arc x1={px[0] + 10} y1={py + 74} x2={lx[1] - 10} y2={cy - 78} color={VIO} start={L3 + 8} />
      <Arc x1={px[1] - 10} y1={py + 74} x2={lx[1] + 20} y2={cy - 78} color={VIO} start={L3 + 12} />
      <Arc x1={px[0] + 10} y1={py + 74} x2={rx[0] - 20} y2={cy - 78} color={VIO} start={L4 + 4} />
      <Arc x1={px[1] - 10} y1={py + 74} x2={rx[0] + 10} y2={cy - 78} color={VIO} start={L4 + 8} />
      <Arc x1={px[1] + 20} y1={py + 74} x2={rx[1] - 10} y2={cy - 78} color={GRN} dashed start={L4 + 12} />
      <Label x={(lx[0] + lx[1]) / 2} y={cy + 90} start={L3 + 20} size={52} color={C.muted}>pair at 2n</Label>
      <Label x={(rx[0] + rx[1]) / 2} y={cy + 90} start={L4 + 20} size={52} color={C.muted}>pair at 2n+1</Label>
      <Chip x={960} y={772} start={L5 + 6} color={C.ink} soft size={56}>keep one, make one sum</Chip>
    </>
  );
};

// ---------- solution 2: limits ----------
const LADDER: [string, string, string][] = [['1', '1', '1'], ['2–3', '2', '1'], ['4–7', '3', '2'], ['8–15', '5', '3'], ['16–31', '8', '5'], ['32–63', '13', '8'], ['64–127', '21', '13']];
const Limits: SceneComponent = ({ scene }) => {
  const [L1, L2, L3, L4, L5, L6, L7] = [0, 1, 2, 3, 4, 5, 6].map((i) => at(scene, i));
  const f = useCurrentFrame();
  const colX = [1050, 1380, 1700];
  const rowAt = (i: number) => (i === 0 ? at(scene, 2, 0.6) : at(scene, 3, 0.04 + (i - 1) * 0.14));
  const tableEnd = L5;
  const glow = at(scene, 3, 0.88);
  const hdr = (t: string, x: number, c: string, s: number) => <Label key={t} x={x} y={150} start={s} end={tableEnd} size={48} color={c}>{t}</Label>;
  return (
    <>
      <Win from={0} to={tableEnd}>
        <Eq x={80} y={240} left parts={[[tG(T`\text{new bigger}=x+y`), at(scene, 0, 0.15)]]} size={56} />
        <Eq x={80} y={390} left parts={[[tV(T`\text{new smaller}\in\{x,y\}`), at(scene, 1, 0.15)]]} size={56} />
        <Eq x={80} y={560} left parts={[[T`\text{bigger}+\text{smaller}`, at(scene, 3, 0.1)]]} size={52} />
        <Eq x={80} y={640} left parts={[[T`=\text{next bigger}`, at(scene, 3, 0.2)]]} size={52} />
        {hdr('block', colX[0], C.muted, at(scene, 1, 0.5))}
        {hdr('bigger ≤', colX[1], GRN, at(scene, 1, 0.6))}
        {hdr('smaller ≤', colX[2], VIO, at(scene, 1, 0.7))}
        {LADDER.map(([b, big, sm], i) => {
          const y = 230 + i * 84, s = rowAt(i);
          if (f < s) return null;
          const hi = f >= glow && i >= 0;
          return (
            <div key={b} style={{ position: 'absolute', left: 0, top: y, width: 1920, opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 12}px)` }}>
              <div style={{ position: 'absolute', left: colX[0], transform: 'translateX(-50%)', fontSize: 52, fontWeight: 800, whiteSpace: 'nowrap' }}>{b}</div>
              <div style={{ position: 'absolute', left: colX[1], transform: 'translateX(-50%)', fontSize: 56, fontWeight: 900, color: GRN, background: hi ? 'rgba(245,179,1,0.25)' : 'transparent', borderRadius: 14, padding: '0 26px' }}>{big}</div>
              <div style={{ position: 'absolute', left: colX[2], transform: 'translateX(-50%)', fontSize: 52, fontWeight: 800, color: VIO }}>{sm}</div>
            </div>
          );
        })}
      </Win>
      <Win from={L5} to={L6}>
        <NumLine start={L5} dot={at(scene, 4, 0.55)} />
      </Win>
      <Win from={L6} to={INF}>
        <div style={{ position: 'absolute', left: 960 - 330, top: 190, width: 660, height: 150, boxSizing: 'border-box', border: `8px solid ${OK}`, borderRadius: 28, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, at(scene, 5, 0.1))})` }}>
          <Tex tex={T`f(n)\le21`} size={88} />
        </div>
        <Eq x={960} y={400} parts={[[T`f(85)=21` + tOK, at(scene, 5, 0.6)]]} size={72} />
      </Win>
      <Win from={L7} to={INF}>
        <div style={{ position: 'absolute', left: 960 - 520, top: 560, width: 1040, height: 150, boxSizing: 'border-box', background: '#fff', border: `6px solid ${VIO}`, borderRadius: 32, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 60, fontWeight: 900, color: VIO, transform: `scale(${pop(f, at(scene, 6, 0.55))})`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
          Pattern looks right? Prove it.
        </div>
      </Win>
    </>
  );
};

const NumLine: React.FC<{ start: number; dot: number }> = ({ start, dot }) => {
  const f = useCurrentFrame();
  const x0 = 200, x1 = 1700, X = (n: number) => x0 + ((n - 1) / 127) * (x1 - x0);
  const y = 520;
  const segs = [1, 2, 4, 8, 16, 32, 64, 128];
  const p = ease(f, start + 4, 20);
  return (
    <>
      {segs.slice(0, 7).map((a, i) => (
        <div key={a} style={{ position: 'absolute', left: X(a), top: y - 18, width: Math.max(4, (X(segs[i + 1]) - X(a)) * p - 3), height: 36, background: i % 2 === 0 ? '#bcd3fb' : '#f7d58a', borderRadius: 6 }} />
      ))}
      <Label x={X(1)} y={y + 30} start={start + 6} size={52}>1</Label>
      <Label x={X(128)} y={y + 30} start={start + 6} size={52}>128</Label>
      <Label x={X(100)} y={y + 30} start={dot} size={52} color={GOLD}>100</Label>
      {f >= dot && <div style={{ position: 'absolute', left: X(100) - 6, top: y - 54, width: 12, height: 108, background: GOLD, borderRadius: 6, transform: `scaleY(${pop(f, dot)})` }} />}
      <Bracket x1={X(1)} x2={X(128)} y={y - 110} color={C.ink} start={start + 10} up />
      <Label x={960} y={y - 290} start={dot} size={60}>
        <Tex tex={T`n\le100<128`} size={64} />
      </Label>
      <Label x={960} y={y - 205} start={dot + 10} size={52} color={C.muted}>first 7 blocks</Label>
    </>
  );
};

// ---------- traps ----------
const Card: React.FC<{ start: number; end?: number; color: string; head: string; children: React.ReactNode }> = ({ start, end = INF, color, head, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: 960 - 650, top: 330, width: 1300, height: 420, boxSizing: 'border-box', background: '#fff', border: `8px solid ${color}`, borderRadius: 36, boxShadow: '0 8px 30px rgba(30,40,80,0.10)', transform: `scale(${pop(f, start)})`, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)) }}>
      <div style={{ position: 'absolute', left: 36, top: -40, background: color, color: '#fff', borderRadius: 999, padding: '4px 30px', fontSize: 52, fontWeight: 900 }}>{head}</div>
    </div>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const [L1, L2, L3, L4, L5, L6, L7] = [0, 1, 2, 3, 4, 5, 6].map((i) => at(scene, i));
  const hl = (i: number, from: number, to: number) => ({ i, from, to, color: RED });
  const cur = (f: number) => (f >= L7 ? null : f >= L6 ? 4 : f >= L4 ? 2 : f >= L3 ? 1 : 0);
  const f = useCurrentFrame();
  const c = cur(f);
  const cardT = (start: number, end: number, color: string, head: string, big: string, sub1: string, s1: number, sub2?: string, s2?: number) => (
    <>
      <Card start={start} end={end} color={color} head={head}>{null}</Card>
      <Win from={start} to={end}>
        <Eq x={960} y={400} parts={[[big, start + 6]]} size={92} />
        <Label x={960} y={540} start={s1} size={56} color={C.ink}>{sub1}</Label>
        {sub2 && s2 !== undefined && <Label x={960} y={630} start={s2} size={56} color={color}>{sub2}</Label>}
      </Win>
    </>
  );
  return (
    <>
      <ChoiceRow cx={960} y={150} starts={allAt(5)} hl={c === null ? undefined : hl(c, c === 0 ? 0 : c === 1 ? L3 : c === 2 ? L4 : L6, INF)} />
      {cardT(L1, L3, RED, 'Choice A', T`f(43)=13`, 'the biggest for n ≤ 64', at(scene, 0, 0.6), 'stopped one block early', L2 + 6)}
      {cardT(L3, L4, RED, 'Choice B', T`f(77)=17`, 'a real value, but 17 < 21', at(scene, 2, 0.5), undefined)}
      {cardT(L4, L6, RED, 'Choice C', T`f(83)=19`, 'so close to 85', at(scene, 3, 0.5), 'but 85 itself gives 21', at(scene, 4, 0.5))}
      {cardT(L6, L7, RED, 'Choice E', T`f(171)=34`, '171 > 100, past the range', at(scene, 5, 0.5), undefined)}
      <Strike x1={540} y1={485} x2={1380} y2={450} start={at(scene, 5, 0.6)} end={L7} />
      <Card start={L7} color={GREY} head="not a choice">{null}</Card>
      <Win from={L7} to={INF}>
        <Eq x={960} y={420} parts={[[T`f(100)=f(50)=f(25)=7`, at(scene, 6, 0.3)]]} size={72} />
        <Label x={960} y={560} start={at(scene, 6, 0.5)} size={56} color={C.muted}>spot 100 just copies 25</Label>
      </Win>
    </>
  );
};

// ---------- variant ----------
const VariantQ: SceneComponent = ({ scene }) => (
  <QCard starts={[at(scene, 0, 0.05), at(scene, 0, 0.3), at(scene, 0, 0.55), at(scene, 1, 0.05)]} limit={200} marks={[at(scene, 1, 0.4), at(scene, 1, 0.55)]} />
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <QCard starts={allAt(4)} limit={200} />
    <Countdown scene={scene} seconds={5} x={1600} y={520} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const [L1, L2, L3, L4] = [0, 1, 2, 3].map((i) => at(scene, i));
  const y = 215;
  const xs = [300, 620, 940, 1260, 1580];
  const f = useCurrentFrame();
  return (
    <>
      <Label x={xs[0]} y={y - 40} start={0} size={72} color={C.muted}>…</Label>
      <Chain x={xs[1]} y={y} spot="21" val="8" start={0} w={200} />
      <Chain x={xs[2]} y={y} spot="43" val="13" start={0} w={200} />
      <Chain x={xs[3]} y={y} spot="85" val="21" start={0} w={200} />
      <Chain x={xs[4]} y={y} spot="171" val="34" start={at(scene, 0, 0.6)} valAt={at(scene, 2, 0.9)} w={200} />
      <Eq x={150} y={330} left parts={[[T`85\times2+1=171`, at(scene, 0, 0.45)]]} size={60} />
      <Eq x={150} y={420} left parts={[[T`171\le200` + tOK, at(scene, 1, 0.1)]]} size={60} />
      <Eq x={150} y={510} left parts={[[T`f(171)=f(85)+f(86)`, at(scene, 1, 0.5)]]} size={60} />
      <Eq x={150} y={600} left parts={[[T`f(86)=f(43)=13`, at(scene, 2, 0.15)]]} size={60} />
      <Eq x={150} y={690} left parts={[[T`=21+13=34`, at(scene, 2, 0.6)]]} size={60} />
      <Win from={L4} to={INF}>
        <div style={{ position: 'absolute', left: 1050, top: 400, width: 800, height: 110, boxSizing: 'border-box', background: '#fff', border: `5px solid ${GOLD}`, borderRadius: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16, fontSize: 52, fontWeight: 900, transform: `scale(${pop(f, at(scene, 3, 0.1))})` }}>
          128–255 <span style={{ color: C.muted }}>|</span> bigger ≤ 34
        </div>
        <Answer x={1450} y={680} value="34" start={lateCue(scene, 3, 0)} chime={CHIME} />
      </Win>
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cards: [string, string, number][] = [
    ['Even spots copy → champions at odd spots', GRN, at(scene, 0, 0.1)],
    ['spots: ×2 ± 1  ·  values: Fibonacci', GOLD, at(scene, 1, 0.1)],
    ['check the range!', RED, at(scene, 2, 0.1)],
  ];
  return (
    <>
      {cards.map(([t, c, s], i) => f >= s && (
        <div key={t} style={{ position: 'absolute', left: 960 - 780, top: 190 + i * 210, width: 1560, height: 160, boxSizing: 'border-box', background: '#fff', border: `7px solid ${c}`, borderRadius: 36, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 66, fontWeight: 900, color: C.ink, whiteSpace: 'nowrap', transform: `scale(${pop(f, s)})`, opacity: ease(f, s, 6), boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
          {t}
        </div>
      ))}
      <SignOff start={at(scene, 3, 0.1)} text="Happy solving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-table': Table,
  'sol1-blocks': Blocks,
  'sol1-chain': SolChain,
  'sol2-pairs': Pairs,
  'sol2-limits': Limits,
  traps: Traps,
  'variant-q': VariantQ,
  try2: Pause2,
  'variant-a': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// ---------- thumbnail ----------
const TS = 130;
const tx = (i: number) => 95 + i * 150;
const TY1 = 150, TY2 = 350;
const tileT = (n: number, x: number, y: number) => {
  const k = kindOf(n);
  return (
    <g key={n}>
      <rect x={x - TS / 2} y={y - TS / 2} width={TS} height={TS} rx={26} fill={KC[k][1]} stroke={KC[k][0]} strokeWidth={7} />
      <text x={x} y={y - 30} fontSize={30} fontWeight={800} textAnchor="middle" dominantBaseline="middle" fill={C.muted}>{n}</text>
      <text x={x} y={y + 18} fontSize={70} fontWeight={900} textAnchor="middle" dominantBaseline="middle" fill={C.ink}>{F(n)}</text>
    </g>
  );
};
const curve = (x1: number, y1: number, x2: number, y2: number, lift: number, col: string, dashed: boolean) => {
  const cx = (x1 + x2) / 2, cy = (y1 + y2) / 2 - lift;
  const dx = x2 - cx, dy = y2 - cy, len = Math.hypot(dx, dy), ux = dx / len, uy = dy / len;
  return (
    <g key={`${x1}${y1}${x2}${y2}`}>
      <path d={`M${x1},${y1} Q${cx},${cy} ${x2 - ux * 16},${y2 - uy * 16}`} fill="none" stroke={col} strokeWidth={9} strokeLinecap="round" strokeDasharray={dashed ? '16 12' : undefined} />
      <polygon points={`${x2},${y2} ${x2 - ux * 30 - uy * 15},${y2 - uy * 30 + ux * 15} ${x2 - ux * 30 + uy * 15},${y2 - uy * 30 - ux * 15}`} fill={col} />
    </g>
  );
};
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Which Spot', <span key="u" style={{ color: VIO }}>Wins?</span>]}>
    <svg width={640} height={680} viewBox="0 0 640 680">
      {[1, 2, 3, 4].map((n) => tileT(n, tx(n - 1), TY1))}
      {[5, 6, 7, 8].map((n) => tileT(n, tx(n - 5), TY2))}
      {curve(tx(0), TY1 - 68, tx(1), TY1 - 68, 70, GRN, true)}
      {curve(tx(1), TY1 - 68, tx(3), TY1 - 68, 110, GRN, true)}
      {curve(tx(0), TY1 - 68, tx(2), TY1 - 68, 110, VIO, false)}
      {curve(tx(1), TY1 - 68, tx(2), TY1 - 68, 70, VIO, false)}
      <rect x={60} y={500} width={520} height={150} rx={34} fill="#fff7dc" stroke={GOLD} strokeWidth={10} />
      <text x={250} y={578} fontSize={84} fontWeight={900} textAnchor="middle" dominantBaseline="middle" fill={C.ink}>≤100</text>
      <text x={470} y={578} fontSize={110} fontWeight={900} textAnchor="middle" dominantBaseline="middle" fill={GOLD}>?</text>
      <path d="M250,498 L270,452 L305,480 L340,440 L375,480 L410,452 L430,498 Z" fill={GOLD} stroke="#c68f00" strokeWidth={5} strokeLinejoin="round" transform="translate(-30,0)" />
    </svg>
  </ThumbFrame>
);

export type { Scene };
