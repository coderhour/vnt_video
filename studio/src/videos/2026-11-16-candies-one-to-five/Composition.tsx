import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { NUNITO } from '../../lib/fonts';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Answer, Check, Choices, Confetti, Mark } from '../../lib/ui';
import { CHIME, CHOICES, Brackets, Candy, Card, Chime, Cross, Glow, KIDX, Kid, LOCK, Limit, PY0, Pile, type PItem, STEP, SBRow, SLOT, SLUG, Say, Steps, TICK, Tag, TexAt, gr, rd, vi } from './parts';

export { SLUG };

const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;
const W = (a: number, b: number, f: number, d = 12) => ease(f, a, d) * (1 - ease(f, b, d)); // fade in at a, out at b
const Q_TEXT = 'Four kids share 12 identical candies. Each kid gets at least 1 and at most 5 candies. In how many ways can the candies be shared?';
const V_TEXT = 'Four kids share 10 identical candies. Each gets at least 1 and at most 4. In how many ways?';

// ---------- intro ----------
const HEAP = range(12).map((i) => ({ x: 858 + (i % 4) * 64 + (Math.floor(i / 4) % 2) * 24, y: 725 + Math.floor(i / 4) * 36 }));

const Bag: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M-62 -50 L62 -50 L86 64 Q0 90 -86 64 Z" fill="#f4c16b" stroke="#d9a244" strokeWidth={5} />
    <path d="M-62 -50 Q-40 -76 -20 -50 Q0 -78 20 -50 Q40 -76 62 -50" fill="#f4c16b" stroke="#d9a244" strokeWidth={5} />
    <path d="M-30 8 L-14 8 L0 -8 L14 8 L30 8 L16 22 L22 42 L0 30 L-22 42 L-16 22 Z" fill="#fff" opacity={0.7} />
  </g>
);

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t165 = at(scene, 0, 0.05);
  const tX = at(scene, 0, 0.36);
  const tKid = at(scene, 0, 0.55);
  const lim = ease(f, tKid + 30, 10);
  return (
    <Bg>
      <Stage>
        {KIDX.map((x, i) => (
          <g key={i}>
            <Kid x={x} y={240} n={i + 1} />
            <Limit x={x} o={lim} w={95} />
          </g>
        ))}
        <Pile x={KIDX[0]} items={range(9).map((i): PItem => ({ t: tKid + i * 4, k: i >= 5 ? 'red' : 'x' }))} />
        {[1, 2, 3].map((i) => (
          <Pile key={i} x={KIDX[i]} items={[{ t: tKid + 40 + i * 4, k: 'x' }]} />
        ))}
      </Stage>
      <Say x={1760} y={430} start={t165} size={104} color={C.ink}>
        165
      </Say>
      <Cross x={1760} y={500} start={tX} size={130} />
      <Tag x={1180} y={640} start={at(scene, 0, 0.8)} color={C.red} size={54}>
        9 candies for one kid!
      </Tag>
    </Bg>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const kx = [600, 840, 1080, 1320];
  const kid = ease(f, 0, 14);
  return (
    <Bg>
      <Card x={200} y={130} w={1520} start={0} style={{ fontSize: 46, fontWeight: 600, lineHeight: 1.3, padding: '22px 34px' }}>
        Four kids share <Mark on={at(scene, 1, 0.5)}>12 identical candies</Mark>. Each kid gets <Mark on={at(scene, 2, 0.1)}>at least 1</Mark> and <Mark on={at(scene, 2, 0.2)}>at most 5</Mark> candies.{' '}
        <Mark on={at(scene, 2, 0.6)}>In how many ways can the candies be shared?</Mark>
      </Card>
      <Stage>
        {kx.map((x, i) => (
          <Kid key={i} x={x} y={450} n={i + 1} s={0.8} o={kid} />
        ))}
        {range(12).map((i) => (
          <Candy key={i} x={805 + (i % 6) * 70} y={610 + Math.floor(i / 6) * 40} s={0.6} o={kid} />
        ))}
      </Stage>
      <Choices x={470} y={745} start={(i) => at(scene, 2, 0.72 + i * 0.07)} items={CHOICES} />
    </Bg>
  );
};

// ---------- asked ----------
const GoalBoxes: React.FC<{ start: number }> = ({ start }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, top: 400, display: 'flex', justifyContent: 'center', alignItems: 'flex-start', gap: 26, ...fadeUp(f, start) }}>
      {range(4).map((i) => (
        <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 26 }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{ width: 130, height: 130, background: C.card, border: `5px solid ${C.violet}`, borderRadius: 24 }} />
            <div style={{ fontSize: 44, fontWeight: 800, color: C.muted, marginTop: 14 }}>1 to 5</div>
          </div>
          <div style={{ fontSize: 90, fontWeight: 900, lineHeight: '130px' }}>{i < 3 ? '+' : '='}</div>
        </div>
      ))}
      <div style={{ fontSize: 110, fontWeight: 900, color: C.green, lineHeight: '130px' }}>12</div>
    </div>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const o1 = 1 - ease(f, at(scene, 1, 0), 10);
  const o2 = ease(f, at(scene, 1, 0.1), 10) * (1 - ease(f, at(scene, 2, 0), 10));
  const swap = (a: number, b: number, t: number) => {
    const p = ease(f, t, 20);
    const lift = Math.sin(p * Math.PI) * 70;
    return { ax: 465 + a * 90 + (b - a) * 90 * p, bx: 465 + b * 90 + (a - b) * 90 * p, la: -lift, lb: lift };
  };
  const s1 = swap(2, 7, at(scene, 0, 0.3));
  const s2 = swap(4, 10, at(scene, 0, 0.5));
  const pos = range(12).map((i) => {
    let x = 465 + i * 90;
    let y = 520;
    if (i === 2) { x = s1.ax; y += s1.la; }
    if (i === 7) { x = s1.bx; y += s1.lb; }
    if (i === 4) { x = s2.ax; y += s2.la; }
    if (i === 10) { x = s2.bx; y += s2.lb; }
    return { x, y };
  });
  return (
    <Bg>
      <Card x={200} y={130} w={1520} start={0} style={{ fontSize: 40, fontWeight: 600, lineHeight: 1.3, padding: '18px 30px' }}>
        Four kids share 12 <Mark on={at(scene, 0, 0.1)}>identical</Mark> candies. Each kid gets <Mark on={at(scene, 2, 0.45)}>at least 1</Mark> and <Mark on={at(scene, 2, 0.6)}>at most 5</Mark> candies. In how many ways can the candies be shared?
      </Card>
      <Stage>
        <g opacity={o1}>
          {pos.map((p, i) => (
            <Candy key={i} x={p.x} y={p.y} s={0.8} />
          ))}
        </g>
        <g opacity={o2}>
          <Kid x={365} y={450} n={1} s={0.8} />
          <Kid x={495} y={450} n={2} s={0.8} />
          <Kid x={625} y={450} n={3} s={0.8} q />
          <Kid x={755} y={450} n={4} s={0.8} q />
          <Kid x={1165} y={450} n={1} s={0.8} />
          <Kid x={1295} y={450} n={2} s={0.8} />
          <Kid x={1425} y={450} n={3} s={0.8} q />
          <Kid x={1555} y={450} n={4} s={0.8} q />
        </g>
      </Stage>
      <Say x={960} y={640} start={at(scene, 0, 0.72)} color={C.green} size={60} o={o1}>
        = same
      </Say>
      <div style={{ opacity: o2 }}>
        <Say x={365} y={585} start={at(scene, 1, 0.3)} size={64}>5</Say>
        <Say x={495} y={585} start={at(scene, 1, 0.38)} size={64}>1</Say>
        <Say x={1165} y={585} start={at(scene, 1, 0.55)} size={64}>1</Say>
        <Say x={1295} y={585} start={at(scene, 1, 0.63)} size={64}>5</Say>
        <Say x={960} y={440} start={at(scene, 1, 0.5)} color={C.red} size={150}>≠</Say>
      </div>
      <GoalBoxes start={at(scene, 2, 0.1)} />
    </Bg>
  );
};

// ---------- pause cards ----------
const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={130} y={150} w={1100} start={0} style={{ fontSize: 46, fontWeight: 600, lineHeight: 1.32, padding: '22px 34px' }}>
      {Q_TEXT}
    </Card>
    <Choices x={130} y={560} start={() => 0} items={CHOICES} />
    <Countdown scene={scene} seconds={5} x={1530} y={600} tick={TICK} />
  </Bg>
);

const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={130} y={190} w={1100} start={0} color={C.violet} style={{ fontSize: 52, fontWeight: 600, lineHeight: 1.32, padding: '22px 34px' }}>
      {V_TEXT}
    </Card>
    <Countdown scene={scene} seconds={5} x={1530} y={600} tick={TICK} />
  </Bg>
);

// ---------- Solution 1: the list ----------
const COLX = [90, 730, 1370];
const CHY = [450, 530, 610, 690];
const COLC = [C.primary, C.violet, C.blue];
const CH = [
  { k: '5511', col: 0, row: 0, b: 6 },
  { k: '5421', col: 0, row: 1, b: 24 },
  { k: '5331', col: 0, row: 2, b: 12 },
  { k: '5322', col: 0, row: 3, b: 12 },
  { k: '4431', col: 1, row: 0, b: 12 },
  { k: '4422', col: 1, row: 1, b: 6 },
  { k: '4332', col: 1, row: 2, b: 12 },
  { k: '3333', col: 2, row: 0, b: 1 },
];

const Chip: React.FC<{ x: number; y: number; text: string; start: number; color: string; o?: number; hl?: boolean; wide?: number }> = ({ x, y, text, start, color, o = 1, hl, wide = 360 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: wide, height: 70, boxSizing: 'border-box', background: C.card, border: `${hl ? 6 : 3}px solid ${hl ? C.violet : color}`, borderRadius: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 50, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: hl ? `0 0 0 6px ${C.violetSoft}` : undefined, ...fadeUp(f, start, 10), opacity: ease(f, start, 10) * o }}>
      {text}
    </div>
  );
};

const Badge: React.FC<{ x: number; y: number; n: number; start: number }> = ({ x, y, n, start }) => {
  const f = useCurrentFrame();
  const p = pop(f, start);
  if (p <= 0.02) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 124, height: 70, borderRadius: 20, background: 'rgba(245,159,10,0.18)', border: `3px solid ${C.amber}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 50, fontWeight: 900, transform: `scale(${Math.min(p, 1.1)})` }}>
      {n}
    </div>
  );
};

const digits = (k: string) => [...k].join(', ');

type ListT = { title: number; h: number[]; eq: number[]; ch: number[]; x2: number; x2x: number; cnt: number };
const SHOWN: ListT = { title: -99, h: [-99, -99, -99], eq: [-99, -99], ch: range(8).map(() => -99), x2: 1e9, x2x: 1e9, cnt: 1e9 };

const ListBase: React.FC<{ T: ListT; badgeT?: Record<string, number>; hl?: string; o?: number; showTitle?: boolean }> = ({ T, badgeT = {}, hl, o = 1, showTitle = true }) => {
  const f = useCurrentFrame();
  const heads = ['starts with 5', 'starts with 4', 'starts with 3'];
  return (
    <div style={{ opacity: o }}>
      {showTitle && (
        <Say x={110} y={150} start={T.title} size={56} align="left">
          Shares, biggest first
        </Say>
      )}
      {heads.map((h, i) => (
        <div key={i} style={{ position: 'absolute', left: COLX[i], top: 300, background: COLC[i], color: '#fff', borderRadius: 999, padding: '8px 30px', fontSize: 46, fontWeight: 900, whiteSpace: 'nowrap', ...fadeUp(f, T.h[i]), opacity: ease(f, T.h[i], 12) }}>
          {h}
        </div>
      ))}
      <div style={{ position: 'absolute', left: COLX[0], top: 372, opacity: ease(f, T.eq[0], 12), transform: `translateY(${(1 - ease(f, T.eq[0], 12)) * 14}px)` }}>
        <Tex tex="12 - 5 = 7" size={54} />
      </div>
      <div style={{ position: 'absolute', left: COLX[1], top: 372, display: 'flex', alignItems: 'center', gap: 22, opacity: ease(f, T.eq[1], 12), transform: `translateY(${(1 - ease(f, T.eq[1], 12)) * 14}px)`, whiteSpace: 'nowrap' }}>
        <Tex tex="12 - 4 = 8" size={54} />
        <span style={{ fontSize: 40, fontWeight: 800, color: C.muted }}>each at most 4</span>
      </div>
      {CH.map((c, i) => (
        <div key={c.k}>
          <Chip x={COLX[c.col]} y={CHY[c.row]} text={digits(c.k)} start={T.ch[i]} color={COLC[c.col]} hl={hl === c.k} />
          {badgeT[c.k] !== undefined && <Badge x={COLX[c.col] + 384} y={CHY[c.row]} n={c.b} start={badgeT[c.k]} />}
        </div>
      ))}
      {T.x2 < 1e8 && (
        <>
          <Chip x={COLX[2]} y={CHY[1]} text="2 + 2 + 2 + 2 = 8" start={T.x2} color={C.muted} o={0.45} wide={430} />
          <Cross x={COLX[2] + 470} y={CHY[1] + 35} start={T.x2x} size={56} />
          <Say x={COLX[2]} y={CHY[2] + 4} start={T.x2x} size={42} color={C.red} align="left">
            too small
          </Say>
        </>
      )}
      {T.cnt < 1e8 && (
        <Tag x={1640} y={165} start={T.cnt} color={C.green} size={56}>
          8 sets
        </Tag>
      )}
    </div>
  );
};

const Sol1List: SceneComponent = ({ scene }) => {
  const T: ListT = {
    title: at(scene, 0, 0.55),
    h: [at(scene, 1, 0.02), at(scene, 2, 0.02), at(scene, 3, 0.02)],
    eq: [at(scene, 1, 0.2), at(scene, 2, 0.12)],
    ch: [at(scene, 1, 0.5), at(scene, 1, 0.64), at(scene, 1, 0.78), at(scene, 1, 0.9), at(scene, 2, 0.55), at(scene, 2, 0.72), at(scene, 2, 0.88), at(scene, 3, 0.18)],
    x2: at(scene, 3, 0.52),
    x2x: at(scene, 3, 0.85),
    cnt: at(scene, 4, 0.12),
  };
  return (
    <Bg>
      <ListBase T={T} />
    </Bg>
  );
};

// ---------- Solution 1: orders ----------
const Sol1Orders: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const bT: Record<string, number> = {
    '5421': at(scene, 0, 0.9),
    '5331': at(scene, 1, 0.9),
    '5322': at(scene, 1, 0.9),
    '4431': at(scene, 1, 0.9),
    '4332': at(scene, 1, 0.9),
    '5511': at(scene, 2, 0.92),
    '4422': at(scene, 2, 0.92),
    '3333': at(scene, 3, 0.5),
  };
  const hl = f < at(scene, 1, 0) ? '5421' : f < at(scene, 2, 0) ? '5331' : f < at(scene, 3, 0) ? '5511' : f < at(scene, 4, 0) ? '3333' : undefined;
  const lo = 1 - ease(f, at(scene, 6, 0), 10);
  const wk = (a: number, b: number) => W(a, b, f, 8);
  const sumOn = (i: number) => ({ start: at(scene, i, 0.1) });
  const fin = ease(f, at(scene, 6, 0.02), 12);
  const cT = at(scene, 6, 0.88);
  return (
    <Bg>
      <div style={{ opacity: lo }}>
        <ListBase T={SHOWN} badgeT={bT} hl={hl} showTitle={false} />
        <Stage>
          {range(4).map((i) => (
            <Kid key={i} x={765 + i * 130} y={190} n={i + 1} s={0.8} o={ease(f, at(scene, 0, 0.15 + i * 0.1), 10)} />
          ))}
        </Stage>
        {/* worked examples, right-hand area under the lone 3-3-3-3 set */}
        <div style={{ opacity: wk(at(scene, 0, 0.3), at(scene, 1, 0.02)) }}>
          <Steps x={1330} y={580} size={48} items={[{ tex: '4', t: at(scene, 0, 0.34) }, { tex: '{}\\times 3', t: at(scene, 0, 0.46) }, { tex: '{}\\times 2', t: at(scene, 0, 0.56) }, { tex: '{}\\times 1', t: at(scene, 0, 0.66) }, { tex: '{}= 24', t: at(scene, 0, 0.82) }]} />
        </div>
        <div style={{ opacity: wk(at(scene, 1, 0.2), at(scene, 2, 0.02)) }}>
          <Steps x={1330} y={580} size={48} items={[{ tex: '4', t: at(scene, 1, 0.34) }, { tex: '{}\\times 3', t: at(scene, 1, 0.62) }, { tex: '{}= 12', t: at(scene, 1, 0.85) }]} />
          <Say x={1370} y={670} start={at(scene, 1, 0.34)} size={42} align="left" color={C.muted}>4 kids for the 5</Say>
          <Say x={1370} y={725} start={at(scene, 1, 0.62)} size={42} align="left" color={C.muted}>3 kids for the 1</Say>
        </div>
        <div style={{ opacity: wk(at(scene, 2, 0.2), at(scene, 3, 0.02)) }}>
          <Steps x={1330} y={580} size={48} items={[{ tex: '4', t: at(scene, 2, 0.34) }, { tex: '{}\\times 3', t: at(scene, 2, 0.46) }, { tex: '{}\\div 2', t: at(scene, 2, 0.7) }, { tex: '{}= 6', t: at(scene, 2, 0.88) }]} />
          <Say x={1370} y={670} start={at(scene, 2, 0.7)} size={42} align="left" color={C.muted}>each pair counted twice</Say>
        </div>
        <TexAt x={COLX[0]} y={778} start={sumOn(5).start} tex="6 + 24 + 12 + 12 = 54" size={48} center={false} />
        <TexAt x={COLX[1]} y={778} start={sumOn(6).start} tex="12 + 6 + 12 = 30" size={48} center={false} />
      </div>
      {fin > 0.01 && (
        <>
          <div style={{ position: 'absolute', left: 0, right: 0, top: 150, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 28, opacity: fin }}>
            <Tex tex="54 + 30 + 1 =" size={110} />
            <span style={{ fontSize: 120, fontWeight: 900, color: C.green, opacity: ease(f, at(scene, 6, 0.55), 10) }}>85</span>
          </div>
          <div style={{ position: 'absolute', left: 0, right: 0, top: 440, display: 'flex', justifyContent: 'center', gap: 24, opacity: fin }}>
            {CHOICES.map((c, i) => {
              const on = i === 2 && f >= cT;
              return (
                <div key={i} style={{ background: on ? C.green : C.card, color: on ? '#fff' : C.ink, borderRadius: 20, padding: '12px 28px', fontSize: 52, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
                  <span style={{ color: on ? '#fff' : C.muted, fontSize: 36, marginRight: 12 }}>{'ABCDE'[i]}</span>
                  {c}
                </div>
              );
            })}
          </div>
          <Confetti x={960} y={700} start={cT} seed={85} />
          <Answer x={960} y={715} value="85" start={cT} chime={CHIME} />
        </>
      )}
    </Bg>
  );
};

// ---------- Solution 2: candies and dividers ----------
const ROW_X0 = 960 - 5.5 * SLOT;
const ROW_Y = 700;

const Sol2Dividers: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const states = [
    { t: 0, s: '********|||' },
    { t: at(scene, 3, 0.08), s: '**|***||***' },
    { t: at(scene, 3, 0.5), s: '***|**||***' },
    { t: at(scene, 3, 0.72), s: '***|**|*|**' },
  ];
  const cur = [...states].reverse().find((s) => f >= s.t)?.s ?? states[0].s;
  const bars = ease(f, at(scene, 1, 0.3), 12) * (1 - ease(f, at(scene, 2, 0.1), 12));
  const used = (1 - ease(f, at(scene, 1, 0.02), 10)) * ease(f, at(scene, 0, 0.62), 12);
  const brk = ease(f, at(scene, 3, 0.04), 10) * (1 - ease(f, at(scene, 4, 0), 10));
  const spots = ease(f, at(scene, 4, 0.1), 10);
  const f2 = ease(f, at(scene, 5, 0.02), 12);
  const eq165 = ease(f, at(scene, 5, 0.78), 10);
  return (
    <Bg>
      <Stage>
        {KIDX.map((x, i) => (
          <g key={i}>
            <Kid x={x} y={240} n={i + 1} />
            <Pile x={x} items={[{ t: at(scene, 0, 0.3 + i * 0.07), k: 'lock' }]} />
            <Limit x={x} o={bars} />
          </g>
        ))}
        {range(11).map((i) => (
          <text key={i} x={ROW_X0 + i * SLOT + SLOT / 2} y={ROW_Y + 90} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={48} fill={C.muted} opacity={spots * (1 - ease(f, at(scene, 5, 0.02), 10))}>
            {i + 1}
          </text>
        ))}
        <SBRow x0={ROW_X0} y={ROW_Y} states={states} starsAt={at(scene, 0, 0.5)} barsAt={at(scene, 2, 0.4)} hl={f2 > 0.01 ? [3, 6, 8] : []} hlAt={at(scene, 5, 0.1)} />
        <Brackets x0={ROW_X0} y={ROW_Y + 62} s={cur} o={brk} />
      </Stage>
      <Say x={960} y={770} start={at(scene, 0, 0.62)} size={52} o={1 - ease(f, at(scene, 1, 0.02), 10)}>
        4 used, 8 extras left
      </Say>
      <TexAt x={960} y={415} start={at(scene, 1, 0.25)} tex="1 + 4 = 5" size={58} o={1 - ease(f, at(scene, 2, 0.05), 10)} />
      <Say x={960} y={485} start={at(scene, 1, 0.5)} size={48} color={C.muted} o={1 - ease(f, at(scene, 2, 0.05), 10)}>
        at most 4 more each
      </Say>
      <Tag x={960} y={500} start={at(scene, 3, 0.7)} size={52} o={1 - ease(f, at(scene, 4, 0), 10)}>
        stars and bars
      </Tag>
      <TexAt x={960} y={490} start={at(scene, 4, 0.12)} tex="8 + 3 = 11 \text{ spots}" size={64} o={1 - ease(f, at(scene, 5, 0.02), 10)} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 455, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 28, opacity: f2 }}>
        <Tex tex="\dfrac{11 \times 10 \times 9}{3 \times 2 \times 1}" size={64} />
        <span style={{ opacity: eq165 }}>
          <Tex tex="= 165" size={80} color={C.green} />
        </span>
      </div>
      <Tag x={1480} y={500} start={at(scene, 5, 0.86)} color={C.amber} size={44}>
        no limit yet
      </Tag>
    </Bg>
  );
};

// ---------- Solution 2: take away the bad ones ----------
const Sol2Remove: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t5 = at(scene, 4, 0.78); // two-kids check done; 'no way taken away twice' shows
  const kidsO = 1 - ease(f, at(scene, 6, 0.0), 10);
  const bars = 1 - ease(f, at(scene, 5, 0), 10);
  // which kid is "over"
  const hot = f < at(scene, 3, 0.15) ? 0 : f < at(scene, 3, 0.35) ? 1 : f < at(scene, 3, 0.55) ? 2 : 3;
  const two = f >= at(scene, 4, 0.1) && f < t5;
  const redAll = f >= at(scene, 1, 0.1);
  const extras = (k: number, tStart: number, gap: number): PItem[] => range(5).map((i) => ({ t: tStart + i * gap, k: redAll || i === 4 ? 'red' : 'x' }));
  const post5 = f >= t5;
  const redKids = post5 ? [] : two ? [0, 1] : f >= at(scene, 3, 0.15) ? [hot] : [];
  const pileItems = (i: number): PItem[] => {
    const lock: PItem = { t: -99, k: 'lock' };
    if (i === 0 && !post5 && f < at(scene, 3, 0.15)) return [lock, ...extras(0, at(scene, 0, 0.2), 14)];
    if (redKids.includes(i)) return [lock, ...range(5).map((): PItem => ({ t: -99, k: 'red' }))];
    return [lock];
  };
  const counter = f < at(scene, 3, 0.15) ? 1 : f < at(scene, 3, 0.35) ? 2 : f < at(scene, 3, 0.55) ? 3 : 4;
  const glow0 = f < at(scene, 0, 0.5) ? 0 : 1;
  const slotsX0 = 780;
  const r1 = W(at(scene, 1, 0.45), at(scene, 2, 0.02), f, 10);
  return (
    <Bg>
      <div style={{ opacity: kidsO }}>
        <Stage>
          {KIDX.map((x, i) => {
            const two1 = two && (i === 0 || i === 1);
            const g = post5 ? 0 : two1 ? 1 : i === 0 && f < at(scene, 3, 0.15) ? glow0 : !two && f >= at(scene, 3, 0.15) && i === hot ? 1 : 0;
            return (
              <g key={i}>
                <Glow x={x} o={g} h={270} />
                <Kid x={x} y={240} n={i + 1} />
                <Limit x={x} o={bars} />
                <Pile x={x} items={pileItems(i)} />
              </g>
            );
          })}
          {/* 3 candies and 3 dividers */}
          <g opacity={r1}>
            <SBRow x0={slotsX0} y={780} states={[{ t: 0, s: '***|||' }]} starsAt={at(scene, 1, 0.55)} barsAt={at(scene, 1, 0.65)} />
          </g>
        </Stage>
        <Say x={1280} y={650} start={at(scene, 0, 0.55)} size={52} align="center" color={C.red} o={W(0, at(scene, 1, 0.0), f, 10)}>
          5 or more extras = 6 or more candies
        </Say>
        <TexAt x={960} y={640} start={at(scene, 1, 0.3)} tex="8 - 5 = 3 \text{ left}" size={56} o={r1} />
        <Say x={1330} y={750} start={at(scene, 1, 0.72)} size={50} align="left" o={r1}>
          3 + 3 = 6 spots
        </Say>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 635, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 28, opacity: W(at(scene, 2, 0.3), at(scene, 3, 0.02), f, 10) }}>
          <Tex tex="\dfrac{6 \times 5 \times 4}{3 \times 2 \times 1} = 20" size={62} />
          <span style={{ fontSize: 50, fontWeight: 900, color: C.red }}>bad ways</span>
        </div>
        <Tag x={960} y={600} start={at(scene, 3, 0.15)} color={C.red} size={56} o={1 - ease(f, at(scene, 4, 0), 10)}>
          × {counter}
        </Tag>
        <TexAt x={960} y={700} start={at(scene, 3, 0.72)} tex="4 \times 20 = 80" size={80} o={1 - ease(f, at(scene, 4, 0), 10)} />
        <div style={{ position: 'absolute', left: 0, right: 0, top: 660, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 28, opacity: W(at(scene, 4, 0.35), t5, f, 10) }}>
          <Tex tex={`5 + 5 = ${rd('10')}`} size={70} />
          <span style={{ fontSize: 50, fontWeight: 800, color: C.red }}>but only 8 extras</span>
        </div>
        <div style={{ opacity: W(0, t5, f, 8) }}><Cross x={1640} y={690} start={at(scene, 4, 0.8)} size={56} /></div>
        <Say x={960} y={680} start={t5 + 4} size={60} color={C.violet} o={W(0, at(scene, 5, 0), f, 10)}>
          no way is taken away twice
        </Say>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 640, display: 'flex', justifyContent: 'center', opacity: ease(f, at(scene, 5, 0.1), 12) * (f >= at(scene, 6, 0) ? 0 : 1) }}>
          <Tex tex={`165 - 80 = ${gr('85')}`} size={120} />
        </div>
        <Chime start={at(scene, 5, 0.82)} />
      </div>
      <Card x={160} y={330} w={760} start={at(scene, 6, 0.25)} color={C.primary} style={{ fontSize: 54, fontWeight: 800, textAlign: 'center', lineHeight: 1.3 }}>
        List
        <div style={{ fontSize: 46, fontWeight: 700, color: C.muted, marginTop: 10 }}>a few cases</div>
      </Card>
      <Card x={1000} y={330} w={760} start={at(scene, 6, 0.55)} color={C.violet} style={{ fontSize: 54, fontWeight: 800, textAlign: 'center', lineHeight: 1.3 }}>
        Dividers
        <div style={{ fontSize: 46, fontWeight: 700, color: C.muted, marginTop: 10 }}>a long list, more kids or more candies</div>
      </Card>
    </Bg>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ a: number; b: number; letter: string; value: string; children: React.ReactNode }> = ({ a, b, letter, value, children }) => {
  const f = useCurrentFrame();
  const o = W(a, b, f, 12);
  if (o <= 0.01) return null;
  return (
    <div style={{ opacity: o }}>
      <div style={{ position: 'absolute', left: 240, top: 150, width: 1440, height: 660, boxSizing: 'border-box', background: C.card, border: `6px solid ${C.red}`, borderRadius: 32, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }} />
      <div style={{ position: 'absolute', left: 300, top: 180, display: 'flex', alignItems: 'center', gap: 28 }}>
        <div style={{ width: 96, height: 96, borderRadius: '50%', background: C.red, color: '#fff', fontSize: 62, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{letter}</div>
        <div style={{ fontSize: 100, fontWeight: 900, color: C.red }}>{value}</div>
      </div>
      {children}
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a0 = 0;
  const e = [at(scene, 0, 0), at(scene, 1, 0), at(scene, 2, 0), at(scene, 4, 0), at(scene, 5, 0)];
  const x0 = 960 - 5.5 * SLOT;
  const tD = at(scene, 3, 0.4); // 'ten ways each'
  const fiveStart = at(scene, 4, 0.3);
  return (
    <Bg>
      {/* E 165 */}
      <TrapCard a={a0} b={e[1]} letter="E" value="165">
        <Stage>
          <SBRow x0={x0} y={540} states={[{ t: 0, s: '|||********' }]} starsAt={at(scene, 0, 0.45)} barsAt={at(scene, 0, 0.3)} />
          <Brackets x0={x0} y={602} s="|||********" o={ease(f, at(scene, 0, 0.5), 10)} />
        </Stage>
        <Say x={960} y={705} start={at(scene, 0, 0.7)} size={60} color={C.red}>
          1 + 8 = 9 candies for one kid!
        </Say>
      </TrapCard>
      {/* B 80 */}
      <TrapCard a={e[1]} b={e[2]} letter="B" value="80">
        <TexAt x={960} y={440} start={at(scene, 1, 0.45)} tex="4 \times 20 = 80" size={110} />
        <Tag x={960} y={640} start={at(scene, 1, 0.65)} color={C.red} size={54}>
          kept the bad ones
        </Tag>
      </TrapCard>
      {/* D 125 */}
      <TrapCard a={e[2]} b={e[3]} letter="D" value="125">
        <Say x={960} y={330} start={at(scene, 2, 0.3)} size={60} color={C.red} o={1 - ease(f, at(scene, 3, 0), 10)}>
          limit: 5 extras
        </Say>
        <div style={{ opacity: 1 - ease(f, at(scene, 3, 0), 10) }}>
          <Stage>
            <Kid x={430} y={520} n={1} s={0.9} />
            {range(6).map((i) => (
              <Candy key={i} x={600 + i * 90} y={560} s={0.85} color={i === 0 ? LOCK : i === 5 ? C.red : C.primary} lock={i === 0} o={ease(f, at(scene, 2, 0.5 + i * 0.05), 8)} />
            ))}
          </Stage>
          <Cross x={600 + 5 * 90} y={640} start={at(scene, 2, 0.9)} size={56} />
          <Say x={1180} y={700} start={at(scene, 2, 0.9)} size={46} color={C.red}>too many candies</Say>
        </div>
        <Say x={960} y={330} start={at(scene, 3, 0.02)} size={58} color={C.red} o={W(0, tD, f, 10) * ease(f, at(scene, 3, 0), 10)}>
          over: 6 extras or more
        </Say>
        <div style={{ opacity: W(0, tD, f, 10) * ease(f, at(scene, 3, 0), 10) }}>
          <TexAt x={960} y={410} start={at(scene, 3, 0.1)} tex="8 - 6 = 2 \text{ left}" size={60} />
          <Stage>
            <SBRow x0={960 - 2.5 * SLOT} y={590} states={[{ t: 0, s: '**|||' }]} starsAt={at(scene, 3, 0.15)} barsAt={at(scene, 3, 0.2)} />
          </Stage>
          <TexAt x={960} y={680} start={at(scene, 3, 0.26)} tex="2 + 3 = 5 \text{ spots}" size={60} />
        </div>
        <div style={{ opacity: ease(f, tD, 10) }}>
          <TexAt x={960} y={400} start={tD + 3} tex="\text{choose 3 of 5} = 10" size={72} />
          <TexAt x={960} y={560} start={at(scene, 3, 0.68)} tex="165 - 40 = 125" size={84} color={C.red} />
        </div>
      </TrapCard>
      {/* A 65 */}
      <TrapCard a={e[3]} b={e[4]} letter="A" value="65">
        <TexAt x={960} y={380} start={at(scene, 4, 0.2)} tex="165 - 5 \times 20 = 65" size={92} />
        <div style={{ position: 'absolute', left: 0, right: 0, top: 560, display: 'flex', justifyContent: 'center', gap: 22 }}>
          {range(5).map((i) => (
            <div key={i} style={{ width: 150, height: 76, boxSizing: 'border-box', background: C.card, border: `4px solid ${i === 4 ? C.red : C.muted}`, borderRadius: 18, fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', color: i === 4 ? C.red : C.ink, opacity: ease(f, fiveStart + i * 5, 8), textDecoration: i === 4 ? 'line-through' : undefined }}>
              20
            </div>
          ))}
        </div>
        <Say x={960} y={660} start={at(scene, 4, 0.75)} size={48} color={C.red}>
          one time too many
        </Say>
      </TrapCard>
      {f >= e[4] && (
        <Card x={260} y={330} w={1400} start={e[4] + 4} color={C.green} style={{ padding: '30px 40px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 28, fontSize: 58, fontWeight: 800, lineHeight: 1.25 }}>
            <svg width={70} height={70} viewBox="0 0 54 54" style={{ flexShrink: 0 }}>
              <circle cx={27} cy={27} r={27} fill={C.green} />
              <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <div>Hand out the minimum, then rewrite the limit for what is left.</div>
          </div>
        </Card>
      )}
    </Bg>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <Bg>
      <Card x={260} y={190} w={1400} start={0} color={C.violet} style={{ fontSize: 58, fontWeight: 600, lineHeight: 1.32, padding: '26px 38px' }}>
        Four kids share <Mark on={at(scene, 0, 0.7)}>10 identical candies</Mark>. Each gets at least 1 and <Mark on={at(scene, 1, 0.5)}>at most 4</Mark>. In how many ways?
      </Card>
      <Stage>
        {range(4).map((i) => (
          <Kid key={i} x={600 + i * 240} y={600} n={i + 1} s={0.9} o={ease(f, at(scene, 0, 0.3 + i * 0.1), 10)} />
        ))}
      </Stage>
    </Bg>
  );
};

// ---------- variant answer ----------
const VA_KX = [190, 390, 590, 790];
const VAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const b1 = 1 - ease(f, at(scene, 2, 0), 10);
  const sum = ease(f, at(scene, 2, 0.02), 12);
  const row1 = ease(f, at(scene, 1, 0.1), 10) * (1 - ease(f, at(scene, 2, 0), 10));
  const row2 = ease(f, at(scene, 2, 0.25), 10);
  return (
    <Bg>
      <Stage>
        {VA_KX.map((x, i) => (
          <g key={i}>
            <Kid x={x} y={240} n={i + 1} s={0.9} />
            <Pile x={x} items={[{ t: at(scene, 0, 0.1 + i * 0.05), k: 'lock' }]} y0={400} s={0.75} />
          </g>
        ))}
        <g opacity={row1}>
          <SBRow x0={90} y={620} states={[{ t: 0, s: '******|||' }]} starsAt={at(scene, 1, 0.12)} barsAt={at(scene, 1, 0.22)} />
        </g>
        <g opacity={row2}>
          <SBRow x0={90} y={620} states={[{ t: 0, s: '**|||' }]} starsAt={at(scene, 2, 0.3)} barsAt={at(scene, 2, 0.4)} />
        </g>
      </Stage>
      <div style={{ position: 'absolute', left: 980, top: 0, right: 0, bottom: 0 }}>
        <div style={{ opacity: b1 }}>
          <TexAt x={0} y={165} start={at(scene, 0, 0.3)} tex="10 - 4 = 6 \text{ left}" size={56} center={false} />
          <Say x={0} y={245} start={at(scene, 0, 0.7)} size={46} align="left" color={C.muted}>at most 3 more each</Say>
          <TexAt x={0} y={335} start={at(scene, 1, 0.1)} tex="6 + 3 = 9 \text{ spots}" size={56} center={false} />
          <TexAt x={0} y={440} start={at(scene, 1, 0.5)} tex={'\\dfrac{9 \\times 8 \\times 7}{3 \\times 2 \\times 1} = 84'} size={58} center={false} />
        </div>
        <div style={{ opacity: sum }}>
          <TexAt x={0} y={165} start={at(scene, 2, 0.02)} tex="\text{no limit: } 84" size={56} center={false} />
          <TexAt x={0} y={245} start={at(scene, 2, 0.25)} tex="6 - 4 = 2 \text{ left}" size={56} center={false} />
          <TexAt x={0} y={320} start={at(scene, 2, 0.6)} tex="2 + 3 = 5 \text{ spots}" size={56} center={false} />
          <TexAt x={0} y={420} start={at(scene, 3, 0.1)} tex={'\\dfrac{5 \\times 4 \\times 3}{3 \\times 2 \\times 1} = 10'} size={58} center={false} />
          <TexAt x={0} y={595} start={at(scene, 4, 0.1)} tex="4 \times 10 = 40" size={56} center={false} />
          <TexAt x={0} y={675} start={at(scene, 4, 0.45)} tex={`4 + 4 = ${rd('8')}`} size={56} center={false} />
          <Say x={290} y={680} start={at(scene, 4, 0.7)} size={44} align="left" color={C.red}>but only 6 extras</Say>
          <Cross x={820} y={705} start={at(scene, 4, 0.85)} size={48} />
          <TexAt x={0} y={760} start={at(scene, 5, 0.3)} tex={`84 - 40 = ${gr('44')}`} size={96} center={false} />
        </div>
      </div>
      <Chime start={at(scene, 5, 0.85)} />
    </Bg>
  );
};

// ---------- recap ----------
const RecapRow: React.FC<{ y: number; start: number; n?: number; check?: boolean; children: React.ReactNode }> = ({ y, start, n, check, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 230, top: y, width: 1460, height: 150, boxSizing: 'border-box', background: C.card, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', gap: 36, padding: '0 44px', ...fadeUp(f, start) }}>
      <div style={{ width: 84, height: 84, borderRadius: '50%', background: check ? C.amber : C.primary, color: '#fff', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>{check ? '?' : n}</div>
      <div style={{ fontSize: 46, fontWeight: 800, lineHeight: 1.2 }}>{children}</div>
    </div>
  );
};

const Recap: SceneComponent = ({ scene }) => (
  <Bg>
    <RecapRow y={150} start={at(scene, 0, 0.1)} n={1}>Hand out the minimum first.</RecapRow>
    <RecapRow y={330} start={at(scene, 0, 0.5)} n={2}>Count with dividers, no limit.</RecapRow>
    <RecapRow y={510} start={at(scene, 1, 0.1)} n={3}>Take away the over-limit ways, once per kid.</RecapRow>
    <RecapRow y={690} start={at(scene, 2, 0.1)} check>Can 2 kids go over at once? Then add one more step.</RecapRow>
    <SignOff start={at(scene, 3, 0.1)} text="Enjoy your candy!" />
  </Bg>
);

// ---------- wiring ----------
const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-list': Sol1List,
  'sol1-orders': Sol1Orders,
  'sol2-dividers': Sol2Dividers,
  'sol2-remove': Sol2Remove,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style" /> : null);

// ---------- thumbnail: four kids, piles of different heights, the dashed limit at 5 ----------
export const Thumb: React.FC = () => {
  const heights = [2, 5, 3, 2];
  const xs = [110, 300, 490, 680];
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['12 candies', <span key="k" style={{ color: C.red }}>4 kids</span>, <span key="e" style={{ fontSize: 58, color: C.muted }}>1 to 5 each</span>]}>
      <svg viewBox="0 40 790 640" style={{ width: '100%', height: '100%' }}>
        {xs.map((x, i) => (
          <g key={i}>
            <Kid x={x} y={110} n={i + 1} s={1.05} />
            {range(heights[i]).map((j) => (
              <Candy key={j} x={x} y={270 + j * 52} s={0.95} color={j === 4 ? C.primary : C.primary} />
            ))}
            <line x1={x - 85} x2={x + 85} y1={270 + 4 * 52 + 30} y2={270 + 4 * 52 + 30} stroke={C.red} strokeWidth={6} strokeDasharray="16 10" />
          </g>
        ))}
      </svg>
    </ThumbFrame>
  );
};
