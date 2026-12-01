import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type SceneComponent, type Scene, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Mark } from '../../lib/ui';
import { AMB, Arc, Card, Chime, D4, DC, Die, ERR, GRN, LIGHT_G, MarkIcon, NEUT, Pairing, SLUG, Say, Tag, TICK, VIO, Vis, seqv } from './parts';

export { SLUG };

const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;
const DARKG = '#0aa56d';
const col = (i: number, t: string) => `{\\color{${DC[i]}}${t}}`;
const R = col(0, 'R');
const B = col(1, 'B');
const G = col(2, 'G');
const GO = col(3, '\\mathrm{Go}');

// A row of Tex at (x, y); `start`/`end` fade it in and out.
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean; o?: number }> = ({ x, y, start, end, tex, size = 64, color = C.ink, center, o: oo = 1 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10)) * oo;
  if (o < 0.003) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o, transform: `translate(${center ? '-50%' : '0'}, ${(1 - o) * 16}px)` }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const FT = ['\\dfrac{73}{648}', '\\dfrac{55}{216}', '\\dfrac{7}{27}', '\\dfrac{1}{3}', '\\dfrac{73}{216}'];
const ChRow: React.FC<{ x: number; y: number; start: (i: number) => number; size?: number; bad?: Record<number, number>; good?: number }> = ({ x, y, start, size = 56, bad = {}, good }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18, alignItems: 'center' }}>
      {FT.map((v, i) => {
        const p = ease(f, start(i), 10);
        const isBad = bad[i] !== undefined && f >= bad[i];
        const isGood = good !== undefined && i === 2 && f >= good;
        return (
          <div key={v} style={{ position: 'relative', opacity: p, transform: `translateY(${(1 - p) * 20}px)`, background: isBad ? 'rgba(239,67,67,0.14)' : isGood ? 'rgba(33,196,93,0.18)' : C.card, color: isBad ? ERR : C.ink, border: `5px solid ${isBad ? ERR : isGood ? C.green : 'transparent'}`, borderRadius: 22, padding: '4px 20px', display: 'flex', alignItems: 'center', gap: 10, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}>
            <span style={{ opacity: 0.6, fontSize: size * 0.62, fontWeight: 800 }}>{'ABCDE'[i]}</span>
            <Tex tex={v} size={size} />
          </div>
        );
      })}
    </div>
  );
};

const QCard: React.FC<{ x: number; y: number; w: number; size: number; start?: number; children: React.ReactNode }> = ({ x, y, w, size, start = 0, children }) => (
  <Card x={x} y={y} w={w} start={start} style={{ fontSize: size, fontWeight: 600, lineHeight: 1.3, padding: '20px 32px' }}>{children}</Card>
);

const ROWS = ['all same', 'two twin pairs', 'one twin pair', 'all different'];
const VALS = [6, 90, 72, 168];
/** Right-hand pattern table: label + rolls. `rolls[i]` = frame when row i's number appears; `hi` highlights a row. */
const Tally: React.FC<{ start: number; rolls?: (number | undefined)[]; hi?: number; total?: number }> = ({ start, rolls = [], hi, total }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 14);
  return (
    <div style={{ position: 'absolute', left: 1440, top: 200, width: 440, boxSizing: 'border-box', opacity: o, background: C.card, borderRadius: 24, padding: '14px 20px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 34, fontWeight: 800, color: C.muted, marginBottom: 6 }}><span>Pattern</span><span>Rolls</span></div>
      {ROWS.map((r, i) => (
        <div key={r} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', height: 70, borderTop: `3px solid ${C.line}`, fontSize: 38, fontWeight: 800, background: hi === i ? 'rgba(12,194,129,0.14)' : undefined, borderRadius: 10, padding: '0 6px' }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}><span style={{ width: 16, height: 16, borderRadius: '50%', background: [GRN, VIO, AMB, '#3c83f6'][i] }} />{r}</span>
          <span style={{ fontSize: 50, color: DARKG, opacity: rolls[i] === undefined ? 0 : ease(f, rolls[i]!, 10) }}>{VALS[i]}</span>
        </div>
      ))}
      {total !== undefined && (
        <div style={{ display: 'flex', justifyContent: 'space-between', height: 74, borderTop: `5px solid ${C.ink}`, alignItems: 'center', fontSize: 38, fontWeight: 900, opacity: ease(f, total, 10) }}>
          <span>total</span><span style={{ fontSize: 56, color: DARKG }}>336</span>
        </div>
      )}
    </div>
  );
};
const Pin: React.FC<{ start?: number }> = ({ start = 0 }) => (
  <Card x={1440} y={110} w={440} start={start} color={VIO} style={{ fontSize: 44, fontWeight: 900, textAlign: 'center', padding: '4px 10px' }}>
    out of <Tex tex="1296" size={50} />
  </Card>
);

const Tick: React.FC<{ x: number; y: number; ok: boolean; start: number; size?: number }> = ({ x, y, ok, start, size = 64 }) => <MarkIcon ok={ok} size={size} x={x} y={y} start={start} />;

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s2 = at(scene, 1, 0.05);
  const vals = f >= s2 ? [2, 2, 5, 5] : [6, 2, 5, 3];
  const sums = (i: number): [number, number] => [at(scene, 1, 0.4 + 0.1 * i), at(scene, 1, 0.4 + 0.1 * i)];
  const cxs = [360, 960, 1560];
  const sc = (i: number) => 1 + 0.03 * Math.sin((f - i * 8) / 10);
  const stamp = ease(f, at(scene, 0, 0.78), 8);
  return (
    <Bg>
      <Stage>
        {vals.map((v, i) => <Die key={i} x={660 + i * 200} y={250} s={170} v={v} color={DC[i]} sc={sc(i)} />)}
        {[0, 1, 2].map((p) => (
          <Pairing key={p} cx={cxs[p]} y={520} s={96} vals={vals} p={p} sums={f >= s2 ? sums(p) : undefined} neutral={p === 0} start={4 + p * 4} />
        ))}
      </Stage>
      <Tag x={100} y={330} start={at(scene, 0, 0.45)} end={s2} color={VIO} size={60}>× 3</Tag>
      <div style={{ position: 'absolute', left: 235, top: 340, opacity: stamp * (1 - ease(f, s2, 10)), transform: `rotate(-9deg) scale(${1.6 - 0.6 * stamp})`, border: `9px solid ${ERR}`, color: ERR, borderRadius: 18, padding: '0 22px', fontSize: 80, fontWeight: 900, letterSpacing: 4, background: 'rgba(255,255,255,0.8)' }}>WRONG</div>
      <Say x={960} y={765} center start={at(scene, 1, 0.65)} size={56} color={DARKG}>two pairings work at once</Say>
    </Bg>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => (
  <Bg>
    <QCard x={120} y={150} w={1680} size={52} start={at(scene, 0, 0)}>
      <Mark on={at(scene, 1, 0.5)}>Four fair six-sided dice</Mark> are rolled. What is the probability that the four numbers can be{' '}
      <Mark on={at(scene, 2, 0.45)}>split into two pairs with the same sum</Mark>?
    </QCard>
    <ChRow x={170} y={480} start={(i) => (i < 2 ? at(scene, 3, 0.1 + 0.4 * i) : at(scene, 4, 0.08 + 0.25 * (i - 2)))} />
    <Stage>
      {[0, 1, 2, 3].map((i) => <Die key={i} x={400 + i * 170} y={730} s={110} v={[6, 2, 5, 3][i]} color={DC[i]} start={at(scene, 1, 0.3 + 0.1 * i)} />)}
    </Stage>
  </Bg>
);

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const flip = at(scene, 1, 0);
  const same = f >= flip;
  const vals = same ? [1, 1, 1, 6] : [6, 2, 5, 3];
  const p = seqv(f, [[0, 0], [at(scene, 1, 0.3), 1], [at(scene, 1, 0.45), 2]]);
  const sums0: [number, number] = [at(scene, 0, 0.5), at(scene, 0, 0.62)];
  const sums1: [number, number] = [at(scene, 1, 0.12), at(scene, 1, 0.12)];
  return (
    <Bg>
      <Stage>
        <Pairing cx={960} y={300} s={170} vals={vals} p={same ? p : 0} sums={same ? sums1 : sums0} />
      </Stage>
      <Tick x={1400} y={255} ok start={at(scene, 0, 0.8)} size={90} />
      <Vis a={at(scene, 1, 0.55)}>
        <Tick x={1400} y={255} ok={false} start={at(scene, 1, 0.55)} size={90} />
        <Tag x={960} y={760} center start={at(scene, 1, 0.55)} color={ERR} size={50}>every split puts the 6 with a 1</Tag>
      </Vis>
    </Bg>
  );
};

// ---------- try ----------
const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <QCard x={120} y={150} w={1020} size={44}>
      Four fair six-sided dice are rolled. What is the probability that the four numbers can be split into two pairs with the same sum?
    </QCard>
    <ChRow x={125} y={620} start={() => 4} size={44} />
    <Countdown scene={scene} seconds={5} x={1500} y={600} tick={TICK} />
  </Bg>
);
const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <QCard x={120} y={150} w={1020} size={46}>
      Roll four fair four-sided dice, numbered <Tex tex="1" size={46} /> to <Tex tex="4" size={46} />. What is the probability that the four numbers can be split into two pairs with the same sum?
    </QCard>
    <Stage>
      {DC.map((c, i) => <D4 key={i} x={260 + i * 260} y={690} s={150} color={c} />)}
    </Stage>
    <Countdown scene={scene} seconds={5} x={1500} y={600} tick={TICK} />
  </Bg>
);

// ---------- solution 1 ----------
const SolTotal: SceneComponent = ({ scene }) => (
  <Bg>
    <Stage>
      {DC.map((c, i) => <Die key={i} x={300 + i * 330} y={300} s={170} v={6} color={c} start={at(scene, 0, 0.1 + 0.06 * i)} />)}
    </Stage>
    {DC.map((_, i) => <Say key={i} x={300 + i * 330} y={410} center start={at(scene, 0, 0.2 + 0.06 * i)} size={44} color={C.muted}>6 faces</Say>)}
    <Eq x={720} y={560} center start={at(scene, 0, 0.55)} tex="6 \times 6 \times 6 \times 6 = 1296" size={86} />
    <Tag x={150} y={720} start={at(scene, 1, 0.1)} color={VIO}>sort the rolls by pattern</Tag>
    <Pin start={at(scene, 0, 0.8)} />
    <Tally start={at(scene, 1, 0.2)} />
  </Bg>
);

const SolPairs: SceneComponent = ({ scene }) => {
  const a = (i: number, t: number) => at(scene, i, t);
  const f = useCurrentFrame();
  const l3 = a(3, 0);
  const l1 = a(1, 0);
  const vals = f >= l1 ? [2, 2, 5, 5] : [4, 4, 4, 4];
  const step = Math.min(5, Math.max(0, Math.floor(((f - a(3, 0.15)) / (a(3, 0.75) - a(3, 0.15))) * 6)));
  const SEL = [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]];
  const sel = SEL[step];
  const on = f >= a(3, 0.15);
  const xs3 = [0, 1, 2, 3].map((i) => 420 + (i - 1.5) * 140);
  return (
    <Bg>
      <Vis a={0} b={a(3, 0)}>
        <Stage>
          <Pairing cx={420} y={250} s={110} vals={vals} p={f >= l1 ? 1 : 0} sums={f >= l1 ? [a(1, 0.5), a(1, 0.5)] : [a(0, 0.35), a(0, 0.35)]} />
          {[0, 1, 2, 3, 4, 5].map((n) => (
            <g key={n} opacity={(1 - ease(f, l1, 8)) * ease(f, a(0, 0.5 + 0.06 * n), 8)}>
              {[0, 1, 2, 3].map((i) => <Die key={i} x={780 + (n % 3) * 220 + i * 46} y={200 + Math.floor(n / 3) * 100} s={44} v={n + 1} color={DC[i]} />)}
            </g>
          ))}
        </Stage>
        <Say x={780} y={360} start={a(0, 0.85)} end={l1} size={52} color={DARKG}>6 rolls</Say>
        <Eq x={120} y={560} start={a(2, 0.2)} tex="6 \times 5 \div 2 = 15" size={80} />
        <Say x={760} y={575} start={a(2, 0.7)} size={56} color={DARKG}>15 ways</Say>
      </Vis>
      <Vis a={l3} b={a(4, 0)}>
        <Stage>
          {xs3.map((x, i) => (
            <g key={i}>
              {on && sel.includes(i) && <rect x={x - 76} y={174} width={152} height={152} rx={28} fill="none" stroke={DARKG} strokeWidth={8} />}
              <Die x={x} y={250} s={110} v={on && sel.includes(i) ? 2 : 5} color={DC[i]} />
            </g>
          ))}
        </Stage>
        <Say x={120} y={390} start={a(3, 0.1)} size={50} color={DARKG}>which 2 dice show the smaller number?</Say>
        <Say x={760} y={225} start={a(3, 0.15)} size={64} color={C.ink}>choice {on ? step + 1 : 0} of 6</Say>
        <Eq x={120} y={470} start={a(3, 0.8)} tex="15 \times 6 = 90" size={86} />
      </Vis>
      <Vis a={a(4, 0)}>
        <Stage>
          <Pairing cx={420} y={250} s={110} vals={[3, 3, 3, 1]} p={seqv(f, [[0, 0], [a(4, 0.45), 1], [a(4, 0.6), 2]])} sums={[a(4, 0.35), a(4, 0.35)]} />
        </Stage>
        <Tick x={780} y={230} ok={false} start={a(4, 0.7)} size={90} />
        <Tag x={900} y={238} start={a(4, 0.7)} color={ERR} size={52}>never works</Tag>
        <Say x={120} y={560} start={a(4, 0.5)} size={52} color={C.muted}>three of a kind: 0 rolls</Say>
      </Vis>
      <Pin />
      <Tally start={0} rolls={[a(0, 0.9), a(3, 0.95)]} hi={f < a(1, 0) ? 0 : 1} />
    </Bg>
  );
};

const NL0 = 200;
const NLDX = 150;
const nx = (n: number) => NL0 + (n - 1) * NLDX;
const SolHalf: SceneComponent = ({ scene }) => {
  const a = (i: number, t: number) => at(scene, i, t);
  const f = useCurrentFrame();
  const SETS: [number, number, number][] = [[1, 3, a(3, 0.2)], [1, 5, a(3, 0.55)], [2, 4, a(3, 0.8)], [2, 6, a(4, 0.2)], [3, 5, a(4, 0.45)], [4, 6, a(4, 0.7)]];
  const cur = SETS.filter((s) => f >= s[2]).length;
  const lines = [
    { t: 'twin 2:  (1, 3)', s: SETS[0][2] },
    { t: 'twin 3:  (1, 5)  (2, 4)', s: SETS[1][2] },
    { t: 'twin 4:  (2, 6)  (3, 5)', s: SETS[3][2] },
    { t: 'twin 5:  (4, 6)', s: SETS[5][2] },
  ];
  const showLine = f >= a(2, 0.1) && f < a(5, 0);
  const NL = () => (
    <>
      <line x1={nx(1) - 50} y1={700} x2={nx(6) + 50} y2={700} stroke={C.muted} strokeWidth={6} strokeLinecap="round" />
      {[1, 2, 3, 4, 5, 6].map((n) => (
        <g key={n}>
          <line x1={nx(n)} y1={684} x2={nx(n)} y2={716} stroke={C.muted} strokeWidth={6} />
          <text x={nx(n)} y={756} fill={C.ink} fontSize={48} fontWeight={800} textAnchor="middle" dominantBaseline="central" fontFamily="inherit">{n}</text>
        </g>
      ))}
    </>
  );
  const ex = cur === 0 ? [1, 5, 3] : [SETS[cur - 1][0], SETS[cur - 1][1], (SETS[cur - 1][0] + SETS[cur - 1][1]) / 2];
  const ex0 = f < SETS[0][2];
  return (
    <Bg>
      <Vis a={0} b={a(5, 0)}>
        <Stage>
          <Pairing cx={420} y={240} s={110} vals={[3, 3, 1, 5]} p={0} sums={[a(1, 0.55), a(2, 0.2)]} o={f >= a(1, 0.5) ? 1 : 0} />
          <Pairing cx={420} y={240} s={110} vals={[3, 3, 1, 5]} p={1} sums={[a(1, 0.1), a(1, 0.1)]} o={f < a(1, 0.5) ? 1 : 0} />
        </Stage>
        <Tag x={120} y={105} start={a(0, 0.2)} color={AMB} size={44}>one twin pair + 2 different</Tag>
        <Say x={120} y={400} start={a(1, 0.15)} end={a(1, 0.5)} size={46} color={ERR}>twins split: 4 vs 8</Say>
        <Say x={120} y={400} start={a(1, 0.6)} size={46} color={DARKG}>twins together: 3 + 3 = 6</Say>
        {/* number line */}
        <Vis a={a(2, 0.4)}>
          <Stage>
            <NL />
            {(ex0 ? [ex] : [ex]).map((e, k) => (
              <g key={k}>
                <circle cx={nx(e[0])} cy={620} r={38} fill={VIO} />
                <circle cx={nx(e[1])} cy={620} r={38} fill={VIO} />
                <circle cx={nx(e[2])} cy={620} r={38} fill="none" stroke={DARKG} strokeWidth={9} />
                <text x={nx(e[0])} y={622} fill="#fff" fontSize={44} fontWeight={900} textAnchor="middle" dominantBaseline="central" fontFamily="inherit">{e[0]}</text>
                <text x={nx(e[1])} y={622} fill="#fff" fontSize={44} fontWeight={900} textAnchor="middle" dominantBaseline="central" fontFamily="inherit">{e[1]}</text>
                <text x={nx(e[2])} y={622} fill={DARKG} fontSize={44} fontWeight={900} textAnchor="middle" dominantBaseline="central" fontFamily="inherit">{e[2]}</text>
              </g>
            ))}
            {ex0 && (
              <g opacity={ease(f, a(2, 0.7), 12)}>
                <path d={`M ${nx(3) - 30} 575 Q ${nx(2)} 520 ${nx(1) + 30} 575`} fill="none" stroke={DARKG} strokeWidth={6} />
                <path d={`M ${nx(3) + 30} 575 Q ${nx(4)} 520 ${nx(5) - 30} 575`} fill="none" stroke={DARKG} strokeWidth={6} />
                <text x={nx(2)} y={510} fill={DARKG} fontSize={44} fontWeight={800} textAnchor="middle" fontFamily="inherit">2 steps</text>
                <text x={nx(4)} y={510} fill={DARKG} fontSize={44} fontWeight={800} textAnchor="middle" fontFamily="inherit">2 steps</text>
              </g>
            )}
          </Stage>
        </Vis>
        {showLine && lines.map((l, i) => (
          <Say key={i} x={820} y={170 + i * 70} start={l.s} size={50} color={C.ink}>{l.t}</Say>
        ))}
        <Say x={820} y={470} start={a(4, 0.85)} size={64} color={DARKG}>6 sets</Say>
      </Vis>
      <Vis a={a(5, 0)}>
        <Stage>
          {[0, 1, 2, 3].map((i) => {
            const x = 300 + i * 190;
            const p1 = seqv(f, [[a(5, 0.05), 0], [a(5, 0.1), 1], [a(5, 0.15), 2], [a(5, 0.2), 3]]);
            const ph2 = f >= a(5, 0.3);
            const q = seqv(f, [[a(5, 0.3), 0], [a(5, 0.36), 1], [a(5, 0.42), 2]]);
            const v = !ph2 ? (f >= a(5, 0.05) && p1 === i ? 1 : 0) : i === 3 ? 1 : q === i ? 5 : 3;
            return <Die key={i} x={x} y={280} s={140} v={v} color={DC[i]} />;
          })}
        </Stage>
        <Say x={120} y={400} start={a(5, 0.05)} end={a(5, 0.3)} size={56} color={VIO}>4 places for the 1</Say>
        <Say x={120} y={400} start={a(5, 0.32)} size={56} color={VIO}>3 places for the 5</Say>
        <Eq x={120} y={500} start={a(5, 0.5)} tex="4 \times 3 = 12" size={86} />
        <Eq x={120} y={650} start={a(5, 0.75)} tex="6 \times 12 = 72" size={86} />
      </Vis>
      <Pin />
      <Tally start={0} rolls={[0, 0, a(5, 0.95)]} hi={2} />
    </Bg>
  );
};

const SolDistinct: SceneComponent = ({ scene }) => {
  const a = (i: number, t: number) => at(scene, i, t);
  const f = useCurrentFrame();
  const p = seqv(f, [[0, 0], [a(0, 0.5), 1], [a(1, 0.02), 2]]);
  const sums: [number, number] = [p === 0 ? a(0, 0.15) : p === 1 ? a(0, 0.55) : a(1, 0.1), p === 0 ? a(0, 0.15) : p === 1 ? a(0, 0.55) : a(1, 0.1)];
  // columns
  const COLS: { s: number; pairs: string[]; sets: string[]; t: [number, number] }[] = [
    { s: 5, pairs: ['(1, 4)', '(2, 3)'], sets: ['1 set'], t: [a(1, 0.55), a(1, 0.8)] },
    { s: 6, pairs: ['(1, 5)', '(2, 4)'], sets: ['1 set'], t: [a(2, 0.1), a(2, 0.2)] },
    { s: 7, pairs: ['(1, 6)', '(2, 5)', '(3, 4)'], sets: ['3 sets'], t: [a(2, 0.35), a(2, 0.75)] },
    { s: 8, pairs: ['(2, 6)', '(3, 5)'], sets: ['1 set'], t: [a(3, 0.15), a(3, 0.3)] },
    { s: 9, pairs: ['(3, 6)', '(4, 5)'], sets: ['1 set'], t: [a(3, 0.5), a(3, 0.6)] },
  ];
  return (
    <Bg>
      <Vis a={0} b={a(4, 0)}>
        <Stage>
          <Pairing cx={420} y={240} s={110} vals={[1, 2, 3, 4]} p={p} sums={sums} />
        </Stage>
        <Say x={720} y={215} start={a(0, 0.2)} end={a(0, 0.5)} size={52} color={ERR}>3 &gt; 1 and 4 &gt; 2</Say>
        <Say x={720} y={215} start={a(0, 0.6)} end={a(1, 0.02)} size={52} color={ERR}>2 &gt; 1 and 4 &gt; 3</Say>
        <Say x={720} y={215} start={a(1, 0.15)} size={52} color={DARKG}>smallest + biggest: 5 = 5</Say>
      </Vis>
      {COLS.map((c, i) => {
        const x = 90 + i * 262;
        return (
          <div key={c.s} style={{ position: 'absolute', left: x, top: 500, width: 240, boxSizing: 'border-box', opacity: ease(f, c.t[0] - 4, 10), background: C.card, borderRadius: 20, padding: '8px 10px', textAlign: 'center', boxShadow: '0 4px 14px rgba(30,40,80,0.07)', border: c.s === 7 ? `5px solid ${VIO}` : undefined }}>
            <div style={{ fontSize: 46, fontWeight: 900, color: VIO }}>Sum {c.s}</div>
            {c.pairs.map((pr) => <div key={pr} style={{ fontSize: 46, fontWeight: 800 }}>{pr}</div>)}
            <div style={{ fontSize: 46, fontWeight: 900, color: DARKG, opacity: ease(f, c.t[1], 10) }}>{c.sets[0]}</div>
          </div>
        );
      })}
      <Say x={1440} y={640} start={a(3, 0.8)} end={a(4, 0)} size={38} color={C.muted}>sums 3, 4, 10 and 11</Say>
      <Say x={1440} y={690} start={a(3, 0.8)} end={a(4, 0)} size={38} color={C.muted}>have just one pair</Say>
      <Eq x={120} y={150} start={a(4, 0.1)} tex="1 + 1 + 3 + 1 + 1 = 7 \text{ sets}" size={70} />
      <Eq x={120} y={260} start={a(4, 0.5)} tex="4 \times 3 \times 2 \times 1 = 24 \text{ orders}" size={70} />
      <Eq x={120} y={370} start={a(5, 0.1)} tex="7 \times 24 = 168" size={90} />
      <Pin />
      <Tally start={0} rolls={[0, 0, 0, a(5, 0.95)]} hi={3} />
    </Bg>
  );
};

const SolAnswer: SceneComponent = ({ scene }) => {
  const a = (i: number, t: number) => at(scene, i, t);
  const end2 = at(scene, 2, 1) - 16;
  return (
    <Bg>
      <Eq x={90} y={150} start={a(0, 0.35)} tex="6 + 90 + 72 + 168 = 336" size={86} />
      <Eq x={90} y={300} start={a(1, 0.15)} tex="\dfrac{336}{1296} = \dfrac{336 \div 48}{1296 \div 48}" size={72} />
      <Card x={90} y={505} w={290} start={a(2, 0.05)} color={C.green} style={{ background: '#e3f7ea', textAlign: 'center', padding: '14px 10px 6px' }}>
        <Tex tex="\dfrac{7}{27}" size={70} />
      </Card>
      <ChRow x={100} y={715} start={() => 0} size={52} good={end2} />
      <Pin />
      <Tally start={0} rolls={[0, 0, 0, 0]} total={a(0, 0.3)} />
      <Chime at={end2} />
    </Bg>
  );
};

// ---------- solution 2 ----------
const BARS = [1, 2, 3, 4, 5, 6, 5, 4, 3, 2, 1];
const BX = (i: number, n: number, w = 120, x0 = 170) => x0 + i * w + (n === 11 ? 0 : 0);
const Bars: React.FC<{ n: number; sums: number[]; counts: number[]; base: number; unit: number; start: number; sq?: number; hi?: number; w?: number; x0?: number }> = ({ n, sums, counts, base, unit, start, sq, hi, w = 120, x0 = 170 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 14);
  const sqOn = sq !== undefined && f >= sq;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o }}>
      <Stage>
        {counts.map((c, i) => (
          <rect key={i} x={BX(i, n, w, x0) - 40} y={base - c * unit * (1 - 0.0)} width={80} height={c * unit} rx={14} fill={hi === i ? DARKG : VIO} fillOpacity={hi === undefined || hi === i ? 0.9 : 0.35} />
        ))}
      </Stage>
      {counts.map((c, i) => (
        <div key={i} style={{ position: 'absolute', left: BX(i, n, w, x0) - 60, width: 120, textAlign: 'center', top: base - c * unit - 62, fontSize: 52, fontWeight: 900, color: sqOn ? DARKG : C.ink }}>{sqOn ? c * c : c}</div>
      ))}
      {sums.map((s, i) => (
        <div key={i} style={{ position: 'absolute', left: BX(i, n, w, x0) - 60, width: 120, textAlign: 'center', top: base + 8, fontSize: 46, fontWeight: 800, color: C.muted }}>{s}</div>
      ))}
    </div>
  );
};

const Sol2One: SceneComponent = ({ scene }) => {
  const a = (i: number, t: number) => at(scene, i, t);
  const f = useCurrentFrame();
  const k = seqv(f, [[0, 0], [a(0, 0.45), 1], [a(0, 0.7), 2]]);
  return (
    <Bg>
      <Vis a={0} b={a(2, 0)}>
        <Stage>
          <Pairing cx={960} y={230} s={110} vals={[6, 2, 5, 3]} p={k} bare={false} />
        </Stage>
      </Vis>
      <Eq x={960} y={380} center start={a(1, 0.3)} end={a(3, 0)} tex={`${R} + ${B} = ${G} + ${GO}`} size={84} />
      <Say x={960} y={150} center start={a(2, 0.05)} size={46} color={C.muted}>ways to roll each sum with two dice</Say>
      <Bars n={11} sums={[2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]} counts={BARS} base={760} unit={34} start={a(2, 0.15)} sq={a(4, 0.1)} hi={f >= a(3, 0.1) && f < a(4, 0) ? 5 : undefined} />
      <Eq x={960} y={380} center start={a(3, 0.3)} end={a(4, 0)} tex="6 \times 6 = 36" size={84} />
      <Eq x={960} y={370} center start={a(4, 0.4)} tex="1+4+9+16+25+36+25+16+9+4+1 = 146" size={62} />
    </Bg>
  );
};

const Sol2Overlap: SceneComponent = ({ scene }) => {
  const a = (i: number, t: number) => at(scene, i, t);
  const f = useCurrentFrame();
  const cxs = [360, 960, 1560];
  const V = [2, 2, 5, 5];
  return (
    <Bg>
      <Eq x={960} y={160} center start={a(0, 0.2)} end={a(2, 0)} tex="3 \times 146 = 438" size={90} />
      <Tag x={1380} y={175} start={a(0, 0.7)} end={a(1, 0.2)} color={ERR} size={52}>But wait!</Tag>
      <Vis a={a(1, 0)} b={a(2, 0)}>
        <Stage>
          {[0, 1, 2].map((p) => <Pairing key={p} cx={cxs[p]} y={450} s={96} vals={V} p={p} sums={[a(1, 0.25), a(1, 0.25)]} neutral={p === 0} />)}
        </Stage>
        <Tag x={1260} y={760} center start={a(1, 0.6)} color={ERR} size={52}>counted twice!</Tag>
      </Vis>
      <Vis a={a(2, 0)} b={a(6, 0)}>
        <Eq x={400} y={150} start={a(3, 0.1)} tex={`${R} + ${B} = ${G} + ${GO}`} size={74} />
        <Eq x={400} y={260} start={a(3, 0.5)} tex={`${R} + ${G} = ${B} + ${GO}`} size={74} />
        <Eq x={400} y={400} start={a(4, 0.2)} tex={`${B} - ${G} = ${G} - ${B}`} size={74} />
        <Eq x={400} y={520} start={a(5, 0.2)} tex={`${B} = ${G}`} size={80} />
        <Eq x={400} y={640} start={a(5, 0.6)} tex={`${R} = ${GO}`} size={80} />
      </Vis>
      <Vis a={a(6, 0)} b={a(7, 0)}>
        <Eq x={400} y={150} start={a(6, 0.05)} tex={`${R} = ${GO}, \\quad ${B} = ${G}`} size={74} />
        <Eq x={400} y={300} start={a(6, 0.25)} tex="6 \times 6 = 36" size={86} />
        <Eq x={400} y={440} start={a(6, 0.6)} tex="3 \times 36 = 108" size={86} />
        <Card x={1100} y={420} w={300} start={a(6, 0.8)} color={ERR} style={{ textAlign: 'center', fontSize: 80, fontWeight: 900, color: ERR, padding: '6px 10px' }}>− 108</Card>
      </Vis>
      <Vis a={a(7, 0)} b={a(8, 0)}>
        <Stage>
          {[0, 1, 2, 3].map((i) => <Die key={i} x={560 + i * 140} y={260} s={110} v={4} color={DC[i]} />)}
        </Stage>
        <Eq x={960} y={410} center start={a(7, 0.3)} tex="+3 - 3 = 0" size={90} />
        <Card x={1260} y={190} w={380} start={a(7, 0.7)} color={C.green} style={{ background: '#e3f7ea', textAlign: 'center', fontSize: 70, fontWeight: 900, color: DARKG, padding: '6px 10px' }}>+ 6</Card>
        <Say x={960} y={580} center start={a(7, 0.55)} size={48} color={C.muted}>6 all-same rolls: +1 back each</Say>
      </Vis>
      <Vis a={a(8, 0)} b={a(9, 0)}>
        <Eq x={960} y={200} center start={a(8, 0.05)} tex="438 - 108 + 6 = 336" size={104} />
        <Eq x={960} y={400} center start={a(8, 0.5)} tex="\dfrac{336}{1296} = \dfrac{7}{27}" size={100} color={DARKG} />
      </Vis>
      <Vis a={a(9, 0)}>
        <Eq x={960} y={150} center start={0} tex="438 - 108 + 6 = 336" size={70} o={0.5} />
        <Card x={260} y={330} w={1400} start={a(9, 0.15)} color={VIO} style={{ fontSize: 58, fontWeight: 800, textAlign: 'center', lineHeight: 1.4, padding: '26px 30px' }}>
          Each way is easy to count,<br />but the ways overlap.
        </Card>
        <Say x={960} y={640} center start={a(9, 0.6)} size={56} color={DARKG}>count each way, then fix the overlaps</Say>
      </Vis>
    </Bg>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const a = (i: number, t: number) => at(scene, i, t);
  const cards: { k: number; ord: number; tex: string; note: string }[] = [
    { k: 0, ord: 0, tex: '\\dfrac{73}{648} = \\dfrac{146}{1296}', note: 'just one pairing: 146 rolls' },
    { k: 4, ord: 1, tex: '\\dfrac{73}{216} = \\dfrac{438}{1296}', note: '3 × 146, with no fix' },
    { k: 1, ord: 2, tex: '\\dfrac{55}{216} = \\dfrac{330}{1296}', note: '438 − 108, forgot the + 6' },
    { k: 3, ord: 3, tex: '\\dfrac{1}{3} = \\dfrac{432}{1296}', note: "what you'd get if you only took off the 6 all-same rolls: 438 − 6" },
  ];
  const f = useCurrentFrame();
  return (
    <Bg>
      {cards.map((c) => {
        const x = 70 + (c.ord % 2) * 900;
        const y = 130 + Math.floor(c.ord / 2) * 290;
        const s = a(c.ord, 0.1);
        const o = ease(f, s, 12);
        return (
          <div key={c.k} style={{ position: 'absolute', left: x, top: y, width: 860, height: 270, boxSizing: 'border-box', opacity: o, transform: `translateY(${(1 - o) * 20}px)`, background: 'rgba(239,67,67,0.10)', border: `6px solid ${ERR}`, borderRadius: 28, padding: '12px 24px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 18, color: ERR, fontSize: 52, fontWeight: 900 }}>
              <span>{'ABCDE'[c.k]}</span><Tex tex={c.tex} size={54} color={C.ink} />
            </div>
            <div style={{ fontSize: 40, fontWeight: 800, color: ERR, marginTop: 6, lineHeight: 1.2 }}>{c.note}</div>
          </div>
        );
      })}
      <Eq x={960} y={725} center start={a(0, 0.05)} tex="438 - 108 + 6 = 336" size={60} o={0.35} />
    </Bg>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <Bg>
    <QCard x={120} y={150} w={1680} size={52} start={0}>
      Roll <Mark on={at(scene, 0, 0.3)}>four fair four-sided dice</Mark>, numbered <Tex tex="1" size={52} /> to <Tex tex="4" size={52} />. What is the probability the numbers can be <Mark on={at(scene, 1, 0.4)}>split into two pairs with the same sum</Mark>?
    </QCard>
    <Stage>
      {DC.map((c, i) => <D4 key={i} x={400 + i * 370} y={620} s={190} color={c} start={at(scene, 0, 0.4 + 0.1 * i)} />)}
    </Stage>
  </Bg>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const a = (i: number, t: number) => at(scene, i, t);
  const end4 = at(scene, 4, 1) - 16;
  return (
    <Bg>
      <Eq x={960} y={140} center start={a(0, 0.3)} tex="4 \times 4 \times 4 \times 4 = 256" size={80} />
      <Vis a={0} b={a(3, 0)}>
        <Bars n={7} sums={[2, 3, 4, 5, 6, 7, 8]} counts={[1, 2, 3, 4, 3, 2, 1]} base={600} unit={38} start={a(1, 0.1)} sq={a(1, 0.55)} x0={190} w={130} />
        <Eq x={540} y={700} center start={a(1, 0.6)} tex="1+4+9+16+9+4+1 = 44" size={50} />
        <Card x={1130} y={330} w={680} start={a(2, 0.1)} color={VIO} style={{ fontSize: 46, fontWeight: 800, padding: '10px 20px' }}>
          matching pairs<br /><Tex tex="4 \times 4 = 16" size={72} />
        </Card>
        <Card x={1130} y={560} w={680} start={a(2, 0.55)} color={AMB} style={{ fontSize: 46, fontWeight: 800, padding: '10px 20px' }}>
          all four the same<br /><Tex tex="4" size={72} />
        </Card>
      </Vis>
      <Eq x={960} y={300} center start={a(3, 0.2)} tex="3 \times 44 - 3 \times 16 + 4 = 88" size={92} />
      <Eq x={960} y={470} center start={a(4, 0.35)} tex="\dfrac{88}{256} = \dfrac{11}{32}" size={110} color={DARKG} />
      <Chime at={end4} />
    </Bg>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const a = (i: number, t: number) => at(scene, i, t);
  const parts: { x: number; tex: string; label: string; color: string }[] = [
    { x: 400, tex: '438', label: 'all three ways', color: C.ink },
    { x: 790, tex: '- 108', label: 'counted twice', color: ERR },
    { x: 1180, tex: '+ 6', label: 'taken away too often', color: DARKG },
    { x: 1530, tex: '= 336', label: 'good rolls', color: C.ink },
  ];
  return (
    <Bg>
      <Card x={200} y={170} w={1520} start={a(0, 0.1)} color={GRN} style={{ fontSize: 60, fontWeight: 800, textAlign: 'center', lineHeight: 1.35, padding: '24px 30px' }}>
        When ways to win overlap:<br /><span style={{ color: DARKG }}>count each way, then fix the overlaps</span>
      </Card>
      {parts.map((p, i) => (
        <div key={i}>
          <Eq x={p.x} y={470} center start={a(1, 0.1 + 0.2 * i)} tex={p.tex} size={100} color={p.color} />
          <Say x={p.x} y={610} center start={a(1, 0.15 + 0.2 * i)} size={40} color={p.color}>{p.label}</Say>
        </div>
      ))}
      <SignOff start={a(2, 0.1)} text="Happy solving!" />
    </Bg>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-total': SolTotal,
  'sol1-pairs': SolPairs,
  'sol1-halfway': SolHalf,
  'sol1-distinct': SolDistinct,
  'sol1-answer': SolAnswer,
  'sol2-one': Sol2One,
  'sol2-overlap': Sol2Overlap,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null);

// ---------- thumbnail: four dice and the three pairings ----------
export const Thumb: React.FC = () => {
  const xs = [100, 260, 420, 580];
  const brackets: [number, number, number, string][] = [[0, 1, 46, '#7b61ff'], [2, 3, 46, '#7b61ff'], [0, 2, 110, '#3c83f6'], [1, 3, 110, '#3c83f6'], [0, 3, 174, '#f5a524'], [1, 2, 174, '#f5a524']];
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Just', <span key="a" style={{ color: ERR }}>Triple</span>, 'It?']}>
      <svg viewBox="0 0 680 600" style={{ width: '100%', height: '100%' }}>
        {[2, 2, 5, 5].map((v, i) => <Die key={i} x={xs[i]} y={110} s={132} v={v} color={DC[i]} />)}
        {brackets.map(([a, b, d, c], i) => <Arc key={i} xa={xs[a] + (b - a === 3 ? -6 : 0)} xb={xs[b] + (b - a === 3 ? 6 : 0)} yb={176} d={d} color={c} fs={40} />)}
        <rect x={150} y={420} width={250} height={130} rx={40} fill="#fff" stroke={VIO} strokeWidth={10} />
        <text x={275} y={487} fill={VIO} fontSize={92} fontWeight={900} textAnchor="middle" dominantBaseline="central" fontFamily="inherit">× 3</text>
        <text x={500} y={492} fill={ERR} fontSize={170} fontWeight={900} textAnchor="middle" dominantBaseline="central" fontFamily="inherit">?</text>
      </svg>
    </ThumbFrame>
  );
};
