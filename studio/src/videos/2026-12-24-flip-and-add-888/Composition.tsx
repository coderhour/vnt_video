import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-flip-and-add-888';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary; // first end digit
const BLU = C.blue; // last end digit
const VIO = C.violet; // middle digit
const OK = C.green;
const AMB = C.amber;
const RED = C.red;
const MET = '#8d9ab3';
const TOPC = [GRN, VIO, BLU];

// ---------- small pieces ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string }> = ({ x, y, start, end = INF, tex, size = 56, color = C.ink }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translateY(${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

/** KaTeX pieces on one row; each fades in at its own frame, and may get an outline between hl[0] and hl[1]. */
type Piece = { tex: string; s: number; color?: string; hl?: [number, number]; hlColor?: string };
const EqRow: React.FC<{ x: number; y: number; pieces: Piece[]; size?: number; end?: number }> = ({ x, y, pieces, size = 56, end = INF }) => {
  const f = useCurrentFrame();
  if (f < pieces[0].s || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', opacity: 1 - ease(f, end - 7, 7) }}>
      {pieces.map((p, i) => {
        const on = p.hl && f >= p.hl[0] && f < p.hl[1];
        return (
          <div key={i} style={{ opacity: ease(f, p.s, 8), transform: `translateY(${(1 - ease(f, p.s, 10)) * 14}px)`, border: `6px solid ${on ? p.hlColor ?? AMB : 'transparent'}`, borderRadius: 18, padding: '0 10px', background: on ? 'rgba(245,159,10,0.10)' : 'transparent' }}>
            <Tex tex={p.tex} size={size} color={p.color ?? C.ink} />
          </div>
        );
      })}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 52, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '4px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = true, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number; color?: string }> = ({ x, y, w, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: color, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
};

const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * (1 - ease(f, to - 8, 8)) }}>{children}</div>;
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 120, fontWeight: 900, transform: `scale(${pop(f, start)})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number; volume?: number }> = ({ start, volume = 0.3 }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={volume} />
  </Sequence>
);

/** A carry "1" that hops from (x0,y0) to (x1,y1) between s and s+22, then stays until e. */
const Hop: React.FC<{ x0: number; y0: number; x1: number; y1: number; s: number; e?: number }> = ({ x0, y0, x1, y1, s, e = INF }) => {
  const f = useCurrentFrame();
  if (f < s || f >= e) return null;
  const k = ease(f, s + 8, 22);
  return (
    <div style={{ position: 'absolute', left: x0 + (x1 - x0) * k - 38, top: y0 + (y1 - y0) * k - 38 - 25 * Math.sin(Math.PI * k), width: 76, height: 76, borderRadius: '50%', background: AMB, color: '#fff', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, s, 6) * (1 - ease(f, (e < INF ? e : INF) - 7, 7)), transform: `scale(${Math.min(1, pop(f, s))})`, boxShadow: '0 4px 14px rgba(30,40,80,0.2)' }}>1</div>
  );
};

// ---------- the addition board: 3 tiles over 3 tiles over the sum ----------
const TW = 130, PITCH = 146, ROWP = 150, SUMY = 320, BH = 450, BW = 3 * PITCH - 16;
const geo = (cx: number, y: number, sc: number) => ({
  left: cx - (BW * sc) / 2,
  col: (i: number) => cx - (BW * sc) / 2 + (i * PITCH + TW / 2) * sc,
  top: (r: number) => y + [0, ROWP, SUMY][r] * sc,
  bottom: y + BH * sc,
  t: TW * sc,
});
type Hl = { c: number; r?: number; s: number; e?: number; color?: string };

const Board: React.FC<{
  cx: number; y: number; sc?: number; start?: number; flipAt?: number; swapAt?: number; sumAt?: number; sum?: string;
  digits?: string[]; mid?: string; midAt?: number; cols?: Hl[]; tiles?: Hl[]; ghost?: { c: number; d: string; s: number; e?: number };
}> = ({ cx, y, sc = 1, start = 0, flipAt = -999, swapAt, sumAt = -999, sum = '888', digits, mid, midAt = INF, cols = [], tiles = [], ghost }) => {
  const f = useCurrentFrame();
  const sw = swapAt ?? flipAt + 10;
  const drop = ease(f, flipAt, 12), swap = ease(f, sw, 16);
  const txt = (i: number) => (i === 1 && mid && f >= midAt ? mid : digits ? digits[i] : '?');
  const tile = (i: number, shadowSeed: number) => (
    <div style={{ width: TW, height: TW, borderRadius: 24, background: TOPC[i], display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: !digits && !(i === 1 && mid && f >= midAt) ? `0 0 ${10 + 12 * Math.sin(f / 6 + shadowSeed)}px ${TOPC[i]}` : '0 4px 12px rgba(30,40,80,0.16)' }}>
      <span style={{ color: '#fff', fontSize: 100, fontWeight: 900 }}>{txt(i)}</span>
    </div>
  );
  return (
    <div style={{ position: 'absolute', left: cx - (BW * sc) / 2, top: y, width: BW, height: BH, transformOrigin: '0 0', transform: `scale(${sc})` }}>
      {cols.filter((h) => f >= h.s && f < (h.e ?? INF)).map((h, k) => (
        <div key={k} style={{ position: 'absolute', left: h.c * PITCH - 12, top: -14, width: TW + 24, height: BH + 28 - 36, boxSizing: 'border-box', border: `7px solid ${h.color ?? AMB}`, borderRadius: 30, background: 'rgba(245,159,10,0.10)', opacity: ease(f, h.s, 8) }} />
      ))}
      {[0, 1, 2].map((i) => (
        <div key={'t' + i} style={{ position: 'absolute', left: i * PITCH, top: 0, opacity: ease(f, start + i * 4, 6), transform: `scale(${Math.min(1, pop(f, start + i * 4))})` }}>{tile(i, i)}</div>
      ))}
      {f >= flipAt - 2 && (
        <>
          <div style={{ position: 'absolute', left: -84, top: ROWP + 8, fontSize: 100, fontWeight: 900, color: C.muted, opacity: flipAt < -900 ? 1 : drop }}>+</div>
          {[0, 1, 2].map((i) => (
            <div key={'r' + i} style={{ position: 'absolute', left: i * PITCH + (2 - 2 * i) * PITCH * swap, top: ROWP * drop, opacity: Math.min(1, drop * 3) }}>{tile(i, i + 2)}</div>
          ))}
          <div style={{ position: 'absolute', left: -96, top: ROWP + TW + 10, width: (BW + 96) * (flipAt < -900 ? 1 : ease(f, flipAt + 14, 14)), height: 8, borderRadius: 4, background: C.ink }} />
        </>
      )}
      {[0, 1, 2].map((i) =>
        f >= sumAt + i * 3 ? (
          <div key={'s' + i} style={{ position: 'absolute', left: i * PITCH, top: SUMY, width: TW, height: TW, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 120, fontWeight: 900, color: C.ink, opacity: ease(f, sumAt + i * 3, 8), transform: `scale(${0.8 + 0.2 * ease(f, sumAt + i * 3, 10)})` }}>
            {sum[i]}
          </div>
        ) : null,
      )}
      {ghost && f >= ghost.s && f < (ghost.e ?? INF) && (
        <div style={{ position: 'absolute', left: ghost.c * PITCH, top: SUMY + TW + 8, width: TW, height: TW, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 110, fontWeight: 900, color: RED, opacity: 0.85 * ease(f, ghost.s, 8), border: `6px dashed ${RED}`, borderRadius: 24, boxSizing: 'border-box' }}>
          {ghost.d}
        </div>
      )}
      {tiles.filter((h) => f >= h.s && f < (h.e ?? INF)).map((h, k) => (
        <div key={'h' + k} style={{ position: 'absolute', left: h.c * PITCH - 8, top: [0, ROWP, SUMY][h.r ?? 0] - 8, width: TW + 16, height: TW + 16, boxSizing: 'border-box', border: `9px solid ${h.color ?? AMB}`, borderRadius: 30, opacity: ease(f, h.s, 8) }} />
      ))}
    </div>
  );
};

// ---------- question card and the answer chips ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; start?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, start, 8) }}>
      A three-digit number with {mk(m1, 'no zero digits')} is added to the number formed by reversing its digits. The sum is {mk(m2, '888')}. How many such three-digit numbers are there?
    </div>
  );
};
const CHOICES = ['6', '7', '8', '9', '10'];
const LET = ['A', 'B', 'C', 'D', 'E'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 1 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ position: 'relative', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})`, whiteSpace: 'nowrap' }}>
            {LET[i]} {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

/** A row of the number list: "1 and 7 → 147". */
const NumRow: React.FC<{ x: number; y: number; s: number; a: number; b: number; mid: number; ghost?: boolean; glow?: number; end?: number }> = ({ x, y, s, a, b, mid, ghost = false, glow = INF, end = INF }) => {
  const f = useCurrentFrame();
  if (f < s || f >= end) return null;
  const g = glow < INF ? Math.sin(Math.PI * Math.min(1, Math.max(0, (f - glow) / 22))) : 0;
  return (
    <div style={{ position: 'absolute', left: x, top: y, height: 64, display: 'flex', alignItems: 'center', gap: 18, padding: '0 24px', borderRadius: 18, background: ghost ? '#fff' : C.card, border: `5px ${ghost ? 'dashed' : 'solid'} ${ghost ? RED : g > 0.05 ? OK : 'transparent'}`, boxShadow: `0 3px 10px rgba(30,40,80,${0.1 + 0.2 * g})`, opacity: ease(f, s, 6) * (ghost ? 0.7 : 1), transform: `translateX(${(1 - ease(f, s, 10)) * -30}px) scale(${1 + 0.06 * g})`, transformOrigin: '0 50%', fontSize: 48, fontWeight: 900, whiteSpace: 'nowrap' }}>
      <span style={{ color: ghost ? RED : C.muted, fontSize: 48, fontWeight: 800, minWidth: 210 }}>{a} and {b}</span>
      <span style={{ color: C.muted }}>→</span>
      <span><span style={{ color: GRN }}>{a}</span><span style={{ color: VIO }}>{mid}</span><span style={{ color: BLU }}>{b}</span></span>
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => (
  <>
    <Board cx={960} y={215} start={0} flipAt={at(scene, 0, 0.3)} sumAt={at(scene, 0, 0.55)} />
  </>
);

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 16);
  const pulses = [0, 1, 2, 3, 4].map((i) => at(scene, 4, 0.05 + i * 0.17));
  const tag = at(scene, 1, 0.55), swapA = at(scene, 2, 0.15);
  return (
    <>
      <Board cx={960 + 640 * k} y={215 - 20 * k} sc={1 - 0.45 * k} start={-100} flipAt={-999} sumAt={-999} sum="888" />
      <QCard y={160} w={1300} sz={52} start={at(scene, 1, 0)} m1={tag} m2={at(scene, 2, 0.7)} />
      <ChoiceRow x={60} y={560} size={56} pulses={pulses} start={at(scene, 1, 0.1)} />
      <Chip x={960} y={565} start={tag} color={RED} soft size={44}>no 0 digits</Chip>
      <Label x={1600} y={455} start={swapA} size={56} color={AMB}>⇅ flip</Label>
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const a = at(scene, 0, 0.12), b = at(scene, 0, 0.3), c = at(scene, 0, 0.5), d = at(scene, 0, 0.72);
  const L2 = at(scene, 1);
  return (
    <>
      <Board cx={470} y={190} start={-100} digits={['1', '2', '3']} flipAt={b - 10} swapAt={b + 4} sumAt={c} sum="444" />
      <EqRow x={940} y={250} pieces={[{ tex: '123', s: a }, { tex: '+\\;321', s: b }, { tex: '=\\;444', s: c }]} size={72} />
      <Chip x={940} y={400} start={d} color={RED} soft size={52}>not enough</Chip>
      <Label x={1130} y={540} start={at(scene, 1, 0.2)} size={56} color={C.muted} center>we want</Label>
      <Eq x={1000} y={610} start={at(scene, 1, 0.45)} tex="888" size={110} />
      <Chip x={1330} y={625} start={at(scene, 1, 0.65)} color={GRN} size={52}>every number</Chip>
      <div style={{ display: 'none' }}>{L2}</div>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1260} sz={48} y={160} />
    <ChoiceRow x={60} y={520} size={48} />
    <Board cx={1580} y={105} sc={0.4} start={-100} sumAt={-998} flipAt={-999} />
    <Countdown scene={scene} seconds={5} x={1600} y={560} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const BX = 480, BY = 250;
const SG = geo(BX, BY, 1);
const RXX = 960;
const SB: React.FC<Omit<React.ComponentProps<typeof Board>, 'cx' | 'y'>> = (p) => <Board start={-100} {...p} cx={BX} y={BY} />;

const Columns: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const flip = at(scene, 0, 0.35), sum = at(scene, 0, 0.7), swap = at(scene, 0, 0.5), ends = at(scene, 1, 0.05);
  return (
    <>
      <SB flipAt={flip} swapAt={swap} sumAt={sum}
        cols={[{ c: 0, s: at(scene, 1, 0.55), e: L3 }, { c: 2, s: at(scene, 1, 0.55), e: L3 }, { c: 1, s: L3 + 6 }]}
        tiles={[0, 2].flatMap((c) => [0, 1].map((r) => ({ c, r, s: ends, e: at(scene, 1, 0.55) })))} />
      <Label x={SG.col(2)} y={SG.bottom + 8} start={at(scene, 1, 0.6)} end={L3} size={48} color={AMB}>ones</Label>
      <Label x={SG.col(0)} y={SG.bottom + 8} start={at(scene, 1, 0.6)} end={L3} size={48} color={AMB}>hundreds</Label>
      <Label x={SG.col(1)} y={SG.bottom + 8} start={L3 + 10} size={48} color={AMB}>tens</Label>
      <Chip x={RXX} y={300} start={at(scene, 1, 0.3)} color={GRN} size={52}>the ends swap places</Chip>
      <Chip x={RXX} y={400} start={at(scene, 1, 0.65)} color={AMB} size={52}>same pair in two columns</Chip>
      <Chip x={RXX} y={520} start={L3 + 8} color={VIO} soft size={52}>middle + middle</Chip>
      <div style={{ display: 'none' }}>{L2}</div>
    </>
  );
};

const Ends: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const RY = 270;
  return (
    <>
      <SB sumAt={-999} flipAt={-999} sum="888"
        cols={[{ c: 2, s: 0, e: L3 }]} tiles={[{ c: 2, r: 2, s: 0, e: L3, color: AMB }, { c: 2, r: 0, s: L3 + 4, color: AMB }, { c: 0, r: 0, s: L3 + 4, color: AMB }]} />
      <Label x={SG.col(2)} y={SG.bottom + 8} start={0} end={L3} size={48} color={AMB}>ones</Label>
      <Eq x={RXX} y={RY} start={at(scene, 0, 0.3)} tex={T`\text{ends} =`} size={60} />
      <Eq x={RXX + 250} y={RY} start={at(scene, 0, 0.62)} tex="8" size={60} />
      <Eq x={RXX + 340} y={RY} start={at(scene, 0, 0.82)} tex={T`\text{or } 18`} size={60} />
      <Eq x={RXX} y={RY + 120} start={at(scene, 1, 0.3)} tex={T`9 + 9 = 18`} size={56} />
      <Eq x={RXX} y={RY + 230} start={at(scene, 1, 0.6)} tex={T`900 + 900 > 888`} size={56} />
      <Strike x={RXX + 332} y={RY + 40} w={190} start={at(scene, 1, 0.82)} />
      <Chip x={RXX} y={RY + 340} start={at(scene, 1, 0.85)} color={RED} size={52}>too big</Chip>
      <Chip x={RXX} y={RY + 340} start={L3 + 20} end={L3 + 400} color={OK} soft size={52}>ends add to 8, no carry</Chip>
      <div style={{ display: 'none' }}>{L2}</div>
    </>
  );
};

const Middle: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const RY = 270;
  const hop = at(scene, 1, 0.45);
  return (
    <>
      <SB sumAt={-999} flipAt={-999} sum="888" mid="4" midAt={at(scene, 2, 0.35)}
        cols={[{ c: 1, s: 0, e: L3 + 20 }]} tiles={[{ c: 1, r: 2, s: 0, e: L2, color: AMB }]}
        ghost={{ c: 0, d: '9', s: at(scene, 1, 0.8), e: L3 }} />
      <Label x={SG.col(1)} y={SG.bottom + 8} start={0} end={L3 + 20} size={48} color={AMB}>tens</Label>
      <Eq x={RXX} y={RY} start={at(scene, 0, 0.35)} tex={T`\text{middle} =`} size={60} />
      <Eq x={RXX + 310} y={RY} start={at(scene, 0, 0.7)} tex="4" size={60} />
      <Eq x={RXX + 400} y={RY} start={at(scene, 0, 0.82)} tex={T`\text{or } 9`} size={60} />
      <Eq x={RXX} y={RY + 120} start={at(scene, 1, 0.12)} tex={T`9 + 9 = 18`} size={56} />
      <Hop x0={SG.col(1)} y0={SG.top(0) - 70} x1={SG.col(0)} y1={SG.top(0) - 70} s={hop} e={L3} />
      <Eq x={RXX} y={RY + 230} start={at(scene, 1, 0.7)} tex={T`988 > 888`} size={56} color={RED} />
      <Strike x={RXX + 392} y={RY + 40} w={140} start={at(scene, 1, 0.85)} />
      <Chip x={RXX} y={RY + 340} start={L3 + 20} color={VIO} size={52}>middle = 4</Chip>
    </>
  );
};

const PAIRS: [number, number][] = [[1, 7], [2, 6], [3, 5], [4, 4], [5, 3], [6, 2], [7, 1]];
const LX = 1000, LY = 150, LP = 70;
const Count: SceneComponent = ({ scene }) => {
  const L4 = at(scene, 3), L5 = at(scene, 4);
  const starts = PAIRS.map((_, k) => (k < 4 ? at(scene, 0, 0.3 + 0.22 * k) : at(scene, 1, 0.2 + 0.28 * (k - 4))));
  const glows = PAIRS.map((_, k) => at(scene, 3, 0.05 + 0.1 * k));
  const end = at(scene, 4, 1);
  return (
    <>
      <Board cx={400} y={215} sc={0.85} start={-100} sumAt={-999} flipAt={-999} sum="888" mid="4" midAt={-5}
        tiles={[{ c: 1, r: 0, s: at(scene, 3, 0.1), color: AMB }]} />
      {PAIRS.map(([a, b], k) => <NumRow key={k} x={LX} y={LY + k * LP} s={starts[k]} a={a} b={b} mid={4} glow={glows[k]} />)}
      <Label x={LX + 20} y={LY + 7 * LP + 16} center={false} start={at(scene, 2, 0.35)} size={48} color={RED}>
        <span style={{ border: `5px dashed ${RED}`, borderRadius: 18, padding: '0 22px', opacity: 0.8 }}>8 and 0 → 840</span>
      </Label>
      <Chip x={LX + 480} y={LY + 7 * LP + 16} start={at(scene, 2, 0.35)} color={RED} soft size={48}>0 not allowed</Chip>
      <Badge x={1680} y={430} value="7" start={at(scene, 4, 0.1)} />
      <ChoiceRow x={60} y={760} size={48} start={at(scene, 4, 0.05)} greenAt={at(scene, 4, 0.5)} />
      <Chime start={end} />
      <div style={{ display: 'none' }}>{L4 + L5}</div>
    </>
  );
};

// ---------- solution 2: place value ----------
const Sol2: SceneComponent = ({ scene }) => {
  const L4 = at(scene, 3), L5 = at(scene, 4);
  const X = 720;
  return (
    <>
      <Board cx={380} y={200} sc={0.75} start={-100} sumAt={-999} flipAt={-999} sum="888"
        tiles={[
          { c: 0, r: 0, s: at(scene, 0, 0.2), e: at(scene, 1), color: AMB }, { c: 2, r: 1, s: at(scene, 0, 0.2), e: at(scene, 1), color: AMB },
          { c: 1, r: 0, s: at(scene, 1, 0.2), e: at(scene, 2), color: AMB }, { c: 1, r: 1, s: at(scene, 1, 0.2), e: at(scene, 2), color: AMB },
        ]} />
      <EqRow x={X} y={160} size={52} pieces={[{ tex: T`\text{each end digit:}`, s: at(scene, 0, 0.15) }, { tex: '100 + 1', s: at(scene, 0, 0.45) }, { tex: '= 101', s: at(scene, 0, 0.82), color: GRN }]} />
      <EqRow x={X} y={255} size={52} pieces={[{ tex: T`\text{middle digit:}`, s: at(scene, 1, 0.1) }, { tex: '10 + 10', s: at(scene, 1, 0.45) }, { tex: '= 20', s: at(scene, 1, 0.75), color: VIO }]} />
      <EqRow x={X} y={350} size={52} pieces={[
        { tex: '888 =', s: at(scene, 2, 0.25) },
        { tex: T`101 \times (\text{ends})`, s: at(scene, 2, 0.4), color: GRN, hl: [L4 + 10, at(scene, 4)] },
        { tex: T`+ \; 20 \times (\text{middle})`, s: at(scene, 2, 0.7), color: VIO },
      ]} />
      <Chip x={X} y={445} start={L4 + 8} color={AMB} size={48}>last digit 8</Chip>
      <EqRow x={X} y={535} size={52} pieces={[{ tex: T`101 \times 8 = 808`, s: at(scene, 4, 0.2) }]} />
      <EqRow x={X} y={625} size={52} pieces={[{ tex: T`101 \times 18 = 1818`, s: at(scene, 4, 0.55), color: RED }]} />
      <Strike x={X} y={678} w={480} start={at(scene, 4, 0.82)} />
      <EqRow x={X} y={715} size={52} pieces={[{ tex: T`888 - 808 = 80 = 20 \times 4`, s: at(scene, 5, 0.3) }]} />
      <Chip x={40} y={560} start={at(scene, 6, 0.3)} color={VIO} soft size={40}>know the sum, find the digits</Chip>
      <div style={{ display: 'none' }}>{L5}</div>
    </>
  );
};

// ---------- traps ----------
const CW = 880, CH = 330;
const POS: [number, number][] = [[50, 150], [990, 150], [50, 500], [990, 500]];
const TrapCard: React.FC<{ p: [number, number]; s: number; head: string }> = ({ p, s, head }) => {
  const f = useCurrentFrame();
  if (f < s - 1) return null;
  return (
    <>
      <div style={{ position: 'absolute', left: p[0], top: p[1], width: CW, height: CH, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, s, 8) }} />
      <div style={{ position: 'absolute', left: p[0] + 28, top: p[1] + 18, opacity: ease(f, s, 8), fontSize: 56, fontWeight: 900, color: RED }}>{head}</div>
    </>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const [C0, D0, A0, E0] = POS;
  const sC = at(scene, 0, 0.05), sD = at(scene, 2, 0.05), sA = at(scene, 3, 0.05), sE = at(scene, 5, 0.05);
  return (
    <>
      <TrapCard p={C0} s={sC} head="C  8" />
      <EqRow x={C0[0] + 28} y={C0[1] + 100} size={60} pieces={[{ tex: T`840 \,+`, s: at(scene, 0, 0.5) }, { tex: '048', s: at(scene, 0, 0.62), color: RED }, { tex: '= 888', s: at(scene, 0, 0.9) }]} />
      <Chip x={C0[0] + 28} y={C0[1] + 230} start={at(scene, 1, 0.3)} color={RED} soft size={44}>0 digit: not allowed</Chip>
      <TrapCard p={D0} s={sD} head="D  9" />
      <EqRow x={D0[0] + 28} y={D0[1] + 100} size={60} pieces={[{ tex: T`\textcolor{#ef4343}{0}48`, s: at(scene, 2, 0.75) }, { tex: T`\,+\, 840 = 888`, s: at(scene, 2, 0.9) }]} />
      <Chip x={D0[0] + 28} y={D0[1] + 230} start={at(scene, 2, 0.7)} color={RED} soft size={44}>0 in front</Chip>
      <TrapCard p={A0} s={sA} head="A  6" />
      <EqRow x={A0[0] + 28} y={A0[1] + 100} size={60} pieces={[{ tex: T`444 + 444 = 888`, s: at(scene, 3, 0.75) }]} />
      <Chip x={A0[0] + 28} y={A0[1] + 230} start={at(scene, 4, 0.55)} color={OK} soft size={44}>444 counts!</Chip>
      <TrapCard p={E0} s={sE} head="E  10" />
      <EqRow x={E0[0] + 28} y={E0[1] + 100} size={56} pieces={[{ tex: T`10 \text{ front digits}`, s: at(scene, 5, 0.3) }]} />
      <EqRow x={E0[0] + 28} y={E0[1] + 200} size={56} pieces={[{ tex: T`9 > 8`, s: at(scene, 5, 0.75), color: RED }]} />
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={165} start={0} color={GRN} size={56}>Your turn!</Chip>
    <Board cx={470} y={262} start={0} flipAt={at(scene, 0, 0.5)} sumAt={at(scene, 1, 0.3)} sum="645" />
    <Chip x={840} y={170} start={at(scene, 0, 0.5)} color={RED} soft size={52}>no 0 digits</Chip>
    <div style={{ position: 'absolute', left: 840, top: 290, opacity: ease(useCurrentFrame(), at(scene, 1, 0.65), 10), background: C.card, border: `5px solid ${C.line}`, borderRadius: 999, padding: '4px 40px', fontSize: 72, fontWeight: 900, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>How many?</div>
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={165} start={0} color={GRN} size={56}>Your turn!</Chip>
    <Board cx={470} y={262} start={-100} sum="645" sumAt={-998} flipAt={-999} />
    <Chip x={840} y={170} start={0} color={RED} soft size={52}>no 0 digits</Chip>
    <div style={{ position: 'absolute', left: 840, top: 290, background: C.card, border: `5px solid ${C.line}`, borderRadius: 999, padding: '4px 40px', fontSize: 72, fontWeight: 900 }}>How many?</div>
    <Countdown scene={scene} seconds={5} x={1600} y={560} tick={TICK} />
  </>
);

const VX = 400, VY = 250, VSC = 0.85;
const VG = geo(VX, VY, VSC);
const VARS = [174, 273, 372, 471];
const VarAnswer: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L6 = at(scene, 5);
  const EX = 820;
  const end = at(scene, 4, 1);
  return (
    <>
      <Board cx={VX} y={VY} sc={VSC} start={-100} sumAt={-998} flipAt={-999} sum="645" mid="7" midAt={at(scene, 2, 0.8)}
        cols={[{ c: 2, s: 0, e: L2 }, { c: 1, s: L2 + 40, e: L4 }]}
        tiles={[{ c: 0, r: 2, s: at(scene, 1, 0.45), e: L3, color: AMB }]} />
      <Label x={VG.col(2)} y={VG.bottom + 6} start={0} end={L2} size={44} color={AMB}>ones</Label>
      <Label x={VG.col(1)} y={VG.bottom + 6} start={L2 + 44} end={L4} size={44} color={AMB}>tens</Label>
      {/* L1 */}
      <EqRow x={EX} y={160} size={56} end={L2} pieces={[{ tex: T`\text{ends} = 5`, s: at(scene, 0, 0.3) }, { tex: T`\text{or } 15`, s: at(scene, 0, 0.7), color: RED }]} />
      <Strike x={EX + 308} y={200} w={172} start={at(scene, 0, 0.85)} end={L2} />
      <Eq x={EX + 16} y={255} start={at(scene, 0, 0.85)} end={L2} tex={T`900 + 600 > 1000`} size={56} color={RED} />
      {/* L2 */}
      <EqRow x={EX} y={160} size={56} end={L3} pieces={[{ tex: T`6 = 5 + 1`, s: at(scene, 1, 0.5) }]} />
      <Hop x0={VG.col(1)} y0={VG.top(0) - 70} x1={VG.col(0)} y1={VG.top(0) - 70} s={at(scene, 1, 0.45)} e={L3} />
      <Chip x={EX} y={250} start={at(scene, 1, 0.7)} end={L3} color={AMB} size={48}>the tens column carries 1</Chip>
      {/* L3 */}
      <EqRow x={EX} y={160} size={56} pieces={[{ tex: T`\text{middle} = 2`, s: at(scene, 2, 0.38) }, { tex: T`\text{or } 7`, s: at(scene, 2, 0.5) }]} end={L4} />
      <Strike x={1118} y={196} w={56} start={at(scene, 2, 0.58)} end={L4} />
      <Chip x={EX} y={250} start={at(scene, 2, 0.62)} end={L4} color={OK} soft size={46}>only 7 carries</Chip>
      {/* L4-L6 */}
      <Chip x={EX} y={160} start={L4 + 20} color={VIO} size={48}>middle = 7</Chip>
      {VARS.map((n, k) => (
        <NumRow key={n} x={1250} y={160 + k * LP} s={at(scene, 3, 0.35 + 0.17 * k)} a={k + 1} b={4 - k} mid={7} glow={at(scene, 3, 0.9)} />
      ))}
      <Badge x={1560} y={640} value="4" start={at(scene, 4, 0.05)} />
      <EqRow x={EX} y={620} size={56} pieces={[{ tex: T`174 + 471 = 645`, s: at(scene, 5, 0.45) }]} />
      <Confetti x={1560} y={700} start={end} seed={9} />
      <Chime start={end} volume={0.2} />
      <div style={{ display: 'none' }}>{L6}</div>
    </>
  );
};

// ---------- recap ----------
const RG = geo(960, 300, 0.8);
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  return (
    <>
      <Label x={960} y={100} start={0} size={60} weight={900}>A number + its flip</Label>
      <Board cx={960} y={300} sc={0.8} start={-100} flipAt={-999} sumAt={-999} sum="888" />
      <Label x={960} y={670} start={at(scene, 0, 0.6)} size={52} color={GRN}>match each column to the sum</Label>
      <Hop x0={RG.col(1)} y0={RG.top(0) - 62} x1={RG.col(0)} y1={RG.top(0) - 62} s={L2 + 4} e={at(scene, 2)} />
      <Chip x={960} y={750} center start={L2 + 10} end={at(scene, 2)} color={AMB} size={52}>does this column carry?</Chip>
      <SignOff start={at(scene, 2, 0.1)} text="See you soon!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-columns': Columns,
  'sol1-ends': Ends,
  'sol1-middle': Middle,
  'sol1-count': Count,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the stack with "?" tiles over the sum. No middle digit, no pair, no answer.
export const Thumb: React.FC = () => {
  const tile = (c: string, k: string | number) => (
    <div key={k} style={{ width: 130, height: 130, borderRadius: 22, background: c, color: '#fff', fontSize: 100, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 12px rgba(30,40,80,0.2)' }}>?</div>
  );
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['What', 'Fits', <span key="u" style={{ color: RED }}>Here?</span>]}>
      <div style={{ position: 'relative', width: 580, height: 600, paddingLeft: 40, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 22 }}>
        <div style={{ display: 'flex', gap: 16 }}>{TOPC.map((c, i) => tile(c, i))}</div>
        <div style={{ fontSize: 80, color: AMB, fontWeight: 900, lineHeight: 0.8 }}>⇅</div>
        <div style={{ position: 'relative', display: 'flex', gap: 16 }}>
          <div style={{ position: 'absolute', right: '100%', marginRight: 14, top: 10, fontSize: 100, fontWeight: 900, lineHeight: 1.1, color: C.ink }}>+</div>
          {[...TOPC].reverse().map((c, i) => tile(c, i))}
        </div>
        <div style={{ width: 500, height: 8, background: C.ink, borderRadius: 4 }} />
        <div style={{ fontSize: 140, fontWeight: 900, letterSpacing: 16, color: C.ink, lineHeight: 1 }}>888</div>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
