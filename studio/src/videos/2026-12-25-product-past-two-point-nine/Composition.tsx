import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { NUNITO } from '../../lib/fonts';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-25-product-past-two-point-nine';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GRN = '#0cc281'; // first parts (k+1)/k
const VIO = '#7b61ff'; // second parts (k+2)/(k+3)
const AMB = '#f59f0a'; // survivors
const RED = '#ef4343'; // traps
const OK = '#21c45d'; // correct
const GREY = '#9aa5b1';
const INK = C.ink;

// ---------- timing ----------
const lineText = (s: Scene, i: number) => s.lines[i].text.replace(/<[^>]*>/g, '').toLowerCase();
/** Frame of a phrase in line i (character-share estimate of when the voice says it). */
const cue = (s: Scene, i: number, phrase: string, off = 6) => {
  const t = lineText(s, i);
  const k = t.indexOf(phrase.toLowerCase());
  return at(s, i, Math.min(0.95, 0.02 + ((k < 0 ? 0.5 * t.length : k) / t.length) * 0.93)) + off;
};

// ---------- small pieces ----------
const FB: React.FC<{ x: number; y: number; start: number; end?: number; w?: number; center?: boolean; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, start, end, w, center, style, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 12);
  const o = p * (end !== undefined ? fadeTo(f, end, 0, 10) : 1);
  if (o <= 0.001) return null;
  return (
    <div style={{ position: 'absolute', left: center ? x - (w ?? 0) / 2 : x, top: y, width: w, textAlign: center ? 'center' : undefined, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - p) * 16}px)`, ...style }}>
      {children}
    </div>
  );
};
const T: React.FC<{ x: number; y: number; tex: string; start: number; end?: number; size?: number; color?: string; center?: boolean }> = ({ x, y, tex, start, end, size = 60, color, center }) => (
  <FB x={x} y={y} start={start} end={end} w={center ? 1400 : undefined} center={center}>
    <Tex tex={tex} size={size} color={color} />
  </FB>
);
const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; solid?: boolean; size?: number; children: React.ReactNode }> = ({ x, y, start, end, color = INK, solid, size = 44, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 8) * (end !== undefined ? fadeTo(f, end, 0, 10) : 1);
  if (o <= 0.001) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o }}>
      <div style={{ transform: `scale(${pop(f, start)})`, transformOrigin: 'left center', background: solid ? color : '#fff', color: solid ? '#fff' : color, border: `5px solid ${color}`, borderRadius: 999, padding: '2px 26px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 6px 20px rgba(30,40,80,0.08)' }}>{children}</div>
    </div>
  );
};
const Chime: React.FC<{ at: number }> = ({ at: a }) => (
  <Sequence from={a} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
const Badge: React.FC<{ x: number; y: number; start: number; text: string; size?: number }> = ({ x, y, start, text, size = 84 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: OK, color: '#fff', borderRadius: 36, padding: '4px 40px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', transform: `scale(${pop(f, start)})`, transformOrigin: 'left center', boxShadow: '0 10px 30px rgba(33,196,93,0.35)' }}>
      {text}
    </div>
  );
};
const RedCross: React.FC<{ x: number; y: number; start: number; size?: number }> = ({ x, y, start, size = 64 }) => (
  <FB x={x} y={y} start={start}>
    <svg width={size} height={size} viewBox="0 0 54 54">
      <circle cx={27} cy={27} r={27} fill={RED} />
      <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} strokeLinecap="round" />
    </svg>
  </FB>
);
const TickMark: React.FC<{ x: number; y: number; start: number; size?: number }> = ({ x, y, start, size = 64 }) => (
  <FB x={x} y={y} start={start}>
    <svg width={size} height={size} viewBox="0 0 54 54">
      <circle cx={27} cy={27} r={27} fill={OK} />
      <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  </FB>
);
const pulse = (f: number, start: number, dur = 22) => {
  const p = (f - start) / dur;
  return p < 0 || p > 1 ? 1 : 1 + 0.18 * Math.sin(p * Math.PI);
};
/** Switch to the amber-highlighted version of a Tex string at frame `on` (same layout). */
const hl = (f: number, on: number, s: string) => (f >= on ? `\\textcolor{${AMB}}{${s}}` : s);

// ---------- the product card ----------
type Mark = { i: number; at: number; end?: number; mode?: 'ring' | 'sweep' };
type Tag = { i: number; text: string; at: number; end?: number };
const MAIN = [
  '\\left(1+\\dfrac{2}{1\\times4}\\right)',
  '\\left(1+\\dfrac{2}{2\\times5}\\right)',
  '\\left(1+\\dfrac{2}{3\\times6}\\right)',
  '\\cdots',
  '\\left(1+\\dfrac{2}{n(n+3)}\\right)',
  '>\\dfrac{29}{10}',
];
const VAR = [
  '\\left(1+\\dfrac{4}{1\\times6}\\right)',
  '\\left(1+\\dfrac{4}{2\\times7}\\right)',
  '\\cdots',
  '\\left(1+\\dfrac{4}{n(n+5)}\\right)',
  '\\ge\\dfrac92',
];
const ProductCard: React.FC<{ y: number; kind?: 'main' | 'var'; size?: number; start?: number; marks?: Mark[]; tags?: Tag[] }> = ({ y, kind = 'main', size = 48, start = -20, marks = [], tags = [] }) => {
  const f = useCurrentFrame();
  const pieces = kind === 'main' ? MAIN : VAR;
  const o = ease(f, start, 10);
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, top: y, display: 'flex', justifyContent: 'center', opacity: o }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 4, background: '#fff', borderRadius: 30, padding: '18px 28px', boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }}>
        {pieces.map((p, i) => {
          let ring = 0;
          let sweep = 0;
          marks.filter((m) => m.i === i).forEach((m) => {
            const v = ease(f, m.at, 10) * (m.end !== undefined ? fadeTo(f, m.end, 0, 10) : 1);
            if (m.mode === 'sweep') sweep = Math.max(sweep, ease(f, m.at, 18));
            else ring = Math.max(ring, v);
          });
          const tg = tags.filter((t) => t.i === i);
          return (
            <div key={i} style={{ position: 'relative', padding: '6px 8px', whiteSpace: 'nowrap', borderRadius: 22, boxShadow: ring > 0 ? `0 0 0 ${7 * ring}px ${AMB}` : undefined, backgroundImage: `linear-gradient(${C.primarySoft},${C.primarySoft})`, backgroundSize: `${sweep * 100}% 100%`, backgroundRepeat: 'no-repeat' }}>
              <Tex tex={p} size={size} />
              {tg.map((t, k) => {
                const tv = ease(f, t.at, 10) * (t.end !== undefined ? fadeTo(f, t.end, 0, 10) : 1);
                return tv > 0.01 ? (
                  <div key={k} style={{ position: 'absolute', top: '100%', left: 0, right: 0, marginTop: 6, textAlign: 'center', opacity: tv, fontSize: 44, fontWeight: 900, color: VIO }}>
                    {t.text}
                  </div>
                ) : null;
              })}
            </div>
          );
        })}
      </div>
    </div>
  );
};
const ChoiceRow: React.FC<{ y: number; start?: number }> = ({ y, start = -20 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, top: y, display: 'flex', justifyContent: 'center', gap: 22, opacity: ease(f, start, 10) }}>
      {['29', '57', '58', '59', '87'].map((c, i) => (
        <div key={i} style={{ background: '#fff', borderRadius: 18, padding: '8px 30px', fontSize: 50, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>
          <span style={{ color: C.muted, fontSize: 38, marginRight: 10 }}>{'ABCDE'[i]}</span>
          {c}
        </div>
      ))}
    </div>
  );
};

// ---------- fraction chains with strikes ----------
type Part = 't' | 'b';
type Item = { t: string; b: string } | null; // null = dots
type Strike = { a: [number, Part]; b: [number, Part]; at: number };
type Ring = { i: number; p: Part; at: number };
const Num: React.FC<{ v: string; col: string; size: number; strike?: number; ring?: number }> = ({ v, col, size, strike, ring }) => {
  const f = useCurrentFrame();
  const s = strike === undefined ? 0 : ease(f, strike, 10);
  const r = ring === undefined ? 0 : ease(f, ring, 10);
  return (
    <span style={{ position: 'relative', display: 'inline-block', padding: '0 12px', color: s > 0.5 ? GREY : col, fontWeight: 900, fontSize: size, lineHeight: 1.12, borderRadius: 18, boxShadow: r > 0 ? `0 0 0 ${6 * r}px ${AMB}` : undefined, whiteSpace: 'nowrap' }}>
      {v}
      {s > 0 && <span style={{ position: 'absolute', left: 0, top: '52%', height: 7, width: `${s * 100}%`, background: RED, borderRadius: 4 }} />}
    </span>
  );
};
const Chain: React.FC<{ x: number; y: number; items: Item[]; color: string; start: number; end?: number; strikes?: Strike[]; rings?: Ring[]; size?: number; from?: number }> = ({ x, y, items, color, start, end, strikes = [], rings = [], size = 60, from = 0 }) => {
  const f = useCurrentFrame();
  const find = (i: number, p: Part) => strikes.find((s) => (s.a[0] === i && s.a[1] === p) || (s.b[0] === i && s.b[1] === p))?.at;
  const ringAt = (i: number, p: Part) => rings.find((r) => r.i === i && r.p === p)?.at;
  const e = ease(f, start, 14);
  const o = e * (end !== undefined ? fadeTo(f, end, 0, 10) : 1);
  if (o <= 0.001) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 14, opacity: o, transform: `translateY(${(1 - e) * from}px)` }}>
      {items.map((it, i) => (
        <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          {i > 0 && <span style={{ fontSize: size, fontWeight: 900, color: INK }}>·</span>}
          {it === null ? (
            <span style={{ fontSize: size, fontWeight: 900, color: INK }}>⋯</span>
          ) : (
            <div style={{ display: 'inline-flex', flexDirection: 'column', alignItems: 'center' }}>
              <Num v={it.t} col={color} size={size} strike={find(i, 't')} ring={ringAt(i, 't')} />
              <div style={{ height: 6, alignSelf: 'stretch', background: INK, borderRadius: 3 }} />
              <Num v={it.b} col={color} size={size} strike={find(i, 'b')} ring={ringAt(i, 'b')} />
            </div>
          )}
        </div>
      ))}
    </div>
  );
};
const GREEN_ITEMS: Item[] = [{ t: '2', b: '1' }, { t: '3', b: '2' }, { t: '4', b: '3' }, null, { t: 'n', b: 'n−1' }, { t: 'n+1', b: 'n' }];
const PURPLE_ITEMS: Item[] = [{ t: '3', b: '4' }, { t: '4', b: '5' }, { t: '5', b: '6' }, null, { t: 'n+1', b: 'n+2' }, { t: 'n+2', b: 'n+3' }];
const PURPLE_VAR: Item[] = [{ t: '5', b: '6' }, { t: '6', b: '7' }, { t: '7', b: '8' }, null, { t: 'n+3', b: 'n+4' }, { t: 'n+4', b: 'n+5' }];

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s57 = cue(scene, 0, 'fifty-seven', 4);
  const sx = cue(scene, 0, 'wrong', 4);
  const m0 = at(scene, 1, 0) - 6;
  const k = ease(f, m0, scene.frames - m0 - 2);
  return (
    <>
      <ProductCard y={200} size={48} />
      <FB x={960} y={400} w={420} center start={s57} style={{ transform: undefined }}>
        <div style={{ position: 'relative', display: 'inline-block', border: `12px solid ${RED}`, color: RED, borderRadius: 30, padding: '0 54px', fontSize: 200, fontWeight: 900, lineHeight: 1.1, transform: `rotate(-6deg) scale(${pop(f, s57)})`, background: '#fff' }}>57</div>
      </FB>
      <RedCross x={1250} y={430} start={sx} size={120} />
      <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: ease(f, m0, 6) * fadeTo(f, scene.frames - 12, 0, 10) }}>
        <g transform={`translate(${240 + k * 1450}, ${290 + Math.sin(k * 6) * 10})`}>
          <circle r={62} fill="rgba(123,97,255,0.10)" stroke={INK} strokeWidth={10} />
          <path d="M44 44 L96 96" stroke={INK} strokeWidth={14} strokeLinecap="round" />
        </g>
      </svg>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const m: Mark[] = [
    { i: 0, at: cue(scene, 1, 'one plus two over one', 4), end: s(1, 0.62) },
    { i: 1, at: cue(scene, 1, 'then one plus', 4), end: s(2, 0) },
    { i: 3, at: s(2, 0.05), mode: 'sweep' },
    { i: 4, at: cue(scene, 2, 'n times', 4), end: s(3, 0) },
    { i: 5, at: cue(scene, 3, 'greater than', 4), mode: 'sweep' },
  ];
  return (
    <>
      <ProductCard y={150} size={48} marks={m} />
      <FB x={960} y={370} w={1400} center start={-20}>
        <span style={{ fontSize: 58, fontWeight: 800, color: INK }}>
          smallest positive integer <Tex tex="n=\,?" size={62} />
        </span>
      </FB>
      <ChoiceRow y={490} />
      <Chip x={620} y={640} start={cue(scene, 3, 'smallest n', 4)} color={VIO} size={52}>
        smallest n
      </Chip>
      <div style={{ display: 'none' }}>{f}</div>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const tg = (ord: string[], t0: number): Tag[] => ord.map((text, k) => ({ i: [0, 1, 2, 3, 4][k], text, at: t0 + k * 14, end: s(1, 0) }));
  const t0 = cue(scene, 0, 'n counts', 4);
  const mid = cue(scene, 0, 'each bracket', 4);
  return (
    <>
      <ProductCard y={150} size={48} tags={tg(['1st', '2nd', '3rd', '', 'nth'], t0)} />
      <FB x={960} y={450} w={1200} center start={mid} end={s(1, 0)}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 36 }}>
          <Tex tex="1+\text{something}" size={78} />
          <span style={{ background: VIO, color: '#fff', borderRadius: 999, padding: '2px 26px', fontSize: 56, fontWeight: 900 }}>&gt; 1</span>
          <span style={{ fontSize: 56, fontWeight: 900, color: GRN }}>↑ grows every time</span>
        </div>
      </FB>
      <T x={960} y={410} center tex="\dfrac{29}{10}=2.9" size={92} start={s(1, 0.02)} />
      <Chip x={600} y={640} start={cue(scene, 1, 'just under', 4)} color={AMB} size={54}>
        just under 3
      </Chip>
      <Chip x={1080} y={640} start={cue(scene, 1, 'first time', 4)} color={VIO} solid size={54}>
        first n that passes
      </Chip>
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <>
    <ProductCard y={125} size={48} />
    <ChoiceRow y={325} />
    <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.76)', transformOrigin: '960px 430px' }}>
      <Countdown scene={scene} seconds={5} x={960} y={690} tick={TICK} />
    </div>
  </>
);

const SolTops: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const cx = [330, 960, 1590];
  const heads = ['1+\\dfrac{2}{1\\times4}', '1+\\dfrac{2}{2\\times5}', '1+\\dfrac{2}{3\\times6}'];
  const sums = [
    ['\\dfrac44+\\dfrac24=', '\\dfrac64'],
    ['\\dfrac{10}{10}+\\dfrac2{10}=', '\\dfrac{12}{10}'],
    ['\\dfrac{18}{18}+\\dfrac2{18}=', '\\dfrac{20}{18}'],
  ];
  const sumAt = [s(1, 0.05), s(2, 0.02), s(2, 0.3)];
  const glow = s(2, 0.8);
  const topsA = ['2\\times3', '3\\times4', '4\\times5'];
  const bots = ['4', '10', '18'];
  const l4 = s(4, 0);
  return (
    <>
      {cx.map((x, i) => (
        <div key={i}>
          <T x={x} y={140} center tex={heads[i]} size={54} start={s(0, 0.25 + i * 0.1)} />
          <T x={x} y={312} center tex={`${sums[i][0]}${f >= glow ? `\\fcolorbox{${AMB}}{#ffffff}{$${sums[i][1]}$}` : sums[i][1]}`} size={50} start={sumAt[i]} />
          <T x={x} y={505} center tex={`\\dfrac{${topsA[i]}}{${bots[i]}}`} size={64} start={s(3, 0.5 + i * 0.12)} end={l4} />
          <T x={x} y={505} center tex={`\\dfrac{${topsA[i]}}{${['1\\times4', '2\\times5', '3\\times6'][i]}}`} size={64} start={l4 + 4 + i * 8} />
        </div>
      ))}
      <FB x={960} y={676} w={900} center start={l4 + 14}>
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 16 }}>
          {[1, 2, 3, 4].map((n) => {
            const bottom = n === 1 || n === 4;
            return (
              <div key={n} style={{ width: 124, textAlign: 'center', lineHeight: 1 }}>
                <div style={{ fontSize: 34, fontWeight: 900, color: VIO, height: 36 }}>{bottom ? '' : 'top'}</div>
                <div style={{ margin: '0 auto', width: 88, height: 88, borderRadius: 44, background: bottom ? INK : VIO, color: '#fff', fontSize: 58, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{n}</div>
                <div style={{ fontSize: 34, fontWeight: 900, color: INK, height: 36 }}>{bottom ? 'bottom' : ''}</div>
              </div>
            );
          })}
        </div>
      </FB>
    </>
  );
};

const SolWhy: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const ringOn = s(0, 0.55);
  return (
    <>
      <FB x={120} y={130} start={s(0, 0.05)}>
        <Tex tex={`1+\\dfrac{2}{${hl(f, ringOn, 'k(k+3)')}}`} size={78} />
      </FB>
      <T x={120} y={375} tex="k(k+3)=k^2+3k" size={62} start={s(1, 0.05)} />
      <T x={120} y={485} tex="\text{top}=2+k^2+3k=k^2+3k+2" size={58} start={s(1, 0.5)} />
      <T x={120} y={605} tex="k^2+3k+2=(k+1)(k+2)" size={62} start={s(2, 0.15)} />
      <T x={120} y={725} tex="\text{check: }k^2+2k+k+2" size={50} color={C.muted} start={s(2, 0.45)} />
      <FB x={1150} y={495} start={s(2, 0.55)}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 24, background: '#fff', borderRadius: 28, padding: '20px 36px', boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }}>
          <Tex tex="\dfrac{(k+1)(k+2)}{k(k+3)}" size={70} />
          {f >= s(2, 0.75) && (
            <svg width={64} height={64} viewBox="0 0 54 54" style={{ transform: `scale(${pop(f, s(2, 0.75))})` }}>
              <circle cx={27} cy={27} r={27} fill={OK} />
              <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          )}
        </div>
      </FB>
    </>
  );
};

const SolChains: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const l2 = s(2, 0);
  const gStrikes: Strike[] = [
    { a: [0, 't'], b: [1, 'b'], at: s(3, 0.25) },
    { a: [1, 't'], b: [2, 'b'], at: s(3, 0.4) },
    { a: [4, 't'], b: [5, 'b'], at: s(3, 0.62) },
    { a: [2, 't'], b: [4, 'b'], at: s(3, 0.62) }, // cancel with terms hidden in the dots
  ];
  const pStrikes: Strike[] = [
    { a: [0, 'b'], b: [1, 't'], at: s(5, 0.15) },
    { a: [1, 'b'], b: [2, 't'], at: s(5, 0.3) },
    { a: [4, 'b'], b: [5, 't'], at: s(5, 0.5) },
    { a: [2, 'b'], b: [4, 't'], at: s(5, 0.5) },
  ];
  return (
    <>
      <T x={160} y={135} tex="\dfrac64=\dfrac{2\times3}{1\times4}=\dfrac21\times\dfrac34" size={60} start={s(0, 0.2)} end={l2} />
      <T x={160} y={320} tex="\dfrac{12}{10}=\dfrac32\times\dfrac45" size={60} start={s(1, 0.1)} end={l2} />
      <T x={160} y={505} tex="\dfrac{20}{18}=\dfrac43\times\dfrac56" size={60} start={s(1, 0.5)} end={l2} />
      <FB x={1100} y={305} start={s(1, 0.75)} end={l2}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, background: '#fff', borderRadius: 26, padding: '14px 30px', boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }}>
          <Tex tex={`\\textcolor{${GRN}}{\\dfrac{k+1}{k}}\\times\\textcolor{${VIO}}{\\dfrac{k+2}{k+3}}`} size={64} />
        </div>
      </FB>
      <Chain x={150} y={150} items={GREEN_ITEMS} color={GRN} start={l2 + 6} strikes={gStrikes} rings={[{ i: 5, p: 't', at: s(3, 0.8) }]} from={60} />
      <FB x={1130} y={190} start={s(3, 0.82)}>
        <Tex tex="=\,n+1" size={78} />
      </FB>
      <Chip x={1130} y={320} start={s(3, 0.88)} color={C.muted} size={40}>
        bottom: only 1 left
      </Chip>
      <Chain x={150} y={430} items={PURPLE_ITEMS} color={VIO} start={s(4, 0.05)} strikes={pStrikes} rings={[{ i: 0, p: 't', at: s(5, 0.7) }, { i: 5, p: 'b', at: s(5, 0.75) }]} from={-60} />
      <FB x={1130} y={445} start={s(5, 0.78)}>
        <Tex tex="=\,\dfrac{3}{n+3}" size={70} />
      </FB>
      <FB x={960} y={655} w={1300} center start={s(6, 0.25)}>
        <div style={{ display: 'inline-block', background: '#fff', borderRadius: 30, padding: '10px 44px', boxShadow: '0 8px 30px rgba(30,40,80,0.09)', borderLeft: `14px solid ${GRN}` }}>
          <Tex tex="(n+1)\times\dfrac{3}{n+3}=\dfrac{3(n+1)}{n+3}" size={58} />
        </div>
      </FB>
    </>
  );
};

const SolSolve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const ringB = s(1, 0.05);
  const pulseAt = s(4, 0.05);
  const l4a = cue(scene, 4, 'fifty-eight', 4);
  const lineEnd = scene.lines[4].from + scene.lines[4].frames;
  const xs = [560, 760, 960, 1160, 1360];
  return (
    <>
      <FB x={160} y={140} start={s(0, 0.2)}>
        <Tex tex={`\\dfrac{3(n+1)}{${hl(f, ringB, 'n+3')}}>\\dfrac{29}{${hl(f, ringB, '10')}}`} size={72} />
      </FB>
      <Chip x={1050} y={180} start={s(1, 0.4)} color={VIO} size={44}>
        positive, so &gt; stays
      </Chip>
      <T x={160} y={350} tex="30(n+1)>29(n+3)" size={64} start={s(1, 0.7)} />
      <T x={160} y={450} tex="30n+30>29n+87" size={64} start={s(2, 0.2)} />
      <Chip x={890} y={462} start={s(2, 0.6)} color={C.muted} size={42}>
        29×3 = 87
      </Chip>
      <Chip x={1180} y={462} start={s(3, 0.1)} color={AMB} size={44}>
        −29n
      </Chip>
      <Chip x={1380} y={462} start={s(3, 0.3)} color={AMB} size={44}>
        −30
      </Chip>
      <FB x={160} y={565} start={s(3, 0.6)}>
        <div style={{ transform: `scale(${pulse(f, pulseAt)})`, transformOrigin: 'left center' }}>
          <Tex tex="n>57" size={84} color={f >= pulseAt ? VIO : undefined} />
        </div>
      </FB>
      <Stage>
        <g opacity={ease(f, pulseAt, 12)}>
          <line x1={470} x2={1450} y1={735} y2={735} stroke={INK} strokeWidth={6} strokeLinecap="round" />
          {xs.map((x, i) => (
            <g key={i}>
              <line x1={x} x2={x} y1={718} y2={752} stroke={INK} strokeWidth={5} />
              <text x={x} y={802} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={50} fill={INK}>{56 + i}</text>
            </g>
          ))}
          <circle cx={760} cy={735} r={17} fill="#fff" stroke={RED} strokeWidth={8} />
          <circle cx={960} cy={735} r={f >= l4a ? 17 : 0} fill={OK} />
        </g>
      </Stage>
      <Badge x={1250} y={560} start={cue(scene, 4, 'choice c', 6)} text="C   58" />
      <Chime at={lineEnd} />
    </>
  );
};

// gap bars: value v sits at x = 260 + 650 (v - 1)
const GX = (v: number) => 260 + 650 * (v - 1);
const GAP_ROWS = [
  { n: 1, v: 1.5, p: '3/2', g: '3/2', bottom: 4 },
  { n: 2, v: 9 / 5, p: '9/5', g: '6/5', bottom: 5 },
  { n: 3, v: 2, p: '2', g: '1', bottom: 6 },
  { n: 4, v: 15 / 7, p: '15/7', g: '6/7', bottom: 7 },
  { n: 5, v: 9 / 4, p: '9/4', g: '3/4', bottom: 8 },
];
const SolGap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const dotAt = [cue(scene, 1, 'three over two', 2), cue(scene, 1, 'nine over five', 2), cue(scene, 1, 'five, two', 14), cue(scene, 1, 'fifteen', 2), cue(scene, 1, 'and nine over four', 2)];
  const wall = s(2, 0.45);
  const gapAt = [cue(scene, 3, 'three over two', 4), cue(scene, 3, 'six over five', 4), cue(scene, 3, 'one,', 8), cue(scene, 3, 'six over seven', 4), cue(scene, 3, 'three over four', 4)];
  const flip = s(4, 0.08);
  const ringAt = s(5, 0.05);
  const pillAt = s(5, 0.4);
  const dim = 1 - 0.78 * ease(f, s(6, 0), 12);
  const y = (i: number) => 238 + 94 * i;
  const work = ['12/10', '20/18', '30/28', '42/40'];
  const panel = s(6, 0.08);
  const cancelAt = s(6, 0.5);
  const ring93 = s(6, 0.7);
  return (
    <>
      <Stage>
        <g opacity={dim}>
          {[1, 2].map((v) => (
            <g key={v}>
              <line x1={GX(v)} x2={GX(v)} y1={196} y2={655} stroke={C.line} strokeWidth={3} />
              <text x={GX(v)} y={188} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={48} fill={C.muted}>{v}</text>
            </g>
          ))}
          <line x1={GX(3)} x2={GX(3)} y1={196} y2={655} stroke={RED} strokeWidth={7} strokeDasharray="16 12" opacity={ease(f, wall, 10)} />
          <text x={GX(3)} y={188} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={48} fill={RED} opacity={ease(f, wall, 10)}>3</text>
          {GAP_ROWS.map((r, i) => (
            <g key={i}>
              <text x={60} y={y(i) + 18} fontFamily={NUNITO} fontWeight={900} fontSize={50} fill={INK} opacity={ease(f, s(0, 0.1 + i * 0.08), 10)}>n = {r.n}</text>
              <rect x={GX(r.v)} y={y(i) - 14} width={(GX(3) - GX(r.v)) * ease(f, wall + 6, 28)} height={28} rx={14} fill="rgba(239,67,67,0.22)" />
              <circle cx={GX(r.v)} cy={y(i)} r={f >= dotAt[i] ? 17 * Math.min(1, pop(f, dotAt[i])) : 0} fill={VIO} />
            </g>
          ))}
        </g>
      </Stage>
      <div style={{ opacity: dim }}>
        {GAP_ROWS.map((r, i) => (
          <div key={i}>
            <T x={GX(r.v) - (r.n === 4 ? 165 : 140)} y={y(i) - 34} tex={r.p} size={50} start={dotAt[i] + 2} />
            <T x={1610} y={y(i) - 34} tex={r.g} size={50} start={gapAt[i]} end={flip} />
            <T x={1610} y={y(i) - 34} tex={`\\textcolor{${AMB}}{6}/${r.bottom}`} size={50} start={flip + i * 6} end={ringAt + i * 5} />
            <T x={1610} y={y(i) - 34} tex={`\\textcolor{${AMB}}{6}/(\\textcolor{${VIO}}{${r.n}}+3)`} size={50} start={ringAt + i * 5} />
          </div>
        ))}
        {work.map((w, i) => (
          <T key={i} x={310} y={y(i + 1) - 34} tex={`\\times ${w}`} size={50} color={C.muted} start={dotAt[i + 1]} />
        ))}
      </div>
      <FB x={960} y={695} w={1200} center start={pillAt}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 22, background: '#fff', border: `5px solid ${VIO}`, borderRadius: 40, padding: '12px 40px', boxShadow: '0 8px 30px rgba(30,40,80,0.08)' }}>
          <Tex tex={`\\text{gap}=\\textcolor{${AMB}}{6}/(\\textcolor{${VIO}}{n}+3)`} size={60} />
          {f < panel + 150 ? <span style={{ fontSize: 72, lineHeight: 1, fontWeight: 900, color: AMB }}>?</span> : <span />}
        </div>
      </FB>
      <TickMark x={1295} y={703} start={panel + 150} size={80} />
      <FB x={960} y={170} w={1700} center start={panel} style={{ zIndex: 5 }}>
        <div style={{ display: 'inline-block', background: '#fff', borderRadius: 34, padding: '20px 50px', boxShadow: '0 14px 44px rgba(30,40,80,0.16)', borderLeft: `14px solid ${VIO}` }}>
          <Tex
            tex={`3-\\dfrac{3(n+1)}{n+3}=\\dfrac{(${f >= cancelAt ? '\\cancel{3n}' : '3n'}+${hl(f, ring93, '9')})-(${f >= cancelAt ? '\\cancel{3n}' : '3n'}+${hl(f, ring93, '3')})}{n+3}=\\dfrac{6}{n+3}`}
            size={60}
          />
        </div>
      </FB>
    </>
  );
};

const SolFinish: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const lineEnd = scene.lines[2].from + scene.lines[2].frames;
  const g = ease(f, s(2, 0.3), 10);
  return (
    <>
      <T x={140} y={145} tex="3-\dfrac{29}{10}=\dfrac1{10}" size={64} start={s(0, 0.2)} />
      <T x={140} y={338} tex="\dfrac{6}{n+3}<\dfrac1{10}" size={64} start={s(0, 0.7)} />
      <T x={1000} y={145} tex="\dfrac6{60}=\dfrac1{10}" size={64} start={s(1, 0.1)} />
      <Chip x={1000} y={325} start={s(1, 0.3)} color={C.muted} size={42}>
        bigger bottom, smaller gap
      </Chip>
      <T x={1000} y={425} tex="n+3>60" size={64} start={s(1, 0.7)} />
      <FB x={140} y={530} start={s(2, 0.15)}>
        <div style={{ transform: `scale(${1 + 0.08 * Math.sin(Math.min(1, g) * Math.PI)})`, transformOrigin: 'left center' }}>
          <Tex tex="n>57" size={84} color={VIO} />
        </div>
      </FB>
      <Badge x={560} y={540} start={s(2, 0.55)} text="C   58" />
      <Chime at={lineEnd} />
      <Chip x={140} y={690} start={cue(scene, 3, 'measure the gap', 4)} color={VIO} size={42}>
        gap → creeps toward a number
      </Chip>
      <Chip x={900} y={690} start={cue(scene, 4, 'use chains', 4)} color={GRN} size={42}>
        chains → exact formula
      </Chip>
    </>
  );
};

// border zoom: 100 px per 0.001, tick 2.9 at x = 960
const BZ = { 56: 790, 57: 960, 58: 1124, 59: 1283 } as Record<number, number>;
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const e = (i: number) => s(i + 1, 0) - 2;
  const d57 = s(0, 0.55);
  const d58 = cue(scene, 2, 'fifty-eight', 4);
  const d59 = cue(scene, 2, 'fifty-nine', 4);
  const letter = (L: string) => (
    <div style={{ width: 84, height: 84, borderRadius: '50%', background: RED, color: '#fff', fontSize: 54, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}>{L}</div>
  );
  const card = (L: string, i: number, children: React.ReactNode, y = 440) => (
    <FB x={160} y={y} start={s(i, 0.05)} end={i === 4 ? undefined : e(i)}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 28, background: '#fff', borderRadius: 28, padding: '16px 36px', borderLeft: `14px solid ${RED}`, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }}>
        {letter(L)}
        {children}
      </div>
    </FB>
  );
  const gl = ease(f, s(1, 0.1), 12);
  const scaleBar = 300;
  const dot = (n: number, at0: number, col: string, ring?: boolean) => (
    <g opacity={ease(f, at0, 8)}>
      {ring && <circle cx={BZ[n]} cy={300} r={26} fill="none" stroke={AMB} strokeWidth={7} />}
      <circle cx={BZ[n]} cy={300} r={11} fill={col} />
      <text x={BZ[n]} y={248} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={50} fill={col}>{n}</text>
    </g>
  );
  return (
    <>
      <Stage>
        <rect x={960} y={282} width={620} height={36} fill="rgba(33,196,93,0.2)" />
        <line x1={600} x2={1580} y1={300} y2={300} stroke={INK} strokeWidth={6} strokeLinecap="round" />
        <line x1={960} x2={960} y1={282} y2={318} stroke={INK} strokeWidth={5} />
        <circle cx={960} cy={300} r={17} fill="#fff" stroke={OK} strokeWidth={7} />
        <text x={960} y={365} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={46} fill={INK}>2.9</text>
        <text x={1580} y={365} textAnchor="end" fontFamily={NUNITO} fontWeight={900} fontSize={38} fill={OK}>greater than 2.9</text>
        {dot(56, d57 - 6, GREY)}
        {dot(57, d57, RED)}
        {dot(59, d59, OK)}
        {dot(58, d58, OK, true)}
        <text x={BZ[58]} y={190} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={42} fill={AMB} opacity={ease(f, d58 + 6, 8)}>first</text>
        {/* A: two gaps, one scale */}
        <g opacity={ease(f, s(3, 0.5), 10) * fadeTo(f, e(3), 0, 10)}>
          <rect x={400} y={660} width={scaleBar * 1.875} height={40} rx={20} fill="rgba(239,67,67,0.3)" />
          <rect x={400} y={740} width={scaleBar} height={40} rx={20} fill="rgba(33,196,93,0.4)" />
          <text x={400 + scaleBar * 1.875 + 20} y={694} fontFamily={NUNITO} fontWeight={900} fontSize={48} fill={RED}>6/32</text>
          <text x={400 + scaleBar + 20} y={774} fontFamily={NUNITO} fontWeight={900} fontSize={48} fill={OK}>6/60</text>
        </g>
      </Stage>
      {card('B', 0, <Tex tex="\dfrac{3\times58}{60}=\dfrac{174}{60}=\dfrac{29}{10}" size={64} />)}
      {card(
        'B',
        1,
        <>
          <span style={{ fontSize: 150, fontWeight: 900, color: AMB, lineHeight: 1, display: 'inline-block', transform: `scale(${0.8 + 0.4 * gl})` }}>&gt;</span>
          <span style={{ position: 'relative', display: 'inline-block', opacity: 0.8 }}>
            <Tex tex="\ge" size={110} />
            <span style={{ position: 'absolute', left: -8, right: -8, top: '50%', height: 8, background: RED, borderRadius: 4, transform: 'rotate(-18deg)' }} />
          </span>
        </>,
        430,
      )}
      {card('D', 2, <span style={{ fontSize: 54, fontWeight: 900 }}>59 works too, but 58 is first</span>)}
      {card('A', 3, <Tex tex="\dfrac{6}{29+3}=\dfrac{6}{32}\;\text{vs}\;\dfrac{6}{60}" size={60} />)}
      {card(
        'E',
        4,
        <>
          <Tex tex="30n+30>29n+\textcolor{#f59f0a}{87}" size={56} />
          <Tex tex="29\times3=87" size={56} />
        </>,
      )}
      <Chip x={1120} y={600} start={s(4, 0.6)} color={AMB} size={44}>
        passes, but not first
      </Chip>
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const m: Mark[] = [
    { i: 0, at: cue(scene, 0, 'one plus four over one', 4), end: s(0, 0.8) },
    { i: 1, at: cue(scene, 0, 'then one plus', 4), end: s(1, 0) },
    { i: 3, at: s(1, 0.2), end: s(2, 0) },
    { i: 4, at: cue(scene, 2, 'at least', 4), mode: 'sweep' },
  ];
  return (
    <>
      <ProductCard y={200} kind="var" size={58} marks={m} />
      <FB x={960} y={430} w={1400} center start={s(0, 0.2)}>
        <span style={{ fontSize: 60, fontWeight: 800 }}>
          smallest <Tex tex="n=\,?" size={64} />
        </span>
      </FB>
      <Chip x={620} y={580} start={cue(scene, 2, 'at least', 4)} color={AMB} size={52}>
        ≥ means “at least”
      </Chip>
    </>
  );
};

const Try2: SceneComponent = ({ scene }) => (
  <>
    <ProductCard y={140} kind="var" size={54} />
    <Countdown scene={scene} seconds={5} x={960} y={635} tick={TICK} />
  </>
);

const VariantSol: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const l2 = s(2, 0);
  const l3 = s(3, 0);
  const gStrikes: Strike[] = [
    { a: [0, 't'], b: [1, 'b'], at: s(2, 0.25) },
    { a: [1, 't'], b: [2, 'b'], at: s(2, 0.38) },
    { a: [4, 't'], b: [5, 'b'], at: s(2, 0.5) },
    { a: [2, 't'], b: [4, 'b'], at: s(2, 0.5) }, // cancel with terms hidden in the dots
  ];
  const pStrikes: Strike[] = [
    { a: [0, 'b'], b: [1, 't'], at: s(2, 0.65) },
    { a: [1, 'b'], b: [2, 't'], at: s(2, 0.77) },
    { a: [4, 'b'], b: [5, 't'], at: s(2, 0.88) },
    { a: [2, 'b'], b: [4, 't'], at: s(2, 0.88) },
  ];
  const f = useCurrentFrame();
  const pulseAt = s(5, 0.05);
  const lineEnd = scene.lines[5].from + scene.lines[5].frames;
  return (
    <>
      <T x={160} y={140} tex="\dfrac{6+4}{6}=\dfrac{10}{6}=\dfrac{2\times5}{1\times6}" size={62} start={s(0, 0.1)} end={l2} />
      <T x={160} y={325} tex="\dfrac{14+4}{14}=\dfrac{18}{14}=\dfrac{3\times6}{2\times7}" size={62} start={s(0, 0.55)} end={l2} />
      <FB x={160} y={510} start={s(1, 0.15)} end={l2}>
        <Tex tex={`\\textcolor{${GRN}}{\\dfrac{k+1}{k}}\\times\\textcolor{${VIO}}{\\dfrac{k+4}{k+5}}`} size={66} />
      </FB>
      <T x={900} y={530} tex="(k+1)(k+4)=k^2+5k+4" size={50} color={C.muted} start={s(1, 0.6)} end={l2} />
      <Chain x={150} y={150} items={GREEN_ITEMS} color={GRN} start={l2 + 6} end={l3} strikes={gStrikes} rings={[{ i: 5, p: 't', at: s(2, 0.58) }]} from={30} />
      <FB x={1130} y={190} start={s(2, 0.58)} end={l3}>
        <Tex tex="=\,n+1" size={74} />
      </FB>
      <Chain x={150} y={430} items={PURPLE_VAR} color={VIO} start={l2 + 14} end={l3} strikes={pStrikes} rings={[{ i: 0, p: 't', at: s(2, 0.92) }, { i: 5, p: 'b', at: s(2, 0.92) }]} from={30} />
      <FB x={1130} y={470} start={s(2, 0.9)} end={l3}>
        <Tex tex="=\,\dfrac{5}{n+5}" size={74} />
      </FB>
      <T x={160} y={140} tex="\dfrac{5(n+1)}{n+5}\ge\dfrac92" size={66} start={s(3, 0.1)} />
      <T x={160} y={335} tex="10(n+1)\ge9(n+5)" size={68} start={s(3, 0.5)} />
      <T x={160} y={430} tex="10n+10\ge9n+45" size={68} start={s(3, 0.8)} />
      <FB x={160} y={525} start={s(4, 0.2)}>
        <div style={{ transform: `scale(${pulse(f, pulseAt)})`, transformOrigin: 'left center' }}>
          <Tex tex="n\ge35" size={88} color={f >= pulseAt ? VIO : undefined} />
        </div>
      </FB>
      <T x={160} y={665} tex="\dfrac{5\times36}{40}=\dfrac{180}{40}=\dfrac92" size={50} start={s(5, 0.4)} />
      <Badge x={1250} y={520} start={cue(scene, 5, 'thirty-five', 6)} text="35" />
      <Chime at={lineEnd} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const l1 = s(1, 0);
  return (
    <>
      <FB x={960} y={200} w={1600} center start={s(0, 0.2)} end={l1}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 40 }}>
          <Tex tex={`\\textcolor{${GRN}}{n+1}`} size={110} />
          <span style={{ fontSize: 90, fontWeight: 900 }}>×</span>
          <Tex tex={`\\textcolor{${VIO}}{\\dfrac{3}{n+3}}`} size={110} />
        </div>
      </FB>
      <FB x={960} y={540} w={1600} center start={s(0, 0.55)} end={l1}>
        <span style={{ fontSize: 56, fontWeight: 900, color: C.muted }}>two chains, almost everything cancels</span>
      </FB>
      <FB x={560} y={230} w={600} center start={l1 + 8}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 150, fontWeight: 900, color: AMB, lineHeight: 1 }}>&gt;</div>
          <div style={{ display: 'flex', justifyContent: 'center', margin: '20px 0 8px' }}>
            <svg width={60} height={60}><circle cx={30} cy={30} r={20} fill="#fff" stroke={INK} strokeWidth={8} /></svg>
          </div>
          <div style={{ fontSize: 46, fontWeight: 800 }}>border does not count</div>
        </div>
      </FB>
      <FB x={1360} y={230} w={600} center start={l1 + 22}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 150, fontWeight: 900, color: OK, lineHeight: 1 }}>≥</div>
          <div style={{ display: 'flex', justifyContent: 'center', margin: '20px 0 8px' }}>
            <svg width={60} height={60}><circle cx={30} cy={30} r={20} fill={INK} stroke={INK} strokeWidth={8} /></svg>
          </div>
          <div style={{ fontSize: 46, fontWeight: 800 }}>border counts</div>
        </div>
      </FB>
      <SignOff start={s(2, 0.1)} text="You have got this!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-tops': SolTops,
  'sol1-why': SolWhy,
  'sol1-chains': SolChains,
  'sol1-solve': SolSolve,
  'sol2-gap': SolGap,
  'sol2-finish': SolFinish,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// ---------- thumbnail: no 58, no choices ----------
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a">Does it</span>, <span key="b" style={{ color: RED }}>pass?</span>]}>
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
      <Tex tex="\left(1+\dfrac{2}{1\times4}\right)" size={60} />
      <Tex tex="\left(1+\dfrac{2}{2\times5}\right)" size={60} />
      <Tex tex="\cdots" size={60} />
      <Tex tex={`\\textcolor{${VIO}}{>\\dfrac{29}{10}}`} size={84} />
    </div>
  </ThumbFrame>
);
