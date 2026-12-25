import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, Explainer, type Scene, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { ThumbFrame } from '../../lib/Thumb';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-24-decimal-tape-two-apart';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
const T = String.raw;
const NEVER = 99999;
const INK = C.ink, VIO = C.violet, AMB = C.amber, RED = C.red, GRN = C.primary, GREY = C.muted;
const L = (s: Scene, i: number, t = 0) => at(s, i, t);
const endOf = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 8;
const bad = (s: string) => T`\textcolor{#ef4343}{${s}}`;

/** Positioned block that fades in at `s` (and out at `e`). `c` centres it on x within width w. */
const Sh: React.FC<{ s?: number; e?: number; x: number; y: number; w?: number; c?: boolean; gap?: number; children: React.ReactNode }> = ({ s = -99, e, x, y, w = 1800, c, gap = 20, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, s, 10) * (e === undefined ? 1 : 1 - ease(f, e, 10));
  if (o <= 0.001) return null;
  return (
    <div style={{ position: 'absolute', top: y, left: c ? x - w / 2 : x, width: c ? w : undefined, display: 'flex', justifyContent: c ? 'center' : 'flex-start', alignItems: 'center', gap, opacity: o, transform: `translateY(${(1 - o) * 16}px)`, whiteSpace: 'nowrap' }}>
      {children}
    </div>
  );
};
const Eq: React.FC<{ s?: number; e?: number; x?: number; y: number; tex: string; size?: number; color?: string; c?: boolean }> = ({ s, e, x = 960, y, tex, size = 64, color, c = true }) => (
  <Sh s={s} e={e} x={x} y={y} c={c}><Tex tex={tex} size={size} color={color} /></Sh>
);
const Chip: React.FC<{ color: string; size?: number; solid?: boolean; children: React.ReactNode }> = ({ color, size = 48, solid, children }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 14, border: `5px solid ${color}`, background: solid ? color : '#fff', color: solid ? '#fff' : color, borderRadius: 999, padding: '4px 28px', fontSize: size, fontWeight: 900 }}>{children}</div>
);
const Txt: React.FC<{ size?: number; color?: string; children: React.ReactNode }> = ({ size = 48, color = INK, children }) => <div style={{ fontSize: size, fontWeight: 800, color }}>{children}</div>;
const Tile: React.FC<{ n: string; color: string; w?: number; h?: number; size?: number; struck?: boolean }> = ({ n, color, w = 84, h = 84, size = 52, struck }) => (
  <div style={{ position: 'relative', width: w, height: h, borderRadius: 16, background: struck ? '#b9bfd3' : color, color: '#fff', fontSize: size, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
    {n}
    {struck && <div style={{ position: 'absolute', right: -16, top: -16 }}><Cross size={44} /></div>}
  </div>
);
const Tick: React.FC<{ size?: number }> = ({ size = 52 }) => (
  <svg width={size} height={size} viewBox="0 0 54 54"><circle cx={27} cy={27} r={27} fill={GRN} /><path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
);
const Cross: React.FC<{ size?: number }> = ({ size = 52 }) => (
  <svg width={size} height={size} viewBox="0 0 54 54"><circle cx={27} cy={27} r={27} fill={RED} /><path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" /></svg>
);
const Lock: React.FC<{ size?: number }> = ({ size = 70 }) => (
  <svg width={size} height={size} viewBox="0 0 60 60"><path d="M18 28 V20 a12 12 0 0 1 24 0 V28" stroke={INK} strokeWidth={6} fill="none" /><rect x={10} y={28} width={40} height={28} rx={6} fill={RED} /><circle cx={30} cy={42} r={4} fill="#fff" /></svg>
);
const Card: React.FC<{ s?: number; e?: number; x: number; y: number; w: number; children: React.ReactNode }> = ({ s, e, x, y, w, children }) => (
  <Sh s={s} e={e} x={x} y={y}>
    <div style={{ width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 32px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 10 }}>{children}</div>
  </Sh>
);
const Badge: React.FC<{ x: number; y: number; value: string; start: number; size?: number }> = ({ x, y, value, start, size = 200 }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 12);
  return (
    <>
      <Sequence from={start} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
      {p > 0 && (
        <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: '50%', background: C.green, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.5, fontWeight: 900, transform: `scale(${0.4 + 0.6 * p})`, opacity: p, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>{value}</div>
      )}
    </>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number; green?: number; greenT?: number }> = ({ x, y, start, green, greenT = NEVER }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22 }}>
      {[1, 2, 3, 4, 5].map((v, i) => {
        const g = i === green ? ease(f, greenT, 10) : 0;
        const o = ease(f, start(i), 10);
        return (
          <div key={i} style={{ opacity: o, transform: `translateY(${(1 - o) * 20}px)`, background: g > 0.5 ? C.green : C.card, color: g > 0.5 ? '#fff' : INK, borderRadius: 18, padding: '12px 26px', fontSize: 52, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: g > 0.5 ? '#fff' : GREY, fontSize: 36, marginRight: 12 }}>{'ABCDE'[i]}</span>{v}
          </div>
        );
      })}
    </div>
  );
};

// ---------------------------------------------------------------- the decimal tape
const cw = (ch: string, size: number) => (ch === '.' ? 0.38 : ch === '…' ? 0.9 : 0.62) * size;
const Tape: React.FC<{ x: number; y: number; text: string; n: number; mode: 'torn' | 'run'; size?: number; ok?: boolean; s?: number; e?: number }> = ({ x, y, text, n, mode, size = 64, ok, s = -99, e }) => {
  const h = Math.round(size * 1.5);
  const shown = text.slice(0, Math.max(0, n));
  const dots = mode === 'run' && n >= text.length ? '…' : '';
  const tw = [...shown, ...dots].reduce((a, ch) => a + cw(ch, size) + 3, 0);
  const w = mode === 'run' ? 1920 - x : Math.max(70, tw + 56);
  const zig = mode === 'torn' ? Array.from({ length: 7 }, (_, i) => `calc(100% - ${i % 2 ? 0 : 16}px) ${Math.round(((i + 1) * 100) / 7)}%`).join(',') : '100% 100%';
  const clip = mode === 'torn' ? `polygon(0 0, 100% 0, ${zig}, 0 100%)` : undefined;
  return (
    <Sh s={s} e={e} x={x} y={y}>
      <div style={{ position: 'relative', width: w, height: h }}>
        <div style={{ filter: 'drop-shadow(0 4px 8px rgba(30,40,80,0.2))' }}>
          <div style={{ width: w, height: h, background: '#fff', clipPath: clip, borderTop: '3px solid #e8ebf3', borderBottom: '3px solid #e8ebf3', boxSizing: 'border-box', display: 'flex', alignItems: 'center', paddingLeft: 36, fontSize: size, fontWeight: 800, color: INK, letterSpacing: 3, overflow: 'hidden' }}>
            {shown}{dots}
          </div>
        </div>
        {mode === 'torn' && ok && <div style={{ position: 'absolute', left: w + 14, top: (h - 52) / 2 }}><Tick /></div>}
      </div>
    </Sh>
  );
};
const Printer: React.FC<{ x: number; y: number; tex: string; s?: number; e?: number }> = ({ x, y, tex, s, e }) => (
  <Sh s={s} e={e} x={x} y={y}>
    <div style={{ position: 'relative', width: 360, height: 280, borderRadius: 36, background: '#3a4268', boxShadow: '0 12px 30px rgba(30,40,80,0.3)' }}>
      <div style={{ position: 'absolute', left: 28, top: 28, width: 304, height: 140, borderRadius: 20, background: '#eef2ff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Tex tex={tex} size={48} color={INK} />
      </div>
      <div style={{ position: 'absolute', right: -6, top: 100, width: 26, height: 120, borderRadius: 8, background: '#262c4a' }} />
      <div style={{ position: 'absolute', left: 36, top: 206, display: 'flex', gap: 18 }}>
        {[GRN, AMB, RED].map((c) => <div key={c} style={{ width: 26, height: 26, borderRadius: '50%', background: c }} />)}
      </div>
    </div>
  </Sh>
);

const QEXPR = T`\dfrac{1}{n}+\dfrac{1}{n+2}`;

// ============================================================ intro
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = L(scene, 1);
  const n = f < l1 ? 3 + Math.floor(f / 30) : 3 + Math.floor(l1 / 30) + Math.floor((f - l1) / 7);
  return (
    <>
      <Tape x={500} y={432} text="0.53333333333333333333333" n={n} mode="run" />
      <Printer x={160} y={330} tex={T`\dfrac13+\dfrac15`} />
      <Sh s={L(scene, 1, 0.1)} x={560} y={680}><Chip color={C.blue} size={60}>stop?</Chip></Sh>
      <Sh s={L(scene, 1, 0.3)} x={900} y={680}><Chip color={C.blue} size={60}>forever?</Chip></Sh>
    </>
  );
};

// ============================================================ question
const Question: SceneComponent = ({ scene }) => (
  <>
    <Sh s={L(scene, 0, 0.1)} x={960} y={110} c w={1000}>
      <div style={{ background: C.card, borderRadius: 28, padding: '10px 50px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}><Tex tex={QEXPR} size={64} /></div>
    </Sh>
    <Tape x={470} y={432} text="?" n={1} mode="torn" s={L(scene, 0, 0.3)} />
    <Printer x={110} y={330} tex={QEXPR} s={L(scene, 0, 0.1)} />
    <Eq s={L(scene, 1, 0.1)} x={800} y={360} c={false} tex={T`1\le n\le 1000`} size={68} />
    <Sh s={L(scene, 1, 0.4)} x={800} y={470}><Txt>n is a whole number</Txt></Sh>
    <Sh s={L(scene, 2, 0.05)} x={800} y={550}><Txt size={54}>How many n give a terminating decimal?</Txt></Sh>
    <Sh s={L(scene, 2, 0.5)} x={800} y={635}><Chip color={VIO} size={48}>terminating = the digits stop</Chip></Sh>
    <ChoiceRow x={520} y={745} start={(i) => L(scene, 3, 0.35 + i * 0.12)} />
  </>
);

// ============================================================ asked
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = L(scene, 1);
  return (
    <>
      <Eq s={L(scene, 0, 0.05)} y={130} tex={T`n=3:\ \dfrac13+\dfrac15=\dfrac{5+3}{15}=\dfrac8{15}`} size={68} />
      <Eq s={l1} x={90} y={385} c={false} tex={T`\dfrac8{15}=`} size={64} />
      <Tape x={330} y={400} text="0.5333333333333333333333" n={Math.max(1, Math.floor((f - l1) / 4))} mode="run" s={l1} />
      <Sh s={L(scene, 1, 0.55)} x={560} y={620}><Chip color={RED} size={52}>n = 3 <Cross size={50} /> never stops</Chip></Sh>
    </>
  );
};

// ============================================================ try1
const Try1: SceneComponent = ({ scene }) => (
  <>
    <Card x={90} y={150} w={1100}>
      <Tex tex={QEXPR} size={76} />
      <Tex tex={T`1\le n\le 1000`} size={60} />
      <Txt size={50}>How many n give a terminating decimal?</Txt>
    </Card>
    <ChoiceRow x={90} y={600} start={() => 0} />
    <Countdown scene={scene} seconds={5} x={1560} y={560} tick={TICK} />
  </>
);

// ============================================================ sol1-stop
const Tiles: React.FC<{ label: string; items: string[]; x: number; y: number; s: number; step?: number; e?: number }> = ({ label, items, x, y, s, step = 6, e }) => (
  <Sh s={s} e={e} x={x} y={y} gap={10}>
    <div style={{ width: 230, fontSize: 48, fontWeight: 800 }}>{label}</div>
    {items.map((v, i) => <TileIn key={i} v={v} s={s + i * step} />)}
  </Sh>
);
const TileIn: React.FC<{ v: string; s: number }> = ({ v, s }) => {
  const f = useCurrentFrame();
  const o = ease(f, s, 8);
  return <div style={{ opacity: o, transform: `scale(${0.6 + 0.4 * o})` }}><Tile n={v} color={v === '2' ? VIO : v === '5' ? AMB : RED} w={70} h={70} size={48} /></div>;
};
const Sol1Stop: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Tape x={240} y={135} text="0.35" n={4} mode="torn" ok s={L(scene, 0, 0.3)} />
      <Sh s={L(scene, 0, 0.5)} x={560} y={140}><Chip color={C.blue}>stops when?</Chip></Sh>
      <Eq s={L(scene, 1, 0.3)} x={1350} y={140} tex={T`\dfrac{?}{10},\ \dfrac{?}{100},\ \dfrac{?}{1000},\ \dots`} size={64} />
      <Tiles label="10 =" items={['2', '5']} x={110} y={385} s={L(scene, 2, 0.1)} />
      <Tiles label="100 =" items={['2', '2', '5', '5']} x={110} y={465} s={L(scene, 2, 0.4)} />
      <Tiles label="1000 =" items={['2', '2', '2', '5', '5', '5']} x={110} y={545} s={L(scene, 2, 0.7)} />
      <Eq s={L(scene, 3, 0.1)} x={90} y={630} c={false} tex={T`\dfrac7{20}=\dfrac{7\times5}{20\times5}=\dfrac{35}{100}=0.35`} size={56} />
      <Tiles label="20 =" items={['2', '2', '5']} x={1100} y={385} s={L(scene, 3, 0.2)} />
      <Sh s={L(scene, 3, 0.6)} x={1100} y={465}><Txt size={48} color={GREY}>match the twos and fives</Txt></Sh>
      <Sh s={L(scene, 4, 0.1)} x={1100} y={540} gap={12}>
        <Tile n="3" color={RED} w={70} h={70} size={48} /><Tile n="7" color={RED} w={70} h={70} size={48} />
      </Sh>
      <Sh s={L(scene, 4, 0.4)} x={1100} y={625}><Chip color={RED} size={48}>never divide 10, 100, 1000</Chip></Sh>
    </>
  );
};

// ============================================================ sol1-surprise
const Surprise: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l0 = L(scene, 0), l1 = L(scene, 1);
  const k = (a: number) => Math.max(1, Math.floor((f - a) / 4));
  return (
    <>
      <Eq s={l0} e={l1} x={80} y={140} c={false} tex={T`\dfrac{1}{${bad('3')}}=`} size={64} />
      <Tape x={330} y={150} text="0.3333333333333333333" n={k(l0)} mode="run" s={l0} e={l1} />
      <Eq s={l0 + 20} e={l1} x={80} y={330} c={false} tex={T`\dfrac16=`} size={64} />
      <Tape x={330} y={340} text="0.1666666666666666666" n={k(l0 + 20)} mode="run" s={l0 + 20} e={l1} />
      <Eq s={l1 + 10} y={130} tex={T`\dfrac{1}{${bad('3')}}+\dfrac16=\dfrac26+\dfrac16=\dfrac36=\dfrac12`} size={68} />
      <Eq s={l1 + 40} x={300} y={330} c={false} tex={T`\dfrac12=`} size={64} />
      <Tape x={470} y={340} text="0.5" n={3} mode="torn" ok s={l1 + 40} />
      <Eq s={L(scene, 2, 0.1)} x={300} y={560} c={false} tex={QEXPR} size={72} />
      <Sh s={L(scene, 2, 0.4)} x={900} y={580}><Chip color={RED} solid size={56}>3 ?</Chip></Sh>
    </>
  );
};

// ============================================================ sol1-stuck
const Stuck: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l2 = L(scene, 2);
  const x0 = 540, pitch = 130;
  const nums = [12, 13, 14, 15, 16, 17, 18];
  const red = (v: number) => v % 3 === 0;
  const steps = [12, 13, 14, 15, 16];
  const idx = steps.reduce((a, _, i) => (f >= l2 + Math.round(scene.lines[2].frames * (0.1 + 0.17 * i)) ? i : a), -1);
  const bx = x0 + (steps[Math.max(0, idx)] - 12) * pitch;
  return (
    <>
      <Eq s={L(scene, 0, 0.1)} y={125} tex={T`\dfrac1n+\dfrac1{n+2}=\dfrac{n+(n+2)}{n\times(n+2)}`} size={60} />
      {nums.map((v, i) => {
        const isRed = red(v) && f >= l2;
        return (
          <Sh key={v} s={L(scene, 1, 0.05 + i * 0.06)} x={x0 + i * pitch} y={300}>
            <div style={{ width: 112, height: 90, borderRadius: 16, background: isRed ? RED : '#fff', color: isRed ? '#fff' : INK, border: `4px solid ${isRed ? RED : '#d5d9e6'}`, boxSizing: 'border-box', fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{v}</div>
          </Sh>
        );
      })}
      <Sh s={L(scene, 1, 0.3)} e={l2} x={960} y={420} c><Chip color={C.blue} size={48}>n or n + 2</Chip></Sh>
      <Sh s={L(scene, 1, 0.55)} e={l2} x={1470} y={305} gap={14}><Tile n="3" color={RED} /><Txt size={48} color={RED}>lands on one</Txt></Sh>
      <Sh s={l2 + 6} x={0} y={0}>
        <svg width={1920} height={500} style={{ position: 'absolute', left: 0, top: 0 }}>
          <path d={`M${bx} 405 v24 h${2 * pitch + 112} v-24`} stroke={GRN} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </Sh>
      <Sh s={l2 + 6} x={960} y={445} c><Txt size={48} color={GRN}>2 apart: never red at both ends</Txt></Sh>
      <Sh s={L(scene, 3, 0.05)} x={120} y={515} gap={22}>
        <Chip color={RED} size={48}>multiple of 3</Chip><Txt size={56}>+</Txt>
        <Chip color={GREY} size={48}>not a multiple of 3</Chip><Txt size={56}>→</Txt>
        <Chip color={GREY} size={48} solid>not a multiple of 3</Chip>
      </Sh>
      <Sh s={L(scene, 3, 0.4)} e={L(scene, 4)} x={90} y={585}><Txt size={48} color={GREY}>example</Txt></Sh>
      <Eq s={L(scene, 3, 0.45)} e={L(scene, 4)} x={90} y={620} c={false} tex={T`n=4:\ \dfrac14+\dfrac16=\dfrac{4+6}{4\times6}=\dfrac{10}{24}=\dfrac5{12}`} size={56} />
      <Sh s={L(scene, 4, 0.1)} e={L(scene, 5)} x={1180} y={650} gap={20}>
        <Tile n="3" color={RED} w={90} h={90} /><Lock /><Txt size={48} color={RED}>still in 12</Txt>
      </Sh>
      <Tape x={1180} y={750} text="0.4166666666666666666" n={Math.max(1, Math.floor((f - L(scene, 4, 0.2)) / 4))} mode="run" size={56} s={L(scene, 4, 0.2)} e={L(scene, 5)} />
      <Sh s={L(scene, 5, 0.05)} x={120} y={660} gap={26}>
        {['7', '11', '13'].map((v) => (<div key={v} style={{ display: 'flex', alignItems: 'center', gap: 8 }}><Tile n={v} color={RED} w={100} h={90} /><Lock size={56} /></div>))}
        <Chip color={INK} size={48}>further apart than 2</Chip>
      </Sh>
    </>
  );
};

// ============================================================ sol1-list
const ROWS = [
  [1, 2, 4, 8, 16, 32, 64, 128, 256, 512],
  [5, 10, 20, 40, 80, 160, 320, 640],
  [25, 50, 100, 200, 400, 800],
  [125, 250, 500, 1000],
  [625],
];
const SORTED = ROWS.flat().sort((a, b) => a - b);
const Cell: React.FC<{ x: number; y: number; v: number; s: number; e?: number; color?: string; w?: number }> = ({ x, y, v, s, e, color = INK, w = 130 }) => (
  <Sh s={s} e={e} x={x - w / 2} y={y}><div style={{ width: w, textAlign: 'center', fontSize: 52, fontWeight: 900, color }}>{v}</div></Sh>
);
const List: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l3 = L(scene, 3);
  const sx = (i: number) => 200 + (i % 10) * 160;
  const sy = (i: number) => 305 + Math.floor(i / 10) * 130;
  const arc = (i: number, j: number, s: number) => {
    const p = ease(f, s, 14);
    const a = sx(i), b = sx(j), y = sy(i) - 6;
    return (
      <g key={i}>
        <path d={`M${a} ${y} Q${(a + b) / 2} ${y - 80} ${b} ${y}`} stroke={GRN} strokeWidth={8} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
        {p > 0.8 && <text x={(a + b) / 2} y={y - 50} textAnchor="middle" fontSize={50} fontWeight={900} fill={GRN}>+2</text>}
      </g>
    );
  };
  const gaps = [[5, 6], [6, 7], [7, 8], [8, 9]]; // 10→16→20→25→32
  const gapTxt = SORTED;
  return (
    <>
      <Sh s={L(scene, 0, 0.05)} x={1130} y={125} c gap={18}>
        <Chip color={GRN} size={48}>friendly = only 2s and 5s</Chip>
        <Txt size={48}>both</Txt><Tex tex="n" size={56} /><Txt size={48}>and</Txt><Tex tex="n+2" size={56} />
      </Sh>
      {ROWS.map((row, r) => {
        const y = 290 + r * 80;
        return row.map((v, j) => {
          const s = r === 0 ? L(scene, 1, 0.05 + j * 0.08) : L(scene, 2, 0.03 + (r * 4 + j) * 0.03);
          const x = 190 + j * 150;
          return (
            <span key={`${r}-${j}`}>
              <Cell x={x} y={y} v={v} s={s} e={l3} color={r === 0 ? VIO : INK} />
              {j < row.length - 1 && <Sh s={s + 6} e={l3} x={x + 56} y={y + 4}><div style={{ fontSize: 40, color: GREY, fontWeight: 900 }}>›</div></Sh>}
            </span>
          );
        });
      })}
      <Sh s={L(scene, 1, 0.8)} e={l3} x={1700} y={294}><Chip color={VIO} size={48}>×2</Chip></Sh>
      {SORTED.map((v, i) => (<Cell key={v} x={sx(i)} y={sy(i)} v={v} s={l3 + 6 + i * 3} />))}
      <Sh s={l3 + 100} x={1560} y={215}><Txt size={48} color={GREY}>29 numbers</Txt></Sh>
      <Sh s={L(scene, 4, 0)} x={0} y={0}>
        <svg width={1920} height={700} style={{ position: 'absolute', left: 0, top: 0 }}>
          {arc(1, 2, L(scene, 4, 0.1))}
          {arc(4, 5, L(scene, 4, 0.55))}
        </svg>
      </Sh>
      {gaps.map(([i, j], k) => (
        <Cell key={k} x={(sx(i) + sx(j)) / 2} y={sy(i) + 58} v={gapTxt[j] - gapTxt[i]} s={L(scene, 5, 0.05 + k * 0.1)} color={RED} w={100} />
      ))}
      <Cell x={(sx(15 % 10) + sx(16 % 10)) / 2} y={sy(15) + 58} v={3} s={L(scene, 5, 0.6)} color={AMB} w={100} />
      <Sh s={L(scene, 5, 0.65)} x={960} y={690} c><Chip color={AMB} size={50}>125 → 128: gap 3, just misses</Chip></Sh>
    </>
  );
};

// ============================================================ sol1-answer
const Answer1: SceneComponent = ({ scene }) => (
  <>
    <Eq s={L(scene, 0, 0.1)} y={110} tex={T`\dfrac12+\dfrac14=\dfrac34=0.75`} size={68} />
    <Tape x={300} y={265} text="0.75" n={4} mode="torn" ok s={L(scene, 0, 0.6)} />
    <Eq s={L(scene, 1, 0.1)} y={400} tex={T`\dfrac18+\dfrac1{10}=\dfrac{5+4}{40}=\dfrac9{40}=0.225`} size={68} />
    <Tape x={300} y={585} text="0.225" n={5} mode="torn" ok s={L(scene, 1, 0.6)} />
    <ChoiceRow x={560} y={735} start={() => -99} green={1} greenT={endOf(scene, 2)} />
    <Badge x={1650} y={290} value="B" start={endOf(scene, 2)} />
  </>
);

// ============================================================ sol2-odd
const Odd: SceneComponent = ({ scene }) => {
  const vals = [1, 5, 25, 125, 625];
  const cx = (i: number) => 300 + i * 330;
  const l3 = L(scene, 3);
  return (
    <>
      <Sh s={L(scene, 0, 0.1)} x={0} y={0}>
        <svg width={1920} height={900} style={{ position: 'absolute', left: 0, top: 0 }}>
          <rect x={80} y={120} width={1760} height={540} rx={30} fill="#fff" stroke="#d5d9e6" strokeWidth={4} />
          <rect x={80} y={690} width={1760} height={120} rx={30} fill="none" stroke="#d5d9e6" strokeWidth={4} strokeDasharray="14 12" />
        </svg>
      </Sh>
      <Sh s={L(scene, 0, 0.2)} x={120} y={140}><Chip color={C.blue} size={50}>n odd</Chip></Sh>
      <Sh s={L(scene, 0, 0.5)} x={120} y={710}><Chip color={GREY} size={50}>n even</Chip></Sh>
      <Sh s={L(scene, 1, 0.1)} x={440} y={140} gap={18}>
        <Tex tex="n" size={64} /><Chip color={GRN} size={48}>odd</Chip><Tex tex="n+2" size={64} /><Chip color={GRN} size={48}>odd</Chip>
        <div style={{ width: 30 }} /><Tile n="2" color={VIO} struck /><Txt size={48} color={RED}>no 2s</Txt>
      </Sh>
      {vals.map((v, i) => (
        <Sh key={v} s={L(scene, 2, 0.1 + i * 0.13)} x={cx(i) - 80} y={320}><div style={{ width: 160 }}><Tile n={String(v)} color={AMB} w={160} h={96} size={60} /></div></Sh>
      ))}
      {[4, 20, 100, 500].map((g, i) => (
        <Cell key={g} x={(cx(i) + cx(i + 1)) / 2} y={440} v={g} s={l3 + i * 14} color={INK} w={140} />
      ))}
      <Sh s={l3 + 70} x={960} y={540} c><Chip color={GRN} size={50}>never 2 → odd lane: 0</Chip></Sh>
    </>
  );
};

// ============================================================ sol2-even
const Door: React.FC<{ label: string; color: string }> = ({ label, color }) => (
  <div style={{ width: 130, height: 170, borderRadius: '65px 65px 8px 8px', background: color, border: '5px solid #3a4268', boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 48, fontWeight: 900 }}>{label}</div>
);
const RowItem: React.FC<{ s: number; e?: number; y: number; head: string; parts: { t: string; ok: boolean }[] }> = ({ s, e, y, head, parts }) => (
  <Sh s={s} e={e} x={120} y={y} gap={18}>
    <div style={{ width: 150, fontSize: 56, fontWeight: 900, textAlign: 'right' }}>{head}</div><Txt size={48}>next to it:</Txt>
    {parts.map((p, i) => (<div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10 }}><Txt size={52}>{p.t}</Txt>{p.ok ? <Tick /> : <Cross />}</div>))}
  </Sh>
);
const Even: SceneComponent = ({ scene }) => {
  const l6 = L(scene, 6);
  return (
    <>
      <Eq s={L(scene, 0, 0.1)} x={120} y={130} c={false} tex={T`n,\ n+2\ \xrightarrow{\ \div2\ }\ m,\ m+1`} size={60} />
      <Sh s={L(scene, 0, 0.5)} x={200} y={260} gap={26}><Door label="m" color={C.blue} /><Door label="m+1" color={VIO} /></Sh>
      <Sh s={L(scene, 1, 0.1)} x={760} y={210}><Txt size={48}>the odd door:</Txt></Sh>
      {[1, 5, 25, 125].map((v, i) => (
        <Sh key={v} s={L(scene, 1, 0.3 + i * 0.12)} x={760 + i * 200} y={270}><Tile n={String(v)} color={AMB} w={170} h={90} size={56} /></Sh>
      ))}
      <Sh s={L(scene, 2, 0.1)} x={1560} y={270}><Tile n="625" color={AMB} w={170} h={90} size={56} struck /></Sh>
      <Eq s={L(scene, 2, 0.45)} x={760} y={375} c={false} tex={T`1002\div2=501`} size={56} />
      <RowItem s={L(scene, 3, 0.1)} e={l6} y={470} head="1" parts={[{ t: '2', ok: true }]} />
      <RowItem s={L(scene, 3, 0.45)} e={l6} y={555} head="5" parts={[{ t: '4', ok: true }, { t: '6 = 2×3', ok: false }]} />
      <RowItem s={L(scene, 4, 0.1)} e={l6} y={640} head="25" parts={[{ t: '24 = 8×3', ok: false }, { t: '26 = 2×13', ok: false }]} />
      <RowItem s={L(scene, 5, 0.1)} e={l6} y={725} head="125" parts={[{ t: '124 = 4×31', ok: false }, { t: '126 = 18×7', ok: false }]} />
      <Eq s={l6 + 5} x={620} y={475} tex={T`(1,2)\times2\to(2,4)`} size={64} />
      <Eq s={l6 + 25} x={620} y={575} tex={T`(4,5)\times2\to(8,10)`} size={64} />
      <Sh s={l6 + 45} x={620} y={662} c><Chip color={GRN} size={50}>n = 2, n = 8</Chip></Sh>
      <Badge x={1560} y={560} value="B" start={endOf(scene, 6)} />
      <Sh s={L(scene, 7, 0.1)} x={130} y={772}><Chip color={C.blue} size={44}>short list → write it out</Chip></Sh>
      <Sh s={L(scene, 7, 0.5)} x={900} y={772}><Chip color={VIO} size={48}>huge range → odd or even</Chip></Sh>
    </>
  );
};

// ============================================================ traps
const TCard: React.FC<{ s: number; x: number; y: number; head: string; sub: string; children: React.ReactNode }> = ({ s, x, y, head, sub, children }) => (
  <Sh s={s} x={x} y={y}>
    <div style={{ width: 880, height: 340, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 30px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', border: `4px solid ${RED}`, display: 'flex', flexDirection: 'column', gap: 8 }}>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 18 }}>
        <div style={{ fontSize: 56, fontWeight: 900, color: RED }}>{head}</div>
        <div style={{ fontSize: 38, fontWeight: 700, color: GREY }}>{sub}</div>
      </div>
      {children}
    </div>
  </Sh>
);
const Ln: React.FC<{ children: React.ReactNode }> = ({ children }) => <div style={{ display: 'flex', alignItems: 'center', gap: 14, fontSize: 48, fontWeight: 800 }}>{children}</div>;
const Traps: SceneComponent = ({ scene }) => (
  <>
    <TCard s={L(scene, 0, 0.05)} x={80} y={130} head="A · 1" sub="you'd get this if you stop at n = 2">
      <Ln><Tex tex="n=2" size={56} /><Tick size={46} /><Txt>stopped looking</Txt></Ln>
      <Ln><Tex tex="n=8" size={56} color={AMB} /><Tick size={46} /><Txt color={AMB}>missed!</Txt></Ln>
    </TCard>
    <TCard s={L(scene, 1, 0.05)} x={980} y={130} head="C · 3" sub="you'd get this if you let in n = 1">
      <Tex tex={T`n=1,\ 2,\ 8`} size={52} />
      <Ln><Tex tex={T`n=1:\ \dfrac11+\dfrac13=1.333\ldots`} size={48} /><Cross size={46} /></Ln>
    </TCard>
    <TCard s={L(scene, 2, 0.05)} x={80} y={490} head="D · 4" sub="you'd get this if you count gap-1 pairs">
      <Ln><Tex tex="(2,4)" size={48} /><Tick size={40} /><Tex tex="(8,10)" size={48} /><Tick size={40} /><Tex tex="2+2=4" size={48} /></Ln>
      <Ln><Tex tex="(1,2)" size={48} /><Cross size={40} /><Txt size={48}>gap 1</Txt><Tex tex="(4,5)" size={48} /><Cross size={40} /><Txt size={48}>gap 1</Txt></Ln>
    </TCard>
    <TCard s={L(scene, 3, 0.05)} x={980} y={490} head="E · 5" sub="you'd get this if you skip n + 2">
      <Ln>{[1, 2, 4, 5, 8].map((v) => <div key={v} style={{ width: 150, textAlign: 'center' }}>{v}</div>)}</Ln>
      <Ln>{[3, 4, 6, 7, 10].map((v) => <div key={v} style={{ width: 150, textAlign: 'center', color: GREY }}>{v}</div>)}</Ln>
      <Ln>{[0, 1, 0, 0, 1].map((ok, i) => <div key={i} style={{ width: 150, display: 'flex', justifyContent: 'center' }}>{ok ? <Tick size={46} /> : <Cross size={46} />}</div>)}</Ln>
    </TCard>
  </>
);

// ============================================================ variant
const VEXPR = T`\dfrac{1}{n}+\dfrac{1}{n+\textcolor{#f59f0a}{4}}`;
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Eq s={L(scene, 0, 0.1)} y={150} tex={VEXPR} size={100} />
    <Eq s={L(scene, 1, 0.1)} y={470} tex={T`1\le n\le 1000`} size={72} />
    <Sh s={L(scene, 1, 0.5)} x={960} y={630} c><Chip color={VIO} size={58}>How many n give a terminating decimal?</Chip></Sh>
  </>
);
const Try2: SceneComponent = ({ scene }) => (
  <>
    <Card x={90} y={200} w={1100}>
      <Tex tex={VEXPR} size={80} />
      <Tex tex={T`1\le n\le 1000`} size={60} />
      <Txt size={50}>How many n give a terminating decimal?</Txt>
    </Card>
    <Countdown scene={scene} seconds={5} x={1560} y={560} tick={TICK} />
  </>
);

// ============================================================ variant-answer
const VAnswer: SceneComponent = ({ scene }) => {
  const l1 = L(scene, 1), l2 = L(scene, 2), l3 = L(scene, 3);
  const vals = [1, 5, 25, 125, 625];
  const cx = (i: number) => 330 + i * 300;
  return (
    <>
      <Eq s={L(scene, 0, 0.05)} e={l1} y={110} tex={T`\dfrac{n+(n+4)}{n\times(n+4)}`} size={68} />
      <Sh s={L(scene, 0, 0.3)} e={l1} x={300} y={330} gap={40}>
        {['3', '7', '11'].map((v) => (<div key={v} style={{ display: 'flex', alignItems: 'center', gap: 8 }}><Tile n={v} color={RED} w={110} h={90} /><Lock size={60} /></div>))}
      </Sh>
      <Sh s={L(scene, 0, 0.6)} e={l1} x={960} y={500} c><Chip color={GRN} size={48}>gap 4 = 2×2: only 2 can divide both</Chip></Sh>
      {vals.map((v, i) => (
        <Sh key={v} s={l1 + 4 + i * 4} e={l2} x={cx(i) - 70} y={250}><Tile n={String(v)} color={AMB} w={140} h={90} size={56} /></Sh>
      ))}
      <Sh s={l1 + 30} e={l2} x={0} y={0}>
        <svg width={1920} height={500} style={{ position: 'absolute', left: 0, top: 0 }}>
          <path d={`M${cx(0)} 240 Q${(cx(0) + cx(1)) / 2} 160 ${cx(1)} 240`} stroke={GRN} strokeWidth={8} fill="none" strokeLinecap="round" />
          <text x={(cx(0) + cx(1)) / 2} y={185} textAnchor="middle" fontSize={50} fontWeight={900} fill={GRN}>+4</text>
        </svg>
      </Sh>
      <Eq s={l1 + 45} e={l2} y={430} tex={T`\dfrac11+\dfrac15=1.2`} size={72} />
      <Sh s={l2 + 5} x={960} y={125} c gap={24}><Txt size={48}>halves:</Txt><Tex tex="(2,4)" size={64} /><Tex tex="(8,10)" size={64} /></Sh>
      <Sh s={l3 + 55} x={1450} y={345} c gap={24}><Txt size={48}>odd:</Txt><Tex tex="(1,5)" size={64} /></Sh>
      <Sh s={l3 + 5} x={960} y={240} c gap={24}><Txt size={48}>double:</Txt><Tex tex="(4,8)" size={64} /><Tex tex="(16,20)" size={64} /></Sh>
      <Eq s={l3 + 30} x={90} y={325} c={false} tex={T`\dfrac14+\dfrac18=0.375`} size={68} />
      <Eq s={l3 + 55} x={90} y={525} c={false} tex={T`\dfrac1{16}+\dfrac1{20}=0.1125`} size={68} />
      <Sh s={l3 + 80} x={90} y={720}><Chip color={GRN} size={52}>n = 1, 4, 16</Chip></Sh>
      <Badge x={1600} y={560} value="3" start={endOf(scene, 3)} />
    </>
  );
};

// ============================================================ recap
const Recap: SceneComponent = ({ scene }) => (
  <>
    <Tape x={140} y={140} text="0.75" n={4} mode="torn" ok s={L(scene, 0, 0.1)} />
    <Sh s={L(scene, 0, 0.2)} x={700} y={160}><Chip color={GRN} size={48}>bottom: only 2s and 5s</Chip></Sh>
    <Tape x={700} y={310} text="0.4166666666666666666" n={20} mode="run" s={L(scene, 0, 0.55)} size={64} />
    <Sh s={L(scene, 0, 0.7)} x={140} y={305}><Tile n="3" color={RED} w={90} h={90} /></Sh>
    <Sh s={L(scene, 0, 0.8)} x={250} y={320}><Txt size={48} color={RED}>a 3 in the bottom</Txt></Sh>
    <Eq s={L(scene, 1, 0.1)} x={90} y={480} c={false} tex={T`\dfrac{1}{${bad('3')}}+\dfrac16=\dfrac12`} size={64} />
    <Sh s={L(scene, 1, 0.3)} x={160} y={680}><Chip color={GRN} size={50}>cancelled</Chip></Sh>
    <Eq s={L(scene, 1, 0.5)} x={1000} y={480} c={false} tex={T`\dfrac14+\dfrac16=\dfrac{5}{12}`} size={64} />
    <Sh s={L(scene, 1, 0.7)} x={1100} y={680}><Chip color={RED} size={50}>stuck</Chip></Sh>
    <SignOff start={at(scene, 2, 0.1)} text="Happy solving!" />
  </>
);

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-stop': Sol1Stop,
  'sol1-surprise': Surprise,
  'sol1-stuck': Stuck,
  'sol1-list': List,
  'sol1-answer': Answer1,
  'sol2-odd': Odd,
  'sol2-even': Even,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: import('../../lib/Explainer').Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

/** Thumb: the printer showing 1/n + 1/(n+2), tape running off the right edge. No answer, no choices. */
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Will It', <span key="b" style={{ color: RED }}>Stop?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 460 }}>
      <Tape x={330} y={165} text="0.5333333333333" n={13} mode="run" size={64} />
      <Printer x={0} y={90} tex={QEXPR} />
    </div>
  </ThumbFrame>
);
