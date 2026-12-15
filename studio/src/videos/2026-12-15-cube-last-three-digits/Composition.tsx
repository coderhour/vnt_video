import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-15-cube-last-three-digits';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const F1 = '#0cc281'; // last digit 1, 3, 7, 9
const F2 = '#8a91a0'; // last digit 0
const F3 = '#7b61ff'; // last digit 5
const F4 = '#f59e0b'; // last digit 2, 4, 6, 8
const RED = '#ef4343';
const FAMS = [
  { top: 'ends in', label: '1, 3, 7, 9', c: F1 },
  { top: 'ends in', label: '0', c: F2 },
  { top: 'ends in', label: '5', c: F3 },
  { top: 'ends in', label: '2, 4, 6, 8', c: F4 },
];
const vis = (f: number, a: number, b?: number, d = 10) => ease(f, a, d) * (b === undefined ? 1 : 1 - ease(f, b, d));

// ---------- building blocks ----------
const Card: React.FC<{ x: number; y: number; w: number; h?: number; border?: string; bg?: string; o?: number; style?: React.CSSProperties; children?: React.ReactNode }> = ({ x, y, w, h, border, bg = C.card, o = 1, style, children }) =>
  o <= 0.001 ? null : (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: bg, borderRadius: 28, border: border ? `6px solid ${border}` : undefined, boxShadow: '0 8px 30px rgba(30,40,80,0.08)', opacity: o, transform: `translateY(${(1 - o) * 20}px)`, ...style }}>{children}</div>
  );

/** Absolutely placed block (left/top anchor, or centred on x when `center`). */
const P: React.FC<{ x: number; y: number; center?: boolean; o?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, center, o = 1, style, children }) =>
  o <= 0.001 ? null : (
    <div style={{ position: 'absolute', left: x, top: y, transform: `${center ? 'translateX(-50%) ' : ''}translateY(${(1 - o) * 18}px)`, opacity: o, whiteSpace: 'nowrap', ...style }}>{children}</div>
  );

const Chip: React.FC<{ x: number; y: number; color: string; o?: number; size?: number; solid?: boolean; center?: boolean; children: React.ReactNode }> = ({ x, y, color, o = 1, size = 44, solid, center, children }) => (
  <P x={x} y={y} o={o} center={center}>
    <div style={{ background: solid ? color : `${color}22`, color: solid ? '#fff' : color, border: `5px solid ${color}`, borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900 }}>{children}</div>
  </P>
);

const Chime: React.FC<{ from: number }> = ({ from }) => (
  <Sequence from={from} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** A number whose last `k` digits sit in a coloured box (box = false: plain). */
const Boxed: React.FC<{ s: string; k: number; size?: number; color?: string; box?: boolean; pre?: string }> = ({ s, k, size = 64, color = F1, box = true, pre }) => (
  <span style={{ fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums' }}>
    {pre}
    {s.slice(0, s.length - k)}
    <span style={{ background: box ? `${color}26` : undefined, border: `${Math.max(3, size / 16)}px solid ${box ? color : 'transparent'}`, borderRadius: size * 0.2, padding: `0 ${size * 0.12}px`, margin: `0 ${size * 0.04}px`, color: box ? color : C.ink }}>{s.slice(s.length - k)}</span>
  </span>
);

const Sx: React.FC<{ b: string; e?: string; size?: number }> = ({ b, e = '³', size = 64 }) => (
  <span style={{ fontSize: size, fontWeight: 900 }}>{b}{e}</span>
);

const Arrow: React.FC<{ x1: number; y1: number; x2: number; y2: number; color?: string; o?: number; w?: number }> = ({ x1, y1, x2, y2, color = C.muted, o = 1, w = 7 }) => {
  if (o <= 0.001) return null;
  const a = Math.atan2(y2 - y1, x2 - x1);
  const h = 22;
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: o, pointerEvents: 'none' }}>
      <path d={`M${x1} ${y1} L${x2} ${y2}`} stroke={color} strokeWidth={w} strokeLinecap="round" />
      <path d={`M${x2 - h * Math.cos(a - 0.5)} ${y2 - h * Math.sin(a - 0.5)} L${x2} ${y2} L${x2 - h * Math.cos(a + 0.5)} ${y2 - h * Math.sin(a + 0.5)}`} stroke={color} strokeWidth={w} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

/** 0..1000 bar with a dashed "half" marker at 500. `fill` = value to fill to (undefined: unfilled). */
const Bar: React.FC<{ x: number; y: number; w: number; o?: number; fill?: number; fillFrom?: number; q?: number; showHalf?: number }> = ({ x, y, w, o = 1, fill, fillFrom = 0, q = 0, showHalf = 1 }) => {
  const f = useCurrentFrame();
  const h = 56;
  const fw = fill === undefined ? 0 : (fill / 1000) * w * ease(f, fillFrom, 36);
  const mx = x + w / 2;
  return (
    <>
      <P x={0} y={0} o={o}>
        <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: 18, background: '#e9ecf4', border: `4px solid ${C.line}`, boxSizing: 'border-box', overflow: 'hidden' }}>
          <div style={{ width: fw, height: '100%', background: C.primary }} />
        </div>
        <div style={{ position: 'absolute', left: x - 4, top: y + h + 8, fontSize: 40, fontWeight: 800, color: C.muted }}>0</div>
        <div style={{ position: 'absolute', left: x + w - 120, top: y + h + 8, width: 124, textAlign: 'right', fontSize: 40, fontWeight: 800, color: C.muted }}>1000</div>
      </P>
      {showHalf > 0.01 && (
        <P x={0} y={0} o={o * showHalf}>
          <div style={{ position: 'absolute', left: mx - 3, top: y - 44, height: h + 88, borderLeft: `6px dashed ${C.ink}` }} />
          <div style={{ position: 'absolute', left: mx - 100, top: y + h + 40, width: 200, textAlign: 'center', fontSize: 44, fontWeight: 900 }}>half</div>
        </P>
      )}
      {q > 0.01 && (
        <P x={mx} y={y - 130} center o={o * q}>
          <div style={{ fontSize: 110, fontWeight: 900, color: C.violet, lineHeight: 1 }}>?</div>
        </P>
      )}
    </>
  );
};

// ---------- the question card (shared by question / pause) ----------
const QUESTION = 'How many of the numbers 0 to 999 are the last 3 digits of a perfect cube?';
const ChoiceRow: React.FC<{ x: number; y: number; starts: number[]; lit?: number; litFrom?: number; size?: number }> = ({ x, y, starts, lit = -1, litFrom = 0, size = 52 }) => {
  const f = useCurrentFrame();
  const vals = ['101', '505', '625', '808', '1000'];
  return (
    <div style={{ position: 'absolute', left: 0, width: 1920, top: y, display: 'flex', justifyContent: 'center', gap: 24 }}>
      {vals.map((v, i) => {
        const on = i === lit ? ease(f, litFrom, 10) : 0;
        return (
          <div key={i} style={{ ...fadeUp(f, starts[i], 10), background: on > 0 ? C.green : C.card, color: on > 0 ? '#fff' : C.ink, borderRadius: 20, padding: '12px 30px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `translateY(${(1 - ease(f, starts[i], 10)) * 24}px) scale(${1 + 0.08 * on})` }}>
            <span style={{ color: on > 0 ? '#fff' : C.muted, fontSize: size * 0.68, marginRight: 14 }}>{'ABCDE'[i]}</span>
            {v}
          </div>
        );
      })}
    </div>
  );
};

const QCard: React.FC<{ scene?: Scene; x: number; y: number; w: number; size: number; showExample?: boolean }> = ({ scene, x, y, w, size, showExample = true }) => (
  <Card x={x} y={y} w={w} style={{ padding: '24px 44px', fontSize: size, fontWeight: 600, lineHeight: 1.36 }}>
    <div>{scene ? <Mark on={at(scene, 0, 0.3)}>{QUESTION}</Mark> : QUESTION}</div>
    {showExample && (
      <div style={{ marginTop: 14, color: C.muted, fontSize: size * 0.9 }}>
        For example, 8 counts, because{' '}
        {scene ? <Mark on={at(scene, 1, 0.5)}>2³ = 8, written 008</Mark> : <>2³ = 8, written 008</>}.
      </div>
    )}
  </Card>
);

// ---------- intro ----------
const Wheel: React.FC<{ d: string; x: number; y: number; color?: string }> = ({ d, x, y, color = C.ink }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: 190, height: 220, borderRadius: 28, background: C.card, border: `6px solid ${C.line}`, boxShadow: '0 10px 30px rgba(30,40,80,0.1)', boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 170, fontWeight: 900, color, fontVariantNumeric: 'tabular-nums' }}>{d}</div>
);

const SAMPLES = [
  { n: 2, p: 8, e: '008', s: '8', k: 1, at: 26 },
  { n: 7, p: 343, e: '343', s: '343', k: 3, at: 70 },
  { n: 11, p: 1331, e: '331', s: '1331', k: 3, at: 114 },
];

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const landed = SAMPLES.filter((s) => f >= s.at).pop();
  let v = Math.min(999, Math.floor(f * 6.7));
  if (v === 505) v = 504;
  if (f >= 150) v = 999;
  else if (landed && f < landed.at + 22) v = parseInt(landed.e, 10);
  const ds = String(v).padStart(3, '0');
  return (
    <>
      <Chip x={960} y={100} center color={C.violet} solid size={48} o={ease(f, 4, 10)}>1000 endings</Chip>
      {range(3).map((i) => (
        <Wheel key={i} d={ds[i]} x={405 + i * 380} y={205} color={v === 999 && f >= 150 ? C.primary : C.ink} />
      ))}
      {SAMPLES.map((s, i) => (
        <Card key={i} x={60 + i * 600} y={450} w={560} h={100} o={ease(f, s.at, 10)}>
          <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14 }}>
            <Sx b={String(s.n)} size={50} />
            <span style={{ fontSize: 50, fontWeight: 800 }}>=</span>
            <Boxed s={s.s} k={s.k} size={50} box={false} />
            <span style={{ fontSize: 50, fontWeight: 800, color: C.muted }}>→</span>
            <Boxed s={s.e} k={3} size={50} />
          </div>
        </Card>
      ))}
      <Bar x={360} y={700} w={1200} o={ease(f, at(scene, 1, 0.0), 14)} q={ease(f, at(scene, 1, 0.45), 12)} />
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const st = [at(scene, 2, 0.12), at(scene, 2, 0.45), at(scene, 2, 0.75), at(scene, 3, 0.12), at(scene, 3, 0.55)];
  return (
    <>
      <div style={fadeUp(f, 0)}>
        <QCard scene={scene} x={160} y={140} w={1600} size={58} />
      </div>
      <ChoiceRow x={0} y={560} starts={st} size={68} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = ease(f, at(scene, 0, 0.1), 12);
  const b = ease(f, at(scene, 0, 0.4), 12);
  const c = ease(f, at(scene, 0, 0.7), 12);
  const bx = (x: number, label: string, o: number, color: string) => (
    <Card x={x} y={260} w={380} h={170} o={o} border={color}>
      <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, color, textAlign: 'center', lineHeight: 1.15 }}>{label}</div>
    </Card>
  );
  return (
    <>
      {bx(110, 'n', a, C.blue)}
      <Arrow x1={510} y1={345} x2={590} y2={345} o={b} />
      {bx(610, 'n³', b, C.violet)}
      <Arrow x1={1010} y1={345} x2={1090} y2={345} o={c} />
      {bx(1110, 'keep the last 3 digits', c, F1)}
      <P x={300} y={470} center o={a}><Boxed s="12" k={2} size={76} box={false} /></P>
      <P x={800} y={470} center o={b}><Boxed s="1728" k={3} size={76} box={false} /></P>
      <P x={1300} y={470} center o={c}><Boxed s="728" k={3} size={76} /></P>
      <Arrow x1={300} y1={580} x2={300} y2={580} o={0} />
      <Card x={640} y={620} w={640} h={210} o={ease(f, at(scene, 1, 0.1), 14)} border={C.violet} style={{ borderStyle: 'dashed' }}>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 22, textAlign: 'center', fontSize: 46, fontWeight: 900, color: C.violet }}>different endings</div>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 70, textAlign: 'center', fontSize: 110, fontWeight: 900, color: C.violet, lineHeight: 1.1 }}>?</div>
      </Card>
    </>
  );
};

// ---------- pause cards ----------
const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={160} y={110} w={1600} size={46} />
    <ChoiceRow x={0} y={380} starts={[0, 0, 0, 0, 0]} size={46} />
    <Countdown scene={scene} seconds={5} x={960} y={790} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const FamCard: React.FC<{ i: number; x: number; y: number; w: number; h: number; o?: number; val?: number | null; valO?: number; big?: boolean; dim?: boolean }> = ({ i, x, y, w, h, o = 1, val = null, valO = 1, big, dim }) => {
  const fam = FAMS[i];
  return (
    <Card x={x} y={y} w={w} h={h} border={fam.c} o={o} style={{ opacity: o * (dim ? 0.45 : 1) }}>
      <div style={{ position: 'absolute', left: big ? 0 : 20, right: big ? 0 : undefined, top: big ? 28 : 8, textAlign: big ? 'center' : 'left', fontSize: big ? 44 : 28, fontWeight: 800, color: C.muted }}>{fam.top}</div>
      <div style={{ position: 'absolute', left: big ? 0 : 20, right: big ? 0 : undefined, top: big ? 80 : 38, textAlign: big ? 'center' : 'left', fontSize: big ? 68 : 42, fontWeight: 900, color: fam.c, whiteSpace: 'nowrap' }}>{fam.label}</div>
      <div style={{ position: 'absolute', right: big ? undefined : 14, left: big ? (w - 220) / 2 : undefined, bottom: big ? 36 : 14, width: big ? 220 : 120, height: big ? 120 : h - 28, boxSizing: 'border-box', borderRadius: 20, border: `5px ${val === null ? 'dashed' : 'solid'} ${fam.c}`, background: val === null ? 'transparent' : fam.c, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: big ? 84 : 56, fontWeight: 900, transform: val === null ? undefined : `scale(${0.7 + 0.3 * valO})` }}>
        {val === null ? <span style={{ color: fam.c, opacity: 0.5 }}>?</span> : val}
      </div>
    </Card>
  );
};

/** The four families in a strip along the top; `vals[i]` pops in at `starts[i]`. */
const FamStrip: React.FC<{ vals: (number | null)[]; starts: number[]; hl?: number; o?: number }> = ({ vals, starts, hl = -1, o = 1 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {range(4).map((i) => (
        <FamCard key={i} i={i} x={85 + i * 440} y={112} w={410} h={100} o={o} dim={hl >= 0 && hl !== i} val={vals[i] !== null && f >= starts[i] ? vals[i] : null} valO={pop(f, starts[i])} />
      ))}
    </>
  );
};

const Sol1Setup: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = vis(f, at(scene, 0, 0.05), at(scene, 1, 0.0), 12);
  return (
    <>
      <P x={960} y={160} center o={a}><Tex tex={T`(1000a + r)^3 = r^3 + \text{a multiple of } 1000`} size={66} /></P>
      <Card x={160} y={330} w={760} h={330} o={vis(f, at(scene, 0, 0.4), at(scene, 1, 0), 12)}>
        <div style={{ padding: '30px 40px', fontSize: 60, fontWeight: 800, lineHeight: 1.5 }}>
          <div><Boxed s="1036433728" k={3} size={64} pre="1012³ = " /></div>
          <div style={{ marginTop: 20 }}><Boxed s="1728" k={3} size={64} pre="12³ = " /></div>
        </div>
      </Card>
      <P x={1330} y={440} center o={vis(f, at(scene, 0, 0.75), at(scene, 1, 0), 12)}>
        <div style={{ fontSize: 50, fontWeight: 900, color: C.primary, lineHeight: 1.3 }}>same last 3 digits!</div>
      </P>
      {range(4).map((i) => (
        <FamCard key={i} i={i} x={85 + i * 440} y={240} w={410} h={420} big o={ease(f, at(scene, 1, 0.12 + i * 0.17), 12)} />
      ))}
    </>
  );
};

// ---------- sol1-odd ----------
/** Ring of the digits 0-9 (clock layout, 0 at the top). `seq[k]` lights at `times[k]`; arrows between hops when `arrows`. */
const Ring: React.FC<{ cx: number; cy: number; R: number; seq: number[]; times: number[]; arrows?: boolean; label?: string; o?: number; rd?: number }> = ({ cx, cy, R, seq, times, arrows, label, o = 1, rd = 38 }) => {
  const f = useCurrentFrame();
  if (o <= 0.001) return null;
  const pos = (d: number): [number, number] => [cx + R * Math.sin((d / 10) * 2 * Math.PI), cy - R * Math.cos((d / 10) * 2 * Math.PI)];
  const litAt = (d: number) => {
    const k = seq.indexOf(d);
    return k >= 0 && f >= times[k] ? k : -1;
  };
  let cur = -1;
  seq.forEach((_, k) => { if (f >= times[k]) cur = k; });
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: o, pointerEvents: 'none' }}>
      <circle cx={cx} cy={cy} r={R} fill="none" stroke={C.line} strokeWidth={6} />
      {arrows &&
        seq.slice(1).map((d, k) => {
          const e = ease(f, times[k + 1] - 8, 8);
          if (e <= 0) return null;
          const [x1, y1] = pos(seq[k]);
          const [x2, y2] = pos(d);
          const mx = (x1 + x2) / 2 + (cx - (x1 + x2) / 2) * 0.35;
          const my = (y1 + y2) / 2 + (cy - (y1 + y2) / 2) * 0.35;
          const a = Math.atan2(y2 - my, x2 - mx);
          const ex = x2 - rd * 1.05 * Math.cos(a);
          const ey = y2 - rd * 1.05 * Math.sin(a);
          const sx = x1 + rd * 1.05 * Math.cos(Math.atan2(my - y1, mx - x1));
          const sy = y1 + rd * 1.05 * Math.sin(Math.atan2(my - y1, mx - x1));
          return (
            <g key={k} opacity={e}>
              <path d={`M${sx} ${sy} Q${mx} ${my} ${ex} ${ey}`} stroke={F1} strokeWidth={7} fill="none" strokeLinecap="round" />
              <path d={`M${ex - 20 * Math.cos(a - 0.5)} ${ey - 20 * Math.sin(a - 0.5)} L${ex} ${ey} L${ex - 20 * Math.cos(a + 0.5)} ${ey - 20 * Math.sin(a + 0.5)}`} stroke={F1} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" />
              <text x={mx + (mx - cx) * 0.08} y={my + (my - cy) * 0.08 + 14} fontSize={44} fontWeight={900} fill={F1} textAnchor="middle" stroke="#f6f7fb" strokeWidth={9} paintOrder="stroke">+7</text>
            </g>
          );
        })}
      {range(10).map((d) => {
        const [x, y] = pos(d);
        const k = litAt(d);
        const on = k >= 0;
        return (
          <g key={d}>
            <circle cx={x} cy={y} r={rd + (k === cur && on ? 6 : 0)} fill={on ? F1 : C.card} stroke={on ? F1 : C.line} strokeWidth={on && k === cur ? 10 : 6} />
            <text x={x} y={y + 2} fontSize={rd * 1.15} fontWeight={900} textAnchor="middle" dominantBaseline="middle" fill={on ? '#fff' : C.ink}>{d}</text>
          </g>
        );
      })}
      {label && <text x={cx} y={cy + 14} fontSize={44} fontWeight={900} textAnchor="middle" fill={C.muted}>{label}</text>}
    </svg>
  );
};

const Hund: React.FC<{ s: string; size?: number }> = ({ s, size = 76 }) => (
  <span style={{ fontSize: size, fontWeight: 900, fontVariantNumeric: 'tabular-nums' }}>
    <span style={{ background: `${F1}33`, border: `4px solid ${F1}`, borderRadius: 12, padding: '0 8px', color: F1 }}>{s[0]}</span>
    {s.slice(1)}
  </span>
);

const Sol1Odd: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const CUBES: [string, string][] = [['1', '1'], ['3', '27'], ['7', '343'], ['9', '729']];
  const A = vis(f, L(1, 0), L(3, 0) - 4, 10);
  const TOK1 = ['1', '3', '7', '9'];
  const TOK2 = ['1', '7', '3', '9'];
  const tx = (i: number) => 450 + i * 400;
  const rows3: [string, string][] = [['3', '27'], ['13', '2197'], ['23', '12167'], ['33', '35937']];
  const B = vis(f, L(3, 0), L(6, 0) - 4, 10);
  const ringT = [L(5, 0.12), L(5, 0.38), L(5, 0.64), L(5, 0.88)];
  const D = vis(f, L(8, 0), L(9, 0) - 4, 10);
  const seq21 = [2, 9, 6, 3, 0, 7, 4, 1, 8, 5];
  const t21 = seq21.map((_, k) => L(8, 0.04 + k * 0.085));
  const E = vis(f, L(9, 0), L(10, 0) - 4, 10);
  const Fb = vis(f, L(10, 0), undefined, 10);
  return (
    <>
      <FamStrip vals={[400, null, null, null]} starts={[L(10, 0.8), 0, 0, 0]} hl={0} o={ease(f, L(0, 0.05), 12)} />
      <P x={960} y={240} center o={vis(f, L(0, 0.1), L(1, 0) - 2)}>
        <div style={{ fontSize: 80, fontWeight: 900, color: F1 }}>Family one: <span style={{ color: C.ink }}>1, 3, 7, 9</span></div>
      </P>

      {/* A: the cubes and their last digits */}
      {CUBES.map(([b, c], i) => (
        <Card key={i} x={tx(i) - 180} y={270} w={360} h={120} o={A * ease(f, L(1, [0.08, 0.34, 0.58, 0.8][i]), 10)}>
          <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 60, fontWeight: 900 }}>
            <Sx b={b} size={60} /><span style={{ margin: '0 14px' }}>=</span><Boxed s={c} k={1} size={60} />
          </div>
        </Card>
      ))}
      <P x={90} y={500} o={A * ease(f, L(2, 0.05), 10)}><div style={{ fontSize: 38, fontWeight: 800, color: C.muted }}>n ends in</div></P>
      <P x={90} y={760} o={A * ease(f, L(2, 0.05), 10)}><div style={{ fontSize: 38, fontWeight: 800, color: C.muted }}>n³ ends in</div></P>
      {TOK1.map((t, i) => (
        <P key={i} x={tx(i)} y={490} center o={A * ease(f, L(2, 0.1 + i * 0.12), 10)}>
          <div style={{ fontSize: 66, fontWeight: 900, color: F1, border: `5px solid ${F1}`, borderRadius: 18, padding: '0 28px', background: `${F1}1f` }}>{t}</div>
        </P>
      ))}
      {TOK2.map((t, i) => (
        <P key={i} x={tx(i)} y={750} center o={A * ease(f, L(2, 0.2 + i * 0.12), 10)}>
          <div style={{ fontSize: 66, fontWeight: 900, color: F1, border: `5px solid ${F1}`, borderRadius: 18, padding: '0 28px', background: `${F1}1f` }}>{t}</div>
        </P>
      ))}
      {[[0, 0], [1, 2], [2, 1], [3, 3]].map(([a, b], i) => (
        <Arrow key={i} x1={tx(a)} y1={578} x2={tx(b)} y2={738} color={F1} o={A * ease(f, L(2, 0.2 + i * 0.12), 10)} w={8} />
      ))}
      <Chip x={1250} y={402} color={F1} size={40} o={A * ease(f, L(2, 0.78), 10)}>each exactly once ✓</Chip>

      {/* B: tens digit */}
      {rows3.map(([b, c], i) => (
        <P key={i} x={150} y={250 + i * 135} o={B * ease(f, L(3, 0.08 + i * 0.22), 10)}>
          <Sx b={b} size={70} /><span style={{ fontSize: 70, fontWeight: 900, margin: '0 18px' }}>=</span>
          <Boxed s={c} k={2} size={70} box={f >= L(4, 0.02)} />
        </P>
      ))}
      {['27', '97', '67', '37'].map((e, i) => (
        <P key={i} x={840} y={250 + i * 135} o={B * ease(f, L(4, 0.1 + i * 0.22), 10)}>
          <span style={{ fontSize: 70, fontWeight: 900 }}>→ <span style={{ color: F1, borderBottom: `6px solid ${F1}` }}>{e[0]}</span>{e[1]}</span>
        </P>
      ))}
      <Ring cx={1480} cy={480} R={190} seq={[2, 9, 6, 3]} times={ringT} arrows o={vis(f, L(5, 0), L(6, 0) - 4, 10)} rd={36} />
      <Chip x={1130} y={745} color={F1} size={40} o={vis(f, L(5, 0.1), L(6, 0) - 4, 10)}>n grows by 10: tens digit +7</Chip>

      {/* C: why */}
      <div style={{ position: 'absolute', left: 0, right: 0, top: 250, display: 'flex', justifyContent: 'center', alignItems: 'baseline', gap: 12, opacity: vis(f, L(6, 0.02), L(8, 0) - 4, 10) }}>
        <span style={{ opacity: ease(f, L(6, 0.05), 10) }}><Tex tex={T`(n+10)^3 = n^3`} size={74} /></span>
        <span style={{ opacity: ease(f, L(6, 0.42), 10), background: `${F1}22`, borderRadius: 16, padding: '0 14px' }}><Tex tex={T`+\,\textcolor{#0cc281}{30n^2}`} size={74} /></span>
        <span style={{ opacity: ease(f, L(6, 0.68), 10) }}><Tex tex={T`+\,\underbrace{300n + 1000}_{\text{multiple of } 100}`} size={74} color={C.muted} /></span>
      </div>
      <P x={960} y={490} center o={vis(f, L(7, 0.0), L(8, 0) - 4, 10)}><Tex tex={T`\text{jump} = \text{last digit of } 3n^2`} size={64} /></P>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 620, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 22, opacity: vis(f, L(7, 0.0), L(8, 0) - 4, 10) }}>
        {[['n ends in 3', C.ink], ['n² ends in 9', C.ink], ['3 × 9 = 27', C.ink], ['jump 7', F1]].map(([t, c], i) => (
          <span key={i} style={{ display: 'flex', alignItems: 'center', gap: 22, opacity: ease(f, L(7, [0.05, 0.3, 0.52, 0.78][i]), 10) }}>
            {i > 0 && <span style={{ fontSize: 54, color: C.muted, fontWeight: 900 }}>→</span>}
            <span style={{ background: i === 3 ? `${F1}22` : C.card, border: `5px solid ${i === 3 ? F1 : C.line}`, borderRadius: 22, padding: '10px 26px', fontSize: 52, fontWeight: 900, color: c }}>{t}</span>
          </span>
        ))}
      </div>

      {/* D: the ring lights every digit */}
      <Ring cx={600} cy={560} R={225} seq={seq21} times={t21} label="tens digits" o={D} rd={40} />
      {[['ends in 3 → jump 7', 0.12], ['ends in 1 or 9 → jump 3', 0.34], ['ends in 7: 3 × 49 = 147 → jump 7', 0.58]].map(([t, p], i) => (
        <Card key={i} x={1040} y={290 + i * 175} w={800} h={130} border={F1} o={D * ease(f, L(8, p as number), 10)}>
          <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 44, fontWeight: 900, textAlign: 'center', padding: '0 20px' }}>{t}</div>
        </Card>
      ))}

      {/* E: hundreds digit */}
      {[['3', '027'], ['103', '727'], ['203', '427'], ['303', '127']].map(([b, e], i) => (
        <P key={i} x={330} y={235 + i * 108} o={E * ease(f, L(9, 0.04 + i * 0.17), 10)}>
          <Sx b={b} size={72} /><span style={{ fontSize: 72, fontWeight: 900, margin: '0 22px' }}>→</span>
          <span style={{ fontSize: 72, fontWeight: 900, color: C.muted }}>…</span><Hund s={e} size={72} />
          {i > 0 && <span style={{ fontSize: 56, fontWeight: 900, color: F1, marginLeft: 50 }}>+7</span>}
        </P>
      ))}
      <P x={960} y={700} center o={E * ease(f, L(9, 0.72), 12)}>
        <Tex tex={T`(n+100)^3 = n^3 + 300n^2 + \text{a multiple of } 1000`} size={56} />
      </P>

      {/* F: 4 x 10 x 10 */}
      <P x={960} y={250} center o={Fb * ease(f, L(10, 0.05), 12)}>
        <div style={{ fontSize: 58, fontWeight: 900, display: 'flex', gap: 22, alignItems: 'center' }}>
          <span style={{ color: F1 }}>4 last digits</span>×<span>10 tens digits</span>×<span>10 hundreds digits</span>
        </div>
      </P>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: Fb * ease(f, L(10, 0.2), 14) }}>
        {range(4).map((layer) => (
          <g key={layer} transform={`translate(${380 + layer * 26} ${470 - layer * 26})`} opacity={0.35 + 0.65 * (layer / 3)}>
            {range(100).map((k) => (
              <rect key={k} x={(k % 10) * 28} y={Math.floor(k / 10) * 28} width={24} height={24} rx={5} fill={F1} opacity={layer === 3 ? 1 : 0.55} />
            ))}
          </g>
        ))}
      </svg>
      <P x={1200} y={500} center o={Fb * ease(f, L(10, 0.62), 12)}>
        <div style={{ fontSize: 130, fontWeight: 900, color: F1 }}>= 400</div>
      </P>
    </>
  );
};

// ---------- sol1-zero-five ----------
const Sol1ZeroFive: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const a = vis(f, L(0, 0), L(1, 0) - 4, 10);
  const b = vis(f, L(1, 0), L(2, 0) - 4, 10);
  const c = vis(f, L(2, 0), undefined, 10);
  const nl = (v: number) => 200 + (v / 1000) * 1520;
  const rows: [string, string, string][] = [['5', '125', '125'], ['15', '3375', '375'], ['25', '15625', '625'], ['35', '42875', '875']];
  return (
    <>
      <FamStrip vals={[400, 1, 4, null]} starts={[0, L(0, 0.85), L(2, 0.88), 0]} hl={a > 0.5 ? 1 : b > 0.5 || c > 0.5 ? 2 : -1} />
      <P x={960} y={250} center o={a}><div style={{ fontSize: 64, fontWeight: 900, color: F2 }}>Family two: last digit 0</div></P>
      {[['10', '1000', 0.12], ['20', '8000', 0.45]].map(([n, p, t], i) => (
        <Card key={i} x={480} y={380 + i * 170} w={960} h={140} o={a * ease(f, L(0, t as number), 10)}>
          <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 24, fontSize: 64, fontWeight: 900 }}>
            <Sx b={n as string} size={64} /><span>=</span><Boxed s={p as string} k={3} size={64} box={false} />
            <span style={{ color: C.muted }}>→</span><Boxed s="000" k={3} size={64} color={F2} />
          </div>
        </Card>
      ))}
      <P x={960} y={250} center o={b}><div style={{ fontSize: 64, fontWeight: 900, color: F3 }}>Family three: last digit 5</div></P>
      <P x={960} y={400} center o={b * ease(f, L(1, 0.3), 12)}><Tex tex={T`(5k)^3 = 125\,k^3`} size={96} /></P>
      <Chip x={960} y={600} center color={F3} size={52} o={b * ease(f, L(1, 0.55), 12)}>n ends in 5 → k is odd → the cube is odd</Chip>
      {rows.map(([n, p, e], i) => (
        <P key={i} x={300 + i * 440} y={250} center o={c * ease(f, L(2, 0.06 + i * 0.12), 10)}>
          <div style={{ textAlign: 'center', fontSize: 52, fontWeight: 900 }}>
            <div><Sx b={n} size={52} /> = {p}</div>
            <div style={{ marginTop: 10 }}><Boxed s={e} k={3} size={64} color={F3} pre="…" /></div>
          </div>
        </P>
      ))}
      {/* number line with the multiples of 125 */}
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: c * ease(f, L(2, 0.35), 12) }}>
        <line x1={nl(0)} y1={600} x2={nl(1000)} y2={600} stroke={C.muted} strokeWidth={8} strokeLinecap="round" />
        {range(9).map((k) => {
          const v = k * 125;
          const odd = k % 2 === 1;
          const on = odd ? ease(f, L(2, 0.55 + (k >> 1) * 0.1), 10) : 0;
          return (
            <g key={k}>
              <line x1={nl(v)} y1={575} x2={nl(v)} y2={625} stroke={C.muted} strokeWidth={6} />
              <circle cx={nl(v)} cy={600} r={on > 0 ? 14 + 10 * on : 10} fill={on > 0 ? F3 : C.muted} />
              <text x={nl(v)} y={700} fontSize={44} fontWeight={800} textAnchor="middle" fill={on > 0 ? F3 : C.muted}>{v}</text>
            </g>
          );
        })}
      </svg>
      <P x={960} y={745} center o={c * ease(f, L(2, 0.6), 12)}><div style={{ fontSize: 44, fontWeight: 800, color: C.muted }}>the odd multiples of 125 below 1000</div></P>
    </>
  );
};

// ---------- sol1-even ----------
const Sol1Even: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const A = vis(f, L(0, 0), L(1, 0) - 4, 10);
  const B = vis(f, L(1, 0), L(3, 0) - 4, 10);
  const Cc = vis(f, L(3, 0), L(5, 0) - 4, 10);
  const D = vis(f, L(5, 0), L(6, 0) - 4, 10);
  const E = vis(f, L(6, 0), undefined, 10);
  return (
    <>
      <FamStrip vals={[400, 1, 4, 100]} starts={[0, 0, 0, L(7, 0.15)]} hl={3} />
      {/* A */}
      <P x={960} y={250} center o={A * ease(f, L(0, 0.05), 12)}><div style={{ fontSize: 64, fontWeight: 900, color: F4 }}>Family four: last digit 2, 4, 6, 8</div></P>
      <P x={960} y={400} center o={A * ease(f, L(0, 0.35), 12)}><Tex tex={T`n \text{ even} \;\Rightarrow\; n^3 = 8 \times (\dots)`} size={80} /></P>
      <P x={960} y={560} center o={A * ease(f, L(0, 0.65), 12)}><Tex tex={T`\text{no } 5 \text{ in } n \;\Rightarrow\; \text{no } 5 \text{ in } n^3`} size={80} /></P>
      {/* B: count the candidates */}
      <P x={960} y={250} center o={B * ease(f, L(1, 0.1), 12)}><Tex tex={T`1000 \div 8 = 125 \text{ multiples of } 8`} size={68} /></P>
      <P x={960} y={380} center o={B * ease(f, L(1, 0.5), 12)}><Tex tex={T`1000 \div 40 = 25 \text{ multiples of } 40`} size={68} /></P>
      <P x={960} y={520} center o={B * ease(f, L(1, 0.85), 12)}><Tex tex={T`125 - 25`} size={84} />
        <span style={{ opacity: ease(f, L(2, 0.0), 10) }}><Tex tex={T`\;=\; 100`} size={84} color={F4} /></span>
      </P>
      <Chip x={960} y={680} center color={F4} size={52} o={B * ease(f, L(2, 0.5), 12)}>target: 016 = 8 × 2</Chip>
      {/* C: swap the 2 for 127 */}
      <P x={960} y={250} center o={Cc * ease(f, L(3, 0.1), 12)}><div style={{ fontSize: 76, fontWeight: 900 }}><Boxed s="016" k={3} color={F4} size={76} /> = 8 × 2</div></P>
      <P x={960} y={400} center o={Cc * ease(f, L(3, 0.45), 12)}><Tex tex={T`2 \;\to\; 2 + 125 = 127`} size={84} /></P>
      <P x={960} y={560} center o={Cc * ease(f, L(4, 0.1), 12)}><Tex tex={T`8 \times 127 = 8 \times 2 + \textcolor{#8a91a0}{8 \times 125} = 16 + \textcolor{#8a91a0}{1000}`} size={72} /></P>
      <Chip x={960} y={700} center color={F2} size={46} o={Cc * ease(f, L(4, 0.5), 12)}>1000 is invisible in the last 3 digits</Chip>
      {/* D */}
      <P x={960} y={250} center o={D * ease(f, L(5, 0.1), 12)}><div style={{ fontSize: 70, fontWeight: 900 }}>127 ends in <span style={{ color: F1 }}>7</span> → family one</div></P>
      <P x={960} y={430} center o={D * ease(f, L(5, 0.4), 12)}><Boxed s="27818127" k={3} size={90} pre="303³ = " /></P>
      <Chip x={960} y={620} center color={F1} size={46} o={D * ease(f, L(5, 0.75), 12)}>the same …127 we found for 303³ before</Chip>
      {/* E */}
      <P x={960} y={250} center o={E * ease(f, L(6, 0.1), 12)}><Tex tex={T`606 = 2 \times 303`} size={80} /></P>
      <P x={960} y={380} center o={E * ease(f, L(6, 0.4), 12)}><Tex tex={T`606^3 = 8 \times 303^3`} size={80} /></P>
      <P x={960} y={520} center o={E * ease(f, L(6, 0.7), 12)}>
        <Tex tex={T`8 \times \dots 127 = \dots 1016`} size={76} /><span style={{ fontSize: 76, fontWeight: 900 }}> → </span><Boxed s="016" k={3} size={84} color={F4} />
        <span style={{ color: C.green, fontSize: 84, fontWeight: 900 }}> ✓</span>
      </P>
      <Chip x={960} y={700} center color={F4} size={52} o={E * ease(f, L(7, 0.1), 12)}>works for all 100 candidates</Chip>
    </>
  );
};

// ---------- sol1-total ----------
const Sol1Total: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const vals = [400, 1, 4, 100];
  const ts = [L(0, 0.22), L(0, 0.5), L(0, 0.68), L(0, 0.86)];
  const chimeAt = L(1, 0.9);
  const lit = ease(f, L(1, 0.3), 10);
  return (
    <>
      {range(4).map((i) => (
        <span key={i}>
          <FamCard i={i} x={90 + i * 450} y={120} w={380} h={170} val={f >= ts[i] ? vals[i] : null} valO={pop(f, ts[i])} o={1} />
          {i < 3 && <P x={90 + i * 450 + 415} y={150} o={ease(f, ts[i + 1], 8)}><div style={{ fontSize: 80, fontWeight: 900 }}>+</div></P>}
        </span>
      ))}
      <P x={960} y={300} center o={ease(f, L(1, 0.04), 10)}><div style={{ fontSize: 120, fontWeight: 900, color: C.green }}>= 505</div></P>
      <Bar x={360} y={650} w={1200} fill={505} fillFrom={L(1, 0.2)} o={ease(f, L(1, 0.2), 12)} />
      <P x={360 + 1200 * 0.505} y={575} center o={ease(f, L(1, 0.55), 12)}><div style={{ fontSize: 44, fontWeight: 900, color: C.green }}>505</div></P>
      <ChoiceRow x={0} y={450} starts={[L(1, 0.25), L(1, 0.25), L(1, 0.25), L(1, 0.25), L(1, 0.25)]} lit={1} litFrom={L(1, 0.3)} size={48} />
      <Confetti x={960} y={380} start={L(1, 0.04)} seed={5} />
      <Chime from={chimeAt} />
      <span style={{ display: 'none' }}>{lit}</span>
    </>
  );
};

// ---------- sol2 ----------
/** A dial: ring with a pointer; `value` shows in the middle, `lit` = amount it is switched on (0..1). */
const Dial: React.FC<{ cx: number; cy: number; r: number; label: string; value: string; color: string; o?: number; grey?: boolean; ang?: number }> = ({ cx, cy, r, label, value, color, o = 1, grey, ang = 40 }) => {
  if (o <= 0.001) return null;
  const col = grey ? '#b7bcc8' : color;
  const a = (ang * Math.PI) / 180;
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: o, pointerEvents: 'none' }}>
      <circle cx={cx} cy={cy} r={r} fill={C.card} stroke={col} strokeWidth={10} />
      {range(12).map((k) => (
        <line key={k} x1={cx + (r - 8) * Math.sin((k / 12) * 6.2832)} y1={cy - (r - 8) * Math.cos((k / 12) * 6.2832)} x2={cx + (r - 26) * Math.sin((k / 12) * 6.2832)} y2={cy - (r - 26) * Math.cos((k / 12) * 6.2832)} stroke={col} strokeWidth={5} opacity={0.6} />
      ))}
      <line x1={cx} y1={cy} x2={cx + (r - 34) * Math.sin(a)} y2={cy - (r - 34) * Math.cos(a)} stroke={col} strokeWidth={9} strokeLinecap="round" />
      <circle cx={cx} cy={cy} r={12} fill={col} />
      <text x={cx} y={cy + r + 62} fontSize={46} fontWeight={900} textAnchor="middle" fill={col}>{label}</text>
      <text x={cx} y={cy + r * 0.62} fontSize={64} fontWeight={900} textAnchor="middle" fill={col}>{value}</text>
    </svg>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const A = vis(f, L(0, 0), L(1, 0) - 4, 10);
  const B = vis(f, L(1, 0), L(3, 0) - 4, 10);
  const Tb = vis(f, L(3, 0), L(4, 0) - 4, 10);
  const Cc = vis(f, L(4, 0), L(7, 0) - 4, 10); // two cards
  const Tg = vis(f, L(7, 0), L(8, 0) - 4, 10);
  const Ex = vis(f, L(8, 0), L(9, 0) - 4, 10);
  const Bx = vis(f, L(9, 0), undefined, 10);
  const cellC = [F1, F3, F4, F2];
  const cellV = ['400', '4', '100', '1'];
  const cellT = [L(9, 0.5), L(9, 0.65), L(9, 0.78), L(9, 0.9)];
  const nn = range(8);
  const rem8 = [0, 1, 0, 3, 0, 5, 0, 7];
  return (
    <>
      {/* A: 1000 = 8 x 125 */}
      <P x={960} y={330} center o={A * ease(f, L(0, 0.35), 14)}>
        <span style={{ fontSize: 150, fontWeight: 900 }}>1000 = <span style={{ color: F4 }}>8</span> × <span style={{ color: F3 }}>125</span></span>
      </P>
      {/* B: dials */}
      <Card x={110} y={250} w={470} h={260} o={B} border={C.ink}>
        <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontSize: 58, fontWeight: 900 }}>
          <div style={{ color: C.muted, fontSize: 40 }}>an ending</div>
          <Boxed s={f >= L(2, 0.1) ? '016' : '???'} k={3} size={110} color={C.ink} box={false} />
        </div>
      </Card>
      <Arrow x1={590} y1={340} x2={760} y2={300} o={B * ease(f, L(1, 0.35), 10)} />
      <Arrow x1={590} y1={420} x2={760} y2={470} o={B * ease(f, L(1, 0.6), 10)} />
      <Dial cx={930} cy={330} r={125} label="remainder ÷ 8" value={f >= L(2, 0.1) ? '0' : '?'} color={F4} o={B * ease(f, L(1, 0.35), 10)} ang={f >= L(2, 0.1) ? 0 : 50} />
      <Dial cx={1480} cy={330} r={125} label="remainder ÷ 125" value={f >= L(2, 0.1) ? '16' : '?'} color={F3} o={B * ease(f, L(1, 0.6), 10)} ang={f >= L(2, 0.1) ? 36 : 130} />
      <P x={960} y={650} center o={B * ease(f, L(2, 0.0), 12)}><div style={{ fontSize: 56, fontWeight: 900 }}>each pair ↔ exactly one ending</div></P>
      <P x={960} y={740} center o={B * ease(f, L(2, 0.3), 12)}><div style={{ fontSize: 56, fontWeight: 900 }}><Boxed s="016" k={3} size={60} color={C.ink} box={false} /> ↔ (0, 16)</div></P>
      {/* table of n^3 divided by 8 */}
      <P x={110} y={230} o={Tb * ease(f, L(3, 0.0), 10)}><div style={{ fontSize: 46, fontWeight: 900, color: C.muted, width: 330 }}>n</div></P>
      <P x={110} y={345} o={Tb * ease(f, L(3, 0.0), 10)}><div style={{ fontSize: 46, fontWeight: 900, color: C.muted, width: 330 }}>n³</div></P>
      <P x={110} y={460} o={Tb * ease(f, L(3, 0.0), 10)}><div style={{ fontSize: 40, fontWeight: 900, color: F4, width: 330, lineHeight: 1.1 }}>remainder<br />÷ 8</div></P>
      {nn.map((n) => (
        <div key={n}>
          <P x={470 + n * 160} y={225} center o={Tb * ease(f, L(3, 0.02 + n * 0.07), 10)}><div style={{ fontSize: 64, fontWeight: 900 }}>{n}</div></P>
          <P x={470 + n * 160} y={340} center o={Tb * ease(f, L(3, 0.06 + n * 0.07), 10)}><div style={{ fontSize: 56, fontWeight: 800 }}>{n ** 3}</div></P>
          <P x={470 + n * 160} y={455} center o={Tb * ease(f, L(3, 0.1 + n * 0.07), 10)}>
            <div style={{ fontSize: 72, fontWeight: 900, color: F4, border: `5px solid ${F4}`, borderRadius: 16, padding: '0 22px', background: `${F4}1f` }}>{rem8[n]}</div>
          </P>
        </div>
      ))}
      <P x={960} y={650} center o={Tb * ease(f, L(3, 0.72), 12)}><Tex tex={T`\{0,\,1,\,3,\,5,\,7\}`} size={84} color={F4} /></P>
      <Chip x={960} y={760} center color={F4} size={50} o={Tb * ease(f, L(3, 0.86), 12)}>5 remainders</Chip>
      {/* two cards: ÷8 and ÷125 */}
      <Card x={110} y={250} w={800} h={520} o={Cc} border={F4}>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 24, textAlign: 'center', fontSize: 54, fontWeight: 900, color: F4 }}>remainder ÷ 8</div>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 130, textAlign: 'center' }}><Tex tex={T`\{0,\,1,\,3,\,5,\,7\}`} size={74} color={F4} /></div>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 290, textAlign: 'center', fontSize: 150, fontWeight: 900, color: F4, opacity: ease(f, L(6, 0.1), 12) }}>5</div>
      </Card>
      <Card x={1010} y={250} w={800} h={520} o={Cc} border={F3}>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 24, textAlign: 'center', fontSize: 54, fontWeight: 900, color: F3 }}>remainder ÷ 125</div>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 120, textAlign: 'center', fontSize: 52, fontWeight: 900, opacity: ease(f, L(4, 0.2), 12) }}>(5k)³ = 125 k³ → <span style={{ color: F3 }}>0</span></div>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 210, textAlign: 'center', fontSize: 52, fontWeight: 900, opacity: ease(f, L(5, 0.15), 12) }}>the others: 1, 2, 3, 4, 6, … 124</div>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 275, textAlign: 'center', fontSize: 96, fontWeight: 900, color: F3, opacity: ease(f, L(5, 0.55), 12) }}>100</div>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 395, textAlign: 'center', fontSize: 70, fontWeight: 900, color: F3, opacity: ease(f, L(6, 0.5), 12) }}>100 + 1 = 101</div>
      </Card>
      {/* target (3, 1) */}
      <Card x={110} y={250} w={800} h={520} o={Tg} border={F4}>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 24, textAlign: 'center', fontSize: 54, fontWeight: 900, color: F4 }}>remainder ÷ 8</div>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 150, textAlign: 'center', fontSize: 180, fontWeight: 900, color: F4 }}>3</div>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 380, textAlign: 'center', fontSize: 56, fontWeight: 900, opacity: ease(f, L(7, 0.5), 12) }}>3³ = 27 → <span style={{ color: F4 }}>3</span> ✓</div>
      </Card>
      <Card x={1010} y={250} w={800} h={520} o={Tg} border={F3}>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 24, textAlign: 'center', fontSize: 54, fontWeight: 900, color: F3 }}>remainder ÷ 125</div>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 150, textAlign: 'center', fontSize: 180, fontWeight: 900, color: F3 }}>1</div>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 380, textAlign: 'center', fontSize: 56, fontWeight: 900, opacity: ease(f, L(7, 0.7), 12) }}>1³ = 1 → <span style={{ color: F3 }}>1</span> ✓</div>
      </Card>
      <P x={960} y={160} center o={Tg * ease(f, L(7, 0.1), 12)}><div style={{ fontSize: 60, fontWeight: 900 }}>target: <span style={{ color: F4 }}>(3</span>, <span style={{ color: F3 }}>1)</span></div></P>
      {/* n = 251 */}
      <P x={960} y={240} center o={Ex * ease(f, L(8, 0.05), 12)}><div style={{ fontSize: 100, fontWeight: 900 }}>n = 251</div></P>
      <P x={960} y={400} center o={Ex * ease(f, L(8, 0.28), 12)}>
        <Tex tex={T`251 = \textcolor{#f59e0b}{8 \times 31 + 3} = \textcolor{#7b61ff}{125 \times 2 + 1}`} size={72} />
      </P>
      <P x={960} y={550} center o={Ex * ease(f, L(8, 0.55), 12)}>
        <Boxed s="15813251" k={3} size={84} pre="251³ = " />
      </P>
      <P x={960} y={690} center o={Ex * ease(f, L(8, 0.8), 12)}><div style={{ fontSize: 64, fontWeight: 900 }}>remainders <span style={{ color: F4 }}>3</span> and <span style={{ color: F3 }}>1</span> <span style={{ color: C.green }}>✓</span></div></P>
      {/* 5 x 101 and the box */}
      <P x={960} y={150} center o={Bx * (1 - ease(f, L(10, 0.0), 10)) * ease(f, L(9, 0.0), 12)}><div style={{ fontSize: 84, fontWeight: 900 }}><span style={{ color: F4 }}>5</span> × <span style={{ color: F3 }}>101</span> = 505</div></P>
      <P x={960} y={270} center o={Bx * ease(f, L(9, 0.3), 12)}><Tex tex={T`(\textcolor{#f59e0b}{4 + 1})(\textcolor{#7b61ff}{100 + 1})`} size={72} /></P>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: Bx * ease(f, L(9, 0.35), 12) }}>
        <text x={780} y={440} fontSize={40} fontWeight={900} textAnchor="middle" fill={F3}>100 others</text>
        <text x={1250} y={440} fontSize={40} fontWeight={900} textAnchor="middle" fill={F3}>1 (zero)</text>
        <text x={520} y={565} fontSize={40} fontWeight={900} textAnchor="end" fill={F4}>4 odd</text>
        <text x={520} y={735} fontSize={40} fontWeight={900} textAnchor="end" fill={F4}>1 (zero)</text>
      </svg>
      {range(4).map((k) => (
        <Card key={k} x={560 + (k % 2) * 470 - (k % 2 ? 0 : 0)} y={460 + Math.floor(k / 2) * 170} w={440} h={150} o={Bx * ease(f, cellT[k], 10)} border={cellC[k]} bg={`${cellC[k]}22`}>
          <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 84, fontWeight: 900, color: cellC[k] }}>{cellV[k]}</div>
        </Card>
      ))}
      <Chip x={960} y={150} center color={C.violet} size={46} o={Bx * ease(f, L(10, 0.25), 12)}>parts with no common factor: 8 and 125</Chip>
    </>
  );
};

// ---------- traps ----------
const Trap: React.FC<{ x: number; y: number; o: number; letter: string; value: string; children: React.ReactNode }> = ({ x, y, o, letter, value, children }) => (
  <Card x={x} y={y} w={800} h={330} o={o} border={RED} bg="#fff5f5">
    <div style={{ position: 'absolute', left: 28, top: 20, fontSize: 56, fontWeight: 900, color: RED }}>
      <span style={{ background: RED, color: '#fff', borderRadius: 14, padding: '0 16px', marginRight: 16 }}>{letter}</span>{value}
    </div>
    <div style={{ position: 'absolute', left: 28, right: 28, top: 105, fontSize: 44, fontWeight: 800, lineHeight: 1.25 }}>{children}</div>
  </Card>
);

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const o = (i: number) => ease(f, L(i, 0.02), 12);
  const s = (i: number, t: number) => ease(f, L(i, t), 10);
  return (
    <>
      <Trap x={100} y={130} o={o(0)} letter="A" value="101">
        <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
          <div style={{ opacity: s(0, 0.3), border: `5px solid ${F3}`, borderRadius: 18, padding: '8px 22px', color: F3, fontSize: 46, fontWeight: 900 }}>÷ 125: 101</div>
          <div style={{ opacity: s(0, 0.55) * 0.55, border: `5px dashed #b7bcc8`, borderRadius: 18, padding: '8px 22px', color: '#b7bcc8', fontSize: 46, fontWeight: 900, textDecoration: 'line-through' }}>÷ 8: 5</div>
        </div>
        <div style={{ marginTop: 22, opacity: s(0, 0.7) }}>only the ÷ 125 dial was counted</div>
      </Trap>
      <Trap x={1020} y={130} o={o(1)} letter="C" value="625">
        <div style={{ opacity: s(1, 0.2) }}>5 × 125 = 625</div>
        <div style={{ marginTop: 14, opacity: s(1, 0.5), color: RED }}>5³, 10³, 15³, … all → 0</div>
        <div style={{ marginTop: 6, opacity: s(1, 0.7), fontSize: 38, color: C.muted }}>multiples of 5 collapse into one</div>
      </Trap>
      <Trap x={100} y={490} o={o(2)} letter="D" value="808">
        <div style={{ opacity: s(2, 0.2) }}>8 × 101 = 808</div>
        <div style={{ marginTop: 14, opacity: s(2, 0.5), color: RED }}>remainders 2, 4, 6 never appear</div>
        <div style={{ marginTop: 6, opacity: s(2, 0.7), fontSize: 38, color: C.muted }}>an even cube is 8 × (…)</div>
      </Trap>
      <Trap x={1020} y={490} o={o(3)} letter="E" value="1000">
        <div style={{ opacity: s(3, 0.25), fontSize: 64, fontWeight: 900 }}>
          <Boxed s="002" k={3} size={64} color={RED} /> <span style={{ color: RED }}>✗</span>
        </div>
        <div style={{ marginTop: 14, opacity: s(3, 0.55) }}>an even cube is a multiple of 8</div>
      </Trap>
    </>
  );
};

// ---------- variant ----------
const VQUESTION = 'How many of the numbers 0 to 99 are the last 2 digits of a perfect cube?';
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <Card x={200} y={260} w={1520} o={ease(f, at(scene, 0, 0.05), 14)} style={{ padding: '40px 56px', fontSize: 72, fontWeight: 700, lineHeight: 1.35, textAlign: 'center' }}>
      <Mark on={at(scene, 0, 0.5)}>{VQUESTION}</Mark>
    </Card>
  );
};
const Try2: SceneComponent = ({ scene }) => (
  <>
    <Card x={200} y={140} w={1520} style={{ padding: '30px 56px', fontSize: 58, fontWeight: 700, lineHeight: 1.35, textAlign: 'center' }}>{VQUESTION}</Card>
    <Countdown scene={scene} seconds={5} x={960} y={790} tick={TICK} />
  </>
);

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const rem = [0, 1, 0, 3];
  return (
    <>
      {/* line 54 */}
      <P x={960} y={135} center o={ease(f, L(0, 0.05), 12)}><div style={{ fontSize: 76, fontWeight: 900 }}>100 = <span style={{ color: F4 }}>4</span> × <span style={{ color: F3 }}>25</span></div></P>
      {range(4).map((n) => (
        <div key={n}>
          <P x={330 + n * 190} y={250} center o={ease(f, L(0, 0.3 + n * 0.06), 10)}><div style={{ fontSize: 50, fontWeight: 800, color: C.muted }}>{n}³ = {n ** 3}</div></P>
          <P x={330 + n * 190} y={320} center o={ease(f, L(0, 0.36 + n * 0.06), 10)}>
            <div style={{ fontSize: 64, fontWeight: 900, color: F4, border: `5px solid ${F4}`, borderRadius: 16, padding: '0 22px', background: `${F4}1f` }}>{rem[n]}</div>
          </P>
        </div>
      ))}
      <P x={160} y={445} o={ease(f, L(0, 0.3), 10)}><div style={{ fontSize: 34, fontWeight: 800, color: F4 }}>remainder ÷ 4</div></P>
      <P x={1330} y={275} o={ease(f, L(0, 0.75), 12)}><Tex tex={T`\{0,\,1,\,3\}`} size={76} color={F4} /></P>
      <P x={1330} y={375} o={ease(f, L(0, 0.88), 12)}><div style={{ fontSize: 50, fontWeight: 900, color: F4 }}>3 remainders</div></P>
      {/* line 55 */}
      <P x={960} y={520} center o={(1 - ease(f, L(2, 0.0), 6)) * ease(f, L(1, 0.1), 12)}><div style={{ fontSize: 58, fontWeight: 900 }}>÷ 25: multiples of 5 → <span style={{ color: F3 }}>0</span></div></P>
      <P x={960} y={610} center o={(1 - ease(f, L(2, 0.0), 6)) * ease(f, L(1, 0.45), 12)}><div style={{ fontSize: 58, fontWeight: 900 }}>the other <span style={{ color: F3 }}>20</span> all show up</div></P>
      <P x={960} y={700} center o={(1 - ease(f, L(2, 0.0), 6)) * ease(f, L(1, 0.8), 12)}><div style={{ fontSize: 70, fontWeight: 900, color: F3 }}>20 + 1 = 21</div></P>
      {/* line 56 */}
      <Card x={400} y={520} w={1120} h={250} o={ease(f, L(2, 0.0), 8)} border={C.green} style={{ background: C.card }}>
        <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 130, fontWeight: 900 }}>
          <span style={{ color: F4 }}>3</span><span style={{ margin: '0 24px' }}>×</span><span style={{ color: F3 }}>21</span><span style={{ margin: '0 24px' }}>=</span><span style={{ color: C.green }}>63</span>
        </div>
      </Card>
      <Chime from={L(2, 0.9)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Card x={260} y={160} w={1400} h={190} border={F4} o={ease(f, at(scene, 0, 0.1), 14)}>
        <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 60, fontWeight: 900 }}>
          Split into parts with <span style={{ color: F4, margin: '0 14px' }}>no common factor</span>
        </div>
      </Card>
      <Card x={260} y={400} w={1400} h={190} border={F3} o={ease(f, at(scene, 1, 0.1), 14)}>
        <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 60, fontWeight: 900 }}>
          Count remainders for each → <span style={{ color: F3, marginLeft: 14 }}>multiply</span>
        </div>
      </Card>
      <P x={960} y={650} center o={ease(f, at(scene, 1, 0.55), 14)}>
        <div style={{ fontSize: 76, fontWeight: 900 }}>1000 = <span style={{ color: F4 }}>8</span> × <span style={{ color: F3 }}>125</span> → <span style={{ color: F4 }}>5</span> × <span style={{ color: F3 }}>101</span></div>
      </P>
      <SignOff start={at(scene, 2, 0.1)} text="Now go try the variant again without me!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-setup': Sol1Setup,
  'sol1-odd': Sol1Odd,
  'sol1-zero-five': Sol1ZeroFive,
  'sol1-even': Sol1Even,
  'sol1-total': Sol1Total,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): an n³ cube feeding a 000…999 odometer (008 and 343 boxed) over an unfilled 0-1000 bar.
const ThumbWheel: React.FC<{ d: number; x: number }> = ({ d, x }) => (
  <div style={{ position: 'absolute', left: x, top: 215, width: 190, height: 270, borderRadius: 28, background: C.card, border: `8px solid ${F1}`, boxSizing: 'border-box', overflow: 'hidden', boxShadow: '0 10px 30px rgba(30,40,80,0.15)' }}>
    <div style={{ position: 'absolute', left: 0, right: 0, top: -52, textAlign: 'center', fontSize: 120, fontWeight: 900, color: C.muted, opacity: 0.3 }}>{(d + 9) % 10}</div>
    <div style={{ position: 'absolute', left: 0, right: 0, top: 38, textAlign: 'center', fontSize: 180, fontWeight: 900, color: F1, lineHeight: 1.1 }}>{d}</div>
    <div style={{ position: 'absolute', left: 0, right: 0, top: 205, textAlign: 'center', fontSize: 120, fontWeight: 900, color: C.muted, opacity: 0.3 }}>{(d + 1) % 10}</div>
  </div>
);

export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['More Than', <span style={{ color: F1 }}>Half?</span>, <div style={{ height: 110 }} />]}>
    <div style={{ position: 'relative', width: 640, height: 650 }}>
      <svg width={640} height={200} viewBox="0 0 640 200" style={{ position: 'absolute', left: 0, top: 0 }}>
        <polygon points="30,60 120,20 210,60 120,100" fill="#c9bfff" stroke={F3} strokeWidth={8} strokeLinejoin="round" />
        <polygon points="30,60 120,100 120,200 30,160" fill={F3} stroke={F3} strokeWidth={8} strokeLinejoin="round" />
        <polygon points="120,100 210,60 210,160 120,200" fill="#9a86ff" stroke={F3} strokeWidth={8} strokeLinejoin="round" />
        <text x={76} y={158} fontSize={60} fontWeight={900} fill="#fff" textAnchor="middle">n³</text>
        <path d="M250 110 L330 110" stroke={F3} strokeWidth={14} strokeLinecap="round" />
        <path d="M298 78 L334 110 L298 142" stroke={F3} strokeWidth={14} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <div style={{ position: 'absolute', left: 370, top: 50, display: 'flex', gap: 8 }}>
        {['0', '0', '8'].map((d, i) => (
          <div key={i} style={{ width: 78, height: 108, borderRadius: 16, background: C.card, border: `6px solid ${F1}`, color: F1, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 80, fontWeight: 900 }}>{d}</div>
        ))}
      </div>
      <ThumbWheel d={3} x={20} />
      <ThumbWheel d={4} x={225} />
      <ThumbWheel d={3} x={430} />
      <div style={{ position: 'absolute', left: 20, top: 560, width: 600, height: 44, borderRadius: 14, background: '#e9ecf4', border: `4px solid ${C.line}`, boxSizing: 'border-box' }} />
      <div style={{ position: 'absolute', left: 317, top: 535, height: 94, borderLeft: `6px dashed ${C.ink}` }} />
      <div style={{ position: 'absolute', left: 317, top: 612, transform: 'translateX(-50%)', fontSize: 40, fontWeight: 900, color: C.ink, lineHeight: 1 }}>half</div>
      <div style={{ position: 'absolute', left: 323, top: 465, transform: 'translateX(-50%)', fontSize: 80, fontWeight: 900, color: C.violet, lineHeight: 1 }}>?</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
void clamp;
