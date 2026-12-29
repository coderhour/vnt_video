import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti, Mark } from '../../lib/ui';
import WORDS from './words.json';

export const SLUG = '2026-12-24-grandpa-digits-flipped';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const { ink: INK, green: OK, violet: VIO, red: RED, primary: GRN, amber: AMB } = C;
const GREY = '#8d9ab3';
const VT = 'rgba(123, 97, 255, 0.18)';
const AT = 'rgba(245, 159, 10, 0.24)';

/** Scene-relative frame of a spoken phrase in line i (words.json; hyphenated numbers are one word). Throws when it isn't there. */
const wf = (s: Scene, i: number, phrase: string, nth = 0) => {
  const ws = (WORDS as unknown as Record<string, [string, number][]>)[`${s.id}:${i}`];
  const toks = phrase.split(' ');
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t) && seen++ === nth) return s.lines[i].from + ws[k][1];
  }
  throw new Error(`phrase "${phrase}" (${nth}) not in line ${i} of ${s.id}`);
};
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 4;

// ---------- building blocks ----------
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from || f >= to + 8) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 8) * (1 - ease(f, to, 8)) }}>{children}</div>;
};

type Part = [string | React.ReactNode, number, string?];
/** Parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const Eq: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean }> = ({ x, y, parts, size = 68, center = false }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, height: 90, whiteSpace: 'nowrap', display: 'flex', gap: 18, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})` }}>
      {parts.map(([t, s, c = INK], i) => (
        <span key={i} style={{ opacity: ease(f, s, 6), fontSize: Math.max(50, size * 0.8), fontWeight: 800, color: c }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={c} /> : t}
        </span>
      ))}
    </div>
  );
};
const W = (t: string) => <span>{t}</span>;

const Chip: React.FC<{ x: number; y: number; start: number; color?: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({ x, y, start, color = VIO, size = 50, center = false, soft = false, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${pop(f, start)})`, transformOrigin: center ? '50% 50%' : '0 50%', whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14, lineHeight: 1.25,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: `4px solid ${color}`, borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900 }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start?: number; size?: number; color?: string; center?: boolean; children: React.ReactNode }> = ({ x, y, start = -99, size = 52, color = INK, center = true, children }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: 800, color, opacity: ease(f, start, 8) }}>{children}</div>;
};

const Panel: React.FC<{ x: number; y: number; w: number; h: number; color?: string; start?: number }> = ({ x, y, w, h, color = '#fff', start = -99 }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `5px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) }} />;
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number; size?: number }> = ({ x, y, value, start, size = 210 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.5, fontWeight: 900, transform: `scale(${pop(f, start)})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>{value}</div>;
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
const Verdict: React.FC<{ x: number; y: number; ok: boolean; start: number; size?: number }> = ({ x, y, ok, start, size = 76 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <svg style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, transform: `scale(${pop(f, start)})` }} width={size} height={size} viewBox="0 0 54 54">
      <circle cx={27} cy={27} r={27} fill={ok ? OK : RED} />
      <path d={ok ? 'M15 28 L24 37 L40 19' : 'M17 17 L37 37 M37 17 L17 37'} stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

// ---------- people and age plates ----------
type Who = 'grandpa' | 'boy' | 'rosa' | 'niece';
const SHIRT: Record<Who, string> = { grandpa: GRN, boy: C.blue, rosa: '#ec4899', niece: AMB };
/** Head and shoulders in a 200 × 200 box; the children are drawn smaller. */
const Bust: React.FC<{ who: Who; size: number; style?: React.CSSProperties }> = ({ who, size, style }) => {
  const kid = who === 'boy' || who === 'niece';
  const hair = who === 'grandpa' ? '#c3c9d6' : who === 'boy' ? '#7a4a2b' : '#4a2f27';
  return (
    <svg width={size} height={size} viewBox="0 0 200 200" style={style}>
      <g transform={kid ? 'translate(18 36) scale(0.82)' : undefined}>
        {who === 'rosa' && <path d="M42 90 Q38 22 100 22 Q162 22 158 90 L162 158 L38 158 Z" fill={hair} />}
        {who === 'niece' && <><circle cx={36} cy={92} r={24} fill={hair} /><circle cx={164} cy={92} r={24} fill={hair} /></>}
        <path d="M18 200 Q18 142 100 142 Q182 142 182 200 Z" fill={SHIRT[who]} />
        <rect x={82} y={122} width={36} height={32} rx={14} fill="#eeb98f" />
        {who === 'grandpa' && <><circle cx={48} cy={78} r={19} fill={hair} /><circle cx={152} cy={78} r={19} fill={hair} /></>}
        <circle cx={100} cy={86} r={52} fill="#f7cda6" />
        {who !== 'grandpa' && <path d="M48 84 Q46 28 100 28 Q154 28 152 84 Q134 56 104 58 Q72 56 48 84 Z" fill={hair} />}
        <circle cx={80} cy={86} r={5.5} fill={INK} /><circle cx={120} cy={86} r={5.5} fill={INK} />
        {who === 'grandpa'
          ? <>
            <g fill="none" stroke={INK} strokeWidth={4}><circle cx={80} cy={86} r={16} /><circle cx={120} cy={86} r={16} /><path d="M96 86 H104" /></g>
            <path d="M70 116 Q84 98 100 108 Q116 98 130 116 Q114 122 100 115 Q86 122 70 116 Z" fill={hair} />
          </>
          : <path d="M82 108 Q100 124 118 108" fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />}
      </g>
    </svg>
  );
};

type Dig = [string, number];
const TW = 110, TH = 130, TG = 10;
/** One digit tile. Violet = the first digit of the older person, amber = the second one, wherever it sits. */
const Tile: React.FC<{ x: number; y: number; k: number; d: Dig; tone: 'v' | 'a' | 'g' }> = ({ x, y, k, d, tone }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: TW * k, height: TH * k, boxSizing: 'border-box', borderRadius: 20 * k, background: '#fff', overflow: 'hidden', border: `${5 * k}px solid ${tone === 'v' ? VIO : tone === 'a' ? AMB : GREY}` }}>
      <div style={{ position: 'absolute', inset: 0, background: tone === 'v' ? VT : tone === 'a' ? AT : '#eceef4', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: d[0].length > 1 ? 62 * k : Math.max(48, 88 * k), fontWeight: 900, color: INK }}>
        <span style={{ opacity: ease(f, d[1], 6) }}>{d[0]}</span>
      </div>
    </div>
  );
};
const Plate: React.FC<{ x: number; y: number; k?: number; a: Dig; b: Dig; tones?: ['v' | 'a' | 'g', 'v' | 'a' | 'g'] }> = ({ x, y, k = 1, a, b, tones = ['v', 'a'] }) => (
  <>
    <Tile x={x} y={y} k={k} d={a} tone={tones[0]} />
    <Tile x={x + (TW + TG) * k} y={y} k={k} d={b} tone={tones[1]} />
  </>
);
const PLATE = 2 * TW + TG;

const Arc: React.FC<{ x1: number; x2: number; y: number; bend: number; color: string; start: number; k: number }> = ({ x1, x2, y, bend, color, start, k }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 22);
  if (p <= 0) return null;
  const ang = (Math.atan2(-bend, (x2 - x1) / 2) * 180) / Math.PI;
  return (
    <>
      <path d={`M ${x1} ${y} Q ${(x1 + x2) / 2} ${y + bend} ${x2} ${y}`} pathLength={1} fill="none" stroke={color} strokeWidth={8 * k} strokeDasharray="1 1" strokeDashoffset={1 - p} />
      <path d="M -26 -16 L 2 0 L -26 16 Z" fill={color} opacity={ease(f, start + 16, 5)} transform={`translate(${x2} ${y}) rotate(${ang}) scale(${k})`} />
    </>
  );
};
/** Older person + plate, two arcs that swap the digits, plate + younger person. 1160·k wide, tiles at y, arcs reach 66·k above and below. */
const Pair: React.FC<{ x: number; y: number; k: number; who: [Who, Who]; a?: Dig; b?: Dig; ra?: number; rb?: number; arcs?: number; right?: number }> = ({ x, y, k, who, a = ['?', -99], b = ['?', -99], ra = -99, rb = -99, arcs = -99, right = -99 }) => {
  const f = useCurrentFrame();
  const L = x + 200 * k, R = x + 730 * k, c = (TW / 2) * k, o = (TW * 1.5 + TG) * k;
  return (
    <>
      <Bust who={who[0]} size={180 * k} style={{ position: 'absolute', left: x, top: y - 40 * k }} />
      <Plate x={L} y={y} k={k} a={a} b={b} />
      <div style={{ opacity: ease(f, right, 8) }}>
        <Plate x={R} y={y} k={k} a={[b[0], ra]} b={[a[0], rb]} tones={['a', 'v']} />
      </div>
      <Bust who={who[1]} size={180 * k} style={{ position: 'absolute', left: x + 980 * k, top: y - 40 * k }} />
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        <Arc x1={L + c} x2={R + o} y={y - 8 * k} bend={-116 * k} color={VIO} start={arcs} k={k} />
        <Arc x1={L + o} x2={R + c} y={y + (TH + 8) * k} bend={116 * k} color={AMB} start={arcs + 6} k={k} />
      </svg>
    </>
  );
};

// ---------- question card and choices ----------
const CardBox: React.FC<{ x?: number; y?: number; w: number; sz: number; children: React.ReactNode }> = ({ x = 60, y = 135, w, sz, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 600, lineHeight: 1.35 }}>{children}</div>
);
const QCard: React.FC<{ x?: number; w: number; sz: number; m1?: number; m2?: number }> = ({ x, w, sz, m1 = INF, m2 = INF }) => {
  const mk = (on: number, c: React.ReactNode) => (on >= INF ? <span>{c}</span> : <Mark on={on}>{c}</Mark>);
  return (
    <CardBox x={x} w={w} sz={sz}>
      Grandpa's age is a two-digit number. Swapping its digits gives his grandson's age, and Grandpa is {mk(m1, <><Tex tex="54" size={sz} /> years older</>)}. Next year, Grandpa will be exactly {mk(m2, <><Tex tex="4" size={sz} /> times as old</>)} as his grandson. How old is Grandpa now?
    </CardBox>
  );
};
const VAL = ['60', '71', '72', '82', '93'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; gap?: number; pulses?: number[]; greenAt?: number }> = ({ x, y, size, gap = 22, pulses = [], greenAt = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap, whiteSpace: 'nowrap' }}>
      {VAL.map((v, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const g = i === 1 && f >= greenAt;
        return (
          <div key={v} style={{ background: g ? OK : C.card, color: g ? '#fff' : INK, border: `4px solid ${g ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '4px 28px', fontSize: size, lineHeight: 1.3, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${1 + 0.1 * p})` }}>
            <span style={{ color: g ? '#fff' : VIO }}>{'ABCDE'[i]}</span> {v}{g ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- scenes ----------
const GB: [Who, Who] = ['grandpa', 'boy'];
const RN: [Who, Who] = ['rosa', 'niece'];

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const q = wf(scene, 0, 'how');
  return (
    <>
      <Pair x={148} y={410} k={1.4} who={GB} arcs={wf(scene, 0, 'flip')} right={wf(scene, 0, 'get')} />
      <Label x={274} y={650} size={60}>Grandpa</Label>
      <Label x={1646} y={650} size={60} start={wf(scene, 0, "grandson's")}>Grandson</Label>
      <Label x={148 + 1.4 * (200 + PLATE / 2)} y={720} size={76} color={VIO} start={q}>How old?</Label>
      <div style={{ position: 'absolute', left: 416, top: 398, width: 1.4 * PLATE + 24, height: 1.4 * TH + 24, boxSizing: 'border-box', borderRadius: 40, border: `8px solid ${VIO}`, opacity: ease(f, q, 8) }} />
    </>
  );
};

const Question: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1800} sz={52} m1={wf(scene, 2, 'fifty-four')} m2={wf(scene, 2, 'four times')} />
    <ChoiceRow x={300} y={430} size={60} gap={36} pulses={['sixty', 'seventy-one', 'seventy-two', 'eighty-two', 'ninety-three'].map((w) => wf(scene, 3, w))} />
    <Pair x={438} y={630} k={0.9} who={GB} />
  </>
);

const Asked: SceneComponent = ({ scene }) => {
  const now = wf(scene, 1, 'now'), nx = wf(scene, 1, 'next year');
  return (
    <>
      <QCard w={1290} sz={48} />
      <ChoiceRow x={60} y={480} size={50} />
      <Pair x={200} y={675} k={0.75} who={GB} />
      <Chip x={1600} y={170} center start={wf(scene, 0, 'swap')}>swap digits</Chip>
      <Chip x={1600} y={270} center start={wf(scene, 0, 'fifty-four-year')}>54 years apart</Chip>
      <Label x={1600} y={365} size={58} color={GRN} start={now}>▲ now</Label>
      <Chip x={1600} y={520} center start={wf(scene, 0, 'four times')}><Tex tex={T`4 \times`} size={56} /> as old</Chip>
      <Label x={1600} y={630} size={58} color={GRN} start={nx}>▲ next year</Label>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1290} sz={48} />
    <ChoiceRow x={60} y={480} size={50} />
    <Pair x={200} y={675} k={0.75} who={GB} />
    <Countdown scene={scene} seconds={5} x={1600} y={520} tick={TICK} />
  </>
);

const Nine: React.FC<{ x: number; y: number; start: number; color: string; gone?: number }> = ({ x, y, start, color, gone = INF }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: 84, height: 84, borderRadius: 16, background: color, color: '#fff', fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, start)})`, opacity: gone >= INF ? 1 : 1 - 0.82 * ease(f, gone, 12) }}>9</div>;
};

const Swap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t52 = wf(scene, 0, 'fifty-two'), t25 = wf(scene, 0, 'twenty-five'), get = wf(scene, 0, 'you get');
  const L4 = at(scene, 4), nines5 = wf(scene, 1, 'five nines'), nines2 = wf(scene, 2, 'two nines');
  const cancel = wf(scene, 3, 'gained'), gap = wf(scene, 3, 'three is');
  const ten = wf(scene, 4, 'ten'), one = wf(scene, 4, 'one of'), nine = wf(scene, 5, 'nine');
  const sq = (i: number, y: number, s: number) => (
    <div key={`${y}-${i}`} style={{ position: 'absolute', left: 960 + i * 84, top: y, width: 72, height: 72, borderRadius: 14, background: y < 540 && i > 0 && f >= nine ? RED : VIO, opacity: ease(f, s, 6) }} />
  );
  return (
    <>
      <Win to={t52 - 10}><Pair x={322} y={400} k={1.1} who={GB} arcs={wf(scene, 0, 'swap')} /></Win>
      {f >= t52 - 10 && (
        <Win from={t52 - 10}>
          <Plate x={530} y={230} k={1.2} a={['5', t52]} b={['2', t52]} />
          <Label x={530 + 66} y={392} color={GREY} size={48}>tens</Label>
          <Label x={530 + 210} y={392} color={GREY} size={48}>ones</Label>
        </Win>
      )}
      <Win from={get}>
        <Plate x={1114} y={230} k={1.2} a={['2', t25]} b={['5', t25]} tones={['a', 'v']} />
        <Label x={1114 + 66} y={392} color={GREY} size={48}>tens</Label>
        <Label x={1114 + 210} y={392} color={GREY} size={48}>ones</Label>
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          <path d="M 850 308 H 1040" stroke={INK} strokeWidth={9} />
          <path d="M 1070 308 L 1036 288 V 328 Z" fill={INK} />
        </svg>
      </Win>
      {f >= gap && (
        <div style={{ opacity: ease(f, gap, 8) }}>
          <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}><path d="M 596 218 V 200 H 740 V 218" fill="none" stroke={VIO} strokeWidth={8} /></svg>
          <Label x={668} y={132} color={VIO} size={54}>gap 3</Label>
        </div>
      )}
      <Win from={at(scene, 1)} to={L4}>
        <Eq x={200} y={470} parts={[['50', wf(scene, 1, 'fifty'), VIO], [T`\to`, wf(scene, 1, 'now')], ['5', wf(scene, 1, 'five', 1), VIO]]} />
        <Eq x={600} y={470} parts={[['45', wf(scene, 1, 'forty-five'), RED], [W('lost'), wf(scene, 1, 'lost'), RED]]} />
        <Eq x={200} y={575} parts={[['2', wf(scene, 2, 'two', 1), AMB], [T`\to`, wf(scene, 2, 'now')], ['20', wf(scene, 2, 'twenty'), AMB]]} />
        <Eq x={600} y={575} parts={[['18', wf(scene, 2, 'eighteen'), OK], [W('gained'), wf(scene, 2, 'gained'), OK]]} />
        {[0, 1, 2, 3, 4].map((i) => <Nine key={i} x={1000 + i * 96} y={473} start={nines5 + i * 3} color={RED} gone={i > 2 ? cancel : INF} />)}
        {[3, 4].map((i) => <Nine key={i} x={1000 + i * 96} y={578} start={nines2 + (i - 3) * 3} color={OK} gone={cancel} />)}
        <Eq x={960} y={700} center size={76} parts={[[W('3 nines lost'), wf(scene, 3, 'three nines'), RED]]} />
      </Win>
      <Win from={L4}>
        <Eq x={140} y={470} parts={[[W('tens place:'), ten], [T`10 \times \text{digit}`, ten]]} />
        {Array.from({ length: 10 }, (_, i) => sq(i, 480, ten + i * 2))}
        <Eq x={140} y={575} parts={[[W('ones place:'), one], [T`1 \times \text{digit}`, one]]} />
        {sq(0, 585, one)}
        {f >= at(scene, 5) && <Panel x={360} y={694} w={1200} h={120} color={VIO} start={wf(scene, 5, 'changes')} />}
        <Eq x={960} y={709} center size={72} parts={[[W('change ='), wf(scene, 5, 'changes')], [T`9\;\times`, nine, VIO], [W('gap between digits'), wf(scene, 5, 'gap'), VIO]]} />
      </Win>
    </>
  );
};

const List: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const dw = ['zero', 'one', 'two', 'three'], nw = ['sixty', 'seventy-one', 'eighty-two', 'ninety-three'];
  const stop = wf(scene, 2, 'so'), t4 = wf(scene, 2, 'four');
  const cx = (i: number) => 120 + i * 350;
  return (
    <>
      <Eq x={960} y={125} center size={60} parts={[[W('change ='), -99], [T`9\;\times`, -99, VIO], [W('gap between digits'), -99, VIO]]} />
      <Eq x={960} y={215} center size={84} parts={[['54', wf(scene, 0, 'fifty-four')], [T`= 6 \times 9`, wf(scene, 0, 'six')]]} />
      <Chip x={960} y={325} center start={wf(scene, 0, 'six more')} size={56}>digits 6 apart</Chip>
      {dw.map((w, i) => {
        const s = wf(scene, 1, w);
        return f >= s - 4 && <Win key={w} from={s - 4}><Plate x={cx(i)} y={475} k={1.2} a={[String(6 + i), wf(scene, 1, nw[i])]} b={[String(i), s]} /></Win>;
      })}
      {f >= t4 - 4 && (
        <Win from={t4 - 4}>
          <Plate x={cx(4)} y={475} k={1.2} a={['10', wf(scene, 2, 'ten')]} b={['4', t4]} tones={['g', 'g']} />
          <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
            <path d={`M ${cx(4) - 14} 645 L ${cx(4) + 1.2 * PLATE + 14} 461`} stroke={RED} strokeWidth={14} strokeLinecap="round" opacity={ease(f, stop, 8)} />
          </svg>
          <Label x={cx(4) + 0.6 * PLATE} y={660} color={RED} size={56} start={stop}>stop</Label>
        </Win>
      )}
      <Label x={cx(0)} y={662} center={false} size={52} color={GREY} start={wf(scene, 1, 'second')}>Grandpa's age: the second digit picks the first</Label>
    </>
  );
};

const COL = [200, 390, 720, 910, 1225, 1520];
const ROWY = [335, 439, 543, 647];
const Check: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L6 = at(scene, 6), ny = wf(scene, 0, 'next'), now = wf(scene, 5, 'now');
  const cell = (c: number, r: number, t: string, s: number, color = INK) => (
    <div key={`${c}-${r}-${t}`} style={{ position: 'absolute', left: COL[c], top: ROWY[r] - 42, height: 84, display: 'flex', alignItems: 'center', transform: 'translateX(-50%)', whiteSpace: 'nowrap', opacity: ease(f, s, 6) }}><Tex tex={t} size={64} color={color} /></div>
  );
  const w = (i: number, p: string, n = 0) => wf(scene, i, p, n);
  const four = (r: number, g: string, prod: string, s4: number, sg: number, sp: number, col: string) => (
    <div key={`p${r}`} style={{ position: 'absolute', left: COL[4], top: ROWY[r] - 42, height: 84, display: 'flex', gap: 5, alignItems: 'center', transform: 'translateX(-50%)', whiteSpace: 'nowrap' }}>
      <span style={{ opacity: ease(f, s4, 6) }}><Tex tex={T`4 \times {}`} size={64} /></span>
      <span style={{ opacity: ease(f, sg, 6) }}><Tex tex={g} size={64} /></span>
      <span style={{ marginLeft: 12, opacity: ease(f, sp, 6) }}><Tex tex={`= ${prod}`} size={64} color={col} /></span>
    </div>
  );
  const act = [1, 4, 2, 3].map((l) => at(scene, l)); // row -> its line's start
  const end = [2, 5, 3, 4].map((l) => at(scene, l));
  const small = w(1, 'just');
  return (
    <>
      <Panel x={60} y={280} w={1540} h={422} />
      {ROWY.map((y, r) => <div key={r} style={{ position: 'absolute', left: 74, top: y - 48, width: 1512, height: 96, borderRadius: 18, background: r === 1 && f >= w(4, 'yes') ? 'rgba(33,196,93,0.16)' : VT, opacity: r === 1 ? ease(f, act[1], 8) : ease(f, act[r], 8) * (1 - ease(f, end[r], 8)) }} />)}
      <Label x={295} y={128} size={54}>now</Label>
      {f >= now && <div style={{ position: 'absolute', left: 205, top: 122, width: 180, height: 76, boxSizing: 'border-box', borderRadius: 20, border: `6px solid ${OK}`, opacity: ease(f, now, 8) }} />}
      <Label x={815} y={128} size={54} start={ny}>next year</Label>
      <Label x={COL[4]} y={200} size={50} start={w(1, 'four')}><Tex tex={T`4 \times`} size={56} /> grandson</Label>
      {[0, 1, 2, 3].map((c) => <Bust key={c} who={GB[c % 2]} size={92} style={{ position: 'absolute', left: COL[c] - 46, top: 186, opacity: c > 1 ? ease(f, ny, 8) : 1 }} />)}
      {VAL.filter((v) => v !== '72').map((v, r) => cell(0, r, v, -99))}
      {f < small ? cell(1, 0, '06', w(1, 'zero')) : cell(1, 0, '6', small - 6)}
      {cell(2, 0, '61', w(1, 'sixty-one'))}{cell(3, 0, '7', w(1, 'seven'))}
      {four(0, '7', '28', w(1, 'four'), w(1, 'seven', 1), w(1, 'twenty-eight'), RED)}
      {cell(1, 2, '28', w(2, 'twenty-eight'))}{cell(2, 2, '83', w(2, 'eighty-three'))}{cell(3, 2, '29', w(2, 'twenty-nine'))}
      {four(2, '29', '116', w(2, 'four'), w(2, 'twenty-nine', 1), w(2, 'one hundred'), RED)}
      {cell(1, 3, '39', w(3, 'thirty-nine'))}{cell(2, 3, '94', w(3, 'ninety-four'))}{cell(3, 3, '40', w(3, 'forty'))}
      {four(3, '40', '160', w(3, 'four'), w(3, 'forty', 1), w(3, 'one hundred'), RED)}
      {cell(1, 1, '17', w(4, 'pair'))}{cell(2, 1, '72', w(4, 'seventy-two'))}{cell(3, 1, '18', w(4, 'eighteen'))}
      {four(1, '18', '72', w(4, 'four'), w(4, 'eighteen', 1), w(4, 'seventy-two', 1), OK)}
      <Verdict x={COL[5]} y={ROWY[0]} ok={false} start={w(1, 'no')} />
      <Verdict x={COL[5]} y={ROWY[2]} ok={false} start={w(2, 'no')} />
      <Verdict x={COL[5]} y={ROWY[3]} ok={false} start={w(3, 'no')} />
      <Verdict x={COL[5]} y={ROWY[1]} ok start={w(4, 'yes')} />
      <Confetti x={1755} y={ROWY[1]} start={L6} seed={71} />
      <Badge x={1755} y={ROWY[1]} value="71" start={L6} />
      <ChoiceRow x={300} y={724} size={50} greenAt={L6} />
      <Chime start={lineEnd(scene, 6)} />
    </>
  );
};

/** Bars of one width in two rows: the younger person on top, the older one below. */
const BX = 330;
const Bars: React.FC<{ u: number; who: [Who, Who]; n: number; top: number; bot: number; val: string; vt: number; vb: number }> = ({ u, who, n, top, bot, val, vt, vb }) => {
  const f = useCurrentFrame();
  const bar = (i: number, y: number, s: number, c: string, v: number) => (
    <div key={`${y}-${i}`} style={{ position: 'absolute', left: BX + i * u, top: y, width: u - 8, height: 100, borderRadius: 18, background: c, color: '#fff', fontSize: 60, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, s, 8) }}><span style={{ opacity: ease(f, v, 6) }}>{val}</span></div>
  );
  return (
    <>
      <Bust who={who[1]} size={130} style={{ position: 'absolute', left: 170, top: 230 }} />
      <Bust who={who[0]} size={130} style={{ position: 'absolute', left: 170, top: 380 }} />
      {bar(0, 250, top, VIO, vt)}
      {Array.from({ length: n }, (_, i) => bar(i, 400, bot + i * 4, i === 0 ? VIO : GRN, vb))}
    </>
  );
};
const Gap: React.FC<{ x1: number; x2: number; start: number }> = ({ x1, x2, start }) => {
  const f = useCurrentFrame();
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, start, 8) }} width={1920} height={1080}>
      <path d={`M ${x1 + 6} 392 V 362 H ${x2 - 14} V 392`} fill="none" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
    </svg>
  );
};

const FOUR = <>next year: <Tex tex={T`4 \times`} size={56} /></>;
const CLUES: React.ReactNode[] = ['swap digits', '54 years apart', FOUR];
const Sol2: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4, 5].map((i) => at(scene, i));
  const w = (i: number, p: string, n = 0) => wf(scene, i, p, n);
  const v = w(2, 'eighteen'), fits = w(4, 'every');
  return (
    <>
      <Chip x={BX} y={138} start={w(0, 'next')} color={INK} soft>next year</Chip>
      <Bars u={300} who={GB} n={4} top={w(1, 'one')} bot={w(1, 'four')} val="18" vt={v} vb={v + 10} />
      <Win from={w(0, 'gap')} to={L[2]}><Label x={1080} y={270} size={60} start={w(0, 'fifty-four')}>gap still 54</Label></Win>
      <Gap x1={BX + 300} x2={BX + 1200} start={w(2, 'gap')} />
      <Eq x={1080} y={262} center parts={[[W('3 bars'), w(2, 'three')], ['= 54', w(2, 'fifty-four')]]} />
      <Win from={L[3]} to={L[5]}>
        <Eq x={BX} y={520} parts={[[W('grandson: next year'), w(3, 'next')], ['18', w(3, 'eighteen'), VIO], [W('→ now'), w(3, 'now')], ['17', w(3, 'seventeen'), VIO]]} />
        <Eq x={BX} y={612} parts={[[W('Grandpa now:'), w(3, 'add')], ['17', w(3, 'add'), VIO], [T`+\;54`, w(3, 'fifty-four')], ['= 71', w(3, 'seventy-one'), OK]]} />
      </Win>
      <Win from={L[4]} to={L[5]}>
        <Plate x={BX} y={726} k={0.65} a={['7', L[4]]} b={['1', L[4]]} />
        <Eq x={BX + 190} y={723} parts={[[W('swapped →'), w(4, 'swapped')]]} />
        <Win from={w(4, 'swapped')}><Plate x={BX + 510} y={726} k={0.65} a={['1', w(4, 'seventeen')]} b={['7', w(4, 'seventeen')]} tones={['a', 'v']} /></Win>
      </Win>
      <Win from={L[4]} to={w(5, 'age') - 8}>
        {CLUES.map((t, i) => <Chip key={i} x={1310} y={545 + i * 90} start={fits + i * 3} color={OK} size={48}>✓ {t}</Chip>)}
      </Win>
      <Win from={L[5]}>
        <Label x={BX} y={570} center={false} size={60}>Pick it when you know:</Label>
        <Chip x={BX} y={680} start={w(5, 'age')} size={56}>the age gap</Chip>
        <Chip x={BX + 480} y={680} start={w(5, 'how')} size={56} color={GRN}>how many times as old</Chip>
      </Win>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2, 3].map((i) => at(scene, i));
  const w = (i: number, p: string, n = 0) => wf(scene, i, p, n);
  const test = w(3, 'test'); // straight cut: cards -> 71, no blink between
  return (
    <>
      <Win from={0} to={L[1]}>
        <Panel x={260} y={220} w={1400} h={520} color={RED} />
        <Bust who="grandpa" size={300} style={{ position: 'absolute', left: 330, top: 330 }} />
        <Chip x={760} y={290} start={w(0, 'seventy-two')} color={RED} size={84}>C&nbsp; 72</Chip>
        <Label x={1090} y={318} center={false} size={64} color={RED} start={w(0, 'next')}>his age next year</Label>
        <Label x={760} y={520} center={false} size={64} start={w(0, 'question')}>The question asks:</Label>
        <Label x={1350} y={520} center={false} size={64} color={OK} start={w(0, 'question')}>now</Label>
      </Win>
      {f < test && <Win from={L[1]}>
        {['60', '82', '93'].map((n, i) => {
          const s = w(1, ['sixty', 'eighty-two', 'ninety-three'][i]), x = 80 + i * 600;
          return (
            <div key={n}>
              <Panel x={x} y={170} w={560} h={600} color={RED} start={s} />
              <Label x={x + 280} y={195} size={120} color={RED} start={s}>{n}</Label>
              {CLUES.map((c, j) => {
                const t = j === 2 ? w(2, 'none') : w(1, j ? 'two' : 'first');
                return (
                  <div key={j}>
                    <Verdict x={x + 80} y={425 + j * 125} ok={j < 2} start={t} size={70} />
                    <Label x={x + 135} y={(j === 2 ? 380 : 394) + j * 125} center={false} size={50} start={j === 2 ? w(2, 'next') : t}>{c}</Label>
                  </div>
                );
              })}
            </div>
          );
        })}
      </Win>}
      {f >= test && <>
        <Badge x={560} y={470} value="71" start={test - 12} size={280} />
        {CLUES.map((c, j) => <Chip key={j} x={900} y={285 + j * 135} start={test + 6 + j * 8} color={OK} size={64}>✓ {c}</Chip>)}
      </>}
    </>
  );
};

const VCard: React.FC<{ w: number; sz: number; x: number; y: number; t?: number[] }> = ({ w, sz, x, y, t = [-99, -99, -99, -99] }) => {
  const f = useCurrentFrame();
  return (
    <CardBox x={x} y={y} w={w} sz={sz}>
      {["Swapping the digits of Aunt Rosa's two-digit age gives her niece's age. ", <>Aunt Rosa is <Tex tex="36" size={sz} /> years older. </>, 'Last year, she was exactly twice as old as her niece. ', 'How old is Aunt Rosa now?'].map((c, i) => <span key={i} style={{ opacity: ease(f, t[i], 8) }}>{c}</span>)}
    </CardBox>
  );
};
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <VCard x={120} y={150} w={1680} sz={56} t={[wf(scene, 0, 'swap'), wf(scene, 1, 'thirty-six') - 6, wf(scene, 1, 'last'), wf(scene, 2, 'how')]} />
      <div style={fadeUp(f, 0)}>
        <Pair x={322} y={610} k={1.1} who={RN} arcs={wf(scene, 0, 'swap')} />
      </div>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VCard x={60} y={150} w={1240} sz={54} />
    <Pair x={100} y={660} k={1} who={RN} />
    <Countdown scene={scene} seconds={5} x={1600} y={520} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  const w = (i: number, p: string, n = 0) => wf(scene, i, p, n);
  return (
    <>
      <Chip x={BX} y={138} start={w(0, 'last')} color={INK} soft>last year</Chip>
      <Bars u={480} who={RN} n={2} top={w(0, 'one')} bot={w(0, 'two')} val="36" vt={w(1, 'thirty-six')} vb={w(1, 'thirty-six') + 10} />
      <Win from={0} to={L[1]}><Label x={BX + 720} y={270} size={60} start={w(0, 'thirty-six')}>gap 36</Label></Win>
      <Gap x1={BX + 480} x2={BX + 960} start={w(1, 'gap')} />
      <Eq x={BX + 720} y={262} center parts={[[W('gap'), w(1, 'gap')], ['= 36', w(1, 'gap')]]} />
      <Win from={L[1]} to={L[4]}>
        <Eq x={BX} y={560} parts={[[W('niece: last year'), w(1, 'last')], ['36', w(1, 'thirty-six'), VIO], [W('→ now'), w(1, 'now')], ['37', w(1, 'thirty-seven'), VIO]]} />
        <Eq x={BX} y={690} parts={[[W('Aunt Rosa now:'), w(2, 'add')], ['37', w(2, 'add'), VIO], [T`+\;36`, w(2, 'thirty-six')], ['= 73', L[3], OK]]} />
      </Win>
      <Win from={L[4]}>
        <Pair x={330} y={650} k={1} who={RN} a={['7', L[4]]} b={['3', L[4]]} arcs={w(4, 'becomes')} ra={w(4, 'thirty-seven')} rb={w(4, 'thirty-seven')} />
        <Verdict x={1640} y={715} ok start={w(4, 'thirty-seven') + 14} size={110} />
      </Win>
      <Confetti x={1620} y={370} start={L[3]} seed={73} />
      <Badge x={1620} y={370} value="73" start={L[3]} size={230} />
      <Chime start={lineEnd(scene, 3)} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string) => wf(scene, i, p);
  const clue = w(1, 'last');
  return (
    <>
      <Label x={960} y={170} size={64} color={GREY} start={w(0, 'swap')}>Swap the digits:</Label>
      <Panel x={300} y={270} w={1320} h={170} color={VIO} start={w(0, 'changes')} />
      <Eq x={960} y={310} center size={84} parts={[[W('change ='), w(0, 'changes')], [T`9\;\times`, w(0, 'nine'), VIO], [W('gap between digits'), w(0, 'gap'), VIO]]} />
      <Win to={at(scene, 1)}><Pair x={380} y={600} k={1} who={GB} arcs={w(0, 'swap')} /></Win>
      <Chip x={640} y={580} center start={w(1, 'short')} size={68}>short list</Chip>
      <svg style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, clue - 6, 8) }} width={1920} height={1080}>
        <path d="M 870 632 H 1010" stroke={INK} strokeWidth={9} />
        <path d="M 1042 632 L 1008 612 V 652 Z" fill={INK} />
      </svg>
      <Chip x={1270} y={580} center start={clue} size={68} color={OK}>last clue</Chip>
      <SignOff start={at(scene, 2)} text="See you at the next one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro, question: Question, asked: Asked, try1: Pause,
  'sol1-swap': Swap, 'sol1-list': List, 'sol1-check': Check, sol2: Sol2,
  traps: Traps, variant: Variant, try2: Pause2, 'variant-answer': VarAnswer, recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

/** Thumbnail: the two age plates one above the other, crossing arrows between them. No numbers. */
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={["What's", 'His', <span key="a" style={{ color: VIO }}>Age?</span>]}>
    <div style={{ position: 'relative', width: 620, height: 620 }}>
      <Bust who="grandpa" size={240} style={{ position: 'absolute', left: 0, top: -10 }} />
      <Bust who="boy" size={240} style={{ position: 'absolute', left: 0, top: 380 }} />
      <Plate x={270} y={20} k={1.45} a={['?', -99]} b={['?', -99]} />
      <Plate x={270} y={410} k={1.45} a={['?', -99]} b={['?', -99]} tones={['a', 'v']} />
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={620} height={620}>
        <path d="M 350 222 L 505 370" stroke={VIO} strokeWidth={14} />
        <path d="M 524 222 L 369 370" stroke={AMB} strokeWidth={14} />
        <path d="M -34 -22 L 4 0 L -34 22 Z" fill={VIO} transform="translate(522 386) rotate(43.7)" />
        <path d="M -34 -22 L 4 0 L -34 22 Z" fill={AMB} transform="translate(352 386) rotate(136.3)" />
      </svg>
    </div>
  </ThumbFrame>
);
