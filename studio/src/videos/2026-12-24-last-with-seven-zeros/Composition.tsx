import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, mulberry32, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Mark } from '../../lib/ui';
import WORDS from './words.json';

export const SLUG = '2026-12-24-last-with-seven-zeros';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const AMB = C.amber;
const INK = C.ink;
const GREY = '#b5bac6';
const SHADOW = '0 8px 30px rgba(30,40,80,0.07)';
const CHOICES = [30, 31, 34, 35, 39];

// ---------- word timing (words.json) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
/** Scene frame of a spoken phrase in line i (its `skip`-th word); throws when the phrase isn't there. */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const tk = toks(phrase);
  let seen = 0;
  for (let k = 0; k + tk.length <= ws.length; k++) {
    if (tk.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frames of spoken words in order (other words between are skipped). */
const sq = (s: Scene, i: number, words: string) => {
  const ws = WS(s, i);
  let cur = 0;
  return words.split(' ').map((w) => {
    let k = cur;
    while (k < ws.length && ws[k][0] !== w) k++;
    if (k >= ws.length) throw new Error(`word "${w}" not found in line ${i} of ${s.id}`);
    cur = k + 1;
    return s.lines[i].from + ws[k][1];
  });
};
/** Frame just after the last spoken word of line i (chimes). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- building blocks ----------
const pulse = (f: number, t: number, d = 24) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - t) / d)));
/** Group fading in at `t` and out at `out`. */
const H: React.FC<{ t?: number; out?: number; children: React.ReactNode }> = ({ t = 0, out = INF, children }) => {
  const f = useCurrentFrame();
  const q = ease(f, t, 12);
  const o = q * (1 - ease(f, out - 8, 8));
  return o <= 0 || f >= out ? null : <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: o, transform: `translateY(${(1 - q) * 16}px)`, pointerEvents: 'none' }}>{children}</div>;
};
const Tx: React.FC<{ x: number; y: number; tex: string; size?: number; color?: string; center?: boolean }> = ({ x, y, tex, size = 64, color = INK, center }) => (
  <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', lineHeight: 1.1, transform: center ? 'translateX(-50%)' : undefined }}>
    <Tex tex={tex} size={size} color={color} />
  </div>
);
const Tag: React.FC<{ x: number; y: number; t: number; out?: number; color?: string; size?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, t, out, color = INK, size = 52, center, children }) => (
  <H t={t} out={out}>
    <div style={{ position: 'absolute', left: x, top: y, fontSize: Math.max(48, size), fontWeight: 900, color, whiteSpace: 'nowrap', lineHeight: 1.15, transform: center ? 'translateX(-50%)' : undefined }}>{children}</div>
  </H>
);
const Card: React.FC<{ x: number; y: number; w: number; children: React.ReactNode; border?: string; size?: number; t?: number; out?: number }> = ({ x, y, w, children, border, size = 52, t = 0, out }) => (
  <H t={t} out={out}>
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, border: border ? `6px solid ${border}` : undefined, borderRadius: 28, padding: '18px 34px', fontSize: Math.max(48, size), fontWeight: 800, lineHeight: 1.3, boxShadow: SHADOW, textAlign: 'center', whiteSpace: 'nowrap' }}>{children}</div>
  </H>
);
const Chip: React.FC<{ x: number; y: number; t: number; out?: number; color?: string; size?: number; children: React.ReactNode }> = ({ x, y, t, out, color = OK, size = 80, children }) => (
  <H t={t} out={out}>
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translateX(-50%)', background: color, color: '#fff', borderRadius: 999, padding: '8px 52px', fontSize: Math.max(48, size), fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 12px 30px rgba(30,40,80,0.18)' }}>{children}</div>
  </H>
);
const Chime: React.FC<{ at: number }> = ({ at: a }) => (
  <Sequence from={a} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
const Mk: React.FC<{ ok: boolean; size?: number }> = ({ ok, size = 54 }) => (
  <svg width={size} height={size} viewBox="0 0 54 54">
    <circle cx={27} cy={27} r={27} fill={ok ? OK : RED} />
    {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
  </svg>
);
const MkAt: React.FC<{ x: number; y: number; ok: boolean; t: number; size?: number }> = ({ x, y, ok, t, size }) => {
  const f = useCurrentFrame();
  return f < t ? null : (
    <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${Math.max(0, pop(f, t))})` }}>
      <Mk ok={ok} size={size} />
    </div>
  );
};
const Dot: React.FC<{ x: number; y: number; d?: number; dashed?: boolean }> = ({ x, y, d = 40, dashed }) => (
  <div style={{ position: 'absolute', left: x - d / 2, top: y - d / 2, width: d, height: d, boxSizing: 'border-box', borderRadius: '50%', background: dashed ? 'transparent' : AMB, border: dashed ? `5px dashed ${RED}` : 'none', boxShadow: dashed ? undefined : '0 4px 10px rgba(245,159,10,0.4)' }} />
);

// ---------- choices / question ----------
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; start?: (i: number) => number; hi?: number; hiT?: number; pulseT?: (i: number) => number; dim?: number[] }> = ({ x, y, size = 60, start = () => -30, hi, hiT = 0, pulseT, dim = [] }) => {
  const f = useCurrentFrame();
  const w = size * 3.4;
  const gap = size * 0.7;
  const hl = hi !== undefined ? ease(f, hiT, 12) : 0;
  return (
    <>
      {CHOICES.map((c, i) => {
        const on = hi === i ? hl : 0;
        const pl = pulseT ? pulse(f, pulseT(i), 20) : 0;
        return (
          <div key={i} style={{ ...fadeUp(f, start(i), 10), position: 'absolute', left: x + i * (w + gap), top: y, width: w, boxSizing: 'border-box', textAlign: 'center', whiteSpace: 'nowrap', background: on > 0 ? `rgba(33,196,93,${0.2 + 0.5 * on})` : C.card, border: on > 0 ? `4px solid ${OK}` : `4px solid ${pl > 0 ? VIO : 'transparent'}`, borderRadius: size * 0.4, padding: `${size * 0.18}px 0`, fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', transform: `scale(${1 + 0.06 * pl})`, opacity: dim.includes(i) ? 0.4 : 1 }}>
            <span style={{ color: C.muted, fontSize: size * 0.8, marginRight: size * 0.2 }}>{'ABCDE'[i]}</span>
            {c}
            {on > 0 && <span style={{ position: 'absolute', right: -14, top: -22 }}><Mk ok size={46} /></span>}
          </div>
        );
      })}
    </>
  );
};
const rowX = (size: number) => (1920 - (5 * size * 3.4 + 4 * size * 0.7)) / 2;

const QCard: React.FC<{ x: number; y: number; w: number; size?: number; nT?: number; mT?: number; sT?: number; zeros?: string }> = ({ x, y, w, size = 52, nT = INF, mT = INF, sT = INF, zeros = '7' }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 34px', fontSize: Math.max(48, size), fontWeight: 800, lineHeight: 1.5, boxShadow: SHADOW }}>
    Here <Tex tex="n!" size={size + 8} /> means <Tex tex={T`1\cdot2\cdot3\cdots n`} size={size + 8} />. What is the <Mark on={sT}><b style={{ fontWeight: 800 }}>largest</b></Mark> positive integer <i>n</i> such that{' '}
    <Mark on={nT}><Tex tex="n!" size={size + 8} /></Mark> ends in <Mark on={mT}><b style={{ fontWeight: 800 }}>exactly {zeros} zeros</b></Mark>?
  </div>
);

/** A number whose last `zeros` digits are amber zeros (the front is "…"). */
const ZeroNumber: React.FC<{ x: number; y: number; zeros: number; size?: number; prefix?: string; t?: number }> = ({ x, y, zeros, size = 90, prefix = 'n! = …', t = -30 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translateX(-50%)', whiteSpace: 'nowrap', display: 'flex', alignItems: 'baseline', fontSize: size, fontWeight: 900, opacity: ease(f, t, 10) }}>
      <span style={{ marginRight: 14 }}>{prefix}</span>
      {Array.from({ length: zeros }, (_, k) => <span key={k} style={{ color: AMB, width: size * 0.62, textAlign: 'center', display: 'inline-block' }}>0</span>)}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const rnd = mulberry32(Math.floor(f / 3) + 11);
  const front = Array.from({ length: 6 }, (_, k) => (k === 5 ? 2 + 2 * Math.floor(rnd() * 4) : 1 + Math.floor(rnd() * 9))); // the last nonzero digit of n! is even
  return (
    <>
      <div style={{ position: 'absolute', left: 960, top: 260, transform: 'translateX(-50%)', whiteSpace: 'nowrap', display: 'flex', alignItems: 'baseline', fontSize: 120, fontWeight: 900 }}>
        <span style={{ marginRight: 20 }}>n! =</span>
        {front.map((d, k) => <span key={k} style={{ width: 76, textAlign: 'center', display: 'inline-block', color: C.muted }}>{d}</span>)}
        {Array.from({ length: 7 }, (_, k) => <span key={k} style={{ width: 76, textAlign: 'center', display: 'inline-block', color: AMB, transform: `scale(${1 + 0.1 * pulse(f, 20 + 4 * k, 20)})` }}>0</span>)}
      </div>
      <Tag x={960} y={500} t={scene.lines[0].from + 20} size={70} color={VIO} center>
        n = ?
      </Tag>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const pT = [wf(scene, 4, 'is it thirty', 2), wf(scene, 4, 'thirty one', 1), wf(scene, 4, 'thirty four', 1), wf(scene, 4, 'thirty five', 1, 0, 0), wf(scene, 4, 'thirty nine', 1)];
  return (
    <>
      <QCard x={120} y={136} w={1680} sT={wf(scene, 2, 'largest')} nT={wf(scene, 1, 'n factorial', 0, 0)} mT={wf(scene, 3, 'exactly')} />
      <H t={wf(scene, 1, 'one times two')}>
        <Tx x={960} y={430} tex={T`n!=1\times2\times3\times\cdots\times n`} size={84} center />
      </H>
      <ChoiceRow x={rowX(60)} y={640} size={60} start={(i) => s(0, 0.02 + 0.03 * i)} pulseT={(i) => pT[i]} />
    </>
  );
};

// ---------- asked / pause ----------
const Asked: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const zt = wf(scene, 0, 'one zero');
  const g = ease(f, zt, 12);
  return (
    <>
      <QCard x={120} y={136} w={1680} nT={-30} mT={-30} sT={-30} />
      <ChoiceRow x={rowX(52)} y={430} size={52} />
      <H t={wf(scene, 0, 'five factorial')}>
        <div style={{ position: 'absolute', left: 960, top: 556, transform: 'translateX(-50%)', whiteSpace: 'nowrap', display: 'flex', alignItems: 'baseline', fontSize: 110, fontWeight: 900 }}>
          <Tex tex="5!=12" size={110} />
          <span style={{ color: g > 0 ? AMB : INK, marginLeft: 6, transform: `scale(${1 + 0.25 * pulse(f, zt, 30)})`, display: 'inline-block' }}>0</span>
        </div>
      </H>
      <Tag x={960} y={704} t={zt} out={s(1, 0)} size={54} color={AMB} center>
        1 zero at the end
      </Tag>
      <Chip x={620} y={712} t={wf(scene, 1, 'seven zeros')} size={56} color={OK}>
        7 zeros
      </Chip>
      <Chip x={1010} y={712} t={wf(scene, 1, 'not eight')} size={56} color={RED}>
        not 8
      </Chip>
      <Chip x={1440} y={712} t={wf(scene, 1, 'last')} size={56} color={VIO}>
        the LAST n
      </Chip>
    </>
  );
};
const Pause1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={70} y={135} w={1250} nT={-30} mT={-30} sT={-30} />
    <ChoiceRow x={70} y={560} size={48} />
    <div style={{ position: 'absolute', left: 70, top: 700, whiteSpace: 'nowrap', display: 'flex', alignItems: 'baseline', fontSize: 80, fontWeight: 900 }}>
      <Tex tex="5!=12" size={80} />
      <span style={{ color: AMB }}>0</span>
      <span style={{ fontSize: 52, marginLeft: 30, color: C.muted }}>ends in 1 zero</span>
    </div>
    <Countdown scene={scene} seconds={5} x={1600} y={540} tick={TICK} />
  </>
);

// ---------- the fives strip ----------
const SX = (k: number) => 100 + k * 240;
const SW = 220;
const FIVES = [1, 1, 1, 1, 2, 1, 1];
const TOTAL = [1, 2, 3, 4, 6, 7, 8];
const Strip: React.FC<{ y: number; boxT: number[]; totT: number[]; flash?: number; flashK?: number }> = ({ y, boxT, totT, flash, flashK = 6 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {boxT.map((bt, k) => {
        const q = ease(f, bt, 12);
        if (q <= 0) return null;
        const pl = flash !== undefined && k === flashK ? pulse(f, flash, 26) : 0;
        const last = k === 6;
        return (
          <div key={k}>
            <div style={{ position: 'absolute', left: SX(k), top: y, width: SW, height: 190, boxSizing: 'border-box', background: C.card, border: `6px solid ${k === 4 ? VIO : AMB}`, borderRadius: 26, boxShadow: SHADOW, opacity: q, transform: `translateY(${(1 - q) * 14}px) scale(${1 + 0.08 * pl})` }}>
              <div style={{ textAlign: 'center', fontSize: 70, fontWeight: 900, marginTop: 8 }}>{5 * (k + 1)}</div>
              {FIVES[k] === 1 ? <Dot x={SW / 2 - 3} y={138} d={44} /> : (<><Dot x={SW / 2 - 43} y={138} d={44} /><Dot x={SW / 2 + 37} y={138} d={44} /></>)}
            </div>
            {f >= totT[k] && (
              <div style={{ position: 'absolute', left: SX(k), top: y + 205, width: SW, textAlign: 'center', fontSize: 66, fontWeight: 900, color: last ? RED : INK, transform: `scale(${Math.max(0, pop(f, totT[k]))})` }}>{TOTAL[k]}</div>
            )}
          </div>
        );
      })}
    </>
  );
};
const HID = INF;

// ---------- sol1-fives ----------
const Fives: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const l4 = sq(scene, 3, 'five ten fifteen twenty');
  const t25 = wf(scene, 4, 'twenty five');
  const t30 = wf(scene, 5, 'thirty');
  const boxT = [l4[0], l4[1], l4[2], l4[3], t25, t30, HID];
  const totT = [l4[0] + 4, l4[1] + 4, l4[2] + 4, l4[3] + 4, wf(scene, 4, 'now we have six', 3), wf(scene, 5, 'one more'), HID];
  const l2 = s(1, 0);
  const out2 = s(2, 0);
  return (
    <>
      <H t={wf(scene, 0, 'ten is')} out={l2}>
        <Tx x={960} y={230} tex={T`1{\color{#f59f0a}0}=2\times5`} size={130} center />
      </H>
      <H out={l2}>
        <ZeroNumber x={960} y={500} zeros={7} size={100} />
      </H>
      {([['bring a 2', 2, 10, C.blue, 200, wf(scene, 1, 'even')], ['bring a 5', 5, 4, AMB, 360, wf(scene, 1, 'fives run')]] as const).map(([label, step, n, color, y, t]) => (
        <H key={step} t={t} out={out2}>
          <Tag x={80} y={y + 12} t={-30} size={50} color={color}>{label}</Tag>
          {Array.from({ length: n }, (_, k) => (
            <div key={k} style={{ position: 'absolute', left: 380 + (step * (k + 1) - 2) * 72, top: y, width: 110, height: 84, boxSizing: 'border-box', borderRadius: 42, background: color, color: '#fff', fontSize: 54, fontWeight: 900, textAlign: 'center', lineHeight: '84px', opacity: ease(f, t + 4 * k, 6) }}>{step * (k + 1)}</div>
          ))}
        </H>
      ))}
      <Tag x={960} y={150} t={wf(scene, 2, 'number of zeros')} size={80} color={INK} center>
        zeros = number of fives
      </Tag>
      <Strip y={330} boxT={boxT} totT={totT} />
      <Tag x={100} y={617} t={l4[0] + 4} size={48} color={C.muted}>
        zeros so far
      </Tag>
      <H t={t25} out={s(5, 0)}>
        <Tx x={960} y={700} tex={T`25=5\times5`} size={84} center />
      </H>
      <Tag x={960} y={700} t={wf(scene, 5, 'first one')} size={54} color={VIO} center>
        the FIRST n with seven zeros
      </Tag>
    </>
  );
};

// ---------- sol1-last ----------
const Last: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const t35 = wf(scene, 1, 'thirty five', 1, 0, 0);
  const eight = wf(scene, 2, 'eight');
  const wall = wf(scene, 3, 'stop');
  const ans = wf(scene, 4, 'thirty four');
  const boxT = [-30, -30, -30, -30, -30, -30, t35];
  const totT = [-30, -30, -30, -30, -30, -30, eight];
  const wq = ease(f, wall, 10);
  return (
    <>
      <ChoiceRow x={rowX(52)} y={134} size={52} hi={2} hiT={ans} />
      <Tag x={960} y={244} t={wf(scene, 0, 'last one')} size={56} color={VIO} center>
        the LAST n with seven zeros
      </Tag>
      <Strip y={325} boxT={boxT} totT={totT} flash={t35} />
      <Tag x={100} y={612} t={-30} size={48} color={C.muted}>
        zeros so far
      </Tag>
      <Tag x={1540} y={612} t={wf(scene, 1, 'after thirty')} size={48} color={C.muted} center>
        31, 32, 33, 34: no new five
      </Tag>
      {f >= wall && (
        <div style={{ position: 'absolute', left: SX(5) + SW + 3, top: 300, width: 14, height: 250, background: RED, borderRadius: 7, opacity: wq, transform: `scaleY(${wq})` }} />
      )}
      <Tag x={960} y={690} t={wf(scene, 2, 'never drops')} out={wall} size={56} color={C.muted} center>
        the count never drops
      </Tag>
      <Tag x={960} y={690} t={wall} out={ans} size={64} color={RED} center>
        n = ?
      </Tag>
      <Chip x={960} y={690} t={ans} size={90} color={OK}>
        34
      </Chip>
      <Chime at={lineEnd(scene, 4) - 12} />
    </>
  );
};

// ---------- sol2 ----------
const RY = [210, 335, 460];
const COLX = [790, 1170, 1550];
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const rows: { v: number; chipT: number; cells: [string, number][]; ok: boolean }[] = [
    { v: 39, chipT: wf(scene, 0, 'largest'), cells: [['7', wf(scene, 1, 'seven')], ['1', wf(scene, 1, 'extra')], ['8', wf(scene, 1, 'eight')]], ok: false },
    { v: 35, chipT: wf(scene, 2, 'thirty five'), cells: [['7', wf(scene, 2, 'seven')], ['1', wf(scene, 2, 'extra')], ['8', wf(scene, 2, 'eight')]], ok: false },
    { v: 34, chipT: wf(scene, 3, 'thirty four'), cells: (() => { const t = sq(scene, 3, 'six extra seven'); return [['6', t[0]], ['1', t[1]], ['7', t[2]]] as [string, number][]; })(), ok: true },
  ];
  const out = s(5, 0);
  const letters: Record<number, string> = { 39: 'E', 35: 'D', 34: 'C' };
  return (
    <>
      <H t={s(0, 0.1)} out={out}>
        {['multiples of 5', 'extra from 25', 'zeros'].map((h, i) => (
          <div key={h} style={{ position: 'absolute', left: COLX[i] - 190, top: 124, width: 380, textAlign: 'center', fontSize: 48, fontWeight: 800, color: C.muted, whiteSpace: 'nowrap' }}>{h}</div>
        ))}
      </H>
      {rows.map((r, k) => (
        <H key={r.v} t={r.chipT} out={out}>
          <div style={{ position: 'absolute', left: 120, top: RY[k], width: 400, height: 96, boxSizing: 'border-box', borderRadius: 48, background: r.ok && f >= r.cells[2][1] ? OK : VIO, color: '#fff', fontSize: 62, fontWeight: 900, textAlign: 'center', lineHeight: '96px' }}>{letters[r.v]} · {r.v}</div>
        </H>
      ))}
      {rows.map((r, k) =>
        r.cells.map(([txt, t], c) => (
          <H key={`${r.v}${c}`} t={t} out={out}>
            <div style={{ position: 'absolute', left: COLX[c] - 100, top: RY[k], width: 200, textAlign: 'center', fontSize: 84, fontWeight: 900, lineHeight: '96px', color: c === 2 ? (r.ok ? OK : RED) : INK }}>{c === 1 ? `+ ${txt}` : c === 2 ? `= ${txt}` : txt}</div>
          </H>
        )),
      )}
      {rows.map((r, k) => (
        <H key={r.v} t={r.cells[2][1] + 14} out={out}><MkAt x={COLX[2] + 130} y={RY[k] + 20} ok={r.ok} t={0} size={54} /></H>
      ))}
      <Tag x={960} y={590} t={wf(scene, 4, 'largest')} out={out} size={56} color={VIO} center>
        largest first: stop at the first ✓
      </Tag>
      <H t={s(0, 0.1)} out={out}>
        {[30, 31].map((v, i) => (
          <div key={v} style={{ position: 'absolute', left: 120 + i * 240, top: 720, width: 220, height: 80, boxSizing: 'border-box', borderRadius: 40, background: '#e9ebf2', color: GREY, fontSize: 52, fontWeight: 900, textAlign: 'center', lineHeight: '80px' }}>{'AB'[i]} · {v}</div>
        ))}
      </H>
      <Card x={310} y={170} w={1300} size={64} border={VIO} t={wf(scene, 5, 'close together')}>
        choices close together? Test them
      </Card>
      <H t={out}>
        <ChoiceRow x={rowX(60)} y={420} size={60} />
      </H>
    </>
  );
};

// ---------- traps ----------
const Pill: React.FC<{ x: number; n: number; z: number; t: number; out?: number; color?: string; y?: number }> = ({ x, n, z, t, out, color = INK, y = 330 }) => (
  <H t={t} out={out}>
    <div style={{ position: 'absolute', left: x, top: y, width: 240, height: 170, boxSizing: 'border-box', background: C.card, border: `6px solid ${color === INK ? C.line : color}`, borderRadius: 26, boxShadow: SHADOW, textAlign: 'center' }}>
      <div style={{ fontSize: 70, fontWeight: 900, color, marginTop: 4, lineHeight: 1.15 }}>{n}</div>
      <div style={{ fontSize: 50, fontWeight: 800, color: C.muted, lineHeight: 1.15 }}>{z} zeros</div>
    </div>
  </H>
);
const THead: React.FC<{ letter: string; v: string; t: number; out: number }> = ({ letter, v, t, out }) => (
  <H t={t} out={out}>
    <div style={{ position: 'absolute', left: 960, top: 100, transform: 'translateX(-50%)', background: C.card, border: `7px solid ${RED}`, borderRadius: 28, padding: '8px 54px', fontSize: 76, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: SHADOW }}>
      Choice {letter}: <span style={{ color: RED }}>{v}</span>
    </div>
  </H>
);
const PX = (k: number) => 150 + k * 270;
const Traps: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const e5 = sq(scene, 4, 'thirty five seventh forty');
  const eBox = [5, 10, 15, 20, 25, 30, 35];
  const wrong = [1, 2, 3, 4, 5, 6, 7];
  const eT = s(3, 0.1);
  const ex = (k: number) => 130 + k * 240;
  return (
    <>
      {/* A */}
      <THead letter="A" v="30" t={0.05} out={s(1, 0)} />
      <Pill x={840} n={30} z={7} t={wf(scene, 0, 'thirty')} out={s(1, 0)} color={RED} />
      <Tag x={960} y={540} t={wf(scene, 0, 'first')} out={s(1, 0)} size={56} color={RED} center>
        the FIRST one
      </Tag>
      <Tag x={960} y={650} t={wf(scene, 0, 'wants the last')} out={s(1, 0)} size={56} color={VIO} center>
        the question wants the LAST
      </Tag>
      {/* B */}
      <THead letter="B" v="31" t={s(1, 0.05)} out={s(2, 0)} />
      <Pill x={PX(1)} n={30} z={7} t={s(1, 0.05)} out={s(2, 0)} color={GREY} />
      <Pill x={PX(2)} n={31} z={7} t={wf(scene, 1, 'thirty one')} out={s(2, 0)} color={RED} />
      {[32, 33, 34].map((n, k) => (
        <Pill key={n} x={PX(3 + k)} n={n} z={7} t={wf(scene, 1, `thirty ${['two', 'three', 'four'][k]}`)} out={s(2, 0)} color={AMB} />
      ))}
      <Tag x={960} y={560} t={wf(scene, 1, 'so do')} out={s(2, 0)} size={56} color={AMB} center>
        7 zeros too, but 34 is bigger
      </Tag>
      {/* D */}
      <THead letter="D" v="35" t={s(2, 0.05)} out={s(3, 0)} />
      <Pill x={PX(2)} n={34} z={7} t={s(2, 0.05)} out={s(3, 0)} color={OK} />
      <Pill x={PX(3)} n={35} z={8} t={wf(scene, 2, 'thirty five')} out={s(3, 0)} color={RED} />
      <Tag x={PX(3) + 120} y={540} t={wf(scene, 2, 'jumps')} out={s(3, 0)} size={56} color={RED} center>
        the jump to 8
      </Tag>
      <Tag x={960} y={650} t={wf(scene, 2, 'just before')} out={s(3, 0)} size={56} color={OK} center>
        we need the n just before it
      </Tag>
      {/* E */}
      <THead letter="E" v="39" t={eT} out={INF} />
      <H t={wf(scene, 3, 'what')}>
        {eBox.map((n, k) => (
          <div key={n}>
            <div style={{ position: 'absolute', left: ex(k), top: 270, width: 210, height: 170, boxSizing: 'border-box', background: C.card, border: `6px solid ${n === 25 ? RED : AMB}`, borderRadius: 26, boxShadow: SHADOW, textAlign: 'center' }}>
              <div style={{ fontSize: 66, fontWeight: 900, marginTop: 6 }}>{n}</div>
              {n === 25 ? (<><Dot x={72} y={128} d={40} /><Dot x={140} y={128} d={40} dashed /></>) : <Dot x={105} y={128} d={40} />}
            </div>
            <div style={{ position: 'absolute', left: ex(k), top: 455, width: 210, textAlign: 'center', fontSize: 62, fontWeight: 900, color: RED, opacity: ease(f, e5[0] + 4 * k - 10, 8) }}>{wrong[k]}</div>
          </div>
        ))}
      </H>
      <Tag x={960} y={580} t={wf(scene, 3, 'extra five')} size={56} color={RED} center>
        25 needs TWO dots, but only one is counted
      </Tag>
      {f >= e5[3] && (
        <div style={{ position: 'absolute', left: ex(6) + 210 + 8, top: 250, width: 14, height: 230, background: RED, borderRadius: 7, opacity: ease(f, e5[3], 8) }} />
      )}
      <Chip x={960} y={700} t={e5[3]} size={72} color={RED}>
        stop just before 40: n = 39 ✗
      </Chip>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Card x={160} y={140} w={1600} size={56} border={VIO} t={s(0, 0.1)}>
        What is the largest positive integer <i>n</i><br />such that <Tex tex="n!" size={64} /> ends in <b>exactly 13 zeros</b>?
      </Card>
      <ZeroNumber x={960} y={450} zeros={13} size={80} t={wf(scene, 1, 'thirteen zeros')} />
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <div style={{ position: 'absolute', left: 70, top: 190, width: 1250, boxSizing: 'border-box', background: C.card, border: `6px solid ${VIO}`, borderRadius: 28, padding: '20px 34px', fontSize: 54, fontWeight: 800, lineHeight: 1.5, boxShadow: SHADOW }}>
      What is the largest positive integer <i>n</i> such that <Tex tex="n!" size={62} /> ends in exactly 13 zeros?
    </div>
    <ZeroNumber x={730} y={520} zeros={13} size={70} />
    <Countdown scene={scene} seconds={5} x={1600} y={540} tick={TICK} />
  </>
);

// ---------- variant-answer ----------
const VAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const ten = sq(scene, 0, 'ten each twelve');
  const t55 = wf(scene, 1, 'fifty five');
  const t13 = wf(scene, 1, 'thirteen');
  const t60 = wf(scene, 2, 'sixty');
  const t14 = wf(scene, 2, 'fourteen');
  const ans = wf(scene, 3, 'fifty nine');
  const row = (y: number, label: string, t: number, steps: [number, string][], color = INK) => (
    <H t={t}>
      <Tag x={90} y={y + 18} t={-30} size={58} color={C.muted}>{label}</Tag>
      {steps.map(([st, tex], k) => f >= st && f < (steps[k + 1]?.[0] ?? INF) && <Tx key={tex} x={640} y={y - 8} tex={tex} size={86} color={color} />)}
    </H>
  );
  return (
    <>
      {row(160, 'up to 50', wf(scene, 0, 'fifty'), [[ten[0], '10'], [ten[1], '10+2'], [ten[2], '10+2=12']])}
      <Tag x={1230} y={182} t={wf(scene, 0, 'twenty five')} size={50} color={AMB}>
        25 and 50: +1 each
      </Tag>
      {row(310, 'up to 55', t55, [[wf(scene, 1, 'one more'), '12+1'], [t13, '12+1=13']])}
      {row(460, 'up to 60', t60, [[wf(scene, 2, 'makes'), '13+1'], [t14, '13+1=14']], RED)}
      <MkAt x={1200} y={483} ok={false} t={t14 + 6} size={56} />
      <Tag x={1280} y={482} t={t14 + 16} size={52} color={RED}>
        too many
      </Tag>
      <Tag x={960} y={600} t={t14 + 24} out={ans} size={64} color={VIO} center>
        n = ?
      </Tag>
      <Chip x={960} y={640} t={ans} size={120} color={OK}>
        59
      </Chip>
      <Chime at={lineEnd(scene, 3) - 10} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const out = at(scene, 3, 0);
  return (
    <>
      <Card x={160} y={140} w={1600} size={60} border={AMB} t={wf(scene, 0, 'big idea')} out={out}>
        zeros at the end of n! = fives in n!
      </Card>
      <Card x={160} y={340} w={1600} size={56} border={VIO} t={wf(scene, 1, 'only changes')} out={out}>
        find where the count jumps too high → step back one
      </Card>
      <H t={wf(scene, 2, 'twenty five')} out={out}>
        <Card x={160} y={540} w={1600} size={60} border={OK} t={-30}>
          25 brings TWO fives
        </Card>
        <Dot x={925} y={760} d={52} />
        <Dot x={995} y={760} d={52} />
      </H>
      <SignOff start={at(scene, 3, 0.1)} text="Keep counting!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-fives': Fives,
  'sol1-last': Last,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): n! ending in seven amber zeros, stones running off to "?". No numbers from the choices, no fives.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Where Does', <span key="a">It <span style={{ color: RED }}>Stop?</span></span>]}>
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 44, whiteSpace: 'nowrap' }}>
      <div style={{ display: 'flex', alignItems: 'baseline', fontSize: 100, fontWeight: 900 }}>
        <span style={{ marginRight: 14 }}>n! = …</span>
        {Array.from({ length: 7 }, (_, k) => <span key={k} style={{ color: AMB, width: 60, textAlign: 'center', display: 'inline-block', textShadow: '0 0 24px rgba(245,159,10,0.6)' }}>0</span>)}
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
        {Array.from({ length: 8 }, (_, k) => <div key={k} style={{ width: 54, height: 54, borderRadius: '50%', background: k === 7 ? 'transparent' : '#dfe2ec', opacity: 1 - k * 0.07 }} />)}
        <div style={{ background: VIO, color: '#fff', borderRadius: 999, width: 120, height: 90, fontSize: 70, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>?</div>
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
