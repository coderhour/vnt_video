import { Fragment } from 'react';
import { Easing, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { NUNITO } from '../../lib/fonts';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Answer, Mark, Text } from '../../lib/ui';

export const SLUG = '2026-11-15-consecutive-sum-2025';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const R = String.raw;
const VIO = C.violet; // the top (largest) number, everywhere
const GREEN = C.primary; // blocks / numbers we keep
const GREY = '#b0b0b0'; // blocks we drop
const AMB = C.amber; // too short / too much / not positive
const X0 = 900; // right panel

/** 0→1 at a, back to 0 at b. */
const win = (f: number, a: number, b = 1e6) => ease(f, a, 10) * (1 - ease(f, b, 10));
const col = (c: string, s: string) => R`\textcolor{${c}}{${s}}`;

// ---------- small pieces ----------
type Tone = 'n' | 'top' | 'keep' | 'grey' | 'amber' | 'red' | 'dots';
const TONES: Record<Exclude<Tone, 'dots'>, { bg: string; bd: string; co: string }> = {
  n: { bg: C.card, bd: C.line, co: C.ink },
  top: { bg: VIO, bd: VIO, co: '#fff' },
  keep: { bg: C.primarySoft, bd: GREEN, co: C.ink },
  grey: { bg: C.card, bd: C.line, co: GREY },
  amber: { bg: C.card, bd: AMB, co: AMB },
  red: { bg: '#fdeaea', bd: C.red, co: C.red },
};

type SI = { t: string; tone?: Tone; ring?: boolean; cross?: string; crossAt?: number; s?: number; w?: number; alt?: { t: string; at: number }; toneAt?: { at: number; tone: Tone } };

const stripW = (items: SI[], cw: number, gap: number) => items.reduce((a, it) => a + (it.tone === 'dots' ? 70 : it.w ?? cw), 0) + gap * (items.length - 1);

/** A row of number chips with "+" between them. Never tweens a chip's digits: `alt` swaps the text. */
const Strip: React.FC<{ x?: number; cx?: number; y: number; items: SI[]; size?: number; cw?: number; gap?: number; start?: number; sep?: string; o?: number; crossAll?: { at: number; color: string } }> = ({
  x, cx, y, items, size = 56, cw = 130, gap = 56, start = 0, sep = '+', o = 1, crossAll,
}) => {
  const f = useCurrentFrame();
  const W = stripW(items, cw, gap);
  const left = cx !== undefined ? cx - W / 2 : x ?? 0;
  const h = Math.round(size * 1.3) + 10;
  const ca = crossAll ? ease(f, crossAll.at, 8) : 0;
  return (
    <div style={{ position: 'absolute', left, top: y, display: 'flex', alignItems: 'center', opacity: o, whiteSpace: 'nowrap' }}>
      {items.map((it, i) => {
        const p = ease(f, it.s ?? start, 10);
        const dots = it.tone === 'dots';
        const w = dots ? 70 : it.w ?? cw;
        const tone: Tone = it.toneAt && f >= it.toneAt.at ? it.toneAt.tone : it.tone ?? 'n';
        const text = it.alt && f >= it.alt.at ? it.alt.t : it.t;
        const T = tone === 'dots' ? null : TONES[tone];
        const ca2 = it.cross ? ease(f, it.crossAt ?? 0, 8) : 0;
        return (
          <Fragment key={i}>
            {i > 0 && sep && <div style={{ width: gap, textAlign: 'center', fontSize: size * 0.8, fontWeight: 900, color: C.muted, opacity: p }}>{sep}</div>}
            {i > 0 && !sep && <div style={{ width: gap }} />}
            <div
              style={{
                position: 'relative', width: w, height: h, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 800,
                opacity: p * (tone === 'grey' ? 0.7 : 1), transform: `scale(${0.85 + 0.15 * p})`,
                ...(T ? { background: T.bg, border: `4px solid ${T.bd}`, color: T.co, borderRadius: 18, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' } : { color: C.muted }),
              }}
            >
              {text}
              {it.ring && <div style={{ position: 'absolute', inset: -14, border: `6px solid ${VIO}`, borderRadius: 28 }} />}
              {it.cross && ca2 > 0 && (
                <svg viewBox="0 0 100 100" preserveAspectRatio="none" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: ca2 }}>
                  <line x1={8} y1={12} x2={92} y2={88} stroke={it.cross} strokeWidth={5} strokeLinecap="round" vectorEffect="non-scaling-stroke" />
                  <line x1={92} y1={12} x2={8} y2={88} stroke={it.cross} strokeWidth={5} strokeLinecap="round" vectorEffect="non-scaling-stroke" />
                </svg>
              )}
            </div>
          </Fragment>
        );
      })}
      {crossAll && ca > 0 && (
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" style={{ position: 'absolute', left: -10, top: -10, width: W + 20, height: h + 20, opacity: ca }}>
          <line x1={2} y1={4} x2={98} y2={96} stroke={crossAll.color} strokeWidth={9} strokeLinecap="round" vectorEffect="non-scaling-stroke" />
          <line x1={98} y1={4} x2={2} y2={96} stroke={crossAll.color} strokeWidth={9} strokeLinecap="round" vectorEffect="non-scaling-stroke" />
        </svg>
      )}
    </div>
  );
};

/** Centre x of chip i in a uniform strip. */
const chipX = (left: number, i: number, cw: number, gap: number) => left + i * (cw + gap) + cw / 2;

const Eq: React.FC<{ x?: number; y: number; start: number; tex: string; size?: number; color?: string; end?: React.ReactNode; o?: number; style?: React.CSSProperties }> = ({ x = X0, y, start, tex, size = 56, color = C.ink, end, o = 1, style }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 20, whiteSpace: 'nowrap', ...fadeUp(f, start), ...(o !== 1 && { opacity: ease(f, start, 14) * o }), ...style }}>
      <Tex tex={tex} size={size} color={color} />
      {end}
    </div>
  );
};

const Tag: React.FC<{ x?: number; cx?: number; y: number; start: number; end?: number; color?: string; size?: number; children: React.ReactNode; style?: React.CSSProperties; inline?: boolean }> = ({ x = X0, cx, y, start, end, color = GREEN, size = 44, children, style, inline }) => {
  const f = useCurrentFrame();
  const inner = (
    <div style={{ background: color, color: '#fff', borderRadius: 999, padding: '8px 32px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', opacity: end ? win(f, start, end) : ease(f, start, 12), transform: `translateY(${(1 - ease(f, start, 12)) * 20}px)`, ...style }}>{children}</div>
  );
  if (inline) return inner;
  if (cx !== undefined) return <div style={{ position: 'absolute', left: cx - 1000, width: 2000, top: y, display: 'flex', justifyContent: 'center' }}>{inner}</div>;
  return <div style={{ position: 'absolute', left: x, top: y }}>{inner}</div>;
};

const Card: React.FC<{ x?: number; y: number; w: number; start: number; border?: string; children: React.ReactNode; style?: React.CSSProperties }> = ({ x = X0, y, w, start, border, children, style }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 28, padding: '22px 34px', fontSize: 46, fontWeight: 700, lineHeight: 1.4, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', border: border ? `6px solid ${border}` : undefined, ...fadeUp(f, start), ...style }}>
      {children}
    </div>
  );
};

const VALS = ['45', '64', '65', '67', '1013'];
const ChoiceRow: React.FC<{ x?: number; cx?: number; y: number; size?: number; start: (i: number) => number; win?: { i: number; from: number }; mark?: { i: number; color: string } | null; o?: number }> = ({ x, cx, y, size = 56, start, win: w, mark, o = 1 }) => {
  const f = useCurrentFrame();
  const on = w ? ease(f, w.from, 8) : 0;
  const row = (
    <div style={{ display: 'flex', gap: 20, opacity: o }}>
      {VALS.map((v, i) => {
        const won = w && w.i === i && on > 0;
        const marked = mark && mark.i === i;
        return (
          <div
            key={v}
            style={{
              ...fadeUp(f, start(i), 10),
              background: won ? `rgba(33,196,93,${0.15 * on})` : C.card,
              border: `5px solid ${won ? C.green : marked ? mark!.color : 'transparent'}`,
              borderRadius: 18, padding: '8px 22px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)',
              color: won ? C.green : marked ? mark!.color : C.ink,
              transform: won ? `scale(${1 + 0.08 * on})` : undefined,
              ...(mark && !marked && { opacity: 0.55 * ease(f, start(i), 10) }),
            }}
          >
            <span style={{ color: C.muted, fontSize: size * 0.62, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {v}
          </div>
        );
      })}
    </div>
  );
  if (cx !== undefined) return <div style={{ position: 'absolute', left: cx - 1000, width: 2000, top: y, display: 'flex', justifyContent: 'center' }}>{row}</div>;
  return <div style={{ position: 'absolute', left: x ?? 0, top: y }}>{row}</div>;
};

// ---------- the staircase (Figure B) ----------
const Stairs: React.FC<{ id: string; x0: number; base: number; bw: number; bh: number; n: number; greyTo?: number; greyO?: number; o?: number; labelsO?: number; fill?: string; topColor?: string }> = ({
  id, x0, base, bw, bh, n, greyTo = 0, greyO = 1, o = 1, labelsO = 0, fill = GREEN, topColor = VIO,
}) => {
  const cols = Math.ceil(n - 1e-9);
  if (cols <= 0 || o <= 0) return null;
  return (
    <g opacity={o}>
      <defs>
        <pattern id={id} patternUnits="userSpaceOnUse" x={x0} y={base} width={bw} height={bh}>
          <path d={`M0 0 H${bw}`} stroke={C.bg} strokeWidth={1.2} opacity={0.7} />
        </pattern>
      </defs>
      {range(cols).map((k) => {
        const j = k + 1;
        const h = j * bh * Math.min(1, n - k);
        const grey = j <= greyTo;
        if (grey && greyO <= 0) return null;
        const c = grey ? GREY : j === cols ? topColor : fill;
        return (
          <g key={j} opacity={grey ? greyO : 1}>
            <rect x={x0 + k * bw} y={base - h} width={bw} height={h} fill={c} stroke={C.bg} strokeWidth={Math.min(1.5, bw / 10)} />
            <rect x={x0 + k * bw} y={base - h} width={bw} height={h} fill={`url(#${id})`} />
          </g>
        );
      })}
      {labelsO > 0 &&
        [1, 2, 3].map((j) => (
          <text key={j} x={x0 + (j - 0.5) * bw} y={base - (j * bh) / 2} fill="#fff" opacity={labelsO} fontFamily={NUNITO} fontWeight={900} fontSize={52} textAnchor="middle" dominantBaseline="central">
            {j}
          </text>
        ))}
    </g>
  );
};

// ---------- gauge: total so far vs the target ----------
const Gauge: React.FC<{ x?: number; y: number; w?: number; lo: number; hi: number; val: number; target: number; start: number; end?: number; gapLabel: string; zoom?: boolean }> = ({ x = X0, y, w = 900, lo, hi, val, target, start, end, gapLabel, zoom }) => {
  const f = useCurrentFrame();
  const o = end ? win(f, start, end) : ease(f, start, 10);
  if (o <= 0) return null;
  const p = ease(f, start + 6, 34);
  const v = lo + (val - lo) * p;
  const px = (q: number) => x + ((q - lo) / (hi - lo)) * w;
  const over = val > target;
  const gapA = px(Math.min(val, target));
  const gapB = px(Math.max(val, target));
  const gOn = ease(f, start + 40, 10);
  return (
    <Stage>
      <g opacity={o}>
        <rect x={x} y={y} width={w} height={56} rx={14} fill={C.line} />
        <rect x={x} y={y} width={px(Math.min(v, target)) - x} height={56} rx={14} fill={GREEN} />
        {v > target && <rect x={px(target)} y={y} width={px(v) - px(target)} height={56} fill={AMB} />}
        <text x={x + 24} y={y + 30} fill="#fff" fontFamily={NUNITO} fontWeight={900} fontSize={46} dominantBaseline="central">
          {Math.round(v)}
        </text>
        <line x1={px(target)} y1={y - 22} x2={px(target)} y2={y + 78} stroke={C.ink} strokeWidth={6} />
        <text x={px(target)} y={y - 50} fill={C.ink} fontFamily={NUNITO} fontWeight={900} fontSize={48} textAnchor="middle" dominantBaseline="central">
          2025
        </text>
        <g opacity={gOn}>
          <path d={`M${gapA} ${y + 70} v14 H${gapB} v-14`} stroke={AMB} strokeWidth={6} fill="none" strokeLinejoin="round" />
          <text x={(gapA + gapB) / 2} y={y + 124} fill={AMB} fontFamily={NUNITO} fontWeight={900} fontSize={48} textAnchor="middle" dominantBaseline="central">
            {gapLabel}
          </text>
        </g>
        {zoom && (
          <text x={x} y={y + 124} fill={C.muted} fontFamily={NUNITO} fontWeight={800} fontSize={38} dominantBaseline="central">
            zoomed in
          </text>
        )}
      </g>
      {over && null}
    </Stage>
  );
};

// ---------- the 14-list table ----------
const ROWS: [number, string, string, number][] = [
  [2, '2 × 1', '1012…1013', 1013],
  [3, '3', '674…676', 676],
  [5, '5', '403…407', 407],
  [6, '2 × 3', '335…340', 340],
  [9, '9', '221…229', 229],
  [10, '2 × 5', '198…207', 207],
  [15, '15', '128…142', 142],
  [18, '2 × 9', '104…121', 121],
  [25, '25', '69…93', 93],
  [27, '27', '62…88', 88],
  [30, '2 × 15', '53…82', 82],
  [45, '45', '23…67', 67],
  [50, '2 × 25', '16…65', 65],
  [54, '2 × 27', '11…64', 64],
];
const CW = [120, 190, 300, 130];
const TabRow: React.FC<{ x: number; y: number; r: (typeof ROWS)[number]; start: number; o?: number; border?: string; hi?: number }> = ({ x, y, r, start, o = 1, border, hi = 0 }) => {
  const f = useCurrentFrame();
  const cells = [String(r[0]), r[1], r[2], String(r[3])];
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', height: 62, width: CW.reduce((a, b) => a + b, 0) + 24, boxSizing: 'border-box', paddingLeft: 12, background: C.card, borderRadius: 16, border: `4px solid ${border ?? 'transparent'}`, boxShadow: '0 3px 10px rgba(30,40,80,0.06)', fontSize: 48, fontWeight: 700, whiteSpace: 'nowrap', ...fadeUp(f, start, 10), opacity: ease(f, start, 10) * o }}>
      {cells.map((c, i) => (
        <div key={i} style={{ width: CW[i], fontWeight: i === 0 || i === 3 ? 900 : 700, color: i === 3 ? VIO : border && i < 3 ? border : C.ink, background: i === 3 ? `rgba(123,97,255,${0.14 * hi})` : undefined, borderRadius: 10, textAlign: i === 3 ? 'center' : 'left' }}>
          {c}
        </div>
      ))}
    </div>
  );
};
const TabHead: React.FC<{ x: number; y: number; start: number; o?: number }> = ({ x, y, start, o = 1 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x + 12, top: y, display: 'flex', fontSize: 38, fontWeight: 800, color: C.muted, opacity: ease(f, start, 10) * o }}>
      {['count', 'from d', 'list', 'top'].map((h, i) => (
        <div key={h} style={{ width: CW[i], textAlign: i === 3 ? 'center' : 'left', color: i === 3 ? VIO : C.muted }}>{h}</div>
      ))}
    </div>
  );
};
const TX = [60, 990];
const Table: React.FC<{ start: (i: number) => number; oL?: number; oR?: number; hiAt?: (i: number) => number }> = ({ start, oL = 1, oR = 1, hiAt }) => {
  const f = useCurrentFrame();
  return (
    <>
      <TabHead x={TX[0]} y={150} start={start(0)} o={oL} />
      <TabHead x={TX[1]} y={150} start={start(0)} o={oR} />
      {ROWS.map((r, i) => {
        const side = i < 7 ? 0 : 1;
        return <TabRow key={i} x={TX[side]} y={206 + (i % 7) * 76} r={r} start={start(i)} o={side ? oR : oL} hi={hiAt ? ease(f, hiAt(i), 8) : 0} />;
      })}
    </>
  );
};

const Q1 = 'A list of two or more consecutive positive integers adds up to 2025. What is ';
const QCard: React.FC<{ x: number; y: number; w: number; size: number; markAt?: number }> = ({ x, y, w, size, markAt = 1e6 }) => (
  <Card x={x} y={y} w={w} start={0} style={{ fontSize: size, fontWeight: 600, lineHeight: 1.4, padding: '22px 36px' }}>
    {Q1}
    <Mark on={markAt}>the smallest possible value of the largest number</Mark> in the list?
  </Card>
);

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const top = at(scene, 0, 0.82);
  return (
    <>
      <Text x={960} y={110} w={1920} align="center" size={120} weight={900} style={fadeUp(f, 0)}>
        2025
      </Text>
      <Strip cx={960} y={300} cw={170} start={at(scene, 0, 0.2)} items={[{ t: '1012' }, { t: '1013', toneAt: { at: top, tone: 'top' } }]} />
      <Strip cx={960} y={420} start={at(scene, 0, 0.4)} items={[{ t: '403' }, { t: '404' }, { t: '405' }, { t: '406' }, { t: '407', toneAt: { at: top, tone: 'top' } }]} />
      <Strip cx={960} y={540} start={at(scene, 0, 0.6)} items={[{ t: '221' }, { t: '222' }, { t: '⋯', tone: 'dots' }, { t: '229', toneAt: { at: top, tone: 'top' } }]} />
      <div style={{ position: 'absolute', left: 1500, top: 300, transform: `scale(${pop(f, at(scene, 0, 0.72))})`, transformOrigin: 'left center' }}>
        <div style={{ background: GREEN, color: '#fff', borderRadius: 999, padding: '10px 36px', fontSize: 56, fontWeight: 900 }}>14 ways</div>
      </div>
      <Tag cx={960} y={690} start={at(scene, 0, 0.9)} color={VIO} size={60}>
        smallest top?
      </Tag>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const t = (i: number) => at(scene, 3, [0.1, 0.3, 0.46, 0.62, 0.8][i]);
  return (
    <>
      <QCard x={120} y={130} w={1680} size={56} markAt={at(scene, 2, 0.3)} />
      <Strip cx={960} y={450} size={48} cw={110} gap={50} start={0} items={[{ t: '1012', w: 140 }, { t: '1013', w: 140, tone: 'top' }]} />
      <Strip cx={960} y={540} size={48} cw={110} gap={50} start={0} items={[{ t: '403' }, { t: '404' }, { t: '405' }, { t: '406' }, { t: '407', tone: 'top' }]} />
      <Strip cx={960} y={630} size={48} cw={110} gap={50} start={0} items={[{ t: '221' }, { t: '222' }, { t: '⋯', tone: 'dots' }, { t: '229', tone: 'top' }]} />
      <ChoiceRow cx={960} y={735} size={52} start={t} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Strip x={160} y={150} cw={90} start={at(scene, 0, 0.35)} items={[{ t: '5' }, { t: '6' }, { t: '7' }, { t: '8', tone: 'top' }]} />
      <Tag x={800} y={165} start={at(scene, 0, 0.55)}>
        in a row, no gaps
      </Tag>
      <Strip x={160} y={280} cw={90} start={at(scene, 0, 0.75)} crossAll={{ at: at(scene, 0, 0.9), color: C.red }} items={[{ t: '5' }, { t: '7' }, { t: '8', tone: 'top' }]} />
      <Tag x={720} y={295} start={at(scene, 0, 0.9)} color={C.red}>
        a gap!
      </Tag>
      <div style={{ position: 'absolute', left: 160, top: 410, ...fadeUp(f, at(scene, 1, 0.35)) }}>
        <div style={{ background: C.primarySoft, border: `4px solid ${GREEN}`, borderRadius: 24, padding: '8px 30px' }}>
          <Tex tex={R`\text{every number} \ge 1`} size={52} />
        </div>
      </div>
      <Strip x={900} y={405} cw={100} gap={40} sep="" start={at(scene, 1, 0.55)} items={[{ t: '0', tone: 'amber' }, { t: '−3', tone: 'amber' }]} />
      <Text x={950} y={495} w={100} size={60} weight={900} color={AMB} align="center" style={fadeUp(f, at(scene, 1, 0.7))}>✗</Text>
      <Text x={1090} y={495} w={100} size={60} weight={900} color={AMB} align="center" style={fadeUp(f, at(scene, 1, 0.85))}>✗</Text>
      <ChoiceRow cx={960} y={735} size={52} start={() => 0} />
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={140} w={1100} size={50} />
    <ChoiceRow x={60} y={560} size={48} start={() => 0} />
    <Countdown scene={scene} seconds={5} x={1530} y={600} tick={TICK} />
  </>
);

const Climb: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  // L3: the staircase grows: 3 big columns first, then zooms out to the 10 px scale
  const a3 = L(2, 0.05);
  const t3 = Math.max(0, Math.min(1, (f - a3) / (scene.lines[2].frames * 0.9)));
  const n = interpolate(t3, [0, 0.3, 1], [0, 3, 63], { ...clamp, easing: Easing.inOut(Easing.quad) });
  const bw = Math.min(80, 630 / Math.max(n, 7.875));
  const labO = n < 3.05 ? 1 : Math.max(0, 1 - (n - 3.05) / 1.2);
  // L5: the rotated copy slots on top
  const cp = ease(f, L(4, 0.3), 45);
  const copyO = ease(f, L(4, 0.02), 10) * (1 - ease(f, L(5, 0.35), 12));
  const dimO = ease(f, L(4, 0.72), 10) * (1 - ease(f, L(5, 0.35), 12) * 0);
  const cx0 = 160 + 700 + 315;
  const lineO = Math.max(win(f, L(3, 0.1), L(4, 0.02)), ease(f, L(5, 0.1), 10));
  return (
    <>
      <Stage>
        <Stairs id="cs" x0={160} base={820} bw={bw} bh={bw} n={n} labelsO={labO} />
        {copyO > 0 && (
          <g opacity={copyO * 0.8} transform={`translate(${-700 * cp} ${-10 * cp}) translate(${cx0} 505) scale(${Math.cos(Math.PI * Math.min(1, 2 * cp))} ${Math.cos(Math.PI * Math.max(0, 2 * cp - 1))}) translate(${-cx0} -505)`}>
            {range(63).map((k) => (
              <rect key={k} x={160 + 700 + k * 10} y={820 - (k + 1) * 10} width={10} height={(k + 1) * 10} fill={VIO} stroke={C.bg} strokeWidth={1} />
            ))}
          </g>
        )}
        {dimO > 0 && (
          <g opacity={dimO} stroke={C.ink} strokeWidth={5} strokeLinecap="round" fill="none">
            <path d="M160 163 V177 M160 170 H790 M790 163 V177" />
            <path d="M138 180 H152 M145 180 V820 M138 820 H152" />
            <text x={475} y={138} fill={C.ink} stroke="none" fontFamily={NUNITO} fontWeight={900} fontSize={52} textAnchor="middle" dominantBaseline="central">63</text>
            <text x={84} y={500} fill={C.ink} stroke="none" fontFamily={NUNITO} fontWeight={900} fontSize={52} textAnchor="middle" dominantBaseline="central">64</text>
          </g>
        )}
      </Stage>
      {/* L1: the unknown list */}
      <Strip cx={960} y={300} start={L(0, 0.35)} o={1 - ease(f, L(1, 0.02), 8)} items={[{ t: '?' }, { t: '?' }, { t: '⋯', tone: 'dots' }, { t: 'top', tone: 'top', s: L(0, 0.6) }]} />
      {/* L2: same top, which adds up to more */}
      <div style={{ opacity: win(f, L(1, 0.02), L(2, 0.05)) }}>
        <Strip x={300} y={230} cw={100} start={L(1, 0.1)} items={[{ t: '5' }, { t: '6' }, { t: '7' }, { t: '8', tone: 'top' }]} />
        <Eq x={1000} y={235} start={L(1, 0.3)} tex={'= 26'} />
        <Strip x={300} y={420} cw={100} start={L(1, 0.45)} items={[{ t: '1', tone: 'keep' }, { t: '2', tone: 'keep' }, { t: '⋯', tone: 'dots' }, { t: '8', tone: 'top' }]} />
        <Eq x={1000} y={425} start={L(1, 0.6)} tex={'= 36'} />
        <Tag x={1250} y={430} start={L(1, 0.75)}>
          most
        </Tag>
      </div>
      {/* L4: the question for top = 63 */}
      <div style={{ position: 'absolute', left: X0, top: 200, opacity: lineO, whiteSpace: 'nowrap' }}>
        <Tex tex={R`1 + 2 + \cdots + 63`} size={56} />
        <span style={{ opacity: 1 - ease(f, L(5, 0.1), 8) }}>
          <Tex tex={R`= \,?`} size={56} />
        </span>
      </div>
      {/* L6 */}
      <Eq y={290} start={L(5, 0.3)} tex={R`= 63 \times 64 \div 2 = ${col(GREEN, '2016')}`} />
      {/* L7: gauge */}
      <Gauge y={440} lo={1980} hi={2040} val={2016} target={2025} start={L(6, 0.05)} gapLabel="9 short" zoom />
      <Eq y={615} start={L(6, 0.4)} tex={R`2016 < 2025`} />
      {/* L8 */}
      <div style={{ position: 'absolute', left: X0, top: 715, opacity: ease(f, L(7, 0.45), 10), transform: `scale(${0.9 + 0.1 * ease(f, L(7, 0.45), 10)})`, transformOrigin: 'left center' }}>
        <div style={{ border: `5px solid ${VIO}`, borderRadius: 20, padding: '6px 30px', display: 'inline-block', background: C.card }}>
          <Tex tex={R`${col(VIO, '\\text{top}')} \ge 64`} size={60} />
        </div>
      </div>
    </>
  );
};

const Trim: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const n = 63 + ease(f, L(0, 0.35), 12);
  const greyTo = f >= L(2, 0.25) ? 10 : 0;
  const greyO = 1 - ease(f, L(2, 0.8), 14);
  const clearR = 1 - ease(f, L(3, 0.0), 10);
  const bx = 900;
  const brace = ease(f, L(3, 0.45), 12);
  return (
    <>
      <Stage>
        <Stairs id="ts" x0={160} base={820} bw={10} bh={10} n={n} greyTo={greyTo} greyO={greyO} />
        {/* arrow at the bottom-left columns */}
        <g opacity={win(f, L(1, 0.55), L(2, 0.3))}>
          <path d="M215 275 V700" stroke={C.ink} strokeWidth={7} strokeLinecap="round" fill="none" />
          <path d="M193 676 L215 706 L237 676" stroke={C.ink} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </g>
        {/* brace under 11…64 */}
        <g opacity={brace}>
          <path d={`M${bx + 12} 360 v18 Q${bx + 12} 392 ${bx + 28} 392 H${bx + 270} q16 0 16 14 q0 -14 16 -14 H${bx + 544} Q${bx + 560} 392 ${bx + 560} 378 v-18`} stroke={GREEN} strokeWidth={6} fill="none" strokeLinecap="round" />
        </g>
      </Stage>
      <Text x={400} y={200} w={500} size={48} weight={900} align="center" style={{ opacity: win(f, L(1, 0.55), L(2, 0.3)) }}>
        drop from the bottom
      </Text>
      <div style={{ opacity: clearR }}>
        <Eq y={170} start={L(0, 0.5)} tex={R`1 + 2 + \cdots + 64`} />
        <Eq y={255} start={L(0, 0.7)} tex={R`= 64 \times 65 \div 2 = 2080`} />
        <Gauge y={450} lo={1980} hi={2100} val={2080} target={2025} start={L(1, 0.05)} end={L(2, 0.05)} gapLabel="55 too much" />
        <Eq y={600} start={L(1, 0.4)} tex={R`2080 - 2025 = ${col(AMB, '55')}`} />
        <Tag y={700} start={L(1, 0.75)} color={VIO} size={44}>
          <Tex tex={R`\text{extra} = 1 + 2 + \cdots + ?`} size={46} color="#fff" />
        </Tag>
        <Eq y={400} start={L(2, 0.3)} tex={R`1 + 2 + \cdots + 10`} />
        <Eq y={480} start={L(2, 0.45)} tex={R`= 10 \times 11 \div 2 = ${col(AMB, '55')}`} />
      </div>
      <Strip x={bx} y={240} cw={100} start={L(3, 0.1)} items={[{ t: '11', tone: 'keep' }, { t: '12', tone: 'keep' }, { t: '⋯', tone: 'dots' }, { t: '64', tone: 'top' }]} />
      <Eq x={bx + 590} y={236} start={L(3, 0.3)} tex={R`= ${col(C.green, '2025')}`} />
      <Text x={bx + 286} y={410} w={560} size={48} weight={900} align="center" style={{ opacity: brace, color: GREEN }}>
        54 numbers
      </Text>
      <Eq y={490} start={L(3, 0.6)} size={52} tex={R`64 - 11 + 1 = 54`} />
      <ChoiceRow x={870} y={745} size={50} start={() => L(4, 0)} win={{ i: 1, from: L(4, 0.85) }} />
      <Answer x={1620} y={620} value="64" start={L(4, 0.88)} chime={CHIME} />
    </>
  );
};

const DIV = [1, 3, 5, 9, 15, 25, 27, 45, 75, 81, 135, 225, 405, 675, 2025];
const Tile: React.FC<{ x: number; y: number; t: string; start: number; end?: number; tone?: Tone; cross?: boolean; crossAt?: number }> = ({ x, y, t, start, end, tone = 'n', cross, crossAt = 0 }) => {
  const f = useCurrentFrame();
  const T = TONES[tone as Exclude<Tone, 'dots'>];
  const p = end ? win(f, start, end) : ease(f, start, 10);
  const cr = cross ? ease(f, crossAt, 8) : 0;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 116, height: 70, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 46, fontWeight: 800, background: T.bg, border: `4px solid ${T.bd}`, color: T.co, borderRadius: 16, opacity: p * (tone === 'grey' ? 0.65 : 1), transform: `scale(${0.85 + 0.15 * p})` }}>
      {t}
      {cr > 0 && (
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: cr }}>
          <line x1={8} y1={12} x2={92} y2={88} stroke={C.red} strokeWidth={5} strokeLinecap="round" vectorEffect="non-scaling-stroke" />
          <line x1={92} y1={12} x2={8} y2={88} stroke={C.red} strokeWidth={5} strokeLinecap="round" vectorEffect="non-scaling-stroke" />
        </svg>
      )}
    </div>
  );
};

const Middle: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  // L1..L3 : five numbers
  const s5 = win(f, L(0, 0.4), L(4, 0.0));
  const w6 = 130, g6 = 56;
  const left6 = 960 - stripW(range(6).map(() => ({ t: '' })), w6, g6) / 2;
  const arc = (i: number, j: number, h: number, at0: number, label: string) => {
    const x1 = chipX(left6, i, w6, g6);
    const x2 = chipX(left6, j, w6, g6);
    const yb = 410;
    const p = ease(f, at0, 14);
    return (
      <g key={label + i} opacity={p}>
        <path d={`M${x1} ${yb} A${(x2 - x1) / 2} ${h} 0 0 1 ${x2} ${yb}`} stroke={VIO} strokeWidth={6} fill="none" strokeLinecap="round" />
        <text x={(x1 + x2) / 2} y={yb - h - 36} fill={VIO} fontFamily={NUNITO} fontWeight={900} fontSize={50} textAnchor="middle" dominantBaseline="central">
          {label}
        </text>
      </g>
    );
  };
  const e5 = win(f, L(4, 0.0), L(6, 0.0));
  // L8 tiles
  const tile0 = L(7, 0.08);
  const tiles = win(f, L(6, 0.35), L(7, 0.56));
  const tabAt = L(7, 0.6);
  const px0 = 60;
  return (
    <>
      <div style={{ opacity: win(f, 0, L(1, 0.0)) }}>
        <Text x={960} y={300} w={1920} align="center" size={72} weight={900} style={fadeUp(f, L(0, 0.2))}>
          Use the <span style={{ color: GREEN }}>middle number</span>
        </Text>
        <Tag cx={960} y={450} start={L(0, 0.7)} color={VIO} size={56}>
          all 14 lists
        </Tag>
      </div>
      {/* five in a row */}
      <div style={{ opacity: s5 }}>
        <Strip cx={960} y={250} start={L(1, 0.05)} items={[
          { t: '?', alt: { t: '403', at: L(2, 0.7) } }, { t: '?', alt: { t: '404', at: L(2, 0.7) } }, { t: '?', ring: true, alt: { t: '405', at: L(2, 0.35) } }, { t: '?', alt: { t: '406', at: L(2, 0.7) } }, { t: '?', alt: { t: '407', at: L(2, 0.7) }, toneAt: { at: L(2, 0.72), tone: 'top' } },
        ]} />
        <Eq x={1420} y={246} start={L(1, 0.3)} tex={'= 2025'} size={52} />
        <Text x={960} y={355} w={400} size={46} weight={800} align="center" color={VIO} style={fadeUp(f, L(1, 0.7))}>
          the average
        </Text>
        <Eq y={430} x={600} start={L(2, 0.1)} tex={R`2025 \div 5 = 405`} />
        <Tag cx={540} y={590} start={L(3, 0.15)} size={44}>
          odd count
        </Tag>
        <Tag cx={1010} y={590} start={L(3, 0.4)} size={44}>
          middle is whole
        </Tag>
        <Tag cx={1520} y={590} start={L(3, 0.65)} size={44}>
          count divides 2025
        </Tag>
        <div style={{ position: 'absolute', left: 0, top: 590, width: 1920, fontSize: 52, fontWeight: 900, color: C.muted }}>
          <span style={{ position: 'absolute', left: 718, opacity: ease(f, L(3, 0.4), 8) }}>→</span>
          <span style={{ position: 'absolute', left: 1230, opacity: ease(f, L(3, 0.65), 8) }}>→</span>
        </div>
      </div>
      {/* six in a row */}
      <div style={{ opacity: e5 }}>
        <Strip cx={960} y={410} start={L(4, 0.05)} items={['335', '336', '337', '338', '339', '340'].map((t, i) => (i === 5 ? { t, tone: 'top' as Tone } : { t }))} />
        <Stage>
          {arc(2, 3, 80, L(4, 0.55), '675')}
          {arc(1, 4, 160, L(4, 0.7), '675')}
          {arc(0, 5, 240, L(4, 0.85), '675')}
        </Stage>
        <Eq x={600} y={545} start={L(5, 0.05)} tex={R`3 \text{ pairs} \times 675 = 2025`} />
        <Tag x={600} y={650} start={L(5, 0.5)}>
          pairs divide 2025
        </Tag>
      </div>
      {/* divisors */}
      <Eq x={60} y={140} start={L(6, 0.15)} o={1 - ease(f, L(7, 0.56), 10)} tex={R`2025 = 3^4 \times 5^2`} />
      {DIV.map((d, i) => (
        <Fragment key={d}>
          <Tile x={px0 + i * 122} y={290} t={String(d)} start={L(6, 0.5) + i * 4} end={L(7, 0.56)} />
          <Tile x={px0 + i * 122} y={440} t={String(d)} start={tile0 + 2 * i} end={L(7, 0.56)} tone={d > 63 ? 'grey' : 'keep'} cross={d === 1} crossAt={tile0 + 30} />
          <Tile x={px0 + i * 122} y={590} t={String(2 * d)} start={tile0 + 28 + 2 * i} end={L(7, 0.56)} tone={2 * d > 63 ? 'grey' : 'keep'} />
        </Fragment>
      ))}
      <div style={{ opacity: tiles * 0 }} />
      <Text x={px0} y={375} w={800} size={42} weight={900} color={GREEN} style={{ opacity: win(f, tile0, L(7, 0.56)) }}>
        odd count = d
      </Text>
      <Text x={px0} y={525} w={800} size={42} weight={900} color={GREEN} style={{ opacity: win(f, tile0 + 28, L(7, 0.56)) }}>
        even count = 2d
      </Text>
      <Table start={(i) => tabAt + i * 4} />
    </>
  );
};

const Longest: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const oL = 1 - ease(f, L(3, 0.0), 10);
  const oR = 1 - ease(f, L(1, 0.1), 10);
  const fall = 1 - ease(f, L(3, 0.0), 10);
  const bars = win(f, L(1, 0.15), L(3, 0.0));
  const SC = 0.45;
  const colO = fall;
  void colO;
  const stack1 = 1 - ease(f, L(5, 0.0), 10);
  const stack2 = win(f, L(5, 0.0), L(7, 0.0));
  const stack3 = win(f, L(7, 0.0), 1e6);
  return (
    <>
      <div style={{ opacity: oL > 0 ? 1 : 0 }}>
        <Table start={() => 0} oL={oL} oR={oR} hiAt={(i) => L(0, 0.15 + (0.7 * i) / 14)} />
      </div>
      <Stage>
        <g opacity={win(f, L(0, 0.15), L(1, 0.1))}>
          <path d="M890 250 V700" stroke={VIO} strokeWidth={8} strokeLinecap="round" fill="none" />
          <path d="M866 676 L890 706 L914 676" stroke={VIO} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </g>
        <g opacity={bars}>
          <text x={1400} y={175} fill={C.ink} fontFamily={NUNITO} fontWeight={900} fontSize={48} textAnchor="middle" dominantBaseline="central">same total, 2025</text>
          {[1012, 1013].map((v, i) => (
            <rect key={v} x={1030 + i * 90} y={700 - v * SC} width={70} height={v * SC} fill={i ? VIO : GREEN} rx={4} />
          ))}
          {range(54).map((k) => {
            const v = 11 + k;
            const p = ease(f, L(1, 0.45) + k * 0.4, 8);
            return <rect key={k} x={1250 + k * 10.5} y={700 - v * SC * p} width={8.5} height={v * SC * p} fill={k === 53 ? VIO : GREEN} />;
          })}
          <line x1={1000} y1={702} x2={1840} y2={702} stroke={C.ink} strokeWidth={4} />
          <text x={1105} y={745} fill={C.ink} fontFamily={NUNITO} fontWeight={800} fontSize={46} textAnchor="middle" dominantBaseline="central">2 numbers</text>
          <text x={1545} y={745} fill={C.ink} fontFamily={NUNITO} fontWeight={800} fontSize={46} textAnchor="middle" dominantBaseline="central">54 numbers</text>
        </g>
      </Stage>
      <Text x={890} y={755} w={400} size={50} weight={900} color={VIO} align="center" style={{ opacity: win(f, L(0, 0.15), L(1, 0.1)) }}>
        tops shrink
      </Text>
      <Tag x={1250} y={470} start={L(2, 0.3)} end={L(3, 0.0)} color={GREEN} size={52}>
        longest list?
      </Tag>
      {/* L4-L5 */}
      <div style={{ opacity: stack1 }}>
        <Eq x={100} y={170} start={L(3, 0.3)} tex={R`\text{sum of 64 numbers} \ge 1 + 2 + \cdots + 64 = 2080 > 2025`} size={50} color={AMB} />
        <Eq x={100} y={270} start={L(3, 0.75)} tex={R`\text{count} \le 63`} />
        <Eq x={100} y={390} start={L(4, 0.25)} tex={R`\text{odd:}\ \cdots,\ 27,\ 45 \to ${col(GREEN, '45')}`} />
        <Eq x={100} y={490} start={L(4, 0.5)} tex={R`\text{even: } 2 \times 27 = \boxed{54}`} end={<Tag inline y={0} start={L(4, 0.7)} color={VIO}>27 pairs</Tag>} />
      </div>
      {/* L6-L7 */}
      <div style={{ opacity: stack2 }}>
        <Eq x={200} y={190} start={L(5, 0.1)} tex={R`2025 \div 27 = 75`} />
        <Eq x={200} y={300} start={L(5, 0.35)} tex={R`\text{first} + \text{last} = 75`} />
        <Eq x={200} y={400} start={L(5, 0.65)} tex={R`\text{last} - \text{first} = 53`} end={<span style={{ fontSize: 44, fontWeight: 800, color: C.muted }}>= 54 − 1</span>} />
        <Eq x={200} y={540} start={L(6, 0.4)} tex={R`\text{last} = (75 + 53) \div 2 = 64`} />
        <Tag x={200} y={660} start={L(6, 0.75)} color={C.green} size={52}>
          same answer!
        </Tag>
      </div>
      {/* L8 */}
      <div style={{ opacity: stack3 }}>
        <Tag x={200} y={300} start={L(7, 0.15)} color={GREEN} size={52}>
          climb → one quick answer
        </Tag>
        <Tag x={200} y={440} start={L(7, 0.5)} color={VIO} size={52}>
          middle number → every list
        </Tag>
      </div>
    </>
  );
};

const LRow: React.FC<{ x: number; y: number; cells: string[]; start: number; end: number; color: string }> = ({ x, y, cells, start, end, color }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', height: 70, padding: '0 12px', background: C.card, borderRadius: 16, border: `5px solid ${color}`, fontSize: 48, fontWeight: 800, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - o) * 20}px)` }}>
      {cells.map((c, i) => (
        <div key={i} style={{ width: CW[i], color }}>{c}</div>
      ))}
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const RED = C.red;
  const cur = [0, 1, 2, 3, 4].filter((i) => f >= L(i, 0)).pop() ?? 0;
  const mark = cur === 0 ? { i: 0, color: RED } : cur === 1 ? (f >= L(1, 0.6) ? { i: 3, color: RED } : { i: 0, color: RED }) : cur === 2 ? { i: 2, color: RED } : cur === 3 ? { i: 4, color: RED } : null;
  const dots = (n: number): SI[] => range(n).map(() => ({ t: '45' }));
  const row1: SI[] = [...dots(4), { t: '⋯', tone: 'dots' as Tone }, ...dots(4)].map((it) => ({ ...it, tone: it.tone ?? ('red' as Tone) }));
  return (
    <>
      {/* L1 */}
      <div style={{ opacity: win(f, L(0, 0.0), L(1, 0.0)) }}>
        <Card x={560} y={170} w={800} start={L(0, 0.15)} border={C.red} style={{ textAlign: 'center' }}>
          <Tex tex={R`45 \times 45 = 2025`} size={80} color={C.red} />
        </Card>
        <Tile x={560} y={380} t="45" start={L(0, 0.55)} tone="red" />
        <Text x={700} y={388} w={800} size={52} weight={800} color={C.red} style={fadeUp(f, L(0, 0.6))}>
          square root of 2025
        </Text>
      </div>
      {/* L2: spread out, then it is choice D */}
      <div style={{ opacity: win(f, L(1, 0.0), L(1, 0.6)) }}>
        <Strip cx={960} y={230} cw={100} gap={44} start={L(1, 0.05)} o={1 - ease(f, L(1, 0.25), 12)} items={row1} />
        <Text x={960} y={340} w={1920} align="center" size={50} weight={800} color={C.red} style={{ opacity: win(f, L(1, 0.12), L(1, 0.25)) }}>
          not in a row
        </Text>
        <Strip cx={960} y={230} cw={110} start={L(1, 0.25)} o={ease(f, L(1, 0.25), 12)} items={[{ t: '23' }, { t: '⋯', tone: 'dots' }, { t: '45', ring: true }, { t: '⋯', tone: 'dots' }, { t: '67', tone: 'top' }]} />
        <Tag cx={960} y={380} start={L(1, 0.4)} color={GREEN} size={46}>
          45 in the middle
        </Tag>
      </div>
      <div style={{ opacity: win(f, L(1, 0.6), L(2, 0.0)) }}>
        <TabHead x={590} y={170} start={L(1, 0.62)} />
        <LRow x={590} y={240} cells={['45', '45', '23…67', '67']} start={L(1, 0.65)} end={L(2, 0.0)} color={C.red} />
        <Tag cx={960} y={380} start={L(1, 0.78)} color={AMB} size={48}>
          works, not the longest
        </Tag>
      </div>
      {/* L3 */}
      <div style={{ opacity: win(f, L(2, 0.0), L(3, 0.0)) }}>
        <TabHead x={590} y={170} start={L(2, 0.1)} />
        <LRow x={590} y={240} cells={['50', '2 × 25', '16…65', '65']} start={L(2, 0.15)} end={L(3, 0.0)} color={C.red} />
        <LRow x={590} y={350} cells={['54', '2 × 27', '11…64', '64']} start={L(2, 0.5)} end={L(3, 0.0)} color={C.green} />
        <Tag cx={960} y={470} start={L(2, 0.7)} color={C.green} size={48}>
          54 numbers go lower
        </Tag>
      </div>
      {/* L4 */}
      <div style={{ opacity: win(f, L(3, 0.0), L(4, 0.0)) }}>
        <Strip cx={960} y={230} cw={170} start={L(3, 0.15)} items={[{ t: '1012', tone: 'red' }, { t: '1013', tone: 'red' }]} />
        <Tag cx={960} y={380} start={L(3, 0.55)} color={C.red} size={48}>
          shortest list → tallest top
        </Tag>
      </div>
      {/* L5 */}
      <div style={{ opacity: win(f, L(4, 0.0)) }}>
        <Card x={210} y={260} w={1500} start={L(4, 0.15)} style={{ fontSize: 54, fontWeight: 800, textAlign: 'center' }}>
          Check: does <Tex tex={R`1 + 2 + \cdots + ${col(VIO, '\\text{top}')}`} size={56} /> reach the total?
        </Card>
      </div>
      <ChoiceRow cx={960} y={670} size={50} start={() => 0} mark={mark} />
    </>
  );
};

const VQ: React.FC<{ x: number; y: number; w: number; size: number; markAt?: number }> = ({ x, y, w, size, markAt = 1e6 }) => (
  <Card x={x} y={y} w={w} start={0} style={{ fontSize: size, fontWeight: 600, lineHeight: 1.4, padding: '22px 36px' }}>
    A list of two or more consecutive positive integers adds up to 100. What is <Mark on={markAt}>the smallest possible value of the largest number</Mark>?
  </Card>
);

const Variant: SceneComponent = ({ scene }) => (
  <>
    <VQ x={160} y={170} w={1600} size={56} markAt={at(scene, 1, 0.3)} />
    <Stage>
      <Stairs id="vi" x0={850} base={800} bw={24} bh={24} n={8} />
    </Stage>
    <Text x={850} y={820} w={400} size={40} weight={800} color={C.muted} style={{ opacity: 0 }}>
      .
    </Text>
  </>
);

const Try2: SceneComponent = ({ scene }) => (
  <>
    <VQ x={60} y={150} w={1100} size={52} />
    <Countdown scene={scene} seconds={5} x={1530} y={600} tick={TICK} />
  </>
);

const LADDER = [1, 3, 6, 10, 15, 21, 28, 36];
const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const n = 13 + ease(f, L(0, 0.7), 12) + ease(f, L(2, 0.05), 14) + ease(f, L(3, 0.05), 14);
  const greyTo = f >= L(3, 0.6) ? 8 : 0;
  const greyO = 1 - ease(f, L(4, 0.15), 14);
  const lx = 770;
  const shown = (v: number) => (v <= 6 ? L(1, 0.5) : v <= 28 ? L(2, 0.5) : L(3, 0.55));
  const pitch = 118;
  const cross5 = win(f, L(1, 0.55), L(2, 0.0));
  const cross20 = win(f, L(2, 0.55), L(3, 0.0));
  return (
    <>
      <Stage>
        <Stairs id="vs" x0={160} base={820} bw={30} bh={30} n={n} greyTo={greyTo} greyO={greyO} />
      </Stage>
      {/* L1 */}
      <div style={{ opacity: win(f, L(0, 0), L(2, 0.0)) }}>
        <Eq x={lx} y={150} start={L(0, 0.35)} tex={R`1 + \cdots + 13 = 91`} end={<Tag inline y={0} start={L(0, 0.55)} color={AMB} size={40}>too small</Tag>} />
        <Eq x={lx} y={240} start={L(0, 0.75)} tex={R`1 + \cdots + 14 = 105`} />
        <Eq x={lx} y={330} start={L(1, 0.05)} tex={R`105 - 100 = ${col(AMB, '5')}`} />
      </div>
      <div style={{ opacity: win(f, L(2, 0.0), L(3, 0.0)) }}>
        <Eq x={lx} y={150} start={L(2, 0.1)} tex={R`1 + \cdots + 15 = 120`} />
        <Eq x={lx} y={240} start={L(2, 0.35)} tex={R`120 - 100 = ${col(AMB, '20')}`} />
      </div>
      <div style={{ opacity: win(f, L(3, 0.0), L(4, 0.0)) }}>
        <Eq x={lx} y={150} start={L(3, 0.1)} tex={R`1 + \cdots + 16 = 136`} />
        <Eq x={lx} y={240} start={L(3, 0.4)} tex={R`136 - 100 = 36 = ${col(GREEN, '1 + \\cdots + 8')}`} />
      </div>
      {/* the ladder of staircase sums */}
      {LADDER.map((v, i) => (
        <Tile key={v} x={lx + i * pitch - 10} y={480} t={String(v)} start={shown(v)} tone={v === 36 && f >= L(3, 0.6) ? 'keep' : v === 28 ? 'grey' : 'n'} />
      ))}
      <Text x={lx + 400} y={430} w={800} size={40} align="center" weight={800} color={C.muted} style={{ opacity: ease(f, L(1, 0.4), 10) }}>
        staircase sums
      </Text>
      <Tile x={lx + 167} y={590} t="5" start={L(1, 0.55)} tone="red" cross crossAt={L(1, 0.7)} end={L(2, 0.0)} />
      <Tile x={lx + 521} y={590} t="20" start={L(2, 0.55)} tone="red" cross crossAt={L(2, 0.7)} end={L(3, 0.0)} />
      <Text x={lx + 360} y={582} w={300} size={64} weight={900} color={C.red} style={{ opacity: cross5 }}>
        14 ✗
      </Text>
      <Text x={lx + 700} y={582} w={300} size={64} weight={900} color={C.red} style={{ opacity: cross20 }}>
        15 ✗
      </Text>
      <div style={{ opacity: ease(f, L(4, 0.0), 10) }}>
        <Strip x={lx} y={170} cw={100} start={L(4, 0.1)} items={[{ t: '9', tone: 'keep' }, { t: '10', tone: 'keep' }, { t: '⋯', tone: 'dots' }, { t: '16', tone: 'top' }]} />
        <Eq x={lx + 590} y={166} start={L(4, 0.3)} tex={R`= ${col(C.green, '100')}`} />
      </div>
      <Answer x={1740} y={330} value="16" start={L(4, 0.88)} chime={CHIME} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Eq x={300} y={170} start={L(0, 0.4)} size={72} tex={R`\text{average} = \text{total} \div \text{count}`} />
      <Card x={300} y={330} w={1320} start={L(1, 0.35)} style={{ fontSize: 56, fontWeight: 800 }}>
        positive lists: <span style={{ color: GREEN }}>longer list</span> → <span style={{ color: VIO }}>smaller top</span>
      </Card>
      <Card x={300} y={500} w={1320} start={L(2, 0.3)} style={{ fontSize: 52, fontWeight: 800 }}>
        stretch it as long as you can, every number ≥ 1
      </Card>
      <div style={{ position: 'absolute', left: 300, top: 650, ...fadeUp(f, L(2, 0.7)) }}>
        <Tex tex={R`2025 \to 11 + \cdots + 64`} size={54} color={C.muted} />
      </div>
      <SignOff start={L(3, 0.1)} text="Keep climbing!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  climb: Climb,
  trim: Trim,
  middle: Middle,
  longest: Longest,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh → poster.jpg): the staircase with a "?" on top, no answer.
export const Thumb: React.FC = () => {
  const bw = 11, bh = 11, n = 40, x0 = 40, base = 575;
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['How low', 'can it go?']}>
      <svg viewBox="0 0 660 600" style={{ width: '100%', height: '100%' }}>
        <Stairs id="th" x0={x0} base={base} bw={bw} bh={bh} n={n} greyTo={10} />
        <circle cx={x0 + n * bw - 6} cy={base - n * bh - 52} r={50} fill={VIO} />
        <text x={x0 + n * bw - 6} y={base - n * bh - 50} fill="#fff" fontFamily={NUNITO} fontWeight={900} fontSize={76} textAnchor="middle" dominantBaseline="central">?</text>
        <text x={40} y={100} fill={C.ink} fontFamily={NUNITO} fontWeight={900} fontSize={96}>= 2025</text>
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
