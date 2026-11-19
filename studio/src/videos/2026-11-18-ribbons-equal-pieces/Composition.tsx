import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { NUNITO, PACIFICO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Answer, Check, Confetti } from '../../lib/ui';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-11-18-ribbons-equal-pieces';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const VIO = C.violet; // ribbon 1 (first count)
const ORG = '#f59e0b'; // ribbon 2 (second count)
const GRN = C.primary; // kept / goal
const OK = C.green; // answer
const RED = C.red; // traps, "longer piece fits"
const MUTED = C.muted;
const X0 = 240;
const PX = 8; // px per cm on the main layout

const lerp = (a: number, b: number, p: number) => a + (b - a) * p;

// ---------- helpers ----------
const Lbl: React.FC<{ p: [number, number]; text: string; color?: string; size?: number; o?: number; anchor?: 'start' | 'middle' | 'end'; weight?: number }> = ({ p, text, color = C.ink, size = 52, o = 1, anchor = 'middle', weight = 900 }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={weight} fontSize={size} textAnchor={anchor} dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={8} strokeLinejoin="round">
      {text}
    </text>
  );

const Scissors: React.FC<{ x: number; y: number; s?: number; o?: number }> = ({ x, y, s = 1, o = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o} stroke={C.ink} strokeWidth={8} strokeLinecap="round" fill="none">
    <line x1={0} y1={0} x2={74} y2={-19} />
    <line x1={0} y1={0} x2={74} y2={19} />
    <line x1={0} y1={0} x2={-22} y2={-15} />
    <line x1={0} y1={0} x2={-22} y2={15} />
    <circle cx={-38} cy={-24} r={17} stroke={GRN} />
    <circle cx={-38} cy={24} r={17} stroke={GRN} />
  </g>
);

const Brace: React.FC<{ x1: number; x2: number; y: number; color?: string; start: number; end?: number; label?: string; size?: number; up?: boolean }> = ({ x1, x2, y, color = GRN, start, end, label, size = 52, up = false }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (end !== undefined ? fadeTo(f, end, 0, 10) : 1);
  if (o <= 0.001) return null;
  const d = up ? `M ${x1} ${y + 14} V ${y} H ${x2} V ${y + 14}` : `M ${x1} ${y - 14} V ${y} H ${x2} V ${y - 14}`;
  return (
    <g opacity={o}>
      <path d={d} fill="none" stroke={color} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
      {label && <Lbl p={[(x1 + x2) / 2, up ? y - 40 : y + 40]} text={label} color={color === GRN ? C.ink : color} size={size} />}
    </g>
  );
};

type CutSet = { step: number; from: number; to?: number };
/** A ribbon of `cm` centimetres, `scale` px per cm, left end at x0. Cut sets draw in left to right. */
const Ribbon: React.FC<{ y: number; cm: number; color: string; scale?: number; x0?: number; h?: number; o?: number; start?: number; end?: number; cuts?: CutSet[]; label?: string; labelAt?: number; fs?: number; labelUp?: boolean }> = ({
  y, cm, color, scale = PX, x0 = X0, h = 56, o = 1, start = -30, end, cuts = [], label, labelAt = 0, fs = 46, labelUp,
}) => {
  const f = useCurrentFrame();
  const op = ease(f, start, 10) * o * (end !== undefined ? fadeTo(f, end, 0, 10) : 1);
  if (op <= 0.001) return null;
  const w = cm * scale;
  const inside = w >= 300 && cuts.length === 0;
  const lo = ease(f, labelAt, 10);
  return (
    <g opacity={op}>
      <rect x={x0} y={y - h / 2} width={w} height={h} rx={h / 3} fill={color} />
      {cuts.map((cs, ci) =>
        range(Math.max(0, Math.round(cm / cs.step) - 1)).map((k) => {
          const co = ease(f, cs.from + k * 3, 8) * (cs.to !== undefined ? fadeTo(f, cs.to, 0, 10) : 1);
          const cx = x0 + (k + 1) * cs.step * scale;
          return co <= 0.01 ? null : <line key={`${ci}-${k}`} x1={cx} x2={cx} y1={y - h / 2 - 8} y2={y + h / 2 + 8} stroke="#fff" strokeWidth={6} strokeDasharray="9 7" opacity={co} />;
        }),
      )}
      {label && lo > 0.01 && (
        <text x={inside ? x0 + w - 18 : labelUp ? x0 + w : x0 + w + 18} y={labelUp ? y - h / 2 - 34 : y + 2} fontFamily={NUNITO} fontWeight={900} fontSize={fs} fill={inside ? '#fff' : C.ink} stroke={inside ? color : 'none'} strokeWidth={12} strokeLinejoin="round" paintOrder="stroke" textAnchor={inside || labelUp ? 'end' : 'start'} dominantBaseline="central" opacity={lo}>
          {label}
        </text>
      )}
    </g>
  );
};

const TexRow: React.FC<{ x: number; y: number; tex: string; start: number; size?: number; color?: string; end?: number }> = ({ x, y, tex, start, size = 56, color, end }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end !== undefined ? fadeTo(f, end, 0, 10) : 1);
  if (o <= 0.001) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - ease(f, start, 12)) * 16}px)` }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

/** Mixed pieces (Tex, chips, text) on one line, each fading in at its own frame. */
const Parts: React.FC<{ x: number; y: number; items: { start: number; node: React.ReactNode }[]; end?: number; gap?: number }> = ({ x, y, items, end, gap = 16 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap, opacity: end !== undefined ? fadeTo(f, end, 0, 10) : 1 }}>
      {items.map((p, i) => (
        <span key={i} style={{ opacity: ease(f, p.start, 12), transform: `translateY(${(1 - ease(f, p.start, 12)) * 16}px)` }}>
          {p.node}
        </span>
      ))}
    </div>
  );
};

/** A pill, laid out inline. */
const Box: React.FC<{ start: number; color?: string; solid?: boolean; size?: number; pad?: number; end?: number; children: React.ReactNode }> = ({ start, color = C.ink, solid = false, size = 52, pad = 30, end, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ background: solid ? color : C.card, border: `5px solid ${color}`, color: solid ? '#fff' : color, borderRadius: 999, padding: `4px ${pad}px`, fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 6px 20px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', gap: 14, ...fadeUp(f, start, 10), opacity: ease(f, start, 10) * (end !== undefined ? fadeTo(f, end, 0, 10) : 1) }}>
      {children}
    </div>
  );
};
const Chip: React.FC<{ x: number; y: number; start: number; color?: string; solid?: boolean; size?: number; end?: number; children: React.ReactNode }> = ({ x, y, children, ...rest }) => (
  <div style={{ position: 'absolute', left: x, top: y }}>
    <Box {...rest}>{children}</Box>
  </div>
);
const ChipRow: React.FC<{ x: number; y: number; gap?: number; children: React.ReactNode }> = ({ x, y, gap = 30, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap }}>{children}</div>
);

const Chime: React.FC<{ at: number }> = ({ at: a }) => (
  <Sequence from={a} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const XLine: React.FC<{ start: number }> = ({ start }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: -6, top: '50%', height: 8, marginTop: -4, borderRadius: 4, background: RED, width: `calc(${ease(f, start, 10)} * (100% + 12px))` }} />;
};

const tc = (col: string, v: string | number) => `\\textcolor{${col}}{${v}}`;
const pairTex = (a: number, b: number) => `${tc(VIO, a)} + ${tc(ORG, b)}`;

/** One split "a + b", with an optional strike, tag and glow. */
const PairRow: React.FC<{ x: number; y: number; a: number; b: number; start: number; size?: number; end?: number; strike?: number; tag?: { text: string; color: string; start: number }; glow?: number; tagSize?: number }> = ({ x, y, a, b, start, size = 64, end, strike, tag, glow, tagSize = 42 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (end !== undefined ? fadeTo(f, end, 0, 10) : 1);
  if (o <= 0.001) return null;
  const g = glow !== undefined ? ease(f, glow, 10) * (strike !== undefined ? 1 - ease(f, strike, 8) : 1) : 0;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 22, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - ease(f, start, 10)) * 16}px)` }}>
      <span style={{ position: 'relative', padding: '0 14px', borderRadius: 18, background: g > 0.01 ? `rgba(12,194,129,${0.14 * g})` : 'transparent', boxShadow: g > 0.01 ? `0 0 0 ${5 * g}px ${GRN}` : 'none' }}>
        <Tex tex={pairTex(a, b)} size={size} />
        {strike !== undefined && <XLine start={strike} />}
      </span>
      {tag && <span style={{ fontSize: tagSize, fontWeight: 900, color: tag.color, opacity: ease(f, tag.start, 10) }}>{tag.text}</span>}
    </div>
  );
};

// ---------- choice row + question card ----------
const CHOICES = ['30', '60', '90', '120', '150'];
const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number; pulse?: (i: number) => number; size?: number; o?: number }> = ({ x, y, start, pulse, size = 56, o = 1 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18, opacity: o }}>
      {CHOICES.map((v, i) => {
        const on = pulse ? Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulse(i)) / 26))) : 0;
        return (
          <div key={v} style={{ ...fadeUp(f, start(i), 10), background: C.card, borderRadius: 18, padding: '6px 22px', display: 'flex', alignItems: 'center', boxShadow: on > 0.05 ? `0 0 0 ${5 * on}px ${VIO}` : '0 4px 14px rgba(30,40,80,0.07)', transform: `scale(${1 + 0.07 * on})` }}>
            <span style={{ color: MUTED, fontSize: 36, fontWeight: 800, marginRight: 12 }}>{'ABCDE'[i]}</span>
            <Tex tex={v} size={size} />
          </div>
        );
      })}
    </div>
  );
};

const ColMark: React.FC<{ on: number; bg: string; children: React.ReactNode }> = ({ on, bg, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 18);
  return (
    <span style={{ backgroundImage: `linear-gradient(${bg}, ${bg})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 4px', fontWeight: p > 0 ? 800 : 600 }}>{children}</span>
  );
};

const QCard: React.FC<{ x: number; y: number; w: number; size?: number; start?: number; o?: number; m?: number[] }> = ({ x, y, w, size = 46, start = 0, o = 1, m = [] }) => {
  const f = useCurrentFrame();
  const mm = (i: number) => m[i] ?? -999;
  const soft = C.primarySoft;
  const redSoft = 'rgba(239, 67, 67, 0.2)';
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 30, padding: '26px 40px', fontSize: size, fontWeight: 600, lineHeight: 1.4, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, start), opacity: ease(f, start, 14) * o }}>
      Two ribbons have a total length of <ColMark on={mm(0)} bg={soft}>180 cm</ColMark>. Both are cut into pieces of{' '}
      <ColMark on={mm(1)} bg={soft}>
        the same whole-number length, <ColMark on={mm(2)} bg={redSoft}>as long as possible</ColMark>, with nothing left over
      </ColMark>
      , giving <ColMark on={mm(3)} bg={soft}>12 pieces in all</ColMark>. The two ribbons differ in length by <ColMark on={mm(4)} bg={soft}>less than 100 cm</ColMark>.{' '}
      <ColMark on={mm(5)} bg={soft}>How much longer is the longer ribbon</ColMark>, in cm?
    </div>
  );
};

// ---------- scenes ----------
const TILE_X = (i: number) => 168 + i * 132;

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const dur = Math.round(scene.lines[0].frames * 0.62);
  const sx = lerp(190, 1420, ease(f, s(0, 0.08), dur));
  const sOut = fadeTo(f, s(0, 0.78), 0, 10);
  return (
    <>
      <Stage>
        <Ribbon y={250} cm={52.5} color={VIO} />
        <Ribbon y={370} cm={127.5} color={ORG} />
        <Scissors x={sx} y={310} s={0.9} o={sOut} />
        {range(12).map((i) => {
          const p = pop(f, s(0, 0.18 + (0.55 * i) / 11), 30);
          if (p <= 0.01) return null;
          return (
            <g key={i} opacity={Math.min(1, p)} transform={`translate(0 ${(1 - Math.min(1, p)) * -70})`}>
              <rect x={TILE_X(i)} y={560} width={120} height={76} rx={16} fill={C.primarySoft} stroke={GRN} strokeWidth={4} />
              <Lbl p={[TILE_X(i) + 60, 598]} text={String(i + 1)} color={MUTED} size={44} weight={800} />
            </g>
          );
        })}
      </Stage>
      <Chip x={740} y={680} start={s(0, 0.86)} color={GRN} size={50}>
        ✓ no scraps
      </Chip>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const p = ease(f, 0, 26);
  const fadeOld = fadeTo(f, 0, 0, 10);
  return (
    <>
      <Stage>
        <Ribbon y={lerp(250, 135, p)} cm={52.5} color={VIO} x0={lerp(240, 820, p)} scale={lerp(8, 6, p)} h={lerp(56, 24, p)} />
        <Ribbon y={lerp(370, 175, p)} cm={127.5} color={ORG} x0={lerp(240, 820, p)} scale={lerp(8, 6, p)} h={lerp(56, 24, p)} />
        <g opacity={fadeOld}>
          {range(12).map((i) => (
            <g key={i}>
              <rect x={TILE_X(i)} y={560} width={120} height={76} rx={16} fill={C.primarySoft} stroke={GRN} strokeWidth={4} />
              <Lbl p={[TILE_X(i) + 60, 598]} text={String(i + 1)} color={MUTED} size={44} weight={800} />
            </g>
          ))}
        </g>
      </Stage>
      <QCard x={120} y={250} w={1680} start={4} m={[s(0, 0.5), s(1, 0.15), s(1, 0.5), s(2, 0.15), s(2, 0.62), s(3, 0.1)]} />
      <ChoiceRow x={120} y={690} start={(i) => 10 + i * 3} pulse={(i) => s(4, 0.3 + 0.13 * i)} />
      <div style={{ position: 'absolute', left: 1360, top: 684, ...fadeUp(f, s(5, 0.05)) }}>
        <span style={{ fontFamily: PACIFICO, fontSize: 84, color: VIO }}>Vantee</span>
      </div>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const p = ease(f, 0, 20);
  const cardO = fadeTo(f, 0, 0, 12);
  return (
    <>
      <Stage>
        <Ribbon y={lerp(135, 260, p)} cm={52.5} color={VIO} x0={lerp(820, 240, p)} scale={lerp(6, 8, p)} h={lerp(24, 56, p)} />
        <Ribbon y={lerp(175, 360, p)} cm={127.5} color={ORG} x0={lerp(820, 240, p)} scale={lerp(6, 8, p)} h={lerp(24, 56, p)} />
        <Brace x1={240 + 52.5 * 8} x2={240 + 127.5 * 8} y={405} start={s(1, 0.1)} label="? cm" size={46} />
      </Stage>
      <QCard x={120} y={250} w={1680} start={-30} o={cardO} />
      <ChipRow x={240} y={500}>
        <Box start={s(0, 0.3)}>180 cm total</Box>
        <Box start={s(0, 0.55)}>12 equal pieces</Box>
        <Box start={s(0, 0.8)}>gap &lt; 100 cm</Box>
      </ChipRow>
      <ChipRow x={240} y={608}>
        <Box start={s(1, 0.1)} color={GRN}>gap = ? cm</Box>
        <Box start={s(1, 0.5)} color={RED}>👁 as long as possible</Box>
      </ChipRow>
      <ChoiceRow x={120} y={735} start={() => -30} size={50} />
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={100} y={170} w={1020} size={42} start={-30} />
    <ChoiceRow x={100} y={690} start={() => 4} size={50} />
    <Countdown scene={scene} seconds={5} x={1500} y={480} tick={TICK} />
  </>
);

// ---- Solution 1: list the splits ----
const Sol1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const tilesO = fadeTo(f, s(2, 0), 0, 12);
  const q = ease(f, s(1, 0.4), 12) * tilesO;
  const col1 = [[1, 11], [2, 10], [3, 9]];
  const col2 = [[4, 8], [5, 7], [6, 6]];
  return (
    <>
      <Stage>
        <g opacity={tilesO}>
          {range(12).map((i) => (
            <g key={i}>
              <rect x={TILE_X(i)} y={620} width={120} height={76} rx={16} fill={C.primarySoft} stroke={GRN} strokeWidth={4} />
              <Lbl p={[TILE_X(i) + 60, 658]} text="15" color={C.ink} size={50} weight={800} o={ease(f, s(1, 0.1 + (0.3 * i) / 11), 8)} />
            </g>
          ))}
        </g>
        <Brace x1={168} x2={1740} y={595} start={s(0, 0.3)} end={s(2, 0)} label="180 cm" up />
        <Lbl p={[TILE_X(6) - 6, 745]} text="?" color={MUTED} size={64} o={q} />
        <line x1={TILE_X(6) - 6} x2={TILE_X(6) - 6} y1={612} y2={706} stroke={MUTED} strokeWidth={6} strokeDasharray="10 8" opacity={q} />
      </Stage>
      <Parts
        x={700}
        y={170}
        items={[
          { start: s(0, 0.5), node: <Tex tex="180 \div 12" size={72} /> },
          { start: s(0, 0.8), node: <Tex tex="= 15" size={72} /> },
        ]}
      />
      <TexRow x={700} y={300} tex={`${tc(VIO, '?')}\\;+\\;${tc(ORG, '?')} = 12`} start={s(1, 0.65)} size={72} />
      {col1.map(([a, b], i) => (
        <PairRow key={a} x={560} y={430 + i * 110} a={a} b={b} start={s(2, [0.35, 0.58, 0.8][i])} size={72} />
      ))}
      {col2.map(([a, b], i) => (
        <PairRow key={a} x={1120} y={430 + i * 110} a={a} b={b} start={s(3, [0.05, 0.38, 0.7][i])} size={72} />
      ))}
    </>
  );
};

const PAIRS: [number, number][] = [[1, 11], [2, 10], [3, 9], [4, 8], [5, 7], [6, 6]];
const R1Y = 330;
const R2Y = 450;

const Sol1Check: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const TX = 1450;
  const tY = (i: number) => 170 + i * 105;
  const bad = (text: string, st: number) => ({ text, color: RED, start: st });
  const fits = ease(f, s(1, 0.45), 10);
  return (
    <>
      <Stage>
        <Ribbon y={R1Y} cm={30} color={VIO} label="30 cm" labelAt={s(0, 0.3)} cuts={[{ step: 15, from: s(0, 0.5), to: s(1, 0.15) }, { step: 30, from: s(1, 0.2) }]} />
        <Ribbon y={R2Y} cm={150} color={ORG} label="150 cm" labelUp labelAt={s(0, 0.3)} cuts={[{ step: 15, from: s(0, 0.5), to: s(1, 0.15) }, { step: 30, from: s(1, 0.2) }]} />
        <g opacity={fits} fill="none" stroke={RED} strokeWidth={7}>
          <rect x={X0 - 6} y={R1Y - 34} width={30 * PX + 12} height={68} rx={16} />
          <rect x={X0 - 6} y={R2Y - 34} width={30 * PX + 12} height={68} rx={16} />
        </g>
        <Lbl p={[X0, 515]} text="30 cm fits both!" color={RED} size={48} anchor="start" o={fits} />
      </Stage>
      <TexRow x={X0} y={600} tex="2 \times 15 = 30" start={s(0, 0.35)} end={s(2, 0.1)} size={60} />
      <TexRow x={X0} y={680} tex="10 \times 15 = 150" start={s(0, 0.65)} end={s(2, 0.1)} size={60} />
      <Chip x={X0} y={600} start={s(2, 0.25)} end={s(5, 0.0)} color={RED} size={48}>
        15 cm: not longest ✗
      </Chip>
      <Chip x={X0} y={600} start={s(5, 0.55)} color={GRN} size={48}>
        15 cm is the longest piece
      </Chip>
      <div style={{ position: 'absolute', left: 160, top: 715, width: 1280, background: C.card, borderRadius: 26, padding: '16px 34px', fontSize: 42, fontWeight: 800, lineHeight: 1.3, borderLeft: `14px solid ${RED}`, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, s(3, 0.15)) }}>
        counts share a factor bigger than 1 → longer pieces fit
      </div>
      {PAIRS.map(([a, b], i) => {
        const base = { key: a, x: TX, y: tY(i), a, b, start: -30, size: 56, tagSize: 32 };
        const only = (st: number) => ({ text: 'share only 1', color: GRN, start: st });
        if (i === 0) return <PairRow {...base} glow={s(5, 0.1)} tag={only(s(5, 0.12))} />;
        if (i === 1) return <PairRow {...base} glow={s(0, 0.05)} strike={s(4, 0.05)} tag={bad('share 2', s(2, 0.7))} />;
        if (i === 2) return <PairRow {...base} strike={s(4, 0.25)} tag={bad('share 3', s(4, 0.12))} />;
        if (i === 3) return <PairRow {...base} strike={s(4, 0.5)} tag={bad('share 4', s(4, 0.4))} />;
        if (i === 4) return <PairRow {...base} glow={s(5, 0.4)} tag={only(s(5, 0.42))} />;
        return <PairRow {...base} strike={s(4, 0.78)} tag={bad('share 6', s(4, 0.68))} />;
      })}
    </>
  );
};

const Sol1Limit: SceneComponent = ({ scene }) => {
  const s = (i: number, t: number) => at(scene, i, t);
  const e1 = s(2, 0.0);
  const ans = s(3, 0.8);
  return (
    <>
      <Stage>
        <Ribbon y={R1Y} cm={15} color={VIO} label="15 cm" labelAt={s(0, 0.15)} end={e1} cuts={[{ step: 15, from: s(0, 0.1) }]} />
        <Ribbon y={R2Y} cm={165} color={ORG} label="165 cm" labelAt={s(0, 0.4)} end={e1} cuts={[{ step: 15, from: s(0, 0.1) }]} />
        <Brace x1={X0 + 15 * PX} x2={X0 + 165 * PX} y={495} start={s(0, 0.65)} end={e1} label="165 − 15 = 150" />
        <Ribbon y={R1Y} cm={75} color={VIO} label="75 cm" labelAt={s(2, 0.05)} start={e1} cuts={[{ step: 15, from: e1 + 6 }]} />
        <Ribbon y={R2Y} cm={105} color={ORG} label="105 cm" labelAt={s(2, 0.05)} start={e1} cuts={[{ step: 15, from: e1 + 6 }]} />
        <Brace x1={X0 + 75 * PX} x2={X0 + 105 * PX} y={495} start={s(3, 0.1)} />
        <Confetti x={1560} y={570} start={ans} seed={7} />
      </Stage>
      <TexRow x={X0} y={620} tex="1 \text{ piece} = 15 \text{ cm}" start={s(0, 0.1)} end={e1} size={56} />
      <TexRow x={X0} y={700} tex="11 \times 15 = 165" start={s(0, 0.4)} end={e1} size={56} />
      <TexRow x={900} y={650} tex="150 \not< 100" start={s(1, 0.15)} end={e1} size={72} color={RED} />
      <PairRow x={1400} y={170} a={1} b={11} start={s(0, 0.1)} end={e1} size={64} strike={s(1, 0.3)} tag={{ text: '✗', color: RED, start: s(1, 0.3) }} />
      <PairRow x={1400} y={170} a={5} b={7} start={e1} size={64} glow={e1 + 4} />
      <TexRow x={X0} y={580} tex="5 \times 15 = 75" start={s(2, 0.15)} end={s(3, 0.05)} size={56} />
      <TexRow x={X0} y={650} tex="7 \times 15 = 105" start={s(2, 0.42)} end={s(3, 0.05)} size={56} />
      <Parts x={X0} y={720} end={s(3, 0.05)} items={[{ start: s(2, 0.72), node: <Tex tex="75 + 105 = 180" size={56} /> }, { start: s(2, 0.8), node: <span style={{ color: OK, fontSize: 56, fontWeight: 900 }}>✓</span> }]} />
      <TexRow x={X0} y={600} tex="105 - 75 = 30" start={s(3, 0.22)} size={72} color={C.ink} />
      <Answer x={1560} y={570} value="30" start={ans} chime={CHIME} />
      <Chip x={1400} y={720} start={ans} color={OK} solid size={48}>
        cm · Choice A
      </Chip>
    </>
  );
};

// ---- Solution 2: odd pairs ----
const Opt: React.FC<{ x: number; y: number; text: string; start: number; strike?: number; good?: number; tag?: { text: string; start: number } }> = ({ x, y, text, start, strike, good, tag }) => {
  const f = useCurrentFrame();
  const g = good !== undefined ? ease(f, good, 10) : 0;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 24, whiteSpace: 'nowrap', ...fadeUp(f, start, 10) }}>
      <span style={{ position: 'relative', background: g > 0.01 ? `rgba(12,194,129,${0.16 * g})` : C.card, border: `5px solid ${MUTED}`, borderRadius: 999, padding: '4px 30px', fontSize: 52, fontWeight: 900, boxShadow: g > 0.01 ? `0 0 0 ${6 * g}px ${GRN}` : 'none' }}>
        {text}
        {strike !== undefined && <XLine start={strike} />}
      </span>
      {tag && <span style={{ fontSize: 46, fontWeight: 900, color: RED, opacity: ease(f, tag.start, 10) }}>{tag.text}</span>}
    </div>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const s = (i: number, t: number) => at(scene, i, t);
  const RY = [240, 430, 620];
  const small = (txt: string, color = MUTED) => <span style={{ fontSize: 40, fontWeight: 800, color }}>{txt}</span>;
  return (
    <>
      <Chip x={140} y={150} start={s(0, 0.2)} color={GRN} size={46}>
        faster: odd pairs
      </Chip>
      <TexRow x={140} y={260} tex={`${tc(VIO, '?')}\\;+\\;${tc(ORG, '?')} = 12`} start={s(1, 0.1)} size={64} />
      <Chip x={560} y={262} start={s(1, 0.25)} color={MUTED} size={42}>
        12 is even
      </Chip>
      <Opt x={140} y={420} text="even + even" start={s(1, 0.7)} strike={s(2, 0.1)} tag={{ text: 'share 2', start: s(2, 0.15) }} />
      <Opt x={140} y={530} text="odd + odd" start={s(1, 0.8)} good={s(2, 0.6)} />
      <div style={{ position: 'absolute', left: 140, top: 660, width: 760, background: C.card, borderRadius: 26, padding: '16px 30px', fontSize: 44, fontWeight: 800, lineHeight: 1.3, borderLeft: `14px solid ${GRN}`, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', opacity: ease(useCurrentFrame(), s(6, 0.55), 12), transform: `translateY(${(1 - ease(useCurrentFrame(), s(6, 0.55), 12)) * 20}px)` }}>
        counts add to an even number → test only the odd pairs
      </div>
      <PairRow x={960} y={RY[0]} a={1} b={11} start={s(3, 0.2)} />
      <PairRow x={960} y={RY[1]} a={3} b={9} start={s(3, 0.4)} strike={s(3, 0.85)} tag={{ text: 'share 3', color: RED, start: s(3, 0.87) }} />
      <PairRow x={960} y={RY[2]} a={5} b={7} start={s(3, 0.6)} />
      <Parts x={1260} y={RY[0] - 38} items={[{ start: s(4, 0.1), node: <Tex tex="11 - 1 = 10" size={52} /> }, { start: s(4, 0.15), node: small('pieces apart') }]} />
      <Parts x={1260} y={RY[0] + 32} items={[{ start: s(4, 0.45), node: <Tex tex="10 \times 15 = 150" size={52} /> }, { start: s(4, 0.75), node: small('≥ 100 ✗', RED) }]} />
      <Parts x={1260} y={RY[2] - 38} items={[{ start: s(5, 0.1), node: <Tex tex="7 - 5 = 2" size={52} /> }, { start: s(5, 0.15), node: small('pieces apart') }]} />
      <Parts x={1260} y={RY[2] + 32} items={[{ start: s(5, 0.4), node: <Tex tex="2 \times 15 = 30" size={52} /> }, { start: s(5, 0.8), node: small('30 again ✓', OK) }]} />
    </>
  );
};

// ---- Common traps ----
type TrapProps = {
  start: number;
  end?: number;
  choice: string;
  value: string;
  pair: [number, number];
  a: number;
  b: number;
  ribAt: number;
  diffAt: number;
  diffTex: string;
  cuts?: { step: number; from: number };
  counts?: { tex: string; start: number };
  tag?: { text: string; color: string; start: number };
  tagRow?: number;
};
const TrapCard: React.FC<TrapProps> = ({ start, end, choice, value, pair, a, b, ribAt, diffAt, diffTex, cuts, counts, tag, tagRow = 560 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end !== undefined ? fadeTo(f, end, 0, 10) : 1);
  if (o <= 0.001) return null;
  const cs = cuts ? [{ step: cuts.step, from: cuts.from }] : [];
  const lab = (n: number) => `${n} cm`;
  const RX = 260;
  const SC = 6;
  return (
    <>
      <div style={{ position: 'absolute', left: 140, top: 150, width: 1640, height: 640, borderRadius: 34, border: `8px solid ${RED}`, background: C.card, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', opacity: o }} />
      <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: o }}>
        <div style={{ position: 'absolute', left: 190, top: 185 }}>
          <Box start={start} color={RED} solid size={58}>
            {choice} · {value}
          </Box>
        </div>
        <div style={{ position: 'absolute', left: 640, top: 188, opacity: ease(f, start + 4, 10) }}>
          <Tex tex={pairTex(pair[0], pair[1])} size={64} />
        </div>
        <Stage>
          <Ribbon y={350} cm={a} color={VIO} scale={SC} x0={RX} h={52} label={lab(a)} labelAt={ribAt} start={ribAt} cuts={cs} fs={44} />
          <Ribbon y={440} cm={b} color={ORG} scale={SC} x0={RX} h={52} label={lab(b)} labelAt={ribAt} start={ribAt} cuts={cs} fs={44} />
        </Stage>
        <TexRow x={RX} y={tagRow - 5} tex={diffTex} start={diffAt} size={60} />
        {counts && <TexRow x={RX} y={650} tex={counts.tex} start={counts.start} size={56} />}
        {tag && (
          <div style={{ position: 'absolute', left: 1000, top: tagRow, fontSize: 48, fontWeight: 900, color: tag.color, opacity: ease(f, tag.start, 10) }}>{tag.text}</div>
        )}
      </div>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  return (
    <>
      <TrapCard start={0} end={s(1, 0)} choice="E" value="150" pair={[1, 11]} a={15} b={165} ribAt={s(0, 0.25)} diffAt={s(0, 0.5)} diffTex="165 - 15 = 150" tag={{ text: '150 is not < 100 ✗', color: RED, start: s(0, 0.82) }} />
      <TrapCard
        start={s(1, 0)} end={s(3, 0)} choice="D" value="120" pair={[2, 10]} a={30} b={150} ribAt={s(1, 0.2)} diffAt={s(1, 0.55)} diffTex="150 - 30 = 120"
        cuts={{ step: 30, from: s(2, 0.1) }} counts={{ tex: '1 + 5 = 6 \\text{ pieces}', start: s(2, 0.35) }} tag={{ text: '120 is not < 100 ✗', color: RED, start: s(2, 0.78) }}
      />
      <TrapCard
        start={s(3, 0)} end={s(5, 0)} choice="C" value="90" pair={[3, 9]} a={45} b={135} ribAt={s(3, 0.25)} diffAt={s(3, 0.55)} diffTex="135 - 45 = 90"
        cuts={{ step: 45, from: s(4, 0.2) }} counts={{ tex: '1 + 3 = 4 \\text{ pieces}', start: s(4, 0.6) }} tag={{ text: '90 < 100 ✓', color: OK, start: s(4, 0.05) }}
      />
      <TrapCard
        start={s(5, 0)} end={s(7, 0)} choice="B" value="60" pair={[4, 8]} a={60} b={120} ribAt={s(5, 0.25)} diffAt={s(5, 0.55)} diffTex="120 - 60 = 60"
        cuts={{ step: 60, from: s(6, 0.1) }} counts={{ tex: '1 + 2 = 3 \\text{ pieces}', start: s(6, 0.5) }} tag={{ text: 'not 12 ✗', color: RED, start: s(6, 0.75) }}
      />
      <div style={{ position: 'absolute', left: 260, top: 300, width: 1400, background: C.card, borderRadius: 34, padding: '40px 56px', fontSize: 62, fontWeight: 900, lineHeight: 1.3, textAlign: 'center', borderLeft: `18px solid ${GRN}`, boxShadow: '0 8px 30px rgba(30,40,80,0.08)', ...fadeUp(f, s(7, 0.1)) }}>
        Found the piece size? Check that no longer piece fits both.
      </div>
    </>
  );
};

// ---- Variant ----
const VariantCard: React.FC<{ ox: number; s: (i: number, t: number) => number; shown?: boolean }> = ({ ox, s, shown }) => {
  const k = (v: number) => (shown ? -30 : v);
  return (
    <>
      <Stage>
        <Ribbon y={230} cm={40} color={VIO} x0={240 + ox} start={k(4)} />
        <Ribbon y={310} cm={100} color={ORG} x0={240 + ox} start={k(4)} />
      </Stage>
      <ChipRow x={240 + ox} y={420}>
        <Box start={k(s(0, 0.35))}>168 cm total</Box>
        <Box start={k(s(0, 0.7))}>14 equal pieces</Box>
      </ChipRow>
      <ChipRow x={240 + ox} y={535}>
        <Box start={k(s(0, 0.88))} color={MUTED}>same cutting rules</Box>
      </ChipRow>
      <ChipRow x={240 + ox} y={650}>
        <Box start={k(s(1, 0.3))} color={GRN}>gap &lt; 60 cm</Box>
        <Box start={k(s(1, 0.65))} color={GRN}>how much longer?</Box>
      </ChipRow>
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => <VariantCard ox={360} s={(i, t) => at(scene, i, t)} />;

const Try2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const ox = lerp(360, 0, ease(f, 0, 18));
  return (
    <>
      <VariantCard ox={ox} s={(i, t) => at(scene, i, t)} shown />
      <Countdown scene={scene} seconds={5} x={1500} y={480} tick={TICK} />
    </>
  );
};

const VAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const out = s(4, 0.3);
  const ans = s(4, 0.88);
  const RY = [390, 480, 570, 660];
  const pairs: [number, number][] = [[1, 13], [3, 11], [5, 9], [7, 7]];
  const diffs = ['13 - 1 = 12', '11 - 3 = 8', '9 - 5 = 4'];
  const prods = ['12 \\times 12 = 144', '8 \\times 12 = 96', '4 \\times 12 = 48'];
  const small = (txt: string, color: string) => <span style={{ fontSize: 40, fontWeight: 900, color }}>{txt}</span>;
  return (
    <>
      <Stage>
        <Ribbon y={R1Y} cm={60} color={VIO} label="60 cm" labelAt={s(4, 0.45)} start={out} cuts={[{ step: 12, from: out + 6 }]} />
        <Ribbon y={R2Y} cm={108} color={ORG} label="108 cm" labelAt={s(4, 0.45)} start={out} cuts={[{ step: 12, from: out + 6 }]} />
        <Brace x1={X0 + 60 * PX} x2={X0 + 108 * PX} y={495} start={s(4, 0.82)} label="48" />
        <Confetti x={1560} y={570} start={ans} seed={11} />
      </Stage>
      <TexRow x={200} y={160} tex="168 \div 14 = 12" start={s(0, 0.3)} end={out} size={72} />
      <Chip x={900} y={168} start={s(0, 0.75)} end={out} color={GRN} size={48}>
        12 cm pieces
      </Chip>
      <Chip x={200} y={270} start={s(1, 0.15)} end={out} color={MUTED} size={46}>
        14 is even → odd pairs
      </Chip>
      {pairs.map(([a, b], i) => {
        const base = { x: 200, y: RY[i], a, b, start: s(1, [0.45, 0.62, 0.78, 0.9][i]), end: out, size: 64 };
        if (i === 3) return <PairRow key={a} {...base} strike={s(2, 0.1)} tag={{ text: 'share 7', color: RED, start: s(2, 0.12) }} />;
        return <PairRow key={a} {...base} tag={{ text: 'share only 1', color: GRN, start: s(2, 0.5 + i * 0.08) }} />;
      })}
      {diffs.map((d, i) => (
        <TexRow key={d} x={760} y={RY[i] + 4} tex={d} start={s(3, 0.15 + i * 0.1)} end={out} size={52} />
      ))}
      {prods.map((d, i) => (
        <TexRow key={d} x={1130} y={RY[i] + 4} tex={d} start={s(3, 0.55 + i * 0.15)} end={out} size={52} />
      ))}
      <div style={{ position: 'absolute', left: 1590, top: RY[0] + 12, fontSize: 40, fontWeight: 900, color: RED, opacity: ease(f, s(4, 0.02), 8) * fadeTo(f, out, 0, 10), whiteSpace: 'nowrap' }}>not &lt; 60</div>
      <div style={{ position: 'absolute', left: 1590, top: RY[1] + 12, fontSize: 40, fontWeight: 900, color: RED, opacity: ease(f, s(4, 0.06), 8) * fadeTo(f, out, 0, 10), whiteSpace: 'nowrap' }}>not &lt; 60</div>
      <Parts x={1590} y={RY[2] + 12} end={out} items={[{ start: s(4, 0.1), node: small('< 60 ✓', OK) }]} />
      <TexRow x={X0} y={580} tex="5 \times 12 = 60" start={s(4, 0.5)} size={56} />
      <TexRow x={X0} y={660} tex="9 \times 12 = 108" start={s(4, 0.62)} size={56} />
      <Answer x={1560} y={570} value="48" start={ans} chime={CHIME} />
      <Chip x={1500} y={720} start={ans} color={OK} solid size={48}>
        cm
      </Chip>
    </>
  );
};

// ---- Recap ----
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const A = 340;
  const B = 430;
  return (
    <>
      <Stage>
        <Ribbon y={A} cm={75} color={VIO} cuts={[{ step: 15, from: s(0, 0.5) }]} start={s(0, 0.15)} />
        <Ribbon y={B} cm={105} color={ORG} cuts={[{ step: 15, from: s(0, 0.55) }]} start={s(0, 0.15)} />
        <Brace x1={X0} x2={X0 + 15 * PX} y={B + 50} start={s(0, 0.45)} up={false} />
        <Lbl p={[X0 + 15 * PX + 20, B + 78]} text="piece size" color={C.ink} size={44} anchor="start" o={ease(f, s(0, 0.45), 10)} />
        <Brace x1={X0} x2={X0 + 105 * PX} y={B + 130} start={s(0, 0.75)} label="count" size={44} />
      </Stage>
      <TexRow x={300} y={170} tex="\text{ribbon} = \text{piece size} \times \text{count}" start={s(0, 0.2)} size={64} />
      <Check x={240} y={700} start={s(1, 0.15)}>counts share no factor bigger than 1</Check>
      <Check x={240} y={770} start={s(1, 0.6)}>check the limit</Check>
      <SignOff start={at(scene, 2, 0.1)} text="Happy snipping!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  sol1: Sol1,
  'sol1-check': Sol1Check,
  'sol1-limit': Sol1Limit,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, poster.jpg): two ribbons of unequal length, scissors, the gap. No answer, no cuts, no choices.
const TChip: React.FC<{ x: number; y: number; w: number; text: string; color: string }> = ({ x, y, w, text, color }) => (
  <g>
    <rect x={x} y={y} width={w} height={70} rx={35} fill={C.card} stroke={color} strokeWidth={6} />
    <text x={x + w / 2} y={y + 37} fontFamily={NUNITO} fontWeight={900} fontSize={42} fill={color} textAnchor="middle" dominantBaseline="central">
      {text}
    </text>
  </g>
);
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['How Much', <span key="l" style={{ color: VIO }}>Longer?</span>]}>
    <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
      <TChip x={40} y={20} w={340} text="180 cm total" color={C.ink} />
      <rect x={40} y={150} width={250} height={84} rx={28} fill={VIO} />
      <rect x={40} y={340} width={600} height={84} rx={28} fill={ORG} />
      <Scissors x={430} y={287} s={1.0} />
      <path d="M 290 458 V 480 H 640 V 458" fill="none" stroke={GRN} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
      <text x={490} y={540} fontFamily={NUNITO} fontWeight={900} fontSize={76} fill={C.ink} textAnchor="middle" dominantBaseline="central">
        ? cm
      </text>
      <TChip x={40} y={585} w={470} text="12 equal pieces" color={GRN} />
    </svg>
  </ThumbFrame>
);

export type { Scene };
