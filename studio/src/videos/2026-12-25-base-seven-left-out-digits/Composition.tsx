import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-25-base-seven-left-out-digits';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GRN = '#0cc281';
const ORG = '#f59e0b';
const PUR = C.violet;
const RED = C.red;
const OK = C.green;
const GREY = '#c9cdd8';

type Kind = 'used' | 'left' | 'plain' | 'lit';

// ---------- small pieces ----------
/** A digit tile centred at (x, y). 0 is always orange + dashed; used = green border; left out = grey, dashed. */
const Tile: React.FC<{ x: number; y: number; d: number | string; s?: number; kind?: Kind; o?: number; fs?: number }> = ({ x, y, d, s = 110, kind = 'plain', o = 1, fs }) => {
  if (o <= 0) return null;
  const zero = d === 0;
  const stroke = zero ? ORG : kind === 'used' ? GRN : kind === 'left' ? GREY : kind === 'lit' ? GRN : C.line;
  const dash = zero || kind === 'left' ? '12 8' : undefined;
  const fill = kind === 'lit' ? 'rgba(12,194,129,0.16)' : C.card;
  const color = zero ? ORG : kind === 'left' ? C.muted : C.ink;
  return (
    <g opacity={o}>
      <rect x={x - s / 2} y={y - s / 2} width={s} height={s} rx={s * 0.2} fill={fill} stroke={stroke} strokeWidth={zero || kind !== 'plain' ? 7 : 4} strokeDasharray={dash} />
      <text x={x} y={y + 2} fill={color} fontFamily={NUNITO} fontWeight={900} fontSize={fs ?? s * 0.62} textAnchor="middle" dominantBaseline="central">{d}</text>
    </g>
  );
};

const Lbl: React.FC<{ x: number; y: number; text: string; color?: string; size?: number; o?: number }> = ({ x, y, text, color = C.ink, size = 48, o = 1 }) =>
  o <= 0 ? null : (
    <text x={x} y={y} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={9} strokeLinejoin="round">
      {text}
    </text>
  );

const Tag: React.FC<{ x: number; y: number; text: string; bg: string; size?: number; o?: number }> = ({ x, y, text, bg, size = 40, o = 1 }) => {
  if (o <= 0) return null;
  const w = text.length * size * 0.56 + 40;
  const h = size * 1.3;
  return (
    <g opacity={o}>
      <rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx={h / 2} fill={bg} />
      <text x={x} y={y + 2} fill="#fff" fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central">{text}</text>
    </g>
  );
};

const Cross: React.FC<{ x: number; y: number; s?: number; o?: number }> = ({ x, y, s = 70, o = 1 }) =>
  o <= 0 ? null : (
    <g opacity={o} stroke={RED} strokeWidth={14} strokeLinecap="round">
      <line x1={x - s / 2} y1={y - s / 2} x2={x + s / 2} y2={y + s / 2} />
      <line x1={x + s / 2} y1={y - s / 2} x2={x - s / 2} y2={y + s / 2} />
    </g>
  );

const TickMark: React.FC<{ s?: number; o?: number; color?: string }> = ({ s = 56, o = 1, color = OK }) => (
  <svg width={s} height={s} viewBox="0 0 20 20" style={{ opacity: o, flex: 'none' }}><path d="M3 11L8 16L17 4" stroke={color} strokeWidth={3.6} strokeLinecap="round" strokeLinejoin="round" fill="none" /></svg>
);

const win = (f: number, a: number, b?: number) => ease(f, a, 10) * (b === undefined ? 1 : 1 - ease(f, b, 10));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const pulse = (f: number, a: number, b: number) => ease(f, a, 8) * (1 - ease(f, b, 8));

/** One equation row; each part is [tex, startFrame] so "= 24" can wait for its word. */
const Eq: React.FC<{ x: number; y: number; parts: [string, number][]; size?: number; color?: string; out?: number; center?: boolean }> = ({ x, y, parts, size = 54, color = C.ink, out, center }) => {
  const f = useCurrentFrame();
  const o = out === undefined ? 1 : 1 - ease(f, out, 10);
  if (o <= 0 || f < parts[0][1]) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', opacity: o, transform: center ? 'translateX(-50%)' : undefined }}>
      {parts.map(([t, s], i) => (
        <div key={i} style={fadeUp(f, s)}>
          <Tex tex={t} size={size} color={color} />
        </div>
      ))}
    </div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; start: number; out?: number; border?: string; size?: number; children: React.ReactNode }> = ({ x, y, w, start, out, border, size = 46, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 30px', fontSize: size, fontWeight: 700, lineHeight: 1.35, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', border: border ? `7px solid ${border}` : undefined, transform: s.transform, opacity: o }}>
      {children}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; color: string; out?: number; size?: number; children: React.ReactNode }> = ({ x, y, start, color, out, size = 42, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', transform: s.transform, opacity: o }}>
      {children}
    </div>
  );
};

/** A bordered row card with a tick / cross on the right. */
const MarkCard: React.FC<{ x: number; y: number; start: number; mark: 'X' | 'V'; mstart: number; w?: number; size?: number; out?: number; children: React.ReactNode }> = ({ x, y, start, mark, mstart, w, size = 56, out, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  const col = mark === 'X' ? RED : OK;
  const m = ease(f, mstart, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', border: `7px solid ${col}`, background: C.card, borderRadius: 28, padding: '6px 30px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 20, transform: s.transform, opacity: o }}>
      <span>{children}</span>
      {mark === 'X' ? (
        <svg width={size * 0.9} height={size * 0.9} viewBox="0 0 20 20" style={{ opacity: m }}><path d="M3 3L17 17M17 3L3 17" stroke={RED} strokeWidth={3.6} strokeLinecap="round" fill="none" /></svg>
      ) : (
        <TickMark s={size * 0.9} o={m} />
      )}
    </div>
  );
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number; h?: number }> = ({ x, y, value, start, h = 240 }) => {
  const f = useCurrentFrame();
  const sc = pop(f, start);
  if (sc <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, height: h, minWidth: h * 1.08, padding: '0 44px', boxSizing: 'border-box', borderRadius: h / 4, background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap', fontSize: value.length > 3 ? h * 0.36 : h * 0.5, fontWeight: 900, transform: `translate(-50%, -50%) scale(${sc})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>
      {value}
    </div>
  );
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const CH = ['72', '126', '144', '168', '288'];
const ChoiceRow: React.FC<{ x: number; y: number; start: number; hi?: number; hs?: number; size?: number }> = ({ x, y, start, hi, hs = 0, size = 52 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 16 }}>
      {CH.map((c, i) => {
        const on = i === hi ? ease(f, hs, 10) : 0;
        return (
          <div key={i} style={{ ...fadeUp(f, start + i * 6, 10), background: on > 0 ? OK : C.card, color: on > 0 ? '#fff' : C.ink, borderRadius: 18, padding: '6px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}>
            <span style={{ opacity: 0.7, fontSize: size * 0.7, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

const T = (s: string, size = 46) => <Tex tex={s} size={size} />;

// ---------- digit strip 0..n (centre cy, tile s) ----------
const STRIP_X = (i: number, cx = 960, p = 130, n = 7) => cx + (i - (n - 1) / 2) * p;
const Strip: React.FC<{ cy: number; n?: number; s?: number; p?: number; cx?: number; o?: number; lift?: number[]; liftAt?: number; sink?: number[]; sinkAt?: number | number[]; riseAt?: number[]; used?: number[]; left?: number[] }> = ({
  cy, n = 7, s = 110, p = 130, cx = 960, o = 1, lift = [], liftAt = 0, sink = [], sinkAt = 0, riseAt, used = [], left = [],
}) => {
  const f = useCurrentFrame();
  return (
    <g opacity={o}>
      {range(n).map((d) => {
        const li = lift.includes(d) ? ease(f, liftAt, 10) : 0;
        const si = sink.includes(d) ? ease(f, Array.isArray(sinkAt) ? sinkAt[sink.indexOf(d)] : sinkAt, 12) * (riseAt ? 1 - ease(f, riseAt[sink.indexOf(d)], 12) : 1) : 0;
        const kind: Kind = si > 0.3 || left.includes(d) ? 'left' : used.includes(d) ? 'used' : 'plain';
        return <Tile key={d} x={STRIP_X(d, cx, p, n)} y={cy - 28 * li + 50 * si} d={d} s={s} kind={kind} />;
      })}
    </g>
  );
};

// ---------- set rows ----------
const ROW0 = 150;
const ROWP = 90;
const SetRow: React.FC<{ i: number; set: number[]; start: number; sum?: number; out?: number; glow?: number; kind?: 'sum' | 'left'; x?: number; dim?: number }> = ({ i, set, start, sum, out, glow = 0, kind = 'sum', x = 100, dim = 0 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (out === undefined ? 1 : 1 - ease(f, out, 10)) * (1 - 0.65 * dim);
  const y = ROW0 + i * ROWP;
  return (
    <g>
      {glow > 0 && <rect x={x - 20} y={y - 38} width={760} height={76} rx={20} fill={kind === 'left' ? 'rgba(138,145,160,0.25)' : 'rgba(12,194,129,0.22)'} opacity={glow} />}
      {sum !== undefined && <rect x={x - 12} y={y - 32} width={0} height={0} />}
      <text x={x + 10} y={y + 2} fontFamily={NUNITO} fontWeight={900} fontSize={56} fill={kind === 'left' ? C.muted : C.ink} opacity={o} dominantBaseline="central">
        {`{${set.join(', ')}}`}
      </text>
      {sum !== undefined && <Tag x={x + 520} y={y} text={`sum ${sum}`} bg={kind === 'left' ? '#9aa1b2' : PUR} size={48} o={o} />}
    </g>
  );
};
const SlotRow: React.FC<{ i: number; start: number; sum: number }> = ({ i, start, sum }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10);
  const y = ROW0 + i * ROWP;
  return (
    <g opacity={o}>
      <rect x={90} y={y - 32} width={420} height={64} rx={18} fill="none" stroke={GREY} strokeWidth={5} strokeDasharray="12 9" />
      <Tag x={620} y={y} text={`sum ${sum}`} bg={PUR} size={48} />
    </g>
  );
};

// ---------- the 4 place slots ----------
const SX = (i: number) => 700 + i * 160;

// ======================= scenes =======================
const ORD = [[1, 2, 4, 5], [5, 4, 2, 1], [2, 5, 1, 4]];
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const TX = (slot: number) => 200 + slot * 160;
  const e1 = ease(f, c(1, 0.35), 18);
  const e2 = ease(f, c(1, 0.65), 18);
  return (
    <>
      <Eq x={900} y={170} parts={[['1245_7 = 6 \\times 79', c(1, 0.05)]]} size={56} />
      <Eq x={900} y={330} parts={[['5421_7 = 6 \\times 321', c(1, 0.4)]]} size={56} />
      <Eq x={900} y={490} parts={[['2514_7 = 6 \\times 157', c(1, 0.7)]]} size={56} />
      <div style={{ position: 'absolute', left: 1740, top: 150, opacity: ease(f, c(1, 0.2), 8) }}><TickMark s={70} /></div>
      <div style={{ position: 'absolute', left: 1740, top: 310, opacity: ease(f, c(1, 0.55), 8) }}><TickMark s={70} /></div>
      <div style={{ position: 'absolute', left: 1740, top: 470, opacity: ease(f, c(1, 0.85), 8) }}><TickMark s={70} /></div>
      <Stage>
        {[1, 2, 4, 5].map((d, k) => {
          const a = ORD[0].indexOf(d), b = ORD[1].indexOf(d), z = ORD[2].indexOf(d);
          const x = e2 > 0 ? lerp(TX(b), TX(z), e2) : lerp(TX(a), TX(b), e1);
          const arc = e2 > 0 ? Math.sin(Math.PI * e2) : Math.sin(Math.PI * e1);
          return <Tile key={d} x={x} y={430 - (70 + 30 * k) * arc} d={d} s={130} kind="plain" />;
        })}
        <Tag x={420} y={620} text="base 7" bg={PUR} size={52} />
      </Stage>
    </>
  );
};

const QUESTION = (
  <>
    How many <b>four-digit base-7 numbers</b> have <b>four different digits</b> and are <b>divisible by 6</b>?
  </>
);
const Question: SceneComponent = ({ scene }) => {
  const c = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Card x={120} y={130} w={1680} start={4} size={58}>
        How many <Mark on={c(0, 0.5)}>four-digit base-7 numbers</Mark> have <Mark on={c(1, 0.1)}>four different digits</Mark> and are <Mark on={c(1, 0.5)}>divisible by 6</Mark>?
      </Card>
      <ChoiceRow x={120} y={460} start={8} size={80} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const PV = ['343', '49', '7', '1'];
  const dig = [1, 2, 4, 5];
  return (
    <>
      <Eq x={420} y={660} parts={[['343 + 2 \\times 49 + 4 \\times 7 + 5', c(1, 0.35)]]} size={54} />
      <Eq x={420} y={750} parts={[['= 343 + 98 + 28 + 5 = 474', c(1, 0.65)]]} size={54} />
      <Eq x={1260} y={410} parts={[['474 = 6 \\times 79', c(2, 0.15)]]} size={54} />
      <div style={{ position: 'absolute', left: 1260, top: 500, fontSize: 52, fontWeight: 800, display: 'flex', gap: 14, alignItems: 'center', ...fadeUp(f, c(2, 0.55)) }}>all different <TickMark s={56} /></div>
      <div style={{ position: 'absolute', left: 1630, top: 405, ...fadeUp(f, c(2, 0.4)) }}><TickMark s={64} /></div>
      <Stage>
        <Strip cy={170} used={dig.filter((d) => f > c(1, 0.1))} />
        {range(4).map((i) => {
          const o = ease(f, c(0, 0.5 + 0.1 * i), 10);
          const drop = ease(f, c(1, 0.08 + 0.1 * i), 14);
          return (
            <g key={i}>
              <rect x={SX(i) - 65} y={405} width={130} height={130} rx={26} fill="none" stroke={GREY} strokeWidth={5} strokeDasharray="12 9" opacity={o} />
              <Lbl x={SX(i)} y={350} text={PV[i]} color={PUR} size={52} o={o} />
              {i < 3 && (
                <g opacity={ease(f, c(0, 0.75 + 0.05 * i), 10)}>
                  <line x1={SX(i) + 140} y1={590} x2={SX(i) + 30} y2={590} stroke={GRN} strokeWidth={8} strokeLinecap="round" />
                  <path d={`M ${SX(i) + 30} 590 l 22 -14 v 28 z`} fill={GRN} />
                  <Lbl x={SX(i) + 85} y={630} text="×7" color={GRN} size={46} />
                </g>
              )}
              <Tile x={SX(i)} y={470 - 280 * (1 - drop)} d={dig[i]} kind="used" s={118} o={drop} />
            </g>
          );
        })}
      </Stage>
    </>
  );
};

const PauseCommon: React.FC<{ scene: Scene; children: React.ReactNode }> = ({ scene, children }) => (
  <>
    {children}
    <Countdown scene={scene} seconds={5} x={1390} y={570} tick={TICK} />
  </>
);
const Pause1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <PauseCommon scene={scene}>
      <div style={{ position: 'absolute', left: 100, top: 110, width: 1100, fontSize: 52, fontWeight: 800, lineHeight: 1.3, ...fadeUp(f, 6) }}>{QUESTION}</div>
      <ChoiceRow x={100} y={400} start={10} size={52} />
      <Stage>
        {[1, 2, 4, 5].map((d, i) => <Tile key={d} x={260 + i * 150} y={640} d={d} s={110} kind="plain" o={ease(f, 12, 10)} />)}
        <Tag x={890} y={640} text="base 7" bg={PUR} size={44} o={ease(f, 12, 10)} />
      </Stage>
    </PauseCommon>
  );
};

const Rule: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const DX = (k: number) => 130 + k * 62;
  const DY = (r: number) => 150 + r * 62;
  const row = win(f, 4, c(1, 0));
  const sq = win(f, c(1, 0), c(2, 0));
  const six = ease(f, c(0, 0.55), 14);
  const dotsEl = (
    <Stage>
      {/* line 0: a row of seven */}
      {range(7).map((k) => (
        <circle key={k} cx={DX(k)} cy={330} r={22} fill={k === 6 ? GRN : PUR} opacity={row * (k < 6 ? 1 - 0.65 * six : 1)} />
      ))}
      <rect x={DX(0) - 34} y={330 - 36} width={DX(5) - DX(0) + 68} height={72} rx={36} fill="none" stroke={PUR} strokeWidth={7} opacity={row * ease(f, c(0, 0.4), 10) * (1 - 0.5 * six)} />
      {/* line 1: a 7 x 7 square */}
      {range(49).map((n) => {
        const r = Math.floor(n / 7), k = n % 7;
        const last = n === 48;
        const fade = ease(f, c(1, 0.35 + 0.012 * n), 10);
        return <circle key={n} cx={DX(k)} cy={DY(r) + 100} r={20} fill={last ? GRN : PUR} opacity={sq * (last ? 1 : 1 - 0.7 * fade)} />;
      })}
    </Stage>
  );
  // line 3: four bundles of 7
  const bund = win(f, c(3, 0), undefined);
  const slotsO = ease(f, c(3, 0.55), 12);
  const PV = ['343', '49', '7', '1'];
  return (
    <>
      {dotsEl}
      <Eq x={800} y={150} parts={[['7 = 6 + 1', c(0, 0.6)]]} size={60} out={c(1, 0)} />
      <Eq x={800} y={150} parts={[['49 = 48 + 1', c(1, 0.45)]]} size={60} out={c(3, 0)} />
      <Eq x={800} y={240} parts={[['48 = 6 \\times 8', c(1, 0.65)]]} size={56} out={c(3, 0)} />
      <Eq x={800} y={350} parts={[['343 = 342 + 1', c(2, 0.45)]]} size={60} out={c(3, 0)} />
      <Eq x={800} y={440} parts={[['342 = 6 \\times 57', c(2, 0.7)]]} size={56} out={c(3, 0)} />
      <Stage>
        {range(4).map((b) => range(7).map((k) => (
          <circle key={`${b}-${k}`} cx={DX(k)} cy={DY(b) + 20} r={20} fill={k === 6 ? GRN : GREY} opacity={bund * (k === 6 ? 1 : 1) * ease(f, c(3, 0.05 + 0.08 * b), 10)} />
        )))}
        {range(4).map((b) => (
          <circle key={`g${b}`} cx={DX(6)} cy={DY(b) + 20} r={20 + 10 * pulse(f, c(3, 0.45), c(3, 0.6))} fill="none" stroke={GRN} strokeWidth={7} opacity={bund * ease(f, c(3, 0.4), 8)} />
        ))}
        {range(4).map((i) => (
          <g key={i} opacity={slotsO}>
            <rect x={950 + i * 220 - 80} y={500} width={160} height={110} rx={24} fill={C.card} stroke={GREY} strokeWidth={5} strokeDasharray="12 9" />
            <Lbl x={950 + i * 220} y={450} text={PV[i]} color={PUR} size={52} />
            <Lbl x={950 + i * 220} y={555} text="4" color={GRN} size={64} o={ease(f, c(3, 0.7 + 0.04 * i), 8)} />
            <Lbl x={950 + i * 220} y={668} text="leaves 4" color={GRN} size={48} o={ease(f, c(3, 0.7 + 0.04 * i), 8)} />
          </g>
        ))}
      </Stage>
      <Eq x={800} y={150} parts={[['4 \\times 7 = 4 \\times 6 + 4', c(3, 0.3)]]} size={58} />
    </>
  );
};

const Rule2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const dig = [1, 2, 4, 5];
  const PV = ['343', '49', '7', '1'];
  // line 2: tiles swap places while the sum row stays
  const e1 = ease(f, c(2, 0.45), 16);
  const e2 = ease(f, c(2, 0.7), 16);
  const SXX = (i: number) => 640 + i * 190;
  const slotOf = (d: number) => {
    const a = ORD[0].indexOf(d), b = ORD[1].indexOf(d), z = ORD[2].indexOf(d);
    return e2 > 0 ? lerp(b, z, e2) : lerp(a, b, e1);
  };
  const left = ease(f, c(0, 0.3), 16);
  const slide = ease(f, c(0, 0.65), 18);
  return (
    <>
      <Card x={210} y={125} w={1500} start={c(1, 0.1)} border={PUR} size={50}>
        <div style={{ textAlign: 'center' }}>in base 7:<br />a number is divisible by 6 ⇔ its digit sum is divisible by 6</div>
      </Card>
      <Eq x={960} y={760} center parts={[['1 + 2 + 4 + 5 = 12 = 6 \\times 2', c(2, 0.1)]]} size={60} />
      <Stage>
        {range(4).map((i) => <Lbl key={i} x={SXX(i)} y={370} text={PV[i]} color={PUR} size={48} o={ease(f, 6, 10) * (1 - ease(f, c(1, 0), 10) * 0.5)} />)}
        {range(4).map((i) => <rect key={i} x={SXX(i) - 65} y={410} width={130} height={130} rx={26} fill="none" stroke={GREY} strokeWidth={5} strokeDasharray="12 9" />)}
        {dig.map((d) => (
          <Tile key={d} x={SXX(slotOf(d))} y={475 - 80 * Math.sin(Math.PI * (e2 > 0 && e2 < 1 ? e2 : e1 > 0 && e1 < 1 ? e1 : 0))} d={d} s={118} kind="used" />
        ))}
        {dig.map((d, i) => {
          const x = lerp(SXX(i), 640 + i * 150 + 0, slide);
          const y = lerp(475, 630, left);
          return <Tile key={`l${d}`} x={x} y={y} d={d} s={96} kind="plain" o={left} />;
        })}
        {[0, 1, 2].map((i) => <Lbl key={i} x={640 + i * 150 + 75} y={630} text="+" size={64} color={C.muted} o={slide} />)}
      </Stage>
    </>
  );
};

const NumLine: React.FC<{ y: number; f: number; t6: number; t18: number; t12: number }> = ({ y, f, t6, t18, t12 }) => {
  const X = (v: number) => 560 + (v - 6) * 66.7;
  const p = pulse(f, t12, t12 + 40);
  return (
    <g>
      <line x1={X(5)} y1={y} x2={X(19)} y2={y} stroke={GREY} strokeWidth={8} strokeLinecap="round" opacity={ease(f, t6 - 6, 10)} />
      {[6, 12, 18].map((v) => <circle key={v} cx={X(v)} cy={y} r={16} fill={v === 12 ? ORG : GRN} opacity={ease(f, t6 - 6, 10)} />)}
      {[6, 12, 18].map((v) => <Lbl key={v} x={X(v)} y={y + 56} text={String(v)} size={52} o={ease(f, t6 - 6, 10)} />)}
      <Tag x={X(6)} y={y - 56} text="1 set" bg={GRN} size={40} o={ease(f, t6, 10)} />
      <Tag x={X(18)} y={y - 56} text="1 set" bg={GRN} size={40} o={ease(f, t18, 10)} />
      <Lbl x={X(12)} y={y - 62} text="?" color={ORG} size={90 + 24 * p} o={ease(f, t12, 10)} />
    </g>
  );
};

const Sums: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Card x={560} y={335} w={800} start={c(0, 0.55)} border={PUR} size={50}>
        <div style={{ textAlign: 'center' }}>digit sum: a multiple of 6</div>
      </Card>
      <Eq x={960} y={450} center parts={[['0 + 1 + 2 + 3 = 6', c(1, 0.6)]]} size={58} />
      <Eq x={960} y={525} center parts={[['3 + 4 + 5 + 6 = 18', c(2, 0.6)]]} size={58} />
      <Stage>
        <g>
          {range(7).map((d) => {
            const l1 = d <= 3 ? ease(f, c(1, 0.1), 10) * (1 - ease(f, c(2, 0), 10)) : 0;
            const l2 = d >= 3 ? ease(f, c(2, 0.1), 10) : 0;
            const li = Math.max(l1, l2);
            return <Tile key={d} x={STRIP_X(d)} y={215 - 26 * li} d={d} kind={li > 0.3 ? 'used' : 'plain'} />;
          })}
        </g>
        <NumLine y={735} f={f} t6={c(3, 0.25)} t18={c(3, 0.4)} t12={c(3, 0.6)} />
      </Stage>
    </>
  );
};

const SETS12: number[][] = [[0, 1, 5, 6], [0, 2, 4, 6], [0, 3, 4, 5], [1, 2, 3, 6], [1, 2, 4, 5]];
const Twelve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const st = [c(1, 0.6), c(1, 0.85), c(2, 0.78), c(3, 0.62), c(3, 0.88)];
  const W = (l: number) => c(l + 1, 0);
  return (
    <>
      <Eq x={1000} y={180} parts={[['0 + ? + ? + ? = 12', c(0, 0.5)]]} size={58} out={W(0)} />
      <Eq x={1000} y={180} parts={[['6 + 6 = 12', c(1, 0.35)]]} size={58} out={W(1)} />
      <Eq x={1000} y={180} parts={[['2 + 4 + 5 = 11', c(2, 0.3)]]} size={58} out={W(2)} />
      <Chip x={1000} y={280} start={c(2, 0.45)} color={RED} out={W(2)}>too small</Chip>
      <Eq x={1000} y={180} parts={[['1 + 2 + 9 = 12', c(3, 0.3)]]} size={58} out={W(3)} />
      <Eq x={1000} y={180} parts={[['1 + 3 + 4 + 5 = 13', c(4, 0.15)]]} size={58} />
      <Chip x={1000} y={280} start={c(4, 0.3)} color={RED}>too big</Chip>
      <Stage>
        <SetRow i={0} set={[0, 1, 2, 3]} start={4} sum={6} />
        <SetRow i={6} set={[3, 4, 5, 6]} start={4} sum={18} />
        {range(5).map((k) => <SlotRow key={k} i={k + 1} start={4} sum={12} />)}
        {SETS12.map((s, k) => <SetRow key={k} i={k + 1} set={s} start={st[k]} sum={12} />)}
      </Stage>
      <Badge x={1500} y={620} value="7 sets" start={c(4, 0.8)} h={200} />
    </>
  );
};

const Orders: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const SXO = (i: number) => 540 + i * 190;
  const A = [1, 2, 4, 5];
  const B = [0, 1, 5, 6];
  const w0 = (1 - ease(f, c(1, 0), 10));
  const bounce = Math.sin(Math.PI * ease(f, c(1, 0.6), 24));
  const XSET = (i: number) => 540 + i * 190;
  return (
    <>
      <Eq x={420} y={680} parts={[['4 \\times 3 \\times 2 \\times 1', c(0, 0.45)], ['= 24', c(0, 0.9)]]} size={62} out={c(1, 0)} />
      <Eq x={420} y={680} parts={[['3 \\times 3 \\times 2 \\times 1', c(2, 0.4)], ['= 18', c(2, 0.9)]]} size={62} />
      <Stage>
        {range(4).map((i) => <rect key={i} x={SXO(i) - 65} y={400} width={130} height={130} rx={26} fill="none" stroke={GREY} strokeWidth={5} strokeDasharray="12 9" />)}
        {/* set A drops in */}
        {A.map((d, i) => {
          const dr = ease(f, c(0, 0.08 + 0.12 * i), 14);
          return <Tile key={d} x={SXO(i)} y={465 - 250 * (1 - dr)} d={d} s={118} kind="used" o={dr * w0} />;
        })}
        {/* set B waits on top; 0 tries the first slot */}
        {B.map((d, i) => {
          const o = ease(f, c(1, 0.05), 10) * (d === 0 || true ? 1 : 1);
          const toSlot = d === 0 ? bounce : 0;
          const y = lerp(195, 465, toSlot);
          const x = d === 0 ? lerp(XSET(0), SXO(0), toSlot) : XSET(i);
          return <Tile key={`b${d}`} x={x} y={y} d={d} s={118} kind="used" o={o} />;
        })}
        <Cross x={SXO(0)} y={465} o={pulse(f, c(1, 0.68), c(1, 1.05))} />
        {/* counts above the slots */}
        {[4, 3, 2, 1].map((n, i) => <Tag key={`a${i}`} x={SXO(i)} y={345} text={String(n)} bg={GRN} size={50} o={ease(f, c(0, 0.2 + 0.12 * i), 10) * (1 - ease(f, c(1, 0), 10))} />)}
        {[3, 3, 2, 1].map((n, i) => <Tag key={`c${i}`} x={SXO(i)} y={345} text={String(n)} bg={i === 0 ? ORG : GRN} size={50} o={ease(f, c(2, 0.1 + 0.1 * i), 10)} />)}
        <Tag x={SXO(0)} y={595} text="not 0" bg={RED} size={34} o={ease(f, c(2, 0.2), 10)} />
        <Tag x={SXO(1)} y={595} text="0 is back" bg={ORG} size={34} o={ease(f, c(2, 0.35), 10)} />
      </Stage>
    </>
  );
};

const LIST7: { set: number[]; zero: boolean }[] = [
  { set: [0, 1, 2, 3], zero: true }, { set: [0, 1, 5, 6], zero: true }, { set: [0, 2, 4, 6], zero: true }, { set: [0, 3, 4, 5], zero: true },
  { set: [1, 2, 3, 6], zero: false }, { set: [1, 2, 4, 5], zero: false }, { set: [3, 4, 5, 6], zero: false },
];
const Total: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const g0 = win(f, c(0, 0.0), c(1, 0));
  const g1 = win(f, c(1, 0.0), c(2, 0));
  return (
    <>
      <Eq x={1000} y={190} parts={[['3 \\times 24', c(0, 0.5)], ['= 72', c(0, 0.8)]]} size={62} />
      <Eq x={1000} y={310} parts={[['4 \\times 18', c(1, 0.5)], ['= 72', c(1, 0.8)]]} size={62} />
      <Eq x={1000} y={430} parts={[['72 + 72', c(2, 0.2)], ['= 144', c(2, 0.7)]]} size={66} />
      <Badge x={1650} y={640} value="144" start={c(2, 0.85)} h={200} />
      <ChoiceRow x={900} y={780} start={4} hi={2} hs={c(2, 0.85)} size={48} />
      <Chime start={c(2, 0.9)} />
      <Stage>
        {LIST7.map((r, i) => (
          <g key={i}>
            <SetRow i={i} set={r.set} start={0} sum={undefined} glow={r.zero ? g1 : g0} />
            <Tag x={620} y={ROW0 + i * ROWP} text={r.zero ? '18' : '24'} bg={r.zero ? ORG : GRN} size={48} />
          </g>
        ))}
      </Stage>
    </>
  );
};

const Flip: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Eq x={960} y={420} center parts={[['0 + 1 + 2 + 3 + 4 + 5 + 6 = 21', c(1, 0.35)]]} size={60} />
      <Card x={230} y={560} w={560} start={c(2, 0.1)} border={GRN} size={48}>used: {T('6,\\ 12,\\ 18', 50)}</Card>
      <Eq x={1000} y={560} parts={[['21 - 6 = 15', c(2, 0.55)]]} size={54} />
      <Eq x={1000} y={650} parts={[['21 - 12 = 9', c(2, 0.7)]]} size={54} />
      <Eq x={1000} y={740} parts={[['21 - 18 = 3', c(2, 0.85)]]} size={54} />
      <Stage>
        <Strip cy={180} sink={[0, 3, 6]} sinkAt={c(0, 0.6)} used={[1, 2, 4, 5]} />
        <Tag x={STRIP_X(2)} y={330} text="use 4" bg={GRN} size={44} o={ease(f, c(0, 0.45), 10)} />
        <Tag x={STRIP_X(5)} y={330} text="leave out 3" bg="#9aa1b2" size={44} o={ease(f, c(0, 0.7), 10)} />
      </Stage>
    </>
  );
};

const LEFT: { set: number[]; sum?: number }[] = [
  { set: [0, 1, 2], sum: 3 }, { set: [0, 3, 6], sum: 9 }, { set: [0, 4, 5], sum: 9 }, { set: [1, 2, 6], sum: 9 }, { set: [1, 3, 5], sum: 9 }, { set: [2, 3, 4], sum: 9 }, { set: [4, 5, 6], sum: 15 },
];
const ListLeft: React.FC<{ starts: number[]; glow?: number }> = ({ starts, glow = 0 }) => (
  <>
    {LEFT.map((r, i) => <SetRow key={i} i={i} set={r.set} start={starts[i]} sum={r.sum} kind="left" glow={r.set[0] === 0 ? glow : 0} />)}
  </>
);
const ListOut: SceneComponent = ({ scene }) => {
  const c = (i: number, t = 0) => at(scene, i, t);
  const starts = [c(0, 0.3), c(1, 0.45), c(1, 0.75), c(2, 0.2), c(2, 0.4), c(2, 0.75), c(0, 0.65)];
  return (
    <>
      <Eq x={1000} y={200} parts={[['3 + 4 + 5 = 12', c(2, 0.82)]]} size={56} />
      <Chip x={1000} y={300} start={c(2, 0.9)} color={RED}>too big</Chip>
      <Stage>
        <ListLeft starts={starts} />
      </Stage>
    </>
  );
};

const Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const g = win(f, c(0, 0.35), c(1, 0.8));
  const starts = LEFT.map(() => 0);
  return (
    <>
      <Chip x={1100} y={120} start={c(0, 0.05)} color={PUR} size={48}>7 sets</Chip>
      <Eq x={1100} y={230} parts={[['3 \\times 24', c(1, 0.3)], ['= 72', c(1, 0.45)]]} size={58} />
      <Eq x={1100} y={330} parts={[['4 \\times 18', c(1, 0.65)], ['= 72', c(1, 0.8)]]} size={58} />
      <Eq x={1100} y={450} parts={[['72 + 72', c(2, 0.2)], ['= 144', c(2, 0.65)]]} size={64} />
      <Chime start={c(2, 0.9)} />
      <Card x={1000} y={600} w={820} start={c(3, 0.15)} border={GRN} size={46}>
        Leaving out fewer than you use? List the left-outs.
      </Card>
      <Stage>
        <ListLeft starts={starts} glow={g} />
        <Tag x={930} y={ROW0 + ROWP} text="no 0 used" bg={GRN} size={36} o={win(f, c(0, 0.4), c(1, 0.8))} />
      </Stage>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const Y = [120, 285, 450, 615];
  const W = (l: number) => c(l + 1, 0);
  const BAR = 2.8;
  return (
    <>
      <MarkCard x={80} y={Y[0]} start={c(0, 0.05)} mark="X" mstart={c(0, 0.3)} w={760} size={54}>D · 168 = 7 × 24</MarkCard>
      <MarkCard x={80} y={Y[1]} start={c(1, 0.05)} mark="X" mstart={c(1, 0.3)} w={760} size={54}>A · 72 = 3 × 24</MarkCard>
      <MarkCard x={80} y={Y[2]} start={c(2, 0.05)} mark="X" mstart={c(2, 0.3)} w={760} size={54}>B · 126 = 7 × 18</MarkCard>
      <MarkCard x={80} y={Y[3]} start={c(3, 0.05)} mark="X" mstart={c(3, 0.3)} w={760} size={54}>E · 288 = 2 × 144</MarkCard>
      {/* D */}
      <div style={{ position: 'absolute', left: 940, top: 140, opacity: win(f, c(0, 0.3), W(0)) }}>
        <div style={{ position: 'relative', display: 'inline-block' }}>
          <Tex tex="0156_7" size={84} />
          <div style={{ position: 'absolute', left: -10, top: '50%', height: 9, width: `${ease(f, c(0, 0.55), 12) * 110}%`, background: RED, borderRadius: 5, transform: 'rotate(-4deg)', transformOrigin: 'left center' }} />
        </div>
      </div>
      <Eq x={940} y={270} parts={[['0156_7 \\text{ is only 3 digits}', c(0, 0.65)]]} size={48} out={W(0)} />
      {/* A */}
      {[[0, 1, 2, 3], [0, 1, 5, 6], [0, 2, 4, 6], [0, 3, 4, 5]].map((s, i) => (
        <div key={i} style={{ position: 'absolute', left: 940 + (i % 2) * 400, top: 300 + Math.floor(i / 2) * 70, fontSize: 50, fontWeight: 900, color: C.muted, opacity: win(f, c(1, 0.25 + 0.08 * i), W(1)) }}>{`{${s.join(', ')}}`}</div>
      ))}
      <div style={{ position: 'absolute', left: 940, top: 450, display: 'flex', alignItems: 'center', gap: 20, opacity: win(f, c(1, 0.6), W(1)) }}>
        <Tex tex="1056_7" size={76} /><TickMark s={70} />
      </div>
      {/* B */}
      <div style={{ position: 'absolute', left: 940, top: 460, opacity: win(f, c(2, 0.45), W(2)), fontSize: 50, fontWeight: 800 }}>
        {T('\\{1,2,4,5\\}', 58)}
      </div>
      <Eq x={1260} y={460} parts={[['\\to \\ 24 \\text{, not } 18', c(2, 0.7)]]} size={54} out={W(2)} />
      {/* E */}
      <Eq x={940} y={615} parts={[['2 \\times 144 = 288', c(3, 0.45)]]} size={56} out={W(3)} />
      {/* line 4: the 720 estimate */}
      <Eq x={940} y={130} parts={[['6 \\times 6 \\times 5 \\times 4', c(4, 0.15)], ['= 720', c(4, 0.28)]]} size={60} />
      <Eq x={940} y={330} parts={[['720 \\div 6 = 120', c(4, 0.55)]]} size={60} />
      <Chip x={1500} y={340} start={c(4, 0.62)} color={PUR} size={38}>rough estimate</Chip>
      <Stage>
        <Tag x={965} y={240} text="not 0" bg={RED} size={34} o={ease(f, c(4, 0.15), 10)} />
        <g opacity={ease(f, c(4, 0.7), 12)}>
          <rect x={940} y={470} width={120 * BAR} height={80} rx={14} fill={GRN} />
          <text x={940 + 60 * BAR} y={512} fill="#fff" fontFamily={NUNITO} fontWeight={900} fontSize={52} textAnchor="middle" dominantBaseline="central">120</text>
          <rect x={940} y={590} width={288 * BAR} height={80} rx={14} fill={RED} opacity={0.9} />
          <text x={940 + 144 * BAR} y={632} fill="#fff" fontFamily={NUNITO} fontWeight={900} fontSize={52} textAnchor="middle" dominantBaseline="central">288</text>
        </g>
        <Tag x={1700} y={510} text="" bg="transparent" size={1} o={0} />
      </Stage>
      <Chip x={940} y={700} start={c(4, 0.85)} color={RED} size={42}>E is too big</Chip>
    </>
  );
};

const VQ = (
  <>
    How many four-digit <b>base-6</b> numbers have four different digits and are <b>divisible by 5</b>?
  </>
);
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Card x={120} y={120} w={1680} start={4} size={58}>
        How many four-digit base-6 numbers have four different digits and are <Mark on={c(1, 0.55)}>divisible by 5</Mark>?
      </Card>
      <Stage>
        <Strip cy={520} n={6} cx={960} o={ease(f, c(0, 0.5), 12)} />
      </Stage>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <PauseCommon scene={scene}>
      <div style={{ position: 'absolute', left: 100, top: 110, width: 1100, fontSize: 52, fontWeight: 800, lineHeight: 1.3, ...fadeUp(f, 6) }}>{VQ}</div>
      <Stage>
        <Strip cy={520} n={6} cx={560} p={120} s={100} o={ease(f, 10, 10)} />
      </Stage>
    </PauseCommon>
  );
};

const VarSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const W3 = c(3, 0);
  const pairs: [number, number][] = [[0, 5], [1, 4], [2, 3]];
  const ps = [c(3, 0.35), c(3, 0.55), c(3, 0.75)];
  const sinkAt = [ps[0], ps[1], ps[2], ps[2], ps[1], ps[0]];
  const riseAt = [ps[1], ps[2], 1e6, 1e6, ps[2], ps[1]]; // one pair out at a time
  return (
    <>
      <Eq x={100} y={130} parts={[['6 = 5 + 1', c(0, 0.25)]]} size={54} />
      <Eq x={100} y={215} parts={[['36 = 35 + 1', c(0, 0.5)]]} size={54} />
      <Eq x={100} y={300} parts={[['216 = 215 + 1', c(0, 0.75)]]} size={54} />
      <Eq x={100} y={410} parts={[['0 + 1 + 2 + 3 + 4 + 5 = 15', c(1, 0.2)]]} size={52} />
      <div style={{ position: 'absolute', left: 100, top: 500, display: 'flex', alignItems: 'center', gap: 14, fontSize: 52, fontWeight: 800, ...fadeUp(f, c(1, 0.45)) }}>
        <span style={{ border: `5px solid ${GRN}`, borderRadius: 16, padding: '2px 16px' }}>used</span> = 15 − <span style={{ border: `5px solid ${PUR}`, borderRadius: 16, padding: '2px 16px' }}>left out</span>
      </div>
      <Chip x={100} y={595} start={c(1, 0.75)} color={GRN} size={38}>used: multiple of 5</Chip>
      <Chip x={100} y={665} start={c(1, 0.85)} color={PUR} size={38}>left out: multiple of 5</Chip>
      <Eq x={1000} y={130} parts={[['4 + 5 = 9 \\text{ at most}', c(2, 0.25)]]} size={54} out={W3} />
      <Eq x={1000} y={220} parts={[['0 + 1 = 1 \\text{ at least}', c(2, 0.45)]]} size={54} out={W3} />
      <div style={{ position: 'absolute', left: 1000, top: 330, opacity: win(f, c(2, 0.62), W3) }}>
        <div style={{ position: 'relative', display: 'inline-block', fontSize: 70, fontWeight: 900, color: RED }}>
          10
          <div style={{ position: 'absolute', left: -8, top: '50%', height: 9, width: `${ease(f, c(2, 0.7), 10) * 120}%`, background: RED, borderRadius: 5 }} />
        </div>
      </div>
      <Chip x={1000} y={450} start={c(2, 0.8)} color={GRN} size={54} out={W3}>sum = 5</Chip>
      {/* line 3-5 right column */}
      {pairs.map((p, i) => (
        <div key={i} style={{ position: 'absolute', left: 1000, top: 130 + i * 100, display: 'flex', alignItems: 'center', gap: 24, fontSize: 56, fontWeight: 900, color: C.muted, ...fadeUp(f, ps[i]) }}>
          {`{${p[0]}, ${p[1]}}`}
          <span style={{ background: i === 0 ? GRN : ORG, color: '#fff', borderRadius: 999, padding: '4px 26px', fontSize: 48, opacity: ease(f, c(4, 0.15 + 0.2 * i), 10) }}>{i === 0 ? '24' : '18'}</span>
        </div>
      ))}
      <Eq x={1000} y={610} parts={[['24 + 18 + 18', c(5, 0.15)], ['= 60', c(5, 0.8)]]} size={62} />
      <Badge x={1720} y={760} value="60" start={c(5, 0.85)} h={200} />
      <Chime start={c(5, 1.0)} />
      <Stage>
        <Strip cy={470} n={6} s={100} p={120} cx={1400} sink={[0, 1, 2, 3, 4, 5]} sinkAt={sinkAt} riseAt={riseAt} o={ease(f, c(3, 0), 12)} />
      </Stage>
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const PV = ['343', '49', '7', '1'];
  const SXX = (i: number) => 640 + i * 190;
  const dig = [1, 2, 4, 5];
  const a = 1 - ease(f, c(1, 0), 10);
  const left = ease(f, c(0, 0.3), 14);
  const b = ease(f, c(1, 0.05), 12);
  return (
    <>
      <Eq x={960} y={580} center parts={[['1245_7 = 474 = 6 \\times 79 + 0', c(0, 0.5)]]} size={56} out={c(1, 0)} />
      <Eq x={960} y={660} center parts={[['1 + 2 + 4 + 5 = 12 = 6 \\times 2 + 0', c(0, 0.7)]]} size={56} out={c(1, 0)} />
      <Stage>
        <g opacity={a}>
          {range(4).map((i) => <Lbl key={i} x={SXX(i)} y={225} text={PV[i]} color={PUR} size={48} />)}
          {dig.map((d, i) => <Tile key={d} x={SXX(i)} y={310} d={d} s={118} kind="used" />)}
          {dig.map((d, i) => <Tile key={`l${d}`} x={SXX(i)} y={310 + 190 * left} d={d} s={96} kind="plain" o={left} />)}
        </g>
        <Tag x={960} y={765} text="same remainder" bg={GRN} size={52} o={ease(f, c(0, 0.85), 10) * a} />
        <Strip cy={380} sink={[0, 3, 6]} sinkAt={c(1, 0.55)} used={[1, 2, 4, 5]} o={b} />
        <Tag x={960} y={560} text="leave out 3" bg="#9aa1b2" size={56} o={ease(f, c(1, 0.7), 10)} />
      </Stage>
      <SignOff start={at(scene, 2, 0.1)} text="Keep that pencil moving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  rule: Rule,
  rule2: Rule2,
  'sol1-sums': Sums,
  'sol1-twelve': Twelve,
  'sol1-orders': Orders,
  'sol1-total': Total,
  'sol2-flip': Flip,
  'sol2-list': ListOut,
  'sol2-count': Count,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-sol': VarSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): "Shuffle away!", tiles 1 2 4 5 in a tilted 2x2 block with swap arrows. No answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={[<span style={{ fontSize: 92 }}>Shuffle</span>, <span style={{ color: RED }}>away!</span>]}>
    <svg viewBox="-330 -310 660 620" style={{ width: '100%', height: '100%' }}>
      <g transform="rotate(-8)">
        <Tile x={-115} y={-115} d={1} s={200} kind="used" fs={140} />
        <Tile x={115} y={-115} d={2} s={200} kind="used" fs={140} />
        <Tile x={-115} y={115} d={4} s={200} kind="used" fs={140} />
        <Tile x={115} y={115} d={5} s={200} kind="used" fs={140} />
        <path d="M -60 -250 Q 0 -300 60 -250" fill="none" stroke={PUR} strokeWidth={14} strokeLinecap="round" />
        <path d="M 60 -250 L 28.3 -255.6 L 48.7 -280.2 z" fill={PUR} />
        <path d="M 60 250 Q 0 300 -60 250" fill="none" stroke={PUR} strokeWidth={14} strokeLinecap="round" />
        <path d="M -60 250 L -28.3 255.6 L -48.7 280.2 z" fill={PUR} />
      </g>
      <Tag x={-215} y={-265} text="base 7" bg={PUR} size={48} />
    </svg>
  </ThumbFrame>
);

export type { Scene };
void interpolate; void clamp;
