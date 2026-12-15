import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Answer, Confetti, Mark } from '../../lib/ui';

export const SLUG = '2026-12-15-digit-sum-13-bases';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GRN = '#0cc281';
const VIO = '#7b61ff';
const RED = C.red;
const OK = C.green;
const GREYB = '#cfd5e3';

const L = (s: Scene) => (i: number, t = 0) => at(s, i, t);

// ---------- primitives ----------
const Fd: React.FC<{ x: number; y: number; s?: number; e?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, s = -99, e = 1e9, style, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, s, 10) * (1 - ease(f, e, 10));
  if (p < 0.003) return null;
  const rise = (1 - ease(f, s, 10)) * 16;
  return <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, calc(-50% + ${rise}px))`, opacity: p, whiteSpace: 'nowrap', ...style }}>{children}</div>;
};
const G: React.FC<{ s?: number; e?: number; children: React.ReactNode }> = ({ s = -99, e = 1e9, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, s, 10) * (1 - ease(f, e, 10));
  if (p < 0.003) return null;
  return <AbsoluteFill style={{ opacity: p }}>{children}</AbsoluteFill>;
};
const T: React.FC<{ tex: string; size?: number; color?: string }> = ({ tex, size = 64, color }) => <Tex tex={tex} size={size} color={color} />;
const Txt: React.FC<{ size?: number; color?: string; weight?: number; children: React.ReactNode }> = ({ size = 52, color = C.ink, weight = 800, children }) => (
  <div style={{ fontSize: size, fontWeight: weight, color, whiteSpace: 'nowrap' }}>{children}</div>
);
const Pill: React.FC<{ bg: string; size?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ bg, size = 50, style, children }) => (
  <div style={{ background: bg, color: '#fff', borderRadius: 999, padding: '8px 36px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', ...style }}>{children}</div>
);
const Ck: React.FC<{ size?: number }> = ({ size = 70 }) => (
  <svg width={size} height={size} viewBox="0 0 54 54">
    <circle cx={27} cy={27} r={27} fill={OK} />
    <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
const Xm: React.FC<{ size?: number }> = ({ size = 70 }) => (
  <svg width={size} height={size} viewBox="0 0 54 54">
    <circle cx={27} cy={27} r={27} fill={RED} />
    <path d="M16 16 L38 38 M38 16 L16 38" stroke="#fff" strokeWidth={6} strokeLinecap="round" />
  </svg>
);
const Box: React.FC<{ w: number; h: number; border?: string; bg?: string; style?: React.CSSProperties; children?: React.ReactNode }> = ({ w, h, border = GREYB, bg = C.card, style, children }) => (
  <div style={{ width: w, height: h, boxSizing: 'border-box', background: bg, borderRadius: 26, border: `6px solid ${border}`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', ...style }}>{children}</div>
);

type Col = 'n' | 'g' | 'p' | 'r';
const TS: Record<Col, { bg: string; bd: string }> = {
  n: { bg: '#fff', bd: GREYB },
  g: { bg: 'rgba(12,194,129,0.16)', bd: GRN },
  p: { bg: 'rgba(123,97,255,0.14)', bd: VIO },
  r: { bg: 'rgba(239,67,67,0.10)', bd: RED },
};
/** One digit tile (inline; place it with Fd). A multi-character digit like 12 is ONE tile. */
const TileI: React.FC<{ d: string | number; size?: number; col?: Col }> = ({ d, size = 120, col = 'n' }) => (
  <div style={{ width: size, height: size, boxSizing: 'border-box', borderRadius: size * 0.18, background: TS[col].bg, border: `${Math.max(4, size * 0.04)}px solid ${TS[col].bd}`, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.6, fontWeight: 900, color: C.ink }}>{d}</div>
);
/** A row of digit tiles centred on x0 + k * pitch (k from 0), appearing one by one. */
const TRow: React.FC<{ digits: (string | number)[]; x0: number; y: number; pitch: number; size: number; s: number; per?: number; col?: Col; e?: number }> = ({ digits, x0, y, pitch, size, s, per = 6, col = 'n', e }) => (
  <>
    {digits.map((d, k) => (
      <Fd key={k} x={x0 + k * pitch} y={y} s={s + k * per} e={e}>
        <TileI d={d} size={size} col={col} />
      </Fd>
    ))}
  </>
);

// ---------- question card ----------
const CHOICES = ['3', '4', '5', '6', '8'];
const Chips: React.FC<{ cx: number; y: number; starts: number[]; lit?: number; litAt?: number; size?: number }> = ({ cx, y, starts, lit, litAt = 0, size = 60 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {CHOICES.map((c, i) => {
        const p = ease(f, starts[i] ?? -99, 10);
        if (p < 0.003) return null;
        const l = lit === i ? ease(f, litAt, 12) : 0;
        return (
          <div key={c} style={{ position: 'absolute', left: cx + (i - 2) * 224, top: y, width: 200, height: 96, transform: `translate(-50%, calc(-50% + ${(1 - p) * 16}px))`, opacity: p, boxSizing: 'border-box', background: C.card, borderRadius: 24, border: `${l > 0.4 ? 8 : 5}px solid ${l > 0.4 ? OK : GREYB}`, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ fontSize: 36, fontWeight: 800, color: C.muted }}>{'ABCDE'[i]}</span>
            <span style={{ fontSize: size, fontWeight: 900, color: C.ink }}>{c}</span>
            {l > 0.01 && <div style={{ position: 'absolute', right: -18, top: -26, opacity: l, transform: `scale(${0.6 + 0.4 * l})` }}><Ck size={58} /></div>}
          </div>
        );
      })}
    </>
  );
};
const QCard: React.FC<{ y: number; start?: number; m1?: number; m2?: number; m3?: number; header?: boolean }> = ({ y, start = -99, m1 = 1e9, m2 = 1e9, m3 = 1e9, header = true }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 12);
  if (p < 0.003) return null;
  const s = 54;
  return (
    <div style={{ position: 'absolute', left: 110, top: y, width: 1700, boxSizing: 'border-box', opacity: p, background: C.card, borderRadius: 28, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', padding: '22px 40px', textAlign: 'center', fontSize: s, fontWeight: 600, lineHeight: 1.45 }}>
      {header && <div style={{ position: 'absolute', left: 40, top: -24, background: VIO, color: '#fff', borderRadius: 999, padding: '2px 24px', fontSize: 32, fontWeight: 800 }}>AMC 10-style</div>}
      For <Mark on={m1}>how many bases <Tex tex={'b \\ge 2'} size={s + 4} /></Mark> is <Mark on={m2}>the sum of the digits of <Tex tex={'2026'} size={s + 4} /></Mark>, written in base <Tex tex={'b'} size={s + 4} />, <Mark on={m3}>equal to <Tex tex={'13'} size={s + 4} /></Mark>?
    </div>
  );
};
const VCard: React.FC<{ y: number; start?: number; m1?: number; m2?: number }> = ({ y, start = -99, m1 = 1e9, m2 = 1e9 }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 12);
  if (p < 0.003) return null;
  const s = 58;
  return (
    <div style={{ position: 'absolute', left: 160, top: y, width: 1600, boxSizing: 'border-box', opacity: p, background: C.card, borderRadius: 28, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', padding: '26px 40px', textAlign: 'center', fontSize: s, fontWeight: 600, lineHeight: 1.45 }}>
      For <Mark on={m1}>how many bases <Tex tex={'b'} size={s + 4} /></Mark> is<br /><Mark on={m2}>the digit sum of <Tex tex={'100'} size={s + 4} /> equal to <Tex tex={'9'} size={s + 4} /></Mark>?
    </div>
  );
};
const PauseCountdown: React.FC<{ scene: Scene; y: number }> = ({ scene, y }) => (
  <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.66)', transformOrigin: `960px ${y}px` }}>
    <Countdown scene={scene} seconds={5} x={960} y={y} tick={TICK} />
  </div>
);

// ---------- divisor chips ----------
const DV = [1, 3, 11, 33, 61, 183, 671, 2013];
const cxD = (i: number) => 960 + (i - 3.5) * 215;
const DivChips: React.FC<{ vals: number[]; y: number; starts: number[]; grey?: number[]; greyAt?: number; lit?: number[]; litAt?: number; e?: number }> = ({ vals, y, starts, grey = [], greyAt = 1e9, lit = [], litAt = 1e9, e }) => {
  const f = useCurrentFrame();
  return (
    <>
      {vals.map((v, i) => {
        const g = grey.includes(i) ? ease(f, greyAt, 12) : 0;
        const li = lit.includes(i) ? ease(f, litAt, 12) : 0;
        return (
          <Fd key={v} x={cxD(i)} y={y} s={starts[i]} e={e}>
            <Box w={180} h={100} border={li > 0.4 ? VIO : GREYB} bg={li > 0.4 ? 'rgba(123,97,255,0.16)' : '#fff'} style={{ fontSize: 58, fontWeight: 900, color: g > 0.4 ? '#b9bfcc' : C.ink, opacity: 1 - 0.5 * g }}>{v}</Box>
          </Fd>
        );
      })}
    </>
  );
};

// ---------- base ruler (schematic, not to scale) ----------
const ZONES = [
  { x0: 150, w: 600, a: '2 … 45', b: '3+ digits', col: VIO },
  { x0: 770, w: 560, a: '46 … 2026', b: '2 digits', col: GRN },
  { x0: 1350, w: 420, a: '2027 …', b: '1 digit', col: C.muted },
];
const Ruler: React.FC<{ y: number; starts: number[]; hi?: number; hiAt?: number; red?: number; redAt?: number; e?: number }> = ({ y, starts, hi, hiAt = 1e9, red, redAt = 1e9, e }) => {
  const f = useCurrentFrame();
  const h = hi === undefined ? 0 : ease(f, hiAt, 14);
  return (
    <>
      {ZONES.map((z, i) => {
        const dim = hi !== undefined && i !== hi ? 0.35 * h : 0;
        const r = red === i ? ease(f, redAt, 12) : 0;
        return (
          <Fd key={i} x={z.x0 + z.w / 2} y={y} s={starts[i]} e={e}>
            <div style={{ opacity: 1 - dim, textAlign: 'center' }}>
              <Box w={z.w} h={120} border={r > 0.4 ? RED : z.col} bg={r > 0.4 ? 'rgba(239,67,67,0.10)' : '#fff'} style={{ fontSize: 58, fontWeight: 900 }}>{z.a}</Box>
              <div style={{ fontSize: 52, fontWeight: 900, color: r > 0.4 ? RED : z.col, marginTop: 14 }}>{z.b}</div>
            </div>
          </Fd>
        );
      })}
      {red !== undefined && (
        <Fd x={ZONES[red].x0 + ZONES[red].w / 2} y={y + 150} s={redAt} e={e}><Xm size={80} /></Fd>
      )}
    </>
  );
};

// ---------- check row: label + tiles + sum + mark ----------
const CheckRow: React.FC<{ label: string; y: number; digits: (string | number)[]; size: number; pitch: number; x0: number; s: number; dur: number; sum: number; ok: boolean; e?: number }> = ({ label, y, digits, size, pitch, x0, s, dur, sum, ok, e }) => {
  const n = digits.length;
  const per = dur / n;
  const sx = x0 + (n - 1) * pitch + size / 2 + 120;
  const end = s + Math.round(dur) + 6;
  return (
    <>
      <Fd x={250} y={y} s={s} e={e}><Txt size={58} color={C.ink}>{label}</Txt></Fd>
      {digits.map((d, k) => (
        <Fd key={k} x={x0 + k * pitch} y={y} s={s + Math.round(k * per)} e={e}><TileI d={d} size={size} col={ok ? 'g' : 'n'} /></Fd>
      ))}
      <Fd x={sx} y={y} s={end} e={e}><Txt size={76} color={ok ? OK : RED} weight={900}>= {sum}</Txt></Fd>
      <Fd x={sx + 140} y={y} s={end + 4} e={e}>{ok ? <Ck size={68} /> : <Xm size={68} />}</Fd>
    </>
  );
};

// ---------- intro ----------
const PV4 = ['1024', '256', '64', '16', '4', '1'];
const D4 = [1, 3, 3, 2, 2, 2];
const Intro: SceneComponent = ({ scene }) => {
  const l = L(scene);
  return (
    <AbsoluteFill>
      <Fd x={330} y={300}><Txt size={160} weight={900}>2026</Txt></Fd>
      <Fd x={735} y={250} s={l(0, 0.12)}><Txt size={60} color={VIO} weight={900}>base 4</Txt></Fd>
      <Fd x={735} y={325} s={l(0, 0.12)}>
        <svg width={230} height={50} viewBox="0 0 230 50"><path d="M10 25 H205 M180 8 L208 25 L180 42" stroke={VIO} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </Fd>
      <TRow digits={D4} x0={1360 - 375} y={300} pitch={150} size={126} s={l(0, 0.25)} per={Math.round(scene.lines[0].frames * 0.08)} />
      {PV4.map((v, k) => (
        <Fd key={k} x={1360 - 375 + k * 150} y={415} s={l(0, 0.7 + k * 0.03)}><Txt size={52} color={C.muted} weight={800}>{v}</Txt></Fd>
      ))}
      <Fd x={960} y={620} s={l(0, 0.6)}>
        <Txt size={90} weight={900}>1 + 3 + 3 + 2 + 2 + 2 = <span style={{ color: OK }}>13</span></Txt>
      </Fd>
      <Fd x={960} y={770} s={l(1, 0.2)}><Pill bg={VIO} size={58}>other bases?</Pill></Fd>
    </AbsoluteFill>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const l = L(scene);
  return (
    <AbsoluteFill>
      <QCard y={230} start={l(0, 0.05)} m1={l(1, 0.5)} m2={l(2, 0.3)} m3={l(2, 0.75)} />
      <Chips cx={960} y={640} starts={[0.05, 0.12, 0.19, 0.26, 0.33].map((t) => l(2, t))} />
    </AbsoluteFill>
  );
};

// ---------- asked ----------
const PLACES = ['…', 'b²', 'b', '1'];
const Asked: SceneComponent = ({ scene }) => {
  const l = L(scene);
  return (
    <AbsoluteFill>
      <G s={-99} e={l(1, 0)}>
        {PLACES.map((p, k) => (
          <Fd key={k} x={960 + (k - 1.5) * 280} y={380} s={l(0, 0.1 + k * 0.08)}>
            <Box w={200} h={130} border={k === 0 ? GREYB : VIO} style={{ fontSize: 70, fontWeight: 900 }}>{p}</Box>
          </Fd>
        ))}
        {[0, 1, 2].map((k) => (
          <Fd key={k} x={960 + (k - 1) * 280} y={250} s={l(0, 0.35 + k * 0.1)}><Txt size={54} color={GRN} weight={900}>← ×b</Txt></Fd>
        ))}
        <Fd x={960} y={560} s={l(0, 0.7)}><Pill bg={RED} size={56}>every digit &lt; b</Pill></Fd>
      </G>
      <G s={l(1, 0.02)} e={l(2, 0)}>
        <Fd x={960} y={200} s={l(1, 0.05)}><Txt size={64} color={VIO} weight={900}>base 20</Txt></Fd>
        <Fd x={560} y={380} s={l(1, 0.3)}><TileI d={15} size={190} col="g" /></Fd>
        <Fd x={690} y={300} s={l(1, 0.55)}><Ck size={72} /></Fd>
        <Fd x={560} y={540} s={l(1, 0.5)}><Txt size={52} color={C.muted}>one digit</Txt></Fd>
        <Fd x={1290} y={380} s={l(1, 0.65)} style={{ display: 'flex', gap: 24 }}><TileI d={1} size={160} col="r" /><TileI d={5} size={160} col="r" /></Fd>
        <Fd x={1290} y={380} s={l(1, 0.75)}>
          <svg width={400} height={200} viewBox="0 0 400 200"><path d="M10 180 L390 20" stroke={RED} strokeWidth={14} strokeLinecap="round" /></svg>
        </Fd>
        <Fd x={1290} y={540} s={l(1, 0.75)}><Xm size={72} /></Fd>
        <Fd x={960} y={660} s={l(1, 0.85)}><T tex={'15 < 20'} size={72} /></Fd>
      </G>
      <G s={l(2, 0.05)}>
        <Fd x={960} y={400} s={l(2, 0.1)}>
          <Box w={1300} h={260} border={GRN} style={{ flexDirection: 'column', gap: 10 }}>
            <Txt size={72} weight={900}>digit sum = <span style={{ color: OK }}>13</span></Txt>
            <Txt size={60} color={VIO} weight={900}>count the bases <T tex={'b'} size={68} /></Txt>
          </Box>
        </Fd>
      </G>
    </AbsoluteFill>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <AbsoluteFill>
    <QCard y={120} header={false} start={-99} />
    <Chips cx={960} y={415} starts={[-99, -99, -99, -99, -99]} size={52} />
    <PauseCountdown scene={scene} y={650} />
  </AbsoluteFill>
);

// ---------- sol1-two ----------
const Sol1Two: SceneComponent = ({ scene }) => {
  const l = L(scene);
  const f = useCurrentFrame();
  const cancelled = f >= l(5, 0.05);
  return (
    <AbsoluteFill>
      <G s={-99} e={l(3, 0)}>
        <Ruler y={320} starts={[0.1, 0.35, 0.6].map((t) => l(0, t))} red={2} redAt={l(1, 0.5)} />
        <Fd x={1500} y={190} s={l(0, 0.05)}><Txt size={52} color={C.muted}>base b →</Txt></Fd>
        <Fd x={760} y={165} s={l(2, 0.3)}><T tex={'45^2 = 2025'} size={64} /></Fd>
        <Fd x={760} y={225} s={l(2, 0.45)}><svg width={30} height={36} viewBox="0 0 30 36"><path d="M15 2 V30 M5 20 L15 32 L25 20" stroke={GRN} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg></Fd>
        <Fd x={1550} y={560} s={l(1, 0.55)}><Txt size={54} color={RED} weight={900}>digit sum = 2026</Txt></Fd>
      </G>
      <G s={l(3, 0.02)}>
        <Fd x={960} y={170} s={l(3, 0.05)}><Pill bg={GRN} size={46} style={{ padding: '4px 30px' }}>2 digits</Pill></Fd>
        <Fd x={885} y={265} s={l(3, 0.15)}><TileI d="a" size={104} col="g" /></Fd>
        <Fd x={1005} y={265} s={l(3, 0.25)}><TileI d="c" size={104} col="p" /></Fd>
        <Fd x={1110} y={300} s={l(3, 0.3)}><Txt size={56} color={C.muted}>b</Txt></Fd>
        <Fd x={960} y={395} s={l(3, 0.55)}><T tex={'2026 = a \\times b + c'} size={68} /></Fd>
        <Fd x={960} y={490} s={l(4, 0.1)}><T tex={'a + c = 13'} size={68} /></Fd>
        <Fd x={960} y={585} s={l(4, 0.5)}>
          {cancelled ? <T tex={'2026 - 13 = a \\times b \\cancel{+ c} - a \\cancel{- c}'} size={64} /> : <T tex={'2026 - 13 = a \\times b + c - a - c'} size={64} />}
        </Fd>
        <Fd x={960} y={685} s={l(5, 0.3)}><T tex={'2013 = a \\times b - a'} size={68} /></Fd>
        <Fd x={960} y={785} s={l(5, 0.6)}>
          <Box w={760} h={96} border={GRN} bg="rgba(12,194,129,0.1)"><T tex={'= a \\times (b - 1)'} size={70} /></Box>
        </Fd>
      </G>
    </AbsoluteFill>
  );
};

// ---------- sol1-divisors ----------
const Node: React.FC<{ x: number; y: number; s: number; v: number; col?: string }> = ({ x, y, s, v, col = GREYB }) => (
  <Fd x={x} y={y} s={s}><Box w={190} h={100} border={col} style={{ fontSize: 58, fontWeight: 900 }}>{v}</Box></Fd>
);
const TABLE: { a: number; bm: number; b: number; d: (number)[] }[] = [
  { a: 1, bm: 2013, b: 2014, d: [1, 12] },
  { a: 3, bm: 671, b: 672, d: [3, 10] },
  { a: 11, bm: 183, b: 184, d: [11, 2] },
];
const TX = [200, 500, 800, 1200, 1560];
const Sol1Divisors: SceneComponent = ({ scene }) => {
  const l = L(scene);
  return (
    <AbsoluteFill>
      <G s={-99} e={l(3, 0)}>
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
          {[
            [600, 280, 440, 330, 0.25],
            [600, 280, 760, 330, 0.3],
            [760, 430, 620, 480, 0.55],
            [760, 430, 900, 480, 0.6],
          ].map(([x1, y1, x2, y2, t], i) => {
            const f0 = l(0, t as number);
            return <LineDraw key={i} x1={x1 as number} y1={y1 as number} x2={x2 as number} y2={y2 as number} s={f0} />;
          })}
        </svg>
        <Node x={600} y={230} s={l(0, 0.05)} v={2013} />
        <Node x={440} y={380} s={l(0, 0.3)} v={3} />
        <Node x={760} y={380} s={l(0, 0.35)} v={671} />
        <Node x={620} y={530} s={l(0, 0.6)} v={11} />
        <Node x={900} y={530} s={l(0, 0.65)} v={61} />
        <Fd x={1430} y={380} s={l(0, 0.75)}><T tex={'2013 = 3 \\times 11 \\times 61'} size={64} /></Fd>
        <DivChips vals={DV} y={730} starts={range(8).map((i) => l(1, 0.04 + i * 0.1))} grey={[3, 4, 5, 6, 7]} greyAt={l(2, 0.45)} lit={[0, 1, 2]} litAt={l(2, 0.55)} />
        <Fd x={1480} y={530} s={l(2, 0.15)}><T tex={'a \\le 13'} size={72} /></Fd>
      </G>
      <G s={l(3, 0)}>
        {['a', 'b − 1', 'base b', 'digits', 'sum'].map((h, i) => (
          <Fd key={i} x={TX[i]} y={240} s={l(3, 0.05)}><Txt size={54} color={C.muted} weight={900}>{h}</Txt></Fd>
        ))}
        {TABLE.map((r, i) => {
          const s = l(3 + i, 0.1);
          return (
            <G key={i} s={s}>
              <Fd x={TX[0]} y={400 + i * 140} s={s}><Txt size={70} weight={900}>{r.a}</Txt></Fd>
              <Fd x={TX[1]} y={400 + i * 140} s={s + 6}><Txt size={70} weight={900}>{r.bm}</Txt></Fd>
              <Fd x={TX[2]} y={400 + i * 140} s={s + 12}><Txt size={70} weight={900} color={VIO}>{r.b}</Txt></Fd>
              <Fd x={TX[3] - 70} y={400 + i * 140} s={s + 20}><TileI d={r.d[0]} size={104} col="g" /></Fd>
              <Fd x={TX[3] + 70} y={400 + i * 140} s={s + 26}><TileI d={r.d[1]} size={104} col="g" /></Fd>
              <Fd x={TX[4]} y={400 + i * 140} s={l(3 + i, 0.75)}><Txt size={76} weight={900} color={OK}>13</Txt></Fd>
              <Fd x={1780} y={400 + i * 140} s={l(6, 0.1 + i * 0.12)}><Ck size={68} /></Fd>
            </G>
          );
        })}
        <Fd x={960} y={790} s={l(6, 0.5)}><Pill bg={OK} size={56}>3 bases so far</Pill></Fd>
      </G>
    </AbsoluteFill>
  );
};
const LineDraw: React.FC<{ x1: number; y1: number; x2: number; y2: number; s: number }> = ({ x1, y1, x2, y2, s }) => {
  const f = useCurrentFrame();
  const p = ease(f, s, 14);
  return <line x1={x1} y1={y1} x2={x1 + (x2 - x1) * p} y2={y1 + (y2 - y1) * p} stroke={C.muted} strokeWidth={6} strokeLinecap="round" />;
};

// ---------- sol1-small ----------
const Dot: React.FC<{ x: number; y: number; r: number; col: string; s?: number }> = ({ x, y, r, col, s = -99 }) => (
  <Fd x={x} y={y} s={s}><div style={{ width: r * 2, height: r * 2, borderRadius: '50%', background: col }} /></Fd>
);
const Sol1Small: SceneComponent = ({ scene }) => {
  const l = L(scene);
  const f = useCurrentFrame();
  // bundle: 12 dots, 6 per row, centre (560, 380)
  const slide = ease(f, l(1, 0.5), 20);
  const bx = (k: number) => 560 + ((k % 6) - 2.5) * 70;
  const by = (k: number) => 360 + (Math.floor(k / 6) - 0.5) * 70;
  return (
    <AbsoluteFill>
      {/* L0 ruler with left zone */}
      <G s={-99} e={l(1, 0)}>
        <Ruler y={330} starts={[-99, -99, -99]} hi={0} hiAt={l(0, 0.3)} />
        <Fd x={960} y={560} s={l(0, 0.6)}><Txt size={58} color={VIO} weight={900}>b ≤ 45: three or more digits</Txt></Fd>
      </G>
      {/* L1 bundle */}
      <G s={l(1, 0.02)} e={l(2, 0)}>
        {range(12).map((k) => {
          const extra = k === 11;
          const x = extra ? bx(k) + slide * 330 : bx(k);
          const y = by(k) + (extra ? slide * 30 : 0);
          return <Dot key={k} x={x} y={y} r={26} col={extra ? VIO : GRN} s={l(1, 0.05)} />;
        })}
        <Fd x={560} y={235} s={l(1, 0.2)}><Txt size={56} color={C.muted} weight={900}>a bundle of b</Txt></Fd>
        <Fd x={560} y={480} s={l(1, 0.5)}><Txt size={52} color={GRN} weight={900}>b − 1</Txt></Fd>
        <Fd x={1000} y={480} s={l(1, 0.55)}><Txt size={52} color={VIO} weight={900}>+ 1</Txt></Fd>
        <Fd x={960} y={680} s={l(1, 0.6)}><T tex={'b = (b - 1) + 1'} size={84} /></Fd>
      </G>
      {/* L2 square */}
      <G s={l(2, 0.02)} e={l(3, 0)}>
        {range(144).map((k) => {
          const r = Math.floor(k / 12);
          const c = k % 12;
          const corner = k === 143;
          return <Dot key={k} x={420 + c * 36 + (corner ? 26 : 0)} y={215 + r * 36 + (corner ? 26 : 0)} r={14} col={corner ? VIO : GRN} s={l(2, 0.05)} />;
        })}
        <Fd x={620} y={680} s={l(2, 0.15)}><Txt size={54} color={C.muted} weight={900}>b × b dots</Txt></Fd>
        <Fd x={1300} y={330} s={l(2, 0.3)}><T tex={'b^2 - 1'} size={84} /></Fd>
        <Fd x={1300} y={480} s={l(2, 0.55)}><T tex={'= (b - 1) \\times (b + 1)'} size={76} /></Fd>
      </G>
      {/* L3 places */}
      <G s={l(3, 0.02)} e={l(7, 0)}>
        {['b²', 'b', '1'].map((p, k) => (
          <Fd key={k} x={440 + k * 520} y={260} s={l(3, 0.05 + k * 0.08)}>
            <Box w={220} h={120} border={VIO} style={{ fontSize: 70, fontWeight: 900 }}>{p}</Box>
          </Fd>
        ))}
        {[0, 1, 2].map((k) => (
          <Fd key={k} x={440 + k * 520} y={400} s={l(3, 0.3 + k * 0.1)}>
            <div style={{ textAlign: 'center', fontSize: 50, fontWeight: 900, lineHeight: 1.2 }}><span style={{ color: GRN }}>multiple of b − 1</span><br /><span style={{ color: VIO }}>+ 1</span></div>
          </Fd>
        ))}
        <Fd x={960} y={525} s={l(4, 0.2)}>
          <T tex={'3 \\cdot b^2 = 3 \\cdot (\\text{multiple of } b - 1) + 3'} size={64} />
        </Fd>
        <Fd x={960} y={645} s={l(5, 0.2)}>
          <Txt size={62} weight={900}>2026 = <span style={{ color: GRN }}>(multiple of b − 1)</span> + <span style={{ color: VIO }}>digit sum</span></Txt>
        </Fd>
        <Fd x={960} y={780} s={l(6, 0.2)}><T tex={'b - 1 \\text{ divides } 2026 - 13 = 2013'} size={68} /></Fd>
      </G>
      {/* L6 chips */}
      <G s={l(7, 0.02)} e={l(8, 0)}>
        <DivChips vals={DV} y={340} starts={range(8).map(() => -99)} grey={[4, 5, 6, 7]} greyAt={l(7, 0.35)} lit={[0, 1, 2, 3]} litAt={l(7, 0.4)} />
        <Fd x={960} y={200} s={l(7, 0.1)}><Pill bg={RED} size={50}>below 46</Pill></Fd>
        <Fd x={960} y={560} s={l(7, 0.6)}><Txt size={72} weight={900}>bases <span style={{ color: VIO }}>2, 4, 12, 34</span></Txt></Fd>
      </G>
      {/* L7-L10 check rows */}
      <G s={l(8, 0.02)} e={l(12, 0)}>
        <CheckRow label="base 2" y={260} digits={[1, 1, 1, 1, 1, 1, 0, 1, 0, 1, 0]} size={84} pitch={92} x0={480} s={l(8, 0.05)} dur={scene.lines[8].frames * 0.5} sum={8} ok={false} />
        <CheckRow label="base 4" y={420} digits={[1, 3, 3, 2, 2, 2]} size={110} pitch={128} x0={480} s={l(9, 0.05)} dur={scene.lines[9].frames * 0.5} sum={13} ok />
        <CheckRow label="base 12" y={580} digits={[1, 2, 0, 10]} size={110} pitch={128} x0={480} s={l(10, 0.05)} dur={scene.lines[10].frames * 0.5} sum={13} ok />
        <CheckRow label="base 34" y={740} digits={[1, 25, 20]} size={110} pitch={128} x0={480} s={l(11, 0.05)} dur={scene.lines[11].frames * 0.5} sum={46} ok={false} />
      </G>
      {/* L11 reveal */}
      <G s={l(12, 0.02)}>
        <Fd x={700} y={300} s={l(12, 0.05)}><Pill bg={VIO} size={56}>3 big + 2 small</Pill></Fd>
        <Answer x={1400} y={330} value="5" start={l(12, 0.93)} chime={CHIME} />
        {f >= l(12, 0.93) && <Confetti x={1400} y={330} start={l(12, 0.93)} seed={7} />}
        <Chips cx={960} y={680} starts={[0.1, 0.1, 0.1, 0.1, 0.1].map((t) => l(12, t))} lit={2} litAt={l(12, 0.93)} />
      </G>
    </AbsoluteFill>
  );
};

// ---------- sol2 ----------
const CAND = [2, 4, 12, 34, 62, 184, 672, 2014];
const OKS = [false, true, true, false, false, true, true, true];
const Sol2: SceneComponent = ({ scene }) => {
  const l = L(scene);
  return (
    <AbsoluteFill>
      <G s={-99} e={l(2, 0)}>
        <Fd x={960} y={190} s={l(0, 0.2)}><Pill bg={VIO} size={56}>casting out nines (base 10)</Pill></Fd>
        <Fd x={960} y={340} s={l(1, 0.1)}><T tex={'2 + 0 + 2 + 6 = 10'} size={88} /></Fd>
        <Fd x={560} y={500} s={l(1, 0.4)}><Box w={760} h={110} border={GRN} style={{ fontSize: 52, fontWeight: 900 }}>2026 ÷ 9 → remainder 1</Box></Fd>
        <Fd x={1380} y={500} s={l(1, 0.65)}><Box w={700} h={110} border={VIO} style={{ fontSize: 52, fontWeight: 900 }}>10 ÷ 9 → remainder 1</Box></Fd>
      </G>
      <G s={l(2, 0.02)} e={l(3, 0)}>
        {[['10', '9'], ['100', '99'], ['1000', '999']].map(([a, b], i) => (
          <G key={i} s={l(2, 0.1 + i * 0.22)}>
            <Fd x={700} y={290 + i * 140} s={l(2, 0.1 + i * 0.22)}><T tex={`${a} = ${b} + 1`} size={84} /></Fd>
            <Fd x={1450} y={290 + i * 140} s={l(2, 0.2 + i * 0.22)}><Pill bg={GRN} size={46} style={{ padding: '4px 28px' }}>{b} = multiple of 9</Pill></Fd>
          </G>
        ))}
      </G>
      <G s={l(3, 0.02)} e={l(4, 0)}>
        <Fd x={960} y={300} s={l(3, 0.1)}><div style={{ display: 'flex', alignItems: 'center', gap: 30 }}><Txt size={64} color={C.muted}>base 10: 9</Txt><Txt size={70} color={VIO}>→</Txt><Txt size={64} color={VIO}>base b: b − 1</Txt></div></Fd>
        <Fd x={960} y={520} s={l(3, 0.5)}><T tex={'b - 1 \\text{ divides } 2013'} size={92} /></Fd>
      </G>
      <G s={l(4, 0.02)}>
        <Fd x={960} y={190} s={l(4, 0.05)}><Txt size={54} color={C.muted} weight={900}>candidate bases</Txt></Fd>
        <DivChips vals={CAND} y={330} starts={range(8).map((i) => l(4, 0.1 + i * 0.09))} />
        {/* L5 */}
        <G s={l(5, 0.1)} e={l(6, 0)}>
          <Fd x={cxD(4)} y={425} s={l(5, 0.1)}><svg width={40} height={40} viewBox="0 0 40 40"><path d="M20 4 V32 M8 22 L20 34 L32 22" stroke={RED} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg></Fd>
          <Fd x={900} y={540} s={l(5, 0.25)}><TileI d={32} size={120} col="r" /></Fd>
          <Fd x={1040} y={540} s={l(5, 0.35)}><TileI d={42} size={120} col="r" /></Fd>
          <Fd x={1320} y={540} s={l(5, 0.6)}><Txt size={80} color={RED} weight={900}>= 74</Txt></Fd>
          <Fd x={1470} y={540} s={l(5, 0.65)}><Xm size={70} /></Fd>
          <Fd x={960} y={700} s={l(5, 0.8)}><Pill bg={RED} size={54}>needed, not enough</Pill></Fd>
        </G>
        {/* L6 */}
        {CAND.map((_, i) => (
          <Fd key={i} x={cxD(i)} y={440} s={l(6, 0.05 + i * 0.08)}>{OKS[i] ? <Ck size={72} /> : <Xm size={72} />}</Fd>
        ))}
        <Fd x={960} y={580} s={l(6, 0.65)}><Pill bg={OK} size={60}>5 pass</Pill></Fd>
        {/* L7 */}
        <Fd x={960} y={730} s={l(7, 0.15)}>
          <Box w={1500} h={150} border={VIO} style={{ fontSize: 56, fontWeight: 900, gap: 16 }}>
            <span style={{ color: C.muted }}>base unknown, digit sum given</span> → use <T tex={'b - 1'} size={68} />
          </Box>
        </Fd>
      </G>
    </AbsoluteFill>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ x: number; y: number; s: number; letter: string; val: string; children: React.ReactNode }> = ({ x, y, s, letter, val, children }) => (
  <Fd x={x} y={y} s={s}>
    <div style={{ width: 880, height: 320, boxSizing: 'border-box', background: C.card, borderRadius: 28, border: `6px solid ${RED}`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', padding: '14px 34px', display: 'flex', flexDirection: 'column', gap: 10 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
        <span style={{ fontSize: 44, fontWeight: 800, color: C.muted }}>{letter}</span>
        <span style={{ fontSize: 80, fontWeight: 900, color: RED }}>{val}</span>
        <Xm size={54} />
      </div>
      {children}
    </div>
  </Fd>
);
const Rv: React.FC<{ s: number; children: React.ReactNode }> = ({ s, children }) => {
  const f = useCurrentFrame();
  return <div style={{ opacity: ease(f, s, 10) }}>{children}</div>;
};
const Traps: SceneComponent = ({ scene }) => {
  const l = L(scene);
  return (
    <AbsoluteFill>
      <TrapCard x={500} y={300} s={l(0, 0.1)} letter="B" val="4">
        <Rv s={l(0, 0.3)}><Txt size={48}>missed base 2014</Txt></Rv>
        <Rv s={l(1, 0.3)}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <TileI d={1} size={84} col="g" /><TileI d={12} size={84} col="g" /><Txt size={56} color={OK} weight={900}>1 + 12 = 13</Txt>
          </div>
        </Rv>
      </TrapCard>
      <TrapCard x={1420} y={300} s={l(2, 0.1)} letter="A" val="3">
        <Rv s={l(2, 0.25)}><Txt size={48}>only 184, 672, 2014</Txt></Rv>
        <Rv s={l(2, 0.6)}><Txt size={48} color={RED} weight={900}>missed the small bases 4 and 12</Txt></Rv>
      </TrapCard>
      <TrapCard x={500} y={650} s={l(3, 0.1)} letter="E" val="8">
        <Rv s={l(3, 0.3)}><Txt size={48}>all eight, no checking</Txt></Rv>
        <Rv s={l(4, 0.3)}><Txt size={50} color={RED} weight={900}>2 → 8 &nbsp; 34 → 46 &nbsp; 62 → 74</Txt></Rv>
      </TrapCard>
      <TrapCard x={1420} y={650} s={l(5, 0.1)} letter="D" val="6">
        <Rv s={l(5, 0.3)}><T tex={"5 + 1 = 6"} size={56} /></Rv>
        <Rv s={l(5, 0.6)}><Txt size={48} color={RED} weight={900}>one failing base slips in</Txt></Rv>
      </TrapCard>
    </AbsoluteFill>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const l = L(scene);
  return (
    <AbsoluteFill>
      <VCard y={240} start={l(0, 0.08)} m1={l(0, 0.45)} m2={l(0, 0.7)} />
      <Fd x={960} y={600} s={l(1, 0.35)}><T tex={'100 - 9 = 91 = 7 \\times 13'} size={92} /></Fd>
    </AbsoluteFill>
  );
};
const Try2: SceneComponent = ({ scene }) => (
  <AbsoluteFill>
    <VCard y={170} />
    <PauseCountdown scene={scene} y={640} />
  </AbsoluteFill>
);

// ---------- variant-answer ----------
const Dv: React.FC<{ v: number; b: number; i: number; s: number }> = ({ v, b, i, s }) => (
  <>
    <Fd x={960 + (i - 1.5) * 300} y={205} s={s}><Box w={200} h={90} style={{ fontSize: 56, fontWeight: 900 }}>{v}</Box></Fd>
    <Fd x={960 + (i - 1.5) * 300} y={300} s={s + 8}><Txt size={54} color={VIO} weight={900}>base {b}</Txt></Fd>
  </>
);
const VariantAnswer: SceneComponent = ({ scene }) => {
  const l = L(scene);
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      {[[1, 2], [7, 8], [13, 14], [91, 92]].map(([v, b], i) => <Dv key={v} v={v} b={b} i={i} s={l(0, 0.1 + i * 0.2)} />)}
      <CheckRow label="base 2" y={415} digits={[1, 1, 0, 0, 1, 0, 0]} size={96} pitch={108} x0={480} s={l(1, 0.05)} dur={scene.lines[1].frames * 0.45} sum={3} ok={false} />
      <CheckRow label="base 8" y={545} digits={[1, 4, 4]} size={96} pitch={108} x0={480} s={l(2, 0.05)} dur={scene.lines[2].frames * 0.45} sum={9} ok />
      <CheckRow label="base 14" y={675} digits={[7, 2]} size={96} pitch={108} x0={480} s={l(3, 0.05)} dur={scene.lines[3].frames * 0.3} sum={9} ok />
      <CheckRow label="base 92" y={795} digits={[1, 8]} size={96} pitch={108} x0={480} s={l(3, 0.45)} dur={scene.lines[3].frames * 0.3} sum={9} ok />
      <Answer x={1700} y={330} value="3" start={l(4, 0.9)} chime={CHIME} />
      {f >= l(4, 0.9) && <Confetti x={1700} y={330} start={l(4, 0.9)} seed={11} />}
    </AbsoluteFill>
  );
};

// ---------- recap ----------
const RRow: React.FC<{ y: number; s: number; color: string; children: React.ReactNode }> = ({ y, s, color, children }) => (
  <Fd x={960} y={y} s={s}>
    <Box w={1640} h={190} border={color} style={{ fontSize: 56, fontWeight: 900, gap: 20, padding: '0 30px', textAlign: 'center' }}>{children}</Box>
  </Fd>
);
const Recap: SceneComponent = ({ scene }) => {
  const l = L(scene);
  return (
    <AbsoluteFill>
      <RRow y={300} s={l(0, 0.25)} color={VIO}>
        <div style={{ lineHeight: 1.3 }}>a number and its <span style={{ color: VIO }}>digit sum</span><br />leave the same remainder ÷ <T tex={'b - 1'} size={64} /></div>
      </RRow>
      <RRow y={560} s={l(1, 0.1)} color={GRN}>
        <span>short list of bases → <span style={{ color: GRN }}>check each one</span></span>
      </RRow>
      <SignOff start={at(scene, 2, 0.1)} text="See you soon!" />
    </AbsoluteFill>
  );
};

// ---------- thumbnail ----------
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a">Just This</span>, <span key="b" style={{ color: VIO }}>One?</span>]}>
    <div style={{ position: 'relative', width: 640, height: 620 }}>
      <div style={{ position: 'absolute', left: 320, top: 80, transform: 'translate(-50%, -50%)', fontSize: 160, fontWeight: 900, color: C.ink, whiteSpace: 'nowrap' }}>2026</div>
      <div style={{ position: 'absolute', left: 320, top: 205, transform: 'translate(-50%, -50%)', fontSize: 64, fontWeight: 900, color: VIO, whiteSpace: 'nowrap' }}>↓ base 4</div>
      {D4.map((d, k) => (
        <div key={k} style={{ position: 'absolute', left: 320 + (k - 2.5) * 104, top: 340, transform: 'translate(-50%, -50%)' }}>
          <TileI d={d} size={94} col="g" />
        </div>
      ))}
      <div style={{ position: 'absolute', left: 320, top: 500, transform: 'translate(-50%, -50%)', fontSize: 170, fontWeight: 900, color: OK, whiteSpace: 'nowrap' }}>= 13</div>
    </div>
  </ThumbFrame>
);

const SCENES: Record<string, SceneComponent> = {
  intro: Intro, question: Question, asked: Asked, try1: Try1, 'sol1-two': Sol1Two, 'sol1-divisors': Sol1Divisors, 'sol1-small': Sol1Small,
  sol2: Sol2, traps: Traps, variant: Variant, try2: Try2, 'variant-answer': VariantAnswer, recap: Recap,
};
export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;
