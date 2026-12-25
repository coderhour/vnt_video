import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, type Scene, type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-25-flip-a-multiple-of-seven';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`);
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const INK = C.ink, RED = C.red, OK = C.green, GRN = C.primary, VIO = C.violet, AMB = C.amber, MUT = C.muted;
const MID = '#64748b'; // digit b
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
const Badge: React.FC<{ x: number; y: number; value: string; start: number; w?: number; h?: number; fs?: number }> = ({ x, y, value, start, w = 300, h = 200, fs = 80 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = Math.min(1.1, ease(f, start, 12) * 1.1);
  return <div style={{ position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, borderRadius: 56, background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: fs, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>{value}</div>;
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
/** Three tiles; k = 0..1 swaps the outer ones along arcs (the middle stays). Digits and colours travel with their tile. */
const Tiles: React.FC<{ x: number; y: number; d: [string, string, string]; c?: [string?, string?, string?]; k?: number; hl?: [string?, string?, string?]; op?: number; s?: number }> = ({ x, y, d, c = [], k = 0, hl = [], op = 1, s = 130 }) => {
  const arc = Math.sin(Math.PI * k) * 60;
  const p = s * 1.12;
  return (
    <>
      <Tile x={x + p} y={y} d={d[1]} c={c[1]} hl={hl[1]} op={op} s={s} />
      <Tile x={x + k * 2 * p} y={y - arc} d={d[0]} c={c[0]} hl={hl[0]} op={op} s={s} />
      <Tile x={x + 2 * p - k * 2 * p} y={y + arc} d={d[2]} c={c[2]} hl={hl[2]} op={op} s={s} />
    </>
  );
};
const PITCH = 146;

// ---------------------------------------------------------------- number cards + board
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
const ROW1 = [161, 252, 343, 434, 525, 616, 707];
const ROW2 = [595, 686, 777, 868, 959];
const bx = (row: number, i: number) => (row === 0 ? 260 + 200 * i : 660 + 200 * i);
const by = (row: number) => (row === 0 ? 330 : 540);
const TWIN: [number, number, number, number][] = [[168, 0, 0, 7], [259, 0, 1, 7], [861, 1, 3, -7], [952, 1, 4, -7]]; // [twin, row, col, delta]

// ================================================================ intro
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = prog(f, L(scene, 1, 0.1), L(scene, 1, 0.1) + 40);
  return (
    <>
      <Tiles x={240} y={190} d={['1', '6', '8']} />
      <V a={L(scene, 0, 0.3)}><P x={760} y={225} size={76}>168 = 7 × 24</P></V>
      <Tk x={1250} y={215} start={L(scene, 0, 0.7)} size={80}>✓</Tk>
      <V a={L(scene, 1, 0)}><Tiles x={240} y={430} d={['1', '6', '8']} k={k} /></V>
      <V a={L(scene, 1, 0.45)}><P x={760} y={465} size={76}>861 = 7 × 123</P></V>
      <Tk x={1320} y={455} start={L(scene, 1, 0.62)} size={80}>✓</Tk>
      <V a={L(scene, 1, 0.58)}><P x={1420} y={470} size={64} color={OK}>STILL!</P></V>
    </>
  );
};

// ================================================================ question
const QText: React.FC<{ scene?: Scene; hl?: boolean; x: number; y: number; w: number; size: number }> = ({ scene, hl = true, x, y, w, size }) => {
  const h = (i: number, t: number) => (hl && scene ? L(scene, i, t) : NEVER);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 36px', fontSize: size, fontWeight: 700, lineHeight: 1.4, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      How many <Hl on={h(0, 0.45)}>three-digit numbers</Hl> with a <Hl on={h(0, 0.7)}>units digit that is not 0</Hl> are <Hl on={h(1, 0.3)}>multiples of 7</Hl> and are still multiples of 7 when their digits are written in <Hl on={h(1, 0.7)}>reverse order</Hl>?
    </div>
  );
};
const CH = ['12', '14', '16', '18', '24'];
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
export const Question: SceneComponent = ({ scene }) => (
  <>
    <QText scene={scene} x={240} y={130} w={1440} size={50} />
    <Pills x={240} y={470} w={270} gap={30} size={56} pulse={(i) => L(scene, 2, 0.1 + 0.17 * i)} />
  </>
);

// ================================================================ asked
export const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t2 = L(scene, 2, 0);
  const k1 = prog(f, L(scene, 1, 0.45), L(scene, 1, 0.75));
  const k2 = prog(f, L(scene, 2, 0.25), L(scene, 2, 0.5));
  const fw = f >= L(scene, 1, 0.25), bw = f >= L(scene, 1, 0.85);
  return (
    <>
      <V b={t2}>
        <Bx x={300} y={140} w={520} size={52} color={fw ? OK : C.line}><span style={{ marginRight: 14 }}>{fw ? '✅' : '☐'}</span>forwards ÷ 7</Bx>
        <V a={L(scene, 0, 0.55)}>
          <Bx x={900} y={140} w={560} size={52} color={bw ? RED : C.line}><span style={{ marginRight: 14 }}>{bw ? '❌' : '☐'}</span>backwards ÷ 7</Bx>
        </V>
      </V>
      <V a={L(scene, 1, 0.05)} b={t2}>
        <Tiles x={300} y={340} d={['1', '1', '2']} />
        <P x={760} y={375} size={64}>112 = 7 × 16</P>
        <Tk x={1330} y={365} start={L(scene, 1, 0.25)} size={70}>✓</Tk>
      </V>
      <V a={L(scene, 1, 0.42)} b={t2}>
        <Tiles x={300} y={540} d={['1', '1', '2']} k={k1} />
        <P x={760} y={575} size={64}>211 = 7 × 30 + 1</P>
        <Tk x={1400} y={565} start={L(scene, 1, 0.85)} size={70} color={RED}>✗</Tk>
      </V>
      <V a={t2}>
        <Tiles x={300} y={340} d={['7', '0', '0']} k={k2} />
        <V a={L(scene, 2, 0.45)}>
          <div style={{ opacity: 0.45 }}><P x={760} y={375} size={72}>007 = 7</P></div>
        </V>
        <V a={L(scene, 2, 0.6)}><P x={300} y={560} size={52} color={RED}>units digit 0: not allowed</P></V>
        <Tk x={960} y={545} start={L(scene, 2, 0.7)} size={70} color={RED}>✗</Tk>
      </V>
    </>
  );
};

// ================================================================ try
const Try = (first: boolean): SceneComponent => ({ scene }) => (
  <>
    {first ? <QText hl={false} x={80} y={140} w={1180} size={40} /> : (
      <div style={{ position: 'absolute', left: 80, top: 160, width: 1180, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 36px', fontSize: 44, fontWeight: 700, lineHeight: 1.4, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
        How many three-digit numbers with a units digit that is not 0 are multiples of <b style={{ color: VIO }}>13</b>, forwards and backwards?
      </div>
    )}
    {first && <Pills x={80} y={500} w={216} gap={14} size={46} />}
    <Countdown scene={scene} seconds={5} x={1560} y={500} tick={TICK} />
  </>
);
export const Try1 = Try(true);
export const Try2 = Try(false);

// ================================================================ sol1-subtract
const TT: [string, string, string] = ['a', 'b', 'c'];
const TC: [string, string, string] = [VIO, MID, GRN];
export const Subtract: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t4 = L(scene, 4, 0), t5 = L(scene, 5, 0), t3 = L(scene, 3, 0), t2 = L(scene, 2, 0);
  const k = prog(f, L(scene, 1, 0.1), L(scene, 1, 0.5));
  return (
    <>
      <V b={t4 - 3}>
        <Tiles x={280} y={140} d={TT} c={TC} />
        <V a={L(scene, 0, 0.55)}><Seq x={800} y={175} gap={0}><It tex={`100${pa}`} w={230} /><It tex={`+\\,10${pb}`} w={250} strike={t3 + 6} /><It tex={`+\\,${pc}`} /></Seq></V>
        <V a={L(scene, 1, 0.05)}>
          <Tiles x={280} y={330} d={TT} c={TC} k={k} />
          <Seq x={800} y={365} gap={0}><It tex={`100${pc}`} w={230} /><It tex={`+\\,10${pb}`} w={250} strike={t3 + 6} /><It tex={`+\\,${pa}`} /></Seq>
        </V>
        <V a={t2}>
          <P x={730} y={372} size={80} color={RED}>−</P>
          <Line x={720} y={475} w={820} start={t2 + 6} />
          <V b={t3}><Bx x={280} y={600} size={46} color={GRN}>7 divides both → 7 divides the difference</Bx></V>
        </V>
        <V a={t3 + 4}>
          <Seq x={800} y={500} gap={0}><It tex={`99${pa} - 99${pc}`} w={400} /></Seq>
          <Seq x={1230} y={500} gap={0}>
            <It tex={`=\\;99(${pa} - ${pc})`} cap="a − c = the gap" capColor={VIO} start={t3 + 70} />
          </Seq>
        </V>
      </V>
      <V a={t4} b={t5 - 3}>
        <Seq x={300} y={150}><It tex="99 = 98 + 1" size={64} start={L(scene, 4, 0.1)} /></Seq>
        <Seq x={300} y={260}><It tex="98 = 7 \times 14" size={64} start={L(scene, 4, 0.28)} /></Seq>
        <Seq x={300} y={420} gap={14}>
          <It tex={`99(${pa} - ${pc}) =`} size={60} start={L(scene, 4, 0.5)} />
          <It tex={`98(${pa} - ${pc})`} size={60} start={L(scene, 4, 0.58)} cap="÷ 7 ✓" />
          <It tex="+" size={60} start={L(scene, 4, 0.66)} />
          <It tex={`(${pa} - ${pc})`} size={60} box={VIO} start={L(scene, 4, 0.72)} />
        </Seq>
        <V a={L(scene, 4, 0.85)}><Bx x={300} y={640} size={52} color={GRN}>so 7 must divide the gap</Bx></V>
      </V>
      <V a={t5}>
        {Array.from({ length: 10 }, (_, i) => {
          const lit = i === 0 || i === 7;
          return (
            <div key={i} style={{ position: 'absolute', left: 300 + i * 130 - 38, top: 260, width: 76, height: 76, boxSizing: 'border-box', borderRadius: 38, background: lit ? GRN : '#fff', color: lit ? '#fff' : INK, border: `5px solid ${lit ? GRN : C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, transform: `scale(${lit ? 1 + 0.12 * Math.sin(prog(f, t5 + 40, t5 + 70) * Math.PI) : 1})` }}>{i}</div>
          );
        })}
        <P x={300} y={160} size={48} color={MUT}>how far apart can two digits be?</P>
        <Bx x={300} y={450} w={430} h={150} size={56} dash color={GRN}>gap 0</Bx>
        <Bx x={800} y={450} w={430} h={150} size={56} dash color={GRN}>gap 7</Bx>
        <V a={L(scene, 5, 0.75)}><P x={300} y={650} size={46} color={MUT}>a can be bigger, or c can</P></V>
      </V>
    </>
  );
};

// ================================================================ sol1-mirror
export const Mirror: SceneComponent = ({ scene }) => {
  const t5 = L(scene, 5, 0);
  return (
    <>
      <Bx x={300} y={125} size={50} color={GRN}>gap 0</Bx>
      <Tiles x={300} y={230} d={['a', 'b', 'a']} c={[VIO, MID, VIO]} />
      <V a={L(scene, 0, 0.5)} b={L(scene, 1, 0)}>
        <div style={{ position: 'absolute', left: 508, top: 205, height: 20, borderLeft: `6px dashed ${AMB}` }} />
        <div style={{ position: 'absolute', left: 508, top: 365, height: 30, borderLeft: `6px dashed ${AMB}` }} />
      </V>
      <V a={L(scene, 1, 0.2)}><Seq x={300} y={410}><It tex={`100${pa} + 10${pb} + ${pa} = 101${pa} + 10${pb}`} size={60} /></Seq></V>
      <V a={L(scene, 2, 0.1)} b={t5}>
        <Seq x={1200} y={150}><It tex="101 = 98 + 3" size={60} /></Seq>
        <V a={L(scene, 2, 0.5)}><Seq x={1200} y={260}><It tex="10 = 7 + 3" size={60} /></Seq></V>
      </V>
      <V a={L(scene, 3, 0.2)}>
        <Seq x={300} y={510} gap={14}>
          <It tex={`(98${pa} + 7${pb})`} size={60} cap="÷ 7 ✓" />
          <It tex="+" size={60} />
          <It tex={`(3${pa} + 3${pb})`} size={60} box={VIO} />
        </Seq>
      </V>
      <V a={L(scene, 4, 0.1)}>
        <Seq x={300} y={660}><It tex={`3(${pa} + ${pb})`} size={64} box={VIO} /></Seq>
        <V a={L(scene, 4, 0.6)}><Bx x={720} y={655} size={52} color={GRN}>7 divides a + b</Bx></V>
      </V>
      <V a={L(scene, 4, 0.45)} b={t5}><Bx x={1250} y={400} size={44} color={VIO}>3 has no factor of 7</Bx></V>
      <V a={t5}>
        <Seq x={1200} y={150}><It tex="a \ge 1,\; a + b \le 18" size={56} /></Seq>
        {[0, 7, 14, 21].map((n, i) => (
          <NC key={n} x={1200 + i * 150} y={260} w={120} h={90} n={n} op={n === 0 || n === 21 ? 0.5 : 1} start={L(scene, 5, 0.3 + 0.08 * i)} />
        ))}
        <Tk x={1232} y={263} start={L(scene, 5, 0.6)} size={80} color={RED}>✗</Tk>
        <Tk x={1682} y={263} start={L(scene, 5, 0.65)} size={80} color={RED}>✗</Tk>
        <V a={L(scene, 5, 0.75)}><Bx x={1250} y={400} size={54} color={GRN}>a + b = 7 or 14</Bx></V>
      </V>
    </>
  );
};

// ================================================================ sol1-list
export const List: SceneComponent = ({ scene }) => (
  <>
    <P x={260} y={240} size={52} color={VIO}>a + b = 7</P>
    <V a={L(scene, 0, 0.8)}><P x={760} y={240} size={52} color={GRN}>7 numbers</P></V>
    {ROW1.map((n, i) => <NC key={n} x={bx(0, i)} y={by(0)} n={n} start={L(scene, 0, 0.08 + 0.11 * i)} />)}
    <V a={L(scene, 1, 0.05)}><P x={700} y={460} size={52} color={VIO}>a + b = 14</P></V>
    <V a={L(scene, 1, 0.85)}><P x={1100} y={460} size={52} color={GRN}>5 numbers</P></V>
    {ROW2.map((n, i) => <NC key={n} x={bx(1, i)} y={by(1)} n={n} start={L(scene, 1, 0.12 + 0.14 * i)} />)}
    <V a={L(scene, 2, 0.1)}><P x={260} y={690} size={84}>7 + 5 = 12</P></V>
    <V a={L(scene, 2, 0.6)}><Bx x={1000} y={680} w={380} h={110} size={52} dash color={GRN}>gap 7</Bx></V>
  </>
);

// ================================================================ sol1-twins
export const Twins: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t2 = L(scene, 2, 0), t3 = L(scene, 3, 0), t4 = L(scene, 4, 0), t5 = L(scene, 5, 0), t6 = L(scene, 6, 0);
  const kC = prog(f, L(scene, 1, 0.2), L(scene, 1, 0.5));
  const last = f >= L(scene, 0, 0.55) ? '8' : '1';
  const dimOp = (n: number) => ([343, 434, 525, 595, 616, 686].includes(n) ? 1 - 0.7 * ease(f, L(scene, 4, 0.5), 12) : 1);
  const arrows: [number, number, string][] = [[0, 0, '1 → 8'], [0, 1, '2 → 9'], [1, 3, '8 → 1'], [1, 4, '9 → 2']];
  return (
    <>
      <V b={t2}>
        <Tiles x={280} y={150} d={['1', '6', '1']} />
        <V a={L(scene, 0, 0.25)}>
          <P x={720} y={265} size={56} color={AMB}>↓ +7</P>
          <Tiles x={280} y={340} d={['1', '6', last]} hl={[undefined, undefined, last === '8' ? AMB : undefined]} />
          <Seq x={900} y={350}><It tex="161 + 7 = 168" size={72} start={L(scene, 0, 0.5)} end={L(scene, 1, 0.45)} /></Seq>
        </V>
        <V a={L(scene, 1, 0.05)}>
          <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
            <path d="M345 485 v18 H637 v-18" fill="none" stroke={AMB} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <P x={670} y={470} size={52} color={AMB}>7 apart</P>
          <Tiles x={280} y={610} d={['1', '6', '8']} k={kC} />
          <Seq x={900} y={410}><It tex="861 - 168 = 99 \times 7" size={64} start={L(scene, 1, 0.55)} /></Seq>
          <Tk x={790} y={640} start={L(scene, 1, 0.82)} size={60}>÷ 7 ✓</Tk>
          <V a={L(scene, 1, 0.85)}><P x={790} y={710} size={46} color={OK}>flip works</P></V>
        </V>
      </V>
      <V a={t2}>
        <P x={260} y={240} size={52} color={VIO}>a + b = 7</P>
        <P x={700} y={460} size={52} color={VIO}>a + b = 14</P>
        {ROW1.map((n, i) => <NC key={n} x={bx(0, i)} y={by(0)} n={n} hl={f >= L(scene, 2, 0.15)} op={dimOp(n)} />)}
        {ROW2.map((n, i) => <NC key={n} x={bx(1, i)} y={by(1)} n={n} hl={f >= L(scene, 2, 0.15)} op={dimOp(n)} />)}
      </V>
      <V a={t3 + 6} b={t5}>
        {arrows.map(([r, i, s]) => <P key={s} x={bx(r, i) + 90} y={by(r) + 100} size={50} w={180} center color={AMB}>{s}</P>)}
      </V>
      <V a={t4 + 6} b={t6 - 2}>
        <P x={bx(0, 6) + 90} y={by(0) + 100} size={50} w={180} center color={RED}>7 → 0 ✗</P>
        <P x={bx(1, 2) + 90} y={by(1) + 100} size={50} w={180} center color={RED}>7 → 0 ✗</P>
        <P x={900} y={708} size={44} color={RED}>0 not allowed</P>
      </V>
      <V a={t5}>
        {TWIN.map(([n, r, i, d], j) => (
          <div key={n}>
            <NC x={bx(r, i)} y={by(r) + 150} n={n} start={t5 + 8 + 14 * j} drop />
            <V a={t5 + 8 + 14 * j}><P x={bx(r, i) + 90} y={by(r) + 100} size={50} w={180} center color={AMB}>{d > 0 ? '+7' : '−7'}</P></V>
          </div>
        ))}
      </V>
      <V a={t5} b={t6 - 2}><P x={260} y={700} size={80}>12 + 4 = ?</P></V>
      <V a={t6}>
        <P x={260} y={700} size={80}>12 + 4 = 16</P>
        <Badge x={1100} y={750} w={240} h={140} fs={64} value="C · 16" start={t6 + 6} />
      </V>
      <Chime start={endOf(scene, 6)} />
    </>
  );
};

// ================================================================ sol2-test
export const Test: SceneComponent = ({ scene }) => {
  const t2 = L(scene, 2, 0), t3 = L(scene, 3, 0);
  return (
    <>
      <V b={t2}>
        <Seq x={300} y={190}><It tex={`100 = 98 + ${col(AMB, '2')}`} size={60} start={L(scene, 0, 0.1)} /></Seq>
        <Seq x={300} y={300}><It tex={`10 = 7 + ${col(AMB, '3')}`} size={60} start={L(scene, 0, 0.3)} /></Seq>
        <Seq x={300} y={410}><It tex={`1 = 0 + ${col(AMB, '1')}`} size={60} start={L(scene, 0, 0.5)} /></Seq>
        <Tiles x={1100} y={330} d={TT} c={TC} />
        {['2', '3', '1'].map((w, i) => <V key={i} a={L(scene, 0, 0.6 + 0.12 * i)}><P x={1100 + i * PITCH + 65} y={250} w={130} center size={72} color={AMB}>{w}</P></V>)}
      </V>
      <V a={L(scene, 1, 0.1)} b={t3}>
        <Seq x={300} y={560}><It tex={`100${pa} + 10${pb} + ${pc} \\;\\to\\; 2${pa} + 3${pb} + ${pc}`} size={60} /></Seq>
        <V a={L(scene, 1, 0.55)}><Bx x={300} y={690} size={46} color={GRN}>same remainder ÷ 7</Bx></V>
      </V>
      <V a={t2} b={t3}>
        <Tiles x={300} y={200} d={['1', '6', '8']} />
        {['2', '3', '1'].map((w, i) => <P key={i} x={300 + i * PITCH + 65} y={130} w={130} center size={56} color={AMB}>{w}</P>)}
        <Seq x={780} y={190}><It tex="2\cdot 1 + 3\cdot 6 + 8" size={56} start={L(scene, 2, 0.2)} /></Seq>
        <Seq x={780} y={290}><It tex="= 2 + 18 + 8 = 28 = 7 \times 4" size={56} start={L(scene, 2, 0.5)} /></Seq>
        <Tk x={1560} y={285} start={L(scene, 2, 0.8)} size={70}>✓</Tk>
      </V>
      <V a={t3}>
        <Seq x={300} y={160}><It tex={`(2${pa} + 3${pb} + ${pc}) - (2${pc} + 3${pb} + ${pa}) = ${pa} - ${pc}`} size={58} /></Seq>
      </V>
      <V a={L(scene, 4, 0.1)}>
        <Seq x={300} y={290}><It tex={`${pc} = ${pa}\\ \\text{ or }\\ ${pc} = ${pa} \\pm 7`} size={64} /></Seq>
      </V>
      <V a={L(scene, 5, 0.1)}>
        <Seq x={300} y={420}><It tex={`2${pa} + 3${pb} + ${pa} = 3${pa} + 3${pb} = 3(${pa} + ${pb})`} size={62} /></Seq>
        <V a={L(scene, 5, 0.55)}><Bx x={300} y={560} size={54} color={GRN}>a + b = 7 or 14</Bx></V>
        <V a={L(scene, 5, 0.4)}><Bx x={300} y={690} size={44} color={VIO}>3 has no factor of 7</Bx></V>
      </V>
    </>
  );
};

// ================================================================ sol2-rows
const ROWS: [number, string, string, number][] = [
  [1, '6', '1, 8', 2], [2, '5', '2, 9', 2], [3, '4', '3', 1], [4, '3', '4', 1], [5, '2, 9', '5', 2],
  [6, '1, 8', '6', 2], [7, '0, 7', '7', 2], [8, '6', '1, 8', 2], [9, '5', '2, 9', 2],
];
export const Rows: SceneComponent = ({ scene }) => {
  const starts = [L(scene, 0, 0.35), L(scene, 1, 0.2), L(scene, 1, 0.62), L(scene, 1, 0.82), L(scene, 2, 0.08), L(scene, 2, 0.22), L(scene, 2, 0.38), L(scene, 2, 0.66), L(scene, 2, 0.82)];
  const hd = (x: number) => (
    <>
      {([['a', 0], ['b', 100], ['c', 290], ['how many', 440]] as [string, number][]).map(([s, dx]) => <P key={s} x={x + dx} y={135} size={44} color={MUT}>{s}</P>)}
    </>
  );
  return (
    <>
      {hd(260)}{hd(1000)}
      <V b={L(scene, 3, 0.1)}>
        <P x={260} y={650} size={48} color={VIO}>a + b = 7 or 14</P>
        <P x={260} y={715} size={48} color={VIO}>c = a or a ± 7</P>
      </V>
      {ROWS.map(([a, b, c, n], i) => {
        const x = i < 5 ? 260 : 1000, y = 205 + (i < 5 ? i : i - 5) * 88;
        return (
          <V key={a} a={starts[i]}>
            <P x={x} y={y} size={58} color={VIO}>{a}</P>
            <P x={x + 100} y={y} size={58} color={MID}>{b}</P>
            <P x={x + 290} y={y} size={58} color={GRN}>{c}</P>
            <P x={x + 480} y={y} size={58} color={INK}>{n}</P>
          </V>
        );
      })}
      <V a={L(scene, 3, 0.1)}><Seq x={260} y={690}><It tex="2 + 2 + 1 + 1 + 2 + 2 + 2 + 2 + 2 = 16" size={58} box={OK} /></Seq></V>
      <V a={L(scene, 4, 0.1)}><Bx x={980} y={575} w={880} size={44} color={VIO}>Quick test: 2a + 3b + c</Bx></V>
      <Chime start={endOf(scene, 3)} />
    </>
  );
};

// ================================================================ traps
const TrapCard: React.FC<{ scene: Scene; i: number; head: string; children: React.ReactNode }> = ({ scene, i, head, children }) => (
  <V a={L(scene, i, 0)} b={i < 3 ? L(scene, i + 1, 0) - 2 : undefined}>
    <div style={{ position: 'absolute', left: 260, top: 130, width: 1500, height: 650, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }} />
    <Bx x={300} y={150} size={56} color={RED} bg={RED} fg="#fff">{head}</Bx>
    {children}
  </V>
);
export const Traps: SceneComponent = ({ scene }) => {
  const small = (r: number, i: number, n: number, st: number) => (
    <NC key={`${r}-${i}`} x={300 + i * 150} y={300 + r * 100} n={n} w={130} h={70} size={42} start={st} />
  );
  return (
    <>
      <TrapCard scene={scene} i={0} head="A · 12">
        {ROW1.map((n, i) => small(0, i, n, L(scene, 0, 0.1)))}
        {ROW2.map((n, i) => small(1, i, n, L(scene, 0, 0.15)))}
        <V a={L(scene, 0, 0.5)}><Bx x={1380} y={290} w={330} h={170} size={44} dash color={RED}><div style={{ textAlign: 'center' }}>+ 4 twins<br />missing</div></Bx></V>
        <V a={L(scene, 0, 0.3)}><P x={300} y={540} size={64}>12 mirror numbers only</P></V>
      </TrapCard>
      <TrapCard scene={scene} i={1} head="B · 14">
        <P x={300} y={290} size={80}>12 + 2 = 14</P>
        <NC x={300} y={440} n={168} start={L(scene, 1, 0.3)} />
        <NC x={520} y={440} n={259} start={L(scene, 1, 0.4)} />
        <NC x={900} y={440} n={861} dash={RED} start={L(scene, 1, 0.55)} op={0.8} />
        <NC x={1120} y={440} n={952} dash={RED} start={L(scene, 1, 0.65)} op={0.8} />
        <V a={L(scene, 1, 0.7)}><P x={900} y={560} size={46} color={RED}>never moved down</P></V>
        <V a={L(scene, 1, 0.4)}><P x={300} y={560} size={46} color={MID}>moved up by 7</P></V>
      </TrapCard>
      <TrapCard scene={scene} i={2} head="D · 18">
        <P x={300} y={290} size={80}>16 + 2 = 18</P>
        <V a={L(scene, 2, 0.35)}>
          {[700, 770].map((n, j) => (
            <div key={n} style={{ position: 'absolute', left: 300 + j * 240, top: 440, width: 180, height: 90, boxSizing: 'border-box', background: '#fff', border: `5px solid ${C.line}`, borderRadius: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900 }}>
              {String(n).slice(0, 2)}<span style={{ color: RED }}>0</span>
            </div>
          ))}
        </V>
        <V a={L(scene, 2, 0.6)}><P x={300} y={570} size={52} color={RED}>both end in 0: not allowed</P></V>
      </TrapCard>
      <TrapCard scene={scene} i={3} head="E · 24">
        <P x={300} y={290} size={80}>12 × 2 = 24</P>
        {Array.from({ length: 12 }, (_, j) => {
          const x = 300 + (j % 6) * 230, y = 430 + Math.floor(j / 6) * 130;
          const real = j < 4;
          return (
            <div key={j}>
              <NC x={x} y={y} n={real ? [168, 259, 861, 952][j] : '?'} w={190} h={90} dash={real ? undefined : RED} start={L(scene, 3, 0.25 + 0.03 * j)} op={real ? 1 : 0.7} />
              {!real && <Tk x={x + 70} y={y + 14} start={L(scene, 3, 0.55 + 0.03 * j)} size={64} color={RED}>✗</Tk>}
            </div>
          );
        })}
        <V a={L(scene, 3, 0.7)}><P x={300} y={700} size={46} color={MUT}>only 4 of the 12 have a twin</P></V>
      </TrapCard>
    </>
  );
};

// ================================================================ variant
export const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = ease(f, L(scene, 0, 0.5), 14);
  return (
    <div style={{ position: 'absolute', left: 240, top: 200, width: 1440, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '22px 40px', fontSize: 54, fontWeight: 700, lineHeight: 1.45, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      How many three-digit numbers with a units digit that is not 0 are multiples of{' '}
      <span style={{ position: 'relative', display: 'inline-block', width: '1.2em', color: VIO, fontWeight: 900 }}>
        <span style={{ opacity: 1 - m, position: 'absolute', left: 0 }}>7</span>
        <span style={{ opacity: m, position: 'absolute', left: 0, transform: `scale(${0.8 + 0.2 * m})` }}>13</span>
        &nbsp;
      </span>
      , forwards and backwards?
    </div>
  );
};

// ================================================================ variant-sol
export const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t2 = L(scene, 2, 0), t3 = L(scene, 3, 0), t4 = L(scene, 4, 0);
  return (
    <>
      <V a={L(scene, 1, 0.1)} b={t4}>
        <Tiles x={1380} y={140} d={['a', 'b', 'a']} c={[VIO, MID, VIO]} s={110} />
      </V>
      <V b={t2}>
        <Seq x={300} y={150}><It tex={`99(${pa} - ${pc})`} size={64} start={L(scene, 0, 0.1)} /></Seq>
        <Seq x={300} y={260}><It tex="99 = 9 \times 11" size={64} start={L(scene, 0, 0.4)} /></Seq>
        <V a={L(scene, 0, 0.7)}><Bx x={300} y={370} size={52} color={GRN}>13 divides a − c</Bx></V>
        <V a={L(scene, 1, 0.1)}>
          {Array.from({ length: 10 }, (_, i) => (
            <div key={i} style={{ position: 'absolute', left: 300 + i * 95 - 36, top: 560, width: 72, height: 72, boxSizing: 'border-box', borderRadius: 36, background: i === 0 ? GRN : '#fff', color: i === 0 ? '#fff' : INK, border: `5px solid ${i === 0 ? GRN : C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 50, fontWeight: 900 }}>{i}</div>
          ))}
          <div style={{ position: 'absolute', left: 1200, top: 594, width: 330, borderTop: `6px dashed ${C.line}` }} />
          <P x={1540} y={566} size={56} color={RED}>13</P>
          <P x={300} y={660} size={46} color={MUT}>two digits are never 13 apart</P>
        </V>
      </V>
      <V a={t2} b={t4}>
        <Seq x={300} y={150} gap={16}>
          <It tex={`101${pa} + 10${pb} =`} size={58} start={L(scene, 2, 0.1)} />
          <It tex={`91${pa}`} size={58} start={L(scene, 2, 0.2)} cap="7 × 13 ✓" />
          <It tex="+" size={58} start={L(scene, 2, 0.5)} />
          <It tex={`10${pa} + 10${pb}`} size={58} box={VIO} start={L(scene, 2, 0.6)} />
        </Seq>
        <V a={t3}>
          <Seq x={300} y={330}><It tex={`10(${pa} + ${pb})`} size={64} box={VIO} /></Seq>
          {[0, 13, 26].map((n, i) => <NC key={n} x={300 + i * 200} y={500} n={n} op={n === 13 ? 1 : 0.5} start={L(scene, 3, 0.35 + 0.1 * i)} />)}
          <Tk x={362} y={503} start={L(scene, 3, 0.6)} size={80} color={RED}>✗</Tk>
          <Tk x={762} y={503} start={L(scene, 3, 0.68)} size={80} color={RED}>✗</Tk>
          <V a={L(scene, 3, 0.8)}><Bx x={950} y={490} size={56} color={GRN}>a + b = 13</Bx></V>
        </V>
      </V>
      <V a={t4}>
        <P x={300} y={160} size={52} color={MUT}>first digit 4 to 9, with a + b = 13</P>
        {[494, 585, 676, 767, 858, 949].map((n, i) => <NC key={n} x={300 + i * 210} y={290} n={n} start={L(scene, 4, 0.05 + 0.1 * i)} w={190} />)}
        <Badge x={960} y={600} value="6" start={endOf(scene, 4) - 14} />
      </V>
      <Chime start={endOf(scene, 4)} />
    </>
  );
};

// ================================================================ recap
export const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t1 = L(scene, 1, 0);
  return (
    <>
      <V b={t1}>
        <Seq x={560} y={120}><It tex="861" size={84} start={L(scene, 0, 0.1)} cap="÷ 7 ✓" /></Seq>
        <P x={440} y={300} size={84} color={RED}>−</P>
        <Seq x={560} y={300}><It tex="168" size={84} start={L(scene, 0, 0.3)} cap="÷ 7 ✓" /></Seq>
        <Line x={420} y={470} w={760} start={L(scene, 0, 0.5)} />
        <Seq x={560} y={500}><It tex="693 = 7 \times 99" size={84} start={L(scene, 0, 0.65)} box={GRN} /></Seq>
      </V>
      <V a={t1}>
        <Seq x={600} y={160}><It tex={`99(${pa} - ${pc})`} size={110} start={L(scene, 1, 0.1)} /></Seq>
        <Tiles x={600} y={460} d={TT} c={TC} />
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          <path d="M665 450 Q 811 330 957 450" fill="none" stroke={AMB} strokeWidth={8} strokeLinecap="round" strokeDasharray="14 12" opacity={ease(f, L(scene, 1, 0.5), 14)} />
        </svg>
      </V>
      <SignOff start={at(scene, 2, 0.1)} text="Happy solving!" />
    </>
  );
};

// ================================================================ registry
const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-subtract': Subtract,
  'sol1-mirror': Mirror,
  'sol1-list': List,
  'sol1-twins': Twins,
  'sol2-test': Test,
  'sol2-rows': Rows,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

/** Thumb: 168 flips to 861, both ÷ 7. No answer, no choices. */
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Works', 'both', <span key="w" style={{ color: RED }}>ways?</span>]}>
    <div style={{ position: 'relative', width: 640, height: 560 }}>
      <Tiles x={10} y={20} d={['1', '6', '8']} s={116} />
      <Tiles x={10} y={400} d={['8', '6', '1']} s={116} />
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={640} height={560}>
        <path d="M200 175 C 330 215, 330 345, 200 385" fill="none" stroke={VIO} strokeWidth={14} strokeLinecap="round" />
        <path d="M222 372 L196 388 L206 358" fill="none" stroke={VIO} strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <div style={{ position: 'absolute', left: 400, top: 45, fontSize: 64, fontWeight: 900, color: OK }}>÷ 7 ✓</div>
      <div style={{ position: 'absolute', left: 400, top: 425, fontSize: 64, fontWeight: 900, color: OK }}>÷ 7 ✓</div>
    </div>
  </ThumbFrame>
);
