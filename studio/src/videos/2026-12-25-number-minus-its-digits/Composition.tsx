import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-25-number-minus-its-digits';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const PUR = C.violet; // starting numbers n
const GRN = '#0cc281'; // results k
const ORG = '#f59e0b'; // digit sums
const RED = C.red; // skipped / wrong
const OK = C.green; // correct
const GREY = '#c9cdd8';

// ---------- small pieces ----------
const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number }> = ({ p, text, color = C.ink, size = 56 }) => (
  <text x={p[0]} y={p[1]} fill={color} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={9} strokeLinejoin="round">
    {text}
  </text>
);

/** Fades its SVG children in at `s` and out at `out`. */
const G: React.FC<{ s: number; out?: number; children: React.ReactNode }> = ({ s, out, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, s, 10) * (out === undefined ? 1 : 1 - ease(f, out, 8));
  return o <= 0 ? null : <g opacity={o}>{children}</g>;
};

/** HTML twin of G: fades up, absolute. `x` undefined = centred across the frame. */
const Box: React.FC<{ x?: number; y: number; start: number; out?: number; children: React.ReactNode }> = ({ x, y, start, out, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  const pos: React.CSSProperties = x === undefined ? { left: 0, right: 0, display: 'flex', justifyContent: 'center' } : { left: x };
  return <div style={{ position: 'absolute', top: y, whiteSpace: 'nowrap', ...pos, transform: s.transform, opacity: o }}>{children}</div>;
};

const T = (s: string, size = 56, color?: string) => <Tex tex={s} size={size} color={color} />;
const col = (hex: string, s: string) => `{\\color{${hex}}${s}}`;

const Eq: React.FC<{ x?: number; y: number; tex: string; start: number; out?: number; size?: number; color?: string; mark?: 'V' | 'X'; mstart?: number }> = ({ x, y, tex, start, out, size = 56, color = C.ink, mark, mstart }) => {
  const f = useCurrentFrame();
  const m = mstart === undefined ? 1 : ease(f, mstart, 10);
  return (
    <Box x={x} y={y} start={start} out={out}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 22 }}>
        <Tex tex={tex} size={size} color={color} />
        {mark === 'V' && <Tick s={size * 0.9} o={m} />}
        {mark === 'X' && <Cross s={size * 0.9} o={m} />}
      </div>
    </Box>
  );
};

const Card: React.FC<{ x?: number; y: number; w?: number; start: number; out?: number; border?: string; children: React.ReactNode; size?: number; center?: boolean }> = ({ x = 960, y, w = 940, start, out, border, children, size = 44, center }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 30px', fontSize: size, fontWeight: 700, lineHeight: 1.35, textAlign: center ? 'center' : undefined, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', border: border ? `7px solid ${border}` : undefined, transform: s.transform, opacity: o }}>
      {children}
    </div>
  );
};

const Pill: React.FC<{ x?: number; y: number; start: number; out?: number; color?: string; size?: number; children: React.ReactNode }> = ({ x, y, start, out, color = PUR, size = 52, children }) => (
  <Box x={x} y={y} start={start} out={out}>
    <div style={{ background: color, color: '#fff', borderRadius: 999, padding: '8px 32px', fontSize: size, fontWeight: 900, display: 'flex', alignItems: 'center', gap: 12 }}>{children}</div>
  </Box>
);

const Cross: React.FC<{ s?: number; o?: number; color?: string }> = ({ s = 56, o = 1, color = RED }) => (
  <svg width={s} height={s} viewBox="0 0 20 20" style={{ opacity: o, flex: 'none' }}><path d="M3 3L17 17M17 3L3 17" stroke={color} strokeWidth={3.6} strokeLinecap="round" fill="none" /></svg>
);
const Tick: React.FC<{ s?: number; o?: number; color?: string }> = ({ s = 56, o = 1, color = OK }) => (
  <svg width={s} height={s} viewBox="0 0 20 20" style={{ opacity: o, flex: 'none' }}><path d="M3 11L8 16L17 4" stroke={color} strokeWidth={3.6} strokeLinecap="round" strokeLinejoin="round" fill="none" /></svg>
);

const Tag: React.FC<{ p: Pt; text: string; bg: string; size?: number }> = ({ p, text, bg, size = 44 }) => {
  const w = text.length * size * 0.56 + 36;
  const h = size * 1.15 + 18;
  return (
    <g transform={`translate(${p[0]} ${p[1]})`}>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h / 2.4} fill={bg} />
      <text x={0} y={0} fill="#fff" fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central">{text}</text>
    </g>
  );
};

const Slash: React.FC<{ p: Pt; w?: number }> = ({ p, w = 40 }) => (
  <line x1={p[0] - w} y1={p[1] + w * 0.6} x2={p[0] + w} y2={p[1] - w * 0.6} stroke={RED} strokeWidth={9} strokeLinecap="round" />
);

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** A tile of the block strip. `pl` (0..1) pulses the last digit; `lead` text stays still. */
const Tile: React.FC<{ p: Pt; t: string; fill?: string; w?: number; h?: number; fs?: number; pl?: number; dashed?: boolean; tc?: string }> = ({ p, t, fill = PUR, w = 140, h = 90, fs = 56, pl = 0, dashed, tc = '#fff' }) => (
  <g>
    <rect x={p[0] - w / 2} y={p[1] - h / 2} width={w} height={h} rx={20} fill={dashed ? C.card : fill} stroke={dashed ? fill : 'none'} strokeWidth={7} strokeDasharray={dashed ? '14 10' : undefined} />
    <text x={p[0]} y={p[1] + 3} fontFamily={NUNITO} fontWeight={900} fontSize={fs} textAnchor="middle" dominantBaseline="central" fill={tc}>
      <tspan>{t.slice(0, -1)}</tspan>
      <tspan fontSize={fs + 22 * pl} fill={pl > 0.05 ? '#ffe27a' : tc}>{t.slice(-1)}</tspan>
    </text>
  </g>
);
const pulse = (f: number, a: number, b: number) => ease(f, a, 8) * (1 - ease(f, b, 8));

/** Answer badge: pops at `start`; the chime is separate (end of the line). */
const Badge: React.FC<{ x: number; y: number; value: string; start: number; size?: number; fs?: number }> = ({ x, y, value, start, size = 240, fs = 130 }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  if (s <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: fs, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)', whiteSpace: 'nowrap' }}>
      {value}
    </div>
  );
};

const CH = ['45', '50', '51', '55', '56'];
/** Choice row; `lit` = per-choice [index, from, to] windows shown in red (trap) . Neutral without it. */
const ChoiceRow: React.FC<{ y: number; start: number; x?: number; size?: number; lit?: [number, number, number][] }> = ({ y, start, x = 120, size = 52, lit = [] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 16 }}>
      {CH.map((c, i) => {
        const on = lit.some(([k, a, b]) => k === i && f >= a && f < b);
        return (
          <div key={i} style={{ ...fadeUp(f, start + i * 6, 10), background: on ? RED : C.card, color: on ? '#fff' : C.ink, borderRadius: 18, padding: '6px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}>
            <span style={{ opacity: 0.7, fontSize: size * 0.7, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

// ---------- jump track (x = 200 + 20 (k - 120), line at y) ----------
const TX = (k: number) => 200 + 20 * (k - 120);
const Dot: React.FC<{ x: number; y: number; color: string; label?: string; ly?: number; ls?: number }> = ({ x, y, color, label, ly = 70, ls = 48 }) => (
  <g>
    <circle cx={x} cy={y} r={18} fill={color} />
    {label && <Lbl p={[x, y + ly]} text={label} color={color} size={ls} />}
  </g>
);
const Arc: React.FC<{ a: number; b: number; y: number; color: string; h?: number; p?: number }> = ({ a, b, y, color, h = 70, p = 1 }) => {
  const xe = a + (b - a) * p;
  return <path d={`M ${a} ${y - 22} Q ${(a + xe) / 2} ${y - 22 - h} ${xe} ${y - 22}`} fill="none" stroke={color} strokeWidth={9} strokeLinecap="round" />;
};

// ================= scenes =================

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const X = (i: number) => 150 + 180 * i;
  const ex: [number, string][] = [[0, '20 − 2 − 0'], [4, '24 − 2 − 4'], [9, '29 − 2 − 9']];
  return (
    <Stage>
      {range(10).map((i) => (
        <G key={i} s={2 + 2 * i}><Tile p={[X(i), 250]} t={`2${i}`} /></G>
      ))}
      <G s={c(0, 0.45)}>
        <line x1={X(0) - 70} y1={370} x2={X(9) + 60} y2={370} stroke={ORG} strokeWidth={10} strokeLinecap="round" />
        <path d={`M ${X(9) + 60} 370 l -26 -22 M ${X(9) + 60} 370 l -26 22`} stroke={ORG} strokeWidth={10} strokeLinecap="round" fill="none" />
        <Tag p={[960, 450]} text="− its digits" bg={ORG} size={54} />
      </G>
      {range(10).map((i) => (
        <G key={i} s={c(1, 0.12 + 0.045 * i)}><Lbl p={[X(i), 575]} text="18" color={GRN} size={84} /></G>
      ))}
      {ex.map(([i, s], k) => (
        <G key={i} s={c(1, 0.5 + 0.12 * k)}><Lbl p={[X(i) + (i === 0 ? 70 : i === 9 ? -70 : 0), 700]} text={s} color={C.ink} size={52} /></G>
      ))}
    </Stage>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const c = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Card x={120} y={110} w={1680} start={4} size={56}>
        <Mark on={c(2, 0.05)}>How many</Mark> integers <Tex tex="k" size={56} /> with <Mark on={c(2, 0.25)}><Tex tex="1\le k\le 500" size={56} /></Mark> can be written as{' '}
        <Mark on={c(1, 0.2)}><Tex tex="n" size={56} /> minus the sum of the digits of <Tex tex="n" size={56} /></Mark>{' '}
        for some positive integer <Tex tex="n" size={56} />?
      </Card>
      <ChoiceRow x={120} y={500} start={4} size={80} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const box = (x: number, w: number, o: number, border: string): React.CSSProperties => ({ position: 'absolute', left: x, top: 560, width: w, height: 250, boxSizing: 'border-box', border: `6px ${border === PUR ? 'solid' : 'dashed'} ${border}`, borderRadius: 28, background: C.card, opacity: o, padding: '14px 26px' });
  const nO = ease(f, c(2, 0.1), 10);
  const kO = ease(f, c(2, 0.35), 10);
  const ring = pulse(f, c(2, 0.6), c(2, 0.9));
  return (
    <>
      <Eq x={300} y={140} start={c(0, 0.05)} tex={col(PUR, '137')} size={72} />
      <Eq x={300} y={250} start={c(0, 0.45)} tex={col(ORG, '1+3+7=11')} size={64} />
      <Eq x={300} y={370} start={c(1, 0.1)} tex={`${col(PUR, '137')}-${col(ORG, '11')}=${col(GRN, '126')}`} size={72} />
      <Box x={1150} y={380} start={c(1, 0.6)}>
        <div style={{ background: GRN, color: '#fff', borderRadius: 999, padding: '6px 30px', fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', gap: 12 }}>k = 126 <Tick s={50} color="#fff" /></div>
      </Box>
      <div style={box(160, 760, nO * 0.6, GREY)}>
        <div style={{ fontSize: 64, fontWeight: 900, color: GREY }}>n</div>
        <div style={{ fontSize: 54, fontWeight: 800, color: GREY, marginTop: 18 }}>137, 138, 139</div>
      </div>
      <div style={{ ...box(1000, 760, kO, PUR), boxShadow: `0 0 0 ${10 * ring}px ${PUR}44` }}>
        <div style={{ fontSize: 64, fontWeight: 900, color: GRN }}>different k</div>
        <div style={{ fontSize: 54, fontWeight: 800, color: PUR, marginTop: 18 }}>count these</div>
      </div>
    </>
  );
};

const Pause: React.FC<{ scene: Scene; q: React.ReactNode; choices: boolean }> = ({ scene, q, choices }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 120, top: 100, width: 1680, textAlign: 'center', fontSize: 52, fontWeight: 800, ...fadeUp(f, 6) }}>{q}</div>
      {choices && <ChoiceRow y={215} start={10} x={470} />}
      <Countdown scene={scene} seconds={5} x={960} y={choices ? 580 : 480} tick={TICK} />
    </>
  );
};
const Pause1: SceneComponent = ({ scene }) => <Pause scene={scene} choices q={<>How many integers <Tex tex="k" size={52} />, <Tex tex="1\le k\le 500" size={52} />, can we make?</>} />;
const Pause2: SceneComponent = ({ scene }) => <Pause scene={scene} choices={false} q={<>How many integers <Tex tex="k" size={52} />, <Tex tex="1\le k\le 900" size={52} />, can we make now?</>} />;

// ---------- Solution 1 ----------
const BX = (i: number) => 150 + 180 * i;

const Block: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Pill y={690} start={c(3, 0.45)} out={c(4, 0)} color={PUR} size={56}>same block → same result</Pill>
      <Stage>
        {/* big strip, gone at L4 */}
        {range(10).map((i) => (
          <G key={i} s={c(0, 0.12 + 0.07 * i)} out={c(4, 0)}>
            <Tile p={[BX(i), 300]} t={`13${i}`} pl={pulse(f, c(3, 0.1 + 0.05 * i), c(3, 0.22 + 0.05 * i))} />
          </G>
        ))}
        {range(9).map((i) => {
          const m = (BX(i) + BX(i + 1)) / 2;
          return (
            <G key={i} s={c(1, 0.08 + 0.04 * i)} out={c(3, 0)}>
              <path d={`M ${BX(i) + 40} 250 Q ${m} 195 ${BX(i + 1) - 40} 250`} fill="none" stroke={PUR} strokeWidth={7} strokeLinecap="round" />
              <Tag p={[m, 205]} text="+1" bg={PUR} size={48} />
              <G s={c(2, 0.1 + 0.03 * i)}><Slash p={[m, 205]} w={44} /></G>
            </G>
          );
        })}
        {range(10).map((i) => (
          <G key={i} s={c(1, 0.4 + 0.035 * i)} out={c(4, 0)}><Lbl p={[BX(i), 410]} text={`${4 + i}`} color={ORG} size={60} /></G>
        ))}
        {range(9).map((i) => {
          const m = (BX(i) + BX(i + 1)) / 2;
          return (
            <G key={i} s={c(1, 0.62 + 0.04 * i)} out={c(3, 0)}>
              <path d={`M ${BX(i) + 30} 450 Q ${m} 505 ${BX(i + 1) - 30} 450`} fill="none" stroke={ORG} strokeWidth={7} strokeLinecap="round" />
              <Tag p={[m, 495]} text="+1" bg={ORG} size={48} />
              <G s={c(2, 0.14 + 0.03 * i)}><Slash p={[m, 495]} w={44} /></G>
            </G>
          );
        })}
        {range(10).map((i) => (
          <G key={i} s={c(2, 0.5 + 0.035 * i)} out={c(4, 0)}><Lbl p={[BX(i), 585]} text="126" color={GRN} size={68} /></G>
        ))}
        {/* L4: 1..9 all give 0 */}
        {range(9).map((i) => {
          const x = 240 + 180 * i;
          const grey = ease(f, c(4, 0.5), 12);
          return (
            <G key={i} s={c(4, 0.05 + 0.04 * i)}>
              <Tile p={[x, 270]} t={`${i + 1}`} fill={grey > 0.5 ? GREY : PUR} h={90} />
              <Lbl p={[x, 400]} text="0" color={grey > 0.5 ? GREY : GRN} size={68} />
            </G>
          );
        })}
      </Stage>
      <Pill y={520} start={c(4, 0.6)} color={PUR} size={56}>k starts at 1</Pill>
    </>
  );
};

const Climb: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const Y = 700;
  const p9 = ease(f, c(2, 0.35), 14);
  const p18 = ease(f, c(4, 0.45), 14);
  return (
    <>
      <Eq x={200} y={140} start={c(1, 0.05)} out={c(3, 0)} size={64} tex={`${col(PUR, '130')}\\to${col(PUR, '140')}`} />
      <Pill x={200} y={245} start={c(1, 0.45)} out={c(3, 0)} color={PUR} size={48}>number +10</Pill>
      <Pill x={200} y={335} start={c(1, 0.75)} out={c(3, 0)} color={ORG} size={48}>digit sum 4 → 5: +1</Pill>
      <Eq x={200} y={440} start={c(2, 0.1)} out={c(3, 0)} size={64} tex={`${col(GRN, '126')}\\to${col(GRN, '135')}`} />
      <Eq x={760} y={445} start={c(2, 0.55)} out={c(3, 0)} size={56} tex="10-1=9" />
      <Eq x={200} y={140} start={c(3, 0.05)} out={c(5, 0)} size={64} tex={`${col(PUR, '190')}\\to${col(PUR, '200')}`} />
      <Pill x={200} y={245} start={c(3, 0.4)} out={c(5, 0)} color={PUR} size={48}>number +10</Pill>
      <Pill x={200} y={335} start={c(3, 0.7)} out={c(5, 0)} color={ORG} size={48}>digit sum 10 → 2: −8</Pill>
      <Eq x={200} y={440} start={c(4, 0.1)} out={c(5, 0)} size={64} tex={`${col(GRN, '180')}\\to${col(GRN, '198')}`} />
      <Eq x={760} y={445} start={c(4, 0.55)} out={c(5, 0)} size={56} tex="10+8=18" />
      <Card x={120} y={150} w={820} start={c(5, 0.1)} size={48} border={PUR}>13_ → 14_ : digit sum +1</Card>
      <Card x={1000} y={150} w={800} start={c(5, 0.4)} size={48} border={ORG}>19_ → 20_ : 9 rolls over to 0, digit sum drops</Card>
      <Card x={210} y={365} w={1500} start={c(6, 0.05)} size={60} border={GRN} center>result climbs by at least 9 → no ties</Card>
      <Stage>
        {/* two empty blocks, L0 */}
        <G s={c(0, 0.1)} out={c(1, 0)}>
          <rect x={220} y={200} width={500} height={140} rx={28} fill="none" stroke={PUR} strokeWidth={8} strokeDasharray="16 12" />
          <rect x={1200} y={200} width={500} height={140} rx={28} fill="none" stroke={PUR} strokeWidth={8} strokeDasharray="16 12" />
        </G>
        <G s={c(0, 0.55)} out={c(1, 0)}><Tag p={[960, 270]} text="same k?" bg={ORG} size={56} /></G>
        {/* the track */}
        <G s={c(2, 0.1)}><line x1={TX(120)} y1={Y} x2={1840} y2={Y} stroke={C.line} strokeWidth={10} strokeLinecap="round" /></G>
        <G s={c(2, 0.2)}><Dot x={TX(126)} y={Y} color={GRN} label="126" /></G>
        <G s={c(2, 0.3)}><Dot x={TX(135)} y={Y} color={GRN} label="135" /></G>
        <G s={c(2, 0.35)}><Arc a={TX(126)} b={TX(135)} y={Y} color={GRN} h={70} p={p9} /><Tag p={[(TX(126) + TX(135)) / 2, Y - 112]} text="+9" bg={GRN} size={48} /></G>
        <G s={c(4, 0.1)}><Dot x={TX(180)} y={Y} color={GRN} label="180" /></G>
        <G s={c(4, 0.3)}><Dot x={TX(198)} y={Y} color={GRN} label="198" /></G>
        <G s={c(4, 0.45)}><Arc a={TX(180)} b={TX(198)} y={Y} color={GRN} h={90} p={p18} /><Tag p={[(TX(180) + TX(198)) / 2, Y - 135]} text="+18" bg={GRN} size={48} /></G>
        <G s={c(4, 0.7)}><circle cx={TX(189)} cy={Y} r={22} fill="none" stroke={GREY} strokeWidth={6} strokeDasharray="8 7" /></G>
      </Stage>
    </>
  );
};

const Count: SceneComponent = ({ scene }) => {
  const c = (i: number, t = 0) => at(scene, i, t);
  const cx = (i: number) => 360 + 300 * i;
  const chips = ['10', '20', '30', '…', '500'];
  const muls = ['10\\times1', '10\\times2', '10\\times3', '\\ldots', '10\\times50'];
  return (
    <>
      <Eq x={170} y={230} start={c(0, 0.35)} size={64} tex={`500-5=${col(GRN, '495')}`} mark="V" mstart={c(0, 0.75)} />
      <Eq x={1040} y={230} start={c(1, 0.2)} size={64} tex={`510-6=${col(RED, '504')}`} mark="X" mstart={c(1, 0.45)} />
      <Box x={1210} y={330} start={c(1, 0.6)}><div style={{ fontSize: 48, fontWeight: 900, color: RED }}>still climbing →</div></Box>
      {chips.map((t, i) => (
        <Box key={i} x={cx(i) - 70} y={450} start={c(2, 0.15 + 0.15 * i)}>
          <div style={{ minWidth: 140, boxSizing: 'border-box', textAlign: 'center', background: t === '…' ? 'transparent' : PUR, color: t === '…' ? PUR : '#fff', borderRadius: 20, padding: '4px 14px', fontSize: 58, fontWeight: 900 }}>{t}</div>
        </Box>
      ))}
      {muls.map((t, i) => (
        <Box key={i} x={cx(i) - 110} y={555} start={c(3, 0.1 + 0.16 * i)}>
          <div style={{ width: 220, textAlign: 'center' }}>{T(t, 56)}</div>
        </Box>
      ))}
      <Pill x={170} y={720} start={c(4, 0.1)} color={PUR} size={54}>50 blocks → 50 results</Pill>
      <Badge x={1560} y={730} value="B) 50" start={c(4, 0.45)} size={190} fs={62} />
      <Chime start={Math.max(0, c(4, 0.88))} />
      <Stage>
        <G s={c(0, 0.05)}>
          <line x1={960} y1={170} x2={960} y2={390} stroke={C.ink} strokeWidth={12} strokeLinecap="round" />
          <Lbl p={[960, 140]} text="500" color={C.ink} size={56} />
        </G>
      </Stage>
    </>
  );
};

// ---------- Solution 2 ----------
const Place: SceneComponent = ({ scene }) => {
  const c = (i: number, t = 0) => at(scene, i, t);
  const A = PUR, B = ORG, Cc = GRN;
  return (
    <>
      {['a', 'b', 'c'].map((l, i) => (
        <Box key={l} x={200 + 150 * i} y={120} start={c(0, 0.1 + 0.15 * i)}>
          <div style={{ width: 120, height: 120, boxSizing: 'border-box', border: `7px solid ${[A, B, Cc][i]}`, borderRadius: 22, background: C.card, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 72, fontWeight: 900, color: [A, B, Cc][i] }}>{l}</div>
        </Box>
      ))}
      <Eq x={700} y={140} start={c(0, 0.5)} size={52} tex="a=0\text{ is allowed: }42=042" />
      <Eq x={200} y={265} start={c(1, 0.15)} size={56} tex="1000-1=999>500" />
      <Box x={960} y={265} start={c(1, 0.6)}><div style={{ background: GRN, color: '#fff', borderRadius: 999, padding: '4px 28px', fontSize: 46, fontWeight: 900 }}>three digits are enough</div></Box>
      <Eq x={200} y={360} start={c(2, 0.15)} size={56} tex={`n=${col(A, '100a')}+${col(B, '10b')}+${col(Cc, 'c')}`} />
      <Eq x={200} y={455} start={c(3, 0.05)} size={56} tex={`(${col(A, '100a')}+${col(B, '10b')}+${col(Cc, 'c')})-(${col(A, 'a')}+${col(B, 'b')}+${col(Cc, 'c')})`} />
      <Eq x={200} y={550} start={c(3, 0.35)} size={56} tex={`=(${col(A, '100a')}-${col(A, 'a')})+(${col(B, '10b')}-${col(B, 'b')})+(${col(Cc, 'c')}-${col(Cc, 'c')})`} />
      <Eq x={200} y={645} start={c(3, 0.65)} size={56} tex={`=${col(A, '99a')}+${col(B, '9b')}`} />
      <Eq x={200} y={745} start={c(4, 0.1)} size={60} tex={`k=9(${col(GRN, '11a+b')})`} />
      <Box x={1000} y={745} start={c(4, 0.55)}><div style={{ background: PUR, color: '#fff', borderRadius: 999, padding: '4px 28px', fontSize: 48, fontWeight: 900 }}>11a + b: a smaller number</div></Box>
    </>
  );
};

const CX = (b: number) => 560 + 120 * b;
const CY = (a: number) => 260 + 100 * a;
const List: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const rowS = [c(1, 0.08), c(2, 0.08), c(4, 0.03), c(4, 0.13), c(4, 0.23), c(4, 0.33)];
  const out = c(6, 0);
  const bub: [number, number, string, number][] = [[10, 310, '10', c(2, 0.62)], [21, 410, '21', c(4, 0.42)], [32, 510, '32', c(4, 0.54)], [43, 610, '43', c(4, 0.66)], [54, 710, '54', c(4, 0.78)]];
  return (
    <>
      <Eq x={300} y={290} start={c(0, 0.1)} out={c(1, 0)} size={76} tex={`9\\times55=${col(GRN, '495')}`} />
      <Eq x={300} y={420} start={c(0, 0.5)} out={c(1, 0)} size={56} tex={`9\\times56=504`} mark="X" mstart={c(0, 0.7)} />
      <Card x={1000} y={300} w={760} start={c(0, 0.35)} out={c(1, 0)} size={52} border={PUR}>11a + b: from 1 to 55</Card>
      <Eq x={560} y={30} start={c(1, 0.05)} out={c(5, 0)} size={56} tex="11a+b" />
      <Eq x={560} y={30} start={c(5, 0.1)} out={out} size={64} tex={`55-5=${col(GRN, '50')}`} mark="V" mstart={c(5, 0.5)} />
      <Card x={140} y={310} w={790} start={c(6, 0.15)} size={56} border={PUR} center>Blocks: fast count</Card>
      <Card x={990} y={310} w={790} start={c(6, 0.45)} size={56} border={GRN} center>Place value: shows what's missing</Card>
      <Stage>
        <g opacity={1 - ease(f, out, 10)}>
          {/* b header */}
          <G s={rowS[0]}>
            {range(10).map((b) => <Lbl key={b} p={[CX(b), 190]} text={`${b}`} color={ORG} size={48} />)}
            <Lbl p={[380, 190]} text="b" color={ORG} size={52} />
          </G>
          {range(6).map((a) => (
            <g key={a}>
              <G s={rowS[a]}><Lbl p={[330, CY(a)]} text={`a = ${a}`} color={PUR} size={50} /></G>
              {range(10).map((b) => {
                const v = 11 * a + b;
                const dash = a === 0 && b === 0;
                const big = a === 5 && b > 0;
                return (
                  <G key={b} s={rowS[a] + 2 * b}>
                    <rect x={CX(b) - 56} y={CY(a) - 38} width={112} height={76} rx={16} fill={dash || big ? '#eceef4' : 'rgba(12,194,129,0.16)'} stroke={dash || big ? 'none' : GRN} strokeWidth={4} />
                    <Lbl p={[CX(b), CY(a) + 2]} text={dash ? '–' : `${v}`} color={dash || big ? GREY : C.ink} size={52} />
                  </G>
                );
              })}
            </g>
          ))}
          {/* L3: the jump from 9 to 11 */}
          <G s={c(3, 0.1)} out={c(4, 0)}>
            <path d={`M ${CX(9)} 300 L ${CX(9)} 310 L ${CX(0) + 20} 310`} fill="none" stroke={RED} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
            <path d={`M ${CX(0)} 328 l -20 -22 l 40 0 z`} fill={RED} transform="rotate(0)" />
          </G>
          {bub.map(([n, y, t, s]) => (
            <G key={n} s={s}>
              <rect x={1722} y={y - 38} width={120} height={76} rx={30} fill={C.card} stroke={RED} strokeWidth={6} strokeDasharray="12 9" />
              <Lbl p={[1782, y + 2]} text={t} color={RED} size={52} />
            </G>
          ))}
        </g>
      </Stage>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const lit: [number, number, number][] = [[3, c(0, 0), c(3, 0)], [4, c(3, 0), c(4, 0)], [2, c(4, 0), c(5, 0)], [0, c(5, 0), c(5, 0) + 400]];
  const Y = 600;
  const p = ease(f, c(2, 0.5), 14);
  return (
    <>
      <ChoiceRow x={420} y={90} start={4} size={72} lit={lit} />
      <Eq x={210} y={250} start={c(0, 0.3)} out={c(2, 0)} size={60} tex={`9\\times1,\\ 9\\times2,\\ \\ldots,\\ 9\\times55\\ \\to\\ ${col(RED, '55')}`} />
      <Eq x={300} y={300} start={c(3, 0.35)} size={60} color={RED} tex="55+1=56" />
      <Box x={900} y={300} start={c(3, 0.6)}><div style={{ background: RED, color: '#fff', borderRadius: 999, padding: '4px 28px', fontSize: 46, fontWeight: 900 }}>0 counted</div></Box>
      <Eq x={300} y={410} start={c(4, 0.25)} size={60} color={RED} tex="50+1=51" />
      <Box x={900} y={410} start={c(4, 0.45)}><div style={{ background: RED, color: '#fff', borderRadius: 999, padding: '4px 28px', fontSize: 46, fontWeight: 900 }}>0 counted</div></Box>
      <Box x={1290} y={410} start={c(4, 0.75)}><div style={{ fontSize: 52, textDecoration: `underline ${PUR} 6px`, textUnderlineOffset: 8 }}>{T('1\\le k', 56)}</div></Box>
      <Eq x={300} y={520} start={c(5, 0.2)} size={60} color={RED} tex="50-5=45" />
      {['100', '200', '300', '400', '500'].map((t, i) => (
        <Box key={t} x={300 + 190 * i} y={640} start={c(5, 0.4 + 0.07 * i)}>
          <div style={{ width: 150, boxSizing: 'border-box', textAlign: 'center', border: `6px dashed ${RED}`, color: RED, borderRadius: 20, padding: '4px 0', fontSize: 54, fontWeight: 900 }}>{t}</div>
        </Box>
      ))}
      <Box x={1280} y={645} start={c(5, 0.75)}><div style={{ fontSize: 48, fontWeight: 900, color: RED }}>forgotten blocks</div></Box>
      <Stage>
        {/* L1: circles */}
        <G s={c(1, 0.1)} out={c(2, 0)}>
          <ellipse cx={960} cy={560} rx={620} ry={230} fill="rgba(123,97,255,0.10)" stroke={PUR} strokeWidth={8} strokeDasharray="16 12" />
          <Lbl p={[960, 395]} text="multiples of 9" color={PUR} size={56} />
        </G>
        <G s={c(1, 0.5)} out={c(2, 0)}>
          <ellipse cx={960} cy={620} rx={290} ry={105} fill="rgba(12,194,129,0.16)" stroke={GRN} strokeWidth={8} />
          <Lbl p={[960, 620]} text="results" color={GRN} size={60} />
        </G>
        {/* L2: the track */}
        <G s={c(2, 0.05)} out={c(3, 0)}>
          <line x1={TX(150)} y1={Y} x2={1840} y2={Y} stroke={C.line} strokeWidth={10} strokeLinecap="round" />
          <Dot x={TX(180)} y={Y} color={GRN} label="180" />
          <Dot x={TX(198)} y={Y} color={GRN} label="198" />
          <circle cx={TX(189)} cy={Y} r={26} fill="none" stroke={RED} strokeWidth={8} strokeDasharray="9 8" opacity={p} />
          <Lbl p={[TX(189), Y + 70]} text="189" color={RED} size={48} />
          <Tag p={[TX(189), Y - 110]} text="9 × 21, skipped" bg={RED} size={48} />
        </G>
      </Stage>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const c = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Card x={120} y={130} w={1680} start={4} size={56} border={PUR}>
        <Mark on={c(0, 0.2)}><Tex tex="n" size={56} /> minus the sum of its digits</Mark>. How many integers <Tex tex="k" size={56} /> can we make?
      </Card>
      <Box y={420} start={c(1, 0.1)}><div style={{ fontSize: 120 }}>{T(`1\\le k\\le ${'{\\color{#7b61ff}900}'}`, 130)}</div></Box>
      <Box y={640} start={c(1, 0.55)}><div style={{ background: PUR, color: '#fff', borderRadius: 999, padding: '8px 40px', fontSize: 72, fontWeight: 900 }}>How many k?</div></Box>
    </>
  );
};

const VAns: SceneComponent = ({ scene }) => {
  const c = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Eq x={300} y={130} start={c(0, 0.45)} size={64} tex={`900-9=${col(GRN, '891')}`} mark="V" mstart={c(0, 0.8)} />
      <Eq x={300} y={240} start={c(1, 0.1)} size={60} tex={col(ORG, '9+1+0=10')} />
      <Eq x={300} y={330} start={c(1, 0.45)} size={64} tex={`910-10=${col(GRN, '900')}`} mark="V" mstart={c(1, 0.75)} />
      <Box x={1000} y={338} start={c(1, 0.8)}><div style={{ background: GRN, color: '#fff', borderRadius: 999, padding: '4px 28px', fontSize: 46, fontWeight: 900 }}>exactly on the limit</div></Box>
      <Eq x={300} y={450} start={c(2, 0.1)} size={60} tex={col(ORG, '9+2+0=11')} />
      <Eq x={300} y={540} start={c(2, 0.45)} size={64} tex={`920-11=${col(RED, '909')}`} mark="X" mstart={c(2, 0.75)} />
      <Eq x={300} y={680} start={c(3, 0.2)} size={56} tex="10\times1,\ \ldots,\ 10\times91" />
      <Pill x={1010} y={685} start={c(4, 0.1)} color={PUR} size={54}>91 blocks</Pill>
      <Badge x={1640} y={560} value="91" start={c(4, 0.4)} />
      <Chime start={Math.max(0, c(4, 0.9))} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const c = (i: number, t = 0) => at(scene, i, t);
  const Y = 520;
  return (
    <>
      <Eq x={1480} y={200} start={c(0, 0.55)} size={80} tex={`\\to\\ ${col(GRN, '126')}`} />
      <Pill x={170} y={640} start={c(2, 0.2)} color={OK} size={54}><Tick s={46} color="#fff" /> 500</Pill>
      <Pill x={420} y={640} start={c(2, 0.3)} color={RED} size={54}><Cross s={46} color="#fff" /> 510</Pill>
      <Pill x={780} y={640} start={c(2, 0.5)} color={OK} size={54}><Tick s={46} color="#fff" /> 910</Pill>
      <Pill x={1030} y={640} start={c(2, 0.6)} color={RED} size={54}><Cross s={46} color="#fff" /> 920</Pill>
      <Pill x={1330} y={640} start={c(2, 0.8)} color={PUR} size={50}>test the next block</Pill>
      <Stage>
        {range(10).map((i) => (
          <G key={i} s={c(0, 0.05 + 0.04 * i)}><Tile p={[210 + 118 * i, 235]} t={`13${i}`} w={104} h={80} fs={46} /></G>
        ))}
        <G s={c(1, 0.05)}><line x1={TX(170)} y1={Y} x2={1840} y2={Y} stroke={C.line} strokeWidth={10} strokeLinecap="round" /></G>
        <G s={c(1, 0.2)}><Dot x={TX(180)} y={Y} color={GRN} label="180" /></G>
        <G s={c(1, 0.4)}><circle cx={TX(189)} cy={Y} r={24} fill="none" stroke={RED} strokeWidth={8} strokeDasharray="9 8" /><Lbl p={[TX(189), Y + 70]} text="(189)" color={RED} size={48} /></G>
        <G s={c(1, 0.6)}><Dot x={TX(198)} y={Y} color={GRN} label="198" /></G>
      </Stage>
      <SignOff start={at(scene, 3, 0.1)} text="Keep that pencil moving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-block': Block,
  'sol1-climb': Climb,
  'sol1-count': Count,
  'sol2-place': Place,
  'sol2-list': List,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-sol': VAns,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): hook "What's Left?", 137 minus its digits. No answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={["What's", <span style={{ color: RED }}>Left?</span>]}>
    <svg viewBox="0 0 420 640" style={{ width: '100%', height: '100%' }}>
      <rect x={30} y={40} width={360} height={150} rx={30} fill={PUR} />
      <text x={210} y={118} fontFamily={NUNITO} fontWeight={900} fontSize={120} textAnchor="middle" dominantBaseline="central" fill="#fff">137</text>
      <text x={210} y={290} fontFamily={NUNITO} fontWeight={900} fontSize={84} textAnchor="middle" dominantBaseline="central" fill={ORG}>− 1 − 3 − 7</text>
      <rect x={30} y={390} width={360} height={150} rx={30} fill="none" stroke={RED} strokeWidth={10} strokeDasharray="22 14" />
      <text x={210} y={468} fontFamily={NUNITO} fontWeight={900} fontSize={120} textAnchor="middle" dominantBaseline="central" fill={RED}>?</text>
    </svg>
  </ThumbFrame>
);

export type { Scene };
