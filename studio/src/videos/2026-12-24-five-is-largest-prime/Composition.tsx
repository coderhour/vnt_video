import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-five-is-largest-prime';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
const INF = 1e9;
const GRN = '#0cc281', OK = C.green, VIO = C.violet, RED = '#ef4343', BLU = '#3c83f6', MET = '#8d9ab3', GOLD = '#f7b500';
const GT = 'rgba(12, 194, 129, 0.16)', BT = 'rgba(60, 131, 246, 0.14)', RT = 'rgba(239, 67, 67, 0.12)', VT = 'rgba(123, 97, 255, 0.16)';

// ---------- building blocks ----------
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
const Crown: React.FC<{ w?: number }> = ({ w = 100 }) => (
  <svg width={w} height={w * 0.75} viewBox="-4 -4 128 96">
    <path d="M8 80 L8 24 L36 50 L60 8 L84 50 L112 24 L112 80 Z" fill={GOLD} stroke="#c98a00" strokeWidth={6} strokeLinejoin="round" />
    <circle cx={8} cy={22} r={8} fill={GOLD} stroke="#c98a00" strokeWidth={4} /><circle cx={60} cy={8} r={8} fill={GOLD} stroke="#c98a00" strokeWidth={4} /><circle cx={112} cy={22} r={8} fill={GOLD} stroke="#c98a00" strokeWidth={4} />
  </svg>
);
/** A crown that appears at `s`, optionally sliding to x2 at frame m. cx = centre x, y = top. */
const Cr: React.FC<{ cx: number; y: number; s: number; w?: number; cx2?: number; m?: number }> = ({ cx, y, s, w = 100, cx2, m = INF }) => {
  const f = useCurrentFrame();
  if (f < s) return null;
  const x = cx2 === undefined ? cx : cx + (cx2 - cx) * ease(f, m, 16);
  return <div style={{ position: 'absolute', left: x - w / 2, top: y - 24 * Math.max(0, 1 - pop(f, s)), opacity: ease(f, s, 6) }}><Crown w={w} /></div>;
};

const Tile: React.FC<{ d: string; size?: number; color?: string; fill?: string; glow?: boolean; dim?: boolean }> = ({ d, size = 150, color = C.ink, fill = '#e8eaf1', glow = false, dim = false }) => (
  <div style={{ width: size, height: size, boxSizing: 'border-box', borderRadius: size * 0.15, background: fill, color, border: `6px solid ${color === C.ink ? '#cfd4e2' : color}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.7, fontWeight: 900, opacity: dim ? 0.35 : 1, boxShadow: glow ? `0 0 34px ${color}` : '0 3px 10px rgba(30,40,80,0.10)' }}>{d}</div>
);
const GTile: React.FC<{ d: string; size?: number; glow?: boolean }> = ({ d, size, glow }) => <Tile d={d} size={size} color={GRN} fill={GT} glow={glow} />;
const BTile: React.FC<{ d: string; size?: number }> = ({ d, size }) => <Tile d={d} size={size} color={BLU} fill={BT} />;
const RTile: React.FC<{ d: string; size?: number }> = ({ d, size }) => <Tile d={d} size={size} color={RED} fill={RT} />;
const QTile: React.FC<{ size?: number }> = ({ size }) => <Tile d="?" size={size} color={MET} fill="#eef0f6" />;

const Ch: React.FC<{ x: number; y: number; s: number; n: React.ReactNode; color?: string; size?: number; strike?: number; dim?: [number, number]; pulse?: number; mark?: 'ok' | 'bad'; e?: number; dashed?: boolean }> = ({
  x, y, s, n, color = GRN, size = 52, strike, dim, pulse, mark, e = INF, dashed = false,
}) => {
  const f = useCurrentFrame();
  if (f < s || f >= e) return null;
  const dimmed = (strike !== undefined && f >= strike) || (dim && f >= dim[0] && f < dim[1]);
  const b = pulse === undefined ? 0 : 0.16 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulse) / 22)));
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 10, background: '#fff', border: `5px ${dashed ? 'dashed' : 'solid'} ${dimmed ? '#c9cedb' : color}`, borderRadius: 18, padding: '0 16px', fontSize: size, fontWeight: 900, color: dimmed ? MET : C.ink, opacity: ease(f, s, 6) * (dimmed ? 0.6 : 1) * (1 - ease(f, e - 7, 7)), transform: `scale(${Math.min(1.05, pop(f, s)) + b})`, boxShadow: '0 3px 10px rgba(30,40,80,0.10)' }}>
      {n}{mark === 'ok' && <Ck s={size * 0.8} />}{mark === 'bad' && <Xm s={size * 0.8} />}
      {strike !== undefined && f >= strike && <div style={{ position: 'absolute', left: -6, top: '50%', width: `calc(${100 * ease(f, strike, 10)}% + 12px)`, height: 9, borderRadius: 5, background: RED, transform: 'rotate(-4deg)' }} />}
    </div>
  );
};
const Pl: React.FC<{ color?: string; size?: number; solid?: boolean; children: React.ReactNode }> = ({ color = GRN, size = 56, solid = false, children }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 14, background: solid ? color : '#fff', color: solid ? '#fff' : C.ink, border: `5px solid ${color}`, borderRadius: 999, padding: '4px 34px', fontSize: size, fontWeight: 900, boxShadow: '0 6px 20px rgba(30,40,80,0.10)' }}>{children}</div>
);
const Dot: React.FC<{ x: number; y: number; s: number; n: string; color?: string }> = ({ x, y, s, n, color = OK }) => (
  <Pop x={x} y={y} s={s}><div style={{ width: 80, height: 80, borderRadius: '50%', background: color, color: '#fff', fontSize: 54, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{n}</div></Pop>
);

// ---------- question card + choice row ----------
const CH = ['10', '12', '14', '15', '20'];
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; start?: number; children: React.ReactNode }> = ({ x = 60, y = 150, w, sz, start = 0, children }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, start, 8) }}>{children}</div>;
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

// ---------- the partner board: 20 tiles "5 × m = 5m" ----------
const BX = 90, BY = 120, PX = 344, PY = 140, BW = 330, BH = 124;
const bpos = (m: number) => ({ x: BX + ((m - 1) % 5) * PX, y: BY + Math.floor((m - 1) / 5) * PY });
const BAD = [7, 11, 13, 17, 19, 14];
const Board: React.FC<{ fillAt: (m: number) => number; splitAt: number; redAt?: Record<number, number>; keepAt?: number; hlM?: number }> = ({ fillAt, splitAt, redAt = {}, keepAt = INF, hlM = INF }) => {
  const f = useCurrentFrame();
  return (
    <>
      {Array.from({ length: 20 }, (_, i) => i + 1).map((m) => {
        const s = fillAt(m);
        if (f < s) return null;
        const { x, y } = bpos(m);
        const r = redAt[m] ?? INF;
        const red = f >= r, p = ease(f, r, 10);
        const keep = !red && f >= keepAt;
        const mc = red ? RED : f >= hlM ? VIO : C.ink;
        return (
          <div key={m} style={{ position: 'absolute', left: x, top: y + 12 * p, width: BW, height: BH, boxSizing: 'border-box', borderRadius: 22, background: red ? RT : keep ? GT : '#fff', border: `6px solid ${red ? RED : keep ? GRN : '#cfd4e2'}`, opacity: ease(f, s, 6) * (1 - 0.3 * p), transform: `scale(${Math.min(1.04, pop(f, s))})`, boxShadow: '0 3px 10px rgba(30,40,80,0.10)', whiteSpace: 'nowrap' }}>
            <div style={{ position: 'absolute', left: 0, right: 0, top: 6, textAlign: 'center', fontSize: 48, lineHeight: 1, fontWeight: 800, color: C.muted, opacity: ease(f, splitAt, 10) }}>
              {m === 14 && red ? <>5 × 2 × <span style={{ color: RED }}>7</span></> : <>5 × <span style={{ color: mc, fontWeight: 900 }}>{m}</span></>}
            </div>
            <div style={{ position: 'absolute', left: 0, right: 0, bottom: 6, textAlign: 'center', fontSize: 52, lineHeight: 1, fontWeight: 900, color: red ? MET : C.ink }}>{5 * m}</div>
            {red && <div style={{ position: 'absolute', left: 14, top: '58%', width: `${ease(f, r, 12) * (BW - 40)}px`, height: 8, borderRadius: 5, background: RED, transform: 'rotate(-3deg)' }} />}
          </div>
        );
      })}
    </>
  );
};
const Magnifier: React.FC<{ s: number; e: number }> = ({ s, e }) => {
  const f = useCurrentFrame();
  if (f < s || f > e) return null;
  const p = Math.min(1, (f - s) / (e - s));
  const col = Math.min(4, Math.floor(p * 5));
  const cx = BX + col * PX + 215;
  return (
    <svg width={130} height={130} style={{ position: 'absolute', left: cx - 48, top: BY - 12, opacity: ease(f, s, 8) }}>
      <circle cx={48} cy={48} r={38} fill="rgba(123,97,255,0.12)" stroke={VIO} strokeWidth={9} />
      <path d="M76 76 L118 118" stroke={VIO} strokeWidth={13} strokeLinecap="round" />
    </svg>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => (
  <>
    {([[260, 210], [560, 520], [1450, 190], [1250, 520], [1600, 440], [150, 520]] as const).map(([x, y], i) => (
      <Pop key={i} x={x} y={y} s={3 + i * 5}><QTile size={140} /></Pop>
    ))}
    <Pop x={830} y={300} s={2}><GTile d="5" size={260} glow /></Pop>
    <Cr cx={960} y={170} s={at(scene, 0, 0.55)} w={150} />
  </>
);

const Question: SceneComponent = ({ scene }) => {
  const p = [0.28, 0.42, 0.55, 0.7, 0.84].map((t) => at(scene, 3, t));
  return (
    <>
      <QCard y={170} w={1800} sz={60} start={4}>
        How many whole numbers from <Mark on={at(scene, 1, 0.5)}>2 to 100</Mark> have 5 as their <Mark on={at(scene, 2, 0.45)}>largest prime factor</Mark>?
      </QCard>
      <ChoiceRow x={120} y={470} size={64} start={at(scene, 0, 0.5)} pulses={p} />
    </>
  );
};

const Nd: React.FC<{ cx: number; cy: number; s: number; n: string; kind?: 'p2' | 'p5' | 'p7' | 'c' }> = ({ cx, cy, s, n, kind = 'c' }) => (
  <Pop x={cx - 50} y={cy - 50} s={s}>
    <div style={{ background: '#fff', borderRadius: 15, width: 100, height: 100 }}>
      {kind === 'p5' ? <GTile d={n} size={100} /> : kind === 'p2' ? <BTile d={n} size={100} /> : kind === 'p7' ? <RTile d={n} size={100} /> : <Tile d={n} size={100} />}
    </div>
  </Pop>
);
const Ln: React.FC<{ a: [number, number]; b: [number, number]; s: number }> = ({ a, b, s }) => {
  const f = useCurrentFrame();
  if (f < s) return null;
  const p = ease(f, s, 12);
  return <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}><line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke="#b9c0d3" strokeWidth={6} strokeLinecap="round" /></svg>;
};

const Asked: SceneComponent = ({ scene }) => {
  const t = (i: number, k: number) => at(scene, i, k);
  const N60 = [420, 150], A = [300, 290], N30 = [540, 290], B = [420, 430], N15 = [660, 430], P3 = [540, 570], P5 = [780, 570];
  const N35 = [1350, 150], F5 = [1230, 290], F7 = [1470, 290];
  return (
    <>
      <Ln a={[N60[0], N60[1]]} b={[A[0], A[1]]} s={t(0, 0.2)} /><Ln a={[N60[0], N60[1]]} b={[N30[0], N30[1]]} s={t(0, 0.2)} />
      <Ln a={[N30[0], N30[1]]} b={[B[0], B[1]]} s={t(0, 0.35)} /><Ln a={[N30[0], N30[1]]} b={[N15[0], N15[1]]} s={t(0, 0.35)} />
      <Ln a={[N15[0], N15[1]]} b={[P3[0], P3[1]]} s={t(0, 0.5)} /><Ln a={[N15[0], N15[1]]} b={[P5[0], P5[1]]} s={t(0, 0.5)} />
      <Nd cx={N60[0]} cy={N60[1]} s={t(0, 0.05)} n="60" />
      <Nd cx={A[0]} cy={A[1]} s={t(0, 0.22)} n="2" kind="p2" /><Nd cx={N30[0]} cy={N30[1]} s={t(0, 0.22)} n="30" />
      <Nd cx={B[0]} cy={B[1]} s={t(0, 0.37)} n="2" kind="p2" /><Nd cx={N15[0]} cy={N15[1]} s={t(0, 0.37)} n="15" />
      <Nd cx={P3[0]} cy={P3[1]} s={t(0, 0.52)} n="3" kind="p2" /><Nd cx={P5[0]} cy={P5[1]} s={t(0, 0.52)} n="5" kind="p5" />
      <Cr cx={P5[0]} y={P5[1] - 140} s={t(0, 0.8)} w={90} />
      <Pop x={P5[0] + 80} y={P5[1] - 30} s={t(0, 0.9)}><Ck s={70} /></Pop>
      <Ln a={[N35[0], N35[1]]} b={[F5[0], F5[1]]} s={t(1, 0.2)} /><Ln a={[N35[0], N35[1]]} b={[F7[0], F7[1]]} s={t(1, 0.2)} />
      <Nd cx={N35[0]} cy={N35[1]} s={t(1, 0.05)} n="35" />
      <Nd cx={F5[0]} cy={F5[1]} s={t(1, 0.25)} n="5" kind="p5" /><Nd cx={F7[0]} cy={F7[1]} s={t(1, 0.25)} n="7" kind="p7" />
      <Cr cx={F5[0]} y={F5[1] - 140} s={t(1, 0.3)} w={90} cx2={F7[0]} m={t(1, 0.55)} />
      <Pop x={N35[0] - 190} y={N35[1] - 36} s={t(1, 0.8)}><Xm s={72} /></Pop>
      <Pop x={100} y={730} s={t(2, 0.2)}><Pl size={56}>at least one 5</Pl></Pop>
      <Pop x={820} y={730} s={t(2, 0.55)}><Pl size={56} color={RED}>no prime bigger than 5</Pl></Pop>
    </>
  );
};

const Pause: React.FC<{ scene: Scene; tag?: boolean; prime?: string }> = ({ scene, tag, prime = '5' }) => (
  <>
    {tag && <Pop x={60} y={120} s={0}><Pl solid size={52}>Your turn!</Pl></Pop>}
    <QCard w={1240} sz={48} y={tag ? 240 : 140}>How many whole numbers from 2 to 100 have {prime} as their largest prime factor?</QCard>
    {!tag && <ChoiceRow x={60} y={440} size={48} />}
    <div style={{ position: 'absolute', left: 120, top: 620 }}>{prime === '5' ? <GTile d="5" size={150} /> : <Tile d="7" size={150} color={VIO} fill={VT} />}</div>
    <Cr cx={195} y={560} s={0} w={90} />
    <Pop x={330} y={650} s={0}><Pl size={56} color={prime === '5' ? GRN : VIO}>largest prime factor = {prime}</Pl></Pop>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const SolList: SceneComponent = ({ scene }) => {
  const a = at(scene, 0, 0.55), b = at(scene, 0, 0.95);
  return (
    <>
      <Board fillAt={(m) => a + ((b - a) * (m - 1)) / 19} splitAt={at(scene, 1, 0.2)} hlM={at(scene, 2, 0.1)} />
      <Pop x={BX} y={BY + 4 * PY} s={at(scene, 1, 0.78)}><Pl solid size={64}>20 numbers</Pl></Pop>
      <Magnifier s={at(scene, 2, 0.1)} e={at(scene, 2, 0.9)} />
    </>
  );
};

const SolCross: SceneComponent = ({ scene }) => {
  const end = at(scene, 4, 1) - 6;
  const red: Record<number, number> = { 7: at(scene, 0, 0.3), 11: at(scene, 0, 0.4), 13: at(scene, 0, 0.5), 17: at(scene, 0, 0.6), 19: at(scene, 0, 0.7), 14: at(scene, 1, 0.45) };
  const L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const gy = BY + 4 * PY; // row 5 (past the board edge)
  return (
    <>
      <Board fillAt={() => 0} splitAt={0} redAt={red} keepAt={at(scene, 4, 0.1)} />
      <Pop x={BX} y={gy + 20} s={at(scene, 1, 0.6)} e={L3}><Pl size={56} color={RED}>70 = 5 × 2 × 7: a 7 hides</Pl></Pop>
      <Ch x={BX} y={gy} s={at(scene, 2, 0.3)} e={L4 + 90} n="21 = 3 × 7" size={52} color={RED} dashed mark="bad" />
      <Ch x={BX + PX + 70} y={gy} s={at(scene, 2, 0.55)} e={L4 + 90} n="22 = 2 × 11" size={52} color={RED} dashed mark="bad" />
      <Txt x={980} y={gy + 6} s={at(scene, 2, 0.8)} e={L4} size={56} color={MET}>past 20</Txt>
      <Pop x={900} y={gy + 6} s={at(scene, 3, 0.45)} e={L5}><Pl size={64} color={VIO}>20 − 6</Pl></Pop>
      <Pop x={BX} y={gy + 6} s={L5 + 12}><Pl solid color={OK} size={64}>14 numbers</Pl></Pop>
      <ChoiceRow x={600} y={gy + 8} size={48} start={L5 + 6} greenAt={L5 + 24} />
      <Confetti x={1450} y={gy + 40} start={end} seed={4} />
      <Chime start={end} />
    </>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const ry = [230, 350, 470, 590];
  const badge = [at(scene, 1, 0.88), at(scene, 2, 0.88), at(scene, 3, 0.9), at(scene, 4, 0.92)];
  const lab = [at(scene, 1, 0.08), at(scene, 2, 0.08), at(scene, 3, 0.08), at(scene, 4, 0.08)];
  const rows: { label: string; col: string; chips: [string, number][]; bad?: [string, number] }[] = [
    { label: 'only 2s', col: BLU, chips: [['1', 0.2], ['2', 0.3], ['4', 0.4], ['8', 0.5], ['16', 0.6]] },
    { label: 'one 3, no 5', col: BLU, chips: [['3', 0.2], ['6', 0.32], ['12', 0.44]], bad: ['24', 0.62] },
    { label: 'two 3s, no 5', col: BLU, chips: [['9', 0.3], ['18', 0.45]], bad: ['27', 0.62] },
    { label: 'with a 5', col: GRN, chips: [['5', 0.25], ['10', 0.4], ['15', 0.55], ['20', 0.7]] },
  ];
  const num = ['5', '3', '2', '4'];
  const L6 = at(scene, 5), L7 = at(scene, 6);
  return (
    <>
      {[['2', BLU], ['3', BLU], ['5', GRN]].map(([d, c], i) => (
        <Pop key={d} x={90 + i * 120} y={128} s={at(scene, 0, 0.3 + i * 0.18)}><Tile d={d} size={90} color={c} fill={c === GRN ? GT : BT} /></Pop>
      ))}
      <Pop x={470} y={128} s={at(scene, 0, 0.85)}><Pl size={56} color={VIO}>up to 20</Pl></Pop>
      {rows.map((r, k) => (
        <div key={k}>
          <Pop x={80} y={ry[k]} s={lab[k]}>
            <div style={{ width: 1750, height: 108, boxSizing: 'border-box', border: `5px solid ${r.col}`, borderRadius: 26, background: r.col === GRN ? 'rgba(12,194,129,0.06)' : 'rgba(60,131,246,0.06)' }} />
          </Pop>
          <Pop x={110} y={ry[k] + 16} s={lab[k]}><Pl size={50} color={r.col}>{r.label}</Pl></Pop>
          {r.chips.map(([n, t], i) => <Ch key={n} x={580 + i * 140} y={ry[k] + 16} s={at(scene, k + 1, t)} n={n} size={56} color={r.col} pulse={k === 0 && n === '1' ? at(scene, 1, 0.66) : undefined} />)}
          {r.bad && <Ch x={580 + r.chips.length * 140} y={ry[k] + 16} s={at(scene, k + 1, r.bad[1])} n={r.bad[0]} size={56} color={RED} mark="bad" strike={at(scene, k + 1, r.bad[1] + 0.12)} pulse={at(scene, k + 1, r.bad[1])} />}
          <Dot x={1690} y={ry[k] + 14} s={badge[k]} n={num[k]} color={r.col} />
        </div>
      ))}
      <Pop x={90} y={722} s={L6 + 6}><div style={{ fontSize: 76, fontWeight: 900 }}><span style={{ color: GRN }}>5</span> + <span style={{ color: BLU }}>3</span> + <span style={{ color: BLU }}>2</span> + <span style={{ color: GRN }}>4</span> = <span style={{ color: OK }}>14</span></div></Pop>
      <Pop x={880} y={732} s={at(scene, 6, 0.5)}><Pl size={50} color={VIO}>big range? build the partners</Pl></Pop>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 4].map((i) => at(scene, i));
  const A = { x: 60, y: 130 }, D = { x: 980, y: 130 }, B = { x: 60, y: 470 }, E = { x: 980, y: 470 };
  const hdr = (p: { x: number; y: number }, t: string, s: number) => <Txt x={p.x + 30} y={p.y + 18} s={s} size={60} color={RED}>{t}</Txt>;
  return (
    <>
      <Grp from={0} dimAt={L[1]}>
        <Card x={E.x} y={E.y} />
        {hdr(E, 'E  20', 4)}
        <Txt x={E.x + 30} y={E.y + 110} s={at(scene, 0, 0.3)} size={52} color={C.muted}>every multiple of 5</Txt>
        <Ch x={E.x + 30} y={E.y + 190} s={at(scene, 0, 0.6)} n={<>35 = 5 × <span style={{ color: RED }}>7</span></>} size={56} color={RED} mark="bad" />
      </Grp>
      <Grp from={L[1]} dimAt={L[2]}>
        <Card x={D.x} y={D.y} />
        {hdr(D, 'D  15', L[1])}
        <Txt x={D.x + 30} y={D.y + 105} s={at(scene, 1, 0.3)} size={56}>20 − 5 = 15</Txt>
        <Ch x={D.x + 30} y={D.y + 205} s={at(scene, 1, 0.75)} n={<>70 = 5 × 2 × <span style={{ color: RED }}>7</span></>} size={52} color={RED} mark="bad" />
      </Grp>
      <Grp from={L[2]} dimAt={L[3]}>
        <Card x={A.x} y={A.y} />
        {hdr(A, 'A  10', L[2])}
        <Txt x={A.x + 230} y={A.y + 24} s={at(scene, 2, 0.3)} size={48}>only one 5 allowed</Txt>
        {['25', '50', '75', '100'].map((n, i) => <Ch key={n} x={A.x + 24 + i * 205} y={A.y + 120} s={at(scene, 3, 0.2 + i * 0.12)} n={n} size={52} color={OK} mark="ok" />)}
        <Txt x={A.x + 30} y={A.y + 235} s={at(scene, 3, 0.55)} size={52} color={RED}>14 − 4 = 10</Txt>
      </Grp>
      <Grp from={L[3]}>
        <Card x={B.x} y={B.y} />
        {hdr(B, 'B  12', L[3])}
        <Ch x={B.x + 30} y={B.y + 100} s={at(scene, 4, 0.4)} n="5" size={52} color={RED} strike={at(scene, 4, 0.6)} />
        <Ch x={B.x + 170} y={B.y + 100} s={at(scene, 4, 0.5)} n="25" size={52} color={RED} strike={at(scene, 4, 0.72)} />
        <Txt x={B.x + 340} y={B.y + 108} s={at(scene, 4, 0.82)} size={52} color={RED}>14 − 2 = 12</Txt>
        <Txt x={B.x + 30} y={B.y + 215} s={at(scene, 5, 0.35)} size={48} color={OK}>only 5 inside? 5 is the largest</Txt>
      </Grp>
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => (
  <>
    <Pop x={60} y={130} s={0}><Pl solid size={56}>Your turn!</Pl></Pop>
    <QCard y={260} w={1800} sz={56} start={4}>Take the whole numbers from 2 to 100. How many have <Mark on={at(scene, 1, 0.5)}>7 as their largest prime factor</Mark>?</QCard>
    <div style={{ position: 'absolute', left: 120, top: 560 }}><Tile d="7" size={150} color={VIO} fill={VT} /></div>
    <Cr cx={195} y={500} s={at(scene, 1, 0.3)} w={90} />
    <Pop x={330} y={590} s={at(scene, 1, 0.6)}><Pl size={60} color={VIO}>largest prime factor = 7</Pl></Pop>
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const end = at(scene, 4, 1) - 6;
  const pos = (m: number) => ({ x: 100 + ((m - 1) % 7) * 230, y: 280 + Math.floor((m - 1) / 7) * 130 });
  const f = useCurrentFrame();
  const redT: Record<number, number> = { 11: at(scene, 1, 0.55), 13: at(scene, 1, 0.75) };
  return (
    <>
      <Pop x={100} y={120} s={at(scene, 0, 0.1)}><div style={{ fontSize: 80, fontWeight: 900 }}>7 × 14 = <span style={{ color: VIO }}>98</span></div></Pop>
      {Array.from({ length: 14 }, (_, i) => i + 1).map((m) => {
        const { x, y } = pos(m);
        const bad = m === 11 || m === 13;
        return <Ch key={m} x={x} y={y} s={at(scene, 0, 0.35 + (m - 1) * 0.04)} n={<>7 × {m}</>} size={50} color={m === 7 && f >= at(scene, 1, 0.2) ? OK : bad && f >= redT[m] ? RED : '#cfd4e2'} strike={bad ? redT[m] : undefined} pulse={m === 7 ? at(scene, 1, 0.2) : undefined} />;
      })}
      <Txt x={100} y={570} s={at(scene, 1, 0.25)} size={52} color={OK}>7 stays allowed</Txt>
      <Ch x={900} y={560} s={at(scene, 2, 0.35)} n="22 = 2 × 11" size={52} color={RED} dashed mark="bad" />
      <Txt x={1380} y={566} s={at(scene, 2, 0.8)} size={52} color={MET}>past 14</Txt>
      <Pop x={100} y={690} s={at(scene, 3, 0.4)}><Pl size={64} color={VIO}>14 − 2</Pl></Pop>
      <Pop x={600} y={690} s={at(scene, 4, 0.3)}><Pl solid color={OK} size={72}>12 numbers</Pl></Pop>
      <Confetti x={1150} y={720} start={end} seed={9} />
      <Chime start={end} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => (
  <>
    <Pop x={100} y={130} s={at(scene, 0, 0.1)}>
      <div style={{ fontSize: 90, fontWeight: 900 }}>number = <span style={{ color: GRN }}>prime</span> × <span style={{ color: VIO }}>partner</span></div>
    </Pop>
    <Pop x={100} y={330} s={at(scene, 1, 0.1)}><Pl size={60} color={GRN}>keep: no bigger prime inside</Pl></Pop>
    <Pop x={100} y={520} s={at(scene, 1, 0.45)}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 24, fontSize: 84, fontWeight: 900 }}>
        <div style={{ background: '#fff', border: '6px solid #cfd4e2', borderRadius: 26, padding: '6px 40px' }}>70 = 5 × 2 × <span style={{ color: RED, display: 'inline-block', }}>7</span></div>
        <Pl size={52} color={RED}>a 7 hides inside</Pl>
      </div>
    </Pop>
    <SignOff start={at(scene, 2, 0.1)} text="Happy hunting!" />
  </>
);

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: ({ scene }) => <Pause scene={scene} />,
  'sol1-list': SolList,
  'sol1-cross': SolCross,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: ({ scene }) => <Pause scene={scene} tag prime="7" />,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): a crowned green 5 above the small primes 2 and 3 inside a rope, a red 7 kept outside. No count, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Who Wears', 'the', <span key="u" style={{ color: RED }}>Crown?</span>]}>
    <div style={{ position: 'relative', width: 640, height: 620 }}>
      <svg width={640} height={620} style={{ position: 'absolute', left: 0, top: 0 }}>
        <ellipse cx={310} cy={290} rx={285} ry={265} fill="none" stroke="#b08955" strokeWidth={12} strokeDasharray="3 18" strokeLinecap="round" />
      </svg>
      <div style={{ position: 'absolute', left: 230, top: 45 }}><Crown w={160} /></div>
      <div style={{ position: 'absolute', left: 210, top: 185 }}><GTile d="5" size={200} glow /></div>
      <div style={{ position: 'absolute', left: 130, top: 395 }}><BTile d="2" size={120} /></div>
      <div style={{ position: 'absolute', left: 275, top: 395 }}><BTile d="3" size={120} /></div>
      <div style={{ position: 'absolute', left: 500, top: 490 }}><RTile d="7" size={120} /></div>
    </div>
  </ThumbFrame>
);

export type { Scene };
