import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { ease, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti, Mark } from '../../lib/ui';
import {
  ArrowH, Axis, Badge, BLU, Bracket, Card, ChRow, Chime, Curve, Eq, type Geo, GroundLine, House, KDot, MarkX, MINUS, OK, PIECE, Say, SLUG, Stage, SVis, Tag, TICK, type Terms, VIO, Vis, W,
  ERR, curveX, fval, geo, mk, solveLevel, track,
} from './parts';

export { SLUG };

const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;
const AMB = C.amber;
const m = (n: number) => (n < 0 ? MINUS + -n : String(n));
const tcol = (c: string, s: string) => `\\textcolor{${c}}{${s}}`;

// ---------- shared road ----------
const mR = mk(-7, 13, 160, 1760); // 80 px per mile
const Road: React.FC<{ mp: (v: number) => number; lo: number; hi: number; y: number; step?: number; a?: number }> = ({ mp, lo, hi, y, step = 1, a = -1 }) => (
  <SVis a={a}>
    <line x1={mp(lo)} x2={mp(hi)} y1={y} y2={y} stroke={C.muted} strokeWidth={8} strokeLinecap="round" />
    {range(hi - lo + 1).map((i) => {
      const v = lo + i;
      return (
        <g key={v}>
          <line x1={mp(v)} x2={mp(v)} y1={y - 8} y2={y + 8} stroke={C.muted} strokeWidth={3} />
          {(v - lo) % step === 0 && (
            <text x={mp(v)} y={y + 52} textAnchor="middle" fontSize={44} fontWeight={700} fill={C.muted}>
              {m(v)}
            </text>
          )}
        </g>
      );
    })}
  </SVis>
);

/** Graph + houses figure for a sum of three distances. */
const T = (k: number, a = 1, b = 5): Terms => [[a, 1], [b, 1], [k, 1]];
const GX = 472;
const AY = 660;
const GBASE = 776;

const Houses3: React.FC<{ g: Geo; k: number; kLabel?: string; a?: number; b?: number; ring?: boolean; hl5?: boolean }> = ({ g, k, kLabel, a = -1, b, ring, hl5 }) => (
  <SVis a={a} b={b}>
    <GroundLine x0={g.x0} x1={g.x1} y={GBASE} />
    {[[1, '1', BLU], [5, '5', BLU], [k, kLabel ?? m(k), VIO]].map(([v, l, c], i) => (
      <g key={i}>
        <line x1={g.X(v as number)} x2={g.X(v as number)} y1={AY + 8} y2={GBASE - 96} stroke={c as string} strokeWidth={4} strokeDasharray="4 8" opacity={0.6} />
        <House x={g.X(v as number)} base={GBASE} label={l as string} color={c as string} ring={ring && i === 1 && hl5} />
      </g>
    ))}
  </SVis>
);

/** The valley figure for house k: axis, street + houses, full curve, level line at `lv`, crossing dots, optional floor dot. */
const ValleyFig: React.FC<{ k: number; xlo: number; a: number; b?: number; lvA?: number; dotA?: number; lv?: number; floorA?: number; floorLabel?: string; colors?: string[]; houses?: boolean; dy?: number }> = ({
  k, xlo, a, b, lvA, dotA, lv = 10, floorA, floorLabel, colors = ['#3c83f6'], houses = true, dy = 0,
}) => {
  const f = useCurrentFrame();
  const g = geo(GX, AY, 75, 32, xlo, xlo + 13);
  const t = T(k);
  const xs = curveX(t, xlo, xlo + 13);
  const hits = solveLevel(t, xs, lv);
  const fl = Math.min(...[1, 5, k].map((c) => fval(t, c)));
  const mid = [1, 5, k].sort((p, q) => p - q)[1];
  return (
    <Vis a={a} b={b}>
      <Stage>
        <Axis g={g} xlo={xlo} xhi={xlo + 13} />
        {houses && <Houses3 g={g} k={k} />}
        <g transform={`translate(0 ${dy})`}>
        <Curve g={g} t={t} xs={xs} colors={colors.length ? colors : [C.ink]} w={8} />
        {lvA !== undefined && (
          <g opacity={ease(f, lvA, 12)}>
            <line x1={g.x0} x2={g.x0 + (g.x1 - g.x0) * ease(f, lvA, 24)} y1={g.Y(lv)} y2={g.Y(lv)} stroke={AMB} strokeWidth={5} strokeDasharray="14 10" />
            <text x={g.x0 - 18} y={g.Y(lv) + 17} textAnchor="end" fontSize={52} fontWeight={900} fill={AMB}>{lv}</text>
          </g>
        )}
        {dotA !== undefined && hits.map((h, i) => <KDot key={i} x={g.X(h)} y={g.Y(lv)} start={dotA + i * 6} r={19} color={hits.length === 1 ? AMB : OK} />)}
        {floorA !== undefined && <KDot x={g.X(mid)} y={g.Y(fl)} start={floorA} r={19} color={hits.length === 1 && Math.abs(fl - lv) < 1e-6 ? AMB : OK} />}
        </g>
      </Stage>
      {floorLabel && floorA !== undefined && (
        <Say x={g.X(mid)} y={g.Y(fl) + 30 + dy} center start={floorA + 6} size={48} color={C.ink}>{floorLabel}</Say>
      )}
    </Vis>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const mp = mk(-2, 13, 200, 1800);
  const RY = 560;
  const kx = track(f, [[0, 8], [45, 11.2], [100, 8.4], [150, 11.4], [L(1, 0.1), 9], [L(1, 0.4), 10]]);
  const q = f < L(1, 0.4) ? 1 : 1 - ease(f, L(1, 0.4), 10);
  return (
    <Bg>
      <Stage>
        <line x1={mp(-2)} x2={mp(13)} y1={RY} y2={RY} stroke={C.muted} strokeWidth={10} strokeLinecap="round" />
        <House x={mp(1)} base={RY} label="1" color={BLU} size={1.6} />
        <House x={mp(5)} base={RY} label="5" color={BLU} size={1.6} />
        <House x={mp(kx)} base={RY} label="k" color={VIO} size={1.6} />
        <text x={mp(kx)} y={RY - 190} textAnchor="middle" fontSize={96} fontWeight={900} fill={VIO} opacity={q}>?</text>
        <KDot x={mp(4)} y={RY} start={L(1, 0.1)} r={26} color={AMB} />
        <ArrowH x1={mp(4)} x2={mp(1) + 8} y={640} color={BLU} a={L(1, 0.2)} />
        <ArrowH x1={mp(4)} x2={mp(5) - 8} y={690} color={BLU} a={L(1, 0.3)} />
        <ArrowH x1={mp(4)} x2={mp(10) - 8} y={740} color={VIO} a={L(1, 0.4)} />
      </Stage>
      <Card x={560} y={190} w={800} start={L(1, 0.45)} color={VIO} style={{ fontSize: 64, fontWeight: 900, textAlign: 'center', padding: '12px 24px' }}>
        total walk = 10 miles
      </Card>
    </Bg>
  );
};

// ---------- question ----------
const EQ = '|x-1|+|x-5|+|x-k|=10';
const Question: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const act = (i: number): [number, number] => {
    const k = [[L(3, 0.0), L(3, 0.36)], [L(3, 0.36), L(3, 0.68)], [L(3, 0.68), L(3, 1.0) + 8], [L(4, 0.0), L(4, 0.52)], [L(4, 0.52), L(4, 1.0) + 8]];
    return k[i] as [number, number];
  };
  return (
    <Bg>
      <Card x={160} y={140} w={1600} start={0} style={{ fontSize: 56, fontWeight: 700, textAlign: 'center', padding: '18px 30px' }}>
        How many integers <span style={{ color: VIO, fontWeight: 900 }}>k</span> give exactly <Mark on={L(1, 0.7)}>two real solutions</Mark>?
      </Card>
      <Card x={160} y={300} w={1600} start={L(1, 0.05)} style={{ textAlign: 'center', padding: '28px 30px' }}>
        <Tex tex={`|x-1|+|x-5|+|x-\\textcolor{${VIO}}{k}|=10`} size={84} />
      </Card>
      <ChRow x={440} y={560} start={L(2, 0.7)} size={64} act={act} />
    </Bg>
  );
};

// ---------- asked ----------
const EQ_PLAIN = `${tcol(BLU, '|x-1|')}+${tcol(BLU, '|x-5|')}+${tcol(VIO, '|x-k|')}`;
const Asked: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const mp = mk(-2, 13, 200, 1800);
  const RY = 560;
  const wx = mp(7);
  return (
    <Bg>
      <Eq x={960} y={150} start={0} end={L(1, 0.02)} tex={EQ_PLAIN} size={72} />
      <Eq x={960} y={140} start={L(1, 0.02)} end={L(2, 0.02)} tex={`\\underbrace{${EQ_PLAIN}}_{\\text{total walk}}`} size={72} />
      <Eq x={960} y={140} start={L(2, 0.02)} tex={`\\underbrace{${EQ_PLAIN}}_{\\text{total walk}}=10`} size={72} />
      <Tag x={960} y={362} center start={L(2, 0.35)} size={56}>exactly 2 spots</Tag>
      <Stage>
        <line x1={mp(-2)} x2={mp(13)} y1={RY} y2={RY} stroke={C.muted} strokeWidth={10} strokeLinecap="round" />
        <House x={mp(1)} base={RY} label="1" color={BLU} />
        <House x={mp(5)} base={RY} label="5" color={BLU} />
        <House x={mp(10)} base={RY} label="k" color={VIO} />
        <Bracket x1={mp(1)} x2={wx} y={635} color={BLU} a={L(0, 0.45)} b={L(1, 0.02)} label="distance" labelDy={62} />
        <Bracket x1={mp(1)} x2={wx} y={635} color={BLU} a={L(1, 0.42)} />
        <Bracket x1={mp(5)} x2={wx} y={690} color={BLU} a={L(1, 0.58)} />
        <Bracket x1={wx} x2={mp(10)} y={745} color={VIO} a={L(1, 0.74)} />
        <circle cx={wx} cy={RY} r={28} fill={AMB} />
        <text x={wx} y={RY + 16} textAnchor="middle" fontSize={48} fontWeight={900} fill="#fff">x</text>
      </Stage>
    </Bg>
  );
};

// ---------- pause cards ----------
const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={100} y={150} w={1200} start={0} style={{ fontSize: 50, fontWeight: 700, padding: '20px 30px' }}>
      <div>How many integers k give exactly two real solutions?</div>
      <div style={{ marginTop: 14 }}><Tex tex={`|x-1|+|x-5|+|x-\\textcolor{${VIO}}{k}|=10`} size={68} /></div>
    </Card>
    <ChRow x={100} y={480} start={4} size={60} />
    <Countdown scene={scene} seconds={5} x={1560} y={560} tick={TICK} />
  </Bg>
);
const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={100} y={150} w={1200} start={0} style={{ fontSize: 50, fontWeight: 700, padding: '20px 30px' }}>
      <div>How many integers k give exactly two real solutions?</div>
      <div style={{ marginTop: 14 }}><Tex tex={`|x+3|+|x-4|+|x-\\textcolor{${VIO}}{k}|=15`} size={68} /></div>
    </Card>
    <Countdown scene={scene} seconds={5} x={1560} y={560} tick={TICK} />
  </Bg>
);

// ---------- solution 1: the valley ----------
const T10 = T(10);
const XS10 = curveX(T10, -1, 12);
const FLOOR_CARD = (start: number) => (
  <Card x={410} y={120} w={1100} start={start} color={C.primary} style={{ textAlign: 'center', padding: '8px 24px' }}>
    <Tex tex="\text{floor} < 10 \;\Rightarrow\; \text{exactly 2}" size={64} />
  </Card>
);

const SolValley: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const g = geo(GX, AY, 75, 32, -1, 12);
  const xw = track(f, [[L(1, 0.05), -1], [L(1, 0.9), 0], [L(2, 0.1), 0], [L(2, 0.88), 1], [L(3, 0.38), 1], [L(3, 0.95), 5], [L(4, 0.3), 5], [L(4, 0.95), 10], [L(5, 0.3), 10], [L(5, 0.85), 11]]);
  const to = f >= L(6, 0) ? 1e9 : xw;
  const kx = track(f, [[L(0, 0.2), 7], [L(0, 0.62), 10]]);
  const kLab = f >= L(0, 0.62) ? '10' : 'k';
  const rows = [[1, '1', BLU, 600], [5, '5', BLU, 545], [10, '10', VIO, 490]] as const;
  const wA = L(1, 0.05);
  const wB = L(6, 0);
  const slopes = ['−3', '−1', '+1', '+3'];
  const sA = [L(2, 0.3), L(3, 0.5), L(4, 0.5), L(5, 0.2)];
  const lvA = L(8, 0.08);
  const d4 = W(scene, 8, 'four and');
  const d6 = W(scene, 8, 'six');
  const miniGeo = (ox: number) => geo(ox, 560 + 28 * 7.5, 40, 28, 0, 10.7);
  const minis: { ox: number; lv: number; txt: string; cnt: string; col: string; a: number; hitA: number }[] = [
    { ox: 130, lv: 10.6, txt: '\\text{floor} < 10', cnt: '2 spots', col: OK, a: L(10, 0.0), hitA: L(10, 0.3) },
    { ox: 746, lv: 9, txt: '\\text{floor} = 10', cnt: '1 spot', col: AMB, a: L(10, 0.45), hitA: L(10, 0.75) },
    { ox: 1362, lv: 7.8, txt: '\\text{floor} > 10', cnt: '0 spots', col: ERR, a: L(11, 0.0), hitA: L(11, 0.3) },
  ];
  return (
    <Bg>
      <Vis b={L(10, 0)}>
        <Stage>
          <Axis g={g} xlo={-1} xhi={12} />
          <Houses3 g={g} k={kx} kLabel={kLab} />
          <Curve g={g} t={T10} xs={XS10} to={to} colors={PIECE} w={9} />
          {/* walker + arrows */}
          <SVis a={wA} b={wB}>
            {rows.map(([h, lab, col, ry]) => {
              const dir = xw < h - 1e-3 ? 1 : -1;
              const wx = g.X(xw);
              return (
                <g key={h}>
                  <ArrowH x1={wx + dir * 38} x2={wx + dir * 118} y={ry} color={dir > 0 ? OK : ERR} />
                  <text x={wx + dir * 134} y={ry + 17} textAnchor={dir > 0 ? 'start' : 'end'} fontSize={50} fontWeight={900} fill={col}>{lab}</text>
                </g>
              );
            })}
            <circle cx={g.X(xw)} cy={AY} r={27} fill={AMB} />
            <text x={g.X(xw)} y={AY + 16} textAnchor="middle" fontSize={48} fontWeight={900} fill="#fff">x</text>
          </SVis>
          {/* floor */}
          <KDot x={g.X(5)} y={g.Y(9)} start={L(6, 0.4)} r={20} color={OK} />
          {/* gap bracket */}
          <Bracket x1={g.X(1)} x2={g.X(10)} y={585} color={VIO} a={L(7, 0.1)} b={L(8, 0)} label="gap = 9" labelDy={-26} />
          <SVis a={L(7, 0.55)} b={L(8, 0)}>
            <text x={g.X(5)} y={832} textAnchor="middle" fontSize={50} fontWeight={900} fill={OK}>walks 0</text>
          </SVis>
          {/* level line */}
          <g opacity={ease(f, lvA, 12)}>
            <line x1={g.x0} x2={g.x0 + (g.x1 - g.x0) * ease(f, lvA, 26)} y1={g.Y(10)} y2={g.Y(10)} stroke={AMB} strokeWidth={5} strokeDasharray="14 10" />
            <text x={g.x0 - 18} y={g.Y(10) + 17} textAnchor="end" fontSize={52} fontWeight={900} fill={AMB}>10</text>
          </g>
          <SVis a={d4} b={L(9, 0)}>
            <line x1={g.X(4)} x2={g.X(4)} y1={g.Y(10)} y2={AY} stroke={OK} strokeWidth={4} strokeDasharray="6 8" />
            <text x={g.X(4) - 18} y={g.Y(10) + 58} textAnchor="end" fontSize={50} fontWeight={900} fill={OK}>4</text>
          </SVis>
          <SVis a={d6} b={L(9, 0)}>
            <line x1={g.X(6)} x2={g.X(6)} y1={g.Y(10)} y2={AY} stroke={OK} strokeWidth={4} strokeDasharray="6 8" />
            <text x={g.X(6) + 18} y={g.Y(10) + 58} textAnchor="start" fontSize={50} fontWeight={900} fill={OK}>6</text>
          </SVis>
          <KDot x={g.X(4)} y={g.Y(10)} start={d4} r={19} color={OK} />
          <KDot x={g.X(6)} y={g.Y(10)} start={d6} r={19} color={OK} />
        </Stage>
        {slopes.map((s, i) => (
          <Tag key={i} x={1500} y={190 + 82 * i} start={sA[i]} end={L(6, 0.3)} color={PIECE[i]} size={48}>{s} per mile</Tag>
        ))}
        <Say x={g.X(5) + 34} y={g.Y(9) + 14} start={L(6, 0.46)} end={L(7, 0)} size={48}>floor</Say>
        <Eq x={960} y={480} start={L(6, 0.3)} end={L(7, 0)} tex={`${tcol(BLU, '4')}+${tcol(BLU, '0')}+${tcol(VIO, '5')}=9`} size={76} />
        <Tag x={960} y={505} center start={L(9, 0.12)} color={AMB} size={56}>at most 2 crossings</Tag>
      </Vis>
      {/* sketches */}
      {minis.map((mi, i) => {
        const gm = miniGeo(mi.ox);
        const xs = curveX(T10, 0, 10.7);
        const hits = solveLevel(T10, xs, mi.lv);
        return (
          <Vis key={i} a={mi.a}>
            <Stage>
              <Curve g={gm} t={T10} xs={xs} w={8} colors={[C.ink]} />
              <line x1={gm.x0} x2={gm.x1} y1={gm.Y(mi.lv)} y2={gm.Y(mi.lv)} stroke={AMB} strokeWidth={5} strokeDasharray="14 10" />
              {hits.map((h, j) => <KDot key={j} x={gm.X(h)} y={gm.Y(mi.lv)} start={mi.hitA + 5 * j} r={18} color={mi.col === AMB ? AMB : OK} />)}
            </Stage>
            <Eq x={mi.ox + 213} y={232} start={mi.a} tex={mi.txt} size={64} />
            <Say x={mi.ox + 213} y={590} center start={mi.hitA + 6} size={58} color={mi.col}>{mi.cnt}</Say>
          </Vis>
        );
      })}
      {FLOOR_CARD(L(11, 0.62))}
    </Bg>
  );
};

// ---------- solution 1: the cases ----------
const SolCases: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const RY = 430;
  const DY = 625;
  const kx = track(f, [[L(3, 0), 3], [L(3, 0.25), 8], [L(5, 0), 8], [L(5, 0.25), -2]]);
  const c1 = [1, 2, 3, 4, 5].map((v, i) => W(scene, 2, ['one', 'two', 'three', 'four,', 'five.'][i]));
  const c2 = [6, 7, 8, 9, 10].map((v, i) => W(scene, 4, ['six', 'seven', 'eight', 'nine', 'ten.'][i]));
  const s3 = W(scene, 6, 'minus four');
  const e3 = W(scene, 6, 'zero');
  const c3 = [-4, -3, -2, -1, 0].map((v, i) => s3 + Math.round(((e3 - s3) * i) / 4));
  const BL = (x: number, txt: string, a: number, b?: number) => (
    <SVis a={a} b={b}>
      <text x={x} y={582} textAnchor="middle" fontSize={52} fontWeight={800} fill={VIO}>{txt}</text>
    </SVis>
  );
  return (
    <Bg>
      {FLOOR_CARD(-20)}
      <Eq x={960} y={232} start={L(0, 0.3)} end={L(1, 0)} tex="\text{outer gap} < 10" size={60} />
      <Eq x={960} y={232} start={L(1, 0.05)} end={L(3, 0)} tex="\text{Case 1: }\; 1 \le k \le 5" size={60} />
      <Eq x={960} y={232} start={L(3, 0.05)} end={L(5, 0)} tex="\text{Case 2: }\; k > 5" size={60} />
      <Eq x={960} y={232} start={L(5, 0.05)} end={L(7, 0)} tex="\text{Case 3: }\; k < 1" size={60} />
      <Stage>
        <Road mp={mR} lo={-7} hi={13} y={RY} />
        <House x={mR(1)} base={RY} label="1" color={BLU} />
        <House x={mR(5)} base={RY} label="5" color={BLU} />
        <House x={mR(kx)} base={RY} label="k" color={VIO} a={L(1, 0.2)} />
        {/* brackets */}
        <Bracket x1={mR(1)} x2={mR(5)} y={520} color={VIO} a={L(1, 0.4)} b={L(3, 0)} />
        <Bracket x1={mR(1)} x2={mR(8)} y={520} color={VIO} a={L(3, 0.3)} b={L(5, 0)} />
        <Bracket x1={mR(-2)} x2={mR(5)} y={520} color={VIO} a={L(5, 0.3)} b={L(7, 0)} />
        {BL(mR(3), 'gap = 4', L(1, 0.5), L(2, 0.05))}
        {BL(mR(3), '4 < 10', L(2, 0.05), L(3, 0))}
        {BL(mR(4.5), 'gap = k − 1 < 10', L(3, 0.5), L(4, 0.05))}
        {BL(mR(4.5), 'k < 11', L(4, 0.05), L(5, 0))}
        {BL(mR(1.5), 'gap = 5 − k < 10', L(5, 0.5), L(6, 0.05))}
        {BL(mR(1.5), 'k > −5', L(6, 0.05), L(7, 0))}
        {/* dots */}
        {c1.map((a, i) => <KDot key={`a${i}`} x={mR(i + 1)} y={DY} start={a} />)}
        {c2.map((a, i) => <KDot key={`b${i}`} x={mR(i + 6)} y={DY} start={a} />)}
        {c3.map((a, i) => <KDot key={`c${i}`} x={mR(i - 4)} y={DY} start={a} />)}
        <KDot x={mR(11)} y={DY} start={W(scene, 4, 'eleven')} color={ERR} open />
        <KDot x={mR(-5)} y={DY} start={W(scene, 6, 'minus five')} color={ERR} open />
      </Stage>
      <Tag x={mR(3)} y={672} center start={L(2, 0.92)} end={L(7, 0.25)} size={56}>5 values</Tag>
      <Tag x={mR(8)} y={672} center start={L(4, 0.92)} end={L(7, 0.25)} size={56}>5 values</Tag>
      <Tag x={mR(-2)} y={672} center start={L(6, 0.92)} end={L(7, 0.25)} size={56}>5 values</Tag>
      <Eq x={960} y={655} start={L(7, 0.3)} tex="5 + 5 + 5 = 15" size={80} />
      <ChRow x={620} y={775} start={L(7, 0.15)} size={52} green={3} greenAt={L(7, 0.9)} />
      <Chime at={L(7, 0.9)} />
      <Confetti x={1250} y={800} start={L(7, 0.9)} seed={11} />
    </Bg>
  );
};

// ---------- solution 2: the window ----------
const SolWin: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const RY = 450;
  const g11 = geo(GX, AY, 75, 32, -1, 12);
  const kA = track(f, [[L(1, 0.2), 8], [L(2, 0.2), 8], [L(2, 0.8), 10]]);
  const kB = track(f, [[L(3, 0.15), 5], [L(3, 0.8), -4]]);
  const rEnd = track(f, [[L(2, 0.15), 9.4], [L(2, 0.8), 11]]);
  const lEnd = track(f, [[L(3, 0.15), 5], [L(3, 0.8), -5]]);
  const rect = (x1: number, x2: number, a: number, b: number, key: string) => (
    <SVis key={key} a={a} b={b}>
      <rect x={mR(x1)} y={RY - 150} width={mR(x2) - mR(x1)} height={165} rx={26} fill={C.violetSoft} stroke={VIO} strokeWidth={5} strokeDasharray="14 10" />
    </SVis>
  );
  const dots = range(15).map((i) => i - 4);
  const ds = W(scene, 4, 'minus four');
  const de = W(scene, 4, 'to ten', 0.04);
  const bw = (x1: number, x2: number, y: number, label: string, a: number, col: string) => <Bracket key={label} x1={x1} x2={x2} y={y} color={col} a={a} label={label} labelDy={58} size={50} />;
  return (
    <Bg>
      <Card x={410} y={120} w={1100} start={L(0, 0.1)} end={L(6, 0)} style={{ textAlign: 'center', padding: '8px 24px' }}>
        <Tex tex="\text{floor} = \text{outer gap}" size={64} />
      </Card>
      <Vis b={L(6, 0)}>
        <Stage>
          <Road mp={mR} lo={-7} hi={13} y={RY} />
          {rect(0.4, 9.4, L(1, 0.15), L(2, 0.1), 'w1')}
          {/* window from house 1 stretching right */}
          <SVis a={L(2, 0.1)} b={L(3, 0.05)}>
            <rect x={mR(1) - 16} y={RY - 150} width={mR(rEnd) - mR(1) + 16} height={165} rx={26} fill={C.violetSoft} stroke={VIO} strokeWidth={5} strokeDasharray="14 10" />
          </SVis>
          {/* window from house 5 stretching left */}
          <SVis a={L(3, 0.05)} b={L(4, 0)}>
            <rect x={mR(lEnd)} y={RY - 150} width={mR(5) - mR(lEnd) + 16} height={165} rx={26} fill={C.violetSoft} stroke={VIO} strokeWidth={5} strokeDasharray="14 10" />
          </SVis>
          <House x={mR(1)} base={RY} label="1" color={BLU} />
          <House x={mR(5)} base={RY} label="5" color={BLU} />
          <House x={mR(kA)} base={RY} label="k" color={VIO} a={L(1, 0.2)} b={L(3, 0.05)} />
          <House x={mR(kB)} base={RY} label="k" color={VIO} a={L(3, 0.1)} b={L(4, 0)} />
          <KDot x={mR(11)} y={RY} start={L(2, 0.82)} end={L(4, 0)} color={ERR} open r={20} />
          <KDot x={mR(-5)} y={RY} start={L(3, 0.82)} end={L(4, 0)} color={ERR} open r={20} />
          {/* integer dots */}
          {dots.map((v, i) => <KDot key={v} x={mR(v)} y={625} start={ds + Math.round(((de - ds) * i) / 14)} />)}
          {bw(mR(-4) - 20, mR(-1) + 20, 668, '4 negatives', W(scene, 5, 'four negatives'), VIO)}
          {bw(mR(0) - 20, mR(0) + 20, 668, '0', W(scene, 5, 'zero'), VIO)}
          {bw(mR(1) - 20, mR(10) + 20, 668, '10 positives', W(scene, 5, 'ten positives'), VIO)}
        </Stage>
        <Say x={(mR(0.4) + mR(9.4)) / 2} y={RY - 218} center start={L(1, 0.2)} end={L(2, 0.1)} size={56}>shorter than 10 miles</Say>
        <Say x={(mR(1) + mR(rEnd)) / 2} y={RY - 218} center start={L(2, 0.1)} end={L(3, 0.05)} size={56}>shorter than 10 miles</Say>
        <Say x={(mR(lEnd) + mR(5)) / 2} y={RY - 218} center start={L(3, 0.05)} end={L(4, 0)} size={56}>shorter than 10 miles</Say>
        <Eq x={mR(11)} y={540} start={L(2, 0.82)} end={L(4, 0)} tex={`k < 11`} size={68} color={ERR} />
        <Eq x={mR(-5)} y={540} start={L(3, 0.82)} end={L(4, 0)} tex={`k > -5`} size={68} color={ERR} />
        <Eq x={960} y={515} start={L(4, 0.1)} tex="-5 < k < 11" size={64} />
        <Eq x={960} y={745} start={W(scene, 5, 'Fifteen')} tex="4 + 1 + 10 = 15" size={68} color={C.primary} />
      </Vis>
      <ValleyFig k={11} xlo={-1} a={L(6, 0.0)} b={L(7, 0)} lvA={L(6, 0.35)} dotA={L(6, 0.55)} floorA={L(6, 0.55)} floorLabel="floor = 10" />
      <Tag x={1470} y={290} start={L(6, 0.7)} end={L(7, 0)} color={AMB} size={52}>only 1 spot</Tag>
      <Tag x={130} y={150} start={L(6, 0.02)} end={L(7, 0)} size={52}>k = 11</Tag>
      <ValleyFig k={-5} xlo={-7} a={L(7, 0.0)} b={L(8, 0)} lvA={L(7, 0.3)} dotA={L(7, 0.5)} floorA={L(7, 0.5)} floorLabel="floor = 10" />
      <Tag x={1470} y={290} start={L(7, 0.6)} end={L(8, 0)} color={AMB} size={52}>only 1 spot</Tag>
      <Tag x={130} y={150} start={L(7, 0.02)} end={L(8, 0)} size={52}>k = {MINUS}5</Tag>
      <Card x={210} y={300} w={1500} start={L(8, 0.15)} color={C.primary} style={{ fontSize: 60, fontWeight: 800, lineHeight: 1.35, textAlign: 'center', padding: '28px 40px' }}>
        Know the floor rule and want the count fast? <span style={{ color: C.primary }}>Fit the houses in a window.</span>
      </Card>
    </Bg>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const RY = 430;
  const DY = 600;
  const gB = geo(630, 830, 60, 14, -3, 8); // mini valley 2|x-1|+|x-5|
  const TB: Terms = [[1, 2], [5, 1]];
  const xsB = curveX(TB, -3, 8);
  const hitsB = solveLevel(TB, xsB, 10);
  const allDots = range(15).map((i) => i - 4);
  const chip = (txt: string, a: number, b: number | undefined) => (
    <Tag x={960} y={125} center start={a} end={b} color={ERR} size={54}>{txt}</Tag>
  );
  const stackY = track(f, [[L(1, 0.05), 0], [L(1, 0.3), 1]]);
  return (
    <Bg>
      {chip('Choice B · 13', 0, L(2, 0))}
      {chip('Choice C · 14', L(2, 0), L(4, 0))}
      {chip('Choice E · 16', L(4, 0), L(6, 0))}
      {chip('Choice A · 11', L(6, 0), undefined)}
      {/* B0 + B1: road */}
      <Vis b={L(2, 0)}>
        <Stage>
          <Road mp={mR} lo={-7} hi={13} y={RY} a={0} />
          <House x={mR(1)} base={RY} label="1" color={BLU} />
          <House x={mR(5)} base={RY} label="5" color={BLU} />
          <SVis b={L(1, 0)}>
            {allDots.map((v, i) => <KDot key={v} x={mR(v)} y={DY} start={L(0, 0.06) + i} />)}
            <MarkX x={mR(1)} y={DY} start={W(scene, 0, 'k equals one')} />
            <MarkX x={mR(5)} y={DY} start={W(scene, 0, 'k equals five')} />
          </SVis>
          <SVis a={L(1, 0.05)}>
            <House x={mR(1)} base={RY - 100 * stackY} label="k" color={VIO} a={L(1, 0.05)} />
            <Bracket x1={mR(1)} x2={mR(5)} y={520} color={VIO} a={L(1, 0.35)} label="gap = 4" labelDy={52} />
            <Curve g={gB} t={TB} xs={xsB} w={8} colors={[C.ink]} opacity={ease(f, L(1, 0.4), 12)} />
            <g opacity={ease(f, L(1, 0.4), 12)}>
              <line x1={gB.x0} x2={gB.x1} y1={830} y2={830} stroke={C.muted} strokeWidth={5} strokeLinecap="round" />
              <line x1={gB.x0} x2={gB.x1} y1={gB.Y(10)} y2={gB.Y(10)} stroke={AMB} strokeWidth={5} strokeDasharray="14 10" />
            </g>
            {hitsB.map((h, i) => <KDot key={i} x={gB.X(h)} y={gB.Y(10)} start={L(1, 0.65) + 6 * i} r={19} color={OK} />)}
          </SVis>
        </Stage>
        <Eq x={960} y={640} start={W(scene, 0, 'skipped')} end={L(1, 0)} tex="15 - 2 = 13" size={92} color={ERR} />
        <Eq x={30} y={700} start={L(1, 0.4)} tex="2|x-1|+|x-5|=10" size={44} center={false} />
        <Tag x={1330} y={680} start={L(1, 0.7)} color={OK} size={56}>2 spots</Tag>
      </Vis>
      {/* C0 */}
      <Vis a={L(2, 0)} b={L(3, 0)}>
        <Stage>
          <Road mp={mR} lo={-7} hi={13} y={RY} a={0} />
          <House x={mR(1)} base={RY} label="1" color={BLU} />
          <House x={mR(5)} base={RY} label="5" color={BLU} />
          {range(14).map((i) => <KDot key={i} x={mR(i - 4)} y={DY} start={L(2, 0.1) + i} />)}
          <KDot x={mR(10)} y={DY} start={W(scene, 2, 'ten')} color={ERR} open />
        </Stage>
        <Eq x={960} y={232} start={L(2, 0.35)} tex="k < 10 \;\to\; -4,\dots,9" size={64} />
        <Eq x={960} y={665} start={L(2, 0.7)} tex="14" size={96} color={ERR} />
      </Vis>
      {/* C1: the k = 10 valley returns */}
      <ValleyFig k={10} xlo={-1} a={L(3, 0)} b={L(4, 0)} lvA={L(3, 0.15)} dotA={L(3, 0.5)} floorA={L(3, 0.55)} floorLabel="floor = 9" />
      <Tag x={800} y={215} start={L(3, 0.75)} end={L(4, 0)} color={OK} size={56}>counts!</Tag>
      {/* E0 */}
      <Vis a={L(4, 0)} b={L(5, 0)}>
        <Stage>
          <Road mp={mR} lo={-7} hi={13} y={RY} a={0} />
          <House x={mR(1)} base={RY} label="1" color={BLU} />
          <House x={mR(5)} base={RY} label="5" color={BLU} />
          {range(15).map((i) => <KDot key={i} x={mR(i - 4)} y={DY} start={L(4, 0.05) + i} />)}
          <KDot x={mR(-5)} y={DY} start={W(scene, 4, 'minus five')} color={ERR} />
        </Stage>
        <Eq x={960} y={232} start={L(4, 0.3)} tex="k \ge -5" size={64} color={ERR} />
        <Eq x={960} y={665} start={L(4, 0.7)} tex="16" size={96} color={ERR} />
      </Vis>
      {/* E1 */}
      <ValleyFig dy={80} k={-5} xlo={-7} a={L(5, 0)} b={L(6, 0)} lvA={L(5, 0.25)} dotA={L(5, 0.5)} floorA={L(5, 0.5)} floorLabel="floor = 10" />
      <Tag x={1470} y={290} start={L(5, 0.65)} end={L(6, 0)} color={AMB} size={52}>only 1 spot</Tag>
      {/* A0 + A1 */}
      <Vis a={L(6, 0)} b={L(8, 0)}>
        <Stage>
          <Road mp={mR} lo={-7} hi={13} y={RY} a={0} />
          <House x={mR(1)} base={RY} label="1" color={BLU} />
          <House x={mR(5)} base={RY} label="5" color={BLU} />
          <Bracket x1={mR(1)} x2={mR(5)} y={520} color={ERR} a={L(6, 0.5)} />
          <KDot x={mR(3)} y={RY} start={L(6, 0.6)} r={24} color={ERR} />
          {range(11).map((i) => <KDot key={i} x={mR(i - 2)} y={DY} start={W(scene, 7, 'minus two') + 3 * i} color={ERR} />)}
        </Stage>
        <Say x={mR(3)} y={542} center start={L(6, 0.7)} end={L(7, 0)} size={50} color={ERR}>halfway: 3</Say>
        <Eq x={960} y={232} start={L(7, 0.05)} tex="4 + |3 - k| < 10" size={64} />
        <Eq x={960} y={665} start={W(scene, 7, 'eleven')} tex="-2,\dots,8:\; 11 \text{ values}" size={76} color={ERR} />
      </Vis>
      {/* A2 */}
      <ValleyFig k={10} xlo={-1} a={L(8, 0)} lvA={L(8, 0.05)} floorA={L(8, 0.45)} />
      <Stage>
        <SVis a={L(8, 0.2)}>
          <line x1={geo(GX, AY, 75, 32, -1, 12).X(3)} x2={geo(GX, AY, 75, 32, -1, 12).X(3)} y1={geo(GX, AY, 75, 32, -1, 12).Y(11)} y2={AY} stroke={ERR} strokeWidth={4} strokeDasharray="6 8" />
        </SVis>
        <KDot x={geo(GX, AY, 75, 32, -1, 12).X(3)} y={geo(GX, AY, 75, 32, -1, 12).Y(11)} start={L(8, 0.2)} r={19} color={ERR} />
        <SVis a={L(8, 0.2)}>
          <text x={geo(GX, AY, 75, 32, -1, 12).X(3) + 28} y={geo(GX, AY, 75, 32, -1, 12).Y(11) - 14} textAnchor="start" fontSize={56} fontWeight={900} fill={ERR}>11</text>
        </SVis>
        <SVis a={L(8, 0.5)}>
          <text x={geo(GX, AY, 75, 32, -1, 12).X(5)} y={geo(GX, AY, 75, 32, -1, 12).Y(9) + 92} textAnchor="middle" fontSize={56} fontWeight={900} fill={OK}>9</text>
          <text x={geo(GX, AY, 75, 32, -1, 12).X(5)} y={832} textAnchor="middle" fontSize={50} fontWeight={900} fill={OK}>middle HOUSE</text>
        </SVis>
      </Stage>
    </Bg>
  );
};

// ---------- variant ----------
const mV = mk(-14, 15, 160, 1760);
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const RY = 520;
  const kx = track(f, [[0, 8], [40, 12], [90, 7], [140, 13], [L(0, 1.0), 10]]);
  return (
    <Bg>
      <Card x={160} y={140} w={1600} start={0} style={{ textAlign: 'center', padding: '24px 30px' }}>
        <Tex tex={`|x+3|+|x-4|+|x-\\textcolor{${VIO}}{k}|=15`} size={84} />
      </Card>
      <Stage>
        <Road mp={mV} lo={-14} hi={15} y={RY} step={2} />
        <House x={mV(-3)} base={RY} label={'−3'} color={BLU} />
        <House x={mV(4)} base={RY} label="4" color={BLU} />
        <House x={mV(kx)} base={RY} label="k" color={VIO} />
        <text x={mV(kx)} y={RY - 120} textAnchor="middle" fontSize={90} fontWeight={900} fill={VIO}>?</text>
      </Stage>
      <Tag x={960} y={620} center start={L(1, 0.2)} color={VIO} size={60}>exactly 2 spots?</Tag>
    </Bg>
  );
};

const VarAns: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const RY = 430;
  const kA = track(f, [[L(1, 0.15), 6], [L(1, 0.8), 11]]);
  const kB = track(f, [[L(2, 0.15), 4], [L(2, 0.8), -10]]);
  const rEnd = track(f, [[L(1, 0.15), 8], [L(1, 0.8), 12]]);
  const lEnd = track(f, [[L(2, 0.15), 4], [L(2, 0.8), -11]]);
  const ds = W(scene, 3, 'minus ten');
  const de = W(scene, 3, 'eleven');
  const bw = (x1: number, x2: number, label: string, a: number) => <Bracket key={label} x1={x1} x2={x2} y={640} color={VIO} a={a} label={label} labelDy={58} size={50} />;
  const yEnd = L(4, 0.93);
  return (
    <Bg>
      <Card x={410} y={120} w={1100} start={L(0, 0.1)} style={{ textAlign: 'center', padding: '8px 24px' }}>
        <Tex tex="\text{outer gap} < 15" size={64} />
      </Card>
      <Stage>
        <Road mp={mV} lo={-14} hi={15} y={RY} step={2} />
        <SVis a={L(1, 0.1)} b={L(2, 0.05)}>
          <rect x={mV(-3) - 16} y={RY - 150} width={mV(rEnd) - mV(-3) + 16} height={165} rx={26} fill={C.violetSoft} stroke={VIO} strokeWidth={5} strokeDasharray="14 10" />
        </SVis>
        <SVis a={L(2, 0.05)} b={L(3, 0)}>
          <rect x={mV(lEnd)} y={RY - 150} width={mV(4) - mV(lEnd) + 16} height={165} rx={26} fill={C.violetSoft} stroke={VIO} strokeWidth={5} strokeDasharray="14 10" />
        </SVis>
        <House x={mV(-3)} base={RY} label={'−3'} color={BLU} />
        <House x={mV(4)} base={RY} label="4" color={BLU} />
        <House x={mV(kA)} base={RY} label="k" color={VIO} a={L(1, 0.1)} b={L(2, 0.05)} />
        <House x={mV(kB)} base={RY} label="k" color={VIO} a={L(2, 0.1)} b={L(3, 0)} />
        <KDot x={mV(12)} y={RY} start={L(1, 0.82)} end={L(3, 0)} color={ERR} open r={20} />
        <KDot x={mV(-11)} y={RY} start={L(2, 0.82)} end={L(3, 0)} color={ERR} open r={20} />
        {range(22).map((i) => <KDot key={i} x={mV(i - 10)} y={580} start={ds + Math.round(((de - ds) * i) / 21)} r={14} />)}
        {bw(mV(-10) - 14, mV(-1) + 14, '10 negatives', W(scene, 4, 'Ten negatives'))}
        {bw(mV(0) - 14, mV(0) + 14, 'k = 0', W(scene, 4, 'zero'))}
        {bw(mV(1) - 14, mV(11) + 14, '11 positives', W(scene, 4, 'eleven positives'))}
      </Stage>
      <Eq x={mV(12)} y={500} start={L(1, 0.82)} end={L(3, 0)} tex="k < 12" size={68} color={ERR} />
      <Eq x={mV(-11)} y={500} start={L(2, 0.82)} end={L(3, 0)} tex="k > -11" size={68} color={ERR} />
      <Eq x={960} y={232} start={L(3, 0.15)} tex="-10 \le k \le 11" size={64} />
      <Eq x={760} y={770} start={W(scene, 4, 'twenty-two')} tex="10 + 1 + 11 = 22" size={72} color={C.primary} />
      <Badge x={1430} y={790} value="22" start={yEnd} size={170} />
      <Chime at={yEnd} />
      <Confetti x={1430} y={790} start={yEnd} seed={5} />
    </Bg>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={160} y={200} w={1600} start={at(scene, 0, 0.05)} color={VIO} style={{ fontSize: 60, fontWeight: 800, lineHeight: 1.3, padding: '26px 40px' }}>
      Sum of 3 distances:<br />lowest at the <span style={{ color: VIO }}>middle point</span> = outer gap
    </Card>
    <Card x={160} y={470} w={1600} start={at(scene, 1, 0.05)} color={C.primary} style={{ fontSize: 60, fontWeight: 800, lineHeight: 1.3, padding: '26px 40px' }}>
      Exactly 2 <Tex tex="\Leftrightarrow" size={60} /> floor &lt; target · <span style={{ color: C.primary }}>check the edges</span>
    </Card>
    <SignOff start={at(scene, 2, 0.1)} text="Happy solving!" />
  </Bg>
);

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-valley': SolValley,
  'sol1-cases': SolCases,
  sol2: SolWin,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VarAns,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null);

// ---------- thumbnail: houses at 1 and 5, a purple k? house, the equation above ----------
export const Thumb: React.FC = () => {
  const hx = [110, 300, 470];
  const RY = 360;
  const g = geo(10, 360, 44, 14, 0, 14);
  const t = T(10);
  const xs = curveX(t, 0, 14, 24);
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Think', <span key="x">It{'’'}s <span style={{ color: C.red }}>16</span>?</span>]}>
      <div style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20 }}>
        <div style={{ whiteSpace: 'nowrap', background: C.card, borderRadius: 24, padding: '14px 24px', boxShadow: '0 6px 24px rgba(30,40,80,0.10)', border: `5px solid ${C.violet}` }}>
          <Tex tex={`|x-1|+|x-5|+|x-\\textcolor{${VIO}}{k}|=10`} size={40} />
        </div>
        <svg viewBox="0 0 640 420" style={{ width: '100%' }}>
          <g opacity={0.16}>
            <Curve g={g} t={t} xs={xs} w={10} colors={[C.ink]} />
            <line x1={0} x2={620} y1={g.Y(10)} y2={g.Y(10)} stroke={C.amber} strokeWidth={6} strokeDasharray="14 10" />
          </g>
          <line x1={20} x2={620} y1={RY} y2={RY} stroke={C.muted} strokeWidth={9} strokeLinecap="round" />
          <House x={hx[0]} base={RY} label="1" color={BLU} size={1.15} />
          <House x={hx[1]} base={RY} label="5" color={BLU} size={1.15} />
          <House x={hx[2]} base={RY} label="k?" color={VIO} size={1.15} />
          <ArrowH x1={hx[2] - 80} x2={hx[2] - 135} y={RY - 160} color={VIO} w={10} />
          <ArrowH x1={hx[2] + 80} x2={hx[2] + 135} y={RY - 160} color={VIO} w={10} />
        </svg>
      </div>
    </ThumbFrame>
  );
};
