import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti } from '../../lib/ui';
import WORDS from './words.json';

export const SLUG = '2026-12-24-jar-three-coins-25';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const INF = 1e9;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const MET = '#7d889c';

/** Scene-relative frame of a spoken phrase in line i (words.json); "five" never matches "twenty-five". */
const wf = (s: Scene, i: number, phrase: string, nth = 0) => {
  const ws = (WORDS as unknown as Record<string, [string, number][]>)[`${s.id}:${i}`];
  const toks = phrase.split(' ');
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t) && seen++ === nth) return s.lines[i].from + ws[k][1];
  }
  throw new Error(`phrase "${phrase}" #${nth} not in line ${i} of ${s.id}`);
};
const from = (s: Scene, i: number) => s.lines[i].from;
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 4;

// ---------- coins ----------
type Kind = 'n' | 'd' | 'q';
const FACE: Record<Kind, { fill: string; rim: string; label: string; k: number }> = {
  n: { fill: '#cdd2db', rim: '#5f6a7d', label: '5', k: 1 },
  d: { fill: '#b9d8f0', rim: '#3a6f9f', label: '10', k: 0.86 },
  q: { fill: '#e3d6ab', rim: '#857035', label: '25', k: 1.15 },
};
const Coin: React.FC<{ x: number; y: number; r?: number; kind: Kind; op?: number; ring?: string; text?: string; scale?: number }> = ({ x, y, r = 48, kind, op = 1, ring, text, scale = 1 }) => {
  const F = FACE[kind];
  const R = r * F.k;
  return (
    <div style={{ position: 'absolute', left: x - R, top: y - R, width: 2 * R, height: 2 * R, borderRadius: '50%', boxSizing: 'border-box', opacity: op, transform: `scale(${scale})`,
      background: `radial-gradient(circle at 34% 30%, #fff8 0%, #fff0 30%), ${F.fill}`, border: `4px solid ${F.rim}`, boxShadow: ring ? `0 0 0 7px ${ring}` : '0 3px 6px rgba(30,40,80,0.2)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: Math.max(48, r * 1.07), letterSpacing: -1, fontWeight: 900, color: F.rim }}>
      {text ?? F.label}
    </div>
  );
};
const Slot: React.FC<{ x: number; y: number; r?: number; start?: number; text?: string }> = ({ x, y, r = 48, start = -99, text = '?' }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, boxSizing: 'border-box', borderRadius: '50%', border: `5px dashed ${MET}`, background: '#fff', opacity: ease(f, start, 8),
      display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: Math.max(48, r), fontWeight: 900, color: MET }}>{text}</div>
  );
};

// ---------- the jar ----------
const JW = 540;
type JarCoin = { id: string; kind: Kind; x: number; y: number };
const jarCoins = (n: number): JarCoin[] => [
  ...Array.from({ length: n }, (_, i): JarCoin => ({ id: `N${i + 1}`, kind: 'n', x: JW / 2 + (i - (n - 1) / 2) * (n === 4 ? 121 : 140), y: 350 })),
  { id: 'D1', kind: 'd', x: 125, y: 160 },
  { id: 'D2', kind: 'd', x: 250, y: 160 },
  { id: 'Q', kind: 'q', x: 395, y: 170 },
];
/** `op` / `ring` / `grow` by coin id; `tags` = frame when the name tags appear. */
const Jar: React.FC<{ x: number; y: number; s?: number; n?: number; tags?: number; op?: Record<string, number>; ring?: Record<string, string>; grow?: Record<string, number> }> = ({ x, y, s = 1, n = 3, tags = INF, op = {}, ring = {}, grow = {} }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: JW, height: 500, transformOrigin: '0 0', transform: `scale(${s})` }}>
      <div style={{ position: 'absolute', left: 0, top: 50, width: JW, height: 450, boxSizing: 'border-box', borderRadius: '90px 90px 70px 70px', background: 'rgba(150, 200, 235, 0.20)', border: '7px solid #9cc3de' }} />
      <div style={{ position: 'absolute', left: 60, top: 14, width: JW - 120, height: 46, boxSizing: 'border-box', borderRadius: 20, background: 'rgba(190, 222, 243, 0.9)', border: '7px solid #9cc3de' }} />
      <div style={{ position: 'absolute', left: 24, top: 130, width: 14, height: 250, borderRadius: 7, background: 'rgba(255,255,255,0.85)' }} />
      {jarCoins(n).map((c) => (
        <div key={c.id} style={{ opacity: op[c.id] ?? 1 }}>
          <Coin x={c.x} y={c.y} r={56} kind={c.kind} ring={ring[c.id]} scale={grow[c.id] ?? 1} />
          {c.kind !== 'q' && <div style={{ position: 'absolute', left: c.x - 60, top: c.y + 56 * FACE[c.kind].k + 5, width: 120, textAlign: 'center', fontSize: 50, lineHeight: 1, fontWeight: 900, color: VIO, opacity: ease(f, tags, 10) }}>{c.id}</div>}
        </div>
      ))}
    </div>
  );
};
const JX = 50, JY = 180; // the jar's place in the working scenes (scale 1)
const bump = (f: number, t: number, len = 28) => (f <= t || f >= t + len ? 1 : 1 + 0.13 * Math.sin((Math.PI * (f - t)) / len));

// ---------- text pieces ----------
const T: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, size = 60, color = C.ink, center = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, transform: center ? 'translateX(-50%)' : undefined, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: 900, color, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>{children}</div>;
};
/** Pieces on one baseline, each fading in on its own frame (space is reserved, so nothing shifts). */
const Eq: React.FC<{ x: number; y: number; parts: [string, number, string?][]; size?: number }> = ({ x, y, parts, size = 64 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'pre', lineHeight: 1.2, fontSize: size, fontWeight: 900 }}>
      {parts.map(([t, s, col], i) => <span key={i} style={{ opacity: ease(f, s, 8), color: col ?? C.ink }}>{t}</span>)}
    </div>
  );
};
const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; soft?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, color, size = 52, soft = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${pop(f, start)})`, transformOrigin: '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', lineHeight: 1.3,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: `4px solid ${color}`, borderRadius: 999, padding: '6px 30px', fontSize: size, fontWeight: 900 }}>{children}</div>
  );
};
/** Stacked fraction centred on (x, y); top, bar and bottom can arrive on different frames. */
const Frac: React.FC<{ x: number; y: number; n: React.ReactNode; d: React.ReactNode; tn?: number; td?: number; tb?: number; size?: number; w?: number; color?: string; cn?: string; cd?: string }> = ({ x, y, n, d, tn = -99, td = tn, tb = tn, size = 58, w = 90, color = C.ink, cn, cd }) => {
  const f = useCurrentFrame();
  const h = size * 1.15;
  const cell: React.CSSProperties = { position: 'absolute', left: x - 500, width: 1000, height: h, textAlign: 'center', fontSize: size, lineHeight: `${h}px`, fontWeight: 900, whiteSpace: 'nowrap' };
  return (
    <>
      <div style={{ ...cell, top: y - h - 5, color: cn ?? color, opacity: ease(f, tn, 8) }}>{n}</div>
      <div style={{ position: 'absolute', left: x - w / 2, top: y - 3, width: w, height: 6, borderRadius: 3, background: color, opacity: ease(f, tb, 8) }} />
      <div style={{ ...cell, top: y + 5, color: cd ?? color, opacity: ease(f, td, 8) }}>{d}</div>
    </>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => <Sequence from={start} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>;

/** A group of coins in a rounded card, coins `gap` apart; names inside the coins. (x, y) = centre-left. */
const GAP = 98;
const Group: React.FC<{ x: number; y: number; ids: string[]; start: number; starts?: number[]; color?: string; dim?: number }> = ({ x, y, ids, start, starts, color = C.line, dim = 1 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y - 62, width: ids.length * GAP + 18, height: 124, boxSizing: 'border-box', borderRadius: 34, border: `5px solid ${color}`, background: '#fff', opacity: ease(f, start, 8) * dim }}>
      {ids.map((id, i) => {
        const t = starts?.[i] ?? start;
        const kind = id[0].toLowerCase() as Kind;
        const cx = 4 + GAP * (i + 0.5);
        return f < t ? <Slot key={i} x={cx} y={57} r={42} /> : <Coin key={i} x={cx} y={57} r={id === 'Q' ? 45 : 48} kind={kind} text={id === 'Q' ? '25' : id === 'N' ? '5' : id} op={ease(f, t, 8)} />;
      })}
    </div>
  );
};
const GOOD = [1, 2, 3].map((k) => ['D1', 'D2', `N${k}`]);

// ---------- question card and choices ----------
const Hi: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => {
  const f = useCurrentFrame();
  return <span style={{ backgroundImage: 'linear-gradient(#c9f2e2, #c9f2e2)', backgroundRepeat: 'no-repeat', backgroundSize: `${ease(f, on, 14) * 100}% 100%`, borderRadius: 8 }}>{children}</span>;
};
const QCard: React.FC<{ x: number; y: number; w: number; start?: number; v?: boolean; m?: number[] }> = ({ x, y, w, start = -99, v = false, m = [INF, INF, INF] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 50, fontWeight: 700, lineHeight: 1.36, textWrap: 'pretty', ...fadeUp(f, start, 8) }}>
      A jar holds <Hi on={m[0]}>{v ? 4 : 3} nickels, 2 dimes and 1 quarter</Hi>. <Hi on={m[1]}>Three coins</Hi> are taken out at random. What is the probability that they are worth <Hi on={m[2]}>exactly {v ? 40 : 25}{'\u00a0'}cents</Hi>?
    </div>
  );
};
const CH: [number, number][] = [[1, 20], [1, 10], [3, 20], [1, 5], [3, 10]];
const ChoiceRow: React.FC<{ x: number; y: number; start?: number; pulses?: number[]; greenAt?: number; redAt?: number[]; strikeAt?: number[] }> = ({ x, y, start = -99, pulses = [], greenAt = INF, redAt = [], strikeAt = [] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, ...fadeUp(f, start, 8) }}>
      {CH.map(([n, d], i) => {
        const pulse = pulses[i] !== undefined && f > pulses[i] && f < pulses[i] + 28;
        const green = i === 2 && f >= greenAt;
        // the red chip is the trap on screen: the last one whose time has come
        const red = redAt[i] !== undefined && f >= redAt[i] && !redAt.some((t, j) => j !== i && t > redAt[i] && f >= t);
        const col = green ? OK : red ? RED : pulse ? VIO : 'transparent';
        return (
          <div key={i} style={{ position: 'absolute', left: i * 238, top: 0, width: 218, height: 146, boxSizing: 'border-box', background: green ? OK : '#fff', border: `5px solid ${col}`, borderRadius: 24, boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>
            <div style={{ position: 'absolute', left: 22, top: 36, fontSize: 48, fontWeight: 900, color: green ? '#fff' : red ? RED : VIO }}>{'ABCDE'[i]}</div>
            <Frac x={130} y={68} n={n} d={d} size={50} w={74} color={green ? '#fff' : C.ink} />
            {green && <div style={{ position: 'absolute', right: -14, top: -26, width: 58, height: 58, borderRadius: 29, background: '#fff', border: `5px solid ${OK}`, boxSizing: 'border-box', color: OK, fontSize: 48, lineHeight: '46px', textAlign: 'center', fontWeight: 900 }}>✓</div>}
            {strikeAt[i] !== undefined && <div style={{ position: 'absolute', left: 10, top: 64, width: 188 * ease(f, strikeAt[i], 10), height: 9, borderRadius: 5, background: RED, transform: 'rotate(-18deg)', transformOrigin: '50% 50%' }} />}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro and question ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Jar x={210} y={180} s={1.2} />
      {[0, 1, 2].map((i) => <Slot key={i} x={1130 + i * 210} y={350} r={86} />)}
      <div style={{ position: 'absolute', left: 1340, top: 520, transform: `translateX(-50%) scale(${pop(f, wf(scene, 0, 'twenty-five'))})`, background: VIO, color: '#fff', borderRadius: 999, padding: '4px 60px', fontSize: 120, fontWeight: 900 }}>25¢?</div>
    </>
  );
};
const QJ = { x: 40, y: 170, s: 0.84 };
const Question: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 22);
  const mix = (a: number, b: number) => a + (b - a) * k;
  const kn = wf(s, 1, 'three nickels'), kd = wf(s, 1, 'two dimes'), kq = wf(s, 1, 'one quarter');
  const over = [0, 1, 2, 3, 4].map((i) => wf(s, 4, ['one over', 'one over', 'three over', 'one over', 'three over'][i], [0, 1, 0, 2, 1][i]));
  return (
    <>
      <Jar x={mix(210, QJ.x)} y={mix(180, QJ.y)} s={mix(1.2, QJ.s)} grow={{ N1: bump(f, kn), N2: bump(f, kn + 5), N3: bump(f, kn + 10), D1: bump(f, kd), D2: bump(f, kd + 5), Q: bump(f, kq) }} />
      <QCard x={530} y={130} w={1340} start={12} m={[kn, wf(s, 2, 'three coins'), wf(s, 3, 'exactly')]} />
      {[0, 1, 2].map((i) => <Slot key={i} x={620 + i * 150} y={550} r={58} start={wf(s, 2, 'three coins') + i * 6} />)}
      <Chip x={1060} y={508} start={wf(s, 3, 'exactly')} color={VIO} size={60}>exactly 25¢</Chip>
      <ChoiceRow x={530} y={660} start={20} pulses={over} />
    </>
  );
};
const Asked: SceneComponent = ({ scene: s }) => {
  const vals: [Kind, string, number, number][] = [['n', '5¢', wf(s, 0, 'nickel'), wf(s, 0, 'five')], ['d', '10¢', wf(s, 0, 'dime'), wf(s, 0, 'ten')], ['q', '25¢', wf(s, 0, 'quarter'), wf(s, 0, 'twenty-five')]];
  const f = useCurrentFrame();
  return (
    <>
      <Jar {...QJ} />
      <QCard x={530} y={130} w={1340} m={[-99, -99, -99]} />
      {vals.map(([k, t, a, b], i) => (
        <div key={k}>
          <Coin kind={k} x={590 + i * 285} y={550} r={52} op={ease(f, a, 8)} />
          <T x={610 + i * 285 + 52 * FACE[k].k} y={516} start={b} size={56}>{t}</T>
        </div>
      ))}
      <Frac x={1610} y={552} n="good groups" d="all groups" tn={wf(s, 1, 'fraction')} td={wf(s, 1, 'all')} size={56} w={350} cn={OK} />
      <ChoiceRow x={530} y={660} />
    </>
  );
};
const Pause: SceneComponent = ({ scene }) => (
  <>
    <Jar {...QJ} />
    <QCard x={530} y={130} w={880} />
    <ChoiceRow x={220} y={660} />
    <Countdown scene={scene} seconds={5} x={1660} y={540} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const ORDERS = [['N1', 'N2', 'D1'], ['N1', 'D1', 'N2'], ['N2', 'N1', 'D1'], ['N2', 'D1', 'N1'], ['D1', 'N1', 'N2'], ['D1', 'N2', 'N1']];
const RX = 660;
const Total: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const six = wf(s, 1, 'six'), five = wf(s, 1, 'five'), four = wf(s, 1, 'four'), mul = wf(s, 1, 'multiplied');
  const tag = wf(s, 0, 'treat');
  const every = wf(s, 0, 'every');
  const grow: Record<string, number> = {};
  jarCoins(3).forEach((c, i) => { grow[c.id] = bump(f, every + i * 5, 20); });
  const g = wf(s, 2, 'each');
  const a = wf(s, 2, 'three times'), b = wf(s, 2, 'two'), c = wf(s, 2, 'one');
  return (
    <>
      <Jar x={JX} y={JY} tags={tag} grow={grow} />
      <T x={RX} y={150} start={wf(s, 0, 'first')} end={from(s, 1)} size={64}>How many groups of 3?</T>
      {[0, 1, 2].map((i) => <Slot key={i} x={RX + 130 + i * 230} y={430} r={95} start={i * 5} />).filter(() => f < from(s, 1))}
      {f >= from(s, 1) && (
        <>
          {[[six, '6', '1st'], [five, '5', '2nd'], [four, '4', '3rd']].map(([t, n, lab], i) => (
            <div key={i} style={{ position: 'absolute', left: RX + i * 190, top: 130, width: 130, textAlign: 'center', opacity: ease(f, from(s, 1), 8) }}>
              <div style={{ height: 96, border: `5px solid ${VIO}`, borderRadius: 24, background: '#fff', fontSize: 72, lineHeight: '92px', fontWeight: 900, boxSizing: 'border-box' }}><span style={{ opacity: ease(f, t as number, 8) }}>{n}</span></div>
              <div style={{ fontSize: 48, lineHeight: 1.2, fontWeight: 800, color: MET }}>{lab}</div>
            </div>
          ))}
          <T x={RX + 160} y={137} start={mul} center size={64}>×</T>
          <T x={RX + 350} y={137} start={mul + 4} center size={64}>×</T>
          <T x={RX + 550} y={132} start={wf(s, 1, 'one hundred')} size={72}>= 120</T>
          <T x={RX + 800} y={142} start={wf(s, 1, 'one hundred') + 10} size={56} color={MET}>in order</T>
        </>
      )}
      {ORDERS.map((ids, i) => <Group key={i} x={RX + (i % 3) * 350} y={380 + Math.floor(i / 3) * 142} ids={ids} start={g + i * 8} />)}
      <Eq x={RX} y={610} parts={[['3', a], [' × 2', b], [' × 1', c], [' = 6 orders', c + 8, VIO]]} />
      <Eq x={RX} y={716} size={72} parts={[['120', from(s, 3)], [' ÷ 6', wf(s, 3, 'six')], [' = 20 groups', wf(s, 3, 'twenty'), OK]]} />
    </>
  );
};

const CaseRow: React.FC<{ y: number; label: string; kinds: Kind[]; ts: number[]; tl: number; tr: number; t0: number; sum: string; good?: boolean; op?: number }> = ({ y, label, kinds, ts, tl, tr, t0, sum, good, op = 1 }) => {
  const f = useCurrentFrame();
  const col = good && f >= tr ? OK : C.ink;
  return (
    <div style={{ opacity: op }}>
      <T x={RX} y={y - 34} start={tl} size={56} color={MET}>{label}</T>
      {kinds.map((k, i) => (
        <div key={i}>
          {f < ts[i] + 8 && <Slot x={RX + 330 + i * 160} y={y} r={48} start={t0} text="" />}
          <Coin kind={k} x={RX + 330 + i * 160} y={y} r={50} op={ease(f, ts[i], 8)} />
          {i > 0 && <T x={RX + 250 + i * 160} y={y - 38} start={ts[i]} center size={60}>+</T>}
        </div>
      ))}
      <T x={RX + 735} y={y - 42} start={tr} size={68} color={col}>= {sum}</T>
    </div>
  );
};
const Hit: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const nk = wf(s, 2, 'nickels'), dm = wf(s, 2, 'dimes');
  const lift = wf(s, 0, 'quarter'), back = nk - 4; // "more than 25¢" stays up for 3 s
  const k = ease(f, lift, 18) - ease(f, back, 18);
  const inJar = f < lift || f >= back + 18;
  const l4 = from(s, 4);
  const both = wf(s, 4, 'both'), n0 = wf(s, 4, 'three nickels');
  const turns = [n0, n0 + 16, n0 + 32];
  const grow: Record<string, number> = { D1: Math.max(bump(f, dm), bump(f, both)), D2: Math.max(bump(f, dm), bump(f, both)) };
  [1, 2, 3].forEach((i) => { grow[`N${i}`] = Math.max(bump(f, nk), bump(f, turns[i - 1], 18)); });
  const y3 = 590 + (190 - 590) * ease(f, l4 + 4, 18);
  const oldRows = 1 - ease(f, l4, 7);
  const tooMuch = wf(s, 1, "that's");
  const n3 = wf(s, 2, 'three nickels'), d1 = wf(s, 3, 'one dime'), n2 = wf(s, 3, 'two nickels'), d2 = wf(s, 3, 'two dimes'), one = wf(s, 3, 'one nickel');
  const three = wf(s, 6, 'three'), twenty = wf(s, 6, 'twenty');
  const chime = lineEnd(s, 6);
  const SX = 850, SY = 370;
  return (
    <>
      <Confetti x={1640} y={400} start={chime} seed={7} />
      <Jar x={JX} y={JY} tags={-99} op={{ Q: inJar ? 1 - 0.7 * ease(f, back + 18, 10) : 0 }} grow={grow} />
      <T x={RX} y={150} start={0} end={back} size={64}>Which groups make 25¢?</T>
      {f < back + 8 && (
        <div style={{ opacity: 1 - ease(f, back, 8) }}>
          <Slot x={SX} y={SY} r={74} start={0} />
          <Slot x={SX + 200} y={SY} r={74} start={0} />
          <Slot x={SX + 400} y={SY} r={74} start={0} />
          <T x={SX} y={470} start={wf(s, 1, 'twenty-five')} center size={64}>25¢</T>
          <T x={SX + 300} y={470} start={wf(s, 1, 'two')} center size={64}>+ 2 more coins</T>
          <Chip x={SX - 80} y={600} start={tooMuch} color={RED} size={64}>more than 25¢</Chip>
        </div>
      )}
      {!inJar && <Coin kind="q" x={JX + 395 + (SX - JX - 395) * k} y={JY + 170 + (SY - JY - 170) * k} r={56} />}
      <Chip x={RX} y={134} start={back + 6} end={l4} color={VIO} soft>only nickels and dimes</Chip>
      {oldRows > 0 && (
        <>
          <CaseRow y={300} t0={back + 8} op={oldRows} label="0 dimes" kinds={['n', 'n', 'n']} tl={wf(s, 2, 'no dimes')} ts={[n3, n3 + 6, n3 + 12]} tr={wf(s, 2, 'fifteen')} sum="15¢" />
          <CaseRow y={445} t0={back + 8} op={oldRows} label="1 dime" kinds={['d', 'n', 'n']} tl={d1} ts={[d1, n2, n2 + 6]} tr={wf(s, 3, 'twenty')} sum="20¢" />
        </>
      )}
      <CaseRow y={y3} t0={back + 8} label="2 dimes" kinds={['d', 'd', 'n']} tl={d2} ts={[d2, d2 + 5, one]} tr={wf(s, 3, 'twenty-five')} sum="25¢" good />
      {GOOD.map((ids, i) => <Group key={i} x={RX + i * 350} y={345} ids={ids} start={i === 0 ? l4 + 20 : turns[i]} starts={i === 0 ? [both, both + 5, n0] : undefined} color={OK} />)}
      <Chip x={RX} y={490} start={wf(s, 5, 'three good')} color={OK} size={60}>3 good groups</Chip>
      <Frac x={1390} y={530} n="good groups" d="all groups" tn={wf(s, 5, 'put')} td={wf(s, 5, 'all')} size={56} w={340} />
      <T x={1590} y={490} start={wf(s, 5, 'probability')} size={64}>=</T>
      <Frac x={1735} y={530} n="3" d="20" tn={three} tb={three} td={twenty} size={88} w={130} color={OK} />
      <ChoiceRow x={RX} y={672} start={wf(s, 5, 'and')} greenAt={wf(s, 7, 'c')} />
      <Chime start={chime} />
    </>
  );
};

// ---------- solution 2 ----------
const OrdRow: React.FC<{ y: number; kinds: Kind[]; tc: number[]; tops: number[]; tn: number[]; td: number[]; tx: number[]; t6: [number, number]; t1: [number, number]; hiTop: number; hiBot: number }> = ({ y, kinds, tc, tops, tn, td, tx, t6, t1, hiTop, hiBot }) => {
  const f = useCurrentFrame();
  const fx = [1060, 1230, 1400];
  return (
    <>
      {kinds.map((k, i) => <Coin key={i} kind={k} x={RX + 60 + i * 108} y={y} r={48} op={ease(f, tc[i], 8)} />)}
      {tops.map((n, i) => (
        <div key={i}>
          <Frac x={fx[i]} y={y} n={n} d={6 - i} tn={tn[i]} td={td[i]} size={56} w={72} cn={f >= hiTop ? OK : C.ink} cd={f >= hiBot ? VIO : C.ink} />
          {i > 0 && <T x={fx[i] - 85} y={y - 36} start={tx[i - 1]} center size={56}>×</T>}
        </div>
      ))}
      <T x={1485} y={y - 36} start={t6[0]} center size={56}>=</T>
      <Frac x={1585} y={y} n="6" d="120" tn={t6[0]} td={t6[1]} size={56} w={110} />
      <T x={1690} y={y - 36} start={t1[0]} center size={56}>=</T>
      <Frac x={1780} y={y} n="1" d="20" tn={t1[0]} td={t1[1]} size={56} w={84} />
    </>
  );
};
const Sol2: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const t3 = wf(s, 1, 'three'), t2 = wf(s, 1, 'two'), t1 = wf(s, 1, 'one');
  const five = wf(s, 1, 'five'), four = wf(s, 1, 'last');
  const l4 = from(s, 4), mult = wf(s, 4, 'multiplies'), top = wf(s, 4, 'top'), bot = wf(s, 4, 'bottom'), all = wf(s, 4, 'all');
  const second = wf(s, 3, 'second'), third = wf(s, 3, 'third');
  const op: Record<string, number> = {};
  const ring: Record<string, string> = {};
  // the coins really leave the jar: 6, then 5, then 4 to choose from
  if (f >= t2 - 8) op.N1 = 0.13;
  if (f >= t1 - 6) op.D1 = 0.13;
  if (f >= l4) { delete op.N1; delete op.D1; }
  if (f >= t3 && f < t2 - 8) ['N1', 'N2', 'N3'].forEach((n) => (ring[n] = OK));
  if (f >= t2 && f < t1 - 6) ['D1', 'D2'].forEach((n) => (ring[n] = OK));
  if (f >= t1 && f < from(s, 2)) ring.D2 = OK;
  const nick = wf(s, 0, 'nickel'), both = wf(s, 0, 'both');
  const eq6 = wf(s, 2, 'six', 1), e120 = wf(s, 2, 'one hundred');
  const hi: { hiTop: number; hiBot: number } = { hiTop: top, hiBot: bot };
  const x5 = from(s, 5);
  const y1 = 375 - 165 * ease(f, wf(s, 3, 'but'), 18); // mid-height while it is the only row
  return (
    <>
      <Jar x={JX} y={JY} tags={-99} op={op} ring={ring} />
      {f < nick + 8 && [0, 1, 2].map((i) => <Slot key={i} x={RX + 60 + i * 108} y={y1} r={46} start={2} />)}
      {f >= nick && f < both + 12 && [1, 2].map((i) => <Slot key={i} x={RX + 60 + i * 108} y={y1} r={46} />)}
      <T x={1050} y={y1 - 36} start={wf(s, 0, 'one')} end={t3} size={56} color={MET}>one coin at a time</T>
      <OrdRow y={y1} kinds={['n', 'd', 'd']} tc={[nick, both, both + 6]} tops={[3, 2, 1]} tn={[t3, t2, t1]} td={[wf(s, 1, 'six'), five, four]} tx={[wf(s, 2, 'times'), wf(s, 2, 'times', 1)]} t6={[eq6, e120]} t1={[wf(s, 3, 'one'), wf(s, 3, 'twenty')]} {...hi} />
      <OrdRow y={375} kinds={['d', 'n', 'd']} tc={[second, second, second]} tops={[2, 3, 1]} tn={[mult, mult, mult]} td={[mult, mult, mult]} tx={[mult, mult]} t6={[all, all]} t1={[all + 10, all + 10]} {...hi} />
      <OrdRow y={540} kinds={['d', 'd', 'n']} tc={[third, third, third]} tops={[2, 1, 3]} tn={[mult + 8, mult + 8, mult + 8]} td={[mult + 8, mult + 8, mult + 8]} tx={[mult + 8, mult + 8]} t6={[all + 4, all + 4]} t1={[all + 14, all + 14]} {...hi} />
      <T x={RX} y={692} start={x5} size={68}>3 ×</T>
      <Frac x={RX + 185} y={732} n="1" d="20" tn={wf(s, 5, 'one')} td={wf(s, 5, 'twenty')} size={64} w={92} />
      <T x={RX + 270} y={692} start={wf(s, 5, 'is')} size={68}>=</T>
      <Frac x={RX + 400} y={732} n="3" d="20" tn={wf(s, 5, 'three', 1)} td={wf(s, 5, 'twenty', 1)} size={64} w={92} color={OK} />
      <Chip x={RX + 510} y={690} start={wf(s, 6, 'following')} color={VIO} soft size={50}>use it if this feels easier</Chip>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const st = [0, from(s, 2) + 4, from(s, 3) + 6, from(s, 5)]; // a few frames late: the line before stays readable for 2 s
  const cur = st.filter((t) => f >= t).length - 1;
  const redAt: number[] = [];
  redAt[0] = st[0]; redAt[1] = st[1]; redAt[3] = st[2]; redAt[4] = st[3];
  const strikeAt: number[] = [];
  strikeAt[0] = from(s, 1); strikeAt[1] = wf(s, 2, 'but'); strikeAt[3] = from(s, 4); strikeAt[4] = from(s, 6);
  const Y0 = 418;
  const any = wf(s, 1, 'any');
  const two = wf(s, 2, 'two');
  const four = wf(s, 3, 'four'), added = wf(s, 3, 'added'), l4 = from(s, 4);
  const six = wf(s, 5, 'six'), l6 = from(s, 6);
  const gx = (i: number) => RX + 30 + i * 330;
  const nick = wf(s, 0, 'nickels');
  return (
    <>
      <Jar x={JX} y={JY} tags={-99} />
      <ChoiceRow x={RX} y={128} redAt={redAt} strikeAt={strikeAt} />
      <div style={{ position: 'absolute', left: RX, top: 300, width: 1200, height: 520, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 34 }} />
      {cur === 0 && (
        <>
          <Group x={gx(0)} y={Y0} ids={['D1', 'D2', 'N']} start={-99} starts={[-99, -99, nick]} color={RED} dim={f >= any ? 0.35 : 1} />
          {f < any && <Frac x={gx(0) + 110} y={Y0 + 220} n="1 way" d="20" tn={wf(s, 0, 'one')} td={wf(s, 0, 'twenty')} size={64} w={210} />}
          <T x={gx(1) + 20} y={Y0 - 38} start={wf(s, 0, 'just')} size={60} color={RED}>“just 1 way”</T>
          {GOOD.map((ids, i) => <Group key={i} x={gx(i)} y={Y0 + 160} ids={ids} start={any + i * 8} color={OK} />)}
          <T x={gx(0)} y={Y0 + 260} start={wf(s, 1, 'three nickels')} size={64} color={OK}>3 nickels, 3 groups</T>
        </>
      )}
      {cur === 1 && (
        <>
          {GOOD.map((ids, i) => <Group key={i} x={gx(i)} y={Y0 + 20} ids={ids} start={i < 2 ? st[1] - 9 : wf(s, 2, 'three nickels')} color={i < 2 ? C.line : OK} />)}
          <Frac x={gx(0) + 110} y={Y0 + 220} n="2 good" d="20" tn={two} td={wf(s, 2, 'twenty')} size={64} w={210} />
          <T x={gx(1) + 30} y={Y0 + 180} start={wf(s, 2, 'three nickels')} size={64} color={OK}>3 nickels, 3 groups</T>
        </>
      )}
      {cur === 2 && (
        <>
          {GOOD.map((ids, i) => <Group key={i} x={gx(i)} y={Y0} ids={ids} start={st[2] - 9} />)}
          {f < l4 + 8 && <Frac x={gx(0) + 110} y={Y0 + 220} n="4 ways" d="20" tn={four} td={wf(s, 3, 'twenty')} size={64} w={210} />}
          <div style={{ opacity: ease(f, added, 8) }}>
            <T x={gx(1) + 70} y={Y0 + 142} start={wf(s, 3, 'added')} end={l4} size={64} color={RED}>+</T>
            <Group x={gx(1) + 160} y={Y0 + 182} ids={['Q']} start={added} color={RED} />
            <T x={gx(1) + 310} y={Y0 + 142} start={added} end={l4} size={60} color={RED}>4th way?</T>
          </div>
          <Slot x={gx(1) + 360} y={Y0 + 182} r={48} start={wf(s, 4, 'three')} />
          <Slot x={gx(1) + 480} y={Y0 + 182} r={48} start={wf(s, 4, 'coins')} />
          <T x={gx(0)} y={Y0 + 270} start={wf(s, 4, 'quarter')} size={60} color={RED}>25¢ already: no room for 2 more</T>
        </>
      )}
      {cur === 3 && (
        <>
          {[1, 2].map((d) => [1, 2, 3].map((n) => <Group key={`${d}${n}`} x={gx(0) + (n - 1) * 235} y={Y0 + (d - 1) * 140} ids={[`N${n}`, `D${d}`]} start={d === 1 && n === 1 ? st[3] - 9 : six + ((d - 1) * 3 + n - 2) * 5} dim={f >= l6 ? 0.35 : 1} />))}
          <Frac x={gx(0) + 880} y={Y0 + 70} n="6" d="20" tn={wf(s, 5, 'six')} td={wf(s, 5, 'twenty')} size={64} w={96} />
          <T x={gx(0) + 880} y={Y0 + 158} start={wf(s, 5, 'times')} center size={56} color={RED}>6 = 3 × 2</T>
          <T x={gx(0)} y={Y0 + 260} start={wf(s, 6, 'one dime')} size={60} color={RED}>1 dime ✗</T>
          <T x={gx(0) + 340} y={Y0 + 260} start={wf(s, 6, 'both')} size={60} color={OK}>both:</T>
          <Group x={gx(0) + 510} y={Y0 + 298} ids={['D1', 'D2']} start={wf(s, 6, 'both')} color={OK} />
          <T x={gx(0) + 750} y={Y0 + 260} start={wf(s, 6, 'one way')} size={60} color={OK}>just 1 way</T>
        </>
      )}
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const kn = wf(s, 0, 'four nickels'), kd = wf(s, 0, 'two dimes'), kq = wf(s, 0, 'one quarter');
  const grow: Record<string, number> = { D1: bump(f, kd), D2: bump(f, kd + 5), Q: bump(f, kq) };
  [1, 2, 3, 4].forEach((i) => { grow[`N${i}`] = bump(f, kn + i * 5); });
  return (
    <>
      <Jar x={JX} y={JY} n={4} grow={grow} />
      <QCard x={RX} y={150} w={1200} v m={[kn, wf(s, 0, 'three coins'), wf(s, 1, 'exactly')]} />
      {[0, 1, 2].map((i) => <Slot key={i} x={RX + 90 + i * 160} y={600} r={62} start={wf(s, 0, 'three coins') + i * 6} />)}
      <Chip x={RX + 540} y={556} start={wf(s, 1, 'exactly')} color={VIO} size={64}>exactly 40¢</Chip>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Jar x={JX} y={JY} n={4} />
    <QCard x={620} y={180} w={780} v />
    <Countdown scene={scene} seconds={5} x={1660} y={540} tick={TICK} />
  </>
);
const VarAnswer: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const td = wf(s, 1, 'two dimes'), tn = wf(s, 1, 'nickel'), t25 = wf(s, 1, 'twenty-five');
  const l1 = from(s, 1), q = wf(s, 2, 'quarter'), nk = wf(s, 2, 'one nickel'), dm = wf(s, 2, 'one dime');
  const n4 = wf(s, 3, 'four'), d2 = wf(s, 3, 'two');
  const chime = lineEnd(s, 4);
  const eight = wf(s, 4, 'eight'), t35 = wf(s, 4, 'thirty-five');
  const CX = (i: number) => RX + 55 + i * 112;
  return (
    <>
      <Confetti x={1700} y={420} start={chime} seed={11} />
      <Jar x={JX} y={JY} n={4} tags={-99} op={{ Q: f >= wf(s, 1, 'without') && f < from(s, 2) ? 0.2 : 1 }} ring={f >= q ? { Q: OK } : {}} />
      <Eq x={RX} y={132} size={62} parts={[['7', from(s, 0)], [' × 6', wf(s, 0, 'six')], [' × 5', wf(s, 0, 'five')], [' = 210', wf(s, 0, 'two hundred')]]} />
      <Eq x={RX + 540} y={132} size={62} parts={[['210', wf(s, 0, 'divide')], [' ÷ 6', wf(s, 0, 'six', 1)], [' = 35 groups', wf(s, 0, 'thirty-five'), VIO]]} />
      {f < l1 && [0, 1, 2].map((i) => <Slot key={i} x={RX + 130 + i * 230} y={430} r={95} start={i * 5} />)}
      {f >= l1 && f < td + 12 && [0, 1, 2].map((i) => <Slot key={i} x={CX(i)} y={284} r={48} start={l1} />)}
      {f >= td + 12 && f < tn + 8 && <Slot x={CX(2)} y={284} r={48} />}
      <Coin kind="d" x={CX(0)} y={284} op={ease(f, td, 8)} />
      <Coin kind="d" x={CX(1)} y={284} op={ease(f, td + 6, 8)} />
      <Coin kind="n" x={CX(2)} y={284} op={ease(f, tn, 8)} />
      <T x={RX + 350} y={246} start={t25} size={62}>= 25¢</T>
      <Chip x={RX + 590} y={244} start={t25 + 10} color={RED} soft>too little</Chip>
      {f >= from(s, 2) && [q, nk, dm].map((t, i) => f < t + 8 && <Slot key={i} x={CX(i)} y={414} r={48} start={from(s, 2)} />)}
      <Coin kind="q" x={CX(0)} y={414} r={46} op={ease(f, q, 8)} />
      <Coin kind="n" x={CX(1)} y={414} op={ease(f, nk, 8)} />
      <Coin kind="d" x={CX(2)} y={414} op={ease(f, dm, 8)} />
      <T x={RX + 370} y={376} start={wf(s, 2, 'fifteen')} size={62}>15¢ left</T>
      <Eq x={RX + 630} y={376} size={62} parts={[['= 5¢', nk], [' + 10¢', dm]]} />
      {[1, 2].map((d) => [1, 2, 3, 4].map((n) => <Group key={`${d}${n}`} x={RX + (n - 1) * 226} y={562 + (d - 1) * 136} ids={[`N${n}`, `D${d}`]} start={(d === 1 ? n4 : d2) + n * 4} color={OK} />))}
      <Eq x={RX + 930} y={490} size={62} parts={[['4', n4], [' × 2', d2], [' = 8', wf(s, 3, 'eight'), OK]]} />
      <Frac x={RX + 1050} y={690} n="8" d="35" tb={wf(s, 3, 'probability')} tn={eight} td={t35} size={96} w={150} color={OK} />
      <Chime start={chime} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const t = wf(s, 1, 'every');
  const even = wf(s, 1, 'even');
  return (
    <>
      <Jar x={JX} y={JY} tags={t} />
      <Frac x={1240} y={280} n="groups that hit the target" d="all groups" tn={wf(s, 0, 'groups')} td={wf(s, 0, 'all')} tb={wf(s, 0, 'divide')} size={68} w={860} cn={OK} />
      {[0, 1, 2].map((i) => (
        <div key={i}>
          <Coin kind="n" x={1000 + i * 240} y={530} r={78} />
          <T x={1000 + i * 240} y={618} start={t + i * 6} center size={60} color={VIO}>{`N${i + 1}`}</T>
        </div>
      ))}
      <T x={1240} y={720} start={even} center size={56}>same look, different coins</T>
      <SignOff start={wf(s, 2, 'see', 1) - 14} text="See you next time!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro, question: Question, asked: Asked, try1: Pause, 'sol1-total': Total, 'sol1-hit': Hit, sol2: Sol2, traps: Traps,
  variant: Variant, try2: Pause2, 'variant-answer': VarAnswer, recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the jar and three empty places. No chosen group, no fraction.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Hit the', <span key="t" style={{ color: RED }}>Target?</span>]}>
    <div style={{ position: 'relative', width: 640, height: 640 }}>
      <Jar x={50} y={0} />
      {[0, 1, 2].map((i) => <Slot key={i} x={170 + i * 150} y={574} r={62} />)}
    </div>
  </ThumbFrame>
);
