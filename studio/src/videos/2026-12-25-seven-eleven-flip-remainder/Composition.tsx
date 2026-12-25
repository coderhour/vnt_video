import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-25-seven-eleven-flip-remainder';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const G1 = '#0cc281'; // remainder 1
const P3 = '#7b61ff'; // remainder 3
const RED = C.red;
const ORG = '#f59e0b'; // flippers
const BLU = '#3c83f6'; // keeper
const NEU = '#94a3b8'; // neutral blocks / tokens
const OK = C.green;

type X = { x: number; y: number };
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const T = (s: string, size = 48, color?: string) => <Tex tex={s} size={size} color={color} />;
const fade = (f: number, a: number, b?: number) => ease(f, a, 10) * (b === undefined ? 1 : 1 - ease(f, b, 10));

const Eq: React.FC<{ x: number; y: number; tex: string; start: number; out?: number; size?: number; color?: string }> = ({ x, y, tex, start, out, size = 56, color = C.ink }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: s.transform, opacity: o }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Card: React.FC<{ x: number; y: number; w?: number; start: number; out?: number; border?: string; size?: number; children: React.ReactNode }> = ({ x, y, w = 940, start, out, border, size = 44, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 30px', fontSize: size, fontWeight: 700, lineHeight: 1.35, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', border: border ? `7px solid ${border}` : undefined, transform: s.transform, opacity: o }}>
      {children}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; color: string; out?: number; size?: number; children: React.ReactNode }> = ({ x, y, start, color, out, size = 44, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '6px 26px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 10, transform: s.transform, opacity: o }}>
      {children}
    </div>
  );
};

/** A coloured number tile (a number, a divisor...). */
const Num: React.FC<{ x: number; y: number; t: string; color?: string; start: number; out?: number; size?: number; ring?: number; w?: number }> = ({ x, y, t, color = NEU, start, out, size = 56, ring = 0, w = 110 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start, 10);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, minWidth: w, boxSizing: 'border-box', textAlign: 'center', background: color, color: '#fff', borderRadius: 20, padding: '4px 14px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', outline: ring > 0 ? `${8 * ring}px solid ${color}55` : undefined, transform: s.transform, opacity: o }}>
      {t}
    </div>
  );
};

const Cross: React.FC<{ s?: number; o?: number; color?: string }> = ({ s = 56, o = 1, color = RED }) => (
  <svg width={s} height={s} viewBox="0 0 20 20" style={{ opacity: o, flex: 'none' }}><path d="M3 3L17 17M17 3L3 17" stroke={color} strokeWidth={3.6} strokeLinecap="round" fill="none" /></svg>
);
const Tick: React.FC<{ s?: number; o?: number; color?: string }> = ({ s = 56, o = 1, color = OK }) => (
  <svg width={s} height={s} viewBox="0 0 20 20" style={{ opacity: o, flex: 'none' }}><path d="M3 11L8 16L17 4" stroke={color} strokeWidth={3.6} strokeLinecap="round" strokeLinejoin="round" fill="none" /></svg>
);
/** Absolute red strike line over a box. */
const Strike: React.FC<{ x: number; y: number; w: number; start: number; color?: string }> = ({ x, y, w, start, color = RED }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 12);
  if (p <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * p, height: 10, background: color, borderRadius: 5, transform: 'rotate(-4deg)', transformOrigin: 'left center' }} />;
};

/** Blocks in rows of 4: `n` blocks (full rows neutral, the leftover row coloured), then `ghost` removed blocks (dashed red). */
const Blocks: React.FC<{ x: number; y: number; n: number; left?: string; start: number; out?: number; size?: number; ghost?: number; leftAt?: number; sorted?: boolean }> = ({ x, y, n, left = NEU, start, out, size = 56, ghost = 0, leftAt }) => {
  const f = useCurrentFrame();
  const o = fade(f, start, out);
  if (o <= 0) return null;
  const lc = leftAt === undefined || f >= leftAt ? left : NEU;
  const lastFull = n - (n % 4);
  const g = size + 10;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: g * 4, height: g * Math.ceil((n + ghost) / 4), opacity: o }}>
      {range(n + ghost).map((i) => {
        const isG = i >= n;
        return <div key={i} style={{ position: 'absolute', left: (i % 4) * g, top: Math.floor(i / 4) * g, width: size, height: size, borderRadius: 10, boxSizing: 'border-box', background: isG ? 'transparent' : i >= lastFull ? lc : NEU, border: isG ? `5px dashed ${RED}` : undefined }} />;
      })}
    </div>
  );
};
const blocksH = (n: number, size = 56) => (size + 10) * Math.ceil(n / 4);

const CH = ['18', '36', '72', '396', '432'];
const ChoiceRow: React.FC<{ x: number; y: number; start: number; size?: number; hot?: (i: number) => number; hotColor?: string; dim?: number }> = ({ x, y, start, size = 52, hot, hotColor = P3, dim = 1 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 16, opacity: dim }}>
      {CH.map((c, i) => {
        const h = hot ? hot(i) : 0;
        return (
          <div key={i} style={{ ...fadeUp(f, start + i * 6, 10), background: h > 0.5 ? hotColor : C.card, color: h > 0.5 ? '#fff' : C.ink, borderRadius: 18, padding: '6px 22px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap', outline: h > 0 ? `${6 * h}px solid ${hotColor}66` : undefined }}>
            <span style={{ opacity: 0.7, fontSize: size * 0.7, marginRight: 8 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};
const pulse = (f: number, a: number, b: number) => ease(f, a, 6) * (1 - ease(f, b, 6));

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  if (s <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 130, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 12px 40px rgba(33,196,93,0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** A row of numbered slots (e.g. "3s: 0 1 2 3 4 5"); `lit` slots are filled. */
const Slots: React.FC<{ x: number; y: number; label: string; vals: string[]; lit?: number[]; litAt?: number; start: number; out?: number; color?: string; tail?: string; size?: number }> = ({ x, y, label, vals, lit = [], litAt = 0, start, out, color = G1, tail, size = 52 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  const on = f >= litAt;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 12, transform: s.transform, opacity: o, whiteSpace: 'nowrap' }}>
      <div style={{ fontSize: size, fontWeight: 900, width: size * 1.7, color: C.ink }}>{label}</div>
      {vals.map((v, i) => {
        const l = on && lit.includes(i);
        return <div key={i} style={{ minWidth: size * 1.35, padding: v.length > 1 ? '0 14px' : 0, height: size * 1.25, borderRadius: 14, border: `5px solid ${l ? color : NEU}`, background: l ? color : C.card, color: l ? '#fff' : C.ink, fontSize: size, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxSizing: 'border-box' }}>{v}</div>;
      })}
      {tail && <div style={{ background: P3, color: '#fff', borderRadius: 999, padding: '4px 24px', fontSize: size * 0.85, fontWeight: 900, marginLeft: 8 }}>{tail}</div>}
    </div>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const fig = 1 - ease(f, c(1, 0), 10);
  const l3 = (x: number, h: number) => (
    <div style={{ position: 'absolute', left: x, top: 270 + h + 14, width: 280, textAlign: 'center', fontSize: 52, fontWeight: 900, color: P3, ...fadeUp(f, c(0, 0.45)) }}>leaves 3</div>
  );
  return (
    <>
      <div style={{ opacity: fig }}>
        <Eq x={400} y={150} tex={'7\\div4'} start={2} />
        <Eq x={860} y={150} tex={'11\\div4'} start={4} />
        <Blocks x={340} y={270} n={7} left={P3} leftAt={c(0, 0.45)} start={2} />
        <Blocks x={860} y={270} n={11} left={P3} leftAt={c(0, 0.45)} start={4} />
        {l3(340, blocksH(7))}
        {l3(860, blocksH(11))}
      </div>
      <Eq x={420} y={170} tex={'7\\times11=77'} start={c(1, 0.05)} size={72} />
      <Eq x={420} y={290} tex={'77=19\\times4+1'} start={c(1, 0.35)} size={72} />
      <div style={{ position: 'absolute', left: 420, top: 470, width: 800, height: 90, borderRadius: 18, background: NEU, color: '#fff', fontSize: 50, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, c(1, 0.5), 12) }}>19 rows of 4</div>
      <div style={{ position: 'absolute', left: 1260, top: 470, width: 90, height: 90, borderRadius: 14, background: G1, opacity: ease(f, c(1, 0.7), 10) }} />
      <div style={{ position: 'absolute', left: 1160, top: 580, width: 300, textAlign: 'center', fontSize: 52, fontWeight: 900, color: G1, opacity: ease(f, c(1, 0.75), 10) }}>leaves 1</div>
    </>
  );
};

const PROMPT = (
  <>
    How many positive divisors of {T('12!', 56)} leave remainder {T('1', 56)} when divided by {T('4', 56)}?
  </>
);

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Card x={120} y={130} w={1680} start={0} size={56}>
        <Mark on={c(0, 0.2)}>How many positive divisors of {T('12!', 56)}</Mark> <Mark on={c(1, 0.05)}>leave remainder {T('1', 56)} when divided by {T('4', 56)}</Mark>?
        <span style={{ fontSize: 44, color: C.muted }}> (Here {T('12!=1\\cdot2\\cdot3\\cdots12', 44)}.)</span>
      </Card>
      <Eq x={300} y={400} tex={'12!=1\\times2\\times3\\times\\cdots\\times12'} start={c(2, 0.25)} size={64} />
      <ChoiceRow x={150} y={600} start={c(3, 0.02)} size={72} hot={(i) => pulse(f, c(3, 0.12 + 0.15 * i), c(3, 0.12 + 0.15 * i + 0.1))} />
    </>
  );
};

const Gate: React.FC<{ x: number; start: number }> = ({ x, start }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 12);
  return <div style={{ position: 'absolute', left: x - 10, top: 330, width: 20, height: 420, borderRadius: 10, background: P3, opacity: p, transform: `scaleY(${p})` }} />;
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const GX1 = 650, GX2 = 1150;
  const m1 = lerp(300, 1200, ease(f, c(2, 0.02), 40));
  const m2 = lerp(300, 930, ease(f, c(2, 0.5), 36));
  return (
    <>
      <Card x={390} y={170} w={500} start={c(0, 0.3)} size={46}>divides {T('12!', 46)} evenly</Card>
      <Card x={920} y={170} w={480} start={c(1, 0.3)} size={46}>{T('\\div4', 46)} leaves {T('1', 46)}</Card>
      <Gate x={GX1} start={c(0, 0.3)} />
      <Gate x={GX2} start={c(1, 0.3)} />
      <Num x={m1} y={420} t="21" color={G1} start={c(2, 0.0)} />
      <Eq x={1340} y={410} tex={'21=5\\times4+1'} start={c(2, 0.42)} color={G1} size={50} />
      <div style={{ position: 'absolute', left: 1740, top: 405, opacity: ease(f, c(2, 0.42), 8) }}><Tick s={70} /></div>
      <Num x={m2} y={590} t="15" color={P3} start={c(2, 0.5)} />
      <Eq x={1230} y={580} tex={'15=3\\times4+3'} start={c(2, 0.88)} color={P3} size={50} />
      <div style={{ position: 'absolute', left: 1050, top: 590, opacity: ease(f, c(2, 0.9), 8) }}><Cross s={60} /></div>
    </>
  );
};

const Pause1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 120, top: 112, width: 1680, textAlign: 'center', fontSize: 46, fontWeight: 800, ...fadeUp(f, 6) }}>{PROMPT}</div>
      <ChoiceRow x={560} y={215} start={10} size={56} />
      <Countdown scene={scene} seconds={5} x={960} y={600} tick={TICK} />
    </>
  );
};

// ----- sol1-primes -----
const FACT: Record<number, number[]> = { 2: [2], 3: [3], 4: [2, 2], 5: [5], 6: [2, 3], 7: [7], 8: [2, 2, 2], 9: [3, 3], 10: [2, 5], 11: [11], 12: [2, 2, 3] };
const PILE: Record<number, X> = { 2: { x: 300, y: 400 }, 3: { x: 700, y: 400 }, 5: { x: 1090, y: 400 }, 7: { x: 1260, y: 400 }, 11: { x: 1360, y: 400 } };
const TOK = 68;
const tokens = (() => {
  const seen: Record<number, number> = {};
  const out: { p: number; src: X; dst: X; i: number }[] = [];
  let i = 0;
  for (let n = 2; n <= 12; n++) {
    FACT[n].forEach((p, j) => {
      const k = (seen[p] = (seen[p] ?? -1) + 1);
      const base = PILE[p];
      const dst = p === 2 ? { x: base.x + (k % 5) * 72, y: base.y + Math.floor(k / 5) * 72 } : p === 3 ? { x: base.x + (k % 5) * 72, y: base.y } : p === 5 ? { x: base.x + k * 72, y: base.y } : base;
      out.push({ p, src: { x: 340 + 144 * (n - 2) - TOK / 2, y: 240 + 74 * j }, dst, i: i++ });
    });
  }
  return out;
})();

const SlotRows: React.FC<{ c: (i: number, t?: number) => number }> = ({ c }) => (
  <>
    <Slots x={300} y={170} label="3s" vals={['0', '1', '2', '3', '4', '5']} start={c(4, 0.35)} tail="6 choices" />
    <Slots x={300} y={300} label="5s" vals={['0', '1', '2']} start={c(4, 0.75)} tail="3 choices" />
    <div style={{ position: 'absolute', left: 300, top: 430, display: 'flex', gap: 60 }} />
  </>
);

const Primes: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const total = tokens.length;
  const tilesO = 1 - ease(f, c(1, 0.75), 10);
  const pilesO = 1 - ease(f, c(4, 0), 10);
  return (
    <>
      <div style={{ opacity: tilesO }}>
        {range(11).map((i) => (
          <div key={i} style={{ position: 'absolute', left: 340 + 144 * i - 55, top: 150, width: 110, textAlign: 'center', background: C.card, borderRadius: 20, fontSize: 52, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', opacity: fade(f, 2 + i * 3) }}>{i + 2}</div>
        ))}
      </div>
      <div style={{ opacity: pilesO }}>
        {tokens.map((t) => {
          const p = ease(f, c(1, 0.04 + 0.55 * (t.i / total)), 20);
          const o = fade(f, 2 + (t.src.x / 144) * 2);
          return (
            <div key={t.i} style={{ position: 'absolute', left: lerp(t.src.x, t.dst.x, p), top: lerp(t.src.y, t.dst.y, p), width: TOK, height: TOK, borderRadius: '50%', background: NEU, color: '#fff', fontSize: t.p > 9 ? 42 : 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: o }}>
              {t.p}
            </div>
          );
        })}
        <Eq x={300} y={605} tex={'12!=2^{10}\\times3^5\\times5^2\\times7\\times11'} start={c(1, 0.8)} size={52} />
        {/* the divisor box */}
        <div style={{ position: 'absolute', left: 300, top: 700, width: 330, height: 100, borderRadius: 24, border: `6px dashed ${NEU}`, boxSizing: 'border-box', opacity: ease(f, c(2, 0.15), 12) }} />
        <Num x={320} y={708} t="3" start={c(2, 0.3)} w={70} />
        <Num x={410} y={708} t="5" start={c(2, 0.4)} w={70} />
        <Eq x={680} y={705} tex={'3\\times5=15'} start={c(2, 0.5)} size={52} out={c(3, 0.05)} />
        <Eq x={680} y={705} tex={'2\\times3\\times5=30'} start={c(3, 0.1)} size={52} out={c(3, 0.5)} />
        <Num x={1150} y={600} t="2" color={ORG} start={c(2, 0.8)} w={70} ring={0} out={c(3, 0.05)} />
        <Num x={500} y={708} t="2" color={ORG} start={c(3, 0.05)} w={70} />
        <Chip x={1230} y={603} start={c(2, 0.82)} color={P3} out={c(3, 0.05)} size={40}>?</Chip>
        <Eq x={680} y={705} tex={'30=7\\times4+2'} start={c(3, 0.55)} size={52} color={RED} />
        <Chip x={1090} y={705} start={c(3, 0.62)} color={RED} size={40}>even: leaves 0 or 2, never 1</Chip>
        {/* the whole pile of 2s crossed out */}
        <div style={{ position: 'absolute', left: PILE[2].x - 12, top: PILE[2].y - 12, width: 5 * 72 + 18, height: 2 * 72 + 18, borderRadius: 20, border: `7px solid ${RED}`, opacity: ease(f, c(3, 0.65), 10) }} />
        <Strike x={PILE[2].x - 20} y={PILE[2].y + 75} w={5 * 72 + 40} start={c(3, 0.7)} />
      </div>
      <SlotRows c={c} />
      <Slots x={300} y={430} label="7" vals={['out', 'in']} start={c(5, 0.1)} tail="2 choices" size={48} />
      <Slots x={300} y={550} label="11" vals={['out', 'in']} start={c(5, 0.55)} tail="2 choices" size={48} />
      <Eq x={300} y={700} tex={'6\\times3\\times2\\times2=72'} start={c(6, 0.3)} size={68} />
      <Chip x={1050} y={712} start={c(6, 0.7)} color={G1}>odd divisors</Chip>
    </>
  );
};

// ----- sol1-flip -----
const Bars: React.FC<{ x: number; y: number; n: number; start: number; out?: number; gone?: number; goneAt?: number; label?: string }> = ({ x, y, n, start, out, gone = 0, goneAt = 0 }) => {
  const f = useCurrentFrame();
  const o = fade(f, start, out);
  if (o <= 0) return null;
  const gp = ease(f, goneAt, 14);
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o }}>
      {range(n).map((i) => {
        const last = i === n - 1;
        const sep = last && gone === 0 ? 24 : 0;
        const dead = last && gone === 1; // taken away
        const fadeBar = !last && gone === 2 ? gp : 0;
        return (
          <div key={i} style={{ position: 'absolute', left: 0, top: i * 70 + sep, width: 480, height: 54, borderRadius: 12, boxSizing: 'border-box', background: dead ? 'transparent' : last ? G1 : NEU, border: dead ? `5px dashed ${RED}` : undefined, opacity: 1 - 0.75 * fadeBar, color: '#fff', fontSize: 38, fontWeight: 900, display: 'flex', alignItems: 'center', paddingLeft: 20 }}>
            {!dead && 'n'}
          </div>
        );
      })}
    </div>
  );
};

const Flip: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const chain = ['1', '3', '1', '3', '1'];
  return (
    <>
      <Card x={420} y={120} w={1000} start={c(0, 0.05)} out={c(1, 0)} size={52}>What does multiplying do?</Card>
      <Blocks x={420} y={260} n={5} left={G1} start={c(0, 0.3)} out={c(1, 0)} />
      <Eq x={420} y={470} tex={'5\\div4\\to1'} start={c(0, 0.45)} out={c(1, 0)} color={G1} size={52} />
      <Blocks x={900} y={260} n={7} left={P3} start={c(0, 0.6)} out={c(1, 0)} />
      <Eq x={900} y={470} tex={'7\\div4\\to3'} start={c(0, 0.75)} out={c(1, 0)} color={P3} size={52} />
      {/* 5n = 4n + n */}
      <Bars x={300} y={170} n={5} start={c(1, 0.25)} out={c(3, 0)} gone={2} goneAt={c(2, 0.05)} />
      <div style={{ position: 'absolute', left: 800, top: 175, width: 12, height: 270, borderRadius: 6, background: ORG, opacity: fade(f, c(1, 0.5), c(2, 0.05)) }} />
      <Eq x={830} y={260} tex={'4n'} start={c(1, 0.5)} out={c(2, 0.05)} size={56} color={ORG} />
      <Eq x={830} y={440} tex={'n'} start={c(1, 0.65)} out={c(3, 0)} size={56} color={G1} />
      <Eq x={1100} y={200} tex={'5n=4n+n'} start={c(1, 0.3)} out={c(3, 0)} size={64} />
      <Card x={1100} y={330} w={700} start={c(2, 0.25)} out={c(3, 0)} size={44} border={BLU}>4 copies = full groups of 4, they fade. The extra copy keeps its remainder.</Card>
      <Chip x={1100} y={560} start={c(2, 0.5)} color={BLU} out={c(3, 0)}>5 keeps it</Chip>
      <Eq x={1100} y={680} tex={'5\\times3=15:\\ 3\\to3'} start={c(2, 0.75)} out={c(3, 0)} size={48} color={P3} />
      {/* 3n = 4n - n */}
      <Bars x={300} y={170} n={4} start={c(3, 0.3)} out={c(4, 0)} gone={1} />
      <Eq x={1000} y={260} tex={'3n=4n-n'} start={c(3, 0.3)} out={c(4, 0)} size={64} />
      <Eq x={1000} y={400} tex={'4n\\ \\text{is full groups of 4}'} start={c(3, 0.55)} out={c(4, 0)} size={44} />
      {/* take 1 away / take 3 away */}
      <Blocks x={300} y={190} n={11} ghost={1} left={P3} leftAt={c(4, 0.3)} start={c(4, 0.1)} out={c(5, 0)} />
      <Eq x={300} y={480} tex={'1\\to3'} start={c(4, 0.3)} out={c(5, 0)} size={64} color={P3} />
      <Blocks x={700} y={190} n={9} ghost={3} left={G1} leftAt={c(4, 0.65)} start={c(4, 0.1)} out={c(5, 0)} />
      <Eq x={700} y={480} tex={'3\\to1'} start={c(4, 0.65)} out={c(5, 0)} size={64} color={G1} />
      <Chip x={1050} y={330} start={c(4, 0.85)} color={ORG} out={c(5, 0)} size={48}>3 flips it: 1 ⇄ 3</Chip>
      {/* 7n, 11n */}
      <Eq x={300} y={170} tex={'3n=4n-n'} start={c(5, 0.1)} out={c(6, 0)} size={60} />
      <Eq x={300} y={270} tex={'7n=8n-n'} start={c(5, 0.15)} out={c(6, 0)} size={60} />
      <Eq x={300} y={370} tex={'11n=12n-n'} start={c(5, 0.2)} out={c(6, 0)} size={60} />
      <Card x={900} y={250} w={800} start={c(5, 0.25)} out={c(6, 0)} size={42} border={ORG}>4n, 8n and 12n are full groups of 4</Card>
      {[['3', ORG, 300], ['7', ORG, 460], ['11', ORG, 620]].map(([t, col, x]) => (
        <Num key={t as string} x={x as number} y={530} t={`${t} ⇄`} color={col as string} start={c(5, 0.45)} out={c(6, 0)} w={130} />
      ))}
      <Num x={820} y={530} t="5" color={BLU} start={c(5, 0.6)} out={c(6, 0)} w={130} />
      <Chip x={1000} y={540} start={c(5, 0.62)} color={BLU} out={c(6, 0)} size={40}>keeps</Chip>
      {/* chain */}
      {chain.map((t, i) => {
        const col = i % 2 === 0 ? G1 : P3;
        return (
          <div key={i}>
            <Num x={330 + i * 270} y={240} t={t} color={col} start={c(6, 0.1 + 0.08 * i)} w={110} size={64} />
            {i < 4 && <div style={{ position: 'absolute', left: 330 + i * 270 + 145, top: 240, fontSize: 64, fontWeight: 900, color: ORG, opacity: fade(f, c(6, 0.15 + 0.08 * i)) }}>→</div>}
            <div style={{ position: 'absolute', left: 330 + i * 270 - 30, top: 340, width: 170, whiteSpace: 'nowrap', textAlign: 'center', fontSize: 44, fontWeight: 800, color: C.muted, opacity: fade(f, c(6, 0.2 + 0.08 * i)) }}>{i}{i === 0 ? ' flips' : ''}</div>
            {i % 2 === 0 && <div style={{ position: 'absolute', left: 330 + i * 270 - 10, top: 228, width: 130, height: 120, borderRadius: 50, border: `6px solid ${G1}`, opacity: ease(f, c(6, 0.5 + 0.06 * i), 8) }} />}
          </div>
        );
      })}
      <Eq x={430} y={470} tex={'1\\xrightarrow{\\times3}3\\xrightarrow{\\times7}21'} start={c(6, 0.65)} size={64} />
      <Chip x={1150} y={480} start={c(6, 0.8)} color={G1} size={40}>leaves 1 → 3 → 1</Chip>
    </>
  );
};

// ----- sol1-count -----
const Case: React.FC<{ x: number; title: string; chips: string[]; ways: string; slots: number[]; litAt: number; start: number; eq: string; eqAt: number; chipAt: number; ex: string }> = ({ x, title, chips, ways, slots, litAt, start, eq, eqAt, chipAt, ex }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Card x={x} y={330} w={720} start={start} size={52} border={P3}>{title}</Card>
      <div style={{ position: 'absolute', left: x + 20, top: 450, display: 'flex', gap: 14, opacity: fade(f, chipAt) }}>
        {chips.map((c) => <div key={c} style={{ background: ORG, color: '#fff', borderRadius: 999, padding: '4px 22px', fontSize: 42, fontWeight: 900 }}>{c}</div>)}
        <div style={{ background: P3, color: '#fff', borderRadius: 999, padding: '4px 22px', fontSize: 42, fontWeight: 900 }}>{ways}</div>
      </div>
      <Slots x={x + 20} y={540} label="3s" vals={['0', '1', '2', '3', '4', '5']} lit={slots} litAt={litAt} start={litAt - 8} size={44} />
      <div style={{ position: 'absolute', left: x + 20, top: 625, fontSize: 40, fontWeight: 800, color: C.muted, opacity: fade(f, litAt) }}>{ex}</div>
      <Eq x={x + 420} y={600} tex={eq} start={eqAt} size={52} color={G1} />
    </>
  );
};

const Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <ChoiceRow x={270} y={120} start={0} size={44} hot={(i) => (i === 1 ? ease(f, c(6, 0.8), 10) : 0)} hotColor={OK} />
      <Chip x={270} y={230} start={c(0, 0.3)} color={ORG} size={42}>even number of flippers (3s + 7 + 11)</Chip>
      <Case x={270} title="Case 1" chips={['7 and 11', 'neither']} ways="2 ways" slots={[0, 2, 4]} litAt={c(2, 0.1)} start={c(1, 0.05)} chipAt={c(1, 0.3)} eq={'2\\times3=6'} eqAt={c(2, 0.6)} ex="even" />
      <Case x={1030} title="Case 2" chips={['7 only', '11 only']} ways="2 ways" slots={[1, 3, 5]} litAt={c(4, 0.1)} start={c(3, 0.05)} chipAt={c(3, 0.3)} eq={'2\\times3=6'} eqAt={c(4, 0.6)} ex="odd + 1 = even" />
      <Eq x={270} y={690} tex={'6+6=12'} start={c(5, 0.05)} size={60} />
      <Slots x={700} y={690} label="5s" vals={['0', '1', '2']} lit={[0, 1, 2]} litAt={c(5, 0.5)} start={c(5, 0.4)} tail="3 choices" size={46} color={BLU} />
      <Eq x={1380} y={685} tex={'12\\times3=?'} start={c(5, 0.7)} out={c(6, 0.58)} size={64} />
      <Eq x={1380} y={685} tex={'12\\times3=36'} start={c(6, 0.6)} size={64} color={OK} />
      <Chime start={Math.max(0, c(6, 0.95))} />
    </>
  );
};

// ----- sol2 -----
const TX = (j: number) => ({ x: 330 + (j % 12) * 44, y: 260 + Math.floor(j / 12) * 44 });
const LX = (j: number) => ({ x: 330 + (j % 6) * 44, y: 260 + Math.floor(j / 6) * 44 });
const RX = (j: number) => ({ x: 760 + (j % 6) * 44, y: 260 + Math.floor(j / 6) * 44 });
const PAIRS: [string, string, string, string][] = [['1', '11', G1, P3], ['3', '33', P3, G1], ['5', '55', G1, P3], ['7', '77', P3, G1]];

const Pair2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const blocksO = 1 - ease(f, c(2, 0.62), 10);
  return (
    <>
      <div style={{ position: 'absolute', left: 330, top: 150, fontSize: 48, fontWeight: 900, color: C.ink, opacity: fade(f, c(1, 0.1), c(6, 0.1)) }}>without 11</div>
      <div style={{ position: 'absolute', left: 760, top: 150, fontSize: 48, fontWeight: 900, color: ORG, opacity: fade(f, c(2, 0.1), c(6, 0.1)) }}>× 11</div>
      <div style={{ opacity: blocksO }}>
        {range(72).map((j) => {
          const a = ease(f, c(1, 0.05 + 0.006 * j), 18);
          const half2 = j >= 36;
          const p0 = TX(j);
          let x = p0.x, y = p0.y, o = fade(f, 2 + (j % 12));
          if (!half2) {
            const l = LX(j);
            x = lerp(p0.x, l.x, a); y = lerp(p0.y, l.y, a);
          } else {
            const k = j - 36;
            const l = LX(k), r = RX(k);
            const b = ease(f, c(2, 0.05 + 0.008 * k), 18);
            o = (1 - ease(f, c(1, 0.05 + 0.006 * (j - 36)), 12)) * fade(f, 2) + ease(f, c(2, 0.0), 1) * b;
            x = lerp(l.x, r.x, b); y = lerp(l.y, r.y, b);
            if (f < c(2, 0)) { x = p0.x; y = p0.y; }
          }
          return <div key={j} style={{ position: 'absolute', left: x, top: y, width: 36, height: 36, borderRadius: 8, background: half2 && f >= c(2, 0) ? ORG : NEU, opacity: Math.min(1, Math.max(0, o)) }} />;
        })}
        <Eq x={330} y={560} tex={'\\underbrace{6}_{\\text{3s}}\\times\\underbrace{3}_{\\text{5s}}\\times\\underbrace{2}_{\\text{7}}=36'} start={c(1, 0.6)} size={56} />
        <Eq x={1100} y={330} tex={'36+36=72'} start={c(2, 0.6)} size={60} />
      </div>
      {PAIRS.map(([a, b, ca, cb], i) => {
        const s0 = c(2, 0.7 + 0.05 * i);
        const col = f >= c(3, 0.1 + 0.15 * i);
        return (
          <div key={a} style={{ opacity: 1 - ease(f, c(6, 0.1), 10) }}>
            <Num x={330} y={230 + i * 115} t={a} color={col ? ca : NEU} start={s0} w={150} size={56} />
            <div style={{ position: 'absolute', left: 520, top: 232 + i * 115, fontSize: 52, fontWeight: 900, color: ORG, opacity: fade(f, s0) }}>→</div>
            <Num x={760} y={230 + i * 115} t={b} color={col ? cb : NEU} start={s0} w={150} size={56} />
          </div>
        );
      })}
      <div style={{ position: 'absolute', left: 316, top: 331, width: 620, height: 100, borderRadius: 26, border: `7px solid ${RED}00`, boxSizing: 'border-box', outline: `7px solid ${ORG}`, opacity: fade(f, c(4, 0.1), c(5, 0)) }} />
      <Eq x={1030} y={305} tex={'3=0\\times4+3'} start={c(4, 0.25)} out={c(5, 0)} size={52} color={P3} />
      <Eq x={1030} y={395} tex={'33=8\\times4+1'} start={c(4, 0.6)} out={c(5, 0)} size={52} color={G1} />
      <Card x={330} y={710} w={1100} start={c(5, 0.1)} out={c(6, 0)} size={48} border={OK}>
        36 pairs × 1 winner = 36 <Tick s={44} />
      </Card>
      <Card x={330} y={260} w={1100} start={c(6, 0.3)} size={52} border={G1}>Flipper in or out → pair up</Card>
      <Card x={330} y={410} w={1100} start={c(6, 0.6)} size={52} border={P3}>No pairs → count cases</Card>
    </>
  );
};

// the pair rows hide when the tips appear
// ----- traps -----
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const seg = (i: number) => (i < 2 ? 0 : i < 3 ? 2 : i < 4 ? 3 : 4);
  const lit = f < c(2, 0) ? 0 : f < c(3, 0) ? 2 : f < c(4, 0) ? 3 : 4;
  void seg;
  return (
    <>
      <ChoiceRow x={270} y={120} start={0} size={44} hot={(i) => (i === lit ? 1 : 0)} hotColor={RED} />
      <Chip x={1530} y={230} start={4} color={OK} size={38}>36 <Tick s={34} color="#fff" /></Chip>
      {/* A */}
      <Eq x={300} y={240} tex={'72\\div4=18'} start={c(0, 0.3)} out={c(2, 0)} size={60} color={RED} />
      {['0', '1', '2', '3'].map((b, i) => (
        <div key={b} style={{ opacity: fade(f, c(0, 0.55 + 0.05 * i), c(2, 0)) }}>
          <div style={{ position: 'absolute', left: 300 + i * 190, top: 400, width: 160, height: 150, borderRadius: 22, border: `6px solid ${i === 1 || i === 3 ? G1 : NEU}`, background: C.card, fontSize: 60, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', color: i === 1 || i === 3 ? C.ink : C.muted, boxSizing: 'border-box' }}>{b}</div>
          {(i === 0 || i === 2) && <div style={{ position: 'absolute', left: 300 + i * 190 + 25, top: 420, opacity: ease(f, c(1, 0.15), 8) }}><Cross s={110} /></div>}
        </div>
      ))}
      <Chip x={1100} y={440} start={c(1, 0.2)} color={RED} out={c(2, 0)} size={44}>even only</Chip>
      <Eq x={300} y={620} tex={'72\\div2=36'} start={c(1, 0.5)} out={c(2, 0)} size={60} />
      {/* C */}
      <Eq x={300} y={240} tex={'6\\times3\\times2\\times2=72'} start={c(2, 0.2)} out={c(3, 0)} size={60} color={RED} />
      {['3', '7', '11', '15'].map((t, i) => (
        <Num key={t} x={300 + i * 180} y={420} t={t} color={P3} start={c(2, 0.45 + 0.08 * i)} out={c(3, 0)} w={130} size={52} />
      ))}
      <Chip x={300} y={540} start={c(2, 0.8)} color={P3} out={c(3, 0)} size={44}>leaves 3 <Cross s={40} color="#fff" /></Chip>
      {/* D */}
      <Eq x={300} y={240} tex={'11\\times6\\times3\\times2\\times2=792'} start={c(3, 0.3)} out={c(4, 0)} size={60} color={RED} />
      <Chip x={300} y={350} start={c(3, 0.5)} color={ORG} out={c(4, 0)} size={40}>11: zero to ten 2s</Chip>
      <Eq x={300} y={470} tex={'792\\div2=396'} start={c(3, 0.8)} out={c(4, 0)} size={60} />
      {/* E */}
      <Eq x={300} y={240} tex={'792-72=720'} start={c(4, 0.2)} out={c(5, 0)} size={60} color={RED} />
      <Chip x={900} y={250} start={c(4, 0.3)} color={ORG} out={c(5, 0)} size={40}>even divisors</Chip>
      <Eq x={300} y={380} tex={'72+720\\div2=432'} start={c(4, 0.7)} out={c(5, 0)} size={60} />
      <Eq x={300} y={240} tex={'720'} start={c(5, 0.1)} size={64} color={RED} />
      <Strike x={285} y={290} w={150} start={c(5, 0.12)} />
      <Chip x={500} y={250} start={c(5, 0.15)} color={RED} size={40}>even ones never work</Chip>
      <div style={{ position: 'absolute', left: 300, top: 600, width: 1300, height: 0, borderTop: `8px dashed ${OK}`, opacity: fade(f, c(5, 0.35)) }} />
      <Chip x={300} y={620} start={c(5, 0.4)} color={OK} size={46}>at most 72</Chip>
      <Num x={900} y={470} t="396" color={RED} start={c(5, 0.6)} w={150} />
      <Num x={1150} y={380} t="432" color={RED} start={c(5, 0.7)} w={150} />
    </>
  );
};

// ----- variant -----
const VText = (
  <>
    How many positive divisors of {T('10!', 56)} leave remainder {T('3', 56)} when divided by {T('4', 56)}?
  </>
);
const PMark: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 18);
  return <span style={{ backgroundImage: `linear-gradient(${C.violetSoft}, ${C.violetSoft})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8 }}>{children}</span>;
};

const Variant: SceneComponent = ({ scene }) => {
  const c = (i: number, t = 0) => at(scene, i, t);
  return (
    <Card x={120} y={200} w={1680} start={4} size={56} border={P3}>
      <PMark on={c(0, 0.7)}>How many positive divisors of {T('10!', 56)}</PMark> <PMark on={c(1, 0.4)}>leave remainder {T('3', 56)} when divided by {T('4', 56)}</PMark>?
    </Card>
  );
};
const Pause2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 120, top: 130, width: 1680, textAlign: 'center', fontSize: 46, fontWeight: 800, ...fadeUp(f, 6) }}>{VText}</div>
      <Countdown scene={scene} seconds={5} x={960} y={610} tick={TICK} />
    </>
  );
};

const VSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const rows: [string, string, string, string][] = [['1', '7', G1, P3], ['3', '21', P3, G1], ['5', '35', G1, P3], ['9', '63', G1, P3]];
  return (
    <>
      <Eq x={300} y={150} tex={'10!=2^8\\times3^4\\times5^2\\times7'} start={c(0, 0.15)} out={c(0, 0.55)} size={60} />
      <Eq x={300} y={150} tex={'10!=\\cancel{2^8}\\times3^4\\times5^2\\times7'} start={c(0, 0.55)} out={c(2, 0)} size={60} />
      <Chip x={1150} y={165} start={c(0, 0.75)} color={RED} out={c(2, 0)} size={40}>remainder 3 is odd</Chip>
      <Eq x={300} y={330} tex={'\\underbrace{5}_{\\text{0 to 4}}\\times\\underbrace{3}_{\\text{0 to 2}}\\times\\underbrace{2}_{\\text{in or out}}=30'} start={c(1, 0.3)} out={c(2, 0)} size={60} />
      <div style={{ position: 'absolute', left: 330, top: 140, fontSize: 46, fontWeight: 900, opacity: fade(f, c(2, 0.1)) }}>without 7</div>
      <div style={{ position: 'absolute', left: 760, top: 140, fontSize: 46, fontWeight: 900, color: ORG, opacity: fade(f, c(2, 0.1)) }}>× 7</div>
      {rows.map(([a, b, ca, cb], i) => {
        const s0 = c(2, 0.2 + 0.1 * i);
        const col = f >= c(3, 0.05 + 0.08 * i);
        return (
          <div key={a}>
            <Num x={330} y={220 + i * 110} t={a} color={col ? ca : NEU} start={s0} w={150} />
            <div style={{ position: 'absolute', left: 520, top: 222 + i * 110, fontSize: 52, fontWeight: 900, color: ORG, opacity: fade(f, s0) }}>→</div>
            <Num x={760} y={220 + i * 110} t={b} color={col ? cb : NEU} start={s0} w={150} />
          </div>
        );
      })}
      <Chip x={1100} y={240} start={c(3, 0.1)} color={P3} size={42}>purple = leaves 3</Chip>
      <Eq x={1100} y={380} tex={'30\\div2=15'} start={c(3, 0.6)} size={64} />
      <Badge x={1500} y={620} value="15" start={c(4, 0.72)} />
      <Chime start={Math.max(0, c(4, 0.9))} />
    </>
  );
};

// ----- recap -----
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const half = (x: number, col: string, label: string) => (
    <div style={{ opacity: fade(f, c(1, 0.2)) }}>
      {range(8).map((i) => <div key={i} style={{ position: 'absolute', left: x + (i % 4) * 66, top: 450 + Math.floor(i / 4) * 66, width: 56, height: 56, borderRadius: 10, background: col }} />)}
      <div style={{ position: 'absolute', left: x - 30, top: 590, width: 330, textAlign: 'center', fontSize: 46, fontWeight: 900, color: col }}>{label}</div>
    </div>
  );
  return (
    <>
      <Num x={560} y={220} t="1" color={G1} start={c(0, 0.1)} size={80} w={140} />
      <Num x={1160} y={220} t="3" color={P3} start={c(0, 0.2)} size={80} w={140} />
      <div style={{ position: 'absolute', left: 710, top: 215, width: 440, textAlign: 'center', fontSize: 80, fontWeight: 900, color: ORG, opacity: fade(f, c(0, 0.3)) }}>⇄</div>
      <div style={{ position: 'absolute', left: 660, top: 330, width: 540, textAlign: 'center', fontSize: 52, fontWeight: 900, color: ORG, opacity: fade(f, c(0, 0.5)) }}>× 3, × 7, × 11</div>
      {half(540, G1, 'leave 1')}
      {half(1100, P3, 'leave 3')}
      <div style={{ position: 'absolute', left: 840, top: 480, width: 240, textAlign: 'center', fontSize: 52, fontWeight: 900, opacity: fade(f, c(1, 0.5)) }}>half and half</div>
      <SignOff start={at(scene, 2, 0.1)} text="Happy solving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-primes': Primes,
  'sol1-flip': Flip,
  'sol1-count': Count,
  sol2: Pair2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-sol': VSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): hook "Keep or Toss?", 12! with four neutral divisor tiles and a "÷ 4" gate. No answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Keep or', <span style={{ color: RED }}>Toss?</span>]}>
    <svg viewBox="0 0 700 620" style={{ width: '100%', height: '100%' }}>
      <text x={350} y={250} textAnchor="middle" dominantBaseline="central" fontFamily="Nunito, sans-serif" fontWeight={900} fontSize={170} fill={C.ink}>12!</text>
      {[[120, 10, '9'], [380, 10, '15'], [120, 370, '21'], [380, 370, '35']].map(([x, y, t]) => (
        <g key={t as string}>
          <rect x={x as number} y={y as number} width={200} height={120} rx={24} fill="#fff" stroke={NEU} strokeWidth={8} />
          <text x={(x as number) + 100} y={(y as number) + 62} textAnchor="middle" dominantBaseline="central" fontFamily="Nunito, sans-serif" fontWeight={900} fontSize={84} fill={C.ink}>{t as string}</text>
        </g>
      ))}
      <rect x={220} y={510} width={260} height={100} rx={50} fill={P3} />
      <text x={350} y={561} textAnchor="middle" dominantBaseline="central" fontFamily="Nunito, sans-serif" fontWeight={900} fontSize={72} fill="#fff">÷ 4</text>
    </svg>
  </ThumbFrame>
);

export type { Scene };
