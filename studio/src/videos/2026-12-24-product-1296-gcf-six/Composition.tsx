import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-product-1296-gcf-six';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary; // GCF 6
const OK = C.green;
const VIO = C.violet; // x, y
const RED = C.red;
const INK = C.ink;

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));

/** Scene-relative frame of a spoken phrase in line i (word timing, words.json). Throws when the phrase is not spoken there. */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const W = (t: string) => <span>{t}</span>;

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = INK, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(48, size * 0.78), fontWeight: 800, color: i === parts.length - 1 && lastColor ? lastColor : color }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; strike?: number; glow?: [number, number]; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 50, center = false, soft = false, strike = INF, glow, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  const struck = f >= strike;
  const g = glow ? Math.sin(Math.PI * Math.min(1, Math.max(0, (f - glow[0]) / (glow[1] - glow[0])))) : 0;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p * (1 + 0.1 * g)})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)) * (struck ? 0.75 : 1), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: `4px solid ${struck ? RED : g > 0.05 ? GRN : soft ? color : 'transparent'}`, borderRadius: 999, padding: '8px 28px', fontSize: Math.max(48, size), fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)', textDecoration: struck ? 'line-through' : 'none', textDecorationColor: RED, textDecorationThickness: 7 }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = INK, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 10)) * 12}px)`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number; size?: number }> = ({ x, y, value, start, size = 240 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.5, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Tick: React.FC<{ size?: number }> = ({ size = 44 }) => (
  <svg width={size} height={size} viewBox="0 0 54 54"><circle cx={27} cy={27} r={27} fill={OK} /><path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
);

// ---------- the doors (one per possible smaller number) ----------
type DoorDef = { n: number; at: number; shut?: number; open?: number; p?: [string, number] };
const DX = (i: number) => 140 + i * 280;
const DOORS = [6, 12, 18, 24, 30, 36];
const Doors: React.FC<{ defs: DoorDef[]; y?: number }> = ({ defs, y = 150 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {defs.map((d, i) => {
        const named = f >= d.at; // before its number is spoken a door only says "?"
        const shut = d.shut !== undefined && f >= d.shut;
        const open = d.open !== undefined && f >= d.open;
        const col = shut ? RED : open ? OK : '#cfd4e2';
        const k = shut ? (d.shut as number) : open ? (d.open as number) : INF;
        const sp = 1 + 0.08 * Math.sin(Math.PI * ease(f, k, 14)); // a bump, never from 0
        return (
          <div key={d.n}>
            <div style={{ position: 'absolute', left: DX(i), top: y, width: 240, height: 180, boxSizing: 'border-box', borderRadius: '120px 120px 16px 16px', border: `6px solid ${col}`, background: shut ? 'rgba(239,67,67,0.14)' : open ? OK : '#fff', color: open ? '#fff' : INK, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 84, fontWeight: 900, transform: `scale(${sp})`, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
              <span style={{ opacity: shut ? 0.7 : named ? ease(f, d.at, 8) : 1, color: named ? undefined : '#cfd4e2' }}>{named ? d.n : '?'}</span>
              {shut && (
                <svg style={{ position: 'absolute', left: 70, top: 40 }} width={100} height={100} viewBox="0 0 100 100">
                  <path d="M12 12 L88 88 M88 12 L12 88" stroke={RED} strokeWidth={10} strokeLinecap="round" />
                </svg>
              )}
            </div>
            {d.p && f >= d.p[1] && (
              <div style={{ position: 'absolute', left: DX(i) - 20, top: y + 194, width: 280, textAlign: 'center', whiteSpace: 'nowrap', fontSize: 50, fontWeight: 900, color: shut ? RED : open ? OK : INK, opacity: ease(f, d.p[1], 8) }}>{d.p[0]}</div>
            )}
          </div>
        );
      })}
    </>
  );
};
/** Door defs where all six stand from the start of the scene. */
const base = (over: Record<number, Partial<DoorDef>>): DoorDef[] => DOORS.map((n) => ({ n, at: -99, ...over[n] }));

// ---------- question card + choices ----------
const CH = ['60', '78', '108', '222', '432'];
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m0?: number; m1?: number; m2?: number; m3?: number }> = ({ x = 60, y = 300, w, sz, m0 = INF, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  const mk = (on: number, c: React.ReactNode) => (on >= INF ? <span>{c}</span> : <Mark on={on}>{c}</Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      Two positive integers <Tex tex="a < b" size={sz} /> have {mk(m0, <>product <Tex tex="1296" size={sz} /></>)} and {mk(m1, <>greatest common factor <Tex tex="6" size={sz} /></>)}. {mk(m2, 'Neither number divides the other.')} What is {mk(m3, <span style={{ whiteSpace: 'nowrap' }}><Tex tex="a + b" size={sz} /></span>)}?
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; start?: number }> = ({ x, y, size, pulses = [], start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, whiteSpace: 'nowrap', ...fadeUp(f, start, 8) }}>
      {CH.map((v, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        return (
          <div key={i} style={{ whiteSpace: 'nowrap', background: C.card, color: INK, border: `4px solid ${p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 30px', fontSize: Math.max(48, size), fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${1 + 0.1 * p})` }}>
            {v}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const CARDS: [number, number][] = [[100, 230], [420, 380], [100, 540], [420, 690], [1560, 230], [1240, 380], [1560, 540], [1240, 690]];
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tN = wf(scene, 0, 'one thousand');
  const tJ = wf(scene, 0, 'just');
  const gl = ease(f, tJ + 4, 12);
  const dim = ease(f, tJ, 12);
  return (
    <>
      {CARDS.map(([cx, cy], i) => {
        const bob = Math.sin(f / 16 + i * 1.3) * 9;
        const lit = i === 5;
        const o = ease(f, i * 5, 12) * (lit ? 1 : 1 - 0.55 * dim);
        return (
          <div key={i} style={{ position: 'absolute', left: cx, top: cy + bob, width: 260, height: 110, boxSizing: 'border-box', borderRadius: 26, background: '#fff', border: `${lit && gl > 0.05 ? 7 : 5}px solid ${lit && gl > 0.05 ? GRN : '#cfd4e2'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900, color: lit ? VIO : INK, opacity: o, boxShadow: lit && gl > 0 ? `0 0 ${36 * gl}px ${GRN}` : '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${lit ? 1 + 0.1 * gl : 1})` }}>
            ? × ?
          </div>
        );
      })}
      <div style={{ position: 'absolute', left: 960, top: 360, transform: `translateX(-50%) scale(${Math.min(1.05, pop(f, tN))})`, opacity: ease(f, tN, 8), whiteSpace: 'nowrap', background: '#fff', border: `6px solid ${VIO}`, borderRadius: 36, padding: '10px 54px', fontSize: 150, fontWeight: 900, color: INK, boxShadow: '0 8px 30px rgba(30,40,80,0.12)' }}>1296</div>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = ['sixty', 'seventy eight', 'one hundred eight', 'two hundred twenty two', 'four hundred thirty two'].map((p) => wf(scene, 3, p));
  return (
    <>
      <QCard x={60} y={170} w={1800} sz={56} m0={wf(scene, 1, 'product')} m1={wf(scene, 2, 'greatest')} m2={wf(scene, 2, 'neither')} m3={wf(scene, 2, 'what')} />
      <ChoiceRow x={60} y={640} size={72} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={140} w={1800} sz={48} />
    <ChoiceRow x={60} y={340} size={48} />
    <Chip x={60} y={470} start={wf(scene, 0, 'biggest')} color={GRN} soft size={52}>GCF = biggest number that goes into both</Chip>
    <Chip x={60} y={580} start={wf(scene, 1, 'smaller')} color={VIO} soft size={52}>smaller does not go into larger</Chip>
    <Chip x={60} y={710} start={at(scene, 0, 0.3)} color={INK} soft size={52}>product 1296</Chip>
    <Chip x={520} y={710} start={wf(scene, 0, 'gcf')} color={GRN} soft size={52}>GCF 6</Chip>
    <Chip x={794} y={710} start={wf(scene, 1, 'neither')} color={VIO} soft size={52}>neither divides</Chip>
  </>
);

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={160} w={1240} sz={48} />
    <ChoiceRow x={60} y={600} size={48} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: the list ----------
const List: SceneComponent = ({ scene }) => {
  const t = [wf(scene, 2, 'that leaves six', 2), wf(scene, 2, 'twelve'), wf(scene, 2, 'eighteen'), wf(scene, 2, 'twenty four'), wf(scene, 2, 'thirty'), wf(scene, 2, 'and thirty six', 1)];
  return (
    <>
      <Doors defs={DOORS.map((n, i) => ({ n, at: t[i] }))} />
      <Chip x={60} y={440} start={wf(scene, 0, 'both are')} color={GRN} soft size={56}>both are multiples of 6</Chip>
      <EqSplit x={60} y={570} size={72} parts={[[T`36 \times {}`, wf(scene, 1, 'thirty six')], [T`36`, wf(scene, 1, 'thirty six', 0, 0, 1)], [T`= 1296`, wf(scene, 1, 'one thousand')]]} />
      <Chip x={60} y={700} start={wf(scene, 1, 'at most')} color={VIO} soft size={56}>smaller number ≤ 36</Chip>
    </>
  );
};

// ---------- solution 1: shut the doors ----------
const Check: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const t30 = wf(scene, 2, 'thirty');
  const defs = base({
    6: { p: ['6 × 216', wf(scene, 0, 'two hundred sixteen')], shut: wf(scene, 0, 'out') },
    12: { p: ['12 × 108', wf(scene, 1, 'one hundred eight')], shut: wf(scene, 1, 'goes into that') },
    18: { p: ['18 × 72', wf(scene, 1, 'seventy two')], shut: wf(scene, 1, 'out') },
    24: { open: wf(scene, 4, 'twenty four'), p: ['24 × 54', wf(scene, 4, 'fifty four')] },
    30: { p: ['no partner', wf(scene, 2, 'no partner')], shut: wf(scene, 2, 'out') },
    36: { p: ['36 × 36', wf(scene, 3, 'thirty six', 0, 0, 1)], shut: wf(scene, 3, 'out') },
  });
  const struck = wf(scene, 6, 'goes into');
  const tFit = wf(scene, 6, 'all the clues');
  const fcs: [string, number][] = [['8', wf(scene, 5, 'eight')], ['12', wf(scene, 5, 'twelve')], ['24', wf(scene, 5, 'and twenty four', 1)]];
  return (
    <>
      <Doors defs={defs} />
      {/* L0, L1: why each door shuts */}
      <Chip x={60} y={470} start={wf(scene, 0, 'goes into')} end={L(1)} color={RED} soft size={52}>6 goes into 216</Chip>
      <Chip x={60} y={470} start={wf(scene, 1, 'twelve goes')} end={L(2)} color={RED} soft size={52}>12 goes into 108</Chip>
      <Chip x={820} y={470} start={wf(scene, 1, 'eighteen goes')} end={L(2)} color={RED} soft size={52}>18 goes into 72</Chip>
      {/* L2: thirty has no partner */}
      <EqSplit x={60} y={470} end={L(3)} size={64} parts={[[T`30 \times {}`, t30], [T`43`, wf(scene, 2, 'forty three')], [T`= 1290`, wf(scene, 2, 'one thousand')]]} />
      <Chip x={900} y={470} start={wf(scene, 2, 'short')} end={L(3)} color={RED} soft size={52}>6 short</Chip>
      <Chip x={60} y={470} start={wf(scene, 3, 'every')} end={L(4)} color={RED} soft size={52}>every number divides itself</Chip>
      {/* L4: 24 opens */}
      <Chip x={60} y={470} start={wf(scene, 4, "twenty four doesn't")} end={L(5)} color={OK} soft size={52}>24 doesn't go into 54</Chip>
      {/* L5, L6: the GCF check */}
      <Chip x={60} y={470} start={wf(scene, 5, 'factors')} color={INK} soft size={52}>factors of 24 above 6:</Chip>
      {fcs.map(([v, s], i) => (
        <Chip key={v} x={760 + i * 200} y={470} start={s} strike={struck + i * 10} color={VIO} soft size={52}>{v}</Chip>
      ))}
      <Chip x={60} y={590} start={wf(scene, 5, 'gcf')} end={tFit} color={GRN} soft size={52}>6 goes into 24 and 54</Chip>
      <Chip x={1350} y={467} start={wf(scene, 6, 'gcf is six')} color={GRN} size={56}>GCF = 6</Chip>
      <Chip x={60} y={590} start={tFit} color={INK} soft size={52}><Tick size={48} />product 1296</Chip>
      <Chip x={540} y={590} start={tFit + 8} color={GRN} soft size={52}><Tick size={48} />GCF 6</Chip>
      <Chip x={840} y={590} start={tFit + 16} color={VIO} soft size={52}><Tick size={48} />neither divides</Chip>
      <EqSplit x={60} y={720} end={L(7)} size={66} parts={[[T`24 + 54 = `, wf(scene, 6, 'sum is')], [T`?`, wf(scene, 6, 'sum is', 1)]]} />
      <EqSplit x={60} y={720} size={66} lastColor={OK} parts={[[T`24 + 54 = `, L(7) - 8], [T`78`, L(7)]]} />
      <Badge x={1560} y={700} value="78" start={L(7)} />
      <Confetti x={1560} y={700} start={L(7)} seed={7} />
      <Chime start={lineEnd(scene, 7)} />
    </>
  );
};

// ---------- solution 2: split off the GCF ----------
const XY = (a: string, g = '6') => T`\textcolor{#0cc281}{${g}} \cdot \textcolor{#7b61ff}{${a}}`;
const Tile: React.FC<{ x: number; tex: string; start: number }> = ({ x, tex, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: 150, width: 360, height: 120, boxSizing: 'border-box', borderRadius: 26, background: '#fff', border: `6px solid ${VIO}`, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${Math.min(1.06, pop(f, start))})`, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      <Tex tex={tex} size={80} />
    </div>
  );
};
const PAIRS = ['1 × 36', '2 × 18', '3 × 12', '4 × 9', '6 × 6'];
const PX = [60, 420, 780, 1140, 1500];
const Sol2: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const tp = [wf(scene, 4, 'one times'), wf(scene, 4, 'two times'), wf(scene, 4, 'three times'), wf(scene, 4, 'four times'), wf(scene, 4, 'six times six')];
  const sh = [null, wf(scene, 5, 'a two', 1), wf(scene, 5, 'a three', 1, 0, 0), null, wf(scene, 5, 'a six', 1)];
  const shT = ['', 'share 2', 'share 3', '', 'share 6'];
  return (
    <>
      <Tile x={60} tex={XY('x')} start={wf(scene, 0, 'six times x')} />
      <Tile x={460} tex={XY('y')} start={wf(scene, 0, 'and six times y')} />
      <Label x={900} y={170} center={false} start={wf(scene, 0, 'x smaller')} size={64} color={VIO}><Tex tex="x < y" size={64} color={VIO} /></Label>
      <Chip x={60} y={300} start={wf(scene, 1, 'share')} color={VIO} soft size={52}>x and y share no factor bigger than 1</Chip>
      {/* L2, L3: multiply, then divide */}
      <EqSplit x={60} y={430} end={L(4)} size={64} parts={[[T`(6x)(6y) =`, wf(scene, 2, 'multiply')], [T`36`, wf(scene, 2, 'thirty six')], [T`{} \cdot x`, wf(scene, 2, 'x', 0, 0, 0)], [T`{} \cdot y`, wf(scene, 2, 'y')]]} />
      <EqSplit x={1150} y={430} end={L(4)} size={64} parts={[[T`6 \cdot 6 = 36`, wf(scene, 2, 'six times six')]]} />
      <EqSplit x={60} y={540} end={L(4)} size={64} parts={[[T`1296`, wf(scene, 3, 'one thousand')], [T`{} \div 36`, wf(scene, 3, 'over')], [T`= 36`, wf(scene, 3, 'is thirty six')]]} />
      <EqSplit x={1000} y={540} end={L(4)} size={64} parts={[[T`x \cdot y`, wf(scene, 3, 'x times y')], [T`= 36`, wf(scene, 3, 'is thirty six', 0, 0, 1)]]} />
      {/* L4..L7: the pairs */}
      <EqSplit x={60} y={405} size={64} parts={[[T`x \cdot y = 36`, L(4)]]} />
      {PAIRS.map((p, i) => (
        <Chip key={p} x={PX[i]} y={515} start={tp[i]} color={VIO} soft size={52} strike={i === 0 ? wf(scene, 6, 'out') : sh[i] ?? INF} glow={i === 3 ? [wf(scene, 7, 'four and'), wf(scene, 7, 'four and') + 26] : undefined}>{p}</Chip>
      ))}
      {sh.map((s, i) => s !== null && (
        <Label key={i} x={PX[i] + 20} y={615} center={false} start={s} size={48} color={RED}>{shT[i]}</Label>
      ))}
      <EqSplit x={60} y={700} end={L(7)} size={60} parts={[[T`6 \cdot 1 = 6,\;`, wf(scene, 6, 'give six', 1)], [T`6 \cdot 36 = 216`, wf(scene, 6, 'two hundred sixteen')]]} />
      <Chip x={1060} y={690} start={wf(scene, 6, 'six divides')} end={L(7)} color={RED} soft size={52}>6 divides 216</Chip>
      <EqSplit x={60} y={700} size={60} color={OK} parts={[[T`6 \cdot 4 = 24,\;`, wf(scene, 7, 'twenty four')], [T`6 \cdot 9 = 54`, wf(scene, 7, 'fifty four')]]} />
      <Chip x={860} y={690} start={wf(scene, 8, 'when the product')} color={GRN} soft size={52}>big product? Split off the GCF</Chip>
    </>
  );
};

// ---------- traps ----------
const TX = [60, 980];
const TY = [135, 490];
const Traps: SceneComponent = ({ scene }) => {
  const cell = (i: number) => ({ x: TX[i % 2], y: TY[Math.floor(i / 2)] });
  const chip = (i: number, v: string) => {
    const { x, y } = cell(i);
    return <Chip x={x + 30} y={y + 22} start={at(scene, i, 0.01)} color={RED} soft size={52}>{v}<span style={{ color: RED }}>✗</span></Chip>;
  };
  const a = cell(0), b = cell(1), c = cell(2), d = cell(3);
  return (
    <>
      {[0, 1, 2, 3].map((i) => <Card key={i} x={cell(i).x} y={cell(i).y} w={880} h={330} start={at(scene, i, 0.0)} />)}
      {chip(0, '60')}
      <Label x={a.x + 30} y={a.y + 126} center={false} start={wf(scene, 0, 'two numbers')} end={wf(scene, 0, 'multiply')} size={50}>two numbers adding to 60</Label>
      <Label x={a.x + 30} y={a.y + 126} center={false} start={wf(scene, 0, 'multiply')} size={50} color={RED}>multiply to at most 900</Label>
      <EqSplit x={a.x + 30} y={a.y + 212} size={60} parts={[[T`30 \times 30 = 900`, wf(scene, 0, 'thirty times thirty')], [T`< 1296`, wf(scene, 0, 'thirty times thirty', 0, 14)]]} />
      {chip(1, '108')}
      <EqSplit x={b.x + 30} y={b.y + 126} size={66} parts={[[W('partner of 12'), wf(scene, 1, 'partner')], [<span key="n" style={{ marginLeft: -14 }}>, not a sum</span>, wf(scene, 1, 'not a sum')]]} color={INK} />
      <EqSplit x={b.x + 30} y={b.y + 212} size={60} parts={[[T`12 \times 108 = 1296`, wf(scene, 1, 'twelve')]]} />
      {chip(2, '222')}
      <EqSplit x={c.x + 280} y={c.y + 32} size={60} parts={[[T`6 + 216 = 222`, wf(scene, 2, 'six plus')]]} />
      <Label x={c.x + 30} y={c.y + 136} center={false} start={wf(scene, 2, 'forgets')} size={50}>forgets the last clue</Label>
      <Label x={c.x + 30} y={c.y + 226} center={false} start={wf(scene, 2, 'six divides')} size={50} color={RED}>6 divides 216</Label>
      {chip(3, '432')}
      <EqSplit x={d.x + 30} y={d.y + 136} size={66} parts={[[W('partner of 3'), wf(scene, 3, 'partner')], [<span key="n" style={{ marginLeft: -14 }}>, not a sum</span>, wf(scene, 3, 'not a sum')]]} color={INK} />
      <EqSplit x={d.x + 280} y={d.y + 32} size={60} parts={[[T`3 \times 432 = 1296`, wf(scene, 3, 'three')]]} />
      <Label x={d.x + 30} y={d.y + 226} center={false} start={wf(scene, 3, "isn't")} size={50} color={RED}>3 isn't a multiple of 6</Label>
    </>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ x: number; y: number; w: number; sz: number; ts: [number, number, number, number] }> = ({ x, y, w, sz, ts }) => {
  const f = useCurrentFrame();
  const seg = (s: number, c: React.ReactNode, k: number) => <span key={k} style={{ opacity: ease(f, s, 8), display: 'inline-block', marginRight: 18 }}>{c}</span>;
  return (
    <>
      <Card x={x} y={y} w={w} h={sz * 3.6} start={0} color="#cfd4e2" />
      <div style={{ position: 'absolute', left: x + 40, top: y + 26, width: w - 80, fontSize: sz, fontWeight: 800, lineHeight: 1.4 }}>
        {seg(ts[0], <>Product <Tex tex="980" size={sz} />,</>, 0)}
        {seg(ts[1], <>GCF <Tex tex="7" size={sz} />.</>, 1)}
        {seg(ts[2], 'Neither divides the other.', 2)}
        {seg(ts[3], 'Sum = ?', 3)}
      </div>
    </>
  );
};
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={150} start={0} color={GRN} size={56}>Your turn!</Chip>
    <VCard x={120} y={290} w={1680} sz={64} ts={[wf(scene, 0, 'product'), wf(scene, 0, 'gcf'), at(scene, 1, 0), wf(scene, 1, 'sum')]} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={150} start={0} color={GRN} size={50}>Your turn!</Chip>
    <VCard x={60} y={270} w={1240} sz={52} ts={[-9, -9, -9, -9]} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const end = lineEnd(scene, 4);
  const tp = [wf(scene, 1, 'one times'), wf(scene, 1, 'two times'), wf(scene, 1, 'four times')];
  const VX = [60, 480, 900];
  const s2 = wf(scene, 1, 'two and ten');
  const s1 = wf(scene, 2, 'out');
  return (
    <>
      <Tile x={620} tex={XY('x', '7')} start={0} />
      <Tile x={1020} tex={XY('y', '7')} start={0} />
      <EqSplit x={60} y={150} size={60} parts={[[T`7 \times 7 = 49`, wf(scene, 0, 'seven times seven')]]} />
      <EqSplit x={60} y={250} size={60} parts={[[T`980`, wf(scene, 0, 'nine hundred')], [T`{} \div 49`, wf(scene, 0, 'forty nine', 0, 0, 1)], [T`= 20`, wf(scene, 0, 'is twenty', 1)]]} />
      <EqSplit x={60} y={350} size={60} parts={[[T`x \cdot y = 20`, wf(scene, 0, 'x times y')]]} />
      {['1 × 20', '2 × 10', '4 × 5'].map((p, i) => (
        <Chip key={p} x={VX[i]} y={470} start={tp[i]} color={VIO} soft size={52} strike={i === 1 ? s2 : i === 0 ? s1 : INF}>{p}</Chip>
      ))}
      <Label x={VX[1] + 20} y={570} center={false} start={wf(scene, 1, 'a two', 1)} size={48} color={RED}>share 2</Label>
      <EqSplit x={60} y={640} end={L(3)} size={60} parts={[[T`7 \cdot 1 = 7,\;`, wf(scene, 2, 'seven', 0, 0, 0)], [T`7 \cdot 20 = 140`, wf(scene, 2, 'one hundred forty')]]} />
      <Chip x={1060} y={630} start={wf(scene, 2, 'divides')} end={L(3)} color={RED} soft size={52}>7 divides 140</Chip>
      <EqSplit x={60} y={640} size={60} color={OK} parts={[[T`7 \cdot 4 = 28,\;`, wf(scene, 3, 'twenty eight')], [T`7 \cdot 5 = 35`, wf(scene, 3, 'thirty five')]]} />
      <EqSplit x={60} y={735} end={L(4)} size={66} parts={[[T`28 + 35 = `, wf(scene, 3, 'sum is')], [T`?`, wf(scene, 3, 'sum is', 1)]]} />
      <EqSplit x={60} y={735} size={66} lastColor={OK} parts={[[T`28 + 35 = `, L(4) - 8], [T`63`, L(4)]]} />
      <Badge x={1560} y={300} value="63" start={L(4)} />
      <Confetti x={1560} y={300} start={L(4)} seed={5} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => (
  <>
    <EqSplit x={960} y={220} center size={72} parts={[[T`\text{product}`, wf(scene, 0, 'product')], [T`{} \div \text{GCF}`, wf(scene, 0, 'gcf')], [T`{} \div \text{GCF}`, wf(scene, 0, 'twice')], [T`= x \cdot y`, wf(scene, 0, 'split')]]} />
    <Chip x={960} y={420} center start={wf(scene, 1, 'share')} color={VIO} soft size={56}>share no factor bigger than 1</Chip>
    <Chip x={960} y={540} center start={wf(scene, 1, 'neither')} color={GRN} soft size={56}>neither partner is 1</Chip>
    <SignOff start={at(scene, 2, 0.5)} text="Until next time!" />
  </>
);

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-list': List,
  'sol1-check': Check,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): closed doors, "? × ? = 1296", the GCF clue. No pair, no sum, no answer.
const ThumbDoor: React.FC = () => (
  <svg width={104} height={150} viewBox="0 0 104 150">
    <path d="M4 148 V52 A48 48 0 0 1 100 52 V148 Z" fill="#fff" stroke="#cfd4e2" strokeWidth={7} />
    <circle cx={78} cy={92} r={7} fill={VIO} />
  </svg>
);
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Only One', <span key="f" style={{ color: RED }}>Fits</span>]}>
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 36, width: '100%' }}>
      <div style={{ display: 'flex', gap: 14 }}>{[0, 1, 2, 3, 4].map((i) => <ThumbDoor key={i} />)}</div>
      <div style={{ fontSize: 84, fontWeight: 900, whiteSpace: 'nowrap' }}>? × ? = 1296</div>
      <div style={{ background: '#fff', border: `6px solid ${GRN}`, borderRadius: 999, padding: '10px 40px', fontSize: 70, fontWeight: 900, color: GRN, whiteSpace: 'nowrap' }}>GCF 6</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
