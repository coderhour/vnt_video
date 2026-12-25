import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-anna-up-ben-down';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const GREY = '#8a91a0';

/** Frame (scene-relative) where `phrase` starts being spoken in line i: character share of the line, a little late on purpose. */
const wf = (s: Scene, i: number, phrase: string, off = 0) => {
  const t = s.lines[i].text.replace(/<[^>]*>/g, '').toLowerCase();
  const k = t.indexOf(phrase.toLowerCase());
  if (k < 0) throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
  return s.lines[i].from + Math.round(s.lines[i].frames * (0.05 + 0.88 * (k / t.length))) + off;
};
const mk = (scene: Scene) => ({ w: (i: number, p: string, o = 0) => wf(scene, i, p, o), e: (i: number) => at(scene, i + 1) });
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 4;
const bumpAt = (f: number, p: number) => (f >= p && f < p + 26 ? Math.max(0, Math.sin(((f - p) / 26) * Math.PI)) : 0);

// ---------- building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string }> = ({ x, y, start, end = INF, tex, size = 66, color = C.ink }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translateY(${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; soft?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, color, size = 46, soft = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${pop(f, start)})`, transformOrigin: '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14, background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children?: React.ReactNode }> = ({ x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = true, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>;
};

const Card: React.FC<{ x: number; y: number; w: number; start: number; end?: number; size?: number; border?: string; children: React.ReactNode }> = ({ x, y, w, start, end = INF, size = 48, border, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 26, padding: '20px 30px', fontSize: size, fontWeight: 800, lineHeight: 1.28, color: C.ink, border: border ? `5px solid ${border}` : 'none', boxShadow: '0 6px 22px rgba(30,40,80,0.09)', ...fadeUp(f, start), opacity: ease(f, start, 12) * (1 - ease(f, end - 7, 7)) }}>
      {children}
    </div>
  );
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: C.green, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 120, fontWeight: 900, transform: `scale(${pop(f, start)})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Round: React.FC<{ x: number; y: number; start: number; ok: boolean; size?: number }> = ({ x, y, start, ok, size = 70 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <svg style={{ position: 'absolute', left: x, top: y, transform: `scale(${pop(f, start)})` }} width={size} height={size} viewBox="0 0 54 54">
      <circle cx={27} cy={27} r={27} fill={ok ? C.green : RED} />
      <path d={ok ? 'M15 28 L24 37 L40 19' : 'M17 17 L37 37 M37 17 L17 37'} stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

/** Dashed rounded box or bracket-like outline. */
const Box: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string; fill?: string }> = ({ x, y, w, h, start, end = INF, color = AMB, fill }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: 28, border: `7px dashed ${color}`, background: fill, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }} />;
};

/** A bracket under (or over) a span, label centred below it. */
const Brace: React.FC<{ x: number; y: number; w: number; start: number; end?: number; label: React.ReactNode; color?: string; up?: boolean; size?: number }> = ({ x, y, w, start, end = INF, label, color = AMB, up = false, size = 54 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      {up && <div style={{ textAlign: 'center', fontSize: size, fontWeight: 900, color, whiteSpace: 'nowrap', marginBottom: 6 }}>{label}</div>}
      <svg width={w} height={34} style={{ display: 'block', transform: up ? 'scaleY(-1)' : undefined }}>
        <path d={`M4 0 V24 H${w - 4} V0`} stroke={color} strokeWidth={8} fill="none" strokeLinecap="round" />
      </svg>
      {!up && <div style={{ textAlign: 'center', fontSize: size, fontWeight: 900, color, whiteSpace: 'nowrap', marginTop: 4 }}>{label}</div>}
    </div>
  );
};

const Gate: React.FC<{ x: number; y: number; h?: number; start: number; label?: string }> = ({ x, y, h = 150, start, label }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - 8, top: y, width: 16, height: h * ease(f, start, 10), borderRadius: 8, background: RED }}>
      {label && <div style={{ position: 'absolute', left: -60, top: -62, width: 136, textAlign: 'center', fontSize: 46, fontWeight: 900, color: RED, whiteSpace: 'nowrap', opacity: ease(f, start + 6, 8) }}>{label}</div>}
    </div>
  );
};

// ---------- ribbons of tiles ----------
type TS = { l: string; at: number; amber?: number; grey?: boolean; red?: boolean; bump?: number; col?: string; strike?: number };
const SW = 180; // tile width
const tx = (dir: 'A' | 'B', i: number, step: number) => (dir === 'A' ? 140 + i * step : 1780 - SW - i * step);
const Tile: React.FC<{ x: number; y: number; t: TS; dir: 'A' | 'B'; end: number }> = ({ x, y, t, dir, end }) => {
  const f = useCurrentFrame();
  if (f < t.at || f >= end) return null;
  const dots = t.l === '…';
  const am = t.amber !== undefined && f >= t.amber;
  const bg = t.red ? RED : am ? AMB : t.grey ? '#dfe3ee' : t.col ?? (dir === 'A' ? GRN : VIO);
  const b = t.bump !== undefined ? bumpAt(f, t.bump) : 0;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: SW, height: 100, borderRadius: 24, background: dots ? 'transparent' : bg, color: dots ? C.ink : t.grey ? GREY : '#fff', fontSize: dots ? 76 : 58, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, t.at, 8) * (1 - ease(f, end - 7, 7)), transform: `scale(${pop(f, t.at) * (1 + 0.2 * b)})`, boxShadow: dots ? 'none' : '0 6px 16px rgba(30,40,80,0.14)' }}>
      {t.l}
      {t.strike !== undefined && f >= t.strike && <div style={{ position: 'absolute', left: -6, top: 45, width: (SW + 12) * ease(f, t.strike, 10), height: 10, borderRadius: 5, background: RED }} />}
    </div>
  );
};
/** A ribbon: Anna (A) runs right, Ben (B) runs left; an arrow under it. */
const Row: React.FC<{ dir: 'A' | 'B'; y: number; tiles: TS[]; step?: number; arrow?: number; name?: string; end?: number; arrowTo?: number }> = ({ dir, y, tiles, step = 210, arrow, name, end = INF, arrowTo }) => {
  const f = useCurrentFrame();
  const col = dir === 'A' ? GRN : VIO;
  const x0 = 140;
  const x1 = arrowTo ?? 1780;
  const p = arrow === undefined ? 0 : ease(f, arrow, 18);
  return (
    <>
      {tiles.map((t, i) => <Tile key={i} x={tx(dir, i, step)} y={y} t={t} dir={dir} end={end} />)}
      {arrow !== undefined && f >= arrow && f < end && (
        <svg style={{ position: 'absolute', left: 0, top: y + 108, opacity: 1 - ease(f, end - 7, 7) }} width={1920} height={40}>
          {dir === 'A' ? (
            <>
              <line x1={x0} y1={20} x2={x0 + (x1 - x0) * p} y2={20} stroke={col} strokeWidth={10} strokeLinecap="round" />
              <path d={`M${x0 + (x1 - x0) * p - 26} 4 L${x0 + (x1 - x0) * p} 20 L${x0 + (x1 - x0) * p - 26} 36`} stroke={col} strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" />
            </>
          ) : (
            <>
              <line x1={1780} y1={20} x2={1780 - (1780 - x0) * p} y2={20} stroke={col} strokeWidth={10} strokeLinecap="round" />
              <path d={`M${1780 - (1780 - x0) * p + 26} 4 L${1780 - (1780 - x0) * p} 20 L${1780 - (1780 - x0) * p + 26} 36`} stroke={col} strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" />
            </>
          )}
        </svg>
      )}
      {name && f < end && (
        <div style={{ position: 'absolute', top: y - 66, ...(dir === 'A' ? { left: 140 } : { right: 1920 - 1780 }), fontSize: 48, fontWeight: 900, color: col, opacity: ease(f, tiles[0].at, 10) * (1 - ease(f, end - 7, 7)) }}>{name}</div>
      )}
    </>
  );
};
const L = (l: string, at: number, o: Partial<TS> = {}): TS => ({ l, at, ...o });

// ---------- prompt card and choices ----------
const CH = ['23', '24', '25', '26', '48'];
const QCard: React.FC<{ w?: number; size?: number; y?: number; goal?: number }> = ({ w = 1700, size = 42, y = 100, goal = INF }) => (
  <Card x={100} y={y} w={w} start={0} size={size}>
    <span style={{ fontWeight: 600 }}>
      Anna counts up by 4s starting at 17: 17, 21, 25, … Ben counts down by 6s starting at 301: 301, 295, 289, …, and stops at his last positive number. <Mark on={goal}>How many numbers do both of them say?</Mark>
    </span>
  </Card>
);
/** Neutral chips A–E; `lit[i]` = [from, to) frames of a green outline; `win` turns green at `winAt`. */
const ChoiceRow: React.FC<{ x?: number; y: number; lit?: Record<number, [number, number]>; win?: number; winAt?: number; size?: number; pulse?: number[] }> = ({ x = 100, y, lit = {}, win, winAt = INF, size = 58, pulse = [] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20, ...fadeUp(f, 0, 12) }}>
      {CH.map((c, i) => {
        const w = win === i && f >= winAt;
        const on = lit[i] !== undefined && f >= lit[i][0] && f < lit[i][1];
        const b = pulse[i] !== undefined ? bumpAt(f, pulse[i]) : 0;
        return (
          <div key={i} style={{ background: w ? C.green : C.card, color: w ? '#fff' : C.ink, borderRadius: 18, padding: '8px 24px', fontSize: size, fontWeight: 800, boxShadow: w ? '0 8px 26px rgba(33,196,93,0.45)' : '0 4px 14px rgba(30,40,80,0.07)', border: `4px solid ${on || b > 0 ? C.primary : 'transparent'}`, transform: `scale(${1 + 0.12 * b + (w ? 0.08 : 0)})` }}>
            <span style={{ color: w ? '#fff' : C.muted, fontSize: size * 0.68, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

// ---------- Intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { w } = mk(scene);
  const bub = (cx: number, col: string, name: string, arrow: string, st: number) => (
    <div style={{ position: 'absolute', left: cx - 280, top: 270, width: 560, height: 420, borderRadius: 210, background: col, opacity: 0.3 * ease(f, st, 14), transform: `scale(${pop(f, st)})` }} />
  );
  return (
    <>
      {bub(720, GRN, 'Anna', '↑', 4)}
      {bub(1200, VIO, 'Ben', '↓', w(0, 'ben'))}
      <Label x={660} y={400} start={4} size={92} color={GRN} weight={900}>Anna ↑</Label>
      <Label x={1260} y={400} start={w(0, 'ben')} size={92} color={VIO} weight={900}>Ben ↓</Label>
      <Label x={960} y={400} start={w(0, 'which')} size={190} color={AMB} weight={900}>?</Label>
    </>
  );
};

// ---------- Question ----------
const Question: SceneComponent = ({ scene }) => {
  const { w } = mk(scene);
  return (
    <>
      <QCard goal={at(scene, 3, 0.55)} />
      <Row dir="A" y={365} name="Anna" tiles={[L('17', w(1, 'seventeen,')), L('21', w(1, 'twenty-one')), L('25', w(1, 'twenty-five')), L('…', w(1, 'and so on'))]} arrow={w(1, 'seventeen,')} />
      <Row dir="B" y={572} name="Ben" tiles={[L('301', w(2, 'three hundred one,', 14)), L('295', w(2, 'two hundred ninety-five')), L('289', w(2, 'two hundred eighty-nine')), L('…', w(2, 'and so on'))]} arrow={w(2, 'starting')} />
      <ChoiceRow y={735} size={48} pulse={['twenty-three.', 'twenty-four.', 'twenty-five.', 'twenty-six.', 'forty-eight.'].map((p) => w(4, p))} />
    </>
  );
};

// ---------- Asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const { w } = mk(scene);
  const a = [L('17', 0), L('21', 0), L('25', 0), L('…', 0)];
  const b = [L('301', 0), L('295', 0), L('289', 0), L('…', 0)];
  const stop = w(0, 'he only');
  return (
    <>
      <Row dir="A" y={250} name="Anna" tiles={a} arrow={w(0, 'never')} />
      <Row dir="B" y={470} name="Ben" tiles={b} arrow={2} />
      <Chip x={190} y={452} start={stop} color={RED} size={50}>STOP</Chip>
      <Label x={420} y={640} start={stop} end={at(scene, 1)} size={48} color={RED}>last positive number</Label>
      <Box x={110} y={170} w={1700} h={500} start={w(1, 'on both')} />
      <Label x={960} y={700} start={w(1, 'on both')} size={60} color={AMB} weight={900}>on both lists</Label>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1200} size={46} y={150} />
    <ChoiceRow y={600} size={52} />
    <Countdown scene={scene} seconds={5} x={1560} y={450} tick={TICK} />
  </>
);

// ---------- Solution 1 ----------
const Sol1Rules: SceneComponent = ({ scene }) => {
  const { w } = mk(scene);
  return (
    <>
      <Row dir="A" y={190} name="Anna" tiles={[L('17', 0), L('21', 0), L('25', 0), L('…', 0)]} arrow={0} />
      <Eq x={140} y={350} start={w(0, 'seventeen is')} tex={T`17 = 16 + 1`} />
      <Chip x={760} y={355} start={w(1, 'so hers')} color={GRN} size={46}>Anna: multiple of 4, + 1</Chip>
      <Row dir="B" y={500} name="Ben" tiles={[L('301', 0), L('295', 0), L('289', 0), L('…', 0)]} arrow={0} />
      <Eq x={140} y={670} start={w(2, 'three hundred one is')} tex={T`301 = 300 + 1`} />
      <Chip x={760} y={675} start={w(3, 'so his')} color={VIO} size={46}>Ben: multiple of 6, + 1</Chip>
    </>
  );
};

const PeelTag: React.FC<{ x: number; y: number; col: string; text: string; peel: number }> = ({ x, y, col, text, peel }) => {
  const f = useCurrentFrame();
  const p = ease(f, peel, 14);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 14, background: col, color: '#fff', borderRadius: 999, padding: '8px 28px', fontSize: 50, fontWeight: 900, whiteSpace: 'nowrap' }}>
      {text}
      <span style={{ opacity: 1 - p, transform: `translate(${p * 40}px, ${-p * 30}px)` }}>+ 1</span>
    </div>
  );
};

const Sol1Both: SceneComponent = ({ scene }) => {
  const { w } = mk(scene);
  const f = useCurrentFrame();
  const lk = ease(f, w(1, 'twelve.', 0), 12);
  return (
    <>
      <PeelTag x={140} y={180} col={GRN} text="Anna: multiple of 4" peel={w(0, 'take one')} />
      <PeelTag x={140} y={300} col={VIO} text="Ben: multiple of 6" peel={w(0, 'take one')} />
      <Row dir="A" y={440} step={210} tiles={[L('4', w(1, 'four and six')), L('8', w(1, 'four and six', 8)), L('12', w(1, 'twelve.'), { amber: w(1, 'twelve.') }), L('…', w(1, 'twelve.', 6))]} />
      <Row dir="A" y={580} step={210} tiles={[L('6', w(1, 'four and six', 4), { col: VIO }), L('12', w(1, 'twelve.'), { col: VIO, amber: w(1, 'twelve.') }), L('…', w(1, 'twelve.', 6))]} />
      <svg style={{ position: 'absolute', left: 0, top: 0, opacity: lk }} width={1920} height={1080}>
        <line x1={140 + 2 * 210 + 90} y1={540} x2={140 + 1 * 210 + 90} y2={580} stroke={AMB} strokeWidth={8} strokeDasharray="14 10" />
      </svg>
      <Chip x={140} y={730} start={w(1, 'shared ones')} color={AMB} size={50}>shared: multiple of 12, + 1</Chip>
    </>
  );
};

const Sol1Ends: SceneComponent = ({ scene }) => {
  const { w } = mk(scene);
  const a25 = w(1, 'twenty-five');
  const l4 = w(3, 'three hundred one');
  return (
    <>
      <Row dir="A" y={180} name="Anna" arrow={0} tiles={[L('1', w(0, 'one and'), { grey: true }), L('13', w(0, 'thirteen'), { grey: true }), L('17', w(0, 'seventeen')), L('21', w(0, 'seventeen', 8)), L('25', w(0, 'seventeen', 14), { amber: a25 }), L('…', w(0, 'seventeen', 20)), L('301', l4, { amber: l4 })]} />
      <Gate x={140 + 2 * 210 - 15} y={160} h={135} start={w(0, 'but anna')} label="" />
      <Eq x={140} y={350} start={a25} tex={T`25 = 2 \times 12 + 1`} color={AMB} />
      <Eq x={140} y={450} start={w(2, 'and that')} tex={T`301 = 25 \times 12 + 1`} />
      <Row dir="B" y={600} name="Ben" arrow={0} tiles={[L('301', 0, { amber: l4 }), L('295', 0), L('289', 0), L('…', 0)]} />
      <Label x={1300} y={370} start={w(3, 'anna reaches')} size={52} color={AMB} weight={900}>both say it</Label>
    </>
  );
};

const Sol1Answer: SceneComponent = ({ scene }) => {
  const { w } = mk(scene);
  const t = at(scene, 1, 0.12);
  return (
    <>
      <Row dir="A" y={230} step={200} name="how many twelves" tiles={[L('1', 0, { grey: true, strike: w(0, 'leave out') }), L('2', w(0, 'count the')), L('3', w(0, 'count the', 5)), L('4', w(0, 'count the', 10)), L('…', w(0, 'count the', 15)), L('25', w(0, 'twenty-fifth', 0))]} />
      {/* the shared number each group makes: group × 12 + 1 */}
      {(['13', '25', '37', '49', '…', '301'] as const).map((n, i) => (
        <Label key={n} x={tx('A', i, 200) + SW / 2} y={345} start={i === 0 ? 0 : i === 5 ? w(0, 'twenty-fifth') : w(0, 'count the', (i - 1) * 5)} size={56} weight={900} color={i === 0 ? GREY : AMB}>{n}</Label>
      ))}
      <Label x={140} y={440} start={w(0, 'count the')} size={48} color={AMB} weight={900} center={false}>shared number = twelves + 1</Label>
      <ChoiceRow y={590} win={1} winAt={t} />
      <Confetti x={1560} y={470} start={t - 6} seed={31} />
      <Badge x={1560} y={470} value="24" start={t} />
      <Chime start={lineEnd(scene, 1)} />
    </>
  );
};

// ---------- Solution 2 ----------
const Sol2Walk: SceneComponent = ({ scene }) => {
  const { w } = mk(scene);
  const cx = (i: number) => tx('B', i, 210) + SW / 2 - 35;
  const tiles = [L('301', 0), L('295', 0), L('289', w(2, 'two hundred eighty-nine')), L('283', w(2, 'two hundred eighty-nine', 20)), L('…', w(2, 'two of'))];
  return (
    <>
      <Row dir="B" y={330} tiles={tiles} arrow={0} />
      <Round x={cx(0)} y={470} ok start={w(1, 'three hundred one')} />
      <Round x={cx(1)} y={470} ok={false} start={w(1, 'two hundred ninety-five')} />
      <Round x={cx(2)} y={470} ok start={w(2, 'two hundred eighty-nine')} />
      <Round x={cx(3)} y={470} ok={false} start={w(2, 'and two')} />
      <Label x={960} y={600} start={w(1, 'because')} end={at(scene, 2)} size={52} color={RED}>295 − 1 = 294, not a multiple of 4</Label>
      <Brace x={tx('B', 2, 210) + SW / 2} y={205} w={2 * 210} up start={w(2, 'two of')} label="2 × 6 = 12" />
    </>
  );
};

const Sol2Pairs: SceneComponent = ({ scene }) => {
  const { w } = mk(scene);
  const st = 210;
  const t = [L('301', 0), L('295', 0), L('289', 0), L('283', 0), L('…', 0), L('25', 0), L('19', w(0, 'nineteen', 0))];
  const mark = (i: number, ok: boolean, a: number) => <Round key={i} x={tx('B', i, st) + SW / 2 - 35} y={400} ok={ok} start={a} />;
  const p2 = w(1, 'pair them');
  const pair = (a: number, b: number, s: number, e?: number) => <Box x={tx('B', b, st) - 14} y={205} w={SW + st + 28} h={150} start={s} end={e} color={VIO} />;
  return (
    <>
      <Row dir="B" y={220} step={st} tiles={t} />
      <Gate x={tx('B', 6, st) - 30} y={205} h={150} start={w(0, 'anna starts')} label="17" />
      <Brace x={tx('B', 6, st)} y={480} w={tx('B', 0, st) + SW - tx('B', 6, st)} start={w(0, 'three hundred one down')} end={w(1, 'that')} label="(301 − 19) ÷ 6 = 47 steps" />
      <Label x={960} y={500} start={w(1, 'that')} end={at(scene, 2)} size={60} color={C.ink} weight={900}>48 numbers</Label>
      {pair(0, 1, p2, at(scene, 3))}
      {pair(2, 3, p2, at(scene, 3))}
      {pair(5, 6, p2, at(scene, 3))}
      {[0, 2, 5].map((i) => mark(i, true, p2 + 6))}
      {[1, 3, 6].map((i) => mark(i, false, p2 + 12))}
      <Label x={960} y={500} start={w(2, 'forty-eight numbers')} end={at(scene, 3)} size={60} color={VIO} weight={900}>24 pairs</Label>
      <Card x={300} y={640} w={1320} start={at(scene, 3, 0.1)} size={54} border={GRN}><div style={{ textAlign: 'center' }}>Walk down one list, spot the pattern</div></Card>
    </>
  );
};

// ---------- Traps ----------
const TrapPill: React.FC<{ letter: string; val: string; start: number; end?: number }> = ({ letter, val, start, end = INF }) => (
  <Chip x={120} y={165} start={start} end={end} color={RED} size={56}>
    <span style={{ opacity: 0.85 }}>Choice {letter}</span> {val}
  </Chip>
);
const Traps: SceneComponent = ({ scene }) => {
  const { w } = mk(scene);
  const S = (i: number) => at(scene, i);
  const st = 250;
  const sh = (labels: string[], opts: Record<number, Partial<TS>>, a: number) =>
    labels.map((l, i) => L(l, a + i * 4, { col: AMB, ...(opts[i] ?? {}) }));
  const pan = (s: number, e: number) => <Box x={100} y={270} w={1720} h={200} start={s} end={e} color={RED} fill="#fff" />;
  return (
    <>
      {/* 23: 301 left off, or jumps */}
      {pan(S(0), S(2))}
      <Row dir="A" y={320} step={st} end={S(1)} tiles={sh(['25', '37', '…', '289', '301'], { 4: { strike: w(0, 'left out') } }, S(0) + 8)} />
      <Row dir="A" y={320} step={st} end={S(2)} tiles={sh(['25', '37', '…', '289', '301'], {}, S(1))} />
      {[0, 3].map((i) => <Label key={i} x={tx('A', i, st) + (SW + st) / 2} y={405} start={w(1, 'jumps')} end={S(2)} size={48} color={RED} weight={900}>+12</Label>)}
      <TrapPill letter="A" val="23" start={S(0)} end={S(2)} />
      <Eq x={300} y={520} start={w(1, 'counting')} end={S(2)} tex={T`(301 - 25) \div 12 = 23`} color={RED} />
      {/* 25: started at 13 */}
      {pan(S(2), S(3))}
      <Row dir="A" y={320} step={st} end={S(3)} tiles={sh(['13', '25', '37', '…', '289', '301'], { 0: { red: true } }, S(2) + 8)} />
      <TrapPill letter="C" val="25" start={S(2)} end={S(3)} />
      <Label x={300} y={520} start={w(2, 'anna never')} end={S(3)} size={52} color={RED} center={false}>Anna never says 13</Label>
      {/* 26: let in 1 and 13 */}
      {pan(S(3), S(4))}
      <Row dir="A" y={320} step={st} end={S(4)} tiles={sh(['1', '13', '25', '37', '…', '301'], { 0: { red: true }, 1: { red: true } }, S(3) + 8)} />
      <TrapPill letter="D" val="26" start={S(3)} end={S(4)} />
      <Label x={300} y={520} start={w(3, 'ben says')} end={S(4)} size={52} color={RED} center={false}>Ben says them, Anna doesn't</Label>
      {/* 48: each counted twice */}
      {pan(S(4), INF)}
      <Row dir="A" y={320} step={st} tiles={sh(['25', '37', '49', '…', '301'], {}, S(4) + 8)} />
      <TrapPill letter="E" val="48" start={S(4)} />
      <Eq x={300} y={520} start={w(4, 'twice')} tex={T`24 \times 2 = 48`} color={RED} />
      <ChoiceRow y={720} size={50} lit={{ 0: [S(0), S(2)], 2: [S(2), S(3)], 3: [S(3), S(4)], 4: [S(4), INF] }} />
    </>
  );
};

// ---------- Variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const { w } = mk(scene);
  return (
    <>
      <Row dir="A" y={260} name="Cara" tiles={[L('14', w(0, 'fourteen,')), L('20', w(0, 'twenty,')), L('26', w(0, 'twenty-six')), L('…', w(0, 'and so on'))]} arrow={w(0, 'counts up')} />
      <Label x={1000} y={420} start={w(0, 'counts up')} size={50} color={GRN} center={false}>up by 6s</Label>
      <Row dir="B" y={580} name="Dev" tiles={[L('200', w(1, 'two hundred'))]} arrow={w(1, 'counts down')} />
      <Label x={1000} y={740} start={w(1, 'nines')} size={50} color={VIO} center={false}>down by 9s</Label>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Card x={100} y={190} w={1200} start={0} size={48}>
      <span style={{ fontWeight: 600 }}>Cara counts up by 6s starting at 14: 14, 20, 26, … Dev counts down by 9s from 200 and stops at his last positive number. How many numbers do both of them say?</span>
    </Card>
    <Countdown scene={scene} seconds={5} x={1560} y={450} tick={TICK} />
  </>
);

const VA: SceneComponent = ({ scene }) => {
  const { w } = mk(scene);
  const t11 = at(scene, 4, 0.1);
  const l3 = w(2, 'smallest');
  const f = useCurrentFrame();
  const lk = ease(f, l3 + 20, 12);
  return (
    <>
      <Eq x={140} y={170} start={w(0, 'fourteen is')} tex={T`14 = 12 + 2`} />
      <Chip x={660} y={165} start={w(0, 'so cara')} end={at(scene, 5)} color={GRN} size={46}>Cara: multiple of 6, + 2</Chip>
      <Eq x={140} y={260} start={w(1, 'two hundred is')} tex={T`200 = 198 + 2`} />
      <Chip x={660} y={260} start={w(1, 'so dev')} end={at(scene, 5)} color={VIO} size={46}>Dev: multiple of 9, + 2</Chip>
      <Row dir="A" y={380} tiles={[L('6', l3, { col: GRN }), L('12', l3 + 6, { col: GRN }), L('18', l3 + 12, { col: GRN, amber: l3 + 20 }), L('…', l3 + 14)]} />
      <Row dir="A" y={510} tiles={[L('9', l3 + 4, { col: VIO }), L('18', l3 + 14, { col: VIO, amber: l3 + 20 }), L('…', l3 + 16)]} />
      <svg style={{ position: 'absolute', left: 0, top: 0, opacity: lk }} width={1920} height={1080}>
        <line x1={140 + 2 * 210 + 90} y1={480} x2={140 + 1 * 210 + 90} y2={510} stroke={AMB} strokeWidth={8} strokeDasharray="14 10" />
      </svg>
      <Row dir="A" y={670} step={210} tiles={[L('2', w(3, 'two is'), { grey: true }), L('20', w(3, 'start at'), { amber: w(3, 'start at') }), L('…', w(3, 'dev')), L('200', w(3, 'two hundred'), { amber: w(3, 'two hundred') })]} />
      <Label x={1100} y={685} start={w(3, 'how many')} end={t11} size={60} color={AMB} weight={900} center={false}>how many?</Label>
      <Confetti x={1560} y={480} start={t11 - 6} seed={19} />
      <Badge x={1560} y={480} value="11" start={t11} />
      <Chime start={at(scene, 4, 0.85)} />
      <Eq x={1000} y={170} start={w(5, 'twenty is')} tex={T`20 = 1 \times 18 + 2`} size={58} />
      <Eq x={1000} y={260} start={w(5, 'and two')} tex={T`200 = 11 \times 18 + 2`} size={58} />
    </>
  );
};

// ---------- Recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const { w } = mk(scene);
  const a = (l: string, i: number, am?: boolean) => L(l, 6 + i * 3, am ? { amber: 0 } : {});
  return (
    <>
      <Row dir="A" y={240} name="Anna" tiles={[a('17', 0), a('21', 1), a('25', 2, true), a('29', 3), a('33', 4), a('37', 5, true), a('…', 6)]} />
      <Row dir="B" y={540} name="Ben" tiles={[a('301', 0, true), a('295', 1), a('289', 2, true), a('283', 3), a('277', 4, true), a('…', 5)]} />
      <Brace x={tx('A', 2, 210) + SW / 2} y={380} w={3 * 210} start={w(1, 'the jump')} end={at(scene, 2)} label="12 apart" />
      <Label x={960} y={700} start={w(1, 'the jump')} end={at(scene, 2)} size={54} color={C.ink} center>the smallest number 4 and 6 both go into</Label>
      <Label x={tx('A', 2, 210) + 90} y={355} start={w(2, 'first')} end={at(scene, 3)} size={50} color={AMB}>first</Label>
      <Label x={tx('B', 0, 210) + 90} y={655} start={w(2, 'the last')} end={at(scene, 3)} size={50} color={AMB}>last</Label>
      <Label x={960} y={760} start={w(2, 'count the')} end={at(scene, 3)} size={54} color={C.ink} center>count the numbers, not the jumps</Label>
      <SignOff start={at(scene, 3, 0.1)} text="Listen for the echoes!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-rules': Sol1Rules,
  'sol1-both': Sol1Both,
  'sol1-ends': Sol1Ends,
  'sol1-answer': Sol1Answer,
  'sol2-walk': Sol2Walk,
  'sol2-pairs': Sol2Pairs,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail: Anna's ribbon runs right, Ben's runs left, a "?" between. No shared tile marked, no answer.
export const Thumb: React.FC = () => {
  const tile = (l: string, c: string, k: number) => (
    <div key={k} style={{ width: 170, height: 120, borderRadius: 28, background: c, color: '#fff', fontSize: 64, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 10px 26px rgba(30,40,80,0.2)' }}>{l}</div>
  );
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['They Both', <span key="b" style={{ color: RED }}>Say It</span>]}>
      <div style={{ position: 'relative', width: 640, height: 560 }}>
        <div style={{ position: 'absolute', left: 0, top: 40, display: 'flex', gap: 24 }}>{tile('17', GRN, 0)}{tile('21', GRN, 1)}<div style={{ width: 120, fontSize: 80, fontWeight: 900, textAlign: 'center' }}>…</div></div>
        <svg width={640} height={40} style={{ position: 'absolute', left: 0, top: 180 }}><path d="M0 20 H600 M570 4 L604 20 L570 36" stroke={GRN} strokeWidth={12} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
        <div style={{ position: 'absolute', left: 0, top: 215, width: 640, textAlign: 'center', fontSize: 130, fontWeight: 900, color: AMB, lineHeight: 1 }}>?</div>
        <div style={{ position: 'absolute', left: 0, top: 380, display: 'flex', gap: 24, flexDirection: 'row-reverse', justifyContent: 'flex-start' }}>{tile('301', VIO, 0)}{tile('295', VIO, 1)}<div style={{ width: 120, fontSize: 80, fontWeight: 900, textAlign: 'center' }}>…</div></div>
        <svg width={640} height={40} style={{ position: 'absolute', left: 0, top: 520 }}><path d="M640 20 H40 M70 4 L36 20 L70 36" stroke={VIO} strokeWidth={12} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
