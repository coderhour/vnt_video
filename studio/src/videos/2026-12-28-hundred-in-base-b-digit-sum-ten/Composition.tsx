import { AbsoluteFill, staticFile, useCurrentFrame } from 'remotion';
import { ease, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Answer, Confetti, Mark } from '../../lib/ui';
import WORDS from './words.json';

export const SLUG = '2026-12-28-hundred-in-base-b-digit-sum-ten';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GRN = '#0cc281';
const VIO = '#7b61ff';
const RED = C.red;
const OK = C.green;
const GREYB = '#cfd5e3';

const L = (s: Scene) => (i: number, t = 0) => at(s, i, t);

// ---------- word timing (words.json) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
/** Scene frame of a spoken phrase in line i (the word `skip` into it, plus `off`). Throws when the phrase is not there. */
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
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const tk = toks(after);
    for (let k = 0; k + tk.length <= ws.length; k++) {
      if (tk.every((t, j) => ws[k + j][0] === t)) { cur = k + tk.length; break; }
    }
    if (!cur) throw new Error(`after "${after}" not in line ${i} of ${s.id}`);
  }
  return words.split(' ').map((w) => {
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
/** One digit tile (inline; place it with Fd). A multi-character digit like 15 is ONE tile. */
const TileI: React.FC<{ d: string | number; size?: number; col?: Col }> = ({ d, size = 120, col = 'n' }) => (
  <div style={{ width: size, height: size, boxSizing: 'border-box', borderRadius: size * 0.18, background: TS[col].bg, border: `${Math.max(4, size * 0.04)}px solid ${TS[col].bd}`, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.6, fontWeight: 900, color: C.ink }}>{d}</div>
);
/** A row of digit tiles centred on x0 + k * pitch, appearing at the given frames. */
const TRow: React.FC<{ digits: (string | number)[]; x0: number; y: number; pitch: number; size: number; times: number[]; col?: Col; e?: number }> = ({ digits, x0, y, pitch, size, times, col = 'n', e }) => (
  <>
    {digits.map((d, k) => (
      <Fd key={k} x={x0 + k * pitch} y={y} s={times[k]} e={e}>
        <TileI d={d} size={size} col={col} />
      </Fd>
    ))}
  </>
);

// ---------- question card ----------
const CHOICES = ['6', '7', '8', '10', '12'];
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
            <span style={{ fontSize: 48, fontWeight: 800, color: C.muted }}>{'ABCDE'[i]}</span>
            <span style={{ fontSize: size, fontWeight: 900, color: C.ink }}>{c}</span>
            {l > 0.01 && <div style={{ position: 'absolute', right: -18, top: -26, opacity: l, transform: `scale(${0.6 + 0.4 * l})` }}><Ck size={58} /></div>}
          </div>
        );
      })}
    </>
  );
};
const QCard: React.FC<{ y: number; start?: number; m1?: number; m2?: number; header?: boolean }> = ({ y, start = -99, m1 = 1e9, m2 = 1e9, header = true }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 12);
  if (p < 0.003) return null;
  const s = 54;
  return (
    <div style={{ position: 'absolute', left: 110, top: y, width: 1700, boxSizing: 'border-box', opacity: p, background: C.card, borderRadius: 28, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', padding: '40px 40px 22px', textAlign: 'center', fontSize: s, fontWeight: 600, lineHeight: 1.45 }}>
      {header && <div style={{ position: 'absolute', left: 40, top: -38, background: VIO, color: '#fff', borderRadius: 999, padding: '2px 24px', fontSize: 48, fontWeight: 800 }}>AMC 10-style</div>}
      For how many integers <Tex tex={'b'} size={s + 4} /> with <Mark on={m1}><Tex tex={'2 \\le b \\le 100'} size={s + 4} /></Mark> do the digits of <span style={{ whiteSpace: 'nowrap' }}><Tex tex={'100'} size={s + 4} />,</span> written in base <Tex tex={'b'} size={s + 4} />, <Mark on={m2}>add up to <Tex tex={'10'} size={s + 4} /></Mark>?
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
      For <Mark on={m1}>how many bases <Tex tex={'b'} size={s + 4} /> from <Tex tex={'2'} size={s + 4} /> to <Tex tex={'50'} size={s + 4} /></Mark> is<br /><Mark on={m2}>the digit sum of <Tex tex={'50'} size={s + 4} /> equal to <Tex tex={'6'} size={s + 4} /></Mark>?
    </div>
  );
};
const PauseCountdown: React.FC<{ scene: Scene; y: number }> = ({ scene, y }) => (
  <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.66)', transformOrigin: `960px ${y}px` }}>
    <Countdown scene={scene} seconds={5} x={960} y={y} tick={TICK} />
  </div>
);

// ---------- divisor chips (12 across) ----------
const DV = [1, 2, 3, 5, 6, 9, 10, 15, 18, 30, 45, 90];
const CAND = [2, 3, 4, 6, 7, 10, 11, 16, 19, 31, 46, 91];
const cxC = (i: number) => 960 + (i - 5.5) * 130;
const Chips12: React.FC<{ vals: number[]; y: number; starts: number[]; grey?: number[]; greyAt?: number; lit?: number[]; litAt?: number; e?: number }> = ({ vals, y, starts, grey = [], greyAt = 1e9, lit = [], litAt = 1e9, e }) => {
  const f = useCurrentFrame();
  return (
    <>
      {vals.map((v, i) => {
        const g = grey.includes(i) ? ease(f, greyAt, 12) : 0;
        const li = lit.includes(i) ? ease(f, litAt, 12) : 0;
        return (
          <Fd key={v} x={cxC(i)} y={y} s={starts[i]} e={e}>
            <Box w={110} h={100} border={li > 0.4 ? VIO : GREYB} bg={li > 0.4 ? 'rgba(123,97,255,0.16)' : '#fff'} style={{ fontSize: 58, fontWeight: 900, color: g > 0.4 ? '#b9bfcc' : C.ink, opacity: 1 - 0.5 * g }}>{v}</Box>
          </Fd>
        );
      })}
    </>
  );
};

// ---------- base ruler (schematic, not to scale) ----------
const ZONES = [
  { x0: 260, w: 420, a: '2 … 10', b: '3 or more digits', col: VIO },
  { x0: 720, w: 940, a: '11 … 100', b: '2 digits', col: GRN },
];
const Ruler: React.FC<{ y: number; starts: number[]; labelLeft: boolean; hi?: number; hiAt?: number; e?: number }> = ({ y, starts, labelLeft, hi, hiAt = 1e9, e }) => {
  const f = useCurrentFrame();
  const h = hi === undefined ? 0 : ease(f, hiAt, 14);
  return (
    <>
      {ZONES.map((z, i) => {
        const dim = hi !== undefined && i !== hi ? 0.35 * h : 0;
        return (
          <Fd key={i} x={z.x0 + z.w / 2} y={y} s={starts[i]} e={e}>
            <div style={{ opacity: 1 - dim, textAlign: 'center' }}>
              <Box w={z.w} h={120} border={z.col} style={{ fontSize: 58, fontWeight: 900 }}>{z.a}</Box>
              <div style={{ fontSize: 50, fontWeight: 900, color: z.col, marginTop: 14, visibility: i === 1 || labelLeft ? 'visible' : 'hidden' }}>{z.b}</div>
            </div>
          </Fd>
        );
      })}
    </>
  );
};

// ---------- check row: label + tiles + sum + mark, all timed to the voice ----------
const CheckRow: React.FC<{ label: string; y: number; digits: (string | number)[]; size: number; pitch: number; x0: number; labelX?: number; lab?: number; times: number[]; sumAt: number; markAt: number; sum: number; ok: boolean; sumGap?: number; markGap?: number; e?: number }> = ({ label, y, digits, size, pitch, x0, labelX = 200, lab = 58, times, sumAt, markAt, sum, ok, sumGap = 120, markGap = 140, e }) => {
  const f = useCurrentFrame();
  const sx = x0 + (digits.length - 1) * pitch + size / 2 + sumGap;
  return (
    <>
      <Fd x={labelX} y={y} s={times[0] - 6} e={e}><Txt size={lab} color={C.ink}>{label}</Txt></Fd>
      <TRow digits={digits} x0={x0} y={y} pitch={pitch} size={size} times={times} col={ok && f >= markAt ? 'g' : 'n'} e={e} />
      <Fd x={sx} y={y} s={sumAt} e={e}><Txt size={76} color={ok ? OK : RED} weight={900}>= {sum}</Txt></Fd>
      <Fd x={sx + markGap} y={y} s={markAt} e={e}>{ok ? <Ck size={68} /> : <Xm size={68} />}</Fd>
    </>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const l = L(scene);
  const tw = sq(scene, 0, 'sixteen');
  return (
    <AbsoluteFill>
      <Fd x={330} y={300}><Txt size={160} weight={900}>100</Txt></Fd>
      <Fd x={735} y={250} s={tw[0] - 20}><Txt size={60} color={VIO} weight={900}>base 16</Txt></Fd>
      <Fd x={735} y={325} s={tw[0] - 16}>
        <svg width={230} height={50} viewBox="0 0 230 50"><path d="M10 25 H205 M180 8 L208 25 L180 42" stroke={VIO} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </Fd>
      <TRow digits={[6, 4]} x0={1250} y={300} pitch={160} size={140} times={[tw[0] + 6, tw[0] + 18]} />
      {['16', '1'].map((v, k) => (
        <Fd key={k} x={1250 + k * 160} y={415} s={tw[0] + 24}><Txt size={52} color={C.muted} weight={800}>{v}</Txt></Fd>
      ))}
      <Fd x={960} y={620} s={wf(scene, 0, 'to ten', 1)}>
        <Txt size={90} weight={900}>6 + 4 = <span style={{ color: OK }}>10</span></Txt>
      </Fd>
      <Fd x={730} y={780} s={l(1, 0.1)}><TileI d="?" size={120} col="p" /></Fd>
      <Fd x={1050} y={780} s={l(1, 0.3)}><Pill bg={VIO} size={58}>other bases?</Pill></Fd>
    </AbsoluteFill>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const l = L(scene);
  return (
    <AbsoluteFill>
      <QCard y={230} start={l(0, 0.05)} m1={wf(scene, 1, 'from two')} m2={wf(scene, 2, 'add up')} />
      <Chips cx={960} y={640} starts={[0.5, 0.57, 0.64, 0.71, 0.78].map((t) => l(1, t))} />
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
        <Fd x={960} y={560} s={wf(scene, 0, 'less than')}><Pill bg={RED} size={56}>every digit &lt; b</Pill></Fd>
      </G>
      <G s={l(1, 0.02)} e={l(2, 0)}>
        <Fd x={960} y={200} s={wf(scene, 1, 'base twenty')}><Txt size={64} color={VIO} weight={900}>base 20</Txt></Fd>
        <Fd x={560} y={380} s={wf(scene, 1, 'fifteen')}><TileI d={15} size={190} col="g" /></Fd>
        <Fd x={690} y={300} s={wf(scene, 1, 'single')}><Ck size={72} /></Fd>
        <Fd x={560} y={540} s={wf(scene, 1, 'single digit', 1)}><Txt size={52} color={C.muted}>one digit</Txt></Fd>
        <Fd x={1290} y={380} s={wf(scene, 1, 'draw')} style={{ display: 'flex', gap: 24 }}><TileI d={1} size={160} col="r" /><TileI d={5} size={160} col="r" /></Fd>
        <Fd x={1290} y={380} s={wf(scene, 1, 'box')}>
          <svg width={400} height={200} viewBox="0 0 400 200"><path d="M10 180 L390 20" stroke={RED} strokeWidth={14} strokeLinecap="round" /></svg>
        </Fd>
        <Fd x={1290} y={540} s={wf(scene, 1, 'box')}><Xm size={72} /></Fd>
        <Fd x={960} y={660} s={wf(scene, 1, 'box', 0, 6)}><T tex={'15 < 20'} size={72} /></Fd>
      </G>
      <G s={l(2, 0.05)}>
        <Fd x={960} y={400} s={l(2, 0.1)}>
          <Box w={1400} h={260} border={GRN} style={{ flexDirection: 'column', gap: 10 }}>
            <Txt size={72} weight={900}>digit sum = <span style={{ color: OK }}>10</span></Txt>
            <Txt size={60} color={VIO} weight={900}>count the bases <T tex={'2'} size={68} /> to <T tex={'100'} size={68} /></Txt>
          </Box>
        </Fd>
      </G>
    </AbsoluteFill>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <AbsoluteFill>
    <QCard y={134} header={false} start={-99} />
    <Chips cx={960} y={440} starts={[-99, -99, -99, -99, -99]} size={52} />
    <PauseCountdown scene={scene} y={668} />
  </AbsoluteFill>
);

// ---------- sol1-two ----------
const Sol1Two: SceneComponent = ({ scene }) => {
  const l = L(scene);
  const f = useCurrentFrame();
  const cancelled = f >= wf(scene, 4, 'cancels');
  const tenAt = wf(scene, 3, 'ten');
  return (
    <AbsoluteFill>
      <G s={-99} e={l(2, 0)}>
        <Ruler y={340} starts={[l(0, 0.35), l(0, 0.5)]} labelLeft={false} hi={1} hiAt={wf(scene, 1, 'exactly two digits')} />
        <Fd x={1500} y={190} s={l(0, 0.1)}><Txt size={52} color={C.muted}>not to scale</Txt></Fd>
        <Fd x={700} y={200} s={wf(scene, 1, 'ten squared')}><T tex={'10^2 = 100'} size={64} /></Fd>
        <Fd x={700} y={262} s={wf(scene, 1, 'ten squared', 0, 14)}><svg width={30} height={36} viewBox="0 0 30 36"><path d="M15 2 V30 M5 20 L15 32 L25 20" stroke={GRN} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg></Fd>
      </G>
      <G s={l(2, 0.02)}>
        <Fd x={960} y={155} s={l(2, 0.05)}><Pill bg={GRN} size={50} style={{ padding: '4px 30px' }}>2 digits</Pill></Fd>
        <Fd x={885} y={265} s={wf(scene, 2, 'them a', 1)}><TileI d="a" size={104} col="g" /></Fd>
        <Fd x={1005} y={265} s={wf(scene, 2, 'and c', 1)}><TileI d="c" size={104} col="p" /></Fd>
        <Fd x={1085} y={305} s={wf(scene, 2, 'and c', 1, 4)}><Txt size={56} color={C.muted}>b</Txt></Fd>
        <Fd x={960} y={395} s={wf(scene, 2, 'hundred')}><T tex={'100 = a \\times b + c'} size={68} /></Fd>
        <Fd x={960} y={490} s={tenAt}><T tex={'a + c = 10'} size={68} /></Fd>
        <Fd x={960} y={585} s={tenAt + 22}>
          {cancelled ? <T tex={'100 - 10 = a \\times b \\;\\cancel{+\\,c}\\; - a \\;\\cancel{-\\,c}'} size={64} /> : <T tex={'100 - 10 = a \\times b + c - a - c'} size={64} />}
        </Fd>
        <Fd x={960} y={685} s={wf(scene, 4, 'ninety')}><T tex={'90 = a \\times b - a'} size={68} /></Fd>
        <Fd x={960} y={785} s={wf(scene, 4, "that's")}>
          <Box w={760} h={96} border={GRN} bg="rgba(12,194,129,0.1)"><T tex={'90 = a \\times (b - 1)'} size={70} /></Box>
        </Fd>
      </G>
    </AbsoluteFill>
  );
};

// ---------- sol1-divisors ----------
const TABLE: { bm: number; b: number; d: number[]; w: string }[] = [
  { bm: 10, b: 11, d: [9, 1], w: 'eleven' },
  { bm: 15, b: 16, d: [6, 4], w: 'sixteen' },
  { bm: 18, b: 19, d: [5, 5], w: 'nineteen' },
  { bm: 30, b: 31, d: [3, 7], w: 'thirty' },
  { bm: 45, b: 46, d: [2, 8], w: 'forty' },
  { bm: 90, b: 91, d: [1, 9], w: 'ninety' },
];
const TX = [260, 640, 1000];
const Sol1Divisors: SceneComponent = ({ scene }) => {
  const l = L(scene);
  const dvTimes = sq(scene, 1, 'one two three five six nine ten fifteen eighteen thirty forty ninety');
  const atTen = wf(scene, 2, 'at least ten', 2);
  // table timing: bases and digits as read (lines 4 and 5)
  const t4 = sq(scene, 4, 'eleven nine one sixteen six four nineteen five five');
  const t5a = sq(scene, 5, 'thirty three seven');
  const t5b = sq(scene, 5, 'forty two eight', 'three and seven');
  const t5c = [...sq(scene, 5, 'ninety'), ...sq(scene, 5, 'one nine', 'ninety one gives')];
  const t5 = [...t5a, ...t5b, ...t5c];
  const tm = [
    { b: t4[0], d: [t4[1], t4[2]] },
    { b: t4[3], d: [t4[4], t4[5]] },
    { b: t4[6], d: [t4[7], t4[8]] },
    { b: t5[0], d: [t5[1], t5[2]] },
    { b: t5[3], d: [t5[4], t5[5]] },
    { b: t5[6], d: [t5[7], t5[8]] },
  ];
  return (
    <AbsoluteFill>
      <G s={-99} e={l(4, 0)}>
        <Fd x={960} y={230} s={wf(scene, 0, 'ninety')}><T tex={'90 = 2 \\times 3 \\times 3 \\times 5'} size={84} /></Fd>
        <Chips12 vals={DV} y={420} starts={dvTimes} grey={[0, 1, 2, 3, 4, 5]} greyAt={atTen} lit={[6, 7, 8, 9, 10, 11]} litAt={atTen + 14} />
        <Fd x={960} y={580} s={wf(scene, 2, 'at least eleven')}><T tex={'b - 1 \\ge 10'} size={80} /></Fd>
        <Fd x={620} y={730} s={l(3, 0.15)}><T tex={'a = 90 \\div (b - 1)'} size={68} /></Fd>
        <Fd x={1380} y={730} s={wf(scene, 3, 'then c')}><T tex={'c = 10 - a'} size={68} /></Fd>
      </G>
      <G s={l(4, 0)}>
        {['b − 1', 'base b', 'digits'].map((h, i) => (
          <Fd key={i} x={TX[i]} y={185} s={l(4, 0.05)}><Txt size={54} color={C.muted} weight={900}>{h}</Txt></Fd>
        ))}
        {TABLE.map((r, i) => {
          const y = 285 + i * 96;
          return (
            <G key={i} s={tm[i].b - 4}>
              <Fd x={TX[0]} y={y} s={tm[i].b - 4}><Txt size={64} weight={900}>{r.bm}</Txt></Fd>
              <Fd x={TX[1]} y={y} s={tm[i].b}><Txt size={64} weight={900} color={VIO}>{r.b}</Txt></Fd>
              <Fd x={TX[2] - 55} y={y} s={tm[i].d[0]}><TileI d={r.d[0]} size={84} col="g" /></Fd>
              <Fd x={TX[2] + 55} y={y} s={tm[i].d[1]}><TileI d={r.d[1]} size={84} col="g" /></Fd>
              <Fd x={1300} y={y} s={wf(scene, 6, 'every digit', 0, i * 8)}><Ck size={64} /></Fd>
            </G>
          );
        })}
        <Fd x={1620} y={525} s={wf(scene, 6, 'six bases')}><Pill bg={VIO} size={50}>6 bases so far</Pill></Fd>
      </G>
    </AbsoluteFill>
  );
};

// ---------- sol1-small ----------
const Dot: React.FC<{ x: number; y: number; r: number; col: string; s?: number }> = ({ x, y, r, col, s = -99 }) => (
  <Fd x={x} y={y} s={s}><div style={{ width: r * 2, height: r * 2, borderRadius: '50%', background: col }} /></Fd>
);
const blkX = (k: number) => 960 + (k - 2.5) * 190;
const Sol1Small: SceneComponent = ({ scene }) => {
  const l = L(scene);
  const f = useCurrentFrame();
  // L1 bundle of b: 6 dots, the last slides out
  const slide1 = ease(f, wf(scene, 1, 'group'), 20);
  const bx = (k: number) => 560 + (k - 2.5) * 80;
  // L3 extras: gather into a row, then one slides out again
  const gather = ease(f, wf(scene, 3, 'becomes'), 20);
  const slide3 = ease(f, wf(scene, 3, 'once'), 20);
  const bases = sq(scene, 7, 'two three four six seven ten', 'gives bases');
  const r8 = sq(scene, 8, 'one one zero zero one zero zero', 'base two');
  const r9a = sq(scene, 9, 'one zero two zero one', 'base three');
  const r9b = sq(scene, 9, 'one two one zero', 'base four');
  const r10 = sq(scene, 10, 'two four four', 'base six');
  const r11a = sq(scene, 11, 'two zero two', 'base seven');
  const r11b = sq(scene, 11, 'one zero zero', 'base ten');
  const endL12 = lineEnd(scene, 12);
  const chipLit = [0, 1, 2, 3, 4, 5];
  return (
    <AbsoluteFill>
      {/* L0 ruler with the left zone lit */}
      <G s={-99} e={l(1, 0)}>
        <Ruler y={330} starts={[-99, -99]} labelLeft hi={0} hiAt={wf(scene, 0, 'three digits')} />
        <Fd x={960} y={560} s={wf(scene, 0, 'three digits')}><Txt size={58} color={VIO} weight={900}>b ≤ 10: three or more digits</Txt></Fd>
      </G>
      {/* L1 bundle */}
      <G s={l(1, 0.02)} e={l(2, 0)}>
        {range(6).map((k) => {
          const extra = k === 5;
          return <Dot key={k} x={extra ? bx(k) + slide1 * 330 : bx(k)} y={extra ? 360 + slide1 * 30 : 360} r={30} col={extra ? VIO : GRN} s={wf(scene, 1, 'bundle')} />;
        })}
        <Fd x={560} y={235} s={wf(scene, 1, 'bundle')}><Txt size={56} color={C.muted} weight={900}>a bundle of b</Txt></Fd>
        <Fd x={520} y={480} s={wf(scene, 1, 'minus')}><Txt size={52} color={GRN} weight={900}>b − 1</Txt></Fd>
        <Fd x={1090} y={480} s={wf(scene, 1, 'extra')}><Txt size={52} color={VIO} weight={900}>+ 1</Txt></Fd>
        <Fd x={960} y={680} s={wf(scene, 1, 'extra')}><T tex={'b = (b - 1) + 1'} size={84} /></Fd>
      </G>
      {/* L2 square */}
      <G s={l(2, 0.02)} e={l(3, 0)}>
        {range(64).map((k) => {
          const r = Math.floor(k / 8);
          const c = k % 8;
          const corner = k === 63;
          return <Dot key={k} x={300 + c * 48 + (corner ? 30 : 0)} y={225 + r * 48 + (corner ? 30 : 0)} r={18} col={corner ? VIO : GRN} s={wf(scene, 2, 'bigger')} />;
        })}
        <Fd x={520} y={680} s={wf(scene, 2, 'bigger')}><Txt size={54} color={C.muted} weight={900}>b × b dots</Txt></Fd>
        <Fd x={1300} y={330} s={wf(scene, 2, 'squared')}><T tex={'b^2 - 1'} size={84} /></Fd>
        <Fd x={1300} y={480} s={wf(scene, 2, 'is b')}><T tex={'= (b - 1) \\times (b + 1)'} size={76} /></Fd>
      </G>
      {/* L3 b copies */}
      <G s={l(3, 0.02)} e={l(4, 0)}>
        <Fd x={960} y={155} s={wf(scene, 3, 'multiply')}><Txt size={52} color={C.muted} weight={900}>b squares, each with 1 extra</Txt></Fd>
        {range(6).map((k) => (
          <Fd key={k} x={blkX(k)} y={280} s={wf(scene, 3, 'multiply', 0, k * 3)}><Box w={150} h={150} border={GRN} bg="rgba(12,194,129,0.1)" /></Fd>
        ))}
        {range(6).map((k) => (
          <Dot key={k} x={blkX(k) + (k === 5 ? slide3 * 170 : 0)} y={310 + gather * 140} r={22} col={VIO} s={wf(scene, 3, 'multiply', 0, 12 + k * 3)} />
        ))}
        <Fd x={1770} y={450} s={wf(scene, 3, 'once')}><Txt size={52} color={VIO} weight={900}>+ 1</Txt></Fd>
        <Fd x={960} y={610} s={wf(scene, 3, 'becomes', 0, 20)}><T tex={'b \\times (\\text{multiple} + 1) = \\text{multiple} + b'} size={60} /></Fd>
        <Fd x={960} y={725} s={wf(scene, 3, 'once')}><T tex={'= \\text{multiple} + (b - 1) + 1'} size={60} /></Fd>
      </G>
      {/* L4-L6 places */}
      <G s={l(4, 0.02)} e={l(7, 0)}>
        {['b²', 'b', '1'].map((p, k) => (
          <Fd key={k} x={400 + k * 560} y={230} s={l(4, 0.05 + k * 0.08)}>
            <Box w={220} h={120} border={VIO} style={{ fontSize: 70, fontWeight: 900 }}>{p}</Box>
          </Fd>
        ))}
        {[0, 1, 2].map((k) => (
          <Fd key={k} x={400 + k * 560} y={370} s={l(4, 0.4 + k * 0.1)}>
            <div style={{ textAlign: 'center', fontSize: 50, fontWeight: 900, lineHeight: 1.2 }}><span style={{ color: GRN }}>multiple of b − 1</span><br /><span style={{ color: VIO }}>+ 1</span></div>
          </Fd>
        ))}
        <Fd x={560} y={545} s={wf(scene, 5, 'digit three')}><TileI d={3} size={100} col="p" /></Fd>
        <Fd x={760} y={545} s={wf(scene, 5, 'three copies')}><Txt size={56} color={C.muted} weight={900}>→</Txt></Fd>
        {range(3).map((k) => <Dot key={k} x={900 + k * 80} y={545} r={30} col={VIO} s={wf(scene, 5, 'extra ones', 0, k * 6)} />)}
        <Fd x={1330} y={545} s={wf(scene, 5, 'extra ones')}><Txt size={54} color={VIO} weight={900}>3 extra</Txt></Fd>
        <Fd x={960} y={680} s={wf(scene, 6, 'one hundred')}>
          <Txt size={62} weight={900}>100 = <span style={{ color: GRN }}>(multiple of b − 1)</span> + <span style={{ color: VIO }}>digit sum</span></Txt>
        </Fd>
        <Fd x={960} y={790} s={wf(scene, 6, 'divide ninety', 0, -20)}><T tex={'b - 1 \\text{ divides } 100 - 10 = 90'} size={68} /></Fd>
      </G>
      {/* L7 chips */}
      <G s={l(7, 0.02)} e={l(8, 0)}>
        <Chips12 vals={DV} y={340} starts={range(12).map(() => -99)} grey={[6, 7, 8, 9, 10, 11]} greyAt={wf(scene, 7, 'at most nine')} lit={chipLit} litAt={wf(scene, 7, 'at most nine')} />
        <Fd x={960} y={200} s={wf(scene, 7, 'at most nine')}><Pill bg={VIO} size={50}>b − 1 ≤ 9</Pill></Fd>
        {bases.map((t, k) => (
          <Fd key={k} x={cxC(k)} y={470} s={t}><Txt size={64} color={VIO} weight={900}>{[2, 3, 4, 6, 7, 10][k]}</Txt></Fd>
        ))}
        <Fd x={105} y={470} s={bases[0] - 10}><Txt size={54} color={C.muted} weight={900}>b =</Txt></Fd>
      </G>
      {/* L8-L11 check rows */}
      <G s={l(8, 0.02)} e={l(12, 0)}>
        <CheckRow label="base 2" y={182} digits={[1, 1, 0, 0, 1, 0, 0]} size={84} pitch={96} x0={420} times={r8} sumAt={wf(scene, 8, 'is three', 1)} markAt={wf(scene, 8, 'no')} sum={3} ok={false} />
        <CheckRow label="base 3" y={292} digits={[1, 0, 2, 0, 1]} size={84} pitch={96} x0={420} times={r9a} sumAt={wf(scene, 9, 'are four', 1)} markAt={wf(scene, 9, 'no')} sum={4} ok={false} />
        <CheckRow label="base 4" y={402} digits={[1, 2, 1, 0]} size={84} pitch={96} x0={420} times={r9b} sumAt={wf(scene, 9, 'are four', 1)} markAt={wf(scene, 9, 'no')} sum={4} ok={false} />
        <CheckRow label="base 6" y={512} digits={[2, 4, 4]} size={84} pitch={96} x0={420} times={r10} sumAt={wf(scene, 10, 'ten')} markAt={wf(scene, 10, 'yes')} sum={10} ok />
        <CheckRow label="base 7" y={622} digits={[2, 0, 2]} size={84} pitch={96} x0={420} times={r11a} sumAt={wf(scene, 11, 'four')} markAt={wf(scene, 11, 'four', 0, 24)} sum={4} ok={false} />
        <CheckRow label="base 10" y={732} digits={[1, 0, 0]} size={84} pitch={96} x0={420} times={r11b} sumAt={sq(scene, 11, 'one', 'zero zero that\'s')[0]} markAt={wf(scene, 11, 'no')} sum={1} ok={false} />
      </G>
      {/* L12 reveal */}
      <G s={l(12, 0.02)}>
        <Fd x={700} y={300} s={wf(scene, 12, 'one small')}><Pill bg={VIO} size={56}>1 small + 6 big</Pill></Fd>
        <Fd x={960} y={520} s={wf(scene, 12, 'is seven', 1)}><T tex={'1 + 6 = 7'} size={84} /></Fd>
        <Answer x={1400} y={330} value="7" start={endL12} chime={CHIME} />
        {f >= endL12 && <Confetti x={1400} y={330} start={endL12} seed={7} />}
        <Chips cx={960} y={700} starts={[0.1, 0.1, 0.1, 0.1, 0.1].map((t) => l(12, t))} lit={1} litAt={endL12} />
      </G>
    </AbsoluteFill>
  );
};

// ---------- sol2 ----------
const OKS = [false, false, false, true, false, false, true, true, true, true, true, true];
const Sol2: SceneComponent = ({ scene }) => {
  const l = L(scene);
  const t3 = sq(scene, 5, 'check');
  const seven = wf(scene, 5, 'seven');
  const detail = sq(scene, 4, 'one zero zero', 'gives');
  return (
    <AbsoluteFill>
      <G s={-99} e={l(2, 0)}>
        <Fd x={960} y={190} s={wf(scene, 0, 'casting')}><Pill bg={VIO} size={56}>casting out nines (base 10)</Pill></Fd>
        <Fd x={960} y={300} s={wf(scene, 1, 'two hundred')}><T tex={'248'} size={100} /></Fd>
        <Fd x={960} y={420} s={wf(scene, 1, 'fourteen')}><T tex={'2 + 4 + 8 = 14'} size={88} /></Fd>
        <Fd x={560} y={600} s={wf(scene, 1, 'divide')}><Box w={760} h={110} border={GRN} style={{ fontSize: 52, fontWeight: 900 }}>248 ÷ 9 → remainder 5</Box></Fd>
        <Fd x={1380} y={600} s={wf(scene, 1, 'divide', 0, 16)}><Box w={700} h={110} border={VIO} style={{ fontSize: 52, fontWeight: 900 }}>14 ÷ 9 → remainder 5</Box></Fd>
      </G>
      <G s={l(2, 0.02)} e={l(3, 0)}>
        {[['10', '9', 'ten'], ['100', '99', 'hundred'], ['1000', '999', 'thousand']].map(([a, b, w], i) => (
          <G key={i} s={wf(scene, 2, w)}>
            <Fd x={700} y={290 + i * 140} s={wf(scene, 2, w)}><T tex={`${a} = ${b} + 1`} size={84} /></Fd>
            <Fd x={1450} y={290 + i * 140} s={wf(scene, 2, w, 0, 10)}><Pill bg={GRN} size={50} style={{ padding: '4px 28px' }}>{b} = multiple of 9</Pill></Fd>
          </G>
        ))}
      </G>
      <G s={l(3, 0.02)}>
        <Fd x={960} y={190} s={wf(scene, 3, 'in base')}><div style={{ display: 'flex', alignItems: 'center', gap: 30 }}><Txt size={60} color={C.muted}>base 10: 9</Txt><Txt size={64} color={VIO}>→</Txt><Txt size={60} color={VIO}>base b: b − 1</Txt></div></Fd>
        <Fd x={960} y={315} s={wf(scene, 3, 'divides')}><T tex={'b - 1 \\text{ divides } 90'} size={84} /></Fd>
        <Chips12 vals={CAND} y={440} starts={range(12).map((i) => wf(scene, 3, 'twelve', 0, i * 4))} />
        {/* L4 */}
        <G s={wf(scene, 4, 'base ten')} e={seven - 12}>
          <Fd x={cxC(5)} y={535} s={wf(scene, 4, 'base ten')} e={t3[0]}><svg width={40} height={40} viewBox="0 0 40 40"><path d="M20 4 V32 M8 22 L20 34 L32 22" stroke={RED} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg></Fd>
          <TRow digits={[1, 0, 0]} x0={830} y={640} pitch={110} size={100} times={detail} />
          <Fd x={1230} y={640} s={wf(scene, 4, 'only one', 1)}><Txt size={80} color={RED} weight={900}>= 1</Txt></Fd>
          <Fd x={1370} y={640} s={wf(scene, 4, 'only one', 1, 6)}><Xm size={70} /></Fd>
          <Fd x={960} y={770} s={wf(scene, 4, 'needed')}><Pill bg={RED} size={54}>needed, not enough</Pill></Fd>
        </G>
        {/* L5 */}
        {CAND.map((_, i) => (
          <Fd key={i} x={cxC(i)} y={540} s={t3[0] + 8 + i * 5}>{OKS[i] ? <Ck size={72} /> : <Xm size={72} />}</Fd>
        ))}
        <Fd x={960} y={650} s={seven}><Pill bg={OK} size={60}>7 pass</Pill></Fd>
        {/* L6 */}
        <Fd x={960} y={766} s={l(6, 0.15)}>
          <Box w={1500} h={110} border={VIO} style={{ fontSize: 56, fontWeight: 900, gap: 16 }}>
            <span style={{ color: C.muted }}>base unknown, digit sum given</span> → use <T tex={'b - 1'} size={68} />
          </Box>
        </Fd>
      </G>
    </AbsoluteFill>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ x: number; y: number; s: number; letter: string; val: string; note?: string; children: React.ReactNode }> = ({ x, y, s, letter, val, note, children }) => (
  <Fd x={x} y={y} s={s}>
    <div style={{ width: 880, height: 340, boxSizing: 'border-box', background: C.card, borderRadius: 28, border: `6px solid ${RED}`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', padding: '14px 34px', display: 'flex', flexDirection: 'column', gap: 10 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
        <span style={{ fontSize: 48, fontWeight: 800, color: C.muted }}>{letter}</span>
        <span style={{ fontSize: 80, fontWeight: 900, color: RED }}>{val}</span>
        <Xm size={54} />
        {note && <span style={{ fontSize: 48, fontWeight: 800, color: C.muted }}>{note}</span>}
      </div>
      {children}
    </div>
  </Fd>
);
const Rv: React.FC<{ s: number; abs?: boolean; children: React.ReactNode }> = ({ s, abs, children }) => {
  const f = useCurrentFrame();
  return <div style={{ opacity: ease(f, s, 10), ...(abs ? { position: 'absolute', left: 0, top: 0 } : {}) }}>{children}</div>;
};
const SmallChip: React.FC<{ v: number | string; col?: string }> = ({ v, col = GREYB }) => (
  <div style={{ width: 110, height: 64, boxSizing: 'border-box', borderRadius: 16, border: `5px solid ${col}`, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, color: C.ink }}>{v}</div>
);
const Traps: SceneComponent = ({ scene }) => {
  const l = L(scene);
  return (
    <AbsoluteFill>
      <TrapCard x={500} y={310} s={l(0, 0.1)} letter="A" val="6">
        <Rv s={wf(scene, 0, 'two-digit', 0, 0)}>
          <div style={{ display: 'flex', gap: 10 }}>{[11, 16, 19, 31, 46, 91].map((v) => <SmallChip key={v} v={v} col={GRN} />)}</div>
        </Rv>
        <Rv s={wf(scene, 0, 'misses')}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <div style={{ width: 150, height: 64, boxSizing: 'border-box', borderRadius: 16, border: `5px dashed ${RED}`, background: 'rgba(239,67,67,0.08)' }} />
            <Txt size={50} color={RED} weight={900}>base 6 missed</Txt>
          </div>
        </Rv>
      </TrapCard>
      <TrapCard x={1420} y={310} s={l(1, 0.1)} letter="C" val="8">
        <Rv s={wf(scene, 1, 'base ten', 0, 0)}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <Txt size={52}>base 10</Txt>
            <div style={{ position: 'relative' }}>
              <TileI d={10} size={80} col="r" />
              <Rv s={wf(scene, 2, "isn't")} abs>
                <svg width={80} height={80} viewBox="0 0 92 92"><path d="M6 86 L86 6" stroke={RED} strokeWidth={9} strokeLinecap="round" /></svg>
              </Rv>
            </div>
            <TileI d={0} size={80} col="r" />
          </div>
        </Rv>
        <Rv s={wf(scene, 2, 'digits there')}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <Txt size={48} color={RED} weight={900}>digits 0 to 9 only</Txt>
            <TileI d={1} size={76} col="g" /><TileI d={0} size={76} col="g" /><TileI d={0} size={76} col="g" />
          </div>
        </Rv>
      </TrapCard>
      <TrapCard x={500} y={665} s={l(3, 0.1)} letter="D" val="10">
        <Rv s={wf(scene, 3, 'digit sum')}><Txt size={56} weight={900}>10 = the <span style={{ color: VIO }}>digit sum</span></Txt></Rv>
        <Rv s={wf(scene, 3, 'not the number')}><Txt size={52} color={RED} weight={900}>not the number of bases</Txt></Rv>
      </TrapCard>
      <TrapCard x={1420} y={665} s={l(4, 0.1)} letter="E" val="12" note="no checking">
        <Rv s={wf(scene, 4, 'every base')}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ display: 'flex', gap: 10 }}>{CAND.slice(0, 6).map((v) => <SmallChip key={v} v={v} />)}</div>
            <div style={{ display: 'flex', gap: 10 }}>{CAND.slice(6).map((v) => <SmallChip key={v} v={v} />)}</div>
          </div>
        </Rv>
      </TrapCard>
    </AbsoluteFill>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const l = L(scene);
  return (
    <AbsoluteFill>
      <VCard y={240} start={l(0, 0.08)} m1={wf(scene, 0, 'how many bases')} m2={wf(scene, 0, 'digit sum')} />
      <Fd x={740} y={600} s={wf(scene, 1, 'forty four')}><T tex={'50 - 6 = 44'} size={92} /></Fd>
      <Fd x={1255} y={600} s={wf(scene, 1, 'four times')}><T tex={'= 4 \\times 11'} size={92} /></Fd>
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
const VD = [1, 2, 4, 11, 22, 44];
const VB = [2, 3, 5, 12, 23, 45];
const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const v0 = sq(scene, 0, 'one two four eleven twenty forty');
  const b0 = sq(scene, 0, 'two three five twelve twenty forty', 'test bases');
  const r2 = sq(scene, 1, 'one one zero zero one zero', 'base two');
  const r5 = sq(scene, 1, 'two zero zero', 'base five');
  const r3 = sq(scene, 2, 'one two one two', 'base three');
  const r12 = sq(scene, 3, 'four two', 'base twelve');
  const r23 = sq(scene, 3, 'two four', 'base twenty');
  const r45 = sq(scene, 3, 'one five', 'base forty');
  const endL4 = lineEnd(scene, 4);
  const allSix = wf(scene, 3, 'make six', 1);
  return (
    <AbsoluteFill>
      {VD.map((v, i) => (
        <Fd key={v} x={960 + (i - 2.5) * 240 - 120} y={190} s={v0[i]}><Box w={170} h={90} style={{ fontSize: 56, fontWeight: 900 }}>{v}</Box></Fd>
      ))}
      {VB.map((b, i) => (
        <Fd key={b} x={960 + (i - 2.5) * 240 - 120} y={300} s={b0[i]}><Txt size={54} color={VIO} weight={900}>base {b}</Txt></Fd>
      ))}
      <CheckRow label="base 2" y={500} labelX={170} lab={52} digits={[1, 1, 0, 0, 1, 0]} size={84} pitch={96} x0={330} times={r2} sumAt={wf(scene, 1, "that's three")} markAt={wf(scene, 1, 'base five')} sum={3} ok={false} />
      <CheckRow label="base 3" y={615} labelX={170} lab={52} digits={[1, 2, 1, 2]} size={84} pitch={96} x0={330} times={r3} sumAt={wf(scene, 2, "that's six", 1)} markAt={wf(scene, 2, 'yes')} sum={6} ok />
      <CheckRow label="base 5" y={730} labelX={170} lab={52} digits={[2, 0, 0]} size={84} pitch={96} x0={330} times={r5} sumAt={wf(scene, 1, "that's two")} markAt={wf(scene, 1, 'no')} sum={2} ok={false} />
      <CheckRow label="base 12" y={500} labelX={1300} lab={52} digits={[4, 2]} size={84} pitch={96} x0={1470} times={r12} sumAt={allSix} markAt={allSix + 6} sum={6} ok sumGap={70} markGap={110} />
      <CheckRow label="base 23" y={615} labelX={1300} lab={52} digits={[2, 4]} size={84} pitch={96} x0={1470} times={r23} sumAt={allSix} markAt={allSix + 12} sum={6} ok sumGap={70} markGap={110} />
      <CheckRow label="base 45" y={730} labelX={1300} lab={52} digits={[1, 5]} size={84} pitch={96} x0={1470} times={r45} sumAt={allSix} markAt={allSix + 18} sum={6} ok sumGap={70} markGap={110} />
      <Answer x={1750} y={300} value="4" start={endL4} chime={CHIME} />
      {f >= endL4 && <Confetti x={1750} y={300} start={endL4} seed={11} />}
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
      <SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />
    </AbsoluteFill>
  );
};

// ---------- thumbnail ----------
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a">Find Every</span>, <span key="b" style={{ color: RED }}>Match</span>]}>
    <div style={{ position: 'relative', width: 640, height: 620 }}>
      <div style={{ position: 'absolute', left: 320, top: 70, transform: 'translate(-50%, -50%)', fontSize: 150, fontWeight: 900, color: C.ink, whiteSpace: 'nowrap' }}>100</div>
      <div style={{ position: 'absolute', left: 320, top: 185, transform: 'translate(-50%, -50%)', fontSize: 60, fontWeight: 900, color: VIO, whiteSpace: 'nowrap' }}>↓ base 16</div>
      {[6, 4].map((d, k) => (
        <div key={k} style={{ position: 'absolute', left: 320 + (k - 0.5) * 120, top: 295, transform: 'translate(-50%, -50%)' }}>
          <TileI d={d} size={100} col="g" />
        </div>
      ))}
      <div style={{ position: 'absolute', left: 320, top: 420, transform: 'translate(-50%, -50%)', fontSize: 60, fontWeight: 900, color: RED, whiteSpace: 'nowrap' }}>↓ base ?</div>
      {['?', '?'].map((d, k) => (
        <div key={k} style={{ position: 'absolute', left: 320 + (k - 0.5) * 120, top: 535, transform: 'translate(-50%, -50%)' }}>
          <TileI d={d} size={100} col="r" />
        </div>
      ))}
    </div>
  </ThumbFrame>
);

const SCENES: Record<string, SceneComponent> = {
  intro: Intro, question: Question, asked: Asked, try1: Try1, 'sol1-two': Sol1Two, 'sol1-divisors': Sol1Divisors, 'sol1-small': Sol1Small,
  sol2: Sol2, traps: Traps, variant: Variant, try2: Try2, 'variant-answer': VariantAnswer, recap: Recap,
};
export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;
