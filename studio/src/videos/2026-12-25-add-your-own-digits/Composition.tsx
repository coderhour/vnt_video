import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { type SceneComponent, type Scene, Explainer, at } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Answer, Mark } from '../../lib/ui';

export const SLUG = '2026-12-25-add-your-own-digits';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
const VIO = C.violet;
const GRN = C.primary;
const RED = C.red;
const GOLD = '#f5a70a';
const NEVER = 1e6;
type S = { scene: Scene };
type Pt = [number, number];

// ---------------------------------------------------------------- helpers
const bump = (f: number, s: number, d = 26) => (f < s || f > s + d ? 0 : Math.sin((Math.PI * (f - s)) / d));

const Txt: React.FC<{ p: Pt; t: string; color?: string; size?: number; o?: number; anchor?: 'start' | 'middle' | 'end'; weight?: number }> = ({ p, t, color = C.ink, size = 48, o = 1, anchor = 'middle', weight = 900 }) =>
  o <= 0 ? null : <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={weight} fontSize={size} textAnchor={anchor} dominantBaseline="central">{t}</text>;

const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>{children}</svg>
);

/** TeX line; `center` puts x at the middle. start/out are frames. */
const Eq: React.FC<{ x: number; y: number; tex: string; start: number; out?: number; size?: number; color?: string; center?: boolean }> = ({ x, y, tex, start, out, size = 56, color = C.ink, center }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `${center ? 'translateX(-50%) ' : ''}${s.transform}`, opacity: o }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Card: React.FC<{ x?: number; y: number; w?: number; start: number; out?: number; border?: string; size?: number; children: React.ReactNode }> = ({ x = 100, y, w = 1700, start, out, border, size = 56, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 34px', fontSize: size, fontWeight: 700, lineHeight: 1.35, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', border: border ? `7px solid ${border}` : undefined, transform: s.transform, opacity: o }}>
      {children}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; color: string; out?: number; size?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, start, color, out, size = 44, center, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 10, transform: `${center ? 'translateX(-50%) ' : ''}${s.transform}`, opacity: o }}>
      {children}
    </div>
  );
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
);

const Cross: React.FC<{ x: number; y: number; start: number; s?: number }> = ({ x, y, start, s = 56 }) => {
  const f = useCurrentFrame();
  return (
    <svg width={s} height={s} viewBox="0 0 20 20" style={{ position: 'absolute', left: x, top: y, opacity: ease(f, start, 10) }}><path d="M3 3L17 17M17 3L3 17" stroke={RED} strokeWidth={3.6} strokeLinecap="round" fill="none" /></svg>
  );
};
const Tick: React.FC<{ x: number; y: number; start: number; s?: number }> = ({ x, y, start, s = 56 }) => {
  const f = useCurrentFrame();
  return (
    <svg width={s} height={s} viewBox="0 0 20 20" style={{ position: 'absolute', left: x, top: y, opacity: ease(f, start, 10) }}><path d="M3 11L8 16L17 4" stroke={C.green} strokeWidth={3.6} strokeLinecap="round" strokeLinejoin="round" fill="none" /></svg>
  );
};

/** Number tile (svg). */
const Tile: React.FC<{ cx: number; cy: number; text: string; w?: number; h?: number; fill?: string; size?: number; o?: number; dash?: boolean; stroke?: string; color?: string; sc?: number }> = ({ cx, cy, text, w = 130, h = 90, fill = GRN, size = 60, o = 1, dash, stroke, color = '#fff', sc = 1 }) =>
  o <= 0 ? null : (
    <g opacity={o} transform={`translate(${cx} ${cy}) scale(${sc})`}>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={16} fill={fill} stroke={stroke} strokeWidth={stroke ? 6 : 0} strokeDasharray={dash ? '14 10' : undefined} />
      <Txt p={[0, 3]} t={text} color={color} size={size} />
    </g>
  );

const Arrow: React.FC<{ a: Pt; b: Pt; o?: number; color?: string; w?: number }> = ({ a, b, o = 1, color = C.ink, w = 7 }) => {
  if (o <= 0) return null;
  const ang = (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI;
  return (
    <g opacity={o}>
      <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={color} strokeWidth={w} strokeLinecap="round" />
      <path d="M 0 0 L -26 -14 L -26 14 Z" fill={color} transform={`translate(${b[0]} ${b[1]}) rotate(${ang})`} />
    </g>
  );
};

const Brace: React.FC<{ x1: number; x2: number; y: number; label: string; o?: number; color?: string }> = ({ x1, x2, y, label, o = 1, color = GOLD }) =>
  o <= 0 ? null : (
    <g opacity={o}>
      <path d={`M ${x1} ${y - 18} L ${x1} ${y} L ${x2} ${y} L ${x2} ${y - 18}`} fill="none" stroke={color} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
      <Txt p={[(x1 + x2) / 2, y + 44]} t={label} color={color} size={56} />
    </g>
  );

// ---------------------------------------------------------------- question card + choices
const CHOICES = ['9', '11', '12', '13', '14'];
const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number; green?: number; on?: number; size?: number }> = ({ x, y, start, green, on = NEVER, size = 48 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20 }}>
      {CHOICES.map((v, i) => {
        const hit = green === i && f >= on;
        return (
          <div key={i} style={{ ...fadeUp(f, start(i), 10), background: hit ? C.green : C.card, color: hit ? '#fff' : C.ink, borderRadius: 18, padding: '10px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: hit ? '#fff' : C.muted, fontSize: size * 0.72, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {v}
          </div>
        );
      })}
    </div>
  );
};

const QBody: React.FC<{ m?: Record<string, number> }> = ({ m = {} }) => {
  const H = (k: string, t: React.ReactNode) => <Mark on={m[k] ?? NEVER}>{t}</Mark>;
  return (
    <>
      {H('def', <>Let <i>S</i>(<i>n</i>) be the sum of the digits of <i>n</i>.</>)} How many integers {H('range', 'from 1 to 100')} {H('goal', <>cannot be written as <i>n</i> + <i>S</i>(<i>n</i>)</>)} for any positive integer <i>n</i>?
    </>
  );
};

// ---------------------------------------------------------------- intro / question / asked / try1
export const Intro: React.FC<S> = ({ scene }) => {
  const f = useCurrentFrame();
  const sw = at(scene, 1, 0);
  const o1 = 1 - ease(f, sw - 8, 8);
  const o2 = ease(f, sw, 10);
  const pill = (x: number, t: string) => (
    <div style={{ position: 'absolute', left: x, top: 640, width: 260, textAlign: 'center', background: C.card, border: `6px solid ${C.line}`, borderRadius: 999, padding: '10px 0', fontSize: 64, fontWeight: 900, opacity: o2 }}>{t}</div>
  );
  return (
    <>
      <Svg>
        <Tile cx={560} cy={380} w={240} h={170} fill={VIO} size={110} text="15" o={o1} />
        <Tile cx={560} cy={380} w={240} h={170} fill={VIO} size={150} text="?" o={o2} />
      </Svg>
      <Eq x={760} y={320} tex="15+1+5" start={4} out={sw - 8} size={92} />
      <Eq x={1300} y={320} tex="=21" start={at(scene, 0, 0.55)} out={sw - 8} size={92} color={GRN} />
      <Eq x={760} y={320} tex="+\text{ its digits}=20" start={sw + 4} size={84} />
      {pill(620, 'Yes')}
      {pill(960, 'No')}
    </>
  );
};

export const Question: React.FC<S> = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Card y={135} start={0}><QBody m={{ def: L(0, 0.2), range: L(1, 0.25), goal: L(1, 0.5) }} /></Card>
      <ChoiceRow x={300} y={470} start={() => 0} />
    </>
  );
};

export const Asked: React.FC<S> = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const o0 = 1 - ease(f, L(1, 0) - 6, 8);
  const o1 = ease(f, L(1, 0), 12);
  const cells = [1, 2, 3, 4, 5, 6];
  return (
    <>
      <Svg>
        <g opacity={o0}>
          <Txt p={[560, 220]} t="start" color={VIO} size={52} />
          <Txt p={[1360, 220]} t="landing" color={GRN} size={52} />
          <Tile cx={560} cy={330} w={240} h={150} fill={VIO} size={100} text="15" o={ease(f, L(0, 0.3), 12)} />
          <Arrow a={[690, 330]} b={[1220, 330]} o={ease(f, L(0, 0.55), 12)} />
          <Tile cx={1360} cy={330} w={240} h={150} fill={GRN} size={100} text="21" o={ease(f, L(0, 0.7), 12)} />
        </g>
        <g opacity={o1}>
          {cells.map((v, i) => <Tile key={v} cx={300 + i * 150} cy={340} w={120} h={90} fill="#c9cfdc" size={52} text={String(v)} />)}
          <Txt p={[1230, 340]} t="…" color={C.muted} size={64} />
          <Tile cx={1380} cy={340} w={160} h={90} fill="#c9cfdc" size={52} text="100" />
          <Tile cx={560} cy={560} w={120} h={90} fill="#fff" stroke={RED} dash size={60} text="?" color={RED} o={ease(f, L(1, 0.5), 12)} />
          <Txt p={[650, 560]} t="skipped = no start lands here" color={C.ink} size={48} anchor="start" o={ease(f, L(1, 0.55), 12)} />
        </g>
      </Svg>
      <Eq x={960} y={470} tex="15+1+5=21" start={L(0, 0.75)} out={L(1, 0) - 6} size={64} center />
    </>
  );
};

export const Try1: React.FC<S> = ({ scene }) => (
  <>
    <Card x={100} y={130} w={1150} start={0} size={52}><QBody /></Card>
    <ChoiceRow x={100} y={640} start={() => 0} />
    <Countdown scene={scene} seconds={5} x={1560} y={440} tick={TICK} />
  </>
);

// ---------------------------------------------------------------- sol1: start -> landing columns
const CX = (i: number) => 150 + 180 * i;
const SY = 260;
const LY = 480;

const VCol: React.FC<{ i: number; s: number; l: number; sStart: number; lStart: number; o?: number; sh?: number; lh?: number }> = ({ i, s, l, sStart, lStart, o = 1, sh = 90, lh = 90 }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Tile cx={CX(i)} cy={SY} fill={VIO} text={String(s)} h={sh} o={ease(f, sStart, 10) * o} />
      <Arrow a={[CX(i), SY + 55]} b={[CX(i), LY - 56]} o={ease(f, lStart, 10) * o} />
      <Tile cx={CX(i)} cy={LY} fill={GRN} text={String(l)} h={lh} o={ease(f, lStart + 4, 10) * o} />
    </>
  );
};

export const S1Ones: React.FC<S> = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const lt = (i: number) => (i === 1 ? 0.06 : i === 2 ? 0.26 : i === 9 ? 0.86 : 0.4 + (i - 3) * 0.07);
  const eqs: [string, number, number][] = [['1+1=2', 0.06, 0.26], ['2+2=4', 0.26, 0.86], ['9+9=18', 0.86, 1.1]];
  return (
    <>
      <Svg>
        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => <VCol key={i} i={i} s={i} l={2 * i} sStart={L(0, 0.05 + i * 0.045)} lStart={L(1, lt(i))} />)}
        <Txt p={[150, 340]} t="+ digit" color={C.muted} size={40} o={ease(useCurrentFrame(), L(0, 0.6), 12)} />
        <Txt p={[150, 392]} t="sum" color={C.muted} size={40} o={ease(useCurrentFrame(), L(0, 0.6), 12)} />
      </Svg>
      <Eq x={300} y={620} tex="\text{digit sum of }n=n\text{, so }n+n" start={L(0, 0.65)} out={L(1, 0)} size={56} />
      {eqs.map(([t, a, b], k) => <Eq key={k} x={960} y={680} tex={t} start={L(1, a)} out={L(1, b)} size={76} center color={k === 2 ? C.ink : C.ink} />)}
    </>
  );
};

export const S1Tens: React.FC<S> = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const lStart = (i: number) => (i === 0 ? L(0, 0.4) : i === 1 ? L(0, 0.72) : L(2, 0.12 + (i - 2) * 0.085));
  const o1 = 1 - ease(f, L(2, 0) - 4, 10);
  return (
    <>
      <Svg>
        {Array.from({ length: 10 }, (_, i) => <VCol key={i} i={i} s={10 + i} l={11 + 2 * i} sStart={L(0, 0.02 + i * 0.03)} lStart={lStart(i)} />)}
        <g opacity={o1}>
          <Arrow a={[CX(1) + 20, 178]} b={[CX(2) - 20, 178]} o={ease(f, L(1, 0.15), 10)} color={VIO} />
          <Txt p={[(CX(1) + CX(2)) / 2, 140]} t="start +1" color={VIO} size={44} o={ease(f, L(1, 0.15), 10)} />
          <Arrow a={[CX(1) + 20, 600]} b={[CX(2) - 20, 600]} o={ease(f, L(1, 0.5), 10)} color={GRN} />
          <Txt p={[(CX(1) + CX(2)) / 2, 650]} t="ones digit +1" color={GRN} size={44} o={ease(f, L(1, 0.5), 10)} />
          <Txt p={[(CX(1) + CX(2)) / 2, 720]} t="together: +2" color={C.ink} size={52} o={ease(f, L(1, 0.8), 10)} />
        </g>
      </Svg>
      <Eq x={960} y={640} tex="10+1+0=11" start={L(0, 0.4)} out={L(0, 0.7)} size={72} center />
      <Eq x={960} y={640} tex="11+1+1=13" start={L(0, 0.72)} out={L(1, 0)} size={72} center />
      <Chip x={960} y={650} start={L(2, 0.85)} color={VIO} center size={52}>all odd</Chip>
    </>
  );
};

export const S1Rows: React.FC<S> = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const g = 1 - ease(f, L(3, 0) - 4, 10);
  const stripA = [11, 13, 15, 17, 19, 21];
  const col = (k: number) => [0, 1, 2, 3, 4, 5][k];
  const r0 = 1 - ease(f, L(1, 0) - 4, 10);
  const lh = L(0, 0.72);
  const res = [11, 22, 33, 44];
  return (
    <>
      <Svg>
        <g opacity={g}>
          {stripA.map((v, k) => <Tile key={v} cx={CX(col(k))} cy={620} h={60} size={48} w={130} fill={GRN} text={String(v)} o={ease(f, 2, 10)} />)}
          <Txt p={[CX(0) - 65, 700]} t="landings of 10 to 15" color={GRN} size={44} anchor="start" o={ease(f, 2, 10)} />
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <VCol key={i} i={i} s={20 + i} l={22 + 2 * i + 0} sStart={L(0, 0.05 + i * 0.03)} lStart={i === 0 ? L(0, 0.45) : L(1, 0.02 + i * 0.03)} />
          ))}
          {/* gold rings: landing 11 of the tens row and landing 22 */}
          <rect x={CX(0) - 76} y={620 - 42} width={152} height={84} rx={20} fill="none" stroke={GOLD} strokeWidth={8} opacity={ease(f, lh, 10) * r0} />
          <rect x={CX(0) - 76} y={LY - 56} width={152} height={112} rx={20} fill="none" stroke={GOLD} strokeWidth={8} opacity={ease(f, lh, 10) * r0} />
        </g>
        {/* column of row beginnings */}
        {res.map((v, k) => {
          const y = 150 + k * 150;
          const o = ease(f, L(2, 0.1 + k * 0.12), 10);
          return (
            <g key={v}>
              <Tile cx={1300} cy={y} w={130} h={80} fill={GRN} text={String(v)} o={o} />
              <Txt p={[1400, y]} t={k % 2 === 0 ? 'odd' : 'even'} color={k % 2 === 0 ? VIO : GRN} size={46} anchor="start" o={ease(f, L(2, 0.5 + k * 0.1), 10)} />
              {k < 3 && <Txt p={[1300, y + 75]} t="+11" color={C.ink} size={48} o={ease(f, L(2, 0.2 + k * 0.12), 10)} />}
            </g>
          );
        }).map((e, k) => <g key={k} opacity={ease(f, L(2, 0), 6) * g}>{e}</g>)}
        <Txt p={[1300, 740]} t="⋮" color={C.muted} size={60} o={ease(f, L(2, 0.7), 10) * g} />
      </Svg>
      <Eq x={1200} y={290} tex="20+2+0=22" start={L(0, 0.5)} out={L(1, 0)} size={60} />
      <Chip x={1200} y={410} start={lh} out={L(1, 0)} color={GOLD} size={50}><Tex tex="11\to22:\ +11" size={54} color="#fff" /></Chip>
      <Chip x={1200} y={170} start={L(1, 0.1)} out={L(2, 0)} color={VIO}>start +10</Chip>
      <Chip x={1200} y={290} start={L(1, 0.4)} out={L(2, 0)} color={GRN}>tens digit +1</Chip>
      <Eq x={1200} y={410} tex="10+1=11" start={L(1, 0.7)} out={L(2, 0)} size={64} />
      <Eq x={300} y={250} tex="n=10x+y" start={L(3, 0.1)} size={72} />
      <Eq x={300} y={420} tex="10x+y+x+y=11x+2y" start={L(3, 0.45)} size={80} />
    </>
  );
};

// ---------------------------------------------------------------- the two-lane line
const X = (v: number) => 120 + 16 * v;
const EY = 280;
const OY = 560;
const EVEN: [number, number][] = [[2, 18], [22, 40], [44, 62], [66, 84], [88, 106]];
const ODD: [number, number][] = [[11, 29], [33, 51], [55, 73], [77, 95], [99, 99]];
const EGAP = [20, 42, 64, 86];
const OGAP = [31, 53, 75, 97];
const FRONT = [1, 3, 5, 7, 9];
const ON = -100;

const LaneBar: React.FC<{ f: number; y: number; a: number; b: number; start: number; fill?: string; labels?: boolean; id: string }> = ({ f, y, a, b, start, fill = GRN, labels = true, id }) => {
  const o = ease(f, start, 12);
  if (o <= 0) return null;
  const lone = a === b;
  const x1 = X(a); // row spans first..last landing
  const x2 = lone ? X(a) + 40 : Math.min(X(b), 1720);
  const cut = b > 100 || lone;
  const dots: number[] = [];
  for (let v = a; v <= Math.min(b, 100); v += 2) dots.push(v);
  const gid = `g${id}`;
  return (
    <g opacity={o} transform={`translate(${(1 - o) * -40} 0)`}>
      {cut && (
        <defs><linearGradient id={gid} x1="0" x2="1" y1="0" y2="0"><stop offset="0.45" stopColor={fill} /><stop offset="1" stopColor={fill} stopOpacity={0.05} /></linearGradient></defs>
      )}
      <rect x={x1} y={y - 32} width={x2 - x1} height={64} rx={20} fill={cut ? `url(#${gid})` : fill} />
      {dots.map((v) => <circle key={v} cx={X(v)} cy={y - 32} r={6} fill="#fff" />)}
      {labels && !lone && <Txt p={[x1 + 12, y + 4]} t={String(a)} color="#fff" size={48} anchor="start" />}
      {labels && !lone && !cut && <Txt p={[x2 - 12, y + 4]} t={String(b)} color="#fff" size={48} anchor="end" />}
      {lone && <Txt p={[1712, y - 62]} t={String(a)} color={GRN} size={48} anchor="end" />}
    </g>
  );
};

const GapRing: React.FC<{ f: number; x: number; y: number; v: number; start: number; hot?: number; grey?: boolean; num?: boolean; r?: number }> = ({ f, x, y, v, start, hot = NEVER, grey, num = true, r = 26 }) => {
  const o = ease(f, start, 10);
  if (o <= 0) return null;
  const sc = 1 + 0.45 * bump(f, hot);
  const col = grey ? '#aeb4c2' : RED;
  return (
    <g opacity={o}>
      <circle cx={x} cy={y} r={r * sc} fill="#fff" stroke={col} strokeWidth={r < 20 ? 4 : 6} strokeDasharray={r < 20 ? '6 5' : '9 7'} />
      {num && <Txt p={[x, y + 82]} t={String(v)} color={col} size={48} />}
    </g>
  );
};

type LP = {
  f: number;
  eb?: number[]; ob?: number[]; er?: number[]; or?: number[]; fr?: number[]; frLabel?: number;
  odd?: number; lit?: number; hot?: [number, number, number]; line100?: number; dot100?: number; plus2?: number; ghost?: boolean; greyEven?: boolean;
};
const Lanes: React.FC<LP> = ({ f, eb = [], ob = [], er = [], or = [], fr = [], frLabel = NEVER, odd = NEVER, lit = NEVER, hot = [NEVER, NEVER, NEVER], line100 = 0, dot100 = NEVER, plus2 = NEVER, greyEven }) => {
  const oo = ease(f, odd, 12);
  const litE = ease(f, lit, 10);
  return (
    <g>
      <Txt p={[120, 190]} t="even" color={litE > 0.5 ? GOLD : VIO} size={46} anchor="start" />
      {oo > 0 && <Txt p={[120, 470]} t="odd" color={litE > 0.5 ? GOLD : VIO} size={46} anchor="start" o={oo} />}
      <g opacity={ease(f, line100, 10)}>
        <line x1={1720} y1={210} x2={1720} y2={620} stroke={C.muted} strokeWidth={4} strokeDasharray="10 10" />
        <Txt p={[1720, 180]} t="100" color={C.muted} size={46} />
      </g>
      <line x1={X(0)} y1={EY} x2={1760} y2={EY} stroke={C.line} strokeWidth={4} />
      {oo > 0 && <line x1={X(0)} y1={OY} x2={1760} y2={OY} stroke={C.line} strokeWidth={4} opacity={oo} />}
      {EVEN.map(([a, b], k) => <LaneBar key={`e${k}`} f={f} y={EY} a={a} b={b} start={eb[k] ?? NEVER} id={`e${k}`} />)}
      {ODD.map(([a, b], k) => <LaneBar key={`o${k}`} f={f} y={OY} a={a} b={b} start={ob[k] ?? NEVER} id={`o${k}`} />)}
      {EGAP.map((v, k) => <GapRing key={`ge${v}`} f={f} x={X(v)} y={EY} v={v} start={er[k] ?? NEVER} hot={hot[0]} grey={greyEven} r={22} />)}
      {OGAP.map((v, k) => <GapRing key={`go${v}`} f={f} x={X(v)} y={OY} v={v} start={or[k] ?? NEVER} hot={hot[1]} r={22} />)}
      {FRONT.map((v, k) => <GapRing key={`gf${v}`} f={f} x={X(v)} y={OY} v={v} start={fr[k] ?? NEVER} hot={hot[2]} num={false} r={14} />)}
      {ease(f, frLabel, 10) > 0 && <Txt p={[205, 640]} t="1, 3, 5, 7, 9" color={RED} size={48} o={ease(f, frLabel, 10)} />}
      {dot100 < NEVER && <circle cx={X(100)} cy={EY - 32} r={10 + 16 * bump(f, dot100, 30)} fill={GOLD} opacity={ease(f, dot100, 8)} />}
      {plus2 < NEVER && (
        <g opacity={ease(f, plus2, 10)}>
          <Txt p={[X(30) + 0, EY - 70]} t="+2" color={GOLD} size={56} />
        </g>
      )}
    </g>
  );
};

const Z5 = [ON, ON, ON, ON, ON];
const Z4 = [ON, ON, ON, ON];

export const S1Even: React.FC<S> = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Svg>
        <Lanes
          f={f}
          eb={[L(0, 0.35), L(0, 0.6), L(0, 0.85), L(1, 0.25), L(1, 0.55)]}
          er={[L(2, 0.2), L(2, 0.38), L(2, 0.55), L(2, 0.72)]}
          dot100={L(1, 0.8)}
        />
      </Svg>
      <Eq x={1000} y={400} tex="86+8+6=100" start={L(1, 0.8)} out={L(2, 0)} size={60} />
      <Chip x={1100} y={530} start={L(2, 0.9)} color={RED} size={52}>4 skipped</Chip>
      <Eq x={120} y={740} tex="?+\text{ its digits}=20" start={L(3, 0.1)} size={64} />
      <Cross x={820} y={744} start={L(3, 0.45)} />
      <Chip x={900} y={738} start={L(3, 0.45)} color={RED} size={52}>No</Chip>
    </>
  );
};

export const S1Odd: React.FC<S> = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Svg>
        <Lanes
          f={f}
          eb={Z5}
          er={Z4}
          odd={L(0, 0.05)}
          ob={[L(0, 0.35), L(0, 0.6), L(0, 0.85), L(1, 0.3), L(1, 0.85)]}
          or={[L(3, 0.25), L(3, 0.42), L(3, 0.58), L(3, 0.75)]}
          fr={[L(4, 0.3), L(4, 0.4), L(4, 0.5), L(4, 0.6), L(4, 0.7)]}
          frLabel={L(4, 0.8)}
        />
      </Svg>
      <Chip x={820} y={398} start={L(2, 0.35)} color={VIO} size={44}><Tex tex="\text{start}\ge100\to\text{landing}>100" size={48} color="#fff" /></Chip>
      <Chip x={1100} y={720} start={L(3, 0.9)} color={RED} size={52}>4 more</Chip>
    </>
  );
};

export const S1Total: React.FC<S> = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const end = L(1, 0.85);
  return (
    <>
      <Svg>
        <Lanes f={f} eb={Z5} er={Z4} odd={ON} ob={Z5} or={Z4} fr={Z5} frLabel={ON} hot={[L(0, 0.3), L(0, 0.55), L(0, 0.8)]} />
      </Svg>
      <Chip x={120} y={720} start={L(0, 0.25)} out={L(1, 0) - 4} color={RED} size={50}>4 even gaps</Chip>
      <Chip x={500} y={720} start={L(0, 0.5)} out={L(1, 0) - 4} color={RED} size={50}>4 odd gaps</Chip>
      <Chip x={850} y={720} start={L(0, 0.75)} out={L(1, 0) - 4} color={RED} size={50}>5 small odds</Chip>
      <Eq x={200} y={720} tex="4+4+5\phantom{{}=13}" start={L(1, 0.05)} size={84} color={C.green} />
      <Eq x={200} y={720} tex="\phantom{4+4+5}{}=13" start={L(1, 0.5)} size={84} color={C.green} />
      <Answer x={1490} y={745} value="13" start={end} chime={CHIME} />
      <ChoiceRow x={640} y={98} start={() => L(1, 0.3)} green={3} on={L(1, 0.8)} size={44} />
    </>
  );
};

// ---------------------------------------------------------------- sol2
export const S2Plan: React.FC<S> = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const row = (y: number, s: number, tex: string, cnt: string | null, ok: boolean | null, extra?: string) => (
    <>
      <Eq x={100} y={y} tex={tex} start={s} size={60} />
      {ok !== null && (ok ? <Tick x={940} y={y + 6} start={s + 14} /> : <Cross x={940} y={y + 6} start={s + 14} />)}
      {cnt && <Eq x={1620} y={y - 4} tex={cnt} start={s + 22} size={72} color={GRN} />}
      {extra && <Eq x={1020} y={y + 8} tex={extra} start={s + 16} size={52} color={C.muted} />}
    </>
  );
  return (
    <>
      <Eq x={960} y={110} tex="100-\text{hits}=\text{skipped}" start={L(0, 0.4)} size={68} center />
      <Eq x={100} y={240} tex="\text{landing}\le100\,?" start={L(1, 0.3)} size={56} color={VIO} />
      <Eq x={1620} y={240} tex="\text{starts}" start={L(1, 0.5)} size={56} color={VIO} />
      {row(340, L(2, 0.35), '1\\text{ to }79', '79', true, '\\text{highest: }79\\to95')}
      {row(460, L(3, 0.1), '80\\to88,\\ 86\\to100', '7', true)}
      {row(550, L(4, 0.1), '90\\to99', '1', true)}
      {row(640, L(4, 0.5), '91\\to101', null, false)}
      {row(730, L(5, 0.2), '92,93,\\ldots\\text{ and }100\\text{ up}', null, false)}
    </>
  );
};

export const S2Repeat: React.FC<S> = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const tOut = L(2, 0) - 6;
  const o1 = ease(f, L(1, 0.1), 12) * (1 - ease(f, tOut, 8));
  const zoomIn = ease(f, L(3, 0.05), 12);
  const lanesO = (1 - zoomIn) * ease(f, L(2, 0.0), 10);
  // zoom (line 3): 32 px per unit
  const Z = (v: number) => 126 + 32 * v;
  return (
    <>
      <Eq x={960} y={140} tex="79+7+1=87\text{ starts}" start={L(0, 0.35)} size={76} center out={L(2, 0)} />
      <Svg>
        <g opacity={o1}>
          <Tile cx={700} cy={470} w={190} h={120} fill={VIO} size={90} text="?" />
          <Tile cx={1220} cy={470} w={190} h={120} fill={VIO} size={90} text="?" />
          <Arrow a={[740, 540]} b={[900, 650]} />
          <Arrow a={[1180, 540]} b={[1020, 650]} />
          <Tile cx={960} cy={700} w={190} h={120} fill={GRN} size={90} text="?" />
        </g>
        <g opacity={lanesO}>
          <Lanes f={f} eb={Z5} odd={ON} ob={Z5} lit={L(2, 0.55)} plus2={L(2, 0.2)} />
        </g>
        <g opacity={zoomIn}>
          <Txt p={[126, 190]} t="even rows" color={VIO} size={46} anchor="start" />
          <rect x={Z(2)} y={EY - 32} width={Z(18) - Z(2)} height={64} rx={20} fill={GRN} />
          <Txt p={[Z(2) + 12, EY + 4]} t="2" color="#fff" size={48} anchor="start" />
          <Txt p={[Z(18) - 12, EY + 4]} t="18" color="#fff" size={48} anchor="end" />
          <rect x={Z(22)} y={EY - 32} width={Z(40) - Z(22)} height={64} rx={20} fill={GRN} />
          <Txt p={[Z(22) + 12, EY + 4]} t="22" color="#fff" size={48} anchor="start" />
          <Txt p={[Z(40) - 12, EY + 4]} t="40" color="#fff" size={48} anchor="end" />
          <Brace x1={Z(2)} x2={Z(22)} y={EY + 70} label="+20" o={ease(f, L(3, 0.2), 10)} />
          <rect x={Z(11)} y={OY + 20 - 32} width={Z(29) - Z(11)} height={64} rx={20} fill={GRN} opacity={ease(f, L(3, 0.55), 10)} />
          <Txt p={[Z(11) + 12, OY + 24]} t="11" color="#fff" size={48} anchor="start" o={ease(f, L(3, 0.55), 10)} />
          <Txt p={[Z(29) - 12, OY + 24]} t="29" color="#fff" size={48} anchor="end" o={ease(f, L(3, 0.55), 10)} />
          <Brace x1={Z(11)} x2={Z(29)} y={OY + 90} label="+18" o={ease(f, L(3, 0.65), 10)} />
        </g>
      </Svg>
      <Card x={1450} y={190} w={420} start={L(3, 0.3)} size={44}>next row:<br /><b style={{ color: GOLD }}>at least +20</b></Card>
      <Card x={1450} y={400} w={420} start={L(3, 0.7)} size={44}>climb inside a row:<br /><b style={{ color: GOLD }}>at most 18</b></Card>
    </>
  );
};

export const S2Total: React.FC<S> = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const end = L(1, 0.85);
  return (
    <>
      <Eq x={960} y={150} tex="87\text{ starts}\to87\text{ different landings}" start={L(0, 0.3)} size={68} center out={L(1, 0) - 4} />
      <Eq x={960} y={330} tex="100-87=13" start={L(1, 0.2)} size={110} center color={C.green} />
      <Tick x={1460} y={340} start={L(1, 0.5)} s={90} />
      <Chime start={end} />
      <ChoiceRow x={640} y={98} start={() => L(1, 0.3)} green={3} on={L(1, 0.85)} size={44} />
      <Card x={310} y={560} w={1300} start={L(2, 0.5)} border={GRN} size={52}>Hits easier to count? <b>Subtract.</b> Check for repeats.</Card>
    </>
  );
};

// ---------------------------------------------------------------- traps
const TrapCard: React.FC<{ y: number; start: number; letter: string; tex: string; ok?: number }> = ({ y, start, letter, tex }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: 90, top: y, width: 760, boxSizing: 'border-box', background: C.card, border: `7px solid ${RED}`, borderRadius: 26, padding: '12px 28px', display: 'flex', alignItems: 'center', gap: 22, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...s }}>
      <div style={{ width: 64, height: 64, borderRadius: '50%', background: RED, color: '#fff', fontSize: 44, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{letter}</div>
      <Tex tex={tex} size={64} />
    </div>
  );
};

export const Traps: React.FC<S> = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const vis = (i: number) => ease(f, L(i, 0), 8) * (1 - ease(f, L(i + 1, 0) - 2, 8));
  const col = (i: number) => 1030 + 110 * i;
  // line 0: A
  const skipRow = (vals: number[], y: number, start: number, grey?: boolean) =>
    vals.map((v, k) => <Tile key={v} cx={1090 + k * 112} cy={y} w={96} h={80} size={48} fill="#fff" stroke={grey ? '#aeb4c2' : RED} dash text={String(v)} color={grey ? '#aeb4c2' : RED} o={ease(f, start + k * 6, 10)} />);
  const sorted = [1, 3, 5, 7, 9, 20, 31, 42, 53, 64, 75];
  const green4 = ease(f, L(4, 0.4), 12);
  const ok4 = ease(f, L(4, 0.55), 12);
  return (
    <>
      <TrapCard y={130} start={L(0, 0.1)} letter="A" tex="5+4=9" />
      <TrapCard y={290} start={L(1, 0.1)} letter="B" tex="13-2=11" />
      <TrapCard y={450} start={L(2, 0.1)} letter="C" tex="13-1=12" />
      <TrapCard y={610} start={L(3, 0.1)} letter="E" tex="13+1=14" />
      <Svg>
        {/* A */}
        <g opacity={vis(0)}>
          <Txt p={[1042, 150]} t="odd skipped" color={VIO} size={44} anchor="start" />
          {skipRow(FRONT, 230, L(0, 0.15))}
          {skipRow(OGAP, 340, L(0, 0.3))}
          <Txt p={[1042, 440]} t="even skipped (left out)" color={C.muted} size={44} anchor="start" />
          {skipRow(EGAP, 520, L(0, 0.6), true)}
        </g>
        {/* B */}
        <g opacity={vis(1)}>
          {sorted.slice(0, 6).map((v, k) => <Tile key={v} cx={1090 + k * 112} cy={230} w={96} h={80} size={48} fill="#fff" stroke={RED} dash text={String(v)} color={RED} o={ease(f, L(1, 0.1 + k * 0.04), 10)} />)}
          {sorted.slice(6).map((v, k) => <Tile key={v} cx={1090 + k * 112} cy={340} w={96} h={80} size={48} fill="#fff" stroke={RED} dash text={String(v)} color={RED} o={ease(f, L(1, 0.3 + k * 0.04), 10)} />)}
          <line x1={1090 + 5 * 112 - 56 + 0} y1={300} x2={1090 + 5 * 112 - 56} y2={560} stroke={C.ink} strokeWidth={6} strokeDasharray="12 10" opacity={ease(f, L(1, 0.5), 10)} />
          <Txt p={[1090 + 5 * 112 - 56, 600]} t="list stops at 80" color={C.ink} size={44} o={ease(f, L(1, 0.5), 10)} />
          <Tile cx={1090 + 5 * 112 + 70} cy={340} w={96} h={80} size={48} fill="#fff" stroke="#aeb4c2" dash text="86" color="#aeb4c2" o={ease(f, L(1, 0.7), 10)} />
          <Tile cx={1090 + 5 * 112 + 70} cy={440} w={96} h={80} size={48} fill="#fff" stroke="#aeb4c2" dash text="97" color="#aeb4c2" o={ease(f, L(1, 0.8), 10)} />
        </g>
        {/* C */}
        <g opacity={vis(2)}>
          <Tile cx={1180} cy={360} w={140} h={100} size={64} fill={GRN} text="95" o={ease(f, L(2, 0.25), 10)} />
          <Tile cx={1420} cy={360} w={140} h={100} size={64} fill="#fff" stroke={RED} dash text="97" color={RED} o={ease(f, L(2, 0.5), 10)} />
          <Tile cx={1660} cy={360} w={140} h={100} size={64} fill={GRN} text="99" o={ease(f, L(2, 0.25), 10)} />
          <Txt p={[1420, 470]} t="between rows" color={C.muted} size={44} o={ease(f, L(2, 0.6), 10)} />
        </g>
        {/* E and the answer */}
        <g opacity={ease(f, L(3, 0), 8)}>
          <Tile cx={1420} cy={340} w={220} h={130} size={green4 > 0.5 ? 84 : 64} fill={green4 > 0.5 ? GRN : '#fff'} stroke={green4 > 0.5 ? undefined : RED} dash={green4 <= 0.5} text={green4 > 0.5 ? '100' : '100 ?'} color={green4 > 0.5 ? '#fff' : RED} o={ease(f, L(3, 0.35), 10)} />
          {green4 > 0.5 && <Txt p={[1420, 470]} t="gets hit" color={GRN} size={48} />}
        </g>
      </Svg>
      <Tick x={1550} y={290} start={L(4, 0.55)} s={80} />
      <Eq x={1090} y={560} tex="86+8+6=100" start={L(4, 0.1)} size={68} />
    </>
  );
};

// ---------------------------------------------------------------- variant
export const Variant: React.FC<S> = ({ scene }) => (
  <Card x={160} y={260} w={1600} start={at(scene, 0, 0.4)} size={62}>
    What is the smallest number greater than 100 that cannot be written as <i>n</i> + <i>S</i>(<i>n</i>)?
  </Card>
);

export const Try2: React.FC<S> = ({ scene }) => (
  <>
    <Card x={100} y={150} w={1150} start={0} size={56}>What is the smallest number greater than 100 that cannot be written as <span style={{ whiteSpace: 'nowrap' }}><i>n</i> + <i>S</i>(<i>n</i>)?</span></Card>
    <Countdown scene={scene} seconds={5} x={1560} y={480} tick={TICK} />
  </>
);

const VX = (v: number) => 150 + 52 * (v - 87);
const VEY = 280;
const VOY = 520;
export const VariantSol: React.FC<S> = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const odds = [99, 101, 103, 105, 107, 109, 111, 113, 115, 117];
  const evens = [88, 90, 92, 94, 96, 98, 100, 102, 104, 106];
  const end = L(4, 0.85);
  const solid = ease(f, L(4, 0.2), 10);
  return (
    <>
      <Svg>
        <Txt p={[150, 190]} t="even" color={VIO} size={46} anchor="start" />
        <Txt p={[150, 430]} t="odd" color={VIO} size={46} anchor="start" />
        {odds.map((v, k) => <Tile key={v} cx={VX(v)} cy={VOY} w={100} h={80} size={48} fill={v <= 100 ? '#d8dce6' : GRN} color={v <= 100 ? C.ink : '#fff'} text={String(v)} o={ease(f, L(0, 0.2 + k * 0.065), 10)} />)}
        {evens.map((v, k) => <Tile key={v} cx={VX(v)} cy={VEY} w={100} h={80} size={48} fill={v <= 100 ? '#d8dce6' : GRN} color={v <= 100 ? C.ink : '#fff'} text={String(v)} o={ease(f, L(1, 0.1 + k * 0.07), 10)} />)}
        <Tile cx={VX(108)} cy={VEY} w={100} h={80} size={48} fill="#fff" stroke={RED} dash color={RED} text={solid > 0.5 ? '108' : ''} o={ease(f, L(2, 0.1), 10)} />
        <Txt p={[VX(108), 355]} t="108?" color={RED} size={48} o={ease(f, L(2, 0.15), 10) * (1 - solid)} />
      </Svg>
      <Eq x={150} y={610} tex="100\to101,\ 101\to103,\ \ldots,\ 109\to119" start={L(2, 0.5)} size={52} />
      <Chip x={1255} y={606} start={L(2, 0.85)} color={VIO} size={46}>all odd</Chip>
      <Eq x={150} y={720} tex="110\text{ and up}\to\text{more than }110" start={L(3, 0.5)} size={52} />
      <Answer x={1640} y={730} value="108" start={end} chime={CHIME} />
    </>
  );
};

// ---------------------------------------------------------------- recap
export const Recap: React.FC<S> = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const o = 1 - ease(f, L(2, 0.05), 8);
  const R = (v: number) => 220 + 24 * v;
  const rows: [string, number, number, number][] = [['0_', 2, 18, 250], ['1_', 11, 29, 400], ['2_', 22, 40, 550]];
  return (
    <>
      <Svg>
        <g opacity={o}>
          {rows.map(([lab, a, b, y], k) => {
            const so = ease(f, L(0, 0.35 + k * 0.2), 12);
            return (
              <g key={lab} opacity={so}>
                <Txt p={[170, y]} t={lab} color={VIO} size={56} anchor="end" />
                <rect x={R(a)} y={y - 32} width={R(b) - R(a)} height={64} rx={20} fill={GRN} />
                <Txt p={[R(a) + 12, y + 4]} t={String(a)} color="#fff" size={48} anchor="start" o={ease(f, L(1, 0.15), 10)} />
                <Txt p={[R(b) - 12, y + 4]} t={String(b)} color="#fff" size={48} anchor="end" o={ease(f, L(1, 0.15), 10)} />
              </g>
            );
          })}
          <GapRing f={f} x={R(20)} y={250} v={20} start={L(1, 0.5)} hot={L(1, 0.55)} />
          <GapRing f={f} x={R(31)} y={400} v={31} start={L(1, 0.65)} hot={L(1, 0.7)} />
        </g>
      </Svg>
      <Chip x={960} y={110} start={L(0, 0.1)} out={L(2, 0)} color={VIO} size={52} center>group by tens digit</Chip>
      <SignOff start={L(2, 0.1)} text="You have got this!" />
    </>
  );
};

// ---------------------------------------------------------------- composition
const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-ones': S1Ones,
  'sol1-tens': S1Tens,
  'sol1-rows': S1Rows,
  'sol1-even': S1Even,
  'sol1-odd': S1Odd,
  'sol1-total': S1Total,
  'sol2-plan': S2Plan,
  'sol2-repeat': S2Repeat,
  'sol2-total': S2Total,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: import('../../lib/Explainer').Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

/** Thumb: hook "Who Gets Skipped?" (Skipped? in red), two identical dashed tiles 20 and 21 fed by one "n + its digits" tile. No marks, no choices. */
export const Thumb: React.FC = () => {
  const tile = (x: number, t: string) => (
    <g key={t}>
      <rect x={x - 115} y={250} width={230} height={230} rx={32} fill="#fff" stroke={VIO} strokeWidth={10} strokeDasharray="22 14" />
      <text x={x} y={372} fill={C.ink} fontFamily={NUNITO} fontWeight={900} fontSize={136} textAnchor="middle" dominantBaseline="central">{t}</text>
    </g>
  );
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Who', 'Gets', <span key="s" style={{ color: RED }}>Skipped?</span>]}>
      <svg width={660} height={560} viewBox="0 0 660 560">
        <rect x={110} y={20} width={440} height={100} rx={28} fill={VIO} />
        <text x={330} y={72} fill="#fff" fontFamily={NUNITO} fontWeight={900} fontSize={52} textAnchor="middle" dominantBaseline="central">n + its digits</text>
        <Arrow a={[250, 128]} b={[190, 238]} w={10} />
        <Arrow a={[410, 128]} b={[470, 238]} w={10} />
        {tile(190, '20')}
        {tile(470, '21')}
      </svg>
    </ThumbFrame>
  );
};
