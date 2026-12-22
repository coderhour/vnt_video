import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-22-gcd-sum-to-720';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const G2 = C.primary; // twos part (16)
const G3 = C.violet; // threes part (9)
const G5 = C.amber; // fives part (5)
const OK = C.green;
const RED = C.red;
const MET = '#8d9ab3';
const NEU = '#e8eaf1';
const tc = (col: string, s: string) => T`\textcolor{${col}}{${s}}`;
const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));

/** Frame (scene-relative) just before the end of line i: answer chimes go here. */
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 8;

// ---------- building blocks ----------
const Eq: React.FC<{ x: number; y: number; tex: string; start: number; size?: number; center?: boolean; color?: string }> = ({ x, y, tex, start, size = 72, center = true, color = C.ink }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 10)) * 12}px)`, whiteSpace: 'nowrap', opacity: ease(f, start, 8), fontWeight: 800 }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; color: string; size?: number; center?: boolean; soft?: boolean; fg?: string; children: React.ReactNode }> = ({ x, y, start, color, size = 56, center = true, soft = false, fg, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: fg ?? (soft ? color : '#fff'), border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 26px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, start, size = 52, color = C.ink, weight = 800, center = true, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) }}>{children}</div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; color?: string }> = ({ x, y, w, h, start, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) }} />;
};

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * (1 - ease(f, to - 8, 8)) }}>{children}</div>;
};

const Cross: React.FC<{ x: number; y: number; start: number; size?: number }> = ({ x, y, start, size = 90 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${pop(f, start)})`, width: size, height: size, borderRadius: '50%', background: RED, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.7, fontWeight: 900 }}>✕</div>
  );
};

const Tick: React.FC<{ x: number; y: number; start: number; children: React.ReactNode; color?: string; size?: number }> = ({ x, y, start, children, color = OK, size = 56 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translateX(-50%)', display: 'flex', alignItems: 'center', gap: 18, whiteSpace: 'nowrap', fontSize: size, fontWeight: 900, color, opacity: ease(f, start, 8) }}>
      <svg width={size + 8} height={size + 8} viewBox="0 0 54 54"><circle cx={27} cy={27} r={27} fill={color} /><path d="M14 28 L24 38 L41 17" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
      {children}
    </div>
  );
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** The pinned "720 = 16 × 9 × 5", top right under the badge. */
const Pin: React.FC<{ from?: number }> = ({ from = 0 }) => {
  const f = useCurrentFrame();
  if (f < from) return null;
  return (
    <div style={{ position: 'absolute', right: 60, top: 92, background: C.card, borderRadius: 999, padding: '2px 28px', boxShadow: '0 4px 16px rgba(30,40,80,0.08)', opacity: ease(f, from, 12), whiteSpace: 'nowrap', fontWeight: 800 }}>
      <Tex tex={T`720 = ${tc(G2, '16')} \times ${tc(G3, '9')} \times ${tc(G5, '5')}`} size={48} />
    </div>
  );
};

// a rounded square with a big number
const Sq: React.FC<{ x: number; y: number; w: number; h: number; start: number; bg?: string; fg?: string; border?: string; size?: number; dashed?: boolean; children: React.ReactNode }> = ({ x, y, w, h, start, bg = '#fff', fg = C.ink, border = 'transparent', size = 56, dashed = false, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = Math.min(1.1, pop(f, start));
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: Math.round(Math.min(w, h) * 0.22), background: bg, color: fg, border: `5px ${dashed ? 'dashed' : 'solid'} ${border}`, fontSize: size, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: dashed ? 'none' : '0 4px 12px rgba(30,40,80,0.10)', opacity: ease(f, start, 6), transform: `scale(${0.7 + 0.3 * p})` }}>
      {children}
    </div>
  );
};

// ---------- question card and choices ----------
const QCard: React.FC<{ x?: number; y?: number; w: number; start?: number; children: React.ReactNode }> = ({ x = 60, y = 190, w, start = 0, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8), fontWeight: 700, whiteSpace: 'nowrap' }}>
      {children}
    </div>
  );
};
const CH: [string, string][] = [['A', '3780'], ['B', '9072'], ['C', '12096'], ['D', '21600'], ['E', '43200']];

const ChoiceChip: React.FC<{ x: number; y: number; i: number; w: number; size: number; start: number; lit?: number; pulse?: boolean }> = ({ x, y, i, w, size, start, lit = 0, pulse = false }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = pulse ? Math.sin(Math.PI * Math.min(1, Math.max(0, (f - start) / 30))) : 0;
  const [l, v] = CH[i];
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', textAlign: 'center', whiteSpace: 'nowrap', background: lit > 0.01 ? OK : C.card, color: lit > 0.01 ? '#fff' : C.ink, border: `4px solid ${p > 0.05 ? G3 : lit > 0.01 ? OK : 'transparent'}`, borderRadius: 18, padding: '8px 0', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', opacity: ease(f, start, 6), transform: `scale(${1 + 0.1 * p + 0.06 * lit})` }}>
      <span style={{ color: lit > 0.01 ? '#fff' : G3, marginRight: 12 }}>{l}</span>
      {v}
    </div>
  );
};
const CW = 345, CGAP = 16, CX0 = 65;

const Btn: React.FC<{ x: number; y: number; start: number; litAt?: number; children: React.ReactNode }> = ({ x, y, start, litAt = INF, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const lit = ease(f, litAt, 8);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(-50%) scale(${1 + 0.06 * lit})`, whiteSpace: 'nowrap', opacity: ease(f, start, 8), background: lit > 0.5 ? OK : NEU, color: lit > 0.5 ? '#fff' : MET, border: `4px solid ${lit > 0.5 ? OK : '#cfd4e2'}`, borderRadius: 26, padding: '10px 44px', fontSize: 64, fontWeight: 900 }}>{children}</div>
  );
};

// ---------- tiles with gcd badges ----------
const Bdg: React.FC<{ x: number; y: number; w: number; h: number; start: number; color: string; bg: string; fg?: string; size?: number; children: React.ReactNode }> = ({ x, y, w, h, start, color, bg, fg = C.ink, size = 52, children }) => (
  <Sq x={x} y={y} w={w} h={h} start={start} bg={bg} fg={fg} border={color} size={size}>{children}</Sq>
);

// ---------- intro ----------
const SK = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
const Intro: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1);
  const TX = (i: number) => 110 + i * 114;
  return (
    <>
      {SK.map((k, i) => (
        <div key={k}>
          <Sq x={TX(i)} y={200} w={104} h={100} start={-5} size={56} border="#cfd4e2">{k}</Sq>
          <Bdg x={TX(i)} y={320} w={104} h={90} start={at(scene, 0, 0.1 + 0.62 * (i / 12))} color={G3} bg="rgba(123,97,255,0.14)" size={56}>{gcd(k, 720)}</Bdg>
        </div>
      ))}
      <Label x={1520} y={225} start={-5} size={80} color={MET} weight={900}>…</Label>
      <Label x={1520} y={340} start={at(scene, 0, 0.7)} size={80} color={MET} weight={900}>…</Label>
      <Sq x={1580} y={185} w={220} h={120} start={-5} size={72} border={G2}>720</Sq>
      <Bdg x={1580} y={320} w={220} h={100} start={at(scene, 0, 0.85)} color={G3} bg="rgba(123,97,255,0.14)" size={72}>720</Bdg>
      <Label x={960} y={440} start={at(scene, 0, 0.3)} size={52} color={MET}>each number k, and its GCD with 720 below it</Label>
      <Eq x={960} y={530} tex={T`\Sigma = ?`} start={L1 + 4} size={150} color={G3} />
      <Btn x={620} y={720} start={at(scene, 1, 0.2)}>Over 10,000</Btn>
      <Btn x={1300} y={720} start={at(scene, 1, 0.45)}>Under 10,000</Btn>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const st = [at(scene, 3, 0.02), at(scene, 3, 0.5), at(scene, 4, 0.02), at(scene, 4, 0.5), at(scene, 5, 0.05)];
  return (
    <>
      <QCard x={60} y={190} w={1500} start={0}>
        <div><Tex tex={T`\gcd(1,720)+\gcd(2,720)+\gcd(3,720)`} size={68} /></div>
        <div><Tex tex={T`+\cdots+\gcd(720,720) = ?`} size={68} /></div>
      </QCard>
      {CH.map((_, i) => <ChoiceChip key={i} i={i} x={CX0 + i * (CW + CGAP)} y={500} w={CW} size={58} start={st[i]} pulse />)}
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1);
  const U = (s: string) => T`\underline{\textcolor{#2f80ed}{${s}}}`;
  return (
    <>
      <Win from={0} to={L1}>
        <Eq x={960} y={220} tex={T`\gcd(21,720) = ${U('3')}`} start={at(scene, 0, 0.55)} size={120} />
        <Eq x={960} y={400} tex={T`21 = ${U('3')} \times 7`} start={at(scene, 0, 0.2)} size={84} />
        <Eq x={960} y={520} tex={T`720 = ${U('3')} \times 240`} start={at(scene, 0, 0.35)} size={84} />
        <Label x={960} y={650} start={at(scene, 0, 0.4)} size={56} color={C.muted}>the biggest shared number is 3</Label>
      </Win>
      <Win from={L1}>
        <Eq x={960} y={330} tex={T`720 = ${tc(G2, '16')} \times ${tc(G3, '9')} \times ${tc(G5, '5')}`} start={at(scene, 1, 0.45)} size={150} />
      </Win>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={190} w={1240}>
      <div><Tex tex={T`\gcd(1,720)+\gcd(2,720)+\gcd(3,720)`} size={50} /></div>
      <div><Tex tex={T`+\cdots+\gcd(720,720) = ?`} size={50} /></div>
    </QCard>
    {CH.map((_, i) => <ChoiceChip key={i} i={i} x={60 + (i % 3) * 420} y={470 + Math.floor(i / 3) * 100} w={400} size={52} start={0} />)}
    <Countdown scene={scene} seconds={5} x={1600} y={570} tick={TICK} />
    <Pin />
  </>
);

// ---------- solution 1: split ----------
const BX = (i: number) => 148 + i * 104;
const BADGE16 = [1, 2, 1, 4, 1, 2, 1, 8, 1, 2, 1, 4, 1, 2, 1, 16];
const SolSplit: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4);
  const rows: [string, string, string, string][] = [
    [tc(G2, '16') + T` = 2^4`, 'all the twos', G2, '0.1'],
    [tc(G3, '9') + T` = 3^2`, 'the threes', G3, '0.35'],
    [tc(G5, '5'), 'the five', G5, '0.6'],
  ];
  const hi = ease(f, at(scene, 4, 0.7), 10);
  return (
    <>
      <Win from={0} to={L2}>
        {rows.map(([tex, lab, col, t], i) => (
          <div key={i}>
            <Eq x={300} y={200 + i * 110} tex={tex} start={at(scene, 0, +t)} size={80} center={false} />
            <Label x={760} y={216 + i * 110} start={at(scene, 0, +t + 0.08)} size={56} color={col} center={false}>{lab}</Label>
          </div>
        ))}
      </Win>
      <Win from={L1} to={L2}>
        <Eq x={960} y={560} tex={T`\gcd(k,720) = ${tc(G2, T`\gcd(k,16)`)} \cdot ${tc(G3, T`\gcd(k,9)`)} \cdot ${tc(G5, T`\gcd(k,5)`)}`} start={at(scene, 1, 0.15)} size={66} />
      </Win>
      <Win from={L2} to={L4}>
        <Eq x={960} y={200} tex={T`\gcd(k,720) = ${tc(G2, T`\gcd(k,16)`)} \cdot ${tc(G3, T`\gcd(k,9)`)} \cdot ${tc(G5, T`\gcd(k,5)`)}`} start={L2 + 2} size={56} />
        <Eq x={380} y={330} tex={tc(G2, T`\gcd(60,16) = 4`)} start={at(scene, 2, 0.3)} size={68} />
        <Eq x={960} y={330} tex={tc(G3, T`\gcd(60,9) = 3`)} start={at(scene, 2, 0.5)} size={68} />
        <Eq x={1540} y={330} tex={tc(G5, T`\gcd(60,5) = 5`)} start={at(scene, 2, 0.75)} size={68} />
        <Eq x={960} y={500} tex={T`${tc(G2, '4')} \times ${tc(G3, '3')} \times ${tc(G5, '5')} = 60`} start={at(scene, 3, 0.05)} size={110} />
        <Eq x={800} y={670} tex={T`\gcd(60,720) = 60`} start={at(scene, 3, 0.45)} size={100} />
        <Tick x={1480} y={690} start={at(scene, 3, 0.7)}>same!</Tick>
      </Win>
      <Win from={L4}>
        {range(16).map((i) => (
          <div key={i}>
            <Sq x={BX(i)} y={200} w={90} h={70} start={L4} size={52} border="#cfd4e2">{i + 1}</Sq>
            <Bdg x={BX(i)} y={282} w={90} h={70} start={at(scene, 4, 0.08 + 0.2 * (i / 16))} color={G2} bg="rgba(12,194,129,0.16)">{BADGE16[i]}</Bdg>
            <Sq x={BX(i)} y={430} w={90} h={70} start={L4} size={52} border="#cfd4e2">{i + 17}</Sq>
            <Bdg x={BX(i)} y={512} w={90} h={70} start={at(scene, 4, 0.3 + 0.2 * (i / 16))} color={G2} bg="rgba(12,194,129,0.16)">{BADGE16[i]}</Bdg>
          </div>
        ))}
        {/* 1 and 17 together */}
        <div style={{ position: 'absolute', left: BX(0) - 12, top: 188, width: 114, height: 410, boxSizing: 'border-box', border: `6px solid ${RED}`, borderRadius: 24, opacity: hi }} />
        <Label x={BX(1) + 100} y={366} start={at(scene, 4, 0.7)} size={50} color={RED} weight={900} center={false}>17 acts like 1</Label>
        <Chip x={420} y={660} start={at(scene, 4, 0.2)} color={G2} size={52} soft>repeats every 16</Chip>
        <Chip x={1010} y={660} start={at(scene, 4, 0.75)} color={G3} size={52} soft>repeats every 9</Chip>
        <Chip x={1520} y={660} start={at(scene, 4, 0.88)} color={G5} size={52} soft>every 5</Chip>
      </Win>
      <Pin />
    </>
  );
};

// ---------- solution 1: grid for 12 ----------
const ROWR = [1, 2, 3, 0];
const COLR = [1, 2, 0];
const GRID = [[1, 5, 9], [10, 2, 6], [7, 11, 3], [4, 8, 12]];
const GX = (c: number) => 650 + c * 200;
const GY = (r: number) => 330 + r * 100;
const SolGrid: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4), L5 = at(scene, 5), L6 = at(scene, 6), L7 = at(scene, 7);
  const prod = ease(f, L6 + 6, 12);
  const rowParts = [1, 2, 1, 4], colParts = [1, 1, 3];
  const six = ease(f, at(scene, 6, 0.5), 10);
  return (
    <>
      <Win from={0} to={L1}>
        <Eq x={960} y={330} tex={T`12 = ${tc(G2, '4')} \times ${tc(G3, '3')}`} start={at(scene, 0, 0.2)} size={170} />
      </Win>
      <Win from={L1}>
        <Eq x={70} y={420} tex={T`12 = ${tc(G2, '4')} \times ${tc(G3, '3')}`} start={L1 + 4} size={72} center={false} />
        {/* row remainders */}
        <Label x={560} y={262} start={at(scene, 1, 0.1)} size={48} color={G2} weight={900}>÷ 4 ↓</Label>
        {ROWR.map((r, i) => (
          <Sq key={i} x={520} y={GY(i) + 10} w={80} h={80} start={at(scene, 1, 0.3 + 0.12 * i)} bg={G2} fg="#fff" size={56}>{r}</Sq>
        ))}
        {/* column remainders */}
        <Label x={560} y={190} start={L2 + 2} size={48} color={G3} weight={900}>÷ 3 →</Label>
        {COLR.map((c, i) => (
          <Sq key={i} x={GX(i) + 60} y={185} w={80} h={70} start={at(scene, 2, 0.08 + 0.1 * i)} bg={G3} fg="#fff" size={56}>{c}</Sq>
        ))}
        {/* cells */}
        {ROWR.map((_, r) => COLR.map((__, c) => (
          <div key={`${r}${c}`} style={{ position: 'absolute', left: GX(c) + 4, top: GY(r) + 4, width: 192, height: 92, boxSizing: 'border-box', border: '4px solid #d6dae6', borderRadius: 18, background: '#fff', opacity: ease(f, at(scene, 1, 0.25), 10) }} />
        )))}
        {/* numbers drop in */}
        {ROWR.map((_, r) => COLR.map((__, c) => {
          const n = GRID[r][c];
          const st = at(scene, 2, 0.12 + 0.07 * (n - 1));
          const o = ease(f, st, 8);
          return (
            <div key={n} style={{ position: 'absolute', left: GX(c) + 4, top: GY(r) + 4 + (1 - ease(f, st, 10)) * -50, width: 192, height: 92, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900, color: C.ink, opacity: o * (1 - prod) }}>{n}</div>
          );
        }))}
        {/* products */}
        {ROWR.map((_, r) => COLR.map((__, c) => {
          const v = rowParts[r] * colParts[c];
          const is6 = r === 1 && c === 2;
          return (
            <div key={`p${r}${c}`} style={{ position: 'absolute', left: GX(c) + 4, top: GY(r) + 4, width: 192, height: 92, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900, color: is6 && six > 0.5 ? RED : G3, opacity: prod, borderRadius: 18, boxSizing: 'border-box', border: is6 && six > 0.5 ? `6px solid ${RED}` : 'none' }}>{v}</div>
          );
        }))}
      </Win>
      {/* L3: two numbers in one box */}
      <Win from={L3} to={L4}>
        <Sq x={GX(0) + 108} y={GY(0) - 28} w={96} h={70} start={at(scene, 3, 0.2)} border={RED} dashed size={52} fg={RED}>13</Sq>
        <Eq x={1570} y={400} tex={T`13 - 1 = 12`} start={at(scene, 3, 0.35)} size={84} />
        <Label x={1570} y={510} start={at(scene, 3, 0.7)} size={52} color={RED} weight={900}>too big for 1 to 12</Label>
        <Cross x={1570} y={640} start={at(scene, 3, 0.8)} />
      </Win>
      {/* L4: row parts */}
      <Win from={L4}>
        {rowParts.map((v, i) => (
          <Sq key={i} x={1290} y={GY(i) + 10} w={80} h={80} start={at(scene, 4, 0.3 + 0.1 * i)} bg="rgba(12,194,129,0.16)" border={G2} size={56}>{v}</Sq>
        ))}
        <Eq x={1430} y={485} tex={T`= 8`} start={at(scene, 4, 0.78)} size={96} center={false} color={G2} />
      </Win>
      {/* L5: column parts */}
      <Win from={L5}>
        {colParts.map((v, i) => (
          <Sq key={i} x={GX(i) + 60} y={262} w={80} h={62} start={at(scene, 5, 0.25 + 0.12 * i)} bg="rgba(123,97,255,0.14)" border={G3} size={52}>{v}</Sq>
        ))}
        <Eq x={1290} y={252} tex={T`= 5`} start={at(scene, 5, 0.75)} size={80} center={false} color={G3} />
      </Win>
      <Win from={L6} to={L7}>
        <Eq x={1640} y={640} tex={T`${tc(G2, '2')} \times ${tc(G3, '3')} = 6`} start={at(scene, 6, 0.5)} size={90} />
      </Win>
      <Win from={L7}>
        <Eq x={1630} y={640} tex={T`${tc(G2, '8')} \times ${tc(G3, '5')} = 40`} start={at(scene, 7, 0.4)} size={76} />
        <Eq x={960} y={760} tex={T`1+2+3+4+1+6+1+4+3+2+1+12 = 40`} start={at(scene, 7, 0.65)} size={54} />
      </Win>
      <Pin />
    </>
  );
};

// ---------- tile rows (16 / 9 / 5) ----------
type Grp = { idx: number[]; at: number; bg: string; fg: string };
const TileRow: React.FC<{ n: number; x0: number; y: number; w: number; gap: number; color: string; soft: string; badges: number[]; groups: Grp[]; start: number; bstart: (i: number) => number; size?: number }> = ({ n, x0, y, w, gap, color, soft, badges, groups, start, bstart, size = 52 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {range(n).map((i) => {
        const g = groups.find((gg) => gg.idx.includes(i) && f >= gg.at);
        const x = x0 + i * (w + gap);
        return (
          <div key={i}>
            <Sq x={x} y={y} w={w} h={86} start={start} bg={g ? g.bg : '#fff'} fg={g ? g.fg : C.ink} border={g ? g.bg : '#cfd4e2'} size={size}>{i + 1}</Sq>
            <Sq x={x} y={y + 98} w={w} h={86} start={bstart(i)} bg={g ? g.bg : soft} fg={g ? g.fg : C.ink} border={color} size={size}>{badges[i]}</Sq>
          </div>
        );
      })}
    </>
  );
};
const TG = ['#cdf3e4', '#9fe6c9', '#62d6a8', '#0cc281', '#07805a'];
const TF = [C.ink, C.ink, C.ink, '#fff', '#fff'];
const TP = ['#d9d1ff', '#a897ff', '#7b61ff'];
const TPF = [C.ink, C.ink, '#fff'];
const TA = ['#fde3b0', '#f59f0a'];

const ProdBox: React.FC<{ cx: number; start: number; fillAt: number; color: string; soft: string; label: string; v: number }> = ({ cx, start, fillAt, color, soft, label, v }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const filled = f >= fillAt;
  return (
    <>
      <Sq x={cx - 150} y={200} w={300} h={110} start={start} bg={filled ? soft : '#fff'} border={color} dashed={!filled} fg={color} size={filled ? 84 : 52}>{filled ? <span style={{ transform: `scale(${Math.min(1.15, 0.7 + 0.3 * pop(f, fillAt))})` }}>{v}</span> : label}</Sq>
    </>
  );
};

const IsoBox: React.FC<{ start: number }> = ({ start }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12);
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: o }} width={1920} height={900}>
      <polygon points="150,460 630,460 774,352 294,352" fill="rgba(123,97,255,0.14)" stroke="#b8bfd0" strokeWidth={4} />
      <polygon points="630,460 774,352 774,502 630,610" fill="rgba(245,159,10,0.16)" stroke="#b8bfd0" strokeWidth={4} />
      <polygon points="150,460 630,460 630,610 150,610" fill="rgba(12,194,129,0.16)" stroke="#b8bfd0" strokeWidth={4} />
      <line x1={150} y1={610} x2={630} y2={610} stroke={G2} strokeWidth={14} strokeLinecap="round" />
      <line x1={630} y1={460} x2={774} y2={352} stroke={G3} strokeWidth={14} strokeLinecap="round" />
      <line x1={150} y1={460} x2={150} y2={610} stroke={G5} strokeWidth={14} strokeLinecap="round" />
      <text x={390} y={690} fontSize={64} fontWeight={900} fill={G2} textAnchor="middle">16</text>
      <text x={800} y={380} fontSize={64} fontWeight={900} fill={G3} textAnchor="start">9</text>
      <text x={110} y={556} fontSize={64} fontWeight={900} fill={G5} textAnchor="end">5</text>
    </svg>
  );
};

// ---------- solution 1: pieces ----------
const SolPieces: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2), L5 = at(scene, 5), L7 = at(scene, 7), L8 = at(scene, 8), L9 = at(scene, 9);
  const b9 = [1, 1, 3, 1, 1, 3, 1, 1, 9];
  const b5 = [1, 1, 1, 1, 5];
  const g16: Grp[] = [
    { idx: [0, 2, 4, 6, 8, 10, 12, 14], at: at(scene, 3, 0.05), bg: TG[0], fg: TF[0] },
    { idx: [1, 5, 9, 13], at: at(scene, 3, 0.45), bg: TG[1], fg: TF[1] },
    { idx: [3, 11], at: at(scene, 4, 0.05), bg: TG[2], fg: TF[2] },
    { idx: [7], at: at(scene, 4, 0.4), bg: TG[3], fg: TF[3] },
    { idx: [15], at: at(scene, 4, 0.65), bg: TG[4], fg: TF[4] },
  ];
  const chips16: [string, number][] = [['8 × 1 = 8', at(scene, 3, 0.3)], ['4 × 2 = 8', at(scene, 3, 0.7)], ['2 × 4 = 8', at(scene, 4, 0.2)], ['8', at(scene, 4, 0.5)], ['16', at(scene, 4, 0.75)]];
  const g9: Grp[] = [
    { idx: [0, 1, 3, 4, 6, 7], at: at(scene, 5, 0.5), bg: TP[0], fg: TPF[0] },
    { idx: [2, 5], at: at(scene, 6, 0.05), bg: TP[1], fg: TPF[1] },
    { idx: [8], at: at(scene, 6, 0.4), bg: TP[2], fg: TPF[2] },
  ];
  const g5: Grp[] = [
    { idx: [0, 1, 2, 3], at: at(scene, 7, 0.2), bg: TA[0], fg: C.ink },
    { idx: [4], at: at(scene, 7, 0.5), bg: TA[1], fg: '#fff' },
  ];
  return (
    <>
      <Win from={0} to={L1}>
        <IsoBox start={at(scene, 0, 0.1)} />
        <Label x={1330} y={380} start={at(scene, 0, 0.55)} size={84} weight={900}>720 spots</Label>
        <Label x={1330} y={490} start={at(scene, 0, 0.7)} size={60} color={C.muted}>one number each</Label>
      </Win>
      {/* product row */}
      <ProdBox cx={480} start={L1 + 4} fillAt={at(scene, 4, 0.9)} color={G2} soft="rgba(12,194,129,0.18)" label="16 sum" v={48} />
      <ProdBox cx={960} start={at(scene, 1, 0.3)} fillAt={at(scene, 6, 0.85)} color={G3} soft="rgba(123,97,255,0.16)" label="9 sum" v={21} />
      <ProdBox cx={1440} start={at(scene, 1, 0.55)} fillAt={at(scene, 7, 0.85)} color={G5} soft="rgba(245,159,10,0.2)" label="5 sum" v={9} />
      <Eq x={720} y={208} tex={T`\times`} start={at(scene, 1, 0.3)} size={90} />
      <Eq x={1200} y={208} tex={T`\times`} start={at(scene, 1, 0.55)} size={90} />
      {/* 16 tiles */}
      <Win from={L2} to={L5}>
        <TileRow n={16} x0={148} y={370} w={90} gap={14} color={G2} soft="rgba(12,194,129,0.16)" badges={BADGE16} groups={g16} start={L2 + 2} bstart={(i) => at(scene, 2, 0.15 + 0.55 * (i / 16))} />
        {chips16.map(([t, s], i) => (
          <Chip key={i} x={330 + 315 * i} y={585} start={s} color={TG[i]} fg={TF[i]} size={52}>{t}</Chip>
        ))}
        <Eq x={960} y={700} tex={T`8 + 8 + 8 + 8 + 16 = 48`} start={at(scene, 4, 0.82)} size={84} />
      </Win>
      {/* 9 tiles */}
      <Win from={L5} to={L7}>
        <TileRow n={9} x0={324} y={370} w={120} gap={24} color={G3} soft="rgba(123,97,255,0.14)" badges={b9} groups={g9} start={L5 + 2} bstart={(i) => at(scene, 5, 0.1 + 0.35 * (i / 9))} />
        <Chip x={480} y={585} start={at(scene, 5, 0.75)} color={TP[0]} fg={C.ink} size={52}>6 × 1 = 6</Chip>
        <Chip x={960} y={585} start={at(scene, 6, 0.2)} color={TP[1]} fg={C.ink} size={52}>2 × 3 = 6</Chip>
        <Chip x={1440} y={585} start={at(scene, 6, 0.5)} color={TP[2]} fg="#fff" size={52}>9</Chip>
        <Eq x={960} y={700} tex={T`6 + 6 + 9 = 21`} start={at(scene, 6, 0.6)} size={84} />
      </Win>
      {/* 5 tiles */}
      <Win from={L7} to={L8}>
        <TileRow n={5} x0={505} y={370} w={150} gap={40} color={G5} soft="rgba(245,159,10,0.16)" badges={b5} groups={g5} start={L7 + 2} bstart={(i) => at(scene, 7, 0.1 + 0.1 * i)} />
        <Chip x={580} y={585} start={at(scene, 7, 0.3)} color={TA[0]} fg={C.ink} size={52}>4 × 1 = 4</Chip>
        <Chip x={1340} y={585} start={at(scene, 7, 0.55)} color={TA[1]} fg="#fff" size={52}>5</Chip>
        <Eq x={960} y={700} tex={T`4 + 5 = 9`} start={at(scene, 7, 0.75)} size={84} />
      </Win>
      <Win from={L8} to={L9}>
        <Eq x={960} y={400} tex={T`${tc(G2, '48')} \times ${tc(G3, '21')} = 1008`} start={at(scene, 8, 0.4)} size={110} />
        <Eq x={540} y={570} tex={T`1008 \times ${tc(G5, '9')} =`} start={at(scene, 8, 0.55)} size={110} center={false} />
        <Eq x={1260} y={560} tex={T`9072`} start={at(scene, 8, 0.74)} size={140} center={false} color={OK} />
      </Win>
      <Chime start={lineEnd(scene, 8)} />
      <Confetti x={1560} y={600} start={lineEnd(scene, 8)} seed={11} />
      <Win from={L9}>
        <Eq x={960} y={400} tex={T`${tc(G2, '48')} \times ${tc(G3, '21')} \times ${tc(G5, '9')} = 9072`} start={L9 + 2} size={100} color={OK} />
        {CH.map((_, i) => <ChoiceChip key={i} i={i} x={CX0 + i * (CW + CGAP)} y={540} w={CW} size={58} start={L9} lit={i === 1 ? ease(f, at(scene, 9, 0.1), 8) : 0} />)}
        <Btn x={620} y={690} start={at(scene, 9, 0.3)}>Over 10,000</Btn>
        <Btn x={1300} y={690} start={at(scene, 9, 0.3)} litAt={at(scene, 9, 0.5)}>Under 10,000</Btn>
      </Win>
      <Pin />
    </>
  );
};

// ---------- layered bar charts ----------
type Layer = { cols: number[]; units: number; start: number; tint: string };
const Layers: React.FC<{ n: number; x0: number; colW: number; gap: number; baseY: number; unit: number; layers: Layer[]; labelEvery?: number; labelSize?: number }> = ({ n, x0, colW, gap, baseY, unit, layers, labelEvery = 1, labelSize = 48 }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: x0 - 10, top: baseY, width: n * (colW + gap) - gap + 20, height: 6, background: '#b8bfd0', borderRadius: 3 }} />
      {range(n).map((i) => (i + 1) % labelEvery === 0 ? (
        <div key={i} style={{ position: 'absolute', left: x0 + i * (colW + gap) - 20, width: colW + 40, top: baseY + 12, textAlign: 'center', fontSize: labelSize, fontWeight: 800, color: MET }}>{i + 1}</div>
      ) : null)}
      {layers.map((ly, li) => ly.cols.map((c, j) => {
        let below = 0;
        layers.slice(0, li).forEach((l2) => { if (l2.cols.includes(c)) below += l2.units; });
        const st = ly.start + j * (ly.cols.length > 8 ? 2 : 5);
        if (f < st) return null;
        const p = ease(f, st, 10);
        return (
          <div key={`${li}-${c}`} style={{ position: 'absolute', left: x0 + c * (colW + gap), top: baseY - (below + ly.units) * unit, width: colW, height: ly.units * unit, boxSizing: 'border-box', background: ly.tint, border: '3px solid #fff', borderRadius: 6, transformOrigin: '50% 100%', transform: `scaleY(${p})`, opacity: p }} />
        );
      }))}
    </>
  );
};
const LayerChips: React.FC<{ x: number; y: number; items: [string, number, string, string][]; size?: number }> = ({ x, y, items, size = 50 }) => (
  <>
    {items.map(([t, s, bg, fg], i) => <Chip key={i} x={x} y={y + i * 76} start={s} color={bg} fg={fg} center={false} size={size}>{t}</Chip>)}
  </>
);

const SolLayers: SceneComponent = ({ scene }) => {
  const L6 = at(scene, 6), L8 = at(scene, 8);
  const l16: Layer[] = [
    { cols: range(16), units: 1, start: at(scene, 1, 0.1), tint: TG[0] },
    { cols: [1, 3, 5, 7, 9, 11, 13, 15], units: 1, start: at(scene, 2, 0.15), tint: TG[1] },
    { cols: [3, 7, 11, 15], units: 2, start: at(scene, 3, 0.2), tint: TG[2] },
    { cols: [7, 15], units: 4, start: at(scene, 4, 0.1), tint: TG[3] },
    { cols: [15], units: 8, start: at(scene, 4, 0.55), tint: TG[4] },
  ];
  const l9: Layer[] = [
    { cols: range(9), units: 1, start: at(scene, 6, 0.1), tint: TP[0] },
    { cols: [2, 5, 8], units: 2, start: at(scene, 6, 0.45), tint: TP[1] },
    { cols: [8], units: 6, start: at(scene, 7, 0.05), tint: TP[2] },
  ];
  const lst = range(12);
  return (
    <>
      <Win from={0} to={L6}>
        <Layers n={16} x0={148} colW={90} gap={14} baseY={770} unit={31} layers={l16} />
        <LayerChips x={150} y={195} items={[
          ['16 × 1 = 16', at(scene, 1, 0.8), TG[0], C.ink],
          ['8 × 1 = 8', at(scene, 2, 0.7), TG[1], C.ink],
          ['4 × 2 = 8', at(scene, 3, 0.75), TG[2], C.ink],
          ['2 × 4 = 8', at(scene, 4, 0.4), TG[3], '#fff'],
          ['1 × 8 = 8', at(scene, 4, 0.9), TG[4], '#fff'],
        ]} />
        <Eq x={1250} y={380} tex={T`16 + 8 + 8 + 8 + 8 = 48`} start={at(scene, 5, 0.45)} size={72} />
      </Win>
      <Win from={L6} to={L8}>
        <Layers n={9} x0={300} colW={120} gap={30} baseY={770} unit={55} layers={l9} />
        <LayerChips x={150} y={195} items={[
          ['9 × 1 = 9', at(scene, 6, 0.35), TP[0], C.ink],
          ['3 × 2 = 6', at(scene, 6, 0.85), TP[1], C.ink],
          ['1 × 6 = 6', at(scene, 7, 0.4), TP[2], '#fff'],
        ]} />
        <Eq x={760} y={470} tex={T`9 + 6 + 6 = 21`} start={at(scene, 7, 0.62)} size={84} />
      </Win>
      <Win from={L8}>
        <Eq x={520} y={330} tex={T`2^{10}`} start={at(scene, 8, 0.35)} size={230} color={G2} />
        {lst.map((i) => {
          const w = 520 + ((i * 97) % 5) * 60;
          return <div key={i} style={{ position: 'absolute', left: 950, top: 215 + i * 50, width: w, height: 30, borderRadius: 15, background: '#cfd4e2', opacity: ease(useCurrentFrame(), at(scene, 8, 0.5 + 0.02 * i), 8) * (1 - i * 0.07) }} />;
        })}
        <Label x={1250} y={825} start={at(scene, 8, 0.8)} size={54} color={MET}>…</Label>
      </Win>
      <Pin />
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const t1 = at(scene, 1), t3 = at(scene, 3), t4 = at(scene, 4), t7 = at(scene, 7);
  const head = (start: number, txt: string) => <Chip x={960} y={205} start={start} color={RED} size={60}>{txt}</Chip>;
  return (
    <>
      <Win from={0} to={t1}>
        <Eq x={960} y={230} tex={T`\text{total} = ${tc(G2, '48')} \times 21 \times ${tc(G5, '9')}`} start={at(scene, 0, 0.1)} size={110} />
        <Eq x={960} y={400} tex={T`21 = 3 \times {\color{#ef4343}\boxed{7}}`} start={at(scene, 0, 0.45)} size={110} />
        <Chip x={960} y={600} start={at(scene, 0, 0.75)} color={RED} size={64}>so the total is a multiple of 7</Chip>
      </Win>
      <Win from={t1} to={t3}>
        <Card x={170} y={190} w={1580} h={620} start={t1} />
        {head(t1 + 6, 'Choice D · 21600')}
        <Eq x={960} y={295} tex={T`21600 = 720 \times 30`} start={at(scene, 1, 0.3)} size={96} />
        <Label x={960} y={432} start={at(scene, 1, 0.7)} size={50} color={C.muted}>30 = the number of divisors of 720</Label>
        <Eq x={960} y={520} tex={T`21600 = 2^5 \cdot 3^3 \cdot 5^2`} start={at(scene, 2, 0.05)} size={90} />
        <Label x={960} y={660} start={at(scene, 2, 0.5)} size={60} color={RED} weight={900}>no factor of 7</Label>
        <Cross x={1450} y={688} start={at(scene, 2, 0.55)} size={80} />
      </Win>
      <Win from={t3} to={t4}>
        <Card x={170} y={190} w={1580} h={620} start={t3} />
        {head(t3 + 6, 'Choice E · 43200')}
        <Eq x={960} y={360} tex={T`43200 = 2 \times 21600`} start={at(scene, 3, 0.35)} size={100} />
        <Label x={960} y={560} start={at(scene, 3, 0.7)} size={60} color={RED} weight={900}>no factor of 7</Label>
        <Cross x={1450} y={588} start={at(scene, 3, 0.75)} size={80} />
      </Win>
      <Win from={t4} to={t7}>
        <Card x={170} y={190} w={1580} h={620} start={t4} />
        {head(t4 + 6, 'Choice A · 3780')}
        <Label x={960} y={300} start={at(scene, 4, 0.45)} size={60} color={RED} weight={900}>used 8 instead of 16</Label>
        <Eq x={960} y={400} tex={T`1+2+1+4+1+2+1+8 = 20`} start={at(scene, 5, 0.1)} size={72} />
        <Eq x={960} y={500} tex={T`20 \times 21 \times 9 = 3780`} start={at(scene, 5, 0.5)} size={76} />
        <Eq x={960} y={610} tex={T`720 = ${tc(G2, T`2^4`)} \cdot 3^2 \cdot 5`} start={at(scene, 6, 0.1)} size={76} />
        <Label x={960} y={740} start={at(scene, 6, 0.5)} size={56} color={RED} weight={900}>four twos: 16, not 8</Label>
      </Win>
      <Win from={t7}>
        <Card x={170} y={190} w={1580} h={620} start={t7} />
        {head(t7 + 6, 'Choice C · 12096')}
        <Eq x={960} y={290} tex={T`12096 = 64 \times 21 \times 9`} start={at(scene, 7, 0.4)} size={84} />
        <Label x={960} y={412} start={at(scene, 7, 0.4)} size={50} color={C.muted}>passes the 7 test: 21 = 3 × 7</Label>
        <Eq x={960} y={490} tex={T`\text{4 full layers: } 4 \times 16 = 64`} start={at(scene, 8, 0.3)} size={76} color={RED} />
        <Eq x={900} y={595} tex={T`${tc(G2, '16')} + 8 + 8 + 8 + 8 = 48 \neq 64`} start={at(scene, 9, 0.35)} size={76} />
        <Cross x={1585} y={632} start={at(scene, 9, 0.7)} size={70} />
        <Tick x={960} y={712} start={at(scene, 9, 0.8)} size={50}>{'B · 9072 = 48 × 21 × 9'}</Tick>
      </Win>
      <Pin />
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={185} start={0} color={G2} size={56} center={false}>Your turn!</Chip>
    <QCard x={60} y={300} w={1500}>
      <div><Tex tex={T`\gcd(1,200)+\gcd(2,200)+\gcd(3,200)`} size={68} /></div>
      <div><Tex tex={T`+\cdots+\gcd(200,200) = ?`} size={68} /></div>
    </QCard>
    <Eq x={960} y={520} tex={T`200 = ${tc(G2, '8')} \times ${tc(G5, '25')}`} start={at(scene, 1, 0.3)} size={130} />
  </>
);

const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={185} start={0} color={G2} size={56} center={false}>Your turn!</Chip>
    <QCard x={60} y={300} w={1240}>
      <div><Tex tex={T`\gcd(1,200)+\gcd(2,200)+\gcd(3,200)`} size={50} /></div>
      <div><Tex tex={T`+\cdots+\gcd(200,200) = ?`} size={50} /></div>
    </QCard>
    <Eq x={680} y={600} tex={T`200 = ${tc(G2, '8')} \times ${tc(G5, '25')}`} start={0} size={96} />
    <Countdown scene={scene} seconds={5} x={1600} y={570} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L3 = at(scene, 3);
  const l8: Layer[] = [
    { cols: range(8), units: 1, start: at(scene, 0, 0.25), tint: TG[0] },
    { cols: [1, 3, 5, 7], units: 1, start: at(scene, 0, 0.45), tint: TG[1] },
    { cols: [3, 7], units: 2, start: at(scene, 0, 0.56), tint: TG[2] },
    { cols: [7], units: 4, start: at(scene, 0, 0.68), tint: TG[3] },
  ];
  const c25 = [4, 9, 14, 19, 24];
  const l25: Layer[] = [
    { cols: range(25), units: 1, start: at(scene, 1, 0.15), tint: '#fde3b0' },
    { cols: c25, units: 4, start: at(scene, 1, 0.55), tint: '#f8c460' },
    { cols: [24], units: 20, start: at(scene, 2, 0.2), tint: G5 },
  ];
  return (
    <>
      <Win from={0} to={L1}>
        <Layers n={8} x0={375} colW={120} gap={30} baseY={770} unit={50} layers={l8} />
        <LayerChips x={150} y={195} items={[
          ['8 × 1 = 8', at(scene, 0, 0.4), TG[0], C.ink],
          ['4 × 1 = 4', at(scene, 0, 0.52), TG[1], C.ink],
          ['2 × 2 = 4', at(scene, 0, 0.64), TG[2], C.ink],
          ['1 × 4 = 4', at(scene, 0, 0.78), TG[3], '#fff'],
        ]} />
        <Eq x={1150} y={215} tex={T`8 + 4 + 4 + 4 = 20`} start={at(scene, 0, 0.88)} size={84} color={G2} />
      </Win>
      <Win from={L1} to={L3}>
        <Layers n={25} x0={142} colW={52} gap={14} baseY={770} unit={20} layers={l25} labelEvery={5} />
        <LayerChips x={150} y={195} items={[
          ['25 × 1 = 25', at(scene, 1, 0.35), '#fde3b0', C.ink],
          ['5 × 4 = 20', at(scene, 1, 0.8), '#f8c460', C.ink],
          ['1 × 20 = 20', at(scene, 2, 0.4), G5, '#fff'],
        ]} />
        <Eq x={1060} y={400} tex={T`25 + 20 + 20 = 65`} start={at(scene, 2, 0.7)} size={84} color={G5} />
      </Win>
      <Win from={L3}>
        <Eq x={960} y={330} tex={T`${tc(G2, '20')} \times ${tc(G5, '65')}`} start={at(scene, 3, 0.05)} size={160} />
        <Eq x={960} y={520} tex={T`= 1300`} start={at(scene, 3, 0.55)} size={190} color={OK} />
      </Win>
      <Chime start={lineEnd(scene, 3)} />
      <Confetti x={960} y={640} start={lineEnd(scene, 3)} seed={13} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2);
  const steps: [string, string][] = [['Split into prime powers', G2], ['one small GCD sum for each', G3], ['multiply', G5]];
  return (
    <>
      <Win from={0} to={L2 + 400}>
        <Chip x={960} y={220} start={at(scene, 0, 0.2)} color={G2} size={72}>The big idea</Chip>
      </Win>
      <Win from={L1} to={L2 + 400}>
        <Eq x={960} y={370} tex={T`720 = ${tc(G2, '16')} \times ${tc(G3, '9')} \times ${tc(G5, '5')} \;\to\; ${tc(G2, '48')} \times ${tc(G3, '21')} \times ${tc(G5, '9')}`} start={at(scene, 1, 0.05)} size={80} />
        {steps.map(([t, col], i) => (
          <Chip key={i} x={960} y={520 + i * 90} start={at(scene, 1, 0.3 + 0.2 * i)} color={col} size={56} soft>{t}</Chip>
        ))}
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="You have got this!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-split': SolSplit,
  'sol1-grid': SolGrid,
  'sol1-pieces': SolPieces,
  sol2: SolLayers,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): a strip of gcd(k, 720) tiles ending in 720 and a big "Σ = ?". No answer, no choices.
const THK = [6, 7, 8, 9];
export const Thumb: React.FC = () => {
  const tile = (k: number | string, g: number | string, key: string, big = false) => (
    <div key={key} style={{ width: big ? 140 : 96, textAlign: 'center' }}>
      <div style={{ height: 84, borderRadius: 18, background: '#fff', border: '5px solid #cfd4e2', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: big ? 56 : 58, fontWeight: 900 }}>{k}</div>
      <div style={{ marginTop: 10, height: 84, borderRadius: 18, background: 'rgba(123,97,255,0.18)', border: `5px solid ${G3}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: big ? 56 : 58, fontWeight: 900 }}>{g}</div>
    </div>
  );
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Over', <span key="u" style={{ color: RED }}>10,000?</span>]}>
      <div style={{ width: 640, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 30 }}>
        <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
          {THK.map((k) => tile(k, gcd(k, 720), `k${k}`))}
          <div style={{ width: 54, textAlign: 'center', fontSize: 64, fontWeight: 900, color: MET, paddingTop: 30 }}>…</div>
          {tile(720, 720, 'last', true)}
        </div>
        <div style={{ fontSize: 170, fontWeight: 900, color: G3, lineHeight: 1 }}>Σ = ?</div>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
