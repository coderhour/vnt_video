import { Audio, Sequence, interpolateColors, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { Explainer, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-odd-count-of-odd-factors';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const INF = 1e6;
const ODD = C.primary; // odd factors, squares
const VIO = C.violet; // twos, doubles
const RED = C.red;
const GREY = '#7d8496';

// ---------- word timing ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));

/** Scene-relative frame of a spoken phrase in line i (`skip` words into it, `nth` match). Throws if it isn't there. */
const wf = (s: Scene, i: number, phrase: string, skip = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t) && seen++ === nth) return s.lines[i].from + ws[k + skip][1];
  }
  throw new Error(`phrase "${phrase}" (match ${nth}) not in line ${i} of ${s.id}: ${ws.map((w) => w[0]).join(' ')}`);
};
/** Frame just after the last spoken word of line i. */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- building blocks ----------
const Fade: React.FC<{ x: number; y: number; start: number; out?: number; size?: number; color?: string; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, start, out = INF, size = 52, color = C.ink, style, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (1 - ease(f, out, 10));
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', fontSize: size, fontWeight: 800, lineHeight: 1.25, color, ...style, ...s, opacity: o }}>{children}</div>;
};

const Group: React.FC<{ out?: number; children: React.ReactNode }> = ({ out = INF, children }) => {
  const o = 1 - ease(useCurrentFrame(), out, 10);
  return o <= 0 ? null : <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

/** Parts of one KaTeX row, each fading in at its own frame. */
const Eq: React.FC<{ x: number; y: number; parts: [string, number, string?][]; size?: number; out?: number }> = ({ x, y, parts, size = 60, out = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: size * 0.25, whiteSpace: 'nowrap', opacity: 1 - ease(f, out, 10) }}>
      {parts.map(([t, s, col], i) => (
        <span key={i} style={fadeUp(f, s, 10)}><Tex tex={t} size={size} color={col ?? C.ink} /></span>
      ))}
    </div>
  );
};

const Mk: React.FC<{ x: number; y: number; ok: boolean; start: number; size?: number }> = ({ x, y, ok, start, size = 60 }) => {
  const o = ease(useCurrentFrame(), start, 8);
  if (o <= 0) return null;
  return (
    <svg width={size} height={size} viewBox="0 0 54 54" style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `scale(${0.7 + 0.3 * o})` }}>
      <circle cx={27} cy={27} r={27} fill={ok ? C.green : RED} />
      <path d={ok ? 'M15 28 L24 37 L40 19' : 'M17 17 L37 37 M37 17 L17 37'} stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

type Kind = 'plain' | 'ok' | 'soft' | 'grey' | 'bad' | 'vio';
const KIND: Record<Kind, [string, string]> = {
  plain: [C.card, C.ink], ok: [ODD, '#ffffff'], soft: ['#d3f4e8', '#078a5b'], grey: ['#e6e8ef', '#9aa0b0'], bad: [RED, '#ffffff'], vio: [VIO, '#ffffff'],
};
/** A number tile; `to` = later colour changes. */
const Num: React.FC<{ x: number; y: number; start: number; kind?: Kind; to?: [number, Kind][]; strike?: number; out?: number; w?: number; h?: number; size?: number; children: React.ReactNode }> = ({ x, y, start, kind = 'plain', to = [], strike = INF, out = INF, w = 110, h = 84, size = 52, children }) => {
  const f = useCurrentFrame();
  let [bg, fg] = KIND[kind];
  let pulse = 0;
  for (const [t, k] of to) {
    const p = ease(f, t, 10);
    bg = interpolateColors(p, [0, 1], [bg, KIND[k][0]]);
    fg = interpolateColors(p, [0, 1], [fg, KIND[k][1]]);
    if (k !== 'grey') pulse = Math.max(pulse, 4 * p * (1 - p));
  }
  const s = fadeUp(f, start, 10);
  const o = (s.opacity as number) * (1 - ease(f, out, 10));
  if (o <= 0) return null;
  const sk = ease(f, strike, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: 18, background: bg, color: fg, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.09)', opacity: o, transform: `${s.transform} scale(${1 + 0.12 * pulse})` }}>
      {children}
      {sk > 0 && <div style={{ position: 'absolute', left: 8, top: '46%', height: 8, width: (w - 16) * sk, background: RED, borderRadius: 4, transform: 'rotate(-12deg)' }} />}
    </div>
  );
};

const Boxed: React.FC<{ x: number; y: number; start: number; size?: number; children: React.ReactNode }> = ({ x, y, start, size = 54, children }) => (
  <Fade x={x} y={y} start={start} size={size} style={{ border: `6px solid ${ODD}`, borderRadius: 22, padding: '6px 28px', background: '#e3f7ef' }}>{children}</Fade>
);

const Tag: React.FC<{ x: number; y: number; start: number; color: string; size?: number; children: React.ReactNode }> = ({ x, y, start, color, size = 50, children }) => (
  <Fade x={x} y={y} start={start} size={size} color="#fff" style={{ background: color, borderRadius: 999, padding: '4px 32px', fontWeight: 900 }}>{children}</Fade>
);

const Pop: React.FC<{ x: number; y: number; start: number; size?: number; color?: string; children: React.ReactNode }> = ({ x, y, start, size = 84, color = ODD, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 10);
  if (p <= 0) return null;
  const s = 1 + 0.25 * Math.sin(Math.min(1, (f - start) / 16) * Math.PI);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: size, height: size, borderRadius: '50%', background: color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: Math.max(50, size * 0.55), fontWeight: 900, opacity: p, transform: `scale(${p * s})`, boxShadow: '0 8px 24px rgba(30,40,80,0.18)' }}>{children}</div>
  );
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
);

// ---------- question card, choices ----------
const QCard: React.FC<{ y?: number; w?: number; size?: number; max?: number; marks?: [number, number, number]; start?: number }> = ({ y = 130, w = 1720, size = 50, max = 100, marks = [INF, INF, INF], start = -30 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 100, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 40px', fontSize: size, fontWeight: 600, lineHeight: 1.4, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, start) }}>
      For how many whole numbers <Tex tex="n" size={size * 1.08} /> <Mark on={marks[0]}>from <Tex tex="1" size={size} /> to <Tex tex={`${max}`} size={size} /></Mark> is the <Mark on={marks[1]}>number of odd positive factors</Mark> of <Tex tex="n" size={size * 1.08} /> an <Mark on={marks[2]}>odd number</Mark>?
    </div>
  );
};

const VALS = [5, 10, 14, 17, 20];
const ChoiceRow: React.FC<{ y: number; start?: number; pulses?: number[]; size?: number; step?: number }> = ({ y, start = -30, pulses = [], size = 54, step = 200 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {VALS.map((v, i) => {
        const p = pulses[i] === undefined ? 0 : ease(f, pulses[i], 6) * (1 - ease(f, pulses[i] + 18, 10));
        const s = fadeUp(f, start + i * 3, 10);
        return (
          <div key={v} style={{ position: 'absolute', left: 100 + i * step, top: y, width: step - 22, height: 88, borderRadius: 18, background: C.card, display: 'flex', gap: 14, alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 800, boxShadow: `0 4px 14px rgba(30,40,80,0.07), 0 0 0 ${5 * p}px ${VIO}`, opacity: s.opacity, transform: `${s.transform} scale(${1 + 0.1 * p})` }}>
            <span style={{ color: C.muted, fontSize: 48 }}>{'ABCDE'[i]}</span>{v}
          </div>
        );
      })}
    </>
  );
};

const Goal: React.FC<{ y: number; at: [number, number, number, number] }> = ({ y, at }) => {
  const f = useCurrentFrame();
  return (
    <Fade x={100} y={y} start={at[0]} size={54} style={{ border: `6px solid ${VIO}`, borderRadius: 22, padding: '6px 28px', background: '#efecff' }}>
      count of odd factors = {['1,', '3,', '5, …'].map((t, i) => <span key={t} style={{ color: VIO, fontWeight: 900, marginLeft: 10, opacity: ease(f, at[i + 1], 8) }}>{t}</span>)}
    </Fade>
  );
};

// ---------- pairing arcs ----------
type Link = { a: number; b: number; start: number; label?: string };
/** Factors in a row: an arc joins two partners (a ≠ b), a loop marks a factor that is its own partner (a = b). */
const Pairs: React.FC<{ xs: number[]; y: number; vals: number[]; nodeAt: number; links: Link[] }> = ({ xs, y, vals, nodeAt, links }) => {
  const f = useCurrentFrame();
  const top = y - 48;
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        {links.map(({ a, b, start }, k) => {
          const dash = { pathLength: 1, fill: 'none', stroke: a === b ? VIO : ODD, strokeWidth: 8, strokeDasharray: 1, strokeDashoffset: 1 - ease(f, start, 20), opacity: f < start ? 0 : 1 };
          const d = xs[b] - xs[a];
          return a === b ? <circle key={k} cx={xs[a]} cy={top - 30} r={34} {...dash} /> : <path key={k} d={`M ${xs[a]} ${top} Q ${(xs[a] + xs[b]) / 2} ${top - d * 0.55} ${xs[b]} ${top}`} {...dash} />;
        })}
        {xs.map((x, i) => (
          <g key={x} opacity={ease(f, nodeAt + i * 4, 10)}>
            <circle cx={x} cy={y} r={46} fill={C.card} stroke={ODD} strokeWidth={6} />
            <text x={x} y={y + 3} fontSize={54} fontWeight={900} textAnchor="middle" dominantBaseline="middle" fill={C.ink}>{vals[i]}</text>
          </g>
        ))}
      </svg>
      {links.map(({ a, b, start, label }, k) => label && (
        <Fade key={k} x={(xs[a] + xs[b]) / 2 - 150} y={a === b ? y + 50 : top - (xs[b] - xs[a]) * 0.275 - 78} start={start + 8} style={{ width: 300, textAlign: 'center' }}>
          <Tex tex={label} size={56} color={a === b ? VIO : C.ink} />
        </Fade>
      ))}
    </>
  );
};

// ---------- scenes ----------
const D60 = [1, 2, 3, 4, 5, 6, 10, 12, 15, 20, 30, 60];

const Intro: SceneComponent = ({ scene: s }) => {
  const t12 = wf(s, 0, 'twelve');
  const t4 = wf(s, 0, 'four');
  return (
    <>
      <div style={{ position: 'absolute', left: 340, top: 140, width: 1240, height: 670, background: C.card, borderRadius: 36, boxShadow: '0 8px 30px rgba(30,40,80,0.08)' }} />
      <Fade x={340} y={150} start={-30} size={150} style={{ width: 1240, textAlign: 'center', fontWeight: 900 }}>60</Fade>
      {D60.map((d, i) => (
        <Num key={d} x={430 + (i % 6) * 180} y={370 + Math.floor(i / 6) * 135} w={160} h={110} size={66} start={t12 + i * 3} kind="plain" to={d % 2 ? [[t4 + i * 2, 'soft']] : [[t4, 'grey']]}>{d}</Num>
      ))}
      <Fade x={560} y={680} start={t12} size={64}>12 factors</Fade>
      <Tag x={1030} y={674} start={t4 + 6} color={ODD} size={64}>4 odd</Tag>
    </>
  );
};

const Question: SceneComponent = ({ scene: s }) => (
  <>
    <QCard y={170} size={70} start={0} marks={[wf(s, 1, 'from one to one hundred'), wf(s, 2, 'number of odd'), wf(s, 2, 'an odd number')]} />
    <ChoiceRow y={600} size={64} step={260} start={8} pulses={['a is five', 'b is ten', 'c is fourteen', 'd is seventeen', 'e is twenty'].map((p) => wf(s, 3, p))} />
  </>
);

const Asked: SceneComponent = ({ scene: s }) => {
  const at6 = ['two three and six', 'three and six', 'six'].map((p, i) => wf(s, 0, p, 0, i === 2 ? 1 : 0));
  const chips = [wf(s, 0, 'four one two', 1), ...at6];
  return (
    <>
      <QCard />
      <ChoiceRow y={368} />
      <Fade x={100} y={490} start={wf(s, 0, 'six')} size={76} style={{ fontWeight: 900 }}>6</Fade>
      {[1, 2, 3, 6].map((d, i) => (
        <Num key={d} x={230 + i * 130} y={496} start={chips[i]} to={d % 2 ? [[wf(s, 1, d === 1 ? 'one' : 'three'), 'ok']] : [[wf(s, 1, 'one'), 'grey']]}>{d}</Num>
      ))}
      <Fade x={800} y={505} start={wf(s, 1, 'two odd factors')} color={ODD}>2 odd factors</Fade>
      <Fade x={1130} y={505} start={wf(s, 1, 'an even count')}>: even count</Fade>
      <Mk x={1500} y={508} ok={false} start={wf(s, 1, 'six is out', 2)} />
      <Goal y={660} at={[wf(s, 2, 'count of odd'), wf(s, 2, 'one of them'), wf(s, 2, 'or three', 1), wf(s, 2, 'or five', 1)]} />
    </>
  );
};

const Pause1: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1160} size={58} />
    <ChoiceRow y={510} />
    <Goal y={680} at={[-30, -30, -30, -30]} />
    <Countdown scene={scene} seconds={5} x={1560} y={600} tick={TICK} />
  </>
);

const OddPart: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const t36 = wf(s, 0, 'thirty six');
  const three = wf(s, 0, 'three of them');
  const green: Record<number, number> = { 1: wf(s, 0, 'are one three', 1), 3: wf(s, 0, 'one three', 1), 9: wf(s, 0, 'nine') };
  const split = wf(s, 1, 'four times nine');
  const away = wf(s, 1, 'take out');
  const p = ease(f, away, 24);
  const out = wf(s, 1, 'nine is left');
  return (
    <>
      <Fade x={100} y={134} start={t36} size={84} style={{ fontWeight: 900 }}>36</Fade>
      {[1, 2, 3, 4, 6, 9, 12, 18, 36].map((d, i) => (
        <Num key={d} x={270 + i * 130} y={145} start={t36 + 4 + i * 3} to={d % 2 ? [[green[d], 'ok']] : [[wf(s, 0, 'odd factors'), 'grey']]}>{d}</Num>
      ))}
      <Fade x={270} y={255} start={three} color={ODD}>3 odd factors</Fade>
      <Mk x={620} y={257} ok start={wf(s, 0, 'it counts')} />
      {/* 36 = 4 × 9, then the 4 leaves */}
      <div style={{ opacity: 1 - p }}>
        <Eq x={100} y={385} size={84} parts={[['36', wf(s, 1, 'thirty six')], ['=', split]]} />
        <Eq x={490} y={385} size={84} parts={[['\\times', split]]} />
      </div>
      <div style={{ position: 'absolute', left: 1040 * p, top: 130 * Math.min(1, 8 * p, 8 * (1 - p)) }}>{/* dips under the 9 on its way out */}
        <Num x={350} y={385} w={120} h={100} size={64} kind="vio" start={split}>4</Num>
      </div>
      <Fade x={1540} y={402} start={away + 20} color={VIO}>= 2 × 2</Fade>
      <Num x={580} y={385} w={120} h={100} size={64} kind="ok" start={wf(s, 1, 'times nine', 1)}>9</Num>
      <Fade x={730} y={402} start={out} out={s.lines[2].from}>is left</Fade>
      <Fade x={730} y={402} start={wf(s, 2, 'odd part')} color={ODD}>= the odd part of 36</Fade>
      <Fade x={100} y={550} start={wf(s, 2, 'an odd factor')}>odd factor: no twos inside</Fade>
      <Fade x={800} y={539} start={wf(s, 2, 'so it must')}><Tex tex="\to" size={56} /> it goes into <span style={{ color: ODD }}>9</span></Fade>
      <Boxed x={100} y={690} start={wf(s, 3, 'the odd factors')} size={62}>odd factors of <Tex tex="n" size={66} /> = factors of its odd part</Boxed>
    </>
  );
};

const PairsScene: SceneComponent = ({ scene: s }) => {
  const t15 = wf(s, 2, 'fifteen');
  return (
    <>
      <Fade x={100} y={134} start={0} color={ODD}>Factors of 9</Fade>
      <Pairs xs={[300, 560, 820]} y={520} vals={[1, 3, 9]} nodeAt={6} links={[
        { a: 0, b: 2, start: wf(s, 1, 'one goes with nine'), label: '1 \\times 9 = 9' },
        { a: 1, b: 1, start: wf(s, 1, 'three goes with itself'), label: '3 \\times 3 = 9' },
      ]} />
      <Fade x={310} y={644} start={wf(s, 1, 'three factors')} color={ODD}>3 factors: odd count</Fade>
      <Fade x={950} y={134} start={t15} color={GREY}>Factors of 15</Fade>
      <Pairs xs={[1080, 1300, 1520, 1740]} y={520} vals={[1, 3, 5, 15]} nodeAt={t15} links={[
        { a: 0, b: 3, start: wf(s, 2, 'one goes with fifteen'), label: '1 \\times 15 = 15' },
        { a: 1, b: 2, start: wf(s, 2, 'three goes with five'), label: '3 \\times 5 = 15' },
      ]} />
      <Fade x={1150} y={644} start={wf(s, 2, 'all in pairs')} color={GREY}>all in pairs: even count</Fade>
      <Fade x={100} y={740} start={wf(s, 3, 'only a perfect square')} out={s.lines[4].from - 6}>Its own partner? <span style={{ color: VIO }}>Only in a perfect square.</span></Fade>
      <Boxed x={100} y={722} start={wf(s, 4, 'n counts')}><Tex tex="n" size={58} /> counts exactly when its odd part is a perfect square</Boxed>
    </>
  );
};

const RY = (r: number) => 132 + r * 100;
const CX = (k: number) => 100 + k * 190;
const Count: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const h = [wf(s, 0, 'are one', 1), wf(s, 0, 'nine'), wf(s, 0, 'twenty five'), wf(s, 0, 'forty nine'), wf(s, 0, 'eighty one')];
  const dbl = wf(s, 2, 'keep doubling');
  const rows: { nums: number[]; at: number[]; badge: number }[] = [
    { nums: [1, 2, 4, 8, 16, 32, 64], at: ['two four', 'four eight', 'eight sixteen', 'sixteen', 'thirty two', 'sixty four'].map((p) => wf(s, 3, p)), badge: wf(s, 3, 'seven numbers') },
    { nums: [9, 18, 36, 72], at: ['eighteen', 'thirty six', 'seventy two'].map((p) => wf(s, 4, p)), badge: wf(s, 4, 'four numbers') },
    { nums: [25, 50, 100], at: ['fifty', 'one hundred'].map((p) => wf(s, 5, p)), badge: wf(s, 5, 'three numbers') },
    { nums: [49, 98], at: [wf(s, 6, 'ninety eight')], badge: wf(s, 6, 'two numbers') },
    { nums: [81], at: [], badge: wf(s, 6, 'is alone', 1) },
  ];
  const t2 = s.lines[2].from;
  const big = wf(s, 6, 'too big');
  const ans = wf(s, 8, 'seventeen');
  return (
    <>
      {rows.map((r, i) => (
        <div key={i}>
          <Eq x={230} y={RY(i) + 4} size={58} parts={[[`= ${2 * i + 1}^2`, h[i], ODD]]} out={t2} />
          {r.nums.map((n, k) => <Num key={n} x={CX(k)} y={RY(i)} start={k ? r.at[k - 1] : h[i]} kind={k ? 'vio' : 'ok'} size={n > 99 ? 48 : 52}>{n}</Num>)}
          {r.nums.map((n, k) => (k === 0 || k < r.nums.length - 1) && <Fade key={n} x={CX(k) + 118} y={RY(i) + 10} start={k ? r.at[k - 1] + 6 : dbl + i * 4} size={48} color={VIO}>×2</Fade>)}
          <Pop x={1500} y={RY(i)} start={r.badge} color={C.ink}>{r.nums.length}</Pop>
        </div>
      ))}
      <Num x={CX(1)} y={RY(4)} start={big} strike={big + 12} kind="grey" size={48}>162</Num>
      <Eq x={100} y={RY(5) + 4} size={58} parts={[['11^2', wf(s, 1, 'eleven squared')], ['= 121', wf(s, 1, 'one hundred twenty one')], ['> 100', wf(s, 1, 'too big'), RED]]} out={t2} />
      {f < t2 && <Mk x={620} y={RY(5) + 8} ok={false} start={wf(s, 1, 'too big')} />}
      <Eq x={100} y={692} size={84} parts={[['7', wf(s, 7, 'seven')], ['+\\,4', wf(s, 7, 'four')], ['+\\,3', wf(s, 7, 'three')], ['+\\,2', wf(s, 7, 'two')], ['+\\,1', wf(s, 7, 'one')], ['=', wf(s, 7, 'altogether')]]} />
      <Pop x={960} y={664} start={ans} size={160} color={C.green}>17</Pop>
      <Tag x={1170} y={700} start={wf(s, 8, 'choice d')} color={C.green} size={64}>Choice D</Tag>
      <Confetti x={1040} y={744} start={ans} seed={11} />
      <Chime start={lineEnd(s, 8)} />
    </>
  );
};

const Sol2: SceneComponent = ({ scene: s }) => {
  const t4 = s.lines[4].from;
  const way = wf(s, 4, 'all the way');
  const sqAt = (k: number) => (k === 1 ? wf(s, 4, 'one squared') : k === 2 ? wf(s, 4, 'two squared') : k === 10 ? wf(s, 4, 'ten squared') : way + (k - 3) * 3);
  return (
    <>
      <Group out={t4 - 6}>
        <Eq x={140} y={140} size={76} parts={[['n =', wf(s, 0, 'each n', 1)], ['\\text{odd square}', wf(s, 0, 'odd square'), ODD], ['\\times \\text{ some twos}', wf(s, 0, 'some twos'), VIO]]} />
        <Fade x={1300} y={156} start={wf(s, 0, 'maybe none')} color={GREY}>(maybe none)</Fade>
        <Eq x={140} y={300} size={76} parts={[['4 \\times 9', wf(s, 1, 'four times nine')], ['= 6^2', wf(s, 1, 'six squared'), ODD]]} />
        <Eq x={140} y={420} size={60} parts={[['4 = 2 \\times 2', wf(s, 1, 'four times nine')]]} />
        <Fade x={490} y={424} start={wf(s, 1, 'four times nine')} color={VIO}>even: 2 twos</Fade>
        <Tag x={140} y={530} start={wf(s, 1, 'six squared')} color={ODD}>a square</Tag>
        <Eq x={1000} y={300} size={76} parts={[['8 \\times 9', wf(s, 2, 'eight times nine')], ['= 2 \\times 6^2', wf(s, 2, 'two times six'), VIO]]} />
        <Eq x={1000} y={420} size={60} parts={[['8 = 2 \\times 2 \\times 2', wf(s, 2, 'eight times nine')]]} />
        <Fade x={1470} y={424} start={wf(s, 2, 'eight times nine')} color={VIO}>odd: 3 twos</Fade>
        <Tag x={1000} y={530} start={wf(s, 2, 'two times six')} color={VIO}>twice a square</Tag>
        <Mk x={440} y={536} ok start={wf(s, 3, 'every square')} />
        <Mk x={1440} y={536} ok start={wf(s, 3, 'twice a square')} />
        <Boxed x={140} y={690} start={wf(s, 3, 'take out')} size={58}>take out the twos <Tex tex="\to" size={58} /> an odd square is left</Boxed>
      </Group>
      <Tag x={100} y={134} start={wf(s, 4, 'squares')} color={ODD}>squares</Tag>
      {Array.from({ length: 10 }, (_, i) => i + 1).map((k) => (
        <Num key={k} x={100 + ((k - 1) % 5) * 145} y={240 + Math.floor((k - 1) / 5) * 105} w={128} h={90} kind="ok" start={sqAt(k)}><Tex tex={`${k}^2`} size={56} /></Num>
      ))}
      <Fade x={100} y={465} start={wf(s, 4, "that's ten")} size={68} color={ODD}>10 squares</Fade>
      <Tag x={1010} y={134} start={wf(s, 5, 'twice a square')} color={VIO}>twice a square</Tag>
      <Eq x={1010} y={232} parts={[['2k^2 \\le 100', wf(s, 5, 'two times k')]]} />
      <Eq x={1370} y={232} parts={[['\\to\\; k^2 \\le 50', wf(s, 5, 'so k squared')]]} />
      <Eq x={1010} y={318} parts={[['7^2', wf(s, 6, 'seven squared')], ['= 49', wf(s, 6, 'forty nine')]]} />
      <Mk x={1290} y={324} ok start={wf(s, 6, 'forty nine') + 10} />
      <Eq x={1420} y={318} parts={[['k = 1 \\text{ to } 7', wf(s, 6, 'so there are'), VIO]]} />
      <Eq x={1010} y={398} parts={[['8^2', wf(s, 6, 'eight squared')], ['= 64', wf(s, 6, 'sixty four'), RED]]} />
      <Mk x={1290} y={404} ok={false} start={wf(s, 6, 'too big')} />
      <Fade x={1010} y={485} start={wf(s, 6, 'seven doubles')} size={68} color={VIO}>7 doubles</Fade>
      <Fade x={100} y={605} start={wf(s, 7, 'squares')} color={ODD}>even number of twos</Fade>
      <Fade x={1010} y={605} start={wf(s, 7, 'doubles')} color={VIO}>odd number of twos</Fade>
      <Fade x={630} y={605} start={wf(s, 7, 'no number')} style={{ width: 340, textAlign: 'center' }}>no overlap</Fade>
      <Eq x={100} y={715} size={84} parts={[['10 + 7', wf(s, 8, 'ten plus seven')], ['= 17', wf(s, 8, 'seventeen'), ODD]]} />
      <Mk x={645} y={733} ok start={wf(s, 8, 'again')} size={68} />
      <Tag x={1010} y={728} start={wf(s, 8, 'pick this way')} color={C.ink}>best for a big range</Tag>
    </>
  );
};

const TrapCard: React.FC<{ x: number; y: number; start: number; head: string; children: React.ReactNode }> = ({ x, y, start, head, children }) => {
  const p = ease(useCurrentFrame(), start, 12);
  if (p <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 870, height: 344, boxSizing: 'border-box', background: C.card, border: `6px solid ${RED}`, borderRadius: 28, opacity: p, transform: `translateY(${(1 - p) * 30}px)` }}>
      <div style={{ position: 'absolute', left: 24, top: 16, background: RED, color: '#fff', borderRadius: 999, padding: '2px 28px', fontSize: 48, fontWeight: 900 }}>{head}</div>
      {children}
    </div>
  );
};

const Traps: SceneComponent = ({ scene: s }) => {
  const t18 = wf(s, 0, 'eighteen');
  const same = wf(s, 0, 'same odd factors');
  return (
    <>
      <TrapCard x={70} y={128} start={0} head="A · 5">
        <Fade x={260} y={20} start={wf(s, 0, 'only the odd')} color={RED}>only the odd squares</Fade>
        {[1, 9, 25, 49, 81].map((n, i) => <Num key={n} x={24 + i * 122} y={108} start={wf(s, 0, 'odd squares') + i * 3} kind="ok">{n}</Num>)}
        <Num x={24} y={218} start={t18} kind="vio">18</Num>
        <Fade x={156} y={228} start={same}>has 1, 3, 9, same as</Fade>
        <Num x={656} y={218} start={wf(s, 0, 'nine')} kind="ok">9</Num>
      </TrapCard>
      <TrapCard x={980} y={128} start={s.lines[1].from} head="B · 10">
        <Fade x={290} y={20} start={wf(s, 2, 'only the squares')} color={RED}>only the squares</Fade>
        <Num x={24} y={108} w={320} start={wf(s, 1, 'all the factors')} strike={wf(s, 1, 'not just')} kind="grey">all factors</Num>
        <Num x={374} y={108} w={330} start={wf(s, 1, 'not just')} kind="ok">odd factors</Num>
        <Fade x={30} y={228} start={wf(s, 2, 'two has', 0)}>2:</Fade>
        <Num x={100} y={218} start={wf(s, 2, 'two factors')} to={[[wf(s, 2, 'just one'), 'ok']]}>1</Num>
        <Num x={226} y={218} start={wf(s, 2, 'two factors') + 4} to={[[wf(s, 2, 'just one'), 'grey']]}>2</Num>
        <Fade x={362} y={228} start={wf(s, 2, 'just one')} color={ODD}>1 odd factor</Fade>
        <Mk x={690} y={230} ok start={wf(s, 2, 'two counts')} />
      </TrapCard>
      <TrapCard x={70} y={488} start={s.lines[3].from} head="C · 14">
        <Fade x={30} y={122} start={wf(s, 3, 'squares')}>squares stop at <Tex tex="7^2" size={56} /></Fade>
        <Mk x={520} y={132} ok={false} start={wf(s, 3, 'seven squared') + 10} />
        <Fade x={600} y={122} start={wf(s, 3, 'seven squared') + 16} color={ODD}><Tex tex="10^2" size={56} color={ODD} /> fits</Fade>
        <Fade x={30} y={216} start={wf(s, 3, 'doubles')}>doubles stop at <Tex tex="7^2" size={56} /></Fade>
        <Eq x={330} y={12} parts={[['7 + 7 = 14', wf(s, 3, 'seven squared'), RED]]} />
      </TrapCard>
      <TrapCard x={980} y={488} start={s.lines[4].from} head="E · 20">
        <Fade x={30} y={98} start={wf(s, 4, 'ran both')}>squares stop at <Tex tex="10^2" size={56} /></Fade>
        <Fade x={30} y={170} start={wf(s, 4, 'ran both')}>doubles stop at <Tex tex="10^2" size={56} /></Fade>
        <Mk x={560} y={176} ok={false} start={wf(s, 4, 'but twice')} />
        <Eq x={330} y={12} parts={[['10 + 10 = 20', wf(s, 4, 'ten squared'), RED]]} />
        <Eq x={30} y={248} parts={[['2 \\times 10^2', wf(s, 4, 'twice ten')], ['= 200 > 100', wf(s, 4, 'two hundred')]]} />
      </TrapCard>
    </>
  );
};

const Variant: SceneComponent = ({ scene: s }) => (
  <QCard y={250} size={76} max={200} start={0} marks={[wf(s, 0, 'from one to two hundred'), wf(s, 0, 'number of odd'), wf(s, 0, 'an odd number')]} />
);

const Pause2: SceneComponent = ({ scene }) => (
  <>
    <QCard y={250} w={1160} size={64} max={200} />
    <Countdown scene={scene} seconds={5} x={1560} y={600} tick={TICK} />
  </>
);

const VA: SceneComponent = ({ scene: s }) => {
  const ans = wf(s, 4, 'twenty four');
  return (
    <>
      <Boxed x={100} y={134} start={wf(s, 0, 'n must')} size={62}><Tex tex="n" size={66} /> = a square, or twice a square</Boxed>
      <Eq x={100} y={280} size={68} parts={[['14^2', wf(s, 1, 'fourteen squared')], ['= 196', wf(s, 1, 'one hundred ninety six')]]} />
      <Mk x={480} y={292} ok start={wf(s, 1, 'ninety six') + 12} />
      <Eq x={100} y={385} size={68} parts={[['15^2', wf(s, 1, 'fifteen squared')], ['= 225', wf(s, 1, 'too big'), RED]]} />
      <Mk x={480} y={397} ok={false} start={wf(s, 1, 'too big')} />
      <Fade x={100} y={500} start={wf(s, 1, 'fourteen squares')} size={72} color={ODD}>14 squares</Fade>
      <Eq x={980} y={280} size={68} parts={[['2k^2 \\le 200\\;', wf(s, 2, 'for doubles')], ['\\to\\; k^2 \\le 100', wf(s, 2, 'k squared')]]} />
      <Eq x={980} y={385} size={68} parts={[['k = 1', wf(s, 2, 'from one', 1)], ['\\text{ to } 10', wf(s, 2, 'to ten')]]} />
      <Fade x={980} y={500} start={wf(s, 2, 'ten doubles')} size={72} color={VIO}>10 doubles</Fade>
      <Eq x={420} y={685} size={96} parts={[['14', wf(s, 3, 'fourteen')], ['+\\,10', wf(s, 3, 'plus ten')], ['=', wf(s, 3, 'makes')]]} />
      <Pop x={930} y={650} start={ans} size={180} color={C.green}>24</Pop>
      <Confetti x={1020} y={740} start={ans} seed={5} />
      <Chime start={lineEnd(s, 4)} />
    </>
  );
};

const Recap: SceneComponent = ({ scene: s }) => {
  const own = wf(s, 0, 'only squares');
  return (
    <>
      <Fade x={100} y={150} start={wf(s, 0, 'odd part')} color={ODD}>36 has odd part 9: its factors are all the odd factors</Fade>
      <Pairs xs={[640, 960, 1280]} y={500} vals={[1, 3, 9]} nodeAt={wf(s, 0, 'odd factors')} links={[{ a: 0, b: 2, start: own }, { a: 1, b: 1, start: own + 14 }]} />
      <Boxed x={100} y={620} start={own}>odd part a perfect square <Tex tex="\to" size={56} /> odd number of odd factors</Boxed>
      <Fade x={100} y={740} start={wf(s, 1, 'number on your')} size={58} color={VIO}>Your front door number: does it count?</Fade>
      <SignOff start={wf(s, 1, 'keep exploring')} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-oddpart': OddPart,
  'sol1-pairs': PairsScene,
  'sol1-count': Count,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// Thumbnail: 60 and its factors. No square, no arcs, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Who', 'makes', <>the <span style={{ color: RED }}>list?</span></>]}>
    <div style={{ width: 640, height: 640, background: C.card, borderRadius: 40, boxShadow: '0 8px 30px rgba(30,40,80,0.10)', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      <div style={{ fontSize: 170, fontWeight: 900, lineHeight: 1.2 }}>60</div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 134px)', gap: 16 }}>
        {D60.map((d) => <div key={d} style={{ height: 118, borderRadius: 20, background: d % 2 ? ODD : '#e6e8ef', color: d % 2 ? '#fff' : GREY, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 72, fontWeight: 900 }}>{d}</div>)}
      </div>
    </div>
  </ThumbFrame>
);
