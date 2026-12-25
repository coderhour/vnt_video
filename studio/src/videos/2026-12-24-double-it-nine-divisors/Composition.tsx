import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-double-it-nine-divisors';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = '#0cc281'; // q: the single prime
const VIO = '#7b61ff'; // p: the squared prime
const OK = C.green;
const RED = '#ef4343';
const AMB = C.amber;
const GBL = '#5b7a99'; // prime 7
// ---------- building blocks ----------
const Ov: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} viewBox="0 0 1920 1080">{children}</svg>
);
const fade = (f: number, start: number, end: number) => ease(f, start, 8) * (1 - ease(f, end - 7, 7));

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 12)) * 14}px)`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: fade(f, start, end) }}>{children}</div>
  );
};

const Eq: React.FC<{ x: number; y: number; tex: string; start: number; end?: number; size?: number; color?: string; center?: boolean }> = ({ x, y, tex, start, end = INF, size = 56, color = C.ink, center = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 12)) * 16}px)`, opacity: fade(f, start, end) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Pill: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; soft?: boolean; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, color, size = 46, soft = false, center = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: fade(f, start, end), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Badge: React.FC<{ x: number; y: number; value: string; start: number; r?: number }> = ({ x, y, value, start, r = 120 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: r * 0.9, fontWeight: 900, transform: `scale(${pop(f, start)})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>{value}</div>
  );
};

/** Round tick / cross icon. */
const Ic: React.FC<{ x: number; y: number; start: number; end?: number; bad?: boolean; r?: number }> = ({ x, y, start, end = INF, bad = false, r = 32 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <svg width={2 * r} height={2 * r} viewBox="0 0 46 46" style={{ position: 'absolute', left: x - r, top: y - r, transform: `scale(${pop(f, start)})` }}>
      <circle cx={23} cy={23} r={23} fill={bad ? RED : OK} />
      <path d={bad ? 'M14 14 L32 32 M32 14 L14 32' : 'M12 24 L20 32 L35 15'} stroke="#fff" strokeWidth={5.5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

/** A white card holding one Tex (and optional note line). */
const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string; tex?: string; size?: number; note?: React.ReactNode; noteColor?: string; dim?: number; glow?: number; children?: React.ReactNode }> = ({
  x, y, w, h, start, end = INF, color = C.ink, tex, size = 50, note, noteColor = C.muted, dim = INF, glow = INF, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const d = ease(f, dim, 10);
  const g = ease(f, glow, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', transform: `scale(${pop(f, start)})`, opacity: fade(f, start, end) * (1 - 0.65 * d), background: d > 0.5 ? '#eceef4' : '#fff', border: `${5 + 3 * g}px solid ${color}`, borderRadius: 26, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap', boxShadow: g > 0 ? `0 0 ${30 * g}px ${color}` : '0 4px 14px rgba(30,40,80,0.10)' }}>
      {tex && <Tex tex={tex} size={size} />}
      {note && <div style={{ fontSize: 48, fontWeight: 800, color: noteColor, marginTop: 4 }}>{note}</div>}
      {children}
    </div>
  );
};

// ---------- divisor row ----------
type Cell = { t: string; st: number };
const DivRow: React.FC<{ x: number; y: number; cells: Cell[]; w?: number; gap?: number; h?: number; out?: number[]; outAt?: number; outColor?: string; outColors?: string[]; labelsAt?: number; size?: number; labels?: boolean; end?: number; dim?: number }> = ({
  x, y, cells, w = 170, gap = 12, h = 100, out = [], outAt = INF, outColor = AMB, outColors, labelsAt = -99, size = 52, labels = true, end = INF, dim = INF,
}) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const d = 1 - 0.7 * ease(f, dim, 10);
  return (
    <div style={{ opacity: ease(f, labelsAt, 8) * d }}>
      {cells.map((c, i) => {
        const on = out.includes(i) && f >= outAt;
        const col = outColors ? outColors[out.indexOf(i)] : outColor;
        const left = x + i * (w + gap);
        return (
          <div key={i}>
            {labels && f >= labelsAt && (
              <div style={{ position: 'absolute', left, top: y - 46, width: w, textAlign: 'center', opacity: ease(f, labelsAt + i * 3, 8) }}>
                <Tex tex={`d_${i + 1}`} size={34} color={C.muted} />
              </div>
            )}
            {f >= c.st && (
              <div style={{ position: 'absolute', left, top: y, width: w, height: h, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', background: on ? `${col}22` : '#fff', border: `${on ? 8 : 4}px solid ${on ? col : '#c9cedb'}`, borderRadius: 20, boxShadow: on ? `0 0 22px ${col}77` : '0 3px 10px rgba(30,40,80,0.08)', transform: `scale(${pop(f, c.st)})`, whiteSpace: 'nowrap' }}>
                <Tex tex={c.t} size={size} />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};
const rowCells = (ts: string[], from: number, step = 6): Cell[] => ts.map((t, i) => ({ t, st: from + i * step }));
const Q6 = rowCells(['?', '?', '?', '?', '?', '?'], -99, 0);

// ---------- prime tiles ----------
const TCOL: Record<string, string> = { '2': VIO, '3': GRN, '5': GRN, '7': GBL, p: '#9aa3b8' };
const Tile: React.FC<{ x: number; y: number; label: string; start: number; end?: number; size?: number; drop?: number }> = ({ x, y, label, start, end = INF, size = 100, drop = 0 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y - drop * (1 - ease(f, start, 14)), width: size, height: size, borderRadius: 22, background: TCOL[label], color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.62, fontWeight: 900, transform: `scale(${pop(f, start)})`, opacity: fade(f, start, end), boxShadow: '0 6px 16px rgba(30,40,80,0.18)' }}>{label}</div>
  );
};

/** A candidate card: prime tiles on top, the product under them. `extra` = the tile that doubling adds. */
const Cand: React.FC<{ x: number; y: number; start: number; tiles: string[]; t1: string; t2?: string; swapAt?: number; extra?: string; extraAt?: number; color?: string; w?: number }> = ({
  x, y, start, tiles, t1, t2, swapAt = INF, extra, extraAt = INF, color = C.ink, w = 760,
}) => {
  const n = tiles.length + (extra ? 1 : 0);
  const x0 = x + w / 2 - (n * 116) / 2 + 8;
  return (
    <>
      <Card x={x} y={y} w={w} h={300} start={start} color={color} />
      {tiles.map((l, i) => <Tile key={i} x={x + w / 2 - ((tiles.length + (extra && extraAt < INF ? 1 : 0)) * 116) / 2 + 8 + i * 116} y={y + 30} label={l} start={start + 4 + i * 4} />)}
      {extra && <Tile x={x0 + tiles.length * 116} y={y + 30} label={extra} start={extraAt} drop={160} />}
      <Eq x={x + w / 2} y={y + 175} center tex={t1} start={start + 12} end={swapAt} size={64} />
      {t2 && <Eq x={x + w / 2} y={y + 175} center tex={t2} start={swapAt} size={64} />}
    </>
  );
};

// ---------- the question ----------
const CHOICES = ['12', '18', '24', '36', '72'];
const ChoiceRow: React.FC<{ x: number; y: number; starts: number[]; litAt?: number; lit?: number; size?: number }> = ({ x, y, starts, litAt = INF, lit = 1, size = 52 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22 }}>
      {CHOICES.map((v, i) => {
        const on = i === lit && f >= litAt;
        return (
          <div key={i} style={{ ...fadeUp(f, starts[i], 10), background: on ? OK : C.card, color: on ? '#fff' : C.ink, borderRadius: 18, padding: '12px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', whiteSpace: 'nowrap' }}>
            <span style={{ color: on ? '#fff' : C.muted, fontSize: size * 0.73, marginRight: 12 }}>{'ABCDE'[i]}</span>{v}
          </div>
        );
      })}
    </div>
  );
};

const QCard: React.FC<{ narrow?: boolean; s: number[]; mk1?: number; mk2?: number; mk3?: number }> = ({ narrow = false, s, mk1 = INF, mk2 = INF, mk3 = INF }) => {
  const f = useCurrentFrame();
  const w = narrow ? 1290 : 1720;
  const x = narrow ? 60 : 100;
  const tx = { position: 'absolute' as const, left: x + 50, width: w - 100, fontSize: 48, fontWeight: 700 };
  return (
    <>
      <div style={{ position: 'absolute', left: x, top: 120, width: w, height: 470, boxSizing: 'border-box', background: C.card, borderRadius: 28, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, Math.min(...s) - 4, 10) }} />
      <div style={{ ...tx, top: 150, ...fadeUp(f, s[0], 10) }}>
        A positive integer <i>n</i> is a <Mark on={mk1}>multiple of 6</Mark>
      </div>
      <div style={{ ...tx, top: 235, ...fadeUp(f, s[1], 10) }}>
        and has exactly <Mark on={mk2}>6 positive divisors</Mark>.
      </div>
      <div style={{ ...tx, top: 320, ...fadeUp(f, s[2], 10) }}>
        The number <Mark on={mk3}>2<i>n</i> has exactly 9</Mark> positive divisors.
      </div>
      <div style={{ ...tx, top: 440, ...fadeUp(f, s[3], 10) }}>What is <i>n</i>?</div>
    </>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Card x={180} y={200} w={720} h={360} start={-99} color={VIO} tex="n" size={150} note="6 divisors" noteColor={VIO} />
      <Card x={1020} y={200} w={720} h={360} start={S(0, 0.55)} color={GRN} tex="2n" size={150} note="9 divisors" noteColor={GRN} />
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <QCard s={[S(0, 0), S(0, 0.1), S(0, 0.2), S(0, 0.3)]} mk1={S(1, 0.45)} mk2={S(2, 0.2)} mk3={S(2, 0.6)} />
      <ChoiceRow x={100} y={640} starts={CHOICES.map((_, i) => S(3, 0.35 + i * 0.1))} size={56} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  const items: [string, string][] = [['multiple of 6', ''], ['n: 6 divisors', ''], ['2n: 9 divisors', '']];
  return (
    <>
      <Eq x={120} y={150} tex="6" start={S(0, 0.05)} size={96} />
      <DivRow x={330} y={150} cells={rowCells(['1', '2', '3', '6'], S(0, 0.3), 8)} w={190} labels={false} h={110} size={60} />
      {items.map(([t], i) => (
        <Card key={i} x={90 + 600 * i} y={420} w={540} h={170} start={S(1, 0.1 + i * 0.25)} color={C.muted}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 22 }}>
            <div style={{ width: 54, height: 54, border: `6px solid ${C.muted}`, borderRadius: 12, boxSizing: 'border-box' }} />
            <div style={{ fontSize: 48, fontWeight: 800 }}>{t}</div>
          </div>
        </Card>
      ))}
    </>
  );
};

const Pause1: SceneComponent = ({ scene }) => (
  <>
    <QCard narrow s={[-99, -99, -99, -99]} />
    <ChoiceRow x={60} y={640} starts={[-99, -99, -99, -99, -99]} size={48} />
    <Countdown scene={scene} seconds={5} x={1630} y={560} tick={TICK} />
  </>
);

const Rule: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const rows = ['no 2', 'one 2', 'both 2s'];
  const cols = ['no 7', 'one 7'];
  const vals = [['1', '7'], ['2', '14'], ['4', '28']];
  return (
    <>
      <Eq x={960} y={90} center tex={T`28=\textcolor{#7b61ff}{2^2}\times\textcolor{#5b7a99}{7}`} start={S(0, 0.45)} size={76} />
      {cols.map((c, i) => <Label key={c} x={1060 + 300 * i} y={195} center start={S(1, 0.3 + i * 0.1)} size={48} color={GBL}>{c}</Label>)}
      {rows.map((r, i) => <Label key={r} x={710} y={273 + 100 * i} start={S(1, 0.15 + i * 0.1)} size={48} color={VIO}><span style={{ display: 'inline-block', width: 200, textAlign: 'right' }}>{r}</span></Label>)}
      {vals.map((row, r) => row.map((v, c) => {
        const st = S(1, 0.4 + (r * 2 + c) * 0.08);
        if (f < st) return null;
        return (
          <div key={`${r}${c}`} style={{ position: 'absolute', left: 940 + 300 * c, top: 260 + 100 * r, width: 240, height: 84, boxSizing: 'border-box', background: '#fff', border: '4px solid #c9cedb', borderRadius: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, st)})` }}>
            <Tex tex={v} size={54} />
          </div>
        );
      }))}
      <Eq x={960} y={575} center tex={T`(2+1)\times(1+1)=3\times2=6`} start={S(2, 0.05)} size={68} />
      <Pill x={960} y={690} center start={S(2, 0.5)} color={VIO} size={52}>add 1 to each exponent, multiply</Pill>
    </>
  );
};

const List: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Label x={150} y={265} start={S(0, 0.05)} end={S(4, 0)} size={72}>n has</Label>
      <Tile x={400} y={250} label="2" start={S(0, 0.3)} end={S(4, 0)} />
      <Tile x={530} y={250} label="3" start={S(0, 0.55)} end={S(4, 0)} />
      <Tile x={660} y={250} label="p" start={S(1, 0.1)} end={S(2, 0)} />
      <Eq x={960} y={420} center tex={T`2\times2\times2=8`} start={S(1, 0.4)} end={S(2, 0)} size={72} />
      <Ic x={1420} y={455} start={S(1, 0.7)} end={S(2, 0)} bad />
      <Eq x={960} y={420} center tex={T`6=3\times2`} start={S(2, 0.3)} end={S(4, 0)} size={76} />
      <Pill x={960} y={560} center start={S(3, 0.2)} end={S(4, 0)} color={VIO} size={52}>one squared, one single</Pill>
      <Cand x={140} y={200} start={S(4, 0.1)} tiles={['2', '2', '3']} t1={T`2^2\times3`} />
      <Cand x={1020} y={200} start={S(4, 0.5)} tiles={['2', '3', '3']} t1={T`2\times3^2`} />
    </>
  );
};

const Test: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Cand x={140} y={130} start={-99} tiles={['2', '2', '3']} t1={T`2^2\times3`} t2={T`2^3\times3`} swapAt={S(1, 0.2)} extra="2" extraAt={S(0, 0.3)} />
      <Cand x={1020} y={130} start={-99} tiles={['2', '3', '3']} t1={T`2\times3^2`} t2={T`2^2\times3^2`} swapAt={S(2, 0.2)} extra="2" extraAt={S(0, 0.4)} />
      <Eq x={520} y={460} center tex={T`4\times2=8`} start={S(1, 0.5)} size={68} color={RED} />
      <Ic x={760} y={495} start={S(1, 0.8)} bad />
      <Eq x={1400} y={460} center tex={T`3\times3=9`} start={S(2, 0.5)} size={68} color={OK} />
      <Ic x={1640} y={495} start={S(2, 0.8)} />
      <Eq x={960} y={580} center tex={T`n=2\times3^2=2\times9=\,?`} start={S(3, 0.2)} end={S(4, 0)} size={66} />
      <Eq x={960} y={580} center tex={T`n=2\times3^2=2\times9=18`} start={S(4, 0.05)} size={66} />
      <ChoiceRow x={100} y={710} starts={CHOICES.map(() => -99)} litAt={S(4, 0.6)} lit={1} size={56} />
      <Badge x={1740} y={660} value="18" start={S(4, 0.6)} r={95} />
      <Chime start={S(4, 0.62)} />
    </>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  const six = ['1', '2', '3', '6', '9', '18'];
  return (
    <>
      <Card x={640} y={110} w={640} h={110} start={S(0, 0.2)} end={S(5, 0)} color={GRN}>
        <div style={{ fontSize: 56, fontWeight: 900 }}>2n: 9 divisors</div>
      </Card>
      <Tile x={800} y={260} label="2" start={S(1, 0.2)} end={S(4, 0)} />
      <Tile x={1020} y={260} label="3" start={S(1, 0.35)} end={S(4, 0)} />
      <Tile x={680} y={260} label="2" start={S(2, 0.5)} end={S(4, 0)} />
      <Tile x={1140} y={260} label="3" start={S(2, 0.65)} end={S(4, 0)} />
      <Eq x={960} y={400} center tex={T`9=\,?\times\,?`} start={S(1, 0.5)} end={S(2, 0)} size={68} />
      <Eq x={960} y={400} center tex={T`9=3\times3`} start={S(2, 0.1)} end={S(4, 0)} size={68} />
      <Pill x={1330} y={288} start={S(2, 0.8)} end={S(4, 0)} color={VIO} size={48}>both squared</Pill>
      <Eq x={960} y={510} center tex={T`2^2\times3^2=36`} start={S(3, 0.1)} end={S(4, 0)} size={68} />
      <Eq x={960} y={610} center tex={T`36\div2=18`} start={S(3, 0.55)} end={S(4, 0)} size={68} />
      <DivRow x={324} y={330} h={110} size={56} w={190} labels={false} cells={rowCells(six, S(4, 0.1), 12)} end={S(5, 0)} />
      <Pill x={960} y={500} center start={S(4, 0.7)} end={S(5, 0)} color={GRN} size={56}>6 divisors</Pill>
      <Pill x={960} y={380} center start={S(5, 0.2)} color={VIO} size={56}>Bigger count splits one way? Start there!</Pill>
    </>
  );
};

const TRAPS: [number, string, string, string, boolean][] = [
  [0, 'A', T`12=2^2\times3`, '6 divisors', true],
  [1, '', T`2\times12=2^3\times3`, '8 divisors', false],
  [2, 'C', T`24=2\times12`, '8 divisors', false],
  [3, 'D', T`36=2n`, '9 divisors, but this is 2n', false],
  [4, 'E', T`72=2^3\times3^2`, '12 divisors', false],
];
const Traps: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      {TRAPS.map(([li, l, t, note, ok], i) => {
        const st = S(li, 0.3);
        const y = 120 + 105 * i;
        return (
          <div key={i}>
            <Card x={100} y={y} w={1720} h={92} start={st} color={ok ? OK : RED} />
            <Label x={135} y={y + 12} start={st + 4} size={52} color={RED} weight={900}>{l}</Label>
            <Eq x={230} y={y + 10} tex={t} start={st + 6} size={54} />
            <Label x={1030} y={y + 16} start={st + 10} size={48} color={ok ? OK : RED}>{note}</Label>
            <Ic x={1770} y={y + 46} start={st + 14} bad={!ok} r={26} />
          </div>
        );
      })}
      <DivRow x={150} y={700} h={90} w={190} gap={12} size={48} labels={false} cells={rowCells(['1', '2', '3', '4', '6', '8', '12', '24'], S(1, 0.4), 5)} end={S(2, 0)} />
    </>
  );
};

const VCard: React.FC<{ narrow?: boolean; s: number[] }> = ({ narrow = false, s }) => {
  const f = useCurrentFrame();
  const x = narrow ? 60 : 160;
  const w = narrow ? 1290 : 1600;
  return (
    <>
      <div style={{ position: 'absolute', left: x, top: 250, width: w, height: 400, boxSizing: 'border-box', background: C.card, borderRadius: 28, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, s[0] - 4, 10) }} />
      <div style={{ position: 'absolute', left: x + 60, top: 280, fontSize: 54, fontWeight: 800, ...fadeUp(f, s[0], 10) }}><i>n</i>: a multiple of 10, 6 divisors</div>
      <div style={{ position: 'absolute', left: x + 60, top: 395, fontSize: 54, fontWeight: 800, ...fadeUp(f, s[1], 10) }}>5<i>n</i>: 9 divisors</div>
      <div style={{ position: 'absolute', left: x + 60, top: 510, fontSize: 80, fontWeight: 900, color: GRN, ...fadeUp(f, s[2], 10) }}><i>n</i> = ?</div>
    </>
  );
};
const VarQ: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Pill x={960} y={130} center start={S(0, 0.05)} color={VIO} size={72}>Your turn!</Pill>
      <VCard s={[S(0, 0.2), S(1, 0.0), S(1, 0.5)]} />
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VCard narrow s={[-99, -99, -99]} />
    <Countdown scene={scene} seconds={5} x={1630} y={560} tick={TICK} />
  </>
);

const VarSol: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Tile x={800} y={130} label="2" start={S(0, 0.2)} />
      <Tile x={960} y={130} label="5" start={S(0, 0.45)} />
      <Card x={140} y={270} w={760} h={130} start={S(1, 0.15)} end={S(2, 0.4)} tex={T`2\times5^2`} size={62} />
      <Card x={140} y={270} w={760} h={130} start={S(2, 0.4)} color={RED} tex={T`2\times5^3`} size={62} />
      <Card x={1020} y={270} w={760} h={130} start={S(1, 0.45)} end={S(3, 0.4)} tex={T`2^2\times5`} size={62} />
      <Card x={1020} y={270} w={760} h={130} start={S(3, 0.4)} color={OK} tex={T`2^2\times5^2`} size={62} />
      <Eq x={520} y={440} center tex={T`2\times4=8`} start={S(2, 0.6)} size={66} color={RED} />
      <Ic x={760} y={475} start={S(2, 0.85)} bad />
      <Eq x={1400} y={440} center tex={T`3\times3=9`} start={S(3, 0.65)} size={66} color={OK} />
      <Ic x={1640} y={475} start={S(3, 0.9)} />
      <Eq x={960} y={580} center tex={T`n=2^2\times5=\,?`} start={S(4, 0.2)} end={S(5, 0)} size={70} />
      <Eq x={960} y={580} center tex={T`n=2^2\times5=20`} start={S(5, 0.15)} size={70} />
      <Badge x={1600} y={640} value="20" start={S(5, 0.6)} r={100} />
      <Chime start={S(5, 0.62)} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Card x={160} y={170} w={720} h={150} start={S(0, 0.15)} color={VIO}><div style={{ fontSize: 52, fontWeight: 900 }}>list the candidates</div></Card>
      <Ov><path d="M900 245 H1000 M985 225 L1010 245 L985 265" stroke={C.ink} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={0.9} /></Ov>
      <Card x={1040} y={170} w={720} h={150} start={S(0, 0.5)} color={GRN}><div style={{ fontSize: 52, fontWeight: 900 }}>test each one</div></Card>
      <Pill x={960} y={430} center start={S(1, 0.1)} color={VIO} size={52}>add 1 to each exponent, multiply</Pill>
      <Eq x={960} y={540} center tex={T`2^{a}\times3^{b}\;\to\;(a+1)(b+1)`} start={S(1, 0.4)} size={70} />
      <SignOff start={S(2, 0.1)} text="Happy number hunting!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-rule': Rule,
  'sol1-list': List,
  'sol1-test': Test,
  sol2: Sol2,
  traps: Traps,
  variant: VarQ,
  try2: Pause2,
  'variant-answer': VarSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): n with 6 divisors, doubled, 2n with 9 divisors. No tiles, candidates or answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Which Number', <span key="u"><span style={{ color: RED }}>Fits?</span></span>]}>
    <div style={{ width: 660, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
      <div style={{ width: 600, background: '#fff', border: `8px solid ${VIO}`, borderRadius: 30, padding: '10px 0', textAlign: 'center', boxShadow: '0 10px 30px rgba(30,40,80,0.12)' }}>
        <Tex tex="n" size={96} /><div style={{ fontSize: 56, fontWeight: 900, color: VIO }}>6 divisors</div>
      </div>
      <div style={{ fontSize: 80, fontWeight: 900, color: C.ink }}>×2</div>
      <div style={{ width: 600, background: '#fff', border: `8px solid ${GRN}`, borderRadius: 30, padding: '10px 0', textAlign: 'center', boxShadow: '0 10px 30px rgba(30,40,80,0.12)' }}>
        <Tex tex="2n" size={96} /><div style={{ fontSize: 56, fontWeight: 900, color: GRN }}>9 divisors</div>
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
