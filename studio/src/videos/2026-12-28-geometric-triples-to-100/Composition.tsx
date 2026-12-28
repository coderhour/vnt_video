import { staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { Answer, Confetti, Mark, Pill } from '../../lib/ui';
import { SignOff } from '../../lib/Brand';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-28-geometric-triples-to-100';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const col = (c: string, t: string) => T`{\color{${c}}${t}}`;
const cG = (t: string) => col(C.primary, t);
const cV = (t: string) => col(C.violet, t);
const cA = (t: string) => col(C.amber, t);
const cR = (t: string) => col(C.red, t);
const AMBER_SOFT = 'rgba(245,159,10,0.16)';
const RED_SOFT = 'rgba(239,67,67,0.12)';

// ---------- word timing (words.json) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));

/** Scene-relative frame of a spoken phrase in line i. A phrase that is not found throws. */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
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
    const toks = after.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
    let found = false;
    for (let k = 0; k + toks.length <= ws.length; k++) {
      if (toks.every((t, j) => ws[k + j][0] === t)) { cur = k + toks.length; found = true; break; }
    }
    if (!found) throw new Error(`after "${after}" not in line ${i} of ${s.id}`);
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

// ---------- helpers ----------
type Fade = { start: number; end?: number };
const useO = (f: number, { start, end }: Fade): React.CSSProperties => {
  const u = fadeUp(f, start);
  return { ...u, opacity: (u.opacity as number) * (end == null ? 1 : fadeTo(f, end, 0, 10)) };
};

const Eq: React.FC<Fade & { x?: number; y: number; tex: string; size?: number; color?: string }> = ({ x = 80, y, start, end, tex, size = 56, color = C.ink }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...useO(f, { start, end }) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Tag: React.FC<Fade & { x: number; y: number; color: string; size?: number; children: React.ReactNode }> = ({ x, y, start, end, color, size = 48, children }) => {
  const f = useCurrentFrame();
  return (
    <Pill x={x} y={y} color={color} style={{ ...useO(f, { start, end }), fontSize: size, whiteSpace: 'nowrap' }}>
      {children}
    </Pill>
  );
};

const Tx: React.FC<Fade & { x: number; y: number; size?: number; color?: string; weight?: number; children: React.ReactNode }> = ({ x, y, start, end, size = 48, color = C.muted, weight = 800, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', fontSize: size, fontWeight: weight, color, ...useO(f, { start, end }) }}>{children}</div>
  );
};

type G = { x0: number; pitch: number; w: number; gap: number };
const G3: G = { x0: 100, pitch: 340, w: 240, gap: 100 }; // chain left of the table (ends x = 1020)
const G3c: G = { x0: 480, pitch: 360, w: 240, gap: 120 }; // chain centred (ends x = 1440)

type BoxSpec = { t?: React.ReactNode; start: number; c?: string; fill?: string; bd?: string };
type ArrSpec = { t?: React.ReactNode; start: number; c: string };

/** A chain of boxes joined by arrows; the label of each arrow sits above the gap. */
const Chain: React.FC<{ g?: G; y?: number; boxes: BoxSpec[]; arrows?: ArrSpec[]; size?: number; end?: number }> = ({ g = G3, y = 300, boxes, arrows = [], size = 58, end }) => {
  const f = useCurrentFrame();
  const o = end == null ? 1 : fadeTo(f, end, 0, 10);
  return (
    <div style={{ opacity: o }}>
      {boxes.map((b, i) => (
        <div
          key={i}
          style={{
            position: 'absolute', left: g.x0 + g.pitch * i, top: y, width: g.w, height: 120, borderRadius: 28,
            background: b.fill ?? C.card, border: `5px solid ${b.bd ?? C.line}`, color: b.c ?? C.ink, fontSize: size, fontWeight: 900,
            display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap',
            boxShadow: '0 6px 20px rgba(30,40,80,0.08)', ...fadeUp(f, b.start),
          }}
        >
          {b.t}
        </div>
      ))}
      {arrows.map((a, i) => {
        const gx = g.x0 + g.pitch * i + g.w;
        const p = ease(f, a.start, 10);
        return (
          <div key={i} style={{ opacity: p }}>
            <svg style={{ position: 'absolute', left: gx, top: y + 60 - 15 }} width={g.gap} height={30} viewBox={`0 0 ${g.gap} 30`}>
              <path d={`M6 15 H${g.gap - 8} M${g.gap - 24} 4 L${g.gap - 7} 15 L${g.gap - 24} 26`} stroke={a.c} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            {a.t != null && (
              <div style={{ position: 'absolute', left: gx + g.gap / 2 - 90, top: y - 92, width: 180, height: 80, display: 'flex', alignItems: 'flex-end', justifyContent: 'center', whiteSpace: 'nowrap', transform: `scale(${0.7 + 0.3 * p})` }}>
                {a.t}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

const xr = (r: string, color: string, size = 54) => <Tex tex={T`\times ${r}`} size={size} color={color} />;
const Tk = (t: string, size = 52, color: string = C.ink) => <Tex tex={t} size={size} color={color} />;

const QCard: React.FC<{ x: number; y: number; w: number; size?: number; start?: number; children: React.ReactNode }> = ({ x, y, w, size = 48, start = 4, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 32, padding: '24px 44px', fontSize: size, fontWeight: 600, lineHeight: 1.45, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, start) }}>
      {children}
    </div>
  );
};

const CHO = ['53', '96', '105', '114', '210'];
const ChoiceBar: React.FC<{ x?: number; y: number; bad?: boolean[]; good?: boolean; start?: number; size?: number }> = ({ x = 100, y, bad = [], good = false, start = 8, size = 52 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, ...fadeUp(f, start) }}>
      {CHO.map((c, i) => {
        const b = bad[i];
        const g = i === 2 && good;
        const color = b ? C.red : g ? C.green : C.ink;
        return (
          <div key={i} style={{ background: b ? RED_SOFT : g ? 'rgba(33,196,93,0.16)' : C.card, border: `5px solid ${b ? C.red : g ? C.green : C.line}`, borderRadius: 20, padding: '8px 24px', fontSize: size, fontWeight: 900, color, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}>
            <span style={{ color: C.muted, fontSize: 48, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

const Mk: React.FC<{ t: string; size?: number }> = ({ t, size = 50 }) => <Tex tex={t} size={size} />;
const QTEXT = (
  <>
    In how many ways can three different integers be chosen from <Mk t={'1'} /> to <Mk t={'100'} /> so that, listed from smallest to largest, they form a geometric sequence?
  </>
);
const QTEXT2 = (
  <>
    Now choose three different whole numbers from <Mk t={'1'} /> to <b style={{ color: C.amber }}>FORTY</b>. How many ways make a geometric sequence, listed from smallest to largest?
  </>
);

/** The question as a figure: a, ar, ar^2 with the limit. */
const QChain: React.FC<{ g?: G; y: number; start: number; limit?: string }> = ({ g = G3, y, start, limit = T`\le 100` }) => (
  <>
    <Chain
      g={g}
      y={y}
      boxes={['a', 'ar', 'ar^2'].map((t, i) => ({ t: Tk(t), start: start + i * 3 }))}
      arrows={[0, 1].map((i) => ({ t: xr('r', C.violet), start: start + 4 + i * 3, c: C.violet }))}
    />
    <Eq x={g.x0 + g.pitch * 2 + g.w + 24} y={y + 20} start={start + 8} tex={limit} color={C.red} />
  </>
);

// ---------- the table (one row per p) ----------
type TRow = { p: string; sq: string; fits: string; qs: string; trip: string };
type TCue = { p?: number; sq?: number; fits?: number; qs?: number; trip?: number };
const COLS = { p: [1080, 90], sq: [1170, 130], fits: [1300, 100], qs: [1400, 320], trip: [1720, 140] } as const;
const TH = 130, TR = 68, T0 = 198;
const ROWS: TRow[] = [
  { p: '2', sq: '4', fits: '25', qs: '1', trip: '25' },
  { p: '3', sq: '9', fits: '11', qs: T`1,2`, trip: '22' },
  { p: '4', sq: '16', fits: '6', qs: T`1,3`, trip: '12' },
  { p: '5', sq: '25', fits: '4', qs: T`1,2,3,4`, trip: '16' },
  { p: '6', sq: '36', fits: '2', qs: T`1,5`, trip: '4' },
  { p: '7', sq: '49', fits: '2', qs: T`1,2,3,4,5,6`, trip: '12' },
  { p: '8', sq: '64', fits: '1', qs: T`1,3,5,7`, trip: '4' },
  { p: '9', sq: '81', fits: '1', qs: T`1,2,4,5,7,8`, trip: '6' },
  { p: '10', sq: '100', fits: '1', qs: T`1,3,7,9`, trip: '4' },
];
const Table: React.FC<{ rows: TRow[]; cues: TCue[]; start: number; qHead?: string; hq?: number; ht?: number; dim?: number; v?: string }> = ({ rows, cues, start, qHead = "q's", hq, ht, dim = 1, v = 'p' }) => {
  const f = useCurrentFrame();
  const cell = (k: keyof typeof COLS, y: number, c: number | undefined, tex: string, color: string, size = 56) => {
    if (c == null) return null;
    return (
      <div key={k + y} style={{ position: 'absolute', left: COLS[k][0], top: y, width: COLS[k][1], height: TR, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap', opacity: ease(f, c, 10) }}>
        <Tex tex={tex} size={size} color={color} />
      </div>
    );
  };
  const head = (k: keyof typeof COLS, s: number | undefined, tex: string) =>
    s == null ? null : (
      <div style={{ position: 'absolute', left: COLS[k][0], top: TH, width: COLS[k][1], height: TR, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap', opacity: ease(f, s, 10) }}>
        <Tex tex={tex} size={48} color={C.muted} />
      </div>
    );
  return (
    <div style={{ opacity: dim }}>
      {head('p', start, v)}
      {head('sq', start, T`${v}^2`)}
      {head('fits', start, T`\text{fits}`)}
      {head('qs', hq, T`\text{${qHead}}`)}
      {head('trip', ht, T`\text{triples}`)}
      {rows.map((r, i) => {
        const y = T0 + i * TR;
        const c = cues[i];
        return (
          <div key={i}>
            {c.p != null && <div style={{ position: 'absolute', left: 1080, top: y + TR - 2, width: 780, height: 2, background: C.line, opacity: ease(f, c.p, 10) }} />}
            {cell('p', y, c.p, r.p, C.ink)}
            {cell('sq', y, c.sq, r.sq, C.muted)}
            {cell('fits', y, c.fits, r.fits, C.primary)}
            {cell('qs', y, c.qs, r.qs, C.ink, 50)}
            {cell('trip', y, c.trip, r.trip, C.violet)}
          </div>
        );
      })}
    </div>
  );
};

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const vals = ['2', '6', '18'];
  const cue = [wf(scene, 0, 'two'), wf(scene, 0, 'six'), wf(scene, 0, 'eighteen')];
  const gh = wf(scene, 1, 'triples like');
  return (
    <>
      <Chain
        g={G3c}
        y={300}
        boxes={vals.map((v, i) => ({ t: f >= cue[i] ? v : '', start: 4 + i * 3, c: C.primary, bd: f >= cue[i] ? C.primary : C.line, fill: f >= cue[i] ? C.primarySoft : C.card }))}
        arrows={[cue[1], cue[2]].map((s) => ({ t: xr('3', C.primary), start: s, c: C.primary }))}
      />
      <div style={{ opacity: 0.5 }}>
        <Chain g={G3c} y={520} boxes={[0, 1, 2].map((i) => ({ t: '?', start: gh + i * 3 }))} />
        <Chain g={G3c} y={680} boxes={[0, 1, 2].map((i) => ({ t: '?', start: gh + 8 + i * 3 }))} />
      </div>
      <Tag x={1470} y={330} start={wf(scene, 1, 'up to')} color={C.amber}>1 to 100</Tag>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={130} w={1800} size={48}>
      In how many ways can <Mark on={wf(scene, 1, 'three different')}>three different</Mark> integers be chosen from{' '}
      <span style={{ whiteSpace: 'nowrap' }}><Mark on={wf(scene, 1, 'from one to one hundred', 1)}><Mk t={'1'} /> to <Mk t={'100'} /></Mark></span> so that, listed from smallest to largest, they form a{' '}
      <Mark on={wf(scene, 2, 'geometric sequence')}>geometric sequence</Mark>?
    </QCard>
    <Eq x={120} y={470} start={wf(scene, 1, 'three different')} tex={T`3\text{ different numbers}`} />
    <Eq x={1000} y={470} start={wf(scene, 1, 'one to one hundred', 0, 0)} tex={T`1\ \text{to}\ 100`} />
    <Eq x={120} y={570} start={wf(scene, 2, 'smallest to largest')} tex={T`a<b<c`} />
    <ChoiceBar x={120} y={700} start={4} size={56} />
  </>
);

const Asked: SceneComponent = ({ scene }) => (
  <>
    <QCard x={90} y={120} w={1740} size={48}>{QTEXT}</QCard>
    <QChain y={430} start={wf(scene, 0, 'geometric means')} />
    <Tag x={1260} y={440} start={wf(scene, 0, 'the ratio')} color={C.violet}>r = ratio</Tag>
    <Tag x={120} y={595} start={wf(scene, 1, 'bigger than one')} color={C.primary}><Tex tex={T`r>1`} size={48} color="#fff" /></Tag>
    <Tag x={380} y={595} start={wf(scene, 1, 'at most one hundred')} color={C.primary}>
      last term <Tex tex={T`\le 100`} size={48} color="#fff" />
    </Tag>
    <ChoiceBar x={120} y={740} start={10} size={48} />
  </>
);

const Pause1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={100} y={130} w={1180} size={48}>{QTEXT}</QCard>
    <ChoiceBar x={100} y={490} start={10} size={48} />
    <QChain y={690} start={14} />
    <Countdown scene={scene} seconds={5} x={1630} y={500} tick={TICK} />
  </>
);

const Sol1Whole: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const R1 = 470, R2 = 570;
  const three = f >= at(scene, 3, 0);
  const k2 = three ? ['a', '3a', '9a'] : ['a', '2a', '4a'];
  const starts = three ? [0, wf(scene, 3, 'ratio three'), wf(scene, 3, 'nine a')] : [wf(scene, 0, 'first term', 1), wf(scene, 1, 'two a'), wf(scene, 1, 'four a')];
  const boxes: BoxSpec[] = k2.map((t, i) => {
    const on = i === 0 ? f >= wf(scene, 0, 'first term', 1) : f >= starts[i];
    return { t: on ? Tk(t, 58) : '', start: 4 + i * 3, c: on ? C.primary : C.ink, bd: on ? C.primary : C.line, fill: on ? C.primarySoft : C.card };
  });
  const arrows: ArrSpec[] = [0, 1].map((i) => ({
    t: xr(three ? '3' : '2', C.primary),
    start: three ? wf(scene, 3, 'ratio three') + 6 * i : wf(scene, 1, 'ratio two') + 8 * i + (i === 1 ? 40 : 0),
    c: C.primary,
  }));
  const L5 = sq(scene, 5, 'six four two two one one one');
  const p5 = wf(scene, 5, 'four through ten');
  const cues: TCue[] = ROWS.map((_, i) => {
    if (i === 0) return { p: wf(scene, 1, 'ratio two'), sq: wf(scene, 4, 'square the ratio'), fits: wf(scene, 2, 'twenty five', 0, 0, 1) };
    if (i === 1) return { p: wf(scene, 3, 'ratio three'), sq: wf(scene, 4, 'square the ratio', 0, 14), fits: wf(scene, 3, 'eleven', 0, 0, 1) };
    return { p: p5 + 4 * (i - 2), sq: p5 + 4 * (i - 2) + 6, fits: L5[i - 2] };
  });
  const lastEnd = at(scene, 6, 0);
  const total = wf(scene, 6, 'fifty three');
  return (
    <>
      <Tag x={80} y={130} start={wf(scene, 0, 'whole number ratios')} color={C.primary}>whole-number ratios</Tag>
      <Chain boxes={boxes} arrows={arrows} />
      <Table rows={ROWS} cues={cues} start={wf(scene, 1, 'ratio two')} v="r" />
      {/* ratio 2 */}
      <Eq y={R1} start={wf(scene, 2, 'at most one hundred')} end={at(scene, 3, 0)} tex={T`4a\le 100`} />
      <Eq y={R2} start={wf(scene, 2, 'one through twenty five')} end={at(scene, 3, 0)} tex={cG(T`a=1,\ 2,\ \dots,\ 25`)} />
      {/* ratio 3 */}
      <Eq y={R1} start={wf(scene, 3, 'nine a')} end={at(scene, 4, 0)} tex={T`9a\le 100`} />
      <Eq y={R2} start={wf(scene, 3, 'eleven')} end={at(scene, 4, 0)} tex={cG(T`9\times 11=99`)} />
      {/* square the ratio */}
      <Eq y={R1} start={wf(scene, 4, 'square the ratio')} end={at(scene, 5, 0)} tex={cG(T`2^2=4\to 25`)} />
      <Eq y={R2} start={wf(scene, 4, 'square the ratio', 0, 22)} end={at(scene, 5, 0)} tex={cG(T`3^2=9\to 11`)} />
      {/* ratio 11 and the total */}
      <Eq y={R1} start={wf(scene, 6, 'one hundred twenty one')} tex={cR(T`11^2=121>100`)} />
      <Eq y={640} start={wf(scene, 6, 'so far')} end={total} tex={T`\text{so far:}\ ?`} size={84} />
      <Eq y={640} start={total} tex={cG(T`\text{so far:}\ 53`)} size={84} />
      <Tx x={80} y={600} start={wf(scene, 5, 'ratios four through ten')} end={lastEnd} size={48}>ratios 4 to 10: square, then divide</Tx>
    </>
  );
};

const Sol1Fraction: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const R1 = 470, R2 = 580, R3 = 690;
  const cues: TCue[] = ROWS.map(() => ({ p: 0, sq: 0, fits: 0 }));
  const genAt = at(scene, 3, 0.05);
  const gen = f >= genAt;
  const [n4, n6, n9] = sq(scene, 1, 'four six nine');
  const nums = [{ t: '4', s: n4 }, { t: '6', s: n6 }, { t: '9', s: n9 }];
  const mid = f >= wf(scene, 6, 'then the');
  const lastK = f >= wf(scene, 6, 'k times p squared');
  const firstK = f >= wf(scene, 5, 'k times q squared');
  const text = (i: number): React.ReactNode => {
    if (!gen) return f >= nums[i].s ? Tk(nums[i].t, 58, '#9a6200') : '';
    if (i === 0) return Tk(firstK ? T`k\,q^2` : 'a', 52, '#9a6200');
    if (i === 1) return Tk(mid ? T`k\,p\,q` : T`a\,p/q`, 52, '#9a6200');
    return Tk(lastK ? T`k\,p^2` : T`a\,p^2/q^2`, 52, '#9a6200');
  };
  const boxes: BoxSpec[] = nums.map((n, i) => {
    const on = gen || f >= n.s;
    return { t: text(i), start: 4, c: '#9a6200', fill: on ? AMBER_SOFT : C.card, bd: on ? C.amber : C.line };
  });
  const pq = f >= wf(scene, 2, 'p over q');
  const arrows: ArrSpec[] = [0, 1].map((i) => ({
    t: pq ? <Tex tex={T`\times\dfrac{p}{q}`} size={52} color={C.amber} /> : <Tex tex={T`\times\dfrac{3}{2}`} size={52} color={C.amber} />,
    start: wf(scene, 1, 'times three over two') + 4 * i,
    c: C.amber,
  }));
  const e5 = at(scene, 5, 0);
  const e6 = at(scene, 6, 0);
  return (
    <>
      <Table rows={ROWS} cues={cues} start={0} dim={0.3} v={pq ? 'p' : 'r'} />
      {/* L0 */}
      <Eq y={R1} start={4} end={at(scene, 2, 0)} tex={T`53\ ?`} size={110} />
      <Tag x={80} y={R3 + 30} start={wf(scene, 0, 'whole')} end={at(scene, 2, 0)} color={C.amber}>whole ratios only?</Tag>
      <Chain boxes={boxes} arrows={arrows} />
      {/* L2 */}
      <Eq y={R1 - 20} start={wf(scene, 2, 'p over q')} end={e5} tex={T`r=\dfrac{p}{q}`} />
      <Tag x={400} y={R1 + 22} start={wf(scene, 2, 'lowest terms')} end={e5} color={C.violet}>lowest terms</Tag>
      {/* L3 */}
      <Eq y={R2 + 30} start={wf(scene, 3, 'multiplies by p')} end={e5} tex={cA(T`\times p`) + T`,\ \ ` + cA(T`\div q`)} />
      <Eq y={R3 + 40} start={wf(scene, 3, 'q twice')} end={e5} tex={T`q\cdot q=q^2`} />
      {/* L4 */}
      <Tag x={440} y={R3 + 40} start={wf(scene, 4, 'share no factor')} end={e5} color={C.violet}>p and q share no factor</Tag>
      {/* L5 */}
      <Eq y={R1} start={wf(scene, 5, 'multiple of q squared')} end={e6} tex={T`\text{multiple of }q^2`} />
      {/* L6 */}
      <Eq y={R1} start={wf(scene, 6, 'k times p squared')} tex={T`k\,p^2\le 100`} />
      <Eq y={R2 + 30} start={wf(scene, 6, 'only p decides')} tex={cG(T`r=3/1:\ 9k\le 100\to 11`)} />
      <Eq y={R3 + 30} start={wf(scene, 6, 'only p decides', 0, 12)} tex={cA(T`r=3/2:\ 9k\le 100\to 11`)} />
    </>
  );
};

const Sol1Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const Y = 470;
  const done = lineEnd(scene, 7);
  const [r8, r9, r10] = sq(scene, 6, 'four six four', 'have');
  const just = wf(scene, 6, 'just one');
  const cancelAt = wf(scene, 2, "can't be two");
  const plain3 = wf(scene, 3, 'one or three');
  const rows = ROWS.map((r, i) => (i === 2 ? { ...r, qs: f >= plain3 ? r.qs : T`1,${cR(T`\cancel{2}`)},3` } : r));
  const cues: TCue[] = ROWS.map(() => ({ p: 0, sq: 0, fits: 0 }));
  const q = [wf(scene, 1, 'q is one'), wf(scene, 1, 'one or two'), cancelAt, wf(scene, 4, 'all four smaller'), wf(scene, 5, 'equal to six', 2), wf(scene, 5, 'equal to seven', 2), r8, r9, r10];
  const t = [wf(scene, 1, 'twenty five triples'), wf(scene, 1, 'twenty two'), wf(scene, 3, 'twelve'), wf(scene, 4, 'sixteen'), wf(scene, 5, 'four'), wf(scene, 5, 'twelve'), just, just, just];
  cues.forEach((c, i) => { c.qs = q[i]; c.trip = t[i]; });
  const ans = wf(scene, 7, 'one hundred five');
  return (
    <>
      <Table rows={rows} cues={cues} start={0} hq={at(scene, 0, 0.3)} ht={at(scene, 0, 0.3)} />
      <Tag x={80} y={130} start={at(scene, 0, 0.3)} end={at(scene, 1, 0)} color={C.amber}>q smaller than p, no shared factor</Tag>
      <Eq y={Y} start={t[0]} end={wf(scene, 1, 'if p is three')} tex={cG(T`1\times 25=25`)} size={84} />
      <Eq y={Y} start={wf(scene, 1, 'eleven each')} end={at(scene, 2, 0)} tex={cG(T`2\times 11=22`)} size={84} />
      <Eq y={Y} start={wf(scene, 2, 'four over two')} end={at(scene, 3, 0)} tex={cR(T`\dfrac{4}{2}=2`)} size={84} />
      <Eq y={Y} start={wf(scene, 3, 'two ratios')} end={at(scene, 4, 0)} tex={cG(T`2\times 6=12`)} size={84} />
      <Eq y={Y} start={wf(scene, 4, 'four ratios')} end={at(scene, 5, 0)} tex={cG(T`4\times 4=16`)} size={84} />
      <Eq y={Y} start={wf(scene, 5, 'two ratios')} end={wf(scene, 5, 'equal to seven')} tex={cG(T`2\times 2=4`)} size={84} />
      <Eq y={Y} start={wf(scene, 5, 'six ratios')} end={at(scene, 6, 0)} tex={cG(T`6\times 2=12`)} size={84} />
      <Eq y={Y} start={wf(scene, 6, 'each ratio gives')} end={at(scene, 7, 0)} tex={cG(T`4\times 1,\ \ 6\times 1,\ \ 4\times 1`)} size={72} />
      <ChoiceBar x={80} y={140} start={at(scene, 7, 0)} good={f >= done} size={48} />
      <Eq y={650} start={at(scene, 7, 0.05)} tex={T`25+22+12+16+4+12`} size={64} />
      <Eq y={740} start={at(scene, 7, 0.05)} end={ans} tex={T`{}+4+6+4=\ ?`} size={64} />
      <Eq y={740} start={ans} tex={T`{}+4+6+4=105`} size={64} />
      <Answer x={600} y={500} value="105" start={done} chime={CHIME} />
      <Confetti x={600} y={500} start={done} seed={7} />
    </>
  );
};

const FamShelf: React.FC<{ x: number; y: number; w?: number; label: string; nums: string; res: string; lab: number; nu: number; rs: number; end?: number }> = ({ x, y, w = 860, label, nums, res, lab, nu, rs, end }) => {
  const f = useCurrentFrame();
  const o = end == null ? 1 : fadeTo(f, end, 0, 10);
  return (
    <div style={{ opacity: o }}>
      <div style={{ position: 'absolute', left: x, top: y, width: w, height: 100, borderRadius: 26, background: C.card, border: `4px solid ${C.line}`, boxShadow: '0 6px 18px rgba(30,40,80,0.06)', ...fadeUp(f, lab) }} />
      <div style={{ position: 'absolute', left: x + 16, top: y + 12, width: 76, height: 76, borderRadius: '50%', background: C.violet, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', ...fadeUp(f, lab) }}>
        <Tex tex={label} size={50} color="#fff" />
      </div>
      <div style={{ position: 'absolute', left: x + 112, top: y + 14, height: 72, display: 'flex', alignItems: 'center', whiteSpace: 'nowrap', opacity: ease(f, nu, 12) }}>
        <Tex tex={nums} size={50} />
      </div>
      <div style={{ position: 'absolute', right: 1920 - x - w + 22, top: y + 14, height: 72, display: 'flex', alignItems: 'center', whiteSpace: 'nowrap', opacity: ease(f, rs, 12) }}>
        <Tex tex={res} size={50} color={C.violet} />
      </div>
    </div>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const done = lineEnd(scene, 11);
  const e5 = at(scene, 5, 0);
  const lit = f >= wf(scene, 1, 'a first and a last');
  const t8 = f >= wf(scene, 2, 'eight is');
  const t18 = f >= wf(scene, 2, 'eighteen is');
  const t12 = f >= wf(scene, 3, 'is twelve', 1);
  const l4 = f >= at(scene, 4, 0); // the pair 8 and 12: no whole middle
  const no = f >= wf(scene, 4, 'never a square');
  const firstT = t8 ? '8' : 'a';
  const lastT = l4 ? '12' : t18 ? '18' : T`ar^2`;
  const midT = no ? T`\times` : l4 ? '?' : t12 ? '12' : lit ? '?' : 'ar';
  const boxes: BoxSpec[] = [
    { t: Tk(firstT, 58, lit ? '#fff' : C.ink), start: 4, fill: lit ? C.violet : C.card, bd: lit ? C.violet : C.line },
    { t: Tk(midT, 58, no ? C.red : t12 && !l4 ? C.primary : C.ink), start: 7, fill: no ? RED_SOFT : t12 && !l4 ? C.primarySoft : C.card, bd: no ? C.red : t12 && !l4 ? C.primary : C.line },
    { t: Tk(lastT, 58, lit ? '#fff' : C.ink), start: 10, fill: lit ? C.violet : C.card, bd: lit ? C.violet : C.line },
  ];
  const F = [
    { l: 6, label: '1', nums: T`1,\ 4,\ 9,\ 16,\ 25,\ 36,\ 49,\ 64,\ 81,\ 100`, res: T`10\times 9/2=45`, nu: wf(scene, 6, 'perfect squares'), rs: wf(scene, 6, 'forty five'), full: true },
    { l: 7, label: '2', nums: T`2,\ 8,\ 18,\ 32,\ 50,\ 72,\ 98`, res: T`7\times 6/2=21`, nu: wf(scene, 7, 'has seven numbers'), rs: wf(scene, 7, 'twenty one pairs') },
    { l: 7, label: '3', nums: T`3,\,12,\,27,\,48,\,75`, res: T`5\times 4/2=10`, nu: wf(scene, 7, 'has five numbers'), rs: wf(scene, 7, 'ten pairs') },
    { l: 8, label: '5', nums: T`5,\,20,\,45,\,80`, res: T`4\times 3/2=6`, nu: wf(scene, 8, 'leftovers five'), rs: wf(scene, 8, 'six pairs') },
    { l: 8, label: '6', nums: T`6,\ 24,\ 54,\ 96`, res: T`4\times 3/2=6`, nu: wf(scene, 8, 'and six'), rs: wf(scene, 8, 'six pairs', 0, 6) },
    { l: 9, label: '7', nums: T`7,\ 28,\ 63`, res: T`3\times 2/2=3`, nu: wf(scene, 9, 'seven'), rs: wf(scene, 9, 'three pairs') },
    { l: 9, label: '10', nums: T`10,\ 40,\ 90`, res: T`3\times 2/2=3`, nu: wf(scene, 9, 'ten'), rs: wf(scene, 9, 'three pairs', 0, 6) },
    { l: 9, label: '11', nums: T`11,\ 44,\ 99`, res: T`3\times 2/2=3`, nu: wf(scene, 9, 'eleven'), rs: wf(scene, 9, 'three pairs', 0, 12) },
  ];
  const pos = [[80, 130, 1760], [80, 250, 1760], [80, 370, 945], [1040, 370, 800], [80, 490, 945], [1040, 490, 800], [80, 610, 945], [1040, 610, 800]];
  const lab = wf(scene, 5, 'by leftover');
  const sumAt = at(scene, 11, 0);
  const ans = wf(scene, 11, 'one hundred five');
  const sum = T`45+21+10+12+9+8`;
  return (
    <>
      <Chain g={G3c} y={200} boxes={boxes} arrows={[0, 1].map(() => ({ start: 4, c: C.muted }))} end={e5} />
      {/* L0-L4: why a x c is a square */}
      <Eq x={560} y={400} start={wf(scene, 0, 'first term times')} end={e5} tex={T`a\times ar^2=(ar)^2`} />
      <Tag x={1180} y={410} start={wf(scene, 1, 'perfect square')} end={at(scene, 4, 0)} color={C.violet}>perfect square</Tag>
      <Eq x={300} y={520} start={wf(scene, 2, 'eight is')} end={at(scene, 4, 0)} tex={T`8=4\times ${cV(T`\boxed{2}`)}`} />
      <Eq x={1000} y={520} start={wf(scene, 2, 'eighteen is')} end={at(scene, 4, 0)} tex={T`18=9\times ${cV(T`\boxed{2}`)}`} />
      <Eq x={480} y={640} start={wf(scene, 3, 'the product is')} end={at(scene, 4, 0)} tex={T`8\times 18=144=12^2`} />
      <Eq x={300} y={520} start={at(scene, 4, 0.05)} end={e5} tex={T`8=4\times ${cV(T`\boxed{2}`)}`} />
      <Eq x={900} y={520} start={at(scene, 4, 0.05)} end={e5} tex={T`12=4\times ${cV(T`\boxed{3}`)}`} />
      <Eq x={480} y={640} start={wf(scene, 4, 'then the product')} end={e5} tex={T`8\times 12=96`} />
      <Tag x={1000} y={650} start={wf(scene, 4, 'never a square')} end={e5} color={C.red}><Tex tex={T`\times`} size={48} color="#fff" /> not a square</Tag>
      {/* shelves */}
      {F.map((s, i) => (
        <FamShelf key={i} x={pos[i][0]} y={pos[i][1]} w={pos[i][2]} label={s.label} nums={s.nums} res={s.res} lab={lab + 3 * i} nu={s.nu} rs={s.rs} end={sumAt} />
      ))}
      <FamShelf x={80} y={730} w={1760} label={T`\cdots`} nums={T`13,52\ \ 14,56\ \ 15,60\ \ 17,68\ \ 19,76\ \ 21,84\ \ 22,88\ \ 23,92`} res={T`1\text{ each}`} lab={wf(scene, 10, 'eight more')} nu={wf(scene, 10, 'just two')} rs={wf(scene, 10, 'one pair each')} end={sumAt} />
      {/* L11 */}
      <Eq x={300} y={330} start={sumAt + 6} end={ans} tex={sum + T`=\ ?`} size={84} />
      <Eq x={300} y={330} start={ans} tex={sum + T`=105`} size={84} />
      <Eq x={300} y={470} start={wf(scene, 11, 'pairs from') + 4} tex={T`12=6+6,\ \ 9=3+3+3,\ \ 8=8\times 1`} size={60} color={C.muted} />
      <Answer x={1680} y={690} value="105" start={done} chime={CHIME} />
      <Confetti x={1680} y={690} start={done} seed={11} />
      <Tag x={120} y={620} start={wf(scene, 12, 'only three terms')} color={C.violet}>three terms: two of them fix the third</Tag>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const bad = [f >= wf(scene, 0, 'choice a'), f >= wf(scene, 1, 'choice b'), false, f >= wf(scene, 2, 'choice d'), f >= wf(scene, 3, 'choice e')];
  const e1 = at(scene, 1, 0), e2 = at(scene, 2, 0), e3 = at(scene, 3, 0);
  const tri = ['1,\\ 2,\\ 4', '1,\\ 3,\\ 9', '1,\\ 4,\\ 16', '1,\\ 5,\\ 25', '1,\\ 6,\\ 36', '1,\\ 7,\\ 49', '1,\\ 8,\\ 64', '1,\\ 9,\\ 81', '1,\\ 10,\\ 100'];
  return (
    <>
      <ChoiceBar x={300} y={140} bad={bad} good={f >= at(scene, 0, 0)} start={4} />
      {/* A */}
      <Eq x={120} y={300} start={wf(scene, 0, 'fifty three')} end={e1} tex={cR(T`25+11+6+4+2+2+1+1+1=53`)} size={72} />
      <Tag x={120} y={470} start={wf(scene, 0, 'misses every fraction')} end={e1} color={C.amber}><Tex tex={T`\times\dfrac{3}{2}`} size={48} color="#fff" /> missing</Tag>
      {/* B */}
      <Eq x={120} y={300} start={wf(scene, 1, 'ninety six')} end={e2} tex={cR(T`105-9=96`)} size={84} />
      <Eq x={120} y={420} start={wf(scene, 1, 'start with one')} end={e2} tex={cV(T`1,\ n,\ n^2`)} />
      {tri.map((t, i) => (
        <Eq key={i} x={120 + 560 * (i % 3)} y={530 + 90 * Math.floor(i / 3)} start={wf(scene, 1, 'nine triples') + 5 * i} end={e3} tex={cV(t)} size={56} />
      ))}
      {/* D */}
      <Eq x={120} y={300} start={wf(scene, 2, 'one hundred fourteen')} end={e3} tex={cR(T`105+9=114`)} size={84} />
      <Tag x={1000} y={420} start={wf(scene, 2, 'twice')} end={e3} color={C.amber}>counted twice</Tag>
      {/* E */}
      <Eq x={120} y={300} start={wf(scene, 3, 'two hundred ten')} tex={cR(T`2\times 105=210`)} size={84} />
      <Eq x={120} y={470} start={wf(scene, 3, 'going up')} tex={cG(T`2,\ 6,\ 18`)} size={72} />
      <Eq x={900} y={470} start={wf(scene, 3, 'going down')} tex={cV(T`18,\ 6,\ 2`)} size={72} />
      <Tx x={120} y={580} start={wf(scene, 3, 'going up')} size={48}>going up</Tx>
      <Tx x={900} y={580} start={wf(scene, 3, 'going down')} size={48}>going down</Tx>
      <Tag x={560} y={655} start={wf(scene, 3, 'going down', 0, 14)} color={C.red}>same triple</Tag>
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={150} w={1800} size={48} start={at(scene, 0) - 4}>{QTEXT2}</QCard>
    <Chain g={G3c} y={530} boxes={[0, 1, 2].map((i) => ({ t: '?', start: wf(scene, 0, 'choose three') + i * 4 }))} arrows={[0, 1].map((i) => ({ t: xr('r', C.violet), start: wf(scene, 1, 'geometric') + i * 4, c: C.violet }))} />
    <Eq x={1470} y={550} start={wf(scene, 0, 'forty')} tex={T`\le 40`} color={C.red} />
  </>
);

const Pause2: SceneComponent = ({ scene }) => (
  <>
    <QCard x={100} y={130} w={1180} size={48}>{QTEXT2}</QCard>
    <Chain g={G3} y={600} boxes={[0, 1, 2].map((i) => ({ t: '?', start: 14 + i * 3 }))} arrows={[0, 1].map((i) => ({ t: xr('r', C.violet), start: 18 + i * 3, c: C.violet }))} />
    <Eq x={1060} y={620} start={20} tex={T`\le 40`} color={C.red} />
    <Countdown scene={scene} seconds={5} x={1630} y={500} tick={TICK} />
  </>
);

const VROWS: TRow[] = [
  { p: '2', sq: '4', fits: '10', qs: '1', trip: '10' },
  { p: '3', sq: '9', fits: '4', qs: '2', trip: '8' },
  { p: '4', sq: '16', fits: '2', qs: '2', trip: '4' },
  { p: '5', sq: '25', fits: '1', qs: '4', trip: '4' },
  { p: '6', sq: '36', fits: '1', qs: '2', trip: '2' },
];
const VariantAnswer: SceneComponent = ({ scene }) => {
  const done = lineEnd(scene, 3);
  const pc = [wf(scene, 0, 'two'), 0, 0, 0, wf(scene, 0, 'to six', 1)].map((v, i, a) => (i === 0 || i === 4 ? v : a[0] + Math.round(((a[4] - a[0]) * i) / 4)));
  const fits = sq(scene, 1, 'ten four two one one', 'gives');
  const rat = sq(scene, 2, 'one two two four two', 'each p is');
  const tr = sq(scene, 3, 'ten eight four four two', 'then');
  const cues: TCue[] = VROWS.map((_, i) => ({ p: pc[i], sq: pc[i] + 4, fits: fits[i], qs: rat[i], trip: tr[i] }));
  const e = wf(scene, 3, 'twenty eight');
  return (
    <>
      <Table rows={VROWS} cues={cues} start={wf(scene, 0, 'now p squared')} qHead="ratios" hq={at(scene, 2, 0.02)} ht={at(scene, 3, 0.02)} />
      <Eq y={150} start={wf(scene, 0, 'at most forty')} tex={T`p^2\le 40`} />
      <Eq y={270} start={wf(scene, 0, 'to six', 1)} tex={cG(T`6^2=36`)} />
      <Eq y={390} start={wf(scene, 0, 'to six', 1, 10)} tex={cR(T`7^2=49>40`)} />
      <Eq x={120} y={620} start={tr[0]} end={e} tex={T`10+8+4+4+2=\ ?`} size={100} />
      <Eq x={120} y={620} start={e} tex={T`10+8+4+4+2=28`} size={100} />
      <Answer x={1560} y={700} value="28" start={done} chime={CHIME} />
      <Confetti x={1560} y={700} start={done} seed={13} />
    </>
  );
};

const Card: React.FC<{ y: number; start: number; end?: number; color: string; children: React.ReactNode }> = ({ y, start, end, color, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 220, top: y, width: 1480, background: C.card, borderRadius: 26, borderLeft: `14px solid ${color}`, padding: '16px 40px', fontSize: 50, fontWeight: 800, boxShadow: '0 6px 22px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', gap: 28, ...useO(f, { start, end }) }}>
      {children}
    </div>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const end = at(scene, 1, 0.0);
  return (
    <>
      <Card y={150} start={wf(scene, 0, 'put the ratio')} end={end} color={C.violet}>
        <Tex tex={T`r=\dfrac{p}{q}`} size={64} /> <span>in lowest terms</span>
      </Card>
      <Card y={380} start={wf(scene, 0, 'the last term')} end={end} color={C.primary}>
        <Tex tex={T`k\,q^2,\ \ k\,p\,q,\ \ k\,p^2`} size={62} />
      </Card>
      <Card y={550} start={wf(scene, 0, 'every q')} end={end} color={C.amber}>count every q that works</Card>
      <SignOff start={at(scene, 1, 0.1)} text="You have got this!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-whole': Sol1Whole,
  'sol1-fraction': Sol1Fraction,
  'sol1-count': Sol1Count,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the chain 2, 6, 18 with two ghost chains "? ? ?" behind it and the limit. No answer.
export const Thumb: React.FC = () => {
  const BW = 150, BH = 120, PITCH = 255;
  const bx = (i: number) => i * PITCH;
  const box = (x: number, y: number, t: string, ghost: boolean) => (
    <div style={{ position: 'absolute', left: x, top: y, width: BW, height: BH, borderRadius: 28, background: ghost ? C.card : C.primarySoft, border: `6px solid ${ghost ? C.line : C.primary}`, color: ghost ? C.muted : C.primary, fontSize: 84, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 6px 20px rgba(30,40,80,0.10)', opacity: ghost ? 0.55 : 1 }}>{t}</div>
  );
  const harrow = (cx: number, y: number, c: string) => (
    <svg style={{ position: 'absolute', left: cx - 40, top: y }} width={80} height={30} viewBox="0 0 80 30">
      <path d="M6 15 H72 M54 3 L72 15 L54 27" stroke={c} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
  const gx = (i: number) => bx(i) + BW + (PITCH - BW) / 2;
  const ry = [110, 330, 540];
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Find Every', <span key="t" style={{ color: C.red }}>Triple</span>]}>
      <div style={{ position: 'relative', width: 660, height: 680 }}>
        <div style={{ position: 'absolute', left: 0, top: 0, background: C.amber, color: '#fff', borderRadius: 999, padding: '6px 34px', fontSize: 58, fontWeight: 900 }}>1 to 100</div>
        {[0, 2].map((k) => [0, 1, 2].map((i) => <span key={`${k}${i}`}>{box(bx(i), ry[k], '?', true)}</span>))}
        {['2', '6', '18'].map((v, i) => <span key={v}>{box(bx(i), ry[1], v, false)}</span>)}
        {[0, 1].map((i) => (
          <span key={i}>
            {harrow(gx(i), ry[1] + 45, C.primary)}
            <div style={{ position: 'absolute', left: gx(i) - 70, top: ry[1] - 66, width: 140, height: 70, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Tex tex={T`\times 3`} size={60} color={C.primary} />
            </div>
          </span>
        ))}
      </div>
    </ThumbFrame>
  );
};
