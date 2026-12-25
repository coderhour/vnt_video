import { Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { NUNITO } from '../../lib/fonts';
import { Tex } from '../../lib/Tex';
import { Answer, Choices, Confetti, Mark, Pill, Text } from '../../lib/ui';
import { SignOff } from '../../lib/Brand';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-five-primes-biggest-member';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const cue = (scene: Scene, i: number, t = 0) => at(scene, i, t);
const BIG = C.violet; // the big prime
const SMALL = C.primary; // the four small ones

// ---------- building blocks ----------

const Eq: React.FC<{ x: number; y: number; tex: string; start: number; size?: number; color?: string; opacity?: number }> = ({ x, y, tex, start, size = 56, color = C.ink, opacity = 1 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: (s.opacity as number) * opacity }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; style?: React.CSSProperties; children?: React.ReactNode }> = ({ x, y, w, h, style, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, background: C.card, borderRadius: 28, boxShadow: '0 8px 28px rgba(30,40,80,0.07)', ...style }}>{children}</div>
);

/** A round token with a number or "?". */
const Tok: React.FC<{ v: string; size?: number; color?: string; scale?: number; ring?: string; style?: React.CSSProperties }> = ({ v, size = 110, color = SMALL, scale = 1, ring, style }) => (
  <div style={{ width: size, height: size, borderRadius: '50%', background: color, color: '#fff', fontFamily: NUNITO, fontWeight: 900, fontSize: size * 0.5, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${scale})`, opacity: Math.min(1, scale), boxShadow: ring ? `0 0 0 8px ${ring}` : '0 6px 18px rgba(30,40,80,0.15)', flex: 'none', ...style }}>{v}</div>
);

/** A prime tile: rounded square; state red = crossed out. */
const Tile: React.FC<{ v: string; color?: string; size?: number; scale?: number; bad?: number; style?: React.CSSProperties }> = ({ v, color = SMALL, size = 100, scale = 1, bad = 0, style }) => (
  <div style={{ width: size, height: size, borderRadius: 22, background: C.card, border: `5px solid ${bad > 0 ? C.red : color}`, color: bad > 0 ? C.red : color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.56, fontWeight: 900, fontFamily: NUNITO, position: 'relative', transform: `scale(${scale})`, opacity: Math.min(1, scale) * (1 - 0.4 * bad), boxShadow: '0 4px 14px rgba(30,40,80,0.07)', flex: 'none', ...style }}>
    {v}
    {bad > 0 && (
      <svg width={size} height={size} style={{ position: 'absolute', left: -5, top: -5 }}>
        <line x1={size * 0.14} y1={size * 0.14} x2={size * 0.14 + size * 0.72 * bad} y2={size * 0.14 + size * 0.72 * bad} stroke={C.red} strokeWidth={9} strokeLinecap="round" />
        <line x1={size * 0.86} y1={size * 0.14} x2={size * 0.86 - size * 0.72 * bad} y2={size * 0.14 + size * 0.72 * bad} stroke={C.red} strokeWidth={9} strokeLinecap="round" />
      </svg>
    )}
  </div>
);

const Plus: React.FC<{ size?: number; style?: React.CSSProperties }> = ({ size = 64, style }) => (
  <div style={{ fontSize: size, fontWeight: 900, color: C.muted, fontFamily: NUNITO, flex: 'none', ...style }}>+</div>
);

/** The bar of length 50: one violet part and four equal green parts. `v` = violet share of the bar. */
const BAR_X = 260;
const BAR_W = 1400;
const Bar: React.FC<{ y: number; v: number; start: number }> = ({ y, v, start }) => {
  const GAP = 10;
  const wv = (BAR_W - 4 * GAP) * v;
  const wg = (BAR_W - 4 * GAP - wv) / 4;
  const f = useCurrentFrame();
  return (
    <div style={fadeUp(f, start)}>
      <div style={{ position: 'absolute', left: BAR_X, top: y - 86, width: BAR_W, textAlign: 'center', fontSize: 52, fontWeight: 900, color: C.ink }}>50</div>
      <div style={{ position: 'absolute', left: BAR_X, top: y - 14, width: BAR_W, height: 8, background: C.muted, borderRadius: 4 }} />
      <div style={{ position: 'absolute', left: BAR_X, top: y, display: 'flex', gap: GAP }}>
        {range(4).map((i) => <div key={i} style={{ width: wg, height: 120, borderRadius: 18, background: SMALL }} />)}
        <div style={{ width: wv, height: 120, borderRadius: 18, background: BIG }} />
      </div>
    </div>
  );
};

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const grow = ease(f, cue(scene, 0, 0.6), 24);
  return (
    <>
      <Text x={960} y={130} w={1600} size={80} weight={900} align="center" style={fadeUp(f, 0)}>Five primes. One total.</Text>
      <div style={{ position: 'absolute', left: 120, top: 330, width: 1680, height: 340, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 36 }}>
        {range(5).map((i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 36 }}>
            <Tok v="?" size={i === 4 ? 140 + 170 * grow : 140 - 14 * grow} color={i === 4 ? BIG : SMALL} scale={pop(f, 4 + i * 4, fps)} />
            {i < 4 && <Plus />}
          </div>
        ))}
      </div>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const ring = ease(f, cue(scene, 2, 0.5), 10);
  return (
    <>
      <div style={{ position: 'absolute', left: 160, top: 150, width: 1600, background: C.card, borderRadius: 32, padding: '40px 60px', fontSize: 58, fontWeight: 600, lineHeight: 1.5, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
        Five <Mark on={cue(scene, 1, 0.2)}>different prime numbers</Mark> add up to <span style={{ whiteSpace: 'nowrap' }}><Tex tex="50" size={62} />.</span>{' '}
        <Mark on={cue(scene, 2, 0.1)}>What is the largest prime that can be one of the five?</Mark>
      </div>
      <div style={{ position: 'absolute', left: 160, top: 470, display: 'flex', alignItems: 'center', gap: 34, ...fadeUp(f, cue(scene, 1, 0.5)) }}>
        {range(5).map((i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 34 }}>
            <Tok v="?" size={110} color={i === 4 ? BIG : SMALL} ring={i === 4 && ring > 0 ? `rgba(123,97,255,${0.35 * ring})` : undefined} />
            {i < 4 && <Plus />}
          </div>
        ))}
        <Tex tex="= 50" size={72} />
      </div>
      <Choices x={160} y={680} items={[19, 23, 29, 31, 37].map((c) => <Tex key={c} tex={String(c)} size={60} />)} start={(i) => cue(scene, 3, 0.1 + i * 0.16)} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const PR = [2, 3, 5, 7, 11];
  const bad = ease(f, cue(scene, 1, 0.55), 10);
  return (
    <>
      <div style={{ position: 'absolute', left: 160, top: 150, display: 'flex', gap: 22, alignItems: 'center' }}>
        {PR.map((p, i) => <Tile key={p} v={String(p)} scale={pop(f, cue(scene, 0, 0.1 + i * 0.09), fps)} />)}
        <div style={{ fontSize: 64, fontWeight: 900, color: C.muted, ...fadeUp(f, cue(scene, 0, 0.7)) }}>…</div>
      </div>
      <div style={{ position: 'absolute', left: 160, top: 330, display: 'flex', gap: 22, alignItems: 'center', ...fadeUp(f, cue(scene, 1, 0.1)) }}>
        <Tile v="7" />
        <Tile v="7" bad={bad} />
        <div style={{ marginLeft: 20, fontSize: 48, fontWeight: 800, color: C.red, opacity: bad }}>no prime twice</div>
      </div>
      <Bar y={620} v={0.2} start={cue(scene, 2, 0.1)} />
      <Text x={BAR_X} y={770} w={1400} size={48} weight={800} color={C.muted} style={fadeUp(f, cue(scene, 2, 0.5))}>
        one as big as possible
      </Text>
    </>
  );
};

const makePause = (seconds: number, body: React.ReactNode, showChoices = true): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Card x={110} y={140} w={1000} h={400} style={fadeUp(f, 0)}>
        <div style={{ position: 'absolute', left: 54, right: 54, top: 50, fontSize: 56, fontWeight: 700, lineHeight: 1.5 }}>{body}</div>
      </Card>
      {showChoices && <Choices x={110} y={620} items={[19, 23, 29, 31, 37].map((c) => <Tex key={c} tex={String(c)} size={56} />)} start={() => 0} />}
      <Countdown scene={scene} seconds={seconds} x={1500} y={440} tick={TICK} />
    </>
  );
};

// ---- Solution 1 ----

const Small: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const v = 0.2 + 0.4 * ease(f, cue(scene, 0, 0.45), 40);
  const bad = ease(f, cue(scene, 3, 0.2), 10);
  return (
    <>
      <Bar y={230} v={v} start={2} />
      <Eq x={160} y={420} start={cue(scene, 1, 0.5)} size={64} tex="2 + 3 + 5 + 7 = 17" />
      <Eq x={160} y={540} start={cue(scene, 2, 0.45)} size={64} tex="50 - 17 = 33" />
      <div style={{ position: 'absolute', left: 1000, top: 540, display: 'flex', alignItems: 'center', gap: 24 }}>
        <div style={{ position: 'relative', ...fadeUp(f, cue(scene, 3, 0.05)) }}>
          <Tex tex="33 = 3 \times 11" size={60} />
          <div style={{ position: 'absolute', left: '100%', top: 0, marginLeft: 24, whiteSpace: 'nowrap', fontSize: 48, fontWeight: 900, color: C.red, opacity: bad }}>not prime</div>
        </div>
      </div>
      <div style={{ position: 'absolute', left: 1340, top: 660, transform: `scale(${pop(f, cue(scene, 3, 0.7), fps)})`, opacity: Math.min(1, pop(f, cue(scene, 3, 0.7), fps)) }}>
        <Tok v="31" size={150} color={BIG} />
      </div>
    </>
  );
};

const Test: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const X = (v: number) => 200 + (v - 15) * 95;
  const outLine = 1 - ease(f, cue(scene, 4, 0.05), 8);
  const l3 = cue(scene, 3, 0);
  const tilesAt = cue(scene, 4, 0.1);
  return (
    <>
      <Eq x={160} y={150} start={cue(scene, 0, 0.1)} size={60} tex="50 - 31 = 19" />
      <Text x={760} y={158} w={1040} size={48} weight={800} color={C.violet} style={fadeUp(f, cue(scene, 0, 0.5))}>four different primes = 19 ?</Text>
      <div style={{ position: 'absolute', left: 160, top: 265, display: 'flex', alignItems: 'center', gap: 16, ...fadeUp(f, cue(scene, 1, 0.1)) }}>
        {[2, 3, 5, 7].map((p) => <Tile key={p} v={String(p)} size={84} />)}
        <Tex tex="= 17" size={60} color={C.green} />
      </div>
      <Text x={820} y={280} w={1000} size={48} weight={800} color={C.muted} style={fadeUp(f, cue(scene, 1, 0.55))}>any other four include 11 or more</Text>
      <Eq x={160} y={385} start={cue(scene, 2, 0.4)} size={60} tex="2 + 3 + 5 + 11 = 21" />

      <div style={{ opacity: outLine }}>
        <div style={{ position: 'absolute', left: X(21), top: 540, width: 1500 - X(21), height: 90, borderRadius: 18, background: C.primarySoft, opacity: ease(f, l3 + 18, 12) }} />
        <div style={{ position: 'absolute', left: X(21) + 30, top: 480, fontSize: 48, fontWeight: 900, color: C.green, opacity: ease(f, l3 + 18, 12) }}>21 or more →</div>
        <div style={{ position: 'absolute', left: 160, top: 583, width: 1340, height: 8, borderRadius: 4, background: C.muted, opacity: ease(f, l3, 8) }} />
        {[17, 19, 21].map((v) => (
          <div key={v} style={{ position: 'absolute', left: X(v) - 40, top: 640, width: 80, textAlign: 'center', fontSize: 48, fontWeight: 900, color: v === 19 ? C.red : C.ink, opacity: ease(f, v === 17 ? l3 + 2 : v === 21 ? l3 + 18 : l3 + 34, 8) }}>{v}</div>
        ))}
        <div style={{ position: 'absolute', left: X(17) - 22, top: 565, width: 44, height: 44, borderRadius: '50%', background: C.green, transform: `scale(${pop(f, l3 + 2, fps)})` }} />
        <div style={{ position: 'absolute', left: X(19) - 22, top: 565, width: 44, height: 44, borderRadius: '50%', border: `6px solid ${C.red}`, background: C.card, transform: `scale(${pop(f, l3 + 34, fps)})`, boxSizing: 'border-box' }} />
        <Text x={160} y={540} w={700} size={44} weight={800} color={C.muted} style={{ ...fadeUp(f, l3 + 2), top: 480 }}>sums four primes can make</Text>
        <div style={{ position: 'absolute', left: 900, top: 740, background: C.red, color: '#fff', borderRadius: 28, padding: '10px 34px', fontSize: 48, fontWeight: 900, whiteSpace: 'nowrap', ...fadeUp(f, cue(scene, 3, 0.75)) }}>19 is skipped, so 31 is out</div>
      </div>

      <div style={{ position: 'absolute', left: 160, top: 540, display: 'flex', alignItems: 'center', gap: 22, opacity: f >= tilesAt ? 1 : 0 }}>
        {[2, 3, 5, 11].map((p, i) => <Tile key={p} v={String(p)} scale={pop(f, tilesAt + i * 4, fps)} />)}
        <Tex tex="= 21" size={64} color={C.green} />
        <div style={{ marginLeft: 20, opacity: Math.min(1, pop(f, tilesAt + 18, fps)), display: 'flex', alignItems: 'center', gap: 22 }}>
          <Plus />
          {f < cue(scene, 5, 0.2) ? <Tok v="?" size={120} color={BIG} scale={pop(f, tilesAt + 18, fps)} /> : <Tok v="29" size={130} color={BIG} scale={pop(f, cue(scene, 5, 0.2), fps)} />}
          <div style={{ opacity: ease(f, cue(scene, 6, 0.3), 10) }}><Tex tex="= 50" size={64} color={C.green} /></div>
        </div>
      </div>
      <Answer x={1640} y={500} value="C" chime={CHIME} start={cue(scene, 5, 0.95)} />
      <Confetti x={1640} y={500} start={cue(scene, 5, 0.95)} seed={5} />
      <Eq x={160} y={700} start={cue(scene, 6, 0.3)} size={60} color={C.green} tex="2 + 3 + 5 + 11 + 29 = 50 \;\checkmark" />
    </>
  );
};

// ---- Solution 2 ----

const Second: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const PR = [2, 3, 5, 7, 11];
  const turn = ease(f, cue(scene, 1, 0.6), 10);
  const lit = f >= cue(scene, 1, 0.3);
  return (
    <>
      <div style={{ position: 'absolute', left: 160, top: 150, display: 'flex', gap: 22, alignItems: 'center' }}>
        {PR.map((p, i) => (
          <div key={p} style={{ textAlign: 'center', transform: `scale(${pop(f, cue(scene, 0, 0.05 + i * 0.07), fps)})` }}>
            <Tile v={String(p)} size={90} color={p === 2 ? C.amber : SMALL} />
            <div style={{ fontSize: 36, fontWeight: 800, color: p === 2 ? C.amber : C.muted, opacity: ease(f, cue(scene, 0, p === 2 ? 0.35 : 0.65), 8) }}>{p === 2 ? 'even' : 'odd'}</div>
          </div>
        ))}
        <div style={{ fontSize: 56, fontWeight: 900, color: C.muted, ...fadeUp(f, cue(scene, 0, 0.8)) }}>…</div>
      </div>
      <div style={{ position: 'absolute', left: 160, top: 315, display: 'flex', alignItems: 'center', gap: 28, ...fadeUp(f, cue(scene, 1, 0.1)) }}>
        {range(5).map((i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 28 }}>
            <Tok v={i === 0 && turn > 0.5 ? '2' : 'odd'} size={100} color={i === 0 && turn > 0.5 ? C.amber : SMALL} style={{ fontSize: i === 0 && turn > 0.5 ? 56 : 34 }} />
            {i < 4 && <Plus size={52} />}
          </div>
        ))}
        <Tex tex="= 50" size={60} />
      </div>
      <Text x={160} y={445} w={1500} size={44} weight={800} color={C.red} style={{ opacity: lit ? 1 - turn : 0 }}>five odds make an odd total, but 50 is even</Text>
      <Eq x={160} y={445} start={cue(scene, 2, 0.4)} size={60} tex="50 - 2 = 48" />
      <Eq x={160} y={535} start={cue(scene, 3, 0.4)} size={60} tex="48 - 31 = 17" />
      <Eq x={760} y={535} start={cue(scene, 3, 0.8)} size={60} tex="3 + 5 + 7 = 15" />
      <Eq x={160} y={625} start={cue(scene, 4, 0.1)} size={60} tex="3 + 5 + 11 = 19" />
      <div style={{ position: 'absolute', left: 900, top: 625, display: 'flex', gap: 18, ...fadeUp(f, cue(scene, 4, 0.35)) }}>
        {[15, 17, 19].map((v) => <Tile key={v} v={String(v)} size={90} color={v === 17 ? C.red : C.green} bad={v === 17 ? ease(f, cue(scene, 4, 0.7), 10) : 0} />)}
      </div>
      <Eq x={160} y={720} start={cue(scene, 5, 0.15)} size={60} color={C.green} tex="48 - 29 = 19 \;\checkmark" />
      <div style={{ position: 'absolute', left: 900, top: 735, background: BIG, color: '#fff', borderRadius: 28, padding: '10px 30px', fontSize: 44, fontWeight: 900, whiteSpace: 'nowrap', ...fadeUp(f, cue(scene, 6, 0.5)) }}>odd count + even total → a 2</div>
    </>
  );
};

// ---- traps ----

type Trap = { letter: string; n: string; l1: number; l2: number; r1: React.ReactNode; r2: React.ReactNode };
const T = (tex: string, size = 48, color?: string) => <Tex tex={tex} size={size} color={color} />;
const TRAPS: Trap[] = [
  { letter: 'A', n: '19', l1: 0, l2: 2, r1: T('2 + 5 + 7 + 17 + 19 = 50', 48), r2: <span style={{ color: C.red }}>fits, not the largest</span> },
  { letter: 'B', n: '23', l1: 1, l2: 2, r1: T('2 + 3 + 5 + 17 + 23 = 50', 48), r2: <span style={{ color: C.red }}>fits, not the largest</span> },
  { letter: 'D', n: '31', l1: 3, l2: 4, r1: T('31 + ? = 50'), r2: T('2 + 3 + 7 + \\textcolor{#ef4343}{\\cancel{7}} = 19', 48) },
  { letter: 'E', n: '37', l1: 5, l2: 5, r1: T('50 - 37 = 13'), r2: T('13 < 17', 48, C.red) },
];

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const strike = ease(f, cue(scene, 4, 0.7), 10);
  return (
    <>
      {TRAPS.map((c, i) => {
        const x = 100 + (i % 2) * 900;
        const y = 140 + Math.floor(i / 2) * 365;
        const shown = f >= cue(scene, c.l1, 0.1);
        return (
          <div key={c.letter} style={{ position: 'absolute', left: x, top: y, width: 820, height: 340, background: C.card, borderRadius: 28, border: `6px solid ${shown ? C.red : 'transparent'}`, boxShadow: '0 8px 24px rgba(30,40,80,0.07)', ...fadeUp(f, 4 + i * 4, 12) }}>
            <div style={{ position: 'absolute', left: 30, top: 24, display: 'flex', alignItems: 'center', gap: 20 }}>
              <span style={{ fontSize: 48, fontWeight: 800, color: C.muted }}>{c.letter}</span>
              <Tex tex={c.n} size={76} color={shown ? C.red : C.ink} />
            </div>
            <div style={{ position: 'absolute', left: 30, top: 130, whiteSpace: 'nowrap', fontSize: 44, fontWeight: 800, ...fadeUp(f, cue(scene, c.l1, 0.3)) }}>{c.r1}</div>
            <div style={{ position: 'absolute', left: 30, top: 210, whiteSpace: 'nowrap', fontSize: 44, fontWeight: 800, ...fadeUp(f, cue(scene, c.l2, c.l1 === c.l2 ? 0.7 : 0.2)) }}>{c.r2}</div>
            {c.letter === 'D' && f >= cue(scene, 4, 0.2) && (
              <div style={{ position: 'absolute', left: 520, top: 222, fontSize: 40, fontWeight: 800, color: C.red, opacity: strike }}>7 used twice</div>
            )}
          </div>
        );
      })}
    </>
  );
};

// ---- variant ----

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Pill x={120} y={150} color={C.violet} style={fadeUp(f, cue(scene, 0, 0.2))}>Your turn!</Pill>
      <div style={{ position: 'absolute', left: 120, top: 270, width: 1600, fontSize: 60, fontWeight: 800, lineHeight: 1.5 }}>
        <div style={fadeUp(f, cue(scene, 0, 0.3))}>Five different primes add up to <Tex tex="62" size={64} />.</div>
        <div style={fadeUp(f, cue(scene, 1, 0.05))}>Largest prime that can be one of them?</div>
      </div>
      <div style={{ position: 'absolute', left: 120, top: 560, display: 'flex', alignItems: 'center', gap: 34, ...fadeUp(f, cue(scene, 1, 0.3)) }}>
        {range(5).map((i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 34 }}>
            <Tok v="?" size={110} color={i === 4 ? BIG : SMALL} />
            {i < 4 && <Plus />}
          </div>
        ))}
        <Tex tex="= 62" size={72} />
      </div>
    </>
  );
};

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s0 = ease(f, cue(scene, 0, 0.8), 10);
  const s1 = ease(f, cue(scene, 1, 0.7), 10);
  const tilesAt = cue(scene, 2, 0.15);
  return (
    <>
      <div style={{ position: 'absolute', left: 160, top: 150, display: 'flex', alignItems: 'center', gap: 40, whiteSpace: 'nowrap' }}>
        <div style={{ position: 'relative', ...fadeUp(f, cue(scene, 0, 0.1)) }}>
          <Tex tex="62 - 17 = 45" size={64} color={s0 > 0 ? C.red : C.ink} />
        </div>
        <div style={{ position: 'relative', ...fadeUp(f, cue(scene, 0, 0.5)) }}>
          <Tex tex="= 5 \times 9" size={64} color={s0 > 0 ? C.red : C.ink} />
        </div>
        <div style={{ fontSize: 48, fontWeight: 900, color: C.red, opacity: s0 }}>not prime</div>
      </div>
      <div style={{ position: 'absolute', left: 160, top: 290, display: 'flex', alignItems: 'center', gap: 40, whiteSpace: 'nowrap' }}>
        <div style={{ position: 'relative', ...fadeUp(f, cue(scene, 1, 0.1)) }}>
          <Tex tex="62 - 43 = 19" size={64} color={s1 > 0 ? C.red : C.ink} />
        </div>
        <div style={{ fontSize: 48, fontWeight: 900, color: C.red, opacity: s1 }}>four primes can't make 19</div>
      </div>
      <div style={{ position: 'absolute', left: 160, top: 450, display: 'flex', alignItems: 'center', gap: 22 }}>
        {[2, 3, 5, 11].map((p, i) => <Tile key={p} v={String(p)} scale={pop(f, tilesAt + i * 4, fps)} />)}
        <div style={{ opacity: ease(f, tilesAt + 18, 10) }}><Tex tex="= 21" size={64} color={C.green} /></div>
        <div style={{ marginLeft: 20, display: 'flex', alignItems: 'center', gap: 22, opacity: Math.min(1, pop(f, tilesAt + 22, fps)) }}>
          <Plus />
          {f < cue(scene, 3, 0.2) ? <Tok v="?" size={120} color={BIG} scale={pop(f, tilesAt + 22, fps)} /> : <Tok v="41" size={130} color={BIG} scale={pop(f, cue(scene, 3, 0.2), fps)} />}
          <div style={{ opacity: ease(f, cue(scene, 3, 0.6), 10) }}><Tex tex="= 62" size={64} color={C.green} /></div>
        </div>
      </div>
      <Confetti x={1650} y={420} start={cue(scene, 3, 0.2)} seed={9} />
      <Sequence from={cue(scene, 3, 0.95)} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const v = 0.2 + 0.4 * ease(f, cue(scene, 0, 0.3), 45);
  const X = (n: number) => 200 + (n - 15) * 95;
  const l1 = cue(scene, 1, 0);
  const out = 1 - ease(f, cue(scene, 2, 0.1), 8);
  return (
    <div style={{ opacity: out }}>
      <Text x={160} y={140} w={1600} size={56} weight={900} color={C.primary} style={fadeUp(f, 4)}>Fixed total: small others, one big prime</Text>
      <Bar y={300} v={v} start={6} />
      <div style={{ position: 'absolute', left: X(21), top: 590, width: 1500 - X(21), height: 90, borderRadius: 18, background: C.primarySoft, opacity: ease(f, l1 + 24, 12) }} />
      <div style={{ position: 'absolute', left: 160, top: 633, width: 1340, height: 8, borderRadius: 4, background: C.muted, opacity: ease(f, l1, 8) }} />
      <div style={{ position: 'absolute', left: X(17) - 22, top: 615, width: 44, height: 44, borderRadius: '50%', background: C.green, transform: `scale(${pop(f, l1 + 4, fps)})` }} />
      {[17, 21].map((n) => (
        <div key={n} style={{ position: 'absolute', left: X(n) - 40, top: 690, width: 80, textAlign: 'center', fontSize: 48, fontWeight: 900, opacity: ease(f, n === 17 ? l1 + 4 : l1 + 24, 8) }}>{n}</div>
      ))}
      <div style={{ position: 'absolute', left: X(21) + 30, top: 535, fontSize: 48, fontWeight: 900, color: C.green, opacity: ease(f, l1 + 24, 12) }}>21 or more →</div>
    </div>
  );
};

const RecapScene: SceneComponent = (p) => {
  const signAt = cue(p.scene, 2, 0.1);
  return (
    <>
      <Recap {...p} />
      <SignOff start={signAt} text="Keep hunting for big primes!" />
      <Confetti x={960} y={380} start={signAt + 4} seed={3} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(5, <>Five different primes add up to <span style={{ whiteSpace: 'nowrap' }}><Tex tex="50" size={60} />.</span> What is the largest prime that can be one of the five?</>),
  'sol1-small': Small,
  'sol1-test': Test,
  sol2: Second,
  traps: Traps,
  variant: Variant,
  try2: makePause(5, <>Five different primes add up to <span style={{ whiteSpace: 'nowrap' }}><Tex tex="62" size={60} />.</span> What is the largest prime that can be one of them?</>, false),
  'variant-answer': VariantAnswer,
  recap: RecapScene,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`2026-12-24-five-primes-biggest-member-thumb`): five "?" tokens, one much bigger, "= 50". No prime tiles, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Push It', <span style={{ color: C.red }}>Higher</span>]}>
    <div style={{ position: 'relative', width: 620, height: 560 }}>
      <div style={{ position: 'absolute', left: -30, right: -30, top: 70, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10 }}>
        {range(4).map((i) => <Tok key={i} v="?" size={96} />)}
        <Tok v="?" size={210} color={BIG} />
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 330, textAlign: 'center', fontSize: 170, fontWeight: 900, color: C.ink, lineHeight: 1 }}>= 50</div>
    </div>
  </ThumbFrame>
);
