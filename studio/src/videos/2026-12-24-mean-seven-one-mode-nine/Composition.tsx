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

export const SLUG = '2026-12-24-mean-seven-one-mode-nine';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);

/** Frame of a spoken phrase in line i (word timing, words.json); `skip` = which word of the phrase, `nth` = which occurrence. */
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
/** Frames of a run of spoken words in order (other words in between are skipped). */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const tk = toks(after);
    for (let k = 0; k + tk.length <= ws.length; k++) {
      if (tk.every((t, j) => ws[k + j][0] === t)) { cur = k + tk.length; break; }
    }
    if (!cur) throw new Error(`after "${after}" not in line ${i} of ${s.id}`);
  }
  return words.split(' ').map((w) => {
    let k = cur;
    while (k < ws.length && ws[k][0] !== w) k++;
    if (k >= ws.length) throw new Error(`word "${w}" not found in line ${i} of ${s.id}`);
    cur = k + 1;
    return s.lines[i].from + ws[k][1];
  });
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 60, color = C.ink, center = true,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 48, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = true, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Bar: React.FC<{ x: number; y: number; w: number; start: number; end?: number; color?: string }> = ({ x, y, w, start, end = INF, color = VIO }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: 8, borderRadius: 4, background: color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }} />;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- the five cards ----------
type Seq = [number, string, string?][]; // [frame, text, colour]: the card shows the last entry whose frame has passed
type CardSpec = { seq?: Seq; ring?: string; ringAt?: number };
const CX0 = 425, CW = 190, CG = 30;
const cardX = (i: number) => CX0 + i * (CW + CG); // left edge at scale 1
const ORD = ['1st', '2nd', '3rd', '4th', '5th'];
const MUTE = '#b8c0d4';

const Cards: React.FC<{ y: number; s?: number; specs: CardSpec[]; labels?: boolean; start?: number; end?: number; nudge?: number }> = ({ y, s = 1, specs, labels = true, start = 0, end = INF, nudge = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: CX0, top: y, width: 5 * CW + 4 * CG, height: CW, transform: `scale(${s})`, transformOrigin: '50% 0', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      {specs.map((sp, i) => {
        let t = '?', col = MUTE, at0 = -INF;
        for (const [fr, tx, c] of sp.seq ?? []) if (f >= fr) { t = tx; col = c ?? C.ink; at0 = fr; }
        if (t === '?') col = MUTE;
        const ring = sp.ring && f >= (sp.ringAt ?? 0) ? sp.ring : '#d6dbe8';
        const p = at0 > -INF ? Math.min(1.12, pop(f, at0)) : 1;
        const n = i === 0 && f >= nudge ? Math.sin(Math.PI * Math.min(1, (f - nudge) / 40)) : 0;
        return (
          <div key={i} style={{ position: 'absolute', left: i * (CW + CG), top: -12 * n, width: CW, height: CW, transform: `scale(${1 + 0.06 * n})` }}>
            <div style={{ width: CW, height: CW, boxSizing: 'border-box', background: '#fff', border: `8px solid ${ring}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: t.length > 2 ? 90 : 120, fontWeight: 900, color: col, whiteSpace: 'nowrap' }}><span style={{ display: 'inline-block', transform: `scale(${p})` }}>{t}</span></div>
            {labels && <div style={{ position: 'absolute', left: 0, width: CW, top: CW + 8, textAlign: 'center', fontSize: 48, fontWeight: 800, color: C.muted }}>{ORD[i]}</div>}
          </div>
        );
      })}
    </div>
  );
};
const blank = (): CardSpec[] => [{}, {}, {}, {}, {}];
const centre = (i: number) => cardX(i) + CW / 2;
const GIVEN = (f = 0): CardSpec[] => [{ ring: GRN }, {}, { ring: VIO, seq: [[f, '8', VIO]] }, {}, {}];

/** A token that flies from (x0,y0) to (x1,y1), landing at frame `land`. */
const Token: React.FC<{ x0: number; y0: number; x1: number; y1: number; start: number; land: number; text: string; color: string }> = ({ x0, y0, x1, y1, start, land, text, color }) => {
  const f = useCurrentFrame();
  if (f < start || f >= land) return null;
  const m = ease(f, land - 22, 22);
  return (
    <div style={{ position: 'absolute', left: x0 + (x1 - x0) * m - 60, top: y0 + (y1 - y0) * m - 60, width: 120, height: 120, borderRadius: '50%', background: color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 80, fontWeight: 900, transform: `scale(${pop(f, start)})`, boxShadow: '0 6px 20px rgba(30,40,80,0.18)' }}>{text}</div>
  );
};

const Dot: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; hollow?: boolean }> = ({ x, y, start, end = INF, color = VIO, hollow = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x - 22, top: y - 22, width: 44, height: 44, boxSizing: 'border-box', borderRadius: '50%', background: hollow ? 'transparent' : color, border: hollow ? `5px dashed ${color}` : 'none', transform: `scale(${pop(f, start)})`, opacity: 1 - ease(f, end - 7, 7) }} />;
};

/** One unit of "distance from the mean": a solid block above the level line, a dashed hole below it. */
const Unit: React.FC<{ x: number; y: number; start: number; end?: number; color: string; hole?: boolean }> = ({ x, y, start, end = INF, color, hole = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x - 28, top: y, width: 56, height: 56, boxSizing: 'border-box', borderRadius: 10, background: hole ? 'transparent' : color, border: hole ? `5px dashed ${color}` : 'none', transform: `scale(${pop(f, start)})`, opacity: 1 - ease(f, end - 7, 7) }} />;
};

const Arrow: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number }> = ({ x, y, start, end = INF, color = GRN, size = 130 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x - 60, top: y, width: 120, textAlign: 'center', fontSize: size, lineHeight: 1, fontWeight: 900, color, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)), transform: `translateY(${(1 - ease(f, start, 12)) * 20}px)` }}>↑</div>;
};

const Counter: React.FC<{ x: number; y: number; start: number; tex: string }> = ({ x, y, start, tex }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 430, boxSizing: 'border-box', whiteSpace: 'nowrap', background: '#fff', border: `6px solid ${GRN}`, borderRadius: 26, padding: '6px 0 12px', textAlign: 'center', opacity: ease(f, start, 10), transform: `translateY(${(1 - ease(f, start, 12)) * 16}px)` }}>
      <div style={{ fontSize: 48, fontWeight: 800, color: C.muted }}>total</div>
      <div style={{ display: 'flex', justifyContent: 'center' }}><Tex tex={tex} size={56} color={GRN} /></div>
    </div>
  );
};

// ---------- question card ----------
const CHOICES = ['1', '2', '3', '4', '5'];
type Part = [string, number?]; // text, frame its highlight sweeps in (none = plain)
const PCard: React.FC<{ x?: number; y?: number; w: number; sz: number; start?: number; parts: Part[] }> = ({ x = 60, y = 150, w, sz, start = 0, parts }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, start, 8) }}>
      {parts.map(([t, on], i) => (on === undefined ? <span key={i}>{t}</span> : <Mark key={i} on={on}>{t}</Mark>))}
    </div>
  );
};
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; marks?: number[]; start?: number }> = ({ x = 60, y = 150, w, sz, marks = [], start = 0 }) => (
  <PCard x={x} y={y} w={w} sz={sz} start={start} parts={[
    ['A list of ', undefined], ['five positive whole numbers', marks[0]], [' has ', undefined], ['mean 7, median 8', marks[1]], [' and ', undefined],
    ['exactly one mode, which is 9', marks[2]], ['. ', undefined], ['What is the greatest possible value of the smallest number in the list?', marks[3]],
  ]} />
);
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20, ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 3 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 26px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            {'ABCDE'[i]} {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};
const VQ: React.FC<{ x?: number; y: number; w: number; sz: number; start?: number; marks?: number[] }> = ({ x = 60, y, w, sz, start = 0, marks = [] }) => (
  <PCard x={x} y={y} w={w} sz={sz} start={start} parts={[
    ['Five positive whole numbers have ', undefined], ['a mean of 11 and a median of 12', marks[0]], ['. There is ', undefined], ['exactly one mode, 15', marks[1]], ['. ', undefined],
    ['What is the greatest possible value of the smallest number?', marks[2]],
  ]} />
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const s = at(scene, 0, 0.3);
  return (
    <>
      <Cards y={300} labels={false} specs={GIVEN(INF)} nudge={at(scene, 0, 0.55)} />
      <Chip x={470} y={620} center start={s} color={C.muted} soft>mean</Chip>
      <Chip x={960} y={620} center start={s + 10} color={C.muted} soft>median</Chip>
      <Chip x={1450} y={620} center start={s + 20} color={C.muted} soft>mode</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = sq(scene, 5, 'one two three four five');
  return (
    <>
      <Cards y={120} s={0.55} labels={false} specs={GIVEN(INF)} />
      <QCard x={210} y={250} w={1500} sz={48} start={0} marks={[wf(scene, 1, 'five positive'), wf(scene, 2, 'mean'), wf(scene, 3, 'exactly'), wf(scene, 4, 'greatest')]} />
      <ChoiceRow x={560} y={530} size={52} start={6} pulses={pulses} />
      <Chip x={470} y={690} center start={wf(scene, 2, 'seven')} color={VIO} soft>mean 7</Chip>
      <Chip x={960} y={690} center start={wf(scene, 2, 'eight')} color={VIO} soft>median 8</Chip>
      <Chip x={1450} y={690} center start={wf(scene, 3, 'nine')} color={AMB} soft>one mode: 9</Chip>
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const specs = blank();
  specs[0].ring = GRN;
  specs[2] = { ring: VIO, seq: [[wf(scene, 0, 'eight'), '8', VIO]] };
  const cen = (i: number) => 960 + (i - 2) * 154; // cards drawn at scale 0.7
  return (
    <>
      <QCard x={210} y={135} w={1500} sz={48} />
      <ChoiceRow x={560} y={392} size={52} />
      <Cards y={518} s={0.7} labels={false} specs={specs} />
      <Label x={cen(2)} y={668} size={48} color={VIO} start={wf(scene, 0, 'median')}>median</Label>
      <Arrow x={cen(0)} y={662} size={110} start={wf(scene, 1, 'first')} />
      <Chip x={60} y={690} start={wf(scene, 1, 'lift')} color={GRN}>lift the smallest</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => {
  const specs = GIVEN(0);
  return (
    <>
      <QCard x={60} y={260} w={1360} sz={48} />
      <ChoiceRow x={60} y={525} size={52} />
      <Cards y={655} s={0.6} labels={false} specs={specs} />
      <Countdown scene={scene} seconds={5} x={1640} y={430} tick={TICK} />
    </>
  );
};

// ---------- solution 1: forced spots ----------
const Forced: SceneComponent = ({ scene }) => {
  const land = wf(scene, 2, 'both be nine', 2, -2);
  const specs = blank();
  specs[0].ring = GRN;
  specs[2] = { ring: VIO, seq: [[0, '8', VIO]] };
  specs[3] = { seq: [[land, '9', AMB]] };
  specs[4] = { seq: [[land, '9', AMB]] };
  const t1 = wf(scene, 1, 'nine');
  const left = wf(scene, 3, 'leaves nine', 1);
  return (
    <>
      <Cards y={250} specs={specs} />
      <Counter x={1440} y={550} start={wf(scene, 0, 'thirty')} tex={T`5 \times 7 = 35`} />
      <Token x0={860} y0={640} x1={centre(3)} y1={345} start={t1} land={land} text="9" color={AMB} />
      <Token x0={1060} y0={640} x1={centre(4)} y1={345} start={t1} land={land} text="9" color={AMB} />
      <Label x={960} y={740} size={50} color={AMB} start={wf(scene, 1, 'twice')} end={at(scene, 2, 0.3)}>9 is the mode: at least twice</Label>
      <Eq x={960} y={560} start={wf(scene, 3, 'add')} tex={T`8 + 9 + 9 = 26`} />
      <Eq x={960} y={670} start={left} tex={T`35 - 26 = 9`} color={VIO} />
      <Bar x={cardX(0)} y={215} w={2 * CW + CG} start={left} />
      <Label x={(cardX(0) + cardX(1) + CW) / 2} y={150} size={56} weight={900} color={VIO} start={left}>9 left</Label>
    </>
  );
};

// ---------- solution 1: split the 9 ----------
const Split: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const end = lineEnd(scene, 3);
  const four = wf(scene, 3, 'four');
  const specs = blank();
  specs[0] = { ring: GRN, seq: [[wf(scene, 1, 'were five', 1), '5', AMB], [at(scene, 2, 0), '?'], [four, '4', OK]] };
  specs[1] = { seq: [[wf(scene, 1, 'at least five', 2), '≥5', AMB], [at(scene, 2, 0), '?'], [wf(scene, 4, 'five'), '5']] };
  specs[2] = { ring: VIO, seq: [[0, '8', VIO]] };
  specs[3] = { seq: [[0, '9', AMB]] };
  specs[4] = { seq: [[0, '9', AMB]] };
  const g0 = wf(scene, 0, 'nine');
  const need = wf(scene, 1, 'already');
  return (
    <>
      <Cards y={330} specs={specs} />
      {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => <Dot key={i} x={575 + (i % 3) * 55} y={175 + Math.floor(i / 3) * 55} start={g0 + 2 * i} end={at(scene, 3)} />)}
      {Array.from({ length: 10 }, (_, i) => <Dot key={'n' + i} x={960 + (i - 4.5) * 62} y={630} start={need + 3 * i} end={at(scene, 2, 0.2)} color={i === 9 ? RED : VIO} hollow={i === 9} />)}
      <Chip x={960} y={680} center start={wf(scene, 1, 'too')} end={at(scene, 2, 0.2)} color={RED} soft>needs 10, only 9: one short</Chip>
      <Label x={960} y={630} size={60} weight={900} color={VIO} start={wf(scene, 2, 'below five', 1)} end={at(scene, 3)}>smaller one &lt; 5</Label>
      <Eq x={960} y={610} start={wf(scene, 4, 'add to', 1)} end={at(scene, 5, 0.1)} tex={T`4 + 5 + 8 + 9 + 9 = 35`} />
      <ChoiceRow x={1000} y={130} size={48} start={g0} greenAt={four} />
      <Chip x={500} y={720} center start={wf(scene, 4, 'five', 0, 6, 1)} color={OK} soft size={48}>mean 7 ✓</Chip>
      <Chip x={960} y={720} center start={wf(scene, 4, 'middle')} color={OK} soft size={48}>median 8 ✓</Chip>
      <Chip x={1420} y={720} center start={wf(scene, 5, 'twice')} color={OK} soft size={48}>one mode, 9 ✓</Chip>
      <Label x={(cardX(3) + cardX(4) + CW) / 2} y={630} size={50} weight={900} color={AMB} start={wf(scene, 5, 'twice')}>9 twice</Label>
      {f >= end && <Confetti x={1700} y={600} start={end} seed={4} />}
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: balance around the mean ----------
const LINE = 520;
const Sol2: SceneComponent = ({ scene }) => {
  const nine = wf(scene, 1, 'nine');
  const two = wf(scene, 1, 'two above');
  const one = wf(scene, 1, 'one above');
  const five = wf(scene, 1, 'five above');
  const hole2 = wf(scene, 3, 'two below');
  const hole3 = wf(scene, 3, 'three below');
  const lower = wf(scene, 5, 'pushes');
  const back = at(scene, 6);
  const four = wf(scene, 4, 'seven is four', 2);
  const specs = blank();
  specs[0] = { ring: GRN, seq: [[four, '4', OK], [lower, '3', RED], [back, '4', OK]] };
  specs[1] = { seq: [[wf(scene, 4, 'seven is five', 2), '5'], [lower, '6', RED], [back, '5']] };
  specs[2] = { ring: VIO, seq: [[wf(scene, 1, 'eight'), '8', VIO]] };
  specs[3] = { seq: [[nine, '9', AMB]] };
  specs[4] = { seq: [[nine, '9', AMB]] };
  const bx = (i: number, j: number) => ({ x: centre(i), y: LINE - (j + 1) * 60 + 4 });
  const hx = (i: number, j: number) => ({ x: centre(i), y: LINE + 6 + j * 60 });
  return (
    <>
      <Cards y={138} specs={specs} />
      <Bar x={390} y={LINE - 4} w={1140} start={wf(scene, 0, 'around')} color={GRN} />
      <Label x={1545} y={LINE - 30} center={false} size={48} color={GRN} start={wf(scene, 0, 'mean seven', 1)}>mean 7</Label>
      <Unit {...bx(2, 0)} start={one} color={AMB} />
      {[0, 1].map((j) => <Unit key={'a' + j} {...bx(3, j)} start={two + 3 * j} color={AMB} />)}
      {[0, 1].map((j) => <Unit key={'b' + j} {...bx(4, j)} start={two + 3 * j} color={AMB} />)}
      <Eq x={1300} y={560} start={five} end={at(scene, 4)} tex={T`1 + 2 + 2 = 5`} />
      <Bar x={cardX(0)} y={725} w={2 * CW + CG} start={wf(scene, 2, 'five')} end={at(scene, 5)} />
      <Label x={(cardX(0) + cardX(1) + CW) / 2} y={740} size={50} weight={900} color={VIO} start={wf(scene, 2, 'five')} end={at(scene, 5)}>5 below</Label>
      {[0, 1].map((j) => <Unit key={'c' + j} {...hx(1, j)} start={hole2 + 3 * j} end={j === 1 ? lower : INF} color={VIO} hole />)}
      {[0, 1, 2].map((j) => <Unit key={'d' + j} {...hx(0, j)} start={hole3 + 3 * j} color={VIO} hole />)}
      <Unit {...hx(1, 1)} start={back} color={VIO} hole />
      <Unit {...hx(0, 3)} start={lower} end={back} color={RED} hole />
      <Eq x={1300} y={540} start={wf(scene, 4, 'seven is', 1)} end={lower} tex={T`7 - 2 = 5`} />
      <Eq x={1300} y={625} start={wf(scene, 4, 'seven is', 1, 0, 1)} end={lower} tex={T`7 - 3 = 4`} />
      <Chip x={1300} y={722} center start={wf(scene, 4, 'four again', 0)} end={lower} color={OK} soft>smallest = 4</Chip>
      <Chip x={960} y={722} center start={wf(scene, 6, 'when', 0, 0, 1)} color={VIO} soft size={48}>numbers near the mean: small gaps</Chip>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const list = (vals: string[], fr: number[], ringAt = INF): CardSpec[] =>
    vals.map((v, i) => ({ seq: [[fr[i], v, i === 2 ? VIO : i > 2 ? AMB : C.ink]] as Seq, ring: ringAt < INF ? (i > 0 ? RED : undefined) : i === 2 ? VIO : undefined, ringAt: ringAt < INF ? ringAt : 0 }));
  const from = [L(0), L(1), wf(scene, 2, 'two'), L(3), INF]; // row 2 waits for "two", so row 1's full list stays about 2 s
  const row = (i: number, vals: string[], fr: number[], chip: string, ringAt = INF) => (
    <>
      <Cards y={280} start={from[i]} end={from[i + 1]} specs={list(vals, fr, ringAt)} />
      <Chip x={415} y={150} start={i === 0 ? wf(scene, 0, 'five') : from[i]} end={from[i + 1]} color={RED} soft size={56}>{chip}</Chip>
    </>
  );
  const b0 = wf(scene, 0, 'best');
  return (
    <>
      {row(0, ['4', '5', '8', '9', '9'], [0, 1, 2, 3, 4].map((k) => b0 + 4 * k), 'E  5')}
      <Arrow x={centre(1)} y={540} start={wf(scene, 0, 'second')} end={L(1)} color={RED} />
      <Label x={centre(1)} y={680} size={50} color={RED} start={wf(scene, 0, 'second')} end={L(1)}>the 2nd number</Label>
      {row(1, ['3', '6', '8', '9', '9'], sq(scene, 1, 'three six eight nine nine', 'happen'), 'C  3')}
      <Chip x={960} y={640} center start={wf(scene, 1, 'three', 0, 0, 1)} end={from[2]} color={AMB} soft>works, not the greatest</Chip>
      {row(2, ['2', '7', '8', '9', '9'], sq(scene, 2, 'two seven eight nine nine', 'well'), 'B  2')}
      <Chip x={960} y={640} center start={wf(scene, 2, 'greatest')} end={L(3)} color={AMB} soft>works, not the greatest</Chip>
      {row(3, ['1', '8', '8', '9', '9'], sq(scene, 3, 'one eight eight nine nine', 'number'), 'A  1', wf(scene, 4, 'eight'))}
      <Chip x={960} y={640} center start={wf(scene, 4, 'two modes')} color={RED} soft>two modes: 8 and 9</Chip>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const specs = GIVEN(INF);
  specs[2] = { ring: VIO, seq: [[wf(scene, 0, 'twelve'), '12', VIO]] };
  return (
    <>
      <Chip x={60} y={142} start={0} color={GRN} size={56}>Your turn!</Chip>
      <VQ x={60} y={260} w={1500} sz={48} start={at(scene, 0, 0.2)} marks={[wf(scene, 0, 'mean'), wf(scene, 1, 'exactly'), wf(scene, 1, 'greatest')]} />
      <Cards y={560} s={0.75} labels={false} specs={specs} />
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => {
  const specs = GIVEN(INF);
  specs[2] = { ring: VIO, seq: [[0, '12', VIO]] };
  return (
    <>
      <Chip x={60} y={142} start={0} color={GRN} size={56}>Your turn!</Chip>
      <VQ x={60} y={260} w={1380} sz={48} />
      <Cards y={600} s={0.6} labels={false} specs={specs} />
      <Countdown scene={scene} seconds={5} x={1640} y={430} tick={TICK} />
    </>
  );
};

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const end = lineEnd(scene, 4);
  const six = wf(scene, 4, 'six');
  const sevens = wf(scene, 2, 'sevens');
  const so = wf(scene, 2, 'so');
  const th = wf(scene, 1, 'leaves thirteen', 1);
  const specs = blank();
  specs[0] = { ring: GRN, seq: [[sevens, '7', RED], [so, '?'], [six, '6', OK]] };
  specs[1] = { seq: [[sevens, '7', RED], [so, '?'], [wf(scene, 5, 'seven'), '7']] };
  specs[2] = { ring: VIO, seq: [[wf(scene, 0, 'twelve'), '12', VIO]] };
  specs[3] = { seq: [[wf(scene, 0, 'fifteen'), '15', AMB]] };
  specs[4] = { seq: [[wf(scene, 0, 'fifteen'), '15', AMB]] };
  return (
    <>
      <Cards y={250} specs={specs} nudge={at(scene, 3, 0.1)} />
      <Counter x={1440} y={550} start={wf(scene, 0, 'fifty')} tex={T`5 \times 11 = 55`} />
      <Eq x={960} y={560} start={wf(scene, 1, 'add')} end={at(scene, 2)} tex={T`12 + 15 + 15 = 42`} />
      <Eq x={960} y={670} start={th} end={at(scene, 2)} tex={T`55 - 42 = 13`} color={VIO} />
      <Bar x={cardX(0)} y={215} w={2 * CW + CG} start={th} />
      <Label x={(cardX(0) + cardX(1) + CW) / 2} y={150} size={56} weight={900} color={VIO} start={th}>13 left</Label>
      <Eq x={960} y={540} start={wf(scene, 2, 'make fourteen', 1)} end={at(scene, 3)} tex={T`7 + 7 = 14`} />
      <Chip x={960} y={650} center start={wf(scene, 2, 'too')} end={so} color={RED} soft>too much: only 13</Chip>
      <Label x={960} y={650} size={60} weight={900} color={VIO} start={wf(scene, 2, 'below seven', 1)} end={at(scene, 5)}>smaller one &lt; 7</Label>
      <Eq x={960} y={620} start={wf(scene, 5, 'add to', 1)} tex={T`6 + 7 + 12 + 15 + 15 = 55`} color={OK} />
      {f >= end && <Confetti x={1700} y={400} start={end} seed={5} />}
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  return (
    <>
      <Label x={960} y={300} start={wf(scene, 0, 'idea')} end={L2} size={72} weight={900} color={VIO}>mean → total → forced spots</Label>
      <Label x={960} y={300} start={wf(scene, 1, 'split')} end={L3 + 400} size={72} weight={900} color={GRN}>split evenly</Label>
      <Label x={960} y={430} start={wf(scene, 1, 'check')} end={L3 + 400} size={72} weight={900} color={VIO}>check every clue</Label>
      <SignOff start={at(scene, 2, 0.6)} text="Have fun, clue cracker!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-forced': Forced,
  'sol1-split': Split,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): five cards ?, ?, 8, ?, ? with the first one ringed. No 9s, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Biggest', <span key="u" style={{ color: RED }}>Smallest?</span>]}>
    <div style={{ position: 'relative', width: 640, height: 400 }}>
      <div style={{ position: 'absolute', left: -650, top: 0 }}>
        <Cards y={60} s={0.58} labels={false} start={-10} specs={[{ ring: GRN }, {}, { ring: VIO, seq: [[-100, '8', VIO]] }, {}, {}]} />
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
