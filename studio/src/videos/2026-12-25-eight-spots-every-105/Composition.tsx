import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Mark, Text, Confetti } from '../../lib/ui';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-25-eight-spots-every-105';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const WIN = '#0cc281';
const P3 = C.amber; // prime 3 = orange
const P5 = '#7b61ff'; // prime 5 = violet
const P7 = C.blue; // prime 7 = blue
const PC: Record<number, string> = { 3: P3, 5: P5, 7: P7 };
const VD = '#5b3fe0';
const PRIMES = String.raw`105=\textcolor{#f59f0a}{3}\times\textcolor{#7b61ff}{5}\times\textcolor{#3c83f6}{7}`;

// ---------- small UI ----------
const TX: React.FC<{ x: number; y: number; a: number; tex: string; size?: number; color?: string; center?: boolean; w?: number; style?: React.CSSProperties }> = ({ x, y, a, tex, size = 56, color, center, w = 1200, style }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: center ? x - w / 2 : x, top: y, width: center ? w : undefined, textAlign: center ? 'center' : undefined, whiteSpace: 'nowrap', ...fadeUp(f, a, 12), ...style }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};
const LB: React.FC<{ x: number; y: number; a: number; size?: number; color?: string; w?: number; align?: 'left' | 'center'; weight?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, a, size = 48, color = C.muted, w = 800, align = 'left', weight = 800, style, children }) => {
  const f = useCurrentFrame();
  return <Text x={x} y={y} w={w} size={size} weight={weight} color={color} align={align} style={{ whiteSpace: 'nowrap', ...fadeUp(f, a, 12), ...style }}>{children}</Text>;
};
const Pill: React.FC<{ x: number; y: number; w: number; h?: number; a: number; bg?: string; color?: string; size?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ x, y, w, h = 80, a, bg = C.violet, color = '#fff', size = 44, children, style }) => {
  const f = useCurrentFrame();
  if (f < a) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, background: bg, color, borderRadius: 28, fontSize: size, fontWeight: 900, boxSizing: 'border-box', transform: `scale(${Math.min(1.06, pop(f, a))})`, whiteSpace: 'nowrap', ...style }}>
      {children}
    </div>
  );
};
const Chime: React.FC<{ a: number }> = ({ a }) => (
  <Sequence from={a} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
const CheckMark: React.FC<{ x: number; y: number; a: number; size?: number }> = ({ x, y, a, size = 84 }) => {
  const f = useCurrentFrame();
  if (f < a) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: ease(f, a, 8), transform: `scale(${Math.min(1.1, pop(f, a))})` }}>
      <svg width={size} height={size} viewBox="0 0 54 54"><circle cx={27} cy={27} r={27} fill={WIN} /><path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
    </div>
  );
};
/** A prime chip (3 orange, 5 violet, 7 blue) centred on (x, y). */
const PChip: React.FC<{ x: number; y: number; p: number; a: number; size?: number; style?: React.CSSProperties }> = ({ x, y, p, a, size = 60, style }) => {
  const f = useCurrentFrame();
  if (f < a) return null;
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: '50%', background: PC[p], color: '#fff', fontSize: size * 0.64, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${Math.min(1.1, pop(f, a))})`, boxShadow: '0 4px 12px rgba(30,40,80,0.2)', ...style }}>{p}</div>
  );
};
/** A number tile; label is TeX. */
const Tile: React.FC<{ x: number; y: number; w?: number; h?: number; a: number; tex: string; size?: number; bg?: string; color?: string; border?: string; dashed?: boolean; style?: React.CSSProperties }> = ({ x, y, w = 280, h = 120, a, tex, size = 64, bg = C.card, color = C.ink, border, dashed, style }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: 26, background: bg, border: border ? `${dashed ? 5 : 7}px ${dashed ? 'dashed' : 'solid'} ${border}` : undefined, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: dashed ? undefined : '0 6px 18px rgba(30,40,80,0.1)', ...fadeUp(f, a, 10), ...style }}>
      {tex && <Tex tex={tex} size={size} color={color} />}
    </div>
  );
};

const CH = ['39', '152', '153', '154', '160'];
const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number; hl?: number; hlAt?: number }> = ({ x, y, start, hl, hlAt = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22 }}>
      {CH.map((c, i) => {
        const on = hl === i && f >= hlAt;
        return (
          <div key={i} style={{ ...fadeUp(f, start(i), 10), display: 'flex', alignItems: 'center', gap: 12, background: on ? C.green : C.card, color: on ? '#fff' : C.ink, borderRadius: 18, padding: '8px 28px', fontSize: 52, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: on ? 'scale(1.1)' : undefined }}>
            <span style={{ color: on ? '#fff' : C.muted, fontSize: 36, fontWeight: 800 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

// ---------- the 1..105 chart (7 rows of 15, cells 72) ----------
const CX = 100, CY = 230, CS = 72;
const cellXY = (n: number) => ({ x: CX + ((n - 1) % 15) * CS, y: CY + Math.floor((n - 1) / 15) * CS });
const Chart: React.FC<{ a: number; green?: Record<number, number>; pulse?: number[]; pulseAt?: number; dimAfter?: number; dimAt?: number; badge?: Record<number, [number, number]>; fade?: Record<number, number> }> = ({ a, green = {}, pulse = [], pulseAt = 0, dimAfter = 999, dimAt = 0, badge = {}, fade = {} }) => {
  const f = useCurrentFrame();
  return (
    <>
      {range(105).map((i) => {
        const n = i + 1;
        const { x, y } = cellXY(n);
        const g = green[n] !== undefined && f >= green[n];
        const pu = pulse.includes(n) && f >= pulseAt;
        const dim = n > dimAfter ? 1 - 0.65 * ease(f, dimAt, 12) : 1;
        const fd = fade[n] !== undefined ? 1 - 0.7 * ease(f, fade[n], 12) : 1;
        return (
          <div key={n} style={{ position: 'absolute', left: x + 2, top: y + 2, width: CS - 4, height: CS - 4, borderRadius: 12, background: g ? WIN : '#e9ecf4', color: g ? '#fff' : C.muted, fontSize: g ? (n > 99 ? 32 : 40) : 30, fontWeight: g ? 900 : 700, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, a + (i % 15) * 0.5 + Math.floor(i / 15) * 1.5, 8) * dim * fd, boxSizing: 'border-box', border: pu ? `6px solid ${C.violet}` : undefined, transform: g ? `scale(${Math.min(1.12, pop(f, green[n]))})` : pu ? `scale(${1 + 0.08 * Math.sin((f - pulseAt) / 4)})` : undefined, zIndex: g ? 2 : 1 }}>
            {n}
          </div>
        );
      })}
      {Object.entries(badge).map(([k, [fr, v]]) => {
        const { x, y } = cellXY(Number(k));
        if (f < fr) return null;
        return (
          <div key={k} style={{ position: 'absolute', left: x - 6, top: y - 6, width: CS + 12, height: CS + 12, zIndex: 3 }}>
            <svg width={CS + 12} height={CS + 12} style={{ position: 'absolute', opacity: ease(f, fr, 8) }}><line x1={6} y1={CS + 6} x2={CS + 6} y2={6} stroke={C.red} strokeWidth={7} strokeLinecap="round" /></svg>
            <div style={{ position: 'absolute', right: -4, top: -22, width: 40, height: 40, borderRadius: '50%', background: C.red, color: '#fff', fontSize: 28, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${Math.min(1.1, pop(f, fr))})` }}>{v}</div>
          </div>
        );
      })}
    </>
  );
};

// ---------- to-scale bar 1..2024: 19 blocks of 87.2 px + a 24 px leftover ----------
const BX = 120, BW = 87.2, BL = 24;
const Bar: React.FC<{ y: number; h?: number; a: number; hiBlock?: number; hiAt?: number; leftPulse?: number; hatch?: boolean }> = ({ y, h = 70, a, hiBlock, hiAt = 0, leftPulse, hatch }) => {
  const f = useCurrentFrame();
  const pl = leftPulse !== undefined && f >= leftPulse ? 1 + 0.12 * Math.max(0, Math.sin((f - leftPulse) / 4)) : 1;
  return (
    <div style={{ opacity: ease(f, a, 12) }}>
      {range(19).map((i) => {
        const hi = hiBlock === i && f >= hiAt;
        return <div key={i} style={{ position: 'absolute', left: BX + i * BW, top: y, width: BW - 3, height: h, borderRadius: 10, background: hi ? C.primarySoft : C.card, border: `4px solid ${hi ? WIN : C.violet}`, boxSizing: 'border-box' }} />;
      })}
      <div style={{ position: 'absolute', left: BX + 19 * BW, top: y - (pl - 1) * 40, width: BL, height: h + (pl - 1) * 80, borderRadius: 8, background: C.red, transformOrigin: '50% 50%' }} />
      {hatch && <div style={{ position: 'absolute', left: BX + 19 * BW + BL + 4, top: y, width: 60, height: h, borderRadius: 8, border: `4px dashed ${C.red}`, background: 'repeating-linear-gradient(45deg, rgba(239,67,67,0.35) 0 6px, transparent 6px 14px)', boxSizing: 'border-box' }} />}
    </div>
  );
};

// ---------- scenes ----------
const NL_X = (n: number) => 160 + (n * 1600) / 105;
const Intro: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  const g0 = ease(f, L(0, 0.15), 16), g1 = ease(f, L(0, 0.5), 16);
  return (
    <>
      <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
        <line x1={160} y1={420} x2={1760} y2={420} stroke={C.line} strokeWidth={10} strokeLinecap="round" />
        <line x1={160} y1={420} x2={160 + (NL_X(34) - 160) * g0} y2={420} stroke={P3} strokeWidth={16} strokeLinecap="round" />
        <line x1={NL_X(34)} y1={420} x2={NL_X(34) + (1760 - NL_X(34)) * g1} y2={420} stroke={P7} strokeWidth={16} strokeLinecap="round" />
        {[0, 105].map((n) => <line key={n} x1={NL_X(n)} y1={395} x2={NL_X(n)} y2={445} stroke={C.ink} strokeWidth={8} strokeLinecap="round" />)}
        <circle cx={NL_X(34)} cy={420} r={22} fill={C.violet} />
      </svg>
      <LB x={160} y={470} w={200} a={0} size={56} color={C.ink} weight={900} align="center" style={{ left: 60 }}>0</LB>
      <LB x={1760} y={470} w={200} a={0} size={56} color={C.ink} weight={900} align="center" style={{ left: 1660 }}>105</LB>
      <LB x={NL_X(34)} y={340} w={200} a={0} size={64} color={VD} weight={900} align="center" style={{ left: NL_X(34) - 100, top: 300 }}>34</LB>
      <LB x={0} y={340} w={500} a={L(0, 0.15)} size={56} color={P3} weight={900} align="center" style={{ left: (160 + NL_X(34)) / 2 - 250, top: 480 }}>34 away</LB>
      <LB x={0} y={340} w={500} a={L(0, 0.5)} size={56} color={P7} weight={900} align="center" style={{ left: (NL_X(34) + 1760) / 2 - 250, top: 480 }}>71 away</LB>
      <TX x={960} y={620} center w={1500} a={L(1, 0.3)} tex={String.raw`34^2-1=1155=105\times11`} size={84} />
      <CheckMark x={1580} y={620} a={L(1, 0.85)} />
    </>
  );
};

const Question: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  const row: React.CSSProperties = { display: 'flex', alignItems: 'center', gap: 20, whiteSpace: 'nowrap' };
  return (
    <>
      <div style={{ position: 'absolute', left: 160, top: 130, width: 1600, height: 300, background: C.card, borderRadius: 28, boxShadow: '0 6px 20px rgba(30,40,80,0.08)', boxSizing: 'border-box', padding: '40px 60px', display: 'flex', flexDirection: 'column', gap: 28, fontSize: 54, fontWeight: 700 }}>
        <div style={row}>For how many integers <Tex tex="n" size={56} /> with <Mark on={L(0, 0.35)}><Tex tex="1\le n\le 2024" size={56} /></Mark>,</div>
        <div style={row}>is <Mark on={L(1, 0.05)}><Tex tex="n^2-1" size={60} /> divisible by 105</Mark>?</div>
      </div>
      <ChoiceRow x={330} y={520} start={(i) => L(2, 0.1 + i * 0.17)} />
    </>
  );
};

const Asked: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  const box = (x: number, w: number, tex: string, a: number) => <Tile x={x} y={290} w={w} h={120} a={a} tex={tex} size={64} />;
  const arrow = (x: number, a: number) => <LB x={x + 45} y={300} w={90} a={a} align="center" size={72} color={C.muted}>→</LB>;
  return (
    <>
      <div style={{ position: 'absolute', left: 130, top: 120, display: 'flex', alignItems: 'center', gap: 18, fontSize: 54, fontWeight: 700, whiteSpace: 'nowrap', ...fadeUp(f, 2) }}>
        <Tex tex="1\le n\le 2024" size={56} /> <span>and</span> <Tex tex="n^2-1" size={56} /> <span>divisible by 105</span>
      </div>
      {box(130, 160, 'n', L(0, 0.15))}
      {arrow(290, L(0, 0.25))}
      {box(380, 200, 'n^2', L(0, 0.3))}
      {arrow(580, L(0, 0.4))}
      {box(670, 280, 'n^2-1', L(0, 0.45))}
      {arrow(950, L(0, 0.6))}
      <div style={{ position: 'absolute', left: 1040, top: 290, width: 760, height: 120, borderRadius: 26, border: `7px solid ${C.violet}`, background: C.card, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, color: VD, ...fadeUp(f, L(0, 0.65)) }}>multiple of 105?</div>
      <Pill x={1100} y={450} w={420} h={84} a={L(0, 0.85)} bg={WIN} size={48}>yes = winner</Pill>
      <TX x={960} y={600} center w={1400} a={L(1, 0.5)} tex={String.raw`1^2-1=0=105\times0`} size={84} />
      <Pill x={780} y={740} w={360} h={90} a={L(1, 0.85)} bg={WIN} size={54}>1 · winner ✓</Pill>
    </>
  );
};

const makePause = (rows: React.ReactNode[], showChoices: boolean): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      {rows.map((p, i) => (
        <div key={i} style={{ position: 'absolute', left: 120, top: 140 + i * 130, display: 'flex', alignItems: 'center', gap: 18, fontSize: 54, fontWeight: 800, whiteSpace: 'nowrap', ...fadeUp(f, 6 + i * 8) }}>{p}</div>
      ))}
      {showChoices && <ChoiceRow x={90} y={600} start={() => 24} />}
      <Countdown scene={scene} seconds={5} x={1560} y={470} tick={TICK} />
    </>
  );
};

const SplitChip: React.FC<{ x: number; y: number; a: number; b: number; size?: number }> = ({ x, y, a, b, size = 120 }) => {
  const f = useCurrentFrame();
  if (f < a) return null;
  const dx = 40 * ease(f, a, 16) * (1 - ease(f, b, 6));
  const circle = (off: number) => (
    <div style={{ position: 'absolute', left: off, top: 0, width: size, height: size, borderRadius: '50%', background: P3, color: '#fff', fontSize: size * 0.64, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>3</div>
  );
  return (
    <>
      <div style={{ position: 'absolute', left: x - size / 2 - dx, top: y - size / 2, width: size / 2, height: size, overflow: 'hidden' }}>{circle(0)}</div>
      <div style={{ position: 'absolute', left: x + dx, top: y - size / 2, width: size / 2, height: size, overflow: 'hidden' }}>{circle(-size / 2)}</div>
      {f > a + 8 && f < b && <LB x={x} y={y + size / 2 + 4} w={400} a={a + 8} align="center" size={48} color={C.red} weight={900} style={{ left: x - 200 }}>✗ can't split</LB>}
    </>
  );
};

const TX3 = [560, 960, 1360];
const SolNeighbors: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  const fin = ease(f, L(4, 0.55), 10);
  const l3 = 1 - ease(f, L(4, 0.0), 10);
  return (
    <>
      <TX x={90} y={115} a={L(0, 0.3)} tex={String.raw`n^2-1=(n-1)(n+1)`} size={64} />
      <TX x={1000} y={120} a={L(2, 0.5)} tex={PRIMES} size={60} />
      {['n-1', 'n', 'n+1'].map((t, i) => <Tile key={t} x={TX3[i] - 140} y={255} a={L(1, 0.1 + i * 0.12)} tex={t} />)}
      {['33', '34', '35'].map((t, i) => (
        <Tile key={t} x={TX3[i] - 140} y={395} a={L(1, 0.5 + i * 0.12)} tex={t} bg={i === 1 && f >= L(4, 0.55) ? WIN : C.card} color={i === 1 && f >= L(4, 0.55) ? '#fff' : C.ink} />
      ))}
      {/* "needs all three" tag, right of the 105 row */}
      <LB x={1000} y={195} w={800} a={L(2, 0.85)} size={48} color={C.ink} weight={900}>needs all three</LB>
      <div style={{ opacity: l3 }}>
        <SplitChip x={960} y={590} a={L(3, 0.15)} b={L(3, 0.5)} />
        <LB x={840} y={555} w={120} a={L(3, 0.62)} align="center" size={72} color={P3}>←</LB>
        <LB x={1020} y={555} w={120} a={L(3, 0.62)} align="center" size={72} color={P3} style={{ left: 1020 }}>→</LB>
        <LB x={960} y={655} w={300} a={L(3, 0.7)} align="center" size={52} color={C.ink} weight={900}>or</LB>
        <PChip x={960} y={590} p={3} a={L(3, 0.62)} size={120} style={{ display: f > L(3, 0.62) ? 'flex' : 'none' }} />
      </div>
      <PChip x={TX3[0]} y={560} p={3} a={L(4, 0.1)} size={76} />
      <PChip x={TX3[2] - 50} y={560} p={5} a={L(4, 0.3)} size={76} />
      <PChip x={TX3[2] + 50} y={560} p={7} a={L(4, 0.45)} size={76} />
      <TX x={TX3[0]} y={620} center w={420} a={L(4, 0.15)} tex={String.raw`33=3\times11`} size={56} />
      <TX x={TX3[2]} y={620} center w={420} a={L(4, 0.35)} tex={String.raw`35=5\times7`} size={56} />
      {fin > 0 && <Pill x={780} y={720} w={360} h={90} a={L(4, 0.55)} bg={WIN} size={52}>34 wins ✓</Pill>}
    </>
  );
};

const SolRemainders: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  const X = (k: number) => 180 + k * 150;
  const post = (k: number) => k % 3 === 0;
  return (
    <>
      <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
        <line x1={X(0) - 50} y1={300} x2={X(9) + 50} y2={300} stroke={C.line} strokeWidth={8} strokeLinecap="round" opacity={ease(f, 2, 12)} />
        {range(10).map((k) => (
          <g key={k} opacity={ease(f, 4 + k * 1.5, 10)}>
            {post(k) ? <rect x={X(k) - 12} y={230} width={24} height={150} rx={8} fill={P3} /> : <circle cx={X(k)} cy={300} r={ease(f, L(0, 0.55), 10) > 0 && k % 3 !== 0 ? 36 : 16} fill={f >= L(0, 0.55) ? C.primarySoft : C.line} stroke={f >= L(0, 0.55) ? WIN : 'none'} strokeWidth={6} />}
          </g>
        ))}
      </svg>
      {range(10).map((k) => (
        <LB key={k} x={X(k)} y={385} w={80} a={4 + k} align="center" size={48} color={post(k) ? P3 : C.ink} weight={900}>{k}</LB>
      ))}
      <LB x={90} y={165} a={L(0, 0.2)} w={1200} size={48} color={P3} weight={900}>multiples of 3 are the posts</LB>
      <TX x={120} y={470} a={L(1, 0.15)} tex={String.raw`\div\,3:\ \text{remainder } 1 \text{ or } 2`} size={60} />
      <TX x={120} y={570} a={L(2, 0.35)} tex={String.raw`\div\,5:\ \text{remainder } 1 \text{ or } 4`} size={60} />
      <TX x={120} y={670} a={L(2, 0.8)} tex={String.raw`\div\,7:\ \text{remainder } 1 \text{ or } 6`} size={60} />
      <Pill x={1140} y={465} w={230} h={74} a={L(2, 0.05)} bg={P3} size={44}>1 more</Pill>
      <Pill x={1390} y={465} w={230} h={74} a={L(2, 0.05)} bg={P3} size={44}>1 less</Pill>
      {/* small lines for 5 and 7 */}
      {[{ y: 600, m: 5, s: [1, 4], a: L(2, 0.4), col: P5 }, { y: 700, m: 7, s: [1, 6], a: L(2, 0.85), col: P7 }].map(({ y, m, s: sp, a, col }) => {
        const step = 600 / m;
        return (
          <div key={m}>
            <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: ease(f, a, 12) }}>
              <line x1={1130} y1={y} x2={1130 + 600} y2={y} stroke={C.line} strokeWidth={6} />
              {range(m + 1).map((k) => (
                <g key={k}>
                  {k === 0 || k === m ? <rect x={1130 + k * step - 8} y={y - 28} width={16} height={56} rx={5} fill={col} /> : <circle cx={1130 + k * step} cy={y} r={sp.includes(k) ? 20 : 8} fill={sp.includes(k) ? WIN : C.line} />}
                </g>
              ))}
            </svg>
            {sp.map((k) => <LB key={k} x={1130 + k * step} y={y + 28} w={60} a={a + 4} align="center" size={36} color={WIN} weight={900}>{k}</LB>)}
          </div>
        );
      })}
      <Pill x={560} y={760} w={560} h={72} a={L(2, 0.9)} bg={WIN} size={48}>2 choices each</Pill>
    </>
  );
};

const SolCodes: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  const PX = 1260;
  const slots = [{ l: '÷3', v: '1', c: P3 }, { l: '÷5', v: '4', c: P5 }, { l: '÷7', v: '6', c: P7 }];
  const early = 1 - ease(f, L(3, 0.0), 12) * 0.0;
  const p4 = 1 - ease(f, L(5, 0.0), 10);
  return (
    <>
      <div style={{ opacity: early }}>
        {slots.map((sl, i) => (
          <div key={i} style={{ position: 'absolute', left: PX + i * 205, top: 150, width: 185, height: 150, borderRadius: 26, border: `7px solid ${sl.c}`, background: C.card, boxSizing: 'border-box', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', ...fadeUp(f, L(0, 0.35 + i * 0.15)) }}>
            <div style={{ fontSize: 48, fontWeight: 900, color: sl.c }}>{sl.l}</div>
            {f >= L(1, 0.35 + i * 0.2) && <div style={{ fontSize: 60, fontWeight: 900, color: C.ink, lineHeight: 1, opacity: ease(f, L(1, 0.35 + i * 0.2), 8) }}>{sl.v}</div>}
          </div>
        ))}
        {slots.map((sl, i) => <CheckMark key={i} x={PX + i * 205 + 62} y={310} a={L(1, 0.5 + i * 0.2)} size={60} />)}
        <TX x={PX} y={385} a={L(1, 0.1)} tex={String.raw`34\to(1,4,6)`} size={64} />
      </div>
      <div style={{ opacity: 1 - ease(f, L(4, 0.0), 10) }}>
        <TX x={PX} y={485} a={L(2, 0.3)} tex={String.raw`3\times5\times7=105`} size={56} />
        <LB x={PX} y={565} w={600} a={L(2, 0.5)} size={48} color={C.ink}>105 codes</LB>
      </div>
      <Chart a={L(3, 0.1)} green={{ 1: L(3, 0.1), 34: L(3, 0.1) }} pulse={[10, 52]} pulseAt={L(3, 0.35)} />
      <LB x={PX} y={660} w={600} a={L(3, 0.4)} size={52} color={VD} weight={900} style={{ opacity: ease(f, L(3, 0.4), 12) * (1 - ease(f, L(4, 0.0), 10)) }}>same code?</LB>
      <div style={{ opacity: p4 }}>
        <LB x={PX} y={560} w={620} a={L(4, 0.25)} size={46} color={C.ink} weight={900}>gap divisible by 3, 5, 7</LB>
        <TX x={PX} y={615} a={L(4, 0.45)} tex={String.raw`\Rightarrow\ \text{gap}\ge105`} size={56} />
        <TX x={PX} y={705} a={L(4, 0.75)} tex={String.raw`105-1=104`} size={52} color={C.red} />
        <LB x={PX} y={775} w={600} a={L(4, 0.8)} size={48} color={C.red} weight={900}>✗ too small a gap</LB>
      </div>
      <LB x={PX} y={560} w={600} a={L(5, 0.15)} size={46} color={C.ink} weight={900} style={{ opacity: ease(f, L(5, 0.15), 12) }}>105 numbers, 105 codes:</LB>
      <LB x={PX} y={615} w={600} a={L(5, 0.3)} size={46} color={C.ink} weight={900}>each used once</LB>
      <TX x={PX} y={700} a={L(5, 0.65)} tex={String.raw`2\times2\times2=8`} size={84} color={WIN} />
    </>
  );
};

const SolBlocks: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  const y = 420;
  const l0 = 1 - ease(f, L(1, 0.0), 10);
  const BE = BX + 19 * BW - 3;
  return (
    <>
      <LB x={BX} y={y - 170} w={900} a={L(0, 0.3)} size={48} color={C.ink} weight={900} style={{ opacity: ease(f, L(0, 0.3), 12) * l0 }}>105 numbers, 8 winners</LB>
      <Bar y={y} a={2} hiBlock={0} hiAt={L(0, 0.2)} />
      <div style={{ opacity: l0 }}>
        <TX x={BX} y={y + 110} a={L(0, 0.6)} tex={String.raw`34+105=139`} size={64} />
        <LB x={BX + 560} y={y + 125} w={700} a={L(0, 0.8)} size={48} color={C.violet} weight={900}>same code (1, 4, 6)</LB>
      </div>
      {f >= L(1, 0.1) && (
        <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: ease(f, L(1, 0.1), 12) }}>
          <path d={`M ${BX} ${y - 22} V ${y - 40} H ${BE} V ${y - 22}`} fill="none" stroke={WIN} strokeWidth={8} strokeLinecap="round" />
        </svg>
      )}
      <TX x={(BX + BE) / 2} y={y - 140} center w={900} a={L(1, 0.3)} tex={String.raw`19\times105=1995`} size={72} />
      <TX x={BX} y={y + 110} a={L(2, 0.2)} tex={String.raw`19\times8=152`} size={84} />
      <Pill x={BX + 620} y={y + 112} w={260} h={80} a={L(2, 0.7)} bg={C.violet} size={46}>so far</Pill>
      <TX x={BX} y={y + 235} a={L(3, 0.3)} tex={String.raw`2024-1995=29`} size={56} />
      {f >= L(3, 0.1) && (
        <>
          <div style={{ position: 'absolute', left: 900, top: y + 225, width: 700, height: 84, borderRadius: 20, border: `6px solid ${C.red}`, background: C.card, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, ...fadeUp(f, L(3, 0.1)) }}>1996 … 2024</div>
          <div style={{ position: 'absolute', left: 900, top: y + 325, width: 700, height: 84, borderRadius: 20, border: `6px solid ${C.violet}`, background: C.card, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, ...fadeUp(f, L(3, 0.5)) }}>1 … 29</div>
          <LB x={1630} y={y + 335} w={260} a={L(3, 0.8)} size={44} color={VD} weight={900}>same codes</LB>
        </>
      )}
    </>
  );
};

const SolLeft: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  const A = [1, 6, 8, 13, 15, 20, 22, 27, 29], B = [1, 6, 29];
  const t2 = L(2, 0.3);
  const l3 = ease(f, L(3, 0.0), 10) * (1 - ease(f, L(4, 0.0), 10));
  const l2 = ease(f, L(2, 0.2), 10) * (1 - ease(f, L(3, 0.0), 10));
  const l01 = 1 - ease(f, L(2, 0.0), 10);
  return (
    <>
      {range(29).map((i) => {
        const n = i + 1;
        const inA = A.includes(n), inB = B.includes(n);
        const op = ease(f, 2 + i * 0.4, 8) * (f >= L(1, 0.2) ? (inB ? 1 : 0.15) : f >= L(0, 0.5) ? (inA ? 1 : 0.25) : 1);
        const good = (n === 1 || n === 29) && f >= t2;
        const bad = n === 6 && f >= t2;
        const border = f >= L(1, 0.2) ? (inB ? P5 : undefined) : f >= L(0, 0.5) && inA ? P7 : undefined;
        return (
          <div key={n} style={{ position: 'absolute', left: 90 + i * 60, top: 300, width: 56, height: 80, borderRadius: 12, background: good ? WIN : bad ? C.red : '#e9ecf4', color: good || bad ? '#fff' : inA ? C.ink : C.muted, fontSize: good ? 36 : 30, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: op, boxSizing: 'border-box', border: border ? `5px solid ${border}` : undefined, transform: good || bad ? `scale(${Math.min(1.14, pop(f, t2))})` : undefined }}>
            {n}
          </div>
        );
      })}
      <div style={{ opacity: l01 }}>
        <LB x={90} y={410} w={1700} a={L(0, 0.5)} size={48} color={P7} weight={900}>next to 0, 7, 14, 21, 28</LB>
        <LB x={90} y={480} w={1700} a={L(1, 0.4)} size={48} color={P5} weight={900} style={{ opacity: ease(f, L(1, 0.4), 12) * l01 }}>also next to 0, 5, 30</LB>
        <LB x={90} y={580} w={1700} a={L(0, 0.55)} size={56} color={C.ink} weight={900}>1, 6, 8, 13, 15, 20, 22, 27, 29</LB>
        <LB x={90} y={670} w={1700} a={L(1, 0.5)} size={56} color={C.ink} weight={900} style={{ opacity: ease(f, L(1, 0.5), 12) * l01 }}>1, 6, 29</LB>
      </div>
      <div style={{ opacity: l2 }}>
        <TX x={90} y={440} a={L(2, 0.2)} tex={String.raw`6=3\times2`} size={64} color={C.red} />
        <TX x={90} y={540} a={L(2, 0.4)} tex={String.raw`5\ \text{and}\ 7\ \text{are not multiples of }3`} size={56} />
        <LB x={90} y={640} w={1500} a={L(2, 0.6)} size={52} color={WIN} weight={900}>1 (next to 0) and 29 (next to 30) pass</LB>
      </div>
      <div style={{ opacity: l3 }}>
        <TX x={500} y={440} center w={700} a={L(3, 0.1)} tex={String.raw`1\to1996`} size={72} color={WIN} />
        <TX x={1300} y={440} center w={700} a={L(3, 0.3)} tex={String.raw`29\to2024`} size={72} color={WIN} />
        <TX x={150} y={560} a={L(3, 0.45)} tex={String.raw`1995=105\times19`} size={60} />
        <TX x={150} y={650} a={L(3, 0.6)} tex={String.raw`2023=7\times289`} size={60} />
        <TX x={150} y={740} a={L(3, 0.75)} tex={String.raw`2025=3\times5\times135`} size={60} />
      </div>
      <TX x={960} y={440} center w={1400} a={L(4, 0.1)} tex={f >= L(4, 0.55) ? String.raw`152+2=154` : String.raw`152+2=\,?`} size={120} color={f >= L(4, 0.55) ? WIN : C.ink} />
      {f >= L(4, 0.6) && (
        <>
          <Pill x={700} y={640} w={520} h={120} a={L(4, 0.6)} bg={C.green} size={80}>D · 154</Pill>
          <Confetti x={960} y={640} start={L(4, 1.0)} seed={5} />
        </>
      )}
      <Chime a={L(4, 1.0)} />
    </>
  );
};

type CardDef = { y: number; l: string; m: string; r: string; lc?: number[]; rc?: number[]; a: number; mg?: number };
const NCard: React.FC<CardDef> = ({ y, l, m, r, lc = [], rc = [], a, mg }) => {
  const f = useCurrentFrame();
  const X = [1270, 1440, 1610];
  const t = (x: number, txt: string, mid?: boolean) => (
    <Tile x={x} y={y} w={150} h={100} a={a} tex={txt} size={52} dashed={!txt} border={!txt ? C.line : mid && mg !== undefined && f >= mg ? WIN : undefined} bg={mid && mg !== undefined && f >= mg ? WIN : C.card} color={mid && mg !== undefined && f >= mg ? '#fff' : C.ink} />
  );
  const chips = (cx: number, cs: number[], da: number) => cs.map((p, i) => <PChip key={p} x={cx + 75 + (i - (cs.length - 1) / 2) * 64} y={y + 140} p={p} a={a + da + i * 4} size={56} />);
  return (
    <>
      {t(X[0], l)}{t(X[1], m, true)}{t(X[2], r)}
      {chips(X[0], lc, 6)}{chips(X[2], rc, 10)}
    </>
  );
};
const SolShare: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  const show = (a: number, b: number) => ease(f, a, 8) * (1 - ease(f, b, 8));
  const green = { 1: L(1, 0.7), 104: L(1, 0.85), 34: L(4, 0.3), 71: L(4, 0.5), 41: L(5, 0.7), 64: L(5, 0.85), 29: L(6, 0.55), 76: L(6, 0.75) };
  const found = f >= green[76] ? 8 : f >= green[29] ? 6 : f >= green[41] ? 4 : f >= green[34] ? 2 : f >= green[1] ? 2 : 0;
  void found;
  const cnt = f >= green[76] ? 8 : f >= green[64] ? 6 : f >= green[34] ? 4 : f >= green[1] ? 2 : 0;
  return (
    <>
      <LB x={100} y={150} w={900} a={2} size={48} color={VD} weight={900}>inside block 1 to 105</LB>
      <Chart a={2} green={green} fade={{ 21: L(5, 0.35), 84: L(5, 0.45), 15: L(6, 0.9), 45: L(6, 0.9), 60: L(6, 0.9), 90: L(6, 0.9) }} />
      {/* phase 0: empty neighbors, three chips hover */}
      <div style={{ opacity: show(0, L(1, 0.0)) }}>
        <NCard y={300} l="" m="n" r="" a={4} />
        {[3, 5, 7].map((p, i) => <PChip key={p} x={1415 + i * 70 + 0} y={230 + 8 * Math.sin((f + i * 8) / 7)} p={p} a={L(0, 0.2 + i * 0.1)} size={56} />)}
      </div>
      {/* phase 1: 0|1|2 and 103|104|105 */}
      <div style={{ opacity: show(L(1, 0.0), L(2, 0.0)) }}>
        <NCard y={250} l="0" m="1" r="2" lc={[3, 5, 7]} a={L(1, 0.05)} mg={green[1]} />
        <NCard y={450} l="103" m="104" r="105" rc={[3, 5, 7]} a={L(1, 0.25)} mg={green[104]} />
      </div>
      {/* phase 2: 2 apart */}
      <div style={{ opacity: show(L(2, 0.0), L(3, 0.0)) }}>
        <NCard y={330} l="" m="" r="" lc={[5, 7]} rc={[3]} a={L(2, 0.1)} />
        <LB x={1515} y={470} w={490} a={L(2, 0.6)} align="center" size={52} color={C.ink} weight={900}>2 apart</LB>
      </div>
      {/* phase 3/4 */}
      <div style={{ opacity: show(L(3, 0.0), L(5, 0.0)) }}>
        <NCard y={250} l="33" m={f >= green[34] ? '34' : '?'} r="35" lc={[3]} rc={[5, 7]} a={L(3, 0.1)} mg={green[34]} />
        <NCard y={450} l="70" m={f >= green[71] ? '71' : '?'} r="72" lc={[5, 7]} rc={[3]} a={L(3, 0.5)} mg={green[71]} />
      </div>
      {/* phase 5 */}
      <div style={{ opacity: show(L(5, 0.0), L(6, 0.0)) }}>
        <NCard y={230} l="40" m="41" r="42" lc={[5]} rc={[3, 7]} a={L(5, 0.15)} mg={green[41]} />
        <NCard y={410} l="63" m="64" r="65" lc={[3, 7]} rc={[5]} a={L(5, 0.5)} mg={green[64]} />
        <LB x={1270} y={600} w={600} a={L(5, 0.35)} size={48} color={C.red} weight={900}>21 (19, 23) ✗</LB>
        <LB x={1270} y={665} w={600} a={L(5, 0.45)} size={48} color={C.red} weight={900}>84 (82, 86) ✗</LB>
      </div>
      {/* phase 6 */}
      <div style={{ opacity: ease(f, L(6, 0.0), 8) }}>
        <NCard y={230} l="28" m="29" r="30" lc={[7]} rc={[3, 5]} a={L(6, 0.1)} mg={green[29]} />
        <NCard y={410} l="75" m="76" r="77" lc={[3, 5]} rc={[7]} a={L(6, 0.45)} mg={green[76]} />
        <LB x={1270} y={600} w={620} a={L(6, 0.9)} size={48} color={C.red} weight={900}>15, 45, 60, 90 ✗</LB>
      </div>
      <Pill x={1270} y={745} w={400} h={84} a={L(1, 0.9)} bg={WIN} size={48}>{cnt} winners found</Pill>
    </>
  );
};

const SolOver: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  const W = [34, 41, 64, 71, 76, 104, 1, 29];
  const green: Record<number, number> = {};
  W.forEach((n) => { green[n] = 0; });
  const cutT = L(1, 0.1);
  const badge: Record<number, [number, number]> = {};
  [34, 41, 64, 71, 76, 104].forEach((n, i) => { badge[n] = [L(1, 0.35 + i * 0.1), i + 1]; });
  const cx = CX + 14 * CS;
  return (
    <>
      <LB x={100} y={150} w={1000} a={2} size={48} color={VD} weight={900}>last block: 1996 to 2100</LB>
      <Chart a={0} green={green} dimAfter={29} dimAt={cutT} badge={badge} />
      {f >= cutT && (
        <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: ease(f, cutT, 10), zIndex: 5 }}>
          <path d={`M ${cx} ${CY + CS} V ${CY + 2 * CS} H ${CX}`} fill="none" stroke={C.red} strokeWidth={8} strokeDasharray="16 10" strokeLinecap="round" />
        </svg>
      )}
      <TX x={1260} y={230} a={L(0, 0.3)} tex={String.raw`20\times8=160`} size={72} />
      <Pill x={1260} y={360} w={560} h={84} a={L(1, 0.6)} bg={C.red} size={46}>6 winners after the cut</Pill>
      <TX x={1260} y={490} a={L(2, 0.2)} tex={String.raw`160-6=154`} size={64} />
      <CheckMark x={1760} y={492} a={L(2, 0.7)} size={64} />
      <div style={{ position: 'absolute', left: 1260, top: 630, width: 590, height: 150, borderRadius: 28, background: C.violetSoft, border: `5px solid ${C.violet}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', fontSize: 40, fontWeight: 900, color: VD, lineHeight: 1.2, ...fadeUp(f, L(3, 0.3)) }}>Block cut short?<br />Find where the winners sit</div>
      <Chime a={L(2, 0.95)} />
    </>
  );
};

const Traps: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  const Y = [120, 300, 480, 660];
  const card = (i: number, label: string, children: React.ReactNode) => {
    const a = L(i, 0.0);
    if (f < a) return null;
    const dim = i < 3 ? 1 - 0.4 * ease(f, L(i + 1, 0.0), 10) : 1;
    return (
      <div key={i} style={{ opacity: ease(f, a, 10) * dim }}>
        <div style={{ position: 'absolute', left: 80, top: Y[i], width: 1760, height: 160, borderRadius: 30, border: `6px solid ${C.red}`, background: C.card, boxSizing: 'border-box', boxShadow: '0 8px 22px rgba(30,40,80,0.1)' }} />
        <div style={{ position: 'absolute', left: 120, top: Y[i] + 38, fontSize: 64, fontWeight: 900, color: C.red, whiteSpace: 'nowrap' }}>{label}</div>
        {children}
      </div>
    );
  };
  const dash = (x: number, y: number, w: number, txt: string, a: number, hatch?: boolean) => (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: 84, borderRadius: 20, border: `5px dashed ${C.red}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 46, fontWeight: 900, color: C.red, background: hatch ? 'repeating-linear-gradient(45deg, rgba(239,67,67,0.3) 0 6px, transparent 6px 14px)' : undefined, ...fadeUp(f, a, 10), whiteSpace: 'nowrap' }}>{txt}</div>
  );
  return (
    <>
      {card(0, 'A  39', (
        <>
          <TX x={430} y={Y[0] + 42} a={L(0, 0.3)} tex={String.raw`1,\ 104,\ 106,\ 209,\ \ldots`} size={56} />
          <TX x={1100} y={Y[0] + 42} a={L(0, 0.55)} tex={String.raw`20+19=39`} size={56} />
          {dash(1520, Y[0] + 38, 240, 'miss 34', L(0, 0.8))}
        </>
      ))}
      {card(1, 'B  152', (
        <>
          <TX x={470} y={Y[1] + 42} a={L(1, 0.3)} tex={String.raw`19\times8=152`} size={60} />
          {dash(1050, Y[1] + 38, 440, '1996 … 2024', L(1, 0.6))}
        </>
      ))}
      {card(2, 'C  153', (
        <>
          <TX x={470} y={Y[2] + 42} a={L(2, 0.3)} tex={String.raw`152+1=153`} size={60} />
          {dash(1050, Y[2] + 38, 240, '2024', L(2, 0.6))}
        </>
      ))}
      {card(3, 'E  160', (
        <>
          <TX x={470} y={Y[3] + 42} a={L(3, 0.3)} tex={String.raw`20\times8=160`} size={60} />
          {dash(1050, Y[3] + 38, 360, '2025 … 2100', L(3, 0.6), true)}
        </>
      ))}
    </>
  );
};

const QCard: React.FC<{ a: number; tex2: string }> = ({ a, tex2 }) => {
  const f = useCurrentFrame();
  const row: React.CSSProperties = { display: 'flex', alignItems: 'center', gap: 20, whiteSpace: 'nowrap' };
  return (
    <div style={{ position: 'absolute', left: 160, top: 200, width: 1600, height: 300, background: C.card, borderRadius: 28, boxShadow: '0 6px 20px rgba(30,40,80,0.08)', boxSizing: 'border-box', padding: '40px 60px', display: 'flex', flexDirection: 'column', gap: 28, fontSize: 54, fontWeight: 700, ...fadeUp(f, a) }}>
      <div style={row}>For how many integers <Tex tex="n" size={56} /> with <Tex tex="1\le n\le 500" size={56} />,</div>
      <div style={row}>is <Tex tex={tex2} size={60} /> divisible by 77?</div>
    </div>
  );
};
const Variant: SceneComponent = ({ scene: s }) => {
  const L = (i: number, t = 0) => at(s, i, t);
  return (
    <>
      <LB x={960} y={120} w={900} a={4} align="center" size={48} color={C.muted}>was 105, now 77</LB>
      <QCard a={L(0, 0.05)} tex2="n^2-1" />
    </>
  );
};

const VariantSol: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  const SX = 90, SW = 46, SY = 560;
  const posts = [11, 22, 33], near = [10, 12, 21, 23, 32, 34];
  const chipAt: Record<number, number> = { 10: L(3, 0.35), 12: L(3, 0.45), 21: L(3, 0.55), 23: L(3, 0.62), 32: L(3, 0.72), 34: L(3, 0.8) };
  const l4 = f >= L(4, 0.1);
  return (
    <>
      <TX x={100} y={120} a={L(0, 0.15)} tex={String.raw`77=7\times11`} size={64} />
      <TX x={100} y={220} a={L(0, 0.7)} tex={String.raw`2\times2=4`} size={64} />
      <LB x={450} y={235} w={600} a={L(0, 0.75)} size={48} color={C.ink} weight={900}>per block</LB>
      <TX x={100} y={330} a={L(1, 0.15)} tex={String.raw`6\times77=462`} size={64} />
      <TX x={100} y={430} a={L(1, 0.6)} tex={String.raw`6\times4=24`} size={64} />
      <TX x={1000} y={120} a={L(2, 0.15)} tex={String.raw`500-462=38`} size={64} />
      <TX x={1000} y={250} a={L(4, 0.65)} tex={f >= L(4, 0.88) ? String.raw`24+2=26` : String.raw`24+2=\,?`} size={84} color={f >= L(4, 0.88) ? WIN : C.ink} />
      {range(38).map((i) => {
        const n = i + 1;
        const isPost = posts.includes(n), isNear = near.includes(n);
        const ch = chipAt[n];
        const lit = ch !== undefined && f >= ch;
        const win = n === 1 && f >= L(2, 0.6) || n === 34 && l4;
        const fade = l4 && isNear && n !== 34 ? 0.3 : 1;
        return (
          <div key={n} style={{ position: 'absolute', left: SX + i * SW, top: SY, width: SW - 3, height: 64, borderRadius: 8, background: win ? WIN : isPost && f >= L(3, 0.0) ? P5 : lit ? C.primarySoft : '#e9ecf4', color: win || (isPost && f >= L(3, 0.0)) ? '#fff' : C.muted, fontSize: win ? 30 : 24, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, L(2, 0.2) + i * 0.3, 8) * fade, boxSizing: 'border-box', border: lit && !win ? `4px solid ${P7}` : undefined, transform: win ? `scale(${Math.min(1.2, pop(f, n === 1 ? L(2, 0.6) : L(4, 0.1)))})` : undefined }}>
            {n}
          </div>
        );
      })}
      <LB x={90} y={630} w={800} a={L(3, 0.0)} size={44} color={P5} weight={900}>multiples of 11</LB>
      {[[10, 11, 12], [21, 22, 23], [32, 33, 34]].map((g, gi) => g.map((n, k) => {
        const isPost = posts.includes(n);
        const w34 = n === 34 && l4;
        return (
          <div key={n} style={{ opacity: isPost || n === 34 ? 1 : 1 - ease(f, L(4, 0.1), 10) * 0.7 }}>
            <Tile x={90 + gi * 470 + k * 122} y={700} w={110} h={90} a={isPost ? L(3, 0.1) : chipAt[n]} tex={String(n)} size={52} bg={w34 ? WIN : isPost ? P5 : C.card} color={w34 || isPost ? '#fff' : C.ink} />
          </div>
        );
      }))}
      <TX x={1000} y={390} a={L(4, 0.15)} tex={String.raw`35=5\times7`} size={64} />
      <Chime a={L(4, 1.0)} />
    </>
  );
};

const Recap: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  return (
    <>
      <TX x={960} y={150} center w={1500} a={L(0, 0.1)} tex={PRIMES} size={80} />
      <TX x={960} y={290} center w={1500} a={L(0, 0.55)} tex={String.raw`2\times2\times2=8`} size={88} color={WIN} />
      <Bar y={520} h={90} a={L(1, 0.0)} leftPulse={L(1, 0.55)} />
      <LB x={BX} y={640} w={900} a={L(1, 0.2)} size={48} color={VD} weight={900}>full blocks</LB>
      <LB x={1300} y={640} w={560} a={L(1, 0.55)} size={48} color={C.red} weight={900} style={{ textAlign: 'right' }}>leftovers!</LB>
      <SignOff start={at(s, 2, 0.1)} text="Keep that pencil moving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause([
    <span key="a">For how many <Tex tex="n" size={56} /> from 1 to 2024</span>,
    <span key="b" style={{ display: 'flex', alignItems: 'center', gap: 18 }}>is <Tex tex="n^2-1" size={64} /> divisible by 105?</span>,
  ], true),
  'sol1-neighbors': SolNeighbors,
  'sol1-remainders': SolRemainders,
  'sol1-codes': SolCodes,
  'sol1-blocks': SolBlocks,
  'sol1-left': SolLeft,
  'sol2-share': SolShare,
  'sol2-over': SolOver,
  traps: Traps,
  variant: Variant,
  try2: makePause([
    <span key="a">For how many <Tex tex="n" size={56} /> from 1 to 500</span>,
    <span key="b" style={{ display: 'flex', alignItems: 'center', gap: 18 }}>is <Tex tex="n^2-1" size={64} /> divisible by 77?</span>,
  ], false),
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the 0-105 line with a dot at 34. No answer, no choices, no count.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Spot the', <span key="r" style={{ color: C.red }}>Winners?</span>]}>
    <svg width={640} height={234} viewBox="0 0 820 300">
      <line x1={40} y1={170} x2={720} y2={170} stroke={C.line} strokeWidth={10} strokeLinecap="round" />
      {[40, 720].map((x) => <line key={x} x1={x} y1={140} x2={x} y2={200} stroke={C.ink} strokeWidth={8} strokeLinecap="round" />)}
      <circle cx={40 + 680 * 34 / 105} cy={170} r={34} fill={WIN} />
      <text x={40 + 680 * 34 / 105} y={90} textAnchor="middle" fontSize={96} fontWeight={900} fill={C.ink}>34</text>
      <text x={40} y={270} textAnchor="middle" fontSize={64} fontWeight={900} fill={C.ink}>0</text>
      <text x={720} y={270} textAnchor="middle" fontSize={64} fontWeight={900} fill={C.ink}>105</text>
    </svg>
  </ThumbFrame>
);
