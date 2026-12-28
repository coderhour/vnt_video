import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Confetti, Mark } from '../../lib/ui';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-28-eleven-digit-sum-29';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const INF = 1e9;
const GRN = C.primary; // odd places
const VIO = C.violet; // even places
const OK = C.green;
const RED = C.red;
const AMB = C.amber;
const BLU = C.blue;
const MUT = '#8d9ab3';
const FAINT = '#c8cddb';
const GF = 'rgba(12, 194, 129, 0.16)';
const VF = 'rgba(123, 97, 255, 0.16)';
const RF = 'rgba(239, 67, 67, 0.12)';
const AF = 'rgba(245, 159, 10, 0.18)';

const bump = (f: number, s: number) => {
  const p = f - s;
  return p < 0 || p > 20 ? 0 : Math.sin((p / 20) * Math.PI);
};
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
/** Scene-relative frame of a spoken phrase in line i (word timing, words.json); throws when the phrase is not there. */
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
/** Frames of spoken words in order (other words in between are skipped). */
const sq = (s: Scene, i: number, words: string) => {
  const ws = WS(s, i);
  let cur = 0;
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

// ---------- building blocks ----------
/** Positioned block that fades (and rises a little) in at `start` and out at `end`. */
const Show: React.FC<{ x: number; y: number; start: number; end?: number; center?: boolean; style?: React.CSSProperties; children?: React.ReactNode }> = ({
  x, y, start, end = INF, center = false, style, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - p) * 14}px)`, opacity: p * (1 - ease(f, end - 8, 8)), ...style }}>
      {children}
    </div>
  );
};

const Lbl: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; style?: React.CSSProperties; children: React.ReactNode }> = ({
  x, y, start, end, size = 52, color = C.ink, weight = 800, center = true, style, children,
}) => (
  <Show x={x} y={y} start={start} end={end} center={center}>
    <span style={{ fontSize: size, fontWeight: weight, color, lineHeight: 1.2, ...style }}>{children}</span>
  </Show>
);

const TexS: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({ x, y, start, end, tex, size = 64, color = C.ink, center = true }) => (
  <Show x={x} y={y} start={start} end={end} center={center}>
    <Tex tex={tex} size={size} color={color} />
  </Show>
);

/** Pieces on one baseline, each fading in at its own frame. */
const Parts: React.FC<{ x: number; y: number; parts: [React.ReactNode, number][]; end?: number; center?: boolean; gap?: number }> = ({ x, y, parts, end = INF, center = true, gap = 18 }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap, transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 8, 8) }}>
      {parts.map(([n, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>{n}</span>
      ))}
    </div>
  );
};

const Pillx: React.FC<{ x: number; y: number; start: number; end?: number; color: string; soft?: boolean; size?: number; children: React.ReactNode }> = ({ x, y, start, end, color, soft = false, size = 52, children }) => {
  const f = useCurrentFrame();
  if (f < start || (end !== undefined && f >= end)) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(-50%) scale(${Math.min(1.08, p)})`, opacity: ease(f, start, 6) * (end === undefined ? 1 : 1 - ease(f, end - 8, 8)), whiteSpace: 'nowrap', background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `5px solid ${color}` : 'none', borderRadius: 999, padding: '8px 30px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

/** A white card (rectangle) in frame coordinates. */
const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string; bg?: string; dim?: number; children?: React.ReactNode }> = ({ x, y, w, h, start, end, color = C.line, bg = '#fff', dim = 1, children }) => (
  <Show x={x} y={y} start={start} end={end} style={{ width: w, height: h, boxSizing: 'border-box', background: bg, border: `6px solid ${color}`, borderRadius: 28, boxShadow: '0 6px 20px rgba(30,40,80,0.08)', opacity: dim }}>
    {children}
  </Show>
);

const StrikeLine: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const FADE = (f: number, s: number, e: number) => ease(f, s, 8) * (1 - ease(f, e - 8, 8));
const OKF = 'rgba(33, 196, 93, 0.16)';

// ---------- digit tiles ----------
type Col = 'g' | 'v' | 'r' | 'o' | 'a';
/** [frame, text, colour, dashed]: the tile shows the last step whose frame has passed. */
type Step = [number, string, Col?, boolean?];
type TileSpec = { seq?: Step[]; fs?: number; vis?: number; ring?: [number, string] };
const STY: Record<Col, { b: string; bg: string; fg: string }> = {
  g: { b: GRN, bg: GF, fg: GRN },
  v: { b: VIO, bg: VF, fg: VIO },
  r: { b: RED, bg: RF, fg: RED },
  o: { b: OK, bg: OKF, fg: OK },
  a: { b: AMB, bg: AF, fg: AMB },
};
const CX6 = [510, 690, 870, 1050, 1230, 1410];
const CX5 = [600, 780, 960, 1140, 1320];
const CX4 = [690, 870, 1050, 1230];
const CX3 = [780, 960, 1140];
/** Team colour of tile i in a row of n (places count from the right: odd places teal, even places violet). */
const team = (n: number, i: number): Col => ((n - i) % 2 === 1 ? 'g' : 'v');
/** Tiles that are on screen from the start with their team colours and digits. */
const solid = (digits: string, at = 0): TileSpec[] => digits.split('').map((d, i) => ({ seq: [[at, d, team(digits.length, i)]] }));

const Tile: React.FC<{ x: number; y: number; s: number; spec: TileSpec; f: number }> = ({ x, y, s, spec, f }) => {
  const cur = (spec.seq ?? []).filter((st) => f >= st[0]).pop();
  const st = cur && cur[2] ? STY[cur[2]] : null;
  return (
    <>
      <div style={{ position: 'absolute', left: x - 75 * s, top: y - 75 * s, width: 150 * s, height: 150 * s, boxSizing: 'border-box', borderRadius: 24 * s, border: `${Math.max(4, 6 * s)}px ${cur && cur[3] ? 'dashed' : 'solid'} ${st ? st.b : '#cfd4e2'}`, background: st ? st.bg : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: (cur && cur[1].length > 1 ? spec.fs ?? 100 : 100) * s, fontWeight: 900, color: st ? st.fg : C.ink, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', whiteSpace: 'nowrap' }}>
        {cur ? cur[1] : ''}
      </div>
      {spec.ring && f >= spec.ring[0] && (
        <div style={{ position: 'absolute', left: x - 75 * s - 14, top: y - 75 * s - 14, width: 150 * s + 28, height: 150 * s + 28, boxSizing: 'border-box', borderRadius: 34 * s, border: `8px solid ${spec.ring[1]}`, opacity: ease(f, spec.ring[0], 8) }} />
      )}
    </>
  );
};

/** A row of tiles with place chips (n ... 1) under them. */
const Strip: React.FC<{ cx: number[]; y?: number; s?: number; specs: TileSpec[]; chips?: boolean; chipAt?: number[]; chipColAt?: number; start?: number; end?: number }> = ({
  cx, y = 330, s = 1, specs, chips = true, chipAt, chipColAt = 0, start = 0, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const n = cx.length;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, start, 8) * (1 - ease(f, end - 8, 8)) }}>
      {cx.map((c, i) => {
        const x = 960 + (c - 960) * s;
        const sp = specs[i] ?? {};
        if (sp.vis !== undefined && f < sp.vis) return null;
        const place = n - i;
        const colr = f < chipColAt ? MUT : place % 2 === 1 ? GRN : VIO;
        const ca = chipAt ? chipAt[i] : start;
        return (
          <div key={i}>
            <div style={{ opacity: sp.vis !== undefined ? ease(f, sp.vis, 8) : 1 }}>
              <Tile x={x} y={y} s={s} spec={sp} f={f} />
            </div>
            {chips && f >= ca && (
              <div style={{ position: 'absolute', left: x - 33, top: y + 120 * s - 33, width: 66, height: 66, boxSizing: 'border-box', borderRadius: 33, border: `5px solid ${colr}`, background: '#fff', textAlign: 'center', lineHeight: '56px', fontSize: 48, fontWeight: 900, color: colr, opacity: ease(f, ca, 6) }}>{place}</div>
            )}
          </div>
        );
      })}
    </div>
  );
};

/** Team sum box ("odd team = 20"), centred at x. */
const TeamBox: React.FC<{ x: number; y?: number; start: number; end?: number; odd: boolean; val: string; valAt?: number }> = ({ x, y = 600, start, end, odd, val, valAt = 0 }) => {
  const f = useCurrentFrame();
  const col = odd ? GRN : VIO;
  return (
    <Card x={x - 235} y={y} w={470} h={110} start={start} end={end} color={col} bg={odd ? GF : VF}>
      <div style={{ textAlign: 'center', lineHeight: '98px', fontSize: 50, fontWeight: 900, color: col, whiteSpace: 'nowrap' }}>
        {odd ? 'odd team' : 'even team'} <span style={{ color: C.ink }}>= {f >= valAt ? val : '?'}</span>
      </div>
    </Card>
  );
};

// ---------- question card and choices ----------
const CHOICES = ['2,999', '19,919', '20,999', '29,909', '90,992'];
const ChoiceRow: React.FC<{ x: number; y: number; start?: (i: number) => number; hi?: { i: number; at: number }; pulse?: number[]; size?: number; center?: boolean }> = ({ x, y, start, hi, pulse, size = 48, center = false }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20, transform: center ? 'translateX(-50%)' : undefined }}>
      {CHOICES.map((c, i) => {
        const s = start ? start(i) : 0;
        const on = hi && hi.i === i && f >= hi.at;
        const p = ease(f, s, 10);
        return (
          <div key={i} style={{ opacity: p, transform: `translateY(${(1 - p) * 24}px) scale(${on ? 1 + 0.12 * pop(f, hi!.at) - 0.12 : 1 + 0.12 * (pulse ? bump(f, pulse[i]) : 0)})`, background: on ? OK : C.card, color: on ? '#fff' : C.ink, borderRadius: 18, padding: '10px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.09)', display: 'flex', alignItems: 'center', gap: 10, whiteSpace: 'nowrap' }}>
            <span style={{ color: on ? '#fff' : C.muted, fontSize: size * 0.7 }}>{'ABCDE'[i]}</span>
            {c}
            {on && (
              <svg width={size * 0.9} height={size * 0.9} viewBox="0 0 54 54">
                <circle cx={27} cy={27} r={27} fill="#fff" />
                <path d="M15 28 L24 37 L40 19" stroke={OK} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            )}
          </div>
        );
      })}
    </div>
  );
};

const QCard: React.FC<{ x: number; y: number; w: number; start: number; end?: number; size?: number; children: React.ReactNode }> = ({ x, y, w, start, end, size = 60, children }) => (
  <Show x={x} y={y} start={start} end={end} style={{ width: w, boxSizing: 'border-box', background: '#fff', borderRadius: 28, padding: '26px 40px', fontSize: size, fontWeight: 700, lineHeight: 1.35, whiteSpace: 'normal', textAlign: 'center', boxShadow: '0 6px 24px rgba(30,40,80,0.10)' }}>
    {children}
  </Show>
);
const Q = (m1: number, m2: number, m3: number) => (
  <>
    What is the <Mark on={m1}>smallest positive integer</Mark> that is <Mark on={m2}>divisible by 11</Mark> and has <Mark on={m3}>digit sum 29</Mark>?
  </>
);

/** Teal / violet coloured sum like `9 + 9 = 18`. */
const tg = (s: string) => String.raw`\textcolor{#0cc281}{${s}}`;
const tv = (s: string) => String.raw`\textcolor{#7b61ff}{${s}}`;

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const end = scene.frames - 6;
  const row = (n: number, y: number, at: number) => {
    const cx = range(n).map((k) => 960 + (k - (n - 1) / 2) * 180);
    return (
      <>
        <Strip cx={cx} y={y} s={0.8} specs={range(n).map(() => ({}))} chips={false} start={at} end={end} />
        <Show x={1480} y={y - 50} start={at + 8} end={end} center>
          <div style={{ width: 90, height: 90, borderRadius: 45, background: AMB, color: '#fff', fontSize: 64, fontWeight: 900, textAlign: 'center', lineHeight: '90px', boxShadow: '0 4px 14px rgba(30,40,80,0.15)' }}>?</div>
        </Show>
      </>
    );
  };
  void f;
  return (
    <>
      {row(4, 330, wf(scene, 0, 'four'))}
      {row(5, 560, wf(scene, 0, 'five'))}
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const cs = [wf(scene, 3, 'choice a'), wf(scene, 3, 'choice b'), wf(scene, 4, 'choice c'), wf(scene, 4, 'choice d'), wf(scene, 5, 'choice e')];
  return (
    <>
      <QCard x={210} y={265} w={1500} start={-20} size={60}>{Q(wf(scene, 1, 'smallest'), wf(scene, 2, 'divisible'), wf(scene, 2, 'add up'))}</QCard>
      <ChoiceRow x={960} y={505} center start={() => -20} pulse={cs} size={52} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t1 = wf(scene, 0, 'fewer');
  const t2 = wf(scene, 0, 'equal');
  const mini = (xs: number[], y: number, at: number, first?: string[]) => (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, at, 10) }}>
      {xs.map((x, k) => (
        <Tile key={k} x={x} y={y} s={0.53} f={f} spec={first && first[k] ? { seq: [[0, first[k], 'a']] } : {}} />
      ))}
    </div>
  );
  const A = [150, 242, 334];
  const B = range(6).map((k) => 520 + 92 * k);
  const B3 = [520, 612, 704];
  return (
    <>
      <QCard x={110} y={185} w={1700} start={-20} size={50}>{Q(-20, -20, -20)}</QCard>
      {mini(A, 480, t1)}
      {mini(B, 480, t1)}
      <Lbl x={420} y={448} start={t1} size={80} color={C.ink} weight={900}>{'<'}</Lbl>
      <Lbl x={1050} y={452} start={t1 + 10} size={52} color={BLU} center={false}>fewer digits: smaller number</Lbl>
      {mini(A, 600, t2, ['1'])}
      {mini(B3, 600, t2, ['2'])}
      <Lbl x={420} y={568} start={t2} size={80} color={C.ink} weight={900}>{'<'}</Lbl>
      <Lbl x={800} y={572} start={wf(scene, 0, 'front')} size={52} color={BLU} center={false}>same length: smaller front digit wins</Lbl>
      <ChoiceRow x={960} y={735} center start={() => -20} size={48} />
    </>
  );
};

// ---------- pause scenes ----------
const Pause1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={100} y={260} w={1200} start={0} size={52}>{Q(-20, -20, -20)}</QCard>
    <ChoiceRow x={100} y={520} size={48} />
    <Pillx x={700} y={680} start={10} color={GRN} size={52}>Comment your answer!</Pillx>
    <Countdown scene={scene} seconds={5} x={1620} y={560} tick={TICK} />
  </>
);

// ---------- solution 1: the test for eleven ----------
const SolTest: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const fr = wf(scene, 1, 'from the right');
  const oddAt = wf(scene, 1, 'odd places');
  const evenAt = wf(scene, 1, 'even places');
  const chipAt = range(6).map((i) => fr + 8 + (5 - i) * 9);
  const chipColAt = oddAt; // chips take their team colour as the teams are named
  const [t1, t2, t3] = [wf(scene, 3, 'one plus one'), wf(scene, 3, 'minus two'), wf(scene, 3, 'is zero')];
  return (
    <>
      <TeamBox x={700} start={L(0, 0.3)} end={L(3, 0)} odd val="?" />
      <TeamBox x={1220} start={L(0, 0.5)} end={L(3, 0)} odd={false} val="?" />
      <Strip cx={CX6} specs={range(6).map(() => ({}))} chipAt={chipAt} chipColAt={chipColAt} start={L(1, 0)} end={L(3, 0)} />
      <Lbl x={700} y={500} start={oddAt} end={L(3, 0)} size={48} color={GRN}>odd places: 1, 3, 5</Lbl>
      <Lbl x={1220} y={500} start={evenAt} end={L(3, 0)} size={48} color={VIO}>even places: 2, 4, 6</Lbl>
      <Card x={210} y={730} w={1500} h={100} start={L(2, 0.05)} end={L(3, 0)} color={BLU}>
        <div style={{ textAlign: 'center', paddingTop: 2 }}>
          <Tex tex={String.raw`\textcolor{#0cc281}{\text{odd sum}} - \textcolor{#7b61ff}{\text{even sum}} = \text{a multiple of } 11`} size={56} />
        </div>
      </Card>
      <Pillx x={1660} y={590} start={wf(scene, 2, 'multiple')} end={L(3, 0)} color={AMB} size={50}>0 counts</Pillx>
      {/* the example 121 */}
      <Strip cx={CX3} specs={[{ seq: [[t1, '1', 'g']] }, { seq: [[t2, '2', 'v']] }, { seq: [[t1 + 10, '1', 'g']] }]} chipAt={[L(3, 0.1), L(3, 0.1), L(3, 0.1)]} start={L(3, 0.05)} />
      <Parts x={960} y={580} parts={[
        [<Tex key="a" tex={tg('1 + 1')} size={72} />, t1],
        [<Tex key="b" tex={String.raw`-\ ` + tv('2')} size={72} />, t2],
        [<Tex key="c" tex="= 0" size={72} />, t3],
      ]} />
      <TexS x={960} y={720} start={wf(scene, 3, 'and one hundred')} tex={String.raw`121 = 11 \times 11`} size={80} color={OK} />
    </>
  );
};

// ---------- solution 1: split 29 ----------
const SolSplit: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const bx = (u: number) => 235 + 50 * u;
  const dx = [330, 770, 1210, 1650];
  const dots = [0, 11, 22, 33];
  const eq = wf(scene, 3, 'equally');
  const tw = wf(scene, 4, 'which is');
  return (
    <>
      {/* line 0: a bar of 29 split into two parts at an unknown spot */}
      <Show x={0} y={300} start={L(0, 0.15)} end={L(1, 0)}>
        <div style={{ position: 'relative', width: 1920, height: 80 }}>
          {range(29).map((u) => (
            <div key={u} style={{ position: 'absolute', left: bx(u), top: 0, width: 46, height: 70, borderRadius: 8, background: u < 14 ? 'rgba(61,126,255,0.35)' : 'rgba(141,154,179,0.35)', border: `3px solid ${u < 14 ? BLU : MUT}`, boxSizing: 'border-box' }} />
          ))}
          <div style={{ position: 'absolute', left: bx(14) - 48, top: -22, width: 96, height: 110, borderRadius: 55, background: '#fff', border: `6px solid ${AMB}`, boxSizing: 'border-box', textAlign: 'center', lineHeight: '98px', fontSize: 72, fontWeight: 900, color: AMB }}>?</div>
        </div>
      </Show>
      <Lbl x={bx(6)} y={215} start={L(0, 0.2)} end={L(1, 0)} size={52} color={BLU}>one team sum</Lbl>
      <Lbl x={bx(21)} y={215} start={L(0, 0.25)} end={L(1, 0)} size={52} color={MUT}>the other</Lbl>
      <TexS x={960} y={470} start={wf(scene, 0, 'odd')} end={L(1, 0)} tex={String.raw`\text{odd number} + \text{even number} = 29`} size={84} />
      {/* line 1-2: the difference */}
      <Lbl x={960} y={290} start={L(1, 0.05)} end={L(3, 0)} size={56} color={MUT}>difference of the two sums</Lbl>
      <Show x={dx[0]} y={400} start={L(1, 0.1)} end={L(3, 0)}>
        <div style={{ width: dx[3] - dx[0], height: 10, borderRadius: 5, background: '#c8cddb' }} />
      </Show>
      {dots.map((d, k) => {
        const hit = k === 0 ? wf(scene, 1, 'zero') : k === 2 ? wf(scene, 1, 'twenty two') : k === 3 ? wf(scene, 2, 'thirty three') : INF;
        const ringAt = k === 1 ? wf(scene, 2, 'is eleven') : INF;
        const bad = f >= hit;
        return (
          <div key={d}>
            <Show x={dx[k] - 30} y={375} start={L(1, 0.1 + 0.05 * k)} end={L(3, 0)}>
              <div style={{ width: 60, height: 60, borderRadius: 30, background: bad ? RF : '#fff', border: `6px solid ${bad ? RED : f >= ringAt ? OK : BLU}`, boxSizing: 'border-box' }} />
            </Show>
            <Lbl x={dx[k]} y={455} start={L(1, 0.1 + 0.05 * k)} end={L(3, 0)} size={60} weight={900} color={bad ? RED : f >= ringAt ? OK : C.ink}>{d}</Lbl>
            {bad && <StrikeLine x={dx[k] - 45} y={486} w={90} start={hit} end={L(3, 0)} />}
          </div>
        );
      })}
      <Pillx x={960} y={620} start={wf(scene, 1, 'odd number')} end={wf(scene, 2, 'too big')} color={AMB} size={54}>must be odd</Pillx>
      <Pillx x={960} y={620} start={wf(scene, 2, 'too big')} end={wf(scene, 2, 'so the difference')} color={RED} size={54}>more than 29</Pillx>
      <Pillx x={960} y={620} start={wf(scene, 2, 'so the difference')} end={L(3, 0)} color={OK} size={60}>difference = 11</Pillx>
      {/* line 3: take the eleven off, share the rest */}
      <TexS x={960} y={290} start={L(3, 0.05)} tex={String.raw`29 - 11 = 18`} size={84} end={L(4, 0)} />
      <Card x={510} y={470} w={900} h={120} start={wf(scene, 3, 'and eighteen')} end={eq} color={BLU}>
        <div style={{ textAlign: 'center', lineHeight: '108px', fontSize: 64, fontWeight: 900 }}>18</div>
      </Card>
      {/* lines 3-4: nine each, then 9 + 11 */}
      <Card x={510} y={470} w={430} h={120} start={eq} color={BLU}>
        <div style={{ textAlign: 'center', lineHeight: '108px', fontSize: 64, fontWeight: 900 }}>9</div>
      </Card>
      <Card x={980} y={470} w={430} h={120} start={eq} color={f >= tw ? OK : BLU}>
        <div style={{ textAlign: 'center', lineHeight: '108px', fontSize: 64, fontWeight: 900 }}>{f >= tw ? 20 : 9}</div>
      </Card>
      <Lbl x={725} y={410} start={wf(scene, 4, 'smaller sum')} size={48} color={MUT}>smaller sum</Lbl>
      <Lbl x={1195} y={410} start={wf(scene, 4, 'bigger sum')} size={48} color={MUT}>bigger sum</Lbl>
      <TexS x={960} y={690} start={wf(scene, 4, 'nine plus eleven')} tex={String.raw`9 + 11 = 20`} size={84} />
    </>
  );
};

// ---------- solution 1: how many digits ----------
const SolLength: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const three = wf(scene, 0, 'three places');
  return (
    <>
      {/* line 0: two digits reach 18, so three places */}
      <Lbl x={960} y={150} start={L(0, 0.05)} end={L(1, 0)} size={56} color={BLU}>one team adds up to 20</Lbl>
      <Strip cx={CX3} chips={false} start={L(0, 0.1)} end={L(1, 0)} specs={[{ seq: [[0, '9']] }, { seq: [[0, '9']] }, { seq: [[three, '?', 'a', true]], vis: three }]} />
      <TexS x={870} y={500} start={wf(scene, 0, 'two digits')} end={L(1, 0)} tex={String.raw`9 + 9 = 18`} size={84} />
      <Pillx x={1330} y={520} start={wf(scene, 0, 'eighteen')} end={L(1, 0)} color={RED} size={54}>less than 20</Pillx>
      {/* line 1: four digits */}
      <Strip cx={CX4} start={L(1, 0)} end={L(2, 0)} specs={range(4).map(() => ({}))} chipAt={range(4).map(() => L(1, 0.1))} />
      <Lbl x={640} y={560} start={wf(scene, 1, 'two odd')} end={L(2, 0)} size={54} color={GRN} weight={900}>2 odd places</Lbl>
      <Lbl x={1280} y={560} start={wf(scene, 1, 'two even')} end={L(2, 0)} size={54} color={VIO} weight={900}>2 even places</Lbl>
      <Lbl x={1560} y={330} start={wf(scene, 1, 'not enough')} end={L(2, 0)} size={150} color={RED} weight={900}>✗</Lbl>
      <Pillx x={960} y={700} start={wf(scene, 1, 'not enough')} end={L(2, 0)} color={RED} size={58}>not enough!</Pillx>
      {/* lines 2-3: five digits */}
      <Strip cx={CX5} start={L(2, 0)} specs={range(5).map(() => ({}))} chipAt={range(5).map(() => L(2, 0.1))} />
      <Lbl x={640} y={560} start={wf(scene, 2, 'three odd')} end={L(3, 0)} size={54} color={GRN} weight={900}>3 odd places</Lbl>
      <Lbl x={1280} y={560} start={wf(scene, 2, 'two even')} end={L(3, 0)} size={54} color={VIO} weight={900}>2 even places</Lbl>
      <TeamBox x={700} start={wf(scene, 3, 'odd team')} odd val="20" valAt={wf(scene, 3, 'twenty')} />
      <TeamBox x={1220} start={wf(scene, 3, 'even team')} odd={false} val="9" valAt={wf(scene, 3, 'makes nine')} />
    </>
  );
};

// ---------- solution 1: build from the front ----------
const SolBuild: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const one = wf(scene, 0, 'be one', 1);
  const crossed = wf(scene, 1, 'only reach');
  const two = wf(scene, 2, 'is two', 1);
  const nines = wf(scene, 2, 'both nines');
  const zero = wf(scene, 3, 'be zero', 1);
  const nine = wf(scene, 3, 'is nine', 1);
  const fin = wf(scene, 5, 'twenty');
  const specs: TileSpec[] = [
    { seq: [[one, '1', 'g'], [crossed, '1', 'r'], [two, '2', 'g'], [fin, '2', 'o']] },
    { seq: [[zero, '0?', 'a', true], [fin, '0', 'o']], fs: 70 },
    { seq: [[nines, '9', 'g'], [fin, '9', 'o']] },
    { seq: [[nine, '9', 'v'], [fin, '9', 'o']] },
    { seq: [[nines + 8, '9', 'g'], [fin, '9', 'o']] },
  ];
  return (
    <>
      <Strip cx={CX5} specs={specs} chipAt={range(5).map(() => -20)} />
      <StrikeLine x={CX5[0] - 60} y={324} w={120} start={crossed} end={two} />
      <TeamBox x={700} start={-20} end={L(5, 0)} odd val="20" />
      <TeamBox x={1220} start={-20} end={L(5, 0)} odd={false} val="9" />
      <Parts x={560} y={735} end={L(2, 0)} parts={[[<Tex key="a" tex={String.raw`20 - 1 = 19`} size={64} />, wf(scene, 1, 'nineteen')]]} />
      <Parts x={1360} y={735} end={L(2, 0)} parts={[[<Tex key="a" tex={String.raw`9 + 9 = 18`} size={64} />, wf(scene, 1, 'eighteen')]]} />
      <TexS x={960} y={735} start={nines + 14} end={L(3, 0)} tex={String.raw`2 + 9 + 9 = 20`} size={72} />
      <TexS x={960} y={735} start={nine + 6} end={L(5, 0)} tex={String.raw`0 + 9 = 9`} size={72} />
      <Pillx x={960} y={495} start={fin} color={OK} size={68}>20,999</Pillx>
      <ChoiceRow x={960} y={735} center hi={{ i: 2, at: fin }} start={() => L(5, 0)} size={48} />
      <Confetti x={960} y={520} start={fin} seed={29} />
      <Chime start={lineEnd(scene, 5)} />
      <TexS x={960} y={612} start={wf(scene, 6, 'eleven times')} tex={String.raw`11 \times 1{,}909 = 20{,}999`} size={72} />
    </>
  );
};

// ---------- solution 2: cut down from all nines ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const col = (n: number, extra: Record<number, Step[]> = {}): TileSpec[] =>
    range(n).map((i) => ({ seq: [[0, '9', team(n, i)] as Step, ...(extra[i] ?? [])] }));
  const stag = wf(scene, 0, 'all nines');
  // the difference line of lines 2-3: -8 .. 12
  const x1 = (v: number) => 960 + 74 * (v - 2);
  const walk0 = wf(scene, 2, 'we need');
  const tw = (f - walk0) / 10;
  const wn = Math.max(0, Math.min(7, Math.floor(tw)));
  const wv = wn >= 7 ? 7 : wn + ease(f, walk0 + wn * 10, 8);
  // the difference line of line 5: -15 .. 35
  const x2 = (v: number) => 960 + 34 * (v - 10);
  const LY = 700;
  const LY2 = 680;
  const evenX: [number, number][] = [[0, wf(scene, 5, 'keep it')], [22, wf(scene, 5, 'keep it')]];
  const outs: [number, number][] = [[-11, wf(scene, 5, 'negative eleven')], [33, wf(scene, 5, 'thirty three')]];
  const aim = wf(scene, 5, 'aim');
  return (
    <>
      {/* line 0: three nines */}
      <Strip cx={CX3} chips={false} start={L(0, 0.1)} end={L(1, 0)} specs={range(3).map((k) => ({ seq: [[0, '9']] as Step[], vis: stag + k * 10 }))} />
      <TexS x={960} y={560} start={wf(scene, 0, 'only reach')} end={L(1, 0)} tex={String.raw`3 \times 9 = 27`} size={84} />
      <Pillx x={960} y={700} start={wf(scene, 0, 'too few')} end={L(1, 0)} color={RED} size={58}>too few</Pillx>
      {/* lines 1-3: four nines */}
      <Strip cx={CX4} start={L(1, 0)} end={L(4, 0)} specs={col(4, { 0: [[wf(scene, 2, 'a cut'), '8', 'r']] })} />
      <Pillx x={690} y={155} start={wf(scene, 2, 'a cut')} end={L(4, 0)} color={RED} size={48}>1 cut</Pillx>
      <TexS x={960} y={560} start={wf(scene, 1, 'seven too')} end={L(2, 0)} tex={String.raw`36 - 29 = 7`} size={80} />
      <TexS x={960} y={690} start={wf(scene, 1, 'starts at')} end={L(2, 0)} tex={tg('18') + '-' + tv('18') + '= 0'} size={80} />
      <Lbl x={960} y={530} start={L(2, 0.1)} end={L(4, 0)} size={48} color={MUT}>difference</Lbl>
      <Show x={x1(-8)} y={LY - 25} start={L(2, 0.1)} end={L(4, 0)}>
        <div style={{ width: x1(12) - x1(-8), height: 10, borderRadius: 5, background: '#c8cddb', marginTop: 20 }} />
      </Show>
      {range(21).map((k) => {
        const v = k - 8;
        const lit = v % 2 !== 0 && Math.abs(v) <= 7 && f >= wf(scene, 3, 'odd difference') + (v + 7) * 2;
        const bad = (v === 0 && f >= wf(scene, 3, 'zero')) || (v === 11 && f >= wf(scene, 3, 'eleven'));
        return (
          <div key={v}>
            <Show x={x1(v) - 18} y={LY - 18} start={L(2, 0.1)} end={L(4, 0)}>
              <div style={{ width: 36, height: 36, borderRadius: 18, boxSizing: 'border-box', background: lit ? AMB : bad ? RF : '#fff', border: `5px solid ${lit ? AMB : bad ? RED : '#9aa6c0'}` }} />
            </Show>
            <Lbl x={x1(v)} y={LY + 28} start={L(2, 0.1)} end={L(4, 0)} size={48} weight={800} color={bad ? RED : lit ? AMB : C.ink}>{v < 0 ? `−${-v}` : v}</Lbl>
            {bad && <Lbl x={x1(v)} y={LY - 120} start={L(3, 0)} end={L(4, 0)} size={80} color={RED} weight={900}>✕</Lbl>}
          </div>
        );
      })}
      <Show x={x1(wv) - 26} y={LY - 26} start={walk0 - 6} end={L(4, 0)}>
        <div style={{ width: 52, height: 52, borderRadius: 26, background: BLU, border: '5px solid #fff', boxSizing: 'border-box', boxShadow: '0 3px 10px rgba(30,40,80,0.3)' }} />
      </Show>
      {/* lines 4-8: five nines */}
      <Strip cx={CX5} start={L(4, 0)} specs={col(5, {
        0: [[wf(scene, 8, 'leaving two'), '2', 'g'], [wf(scene, 9, 'twenty'), '2', 'o']],
        1: [[wf(scene, 8, 'leaving zero'), '0', 'v'], [wf(scene, 9, 'twenty'), '0', 'o']],
        2: [[wf(scene, 9, 'twenty'), '9', 'o']],
        3: [[wf(scene, 9, 'twenty'), '9', 'o']],
        4: [[wf(scene, 9, 'twenty'), '9', 'o']],
      })} />
      <TexS x={960} y={560} start={wf(scene, 4, 'sixteen too')} end={L(5, 0)} tex={String.raw`45 - 29 = 16`} size={80} />
      <TexS x={960} y={690} start={wf(scene, 4, 'starts at')} end={L(5, 0)} tex={tg('27') + '-' + tv('18') + '= 9'} size={80} />
      {/* line 5: the difference line, -15 .. 35 */}
      <Show x={x2(-15)} y={LY2 - 5} start={L(5, 0.05)} end={L(6, 0)}>
        <div style={{ width: x2(35) - x2(-15), height: 10, borderRadius: 5, background: '#c8cddb' }} />
      </Show>
      <Show x={x2(-7)} y={LY2 - 40} start={wf(scene, 5, 'sixteen cuts')} end={L(6, 0)} style={{ width: x2(25) - x2(-7), height: 76, background: 'rgba(33,196,93,0.18)', border: `5px solid ${OK}`, borderRadius: 18, boxSizing: 'border-box' }} />
      <Lbl x={x2(9)} y={505} start={wf(scene, 5, 'sixteen cuts')} end={L(6, 0)} size={48} color={OK} weight={900}>it can reach −7 … 25</Lbl>
      <Show x={x2(9) - 22} y={LY2 - 22} start={L(5, 0.05)} end={L(6, 0)}>
        <div style={{ width: 44, height: 44, borderRadius: 22, background: BLU, border: '5px solid #fff', boxSizing: 'border-box', boxShadow: '0 3px 10px rgba(30,40,80,0.3)' }} />
      </Show>
      <Lbl x={x2(9)} y={574} start={L(5, 0.05)} end={L(6, 0)} size={48} color={BLU} weight={900}>start</Lbl>
      <Lbl x={x2(9) - 8} y={LY2 + 38} start={L(5, 0.05)} end={L(6, 0)} size={48} color={BLU} weight={900}>9</Lbl>
      {evenX.map(([v, s]) => (
        <div key={v}>
          <Lbl x={x2(v)} y={LY2 + 38} start={s} end={L(6, 0)} size={48} color={RED} weight={900}>{v}</Lbl>
          <Lbl x={x2(v)} y={LY2 - 40} start={s} end={L(6, 0)} size={80} color={RED} weight={900}>✕</Lbl>
          <Lbl x={x2(v)} y={LY2 + 86} start={s} end={L(6, 0)} size={48} color={RED}>even</Lbl>
        </div>
      ))}
      {outs.map(([v, s]) => (
        <div key={v}>
          <Lbl x={x2(v)} y={LY2 + 38} start={s} end={L(6, 0)} size={48} color={RED} weight={900}>{v < 0 ? `−${-v}` : v}</Lbl>
          <Lbl x={x2(v)} y={LY2 - 40} start={s} end={L(6, 0)} size={80} color={RED} weight={900}>✕</Lbl>
          <Lbl x={x2(v)} y={LY2 + 86} start={s} end={L(6, 0)} size={48} color={RED}>too far</Lbl>
        </div>
      ))}
      <Show x={x2(11) - 38} y={LY2 - 38} start={aim} end={L(6, 0)}>
        <div style={{ width: 76, height: 76, borderRadius: 38, border: `7px solid ${OK}`, boxSizing: 'border-box' }} />
      </Show>
      <Lbl x={x2(11) + 30} y={LY2 + 38} start={aim} end={L(6, 0)} size={48} color={OK} weight={900}>11</Lbl>
      {/* line 6: the two arrows */}
      {[
        { x: 640, up: true, c: VIO, t: 'even cut: +1', s: wf(scene, 6, 'even place') },
        { x: 1280, up: false, c: GRN, t: 'odd cut: −1', s: wf(scene, 6, 'odd place') },
      ].map((a) => (
        <div key={a.t}>
          <Show x={a.x - 60} y={520} start={a.s} end={L(7, 0)}>
            <svg width={120} height={220} viewBox="0 0 120 220">
              {a.up ? (
                <path d="M60 210 L60 40 M18 82 L60 30 L102 82" stroke={a.c} strokeWidth={22} fill="none" strokeLinecap="round" strokeLinejoin="round" />
              ) : (
                <path d="M60 10 L60 180 M18 138 L60 190 L102 138" stroke={a.c} strokeWidth={22} fill="none" strokeLinecap="round" strokeLinejoin="round" />
              )}
            </svg>
          </Show>
          <Lbl x={a.x} y={760} start={a.s} end={L(7, 0)} size={56} color={a.c} weight={900}>{a.t}</Lbl>
        </div>
      ))}
      {/* line 7 */}
      <TexS x={960} y={505} start={wf(scene, 7, 'to go up')} end={L(8, 0)} tex={'9 ' + tv('+ 9') + tg('- 7') + '= 11'} size={84} />
      <Lbl x={960} y={635} start={wf(scene, 7, 'use nine')} end={L(8, 0)} size={48} weight={800}>
        <span style={{ color: VIO }}>9 even cuts</span> and <span style={{ color: GRN }}>7 odd cuts</span>
      </Lbl>
      <TexS x={960} y={735} start={wf(scene, 7, 'nine plus')} end={L(8, 0)} tex={tv('9') + '+' + tg('7') + String.raw`= 16 \text{ cuts}`} size={80} />
      {/* line 8 */}
      <Lbl x={690} y={552} start={wf(scene, 8, 'first digit')} end={L(9, 0)} size={56} color={GRN}>first digit</Lbl>
      <Lbl x={690} y={692} start={wf(scene, 8, 'second')} end={L(9, 0)} size={56} color={VIO}>second digit</Lbl>
      <TexS x={1150} y={540} start={wf(scene, 8, 'loses seven')} end={L(9, 0)} tex={tg('9 - 7 = 2')} size={76} />
      <TexS x={1150} y={680} start={wf(scene, 8, 'loses nine')} end={L(9, 0)} tex={tv('9 - 9 = 0')} size={76} />
      {/* line 9 */}
      <Pillx x={960} y={560} start={wf(scene, 9, 'twenty')} color={OK} size={84}>20,999</Pillx>
      <Pillx x={960} y={720} start={wf(scene, 9, 'pick')} color={BLU} soft size={48}>use it when the digits are almost all nines</Pillx>
      <Confetti x={960} y={540} start={wf(scene, 9, 'twenty')} seed={31} />
      <Chime start={lineEnd(scene, 9)} />
    </>
  );
};

// ---------- traps ----------
const Tick: React.FC<{ x: number; y: number; start: number; end?: number; children: React.ReactNode }> = ({ x, y, start, end, children }) => (
  <Pillx x={x} y={y} start={start} end={end} color={OK} size={50}>✓ {children}</Pillx>
);
const Cross: React.FC<{ x: number; y: number; start: number; end?: number; children: React.ReactNode }> = ({ x, y, start, end, children }) => (
  <Pillx x={x} y={y} start={start} end={end} color={RED} size={50}>✗ {children}</Pillx>
);
const Head: React.FC<{ s: number; e?: number; letter: string; val: string; note?: React.ReactNode }> = ({ s, e, letter, val, note }) => (
  <Lbl x={960} y={160} start={s} end={e} size={60} weight={900}>
    <span style={{ color: MUT }}>{letter}</span> {val} {note}
  </Lbl>
);

const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  // D above C (line 5)
  const rowD = '29909', rowC = '20999';
  const small = (digits: string, rings: Record<number, [number, string]>): TileSpec[] =>
    digits.split('').map((d, i) => ({ seq: [[0, d, team(5, i)] as Step], ring: rings[i] }));
  return (
    <>
      {/* A */}
      <Head s={L(0, 0)} e={L(2, 0)} letter="A" val="2,999" />
      <Strip cx={CX4} start={L(0, 0.05)} end={L(2, 0)} specs={solid('2999')} />
      <Tick x={960} y={600} start={wf(scene, 0, 'smallest')} end={L(1, 0)}>digit sum 29</Tick>
      <Parts x={640} y={580} end={L(2, 0)} parts={[[<Tex key="a" tex={tg('9 + 9 = 18')} size={64} />, wf(scene, 1, 'odd places')]]} />
      <Parts x={1280} y={580} end={L(2, 0)} parts={[[<Tex key="a" tex={tv('2 + 9 = 11')} size={64} />, wf(scene, 1, 'even places')]]} />
      <TexS x={700} y={690} start={wf(scene, 1, 'difference is')} end={L(2, 0)} tex={String.raw`18 - 11 = 7`} size={72} />
      <Cross x={1400} y={690} start={wf(scene, 1, 'is seven', 1)} end={L(2, 0)}>not a multiple of 11</Cross>
      {/* B */}
      <Head s={L(2, 0)} e={L(4, 0)} letter="B" val="19,919" />
      <Strip cx={CX5} start={L(2, 0.05)} end={L(4, 0)} specs={solid('19919')} />
      <Parts x={600} y={590} end={L(4, 0)} parts={[[<Tex key="a" tex={tg('1 + 9 + 9 = 19')} size={64} />, wf(scene, 2, 'into nineteen', 1)]]} />
      <Parts x={1320} y={590} end={L(4, 0)} parts={[[<Tex key="a" tex={tv('9 + 1 = 10')} size={64} />, wf(scene, 2, 'and ten') + 4]]} />
      <TexS x={700} y={700} start={wf(scene, 3, 'difference is')} end={L(4, 0)} tex={String.raw`19 - 10 = 9`} size={72} />
      <Cross x={1400} y={700} start={wf(scene, 3, 'not eleven')} end={L(4, 0)}>not a multiple of 11</Cross>
      {/* D */}
      <Head s={L(4, 0)} e={L(5, 0)} letter="D" val="29,909" />
      <Strip cx={CX5} start={L(4, 0.05)} end={L(5, 0)} specs={solid('29909')} />
      <TeamBox x={700} y={560} start={wf(scene, 4, 'twenty', 0, 1)} end={L(5, 0)} odd val="20" />
      <TeamBox x={1220} y={560} start={wf(scene, 4, 'and nine')} end={L(5, 0)} odd={false} val="9" />
      <Tick x={700} y={730} start={wf(scene, 4, 'pass both')} end={L(5, 0)}>digit sum 29</Tick>
      <Tick x={1260} y={730} start={wf(scene, 4, 'pass both') + 14} end={L(5, 0)}>divisible by 11</Tick>
      {/* D above C */}
      <Show x={330} y={290} start={L(5, 0)} end={L(6, 0)} center><span style={{ fontSize: 56, fontWeight: 900 }}><span style={{ color: MUT }}>D</span> 29,909</span></Show>
      <Show x={330} y={490} start={L(5, 0)} end={L(6, 0)} center><span style={{ fontSize: 56, fontWeight: 900 }}><span style={{ color: MUT }}>C</span> 20,999</span></Show>
      <Strip cx={CX5} y={320} s={0.8} chips={false} start={L(5, 0)} end={L(6, 0)} specs={small(rowD, { 1: [wf(scene, 5, 'second place'), RED] })} />
      <Strip cx={CX5} y={520} s={0.8} chips={false} start={L(5, 0)} end={L(6, 0)} specs={small(rowC, { 1: [wf(scene, 5, 'zero there'), OK] })} />
      <Lbl x={1480} y={298} start={wf(scene, 5, 'second place')} end={L(6, 0)} size={52} color={RED} weight={900}>9 is bigger</Lbl>
      <Lbl x={1480} y={498} start={wf(scene, 5, 'zero there')} end={L(6, 0)} size={52} color={OK} weight={900}>0 is smaller</Lbl>
      {/* E */}
      <Head s={L(6, 0)} letter="E" val="90,992" />
      <Strip cx={CX5} start={L(6, 0.05)} specs={solid('90992').map((sp, i) => (i === 4 ? { ...sp, ring: [wf(scene, 6, 'two is'), RED] as [number, string] } : i === 0 ? { ...sp, ring: [wf(scene, 6, 'at the front', 2), RED] as [number, string] } : sp))} />
      <Tick x={700} y={600} start={wf(scene, 6, 'passes too')}>digit sum 29</Tick>
      <Tick x={1260} y={600} start={wf(scene, 6, 'passes too') + 14}>divisible by 11</Tick>
      <Pillx x={960} y={740} start={wf(scene, 6, 'at the end')} color={RED} size={54}>the 2 belongs up front</Pillx>
    </>
  );
};

// ---------- variant ----------
const VQ = (m1: number, m2: number, m3: number) => (
  <>
    The digits add up to <Mark on={m1}>30</Mark>. What is the <Mark on={m2}>smallest</Mark> such number that is <Mark on={m3}>divisible by 11</Mark>?
  </>
);
const Variant: SceneComponent = ({ scene }) => (
  <QCard x={210} y={300} w={1500} start={0} size={64}>{VQ(wf(scene, 0, 'thirty'), wf(scene, 1, 'smallest'), wf(scene, 1, 'divisible'))}</QCard>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <QCard x={100} y={300} w={1200} start={0} size={52}>{VQ(0, 0, 0)}</QCard>
    <Pillx x={700} y={600} start={10} color={GRN} size={52}>Comment your answer!</Pillx>
    <Countdown scene={scene} seconds={5} x={1620} y={560} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const dx = [460, 960, 1460];
  const x0 = wf(scene, 0, 'zero or');
  const fin = wf(scene, 6, 'six');
  const six = wf(scene, 3, 'at least six', 2);
  const nine3 = wf(scene, 3, 'at most nine', 2);
  const link2 = wf(scene, 4, 'works the same');
  const nines = wf(scene, 4, 'two nines', 1);
  const specs: TileSpec[] = [
    { seq: [[0, '', 'v'], [six, '6', 'v'], [fin, '6', 'o']] },
    { seq: [[0, '', 'g'], [link2, '15−9', 'g', true], [fin, '6', 'o']], fs: 52 },
    { seq: [[0, '', 'v'], [nine3, '9', 'v'], [fin, '9', 'o']] },
    { seq: [[0, '', 'g'], [nines, '9', 'g'], [fin, '9', 'o']] },
  ];
  specs[2].seq = [[0, '', 'v'], [nine3, '9', 'v'], [fin, '9', 'o']];
  const arc = (a: number, b: number, c: string, at0: number, end: number, lift: number) => (
    <Show x={0} y={0} start={at0} end={end}>
      <svg width={1920} height={400} viewBox="0 0 1920 400" style={{ position: 'absolute', left: 0, top: 0 }}>
        <path d={`M${a} 238 C${a} ${238 - lift}, ${b} ${238 - lift}, ${b} 238`} stroke={c} strokeWidth={8} fill="none" strokeLinecap="round" strokeDasharray="4 16" />
      </svg>
    </Show>
  );
  return (
    <>
      {/* line 0: the difference is 0 or 22, not 11 */}
      <Lbl x={960} y={250} start={L(0, 0.05)} end={L(1, 0)} size={56} color={MUT}>difference of the two sums</Lbl>
      <Show x={dx[0]} y={400} start={L(0, 0.1)} end={L(1, 0)}>
        <div style={{ width: dx[2] - dx[0], height: 10, borderRadius: 5, background: '#c8cddb' }} />
      </Show>
      {[0, 11, 22].map((d, k) => {
        const bad = k === 1;
        return (
          <div key={d}>
            <Show x={dx[k] - 30} y={375} start={L(0, 0.1 + 0.06 * k)} end={L(1, 0)}>
              <div style={{ width: 60, height: 60, borderRadius: 30, background: bad ? RF : '#fff', border: `6px solid ${bad ? RED : BLU}`, boxSizing: 'border-box' }} />
            </Show>
            <Lbl x={dx[k]} y={455} start={L(0, 0.1 + 0.06 * k)} end={L(1, 0)} size={60} weight={900} color={bad ? RED : C.ink}>{d}</Lbl>
          </div>
        );
      })}
      <StrikeLine x={dx[1] - 45} y={486} w={90} start={wf(scene, 0, 'even number')} end={L(1, 0)} />
      <Pillx x={dx[1]} y={600} start={wf(scene, 0, 'even number')} end={L(1, 0)} color={RED} size={54}>11 is odd</Pillx>
      <Pillx x={960} y={720} start={x0} end={L(1, 0)} color={OK} size={54}>an even difference: 0 or 22</Pillx>
      {/* line 1: 22 means 26 and 4 */}
      <Strip cx={CX3} chips={false} start={L(1, 0.05)} end={L(2, 0)} specs={range(3).map((k) => ({ seq: [[0, '', 'g']] as Step[], vis: wf(scene, 1, 'needs three') + k * 8 }))} />
      <Lbl x={960} y={450} start={wf(scene, 1, 'needs three')} end={L(2, 0)} size={52} color={GRN} weight={900}>3 places for 26</Lbl>
      <TexS x={700} y={570} start={wf(scene, 1, 'twenty two means')} end={L(2, 0)} tex={String.raw`26 + 4 = 30`} size={72} />
      <TexS x={1260} y={570} start={wf(scene, 1, 'twenty two means') + 20} end={L(2, 0)} tex={String.raw`26 - 4 = 22`} size={72} />
      <Pillx x={960} y={710} start={wf(scene, 1, 'at least')} end={L(2, 0)} color={AMB} size={58}>5 digits or more</Pillx>
      {/* lines 2-6: four digits, 15 and 15 */}
      <Strip cx={CX4} start={wf(scene, 2, 'try four')} specs={specs} />
      <TexS x={960} y={560} start={wf(scene, 2, 'zero means')} end={wf(scene, 2, 'try four')} tex={String.raw`15 + 15 = 30`} size={84} />
      <TexS x={700} y={560} start={wf(scene, 2, 'try four')} end={L(3, 0)} tex={String.raw`15 + 15 = 30`} size={72} />
      <TexS x={700} y={690} start={wf(scene, 2, 'three digits')} end={wf(scene, 2, 'try four')} tex={String.raw`3 \times 9 = 27`} size={72} />
      <Pillx x={1260} y={700} start={wf(scene, 2, 'only reach')} end={wf(scene, 2, 'try four')} color={RED} size={54}>too few</Pillx>
      <Lbl x={1260} y={578} start={wf(scene, 2, 'two places')} end={L(3, 0)} size={52} color={MUT}>2 places on each team</Lbl>
      {arc(CX4[0], CX4[2], VIO, wf(scene, 3, 'partner'), L(4, 0), 120)}
      <TexS x={960} y={600} start={wf(scene, 3, 'fifteen minus')} end={L(4, 0)} tex={tv('15 - 9 = 6')} size={80} />
      {arc(CX4[1], CX4[3], GRN, link2, L(5, 0), 120)}
      <TexS x={960} y={600} start={wf(scene, 4, 'both front')} end={fin} tex={tv('15 - 9') + String.raw`\quad ` + tg('15 - 9')} size={72} />
      <Pillx x={960} y={560} start={fin} color={OK} size={90}>6,699</Pillx>
      <Confetti x={960} y={600} start={fin} seed={37} />
      <Chime start={lineEnd(scene, 6)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const panel = (x: number, s: number, c: string, children: React.ReactNode, k: number) => (
    <Card key={k} x={x} y={300} w={500} h={320} start={s} end={L(1, 0)} color={c}>
      <div style={{ textAlign: 'center', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center', fontSize: 56, fontWeight: 900, color: C.ink, lineHeight: 1.3 }}><div>{children}</div></div>
    </Card>
  );
  return (
    <>
      {panel(130, L(0, 0.1), BLU, <>digit sum<br /><span style={{ fontSize: 96 }}>29</span></>, 0)}
      {panel(710, wf(scene, 0, 'two team'), GRN, <>two team sums<br /><span style={{ fontSize: 80 }}><span style={{ color: GRN }}>20</span> | <span style={{ color: VIO }}>9</span></span></>, 1)}
      {panel(1290, wf(scene, 0, 'build'), OK, <>build from<br />the front</>, 2)}
      <Lbl x={670} y={405} start={wf(scene, 0, 'two team')} end={L(1, 0)} size={90} color={C.ink} weight={900}>→</Lbl>
      <Lbl x={1250} y={405} start={wf(scene, 0, 'build')} end={L(1, 0)} size={90} color={C.ink} weight={900}>→</Lbl>
      <SignOff start={at(scene, 1, 0.1)} text="Happy solving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-test': SolTest,
  'sol1-split': SolSplit,
  'sol1-length': SolLength,
  'sol1-build': SolBuild,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): blank tiles with a "..." tile, a "÷ 11" stamp and a "sum = 29" brace. No digits, no team colours, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Pass the', <span key="u" style={{ color: RED }}>11 Test</span>]}>
    <div style={{ position: 'relative', width: 700, height: 600 }}>
      {['', '', '…', ''].map((t, k) => (
        <div key={k} style={{ position: 'absolute', left: k * 172, top: 90, width: 160, height: 190, boxSizing: 'border-box', borderRadius: 30, border: `9px ${t ? 'dashed' : 'solid'} #9aa6c0`, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 120, fontWeight: 900, color: '#9aa6c0', boxShadow: '0 6px 16px rgba(30,40,80,0.12)' }}>{t}</div>
      ))}
      <svg width={688} height={90} viewBox="0 0 688 90" style={{ position: 'absolute', left: 0, top: 300 }}>
        <path d="M10 10 C10 60, 340 40, 344 80 C348 40, 678 60, 678 10" stroke={BLU} strokeWidth={10} fill="none" strokeLinecap="round" />
      </svg>
      <div style={{ position: 'absolute', left: 180, top: 410, background: BLU, color: '#fff', borderRadius: 999, padding: '4px 34px', fontSize: 80, fontWeight: 900, boxShadow: '0 6px 16px rgba(30,40,80,0.2)' }}>sum = 29</div>
      <div style={{ position: 'absolute', left: 470, top: -34, background: AMB, color: '#fff', borderRadius: 999, padding: '4px 30px', fontSize: 80, fontWeight: 900, boxShadow: '0 6px 16px rgba(30,40,80,0.2)', transform: 'rotate(4deg)' }}>÷ 11</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
