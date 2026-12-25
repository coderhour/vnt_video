import { useCurrentFrame } from 'remotion';
import { ease, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Badge, Card, Chime, Chip, endOf, INK, L, Lbl, Opaque, Row, Strip, SvgFull, T, TICK, tv, VIO, win, OK, RED, cxOf } from './parts';
import { Arrow, Choices5, Cross, PCOL, PatchRow, Quilt, Rect, Ring, Sq, Tick, V40 } from './quilt';
import { fib, Fs } from './scenes';

const MUTED = C.muted;
const SLATE = '#5b6b8a';
const EVEN = '#dfe5f0';
const F = (p: string | number) => T`F_{${tv(p)}}`;
const BOX: React.CSSProperties = { position: 'absolute', boxSizing: 'border-box', background: '#fff', borderRadius: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900 };

// ============================================================ sol1-five
const Slot: React.FC<{ i: number; start: number; green?: boolean; children: React.ReactNode; ring?: number }> = ({ i, start, green, children, ring }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10);
  if (o <= 0) return null;
  const rg = ring !== undefined ? ease(f, ring, 10) : 0;
  return (
    <div style={{ ...BOX, left: 100 + i * 210, top: 380, width: 190, height: 150, opacity: o, transform: `translateY(${(1 - o) * 14}px)`, border: `${6 + 3 * rg}px solid ${rg > 0 ? OK : green ? OK : C.line}`, background: green ? 'rgba(12,194,129,0.14)' : '#fff', boxShadow: rg > 0 ? `0 0 ${24 * rg}px ${OK}` : '0 4px 12px rgba(30,40,80,0.07)', textAlign: 'center', fontSize: 38, lineHeight: 1.1, color: INK }}>{children}</div>
  );
};
export const Five: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => L(scene, i, t);
  const hlS = (n: number): [number, string] => [l(0, 0.4 + 0.22 * (n / 5 - 1)), OK];
  const items = fib(15, 0, 2).map((it, i) => ({ ...it, hl: (i + 1) % 5 === 0 ? hlS(i + 1) : undefined }));
  return (
    <>
      <Strip x={90} y={130} items={items} />
      <SvgFull>{[5, 10, 15].map((n, k) => <Ring key={n} x={cxOf(90, n - 1)} y={250} r={62} start={l(0, 0.4 + 0.22 * k)} />)}</SvgFull>
      <Slot i={0} start={l(1, 0.6)} green>multiple of 5</Slot>
      <Slot i={1} start={l(1, 0.8)}><Tex tex="x" size={72} /></Slot>
      <Slot i={2} start={l(2, 0.45)}><Tex tex="x" size={72} /></Slot>
      <Slot i={3} start={l(2, 0.6)}><Tex tex="2x" size={72} /></Slot>
      <Slot i={4} start={l(2, 0.74)}><Tex tex="3x" size={72} /></Slot>
      <Slot i={5} start={l(2, 0.88)} ring={l(4, 0.1)}><Tex tex="5x" size={72} /></Slot>
      <Row x={430} y={560} tex={T`x+{\color{#9aa1b2}\text{(multiple of 5)}}`} size={50} start={l(2, 0.55)} end={l(3, 0)} />
      <Row x={110} y={640} tex={T`8\div5:\ \text{remainder }3`} size={54} start={l(3, 0.25)} end={l(4, 0)} />
      <Row x={110} y={730} tex={T`8+10=18,\ 18\div5:\ \text{remainder }3`} size={54} start={l(3, 0.6)} end={l(4, 0)} />
      <SvgFull><Arrow d="M1245 548 C1245 650 195 650 195 566" color={OK} start={l(4, 0.3)} head={[195, 556, 0]} /></SvgFull>
      <Chip x={560} y={590} start={l(4, 0.5)} color={OK} size={46}>5 places</Chip>
      <Row x={110} y={665} tex={T`100=5\times20\ \Rightarrow\ ${F(100)}`} size={60} start={l(5, 0.1)} />
      <Chip x={110} y={755} start={l(5, 0.55)} color={OK} solid size={46}>multiple of 5 → ends in 0 or 5</Chip>
    </>
  );
};

// ============================================================ sol1-odd
const PAR = [1, 1, 2, 3, 5, 8, 13, 21, 34].map((v) => v % 2 === 0);
export const Odd: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const ts = [0.25, 0.33, 0.41, 0.55, 0.63, 0.71, 0.85, 0.9, 0.95];
  const vals = [1, 1, 2, 3, 5, 8, 13, 21, 34];
  return (
    <>
      {vals.map((v, i) => {
        const o = ease(f, 2 + i * 2, 8);
        const p = ease(f, l(0, ts[i]), 10);
        return (
          <div key={i} style={{ position: 'absolute', left: 120 + i * 116, top: 130, width: 100, opacity: o }}>
            <div style={{ margin: '0 auto 8px', width: 62, height: 62, borderRadius: '50%', background: VIO, color: '#fff', fontSize: 38, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{i + 1}</div>
            <div style={{ ...BOX, position: 'relative', width: 100, height: 100, border: `5px solid ${C.line}`, background: PAR[i] ? `rgba(223,229,240,${p})` : '#fff', fontSize: 58, color: INK }}>{v}</div>
            <div style={{ textAlign: 'center', fontSize: 40, fontWeight: 800, color: MUTED, opacity: p, marginTop: 6 }}>{PAR[i] ? 'even' : 'odd'}</div>
          </div>
        );
      })}
      <SvgFull>{[3, 6, 9].map((n, k) => <Ring key={n} x={120 + (n - 1) * 116 + 50} y={250} r={62} color={SLATE} start={l(1, 0.5 + 0.12 * k)} />)}</SvgFull>
      <Row x={120} y={400} tex={T`\text{odd}+\text{odd}=\text{even}`} size={60} start={l(1, 0.12)} />
      <Row x={120} y={480} tex={T`\text{odd}+\text{even}=\text{odd}`} size={60} start={l(1, 0.3)} />
      <Row x={120} y={570} tex={T`100=3\times33+1`} size={58} start={l(2, 0.2)} />
      <Row x={120} y={650} tex={T`101=3\times33+2`} size={58} start={l(2, 0.5)} />
      <Rect x={1500} y={285} w={350} h={190} start={l(2, 0.4)}>area</Rect>
      <Chip x={1500} y={170} start={l(2, 0.8)} color={SLATE} size={44}><Tex tex={F(101)} size={52} /> odd</Chip>
      <Chip x={1190} y={345} start={l(2, 0.65)} color={SLATE} size={44}><Tex tex={F(100)} size={52} /> odd</Chip>
      <Chip x={1220} y={510} start={l(3, 0.15)} color={SLATE} size={46}>odd × odd = odd</Chip>
      <Chip x={1150} y={615} start={l(3, 0.55)} color={OK} solid size={46}>multiple of 5</Chip>
      <Opaque start={l(4, 0.1)}>
        <div style={{ position: 'absolute', left: 120, top: 760, fontSize: 60, fontWeight: 900, whiteSpace: 'nowrap' }}>ends in <span style={{ color: RED, textDecoration: 'line-through' }}>0</span> or 5</div>
        <Chip x={600} y={760} start={l(4, 0.3)} color={SLATE} size={40}>0 is even</Chip>
      </Opaque>
      <Badge x={1715} y={755} value="C) 5" start={endOf(scene, 4)} />
      <Chime start={endOf(scene, 4)} />
    </>
  );
};

// ============================================================ digit grid
const D = '112358314594370774156178538190998752796516730336954932572910';
const cell = (n: number) => ({ l: 120 + 112 * ((n - 1) % 15), t: 190 + 145 * Math.floor((n - 1) / 15) });
const Grid: React.FC<{ st: (n: number) => number; drop?: number }> = ({ st, drop = -1 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {range(60).map((k) => {
        const n = k + 1;
        const { l, t } = cell(n);
        const p = ease(f, st(n), 8);
        return (
          <div key={n} style={{ ...BOX, left: l, top: t, width: 106, height: 126, border: `4px ${p > 0 ? 'solid' : 'dashed'} ${C.line}`, background: p > 0 ? '#fff' : 'transparent', flexDirection: 'column', justifyContent: 'flex-start' }}>
            <div style={{ fontSize: 28, color: VIO, marginTop: 6 }}>{n}</div>
            <div style={{ fontSize: 56, color: INK, opacity: p, transform: `translateY(${(1 - p) * (n === drop ? -60 : 12)}px)`, marginTop: 4 }}>{D[k]}</div>
          </div>
        );
      })}
    </>
  );
};
const CellRing: React.FC<{ n: number; start: number; end?: number; color?: string }> = ({ n, start, end, color = OK }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const { l, t } = cell(n);
  return <svg style={{ position: 'absolute', left: 0, top: 0, opacity: o }} width={1920} height={1080}><rect x={l - 7} y={t - 7} width={120} height={140} rx={20} fill="none" stroke={color} strokeWidth={9} /></svg>;
};
const Mini: React.FC<{ start: number; end?: number }> = ({ start, end }) => (
  <Row x={650} y={92} tex={T`${F(100)}\times ${F(101)}`} size={56} start={start} end={end} />
);

export const Loop: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => L(scene, i, t);
  const st = (n: number) => (n <= 6 ? l(1, 0.1 + 0.07 * (n - 1)) : n === 7 ? l(1, 0.86) : l(2, 0.05 + 0.65 * ((n - 8) / 52)));
  return (
    <>
      <Mini start={4} end={l(3, 0.5)} />
      <Grid st={st} drop={7} />
      <Row x={1020} y={85} tex={T`5+8=13`} size={60} start={l(1, 0.45)} end={l(1, 0.7)} />
      <Row x={1020} y={85} tex={T`5+8={\color{#c5c9d6}1}3`} size={60} start={l(1, 0.7)} end={l(2, 0)} />
      <CellRing n={60} start={l(2, 0.78)} />
      <Chip x={120} y={762} start={l(2, 0.88)} color={OK} size={40}>places 61, 62 → 1, 1</Chip>
      <SvgFull><Arrow d="M150 765 C30 755 30 265 108 254" color={OK} start={l(3, 0.15)} head={[110, 253, 90]} /></SvgFull>
      <Chip x={1020} y={85} start={l(3, 0.5)} color={VIO} solid size={52}>loop = 60 places</Chip>
    </>
  );
};

export const End: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => L(scene, i, t);
  return (
    <>
      <Opaque start={-30} end={l(3, 0)}>
        <Mini start={-30} />
        <Grid st={() => -30} />
        <Row x={1020} y={85} tex={T`100-60=40`} size={60} start={l(0, 0.05)} end={l(1, 0)} />
        <Row x={1020} y={85} tex={T`101-60=41`} size={60} start={l(1, 0.05)} end={l(2, 0)} />
        <Row x={1020} y={85} tex={T`5\times1=5`} size={60} start={l(2, 0.1)} />
        <CellRing n={40} start={l(0, 0.3)} />
        <CellRing n={41} start={l(1, 0.3)} />
        <Row x={120} y={775} tex={T`${F(100)}\text{ ends in }5`} size={52} start={l(0, 0.6)} />
        <Row x={760} y={775} tex={T`${F(101)}\text{ ends in }1`} size={52} start={l(1, 0.6)} />
        <Tick x={1410} y={115} start={l(2, 0.55)} />
      </Opaque>
      <Chime start={endOf(scene, 2)} />
      <Card x={200} y={250} w={1500} start={l(3, 0.15)} color={VIO} size={58}><b>Loop of 60:</b> works for any place</Card>
      <Card x={200} y={450} w={1500} start={l(3, 0.55)} color={OK} size={58}><b>Fives and odds:</b> try it first, quicker</Card>
    </>
  );
};

// ============================================================ traps
export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const order = [0, 3, 4, 1];
  const lit = order.map((i, k) => ({ i, start: l(k, 0), end: l(k + 1, 0) }));
  const tot = ['1', '2', '6', '15', '40', '104'];
  return (
    <>
      <Choices5 x={150} y={135} w={230} size={46} lit={lit} start={() => 0} />
      {order.map((c, k) => <Cross key={c} x={150 + c * 252 + 218} y={143} start={l(k, 0.92)} size={52} />)}
      {/* A */}
      <Opaque start={l(0, 0.05)} end={l(1, 0)}>
        <Rect x={300} y={330} w={640} h={395} start={l(0, 0.1)}>area</Rect>
        <Row x={500} y={230} tex={F(101)} size={64} start={l(0, 0.2)} />
        <Row x={140} y={490} tex={F(100)} size={64} start={l(0, 0.2)} />
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}><line x1={300} y1={330} x2={940} y2={330} stroke={INK} strokeWidth={12} strokeLinecap="round" opacity={ease(f, l(0, 0.3), 8)} /></svg>
        <Row x={1010} y={330} tex={T`${F(101)}\text{ ends in }1`} size={64} start={l(0, 0.4)} />
        <Chip x={1010} y={450} start={l(0, 0.65)} color={RED} size={50}>one side ≠ area</Chip>
      </Opaque>
      {/* D */}
      <Opaque start={l(1, 0.05)} end={l(2, 0)}>
        <Row x={260} y={380} tex={T`{\color{#ef4343}5+1=6}`} size={100} start={l(1, 0.35)} />
        <Row x={1000} y={380} tex={T`{\color{#21c45d}5\times1=5}`} size={100} start={l(1, 0.7)} />
        <Lbl x={330} y={530} start={l(1, 0.4)} size={48} color={MUTED}>adding the digits</Lbl>
        <Lbl x={1010} y={530} start={l(1, 0.75)} size={48} color={MUTED}>multiplying the sides</Lbl>
      </Opaque>
      {/* E */}
      <Opaque start={l(2, 0.05)} end={l(3, 0)}>
        <Lbl x={150} y={380} start={l(2, 0.1)} size={64}>9 = biggest digit</Lbl>
        <Chip x={150} y={490} start={l(2, 0.3)} color={RED} size={48}>just a guess</Chip>
        <Lbl x={760} y={330} start={l(2, 0.45)} size={44} color={MUTED}>running totals</Lbl>
        {tot.map((t, i) => (
          <div key={i} style={{ ...BOX, left: 700 + i * 190, top: 400, width: 170, height: 110, border: `5px solid ${C.line}`, fontSize: 56, color: INK, opacity: ease(f, l(2, 0.5 + i * 0.07), 8) }}>
            {t.slice(0, -1)}<span style={{ color: VIO, textDecoration: 'underline' }}>{t.slice(-1)}</span>
          </div>
        ))}
        <Lbl x={760} y={540} start={l(2, 0.9)} size={50} color={VIO}>last digits jump around</Lbl>
      </Opaque>
      {/* B */}
      <Opaque start={l(3, 0.05)}>
        <Lbl x={250} y={300} start={l(3, 0.1)} size={60}>multiple of 5 → ends in 0 or 5</Lbl>
        {range(10).map((d) => {
          const good = d === 0 || d === 5;
          const bad = d === 3 || d === 9;
          const sp = bad ? ease(f, l(3, d === 3 ? 0.55 : 0.75), 10) : 0;
          return (
            <div key={d} style={{ ...BOX, left: 230 + d * 140, top: 420, width: 120, height: 130, border: `6px solid ${good ? OK : C.line}`, background: good ? 'rgba(12,194,129,0.14)' : '#fff', fontSize: 72, color: INK, opacity: ease(f, l(3, 0.2), 8) }}>
              {d}
              {sp > 0 && <svg style={{ position: 'absolute', left: 0, top: 0, opacity: sp }} width={108} height={118}><path d="M10 10 L98 108 M98 10 L10 108" stroke={RED} strokeWidth={9} strokeLinecap="round" /></svg>}
            </div>
          );
        })}
      </Opaque>
    </>
  );
};

// ============================================================ variant
export const Variant: SceneComponent = ({ scene }) => (
  <>
    <PatchRow n={6} starts={[0, 3, 6, 9, 12, 15]} labs={undefined} />
    <Chip x={240} y={330} start={L(scene, 0, 0.55)} color={VIO} solid size={60}>50 patches</Chip>
    <Row x={240} y={110} tex={T`${Fs(1)}+${Fs(2)}+\cdots+${Fs(50)}`} size={72} start={L(scene, 1, 0.3)} />
    <Lbl x={240} y={220} start={L(scene, 1, 0.65)} size={64} color={VIO}>last digit = ?</Lbl>
  </>
);
export const Try2: SceneComponent = ({ scene }) => (
  <>
    <Row x={110} y={260} tex={T`${Fs(1)}+${Fs(2)}+\cdots+${Fs(50)}`} size={84} start={0} />
    <Lbl x={110} y={420} start={4} size={84} color={VIO}>last digit = ?</Lbl>
    <Countdown scene={scene} seconds={5} x={1560} y={560} tick={TICK} />
  </>
);
export const VariantSol: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => L(scene, i, t);
  return (
    <>
      <Rect x={200} y={190} w={560} h={320} start={l(0, 0.1)}>50 patches</Rect>
      <Row x={430} y={100} tex={F(51)} size={60} start={l(0, 0.5)} />
      <Row x={60} y={310} tex={F(50)} size={60} start={l(0, 0.4)} />
      <Chip x={850} y={200} start={l(0, 0.7)} color={RED} size={44}>not to scale</Chip>
      <Row x={850} y={310} tex={T`50=5\times10`} size={68} start={l(1, 0.1)} />
      <Row x={850} y={420} tex={T`51=3\times17`} size={68} start={l(2, 0.1)} />
      <Lbl x={1280} y={430} start={l(2, 0.7)} size={44} color={MUTED}>(last time: odd)</Lbl>
      <Chip x={150} y={570} start={l(1, 0.6)} color={OK} size={44}><Tex tex={F(50)} size={52} /> multiple of 5</Chip>
      <Chip x={150} y={690} start={l(2, 0.4)} color={SLATE} size={44}><Tex tex={F(51)} size={52} /> even</Chip>
      <Row x={850} y={540} tex={T`5\times2=10`} size={72} start={l(3, 0.45)} />
      <Chip x={850} y={650} start={l(3, 0.7)} color={OK} solid size={48}>multiple of 10</Chip>
      <Badge x={1550} y={760} value="0" start={endOf(scene, 3)} />
      <Chime start={endOf(scene, 3)} />
    </>
  );
};

// ============================================================ recap
export const Recap: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => L(scene, i, t);
  const six = range(6).map((i) => ({ i, start: -30 }));
  const bx = (x: number, c: string, s: number) => <div style={{ ...BOX, left: x, top: 640, width: 120, height: 120, border: `6px solid ${c}`, fontSize: 64, color: c, opacity: ease(useCurrentFrame(), s, 10) }}>?</div>;
  return (
    <>
      <Opaque start={-30} end={l(2, 0)}>
        <Quilt view={V40} patches={six} />
        <Row x={700} y={250} tex={T`${Fs(1)}+\cdots+${Fs('n')}=F_{${tv('n')}}\times F_{${tv('n+1')}}`} size={64} start={l(0, 0.1)} />
        <Lbl x={700} y={520} start={l(1, 0.05)} size={46} color={MUTED}>last digits</Lbl>
        {bx(700, VIO, l(1, 0.1))}
        <Lbl x={850} y={655} start={l(1, 0.2)} size={72}>×</Lbl>
        {bx(950, VIO, l(1, 0.3))}
        {bx(1400, OK, l(1, 0.6))}
        <Lbl x={1550} y={662} start={l(1, 0.65)} size={46} color={OK}>area</Lbl>
        <SvgFull>
          <Arrow d="M760 636 C760 545 1460 545 1460 624" color={VIO} start={l(1, 0.5)} head={[1460, 626, 180]} />
          <Arrow d="M1080 700 C1180 700 1230 700 1385 700" color={VIO} start={l(1, 0.45)} head={[1392, 700, 90]} />
        </SvgFull>
      </Opaque>
      <SignOff start={l(2, 0.1)} text="Keep stitching ideas together!" />
    </>
  );
};

// ============================================================ thumb figure
export const ThumbFig: React.FC = () => {
  const u = 62, g = 24;
  const row1 = [1, 1, 2, 3];
  let x = 0;
  return (
    <svg width={640} height={560} viewBox="0 0 640 560">
      {row1.map((s, i) => {
        const l = x; x += s * u + g;
        return <Sq key={i} l={l} t={186 - s * u} w={s * u} color={PCOL[i]} lab={`${s}²`} labSize={s === 1 ? 36 : 48} />;
      })}
      <Sq l={0} t={210} w={5 * u} color={PCOL[4]} lab="5²" labSize={72} />
      {['… 100', 'patches'].map((t, i) => <text key={t} x={5 * u + 40} y={210 + 5 * u / 2 - 42 + i * 84} dominantBaseline="central" fontSize={72} fontWeight={900} fill={INK}>{t}</text>)}
    </svg>
  );
};
