import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { ease, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Mark } from '../../lib/ui';
import { Grid6, KStrip, PackBox, PenCup, PencilHeap, PenIcon, PencilIcon } from './figs';
import { Badge, Card, ChoiceRow, ChoiceChip, Chime, ERR, Eq, EqSeq, GRN, MarkIcon, OK, Say, SLUG, Strike, TICK, Tag, VIO } from './parts';

export { SLUG };

const NB: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ whiteSpace: 'nowrap' }}>{children}</span>;
const CH = ['3', '4', '5', '6', '16'];
const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;
const fo = (f: number, a: number) => 1 - ease(f, a, 10); // fade out from frame a
const Fade: React.FC<{ a?: number; b?: number; children: React.ReactNode }> = ({ a, b, children }) => {
  const f = useCurrentFrame();
  const o = (a === undefined ? 1 : ease(f, a, 10)) * (b === undefined ? 1 : fo(f, b));
  return o < 0.01 ? null : <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};
const FadeG: React.FC<{ a?: number; b?: number; children: React.ReactNode }> = ({ a, b, children }) => {
  const f = useCurrentFrame();
  const o = (a === undefined ? 1 : ease(f, a, 10)) * (b === undefined ? 1 : fo(f, b));
  return o < 0.01 ? null : <g opacity={o}>{children}</g>;
};

// ---------- the question card ----------
const QCard: React.FC<{ y?: number; size?: number; m1?: number; m2?: number; m3?: number; m4?: number }> = ({ y = 150, size = 44, m1, m2, m3, m4 }) => {
  const M: React.FC<{ on?: number; children: React.ReactNode }> = ({ on, children }) => (on === undefined ? <>{children}</> : <Mark on={on}>{children}</Mark>);
  return (
    <Card x={330} y={y} w={1480} start={-20} style={{ fontSize: size, fontWeight: 600, lineHeight: 1.3, padding: '18px 32px' }}>
      Mr. Cho has <M on={m1}>60 pencils and <i>n</i> pens</M>, where <i>n</i> is a whole number <M on={m2}>from 1 to 100</M>. The <M on={m3}>greatest number of identical packs</M> he can make, using all of them, is <NB>6.</NB> <M on={m4}>How many values of <i>n</i> are possible?</M>
    </Card>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (x: number) => at(scene, 0, x);
  const sp = ease(f, t(0.55), 12) * (1 - ease(f, t(0.85), 14));
  return (
    <Bg>
      <Stage>
        <g opacity={ease(f, 2, 14)}><PencilHeap cx={430} cy={560} /></g>
        <g opacity={ease(f, t(0.12), 14)}><PenCup cx={860} cy={500} /></g>
        {range(4).map((i) => (
          <PackBox key={i} x={1100 + i * 180} y={470} w={150} h={190} o={ease(f, t(0.3 + 0.07 * i), 10)} color={sp > 0.1 ? OK : VIO} />
        ))}
        {sp > 0.02 && (
          <g opacity={sp}>
            <path d="M 1100 700 H 1820" stroke={OK} strokeWidth={8} strokeLinecap="round" strokeDasharray="2 22" />
            {[1160, 1340, 1520, 1700].map((x) => <circle key={x} cx={x} cy={430} r={14 + 8 * sp} fill={OK} opacity={0.5} />)}
          </g>
        )}
      </Stage>
    </Bg>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  return (
    <Bg>
      <Stage>
        <PencilHeap cx={330} cy={610} s={0.78} />
        <PenCup cx={720} cy={585} s={0.8} />
        {range(6).map((i) => (
          <PackBox key={i} x={1010 + i * 130} y={560} w={112} h={140} o={ease(f, t(3, 0.35 + 0.08 * i), 10)} />
        ))}
      </Stage>
      <QCard m1={t(1, 0.3)} m2={t(2, 0.5)} m3={t(3, 0.1)} m4={t(4, 0.05)} />
      <ChoiceRow x={560} y={365} items={CH} size={56} start={() => -20} pulse={(i) => t(4, 0.5 + 0.08 * i + (i === 4 ? 0.04 : 0))} />
      <Tag x={330} y={735} center start={t(1, 0.45)} color={VIO} size={44}>60 pencils</Tag>
      <Tag x={720} y={705} center start={t(1, 0.8)} color={C.blue} size={44}>n pens</Tag>
      <Tag x={720} y={765} center start={t(2, 0.6)} color={VIO} size={44}>n: 1 to 100</Tag>
      <Tag x={1400} y={725} center start={t(3, 0.7)} color={C.amber} size={44}>6 packs</Tag>
    </Bg>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  return (
    <Bg>
      <Stage>
        <g opacity={ease(f, t(0, 0.1), 12)}>
          <PackBox x={250} y={525} w={380} h={240} />
          <PencilIcon x={340} y={675} w={26} len={130} />
          <PenIcon x={480} y={675} w={26} len={130} />
        </g>
        <FadeG a={t(0, 0.3)}>
          <circle cx={340} cy={590} r={26} fill={VIO} />
          <text x={340} y={602} textAnchor="middle" fontSize={34} fontWeight={900} fill="#fff">?</text>
          <circle cx={480} cy={590} r={26} fill={VIO} />
          <text x={480} y={602} textAnchor="middle" fontSize={34} fontWeight={900} fill="#fff">?</text>
        </FadeG>
      </Stage>
      <QCard m1={t(3, 0.85)} />
      <ChoiceRow x={560} y={365} items={CH} size={56} start={() => -20} />
      <Say x={720} y={540} start={t(0, 0.3)} size={46}>same pencils, same pens in every pack</Say>
      <Say x={720} y={605} start={t(1, 0.1)} size={46}>nothing left over</Say>
      <Say x={720} y={690} start={t(2, 0.4)} size={50}>6 packs = the MOST packs</Say>
      <Say x={720} y={755} start={t(3, 0.4)} size={50}>6 = greatest common factor of 60 and n</Say>
    </Bg>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <QCard y={135} size={38} />
    <ChoiceRow x={560} y={335} items={CH} size={44} start={() => -20} />
    <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.7)', transformOrigin: '960px 590px' }}>
      <Countdown scene={scene} seconds={5} x={960} y={700} tick={TICK} />
    </div>
  </Bg>
);

// ---------- sol1-list ----------
const SolList: SceneComponent = ({ scene }) => {
  const t = (i: number, x = 0) => at(scene, i, x);
  const a0 = t(1, 0.4);
  const a1 = t(1, 0.98);
  return (
    <Bg>
      <Grid6 x={140} y={170} cell={145} appear={(n) => (n === 6 ? t(1, 0.3) : a0 + ((a1 - a0) * (n / 6 - 2)) / 14)} />
      <Say x={900} y={200} start={t(0, 0.3)} size={50}>packs split 60 AND n</Say>
      <Say x={900} y={330} start={t(1, 0.05)} size={50}>6 packs works,</Say>
      <Say x={900} y={400} start={t(1, 0.18)} size={50}>so n is a multiple of 6</Say>
      <Tag x={365} y={770} center start={t(2, 0.12)} color={VIO} size={46}>16 numbers</Tag>
      <div style={{ position: 'absolute', left: 900, top: 520, display: 'flex', alignItems: 'center', gap: 22 }}>
        <Eq x={0} y={0} start={t(2, 0.22)} tex="6 \times 16 = 96" size={64} />
      </div>
      <MarkIcon ok x={1480} y={535} start={t(2, 0.42)} />
      <Eq x={900} y={640} start={t(2, 0.56)} tex="6 \times 17 = 102 > 100" size={64} color={ERR} />
      <MarkIcon ok={false} x={1620} y={655} start={t(2, 0.72)} />
    </Bg>
  );
};

// ---------- sol1-cross ----------
const BIG = [10, 12, 15, 20, 30, 60];
const SolCross: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const crossT: Record<number, number> = { 12: t(3, 0.06), 24: t(3, 0.17), 36: t(3, 0.27), 48: t(3, 0.35), 60: t(3, 0.42), 72: t(3, 0.5), 84: t(3, 0.58), 96: t(3, 0.66), 30: t(5, 0.4), 90: t(5, 0.58) };
  const cross: Record<number, [number]> = {};
  Object.entries(crossT).forEach(([k, v]) => (cross[+k] = [v]));
  const green: Record<number, number> = {};
  [6, 18, 42, 54, 66, 78].forEach((n, i) => (green[n] = t(9, 0.22 + 0.11 * i)));
  const pulse12 = ease(f, t(2, 0.1), 6) * (1 - ease(f, t(2, 0.1) + 10, 14));
  const dTime = t(8, 0.45);
  const dg = ease(f, dTime, 10);
  return (
    <Bg>
      <Grid6 x={140} y={170} cell={145} cross={cross} green={green} flash={{ 60: [t(5, 0.12), t(5, 0.3)] }} />
      <Say x={900} y={185} start={t(0, 0.35)} size={46}>More than 6 packs? They must split 60.</Say>
      {BIG.map((n, i) => {
        const on = ease(f, t(1, 0.02 + 0.1 * i), 8);
        const five = ease(f, t(4, 0.4), 10) * (n % 5 === 0 ? 1 : 0);
        const isTwelve = n === 12;
        return (
          <div key={n} style={{ position: 'absolute', left: 900 + i * 142, top: 270, width: 120, height: 84, borderRadius: 20, boxSizing: 'border-box', background: C.card, opacity: on * (n === 12 && f > t(4, 0) ? 0.45 : 1), transform: `scale(${(0.8 + 0.2 * on) * (isTwelve ? 1 + 0.15 * pulse12 : 1)})`, border: `${five > 0.05 || (isTwelve && pulse12 > 0.1) ? 6 : 3}px solid ${five > 0.05 ? C.amber : isTwelve && pulse12 > 0.1 ? ERR : C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 54, fontWeight: 900 }}>{n}</div>
        );
      })}
      <Tag x={900} y={375} start={t(1, 0.78)} color={VIO} size={44}>beats 6 packs</Tag>
      <Tag x={1250} y={375} start={t(3, 0.8)} color={ERR} size={44}>8 numbers</Tag>
      <Tag x={900} y={440} start={t(4, 0.42)} color={C.amber} size={44}>multiples of 5</Tag>
      <Say x={1260} y={448} start={t(4, 0.7)} end={t(5, 0.05)} size={44}>end in 0 or 5</Say>
      <Tag x={1250} y={437} start={t(5, 0.62)} color={VIO} size={44}>10 packs</Tag>
      <EqSeq x={900} y={520} size={84} segs={[{ tex: '16', a: t(6, 0.05) }, { tex: '\\,-\\,8', a: t(6, 0.38) }, { tex: '\\,-\\,2', a: t(6, 0.68) }, { tex: '\\,=\\,6', a: t(8, 0.05), color: OK }]} />
      <Tag x={900} y={628} start={t(8, 0.08)} color={OK} size={46}>6 values</Tag>
      <div style={{ position: 'absolute', left: 900, top: 715, display: 'flex', gap: 18 }}>
        {CH.map((c, i) => {
          const isD = i === 3;
          return (
            <div key={i} style={{ background: isD && dg > 0.05 ? OK : C.card, color: isD && dg > 0.05 ? '#fff' : C.ink, borderRadius: 18, padding: '10px 22px', fontSize: 50, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', transform: `scale(${isD ? 1 + 0.12 * dg : 1})`, whiteSpace: 'nowrap' }}>
              <span style={{ opacity: 0.6, fontSize: 36, marginRight: 10 }}>{'ABCDE'[i]}</span>
              {c}{isD && dg > 0.5 ? ' ✓' : ''}
            </div>
          );
        })}
      </div>
      <Chime at={t(8, 0.96)} />
    </Bg>
  );
};

// ---------- sol2 ----------
const BX = (i: number) => 330 + i * 215;
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const boxesGone = t(6, 0.0);
  const p2 = ease(f, t(2, 0.5), 16) * (1 - ease(f, t(3, 0.0), 12));
  const p5 = ease(f, t(3, 0.5), 16);
  const parts = p5 > 0.01 ? 5 : p2 > 0.01 ? 2 : 1;
  const prog = parts === 5 ? p5 : p2;
  const gap = parts === 5 ? 20 : 36;
  const kOn = ease(f, t(1, 0.4), 10) > 0.4 ? 1 : 0;
  const state = (k: number) => {
    const odd = k % 2 === 1;
    const s: { lit?: number; dim?: number; cross?: number; green?: number } = {};
    if (odd) s.lit = t(6, 0.34 + 0.07 * ((k - 1) / 2));
    else s.dim = t(6, 0.72);
    if (k === 5 || k === 15) s.cross = t(7, 0.12);
    if ([1, 3, 7, 9, 11, 13].includes(k)) s.green = t(7, 0.4 + 0.04 * [1, 3, 7, 9, 11, 13].indexOf(k));
    return s;
  };
  const BY = 210;
  return (
    <Bg>
      <FadeG b={boxesGone}>
        <Stage>
          {range(6).map((i) => {
            const on = ease(f, t(0, 0.18 + 0.05 * i), 8);
            const x = BX(i);
            const pc = ease(f, t(0, 0.5), 14) > 0.3 ? 10 : 0;
            return (
              <g key={i} opacity={on} transform={`translate(0 ${(1 - on) * 20})`}>
                {i === 0 && parts > 1 ? (
                  <>
                    <defs>
                      {range(parts).map((j) => (
                        <clipPath key={j} id={`sp${j}`}>
                          <rect x={j === 0 ? x - 40 : x + (j * 190) / parts} y={BY - 20} width={j === 0 ? 40 + 190 / parts : j === parts - 1 ? 190 / parts + 40 : 190 / parts} height={290} />
                        </clipPath>
                      ))}
                    </defs>
                    {range(parts).map((j) => (
                      <g key={j} clipPath={`url(#sp${j})`} transform={`translate(${(j - (parts - 1) / 2) * gap * prog} 0)`}>
                        <PackBox x={x} y={BY} w={190} h={250} pencils={pc} pens={kOn} />
                      </g>
                    ))}
                    {range(parts - 1).map((j) => (
                      <path key={j} d={`M ${x + ((j + 1) * 190) / parts} ${BY - 10} V ${BY + 260}`} stroke={ERR} strokeWidth={7} strokeDasharray="12 10" opacity={prog} />
                    ))}
                  </>
                ) : (
                  <PackBox x={x} y={BY} w={190} h={250} pencils={pc} pens={kOn} />
                )}
              </g>
            );
          })}
        </Stage>
        {range(6).map((i) => (
          <Say key={i} x={BX(i) + 95} y={468} center start={t(1, 0.45)} end={t(2, 0.0)} size={40} color={C.blue}>k pens</Say>
        ))}
      </FadeG>
      <Tag x={330} y={135} start={t(0, 0.2)} end={boxesGone} color={C.amber} size={40}>6 packs</Tag>
      <Eq x={330} y={535} start={t(0, 0.72)} end={t(2, 0.0)} tex="60 \div 6 = 10\ \text{pencils per pack}" size={60} />
      <Eq x={330} y={620} start={t(1, 0.52)} end={t(2, 0.0)} tex="n = 6 \times k" size={60} />
      <Eq x={900} y={620} start={t(1, 0.8)} end={t(2, 0.0)} tex="k \le 16" size={60} />
      <Eq x={330} y={535} start={t(2, 0.6)} end={t(3, 0.0)} tex="6 \times 2 = 12\ \text{packs}" size={60} />
      <Tag x={330} y={620} start={t(2, 0.4)} end={t(3, 0.0)} color={VIO} size={44}>both have a factor of 2</Tag>
      <Eq x={330} y={535} start={t(3, 0.72)} end={t(4, 0.0)} tex="6 \times 5 = 30\ \text{packs}" size={60} />
      <Tag x={330} y={620} start={t(3, 0.4)} end={t(4, 0.0)} color={VIO} size={44}>both have a factor of 5</Tag>
      <Eq x={330} y={535} start={t(4, 0.05)} end={t(6, 0.0)} tex="10 = 2 \times 5" size={64} />
      <Say x={330} y={630} start={t(4, 0.45)} end={t(6, 0.0)} size={52}>so k is odd, and not a multiple of 5</Say>
      <Say x={330} y={725} start={t(5, 0.1)} end={t(6, 0.0)} size={48} color={VIO}>6 packs is the most</Say>
      <Fade a={t(5, 0.35)} b={t(6, 0.0)}><MarkIcon ok x={840} y={725} /></Fade>
      <Say x={960} y={200} center start={t(6, 0.05)} end={t(8, 0.0)} size={44} color={C.muted}>k from 1 to 16</Say>
      <KStrip x={160} y={270} appear={t(6, 0.0)} state={state} />
      <Say x={330} y={560} start={t(7, 0.55)} end={t(8, 0.0)} size={54}>6 values of k → 6 values of n</Say>
      <Fade a={t(7, 0.8)} b={t(8, 0.0)}><MarkIcon ok x={1330} y={572} /></Fade>
      <Tag x={960} y={500} center start={t(8, 0.35)} color={VIO} size={46}>When to use it: big limit, long list of multiples</Tag>
    </Bg>
  );
};

// ---------- traps ----------
const MiniPacks: React.FC<{ x: number; y: number; cols: number; n: number; w: number; h: number; pencils: number; start: number; end?: number }> = ({ x, y, cols, n, w, h, pencils, start, end }) => {
  const f = useCurrentFrame();
  const o = end === undefined ? 1 : fo(f, end);
  return (
    <Stage>
      {range(n).map((i) => (
        <PackBox key={i} x={x + (i % cols) * (w + 12)} y={y + Math.floor(i / cols) * (h + 12)} w={w} h={h} pencils={pencils} pens={1} o={ease(f, start + i * (n > 20 ? 1 : 3), 8) * o} ribbon={false} />
      ))}
    </Stage>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  // active card: 0 E, 1-2 B, 3 A, 4-5 C
  const act = (a: number, b: number) => (f >= t(a, 0) - 2 && f < t(b, 0) - 2 ? 1 : 0.3);
  const chipO = (i: number) => {
    const [a, b] = [[0, 1], [1, 3], [3, 4], [4, 6]][i];
    return act(a, b);
  };
  const chips = [['E', '16', t(0, 0.0)], ['B', '4', t(1, 0.02)], ['A', '3', t(3, 0.02)], ['C', '5', t(4, 0.02)]] as const;
  const cross: Record<number, [number, number?]> = { 18: [t(1, 0.6), t(2, 0.45)], 54: [t(1, 0.75), t(2, 0.45)] };
  const flash: Record<number, [number, number?]> = { 12: [t(0, 0.62), t(1, 0.0)], 30: [t(5, 0.12), t(6, 0.0)] };
  // later: 18 and 54 flash "wrongly dropped"
  flash[18] = [t(5, 0.55), t(6, 0.0)];
  flash[54] = [t(5, 0.62), t(6, 0.0)];
  return (
    <Bg>
      <Grid6 x={140} y={170} cell={118} font={48} cross={cross} flash={flash} />
      {chips.map(([l, v, s], i) => (
        <div key={l} style={{ opacity: chipO(i) }}>
          <ChoiceChip x={700 + i * 245} y={165} letter={l} value={v} start={s} size={60} />
        </div>
      ))}
      <Strike x={760} y={207} w={96} start={t(0, 0.78)} />
      <Fade b={t(1, 0)}>
        <MiniPacks x={720} y={300} cols={6} n={12} w={100} h={96} pencils={5} start={t(0, 0.66)} />
        <Tag x={1470} y={300} start={t(0, 0.72)} color={ERR} size={52}>12 packs!</Tag>
        <Say x={720} y={560} start={t(0, 0.1)} size={44}>keep every multiple of 6</Say>
      </Fade>
      <Fade a={t(1, 0.1)} b={t(3, 0)}>
        <Say x={700} y={290} start={t(1, 0.1)} size={52}>k shares no factor with 60</Say>
        <Say x={700} y={440} start={t(2, 0.04)} size={52}>18 pens</Say>
        {[9, 18].map((n, i) => (
          <Tag key={n} x={1010 + i * 150} y={448} start={t(2, 0.3 + 0.12 * i)} color={VIO} size={48}>{n}</Tag>
        ))}
        <Eq x={700} y={550} start={t(2, 0.5)} tex="60 \div 9" size={60} color={ERR} />
        <Say x={1010} y={556} start={t(2, 0.55)} size={44} color={ERR}>✗ doesn't split evenly</Say>
        <Eq x={700} y={640} start={t(2, 0.6)} tex="60 \div 18" size={60} color={ERR} />
        <Say x={1010} y={646} start={t(2, 0.65)} size={44} color={ERR}>✗ doesn't split evenly</Say>
        <Tag x={700} y={735} start={t(2, 0.82)} color={VIO} size={44}>6 packs is the most</Tag>
      </Fade>
      <Fade a={t(3, 0.1)} b={t(4, 0)}>
        <Say x={700} y={270} start={t(3, 0.1)} size={44} color={C.muted}>the list of 4:</Say>
        {[6, 42, 66, 78].map((n, i) => (
          <Tag key={n} x={700 + i * 170} y={340} start={t(3, 0.12 + 0.04 * i)} color={VIO} size={56}>{n}</Tag>
        ))}
        <Strike x={690} y={372} w={150} start={t(3, 0.4)} />
        <Eq x={700} y={450} start={t(3, 0.5)} tex="42,\ 66,\ 78 \to 3\ \text{values}" size={64} />
        <Tag x={700} y={570} start={t(3, 0.72)} color={OK} size={46}>6 pens: 1 in each pack</Tag>
      </Fade>
      <Fade a={t(4, 0.1)} b={t(5, 0)}>
        <Say x={700} y={290} start={t(4, 0.35)} size={50} color={ERR}>k vs 6 packs</Say>
        <MarkIcon ok={false} x={1160} y={300} start={t(4, 0.45)} />
        <Say x={700} y={390} start={t(4, 0.7)} size={50} color={OK}>k vs 10 pencils in each pack</Say>
        <MarkIcon ok x={1390} y={400} start={t(4, 0.82)} />
      </Fade>
      <Fade a={t(5, 0.1)} b={t(6, 0)}>
        <MiniPacks x={720} y={525} cols={10} n={30} w={62} h={58} pencils={2} start={t(5, 0.2)} />
        <Tag x={720} y={440} start={t(5, 0.3)} color={ERR} size={46}>30 packs!</Tag>
        <Tag x={1040} y={440} start={t(5, 0.62)} color={ERR} size={46}>wrongly dropped: 18, 54</Tag>
      </Fade>
      <Tag x={185} y={660} start={t(5, 0.14)} end={t(6, 0)} color={ERR} size={44}>kept?!</Tag>
      <Card x={700} y={290} w={1100} start={t(7, 0.05)} color={OK} style={{ fontSize: 56, fontWeight: 800, lineHeight: 1.35 }}>
        Compare the pens per pack with the pencils <b style={{ color: OK }}>INSIDE</b> each pack, not with the number of packs.
      </Card>
    </Bg>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ y?: number; size?: number; m1?: number; m2?: number; m3?: number; m4?: number }> = ({ y = 250, size = 56, m1, m2, m3, m4 }) => {
  const M: React.FC<{ on?: number; children: React.ReactNode }> = ({ on, children }) => (on === undefined ? <>{children}</> : <Mark on={on}>{children}</Mark>);
  return (
    <Card x={330} y={y} w={1480} start={-20} style={{ fontSize: size, fontWeight: 600, lineHeight: 1.3, padding: '24px 36px' }}>
      Now Mr. Cho has <M on={m1}>90 pencils</M> and <i>n</i> pens, <i>n</i> from <M on={m2}>1 to 100</M>. The greatest number of identical packs is <M on={m3}>6</M>. <M on={m4}>How many values of <i>n</i>?</M>
    </Card>
  );
};
const Variant: SceneComponent = ({ scene }) => {
  const t = (i: number, x = 0) => at(scene, i, x);
  return (
    <Bg>
      <VCard m1={t(0, 0.55)} m2={t(0, 0.85)} m3={t(1, 0.25)} m4={t(1, 0.6)} />
    </Bg>
  );
};
const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <VCard y={150} size={44} />
    <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.78)', transformOrigin: '960px 560px' }}>
      <Countdown scene={scene} seconds={5} x={960} y={720} tick={TICK} />
    </div>
  </Bg>
);

// ---------- variant-answer ----------
const VAns: SceneComponent = ({ scene }) => {
  const t = (i: number, x = 0) => at(scene, i, x);
  const X = (k: number) => {
    const s: { lit?: number; dim?: number; cross?: number; green?: number } = {};
    const order3 = [3, 6, 9, 12, 15];
    if (order3.includes(k)) s.cross = t(2, 0.42 + 0.1 * order3.indexOf(k));
    if (k === 5 || k === 10) s.cross = t(3, 0.2 + 0.12 * (k / 5 - 1));
    if ([1, 2, 4, 7, 8, 11, 13, 14, 16].includes(k)) s.green = t(5, 0.12 + 0.05 * [1, 2, 4, 7, 8, 11, 13, 14, 16].indexOf(k));
    return s;
  };
  return (
    <Bg>
      <Eq x={160} y={170} start={t(0, 0.05)} tex="90 \div 6 = 15\ \text{pencils per pack}" size={60} />
      <Eq x={160} y={255} start={t(0, 0.58)} tex="n = 6 \times k" size={60} />
      <Eq x={900} y={255} start={t(0, 0.8)} tex="k \le 16" size={60} />
      <Eq x={160} y={345} start={t(1, 0.05)} tex="15 = 3 \times 5" size={60} />
      <Say x={760} y={352} start={t(1, 0.45)} size={48}>k: no multiple of 3 or 5</Say>
      <KStrip x={160} y={440} appear={t(2, 0.0)} state={X} />
      <Tag x={160} y={385} start={t(2, 0.08)} end={t(2, 0.4)} color={OK} size={42}>even is fine!</Tag>
      <Tag x={160} y={560} start={t(2, 0.9)} end={t(3, 0.1)} color={ERR} size={44}>5 numbers</Tag>
      <Tag x={900} y={565} start={t(3, 0.45)} end={t(5, 0.0)} color={C.amber} size={44}>15 is already out</Tag>
      <EqSeq x={160} y={640} size={84} segs={[{ tex: '16', a: t(3, 0.55) }, { tex: '\\,-\\,5', a: t(3, 0.72) }, { tex: '\\,-\\,2', a: t(3, 0.9) }, { tex: '\\,=\\,9', a: t(5, 0.05), color: OK }]} />
      <Badge x={1450} y={700} w={760} size={92} start={t(5, 0.1)} text="9 values of n" />
      <Chime at={t(5, 0.96)} />
    </Bg>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const t = (i: number, x = 0) => at(scene, i, x);
  return (
    <Bg>
      <Card x={560} y={190} w={800} start={t(0, 0.35)} color={GRN} style={{ textAlign: 'center', padding: '24px' }}>
        <Tex tex="n = 6 \times k" size={110} color={GRN} />
      </Card>
      <Tag x={560} y={432} start={t(0, 0.5)} color={VIO} size={48}>6 = number of packs</Tag>
      <Tag x={560} y={505} start={t(0, 0.78)} color={C.blue} size={48}>k = pens in each pack</Tag>
      <Say x={330} y={625} start={t(1, 0.05)} end={t(3, 0.0)} size={48}>6 stays the most packs exactly when</Say>
      <Say x={330} y={685} start={t(1, 0.3)} end={t(3, 0.0)} size={48}>k shares no factor bigger than 1</Say>
      <Say x={330} y={745} start={t(1, 0.5)} end={t(3, 0.0)} size={48}>with the pencils per pack</Say>
      <Tag x={1250} y={690} start={t(2, 0.05)} end={t(3, 0.0)} color={OK} size={46}>count those k</Tag>
      <SignOff start={t(3, 0.1)} text="Count the packs first!" />
    </Bg>
  );
};

// ---------- wiring ----------
const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-list': SolList,
  'sol1-cross': SolCross,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VAns,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style" /> : null);
export type { Scene };

// ---------- thumbnail: identical gift packs, a purple "?" on each pen ----------
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a" style={{ whiteSpace: 'nowrap' }}>60 Pencils.</span>, <span key="b" style={{ color: VIO, whiteSpace: 'nowrap' }}>Which Pen</span>, <span key="c" style={{ color: VIO }}>Counts?</span>]}>
    <svg viewBox="0 0 700 640" style={{ width: '100%', height: '100%' }}>
      {range(6).map((i) => {
        const x = 20 + (i % 3) * 225;
        const y = 40 + Math.floor(i / 3) * 300;
        return (
          <g key={i}>
            <PackBox x={x} y={y} w={200} h={260} pencils={3} pens={1} q />
          </g>
        );
      })}
    </svg>
  </ThumbFrame>
);
void [OK, GRN];
