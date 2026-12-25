import { Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, Explainer, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti, Mark } from '../../lib/ui';

export const SLUG = '2026-12-24-distinct-digits-total-nine';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
const L = (scene: Scene, i: number, t = 0) => at(scene, i, t);
const NEVER = 1e9;
const RED = C.red;
const AMBER = '#f59e0b';
const BLUE = '#3b82f6';
const GREEN = '#21c45d';
const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));
const ZT = '{\\color{#f59e0b}0}';
/** Set in braces, zero amber: st('0,1,2,6'). */
const st = (d: string) => `\\{${d.split(',').map((c) => (c === '0' ? ZT : c)).join(',')}\\}`;

// ------------------------------------------------------------------ bits
const Lbl: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; w?: number; align?: 'left' | 'center'; children: React.ReactNode }> = ({ x, y, start, end, color = C.ink, size = 48, w = 700, align = 'left', children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: align === 'center' ? x - w / 2 : x, top: y, width: w, textAlign: align, fontSize: size, fontWeight: 800, color, opacity: o, transform: `translateY(${(1 - o) * 12}px)`, whiteSpace: 'nowrap', lineHeight: 1.2 }}>{children}</div>;
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; solid?: boolean; children: React.ReactNode }> = ({ x, y, start, end, color, size = 48, solid, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `translateY(${(1 - o) * 14}px)`, whiteSpace: 'nowrap', background: solid ? color : '#fff', color: solid ? '#fff' : color, border: `4px solid ${color}`, borderRadius: 999, padding: '4px 26px', fontSize: size, fontWeight: 900 }}>{children}</div>;
};

const Card: React.FC<{ x: number; y: number; w: number; size?: number; start: number; end?: number; color?: string; children: React.ReactNode }> = ({ x, y, w, size = 52, start, end, color, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 24, padding: '14px 32px', fontSize: size, fontWeight: 800, lineHeight: 1.3, opacity: o, transform: `translateY(${(1 - o) * 16}px)`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...(color ? { border: `5px solid ${color}` } : {}) }}>{children}</div>;
};

const TexRow: React.FC<{ x: number; y: number; tex: string; start: number; end?: number; size?: number; color?: string; glow?: number }> = ({ x, y, tex, start, end, size = 56, color, glow }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const g = glow === undefined ? 0 : Math.sin(Math.min(1, Math.max(0, (f - glow) / 30)) * Math.PI);
  return <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - o) * 14}px) scale(${1 + 0.07 * g})`, transformOrigin: 'left center' }}><Tex tex={tex} size={size} color={color} /></div>;
};

const SetCard: React.FC<{ x: number; y: number; w?: number; tex: string; color: string; start: number; end?: number; size?: number; strike?: number }> = ({ x, y, w = 330, tex, color, start, end, size = 56, strike }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const s = ease(f, strike ?? NEVER, 12);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: 90, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#fff', border: `5px solid ${color}`, borderRadius: 20, opacity: o, transform: `scale(${pop(f, start, fps)})`, whiteSpace: 'nowrap', boxShadow: '0 3px 10px rgba(30,40,80,0.08)' }}>
      <Tex tex={tex} size={size} />
      {s > 0 && <div style={{ position: 'absolute', left: 12, top: 41, width: (w - 24) * s, height: 8, background: RED, borderRadius: 4, transform: 'rotate(-6deg)' }} />}
    </div>
  );
};

const Mk: React.FC<{ x: number; y: number; ok: boolean; start: number; end?: number; size?: number }> = ({ x, y, ok, start, end, size = 72 }) => {
  const f = useCurrentFrame();
  const s = pop(f, start) * (end === undefined ? 1 : 1 - ease(f, end, 8));
  if (s <= 0.01) return null;
  return (
    <svg style={{ position: 'absolute', left: x, top: y, transform: `scale(${s})` }} width={size} height={size} viewBox="0 0 54 54">
      <circle cx={27} cy={27} r={27} fill={ok ? C.green : RED} />
      {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M16 16 L38 38 M38 16 L16 38" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
    </svg>
  );
};

// ------------------------------------------------------------------ tiles & slots
type TileProps = { x: number; y: number; d: string; s?: number; start?: number; end?: number; red?: boolean; fade?: number; glow?: number };
/** Rounded digit tile; zero is always amber, other digits blue. `fade` = frame where it melts into a dashed blank. */
const Tile: React.FC<TileProps> = ({ x, y, d, s = 72, start = -999, end, red, fade, glow }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const e = ease(f, fade ?? NEVER, 14);
  const col = d === '0' ? AMBER : BLUE;
  const g = glow === undefined ? 0 : 0.5 + 0.5 * Math.sin(((f - glow) / 30) * Math.PI * 2);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: s, height: s, opacity: o, transform: `translateY(${(1 - o) * 12}px)` }}>
      {e < 1 && (
        <div style={{ position: 'absolute', inset: 0, boxSizing: 'border-box', borderRadius: s * 0.22, background: col, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: s * 0.72, fontWeight: 900, opacity: 1 - e, border: red ? `6px solid ${RED}` : undefined, boxShadow: red ? `0 0 ${20 + 20 * g}px ${RED}` : '0 4px 10px rgba(30,40,80,0.15)' }}>{d}</div>
      )}
      {e > 0 && <div style={{ position: 'absolute', inset: 0, boxSizing: 'border-box', borderRadius: s * 0.22, border: `5px dashed ${C.muted}`, opacity: e }} />}
    </div>
  );
};

const NumRow: React.FC<{ x: number; y: number; str: string; s?: number; start?: number; end?: number; red?: number[]; fadeFirst?: number; stag?: number; pitch?: number }> = ({ x, y, str, s = 72, start = -999, end, red = [], fadeFirst, stag = 0, pitch }) => (
  <>
    {str.split('').map((d, i) => <Tile key={i} x={x + i * (pitch ?? s + 8)} y={y} d={d} s={s} start={start + i * stag} end={end} red={red.includes(i)} fade={i === 0 ? fadeFirst : undefined} glow={red.includes(i) ? start : undefined} />)}
  </>
);

/** Empty dashed tiles with + between them and an optional `= n` at the end. */
const BlankRow: React.FC<{ x: number; y: number; n: number; s?: number; start: number; end?: number; eq?: string; eqStart?: number }> = ({ x, y, n, s = 130, start, end, eq, eqStart }) => {
  const f = useCurrentFrame();
  const P = s + 90;
  return (
    <>
      {range(n).map((i) => {
        const o = win(f, start + i * 3, end);
        return (
          <div key={i}>
            <div style={{ position: 'absolute', left: x + i * P, top: y, width: s, height: s, boxSizing: 'border-box', borderRadius: s * 0.22, border: `6px dashed ${C.muted}`, opacity: o, transform: `scale(${pop(f, start + i * 3)})` }} />
            {i < n - 1 && <div style={{ position: 'absolute', left: x + i * P + s, width: 90, top: y + s * 0.12, textAlign: 'center', fontSize: s * 0.7, fontWeight: 900, color: C.muted, opacity: o }}>+</div>}
          </div>
        );
      })}
      {eq && <TexRow x={x + n * P - 40} y={y + s * 0.08} tex={eq} size={s * 0.85} start={eqStart ?? start + 10} end={end} />}
    </>
  );
};

const PITCH = (s: number) => s + 28;
const Slots: React.FC<{ x: number; y: number; n: number; s?: number; pw?: number; start?: number; end?: number; badLast?: number }> = ({ x, y, n, s = 72, pw, start = -999, end }) => {
  const P = pw ?? PITCH(s);
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o }}>
      {range(n).map((i) => <div key={i} style={{ position: 'absolute', left: i * P, top: 0, width: P - 8, height: s + 8, boxSizing: 'border-box', borderBottom: '8px solid #8791a6', borderRadius: 6 }} />)}
    </div>
  );
};
const slotX = (x: number, i: number, s = 72, pw = PITCH(s)) => x + i * pw + (pw - 8 - s) / 2;
const slotC = (x: number, i: number, pw: number) => x + i * pw + (pw - 8) / 2;

/** A zero tile that tries slot 1: home -> slot -> red cross -> bounces back home. */
const ZeroTry: React.FC<{ home: [number, number]; slot: [number, number]; start: number; s?: number }> = ({ home, slot, start, s = 72 }) => {
  const f = useCurrentFrame();
  const a = ease(f, start, 14);
  const b = ease(f, start + 34, 16);
  const x = home[0] + (slot[0] - home[0]) * (a - b);
  const arc = Math.sin(b * Math.PI) * 90;
  const y = home[1] + (slot[1] - home[1]) * (a - b) - arc;
  const cross = ease(f, start + 12, 6) * (1 - ease(f, start + 40, 10));
  return (
    <>
      <div style={{ position: 'absolute', left: x, top: y, width: s, height: s, transform: `rotate(${b * 360}deg)`, opacity: ease(f, start - 10, 8) }}>
        <div style={{ position: 'absolute', inset: 0, borderRadius: s * 0.22, background: AMBER, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: s * 0.72, fontWeight: 900, boxShadow: '0 4px 10px rgba(30,40,80,0.15)' }}>0</div>
      </div>
      {cross > 0 && (
        <svg style={{ position: 'absolute', left: slot[0] - 4, top: slot[1] - 6, opacity: cross, transform: `scale(${0.6 + 0.4 * cross})` }} width={s + 8} height={s + 8} viewBox="0 0 80 80">
          <path d="M8 8 L72 72 M72 8 L8 72" stroke={RED} strokeWidth={12} strokeLinecap="round" />
        </svg>
      )}
    </>
  );
};

/** Tiles 0,1,2,6 in four slots; the 0 slides through slot 0..3, the others close up around it. */
const SlideZero: React.FC<{ x: number; y: number; pw: number; s: number; start: number; end: number; gone?: number }> = ({ x, y, pw, s, start, end, gone }) => {
  const f = useCurrentFrame();
  const o = win(f, start, gone);
  if (o <= 0) return null;
  const k = Math.min(3, Math.max(0, ((f - start) / (end - start)) * 3));
  const p = Math.min(2, Math.floor(k));
  const fr = k - p;
  const e = Math.min(1, Math.max(0, (fr - 0.35) / 0.55));
  const em = e * e * (3 - 2 * e);
  const pos = (d: string, q: number) => { if (d === '0') return q; const j = ['1', '2', '6'].indexOf(d); return j < q ? j : j + 1; };
  return (
    <>
      {['1', '2', '6', '0'].map((d) => {
        const sl = pos(d, p) + (pos(d, p + 1) - pos(d, p)) * em;
        return <Tile key={d} d={d} s={s} x={slotX(x, 0, s, pw) + sl * pw} y={y} start={start} end={gone} />;
      })}
    </>
  );
};

// ------------------------------------------------------------------ question card + choices
const Q = (hl: number[]) => (
  <>
    How many four-digit numbers have <Mark on={hl[0] ?? NEVER}>four different digits</Mark> that <Mark on={hl[1] ?? NEVER}>add up to 9</Mark>?
  </>
);
const QCard: React.FC<{ x: number; y: number; w: number; size: number; hl?: number[]; five?: boolean }> = ({ x, y, w, size, hl = [], five }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 36px', fontSize: size, fontWeight: 700, lineHeight: 1.4, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
    {five ? <>How many five-digit numbers have five different digits that <span style={{ color: AMBER, fontWeight: 900 }}>add up to 12</span>?</> : Q(hl)}
  </div>
);
const CHOICES = [18, 24, 36, 54, 72];
const Pills: React.FC<{ x: number; y: number; start?: (i: number) => number; size?: number; green?: number; greenT?: number }> = ({ x, y, start, size = 52, green, greenT = NEVER }) => {
  const f = useCurrentFrame();
  const g = ease(f, greenT, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22 }}>
      {CHOICES.map((c, i) => {
        const on = green === i && g > 0;
        return (
          <div key={i} style={{ ...(start ? fadeUp(f, start(i), 10) : {}), background: on ? C.green : C.card, color: on ? '#fff' : C.ink, borderRadius: 18, padding: '10px 24px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.07)', transform: on ? `scale(${1 + 0.1 * Math.sin(g * Math.PI)})` : undefined }}>
            <span style={{ color: on ? '#fff' : C.muted, fontSize: size * 0.72, marginRight: 10 }}>{'ABCDE'[i]}</span>{c}
          </div>
        );
      })}
    </div>
  );
};

// ================================================================== intro
const Intro: SceneComponent = ({ scene }) => (
  <BlankRow x={150} y={330} n={4} s={150} start={-30} eq={'=9'} eqStart={L(scene, 0, 0.45)} />
);

// ================================================================== question
const Question: SceneComponent = ({ scene }) => (
  <>
    <QCard x={110} y={110} w={1700} size={62} hl={[L(scene, 1, 0.45), L(scene, 1, 0.8)]} />
    <Pills x={110} y={560} start={(i) => L(scene, 2, 0.12 + i * 0.16)} size={60} />
  </>
);

// ================================================================== asked
const Asked: SceneComponent = ({ scene }) => (
  <>
    <NumRow x={110} y={130} str="2241" s={96} start={L(scene, 0, 0.1)} stag={4} red={[0, 1]} />
    <TexRow x={620} y={150} tex={'2+2+4+1=9'} size={64} start={L(scene, 0, 0.4)} />
    <Mk x={1260} y={140} ok={false} start={L(scene, 0, 0.6)} />
    <Lbl x={1360} y={155} start={L(scene, 0, 0.6)} color={RED} size={52}>the 2 repeats</Lbl>
    <Slots x={110} y={470} n={4} s={96} pw={200} start={L(scene, 1, 0.1)} />
    <ZeroTry home={[1000, 440]} slot={[slotX(110, 0, 96, 200), 464]} start={L(scene, 1, 0.2)} s={96} />
    <Lbl x={1200} y={480} start={L(scene, 1, 0.45)} color={RED} size={52}>0 can't lead</Lbl>
  </>
);

const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={110} y={110} w={1180} size={46} />
    <Pills x={110} y={520} size={46} />
    <Countdown scene={scene} seconds={5} x={1570} y={560} tick={TICK} />
  </>
);

// ================================================================== Solution 1: sets
const SETS: [string, string, string][] = [['0,1,2,6', 'biggest 6: the others add to 3', '6'], ['0,1,3,5', 'biggest 5: the others add to 4', '5'], ['0,2,3,4', 'biggest 4: the others add to 5', '4']];
const Sets: SceneComponent = ({ scene }) => {
  const e3 = L(scene, 3, 0), e5 = L(scene, 5, 0);
  const f = useCurrentFrame();
  const br = ease(f, L(scene, 8, 0.7), 10);
  return (
    <>
      <Chip x={110} y={125} start={L(scene, 0, 0.3)} color={C.violet} solid size={48}>1. sets</Chip>
      <Chip x={380} y={125} start={L(scene, 0, 0.5)} color={C.violet} size={48}>2. orders</Chip>
      {/* :1-:2 no zero */}
      <NumRow x={110} y={230} str="1234" s={84} start={L(scene, 1, 0.55)} stag={5} end={e3} />
      <TexRow x={560} y={230} tex={'1+2+3+4=10>9'} size={72} start={L(scene, 2, 0.15)} end={e3} color={RED} />
      <Tile x={1500} y={225} d="0" s={96} start={L(scene, 2, 0.6)} end={e3} />
      <Lbl x={1620} y={240} start={L(scene, 2, 0.65)} end={e3} color={AMBER} size={52} w={260}>needed</Lbl>
      {/* :3 the 0 plus three blanks */}
      <Tile x={110} y={230} d="0" s={84} start={e3 + 4} />
      {range(3).map((i) => <div key={i} style={{ position: 'absolute', left: 218 + i * 104, top: 230, width: 84, height: 84, boxSizing: 'border-box', borderRadius: 18, border: `5px dashed ${C.muted}`, opacity: win(f, e3 + 8 + i * 4) }} />)}
      <Lbl x={560} y={245} start={L(scene, 3, 0.45)} color={C.ink} size={56}>sum 9</Lbl>
      {/* :4 biggest 7 */}
      <Tile x={110} y={400} d="7" s={84} start={L(scene, 4, 0.1)} end={e5} />
      <TexRow x={230} y={405} tex={'9-7=2'} size={64} start={L(scene, 4, 0.3)} end={e5} />
      <TexRow x={700} y={405} tex={'1+2=3>2'} size={64} start={L(scene, 4, 0.7)} end={e5} color={RED} />
      <Mk x={1200} y={395} ok={false} start={L(scene, 4, 0.8)} end={e5} size={72} />
      {/* :5-:7 the sets */}
      {SETS.map(([t, lab], i) => (
        <span key={t}>
          <SetCard x={110} y={380 + i * 120} w={520} tex={st(t)} color={GREEN} start={L(scene, 5 + i, 0.45)} />
          <Lbl x={680} y={396 + i * 120} start={L(scene, 5 + i, 0.1)} size={48} color={C.muted} w={800}>{lab}</Lbl>
        </span>
      ))}
      {/* :8 ghost + bracket */}
      <TexRow x={110} y={735} tex={'3+2+1=6<9'} size={64} start={L(scene, 8, 0.25)} color="#a0a6b5" />
      {br > 0 && <div style={{ position: 'absolute', left: 1460, top: 380, width: 16, height: 336 * br, background: GREEN, borderRadius: 8 }} />}
      <Lbl x={1510} y={512} start={L(scene, 8, 0.7)} color={GREEN} size={72} w={330}>3 sets</Lbl>
    </>
  );
};

// ================================================================== orders
const SOLID = ['0,1,2,6', '0,1,3,5', '0,2,3,4'];
const Orders: SceneComponent = ({ scene }) => {
  const e5 = L(scene, 5, 0);
  const PW = 190;
  return (
    <>
      <NumRow x={110} y={135} str="0126" s={84} start={L(scene, 0, 0.5)} stag={5} />
      <Slots x={110} y={290} n={4} s={84} pw={PW} start={L(scene, 1, 0.1)} />
      <Lbl x={slotC(110, 0, PW)} y={395} start={L(scene, 1, 0.3)} size={64} color={GREEN} w={PW} align="center">3</Lbl>
      <Lbl x={slotC(110, 1, PW)} y={395} start={L(scene, 1, 0.75)} size={64} color={GREEN} w={PW} align="center">3</Lbl>
      <Lbl x={slotC(110, 2, PW)} y={395} start={L(scene, 2, 0.15)} size={64} color={GREEN} w={PW} align="center">2</Lbl>
      <Lbl x={slotC(110, 3, PW)} y={395} start={L(scene, 2, 0.35)} size={64} color={GREEN} w={PW} align="center">1</Lbl>
      <TexRow x={110} y={490} tex={'3\\times 3\\times 2\\times 1=18'} size={80} start={L(scene, 2, 0.6)} />
      {SOLID.map((t, i) => (
        <span key={t}>
          <SetCard x={110 + i * 580} y={640} w={330} tex={st(t)} color={GREEN} start={L(scene, 3, 0.35 + i * 0.17)} end={e5} size={52} />
          <Lbl x={110 + i * 580 + 355} y={655} start={L(scene, 3, 0.5 + i * 0.17)} end={e5} color={GREEN} size={64} w={160}>18</Lbl>
        </span>
      ))}
      <TexRow x={1000} y={490} tex={'3\\times 18=?'} size={80} start={L(scene, 4, 0.3)} end={e5} />
      <TexRow x={1000} y={490} tex={'3\\times 18=54'} size={80} start={e5 + 6} color={GREEN} glow={e5 + 6} />
      <Pills x={110} y={700} size={56} green={3} greenT={L(scene, 5, 0.1)} start={() => L(scene, 5, 0)} />
      <Sequence from={L(scene, 5, 0.85)} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
      <Confetti x={1650} y={330} start={L(scene, 5, 0.85)} seed={7} />
    </>
  );
};

// ================================================================== Solution 2
const Sol2: SceneComponent = ({ scene }) => {
  const PW = 190;
  const e3 = L(scene, 3, 0);
  return (
    <>
      <Slots x={110} y={150} n={4} s={84} pw={PW} start={L(scene, 0, 0.3)} />
      <SlideZero x={110} y={150} pw={PW} s={84} start={L(scene, 0, 0.45)} end={L(scene, 0, 0.45) + 110} />
      <TexRow x={110} y={300} tex={'4\\times 3\\times 2\\times 1=24'} size={72} start={L(scene, 1, 0.1)} />
      <TexRow x={110} y={405} tex={'3\\times 24=72'} size={72} start={L(scene, 1, 0.7)} />
      <NumRow x={110} y={530} str="0126" s={84} start={L(scene, 2, 0.35)} fadeFirst={L(scene, 2, 0.6)} end={e3} />
      <TexRow x={560} y={530} tex={'=126'} size={72} start={L(scene, 2, 0.85)} end={e3} />
      <Tile x={110} y={530} d="0" s={84} start={e3 + 4} />
      {range(3).map((i) => <Slots key={i} x={110 + 104 + i * 104} y={530} n={1} s={76} pw={104} start={e3 + 8} />)}
      <TexRow x={640} y={525} tex={'3\\times 2\\times 1=6'} size={64} start={L(scene, 3, 0.3)} />
      <TexRow x={1180} y={525} tex={'3\\times 6=18'} size={64} start={L(scene, 3, 0.75)} color={RED} />
      <TexRow x={1000} y={300} tex={'72-18=54'} size={96} start={L(scene, 4, 0.2)} color={GREEN} glow={L(scene, 4, 0.2)} />
      <Card x={110} y={690} w={1700} size={56} start={L(scene, 5, 0.45)} color={AMBER}>One digit banned from the front? Count all, then <span style={{ color: RED }}>remove</span>.</Card>
    </>
  );
};

// ================================================================== traps
const NumRowInline: React.FC = () => (
  <>
    {['0', '1', '2', '6'].map((d, i) => (
      <div key={i} style={{ position: 'absolute', left: i * 84, top: 4, width: 72, height: 72, borderRadius: 16, background: d === '0' ? AMBER : BLUE, color: '#fff', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', border: d === '0' ? `6px solid ${RED}` : undefined, boxSizing: 'border-box' }}>{d}</div>
    ))}
  </>
);
const TrapCard: React.FC<{ y: number; start: number; k: string; v: string; tex: string; tiles?: boolean }> = ({ y, start, k, v, tex, tiles }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: 110, top: y, width: 1700, height: 124, boxSizing: 'border-box', background: '#fff', border: `5px solid ${RED}`, borderRadius: 24, opacity: o, transform: `translateY(${(1 - o) * 16}px)`, display: 'flex', alignItems: 'center', padding: '0 30px', gap: 28, whiteSpace: 'nowrap' }}>
      <span style={{ fontSize: 52, fontWeight: 900, color: RED, width: 190 }}>{k} {v}</span>
      {tiles && <span style={{ position: 'relative', width: 340, height: 80, display: 'inline-block', flexShrink: 0 }}><NumRowInline /></span>}
      <Tex tex={tex} size={50} />
    </div>
  );
};
const Traps: SceneComponent = ({ scene }) => (
  <>
    <TrapCard y={135} start={L(scene, 0, 0.1)} k="E" v="72" tiles tex={'3\\times 24=72\\ \\text{(0 may lead)}'} />
    <TrapCard y={275} start={L(scene, 1, 0.1)} k="A" v="18" tex={'1\\text{ set}\\times 18=18'} />
    <TrapCard y={415} start={L(scene, 2, 0.1)} k="C" v="36" tex={'2\\text{ sets}\\times 18=36'} />
    <TrapCard y={555} start={L(scene, 3, 0.1)} k="B" v="24" tiles tex={'1\\text{ set},\\ 0\\text{ may lead}=24'} />
  </>
);

// ================================================================== variant
const Variant: SceneComponent = ({ scene }) => (
  <>
    <QCard x={110} y={110} w={1700} size={62} five />
    <BlankRow x={130} y={420} n={5} s={110} start={L(scene, 0, 0.55)} eq={'=12'} />
  </>
);
const Try2: SceneComponent = ({ scene }) => (
  <>
    <QCard x={110} y={110} w={1180} size={46} five />
    <Countdown scene={scene} seconds={5} x={1570} y={560} tick={TICK} />
  </>
);
const VariantAnswer: SceneComponent = ({ scene }) => {
  const e2 = L(scene, 2, 0);
  const PW = 190;
  return (
    <>
      <TexRow x={620} y={135} tex={'1+2+3+4+5=15>12'} size={64} start={L(scene, 0, 0.45)} end={e2} color={RED} />
      <Tile x={1640} y={130} d="0" s={80} start={L(scene, 0, 0.8)} end={e2} />
      <Lbl x={1745} y={140} start={L(scene, 0, 0.85)} end={e2} color={AMBER} size={52} w={160}>0 is in</Lbl>
      <TexRow x={520} y={265} tex={'1+2+3+4=10'} size={64} start={L(scene, 1, 0.5)} end={e2} />
      <Chip x={1190} y={265} start={L(scene, 1, 0.7)} end={e2} color={GREEN} solid size={52}>2 more</Chip>
      <SetCard x={110} y={130} w={640} tex={st('0,1,2,3,6')} color={GREEN} start={L(scene, 2, 0.35)} size={52} />
      <SetCard x={110} y={245} w={640} tex={st('0,1,2,4,5')} color={GREEN} start={L(scene, 2, 0.8)} size={52} />
      <Lbl x={800} y={150} start={L(scene, 2, 0.35)} size={48} color={C.muted} w={700}>raise the 4 by 2</Lbl>
      <Lbl x={800} y={265} start={L(scene, 2, 0.8)} size={48} color={C.muted} w={700}>raise the 3 and the 4 by 1</Lbl>
      <TexRow x={110} y={385} tex={'\\text{raise the }1\\text{ or }2:\\ +3\\text{ or more}>2'} size={56} start={L(scene, 3, 0.35)} color={RED} />
      <Mk x={1260} y={375} ok={false} start={L(scene, 3, 0.7)} size={72} />
      <Slots x={110} y={520} n={5} s={84} pw={PW} start={L(scene, 4, 0.1)} />
      {['4', '4', '3', '2', '1'].map((t, i) => <Lbl key={i} x={slotC(110, i, PW)} y={630} start={L(scene, 4, 0.25 + i * 0.12)} size={56} color={GREEN} w={PW} align="center">{t}</Lbl>)}
      <TexRow x={1090} y={535} tex={'4\\times 4\\times 3\\times 2\\times 1=96'} size={64} start={L(scene, 4, 0.75)} color={GREEN} />
      <TexRow x={110} y={720} tex={'2\\times 96=?'} size={80} start={L(scene, 5, 0.3)} end={L(scene, 6, 0)} />
      <TexRow x={110} y={720} tex={'2\\times 96=192'} size={80} start={L(scene, 6, 0.05)} color={GREEN} glow={L(scene, 6, 0.05)} />
      <Sequence from={L(scene, 6, 0.8)} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
      <Confetti x={1300} y={760} start={L(scene, 6, 0.8)} seed={5} />
    </>
  );
};

// ================================================================== recap
const Recap: SceneComponent = ({ scene }) => {
  const steps = ['1  Find the sets', '2  Count the orders', "3  No 0 in front"];
  return (
    <>
      {steps.map((s, i) => <Card key={i} x={110 + i * 590} y={170} w={560} size={52} start={L(scene, 0, 0.3 + i * 0.22)} color={i === 2 ? RED : GREEN}>{s}</Card>)}
      {SOLID.map((t, i) => <SetCard key={t} x={110 + i * 580} y={470} w={520} tex={st(t)} color={GREEN} start={L(scene, 1, 0.2 + i * 0.2)} size={52} />)}
      <SignOff start={at(scene, 2, 0.1)} text="Thanks for counting with me!" />
    </>
  );
};

// ================================================================== wiring
const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  sets: Sets,
  orders: Orders,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

/** Thumb: four empty tiles with + signs and = 9. No answer. */
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Sneaky', 'Little', <span key="c" style={{ color: RED }}>Total?</span>]}>
    <svg width={620} height={580} viewBox="0 0 620 580">
      {[0, 1, 2, 3].map((i) => (
        <g key={i}>
          <rect x={10 + i * 150} y={190} width={110} height={110} rx={26} fill="#fff" stroke={BLUE} strokeWidth={8} />
          <text x={65 + i * 150} y={270} textAnchor="middle" fontSize={84} fontWeight={900} fill={BLUE}>?</text>
          {i < 3 && <text x={140 + i * 150} y={262} textAnchor="middle" fontSize={44} fontWeight={900} fill={C.muted}>+</text>}
        </g>
      ))}
      <text x={310} y={440} textAnchor="middle" fontSize={140} fontWeight={900} fill={C.ink}>= 9</text>
    </svg>
  </ThumbFrame>
);
