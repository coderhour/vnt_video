import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-painters-five-hours-less';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const AMT = '#b86f00';
const AMS = 'rgba(245, 159, 10, 0.2)';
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

const cs = (t: React.ReactNode, c: string) => <span style={{ color: c }}>{t}</span>;
const ct = (tex: string, c: string) => <Tex tex={tex} size={64} color={c} />;

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 64, center = false, color = C.ink, lastColor, end = INF,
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

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; rot?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 50, center = false, soft = false, rot = 0, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) rotate(${rot}deg) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: Math.max(48, size), fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; italic?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = true, italic = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 10)) * 12}px)`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: weight, fontStyle: italic ? 'italic' : 'normal', color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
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

// ---------- the three time bars (always off-scale before an answer) ----------
const Seg: React.FC<{ x: number; y: number; w: number; h: number; color: string; soft?: boolean; start: number; end?: number; ts?: number; fs?: number; children?: React.ReactNode }> = ({ x, y, w, h, color, soft, start, end = INF, ts, fs = 48, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 14);
  if (p < 0.02 || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w * p, height: h, boxSizing: 'border-box', overflow: 'hidden', borderRadius: 16, background: soft ? AMS : color, border: soft ? `5px solid ${color}` : 'none', opacity: 1 - ease(f, end - 7, 7) }}>
      <div style={{ position: 'absolute', left: soft ? -5 : 0, top: soft ? -5 : 0, width: w, height: h, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: fs, fontWeight: 900, color: soft ? AMT : color === AMB ? INK : '#fff', opacity: ease(f, ts ?? start + 8, 8), whiteSpace: 'nowrap' }}>{children}</div>
    </div>
  );
};

type BarsP = {
  ys: [number, number, number]; h: number; x0?: number; tw: number; fw: number; gw: number; tLabel: string; gLabel: string;
  rows: [number, number, number]; tTextAt: number; gapAt: number; note?: number; noteX?: number; noteY?: number;
};
const NAMES: [string, string, string] = ['Together', 'Fast alone', 'Slow alone'];
const Bars: React.FC<BarsP> = ({ ys, h, x0 = 440, tw, fw, gw, tLabel, gLabel, rows, tTextAt, gapAt, note = INF, noteX = x0 + tw + 60, noteY }) => {
  const f = useCurrentFrame();
  const cols = [GRN, VIO, AMB];
  const tcol = [GRN, VIO, AMT];
  const wid = [tw, fw, fw];
  return (
    <>
      {ys.map((y, i) => (
        <div key={i}>
          <div style={{ position: 'absolute', left: x0 - 18 - 320, top: y, width: 320, height: h, display: 'flex', alignItems: 'center', justifyContent: 'flex-end', fontSize: 48, fontWeight: 800, color: tcol[i], opacity: ease(f, rows[i], 10), whiteSpace: 'nowrap' }}>{NAMES[i]}</div>
          <Seg x={x0} y={y} w={wid[i]} h={h} color={cols[i]} start={rows[i]} ts={i === 0 ? tTextAt : undefined}>
            {i === 0 ? tLabel : '?'}
          </Seg>
        </div>
      ))}
      <Seg x={x0 + fw} y={ys[2]} w={gw} h={h} color={AMB} soft start={gapAt}>{gLabel}</Seg>
      <div style={{ position: 'absolute', left: noteX, top: noteY ?? ys[0] + 8, fontSize: 48, fontWeight: 700, fontStyle: 'italic', color: C.muted, whiteSpace: 'nowrap', opacity: ease(f, note, 12) }}>not drawn to scale</div>
    </>
  );
};

// ---------- job bar: ONE whole room, drawn to true scale ----------
type JSeg = { frac: number; color: string; at: number };
const who = (c: string) => (c === VIO ? 'fast' : 'slow');
const JobBar: React.FC<{ x: number; y: number; w: number; h?: number; segs: JSeg[]; start?: number; end?: number; flash?: number; gapGlow?: number; overGlow?: number; one?: number }> = ({
  x, y, w, h = 90, segs, start = -30, end = INF, flash = INF, gapGlow = INF, overGlow = INF, one = INF,
}) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (1 - ease(f, end - 7, 7));
  if (o <= 0.01) return null;
  const total = segs.reduce((a, b) => a + b.frac, 0);
  let acc = 0;
  const full = f >= flash;
  const pulse = (a: number) => 0.55 + 0.45 * Math.abs(Math.sin(Math.min(f - a, 90) / 9));
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, opacity: o }}>
      <div style={{ position: 'absolute', inset: 0, background: '#fff', border: `5px solid ${full ? OK : f >= overGlow ? RED : INK}`, borderRadius: 16, boxSizing: 'border-box', boxShadow: full ? '0 0 0 8px rgba(33,196,93,0.25)' : undefined }} />
      {segs.map((s, i) => {
        const x0 = acc * w;
        acc += s.frac;
        const p = ease(f, s.at, 20);
        if (p <= 0.01) return null;
        return <div key={i} style={{ position: 'absolute', left: x0, top: 0, width: s.frac * w * p, height: h, background: s.color, borderRadius: i === 0 ? '16px 0 0 16px' : acc > 0.999 ? '0 16px 16px 0' : 0 }} />;
      })}
      {f >= gapGlow && total < 1 && (
        <div style={{ position: 'absolute', left: total * w, top: 0, width: (1 - total) * w, height: h, boxSizing: 'border-box', border: `5px dashed ${RED}`, background: `rgba(239,67,67,${0.3 * pulse(gapGlow)})`, borderRadius: 14 }} />
      )}
      {f >= overGlow && total > 1 && (
        <div style={{ position: 'absolute', left: w, top: 0, width: (total - 1) * w, height: h, boxSizing: 'border-box', border: `5px solid ${RED}`, background: `rgba(239,67,67,${0.45 * pulse(overGlow)})`, borderRadius: '0 14px 14px 0' }} />
      )}
      {segs.map((s, i) => {
        const a = segs.slice(0, i).reduce((t, q) => t + q.frac, 0) * w;
        return <div key={i} style={{ position: 'absolute', left: a, top: 0, width: Math.min(a + s.frac * w, w) - a, height: h, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, color: s.color === AMB ? INK : '#fff', opacity: ease(f, s.at + 14, 8) }}>{who(s.color)}</div>;
      })}
      {f >= one && (
        <>
          <div style={{ position: 'absolute', left: w - 3, top: -18, height: h + 32, borderLeft: `6px dashed ${INK}`, opacity: ease(f, one, 10) }} />
          <div style={{ position: 'absolute', left: w, top: -84, transform: 'translateX(-50%)', fontSize: 48, fontWeight: 800, opacity: ease(f, one, 10), whiteSpace: 'nowrap' }}>1 room</div>
        </>
      )}
    </div>
  );
};

// ---------- question card and the five choice chips ----------
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m0?: number; m1?: number; m2?: number; m3?: number; variant?: boolean }> = ({ x = 60, y = 130, w, sz, m0 = INF, m1 = INF, m2 = INF, m3 = INF, variant = false }) => {
  const f = useCurrentFrame();
  const mk = (on: number, c: React.ReactNode) => (on >= INF ? <span>{c}</span> : <Mark on={on}><span style={{ fontWeight: 700 }}>{c}</span></Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      {variant ? (
        <>
          {mk(m0, 'Two gardeners working together')} weed a park in {mk(m1, '12 hours')}. Alone, the faster gardener would take {mk(m2, '7 hours less')} than the slower one. {mk(m3, 'How many hours would the faster gardener take alone?')}
        </>
      ) : (
        <>
          {mk(m0, 'Two painters working together')} paint a room in {mk(m1, '6 hours')}. Alone, the faster painter would take {mk(m2, '5 hours less')} than the slower painter. {mk(m3, 'How many hours would the faster painter take alone?')}
        </>
      )}
    </div>
  );
};
const LET = ['A', 'B', 'C', 'D', 'E'];
const VAL = ['5', '8', '10', '12', '15'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[] }> = ({ x, y, size, pulses = [] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, whiteSpace: 'nowrap', ...fadeUp(f, 0, 8) }}>
      {VAL.map((v, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        return (
          <div key={i} style={{ whiteSpace: 'nowrap', background: C.card, color: C.ink, border: `4px solid ${p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 28px', fontSize: Math.max(48, size), fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${1 + 0.1 * p})` }}>
            <span style={{ color: VIO }}>{LET[i]}</span> {v}
          </div>
        );
      })}
    </div>
  );
};

/** The five choices as a strip: wrong ones dim with a reason, one gets a "?", then it turns green with a check. */
const Strip: React.FC<{ y: number; start: number; dim: [number, number, string][]; q: number; green: number; check: number }> = ({ y, start, dim, q, green, check }) => {
  const f = useCurrentFrame();
  return (
    <>
      {VAL.map((v, i) => {
        const cx = 300 + i * 330;
        const d = dim.find((a) => a[0] === i);
        const dimmed = d && f >= d[1];
        const g = i === 2 && f >= green;
        return (
          <div key={i}>
            <div style={{ position: 'absolute', left: cx, top: y, transform: `translateX(-50%) scale(${g ? Math.min(1.12, pop(f, green)) : 1})`, whiteSpace: 'nowrap', background: g ? OK : C.card, color: g ? '#fff' : C.ink, borderRadius: 18, padding: '8px 30px', fontSize: 56, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', opacity: ease(f, start, 10) * (dimmed ? 0.3 : 1) }}>
              <span style={{ color: g ? '#fff' : VIO }}>{LET[i]}</span> {v}{g && f >= check ? ' ✓' : ''}
            </div>
            {d && <Label x={cx} y={y + 100} start={d[1]} size={48} color={RED}>{d[2]}</Label>}
          </div>
        );
      })}
      <Label x={300 + 2 * 330} y={y - 100} start={q} end={green} size={84} color={VIO} weight={900}>?</Label>
    </>
  );
};

// ---------- the painters and the wall (intro and thumbnail) ----------
const Painter: React.FC<{ x: number; color: string; hand: [number, number]; flip?: boolean }> = ({ x, color, hand, flip }) => (
  <g transform={`translate(${x} 600) scale(${flip ? -1 : 1} 1)`}>
    <rect x={-42} y={-110} width={30} height={110} rx={10} fill="#4a4f63" />
    <rect x={10} y={-110} width={30} height={110} rx={10} fill="#4a4f63" />
    <rect x={-56} y={-270} width={112} height={180} rx={44} fill={color} />
    <circle cx={0} cy={-325} r={46} fill="#f3c9a5" />
    <path d="M-48 -335 A48 48 0 0 1 48 -335 Z" fill={color} />
    <line x1={36} y1={-225} x2={hand[0]} y2={hand[1]} stroke={color} strokeWidth={24} strokeLinecap="round" />
    <rect x={hand[0] - 22} y={hand[1] - 70} width={44} height={140} rx={14} fill={color} stroke="#fff" strokeWidth={5} />
  </g>
);
/** Work in progress: each painter starts at an own side, the middle is still bare. The split is off-scale on purpose (verify.py). */
const WallArt: React.FC<{ names: [string, string]; size: number }> = ({ names, size }) => (
  <svg viewBox="0 0 1200 640" style={{ width: '100%', height: '100%' }}>
    <rect x={40} y={10} width={1120} height={520} rx={8} fill="#f1ece3" stroke="#d8cfc0" strokeWidth={6} />
    <path d="M1160 10 H885 C930 110, 840 190, 885 280 S850 430, 890 530 H1160 Z" fill="#ffe2b5" />
    <path d="M40 10 H560 C515 110, 615 190, 560 280 S600 430, 550 530 H40 Z" fill="#b7a8ff" />
    <rect x={40} y={530} width={1120} height={50} fill="#e0d6c6" />
    <Painter x={330} color={VIO} hand={[225, -250]} />
    <Painter x={1090} color={AMB} hand={[210, -250]} flip />
    <text x={330} y={200} textAnchor="middle" fontSize={size} fontWeight={900} fill={INK}>{names[0]}</text>
    <text x={1086} y={200} textAnchor="middle" fontSize={size} fontWeight={900} fill={INK}>{names[1]}</text>
  </svg>
);

const Clock: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <svg width={200} height={200} viewBox="-100 -100 200 200" style={{ position: 'absolute', left: x - 100, top: y - 100, transform: `scale(${pop(f, start)})` }}>
      <circle r={92} fill="#fff" stroke={INK} strokeWidth={10} />
      <line x1={0} y1={0} x2={0} y2={-50} stroke={GRN} strokeWidth={9} strokeLinecap="round" />
      <line x1={0} y1={0} x2={34} y2={0} stroke={VIO} strokeWidth={11} strokeLinecap="round" />
      <circle r={9} fill={INK} />
    </svg>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tw = wf(scene, 0, 'painters');
  return (
    <>
      <div style={{ position: 'absolute', left: 160, top: 150, width: 1200, height: 640, opacity: ease(f, tw, 10) }}>
        <WallArt names={['fast', 'slow']} size={48} />
      </div>
      <Clock x={1620} y={380} start={wf(scene, 0, 'alone')} />
      <Label x={1620} y={500} start={wf(scene, 0, 'alone')} size={72} color={VIO} weight={900}>?</Label>
      <Label x={1620} y={680} start={tw} size={48} color={C.muted} weight={700} italic>not drawn to scale</Label>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = ['five', 'eight', 'ten', 'twelve', 'fifteen'].map((w) => wf(scene, 3, w));
  return (
    <>
      <QCard w={1800} sz={50} m0={wf(scene, 1, 'two painters')} m1={wf(scene, 1, 'six')} m2={wf(scene, 2, 'five')} m3={wf(scene, 3, 'how')} />
      <ChoiceRow x={120} y={450} size={56} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const MAIN: Omit<BarsP, 'ys' | 'h' | 'rows' | 'tTextAt' | 'gapAt'> = { tw: 480, fw: 620, gw: 140, tLabel: '6 h', gLabel: '+5 h' };
const VARB: Omit<BarsP, 'ys' | 'h' | 'rows' | 'tTextAt' | 'gapAt'> = { tw: 480, fw: 600, gw: 140, tLabel: '12 h', gLabel: '+7 h' };

const Asked: SceneComponent = ({ scene }) => {
  const rows: [number, number, number] = [wf(scene, 0, 'both together'), wf(scene, 0, 'fast alone'), wf(scene, 0, 'slow alone')];
  return (
    <>
      <QCard w={1800} sz={48} />
      <ChoiceRow x={60} y={385} size={48} />
      <Bars {...MAIN} ys={[500, 600, 700]} h={80} rows={rows} tTextAt={wf(scene, 0, 'six')} gapAt={wf(scene, 1, 'five')} note={rows[1]} noteY={512} noteX={990} />
      <Chip x={1240} y={608} start={wf(scene, 1, 'we want')} color={GRN}>fast alone = ?</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={140} w={1240} sz={48} />
    <ChoiceRow x={60} y={470} size={48} />
    <Bars {...MAIN} ys={[580, 665, 750]} h={70} rows={[0, 0, 0]} tTextAt={0} gapAt={0} note={0} noteY={585} noteX={955} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: test the choices ----------
const BX = 140, BW = 1200, BY = 215;
const RoomLabel: React.FC<{ start: number; tag?: number; end?: number }> = ({ start, tag = INF, end = INF }) => (
  <>
    <Label x={BX} y={140} start={start} end={end} size={48} color={C.muted} center={false}>the whole room</Label>
    <Label x={BX + 385} y={140} start={tag} end={end} size={48} center={false}>in 6 hours</Label>
  </>
);

const Sol1Twelve: SceneComponent = ({ scene }) => {
  const t = (i: number, p = 0) => at(scene, i, p);
  const gl = wf(scene, 4, "isn't");
  return (
    <>
      <RoomLabel start={-30} tag={wf(scene, 0, 'in six hours')} />
      <JobBar x={BX} y={BY} w={BW} start={-30} segs={[{ frac: 1 / 2, color: VIO, at: wf(scene, 2, 'half') }, { frac: 6 / 17, color: AMB, at: wf(scene, 3, 'in six hours') }]} gapGlow={gl} one={wf(scene, 1, 'one whole')} />
      <EqSplit x={BX} y={340} end={t(2)} size={60} parts={[[cs('fast part', VIO), wf(scene, 1, 'two parts')], ['+', wf(scene, 1, 'add')], [cs('slow part', AMT), wf(scene, 1, 'up')], [T`= 1 \text{ room}`, wf(scene, 1, 'exactly')]]} />
      <Chip x={BX} y={330} start={wf(scene, 2, 'twelve')} color={INK} soft>Faster: try 12 hours</Chip>
      <EqSplit x={BX} y={440} color={VIO} parts={[[T`\dfrac{6}{12}`, wf(scene, 2, 'does')], [T`= \dfrac{1}{2}`, wf(scene, 2, 'half')]]} />
      <Label x={940} y={330} start={wf(scene, 3, 'slower')} size={48} color={AMT} center={false}>the slower one</Label>
      <EqSplit x={940} y={400} color={AMT} parts={[[T`12 + 5`, wf(scene, 3, 'five')], [T`= 17`, wf(scene, 3, 'seventeen')]]} />
      <EqSplit x={940} y={500} color={AMT} parts={[[T`\dfrac{6}{17}`, wf(scene, 3, 'in six')], [T`< \dfrac{1}{2}`, wf(scene, 3, 'less')]]} />
      <EqSplit x={BX} y={650} parts={[[ct(T`\dfrac{1}{2}`, INK), wf(scene, 4, 'half')], ['+', wf(scene, 4, 'plus')], [ct(T`\dfrac{6}{17}`, INK), wf(scene, 4, 'less')], [T`< 1`, wf(scene, 4, "isn't")]]} />
      <Chip x={580} y={690} start={wf(scene, 4, 'too slow')} color={RED} size={64} rot={-6}>too slow</Chip>
    </>
  );
};

const Sol1Eight: SceneComponent = ({ scene }) => {
  const t = (i: number, p = 0) => at(scene, i, p);
  const barEnd = wf(scene, 3, 'between'); // holds "too fast" for 2 s+
  const dimFast = wf(scene, 3, 'eight');
  const dimSlow = wf(scene, 3, 'twelve');
  const end4 = lineEnd(scene, 4);
  return (
    <>
      <RoomLabel start={-30} tag={-30} end={barEnd} />
      <JobBar x={BX} y={BY} w={BW} start={-30} end={barEnd} segs={[{ frac: 3 / 4, color: VIO, at: wf(scene, 0, 'three') }, { frac: 6 / 13, color: AMB, at: wf(scene, 1, 'six over') }]} overGlow={wf(scene, 2, 'more')} one={t(0, 0.9)} />
      <Chip x={BX} y={330} start={wf(scene, 0, 'eight')} end={barEnd} color={INK} soft>Faster: try 8 hours</Chip>
      <EqSplit x={BX} y={440} end={barEnd} color={VIO} parts={[[T`\dfrac{6}{8}`, wf(scene, 0, 'six over')], [T`= \dfrac{3}{4}`, wf(scene, 0, 'three')]]} />
      <Label x={940} y={330} start={wf(scene, 1, 'slower')} end={barEnd} size={48} color={AMT} center={false}>the slower one</Label>
      <EqSplit x={940} y={400} end={barEnd} color={AMT} parts={[[T`8 + 5`, wf(scene, 1, 'needs')], [T`= 13`, wf(scene, 1, 'thirteen')]]} />
      <EqSplit x={940} y={500} end={barEnd} color={AMT} parts={[[T`\dfrac{6}{13}`, wf(scene, 1, 'six over')], [T`> \dfrac{1}{4}`, wf(scene, 1, 'more')]]} />
      <EqSplit x={BX} y={650} end={barEnd} parts={[[ct(T`\dfrac{3}{4}`, INK), wf(scene, 2, 'more')], ['+', wf(scene, 2, 'more')], [ct(T`\dfrac{6}{13}`, INK), wf(scene, 2, 'more')], [T`> 1`, wf(scene, 2, 'one room')]]} />
      <Chip x={580} y={690} start={wf(scene, 2, 'too fast')} end={barEnd} color={RED} size={64} rot={-6}>too fast</Chip>
      {/* L4: the choices strip */}
      <EqSplit x={960} y={260} center end={t(4)} parts={[[T`8 <`, wf(scene, 3, 'eight')], [cs('fast alone', VIO), wf(scene, 3, 'and')], [T`< 12`, wf(scene, 3, 'twelve')]]} />
      <Strip y={580} start={barEnd} dim={[[0, dimFast, 'too fast'], [1, dimFast + 6, 'too fast'], [3, dimSlow, 'too slow'], [4, dimSlow + 6, 'too slow']]} q={wf(scene, 3, 'only one')} green={t(4)} check={wf(scene, 4, 'choice')} />
      <Label x={960} y={250} start={t(4)} end={t(5)} size={84} weight={900} color={OK}>10 hours</Label>
      <Chime start={end4} />
      {/* L6: the check */}
      <JobBar x={BX} y={BY} w={BW} start={t(5)} segs={[{ frac: 3 / 5, color: VIO, at: wf(scene, 5, 'six') }, { frac: 2 / 5, color: AMB, at: wf(scene, 5, 'plus six') }]} flash={wf(scene, 5, 'exactly')} />
      <RoomLabel start={t(5)} tag={t(5)} />
      <EqSplit x={1040} y={355} color={AMT} parts={[[cs('slower:', AMT), wf(scene, 5, 'fifteen')], [T`10 + 5 = 15`, wf(scene, 5, 'fifteen')]]} />
      <EqSplit x={BX} y={340} parts={[[ct(T`\dfrac{6}{10}`, VIO), wf(scene, 5, 'six')], [ct(T`+\: \dfrac{6}{15}`, AMT), wf(scene, 5, 'plus six')], [T`= \dfrac{3}{5}`, wf(scene, 5, 'three')], [T`+\: \dfrac{2}{5}`, wf(scene, 5, 'plus', 0, 0, 1)], [T`= 1`, wf(scene, 5, 'exactly')]]} />
    </>
  );
};

// ---------- solution 2: trade the work ----------
const X0 = 420;
const FW = 300, EW = 330, SW = 440; // off-scale on purpose: 6 h, extra, extra + 5 (verify.py checks no ruler lands on 10)
const Link: React.FC<{ x1: number; y1: number; x2: number; y2: number; start: number; end?: number; color: string }> = ({ x1, y1, x2, y2, start, end = INF, color }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth={7} strokeDasharray="16 12" strokeLinecap="round" />
    </svg>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const t = (i: number, p = 0) => at(scene, i, p);
  const FY = 230, SY = 430, H = 80;
  const e6 = t(6), e8 = t(8);
  return (
    <>
      {/* legend: whose part each colour paints */}
      <Chip x={BX} y={128} start={wf(scene, 1, 'six')} color={VIO} soft size={48}>fast painter's part</Chip>
      <Chip x={BX + 580} y={128} start={wf(scene, 1, "painter's")} color={AMT} soft size={48}>slow painter's part</Chip>
      {/* fast alone */}
      <Label x={X0 - 18 - 320} y={FY + 11} start={wf(scene, 0, 'picture')} size={48} color={VIO} center={false}><span style={{ display: 'inline-block', width: 320, textAlign: 'right' }}>Fast alone</span></Label>
      <Seg x={X0} y={FY} w={FW} h={H} color={VIO} start={wf(scene, 1, 'six')}>6 h</Seg>
      <Seg x={X0 + FW} y={FY} w={EW} h={H} color={AMB} start={wf(scene, 1, 'extra')}>extra</Seg>
      <Label x={X0 + FW} y={FY + H + 10} start={wf(scene, 2, 'takes')} end={t(3)} size={48} color={AMT} center={false}>slow one alone: 6 h</Label>
      {/* slow alone */}
      <Label x={X0 - 18 - 320} y={SY + 11} start={wf(scene, 3, 'slower')} size={48} color={AMT} center={false}><span style={{ display: 'inline-block', width: 320, textAlign: 'right' }}>Slow alone</span></Label>
      <Seg x={X0} y={SY} w={FW} h={H} color={AMB} start={wf(scene, 3, 'six')}>6 h</Seg>
      <Seg x={X0 + FW} y={SY} w={SW} h={H} color={VIO} start={wf(scene, 3, 'faster')} ts={wf(scene, 4, 'extra plus')}>extra + 5</Seg>
      <Label x={1260} y={FY + 11} start={wf(scene, 1, 'six')} size={48} color={C.muted} weight={700} center={false} italic>not drawn to scale</Label>
      {/* links between the same work */}
      <Link x1={X0 + FW + EW / 2} y1={FY + H} x2={X0 + FW / 2} y2={SY} start={wf(scene, 3, 'six')} end={t(4)} color={AMT} />
      <Chip x={X0 + FW + 180} y={327} start={wf(scene, 3, 'six')} end={t(4)} color={AMT} soft size={48}>same work</Chip>
      <Link x1={X0 + FW + SW / 2} y1={SY} x2={X0 + FW / 2} y2={FY + H} start={wf(scene, 4, 'fast one')} end={t(5)} color={VIO} />
      <Chip x={X0 + FW + SW / 2 + 40} y={327} start={wf(scene, 4, 'fast one')} end={t(5)} color={VIO} soft size={48}>same work</Chip>
      <Label x={X0 + FW} y={SY + H + 10} start={wf(scene, 4, 'fast one')} end={t(5)} size={48} color={VIO} center={false}>fast one alone: 6 h</Label>
      {/* L6: the ratio */}
      <Chip x={BX} y={535} start={wf(scene, 5, 'fast time')} end={e6} color={INK} soft size={48}>fast time : slow time stays the same</Chip>
      <EqSplit x={BX} y={640} end={e6} parts={[[ct(T`\dfrac{\text{extra}}{6}`, AMT), wf(scene, 5, 'extra over')], [T`=`, wf(scene, 5, 'equals')], [ct(T`\dfrac{6}{\text{extra} + 5}`, VIO), wf(scene, 5, 'six over')]]} />
      {/* L7: cross multiply (stays for L8) */}
      <EqSplit x={BX} y={545} end={e8} parts={[[T`\text{extra} \times (\text{extra} + 5)`, wf(scene, 6, 'extra')], [T`= 6 \times 6`, wf(scene, 6, 'is six')], [T`= 36`, wf(scene, 6, 'thirty')]]} />
      {/* L8 */}
      <EqSplit x={BX} y={645} end={e8} parts={[[T`4 \times 9`, wf(scene, 7, 'four')], [T`= 36`, wf(scene, 7, 'thirty')]]} />
      <EqSplit x={BX} y={740} end={e8} parts={[[T`9`, wf(scene, 7, 'nine', 0, 0, 1)], [T`= 5 + 4`, wf(scene, 7, 'five')]]} />
      <EqSplit x={1000} y={645} end={t(9)} color={OK} parts={[[T`\text{extra} =`, wf(scene, 7, 'extra')], [T`4 \text{ h}`, wf(scene, 7, 'four', 0, 0, 2)]]} />
      {/* L9 */}
      <EqSplit x={BX} y={645} color={OK} parts={[[T`6`, wf(scene, 8, 'six')], [T`+\: 4`, wf(scene, 8, 'plus')], [T`= 10 \text{ hours}`, wf(scene, 8, 'ten')]]} />
      <Chip x={960} y={745} center start={wf(scene, 9, 'no choices')} color={GRN} size={56}>No choices? Trade the work</Chip>
    </>
  );
};

// ---------- common traps ----------
const TrapCard: React.FC<{ x: number; y: number; w: number; h: number; letter: string; value: string; start: number; end?: number }> = ({ x, y, w, h, letter, value, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: C.card, border: `6px solid ${RED}`, borderRadius: 28, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)), transform: `translateY(${(1 - ease(f, start, 12)) * 18}px)` }}>
      <div style={{ position: 'absolute', left: 30, top: 18, display: 'flex', alignItems: 'center', gap: 20, fontWeight: 900, fontSize: 76, color: RED }}>
        <span style={{ background: RED, color: '#fff', borderRadius: 16, padding: '0 22px', fontSize: 60 }}>{letter}</span>
        {value}
        <span style={{ marginLeft: 10, fontSize: 70 }}>✗</span>
      </div>
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const t = (i: number, p = 0) => at(scene, i, p);
  const aEnd = t(2);
  return (
    <>
      {/* A 5: the gap piece alone */}
      <TrapCard x={90} y={140} w={1740} h={560} letter="A" value="5" start={t(0, 0.02)} end={aEnd} />
      <Seg x={140} y={330} w={340} h={90} color={AMB} soft start={wf(scene, 0, 'difference')} end={aEnd}>+5 h</Seg>
      <Label x={520} y={345} start={wf(scene, 0, 'difference')} end={aEnd} size={52} color={AMT} center={false}>the gap, not a time</Label>
      <EqSplit x={140} y={480} end={aEnd} parts={[[cs('5 h alone', INK), wf(scene, 1, 'five')], [cs('beats', INK), wf(scene, 1, 'beat')], [cs('6 h together?', INK), wf(scene, 1, 'six')]]} />
      <Label x={140} y={580} start={wf(scene, 1, 'nobody')} end={aEnd} size={60} color={RED} center={false}>impossible!</Label>
      {/* B 8 */}
      <TrapCard x={330} y={170} w={1260} h={560} letter="B" value="8" start={t(2, 0.02)} end={t(3)} />
      <JobBar x={380} y={380} w={800} h={70} start={wf(scene, 2, 'paints')} end={t(3)} segs={[{ frac: 3 / 4, color: VIO, at: wf(scene, 2, 'paints') }, { frac: 6 / 13, color: AMB, at: wf(scene, 2, 'more') }]} overGlow={wf(scene, 2, 'one room')} one={wf(scene, 2, 'room')} />
      <EqSplit x={380} y={520} end={t(3)} parts={[[T`\dfrac{3}{4} + \dfrac{6}{13}`, wf(scene, 2, 'more')], [T`> 1`, wf(scene, 2, 'one room')]]} />
      {/* D 12 */}
      <TrapCard x={330} y={170} w={1260} h={560} letter="D" value="12" start={t(3, 0.02)} end={t(4)} />
      <EqSplit x={380} y={310} end={t(4)} parts={[[T`2 \times 6 = 12`, wf(scene, 3, 'doubles')]]} />
      <JobBar x={380} y={460} w={800} h={70} start={wf(scene, 3, 'that works')} end={t(4)} segs={[{ frac: 1 / 2, color: VIO, at: wf(scene, 3, 'that works') }, { frac: 1 / 2, color: AMB, at: wf(scene, 3, 'that works', 0, 6) }]} />
      <Chip x={380} y={580} start={wf(scene, 3, 'only if')} end={t(4)} color={RED} soft size={52}>only if equally fast</Chip>
      {/* E 15 */}
      <TrapCard x={330} y={170} w={1260} h={560} letter="E" value="15" start={t(4, 0.02)} />
      <EqSplit x={380} y={320} parts={[[ct(T`10`, VIO), wf(scene, 4, 'slower')], [T`+\: 5`, wf(scene, 4, 'slower', 0, 8)], [ct(T`= 15`, AMT), wf(scene, 4, "painter's")]]} />
      <Chip x={380} y={470} start={wf(scene, 4, "painter's")} color={AMT} soft size={52}>slower painter</Chip>
      <Chip x={380} y={580} start={wf(scene, 4, 'faster')} color={VIO} soft size={52}>the question: the faster one</Chip>
    </>
  );
};

// ---------- your turn: two gardeners ----------
const Variant: SceneComponent = ({ scene }) => {
  const rows: [number, number, number] = [wf(scene, 0, 'together'), wf(scene, 1, 'faster'), wf(scene, 1, 'seven')];
  return (
    <>
      <QCard w={1800} sz={48} variant m0={wf(scene, 0, 'two gardeners')} m1={wf(scene, 0, 'twelve')} m2={wf(scene, 1, 'seven')} m3={wf(scene, 2, 'how')} />
      <Bars {...VARB} ys={[470, 580, 690]} h={80} rows={rows} tTextAt={wf(scene, 0, 'twelve')} gapAt={wf(scene, 1, 'seven') + 6} note={rows[0]} noteY={482} noteX={990} />
      <Chip x={1240} y={588} start={wf(scene, 2, 'take')} color={GRN}>fast alone = ?</Chip>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={140} w={1240} sz={48} variant />
    <Bars {...VARB} ys={[565, 655, 745]} h={70} rows={[0, 0, 0]} tTextAt={0} gapAt={0} note={0} noteY={570} noteX={955} />
    <Chip x={60} y={452} start={0} color={GRN}>fast alone = ?</Chip>
    <Countdown scene={scene} seconds={5} x={1600} y={500} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const t = (i: number, p = 0) => at(scene, i, p);
  const end3 = lineEnd(scene, 3);
  return (
    <>
      <EqSplit x={BX} y={150} end={t(2)} parts={[[T`\text{extra} \times (\text{extra} + 7)`, wf(scene, 0, 'extra')], [T`= 12 \times 12`, wf(scene, 0, 'twelve')], [T`= 144`, wf(scene, 0, 'one hundred')]]} />
      <EqSplit x={BX} y={310} end={t(2)} parts={[[T`9 \times 16`, wf(scene, 1, 'nine')], [T`= 144`, wf(scene, 1, 'one hundred')]]} />
      <EqSplit x={BX} y={430} end={t(2)} parts={[[T`16`, wf(scene, 1, 'sixteen', 0, 0, 1)], [T`= 7`, wf(scene, 1, 'seven')], [T`+\: 9`, wf(scene, 1, 'more than nine', 2)]]} />
      <EqSplit x={BX} y={550} end={t(3)} color={OK} parts={[[T`\text{extra} =`, wf(scene, 1, 'extra')], [T`9 \text{ h}`, wf(scene, 1, 'is nine', 1)]]} />
      <EqSplit x={BX} y={330} end={t(4)} parts={[[T`12`, wf(scene, 2, 'twelve')], [T`+\: 9`, wf(scene, 2, 'twelve')], [T`= \;?`, wf(scene, 2, 'needs')]]} />
      <Badge x={260} y={700} size={200} value="21" start={t(3)} />
      <Chime start={end3} />
      <Label x={400} y={660} start={t(3)} size={72} weight={900} color={OK} center={false}>hours</Label>
      <JobBar x={660} y={590} w={1100} h={80} start={wf(scene, 4, 'twelve')} segs={[{ frac: 4 / 7, color: VIO, at: wf(scene, 4, 'four') }, { frac: 3 / 7, color: AMB, at: wf(scene, 4, 'three') }]} flash={wf(scene, 4, 'one whole')} />
      <EqSplit x={BX} y={330} parts={[[ct(T`\dfrac{12}{21}`, VIO), wf(scene, 4, 'twelve')], [ct(T`+\: \dfrac{12}{28}`, AMT), wf(scene, 4, 'plus')], [T`= \dfrac{4}{7}`, wf(scene, 4, 'four')], [T`+\: \dfrac{3}{7}`, wf(scene, 4, 'plus', 0, 0, 1)], [T`= 1`, wf(scene, 4, 'one whole')]]} />
      <EqSplit x={1040} y={345} color={AMT} parts={[[cs('slower:', AMT), wf(scene, 4, 'twenty eight')], [T`21 + 7 = 28`, wf(scene, 4, 'twenty eight')]]} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const t = (i: number, p = 0) => at(scene, i, p);
  return (
    <>
      <Label x={960} y={160} start={wf(scene, 0, 'shared')} size={60} color={INK}>In the shared time, the parts add up to <span style={{ color: OK }}>1 whole job</span></Label>
      <JobBar x={460} y={400} w={1000} h={90} start={wf(scene, 0, 'parts')} segs={[{ frac: 0.6, color: VIO, at: wf(scene, 0, 'parts') }, { frac: 0.4, color: AMB, at: wf(scene, 0, 'workers') }]} flash={wf(scene, 0, 'whole')} />
      <Chip x={960} y={680} center start={wf(scene, 1, 'whose')} color={VIO} soft size={72}>Whose time?</Chip>
      <SignOff start={t(2, 0.1)} text="Happy painting!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-twelve': Sol1Twelve,
  'sol1-eight': Sol1Eight,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the two-colour wall with both painters, one tag. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={["Who's", <span key="q" style={{ color: RED }}>Quicker?</span>]}>
    <div style={{ position: 'relative', width: 660 }}>
      <WallArt names={['A', 'B']} size={110} />
      <div style={{ position: 'absolute', left: '50%', top: -96, transform: 'translateX(-50%)', background: GRN, color: '#fff', borderRadius: 999, padding: '6px 26px', fontSize: 48, fontWeight: 900, whiteSpace: 'nowrap' }}>whole room: 6 h together</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
