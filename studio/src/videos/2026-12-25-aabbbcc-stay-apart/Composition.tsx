import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion';
import { clamp, ease } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Answer, Mark } from '../../lib/ui';
import { AMB, Board, Brk, CHIME, Card, Chime, ERR, Eq, FRow, GRN, GREY, GX, LX, MarkIcon, OY, OpenRow, SLUG, Say, Strip, TICK, Tag, Tile, VALS, VIO, Vis, LockIcon, type Tf } from './parts';

export { SLUG };

const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;
const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
const arc = (f: number, s: number, d: number) => Math.min(1, Math.max(0, (f - s) / d));

// ---------- answer-choice row (A-E), centred ----------
const ChRow: React.FC<{ x?: number; y: number; start: (i: number) => number; size?: number; centre?: boolean; pulse?: (i: number) => number; green?: { i: number; at: number } }> = ({ x = 0, y, start, size = 56, centre = true, pulse, green }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: centre ? 1920 : undefined, display: 'flex', justifyContent: centre ? 'center' : 'flex-start', gap: 22 }}>
      {VALS.map((v, i) => {
        const p = ease(f, start(i), 10);
        const q = pulse ? Math.max(0, Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulse(i)) / 16)))) : 0;
        const g = green && green.i === i ? ease(f, green.at, 8) : 0;
        return (
          <div key={v} style={{ opacity: p, transform: `translateY(${(1 - p) * 20}px) scale(${1 + 0.12 * q + 0.08 * g})`, background: g > 0.5 ? C.green : C.card, color: g > 0.5 ? '#fff' : C.ink, outline: q > 0.05 ? `4px solid rgba(124,92,255,${q})` : undefined, borderRadius: 22, padding: '6px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}>
            <span style={{ opacity: 0.6, fontSize: size * 0.62, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {v}
          </div>
        );
      })}
    </div>
  );
};

const Prompt: React.FC<{ b?: number; mark?: number }> = ({ b = 3, mark }) => <>In how many ways can the letters <span style={{ whiteSpace: 'nowrap' }}>{b === 3 ? 'A, A, B, B, B, C, C' : 'A, A, B, B, B, B, C, C'}</span> be arranged in a row so that {mark === undefined ? 'no two equal letters are next to each other' : <Mark on={mark}>no two equal letters are next to each other</Mark>}?</>;

/** Terms appear one by one but the line is laid out (centred) from the start. */
const Terms: React.FC<{ items: { tex: string; start: number; color?: string }[]; y: number; size: number; x?: number }> = ({ items, y, size, x = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, width: 1920, top: y, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: size * 0.28 }}>
      {items.map((it, i) => {
        const p = ease(f, it.start, 12);
        return <div key={i} style={{ opacity: p, transform: `translateY(${(1 - p) * 14}px)` }}><Tex tex={it.tex} size={size} color={it.color} /></div>;
      })}
    </div>
  );
};

const Mover: React.FC<{ l: string; x0: number; y0: number; x1: number; y1: number; s?: number; start: number; dur?: number; h?: number; o?: number }> = ({ l, x0, y0, x1, y1, s = 110, start, dur = 22, h = 0, o = 1 }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, dur);
  return <Tile cx={lerp(x0, x1, p)} cy={lerp(y0, y1, p) - h * Math.sin(Math.PI * p)} s={s} l={l} o={o} />;
};

const SlotBox: React.FC<{ x: number; y: number; o?: number; color?: string; h?: number; kind?: 'dash' | 'x' }> = ({ x, y, o = 1, color = '#b8bfcc', h = 120, kind = 'dash' }) => (
  <div style={{ position: 'absolute', left: x - 48, top: y - h / 2, width: 96, height: h, borderRadius: 16, boxSizing: 'border-box', border: `5px ${kind === 'x' ? 'solid' : 'dashed'} ${color}`, background: kind === 'x' ? 'rgba(138,145,160,0.18)' : `${color}22`, opacity: o, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 70, fontWeight: 900, color: GREY }}>{kind === 'x' ? '✗' : ''}</div>
);

// ---------- piles A x2, B x3 (or 4), C x2 ----------
const Piles: React.FC<{ y: number; s?: number; b: number; pulse?: [number, number, number]; drop?: number; start?: number }> = ({ y, s = 90, b, pulse, drop, start = 0 }) => {
  const f = useCurrentFrame();
  const groups: [string, number, number][] = [['A', 2, 480], ['B', b, 960], ['C', 2, 1440]];
  const pitch = s + 12;
  return (
    <>
      {groups.map(([l, n, cx], g) => {
        const q = pulse ? Math.sin(Math.PI * arc(f, pulse[g], 18)) : 0;
        const dropped = drop !== undefined && l === 'B';
        return (
          <div key={l} style={{ position: 'absolute', inset: 0, transform: `translate(${cx}px, ${y}px) scale(${1 + 0.14 * q}) translate(${-cx}px, ${-y}px)`, opacity: ease(f, start + g * 4, 10) }}>
            {Array.from({ length: n }, (_, i) => {
              const last = dropped && i === n - 1;
              const p = last ? ease(f, drop!, 14) : 1;
              return <Tile key={i} cx={cx + (i - (n - 1) / 2) * pitch} cy={y - (1 - p) * 230} s={s} l={l} o={p} />;
            })}
          </div>
        );
      })}
    </>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L0 = scene.lines[0].frames;
  const brk = ease(f, Math.round(L0 * 0.7), 10) * (1 - ease(f, at(scene, 1, 0.05), 10));
  const spread = ease(f, at(scene, 1, 0.1), 20);
  const tf = (i: number): Tf => ({ dy: -Math.sin(Math.PI * arc(f, 18 + i * 6, 22)) * 44, dx: (i - 3) * spread * 26 });
  return (
    <Bg>
      <FRow cx={960} cy={360} l="AACBBCB" s={130} bars={brk} tf={tf} />
      <Tag x={960} y={580} center start={at(scene, 1, 0.15)} size={64}>How many rows?</Tag>
    </Bg>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={120} y={130} w={1680} start={0} style={{ fontSize: 46, fontWeight: 600, lineHeight: 1.3, padding: '20px 36px' }}>
      <Prompt mark={at(scene, 1, 0.5)} />
    </Card>
    <Piles y={430} b={3} pulse={[at(scene, 0, 0.2), at(scene, 0, 0.5), at(scene, 0, 0.78)]} start={at(scene, 0, 0.02)} />
    <Say x={480} y={490} center start={at(scene, 0, 0.25)} size={50} color={GRN}>2 A tiles</Say>
    <Say x={960} y={490} center start={at(scene, 0, 0.52)} size={50} color={VIO}>3 B tiles</Say>
    <Say x={1440} y={490} center start={at(scene, 0, 0.8)} size={50} color={AMB}>2 C tiles</Say>
    <ChRow y={640} start={(i) => at(scene, 1, 0.1) + 5 * i} pulse={(i) => at(scene, 2, 0.3 + 0.12 * i)} />
  </Bg>
);
// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t = 0) => at(scene, i, t);
  const s = 110;
  const pitch = s * 7 / 6;
  const sw = ease(f, T(1, 0.25), 26);
  const tf1 = (i: number): Tf => (i === 0 ? { dx: pitch * sw, dy: -Math.sin(Math.PI * sw) * 90 } : i === 1 ? { dx: -pitch * sw, dy: Math.sin(Math.PI * sw) * 60 } : {});
  const row2 = ease(f, T(2, 0), 10);
  const pr = 'BABCBAC';
  return (
    <Bg>
      <Card x={120} y={130} w={1680} start={0} style={{ fontSize: 38, fontWeight: 600, lineHeight: 1.3, padding: '14px 30px' }}><Prompt /></Card>
      <FRow cx={960} cy={400} l="AACBBCB" s={s} o={1 - row2} tf={tf1} />
      <Tag x={960} y={540} center start={T(1, 0.6)} end={T(2, 0)} size={52} color={GRN}>same row</Tag>
      <FRow cx={960} cy={400} l={pr} s={s} o={row2} start={T(2, 0.02)} stag={6} />
      {Array.from({ length: 6 }, (_, i) => (
        <MarkIcon key={i} ok size={40} x={960 + pitch * (i - 2.5) - 20} y={480} start={T(2, 0.3 + 0.08 * i)} />
      ))}
      <Say x={960} y={560} center start={T(2, 0.75)} size={52} color={GRN}>no equal neighbors</Say>
    </Bg>
  );
};

// ---------- try ----------
const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={120} y={140} w={1020} start={0} style={{ fontSize: 40, fontWeight: 600, lineHeight: 1.3, padding: '22px 34px' }}><Prompt /></Card>
    <FRow cx={630} cy={470} l="AABBBCC" s={84} />
    <ChRow x={130} y={620} centre={false} size={50} start={() => 4} />
    <Countdown scene={scene} seconds={5} x={1500} y={600} tick={TICK} />
  </Bg>
);
const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={120} y={140} w={1020} start={0} style={{ fontSize: 40, fontWeight: 600, lineHeight: 1.3, padding: '22px 34px' }}><Prompt b={4} /></Card>
    <FRow cx={630} cy={480} l="AABBBBCC" s={80} />
    <Countdown scene={scene} seconds={5} x={1500} y={600} tick={TICK} />
  </Bg>
);

// ---------- sol1-rows ----------
const S_SPOT = (k: number) => 800 + 128.3 * (k - 1.5);
const SolRows: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t = 0) => at(scene, i, t);
  const s = 110;
  const pitch = s * 7 / 6;
  const mv = ease(f, T(0, 0.35), 30);
  const rowOut = ease(f, T(1, 0.02), 10);
  const all = 1 - ease(f, T(3, 0), 10);
  const tf = (i: number, ch: string): Tf => {
    const ox = 960 + pitch * (i - 3);
    if (ch === 'B') return { dx: (1660 - ox) * mv, dy: (330 + (i - 2) * 120 - 400) * mv };
    const k = i < 2 ? i : i - 3;
    return { dx: (S_SPOT(k) - ox) * mv, o: 1 - rowOut };
  };
  const hold = (i: number) => (i === 0 ? { x: 1100, y: 250 } : { x: 1240, y: 250 });
  const p2 = ease(f, T(2, 0.1), 26);
  const a1x = lerp(lerp(hold(0).x, S_SPOT(1), ease(f, T(1, 0.3), 22)), S_SPOT(3), p2);
  const a1y = lerp(lerp(250, 420, ease(f, T(1, 0.3), 22)), 420, p2) - Math.sin(Math.PI * p2) * 90;
  const a2x = lerp(lerp(hold(1).x, S_SPOT(3), ease(f, T(1, 0.5), 22)), S_SPOT(1), p2);
  const a2y = lerp(lerp(250, 420, ease(f, T(1, 0.5), 22)), 420, p2) + Math.sin(Math.PI * p2) * 70;
  const handO = ease(f, T(1, 0.1), 10);
  return (
    <Bg>
      <div style={{ position: 'absolute', inset: 0, opacity: all }}>
        <FRow cx={960} cy={400} l="AABBBCC" s={s} tf={tf} />
        <Vis a={T(0, 0.3)}>
          <div style={{ position: 'absolute', left: 1560, top: 250, width: 200, height: 400, borderRadius: 26, border: `5px dashed ${VIO}`, background: `${VIO}10` }} />
          <Say x={1660} y={655} center start={T(0, 0.4)} size={44} color={VIO}>B tiles</Say>
        </Vis>
        <Vis a={T(1, 0.05)}>
          {[0, 1, 2, 3].map((k) => <div key={k} style={{ position: 'absolute', left: S_SPOT(k) - 60, top: 360, width: 120, height: 120, borderRadius: 26, boxSizing: 'border-box', border: '5px dashed #b8bfcc', background: 'rgba(255,255,255,0.7)' }} />)}
          <Say x={S_SPOT(1.5)} y={150} center start={T(1, 0.1)} size={48} color={GRN}>A tiles</Say>
        </Vis>
        <Tile cx={a1x} cy={a1y} s={s} l="A" o={handO} />
        <Tile cx={a2x} cy={a2y} s={s} l="A" o={handO} />
        <Tag x={S_SPOT(1.5)} y={255} center start={T(2, 0.4)} size={48} color={GRN}>same row</Tag>
        <Vis a={T(2, 0.75)}>
          <Tile cx={S_SPOT(0)} cy={420 - (1 - ease(f, T(2, 0.75), 12)) * 120} s={s} l="C" />
          <Tile cx={S_SPOT(2)} cy={420 - (1 - ease(f, T(2, 0.85), 12)) * 120} s={s} l="C" />
        </Vis>
        <Eq x={S_SPOT(1.5)} y={580} center start={T(1, 0.68)} tex="4 \times 3 = 12" size={64} />
        <Eq x={S_SPOT(1.5)} y={665} center start={T(2, 0.55)} tex="12 \div 2 = 6" size={64} color={VIO} />
      </div>
      <Board from={T(3, 0.06)} stag={14} m={T(3, 0.8)} />
    </Bg>
  );
};

// ---------- sol1-none ----------
const PAIRS: [number, number][] = [];
for (let a = 1; a <= 5; a++) for (let b = a + 1; b <= 5; b++) PAIRS.push([a, b]);
const cellsOf = (empty: number[], lock: number[] = []) => [1, 2, 3, 4, 5].map((g) => (empty.includes(g) ? 'x' : lock.includes(g) ? 'L' : 'B')).join('');

const SolNone: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t = 0) => at(scene, i, t);
  const sw = arc(f, T(3, 0.3), 30);
  const x4 = lerp(GX[3], GX[4], sw);
  const x5 = lerp(GX[4], GX[3], sw);
  const swO = Math.sin(Math.PI * sw) > 0.01 ? 1 : 0;
  return (
    <Bg>
      <OpenRow
        letters="ACAC"
        spread={ease(f, T(0, 0.3), 30)}
        slots={[
          { g: 2, kind: 'inside', at: T(1, 0.25) }, { g: 3, kind: 'inside', at: T(1, 0.33) }, { g: 4, kind: 'inside', at: T(1, 0.41) },
          { g: 1, kind: 'end', at: T(1, 0.6) }, { g: 5, kind: 'end', at: T(1, 0.7) },
          { g: 4, kind: 'x', at: T(2, 0.78) }, { g: 5, kind: 'x', at: T(2, 0.78) },
        ]}
        bs={[{ g: 1, at: T(2, 0.45) }, { g: 2, at: T(2, 0.55) }, { g: 3, at: T(2, 0.65) }]}
      />
      <Eq x={1500} y={150} center start={T(1, 0.78)} end={T(3, 0)} tex="3 + 2 = 5" size={64} />
      <Vis a={T(2, 0.78)} b={T(3, 0)}>
        <FRow cx={560} cy={555} l="BABCBAC" s={60} />
        <Say x={880} y={520} start={T(2, 0.85)} size={50} color={VIO}>3 full, 2 empty</Say>
      </Vis>
      <Eq x={640} y={140} center start={T(3, 0.12)} tex="5 \times 4 = 20" size={64} />
      <Eq x={1260} y={140} center start={T(3, 0.5)} tex="20 \div 2 = 10" size={64} color={VIO} />
      {swO > 0 && (
        <>
          <Say x={x4} y={OY - 110 - Math.sin(Math.PI * sw) * 50} center start={0} size={64} color={ERR}>✗</Say>
          <Say x={x5} y={OY - 110 + Math.sin(Math.PI * sw) * 50} center start={0} size={64} color={ERR}>✗</Say>
        </>
      )}
      {PAIRS.map((p, i) => (
        <Strip key={i} x={280 + (i % 5) * 284} y={505 + Math.floor(i / 5) * 72} cells={cellsOf(p)} o={ease(f, T(3, 0.6) + i * 5, 8)} />
      ))}
      <Board m={-1} lab={[T(3, 0.9), 1e9, 1e9]} />
    </Bg>
  );
};

// ---------- sol1-one ----------
const SIX1 = [[1, 2], [1, 4], [1, 5], [2, 4], [2, 5], [4, 5]];
const SolOne: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t = 0) => at(scene, i, t);
  return (
    <Bg>
      <OpenRow
        letters="ACCA"
        slots={[
          { g: 3, kind: 'lock', at: T(1, 0.05) },
          { g: 1, kind: 'inside', at: T(1, 0.3) }, { g: 2, kind: 'inside', at: T(1, 0.38) }, { g: 4, kind: 'inside', at: T(1, 0.46) }, { g: 5, kind: 'inside', at: T(1, 0.54) },
          { g: 1, kind: 'none', at: T(2, 0) }, { g: 2, kind: 'none', at: T(2, 0) }, { g: 4, kind: 'none', at: T(2, 0) }, { g: 5, kind: 'none', at: T(2, 0) },
        ]}
        bs={[{ g: 3, at: T(0, 0.5) }, { g: 1, at: T(2, 0.82) }, { g: 4, at: T(2, 0.9) }]}
        brk={[{ i: 1, at: T(0, 0.2), ok: T(0, 0.62) }]}
      />
      <Say x={960} y={560} center start={T(1, 0.7)} end={T(2, 0)} size={56} color={VIO}>4 left</Say>
      <Eq x={600} y={140} center start={T(2, 0.1)} tex="4 \times 3 = 12" size={64} />
      <Eq x={1300} y={140} center start={T(2, 0.4)} tex="12 \div 2 = 6" size={64} color={VIO} />
      {SIX1.map((p, i) => (
        <Strip key={i} x={540 + (i % 3) * 300} y={505 + Math.floor(i / 3) * 72} cells={cellsOf(p, [3]).replace(/B/g, 'B')} o={ease(f, T(2, 0.5) + i * 5, 8)} hl={i === 4 ? ease(f, T(2, 0.9), 8) : 0} />
      ))}
      <Board m={-1} lab={[0, T(2, 0.92), 1e9]} />
    </Bg>
  );
};

// ---------- sol1-two ----------
const SolTwo: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t = 0) => at(scene, i, t);
  const free = [1, 3, 5];
  const k = f < T(1, 0.38) ? 0 : f < T(1, 0.62) ? 1 : 2;
  return (
    <Bg>
      <OpenRow
        letters="AACC"
        slots={[
          { g: 2, kind: 'lock', at: T(0, 0.5) }, { g: 4, kind: 'lock', at: T(0, 0.78) },
          { g: 1, kind: 'inside', at: T(1, 0.02) }, { g: 3, kind: 'inside', at: T(1, 0.06) }, { g: 5, kind: 'inside', at: T(1, 0.1) },
        ]}
        bs={[
          { g: 2, at: T(0, 0.45) }, { g: 4, at: T(0, 0.72) },
          { g: 1, at: T(1, 0.15), hide: T(1, 0.38) }, { g: 3, at: T(1, 0.38), hide: T(1, 0.62) }, { g: 5, at: T(1, 0.62) },
        ]}
        brk={[{ i: 0, at: T(0, 0.2), ok: T(0, 0.55) }, { i: 2, at: T(0, 0.28), ok: T(0, 0.82) }]}
      />
      <Vis a={T(1, 0.15)}>
        <FRow cx={700} cy={560} l="BABACBC" s={60} o={1 - ease(f, T(1, 0.38), 8)} />
      </Vis>
      <Say x={1180} y={525} start={T(1, 0.15)} size={52} color={VIO}>{free.slice(0, k + 1).length === 3 ? '3 ways' : `${k + 1}`}</Say>
      <Board m={-1} lab={[0, 0, T(1, 0.85)]} />
    </Bg>
  );
};

// ---------- sol1-total ----------
const SolTotal: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t = 0) => at(scene, i, t);
  const s = 90;
  const pitch = s * 7 / 6;
  const lift = ease(f, T(1, 0.5), 22);
  const close = ease(f, T(1, 0.7), 22);
  const tf = (i: number, ch: string): Tf => {
    if (ch === 'B') return { dy: -150 * lift, o: 1 - lift };
    const k = [1, 2, 4, 6].indexOf(i);
    return { dx: (pitch * (k - 1.5) - pitch * (i - 3)) * close };
  };
  const gone = 1 - ease(f, T(2, 0), 10);
  return (
    <Bg>
      <ChRow y={118} size={48} start={() => 0} green={{ i: 1, at: T(2, 0.9) }} />
      <div style={{ position: 'absolute', inset: 0, opacity: gone }}>
        <Eq x={960} y={215} center start={T(0, 0.3)} tex="2 \times 10 = 20" size={60} />
        <Eq x={960} y={295} center start={T(0, 0.55)} tex="2 \times 6 = 12" size={60} />
        <Eq x={960} y={375} center start={T(0, 0.8)} tex="2 \times 3 = 6" size={60} />
        <Vis a={T(1, 0.05)}>
          <FRow cx={960} cy={520} l="BACBCBA" s={s} tf={tf} />
          <Tag x={1190} y={487} start={T(1, 0.78)} size={44} color={GRN}>counted once</Tag>
        </Vis>
      </div>
      <Terms items={[{ tex: '20', start: T(2, 0.1) }, { tex: '+', start: T(2, 0.2) }, { tex: '12', start: T(2, 0.2) }, { tex: '+', start: T(2, 0.3) }, { tex: '6', start: T(2, 0.3) }, { tex: '=', start: T(2, 0.4) }, { tex: '38', start: T(2, 0.62), color: C.green }]} y={260} size={110} />
      <Chime at={T(2, 0.9)} />
      <Board m={-1} lab={[0, 0, 0]} />
    </Bg>
  );
};

// ---------- sol2-loose ----------
const SIXR = ['ACAC', 'CACA', 'ACCA', 'CAAC', 'AACC', 'CCAA'];
const Loose: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t = 0) => at(scene, i, t);
  const cards = 1 - ease(f, T(1, 0), 10);
  const grid = ease(f, T(1, 0.02), 10) * (1 - ease(f, T(2, 0), 10));
  const rows2 = ease(f, T(2, 0.08), 10);
  return (
    <Bg>
      <div style={{ position: 'absolute', inset: 0, opacity: cards }}>
        {[['BB', 480, ERR], ['AA', 960, GREY], ['CC', 1440, GREY]].map(([l, cx, col], j) => {
          const p = ease(f, j === 0 ? T(0, 0.25) : T(0, 0.55 + 0.05 * j), 12);
          const lit = j === 0;
          return (
            <div key={l as string} style={{ opacity: p, position: 'absolute', inset: 0 }}>
              <div style={{ position: 'absolute', left: (cx as number) - 190, top: 220, width: 380, height: 360, borderRadius: 30, background: C.card, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', border: `6px solid ${col as string}` }} />
              <FRow cx={cx as number} cy={330} l={l as string} s={96} o={lit ? 1 : 0.35} />
              <Say x={cx as number} y={420} center start={0} size={44} color={col as string}>{lit ? '✗ not allowed' : 'later'}</Say>
              <Say x={cx as number} y={495} center start={0} size={40} color={col as string}>{lit ? 'B B touching' : l === 'AA' ? 'A A may touch' : 'C C may touch'}</Say>
            </div>
          );
        })}
      </div>
      <div style={{ position: 'absolute', inset: 0, opacity: grid }}>
        {SIXR.map((l, i) => <FRow key={l} cx={520 + (i % 3) * 440} cy={240 + Math.floor(i / 3) * 130} l={l} s={70} start={T(1, 0.02) + i * 3} />)}
        <Eq x={960} y={520} center start={T(1, 0.62)} tex="6 \times 10 = 60" size={80} />
      </div>
      <div style={{ position: 'absolute', inset: 0, opacity: rows2 }}>
        <FRow cx={820} cy={300} l="BAACBCB" s={100} start={T(2, 0.1)} stag={3} bars={ease(f, T(2, 0.3), 10)} />
        <Say x={1300} y={265} start={T(2, 0.3)} size={50} color={ERR}>A tiles touch</Say>
        <FRow cx={820} cy={500} l="BABCCAB" s={100} start={T(2, 0.58)} stag={3} bars={ease(f, T(2, 0.75), 10)} />
        <Say x={1300} y={465} start={T(2, 0.75)} size={50} color={ERR}>C tiles touch</Say>
      </div>
    </Bg>
  );
};

// ---------- sol2-glue ----------
const BW = 260; // block width
const SW = 120;
const centresFor = (cfg: 0 | 1 | 2) => {
  const total = BW + 2 * SW + 320;
  let x = 960 - total / 2;
  const order = cfg === 0 ? ['B', 'L', 'L'] : cfg === 1 ? ['L', 'B', 'L'] : ['L', 'L', 'B'];
  const cs: number[] = [];
  for (const o of order) {
    const w = o === 'B' ? BW : SW;
    cs.push(x + w / 2);
    x += w + 160;
  }
  return { block: cs[order.indexOf('B')], singles: cs.filter((_, i) => order[i] === 'L') };
};
const gapCentres = (cfg: 0 | 1 | 2) => {
  const total = BW + 2 * SW + 320;
  const x0 = 960 - total / 2;
  const order = cfg === 0 ? [BW, SW, SW] : cfg === 1 ? [SW, BW, SW] : [SW, SW, BW];
  const out = [x0 - 80];
  let x = x0;
  order.forEach((w) => {
    x += w;
    out.push(x + 80);
    x += 160;
  });
  return out;
};
const BlockBox: React.FC<{ cx: number; cy: number; l: string; o?: number; glue?: number; w?: number }> = ({ cx, cy, l, o = 1, glue = 1, w = BW }) => {
  const sp = lerp(w === BW ? 140 : 140, 70, glue);
  return (
    <div style={{ opacity: o }}>
      <div style={{ position: 'absolute', left: cx - w / 2 - 10, top: cy - 72, width: w + 20, height: 144, borderRadius: 34, boxSizing: 'border-box', border: `6px solid ${C.ink}`, background: 'rgba(255,255,255,0.55)', opacity: glue }} />
      <Tile cx={cx - sp} cy={cy} l={l} />
      <Tile cx={cx + sp} cy={cy} l={l} />
    </div>
  );
};

const Glue: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t = 0) => at(scene, i, t);
  const y = 400;
  const q = interpolate(f, [T(1, 0.1), T(1, 0.25), T(1, 0.4), T(1, 0.62)], [0, 1, 2, 0], clamp);
  const blockX = interpolate(q, [0, 1, 2], [centresFor(0).block, centresFor(1).block, centresFor(2).block]);
  const c1 = interpolate(q, [0, 1, 2], [centresFor(0).singles[0], centresFor(1).singles[0], centresFor(2).singles[0]]);
  const c2 = interpolate(q, [0, 1, 2], [centresFor(0).singles[1], centresFor(1).singles[1], centresFor(2).singles[1]]);
  const snap = ease(f, T(0, 0.4), 16);
  const g0 = gapCentres(0);
  // step of the single empty gap in L2
  const e = [T(2, 0.28), T(2, 0.4), T(2, 0.52), T(2, 0.64)];
  const cur = f < e[0] ? 1 : f < e[1] ? 2 : f < e[2] ? 3 : f < e[3] ? 4 : 4;
  const gapsLit = ease(f, T(1, 0.72), 10);
  // L3 hop
  const q3 = interpolate(f, [T(3, 0.1), T(3, 0.3), T(3, 0.5)], [0, 1, 2], clamp);
  const bx3 = interpolate(q3, [0, 1, 2], [centresFor(0).block, centresFor(1).block, centresFor(2).block]);
  const c13 = interpolate(q3, [0, 1, 2], [centresFor(0).singles[0], centresFor(1).singles[0], centresFor(2).singles[0]]);
  const c23 = interpolate(q3, [0, 1, 2], [centresFor(0).singles[1], centresFor(1).singles[1], centresFor(2).singles[1]]);
  const pos0 = (i: number) => (i === 0 ? { x: lerp(LX[0], blockX - 70, snap), } : i === 1 ? { x: lerp(LX[1], blockX + 70, snap) } : { x: 0 });
  return (
    <Bg>
      {/* L0: A A C C -> [AA] C C */}
      <Vis a={-1} b={T(0, 0.98)}>
        <Tile cx={pos0(0).x} cy={y} l="A" />
        <Tile cx={pos0(1).x} cy={y} l="A" />
        <Tile cx={lerp(LX[2], c1, snap)} cy={y} l="C" />
        <Tile cx={lerp(LX[3], c2, snap)} cy={y} l="C" />
        <div style={{ position: 'absolute', left: centresFor(0).block - BW / 2 - 10, top: y - 72, width: BW + 20, height: 144, borderRadius: 34, boxSizing: 'border-box', border: `6px solid ${C.ink}`, opacity: snap }} />
        <Say x={centresFor(0).block} y={500} center start={T(0, 0.55)} size={50} color={C.ink}>glued: one block</Say>
        <Say x={1170} y={500} center start={T(0, 0.75)} size={50} color={VIO}>3 pieces</Say>
      </Vis>
      {/* L1-L2: block hops */}
      <Vis a={T(0, 0.98)} b={T(3, 0)}>
        <BlockBox cx={blockX} cy={y} l="A" />
        <Tile cx={c1} cy={y} l="C" />
        <Tile cx={c2} cy={y} l="C" />
        {[0, 1, 2, 3].map((k) => (
          <SlotBox key={k} x={g0[k]} y={y} o={gapsLit * (1 - ease(f, T(2, 0.05), 8))} color={VIO} />
        ))}
      </Vis>
      <Vis a={T(1, 0.15)} b={T(3, 0)}>
        <FRow cx={560} cy={600} l="AACC" s={52} o={ease(f, T(1, 0.15), 8)} />
        <FRow cx={960} cy={600} l="CAAC" s={52} o={ease(f, T(1, 0.3), 8)} />
        <FRow cx={1360} cy={600} l="CCAA" s={52} o={ease(f, T(1, 0.45), 8)} />
        <Say x={960} y={660} center start={T(1, 0.58)} size={56} color={VIO}>3 rows</Say>
        <Say x={960} y={230} center start={T(1, 0.76)} end={T(2, 0.05)} size={56} color={GRN}>4 gaps</Say>
      </Vis>
      <Vis a={T(2, 0.05)} b={T(3, 0)}>
        {[1, 2, 3, 4].map((g) => {
          const here = cur === g;
          const dp = ease(f, T(2, 0.05 + 0.04 * g), 12);
          return (
            <div key={g} style={{ position: 'absolute', inset: 0 }}>
              {!here && <Tile cx={g0[g - 1]} cy={y - (1 - dp) * 200} l="B" o={dp} />}
              {here && <SlotBox x={g0[g - 1]} y={y} kind="x" />}
            </div>
          );
        })}
        <Say x={1400} y={250} start={T(2, 0.7)} size={56} color={VIO}>4 ways</Say>
        <Eq x={960} y={170} center start={T(2, 0.82)} tex="3 \times 4 = 12" size={72} />
      </Vis>
      {/* L3: same with [CC], A, A */}
      <Vis a={T(3, 0)}>
        <BlockBox cx={bx3} cy={y} l="C" />
        <Tile cx={c13} cy={y} l="A" />
        <Tile cx={c23} cy={y} l="A" />
        <Eq x={960} y={170} center start={T(3, 0.5)} tex="3 \times 4 = 12" size={72} />
        <Say x={960} y={560} center start={T(3, 0.6)} size={52} color={ERR}>12 more bad rows</Say>
      </Vis>
    </Bg>
  );
};

// ---------- sol2-both ----------
const Both: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t = 0) => at(scene, i, t);
  const shrink = ease(f, T(1, 0), 20) * (1 - ease(f, T(2, 0.78), 20));
  const fl = Math.max(Math.sin(Math.PI * arc(f, T(0, 0.45), 16)), Math.sin(Math.PI * arc(f, T(0, 0.7), 16)));
  const sc = lerp(1, 0.62, shrink);
  const tx = lerp(0, -340, shrink);
  const ty = lerp(0, -150, shrink);
  const y = 480;
  const blocks = [710, 1210];
  const swap = ease(f, T(2, 0.5), 10);
  const rowO = ease(f, T(1, 0.02), 10) * (1 - ease(f, T(2, 0.76), 10));
  const gaps = [500, 960, 1420];
  return (
    <Bg>
      <div style={{ position: 'absolute', inset: 0, transform: `translate(${tx}px, ${ty}px) scale(${sc})`, transformOrigin: '960px 400px', opacity: 1 - ease(f, T(1, 0), 8) * (1 - ease(f, T(2, 0.78), 8)) }}>
        <div style={{ position: 'absolute', left: 570, top: 170, width: 460, height: 460, borderRadius: '50%', border: `6px solid ${GRN}`, background: 'rgba(12,194,129,0.10)' }} />
        <div style={{ position: 'absolute', left: 890, top: 170, width: 460, height: 460, borderRadius: '50%', border: `6px solid ${AMB}`, background: 'rgba(245,159,10,0.10)' }} />
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}><path d="M960 235 A230 230 0 0 1 960 565 A230 230 0 0 1 960 235" fill={`rgba(239,67,67,${0.12 + 0.3 * fl})`} /></svg>
        <Say x={720} y={340} center start={4} size={44} color="#087a54" weight={900}>A tiles</Say>
        <Say x={720} y={388} center start={4} size={44} color="#087a54" weight={900}>touch</Say>
        <Say x={720} y={445} center start={14} size={80} color="#087a54" weight={900}>12</Say>
        <Say x={1200} y={340} center start={4} size={44} color="#9a5c00" weight={900}>C tiles</Say>
        <Say x={1200} y={388} center start={4} size={44} color="#9a5c00" weight={900}>touch</Say>
        <Say x={1200} y={445} center start={14} size={80} color="#9a5c00" weight={900}>12</Say>
        <Say x={960} y={410} center start={T(2, 0.9)} size={80} color={ERR} weight={900}>2</Say>
        <Say x={960} y={655} center start={T(0, 0.7)} end={T(1, 0)} size={52} color={ERR}>taken away twice</Say>
      </div>
      <div style={{ position: 'absolute', inset: 0, opacity: rowO }}>
        <BlockBox cx={blocks[0]} cy={y} l="A" o={1 - swap} />
        <BlockBox cx={blocks[1]} cy={y} l="C" o={1 - swap} />
        <BlockBox cx={blocks[0]} cy={y} l="C" o={swap} />
        <BlockBox cx={blocks[1]} cy={y} l="A" o={swap} />
        <Say x={1500} y={260} start={T(1, 0.3)} end={T(2, 0)} size={56} color={VIO}>2 ways</Say>
        {gaps.map((g, k) => <SlotBox key={k} x={g} y={y} o={ease(f, T(1, 0.62 + 0.05 * k), 10) * (1 - ease(f, T(2, 0.12 + 0.1 * k), 6))} color={VIO} />)}
        <Say x={960} y={620} center start={T(1, 0.82)} end={T(2, 0)} size={56} color={GRN}>3 gaps</Say>
        {gaps.map((g, k) => <Tile key={k} cx={g} cy={y - (1 - ease(f, T(2, 0.12 + 0.1 * k), 14)) * 220} l="B" o={ease(f, T(2, 0.12 + 0.1 * k), 14)} />)}
      </div>
      <Eq x={1560} y={200} center start={T(2, 0.65)} tex="2 \times 1 = 2" size={72} />
    </Bg>
  );
};

// ---------- sol2-total ----------
const Total2: SceneComponent = ({ scene }) => {
  const T = (i: number, t = 0) => at(scene, i, t);
  return (
    <Bg>
      <Terms
        y={250}
        size={100}
        items={[
          { tex: '60', start: T(0, 0.04) }, { tex: '-', start: T(0, 0.2) }, { tex: '12', start: T(0, 0.2) }, { tex: '-', start: T(0, 0.36) }, { tex: '12', start: T(0, 0.36) },
          { tex: '+', start: T(0, 0.52) }, { tex: '2', start: T(0, 0.52) }, { tex: '=', start: T(0, 0.6) }, { tex: '38', start: T(0, 0.87), color: C.green },
        ]}
      />
      <Chime at={T(0, 0.99)} volume={0.2} />
      <Card x={300} y={470} w={1320} start={T(1, 0.5)} color={GRN} style={{ fontSize: 54, fontWeight: 800, textAlign: 'center', lineHeight: 1.3 }}>
        Few pieces after gluing? Count the bad rows.
      </Card>
    </Bg>
  );
};

// ---------- traps ----------
const Chip: React.FC<{ a: number; b: number; text: string }> = ({ a, b, text }) => {
  const f = useCurrentFrame();
  const o = ease(f, a, 10) * (1 - ease(f, b, 8));
  if (o < 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: 0, width: 1920, top: 118, display: 'flex', justifyContent: 'center', opacity: o }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 18, background: C.card, border: `6px solid ${ERR}`, borderRadius: 28, padding: '8px 34px', fontSize: 62, fontWeight: 900, color: ERR }}>
        <MarkIcon ok={false} size={54} start={a} />
        {text}
      </div>
    </div>
  );
};
const TY = 500;
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t = 0) => at(scene, i, t);
  const w = (i: number) => ({ a: T(i, 0), b: i === 4 ? 1e9 : T(i + 1, 0) });
  const lift = ease(f, T(3, 0.55), 18);
  const bx = 520;
  const bin = ease(f, T(3, 0.05), 12);
  const bounce = (t0: number, gx: number) => {
    const p = arc(f, t0, 34);
    return { x: lerp(gx - 120, gx, p < 0.5 ? p * 2 : 1) , y: p < 0.5 ? lerp(260, TY - 110, p * 2) : TY - 110 - Math.sin(Math.PI * (p - 0.5) * 2) * 90, o: p > 0 && p < 1 ? 1 : 0 };
  };
  const b1 = bounce(T(4, 0.2), GX[1]);
  const b2 = bounce(T(4, 0.38), GX[3]);
  return (
    <Bg>
      <Chip {...w(0)} text="Choice D · 60" />
      <Chip {...w(1)} text="Choice E · 210" />
      <Chip {...w(2)} text="Choice A · 30" />
      <Chip a={T(3, 0)} b={T(4, 0)} text="Choice A · 30" />
      <Chip {...w(4)} text="Choice C · 42" />
      {/* D */}
      <Vis a={T(0, 0.05)} b={T(1, 0)}>
        <FRow cx={960} cy={440} l="BAACBCB" s={100} start={T(0, 0.35)} stag={3} bars={ease(f, T(0, 0.65), 10)} />
        <Eq x={960} y={250} center start={T(0, 0.45)} tex="6 \times 10 = 60" size={76} />
        <Say x={960} y={560} center start={T(0, 0.75)} size={50} color={ERR}>A tiles touch, and it never checks</Say>
      </Vis>
      {/* E */}
      <Vis a={T(1, 0.05)} b={T(2, 0)}>
        <FRow cx={960} cy={440} l="AACBBCB" s={100} start={T(1, 0.3)} stag={3} bars={ease(f, T(1, 0.6), 10)} />
        <Tag x={960} y={260} center start={T(1, 0.2)} size={56} color={ERR}>210 = every row</Tag>
        <Say x={960} y={560} center start={T(1, 0.5)} size={50} color={ERR}>all rows, no rule</Say>
      </Vis>
      {/* A: three lanes of rows */}
      <Vis a={T(2, 0.05)} b={T(4, 0)}>
        <FRow cx={bx} cy={400} l="ACAC" s={80} start={T(2, 0.05)} />
        <FRow cx={960} cy={400} l="CACA" s={80} start={T(2, 0.2)} />
        <FRow cx={1400} cy={400} l="ACCA" s={80} start={T(2, 0.35)} bars={ease(f, T(3, 0.5), 10)} ok={ease(f, T(3, 0.85), 8)} />
        {[bx, 960, 1400].map((x, i) => <Say key={i} x={x} y={470} center start={T(2, 0.3 + 0.15 * i)} size={52} color={VIO}>× 10</Say>)}
        <Eq x={960} y={250} center start={T(2, 0.78)} tex="3 \times 10 = 30" size={72} />
        <Tile cx={1400 - 45 * 0} cy={290 - (1 - lift) * 120} s={70} l="B" o={lift} />
        {lift > 0.5 && <LockIcon x={1400} y={240} size={46} />}
      </Vis>
      <Vis a={T(3, 0.02)} b={T(4, 0)}>
        <div style={{ position: 'absolute', left: 300, top: 600, width: 1320, height: 150, borderRadius: 26, border: `5px dashed ${GREY}`, background: 'rgba(138,145,160,0.1)', opacity: bin }} />
        <Say x={320} y={555} start={T(3, 0.05)} size={40} color={GREY}>thrown out</Say>
        <FRow cx={620} cy={680} l="CAAC" s={64} start={T(3, 0.1)} />
        <FRow cx={960} cy={680} l="AACC" s={64} start={T(3, 0.2)} />
        <FRow cx={1300} cy={680} l="CCAA" s={64} start={T(3, 0.3)} />
      </Vis>
      {/* C */}
      <Vis a={T(4, 0.05)}>
        <OpenRow y={TY} letters="AACC" slots={[{ g: 2, kind: 'lock', at: T(4, 0.1) }, { g: 4, kind: 'lock', at: T(4, 0.1) }]} bs={[{ g: 2, at: T(4, 0.1) }, { g: 4, at: T(4, 0.1) }]} />
        {b1.o > 0 && <Tile cx={b1.x} cy={b1.y} s={110} l="B" />}
        {b2.o > 0 && <Tile cx={b2.x} cy={b2.y} s={110} l="B" />}
        <Eq x={960} y={250} center start={T(4, 0.5)} tex="2 \times 10 + 2 \times 6 + 2 \times \textcolor{#ef4343}{5} = 42" size={60} />
        <Say x={960} y={325} center start={T(4, 0.72)} size={52} color={C.green}>only 3 are open</Say>
      </Vis>
    </Bg>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t = 0) => at(scene, i, t);
  const d = T(0, 0.45);
  return (
    <Bg>
      <Card x={120} y={130} w={1680} start={T(1, 0)} style={{ fontSize: 46, fontWeight: 600, lineHeight: 1.3, padding: '20px 36px' }}><Prompt b={4} /></Card>
      <Piles y={470} b={4} drop={d} />
      <Say x={480} y={535} center start={T(0, 0.3)} size={50} color={GRN}>2 A tiles</Say>
      <Say x={960} y={535} center start={T(0, 0.3)} end={d} size={50} color={VIO}>3 B tiles</Say>
      <Say x={960} y={535} center start={d + 6} size={50} color={VIO}>4 B tiles</Say>
      <Say x={1440} y={535} center start={T(0, 0.3)} size={50} color={AMB}>2 C tiles</Say>
      {f < 0 && null}
    </Bg>
  );
};

// ---------- variant-answer ----------
const rowFrom = (letters: string, bGaps: number[]) => {
  let out = '';
  for (let g = 1; g <= 5; g++) {
    if (bGaps.includes(g)) out += 'B';
    if (g <= 4) out += letters[g - 1];
  }
  return out;
};
const StepRow: React.FC<{ letters: string; locks: number[]; cands: number[]; steps: number[]; at0: number; every: number; from?: number }> = ({ letters, locks, cands, steps, at0, every, from }) => {
  const f = useCurrentFrame();
  const idx = Math.min(steps.length - 1, Math.max(-1, Math.floor((f - at0) / every)));
  const cur = idx < 0 ? from ?? steps[0] : steps[idx];
  const bGaps = [1, 2, 3, 4, 5].filter((g) => (locks.includes(g) || cands.includes(g)) && g !== cur);
  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      <OpenRow letters={letters} slots={[...[1, 2, 3, 4, 5].map((g) => ({ g, kind: (locks.includes(g) ? 'lock' : g === cur ? 'x' : 'open') as 'lock' | 'x' | 'open', at: 0 }))]} bs={bGaps.map((g) => ({ g, at: -100 }))} />
      <FRow cx={960} cy={575} l={rowFrom(letters, bGaps)} s={56} />
    </div>
  );
};
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t = 0) => at(scene, i, t);
  const o2 = ease(f, T(2, 0), 8) * (1 - ease(f, T(3, 0), 8));
  const o3 = ease(f, T(3, 0), 8) * (1 - ease(f, T(4, 0), 8));
  const o4 = ease(f, T(4, 0), 8) * (1 - ease(f, T(5, 0), 8));
  return (
    <Bg>
      <Vis a={T(0, 0)} b={T(1, 0.0)}>
        <OpenRow letters="ACAC" slots={[1, 2, 3, 4, 5].map((g) => ({ g, kind: 'open' as const, at: T(0, 0.5) }))} />
      </Vis>
      <Vis a={T(1, 0)} b={T(2, 0)}>
        <OpenRow letters="ACAC" slots={[{ g: 4, kind: 'x', at: T(1, 0.62) }]} bs={[{ g: 1, at: T(1, 0.3) }, { g: 2, at: T(1, 0.38) }, { g: 3, at: T(1, 0.46) }, { g: 5, at: T(1, 0.54) }]} />
        <Say x={960} y={560} center start={T(1, 0.72)} size={56} color={VIO}>4 full, 1 empty</Say>
      </Vis>
      <div style={{ position: 'absolute', inset: 0, opacity: o2 }}>
        <StepRow letters="ACAC" locks={[]} cands={[1, 2, 3, 4, 5]} steps={[1, 2, 3, 4, 5]} at0={T(2, 0.1)} every={Math.round(scene.lines[2].frames * 0.11)} from={4} />
        <Eq x={960} y={160} center start={T(2, 0.78)} tex="2 \times 5 = 10" size={72} />
      </div>
      <div style={{ position: 'absolute', inset: 0, opacity: o3 }}>
        <StepRow letters="ACCA" locks={[3]} cands={[1, 2, 4, 5]} steps={[1, 2, 4, 5]} at0={T(3, 0.1)} every={Math.round(scene.lines[3].frames * 0.13)} from={4} />
        <Eq x={960} y={160} center start={T(3, 0.78)} tex="2 \times 4 = 8" size={72} />
      </div>
      <div style={{ position: 'absolute', inset: 0, opacity: o4 }}>
        <StepRow letters="AACC" locks={[2, 4]} cands={[1, 3, 5]} steps={[1, 3, 5]} at0={T(4, 0.1)} every={Math.round(scene.lines[4].frames * 0.16)} from={5} />
        <Eq x={960} y={160} center start={T(4, 0.8)} tex="2 \times 3 = 6" size={72} />
      </div>
      <Vis a={T(5, 0)}>
        <Terms items={[{ tex: '10', start: T(5, 0.08) }, { tex: '+', start: T(5, 0.2) }, { tex: '8', start: T(5, 0.2) }, { tex: '+', start: T(5, 0.32) }, { tex: '6', start: T(5, 0.32) }, { tex: '=', start: T(5, 0.42) }, { tex: '24', start: T(5, 0.86), color: C.green }]} y={230} size={110} x={-130} />
        <Answer x={1560} y={330} value="24" start={T(5, 0.99)} chime={CHIME} />
      </Vis>
      <Board m={-1} />
    </Bg>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const T = (i: number, t = 0) => at(scene, i, t);
  return (
    <Bg>
      <Vis b={T(1, 0)}>
        <OpenRow letters="ACAC" slots={[1, 2, 3, 4, 5].map((g) => ({ g, kind: 'open' as const, at: 4 }))} bs={[{ g: 1, at: T(0, 0.3) }, { g: 2, at: T(0, 0.5) }, { g: 3, at: T(0, 0.7) }]} />
        <Say x={960} y={560} center start={T(0, 0.3)} size={52} color={VIO}>line up the rest, drop B into the gaps</Say>
      </Vis>
      <Vis a={T(1, 0)}>
        <OpenRow letters="AACC" slots={[{ g: 2, kind: 'lock', at: T(1, 0.5) }, { g: 4, kind: 'lock', at: T(1, 0.6) }]} bs={[{ g: 2, at: T(1, 0.45) }, { g: 4, at: T(1, 0.55) }]} brk={[{ i: 0, at: T(1, 0.15), ok: T(1, 0.5) }, { i: 2, at: T(1, 0.2), ok: T(1, 0.6) }]} />
        <Say x={960} y={560} center start={T(1, 0.35)} size={52} color={ERR}>each touching pair = a gap that MUST be filled</Say>
      </Vis>
      <SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />
    </Bg>
  );
};

// ---------- wiring ----------
const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-rows': SolRows,
  'sol1-none': SolNone,
  'sol1-one': SolOne,
  'sol1-two': SolTwo,
  'sol1-total': SolTotal,
  'sol2-loose': Loose,
  'sol2-glue': Glue,
  'sol2-both': Both,
  'sol2-total': Total2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null);

// ---------- thumbnail: the seven tiles jumbled, two fanned rows ----------
const TC: Record<string, [string, string, string]> = { A: ['rgba(12,194,129,0.22)', '#0cc281', '#087a54'], B: ['rgba(123,97,255,0.2)', '#7b61ff', '#5238e0'], C: ['rgba(245,159,10,0.32)', '#f59f0a', '#7a4700'] };
export const Thumb: React.FC = () => {
  const s = 130;
  const rows: [string, number, number][] = [['AACB', 50, 150], ['BCB', 125, 340]];
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a">Keep</span>, <span key="b">Them</span>, <span key="c" style={{ color: ERR }}>Apart</span>]}>
      <svg viewBox="0 0 680 600" style={{ width: '100%', height: '100%' }}>
        {rows.map(([str, x0, y0], r) =>
          str.split('').map((ch, j) => {
            const [bg, bd, fg] = TC[ch];
            const rot = [-5, 3, -2, 5, 4, -4, 2][(r === 0 ? 0 : 4) + j];
            const cx = x0 + j * 150 + s / 2;
            const cy = y0 + s / 2 + (j % 2) * 8;
            return (
              <g key={`${r}${j}`} transform={`rotate(${rot} ${cx} ${cy})`}>
                <rect x={cx - s / 2} y={cy - s / 2} width={s} height={s} rx={28} fill={bg} stroke={bd} strokeWidth={6} />
                <text x={cx} y={cy + 4} textAnchor="middle" dominantBaseline="central" fontSize={88} fontWeight={900} fill={fg}>{ch}</text>
              </g>
            );
          }),
        )}
      </svg>
    </ThumbFrame>
  );
};
void GRN;
void Brk;
void Mark;
