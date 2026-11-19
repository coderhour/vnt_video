import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti, Mark } from '../../lib/ui';
import { Badge, Card, ChoiceChip, ChoiceRow, Chime, cue, cueChar, lastEnd, lastStart, ERR, GRN, MarkIcon, SLUG, Say, Tag, TICK, VIO } from './parts';
import { ArrowRow, Bracket, CREAM, Chip, EDGE, FlatStrip, GREYC, type Hi, type Mk, SideView, Stage, foldAt, stackAfter } from './strip';

export { SLUG };

const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;
const CH = [3, 4, 5, 6, 7];
const Q = (
  <>
    A long strip of paper lies flat on a table. It is folded in half three times; each time, the right end is lifted over and laid on top of the left end. Then the strip is
    opened out flat again, with the same side facing up as at the start. Each crease now points either up or down. How many creases point down?
  </>
);
const P3 = 'DDUDDUU';
const dirs = (p: string, off = 0) => [...p].map((c, i) => ({ pos: i + 1 + off, c: c as 'D' | 'U' }));
const qMarks = (n: number, q = 0): Mk[] => Array.from({ length: n }, (_, i) => ({ pos: i + 1, q }));
/** Marks with directions for a pattern, optionally all pre-set. */
const setMarks = (p: string, off: number, atf: (i: number) => number, q = -5): Mk[] => dirs(p, off).map((d, i) => ({ pos: d.pos, q, dir: d.c, at: atf(i) }));

const Fade: React.FC<{ a: number; b?: number; children: React.ReactNode }> = ({ a, b, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, a, 12) * (b === undefined ? 1 : 1 - ease(f, b, 10));
  return <g opacity={o}>{children}</g>;
};

/** KaTeX row that grows part by part (earlier parts never move). */
const EqSeq: React.FC<{ x: number; y: number; parts: string[]; starts: number[]; end?: number; size?: number; color?: string; center?: boolean }> = ({ x, y, parts, starts, end, size = 56, color, center }) => {
  const f = useCurrentFrame();
  return (
    <>
      {parts.map((_, i) => {
        const tex = parts.slice(0, i + 1).join(' ') + (i < parts.length - 1 ? ` \\phantom{${parts.slice(i + 1).join(' ')}}` : '');
        const o = ease(f, starts[i], 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
        return (
          <div key={i} style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o, transform: `translate(${center ? '-50%' : '0'}, ${i === 0 ? (1 - o) * 16 : 0}px)` }}>
            <Tex tex={tex} size={size} color={color} />
          </div>
        );
      })}
    </>
  );
};

const Rule: React.FC<{ x: number; y: number; w: number; text: string; dir: 'D' | 'U'; start: number; end?: number }> = ({ x, y, w, text, dir, start, end }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  const col = dir === 'D' ? GRN : VIO;
  return (
    <Stage>
      <g opacity={o} transform={`translate(0 ${(1 - o) * 14})`}>
        <rect x={x} y={y} width={w} height={96} rx={26} fill={C.card} stroke={col} strokeWidth={6} />
        <text x={x + 34} y={y + 66} fontSize={52} fontWeight={800} fill={C.ink}>{text}</text>
        <text x={x + w - 150} y={y + 66} fontSize={52} fontWeight={800} fill={C.muted}>=</text>
        <Chip cx={x + w - 62} cy={y + 48} m={{ pos: 0, dir, at: -5 }} />
      </g>
    </Stage>
  );
};

// ---------- the question card with its picture ----------
const QCard: React.FC<{ x: number; y: number; w: number; size: number; start?: number; children?: React.ReactNode }> = ({ x, y, w, size, start = -10, children }) => (
  <Card x={x} y={y} w={w} start={start} style={{ fontSize: size, fontWeight: 600, lineHeight: 1.32, padding: '18px 30px' }}>
    {children ?? Q}
  </Card>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const uf = cue(scene, 0, 'Unfold it');
  const fr = foldAt(f, [
    { k: 0, a: 6, d: 22 },
    { k: 1, a: 32, d: 22 },
    { k: 2, a: 58, d: 22 },
    { k: 2, a: uf, d: 9, rev: true },
    { k: 1, a: uf + 10, d: 9, rev: true },
    { k: 0, a: uf + 20, d: 9, rev: true },
  ]);
  const so = 1 - ease(f, uf + 34, 8);
  const g = uf + 40;
  const pa = cue(scene, 0, 'Surely');
  const pw = ease(f, pa, 8) * (1 - ease(f, uf - 10, 8));
  return (
    <Bg>
      <Stage>
        <g transform={`translate(610 500) scale(${1 + 0.07 * pw * (0.5 + 0.5 * Math.sin((f - pa) * 0.3))}) translate(-610 -500)`}>
          <SideView x0={560} yb={600} s={100} L0={8} k={fr.k} th={fr.th} opacity={so} />
        </g>
        <FlatStrip x0={360} yc={640} s={150} len={8} start={uf + 32} marks={qMarks(7, uf + 36).map((m) => ({ ...m, glow: g }))} />
      </Stage>
    </Bg>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a1 = cue(scene, 2, 'Each time');
  const dr = ease(f, a1 + 6, 40);
  return (
    <Bg>
      <QCard x={120} y={130} w={1680} size={44} start={0}>
        A long strip of paper lies flat on a table. It is <Mark on={cue(scene, 1, 'folded in half')}>folded in half three times</Mark>; each time,{' '}
        <Mark on={cue(scene, 2, 'the right end')}>the right end is lifted over and laid on top of the left end</Mark>. Then the strip is{' '}
        <Mark on={cue(scene, 3, 'opened out flat')}>opened out flat again, with the same side facing up</Mark> as at the start. Each crease now points either up or down.{' '}
        <Mark on={cue(scene, 4, 'How many creases')}>How many creases point down?</Mark>
      </QCard>
      <ChoiceRow x={640} y={440} items={CH} size={46} start={() => 4} />
      <Stage>
        <FlatStrip x0={360} yc={730} s={150} len={8} marks={[]} start={at(scene, 0, 0.5)} />
        <path d="M1500 708 C 1500 590, 420 590, 420 696" fill="none" stroke={VIO} strokeWidth={9} strokeLinecap="round" strokeDasharray={1500} strokeDashoffset={1500 * (1 - dr)} opacity={ease(f, a1 - 4, 8)} />
        <polygon points="420,712 400,684 440,684" fill={VIO} opacity={ease(f, a1 + 40, 6)} />
        <g opacity={ease(f, cue(scene, 1, 'three times'), 8)}>
          <rect x={900} y={588} width={120} height={64} rx={20} fill={VIO} />
          <text x={960} y={636} textAnchor="middle" fontSize={46} fontWeight={900} fill="#fff">×3</text>
        </g>
        <g opacity={ease(f, cue(scene, 3, 'same side facing up'), 10)}>
          <rect x={900} y={776} width={34} height={34} rx={8} fill={CREAM} stroke={EDGE} strokeWidth={3} />
          <text x={950} y={805} fontSize={44} fontWeight={800} fill={C.ink}>top side</text>
        </g>
      </Stage>
    </Bg>
  );
};

// ---------- asked ----------
const Sketch: React.FC<{ x: number; y: number; up?: boolean; start: number }> = ({ x, y, up, start }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12);
  const d = up ? `M${x - 210} ${y + 80} L${x} ${y} L${x + 210} ${y + 80}` : `M${x - 210} ${y} L${x} ${y + 80} L${x + 210} ${y}`;
  return (
    <g opacity={o}>
      <path d={d} fill="none" stroke={EDGE} strokeWidth={36} strokeLinecap="round" strokeLinejoin="round" />
      <path d={d} fill="none" stroke={CREAM} strokeWidth={24} strokeLinecap="round" strokeLinejoin="round" />
      <Chip cx={x} cy={up ? y - 70 : y + 5 - 70 + 40} m={{ pos: 0, dir: up ? 'U' : 'D', at: start }} />
    </g>
  );
};
const Asked: SceneComponent = ({ scene }) => (
  <Bg>
    <QCard x={120} y={130} w={1680} size={34} start={-10} />
    <ChoiceRow x={640} y={350} items={CH} size={42} start={() => -10} />
    <Stage>
      <Sketch x={540} y={600} start={cue(scene, 0, 'Down means')} />
      <Sketch x={1380} y={600} up start={cue(scene, 0, 'Up means')} />
    </Stage>
    <Say x={540} y={730} center start={cue(scene, 0, 'a valley')} size={50}>down = valley</Say>
    <Say x={1380} y={730} center start={cue(scene, 0, 'a hill')} size={50}>up = hill</Say>
    <Tag x={960} y={470} center start={at(scene, 1, 0.12)} size={52} color={GRN}>Goal: count the valleys</Tag>
  </Bg>
);

const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <QCard x={120} y={130} w={1100} size={38} start={0} />
    <ChoiceRow x={120} y={560} items={CH} size={46} start={() => 4} />
    <Stage>
      <FlatStrip x0={160} yc={770} s={80} len={8} marks={qMarks(7, 0)} start={0} chipW={56} fs={42} />
    </Stage>
    <Countdown scene={scene} seconds={5} x={1560} y={560} tick={TICK} />
  </Bg>
);

// ---------- sol1-one ----------
const Sol1One: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const fl = cue(scene, 1, 'Lift the right half');
  const un = cue(scene, 2, 'Open it flat');
  const fr = foldAt(f, [
    { k: 0, a: fl, d: 44 },
    { k: 0, a: un, d: 30, rev: true },
  ]);
  const hi = ease(f, cue(scene, 1, 'its top side'), 10) * (1 - ease(f, un, 10));
  return (
    <Bg>
      <Tag x={60} y={170} start={cue(scene, 0, 'one fold')} size={46}>1 fold</Tag>
      <Stage>
        <SideView x0={480} yb={610} s={120} L0={8} k={fr.k} th={fr.th} hi={[{ layer: 0, color: '#f5b400', o: hi }]} />
        <FlatStrip x0={480} yc={790} s={120} len={8} start={0} marks={[{ pos: 4, q: un, dir: 'D', at: cue(scene, 2, 'It points down') }]} />
      </Stage>
      <Tag x={1290} y={430} start={cue(scene, 1, 'its top side')} end={un} size={44} color="#b8860b">top side inside</Tag>
      <Tag x={1020} y={700} start={cue(scene, 2, 'a valley')} size={44} color={GRN}>valley</Tag>
    </Bg>
  );
};

// ---------- sol1-two ----------
const Sol1Two: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const f1 = cue(scene, 0, 'The first fold');
  const f2a = cue(scene, 2, 'The next fold');
  const u2 = cue(scene, 3, 'The right half');
  const f2b = cue(scene, 3, 'It bends the same way');
  const u3 = cue(scene, 4, 'Turn it back over');
  const u4 = u3 + 30;
  const fr = foldAt(f, [
    { k: 0, a: f1, d: 22 },
    { k: 1, a: f2a, d: 36 },
    { k: 1, a: u2, d: 16, rev: true },
    { k: 1, a: f2b, d: 36 },
    { k: 1, a: u3, d: 30, rev: true },
    { k: 0, a: u4, d: 30, rev: true },
  ]);
  const so = 1 - ease(f, at(scene, 5, 0.02), 10);
  const h0 = ease(f, f2a, 8) * (1 - ease(f, u2, 8));
  const h1 = ease(f, f2b, 8) * (1 - ease(f, u4, 6));
  const h2 = ease(f, u4, 4) * (1 - ease(f, u4 + 34, 8));
  const hiList: Hi[] = f >= u4 ? [{ layer: 0, color: VIO, o: h2, part: 'r' }] : [{ layer: 0, color: GRN, o: h0 }, { layer: 1, color: VIO, o: h1 }];
  return (
    <Bg>
      <Tag x={60} y={170} start={cue(scene, 0, 'two folds')} size={46}>2 folds</Tag>
      <Stage>
        <SideView x0={480} yb={610} s={120} L0={8} k={fr.k} th={fr.th} opacity={so} hi={hiList} />
        <FlatStrip
          x0={480}
          yc={790}
          s={120}
          len={8}
          start={0}
          marks={[
            { pos: 4, q: -5, dir: 'D', at: cue(scene, 0, 'pointing down') },
            { pos: 2, q: f2a, dir: 'D', at: cue(scene, 2, 'points down too') },
            { pos: 6, q: u2, dir: 'U', at: cue(scene, 4, 'points up') },
          ]}
        />
        <ArrowRow x={770} y={480} dirs={['D', 'D', 'U']} gap={110} at={(i) => cue(scene, 5, 'down, down, up') + i * 14} />
      </Stage>
      <Tag x={1000} y={470} start={cue(scene, 1, 'two layers')} end={f2a} size={44} color="#5b6478">2 layers</Tag>
      <Say x={1000} y={548} start={cue(scene, 3, 'The right half')} end={u3} size={36} color={VIO}>right half, upside down</Say>
      <Say x={1000} y={582} start={cue(scene, 1, 'The left half')} end={f2a} size={36} color="#2f9e6f">left half, face up</Say>
      <Tag x={1290} y={300} start={u3} end={at(scene, 5, 0.02)} size={42} color={VIO}>turn it back over</Tag>
    </Bg>
  );
};

// ---------- sol1-three ----------
const Sol1Three: SceneComponent = ({ scene }) => {
  const X0 = 360;
  const S = 150;
  const px = (p: number) => X0 + p * S;
  const rowX = (j: number) => px(5 + j) - 38;
  const A: ('D' | 'U')[] = ['D', 'D', 'U'];
  const B: ('D' | 'U')[] = ['U', 'U', 'D'];
  const Cc: ('D' | 'U')[] = ['D', 'U', 'U'];
  const aA = cue(scene, 2, 'so it gets');
  const aB = cue(scene, 2, 'ups and downs swapped');
  const aC = cue(scene, 2, 'read backwards');
  const gEnd = at(scene, 3, 0.9);
  const wordAt = (k: number) => cueChar(scene, 4, [0, 6, 12, 16, 22, 28, 32][k] + scene.lines[4].text.indexOf('Down, down'), 0);
  const ans = lastStart(scene, 5, -2);
  return (
    <Bg>
      <Tag x={60} y={170} start={cue(scene, 0, 'Three folds')} size={46}>3 folds</Tag>
      <Stage>
        <FlatStrip
          x0={X0}
          yc={640}
          s={S}
          len={8}
          start={0}
          marks={[
            { pos: 1, q: 0, dir: 'D', at: cue(scene, 1, 'down, down, up'), glow: cue(scene, 5, 'two on the left'), glowEnd: ans + 45 },
            { pos: 2, q: 0, dir: 'D', at: cue(scene, 1, 'down, down, up', 14), glow: cue(scene, 5, 'two on the left', 6), glowEnd: ans + 45 },
            { pos: 3, q: 0, dir: 'U', at: cue(scene, 1, 'down, down, up', 28) },
            { pos: 4, q: 0, dir: 'D', at: cue(scene, 0, 'points down'), glow: cue(scene, 5, 'the middle one'), glowEnd: ans + 45 },
            { pos: 5, q: 0, dir: 'D', at: cue(scene, 3, 'down, up, up'), glow: cue(scene, 5, 'one on the right'), glowEnd: ans + 45 },
            { pos: 6, q: 0, dir: 'U', at: cue(scene, 3, 'down, up, up', 14) },
            { pos: 7, q: 0, dir: 'U', at: cue(scene, 3, 'down, up, up', 28) },
          ]}
        />
        {/* pulse in the order spoken in line 4 */}
        <Bracket x1={px(0)} x2={px(4) - 20} y={706} label="face up: 2-fold pattern" start={cue(scene, 1, 'The left half')} end={cue(scene, 2, 'The right half')} color={GRN} down />
        <Bracket x1={px(4) + 20} x2={px(8)} y={706} label="upside down: flipped, backwards" start={cue(scene, 2, 'The right half')} end={at(scene, 4, 0.02)} color={VIO} down />
        <ArrowRow x={rowX(0)} y={280} dirs={A} gap={150} at={(i) => aA + i * 10} end={at(scene, 4, 0.02)} />
        <ArrowRow x={rowX(0)} y={380} dirs={B} gap={150} at={(i) => aB + i * 6} end={at(scene, 4, 0.02)} />
        <ArrowRow x={rowX(0)} y={480} dirs={Cc} gap={150} at={(i) => aC + i * 6} end={at(scene, 4, 0.02)} />
        <PulseRow scene={scene} px={px} wordAt={wordAt} />
      </Stage>
      <Say x={px(4) - 190} y={345} start={aB} end={at(scene, 4, 0.02)} size={42} color={C.muted}>flipped</Say>
      <Say x={px(4) - 190} y={445} start={aC} end={at(scene, 4, 0.02)} size={42} color={C.muted}>backwards</Say>
      <EqSeq x={960} y={250} center parts={['3', '+ 1', '+ 3', '= 7 \\text{ creases}']} starts={[cue(scene, 4, 'Three'), cue(scene, 4, 'plus the middle'), cue(scene, 4, 'plus three'), cue(scene, 4, 'seven')]} end={at(scene, 5, 0.02)} size={58} />
      <EqSeq x={960} y={250} center parts={['2', '+ 1', '+ 1', '= 4']} starts={[cue(scene, 5, 'two on the left'), cue(scene, 5, 'the middle one'), cue(scene, 5, 'one on the right'), ans]} size={64} />
      <Confetti x={1580} y={300} start={ans} seed={3} />
      <Badge x={1580} y={300} text="B: 4" start={ans} />
      <Chime at={lastEnd(scene, 5)} />
    </Bg>
  );
};
const PulseRow: React.FC<{ scene: Parameters<SceneComponent>[0]['scene']; px: (p: number) => number; wordAt: (k: number) => number }> = ({ px, wordAt }) => {
  const f = useCurrentFrame();
  return (
    <>
      {[1, 2, 3, 4, 5, 6, 7].map((p, i) => {
        const t = wordAt(i);
        const g = ease(f, t, 6) * (1 - ease(f, t + 12, 8));
        return g > 0.02 ? <rect key={i} x={px(p) - 40} y={640 - 18 - 58 - 40} width={80} height={80} rx={22} fill="none" stroke={C.ink} strokeWidth={6} opacity={g} /> : null;
      })}
    </>
  );
};

// ---------- sol2 ----------
const SOL2_X = 1000;
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const split = cue(scene, 2, 'Each fold splits');
  const t = cue(scene, 2, 'One stays put');
  const th = ease(f, t, 36);
  const stackO = 1 - ease(f, split, 10);
  const demoO = ease(f, split + 6, 10);
  const rows: { y: number; l: string; a: [string, number][]; }[] = [
    { y: 250, l: 'Fold 1', a: [['1', cue(scene, 4, 'single layer')], ['1', cue(scene, 4, 'face up')], ['1', cue(scene, 4, 'One down crease')]] },
    { y: 350, l: 'Fold 2', a: [['2', cue(scene, 5, 'two layers')], ['1', cue(scene, 5, 'one face up')], ['1', cue(scene, 5, 'makes one down')]] },
    { y: 450, l: 'Fold 3', a: [['4', cue(scene, 6, 'four layers')], ['2', cue(scene, 6, 'two face up')], ['2', cue(scene, 6, 'two down creases')]] },
  ];
  const ans = lastStart(scene, 7);
  return (
    <Bg>
      <Stage>
        <g opacity={stackO}>
          <SideView x0={200} yb={470} s={250} L0={8} k={2} th={0} pitch={34} thick={14} />
          <line x1={450} x2={450} y1={320} y2={515} stroke={VIO} strokeWidth={5} strokeDasharray="10 8" opacity={ease(f, at(scene, 0, 0.3), 10)} />
        </g>
        <SideView x0={200} yb={470} s={150} L0={4} k={0} th={th} opacity={demoO} pitch={34} thick={14} />
      </Stage>
      <Tag x={140} y={530} start={at(scene, 0, 0.7)} end={split} size={42} color="#5b6478">which layers face up?</Tag>
      <Tag x={140} y={530} start={cue(scene, 3, 'exactly half')} size={42} color={GRN}>half face up</Tag>
      <Rule x={140} y={620} w={560} text="face up" dir="D" start={cue(scene, 1, 'a face-up layer')} />
      <Rule x={140} y={730} w={560} text="upside down" dir="U" start={cue(scene, 1, 'An upside-down')} />
      <Say x={SOL2_X + 260} y={170} start={cue(scene, 4, 'Fold one')} size={36} color={C.muted}>layers</Say>
      <Say x={SOL2_X + 460} y={170} start={cue(scene, 4, 'Fold one')} size={36} color={C.muted}>face up</Say>
      <Say x={SOL2_X + 650} y={170} start={cue(scene, 4, 'Fold one')} size={36} color={GRN}>down</Say>
      {rows.map((r, i) => (
        <div key={i}>
          <Say x={SOL2_X} y={r.y} start={cue(scene, 4 + i, 'Fold')} size={56} weight={900}>{r.l}</Say>
          {r.a.map(([v, s], j) => (
            <Say key={j} x={SOL2_X + 300 + j * 195} y={r.y} start={s} size={60} weight={900} color={j === 2 ? GRN : C.ink} center>{v}</Say>
          ))}
        </div>
      ))}
      <EqSeq x={SOL2_X} y={580} parts={['1', '+ 1', '+ 2', '= 4']} starts={[cue(scene, 7, 'One'), cue(scene, 7, 'plus one'), cue(scene, 7, 'plus two'), ans]} size={60} />
      <Confetti x={1660} y={700} start={ans} seed={5} />
      <Badge x={1660} y={700} text="4" start={ans} />
      <Chime at={lastEnd(scene, 7)} />
      <Tag x={SOL2_X - 40} y={730} start={at(scene, 8, 0.1)} size={40} color={VIO}>Best for many folds</Tag>
    </Bg>
  );
};

// ---------- traps ----------
const REF: Mk[] = dirs(P3).map((d) => ({ pos: d.pos, q: -5, dir: d.c, at: -5 }));
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const x0 = 520;
  const s = 110;
  const yc = 560;
  const px = (p: number) => x0 + p * s;
  const l1 = at(scene, 1, 0);
  const l2 = at(scene, 2, 0);
  const l4 = at(scene, 4, 0);
  const l6 = at(scene, 6, 0);
  const allD: Mk[] = [1, 2, 3, 4, 5, 6, 7].map((p) => ({ pos: p, q: -5, dir: 'D', at: cue(scene, 0, 'all seven'), fill: ERR }));
  const upside = 'DDUUDUU';
  const upM: Mk[] = dirs(upside).map((d, i) => ({ pos: d.pos, q: -5, dir: d.c, at: cue(scene, 1, 'opening the strip', i * 4), glow: d.c === 'D' ? cue(scene, 1, 'upside down', 10) : undefined, glowEnd: l2 - 4 }));
  const noFlip = 'DDUDDDU';
  const ncM: Mk[] = dirs(noFlip).map((d, i) => ({ pos: d.pos, q: -5, dir: d.c, at: cue(scene, 2, 'copied down', i * 4), ring: i >= 4 ? ERR : undefined }));
  const fold3: Mk[] = [1, 2, 3, 4, 5, 6, 7].map((p) => ({ pos: p, q: -5, dir: p % 2 ? 'D' : (P3[p - 1] as 'D' | 'U'), at: cue(scene, 4, 'all four'), fill: p % 2 ? ERR : undefined, glow: p === 2 || p === 4 ? cue(scene, 5, 'two downs') : undefined, glowEnd: l6 - 4 }));
  const win = (a: number, b: number) => ease(f, a, 10) * (1 - ease(f, b, 10));
  const refGlow: Mk[] = REF.map((m) => (m.dir === 'U' ? { ...m, glow: cue(scene, 1, 'counts the UP'), glowEnd: cue(scene, 1, 'It’s also what') - 4 } : m));
  const refG2 = refGlow.map((m) => ({ ...m, glowEnd: cue(scene, 1, "also what") - 4 }));
  return (
    <Bg>
      <Stage>
        <FlatStrip x0={x0} yc={270} s={s} len={8} marks={refG2} start={-5} />
        {/* E */}
        <g opacity={win(-5, l1 - 4)}>
          <FlatStrip x0={x0} yc={yc} s={s} len={8} marks={allD} start={cue(scene, 0, 'Choice E')} />
          <path d={`M${x0 - 20} ${yc + 70} L${x0 + 8 * s + 20} ${yc - 90}`} stroke={ERR} strokeWidth={10} strokeLinecap="round" opacity={ease(f, cue(scene, 0, 'But upside-down'), 10)} />
        </g>
        {/* A */}
        <g opacity={win(l1, l2 - 4)}>
          <FlatStrip x0={x0} yc={yc} s={s} len={8} marks={upM} start={cue(scene, 1, 'opening the strip')} fill={GREYC} />
        </g>
        {/* C */}
        <g opacity={win(l2, l4 - 4)}>
          <FlatStrip x0={x0} yc={yc} s={s} len={8} marks={ncM} start={l2 + 4} />
          <Bracket x1={px(4.6)} x2={px(7.4)} y={yc + 100} label="not flipped" start={cue(scene, 2, 'without flipping')} color={ERR} down />
        </g>
        {/* D */}
        <g opacity={win(l4, l6 + 30)}>
          <FlatStrip x0={x0} yc={yc} s={s} len={8} marks={fold3} start={l4 + 4} />
        </g>
      </Stage>
      <ChoiceChip x={150} y={470} letter="E" value={7} start={-5} end={l1 - 4} />
      <ChoiceChip x={150} y={470} letter="A" value={3} start={l1} end={l2 - 4} />
      <ChoiceChip x={150} y={470} letter="C" value={5} start={l2} end={l4 - 4} />
      <ChoiceChip x={150} y={470} letter="D" value={6} start={l4} end={l6} />
      <Say x={x0} y={680} start={cue(scene, 0, 'upside-down layers')} end={l1 - 4} size={44} color={ERR}>upside-down layers make up creases</Say>
      <Say x={px(7) + 70} y={340} start={cue(scene, 1, 'counts the UP')} end={l1 + 150} size={44} color={VIO}>3 up</Say>
      <Say x={x0} y={690} start={cue(scene, 1, 'opening the strip')} end={l2 - 4} size={44} color={GRN}>3 down</Say>
      <Say x={x0 + 300} y={690} start={cue(scene, 1, 'opening the strip')} end={l2 - 4} size={44} color={C.muted}>opened upside down</Say>
      <EqSeq x={x0} y={680} parts={['2', '+ 1', '+ 2', '= 5']} starts={[cue(scene, 3, 'two downs'), cue(scene, 3, 'the middle one'), cue(scene, 3, 'two more'), cue(scene, 3, 'five')]} end={l4 - 4} size={58} />
      <Say x={x0} y={690} start={cue(scene, 4, 'all four')} end={at(scene, 5, 0) - 4} size={44} color={ERR}>all 4 from fold 3 down</Say>
      <EqSeq x={x0} y={690} parts={['2', '+ 4', '= 6']} starts={[cue(scene, 5, 'two plus'), cue(scene, 5, 'four,'), cue(scene, 5, 'six')]} end={l6} size={58} />
      <Card x={260} y={520} w={1400} start={l6 + 6} color={GRN} style={{ fontSize: 60, fontWeight: 900, textAlign: 'center', padding: '30px 40px' }}>
        Paper flips? Track which side faces up.
      </Card>
    </Bg>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={160} y={150} w={1600} start={at(scene, 0, 0.02)} style={{ fontSize: 50, fontWeight: 700, lineHeight: 1.32, padding: '24px 36px' }}>
      Fold the same strip in half <Mark on={cue(scene, 0, 'FOUR')}>4 times</Mark>, the same way, then open it with the same side up. How many creases point down?
    </Card>
    <Stage>
      <FlatStrip x0={435} yc={640} s={70} len={16} marks={qMarks(15, at(scene, 0, 0.3))} start={at(scene, 0, 0.3)} chipW={56} fs={42} />
    </Stage>
  </Bg>
);
const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={120} y={150} w={1100} start={0} style={{ fontSize: 40, fontWeight: 600, lineHeight: 1.32, padding: '20px 30px' }}>
      Fold the same strip in half 4 times, the same way, then open it with the same side up. How many creases point down?
    </Card>
    <Stage>
      <FlatStrip x0={140} yc={680} s={70} len={16} marks={qMarks(15, 0)} start={0} chipW={56} fs={42} />
    </Stage>
    <Countdown scene={scene} seconds={5} x={1560} y={560} tick={TICK} />
  </Bg>
);

// ---------- variant-answer ----------
const VA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const e2 = at(scene, 2, 0);
  const ans = lastStart(scene, 1);
  const left: Mk[] = dirs('DDUDDUU').map((d, i) => ({ pos: d.pos, q: e2 - 4, dir: d.c, at: cue(scene, 2, 'four downs', i * 5) }));
  const mid: Mk = { pos: 8, q: e2 - 4, dir: 'D', at: cue(scene, 2, 'the middle one'), glow: cue(scene, 2, 'the middle one'), glowEnd: cue(scene, 2, 'the middle one') + 40 };
  const rightP = 'DDUUDUU';
  const right: Mk[] = dirs(rightP, 8).map((d, i) => ({ pos: d.pos, q: e2 - 4, dir: d.c, at: cue(scene, 3, 'The right side', i * 5), glow: d.c === 'D' ? cue(scene, 3, 'into downs') : undefined, glowEnd: cue(scene, 3, 'Four plus one') }));
  const leftUps = left.map((m) => (m.dir === 'U' ? { ...m, glow: cue(scene, 3, 'the three ups'), glowEnd: cue(scene, 3, 'into downs') } : m));
  const topO = 1 - ease(f, e2, 10);
  return (
    <Bg>
      <div style={{ opacity: topO }}>
        <Card x={140} y={170} w={520} start={at(scene, 0, 0.02)} style={{ fontSize: 56, fontWeight: 900, textAlign: 'center' }}>Fold 3: 4 layers</Card>
        <Say x={700} y={190} start={cue(scene, 0, 'doubled')} size={64} weight={900} color={VIO}>×2</Say>
        <Card x={880} y={170} w={560} start={cue(scene, 0, 'to eight')} style={{ fontSize: 56, fontWeight: 900, textAlign: 'center' }}>Fold 4: 8 layers</Card>
        <Tag x={880} y={300} start={cue(scene, 0, 'half face up')} end={at(scene, 1, 0.02)} size={44} color={GRN}>half face up</Tag>
        <Tag x={880} y={300} start={cue(scene, 1, 'four new')} size={44} color={GRN}>4 new down creases</Tag>
        <EqSeq x={140} y={400} parts={['\\underbrace{4}_{\\text{before}}', '+ \\underbrace{4}_{\\text{new}}', '= 8']} starts={[cue(scene, 1, 'the four from'), cue(scene, 1, 'four plus four'), cue(scene, 1, 'eight')]} size={64} />
        <Confetti x={1660} y={480} start={ans} seed={9} />
        <Badge x={1660} y={480} text="8" start={ans} />
      </div>
      <Chime at={lastEnd(scene, 1)} />
      <Stage>
        <FlatStrip x0={360} yc={560} s={75} len={16} start={e2 - 4} marks={[...leftUps, mid, ...right]} chipW={56} fs={42} />
        <Bracket x1={360 + 75 * 0.8} x2={360 + 75 * 7.2} y={430} label="4" start={cue(scene, 2, 'four downs')} end={e2 + 400} color={GRN} />
        <Bracket x1={360 + 75 * 8.8} x2={360 + 75 * 15.2} y={430} label="3" start={cue(scene, 3, 'into downs')} color={GRN} />
      </Stage>
      <Say x={360 + 75 * 8} y={380} start={cue(scene, 2, 'the middle one')} size={44} color={GRN} center>1</Say>
      <EqSeq x={960} y={650} center parts={['4', '+ 1', '+ 3', '= 8']} starts={[cue(scene, 3, 'Four plus'), cue(scene, 3, 'plus one'), cue(scene, 3, 'plus three'), lastStart(scene, 3)]} size={64} />
    </Bg>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const e1 = at(scene, 1, 0);
  return (
    <Bg>
      <Rule x={560} y={250} w={800} text="face up" dir="D" start={at(scene, 0, 0.45)} end={e1} />
      <Rule x={560} y={390} w={800} text="upside down" dir="U" start={cue(scene, 0, 'face-up layers')} end={e1} />
      <Say x={960} y={140} center start={at(scene, 0, 0.12)} end={e1} size={50} weight={900} color={C.ink}>Right end over the top</Say>
      <Card x={100} y={250} w={470} start={cue(scene, 1, 'the old pattern')} style={{ fontSize: 46, fontWeight: 800, textAlign: 'center' }}>old pattern</Card>
      <Say x={610} y={262} start={cue(scene, 1, 'a down crease')} size={60} color={C.muted} weight={900} center>+</Say>
      <Card x={650} y={250} w={330} start={cue(scene, 1, 'a down crease')} style={{ fontSize: 46, fontWeight: 800, textAlign: 'center' }}>a down crease</Card>
      <Say x={1020} y={262} start={cue(scene, 1, 'then the old')} size={60} color={C.muted} weight={900} center>+</Say>
      <Card x={1060} y={250} w={740} start={cue(scene, 1, 'then the old')} style={{ fontSize: 46, fontWeight: 800, textAlign: 'center' }}>old pattern, flipped and backwards</Card>
      <Stage>
        <Fade a={cue(scene, 1, 'the old pattern') + 20} b={undefined}>
          <ArrowRow x={259} y={470} dirs={['D', 'D', 'U']} gap={76} at={(i) => cue(scene, 1, 'the old pattern') + 20 + i * 8} />
          <ArrowRow x={815} y={470} dirs={['D']} gap={76} at={() => cue(scene, 1, 'a down crease') + 8} />
          <ArrowRow x={1354} y={470} dirs={['D', 'U', 'U']} gap={76} at={(i) => cue(scene, 1, 'flipped and backwards') + i * 8} />
        </Fade>
      </Stage>
      <SignOff start={at(scene, 2, 0.1)} text="Happy folding!" />
    </Bg>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-one': Sol1One,
  'sol1-two': Sol1Two,
  'sol1-three': Sol1Three,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style" /> : null);

// ---------- thumbnail: the flat strip with 7 "?" creases and the x3 arrow ----------
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a">3 folds.</span>, <span key="b">How many</span>, <span key="c" style={{ color: ERR }}>down?</span>]}>
    <svg viewBox="0 0 680 600" style={{ width: '100%', height: '100%' }}>
      <FlatStrip x0={30} yc={380} s={80} len={8} marks={qMarks(7, -5)} start={-10} T={54} depth={0} chipW={62} fs={50} chipY={290} />
      <path d="M655 350 C 700 40, 10 40, 45 335" fill="none" stroke={VIO} strokeWidth={14} strokeLinecap="round" />
      <polygon points="45,362 15,318 75,318" fill={VIO} />
      <rect x={290} y={70} width={110} height={70} rx={22} fill={VIO} />
      <text x={345} y={123} textAnchor="middle" fontSize={52} fontWeight={900} fill="#fff">×3</text>
    </svg>
  </ThumbFrame>
);
