import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-jamming-printer-pair';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const A = C.violet, B = C.primary, RED = C.red, INK = C.ink;
const A_SOFT = '#e6e1ff', B_SOFT = '#d3f5e8', RED_SOFT = '#fde0e0';
const SHADOW = '0 4px 14px rgba(30,40,80,0.09)';

/** Scene-relative frame of a spoken phrase in line i (words.json). Throws if it isn't there. */
const wf = (s: Scene, i: number, phrase: string, nth = 0) => {
  const ws = (WORDS as unknown as Record<string, [string, number][]>)[`${s.id}:${i}`];
  const toks = phrase.toLowerCase().split(' ');
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t) && seen++ === nth) return s.lines[i].from + ws[k][1];
  }
  throw new Error(`phrase "${phrase}" (#${nth}) not in line ${i} of ${s.id}`);
};

// ---------- building blocks ----------
/** Hard cut: shown for from <= f < to, no fade (nothing blinks between two cases). */
const Cut: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  return f >= from && f < to ? <>{children}</> : null;
};

const Label: React.FC<{ x: number; y: number; start?: number; size?: number; color?: string; center?: boolean; strike?: number; children: React.ReactNode }> = ({ x, y, start = -99, size = 54, color = INK, center = false, strike, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = ease(f, start, 9);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - p) * 12}px)`, opacity: p, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: 900, color }}>
      {children}
      {strike !== undefined && f >= strike && <div style={{ position: 'absolute', left: -10, top: '50%', height: 9, borderRadius: 5, background: RED, width: `calc((100% + 20px) * ${ease(f, strike, 12)})` }} />}
    </div>
  );
};

/** Maths on one baseline; each part shows at its own frame. */
const Eq: React.FC<{ x: number; y: number; parts: [string, number][]; size?: number; center?: boolean }> = ({ x, y, parts, size = 64, center = false }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', whiteSpace: 'nowrap', transform: center ? 'translateX(-50%)' : undefined }}>
      {parts.map(([t, s], i) => <span key={i} style={{ opacity: ease(f, s, 8) }}><Tex tex={t} size={size} /></span>)}
    </div>
  );
};
const tx = (s: string) => T`\;\text{${s}}`;

/** A printer. Sheets slide out until `jam`; then one sheet sticks out red and crooked. */
const Printer: React.FC<{ x: number; y: number; w: number; id: 'A' | 'B'; jam?: number; still?: boolean }> = ({ x, y, w, id, jam = INF, still = false }) => {
  const f = useCurrentFrame();
  const col = id === 'A' ? A : B;
  const per = id === 'A' ? 16 : 24; // 30 : 20 pages per minute
  const jammed = f >= jam;
  const ph = still ? 0.6 : ((f + 9) % per) / per;
  return (
    <svg style={{ position: 'absolute', left: x, top: y, overflow: 'visible' }} width={w} height={w} viewBox="0 0 240 240">
      <rect x={62} y={6} width={116} height={70} rx={6} fill="#fff" stroke="#cfd4e2" strokeWidth={5} />
      {jammed ? (
        <g transform={`rotate(${9 * ease(f, jam, 6)} 120 160)`}>
          <polygon points="66,150 174,150 174,196 160,214 146,198 128,218 108,200 90,216 66,200" fill={RED_SOFT} stroke={RED} strokeWidth={6} strokeLinejoin="round" />
        </g>
      ) : (
        <g opacity={interpolate(ph, [0.75, 1], [1, 0], clamp)}>
          <rect x={66} y={150} width={108} height={12 + 66 * ph} rx={4} fill="#fff" stroke="#b9c0d2" strokeWidth={5} />
          {ph > 0.45 && <line x1={82} x2={158} y1={186} y2={186} stroke="#cfd4e2" strokeWidth={6} />}
        </g>
      )}
      <rect x={10} y={58} width={220} height={106} rx={22} fill={col} />
      <rect x={48} y={148} width={144} height={10} rx={5} fill="rgba(0,0,0,0.35)" />
      <circle cx={202} cy={84} r={11} fill={jammed ? RED : '#fff'} stroke="#fff" strokeWidth={4} />
      <text x={120} y={106} textAnchor="middle" dominantBaseline="central" fontSize={82} fontWeight={900} fill="#fff">{id}</text>
    </svg>
  );
};

const Dot: React.FC<{ x: number; y: number; id: string; color: string }> = ({ x, y, id, color }) => (
  <div style={{ position: 'absolute', left: x - 40, top: y - 40, width: 80, height: 80, borderRadius: '50%', background: color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900 }}>{id}</div>
);

/** One minute of one printer: `v` pages, or a red stop cell. `red` = the frame a normal cell turns into a stop. */
const Cell: React.FC<{ x: number; y: number; w: number; h: number; kind: 'A' | 'B' | 'stop' | 'both'; v?: React.ReactNode; start?: number; red?: number; ring?: number; size?: number }> = ({ x, y, w, h, kind, v, start = -99, red = INF, ring, size = 56 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const k = f >= red ? 'stop' : kind;
  const col = k === 'A' ? A : k === 'B' ? B : k === 'stop' ? RED : C.blue;
  const bg = k === 'A' ? A_SOFT : k === 'B' ? B_SOFT : k === 'stop' ? RED_SOFT : '#dfeafe';
  const hot = ring !== undefined && f >= ring && f < ring + 40;
  return (
    <div style={{ position: 'absolute', left: x + 4, top: y, width: w - 8, height: h, boxSizing: 'border-box', borderRadius: 16, border: `5px solid ${col}`, background: bg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, color: k === 'stop' ? RED : INK, whiteSpace: 'nowrap', opacity: ease(f, start, 6), transform: `scale(${0.85 + 0.15 * Math.min(1.1, pop(f, start))})`, boxShadow: hot ? `0 0 0 7px ${col}` : SHADOW }}>
      {v}
    </div>
  );
};

/** One full round as a single block: A's half (with its stop at the end) over B's half. `on` = printing share of the round. */
const Block: React.FC<{ x: number; y: number; w: number; h: number; v: string; start?: number; on?: number }> = ({ x, y, w, h, v, start = -99, on = 0.75 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x + 5, top: y, width: w - 10, height: h, borderRadius: 18, overflow: 'hidden', opacity: ease(f, start, 6), transform: `scale(${0.85 + 0.15 * Math.min(1.1, pop(f, start))})`, boxShadow: SHADOW, border: '4px solid #fff', boxSizing: 'border-box' }}>
      <div style={{ position: 'absolute', left: 0, top: 0, width: `${on * 100}%`, height: '50%', background: '#cfc6ff' }} />
      <div style={{ position: 'absolute', left: `${on * 100}%`, top: 0, right: 0, height: '50%', background: '#f7a3a3' }} />
      <div style={{ position: 'absolute', left: 0, bottom: 0, right: 0, height: '50%', background: '#a8ebd1' }} />
      <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 60, fontWeight: 900 }}>{v}</div>
    </div>
  );
};

/** Bracket over [x1, x2] with its label above. */
const Over: React.FC<{ x1: number; x2: number; y: number; start?: number; color?: string; children: React.ReactNode }> = ({ x1, x2, y, start = -99, color = INK, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <>
      <div style={{ position: 'absolute', left: x1 + 8, top: y, width: (x2 - x1 - 16) * ease(f, start, 12), height: 22, boxSizing: 'border-box', border: `6px solid ${color}`, borderBottom: 'none', borderRadius: '10px 10px 0 0' }} />
      <Label x={(x1 + x2) / 2} y={y - 74} start={start} color={color} center>{children}</Label>
    </>
  );
};

/** Page bar out of `goal`; keys = [frame, pages so far]. */
const Bar: React.FC<{ x?: number; w?: number; y: number; goal: number; keys?: [number, number][] }> = ({ x = 120, w = 1680, y, goal, keys = [] }) => {
  const f = useCurrentFrame();
  let v = 0;
  for (const [s, n] of keys) v += (n - v) * ease(f, s, 16);
  return (
    <>
      <div style={{ position: 'absolute', left: x, top: y, width: w, height: 60, boxSizing: 'border-box', borderRadius: 18, background: '#fff', border: '5px solid #cfd4e2', overflow: 'hidden' }}>
        <div style={{ width: `${(v / goal) * 100}%`, height: '100%', background: C.blue }} />
      </div>
      <svg style={{ position: 'absolute', left: x + w - 40, top: y - 74, overflow: 'visible' }} width={60} height={74}>
        <line x1={37} x2={37} y1={4} y2={74} stroke={INK} strokeWidth={6} />
        <polygon points="37,4 -8,20 37,38" fill={RED} />
      </svg>
      <Label x={x + w - 160} y={y - 74}>{goal}</Label>
    </>
  );
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Sequence from={start + 22} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
      {f >= start && (
        <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: C.green, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 130, fontWeight: 900, transform: `scale(${pop(f, start)})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>{value}</div>
      )}
    </>
  );
};

const Chip: React.FC<{ x: number; y: number; start?: number; color: string; children: React.ReactNode }> = ({ x, y, start = -99, color, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(-50%) scale(${pop(f, start)})`, whiteSpace: 'nowrap', background: color, color: '#fff', borderRadius: 999, padding: '8px 34px', fontSize: 54, fontWeight: 900, boxShadow: SHADOW }}>{children}</div>;
};

const Panel: React.FC<{ x: number; y: number; w: number; h: number; color?: string }> = ({ x, y, w, h, color = '#fff' }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }} />
);

// ---------- the question ----------
/** Highlight without a weight change, so the text never re-wraps. */
const Hi: React.FC<{ on?: number; children: React.ReactNode }> = ({ on = INF, children }) => {
  const f = useCurrentFrame();
  return <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${ease(f, Math.min(on, 1e6), 18) * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8 }}>{children}</span>;
};
const QCard: React.FC<{ x: number; y: number; w: number; size?: number; on?: number[] }> = ({ x, y, w, size = 50, on = [] }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: '#fff', borderRadius: 28, padding: '22px 36px', fontSize: size, fontWeight: 700, lineHeight: 1.32, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
    Printer A prints <Hi on={on[0]}>30 pages per minute</Hi>, but after every <Hi on={on[1]}>90 pages</Hi> it jams and <Hi on={on[2]}>stops for 1 minute</Hi> before it can continue. Printer B prints <Hi on={on[3]}>20 pages per minute</Hi> without stopping. They start together and share an <Hi on={on[4]}>850-page job</Hi>. <Hi on={on[5]}>How many minutes</Hi> does the job take?
  </div>
);

const CH = ['16', '17', '18', '19', '20'];
/** Fixed-size chips: a pulse only recolours, nothing moves. */
const Choices: React.FC<{ cx: number; y: number; say?: number[]; bad?: number }> = ({ cx, y, say, bad }) => {
  const f = useCurrentFrame();
  return (
    <>
      {CH.map((c, i) => {
        const hot = !!say && f >= say[i] && f < (say[i + 1] ?? say[i] + 36);
        const col = i === bad ? RED : hot ? A : '#fff';
        return (
          <div key={i} style={{ position: 'absolute', left: cx - 548 + i * 224, top: y, width: 200, height: 84, boxSizing: 'border-box', borderRadius: 20, border: `6px solid ${col}`, background: i === bad ? RED_SOFT : '#fff', boxShadow: SHADOW, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 18, fontSize: 54, fontWeight: 900 }}>
            <span style={{ color: C.muted, fontSize: 48 }}>{'ABCDE'[i]}</span>{c}
          </div>
        );
      })}
    </>
  );
};

/** Pages sliding from both printers onto one pile. */
const Pages: React.FC<{ until: number }> = ({ until }) => {
  const f = useCurrentFrame();
  const fly = (from: number, col: string, per: number) =>
    range(Math.floor(until / per)).map((k) => {
      const p = ease(f, k * per, 26);
      if (f < k * per || p >= 1) return null;
      return <rect key={`${col}${k}`} x={from + (960 - from) * p - 38} y={690 - 90 * Math.sin(Math.PI * p)} width={76} height={56} rx={6} fill="#fff" stroke={col} strokeWidth={6} />;
    });
  const landed = Math.min(14, 2 + Math.floor(Math.max(0, f - 20) / 9));
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
      {range(landed).map((k) => <rect key={k} x={880 + (k % 3) * 3} y={800 - k * 11} width={160} height={18} rx={4} fill="#fff" stroke={k % 5 < 3 ? A : B} strokeWidth={5} />)}
      {fly(330, A, 18)}
      {fly(1590, B, 27)}
    </svg>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const jam = wf(scene, 0, 'jamming'), how = wf(scene, 0, 'how');
  const f = useCurrentFrame();
  return (
    <>
      <Printer x={200} y={250} w={480} id="A" jam={jam} />
      <Printer x={1240} y={250} w={480} id="B" />
      <Chip x={440} y={160} start={jam} color={RED}>Jam!</Chip>
      {f >= how && (
        <svg style={{ position: 'absolute', left: 810, top: 300, transform: `scale(${pop(f, how)})` }} width={300} height={320} viewBox="-150 -170 300 320">
          <rect x={-20} y={-165} width={40} height={40} rx={8} fill={INK} />
          <circle r={128} fill="#fff" stroke={INK} strokeWidth={14} />
          <text textAnchor="middle" dominantBaseline="central" y={8} fontSize={170} fontWeight={900} fill={RED}>?</text>
        </svg>
      )}
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, n = 0) => wf(scene, i, p, n);
  const jam = w(2, 'jams');
  return (
    <>
      <QCard x={60} y={130} w={1800} on={[w(1, 'thirty'), w(2, 'ninety'), w(2, 'stops'), w(3, 'twenty'), w(4, 'eight'), w(4, 'how')]} />
      <Choices cx={960} y={462} say={['sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty'].map((c) => w(5, c))} />
      <Printer x={60} y={580} w={250} id="A" jam={jam} />
      <Printer x={1190} y={580} w={250} id="B" />
      <Label x={330} y={590} start={w(1, 'thirty')}>30 per minute</Label>
      <Label x={330} y={660} start={w(2, 'ninety')} size={50}>after every 90 pages:</Label>
      <Label x={330} y={728} start={w(2, 'stops')} size={50} color={RED}>1 minute stop</Label>
      <Label x={1460} y={600} start={w(3, 'twenty')}>20 per minute</Label>
      <Label x={1460} y={680} start={w(3, 'without')} color="#089a66">no stops</Label>
      <Label x={1010} y={620} start={w(4, 'eight')} size={84} center>850</Label>
      <Label x={1010} y={715} start={w(4, 'eight')} center>pages</Label>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1);
  return (
    <>
      <QCard x={60} y={130} w={1800} />
      <Choices cx={960} y={462} />
      <Printer x={60} y={590} w={240} id="A" />
      <Printer x={1620} y={590} w={240} id="B" />
      <Cut to={L1}><Pages until={L1} /></Cut>
      <Cut from={L1}>
        <Label x={420} y={646}>Pages from both:</Label>
        <Bar x={400} w={1120} y={730} goal={850} />
      </Cut>
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <>
    <Countdown scene={scene} seconds={5} x={300} y={470} tick={TICK} />
    <QCard x={580} y={128} w={1290} size={49} />
    <Choices cx={1225} y={540} />
    <Printer x={600} y={645} w={195} id="A" still />
    <Label x={810} y={660} size={50}>30 per minute,</Label>
    <Label x={810} y={724} size={50} color={RED}>jams</Label>
    <Printer x={1270} y={645} w={195} id="B" still />
    <Label x={1480} y={660} size={50}>20 per minute,</Label>
    <Label x={1480} y={724} size={50} color="#089a66">no stops</Label>
  </>
);

/** One round, cell by cell: A's row (with its stop) over B's row. */
const RX = 340;
type RoundP = {
  a: number; b: number; on: number; cw: number;
  repeat?: number; full?: number; // pattern phase (solution 1 only)
  split: number; mins: number; stop: number; round: number; aTot: number; bIn: number; bTot: number; sum: number; aPart?: number; bPart?: number;
};
const Round: React.FC<RoundP> = ({ a, b, on, cw, repeat, full, split, mins, stop, round, aTot, bIn, bTot, sum, aPart, bPart }) => {
  const f = useCurrentFrame();
  const n = on + 1, xe = RX + n * cw, xs = RX + on * cw;
  const batch = a * on, bt = b * n;
  const YA = 295, YB = 475, H = 145;
  return (
    <>
      <Printer x={120} y={YA - 40} w={180} id="A" jam={stop} />
      <div style={{ opacity: 0.35 + 0.65 * ease(f, bIn, 10) }}><Printer x={120} y={YB - 28} w={180} id="B" still={f < bIn} /></div>
      {f < split && <Cell x={RX} y={YA} w={on * cw} h={H} kind="A" v={`${batch} pages`} />}
      {f >= split && range(on).map((k) => <Cell key={k} x={RX + k * cw} y={YA} w={cw} h={H} kind="A" v={a} size={68} />)}
      <Cell x={xs} y={YA} w={cw} h={H} kind="stop" v="stop" start={repeat ?? 10} size={60} ring={stop} />
      {repeat !== undefined && (
        <Cut to={split}>
          <Cell x={xe} y={YA} w={on * cw} h={H} kind="A" v={`${batch} pages`} start={repeat + 10} />
        </Cut>
      )}
      {full !== undefined && <Cut to={mins}><Over x1={RX} x2={xe} y={YA - 34} start={full}>one full round</Over></Cut>}
      <Cut from={mins} to={round}>
        <Over x1={RX} x2={xs} y={YA - 34} color={A}>{on} minutes</Over>
        <Over x1={xs} x2={xe} y={YA - 34} start={stop} color={RED}>1 minute</Over>
      </Cut>
      <Over x1={RX} x2={xe} y={YA - 34} start={round}>1 round = {n} minutes</Over>
      {f < bIn && (
        <div style={{ position: 'absolute', left: RX + 4, top: YB, width: n * cw - 8, height: H, boxSizing: 'border-box', border: '5px dashed #cfd4e2', borderRadius: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 54, fontWeight: 800, color: C.muted }}>and printer B?</div>
      )}
      {range(n).map((k) => <Cell key={k} x={RX + k * cw} y={YB} w={cw} h={H} kind="B" v={b} start={bIn + k * 7} size={68} />)}
      <Eq x={xe + 40} y={YA + 32} parts={[[T`${on}\times ${a}`, aPart ?? aTot], [T`{}= ${batch}`, aTot]]} />
      <Eq x={xe + 40} y={YB + 32} parts={[[T`${n}\times ${b}`, bPart ?? bTot], [T`{}= ${bt}`, bTot]]} />
      <Cut to={sum - 24}><Label x={960} y={705} center size={66} color={C.muted} start={repeat ?? 10}>How many pages in every round?</Label></Cut>
      <Eq x={960} y={690} center size={84} parts={[[T`${batch}+${bt}`, sum - 24], [T`{}= ${batch + bt}${tx('pages every round')}`, sum]]} />
    </>
  );
};

const Cycle: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, n = 0) => wf(scene, i, p, n);
  return (
    <Round a={30} b={20} on={3} cw={215} repeat={w(0, 'repeats')} full={w(0, 'one')} split={w(1, 'thirty')} mins={w(1, 'three')} stop={w(1, 'stopped')}
      round={w(2, 'four')} aTot={w(2, 'ninety')} aPart={w(2, 'printer')} bIn={w(3, 'runs')} bPart={w(3, 'four', 1)} bTot={w(3, 'eighty')} sum={w(4, 'one')} />
  );
};

const Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, n = 0) => wf(scene, i, p, n);
  const L2 = at(scene, 2), L4 = at(scene, 4);
  const s680 = w(0, 'six'), s16 = w(0, 'sixteen'), run = w(2, 'both'), fifty = w(2, 'fifty');
  const tot = [w(3, 'seven'), at(scene, 3) + 68, w(3, 'eight')]; // words.json has 780 at 97; the audio says it at 68
  const jam = w(4, 'jams'), last = w(5, 'twenty'), done = w(5, 'one'), how = w(6, 'how'), ans = w(7, 'twenty');
  const X = 330, cw = 240, cx = (k: number) => X + (k + 0.5) * cw;
  const pages = f >= done ? 850 : f >= tot[2] ? 830 : f >= tot[1] ? 780 : f >= tot[0] ? 730 : 680;
  return (
    <>
      <Confetti x={1590} y={380} start={ans} seed={7} />
      {range(4).map((k) => <Block key={k} x={X + k * cw} y={130} w={cw} h={88} v="170" />)}
      <Label x={1330} y={140} start={s680} size={50}>680 pages</Label>
      <Label x={1592} y={140} start={s16} size={50}>· 16 min</Label>
      <Cut to={L2}>
        <Eq x={960} y={280} center size={84} parts={[[T`4\times 170`, 10], [T`{}= 680${tx('pages')}`, s680]]} />
        <Eq x={960} y={400} center size={84} parts={[[T`4\times 4`, w(0, 'in')], [T`{}= 16${tx('minutes')}`, s16]]} />
        <Eq x={960} y={530} center size={84} parts={[[T`850-680`, at(scene, 1)], [T`{}= 170${tx('to go')}`, w(1, 'one')]]} />
      </Cut>
      <Cut from={L2}>
        <Label x={60} y={236} color={C.muted} size={50}>minute</Label>
        <Dot x={250} y={352} id="A" color={A} />
        <Dot x={250} y={452} id="B" color={B} />
        {range(3).map((k) => (
          <div key={k}>
            <Label x={cx(k)} y={234} start={k * 6} center>{17 + k}</Label>
            <Cell x={X + k * cw} y={307} w={cw} h={90} kind="A" v={30} start={run + k * 9} ring={w(4, 'ninety')} />
            <Cell x={X + k * cw} y={407} w={cw} h={90} kind="B" v={20} start={run + k * 9} />
            <Label x={cx(k)} y={502} start={fifty + k * 6} center color={C.blue}>+50</Label>
            <Label x={cx(k)} y={566} start={tot[k]} center size={58}>{[730, 780, 830][k]}</Label>
          </div>
        ))}
        <Cell x={X + 3 * cw} y={307} w={cw} h={90} kind="stop" v="stop" start={jam} />
        <Cell x={X + 3 * cw} y={407} w={cw} h={90} kind="B" v={20} start={last} />
        <Label x={cx(3)} y={502} start={last} center color={C.blue}>+20</Label>
        <Label x={cx(3)} y={566} start={done} center size={58}>850</Label>
        <Cut to={L4}><Eq x={1350} y={362} parts={[[T`30+20`, run + 30], [T`{}= 50`, fifty]]} /></Cut>
        <Cut from={L4} to={last}>
          <Eq x={1350} y={312} parts={[[T`3\times 30`, w(4, 'just')], [T`{}= 90`, w(4, 'ninety')]]} />
          <Label x={1350} y={402} start={jam} color={RED}>so A jams again</Label>
        </Cut>
        <Cut from={last} to={how}>
          <Eq x={1350} y={312} parts={[[T`850-830`, last], [T`{}= 20`, last + 6]]} />
          <Label x={1350} y={402} start={w(5, 'alone')} color="#089a66">B alone: 1 minute</Label>
        </Cut>
        <Cut from={how} to={ans}>
          <Label x={cx(3)} y={234} center color={RED}>?</Label>
          <Label x={1590} y={330} center size={150} color={RED} start={how}>?</Label>
        </Cut>
        <Cut from={ans}>
          <Label x={cx(3)} y={234} center color="#089a66">20</Label>
          <Chip x={1590} y={530} start={ans + 8} color={C.green}>E · 20 minutes</Chip>
        </Cut>
        <Badge x={1590} y={385} value="20" start={ans} />
      </Cut>
      <Label x={120} y={660} start={s680}>{pages} pages done</Label>
      <Bar y={735} goal={850} keys={[[s680, 680], [tot[0], 730], [tot[1], 780], [tot[2], 830], [done, 850]]} />
    </>
  );
};

/** Printer A's minutes, numbered; the ones in `red` are stops. */
const Minutes: React.FC<{ n: number; y: number; x?: number; step?: number; red?: Record<number, number>; start?: (k: number) => number }> = ({ n, y, x = 120, step = 84, red = {}, start = () => -99 }) => (
  <>{range(n).map((i) => <Cell key={i} x={x + i * step} y={y} w={step} h={88} kind="A" v={i + 1} start={start(i + 1)} red={red[i + 1]} size={48} />)}</>
);

const Sol2: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, n = 0) => wf(scene, i, p, n);
  const L1 = at(scene, 1), L6 = at(scene, 6);
  const s17 = w(1, 'seventeen'), f50 = w(4, 'fifty'), fin = w(5, 'finishes');
  const jams = [w(2, 'four', 1), w(2, 'eight'), w(2, 'twelve'), w(2, 'sixteen')], m18 = w(4, 'eighteen'), m19 = w(4, 'nineteen');
  return (
    <>
      <Cut to={L1}>
        <Panel x={120} y={200} w={820} h={560} color={A} />
        <Panel x={980} y={200} w={820} h={560} color={RED} />
        <Dot x={200} y={280} id="1" color={A} />
        <Dot x={1060} y={280} id="2" color={RED} />
        <Printer x={370} y={270} w={320} id="A" />
        <Printer x={1230} y={270} w={320} id="A" jam={-20} />
        <Label x={530} y={640} center size={60} start={w(0, 'guess')}>Guess: no jams at all</Label>
        <Label x={1390} y={640} center size={60} start={w(0, 'too')}>Repair: fix the jams</Label>
      </Cut>
      <Cut from={L1}>
        <Eq x={120} y={140} parts={[[T`30+20`, L1], [T`{}= 50${tx('pages a minute')}`, w(1, 'fifty')]]} />
        <Eq x={120} y={240} parts={[[T`850\div 50`, w(1, 'job')], [T`{}= 17${tx('minutes')}`, s17]]} />
        <Printer x={1330} y={125} w={220} id="A" jam={w(2, 'lost')} />
        <Printer x={1590} y={125} w={220} id="B" />
        <Label x={120} y={345} start={s17} color={A} size={50}>Printer A, minute by minute:</Label>
        <Minutes n={20} y={415} start={(k) => (k <= 17 ? s17 + k : k === 18 ? m18 : k === 19 ? m19 : w(5, 'stopped'))}
          red={{ 4: jams[0], 8: jams[1], 12: jams[2], 16: jams[3], 20: w(5, 'stopped') }} />
        <Cut to={L6}>
          <Eq x={120} y={520} parts={[[T`4${tx('lost minutes')}`, w(2, 'four')], [T`{}\times 30`, w(3, 'thirty')], [T`{}= 120${tx('pages short')}`, w(3, 'one')]]} />
          <Eq x={120} y={600} parts={[[T`120-50-50`, f50], [T`{}= 20${tx('pages short')}`, w(4, 'twenty')]]} />
          <Label x={120} y={690} start={fin} size={58} color="#089a66">Next minute: B adds the last 20</Label>
          <Chip x={1410} y={602} start={w(5, 'alone')} color={C.green}>20 minutes ✓</Chip>
          <Cut to={jams[0]}><Label x={120} y={694} color={C.muted}>Pages, if A never jams:</Label></Cut>
          <Cut from={jams[0]} to={fin}><Label x={120} y={694}>Pages really done:</Label></Cut>
          <Bar y={768} goal={850} keys={[[s17, 850], ...jams.map((j, i): [number, number] => [j, 820 - 30 * i]), [m18, 780], [m19, 830], [fin, 850]]} />
        </Cut>
        <Cut from={L6}>
          <Panel x={120} y={545} w={1680} h={260} color={B} />
          <Label x={960} y={580} center size={60}>When would you pick this one?</Label>
          <Label x={960} y={680} center size={68} color="#089a66" start={w(6, 'only')}>Only a few stops to fix</Label>
        </Cut>
      </Cut>
    </>
  );
};

const TrapBox: React.FC<{ bad: number; children: React.ReactNode }> = ({ bad, children }) => (
  <>
    <Choices cx={960} y={130} bad={bad} />
    <Panel x={80} y={245} w={1760} h={590} color={RED} />
    {children}
  </>
);
/** Traps A and B. C and D are a scene of their own, so B's correction stays up 2 s after "never jams". */
const Traps: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, n = 0) => wf(scene, i, p, n);
  const L1 = at(scene, 1), s680 = w(0, 'only'), fix = w(1, 'never');
  return (
    <>
      <Cut to={L1}>
        <TrapBox bad={0}>
          {range(4).map((k) => <Block key={k} x={240 + k * 360} y={295} w={360} h={120} v="170" />)}
          <Label x={960} y={445} center size={64} start={w(0, 'four')}>4 full rounds</Label>
          <Label x={160} y={618} start={s680} size={60} color={RED}>only 680 pages</Label>
          <Bar x={160} w={1600} y={705} goal={850} keys={[[s680, 680]]} />
        </TrapBox>
      </Cut>
      <Cut from={L1}>
        <TrapBox bad={1}>
          <Label x={960} y={295} center size={64} strike={fix}>Printer A never jams</Label>
          <Minutes n={17} y={440} x={160} step={94} red={{ 4: fix, 8: fix + 3, 12: fix + 6, 16: fix + 9 }} />
          <Eq x={960} y={600} center size={76} parts={[[T`850\div 50`, L1], [T`{}= 17`, w(1, 'seventeen')]]} />
          <Label x={960} y={715} center size={60} start={fix} color={RED}>But A jams after every 90 pages</Label>
        </TrapBox>
      </Cut>
    </>
  );
};

const TrapsCD: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, n = 0) => wf(scene, i, p, n);
  const L1 = at(scene, 1), added = w(0, 'added'), jam = w(0, 'jam'), s830 = w(1, 'eight');
  return (
    <>
      <Cut to={L1}>
        <TrapBox bad={2}>
          <Label x={960} y={295} center size={64} strike={jam}>17 minutes + just 1 jam</Label>
          <Minutes n={17} y={440} x={160} step={84} />
          <Cell x={160 + 17 * 84 + 20} y={440} w={150} h={88} kind="stop" v="stop" start={added} />
          <Eq x={960} y={590} center size={76} parts={[[T`17`, -99], [T`{}+1`, added], [T`{}= 18`, w(0, 'one')]]} />
          <Label x={960} y={715} center size={60} start={jam} color={RED}>But A has 4 jams by minute 17</Label>
        </TrapBox>
      </Cut>
      <Cut from={L1}>
        <TrapBox bad={3}>
          <Label x={960} y={295} center size={64}>Stop after minute 19?</Label>
          <Minutes n={19} y={420} x={162} red={{ 4: 0, 8: 0, 12: 0, 16: 0 }} />
          <Label x={160} y={610} start={s830} size={60} color={RED}>only 830 pages: 20 missing</Label>
          <Bar x={160} w={1600} y={705} goal={850} keys={[[s830, 830]]} />
        </TrapBox>
      </Cut>
    </>
  );
};

const VCards: React.FC<{ t: number[]; jam?: number; goal?: number[] }> = ({ t, jam, goal = [-99, -99] }) => (
  <>
    <Cut to={goal[0]}><Label x={960} y={650} center size={64} color={C.muted}>New printers, new numbers</Label></Cut>
    <Panel x={80} y={135} w={860} h={420} color={A} />
    <Panel x={980} y={135} w={860} h={420} color={B} />
    <Printer x={110} y={210} w={270} id="A" jam={jam} />
    <Printer x={1010} y={210} w={270} id="B" />
    <Label x={410} y={185} start={t[0]} size={60}>40 per minute</Label>
    <Label x={410} y={305} start={t[2]}>after every 80:</Label>
    <Label x={410} y={375} start={t[1]} color={RED}>1 minute stop</Label>
    <Label x={1310} y={245} start={t[3]} size={60}>10 per minute</Label>
    <Label x={1310} y={345} start={t[4]} color="#089a66">no stops</Label>
    <Label x={960} y={600} center size={72} start={goal[0]}>How many minutes</Label>
    <Label x={960} y={700} center size={72} start={goal[1]}>for 490 pages?</Label>
  </>
);
const Variant: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string) => wf(scene, i, p);
  return <VCards t={[w(0, 'forty'), w(0, 'stops'), w(0, 'after'), w(1, 'ten'), w(1, 'without')]} jam={w(0, 'stops')} goal={[w(2, 'how'), w(2, 'four')]} />;
};
const Try2: SceneComponent = ({ scene }) => (
  <>
    <Countdown scene={scene} seconds={5} x={300} y={470} tick={TICK} />
    <Panel x={580} y={135} w={1280} h={225} color={A} />
    <Printer x={610} y={155} w={190} id="A" still />
    <Label x={840} y={165} size={58}>40 pages per minute</Label>
    <Label x={840} y={250} color={RED}>1 minute stop after every 80</Label>
    <Panel x={580} y={380} w={1280} h={225} color={B} />
    <Printer x={610} y={400} w={190} id="B" still />
    <Label x={840} y={410} size={58}>10 pages per minute</Label>
    <Label x={840} y={495} color="#089a66">no stops</Label>
    <Label x={1220} y={640} center size={66}>Working together:</Label>
    <Label x={1220} y={730} center size={66}>how many minutes for 490 pages?</Label>
  </>
);

const VariantAnswer: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, n = 0) => wf(scene, i, p, n);
  const L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4);
  const s440 = w(2, 'four', 1), s12 = w(2, 'twelve'), s40 = w(3, 'forty'), s10 = w(3, 'ten'), one = w(3, 'one'), ans = w(5, 'thirteen');
  const two = w(0, 'two');
  return (
    <>
      <Confetti x={1590} y={385} start={ans} seed={11} />
      <Cut to={L2}>
        <Round a={40} b={10} on={2} cw={310} split={two} mins={two + 14} stop={w(0, 'one', 1)} round={w(0, 'three')}
          aPart={w(1, 'makes')} aTot={w(1, 'eighty')} bIn={w(1, 'printer', 1)} bPart={w(1, 'makes', 1)} bTot={w(1, 'thirty')} sum={at(scene, 1) + 133 /* words.json has 110 at 159; the audio says it at 133 */} />
      </Cut>
      <Cut from={L2}>
        {range(4).map((k) => <Block key={k} x={120 + k * 280} y={130} w={280} h={100} v="110" on={2 / 3} />)}
        <Eq x={120} y={260} parts={[[T`4\times 110`, L2 + 10], [T`{}= 440${tx('pages')}`, s440]]} />
        <Eq x={120} y={350} parts={[[T`4\times 3`, w(2, 'in')], [T`{}= 12${tx('minutes')}`, s12]]} />
        <Eq x={120} y={440} parts={[[T`490-440`, L3], [T`{}= 50${tx('to go')}`, L3 + 4]]} />
        <Label x={1130} y={262} center size={50} start={w(3, 'new')}>next minute</Label>
        <Cell x={1020} y={330} w={220} h={95} kind="A" v={40} start={s40} />
        <Cell x={1020} y={435} w={220} h={95} kind="B" v={10} start={s10} />
        <Eq x={120} y={535} parts={[[T`40+10`, s10], [T`{}= 50${tx('in 1 minute')}`, one]]} />
        <Cut from={L4} to={ans}>
          <Label x={1590} y={330} center size={150} color={RED}>?</Label>
        </Cut>
        <Badge x={1590} y={385} value="13" start={ans} />
        <Chip x={1590} y={530} start={ans + 8} color={C.green}>13 minutes</Chip>
        <Label x={120} y={655} start={s440}><Cut to={one}>440 pages done</Cut><Cut from={one}>490 pages done</Cut></Label>
        <Bar y={735} goal={490} keys={[[s440, 440], [one, 490]]} />
      </Cut>
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, n = 0) => wf(scene, i, p, n);
  const open = w(0, 'check');
  return (
    <>
      {range(4).map((k) => <Block key={k} x={90 + k * 270} y={330} w={270} h={210} v="170" />)}
      <Cut to={open}><Cell x={1190} y={330} w={640} h={210} kind="both" v="last round" size={64} /></Cut>
      <Cut from={open}>
        {range(4).map((k) => (
          <div key={k}>
            <Cell x={1190 + k * 160} y={330} w={160} h={100} kind={k < 3 ? 'A' : 'stop'} v={k < 3 ? 30 : 'stop'} size={k < 3 ? 60 : 50} />
            <Cell x={1190 + k * 160} y={440} w={160} h={100} kind="B" v={20} size={60} />
          </div>
        ))}
      </Cut>
      <Label x={630} y={220} center size={62} start={w(0, 'count')}>1. Count full rounds</Label>
      <Label x={1510} y={220} center size={62} start={open}>2. Check each minute</Label>
      <Label x={960} y={650} center size={76} color={A} start={w(1, 'stops')}>Stops and starts? Look for the round!</Label>
      <SignOff start={w(1, 'keep')} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro, question: Question, asked: Asked, try1: Try1, 'sol1-cycle': Cycle, 'sol1-count': Count, sol2: Sol2, traps: Traps, 'traps-cd': TrapsCD,
  variant: Variant, try2: Try2, 'variant-answer': VariantAnswer, recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['How', 'many', <span key="m" style={{ color: RED }}>minutes?</span>]}>
    <div style={{ position: 'relative', width: 640, height: 640 }}>
      <Printer x={0} y={20} w={310} id="A" jam={-20} />
      <Printer x={330} y={20} w={310} id="B" still />
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={640} height={640}>
        {range(9).map((k) => <rect key={k} x={150 + (k % 3) * 5} y={600 - k * 15} width={330} height={24} rx={6} fill="#fff" stroke={k % 5 < 3 ? A : B} strokeWidth={6} />)}
      </svg>
      <div style={{ position: 'absolute', left: 0, width: 640, top: 325, textAlign: 'center', fontSize: 120, fontWeight: 900 }}>850</div>
    </div>
  </ThumbFrame>
);
