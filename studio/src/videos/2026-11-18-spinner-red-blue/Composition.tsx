import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { ease, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Answer, Confetti, Mark } from '../../lib/ui';
import { BW, Brush, CheckDot, Chain, type ChainBox, EqSteps, Lock, NoTurn, Pot, Scissors, SumArcs, Tally, type TallyRow, Tape, boxX } from './bits';
import { Card, ChoiceChip, ChoiceRow, Chime, ERR, Fade, OK, SLUG, Say, Strike, Tag, TICK, VIO, CHIME } from './parts';
import { ArcArrow, BLUE, Defs, ERRC, GRAYW, Morph, P, type Paint, RED, Spinner, Strip, Sv, SQ, XMark, G, sqx, wc } from './spin';
import VOICED_RAW from './voiced.json';

export { SLUG };
void CHIME;

const VOICED = VOICED_RAW as Record<string, number[][]>;
const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;

/** Frame (scene-relative) where `needle` starts in line i: its character share mapped onto the voiced parts of the WAV. */
const W = (scene: Scene, i: number, needle: string, off = 0) => {
  const line = scene.lines[i];
  const t = line.text.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
  const k = t.toLowerCase().indexOf(needle.toLowerCase());
  if (k < 0) throw new Error(`"${needle}" not in line ${i}: ${t}`);
  const v = VOICED[line.file] ?? [[0, line.frames / 30]];
  const tot = v.reduce((a, [x, y]) => a + (y - x), 0);
  let rem = (k / t.length) * tot;
  let time = v[v.length - 1][1];
  for (const [x, y] of v) {
    if (rem <= y - x) {
      time = x + rem;
      break;
    }
    rem -= y - x;
  }
  return line.from + Math.round(time * 30) + off;
};
/** Frame where the last voiced part of line i ends (chimes go here). */
const endV = (scene: Scene, i: number, off = 0) => {
  const line = scene.lines[i];
  const v = VOICED[line.file];
  return line.from + Math.round((v ? v[v.length - 1][1] : line.frames / 30) * 30) + off;
};

const Q = (
  <>
    A spinner is split into six equal sections around a circle. Each section is red or blue, so that no two sections that share a side are both red. How many different colorings are possible?
    The spinner doesn&apos;t turn, so turned colorings count as different.
  </>
);
const QCard: React.FC<{ x: number; y: number; w: number; size: number; marks?: number[] }> = ({ x, y, w, size, marks }) => {
  const M = ({ k, children }: { k: number; children: React.ReactNode }) => (marks && marks[k] !== undefined ? <Mark on={marks[k]}>{children}</Mark> : <>{children}</>);
  return (
    <Card x={x} y={y} w={w} start={-10} style={{ fontSize: size, fontWeight: 600, lineHeight: 1.3, padding: '20px 34px' }}>
      <M k={0}>A spinner is split into six equal sections around a circle.</M> <M k={1}>Each section is red or blue, so that no two sections that share a side are both red.</M>{' '}
      <M k={2}>How many different colorings are possible?</M> <M k={3}>The spinner doesn&apos;t turn, so turned colorings count as different.</M>
    </Card>
  );
};
void Q;
const CHOICES = ['13', '17', '18', '20', '21'];
const CH = (size: number) => CHOICES.map((c, i) => <span key={i} style={{ fontSize: size }}>{c}</span>);

const fl = (f: number, t: number, hold = 34) => ease(f, t, 8) * (1 - ease(f, t + hold, 12));
const SC = { cx: 470, cy: 560, r: 250 };

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cx = 960, cy = 585, r = 230;
  const tr = W(scene, 0, 'red'), tb = W(scene, 0, 'blue');
  const potR: [number, number] = [330, 700], potB: [number, number] = [1590, 700];
  const wr = wc(cx, cy, r, 1, 6, 0.62), wb = wc(cx, cy, r, 4, 6, 0.62);
  const brush = (t: number, pot: [number, number], w: [number, number], color: string) => {
    const p = ease(f, t - 30, 24) * (1 - ease(f, t + 16, 16));
    if (p < 0.02) return null;
    return <Brush x={pot[0] + (w[0] - pot[0]) * p} y={pot[1] + (w[1] - pot[1]) * p} color={color} />;
  };
  const sg = ease(f, -10, 12);
  return (
    <Bg>
      <Sv>
        <Defs />
        <g opacity={sg}>
          <rect x={560} y={140} width={800} height={104} rx={26} fill={C.violet} />
          <circle cx={600} cy={192} r={10} fill="#fff" opacity={0.7} />
          <circle cx={1320} cy={192} r={10} fill="#fff" opacity={0.7} />
          <text x={960} y={212} textAnchor="middle" fontSize={66} fontWeight={900} letterSpacing={5} fill="#fff">MATH CLUB GAME</text>
        </g>
        <Spinner cx={cx} cy={cy} r={r} paint={[null, { c: RED, o: ease(f, tr - 4, 14) }, null, null, { c: BLUE, o: ease(f, tb - 4, 14) }, null]} o={sg} />
        <g opacity={sg}>
          <Pot x={potR[0]} y={potR[1]} color={RED} />
          <Pot x={potB[0]} y={potB[1]} color={BLUE} />
        </g>
        {brush(tr, potR, wr, RED)}
        {brush(tb, potB, wb, BLUE)}
      </Sv>
    </Bg>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cx = 1500, cy = 470, r = 210;
  const tShare = W(scene, 1, 'share a side');
  const flash = fl(f, tShare, 40);
  const tTurn = W(scene, 2, "doesn't turn");
  return (
    <Bg>
      <QCard x={100} y={150} w={1100} size={42} marks={[at(scene, 0, 0.05), at(scene, 1, 0.05), W(scene, 2, 'How many'), tTurn]} />
      <ChoiceRow x={110} y={600} items={CH(52)} size={52} start={() => -5} />
      <Sv>
        <Defs />
        <Spinner cx={cx} cy={cy} r={r} paint={[null, { c: RED, o: flash }, { c: RED, o: flash }, null, null, null]} clash={{ i: 1, o: flash }} />
        <G a={tTurn} b={at(scene, 3, 0.4)}>
          <NoTurn x={cx + 170} y={cy - r - 34} s={1.15} />
        </G>
      </Sv>
    </Bg>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { cx, cy, r } = { cx: 520, cy: 545, r: 270 };
  const tn = W(scene, 0, 'one to six', -4);
  const tc = W(scene, 0, 'both');
  const tb = W(scene, 0, 'Blue next');
  const clashO = ease(f, tc, 8) * (1 - ease(f, tb - 4, 10));
  const blueO = ease(f, tb + 4, 10) * (1 - ease(f, at(scene, 1, 0), 10));
  const two = f < tb + 4;
  const paint: Paint = range(6).map((i) => (i === 1 || i === 2 ? (two ? { c: RED, o: clashO } : { c: BLUE, o: blueO }) : null));
  const t6 = W(scene, 1, 'section six');
  const gO = ease(f, t6, 8) * (0.7 + 0.3 * Math.sin((f - t6) / 5));
  return (
    <Bg>
      <Sv>
        <Defs />
        <Spinner cx={cx} cy={cy} r={r} paint={paint} nums={(i) => ease(f, tn + i * 6, 8)} clash={{ i: 1, o: clashO }} glow={[5, 0]} glowO={gO} />
        <ArcArrow cx={cx} cy={cy} R={r + 40} a={-148} b={-104} color={C.violet} p={ease(f, t6 + 4, 14)} />
      </Sv>
      <Tag x={960} y={260} start={tc} end={tb - 4} color={ERR} size={52}>red next to red: not allowed</Tag>
      <Tag x={960} y={260} start={tb} end={at(scene, 1, 0)} color={OK} size={52}>blue next to blue: fine</Tag>
      <Tag x={960} y={250} start={t6 + 4} color={VIO} size={60}>6 touches 1!</Tag>
      <Card x={960} y={560} w={860} start={W(scene, 1, 'count every')} style={{ fontSize: 54, fontWeight: 800, textAlign: 'center' }}>Count every allowed coloring</Card>
    </Bg>
  );
};

// ---------- try1 ----------
const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <QCard x={100} y={150} w={1100} size={42} />
    <ChoiceRow x={110} y={600} items={CH(52)} size={52} start={() => -5} />
    <Countdown scene={scene} seconds={5} x={1570} y={600} tick={TICK} />
  </Bg>
);

// ---------- Solution 1 ----------
const TX = 1330, TY = 170;
const S1F: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tBlue = W(scene, 1, 'everything');
  const tStep = W(scene, 2, 'any of the six');
  const k = f < tStep ? -1 : Math.min(5, Math.floor((f - tStep) / 12));
  const blueO = ease(f, tBlue, 10) * (1 - ease(f, at(scene, 2, 0), 8));
  const paint: Paint = range(6).map((i) => (k >= 0 ? (i === k ? RED : i < k ? { c: RED, o: 0.22 } : null) : { c: BLUE, o: blueO }));
  const rows: TallyRow[] = [
    { label: '0', labelAt: W(scene, 1, 'Zero reds'), val: '1', valAt: W(scene, 1, 'one coloring') },
    { label: '1', labelAt: W(scene, 2, 'One red'), val: '6', valAt: W(scene, 2, 'Six colorings') },
    { label: '2', labelAt: 9999 }, { label: '3', labelAt: 9999 }, { label: '4+', labelAt: 9999 },
  ];
  return (
    <Bg>
      <Sv>
        <Defs />
        <Spinner {...SC} paint={paint} nums={() => 1} />
      </Sv>
      <Say x={800} y={400} start={W(scene, 2, 'Six colorings')} size={140} color={VIO} weight={900}>×6</Say>
      <Tally x={TX} y={TY} rows={rows} start={at(scene, 0, 0.35)} />
    </Bg>
  );
};

const rowsTo = (n: number, x: TallyRow[]) => x.slice(0, n);
const base2: TallyRow[] = [
  { label: '0', labelAt: -100, val: '1', valAt: -100 },
  { label: '1', labelAt: -100, val: '6', valAt: -100 },
];

const S1T: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tNine = W(scene, 2, 'nine');
  const big = ease(f, at(scene, 2, 0), 12);
  const rows: TallyRow[] = [
    ...base2,
    { label: '2', labelAt: at(scene, 0, 0), val: '9', valAt: tNine },
    { label: '3', labelAt: 9999 }, { label: '4+', labelAt: 9999 },
  ];
  const paint: Paint = [RED, ...range(5).map((): null => null)];
  const dim = (i: number) => (i === 1 || i === 5 ? ease(f, W(scene, 1, 'Skip'), 10) * (1 - big) : i === 0 ? 0.45 * ease(f, W(scene, 1, 'Skip'), 10) * (1 - big) : 0);
  const tSp = W(scene, 1, 'three spots');
  const ring: Record<number, string> = f > tSp ? { 2: OK, 3: OK, 4: OK } : {};
  const sp = (cx: number, o: number) => (
    <Spinner cx={cx} cy={430} r={105} paint={P('R.R...')} nums={() => 1} numSize={38} pointer={false} o={o} />
  );
  return (
    <Bg>
      <Sv>
        <Defs />
        <Spinner {...SC} paint={paint} nums={() => 1} dim={dim} ring={ring} o={1 - 0.7 * big} />
        {sp(880, ease(f, W(scene, 2, 'once from each'), 10))}
        {sp(1140, ease(f, W(scene, 2, 'once from each', 14), 10))}
      </Sv>
      <Tag x={780} y={260} start={W(scene, 0, 'Six choices')} end={at(scene, 1, 0)} color={VIO} size={50}>first red: 6 choices</Tag>
      <Tag x={780} y={250} start={W(scene, 1, 'two neighbors')} end={at(scene, 2, 0)} color="#6b7280" size={50}>2 neighbors</Tag>
      <Tag x={780} y={340} start={tSp} end={at(scene, 2, 0)} color={OK} size={50}>3 spots</Tag>
      <Fade a={at(scene, 2, 0)}>
        <Say x={1010} y={400} center start={W(scene, 2, 'once from each', 8)} size={72} color={C.muted} weight={900}>=</Say>
        <Tag x={1010} y={560} center start={W(scene, 2, 'counted twice')} color={VIO} size={42}>same pair, counted twice</Tag>
      </Fade>
      <EqSteps x={760} y={680} size={62} pieces={[{ tex: '6\\times 3', at: W(scene, 2, 'Six times three') }, { tex: '\\div 2 = ', at: W(scene, 2, 'Halve it') }, { tex: '9', at: tNine, color: C.ink }]} />
      <Tally x={TX} y={TY} rows={rows} start={-1} />
    </Bg>
  );
};

const S1H: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t0 = W(scene, 0, 'every red');
  const tArrow = W(scene, 0, 'blue right after');
  const l1 = at(scene, 1, 0), l2 = at(scene, 2, 0), l3 = at(scene, 3, 0), l4 = at(scene, 4, 0);
  const a = ease(f, l1, 10);
  const alt = range(6).map((i): Paint[number] => (i % 2 === 0 ? RED : { c: BLUE, o: a }));
  const paint: Paint = f < l1 ? [{ c: RED, o: ease(f, t0, 10) }, { c: BLUE, o: ease(f, tArrow + 6, 10) }, null, null, null, null] : alt;
  const faint = f >= l2 ? 0.3 : 1;
  const rows: TallyRow[] = [
    ...base2,
    { label: '2', labelAt: -100, val: '9', valAt: -100 },
    { label: '3', labelAt: at(scene, 0, 0.05), val: '2', valAt: W(scene, 2, 'Two colorings') },
    { label: '4+', labelAt: W(scene, 3, 'Four reds'), val: '0', valAt: W(scene, 3, 'So, zero'), gray: W(scene, 3, 'Four reds') },
  ];
  const arrowP = (i: number, t: number) => <ArcArrow key={i} cx={SC.cx} cy={SC.cy} R={SC.r * 0.9 + 6} a={-90 + i * 60 + 12} b={-90 + i * 60 + 48} color={C.ink} p={ease(f, t, 12)} w={8} />;
  const smallSp = (cx: number, s: string, t: number) => <Spinner cx={cx} cy={440} r={110} paint={P(s)} nums={() => 1} numSize={38} pointer={false} o={ease(f, t, 10) * (1 - ease(f, l3, 8))} />;
  const eq3 = ease(f, l1, 10) * (1 - ease(f, l2, 10));
  void eq3;
  return (
    <Bg>
      <Sv>
        <Defs />
        <Spinner {...SC} paint={f >= l3 && f < l4 ? [] : paint} nums={() => 1} o={faint === 1 ? 1 : 0.3} />
        <G a={tArrow} b={l1}>{arrowP(0, tArrow)}</G>
        <G a={W(scene, 1, 'Three reds')} b={l2}>
          {[0, 2, 4].map((i) => arrowP(i, W(scene, 1, 'Three reds', 6 + i * 4)))}
        </G>
        {smallSp(900, 'R.R.R.', W(scene, 2, 'one, three'))}
        {smallSp(1170, '.R.R.R', W(scene, 2, 'two, four'))}
      </Sv>
      <Card x={780} y={230} w={520} start={tArrow} end={l2} style={{ fontSize: 46, fontWeight: 800 }}>every red → blue right after it</Card>
      <EqSteps x={800} y={440} size={66} end={l2} pieces={[{ tex: '3', at: W(scene, 1, 'Three reds') }, { tex: '+3', at: W(scene, 1, 'three blues') }, { tex: '=6', at: W(scene, 1, 'six sections') }]} />
      <Fade a={l3} b={l4}>
        <Tag x={780} y={250} start={W(scene, 3, 'Four reds')} color={ERR} size={48}>4 or more reds</Tag>
      </Fade>
      <EqSteps x={745} y={430} size={66} end={l4} pieces={[{ tex: '4', at: W(scene, 3, 'Four reds') }, { tex: '+4', at: W(scene, 3, 'four blues') }, { tex: '=8', at: W(scene, 3, 'eight sections') }, { tex: '>6', at: W(scene, 3, 'only have six') }]} />
      <Sv>
        <G a={W(scene, 3, 'only have six')} b={l4}>
          <XMark x={1285} y={470} size={26} />
        </G>
      </Sv>
      <Confetti x={1030} y={470} start={endV(scene, 4, -4)} seed={7} />
      <EqSteps x={780} y={705} size={62} pieces={[
        { tex: '1', at: W(scene, 4, 'One') }, { tex: '+6', at: W(scene, 4, 'six plus') }, { tex: '+9', at: W(scene, 4, 'nine plus') }, { tex: '+2', at: W(scene, 4, 'two.') }, { tex: '=18', at: W(scene, 4, 'eighteen'), color: OK },
      ]} o={ease(f, l4, 6)} />
      <Answer x={1030} y={450} value="18" start={endV(scene, 4, -4)} chime={CHIME} />
      <Tag x={1030} y={590} center start={endV(scene, 4, -4)} color={OK} size={52}>Choice C</Tag>
      <Tally x={TX} y={TY} rows={rows} start={-1} />
    </Bg>
  );
};

// ---------- Solution 2 ----------
const BIGSP = { cx: 470, cy: 560, r: 250 };
const SM = { cx: 330, cy: 320, r: 180 };
const SX = 200, SY = 240;
const mkBoxes = (scene: Scene, extra: Partial<Record<number, Partial<ChainBox>>> = {}): ChainBox[] => {
  void scene;
  const vals = [2, 3, 5, 8, 13, 21];
  return vals.map((v, i) => ({ n: i + 1, labelAt: -1, val: v, valAt: -100, ...(extra[i + 1] ?? {}) }));
};

const S2R: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tSnip = W(scene, 0, 'Snip');
  const tFlat = W(scene, 0, 'lay it flat');
  const p = ease(f, tFlat, 44);
  const cut = ease(f, tSnip + 10, 12);
  const open = f > tSnip && f < tFlat ? 22 - 18 * Math.abs(Math.sin((f - tSnip) / 4)) : 4;
  const l2 = at(scene, 2, 0), l3 = at(scene, 3, 0), l4 = at(scene, 4, 0);
  const sc = ease(f, tSnip - 14, 10) * (1 - ease(f, tFlat - 6, 8));
  const jx = BIGSP.cx + BIGSP.r * Math.cos((-120 * Math.PI) / 180), jy = BIGSP.cy + BIGSP.r * Math.sin((-120 * Math.PI) / 180);
  const sx1 = sqx(SX, 0) + SQ / 2, sx6 = sqx(SX, 5) + SQ / 2;
  const bo = ease(f, at(scene, 1, 0.35), 12);
  const boxes: ChainBox[] = [
    { n: 1, labelAt: W(scene, 2, 'A row of one'), val: 2, valAt: W(scene, 2, 'two ways'), minis: [{ s: 'R', at: W(scene, 2, 'red or blue') }, { s: 'B', at: W(scene, 2, 'or blue') }] },
    { n: 2, labelAt: W(scene, 2, 'A row of two'), val: 3, valAt: W(scene, 2, 'Three ways'), minis: [{ s: 'BB', at: W(scene, 2, 'blue blue') }, { s: 'BR', at: W(scene, 2, 'blue red') }, { s: 'RB', at: W(scene, 2, 'or red blue') }], extra: { s: 'RR', at: W(scene, 2, 'or red blue', 14) } },
    ...[3, 4, 5, 6].map((n) => ({ n, labelAt: at(scene, 3, 0.05) })),
  ];
  const gen = (extraSq: string, t: number, e?: number) => (
    <Fade a={t} b={e}>
      <div style={{ position: 'absolute', left: 1000, top: 250, height: 110, width: 380, borderRadius: 24, background: C.violetSoft, border: `5px dashed ${C.violet}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 46, fontWeight: 800, color: C.violet }}>any good row</div>
      <Sv>
        {[...extraSq].map((c, i) => (
          <g key={i}>
            <rect x={1398 + i * 122} y={250} width={SQ} height={SQ} rx={18} fill={c === 'R' ? RED : BLUE} />
            {extraSq.length === 2 && i === 0 && <rect x={1398 - 6} y={244} width={SQ + 12} height={SQ + 12} rx={22} fill="none" stroke={C.amber} strokeWidth={8} opacity={ease(f, t + 14, 10)} />}
            <text x={1398 + i * 122 + SQ / 2} y={250 + SQ * 0.68} textAnchor="middle" fontSize={56} fontWeight={900} fill="#fff">{c}</text>
          </g>
        ))}
      </Sv>
      <Say x={1378} y={262} start={t} size={60} color={C.muted} weight={900}>+</Say>
    </Fade>
  );
  return (
    <Bg>
      <Sv>
        <Defs />
        <Morph {...BIGSP} n={6} x={SX} y={SY} p={p} paint={[]} />
        <G a={tSnip} b={tFlat + 6}>
          <line x1={BIGSP.cx} y1={BIGSP.cy} x2={BIGSP.cx + (jx - BIGSP.cx) * cut} y2={BIGSP.cy + (jy - BIGSP.cy) * cut} stroke={ERRC} strokeWidth={8} strokeDasharray="14 10" />
        </G>
        <Scissors x={jx - 20} y={jy - 14} open={open} rot={-120 + 180} o={sc} />
        {p > 0.999 && (
          <g opacity={bo}>
            <path d={`M ${sx1} ${SY - 10} C ${sx1} ${SY - 70}, ${sx1 + 120} ${SY - 70}, ${sx1 + 220} ${SY - 60}`} fill="none" stroke={C.muted} strokeWidth={7} strokeDasharray="12 10" strokeLinecap="round" />
            <path d={`M ${sx6} ${SY - 10} C ${sx6} ${SY - 70}, ${sx6 - 120} ${SY - 70}, ${sx6 - 220} ${SY - 60}`} fill="none" stroke={C.muted} strokeWidth={7} strokeDasharray="12 10" strokeLinecap="round" />
            <XMark x={(sx1 + sx6) / 2} y={SY - 56} size={18} />
          </g>
        )}
      </Sv>
      <Say x={1000} y={SY + 30} start={W(scene, 1, "DON'T")} end={l2} size={54} color={ERR} weight={900}>ends don&apos;t touch</Say>
      <Chain boxes={boxes} start={l2 - 2} />
      {gen('B', W(scene, 3, 'it ends in blue'), l4)}
      {gen('BR', W(scene, 4, 'it ends in red'))}
    </Bg>
  );
};

const S2B: SceneComponent = ({ scene }) => {
  const l1 = at(scene, 1, 0);
  const e = [W(scene, 0, 'Two plus'), W(scene, 1, 'three plus five'), W(scene, 1, 'five plus eight'), W(scene, 1, 'eight plus thirteen')];
  const boxes: ChainBox[] = [
    { n: 1, labelAt: -1, val: 2 }, { n: 2, labelAt: -1, val: 3 },
    { n: 3, labelAt: -1, val: 5, valAt: W(scene, 0, 'five.') },
    { n: 4, labelAt: -1, val: 8, valAt: W(scene, 1, 'is eight') },
    { n: 5, labelAt: -1, val: 13, valAt: W(scene, 1, 'is thirteen') },
    { n: 6, labelAt: -1, val: 21, valAt: W(scene, 1, 'is twenty-one') },
  ];
  const eq = (t: [string, string, string], at3: [number, number, number], end?: number) => (
    <EqSteps x={1000} y={330} size={72} end={end} pieces={[{ tex: t[0], at: at3[0] }, { tex: t[1], at: at3[1] }, { tex: t[2], at: at3[2] }]} />
  );
  return (
    <Bg>
      <Sv>
        <Morph {...SM} n={6} x={SX} y={SY} p={1} paint={[]} />
      </Sv>
      <Card x={1000} y={170} w={850} start={W(scene, 0, 'each count')} style={{ fontSize: 44, fontWeight: 800, textAlign: 'center', padding: '14px 24px' }}>new count = sum of the two counts before it</Card>
      <Chain boxes={boxes} />
      <SumArcs a={1} b={2} c={3} start={e[0]} end={e[1] - 6} />
      <SumArcs a={2} b={3} c={4} start={e[1]} end={e[2] - 6} />
      <SumArcs a={3} b={4} c={5} start={e[2]} end={e[3] - 6} />
      <SumArcs a={4} b={5} c={6} start={e[3]} end={at(scene, 1, 1) + 99} />
      {eq(['2', '+3', '=5'], [e[0], W(scene, 0, 'three is'), W(scene, 0, 'five.')], l1 + 2)}
      {eq(['3', '+5', '=8'], [e[1], W(scene, 1, 'plus five is'), W(scene, 1, 'is eight')], W(scene, 1, 'five plus eight') - 4)}
      {eq(['5', '+8', '=13'], [e[2], W(scene, 1, 'plus eight is'), W(scene, 1, 'is thirteen')], W(scene, 1, 'eight plus thirteen') - 4)}
      {eq(['8', '+13', '=21'], [e[3], W(scene, 1, 'plus thirteen is'), W(scene, 1, 'is twenty-one')])}
    </Bg>
  );
};

const S2T: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = at(scene, 1, 0), l2 = at(scene, 2, 0), l3 = at(scene, 3, 0), l4 = at(scene, 4, 0);
  const tTape = W(scene, 0, 'tape the ends');
  const p = f < l1 ? 1 - ease(f, tTape, 40) : ease(f, l1, 32);
  const tRed = W(scene, 1, 'both ends are red'), tBlue = W(scene, 1, 'two and five');
  const paint: Paint = [{ c: RED, o: ease(f, tRed, 10) }, { c: BLUE, o: ease(f, tBlue, 10) }, null, null, { c: BLUE, o: ease(f, tBlue + 8, 10) }, { c: RED, o: ease(f, tRed + 6, 10) }];
  const tapeO = ease(f, tTape + 30, 10) * (1 - ease(f, l1 + 6, 8));
  const j = -Math.PI / 2;
  const tx = SM.cx + SM.r * 0.95 * Math.cos(j), ty = SM.cy + SM.r * 0.95 * Math.sin(j);
  const t6 = W(scene, 0, 'Sections six and one');
  const gO = ease(f, t6, 8) * (1 - ease(f, l1, 8)) * (0.7 + 0.3 * Math.sin((f - t6) / 5));
  const boxes: ChainBox[] = mkBoxes(scene, { 6: { ring: C.amber, ringAt: W(scene, 0, 'Twenty-one'), ringEnd: l1 } });
  const strips = ['RBBBBR', 'RBBRBR', 'RBRBBR'];
  const sT = [W(scene, 2, 'blue blue'), W(scene, 2, 'blue red'), W(scene, 2, 'or red blue')];
  const tDrop = W(scene, 2, 'three rows');
  const e = (k: number) => <Strip key={k} x={1000} y={190 + k * 84} size={62} gap={10} paint={P(strips[k])} o={ease(f, sT[k], 10) * (1 - ease(f, l3, 8))} strike={ease(f, tDrop + k * 7, 10)} />;
  return (
    <Bg>
      <Sv>
        <Defs />
        <Morph {...SM} n={6} x={SX} y={SY} p={p} paint={paint} stripRing={f >= W(scene, 2, 'middle two') && f < l3 ? { 2: C.violet, 3: C.violet } : {}} glow={[5, 0]} glowO={gO} pointer />
        <Tape x={tx} y={ty} rot={0} o={tapeO} len={120} />
        {range(3).map(e)}
      </Sv>
      <Tag x={1500} y={252} start={W(scene, 2, 'three rows')} end={l3} color={ERR} size={46}>3 to remove</Tag>
      <EqSteps x={1000} y={240} size={76} end={l4} pieces={[{ tex: '21', at: W(scene, 3, 'Twenty-one') }, { tex: '-3', at: W(scene, 3, 'minus three') }, { tex: '=18', at: W(scene, 3, 'eighteen'), color: OK }]} />
      <Fade a={-1} b={l4}><Check x={1000} y={390} start={W(scene, 3, 'Same answer')}>Same answer!</Check></Fade>
      <Card x={1000} y={190} w={850} start={W(scene, 4, 'When would')} style={{ fontSize: 40, fontWeight: 800 }}>Count the reds: small spinners</Card>
      <Card x={1000} y={330} w={850} start={W(scene, 4, 'big spinner')} style={{ fontSize: 40, fontWeight: 800 }}>
        Cut it open: big spinners, like <span style={{ color: VIO, opacity: ease(f, W(scene, 4, 'twelve'), 6) }}>12</span> sections
      </Card>
      <Chain boxes={boxes} />
    </Bg>
  );
};
const Check: React.FC<{ x: number; y: number; start: number; children: React.ReactNode }> = ({ x, y, start, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10);
  if (o < 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 20, fontSize: 56, fontWeight: 900, color: OK, opacity: o }}>
      <svg width={60} height={60}><CheckDot x={30} y={30} r={30} /></svg>
      {children}
    </div>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i, 0);
  const l = [L(0), L(1), L(2), L(3), L(4), L(5), L(6), L(7), L(8)];
  const chip = (letter: string, value: string, a: number, b?: number) => <ChoiceChip x={120} y={150} letter={letter} value={value} start={a} end={b} />;
  // chain rings
  const boxes: ChainBox[] = mkBoxes(scene, {
    5: { ring: ERR, ringAt: W(scene, 2, 'thirteen ways'), ringEnd: l[3] },
    3: { ring: VIO, ringAt: W(scene, 3, 'row of three'), ringEnd: l[5] },
    6: { ring: ERR, ringAt: l[0] + 6, ringEnd: l[1] },
  });
  // L2/L3 figures
  const spCx = 520, spCy = 375, spR = 130;
  const s2 = f >= l[1] && f < l[4];
  const dim2 = (i: number) => (f >= W(scene, 2, 'two to six') && f < l[3] ? (i === 0 ? 0 : 0.7) : 0);
  const tFlip = W(scene, 2, 'can be red');
  const tTwoSix = W(scene, 3, 'two and six');
  const paint2b: Paint = f < tFlip + 6 ? [BLUE] : f < tTwoSix ? [RED] : [RED, { c: BLUE, o: ease(f, tTwoSix, 10) }, null, null, null, { c: BLUE, o: ease(f, tTwoSix + 8, 10) }];
  const tPick = W(scene, 2, 'row of five');
  const five = ease(f, tPick, 12) * (1 - ease(f, l[3], 8));
  const three = ease(f, W(scene, 3, 'row of three'), 12) * (1 - ease(f, l[4] + 60, 8));
  const rRow = (k: number) => P(['RBBBBR', 'RBBRBR', 'RBRBBR'][k]);
  const t7 = W(scene, 6, 'middle two');
  const tTal = ease(f, l[7], 12) * (1 - ease(f, l[8], 10));
  const rowsT: TallyRow[] = [
    { label: '0', labelAt: -100, val: '1', valAt: -100, fade: l[7], fadeBack: W(scene, 7, 'counts too') },
    { label: '1', labelAt: -100, val: '6', valAt: -100 },
    { label: '2', labelAt: -100, val: '9', valAt: -100 },
    { label: '3', labelAt: -100, val: '2', valAt: -100 },
    { label: '4+', labelAt: -100, val: '0', valAt: -100, gray: -100 },
  ];
  void tTal;
  return (
    <Bg>
      {chip('E', '21', l[0], l[1] - 4)}
      {chip('A', '13', l[1], l[5] - 4)}
      {chip('D', '20', l[5], l[7] - 4)}
      {chip('B', '17', l[7], l[8] - 4)}
      <Chain boxes={boxes} />
      {/* L0: E 21 */}
      <Sv>
        <Defs />
        <g opacity={ease(f, l[0], 10) * (1 - ease(f, l[1] - 4, 10))}>
          <Strip x={120} y={290} size={90} gap={10} paint={P('......')} nums ring={f > W(scene, 0, 'six and one') ? { 0: C.amber, 5: C.amber } : {}} />
        </g>
        {/* L1-L3 spinner */}
        <G a={l[1]} b={l[5] - 4}>
          <Spinner cx={spCx} cy={spCy} r={spR} paint={paint2b} nums={() => 1} numSize={40} dim={dim2} />
          <Lock x={wc(spCx, spCy, spR, 0, 6, 0.64)[0]} y={wc(spCx, spCy, spR, 0, 6, 0.64)[1] - 6} s={1} o={s2 && f < tFlip ? 1 : 0} />
        </G>
        <G a={tPick} b={l[3]}>
          <Strip x={900} y={300} size={90} gap={10} paint={P('.....')} nums numFrom={2} o={five} />
        </G>
        <G a={W(scene, 3, 'row of three')} b={l[5] - 4}>
          <Strip x={900} y={300} size={90} gap={10} paint={P('...')} nums numFrom={3} o={three} />
        </G>
        {/* L5-L6 strips */}
        <G a={W(scene, 5, 'one clashing row')} b={l[6]}>
          <Strip x={120} y={290} size={90} gap={10} paint={rRow(0)} nums />
        </G>
        <G a={l[6]} b={l[7] - 4}>
          <Strip x={120} y={268} size={58} gap={8} paint={rRow(0)} strike={ease(f, W(scene, 6, 'That row'), 10)} />
          <Strip x={120} y={338} size={58} gap={8} paint={rRow(1)} o={ease(f, t7, 10)} boxFrom={2} boxTo={3} ring={{ 3: C.amber }} strike={ease(f, W(scene, 6, 'three to drop'), 10)} />
          <Strip x={120} y={408} size={58} gap={8} paint={rRow(2)} o={ease(f, t7 + 14, 10)} boxFrom={2} boxTo={3} ring={{ 2: C.amber }} strike={ease(f, W(scene, 6, 'three to drop', 8), 10)} />
        </G>
        {/* L7: B 17 */}
        <G a={W(scene, 7, 'all-blue')} b={l[8] - 4}>
          <Spinner cx={1090} cy={370} r={105} paint={P('BBBBBB')} pointer />
        </G>
        {/* L8 habit */}
        <G a={l[8]}>
          <Spinner cx={1500} cy={370} r={135} paint={P('......')} nums={() => 1} numSize={40} glow={[5, 0]} glowO={0.8} />
          <Tape x={1500 + 135 * 0.8 * Math.cos((-120 * Math.PI) / 180)} y={370 + 135 * 0.8 * Math.sin((-120 * Math.PI) / 180)} rot={-30} len={110} />
        </G>
      </Sv>
      <Tag x={780} y={304} start={W(scene, 0, 'forgets')} end={l[1] - 4} color={ERR} size={46}>forgot: 6 touches 1</Tag>
      <Tag x={700} y={330} start={W(scene, 1, 'section one blue')} end={l[2]} color={VIO} size={46}>section 1 stays blue</Tag>
      <Tag x={700} y={190} start={W(scene, 2, 'can be red')} end={l[3]} color={VIO} size={46}>1 can be red, too</Tag>
      <EqSteps x={900} y={180} size={70} end={l[5] - 4} pieces={[{ tex: '13', at: W(scene, 4, 'Thirteen plus') }, { tex: '+5', at: W(scene, 4, 'plus five is') }, { tex: '=18', at: W(scene, 4, 'eighteen'), color: OK }]} />
      <Fade a={W(scene, 4, 'eighteen')} b={l[5] - 4}>
        <svg width={80} height={80} style={{ position: 'absolute', left: 1330, top: 188 }}><CheckDot x={40} y={40} r={36} /></svg>
      </Fade>
      <EqSteps x={1050} y={250} size={64} pieces={[{ tex: '21', at: W(scene, 5, 'twenty-one minus') }, { tex: '-1', at: W(scene, 5, 'minus one') }, { tex: '=20', at: W(scene, 5, 'minus one', 12) }]} o={ease(f, l[5], 6) * (1 - ease(f, l[7] - 4, 10))} />
      <Fade a={-1} b={l[7] - 4}><Strike x={1050} y={282} w={430} start={W(scene, 6, 'three to drop')} /></Fade>
      <Fade a={l[6]} b={l[7] - 4}>
        <Say x={560} y={266} start={W(scene, 6, 'four blues')} size={44} color={C.ink}>red, 4 blues, red</Say>
        <Say x={560} y={346} start={t7} size={42} color={C.violet}>middle 2</Say>
        <Tag x={1050} y={380} start={W(scene, 6, 'three to drop')} color={ERR} size={46}>3 to drop, not 1</Tag>
      </Fade>
      <EqSteps x={120} y={265} size={70} end={l[8] - 4} pieces={[{ tex: '6', at: W(scene, 7, 'six plus') }, { tex: '+9', at: W(scene, 7, 'nine plus') }, { tex: '+2', at: W(scene, 7, 'two:') }, { tex: '=17', at: W(scene, 7, 'two:', 10), color: ERR }]} o={ease(f, l[7], 6)} />
      <Tag x={930} y={170} start={W(scene, 7, 'counts too')} end={l[8] - 4} color={OK} size={46}>counts too!</Tag>
      <Tally x={TX} y={TY} rows={rowsT} start={l[7]} end={l[8] - 4} size={40} pitch={50} w={520} />
      <Card x={120} y={200} w={1000} start={l[8]} style={{ fontSize: 58, fontWeight: 800 }}>On a circle, check where the two ends meet</Card>
    </Bg>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <Bg>
      <Sv>
        <Defs />
        <Spinner cx={620} cy={560} r={260} n={7} nums={(i) => ease(f, at(scene, 0, 0.1) + i * 8, 8)} />
      </Sv>
      <Tag x={1100} y={220} start={-5} color={VIO} size={84}>Your turn!</Tag>
      <Card x={1100} y={400} w={720} start={W(scene, 0, 'same rule')} style={{ fontSize: 56, fontWeight: 800 }}>Same rule: no two reds side by side</Card>
    </Bg>
  );
};

const Try2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  void f;
  return (
    <Bg>
      <Sv>
        <Defs />
        <Spinner cx={520} cy={520} r={240} n={7} nums={() => 1} />
      </Sv>
      <Card x={900} y={170} w={760} start={-5} style={{ fontSize: 50, fontWeight: 800 }}>7 sections. Same rule: no two reds side by side</Card>
      <Countdown scene={scene} seconds={5} x={1570} y={640} tick={TICK} />
    </Bg>
  );
};

// ---------- variant answer ----------
const VA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = at(scene, 1, 0), l2 = at(scene, 2, 0), l3 = at(scene, 3, 0), l4 = at(scene, 4, 0);
  const p = ease(f, W(scene, 0, 'Cut it open'), 40);
  const tRed = W(scene, 1, 'both ends red'), tBlue = W(scene, 1, 'second and sixth');
  const paint: Paint = [{ c: RED, o: ease(f, tRed, 10) }, { c: BLUE, o: ease(f, tBlue, 10) }, null, null, null, { c: BLUE, o: ease(f, tBlue + 10, 10) }, { c: RED, o: ease(f, tRed + 6, 10) }];
  const SMV = { cx: 330, cy: 360, r: 140 };
  const vx = 100, vy = 240;
  const tEnd = endV(scene, 2, -2);
  const dimMain = 1 - 0.7 * ease(f, l3, 10);
  const b2: ChainBox[] = [
    ...mkBoxes(scene, {
      3: { ring: VIO, ringAt: W(scene, 2, 'row of three'), ringEnd: l3 },
      4: { ring: VIO, ringAt: W(scene, 4, 'row of four') },
      6: { ring: VIO, ringAt: W(scene, 3, 'the other six'), ringEnd: l4 },
    }),
    { n: 7, labelAt: at(scene, 0, 0.02), val: 34, valAt: W(scene, 0, 'thirty-four') },
  ];
  const panelSp = (cx: number, paintP: Paint, o: number) => <Spinner cx={cx} cy={310} r={105} n={7} paint={paintP} nums={() => 1} numSize={38} o={o} />;
  const pA = ease(f, l3, 12) * (1 - ease(f, l4, 8));
  const pB = ease(f, l4, 12);
  const P1: Paint = [BLUE, null, null, null, null, null, null];
  const P2: Paint = [RED, BLUE, null, null, null, null, BLUE];
  return (
    <Bg>
      <Sv>
        <Defs />
        <Morph {...SMV} n={7} x={vx} y={vy} p={p} paint={paint} o={dimMain} />
        <G a={W(scene, 2, 'middle three')} b={l3}>
          <rect x={sqx(vx, 2) - 9} y={vy - 9} width={3 * SQ + 2 * 12 + 18} height={SQ + 18} rx={26} fill="none" stroke={C.violet} strokeWidth={8} />
        </G>
        {panelSp(1130, P1, pA)}
        {panelSp(1130, P2, pB)}
        <g opacity={pA}><Strip x={1300} y={255} size={78} gap={8} paint={P('......')} nums numFrom={2} /></g>
        <g opacity={pB}><Strip x={1300} y={255} size={78} gap={8} paint={P('....')} nums numFrom={3} /></g>
      </Sv>
      <Chain boxes={b2} start={-1} />
      <SumArcs a={5} b={6} c={7} start={W(scene, 0, 'Thirteen plus')} end={l1} />
      <EqSteps x={1000} y={250} size={70} end={l2 - 2} pieces={[{ tex: '13', at: W(scene, 0, 'Thirteen') }, { tex: '+21', at: W(scene, 0, 'twenty-one') }, { tex: '=34', at: W(scene, 0, 'thirty-four') }]} />
      <Say x={sqx(vx, 1) - 20} y={vy - 78} start={W(scene, 2, 'middle three')} end={l3} size={44} color={VIO}>row of 3</Say>
      <EqSteps x={1000} y={250} size={70} pieces={[{ tex: '34', at: W(scene, 2, 'Thirty-four') }, { tex: '-5', at: W(scene, 2, 'minus five') }, { tex: '=29', at: W(scene, 2, 'twenty-nine'), color: OK }]} o={ease(f, l2, 6) * (1 - ease(f, l3, 10))} />
      <Fade a={W(scene, 2, 'twenty-nine')} b={l3}>
        <svg width={80} height={80} style={{ position: 'absolute', left: 1490, top: 255 }}><CheckDot x={40} y={40} r={36} /></svg>
      </Fade>
      <Chime at={tEnd} />
      <Say x={1300} y={160} start={W(scene, 3, 'twenty-one ways')} end={l4} size={60} color={VIO} weight={900}>21 ways</Say>
      <Say x={1300} y={160} start={W(scene, 4, 'eight ways')} size={60} color={VIO} weight={900}>8 ways</Say>
      <EqSteps x={1250} y={400} size={60} pieces={[{ tex: '21', at: W(scene, 4, 'Twenty-one plus') }, { tex: '+8', at: W(scene, 4, 'plus eight') }, { tex: '=29', at: W(scene, 4, 'is twenty-nine', 6), color: OK }]} o={ease(f, W(scene, 4, 'Twenty-one plus') - 4, 4)} />
      <Fade a={W(scene, 4, 'is twenty-nine', 6)}>
        <svg width={80} height={80} style={{ position: 'absolute', left: 1640, top: 385 }}><CheckDot x={40} y={40} r={36} /></svg>
      </Fade>
    </Bg>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => (
  <Bg>
    <Sv>
      <Defs />
      <Spinner cx={1400} cy={520} r={200} paint={P('......')} nums={() => 1} glow={[5, 0]} glowO={0.9} />
      <Tape x={1400 + 200 * 0.8 * Math.cos((-120 * Math.PI) / 180)} y={520 + 200 * 0.8 * Math.sin((-120 * Math.PI) / 180)} rot={-30} len={100} />
    </Sv>
    <Card x={100} y={190} w={880} start={at(scene, 0, 0.1)} style={{ fontSize: 58, fontWeight: 800 }}>On a circle, the first and last sections are neighbors too</Card>
    <Card x={100} y={470} w={880} start={at(scene, 1, 0.1)} style={{ fontSize: 54, fontWeight: 800 }}>Count the straight row, then take out the rows whose ends clash</Card>
    <SignOff start={at(scene, 2, 0.1)} text="Go color a spinner!" />
  </Bg>
);

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-few': S1F,
  'sol1-two': S1T,
  'sol1-three': S1H,
  'sol2-row': S2R,
  'sol2-build': S2B,
  'sol2-tape': S2T,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style" /> : null);

// ---------- thumbnail: a round spinner with a few wedges painted, and a small one with the clash ----------
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a"><span style={{ color: RED }}>Red</span> Can&apos;t</span>, <span key="b">Touch <span style={{ color: RED }}>Red</span></span>]}>
    <svg viewBox="0 0 680 600" style={{ width: '100%', height: '100%' }}>
      <Spinner cx={290} cy={350} r={200} paint={P('RBBRB.')} />
      <Spinner cx={530} cy={135} r={120} paint={P('.RR...')} clash={{ i: 1, o: 1 }} pointer={false} xs={1.5} />
    </svg>
  </ThumbFrame>
);
void BW; void boxX; void Lock; void Morph; void GRAYW; void BLUE; void rowsTo; void ChoiceChip; void Chime; void Answer; void Pot; void Brush; void Scissors; void Tally; void ERR; void Strip;
