import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-five-numbers-lift-lowest';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;

const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 12;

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
type CardSpec = { seq?: Seq; ring?: string; cross?: [number, number]; ringAt?: number };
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
        const ring = sp.ring && f >= (sp.ringAt ?? 0) ? sp.ring : '#d6dbe8';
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
const CHOICES = ['1', '2', '3', '4', '7'];
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number; start?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, start, 8) }}>
      Five whole numbers have {mk(m1, 'a mean of 6 and a median of 7')}. {mk(m2, 'The only mode is 8.')} {mk(m3, 'What is the largest possible value of the smallest number?')}
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20, ...fadeUp(f, start, 8) }}>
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
      Five whole numbers have a mean of 12 and a median of 14. The only mode is 17. What is the largest possible value of the smallest number?
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const s = at(scene, 0, 0.3);
  return (
    <>
      <Cards y={300} labels={false} specs={[{ ring: GRN }, {}, { ring: VIO }, {}, {}]} nudge={at(scene, 0, 0.55)} />
      <Chip x={470} y={620} center start={s} color={C.muted} soft size={50}>mean</Chip>
      <Chip x={960} y={620} center start={s + 10} color={C.muted} soft size={50}>median</Chip>
      <Chip x={1450} y={620} center start={s + 20} color={C.muted} soft size={50}>mode</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const pulses = [0.05, 0.25, 0.45, 0.65, 0.85].map((t) => L(4, t));
  return (
    <>
      <Cards y={120} s={0.55} labels={false} specs={[{ ring: GRN }, {}, { ring: VIO }, {}, {}]} />
      <QCard x={210} y={290} w={1500} sz={46} start={L(0, 0.6)} m1={L(1, 0.35)} m2={L(2, 0.35)} m3={L(3, 0.35)} />
      <ChoiceRow x={560} y={600} size={52} start={L(0, 0.8)} pulses={pulses} />
      <Chip x={470} y={730} center start={L(1, 0.4)} color={VIO} soft size={48}>mean 6</Chip>
      <Chip x={960} y={730} center start={L(1, 0.7)} color={VIO} soft size={48}>median 7</Chip>
      <Chip x={1450} y={730} center start={L(2, 0.5)} color={AMB} soft size={48}>only mode 8</Chip>
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const specs = blank();
  specs[0].ring = GRN;
  specs[2] = { ring: VIO, seq: [[L(0, 0.55), '7', VIO]] };
  return (
    <>
      <Cards y={250} specs={specs} />
      <Label x={centre(2)} y={600} size={46} color={VIO} start={L(0, 0.6)}>median</Label>
      <Arrow x={centre(0)} y={560} start={L(1, 0.3)} />
      <Chip x={centre(0) + 90} y={600} start={L(1, 0.5)} color={GRN} size={50}>lift the smallest</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={200} w={1300} sz={44} />
    <ChoiceRow x={60} y={560} size={52} />
    <Countdown scene={scene} seconds={5} x={1640} y={430} tick={TICK} />
  </>
);

// ---------- solution 1: forced spots ----------
const Forced: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const land = L(2, 0.55);
  const specs = blank();
  specs[0].ring = GRN;
  specs[2] = { ring: VIO, seq: [[0, '7', VIO]] };
  specs[3] = { seq: [[land, '8', AMB]] };
  specs[4] = { seq: [[land, '8', AMB]] };
  return (
    <>
      <Cards y={250} specs={specs} />
      <Counter x={1520} y={240} start={L(0, 0.5)} tex={T`5 \times 6 = 30`} />
      <Token x0={860} y0={640} x1={centre(3)} y1={345} start={L(1, 0.4)} land={land} text="8" color={AMB} />
      <Token x0={1060} y0={640} x1={centre(4)} y1={345} start={L(1, 0.4)} land={land} text="8" color={AMB} />
      <Label x={960} y={740} size={50} color={AMB} start={L(1, 0.55)} end={L(2, 0.3)}>8 is the mode: at least twice</Label>
      <Eq x={960} y={560} start={L(3, 0.35)} tex={T`7 + 8 + 8 = 23`} />
      <Eq x={960} y={670} start={L(3, 0.6)} tex={T`30 - 23 = 7`} color={VIO} />
      <div style={{ position: 'absolute', left: cardX(0), top: 215, width: 2 * CW + CG, height: 8, borderRadius: 4, background: VIO, opacity: ease(useCurrentFrame(), L(3, 0.65), 10) }} />
      <Label x={(cardX(0) + cardX(1) + CW) / 2} y={150} size={56} weight={900} color={VIO} start={L(3, 0.65)}>7 left</Label>
    </>
  );
};

// ---------- solution 1: split the 7 ----------
const Split: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const end = lineEnd(scene, 3);
  const specs = blank();
  specs[0] = { ring: GRN, seq: [[L(1, 0.3), '4', AMB], [L(2, 0.0), '?'], [L(3, 0.12), '3', OK]] };
  specs[1] = { ring: GRN, seq: [[L(1, 0.5), '≥4', AMB], [L(2, 0.0), '?'], [L(4, 0.25), '4']], ringAt: INF };
  specs[2] = { ring: VIO, seq: [[0, '7', VIO]] };
  specs[3] = { seq: [[0, '8', AMB]] };
  specs[4] = { seq: [[0, '8', AMB]] };
  const sev = (i: number) => 712 + i * 62 + 22;
  return (
    <>
      <Cards y={290} specs={specs} />
      {[0, 1, 2, 3, 4, 5, 6].map((i) => <Dot key={i} x={cardX(0) + 30 + i * 62} y={240} start={L(0, 0.4 + 0.04 * i)} end={L(3)} />)}
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <Dot key={'n' + i} x={sev(i) - 22 + 2} y={590} start={L(1, 0.6 + 0.03 * i)} end={L(2, 0.2)} color={i === 7 ? RED : VIO} hollow={i === 7} />)}
      <Chip x={960} y={632} center start={L(1, 0.8)} end={L(2, 0.2)} color={RED} soft size={50}>needs 8, only 7: one short</Chip>
      <Label x={960} y={580} size={60} weight={900} color={VIO} start={L(2, 0.35)} end={L(3)}>smaller one &lt; 4</Label>
      <Eq x={960} y={590} start={L(4, 0.55)} end={L(5, 0.1)} tex={T`3 + 4 + 7 + 8 + 8 = 30`} />
      <ChoiceRow x={560} y={752} size={48} start={L(0, 0.9)} greenAt={L(3, 0.5)} />
      <Chip x={500} y={150} center start={L(5, 0.1)} color={OK} soft size={46}>mean 6 ✓</Chip>
      <Chip x={960} y={150} center start={L(5, 0.35)} color={OK} soft size={46}>median 7 ✓</Chip>
      <Chip x={1420} y={150} center start={L(5, 0.6)} color={OK} soft size={46}>only mode 8 ✓</Chip>
      <Label x={(cardX(3) + cardX(4) + CW) / 2} y={590} size={50} weight={900} color={AMB} start={L(5, 0.2)}>8 twice</Label>
      {f >= end && <Confetti x={1700} y={600} start={end} seed={4} />}
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: test from the top ----------
const Sol2: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const specs = blank();
  specs[0] = { ring: GRN, seq: [[L(1, 0.3), '7'], [L(2, 0.3), '4'], [L(4, 0.2), '3', OK]] };
  specs[1] = { seq: [[L(1, 0.45), '7'], [L(2, 0.5), '4', RED], [L(2, 0.9), '5'], [L(4, 0.3), '4']], cross: [L(2, 0.62), L(2, 0.88)] };
  specs[2] = { ring: VIO, seq: [[0, '7', VIO]] };
  specs[3] = { seq: [[0, '8', AMB]] };
  specs[4] = { seq: [[0, '8', AMB]] };
  const ladder = [
    { n: '7', fail: L(1, 0.85), ok: INF, at: L(0, 0.5) },
    { n: '4', fail: L(3, 0.7), ok: INF, at: L(0, 0.6) },
    { n: '3', fail: INF, ok: L(4, 0.6), at: L(0, 0.7) },
  ];
  const f = useCurrentFrame();
  return (
    <>
      <Cards y={300} specs={specs} />
      {ladder.map((r, i) => {
        const bad = f >= r.fail, good = f >= r.ok;
        return <Chip key={i} x={60} y={250 + i * 110} start={r.at} color={good ? OK : bad ? RED : VIO} soft size={50}>try {r.n}{bad ? ' ✗' : good ? ' ✓' : ''}</Chip>;
      })}
      <Chip x={1560} y={330} start={L(3, 0.1)} color={GRN} soft size={44}>total: 30</Chip>
      <Label x={960} y={600} size={54} color={RED} start={L(1, 0.6)} end={L(2)}>three 7s beat two 8s</Label>
      <Chip x={960} y={600} center start={L(2, 0.55)} end={L(3)} color={RED} soft size={50}>a second 4 ties with 8, 8</Chip>
      <Eq x={960} y={600} start={L(3, 0.3)} end={L(4)} tex={T`4 + 5 + 7 + 8 + 8 = 32`} color={RED} />
      <Label x={960} y={700} size={50} color={RED} start={L(3, 0.7)} end={L(4)}>too much: the total is 30</Label>
      <Eq x={960} y={600} start={L(4, 0.55)} tex={T`3 + 4 + 7 + 8 + 8 = 30`} color={OK} />
      <Chip x={960} y={730} center start={L(5, 0.3)} color={VIO} soft size={50}>few choices, quick tests: test from the top</Chip>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const list = (vals: string[], s0: number): CardSpec[] => vals.map((v, i) => ({ seq: [[s0 + 4 * i, v, i === 2 ? VIO : i > 2 ? AMB : C.ink]] as Seq, ring: i === 2 ? VIO : undefined }));
  const row = (i: number, vals: string[], chip: string) => (
    <>
      <Cards y={280} start={L(i)} end={i === 3 ? INF : L(i + 1)} specs={list(vals, L(i, 0.35))} />
      <Chip x={415} y={150} start={L(i)} end={i === 3 ? INF : L(i + 1)} color={RED} soft size={56}>{chip}</Chip>
    </>
  );
  return (
    <>
      {row(0, ['1', '6', '7', '8', '8'], 'A  1')}
      <Chip x={960} y={640} center start={L(0, 0.75)} end={L(1)} color={AMB} soft size={50}>works, not the largest</Chip>
      {row(1, ['2', '5', '7', '8', '8'], 'B  2')}
      <Chip x={960} y={640} center start={L(1, 0.75)} end={L(2)} color={AMB} soft size={50}>works, not the largest</Chip>
      {row(2, ['3', '4', '7', '8', '8'], 'D  4')}
      <Arrow x={centre(1)} y={540} start={L(2, 0.35)} end={L(3)} color={RED} />
      <Label x={centre(1)} y={680} size={50} color={RED} start={L(2, 0.5)} end={L(3)}>the 2nd number</Label>
      {row(3, ['3', '4', '7', '8', '8'], 'E  7')}
      <Arrow x={centre(2)} y={540} start={L(3, 0.2)} color={RED} to={{ x: centre(0), at: L(3, 0.65) }} />
      <Label x={centre(2)} y={680} size={50} color={VIO} start={L(3, 0.2)}>the median</Label>
      <Label x={centre(0) + 60} y={680} size={50} color={RED} start={L(3, 0.8)}>two spots back</Label>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Chip x={60} y={160} start={0} color={GRN} size={56}>Your turn!</Chip>
      <Cards y={300} labels={false} specs={[{ ring: GRN }, {}, { ring: VIO }, {}, {}]} />
      <Chip x={470} y={620} center start={L(0, 0.55)} color={VIO} soft size={50}>mean 12</Chip>
      <Chip x={960} y={620} center start={L(0, 0.75)} color={VIO} soft size={50}>median 14</Chip>
      <Chip x={1450} y={620} center start={L(1, 0.2)} color={AMB} soft size={50}>only mode 17</Chip>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={140} start={0} color={GRN} size={50}>Your turn!</Chip>
    <VQ x={60} y={270} w={1380} sz={46} />
    <Countdown scene={scene} seconds={5} x={1640} y={430} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const end = lineEnd(scene, 4);
  const specs = blank();
  specs[0] = { ring: GRN, seq: [[L(2, 0.3), '6', RED], [L(2, 0.9), '?'], [L(4, 0.1), '5', OK]] };
  specs[1] = { seq: [[L(2, 0.4), '6', RED], [L(2, 0.9), '?'], [L(5, 0.25), '7']] };
  specs[2] = { ring: VIO, seq: [[L(0, 0.55), '14', VIO]] };
  specs[3] = { seq: [[L(0, 0.75), '17', AMB]] };
  specs[4] = { seq: [[L(0, 0.85), '17', AMB]] };
  return (
    <>
      <Cards y={250} specs={specs} />
      <Counter x={1520} y={240} start={L(0, 0.3)} tex={T`5 \times 12 = 60`} />
      <Eq x={960} y={560} start={L(1, 0.35)} end={L(2)} tex={T`14 + 17 + 17 = 48`} />
      <Eq x={960} y={670} start={L(1, 0.65)} end={L(2)} tex={T`60 - 48 = 12`} color={VIO} />
      <div style={{ position: 'absolute', left: cardX(0), top: 215, width: 2 * CW + CG, height: 8, borderRadius: 4, background: VIO, opacity: ease(f, L(1, 0.7), 10) }} />
      <Label x={(cardX(0) + cardX(1) + CW) / 2} y={150} size={56} weight={900} color={VIO} start={L(1, 0.7)}>12 left</Label>
      <Chip x={960} y={620} center start={L(2, 0.5)} end={L(3)} color={RED} soft size={50}>6 twice, 17 twice: a tie</Chip>
      <Label x={960} y={620} size={60} weight={900} color={VIO} start={L(3, 0.4)} end={L(5)}>smaller one &lt; 6</Label>
      <Eq x={960} y={620} start={L(5, 0.5)} tex={T`5 + 7 + 14 + 17 + 17 = 60`} color={OK} />
      {f >= end && <Confetti x={1700} y={600} start={end} seed={5} />}
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  return (
    <>
      <Label x={960} y={300} start={at(scene, 0, 0.3)} end={L2} size={72} weight={900} color={VIO}>mean → total → forced spots</Label>
      <Label x={960} y={300} start={L2 + 6} end={L3 + 400} size={72} weight={900} color={GRN}>split the rest evenly</Label>
      <Label x={960} y={430} start={at(scene, 1, 0.6)} end={L3 + 400} size={72} weight={900} color={RED}>no ties!</Label>
      <SignOff start={at(scene, 2, 0.6)} text="Happy hunting!" />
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

// YouTube thumbnail (`<slug>-thumb`): five cards ?, ?, 7, ?, ? and an up arrow under the first. No 8s, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['How', <span key="u" style={{ color: RED }}>High?</span>]}>
    <div style={{ position: 'relative', width: 640, height: 400 }}>
      <div style={{ position: 'absolute', left: -640, top: 0 }}>
        <Cards y={60} s={0.58} labels={false} start={-10} specs={[{ ring: GRN }, {}, { ring: VIO, seq: [[-10, '7', VIO]] }, {}, {}]} />
      </div>
      <div style={{ position: 'absolute', left: 0, top: 205, width: 110, textAlign: 'center', fontSize: 150, fontWeight: 900, lineHeight: 1, color: GRN }}>↑</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
