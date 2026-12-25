import { Audio, Sequence, staticFile, useCurrentFrame, interpolate } from 'remotion';
import { clamp, ease, pop } from '../../lib/anim';
import { Explainer, at, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Answer } from '../../lib/ui';

export const SLUG = '2026-12-25-one-rope-ahead-by-one';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const G = '#0cc281'; // first rope / p
const P = '#7b61ff'; // second rope / q
const RED = C.red;
const MUT = C.muted;
const OR = '#f59f0a';
const gc = (s: string) => T`\textcolor{#0cc281}{${s}}`;
const pc = (s: string) => T`\textcolor{#7b61ff}{${s}}`;
const rc = (s: string) => T`\textcolor{#ef4343}{${s}}`;
const oc = (s: string) => T`\textcolor{#f59f0a}{${s}}`;

const R1 = T`\sqrt{x^2-2x+6}`;
const R2 = T`\sqrt{x^2+x+4}`;
const V1 = T`\sqrt{x^2+20}`;
const V2 = T`\sqrt{x^2-6x+24}`;

const win = (f: number, start: number, end = INF, dur = 8) => ease(f, start, dur) * (1 - ease(f, end - dur, dur));
const m1 = (x: number) => Math.sqrt(x * x - 2 * x + 6);
const m2 = (x: number) => Math.sqrt(x * x + x + 4);

// ---------- building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; y2?: number; moveAt?: number }> = ({ x, y, start, end = INF, tex, size = 56, color = C.ink, y2, moveAt = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const yy = y2 === undefined ? y : y + (y2 - y) * ease(f, moveAt, 14);
  return (
    <div style={{ position: 'absolute', left: x, top: yy, whiteSpace: 'nowrap', transform: `translateY(${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, size = 44, color = C.ink, weight = 800, center = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      {children}
    </div>
  );
};

const Badge: React.FC<{ x: number; y: number; start: number; end?: number; bg: string; size?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, bg, size = 44, center = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${pop(f, start)})`, background: bg, color: '#fff', borderRadius: 999, padding: '8px 30px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), boxShadow: '0 4px 14px rgba(30,40,80,0.12)' }}>
      {children}
    </div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string; width?: number }> = ({ x, y, w, h, start, end = INF, color = RED, width = 6 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `${width}px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** a rule line / arrow made of a straight SVG segment that draws itself */
const Seg: React.FC<{ x1: number; y1: number; x2: number; y2: number; start: number; end?: number; color?: string; w?: number }> = ({ x1, y1, x2, y2, start, end = INF, color = C.ink, w = 5 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 14);
  return (
    <Stage>
      <line x1={x1} y1={y1} x2={x1 + (x2 - x1) * p} y2={y1 + (y2 - y1) * p} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={1 - ease(f, end - 7, 7)} />
    </Stage>
  );
};

/** x = 3 / x = -1 style card: grey with "?" until it turns red (fake) or green (works) */
const XCard: React.FC<{ x: number; y: number; w?: number; h?: number; start: number; tex: string; bad?: number; good?: number; end?: number; tag?: string }> = ({ x, y, w = 250, h = 110, start, tex, bad = INF, good = INF, end = INF, tag }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const isBad = f >= bad;
  const isGood = f >= good;
  const col = isBad ? RED : isGood ? C.green : MUT;
  const mark = isBad ? '✗' : isGood ? '✓' : '?';
  const sp = isBad ? pop(f, bad) : isGood ? pop(f, good) : 1;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: isGood ? 'rgba(33,196,93,0.12)' : '#fff', border: `7px solid ${col}`, borderRadius: 26, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)), transform: `scale(${ease(f, start, 10) * 0.12 + 0.88})`, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      <span style={{ whiteSpace: 'nowrap' }}><Tex tex={tex} size={56} /></span>
      <span style={{ fontSize: 66, fontWeight: 900, color: col, display: 'inline-block', transform: `scale(${sp})` }}>{mark}</span>
      {isBad && tag && <span style={{ fontSize: 40, fontWeight: 800, color: RED }}>{tag}</span>}
    </div>
  );
};

/** Whole original equation, root 1 green, root 2 purple; optional p / q labels over the roots. */
const EqRow: React.FC<{ a: string; b: string; rhs: string; size: number; hl?: [number, number, number]; lab?: number }> = ({ a, b, rhs, size, hl = [0, 0, 0], lab = INF }) => {
  const f = useCurrentFrame();
  const bg = (s: number, c: string) => `rgba(${c},${0.22 * win(f, s, s + 40, 10)})`;
  return (
    <div style={{ display: 'flex', alignItems: 'center', whiteSpace: 'nowrap' }}>
      <div style={{ position: 'relative', background: bg(hl[0], '12,194,129'), borderRadius: 14, padding: '0 8px' }}>
        <Tex tex={a} size={size} color={G} />
        {f >= lab && <div style={{ position: 'absolute', left: 0, right: 0, top: size * 1.28, textAlign: 'center', fontSize: size * 0.8, fontWeight: 900, color: G, transform: `scale(${pop(f, lab)})` }}>p</div>}
      </div>
      <Tex tex={T`\,-\,`} size={size} />
      <div style={{ position: 'relative', background: bg(hl[1], '123,97,255'), borderRadius: 14, padding: '0 8px' }}>
        <Tex tex={b} size={size} color={P} />
        {f >= lab && <div style={{ position: 'absolute', left: 0, right: 0, top: size * 1.28, textAlign: 'center', fontSize: size * 0.8, fontWeight: 900, color: P, transform: `scale(${pop(f, lab + 6)})` }}>q</div>}
      </div>
      <div style={{ background: bg(hl[2], '245,159,10'), borderRadius: 14, padding: '0 8px' }}>
        <Tex tex={rhs} size={size} />
      </div>
    </div>
  );
};
const Pin: React.FC<{ variant?: boolean; lab?: number; extra?: React.ReactNode }> = ({ variant = false, lab }) => (
  <div style={{ position: 'absolute', left: 60, top: 125 }}>
    <EqRow a={variant ? V1 : R1} b={variant ? V2 : R2} rhs={variant ? '=2' : '=1'} size={52} lab={lab} />
  </div>
);

// ---------- ropes + dial ----------
/** Two ropes (first green, second purple) whose lengths are `a` and `b` units, drawn from a shared left end. */
const Ropes: React.FC<{ a: number; b: number; start: number; end?: number; ox?: number; y1?: number; y2?: number; unit?: number; thick?: number; labels?: [string, string]; ends?: boolean; diffAt?: number; diffEnd?: number; bracket?: { color: string; label: string }; only?: 'second'; grow?: number }> = ({
  a, b, start, end = INF, ox = 260, y1 = 420, y2 = 560, unit = 260, thick = 52, labels, ends = false, diffAt = INF, diffEnd = INF, bracket, only, grow = 16,
}) => {
  const f = useCurrentFrame();
  const o = win(f, start, end, 8);
  if (o <= 0) return null;
  const g = ease(f, start, grow);
  const la = a * unit;
  const lb = b * unit;
  const short = Math.min(la, lb);
  const long = Math.max(la, lb);
  const firstLonger = la >= lb;
  const dop = win(f, diffAt, diffEnd, 8);
  const by = firstLonger ? y1 - thick / 2 - 18 : y2 + thick / 2 + 18;
  const tk = firstLonger ? 14 : -14;
  const fmt = (v: number) => (Number.isInteger(v) ? String(v) : '');
  return (
    <Stage>
      <g opacity={o}>
        {only !== 'second' && <rect x={ox} y={y1 - thick / 2} width={la * g} height={thick} rx={thick / 2} fill={G} />}
        <rect x={ox} y={y2 - thick / 2} width={lb * g} height={thick} rx={thick / 2} fill={P} />
        {labels && only !== 'second' && labels[0] && <text x={ox - 22} y={y1 + 14} textAnchor="end" fontSize={44} fontWeight={800} fill={G}>{labels[0]}</text>}
        {labels && labels[1] && <text x={ox - 22} y={y2 + 14} textAnchor="end" fontSize={44} fontWeight={800} fill={P}>{labels[1]}</text>}
        {ends && only !== 'second' && <text x={ox + la * g + 18} y={y1 + 16} fontSize={52} fontWeight={900} fill={G} opacity={ease(f, start + grow, 8)}>{fmt(a)}</text>}
        {ends && <text x={ox + lb * g + 18} y={y2 + 16} fontSize={52} fontWeight={900} fill={P} opacity={ease(f, start + grow, 8)}>{fmt(b)}</text>}
      </g>
      {dop > 0 && !only && (
        <g opacity={dop * o}>
          <line x1={ox + short} y1={y1 - thick / 2 - 12} x2={ox + short} y2={y2 + thick / 2 + 12} stroke={C.ink} strokeWidth={5} strokeDasharray="14 10" />
          {bracket && (
            <>
              <path d={`M ${ox + short} ${by + tk} V ${by} H ${ox + long} V ${by + tk}`} fill="none" stroke={bracket.color} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
              <text x={ox + (short + long) / 2} y={firstLonger ? by - 14 : by + 56} textAnchor="middle" fontSize={50} fontWeight={900} fill={bracket.color}>{bracket.label}</text>
            </>
          )}
        </g>
      )}
    </Stage>
  );
};

/** x value -> dial angle (no readout: the number appears only when a line says it) */
const ANG = 40;
const Dial: React.FC<{ cx?: number; cy?: number; r?: number; x: number; start?: number; end?: number }> = ({ cx = 1600, cy = 480, r = 130, x, start = -20, end = INF }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end, 10);
  if (o <= 0) return null;
  return (
    <Stage>
      <g opacity={o}>
        <circle cx={cx} cy={cy} r={r} fill="#fff" stroke={C.line} strokeWidth={14} />
        {[-3, -2, -1, 0, 1, 2, 3].map((k) => {
          const a = ((k * 40) * Math.PI) / 180;
          return <line key={k} x1={cx + Math.sin(a) * (r - 24)} y1={cy - Math.cos(a) * (r - 24)} x2={cx + Math.sin(a) * (r - 6)} y2={cy - Math.cos(a) * (r - 6)} stroke={MUT} strokeWidth={5} strokeLinecap="round" />;
        })}
        <g transform={`rotate(${x * ANG} ${cx} ${cy})`}>
          <line x1={cx} y1={cy} x2={cx} y2={cy - r + 22} stroke={RED} strokeWidth={12} strokeLinecap="round" />
        </g>
        <circle cx={cx} cy={cy} r={30} fill={C.ink} />
        <text x={cx} y={cy + 14} textAnchor="middle" fontSize={40} fontWeight={900} fill="#fff" fontStyle="italic">x</text>
      </g>
    </Stage>
  );
};
/** keyframes [frame, x] with easing between them */
const dialAt = (f: number, k: [number, number][]) => {
  let v = k[0][1];
  for (let i = 1; i < k.length; i++) {
    const [f0, v0] = k[i - 1];
    const [f1, v1] = k[i];
    if (f >= f1) v = v1;
    else if (f > f0) { v = v0 + (v1 - v0) * ease(f, f0, f1 - f0); break; }
    else break;
  }
  return v;
};

// ---------- question card ----------
const Hl: React.FC<{ start: number; end?: number; color?: string; children: React.ReactNode }> = ({ start, end = INF, color = '12,194,129', children }) => {
  const f = useCurrentFrame();
  const w = win(f, start, end, 10);
  return <span style={{ background: `rgba(${color},${0.3 * w})`, borderRadius: 14, padding: '2px 12px', margin: '0 -12px', fontWeight: w > 0.5 ? 900 : 'inherit' }}>{children}</span>;
};
const QCard: React.FC<{ v?: boolean; g?: number; p?: number; hl?: number }> = ({ v = false, g = INF, p = INF, hl = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 60, top: 110, width: 1240, boxSizing: 'border-box', background: '#fff', borderRadius: 28, padding: '22px 40px 28px', boxShadow: '0 6px 24px rgba(30,40,80,0.10)', fontSize: 46, fontWeight: 600, lineHeight: 1.3 }}>
      {v ? (
        <div>The first rope minus the second is 2. <Hl start={hl}>Sum of all real x?</Hl></div>
      ) : (
        <div>What is the <Hl start={hl}>sum</Hl> of <Hl start={hl}>all real numbers x</Hl> with</div>
      )}
      <div style={{ margin: '8px 0 0', display: 'flex', alignItems: 'center', whiteSpace: 'nowrap' }}>
        <Hl start={g} end={g + 50}>
          <Tex tex={v ? V1 : R1} size={66} color={f >= g ? G : C.ink} />
        </Hl>
        <Tex tex={T`\,-\,`} size={66} />
        <Hl start={p} end={p + 50} color="123,97,255">
          <Tex tex={v ? V2 : R2} size={66} color={f >= p ? P : C.ink} />
        </Hl>
        <Hl start={hl} color="245,159,10">
          <Tex tex={v ? T`\,=2` : T`\,=1`} size={66} />
        </Hl>
        <span style={{ fontSize: 66 }}>{v ? '' : ' ?'}</span>
      </div>
    </div>
  );
};
const CHOICES = ['−3', '−1', '1', '2', '3'];
const ChoiceRow: React.FC<{ y: number; start: (i: number) => number; hi?: number; hiAt?: number }> = ({ y, start, hi = -1, hiAt = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 60, top: y, display: 'flex', gap: 22 }}>
      {CHOICES.map((c, i) => {
        const s = start(i);
        const on = i === hi && f >= hiAt;
        return (
          <div key={i} style={{ opacity: ease(f, s, 8), transform: `scale(${0.85 + 0.15 * pop(f, s)})`, background: on ? C.green : C.card, color: on ? '#fff' : C.ink, borderRadius: 18, padding: '10px 28px', fontSize: 52, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: on ? '#fff' : MUT, fontSize: 38, marginRight: 14 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const x = dialAt(f, [[0, 0], [L(0, 0.1), 0], [L(0, 0.5), 2], [L(0, 0.9), 0]]);
  return (
    <>
      <Ropes a={m1(x)} b={m2(x)} start={-20} grow={1} labels={['first', 'second']} diffAt={L(1, 0.25)} bracket={{ color: G, label: '' }} />
      <Dial x={x} />
      <Label x={1600} y={640} start={0} center size={60} color={C.ink}>x = ?</Label>
      <Badge x={1000} y={250} start={L(1, 0.35)} bg={G} size={52} center>exactly 1 m longer?</Badge>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <QCard g={L(0, 0.5)} p={L(1, 0.4)} hl={L(2, 0.3)} />
      <Dial x={0} />
      <Label x={1600} y={640} start={0} center size={60} color={C.ink}>x = ?</Label>
      <Ropes a={m1(0)} b={m2(0)} start={-20} grow={1} ox={300} y1={440} y2={510} unit={100} thick={40} labels={['first', 'second']} />
      <ChoiceRow y={590} start={(i) => L(3, 0.2 + i * 0.16)} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const p = ease(f, 0, 24);
  return (
    <>
      <Stage>
        <line x1={960 - 800 * p} y1={430} x2={960 + 800 * p} y2={430} stroke={C.ink} strokeWidth={10} strokeLinecap="round" />
        <polygon points={`${960 - 800 * p - 4},430 ${960 - 800 * p + 34},408 ${960 - 800 * p + 34},452`} fill={C.ink} />
        <polygon points={`${960 + 800 * p + 4},430 ${960 + 800 * p - 34},408 ${960 + 800 * p - 34},452`} fill={C.ink} />
      </Stage>
      <Label x={960} y={290} start={L(0, 0.15)} center size={60}>x: any number on this line</Label>
      <Badge x={960} y={560} start={L(1, 0.1)} bg={G} size={60} center>Add up every x that works</Badge>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard />
    <ChoiceRow y={590} start={() => -10} />
    <Countdown scene={scene} seconds={5} x={1600} y={480} tick={TICK} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <QCard v />
    <Countdown scene={scene} seconds={5} x={1600} y={480} tick={TICK} />
  </>
);

// ---------- sol1-move ----------
const SolMove: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const RX = 720;
  return (
    <>
      <div style={{ position: 'absolute', left: 60, top: 125 }}>
        <EqRow a={R1} b={R2} rhs="=1" size={52} lab={L(0, 0.05)} />
      </div>
      <Ropes a={m1(0)} b={m2(0)} start={L(0, 0.05)} ox={1260} y1={150} y2={215} unit={100} thick={40} labels={['p', 'q']} />
      <Eq x={60} y={290} start={L(0, 0.3)} tex={T`p-q=1`} size={64} />
      <Eq x={60} y={385} start={L(0, 0.7)} tex={`${gc('p')}=${pc('q')}+1`} size={64} />
      <Eq x={60} y={500} start={L(1, 0.35)} tex={`${gc('p')}^2=(${pc('q')}+1)^2`} size={64} />
      <Eq x={60} y={595} start={L(1, 0.85)} tex={`${gc('p^2')}=${pc('q^2')}+2${pc('q')}+1`} size={64} />
      <Eq x={560} y={512} start={L(1, 0.5)} tex={T`(q+1)(q+1)=q^2+q+q+1`} size={48} color={MUT} />
      <Eq x={RX} y={285} start={L(2, 0.3)} end={L(3, 0.1)} tex={`${gc('x^2-2x+6')}=${pc('(x^2+x+4)')}+2q+1`} size={52} />
      <Eq x={RX} y={285} start={L(3, 0.1)} tex={`${gc('\\cancel{x^2}-2x+6')}=${pc('(\\cancel{x^2}+x+4)')}+2q+1`} size={52} />
      <Eq x={RX} y={375} start={L(3, 0.3)} tex={T`-2x+6=x+5+2q`} size={56} />
      <Label x={RX} y={450} start={L(3, 0.5)} size={42} color={MUT}>subtract x and 5 from both sides</Label>
      <Eq x={RX} y={620} start={L(3, 0.7)} tex={T`\boxed{1-3x=2q}`} size={68} />
    </>
  );
};

// ---------- sol1-square ----------
const SolSquare: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const g3 = L(3, 0.0);
  return (
    <>
      <Pin />
      <Eq x={1230} y={125} start={-10} tex={T`\boxed{1-3x=2q}`} size={56} />
      <Eq x={60} y={270} start={L(0, 0.25)} end={g3} tex={T`(1-3x)^2=(2q)^2=4q^2`} size={60} />
      <Eq x={60} y={360} start={L(1, 0.2)} end={g3} tex={T`(1-3x)^2=1-6x+9x^2`} size={60} />
      <Eq x={60} y={445} start={L(1, 0.6)} end={g3} tex={T`(1-3x)(1-3x)=1-3x-3x+9x^2`} size={48} color={MUT} />
      <Eq x={60} y={525} start={L(2, 0.2)} end={g3} tex={T`4q^2=4(x^2+x+4)=4x^2+4x+16`} size={60} />
      <Eq x={60} y={625} start={L(2, 0.65)} y2={270} moveAt={g3} tex={T`1-6x+9x^2=4x^2+4x+16`} size={60} color={G} />
      <Eq x={60} y={390} start={L(3, 0.2)} tex={T`5x^2-10x-15=0`} size={64} />
      <Eq x={820} y={398} start={L(3, 0.45)} tex={T`9x^2-4x^2`} size={48} color={MUT} />
      <Eq x={1150} y={398} start={L(3, 0.58)} tex={T`-6x-4x`} size={48} color={MUT} />
      <Eq x={1450} y={398} start={L(3, 0.72)} tex={T`1-16`} size={48} color={MUT} />
      <Label x={820} y={470} start={L(4, 0.1)} size={44} color={MUT}>÷ 5</Label>
      <Eq x={60} y={485} start={L(4, 0.3)} tex={T`x^2-2x-3=0`} size={64} />
      <Eq x={1000} y={490} start={L(5, 0.1)} tex={T`-3\times1=-3`} size={52} color={MUT} />
      <Eq x={1000} y={570} start={L(5, 0.3)} tex={T`-3+1=-2`} size={52} color={MUT} />
      <Eq x={60} y={590} start={L(5, 0.5)} tex={T`(x-3)(x+1)=0`} size={64} />
      <XCard x={470} y={715} start={L(6, 0.25)} tex={T`x=3`} />
      <XCard x={770} y={715} start={L(6, 0.5)} tex={T`x=-1`} w={350} />
    </>
  );
};

// ---------- sol1-check ----------
const SolCheck: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const x = dialAt(f, [[0, 0], [L(1, 0.0), 0], [L(1, 0.3), 3], [L(3, 0.0), 3], [L(3, 0.3), -1]]);
  return (
    <>
      <Pin />
      <Label x={60} y={225} start={L(0, 0.3)} size={44} color={OR}>test in the ORIGINAL equation</Label>
      <Dial x={x} start={L(0, 0.2)} end={L(5, 0.05)} />
      <Label x={1600} y={285} start={L(1, 0.45)} end={L(3, 0.0)} center size={64}>x = 3</Label>
      <Label x={1600} y={285} start={L(3, 0.45)} end={L(5, 0.05)} center size={64}>x = −1</Label>
      <Ropes a={m1(3)} b={m2(3)} start={L(1, 0.3)} end={L(3, 0.0)} labels={['first', 'second']} ends diffAt={L(2, 0.0)} bracket={{ color: RED, label: '' }} />
      <Ropes a={m1(-1)} b={m2(-1)} start={L(3, 0.3)} end={INF} labels={['first', 'second']} ends diffAt={L(4, 0.0)} bracket={{ color: G, label: '1' }} />
      <Eq x={60} y={650} start={L(1, 0.55)} end={L(3, 0.0)} tex={gc(T`\sqrt{9-6+6}=\sqrt9=3`)} size={52} />
      <Eq x={760} y={650} start={L(1, 0.8)} end={L(3, 0.0)} tex={pc(T`\sqrt{9+3+4}=\sqrt{16}=4`)} size={52} />
      <Eq x={60} y={740} start={L(2, 0.3)} end={L(3, 0.0)} tex={rc(T`3-4=-1`)} size={64} />
      <Label x={520} y={752} start={L(2, 0.45)} end={L(3, 0.0)} size={44} color={RED}>first is shorter</Label>
      <Eq x={60} y={650} start={L(3, 0.55)} tex={gc(T`\sqrt{1+2+6}=\sqrt9=3`)} size={52} />
      <Eq x={760} y={650} start={L(3, 0.8)} tex={pc(T`\sqrt{1-1+4}=\sqrt4=2`)} size={52} />
      <Eq x={60} y={740} start={L(4, 0.3)} tex={T`3-2=1`} size={64} color={C.green} />
      <Label x={400} y={752} start={L(4, 0.4)} size={56} color={C.green} weight={900}>✓</Label>
      <XCard x={900} y={735} w={420} h={100} start={L(0, 0.5)} tex={T`x=3`} bad={L(2, 0.35)} tag="fake" />
      <XCard x={1350} y={735} w={350} h={100} start={L(0, 0.5)} tex={T`x=-1`} good={L(4, 0.4)} />
      <Eq x={520} y={740} start={L(5, 0.3)} tex={T`\text{sum}=-1`} size={64} color={C.green} />
      <Badge x={1600} y={430} start={L(5, 0.75)} bg={C.green} size={80} center>B · −1</Badge>
      <Chime start={L(5, 1)} />
    </>
  );
};

// ---------- sol1-why ----------
const SolWhy: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const g2 = L(2, 0.0);
  return (
    <>
      <Pin />
      <Eq x={60} y={270} start={-5} tex={T`\boxed{2q=1-3x}`} size={64} />
      <Eq x={760} y={278} start={L(0, 0.6)} tex={rc(T`x=3:\ 1-9=-8`)} size={60} />
      <Ropes a={0} b={m2(3)} only="second" start={L(1, 0.05)} end={g2} y2={470} ends={false} labels={['', 'second']} />
      <Eq x={1340} y={440} start={L(1, 0.3)} end={g2} tex={pc(T`q=4`)} size={60} />
      <Eq x={260} y={535} start={L(1, 0.5)} end={g2} tex={pc(T`2q=8`)} size={60} />
      <Eq x={760} y={535} start={L(1, 0.75)} end={g2} tex={T`8\ne-8`} size={64} color={RED} />
      <Eq x={160} y={470} start={g2 + 6} tex={T`8^2=64`} size={72} />
      <Eq x={660} y={470} start={g2 + 14} tex={T`(-8)^2=64`} size={72} />
      <Eq x={1260} y={470} start={L(2, 0.55)} tex={T`8,\ -8\ \to\ 64`} size={72} color={RED} />
    </>
  );
};

// ---------- sol2-sum ----------
const SolSum: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const g3 = L(3, 0.0);
  return (
    <>
      <Pin />
      <Eq x={60} y={270} start={L(0, 0.2)} end={g3} tex={T`p^2-q^2=(p-q)(p+q)`} size={60} />
      <Eq x={1000} y={278} start={L(0, 0.5)} end={L(0, 0.78)} tex={T`p^2+pq-pq-q^2`} size={52} color={MUT} />
      <Eq x={1000} y={278} start={L(0, 0.78)} end={g3} tex={T`p^2\cancel{+pq}\cancel{-pq}-q^2`} size={52} color={MUT} />
      <Eq x={60} y={360} start={L(1, 0.15)} end={L(1, 0.6)} tex={T`(x^2-2x+6)-(x^2+x+4)=2-3x`} size={56} />
      <Eq x={60} y={360} start={L(1, 0.6)} end={g3} tex={T`(\cancel{x^2}-2x+6)-(\cancel{x^2}+x+4)=2-3x`} size={56} />
      <Eq x={60} y={450} start={L(2, 0.15)} end={L(2, 0.5)} tex={T`1\cdot(p+q)=2-3x`} size={60} />
      <Eq x={60} y={450} start={L(2, 0.5)} end={g3} tex={T`\boxed{p+q=2-3x}`} size={64} />
      <Eq x={60} y={380} start={L(3, 0.15)} tex={T`p\,\cancel{-q}=1`} size={64} />
      <Eq x={60} y={470} start={L(3, 0.15)} tex={T`p\,\cancel{+q}=2-3x`} size={64} />
      <Seg x1={60} y1={562} x2={560} y2={562} start={L(3, 0.45)} />
      <Eq x={60} y={580} start={L(3, 0.55)} tex={T`2p=3-3x`} size={64} color={G} />
      <Eq x={900} y={400} start={L(4, 0.2)} tex={T`4p^2=(3-3x)^2=9(1-x)^2`} size={56} />
      <Eq x={900} y={500} start={L(4, 0.6)} tex={T`4p^2=9(x^2-2x+1)`} size={60} />
    </>
  );
};

// ---------- sol2-w ----------
const SolW: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const g2 = L(2, 0.0);
  const g3 = L(3, 0.0);
  const g4 = L(4, 0.0);
  const g1c = L(0, 0.45);
  return (
    <>
      <Pin />
      <Eq x={60} y={270} start={L(0, 0.1)} end={g1c} tex={T`p^2=x^2-2x+6`} size={60} />
      <Eq x={60} y={360} start={L(0, 0.1)} end={g1c} tex={T`4p^2=9(x^2-2x+1)`} size={60} />
      <Eq x={60} y={270} start={g1c} end={g2} tex={`p^2=${oc('x^2-2x')}+6`} size={60} />
      <Eq x={60} y={360} start={g1c} end={g2} tex={`4p^2=9(${oc('x^2-2x')}+1)`} size={60} />
      <Eq x={60} y={450} start={L(0, 0.75)} end={g2} tex={`p^2=${oc('w')}+6`} size={60} />
      <Eq x={60} y={540} start={L(1, 0.4)} y2={270} moveAt={g2} end={g3} tex={`4(${oc('w')}+6)=9(${oc('w')}+1)`} size={60} />
      <Eq x={60} y={360} start={L(2, 0.15)} end={g3} tex={T`4w+24=9w+9`} size={60} />
      <Eq x={60} y={450} start={L(2, 0.5)} end={g3} tex={T`15=5w`} size={60} />
      <Eq x={60} y={540} start={L(2, 0.8)} end={g3} tex={T`w=3`} size={64} color={G} />
      <Eq x={60} y={270} start={L(3, 0.15)} end={g4} tex={T`x^2-2x=3`} size={64} />
      <Eq x={60} y={360} start={L(3, 0.45)} end={g4} tex={T`x^2-2x-3=0`} size={64} />
      <XCard x={80} y={470} start={L(3, 0.7)} end={g4} tex={T`x=3`} />
      <XCard x={380} y={470} start={L(3, 0.85)} end={g4} tex={T`x=-1`} w={350} />
      <Eq x={60} y={270} start={L(4, 0.15)} tex={T`\boxed{p+q=2-3x}`} size={64} />
      <Stage>
        <g opacity={ease(useCurrentFrame(), L(4, 0.35), 12)}>
          <rect x={300} y={400} width={420} height={56} rx={28} fill={G} />
          <rect x={720} y={400} width={300} height={56} rx={28} fill={P} />
          <text x={510} y={440} textAnchor="middle" fontSize={44} fontWeight={900} fill="#fff">p</text>
          <text x={870} y={440} textAnchor="middle" fontSize={44} fontWeight={900} fill="#fff">q</text>
        </g>
      </Stage>
      <Label x={1090} y={402} start={L(4, 0.6)} size={52} color={C.green}>never negative</Label>
      <XCard x={60} y={500} w={740} h={100} start={L(5, 0.15)} tex={T`x=3:\ 2-9=-7`} bad={L(5, 0.3)} />
      <XCard x={60} y={620} w={980} h={100} start={L(5, 0.5)} tex={T`x=-1:\ 2+3=5=3+2`} good={L(5, 0.65)} />
      <Badge x={1090} y={630} start={L(5, 0.8)} bg={C.green} size={52}>B · −1</Badge>
      <Chime start={L(5, 1)} />
      <Badge x={60} y={765} start={L(6, 0.3)} bg={P} size={44}>Know the difference of two roots? Find their sum.</Badge>
    </>
  );
};

// ---------- traps ----------
const TRAPS: [string, string][] = [['D', '2'], ['E', '3'], ['A', '−3'], ['C', '1']];
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const s = (i: number) => [L(0, 0.05), L(1, 0.05), L(2, 0.05), L(3, 0.05)][i];
  const g4 = L(4, 0.0);
  return (
    <>
      {TRAPS.map(([l, v], i) => (
        <div key={l} style={{ position: 'absolute', left: 60, top: 150 + i * 140, width: 440, height: 116, boxSizing: 'border-box', background: '#fff', border: `7px solid ${RED}`, borderRadius: 28, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 24, fontSize: 76, fontWeight: 900, opacity: ease(f, s(i), 8), transform: `scale(${0.85 + 0.15 * pop(f, s(i))})` }}>
          <span style={{ color: MUT, fontSize: 56 }}>{l}</span>
          {v}
        </div>
      ))}
      <Eq x={700} y={300} start={L(0, 0.3)} end={L(0, 0.55)} tex={T`3+(-1)=2`} size={80} />
      <Eq x={700} y={300} start={L(0, 0.55)} end={L(1, 0.0)} tex={T`\textcolor{#ef4343}{\cancel{3}}+(-1)=2`} size={80} />
      <Label x={1330} y={318} start={L(0, 0.6)} end={L(1, 0.0)} size={60} color={RED}>fake</Label>
      <Ropes a={m1(3)} b={m2(3)} start={L(1, 0.15)} end={L(2, 0.0)} ox={650} y1={300} y2={400} labels={undefined} ends diffAt={L(1, 0.5)} />
      <Eq x={700} y={500} start={L(1, 0.5)} end={L(2, 0.0)} tex={T`3-4=-1`} size={80} color={RED} />
      <Label x={1280} y={520} start={L(1, 0.7)} end={L(2, 0.0)} size={60} color={RED}>not 1</Label>
      <Eq x={700} y={300} start={L(2, 0.35)} end={L(3, 0.0)} tex={T`3\times(-1)=-3`} size={80} />
      <Label x={700} y={420} start={L(2, 0.65)} end={L(3, 0.0)} size={52} color={RED}>a product, and with a fake in it</Label>
      <div style={{ position: 'absolute', left: 700, top: 285, display: 'flex', alignItems: 'center', gap: 22, opacity: win(f, L(3, 0.3), L(4, 0.0), 8) }}>
        <div style={{ border: `6px solid ${RED}`, borderRadius: 999, padding: '0 20px', transform: `scale(${1 + 0.1 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - L(3, 0.6)) / 20)))})` }}>
          <Tex tex={T`-`} size={90} color={RED} />
        </div>
        <Tex tex={T`1\ \to\ 1`} size={90} />
      </div>
      <Label x={700} y={420} start={L(3, 0.65)} end={L(4, 0.0)} size={52} color={RED}>the minus sign got lost</Label>
      <Ropes a={m1(1)} b={m2(1)} start={g4 + 10} ox={650} y1={290} y2={390} ends={false} diffAt={L(4, 0.5)} />
      <Eq x={650} y={480} start={L(4, 0.15)} tex={gc(T`\sqrt{1-2+6}=\sqrt5`)} size={52} />
      <Eq x={1190} y={480} start={L(4, 0.3)} tex={pc(T`\sqrt{1+1+4}=\sqrt6`)} size={52} />
      <Eq x={650} y={570} start={L(4, 0.5)} tex={T`\sqrt5<\sqrt6`} size={64} />
      <Label x={650} y={670} start={L(4, 0.7)} size={52} color={RED}>difference is negative ✗</Label>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return <QCard v g={L(0, 0.5)} p={L(1, 0.5)} hl={L(2, 0.5)} />;
};

const SolVariant: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const g2 = L(2, 0.0);
  const g5 = L(5, 0.0);
  return (
    <>
      <Pin variant />
      <Eq x={60} y={270} start={L(0, 0.15)} end={L(0, 0.6)} tex={T`p^2-q^2=(x^2+20)-(x^2-6x+24)=6x-4`} size={52} />
      <Eq x={60} y={270} start={L(0, 0.6)} end={g2} tex={T`p^2-q^2=(\cancel{x^2}+20)-(\cancel{x^2}-6x+24)=6x-4`} size={52} />
      <Eq x={60} y={360} start={L(1, 0.15)} end={g2} tex={T`2(p+q)=6x-4`} size={60} />
      <Label x={800} y={372} start={L(1, 0.4)} end={g2} size={44} color={MUT}>÷ 2</Label>
      <Eq x={60} y={450} start={L(1, 0.55)} end={g5} y2={360} moveAt={g2} tex={T`p+q=3x-2`} size={60} />
      <Eq x={60} y={270} start={g2 + 8} end={g5} tex={T`p-q=2`} size={60} />
      <Seg x1={60} y1={452} x2={500} y2={452} start={L(2, 0.35)} end={g5} />
      <Eq x={60} y={470} start={L(2, 0.45)} end={g5} tex={T`2p=3x`} size={64} color={G} />
      <Eq x={900} y={270} start={L(3, 0.15)} end={g5} tex={T`4p^2=9x^2`} size={56} />
      <Eq x={900} y={355} start={L(3, 0.35)} end={g5} tex={T`4(x^2+20)=9x^2`} size={56} />
      <Eq x={900} y={440} start={L(3, 0.55)} end={g5} tex={T`4x^2+80=9x^2`} size={56} />
      <Eq x={900} y={525} start={L(3, 0.7)} end={g5} tex={T`80=5x^2`} size={56} />
      <Eq x={900} y={610} start={L(3, 0.85)} end={g5} tex={T`x^2=16`} size={60} color={G} />
      <XCard x={60} y={600} w={270} start={L(4, 0.15)} end={g5} tex={T`x=4`} />
      <XCard x={360} y={600} w={350} start={L(4, 0.3)} end={g5} tex={T`x=-4`} bad={L(4, 0.75)} />
      <Eq x={60} y={725} start={L(4, 0.6)} end={g5} tex={rc(T`3(-4)-2=-14`)} size={56} />
      <Ropes a={Math.sqrt(36)} b={Math.sqrt(16)} start={g5 + 6} unit={150} y1={330} y2={460} ends labels={['first', 'second']} diffAt={L(5, 0.5)} bracket={{ color: C.green, label: '2' }} />
      <Eq x={160} y={590} start={L(5, 0.15)} tex={gc(T`\sqrt{36}=6`)} size={56} />
      <Eq x={560} y={590} start={L(5, 0.25)} tex={pc(T`\sqrt{16}=4`)} size={56} />
      <Eq x={160} y={685} start={L(5, 0.5)} tex={T`6-4=2`} size={64} color={C.green} />
      <Label x={520} y={697} start={L(5, 0.55)} size={56} color={C.green} weight={900}>✓</Label>
      <Answer x={1560} y={470} value="4" start={L(5, 1)} chime={CHIME} />
    </>
  );
};

// ---------- recap ----------
const Chip: React.FC<{ x: number; y: number; start: number; tex: string; color?: string; size?: number }> = ({ x, y, start, tex, color = G, size = 56 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${pop(f, start)})`, transformOrigin: 'left center', opacity: ease(f, start, 6), background: '#fff', border: `6px solid ${color}`, borderRadius: 26, padding: '6px 28px', whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      <Tex tex={tex} size={size} />
    </div>
  );
};
const Recap: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const arrows: [number, number][] = [[350, 0.25], [820, 0.45], [1310, 0.65]];
  return (
    <>
      <Chip x={100} y={250} start={L(0, 0.1)} tex={T`p-q`} />
      <Chip x={450} y={250} start={L(0, 0.3)} tex={T`p^2-q^2`} />
      <Chip x={900} y={250} start={L(0, 0.5)} tex={T`\div(p-q)`} color={OR} />
      <Chip x={1420} y={250} start={L(0, 0.7)} tex={T`p+q`} color={P} />
      {arrows.map(([ax, t], i) => <Eq key={i} x={ax} y={262} start={L(0, t - 0.05)} tex={T`\to`} size={56} color={MUT} />)}
      <Badge x={100} y={470} start={L(1, 0.1)} bg={G} size={52}>square both sides</Badge>
      <Eq x={620} y={470} start={L(1, 0.3)} tex={T`\to`} size={56} color={MUT} />
      <Badge x={740} y={470} start={L(1, 0.4)} bg={OR} size={52}>test every answer</Badge>
      <XCard x={300} y={620} w={350} start={L(1, 0.6)} tex={T`x=-1`} good={L(1, 0.65)} />
      <XCard x={700} y={620} w={310} start={L(1, 0.8)} tex={T`x=3`} bad={L(1, 0.85)} />
      <Label x={855} y={735} start={L(1, 0.85)} center size={44} color={RED}>fake</Label>
      <SignOff start={at(scene, 2, 0.1)} text="Happy solving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-move': SolMove,
  'sol1-square': SolSquare,
  'sol1-check': SolCheck,
  'sol1-why': SolWhy,
  'sol2-sum': SolSum,
  'sol2-w': SolW,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-sol': SolVariant,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): two ropes with their roots and the dial. No difference, no answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Turn the', <span key="d" style={{ color: RED }}>Dial</span>]}>
    <div style={{ width: 640, display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div>
        <Tex tex={R1} size={60} color={G} />
        <div style={{ height: 40, width: 440, background: G, borderRadius: 20, marginTop: 6 }} />
      </div>
      <div>
        <Tex tex={R2} size={60} color={P} />
        <div style={{ height: 40, width: 350, background: P, borderRadius: 20, marginTop: 6 }} />
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 30, marginTop: 10 }}>
        <svg width={220} height={220} viewBox="0 0 220 220">
          <circle cx={110} cy={110} r={95} fill="#fff" stroke={C.line} strokeWidth={14} />
          <line x1={110} y1={110} x2={110 + 70 * Math.sin(0.9)} y2={110 - 70 * Math.cos(0.9)} stroke={RED} strokeWidth={13} strokeLinecap="round" />
          <circle cx={110} cy={110} r={22} fill={C.ink} />
        </svg>
        <span style={{ fontSize: 84, fontWeight: 900, fontStyle: 'italic' }}>x = ?</span>
      </div>
    </div>
  </ThumbFrame>
);
