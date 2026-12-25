import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-bottoms-up-to-ten';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const VT = 'rgba(123, 97, 255, 0.16)';
const AMB = C.amber;
const RED = C.red;
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
const endOf = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 14;

// ---------- building blocks ----------
type Part = [string, number];
/** Several KaTeX parts on one baseline, each fading in at its own frame (a total shows only when said). */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; color?: string; end?: number }> = ({ x, y, parts, size = 60, color = C.ink, end = INF }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          <Tex tex={t} size={size} color={color} />
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; soft?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, color, size = 48, soft = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${p})`, transformOrigin: '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, size = 48, color = C.ink, center = true, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: 800, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Badge: React.FC<{ x: number; y: number; value: string; sub: string; start: number }> = ({ x, y, value, sub, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - 155, top: y - 155, width: 310, height: 310, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      <div style={{ fontSize: 130, fontWeight: 900, lineHeight: 1 }}>{value}</div>
      <div style={{ fontSize: 48, fontWeight: 900, lineHeight: 1.1 }}>{sub}</div>
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- the staircase: a row per bottom, a tile per smaller top ----------
type Kind = 'w' | 'g' | 'x' | 'r' | 'e' | 'd';
type TileSpec = { a: number; show: number; kinds: [number, Kind][]; end?: number };
type RowSpec = { b: number; show: number; end?: number; tiles: TileSpec[] };
const KS: Record<Kind, { bg: string; bd: string; fg: string; dash?: boolean }> = {
  w: { bg: '#fff', bd: '#b9c0d0', fg: C.ink },
  g: { bg: GRN, bd: GRN, fg: '#fff' },
  x: { bg: '#eceef4', bd: '#c9cedb', fg: '#a0a7b8' },
  r: { bg: '#fff', bd: RED, fg: RED },
  e: { bg: 'rgba(245, 159, 10, 0.2)', bd: AMB, fg: '#b57300' },
  d: { bg: 'transparent', bd: '#9aa3b8', fg: '#8a91a0', dash: true },
};
const kindAt = (kinds: [number, Kind][], f: number): Kind => {
  let best = -INF, k: Kind = 'w';
  for (const [fr, kk] of kinds) if (fr <= f && fr >= best) { best = fr; k = kk; }
  return k;
};

type Geo = { x0: number; tx: number; y0: number; bmin: number; rp: number; tp: number; sz: number };
const G1: Geo = { x0: 100, tx: 230, y0: 190, bmin: 2, rp: 70, tp: 76, sz: 66 };
const rowY = (b: number, g: Geo = G1) => g.y0 + (b - g.bmin) * g.rp;

const Tile: React.FC<{ g: Geo; b: number; spec: TileSpec }> = ({ g, b, spec }) => {
  const f = useCurrentFrame();
  if (f < spec.show || f >= (spec.end ?? INF)) return null;
  const k = kindAt(spec.kinds, f), s = KS[k];
  const x = g.tx + (spec.a - 1) * g.tp, y = rowY(b, g);
  const sc = pop(f, spec.show) * (1 - 0.0);
  const gone = spec.end !== undefined ? 1 - ease(f, spec.end - 6, 6) : 1;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: g.sz, height: g.sz, boxSizing: 'border-box', borderRadius: 14, border: `5px ${s.dash ? 'dashed' : 'solid'} ${s.bd}`, background: s.bg, color: s.fg,
      display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, letterSpacing: spec.a >= 10 ? -3 : 0, opacity: ease(f, spec.show, 5) * gone, transform: `scale(${Math.min(1.1, sc)})`, boxShadow: k === 'r' ? `0 0 0 6px ${RED}44` : 'none' }}>
      {spec.a}
      {k === 'x' && <div style={{ position: 'absolute', left: -4, top: g.sz / 2 - 6, width: g.sz + 4, height: 8, borderRadius: 4, background: RED, transform: 'rotate(-32deg)' }} />}
    </div>
  );
};

const Stair: React.FC<{ rows: RowSpec[]; g?: Geo; hdr?: number }> = ({ rows, g = G1, hdr }) => {
  const f = useCurrentFrame();
  return (
    <>
      {hdr !== undefined && (
        <div style={{ position: 'absolute', left: 0, top: g.y0 - 56, opacity: ease(f, hdr, 10), fontSize: 40, fontWeight: 800, color: C.muted, whiteSpace: 'nowrap' }}>
          <span style={{ position: 'absolute', left: g.x0 - 40, width: 160, textAlign: 'center' }}>bottom</span>
          <span style={{ position: 'absolute', left: g.tx }}>top</span>
        </div>
      )}
      {rows.map((r) => (
        <div key={r.b}>
          {f >= r.show && f < (r.end ?? INF) && (
            <div style={{ position: 'absolute', left: g.x0, top: rowY(r.b, g), width: 80, height: g.sz, boxSizing: 'border-box', borderRadius: 16, background: VT, color: VIO, fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center',
              opacity: ease(f, r.show, 8) * (r.end !== undefined ? 1 - ease(f, r.end - 6, 6) : 1) }}>{r.b}</div>
          )}
          {r.tiles.map((t) => <Tile key={t.a} g={g} b={r.b} spec={t} />)}
        </div>
      ))}
    </>
  );
};

type Opts = { end?: number; res?: number; tops?: number[]; kinds?: (a: number) => [number, Kind][]; extra?: [number, number?]; base?: Kind };
/** A row of tiles for bottom b, appearing from `show`; `res` = frame where tops that share a factor with b are struck and the rest turn green. */
const mk = (b: number, show: number, o: Opts = {}): RowSpec => {
  const tops = o.tops ?? Array.from({ length: b - 1 }, (_, i) => i + 1);
  const tiles: TileSpec[] = tops.map((a, i) => {
    let kinds: [number, Kind][] = [[-INF, o.base ?? 'w']];
    if (o.res !== undefined) kinds.push([o.res + i, gcd(a, b) === 1 ? 'g' : 'x']);
    if (o.kinds) kinds = kinds.concat(o.kinds(a));
    return { a, show: show + 4 + i * 2, kinds, end: o.end };
  });
  if (o.extra) tiles.push({ a: b, show: o.extra[0], kinds: [[-INF, 'e']], end: o.extra[1] });
  return { b, show, end: o.end, tiles };
};
const done = (bs: number[], end?: number) => bs.map((b) => mk(b, -100, { res: -100, end }));
const CNT = [1, 2, 2, 4, 2, 6, 4, 6, 4]; // lowest-terms tops for bottoms 2..10
const CX = 985;
const Cnt: React.FC<{ b: number; start: number; end?: number; color?: string; g?: Geo; x?: number; children: React.ReactNode }> = ({ b, start, end, color = GRN, g = G1, x = CX, children }) => (
  <Label x={x} y={rowY(b, g) + 4} start={start} end={end} size={52} color={color}>{children}</Label>
);

// ---------- question card and choices ----------
const QCard: React.FC<{ w: number; sz: number; y?: number; m1?: number }> = ({ w, sz, y = 140, m1 = INF }) => {
  const f = useCurrentFrame();
  const mid = m1 >= INF ? <span>whole numbers</span> : <Mark on={m1}>whole numbers</Mark>;
  return (
    <div style={{ position: 'absolute', left: 60, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      How many different fractions <Tex tex={T`\dfrac{a}{b}`} size={sz} /> in lowest terms have {mid} <Tex tex="a" size={sz} /> and <Tex tex="b" size={sz} /> with <Tex tex={T`1 \le a < b \le 10`} size={sz} />?
    </div>
  );
};
const CH = ['27', '31', '36', '45', '55'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18, whiteSpace: 'nowrap', ...fadeUp(f, start, 8) }}>
      {CH.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 1 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : C.muted }}>{'ABCDE'[i]}</span> {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

const Pill: React.FC<{ x: number; y: number; start: number; end?: number; children: React.ReactNode }> = ({ x, y, start, end, children }) => (
  <Chip x={x} y={y} start={start} end={end} color={VIO} size={52}>{children}</Chip>
);

// ---------- intro: an empty fraction ----------
const FracFrame: React.FC<{ cx: number; y: number; start: number }> = ({ cx, y, start }) => {
  const f = useCurrentFrame();
  const box = (top: number) => (
    <div style={{ position: 'absolute', left: cx - 75, top, width: 150, height: 110, boxSizing: 'border-box', border: `6px dashed ${VIO}`, borderRadius: 20, background: VT, opacity: ease(f, start, 8) }} />
  );
  return (
    <>
      {box(y)}
      <div style={{ position: 'absolute', left: cx - 130, top: y + 125, width: 260 * ease(f, start + 4, 10), height: 10, borderRadius: 5, background: C.ink }} />
      {box(y + 150)}
      <div style={{ position: 'absolute', left: cx + 100, top: y + 28, fontSize: 44, fontWeight: 800, color: C.muted, opacity: ease(f, start + 6, 8) }}>top</div>
      <div style={{ position: 'absolute', left: cx + 100, top: y + 178, fontSize: 44, fontWeight: 800, color: C.muted, opacity: ease(f, start + 6, 8) }}>bottom</div>
    </>
  );
};
const Intro: SceneComponent = ({ scene }) => (
  <>
    <FracFrame cx={560} y={290} start={2} />
    <Chip x={1000} y={330} start={at(scene, 0, 0.2)} color={GRN} size={72}>below 1</Chip>
    <Chip x={1000} y={470} start={at(scene, 0, 0.5)} color={VIO} size={72}>bottom up to 10</Chip>
  </>
);

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = [0, 1, 2, 3, 4].map((k) => at(scene, 3, 0.45 + k * 0.1));
  return (
    <>
      <QCard w={1800} sz={46} m1={at(scene, 2, 0.05)} />
      <Chip x={100} y={430} start={at(scene, 2, 0.35)} color={GRN} soft size={52}>top ≥ 1</Chip>
      <Chip x={470} y={430} start={at(scene, 2, 0.6)} color={VIO} soft size={52}>bottom ≤ 10</Chip>
      <Chip x={960} y={430} start={at(scene, 2, 0.82)} color={RED} soft size={52}>top &lt; bottom</Chip>
      <ChoiceRow x={100} y={640} size={56} pulses={pulses} start={at(scene, 3, 0.1)} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1);
  const nl = ease(f, at(scene, 0, 0.2), 16);
  return (
    <>
      <QCard w={1800} sz={46} />
      <div style={{ position: 'absolute', left: 140, top: 560, width: 700 * nl, height: 10, borderRadius: 5, background: C.ink }} />
      {[[140, '0', 0.3], [840, '1', 0.45]].map(([x, t, p]) => (
        <div key={t as string}>
          <div style={{ position: 'absolute', left: (x as number) - 18, top: 545, width: 40, height: 40, borderRadius: 20, background: GRN, opacity: ease(f, at(scene, 0, p as number), 8) }} />
          <Label x={x as number} y={600} start={at(scene, 0, p as number)} size={56}>{t}</Label>
        </div>
      ))}
      <Chip x={100} y={710} start={at(scene, 0, 0.75)} color={VIO} soft size={52}>bottom: 2 to 10</Chip>
      <div style={{ opacity: ease(f, L2 + 8, 10), position: 'absolute', left: 1000, top: 400, whiteSpace: 'nowrap' }}><Tex tex={T`\dfrac{5}{8}`} size={90} /></div>
      <Chip x={1000} y={650} start={at(scene, 1, 0.55)} color={OK} size={52}>in ✓</Chip>
      <div style={{ opacity: ease(f, at(scene, 1, 0.6), 10), position: 'absolute', left: 1400, top: 400, whiteSpace: 'nowrap' }}><Tex tex={T`\dfrac{6}{8}`} size={90} /></div>
      <Chip x={1400} y={650} start={at(scene, 1, 0.82)} color={RED} size={52}>out ✗</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={44} />
    <ChoiceRow x={60} y={560} size={48} />
    <Countdown scene={scene} seconds={5} x={1600} y={600} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const Equal: React.FC<{ start: number; end: number }> = ({ start, end }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const GR = '#a0a7b8';
  return (
    <div style={{ position: 'absolute', left: 560, top: 430, display: 'flex', gap: 24, alignItems: 'center', whiteSpace: 'nowrap', opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={T`\dfrac{1}{2}`} size={80} color={GRN} />
      <Tex tex="=" size={80} color={GR} />
      <Tex tex={T`\dfrac{2}{4}`} size={80} color={GR} />
      <Tex tex="=" size={80} color={GR} />
      <Tex tex={T`\dfrac{3}{6}`} size={80} color={GR} />
    </div>
  );
};
const Sol1a: SceneComponent = ({ scene }) => {
  const A = (i: number, t = 0) => at(scene, i, t);
  const rows = [
    mk(2, A(2, 0.1), { res: A(2, 0.35) }), mk(3, A(2, 0.38), { res: A(2, 0.62) }), mk(4, A(2, 0.66), { res: A(2, 0.9) }),
    mk(5, A(3, 0.08), { res: A(3, 0.5) }), mk(6, A(4, 0.05), { res: A(4, 0.45) }), mk(7, A(5, 0.05), { res: A(5, 0.5) }),
  ];
  return (
    <>
      <Stair rows={rows} hdr={A(0, 0.4)} />
      <Equal start={A(1, 0.25)} end={A(2, 0)} />
      <Pill x={1180} y={230} start={A(1, 0.5)}>no repeats</Pill>
      <Chip x={1060} y={rowY(5)} start={A(3, 0.3)} color={GRN} soft size={44}>prime</Chip>
      <Chip x={1060} y={rowY(7)} start={A(5, 0.35)} color={GRN} soft size={44}>prime</Chip>
    </>
  );
};
const Sol1b: SceneComponent = ({ scene }) => {
  const A = (i: number, t = 0) => at(scene, i, t);
  const rows = [...done([2, 3, 4, 5, 6, 7]), mk(8, A(0, 0.1), { res: A(0, 0.45) }), mk(9, A(1, 0.05), { res: A(1, 0.3) }), mk(10, A(2, 0.05), { res: A(2, 0.4) })];
  const end = endOf(scene, 5);
  return (
    <>
      <Stair rows={rows} hdr={-100} />
      {CNT.map((c, k) => {
        const b = k + 2;
        const st = b <= 6 ? A(3, 0.3 + 0.09 * k) : A(4, 0.08 + 0.12 * (k - 5));
        return <Cnt key={b} b={b} start={st}>{c}</Cnt>;
      })}
      <EqSplit x={1130} y={300} size={52} parts={[[T`1 + 2 + 2 + 4 + 2`, A(3, 0.35)], [T`= 11`, A(3, 0.85)]]} />
      <EqSplit x={1130} y={420} size={52} parts={[[T`6 + 4 + 6 + 4`, A(4, 0.15)], [T`= 20`, A(4, 0.5)]]} />
      <EqSplit x={1130} y={540} size={52} parts={[[T`11 + 20 =`, A(4, 0.8)], ['?', A(4, 0.9)]]} end={A(5, 0.1)} />
      <EqSplit x={1130} y={540} size={52} parts={[[T`11 + 20 =`, A(5, 0.1)], [T`31`, A(5, 0.1)]]} />
      <Chip x={1130} y={170} start={A(6, 0.1)} color={OK} size={52}>Choice B: 31 ✓</Chip>
      <Badge x={1700} y={700} value="31" sub="fractions" start={A(5, 0.05) + 6} />
      <Confetti x={1700} y={700} start={end - 10} seed={5} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const A = (i: number, t = 0) => at(scene, i, t);
  const strike = (b: number, a: number) => {
    const m: Record<number, number> = { 4: A(4, 0.12), 6: A(4, 0.4), 8: A(4, 0.7), 9: A(5, 0.12), 10: A(5, 0.55) };
    return m[b] + a * 2;
  };
  const rows = Array.from({ length: 9 }, (_, k) => k + 2).map((b) =>
    mk(b, A(0, 0.3) + (b - 2) * 3, {
      kinds: (a) => [
        ...([2, 3, 5, 7].includes(b) ? ([[A(3, 0.4) + (b - 2) * 5, 'g']] as [number, Kind][]) : []),
        ...(gcd(a, b) > 1 ? ([[strike(b, a), 'x']] as [number, Kind][]) : ([[A(6, 0.75), 'g']] as [number, Kind][])),
      ],
    }));
  const cross: [number, number, number][] = [[4, 1, 0.1], [6, 3, 0.2], [8, 3, 0.3], [9, 2, 0.4], [10, 5, 0.5]];
  return (
    <>
      <Stair rows={rows} hdr={A(0, 0.2)} />
      {CNT.map((_, k) => <Cnt key={k} b={k + 2} start={A(1, 0.2 + 0.07 * k)} color={VIO}>{k + 1}</Cnt>)}
      <EqSplit x={1130} y={300} size={52} parts={[[T`1 + 2 + \dots + 9`, A(2, 0.15)], [T`= 45`, A(2, 0.6)]]} />
      <Chip x={1180} y={420} start={A(3, 0.3)} end={A(4, 0)} color={GRN} soft size={46}>prime: nothing to cross out</Chip>
      {cross.map(([b, n, p]) => <Cnt key={b} b={b} x={1070} start={A(6, p)} color={RED}>−{n}</Cnt>)}
      <EqSplit x={1130} y={420} size={52} parts={[[T`1 + 3 + 3 + 2 + 5`, A(6, 0.12)], [T`= 14`, A(6, 0.5)]]} />
      <EqSplit x={1130} y={540} size={52} parts={[[T`45 - 14`, A(6, 0.6)], [T`= 31`, A(6, 0.78)]]} />
      <Chip x={1180} y={680} start={A(7, 0.5)} color={VIO} size={48}>list what simplifies</Chip>
    </>
  );
};

// ---------- traps ----------
const GT: Geo = { x0: 100, tx: 210, y0: 150, bmin: 1, rp: 70, tp: 72, sz: 62 };
const Traps: SceneComponent = ({ scene }) => {
  const A = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const end2 = A(2, 0.3);
  const rows: RowSpec[] = [];
  rows.push(mk(1, A(1, 0.15), { tops: [], end: A(2), extra: [A(1, 0.2), A(2)] }));
  for (let b = 2; b <= 9; b++) {
    rows.push(mk(b, A(0, 0.05) + b * 3, {
      extra: [A(1, 0.3) + b * 3, A(2)],
      kinds: (a) => [
        ...(b === 4 && a === 2 ? ([[A(0, 0.5), 'r'], [A(1), 'w']] as [number, Kind][]) : []),
        ...(b === 2 && a === 1 ? ([[A(0, 0.5), 'r'], [A(1), 'w']] as [number, Kind][]) : []),
        ...(gcd(a, b) > 1 ? ([[A(3, 0.1), 'x']] as [number, Kind][]) : ([[A(3, 0.1), 'g']] as [number, Kind][])),
      ],
    }));
  }
  rows.push(mk(10, A(0, 0.05) + 30, {
    end: end2, extra: [A(1, 0.3) + 30, A(2)],
    kinds: (a) => (a === 10 ? ([[A(1, 0.6), 'r']] as [number, Kind][]) : []),
  }));
  rows.push(mk(10, A(3, 0.3), { tops: [1, 3, 7, 9], base: 'd' }));
  void f;
  return (
    <>
      <Stair rows={rows} g={GT} />
      <Chip x={1100} y={170} start={A(0, 0.05)} end={A(1)} color={RED} size={52}>Choice D: 45</Chip>
      <EqSplit x={1100} y={290} parts={[[T`\dfrac{2}{4} = \dfrac{1}{2}`, A(0, 0.55)]]} size={80} end={A(1)} />
      <Chip x={1100} y={170} start={A(1, 0.05)} end={A(2)} color={RED} size={52}>Choice E: 55</Chip>
      <EqSplit x={1100} y={290} parts={[[T`\dfrac{10}{10}`, A(1, 0.62)]]} size={80} end={A(2)} />
      <EqSplit x={1100} y={590} parts={[[T`1 + 2 + \dots + 10 = 55`, A(1, 0.78)]]} size={56} end={A(2)} />
      <Chip x={1100} y={170} start={A(2, 0.05)} end={A(3)} color={RED} size={52}>Choice C: 36</Chip>
      <EqSplit x={1100} y={290} parts={[[T`1 + 2 + \dots + 8 = 36`, A(2, 0.55)]]} size={56} end={A(3)} />
      <Chip x={1100} y={170} start={A(3, 0.05)} color={RED} size={52}>Choice A: 27</Chip>
      <EqSplit x={1100} y={290} parts={[[T`31 - 4 = 27`, A(3, 0.5)]]} size={64} />
      <Label x={900} y={790} center={false} size={44} color={RED} start={A(3, 0.4)}>forgot these 4</Label>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={175} start={0} color={GRN} size={56}>Your turn!</Chip>
    <FracFrame cx={420} y={330} start={4} />
    <Chip x={720} y={330} start={at(scene, 0, 0.55)} color={VIO} size={56}>bottom: 11 to 15</Chip>
    <Chip x={720} y={450} start={at(scene, 0, 0.8)} color={GRN} soft size={56}>top: smaller</Chip>
    <Chip x={720} y={570} start={at(scene, 1, 0.3)} color={RED} soft size={56}>lowest terms</Chip>
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={175} start={0} color={GRN} size={56}>Your turn!</Chip>
    <FracFrame cx={420} y={330} start={0} />
    <Chip x={720} y={330} start={0} color={VIO} size={56}>bottom: 11 to 15</Chip>
    <Chip x={720} y={450} start={0} color={GRN} soft size={56}>top: smaller</Chip>
    <Chip x={720} y={570} start={0} color={RED} soft size={56}>lowest terms</Chip>
    <Countdown scene={scene} seconds={5} x={1600} y={600} tick={TICK} />
  </>
);

const GV: Geo = { x0: 100, tx: 230, y0: 200, bmin: 11, rp: 100, tp: 76, sz: 66 };
const VarAnswer: SceneComponent = ({ scene }) => {
  const A = (i: number, t = 0) => at(scene, i, t);
  const keep = [1, 5, 7, 11];
  const k14 = [1, 3, 5, 9, 11, 13];
  const out15a = [3, 6, 9, 12], out15b = [5, 10];
  const rows = [
    mk(11, A(0, 0.05), { res: A(0, 0.45) }),
    mk(12, A(1, 0.05), { kinds: (a) => [[A(1, 0.35) + a, keep.includes(a) ? 'g' : 'x']] }),
    mk(13, A(0, 0.2), { res: A(0, 0.5) }),
    mk(14, A(2, 0.05), { kinds: (a) => [[A(2, 0.4) + a, k14.includes(a) ? 'g' : 'x']] }),
    mk(15, A(3, 0.05), { kinds: (a) => [[out15a.includes(a) ? A(3, 0.3) + a : out15b.includes(a) ? A(3, 0.55) + a : A(3, 0.8) + a, out15a.includes(a) || out15b.includes(a) ? 'x' : 'g']] }),
  ];
  const cs: [number, number, number, string][] = [[11, 0, 0.72, '10'], [13, 0, 0.78, '12'], [12, 1, 0.85, '4'], [14, 2, 0.9, '6'], [15, 3, 0.86, '8']];
  const end = endOf(scene, 5);
  return (
    <>
      <Stair rows={rows} g={GV} hdr={A(0, 0.02)} />
      {cs.map(([b, i, p, v]) => <Cnt key={b} b={b} g={GV} x={1400} start={A(i, p)}>{v}</Cnt>)}
      <EqSplit x={100} y={730} size={64} parts={[[T`10 + 4 + 12 + 6 + 8 =`, A(4, 0.1)], ['?', A(4, 0.4)]]} end={A(5, 0.1)} />
      <EqSplit x={100} y={730} size={64} parts={[[T`10 + 4 + 12 + 6 + 8 =`, A(5, 0.1)], [T`40`, A(5, 0.1)]]} />
      <Badge x={1650} y={730} value="40" sub="fractions" start={A(5, 0.05) + 6} />
      <Confetti x={1650} y={730} start={end - 10} seed={9} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const A = (i: number, t = 0) => at(scene, i, t);
  const g7: Geo = { ...G1, y0: 330, bmin: 7 };
  return (
    <>
      <Stair rows={done([2, 3, 4, 5, 6], A(1))} />
      {CNT.slice(0, 5).map((c, k) => <Cnt key={k} b={k + 2} start={A(0, 0.3 + 0.07 * k)} end={A(1)}>{c}</Cnt>)}
      <Stair rows={[mk(7, A(1, 0.1), { res: A(1, 0.4) })]} g={g7} />
      <Chip x={1060} y={330} start={A(1, 0.45)} color={GRN} soft size={48}>prime: every top works</Chip>
      <SignOff start={A(2, 0.1)} text="Keep that pencil moving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-start': Sol1a,
  'sol1-rest': Sol1b,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): four loose fraction tiles around a "?". No total, nothing marked right or wrong.
const TC: React.FC<{ x: number; y: number; r: number; tex: string }> = ({ x, y, r, tex }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: 180, height: 240, borderRadius: 28, background: '#fff', border: `6px solid ${C.line}`, boxShadow: '0 10px 28px rgba(30,40,80,0.14)', display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `rotate(${r}deg)` }}>
    <Tex tex={tex} size={72} />
  </div>
);
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Who Stays,', <span key="u" style={{ color: RED }}>Who Goes?</span>]}>
    <div style={{ position: 'relative', width: 640, height: 490 }}>
      <TC x={10} y={-5} r={-7} tex={T`\dfrac{1}{2}`} />
      <TC x={440} y={-10} r={6} tex={T`\dfrac{2}{4}`} />
      <TC x={0} y={255} r={5} tex={T`\dfrac{5}{10}`} />
      <TC x={450} y={250} r={-6} tex={T`\dfrac{3}{10}`} />
      <div style={{ position: 'absolute', left: 220, top: 130, width: 200, textAlign: 'center', fontSize: 220, fontWeight: 900, color: VIO, lineHeight: 1 }}>?</div>
    </div>
  </ThumbFrame>
);


export type { Scene };
