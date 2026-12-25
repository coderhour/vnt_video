import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-cover-one-four-means';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const BLU = C.blue;
const AMB = C.amber;
const RED = C.red;
const NEU = '#e8eaf1';
const endOf = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 14;

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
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

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Badge: React.FC<{ x: number; y: number; value: string; sub: string; start: number }> = ({ x, y, value, sub, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - 130, top: y - 130, width: 260, height: 260, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      <div style={{ fontSize: 130, fontWeight: 900, lineHeight: 1 }}>{value}</div>
      <div style={{ fontSize: 56, fontWeight: 900, lineHeight: 1.1 }}>{sub}</div>
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);


// ---------- the board: four equal "?" cards, a blue cover that hides one ----------
type Txt = [string, number, string?]; // text, from-frame, colour
type CardSpec = { txt?: Txt[]; glow?: [number, number]; dim?: [number, number] };
type Cov = [number, number, number]; // card, start, end
const CW = 220, CH = 260, CG = 40;
const boardW = (s: number) => (4 * CW + 3 * CG) * s;
const cardX = (cx: number, s: number, i: number) => cx - boardW(s) / 2 + i * (CW + CG) * s;
const Board: React.FC<{ cx: number; y: number; s?: number; cards?: CardSpec[]; covers?: Cov[]; arrow?: number; start?: number; end?: number }> = ({
  cx, y, s = 1, cards = [], covers = [], arrow = INF, start = -100, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const bw = Math.max(4, 6 * s);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      {[0, 1, 2, 3].map((i) => {
        const sp = cards[i] ?? {};
        let t = '?'; let col = VIO;
        for (const [tx, fr, c] of sp.txt ?? []) if (f >= fr) { t = tx; col = c ?? OK; }
        const glow = !!sp.glow && f >= sp.glow[0] && f < sp.glow[1];
        const dim = !!sp.dim && f >= sp.dim[0] && f < sp.dim[1];
        const flipped = t !== '?';
        return (
          <div key={i} style={{ position: 'absolute', left: cardX(cx, s, i), top: y, width: CW * s, height: CH * s, boxSizing: 'border-box', borderRadius: 26 * s, display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 130 * s, fontWeight: 900, color: col, background: flipped ? '#e6f9ee' : dim ? '#eceef3' : '#fff', opacity: dim ? 0.55 : 1,
            border: `${bw}px solid ${flipped ? OK : glow ? GRN : dim ? '#c9cedb' : '#cfd4e2'}`, boxShadow: glow ? `0 0 ${14 + 8 * Math.sin(f / 5)}px ${GRN}` : '0 4px 14px rgba(30,40,80,0.08)' }}>{t}</div>
        );
      })}
      {covers.map(([i, a, b], k) => {
        if (f < a || f >= b) return null;
        const p = ease(f, a, 9) * (1 - ease(f, b - 9, 9));
        return (
          <div key={k} style={{ position: 'absolute', left: cardX(cx, s, i) - 8 * s, top: y - 8 * s - (1 - p) * 70, width: CW * s + 16 * s, height: CH * s + 16 * s, borderRadius: 30 * s, background: `linear-gradient(160deg, ${BLU}, #2a63c4)`, opacity: p, boxShadow: '0 10px 24px rgba(40,80,170,0.35)' }}>
            <div style={{ position: 'absolute', left: '50%', top: '50%', width: 46 * s, height: 46 * s, marginLeft: -23 * s, marginTop: -23 * s, borderRadius: '50%', background: 'rgba(255,255,255,0.85)' }} />
          </div>
        );
      })}
      {f >= arrow && (
        <div style={{ position: 'absolute', left: cardX(cx, s, 0), top: y + CH * s + 22, width: boardW(s), display: 'flex', alignItems: 'center', gap: 16, fontSize: 48, fontWeight: 800, color: '#8a91a0', opacity: ease(f, arrow, 10) }}>
          <span>largest</span>
          <div style={{ flex: 1, height: 6, borderRadius: 3, background: '#b9c0d2', position: 'relative' }}>
            <div style={{ position: 'absolute', right: -4, top: -12, borderLeft: '22px solid #b9c0d2', borderTop: '15px solid transparent', borderBottom: '15px solid transparent' }} />
          </div>
          <span>smallest</span>
        </div>
      )}
    </div>
  );
};

/** A small coloured role card for the gap picture (L biggest, M and N middle, S smallest). */
const ROLE: Record<string, string> = { L: BLU, M: VIO, N: VIO, S: AMB };
const Mini: React.FC<{ x: number; y: number; r: string; start: number; glow?: [number, number]; dim?: [number, number]; text?: string }> = ({ x, y, r, start, glow, dim, text = '?' }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const g = !!glow && f >= glow[0] && f < glow[1];
  const d = !!dim && f >= dim[0] && f < dim[1];
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 120, height: 140, boxSizing: 'border-box', borderRadius: 22, border: `6px solid ${ROLE[r]}`, background: '#fff', color: ROLE[r], fontSize: 72, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center',
      opacity: ease(f, start, 8) * (d ? 0.3 : 1), boxShadow: g ? `0 0 ${16 + 8 * Math.sin(f / 5)}px ${ROLE[r]}` : '0 4px 14px rgba(30,40,80,0.08)' }}>{text}</div>
  );
};

// ---------- question card and the choices ----------
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m2?: number; m3?: number }> = ({ x = 60, y = 140, w, sz, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  const mk = (on: number, c: React.ReactNode) => (on >= INF ? <span>{c}</span> : <Mark on={on}><span style={{ fontWeight: 700 }}>{c}</span></Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      Four numbers are written on a board. For each number, {mk(m2, 'Kim covers it and finds the mean of the other three')}. Her four means are <Tex tex="12, 14, 15" size={sz} /> and <Tex tex="19" size={sz} />. What is {mk(m3, 'the largest')} of the four numbers?
    </div>
  );
};
const CHOICES = ['15', '19', '21', '24', '36'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 3 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 30px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ opacity: 0.55, marginRight: 12 }}>{'ABCDE'[i]}</span>{c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};
const MeanTags: React.FC<{ x: number; y: number; vals: string[]; times: number[]; pitch?: number }> = ({ x, y, vals, times, pitch = 78 }) => (
  <>
    {vals.map((v, i) => <Chip key={i} x={x} y={y + i * pitch} start={times[i]} color={BLU} size={48}>{`mean ${v}`}</Chip>)}
  </>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const hop = [0, 1, 2, 3].map((i) => [i, at(scene, 0, 0.08 + i * 0.2), at(scene, 0, 0.28 + i * 0.2)] as Cov);
  return <Board cx={960} y={240} s={1} covers={hop} />;
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = [0, 1, 2, 3, 4].map((k) => at(scene, 4, 0.1 + k * 0.12));
  const s = 0.6, cx = 560, y = 420;
  const L3 = at(scene, 2);
  return (
    <>
      <QCard w={1800} sz={46} m2={at(scene, 2, 0.1)} m3={at(scene, 3, 0.62)} />
      <Board cx={cx} y={y} s={s} covers={[[0, L3, INF]]} />
      <Win from={at(scene, 2, 0.5)}>
        <div style={{ position: 'absolute', left: cardX(cx, s, 1), top: y + CH * s + 20, width: (3 * CW + 2 * CG) * s, height: 8, borderRadius: 4, background: BLU }} />
        <Label x={cardX(cx, s, 1) + (3 * CW + 2 * CG) * s / 2} y={y + CH * s + 34} size={52} color={BLU} start={0}>mean</Label>
      </Win>
      <MeanTags x={1300} y={400} vals={['12', '14', '15', '19']} times={[0, 1, 2, 3].map((k) => at(scene, 3, 0.45 + k * 0.1))} pitch={96} />
      <ChoiceRow x={100} y={735} size={52} pulses={pulses} start={at(scene, 1, 0)} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const g: [number, number] = [at(scene, 0, 0.35), INF];
  return (
    <>
      <QCard w={1800} sz={46} />
      <ChoiceRow x={100} y={400} size={48} start={0} />
      <Board cx={600} y={580} s={0.6} covers={[[0, 0, INF]]} cards={[{ dim: [at(scene, 0, 0.1), INF] }, { glow: g }, { glow: g }, { glow: g }]} />
      <Chip x={1400} y={610} center start={L2 + 10} color={VIO} size={64}>largest = ?</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={44} />
    <ChoiceRow x={60} y={520} size={48} />
    <Countdown scene={scene} seconds={5} x={1600} y={600} tick={TICK} />
  </>
);

// ---------- solution 1: means to sums ----------
const SUMS: [string, string][] = [['12', '36'], ['14', '42'], ['15', '45'], ['19', '57']];
const Sums: SceneComponent = ({ scene }) => {
  const rowAt = [at(scene, 1, 0.1), at(scene, 2, 0.12), at(scene, 2, 0.45), at(scene, 2, 0.78)];
  const L1 = at(scene, 0, 0.55);
  const covers = rowAt.map((a, r) => [r, a, r < 3 ? rowAt[r + 1] : at(scene, 3, 0)] as Cov);
  return (
    <>
      <Label x={350} y={185} center size={48} color="#8a91a0" start={L1}>mean</Label>
      <Label x={810} y={185} center size={48} color="#8a91a0" start={L1}>sum</Label>
      {SUMS.map(([m, sm], r) => (
        <div key={r}>
          <Chip x={350} y={250 + r * 100} center start={rowAt[r]} color={BLU} size={52}>{m}</Chip>
          <Label x={600} y={252 + r * 100} size={56} color={C.ink} start={rowAt[r] + 6}>× 3</Label>
          <Chip x={810} y={250 + r * 100} center start={rowAt[r] + 14} color={OK} soft size={48}>{sm}</Chip>
        </div>
      ))}
      <EqSplit x={100} y={660} size={64} parts={[['36', at(scene, 3, 0.2)], ['{}+ 42', at(scene, 3, 0.36)], ['{}+ 45', at(scene, 3, 0.5)], ['{}+ 57', at(scene, 3, 0.62)], ['= 180', at(scene, 3, 0.86)]]} lastColor={GRN} />
      <Board cx={1450} y={330} s={0.5} covers={covers} />
    </>
  );
};

// ---------- solution 1: how often each number is counted ----------
const Total: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const s = 0.45, cx = 560, pitch = (CW + CG) * s;
  return (
    <>
      <Board cx={cx} y={190} s={s} />
      {[0, 1, 2, 3].map((r) => [0, 1, 2, 3].map((c) => {
        const a = at(scene, 0, 0.05 + r * 0.2);
        return (
          <div key={`${r}${c}`}>
            <Cell x={cx - 1.5 * pitch + c * pitch} y={330 + r * 100} start={a} covered={r === c} />
          </div>
        );
      }))}
      <Win from={0} to={L2}>
        <Chip x={1000} y={380} start={at(scene, 0, 0.45)} color="#9aa3b8" size={56}>covered: 1 time</Chip>
        <Chip x={1000} y={490} start={at(scene, 0, 0.75)} color={OK} size={56}>showing: 3 times</Chip>
      </Win>
      <Chip x={1000} y={340} start={at(scene, 1, 0.05)} color={GRN} soft size={56}>180 = 3 whole boards</Chip>
      <EqSplit x={1000} y={470} size={72} parts={[['180 \\div 3', at(scene, 1, 0.45)], ['= 60', at(scene, 1, 0.85)]]} lastColor={GRN} />
    </>
  );
};
const Cell: React.FC<{ x: number; y: number; start: number; covered: boolean }> = ({ x, y, start, covered }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - 50, top: y, width: 100, height: 84, boxSizing: 'border-box', borderRadius: 16, background: covered ? '#dfe3ec' : '#e6f9ee', border: `4px solid ${covered ? '#b9c0d2' : OK}`, color: OK, fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, start, 6) }}>
      {covered ? <span style={{ width: 30, height: 30, borderRadius: '50%', background: BLU }} /> : '✓'}
    </div>
  );
};

// ---------- solution 1: find the numbers ----------
const Find: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 2);
  const f1 = at(scene, 3, 0.66), f2 = at(scene, 3, 0.8), f3 = at(scene, 3, 0.93);
  return (
    <>
      <Board cx={440} y={190} s={0.7} arrow={at(scene, 0, 0.1)} covers={[[0, at(scene, 0, 0.3), L3 + 12]]}
        cards={[{ txt: [['24', L3 + 14]] }, { txt: [['18', f1]] }, { txt: [['15', f2]] }, { txt: [['3', f3]] }]} />
      <Label x={440} y={470} size={56} color={C.ink} start={at(scene, 0, 0.55)} end={L3}>total − showing = covered</Label>
      <EqSplit x={1000} y={190} size={60} end={L3 + 10} parts={[['60 - 36 =', at(scene, 1, 0.5)], ['?', at(scene, 1, 0.8)]]} />
      <EqSplit x={1000} y={190} size={60} parts={[['60 - 36 =', L3 + 10], ['24', L3 + 10]]} lastColor={OK} />
      <EqSplit x={1000} y={270} size={60} parts={[['60 - 42 =', at(scene, 3, 0.3)], ['18', f1]]} lastColor={OK} />
      <EqSplit x={1000} y={350} size={60} parts={[['60 - 45 =', at(scene, 3, 0.4)], ['15', f2]]} lastColor={OK} />
      <EqSplit x={1000} y={430} size={60} parts={[['60 - 57 =', at(scene, 3, 0.5)], ['3', f3]]} lastColor={OK} />
      <EqSplit x={1000} y={540} size={60} parts={[['18 + 15 + 3 = 36', at(scene, 4, 0.18)]]} />
      <EqSplit x={1000} y={625} size={60} parts={[['36 \\div 3 = 12', at(scene, 4, 0.55)]]} />
      <Chip x={440} y={580} center start={at(scene, 4, 0.82)} color={OK} size={64}>it works ✓</Chip>
      <ChoiceRow x={60} y={730} size={48} greenAt={L3} />
      <Confetti x={1500} y={300} start={L3} seed={3} />
      <Chime start={endOf(scene, 2)} />
    </>
  );
};

// ---------- solution 2: compare the gaps ----------
const Sol2: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2), L6 = at(scene, 5), L7 = at(scene, 6), L8 = at(scene, 7);
  const f = useCurrentFrame();
  const sh: [number, number] = [at(scene, 2, 0.05), INF];
  const dm: [number, number] = [at(scene, 2, 0.05), INF];
  return (
    <>
      <Win from={0} to={L2}>
        <Board cx={960} y={260} s={0.8} arrow={at(scene, 0, 0.4)} />
      </Win>
      <Win from={L2} to={L6}>
        {/* row 1: cover the largest, rest add to 36 */}
        <Mini x={120} y={200} r="M" start={L2 + 6} glow={sh} />
        <Mini x={270} y={200} r="N" start={L2 + 8} glow={sh} />
        <Mini x={420} y={200} r="S" start={L2 + 10} dim={dm} />
        <Chip x={600} y={225} start={at(scene, 1, 0.45)} color={OK} soft size={56}>sum 36</Chip>
        {/* row 2: cover the smallest, rest add to 57 */}
        <Mini x={120} y={400} r="L" start={at(scene, 1, 0.6)} dim={dm} />
        <Mini x={270} y={400} r="M" start={at(scene, 1, 0.62)} glow={sh} />
        <Mini x={420} y={400} r="N" start={at(scene, 1, 0.64)} glow={sh} />
        <Chip x={600} y={425} start={at(scene, 1, 0.85)} color={OK} soft size={56}>sum 57</Chip>
        {/* the gaps */}
        <EqSplit x={960} y={215} size={60} parts={[['57 - 36 = 21', at(scene, 2, 0.5)]]} lastColor={GRN} />
        <Label x={960} y={290} center={false} size={48} color="#8a91a0" start={at(scene, 2, 0.8)}>gap = largest − smallest</Label>
        <EqSplit x={960} y={400} size={60} parts={[['42 - 36 = 6', at(scene, 3, 0.45)]]} />
        <Label x={960} y={475} center={false} size={48} color="#8a91a0" start={at(scene, 3, 0.7)}>2nd largest = largest − 6</Label>
        <EqSplit x={960} y={510} size={60} parts={[['45 - 36 = 9', at(scene, 4, 0.45)]]} />
        <Label x={960} y={585} center={false} size={48} color="#8a91a0" start={at(scene, 4, 0.65)}>3rd largest = largest − 9</Label>
      </Win>
      <Win from={L6} to={INF}>
        <div style={{ position: 'absolute', left: 100, top: 190, display: 'flex', gap: 24 }}>
          {['L', 'L − 6', 'L − 9', 'L − 21'].map((t, i) => (
            <div key={i} style={{ background: '#fff', border: `5px solid ${i === 0 ? BLU : VIO}`, borderRadius: 18, padding: '8px 28px', fontSize: 56, fontWeight: 900, color: i === 0 ? BLU : VIO, opacity: ease(f, L6 + 4 + i * 6, 8) }}>{t}</div>
          ))}
        </div>
        <Label x={960} y={205} center={false} size={48} color={BLU} start={L6 + 4}>L = largest</Label>
        <EqSplit x={100} y={340} size={60} parts={[['(L - 6) + (L - 9) + (L - 21) = 3L - 36', at(scene, 5, 0.55)]]} />
        <EqSplit x={100} y={450} size={60} parts={[['3L - 36 = 36', L7 + 12]]} />
        <EqSplit x={100} y={550} size={60} parts={[['3L = 72', at(scene, 6, 0.5)]]} />
        <EqSplit x={100} y={650} size={72} parts={[['L = 24', at(scene, 6, 0.8)]]} lastColor={OK} />
      </Win>
      <Chip x={1100} y={700} start={L8 + 30} color={GRN} soft size={56}>see how far apart</Chip>
      <Chime start={endOf(scene, 6)} />
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const ys = [190, 340, 490, 640];
  const row = (i: number, letter: string, val: string, body: React.ReactNode) => {
    const a = at(scene, i, 0);
    return (
      <>
        <Card x={60} y={ys[i]} w={1780} h={130} start={a} />
        <Chip x={100} y={ys[i] + 18} start={a + 6} color={RED} size={56}>{`${letter}  ${val}`}</Chip>
        {body}
      </>
    );
  };
  return (
    <>
      {row(0, 'E', '36', <EqSplit x={480} y={ys[0] + 32} size={60} parts={[['18 + 15 + 3 = 36', at(scene, 0, 0.35)]]} />)}
      {row(1, 'B', '19', <Label x={480} y={ys[1] + 40} center={false} size={52} color={RED} start={at(scene, 1, 0.4)}>19 is a mean: 3 is covered</Label>)}
      {row(2, 'A', '15', <Label x={480} y={ys[2] + 40} center={false} size={52} color={RED} start={at(scene, 2, 0.4)}>15 is on the board, 24 is larger</Label>)}
      {row(3, 'C', '21', <><EqSplit x={480} y={ys[3] + 32} size={60} parts={[['24 - 3 = 21', at(scene, 3, 0.45)]]} /><Label x={1000} y={ys[3] + 40} center={false} size={52} color={RED} start={at(scene, 3, 0.7)}>a gap</Label></>)}
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={175} start={0} color={GRN} size={56}>Your turn!</Chip>
    <Board cx={520} y={330} s={0.8} start={4} covers={[0, 1, 2, 3].map((i) => [i, at(scene, 0, 0.1 + i * 0.2), at(scene, 0, 0.3 + i * 0.2)] as Cov)} />
    <MeanTags x={1000} y={300} vals={['9', '11', '14', '16']} times={[0, 1, 2, 3].map((k) => at(scene, 1, 0.28 + k * 0.12))} pitch={90} />
    <Chip x={520} y={640} center start={at(scene, 1, 0.8)} color={VIO} size={64}>smallest = ?</Chip>
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={175} start={0} color={GRN} size={56}>Your turn!</Chip>
    <Board cx={520} y={330} s={0.8} />
    <MeanTags x={1000} y={300} vals={['9', '11', '14', '16']} times={[0, 0, 0, 0]} pitch={90} />
    <Chip x={520} y={640} center start={0} color={VIO} size={64}>smallest = ?</Chip>
    <Countdown scene={scene} seconds={5} x={1600} y={620} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L4 = at(scene, 3);
  return (
    <>
      <Label x={900} y={178} center={false} size={48} color={BLU} start={0}>means 9, 11, 14, 16 × 3</Label>
      <EqSplit x={100} y={170} size={64} parts={[['27', at(scene, 0, 0.2)], ['{}+ 33', at(scene, 0, 0.36)], ['{}+ 42', at(scene, 0, 0.5)], ['{}+ 48', at(scene, 0, 0.62)], ['= 150', at(scene, 0, 0.9)]]} />
      <EqSplit x={100} y={280} size={64} parts={[['150 \\div 3 = 50', at(scene, 1, 0.5)]]} />
      <EqSplit x={100} y={390} size={64} end={L4} parts={[['50 - 48 =', at(scene, 2, 0.55)], ['?', at(scene, 2, 0.85)]]} />
      <EqSplit x={100} y={390} size={64} parts={[['50 - 48 =', L4], ['2', L4 + 8]]} lastColor={OK} />
      <Board cx={600} y={520} s={0.55} arrow={at(scene, 2, 0.1)} covers={[[3, at(scene, 2, 0.2), L4]]}
        cards={[{ txt: [['23', at(scene, 4, 0.8)]] }, { txt: [['17', at(scene, 4, 0.62)]] }, { txt: [['8', at(scene, 4, 0.42)]] }, { txt: [['2', L4 + 8]] }]} />
      <Confetti x={1560} y={470} start={L4} seed={9} />
      <Badge x={1560} y={470} value="2" sub="✓" start={L4} />
      <Chime start={endOf(scene, 3)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  return (
    <>
      <Chip x={635} y={280} center start={at(scene, 0, 0.25)} end={L3 + 400} color={BLU} size={64}>means</Chip>
      <Chip x={972} y={280} center start={at(scene, 0, 0.5)} end={L3 + 400} color={VIO} size={64}>→ sums</Chip>
      <Chip x={1297} y={280} center start={at(scene, 0, 0.78)} end={L3 + 400} color={GRN} size={64}>→ ÷ 3</Chip>
      <Chip x={960} y={450} center start={L2 + 10} end={L3 + 400} color={OK} soft size={64}>covered = total − showing</Chip>
      <SignOff start={at(scene, 2, 0.1)} text="Happy sleuthing!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-sums': Sums,
  'sol1-total': Total,
  'sol1-find': Find,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): four "?" cards, a cover over one, one mean tag. No total, no values.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Who’s', 'Under', <span key="u" style={{ color: RED }}>There?</span>]}>
    <div style={{ position: 'relative', width: 640, height: 470 }}>
      <Board cx={320} y={70} s={0.6} covers={[[1, -100, INF]]} />
      <Chip x={320} y={300} center start={-100} color={BLU} size={72}>mean 12</Chip>
    </div>
  </ThumbFrame>
);

void [Strike];
export type { Scene };
