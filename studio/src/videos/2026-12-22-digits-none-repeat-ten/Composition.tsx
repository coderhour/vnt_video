import { Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, Explainer, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti, Mark } from '../../lib/ui';

export const SLUG = '2026-12-22-digits-none-repeat-ten';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
const L = (scene: Scene, i: number, t = 0) => at(scene, i, t);
const NEVER = 1e9;
const RED = C.red;
const ZERO = '#7b61ff';
const GREEN = '#0cc281';
const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));
const ZT = '{\\color{#7b61ff}0}';
/** Set in curly braces, zeros purple: st('0,1,9'). */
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

/** Set card: KaTeX set in a bordered box, `w` wide. */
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

const Mk: React.FC<{ x: number; y: number; ok: boolean; start: number; size?: number }> = ({ x, y, ok, start, size = 72 }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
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
/** Rounded digit tile; zero is always purple. `fade` = frame where it melts into a dashed blank. */
const Tile: React.FC<TileProps> = ({ x, y, d, s = 72, start = -999, end, red, fade, glow }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const e = ease(f, fade ?? NEVER, 14);
  const col = d === '0' ? ZERO : GREEN;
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

const PITCH = (s: number) => s + 28;
/** Row of tiles for a digit string; slot k sits at x + k * PITCH. */
const NumRow: React.FC<{ x: number; y: number; str: string; s?: number; start?: number; end?: number; red?: number[]; fadeFirst?: number; stag?: number; gap?: number; pitch?: number }> = ({ x, y, str, s = 72, start = -999, end, red = [], fadeFirst, stag = 0, gap = 8, pitch }) => (
  <>
    {str.split('').map((d, i) => <Tile key={i} x={x + i * (pitch ?? s + gap)} y={y} d={d} s={s} start={start + i * stag} end={end} red={red.includes(i)} fade={i === 0 ? fadeFirst : undefined} glow={red.includes(i) ? start : undefined} />)}
  </>
);

const Slots: React.FC<{ x: number; y: number; n: number; s?: number; pw?: number; start?: number; end?: number; badLast?: number }> = ({ x, y, n, s = 72, pw, start = -999, end, badLast }) => {
  const P = pw ?? PITCH(s);
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const bad = ease(f, badLast ?? NEVER, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o }}>
      {range(n).map((i) => {
        const last = i === n - 1 && bad > 0;
        return <div key={i} style={{ position: 'absolute', left: i * P, top: 0, width: P - 8, height: s + 8, boxSizing: 'border-box', borderBottom: `8px solid ${last ? RED : '#8791a6'}`, background: last ? 'rgba(239,67,67,0.12)' : 'transparent', borderRadius: 6 }} />;
      })}
    </div>
  );
};
const slotX = (x: number, i: number, s = 72, pw = PITCH(s)) => x + i * pw + (pw - 8 - s) / 2;
const slotC = (x: number, i: number, pw: number) => x + i * pw + (pw - 8) / 2;

/** A zero tile that tries slot 1: home -> slot -> red cross -> bounces back home. */
const ZeroTry: React.FC<{ home: [number, number]; slot: [number, number]; start: number; s?: number }> = ({ home, slot, start, s = 72 }) => {
  const f = useCurrentFrame();
  const u = f - start;
  const a = ease(f, start, 14);
  const b = ease(f, start + 34, 16);
  const x = home[0] + (slot[0] - home[0]) * (a - b);
  const arc = Math.sin(b * Math.PI) * 90;
  const y = home[1] + (slot[1] - home[1]) * (a - b) - arc;
  const cross = ease(f, start + 12, 6) * (1 - ease(f, start + 40, 10));
  const rot = b * 360;
  return (
    <>
      <div style={{ position: 'absolute', left: x, top: y, width: s, height: s, transform: `rotate(${rot}deg)`, opacity: u < 0 ? 0 : 1 }}>
        <div style={{ position: 'absolute', inset: 0, borderRadius: s * 0.22, background: ZERO, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: s * 0.72, fontWeight: 900, boxShadow: '0 4px 10px rgba(30,40,80,0.15)' }}>0</div>
      </div>
      {cross > 0 && (
        <svg style={{ position: 'absolute', left: slot[0] - 4, top: slot[1] - 6, opacity: cross, transform: `scale(${0.6 + 0.4 * cross})` }} width={s + 8} height={s + 8} viewBox="0 0 80 80">
          <path d="M8 8 L72 72 M72 8 L8 72" stroke={RED} strokeWidth={12} strokeLinecap="round" />
        </svg>
      )}
    </>
  );
};

// ------------------------------------------------------------------ Solution 1 table (stays through the whole solution)
const VALS = ['0', '8', '40', '96'];
const Table: React.FC<{ hdr: number; t: number[]; grey?: number; hot?: number }> = ({ hdr, t, grey, hot }) => {
  const f = useCurrentFrame();
  const h = ease(f, hdr, 10);
  const gr = ease(f, grey ?? NEVER, 10);
  if (h <= 0) return null;
  return (
    <>
      {range(4).map((i) => {
        const v = ease(f, t[i], 10);
        const isGrey = i === 0 && gr > 0;
        const lit = hot === i;
        return (
          <div key={i} style={{ position: 'absolute', left: 100 + i * 435, top: 100, width: 415, height: 130, boxSizing: 'border-box', background: lit ? 'rgba(12,194,129,0.12)' : C.card, border: `5px solid ${lit ? GREEN : C.line}`, borderRadius: 22, opacity: h, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 28px', whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ fontSize: 48, fontWeight: 800, color: C.ink }}>{i + 1} digit{i ? 's' : ''}</span>
            <span style={{ fontSize: 80, fontWeight: 900, color: isGrey ? '#c3c8d4' : C.ink, opacity: v, transform: `scale(${0.7 + 0.3 * pop(f, t[i])})` }}>{VALS[i]}</span>
          </div>
        );
      })}
    </>
  );
};

// ------------------------------------------------------------------ question card
const Q = (hl: number[]) => (
  <>
    How many positive integers <Mark on={hl[0] ?? NEVER}>less than 10,000</Mark> have <Mark on={hl[1] ?? NEVER}>all digits different</Mark>, and digits that <Mark on={hl[2] ?? NEVER}>add up to 10</Mark>?
  </>
);
const QCard: React.FC<{ x: number; y: number; w: number; size: number; hl?: number[]; nine?: boolean }> = ({ x, y, w, size, hl = [], nine }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 36px', fontSize: size, fontWeight: 700, lineHeight: 1.4, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
    {nine ? <>How many positive integers less than 10,000 have all digits different, and digits that <span style={{ color: ZERO, fontWeight: 900 }}>add up to 9</span>?</> : Q(hl)}
  </div>
);
const CHOICES = [96, 120, 136, 144, 168];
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
const Ticket: React.FC<{ x: number; y: number; n: string; start: number }> = ({ x, y, n, start }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 500, height: 210, boxSizing: 'border-box', background: '#fff7d6', border: '5px dashed #f2c94c', borderRadius: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 120, fontWeight: 900, letterSpacing: 4, transform: `rotate(${x < 600 ? -3 : x > 1200 ? 3 : 0}deg) scale(${pop(f, start)})`, boxShadow: '0 8px 20px rgba(30,40,80,0.12)' }}>
      <span style={{ position: 'absolute', left: 22, top: 10, fontSize: 36, color: C.muted }}>RAFFLE</span>{n}
    </div>
  );
};
const Intro: SceneComponent = ({ scene }) => (
  <>
    <Ticket x={110} y={130} n="208" start={0} />
    <Ticket x={710} y={150} n="505" start={4} />
    <Ticket x={1290} y={130} n="1027" start={8} />
    <TexRow x={640} y={420} tex={'1 \\text{ to } 9{,}999'} size={120} start={0} />
    <Chip x={140} y={650} start={L(scene, 1, 0.15)} color={C.violet} solid size={56}>all digits different</Chip>
    <Chip x={880} y={650} start={L(scene, 1, 0.55)} color={GREEN} solid size={56}>digits add to 10</Chip>
  </>
);

// ================================================================== question
const Question: SceneComponent = ({ scene }) => (
  <>
    <QCard x={110} y={110} w={1700} size={62} hl={[L(scene, 0, 0.7), L(scene, 1, 0.1), L(scene, 1, 0.55)]} />
    <Pills x={110} y={560} start={(i) => (i < 3 ? L(scene, 2, 0.15 + i * 0.28) : L(scene, 3, 0.1 + (i - 3) * 0.4))} size={60} />
  </>
);

// ================================================================== asked
const Asked: SceneComponent = ({ scene }) => {
  const rows = ['1 digit', '2 digits', '3 digits', '4 digits'];
  return (
    <>
      {rows.map((r, i) => (
        <Lbl key={i} x={110} y={130 + i * 140} start={L(scene, 0, 0.1 + i * 0.18)} color={C.muted} size={48}>{r}</Lbl>
      ))}
      {rows.map((_, i) => <Slots key={i} x={450} y={125 + i * 140} n={i + 1} start={L(scene, 0, 0.1 + i * 0.18)} />)}
      <NumRow x={1000} y={130} str="208" s={84} start={L(scene, 1, 0.1)} stag={4} />
      <TexRow x={1000} y={240} tex={'2+0+8=10'} size={56} start={L(scene, 1, 0.3)} />
      <Mk x={1300} y={140} ok start={L(scene, 1, 0.3)} />
      <NumRow x={1000} y={420} str="505" s={84} start={L(scene, 1, 0.5)} stag={4} red={[0, 2]} />
      <Lbl x={1000} y={540} start={L(scene, 1, 0.75)} color={RED} size={52}>the 5 repeats</Lbl>
      <Mk x={1300} y={430} ok={false} start={L(scene, 1, 0.75)} />
      <Card x={1000} y={680} w={760} size={56} start={L(scene, 2, 0.35)} color={GREEN}>sum of the digits <span style={{ color: GREEN, fontWeight: 900 }}>= 10</span></Card>
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={110} y={110} w={1180} size={46} hl={[-999, -999, -999]} />
    <Pills x={110} y={520} size={46} />
    <Countdown scene={scene} seconds={5} x={1570} y={560} tick={TICK} />
  </>
);

// ================================================================== Solution 1
const Plan: SceneComponent = ({ scene }) => (
  <>
    <Table hdr={L(scene, 0, 0.35)} t={[L(scene, 1, 0.8), NEVER, NEVER, NEVER]} />
    <Tile x={150} y={330} d="9" s={120} start={L(scene, 1, 0.1)} />
    <TexRow x={320} y={340} tex={'9 < 10'} size={96} start={L(scene, 1, 0.4)} color={RED} />
    <Lbl x={150} y={500} start={L(scene, 1, 0.5)} size={52} color={C.muted}>the biggest digit is 9</Lbl>
  </>
);

const PAIRS = ['1,9', '2,8', '3,7', '4,6'];
const Two: SceneComponent = ({ scene }) => (
  <>
    <Table hdr={-999} t={[-999, L(scene, 2, 0.88), NEVER, NEVER]} />
    {PAIRS.map((p, i) => <SetCard key={p} x={110 + i * 430} y={290} w={400} tex={st(p)} color={GREEN} start={L(scene, 0, 0.35 + i * 0.16)} />)}
    <SetCard x={110} y={430} w={400} tex={'\\{5,5\\}'} color={RED} start={L(scene, 1, 0.1)} strike={L(scene, 1, 0.5)} />
    <Lbl x={540} y={445} start={L(scene, 1, 0.5)} color={RED} size={52}>repeats: out</Lbl>
    <NumRow x={110} y={600} str="19" s={84} start={L(scene, 2, 0.3)} />
    <NumRow x={380} y={600} str="91" s={84} start={L(scene, 2, 0.45)} />
    <TexRow x={700} y={595} tex={'4\\times 2=8'} size={84} start={L(scene, 2, 0.65)} />
  </>
);

const Three: SceneComponent = ({ scene }) => {
  const trip = ['1,2,7', '1,3,6', '1,4,5', '2,3,5'];
  const ts = [0.12, 0.35, 0.57, 0.8];
  const PW = 220;
  return (
    <>
      <Table hdr={-999} t={[-999, -999, NEVER, NEVER]} />
      <Chip x={110} y={265} start={L(scene, 0, 0.4)} color={GREEN} solid size={52}>no zero</Chip>
      {trip.map((p, i) => (
        <span key={p}>
          <SetCard x={110 + i * 430} y={375} w={400} tex={st(p)} color={GREEN} start={L(scene, 1, ts[i])} />
          <Lbl x={110 + i * 430 + 200} y={470} start={L(scene, 1, ts[i] + 0.08)} color={C.muted} size={48} w={400} align="center">sum = 10</Lbl>
        </span>
      ))}
      <Slots x={110} y={620} n={3} s={84} pw={PW} start={L(scene, 2, 0.1)} />
      {['3 choices', '2 choices', '1 choice'].map((t, i) => <Lbl key={i} x={slotC(110, i, PW)} y={725} start={L(scene, 2, 0.25 + i * 0.17)} size={44} color={GREEN} w={PW} align="center">{t}</Lbl>)}
      <TexRow x={840} y={620} tex={'3\\times 2\\times 1=6'} size={80} start={L(scene, 2, 0.75)} />
      <TexRow x={840} y={740} tex={'4\\times 6=24'} size={80} start={L(scene, 3, 0.45)} color={GREEN} />
    </>
  );
};

const Zero: SceneComponent = ({ scene }) => {
  const PW = 220;
  const hy = 450, sy = 600;
  const tx = (i: number) => slotX(110, i, 84, PW);
  return (
    <>
      <Table hdr={-999} t={[-999, -999, L(scene, 4, 0.85), NEVER]} />
      <Chip x={110} y={265} start={L(scene, 0, 0.1)} color={ZERO} solid size={52}>with a zero</Chip>
      {PAIRS.map((p, i) => <SetCard key={p} x={110 + i * 440} y={375} w={410} tex={st('0,' + p)} color={ZERO} start={L(scene, 0, 0.45 + i * 0.12)} end={L(scene, 1, 0)} />)}
      <Tile x={tx(1)} y={hy} d="1" s={84} start={L(scene, 1, 0.05)} />
      <Tile x={tx(2)} y={hy} d="9" s={84} start={L(scene, 1, 0.05)} />
      <Tile x={tx(0)} y={hy} d="0" s={84} start={L(scene, 1, 0.05)} end={L(scene, 1, 0.2)} />
      <Slots x={110} y={sy} n={3} s={84} pw={PW} start={L(scene, 1, 0.05)} />
      <ZeroTry home={[tx(0), hy]} slot={[tx(0), sy - 6]} start={L(scene, 1, 0.2)} s={84} />
      {['2 choices', '2 choices', '1 choice'].map((t, i) => <Lbl key={i} x={slotC(110, i, PW)} y={710} start={[L(scene, 1, 0.7), L(scene, 2, 0.3), L(scene, 2, 0.55)][i]} size={44} color={GREEN} w={PW} align="center">{t}</Lbl>)}
      <TexRow x={840} y={440} tex={'2\\times 2\\times 1=4'} size={72} start={L(scene, 2, 0.75)} />
      {['109', '190', '901', '910'].map((n, i) => <NumRow key={n} x={840 + i * 265} y={570} str={n} s={72} gap={6} start={L(scene, 3, 0.3 + i * 0.17)} />)}
      <TexRow x={840} y={700} tex={'4\\times 4=16'} size={64} start={L(scene, 4, 0.1)} />
      <TexRow x={1290} y={700} tex={'24+16=40'} size={64} start={L(scene, 4, 0.45)} color={GREEN} />
    </>
  );
};

const Four: SceneComponent = ({ scene }) => {
  const trip = ['1,2,7', '1,3,6', '1,4,5', '2,3,5'];
  const e2 = L(scene, 2, 0);
  const PW = 200;
  const hy = 440, sy = 590;
  const tx = (i: number) => slotX(110, i, 84, PW);
  return (
    <>
      <Table hdr={-999} t={[-999, -999, -999, L(scene, 5, 0.85)]} />
      <NumRow x={110} y={290} str="1234" s={84} start={L(scene, 0, 0.25)} stag={5} end={e2} />
      <TexRow x={560} y={290} tex={'1+2+3+4=10'} size={80} start={L(scene, 0, 0.55)} end={e2} />
      <Chip x={110} y={420} start={L(scene, 0, 0.8)} end={e2} color={C.violet} size={48}>smallest four digits</Chip>
      <TexRow x={110} y={520} tex={'4\\times 3\\times 2\\times 1=24'} size={80} start={L(scene, 1, 0.45)} end={e2} color={GREEN} />
      <Chip x={110} y={265} start={e2 + 2} color={ZERO} solid size={52}>with a zero</Chip>
      {trip.map((p, i) => <SetCard key={p} x={110 + i * 440} y={375} w={415} tex={st('0,' + p)} color={ZERO} start={L(scene, 2, 0.35 + i * 0.12)} end={L(scene, 3, 0)} size={52} />)}
      <Tile x={tx(1)} y={hy} d="1" s={84} start={L(scene, 3, 0.02)} />
      <Tile x={tx(2)} y={hy} d="2" s={84} start={L(scene, 3, 0.02)} />
      <Tile x={tx(3)} y={hy} d="7" s={84} start={L(scene, 3, 0.02)} />
      <Tile x={tx(0)} y={hy} d="0" s={84} start={L(scene, 3, 0.02)} end={L(scene, 3, 0.1)} />
      <Slots x={110} y={sy} n={4} s={84} pw={PW} start={L(scene, 3, 0.02)} />
      <ZeroTry home={[tx(0), hy]} slot={[tx(0), sy - 6]} start={L(scene, 3, 0.1)} s={84} />
      {['3 choices', '3 choices', '2 choices', '1 choice'].map((t, i) => <Lbl key={i} x={slotC(110, i, PW)} y={700} start={L(scene, 3, 0.55 + i * 0.1)} size={40} color={GREEN} w={PW} align="center">{t}</Lbl>)}
      <TexRow x={960} y={440} tex={'3\\times 3\\times 2\\times 1=18'} size={72} start={L(scene, 4, 0.1)} />
      <TexRow x={960} y={560} tex={'4\\times 18=72'} size={72} start={L(scene, 4, 0.5)} />
      <TexRow x={960} y={680} tex={'24+72=96'} size={72} start={L(scene, 5, 0.3)} color={GREEN} />
    </>
  );
};

const Total: SceneComponent = ({ scene }) => (
  <>
    <Table hdr={-999} t={[-999, -999, -999, -999]} grey={L(scene, 0, 0.2)} />
    <TexRow x={300} y={330} tex={`{\\color{#b8bdc9}0}+8+40+96`} size={110} start={L(scene, 0, 0.45)} />
    <TexRow x={300} y={500} tex={'=144'} size={150} start={L(scene, 1, 0.5)} color={GREEN} glow={L(scene, 1, 0.5)} />
    <Pills x={110} y={700} size={56} green={3} greenT={L(scene, 1, 0.5)} />
    <Sequence from={L(scene, 1, 0.9)} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
    <Confetti x={960} y={520} start={L(scene, 1, 0.9)} seed={7} />
  </>
);

// ================================================================== Solution 2
const Idea: SceneComponent = ({ scene }) => {
  const e2 = L(scene, 2, 0);
  const rows = ['019', '091', '109', '190', '901', '910'];
  const f3 = L(scene, 3, 0.2);
  const gx = 760, gy0 = 255, gp = 98;
  const df = (a: string) => `${a}`;
  void df;
  return (
    <>
      <SetCard x={130} y={190} w={380} tex={st('1,9')} color={GREEN} start={L(scene, 0, 0.3)} end={e2} size={64} />
      <Lbl x={130} y={290} start={L(scene, 0, 0.35)} end={e2} size={44} color={GREEN} w={380} align="center">no zero</Lbl>
      <Chip x={560} y={195} start={L(scene, 0, 0.55)} end={e2} color={ZERO} solid size={64}>+ 0</Chip>
      <TexRow x={800} y={190} tex={'\\to'} size={88} start={L(scene, 0, 0.6)} end={e2} />
      <SetCard x={1000} y={190} w={460} tex={st('0,1,9')} color={ZERO} start={L(scene, 0, 0.7)} end={e2} size={64} />
      <Lbl x={1000} y={290} start={L(scene, 0, 0.75)} end={e2} size={44} color={ZERO} w={460} align="center">a zero set</Lbl>
      <Slots x={110} y={470} n={3} start={L(scene, 1, 0.15)} />
      <DropTile x={slotX(110, 0)} y={470} from={330} d="1" start={L(scene, 1, 0.3)} />
      <DropTile x={slotX(110, 1)} y={470} from={330} d="9" start={L(scene, 1, 0.5)} />
      <DropTile x={slotX(110, 2)} y={470} from={330} d="0" start={L(scene, 1, 0.75)} />
      <TexRow x={110} y={600} tex={'3\\times 2\\times 1=6'} size={72} start={L(scene, 2, 0.7)} />
      {rows.map((r, i) => <NumRow key={r} x={gx} y={gy0 + i * gp} str={r} s={72} gap={8} start={L(scene, 2, 0.1 + i * 0.1)} fadeFirst={i < 2 ? f3 : undefined} />)}
      <TexRow x={gx + 270} y={gy0 + 4} tex={'=19'} size={60} start={L(scene, 3, 0.45)} />
      <TexRow x={gx + 270} y={gy0 + gp + 4} tex={'=91'} size={60} start={L(scene, 3, 0.65)} />
      <GroupBar y1={gy0 - 6} y2={gy0 + 2 * gp - 20} x={1230} color={ZERO} label="2-digit" start={L(scene, 4, 0.2)} />
      <GroupBar y1={gy0 + 2 * gp - 6} y2={gy0 + 6 * gp - 20} x={1230} color={GREEN} label="3-digit" start={L(scene, 4, 0.5)} />
    </>
  );
};
const DropTile: React.FC<{ x: number; y: number; from: number; d: string; start: number }> = ({ x, y, from, d, start }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 14);
  return <Tile x={x} y={from + (y - from) * p - 6} d={d} start={start} />;
};
const GroupBar: React.FC<{ y1: number; y2: number; x: number; color: string; label: string; start: number }> = ({ y1, y2, x, color, label, start }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10);
  if (o <= 0) return null;
  return (
    <div style={{ opacity: o }}>
      <div style={{ position: 'absolute', left: x, top: y1, width: 14, height: (y2 - y1) * o, background: color, borderRadius: 7 }} />
      <div style={{ position: 'absolute', left: x + 34, top: (y1 + y2) / 2 - 34, fontSize: 56, fontWeight: 900, color, whiteSpace: 'nowrap' }}>{label}</div>
    </div>
  );
};

const Count: SceneComponent = ({ scene }) => {
  const e1 = L(scene, 1, 0), e3 = L(scene, 3, 0), e5 = L(scene, 5, 0);
  return (
    <>
      <TexRow x={110} y={160} tex={'4\\text{ pairs}\\times 6=24'} size={84} start={L(scene, 0, 0.35)} end={e3 + 400} />
      <Lbl x={110} y={270} start={L(scene, 0, 0.6)} end={e1} size={48} color={C.muted}>(8 two-digit + 16 three-digit)</Lbl>
      <NumRow x={110} y={350} str="1270" s={84} pitch={190} start={L(scene, 1, 0.1)} stag={6} end={e3} />
      <Slots x={110} y={480} n={4} s={84} pw={190} start={L(scene, 1, 0.25)} end={e3} />
      <TexRow x={900} y={360} tex={'4\\times 3\\times 2\\times 1=24'} size={72} start={L(scene, 1, 0.55)} end={e3} />
      <TexRow x={900} y={500} tex={'4\\times 24=96'} size={72} start={L(scene, 2, 0.4)} end={e3} color={GREEN} />
      <NumRow x={110} y={350} str="12340" s={84} pitch={190} start={L(scene, 3, 0.1)} stag={5} end={e5} />
      <Slots x={110} y={480} n={5} s={84} pw={190} start={L(scene, 3, 0.3)} end={e5} badLast={L(scene, 3, 0.4)} />
      <Lbl x={110} y={600} start={L(scene, 3, 0.45)} end={e5} color={RED} size={56} w={700}>5th slot: too long</Lbl>
      <TexRow x={1150} y={360} tex={'\\text{keeps }24'} size={72} start={L(scene, 3, 0.7)} end={e5} />
      <TexRow x={110} y={730} tex={'24+96+24=144'} size={80} start={L(scene, 4, 0.2)} />
      <Mk x={960} y={730} ok start={L(scene, 4, 0.7)} size={80} />
      <Lbl x={1060} y={735} start={L(scene, 4, 0.7)} color={C.green} size={60}>same answer</Lbl>
      <Card x={200} y={300} w={1500} size={60} start={L(scene, 5, 0.25)} color={ZERO}>Zero allowed, but never first? Add it as a <span style={{ color: ZERO }}>blank</span>.</Card>
    </>
  );
};

// ================================================================== traps
const TrapCard: React.FC<{ y: number; start: number; k: string; v: string; tex: string; extra?: React.ReactNode; texStart?: number }> = ({ y, start, k, v, tex, extra, texStart }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: 110, top: y, width: 1700, height: 124, boxSizing: 'border-box', background: '#fff', border: `5px solid ${RED}`, borderRadius: 24, opacity: o, transform: `translateY(${(1 - o) * 16}px)`, display: 'flex', alignItems: 'center', padding: '0 30px', gap: 28, whiteSpace: 'nowrap' }}>
      <span style={{ fontSize: 52, fontWeight: 900, color: RED, width: 190 }}>{k} {v}</span>
      {extra}
      <div style={{ opacity: texStart === undefined ? 1 : ease(f, texStart, 10) }}><Tex tex={tex} size={extra ? 46 : 56} /></div>
    </div>
  );
};
const Traps: SceneComponent = ({ scene }) => (
  <>
    <TrapCard y={110} start={L(scene, 0, 0.1)} k="A" v="96" tex={'{\\color{#b8bdc9}\\cancel{8}+\\cancel{40}}+96=96'} />
    <TrapCard y={250} start={L(scene, 1, 0.1)} k="B" v="120" tex={'8+40+\\cancel{24}+72=120'} />
    <TrapCard y={390} start={L(scene, 2, 0.1)} k="C" v="136" tex={'\\cancel{8}+40+96=136'} />
    <TrapCard y={530} start={L(scene, 3, 0.1)} k="E" v="168" tex={'4\\times 24=96\\ \\text{not}\\ 4\\times 18=72,\\ \\ 96-72=24'} texStart={L(scene, 4, 0.1)} extra={
      <span style={{ position: 'relative', width: 340, height: 80, display: 'inline-block', flexShrink: 0 }}>
        <NumRowInline />
      </span>
    } />
  </>
);
const NumRowInline: React.FC = () => (
  <>
    {['0', '1', '2', '7'].map((d, i) => (
      <div key={i} style={{ position: 'absolute', left: i * 84, top: 4, width: 72, height: 72, borderRadius: 16, background: d === '0' ? ZERO : GREEN, color: '#fff', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', border: d === '0' ? `6px solid ${RED}` : undefined, boxSizing: 'border-box' }}>{d}</div>
    ))}
  </>
);

// ================================================================== variant
const Variant: SceneComponent = ({ scene }) => (
  <>
    <QCard x={110} y={190} w={1700} size={64} nine />
    <Chip x={110} y={520} start={L(scene, 1, 0.3)} color={ZERO} solid size={56}>sum 9, not 10</Chip>
  </>
);
const Try2: SceneComponent = ({ scene }) => (
  <>
    <QCard x={110} y={110} w={1180} size={46} nine />
    <Countdown scene={scene} seconds={5} x={1570} y={560} tick={TICK} />
  </>
);
const VariantAnswer: SceneComponent = ({ scene }) => (
  <>
    <NumRow x={110} y={160} str="09" s={72} start={L(scene, 0, 0.3)} fadeFirst={L(scene, 0, 0.55)} />
    <TexRow x={320} y={160} tex={'\\to 9'} size={60} start={L(scene, 0, 0.6)} />
    <NumRow x={560} y={160} str="90" s={72} start={L(scene, 0, 0.75)} />
    <TexRow x={770} y={160} tex={'\\to 90'} size={60} start={L(scene, 0, 0.8)} />
    <TexRow x={1100} y={160} tex={'2\\text{ numbers}'} size={60} start={L(scene, 0, 0.9)} color={GREEN} />
    {['1,8', '2,7', '3,6', '4,5'].map((p, i) => <SetCard key={p} x={110 + i * 340} y={270} w={320} tex={st(p)} color={GREEN} start={L(scene, 1, 0.3 + i * 0.12)} />)}
    <TexRow x={1500} y={275} tex={'4\\times 6=24'} size={56} start={L(scene, 1, 0.75)} />
    {['1,2,6', '1,3,5', '2,3,4'].map((p, i) => <SetCard key={p} x={110 + i * 340} y={390} w={320} tex={st(p)} color={GREEN} start={L(scene, 2, 0.3 + i * 0.15)} />)}
    <TexRow x={1160} y={395} tex={'3\\times 24=72'} size={56} start={L(scene, 2, 0.75)} />
    <TexRow x={110} y={510} tex={'1+2+3+4=10>9'} size={64} start={L(scene, 3, 0.35)} color={RED} />
    <Lbl x={900} y={525} start={L(scene, 3, 0.6)} color={RED} size={52} w={900}>no four-digit set</Lbl>
    <TexRow x={110} y={640} tex={'2+24+72=98'} size={110} start={L(scene, 4, 0.45)} color={GREEN} glow={L(scene, 4, 0.45)} />
    <Sequence from={L(scene, 4, 0.9)} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
  </>
);

// ================================================================== recap
const Recap: SceneComponent = ({ scene }) => {
  const steps = ['1  List the digit sets', '2  Count the orders', "3  Zero can't lead"];
  return (
    <>
      {steps.map((s, i) => <Card key={i} x={110 + i * 590} y={170} w={560} size={52} start={L(scene, 0, 0.3 + i * 0.22)} color={i === 2 ? RED : GREEN}>{s}</Card>)}
      <NumRow x={500} y={520} str="019" s={96} start={L(scene, 1, 0.1)} fadeFirst={L(scene, 1, 0.45)} />
      <TexRow x={900} y={520} tex={'=19'} size={96} start={L(scene, 1, 0.55)} color={GREEN} />
      <SignOff start={at(scene, 2, 0.1)} text="Happy solving!" />
    </>
  );
};

// ================================================================== wiring
const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-plan': Plan,
  'sol1-two': Two,
  'sol1-three': Three,
  'sol1-zero': Zero,
  'sol1-four': Four,
  'sol1-total': Total,
  'sol2-idea': Idea,
  'sol2-count': Count,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;

/** Thumb: four slots, tiles 1 2 7 in slots 2-4, a big purple 0 hovering over slot 1 with a red "?". No answer. */
export const Thumb: React.FC = () => {
  const P = 146;
  const tile = (x: number, y: number, d: string) => (
    <g key={d + x}>
      <rect x={x} y={y} width={128} height={128} rx={28} fill={d === '0' ? ZERO : GREEN} />
      <text x={x + 64} y={y + 96} textAnchor="middle" fontSize={96} fontWeight={900} fill="#fff">{d}</text>
    </g>
  );
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a" style={{ whiteSpace: 'nowrap' }}>Can <span style={{ color: ZERO }}>0</span> Go</span>, <span key="b" style={{ color: RED }}>First?</span>]}>
      <svg width={620} height={580} viewBox="0 0 620 580">
        {[0, 1, 2, 3].map((i) => <rect key={i} x={10 + i * P} y={400} width={128} height={14} rx={7} fill="#8791a6" />)}
        {tile(10 + P, 262, '1')}
        {tile(10 + 2 * P, 262, '2')}
        {tile(10 + 3 * P, 262, '7')}
        <g transform="rotate(-8 74 150)">{tile(10, 60, '0')}</g>
        <text x={150} y={90} fontSize={110} fontWeight={900} fill={RED}>?</text>
        <text x={300} y={500} textAnchor="middle" fontSize={56} fontWeight={900} fill={C.ink}>0 + 1 + 2 + 7 = 10</text>
      </svg>
    </ThumbFrame>
  );
};
