import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti, Mark } from '../../lib/ui';
import { Dip, ZeroBounce, bump, prog } from './figs';
import { Badge, Card, ChoiceChip, ChoiceRow, Chime, ERR, Eq, EqSeq, GRN, MarkIcon, Say, SLUG, Strike, TICK, Tag, VIO } from './parts';

export { SLUG };

const OK = C.green;
const CH = ['204', '240', '285', '330', '405'];
const PROMPT = 'How many three-digit numbers have a middle digit that is smaller than both the first digit and the last digit?';

/** Frame of a phrase inside line i (character share of the spoken text). `after` forces a measured fraction (lines with a pause). */
const cue = (scene: Scene, i: number, phrase: string, off = 0) => {
  const l = scene.lines[i];
  const txt = l.text.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ');
  const idx = txt.toLowerCase().indexOf(phrase.toLowerCase());
  const fr = idx < 0 ? 0 : (idx / txt.length) * 0.94;
  return l.from + Math.round(l.frames * fr) + off;
};

const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;
const Grp: React.FC<{ o: number; children: React.ReactNode }> = ({ o, children }) => (o < 0.01 ? null : <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>);

// measured: fraction of the line where the number after the short pause starts
const REVEAL_ADD = 0.73;
const REVEAL_VAR = 0.72;

// ---------- the question card ----------
const QCard: React.FC<{ x?: number; y?: number; w?: number; size?: number; start: number; marks?: (number | undefined)[] }> = ({ x = 250, y = 170, w = 1420, size = 56, start, marks = [] }) => {
  const M: React.FC<{ on?: number; children: React.ReactNode }> = ({ on, children }) => (on === undefined ? <>{children}</> : <Mark on={on}>{children}</Mark>);
  return (
    <Card x={x} y={y} w={w} start={start} style={{ fontSize: size, fontWeight: 600, lineHeight: 1.3, padding: '20px 32px' }}>
      How many three-digit numbers have a <M on={marks[0]}>middle digit</M> that is <M on={marks[1]}>smaller than both</M> the <M on={marks[2]}>first digit</M> and the <M on={marks[3]}>last digit</M>?
    </Card>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (x: number) => at(scene, 0, x);
  const wrong = t(0.78);
  const shake = f > wrong && f < wrong + 14 ? Math.sin((f - wrong) * 2.2) * 14 * (1 - (f - wrong) / 14) : 0;
  const g = prog(f, 4, 26);
  return (
    <Bg>
      <Stage>
        <Dip cx={520} base={760} k={1.25} h={[5, 2, 7]} d={['?', '?', '?']} grow={g} lo={[g, g, g]} line={ease(f, 20, 14)} lineFrom={0} />
      </Stage>
      <div style={{ position: 'absolute', left: 1180, top: 330, transform: `translateX(${shake}px)`, opacity: ease(f, 8, 12) }}>
        <div style={{ background: ERR, color: '#fff', borderRadius: 40, padding: '10px 54px', fontSize: 170, fontWeight: 900 }}>330?</div>
      </div>
      <MarkIcon ok={false} size={110} x={1620} y={250} start={wrong} />
    </Bg>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => (
  <Bg>
    <QCard start={-20} marks={[cue(scene, 1, 'middle digit'), cue(scene, 1, 'smaller than both'), cue(scene, 1, 'first digit'), cue(scene, 1, 'last digit')]} />
    <ChoiceRow
      x={250}
      y={470}
      items={CH}
      size={64}
      gap={28}
      start={() => -20}
      pulse={(i) => cue(scene, 2, ['two hundred four', 'two hundred forty,', 'two hundred eighty-five', 'three hundred thirty', 'four hundred five'][i])}
    />
    <Stage>
      <Dip cx={960} base={830} k={0.62} h={[5, 2, 7]} d={['?', '?', '?']} line={1} />
    </Stage>
  </Bg>
);

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p: string) => cue(scene, i, p);
  const s0 = at(scene, 0, 0.02);
  const s1 = at(scene, 1, 0.02);
  const s2 = at(scene, 2, 0.02);
  const xa = 330, xb = 960, xc = 1590, base = 650, k = 0.88;
  const fa = ease(f, s0, 14), fb = ease(f, s1, 14), fc = ease(f, s2, 14);
  return (
    <Bg>
      <Stage>
        <Dip cx={xa} base={base} k={k} h={[5, 2, 7]} d={[5, 2, 7]} o={fa} line={ease(f, t(0, 'smaller than five'), 12)} lineFrom={0} hi={1} hiAmt={bump(f, t(0, 'smaller than five'), t(0, 'It counts'))} />
        <Dip cx={xb} base={base} k={k} h={[5, 7, 2]} d={[5, 7, 2]} o={fb} line={ease(f, t(1, 'Its middle'), 12)} lineFrom={1} hi={1} hiAmt={bump(f, t(1, 'the biggest'), t(1, 'the biggest') + 26)} />
        <Dip cx={xc} base={base} k={k} h={[4, 4, 6]} d={[4, 4, 6]} o={fc} line={ease(f, t(2, 'In four'), 12)} lineFrom={0} />
      </Stage>
      <Eq x={xa - 125} y={690} center start={t(0, 'smaller than five')} tex="2 < 5" size={60} color={OK} />
      <Eq x={xa + 125} y={690} center start={t(0, 'smaller than seven')} tex="2 < 7" size={60} color={OK} />
      <Tag x={xa} y={230} center start={t(0, 'It counts')} color={OK} size={50}>counts!</Tag>
      <MarkIcon ok x={xa + 230} y={225} start={t(0, 'It counts')} />
      <MarkIcon ok={false} x={xb + 230} y={225} start={t(1, 'does not')} />
      <Say x={xb} y={700} center start={t(1, 'the biggest')} color={ERR} size={48}>middle 7 is the biggest</Say>
      <Eq x={xc} y={690} center start={t(2, 'is not smaller')} tex="4 < 4" size={60} color={ERR} />
      <Strike x={xc - 60} y={727} w={120} start={t(2, 'is not smaller') + 8} />
      <Tag x={xc} y={230} center start={t(2, 'A tie fails')} color={ERR} size={50}>a tie fails</Tag>
      <MarkIcon ok={false} x={xc + 215} y={225} start={t(2, 'A tie fails')} />
    </Bg>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <QCard start={-20} x={200} y={170} w={1100} size={46} />
    <ChoiceRow x={200} y={470} items={CH} size={52} gap={18} start={() => -20} />
    <Countdown scene={scene} seconds={5} x={1560} y={560} tick={TICK} />
  </Bg>
);

// ---------- the group table ----------
const TX = 210, TY = 215, RH = 58;
const CX = { mid: TX, a: TX + 150, b: TX + 500, c: TX + 850 };
type RowSpec = { r: number; mid?: number; a?: number; b?: number; c?: number; pulse?: number; o?: number };
const E = (f: number, a: number | undefined) => (a === undefined ? 0 : a < 0 ? 1 : ease(f, a, 10));
const rangeOf = (lo: number) => (lo === 9 ? '9' : `${lo}–9`);

const Table: React.FC<{ rows: RowSpec[]; ties?: boolean; head?: number }> = ({ rows, ties, head = -1 }) => {
  const f = useCurrentFrame();
  const hd = E(f, head);
  return (
    <>
      <div style={{ position: 'absolute', left: TX, top: 150, opacity: hd, display: 'flex', fontSize: 38, fontWeight: 800, color: C.muted, whiteSpace: 'nowrap' }}>
        <div style={{ width: 150, color: VIO }}>middle</div>
        <div style={{ width: 350 }}>first digit</div>
        <div style={{ width: 350 }}>last digit</div>
        <div>count</div>
      </div>
      {rows.map((rw) => {
        const r = rw.r;
        const empty = !ties && r === 9;
        const lo = ties ? Math.max(1, r) : r + 1;
        const nFirst = ties ? (r === 0 ? 9 : 10 - r) : 9 - r;
        const nLast = ties ? (r === 0 ? 10 : 10 - r) : 9 - r;
        const loLast = ties && r === 0 ? 0 : lo;
        const cnt = nFirst * nLast;
        const pu = rw.pulse === undefined ? 0 : bump(f, rw.pulse, rw.pulse + 22);
        const rowO = Math.max(E(f, rw.mid), E(f, rw.a), E(f, rw.b), E(f, rw.c)) * (rw.o ?? 1);
        return (
          <div key={r} style={{ position: 'absolute', left: TX - 16, top: TY + r * RH - 4, width: 1200, height: RH - 4, borderRadius: 14, background: C.card, boxShadow: '0 3px 10px rgba(30,40,80,0.06)', opacity: rowO, outline: pu > 0.02 ? `4px solid rgba(12,194,129,${pu})` : undefined }}>
            <div style={{ position: 'absolute', left: 16, top: 0, height: RH - 4, display: 'flex', alignItems: 'center', fontSize: 46, fontWeight: 900, color: empty ? C.muted : VIO, opacity: E(f, rw.mid) }}>{r}</div>
            <div style={{ position: 'absolute', left: 16 + (CX.a - TX), top: 0, height: RH - 4, display: 'flex', alignItems: 'center', fontSize: 44, fontWeight: 800, color: empty ? C.muted : GRN, opacity: E(f, rw.a), whiteSpace: 'nowrap' }}>
              {empty ? '—' : <>{rangeOf(lo)}<span style={{ color: C.muted, marginLeft: 10 }}>({nFirst})</span></>}
            </div>
            <div style={{ position: 'absolute', left: 16 + (CX.b - TX), top: 0, height: RH - 4, display: 'flex', alignItems: 'center', fontSize: 44, fontWeight: 800, color: empty ? C.muted : GRN, opacity: E(f, rw.b), whiteSpace: 'nowrap' }}>
              {empty ? '—' : <>{ties && r === 0 ? '0–9' : rangeOf(loLast)}<span style={{ color: C.muted, marginLeft: 10 }}>({nLast})</span></>}
            </div>
            <div style={{ position: 'absolute', left: 16 + (CX.c - TX), top: 0, height: RH - 4, display: 'flex', alignItems: 'center', opacity: E(f, rw.c), whiteSpace: 'nowrap' }}>
              {empty ? <span style={{ fontSize: 46, fontWeight: 900, color: C.muted }}>0</span> : <Tex tex={`${nFirst} \\times ${nLast} = ${cnt}`} size={46} />}
            </div>
          </div>
        );
      })}
    </>
  );
};

// board of digits 0..9 (right panel)
const Board: React.FC<{ lit: number | undefined; litEnd?: number; pulse2?: number }> = ({ lit, litEnd, pulse2 }) => {
  const f = useCurrentFrame();
  const l = E(f, lit) * (litEnd === undefined ? 1 : 1 - ease(f, litEnd, 10));
  const p2 = pulse2 === undefined ? 0 : bump(f, pulse2, pulse2 + 24);
  return (
    <div style={{ position: 'absolute', left: 1450, top: 215, width: 430, display: 'flex', flexWrap: 'wrap', gap: 10 }}>
      {Array.from({ length: 10 }, (_, d) => {
        const on = d > 0 ? Math.max(l, p2) : 0;
        return (
          <div key={d} style={{ width: 76, height: 76, borderRadius: 18, background: on > 0.02 ? `rgba(12,194,129,${0.15 + 0.2 * on})` : C.card, border: `4px solid ${on > 0.02 ? `rgba(12,194,129,${on})` : C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 46, fontWeight: 900, color: on > 0.02 ? GRN : C.muted, boxSizing: 'border-box' }}>
            {d}
          </div>
        );
      })}
    </div>
  );
};

// ---------- sol1 ----------
const Sol1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p: string) => cue(scene, i, p);
  const a0 = t(0, 'starting with');
  return (
    <Bg>
      <Table head={at(scene, 0, 0.2)} rows={[{ r: 0, mid: a0, a: t(1, 'one to nine'), b: t(2, 'nine choices again'), c: t(2, 'Nine times nine'), pulse: t(2, 'eighty-one') }]} />
      <Board lit={t(1, 'one to nine')} litEnd={t(2, 'The last')} pulse2={t(2, 'nine choices again')} />
      <Say x={1450} y={400} start={t(1, 'one to nine')} end={t(3, 'Notice')} size={44} color={GRN}>bigger than 0</Say>
      <Grp o={ease(f, t(3, 'Notice'), 10)}>
        <Stage>
          <ZeroBounce f={f} cx={1540} base={820} a={t(3, 'but zero')} b={t(3, 'So both')} k={0.8} />
        </Stage>
        <div style={{ position: 'absolute', left: 1450, top: 400, width: 430, fontSize: 44, fontWeight: 800, color: ERR, lineHeight: 1.25 }}>zero is never bigger than the middle</div>
      </Grp>
    </Bg>
  );
};

const Sol1Groups: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p: string) => cue(scene, i, p);
  const rows: RowSpec[] = [
    { r: 0, mid: -1, a: -1, b: -1, c: -1 },
    { r: 1, mid: at(scene, 0, 0.02), a: t(0, 'two to nine'), b: t(0, 'Eight choices'), c: t(0, 'sixty-four'), pulse: t(0, 'sixty-four') },
    { r: 2, mid: at(scene, 1, 0.02), a: t(1, 'three to nine'), b: t(1, 'seven choices'), c: t(1, 'forty-nine'), pulse: t(1, 'forty-nine') },
    { r: 3, mid: t(3, 'Middle three'), a: t(3, 'six times six'), b: t(3, 'six times six'), c: t(3, 'thirty-six') },
    { r: 4, mid: t(3, 'twenty-five'), a: t(3, 'twenty-five'), b: t(3, 'twenty-five'), c: t(3, 'twenty-five') },
    { r: 5, mid: t(3, 'sixteen'), a: t(3, 'sixteen'), b: t(3, 'sixteen'), c: t(3, 'sixteen') },
    { r: 6, mid: t(3, 'nine, and'), a: t(3, 'nine, and'), b: t(3, 'nine, and'), c: t(3, 'nine, and') },
    { r: 7, mid: t(3, 'four for'), a: t(3, 'four for'), b: t(3, 'four for'), c: t(3, 'four for') },
    { r: 8, mid: t(4, 'Middle eight'), a: t(4, 'only nine'), b: t(4, 'only nine'), c: t(4, 'One times one'), pulse: t(4, 'One times one') },
    { r: 9, mid: t(4, 'Middle nine'), a: t(4, 'Middle nine'), b: t(4, 'Middle nine'), c: t(4, 'Middle nine') },
  ];
  const ar = ease(f, t(2, 'one choice'), 12);
  const ay = (r: number) => TY + r * RH + RH / 2;
  const arrow = (x: number) => (
    <g opacity={ar}>
      <line x1={x} x2={x} y1={ay(0) + 6} y2={ay(1) + 6 + (ay(2) - ay(1)) * prog(f, t(2, 'one choice'), t(2, 'BOTH'))} stroke={ERR} strokeWidth={7} strokeLinecap="round" />
      <polygon points={`${x},${ay(2) + 22} ${x - 14},${ay(2) + 2} ${x + 14},${ay(2) + 2}`} fill={ERR} opacity={prog(f, t(2, 'one choice'), t(2, 'BOTH'))} />
    </g>
  );
  const dip = ease(f, t(4, 'nine hundred eighty-nine'), 12);
  const e4 = t(4, 'Middle nine');
  return (
    <Bg>
      <Table head={-1} rows={rows} />
      <Stage>
        {arrow(CX.a + 205)}
        {arrow(CX.b + 205)}
        <Dip cx={1650} base={640} k={0.55} h={[9, 8, 9]} d={[9, 8, 9]} o={dip} line={dip} lineFrom={0} />
      </Stage>
      <Tag x={CX.a + 219} y={ay(1) - 40} start={t(2, 'one choice')} color={ERR} size={44}>−1</Tag>
      <Tag x={CX.b + 219} y={ay(1) - 40} start={t(2, 'one choice')} color={ERR} size={44}>−1</Tag>
      <Say x={1650} y={680} center start={t(4, 'nine hundred eighty-nine')} size={48} color={GRN}>989</Say>
      <Say x={1130} y={742} start={e4} size={40} color={C.muted}>empty</Say>
    </Bg>
  );
};

// ---------- sol1-add ----------
const PAIRS: [number, number][] = [[81, 9], [64, 16], [49, 1], [36, 4], [25, 0]];
const ORIG = [81, 64, 49, 36, 25, 16, 9, 4, 1];
const pairPos = (i: number) => 200 + i * 165 + Math.floor(i / 2) * 30; // pair-adjacent order
const origPos = (i: number) => 200 + i * 165;
const Chip: React.FC<{ x: number; y: number; v: string; o: number; color?: string; w?: number; text?: string }> = ({ x, y, v, o, color = C.card, w = 125, text = C.ink }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, height: 90, borderRadius: 22, background: color, color: text, boxShadow: '0 4px 14px rgba(30,40,80,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, opacity: o }}>{v}</div>
);

const Sol1Add: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p: string) => cue(scene, i, p);
  const mv = prog(f, t(0, 'Pair them'), t(0, 'Eighty-one plus'));
  const order = [0, 6, 1, 5, 2, 8, 3, 7, 4]; // original index at each paired slot
  const slot = (orig: number) => order.indexOf(orig);
  const sums = [90, 80, 50, 40, 25];
  const sumAt = [t(0, 'is ninety'), t(0, 'is eighty'), t(1, 'is fifty'), t(1, 'is forty'), t(1, 'twenty-five is')];
  const rev = at(scene, 2, REVEAL_ADD);
  const sumX = (p: number) => (p < 4 ? (pairPos(2 * p) + pairPos(2 * p + 1) + 125) / 2 - 62 : pairPos(8));
  const lift = ease(f, 2, 14);
  const pulse = bump(f, rev, rev + 20);
  return (
    <Bg>
      {ORIG.map((v, i) => {
        const x = origPos(i) + (pairPos(slot(i)) - origPos(i)) * mv;
        return <Chip key={i} x={x} y={190} v={String(v)} o={lift} color={i === 4 ? 'rgba(12,194,129,0.16)' : C.card} />;
      })}
      {sums.map((s, p) => (
        <Chip key={p} x={sumX(p)} y={330} v={String(s)} o={ease(f, sumAt[p], 12)} color={GRN} text="#fff" />
      ))}
      <EqSeq
        x={300}
        y={520}
        size={70}
        segs={[
          { tex: '90', a: t(2, 'Ninety plus') },
          { tex: '\\ +\\ 80', a: t(2, 'plus eighty') },
          { tex: '\\ +\\ 50', a: t(2, 'plus fifty') },
          { tex: '\\ +\\ 40', a: t(2, 'plus forty') },
          { tex: '\\ +\\ 25', a: t(2, 'plus twenty-five') },
        ]}
      />
      <Eq x={1340} y={520} start={rev} tex="=\ 285" size={70} color={OK} />
      <Confetti x={1060} y={760} start={rev} seed={5} />
      <div style={{ position: 'absolute', left: 1220, top: 730, opacity: ease(f, rev + 6, 8), transform: `scale(${1 + 0.06 * pulse})` }} />
      <Badge x={900} y={730} start={rev} text="C: 285" />
      <Chime at={at(scene, 2, 0.94)} />
    </Bg>
  );
};

// ---------- sol2 ----------
const Dg: React.FC<{ x: number; y: number; v: string | number; start: number; end?: number; color?: string; size?: number }> = ({ x, y, v, start, end, color = GRN, size = 110 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o < 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y + (1 - o) * -50, width: size, height: size, borderRadius: 26, background: color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.72, fontWeight: 900, opacity: o }}>{v}</div>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p: string) => cue(scene, i, p);
  const s = (i: number) => at(scene, i, 0);
  // fig phases: L0-L1 mystery, L2 two figs, L3 zero fig, L4+ none
  const mys = (1 - ease(f, s(2), 10));
  const two = ease(f, s(2), 10) * (1 - ease(f, s(3), 10));
  const zero = ease(f, s(3), 10) * (1 - ease(f, s(4), 10));
  const chipsEnd = s(3);
  const m2 = t(2, 'The smallest');
  const z = prog(f, t(3, 'If it'), t(3, 'so it lands'));
  const eqs = ease(f, s(4), 10);
  return (
    <Bg>
      <Stage>
        <Dip cx={520} base={720} k={1.1} h={[5, 2, 7]} d={['?', '?', '?']} o={mys} />
        <Dip cx={290} base={640} k={0.62} h={[5, 2, 7]} d={[ f > t(2, 'five hundred') ? 5 : '?', 2, f > t(2, 'five hundred') ? 7 : '?']} o={two} line={two} lineFrom={0} />
        <Dip cx={710} base={640} k={0.62} h={[7, 2, 5]} d={[f > t(2, 'seven hundred') ? 7 : '?', 2, f > t(2, 'seven hundred') ? 5 : '?']} o={two * ease(f, t(2, 'or seven'), 10)} line={two} lineFrom={0} />
        <Dip cx={520} base={720} k={1.1} h={[5, 0, 7]} d={[null, null, null]} o={zero} lo={[1, 1, 1]} />
        <g opacity={zero}>
          <text x={520} y={720 - 6 * 1.1 - 22 * 1.1 - 4} fontSize={130} fontWeight={900} fill={VIO} textAnchor="middle" opacity={z > 0.97 ? 1 : 0} stroke={C.bg} strokeWidth={14} paintOrder="stroke">0</text>
          <rect x={520 - 190 * 1.1 - 65 * 1.1} y={720 - 5 * 34 * 1.1 - 6} width={130 * 1.1} height={5 * 34 * 1.1 + 6} rx={14} fill="none" stroke={ERR} strokeWidth={6} strokeDasharray="12 10" opacity={ease(f, t(3, 'never in front'), 8)} />
        </g>
      </Stage>
      <Grp o={1 - ease(f, s(4), 10)}><MarkIcon ok={false} size={70} x={268} y={430} start={t(3, 'never in front')} /></Grp>
      <Tag x={210} y={165} start={t(0, 'The middle')} end={s(1)} color={VIO} size={46}>the middle is the smallest digit</Tag>
      <Tag x={210} y={165} start={s(1)} color={VIO} size={46}>Case 1: all different</Tag>
      {/* chips 2, 5, 7 */}
      <Dg x={1000} y={330} v={2} start={t(1, 'two,')} end={chipsEnd} color={VIO} />
      <Dg x={1150} y={330} v={5} start={t(1, 'five')} end={chipsEnd} />
      <Dg x={1300} y={330} v={7} start={t(1, 'seven')} end={chipsEnd} />
      <Say x={1000} y={480} start={m2} end={s(3)} size={46} color={VIO}>smallest in the middle</Say>
      <Dg x={1100 - 650 * z} y={380 + 110 * z} v={0} start={t(3, 'Zero is safe')} end={t(3, 'so it lands') + 20} size={140} />
      <Say x={1010} y={600} start={t(3, 'it\'s the smallest')} end={s(4)} size={46} color={VIO}>0 is the smallest, so the middle</Say>
      {/* rows */}
      <Grp o={eqs}>
        <Eq x={300} y={270} start={t(4, 'Ten choices')} tex="10 \times 9 \times 8 = 720" size={72} />
        <Say x={1330} y={285} start={t(4, 'picks in order')} size={46} color={VIO}>picks in order</Say>
      </Grp>
      <Eq x={300} y={400} start={t(5, 'three spots')} tex="3 \times 2 \times 1 = 6" size={72} />
      <Say x={1330} y={415} start={t(5, 'Each group')} size={46} color={VIO}>orders</Say>
      <Eq x={300} y={530} start={t(5, 'Seven hundred twenty over')} tex="720 \div 6 = 120" size={72} />
      <Say x={1330} y={545} start={t(5, 'one hundred twenty groups')} size={46} color={GRN}>groups</Say>
      <Eq x={300} y={670} start={t(6, 'One hundred twenty times')} tex="120 \times 2 = 240" size={72} />
      <Say x={1330} y={685} start={t(6, 'Each group makes')} size={46} color={GRN}>numbers</Say>
    </Bg>
  );
};

const Sol2Case2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p: string) => cue(scene, i, p);
  const s = (i: number) => at(scene, i, 0);
  const cards = ease(f, s(4), 10);
  const left = 1 - cards;
  const pick = ease(f, t(4, 'smallest'), 10) * 0 + bump(f, t(4, 'smallest'), t(4, 'smallest') + 40);
  return (
    <Bg>
      <Tag x={210} y={165} start={t(0, 'Case two')} end={s(4)} color={VIO} size={46}>Case 2: ends match</Tag>
      <Grp o={left}>
        <Stage>
          <Dip cx={480} base={720} k={1.1} h={[4, 1, 4]} d={[4, 1, 4]} o={ease(f, t(0, 'the first and last'), 12)} line={ease(f, t(2, 'smaller digit'), 10)} lineFrom={0} hi={1} hiAmt={bump(f, t(2, 'smaller digit'), t(2, 'smaller digit') + 36)} />
        </Stage>
        <Eq x={1000} y={240} start={t(1, 'Ten times nine')} tex="10 \times 9 = 90" size={72} />
        <Say x={1470} y={255} start={t(1, 'picks in order')} size={44} color={VIO}>picks in order</Say>
        <Eq x={1000} y={360} start={t(1, 'Forty-five')} tex="90 \div 2 = 45" size={72} />
        <Say x={1470} y={375} start={t(1, 'each pair')} size={44} color={VIO}>pairs</Say>
        <Eq x={1000} y={480} start={t(1, 'each pair')} tex="1,4\ \text{ and }\ 4,1" size={50} color={C.muted} />
        <Tag x={1000} y={590} start={t(2, 'forty-five numbers')} color={GRN} size={52}>45 numbers</Tag>
        <Eq x={1000} y={680} start={t(3, 'Two hundred forty plus')} tex="240 + 45 = 285" size={72} color={OK} />
        <MarkIcon ok x={1610} y={690} start={t(3, 'It matches')} />
        <Say x={1675} y={695} start={t(3, 'It matches')} size={44} color={OK}>matches!</Say>
      </Grp>
      <Card x={250} y={290} w={640} start={s(4) + 6} style={{ textAlign: 'center', padding: '30px 24px', fontSize: 54, fontWeight: 800 }}>Sort by the middle</Card>
      <Card x={1030} y={290} w={640} start={s(4) + 14} color={pick > 0.02 ? GRN : undefined} style={{ textAlign: 'center', padding: '30px 24px', fontSize: 54, fontWeight: 800 }}>Pick the digits</Card>
      <Say x={960} y={520} center start={t(4, 'only cares')} size={48} color={GRN}>rule only about the smallest? → pick the digits</Say>
    </Bg>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p: string) => cue(scene, i, p);
  const s = (i: number) => at(scene, i, 0);
  const win = (i: number, j = i + 1) => ease(f, s(i), 8) * (j > 5 ? 1 : 1 - ease(f, s(j), 8));
  const big = { fontSize: 54, fontWeight: 800 } as const;
  const strike3 = t(3, 'But zero');
  return (
    <Bg>
      <ChoiceChip x={210} y={170} letter="A" value="204" start={s(0)} end={s(1)} />
      <ChoiceChip x={210} y={170} letter="B" value="240" start={s(1)} end={s(2)} />
      <ChoiceChip x={210} y={170} letter="D" value="330" start={s(2)} end={s(4)} />
      <ChoiceChip x={210} y={170} letter="E" value="405" start={s(4)} />
      {/* A */}
      <Card x={210} y={360} w={640} start={s(0) + 6} end={s(1)} style={big}>middle 0: 81</Card>
      <Grp o={win(0, 1)}><Strike x={230} y={414} w={600} start={t(0, 'skipped')} /></Grp>
      <Eq x={960} y={365} start={t(0, 'That\'s two hundred eighty-five')} end={s(1)} tex="285 - 81 = 204" size={84} />
      {/* B */}
      <Card x={210} y={360} w={640} start={s(1) + 6} end={s(2)} color={VIO} style={big}>Case 1: 240</Card>
      <Card x={1000} y={360} w={640} start={t(1, 'That misses')} end={s(2)} style={{ ...big, opacity: 0.5 }}>Case 2: 45</Card>
      <Say x={1010} y={500} start={t(1, 'That misses')} end={s(2)} size={50} color={ERR}>missed</Say>
      {/* D */}
      <Card x={210} y={360} w={760} start={s(2) + 6} end={s(3)} style={big}>last digit: <span style={{ color: GRN }}>1–9</span></Card>
      <div style={{ opacity: win(2, 3) }}>
        <Tag x={1030} y={375} start={t(2, 'extra choice')} end={s(3)} color={ERR} size={52}>0 → +1 choice</Tag>
      </div>
      {/* D, line 3 */}
      <Eq x={210} y={330} start={t(3, 'Middle zero')} end={s(4)} tex="9 \times 10" size={72} />
      <Eq x={210} y={430} start={t(3, 'middle one')} end={s(4)} tex="8 \times 9" size={72} />
      <Eq x={210} y={530} start={t(3, 'and so on')} end={s(4)} tex="\cdots" size={72} />
      <EqSeq x={210} y={640} size={66} end={s(4)} segs={[
        { tex: '9\\times10', a: t(3, 'Middle zero') + 18 },
        { tex: '\\ +\\ 8\\times9', a: t(3, 'middle one') + 18 },
        { tex: '\\ +\\ \\cdots\\ +\\ 1\\times2', a: t(3, 'and so on') + 12 },
        { tex: '\\ =\\ 330', a: t(3, 'and so on') + 22, color: ERR },
      ]} />
      <Grp o={win(3, 4)}><Strike x={200} y={676} w={1350} start={strike3} /></Grp>
      <Stage>
        <g opacity={1 - ease(f, s(4), 8)}><ZeroBounce f={f} cx={1480} base={560} a={strike3} b={strike3 + 40} k={0.75} /></g>
      </Stage>
      {/* E */}
      <Grp o={win(4, 5) * 1}>
        <Stage>
          <Dip cx={620} base={760} k={1.0} h={[5, 3, 6]} d={['?', '?', '?']} line={1} lineFrom={1} bo={[0.35, 1, 1]} lo={[0.5, 1, 1]} />
        </Stage>
        <Say x={1120} y={380} start={t(4, 'middle only')} size={48} color={ERR}>only the last digit is checked</Say>
      </Grp>
      <Eq x={300} y={450} start={t(5, 'nine plus eight')} tex="9 + 8 + \cdots + 1 = 45" size={70} />
      <Say x={300} y={550} start={t(5, 'forty-five')} size={46} color={VIO}>middle-and-last pairs</Say>
      <Eq x={300} y={640} start={at(scene, 5, 0.88)} tex="9 \times 45 = 405" size={76} color={ERR} />
      <Say x={300} y={350} start={t(5, 'first digit')} size={50} color={GRN}>first digit: 9 choices</Say>
    </Bg>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p: string) => cue(scene, i, p);
  return (
    <Bg>
      <Stage>
        <Dip cx={480} base={720} k={1.1} h={[4, 4, 6]} labels={false} line={ease(f, t(0, 'Same idea'), 12)} lineFrom={0} />
      </Stage>
      <MarkIcon ok size={90} x={820} y={520} start={t(0, 'ties are allowed')} />
      <Card x={1000} y={200} w={820} start={at(scene, 0, 0.02)} color={GRN} style={{ textAlign: 'center', fontSize: 84, fontWeight: 900, padding: '16px 24px' }}>Ties allowed!</Card>
      <Card x={1000} y={400} w={820} start={at(scene, 1, 0.02)} style={{ fontSize: 46, fontWeight: 600, lineHeight: 1.3, padding: '20px 30px' }}>
        How many three-digit numbers have a middle digit <Mark on={t(1, 'less than or equal')}>less than or equal to</Mark> both the first and last digits?
      </Card>
      <Eq x={1410} y={690} center start={t(1, 'less than or equal')} tex="\le" size={96} color={GRN} />
    </Bg>
  );
};

const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={200} y={190} w={1100} start={-20} style={{ fontSize: 48, fontWeight: 600, lineHeight: 1.3, padding: '22px 32px' }}>
      How many three-digit numbers have a middle digit <Mark on={-5}>less than or equal to</Mark> both the first and last digits?
    </Card>
    <Countdown scene={scene} seconds={5} x={1560} y={560} tick={TICK} />
  </Bg>
);

// ---------- variant-answer ----------
const VAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p: string) => cue(scene, i, p);
  const col = (i: number) => ease(f, at(scene, 2, i), 10);
  const rows: RowSpec[] = [
    { r: 0, mid: at(scene, 0, 0.03), a: t(0, 'The first digit'), b: t(0, 'The last'), c: t(1, 'is ninety'), pulse: t(1, 'Nine times ten') },
    { r: 1, mid: t(1, 'Middle one'), a: t(1, 'each end'), b: t(1, 'each end'), c: t(1, 'eighty-one') },
  ];
  rows[1] = { ...rows[1], o: 1 - ease(f, t(2, 'eighty-one down'), 10) };
  const rev = at(scene, 3, REVEAL_VAR);
  void col;
  return (
    <Bg>
      <Table head={-1} ties rows={rows} />
      <Tag x={1450} y={160} start={at(scene, 0, 0.02)} color={VIO} size={44}>ties allowed</Tag>
      <Tag x={1415} y={232} start={t(0, 'zero to nine')} color={GRN} size={46}>zero fits!</Tag>
      <Eq x={210} y={330} start={t(2, 'eighty-one down')} tex="81 + 64 + \cdots + 1" size={76} />
      <Eq x={930} y={330} start={t(2, 'That\'s two')} tex="=\ 285" size={76} color={OK} />
      <Eq x={210} y={470} start={at(scene, 3, 0.04)} tex="90 + 285" size={84} />
      <Eq x={620} y={470} start={rev} tex="=\ 375" size={84} color={OK} />
      <Confetti x={1400} y={650} start={rev} seed={9} />
      <Badge x={1400} y={650} start={rev} text="375" />
      <Chime at={at(scene, 3, 0.94)} />
    </Bg>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p: string) => cue(scene, i, p);
  const fade = 1 - ease(f, at(scene, 1, 0), 12);
  return (
    <Bg>
      <Grp o={fade}>
        <Card x={300} y={200} w={1300} start={t(0, 'sort by the middle')} color={VIO} style={{ fontSize: 56, fontWeight: 800 }}>Sort by the middle digit</Card>
        <Card x={300} y={340} w={1300} start={t(0, 'count the choices')} color={GRN} style={{ fontSize: 56, fontWeight: 800 }}>Count the choices at each end</Card>
        <Card x={300} y={480} w={1300} start={t(0, 'then add')} style={{ fontSize: 56, fontWeight: 800 }}>Add up the groups</Card>
      </Grp>
      <div style={{ position: 'absolute', left: 560, top: 250, display: 'flex', alignItems: 'center', gap: 50, ...fadeUp(f, at(scene, 1, 0.05)) }}>
        <div style={{ width: 200, height: 200, borderRadius: 50, background: GRN, color: '#fff', fontSize: 150, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>0</div>
        <div style={{ fontSize: 150, fontWeight: 900, color: VIO }}>?</div>
        <div style={{ fontSize: 60, fontWeight: 800 }}>does zero fit here?</div>
      </div>
      <SignOff start={at(scene, 2, 0.1)} text="Happy counting!" />
    </Bg>
  );
};

// ---------- wiring ----------
const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  sol1: Sol1,
  'sol1-groups': Sol1Groups,
  'sol1-add': Sol1Add,
  sol2: Sol2,
  'sol2-case2': Sol2Case2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style" /> : null);
export type { Scene };

// ---------- thumbnail: the dip with three mystery digits ----------
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a">How Many</span>, <span key="b" style={{ color: VIO }}>Dips?</span>]}>
    <svg viewBox="-40 120 800 740" style={{ width: '100%', height: '100%' }}>
      <Dip cx={360} base={760} k={1.25} h={[5, 2, 7]} d={['?', '?', '?']} line={1} lineFrom={0} />
    </svg>
  </ThumbFrame>
);
void [Chime, Confetti];
