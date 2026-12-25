import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-25-lcm-432-share-a-factor';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary; // 2s
const VIO = C.violet; // 3s
const ORG = '#f59e0b'; // 5s
const OK = C.green;
const RED = C.red;
const MET = '#8d9ab3';
const NEU = '#e8eaf1';

const colOf = (g: number) => [GRN, VIO, ORG][g];
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 8;

// ---------- building blocks ----------
const Eq: React.FC<{ x: number; y: number; tex: string; start: number; size?: number; color?: string }> = ({ x, y, tex, start, size = 72, color = C.ink }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(-50%) translateY(${(1 - ease(f, start, 10)) * 12}px)`, whiteSpace: 'nowrap', opacity: ease(f, start, 8), fontWeight: 800 }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; size?: number; color?: string; weight?: number; w?: number; children: React.ReactNode }> = ({ x, y, start, size = 52, color = C.ink, weight = 800, w, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, textAlign: 'center', transform: 'translateX(-50%)', whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) }}>{children}</div>
  );
};

const Pillx: React.FC<{ x: number; y: number; start: number; color: string; size?: number; soft?: boolean; pulse?: boolean; children: React.ReactNode }> = ({ x, y, start, color, size = 56, soft = false, pulse = false, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const k = pulse ? 1 + 0.04 * Math.sin((f - start) / 5) : 1;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(-50%) scale(${pop(f, start) * k})`, opacity: ease(f, start, 6), whiteSpace: 'nowrap', background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `5px solid ${color}` : 'none', borderRadius: 999, padding: '8px 32px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; color?: string }> = ({ x, y, w, h, start, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) }} />;
};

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

const Tick: React.FC<{ x: number; y: number; start: number; size?: number; color?: string; children: React.ReactNode }> = ({ x, y, start, size = 52, color = OK, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translateX(-50%)', display: 'flex', alignItems: 'center', gap: 16, whiteSpace: 'nowrap', fontSize: size, fontWeight: 900, color, opacity: ease(f, start, 8) }}>
      <svg width={size + 8} height={size + 8} viewBox="0 0 54 54"><circle cx={27} cy={27} r={27} fill={color} /><path d="M14 28 L24 38 L41 17" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
      {children}
    </div>
  );
};

const Chime: React.FC<{ at: number }> = ({ at: a }) => (
  <Sequence from={a} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
);


// ---------- question card + choices ----------
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; children: React.ReactNode }> = ({ x = 60, y = 170, w, sz, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.45 }}>
    {children}
  </div>
);
const CHOICES: [string, string][] = [['A', '59'], ['B', '60'], ['C', '61'], ['D', '62'], ['E', '63']];
const ChoiceRow: React.FC<{ cx: number; y: number; size: number; pulses?: number[]; start?: number; good?: number; goodAt?: number; struck?: number[]; struckAt?: number }> = ({ cx, y, size, pulses = [], start = 0, good = -1, goodAt = INF, struck = [], struckAt = INF }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: cx, top: y, display: 'flex', gap: 22, whiteSpace: 'nowrap', opacity: ease(f, start, 6), transform: 'translateX(-50%)' }}>
      {CHOICES.map(([l, v], i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 30)));
        const g = i === good && f >= goodAt;
        const gp = g ? 1 + 0.08 * Math.sin(Math.min(1, (f - goodAt) / 20) * Math.PI) : 1;
        const st = struck.includes(i) && f >= struckAt;
        return (
          <div key={l} style={{ background: g ? OK : C.card, color: g ? '#fff' : st ? '#a6adbd' : C.ink, border: `4px solid ${g ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * gp})`, textDecoration: st ? 'line-through' : 'none', textDecorationColor: RED, textDecorationThickness: 6 }}>
            <span style={{ color: g ? '#fff' : st ? '#a6adbd' : VIO, marginRight: 12 }}>{l}</span>
            {v}
          </div>
        );
      })}
    </div>
  );
};

const QTEXT = (sz: number, on0 = INF, on1 = INF, on2 = INF) => (
  <>
    How many <Mark on={on0}>ordered pairs</Mark> <Tex tex="(a, b)" size={sz} /> of positive integers satisfy <Mark on={on1}><Tex tex={T`\operatorname{lcm}(a,b)=432`} size={sz} /></Mark> and <Mark on={on2}><Tex tex={T`\gcd(a,b)>1`} size={sz} /></Mark>?
  </>
);

// ---------- tokens and trays ----------
const TA = 160, TB = 640, TY = 330, TW = 400, TH = 370;
type Steps = [number, number][]; // [frame, count] from that frame on
const cnt = (st: Steps, f: number) => { let c = 0; st.forEach(([t, n]) => { if (f >= t) c = n; }); return c; };
/** frame at which token k last became present (for the pop), or -1 */
const birth = (st: Steps, k: number, f: number) => {
  let prev = 0, b = -1;
  st.forEach(([t, n]) => { if (t <= f) { if (n > k && prev <= k) b = t; if (n <= k) b = -1; prev = n; } });
  return b;
};
const Tok: React.FC<{ x: number; y: number; d: number; color: string; start: number; size?: number }> = ({ x, y, d, color, start, size = 72 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: '50%', background: color, color: '#fff', fontSize: size * 0.7, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${Math.min(1.08, pop(f, start))})`, boxShadow: '0 3px 10px rgba(30,40,80,0.18)' }}>{d}</div>
  );
};
const slotX = (x0: number, k: number) => x0 + 62 + k * 92;
type TrayProps = { twos?: [Steps, Steps]; threes?: [Steps, Steps]; start?: number; names?: boolean };
const Trays: React.FC<TrayProps> = ({ twos, threes, start = 0, names = true }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const y2 = twos && threes ? TY + 100 : TY + TH / 2;
  const y3 = twos && threes ? TY + 260 : TY + TH / 2;
  return (
    <div style={{ opacity: ease(f, start, 8) }}>
      {[TA, TB].map((x0, t) => (
        <div key={t}>
          <div style={{ position: 'absolute', left: x0, top: TY, width: TW, height: TH, boxSizing: 'border-box', border: '6px solid #b8bfd0', borderRadius: 28, background: '#fff', boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }} />
          {names && <div style={{ position: 'absolute', left: x0, top: TY - 70, width: TW, textAlign: 'center', fontSize: 56, fontWeight: 900 }}>{'ab'[t]}</div>}
          {twos && threes && <div style={{ position: 'absolute', left: x0 + 30, top: TY + TH / 2 - 2, width: TW - 60, height: 0, borderTop: '4px dotted #d3d8e6' }} />}
          {twos && Array.from({ length: 4 }, (_, k) => (
            <div key={`g2${k}`}>
              <div style={{ position: 'absolute', left: slotX(x0, k) - 36, top: y2 - 36, width: 72, height: 72, borderRadius: '50%', border: '4px dashed #e1e5ef', boxSizing: 'border-box' }} />
              {cnt(twos[t], f) > k && <Tok x={slotX(x0, k)} y={y2} d={2} color={GRN} start={birth(twos[t], k, f)} />}
            </div>
          ))}
          {threes && Array.from({ length: 3 }, (_, k) => (
            <div key={`g3${k}`}>
              <div style={{ position: 'absolute', left: slotX(x0, k) - 36, top: y3 - 36, width: 72, height: 72, borderRadius: '50%', border: '4px dashed #e1e5ef', boxSizing: 'border-box' }} />
              {cnt(threes[t], f) > k && <Tok x={slotX(x0, k)} y={y3} d={3} color={VIO} start={birth(threes[t], k, f)} />}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
};
const Ring: React.FC<{ x: number; y: number; w: number; h: number; color: string; start: number; dashed?: boolean }> = ({ x, y, w, h, color, start, dashed = false }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', border: `6px ${dashed ? 'dashed' : 'solid'} ${color}`, borderRadius: 26, opacity: ease(f, start, 8) }} />;
};
const Supply: React.FC<{ start: number; end: number }> = ({ start, end }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ opacity: ease(f, start, 8) * (1 - ease(f, end - 8, 8)) }}>
      {[0, 1, 2, 3].map((k) => <Tok key={k} x={TA + 80 + k * 100} y={200} d={2} color={GRN} start={start + k * 2} />)}
      {[0, 1, 2].map((k) => <Tok key={k} x={TB + 80 + k * 100} y={200} d={3} color={VIO} start={start + 8 + k * 2} />)}
    </div>
  );
};

const ListRow: React.FC<{ x: number; y: number; tex: string; start: number; color: string; size?: number }> = ({ x, y, tex, start, color, size = 60 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(calc(-50% + ${(1 - ease(f, start, 10)) * 30}px))`, whiteSpace: 'nowrap', opacity: ease(f, start, 8), fontWeight: 800 }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};
const EmptySlot: React.FC<{ x: number; y: number; w: number; h: number; start: number }> = ({ x, y, w, h, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x - w / 2, top: y, width: w, height: h, boxSizing: 'border-box', border: `6px dashed ${MET}`, borderRadius: 28, opacity: ease(f, start, 8) }} />;
};
const NumCard: React.FC<{ x: number; y: number; w: number; h: number; start?: number; color?: string; children: React.ReactNode; wob?: number }> = ({ x, y, w, h, start = 0, color = VIO, children, wob = INF }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const wb = f >= wob ? Math.sin((f - wob) / 3) * 5 * (1 - ease(f, wob, 24)) : 0;
  return (
    <div style={{ position: 'absolute', left: x - w / 2, top: y, width: w, height: h, boxSizing: 'border-box', border: `6px solid ${color}`, borderRadius: 28, background: '#fff', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, start, 8), transform: `scale(${Math.min(1.03, pop(f, start))}) rotate(${wb}deg)` }}>{children}</div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1);
  return (
    <>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        <path d="M960 245 V 268 H 520 V 300" stroke={MET} strokeWidth={6} fill="none" strokeLinecap="round" />
        <path d="M960 268 H 1400 V 300" stroke={MET} strokeWidth={6} fill="none" strokeLinecap="round" />
      </svg>
      <Eq x={960} y={110} tex={T`\operatorname{lcm} = 432`} size={100} start={0} />
      <NumCard x={520} y={300} w={640} h={300} wob={L1 + 4}><Tex tex="48,\ 54" size={140} /></NumCard>
      <NumCard x={1400} y={300} w={640} h={300} wob={L1 + 4}><Tex tex="1,\ 432" size={140} /></NumCard>
      {[520, 1400].map((x) => <Label key={x} x={x} y={620} start={L1 + 2} size={120} weight={900} color={VIO}>{'?'}</Label>)}
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = [0.05, 0.25, 0.45, 0.65, 0.85].map((t) => at(scene, 3, t));
  return (
    <>
      <QCard w={1800} sz={58}>{QTEXT(58, at(scene, 1, 0.35), at(scene, 1, 0.75), at(scene, 2, 0.3))}</QCard>
      <ChoiceRow cx={960} y={540} size={80} start={at(scene, 3, 0)} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Card x={60} y={190} w={880} h={480} start={0} color={VIO} />
      <Card x={980} y={190} w={880} h={480} start={L(0, 0.45)} color={VIO} />
      <Eq x={500} y={235} tex={T`\operatorname{lcm}(48, 54) = 432`} size={60} start={L(0, 0.15)} />
      <Eq x={1420} y={235} tex={T`\operatorname{lcm}(1, 432) = 432`} size={60} start={L(0, 0.55)} />
      <Label x={960} y={95} start={L(1, 0.1)} size={56} weight={900} color={C.ink} w={1700}>GCD = biggest number that goes into both</Label>
      <Win from={L(2)}>
        <Eq x={500} y={340} tex={T`48 = 6 \times 8`} size={60} start={L(2, 0.1)} />
        <Eq x={500} y={430} tex={T`54 = 6 \times 9`} size={60} start={L(2, 0.25)} />
        <Eq x={500} y={510} tex={T`\gcd(48, 54) = 6 > 1`} size={64} start={L(2, 0.55)} color={OK} />
        <Tick x={500} y={598} start={L(2, 0.75)} size={48}>{'counts'}</Tick>
      </Win>
      <Win from={L(3)}>
        <Eq x={1420} y={340} tex={T`\gcd(1, 432) = 1`} size={64} start={L(3, 0.35)} color={RED} />
        <Cross x={1420} y={470} start={L(3, 0.6)} size={90} />
      </Win>
      <Win from={L(4)}>
        <Eq x={800} y={710} tex={T`(48, 54) \neq (54, 48)`} size={64} start={L(4, 0.15)} />
        <Label x={1480} y={715} start={L(4, 0.5)} size={52} color={OK} weight={900}>both count</Label>
      </Win>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48}>{QTEXT(48)}</QCard>
    <ChoiceRow cx={680} y={560} size={56} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const A4: Steps = [[0, 4]], Z: Steps = [[0, 0]];
const Split: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Win from={0} to={L(2)}>
        <Eq x={960} y={170} tex={T`\operatorname{lcm}(a, b) = 432`} size={76} start={L(0, 0.1)} />
        <Win from={L(0, 0.45)}>
          <div style={{ opacity: 1 - 0.65 * ease(useCurrentFrame(), L(0, 0.55), 12) }}>
            <Eq x={960} y={290} tex={T`\gcd(a, b) > 1`} size={76} start={L(0, 0.45)} color={MET} />
          </div>
          <Pillx x={1450} y={288} start={L(0, 0.7)} color={MET} soft size={52}>later</Pillx>
        </Win>
        <Win from={L(1)}>
          <Eq x={960} y={460} tex={T`432 = 16 \times 27`} size={88} start={L(1, 0.15)} />
          <Eq x={960} y={590} tex={T`= \textcolor{#0cc281}{2^4} \times \textcolor{#7b61ff}{3^3}`} size={110} start={L(1, 0.6)} />
        </Win>
      </Win>
      <Win from={L(2)}>
        <Trays start={L(2)} twos={[Z, Z]} threes={[Z, Z]} />
        <Supply start={L(2, 0.1)} end={L(3, 0.05)} />
        <Eq x={1490} y={200} tex={T`432 = \textcolor{#0cc281}{2^4} \times \textcolor{#7b61ff}{3^3}`} size={72} start={L(2, 0.3)} />
      </Win>
      <Win from={L(3)}>
        <Trays twos={[[[L(3, 0.05), 4]], [[L(3, 0.05), 1]]]} threes={[[[L(3, 0.05), 1]], [[L(3, 0.05), 3]]]} />
        <Label x={360} y={715} start={L(3, 0.4)} size={60} weight={900}>48</Label>
        <Label x={840} y={715} start={L(3, 0.5)} size={60} weight={900}>54</Label>
        <Eq x={1490} y={340} tex={T`48 = \textcolor{#0cc281}{2^4} \times \textcolor{#7b61ff}{3}`} size={68} start={L(3, 0.4)} />
        <Eq x={1490} y={460} tex={T`54 = \textcolor{#0cc281}{2} \times \textcolor{#7b61ff}{3^3}`} size={68} start={L(3, 0.7)} />
      </Win>
      <Win from={L(4)}>
        <Ring x={TA + 10} y={TY + 40} w={TW - 20} h={120} color={GRN} start={L(4, 0.25)} />
        <Ring x={TB + 10} y={TY + 200} w={TW - 20} h={120} color={VIO} start={L(4, 0.45)} />
        <Eq x={1490} y={640} tex={T`\operatorname{lcm} = 2^4 \times 3^3 = 432`} size={60} start={L(4, 0.6)} />
      </Win>
    </>
  );
};

/** One prime: n tokens, tray a full then b steps, then b full and a steps. sumLine = line holding "x + y = z" and the badge. */
const Ways: React.FC<{ scene: Scene; n: number; g: number; sumTex: string; total: string; sumLine: number; note?: boolean }> = ({ scene, n, g, sumTex, total, sumLine, note }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const col = colOf(g);
  const sA: Steps = [[0, 0], [L(1, 0.02), n], [L(2, 0.02), 0]];
  const sB: Steps = [[0, 0]];
  const wb = [0.3, 0.42, 0.54, 0.66, 0.78];
  for (let k = 1; k <= n; k++) sB.push([L(1, wb[k - 1]), k]);
  sB.push([L(2, 0.02), n]);
  for (let k = 1; k < n; k++) sA.push([L(2, [0.3, 0.45, 0.6, 0.75][k - 1]), k]);
  const tr: TrayProps = g === 0 ? { twos: [sA, sB] } : { threes: [sA, sB] };
  const x1 = 1330, x2 = 1700;
  const rowY = (i: number) => 175 + i * 76;
  return (
    <>
      <Trays {...tr} />
      <Label x={1515} y={100} start={L(1, 0.02)} size={48} weight={900} color={col} w={700}>{g === 0 ? "(a's 2s, b's 2s)" : "(a's 3s, b's 3s)"}</Label>
      <Label x={600} y={205} start={L(0, 0.2)} size={52} weight={900} color={col} w={800}>at least one tray has all {n}</Label>
      {Array.from({ length: n + 1 }, (_, k) => (
        <ListRow key={k} x={x1} y={rowY(k)} tex={`(${n},${k})`} start={L(1, k === 0 ? 0.02 : wb[k - 1])} color={col} size={56} />
      ))}
      <Pillx x={x1} y={575} start={L(1, 0.88)} color={col} size={52}>{n + 1} ways</Pillx>
      {Array.from({ length: n }, (_, k) => (
        <ListRow key={k} x={x2} y={rowY(k)} tex={`(${k},${n})`} start={L(2, k === 0 ? 0.02 : [0.3, 0.45, 0.6][k - 1])} color={col} size={56} />
      ))}
      <Pillx x={x2} y={575} start={L(2, 0.82)} color={col} size={52}>{n} ways</Pillx>
      {note && <Label x={x2} y={668} start={L(2, 0.9)} size={44} color={C.muted} w={330}>(4,4) is already counted</Label>}
      <Win from={L(sumLine, sumLine === 2 ? 0.55 : 0.1)}>
        <Eq x={x1} y={690} tex={sumTex} start={L(sumLine, sumLine === 2 ? 0.55 : 0.1)} size={72} />
        <Pillx x={600} y={722} start={L(sumLine, sumLine === 2 ? 0.8 : 0.3)} color={col} size={56}>{total}</Pillx>
      </Win>
    </>
  );
};
const SolTwos: SceneComponent = ({ scene }) => <Ways scene={scene} n={4} g={0} sumTex={T`5 + 4 = 9`} total="2s: 9 ways" sumLine={3} note />;
const SolThrees: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Win from={0} to={L(3)}><Ways scene={scene} n={3} g={1} sumTex={T`4 + 3 = 7`} total="3s: 7 ways" sumLine={2} /></Win>
      <Win from={L(3)}>
        <Pillx x={1330} y={190} start={L(3, 0.05)} color={GRN} size={60}>2s: 9 ways</Pillx>
        <Pillx x={1700} y={190} start={L(3, 0.1)} color={VIO} size={60}>3s: 7 ways</Pillx>
        <Eq x={1515} y={340} tex={T`9 \times 7 = 63`} size={120} start={L(3, 0.45)} />
        <Label x={1515} y={540} start={L(3, 0.75)} size={52} weight={900} color={C.ink} w={700}>all pairs with LCM 432</Label>
      </Win>
    </>
  );
};

const PCard: React.FC<{ x: number; y: number; tex: string; start: number; color?: string }> = ({ x, y, tex, start, color = RED }) => (
  <>
    <Card x={x - 160} y={y} w={320} h={110} start={start} color={color} />
    <Eq x={x} y={y + 18} tex={tex} size={56} start={start + 3} color={color} />
  </>
);
const SolRemove: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  // twos: all in a (L1) then hop to b (L2 0.5); threes: all in a (L3 0.1) then b (L3 0.5); L5 / L6 whole numbers
  const t2a: Steps = [[0, 0], [L(1, 0.1), 4], [L(2, 0.5), 0], [L(5, 0.1), 4], [L(5, 0.6), 0], [L(6, 0.1), 4], [L(6, 0.6), 0]];
  const t2b: Steps = [[0, 0], [L(2, 0.5), 4], [L(5, 0.1), 0], [L(5, 0.6), 4], [L(6, 0.1), 0], [L(6, 0.6), 4]];
  const t3a: Steps = [[0, 0], [L(3, 0.1), 3], [L(3, 0.5), 0], [L(5, 0.1), 3], [L(5, 0.6), 0], [L(6, 0.6), 3]];
  const t3b: Steps = [[0, 0], [L(3, 0.5), 3], [L(5, 0.1), 0], [L(5, 0.6), 3], [L(6, 0.1), 3], [L(6, 0.6), 0]];
  return (
    <>
      <Win from={0} to={L(1)}>
        <Eq x={960} y={230} tex={T`\gcd(a, b) > 1`} size={110} start={L(0, 0.05)} />
        <Pillx x={960} y={420} start={L(0, 0.4)} color={RED} size={72}>share only a 1 → out</Pillx>
      </Win>
      <Win from={L(1)} to={L(3)}><Trays twos={[t2a, t2b]} /></Win>
      <Win from={L(3)} to={L(4)}><Trays threes={[t3a, t3b]} /></Win>
      <Win from={L(5)}><Trays twos={[t2a, t2b]} threes={[t3a, t3b]} /></Win>
      <Win from={L(1)} to={L(2)}>
        <Ring x={TB + 10} y={TY + TH / 2 - 60} w={TW - 20} h={120} color={MET} dashed start={L(1, 0.4)} />
        <Label x={TB + TW / 2} y={TY + 265} start={L(1, 0.5)} size={48} weight={900} color={MET}>no 2s</Label>
        <Eq x={1490} y={330} tex={T`\text{no 2s on one side}`} size={60} start={L(1, 0.6)} />
      </Win>
      <Win from={L(2)} to={L(4)}>
        <Pillx x={1490} y={250} start={L(2, 0.7)} color={GRN} size={64}>2 choices</Pillx>
      </Win>
      <Win from={L(3)} to={L(4)}>
        <Pillx x={1490} y={420} start={L(3, 0.7)} color={VIO} size={64}>2 choices</Pillx>
      </Win>
      <Win from={L(4)} to={L(5)}>
        <Eq x={960} y={300} tex={T`2 \times 2 = 4`} size={150} start={L(4, 0.2)} color={RED} />
        <Label x={960} y={500} start={L(4, 0.6)} size={60} weight={900} color={C.ink}>pairs to throw out</Label>
      </Win>
      <Win from={L(5)}>
        <PCard x={1300} y={200} tex="(432,1)" start={L(5, 0.15)} />
        <PCard x={1680} y={200} tex="(1,432)" start={L(5, 0.6)} />
        <Win from={L(6)}>
          <PCard x={1300} y={360} tex="(16,27)" start={L(6, 0.15)} />
          <PCard x={1680} y={360} tex="(27,16)" start={L(6, 0.6)} />
        </Win>
      </Win>
      <Win from={L(5)} to={L(6)}>
        <Label x={360} y={715} start={L(5, 0.15)} size={56} weight={900}>{f < L(5, 0.6) ? '432' : '1'}</Label>
        <Label x={840} y={715} start={L(5, 0.15)} size={56} weight={900}>{f < L(5, 0.6) ? '1' : '432'}</Label>
      </Win>
      <Win from={L(6)}>
        <Label x={360} y={715} start={L(6, 0.15)} size={56} weight={900}>{f < L(6, 0.6) ? '16' : '27'}</Label>
        <Label x={840} y={715} start={L(6, 0.15)} size={56} weight={900}>{f < L(6, 0.6) ? '27' : '16'}</Label>
      </Win>
    </>
  );
};

const SolAnswer: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Eq x={720} y={190} tex={T`63 - 4 =`} start={L(0, 0.2)} size={140} />
      <EmptySlot x={1280} y={195} w={420} h={170} start={L(0, 0.3)} />
      <ChoiceRow cx={960} y={470} size={72} start={0} good={0} goodAt={L(1, 0.3)} />
      <Win from={L(1)}>
        <Eq x={1280} y={170} tex={T`59`} start={L(1, 0.3)} size={150} color={OK} />
        <Confetti x={1280} y={290} start={L(1, 0.3)} seed={7} />
        <Chime at={lineEnd(scene, 1)} />
      </Win>
    </>
  );
};

// ---------- solution 2: the pair board ----------
const BX0 = 210, BY0 = 200, CW = 130, CH = 66;
const ROWS = ['(4,4)', '(4,3)', '(4,2)', '(4,1)', '(3,4)', '(2,4)', '(1,4)', '(4,0)', '(0,4)'];
const COLS = ['(3,3)', '(3,2)', '(3,1)', '(2,3)', '(1,3)', '(3,0)', '(0,3)'];
const Rect: React.FC<{ x: number; y: number; w: number; h: number; start: number; bg: string; border?: string }> = ({ x, y, w, h, start, bg, border }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: bg, border: border ? `5px solid ${border}` : 'none', opacity: ease(f, start, 12) }} />;
};
const Sol2: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const e0 = ease(f, L(0, 0.3), 40);
  const BW = 7 * CW, BH = 9 * CH;
  const px = 1490;
  return (
    <>
      {/* board */}
      <div style={{ position: 'absolute', left: BX0, top: BY0, width: BW, height: BH, clipPath: `inset(0 ${(1 - e0) * 100}% 0 0)` }}>
        <div style={{ position: 'absolute', inset: 0, background: '#fff' }} />
        <svg width={BW} height={BH} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
          {Array.from({ length: 8 }, (_, i) => <line key={`v${i}`} x1={i * CW} y1={0} x2={i * CW} y2={BH} stroke={i === 5 ? '#6b7a99' : '#b8bfd0'} strokeWidth={i === 5 ? 6 : 2} />)}
          {Array.from({ length: 10 }, (_, j) => <line key={`h${j}`} x1={0} y1={j * CH} x2={BW} y2={j * CH} stroke={j === 7 ? '#6b7a99' : '#b8bfd0'} strokeWidth={j === 7 ? 6 : 2} />)}
          <rect x={0} y={0} width={BW} height={BH} fill="none" stroke="#6b7a99" strokeWidth={5} />
        </svg>
      </div>
      <Win from={L(2)}>
        <Rect x={BX0} y={BY0} w={BW} h={7 * CH} start={L(3, 0.35)} bg="rgba(12,194,129,0.32)" />
      </Win>
      <Rect x={BX0} y={BY0 + 7 * CH} w={5 * CW} h={2 * CH} start={L(5, 0.2)} bg="rgba(123,97,255,0.32)" />
      <Rect x={BX0 + 5 * CW} y={BY0 + 7 * CH} w={2 * CW} h={2 * CH} start={L(6, 0.15)} bg="rgba(239,67,67,0.45)" />
      {/* row / column labels */}
      {ROWS.map((r, i) => {
        const on = i < 7 && f >= L(2, 0.5);
        return (
          <Label key={r} x={110} y={BY0 + i * CH + 3} start={L(1, 0.1 + 0.02 * i)} size={48} color={GRN} weight={800}>
            <span style={{ display: 'inline-block', width: 170, borderRadius: 12, background: on ? 'rgba(12,194,129,0.28)' : 'transparent', lineHeight: '54px' }}><Tex tex={r} size={48} color={GRN} /></span>
          </Label>
        );
      })}
      {COLS.map((c, i) => {
        const on = i < 5 && f >= L(4, 0.4);
        return (
          <Label key={c} x={BX0 + i * CW + CW / 2} y={BY0 - 60} start={L(1, 0.5 + 0.02 * i)} size={44} color={VIO} weight={800}>
            <span style={{ display: 'inline-block', width: 124, borderRadius: 12, background: on ? 'rgba(123,97,255,0.28)' : 'transparent', lineHeight: '52px' }}><Tex tex={c} size={44} color={VIO} /></span>
          </Label>
        );
      })}
      <Label x={105} y={116} start={L(1, 0.1)} size={36} color={GRN} weight={800} w={190}>a's 2s, b's 2s</Label>
      <Label x={800} y={88} start={L(1, 0.5)} size={44} color={VIO} weight={800}>a's 3s, b's 3s</Label>
      <Win from={L(2)} to={L(6)}><Ring x={22} y={BY0 + 7 * CH + 2} w={176} h={2 * CH - 4} color="#6b7a99" dashed start={L(2, 0.15)} /></Win>
      {/* sample cell */}
      <Win from={L(1, 0.85)} to={L(4)}>
        <div style={{ position: 'absolute', left: BX0 + 4 * CW + CW / 2 - 18, top: BY0 + 3 * CH + CH / 2 - 18, width: 36, height: 36, borderRadius: '50%', background: C.ink, transform: `scale(${Math.min(1.1, pop(f, L(1, 0.85)))})` }} />
        <Eq x={px} y={375} tex={T`(48, 54)`} size={80} start={L(1, 0.9)} />
      </Win>
      <Win from={L(1, 0.3)} to={L(6)}>
        <Pillx x={px} y={180} start={L(1, 0.3)} color={GRN} size={52}>twos: 9 ways</Pillx>
        <Pillx x={px} y={270} start={L(1, 0.65)} color={VIO} size={52}>threes: 7 ways</Pillx>
      </Win>
      <Win from={L(2)} to={L(5)}>
        <Label x={px} y={500} start={L(2, 0.5)} size={48} color={GRN} weight={900} w={680}>top 7 rows: both have a 2</Label>
        <Label x={px} y={580} start={L(2, 0.2)} size={48} color="#6b7a99" weight={900} w={680}>last 2 rows: one has no 2s</Label>
      </Win>
      <Win from={L(3, 0.35)} to={L(5, 0.2)}>
        <Eq x={px} y={660} tex={T`7 \times 7 = 49`} size={72} start={L(3, 0.35)} color={GRN} />
      </Win>
      <Win from={L(4)} to={L(6)}>
        <Label x={px} y={765} start={L(4, 0.5)} size={44} color={VIO} weight={900} w={680}>first 5 columns: both have a 3</Label>
      </Win>
      <Win from={L(5, 0.2)} to={L(6)}>
        <Eq x={px} y={400} tex={T`7 \times 7 = 49`} size={72} start={L(5, 0.2)} color={GRN} />
        <Eq x={px} y={510} tex={T`2 \times 5 = 10`} size={72} start={L(5, 0.3)} color={VIO} />
        <Eq x={px} y={620} tex={T`49 + 10 = 59`} size={72} start={L(5, 0.6)} color={OK} />
      </Win>
      <Win from={L(6)}>
        <Label x={px} y={140} start={L(6, 0.2)} size={52} color={RED} weight={900}>the red corner</Label>
        {[[T`(432, 1)`, 0, 0, 0.3], [T`(16, 27)`, 1, 0, 0.45], [T`(27, 16)`, 0, 1, 0.6], [T`(1, 432)`, 1, 1, 0.75]].map(([t, cx, cy, tt], k) => (
          <div key={k}>
            <Card x={1150 + (cx as number) * 360} y={215 + (cy as number) * 130} w={340} h={110} start={L(6, tt as number)} color={RED} />
            <Eq x={1320 + (cx as number) * 360} y={233 + (cy as number) * 130} tex={t as string} size={56} start={L(6, tt as number) + 3} color={RED} />
          </div>
        ))}
      </Win>
      <Win from={L(7)}>
        <Eq x={px} y={500} tex={T`49 + 10 = 59`} size={72} start={L(7, 0.1)} color={OK} />
        <Eq x={px} y={620} tex={T`63 - 4 = 59`} size={72} start={L(7, 0.3)} color={OK} />
        <Tick x={px} y={750} start={L(7, 0.55)} size={52}>same answer</Tick>
      </Win>
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ from: number; to?: number; head: string; color?: string; children: React.ReactNode }> = ({ from, to = INF, head, color = RED, children }) => (
  <Win from={from} to={to}>
    <Card x={160} y={165} w={1600} h={640} start={from} color={color} />
    <Pillx x={500} y={190} start={from + 4} color={color} size={64}>{head}</Pillx>
    {children}
  </Win>
);
const Strike: React.FC<{ x: number; y: number; tex: string; start: number; struckAt: number; color?: string }> = ({ x, y, tex, start, struckAt, color = C.ink }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Eq x={x} y={y} tex={tex} size={72} start={start} color={color} />
      {f >= struckAt && <div style={{ position: 'absolute', left: x - 140, top: y + 52, width: 280 * ease(f, struckAt, 8), height: 8, background: RED, borderRadius: 4 }} />}
    </>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const pulse = (a: number) => 1 + 0.12 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - a) / 30)));
  return (
    <>
      <TrapCard from={0} to={L(1)} head="Choice E · 63">
        <Eq x={960} y={330} tex={T`9 \times 7 = 63`} size={130} start={L(0, 0.25)} />
        <Label x={960} y={540} start={L(0, 0.6)} size={60} color={RED} weight={900} w={1400}>forgets gcd &gt; 1: keeps all 4 bad pairs</Label>
      </TrapCard>
      <TrapCard from={L(1)} to={L(2)} head="Choice C · 61">
        <Eq x={960} y={290} tex={T`63 - 2 = 61`} size={110} start={L(1, 0.15)} />
        <Win from={L(1, 0.35)}>
          <Strike x={500} y={440} tex={T`(432, 1)`} start={L(1, 0.35)} struckAt={L(1, 0.5)} />
          <Strike x={1420} y={440} tex={T`(1, 432)`} start={L(1, 0.35)} struckAt={L(1, 0.5)} />
          <div style={{ position: 'absolute', left: 960, top: 450, transform: `translateX(-50%) scale(${pulse(L(1, 0.75))})` }}><Tex tex={T`(16, 27)`} size={72} color={RED} /></div>
          <div style={{ position: 'absolute', left: 960, top: 560, transform: `translateX(-50%) scale(${pulse(L(1, 0.85))})` }}><Tex tex={T`(27, 16)`} size={72} color={RED} /></div>
          <Label x={1300} y={575} start={L(1, 0.8)} size={48} color={RED} weight={900} w={300}>missed!</Label>
        </Win>
      </TrapCard>
      <TrapCard from={L(2)} to={L(3)} head="Choice C · 61">
        <Win from={L(2)}>
          <Eq x={600} y={350} tex={T`16 = 2^4`} size={84} start={L(2, 0.15)} color={GRN} />
          <Eq x={1320} y={350} tex={T`27 = 3^3`} size={84} start={L(2, 0.3)} color={VIO} />
          <Eq x={960} y={540} tex={T`\gcd(16, 27) = 1`} size={96} start={L(2, 0.55)} color={RED} />
        </Win>
      </TrapCard>
      <TrapCard from={L(3)} to={L(4)} head="Choice B · 60">
        <Eq x={960} y={290} tex={T`63 - 3 = 60`} size={110} start={L(3, 0.15)} />
        <Strike x={500} y={440} tex={T`(432, 1)`} start={L(3, 0.2)} struckAt={L(3, 0.25)} />
        <Strike x={960} y={440} tex={T`(1, 432)`} start={L(3, 0.2)} struckAt={L(3, 0.3)} />
        <Strike x={1420} y={440} tex={T`(16, 27)`} start={L(3, 0.2)} struckAt={L(3, 0.35)} />
        <div style={{ position: 'absolute', left: 960, top: 580, transform: `translateX(-50%) scale(${pulse(L(3, 0.75))})` }}><Tex tex={T`(27, 16)`} size={72} color={RED} /></div>
        <Label x={1320} y={600} start={L(3, 0.8)} size={48} color={RED} weight={900} w={440}>missed!</Label>
      </TrapCard>
      <TrapCard from={L(4)} to={L(5)} head="Choice D · 62">
        <Eq x={960} y={330} tex={T`63 - 1 = 62`} size={130} start={L(4, 0.2)} />
        <Label x={960} y={540} start={L(4, 0.55)} size={60} color={RED} weight={900} w={1400}>threw out just one pair</Label>
      </TrapCard>
      <TrapCard from={L(5)} head="Even or odd?" color={GRN}>
        <Win from={L(5)} to={L(6)}>
          <Eq x={960} y={330} tex={T`(48, 54) \rightleftarrows (54, 48)`} size={92} start={L(5, 0.2)} />
          <Tick x={560} y={500} start={L(5, 0.5)} size={56}>{'good'}</Tick>
          <Tick x={1360} y={500} start={L(5, 0.65)} size={56}>{'good'}</Tick>
        </Win>
        <Win from={L(6)}>
          <Eq x={1080} y={300} tex={T`(432, 432)`} size={110} start={L(6, 0.1)} />
          <Tick x={960} y={460} start={L(6, 0.25)} size={52}>{'gcd = 432 > 1'}</Tick>
          <Label x={960} y={550} start={L(6, 0.4)} size={52} color={GRN} weight={900} w={1400}>swap couples + 1 alone = odd</Label>
          <ChoiceRow cx={960} y={670} size={56} start={L(6, 0.6)} struck={[1, 3]} struckAt={L(6, 0.8)} />
        </Win>
      </TrapCard>
    </>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ w: number; sz: number }> = ({ w, sz }) => (
  <QCard w={w} sz={sz}>
    How many ordered pairs <Tex tex="(a, b)" size={sz} /> of positive integers have <Tex tex={T`\operatorname{lcm}(a,b)=180`} size={sz} /> and <Tex tex={T`\gcd(a,b)>1`} size={sz} />?
  </QCard>
);
const Variant: SceneComponent = () => <VCard w={1800} sz={58} />;
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VCard w={1240} sz={48} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAns: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const L1 = L(1), L2 = L(2), L3 = L(3), L4 = L(4);
  const sw = (x: number, tex: string, c: string, t: number) => (
    <div key={tex}>
      <Pillx x={x} y={190} start={L(3, t)} color={c} soft size={52}>{'a or b'}</Pillx>
      <Eq x={x} y={290} tex={tex} size={80} start={L(3, t)} />
    </div>
  );
  return (
    <>
      <Win from={0} to={L1}>
        <Eq x={960} y={300} tex={T`180 = \textcolor{#0cc281}{2^2} \times \textcolor{#7b61ff}{3^2} \times \textcolor{#f59e0b}{5}`} size={120} start={L(0, 0.2)} />
      </Win>
      <Eq x={960} y={70} tex={T`180 = \textcolor{#0cc281}{2^2} \times \textcolor{#7b61ff}{3^2} \times \textcolor{#f59e0b}{5}`} size={60} start={L1 + 2} />
      <Win from={L1} to={L2}>
        {[[520, GRN, 0], [1400, VIO, 1]].map(([x, c, g]) => (
          <div key={g as number}>
            <Label x={x as number} y={160} start={L(1, 0.05 + 0.45 * (g as number))} size={52} weight={900} color={c as string}>{g === 0 ? 'the 2s' : 'the 3s'}</Label>
            <Eq x={x as number} y={240} tex={T`(2,0)\ (2,1)\ (2,2)`} size={56} start={L(1, 0.1 + 0.45 * (g as number))} color={c as string} />
            <Eq x={x as number} y={330} tex={T`(0,2)\ (1,2)`} size={56} start={L(1, 0.2 + 0.45 * (g as number))} color={c as string} />
            <Eq x={x as number} y={440} tex={T`3 + 2 = 5`} size={80} start={L(1, 0.3 + 0.45 * (g as number))} />
          </div>
        ))}
      </Win>
      <Win from={L2} to={L3}>
        <Eq x={960} y={170} tex={T`(1,0)\ (1,1)`} size={56} start={L(2, 0.05)} color={ORG} />
        <Eq x={960} y={260} tex={T`(0,1)`} size={56} start={L(2, 0.15)} color={ORG} />
        <Eq x={960} y={350} tex={T`2 + 1 = 3`} size={80} start={L(2, 0.3)} />
        <Eq x={960} y={520} tex={T`5 \times 5 \times 3 = 75`} size={110} start={L(2, 0.65)} />
      </Win>
      <Win from={L3} to={L4}>
        {sw(480, T`\textcolor{#0cc281}{2^2}`, GRN, 0.05)}
        {sw(960, T`\textcolor{#7b61ff}{3^2}`, VIO, 0.15)}
        {sw(1440, T`\textcolor{#f59e0b}{5}`, ORG, 0.25)}
        <Eq x={960} y={395} tex={T`2 \times 2 \times 2 = 8`} size={80} start={L(3, 0.4)} color={RED} />
        {[[T`(180, 1)`, T`(1, 180)`], [T`(45, 4)`, T`(4, 45)`], [T`(36, 5)`, T`(5, 36)`], [T`(20, 9)`, T`(9, 20)`]].map(([p, q], k) => (
          <div key={k}>
            <Card x={320 + k * 420 - 180} y={540} w={360} h={220} start={L(3, 0.45 + 0.06 * k)} color={RED} />
            <Eq x={320 + k * 420} y={553} tex={p} size={56} start={L(3, 0.47 + 0.06 * k)} color={RED} />
            <Eq x={320 + k * 420} y={650} tex={q} size={56} start={L(3, 0.52 + 0.06 * k)} color={RED} />
          </div>
        ))}
      </Win>
      <Win from={L4}>
        <Eq x={760} y={320} tex={T`75 - 8 =`} size={150} start={L(4, 0.1)} />
        <EmptySlot x={1380} y={325} w={420} h={170} start={L(4, 0.15)} />
        <Win from={L(4, 0.6)}>
          <Eq x={1380} y={300} tex={T`67`} size={150} start={L(4, 0.6)} color={OK} />
          <Confetti x={1380} y={420} start={L(4, 0.6)} seed={9} />
        </Win>
        <Chime at={lineEnd(scene, 4)} />
      </Win>
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Win from={0} to={L(1)}>
        <Trays twos={[[[L(0, 0.15), 4]], [[L(0, 0.15), 2]]]} threes={[[[L(0, 0.25), 1]], [[L(0, 0.25), 3]]]} />
        <Label x={1490} y={300} start={L(0, 0.4)} size={60} weight={900} w={620}>one side is full</Label>
        <Label x={1490} y={420} start={L(0, 0.6)} size={60} weight={900} w={620} color={GRN}>→ count the ways</Label>
        <Label x={1490} y={540} start={L(0, 0.8)} size={60} weight={900} w={620} color={VIO}>→ multiply</Label>
      </Win>
      <Win from={L(1)}>
        <Trays twos={[[[L(1, 0.1), 4]], [[L(1, 0.1), 0]]]} threes={[[[L(1, 0.1), 0]], [[L(1, 0.1), 3]]]} />
        <Pillx x={1490} y={380} start={L(1, 0.4)} color={RED} size={64}>gcd = 1 → out</Pillx>
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="Keep that pencil moving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-split': Split,
  'sol1-twos': SolTwos,
  'sol1-threes': SolThrees,
  'sol1-remove': SolRemove,
  'sol1-answer': SolAnswer,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAns,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// ---------- thumbnail ----------
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Only', <span key="u" style={{ color: VIO }}>One</span>, 'Counts!']}>
    <div style={{ position: 'relative', width: 660, height: 620 }}>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={660} height={620}>
        <path d="M330 120 V 175" stroke={MET} strokeWidth={8} fill="none" strokeLinecap="round" />
        <path d="M330 150 H 14 V 465 H 50" stroke={MET} strokeWidth={8} fill="none" strokeLinecap="round" />
      </svg>
      <div style={{ position: 'absolute', left: 330, top: 10, transform: 'translateX(-50%)', whiteSpace: 'nowrap', fontWeight: 900 }}>
        <Tex tex={T`\operatorname{lcm} = 432`} size={88} />
      </div>
      {[['48,\\ 54', 175], ['1,\\ 432', 385]].map(([t, y]) => (
        <div key={t as string} style={{ position: 'absolute', left: 50, top: y as number, width: 540, height: 160, boxSizing: 'border-box', border: `6px solid ${VIO}`, borderRadius: 28, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Tex tex={t as string} size={96} />
          <div style={{ position: 'absolute', right: -34, top: -34, width: 84, height: 84, borderRadius: '50%', background: VIO, color: '#fff', fontSize: 60, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>?</div>
        </div>
      ))}
    </div>
  </ThumbFrame>
);

export type { Scene };
