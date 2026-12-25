import { useCurrentFrame } from 'remotion';
import { clamp, ease } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Card, Chime, Chip, Cross, FB, GRN, MUTED, RED, SLUG, TICK, Tick, TexRow, Txt, VIO } from './kit';

export { SLUG };

const L = at;
const OK = C.green;
const BOT = 680; // candle base line
const CX1 = 250, CX2 = 520; // candle centres (first, second)
const RX = 880; // right-hand zone starts here

/** Piecewise ease through [frame, value] keyframes (holds the last value). */
const kf = (f: number, pts: [number, number][]) => {
  let v = pts[0][1];
  for (let i = 1; i < pts.length; i++) {
    const [f0, v0] = pts[i - 1], [f1, v1] = pts[i];
    if (f >= f1) v = v1;
    else if (f > f0) { const p = ease(f, f0, f1 - f0); v = v0 + (v1 - v0) * p; break; }
    else break;
  }
  return v;
};

// ---------- candle ----------
const Candle: React.FC<{ x: number; left: number; color: string; parts?: number; ppp?: number; flame?: number; marks?: number; ghost?: boolean; start?: number; w?: number }> = ({ x, left, color, parts = 12, ppp = 36, flame, marks, ghost, start = -20, w = 110 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10);
  if (o <= 0) return null;
  const top = BOT - left * ppp;
  const fullTop = BOT - parts * ppp;
  const lit = flame !== undefined && f >= flame && left > 0.05;
  const fl = 1 + 0.07 * Math.sin(f / 2.2 + x) ;
  const fp = lit ? ease(f, flame!, 8) : 0;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o }}>
      <div style={{ position: 'absolute', left: x - w / 2 - 25, top: BOT, width: w + 50, height: 14, borderRadius: 7, background: '#9aa5b1' }} />
      {ghost && left < parts - 0.05 && <div style={{ position: 'absolute', left: x - w / 2, top: fullTop, width: w, height: (parts - left) * ppp, boxSizing: 'border-box', border: `4px dashed ${color}77`, borderBottom: 'none', borderRadius: '12px 12px 0 0' }} />}
      {left > 0.02 && (
        <div style={{ position: 'absolute', left: x - w / 2, top, width: w, height: left * ppp, boxSizing: 'border-box', background: `${color}30`, border: `5px solid ${color}`, borderBottom: 'none', borderRadius: '12px 12px 0 0', overflow: 'hidden' }}>
          {marks !== undefined && Array.from({ length: parts - 1 }, (_, k) => k + 1).filter((k) => k < left).map((k) => (
            <div key={k} style={{ position: 'absolute', left: 0, right: 0, bottom: k * ppp - 2.5, height: 3, background: color, opacity: ease(f, marks + k * 2, 8) * 0.8 }} />
          ))}
        </div>
      )}
      {left > 0.02 && <div style={{ position: 'absolute', left: x - 3, top: top - 18, width: 6, height: 18, background: '#555', borderRadius: 3 }} />}
      {lit && (
        <svg width={70} height={110} viewBox="0 0 70 110" style={{ position: 'absolute', left: x - 35, top: top - 18 - 100, transformOrigin: '35px 100px', transform: `scale(${fp * fl}, ${fp * (2 - fl)})` }}>
          <path d="M35 4 C48 30 62 48 62 72 C62 92 50 104 35 104 C20 104 8 92 8 72 C8 48 22 30 35 4 Z" fill="#ffb02e" />
          <path d="M35 40 C42 56 50 64 50 78 C50 92 43 100 35 100 C27 100 20 92 20 78 C20 64 28 56 35 40 Z" fill="#fff3b0" />
        </svg>
      )}
    </div>
  );
};

// ---------- clock ----------
const Clock: React.FC<{ cx: number; cy: number; r?: number; base: number; T: number; start: number; end?: number; label?: string }> = ({ cx, cy, r = 80, base, T, start, end, label }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end !== undefined ? 1 - ease(f, end, 10) : 1);
  if (o <= 0.001) return null;
  const hA = (((base + T) % 12) * 30 * Math.PI) / 180, mA = ((T % 1) * 360 * Math.PI) / 180;
  const pt = (a: number, l: number) => [cx + Math.sin(a) * l, cy - Math.cos(a) * l] as const;
  const [hx, hy] = pt(hA, r * 0.5), [mx, my] = pt(mA, r * 0.8);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o }}>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        <circle cx={cx} cy={cy} r={r} fill={C.card} stroke={C.ink} strokeWidth={6} />
        {Array.from({ length: 12 }, (_, k) => { const a = (k * 30 * Math.PI) / 180; const [x1, y1] = pt(a, r * 0.84), [x2, y2] = pt(a, r * 0.95); return <line key={k} x1={x1} y1={y1} x2={x2} y2={y2} stroke={C.ink} strokeWidth={k % 3 === 0 ? 6 : 3} />; })}
        <line x1={cx} y1={cy} x2={hx} y2={hy} stroke={VIO} strokeWidth={10} strokeLinecap="round" />
        <line x1={cx} y1={cy} x2={mx} y2={my} stroke={GRN} strokeWidth={7} strokeLinecap="round" />
        <circle cx={cx} cy={cy} r={8} fill={C.ink} />
      </svg>
      {label && <div style={{ position: 'absolute', left: cx - 110, width: 220, textAlign: 'center', top: cy + r + 12, fontSize: 52, fontWeight: 900, color: C.ink }}>{label}</div>}
    </div>
  );
};

const Lab: React.FC<{ x: number; text: string; start: number; end?: number; y?: number }> = ({ x, text, start, end, y = BOT + 30 }) => (
  <Chip x={x - 115} y={y} start={start} end={end} color={C.ink} size={48} pad="2px 26px">{text}</Chip>
);

/** The two candles with their hour chips. */
const Pair: React.FC<{ a: number; b: number; ppp?: number; parts?: number; flame?: number; marks?: number; ghost?: boolean; chips?: [string, string]; chipAt?: number; chipEnd?: number }> = ({ a, b, ppp = 36, parts = 12, flame, marks, ghost, chips, chipAt = 0, chipEnd }) => (
  <>
    <Candle x={CX1} left={a} color={GRN} ppp={ppp} parts={parts} flame={flame} marks={marks} ghost={ghost} />
    <Candle x={CX2} left={b} color={VIO} ppp={ppp} parts={parts} flame={flame} marks={marks} ghost={ghost} />
    {chips && <><Lab x={CX1} text={chips[0]} start={chipAt} end={chipEnd} /><Lab x={CX2} text={chips[1]} start={chipAt + 6} end={chipEnd} /></>}
  </>
);

// ---------- question card & choices ----------
const CH: [string, string][] = [['A', '1:00 p.m.'], ['B', '2:00 p.m.'], ['C', '2:24 p.m.'], ['D', '3:00 p.m.'], ['E', '4:00 p.m.']];
const Choices: React.FC<{ y: number; start: number; step: number; col?: boolean }> = ({ y, start, step, col }) => (
  <>
    {CH.map(([l, v], i) => (
      <Chip key={l} x={col ? RX : RX + (i % 2) * 450} y={y + (col ? i * 92 : Math.floor(i / 2) * 90)} start={start + i * step} color={C.ink} size={48}>{l} · {v}</Chip>
    ))}
  </>
);
const Sp: React.FC<{ at: number; children: React.ReactNode }> = ({ at: a, children }) => {
  const f = useCurrentFrame();
  return <span style={{ opacity: ease(f, a, 10) }}>{children}</span>;
};
const Prompt: React.FC<{ s?: number[]; start: number }> = ({ s = [-30, -30, -30, -30], start }) => (
  <FB x={RX - 20} y={74} start={start} w={980} wrap>
    <div style={{ boxSizing: 'border-box', width: 980, background: C.card, borderRadius: 26, padding: '18px 36px', borderLeft: `14px solid ${VIO}`, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', fontSize: 42, fontWeight: 800, color: C.ink, lineHeight: 1.3 }}>
      <Sp at={s[0]}>Two candles are the same height. </Sp>
      <Sp at={s[1]}>The first burns down completely in <b style={{ color: GRN }}>4 hours</b> and the second in <b style={{ color: VIO }}>6 hours</b>, each at a steady rate. </Sp>
      <Sp at={s[2]}>Both are lit at noon. </Sp>
      <Sp at={s[3]}>At what time is the second candle exactly twice as tall as the first?</Sp>
    </div>
  </FB>
);

// ================================================================ intro
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Pair a={12} b={12} flame={0} />
      <Txt x={RX} y={330} start={L(scene, 0, 0.5)} size={120} weight={900}>Twice as tall?</Txt>
    </>
  );
};

// ================================================================ question
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const dash = ease(f, L(scene, 1, 0.5), 12);
  return (
    <>
      <Pair a={12} b={12} flame={0} chips={['4 hours', '6 hours']} chipAt={L(scene, 2, 0.35)} />
      <div style={{ position: 'absolute', left: CX1 - 110, top: BOT - 12 * 36, width: 2 * (CX2 - CX1) + 220 - 110 + 0, height: 0, borderTop: `5px dashed ${MUTED}`, opacity: dash, transform: 'translateY(-4px)' }} />
      <Prompt start={L(scene, 0, 0.1)} />
      <Clock cx={730} cy={540} base={12} T={0} start={L(scene, 3, 0.3)} label="12:00" />
      <Txt x={RX} y={740} start={L(scene, 3, 0.7)} size={50} color={VIO}>second = 2 × first</Txt>
      <Choices y={475} start={L(scene, 4, 0.05)} step={16} />
    </>
  );
};

// ================================================================ asked
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const left = kf(f, [[L(scene, 0, 0.25), 12], [L(scene, 0, 0.4), 9], [L(scene, 0, 0.55), 9], [L(scene, 0, 0.7), 6]]);
  return (
    <>
      <Candle x={CX1} left={left} color={GRN} flame={0} ghost />
      <Txt x={RX} y={150} start={L(scene, 0, 0.3)} size={60}>same bite, every hour</Txt>
      {/* bracket on what is left */}
      <FB x={CX1 + 90} y={BOT - left * 36} start={L(scene, 1, 0.15)} style={{ height: left * 36, display: 'flex', alignItems: 'center' }}>
        <div style={{ width: 24, height: '100%', borderRight: `8px solid ${VIO}`, borderTop: `8px solid ${VIO}`, borderBottom: `8px solid ${VIO}`, borderRadius: '0 14px 14px 0', boxSizing: 'border-box' }} />
      </FB>
      <Txt x={CX1 + 150} y={BOT - left * 36 + (left * 36) / 2 - 36} start={L(scene, 1, 0.2)} size={56} color={VIO}>what's left</Txt>
      <Txt x={RX} y={380} start={L(scene, 1, 0.1)} size={56} color={C.ink}>compare what's left</Txt>
    </>
  );
};

// ================================================================ try1
const Try1: SceneComponent = ({ scene }) => (
  <>
    <Pair a={12} b={12} flame={0} chips={['4 hours', '6 hours']} chipAt={-30} />
    <Clock cx={730} cy={540} base={12} T={0} start={-30} label="12:00" />
    <Choices y={120} start={-30} step={0} col />
    <Txt x={RX} y={620} start={-30} size={52} color={VIO}>second = 2 × first</Txt>
    <Countdown scene={scene} seconds={5} x={1560} y={560} tick={TICK} />
  </>
);

// ================================================================ sol1-parts
const Parts: SceneComponent = ({ scene }) => (
  <>
    <Pair a={12} b={12} flame={0} marks={L(scene, 0, 0.5)} chips={['4 hours', '6 hours']} chipAt={-30} />
    <Txt x={RX} y={110} start={L(scene, 0, 0.6)} size={72} weight={900}>12 parts</Txt>
    <Txt x={RX} y={250} start={L(scene, 1, 0.3)} size={48} color={GRN}>first candle</Txt>
    <TexRow x={RX} y={310} tex="12 \div 4" size={60} start={L(scene, 1, 0.35)} end={L(scene, 2, 0.5)} color={GRN} />
    <TexRow x={RX} y={310} tex="12 \div 4 = 3 \text{ parts an hour}" size={60} start={L(scene, 2, 0.5)} color={GRN} />
    <Txt x={RX} y={470} start={L(scene, 1, 0.55)} size={48} color={VIO}>second candle</Txt>
    <TexRow x={RX} y={530} tex="12 \div 6" size={60} start={L(scene, 1, 0.6)} end={L(scene, 3, 0.5)} color={VIO} />
    <TexRow x={RX} y={530} tex="12 \div 6 = 2 \text{ parts an hour}" size={60} start={L(scene, 3, 0.5)} color={VIO} />
  </>
);

// ================================================================ sol1-hours
const TC = [RX, RX + 300, RX + 600]; // table columns
const TRow: React.FC<{ y: number; start: number; cells: [string, string, string]; hi?: boolean; end?: number }> = ({ y, start, cells, hi, end }) => (
  <>
    {cells.map((c, i) => <Txt key={i} x={TC[i]} y={y} start={start} end={end} size={58} weight={900} color={i === 1 ? GRN : i === 2 ? VIO : hi ? OK : C.ink}>{c}</Txt>)}
  </>
);
const Hours: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T0 = L(scene, 0, 0.1), T1 = L(scene, 1, 0.1), T2 = L(scene, 2, 0.1);
  const a = kf(f, [[T0, 12], [T0 + 30, 9], [T1, 9], [T1 + 30, 6], [T2, 6], [T2 + 30, 3]]);
  const b = kf(f, [[T0, 12], [T0 + 30, 10], [T1, 10], [T1 + 30, 8], [T2, 8], [T2 + 30, 6]]);
  const ppp = kf(f, [[L(scene, 4, 0.2), 36], [L(scene, 4, 0.2) + 45, 42]]);
  const T = kf(f, [[T0, 0], [T0 + 30, 1], [T1, 1], [T1 + 30, 2]]);
  const bx = (k: number) => BOT - (k + 1) * 3 * ppp;
  return (
    <>
      <Pair a={a} b={b} ppp={ppp} flame={0} marks={-30} ghost chips={['4 hours', '6 hours']} chipAt={-30} />
      {/* two copies of the first candle stack up to the second */}
      {[0, 1].map((k) => (
        <FB key={k} x={CX2 - 70} y={bx(k)} start={L(scene, 2, 0.5) + k * 12} end={L(scene, 3, 0.9)}>
          <div style={{ boxSizing: 'border-box', width: 140, height: 3 * 36, border: `6px dashed ${GRN}`, borderRadius: 8, background: `${GRN}18` }} />
        </FB>
      ))}
      <Clock cx={730} cy={190} base={12} T={T} start={-30} end={T2} label={undefined} />
      <Clock cx={730} cy={190} base={12} T={3} start={L(scene, 3, 0.05)} label={undefined} />
      <Txt x={TC[0]} y={80} start={-30} size={48} color={MUTED}>time</Txt>
      <Txt x={TC[1]} y={80} start={-30} size={48} color={GRN}>first</Txt>
      <Txt x={TC[2]} y={80} start={-30} size={48} color={VIO}>second</Txt>
      <TRow y={160} start={-30} cells={['12:00', '12', '12']} />
      <TRow y={255} start={L(scene, 0, 0.35)} cells={['1:00', '9', '10']} />
      <TRow y={350} start={L(scene, 1, 0.35)} cells={['2:00', '6', '8']} />
      <TRow y={445} start={L(scene, 2, 0.2)} cells={['?', '3', '6']} end={L(scene, 3, 0.05)} />
      <TRow y={445} start={L(scene, 3, 0.05)} cells={['3:00', '3', '6']} hi />
      <Txt x={RX} y={560} start={L(scene, 2, 0.5)} size={60} color={OK}>6 = 2 × 3</Txt>
      <Chip x={RX} y={670} start={L(scene, 3, 0.3)} color={OK} solid size={56}>D · 3:00 p.m.</Chip>
      <Chime at={L(scene, 3, 0.8)} />
      <Txt x={RX + 470} y={680} start={L(scene, 4, 0.5)} size={52} color={MUTED}>same time</Txt>
    </>
  );
};

// ================================================================ sol2
const Sol2: SceneComponent = ({ scene }) => (
  <>
    <TexRow x={160} y={80} tex="t = \text{hours since noon}" size={64} start={L(scene, 0, 0.5)} />
    <Txt x={160} y={210} start={L(scene, 1, 0.3)} size={48} color={GRN}>first</Txt>
    <TexRow x={340} y={196} tex="12 - 3t" size={66} start={L(scene, 1, 0.35)} color={GRN} />
    <Txt x={900} y={210} start={L(scene, 1, 0.6)} size={48} color={VIO}>second</Txt>
    <TexRow x={1110} y={196} tex="12 - 2t" size={66} start={L(scene, 1, 0.65)} color={VIO} />
    <TexRow x={160} y={320} tex="12 - 2t = 2 \times (12 - 3t)" size={70} start={L(scene, 2, 0.5)} />
    <TexRow x={160} y={430} tex="12 - 2t = 24 - 6t" size={70} start={L(scene, 3, 0.45)} />
    <TexRow x={160} y={540} tex="12 + 4t = 24" size={70} start={L(scene, 4, 0.1)} />
    <TexRow x={760} y={540} tex="4t = 12" size={70} start={L(scene, 4, 0.45)} />
    <TexRow x={1200} y={540} tex="t = 3" size={70} start={L(scene, 4, 0.75)} color={OK} />
    <Chip x={160} y={670} start={L(scene, 5, 0.3)} color={OK} solid size={56}>3:00 p.m.</Chip>
    <Txt x={560} y={678} start={L(scene, 6, 0.55)} size={50} color={C.ink}>handles any time</Txt>
  </>
);

// ================================================================ traps
const TC2: React.FC<{ x: number; y: number; start: number; title: string; children?: React.ReactNode; mark?: number }> = ({ x, y, start, title, children, mark }) => (
  <>
    <FB x={x} y={y} start={start} w={800} wrap>
      <div style={{ boxSizing: 'border-box', width: 800, height: 330, background: C.card, borderRadius: 26, padding: '16px 36px', borderLeft: `14px solid ${RED}`, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }}>
        <div style={{ fontSize: 56, fontWeight: 900, color: RED, whiteSpace: 'nowrap' }}>{title}</div>
        
      </div>
    </FB>
    {children}
    {mark !== undefined && <Cross x={x + 710} y={y + 20} start={mark} />}
  </>
);
const Traps: SceneComponent = ({ scene }) => (
  <>
    <TC2 x={110} y={92} start={L(scene, 0, 0.02)} title="B · 2:00 p.m." mark={L(scene, 0, 0.85)}>
      <Txt x={160} y={187} start={L(scene, 0, 0.45)} size={56} color={GRN}>first 6</Txt>
      <Txt x={160} y={267} start={L(scene, 0, 0.7)} size={56} color={VIO}>second 8</Txt>
      <Txt x={160} y={347} start={L(scene, 0, 0.85)} size={52} color={RED}>8 ≠ 2 × 6</Txt>
    </TC2>
    <TC2 x={960} y={92} start={L(scene, 1, 0.02)} title="E · 4:00 p.m." mark={L(scene, 1, 0.9)}>
      <Txt x={1010} y={187} start={L(scene, 1, 0.3)} size={56} color={GRN}>first 0</Txt>
      <Txt x={1010} y={267} start={L(scene, 1, 0.5)} size={56} color={VIO}>second 4</Txt>
      <Txt x={1010} y={347} start={L(scene, 1, 0.75)} size={52} color={RED}>2 × 0 ≠ 4</Txt>
    </TC2>
    <TC2 x={110} y={442} start={L(scene, 2, 0.02)} title="C · 2:24 p.m." mark={L(scene, 3, 0.85)}>
      <TexRow x={160} y={537} tex="3 + 2 = 5 \text{ parts an hour}" size={52} start={L(scene, 2, 0.5)} />
      <TexRow x={160} y={617} tex="12 \div 5 = 2 \text{ h } 24 \text{ min}" size={52} start={L(scene, 3, 0.1)} />
      <Txt x={160} y={697} start={L(scene, 3, 0.65)} size={48} color={RED}>no candle does both</Txt>
    </TC2>
    <TC2 x={960} y={442} start={L(scene, 4, 0.02)} title="A · 1:00 p.m." mark={L(scene, 4, 0.9)}>
      <Txt x={1010} y={537} start={L(scene, 4, 0.3)} size={56} color={GRN}>first 9</Txt>
      <Txt x={1010} y={617} start={L(scene, 4, 0.45)} size={56} color={VIO}>second 10</Txt>
      <Txt x={1010} y={697} start={L(scene, 4, 0.7)} size={52} color={RED}>10 ≠ 2 × 9</Txt>
    </TC2>
  </>
);

// ================================================================ variant
const VP = 10, VPPP = 43;
const VClock = 6;
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Pair a={VP} b={VP} parts={VP} ppp={VPPP} flame={L(scene, 0, 0.5)} chips={['5 hours', '10 hours']} chipAt={L(scene, 1, 0.3)} />
    <Clock cx={730} cy={540} base={VClock} T={0} start={L(scene, 0, 0.4)} label="6:00" />
    <Txt x={RX} y={150} start={L(scene, 0, 0.4)} size={60}>both lit at 6:00 p.m.</Txt>
    <Txt x={RX} y={300} start={L(scene, 1, 0.3)} size={60} color={GRN}>fast: 5 hours</Txt>
    <Txt x={RX} y={400} start={L(scene, 1, 0.6)} size={60} color={VIO}>slow: 10 hours</Txt>
    <Txt x={RX} y={560} start={L(scene, 2, 0.6)} size={68} weight={900} color={VIO}>slow = 3 × fast</Txt>
  </>
);
const Try2: SceneComponent = ({ scene }) => (
  <>
    <Pair a={VP} b={VP} parts={VP} ppp={VPPP} flame={0} chips={['5 hours', '10 hours']} chipAt={-30} />
    <Clock cx={730} cy={540} base={VClock} T={0} start={-30} label="6:00" />
    <Txt x={RX} y={600} start={-30} size={56}>both lit at 6:00 p.m.</Txt>
    <Txt x={RX} y={690} start={-30} size={60} weight={900} color={VIO}>slow = 3 × fast</Txt>
    <Countdown scene={scene} seconds={5} x={1560} y={420} tick={TICK} />
  </>
);

// ================================================================ variant-answer
const VA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const U0 = L(scene, 1, 0.1), U1 = L(scene, 2, 0.1);
  const a = kf(f, [[U0, 10], [U0 + 40, 4], [U1, 4], [U1 + 30, 2]]);
  const b = kf(f, [[U0, 10], [U0 + 40, 7], [U1, 7], [U1 + 30, 6]]);
  const T = kf(f, [[U0, 0], [U0 + 40, 3]]);
  return (
    <>
      <Pair a={a} b={b} parts={VP} ppp={VPPP} flame={0} marks={-30} ghost chips={['5 hours', '10 hours']} chipAt={-30} />
      <Clock cx={730} cy={190} base={VClock} T={T} start={-30} end={U1} />
      <Clock cx={730} cy={190} base={VClock} T={4} start={L(scene, 3, 0.05)} />
      <Txt x={TC[0]} y={80} start={-30} size={48} color={MUTED}>after</Txt>
      <Txt x={TC[1]} y={80} start={-30} size={48} color={GRN}>fast</Txt>
      <Txt x={TC[2]} y={80} start={-30} size={48} color={VIO}>slow</Txt>
      <TRow y={160} start={L(scene, 0, 0.2)} cells={['0 h', '10', '10']} />
      <Txt x={TC[1]} y={245} start={L(scene, 0, 0.45)} size={48} color={GRN}>−2 an hour</Txt>
      <Txt x={TC[2]} y={245} start={L(scene, 0, 0.75)} size={48} color={VIO}>−1 an hour</Txt>
      <TRow y={330} start={L(scene, 1, 0.3)} cells={['3 h', '4', '7']} />
      <TRow y={425} start={L(scene, 2, 0.15)} cells={['4 h', '2', '6']} />
      <Txt x={RX} y={540} start={L(scene, 2, 0.45)} size={60} color={OK}>6 = 3 × 2</Txt>
      <Txt x={RX} y={640} start={L(scene, 2, 0.75)} size={56}>6:00 + 4 hours</Txt>
      <Chip x={RX} y={730} start={L(scene, 3, 0.1)} color={OK} solid size={60}>10:00 p.m.</Chip>
      <Chime at={L(scene, 3, 0.75)} />
    </>
  );
};

// ================================================================ recap
const Recap: SceneComponent = ({ scene }) => (
  <>
    <Txt x={TC[0]} y={80} start={L(scene, 0, 0.1)} size={48} color={MUTED}>time</Txt>
    <Txt x={TC[1]} y={80} start={L(scene, 0, 0.1)} size={48} color={GRN}>first</Txt>
    <Txt x={TC[2]} y={80} start={L(scene, 0, 0.1)} size={48} color={VIO}>second</Txt>
    {[['12:00', '12', '12'], ['1:00', '9', '10'], ['2:00', '6', '8']].map((c, i) => <TRow key={i} y={160 + i * 95} start={L(scene, 0, 0.2 + 0.15 * i)} cells={c as [string, string, string]} />)}
    <TRow y={445} start={L(scene, 0, 0.65)} cells={['3:00', '3', '6']} hi />
    <TexRow x={RX} y={620} tex="12 - 2t = 2 \times (12 - 3t)" size={64} start={L(scene, 1, 0.3)} />
    <SignOff start={L(scene, 2, 0.1)} text="Keep your spark!" />
  </>
);

const RAW: Record<string, SceneComponent> = {
  intro: Intro, question: Question, asked: Asked, try1: Try1, 'sol1-parts': Parts, 'sol1-hours': Hours,
  sol2: Sol2, traps: Traps, variant: Variant, try2: Try2, 'variant-answer': VA, recap: Recap,
};
const SCENES: Record<string, SceneComponent> = Object.fromEntries(
  Object.entries(RAW).map(([k, C0]) => [k, (p) => <div style={{ position: 'absolute', inset: 0, transform: 'translateY(36px)' }}><C0 {...p} /></div>]),
);

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

/** Thumb: two equal lit candles (4 h, 6 h) and a clock at noon. Hook "Watch them burn". */
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a" style={{ whiteSpace: 'nowrap' }}>Watch</span>, <span key="b" style={{ color: '#ef4343', whiteSpace: 'nowrap' }}>them burn</span>]}>
    <div style={{ position: 'relative', width: 560, height: 600, transform: 'scale(1.1)', transformOrigin: 'center' }}>
      <div style={{ position: 'absolute', left: 0, top: -190, width: 560, height: 1080 }}>
        <Candle x={140} left={12} color={GRN} flame={-20} w={130} ppp={30} />
        <Candle x={400} left={12} color={VIO} flame={-20} w={130} ppp={30} />
      </div>
      <div style={{ position: 'absolute', left: 40, width: 200, textAlign: 'center', top: 525, fontSize: 70, fontWeight: 900, color: GRN }}>4 h</div>
      <div style={{ position: 'absolute', left: 300, width: 200, textAlign: 'center', top: 525, fontSize: 70, fontWeight: 900, color: VIO }}>6 h</div>
    </div>
  </ThumbFrame>
);
