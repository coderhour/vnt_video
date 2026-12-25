import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Check, Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-ab-times-b-cab';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const VT = 'rgba(123, 97, 255, 0.16)';
const AMB = C.amber;
const RED = C.red;
const NEU = '#e8eaf1';

// ---------- tex helpers ----------
const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
const ov = (s: string) => T`\overline{\textcolor{#7b61ff}{${s}}}`;
const B_ = vc('B'); const C_ = vc('C'); const AB = ov('AB'); const CAB = ov('CAB');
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
    <div style={{ position: 'absolute', left: x, top: y, width: w, textAlign: w && center ? 'center' : undefined, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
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

/** The hidden letters: italic, brand violet, on a pale purple tile. */
const V: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <span style={{ color: VIO, fontStyle: 'italic', fontWeight: 900, background: VT, borderRadius: 8, padding: '0 8px' }}>{children}</span>
);
// ---------- the letter-tile equation ----------
const TW = 130, TH = 150, TF = 100, OPW = 84;
const OPS = ['×', '=', '≠'];
const isLetter = (t: string) => /^[A-Z?]$/.test(t);
const EQ = ['A', 'B', '×', 'B', '=', 'C', 'A', 'B'];
const eqW = (tiles: string[], s: number) => tiles.reduce((a, t) => a + (OPS.includes(t) ? OPW * s : TW * s), 0) + (tiles.length - 1) * 10 * s;
type Ring = [string, number, number?];
const TileEq: React.FC<{ tiles?: string[]; cx: number; y: number; s?: number; start?: number; end?: number; rings?: Record<number, Ring>; shimmer?: boolean; q?: boolean }> = ({
  tiles = EQ, cx, y, s = 1, start = 0, end = INF, rings = {}, shimmer = false, q = false,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const w = eqW(tiles, s);
  return (
    <div style={{ position: 'absolute', left: cx - w / 2, top: y, width: w, height: TH * s, display: 'flex', gap: 10 * s, alignItems: 'center', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      {tiles.map((t, i) => {
        if (OPS.includes(t)) return <div key={i} style={{ width: OPW * s, textAlign: 'center', fontSize: 90 * s, fontWeight: 900, color: C.ink, lineHeight: 1 }}>{t}</div>;
        const letter = isLetter(t);
        const r = rings[i];
        const on = !!r && f >= r[1] && (r[2] === undefined || f < r[2]);
        const glow = shimmer && letter ? 8 + 10 * Math.sin(f / 6 + i) : 0;
        return (
          <div key={i} style={{ position: 'relative', width: TW * s, height: TH * s, boxSizing: 'border-box', borderRadius: 22 * s, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: TF * s, fontWeight: 900,
            background: letter ? VT : NEU, color: letter ? VIO : C.ink, fontStyle: letter ? 'italic' : 'normal',
            border: `${Math.max(4, 6 * s)}px solid ${on ? r[0] : letter ? VIO : '#cfd4e2'}`, boxShadow: on ? `0 0 0 ${Math.max(4, 6 * s)}px ${r[0]}44` : letter ? `0 0 ${glow}px ${VIO}` : 'none' }}>
            {t}
            {q && letter && (
              <div style={{ position: 'absolute', right: -14, top: -20, width: 56, height: 56, borderRadius: '50%', background: AMB, color: '#fff', fontSize: 48, fontWeight: 900, fontStyle: 'normal', display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${0.9 + 0.1 * Math.sin(f / 5 + i)})` }}>?</div>
            )}
          </div>
        );
      })}
    </div>
  );
};

// ---------- helpers for this video ----------
const tileX = (tiles: string[], i: number, s: number, cx: number) => {
  let x = cx - eqW(tiles, s) / 2;
  for (let k = 0; k < i; k++) x += (OPS.includes(tiles[k]) ? OPW : TW) * s + 10 * s;
  return x + ((OPS.includes(tiles[i]) ? OPW : TW) * s) / 2;
};
/** A tile equation whose first k tiles show at t1 and the rest at t2 (a product shows only when said). */
const SplitEq: React.FC<{ tiles: string[]; k: number; cx: number; y: number; s?: number; t1: number; t2: number; rings?: Record<number, Ring> }> = ({ tiles, k, cx, y, s = 1, t1, t2, rings = {} }) => {
  const left = cx - eqW(tiles, s) / 2;
  const a = tiles.slice(0, k);
  const b = tiles.slice(k);
  const ra: Record<number, Ring> = {};
  const rb: Record<number, Ring> = {};
  for (const [i, r] of Object.entries(rings)) (Number(i) < k ? ra : rb)[Number(i) < k ? Number(i) : Number(i) - k] = r;
  return (
    <>
      <TileEq tiles={a} cx={left + eqW(a, s) / 2} y={y} s={s} start={t1} rings={ra} />
      <TileEq tiles={b} cx={left + eqW(a, s) + 10 * s + eqW(b, s) / 2} y={y} s={s} start={t2} rings={rb} />
    </>
  );
};
const lineEnd = (s: Scene, i: number) => at(s, i, 0.92);

// question card + five value choices (plain values, no A-E labels: A, B, C are the puzzle's digits)
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number; m4?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF, m4 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      In {mk(m1, <Tex tex={T`${AB} \times ${B_} = ${CAB}`} size={sz} />)}, each letter stands for a digit. {mk(m2, 'Different letters stand for different digits')}, and {mk(m3, <>no number starts with <Tex tex="0" size={sz} /></>)}. {mk(m4, 'What is the sum of all possible values')} of <Tex tex={CAB} size={sz} />?
    </div>
  );
};
const CHOICES = ['125', '375', '450', '500', '625'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 3 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 36px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// bars: n copies of AB on the left, "C hundreds" + one AB on the right
const BW = 150, BH = 100, BG = 10;
const BarBox: React.FC<{ x: number; y: number; w: number; start: number; ghost?: boolean; tone: string; soft: string; children: React.ReactNode }> = ({ x, y, w, start, ghost = false, tone, soft, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: BH, boxSizing: 'border-box', borderRadius: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap', fontSize: 52, fontWeight: 900,
      transform: `scale(${Math.min(1, pop(f, start))})`, background: ghost ? 'transparent' : soft, border: `5px ${ghost ? 'dashed' : 'solid'} ${ghost ? '#b5bccd' : tone}`, color: C.ink, opacity: ghost ? 0.45 : 1 }}>
      {ghost ? '' : children}
    </div>
  );
};
const Bars: React.FC<{ n: number; y: number; t: number[]; tEq: number; tBlk: number; tBar: number; rm?: number; x0?: number }> = ({ n, y, t, tEq, tBlk, tBar, rm = INF, x0 = 100 }) => {
  const f = useCurrentFrame();
  const gone = f >= rm;
  const xe = x0 + n * (BW + BG) + 5;
  const xb = xe + 90;
  return (
    <>
      {t.slice(0, n).map((s, i) => (
        <BarBox key={i} x={x0 + i * (BW + BG)} y={y} w={BW} start={s} ghost={gone && i === n - 1} tone={VIO} soft={VT}><Tex tex={AB} size={52} /></BarBox>
      ))}
      {f >= tEq && <div style={{ position: 'absolute', left: xe, top: y + 8, width: 70, textAlign: 'center', fontSize: 80, fontWeight: 900, lineHeight: 1, opacity: ease(f, tEq, 8) }}>=</div>}
      <BarBox x={xb} y={y} w={400} start={tBlk} tone={AMB} soft="rgba(245,159,10,0.16)"><span><span style={{ color: VIO, fontStyle: 'italic' }}>C</span> hundreds</span></BarBox>
      <BarBox x={xb + 410} y={y} w={BW} start={tBar} ghost={gone} tone={VIO} soft={VT}><Tex tex={AB} size={52} /></BarBox>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={140} />
    <ChoiceRow x={60} y={500} size={48} />
    <Countdown scene={scene} seconds={5} x={1600} y={600} tick={TICK} />
  </>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const r = at(scene, 0, 0.3);
  const ring: Ring = [AMB, r];
  return (
    <>
      <TileEq cx={960} y={280} s={1} shimmer rings={{ 0: ring, 1: ring, 6: ring, 7: ring }} />
      <Chip x={960} y={560} center start={at(scene, 0, 0.55)} color={VIO} size={72}>It comes back!</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const pulses = [0.02, 0.2, 0.4, 0.6, 0.74].map((t) => at(scene, 4, t));
  return (
    <>
      <TileEq cx={960} y={270 - 160 * k} s={1 - 0.45 * k} />
      <QCard y={215} w={1800} sz={52} m1={at(scene, 1, 0.15)} m2={at(scene, 2, 0.1)} m3={at(scene, 2, 0.6)} m4={at(scene, 3, 0.1)} />
      <ChoiceRow x={120} y={620} size={64} pulses={pulses} start={at(scene, 2, 0.1)} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const s = 0.9;
  const cx = 960;
  const t1 = at(scene, 0, 0.3), t2 = at(scene, 0, 0.7);
  const pr: Ring = [OK, t1];
  const yy = 600;
  return (
    <>
      <QCard w={1800} sz={48} y={140} />
      <ChoiceRow x={60} y={410} size={48} />
      <TileEq cx={cx} y={yy} s={s} rings={{ 6: pr, 7: pr, 5: [AMB, t2] }} />
      <Label x={(tileX(EQ, 6, s, cx) + tileX(EQ, 7, s, cx)) / 2} y={yy + 150} size={48} color={OK} start={t1}>same two digits</Label>
      <Label x={tileX(EQ, 5, s, cx) - 40} y={yy - 62} size={48} color={AMB} start={t2}>new digit</Label>
    </>
  );
};

// ---------- solution 1: the ones digit ----------
const BX = (i: number) => 170 + i * 160;
const Ones: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L5 = at(scene, 4);
  const lab = at(scene, 0, 0.42);
  const okAt: Record<number, number> = { 0: at(scene, 1, 0.06), 1: at(scene, 1, 0.2), 5: at(scene, 1, 0.5), 6: at(scene, 1, 0.78) };
  const okTxt: Record<number, string> = { 0: '0', 1: '1', 5: '25', 6: '36' };
  const greyAt: Record<number, number> = { 2: at(scene, 2, 0.07), 3: at(scene, 2, 0.14), 4: at(scene, 2, 0.21), 7: at(scene, 2, 0.28), 8: at(scene, 2, 0.35), 9: at(scene, 2, 0.41) };
  const greyRes: Record<number, [string, number]> = { 2: ['4', 0.5], 3: ['9', 0.58], 4: ['6', 0.66], 7: ['9', 0.74], 8: ['4', 0.83], 9: ['1', 0.92] };
  return (
    <>
      <Label x={170} y={190} center={false} size={64} start={lab}><Tex tex={T`${B_} \times ${B_} \text{ ends in } ${B_}`} size={64} /></Label>
      {Array.from({ length: 10 }, (_, d) => {
        const st = at(scene, 0, 0.55 + d * 0.03);
        if (f < st) return null;
        const ok = okAt[d] !== undefined && f >= okAt[d];
        const grey = greyAt[d] !== undefined && f >= greyAt[d];
        const keep = d === 5 || d === 6;
        const dim = f >= L5 ? (keep ? 1 : 0.3) : 1;
        const col = ok ? OK : grey ? '#8d9ab3' : C.ink;
        const big = f >= L5 && keep;
        return (
          <div key={d} style={{ position: 'absolute', left: BX(d), top: 320, width: 140, height: 130, boxSizing: 'border-box', borderRadius: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 88, fontWeight: 900,
            background: ok ? 'rgba(33,196,93,0.14)' : grey ? '#eceff5' : '#fff', color: col, border: `6px solid ${ok ? OK : grey ? '#cfd4e2' : '#cfd4e2'}`, opacity: ease(f, st, 8) * dim, transform: `scale(${big ? 1.1 : 1})`, boxShadow: big ? `0 0 0 8px ${OK}55` : 'none' }}>
            {d}
          </div>
        );
      })}
      {[0, 1, 5, 6].map((d) => (
        <Chip key={d} x={BX(d) + 70} y={470} center start={okAt[d] + 3} color={OK} size={56}>{okTxt[d]}</Chip>
      ))}
      {Object.entries(greyRes).map(([d, [txt, t]]) => (
        <Chip key={d} x={BX(Number(d)) + 70} y={470} center start={at(scene, 2, t)} color="#8d9ab3" size={56}>{txt}</Chip>
      ))}
      <Strike x={BX(0) - 6} y={385} w={152} start={at(scene, 3, 0.2)} />
      <Strike x={BX(1) - 6} y={385} w={152} start={at(scene, 3, 0.6)} />
      <Label x={170} y={585} center={false} size={56} color={RED} start={at(scene, 3, 0.22)}><Tex tex={T`${AB} \times 0 = 0`} size={56} color={RED} /></Label>
      <Label x={170} y={668} center={false} size={56} color={RED} start={at(scene, 3, 0.62)}><Tex tex={T`${AB} \times 1 = ${AB}`} size={56} color={RED} /></Label>
      <Chip x={960} y={680} center start={at(scene, 4, 0.3)} color={OK} size={72}><Tex tex={T`B = 5 \text{ or } 6`} size={72} color="#fff" /></Chip>
    </>
  );
};

// ---------- solution 1: take one AB away ----------
const Take: SceneComponent = ({ scene }) => {
  const L4 = at(scene, 3);
  const rm = at(scene, 1, 0.12);
  return (
    <>
      <TileEq cx={960} y={125} s={0.5} />
      <Chip x={1450} y={110} start={at(scene, 0, 0.05)} color={VIO} size={56}><Tex tex={T`B = 5`} size={56} color="#fff" /></Chip>
      <Win from={0} to={L4}>
        <Bars n={5} y={250} t={[0.22, 0.28, 0.34, 0.4, 0.46].map((t) => at(scene, 0, t))} tEq={at(scene, 0, 0.55)} tBlk={at(scene, 0, 0.62)} tBar={at(scene, 0, 0.82)} rm={rm} />
        <EqSplit x={100} y={400} size={72} parts={[[T`4 \times ${AB}`, at(scene, 1, 0.5)], [T`= ${C_} \times 100`, at(scene, 1, 0.75)]]} />
        <EqSplit x={100} y={520} size={72} parts={[[T`100 \div 4`, at(scene, 2, 0.05)], [T`= 25`, at(scene, 2, 0.4)]]} />
        <EqSplit x={100} y={640} size={72} parts={[[T`${AB} = ${C_} \times`, at(scene, 2, 0.62)], [T`25`, at(scene, 2, 0.8)]]} lastColor={GRN} />
      </Win>
      <Win from={L4} to={INF}>
        <EqSplit x={100} y={230} size={72} parts={[[T`${AB} = ${C_} \times 25`, L4]]} />
        {[['25', 0.08], ['50', 0.27], ['75', 0.42], ['100', 0.62]].map(([v, t], i) => (
          <Chip key={v} x={300 + i * 340} y={400} center start={at(scene, 3, Number(t))} color={VIO} soft size={80}>{v}</Chip>
        ))}
        <Label x={1320} y={548} size={52} color={RED} start={at(scene, 3, 0.75)}>too big</Label>
        <Strike x={560} y={462} w={160} start={at(scene, 3, 0.86)} />
        <Label x={640} y={548} size={52} color={RED} start={at(scene, 3, 0.88)}>ends in 0</Label>
      </Win>
    </>
  );
};

// ---------- solution 1: B = 6 ----------
const Six: SceneComponent = ({ scene }) => (
  <>
    <TileEq cx={960} y={125} s={0.5} />
    <Chip x={1450} y={110} start={at(scene, 0, 0.05)} color={VIO} size={56}><Tex tex={T`B = 6`} size={56} color="#fff" /></Chip>
    <Bars n={6} y={250} t={[0.1, 0.14, 0.18, 0.22, 0.26, 0.3].map((t) => at(scene, 0, t))} tEq={at(scene, 0, 0.34)} tBlk={at(scene, 0, 0.38)} tBar={at(scene, 0, 0.42)} rm={at(scene, 0, 0.5)} />
    <EqSplit x={100} y={400} size={72} parts={[[T`5 \times ${AB}`, at(scene, 0, 0.7)], [T`= ${C_} \times 100`, at(scene, 0, 0.85)]]} />
    <EqSplit x={100} y={540} size={72} parts={[[T`${AB} = ${C_} \times`, at(scene, 1, 0.05)], [T`20`, at(scene, 1, 0.2)]]} />
    <Chip x={100} y={660} start={at(scene, 1, 0.45)} color={RED} soft size={56}>always ends in 0</Chip>
    <Chip x={800} y={660} start={at(scene, 1, 0.6)} color={RED} soft size={56}>never in 6</Chip>
    <Strike x={90} y={580} w={560} start={at(scene, 1, 0.85)} />
  </>
);

// ---------- solution 1: add ----------
const T25 = ['2', '5', '×', '5', '=', '1', '2', '5'];
const T75 = ['7', '5', '×', '5', '=', '3', '7', '5'];
const Add: SceneComponent = ({ scene }) => {
  const end = lineEnd(scene, 3);
  const g1: Ring = [OK, at(scene, 0, 0.8)];
  const g2: Ring = [OK, at(scene, 1, 0.55)];
  return (
    <>
      <SplitEq tiles={T25} k={5} cx={600} y={130} s={0.7} t1={at(scene, 0, 0.2)} t2={at(scene, 0, 0.5)} rings={{ 0: g1, 1: g1, 6: g1, 7: g1 }} />
      <Check x={1080} y={150} start={at(scene, 0, 0.82)}>works</Check>
      <SplitEq tiles={T75} k={5} cx={600} y={290} s={0.7} t1={at(scene, 1, 0.2)} t2={at(scene, 1, 0.42)} rings={{ 0: g2, 1: g2, 6: g2, 7: g2 }} />
      <Check x={1080} y={310} start={at(scene, 1, 0.6)}>works</Check>
      <Chip x={1370} y={292} start={at(scene, 1, 0.8)} color={VIO} soft size={52}>all different</Chip>
      <EqSplit x={960} y={450} center size={96} parts={[[T`125 + 375 =`, at(scene, 2, 0.05)], [T`500`, at(scene, 3, 0.05)]]} lastColor={OK} />
      <ChoiceRow x={140} y={640} size={64} greenAt={end} />
      <Confetti x={1100} y={700} start={end} seed={4} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: tables ----------
const CX = (i: number) => 120 + i * 180;
type Cell = { num: number; prod: number; numAt: number; prodAt: number };
const Table: React.FC<{ y: number; cols: Cell[]; litAt?: number[]; greenAt?: Record<number, number>; dimAt?: number; grey?: boolean }> = ({ y, cols, litAt = [], greenAt = {}, dimAt = INF, grey = false }) => {
  const f = useCurrentFrame();
  return (
    <>
      {cols.map((c, i) => {
        const gr = greenAt[i] !== undefined && f >= greenAt[i];
        const dim = f >= dimAt && !gr ? 0.35 : 1;
        const tone = gr ? OK : grey ? '#b5bccd' : VIO;
        const lit = litAt[i] !== undefined && f >= litAt[i];
        const ps = String(c.prod);
        const lead = ps.slice(0, ps.length - 2);
        const tail = ps.slice(-2);
        return (
          <div key={i}>
            {f >= c.numAt && (
              <div style={{ position: 'absolute', left: CX(i), top: y, width: 170, height: 84, boxSizing: 'border-box', borderRadius: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 60, fontWeight: 900, background: gr ? 'rgba(33,196,93,0.16)' : '#fff', color: grey ? '#8d9ab3' : gr ? OK : VIO, border: `5px solid ${tone}`, opacity: ease(f, c.numAt, 8) * dim }}>{c.num}</div>
            )}
            {f >= c.prodAt && (
              <div style={{ position: 'absolute', left: CX(i), top: y + 96, width: 170, height: 84, boxSizing: 'border-box', borderRadius: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 60, fontWeight: 900, background: gr ? 'rgba(33,196,93,0.16)' : '#fff', color: C.ink, border: `5px solid ${gr ? OK : lit ? AMB : '#cfd4e2'}`, opacity: ease(f, c.prodAt, 8) * dim }}>
                <span style={{ color: grey ? '#8d9ab3' : '#9aa3b5' }}>{lead}</span>
                <span style={{ color: gr ? OK : lit ? AMB : grey ? '#8d9ab3' : C.ink }}>{tail}</span>
              </div>
            )}
          </div>
        );
      })}
    </>
  );
};
const Sol2: SceneComponent = ({ scene }) => {
  const L6 = at(scene, 5);
  const end5 = lineEnd(scene, 5);
  const n1 = [15, 25, 35, 45, 55, 65, 75, 85, 95];
  const n2 = [16, 26, 36, 46, 56, 66, 76, 86, 96];
  const first: [number, number][] = [[0.2, 0.42], [0.62, 0.85]];
  const cols1: Cell[] = n1.map((n, i) => {
    if (i < 2) return { num: n, prod: n * 5, numAt: at(scene, 1, first[i][0]), prodAt: at(scene, 1, first[i][1]) };
    return { num: n, prod: n * 5, numAt: at(scene, 2, 0.02 + (i - 2) * 0.035), prodAt: at(scene, 2, 0.04 + (i - 2) * 0.035) };
  });
  const lit1 = n1.map((n, i) => ((n * 5) % 100 === 75 ? at(scene, 2, 0.63) : at(scene, 2, 0.8)));
  const cols2: Cell[] = n2.map((n, i) => {
    if (i === 0) return { num: n, prod: n * 6, numAt: at(scene, 4, 0.14), prodAt: at(scene, 4, 0.28) };
    if (i === 1) return { num: n, prod: n * 6, numAt: at(scene, 4, 0.38), prodAt: at(scene, 4, 0.52) };
    return { num: n, prod: n * 6, numAt: at(scene, 4, 0.6 + (i - 2) * 0.025), prodAt: at(scene, 4, 0.62 + (i - 2) * 0.025) };
  });
  return (
    <>
      <Chip x={960} y={340} center start={at(scene, 0, 0.3)} end={at(scene, 1, 0.1)} color={OK} size={80}><Tex tex={T`B = 5 \text{ or } 6`} size={80} color="#fff" /></Chip>
      <Win from={0} to={L6}>
        <Chip x={120} y={165} start={at(scene, 1, 0.02)} color={VIO} size={56}>× 5</Chip>
        <Chip x={640} y={165} start={at(scene, 2, 0.12)} color={AMB} soft size={52}>number +10</Chip>
        <Chip x={1080} y={165} start={at(scene, 2, 0.28)} color={AMB} soft size={52}>product +50</Chip>
        <Table y={285} cols={cols1} litAt={lit1} greenAt={{ 1: at(scene, 3, 0.38), 6: at(scene, 3, 0.68) }} dimAt={at(scene, 3, 0.72)} />
        <Chip x={120} y={478} start={at(scene, 4, 0.02)} color={RED} soft size={56}>× 6</Chip>
        <Table y={590} cols={cols2} grey />
        <Label x={1500} y={507} size={56} color={RED} start={at(scene, 4, 0.86)}>none come back</Label>
      </Win>
      <EqSplit x={960} y={330} center size={100} parts={[[T`125 + 375 =`, at(scene, 5, 0.05)], [T`500`, at(scene, 5, 0.45)]]} lastColor={OK} />
      <Chip x={960} y={560} center start={at(scene, 6, 0.5)} color={VIO} soft size={64}>Few numbers left? Test them.</Chip>
      <Chime start={end5} />
    </>
  );
};

// ---------- traps ----------
const TCard: React.FC<{ i: number; start: number; num: string; children?: React.ReactNode }> = ({ i, start, num, children }) => (
  <>
    <Card x={100 + i * 430} y={180} w={400} h={440} start={start} color={RED} />
    <Label x={300 + i * 430} y={210} size={96} weight={900} start={start}>{num}</Label>
    {children}
  </>
);
const Traps: SceneComponent = ({ scene }) => {
  const c3 = at(scene, 2, 0.15);
  return (
    <>
      <TCard i={0} start={at(scene, 0, 0.05)} num="125"><Label x={300} y={400} size={52} color={RED} start={at(scene, 0, 0.5)} w={340}>only the first value</Label></TCard>
      <TCard i={1} start={at(scene, 1, 0.05)} num="375"><Label x={730} y={400} size={52} color={RED} start={at(scene, 1, 0.45)} w={340}>only the second</Label></TCard>
      <TCard i={2} start={c3} num="625">
        <Label x={1160} y={380} size={64} start={at(scene, 2, 0.35)}><Tex tex={T`25 \times 25`} size={64} /></Label>
        <Strike x={1195} y={415} w={95} start={at(scene, 2, 0.7)} />
        <Label x={1160} y={500} size={48} color={RED} start={at(scene, 2, 0.7)}>not × B</Label>
      </TCard>
      <TCard i={3} start={at(scene, 3, 0.05)} num="450">
        <Label x={1590} y={400} size={64} start={at(scene, 3, 0.35)}><Tex tex={T`125 + 325`} size={64} /></Label>
      </TCard>
      <EqSplit x={960} y={660} center size={72} parts={[[T`325 =`, at(scene, 4, 0.05)], [T`5 \times`, at(scene, 4, 0.28)], [T`65`, at(scene, 4, 0.4)]]} />
      <Chip x={600} y={770} center start={at(scene, 4, 0.62)} color={RED} soft size={56}>ends in 25</Chip>
      <Chip x={1260} y={770} center start={at(scene, 4, 0.8)} color={RED} size={56}>not 65</Chip>
    </>
  );
};

// ---------- variant ----------
const EQ6 = ['A', 'B', '×', '6', '=', 'C', 'A', 'B'];
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={175} start={0} color={GRN} size={56}>Your turn!</Chip>
    <TileEq tiles={EQ6} cx={960} y={300} s={1} />
    <Label x={960} y={490} start={at(scene, 0, 0.45)}>Different letters, different digits. No number starts with 0.</Label>
    <Chip x={960} y={580} center start={at(scene, 0, 0.7)} color={VIO} soft size={64}>a letter may be 6</Chip>
    <Chip x={960} y={715} center start={at(scene, 1, 0.1)} color={VIO} size={64}>How many values of <Tex tex={T`\overline{CAB}`} size={64} color="#fff" />?</Chip>
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={175} start={0} color={GRN} size={56}>Your turn!</Chip>
    <TileEq tiles={EQ6} cx={640} y={300} s={0.7} />
    <Chip x={640} y={460} center start={0} color={VIO} soft size={56}>a letter may be 6</Chip>
    <Chip x={640} y={580} center start={0} color={VIO} size={56}>How many values of <Tex tex={T`\overline{CAB}`} size={56} color="#fff" />?</Chip>
    <Label x={640} y={715} start={0}>Different letters, different digits.</Label>
    <Label x={640} y={780} start={0}>No number starts with 0.</Label>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L5 = at(scene, 4), L6 = at(scene, 5);
  const end = lineEnd(scene, 5);
  const xs = [300, 620, 940, 1260];
  const prods = ['120', '240', '360', '480'];
  return (
    <>
      <TileEq tiles={EQ6} cx={960} y={100} s={0.5} />
      <Win from={0} to={L2}>
        <Bars n={6} y={250} t={[0, 4, 8, 12, 16, 20].map((d) => d)} tEq={24} tBlk={28} tBar={32} rm={at(scene, 0, 0.12)} />
        <EqSplit x={100} y={420} size={72} parts={[[T`5 \times ${AB}`, at(scene, 0, 0.5)], [T`= ${C_} \times 100`, at(scene, 0, 0.75)]]} />
      </Win>
      <Win from={L2} to={INF}>
        <EqSplit x={100} y={210} size={72} parts={[[T`${AB} = ${C_} \times 20`, L2 + 4]]} />
        {['20', '40', '60', '80', '100'].map((v, i) => (
          <Chip key={v} x={300 + i * 320} y={330} center start={at(scene, 1, [0.32, 0.45, 0.57, 0.68, 0.84][i])} color={i === 4 ? RED : VIO} soft size={72}>{v}</Chip>
        ))}
        <Label x={1580} y={462} size={52} color={RED} start={at(scene, 1, 0.9)}>too big</Label>
        <Label x={100} y={450} center={false} size={56} color={C.ink} start={at(scene, 2, 0.05)}>× 6</Label>
        {prods.map((p, i) => (
          <Chip key={p} x={xs[i]} y={510} center start={at(scene, 2, [0.35, 0.5, 0.65, 0.82][i])} color={OK} size={72}>{p}</Chip>
        ))}
        <Chip x={240} y={660} center start={at(scene, 3, 0.1)} end={L5} color={VIO} soft size={56}><Tex tex={T`${B_} = 0`} size={56} color={VIO} /></Chip>
        <Chip x={640} y={660} center start={at(scene, 3, 0.4)} end={L5} color={OK} soft size={56}>B is not in front</Chip>
        <Chip x={1220} y={660} center start={at(scene, 3, 0.78)} end={L5} color={VIO} soft size={56}>all letters different</Chip>
      </Win>
      <Confetti x={1620} y={700} start={L6} seed={9} />
      <Badge x={1620} y={720} value="4" sub="values" start={L6} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const t = (k: number) => at(scene, 0, k);
  return (
    <>
      <Card x={160} y={230} w={1600} h={190} start={t(0.05)} color={GRN} />
      <EqSplit x={960} y={270} center size={84} end={t(0.62) + 7} parts={[[CAB, t(0.08)], [T`= ${C_} \times 100 + ${AB}`, t(0.25)]]} />
      <EqSplit x={960} y={270} center size={84} parts={[[T`${CAB} - ${AB} = ${C_} \times 100`, t(0.62) + 8]]} />
      <Label x={960} y={500} size={64} color={OK} start={t(0.8)}>only the hundreds are left</Label>
      <Chip x={960} y={640} center start={at(scene, 1, 0.1)} end={at(scene, 1, 0.5)} color={VIO} soft size={64}>Hunt for more numbers!</Chip>
      <SignOff start={at(scene, 1, 0.5)} text="Happy multiplying!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-ones': Ones,
  'sol1-take': Take,
  'sol1-six': Six,
  'sol1-add': Add,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the tile equation with a "?" on every tile. No numbers, no answer.
const ThumbTile: React.FC<{ t: string }> = ({ t }) => (
  <div style={{ position: 'relative', width: 120, height: 150, boxSizing: 'border-box', borderRadius: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 104, fontWeight: 900, fontStyle: 'italic', background: VT, color: VIO, border: `7px solid ${VIO}` }}>
    {t}
    <div style={{ position: 'absolute', right: -16, top: -24, width: 60, height: 60, borderRadius: '50%', background: AMB, color: '#fff', fontSize: 48, fontWeight: 900, fontStyle: 'normal', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>?</div>
  </div>
);
const ThumbOp: React.FC<{ t: string }> = ({ t }) => <div style={{ fontSize: 100, fontWeight: 900, color: C.ink, width: 80, textAlign: 'center', lineHeight: 1 }}>{t}</div>;
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['It Comes', <span key="u" style={{ color: RED }}>Back?</span>]}>
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 36 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <ThumbTile t="A" /><ThumbTile t="B" /><ThumbOp t="×" /><ThumbTile t="B" />
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <ThumbOp t="=" /><ThumbTile t="C" /><ThumbTile t="A" /><ThumbTile t="B" />
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
