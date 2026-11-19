import { Audio, AbsoluteFill, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Mark } from '../../lib/ui';

export const SLUG = '2026-11-17-escalator-steps';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const KIM = C.violet;
const LEE = C.primary;
const ESC = C.amber;
const ERR = C.red;
const OK = C.green;
const GREY = '#8a91a0';
const AM = (s: string) => `\\textcolor{#f59f0a}{${s}}`;
const KI = (s: string) => `\\textcolor{#7b61ff}{${s}}`;
const LE = (s: string) => `\\textcolor{#0cc281}{${s}}`;
const RD = (s: string) => `\\textcolor{#ef4343}{${s}}`;
const GN = (s: string) => `\\textcolor{#21c45d}{${s}}`;

const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;

// ---------- small building blocks ----------
const Card: React.FC<{ x: number; y: number; w: number; start: number; end?: number; color?: string; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, w, start, end, color, style, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 14) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 30px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', border: color ? `6px solid ${color}` : undefined, ...fadeUp(f, start), opacity: o, ...style }}>
      {children}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; children: React.ReactNode }> = ({ x, y, start, end, color = KIM, size = 44, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 40, padding: '8px 28px', fontSize: size, fontWeight: 800, whiteSpace: 'pre', lineHeight: 1.2, opacity: o, transform: `translateY(${(1 - o) * 14}px)` }}>
      {children}
    </div>
  );
};

const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string }> = ({ x, y, start, end, tex, size = 62, color = C.ink }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - o) * 16}px)` }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

/** Visible between frames a and b (fades). */
const Vis: React.FC<{ a?: number; b?: number; children: React.ReactNode }> = ({ a = -1, b = 1e9, children }) => {
  const f = useCurrentFrame();
  const o = (a < 0 ? 1 : ease(f, a, 8)) * (1 - ease(f, b, 8));
  if (o < 0.002) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number }> = ({ x, y, w, start }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 14);
  if (p <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * p, height: 10, borderRadius: 5, background: ERR, transform: 'rotate(-2deg)', transformOrigin: 'left center' }} />;
};

const Hl: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end, color = C.ink }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x - 6, top: y - 6, width: w + 12, height: h + 12, boxSizing: 'border-box', border: `7px dashed ${color}`, borderRadius: 16, opacity: o }} />;
};

type Ph = [number, React.ReactNode][];
const pick = (f: number, ph: Ph) => {
  let r: React.ReactNode = null;
  for (const [a, n] of ph) if (f >= a) r = n;
  return r;
};

// ---------- Figure B: the step bar ----------
const Bar: React.FC<{ x?: number; y: number; pps: number; own: number; tot: number; col: string; at: number; escAt?: number; ownLab?: Ph; escLab?: Ph; fs?: number; h?: number; grey?: boolean }> = ({
  x = 980, y, pps, own, tot, col, at: a, escAt, ownLab = [], escLab = [], fs = 46, h = 70,
}) => {
  const f = useCurrentFrame();
  const o1 = ease(f, a, 12);
  const o2 = ease(f, escAt ?? a, 12);
  const lab = (n: React.ReactNode) => <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: fs, fontWeight: 900, color: '#fff', whiteSpace: 'nowrap' }}>{n}</div>;
  return (
    <>
      <div style={{ position: 'absolute', left: x, top: y, width: tot * pps, height: h, borderRadius: 18, background: '#e9ecf3', opacity: o1 }} />
      <div style={{ position: 'absolute', left: x, top: y, width: own * pps, height: h, borderRadius: '18px 0 0 18px', background: col, opacity: o1, transform: `scaleX(${0.6 + 0.4 * o1})`, transformOrigin: 'left' }}>
        {lab(pick(f, ownLab))}
      </div>
      <div style={{ position: 'absolute', left: x + own * pps, top: y, width: (tot - own) * pps, height: h, borderRadius: '0 18px 18px 0', background: ESC, opacity: o2 }}>
        {lab(pick(f, escLab))}
      </div>
    </>
  );
};

const Brace: React.FC<{ x?: number; y: number; w: number; start: number; ph: Ph; color?: string }> = ({ x = 980, y, w, start, ph, color = C.ink }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, opacity: o }}>
      <div style={{ textAlign: 'center', fontSize: 46, fontWeight: 800, color, height: 60, lineHeight: '60px' }}>{pick(f, ph)}</div>
      <div style={{ height: 18, border: `6px solid ${color}`, borderBottom: 'none', borderRadius: '10px 10px 0 0', marginTop: 4 }} />
    </div>
  );
};

const Time: React.FC<{ x?: number; y: number; w: number; start: number; color: string; children: React.ReactNode }> = ({ x = 980, y, w, start, color, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w * o, height: 46, borderRadius: 23, background: color, opacity: 0.9, color: '#fff', fontSize: 38, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', whiteSpace: 'nowrap' }}>
      {children}
    </div>
  );
};

// ---------- Figure A: the escalator ----------
type G = { s: number; tx: number; ty: number };
const FULL: G = { s: 1, tx: 0, ty: 0 };
const SMALL: G = { s: 0.85, tx: 46, ty: 117 };
const stairPath = (() => {
  let d = 'M140 780';
  for (let i = 0; i < 8; i++) {
    const x = 140 + 90 * i;
    const y = 780 - 67.5 * (i + 1);
    d += ` L${x} ${y} L${x + 90} ${y}`;
  }
  return `${d} L860 780 Z`;
})();
const riderXY = (p: number): [number, number] => (p < 0 ? [140 + 720 * p, 720] : [140 + 720 * p, 780 - 540 * p - 60]);

/** Staircase art in native coordinates (stairs 140..860 x 240..780). */
const StairsArt: React.FC<{ arrow?: string; arrowScale?: number; arrowText?: string }> = ({ arrow = C.ink, arrowScale = 1, arrowText = '↑ moving' }) => (
  <g>
    <line x1={40} y1={780} x2={140} y2={780} stroke={C.ink} strokeWidth={8} strokeLinecap="round" />
    <line x1={860} y1={240} x2={960} y2={240} stroke={C.ink} strokeWidth={8} strokeLinecap="round" />
    <path d={stairPath} fill="#dfe3ec" stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
    <line x1={140} y1={650} x2={860} y2={110} stroke="#b9bfcb" strokeWidth={12} strokeLinecap="round" />
    <text x={470} y={730} fontSize={50} fontWeight={800} fill={arrow} textAnchor="middle" transform={`translate(0 0) scale(1)`} style={{ transformOrigin: '470px 710px', transform: `scale(${arrowScale})` }}>
      {arrowText}
    </text>
  </g>
);

const Esc: React.FC<{ g: G; arrow?: string; arrowScale?: number; arrowText?: string; children?: React.ReactNode }> = ({ g, arrow, arrowScale, arrowText, children }) => (
  <Stage>
    <g transform={`translate(${g.tx} ${g.ty}) scale(${g.s})`}>
      <StairsArt arrow={arrow} arrowScale={arrowScale} arrowText={arrowText} />
      {children}
    </g>
  </Stage>
);

const Rider: React.FC<{ p: number; color: string; letter?: string; op?: number }> = ({ p, color, letter, op = 1 }) => {
  const [x, y] = riderXY(p);
  return (
    <g opacity={op}>
      <circle cx={x} cy={y} r={26} fill={color} stroke="#fff" strokeWidth={4} />
      {letter && <text x={x} y={y + 13} fontSize={36} fontWeight={900} fill="#fff" textAnchor="middle">{letter}</text>}
    </g>
  );
};

/** A coloured stripe along the stairs from p0 to p1, drawing itself from `start`. */
const Seg: React.FC<{ p0: number; p1: number; color: string; start: number; dur?: number; off?: number; w?: number }> = ({ p0, p1, color, start, dur = 24, off = 40, w = 16 }) => {
  const f = useCurrentFrame();
  const k = ease(f, start, dur);
  if (k <= 0) return null;
  const a = riderXY(p0);
  const b = riderXY(p0 + (p1 - p0) * k);
  return <line x1={a[0]} y1={a[1] + 60 - off} x2={b[0]} y2={b[1] + 60 - off} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={0.95} />;
};

const pt = (g: G, x: number, y: number): [number, number] => [g.tx + g.s * x, g.ty + g.s * y];

// ---------- choice row ----------
type St = { from: number; kind: 'red' | 'amber' | 'green' };
const CRow: React.FC<{ x: number; y: number; at: (i: number) => number; st?: Record<number, St[]>; size?: number; only?: number[] }> = ({ x, y, at: when, st = {}, size = 48, only }) => {
  const f = useCurrentFrame();
  const vals = [48, 64, 72, 80, 96];
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18 }}>
      {vals.map((v, i) => {
        if (only && !only.includes(i)) return null;
        const cur = (st[i] ?? []).filter((s) => f >= s.from).pop();
        const bg = cur?.kind === 'red' ? '#fdeaea' : cur?.kind === 'green' ? OK : C.card;
        const bd = cur?.kind === 'red' ? ERR : cur?.kind === 'amber' ? ESC : cur?.kind === 'green' ? OK : 'transparent';
        const col = cur?.kind === 'green' ? '#fff' : cur?.kind === 'red' ? ERR : C.ink;
        const sc = cur?.kind === 'green' ? 1 + 0.12 * pop(f, cur.from, 30) : 1;
        return (
          <div key={i} style={{ ...fadeUp(f, when(i), 10), background: bg, border: `5px solid ${bd}`, borderRadius: 18, padding: '6px 22px', fontSize: size, fontWeight: 800, color: col, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap', transform: `${fadeUp(f, when(i), 10).transform} scale(${sc})` }}>
            <span style={{ color: cur?.kind === 'green' ? '#fff' : C.muted, fontSize: size * 0.7, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {v}
          </div>
        );
      })}
    </div>
  );
};

const Q1 = 'An escalator moves up at a steady speed. Kim walks up the moving escalator at 1 step per second and takes 20 steps to reach the top. Lee walks up it at 2 steps per second and takes 32 steps. How many steps are visible on the escalator when it is stopped?';
const QV = 'An escalator moves up at a steady speed. Ava walks up it at 2 steps per second and takes 30 steps. Max walks up it at 3 steps per second and takes 36 steps. How many steps are visible when it is stopped?';

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const kp = interpolate(f, [78, 130], [0, 1], clamp);
  const lp = interpolate(f, [134, 176], [-0.08, 1], clamp);
  const kn = Math.round(kp * 20);
  const ln = Math.round(Math.max(0, lp) * 32);
  const kop = 1 - ease(f, 134, 10);
  const lop = 1 - ease(f, 180, 12);
  return (
    <Bg>
      <Esc g={FULL}>
        <Rider p={f < 78 ? 0 : kp} color={KIM} letter="K" op={kop} />
        <Rider p={f < 134 ? -0.08 : lp} color={LEE} letter="L" op={lop} />
      </Esc>
      <Chip x={150} y={190} start={74} color={KIM}>Kim · {kn} steps</Chip>
      <Chip x={150} y={275} start={132} color={LEE}>Lee · {ln} steps</Chip>
    </Bg>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const pulse = 1 + 0.12 * Math.max(0, Math.sin(((f - s(1, 0.3)) / 10) * 1)) * (f > s(1, 0.3) && f < s(1, 0.9) ? 1 : 0);
  return (
    <Bg>
      <Esc g={SMALL} arrowScale={pulse}>
        <Rider p={0.1} color={KIM} letter="K" />
        <Rider p={0.26} color={LEE} letter="L" />
      </Esc>
      <Chip x={90} y={190} start={s(2, 0.35)} color={KIM} size={40}>Kim · 1 step/s · 20 steps</Chip>
      <Chip x={90} y={272} start={s(3, 0.3)} color={LEE} size={40}>Lee · 2 steps/s · 32 steps</Chip>
      <Card x={980} y={150} w={880} start={0} style={{ fontSize: 38, fontWeight: 600, lineHeight: 1.32, padding: '20px 30px' }}>
        An escalator <Mark on={s(1, 0.4)}>moves up at a steady speed</Mark>. Kim walks up the moving escalator at <Mark on={s(2, 0.3)}>1 step per second</Mark> and takes <Mark on={s(2, 0.6)}>20 steps</Mark> to reach the top. Lee walks up it at{' '}
        <Mark on={s(3, 0.2)}>2 steps per second</Mark> and takes <Mark on={s(3, 0.6)}>32 steps</Mark>. <Mark on={s(4, 0.1)}>How many steps are visible on the escalator when it is stopped?</Mark>
      </Card>
      <CRow x={980} y={700} at={(i) => s(5, 0.22 + 0.13 * i)} />
    </Bg>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const off = ease(f, s(0, 0.2), 14);
  const a = riderXY(0);
  void a;
  const br = ease(f, s(0, 0.55), 30);
  return (
    <Bg>
      <Esc g={SMALL} arrow={off > 0.5 ? '#b9bfcb' : C.ink} arrowText={off > 0.5 ? '↑ off' : '↑ moving'}>
        {br > 0.01 && <line x1={110} y1={580} x2={110 + 720 * br} y2={580 - 540 * br} stroke={C.ink} strokeWidth={9} strokeLinecap="round" />}
        {br > 0.98 && <path d="M790 90 L830 40 L836 104 Z" fill={C.ink} />}
      </Esc>
      <Chip x={1000} y={190} start={s(0, 0.2)} color={GREY} size={46}>switched off</Chip>
      <Chip x={1000} y={270} start={s(0, 0.55)} color={C.ink} size={46}>? steps, bottom to top</Chip>
      <Chip x={1000} y={400} start={s(1, 0.1)} color={KIM} size={46}>Kim · slower walker</Chip>
      <Chip x={1000} y={490} start={s(1, 0.3)} color={LEE} size={46}>Lee · faster walker</Chip>
      <Chip x={1000} y={590} start={s(1, 0.6)} color={C.ink} size={46}>faster → shorter ride</Chip>
    </Bg>
  );
};

// ---------- try ----------
const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={120} y={140} w={1020} start={0} style={{ fontSize: 40, fontWeight: 600, lineHeight: 1.32, padding: '20px 32px' }}>{Q1}</Card>
    <CRow x={130} y={690} at={() => 4} />
    <Countdown scene={scene} seconds={5} x={1500} y={600} tick={TICK} />
  </Bg>
);
const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={120} y={160} w={1020} start={0} style={{ fontSize: 46, fontWeight: 600, lineHeight: 1.32, padding: '22px 34px' }}>{QV}</Card>
    <Countdown scene={scene} seconds={5} x={1500} y={600} tick={TICK} />
  </Bg>
);

// ---------- sol1-picture ----------
const Pic: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const sp = f < s(1, 0.3) ? 1 : 0.4;
  void sp;
  return (
    <Bg>
      <Esc g={SMALL}>
        <Rider p={0.5} color={GREY} />
        <Seg p0={0} p1={1} color={GREY} start={s(0, 0.4)} dur={s(0, 0.95) - s(0, 0.4)} />
        <Seg p0={0.4} p1={1} color={ESC} start={s(1, 0.3)} />
      </Esc>
      <Chip x={90} y={300} start={s(0, 0.4)} end={s(1, 0.15)} color={GREY} size={42}>{'you rise\nthe whole staircase'}</Chip>
      <Chip x={90} y={500} start={s(1, 0.25)} color={GREY} size={40}>your feet</Chip>
      <Chip x={90} y={250} start={s(1, 0.4)} color={ESC} size={40}>escalator carries you</Chip>
      <Brace y={210} w={860} start={s(1, 0.5)} ph={[[0, 'stopped steps']]} />
      <Bar y={290} pps={10.75} own={32} tot={80} col={GREY} at={s(1, 0.5)} ownLab={[[s(1, 0.6), 'your steps']]} escLab={[[s(1, 0.7), "escalator's steps"]]} fs={42} />
      <Card x={980} y={430} w={880} start={s(2, 0.1)} style={{ fontSize: 52, fontWeight: 800, lineHeight: 1.3 }}>
        <div>stopped steps =</div>
        <div>your steps + <span style={{ color: ESC }}>escalator's steps</span></div>
      </Card>
      <Card x={980} y={630} w={880} start={s(3, 0.35)} style={{ fontSize: 52, fontWeight: 800, lineHeight: 1.3 }}>
        <div>escalator speed</div>
        <div>= <span style={{ color: ESC }}>x</span> steps per second</div>
      </Card>
    </Bg>
  );
};

// ---------- sol1-times ----------
const Times: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  return (
    <Bg>
      <Eq x={100} y={170} start={s(0, 0.35)} tex={`${KI('\\text{Kim: }')}20 \\div 1 = 20\\text{ s}`} />
      <Eq x={100} y={270} start={s(1, 0.35)} tex={`${LE('\\text{Lee: }')}32 \\div 2 = 16\\text{ s}`} />
      <Eq x={100} y={430} start={s(2, 0.5)} tex={`${KI('\\text{Kim: }')}20 + ${AM('20x')}`} size={68} />
      <Eq x={100} y={560} start={s(3, 0.5)} tex={`${LE('\\text{Lee: }')}32 + ${AM('16x')}`} size={68} />
      <Brace y={250} w={860} start={s(0, 0.5)} ph={[[0, 'stopped steps']]} />
      <Bar y={330} pps={10.75} own={20} tot={80} col={KIM} at={s(0, 0.6)} escAt={s(2, 0.45)} ownLab={[[s(0, 0.6), '20']]} escLab={[[s(2, 0.5), '20x']]} />
      <Bar y={520} pps={10.75} own={32} tot={80} col={LEE} at={s(1, 0.6)} escAt={s(3, 0.45)} ownLab={[[s(1, 0.6), '32']]} escLab={[[s(3, 0.5), '16x']]} />
      <Chip x={1300} y={410} start={s(2, 0.65)} color={ESC} size={40}>20 s × x</Chip>
      <Chip x={1300} y={600} start={s(3, 0.65)} color={ESC} size={40}>16 s × x</Chip>
    </Bg>
  );
};

// ---------- sol1-solve ----------
const Solve: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const done = s(3, 0.97);
  const fl = f > s(0, 0.5) && f < s(0, 0.9) ? 1 : 0;
  return (
    <Bg>
      <Eq x={100} y={170} start={s(0, 0.55)} tex={`20 + ${AM('20x')} = 32 + ${AM('16x')}`} />
      <Eq x={100} y={270} start={s(1, 0.5)} tex={`20 + ${AM('4x')} = 32`} />
      <Chip x={620} y={288} start={s(1, 0.3)} color={ESC} size={38}>{'−16x'}</Chip>
      <Eq x={100} y={370} start={s(2, 0.3)} tex={`${AM('4x')} = 12`} />
      <Chip x={430} y={388} start={s(2, 0.2)} color={C.ink} size={38}>{'−20'}</Chip>
      <Eq x={100} y={470} start={s(2, 0.65)} tex={`${AM('x = 3')}`} />
      <Chip x={380} y={488} start={s(2, 0.75)} color={ESC} size={38}>3 steps per second</Chip>
      <Eq x={100} y={600} start={s(3, 0.25)} tex={`20 + 20 \\times 3 = 20 + 60 = ${f >= done ? GN('80') : '80'}`} size={56} />
      <Eq x={100} y={700} start={s(4, 0.25)} tex={`32 + 16 \\times 3 = 32 + 48 = 80\\ \\checkmark`} size={56} />
      <Hl x={1840} y={190} w={0} h={420} start={s(0, 0.5)} end={s(0, 0.92)} color={C.primary} />
      <Brace y={190} w={860} start={0} ph={[[0, 'stopped steps'], [done, '80']]} color={f >= done ? OK : C.ink} />
      <Bar y={260} pps={10.75} own={20} tot={80} col={KIM} at={0} ownLab={[[0, '20']]} escLab={[[0, '20x'], [s(3, 0.35), '20 × 3 = 60']]} />
      <Bar y={420} pps={10.75} own={32} tot={80} col={LEE} at={0} ownLab={[[0, '32']]} escLab={[[0, '16x'], [s(4, 0.35), '16 × 3 = 48']]} />
      <CRow x={980} y={560} at={() => 0} st={{ 3: [{ from: done, kind: 'green' }] }} size={44} />
      <Sequence from={done} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
    </Bg>
  );
};

// ---------- sol2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  return (
    <Bg>
      <Chip x={100} y={170} start={s(0, 0.2)} color={C.violet} size={46}>compare the rides</Chip>
      <Brace y={210} w={860} start={s(0, 0.4)} ph={[[0, 'stopped steps']]} />
      <Bar y={280} pps={10.75} own={20} tot={80} col={KIM} at={s(0, 0.5)} ownLab={[[0, 'Kim 20']]} escLab={[[s(5, 0.3), '20 × 3 = 60']]} />
      <Bar y={440} pps={10.75} own={32} tot={80} col={LEE} at={s(0, 0.6)} ownLab={[[0, <span style={{ paddingRight: 130 }}>Lee 32</span>]]} />
      <Hl x={1195} y={440} w={129} h={70} start={s(1, 0.5)} end={s(2, 0.05)} color={LEE} />
      <Hl x={1195} y={280} w={129} h={70} start={s(2, 0.45)} color={ESC} />
      <Chip x={980} y={600} start={s(1, 0.55)} color={LEE} size={40}>{'32 − 20 = 12 more'}</Chip>
      <Chip x={980} y={672} start={s(2, 0.55)} color={ESC} size={40}>escalator: 12 fewer for Lee</Chip>
      <Time y={365} w={860} start={s(3, 0.4)} color={KIM}>20 s</Time>
      <Time y={525} w={688} start={s(3, 0.55)} color={LEE}>16 s</Time>
      <Chip x={980} y={744} start={s(3, 0.8)} color={C.ink} size={40}>{'20 − 16 = 4 s shorter'}</Chip>
      <Card x={100} y={270} w={780} start={s(4, 0.35)} style={{ fontSize: 52, fontWeight: 800, lineHeight: 1.3 }}>
        <div>12 steps in 4 s</div>
        <div style={{ color: ESC }}>12 ÷ 4 = 3 steps per second</div>
      </Card>
      <Eq x={100} y={480} start={s(5, 0.55)} tex={`${AM('60')} + 20 = ${GN('80')}`} size={68} />
      <Card x={100} y={610} w={780} start={s(6, 0.35)} style={{ fontSize: 48, fontWeight: 800, lineHeight: 1.3 }}>
        <div>Two trips, one total?</div>
        <div style={{ color: C.primary }}>Look at what changed.</div>
      </Card>
    </Bg>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const blk = (i: number, ch: React.ReactNode, keep = false) => (
    <Vis a={s(i, 0.05)} b={keep ? undefined : s(i + 1, 0)}>{ch}</Vis>
  );
  return (
    <Bg>
      <CRow x={100} y={150} at={(i) => 4 + 4 * i} size={44} st={{ 0: [{ from: s(0, 0.1), kind: 'red' }], 4: [{ from: s(2, 0.1), kind: 'red' }], 1: [{ from: s(4, 0.1), kind: 'red' }], 2: [{ from: s(6, 0.1), kind: 'amber' }, { from: s(8, 0.6), kind: 'red' }] }} />
      <Vis b={s(2, 0)}>
        <Bar x={1380} y={160} pps={6} own={32} tot={80} col={LEE} at={0} ownLab={[[0, '32']]} escLab={[[0, '48']]} fs={36} h={56} />
        <Hl x={1380 + 192} y={160} w={288} h={56} start={s(0, 0.3)} end={s(1, 0)} color={ESC} />
        <Hl x={1380} y={160} w={192} h={56} start={s(1, 0.3)} end={s(2, 0)} color={LEE} />
      </Vis>
      {blk(0, <>
        <Eq x={100} y={340} start={s(0, 0.4)} tex={AM('16 \\times 3 = 48')} size={72} />
        <Chip x={100} y={470} start={s(0, 0.6)} color={ESC} size={42}>escalator's part of Lee's ride</Chip>
      </>)}
      {blk(1, <>
        <Eq x={100} y={340} start={s(1, 0.4)} tex={`${AM('48')} + ${LE('32')} = 80`} size={72} />
        <Chip x={100} y={470} start={s(1, 0.6)} color={LEE} size={42}>his own steps count too</Chip>
      </>)}
      {blk(2, <Eq x={100} y={340} start={s(2, 0.4)} tex={RD('32 \\times 3 = 96')} size={72} />, false)}
      <Vis a={s(3, 0.05)} b={s(4, 0)}>
        <Eq x={100} y={340} start={0} tex={RD('32 \\times 3 = 96')} size={72} />
        <Strike x={90} y={385} w={560} start={s(3, 0.15)} />
        <Chip x={100} y={470} start={s(3, 0.35)} color={ESC} size={42}>3 = steps per second</Chip>
        <Chip x={100} y={560} start={s(3, 0.6)} color={LEE} size={42}>Lee rode 16 s, not 32</Chip>
      </Vis>
      <Vis a={s(4, 0.05)} b={s(6, 0)}>
        <Eq x={100} y={340} start={s(4, 0.3)} tex={`32 + 16 \\times ${f >= s(5, 0) ? RD('2') : '2'} = 64`} size={72} />
      </Vis>
      {blk(4, <Chip x={100} y={470} start={s(4, 0.5)} color={ERR} size={42}>{"Lee's speed 2 used for the escalator"}</Chip>)}
      <Vis a={s(5, 0.05)} b={s(6, 0)}>
        <Chip x={100} y={470} start={s(5, 0.4)} color={ERR} size={42}>{"Lee's feet"}</Chip>
        <Strike x={90} y={385} w={640} start={s(5, 0.6)} />
      </Vis>
      {blk(6, <>
        <Eq x={100} y={340} start={s(6, 0.4)} tex={'72 - 32 = 40'} size={72} />
        <Chip x={100} y={470} start={s(6, 0.65)} color={ESC} size={42}>escalator's steps</Chip>
      </>)}
      {blk(7, <>
        <Eq x={100} y={300} start={s(7, 0.1)} tex={`${AM('40')}\\text{ steps in }16\\text{ s}`} size={58} />
        <Eq x={100} y={390} start={s(7, 0.3)} tex={`= ${AM('10')}\\text{ steps every }4\\text{ s}`} size={58} />
        <Eq x={100} y={500} start={s(7, 0.55)} tex={'20\\text{ s} = 5 \\times 4\\text{ s}'} size={58} />
        <Eq x={100} y={600} start={s(7, 0.75)} tex={'5 \\times 10 = 50'} size={58} />
      </>)}
      <Vis a={s(8, 0.05)}>
        <Eq x={100} y={340} start={s(8, 0.1)} tex={'72 - 20 = 52'} size={72} />
        <Eq x={100} y={450} start={s(8, 0.4)} tex={RD('50 \\neq 52')} size={72} />
      </Vis>
    </Bg>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  return (
    <Bg>
      <Esc g={SMALL}>
        <Rider p={0.1} color={KIM} letter="A" />
        <Rider p={0.26} color={LEE} letter="M" />
      </Esc>
      <Chip x={90} y={190} start={s(0, 0.55)} color={KIM} size={40}>Ava · 2 steps/s · 30 steps</Chip>
      <Chip x={90} y={272} start={s(1, 0.3)} color={LEE} size={40}>Max · 3 steps/s · 36 steps</Chip>
      <Card x={980} y={170} w={880} start={0} style={{ fontSize: 40, fontWeight: 600, lineHeight: 1.32, padding: '22px 32px' }}>
        An escalator moves up at a steady speed. Ava walks up it at <Mark on={s(0, 0.45)}>2 steps per second</Mark> and takes <Mark on={s(0, 0.8)}>30 steps</Mark>. Max walks up it at{' '}
        <Mark on={s(1, 0.2)}>3 steps per second</Mark> and takes <Mark on={s(1, 0.6)}>36 steps</Mark>. <Mark on={s(2, 0.1)}>How many steps are visible when it is stopped?</Mark>
      </Card>
    </Bg>
  );
};

// ---------- variant-answer ----------
const VA: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const done = s(4, 0.3);
  const P = 860 / 60;
  return (
    <Bg>
      <Eq x={100} y={170} start={s(0, 0.2)} tex={`${KI('\\text{Ava: }')}30 \\div 2 = 15\\text{ s}`} />
      <Eq x={100} y={265} start={s(0, 0.6)} tex={`${LE('\\text{Max: }')}36 \\div 3 = 12\\text{ s}`} />
      <Eq x={100} y={380} start={s(2, 0.3)} tex={`15 - 12 = 3\\text{ s shorter}`} size={58} />
      <Eq x={100} y={470} start={s(2, 0.65)} tex={`6 \\div 3 = ${AM('2')}\\text{ steps per second}`} size={58} />
      <Eq x={100} y={590} start={s(3, 0.55)} tex={`${AM('30')} + 30 ${f >= done ? `= ${GN('60')}` : ''}`} size={68} />
      <Eq x={100} y={690} start={s(4, 0.62)} tex={`36 + 12 \\times 2 = 60\\ \\checkmark`} size={62} />
      <Brace y={200} w={860} start={s(0, 0.3)} ph={[[0, 'stopped steps'], [done, '60']]} color={f >= done ? OK : C.ink} />
      <Bar y={290} pps={P} own={30} tot={60} col={KIM} at={s(0, 0.4)} ownLab={[[0, '30']]} escLab={[[s(3, 0.3), '15 × 2 = 30']]} />
      <Bar y={440} pps={P} own={36} tot={60} col={LEE} at={s(0, 0.6)} ownLab={[[0, '36']]} escLab={[[s(4, 0.55), '12 × 2 = 24']]} />
      <Hl x={980 + 30 * P} y={440} w={6 * P} h={70} start={s(1, 0.4)} end={s(2, 0.1)} color={LEE} />
      <Chip x={980} y={560} start={s(1, 0.45)} color={LEE} size={40}>{'36 − 30 = 6 more'}</Chip>
      <Chip x={980} y={640} start={s(1, 0.75)} color={ESC} size={40}>escalator: 6 fewer</Chip>
      <Sequence from={done} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
    </Bg>
  );
};

// ---------- recap ----------
const IconEqual: React.FC = () => (
  <svg width={190} height={110} viewBox="0 0 190 110">
    <rect x={10} y={14} width={170} height={30} rx={8} fill={KIM} />
    <rect x={10} y={64} width={170} height={30} rx={8} fill={LEE} />
  </svg>
);
const IconSplit: React.FC = () => (
  <svg width={190} height={110} viewBox="0 0 190 110">
    <rect x={10} y={34} width={70} height={42} rx={8} fill={KIM} />
    <rect x={80} y={34} width={100} height={42} rx={8} fill={ESC} />
  </svg>
);
const Recap: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const row = (y: number, i: number, icon: React.ReactNode, children: React.ReactNode) => (
    <Card x={160} y={y} w={1600} start={s(i, 0.1)} style={{ display: 'flex', alignItems: 'center', gap: 36, fontSize: 50, fontWeight: 800, lineHeight: 1.25 }}>
      {icon}
      <div>{children}</div>
    </Card>
  );
  return (
    <Bg>
      {row(200, 0, <IconEqual />, <>Count the stopped steps two ways. <span style={{ color: C.primary }}>Set the counts equal.</span></>)}
      {row(420, 1, <IconSplit />, <>Walking up: <span style={{ color: KIM }}>your steps</span> + <span style={{ color: ESC }}>the escalator's steps</span> during your ride.</>)}
      {row(640, 2, <div style={{ width: 190, textAlign: 'center', fontSize: 72 }}>{'÷'}</div>, <>ride time = <span style={{ color: KIM }}>your steps</span> ÷ your walking speed</>)}
      <SignOff start={s(3, 0.1)} text="Count every step!" />
    </Bg>
  );
};

// ---------- wiring ----------
const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-picture': Pic,
  'sol1-times': Times,
  'sol1-solve': Solve,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style" /> : null);

// ---------- thumbnail ----------
export const Thumb: React.FC = () => {
  const rk = riderXY(0.42);
  const rl = riderXY(0.78);
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['How many', <span key="b" style={{ color: ERR }}>steps?</span>]}>
      <svg viewBox="0 0 680 600" style={{ width: '100%', height: '100%' }}>
        <g transform="translate(10 90) scale(0.6)">
          <StairsArt arrowText="" />
          <circle cx={rk[0]} cy={rk[1]} r={34} fill={KIM} stroke="#fff" strokeWidth={5} />
          <text x={rk[0]} y={rk[1] + 16} fontSize={46} fontWeight={900} fill="#fff" textAnchor="middle">K</text>
          <circle cx={rl[0]} cy={rl[1]} r={34} fill={LEE} stroke="#fff" strokeWidth={5} />
          <text x={rl[0]} y={rl[1] + 16} fontSize={46} fontWeight={900} fill="#fff" textAnchor="middle">L</text>
          <line x1={110} y1={580} x2={830} y2={40} stroke={C.ink} strokeWidth={10} strokeLinecap="round" />
          <path d="M790 90 L836 36 L842 110 Z" fill={C.ink} />
          <text x={250} y={350} fontSize={190} fontWeight={900} fill={ERR} textAnchor="middle">?</text>
        </g>
        <rect x={10} y={10} width={380} height={56} rx={28} fill={KIM} />
        <text x={200} y={48} fontSize={32} fontWeight={800} fill="#fff" textAnchor="middle">1 step/s · 20 steps</text>
        <rect x={10} y={76} width={400} height={56} rx={28} fill={LEE} />
        <text x={210} y={114} fontSize={32} fontWeight={800} fill="#fff" textAnchor="middle">2 steps/s · 32 steps</text>
      </svg>
    </ThumbFrame>
  );
};
