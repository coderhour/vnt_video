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

export const SLUG = '2026-12-24-mean-ten-only-mode-fourteen';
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
/** Scene-relative frame of a spoken phrase in line i (word timing, words.json); throws when it is not there. */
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
const sq = (s: Scene, i: number, words: string) => {
  const ws = WS(s, i);
  let cur = 0;
  return toks(words).map((w) => {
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


type Part = [string, number];
/** Parts on one baseline (KaTeX), each fading in when its words are spoken. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; color?: string; lastColor?: string; end?: number }> = ({ x, y, parts, size = 60, color = C.ink, lastColor, end = INF }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: 'translateX(-50%)', opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          <Tex tex={t.replace(/^\+ /, '+\\: ')} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} />
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 46, center = false, soft = false, children,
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

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- the five cards ----------
type Seq = [number, string, string?][]; // [frame, text, colour]: the card shows the last entry whose frame has passed
type CardSpec = { seq?: Seq; ring?: string; cross?: [number, number] };
const CX0 = 415, CW = 190, CG = 30;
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
        const ring = sp.ring ?? '#d6dbe8';
        const p = at0 > -INF ? Math.min(1.12, pop(f, at0)) : 1;
        const n = i === 0 && f >= nudge ? Math.sin(Math.PI * Math.min(1, (f - nudge) / 40)) : 0;
        return (
          <div key={i} style={{ position: 'absolute', left: i * (CW + CG), top: -30 * n, width: CW, height: CW, transform: `scale(${1 + 0.06 * n})` }}>
            <div style={{ width: CW, height: CW, boxSizing: 'border-box', background: '#fff', border: `8px solid ${ring}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: t.length > 2 ? 90 : 120, fontWeight: 900, color: col, transform: `scale(${p})`, whiteSpace: 'nowrap' }}>{t}</div>
            {sp.cross && f >= sp.cross[0] && f < sp.cross[1] && (
              <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 170, fontWeight: 900, color: RED, opacity: ease(f, sp.cross[0], 6) }}>✗</div>
            )}
            {labels && <div style={{ position: 'absolute', left: 0, width: CW, top: CW + 8, textAlign: 'center', fontSize: 48, fontWeight: 800, color: C.muted }}>{ORD[i]}</div>}
          </div>
        );
      })}
    </div>
  );
};
const blank = (): CardSpec[] => [{}, {}, {}, {}, {}];
const centre = (i: number) => cardX(i) + CW / 2;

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

const Arrow: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; to?: { x: number; at: number } }> = ({ x, y, start, end = INF, color = GRN, to }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const xx = to ? x + (to.x - x) * ease(f, to.at, 40) : x;
  return <div style={{ position: 'absolute', left: xx - 60, top: y, width: 120, textAlign: 'center', fontSize: 130, lineHeight: 1, fontWeight: 900, color, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)), transform: `translateY(${(1 - ease(f, start, 12)) * 20}px)` }}>↑</div>;
};

const Counter: React.FC<{ x: number; y: number; start: number; tex: string }> = ({ x, y, start, tex }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 350, boxSizing: 'border-box', background: '#fff', border: `6px solid ${GRN}`, borderRadius: 26, padding: '6px 0 12px', textAlign: 'center', opacity: ease(f, start, 10), transform: `translateY(${(1 - ease(f, start, 12)) * 16}px)` }}>
      <div style={{ fontSize: 44, fontWeight: 800, color: C.muted }}>total</div>
      <div style={{ display: 'flex', justifyContent: 'center' }}><Tex tex={tex} size={48} color={GRN} /></div>
    </div>
  );
};

// ---------- question card ----------
const CHOICES = ['1', '3', '4', '5', '6'];
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m0?: number; m1?: number; m2?: number; m3?: number; start?: number }> = ({ x = 60, y = 150, w, sz, m0 = INF, m1 = INF, m2 = INF, m3 = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, start, 8) }}>
      A list of {mk(m0, 'five positive whole numbers')} has {mk(m1, 'mean 10 and median 12')}. {mk(m2, 'The only mode is 14.')} {mk(m3, 'What is the greatest possible value of the smallest number in the list?')}
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; w?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, w }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, flexWrap: w ? 'wrap' : undefined, display: 'flex', gap: 20, ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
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
const VQ: React.FC<{ x?: number; y: number; w: number; sz: number; start?: number }> = ({ x = 60, y, w, sz, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, start, 8) }}>
      A list of five positive whole numbers has mean 14 and median 16. The only mode is 19. What is the greatest possible value of the smallest number in the list?
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => (
  <>
    <Cards y={300} labels={false} specs={[{ ring: GRN }, {}, { ring: VIO }, {}, {}]} nudge={wf(scene, 0, 'how high')} />
    <Chip x={470} y={620} center start={wf(scene, 0, 'mean')} color={C.muted} soft size={50}>mean</Chip>
    <Chip x={960} y={620} center start={wf(scene, 0, 'median')} color={C.muted} soft size={50}>median</Chip>
    <Chip x={1450} y={620} center start={wf(scene, 0, 'mode')} color={C.muted} soft size={50}>mode</Chip>
  </>
);

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = sq(scene, 5, 'one three four five six');
  return (
    <>
      <Cards y={120} s={0.55} labels={false} specs={[{ ring: GRN }, {}, { ring: VIO }, {}, {}]} />
      <QCard x={210} y={290} w={1500} sz={46} start={0} m0={wf(scene, 1, 'five positive')} m1={wf(scene, 2, 'mean')} m2={wf(scene, 3, 'only mode')} m3={wf(scene, 4, 'greatest')} />
      <ChoiceRow x={560} y={600} size={52} start={4} pulses={pulses} />
      <Chip x={470} y={730} center start={wf(scene, 2, 'mean')} color={VIO} soft size={48}>mean 10</Chip>
      <Chip x={960} y={730} center start={wf(scene, 2, 'median')} color={VIO} soft size={48}>median 12</Chip>
      <Chip x={1450} y={730} center start={wf(scene, 3, 'only mode')} color={AMB} soft size={48}>only mode 14</Chip>
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const specs = blank();
  specs[0].ring = GRN;
  specs[2] = { ring: VIO, seq: [[wf(scene, 0, 'twelve'), '12', VIO]] };
  return (
    <>
      <QCard x={60} y={140} w={1300} sz={44} />
      <ChoiceRow x={1390} y={146} size={48} w={480} />
      <Cards y={400} specs={specs} />
      <Label x={centre(2)} y={675} size={50} color={VIO} start={wf(scene, 0, 'median')} end={wf(scene, 1, 'first spot')}>median</Label>
      <Arrow x={centre(0)} y={665} start={wf(scene, 1, 'first spot')} />
      <Chip x={centre(0) + 90} y={700} start={wf(scene, 1, 'lift')} color={GRN} size={50}>lift the smallest</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={200} w={1300} sz={44} />
    <ChoiceRow x={60} y={490} size={52} />
    <div style={{ position: 'absolute', left: -250, top: 0 }}>
      <Cards y={660} s={0.7} labels={false} start={-10} specs={[{ ring: GRN }, {}, { ring: VIO, seq: [[-60, '12', VIO]] }, {}, {}]} />
    </div>
    <Countdown scene={scene} seconds={5} x={1640} y={430} tick={TICK} />
  </>
);

// ---------- solution 1: forced spots ----------
const Forced: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const land = wf(scene, 2, 'fourth');
  const specs = blank();
  specs[0].ring = GRN;
  specs[2] = { ring: VIO, seq: [[0, '12', VIO]] };
  specs[3] = { seq: [[land, '14', AMB]] };
  specs[4] = { seq: [[land, '14', AMB]] };
  const tot = sq(scene, 3, 'twelve fourteen fourteen forty');
  const left = wf(scene, 3, 'leaves ten', 1);
  return (
    <>
      <Cards y={250} specs={specs} />
      <Counter x={1520} y={240} start={wf(scene, 0, 'add to fifty', 2)} tex={T`5 \times 10 = 50`} />
      <Token x0={860} y0={640} x1={centre(3)} y1={345} start={wf(scene, 1, 'fourteen')} land={land} text="14" color={AMB} />
      <Token x0={1060} y0={640} x1={centre(4)} y1={345} start={wf(scene, 1, 'twice')} land={land} text="14" color={AMB} />
      <Label x={960} y={740} size={50} color={AMB} start={wf(scene, 1, 'at least')} end={wf(scene, 2, 'third')}>14 is the mode: at least twice</Label>
      <EqSplit x={960} y={560} parts={[['12', tot[0]], ['+ 14', tot[1]], ['+ 14', tot[2]], ['= 40', tot[3]]]} />
      <EqSplit x={960} y={670} color={VIO} parts={[['50 - 40', wf(scene, 3, 'that leaves')], ['= 10', left]]} />
      <div style={{ position: 'absolute', left: cardX(0), top: 215, width: 2 * CW + CG, height: 8, borderRadius: 4, background: VIO, opacity: ease(f, left, 10) }} />
      <Label x={(cardX(0) + cardX(1) + CW) / 2} y={150} size={56} weight={900} color={VIO} start={left}>10 left</Label>
    </>
  );
};

// ---------- solution 1: split the 10 ----------
const Split: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const end = lineEnd(scene, 4);
  const splitAt = wf(scene, 1, 'could it be five', 3);
  const tieAt = wf(scene, 2, 'tie');
  const over = wf(scene, 0, 'more than ten');
  const gone = wf(scene, 3, 'so the');
  const ck = sq(scene, 5, 'four six twelve fourteen fourteen fifty');
  const specs = blank();
  specs[0] = { ring: GRN, seq: [[splitAt, '5', AMB], [gone, '?'], [wf(scene, 4, 'four'), '4', OK]], cross: [tieAt, gone] };
  specs[1] = { seq: [[wf(scene, 1, 'five too', 0), '5', AMB], [gone, '?'], [ck[1], '6']], cross: [tieAt, gone] };
  specs[2] = { ring: VIO, seq: [[0, '12', VIO]] };
  specs[3] = { seq: [[0, '14', AMB]] };
  specs[4] = { seq: [[0, '14', AMB]] };
  const dx = (i: number) => cardX(0) + 36 + (i % 5) * 82;
  const dy = (i: number) => (i < 5 ? 205 : 255);
  // after the split: five dots (3 + 2) over each of the first two cards
  const sx = (i: number) => cardX(i < 5 ? 0 : 1) + (i % 5 < 3 ? 35 + 60 * (i % 5) : 65 + 60 * ((i % 5) - 3));
  const sy = (i: number) => (i % 5 < 3 ? 205 : 255);
  return (
    <>
      <Cards y={290} specs={specs} />
      {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => (
        <span key={i}>
          <Dot x={dx(i)} y={dy(i)} start={wf(scene, 0, 'first two') + 3 * i} end={splitAt} />
          <Dot x={sx(i)} y={sy(i)} start={splitAt} end={gone} color={i < 5 ? VIO : AMB} />
        </span>
      ))}
      <Chip x={960} y={590} center start={wf(scene, 0, 'both were')} end={wf(scene, 1, 'could it')} color={RED} soft size={50}>
        <span style={{ textDecoration: f >= over ? 'line-through' : 'none' }}>both above 5</span>
        {f >= over && <span>→ more than 10</span>}
      </Chip>
      <Chip x={960} y={590} center start={tieAt} end={gone} color={RED} soft size={50}>5 twice, 14 twice: a tie</Chip>
      <Label x={960} y={590} size={60} weight={900} color={VIO} start={wf(scene, 3, 'below five')} end={wf(scene, 4, 'four')}>smaller one &lt; 5</Label>
      <EqSplit x={960} y={590} end={wf(scene, 6, 'twice')} parts={[['4', ck[0]], ['+ 6', ck[1]], ['+ 12', ck[2]], ['+ 14', ck[3]], ['+ 14', ck[4]], ['= 50', ck[5]]]} />
      <ChoiceRow x={560} y={714} size={48} start={0} greenAt={wf(scene, 4, 'choice')} />
      <Chip x={500} y={150} center start={wf(scene, 5, 'fifty')} color={OK} soft size={48}>mean 10 ✓</Chip>
      <Chip x={960} y={150} center start={wf(scene, 5, 'middle')} color={OK} soft size={48}>median 12 ✓</Chip>
      <Chip x={1420} y={150} center start={wf(scene, 6, 'twice')} color={OK} soft size={48}>only mode 14 ✓</Chip>
      <Label x={(cardX(3) + cardX(4) + CW) / 2} y={590} size={50} weight={900} color={AMB} start={wf(scene, 6, 'twice')}>14 twice</Label>
      {f >= end && <Confetti x={1700} y={600} start={end} seed={4} />}
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: test from the top ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t6 = wf(scene, 2, 'try six'), t5 = wf(scene, 3, 'try five'), t4 = wf(scene, 4, 'try four');
  const bad6 = wf(scene, 2, 'too much'), bad5 = wf(scene, 3, 'tie'), ok4 = wf(scene, 4, 'works');
  const put = sq(scene, 1, 'twelve fourteens ten');
  const s2 = sq(scene, 2, 'six six twelve');
  const s4 = sq(scene, 4, 'four six');
  const specs = blank();
  specs[0] = { ring: GRN, seq: [[t6, '6'], [t5, '5'], [t4, '4', OK]], cross: [bad5, t4] };
  specs[1] = { seq: [[wf(scene, 2, 'at least six', 2), '≥6'], [wf(scene, 3, 'other number is five', 3), '5'], [wf(scene, 4, 'other number is six', 3), '6']], cross: [bad5, wf(scene, 4, 'try four')] };
  specs[2] = { ring: VIO, seq: [[put[0], '12', VIO]] };
  specs[3] = { seq: [[put[1], '14', AMB]] };
  specs[4] = { seq: [[put[1], '14', AMB]] };
  const ladder = [
    { n: '6', fail: bad6, ok: INF, at: wf(scene, 0, 'test') },
    { n: '5', fail: bad5, ok: INF, at: wf(scene, 0, 'starting') },
    { n: '4', fail: INF, ok: ok4, at: wf(scene, 0, 'biggest') },
  ];
  return (
    <>
      <Cards y={300} specs={specs} />
      {ladder.map((r, i) => {
        const bad = f >= r.fail, good = f >= r.ok;
        return <Chip key={i} x={60} y={250 + i * 110} start={r.at} color={good ? OK : bad ? RED : VIO} soft size={50}>try {r.n}{bad ? ' ✗' : good ? ' ✓' : ''}</Chip>;
      })}
      <Chip x={(cardX(0) + cardX(1) + CW) / 2} y={190} center start={put[2]} color={GRN} soft size={48}>first two: 10</Chip>
      <EqSplit x={960} y={600} end={wf(scene, 3, 'try five')} color={RED} parts={[['6', s2[0]], ['+ 6', s2[1]], ['= 12', s2[2]]]} />
      <Label x={960} y={700} size={50} color={RED} start={bad6} end={wf(scene, 3, 'try five')}>12 is over 10</Label>
      <Chip x={960} y={600} center start={bad5} end={t4} color={RED} soft size={50}>5, 5 and 14, 14: a tie</Chip>
      <EqSplit x={960} y={600} color={OK} parts={[['4', s4[0]], ['+ 6', s4[1]], ['= 10', ok4]]} />
      <Chip x={960} y={715} center start={wf(scene, 5, 'only a few')} color={VIO} soft size={50}>few choices, quick tests: test from the top</Chip>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const list = (vals: string[], times: number[]): CardSpec[] => vals.map((v, i) => ({ seq: [[times[i], v, i === 2 ? VIO : i > 2 ? AMB : C.ink]] as Seq, ring: i === 2 ? VIO : undefined }));
  const L = (i: number) => at(scene, i, 0);
  const row = (i: number, vals: string[], times: number[], chip: string) => (
    <>
      <Cards y={280} start={L(i)} end={i === 3 ? INF : L(i + 1)} specs={list(vals, times)} />
      <Chip x={415} y={150} start={L(i)} end={i === 3 ? INF : L(i + 1)} color={RED} soft size={56}>{chip}</Chip>
    </>
  );
  const tA = sq(scene, 2, 'one nine twelve fourteen fourteen');
  const tB = sq(scene, 3, 'three seven twelve fourteen fourteen');
  const b0 = wf(scene, 0, 'makes');
  const e0 = wf(scene, 1, 'six');
  return (
    <>
      {row(0, ['5', '5', '12', '14', '14'], [b0, b0 + 6, b0 + 14, b0 + 22, b0 + 30], 'D  5')}
      <Chip x={960} y={640} center start={wf(scene, 0, "that's the")} end={L(1)} color={RED} soft size={50}>5 twice, 14 twice: a tie</Chip>
      {row(1, ['4', '6', '12', '14', '14'], [e0, e0, e0, e0, e0], 'E  6')}
      <Arrow x={centre(1)} y={540} start={wf(scene, 1, 'second number')} end={L(2)} color={RED} />
      <Label x={centre(1)} y={680} size={50} color={RED} start={wf(scene, 1, 'second number')} end={L(2)}>the 2nd number</Label>
      {row(2, ['1', '9', '12', '14', '14'], tA, 'A  1')}
      <Chip x={960} y={640} center start={wf(scene, 2, 'really happen')} end={L(3)} color={AMB} soft size={50}>this list works</Chip>
      {row(3, ['3', '7', '12', '14', '14'], tB, 'B  3')}
      <Chip x={960} y={640} center start={wf(scene, 3, 'but we want')} color={AMB} soft size={50}>both work, not the greatest</Chip>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={160} start={0} color={GRN} size={56}>Your turn!</Chip>
    <Cards y={300} labels={false} specs={[{ ring: GRN }, {}, { ring: VIO }, {}, {}]} />
    <Chip x={470} y={620} center start={wf(scene, 0, 'mean')} color={VIO} soft size={50}>mean 14</Chip>
    <Chip x={960} y={620} center start={wf(scene, 0, 'median')} color={VIO} soft size={50}>median 16</Chip>
    <Chip x={1450} y={620} center start={wf(scene, 1, 'only mode')} color={AMB} soft size={50}>only mode 19</Chip>
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={140} start={0} color={GRN} size={50}>Your turn!</Chip>
    <VQ x={60} y={270} w={1300} sz={46} />
    <div style={{ position: 'absolute', left: -250, top: 0 }}>
      <Cards y={590} s={0.7} labels={false} start={-10} specs={[{ ring: GRN }, {}, { ring: VIO }, {}, {}]} />
    </div>
    <Countdown scene={scene} seconds={5} x={1640} y={430} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const end = lineEnd(scene, 4);
  const l3 = at(scene, 3, 0);
  const t1 = sq(scene, 1, 'sixteen nineteens');
  const lv = wf(scene, 1, 'leaves sixteen', 1);
  const e0 = wf(scene, 2, 'eight and eight');
  const ck = sq(scene, 5, 'seven nine sixteen nineteen nineteen seventy');
  const specs = blank();
  specs[0] = { ring: GRN, seq: [[e0, '8'], [l3, '?'], [wf(scene, 4, 'seven'), '7', OK]], cross: [wf(scene, 2, 'tie'), l3] };
  specs[1] = { seq: [[wf(scene, 2, 'and eight', 1), '8'], [l3, '?'], [ck[1], '9']], cross: [wf(scene, 2, 'tie'), l3] };
  specs[2] = { ring: VIO, seq: [[wf(scene, 0, 'sixteen'), '16', VIO]] };
  specs[3] = { seq: [[wf(scene, 0, 'nineteen'), '19', AMB]] };
  specs[4] = { seq: [[wf(scene, 0, 'nineteen'), '19', AMB]] };
  return (
    <>
      <Cards y={250} specs={specs} />
      <Counter x={1520} y={240} start={wf(scene, 0, 'seventy')} tex={T`5 \times 14 = 70`} />
      <EqSplit x={960} y={560} end={e0} parts={[['16', t1[0]], ['+ 19 + 19', t1[1]], ['= 54', wf(scene, 1, 'fifty four')]]} />
      <EqSplit x={960} y={670} end={e0} color={VIO} parts={[['70 - 54', wf(scene, 1, 'that leaves')], ['= 16', lv]]} />
      <div style={{ position: 'absolute', left: cardX(0), top: 215, width: 2 * CW + CG, height: 8, borderRadius: 4, background: VIO, opacity: ease(f, lv, 10) * (1 - ease(f, e0 - 7, 7)) }} />
      <Label x={(cardX(0) + cardX(1) + CW) / 2} y={150} size={56} weight={900} color={VIO} start={lv} end={e0}>16 left</Label>
      <Chip x={960} y={620} center start={wf(scene, 2, 'tie')} end={l3} color={RED} soft size={50}>8 twice, 19 twice: a tie</Chip>
      <Label x={960} y={620} size={60} weight={900} color={VIO} start={wf(scene, 3, 'below eight')} end={wf(scene, 4, 'seven')}>smaller one &lt; 8</Label>
      <EqSplit x={960} y={620} color={OK} parts={[['7', ck[0]], ['+ 9', ck[1]], ['+ 16', ck[2]], ['+ 19', ck[3]], ['+ 19', ck[4]], ['= 70', ck[5]]]} />
      {f >= end && <Confetti x={1700} y={600} start={end} seed={5} />}
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2);
  return (
    <>
      <Label x={960} y={300} start={wf(scene, 0, 'mean')} end={L2} size={72} weight={900} color={VIO}>
        mean<span style={{ opacity: ease(f, wf(scene, 0, 'total'), 8) }}> → total</span><span style={{ opacity: ease(f, wf(scene, 0, 'place'), 8) }}> → forced spots</span>
      </Label>
      <Label x={960} y={300} start={L2 + 6} end={L3 + 400} size={72} weight={900} color={GRN}>split the rest evenly</Label>
      <Label x={960} y={430} start={wf(scene, 1, 'ties')} end={L3 + 400} size={72} weight={900} color={RED}>no ties!</Label>
      <Cards y={590} labels={false} specs={[{ ring: GRN, seq: [[0, '4', OK]] }, { seq: [[0, '6']] }, { ring: VIO, seq: [[0, '12', VIO]] }, { seq: [[0, '14', AMB]] }, { seq: [[0, '14', AMB]] }]} />
      <SignOff start={wf(scene, 2, 'catch you soon')} text="Catch you soon!" />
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

// YouTube thumbnail (`<slug>-thumb`): five cards ?, ?, 12, ?, ? and an up arrow under the first. No 14s, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Lift the', <span key="u" style={{ color: RED }}>First One</span>]}>
    <div style={{ position: 'relative', width: 640, height: 400 }}>
      <div style={{ position: 'absolute', left: -640, top: 0 }}>
        <Cards y={60} s={0.58} labels={false} start={-10} specs={[{ ring: GRN }, {}, { ring: VIO, seq: [[-60, '12', VIO]] }, {}, {}]} />
      </div>
      <div style={{ position: 'absolute', left: 0, top: 205, width: 110, textAlign: 'center', fontSize: 150, fontWeight: 900, lineHeight: 1, color: GRN }}>↑</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
