import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Mark } from '../../lib/ui';
import {
  Badge2, Calc, Card, Chime, ChoiceRow, ClashG, ERR, GRN, LockG, MarkIcon, MiniRowG, OK, RuleIcon, SLUG, Say, SplitTile, Stg, TB, TICK, Table, Tag, Tile, TileRowG, TR, VIO, Vis, tileX,
  type Cell, type Ring, type TC,
} from './parts';

export { SLUG };

const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;
const Q8 = <>Eight tiles are in a row. Each tile is red, white or blue, and tiles next to each other must be different colors. The first tile is red and the last tile is blue. How many ways can the row be colored?</>;
const Q9 = <>Nine tiles are in a row. Each tile is red, white or blue, and tiles next to each other must be different colors. The first tile is red and the last tile is red too. How many ways can the row be colored?</>;

const TBL = [[1, 0, 0], [0, 1, 1], [2, 1, 1], [2, 3, 3], [6, 5, 5], [10, 11, 11], [22, 21, 21], [42, 43, 43]];
const TOT = [1, 2, 4, 8, 16, 32, 64, 128];
/** Table cells for columns < k, all already there. `green43` colors the answer cell. */
const baseCells = (k: number, opts: { totals?: boolean; green43?: boolean } = {}): Record<string, Cell> => {
  const o: Record<string, Cell> = {};
  for (let c = 0; c < k; c++) {
    for (let r = 0; r < 3; r++) o[`${r}-${c}`] = { v: String(TBL[c][r]), at: -99, color: opts.green43 && r === 2 && c === 7 ? OK : undefined };
    if (opts.totals) o[`3-${c}`] = { v: String(TOT[c]), at: -99 };
  }
  return o;
};

const ROW1: TC[] = ['R', '?', '?', '?', '?', '?', '?', '?'];
const ROW18: TC[] = ['R', '?', '?', '?', '?', '?', '?', 'B'];

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = scene.lines[0].frames;
  const w = (a: number, b: number) => f >= L * a && f < L * b;
  const c: TC[] = [...ROW1];
  let clash = false;
  if (w(0.22, 0.46)) {
    const k = Math.floor((f - L * 0.22) / 9) % 3;
    const pairs: TC[][] = [['W', 'B'], ['B', 'W'], ['W', 'R']];
    c[1] = pairs[k][0];
    c[2] = pairs[k][1];
  }
  if (w(0.46, 0.66)) {
    c[1] = 'W';
    c[2] = 'W';
    clash = true;
  }
  const opt = ease(f, L * 0.7, 12);
  const o8 = 1 - 0.7 * opt;
  return (
    <Bg>
      <Stg>
        <TileRowG x={288} y={250} cols={c} nums={false} o={[1, 1, 1, 1, 1, 1, 1, o8]} />
        {clash && <ClashG x={615} y={325} r={46} />}
      </Stg>
      <Vis a={Math.round(L * 0.7)}>
        <Stg>
          <Tile x={500} y={540} sz={150} c="R" />
          <Tile x={1270} y={540} sz={150} c="B" />
        </Stg>
        <Tag x={715} y={575} start={Math.round(L * 0.72)} size={54}>
          Which is more?
        </Tag>
        <Say x={575} y={730} center start={Math.round(L * 0.78)} size={54} color={C.muted}>? rows</Say>
        <Say x={1345} y={730} center start={Math.round(L * 0.82)} size={54} color={C.muted}>? rows</Say>
      </Vis>
    </Bg>
  );
};

// ---------- question ----------
const ROWQ_S = 0.7;
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const end = at(scene, 2, 0.85);
  const c: TC[] = [...ROW1];
  if (f >= end) c[7] = 'B';
  const starts = [0.42, 0.52, 0.62, 0.72, 0.82].map((t) => at(scene, 3, t));
  return (
    <Bg>
      <Card x={120} y={140} w={1680} start={0} style={{ fontSize: 48, fontWeight: 600, lineHeight: 1.32, padding: '22px 34px' }}>
        Eight <Mark on={at(scene, 1, 0.3)}>tiles are in a row</Mark>. Each tile is <Mark on={at(scene, 1, 0.62)}>red, white or blue</Mark>, and tiles{' '}
        <Mark on={at(scene, 2, 0.05)}>next to each other must be different colors</Mark>. The <Mark on={at(scene, 2, 0.5)}>first tile is red</Mark> and the{' '}
        <Mark on={at(scene, 2, 0.78)}>last tile is blue</Mark>. How many ways can the row be colored?
      </Card>
      <Stg>
        <TileRowG x={496} y={470} s={ROWQ_S} cols={c} />
      </Stg>
      {[TR, '#ffffff', TB].map((col, i) => {
        const p = ease(f, at(scene, 1, 0.64 + 0.06 * i), 10);
        return (
          <div key={i} style={{ position: 'absolute', left: 1500, top: 450 + i * 76, display: 'flex', alignItems: 'center', gap: 18, fontSize: 48, fontWeight: 800, opacity: p, transform: `scale(${0.7 + 0.3 * p})`, transformOrigin: '0 50%' }}>
            <div style={{ width: 54, height: 54, borderRadius: 10, background: col, border: i === 1 ? '3px solid #c9ced6' : 'none', boxSizing: 'border-box' }} />
            {['red', 'white', 'blue'][i]}
          </div>
        );
      })}
      <ChoiceRow x={400} y={700} size={56} starts={starts} />
    </Bg>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c: TC[] = [...ROW18];
  let clashOn = false;
  const t = (a: number) => at(scene, 1, a);
  if (f >= t(0.25) && f < t(0.5)) { c[2] = 'R'; c[3] = 'R'; clashOn = true; }
  else if (f >= t(0.5) && f < t(0.72)) { c[2] = 'W'; c[3] = 'W'; clashOn = true; }
  else if (f >= t(0.72) && f < at(scene, 2, 0)) { c[2] = 'B'; c[3] = 'B'; clashOn = true; }
  const starts = [0, 1, 2, 3, 4].map(() => 0);
  return (
    <Bg>
      <Stg>
        <TileRowG x={288} y={260} cols={c} />
        <LockG x={363} y={185} o={ease(f, at(scene, 0, 0.1), 10)} />
        <LockG x={288 + 7 * 168 + 75} y={185} o={ease(f, at(scene, 0, 0.2), 10)} />
        {clashOn && <ClashG x={tileX(288, 1, 2) + 159} y={335} r={46} />}
      </Stg>
      <Vis a={at(scene, 0, 0.45)} b={at(scene, 2, 0)}>
        <Stg>
          <path d="M456 480 V500 H1446 V480" fill="none" stroke={VIO} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
        </Stg>
        <Say x={951} y={512} center start={at(scene, 0, 0.5)} size={44} color={VIO}>tiles 2 to 7: any color</Say>
      </Vis>
      <Tag x={660} y={185} start={t(0.27)} end={at(scene, 2, 0)} color={ERR} size={44}>no!</Tag>
      <Card x={330} y={570} w={1260} start={at(scene, 2, 0.35)} color={OK} style={{ textAlign: 'center', fontSize: 54, fontWeight: 800 }}>
        Count every row that follows the rules
      </Card>
      <ChoiceRow x={400} y={765} size={44} starts={starts} />
    </Bg>
  );
};

// ---------- pause cards ----------
const PauseRow: React.FC<{ nine?: boolean }> = ({ nine }) => (
  <Stg>
    <TileRowG x={130} y={680} s={0.45} cols={nine ? (['R', '?', '?', '?', '?', '?', '?', '?', 'R'] as TC[]) : ROW18} numSize={28} />
  </Stg>
);
const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={120} y={140} w={1020} start={0} style={{ fontSize: 44, fontWeight: 600, lineHeight: 1.32, padding: '22px 34px' }}>{Q8}</Card>
    <ChoiceRow x={130} y={540} size={40} starts={[4, 4, 4, 4, 4]} />
    <PauseRow />
    <Countdown scene={scene} seconds={5} x={1500} y={600} tick={TICK} />
  </Bg>
);
const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={120} y={140} w={1020} start={0} style={{ fontSize: 44, fontWeight: 600, lineHeight: 1.32, padding: '22px 34px' }}>{Q9}</Card>
    <Stg>
      <TileRowG x={130} y={560} s={0.55} cols={['R', '?', '?', '?', '?', '?', '?', '?', 'R'] as TC[]} numSize={30} />
    </Stg>
    <Countdown scene={scene} seconds={5} x={1500} y={600} tick={TICK} />
  </Bg>
);

// ---------- sol1 ----------
const TOPROW_X = 200;
const TOPROW_Y = 125;
const TOPROW_S = 0.55;
const TopRow: React.FC<{ ring?: number; extra?: React.ReactNode; cols?: TC[] }> = ({ ring, extra, cols = ROW1 }) => (
  <Stg>
    <TileRowG x={TOPROW_X} y={TOPROW_Y} s={TOPROW_S} cols={cols} nums={false} rings={ring === undefined ? {} : { [ring]: GRN }} />
    {extra}
  </Stg>
);

const Sol1Setup: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cells: Record<string, Cell> = {};
  [1, 0, 0].forEach((v, r) => (cells[`${r}-0`] = { v: String(v), at: at(scene, 2, 0.4 + 0.05 * r) }));
  [0, 1, 1].forEach((v, r) => (cells[`${r}-1`] = { v: String(v), at: at(scene, 3, 0.62 + 0.04 * r) }));
  const c: TC[] = [...ROW1];
  const t2 = at(scene, 3, 0.05);
  const t3 = at(scene, 3, 0.4);
  const px = tileX(TOPROW_X, TOPROW_S, 1);
  const sz = 150 * TOPROW_S;
  if (f >= t2 && f < t3) c[1] = 'R';
  const ring = f >= at(scene, 3, 0.05) ? 1 : f >= at(scene, 2, 0.2) ? 0 : undefined;
  return (
    <Bg>
      <TopRow
        cols={c}
        ring={ring}
        extra={
          <>
            {f >= t2 && f < t3 && <ClashG x={px + sz / 2} y={TOPROW_Y + sz / 2} r={38} />}
            {f >= t3 && <SplitTile x={px} y={TOPROW_Y} sz={sz} a="#fff" b={TB} />}
            {f >= t3 && <rect x={px} y={TOPROW_Y} width={sz} height={sz} rx={sz * 0.14} fill="none" stroke="#c9ced6" strokeWidth={3} />}
          </>
        }
      />
      <Tag x={1100} y={140} start={at(scene, 0, 0.55)} color={GRN} size={44}>Keep score</Tag>
      <Table x={180} y={250} start={at(scene, 1, 0.1)} cells={cells} />
    </Bg>
  );
};

type GrowItem = { r: number; t: string; f: number };
const GROW: { line: number; col: number; items: GrowItem[] }[] = [
  { line: 2, col: 2, items: [{ r: 0, t: '1 + 1 = 2', f: 0.1 }, { r: 1, t: '0 + 1 = 1', f: 0.4 }, { r: 2, t: '1', f: 0.78 }] },
  { line: 3, col: 3, items: [{ r: 0, t: '1 + 1 = 2', f: 0.08 }, { r: 1, t: '2 + 1 = 3', f: 0.45 }, { r: 2, t: '2 + 1 = 3', f: 0.55 }] },
  { line: 5, col: 4, items: [{ r: 0, t: '3 + 3 = 6', f: 0.08 }, { r: 1, t: '2 + 3 = 5', f: 0.45 }, { r: 2, t: '2 + 3 = 5', f: 0.55 }] },
  { line: 6, col: 5, items: [{ r: 0, t: '5 + 5 = 10', f: 0.08 }, { r: 1, t: '6 + 5 = 11', f: 0.45 }, { r: 2, t: '6 + 5 = 11', f: 0.55 }] },
  { line: 7, col: 6, items: [{ r: 0, t: '11 + 11 = 22', f: 0.08 }, { r: 1, t: '10 + 11 = 21', f: 0.45 }, { r: 2, t: '10 + 11 = 21', f: 0.55 }] },
  { line: 8, col: 7, items: [{ r: 0, t: '21 + 21 = 42', f: 0.08 }, { r: 1, t: '22 + 21 = 43', f: 0.45 }, { r: 2, t: '22 + 21 = 43', f: 0.55 }] },
];
const GROW_LINE_COL: Record<number, number> = { 2: 2, 3: 3, 4: 3, 5: 4, 6: 5, 7: 6, 8: 7 };

const Sol1Grow: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cells = baseCells(2);
  const arrows: { r: number; c: number; a: number; b: number }[] = [];
  GROW.forEach((g) =>
    g.items.forEach((it) => {
      cells[`${it.r}-${g.col}`] = { v: it.t.split('= ').pop() as string, at: at(scene, g.line, it.f + 0.12) };
      if (it.r < 2 || it.t.includes('+')) arrows.push({ r: it.r, c: g.col, a: at(scene, g.line, it.f), b: at(scene, g.line, it.f + 0.3) });
    }),
  );
  let line = -1;
  for (let i = 0; i < scene.lines.length; i++) if (f >= at(scene, i)) line = i;
  const ring = GROW_LINE_COL[line];
  const bigEnd = at(scene, 1, 0.72);
  const swapA = at(scene, 4, 0.05);
  return (
    <Bg>
      <TopRow ring={ring} />
      <Table
        x={180}
        y={250}
        start={-99}
        cells={cells}
        arrows={arrows}
        outline={{ rows: [1, 2], cols: [0, 3], at: swapA, end: at(scene, 5, 0), color: VIO }}
      />
      {/* the rule card: big first, then a compact one top right */}
      <Vis a={0} b={bigEnd}>
        <Card x={900} y={335} w={900} start={0} color={VIO} style={{ padding: '26px 30px', height: 330 }}>
          <div style={{ display: 'flex', justifyContent: 'center' }}>
            <svg width={560} height={170} viewBox="0 0 560 170">
              <Tile x={40} y={10} sz={70} c="W" />
              <Tile x={40} y={90} sz={70} c="B" />
              <path d="M125 45 L235 62 M125 125 L235 108 M215 48 L238 63 L214 74 M214 96 L238 107 L215 122" stroke={C.ink} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" />
              <Tile x={290} y={20} sz={130} c="R" />
            </svg>
          </div>
          <div style={{ position: 'relative', height: 70, marginTop: 12 }}>
            <div style={{ position: 'absolute', left: 0, right: 0, textAlign: 'center', fontSize: 52, fontWeight: 800, opacity: 1 - ease(f, at(scene, 1, 0), 8) }}>red ← white or blue</div>
            <div style={{ position: 'absolute', left: 0, right: 0, textAlign: 'center', fontSize: 52, fontWeight: 800, whiteSpace: 'nowrap', ...fadeUp(f, at(scene, 1, 0.1), 10) }}>new red = old white + old blue</div>
          </div>
        </Card>
      </Vis>
      <Vis a={at(scene, 1, 0.7)}>
        <Card x={990} y={112} w={850} start={at(scene, 1, 0.7)} style={{ padding: '14px 24px', display: 'flex', alignItems: 'center', gap: 28 }}>
          <RuleIcon size={56} />
          <div style={{ fontSize: 34, fontWeight: 800, color: VIO, opacity: ease(f, at(scene, 1, 0.78), 10), whiteSpace: 'nowrap' }}>same for each color</div>
        </Card>
      </Vis>
      {GROW.map((g) => (
        <Vis key={g.line} a={at(scene, g.line)} b={at(scene, g.line + 1)}>
          <Calc y={715} items={g.items.map((it) => ({ r: it.r, text: it.t, at: at(scene, g.line, it.f) }))} />
        </Vis>
      ))}
      <Vis a={at(scene, 4)} b={at(scene, 5)}>
        <Tag x={1110} y={470} start={swapA} color={VIO} size={46}>always tie</Tag>
        <Stg>
          <MiniRowG x={330} y={710} cols={['R', 'W', 'B', 'W']} sz={56} gap={6} />
          <MiniRowG x={1330} y={710} cols={['R', 'B', 'W', 'B']} sz={56} gap={6} />
        </Stg>
        <Say x={960} y={716} center start={at(scene, 4, 0.5)} size={42} color={VIO}>swap white and blue</Say>
        <MarkIcon ok x={630} y={712} size={52} start={at(scene, 4, 0.55)} />
        <MarkIcon ok x={1630} y={712} size={52} start={at(scene, 4, 0.7)} />
      </Vis>
    </Bg>
  );
};

const Sol1Answer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cells = baseCells(8, { green43: false });
  cells['2-7'] = { v: '43', at: -99, color: f >= at(scene, 1, 0.45) ? OK : undefined };
  TOT.forEach((v, c) => (cells[`3-${c}`] = { v: String(v), at: at(scene, 2, 0.12 + 0.075 * c) }));
  const hops = TOT.slice(0, 7).map((_, c) => ({ c, at: at(scene, 2, 0.16 + 0.075 * c) }));
  const rings: Ring[] = [{ r: 2, c: 7, color: OK, at: at(scene, 1, 0.45) }];
  const starts = [0, 0, 0, 0, 0];
  const crown = ease(f, at(scene, 0, 0.7), 10);
  return (
    <Bg>
      <TopRow />
      <ChoiceRow x={1020} y={128} size={34} starts={starts} lit={1} litAt={at(scene, 1, 0.88)} />
      <Table x={180} y={250} start={-99} cells={cells} rings={rings} hops={hops} />
      <Vis a={at(scene, 0, 0.3)} b={at(scene, 2, 0)}>
        <Stg>
          <Tile x={470} y={705} sz={80} c="R" />
          <Tile x={1030} y={705} sz={80} c="B" />
          <path d="M1045 692 l8 -30 l22 18 l22 -26 l22 26 l22 -18 l8 30 z" fill="#f5b50a" stroke="#c98a00" strokeWidth={3} strokeLinejoin="round" opacity={crown} />
        </Stg>
        <Say x={570} y={702} start={at(scene, 0, 0.35)} size={72}>42</Say>
        <Say x={1130} y={702} start={at(scene, 0, 0.5)} size={72}>43</Say>
        <Tag x={1290} y={716} start={at(scene, 0, 0.78)} color={GRN} size={42}>by just one!</Tag>
      </Vis>
      <Vis a={at(scene, 3)}>
        <div style={{ position: 'absolute', left: 600, width: 1140, top: 705, display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 24, fontSize: 62, fontWeight: 900, ...fadeUp(f, at(scene, 3, 0.25), 12) }}>
          42 + 43 + 43 = 128
          <MarkIcon ok size={58} start={at(scene, 3, 0.6)} />
        </div>
      </Vis>
      <Chime at={at(scene, 1, 0.9)} />
    </Bg>
  );
};

// ---------- sol2 ----------
const S2Y = 300;
const S2X = 288;
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c: TC[] = [...ROW1];
  const o: number[] = [1, 1, 1, 1, 1, 1, 1, 1];
  if (f >= at(scene, 0, 0.45)) o[7] = 0.25;
  if (f >= at(scene, 2, 0.1)) { c[7] = 'B'; o[7] = 1; }
  if (f >= at(scene, 4, 0.0)) { c[6] = 'B'; o[7] = 0.25; } // six-tile rows: tile 7 is the new "last" blue, tile 8 ghosted
  const twos = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, k) => a + k);
  const bx = (i: number) => tileX(S2X, 1, i) + 75;
  const tl = at(scene, 5);
  const ladder = [7, 6, 5, 4, 3, 2];
  const terms = ['64', '− 32', '+ 16', '− 8', '+ 4', '− 2', '+ 1'];
  const termX = (i: number) => 250 + i * 215;
  return (
    <Bg>
      <Vis a={-1} b={tl}>
        <Stg>
          <TileRowG x={S2X} y={S2Y} cols={c} o={o} />
          {/* L2 badges: tiles 2-7 */}
          {f >= at(scene, 1, 0.1) && f < at(scene, 4) && twos(1, 6).map((i) => <Badge2 key={i} x={bx(i)} y={S2Y - 44} start={at(scene, 1, 0.1 + 0.05 * i)} />)}
          {/* L5 badges: tiles 2-6 */}
          {f >= at(scene, 4) && twos(1, 5).map((i) => <Badge2 key={i} x={bx(i)} y={S2Y - 44} start={at(scene, 4, 0.1 + 0.07 * i)} />)}
          {/* brackets under the first 7 / 6 tiles */}
          {f >= at(scene, 1, 0.4) && f < at(scene, 2, 0.05) && <path d="M288 525 V545 H1356 V525" fill="none" stroke={VIO} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />}
          {f >= at(scene, 4, 0.2) && <path d="M288 525 V545 H1188 V525" fill="none" stroke={VIO} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />}
        </Stg>
        <Tag x={tileX(S2X, 1, 7) - 20} y={S2Y + 235} start={at(scene, 0, 0.55)} end={at(scene, 1, 0.4)} color={C.muted} size={40}>forget tile 8</Tag>
        <Say x={640} y={560} center start={at(scene, 1, 0.5)} end={at(scene, 2, 0.05)} size={40} color={VIO}>7-tile rows</Say>
        <Say x={738} y={560} center start={at(scene, 4, 0.3)} size={40} color={VIO}>6-tile rows</Say>
        <Say x={960} y={620} center start={at(scene, 1, 0.55)} end={at(scene, 2, 0.05)} size={64}>2 × 2 × 2 × 2 × 2 × 2 = 64</Say>
        {/* L3 mini chips */}
        <Vis a={at(scene, 2, 0.1)} b={at(scene, 3, 0)}>
        <Stg>
          <MiniRowG x={288} y={590} cols={['R', '?', '?', '?', '?', '?', 'W', 'B']} sz={60} gap={8} />
          <MiniRowG x={288} y={690} cols={['R', '?', '?', '?', '?', '?', 'B', 'B']} sz={60} gap={8} />
          <ClashG x={288 + 7 * 68 - 4} y={720} r={34} o={ease(f, at(scene, 2, 0.6), 8)} />
        </Stg>
          <Say x={945} y={594} start={at(scene, 2, 0.4)} size={44}>tile 7 white: works</Say>
          <MarkIcon ok x={880} y={596} size={50} start={at(scene, 2, 0.45)} />
          <Say x={945} y={694} start={at(scene, 2, 0.65)} size={44}>tile 7 blue: clash</Say>
          <MarkIcon ok={false} x={880} y={696} size={50} start={at(scene, 2, 0.7)} />
        </Vis>
        <Say x={960} y={620} center start={at(scene, 3, 0.15)} end={at(scene, 4, 0)} size={56}>answer = 64 − (7-tile rows ending blue)</Say>
        <Say x={960} y={620} center start={at(scene, 4, 0.35)} size={64}>2 × 2 × 2 × 2 × 2 = 32</Say>
        <Say x={960} y={705} center start={at(scene, 4, 0.7)} size={52} color={VIO}>− (6-tile rows ending blue)</Say>
      </Vis>
      {/* the mini chips only live during line 3 */}
      <Vis a={tl} b={at(scene, 6)}>
        <Stg>
          {ladder.map((n, k) => {
            const p = ease(f, at(scene, 5, 0.08 + k * 0.09), 10);
            const y = 190 + k * 78;
            const cols: TC[] = Array.from({ length: n }, (_, i) => (i === 0 ? 'R' : i === n - 1 ? 'B' : '?'));
            return (
              <g key={n} opacity={p} transform={`translate(${(1 - p) * 40} 0)`}>
                <MiniRowG x={340} y={y} cols={cols} sz={58} gap={7} />
              </g>
            );
          })}
        </Stg>
        <Say x={520} y={190 + 5 * 78 + 4} start={at(scene, 5, 0.6)} size={50} color={VIO}>2 tiles: 1 row</Say>
      </Vis>
      <Vis a={at(scene, 6)} b={at(scene, 7)}>
        <Say x={960} y={300} center start={at(scene, 6, 0.15)} size={84}>64 − (32 − (16 − (8 − (4 − (2 − 1)))))</Say>
        <Say x={960} y={470} center start={at(scene, 6, 0.55)} size={50} color={VIO}>a take-away of a take-away adds back → signs flip</Say>
      </Vis>
      <Vis a={at(scene, 7)} b={at(scene, 9)}>
        {terms.map((t, i) => {
          const ts = at(scene, 7, 0.2 + 0.1 * i);
          const p = ease(f, ts, 8);
          return (
            <div key={i}>
              <div style={{ position: 'absolute', left: termX(i), top: 330, fontSize: 76, fontWeight: 900, whiteSpace: 'nowrap', color: t.startsWith('−') ? VIO : t.startsWith('+') ? GRN : C.ink, opacity: p, transform: `scale(${0.7 + 0.3 * p})` }}>{t}</div>
              {i > 0 && (
                <div style={{ position: 'absolute', left: termX(i) - 100, top: 270, fontSize: 40, fontWeight: 800, color: C.muted, opacity: ease(f, ts + 4, 8), whiteSpace: 'nowrap' }}>÷ 2 →</div>
              )}
            </div>
          );
        })}
        <Say x={960} y={500} center start={at(scene, 8, 0.1)} size={110} color={OK}>= 43</Say>
        <MarkIcon ok x={1200} y={520} size={70} start={at(scene, 8, 0.35)} />
      </Vis>
      <Vis a={at(scene, 9)} b={at(scene, 10)}>
        <Table x={100} y={150} s={0.78} start={at(scene, 9)} cells={baseCells(8, { totals: true })} rings={[{ r: 2, c: 6, color: VIO, at: at(scene, 9, 0.35) }]} />
        <Say x={960} y={520} center start={at(scene, 9, 0.55)} size={84}>64 − 21 = 43</Say>
        <MarkIcon ok x={1330} y={535} size={64} start={at(scene, 9, 0.85)} />
      </Vis>
      <Vis a={at(scene, 10)}>
        <Card x={180} y={350} w={1560} start={at(scene, 10, 0.05)} color={OK} style={{ textAlign: 'center', fontSize: 50, fontWeight: 800, padding: '30px 30px' }}>
          Only the last tile is special → take away the bad rows
        </Card>
      </Vis>
      <Chime at={at(scene, 8, 0.8)} volume={0.2} />
    </Bg>
  );
};

// ---------- traps ----------
const TY = 290;
const TS = 0.8;
const TX = 430;
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const bad = [{ i: 0, at: a(0) }, { i: 4, at: a(1) }, { i: 2, at: a(3) }, { i: 3, at: a(5) }];
  const act = f < a(1) ? 0 : f < a(3) ? 4 : f < a(5) ? 2 : f < a(7) ? 3 : -1;
  const starts = [0, 0, 0, 0, 0];
  const tableCells = baseCells(8, { totals: true });
  const px8 = tileX(TX, TS, 7);
  const bx = (i: number) => tileX(TX, TS, i) + 60;
  const sz = 150 * TS;
  // L2-L3 row; L4 row; L6 row
  const rowL23: TC[] = [...ROW1];
  const rowL4: TC[] = [...ROW1];
  if (f >= a(3, 0.4)) rowL4[7] = 'B';
  return (
    <Bg>
      <ChoiceRow x={130} y={122} size={40} starts={starts} bad={bad} active={act >= 0 ? { i: act, a: 0, b: 1e9 } : undefined} />
      {/* L1: red cell of tile 8 */}
      <Vis a={-1} b={a(1)}>
        <Table x={130} y={200} s={0.7} start={-99} cells={tableCells} rings={[{ r: 0, c: 7, color: ERR, at: a(0, 0.35) }]} />
        <Stg>
          <Tile x={1370} y={225} sz={130} c="R" o={ease(f, a(0, 0.45), 10)} />
          <path d="M1255 305 H1355" stroke={C.ink} strokeWidth={6} strokeLinecap="round" opacity={ease(f, a(0, 0.42), 10)} />
          <path d="M1335 285 L1358 305 L1335 325" stroke={C.ink} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={ease(f, a(0, 0.42), 10)} />
          <ClashG x={1500} y={240} r={36} o={ease(f, a(0, 0.65), 10)} />
        </Stg>
        <Tag x={1370} y={375} start={a(0, 0.65)} color={ERR} size={44}>need blue</Tag>
        <Say x={1370} y={460} start={a(0, 0.3)} size={44} color={C.muted}>tile 8: 42 end red</Say>
      </Vis>
      {/* L2-L3: lock breaks, seven twos */}
      <Vis a={a(1)} b={a(3)}>
        <Stg>
          <TileRowG x={TX} y={TY} s={TS} cols={f < a(2) ? [...ROW1.slice(0, 7), 'B'] as TC[] : rowL23} />
          {f < a(2) && <LockG x={px8 + sz / 2} y={205} broken={f >= a(1, 0.45)} color={f >= a(1, 0.45) ? ERR : '#444'} />}
          {f >= a(2) && range7().map((i) => <Badge2 key={i} x={bx(i)} y={TY - 42} start={a(2, 0.08 + 0.06 * i)} r={26} />)}
        </Stg>
        <Tag x={1050} y={500} start={a(1, 0.5)} end={a(2, 0)} color={ERR} size={44}>rule ignored</Tag>
        <Say x={960} y={550} center start={a(2, 0.55)} size={62}>2 × 2 × 2 × 2 × 2 × 2 × 2 = 128</Say>
      </Vis>
      {/* L4: 64 and a blue tile stuck on */}
      <Vis a={a(3)} b={a(4)}>
        <Stg>
          <TileRowG x={TX} y={TY} s={TS} cols={rowL4} />
          <path d={`M${TX} ${TY + 195} V${TY + 215} H${tileX(TX, TS, 6) + sz} V${TY + 195}`} fill="none" stroke={VIO} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
        </Stg>
        <Say x={(TX + tileX(TX, TS, 6) + sz) / 2} y={TY + 230} center start={a(3, 0.15)} size={84} color={VIO}>64</Say>
        <Tag x={1210} y={TY + 240} start={a(3, 0.55)} color={VIO} size={44}>always fits?</Tag>
      </Vis>
      {/* L5: the table says 21 */}
      <Vis a={a(4)} b={a(5)}>
        <Table x={130} y={200} s={0.7} start={-99} cells={tableCells} rings={[{ r: 2, c: 6, color: VIO, at: a(4, 0.2) }]} />
        <Say x={1280} y={290} start={a(4, 0.2)} size={48} color={VIO}>tile 7: 21 end blue</Say>
        <Stg>
          <MiniRowG x={330} y={600} cols={['R', '?', '?', '?', '?', '?', 'B', 'B']} sz={60} gap={8} />
          <ClashG x={330 + 7 * 68 - 4} y={630} r={34} o={ease(f, a(4, 0.6), 8)} />
        </Stg>
        <Tag x={950} y={600} start={a(4, 0.7)} color={ERR} size={44}>21 rows break</Tag>
      </Vis>
      {/* L6: tile 8 is NOT blue */}
      <Vis a={a(5)} b={a(6)}>
        <Stg>
          <TileRowG x={TX} y={TY} s={TS} cols={[...ROW1.slice(0, 7), '-'] as TC[]} />
          <SplitTile x={px8} y={TY} sz={sz} a={TR} b="#fff" />
          <rect x={px8} y={TY} width={sz} height={sz} rx={sz * 0.14} fill="none" stroke="#c9ced6" strokeWidth={3} />
          <Tile x={px8 + 25} y={TY - 130} sz={70} c="B" o={ease(f, a(5, 0.45), 10)} />
          <ClashG x={px8 + 60} y={TY - 95} r={34} o={ease(f, a(5, 0.5), 10)} />
        </Stg>
        <Tag x={1180} y={TY + 210} start={a(5, 0.55)} color={ERR} size={46}>NOT blue</Tag>
      </Vis>
      {/* L7: 128 - 43 = 85 */}
      <Vis a={a(6)} b={a(7)}>
        <Table
          x={130}
          y={200}
          s={0.7}
          start={-99}
          cells={tableCells}
          rings={[{ r: 3, c: 7, color: VIO, at: a(6, 0.25) }, { r: 2, c: 7, color: VIO, at: a(6, 0.55) }]}
        />
        <Say x={960} y={560} center start={a(6, 0.2)} size={84}>128 − 43 = 85</Say>
      </Vis>
      <Vis a={a(7)}>
        <Card x={260} y={330} w={1400} start={a(7, 0.15)} color={OK} style={{ textAlign: 'center', fontSize: 58, fontWeight: 800, padding: '30px 30px' }}>
          Last tile has a rule? Keep a count for each ending color.
        </Card>
      </Vis>
    </Bg>
  );
};
const range7 = () => [1, 2, 3, 4, 5, 6, 7];

// ---------- variant ----------
const ROW9: TC[] = ['R', '?', '?', '?', '?', '?', '?', '?', 'R'];
const Variant: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={120} y={140} w={1680} start={0} style={{ fontSize: 48, fontWeight: 600, lineHeight: 1.32, padding: '22px 34px' }}>
      <Mark on={at(scene, 0, 0.12)}>Nine tiles</Mark> are in a row. Each tile is red, white or blue, and tiles next to each other must be different colors. The first tile is red and the{' '}
      <Mark on={at(scene, 0, 0.5)}>last tile is red too</Mark>. How many ways can the row be colored?
    </Card>
    <Stg>
      <TileRowG x={363} y={470} s={0.8} cols={ROW9} />
    </Stg>
  </Bg>
);

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cells = baseCells(8, { totals: true });
  cells['0-8'] = { v: '86', at: at(scene, 1, 0.86), color: OK };
  const late = (t: number) => ({ opacity: ease(f, at(scene, 1, t), 6) });
  const late2 = (t: number) => ({ opacity: ease(f, at(scene, 2, t), 6) });
  return (
    <Bg>
      <Table
        x={180}
        y={250}
        n={9}
        start={at(scene, 0, 0.02)}
        cells={cells}
        arrows={[{ r: 0, c: 8, a: at(scene, 0, 0.55), b: at(scene, 1, 0.1) }]}
        rings={[{ r: 3, c: 7, color: VIO, at: at(scene, 2, 0.45) }, { r: 0, c: 7, color: VIO, at: at(scene, 2, 0.6) }]}
      />
      <Vis a={at(scene, 1)} b={at(scene, 2)}>
        <div style={{ position: 'absolute', left: 180, width: 1560, top: 700, textAlign: 'center', fontSize: 70, fontWeight: 900, ...fadeUp(f, at(scene, 1, 0.35), 12) }}>
          43 + 43 = <span style={{ color: OK, ...late(0.86) }}>86</span>
        </div>
      </Vis>
      <Vis a={at(scene, 2)}>
        <div style={{ position: 'absolute', left: 180, width: 1560, top: 700, textAlign: 'center', fontSize: 70, fontWeight: 900, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 20, ...fadeUp(f, at(scene, 2, 0.25), 12) }}>
          <span>
            128 − 42 = <span style={{ color: OK, ...late2(0.8) }}>86</span>
          </span>
          <MarkIcon ok size={60} start={at(scene, 2, 0.85)} />
        </div>
      </Vis>
      <Chime at={at(scene, 1, 0.9)} />
    </Bg>
  );
};

// ---------- recap ----------
const RecapRow: React.FC<{ y: number; start: number; icon: React.ReactNode; children: React.ReactNode }> = ({ y, start, icon, children }) => (
  <Card x={130} y={y} w={1660} start={start} style={{ display: 'flex', alignItems: 'center', gap: 36, padding: '26px 36px', fontSize: 52, fontWeight: 800, lineHeight: 1.25 }}>
    <div style={{ flex: '0 0 340px', display: 'flex', justifyContent: 'center' }}>{icon}</div>
    <div>{children}</div>
  </Card>
);
const SliceIcon: React.FC = () => (
  <svg width={300} height={170} viewBox="0 0 300 170">
    {[0, 1, 2].map((r) =>
      [0, 1, 2].map((c) => (
        <rect key={`${r}${c}`} x={10 + c * 94} y={10 + r * 52} width={86} height={44} rx={10} fill={['rgba(229,72,77,0.28)', '#e3e6ee', 'rgba(62,99,221,0.28)'][r]} />
      )),
    )}
  </svg>
);
const Recap: SceneComponent = ({ scene }) => (
  <Bg>
    <RecapRow y={170} start={at(scene, 0, 0.1)} icon={<SliceIcon />}>
      Grow the row one tile at a time. Keep a count for each ending color.
    </RecapRow>
    <RecapRow y={450} start={at(scene, 1, 0.1)} icon={<RuleIcon size={50} />}>
      New count = the counts of the other two colors, from the tile before.
    </RecapRow>
    <SignOff start={at(scene, 2, 0.1)} text="Go color a row!" />
  </Bg>
);

// ---------- wiring ----------
const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-setup': Sol1Setup,
  'sol1-grow': Sol1Grow,
  'sol1-answer': Sol1Answer,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style" /> : null);

// ---------- thumbnail: two rows of tiles (a snake), tile 8 split red / blue with "?" ----------
export const Thumb: React.FC = () => {
  const rows: (TC | 'S')[][] = [['R', 'W', 'B', 'R'], ['R', 'W', 'R', 'S']];
  return (
    <ThumbFrame
      chip="AMC 8 Practice"
      lines={[
        <span key="a"><span style={{ color: TR }}>Red</span> or</span>,
        <span key="b" style={{ color: TB }}>blue</span>,
        <span key="c">ending?</span>,
      ]}
    >
      <svg viewBox="0 0 680 600" style={{ width: '100%', height: '100%' }}>
        {rows.map((row, r) =>
          row.map((c, i) => {
            const x = 30 + i * 160;
            const y = 80 + r * 250;
            return c === 'S' ? <SplitTile key={`${r}${i}`} x={x} y={y} sz={140} a={TR} b={TB} q /> : <Tile key={`${r}${i}`} x={x} y={y} sz={140} c={c} />;
          }),
        )}
        </svg>
    </ThumbFrame>
  );
};
