import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Stage } from '../../lib/grid';
import { Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-bike-for-two';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const VIO = C.violet;
const BLU = C.blue;
const AMB = C.amber;
const RED = C.red;
const WALK = '#6b7385';
const cl = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

// ---------- timing: phrase position by character share of the spoken line (scene-relative frames) ----------
const clean = (t: string) => t.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').toLowerCase();
const wf = (s: Scene, i: number, phrase: string, off = 0) => {
  const l = s.lines[i];
  const t = clean(l.text);
  const k = t.indexOf(phrase.toLowerCase());
  if (k < 0) throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
  return l.from + Math.round(l.frames * 0.92 * (k / t.length)) + off;
};
/** Frame just after the last spoken sound of line i (chimes go here). */
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 4;
const oo = (f: number, start: number, end: number) => ease(f, start, 10) * (1 - ease(f, end - 7, 7));

const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({ x, y, start, end = INF, tex, size = 62, color = C.ink, center = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

/** A row built piece by piece: each part appears at its own frame. */
const Build: React.FC<{ x: number; y: number; parts: [string, number][]; end?: number; size?: number; gap?: number; color?: string }> = ({ x, y, parts, end = INF, size = 64, gap = 22, color = C.ink }) => {
  const f = useCurrentFrame();
  if (f >= end || f < parts[0][1]) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap, whiteSpace: 'nowrap', opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([tex, st], i) => (
        <div key={i} style={{ opacity: ease(f, st, 8), transform: `translateY(${(1 - ease(f, st, 10)) * 14}px)` }}>
          <Tex tex={tex} size={size} color={color} />
        </div>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, color, size = 46, center = false, soft = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14, background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; rot?: number; pulse?: number; children: React.ReactNode }> = ({ x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = true, w, rot = 0, pulse, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const bump = pulse === undefined ? 0 : Math.max(0, Math.sin(((f - pulse) / 26) * Math.PI)) * (f >= pulse && f < pulse + 26 ? 1 : 0);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'}) rotate(${rot}deg) scale(${1 + 0.28 * bump})`, whiteSpace: w ? 'normal' : 'nowrap', textAlign: center ? 'center' : 'left', lineHeight: 1.25, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; start: number; end?: number; size?: number; color?: string; border?: string; children: React.ReactNode }> = ({ x, y, w, start, end = INF, size = 48, color = C.ink, border, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 26, padding: '20px 30px', fontSize: size, fontWeight: 800, lineHeight: 1.28, color, border: border ? `5px solid ${border}` : 'none', boxShadow: '0 6px 22px rgba(30,40,80,0.09)', ...fadeUp(f, start), opacity: ease(f, start, 12) * (1 - ease(f, end - 7, 7)) }}>
      {children}
    </div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 9, borderRadius: 5, background: RED }} />;
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number; end?: number }> = ({ x, y, value, start, end = INF }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: C.green, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: value.length > 2 ? 100 : 120, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const CheckMark: React.FC<{ x: number; y: number; start: number; color?: string; size?: number }> = ({ x, y, start, color = C.green, size = 70 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <svg style={{ position: 'absolute', left: x, top: y, transform: `scale(${pop(f, start)})` }} width={size} height={size} viewBox="0 0 54 54">
      <circle cx={27} cy={27} r={27} fill={color} />
      <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};
const BikeIcon: React.FC<{ x: number; y: number; s?: number; color?: string; opacity?: number }> = ({ x, y, s = 1, color = '#3b4256', opacity = 1 }) => (
  <svg style={{ position: 'absolute', left: x - 60 * s, top: y - 40 * s, opacity }} width={120 * s} height={80 * s} viewBox="0 0 120 80">
    <g fill="none" stroke={color} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round">
      <circle cx={24} cy={52} r={18} />
      <circle cx={96} cy={52} r={18} />
      <path d="M24 52 L50 52 L40 26 L82 26 L96 52 M50 52 L72 26 M36 24 L48 24 M78 20 L90 20 L82 26" />
    </g>
  </svg>
);

const Tok: React.FC<{ x: number; y: number; letter: string; color: string; r?: number; bump?: number }> = ({ x, y, letter, color, r = 26, bump = 0 }) => (
  <div style={{ position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: '50%', background: color, color: '#fff', fontSize: r * 1.15, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 12px rgba(30,40,80,0.18)', transform: `scale(${1 + 0.3 * bump})` }}>
    {letter}
  </div>
);
const bumpAt = (f: number, p: number) => (f >= p && f < p + 26 ? Math.max(0, Math.sin(((f - p) / 26) * Math.PI)) : 0);
const Badge2: React.FC<{ x: number; y: number; value: string; sub: string; start: number }> = ({ x, y, value, sub, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - 130, top: y - 130, width: 260, height: 260, borderRadius: '50%', background: C.green, color: '#fff', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontWeight: 900, transform: `scale(${pop(f, start)})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      <div style={{ fontSize: 104, lineHeight: 1 }}>{value}</div>
      <div style={{ fontSize: 56, lineHeight: 1 }}>{sub}</div>
    </div>
  );
};

// ---------- road figure ----------
type Rd = { L: number; u: number; x0: number; y: number };
const road = (L: number, y: number): Rd => ({ L, u: 1400 / L, x0: 260, y });
const kx = (r: Rd, km: number) => r.x0 + r.u * km;
const DROP = 0.72; // off-scale on purpose: never the middle

const Flag: React.FC<{ x: number; y: number; start: number; h?: number }> = ({ x, y, start, h = 130 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <svg style={{ position: 'absolute', left: x - 10, top: y - h, opacity: ease(f, start, 6) }} width={90} height={h} viewBox={`0 0 90 ${h}`}>
      <g transform={`scale(${s})`} style={{ transformOrigin: '10px 100%' }}>
        <line x1={10} y1={h} x2={10} y2={4} stroke="#6b7385" strokeWidth={6} strokeLinecap="round" />
        <polygon points="10,4 74,26 10,50" fill={AMB} />
      </g>
    </svg>
  );
};

/** Trail of one rider (solid = bike, dashed = walk) up to `pos` km. */
const Trail: React.FC<{ r: Rd; yy: number; drop: number; pos: number; bikeFirst: boolean; color: string; w?: number }> = ({ r, yy, drop, pos, bikeFirst, color, w = 12 }) => {
  const seg = (a: number, b: number, solid: boolean, k: string) =>
    b > a ? <line key={k} x1={kx(r, a)} y1={yy} x2={kx(r, b)} y2={yy} stroke={color} strokeWidth={w} strokeLinecap={solid ? 'round' : 'butt'} strokeDasharray={solid ? undefined : '16 12'} /> : null;
  return (<>{seg(0, Math.min(pos, drop), bikeFirst, 'a')}{seg(drop, pos, !bikeFirst, 'b')}</>);
};

/** Question-scene road: lanes, riders, the bike, the drop flag. */
const QRoad: React.FC<{
  r: Rd; drop: number; flagAt?: number; amy?: number; ben?: number; trails?: boolean; bikeX?: number; tokBump?: number;
}> = ({ r, drop, flagAt = INF, amy = 0, ben = 0, trails = false, bikeX, tokBump = 0 }) => {
  const x1 = kx(r, r.L);
  const bx = bikeX ?? kx(r, amy);
  return (
    <>
      <Stage>
        <line x1={r.x0} y1={r.y} x2={x1} y2={r.y} stroke="#cfd5e3" strokeWidth={16} strokeLinecap="round" />
        {trails && <Trail r={r} yy={r.y - 30} drop={drop} pos={amy} bikeFirst color={GRN} />}
        {trails && <Trail r={r} yy={r.y + 30} drop={drop} pos={ben} bikeFirst={false} color={VIO} />}
        <line x1={r.x0} y1={r.y - 50} x2={r.x0} y2={r.y + 50} stroke="#6b7385" strokeWidth={5} />
        <line x1={x1} y1={r.y - 50} x2={x1} y2={r.y + 50} stroke="#6b7385" strokeWidth={5} />
      </Stage>
      <Flag x={kx(r, drop)} y={r.y - 40} start={flagAt} />
      <BikeIcon x={bx} y={r.y} s={0.9} />
      <Tok x={kx(r, amy)} y={r.y - 30} letter="A" color={GRN} bump={tokBump} />
      <Tok x={kx(r, ben)} y={r.y + 30} letter="B" color={VIO} bump={tokBump} />
    </>
  );
};

// ---------- solution lanes: Ana above, Bo below, road between ----------
const AY = 230, BY = 420, RY = 325;
type LL = { lane: 'a' | 'b'; seg: 0 | 1; text: string; start: number; end?: number };
const Lanes: React.FC<{ r: Rd; drop: number; start?: number; end?: number; labels?: LL[]; flag?: boolean; bike?: boolean }> = ({ r, drop, start = 0, end = INF, labels = [], flag = true, bike = true }) => {
  const f = useCurrentFrame();
  const x1 = kx(r, r.L);
  const xd = kx(r, drop);
  const o = oo(f, start, end);
  if (o <= 0) return null;
  return (
    <>
      <Stage>
        <g opacity={o}>
          <line x1={r.x0} y1={RY} x2={x1} y2={RY} stroke="#cfd5e3" strokeWidth={16} strokeLinecap="round" />
          {flag && <line x1={xd} y1={AY - 20} x2={xd} y2={BY + 30} stroke="#aab2c3" strokeWidth={3} strokeDasharray="8 8" />}
          <line x1={r.x0} y1={AY} x2={xd} y2={AY} stroke={GRN} strokeWidth={18} strokeLinecap="round" />
          <line x1={xd} y1={AY} x2={x1} y2={AY} stroke={GRN} strokeWidth={14} strokeDasharray="22 16" />
          <line x1={r.x0} y1={BY} x2={xd} y2={BY} stroke={VIO} strokeWidth={14} strokeDasharray="22 16" />
          <line x1={xd} y1={BY} x2={x1} y2={BY} stroke={VIO} strokeWidth={18} strokeLinecap="round" />
        </g>
      </Stage>
      {flag && (
        <div style={{ opacity: o }}>
          <Flag x={xd} y={AY - 20} start={0} h={80} />
        </div>
      )}
      {bike && (
        <div style={{ position: 'absolute', left: xd - 44, top: RY - 38, width: 88, height: 76, borderRadius: 20, background: C.card, boxShadow: '0 4px 14px rgba(30,40,80,0.15)', opacity: o }}>
          <BikeIcon x={44} y={38} s={0.62} />
        </div>
      )}
      <div style={{ position: 'absolute', left: 40, top: AY - 30, width: 180, textAlign: 'right', fontSize: 46, fontWeight: 900, color: GRN, opacity: o }}>Ana</div>
      <div style={{ position: 'absolute', left: 40, top: BY - 30, width: 180, textAlign: 'right', fontSize: 46, fontWeight: 900, color: VIO, opacity: o }}>Bo</div>
      {labels.map((l, k) => {
        const a = l.seg === 0 ? 0 : drop;
        const b = l.seg === 0 ? drop : r.L;
        const cx = (kx(r, a) + kx(r, b)) / 2;
        return <Label key={k} x={cx} y={l.lane === 'a' ? AY + 14 : BY - 72} start={l.start} end={l.end ?? INF} size={46} color={l.lane === 'a' ? GRN : VIO} weight={900}>{l.text}</Label>;
      })}
    </>
  );
};
/** Amber glow over the part of the road from km a to b (both lanes). */
const Glow: React.FC<{ r: Rd; a: number; b: number; start: number; end: number; text: string; color?: string }> = ({ r, a, b, start, end, text, color = AMB }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = oo(f, start, end);
  return (
    <>
      <div style={{ position: 'absolute', left: kx(r, a), top: AY - 50, width: kx(r, b) - kx(r, a), height: BY - AY + 100, borderRadius: 16, background: 'rgba(245,159,10,0.22)', border: `4px solid ${AMB}`, boxSizing: 'border-box', opacity: o }} />
      <Label x={(kx(r, a) + kx(r, b)) / 2} y={BY + 66} start={start} end={end} size={44} color={color} weight={900}>{text}</Label>
    </>
  );
};

// ---------- question card, choices ----------
const QCard: React.FC = () => (
  <Card x={100} y={150} w={1130} start={0} size={38} color={C.ink}>
    <span style={{ fontWeight: 600 }}>
      Ana and Bo must travel <b>12 kilometers</b>. They have <b>one bike</b> that carries one person, and the bike goes <b>12 kilometers per hour</b>. They walk at <b>4 kilometers per hour</b>. They leave together: Ana rides and Bo walks. Ana leaves the bike by the road and walks on. When Bo reaches the bike, he rides it the rest of the way. They arrive at the same time. How many minutes does the trip take?
    </span>
  </Card>
);
const CH = ['120', '150', '180', '240', '360'];
const ChoiceRow: React.FC<{ x: number; y: number; lit?: number[]; win?: number; winAt?: number; from?: number; size?: number }> = ({ x, y, lit = [], win, winAt = INF, from = 0, size = 48 }) => {
  const f = useCurrentFrame();
  if (f < from) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18, opacity: ease(f, from, 8) }}>
      {CH.map((c, i) => {
        const b = lit[i] !== undefined ? bumpAt(f, lit[i]) : 0;
        const w = win === i && f >= winAt;
        return (
          <div key={i} style={{ background: w ? C.green : C.card, color: w ? '#fff' : C.ink, borderRadius: 18, padding: '8px 22px', fontSize: size, fontWeight: 800, boxShadow: w ? '0 8px 26px rgba(33,196,93,0.45)' : '0 4px 14px rgba(30,40,80,0.07)', border: `4px solid ${b > 0 ? C.primary : 'transparent'}`, transform: `scale(${1 + 0.14 * b + (w ? 0.08 : 0)})` }}>
            <span style={{ color: w ? '#fff' : C.muted, fontSize: size * 0.68, marginRight: 8 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

const rc = (s: string) => T`\textcolor{#ef4343}{${s}}`;
const R1 = 520, R2 = 610, R3 = 700, XL = 260, XR = 1000;
const Q12 = road(12, 700);

// ---------- Intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const n = scene.frames;
  const a = interpolate(f, [8, n - 6], [0, 7.2], cl);
  const b = interpolate(f, [8, n - 6], [0, 2.4], cl);
  return (
    <>
      <QRoad r={Q12} drop={12} amy={a} ben={b} trails />
      <Label x={kx(Q12, 12)} y={Q12.y - 150} start={14} size={90} color={AMB} weight={900}>?</Label>
      <Label x={960} y={300} start={0} size={96} weight={900} w={1500}>One bike. Two people.</Label>
    </>
  );
};

// ---------- Question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const d = 12 * DROP;
  const ta0 = at(scene, 2, 0.05), ta1 = at(scene, 2, 0.5), tbo = at(scene, 3, 0.4), te = at(scene, 3, 0.95);
  const amy = interpolate(f, [ta0, ta1, te], [0, d, 12], cl);
  const ben = interpolate(f, [ta0, tbo, te], [0, d, 12], cl);
  const bike = f < ta1 ? amy : f < tbo ? d : ben;
  const wfq = (i: number, p: string, o = 0) => wf(scene, i, p, o);
  return (
    <>
      <QCard />
      <ChoiceRow x={100} y={545} lit={['one hundred twenty', 'one hundred fifty', 'one hundred eighty', 'two hundred forty', 'three hundred sixty'].map((p) => wfq(5, p))} />
      <QRoad r={Q12} drop={d} flagAt={ta1} amy={amy} ben={ben} trails={f >= ta0} bikeX={kx(Q12, bike)} tokBump={bumpAt(f, wfq(0, 'one bike'))} />
      <Label x={960} y={Q12.y + 62} start={0} size={50} weight={900} pulse={wfq(0, 'twelve')}>12 km</Label>
      <Label x={kx(Q12, d)} y={Q12.y + 62} start={ta1} size={44} color={AMB} weight={900}>somewhere</Label>
      <Chip x={1290} y={150} start={wfq(0, 'one bike')} color={AMB} soft size={40}>one bike</Chip>
      <Chip x={1290} y={224} start={wfq(1, 'twelve')} color={BLU} soft size={40}>bike 12 km/h</Chip>
      <Chip x={1290} y={298} start={wfq(1, 'they walk')} color={WALK} soft size={40}>walk 4 km/h</Chip>
      <Chip x={1290} y={372} start={wfq(3, 'they arrive')} color={GRN} soft size={40}>same time</Chip>
      <Chip x={1290} y={446} start={wfq(4, 'how many')} color={VIO} soft size={40}>? minutes</Chip>
    </>
  );
};

// ---------- Asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const d = 12 * DROP;
  return (
    <>
      <QRoad r={Q12} drop={d} flagAt={0} bikeX={kx(Q12, 0)} />
      <Label x={960} y={Q12.y + 62} start={0} size={50} weight={900}>12 km</Label>
      <Label x={kx(Q12, d)} y={Q12.y - 262} start={wf(scene, 1, 'where')} size={64} color={AMB} weight={900}>where?</Label>
      <Card x={260} y={190} w={1000} start={wf(scene, 1, 'our clue')} size={52} border={GRN}>Clue: they <b style={{ color: GRN }}>arrive at the same time</b></Card>
      <Chip x={260} y={380} start={wf(scene, 2, 'the speeds')} color={BLU} soft size={50}>km per hour</Chip>
      <Label x={700} y={382} start={wf(scene, 2, 'but the answer')} size={60} color={C.ink} weight={900} center={false}>→</Label>
      <Chip x={800} y={380} start={wf(scene, 2, 'but the answer')} color={VIO} size={50}>minutes</Chip>
    </>
  );
};

// ---------- Pause cards ----------
const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard />
    <ChoiceRow x={100} y={545} />
    <QRoad r={Q12} drop={12 * DROP} flagAt={0} bikeX={kx(Q12, 0)} />
    <Label x={960} y={Q12.y + 62} start={0} size={50} weight={900}>12 km</Label>
    <Countdown scene={scene} seconds={5} x={1540} y={410} tick={TICK} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={260} y={190} start={0} color={C.ink} soft size={52}>road 20 km</Chip>
    <Chip x={260} y={280} start={0} color={BLU} soft size={52}>bike 15 km/h</Chip>
    <Chip x={260} y={370} start={0} color={WALK} soft size={52}>walk 6 km/h</Chip>
    <Chip x={260} y={460} start={0} color={VIO} soft size={52}>? minutes</Chip>
    <QRoad r={road(20, 720)} drop={20 * DROP} flagAt={0} bikeX={kx(road(20, 720), 0)} />
    <Label x={960} y={782} start={0} size={50} weight={900}>20 km</Label>
    <Countdown scene={scene} seconds={5} x={1540} y={450} tick={TICK} />
  </>
);

// ---------- Solution 1: minutes per kilometer ----------
const Sol1Rates: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, o = 0) => wf(scene, i, p, o);
  const t2 = at(scene, 1), t3 = at(scene, 2);
  const mode = f < t2 ? 0 : f < t3 ? 1 : 2;
  const col = mode === 0 ? '#aab2c3' : mode === 1 ? BLU : WALK;
  return (
    <>
      <Stage>
        <line x1={XL + 150} y1={230} x2={XL + 850} y2={230} stroke={col} strokeWidth={mode === 2 ? 14 : 18} strokeLinecap={mode === 2 ? 'butt' : 'round'} strokeDasharray={mode === 2 ? '22 16' : undefined} />
        <line x1={XL + 150} y1={190} x2={XL + 150} y2={270} stroke="#6b7385" strokeWidth={5} />
        <line x1={XL + 850} y1={190} x2={XL + 850} y2={270} stroke="#6b7385" strokeWidth={5} />
      </Stage>
      <Label x={XL + 500} y={110} start={w(0, 'single kilometer')} size={54} weight={900}>1 km</Label>
      {mode === 1 && <BikeIcon x={XL + 500} y={230} s={0.9} />}
      <Build x={XL} y={330} size={52} color={BLU} parts={[[T`12\text{ km in }60\text{ min}`, w(1, 'twelve kilometers')]]} />
      <Build x={XL} y={410} size={56} color={BLU} parts={[[T`60 \div 12`, w(1, 'sixty over')], [T`= 5\text{ min per km}`, w(1, 'five minutes')]]} />
      <Build x={XL} y={510} size={52} color={WALK} parts={[[T`4\text{ km in }60\text{ min}`, w(2, 'four kilometers')]]} />
      <Build x={XL} y={590} size={56} color={WALK} parts={[[T`60 \div 4`, w(2, 'sixty over')], [T`= 15\text{ min per km}`, w(2, 'fifteen')]]} />
      <Build x={XL} y={690} size={60} color={GRN} parts={[[T`15 - 5`, w(3, 'ten minutes')], [T`= 10\text{ min quicker}`, w(3, 'ten minutes')]]} />
    </>
  );
};

// ---------- Solution 1: the two parts must tie ----------
const Sol1Tie: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, o = 0) => wf(scene, i, p, o);
  const R = road(12, RY);
  const t3 = at(scene, 2, 0.35), t4 = at(scene, 3);
  const d0 = 12 * DROP;
  const d = interpolate(f, [t3, t3 + 40], [d0, 6], { ...cl, easing: undefined });
  const tTot = at(scene, 6);
  return (
    <>
      <Lanes r={R} drop={d} labels={[
        { lane: 'a', seg: 0, text: '6 km', start: w(3, 'each person bikes') },
        { lane: 'a', seg: 1, text: '6 km', start: w(3, 'walks six') },
        { lane: 'b', seg: 0, text: '6 km', start: w(3, 'each person bikes') },
        { lane: 'b', seg: 1, text: '6 km', start: w(3, 'walks six') },
      ]} />
      <Glow r={R} a={0} b={d0} start={at(scene, 0, 0.15)} end={at(scene, 1)} text="Ana +10 min on every km" />
      <Glow r={R} a={d0} b={12} start={at(scene, 1, 0.1)} end={at(scene, 2)} text="Bo +10 min back on every km" color={VIO} />
      <Label x={kx(R, d0)} y={AY - 170} start={0} end={t3} size={46} color={AMB} weight={900}>somewhere</Label>
      <Label x={kx(R, 6)} y={AY - 170} start={t3 + 40} end={t4} size={46} color={AMB} weight={900}>equal parts</Label>
      <Build x={XL} y={R1} color={C.ink} parts={[[T`12 \div 2`, w(3, 'half of twelve')], [T`= 6\text{ km}`, w(3, 'six')]]} />
      <Build x={XL} y={R2} color={BLU} parts={[[T`6 \times 5`, w(4, 'six times five')], [T`= 30\text{ min}`, w(4, 'is thirty')]]} />
      <Build x={XR + 200} y={R2} color={WALK} parts={[[T`6 \times 15`, w(4, 'walking')], [T`= 90\text{ min}`, w(4, 'is ninety')]]} />
      <Build x={XL} y={R3} color={GRN} end={tTot} parts={[[T`30 + 90`, w(5, 'thirty plus')], [T`= ?`, w(5, 'so the trip')]]} />
      <Eq x={XL} y={R3} start={tTot} size={64} color={GRN} tex={T`30 + 90 = 120\text{ minutes}`} />
      <ChoiceRow x={900} y={512} win={0} winAt={tTot} from={tTot} />
      <Chime start={lineEnd(scene, 6)} />
    </>
  );
};

// ---------- Solution 2: add the two times ----------
const BarsAdd: React.FC<{ x: number; y: number; start: number; end?: number }> = ({ x, y, start, end = INF }) => {
  // 12 km at 20 min per km = 240 min on a 1200 px bar: 5 px per minute; per km 25 px biking (light) + 75 px walking (dark)
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 40);
  return (
    <svg style={{ position: 'absolute', left: x, top: y, opacity: oo(f, start, end) }} width={1210} height={50} viewBox="0 0 1210 50">
      <clipPath id="bc"><rect x={0} y={0} width={1200 * p} height={50} rx={10} /></clipPath>
      <g clipPath="url(#bc)">
        {Array.from({ length: 12 }, (_, k) => (
          <g key={k}>
            <rect x={k * 100} y={0} width={25} height={50} fill="#9ec2fb" />
            <rect x={k * 100 + 25} y={0} width={75} height={50} fill={WALK} />
          </g>
        ))}
      </g>
    </svg>
  );
};
const Sol2: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, o = 0) => wf(scene, i, p, o);
  const R = road(12, 200);
  const t4 = at(scene, 3, 0.35), t5 = at(scene, 4);
  const BX = 260;
  return (
    <>
      <Stage>
        <line x1={R.x0} y1={R.y} x2={kx(R, 12)} y2={R.y} stroke="#cfd5e3" strokeWidth={16} strokeLinecap="round" />
      </Stage>
      <Chip x={kx(R, 4) - 6} y={R.y - 150} start={0} color={AMB} soft size={44}>one kilometer</Chip>
      <div style={{ position: 'absolute', left: kx(R, 4), top: R.y - 50, width: R.u, height: 100, background: 'rgba(245,159,10,0.28)', border: `4px solid ${AMB}`, borderRadius: 10, boxSizing: 'border-box' }} />
      <Build x={XL} y={290} size={56} color={C.ink} parts={[[T`5 + 15`, w(1, 'five plus')], [T`= 20\text{ min per km}`, w(1, 'twenty')]]} />
      <Build x={XL} y={370} size={56} color={C.ink} parts={[[T`12 \times 20`, w(2, 'twelve times')], [T`= 240\text{ min}`, w(2, 'two hundred forty')]]} />
      <BarsAdd x={BX} y={455} start={w(2, 'their two times')} end={t4} />
      <Label x={BX + 600} y={515} start={w(2, 'their two times')} end={t4} size={44} color={C.muted} weight={800}>light = biking, dark = walking</Label>
      <div style={{ position: 'absolute', left: 40, top: 449, width: 180, textAlign: 'right', fontSize: 46, fontWeight: 900, color: GRN, opacity: ease(useCurrentFrame(), t4, 8) }}>Ana</div>
      <div style={{ position: 'absolute', left: 40, top: 539, width: 180, textAlign: 'right', fontSize: 46, fontWeight: 900, color: VIO, opacity: ease(useCurrentFrame(), t4, 8) }}>Bo</div>
      <HalfBar x={BX} y={455} color={GRN} start={t4} />
      <HalfBar x={BX} y={545} color={VIO} start={t4} />
      <Build x={XL} y={610} size={60} color={GRN} parts={[[T`240 \div 2`, w(3, 'half of that')], [T`= 120\text{ min}`, w(3, 'one hundred twenty')]]} />
      <Card x={XL} y={705} w={1100} start={w(4, 'when would')} size={46} border={VIO}>Times match? Add them, then halve.</Card>
    </>
  );
};
const HalfBar: React.FC<{ x: number; y: number; color: string; start: number }> = ({ x, y, color, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: 600 * ease(f, start, 18), height: 50, borderRadius: 12, background: color }} />;
};

// ---------- Common traps ----------
const TrapPill: React.FC<{ letter: string; val: string; start: number; end?: number }> = ({ letter, val, start, end = INF }) => {
  const small = letter === 'B';
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: small ? 440 : 260, top: small ? 110 : 135, background: RED, color: '#fff', borderRadius: 999, padding: '6px 34px', fontSize: small ? 48 : 64, fontWeight: 900, whiteSpace: 'nowrap', transform: `scale(${pop(f, start)})`, transformOrigin: '0 50%', opacity: oo(f, start, end) }}>
      {letter}<span style={{ opacity: 0.6, margin: '0 18px' }}>·</span>{val}
    </div>
  );
};
const Bar: React.FC<{ x: number; y: number; w: number; start: number; end?: number; solid: boolean; color: string; h?: number }> = ({ x, y, w, start, end = INF, solid, color, h = 30 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 16);
  return (
    <svg style={{ position: 'absolute', left: x, top: y, opacity: oo(f, start, end) }} width={w + 4} height={h} viewBox={`0 0 ${w + 4} ${h}`}>
      <line x1={h / 2} y1={h / 2} x2={h / 2 + (w - h) * p} y2={h / 2} stroke={color} strokeWidth={solid ? h : h * 0.6} strokeLinecap={solid ? 'round' : 'butt'} strokeDasharray={solid ? undefined : '20 14'} />
    </svg>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, o = 0) => wf(scene, i, p, o);
  const e = (i: number) => at(scene, i) + 4;
  const R = road(12, RY);
  return (
    <>
      {/* D */}
      <TrapPill letter="D" val="240" start={0} end={e(1)} />
      <Build x={XL} y={250} end={e(1)} size={72} parts={[[T`120 + 120`, w(0, 'their two times')], [T`= 240`, w(0, 'added up')]]} />
      <Bar x={XL} y={400} w={600} start={w(0, 'their two times')} end={e(1)} solid color={GRN} />
      <Bar x={XL + 600} y={400} w={600} start={w(0, 'added up')} end={e(1)} solid color={VIO} />
      <Label x={XL} y={445} start={w(0, 'added up')} end={e(1)} size={46} color={RED} weight={900} center={false}>two times end to end</Label>
      <Bar x={XL} y={540} w={600} start={w(0, 'at the same time')} end={e(1)} solid color={GRN} />
      <Bar x={XL} y={600} w={600} start={w(0, 'at the same time')} end={e(1)} solid color={VIO} />
      <Label x={XL + 650} y={555} start={w(0, 'take half')} end={e(1)} size={50} color={GRN} weight={900} center={false}>same time: take half</Label>
      {/* C */}
      <TrapPill letter="C" val="180" start={at(scene, 1)} end={e(2)} />
      <Build x={XL} y={250} end={e(2)} size={72} parts={[[T`12 \times 15`, w(1, 'twelve kilometers')], [T`= 180`, w(1, 'fifteen minutes')]]} />
      <Bar x={XL} y={400} w={1200} start={w(1, 'walking the whole')} end={e(2)} solid={false} color={WALK} />
      <Label x={XL} y={445} start={w(1, 'walking the whole')} end={e(2)} size={46} color={RED} weight={900} center={false}>walking all 12 km</Label>
      {/* E */}
      <TrapPill letter="E" val="360" start={at(scene, 2)} end={e(3)} />
      <Build x={XL} y={250} end={e(3)} size={72} parts={[[T`180 + 180`, w(2, "what you'd get")], [T`= 360`, w(2, 'full walks')]]} />
      <Bar x={XL} y={400} w={600} start={w(2, 'two of those')} end={e(3)} solid={false} color={WALK} />
      <Bar x={XL + 600} y={400} w={600} start={w(2, 'full walks')} end={e(3)} solid={false} color={WALK} />
      <Label x={XL} y={445} start={w(2, 'full walks')} end={e(3)} size={46} color={RED} weight={900} center={false}>two full walks</Label>
      {/* B */}
      <TrapPill letter="B" val="150" start={at(scene, 3)} />
      <Lanes r={R} drop={9} start={at(scene, 3)} labels={[
        { lane: 'a', seg: 0, text: '9 km', start: w(3, 'nine') },
        { lane: 'a', seg: 1, text: '3 km', start: w(3, 'nine') },
        { lane: 'b', seg: 0, text: '9 km', start: w(3, 'nine') },
        { lane: 'b', seg: 1, text: '3 km', start: w(3, 'nine') },
      ]} />
      <Build x={XL} y={R1 - 40} color={VIO} parts={[[T`\text{Bo: }9 \times 15`, w(4, 'he walks')], [T`= 135`, w(4, 'one hundred thirty-five')]]} />
      <Build x={XL} y={R2 - 50} color={VIO} parts={[[T`3 \times 5`, w(4, 'then he bikes')], [T`= 15`, w(4, 'fifteen more')]]} />
      <Build x={XL} y={R3 - 60} color={VIO} parts={[[T`135 + 15`, w(4, 'fifteen more')], [T`= 150`, w(4, 'fifteen more', 20)]]} />
      <Build x={XR + 200} y={R1 - 40} color={GRN} parts={[[T`\text{Ana: }9 \times 5`, w(5, 'ana bikes')], [T`= 45`, w(5, 'forty-five plus')]]} />
      <Build x={XR + 200} y={R2 - 50} color={GRN} parts={[[T`3 \times 15`, w(5, 'walks three')], [T`= 45`, w(5, 'forty-five plus', 20)]]} />
      <Build x={XR + 200} y={R3 - 60} color={GRN} parts={[[T`45 + 45`, w(5, 'forty-five plus')], [T`= 90`, w(5, 'just ninety')]]} />
      <Chip x={960} y={735} center start={w(5, 'no tie')} color={RED} size={50}>150 and 90: no tie!</Chip>
    </>
  );
};

// ---------- Variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, o = 0) => wf(scene, i, p, o);
  const R = road(20, 640);
  const d = 20 * DROP;
  return (
    <>
      <Chip x={260} y={190} start={w(0, 'the road is')} color={C.ink} soft size={52}>road 20 km</Chip>
      <Chip x={260} y={280} start={w(0, 'the bike goes')} color={BLU} soft size={52}>bike 15 km/h</Chip>
      <Chip x={260} y={370} start={w(0, 'walk at six')} color={WALK} soft size={52}>walk 6 km/h</Chip>
      <Chip x={900} y={190} start={w(1, 'arrive together')} color={GRN} soft size={52}>same time</Chip>
      <Chip x={900} y={280} start={w(1, 'how many')} color={VIO} soft size={52}>? minutes</Chip>
      <QRoad r={R} drop={d} flagAt={w(1, 'same way')} bikeX={kx(R, 0)} />
      <Label x={960} y={R.y + 62} start={w(0, 'the road is')} size={50} weight={900}>20 km</Label>
      <Label x={kx(R, d)} y={R.y - 250} start={w(1, 'same way')} size={70} color={AMB} weight={900}>?</Label>
    </>
  );
};

// ---------- Variant answer ----------
const VA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, o = 0) => wf(scene, i, p, o);
  const R = road(20, RY);
  const d0 = 20 * DROP;
  const t2 = at(scene, 1, 0.1);
  const d = interpolate(f, [t2, t2 + 40], [d0, 10], cl);
  const t4 = at(scene, 3);
  return (
    <>
      <Lanes r={R} drop={d} labels={[
        { lane: 'a', seg: 0, text: '10 km', start: w(1, "that's ten") },
        { lane: 'a', seg: 1, text: '10 km', start: w(1, "that's ten") },
        { lane: 'b', seg: 0, text: '10 km', start: w(1, "that's ten") },
        { lane: 'b', seg: 1, text: '10 km', start: w(1, "that's ten") },
      ]} />
      <Label x={kx(R, d0)} y={AY - 170} start={0} end={t2} size={46} color={AMB} weight={900}>?</Label>
      <Build x={XL} y={R1} size={56} color={BLU} parts={[[T`60 \div 15`, w(0, 'sixty over fifteen')], [T`= 4\text{ min per km}`, w(0, 'four minutes')]]} />
      <Build x={XL} y={R2} size={56} color={WALK} parts={[[T`60 \div 6`, w(0, 'walking takes')], [T`= 10\text{ min per km}`, w(0, 'ten minutes')]]} />
      <Build x={XR + 100} y={R1} size={56} color={BLU} parts={[[T`10 \times 4`, w(2, 'ten times four')], [T`= 40`, w(2, 'is forty')]]} />
      <Build x={XR + 100} y={R2} size={56} color={WALK} parts={[[T`10 \times 10`, w(2, 'ten times ten')], [T`= 100`, w(2, 'one hundred minutes')]]} />
      <Build x={XL} y={R3} size={60} color={GRN} end={t4} parts={[[T`40 + 100`, w(2, 'add them')]]} />
      <Eq x={XL} y={R3} start={t4} size={60} color={GRN} tex={T`40 + 100 = 140\text{ minutes}`} />
      <Confetti x={1700} y={720} start={t4 - 4} seed={31} />
      <Badge2 x={1700} y={730} value="140" sub="min" start={t4 + 2} />
      <Chime start={lineEnd(scene, 3)} />
    </>
  );
};

// ---------- Recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, o = 0) => wf(scene, i, p, o);
  const R = road(12, RY);
  return (
    <>
      <Lanes r={R} drop={6} labels={[
        { lane: 'a', seg: 0, text: 'bike', start: w(0, 'each one bikes') },
        { lane: 'a', seg: 1, text: 'walk', start: w(0, 'each one bikes') },
        { lane: 'b', seg: 0, text: 'walk', start: w(0, 'each one bikes') },
        { lane: 'b', seg: 1, text: 'bike', start: w(0, 'each one bikes') },
      ]} />
      <Label x={kx(R, 6)} y={AY - 170} start={w(0, 'when two')} end={at(scene, 2)} size={52} color={AMB} weight={900}>half the way each</Label>
      <Chip x={960} y={560} center start={w(1, 'then one')} end={at(scene, 2)} color={GRN} soft size={56}>one person&apos;s trip = the answer</Chip>
      <SignOff start={at(scene, 2, 0.1)} text="See you down the road!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-rates': Sol1Rates,
  'sol1-tie': Sol1Tie,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail: two travelers, one bike, a 12 km road. No flag, no minutes, no answer.
export const Thumb: React.FC = () => {
  const x0 = 60, x1 = 560, y = 270;
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Who Walks', <span key="m" style={{ color: RED }}>More?</span>]}>
      <div style={{ position: 'relative', width: 620, height: 440 }}>
        <svg width={620} height={440} viewBox="0 0 620 440" style={{ position: 'absolute', left: 0, top: 0 }}>
          <line x1={x0} y1={y} x2={x1} y2={y} stroke="#cfd5e3" strokeWidth={24} strokeLinecap="round" />
          <line x1={x0} y1={y - 26} x2={x1} y2={y - 26} stroke={GRN} strokeWidth={10} strokeDasharray="18 12" />
          <line x1={x0} y1={y + 26} x2={x1} y2={y + 26} stroke={VIO} strokeWidth={10} strokeDasharray="18 12" />
          <line x1={x1} y1={y - 60} x2={x1} y2={y + 60} stroke="#6b7385" strokeWidth={7} />
          <text x={(x0 + x1) / 2} y={y + 130} textAnchor="middle" fontSize={60} fontWeight={900} fill={C.ink}>12 km</text>
        </svg>
        <div style={{ position: 'absolute', left: 110, top: 30, background: '#fff', border: `5px solid ${AMB}`, borderRadius: 999, padding: '4px 26px', fontSize: 54, fontWeight: 900, color: AMB, whiteSpace: 'nowrap' }}>1 bike</div>
        <BikeIcon x={(x0 + x1) / 2} y={y - 90} s={1.5} />
        <Tok x={x0} y={y - 26} letter="A" color={GRN} r={34} />
        <Tok x={x0} y={y + 26} letter="B" color={VIO} r={34} />
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
