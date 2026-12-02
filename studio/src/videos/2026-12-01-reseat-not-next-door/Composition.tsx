import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { ease, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti, Mark } from '../../lib/ui';
import { Badge, Card, Chime, ChoiceRow, Eq, EqRev, MarkIcon, SLUG, Say, TICK, Tag, win } from './parts';

export { SLUG };

const GRN = C.primary;
const VIO = C.violet;
const RED = C.red;
const BLU = '#3c83f6';
const TEAL = '#14b8a6';
const KC = [BLU, BLU, VIO, VIO, TEAL, TEAL]; // child colours: left kids, picky kids, right kids
const XS6 = [460, 660, 860, 1060, 1260, 1460];
const XS5 = [560, 760, 960, 1160, 1360];
const CY = 560;
const TY = 360;
const DUR = 16;

const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;

/** Frame where `phrase` starts (w = 0) or ends (w = 1) in line i. */
const wt = (s: Scene, i: number, phrase: string, w = 0) => {
  const t = s.lines[i].text.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ');
  const k = t.indexOf(phrase);
  if (k < 0) throw new Error(`wt: "${phrase}" not in line ${i} of ${s.id}`);
  return at(s, i, Math.min(0.97, ((k + w * phrase.length) / t.length) * 0.94 + 0.02));
};

// ---------- the board: a straight row of chairs and child tokens ----------
type Move = [number, number, number]; // child, seat (0 = hover above own chair), frame
type TokFx = { o?: number; glow?: number; ring?: string; dx?: number };
type ChFx = { x?: number; tint?: string; tintO?: number; glow?: number; dash?: boolean; badge?: string | number; bc?: string };

const smooth = (p: number) => p * p * (3 - 2 * p);
const tokXY = (f: number, child: number, moves: Move[], xs: number[]): [number, number] => {
  let cx = xs[child - 1];
  let cy = TY;
  const mine = moves.filter((m) => m[0] === child).sort((a, b) => a[2] - b[2]);
  for (const [, s, mf] of mine) {
    const tx = s ? xs[s - 1] : xs[child - 1];
    const ty = s ? CY : TY;
    if (f >= mf + DUR) {
      cx = tx;
      cy = ty;
      continue;
    }
    if (f > mf) {
      const p = smooth((f - mf) / DUR);
      return [cx + (tx - cx) * p, cy + (ty - cy) * p - 70 * 4 * p * (1 - p)];
    }
    return [cx, cy];
  }
  return [cx, cy];
};

const ZONES6 = [
  { a: 0, b: 1, label: 'left end', color: BLU },
  { a: 2, b: 3, label: 'middle', color: VIO },
  { a: 4, b: 5, label: 'right end', color: TEAL },
];

const Board: React.FC<{
  xs?: number[];
  moves?: Move[];
  tok?: (c: number) => TokFx;
  chair?: (c: number) => ChFx;
  tokO?: number;
  zones?: number;
  zoneBold?: number;
  tf?: string;
  under?: React.ReactNode;
  over?: React.ReactNode;
}> = ({ xs = XS6, moves = [], tok, chair, tokO = 1, zones = 0, zoneBold = 0, tf, under, over }) => {
  const f = useCurrentFrame();
  const n = xs.length;
  return (
    <Stage>
      <g transform={tf}>
        {zones > 0.01 && n === 6 &&
          ZONES6.map((z, i) => (
            <g key={i} opacity={zones}>
              <rect x={xs[z.a] - 96} y={722} width={392} height={64} rx={20} fill={z.color} opacity={0.16 + 0.3 * zoneBold} />
              <text x={(xs[z.a] + xs[z.b]) / 2} y={756} fontSize={44} fontWeight={800} fill={z.color} textAnchor="middle" dominantBaseline="central">
                {z.label}
              </text>
            </g>
          ))}
        {under}
        {range(n).map((i) => {
          const c = i + 1;
          const fx = chair?.(c) ?? {};
          const x = xs[i];
          return (
            <g key={c}>
              <rect x={x - 75} y={CY - 75} width={150} height={150} rx={32} fill={C.card} stroke={fx.glow ? GRN : C.line} strokeWidth={fx.glow ? 5 + 5 * fx.glow : 5} strokeDasharray={fx.dash ? '16 12' : undefined} />
              {fx.tint ? <rect x={x - 75} y={CY - 75} width={150} height={150} rx={32} fill={fx.tint} opacity={0.3 * (fx.tintO ?? 1)} /> : null}
              {fx.x ? (
                <g opacity={fx.x}>
                  <rect x={x - 75} y={CY - 75} width={150} height={150} rx={32} fill={RED} opacity={0.1} />
                  <path d={`M ${x - 38} ${CY - 38} L ${x + 38} ${CY + 38} M ${x + 38} ${CY - 38} L ${x - 38} ${CY + 38}`} stroke={RED} strokeWidth={16} strokeLinecap="round" />
                </g>
              ) : null}
              <text x={x} y={CY + 118} fontSize={52} fontWeight={800} fill={C.muted} textAnchor="middle" dominantBaseline="central">
                {c}
              </text>
              {fx.badge !== undefined ? (
                <g>
                  <circle cx={x + 62} cy={CY - 62} r={38} fill={fx.bc ?? RED} />
                  <text x={x + 62} y={CY - 60} fontSize={50} fontWeight={900} fill="#fff" textAnchor="middle" dominantBaseline="central">
                    {fx.badge}
                  </text>
                </g>
              ) : null}
            </g>
          );
        })}
        {range(n).map((i) => {
          const c = i + 1;
          const fx = tok?.(c) ?? {};
          const [x0, y] = tokXY(f, c, moves, xs);
          const x = x0 + (fx.dx ?? 0);
          const o = (fx.o ?? 1) * tokO;
          if (o < 0.01) return null;
          return (
            <g key={c} opacity={o}>
              {fx.glow ? <circle cx={x} cy={y} r={55 + 8 + 12 * fx.glow} fill="none" stroke={fx.ring ?? GRN} strokeWidth={7} opacity={0.35 + 0.65 * fx.glow} /> : null}
              <circle cx={x} cy={y} r={55} fill={KC[i]} stroke="#fff" strokeWidth={5} />
              <text x={x} y={y + 2} fontSize={64} fontWeight={900} fill="#fff" textAnchor="middle" dominantBaseline="central">
                {c}
              </text>
            </g>
          );
        })}
        {over}
      </g>
    </Stage>
  );
};

const Arr: React.FC<{ x1: number; y1: number; x2: number; y2: number; color?: string; p?: number; w?: number; o?: number }> = ({ x1, y1, x2, y2, color = GRN, p = 1, w = 9, o = 1 }) => {
  if (p <= 0.01 || o <= 0.01) return null;
  const ex = x1 + (x2 - x1) * p;
  const ey = y1 + (y2 - y1) * p;
  const a = Math.atan2(y2 - y1, x2 - x1);
  const h = 26;
  return (
    <g opacity={o}>
      <line x1={x1} y1={y1} x2={ex - Math.cos(a) * 8} y2={ey - Math.sin(a) * 8} stroke={color} strokeWidth={w} strokeLinecap="round" />
      <path d={`M ${ex} ${ey} L ${ex - Math.cos(a - 0.45) * h} ${ey - Math.sin(a - 0.45) * h} L ${ex - Math.cos(a + 0.45) * h} ${ey - Math.sin(a + 0.45) * h} Z`} fill={color} />
    </g>
  );
};

/** Entry in a table: card with a Tex line (optionally with a result `post` that appears at `revAt`). */
const Ent: React.FC<{ x: number; y: number; w: number; start: number; hl?: number; end?: number; tex?: string; pre?: string; post?: string; revAt?: number; size?: number; color?: string }> = ({ x, y, w, start, hl = 0, end, tex, pre, post, revAt = 0, size = 52, color = C.ink }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o < 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', borderRadius: 20, padding: '6px 22px', background: hl > 0.05 ? C.violetSoft : C.card, border: `5px solid ${hl > 0.05 ? VIO : 'transparent'}`, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', opacity: o, transform: `translateY(${(1 - o) * 14}px)`, whiteSpace: 'nowrap' }}>
      {post !== undefined ? <EqRev x={0} y={0} start={-5} revAt={revAt} pre={pre ?? ''} post={post} size={size} postColor={C.green} /> : <Eq x={0} y={0} start={-5} tex={tex ?? ''} size={size} color={color} />}
      <div style={{ height: size * 1.25 }} />
    </div>
  );
};

const PICK_TEXT = 'No child may sit in their own chair, or in a chair right next to it.';

const ALLOWED = [
  '1 \\to 3, 4, 5, 6',
  '2 \\to 4, 5, 6',
  '3 \\to 1, 5, 6',
  '4 \\to 1, 2, 6',
  '5 \\to 1, 2, 3',
  '6 \\to 1, 2, 3, 4',
];

// small helpers for case seatings (sol1-split etc.)
const rise = (t: number, kids: number[]): Move[] => kids.map((k, j) => [k, 0, t + j * 2]);
const sit = (t: number, list: [number, number][], gap = 6): Move[] => list.map(([k, s], j) => [k, s, t + j * gap]);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const g = ease(f, t(0, 0.15), 12);
  const a = ease(f, t(0, 0.4), 22);
  const no = ease(f, t(0, 0.62), 8);
  const shake = no > 0.01 ? Math.sin(f * 1.1) * 16 * no : 0;
  const fx = (c: number): ChFx => (c === 3 || c === 4 ? { glow: g * (1 - no), x: no } : {});
  return (
    <Bg>
      <Board
        chair={fx}
        tok={(c) => (c === 3 || c === 4 ? { dx: shake, glow: no, ring: RED } : {})}
        over={
          <>
            <Arr x1={470} y1={420} x2={820} y2={476} p={a} />
            <Arr x1={670} y1={420} x2={1030} y2={476} p={a} />
            <Arr x1={1250} y1={420} x2={900} y2={476} p={a} />
            <Arr x1={1450} y1={420} x2={1110} y2={476} p={a} />
          </>
        }
      />
      <Tag x={960} y={150} center start={t(0, 0.1)} end={t(0, 0.6)} color={GRN} size={56}>middle chairs: end kids only</Tag>
      <Say x={960} y={175} center start={t(0, 0.66)} size={56} color={RED}>no middle kid in the middle</Say>
    </Bg>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const drop = range(6).map((k): Move => [k + 1, k + 1, t(3, 0.2 + k * 0.1)]);
  const up = range(6).map((k): Move => [k + 1, 0, t(4, 0.45 + k * 0.05)]);
  const fx5 = ease(f, t(5, 0.45), 10);
  const tokFx = (c: number): TokFx => (c === 3 ? { glow: fx5, ring: VIO } : {});
  const chFx = (c: number): ChFx => (c >= 2 && c <= 4 ? { x: fx5 } : {});
  return (
    <Bg>
      <Board moves={[...drop, ...up]} tok={tokFx} chair={chFx} />
      <Card x={160} y={112} w={1600} start={t(0, 0.1)} style={{ fontSize: 38, fontWeight: 600, lineHeight: 1.3, padding: '12px 30px' }}>
        Six children sit in a row of chairs, numbered 1 to 6. Child 1 is in chair 1, child 2 in chair 2, and so on. They all stand up, then sit down again, one child per chair.{' '}
        <Mark on={t(5, 0.2)}>No child may sit in their own chair, or in a chair right next to it.</Mark> In how many ways can they do this?
      </Card>
      <ChoiceRow x={480} y={735} items={['20', '24', '29', '31', '36']} start={(i) => (i < 3 ? t(7, 0.15 + i * 0.28) : t(8, 0.1 + (i - 3) * 0.4))} pulse={(i) => (i < 3 ? t(7, 0.2 + i * 0.28) : t(8, 0.15 + (i - 3) * 0.4))} size={52} gap={26} />
    </Bg>
  );
};

// ---------- asked ----------
const TableAllowed: React.FC<{ scene: Scene; hl?: number; instant?: boolean }> = ({ scene, hl = 0, instant }) => {
  const t = (i: number, x = 0) => at(scene, i, x);
  const st = (k: number) => (instant ? -5 : k < 2 ? t(1, 0.05 + k * 0.4) : k < 4 ? t(2, 0.05 + (k - 2) * 0.45) : t(3, 0.02 + (k - 4) * 0.1));
  return (
    <>
      {ALLOWED.map((tex, k) => (
        <Ent key={k} x={instant ? (k % 2 === 0 ? 100 : 650) : k % 2 === 0 ? 330 : 1000} y={135 + Math.floor(k / 2) * 86} w={540} start={st(k)} tex={tex} hl={k === 2 || k === 3 ? hl : 0} />
      ))}
    </>
  );
};
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const br = ease(f, t(0, 0.4), 14) * (1 - ease(f, t(1, 0), 10));
  const hl = ease(f, t(3, 0.35), 10);
  return (
    <Bg>
      <Board
        tokO={0}
        chair={(c) => (c === 1 || c === 3 ? { glow: br, tint: GRN, tintO: br * 0.5 } : {})}
        over={
          br > 0.01 ? (
            <g opacity={br}>
              <path d="M 460 470 C 520 400 800 400 860 470" fill="none" stroke={GRN} strokeWidth={9} strokeLinecap="round" />
              <text x={660} y={400} fontSize={52} fontWeight={800} fill={GRN} textAnchor="middle">2 steps</text>
            </g>
          ) : null
        }
      />
      <Say x={960} y={215} center start={t(0, 0.2)} end={t(1, 0)} size={56} color={GRN}>at least 2 steps away</Say>
      <TableAllowed scene={scene} hl={hl} />
    </Bg>
  );
};

// ---------- try1 ----------
const TRY_TF = 'translate(-179 220) scale(0.75)';
const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <Board tokO={0} tf={TRY_TF} />
    <TableAllowed scene={scene} instant />
    <Countdown scene={scene} seconds={5} x={1440} y={600} tick={TICK} />
  </Bg>
);

// ---------- solution 1: cases ----------
const GRID_R = [1, 5, 6];
const GRID_C = [1, 2, 6];
const Sol1Cases: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const gO = win(f, t(1, 0.03), t(2, 0));
  const crossA = ease(f, wt(scene, 1, 'Two pairs'), 10);
  const zO = ease(f, t(2, 0.2), 14);
  const endTint = ease(f, t(3, 0.1), 14);
  const picky = (c: number): TokFx => (c === 3 || c === 4 ? { glow: ease(f, t(0, 0.4), 10), ring: VIO } : { o: 1 - ease(f, t(1, 0), 10) * (1 - ease(f, t(2, 0.1), 14)) });
  const CW = 160;
  const RH = 70;
  const gx = 110;
  const gy = 125;
  return (
    <Bg>
      <Board
        zones={zO}
        tok={picky}
        chair={(c) => (c === 1 || c === 2 || c === 5 || c === 6 ? { tint: c <= 2 ? BLU : TEAL, tintO: endTint * 1.6 } : {})}
        over={
          endTint > 0.01 ? (
            <>
              <Arr x1={820} y1={425} x2={560} y2={470} color={VIO} p={endTint} />
              <Arr x1={1100} y1={425} x2={1360} y2={470} color={VIO} p={endTint} />
            </>
          ) : null
        }
      />
      {gO > 0.01 && (
        <div style={{ position: 'absolute', inset: 0, opacity: gO }}>
          <Stage>
            <text x={gx + CW / 2} y={gy + RH / 2} fontSize={44} fontWeight={800} fill={C.muted} textAnchor="middle" dominantBaseline="central">3↓ 4→</text>
            {GRID_C.map((c, j) => (
              <text key={c} x={gx + (j + 1) * CW + CW / 2} y={gy + RH / 2} fontSize={52} fontWeight={900} fill={VIO} textAnchor="middle" dominantBaseline="central">{c}</text>
            ))}
            {GRID_R.map((r, i) => (
              <g key={r}>
                <text x={gx + CW / 2} y={gy + (i + 1) * RH + RH / 2} fontSize={52} fontWeight={900} fill={VIO} textAnchor="middle" dominantBaseline="central">{r}</text>
                {GRID_C.map((c, j) => {
                  const bad = (r === 1 && c === 1) || (r === 6 && c === 6);
                  const cx = gx + (j + 1) * CW;
                  const cy = gy + (i + 1) * RH;
                  return (
                    <g key={c}>
                      <rect x={cx + 6} y={cy + 4} width={CW - 12} height={RH - 8} rx={14} fill={bad && crossA > 0.1 ? 'rgba(239,67,67,0.16)' : C.card} stroke={bad && crossA > 0.1 ? RED : C.line} strokeWidth={4} />
                      <text x={cx + CW / 2} y={cy + RH / 2 + 2} fontSize={48} fontWeight={800} fill={bad && crossA > 0.1 ? RED : C.ink} textAnchor="middle" dominantBaseline="central">{r},{c}</text>
                      {bad && crossA > 0.01 ? <path d={`M ${cx + 24} ${cy + 12} L ${cx + CW - 24} ${cy + RH - 12} M ${cx + CW - 24} ${cy + 12} L ${cx + 24} ${cy + RH - 12}`} stroke={RED} strokeWidth={8} strokeLinecap="round" opacity={crossA} /> : null}
                    </g>
                  );
                })}
              </g>
            ))}
          </Stage>
          <Tag x={gx + 4 * CW + 40} y={gy + 80} start={wt(scene, 1, 'seven cases')} color={GRN} size={52}>7 cases</Tag>
        </div>
      )}
      <Tag x={800} y={110} start={t(0, 0.35)} end={t(1, 0)} color={VIO} size={52}>children 3 and 4</Tag>
      <Say x={960} y={190} center start={t(3, 0.1)} size={56} color={VIO}>3 and 4 always sit on an end</Say>
    </Bg>
  );
};

// ---------- solution 1: same end ----------
const Sol1Same: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const m1 = t(4, 0.02);
  const moves: Move[] = [
    ...sit(t(0, 0.35), [[3, 1], [4, 2]], 14),
    ...sit(t(1, 0.55), [[1, 5], [2, 6]], 10),
    ...sit(t(2, 0.5), [[5, 3], [6, 4]], 18),
    ...rise(m1, [1, 2, 3, 4, 5, 6]),
    ...sit(m1 + 28, [[3, 5], [4, 6]], 8),
    ...sit(m1 + 52, [[5, 1], [6, 2]], 8),
    ...sit(m1 + 76, [[1, 3], [2, 4]], 8),
  ];
  const x56 = win(f, t(1, 0.15), t(1, 0.52));
  const x4 = win(f, wt(scene, 2, "can't take chair four"), t(2, 0.5));
  const chFx = (c: number): ChFx => (c === 5 || c === 6 ? { x: x56 } : c === 4 ? { x: x4 } : {});
  const tokFx = (c: number): TokFx => ((c === 5 || c === 6) && x56 > 0.05 ? { glow: x56, ring: RED } : c === 5 && x4 > 0.05 ? { glow: x4, ring: RED } : {});
  return (
    <Bg>
      <Board moves={moves} chair={chFx} tok={tokFx} zones={1} />
      <Say x={960} y={130} center start={t(0, 0.1)} size={56} color={VIO}>3 and 4 on the same end</Say>
      <Eq x={960} y={215} center start={t(1, 0.62)} end={t(2, 0.3)} tex="(1,2)\text{ or }(2,1)\to 5,6\quad\times 2" size={52} />
      <Tag x={960} y={210} center start={wt(scene, 2, "That's two ways")} end={t(4, 0)} color={GRN} size={52}>2 ways</Tag>
      <Tag x={960} y={210} center start={m1 + 130} color={GRN} size={56}>same end: 2 + 2</Tag>
    </Bg>
  );
};

// ---------- solution 1: split ----------
const CASES = [
  { tex: '3\\to 1,\\ 4\\to 6' },
  { tex: '3\\to 5,\\ 4\\to 1' },
  { tex: '3\\to 5,\\ 4\\to 2' },
  { tex: '3\\to 6,\\ 4\\to 1' },
  { tex: '3\\to 6,\\ 4\\to 2' },
];
const CELLS = [
  { pre: '1,\\ 6 \\to', post: '2', line: 3, rev: 'so two ways' },
  { pre: '1,\\ 5 \\to', post: '1', line: 4, rev: 'so one way' },
  { pre: '2,\\ 6 \\to', post: '1', line: 5, rev: 'One way' },
  { pre: '2,\\ 5 \\to', post: '1', line: 6, rev: 'One way' },
];
const Sol1Split: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const base: Move[] = sit(t(0, 0.5), [[3, 5], [4, 1]], 10);
  // [left chair 2 filled by, right chair 6 filled by, chair 3 by, chair 4 by]
  const seat = (l: number, r: number, m3: number, m4: number, st: number, gap = 3): Move[] => sit(st, [[l, 2], [r, 6], [m3, 3], [m4, 4]], gap);
  const s3 = t(3, 0.05);
  const swapAt = wt(scene, 3, 'so two ways');
  const s4 = wt(scene, 4, 'so one way') - 6;
  const s5 = wt(scene, 5, 'One way') - 6;
  const moves: Move[] = [
    ...base,
    ...seat(5, 2, 1, 6, s3, 8),
    ...sit(swapAt - 20, [[1, 4], [6, 3]], 8),
    ...rise(t(4, 0), [1, 2, 5, 6]),
    ...seat(6, 2, 5, 1, s4),
    ...rise(t(5, 0), [1, 2, 5, 6]),
    ...seat(5, 1, 6, 2, s5),
    ...rise(t(6, 0), [1, 2, 5, 6]),
    ...seat(6, 1, 5, 2, t(6, 0.3)),
  ];
  const xl = win(f, t(1, 0.2), t(2, 0));
  const x5 = win(f, wt(scene, 4, "can't take chair four"), s4 - 4);
  const x2 = win(f, wt(scene, 5, "can't take chair three"), s5 - 4);
  const chFx = (c: number): ChFx => {
    const open: ChFx = (c === 2 || c === 6) && f >= t(0, 0.8) && f < s3 ? { dash: true, glow: 0.4 } : {};
    if (c === 2) return { ...open, x: xl };
    if (c === 4) return { x: x5 };
    if (c === 3) return { x: x2 };
    return open;
  };
  const tokFx = (c: number): TokFx => {
    if ((c === 1 || c === 2) && xl > 0.05) return { glow: xl, ring: RED };
    if (c === 5 && x5 > 0.05) return { glow: x5, ring: RED };
    if (c === 2 && x2 > 0.05) return { glow: x2, ring: RED };
    return {};
  };
  const pillO = win(f, t(0, 0.45), t(3, 0.0));
  const tabO = win(f, t(3, 0), t(7, 0.3));
  return (
    <Bg>
      <Board moves={moves} chair={chFx} tok={tokFx} zones={0.6} />
      {pillO > 0.01 && (
        <div style={{ position: 'absolute', inset: 0, opacity: pillO }}>
          {CASES.map((c, i) => (
            <Ent key={i} x={110 + i * 342} y={128} w={326} start={t(0, 0.1 + i * 0.12)} tex={c.tex} size={44} hl={i === 1 ? 1 : 0} />
          ))}
        </div>
      )}
      <Say x={960} y={225} center start={t(1, 0.15)} end={t(3, 0)} size={52} color={RED}>
        {f < t(2, 0) ? 'chair 2 is for child 5 or 6' : 'chair 6 is for child 1 or 2'}
      </Say>
      {tabO > 0.01 && (
        <div style={{ position: 'absolute', inset: 0, opacity: tabO }}>
          <Say x={110} y={190} start={t(3, 0)} size={48} color={C.muted}>middle pair:</Say>
          {CELLS.map((c, i) => (
            <Ent key={i} x={i % 2 === 0 ? 480 : 1000} y={130 + Math.floor(i / 2) * 85} w={470} start={t(c.line, 0.05)} pre={c.pre} post={c.post} revAt={wt(scene, c.line, c.rev)} hl={f >= t(c.line, 0) && f < (CELLS[i + 1] ? t(CELLS[i + 1].line, 0) : t(7, 0)) ? 1 : 0} />
          ))}
        </div>
      )}
      <EqRev x={960} y={300} center start={t(7, 0.1)} revAt={wt(scene, 7, 'five ways')} pre="2 + 1 + 1 + 1 =" post="5" size={64} postColor={C.green} />
    </Bg>
  );
};

// ---------- solution 1: total ----------
const Sol1Total: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const rev = wt(scene, 0, "That's twenty-nine");
  const hl = t(1, 0.97);
  return (
    <Bg>
      <EqRev x={960} y={190} center start={t(0, 0.02)} revAt={rev} pre="\underbrace{2 + 2}_{\text{same end}} + \underbrace{5 \times 5}_{\text{split}} =" post="29" size={84} postColor={C.green} />
      <Say x={960} y={480} center start={t(0, 0.6)} size={52} color={C.muted}>5 split cases, 5 ways each</Say>
      <Badge x={960} y={720} start={t(1, 0.05)} text="C) 29" />
      <Chime at={hl} />
      {f >= t(1, 0.05) && f < t(1, 0.05) + 80 && <Confetti x={1500} y={620} start={t(1, 0.05)} seed={4} />}
    </Bg>
  );
};

// ---------- solution 2: zones ----------
const Sol2Zones: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const g3 = win(f, t(0, 0.3), t(0, 0.65));
  const g4 = win(f, t(0, 0.65), t(1, 0));
  const arrows = ease(f, t(1, 0.35), 20);
  const x2 = win(f, wt(scene, 2, 'Child two'), undefined);
  const x5 = win(f, wt(scene, 2, 'child five'), undefined);
  const tokFx = (c: number): TokFx => {
    if (g3 > 0.05 && (c === 1 || c === 5 || c === 6)) return { glow: g3 };
    if (g4 > 0.05 && (c === 1 || c === 2 || c === 6)) return { glow: g4 };
    if (c === 2 && x2 > 0.05) return { glow: x2, ring: RED };
    if (c === 5 && x5 > 0.05) return { glow: x5, ring: RED };
    return {};
  };
  const chFx = (c: number): ChFx => (c === 3 ? { glow: g3, x: x2, badge: x2 > 0.5 ? 2 : undefined } : c === 4 ? { glow: g4, x: x5, badge: x5 > 0.5 ? 5 : undefined } : {});
  const Ar = (x1: number, x2_: number) => <Arr x1={x1} y1={x2_ > x1 ? 250 : 288} x2={x2_} y2={x2_ > x1 ? 250 : 288} color={GRN} w={8} p={arrows} />;
  const cs = t(3, 0.45);
  return (
    <Bg>
      <Board
        zones={ease(f, t(0, 0.05), 12)}
        zoneBold={ease(f, t(1, 0.05), 14)}
        tok={tokFx}
        chair={chFx}
        over={
          arrows > 0.01 && f < t(2, 0) ? (
            <>
              {Ar(470, 600)}
              {Ar(670, 800)}
              {Ar(850, 720)}
              {Ar(870, 1000)}
              {Ar(1050, 920)}
              {Ar(1070, 1200)}
              {Ar(1250, 1120)}
              {Ar(1450, 1320)}
            </>
          ) : null
        }
      />
      <Ent x={250} y={135} w={560} start={t(0, 0.3)} end={t(1, 0)} tex="\text{chair } 3 \leftarrow 1, 5, 6" size={48} />
      <Ent x={960} y={135} w={620} start={t(0, 0.62)} end={t(1, 0)} tex="\text{chair } 4 \leftarrow 1, 2, 6" size={48} />
      <Say x={960} y={150} center start={t(1, 0.4)} end={t(2, 0)} size={52} color={GRN}>leave your own zone</Say>
      {[0, 1, 2].map((i) => (
        <Tag key={i} x={[260, 800, 1200][i]} y={150} start={cs + i * 16} color={[BLU, TEAL, VIO][i]} size={52}>
          {['both left', 'both right', 'one of each'][i]}
        </Tag>
      ))}
    </Bg>
  );
};

// ---------- solution 2: both ----------
const Sol2Both: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const swapAt = wt(scene, 1, 'two ways', 1) + 10;
  const mir = wt(scene, 2, 'The mirror case');
  const moves: Move[] = [
    ...sit(t(0, 0.25), [[2, 4]], 0),
    ...sit(t(0, 0.65), [[1, 3]], 0),
    ...sit(t(1, 0.05), [[5, 1], [6, 2]], 12),
    ...sit(swapAt, [[5, 2], [6, 1]], 10),
    ...sit(t(1, 0.62), [[3, 5], [4, 6]], 14),
    ...rise(mir, [1, 2, 3, 4, 5, 6]),
    ...sit(mir + 26, [[5, 3], [6, 4]], 10),
    ...sit(mir + 50, [[1, 5], [2, 6]], 10),
    ...sit(mir + 74, [[3, 1], [4, 2]], 10),
  ];
  const x2 = win(f, t(0, 0.08), t(0, 0.25));
  return (
    <Bg>
      <Board moves={moves} zones={0.8} zoneBold={0.5} chair={(c) => (c === 3 ? { x: x2 } : {})} tok={(c) => (c === 2 && x2 > 0.05 ? { glow: x2, ring: RED } : {})} />
      <Say x={960} y={130} center start={t(0, 0.05)} end={mir} size={56} color={BLU}>both left kids in the middle</Say>
      <Say x={960} y={130} center start={mir} size={56} color={TEAL}>both right kids in the middle</Say>
      <Eq x={960} y={225} center start={wt(scene, 1, 'two ways')} end={wt(scene, 2, 'Two ways') + 4} tex="2 \text{ ways}" size={64} color={GRN} />
      <Eq x={960} y={225} center start={wt(scene, 2, 'gives two more')} tex="2 + 2 \text{ (mirror)}" size={64} color={GRN} />
    </Bg>
  );
};

// ---------- solution 2: mixed ----------
const Sol2Mixed: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const eqO = 1 - ease(f, t(4, 0), 12);
  const moves: Move[] = [
    ...sit(t(0, 0.4), [[1, 3], [6, 4]], 12),
    ...sit(t(1, 0.35), [[2, 6], [5, 2]], 14),
    ...sit(t(2, 0.3), [[4, 1], [3, 5]], 14),
    ...rise(t(3, 0.06), [1, 2, 3, 4, 5, 6]),
    ...sit(t(3, 0.3), [[3, 1], [4, 6], [6, 2], [1, 5], [5, 3], [2, 4]], 8),
  ];
  const CELL = [
    { tex: '1, 6 \\to 2' },
    { tex: '1, 5 \\to 1' },
    { tex: '2, 6 \\to 1' },
    { tex: '2, 5 \\to 1' },
  ];
  return (
    <Bg>
      <Board moves={moves} zones={0.7} />
      <div style={{ opacity: eqO }}>
        {CELL.map((c, i) => (
          <Ent key={i} x={i % 2 === 0 ? 70 : 520} y={135 + Math.floor(i / 2) * 78} w={430} start={t(0, 0.15 + i * 0.12)} tex={c.tex} />
        ))}
        <Eq x={1010} y={145} start={t(0, 0.85)} tex="= 5 \text{ pairings}" size={52} color={GRN} />
        <EqRev x={1010} y={225} start={wt(scene, 1, 'Two times')} revAt={wt(scene, 2, 'four ways')} pre="2 \times 2 =" post="4" size={52} />
        <EqRev x={1010} y={305} start={wt(scene, 3, 'If they swap')} revAt={wt(scene, 3, 'five ways')} pre="4 + 1 =" post="5" size={52} />
      </div>
      <EqRev x={960} y={130} center start={wt(scene, 4, 'Five for the middle')} revAt={wt(scene, 4, 'is twenty-five')} pre="5 \times 5 =" post="25" size={64} />
      <EqRev x={960} y={225} center start={wt(scene, 4, 'Plus two')} revAt={wt(scene, 4, 'twenty-nine again')} pre="25 + 2 + 2 =" post="29" size={72} postColor={C.green} />
      <Card x={300} y={345} w={1320} start={t(5, 0.1)} color={VIO} style={{ fontSize: 50, fontWeight: 800, textAlign: 'center', lineHeight: 1.3, padding: '16px 30px' }}>
        few chairs, few fillers: start with the chairs
      </Card>
    </Bg>
  );
};

// ---------- traps ----------
const TrapLetter: React.FC<{ y: number; l: string; start: number }> = ({ y, l, start }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 24, top: y, width: 64, height: 64, borderRadius: 18, background: RED, color: '#fff', fontSize: 44, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, start, 10) }}>{l}</div>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const circO = win(f, t(0, 0.05), t(3, 0));
  const link = ease(f, wt(scene, 0, 'chair six by chair one'), 12);
  const eO = win(f, t(3, 0.05));
  const green = ease(f, wt(scene, 3, 'child two could'), 12);
  const R = 200;
  const P = range(6).map((k): [number, number] => [430 + R * Math.sin((k * Math.PI) / 3 + 0.0), 460 - R * Math.cos((k * Math.PI) / 3)]);
  return (
    <Bg>
      {circO > 0.01 && (
        <Stage>
          <g opacity={circO}>
            <circle cx={430} cy={460} r={R} fill="none" stroke={C.line} strokeWidth={10} />
            <line x1={P[5][0]} y1={P[5][1]} x2={P[0][0]} y2={P[0][1]} stroke={RED} strokeWidth={16} strokeLinecap="round" opacity={link} />
            {P.map(([x, y], k) => (
              <g key={k}>
                <circle cx={x} cy={y} r={46} fill={KC[k]} stroke="#fff" strokeWidth={4} />
                <text x={x} y={y + 2} fontSize={56} fontWeight={900} fill="#fff" textAnchor="middle" dominantBaseline="central">{k + 1}</text>
              </g>
            ))}
          </g>
        </Stage>
      )}
      {eO > 0.01 && (
        <Stage>
          <g opacity={eO}>
            {[2, 3].map((c, i) => (
              <g key={c}>
                <rect x={230 + i * 300} y={400} width={150} height={150} rx={32} fill={C.card} stroke={C.line} strokeWidth={5} />
                <text x={305 + i * 300} y={600} fontSize={52} fontWeight={800} fill={C.muted} textAnchor="middle">{c}</text>
              </g>
            ))}
            <circle cx={305} cy={475} r={55} fill={BLU} stroke="#fff" strokeWidth={5} />
            <text x={305} y={477} fontSize={64} fontWeight={900} fill="#fff" textAnchor="middle" dominantBaseline="central">2</text>
            <Arr x1={310} y1={340} x2={520} y2={340} color={green > 0.5 ? C.green : RED} p={1} w={12} />
            <text x={430} y={290} fontSize={52} fontWeight={800} fill={green > 0.5 ? C.green : RED} textAnchor="middle">2 → 3?</text>
          </g>
        </Stage>
      )}
      <Card x={1000} y={95} w={880} start={t(0, 0)} color={RED} style={{ height: 150, padding: 0 }}>
        <TrapLetter y={40} l="A" start={t(0, 0)} />
        <Eq x={110} y={14} start={t(0, 0.05)} tex="20" size={56} />
        <Say x={110} y={90} start={wt(scene, 0, 'the row were a circle')} size={38} color={RED}>a circle: chair 6 next to chair 1</Say>
      </Card>
      <Card x={1000} y={262} w={880} start={t(1, 0)} color={RED} style={{ height: 150, padding: 0 }}>
        <TrapLetter y={40} l="B" start={t(1, 0)} />
        <Eq x={110} y={14} start={t(1, 0.1)} tex="2 + 2 + 4 \times 5 = 24" size={56} />
        <Say x={110} y={90} start={wt(scene, 1, 'missing one')} size={38} color={RED}>one split case missing</Say>
      </Card>
      <Card x={1000} y={429} w={880} start={t(2, 0)} color={RED} style={{ height: 150, padding: 0 }}>
        <TrapLetter y={40} l="D" start={t(2, 0)} />
        <Eq x={110} y={14} start={t(2, 0.1)} tex="2 + 2 + 2 + 5 \times 5 = 31" size={56} />
        <Say x={110} y={90} start={wt(scene, 2, 'counting a same-end')} size={38} color={RED}>a same-end case counted twice</Say>
      </Card>
      <Card x={1000} y={596} w={880} start={t(3, 0)} color={RED} style={{ height: 150, padding: 0 }}>
        <TrapLetter y={40} l="E" start={t(3, 0)} />
        <Eq x={110} y={14} start={t(3, 0.1)} tex="36" size={56} />
        <Say x={110} y={90} start={wt(scene, 3, 'if child two')} size={38} color={RED}>child 2 allowed in chair 3</Say>
      </Card>
    </Bg>
  );
};

// ---------- variant ----------
const VAR_TEXT = 'Now 5 children, chairs 1 to 5, same rule: nobody in their own chair or next to it.';
const Variant: SceneComponent = ({ scene }) => (
  <Bg>
    <Board xs={XS5} />
    <Card x={380} y={120} w={1160} start={at(scene, 0, 0.3)} color={GRN} style={{ fontSize: 46, fontWeight: 700, lineHeight: 1.3, textAlign: 'center' }}>
      {VAR_TEXT}
    </Card>
  </Bg>
);
const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <Board xs={XS5} tf="translate(-254 220) scale(0.75)" />
    <Card x={110} y={135} w={1040} start={-10} style={{ fontSize: 40, fontWeight: 700, lineHeight: 1.3, textAlign: 'center', padding: '14px 28px' }}>
      {VAR_TEXT}
    </Card>
    <Countdown scene={scene} seconds={5} x={1440} y={600} tick={TICK} />
  </Bg>
);

// ---------- variant solution ----------
const VarSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const swapAt = wt(scene, 3, 'two ways');
  const mir = wt(scene, 3, 'The mirror');
  const moves: Move[] = [
    ...sit(t(1, 0.3), [[3, 1]], 0),
    ...sit(t(1, 0.75), [[4, 2]], 0),
    ...sit(t(2, 0.4), [[5, 3]], 0),
    ...sit(t(3, 0.08), [[1, 4], [2, 5]], 12),
    ...sit(swapAt - 4, [[1, 5], [2, 4]], 12),
    ...rise(mir, [1, 2, 3, 4, 5]),
    ...sit(mir + 26, [[3, 5], [2, 4], [1, 3]], 10),
    ...sit(mir + 62, [[4, 2], [5, 1]], 10),
  ];
  const x3 = ease(f, t(0, 0.5), 12) * (1 - ease(f, t(1, 0.2), 10));
  const ans = t(4, 0.55);
  return (
    <Bg>
      <Board
        xs={XS5}
        moves={moves}
        tok={(c) => (c === 3 && x3 > 0.05 ? { glow: x3, ring: VIO } : {})}
        chair={(c) => (c >= 2 && c <= 4 ? { x: x3 } : c === 1 || c === 5 ? { glow: x3, tint: GRN, tintO: x3 } : {})}
      />
      <Say x={960} y={150} center start={t(0, 0.5)} end={t(1, 0.2)} size={56} color={VIO}>child 3: chair 1 or 5</Say>
      <Say x={960} y={150} center start={t(1, 0.5)} end={t(3, 0)} size={52} color={C.muted}>child 4: chair 1 or 2</Say>
      <Eq x={960} y={150} center start={swapAt} end={mir - 4} tex="2 \text{ ways}" size={64} color={GRN} />
      <Eq x={960} y={150} center start={wt(scene, 3, 'gives two more')} end={t(4, 0.3)} tex="2 + 2 \text{ (mirror)}" size={64} color={GRN} />
      <Badge x={960} y={230} start={ans} text="4" />
      <Chime at={t(4, 0.97)} />
      {f >= ans && f < ans + 80 && <Confetti x={1480} y={220} start={ans} seed={9} />}
    </Bg>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const t = (i: number, x = 0) => at(scene, i, x);
  return (
    <Bg>
      <Board tokO={0} zones={ease(useCurrentFrame(), t(0, 0.2), 14)} />
      <Card x={310} y={170} w={1300} start={t(0, 0.1)} color={GRN} style={{ fontSize: 56, fontWeight: 800, textAlign: 'center', lineHeight: 1.35, padding: '28px 40px' }}>
        Start with whoever has the fewest choices, child or chair. Then split into cases.
      </Card>
      <SignOff start={t(1, 0.1)} text="See you at the next one!" />
    </Bg>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-cases': Sol1Cases,
  'sol1-same': Sol1Same,
  'sol1-split': Sol1Split,
  'sol1-total': Sol1Total,
  'sol2-zones': Sol2Zones,
  'sol2-both': Sol2Both,
  'sol2-mixed': Sol2Mixed,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VarSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null);

// ---------- thumbnail ----------
export const Thumb: React.FC = () => {
  const xs = range(6).map((k) => 60 + k * 108);
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a" style={{ whiteSpace: 'nowrap' }}>Who Sits</span>, <span key="b" style={{ color: VIO, whiteSpace: 'nowrap' }}>Where?</span>]}>
      <svg viewBox="0 0 660 560" style={{ width: '100%', height: '100%' }}>
        {xs.map((x, k) => {
          const bad = k >= 1 && k <= 3;
          return (
            <g key={k}>
              <rect x={x - 46} y={300} width={92} height={92} rx={22} fill="#fff" stroke={bad ? RED : '#c4cad6'} strokeWidth={6} />
              {bad ? <path d={`M ${x - 22} ${322} L ${x + 22} ${370} M ${x + 22} ${322} L ${x - 22} ${370}`} stroke={RED} strokeWidth={10} strokeLinecap="round" /> : null}
              <text x={x} y={440} fontSize={44} fontWeight={800} fill={C.muted} textAnchor="middle">{k + 1}</text>
              <circle cx={x} cy={k === 2 ? 110 : 190} r={k === 2 ? 56 : 42} fill={KC[k]} />
              <text x={x} y={(k === 2 ? 110 : 190) + 2} fontSize={k === 2 ? 66 : 50} fontWeight={900} fill="#fff" textAnchor="middle" dominantBaseline="central">{k + 1}</text>
            </g>
          );
        })}
        <text x={xs[2]} y={265} fontSize={84} fontWeight={900} fill={VIO} textAnchor="middle">?</text>
      </svg>
    </ThumbFrame>
  );
};
