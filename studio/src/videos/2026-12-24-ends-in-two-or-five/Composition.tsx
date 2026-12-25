import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at as Z, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Answer } from '../../lib/ui';
import { Chip, DTile, GRN, Label, Mk, NEVER, Pieces, RED, SUC, VIO } from '../2026-11-15-abcabc-div-88/parts';

export const SLUG = '2026-12-24-ends-in-two-or-five';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
const BLU = '#3b82f6';
const AMB = '#f5a524';
const MET = '#8d9ab3';

// ---------- the number grid: ten rows of two (ends in `a`, ends in 5) ----------
const GX = 120, GY = 130, RP = 70, TWD = 150, THT = 62, X5 = 680;
const rowY = (r: number) => GY + r * RP;
const colX = (c: number) => (c === 0 ? GX : X5);
const numAt = (r: number, c: number, a: number) => 10 * r + (c === 0 ? a : 5);
const cellOf = (n: number) => ({ r: Math.floor(n / 10), c: n % 10 === 5 ? 1 : 0 });
const slot = (n: number, j: number) => {
  const { r, c } = cellOf(n);
  return { x: colX(c) + TWD + 16 + j * 62, y: rowY(r) + (THT - 58) / 2 };
};

/** Number tiles. appear(n) = frame a tile pops in; lit[n] = frame it turns green; dimAt = frame the left column dims. */
const Grid: React.FC<{ rows?: number; a?: number; appear?: (n: number) => number; lit?: Record<number, number>; dimAt?: number; o?: number; end?: number; hideLeft?: boolean }> = ({
  rows = 10, a = 2, appear = () => -30, lit = {}, dimAt = NEVER, o = 1, end = NEVER, hideLeft = false,
}) => {
  const f = useCurrentFrame();
  const dim = 1 - 0.65 * ease(f, dimAt, 12);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o * (1 - ease(f, end, 8)) }}>
      {Array.from({ length: rows * 2 }, (_, i) => {
        const r = Math.floor(i / 2), c = i % 2, n = numAt(r, c, a);
        if (hideLeft && c === 0) return null;
        const ap = ease(f, appear(n), 10);
        const lp = lit[n] === undefined ? 0 : ease(f, lit[n], 10);
        return (
          <div key={n} style={{ position: 'absolute', left: colX(c), top: rowY(r) + (1 - ap) * 14, width: TWD, height: THT, opacity: ap * (c === 0 ? dim : 1) }}>
            <DTile x={0} y={0} w={TWD} h={THT} border={lp > 0.5 ? GRN : C.line}>
              <span style={{ fontSize: 48, fontWeight: 900, color: lp > 0.5 ? GRN : C.ink }}>{n}</span>
            </DTile>
          </div>
        );
      })}
    </div>
  );
};

/** A factor chip: 2 = blue, 5 = amber, 10 = green pair. strike / strikeEnd = frames a red line crosses it; ring = red ring from that frame. */
const Circ: React.FC<{ x: number; y: number; k: '2' | '5' | '10'; start: number; end?: number; size?: number; strike?: number; strikeEnd?: number; ring?: number; to?: { x: number; y: number; t0: number; t1: number } }> = ({
  x, y, k, start, end = NEVER, size = 58, strike = NEVER, strikeEnd = NEVER, ring = NEVER, to,
}) => {
  const f = useCurrentFrame();
  const p = to ? ease(f, to.t0, to.t1 - to.t0) : 0;
  const px = to ? x + (to.x - x) * p : x, py = to ? y + (to.y - y) * p : y;
  const col = k === '2' ? BLU : k === '5' ? AMB : SUC;
  const s = pop(f, start) * (1 - ease(f, end, 8));
  if (s <= 0.01) return null;
  const sk = f >= strike && f < strikeEnd ? ease(f, strike, 10) : 0;
  const rg = ease(f, ring, 8);
  return (
    <div style={{ position: 'absolute', left: px, top: py, minWidth: size, height: size, boxSizing: 'border-box', padding: k === '10' ? '0 18px' : 0, borderRadius: 999, background: col, color: '#fff', fontSize: size * 0.82, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${Math.min(1.1, s)})`, boxShadow: rg > 0.3 ? `0 0 0 6px ${RED}` : '0 3px 10px rgba(30,40,80,0.18)' }}>
      {k}
      {sk > 0 && <div style={{ position: 'absolute', left: -8, top: '50%', width: `${sk * 120}%`, height: 8, marginTop: -4, borderRadius: 4, background: RED, transform: 'rotate(-12deg)', transformOrigin: '0 50%' }} />}
    </div>
  );
};
/** The chip on the j-th slot to the right of tile n. */
const CAt: React.FC<{ n: number; j: number; k: '2' | '5' | '10'; start: number; end?: number; strike?: number; strikeEnd?: number; ring?: number; to?: { x: number; y: number; t0: number; t1: number } }> = ({ n, j, k, ...rest }) => {
  const s = slot(n, j);
  return <Circ x={s.x} y={s.y} k={k} {...rest} />;
};

/** Prime-factor chip counts: how many 2s and 5s each kept number holds. */
const TWOS: Record<number, number> = { 2: 1, 12: 2, 22: 1, 32: 5, 42: 1, 52: 2, 62: 1, 72: 3, 82: 1, 92: 2, 4: 2, 14: 1, 24: 3, 34: 1, 44: 2 };

// ---------- question card, choices, horizontal strip ----------
const Hl: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 18);
  return (
    <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 4px', fontWeight: p > 0 ? 900 : 700 }}>{children}</span>
  );
};
const QCard: React.FC<{ x: number; y: number; w: number; size: number; h1?: number; h2?: number; o?: number }> = ({ x, y, w, size, h1 = NEVER, h2 = NEVER, o = 1 }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 36px', fontSize: size, fontWeight: 700, lineHeight: 1.35, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: o }}>
    Ava multiplies every whole number from <Tex tex="1" size={size} /> to <Tex tex="100" size={size} /> whose <Hl on={h1}>last digit is <Tex tex="2" size={size} /> or <Tex tex="5" size={size} /></Hl>. How many zeros are <Hl on={h2}>at the end of the product</Hl>?
  </div>
);
const VCard: React.FC<{ x: number; y: number; w: number; size: number }> = ({ x, y, w, size }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 36px', fontSize: size, fontWeight: 700, lineHeight: 1.35, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
    Ben multiplies every whole number from <Tex tex="1" size={size} /> to <Tex tex="50" size={size} /> whose last digit is <Tex tex="4" size={size} /> or <Tex tex="5" size={size} />. How many zeros are at the end of his product?
  </div>
);

const CHO = [10, 11, 12, 19, 22];
const Choices: React.FC<{ x: number; y: number; size?: number; show?: (i: number) => number; pulse?: (i: number) => number; green?: number }> = ({ x, y, size = 56, show = () => -30, pulse = () => NEVER, green = NEVER }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22 }}>
      {CHO.map((c, i) => {
        const p = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulse(i)) / 26)));
        const g = i === 2 && f >= green;
        return (
          <div key={c} style={{ ...fadeUp(f, show(i), 10), transform: `scale(${(1 + 0.08 * p) * (g ? Math.min(1.1, pop(f, green)) : 1)})` }}>
            <div style={{ background: g ? C.green : C.card, color: g ? '#fff' : C.ink, border: `5px solid ${g ? C.green : p > 0.05 ? VIO : C.line}`, borderRadius: 20, padding: '8px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}>
              <span style={{ color: g ? '#fff' : C.muted, fontSize: size * 0.72, marginRight: 12 }}>{'ABCDE'[i]}</span>
              {c}{g ? ' ✓' : ''}
            </div>
          </div>
        );
      })}
    </div>
  );
};

/** Two rows of tiles: ends in `a` above, ends in 5 below. */
const SX = (i: number, p: number) => 150 + i * p;
const Strip: React.FC<{ y: number; a: number; count: number; pitch: number; w?: number; appear?: (n: number) => number; lit?: (n: number) => number; tint?: string }> = ({ y, a, count, pitch, w = 120, appear = () => -30, lit = () => NEVER, tint = GRN }) => {
  const f = useCurrentFrame();
  return (
    <>
      {[0, 1].flatMap((c) => Array.from({ length: count }, (_, i) => {
        const n = 10 * i + (c === 0 ? a : 5);
        const ap = ease(f, appear(n), 10), lp = ease(f, lit(n), 10);
        return (
          <div key={n} style={{ position: 'absolute', left: SX(i, pitch), top: y + c * 100 + (1 - ap) * 14, opacity: ap }}>
            <DTile x={0} y={0} w={w} h={72} border={lp > 0.5 ? tint : C.line}>
              <span style={{ fontSize: 48, fontWeight: 900, color: lp > 0.5 ? tint : C.ink }}>{n}</span>
            </DTile>
          </div>
        );
      }))}
    </>
  );
};

const Box: React.FC<{ x: number; y: number; start: number; fill?: string; fillAt?: number; w?: number; h?: number; fs?: number }> = ({ x, y, start, fill, fillAt = NEVER, w = 150, h = 120, fs = 90 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10);
  const g = f >= fillAt;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o }}>
      <DTile x={0} y={0} w={w} h={h} dashed={!g} border={g ? SUC : MET}>
        <span style={{ fontSize: fs, fontWeight: 900, color: g ? SUC : MET }}>{g ? fill : '?'}</span>
      </DTile>
    </div>
  );
};

// ============================================================ intro
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = scene.lines[0];
  const lit: Record<number, number> = {};
  for (let i = 0; i < 20; i++) lit[numAt(Math.floor(i / 2), i % 2, 2)] = L.from + (i / 20) * L.frames * 0.55;
  const xs = ease(f, Z(scene, 0, 0.5), 12) * (1 - ease(f, Z(scene, 0, 0.98), 8));
  return (
    <>
      <Grid lit={lit} />
      {Array.from({ length: 10 }, (_, r) => (
        <div key={r} style={{ position: 'absolute', left: GX + TWD, width: X5 - GX - TWD, top: rowY(r) - 2, textAlign: 'center', fontSize: 56, fontWeight: 900, color: MET, opacity: xs }}>×</div>
      ))}
      <Pieces x={1400} w={800} y={330} size={120} pieces={[{ tex: String.raw`\cdots\ ???`, t: Z(scene, 0, 0.7), box: VIO }]} />
    </>
  );
};

// ============================================================ question
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = Z(scene, 1, 0);
  return (
    <>
      <div style={{ opacity: ease(f, 4, 12) }}>
        <QCard x={150} y={110} w={1620} size={52} h1={Z(scene, 1, 0.45)} h2={Z(scene, 2, 0.5)} />
      </div>
      <Strip y={360} a={2} count={10} pitch={150} appear={(n) => L2 + 4 + (n % 10 === 2 ? n / 10 : n / 10 + 0.5) * 4} lit={(n) => L2 + 20 + (n % 10 === 2 ? n / 10 : n / 10 + 0.5) * 6} />
      <Pieces x={960} w={1600} y={590} size={64} pieces={[{ tex: String.raw`\text{zeros at the end} = \ ?`, t: Z(scene, 2, 0.35), box: VIO }]} />
      <Choices x={150} y={730} show={() => Z(scene, 0, 0.15)} pulse={(i) => Z(scene, 3, 0.35 + 0.11 * i)} />
    </>
  );
};

// ============================================================ asked
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = Z(scene, 1, 0);
  const okTick = (n: number) => Z(scene, 0, n === 2 ? 0.1 : n === 5 ? 0.2 : n === 42 ? 0.4 : 0.55);
  const tx = (n: number) => SX(n === 95 ? 9 : n === 42 ? 4 : 0, 150) + 92;
  const ty = (n: number) => 330 + (n === 42 || n === 2 ? 0 : 100) - 20;
  return (
    <>
      <QCard x={150} y={110} w={1620} size={48} />
      <Strip y={330} a={2} count={10} pitch={150} />
      {[2, 5, 42, 95].map((n) => <Mk key={n} x={tx(n)} y={ty(n)} ok start={okTick(n)} size={44} end={L2} />)}
      {[7, 20, 50].map((n, i) => (
        <div key={n}>
          <Pieces x={300 + i * 230} y={640} size={64} pieces={[{ tex: String(n), t: Z(scene, 0, 0.62 + 0.1 * i), end: L2, color: RED }]} />
          <Mk x={300 + i * 230 + 100} y={640} ok={false} start={Z(scene, 0, 0.72 + 0.1 * i)} size={50} end={L2} />
        </div>
      ))}
      <div style={{ position: 'absolute', left: 150, top: 570, fontSize: 48, fontWeight: 800, color: RED, opacity: ease(f, Z(scene, 0, 0.6), 10) * (1 - ease(f, L2, 8)) }}>left out</div>
      <Pieces x={960} w={1700} y={620} size={80} pieces={[{ tex: String.raw`\cdots\ \square\ \square\ \square`, t: Z(scene, 1, 0.3) }]} />
      <Label x={960} w={900} align="center" y={750} size={56} color={VIO} start={Z(scene, 1, 0.6)}>end zeros?</Label>
    </>
  );
};

// ============================================================ try1
const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={150} y={110} w={1100} size={44} />
    <Strip y={420} a={2} count={10} pitch={111} w={100} />
    <Choices x={150} y={680} size={50} />
    <Countdown scene={scene} seconds={5} x={1570} y={560} tick={TICK} />
  </>
);

// ============================================================ sol1-fives
const Fives: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L3 = Z(scene, 2, 0), L4 = Z(scene, 3, 0);
  const fivesN = Array.from({ length: 10 }, (_, r) => 10 * r + 5);
  const lit: Record<number, number> = {};
  fivesN.forEach((n, i) => (lit[n] = L4 + Math.round((i / 10) * 100)));
  const slotP = (t: number) => ease(f, t, 10);
  return (
    <>
      <Grid dimAt={L3} lit={lit} />
      {fivesN.map((n, i) => <CAt key={n} n={n} j={0} k="5" start={L4 + 6 + Math.round((i / 10) * 100)} />)}
      <Chip x={1000} y={160} start={Z(scene, 3, 0.8)} color={AMB} size={56}>10 numbers</Chip>
      <CAt n={25} j={1} k="5" start={Z(scene, 4, 0.75)} />
      <CAt n={75} j={1} k="5" start={Z(scene, 5, 0.85)} />
      <Pieces x={1000} y={300} size={64} pieces={[{ tex: String.raw`25 = 5 \times 5`, t: Z(scene, 4, 0.5), end: Z(scene, 5, 0) }]} />
      <Pieces x={1000} y={300} size={64} pieces={[{ tex: String.raw`75 = 3 \times 5 \times 5`, t: Z(scene, 5, 0.5), end: Z(scene, 6, 0) }]} />
      <div style={{ opacity: 1 - ease(f, L3, 8) }}>
        <Circ x={1000} y={170} k="10" start={Z(scene, 0, 0.3)} size={80} />
        <div style={{ position: 'absolute', left: 1130, top: 168, fontSize: 64, fontWeight: 900, color: C.ink, opacity: ease(f, Z(scene, 0, 0.5), 8) }}>=</div>
        <Circ x={1210} y={170} k="2" start={Z(scene, 0, 0.55)} size={80} />
        <div style={{ position: 'absolute', left: 1310, top: 166, fontSize: 64, fontWeight: 900, color: C.ink, opacity: ease(f, Z(scene, 0, 0.7), 8) }}>×</div>
        <Circ x={1380} y={170} k="5" start={Z(scene, 0, 0.78)} size={80} />
        {[0, 1].map((i) => (
          <div key={i} style={{ position: 'absolute', left: 1000 + i * 150, top: 340, width: 100, height: 100, borderRadius: '50%', boxSizing: 'border-box', border: `6px dashed ${MET}`, opacity: slotP(Z(scene, 1, 0.45 + 0.15 * i)) }} />
        ))}
        <Circ x={1008} y={348} k="2" start={Z(scene, 1, 0.7)} size={84} />
        <Circ x={1158} y={348} k="5" start={Z(scene, 1, 0.82)} size={84} />
        <Label x={1290} y={352} size={56} color={SUC} start={Z(scene, 1, 0.9)}>= 1 zero</Label>
      </div>
      <Label x={1000} w={820} y={150} size={52} color={RED} start={Z(scene, 2, 0.25)} end={L4}>ends in 2: never a multiple of 5</Label>
      <Label x={1000} w={820} y={240} size={52} color={AMB} start={Z(scene, 2, 0.65)} end={L4}>every 5 comes from the 5 column</Label>
      <Pieces x={1000} y={600} size={96} pieces={[{ tex: String.raw`10 + 2`, t: Z(scene, 6, 0.6), box: AMB }]} />
      <Label x={1420} y={620} size={56} color={AMB} start={Z(scene, 6, 0.7)}>extra</Label>
    </>
  );
};

// ============================================================ sol1-twos
const Twos: SceneComponent = ({ scene }) => {
  const L4 = Z(scene, 3, 0);
  const twoN = Array.from({ length: 10 }, (_, r) => 10 * r + 2);
  return (
    <>
      <Grid />
      {[5, 15, 25, 35, 45, 55, 65, 75, 85, 95].map((n) => <CAt key={n} n={n} j={0} k="5" start={-30} />)}
      <CAt n={25} j={1} k="5" start={-30} />
      <CAt n={75} j={1} k="5" start={-30} />
      {twoN.map((n, i) => <CAt key={n} n={n} j={0} k="2" start={Z(scene, 0, 0.1 + 0.07 * i)} />)}
      <Label x={1000} y={160} size={52} color={BLU} start={Z(scene, 0, 0.7)}>at least one 2 each</Label>
      <Pieces x={1000} y={260} size={56} pieces={[{ tex: String.raw`32 = 2 \times 2 \times 2 \times 2 \times 2`, t: Z(scene, 1, 0.15) }]} />
      {[1, 2, 3, 4].map((j) => <CAt key={j} n={32} j={j} k="2" start={Z(scene, 1, 0.25 + 0.07 * j)} />)}
      <Chip x={1000} y={380} start={Z(scene, 1, 0.8)} color={BLU} size={52}>at least 14 twos</Chip>
      <Label x={1000} y={490} size={52} color={AMB} start={Z(scene, 2, 0.2)}>every 5 finds a 2</Label>
      <Pieces x={1000} y={590} size={72} pieces={[{ tex: String.raw`\text{zeros} =`, t: Z(scene, 2, 0.5) }]} />
      <Box x={1330} y={575} start={Z(scene, 2, 0.5)} fill="12" fillAt={Z(scene, 3, 0.06)} />
      <Choices x={960} y={760} size={48} show={() => Z(scene, 3, 0.1)} green={Z(scene, 3, 0.8)} />
      <Answer x={1700} y={420} value="12" start={Z(scene, 3, 0.85)} chime={CHIME} />
      {L4 < 0 && null}
    </>
  );
};

// ============================================================ sol2
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const rows = Array.from({ length: 10 }, (_, r) => r);
  const mv = (row: number) => ({ x: slot(25, 2).x, y: slot(row === 2 ? 25 : 75, 2).y, t0: Z(scene, 3, 0.55 + (row === 2 ? 0 : 0.12)), t1: Z(scene, 3, 0.85 + (row === 2 ? 0 : 0.1)) });
  return (
    <>
      <Grid />
      {rows.map((r) => {
        const t = Z(scene, 0, 0.3 + 0.06 * r);
        return (
          <div key={r} style={{ position: 'absolute', left: GX - 16, top: rowY(r) - 8, width: X5 + TWD - GX + 32, height: THT + 16, boxSizing: 'border-box', border: `5px solid ${VIO}`, borderRadius: 24, opacity: ease(f, t, 10) * (1 - ease(f, Z(scene, 1, 0.1) + 5 * r, 10) * 0.75) }} />
        );
      })}
      {rows.map((r) => <CAt key={r} n={10 * r + 2} j={0} k="10" start={Z(scene, 1, 0.1 + 0.05 * r)} />)}
      <Label x={1000} y={160} size={52} color={SUC} start={Z(scene, 1, 0.7)}>10 pairs, 10 zeros so far</Label>
      <CAt n={25} j={1} k="5" start={Z(scene, 2, 0.45)} />
      <CAt n={75} j={1} k="5" start={Z(scene, 2, 0.7)} />
      <Label x={1070} y={rowY(2) + 2} size={48} color={AMB} start={Z(scene, 2, 0.5)}>spare 5</Label>
      <Label x={1070} y={rowY(7) + 2} size={48} color={AMB} start={Z(scene, 2, 0.75)}>spare 5</Label>
      {[2, 3, 4, 5].map((j, i) => (
        <CAt key={j} n={32} j={j} k="2" start={Z(scene, 3, 0.1 + 0.08 * i)} to={i < 2 ? mv(i === 0 ? 2 : 7) : undefined} />
      ))}
      <Label x={1000} y={rowY(3)} size={48} color={BLU} start={Z(scene, 3, 0.35)}>4 spare 2s</Label>
      <Pieces x={1000} y={480} size={80} pieces={[{ tex: String.raw`10 + 2 = 12`, t: Z(scene, 4, 0.5), box: SUC }]} />
      <Chip x={1000} y={725} start={Z(scene, 5, 0.3)} color={VIO} size={52}>When to use it: neat pairs</Chip>
    </>
  );
};

// ============================================================ traps
const Card: React.FC<{ y: number; letter: string; v: number; start: number; strikeAt?: number }> = ({ y, letter, v, start }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10);
  return (
    <div style={{ position: 'absolute', left: 1000, top: y, width: 330, height: 96, boxSizing: 'border-box', background: C.card, border: `4px solid ${RED}`, borderRadius: 24, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', opacity: o, transform: `translateY(${(1 - o) * 14}px)`, display: 'flex', alignItems: 'center', paddingLeft: 30, fontSize: 60, fontWeight: 900, color: RED }}>
      <span style={{ color: C.muted, fontSize: 46, marginRight: 14 }}>{letter}</span>{v}
    </div>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const evens = [2, 12, 22, 32, 42, 52, 62, 72, 82, 92];
  const t3 = Z(scene, 2, 0.1);
  let e = 0; // extra 2s, timed on "nine extra twos"
  return (
    <>
      <Grid />
      {[5, 15, 25, 35, 45, 55, 65, 75, 85, 95].map((n) => <CAt key={n} n={n} j={0} k="5" start={-30} />)}
      <CAt n={25} j={1} k="5" start={Z(scene, 0, 0.1)} strike={Z(scene, 0, 0.65)} strikeEnd={Z(scene, 1, 0.15)} />
      <CAt n={75} j={1} k="5" start={Z(scene, 0, 0.1)} strike={Z(scene, 0, 0.65)} strikeEnd={Z(scene, 2, 0)} />
      {evens.map((n, row) =>
        Array.from({ length: TWOS[n] }, (_, j) => {
          const s = j === 0 ? t3 + 4 * row : Z(scene, 2, 0.5) + 6 * e++;
          return <CAt key={`${n}-${j}`} n={n} j={j} k="2" start={s} ring={Z(scene, 3, 0.25 + 0.01 * j + n / 1000)} />;
        }),
      )}
      <Card y={130} letter="A" v={10} start={Z(scene, 0, 0.05)} />
      <Card y={240} letter="B" v={11} start={Z(scene, 1, 0.05)} />
      <Card y={350} letter="D" v={19} start={Z(scene, 2, 0.05)} />
      <Pieces x={1370} y={365} size={64} pieces={[{ tex: String.raw`10 + 9`, t: Z(scene, 2, 0.6) }]} />
      <Label x={1000} y={470} size={50} color={RED} start={Z(scene, 3, 0.45)}>a 2 alone makes no 10</Label>
      <Card y={570} letter="E" v={22} start={Z(scene, 4, 0.05)} />
      <Pieces x={1370} y={585} size={64} pieces={[{ tex: String.raw`20 + 2`, t: Z(scene, 4, 0.55) }]} />
      <Label x={420} y={50} size={48} color={RED} start={Z(scene, 5, 0.3)}>ends in 2: no 5 inside</Label>
    </>
  );
};

// ============================================================ variant
const Variant: SceneComponent = ({ scene }) => (
  <>
    <VCard x={150} y={215} w={1620} size={52} />
    <Strip y={470} a={4} count={5} pitch={200} appear={(n) => Z(scene, 0, 0.2 + (n % 10 === 4 ? n / 10 : n / 10 + 0.5) * 0.06)} />
  </>
);
const Try2: SceneComponent = ({ scene }) => (
  <>
    <VCard x={150} y={130} w={1100} size={44} />
    <Strip y={480} a={4} count={5} pitch={200} />
    <Countdown scene={scene} seconds={5} x={1570} y={560} tick={TICK} />
  </>
);

// ============================================================ variant-answer
const VAnswer: SceneComponent = ({ scene }) => {
  const fives = [5, 15, 25, 35, 45], fours = [4, 14, 24, 34, 44];
  const lit: Record<number, number> = {};
  fives.forEach((n, i) => (lit[n] = Z(scene, 0, 0.45 + 0.1 * i)));
  fours.forEach((n, i) => (lit[n] = Z(scene, 2, 0.5 + 0.08 * i)));
  return (
    <>
      <Grid rows={5} a={4} lit={lit} />
      {fives.map((n, i) => <CAt key={n} n={n} j={0} k="5" start={Z(scene, 0, 0.5 + 0.1 * i)} />)}
      <Chip x={1000} y={160} start={Z(scene, 0, 0.85)} color={AMB} size={56}>5 numbers</Chip>
      <CAt n={25} j={1} k="5" start={Z(scene, 1, 0.3)} />
      {fours.map((n, i) => Array.from({ length: TWOS[n] }, (_, j) => <CAt key={`${n}-${j}`} n={n} j={j} k="2" start={Z(scene, 3, 0.1 + 0.15 * i + 0.05 * j)} />))}
      <Label x={1000} y={260} size={52} color={BLU} start={Z(scene, 3, 0.8)}>nine 2s</Label>
      <Pieces x={1000} y={450} size={96} pieces={[{ tex: String.raw`5 + 1 =`, t: Z(scene, 4, 0.5) }]} />
      <Box x={1420} y={458} start={Z(scene, 4, 0.5)} fill="6" fillAt={Z(scene, 5, 0.06)} />
      <Answer x={1620} y={720} value="6" start={Z(scene, 5, 0.8)} chime={CHIME} />
    </>
  );
};

// ============================================================ recap
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const fade = 1 - ease(f, Z(scene, 1, 0), 8);
  return (
    <>
      <div style={{ opacity: fade }}>
        <Circ x={620} y={300} k="2" start={Z(scene, 0, 0.3)} size={150} />
        <div style={{ position: 'absolute', left: 810, top: 300, fontSize: 110, fontWeight: 900, color: MET, opacity: ease(f, Z(scene, 0, 0.45), 8) }}>×</div>
        <Circ x={930} y={300} k="5" start={Z(scene, 0, 0.55)} size={150} />
        <div style={{ position: 'absolute', left: 1120, top: 300, fontSize: 110, fontWeight: 900, color: MET, opacity: ease(f, Z(scene, 0, 0.75), 8) }}>=</div>
        <Circ x={1240} y={300} k="10" start={Z(scene, 0, 0.8)} size={150} />
      </div>
      <Pieces x={960} w={1700} y={400} size={120} pieces={[{ tex: String.raw`25 = 5 \times 5`, t: Z(scene, 1, 0.3), box: AMB }]} />
      <SignOff start={Z(scene, 2, 0.1)} text="See you soon!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-fives': Fives,
  'sol1-twos': Twos,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

/** Thumb: tiles 2, 5, 12, 15, 22 with x signs and "...???". No chips, no zeros, never the answer. */
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a">Ava’s</span>, <span key="b">Giant</span>, <span key="c" style={{ color: C.red }}>Product</span>]}>
    <div style={{ position: 'relative', width: 660, height: 560, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 40 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        {[2, 5, 12, 15, 22].map((n, i) => (
          <div key={n} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: n < 10 ? 76 : 112, height: 120, boxSizing: 'border-box', borderRadius: 18, background: '#fff', border: `5px solid ${C.line}`, fontSize: 64, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 14px rgba(30,40,80,0.1)' }}>{n}</div>
            {i < 4 && <span style={{ fontSize: 44, fontWeight: 900, color: MET }}>×</span>}
          </div>
        ))}
      </div>
      <div style={{ fontSize: 150, fontWeight: 900, color: VIO, letterSpacing: 2 }}>…???</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
void GRN;
