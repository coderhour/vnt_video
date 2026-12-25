import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, type Scene, type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-25-rotate-digits-by-seven';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`);
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const INK = C.ink, RED = C.red, OK = C.green, GRN = C.primary, VIO = C.violet, AMB = C.amber, MUT = C.muted;
const MID = AMB; // digit b
const NEVER = 1e9;
const L = at;
const endOf = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 8;
const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));
const col = (c: string, s: string) => `{\\color{${c}}${s}}`;
const pa = col(VIO, 'a'), pb = col(MID, 'b'), pc = col(GRN, 'c');
const prog = (f: number, a: number, b: number) => Math.min(1, Math.max(0, (f - a) / (b - a)));

// ---------------------------------------------------------------- primitives
/** Full-stage layer visible between frames a and b. */
const V: React.FC<{ a?: number; b?: number; children: React.ReactNode }> = ({ a = -99, b, children }) => {
  const f = useCurrentFrame();
  const o = win(f, a, b);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: o, transform: `translateY(${(1 - o) * 10}px)` }}>{children}</div>;
};
/** Text; with `center`, x is the centre of a w-wide slot. */
const P: React.FC<{ x: number; y: number; size?: number; color?: string; w?: number; center?: boolean; weight?: number; children: React.ReactNode }> = ({ x, y, size = 56, color = INK, w, center, weight = 800, children }) => (
  <div style={{ position: 'absolute', left: center && w ? x - w / 2 : x, top: y, width: w, textAlign: center ? 'center' : 'left', fontSize: size, fontWeight: weight, color, whiteSpace: 'nowrap', lineHeight: 1.2 }}>{children}</div>
);
const Bx: React.FC<{ x: number; y: number; w?: number; h?: number; color?: string; size?: number; dash?: boolean; bg?: string; fg?: string; children?: React.ReactNode }> = ({ x, y, w, h, color = C.line, size = 50, dash, bg = '#fff', fg = INK, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: bg, color: fg, border: `6px ${dash ? 'dashed' : 'solid'} ${color}`, borderRadius: 26, padding: '10px 28px', fontSize: size, fontWeight: 800, lineHeight: 1.25, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>{children}</div>
);
const Hl: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 18);
  return <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 4px', fontWeight: 900 }}>{children}</span>;
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
);
const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = Math.min(1.1, ease(f, start, 12) * 1.1);
  return <div style={{ position: 'absolute', left: x - 150, top: y - 100, width: 300, height: 200, borderRadius: 56, background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 80, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>{value}</div>;
};
const Line: React.FC<{ x: number; y: number; w: number; color?: string; start: number; h?: number }> = ({ x, y, w, color = INK, start, h = 6 }) => {
  const f = useCurrentFrame();
  const k = ease(f, start, 12);
  if (k <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * k, height: h, background: color, borderRadius: 3 }} />;
};
const Tk: React.FC<{ x: number; y: number; start: number; size?: number; children?: React.ReactNode; color?: string }> = ({ x, y, start, size = 60, children = '✓', color = OK }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 8);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, fontSize: size, fontWeight: 900, color, opacity: o, transform: `scale(${0.7 + 0.3 * o})`, whiteSpace: 'nowrap', lineHeight: 1.1 }}>{children}</div>;
};

/** Row of items in a flex line; each item fades in at its own start (layout stays put). */
const Seq: React.FC<{ x: number; y: number; gap?: number; children: React.ReactNode }> = ({ x, y, gap = 20, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap, whiteSpace: 'nowrap' }}>{children}</div>
);
const It: React.FC<{ tex: string; size?: number; color?: string; box?: string; cap?: string; capColor?: string; start?: number; end?: number; w?: number; strike?: number }> = ({
  tex, size = 58, color, box, cap, capColor = OK, start = -99, end, w, strike,
}) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  const k = strike === undefined ? 0 : ease(f, strike, 12);
  return (
    <div style={{ position: 'relative', minWidth: w, opacity: o, ...(box ? { border: `6px solid ${box}`, borderRadius: 20, padding: '2px 18px', background: '#fff' } : {}) }}>
      <span style={{ position: 'relative', display: 'inline-block' }}>
        <Tex tex={tex} size={size} color={color} />
        {k > 0 && <span style={{ position: 'absolute', left: -6, top: '52%', width: `calc(${k * 100}% + 12px)`, height: 7, background: RED, borderRadius: 4 }} />}
      </span>
      {cap && <div style={{ position: 'absolute', left: -20, right: -20, top: '100%', textAlign: 'center', fontSize: 44, fontWeight: 900, color: capColor, marginTop: -4 }}>{cap}</div>}
    </div>
  );
};

// ---------------------------------------------------------------- digit tiles
const Tile: React.FC<{ x: number; y: number; d: string; c?: string; s?: number; op?: number; hl?: string }> = ({ x, y, d, c, s = 130, op = 1, hl }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: s, height: s, boxSizing: 'border-box', background: '#fff', borderRadius: s * 0.18, border: `6px solid ${hl ?? c ?? C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: s * 0.66, fontWeight: 900, color: c ?? INK, opacity: op, boxShadow: '0 6px 18px rgba(30,40,80,0.10)' }}>{d}</div>
);
type D3 = [string, string, string];
type C3 = [string?, string?, string?];
/** Three tiles; k = 0..1: the front tile lifts, arcs over the other two and lands at the back while they slide one slot left. */
const Tiles: React.FC<{ x: number; y: number; d: D3; c?: C3; k?: number; hl?: C3; op?: number; s?: number }> = ({ x, y, d, c = [], k = 0, hl = [], op = 1, s = 130 }) => {
  const p = s * 1.12;
  const lift = Math.sin(Math.PI * k) * s * 0.7;
  return (
    <>
      <Tile x={x + p * (1 - k)} y={y} d={d[1]} c={c[1]} hl={hl[1]} op={op} s={s} />
      <Tile x={x + p * (2 - k)} y={y} d={d[2]} c={c[2]} hl={hl[2]} op={op} s={s} />
      <Tile x={x + 2 * p * k} y={y - lift} d={d[0]} c={c[0]} hl={hl[0]} op={op} s={s} />
    </>
  );
};
const rot = <T,>(a: [T, T, T], n: number): [T, T, T] => {
  let r = a;
  for (let i = 0; i < n % 3; i++) r = [r[1], r[2], r[0]];
  return r;
};
/** A row that spins once at each frame in `starts` (digits and colours travel with their tile). Fades in at `show`. */
const SpinRow: React.FC<{ x: number; y: number; d: D3; c?: [string, string, string]; starts?: number[]; show?: number; hide?: number; s?: number; hl?: C3; dim?: number; dur?: number }> = ({
  x, y, d, c, starts = [], show = -99, hide, s = 130, hl, dim = 1, dur = 34,
}) => {
  const f = useCurrentFrame();
  let n = 0, k = 0;
  for (const st of starts) {
    if (f >= st + dur) n++;
    else if (f > st) k = ease(f, st, dur);
  }
  const o = win(f, show, hide) * dim;
  if (o <= 0) return null;
  return <Tiles x={x} y={y} d={rot(d, n)} c={c ? rot(c, n) : undefined} k={k} op={o} s={s} hl={hl} />;
};
const TT: D3 = ['a', 'b', 'c'];
const TC: [string, string, string] = [VIO, AMB, GRN];
const dy = (row: number) => 205 + 170 * row; // tile top of stack row 0..2 (centres 270, 440, 610)
const SX = 200;

// ---------------------------------------------------------------- small pieces
const Cp: React.FC<{ x: number; y: number; w?: number; size?: number; color?: string; start?: number; end?: number; children: React.ReactNode }> = ({ x, y, w = 700, size = 46, color = OK, start = -99, end, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x - w / 2, top: y, width: w, textAlign: 'center', fontSize: size, fontWeight: 900, color, opacity: o, whiteSpace: 'nowrap', lineHeight: 1.2 }}>{children}</div>;
};
const Chip: React.FC<{ x: number; y: number; d: string; start?: number; strike?: number; on?: boolean; s?: number; color?: string }> = ({ x, y, d, start = -99, strike, on, s = 90, color }) => {
  const f = useCurrentFrame();
  const o = win(f, start);
  if (o <= 0) return null;
  const k = strike === undefined ? 0 : ease(f, strike, 12);
  return (
    <div style={{ position: 'absolute', left: x - s / 2, top: y, width: s, height: s, boxSizing: 'border-box', borderRadius: s * 0.2, background: on ? C.primarySoft : '#fff', border: `5px solid ${k > 0.5 ? RED : on ? GRN : color ?? C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: s * 0.62, fontWeight: 900, color: k > 0.5 ? MUT : INK, opacity: o }}>
      {d}
      {k > 0 && <span style={{ position: 'absolute', left: -6, top: '50%', width: `calc(${k * 100}% + 12px)`, height: 7, background: RED, borderRadius: 4, transform: 'rotate(-12deg)' }} />}
    </div>
  );
};
/** A digit slot (letter tile) with candidate chips under it. */
const Slot: React.FC<{ cx: number; y: number; letter: string; color: string; digits: string[]; start: number; chipStart?: number; strike?: Record<string, number>; on?: string[]; chip?: number; blank?: boolean }> = ({ cx, y, letter, color, digits, start, chipStart, strike = {}, on = [], chip = 90, blank }) => {
  const g = 14, w = digits.length * chip + (digits.length - 1) * g;
  return (
    <>
      <V a={start}>
        {blank ? <Bx x={cx - 55} y={y} w={110} h={110} dash color={RED} size={60} fg={RED}>?</Bx> : <Tile x={cx - 55} y={y} d={letter} c={color} s={110} />}
      </V>
      {digits.map((d, i) => (
        <Chip key={d} x={cx - w / 2 + chip / 2 + i * (chip + g)} y={y + 140} d={d} start={chipStart ?? start} strike={strike[d]} on={on.includes(d)} s={chip} />
      ))}
    </>
  );
};
const DigitLine: React.FC<{ x: number; y: number; lit: number[]; start: number; litAt: number }> = ({ x, y, lit, start, litAt }) => {
  const f = useCurrentFrame();
  return (
    <V a={start}>
      {Array.from({ length: 10 }, (_, i) => {
        const on = lit.includes(i) && f >= litAt;
        return (
          <div key={i} style={{ position: 'absolute', left: x + i * 130 - 38, top: y, width: 76, height: 76, boxSizing: 'border-box', borderRadius: 38, background: on ? GRN : '#fff', color: on ? '#fff' : INK, border: `5px solid ${on ? GRN : C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, opacity: on ? 1 : 0.55, transform: `scale(${on ? 1 + 0.12 * Math.sin(prog(f, litAt, litAt + 30) * Math.PI) : 1})` }}>{i}</div>
        );
      })}
    </V>
  );
};
const Va: React.FC<{ c?: string }> = ({ c = VIO }) => <span style={{ color: c }}>a</span>;
/** The docked rule row (same place in sol1-rule, sol1-divide and variant-answer). */
const RULE_Y = 150;
const RuleRow: React.FC<{ scene: Scene; start?: number; caps?: boolean; capSpin?: number; capNum?: number; capGroup?: number; capEnd?: number }> = ({ scene, start = -99, capSpin = NEVER, capNum = NEVER, capGroup = NEVER, capEnd }) => (
  <V a={start}>
    <P x={240} y={RULE_Y} w={230} size={76} center>spin</P>
    <P x={500} y={RULE_Y} w={70} size={76} center>=</P>
    <P x={700} y={RULE_Y} w={250} size={76} center>10 ×</P>
    <P x={930} y={RULE_Y} w={290} size={76} center>number</P>
    <P x={1240} y={RULE_Y} w={340} size={76} center>− 999<Va /></P>
    <Cp x={240} y={RULE_Y + 100} w={300} start={capSpin} end={capEnd}>÷ 7 ✓</Cp>
    <Cp x={930} y={RULE_Y + 100} w={300} start={capNum} end={capGroup}>÷ 7 ✓</Cp>
    <V a={capGroup}><div style={{ position: 'absolute', left: 600, top: RULE_Y - 10, width: 500, height: 110, boxSizing: 'border-box', border: `6px solid ${OK}`, borderRadius: 24 }} /><Cp x={850} y={RULE_Y + 100} w={500} start={capGroup}>÷ 7 ✓</Cp></V>
  </V>
);

// ---------------------------------------------------------------- question text
const QText: React.FC<{ scene?: Scene; hl?: boolean; x: number; y: number; w: number; size: number }> = ({ scene, hl = true, x, y, w, size }) => {
  const h = (i: number, t: number) => (hl && scene ? L(scene, i, t) : NEVER);
  const T = (tex: string) => <Tex tex={tex} size={size} />;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 36px', fontSize: size, fontWeight: 700, lineHeight: 1.45, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      How many <Hl on={h(0, 0.4)}>three-digit numbers</Hl> {T('\\overline{abc}')} have <Hl on={h(2, 0.35)}>all three</Hl> of {T('100a+10b+c')}, {T('100b+10c+a')} and {T('100c+10a+b')} <Hl on={h(2, 0.6)}>divisible by 7</Hl>? (Here b or c may be 0, and a rotation that starts with 0 is just read as a smaller number, so 070 means 70.)
    </div>
  );
};
const CH = ['1', '2', '3', '4', '8'];
const Pills: React.FC<{ x: number; y: number; w: number; gap: number; size: number; pulse?: (i: number) => number; green?: number; greenT?: number }> = ({ x, y, w, gap, size, pulse, green, greenT = NEVER }) => {
  const f = useCurrentFrame();
  const g = ease(f, greenT, 10);
  return (
    <>
      {CH.map((c, i) => {
        const isG = green === i && g > 0;
        const pl = pulse ? Math.sin(prog(f, pulse(i), pulse(i) + 24) * Math.PI) : 0;
        return (
          <div key={i} style={{ position: 'absolute', left: x + i * (w + gap), top: y, width: w, height: size * 1.7, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14, background: isG ? OK : '#fff', color: isG ? '#fff' : INK, border: `4px solid ${isG ? OK : pl > 0.05 ? VIO : C.line}`, borderRadius: 22, fontWeight: 900, transform: `scale(${1 + 0.1 * pl})`, boxShadow: '0 4px 14px rgba(30,40,80,0.09)' }}>
            <span style={{ color: isG ? '#fff' : MUT, fontSize: size * 0.8 }}>{'ABCDE'[i]}</span>
            <span style={{ fontSize: size }}>{c}</span>
          </div>
        );
      })}
    </>
  );
};

// ================================================================ intro
export const Intro: SceneComponent = ({ scene }) => (
  <>
    <P x={960} y={130} w={1500} size={68} center>128 three-digit multiples of 7</P>
    <SpinRow x={695} y={290} d={['7', '1', '4']} s={170} starts={[L(scene, 1, 0.12)]} dur={36} />
    <V a={L(scene, 1, 0.5)}>
      <Bx x={500} y={620} w={420} h={110} size={60} color={GRN}>Most?</Bx>
      <Bx x={1000} y={620} w={480} h={110} size={60} color={VIO}>Just a few?</Bx>
    </V>
  </>
);

// ================================================================ question
export const Question: SceneComponent = ({ scene }) => {
  const t2 = L(scene, 2, 0);
  return (
    <>
      <QText scene={scene} x={160} y={110} w={1600} size={46} />
      <Pills x={240} y={445} w={270} gap={30} size={50} pulse={(i) => L(scene, 3, 0.12 + 0.16 * i)} />
      <V a={L(scene, 0, 0.45)}>
        <Tiles x={240} y={565} d={TT} c={TC} s={76} />
      </V>
      <SpinRow x={240} y={650} d={TT} c={TC} s={76} starts={[L(scene, 1, 0.45)]} show={L(scene, 1, 0.3)} />
      <SpinRow x={240} y={735} d={['b', 'c', 'a']} c={[AMB, GRN, VIO]} s={76} starts={[L(scene, 1, 0.8)]} show={L(scene, 1, 0.65)} />
      <V a={t2}>
        <P x={540} y={580} size={46} color={GRN}>÷ 7 ?</P>
        <P x={540} y={665} size={46} color={GRN}>÷ 7 ?</P>
        <P x={540} y={750} size={46} color={GRN}>÷ 7 ?</P>
      </V>
    </>
  );
};

// ================================================================ asked
export const Asked: SceneComponent = ({ scene }) => {
  const t3 = L(scene, 3, 0);
  return (
    <>
      <V b={t3}>
        <Tiles x={SX} y={dy(0)} d={['7', '1', '4']} />
        <SpinRow x={SX} y={dy(1)} d={['7', '1', '4']} starts={[L(scene, 1, 0.1)]} show={L(scene, 1, 0)} />
        <SpinRow x={SX} y={dy(2)} d={['1', '4', '7']} starts={[L(scene, 2, 0.08)]} show={L(scene, 2, 0)} />
        <V a={L(scene, 0, 0.3)}><P x={780} y={dy(0) + 28} size={64}>714 = 7 × 102</P></V>
        <Tk x={1330} y={dy(0) + 20} start={L(scene, 0, 0.7)} size={74}>✓</Tk>
        <V a={L(scene, 1, 0.45)}><P x={780} y={dy(1) + 28} size={64}>147 = 7 × 21</P></V>
        <Tk x={1330} y={dy(1) + 20} start={L(scene, 1, 0.75)} size={74}>✓</Tk>
        <V a={L(scene, 2, 0.45)}><P x={780} y={dy(2) + 28} size={64} color={RED}>471 = 7 × 67 + 2</P></V>
        <Tk x={1420} y={dy(2) + 20} start={L(scene, 2, 0.75)} size={74} color={RED}>✗</Tk>
      </V>
      <V a={t3}>
        <Tiles x={300} y={300} d={['0', '7', '0']} />
        <P x={780} y={335} size={80}>070 = 70</P>
        <Cp x={640} y={500} w={1200} size={52} color={MUT} start={L(scene, 3, 0.5)}>a zero at the front just drops off</Cp>
      </V>
    </>
  );
};

// ================================================================ try
const Try = (first: boolean): SceneComponent => ({ scene }) => (
  <>
    {first ? <QText hl={false} x={80} y={110} w={1180} size={44} /> : (
      <div style={{ position: 'absolute', left: 80, top: 160, width: 1180, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 36px', fontSize: 46, fontWeight: 700, lineHeight: 1.4, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
        How many three-digit numbers <Tex tex="\overline{abc}" size={46} /> have <Tex tex="\overline{abc}" size={46} />, <Tex tex="\overline{bca}" size={46} /> and <Tex tex="\overline{cab}" size={46} /> all divisible by <b style={{ color: VIO }}>4</b>? (A rotation may start with 0.)
      </div>
    )}
    {first && <Pills x={80} y={700} w={216} gap={14} size={46} />}
    <Countdown scene={scene} seconds={5} x={1560} y={500} tick={TICK} />
  </>
);
export const Try1 = Try(true);
export const Try2 = Try(false);

// ================================================================ sol1-spin
const COLX = [500, 750, 1000, 1250];
const COLN = ['thousands', 'hundreds', 'tens', 'ones'];
export const Spin1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t1 = L(scene, 1, 0), t2 = L(scene, 2, 0), t3 = L(scene, 3, 0);
  const slide = (1 - ease(f, t1 + 4, 24)) * 250;
  const hop = ease(f, L(scene, 2, 0.5), 30);
  const arc = Math.sin(Math.PI * hop) * 110;
  const Y1 = 215, Y2 = 440;
  return (
    <>
      {COLX.map((x, i) => <P key={i} x={x} y={150} w={240} size={40} color={MUT} center>{COLN[i]}</P>)}
      <P x={140} y={Y1 + 25} size={76}>168</P>
      {['1', '6', '8'].map((d, i) => <Tile key={i} x={COLX[i + 1] - 65} y={Y1} d={d} c={i === 0 ? VIO : INK} />)}
      <V a={t1}>
        <V b={L(scene, 2, 0.75)}><P x={140} y={Y2 + 25} size={76}>1680</P></V>
        <V a={L(scene, 2, 0.75)}><P x={140} y={Y2 + 25} size={76}>681</P></V>
        {[1, 2].map((i) => <Tile key={i} x={COLX[i] - 65 + slide} y={Y2} d={i === 1 ? '6' : '8'} />)}
        {f < L(scene, 2, 0.75) && <Tile x={COLX[3] - 65} y={Y2} d="0" c={MUT} op={ease(f, t1 + 18, 10) * (1 - ease(f, L(scene, 2, 0.7), 10))} />}
        <Tile x={COLX[0] + (COLX[3] - COLX[0]) * hop - 65 + (f < t2 ? slide : 0)} y={Y2 - arc} d="1" c={VIO} hl={f < t2 ? undefined : hop < 0.5 ? RED : GRN} />
      </V>
      <V a={t1 + 6} b={t3}><P x={140} y={630} size={64}>10 × 168 = 1680</P></V>
      <V a={t2}>
        <Cp x={COLX[0]} y={Y2 - 66} w={300} size={46} color={RED} start={t2 + 4}>− 1000</Cp>
        <Cp x={COLX[3]} y={Y2 - 66} w={200} size={46} color={OK} start={L(scene, 2, 0.6)}>+ 1</Cp>
      </V>
      <V a={t3} b={NEVER}><P x={140} y={630} size={64}>1680 − 1000 + 1 = 681</P></V>
      <V a={L(scene, 3, 0.55)}>
        <P x={140} y={730} size={64}>1680 − <span style={{ border: `6px solid ${GRN}`, borderRadius: 16, padding: '0 14px' }}>999</span> = 681</P>
      </V>
    </>
  );
};

// ================================================================ sol1-rule
export const Rule: SceneComponent = ({ scene }) => (
  <>
    <V a={L(scene, 0, 0.1)}><Seq x={300} y={420}><It tex={`-1000${pa} + ${pa} = -999${pa}`} size={84} /></Seq></V>
    <RuleRow scene={scene} start={L(scene, 1, 0.1)} />
    <V a={L(scene, 1, 0.55)}>
      <Seq x={200} y={280}><It tex={`100${pb} + 10${pc} + ${pa} = 10(100${pa} + 10${pb} + ${pc}) - 999${pa}`} size={52} /></Seq>
    </V>
  </>
);

// ================================================================ sol1-divide
export const Divide: SceneComponent = ({ scene }) => {
  const t1 = L(scene, 1, 0), t2 = L(scene, 2, 0), t3 = L(scene, 3, 0);
  return (
    <>
      <RuleRow scene={scene} capSpin={L(scene, 0, 0.45)} capNum={L(scene, 0, 0.75)} capGroup={L(scene, 1, 0.2)} />
      <V a={L(scene, 1, 0.45)} b={t2}>
        <Seq x={300} y={400}><It tex={`999${pa} = 10 \\times \\text{number} - \\text{spin}`} size={64} /></Seq>
        <Cp x={420} y={500} w={400} start={L(scene, 1, 0.8)}>÷ 7 ✓</Cp>
      </V>
      <V a={t2} b={t3}>
        <Seq x={300} y={400}><It tex="999 = 7 \times 142 + 5" size={72} /></Seq>
        <Cp x={680} y={510} w={800} size={56} color={RED} start={L(scene, 2, 0.55)}>not a multiple of 7</Cp>
      </V>
      <V a={t3}>
        <Seq x={300} y={400}><It tex={`999 \\times ${pa}`} size={84} /></Seq>
        <Cp x={420} y={510} w={300} size={64} color={RED} start={L(scene, 3, 0.3)}>7 ✗</Cp>
        <Cp x={660} y={510} w={300} size={64} start={L(scene, 3, 0.5)}>7 ✓</Cp>
        <V a={L(scene, 3, 0.75)}><Bx x={1000} y={380} size={60} color={GRN}>7 divides <span style={{ color: VIO, marginLeft: 12 }}>a</span></Bx></V>
      </V>
    </>
  );
};

// ================================================================ sol1-all
export const All: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t1 = L(scene, 1, 0), t2 = L(scene, 2, 0);
  const letters: D3[] = [['a', 'b', 'c'], ['b', 'c', 'a'], ['c', 'a', 'b']];
  const cols: [string, string, string][] = [TC, [AMB, GRN, VIO], [GRN, VIO, AMB]];
  const hl0 = f >= L(scene, 0, 0.1) ? AMB : undefined, hl1 = f >= L(scene, 1, 0.1) ? GRN : undefined;
  return (
    <>
      <V b={t2}>
        {[0, 1, 2].map((r) => <Tiles key={r} x={SX} y={dy(r)} d={letters[r]} c={cols[r]} hl={[r === 1 ? hl0 : r === 2 ? hl1 : undefined]} />)}
        <V a={L(scene, 0, 0.15)} b={t1}><P x={720} y={410} size={52}>row 3 = 10 × row 2 − 999<span style={{ color: AMB }}>b</span></P></V>
        <V a={t1 + 6}>
          <P x={720} y={410} size={52}>row 1 = 10 × row 3 − 999<span style={{ color: GRN }}>c</span></P>
          <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
            <path d="M190 610 C 70 610, 70 290, 188 270" fill="none" stroke={GRN} strokeWidth={9} strokeLinecap="round" strokeDasharray="1 1" pathLength={1} strokeDashoffset={1 - ease(f, t1 + 8, 22)} />
            <path d="M160 296 L190 270 L152 262" fill="none" stroke={GRN} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" opacity={ease(f, t1 + 28, 6)} />
          </svg>
        </V>
        <Bx x={1450} y={dy(0) + 15} size={46} color={VIO}>7 divides <span style={{ color: VIO, marginLeft: 10 }}>a</span></Bx>
        <V a={L(scene, 0, 0.5)}><Bx x={1450} y={dy(1) + 15} size={46} color={AMB}>7 divides <span style={{ color: AMB, marginLeft: 10 }}>b</span></Bx></V>
        <V a={L(scene, 1, 0.55)}><Bx x={1450} y={dy(2) + 15} size={46} color={GRN}>7 divides <span style={{ color: GRN, marginLeft: 10 }}>c</span></Bx></V>
      </V>
      <V a={t2}>
        <P x={960} y={190} w={1400} size={56} color={MUT} center>7 divides every digit. Which digits can that be?</P>
        <DigitLine x={330} y={420} lit={[0, 7]} start={t2 + 6} litAt={L(scene, 2, 0.72)} />
      </V>
    </>
  );
};

// ================================================================ sol1-count
const FOUR = ['700', '707', '770', '777'];
const SPINS: [string, string][] = [['007 = 7', '070 = 70'], ['077 = 77', '770'], ['707', '077 = 77'], ['777', '777']];
export const Count: SceneComponent = ({ scene }) => {
  const t1 = L(scene, 1, 0), t2 = L(scene, 2, 0), t3 = L(scene, 3, 0), t4 = L(scene, 4, 0);
  const CX = [300, 700, 1100, 1500];
  return (
    <>
      <V b={t2}>
        <Slot cx={420} y={150} letter="a" color={VIO} digits={['0', '7']} start={-99} strike={{ '0': L(scene, 0, 0.55) }} on={['7']} />
        <V a={L(scene, 0, 0.8)}><Cp x={420} y={400} w={500} size={46} start={L(scene, 0, 0.8)}>can't start with 0</Cp></V>
        <Slot cx={800} y={150} letter="b" color={AMB} digits={['0', '7']} start={L(scene, 1, 0.05)} />
        <Slot cx={1180} y={150} letter="c" color={GRN} digits={['0', '7']} start={L(scene, 1, 0.3)} />
        <V a={L(scene, 1, 0.55)}><P x={700} y={520} size={84} color={INK}>1 × 2 × 2 = 4</P></V>
      </V>
      <V a={t2}>
        {FOUR.map((n, i) => (
          <NC key={n} x={CX[i] - 100} y={190} w={200} h={100} n={n} size={64} start={L(scene, 2, 0.1 + 0.2 * i)} drop />
        ))}
      </V>
      <V a={t3}>
        {FOUR.map((n, i) => (
          <div key={n}>
            <Cp x={CX[i]} y={322} w={380} size={52} color={INK} start={t3 + 8 + i * 16}>{SPINS[i][0]} <span style={{ color: OK }}>✓</span></Cp>
            <Cp x={CX[i]} y={396} w={380} size={52} color={INK} start={t3 + 24 + i * 16}>{SPINS[i][1]} <span style={{ color: OK }}>✓</span></Cp>
          </div>
        ))}
      </V>
      <V a={t4}>
        <Pills x={240} y={720} w={270} gap={30} size={56} green={3} greenT={L(scene, 4, 0.1)} />
        <Badge x={960} y={580} value="4" start={L(scene, 4, 0.1)} />
      </V>
      <Chime start={endOf(scene, 4)} />
    </>
  );
};
const NC: React.FC<{ x: number; y: number; n: number | string; start?: number; op?: number; hl?: boolean; dash?: string; size?: number; w?: number; h?: number; drop?: boolean; pulse?: number }> = ({
  x, y, n, start = -99, op = 1, hl, dash, size = 56, w = 180, h = 90, drop, pulse,
}) => {
  const f = useCurrentFrame();
  const o = win(f, start) * op;
  if (o <= 0) return null;
  const s = String(n);
  const pl = pulse === undefined ? 0 : Math.sin(prog(f, pulse, pulse + 24) * Math.PI);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `5px ${dash ? 'dashed' : 'solid'} ${dash ?? C.line}`, borderRadius: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, opacity: o, transform: `translateY(${drop ? (1 - ease(f, start, 12)) * -40 : 0}px) scale(${1 + 0.1 * pl})`, boxShadow: '0 4px 14px rgba(30,40,80,0.09)', whiteSpace: 'nowrap' }}>
      {s.length === 3 && hl ? (
        <>{s.slice(0, 2)}<span style={{ background: 'rgba(245,159,10,0.35)', borderRadius: 8, outline: `4px solid ${AMB}`, padding: '0 4px', marginLeft: 2 }}>{s[2]}</span></>
      ) : s}
    </div>
  );
};

// ================================================================ sol2-weights
const RY = [180, 330, 480];
const CXS = [420, 760, 1100];
const COEF = [[2, 3, 1], [1, 2, 3], [3, 1, 2]];
const LET = ['a', 'b', 'c'], LC = [VIO, AMB, GRN];
const Cell: React.FC<{ r: number; c: number; v: number; size?: number; start?: number; end?: number; y?: number }> = ({ r, c, v, size = 66, start = -99, end, y }) => (
  <Cp x={CXS[c]} y={y ?? RY[r]} w={300} size={size} color={INK} start={start} end={end}>
    {c > 0 && <span style={{ color: MUT }}>+ </span>}{v === 1 ? '' : v}<span style={{ color: LC[c] }}>{LET[c]}</span>
  </Cp>
);
export const Weights: SceneComponent = ({ scene }) => {
  const t1 = L(scene, 1, 0), t2 = L(scene, 2, 0), t3 = L(scene, 3, 0), t4 = L(scene, 4, 0);
  return (
    <>
      <V b={t1}>
        <Seq x={160} y={170}><It tex="100 = 98 + 2" size={68} start={L(scene, 0, 0.1)} /></Seq>
        <Seq x={160} y={285}><It tex="10 = 7 + 3" size={68} start={L(scene, 0, 0.45)} /></Seq>
        <Seq x={680} y={175}><It tex="98 = 7 \times 14" size={52} color={MUT} start={L(scene, 0, 0.25)} /></Seq>
        <Tiles x={1060} y={330} d={TT} c={TC} />
        {[2, 3, 1].map((w, i) => (
          <V key={i} a={L(scene, 0, 0.7 + 0.08 * i)}>
            <Bx x={1060 + i * 146 + 15} y={170} w={100} h={100} size={60} color={LC[i]}>{w}</Bx>
          </V>
        ))}
      </V>
      <V a={t1} b={t2}>
        <Seq x={160} y={330}><It tex={`100${pa} + 10${pb} + ${pc} \\;\\to\\; 2${pa} + 3${pb} + ${pc}`} size={72} /></Seq>
        <Cp x={960} y={470} w={900} size={52} start={L(scene, 1, 0.6)}>same remainder ÷ 7</Cp>
      </V>
      <V a={t2}>
        {[0, 1, 2].map((r) => (
          <div key={r}>
            {[0, 1, 2].map((c) => <Cell key={c} r={r} c={c} v={COEF[r][c]} start={L(scene, 2, 0.05 + 0.2 * r)} />)}
            <Tk x={1330} y={RY[r] - 4} start={L(scene, 2, 0.35 + 0.2 * r)} size={60}>÷ 7 ✓</Tk>
          </div>
        ))}
        <Line x={300} y={600} w={900} start={t3} h={5} />
        {[0, 1, 2].map((c) => (
          <Cp key={c} x={CXS[c]} y={620} w={320} size={48} color={LC[c]} start={L(scene, 3, 0.1 + 0.18 * c)}>
            {COEF.map((r) => r[c]).join(' + ')} = 6
          </Cp>
        ))}
        <V a={L(scene, 3, 0.65)}>
          <P x={500} y={720} size={70}>
            <span style={{ position: 'relative' }}>6{(() => null)()}
              <Line x={-6} y={38} w={64} start={t4 + 4} color={RED} h={8} />
            </span>(<Va />+<span style={{ color: AMB }}>b</span>+<span style={{ color: GRN }}>c</span>)
          </P>
        </V>
        <V a={t4 + 10}><Bx x={900} y={705} size={52} color={GRN}>7 divides a + b + c</Bx></V>
      </V>
    </>
  );
};

// ================================================================ sol2-trim
const RED_ROWS = ['a + 2b', 'b + 2c', 'c + 2a'];
const TRIM_Y = [135, 240, 345];
const trimTex = (s: string) => s.replace(/(?<![\\a-z])([abc])(?![a-z])/g, (m) => `{\\color{${m === 'a' ? VIO : m === 'b' ? AMB : GRN}}${m}}`);
export const Trim: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t1 = L(scene, 1, 0), t2 = L(scene, 2, 0), t3 = L(scene, 3, 0), t4 = L(scene, 4, 0), t5 = L(scene, 5, 0), t6 = L(scene, 6, 0);
  const ring = [[560, 280], [740, 600], [380, 600]];
  return (
    <>
      <V b={t1}>
        {[0, 1, 2].map((r) => (
          <div key={r}>
            {[0, 1, 2].map((c) => <Cell key={c} r={r} c={c} v={COEF[r][c]} y={RY[r] - 40} />)}
            {[0, 1, 2].map((c) => <Cp key={c} x={CXS[c]} y={RY[r] + 28} w={200} size={48} color={RED} start={L(scene, 0, 0.3 + 0.1 * c + 0.03 * r)}>−{LET[c]}</Cp>)}
          </div>
        ))}
        <V a={L(scene, 0, 0.25)}><Cp x={1560} y={RY[1] - 10} w={500} size={48} color={RED}>− (a + b + c)</Cp></V>
      </V>
      <V a={t1} b={t5}>
        {RED_ROWS.map((r, i) => (
          <Seq key={r} x={300} y={TRIM_Y[i]}>
            <It tex={trimTex(r)} size={68} start={L(scene, 1, 0.1 + 0.15 * i)} w={300} />
          </Seq>
        ))}
        {RED_ROWS.map((r, i) => (
          <Tk key={r} x={620} y={TRIM_Y[i] + 8} start={L(scene, 1, 0.2 + 0.15 * i)} size={50}>÷ 7 ✓</Tk>
        ))}
        <V a={L(scene, 1, 0.65)}><P x={940} y={160} size={46} color={MUT}>a multiple of 7</P><P x={940} y={215} size={46} color={MUT}>minus a multiple of 7</P></V>
      </V>
      <V a={t2} b={t4}>
        <Seq x={240} y={500}><It tex={trimTex('(a + 2b) - 2(b + 2c)')} size={56} /></Seq>
        <V a={L(scene, 2, 0.4)}><Seq x={240} y={590}><It tex={'= ' + trimTex('a + \\cancel{2b} - \\cancel{2b} - 4c')} size={56} /></Seq></V>
        <V a={L(scene, 2, 0.7)}><Seq x={240} y={680}><It tex={'= ' + trimTex('a - 4c')} size={56} /></Seq></V>
      </V>
      <V a={t3} b={t4}>
        <div style={{ position: 'absolute', left: 0, top: 480, width: 1920, height: 340, background: C.bg, opacity: ease(f, t3, 6) }} />
        <Seq x={240} y={500}><It tex={trimTex('(a - 4c) + 4(c + 2a)')} size={56} /></Seq>
        <V a={L(scene, 3, 0.4)}><Seq x={240} y={590}><It tex={'= ' + trimTex('a - \\cancel{4c} + \\cancel{4c} + 8a')} size={56} /></Seq></V>
        <V a={L(scene, 3, 0.7)}><Seq x={240} y={680}><It tex={'= 9' + trimTex('a')} size={56} /></Seq></V>
      </V>
      <V a={t4} b={t5}>
        <Seq x={240} y={520}><It tex={`9 \\times ${pa}`} size={84} /></Seq>
        <Cp x={290} y={620} w={200} size={64} color={RED} start={L(scene, 4, 0.35)}>7 ✗</Cp>
        <Cp x={450} y={620} w={200} size={64} start={L(scene, 4, 0.5)}>7 ✓</Cp>
        <V a={L(scene, 4, 0.7)}><Bx x={760} y={515} size={56} color={GRN}>7 divides <span style={{ color: VIO, marginLeft: 12 }}>a</span></Bx></V>
      </V>
      <V a={t5} b={t6}>
        {['a', 'b', 'c'].map((l, i) => (
          <Bx key={l} x={ring[i][0] - 60} y={ring[i][1] - 60} w={120} h={120} size={70} color={LC[i]} fg={LC[i]}>{l}</Bx>
        ))}
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          {[[0, 1], [1, 2], [2, 0]].map(([p, q], i) => {
            const [x1, y1] = ring[p], [x2, y2] = ring[q];
            const mx = (x1 + x2) / 2 + (y2 - y1) * -0.0, my = (y1 + y2) / 2;
            const dx = x2 - x1, dyy = y2 - y1, len = Math.hypot(dx, dyy), ux = dx / len, uy = dyy / len;
            const sx = x1 + ux * 80, sy = y1 + uy * 80, ex = x2 - ux * 80, ey = y2 - uy * 80;
            void mx; void my;
            return (
              <g key={i} opacity={ease(f, t5 + 10 + i * 14, 10)}>
                <line x1={sx} y1={sy} x2={ex} y2={ey} stroke={MUT} strokeWidth={8} strokeLinecap="round" />
                <path d={`M${ex - ux * 26 - uy * 18} ${ey - uy * 26 + ux * 18} L${ex} ${ey} L${ex - ux * 26 + uy * 18} ${ey - uy * 26 - ux * 18}`} fill="none" stroke={MUT} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
              </g>
            );
          })}
        </svg>
        <V a={L(scene, 5, 0.3)}><P x={1000} y={200} size={60}>b, c: 0 or 7</P></V>
        <V a={L(scene, 5, 0.5)}><P x={1000} y={310} size={60}>a: only 7</P></V>
        <V a={L(scene, 5, 0.7)}><P x={1000} y={450} size={76}>1 × 2 × 2 = 4</P></V>
      </V>
      <V a={t6}>
        <Bx x={420} y={250} size={56} color={GRN}>Spin rule: faster</Bx>
        <V a={L(scene, 6, 0.4)}><Bx x={420} y={440} size={56} color={VIO}>Remainders: a backup when you see no link</Bx></V>
      </V>
      <Chime start={endOf(scene, 5)} />
    </>
  );
};

// ================================================================ traps
const Tag: React.FC<{ children: React.ReactNode; color?: string }> = ({ children, color = RED }) => <Bx x={240} y={125} size={58} color={color} fg={color}>{children}</Bx>;
const XC: React.FC<{ n: string; cx: number; y: number; start: number; strike?: number; ok?: number; dash?: string; sub?: string; subStart?: number }> = ({ n, cx, y, start, strike, ok, dash, sub, subStart = start }) => {
  const f = useCurrentFrame();
  const k = strike === undefined ? 0 : ease(f, strike, 12);
  const g = ok === undefined ? 0 : ease(f, ok, 10);
  return (
    <>
      <NC x={cx - 100} y={y} w={200} h={100} n={n} size={64} start={start} dash={dash} />
      {k > 0 && <div style={{ position: 'absolute', left: cx - 108, top: y + 46, width: 216 * k, height: 8, background: RED, borderRadius: 4, transform: 'rotate(-8deg)' }} />}
      {g > 0 && <Tk x={cx + 70} y={y - 40} start={ok!} size={60}>✓</Tk>}
      {sub && <Cp x={cx} y={y + 115} w={300} size={48} color={RED} start={subStart}>{sub}</Cp>}
    </>
  );
};
const TX = [300, 700, 1100, 1500];
export const Traps: SceneComponent = ({ scene }) => {
  const T = (i: number) => L(scene, i, 0);
  return (
    <>
      <V a={T(0)} b={T(1)}>
        <Tag>A · 1</Tag>
        {['700', '707', '770'].map((n, i) => <XC key={n} n={n} cx={TX[i]} y={330} start={T(0) + 8} strike={L(scene, 0, 0.45 + 0.1 * i)} sub={['007', '077', '077'][i]} subStart={L(scene, 0, 0.3 + 0.1 * i)} />)}
        <XC n="777" cx={TX[3]} y={330} start={T(0) + 8} ok={L(scene, 0, 0.85)} />
      </V>
      <V a={T(1)} b={T(2)}>
        <Tag>B · 2</Tag>
        <Slot cx={760} y={250} letter="b" color={AMB} digits={['0', '7']} start={T(1) + 6} />
        <Slot cx={1160} y={250} letter="c" color={GRN} digits={[]} start={T(1) + 12} blank />
        <Cp x={960} y={560} w={1000} size={76} color={INK} start={L(scene, 1, 0.55)}>2, not 2 × 2</Cp>
      </V>
      <V a={T(2)} b={T(3)}>
        <Tag>C · 3</Tag>
        {['700', '707', '770'].map((n, i) => <XC key={n} n={n} cx={TX[i]} y={330} start={T(2) + 8} ok={L(scene, 2, 0.3 + 0.1 * i)} />)}
        <XC n="777" cx={TX[3]} y={330} start={T(2) + 8} dash={RED} />
      </V>
      <V a={T(3)} b={T(4)}>
        <Tag>E · 8</Tag>
        <Cp x={960} y={220} w={1000} size={76} color={INK} start={T(3) + 8}>2 × 2 × 2 = 8</Cp>
        {['000', '007', '070', '077'].map((n, i) => <XC key={n} n={n} cx={TX[i]} y={430} start={L(scene, 3, 0.45 + 0.08 * i)} strike={L(scene, 3, 0.75 + 0.05 * i)} />)}
        <Cp x={960} y={600} w={1400} size={50} color={RED} start={L(scene, 3, 0.8)}>not a three-digit number</Cp>
      </V>
      <V a={T(4)} b={T(5)}>
        <Tag color={AMB}>Watch out: 3</Tag>
        <Seq x={460} y={380}><It tex="999 = 3 \times 333" size={96} start={T(4) + 12} box={AMB} /></Seq>
      </V>
      <V a={T(5)}>
        {[['1', '2', '6'], ['2', '6', '1'], ['6', '1', '2']].map((d, r) => (
          <div key={r}>
            <Tiles x={SX} y={150 + 150 * r} d={d as D3} s={120} hl={r === 0 ? [RED, RED, undefined] : []} />
            <Seq x={780} y={170 + 150 * r}><It tex={['126 = 3 \\times 42', '261 = 3 \\times 87', '612 = 3 \\times 204'][r]} size={60} start={L(scene, 5, 0.15 + 0.18 * r)} /></Seq>
            <Tk x={1340} y={165 + 150 * r} start={L(scene, 5, 0.3 + 0.18 * r)} size={64}>✓</Tk>
          </div>
        ))}
        <Cp x={960} y={640} w={1400} size={50} color={RED} start={L(scene, 5, 0.7)}>1 and 2 are not multiples of 3</Cp>
      </V>
    </>
  );
};

// ================================================================ variant
const VCard: React.FC<{ scene?: Scene; x: number; y: number; w: number; size: number }> = ({ scene, x, y, w, size }) => {
  const f = useCurrentFrame();
  const t = scene ? L(scene, 0, 0.6) : -99;
  const k = ease(f, t, 12);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 36px', fontSize: size, fontWeight: 700, lineHeight: 1.45, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      How many three-digit numbers <Tex tex="\overline{abc}" size={size} /> have <Tex tex="\overline{abc}" size={size} />, <Tex tex="\overline{bca}" size={size} /> and <Tex tex="\overline{cab}" size={size} /> all divisible by{' '}
      <span style={{ position: 'relative', display: 'inline-block', width: size * 0.6, color: VIO, fontWeight: 900 }}>
        <span style={{ position: 'absolute', left: 0, opacity: 1 - k }}>7</span>
        <span style={{ position: 'absolute', left: 0, opacity: k }}>4</span>
        <span style={{ visibility: 'hidden' }}>4</span>
      </span>
      ? (A rotation may start with 0.)
    </div>
  );
};
export const Variant: SceneComponent = ({ scene }) => (
  <>
    <VCard scene={scene} x={200} y={200} w={1520} size={56} />
    <SpinRow x={700} y={600} d={TT} c={TC} starts={[L(scene, 1, 0.3)]} />
  </>
);
export const Try2b: SceneComponent = ({ scene }) => (
  <>
    <VCard x={80} y={160} w={1180} size={46} />
    <Countdown scene={scene} seconds={5} x={1560} y={500} tick={TICK} />
  </>
);

// ================================================================ variant-answer
export const VariantAnswer: SceneComponent = ({ scene }) => {
  const t1 = L(scene, 1, 0), t2 = L(scene, 2, 0), t3 = L(scene, 3, 0);
  const SQ = [[4, 8, 0], [8, 0, 4], [0, 4, 8]].map((r) => r.map(String)) as D3[];
  const TXT = ['480 = 4 × 120', '804 = 4 × 201', '048 = 4 × 12'];
  return (
    <>
      <V b={t2}><RuleRow scene={scene} start={L(scene, 0, 0.1)} /></V>
      <V a={t1} b={t2}>
        <P x={240} y={330} size={64}><span style={{ color: VIO }}>999</span> is odd</P>
        <V a={L(scene, 1, 0.3)}><Seq x={240} y={430}><It tex="4 = 2 \times 2" size={64} /></Seq></V>
        <V a={L(scene, 1, 0.55)}><P x={240} y={530} size={56} color={MUT}>no shared factor besides 1</P></V>
        <V a={L(scene, 1, 0.8)}><Bx x={240} y={640} size={60} color={GRN}>4 divides a, b and c</Bx></V>
      </V>
      <V a={t2} b={t3}>
        <DigitLine x={330} y={140} lit={[0, 4, 8]} start={t2} litAt={L(scene, 2, 0.12)} />
        {SQ.map((d, r) => (
          <div key={r}>
            <V a={L(scene, 2, 0.3 + 0.14 * r)}><Tiles x={300} y={290 + 150 * r} d={d} s={110} /></V>
            <V a={L(scene, 2, 0.38 + 0.14 * r)}><P x={760} y={310 + 150 * r} size={56}>{TXT[r]}</P></V>
            <Tk x={1250} y={300 + 150 * r} start={L(scene, 2, 0.5 + 0.14 * r)} size={60}>✓</Tk>
          </div>
        ))}
      </V>
      <V a={t3}>
        <Slot cx={360} y={150} letter="a" color={VIO} digits={['4', '8']} start={t3 + 4} chip={100} />
        <Slot cx={720} y={150} letter="b" color={AMB} digits={['0', '4', '8']} start={L(scene, 3, 0.2)} chip={100} />
        <Slot cx={1080} y={150} letter="c" color={GRN} digits={['0', '4', '8']} start={L(scene, 3, 0.35)} chip={100} />
        <V a={L(scene, 3, 0.55)}><P x={300} y={450} size={84}>2 × 3 × 3 = 18</P></V>
        <Badge x={1580} y={330} value="18" start={L(scene, 3, 0.8)} />
      </V>
      <Chime start={endOf(scene, 3)} />
    </>
  );
};

// ================================================================ recap
export const Recap: SceneComponent = ({ scene }) => {
  const t1 = L(scene, 1, 0);
  return (
    <>
      <V b={t1}>
        <P x={960} y={170} w={1700} size={64} center>spin = 10 × number − 999 × front digit</P>
        <SpinRow x={700} y={400} d={TT} c={TC} starts={[L(scene, 0, 0.3)]} />
      </V>
      <V a={t1}>
        <Bx x={300} y={190} size={58} color={GRN}>✓ n divides every spin</Bx>
        <V a={L(scene, 1, 0.25)}><Bx x={300} y={330} size={58} color={GRN}>✓ n shares no factor besides 1 with 999</Bx></V>
        <V a={L(scene, 1, 0.55)}><P x={960} y={460} w={600} size={80} color={MUT} center>↓</P><Bx x={300} y={580} size={64} color={VIO} fg={VIO}>n divides every digit</Bx></V>
      </V>
      <SignOff start={at(scene, 2, 0.1)} text="You have got this!" />
    </>
  );
};

// ================================================================ registry
const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-spin': Spin1,
  'sol1-rule': Rule,
  'sol1-divide': Divide,
  'sol1-all': All,
  'sol1-count': Count,
  'sol2-weights': Weights,
  'sol2-trim': Trim,
  traps: Traps,
  variant: Variant,
  try2: Try2b,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

/** Thumb: 714 spins to 147 to 471, ticks on the first two, a "?" on the third. No answer, no choices. */
const THUMB_ROWS: D3[] = [['7', '1', '4'], ['1', '4', '7'], ['4', '7', '1']];
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Survive', 'two', <span key="w" style={{ color: RED }}>spins?</span>]}>
    <div style={{ position: 'relative', width: 640, height: 560 }}>
      {THUMB_ROWS.map((d, r) => <Tiles key={r} x={90} y={20 + 190 * r} d={d} s={112} />)}
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={640} height={560}>
        {[0, 1].map((r) => (
          <g key={r}>
            <path d={`M78 ${130 + 190 * r} C 8 ${150 + 190 * r}, 8 ${200 + 190 * r}, 70 ${224 + 190 * r}`} fill="none" stroke={VIO} strokeWidth={13} strokeLinecap="round" />
            <path d={`M44 ${222 + 190 * r} L72 ${226 + 190 * r} L62 ${198 + 190 * r}`} fill="none" stroke={VIO} strokeWidth={13} strokeLinecap="round" strokeLinejoin="round" />
          </g>
        ))}
      </svg>
      {[0, 1].map((r) => <div key={r} style={{ position: 'absolute', left: 500, top: 10 + 190 * r, fontSize: 96, fontWeight: 900, color: OK }}>✓</div>)}
      <div style={{ position: 'absolute', left: 500, top: 372, fontSize: 120, fontWeight: 900, color: RED }}>?</div>
    </div>
  </ThumbFrame>
);
