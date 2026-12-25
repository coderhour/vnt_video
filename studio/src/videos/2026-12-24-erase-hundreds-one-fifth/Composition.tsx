import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-erase-hundreds-one-fifth';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GH = '#0cc281'; // hundreds part
const RV = '#7b61ff'; // the rest
const RED = C.red;
const OK = C.green;
const NEU = '#cfd4e2';
const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;
const num = (h: number, r: string) => T`${gc(h)}${vc(r)}`; // a number, hundreds digit green, rest violet

// ---------- building blocks ----------
type Part = [React.ReactNode, number];
/** Parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const Eq: React.FC<{ x: number; y: number; parts: Part[]; size?: number; end?: number }> = ({ x, y, parts, size = 64, end = INF }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; color: string; size?: number; soft?: boolean; center?: boolean; radius?: number; children: React.ReactNode }> = ({ x, y, start, color, size = 48, soft = false, center = false, radius = 999, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${pop(f, start)})`, opacity: ease(f, start, 6), whiteSpace: 'nowrap', background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: radius, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; size?: number; color?: string; center?: boolean; children: React.ReactNode }> = ({ x, y, start, size = 48, color = C.ink, center = true, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap' }}>
      <div style={{ fontSize: size, fontWeight: 800, color, ...fadeUp(f, start, 10) }}>{children}</div>
    </div>
  );
};

const Glow: React.FC<{ x: number; y: number; w: number; h: number; start: number; color?: string }> = ({ x, y, w, h, start, color = GH }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = 0.6 + 0.4 * Math.sin(Math.PI * Math.min(1, (f - start) / 26));
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: 24, border: `5px solid ${color}`, background: `${color}22`, opacity: ease(f, start, 8) * p }} />;
};

/** One digit tile; `erase` = frame the eraser wipes it (it then fades to a ghost). */
const Tile: React.FC<{ x: number; y: number; ch: string; color: string; start?: number; erase?: number; w?: number; size?: number }> = ({ x, y, ch, color, start = 0, erase = INF, w = 150, size = 110 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const e = ease(f, erase, 12);
  const ex = ease(f, erase - 14, 26);
  return (
    <>
      <div style={{ position: 'absolute', left: x, top: y, width: w, height: 170, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 26, boxShadow: '0 6px 20px rgba(30,40,80,0.10)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, color, opacity: ease(f, start, 8) * (1 - 0.8 * e), transform: `scale(${pop(f, start)})` }}>
        {ch}
      </div>
      {f >= erase - 14 && f < erase + 20 && (
        <div style={{ position: 'absolute', left: x - 30 + ex * (w - 40), top: y + 40 + Math.sin(ex * 12) * 10, width: 120, height: 90, borderRadius: 22, background: 'linear-gradient(90deg,#f7a8bd 0 68%,#3c83f6 68% 100%)', transform: 'rotate(-18deg)', opacity: 1 - ease(f, erase + 8, 12), boxShadow: '0 6px 16px rgba(30,40,80,0.25)' }} />
      )}
    </>
  );
};

const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * (1 - ease(f, to - 8, 8)) }}>{children}</div>;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Ok: React.FC = () => <span style={{ color: OK, fontWeight: 900 }}>✓</span>;
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);

// ---------- question card, choices ----------
const QCard: React.FC<{ y?: number; w: number; sz: number; m1?: number; m2?: number }> = ({ y = 150, w, sz, m1 = INF, m2 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 60, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      {mk(m1, 'Erasing the hundreds digit')} of a three-digit number leaves a number that is {mk(m2, <Tex tex={T`\dfrac{1}{5}`} size={sz * 1.15} />)} of the original. How many three-digit numbers have this property?
    </div>
  );
};
const VCard: React.FC<{ y: number; w: number; sz: number; m?: number }> = ({ y, w, sz, m = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 60, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      Erase the hundreds digit. {mk(m, <Tex tex={T`\dfrac{1}{6}`} size={sz * 1.15} />)} of the original is left. How many three-digit numbers have this property?
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; size: number; start?: number; pulses?: number[]; reds?: Record<number, number>; greenAt?: number }> = ({ x, y, size, start = 0, pulses = [], reds = {}, greenAt = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, whiteSpace: 'nowrap', ...fadeUp(f, start, 8) }}>
      {[1, 2, 3, 4, 5].map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const red = reds[i] !== undefined && f >= reds[i];
        const col = green ? OK : red ? RED : null;
        return (
          <div key={i} style={{ background: col ?? C.card, color: col ? '#fff' : C.ink, border: `4px solid ${col ?? (p > 0.05 ? RV : 'transparent')}`, borderRadius: 18, padding: '6px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * (green ? Math.min(1.12, pop(f, greenAt)) : 1)})` }}>
            <span style={{ color: col ? '#fff' : RV, fontWeight: 900 }}>{'ABCDE'[i]}</span> {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

/** n equal blocks in a row; `colors[i]` from `cAt` frame, blocks pop in at `ats[i]`. One bar size for every number (a model). */
const Bar: React.FC<{ x: number; y: number; n: number; bw: number; h?: number; ats: number[]; colors?: string[]; colorAt?: number }> = ({ x, y, n, bw, h = 100, ats, colors, colorAt = INF }) => {
  const f = useCurrentFrame();
  return (
    <>
      {Array.from({ length: n }, (_, i) => {
        const col = colors && f >= colorAt ? colors[i] : NEU;
        return f >= ats[i] ? <div key={i} style={{ position: 'absolute', left: x + i * (bw + 8), top: y, width: bw, height: h, borderRadius: 18, background: col, boxShadow: '0 4px 14px rgba(30,40,80,0.12)', transform: `scale(${pop(f, ats[i])})`, opacity: ease(f, ats[i], 6) }} /> : null;
      })}
    </>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const e = at(scene, 0, 0.3), t = at(scene, 0, 0.62);
  return (
    <>
      <Tile x={560} y={290} ch="?" color={GH} erase={e} />
      <Tile x={750} y={290} ch="?" color={RV} />
      <Tile x={940} y={290} ch="?" color={RV} />
      <Chip x={1230} y={230} start={t} color={RV} size={110} radius={40}>
        <div style={{ padding: '20px 0' }}><Tex tex={T`\dfrac{1}{5}`} size={110} /></div>
      </Chip>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => (
  <>
    <QCard y={160} w={1800} sz={52} m1={at(scene, 1, 0.45)} m2={at(scene, 2, 0.4)} />
    <ChoiceRow x={60} y={510} size={64} start={at(scene, 3, 0)} pulses={[0.5, 0.62, 0.74, 0.84, 0.94].map((t) => at(scene, 3, t))} />
  </>
);

const Asked: SceneComponent = ({ scene }) => {
  const er = at(scene, 0, 0.42);
  return (
    <>
      <QCard y={130} w={1800} sz={48} />
      <ChoiceRow x={60} y={385} size={48} />
      <Tile x={100} y={490} ch="6" color={GH} erase={er} start={at(scene, 0, 0.05)} />
      <Tile x={290} y={490} ch="4" color={RV} start={at(scene, 0, 0.05)} />
      <Tile x={480} y={490} ch="0" color={RV} start={at(scene, 0, 0.05)} />
      <Eq x={720} y={510} size={90} parts={[[T`\to`, at(scene, 0, 0.7)], [T`${vc(40)}`, at(scene, 0, 0.72)]]} />
      <Label x={175} y={665} start={at(scene, 0, 0.2)} color={GH} size={44}>hundreds digit</Label>
      <Eq x={100} y={735} size={70} parts={[[T`5 \times ${vc(40)}`, at(scene, 1, 0.2)], [T`= 200`, at(scene, 1, 0.4)], [T`\neq 640`, at(scene, 1, 0.6)]]} />
      <Chip x={1000} y={745} start={at(scene, 1, 0.78)} color={RED} soft size={52}>✗ doesn't work</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard y={150} w={1240} sz={48} />
    <ChoiceRow x={60} y={480} size={48} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const SolBar: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const bw = 270, bx = 100, by = 520;
  const ats = [0.3, 0.42, 0.54, 0.66, 0.78].map((t) => at(scene, 2, t));
  const L4 = at(scene, 3, 0.15);
  const fade600 = ease(f, at(scene, 1, 0.7), 14);
  return (
    <>
      <Tile x={100} y={140} ch="_" color={GH} />
      <Tile x={290} y={140} ch="_" color={RV} />
      <Tile x={480} y={140} ch="_" color={RV} />
      <Label x={175} y={325} start={at(scene, 0, 0.35)} color={GH} size={44}>hundreds part</Label>
      <Label x={460} y={325} start={at(scene, 0, 0.6)} color={RV} size={44}>the rest</Label>
      <Eq x={800} y={150} size={80} parts={[[T`640 =`, at(scene, 1, 0.05)], [<span key="a" style={{ opacity: 1 - 0.75 * fade600, textDecoration: fade600 > 0.5 ? 'line-through' : 'none' }}><Tex tex={gc(600)} size={80} /></span>, at(scene, 1, 0.25)], [T`+ ${vc(40)}`, at(scene, 1, 0.4)]]} />
      <Label x={bx + (5 * bw + 32) / 2} y={440} start={at(scene, 2, 0.6)} size={52}>the whole number</Label>
      <Bar x={bx} y={by} n={5} bw={bw} ats={ats} colors={[GH, GH, GH, GH, RV]} colorAt={L4} />
      <Label x={bx + (4 * bw + 24) / 2} y={640} start={at(scene, 3, 0.45)} color={GH} size={52}>hundreds part</Label>
      <Label x={bx + 4 * (bw + 8) + bw / 2} y={640} start={at(scene, 3, 0.2)} color={RV} size={52}>the rest</Label>
      <Eq x={100} y={725} size={72} parts={[[T`${vc('\\text{rest}')} = ${gc('\\text{hundreds part}')} \div 4`, at(scene, 4, 0.1)]]} />
    </>
  );
};

const SolList: SceneComponent = ({ scene }) => {
  const R = [215, 315, 415, 515, 615];
  const endL = at(scene, 7, 0.9);
  const P = at(scene, 6, 0.2);
  return (
    <>
      <Label x={100} y={125} center={false} start={0} color={C.ink} size={48}>hundreds part ÷ 4 = rest → number</Label>
      <Eq x={100} y={R[0]} parts={[[T`${gc(100)} \div 4 = ${vc(25)}`, at(scene, 0, 0.45)], [T`\to ${num(1, '25')}`, at(scene, 1, 0.12)]]} />
      <Eq x={1100} y={R[0]} size={60} parts={[[T`5 \times ${vc(25)} = ${num(1, '25')}`, at(scene, 1, 0.5)], [<Ok key="k" />, at(scene, 1, 0.85)]]} />
      <Eq x={100} y={R[1]} parts={[[T`${gc(200)} \div 4 = ${vc(50)}`, at(scene, 2, 0.3)], [T`\to ${num(2, '50')}`, at(scene, 2, 0.65)]]} />
      <Eq x={100} y={R[2]} parts={[[T`${gc(300)} \div 4 = ${vc(75)}`, at(scene, 3, 0.25)], [T`\to ${num(3, '75')}`, at(scene, 3, 0.65)]]} />
      <Eq x={100} y={R[3]} parts={[[T`${gc(400)} \div 4 = ${vc(100)}`, at(scene, 4, 0.2)]]} />
      <Chip x={850} y={R[3] + 4} start={at(scene, 4, 0.7)} color={RED} soft size={52}>too big</Chip>
      <Label x={100} y={R[4]} center={false} start={at(scene, 5, 0.3)} color={C.muted} size={64}>500, 600, …</Label>
      <Glow x={80} y={R[0] - 4} w={900} h={96} start={P} />
      <Glow x={80} y={R[1] - 4} w={900} h={96} start={P + 6} />
      <Glow x={80} y={R[2] - 4} w={900} h={96} start={P + 12} />
      <Win from={at(scene, 7, 0)}>
        <Chip x={1120} y={380} start={at(scene, 7, 0.05)} color={GH} size={96}>3 numbers</Chip>
      </Win>
      <ChoiceRow x={60} y={730} size={60} start={at(scene, 7, 0)} greenAt={at(scene, 7, 0.55)} />
      <Chime start={endL} />
    </>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const endL = at(scene, 4, 0.98);
  return (
    <>
      <Tile x={100} y={130} ch="h" color={GH} start={at(scene, 0, 0.4)} size={100} />
      <Tile x={290} y={130} ch="r" color={RV} start={at(scene, 0, 0.65)} w={340} size={100} />
      <Label x={175} y={310} start={at(scene, 0, 0.4)} color={GH} size={44}>hundreds</Label>
      <Label x={460} y={310} start={at(scene, 0, 0.65)} color={RV} size={44}>the rest</Label>
      <Eq x={100} y={390} size={66} parts={[[T`\text{number} = ${gc('100h')} + ${vc('r')}`, at(scene, 1, 0.15)]]} />
      <Eq x={100} y={480} size={66} parts={[[T`\text{number} = 5${vc('r')}`, at(scene, 1, 0.6)]]} />
      <Eq x={100} y={565} size={76} parts={[[T`${gc('100h')} + ${vc('r')} = 5${vc('r')}`, at(scene, 2, 0.12)]]} />
      <Chip x={420} y={668} start={at(scene, 2, 0.6)} color={RV} soft size={44} center>− r</Chip>
      <Chip x={640} y={668} start={at(scene, 2, 0.68)} color={RV} soft size={44} center>− r</Chip>
      <Eq x={1050} y={370} size={76} parts={[[T`${gc('100h')} = 4${vc('r')}`, at(scene, 3, 0.15)]]} />
      <Eq x={1050} y={470} size={76} parts={[[T`${vc('r')} = 25${gc('h')}`, at(scene, 3, 0.65)]]} />
      <Eq x={1050} y={590} size={76} parts={[[T`${vc('r')} < 100`, at(scene, 4, 0.12)]]} />
      <Eq x={1050} y={690} size={76} parts={[[T`${gc('h')} = 1, 2, 3`, at(scene, 4, 0.4)]]} />
      <Chip x={1530} y={695} start={at(scene, 4, 0.78)} color={GH} size={48}>3 numbers</Chip>
      <Chip x={1050} y={200} start={at(scene, 5, 0.45)} color={RV} soft size={48}>one rule, every answer</Chip>
      <Chime start={endL} />
    </>
  );
};

const TrapBox: React.FC<{ x: number; y: number; t: string; start: number; strike?: number; unstrike?: number; green?: number }> = ({ x, y, t, start, strike = INF, unstrike = INF, green = INF }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const crossed = f >= strike && f < unstrike;
  const ok = f >= green;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 230, height: 96, boxSizing: 'border-box', borderRadius: 22, border: `5px ${t ? 'solid' : 'dashed'} ${ok ? OK : crossed ? RED : C.muted}`, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 60, fontWeight: 900, color: ok ? OK : C.ink, opacity: ease(f, start, 8) }}>
      {t}
      {crossed && <div style={{ position: 'absolute', left: 8, right: 8, top: 40, height: 10, borderRadius: 5, background: RED, transform: 'rotate(-8deg)' }} />}
    </div>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const reds = { 3: at(scene, 0, 0.1), 0: at(scene, 2, 0.1), 1: at(scene, 3, 0.1), 4: at(scene, 5, 0.1) };
  const u = at(scene, 4, 0.55);
  return (
    <>
      <ChoiceRow x={60} y={130} size={60} reds={reds} />
      <Eq x={100} y={290} size={76} parts={[[T`400 + ${rc(100)} = 500`, at(scene, 0, 0.45)]]} />
      <Tile x={100} y={430} ch="5" color={GH} erase={at(scene, 1, 0.3)} start={at(scene, 1, 0.05)} />
      <Tile x={290} y={430} ch="0" color={RV} start={at(scene, 1, 0.05)} />
      <Tile x={480} y={430} ch="0" color={RV} start={at(scene, 1, 0.05)} />
      <Eq x={700} y={450} size={90} parts={[[T`\to ${rc('00')}`, at(scene, 1, 0.65)]]} />
      <Chip x={1000} y={455} start={at(scene, 1, 0.78)} color={RED} soft size={48}>not 100</Chip>
      <TrapBox x={1000} y={280} t="125" start={at(scene, 2, 0.35)} />
      <TrapBox x={1250} y={280} t="" start={at(scene, 2, 0.5)} />
      <TrapBox x={1500} y={280} t="" start={at(scene, 2, 0.5)} />
      <Win from={at(scene, 3, 0.4)}>
        <TrapBox x={1250} y={280} t="250" start={at(scene, 3, 0.4)} strike={at(scene, 3, 0.55)} unstrike={u} green={u} />
      </Win>
      <Eq x={1000} y={570} size={60} parts={[[T`5 \times ${vc(50)} = ${num(2, '50')}`, at(scene, 4, 0.5)], [<Ok key="k" />, at(scene, 4, 0.85)]]} />
      <Eq x={100} y={680} size={72} parts={[[T`${gc(500)} \div 4 = ${rc(125)}`, at(scene, 5, 0.45)]]} />
      <Chip x={960} y={684} start={at(scene, 5, 0.75)} color={RED} soft size={52}>too big</Chip>
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => <VCard y={300} w={1700} sz={60} m={at(scene, 0, 0.62)} />;
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VCard y={150} w={1240} sz={52} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const bw = 225, bx = 100, by = 150;
  const ats = [0.1, 0.22, 0.34, 0.46, 0.58, 0.7].map((t) => at(scene, 0, t));
  const L = (i: number, t: number) => at(scene, i, t);
  return (
    <>
      <Bar x={bx} y={by} n={6} bw={bw} ats={ats} colors={[GH, GH, GH, GH, GH, RV]} colorAt={L(0, 0.75)} />
      <Label x={bx + (5 * bw + 32) / 2} y={265} start={L(0, 0.8)} color={GH} size={50}>hundreds part</Label>
      <Label x={bx + 5 * (bw + 8) + bw / 2} y={265} start={L(0, 0.75)} color={RV} size={50}>the rest</Label>
      <Eq x={100} y={360} size={68} parts={[[T`${gc(100)} \div 5 = ${vc(20)}`, L(1, 0.45)]]} />
      <Eq x={100} y={450} size={68} parts={[[T`${gc(200)} \div 5 = ${vc(40)}`, L(1, 0.8)]]} />
      <Eq x={100} y={540} size={68} parts={[[T`${gc(300)} \div 5 = ${vc(60)}`, L(2, 0.2)]]} />
      <Eq x={100} y={630} size={68} parts={[[T`${gc(400)} \div 5 = ${vc(80)}`, L(2, 0.5)]]} />
      <Eq x={1000} y={360} size={68} parts={[[T`${gc(500)} \div 5 = ${rc(100)}`, L(2, 0.72)]]} />
      <Chip x={1000} y={450} start={L(2, 0.85)} color={RED} soft size={52}>too big</Chip>
      <Eq x={1000} y={560} size={80} parts={[[num(1, '20') + ',', L(3, 0.45)], [num(2, '40') + ',', L(3, 0.58)], [num(3, '60') + ',', L(3, 0.7)], [num(4, '80'), L(3, 0.82)]]} />
      <Chip x={1000} y={690} start={L(4, 0.05)} color={GH} size={90}>4 numbers</Chip>
      <Confetti x={1400} y={620} start={L(4, 0.05)} seed={4} />
      <Chime start={L(4, 0.9)} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => (
  <>
    <Chip x={160} y={230} start={at(scene, 0, 0.35)} color={GH} size={80}>hundreds part</Chip>
    <Label x={800} y={235} start={at(scene, 0, 0.55)} size={80} color={C.muted} center={false}>|</Label>
    <Chip x={880} y={230} start={at(scene, 0, 0.6)} color={RV} size={80}>the rest</Chip>
    <Chip x={160} y={470} start={at(scene, 1, 0.3)} color={RED} soft size={80}>
      <Tex tex={T`\text{the rest} < 100`} size={80} />
    </Chip>
    <SignOff start={at(scene, 2, 0.45)} text="Happy erasing!" />
  </>
);

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-bar': SolBar,
  'sol1-list': SolList,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): "? ? ?" with an eraser over the first tile and a 1/5 tag. No answer, no blocks.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Shrink', <span key="w" style={{ color: RED }}>It!</span>]}>
    <div style={{ position: 'relative', width: 640, height: 560 }}>
      <Tile x={0} y={110} ch="?" color={GH} erase={0} start={-20} w={190} size={130} />
      <Tile x={215} y={110} ch="?" color={RV} start={-20} w={190} size={130} />
      <Tile x={430} y={110} ch="?" color={RV} start={-20} w={190} size={130} />
      <div style={{ position: 'absolute', left: 215, top: 325, background: RV, color: '#fff', borderRadius: 40, padding: '24px 40px' }}>
        <Tex tex={T`\dfrac{1}{5}`} size={90} />
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
