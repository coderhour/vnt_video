import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti, Mark } from '../../lib/ui';

export const SLUG = '2026-11-30-base-six-by-35';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GRN = '#0cc281';
const VIO = '#7b61ff';
const RED = C.red;
const OK = C.green;
const GREYB = '#cfd5e3';

const L = (s: Scene) => (i: number, t = 0) => at(s, i, t);

// ---------- primitives ----------
/** Fading, centred item at (x, y), visible from frame s to e. */
const Fd: React.FC<{ x: number; y: number; s?: number; e?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, s = -99, e = 1e9, style, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, s, 10) * (1 - ease(f, e, 10));
  if (p < 0.003) return null;
  const rise = (1 - ease(f, s, 10)) * 16;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, calc(-50% + ${rise}px))`, opacity: p, whiteSpace: 'nowrap', ...style }}>{children}</div>
  );
};

/** Whole-frame fading group. */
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

const Pill: React.FC<{ bg: string; color?: string; size?: number; children: React.ReactNode; outline?: boolean; style?: React.CSSProperties }> = ({ bg, color = '#fff', size = 50, children, outline, style }) => (
  <div style={{ background: outline ? 'transparent' : bg, color: outline ? bg : color, border: outline ? `5px solid ${bg}` : undefined, borderRadius: 999, padding: '8px 36px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', ...style }}>{children}</div>
);

const Card: React.FC<{ x: number; y: number; w: number; h?: number; border?: string; style?: React.CSSProperties; children?: React.ReactNode }> = ({ x, y, w, h, border = C.line, style, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: C.card, borderRadius: 28, border: `5px solid ${border}`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...style }}>{children}</div>
);

const Ck: React.FC<{ size?: number; color?: string }> = ({ size = 70, color = OK }) => (
  <svg width={size} height={size} viewBox="0 0 54 54">
    <circle cx={27} cy={27} r={27} fill={color} />
    <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/** Red strike across a child box, drawing in from `s`. */
const Strike: React.FC<{ s: number; children: React.ReactNode; color?: string }> = ({ s, children, color = RED }) => {
  const f = useCurrentFrame();
  const p = ease(f, s, 12);
  return (
    <div style={{ position: 'relative', display: 'inline-block' }}>
      {children}
      <div style={{ position: 'absolute', left: -6, top: '56%', height: 9, width: `calc(${p * 100}% + 12px)`, background: color, borderRadius: 5, transform: 'translateY(-50%) rotate(-2deg)', transformOrigin: 'left center' }} />
    </div>
  );
};

type Col = 'n' | 'g' | 'p';
const TILE_STYLE: Record<Col, { bg: string; bd: string }> = {
  n: { bg: '#fff', bd: GREYB },
  g: { bg: 'rgba(12,194,129,0.16)', bd: GRN },
  p: { bg: 'rgba(123,97,255,0.14)', bd: VIO },
};
const Tile: React.FC<{ d: string | number; x: number; y: number; size?: number; col?: Col; style?: React.CSSProperties; ink?: string }> = ({ d, x, y, size = 140, col = 'n', style, ink = C.ink }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: size, height: size, transform: 'translate(-50%,-50%)', boxSizing: 'border-box', borderRadius: size * 0.18, background: TILE_STYLE[col].bg, border: `${Math.max(4, size * 0.04)}px solid ${TILE_STYLE[col].bd}`, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.6, fontWeight: 900, color: ink, ...style }}>
    {d}
  </div>
);

// ---------- the digit strip ----------
const PV6 = ['7776', '1296', '216', '36', '6', '1'];
const slotX = (k: number, n = 6, gap = 164) => (k - (n - 1) / 2) * gap;

type StripProps = {
  digits: (string | number)[];
  cy: number;
  scale?: number;
  n?: number;
  gap?: number;
  size?: number;
  sub?: string;
  slots?: number[];
  letters?: number;
  places?: (number | null)[];
  values?: string[];
  colorAt?: number;
  sweep?: number;
  split?: number;
  pvSize?: number;
  start?: number;
  end?: number;
  children?: React.ReactNode;
};
/** Digit tiles + optional letters a–f above and place values below. Children sit in strip space (origin = strip centre, scaled). */
const Strip: React.FC<StripProps> = ({ digits, cy, scale = 1, n = 6, gap = 164, size = 140, sub = '6', slots, letters, places, values = PV6, colorAt, sweep, split, pvSize = 56, start = -99, end = 1e9, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 12) * (1 - ease(f, end, 10));
  if (p < 0.003) return null;
  const colored = colorAt !== undefined && f >= colorAt;
  const sp = split === undefined ? 0 : ease(f, split, 16);
  const shift = (k: number) => (n === 6 ? (Math.floor(k / 2) - 1) * 40 * sp : 0);
  const sw = sweep === undefined ? 0 : ease(f, sweep, 18);
  return (
    <div style={{ position: 'absolute', left: 960, top: cy, width: 0, height: 0, transform: `scale(${scale})`, transformOrigin: '0 0', opacity: p }}>
      {digits.map((d, k) => {
        const x = slotX(slots ? slots[k] : k, n, gap) + shift(k);
        const col: Col = colored ? (k % 2 === 0 ? 'g' : 'p') : 'n';
        return <Tile key={k} d={d} x={x} y={0} size={size} col={col} />;
      })}
      {sub && <div style={{ position: 'absolute', left: slotX(n - 1, n, gap) + size / 2 + 22, top: 28, fontSize: 56, fontWeight: 900, color: C.ink }}>{sub}</div>}
      {letters !== undefined &&
        digits.map((_, k) => (
          <Fd key={k} x={slotX(k, n, gap) + shift(k)} y={-size / 2 - 38} s={letters + k * 3}>
            <Txt size={52} color={C.muted} weight={900}>{'abcdef'[k]}</Txt>
          </Fd>
        ))}
      {places &&
        places.map((s0, k) => {
          if (s0 === null) return null;
          const v = values[k];
          const isLast = (c: number) => (k === (n === 6 ? 5 : 3) ? c === 0 : c === v.length - 1);
          return (
            <Fd key={k} x={slotX(k, n, gap) + shift(k)} y={size / 2 + 66} s={s0}>
              <div style={{ fontSize: pvSize, fontWeight: 800, color: C.ink, letterSpacing: 0 }}>
                {v.split('').map((ch, c) => (
                  <span key={c} style={isLast(c) ? { backgroundImage: `linear-gradient(#ffe27a, #ffe27a)`, backgroundSize: `${sw * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 3px' } : undefined}>{ch}</span>
                ))}
              </div>
            </Fd>
          );
        })}
      {children}
    </div>
  );
};

/** short / over tag under a place value (strip space). */
const SOTag: React.FC<{ k: number; kind: 'short' | 'over'; s: number; n?: number; gap?: number; size?: number; y?: number }> = ({ k, kind, s, n = 6, gap = 164, size = 140, y }) => (
  <Fd x={slotX(k, n, gap)} y={y ?? size / 2 + 150} s={s}>
    <div style={{ textAlign: 'center', lineHeight: 1.05 }}>
      <div style={{ fontSize: 50, fontWeight: 900, color: C.ink }}>{kind}</div>
      <div style={{ display: 'inline-flex', width: 46, height: 46, borderRadius: 23, background: C.ink, color: '#fff', alignItems: 'center', justifyContent: 'center', fontSize: 40, fontWeight: 900, marginTop: 6 }}>{kind === 'over' ? '+' : '−'}</div>
    </div>
  </Fd>
);

// ---------- question card + choices ----------
const CHOICES = ['12', '24', '36', '60', '72'];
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

const QCard: React.FC<{ y: number; start?: number; m1?: number; m2?: number; m3?: number; m4?: number; size?: number }> = ({ y, start = -99, m1 = 1e9, m2 = 1e9, m3 = 1e9, m4 = 1e9, size = 50 }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 12);
  if (p < 0.003) return null;
  return (
    <div style={{ position: 'absolute', left: 110, top: y, width: 1700, boxSizing: 'border-box', opacity: p, background: C.card, borderRadius: 28, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', padding: '20px 40px', textAlign: 'center', fontSize: size, fontWeight: 600, lineHeight: 1.4 }}>
      A six-digit <Mark on={m1}>base-6</Mark> integer <Tex tex={'\\overline{abcdef}_6'} size={size + 4} /> (with <Mark on={m3}><Tex tex={'a \\neq 0'} size={size + 4} /></Mark>) uses{' '}
      <Mark on={m2}>each of the digits 0, 1, 2, 3, 4, 5 exactly once</Mark>. How many such numbers are <Mark on={m4}>divisible by 35</Mark>?
    </div>
  );
};

// ---------- intro ----------
const SWAPS: [number, number, number][] = [[0.1, 2, 3], [0.3, 4, 5], [0.5, 1, 5], [0.7, 0, 3]];
const INTRO0 = [1, 0, 2, 3, 4, 5];
const FINAL = [2, 4, 3, 1, 5, 0]; // 243150_6 after the swaps: never a multiple of 35, never leads with 0
const slotOfTile = (i: number, f: number, swaps: [number, number, number][]) => {
  let cur = i;
  for (const [t, a, b] of swaps) {
    const p = ease(f, t, 14);
    if (cur === a || cur === b) {
      const to = cur === a ? b : a;
      if (p < 1) return cur + (to - cur) * p;
      cur = to;
    }
  }
  return cur;
};
const Intro: SceneComponent = ({ scene }) => {
  const l = L(scene);
  const f = useCurrentFrame();
  const swaps = SWAPS.map(([t, a, b]) => [l(0, t), a, b] as [number, number, number]);
  const slots = INTRO0.map((_, i) => slotOfTile(i, f, swaps));
  return (
    <AbsoluteFill>
      <Strip digits={INTRO0} cy={330} slots={slots}>
        <Fd x={0} y={150} s={l(0, 0.55)}><Txt size={56} color={C.muted} weight={800}>the digits 0 … 5, each once</Txt></Fd>
      </Strip>
      <Fd x={1680} y={330}><Pill bg={VIO} size={84} style={{ padding: '6px 40px' }}>÷ 35?</Pill></Fd>
      <Fd x={700} y={640} s={l(1, 0.15)}>
        <div style={{ width: 460, height: 120, borderRadius: 28, background: C.card, border: `6px solid ${GREYB}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, color: C.ink }}>more than 50</div>
      </Fd>
      <Fd x={1220} y={640} s={l(1, 0.4)}>
        <div style={{ width: 460, height: 120, borderRadius: 28, background: C.card, border: `6px solid ${GREYB}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, color: C.ink }}>fewer than 50</div>
      </Fd>
      <Fd x={960} y={780} s={l(1, 0.75)}><Pill bg={VIO} size={56}>Guess now!</Pill></Fd>
    </AbsoluteFill>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const l = L(scene);
  return (
    <AbsoluteFill>
      <Strip digits={FINAL} cy={150} scale={0.6} />
      <QCard y={250} start={l(0, 0.05)} m1={l(1, 0.3)} m2={l(1, 0.6)} m3={l(2, 0.05)} m4={l(2, 0.55)} />
      <Chips cx={960} y={620} starts={[0.12, 0.3, 0.5, 0.66, 0.8].map((t) => l(3, t))} />
    </AbsoluteFill>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const l = L(scene);
  const hop = range(5).map((j) => ({ s: l(0, 0.3 + j * 0.13), k: 4 - j })); // between slot k and k+1, right to left
  const pv = [l(1, 0.88), l(1, 0.88), l(1, 0.66), l(1, 0.52), l(1, 0.4), l(1, 0.3)];
  return (
    <AbsoluteFill>
      <Strip digits={FINAL} cy={330} letters={l(0, 0)} places={pv}>
        {hop.map(({ s, k }) => (
          <Fd key={k} x={(slotX(k) + slotX(k + 1)) / 2} y={-170} s={s} e={s + 28}><Pill bg={VIO} size={48} style={{ padding: '2px 22px' }}>×6</Pill></Fd>
        ))}
        <Fd x={slotX(0)} y={-195} s={l(2, 0.1)}><Pill bg={RED} size={44} style={{ padding: '2px 22px' }}>≠ 0</Pill></Fd>
      </Strip>
      <Fd x={960} y={640} s={l(2, 0.55)}><T tex={'35 = 5 \\times 7'} size={96} /></Fd>
    </AbsoluteFill>
  );
};

// ---------- pause ----------
const PauseCountdown: React.FC<{ scene: Scene; y: number }> = ({ scene, y }) => (
  <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.66)', transformOrigin: `960px ${y}px` }}>
    <Countdown scene={scene} seconds={5} x={960} y={y} tick={TICK} />
  </div>
);
const Try1: SceneComponent = ({ scene }) => (
  <AbsoluteFill>
    <QCard y={110} />
    <Chips cx={960} y={435} starts={[-99, -99, -99, -99, -99]} size={52} />
    <PauseCountdown scene={scene} y={670} />
  </AbsoluteFill>
);

// ---------- sol1-five ----------
const Sol1Five: SceneComponent = ({ scene }) => {
  const l = L(scene);
  const f = useCurrentFrame();
  const t5 = f >= l(5, 0.3) ? OK : VIO;
  const lit7 = f >= l(5, 0.6);
  return (
    <AbsoluteFill>
      <Strip digits={FINAL} cy={250} scale={0.9} pvSize={56} letters={-99} places={PV6.map(() => -99)} sweep={l(2, 0.3)}>
        {range(6).map((k) => (
          <Fd key={k} x={slotX(k)} y={215} s={l(3, 0.08 + k * 0.05)}><Txt size={56} color={C.ink}>5k+1</Txt></Fd>
        ))}
      </Strip>
      <Fd x={820} y={100}><Pill bg={t5} size={44}>test 5</Pill></Fd>
      <Fd x={1130} y={100}><div style={{ opacity: lit7 ? 1 : 0.4 }}><Pill bg={VIO} size={44} outline={!lit7}>test 7</Pill></div></Fd>
      <Fd x={480} y={540} s={l(1, 0.35)}><T tex={'6 = 5 + 1'} size={76} /></Fd>
      <Fd x={480} y={650} s={l(1, 0.7)}><T tex={'36 = 35 + 1'} size={76} /></Fd>
      <Fd x={1280} y={540} s={l(3, 0.62)}><T tex={'\\text{for } 5\\text{: number} \\to a + b + c + d + e + f'} size={56} /></Fd>
      <Fd x={1280} y={650} s={l(4, 0.35)}><T tex={'0 + 1 + 2 + 3 + 4 + 5 = 15 = 5 \\times 3'} size={56} /></Fd>
      <Fd x={1340} y={790} s={l(5, 0.1)}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 22 }}>
          <Ck size={74} />
          <Txt size={60} color={OK} weight={900}>every shuffle ÷ 5</Txt>
        </div>
      </Fd>
    </AbsoluteFill>
  );
};

// ---------- sol1-seven ----------
const Sol1Seven: SceneComponent = ({ scene }) => {
  const l = L(scene);
  return (
    <AbsoluteFill>
      <Strip digits={FINAL} cy={250} scale={0.9} pvSize={56} letters={-99} places={PV6.map(() => -99)} colorAt={l(4, 0.5)}>
        <SOTag k={4} kind="short" s={l(0, 0.5)} />
        <SOTag k={3} kind="over" s={l(1, 0.2)} />
        <SOTag k={2} kind="short" s={l(1, 0.7)} />
        <SOTag k={5} kind="over" s={l(3, 0.25)} />
        <SOTag k={1} kind="over" s={l(3, 0.45)} />
        <SOTag k={0} kind="short" s={l(3, 0.65)} />
      </Strip>
      <Fd x={960} y={560} s={l(0, 0.35)} e={l(3, 0)}><T tex={'6 = 7 - 1'} size={68} /></Fd>
      <Fd x={960} y={635} s={l(1, 0.25)} e={l(3, 0)}><T tex={'36 = 35 + 1'} size={68} /></Fd>
      <Fd x={960} y={710} s={l(1, 0.75)} e={l(3, 0)}><T tex={'216 = 217 - 1'} size={68} /></Fd>
      <Fd x={960} y={800} s={l(2, 0.4)} e={l(3, 0)}><T tex={'6 \\times (7k + 1) = 7(6k + 1) - 1'} size={56} /></Fd>
      <Fd x={960} y={650} s={l(3, 0.8)} e={l(4, 0)}><Txt size={56} color={C.muted}>like the 11 test in base 10</Txt></Fd>
      <Fd x={900} y={650} s={l(5, 0.45)}><T tex={'(b + d + f) - (a + c + e)'} size={84} /></Fd>
      <Fd x={900} y={750} s={l(5, 0.55)}><Txt size={52} color={C.muted}>the gap</Txt></Fd>
      <Fd x={1590} y={650} s={l(5, 0.75)}><Pill bg={VIO} size={60}>÷ 7 ?</Pill></Fd>
    </AbsoluteFill>
  );
};

// ---------- sol1-gap ----------
const TCOL = (i: number) => 305 + i * 150;
const Sol1Gap: SceneComponent = ({ scene }) => {
  const l = L(scene);
  const f = useCurrentFrame();
  const good = [1, 8]; // odd sum 4 and 11
  const goodAt = [l(2, 0.45), l(2, 0.8)];
  const greyAt = l(3, 0);
  const grey = ease(f, greyAt, 12);
  const odd = range(10).map((i) => i + 3);
  return (
    <AbsoluteFill>
      <Strip digits={FINAL} cy={160} scale={0.5} sub="6" colorAt={-99} />
      <Fd x={960} y={290} s={l(0, 0.3)} e={l(2, 0)}><T tex={'a + c + e = \\text{odd sum}'} size={64} /></Fd>
      <Fd x={960} y={380} s={l(0, 0.65)} e={l(2, 0)}><T tex={'b + d + f = 15 - \\text{odd sum}'} size={64} /></Fd>
      <Fd x={960} y={480} s={l(1, 0.45)} e={l(2, 0)}><T tex={'0 + 1 + 2 = 3 \\;\\; \\text{to} \\;\\; 3 + 4 + 5 = 12'} size={64} /></Fd>
      {good.map((g, j) => {
        const p = ease(f, goodAt[j], 12);
        return p < 0.003 ? null : <div key={g} style={{ position: 'absolute', left: TCOL(g) - 70, top: 270, width: 140, height: 330, borderRadius: 24, background: 'rgba(33,196,93,0.18)', border: `5px solid ${OK}`, opacity: p, boxSizing: 'border-box' }} />;
      })}
      {[['odd sum', 330, GRN], ['even sum', 430, VIO], ['gap', 530, C.ink]].map(([lab, y, col]) => (
        <Fd key={lab as string} x={125} y={y as number} s={l(2, 0.02)} e={1e9}><Txt size={44} color={col as string} weight={900}>{lab as string}</Txt></Fd>
      ))}
      {odd.map((s, i) => {
        const st = l(2, 0.04 + i * 0.065);
        const dim = good.includes(i) ? 1 : 1 - 0.7 * grey;
        const g = 15 - 2 * s;
        const fmt = (n: number) => (n < 0 ? `−${-n}` : `${n}`);
        return (
          <div key={s} style={{ opacity: dim }}>
            <Fd x={TCOL(i)} y={330} s={st}><Txt size={56} color={GRN} weight={900}>{s}</Txt></Fd>
            <Fd x={TCOL(i)} y={430} s={st + 3}><Txt size={56} color={VIO} weight={900}>{15 - s}</Txt></Fd>
            <Fd x={TCOL(i)} y={530} s={st + 6}><Txt size={56} color={good.includes(i) ? OK : C.ink} weight={900}>{fmt(g)}</Txt></Fd>
          </div>
        );
      })}
      <Fd x={560} y={680} s={l(3, 0.05)}>
        <Strike s={l(3, 0.28)}><Txt size={64} color={C.ink}>gap = 0 ?</Txt></Strike>
      </Fd>
      <Fd x={1280} y={680} s={l(3, 0.35)}><Txt size={52} color={C.muted}>the gap is always odd</Txt></Fd>
      <Fd x={960} y={790} s={l(3, 0.66)}><Txt size={100} color={OK} weight={900}>odd sum = 4 or 11</Txt></Fd>
    </AbsoluteFill>
  );
};

// ---------- sol1-count ----------
/** Six small tiles of a case card; digits[k] === null is an empty slot. */
const MiniRow: React.FC<{ cx: number; y: number; digits: (number | null)[]; starts: number[]; bad?: { k: number; s: number }; fix?: { digits: (number | null)[]; s: number } }> = ({ cx, y, digits: digits0, starts, bad, fix }) => {
  const f = useCurrentFrame();
  const fixed = !!fix && f >= fix.s;
  const digits = fixed ? fix!.digits : digits0;
  return (
    <>
      {digits.map((d, k) => {
        const x = cx + (k - 2.5) * 112;
        const col: Col = k % 2 === 0 ? 'g' : 'p';
        const p = ease(f, starts[k], 10);
        const slotP = ease(f, starts[0] - 20, 10);
        return (
          <div key={k}>
            {d === null || p < 0.5 ? (
              <div style={{ position: 'absolute', left: x, top: y, width: 90, height: 90, transform: 'translate(-50%,-50%)', boxSizing: 'border-box', borderRadius: 18, border: `4px dashed ${GREYB}`, opacity: slotP }} />
            ) : null}
            {d !== null && p > 0.003 && <Tile d={d} x={x} y={y} size={90} col={col} style={{ opacity: p, transform: `translate(-50%,-50%) scale(${0.8 + 0.2 * p})` }} />}
            {bad && !fixed && bad.k === k && ease(f, bad.s, 10) > 0.01 && (
              <div style={{ position: 'absolute', left: x - 50, top: y - 6, width: 100, height: 9, borderRadius: 5, background: RED, transform: 'rotate(-35deg)', opacity: ease(f, bad.s, 10) }} />
            )}
          </div>
        );
      })}
    </>
  );
};
const Sol1Count: SceneComponent = ({ scene }) => {
  const l = L(scene);
  const f = useCurrentFrame();
  const out = l(6, 0);
  const cx1 = 500;
  const cx2 = 1420;
  return (
    <AbsoluteFill>
      <G e={out}>
        <Fd x={520} y={172} s={l(0, 0.25)}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 20, background: C.card, border: `5px solid ${GREYB}`, borderRadius: 24, padding: '8px 30px' }}>
            <T tex={'\\{0, 1, 3\\}'} size={64} /><Txt size={48} color={C.muted}>sum 4</Txt>
          </div>
        </Fd>
        <Fd x={1400} y={172} s={l(0, 0.6)}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 20, background: C.card, border: `5px solid ${GREYB}`, borderRadius: 24, padding: '8px 30px' }}>
            <T tex={'\\{2, 4, 5\\}'} size={64} /><Txt size={48} color={C.muted}>sum 11</Txt>
          </div>
        </Fd>
        <Fd x={960} y={172} s={l(0, 0.75)}><Pill bg={VIO} size={44} style={{ padding: '4px 24px' }}>partners</Pill></Fd>

        {/* case 1 */}
        <G s={l(1, 0)}><Card x={130} y={270} w={740} h={520} /></G>
        <Fd x={cx1} y={320} s={l(1, 0.05)}><Txt size={50} color={GRN} weight={900}>Case 1: odd places 2, 4, 5</Txt></Fd>
        <MiniRow cx={cx1} y={425} digits={[2, 0, 4, 1, 5, 3]} starts={[l(1, 0.25), l(2, 0.15), l(1, 0.4), l(2, 0.3), l(1, 0.55), l(2, 0.45)]} />
        <Fd x={cx1} y={535} s={l(1, 0.65)}><T tex={'3 \\times 2 \\times 1 = 6'} size={62} /></Fd>
        <Fd x={cx1} y={635} s={l(2, 0.62)}><T tex={'6 \\times 6 = 36'} size={78} color={OK} /></Fd>

        {/* case 2 */}
        <G s={l(3, 0.05)}><Card x={1050} y={270} w={740} h={520} /></G>
        <Fd x={cx2} y={320} s={l(3, 0.15)}><Txt size={50} color={GRN} weight={900}>Case 2: odd places 0, 1, 3</Txt></Fd>
        <MiniRow cx={cx2} y={425} digits={[0, 2, 1, 4, 3, 5]} starts={[l(3, 0.3), l(5, 0.2), l(3, 0.45), l(5, 0.35), l(3, 0.6), l(5, 0.5)]} bad={{ k: 0, s: l(3, 0.72) }} fix={{ digits: [1, 2, 0, 4, 3, 5], s: l(4, 0.1) }} />
        <Fd x={cx2} y={520} s={l(4, 0.12)}><T tex={'a: 1 \\text{ or } 3 \\to 2 \\text{ choices}'} size={54} /></Fd>
        <Fd x={cx2} y={590} s={l(4, 0.4)}><T tex={'c, e: 2 \\text{ orders}'} size={54} /></Fd>
        <Fd x={cx2} y={660} s={l(4, 0.72)}><T tex={'2 \\times 2 = 4'} size={62} /></Fd>
        <Fd x={cx2} y={740} s={l(5, 0.72)}><T tex={'4 \\times 6 = 24'} size={78} color={OK} /></Fd>
      </G>
      <Fd x={960} y={300} s={l(6, 0.1)} style={{ opacity: 1 }}><div style={{ fontSize: 120, fontWeight: 900, color: C.ink, display: 'flex', alignItems: 'center', gap: 28 }}><T tex={'36 + 24 ='} size={120} />{f < l(7, 0.05) ? <span style={{ color: C.muted }}>?</span> : <span style={{ color: OK, display: 'inline-block', transform: `scale(${0.7 + 0.3 * ease(f, l(7, 0.05), 12)})` }}>60</span>}</div></Fd>
      <Chips cx={960} y={540} starts={CHOICES.map(() => l(7, 0.02))} lit={3} litAt={l(7, 0.8)} />
      <Fd x={700} y={700} s={l(7, 0.3)}>
        <div style={{ width: 460, height: 110, borderRadius: 28, background: f >= l(7, 0.45) ? 'rgba(33,196,93,0.18)' : C.card, border: `6px solid ${f >= l(7, 0.45) ? OK : GREYB}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, color: C.ink }}>more than 50</div>
      </Fd>
      <Fd x={1220} y={700} s={l(7, 0.3)}>
        <div style={{ width: 460, height: 110, borderRadius: 28, background: C.card, border: `6px solid ${GREYB}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, color: C.muted }}>fewer than 50</div>
      </Fd>
      <Sequence from={l(7, 0.8)} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
      <Confetti x={960} y={380} start={l(7, 0.8)} seed={35} />
    </AbsoluteFill>
  );
};

// ---------- sol2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const l = L(scene);
  const f = useCurrentFrame();
  const morph = ease(f, l(3, 0.15), 14);
  const wts = ['1296', '36', '1'];
  const NL = (v: number) => 300 + (v - 30) * (1320 / 45);
  return (
    <AbsoluteFill>
      <Fd x={960} y={150} s={l(0, 0.3)}><Pill bg={VIO} size={52}>5 and 7 at once</Pill></Fd>
      <Fd x={960} y={300} s={l(1, 0.15)} e={l(2, 0)}><T tex={'36 = 35 + 1'} size={84} /></Fd>
      <Fd x={960} y={430} s={l(1, 0.55)} e={l(2, 0)}><T tex={'36 \\times 36 = 1296 = 35 \\times 37 + 1'} size={84} /></Fd>

      <G s={l(2, 0.08)} e={l(5, 0)}>
        <Strip digits={FINAL} cy={330} letters={-99} split={l(2, 0.4)} sub="6">
          {range(3).map((p) => (
            <div key={p} style={{ position: 'absolute', left: (p - 1) * 328 + (p - 1) * 40 * ease(f, l(2, 0.4), 16) - 164, top: -88, width: 328, height: 176, boxSizing: 'border-box', border: `5px dashed ${VIO}`, borderRadius: 28, opacity: ease(f, l(2, 0.45), 14) }} />
          ))}
        </Strip>
        {range(3).map((p) => {
          const cx = 960 + (p - 1) * 368;
          return (
            <div key={p}>
              <Fd x={cx} y={500} s={l(2, 0.62 + p * 0.1)}>
                <div style={{ fontSize: 68, fontWeight: 900, color: C.ink }}>{morph < 0.5 ? `× ${wts[p]}` : '× 1'}</div>
              </Fd>
              <Fd x={cx} y={610} s={l(4, 0.2 + p * 0.25)}>
                <T tex={['6a + b', '6c + d', '6e + f'][p]} size={64} />
              </Fd>
            </div>
          );
        })}
        <Fd x={1680} y={500} s={l(3, 0.2)}><Pill bg={VIO} size={46}>for 35</Pill></Fd>
        <Fd x={960} y={730} s={l(3, 0.55)}><T tex={'\\text{number acts like } [ab] + [cd] + [ef]'} size={64} /></Fd>
      </G>

      <Fd x={960} y={300} s={l(5, 0.12)} e={l(6, 0)}><T tex={'6(a + c + e) + (b + d + f)'} size={80} /></Fd>
      <Fd x={960} y={430} s={l(5, 0.45)} e={l(6, 0)}><T tex={'6 \\times \\text{odd} + (15 - \\text{odd})'} size={80} /></Fd>
      <Fd x={960} y={560} s={l(5, 0.78)} e={l(6, 0)}><T tex={'5 \\times \\text{odd} + 15'} size={96} color={GRN} /></Fd>

      <G s={l(6, 0.08)}>
        <div style={{ position: 'absolute', left: NL(30), top: 470, width: NL(75) - NL(30), height: 8, borderRadius: 4, background: C.ink }} />
        {range(10).map((i) => (
          <div key={i}>
            <div style={{ position: 'absolute', left: NL(30 + i * 5) - 3, top: 456, width: 6, height: 36, background: C.ink }} />
            <Fd x={NL(30 + i * 5)} y={530} s={l(6, 0.1)}><Txt size={48} color={C.muted}>{30 + i * 5}</Txt></Fd>
          </div>
        ))}
        {[35, 70].map((v, j) => (
          <div key={v}>
            <Fd x={NL(v)} y={474} s={l(6, 0.55 + j * 0.25)}><div style={{ width: 44, height: 44, borderRadius: 22, background: OK, border: '5px solid #fff', boxShadow: '0 4px 12px rgba(0,0,0,0.2)' }} /></Fd>
            <Fd x={NL(v)} y={400} s={l(6, 0.55 + j * 0.25)}><Txt size={56} color={OK} weight={900}>{j === 0 ? 'odd = 4' : 'odd = 11'}</Txt></Fd>
          </div>
        ))}
        <Fd x={NL(30) + 140} y={640} s={l(6, 0.3)}><T tex={'5 \\times 3 + 15 = 30'} size={56} /></Fd>
        <Fd x={NL(75) - 160} y={640} s={l(6, 0.4)}><T tex={'5 \\times 12 + 15 = 75'} size={56} /></Fd>
      </G>
      <Fd x={960} y={260} s={l(7, 0.05)}><Pill bg={OK} size={60}>same cases → 60</Pill></Fd>
      <Fd x={960} y={760} s={l(7, 0.45)}>
        <div style={{ background: C.card, border: `5px solid ${VIO}`, borderRadius: 28, padding: '14px 44px', display: 'flex', alignItems: 'center', gap: 18 }}>
          <T tex={'\\text{base}^2 = \\text{divisor} + 1 \\;\\to\\; \\text{cut into pairs}'} size={58} />
        </div>
      </Fd>
    </AbsoluteFill>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ y: number; letter: string; v: string; start: number; note: string; tex: string; ok?: boolean }> = ({ y, letter, v, start, note, tex, ok }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 12);
  if (p < 0.003) return null;
  const x = ease(f, start + 14, 12);
  const col = ok ? OK : RED;
  return (
    <div style={{ position: 'absolute', left: 110, top: y, width: 1080, height: 150, boxSizing: 'border-box', opacity: p, transform: `translateY(${(1 - p) * 20}px)`, background: C.card, border: `6px solid ${col}`, borderRadius: 28, display: 'flex', alignItems: 'center', gap: 28, padding: '0 28px', boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
      <div style={{ fontSize: 40, fontWeight: 800, color: C.muted }}>{letter}</div>
      <div style={{ fontSize: 72, fontWeight: 900, color: col, minWidth: 110 }}>{v}</div>
      <div style={{ fontSize: 44, fontWeight: 800, color: C.ink, whiteSpace: 'nowrap' }}>{note}</div>
      <div style={{ opacity: x, whiteSpace: 'nowrap' }}><T tex={tex} size={58} /></div>
    </div>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const l = L(scene);
  return (
    <AbsoluteFill>
      <TrapCard y={145} letter="C" v="36" start={l(0, 0.05)} note="case 1 only" tex={'6 \\times 6'} />
      <TrapCard y={315} letter="B" v="24" start={l(1, 0.05)} note="case 2 only" tex={'4 \\times 6'} />
      <TrapCard y={485} letter="E" v="72" start={l(2, 0.05)} note="a = 0 allowed" tex={'36 + 36'} />
      <TrapCard y={655} letter="A" v="12" start={l(3, 0.05)} note="too few" tex={'12 < 36'} />
      <Fd x={1560} y={220}>
        <div style={{ width: 460, height: 150, boxSizing: 'border-box', background: 'rgba(33,196,93,0.14)', border: `6px solid ${OK}`, borderRadius: 28, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 20 }}>
          <span style={{ fontSize: 40, fontWeight: 800, color: C.muted }}>D</span><span style={{ fontSize: 72, fontWeight: 900, color: OK }}>60</span><Ck size={56} />
        </div>
      </Fd>
      <Fd x={1560} y={560} s={l(2, 0.55)}>
        <div style={{ textAlign: 'center' }}>
          <Strike s={l(2, 0.75)}><T tex={'021435_6'} size={76} /></Strike>
          <div style={{ marginTop: 14 }}><Txt size={56} color={RED} weight={900}>0 first!</Txt></div>
        </div>
      </Fd>
    </AbsoluteFill>
  );
};

// ---------- variant ----------
const V4 = [1, 0, 2, 3];
const Variant: SceneComponent = ({ scene }) => {
  const l = L(scene);
  return (
    <AbsoluteFill>
      <Strip digits={V4} n={4} gap={190} size={140} cy={300} sub="4" />
      <Card x={160} y={460} w={1600} style={{ padding: '22px 40px', textAlign: 'center', fontSize: 56, fontWeight: 600, lineHeight: 1.4 }}>
        A four-digit <span style={{ fontWeight: 800 }}>base-4</span> number uses <span style={{ fontWeight: 800 }}>0, 1, 2, 3</span> exactly once (no leading 0). How many are{' '}
        <Mark on={l(1, 0.4)}>divisible by 15</Mark>?
      </Card>
    </AbsoluteFill>
  );
};
const Try2: SceneComponent = ({ scene }) => (
  <AbsoluteFill>
    <Strip digits={V4} n={4} gap={150} size={110} cy={180} sub="4" />
    <Card x={160} y={290} w={1600} style={{ padding: '18px 40px', textAlign: 'center', fontSize: 52, fontWeight: 600, lineHeight: 1.4 }}>
      A four-digit <span style={{ fontWeight: 800 }}>base-4</span> number uses <span style={{ fontWeight: 800 }}>0, 1, 2, 3</span> exactly once (no leading 0). How many are <span style={{ fontWeight: 800 }}>divisible by 15</span>?
    </Card>
    <PauseCountdown scene={scene} y={670} />
  </AbsoluteFill>
);

// ---------- variant-answer ----------
const PV4 = ['64', '16', '4', '1'];
const VariantAnswer: SceneComponent = ({ scene }) => {
  const l = L(scene);
  const f = useCurrentFrame();
  const cols = [1, 2, 3, 4, 5];
  const goodAt = l(2, 0.8);
  return (
    <AbsoluteFill>
      <Strip digits={V4} n={4} gap={190} size={130} cy={190} scale={0.9} pvSize={56} sub="4" letters={-99} values={PV4} places={PV4.map(() => -99)} colorAt={l(1, 0.35)}>
        <SOTag k={0} kind="short" s={l(1, 0.35)} n={4} gap={190} size={130} />
        <SOTag k={1} kind="over" s={l(1, 0.45)} n={4} gap={190} size={130} />
        <SOTag k={2} kind="short" s={l(1, 0.55)} n={4} gap={190} size={130} />
        <SOTag k={3} kind="over" s={l(1, 0.65)} n={4} gap={190} size={130} />
      </Strip>
      <G s={-99} e={l(1, 0)}>
        <Fd x={560} y={520} s={l(0, 0.18)}><T tex={'15 = 3 \\times 5'} size={76} /></Fd>
        <Fd x={560} y={620} s={l(0, 0.38)}><T tex={'4 = 3 + 1'} size={76} /></Fd>
        <Fd x={1300} y={520} s={l(0, 0.58)}><T tex={'0 + 1 + 2 + 3 = 6'} size={76} /></Fd>
        <Fd x={1300} y={640} s={l(0, 0.8)}><div style={{ display: 'flex', alignItems: 'center', gap: 20 }}><Ck size={70} /><Txt size={60} color={OK} weight={900}>÷ 3 is free</Txt></div></Fd>
      </G>
      <Fd x={960} y={505} s={l(1, 0.4)} e={l(3, 0)}><T tex={'4 = 5 - 1'} size={60} /></Fd>
      <Fd x={960} y={595} s={l(1, 0.75)} e={l(3, 0)}><T tex={'\\text{gap} = 6 - 2 \\times (a + c)'} size={72} /></Fd>
      <G s={l(2, 0.15)} e={l(3, 0)}>
        <Fd x={190} y={700} s={l(2, 0.15)}><Txt size={46} color={GRN} weight={900}>a + c</Txt></Fd>
        <Fd x={190} y={780} s={l(2, 0.15)}><Txt size={46} color={C.ink} weight={900}>gap</Txt></Fd>
        {cols.map((s, i) => {
          const g = 6 - 2 * s;
          const good = s === 3;
          const gf = good ? ease(f, goodAt, 12) : 0;
          return (
            <div key={s}>
              {gf > 0.01 && <div style={{ position: 'absolute', left: 560 + i * 190 - 80, top: 660, width: 160, height: 160, borderRadius: 24, background: 'rgba(33,196,93,0.18)', border: `5px solid ${OK}`, opacity: gf, boxSizing: 'border-box' }} />}
              <Fd x={560 + i * 190} y={700} s={l(2, 0.2 + i * 0.1)}><Txt size={56} color={GRN} weight={900}>{s}</Txt></Fd>
              <Fd x={560 + i * 190} y={780} s={l(2, 0.25 + i * 0.1)}><Txt size={56} color={good ? OK : C.ink} weight={900}>{g < 0 ? `−${-g}` : g}</Txt></Fd>
            </div>
          );
        })}
      </G>
      <Fd x={640} y={560} s={l(3, 0.45)} e={l(6, 0)}>
        <div style={{ background: C.card, border: `5px solid ${GREYB}`, borderRadius: 24, padding: '8px 30px' }}><T tex={'\\{1, 2\\}'} size={64} /></div>
      </Fd>
      <Fd x={1280} y={560} s={l(3, 0.75)} e={l(6, 0)}>
        <div style={{ background: C.card, border: `5px solid ${GREYB}`, borderRadius: 24, padding: '8px 30px' }}><T tex={'\\{0, 3\\}'} size={64} /></div>
      </Fd>
      <Fd x={640} y={685} s={l(4, 0.55)} e={l(6, 0)}><T tex={'2 \\times 2 = 4'} size={64} /></Fd>
      <Fd x={1280} y={765} s={l(5, 0.55)} e={l(6, 0)}><T tex={'1 \\times 2 = 2'} size={64} /></Fd>
      <Fd x={1280} y={685} s={l(5, 0.1)} e={l(6, 0)}><T tex={'a = 3 \\text{ forced}'} size={56} /></Fd>
      <Fd x={960} y={580} s={l(6, 0.25)} style={{ opacity: 1 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 28 }}>
          <T tex={'4 + 2 ='} size={130} />
          {f < l(7, 0.1) ? <span style={{ fontSize: 130, fontWeight: 900, color: C.muted }}>?</span> : <span style={{ fontSize: 150, fontWeight: 900, color: OK, display: 'inline-block', transform: `scale(${0.7 + 0.3 * ease(f, l(7, 0.1), 12)})` }}>6</span>}
        </div>
      </Fd>
      <Fd x={960} y={740} s={l(7, 0.5)}><T tex={'1023_4,\\ 1320_4,\\ 2013_4,\\ 2310_4,\\ 3102_4,\\ 3201_4'} size={56} /></Fd>
      <Sequence from={l(7, 0.85)} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
      <Confetti x={960} y={500} start={l(7, 0.85)} seed={6} />
    </AbsoluteFill>
  );
};

// ---------- recap ----------
const RCard: React.FC<{ x: number; start: number; title: string; sub: string; signs: string[] }> = ({ x, start, title, sub, signs }) => (
  <Fd x={x} y={430} s={start}>
    <div style={{ width: 800, height: 480, boxSizing: 'border-box', background: C.card, borderRadius: 32, border: `6px solid ${GREYB}`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 20 }}>
      <Txt size={52} color={C.muted}>divisible by</Txt>
      <T tex={title} size={110} />
      <div style={{ display: 'flex', gap: 14 }}>
        {signs.map((sg, i) => (
          <div key={i} style={{ width: 84, height: 84, borderRadius: 18, border: `5px solid ${sg === '−' ? VIO : GRN}`, background: sg === '−' ? 'rgba(123,97,255,0.14)' : 'rgba(12,194,129,0.16)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900 }}>{sg}</div>
        ))}
      </div>
      <Txt size={56} color={C.ink} weight={900}>{sub}</Txt>
    </div>
  </Fd>
);
const Recap: SceneComponent = ({ scene }) => {
  const l = L(scene);
  return (
    <AbsoluteFill>
      <RCard x={520} start={l(0, 0.3)} title={'b - 1'} sub="digit sum" signs={['+', '+', '+', '+']} />
      <RCard x={1400} start={l(1, 0.15)} title={'b + 1'} sub="alternating sum" signs={['+', '−', '+', '−']} />
      <SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />
    </AbsoluteFill>
  );
};

// ---------- thumbnail ----------
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a">More</span>, <span key="b">Than</span>, <span key="c" style={{ color: VIO }}>50?</span>]}>
    <div style={{ position: 'relative', width: 680, height: 620 }}>
      {[3, 1, 0, 5, 2, 4].map((d, k) => (
        <Tile key={k} d={d} x={52 + k * 106} y={170} size={96} col={k % 2 === 0 ? 'g' : 'p'} />
      ))}
      <div style={{ position: 'absolute', left: 52 + 5 * 106 + 60, top: 190, fontSize: 48, fontWeight: 900, color: C.ink }}>6</div>
      <div style={{ position: 'absolute', left: 340, top: 440, transform: 'translate(-50%, -50%)', background: VIO, color: '#fff', borderRadius: 999, padding: '0 64px', fontSize: 150, fontWeight: 900, lineHeight: '190px', whiteSpace: 'nowrap' }}>÷ 35</div>
    </div>
  </ThumbFrame>
);

const SCENES: Record<string, SceneComponent> = {
  intro: Intro, question: Question, asked: Asked, try1: Try1, 'sol1-five': Sol1Five, 'sol1-seven': Sol1Seven, 'sol1-gap': Sol1Gap,
  'sol1-count': Sol1Count, sol2: Sol2, traps: Traps, variant: Variant, try2: Try2, 'variant-answer': VariantAnswer, recap: Recap,
};
export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;
