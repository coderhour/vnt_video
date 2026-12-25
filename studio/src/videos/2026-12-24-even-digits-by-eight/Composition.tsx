import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-even-digits-by-eight';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
const INF = 1e9;
const GRN = C.primary, OK = C.green, VIO = C.violet, RED = C.red, MET = '#8d9ab3';
const VT = 'rgba(123, 97, 255, 0.16)', GT = 'rgba(12, 194, 129, 0.16)';

// ---------- building blocks ----------
/** Anything that pops in at `s` and fades out at `e`. */
const Pop: React.FC<{ x: number; y: number; s: number; e?: number; c?: boolean; children: React.ReactNode }> = ({ x, y, s, e = INF, c = false, children }) => {
  const f = useCurrentFrame();
  if (f < s || f >= e) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: ease(f, s, 6) * (1 - ease(f, e - 7, 7)), transform: `translateX(${c ? '-50%' : '0'}) scale(${Math.min(1.05, pop(f, s))})`, transformOrigin: c ? '50% 50%' : '0 50%' }}>{children}</div>
  );
};
const Txt: React.FC<{ x: number; y: number; s: number; e?: number; size?: number; color?: string; c?: boolean; children: React.ReactNode }> = ({ x, y, s, e = INF, size = 56, color = C.ink, c = false, children }) => {
  const f = useCurrentFrame();
  if (f < s || f >= e) return null;
  return <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translateX(${c ? '-50%' : '0'})`, fontSize: size, fontWeight: 900, color, opacity: ease(f, s, 10) * (1 - ease(f, e - 7, 7)) }}>{children}</div>;
};
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * (1 - ease(f, to - 8, 8)) }}>{children}</div>;
};
/** A trap card group: appears at `from`, dims to 0.4 at `dimAt`. */
const Grp: React.FC<{ from: number; dimAt?: number; children: React.ReactNode }> = ({ from, dimAt = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * (1 - 0.6 * ease(f, dimAt, 10)) }}>{children}</div>;
};
const Card: React.FC<{ x: number; y: number; w?: number; h?: number; color?: string }> = ({ x, y, w = 880, h = 330, color = RED }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }} />
);
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
);
const Xm: React.FC<{ s?: number }> = ({ s = 44 }) => (
  <svg width={s} height={s} viewBox="0 0 40 40"><path d="M9 9 L31 31 M31 9 L9 31" stroke={RED} strokeWidth={6} fill="none" strokeLinecap="round" /></svg>
);
const Ck: React.FC<{ s?: number }> = ({ s = 44 }) => (
  <svg width={s} height={s} viewBox="0 0 40 40"><path d="M7 21 L16 30 L34 10" stroke={OK} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
);

/** A digit tile. */
const Tile: React.FC<{ d: string; size?: number; color?: string; fill?: string; glow?: boolean; dim?: boolean }> = ({ d, size = 150, color = C.ink, fill = '#e8eaf1', glow = false, dim = false }) => (
  <div style={{ width: size, height: size, boxSizing: 'border-box', borderRadius: size * 0.15, background: fill, color, border: `6px solid ${color === C.ink ? '#cfd4e2' : color}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.7, fontWeight: 900, opacity: dim ? 0.35 : 1, boxShadow: glow ? `0 0 34px ${GRN}` : '0 3px 10px rgba(30,40,80,0.10)' }}>{d}</div>
);
const VTile: React.FC<{ d: string; size?: number }> = ({ d, size }) => <Tile d={d} size={size} color={VIO} fill={VT} />;
const GTile: React.FC<{ d: string; size?: number; glow?: boolean }> = ({ d, size, glow }) => <Tile d={d} size={size} color={GRN} fill={GT} glow={glow} />;

/** A number chip. strike = frame a red line crosses it; dim = [from, to) frames it is faded; pulse = frame of a bounce. */
const Ch: React.FC<{ x: number; y: number; s: number; n: string; color?: string; size?: number; strike?: number; dim?: [number, number]; pulse?: number; mark?: 'ok' | 'bad'; e?: number }> = ({
  x, y, s, n, color = GRN, size = 52, strike, dim, pulse, mark, e = INF,
}) => {
  const f = useCurrentFrame();
  if (f < s || f >= e) return null;
  const dimmed = (strike !== undefined && f >= strike) || (dim && f >= dim[0] && f < dim[1]);
  const b = pulse === undefined ? 0 : 0.16 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulse) / 22)));
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 10, background: '#fff', border: `5px solid ${dimmed ? '#c9cedb' : color}`, borderRadius: 18, padding: '0 16px', fontSize: size, fontWeight: 900, color: dimmed ? MET : C.ink, opacity: ease(f, s, 6) * (dimmed ? 0.6 : 1) * (1 - ease(f, e - 7, 7)), transform: `scale(${Math.min(1.05, pop(f, s)) + b})`, boxShadow: '0 3px 10px rgba(30,40,80,0.10)' }}>
      {n}{mark === 'ok' && <Ck s={size * 0.8} />}{mark === 'bad' && <Xm s={size * 0.8} />}
      {strike !== undefined && f >= strike && <div style={{ position: 'absolute', left: -6, top: '50%', width: `calc(${100 * ease(f, strike, 10)}% + 12px)`, height: 9, borderRadius: 5, background: RED, transform: 'rotate(-4deg)' }} />}
    </div>
  );
};
/** Rounded pill label with a coloured outline. */
const Pl: React.FC<{ color?: string; size?: number; solid?: boolean; children: React.ReactNode }> = ({ color = GRN, size = 56, solid = false, children }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 14, background: solid ? color : '#fff', color: solid ? '#fff' : C.ink, border: `5px solid ${color}`, borderRadius: 999, padding: '4px 34px', fontSize: size, fontWeight: 900, boxShadow: '0 6px 20px rgba(30,40,80,0.10)' }}>{children}</div>
);

// ---------- question card + choice row ----------
const CH = ['8', '16', '32', '40', '60'];
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; start?: number; text?: string }> = ({ x = 60, y = 150, w, sz, start = 0, text = 'How many three-digit numbers have only even digits and are divisible by 8?' }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, start, 8) }}>{text}</div>;
};
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18, whiteSpace: 'nowrap', ...fadeUp(f, start, 8) }}>
      {CH.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 22px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * (green ? Math.min(1.12, pop(f, greenAt)) : 1)})` }}>
            <span style={{ color: green ? '#fff' : VIO, marginRight: 12 }}>{'ABCDE'[i]}</span>{c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

const ENDS = ['00', '08', '24', '40', '48', '64', '80', '88'];

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => (
  <>
    {['2', '4', '8'].map((d, i) => (
      <Pop key={d} x={640 + i * 210} y={220} s={4 + i * 8}><Tile d={d} size={190} /></Pop>
    ))}
    <Pop x={330} y={520} s={at(scene, 0, 0.3)}><Pl size={72}>even digits <Ck s={64} /></Pl></Pop>
    <Pop x={1030} y={520} s={at(scene, 0, 0.62)}><Pl size={72} color={VIO}>÷ 8 <Ck s={64} /></Pl></Pop>
  </>
);

const Question: SceneComponent = ({ scene }) => {
  const p = [0.28, 0.42, 0.55, 0.7, 0.84].map((t) => at(scene, 2, t));
  return (
    <>
      <QCard y={200} w={1800} sz={60} start={6} />
      <ChoiceRow x={120} y={470} size={64} start={at(scene, 2, 0)} pulses={p} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => (
  <>
    <Pop x={480} y={140} s={at(scene, 0, 0.1)}><div style={{ fontSize: 120, fontWeight: 900 }}>248 = 31 × 8</div></Pop>
    {['2', '4', '6'].map((d, i) => (
      <Pop key={d} x={330 + i * 200} y={420} s={at(scene, 1, 0.02 + i * 0.07)}><Tile d={d} size={170} /></Pop>
    ))}
    <Pop x={1000} y={400} s={at(scene, 1, 0.3)}><Pl size={64}>even digits <Ck s={56} /></Pl></Pop>
    <Pop x={1000} y={540} s={at(scene, 1, 0.5)}><Pl size={64} color={RED}>÷ 8 <Xm s={56} /></Pl></Pop>
  </>
);

const Pause: React.FC<{ scene: Scene; text?: string; tag?: boolean; tiles?: number }> = ({ scene, text, tag, tiles = 3 }) => (
  <>
    {tag && <Pop x={60} y={120} s={0}><Pl solid size={52}>Your turn!</Pl></Pop>}
    <QCard w={1240} sz={48} y={tag ? 240 : 140} text={text} />
    {!tag && <ChoiceRow x={60} y={440} size={48} />}
    <div style={{ position: 'absolute', left: 100, top: 600, display: 'flex', gap: 14 }}>
      {Array.from({ length: tiles }).map((_, i) => <VTile key={i} d="?" size={130} />)}
    </div>
    <Pop x={100 + tiles * 144 + 20} y={620} s={0}><Pl size={56}>{tag ? 'only even digits, ÷ 8' : 'even digits, ÷ 8'}</Pl></Pop>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const Hundreds: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sp = ease(f, at(scene, 0, 0.35), 24) * 70;
  const grey = ease(f, at(scene, 3, 0.4), 14);
  return (
    <>
      <div style={{ position: 'absolute', left: 560 - sp, top: 120, opacity: 1 - 0.65 * grey }}><VTile d="2" size={150} /></div>
      {['4', '8'].map((d, i) => (
        <div key={d} style={{ position: 'absolute', left: 720 + sp + i * 160, top: 120 }}><GTile d={d} size={150} glow={grey > 0.5} /></div>
      ))}
      <Txt x={560 - sp + 75} y={285} c s={at(scene, 0, 0.5)} size={46} color={VIO}>hundreds</Txt>
      <Txt x={720 + sp + 155} y={285} c s={at(scene, 0, 0.7)} size={46} color={GRN}>last two digits</Txt>
      <Txt x={100} y={360} s={at(scene, 1, 0.05)} size={52} color={VIO}>hundreds digit:</Txt>
      {['2', '4', '6', '8'].map((d, i) => <Ch key={d} x={620 + i * 130} y={355} s={at(scene, 1, 0.45 + i * 0.1)} n={d} color={VIO} />)}
      <Ch x={1150} y={355} s={at(scene, 1, 0.82)} n="0" color={RED} mark="bad" />
      <Pop x={100} y={500} s={at(scene, 2, 0.04)}><div style={{ fontSize: 80, fontWeight: 900 }}>200 = <span style={{ color: GRN }}>25 × 8</span></div></Pop>
      {['400', '600', '800'].map((n, i) => <Ch key={n} x={1000 + i * 250} y={515} s={at(scene, 2, 0.5 + i * 0.16)} n={n} color={OK} mark="ok" />)}
    </>
  );
};

const Endings: SceneComponent = ({ scene }) => {
  const all = ['00', '08', '16', '24', '32', '40', '48', '56', '64', '72', '80', '88', '96'];
  const times: number[] = [at(scene, 0, 0.7)];
  for (let k = 1; k <= 6; k++) times.push(at(scene, 1, 0.1 + k * 0.13));
  for (let k = 1; k <= 6; k++) times.push(at(scene, 2, 0.04 + k * 0.14));
  const bad: Record<string, number> = { '16': 0.25, '32': 0.4, '56': 0.55, '72': 0.7, '96': 0.82 };
  const pos = (k: number) => ({ x: 100 + (k < 7 ? k : k - 7) * 230, y: k < 7 ? 220 : 400 });
  return (
    <>
      {all.map((n, k) => (
        <Ch key={n} {...pos(k)} s={times[k]} n={n} size={64} color={VIO} strike={bad[n] === undefined ? undefined : at(scene, 3, bad[n])} pulse={n === '08' ? at(scene, 4, 0.55) : undefined} />
      ))}
      <Pop x={100} y={620} s={at(scene, 4, 0.02)}><Pl solid size={72}>8 endings</Pl></Pop>
      <Txt x={560} y={634} s={at(scene, 4, 0.5)} size={56} color={C.muted}>08 means 8 with a 0 in front</Txt>
    </>
  );
};

const Count: SceneComponent = ({ scene }) => {
  const end = at(scene, 1, 1) - 6;
  return (
    <>
      {['2', '4', '6', '8'].map((d, r) => (
        <div key={d}>
          <Pop x={100} y={128 + r * 128} s={at(scene, 0, 0.08 + r * 0.14)}><VTile d={d} size={110} /></Pop>
          {ENDS.map((n, c) => <Ch key={n} x={300 + c * 190} y={143 + r * 128} s={at(scene, 0, 0.08 + r * 0.14) + c * 2} n={n} size={50} />)}
        </div>
      ))}
      <Pop x={100} y={650} s={at(scene, 0, 0.72)} e={at(scene, 1, 0.08)}><div style={{ fontSize: 90, fontWeight: 900 }}>4 × 8 = <span style={{ color: VIO }}>?</span></div></Pop>
      <Pop x={100} y={650} s={at(scene, 1, 0.08)}><div style={{ fontSize: 90, fontWeight: 900 }}>4 × 8 = <span style={{ color: OK }}>32</span></div></Pop>
      <Pop x={1000} y={655} s={at(scene, 1, 0.12)}><Pl solid color={OK} size={72}>32 numbers</Pl></Pop>
      <ChoiceRow x={100} y={765} size={44} start={at(scene, 1, 0.3)} greenAt={at(scene, 1, 0.45)} />
      <Confetti x={1350} y={690} start={end} seed={4} />
      <Chime start={end} />
    </>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const A = at(scene, 2), B = at(scene, 3), D = at(scene, 5);
  const digs = ['0', '1', '2', '3', '4'];
  const dbl = ['0', '2', '4', '6', '8'];
  const he = ['00', '04', '12', '20', '24', '32', '40', '44'];
  return (
    <>
      <Win to={A}>
        {['2', '4', '8'].map((d, i) => (
          <div key={d}>
            <Pop x={600 + i * 220} y={130} s={at(scene, 0, 0.1 + i * 0.1)}><Tile d={d} size={150} /></Pop>
            <Pop x={600 + i * 220 + 75} y={300} c s={at(scene, 0, 0.5 + i * 0.12)}><Pl size={50}>÷ 2</Pl></Pop>
            <Pop x={600 + i * 220} y={400} s={at(scene, 1, 0.22 + i * 0.14)}><GTile d={['1', '2', '4'][i]} size={150} /></Pop>
          </div>
        ))}
        <Txt x={1300} y={160} s={at(scene, 1, 0.1)} size={64}>248 ÷ 2</Txt>
        <Txt x={1300} y={440} s={at(scene, 1, 0.55)} size={64} color={GRN}>= 124</Txt>
        <Txt x={1300} y={540} s={at(scene, 1, 0.8)} size={52} color={C.muted}>half the number</Txt>
      </Win>
      <Win from={A} to={B}>
        <Txt x={100} y={150} s={A} size={56} color={GRN}>halves:</Txt>
        {digs.map((d, i) => <Ch key={d} x={420 + i * 150} y={140} s={at(scene, 2, 0.1 + i * 0.1)} n={d} size={64} />)}
        <Txt x={100} y={330} s={at(scene, 2, 0.6)} size={56} color={VIO}>doubled:</Txt>
        {dbl.map((d, i) => <Ch key={d} x={420 + i * 150} y={320} s={at(scene, 2, 0.62 + i * 0.07)} n={d} size={64} color={VIO} />)}
      </Win>
      <Win from={B} to={D}>
        <Pop x={100} y={140} s={B}><Pl size={84} color={VIO}>÷ 8</Pl></Pop>
        <Txt x={420} y={150} s={at(scene, 3, 0.3)} size={90}>⇔</Txt>
        <Pop x={560} y={140} s={at(scene, 3, 0.5)}><Pl size={84}>half ÷ 4</Pl></Pop>
        <Pop x={100} y={380} s={at(scene, 4, 0.4)}><div style={{ fontSize: 80, fontWeight: 900 }}>100 = <span style={{ color: GRN }}>25 × 4</span></div></Pop>
      </Win>
      <Win from={D}>
        <Txt x={100} y={140} s={D} size={52} color={GRN}>endings:</Txt>
        {he.map((n, k) => <Ch key={n} x={100 + k * 215} y={210} s={at(scene, 5, 0.3 + k * 0.08)} n={n} size={60} />)}
        <Txt x={100} y={380} s={at(scene, 6, 0.15)} size={52} color={VIO}>first digit:</Txt>
        {['1', '2', '3', '4'].map((d, i) => <Ch key={d} x={460 + i * 130} y={375} s={at(scene, 6, 0.3 + i * 0.1)} n={d} size={60} color={VIO} />)}
        <Pop x={100} y={520} s={at(scene, 6, 0.8)}><div style={{ fontSize: 90, fontWeight: 900 }}>4 × 8 = <span style={{ color: OK }}>32</span></div></Pop>
        <Pop x={100} y={690} s={at(scene, 7, 0.55)}><Pl solid size={64}>all digits even? halve it!</Pl></Pop>
      </Win>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 4].map((i) => at(scene, i));
  const A = { x: 60, y: 130 }, D = { x: 980, y: 130 }, B = { x: 60, y: 470 }, E = { x: 980, y: 470 };
  const hdr = (p: { x: number; y: number }, t: string, s: number) => <Txt x={p.x + 30} y={p.y + 18} s={s} size={60} color={RED}>{t}</Txt>;
  const bEnds = [['00', 1], ['08', 1], ['24', 0], ['40', 1], ['48', 0], ['64', 0], ['80', 1], ['88', 0]] as const;
  return (
    <>
      <Grp from={0} dimAt={L[1]}>
        <Card x={A.x} y={A.y} />
        {hdr(A, 'A  8', 4)}
        <Pop x={A.x + 30} y={A.y + 110} s={at(scene, 0, 0.35)}><VTile d="2" size={110} /></Pop>
        <Txt x={A.x + 170} y={A.y + 130} s={at(scene, 0, 0.45)} size={52}>× 8 endings = <span style={{ color: RED }}>8</span></Txt>
        <Txt x={A.x + 30} y={A.y + 255} s={at(scene, 0, 0.8)} size={48} color={C.muted}>4 hundreds digits, not 1</Txt>
      </Grp>
      <Grp from={L[1]} dimAt={L[2]}>
        <Card x={D.x} y={D.y} />
        {hdr(D, 'D  40', L[1])}
        {['0', '2', '4', '6', '8'].map((d, i) => (
          <Pop key={d} x={D.x + 30 + i * 110} y={D.y + 110} s={at(scene, 1, 0.3 + i * 0.08)}><Tile d={d} size={90} color={d === '0' ? RED : VIO} fill={d === '0' ? '#fff' : VT} /></Pop>
        ))}
        <Txt x={D.x + 30} y={D.y + 255} s={at(scene, 1, 0.75)} size={52} color={RED}>5 × 8 = 40, but 0 can't lead</Txt>
      </Grp>
      <Grp from={L[2]} dimAt={L[3]}>
        <Card x={B.x} y={B.y} />
        {hdr(B, 'B  16', L[2])}
        {bEnds.map(([n, z], k) => (
          <Ch key={n} x={B.x + 24 + k * 106} y={B.y + 100} s={at(scene, 2, 0.1 + k * 0.05)} n={n} size={40} dim={z ? [at(scene, 2, 0.55), at(scene, 3, 0.2)] : undefined} pulse={n === '08' ? at(scene, 3, 0.2) : undefined} />
        ))}
        <Txt x={B.x + 30} y={B.y + 180} s={at(scene, 2, 0.8)} size={52} color={RED}>4 × 4 = 16</Txt>
        <Pop x={B.x + 30} y={B.y + 245} s={at(scene, 3, 0.35)}><div style={{ fontSize: 56, fontWeight: 900 }}>208 = 26 × 8 <Ck s={50} /></div></Pop>
      </Grp>
      <Grp from={L[3]}>
        <Card x={E.x} y={E.y} />
        {hdr(E, 'E  60', L[3])}
        <Ch x={E.x + 30} y={E.y + 110} s={at(scene, 4, 0.55)} n="204" size={60} color={VIO} />
        <Pop x={E.x + 250} y={E.y + 110} s={at(scene, 4, 0.7)}><Pl size={52} color={OK}>÷ 4 <Ck s={46} /></Pl></Pop>
        <Pop x={E.x + 530} y={E.y + 110} s={at(scene, 4, 0.85)}><Pl size={52} color={RED}>÷ 8 <Xm s={46} /></Pl></Pop>
        <Txt x={E.x + 30} y={E.y + 235} s={at(scene, 4, 0.25)} size={48} color={C.muted}>the test for 4 lets 60 through</Txt>
      </Grp>
    </>
  );
};

const Variant: SceneComponent = () => (
  <>
    <Pop x={60} y={130} s={0}><Pl solid size={56}>Your turn!</Pl></Pop>
    <QCard y={260} w={1800} sz={56} start={4} text="How many four-digit numbers have only even digits and are divisible by 8?" />
    <div style={{ position: 'absolute', left: 560, top: 500, display: 'flex', gap: 16 }}>
      {[0, 1, 2, 3].map((i) => <VTile key={i} d="?" size={150} />)}
    </div>
    <Pop x={560} y={710} s={20}><Pl size={60}>only even digits, ÷ 8</Pl></Pop>
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const end = at(scene, 4, 1) - 6;
  const Cn: React.FC<{ x: number; y: number; s: number; n: string }> = ({ x, y, s, n }) => (
    <Pop x={x} y={y} s={s}><div style={{ width: 80, height: 80, borderRadius: '50%', background: OK, color: '#fff', fontSize: 54, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{n}</div></Pop>
  );
  return (
    <>
      <Pop x={100} y={120} s={at(scene, 0, 0.1)}><div style={{ fontSize: 80, fontWeight: 900 }}>1000 = <span style={{ color: GRN }}>125 × 8</span></div></Pop>
      <Txt x={100} y={245} s={at(scene, 1, 0.1)} size={52} color={VIO}>thousands:</Txt>
      {['2', '4', '6', '8'].map((d, i) => <Ch key={d} x={460 + i * 130} y={237} s={at(scene, 1, 0.3 + i * 0.12)} n={d} size={60} color={VIO} />)}
      <Cn x={1060} y={233} s={at(scene, 1, 0.8)} n="4" />
      <Txt x={100} y={335} s={at(scene, 2, 0.35)} size={52} color={VIO}>hundreds:</Txt>
      {['0', '2', '4', '6', '8'].map((d, i) => <Ch key={d} x={460 + i * 130} y={327} s={at(scene, 2, 0.5 + i * 0.08)} n={d} size={60} color={VIO} />)}
      <Cn x={1190} y={323} s={at(scene, 2, 0.9)} n="5" />
      <Txt x={100} y={450} s={at(scene, 3, 0.1)} size={52} color={GRN}>last two:</Txt>
      {['00', '08', '24', '40', '48', '64', '80', '88'].map((n, i) => <Ch key={n} x={400 + i * 150} y={445} s={at(scene, 3, 0.15 + i * 0.05)} n={n} size={50} />)}
      <Cn x={1650} y={440} s={at(scene, 3, 0.6)} n="8" />
      <Pop x={100} y={560} s={at(scene, 3, 0.5)}><div style={{ fontSize: 84, fontWeight: 900 }}>4 × 5 = <span style={{ color: OK }}>20</span></div></Pop>
      <Pop x={100} y={690} s={at(scene, 3, 0.8)} e={at(scene, 4, 0.1)}><div style={{ fontSize: 84, fontWeight: 900 }}>20 × 8 = <span style={{ color: VIO }}>?</span></div></Pop>
      <Pop x={100} y={690} s={at(scene, 4, 0.1)}><div style={{ fontSize: 84, fontWeight: 900 }}>20 × 8 = <span style={{ color: OK }}>160</span></div></Pop>
      <Pop x={1000} y={690} s={at(scene, 4, 0.3)}><Pl solid color={OK} size={72}>160 numbers</Pl></Pop>
      <Confetti x={1450} y={720} start={end} seed={9} />
      <Chime start={end} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const d = ease(f, at(scene, 0, 0.45), 20);
  return (
    <>
      <div style={{ position: 'absolute', left: 400, top: 120, opacity: 1 - 0.7 * d }}><VTile d="2" size={150} /></div>
      {['4', '8'].map((n, i) => <div key={n} style={{ position: 'absolute', left: 800 + i * 160, top: 120 }}><GTile d={n} size={150} glow /></div>)}
      <Txt x={475} y={300} c s={at(scene, 0, 0.3)} size={52} color={VIO}>already a multiple of 8</Txt>
      <Txt x={800} y={300} s={at(scene, 0, 0.7)} size={52} color={GRN}>check only this</Txt>
      {ENDS.map((n, k) => <Ch key={n} x={100 + k * 215} y={470} s={at(scene, 1, 0.3 + k * 0.07)} n={n} size={64} />)}
      <SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: ({ scene }) => <Pause scene={scene} />,
  'sol1-hundreds': Hundreds,
  'sol1-endings': Endings,
  'sol1-count': Count,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: ({ scene }) => <Pause scene={scene} tag tiles={4} text="How many four-digit numbers have only even digits and are divisible by 8?" />,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): three digit tiles and a big ÷ 8 pill. No count, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Even Digits,', <span key="u" style={{ color: RED }}>÷ 8?</span>]}>
    <div style={{ position: 'relative', width: 640, height: 600 }}>
      <div style={{ position: 'absolute', left: 10, top: 70, display: 'flex', gap: 14 }}>
        {['2', '4', '6'].map((d) => <Tile key={d} d={d} size={190} />)}
      </div>
      <div style={{ position: 'absolute', left: 130, top: 360, background: VIO, color: '#fff', borderRadius: 999, padding: '4px 56px', fontSize: 130, fontWeight: 900, boxShadow: '0 6px 16px rgba(30,40,80,0.2)', transform: 'rotate(-4deg)' }}>÷ 8 ?</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
