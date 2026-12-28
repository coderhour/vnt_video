import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, pop, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-28-more-sevens-than-threes';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GRN = '#0cc281'; // the digit that should win (7; 5 in the variant)
const VIO = '#7b61ff'; // the digit that should lose (3; 1 in the variant)
const RED = C.red;
const OK = C.green;
const GREYB = '#cfd5e3';
const ZBG = '#e3e6ee'; // every other digit
const ZFG = '#7d8496';
const NAVY = '#39405a';
const MUTED = '#6b7385';
const INF = 1e9;

const L = (s: Scene) => (i: number, t = 0) => at(s, i, t);
const tc = (col: string, s: string | number) => String.raw`\textcolor{${col}}{${s}}`;

// ---------- spoken-word timing (words.json) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
/** Scene-relative frame of a spoken phrase in line i. `skip` picks a later word of the phrase; throws when absent. */
const wf = (s: Scene, i: number, phrase: string, skip = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1];
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- primitives ----------
const Fd: React.FC<{ x: number; y: number; s?: number; e?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, s = -99, e = INF, style, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, s, 10) * (1 - ease(f, e, 10));
  if (p < 0.003) return null;
  const rise = (1 - ease(f, s, 10)) * 16;
  return <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, calc(-50% + ${rise}px))`, opacity: p, whiteSpace: 'nowrap', ...style }}>{children}</div>;
};
const G: React.FC<{ s?: number; e?: number; to?: number; children: React.ReactNode }> = ({ s = -99, e = INF, to = 0, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, s, 10) * (1 - ease(f, e, 10) * (1 - to));
  if (p < 0.003) return null;
  return <AbsoluteFill style={{ opacity: p }}>{children}</AbsoluteFill>;
};
const T: React.FC<{ tex: string; size?: number; color?: string }> = ({ tex, size = 64, color }) => <Tex tex={tex} size={size} color={color} />;
const Txt: React.FC<{ size?: number; color?: string; weight?: number; children: React.ReactNode }> = ({ size = 52, color = C.ink, weight = 800, children }) => (
  <div style={{ fontSize: Math.max(48, size), fontWeight: weight, color, whiteSpace: 'nowrap' }}>{children}</div>
);
const Pill: React.FC<{ bg: string; size?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ bg, size = 50, style, children }) => (
  <div style={{ background: bg, color: '#fff', borderRadius: 999, padding: '8px 36px', fontSize: Math.max(48, size), fontWeight: 900, whiteSpace: 'nowrap', ...style }}>{children}</div>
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
const BoxAt: React.FC<{ x: number; y: number; w: number; h: number; border?: string; bg?: string; s?: number; e?: number; style?: React.CSSProperties; children?: React.ReactNode }> = ({ x, y, w, h, border, bg, s = -99, e = INF, style, children }) => (
  <Fd x={x} y={y} s={s} e={e}><Box w={w} h={h} border={border} bg={bg} style={style}>{children}</Box></Fd>
);
const Chime: React.FC<{ at: number }> = ({ at: s }) => (
  <Sequence from={s} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
/** Parts on one baseline, each fading in at its own frame (a result shows only when said). Strings are KaTeX. */
const Eq: React.FC<{ x: number; y: number; parts: [string, number][]; size?: number; end?: number }> = ({ x, y, parts, size = 80, end = INF }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translate(-50%, -50%)', whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', opacity: 1 - ease(f, end - 8, 8) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          <Tex tex={i ? `{}${t}{}` : t} size={size} />
        </span>
      ))}
    </div>
  );
};

// ---------- dial tiles ----------
type Pair = [string, string]; // [wins, loses]
const P7: Pair = ['7', '3'];
const P5: Pair = ['5', '1'];

const Tile: React.FC<{ cx: number; cy: number; size: number; d: string; p?: number; op?: number; sc?: number; glow?: boolean; ghost?: boolean; sx?: number; pair?: Pair }> = ({
  cx, cy, size, d, p = 1, op = 1, sc = 1, glow = false, ghost = false, sx = 1, pair = P7,
}) => {
  if (op < 0.003 || sc < 0.003) return null;
  const open = d === '?';
  const base = d === pair[0] ? { bg: GRN, fg: '#fff' } : d === pair[1] ? { bg: VIO, fg: '#fff' } : { bg: ZBG, fg: ZFG };
  let bg = '#fff';
  let fg = C.muted;
  let border = `4px solid ${GREYB}`;
  if (!open) {
    bg = `color-mix(in srgb, ${base.bg} ${Math.round(p * 100)}%, #ffffff)`;
    fg = p >= 0.5 ? base.fg : C.ink;
    border = `4px solid ${p >= 0.5 ? base.bg : GREYB}`;
  }
  if (ghost) {
    bg = 'transparent';
    fg = 'transparent';
    border = `5px dashed ${GRN}`;
  }
  return (
    <div
      style={{
        position: 'absolute', left: cx - size / 2, top: cy - size / 2, width: size, height: size, boxSizing: 'border-box', borderRadius: size * 0.22,
        background: bg, border, color: fg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.58, fontWeight: 900,
        opacity: op, transform: `scale(${sc * sx}, ${sc})`,
        boxShadow: glow && !open && base.bg !== ZBG ? `0 0 ${size * 0.35}px ${base.bg}` : '0 3px 10px rgba(30,40,80,0.10)', whiteSpace: 'nowrap',
      }}
    >
      {d}
    </div>
  );
};
/** A row of dial tiles centred on cx; tiles pop in one after another from frame `s`. */
const Code: React.FC<{ digits: string; cx: number; cy: number; size: number; pitch?: number; p?: number; s?: number; stag?: number; glow?: boolean; ghostIdx?: number[]; pair?: Pair }> = ({
  digits, cx, cy, size, pitch = size * 1.25, p = 1, s, stag = 4, glow = false, ghostIdx = [], pair = P7,
}) => {
  const f = useCurrentFrame();
  const n = digits.length;
  return (
    <>
      {digits.split('').map((d, i) => {
        const sc = s === undefined ? 1 : Math.min(1.08, pop(f, s + i * stag));
        return <Tile key={i} cx={cx + (i - (n - 1) / 2) * pitch} cy={cy} size={size} d={d} p={p} op={s === undefined ? 1 : Math.min(1, sc * 1.4)} sc={sc} glow={glow} ghost={ghostIdx.includes(i)} pair={pair} />;
      })}
    </>
  );
};
const Lock: React.FC<{ cx: number; cy: number; n: number; size: number; pitch: number }> = ({ cx, cy, n, size, pitch }) => {
  const pad = size * 0.3;
  const bw = n * pitch - (pitch - size) + pad * 2;
  const bh = size + pad * 2;
  const W = bw * 0.5;
  const H = size * 0.8;
  const sw = size * 0.16;
  const ry = H * 0.62;
  return (
    <div>
      <svg width={W} height={H + 4} style={{ position: 'absolute', left: cx - W / 2, top: cy - bh / 2 - H + 4 }} viewBox={`0 0 ${W} ${H + 4}`}>
        <path d={`M ${sw / 2} ${H + 4} L ${sw / 2} ${ry} A ${W / 2 - sw / 2} ${ry - sw / 2} 0 0 1 ${W - sw / 2} ${ry} L ${W - sw / 2} ${H + 4}`} stroke="#9aa3b8" strokeWidth={sw} fill="none" strokeLinecap="round" />
      </svg>
      <div style={{ position: 'absolute', left: cx - bw / 2, top: cy - bh / 2, width: bw, height: bh, borderRadius: size * 0.34, background: NAVY, boxShadow: '0 10px 30px rgba(30,40,80,0.25)' }} />
    </div>
  );
};
/** A diagonal red cross-out over a box of w x h centred on (cx, cy). */
const Strike: React.FC<{ cx: number; cy: number; w: number; h?: number; s: number }> = ({ cx, cy, w, h = 0, s }) => {
  const f = useCurrentFrame();
  const p = ease(f, s, 12);
  if (p < 0.003) return null;
  return (
    <svg width={w + 20} height={h + 20} style={{ position: 'absolute', left: cx - w / 2 - 10, top: cy - h / 2 - 10, overflow: 'visible' }}>
      <line x1={10} y1={10 + h} x2={10 + w * p} y2={10 + h - h * p} stroke={RED} strokeWidth={9} strokeLinecap="round" />
    </svg>
  );
};
/** "8 choices" under an open dial. */
const Chs: React.FC<{ x: number; y: number; n: number; s: number }> = ({ x, y, n, s }) => (
  <Fd x={x} y={y} s={s}>
    <div style={{ textAlign: 'center', lineHeight: 1.05, fontWeight: 900, color: MUTED }}>
      <div style={{ fontSize: 72, color: C.ink }}>{n}</div>
      <div style={{ fontSize: 48 }}>choices</div>
    </div>
  </Fd>
);
/** A strip of digits to pick from; some get struck (digit, frame), one circled. */
const Strip: React.FC<{ cx: number; y: number; digits: string; per: number; size?: number; pitch?: number; rowGap?: number; strikes?: [string, number][]; circle?: [string, number]; pair?: Pair; s?: number }> = ({
  cx, y, digits, per, size = 84, pitch = 100, rowGap = 100, strikes = [], circle, pair = P7, s = -99,
}) => {
  const f = useCurrentFrame();
  const pos = (d: string) => {
    const k = digits.indexOf(d);
    return { x: cx + ((k % per) - (per - 1) / 2) * pitch, y: y + Math.floor(k / per) * rowGap };
  };
  return (
    <G s={s}>
      {digits.split('').map((d, k) => <Tile key={d} cx={pos(d).x} cy={pos(d).y} size={size} d={d} pair={pair} p={0} op={1} sc={1} />)}
      {strikes.map(([d, t]) => <Strike key={d} cx={pos(d).x} cy={pos(d).y} w={size} h={size} s={t} />)}
      {circle && (
        <div style={{ position: 'absolute', left: pos(circle[0]).x - size / 2 - 14, top: pos(circle[0]).y - size / 2 - 14, width: size + 28, height: size + 28, boxSizing: 'border-box', borderRadius: size * 0.36, border: `7px solid ${VIO}`, opacity: ease(f, circle[1], 10) }} />
      )}
    </G>
  );
};

// ---------- the 5 answer choices ----------
const CH = [200, 216, 220, 280, 440];
const ChoiceRow: React.FC<{ y: number; s?: number; hl?: (i: number, f: number) => number; green?: number; size?: number }> = ({ y, s = -99, hl, green = INF, size = 54 }) => {
  const f = useCurrentFrame();
  const p = ease(f, s, 12);
  if (p < 0.003) return null;
  const gp = ease(f, green, 10);
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, top: y, transform: 'translateY(-50%)', display: 'flex', justifyContent: 'center', gap: 24, opacity: p }}>
      {CH.map((v, i) => {
        const h = hl ? hl(i, f) : 0;
        const g = i === 2 ? gp : 0;
        const border = g > 0.5 ? OK : h > 0.5 ? VIO : GREYB;
        const bg = g > 0.5 ? OK : h > 0.5 ? C.violetSoft : '#fff';
        return (
          <div key={i} style={{ transform: `scale(${1 + 0.07 * Math.max(h, g)})`, background: bg, border: `6px solid ${border}`, color: g > 0.5 ? '#fff' : C.ink, borderRadius: 22, padding: '8px 26px', fontSize: Math.max(48, size), fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', whiteSpace: 'nowrap' }}>
            <span style={{ color: g > 0.5 ? '#fff' : C.muted, fontSize: Math.max(48, size * 0.7), marginRight: 14 }}>{'ABCDE'[i]}</span>
            {v}
          </div>
        );
      })}
    </div>
  );
};

// ---------- the question cards ----------
const QCard: React.FC<{ y: number; s?: number; w?: number; x?: number; size?: number; m1?: number; compact?: boolean }> = ({ y, s = -99, w = 1290, x = 90, size = 48, m1 = INF, compact = false }) => {
  const f = useCurrentFrame();
  const p = ease(f, s, 12);
  if (p < 0.003) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', opacity: p, transform: `translateY(${(1 - p) * 20}px)`, background: C.card, borderRadius: 28, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', padding: compact ? '18px 34px' : '26px 40px', fontSize: size, fontWeight: 600, lineHeight: 1.45 }}>
      How many integers from <Tex tex={'1'} size={size + 4} /> to <Tex tex={'999'} size={size + 4} /> have{' '}
      <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${ease(f, m1, 18) * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, fontWeight: 800 }}>
        more digits equal to <span style={{ color: GRN }}>7</span> than digits equal to <span style={{ color: VIO }}>3</span>
      </span>?
    </div>
  );
};
const VCard: React.FC<{ y: number; s?: number }> = ({ y, s = -99 }) => {
  const f = useCurrentFrame();
  const p = ease(f, s, 12);
  if (p < 0.003) return null;
  return (
    <div style={{ position: 'absolute', left: 160, top: y, width: 1600, boxSizing: 'border-box', opacity: p, background: C.card, borderRadius: 28, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', padding: '22px 40px', textAlign: 'center', fontSize: 56, fontWeight: 600, lineHeight: 1.45 }}>
      How many three-digit numbers with digits <Tex tex={'1'} size={60} /> to <Tex tex={'5'} size={60} /> have <span style={{ fontWeight: 800 }}>more <span style={{ color: GRN }}>5s</span> than <span style={{ color: VIO }}>1s</span></span>?
    </div>
  );
};
const PauseCountdown: React.FC<{ scene: Scene; y: number }> = ({ scene, y }) => (
  <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.66)', transformOrigin: `960px ${y}px` }}>
    <Countdown scene={scene} seconds={5} x={960} y={y} tick={TICK} />
  </div>
);

// =====================================================================================
// intro
// =====================================================================================
const Intro: SceneComponent = ({ scene }) => {
  const l = L(scene);
  const f = useCurrentFrame();
  const size = 200;
  const pitch = 240;
  const cy = 520;
  const col = ease(f, l(1, 0.12), 20);
  const target = '737';
  return (
    <AbsoluteFill>
      <Lock cx={960} cy={cy} n={3} size={size} pitch={pitch} />
      {target.split('').map((t, i) => {
        const settle = 40 + i * 20;
        const spin = f < settle;
        const d = spin ? String((Math.floor(f / 4) + i * 3 + (i % 3)) % 10) : t;
        const bump = spin ? 1 : 1 + 0.12 * Math.max(0, 1 - (f - settle) / 8);
        return <Tile key={i} cx={960 + (i - 1) * pitch} cy={cy} size={size} d={d} p={spin ? 0 : col} sc={bump} glow={!spin && col > 0.5} />;
      })}
      <Fd x={960} y={125} s={l(1, 0)}><Txt size={100} weight={900}>How many <span style={{ color: VIO }}>codes</span>?</Txt></Fd>
      <Fd x={960} y={790} s={wf(scene, 1, 'more sevens')}>
        <div style={{ fontSize: 100, fontWeight: 900, whiteSpace: 'nowrap' }}>
          more <span style={{ color: GRN }}>7s</span> than <span style={{ color: VIO }}>3s</span> <span style={{ color: C.muted }}>?</span>
        </div>
      </Fd>
    </AbsoluteFill>
  );
};

// =====================================================================================
// question
// =====================================================================================
const Question: SceneComponent = ({ scene }) => {
  const l = L(scene);
  const [size, pitch, cx, cy] = [56, 62, 1650, 270];
  const win = (i: number, f2: number) => {
    const w: [number, number][] = [[l(3, 0.05), l(3, 0.36)], [l(3, 0.38), l(3, 0.68)], [l(3, 0.7), l(3, 1)], [l(4, 0.05), l(4, 0.45)], [l(4, 0.5), l(4, 1)]];
    return f2 >= w[i][0] && f2 < w[i][1] ? 1 : 0;
  };
  return (
    <AbsoluteFill>
      <Lock cx={cx} cy={cy} n={3} size={size} pitch={pitch} />
      {'737'.split('').map((t, i) => <Tile key={i} cx={cx + (i - 1) * pitch} cy={cy} size={size} d={t} glow />)}
      <QCard y={130} s={-10} m1={wf(scene, 2, 'more digits')} />
      <ChoiceRow y={620} s={-10} hl={win} />
    </AbsoluteFill>
  );
};

// =====================================================================================
// asked
// =====================================================================================
const Asked: SceneComponent = ({ scene }) => {
  const l = L(scene);
  const f = useCurrentFrame();
  const lockOn = ease(f, l(3, 0.1), 16);
  return (
    <AbsoluteFill>
      <QCard y={125} x={120} w={1680} size={48} compact />
      <ChoiceRow y={792} size={50} />
      {/* L0 */}
      <G s={l(0, 0.05)} e={l(1, 0)}>
        <Code digits="737" cx={960} cy={440} size={150} pitch={200} s={l(0, 0.1)} stag={8} glow />
      </G>
      <Fd x={960} y={630} s={wf(scene, 0, 'two sevens')} e={l(1, 0)}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 22 }}><Ck size={64} /><Txt size={56}><span style={{ color: GRN }}>two 7s</span>, <span style={{ color: VIO }}>one 3</span></Txt></div>
      </Fd>
      {/* L1 */}
      <G s={l(1, 0.05)} e={l(2, 0)}>
        <Code digits="370" cx={960} cy={440} size={150} pitch={200} s={l(1, 0.1)} stag={8} glow />
      </G>
      <Fd x={960} y={630} s={wf(scene, 1, 'one of each')} e={l(2, 0)}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 22 }}><Xm size={64} /><Txt size={56} color="#6b7385">one 7, one 3: a tie</Txt></div>
      </Fd>
      {/* L2: zeros slide in on the left */}
      <G s={l(2, 0)} e={l(3, 0)}>
        <Fd x={470} y={402} s={l(2, 0.05)}><Txt size={72} weight={900}>7</Txt></Fd>
        <Fd x={470} y={537} s={l(2, 0.05)}><Txt size={72} weight={900}>37</Txt></Fd>
        <Fd x={640} y={402} s={l(2, 0.05)}><Txt size={72} weight={900} color={MUTED}>→</Txt></Fd>
        <Fd x={640} y={537} s={l(2, 0.05)}><Txt size={72} weight={900} color={MUTED}>→</Txt></Fd>
        {range(3).map((i) => {
          const zero = i < 2;
          const p = zero ? ease(f, wf(scene, 2, 'zeros') + i * 14, 16) : 1;
          return <Tile key={i} cx={880 + i * 160 - (1 - p) * 100} cy={402} size={120} d={zero ? '0' : '7'} op={zero ? p : 1} />;
        })}
        {range(3).map((i) => {
          const zero = i < 1;
          const p = zero ? ease(f, wf(scene, 2, 'zeros') + 20, 16) : 1;
          return <Tile key={i} cx={880 + i * 160 - (1 - p) * 100} cy={537} size={120} d={['0', '3', '7'][i]} op={zero ? p : 1} />;
        })}
      </G>
      <Fd x={960} y={671} s={wf(scene, 2, "aren't")} e={l(3, 0)}><Pill bg="#8a91a0" size={56}>0s aren't 3s or 7s</Pill></Fd>
      {/* L3: the lock */}
      <G s={l(3, 0.05)}>
        <div style={{ opacity: lockOn }}><Lock cx={960} cy={500} n={3} size={100} pitch={134} /></div>
        <Code digits="037" cx={960} cy={500} size={100} pitch={134} />
      </G>
      <Fd x={960} y={670} s={wf(scene, 3, 'our goal')}><Pill bg={GRN} size={56}>count codes with more 7s than 3s</Pill></Fd>
    </AbsoluteFill>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <AbsoluteFill>
    <QCard y={125} x={120} w={1680} size={48} compact />
    <ChoiceRow y={380} size={50} />
    <Lock cx={1480} cy={670} n={3} size={100} pitch={124} />
    <Code digits="737" cx={1480} cy={670} size={100} pitch={124} glow />
    <PauseCountdown scene={scene} y={640} />
  </AbsoluteFill>
);

// =====================================================================================
// Solution 1: case table
// =====================================================================================
type Cell = [string, number];
type TRow = { lab?: Cell; spots?: Cell; rest?: Cell; codes?: Cell; codesCol?: string };
const COLX = { lab: 930, spots: 1110, rest: 1340, codes: 1670 };
const TY = (i: number) => 300 + i * 100;
const CaseTable: React.FC<{ rows: TRow[]; hs: number }> = ({ rows, hs }) => (
  <>
    <Fd x={1350} y={180} s={hs}>
      <div style={{ display: 'flex', fontSize: 48, fontWeight: 800, color: C.muted }}>
        {(['7s', 'places', 'others', 'codes'] as const).map((h, i) => (
          <div key={h} style={{ position: 'absolute', left: [COLX.lab, COLX.spots, COLX.rest, COLX.codes][i] - 1350, transform: 'translateX(-50%)' }}>{h}</div>
        ))}
      </div>
    </Fd>
    {rows.map((r, i) => {
      const first = Math.min(...[r.lab, r.spots, r.rest, r.codes].filter((c): c is Cell => !!c).map((c) => c[1]));
      return (
        <div key={i}>
          {isFinite(first) && <BoxAt x={1350} y={TY(i)} w={980} h={90} border={GREYB} bg="#fff" s={first - 2} style={{ borderWidth: 4 }} />}
          {r.lab && <Fd x={COLX.lab} y={TY(i)} s={r.lab[1]}><Txt size={60} weight={900} color={GRN}>{r.lab[0]}</Txt></Fd>}
          {r.spots && <Fd x={COLX.spots} y={TY(i)} s={r.spots[1]}><Txt size={60} weight={900}>{r.spots[0]}</Txt></Fd>}
          {r.rest && <Fd x={COLX.rest} y={TY(i)} s={r.rest[1]}><Txt size={60} weight={900}>{r.rest[0]}</Txt></Fd>}
          {r.codes && <Fd x={COLX.codes} y={TY(i)} s={r.codes[1]}><Txt size={64} weight={900} color={r.codesCol ?? GRN}>{r.codes[0]}</Txt></Fd>}
        </div>
      );
    })}
  </>
);
const LX = 450;
const DX = [260, 450, 640]; // the three dials of a table scene

const Sol1One: SceneComponent = ({ scene }) => {
  const l = L(scene);
  const f = useCurrentFrame();
  const tA = wf(scene, 2, 'three spots');
  const stepK = Math.min(2, Math.max(0, Math.floor((f - tA) / 16)));
  const rows: TRow[] = [
    { lab: ['0', wf(scene, 1, 'no sevens')], codes: ['0', wf(scene, 1, 'none')], codesCol: '#8a91a0' },
    { lab: ['1', l(2, 0.05)], spots: ['3', wf(scene, 2, 'three spots', 1)], rest: ['8 × 8', wf(scene, 3, 'eight choices')], codes: ['192', wf(scene, 4, 'ninety two')] },
  ];
  return (
    <AbsoluteFill>
      <CaseTable rows={rows} hs={l(0, 0.45)} />
      <Fd x={LX} y={420} s={l(0, 0.2)} e={l(1, 0)}>
        <div style={{ textAlign: 'center', lineHeight: 1.3 }}><Txt size={58}>sort the codes by</Txt><Txt size={58}>how many <span style={{ color: GRN }}>7s</span> they have</Txt></div>
      </Fd>
      {/* L1: no 7s */}
      <G s={l(1, 0)} e={l(2, 0)}>
        {DX.map((x, i) => <Tile key={i} cx={x} cy={330} size={120} d={['4', '0', '9'][i]} />)}
        <Fd x={LX} y={520} s={wf(scene, 1, 'no sevens')}><Txt size={56} color={MUTED}>no 7s at all</Txt></Fd>
      </G>
      {/* L2: one 7 steps through the dials; a 3 beside it makes a tie */}
      <G s={l(2, 0)} e={l(3, 0)}>
        {DX.map((x, i) => <Tile key={i} cx={x} cy={330} size={120} d={i === stepK ? '7' : '?'} ghost={i < stepK} glow={i === stepK} />)}
        <Fd x={LX} y={500} s={tA}><Txt size={96} weight={900} color={GRN}>×{stepK + 1}</Txt></Fd>
        <Tile cx={LX - 100} cy={680} size={96} d="3" op={ease(f, wf(scene, 2, 'a three', 1), 10)} />
        <Strike cx={LX - 100} cy={680} w={96} h={96} s={wf(scene, 2, 'tie')} />
        <Fd x={LX + 90} y={680} s={wf(scene, 2, 'tie')}><Txt size={60} color={RED}>tie</Txt></Fd>
      </G>
      {/* L3, L4: eight choices */}
      <G s={l(3, 0)}>
        {DX.map((x, i) => <Tile key={i} cx={x} cy={330} size={120} d={i === 0 ? '7' : '?'} glow={i === 0} />)}
        <Chs x={DX[1]} y={470} n={8} s={wf(scene, 3, 'eight')} />
        <Chs x={DX[2]} y={470} n={8} s={wf(scene, 3, 'eight')} />
      </G>
      <G s={l(3, 0.03)} e={l(4, 0)}>
        <Strip cx={LX} y={640} digits="0123456789" per={5} strikes={[['3', wf(scene, 3, 'three')], ['7', wf(scene, 3, 'seven')]]} />
      </G>
      <Eq x={LX} y={680} parts={[['3 \\times 8 \\times 8', wf(scene, 4, 'three')], ['= 192', wf(scene, 4, 'ninety two')]]} size={76} />
    </AbsoluteFill>
  );
};

const Sol1More: SceneComponent = ({ scene }) => {
  const l = L(scene);
  const f = useCurrentFrame();
  const tW = wf(scene, 0, 'pick');
  const stepK = Math.min(2, Math.max(0, Math.floor((f - tW) / 22)));
  const reveal = wf(scene, 5, 'two hundred twenty', 2);
  const rows: TRow[] = [
    { lab: ['0', -99], codes: ['0', -99], codesCol: '#8a91a0' },
    { lab: ['1', -99], spots: ['3', -99], rest: ['8 × 8', -99], codes: ['192', -99] },
    { lab: ['2', l(0, 0.1)], spots: ['3', wf(scene, 0, 'three ways')], rest: ['9', wf(scene, 2, 'nine')], codes: ['27', wf(scene, 2, 'twenty seven', 1)] },
    { lab: ['3', l(3, 0.05)], spots: ['1', wf(scene, 3, 'just one')], rest: ['–', wf(scene, 3, 'just one')], codes: ['1', wf(scene, 3, 'one code')] },
  ];
  return (
    <AbsoluteFill>
      <CaseTable rows={rows} hs={-99} />
      {/* L0 */}
      <G s={l(0, 0)} e={l(1, 0)}>
        {DX.map((x, i) => <Tile key={i} cx={x} cy={330} size={120} d={i === stepK ? '?' : '7'} glow={i !== stepK} />)}
        <Fd x={LX} y={520} s={wf(scene, 0, 'three ways')}><Txt size={80} weight={900}>3 ways</Txt></Fd>
      </G>
      {/* L1 */}
      <G s={l(1, 0)} e={l(2, 0)}>
        <Code digits="737" cx={LX} cy={330} size={120} pitch={190} glow />
        <Strip cx={LX} y={510} digits="0123456789" per={5} strikes={[['7', wf(scene, 1, 'but seven', 1)]]} circle={['3', wf(scene, 1, 'a three')]} />
        <Fd x={LX} y={760} s={wf(scene, 1, 'beat')}><T tex={`${tc(GRN, 2)} > ${tc(VIO, 1)}`} size={88} /></Fd>
      </G>
      {/* L2, L3 */}
      <G s={l(2, 0)} e={l(3, 0)}>
        <Tile cx={DX[0]} cy={330} size={120} d="7" glow />
        <Tile cx={DX[1]} cy={330} size={120} d="7" glow />
        <Tile cx={DX[2]} cy={330} size={120} d="?" />
        <Chs x={DX[2]} y={470} n={9} s={wf(scene, 2, 'nine')} />
        <Eq x={LX} y={680} parts={[['3 \\times 9', wf(scene, 2, 'three times')], ['= 27', wf(scene, 2, 'twenty seven')]]} size={80} />
      </G>
      <G s={l(3, 0)} e={l(4, 0)}>
        <Code digits="777" cx={LX} cy={330} size={120} pitch={190} s={l(3, 0.2)} stag={6} glow />
      </G>
      {/* L4 */}
      <Fd x={LX} y={420} s={wf(scene, 4, 'add')} e={l(5, 0)}><T tex={'192 + 27 + 1 = \\,?'} size={66} /></Fd>
      {/* L5 */}
      <Fd x={LX} y={420} s={reveal}><T tex={`192 + 27 + 1 = ${tc(OK, 220)}`} size={66} /></Fd>
      <ChoiceRow y={780} s={reveal} green={wf(scene, 5, 'choice c', 1)} size={52} />
      <Chime at={lineEnd(scene, 5)} />
    </AbsoluteFill>
  );
};

// =====================================================================================
// Solution 2: mirror
// =====================================================================================
const SW: Record<string, string> = { '7': '3', '3': '7' };
const Flip: React.FC<{ d: string; cx: number; cy: number; size: number; t0: number }> = ({ d, cx, cy, size, t0 }) => {
  const f = useCurrentFrame();
  const u = ease(f, t0, 14);
  return <Tile cx={cx} cy={cy} size={size} d={u < 0.5 ? d : (SW[d] ?? d)} sx={Math.max(0.04, Math.abs(1 - 2 * u))} glow={d !== '0'} />;
};
const Bin: React.FC<{ x: number; y: number; w: number; h: number; col: string; title: string; s: number }> = ({ x, y, w, h, col, title, s }) => (
  <Fd x={x} y={y} s={s}>
    <Box w={w} h={h} border={col} style={{ flexDirection: 'column', justifyContent: 'flex-start', paddingTop: 16 }}>
      <Txt size={58} weight={900} color={col}>{title}</Txt>
    </Box>
  </Fd>
);
const Sol2Mirror: SceneComponent = ({ scene }) => {
  const l = L(scene);
  const topY = 270;
  const botY = 560;
  const sz = 110;
  const pt = 130;
  const tPair = wf(scene, 2, 'pair');
  const binY = 440;
  const tie = wf(scene, 3, 'tie');
  return (
    <AbsoluteFill>
      {/* L0-L2: the swap */}
      <G s={-99} e={tPair}>
        <Code digits="737" cx={960} cy={topY} size={sz} pitch={pt} s={l(0, 0.1)} stag={5} glow />
        <Fd x={1560} y={topY} s={l(0, 0.1)}><Txt size={52} weight={900}>more <span style={{ color: GRN }}>7s</span></Txt></Fd>
        <Fd x={960} y={415} s={wf(scene, 0, 'turn')}>
          <Pill bg="#5a6178" size={56}>swap <span style={{ color: '#c9bdff' }}>3</span> ⇄ <span style={{ color: '#8ff0cc' }}>7</span></Pill>
        </Fd>
        <G s={l(0, 0.8)}>
          {'737'.split('').map((d, i) => <Flip key={i} d={d} cx={960 + (i - 1) * pt} cy={botY} size={sz} t0={wf(scene, 1, 'becomes') + i * 5} />)}
        </G>
        <Fd x={1560} y={botY} s={wf(scene, 1, 'into more threes', 2)}><Txt size={52} weight={900}>more <span style={{ color: VIO }}>3s</span></Txt></Fd>
        <G s={wf(scene, 2, 'swap')}>
          <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
            <defs><marker id="ah" markerWidth="8" markerHeight="8" refX="5" refY="4" orient="auto"><path d="M0 0 L8 4 L0 8 Z" fill={GRN} /></marker></defs>
            <path d={`M 700 ${botY - 70} C 560 ${botY - 130}, 560 ${topY + 130}, 700 ${topY + 70}`} stroke={GRN} strokeWidth={10} fill="none" strokeLinecap="round" markerEnd="url(#ah)" />
          </svg>
          <Fd x={380} y={415} s={wf(scene, 2, 'swap')}><Txt size={52} color={GRN}>swap again</Txt></Fd>
        </G>
      </G>
      {/* L2-L5: bins */}
      <G s={tPair} e={l(5, 0)}>
        <Bin x={400} y={binY} w={480} h={400} col={GRN} title="more 7s" s={tPair} />
        <Bin x={960} y={binY} w={480} h={400} col={VIO} title="more 3s" s={tPair} />
        {[['737', '373'], ['700', '300']].map(([a, b], i) => {
          const y = binY - 20 + i * 120;
          const s0 = tPair + 14 + i * 16;
          return (
            <G key={i} s={s0}>
              <Code digits={a} cx={400} cy={y + 20} size={84} pitch={94} />
              <Code digits={b} cx={960} cy={y + 20} size={84} pitch={94} />
              <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
                <defs><marker id="ah2" viewBox="0 0 8 8" markerWidth="4" markerHeight="4" refX="4" refY="4" orient="auto-start-reverse"><path d="M0 0 L8 4 L0 8 Z" fill="#8a91a0" /></marker></defs>
                <path d={`M 660 ${y + 20} L 700 ${y + 20}`} stroke="#8a91a0" strokeWidth={6} strokeLinecap="round" markerStart="url(#ah2)" markerEnd="url(#ah2)" />
              </svg>
            </G>
          );
        })}
        <Fd x={680} y={180} s={wf(scene, 2, 'equally many')} e={l(4, 0)}><Pill bg="#5a6178" size={50}>same size</Pill></Fd>
        <Bin x={1560} y={binY} w={480} h={400} col="#8a91a0" title="ties" s={tie} />
        <G s={tie}>
          {'370'.split('').map((d, i) => <Flip key={i} d={d} cx={1560 + (i - 1) * 94} cy={binY - 20} size={84} t0={wf(scene, 3, 'stays') + i * 5} />)}
        </G>
        <Fd x={960} y={150} s={wf(scene, 4, 'one thousand')}><Txt size={64} weight={900}>000 to 999: 1000 codes</Txt></Fd>
        <Code digits="000" cx={1560} cy={binY + 110} size={84} pitch={94} s={wf(scene, 4, 'all zero')} />
      </G>
      {/* L5 */}
      <G s={l(5, 0.05)}>
        <BoxAt x={960} y={430} w={1400} h={220} border={GRN} s={l(5, 0.05)}>
          <T tex={`(1000 - ${tc(MUTED, '\\text{ties}')}) \\div 2`} size={88} />
        </BoxAt>
      </G>
    </AbsoluteFill>
  );
};

// =====================================================================================
// Solution 2: ties
// =====================================================================================
const TX = [760, 960, 1160];
const Sol2Ties: SceneComponent = ({ scene }) => {
  const l = L(scene);
  const f = useCurrentFrame();
  const tip = l(7, 0);
  const tA = wf(scene, 2, 'three spots');
  const tB = wf(scene, 2, 'then two');
  const kA = Math.min(2, Math.max(0, Math.floor((f - tA) / 16)));
  const inB = f >= tB;
  const kB = Math.min(1, Math.max(0, Math.floor((f - tB) / 18)));
  const three = inB ? 0 : kA;
  const seven = inB ? 1 + kB : -1;
  const dA = (i: number) => (i === three ? '3' : i === seven ? '7' : '?');
  const e5 = l(5, 0);
  return (
    <AbsoluteFill>
      <G e={tip}>
        {/* L0, L1 */}
        <G e={wf(scene, 2, 'other kind')}>
          <Fd x={960} y={170} s={l(0, 0.05)}><Txt size={56}>ties with no <span style={{ color: VIO }}>3s</span> and no <span style={{ color: GRN }}>7s</span></Txt></Fd>
          {TX.map((x) => <Tile key={x} cx={x} cy={330} size={150} d="?" />)}
          {TX.map((x) => <Chs key={x} x={x} y={500} n={8} s={wf(scene, 0, 'eight')} />)}
          <Eq x={960} y={700} parts={[['8 \\times 8 \\times 8', wf(scene, 1, 'eight')], ['= 512', wf(scene, 1, 'twelve')]]} size={100} />
        </G>
        {/* L2 */}
        <G s={wf(scene, 2, 'other kind')} e={l(3, 0)}>
          <Fd x={960} y={170} s={wf(scene, 2, 'other kind')}><Txt size={56}>one <span style={{ color: VIO }}>3</span> and one <span style={{ color: GRN }}>7</span></Txt></Fd>
          {TX.map((x, i) => <Tile key={x} cx={x} cy={330} size={150} d={dA(i)} ghost={!inB && i < kA} glow={i === three || i === seven} />)}
          <Fd x={960} y={540} s={tA}><Txt size={96} weight={900} color={inB ? GRN : VIO}>×{inB ? kB + 1 : kA + 1}</Txt></Fd>
        </G>
        {/* L3 */}
        <G s={l(3, 0)} e={l(4, 0)}>
          <Fd x={960} y={170} s={l(3, 0.02)}><Txt size={56}>one <span style={{ color: VIO }}>3</span> and one <span style={{ color: GRN }}>7</span></Txt></Fd>
          {TX.map((x, i) => <Tile key={x} cx={x} cy={330} size={150} d={['3', '7', '?'][i]} glow={i < 2} />)}
          <Chs x={TX[2]} y={500} n={8} s={wf(scene, 3, 'eight')} />
          <Eq x={960} y={700} parts={[['3 \\times 2 \\times 8', wf(scene, 3, 'three times')], ['= 48', wf(scene, 3, 'forty eight')]]} size={100} />
        </G>
        {/* L4 */}
        <G s={l(4, 0)} e={e5}>
          <Code digits="3377" cx={960} cy={290} size={110} pitch={140} s={l(4, 0.05)} stag={5} />
          <Strike cx={960} cy={290} w={540} h={110} s={wf(scene, 4, "won't")} />
          <Fd x={960} y={450} s={wf(scene, 4, "won't")}><Txt size={56} color={RED}>4 dials, but there are only 3</Txt></Fd>
          <Eq x={960} y={640} parts={[['512', wf(scene, 4, 'five hundred twelve')], ['+ 48', wf(scene, 4, 'plus')], ['= 560', wf(scene, 4, 'five hundred sixty', 2)]]} size={100} />
        </G>
        {/* L5-L7 */}
        <Eq x={960} y={290} parts={[['1000 - 560', wf(scene, 5, 'one thousand')], ['= 440', wf(scene, 5, 'four hundred forty', 2)]]} size={104} end={tip} />
        <Eq x={960} y={470} parts={[['440 \\div 2', wf(scene, 6, 'half')], [`= ${tc(OK, 220)}`, wf(scene, 6, 'two hundred twenty', 2)]]} size={116} end={tip} />
        <Fd x={960} y={640} s={wf(scene, 6, 'same')} e={tip}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}><Ck size={72} /><Txt size={62} weight={900} color={OK}>Same answer!</Txt></div>
        </Fd>
      </G>
      <Chime at={lineEnd(scene, 6)} />
      <BoxAt x={960} y={420} w={1560} h={300} border={VIO} s={tip}>
        <div style={{ textAlign: 'center', fontSize: 62, fontWeight: 800, lineHeight: 1.35, padding: '0 40px' }}>
          Pick it when <span style={{ color: VIO }}>a swap flips the question</span><br />and the <span style={{ color: GRN }}>ties are easy to count</span>.
        </div>
      </BoxAt>
    </AbsoluteFill>
  );
};

// =====================================================================================
// traps
// =====================================================================================
const TCard: React.FC<{ x: number; y: number; w: number; h: number; letter: string; val: string; s: number; children?: React.ReactNode }> = ({ x, y, w, h, letter, val, s, children }) => (
  <Fd x={x} y={y} s={s}>
    <div style={{ width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 26, boxShadow: '0 6px 24px rgba(239,67,67,0.15)', padding: '14px 24px', position: 'relative' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
        <div style={{ background: RED, color: '#fff', borderRadius: 14, padding: '2px 20px', fontSize: 52, fontWeight: 900 }}>{letter}</div>
        <div style={{ fontSize: 60, fontWeight: 900, color: RED }}>{val}</div>
        <div style={{ marginLeft: 'auto' }}><Xm size={58} /></div>
      </div>
      <div style={{ marginTop: 8 }}>{children}</div>
    </div>
  </Fd>
);
const Traps: SceneComponent = ({ scene }) => {
  const l = L(scene);
  const f = useCurrentFrame();
  const W = 880;
  const fade3 = 1 - 0.75 * ease(f, wf(scene, 1, 'half'), 12);
  const ex = [290, 730];
  return (
    <AbsoluteFill>
      {/* E */}
      <TCard x={510} y={272} w={W} h={290} letter="E" val="440" s={l(0, 0.05)}>
        <T tex={'1000 - 560 = 440'} size={56} />
        <div style={{ marginTop: 8, display: 'flex', alignItems: 'center', gap: 18 }}>
          <Pill bg={GRN} size={48} style={{ padding: '2px 22px' }}>more 7s</Pill>
          <Pill bg={VIO} size={48} style={{ padding: '2px 22px', opacity: fade3 }}>more 3s</Pill>
          <span style={{ opacity: ease(f, wf(scene, 1, 'cut'), 10) }}><T tex={'{}\\div 2'} size={56} color={RED} /></span>
        </div>
      </TCard>
      {/* D */}
      <TCard x={1410} y={272} w={W} h={290} letter="D" val="280" s={l(2, 0.05)}>
        <T tex={'560 \\div 2 = 280'} size={56} />
        <div style={{ marginTop: 10, fontSize: 52, fontWeight: 800, color: RED, textDecoration: 'line-through', textDecorationThickness: 5 }}>halved the ties</div>
      </TCard>
      {/* B */}
      <TCard x={510} y={633} w={W} h={404} letter="B" val="216" s={l(3, 0.05)}>
        <T tex={'220 - 4 = 216'} size={56} />
      </TCard>
      <G s={wf(scene, 4, 'three sevens')}>
        <Code digits="777" cx={ex[0]} cy={673} size={84} pitch={94} glow />
      </G>
      <G s={wf(scene, 4, 'two sevens')}>
        <Code digits="377" cx={ex[1]} cy={673} size={84} pitch={94} s={wf(scene, 4, 'two sevens')} stag={6} />
        <Code digits="737" cx={ex[0]} cy={768} size={84} pitch={94} s={wf(scene, 4, 'two sevens') + 14} stag={6} />
        <Code digits="773" cx={ex[1]} cy={768} size={84} pitch={94} s={wf(scene, 4, 'two sevens') + 28} stag={6} />
      </G>
      {/* A */}
      <TCard x={1410} y={633} w={W} h={404} letter="A" val="200" s={l(5, 0.05)}>
        <T tex={'220 - 20 = 200'} size={60} />
        <div style={{ marginTop: 10, fontSize: 48, fontWeight: 800, color: MUTED }}>a round number, 20 short</div>
      </TCard>
    </AbsoluteFill>
  );
};

// =====================================================================================
// variant
// =====================================================================================
const Variant: SceneComponent = ({ scene }) => {
  const l = L(scene);
  return (
    <AbsoluteFill>
      <VCard y={130} s={wf(scene, 1, 'how')} />
      <Fd x={960} y={425} s={l(0, 0.3)}>
        <div style={{ position: 'relative', width: 800, height: 120 }}>
          {range(5).map((i) => <Tile key={i} cx={400 + (i - 2) * 130} cy={60} size={100} d={String(i + 1)} pair={P5} p={1} />)}
        </div>
      </Fd>
      <G s={l(0, 0.4)}>
        <Lock cx={960} cy={720} n={3} size={140} pitch={180} />
        <Code digits="???" cx={960} cy={720} size={140} pitch={180} />
        <Code digits="255" cx={960} cy={720} size={140} pitch={180} s={wf(scene, 0, 'repeats')} stag={8} pair={P5} />
      </G>
      <Fd x={1540} y={720} s={wf(scene, 0, 'repeats')} e={wf(scene, 1, 'how')}><Pill bg="#8a91a0" size={52}>repeats are fine</Pill></Fd>
    </AbsoluteFill>
  );
};
const Try2: SceneComponent = ({ scene }) => (
  <AbsoluteFill>
    <VCard y={130} />
    <PauseCountdown scene={scene} y={620} />
  </AbsoluteFill>
);

// =====================================================================================
// variant-answer
// =====================================================================================
const VariantAnswer: SceneComponent = ({ scene }) => {
  const l = L(scene);
  const f = useCurrentFrame();
  const ans = wf(scene, 4, 'forty');
  return (
    <AbsoluteFill>
      <Eq x={960} y={190} parts={[['5 \\times 5 \\times 5', wf(scene, 0, 'times')], ['= 125', wf(scene, 0, 'twenty five')]]} size={84} />
      <G s={l(1, 0.02)}>
        <Strip cx={480} y={340} digits="12345" per={5} size={90} pitch={110} pair={P5} strikes={[['1', wf(scene, 1, 'no ones')], ['5', wf(scene, 1, 'no fives')]]} />
      </G>
      <Eq x={1330} y={340} parts={[['3 \\times 3 \\times 3', wf(scene, 1, 'three times')], ['= 27', wf(scene, 1, 'twenty seven')]]} size={72} />
      <G s={l(2, 0.02)}>
        <Code digits="15?" cx={480} cy={480} size={90} pitch={110} pair={P5} />
      </G>
      <Eq x={1330} y={480} parts={[['3', wf(scene, 2, 'three spots')], ['\\times 2', wf(scene, 2, 'two for')], ['\\times 3', wf(scene, 2, 'three choices')], ['= 18', wf(scene, 2, 'eighteen')]]} size={72} />
      <Eq x={700} y={620} parts={[['27 + 18', wf(scene, 3, 'forty five')], ['= 45', wf(scene, 3, 'forty five')]]} size={80} />
      <Eq x={700} y={750} parts={[['125 - 45', wf(scene, 3, 'one hundred')], ['= 80', wf(scene, 3, 'eighty')]]} size={80} />
      <Eq x={1350} y={680} parts={[['80 \\div 2 =', wf(scene, 4, 'half')]]} size={80} />
      {f >= ans && (
        <div style={{ position: 'absolute', left: 1700 - 80, top: 680 - 80, width: 160, height: 160, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 84, fontWeight: 900, transform: `scale(${pop(f, ans)})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>40</div>
      )}
      <Chime at={lineEnd(scene, 4)} />
    </AbsoluteFill>
  );
};

// =====================================================================================
// recap
// =====================================================================================
const Recap: SceneComponent = ({ scene }) => {
  const l = L(scene);
  return (
    <AbsoluteFill>
      <BoxAt x={420} y={270} w={520} h={190} border={GRN} s={l(0, 0.15)}><Txt size={64} weight={900} color={GRN}>more 7s</Txt></BoxAt>
      <BoxAt x={1500} y={270} w={520} h={190} border={VIO} s={l(0, 0.3)}><Txt size={64} weight={900} color={VIO}>more 3s</Txt></BoxAt>
      <Fd x={960} y={250} s={l(0, 0.4)}><Txt size={90} weight={900} color="#6b7385">⇄</Txt></Fd>
      <Fd x={960} y={385} s={wf(scene, 0, 'same size')}><Pill bg="#5a6178" size={50}>same size</Pill></Fd>
      {[['1', 'count the ties', GRN], ['2', 'take them out', RED], ['3', 'cut in half', VIO]].map(([n, t, c], i) => (
        <BoxAt key={n} x={330 + i * 630} y={650} w={560} h={190} border={c} s={l(1, 0.1 + i * 0.28)}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
            <div style={{ width: 70, height: 70, borderRadius: '50%', background: c, color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{n}</div>
            <Txt size={50} weight={900}>{t}</Txt>
          </div>
        </BoxAt>
      ))}
      <SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />
    </AbsoluteFill>
  );
};

// =====================================================================================
// thumbnail
// =====================================================================================
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a">Who&apos;s</span>, <span key="b" style={{ color: RED }}>Ahead?</span>]}>
    <div style={{ position: 'relative', width: 680, height: 620 }}>
      <Lock cx={340} cy={330} n={3} size={170} pitch={200} />
      {'737'.split('').map((t, i) => <Tile key={i} cx={340 + (i - 1) * 200} cy={330} size={170} d={t} glow />)}
    </div>
  </ThumbFrame>
);

const SCENES: Record<string, SceneComponent> = {
  intro: Intro, question: Question, asked: Asked, try1: Try1, 'sol1-one': Sol1One, 'sol1-more': Sol1More,
  'sol2-mirror': Sol2Mirror, 'sol2-ties': Sol2Ties, traps: Traps, variant: Variant, try2: Try2, 'variant-answer': VariantAnswer, recap: Recap,
};
export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;
