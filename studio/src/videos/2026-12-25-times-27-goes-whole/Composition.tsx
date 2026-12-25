import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Answer, Confetti, Mark } from '../../lib/ui';

export const SLUG = '2026-12-25-times-27-goes-whole';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const VIO = C.violet; // digit a (and 1)
const GRN = C.primary; // digit b (and 4)
const AMB = C.amber; // digit c (and 8)
const OK = C.green;
const ERR = C.red;
const col = (c: string, s: string) => `\\textcolor{${c}}{${s}}`;
const ta = col(VIO, 'a');
const tb = col(GRN, 'b');
const tc = col(AMB, 'c');
const ABC = `${ta}${tb}${tc}`;
const AB = `${ta}${tb}`;
const red = (s: string) => col(ERR, s);
const dcol = (ch: string) => (ch === '1' ? VIO : ch === '4' ? GRN : ch === '8' ? AMB : ch === '…' ? C.muted : C.ink);

// ---------- small building blocks ----------
const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;

const Vis: React.FC<{ a?: number; b?: number; children: React.ReactNode }> = ({ a = -1, b = 1e9, children }) => {
  const f = useCurrentFrame();
  const o = (a < 0 ? 1 : ease(f, a, 8)) * (1 - ease(f, b, 8));
  if (o < 0.002) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Card: React.FC<{ x: number; y: number; w: number; start: number; color?: string; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, w, start, color, style, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 30px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', border: color ? `6px solid ${color}` : undefined, ...fadeUp(f, start), opacity: ease(f, start, 14), ...style }}>
      {children}
    </div>
  );
};

const Tag: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end, color = VIO, size = 44, center, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', opacity: o, transform: `translate(${center ? '-50%' : '0'}, ${(1 - o) * 14}px)` }}>
      {children}
    </div>
  );
};

const Say: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end, size = 52, color = C.ink, weight = 800, center, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', fontSize: size, fontWeight: weight, color, opacity: o, transform: `translate(${center ? '-50%' : '0'}, ${(1 - o) * 16}px)` }}>{children}</div>
  );
};

const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean; pulse?: number }> = ({ x, y, start, end, tex, size = 56, color = C.ink, center, pulse }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  const sc = pulse === undefined ? 1 : 1 + 0.05 * Math.max(0, Math.sin((f - pulse) * 0.35)) * ease(f, pulse, 3) * (1 - ease(f, pulse + 50, 8));
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o, transform: `translate(${center ? '-50%' : '0'}, ${(1 - o) * 16}px) scale(${sc})` }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

/** A rounded number tile. */
const Tile: React.FC<{ x: number; y: number; start: number; color?: string; fill?: string; w?: number; h?: number; size?: number; center?: boolean; strikeAt?: number; lift?: number; children: React.ReactNode }> = ({ x, y, start, color = C.line, fill = C.card, w, h = 96, size = 56, center, strikeAt, lift = 0, children }) => {
  const f = useCurrentFrame();
  const p = pop(f, start);
  if (f < start) return null;
  const s = strikeAt === undefined ? 0 : ease(f, strikeAt, 8);
  return (
    <div style={{ position: 'absolute', left: x, top: y - lift, width: w, height: h, boxSizing: 'border-box', padding: '0 20px', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: 20, background: s > 0 ? 'rgba(239,67,67,0.12)' : fill, border: `5px solid ${s > 0 ? ERR : color}`, fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, 0) scale(${p})`, opacity: Math.min(1, p) }}>
      <span style={{ opacity: 1 - 0.4 * s }}>{children}</span>
      {s > 0 && <svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none" style={{ position: 'absolute', inset: 0 }}><line x1={4} y1={92} x2={4 + 92 * s} y2={92 - 84 * s} stroke={ERR} strokeWidth={5} vectorEffect="non-scaling-stroke" strokeLinecap="round" /></svg>}
    </div>
  );
};

// ---------- digit tape: fixed-width cells, so two rows can be lined up on the point ----------
const Digits: React.FC<{
  x: number; y: number; size?: number; str: string; start?: number; center?: boolean; tint?: boolean; fadeRight?: boolean;
  glowAt?: number; fadeAt?: number; dotAt?: number; hop?: number[]; flat?: boolean;
}> = ({ x, y, size = 80, str, start = 0, center, tint, fadeRight, glowAt, fadeAt, dotAt, hop, flat }) => {
  const f = useCurrentFrame();
  const cells = [...str];
  let px = 0;
  const cw = (ch: string) => (ch === '.' ? size * 0.3 : ch === '…' ? size * 0.9 : size * 0.62);
  const pos = cells.map((ch) => { const p = px; px += cw(ch); return p; });
  const W = px;
  const dot = cells.indexOf('.');
  const endI = cells.indexOf('…') < 0 ? cells.length : cells.indexOf('…');
  const dw = size * 0.62;
  const o = flat ? 1 : ease(f, start, 12);
  const tail = fadeAt === undefined ? 1 : 1 - ease(f, fadeAt, 12);
  const glow = glowAt === undefined ? 0 : ease(f, glowAt, 12);
  const mask = fadeRight ? 'linear-gradient(90deg, #000 62%, transparent 100%)' : undefined;
  const nLoops = Math.floor((endI - dot - 1) / 3);
  return (
    <div style={{ position: 'absolute', left: center ? x - W / 2 : x, top: y, width: W, height: size * 1.3, opacity: o, transform: `translateY(${(1 - o) * 16}px)`, fontSize: size, fontWeight: 900, lineHeight: `${size * 1.3}px`, whiteSpace: 'nowrap', maskImage: mask, WebkitMaskImage: mask }}>
      {tint && range(nLoops).map((k) => {
        const active = hop ? f >= hop[k] && (k + 1 >= hop.length || f < hop[k + 1]) : false;
        return <div key={k} style={{ position: 'absolute', left: pos[dot + 1 + 3 * k] - size * 0.05, top: size * 0.08, width: 3 * dw + size * 0.1, height: size * 1.14, borderRadius: size * 0.2, background: k % 2 ? C.violetSoft : C.primarySoft, border: active ? `${Math.max(4, size * 0.05)}px solid ${ERR}` : '4px solid transparent', boxSizing: 'border-box' }} />;
      })}
      {glow > 0 && <div style={{ position: 'absolute', left: pos[dot + 1] - size * 0.05, top: size * 0.08, width: pos[endI] - pos[dot + 1] + size * 0.1, height: size * 1.14, borderRadius: size * 0.2, background: `rgba(12,194,129,${0.25 * glow * tail})`, boxShadow: `0 0 ${24 * glow * tail}px rgba(12,194,129,0.7)` }} />}
      {cells.map((ch, i) => (
        <span key={i} style={{ position: 'absolute', left: pos[i], width: cw(ch), textAlign: 'center', color: dcol(ch), opacity: i > dot && i <= endI ? tail : ch === '.' && dotAt !== undefined ? ease(f, dotAt, 6) : 1 }}>{ch}</span>
      ))}
    </div>
  );
};

const loopStr = (n: number) => `0.${'148'.repeat(n)}…`;

// ---------- the question card ----------
const QText: React.FC<{ size: number; marks?: { digits?: number; expr?: number; integer?: number } }> = ({ size, marks = {} }) => {
  const M = (on: number | undefined, ch: React.ReactNode) => (on === undefined ? ch : <Mark on={on}>{ch}</Mark>);
  return (
    <div style={{ fontSize: size, fontWeight: 600, lineHeight: 1.4 }}>
      How many three-digit numbers <Tex tex={ABC} size={size * 1.15} /> with {M(marks.digits, 'three different nonzero digits')} make{' '}
      {M(marks.expr, <Tex tex={`27 \\times 0.\\overline{${ABC}}`} size={size * 1.15} />)} an {M(marks.integer, 'integer')}?
    </div>
  );
};

const CH = ['8', '12', '16', '24', '27'];
const Choices: React.FC<{ x: number; y: number; start: (i: number) => number; size?: number }> = ({ x, y, start, size = 56 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22 }}>
      {CH.map((c, i) => (
        <div key={i} style={{ ...fadeUp(f, start(i), 10), background: C.card, borderRadius: 18, padding: '12px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
          <span style={{ color: C.muted, fontSize: size * 0.7, marginRight: 12 }}>{'ABCDE'[i]}</span>
          {c}
        </div>
      ))}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => (
  <Bg>
    <Digits x={520} y={230} size={130} str={loopStr(4)} flat tint fadeRight />
    <Say x={130} y={235} start={at(scene, 0, 0.55)} size={130} color={VIO} weight={900}>27 ×</Say>
    <Say x={960} y={520} center start={at(scene, 1, 0.55)} size={190} color={OK} weight={900}>= 4</Say>
  </Bg>
);

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={120} y={150} w={1680} start={0} style={{ padding: '26px 40px' }}>
      <QText size={52} marks={{ digits: at(scene, 0, 0.6), expr: at(scene, 1, 0.3), integer: at(scene, 1, 0.75) }} />
    </Card>
    <Say x={960} y={490} center start={at(scene, 1, 0.8)} size={52} color={C.muted}>integer = whole number</Say>
    <Choices x={200} y={640} start={(i) => 6 + 4 * i} />
  </Bg>
);

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const hop = [at(scene, 1, 0.3), at(scene, 1, 0.55), at(scene, 1, 0.8)];
  const boxes = [['1', VIO, 'a'], ['4', GRN, 'b'], ['8', AMB, 'c']];
  return (
    <Bg>
      {boxes.map(([d, c, l], i) => (
        <Tile key={l} x={200 + i * 170} y={140} start={at(scene, 0, 0.1 + 0.12 * i)} color={c} w={140} h={120} size={84}>{d}</Tile>
      ))}
      {boxes.map(([, c, l], i) => (
        <Say key={l} x={270 + i * 170} y={262} center start={at(scene, 0, 0.1 + 0.12 * i)} size={48} color={c}>{l}</Say>
      ))}
      <Say x={760} y={160} start={at(scene, 0, 0.55)} size={76} color={C.muted}>a × b × c</Say>
      <Vis a={at(scene, 0, 0.8)}>
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
          <line x1={750} y1={220} x2={1080} y2={220} stroke={ERR} strokeWidth={10} strokeLinecap="round" />
        </svg>
      </Vis>
      <Say x={1180} y={170} start={at(scene, 0, 0.8)} size={52} color={ERR}>not a product</Say>
      <Eq x={960} y={340} center start={at(scene, 1, 0.05)} tex={`0.\\overline{148} = 0.148148148\\ldots`} size={80} pulse={at(scene, 1, 0.1)} />
      <Digits x={700} y={470} size={90} str={loopStr(3)} start={at(scene, 1, 0.1)} tint hop={hop} />
      <Say x={140} y={610} start={at(scene, 2, 0.1)} size={48} color={OK}>✓ all different</Say>
      <Say x={140} y={672} start={at(scene, 2, 0.28)} size={48} color={OK}>✓ no zero</Say>
      <Say x={140} y={734} start={at(scene, 2, 0.45)} size={48} color={OK}>✓ <Tex tex="27 \times 0.148148\ldots = 4" size={52} /></Say>
      <Say x={940} y={640} start={at(scene, 2, 0.75)} size={48} color={C.ink}>Winners: 148, … how many in all?</Say>
    </Bg>
  );
};

// ---------- try ----------
const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={100} y={140} w={1060} start={0} style={{ padding: '22px 34px' }}>
      <QText size={42} />
    </Card>
    <Choices x={100} y={640} start={() => 4} size={44} />
    <Countdown scene={scene} seconds={5} x={1500} y={600} tick={TICK} />
  </Bg>
);
const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={100} y={160} w={1100} start={0} style={{ padding: '22px 34px', fontSize: 50, fontWeight: 600, lineHeight: 1.4 }}>
      <VQ size={50} />
    </Card>
    <Countdown scene={scene} seconds={5} x={1500} y={600} tick={TICK} />
  </Bg>
);
const VQ: React.FC<{ size: number }> = ({ size }) => (
  <>
    How many two-digit numbers <Tex tex={AB} size={size * 1.15} /> with two different nonzero digits make <Tex tex={`11 \\times 0.\\overline{${AB}}`} size={size * 1.15} /> an integer?
  </>
);

// ---------- sol1-fraction ----------
const Frac1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s4 = at(scene, 4, 0);
  const dw = 80 * 0.62;
  const x1 = 640;
  const xA = x1 - 2 * dw;
  const hops = [at(scene, 1, 0.5), at(scene, 1, 0.65), at(scene, 1, 0.8)];
  const k = hops.filter((h) => f >= h).length;
  const land = at(scene, 1, 0.88);
  return (
    <Bg>
      <Vis b={s4}>
        <Eq x={140} y={290} start={at(scene, 1, 0.05)} tex="x =" size={72} />
        <Digits x={x1} y={290} size={80} str="0.148148148148…" start={at(scene, 0, 0.1)} glowAt={at(scene, 2, 0.35)} fadeAt={at(scene, 3, 0.05)} />
        <Say x={1500} y={300} start={at(scene, 0, 0.55)} end={at(scene, 1, 0.3)} size={64} color={VIO}>× 27 = ?</Say>
        <Eq x={140} y={130} start={at(scene, 1, 0.4)} tex="1000x =" size={72} />
        <Digits x={xA} y={130} size={80} str="148.148148148148…" start={at(scene, 1, 0.4)} dotAt={land} glowAt={at(scene, 2, 0.35)} fadeAt={at(scene, 3, 0.05)} />
        <div style={{ position: 'absolute', left: xA + k * dw - 26, top: 82, width: 52, textAlign: 'center', fontSize: 52, color: ERR, lineHeight: 1, opacity: ease(f, hops[0] - 10, 8) * (1 - ease(f, land + 6, 8)) }}>▼</div>
        <Tag x={1480} y={150} start={at(scene, 1, 0.45)} end={at(scene, 2, 0)} color={VIO} size={44}>× 1000</Tag>
        <Tag x={1480} y={305} start={at(scene, 2, 0.1)} color={ERR} size={44}>subtract</Tag>
        <Tag x={1450} y={450} start={at(scene, 2, 0.5)} end={at(scene, 3, 0.05)} color={GRN} size={44}>same tails!</Tag>
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, at(scene, 3, 0), 10) }}>
          <line x1={110} y1={440} x2={1400} y2={440} stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
        </svg>
        <Eq x={140} y={470} start={at(scene, 3, 0.3)} tex="999x = 148" size={100} />
        <Eq x={1000} y={490} start={at(scene, 3, 0.6)} tex="1000x - x = 999x" size={56} color={C.muted} />
      </Vis>
      <Vis a={s4}>
        <Eq x={960} y={170} center start={at(scene, 4, 0.1)} tex="x = \dfrac{148}{999}" size={110} />
        <Eq x={960} y={520} center start={at(scene, 5, 0.1)} end={at(scene, 5, 0.45)} tex={`0.\\overline{148} = \\dfrac{148}{999}`} size={100} />
        <Card x={400} y={500} w={1120} start={at(scene, 5, 0.45)} color={GRN} style={{ textAlign: 'center', padding: '14px 20px' }}>
          <Tex tex={`0.\\overline{${ABC}} = \\dfrac{${ABC}}{999}`} size={100} />
        </Card>
      </Vis>
    </Bg>
  );
};

// ---------- sol1-cancel ----------
const Cancel: SceneComponent = ({ scene }) => (
  <Bg>
    <Eq x={140} y={135} start={at(scene, 0, 0.2)} tex={`27 \\times \\dfrac{${ABC}}{999}`} size={66} />
    <Eq x={140} y={335} start={at(scene, 1, 0.1)} end={at(scene, 1, 0.55)} tex={`= \\dfrac{27 \\times ${ABC}}{27 \\times 37}`} size={66} />
    <Eq x={140} y={335} start={at(scene, 1, 0.55)} tex={`= \\dfrac{${red('\\cancel{27}')} \\times ${ABC}}{${red('\\cancel{27}')} \\times 37}`} size={66} />
    <Eq x={140} y={540} start={at(scene, 2, 0.3)} tex={`= \\dfrac{${ABC}}{37}`} size={66} />
    <Card x={960} y={330} w={900} start={at(scene, 3, 0.3)} color={GRN} style={{ fontSize: 52, fontWeight: 800, lineHeight: 1.35, textAlign: 'center' }}>
      Whole number exactly when
      <br />
      <Tex tex={ABC} size={60} /> is a multiple of 37
    </Card>
    <Card x={960} y={580} w={900} start={at(scene, 4, 0.1)} style={{ textAlign: 'center', padding: '14px 24px' }}>
      <Tex tex="148 = 4 \times 37 \;\Rightarrow\; \dfrac{148}{37} = 4" size={60} />
      <div style={{ marginTop: 6 }}><Tex tex="27 \times 0.\overline{148} = 4" size={52} color={C.muted} /></div>
    </Card>
  </Bg>
);

// ---------- the multiples grid ----------
const NUMS = range(25).map((i) => (i === 24 ? 999 : 111 * (Math.floor(i / 3) + 1) + 37 * (i % 3)));
const GX = 460;
const GY = 150;
const cellXY = (i: number) => ({ x: GX + (i % 3) * 160, y: GY + Math.floor(i / 3) * 72 });
const GCell: React.FC<{ i: number; start: number; strikeAt?: number; greenAt?: number }> = ({ i, start, strikeAt, greenAt }) => {
  const f = useCurrentFrame();
  const { x, y } = cellXY(i);
  const p = pop(f, start);
  if (f < start) return null;
  const s = strikeAt === undefined ? 0 : ease(f, strikeAt, 8);
  const g = greenAt === undefined ? 0 : ease(f, greenAt, 10);
  const bc = s > 0 ? ERR : g > 0 ? OK : C.line;
  const bg = s > 0 ? 'rgba(239,67,67,0.14)' : g > 0 ? 'rgba(33,196,93,0.18)' : C.card;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 148, height: 66, boxSizing: 'border-box', borderRadius: 14, border: `4px solid ${bc}`, background: bg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, transform: `scale(${p})`, opacity: Math.min(1, p) }}>
      <span style={{ opacity: 1 - 0.45 * s }}>{NUMS[i]}</span>
      {s > 0 && <svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none" style={{ position: 'absolute', inset: 0 }}><line x1={6} y1={50} x2={6 + 88 * s} y2={50} stroke={ERR} strokeWidth={5} vectorEffect="non-scaling-stroke" strokeLinecap="round" /></svg>}
    </div>
  );
};

const ListScene: SceneComponent = ({ scene }) => {
  const rowStart = (r: number) => at(scene, 1, 0.3 + 0.085 * (r - 1));
  return (
    <Bg>
      <Eq x={1060} y={200} start={at(scene, 0, 0.3)} tex="3 \times 37 = 111" size={72} />
      <Say x={1060} y={330} start={at(scene, 1, 0.1)} size={52} color={C.muted}>+ 37 → across, + 111 ↓ down</Say>
      {range(25).map((i) => {
        const r = Math.floor(i / 3);
        const c = i % 3;
        const st = i === 24 ? at(scene, 2, 0.15) : r === 0 ? (c === 0 ? at(scene, 0, 0.7) : at(scene, 1, 0.08 + 0.1 * c)) : rowStart(r) + 5 * c;
        return <GCell key={i} i={i} start={st} />;
      })}
      <Eq x={1060} y={460} start={at(scene, 2, 0.5)} tex="8 \times 3 + 1 = 25" size={80} />
      <Tag x={1060} y={620} start={at(scene, 2, 0.75)} color={GRN} size={50}>25 multiples</Tag>
    </Bg>
  );
};

// ---------- sol1-check ----------
const ZERO = new Set([370, 407, 703, 740]);
const CheckScene: SceneComponent = ({ scene }) => {
  const strike = (i: number): number | undefined => {
    const n = NUMS[i];
    if (i % 3 === 0) return at(scene, 0, 0.15 + 0.07 * (i / 3));
    if (n === 370) return at(scene, 1, 0.5);
    if (n === 407) return at(scene, 1, 0.85);
    if (n === 703) return at(scene, 2, 0.05);
    if (n === 740) return at(scene, 2, 0.3);
    return undefined;
  };
  const greens = range(25).filter((i) => i % 3 !== 0 && !ZERO.has(NUMS[i]));
  return (
    <Bg>
      {range(25).map((i) => (
        <GCell key={i} i={i} start={-5} strikeAt={strike(i)} greenAt={strike(i) === undefined ? at(scene, 3, 0.15 + (0.55 * greens.indexOf(i)) / 12) : undefined} />
      ))}
      <Say x={1060} y={160} start={2} size={64} color={C.ink}>25 multiples</Say>
      <Tag x={1060} y={260} start={at(scene, 0, 0.8)} color={ERR} size={52}>− 9 repeats</Tag>
      <Tag x={1060} y={360} start={at(scene, 2, 0.75)} color={AMB} size={52}>− 4 zeros</Tag>
      <Eq x={1060} y={455} start={at(scene, 4, 0.1)} tex="25 - 9 - 4 = 12" size={96} />
      <Confetti x={1560} y={706} start={at(scene, 4, 0.85)} seed={4} />
      <Answer x={1560} y={706} value="12" start={at(scene, 4, 0.85)} chime={CHIME} />
      <Tag x={1200} y={661} center start={at(scene, 4, 0.85)} color={OK} size={50}>Choice B</Tag>
    </Bg>
  );
};

// ---------- sol2-spin ----------
const DIG = ['1', '4', '8'];
const Spin: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const steps = [at(scene, 3, 0.1), at(scene, 4, 0.5), at(scene, 5, 0.1)];
  const rot = -120 * steps.reduce((s, st) => s + ease(f, st, 22), 0);
  const cx = 420;
  const cy = 330;
  const R = 150;
  const chip = (t: string, start: number, color: string, i: number) => (
    <Tile key={i} x={60 + i * 230} y={700} start={start} color={color} fill={color === OK ? 'rgba(33,196,93,0.14)' : C.card} w={170} h={90} size={56}>
      <span>{t.split('').map((d, k) => <span key={k} style={{ color: dcol(d) }}>{d}</span>)}</span>
    </Tile>
  );
  const RX = 700;
  return (
    <Bg>
      {/* wheel */}
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        <circle cx={cx} cy={cy} r={R} fill="none" stroke={C.line} strokeWidth={14} />
        <path d={`M ${cx - 24} ${cy - R - 78} L ${cx + 24} ${cy - R - 78} L ${cx} ${cy - R - 44} Z`} fill={ERR} />
      </svg>
      {DIG.map((d, k) => {
        const a = ((k * 120 + rot) * Math.PI) / 180;
        return (
          <div key={k} style={{ position: 'absolute', left: cx + R * Math.sin(a) - 46, top: cy - R * Math.cos(a) - 46, width: 92, height: 92, borderRadius: '50%', background: C.card, border: `6px solid ${dcol(d)}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 60, fontWeight: 900, color: dcol(d) }}>{d}</div>
        );
      })}
      {chip('148', 4, C.line, 0)}
      {chip('481', steps[0] + 14, OK, 1)}
      {chip('814', steps[1] + 14, OK, 2)}
      {chip('148', steps[2] + 14, C.line, 3)}
      <Say x={60 + 195} y={714} start={steps[0] + 14} size={56} color={C.muted} center>→</Say>
      <Say x={60 + 425} y={714} start={steps[1] + 14} size={56} color={C.muted} center>→</Say>
      <Say x={60 + 655} y={714} start={steps[2] + 14} size={56} color={C.muted} center>→</Say>
      {/* rows */}
      <Eq x={RX} y={125} start={at(scene, 0, 0.3)} tex="27 \times 0.148148\ldots = 4" size={56} />
      <Eq x={RX} y={203} start={at(scene, 1, 0.2)} end={at(scene, 2, 0.1)} tex="27 \times 1.481481\ldots = 40" size={56} />
      <Eq x={RX} y={203} start={at(scene, 2, 0.1)} tex={`27 \\times ${red('1')}.481481\\ldots = 40`} size={56} />
      <Tag x={1380} y={209} start={at(scene, 1, 0.45)} color={VIO} size={44}>× 10</Tag>
      <Eq x={RX} y={278} start={at(scene, 2, 0.45)} tex={`27 \\times 0.481481\\ldots = 40 - 27 \\times 1 = 13`} size={50} />
      <Eq x={RX} y={362} start={at(scene, 4, 0.1)} tex="27 \times 4.814814\ldots = 130" size={56} />
      <Eq x={RX} y={437} start={at(scene, 4, 0.3)} tex="27 \times 0.814814\ldots = 130 - 27 \times 4 = 22" size={50} />
      <Eq x={RX} y={521} start={at(scene, 5, 0.1)} tex="27 \times 8.148148\ldots = 220" size={56} />
      <Eq x={RX} y={596} start={at(scene, 5, 0.35)} tex="27 \times 0.148148\ldots = 220 - 27 \times 8 = 4" size={50} />
      <Card x={960} y={690} w={900} start={at(scene, 6, 0.3)} color={GRN} style={{ fontSize: 48, fontWeight: 800, textAlign: 'center', padding: '12px 20px' }}>
        whole × 10 − 27 × digit = still whole
      </Card>
    </Bg>
  );
};

// ---------- sol2-count ----------
const REASON: Record<number, [string, string]> = {};
[333, 444, 555, 666, 777, 888, 999].forEach((n) => (REASON[n] = ['repeat', ERR]));
[370, 407, 703, 740].forEach((n) => (REASON[n] = ['zero', AMB]));
[481, 518, 592, 629, 814, 851, 925, 962].forEach((n) => (REASON[n] = ['smaller later', VIO]));
const tintSmaller = (n: number) => {
  const s = String(n);
  const first = Number(s[0]);
  return s.split('').map((d, k) => <span key={k} style={{ color: k > 0 && Number(d) < first && d !== '0' ? VIO : C.ink }}>{d}</span>);
};
const Count: SceneComponent = ({ scene }) => {
  const trios = [['148', '481', '814'], ['185', '851', '518'], ['259', '592', '925'], ['296', '962', '629']];
  const a4 = at(scene, 4, 0);
  const dimNums = NUMS.slice(6);
  return (
    <Bg>
      <Vis b={a4}>
        {['148', '481', '814'].map((t, i) => (
          <Tile key={t} x={120 + i * 230} y={150} start={at(scene, 0, 0.1 + 0.12 * i)} color={i === 0 ? OK : C.line} lift={i === 0 ? 18 : 0} w={190} h={100} size={60} fill={i === 0 ? 'rgba(33,196,93,0.14)' : C.card}>
            <span>{t.split('').map((d, k) => <span key={k} style={{ color: dcol(d), textDecoration: i === 0 && k === 0 ? 'underline' : undefined }}>{d}</span>)}</span>
          </Tile>
        ))}
        <Say x={120} y={300} start={at(scene, 0, 0.7)} size={46} color={OK}>smallest digit in front</Say>
        <Tag x={120} y={400} start={at(scene, 1, 0.1)} color={GRN} size={44}>leaders</Tag>
        {[['148', at(scene, 1, 0.55)], ['185', at(scene, 1, 0.8)], ['259', at(scene, 2, 0.2)], ['296', at(scene, 2, 0.6)]].map(([t, s], i) => (
          <Tile key={t} x={120 + i * 200} y={480} start={s as number} color={OK} fill="rgba(33,196,93,0.14)" w={170} h={96} size={56}>{t}</Tile>
        ))}
      </Vis>
      {/* the rest of the grid, dimmed, each with its one-word reason */}
      <Vis a={at(scene, 3, 0.05)}>
        {dimNums.map((n, j) => {
          const [word, c] = REASON[n];
          const x = 1030 + (j % 3) * 270;
          const y = 140 + Math.floor(j / 3) * 100;
          return (
            <Tile key={n} x={x} y={y} start={at(scene, 3, 0.1 + 0.035 * j) } color={c} fill={C.card} w={250} h={90} size={48}>
              <span style={{ display: 'flex', alignItems: 'baseline', gap: 10 }}>
                {word === 'smaller later' ? tintSmaller(n) : n}
                <span style={{ fontSize: 26, color: c }}>{word === 'smaller later' ? 'smaller' : word}</span>
              </span>
            </Tile>
          );
        })}
      </Vis>
      <Vis a={a4}>
        {trios.map((tr, r) => (
          <div key={r}>
            {tr.map((t, k) => (
              <Tile key={t} x={100 + k * 200} y={150 + r * 120} start={at(scene, 4, 0.05 + 0.08 * r + 0.03 * k)} color={k === 0 ? OK : C.line} fill={k === 0 ? 'rgba(33,196,93,0.14)' : C.card} w={175} h={92} size={52}>{t}</Tile>
            ))}
          </div>
        ))}
        <Eq x={100} y={640} start={at(scene, 4, 0.7)} tex="4 \times 3 = 12" size={110} />
        <Sequence from={at(scene, 4, 0.92)} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.2} /></Sequence>
      </Vis>
      <Tag x={1330} y={752} start={at(scene, 5, 0.3)} color={VIO} size={44}>Use it as a check</Tag>
    </Bg>
  );
};

// ---------- traps ----------
const Head: React.FC<{ letter: string; v: string; a: number; b?: number }> = ({ letter, v, a, b }) => (
  <Say x={140} y={130} start={a} end={b} size={68}>
    <span style={{ color: ERR }}>{letter}</span>
    <span style={{ color: C.muted }}> · </span>
    {v}
  </Say>
);
const Traps: SceneComponent = ({ scene }) => {
  const a1 = at(scene, 2, 0);
  const a2 = at(scene, 3, 0);
  const a3 = at(scene, 5, 0);
  const good = ['148', '185', '259', '296', '481', '518', '592', '629'];
  return (
    <Bg>
      <Head letter="A" v="8" a={4} b={a1} />
      <Head letter="C" v="16" a={a1} b={a2} />
      <Head letter="D" v="24" a={a2} b={a3} />
      <Head letter="E" v="27" a={a3} />
      {/* A */}
      <Vis b={a1}>
        {good.map((t, i) => (
          <Tile key={t} x={140 + (i % 4) * 190} y={240 + Math.floor(i / 4) * 105} start={at(scene, 0, 0.1 + 0.07 * i)} color={OK} fill="rgba(33,196,93,0.14)" w={170} h={90} size={52}>{t}</Tile>
        ))}
        <Tag x={140} y={470} start={at(scene, 0, 0.7)} color={ERR} size={44}>stopped here</Tag>
        {['703', '740', '777'].map((t, i) => (
          <Tile key={t} x={140 + i * 190} y={550} start={at(scene, 0, 0.75)} strikeAt={at(scene, 0, 0.85 + 0.03 * i)} w={170} h={90} size={52}>{t}</Tile>
        ))}
        {['814', '851', '925', '962'].map((t, i) => (
          <Tile key={t} x={140 + i * 190} y={670} start={at(scene, 1, 0.1 + 0.12 * i)} color={AMB} fill="rgba(245,159,10,0.14)" w={170} h={90} size={52}>{t}</Tile>
        ))}
        <Tag x={140 + 4 * 190} y={685} start={at(scene, 1, 0.6)} color={AMB} size={40}>missed</Tag>
        <Eq x={1000} y={230} start={at(scene, 1, 0.75)} tex="8 + 4 = 12" size={100} />
      </Vis>
      {/* C */}
      <Vis a={a1} b={a2}>
        <Eq x={140} y={260} start={at(scene, 2, 0.45)} tex="12 + 4 = 16" size={110} />
        {['370', '407', '703', '740'].map((t, i) => (
          <Tile key={t} x={140 + i * 220} y={460} start={at(scene, 2, 0.15 + 0.08 * i)} color={AMB} fill="rgba(245,159,10,0.14)" w={190} h={100} size={56}>
            <span>{t.split('').map((d, k) => <span key={k} style={{ color: d === '0' ? ERR : C.ink, textDecoration: d === '0' ? 'underline' : undefined }}>{d}</span>)}</span>
          </Tile>
        ))}
        <Tag x={140} y={600} start={at(scene, 2, 0.65)} color={ERR} size={46}>each has a zero</Tag>
      </Vis>
      {/* D */}
      <Vis a={a2} b={a3}>
        <Eq x={140} y={220} start={at(scene, 3, 0.4)} tex="4 \times 6 = 24" size={100} />
        {['148', '481', '814'].map((t, i) => (
          <Tile key={t} x={140 + i * 220} y={400} start={at(scene, 3, 0.55 + 0.1 * i)} color={OK} fill="rgba(33,196,93,0.14)" w={190} h={100} size={56}>{t}</Tile>
        ))}
        {['184', '418', '841'].map((t, i) => (
          <Tile key={t} x={140 + i * 220} y={530} start={at(scene, 4, 0.05 + 0.08 * i)} color={ERR} fill="rgba(239,67,67,0.10)" w={190} h={100} size={56}>{t}</Tile>
        ))}
        <Eq x={140} y={690} start={at(scene, 4, 0.55)} tex="5 \times 37 = 185 \ne 184" size={80} />
      </Vis>
      {/* E */}
      <Vis a={a3}>
        <Eq x={140} y={260} start={at(scene, 5, 0.2)} tex="999 \div 37 = 27" size={110} />
        <Say x={140} y={470} start={at(scene, 5, 0.55)} size={50} color={C.muted}>37 and 74 aren&apos;t even three-digit</Say>
        <Tag x={140} y={580} start={at(scene, 5, 0.75)} color={ERR} size={46}>no digit check</Tag>
      </Vis>
    </Bg>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = () => (
  <Bg>
    <Card x={160} y={230} w={1600} start={0} style={{ fontSize: 62, fontWeight: 700, lineHeight: 1.4, padding: '30px 44px' }}>
      <VQ size={62} />
    </Card>
  </Bg>
);

// ---------- variant-answer ----------
const VA: SceneComponent = ({ scene }) => {
  const nums = [18, 27, 36, 45, 54, 63, 72, 81, 90, 99];
  return (
    <Bg>
      <Eq x={140} y={130} start={at(scene, 0, 0.1)} tex="100x - x = 99x" size={72} />
      <Eq x={900} y={130} start={at(scene, 0, 0.55)} tex={`0.\\overline{${AB}} = \\dfrac{${AB}}{99}`} size={72} />
      <Eq x={140} y={270} start={at(scene, 1, 0.1)} end={at(scene, 1, 0.5)} tex={`11 \\times \\dfrac{${AB}}{11 \\times 9}`} size={80} />
      <Eq x={140} y={270} start={at(scene, 1, 0.5)} tex={`${red('\\cancel{11}')} \\times \\dfrac{${AB}}{${red('\\cancel{11}')} \\times 9} = \\dfrac{${AB}}{9}`} size={80} />
      {nums.map((n, i) => (
        <Tile key={n} x={140 + i * 168} y={490} start={at(scene, 2, 0.1 + 0.07 * i)} strikeAt={n === 90 ? at(scene, 3, 0.15) : n === 99 ? at(scene, 3, 0.4) : undefined} w={150} h={90} size={52}>{n}</Tile>
      ))}
      <Tag x={140} y={600} start={at(scene, 2, 0.8)} color={GRN} size={46}>10 numbers</Tag>
      <Eq x={140} y={690} start={at(scene, 3, 0.65)} tex="10 - 2 = 8" size={90} />
      <Confetti x={1500} y={720} start={at(scene, 3, 0.85)} seed={8} />
      <Answer x={1500} y={720} value="8" start={at(scene, 3, 0.85)} chime={CHIME} />
    </Bg>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={80} y={170} w={880} start={at(scene, 0, 0.1)} style={{ textAlign: 'center', padding: '14px 10px' }}>
      <Tex tex={`0.\\overline{${ABC}} = \\dfrac{${ABC}}{999}`} size={70} />
    </Card>
    <Card x={990} y={170} w={850} start={at(scene, 0, 0.5)} style={{ textAlign: 'center', padding: '14px 10px' }}>
      <Tex tex={`0.\\overline{${AB}} = \\dfrac{${AB}}{99}`} size={70} />
    </Card>
    <Tag x={520} y={410} center start={at(scene, 0, 0.35)} color={GRN} size={46}>3 digits → 3 nines</Tag>
    <Tag x={1415} y={410} center start={at(scene, 0, 0.7)} color={VIO} size={46}>2 digits → 2 nines</Tag>
    <Tag x={150} y={600} start={at(scene, 1, 0.1)} color={GRN} size={52}>1  Cancel</Tag>
    <Tag x={470} y={600} start={at(scene, 1, 0.4)} color={VIO} size={52}>2  List multiples</Tag>
    <Tag x={1020} y={600} start={at(scene, 1, 0.7)} color={AMB} size={52}>3  Check the digits</Tag>
    <SignOff start={at(scene, 2, 0.1)} text="Happy solving!" />
  </Bg>
);

// ---------- wiring ----------
const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-fraction': Frac1,
  'sol1-cancel': Cancel,
  'sol1-list': ListScene,
  'sol1-check': CheckScene,
  'sol2-spin': Spin,
  'sol2-count': Count,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null);

// ---------- thumbnail: 27 × the endless digit tape ----------
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a">Exactly</span>, <span key="b" style={{ color: ERR }}>4?</span>]}>
    <div style={{ position: 'relative', width: 640, height: 300 }}>
      <div style={{ position: 'absolute', left: 0, top: 0, fontSize: 130, fontWeight: 900, color: VIO, lineHeight: 1.1 }}>27 ×</div>
      <Digits x={0} y={150} size={92} str={loopStr(3)} flat tint fadeRight />
    </div>
  </ThumbFrame>
);
