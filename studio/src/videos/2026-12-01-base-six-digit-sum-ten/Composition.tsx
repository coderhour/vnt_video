import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, pop, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti, Mark } from '../../lib/ui';

export const SLUG = '2026-12-01-base-six-digit-sum-ten';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GRN = '#0cc281'; // even
const VIO = '#7b61ff'; // odd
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
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, calc(-50% + ${rise}px))`, opacity: p, whiteSpace: 'nowrap', ...style }}>{children}</div>
  );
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
const Pill: React.FC<{ bg: string; size?: number; outline?: boolean; style?: React.CSSProperties; children: React.ReactNode }> = ({ bg, size = 50, outline, style, children }) => (
  <div style={{ background: outline ? 'transparent' : bg, color: outline ? bg : '#fff', border: outline ? `5px solid ${bg}` : undefined, borderRadius: 999, padding: '8px 36px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', ...style }}>{children}</div>
);
const Ck: React.FC<{ size?: number; color?: string; stroke?: string }> = ({ size = 70, color = OK, stroke = '#fff' }) => (
  <svg width={size} height={size} viewBox="0 0 54 54">
    <circle cx={27} cy={27} r={27} fill={color} />
    <path d="M15 28 L24 37 L40 19" stroke={stroke} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
const Box: React.FC<{ w: number; h: number; border?: string; bg?: string; style?: React.CSSProperties; children?: React.ReactNode }> = ({ w, h, border = GREYB, bg = C.card, style, children }) => (
  <div style={{ width: w, height: h, boxSizing: 'border-box', background: bg, borderRadius: 26, border: `6px solid ${border}`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', ...style }}>{children}</div>
);

type Col = 'n' | 'g' | 'p';
const TS: Record<Col, { bg: string; bd: string }> = {
  n: { bg: '#fff', bd: GREYB },
  g: { bg: 'rgba(12,194,129,0.16)', bd: GRN },
  p: { bg: 'rgba(123,97,255,0.14)', bd: VIO },
};
const Tile: React.FC<{ d: string | number; x: number; y: number; size?: number; col?: Col; style?: React.CSSProperties }> = ({ d, x, y, size = 170, col = 'n', style }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: size, height: size, transform: 'translate(-50%,-50%)', boxSizing: 'border-box', borderRadius: size * 0.18, background: TS[col].bg, border: `${Math.max(4, size * 0.04)}px solid ${TS[col].bd}`, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.6, fontWeight: 900, color: C.ink, ...style }}>
    {d}
  </div>
);

// ---------- digit strip: tiles at x = 960 + (k - 1.5) * 194 ----------
const PITCH = 194;
const tx = (k: number) => (k - 1.5) * PITCH;
const PV6 = ['216', '36', '6', '1'];
const Strip: React.FC<{ digits: (string | number)[]; cy: number; scale?: number; cols?: Col[]; sub?: string; size?: number; start?: number; end?: number; letters?: number; last?: boolean; children?: React.ReactNode }> = ({
  digits, cy, scale = 1, cols, sub = '6', size = 170, start = -99, end = 1e9, letters, last, children,
}) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 12) * (1 - ease(f, end, 10));
  if (p < 0.003) return null;
  return (
    <div style={{ position: 'absolute', left: 960, top: cy, width: 0, height: 0, transform: `scale(${scale})`, transformOrigin: '0 0', opacity: p }}>
      {digits.map((d, k) => <Tile key={k} d={d} x={tx(k)} y={0} size={size} col={cols ? cols[k] : 'n'} />)}
      <div style={{ position: 'absolute', left: tx(3) + size / 2 + 20, top: 30, fontSize: 60, fontWeight: 900, color: C.ink }}>{sub}</div>
      {letters !== undefined &&
        [0, 1, 2, 3].map((k) => (
          <Fd key={k} x={tx(k)} y={-size / 2 - 42} s={letters + k * 3}>
            <Txt size={Math.ceil(52 / scale)} color={C.muted} weight={900}>{k === 3 ? (last ? 'last' : '') : 'abc'[k]}</Txt>
          </Fd>
        ))}
      {children}
    </div>
  );
};
const PlaceVals: React.FC<{ y: number; vals?: string[]; starts?: number[]; tint?: (k: number) => boolean; tintAt?: number; end?: number }> = ({ y, vals = PV6, starts = [-99, -99, -99, -99], tint, tintAt = 0, end }) => {
  const f = useCurrentFrame();
  return (
    <>
      {vals.map((v, k) => {
        const t = tint?.(k) ? ease(f, tintAt, 12) : 0;
        return (
          <Fd key={k} x={960 + tx(k)} y={y} s={starts[k]} e={end}>
            <div style={{ fontSize: 56, fontWeight: 800, color: C.ink, padding: '0 14px', borderRadius: 14, background: t > 0 ? `rgba(12,194,129,${0.18 * t})` : 'transparent', border: t > 0 ? `4px solid rgba(12,194,129,${t})` : '4px solid transparent' }}>{v}</div>
          </Fd>
        );
      })}
    </>
  );
};

// ---------- question card + choices ----------
const CHOICES = ['21', '36', '73', '104', '146'];
const Chips: React.FC<{ cx: number; y: number; starts: number[]; lit?: number; litAt?: number; size?: number; scale?: number }> = ({ cx, y, starts, lit, litAt = 0, size = 60 }) => {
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
  const s = 50;
  return (
    <div style={{ position: 'absolute', left: 110, top: y, width: 1700, boxSizing: 'border-box', opacity: p, background: C.card, borderRadius: 28, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', padding: '22px 40px', textAlign: 'center', fontSize: s, fontWeight: 600, lineHeight: 1.45 }}>
      {header && <div style={{ position: 'absolute', left: 40, top: -24, background: VIO, color: '#fff', borderRadius: 999, padding: '2px 24px', fontSize: 32, fontWeight: 800 }}>AMC 10-style</div>}
      How many positive integers <Mark on={m1}>less than <Tex tex={'6^4 = 1296'} size={s + 4} /></Mark> have <Mark on={m2}>base-<Tex tex={'6'} size={s + 4} /> digits that add up to <Tex tex={'10'} size={s + 4} /></Mark> and are <Mark on={m3}>divisible by <Tex tex={'10'} size={s + 4} /></Mark>?
    </div>
  );
};
const VCard: React.FC<{ y: number; start?: number; m1?: number; m2?: number; m3?: number }> = ({ y, start = -99, m1 = 1e9, m2 = 1e9, m3 = 1e9 }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 12);
  if (p < 0.003) return null;
  const s = 54;
  return (
    <div style={{ position: 'absolute', left: 110, top: y, width: 1700, boxSizing: 'border-box', opacity: p, background: C.card, borderRadius: 28, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', padding: '22px 40px', textAlign: 'center', fontSize: s, fontWeight: 600, lineHeight: 1.45 }}>
      How many positive integers <Mark on={m1}>less than <Tex tex={'4^4 = 256'} size={s + 4} /></Mark> have <Mark on={m2}>base-<Tex tex={'4'} size={s + 4} /> digits that add up to <Tex tex={'6'} size={s + 4} /></Mark> and are <Mark on={m3}>divisible by <Tex tex={'6'} size={s + 4} /></Mark>?
    </div>
  );
};

const PauseCountdown: React.FC<{ scene: Scene; y: number }> = ({ scene, y }) => (
  <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.66)', transformOrigin: `960px ${y}px` }}>
    <Countdown scene={scene} seconds={5} x={960} y={y} tick={TICK} />
  </div>
);

// ---------- guess buttons ----------
const GuessBtns: React.FC<{ y: number; s: number; e?: number; lit?: number; w?: number; cxL?: number; cxR?: number }> = ({ y, s, e, lit, w = 400, cxL = 640, cxR = 1280 }) => {
  const f = useCurrentFrame();
  const l = lit === undefined ? 0 : ease(f, lit, 12);
  return (
    <>
      <Fd x={cxL} y={y} s={s} e={e}>
        <Box w={w} h={90} border={GRN} bg={l > 0.2 ? 'rgba(12,194,129,0.2)' : '#fff'} style={{ fontSize: 52, fontWeight: 900, color: C.ink }}>more even</Box>
      </Fd>
      <Fd x={cxR} y={y} s={s + 4} e={e}>
        <Box w={w} h={90} border={VIO} bg={l > 0.2 ? 'rgba(123,97,255,0.2)' : '#fff'} style={{ fontSize: 52, fontWeight: 900, color: C.ink }}>more odd</Box>
      </Fd>
    </>
  );
};

// ---------- intro ----------
const INTRO_STATES = [[2, 3, 4, 1], [5, 5, 0, 0], [1, 3, 2, 4], [0, 0, 5, 5], [2, 3, 4, 1]];
const Intro: SceneComponent = ({ scene }) => {
  const l = L(scene);
  const f = useCurrentFrame();
  const times = [0, 0.18, 0.42, 0.66, 0.88].map((t) => l(0, t));
  let si = 0;
  times.forEach((t, i) => { if (f >= t) si = i; });
  const d = INTRO_STATES[si];
  return (
    <AbsoluteFill>
      <Strip digits={d} cy={330}>
        <Fd x={0} y={200}>
          <Txt size={56} color={C.ink}>{d.join(' + ')} = 10</Txt>
        </Fd>
      </Strip>
      <GuessBtns y={660} s={l(0, 0.55)} w={460} cxL={700} cxR={1220} />
      <Fd x={960} y={790} s={l(1, 0.3)}><Pill bg={VIO} size={56}>Guess now!</Pill></Fd>
    </AbsoluteFill>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const l = L(scene);
  return (
    <AbsoluteFill>
      <Strip digits={[2, 3, 4, 1]} cy={150} scale={0.6} />
      <QCard y={290} start={l(0, 0.05)} m1={l(0, 0.55)} m2={l(1, 0.25)} m3={l(1, 0.75)} />
      <Chips cx={960} y={640} starts={[0.12, 0.3, 0.5, 0.66, 0.8].map((t) => l(2, t))} />
    </AbsoluteFill>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const l = L(scene);
  return (
    <AbsoluteFill>
      <Strip digits={[0, 5, 2, 3]} cy={330}>
        <Fd x={0} y={-180} s={l(0, 0.25)}><Txt size={52} color={C.muted}>at most 4 digits</Txt></Fd>
      </Strip>
      <Fd x={1640} y={330} s={l(0, 0.4)}><T tex={'6^4'} size={110} /></Fd>
      {range(4).map((k) => (
        <Fd key={k} x={960 + tx(k)} y={480} s={l(1, 0.1 + k * 0.08)}><Txt size={52} color={C.muted} weight={900}>0–5</Txt></Fd>
      ))}
      <Fd x={960} y={580} s={l(1, 0.6)}><Txt size={64} color={C.ink} weight={900}>sum = 10</Txt></Fd>
      <Fd x={960} y={700} s={l(2, 0.35)}><Pill bg={VIO} size={54}>divide by 10 (ordinary ten)</Pill></Fd>
    </AbsoluteFill>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <AbsoluteFill>
    <QCard y={120} header={false} />
    <Chips cx={960} y={415} starts={[-99, -99, -99, -99, -99]} size={52} />
    <PauseCountdown scene={scene} y={650} />
  </AbsoluteFill>
);

// ---------- top "÷10 = ÷5 and even" row ----------
const Div10: React.FC<{ y: number; s: number; tick5?: number; tickEven?: number; free?: number; e?: number }> = ({ y, s, tick5, tickEven, free, e }) => {
  const f = useCurrentFrame();
  const t5 = tick5 !== undefined && f >= tick5;
  const te = tickEven !== undefined && f >= tickEven;
  return (
    <Fd x={960} y={y} s={s} e={e}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 26 }}>
        <T tex={'\\div 10 ='} size={64} />
        <Box w={190} h={92} border={t5 ? OK : VIO} bg={t5 ? 'rgba(33,196,93,0.16)' : '#fff'} style={{ fontSize: 56, fontWeight: 900, gap: 10 }}>÷ 5 {t5 && <Ck size={44} />}</Box>
        <Txt size={50} color={C.muted} weight={800}>and</Txt>
        <Box w={190} h={92} border={te ? OK : GRN} bg={te ? 'rgba(33,196,93,0.16)' : '#fff'} style={{ fontSize: 56, fontWeight: 900, gap: 10 }}>even {te && <Ck size={44} />}</Box>
        {free !== undefined && f >= free && <Pill bg={OK} size={44} style={{ padding: '2px 26px' }}>free!</Pill>}
      </div>
    </Fd>
  );
};

// ---------- sol1-five ----------
const Sol1Five: SceneComponent = ({ scene }) => {
  const l = L(scene);
  const pvs = [l(1, 0.1), l(1, 0.1), l(1, 0.1), l(1, 0.1)];
  return (
    <AbsoluteFill>
      <Strip digits={[2, 3, 4, 1]} cy={330} />
      <Div10 y={150} s={l(0, 0.35)} tick5={l(4, 0.55)} free={l(4, 0.75)} />
      <PlaceVals y={480} starts={pvs} />
      <G s={-99} e={l(3, 0.15)}>
        <Fd x={960 + tx(2)} y={565} s={l(1, 0.25)}><T tex={'5{+}1'} size={50} /></Fd>
        <Fd x={960 + tx(1)} y={565} s={l(1, 0.65)}><T tex={'35{+}1'} size={50} /></Fd>
        <Fd x={960 + tx(0)} y={565} s={l(2, 0.1)}><T tex={'215{+}1'} size={50} /></Fd>
        <Fd x={960 + tx(3)} y={565} s={l(2, 0.55)}><T tex={'0{+}1'} size={50} /></Fd>
        <Fd x={960} y={650} s={l(2, 0.75)}><Pill bg={OK} size={44} style={{ padding: '4px 30px' }}>each place: a multiple of 5, plus 1</Pill></Fd>
      </G>
      <G s={l(3, 0.2)} e={l(4, 0)}>
        <Fd x={960} y={730} s={l(3, 0.25)}><Txt size={52}><span style={{ color: GRN }}>n ÷ 5</span> → remainder r</Txt></Fd>
        <Fd x={960} y={805} s={l(3, 0.6)}><Txt size={52}><span style={{ color: VIO }}>digit sum ÷ 5</span> → same r</Txt></Fd>
      </G>
      <G s={l(4, 0.2)} e={l(5, 0)}>
        <Fd x={960} y={730} s={l(4, 0.25)}><T tex={'\\text{digit sum} = 10 = 5 \\times 2'} size={64} /></Fd>
      </G>
      <G s={l(5, 0.05)}>
        <Fd x={960} y={575} s={l(5, 0.1)}><T tex={'2341_6 = 2\\cdot 216 + 3 \\cdot 36 + 4\\cdot 6 + 1'} size={56} /></Fd>
        <Fd x={960} y={665} s={l(5, 0.3)}><T tex={'= 432 + 108 + 24 + 1 = 565'} size={60} /></Fd>
        <Fd x={960} y={760} s={l(5, 0.6)}><div style={{ display: 'flex', alignItems: 'center', gap: 22 }}><T tex={'565 \\div 5'} size={64} /><Ck size={64} /></div></Fd>
      </G>
    </AbsoluteFill>
  );
};

// ---------- sol1-even ----------
const Sol1Even: SceneComponent = ({ scene }) => {
  const l = L(scene);
  const f = useCurrentFrame();
  const odd = f >= l(2, 0.1);
  return (
    <AbsoluteFill>
      <Strip digits={[2, 3, 4, 1]} cy={330} cols={['n', 'n', 'n', odd ? 'p' : f >= l(1, 0.1) ? 'g' : 'n']} />
      <Div10 y={150} s={-99} tick5={0} tickEven={l(1, 0.9)} />
      <PlaceVals y={480} starts={[-99, -99, -99, -99]} tint={(k) => k < 3} tintAt={l(0, 0.35)} />
      <Fd x={960 + tx(1)} y={570} s={l(0, 0.5)} e={l(1, 0)}><Pill bg={GRN} size={44} style={{ padding: '2px 26px' }}>multiples of 6 → even</Pill></Fd>
      <Fd x={960 + tx(1)} y={640} s={l(0, 0.8)} e={l(1, 0)}><Txt size={44} color={C.muted}>and the last place is 1</Txt></Fd>
      <G s={l(1, 0.15)} e={l(2, 0)}>
        {[0, 2, 4, 1, 3, 5].map((d, i) => (
          <Fd key={d} x={960 + 40 + (i - 2.5) * 130} y={690} s={l(1, 0.2 + i * 0.07)}>
            <Tile d={d} x={0} y={0} size={104} col={d % 2 === 0 ? 'g' : 'p'} style={{ opacity: d % 2 === 0 ? 1 : 0.5 }} />
          </Fd>
        ))}
        <Fd x={960} y={790} s={l(1, 0.6)}><Txt size={48} color={C.ink}><span style={{ color: GRN }}>even last digit</span> = even number</Txt></Fd>
      </G>
      <G s={l(2, 0.1)}>
        <Fd x={960} y={620} s={l(2, 0.12)}><T tex={'2341_6 = 565'} size={72} /></Fd>
        <Fd x={960} y={730} s={l(2, 0.4)}><Pill bg={RED} size={50}>ends in 1: odd, doesn't count</Pill></Fd>
      </G>
    </AbsoluteFill>
  );
};

// ---------- sol1-split ----------
const CASES = [
  { x: 380, end: '0', sum: 10 },
  { x: 960, end: '2', sum: 8 },
  { x: 1540, end: '4', sum: 6 },
];
const Sol1Split: SceneComponent = ({ scene }) => {
  const l = L(scene);
  const f = useCurrentFrame();
  const mk = ease(f, l(2, 0.3), 14);
  return (
    <AbsoluteFill>
      <Strip digits={[2, 3, 4, 1]} cy={160} scale={0.6} letters={l(0, 0.2)} last />
      {CASES.map((c, i) => (
        <Fd key={i} x={c.x} y={440} s={l(1, 0.12 + i * 0.3)}>
          <Box w={480} h={230} border={GRN} bg="#fff" style={{ flexDirection: 'column', gap: 12 }}>
            <Txt size={50} color={C.muted}>last digit <span style={{ color: GRN }}>{c.end}</span></Txt>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 64, fontWeight: 900 }}>
              <span style={{ display: 'inline-block', padding: '0 12px', borderRadius: 12, border: `5px solid ${i === 0 && mk > 0.3 ? VIO : 'transparent'}`, color: i === 0 && mk > 0.3 ? VIO : C.ink }}>a</span>
              <span style={{ display: 'inline-block', padding: '0 12px', borderRadius: 12, borderBottom: `7px solid ${i === 0 && mk > 0.3 ? GRN : 'transparent'}`, color: C.ink }}>+ b + c</span>
              <span>= {c.sum}</span>
            </div>
          </Box>
        </Fd>
      ))}
      <Fd x={380} y={640} s={l(2, 0.35)}><Txt size={48} color={C.ink}><span style={{ color: VIO }}>fix a</span>, count pairs <span style={{ color: GRN }}>(b, c)</span></Txt></Fd>
    </AbsoluteFill>
  );
};

// ---------- pair table ----------
const WAYS = [1, 2, 3, 4, 5, 6, 5, 4, 3, 2, 1];
const PairTable: React.FC<{ cy: number; scale?: number; starts: number[]; hl?: { from: number; to: number; at: number; end: number; col: string }[]; notes?: boolean }> = ({ cy, scale = 1, starts, hl = [], notes }) => {
  const f = useCurrentFrame();
  const cx = (k: number) => 360 + 120 * k;
  return (
    <div style={{ position: 'absolute', inset: 0, transform: `scale(${scale})`, transformOrigin: `960px ${cy}px` }}>
      <div style={{ position: 'absolute', left: 60, top: cy - 85, width: 240, textAlign: 'right', fontSize: 40, fontWeight: 800, color: C.muted }}>pair sum</div>
      <div style={{ position: 'absolute', left: 60, top: cy + 25, width: 240, textAlign: 'right', fontSize: 40, fontWeight: 800, color: C.muted }}>ways</div>
      {hl.map((h, i) => {
        const p = ease(f, h.at, 10) * (1 - ease(f, h.end, 10));
        if (p < 0.01) return null;
        return <div key={i} style={{ position: 'absolute', left: cx(h.from) - 58, top: cy - 100, width: cx(h.to) - cx(h.from) + 116, height: 210, borderRadius: 22, border: `6px solid ${h.col}`, background: 'rgba(12,194,129,0.07)', opacity: p, boxSizing: 'border-box' }} />;
      })}
      {range(11).map((k) => (
        <div key={k}>
          <div style={{ position: 'absolute', left: cx(k) - 50, top: cy - 90, width: 100, height: 80, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 60, fontWeight: 900, color: VIO }}>{k}</div>
          <Fd x={cx(k)} y={cy + 60} s={starts[k]}>
            <Box w={100} h={92} border={GRN} style={{ fontSize: 60, fontWeight: 900, borderRadius: 18 }}>{WAYS[k]}</Box>
          </Fd>
        </div>
      ))}
      {notes && (
        <>
          <Fd x={cx(0)} y={cy + 170} s={starts[0] + 6}><T tex={'0 + 0'} size={56} /></Fd>
          <Fd x={cx(10)} y={cy + 170} s={starts[10] + 6}><T tex={'5 + 5'} size={56} /></Fd>
        </>
      )}
    </div>
  );
};
const Sol1Pairs: SceneComponent = ({ scene }) => {
  const l = L(scene);
  const starts = range(11).map((k) => (k === 0 ? l(0, 0.55) : k <= 5 ? l(1, 0.2 + (k - 1) * 0.14) : l(2, 0.12 + (k - 6) * 0.14)));
  return (
    <AbsoluteFill>
      <Fd x={960} y={300} s={l(0, 0.05)}><Txt size={56} color={C.ink}>pairs <span style={{ color: GRN }}>(b, c)</span> with digits 0–5: how many make each sum?</Txt></Fd>
      <PairTable cy={520} starts={starts} notes />
    </AbsoluteFill>
  );
};

// ---------- sol1-count ----------
type RowSpec = { label: string; vals: (string | number)[]; starts: number[]; color?: string };
const MiniCard: React.FC<{ x: number; y: number; w: number; h: number; pitch: number; head: React.ReactNode; s: number; rows: RowSpec[]; total: string; totalAt: number }> = ({ x, y, w, h, pitch, head, s, rows, total, totalAt }) => (
  <Fd x={x} y={y + h / 2} s={s}>
    <div style={{ position: 'relative', width: w, height: h, boxSizing: 'border-box', background: C.card, borderRadius: 26, border: `6px solid ${GREYB}`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 10, textAlign: 'center', fontSize: 52, fontWeight: 900 }}>{head}</div>
      {rows.map((r, ri) => (
        <div key={ri}>
          <Fd x={62} y={100 + ri * 66} s={r.starts[0] - 4}><Txt size={38} color={C.muted}>{r.label}</Txt></Fd>
          {r.vals.map((v, c) => (
            <Fd key={c} x={118 + pitch / 2 + c * pitch} y={100 + ri * 66} s={r.starts[c]}>
              <Txt size={50} color={r.color ?? C.ink} weight={900}>{v}</Txt>
            </Fd>
          ))}
        </div>
      ))}
      <Fd x={w / 2} y={h - 50} s={totalAt}><Txt size={62} color={OK} weight={900}>= {total}</Txt></Fd>
    </div>
  </Fd>
);
const SUMS = (a: number) => range(6).map((k) => a - k);
const Sol1Count: SceneComponent = ({ scene }) => {
  const l = L(scene);
  const f = useCurrentFrame();
  const aVals = [0, 1, 2, 3, 4, 5];
  const starts = (li: number, a: number, b: number) => range(6).map((k) => l(li, a + k * ((b - a) / 6)));
  const sumsFor = (n: number) => SUMS(n).map((v) => (n - 0 === v ? v : v));
  const hl = [
    { from: 5, to: 10, at: l(0, 0.5), end: l(2, 0), col: GRN },
    { from: 3, to: 8, at: l(2, 0.15), end: l(3, 0), col: GRN },
    { from: 1, to: 6, at: l(3, 0.15), end: l(4, 0), col: GRN },
  ];
  const pt = [-99, -99, -99, -99, -99, -99, -99, -99, -99, -99, -99];
  const won = f >= l(5, 0.05);
  return (
    <AbsoluteFill>
      <PairTable cy={200} scale={0.7} starts={pt.map((_, k) => -99 + k * 0)} hl={hl} />
      <MiniCard x={380} y={330} w={520} h={360} pitch={62} s={l(0, 0.05)} head={<>sum <span style={{ color: GRN }}>10</span></>} total="21" totalAt={l(1, 0.7)}
        rows={[{ label: 'a', vals: aVals, starts: starts(0, 0.1, 0.45) }, { label: 'sum', vals: sumsFor(10), starts: starts(0, 0.5, 0.95), color: VIO }, { label: 'ways', vals: [1, 2, 3, 4, 5, 6], starts: starts(1, 0.1, 0.7), color: GRN }]} />
      <MiniCard x={960} y={330} w={520} h={360} pitch={62} s={l(2, 0.1)} head={<>sum <span style={{ color: GRN }}>8</span></>} total="27" totalAt={l(2, 0.85)}
        rows={[{ label: 'a', vals: aVals, starts: starts(2, 0.1, 0.2) }, { label: 'sum', vals: sumsFor(8), starts: starts(2, 0.25, 0.4), color: VIO }, { label: 'ways', vals: [3, 4, 5, 6, 5, 4], starts: starts(2, 0.45, 0.85), color: GRN }]} />
      <MiniCard x={1540} y={330} w={520} h={360} pitch={62} s={l(3, 0.1)} head={<>sum <span style={{ color: GRN }}>6</span></>} total="25" totalAt={l(3, 0.88)}
        rows={[{ label: 'a', vals: aVals, starts: starts(3, 0.1, 0.2) }, { label: 'sum', vals: sumsFor(6), starts: starts(3, 0.25, 0.4), color: VIO }, { label: 'ways', vals: [5, 6, 5, 4, 3, 2], starts: starts(3, 0.45, 0.88), color: GRN }]} />
      <Fd x={780} y={775} s={l(4, 0.3)}><T tex={'21 + 27 + 25 = 73'} size={90} color={won ? OK : undefined} /></Fd>
      <Fd x={1560} y={775} s={l(5, 0.05)}>
        <div style={{ transform: `scale(${0.8 + 0.25 * pop(f, l(5, 0.05))})`, display: 'flex', alignItems: 'center', gap: 14, background: OK, color: '#fff', borderRadius: 26, padding: '8px 34px', fontSize: 76, fontWeight: 900, boxShadow: '0 12px 30px rgba(33,196,93,0.4)' }}>
          <span style={{ fontSize: 44, opacity: 0.85 }}>C</span>73 <Ck size={58} color="#fff" stroke={OK} />
        </div>
      </Fd>
      <Sequence from={l(5, 0.93)} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
      <Confetti x={1560} y={740} start={l(5, 0.93)} seed={11} />
    </AbsoluteFill>
  );
};

// ---------- sol2-mirror ----------
const LEFT = [2, 3, 4, 1];
const RIGHT = [3, 2, 1, 4];
const MiniStrip: React.FC<{ digits: number[]; cx: number; cy: number; cols?: Col[]; starts?: number[]; s?: number }> = ({ digits, cx, cy, cols, starts, s = -99 }) => (
  <>
    {digits.map((d, k) => (
      <Fd key={k} x={cx + (k - 1.5) * 140} y={cy} s={starts ? starts[k] : s}>
        <Tile d={d} x={0} y={0} size={120} col={cols ? cols[k] : 'n'} style={{ position: 'relative', transform: 'none', left: 'auto', top: 'auto' }} />
      </Fd>
    ))}
    <Fd x={cx + 2.5 * 140 - 10} y={cy + 28} s={starts ? starts[3] : s}><Txt size={44} color={C.ink} weight={900}>6</Txt></Fd>
  </>
);
const Sol2Mirror: SceneComponent = ({ scene }) => {
  const l = L(scene);
  const f = useCurrentFrame();
  const lastHl = f >= l(3, 0.15);
  const tie = f >= l(4, 0.55);
  const lcols: Col[] = ['n', 'n', 'n', lastHl ? 'p' : 'n'];
  const rcols: Col[] = ['n', 'n', 'n', lastHl ? 'g' : 'n'];
  return (
    <AbsoluteFill>
      <Fd x={960} y={340} s={l(0, 0.4)}><div style={{ width: 6, height: 260, background: `repeating-linear-gradient(${GREYB} 0 16px, transparent 16px 30px)` }} /></Fd>
      <MiniStrip digits={LEFT} cx={600} cy={320} cols={lcols} s={l(1, 0.05)} />
      <MiniStrip digits={RIGHT} cx={1320} cy={320} cols={rcols} starts={[0.4, 0.5, 0.6, 0.7].map((t) => l(1, t))} />
      {RIGHT.map((_, k) => (
        <Fd key={k} x={1320 + (k - 1.5) * 140} y={415} s={l(1, 0.45 + k * 0.1)}><Txt size={48} color={C.muted}>5 − {LEFT[k]}</Txt></Fd>
      ))}
      <Fd x={960} y={520} s={l(2, 0.3)} e={l(4, 0.05)}><T tex={'(5{-}a) + (5{-}b) + (5{-}c) + (5{-}d) = 20 - 10 = 10'} size={52} /></Fd>
      <G s={l(3, 0.2)} e={l(4, 0)}>
        <Fd x={960} y={635} s={l(3, 0.25)}>
          <div style={{ display: 'flex', gap: 56, alignItems: 'center', fontSize: 62, fontWeight: 900 }}>
            {[[0, 5], [2, 3], [4, 1]].map(([a, b], i) => (
              <div key={i} style={{ display: 'flex', gap: 14 }}>
                <span style={{ color: (a % 2 === 0 ? GRN : VIO) }}>{a}</span><span style={{ color: C.muted }}>↔</span><span style={{ color: (b % 2 === 0 ? GRN : VIO) }}>{b}</span>
              </div>
            ))}
          </div>
        </Fd>
      </G>
      <G s={l(4, 0.1)} e={l(5, 0)}>
        <Fd x={960} y={600} s={l(4, 0.15)}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, alignItems: 'center' }}>
            {[['3214', '2341'], ['5500', '0055'], ['1324', '4231']].map(([e, o], i) => (
              <div key={i} style={{ display: 'flex', gap: 30, alignItems: 'center' }}>
                <span style={{ color: GRN }}><T tex={`${e}_6`} size={56} /></span><span style={{ fontSize: 56, color: C.muted, fontWeight: 900 }}>↔</span><span style={{ color: VIO }}><T tex={`${o}_6`} size={56} /></span>
              </div>
            ))}
          </div>
        </Fd>
      </G>
      <GuessBtns y={790} s={l(0, 0.55)} lit={l(4, 0.55)} />
      {tie && <Fd x={960} y={790} s={l(4, 0.55)}><div style={{ transform: `scale(${0.7 + 0.3 * pop(f, l(4, 0.55))})` }}><Pill bg={OK} size={52} style={{ padding: '4px 30px' }}>TIE</Pill></div></Fd>}
      <Fd x={960} y={600} s={l(5, 0.25)}><T tex={'\\text{answer} = \\dfrac{\\text{all numbers with digit sum } 10}{2}'} size={60} /></Fd>
    </AbsoluteFill>
  );
};

// ---------- sol2-total ----------
const SLOTX = (k: number) => 300 + k * 110;
const Slots: React.FC<{ y: number; bars: number[]; s: number; e?: number; grey?: number; start?: number }> = ({ y, bars, s, e, grey = 0 }) => (
  <Fd x={0} y={y} s={s} e={e} style={{ left: 0, transform: 'none' }}>
    <div style={{ position: 'relative' }}>
      {grey > 0 && <div style={{ position: 'absolute', left: SLOTX(0) - 55, top: -62, width: grey * 110, height: 124, border: `6px solid ${RED}`, borderRadius: 22, boxSizing: 'border-box', background: 'rgba(239,67,67,0.07)' }} />}
      {range(13).map((k) => (
        <div key={k} style={{ position: 'absolute', left: SLOTX(k) - 40, top: -50, width: 80, height: 100, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          {bars.includes(k) ? <div style={{ width: 14, height: 100, borderRadius: 7, background: C.ink }} /> : <span style={{ fontSize: 78, color: k < grey ? GREYB : '#f5b800', lineHeight: 1 }}>★</span>}
        </div>
      ))}
    </div>
  </Fd>
);
const Sol2Total: SceneComponent = ({ scene }) => {
  const l = L(scene);
  const f = useCurrentFrame();
  const cfgs = [[2, 6, 11], [1, 5, 9], [3, 7, 8], [4, 10, 12]];
  const ct = [l(1, 0.05), l(1, 0.25), l(1, 0.45), l(1, 0.65)];
  let ci = 0;
  ct.forEach((t, i) => { if (f >= t) ci = i; });
  const bars = cfgs[ci];
  const groups = [[0.5, '2', GRN], [4, '3', VIO], [8.5, '4', GRN], [12, '1', VIO]] as const;
  return (
    <AbsoluteFill>
      <G s={-99} e={l(2, 0.05)}>
        <Slots y={390} bars={bars} s={l(0, 0.3)} />
        {f < l(1, 0) && groups.map(([k, v, c], i) => (
          <Fd key={i} x={SLOTX(k)} y={490} s={l(0, 0.55 + i * 0.08)}><Txt size={60} color={c} weight={900}>{v}</Txt></Fd>
        ))}
      </G>
      <G s={l(2, 0.05)} e={l(4, 0.02)}>
        <Slots y={390} bars={[7, 9, 10]} s={l(2, 0.1)} grey={6} />
        <Fd x={SLOTX(2.5)} y={490} s={l(2, 0.35)}><Txt size={50} color={RED} weight={900}>6+ already</Txt></Fd>
        <Fd x={SLOTX(9)} y={490} s={l(2, 0.6)}><Txt size={50} color={C.ink} weight={900}>4 stars + 3 bars left</Txt></Fd>
      </G>
      <G s={l(4, 0.05)} e={l(5, 0)}>
        <Fd x={960} y={400} s={l(4, 0.1)}><T tex={'6 + 6 = 12 > 10'} size={110} /></Fd>
        <Fd x={960} y={520} s={l(4, 0.5)}><Txt size={54} color={RED} weight={900}>only one digit can be too big</Txt></Fd>
      </G>
      <G s={l(5, 0.05)} e={l(6, 0)}>
        <Fd x={960} y={330} s={l(5, 0.1)}><T tex={'286 - 140 = 146'} size={100} /></Fd>
        <Fd x={960} y={480} s={l(5, 0.62)}><T tex={'146 \\div 2 = 73'} size={110} color={OK} /></Fd>
      </G>
      <G s={-99} e={l(6, 0)}>
        <Fd x={400} y={700} s={l(1, 0.8)}><T tex={'\\binom{13}{3} = 286'} size={72} /></Fd>
        <Fd x={1020} y={700} s={l(3, 0.15)}><T tex={'\\binom{7}{3} = 35'} size={72} /></Fd>
        <Fd x={1540} y={700} s={l(3, 0.55)}><T tex={'35 \\times 4 = 140'} size={72} /></Fd>
        <Fd x={1540} y={780} s={l(3, 0.75)}><Txt size={44} color={C.muted}>4 = which digit is too big</Txt></Fd>
      </G>
      <G s={l(6, 0.1)}>
        <Fd x={960} y={440} s={l(6, 0.12)}>
          <Box w={1500} h={300} border={VIO} style={{ flexDirection: 'column', gap: 14, textAlign: 'center' }}>
            <Txt size={54} color={VIO} weight={900}>Pick it when…</Txt>
            <div style={{ fontSize: 64, fontWeight: 900, lineHeight: 1.25, color: C.ink, whiteSpace: 'normal', padding: '0 40px' }}>a flip swaps the two kinds you count</div>
          </Box>
        </Fd>
      </G>
    </AbsoluteFill>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ x: number; y: number; s: number; letter: string; val: string; children: React.ReactNode }> = ({ x, y, s, letter, val, children }) => (
  <Fd x={x} y={y} s={s}>
    <div style={{ width: 840, height: 300, boxSizing: 'border-box', background: C.card, borderRadius: 28, border: `6px solid ${RED}`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', padding: '16px 34px', display: 'flex', flexDirection: 'column', gap: 8 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
        <span style={{ fontSize: 44, fontWeight: 800, color: C.muted }}>{letter}</span>
        <span style={{ fontSize: 80, fontWeight: 900, color: RED }}>{val}</span>
        <svg width={54} height={54} viewBox="0 0 54 54"><circle cx={27} cy={27} r={27} fill={RED} /><path d="M16 16 L38 38 M38 16 L16 38" stroke="#fff" strokeWidth={6} strokeLinecap="round" /></svg>
      </div>
      {children}
    </div>
  </Fd>
);
const Traps: SceneComponent = ({ scene }) => {
  const l = L(scene);
  return (
    <AbsoluteFill>
      <TrapCard x={500} y={300} s={l(0, 0.1)} letter="A" val="21">
        <Txt size={48}>ends in 0 only</Txt>
        <Fd x={420} y={232} s={l(1, 0.1)}><div style={{ display: 'flex', alignItems: 'center', gap: 10 }}><Txt size={40} color={C.ink}>same count as multiples of 10<sub style={{ fontSize: 26 }}>6</sub> (= 6)</Txt></div></Fd>
        <Fd x={620} y={62} s={l(1, 0.7)}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <Txt size={40} color={C.muted}>also</Txt>
            <Tile d={2} x={0} y={0} size={80} col="g" style={{ position: 'relative', transform: 'none', left: 'auto', top: 'auto' }} />
            <Tile d={4} x={0} y={0} size={80} col="g" style={{ position: 'relative', transform: 'none', left: 'auto', top: 'auto' }} />
          </div>
        </Fd>
      </TrapCard>
      <TrapCard x={1420} y={300} s={l(2, 0.1)} letter="B" val="36">
        <Txt size={48}>multiples of 20, not 10</Txt>
        <Txt size={48} color={RED} weight={900}>too small: 36 &lt; 73</Txt>
      </TrapCard>
      <TrapCard x={500} y={650} s={l(3, 0.1)} letter="D" val="104">
        <T tex={'104 > 146 \\div 2 = 73'} size={56} />
        <Txt size={48} color={RED} weight={900}>the mirror rules it out</Txt>
      </TrapCard>
      <TrapCard x={1420} y={650} s={l(4, 0.1)} letter="E" val="146">
        <T tex={'146 = 286 - 140'} size={56} />
        <Txt size={48} color={RED} weight={900}>even rule forgotten</Txt>
      </TrapCard>
    </AbsoluteFill>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const l = L(scene);
  return (
    <AbsoluteFill>
      <VCard y={330} start={l(0, 0.08)} m1={l(0, 0.5)} m2={l(1, 0.25)} m3={l(1, 0.75)} />
    </AbsoluteFill>
  );
};
const Try2: SceneComponent = ({ scene }) => (
  <AbsoluteFill>
    <VCard y={170} start={-99} m1={-99} m2={-99} m3={-99} />
    <PauseCountdown scene={scene} y={640} />
  </AbsoluteFill>
);

// ---------- variant-answer ----------
const PV4 = ['64', '16', '4', '1'];
const VariantAnswer: SceneComponent = ({ scene }) => {
  const l = L(scene);
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Strip digits={[1, 2, 3, 0]} cy={170} scale={0.7} sub="4" />
      <PlaceVals y={305} vals={PV4} starts={[-99, -99, -99, -99]} />
      <G s={-99} e={l(2, 0)}>
        <Fd x={560} y={430} s={l(0, 0.15)}><T tex={'4 = 3 + 1'} size={68} /></Fd>
        <Fd x={560} y={530} s={l(0, 0.45)}><T tex={'\\text{digit sum } 6 = 3 \\times 2'} size={64} /></Fd>
        <Fd x={1380} y={480} s={l(0, 0.75)}><div style={{ display: 'flex', alignItems: 'center', gap: 20 }}><Ck size={64} /><Txt size={60} color={OK} weight={900}>÷ 3 is free</Txt></div></Fd>
        <G s={l(1, 0.1)}>
          {[0, 2, 1, 3].map((d, i) => (
            <Fd key={d} x={960 + (i - 1.5) * 150} y={700} s={l(1, 0.15 + i * 0.1)}>
              <Tile d={d} x={0} y={0} size={110} col={d % 2 === 0 ? 'g' : 'p'} style={{ position: 'relative', transform: 'none', left: 'auto', top: 'auto', opacity: d % 2 === 0 ? 1 : 0.5 }} />
            </Fd>
          ))}
          <Fd x={960} y={790} s={l(1, 0.5)}><Txt size={48}>last digit: <span style={{ color: GRN }}>0 or 2</span></Txt></Fd>
        </G>
      </G>
      <G s={l(2, 0.02)} e={l(4, 0.05)}>
        <MiniCard x={480} y={360} w={800} h={360} pitch={150} s={l(2, 0.05)} head={<>ends in 0: <T tex={'a+b+c = 6'} size={52} /></>} total="10" totalAt={l(2, 0.82)}
          rows={[{ label: 'a', vals: [0, 1, 2, 3], starts: [0.18, 0.22, 0.26, 0.3].map((t) => l(2, t)) }, { label: 'sum', vals: [6, 5, 4, 3], starts: [0.34, 0.38, 0.42, 0.46].map((t) => l(2, t)), color: VIO }, { label: 'ways', vals: [1, 2, 3, 4], starts: [0.52, 0.6, 0.68, 0.76].map((t) => l(2, t)), color: GRN }]} />
        <MiniCard x={1440} y={360} w={800} h={360} pitch={150} s={l(3, 0.05)} head={<>ends in 2: <T tex={'a+b+c = 4'} size={52} /></>} total="12" totalAt={l(3, 0.85)}
          rows={[{ label: 'a', vals: [0, 1, 2, 3], starts: [0.15, 0.19, 0.23, 0.27].map((t) => l(3, t)) }, { label: 'sum', vals: [4, 3, 2, 1], starts: [0.3, 0.34, 0.38, 0.42].map((t) => l(3, t)), color: VIO }, { label: 'ways', vals: [3, 4, 3, 2], starts: [0.48, 0.58, 0.68, 0.78].map((t) => l(3, t)), color: GRN }]} />
      </G>
      <G s={l(2, 0.02)} e={l(4, 0.05)}>
        <Fd x={300} y={768} s={l(2, 0.05)}><Txt size={48} color={C.muted} weight={800}>base 4 pairs, sum 0–6:</Txt></Fd>
        {[1, 2, 3, 4, 3, 2, 1].map((v, k) => (
          <Fd key={k} x={800 + k * 130} y={768} s={l(2, 0.1 + k * 0.03)}>
            <div style={{ textAlign: 'center' }}><div style={{ fontSize: 40, fontWeight: 800, color: VIO }}>{k}</div><div style={{ fontSize: 60, fontWeight: 900, color: GRN }}>{v}</div></div>
          </Fd>
        ))}
      </G>
      <G s={l(4, 0.05)}>
        <Fd x={960} y={440} s={l(4, 0.08)}><T tex={'10 + 12 = 22'} size={120} color={OK} /></Fd>
        <Fd x={960} y={590} s={l(4, 0.55)}><Txt size={50} color={C.ink} weight={900}>mirror <span style={{ color: VIO }}>3 − d</span>: 44 numbers in all</Txt></Fd>
        <Fd x={960} y={665} s={l(4, 0.68)}><T tex={'44 \\div 2 = 22'} size={84} /></Fd>
        <Fd x={960} y={765} s={l(4, 0.6)}><T tex={'\\binom{9}{3} - 4\\binom{5}{3} = 84 - 40 = 44'} size={56} color={C.muted} /></Fd>
      </G>
      <Sequence from={l(4, 0.97)} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
      {f >= l(4, 0.97) && <Confetti x={960} y={450} start={l(4, 0.97)} seed={5} />}
    </AbsoluteFill>
  );
};

// ---------- recap ----------
const RRow: React.FC<{ y: number; s: number; color: string; children: React.ReactNode }> = ({ y, s, color, children }) => (
  <Fd x={960} y={y} s={s}>
    <Box w={1560} h={170} border={color} style={{ fontSize: 56, fontWeight: 900, gap: 20, padding: '0 30px' }}>{children}</Box>
  </Fd>
);
const Recap: SceneComponent = ({ scene }) => {
  const l = L(scene);
  return (
    <AbsoluteFill>
      <RRow y={240} s={l(0, 0.25)} color={VIO}><span style={{ color: C.muted, fontSize: 44 }}>base 6</span><T tex={'n'} size={64} /> and its <span style={{ color: VIO }}>digit sum</span> leave the same remainder ÷ 5</RRow>
      <RRow y={450} s={l(1, 0.1)} color={GRN}><span style={{ color: C.muted, fontSize: 44 }}>any base b</span> works for <T tex={'b - 1'} size={68} /></RRow>
      <RRow y={660} s={l(1, 0.6)} color={OK}>then sort by the <span style={{ color: GRN }}>last digit</span>, and count</RRow>
      <SignOff start={at(scene, 2, 0.1)} text="Now go try the variant again without me!" />
    </AbsoluteFill>
  );
};

// ---------- thumbnail ----------
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a">More</span>, <span key="b"><span style={{ color: GRN }}>Evens</span></span>, <span key="c">or <span style={{ color: VIO }}>Odds?</span></span>]}>
    <div style={{ position: 'relative', width: 680, height: 620 }}>
      {[0, 1, 2, 3].map((k) => (
        <Tile key={k} d="?" x={80 + k * 150} y={200} size={132} col={k % 2 === 0 ? 'g' : 'p'} />
      ))}
      <div style={{ position: 'absolute', left: 80 + 3 * 150 + 76, top: 215, fontSize: 56, fontWeight: 900, color: C.ink }}>6</div>
      <div style={{ position: 'absolute', left: 340, top: 360, transform: 'translate(-50%, -50%)', fontSize: 84, fontWeight: 900, color: C.ink, whiteSpace: 'nowrap' }}>sum = 10</div>
      <div style={{ position: 'absolute', left: 340, top: 500, transform: 'translate(-50%, -50%)', background: VIO, color: '#fff', borderRadius: 999, padding: '0 64px', fontSize: 120, fontWeight: 900, lineHeight: '160px', whiteSpace: 'nowrap' }}>÷ 10?</div>
    </div>
  </ThumbFrame>
);

const SCENES: Record<string, SceneComponent> = {
  intro: Intro, question: Question, asked: Asked, try1: Try1, 'sol1-five': Sol1Five, 'sol1-even': Sol1Even, 'sol1-split': Sol1Split,
  'sol1-pairs': Sol1Pairs, 'sol1-count': Sol1Count, 'sol2-mirror': Sol2Mirror, 'sol2-total': Sol2Total, traps: Traps, variant: Variant,
  try2: Try2, 'variant-answer': VariantAnswer, recap: Recap,
};
export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;
