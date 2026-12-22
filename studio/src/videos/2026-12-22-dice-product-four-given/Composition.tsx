import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Mark, Text } from '../../lib/ui';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-22-dice-product-four-given';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const ODD = '#9aa3ad';
const TWO = '#7b61ff';
const FOUR = '#0cc281';
const FAIL = '#ef4343';
const KEEP = '#0cc281';
const HI = '#fff0a8';
const DARKRED = '#c62828';

// ---------- dice ----------
const PIPS: Record<number, number[][]> = {
  1: [[1, 1]],
  2: [[0, 0], [2, 2]],
  3: [[0, 0], [1, 1], [2, 2]],
  4: [[0, 0], [2, 0], [0, 2], [2, 2]],
  5: [[0, 0], [2, 0], [1, 1], [0, 2], [2, 2]],
  6: [[0, 0], [2, 0], [0, 1], [2, 1], [0, 2], [2, 2]],
};
const Die: React.FC<{ v: number; size?: number; x?: number; y?: number; ring?: string; style?: React.CSSProperties }> = ({ v, size = 170, x, y, ring, style }) => {
  const pad = size * 0.2;
  const cell = (size - pad * 2) / 2;
  const pr = size * 0.085;
  return (
    <div style={{ position: x === undefined ? 'relative' : 'absolute', left: x, top: y, width: size, height: size, flexShrink: 0, background: '#fff', borderRadius: size * 0.2, border: `3px solid ${ring ?? '#333'}`, boxSizing: 'border-box', boxShadow: '0 5px 14px rgba(30,40,80,0.16)', ...style }}>
      {PIPS[v].map(([a, b], i) => (
        <div key={i} style={{ position: 'absolute', left: pad + a * cell - pr, top: pad + b * cell - pr, width: pr * 2, height: pr * 2, borderRadius: '50%', background: '#333' }} />
      ))}
    </div>
  );
};

// ---------- small UI ----------
const TX: React.FC<{ x: number; y: number; at: number; tex: string; size?: number; color?: string; out?: number; style?: React.CSSProperties }> = ({ x, y, at: a, tex, size = 56, color, out, style }) => {
  const f = useCurrentFrame();
  const o = out === undefined ? 1 : 1 - ease(f, out, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...fadeUp(f, a, 12), opacity: ease(f, a, 12) * o, ...style }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};
const LB: React.FC<{ x: number; y: number; at: number; size?: number; color?: string; w?: number; align?: 'left' | 'center'; weight?: number; out?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, at: a, size = 40, color = C.muted, w = 700, align = 'left', weight = 800, out, style, children }) => {
  const f = useCurrentFrame();
  const o = out === undefined ? 1 : 1 - ease(f, out, 10);
  return <Text x={x} y={y} w={w} size={size} weight={weight} color={color} align={align} style={{ whiteSpace: 'nowrap', ...fadeUp(f, a, 12), opacity: ease(f, a, 12) * o, ...style }}>{children}</Text>;
};
const Chip: React.FC<{ x: number; y: number; w: number; h?: number; at: number; out?: number; bg?: string; color?: string; border?: string; size?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ x, y, w, h = 80, at: a, out, bg = C.violet, color = '#fff', border, size = 40, children, style }) => {
  const f = useCurrentFrame();
  if (f < a) return null;
  const s = pop(f, a);
  const o = out === undefined ? 1 : 1 - ease(f, out, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, textAlign: 'center', background: bg, color, borderRadius: 28, fontSize: size, fontWeight: 900, border: border ? `5px solid ${border}` : undefined, boxSizing: 'border-box', transform: `scale(${Math.min(1.06, s)})`, whiteSpace: 'nowrap', opacity: o, ...style }}>
      {children}
    </div>
  );
};
const Chime: React.FC<{ at: number }> = ({ at: a }) => (
  <Sequence from={a} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const KIND: Record<string, { bg: string; l: string }> = {
  O: { bg: ODD, l: 'O' },
  T: { bg: TWO, l: 'T' },
  F: { bg: FOUR, l: 'F' },
  N: { bg: '#7e8aa0', l: 'not 4' },
};
const Slot: React.FC<{ x: number; y: number; kind: string; size?: number; at: number; out?: number }> = ({ x, y, kind, size = 150, at: a, out }) => {
  const f = useCurrentFrame();
  const k = KIND[kind];
  const o = ease(f, a, 10) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: size, height: size, borderRadius: size * 0.22, background: k.bg, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: k.l.length > 1 ? size * 0.27 : size * 0.54, fontWeight: 900, opacity: o, boxShadow: '0 5px 14px rgba(30,40,80,0.16)', whiteSpace: 'nowrap' }}>
      {k.l}
    </div>
  );
};

const CH_TEX = ['\\dfrac{91}{216}', '\\dfrac{1}{2}', '\\dfrac{2}{3}', '\\dfrac{91}{135}', '\\dfrac{3}{4}'];
const ChoiceRow: React.FC<{ x: number; y: number; w?: number; h?: number; gap?: number; start: (i: number) => number; hl?: number; hlAt?: number; hlFn?: (f: number) => number; size?: number }> = ({ x, y, w = 330, h = 120, gap = 20, start, hl, hlAt = 0, hlFn, size = 50 }) => {
  const f = useCurrentFrame();
  const cur = hlFn ? hlFn(f) : hl !== undefined && f >= hlAt ? hl : -1;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap }}>
      {CH_TEX.map((c, i) => {
        const on = cur === i;
        return (
          <div key={i} style={{ ...fadeUp(f, start(i), 10), width: w, height: h, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14, background: on ? C.green : C.card, color: on ? '#fff' : C.ink, borderRadius: 22, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: on ? 'scale(1.07)' : undefined }}>
            <span style={{ color: on ? '#fff' : C.muted, fontSize: 38, fontWeight: 800 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={size} />
          </div>
        );
      })}
    </div>
  );
};

// a horizontal bar of parts: each part {w, color, tex/label, at}
const BAR_X = 260;
const BAR_W = 1400;
const Bar: React.FC<{ y: number; h?: number; parts: { x: number; w: number; color: string; label: string; at: number; fg?: string }[]; size?: number }> = ({ y, h = 100, parts, size = 54 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {parts.map((p, i) => (
        <div key={i} style={{ position: 'absolute', left: BAR_X + p.x, top: y, width: p.w, height: h, background: p.color, borderRadius: 22, boxSizing: 'border-box', border: '4px solid #fff', display: 'flex', alignItems: 'center', justifyContent: 'center', color: p.fg ?? '#fff', fontSize: size, fontWeight: 900, opacity: ease(f, p.at, 10), whiteSpace: 'nowrap', boxShadow: '0 4px 12px rgba(30,40,80,0.1)' }}>
          {p.label}
        </div>
      ))}
    </>
  );
};

// A tag pill
const Tag: React.FC<{ x: number; y: number; w: number; at: number; bg: string; size?: number; children: React.ReactNode }> = ({ x, y, w, at: a, bg, size = 40, children }) => (
  <Chip x={x} y={y} w={w} h={64} at={a} bg={bg} size={size} style={{ borderRadius: 999 }}>{children}</Chip>
);

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  const faces = [2, 3, 6];
  const cx = [660, 960, 1260];
  return (
    <>
      {faces.map((v, i) => <Die key={i} v={v} size={170} x={cx[i] - 85} y={295} />)}
      <Text x={810} y={330} w={100} size={90} weight={900} color={C.muted} align="center">×</Text>
      <Text x={1110} y={330} w={100} size={90} weight={900} color={C.muted} align="center">×</Text>
      <Text x={1430} y={325} w={300} size={90} weight={900}>= 36</Text>
      <Chip x={1380} y={440} w={440} h={74} at={L(0, 0.55)} bg={FOUR} size={40}>multiple of 4 ✓</Chip>
      <Chip x={1260} y={100} w={620} h={145} at={L(0, 0.7)} bg={C.violet} size={46}>
        <span>5 out of 8 rolls</span>
        <Tex tex="=\dfrac{5}{8}" size={52} color="#fff" />
      </Chip>
      <div style={{ position: 'absolute', left: 540, top: 255, width: 840, height: 250, border: `6px dashed ${FAIL}`, borderRadius: 36, boxSizing: 'border-box', opacity: ease(f, L(1, 0.1), 10) }} />
      <LB x={540} y={175} at={L(1, 0.1)} size={62} color={FAIL} weight={900} w={700}>4? none here!</LB>
    </>
  );
};

const Question: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  const P: React.FC<{ line: number; children: React.ReactNode }> = ({ line, children }) => {
    const on = f >= L(line, 0) && f < L(line + 1, 0);
    return <div style={{ ...fadeUp(f, 6 + line * 3), background: on ? HI : 'transparent', borderRadius: 14, padding: '0 14px', margin: '0 -14px' }}>{children}</div>;
  };
  const hlFn = (fr: number) => {
    if (fr >= L(3, 0) && fr < L(3, 0.38)) return 0;
    if (fr >= L(3, 0.38) && fr < L(3, 0.7)) return 1;
    if (fr >= L(3, 0.7) && fr < L(4, 0)) return 2;
    if (fr >= L(4, 0) && fr < L(4, 0.55)) return 3;
    if (fr >= L(4, 0.55) && fr < L(5, 0)) return 4;
    return -1;
  };
  return (
    <>
      <div style={{ position: 'absolute', left: 80, top: 110, width: 1760, height: 400, background: C.card, borderRadius: 28, boxShadow: '0 6px 20px rgba(30,40,80,0.08)', boxSizing: 'border-box', padding: '36px 50px', display: 'flex', flexDirection: 'column', gap: 26, fontSize: 48, fontWeight: 700, lineHeight: 1.3, opacity: ease(f, 4, 10) }}>
        <div style={{ width: 1400 }}>
          <P line={0}>Three fair six-sided dice are rolled.</P>
          <div style={{ height: 22 }} />
          <P line={1}>The product of the three numbers is a multiple of 4.</P>
          <div style={{ height: 22 }} />
          <P line={2}><Mark on={L(2, 0.0)}>Given</Mark> that, what is the probability that at least one die shows a 4?</P>
        </div>
      </div>
      {[0, 1, 2].map((i) => <Die key={i} v={[2, 3, 6][i]} size={96} x={1640} y={140 + i * 112} style={{ opacity: ease(f, 8 + i * 3, 10) }} />)}
      <ChoiceRow x={80} y={560} w={338} h={130} gap={17.5} start={(i) => 12 + i * 3} hlFn={hlFn} size={46} />
      <Chip x={760} y={730} w={400} h={90} at={L(5, 0.2)} bg={C.violetSoft} color="#5b3fe0" border={C.violet} size={50}>Hi!</Chip>
    </>
  );
};

const Asked: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  return (
    <>
      <TX x={560} y={110} at={L(0, 0.1)} tex="6 \times 6 \times 6 = 216 \text{ rolls}" size={62} />
      <Bar y={250} h={100} parts={[{ x: 0, w: BAR_W, color: '#8d94d6', label: '216 rolls', at: L(0, 0.25) }]} />
      <Text x={260} y={400} w={1400} size={50} weight={800} style={fadeUp(f, L(1, 0.0))}>
        <Mark on={L(1, 0.2)}>Given</Mark> that the product is a multiple of 4, …
      </Text>
      <Chip x={260} y={500} w={900} h={90} at={L(1, 0.5)} bg={KEEP} size={46}>keep: product is a multiple of 4</Chip>
      <div style={{ position: 'absolute', left: 260, top: 650, width: 640, height: 130, border: `6px dashed ${C.violet}`, borderRadius: 28, background: C.violetSoft, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 50, fontWeight: 900, color: '#5b3fe0', ...fadeUp(f, L(2, 0.25)) }}>kept = ?</div>
      <div style={{ position: 'absolute', left: 960, top: 650, width: 700, height: 130, border: `6px dashed ${FOUR}`, borderRadius: 28, background: C.primarySoft, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 50, fontWeight: 900, color: '#0a8c5e', ...fadeUp(f, L(2, 0.6)) }}>kept with a 4 = ?</div>
    </>
  );
};

const makePause = (prompt: string[], showChoices: boolean): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      {prompt.map((p, i) => (
        <Text key={i} x={120} y={150 + i * 100} w={1050} size={54} weight={800} style={fadeUp(f, 6 + i * 8)}>{p}</Text>
      ))}
      {showChoices && <ChoiceRow x={100} y={700} w={330} h={120} gap={20} start={() => 24} size={46} />}
      <Countdown scene={scene} seconds={5} x={1500} y={430} tick={TICK} />
    </>
  );
};

// ---------- solution 1 ----------
const SolTypes: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  const rowX = (i: number) => 440 + i * 180;
  const binOf = (v: number) => (v % 2 === 1 ? 0 : v === 4 ? 2 : 1);
  const dest = (v: number): [number, number] => {
    if (binOf(v) === 0) return [340 + ((v - 1) / 2) * 160, 540];
    if (binOf(v) === 1) return [930 + (v === 2 ? 0 : 1) * 160, 540];
    return [1380, 540];
  };
  const moveAt = (v: number) => (binOf(v) === 0 ? L(1, 0.35 + ((v - 1) / 2) * 0.12) : binOf(v) === 1 ? L(2, 0.05 + (v === 2 ? 0 : 0.12)) : L(3, 0.15));
  const ringOf = (v: number) => [ODD, TWO, FOUR][binOf(v)];
  return (
    <>
      <TX x={260} y={100} at={L(0, 0.1)} tex="4 = 2 \times 2" size={64} />
      <LB x={720} y={118} at={L(0, 0.5)} size={46} color={C.ink} w={1100}>need at least two factors of 2</LB>
      {/* bins */}
      <div style={{ position: 'absolute', left: 310, top: 440, width: 520, height: 380, borderRadius: 30, background: 'rgba(154,163,173,0.15)', border: `5px solid ${ODD}`, boxSizing: 'border-box', opacity: ease(f, L(1, 0.0), 10) }} />
      <div style={{ position: 'absolute', left: 900, top: 440, width: 380, height: 380, borderRadius: 30, background: C.violetSoft, border: `5px solid ${TWO}`, boxSizing: 'border-box', opacity: ease(f, L(2, 0.0), 10) }} />
      <div style={{ position: 'absolute', left: 1350, top: 440, width: 260, height: 380, borderRadius: 30, background: C.primarySoft, border: `5px solid ${FOUR}`, boxSizing: 'border-box', opacity: ease(f, L(3, 0.0), 10) }} />
      <Tag x={410} y={450} w={320} at={L(1, 0.1)} bg={ODD}>0 twos</Tag>
      <LB x={570} y={710} at={L(1, 0.7)} size={40} color="#6b7480" w={500} align="center">0 factors of 2</LB>
      <Tag x={960} y={450} w={260} at={L(2, 0.1)} bg={TWO}>one 2</Tag>
      <LB x={1090} y={700} at={L(2, 0.35)} size={36} color="#5b3fe0" w={380} align="center">one factor of 2</LB>
      <TX x={950} y={745} at={L(2, 0.75)} tex="6 = 2 \times 3" size={52} color="#5b3fe0" />
      <Tag x={1370} y={450} w={220} at={L(3, 0.1)} bg={FOUR}>2 × 2</Tag>
      <LB x={1480} y={700} at={L(3, 0.5)} size={36} color="#0a8c5e" w={260} align="center">two factors</LB>
      {range(6).map((i) => {
        const v = i + 1;
        const t = moveAt(v);
        const p = ease(f, t, 18);
        const [dx, dy] = dest(v);
        const x0 = rowX(i);
        const y0 = 210;
        const y = y0 + (dy - y0) * p;
        const yy = v === 2 || v === 6 ? y + (v === 6 ? 0 : 0) : y;
        return <Die key={v} v={v} size={140} x={x0 + (dx - x0) * p} y={yy} ring={p > 0.9 ? ringOf(v) : '#333'} style={{ ...fadeUp(f, 6 + i * 3, 10), borderWidth: p > 0.9 ? 6 : 3 }} />;
      })}
    </>
  );
};

const SolFail: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  const tPos = f < L(2, 0.15) ? -1 : f < L(3, 0.14) ? 0 : f < L(3, 0.26) ? 1 : 2;
  const xs = [220, 430, 640];
  return (
    <>
      <Chip x={220} y={140} w={1480} h={90} at={L(0, 0.1)} bg={C.violetSoft} color="#5b3fe0" border={C.violet} size={46}>count the rolls that FAIL: fewer than two 2s in total</Chip>
      {xs.map((x, k) => <Slot key={k} x={x} y={250} kind={tPos === k ? 'T' : 'O'} at={L(1, 0.05 + k * 0.05)} />)}
      <TX x={1000} y={235} at={L(1, 0.45)} tex="3 \times 3 \times 3 = 27" size={60} color={FAIL} />
      <LB x={1000} y={335} at={L(1, 0.6)} size={40} w={700}>all odd: 0 twos</LB>
      {/* idx3 chips */}
      <Chip x={220} y={440} w={170} h={70} at={L(3, 0.3)} bg={C.violet} size={42}>×3</Chip>
      <Chip x={410} y={440} w={230} h={70} at={L(3, 0.55)} bg={TWO} size={42}>2 ways</Chip>
      <Chip x={660} y={440} w={230} h={70} at={L(3, 0.8)} bg={ODD} size={42}>3 × 3</Chip>
      <TX x={1000} y={420} at={L(4, 0.2)} tex="3 \times 2 \times 9 = 54" size={60} color={FAIL} />
      <LB x={1000} y={520} at={L(4, 0.35)} size={40} w={700}>one 2 or 6, two odd</LB>
      <TX x={1000} y={600} at={L(5, 0.35)} tex="27 + 54 = 81" size={72} color={FAIL} />
      <Chip x={1560} y={605} w={260} h={80} at={L(5, 0.7)} bg={FAIL} size={46}>81 fail</Chip>
      <div style={{ position: 'absolute', left: 220, top: 600, display: 'flex', gap: 22, opacity: ease(f, L(1, 0.2), 10) }}>
        {[['O', ODD, 'odd: 1 3 5'], ['T', TWO, '2 or 6']].map(([k, c, t]) => (
          <div key={k} style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: 38, fontWeight: 800, color: C.ink }}>
            <span style={{ width: 54, height: 54, borderRadius: 14, background: c, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 34, fontWeight: 900 }}>{k}</span>
            {t}
          </div>
        ))}
      </div>
    </>
  );
};

const SolKeep: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  const wR = (BAR_W * 81) / 216;
  const split = ease(f, L(0, 0.3), 16);
  return (
    <>
      <Bar y={200} h={110} parts={[{ x: 0, w: BAR_W, color: '#8d94d6', label: '216', at: 0 }]} />
      {f >= L(0, 0.3) && (
        <div style={{ position: 'absolute', left: 0, top: 0, opacity: split }}>
          <Bar y={200} h={110} parts={[
            { x: 0, w: wR, color: FAIL, label: '81', at: L(0, 0.3) },
            { x: wR, w: BAR_W - wR, color: KEEP, label: '135', at: L(0, 0.3) },
          ]} />
        </div>
      )}
      <LB x={BAR_X} y={325} at={L(0, 0.45)} size={40} color={FAIL} w={500}>fail</LB>
      <LB x={BAR_X + wR + 30} y={325} at={L(0, 0.55)} size={40} color="#0a8c5e" w={500}>kept</LB>
      <TX x={560} y={420} at={L(0, 0.45)} tex="216 - 81 = 135" size={72} />
      <TX x={500} y={580} at={L(1, 0.35)} tex="\dfrac{135}{216} = \dfrac{5}{8}" size={72} />
      <Chip x={1150} y={595} w={300} h={80} at={L(1, 0.75)} bg={C.violet} size={42}>our hook ✓</Chip>
    </>
  );
};

const SolFours: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  const upOut = L(3, 0.0);
  const wG = 1000;
  const w91 = (wG * 91) / 135;
  return (
    <>
      <Chip x={220} y={140} w={1480} h={90} at={L(0, 0.15)} bg={C.violetSoft} color="#5b3fe0" border={C.violet} size={46} out={upOut}>at least one 4: count the opposite first</Chip>
      {[0, 1, 2].map((k) => <Slot key={k} x={220 + k * 210} y={250} kind="N" at={L(1, 0.05 + k * 0.05)} out={upOut} />)}
      <TX x={1000} y={255} at={L(1, 0.5)} tex="5 \times 5 \times 5 = 125" size={64} out={upOut} />
      <TX x={1000} y={420} at={L(2, 0.5)} tex="216 - 125 = 91" size={64} color={FOUR} out={upOut} />
      {/* idx3: 91 block inside the 135 block */}
      <div style={{ position: 'absolute', left: 300, top: 250, width: wG, height: 150, borderRadius: 26, background: 'rgba(33,196,93,0.28)', border: `5px solid ${KEEP}`, boxSizing: 'border-box', opacity: ease(f, L(3, 0.05), 10) }} />
      <div style={{ position: 'absolute', left: 308, top: 258, width: w91 - 12, height: 134, borderRadius: 20, background: FOUR, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900, opacity: ease(f, L(3, 0.25), 10) }}>91</div>
      <LB x={300} y={415} at={L(3, 0.1)} size={40} color="#0a8c5e" w={700}>kept: 135</LB>
      <LB x={310} y={460} at={L(3, 0.35)} size={40} color={C.ink} w={700}>the 91 have a 4</LB>
      <Die v={4} size={150} x={1400} y={250} ring={FOUR} style={{ opacity: ease(f, L(3, 0.3), 10), borderWidth: 6 }} />
      <Chip x={1330} y={430} w={500} h={80} at={L(3, 0.55)} bg={FOUR} size={42}>4 = 2 × 2 ✓ always kept</Chip>
      <TX x={560} y={520} at={L(4, 0.72)} tex="P = \dfrac{91}{135}" size={72} color={C.green} />
      <div style={{ opacity: ease(f, L(4, 0.0), 10) }}>
        <ChoiceRow x={100} y={720} w={330} h={120} gap={20} start={() => L(4, 0.0)} hl={3} hlAt={L(4, 0.97)} size={42} />
      </div>
      <Chime at={L(4, 0.97)} />
    </>
  );
};

// ---------- solution 2 ----------
const Sol2: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  const w1 = (BAR_W * 91) / 135;
  const w2 = BAR_W - w1;
  const facesOut = L(4, 0.0);
  const oPos = f < L(4, 0.5) ? 2 : f < L(4, 0.68) ? 1 : 0;
  const slotY = 420;
  const sx = [260, 420, 580];
  const slotsAt = L(4, 0.1);
  const mid = f >= L(6, 0.0);
  const kinds3 = mid ? ['T', 'T', 'T'] : sx.map((_, k) => (k === oPos ? 'O' : 'T'));
  const eqOut = L(8, 0.0);
  return (
    <>
      <Bar y={170} h={100} parts={[{ x: 0, w: BAR_W, color: KEEP, label: '135 kept', at: 0 }]} />
      {f >= L(1, 0.2) && (
        <div style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, L(1, 0.2), 14) }}>
          <Bar y={170} h={100} parts={[{ x: 0, w: w1, color: FOUR, label: '91', at: L(1, 0.2) }]} />
        </div>
      )}
      {f >= L(2, 0.2) && (
        <div style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, L(2, 0.2), 14) }}>
          <Bar y={170} h={100} parts={[{ x: w1, w: w2, color: TWO, label: f >= L(7, 0.55) ? '44' : '?', at: L(2, 0.2) }]} />
        </div>
      )}
      <LB x={BAR_X} y={280} at={L(1, 0.3)} size={40} color="#0a8c5e" w={700}>pile one: has a 4</LB>
      <LB x={BAR_X + w1 - 20} y={280} at={L(2, 0.35)} size={36} color="#5b3fe0" w={600}>pile two: no 4,</LB>
      <LB x={BAR_X + w1 - 20} y={322} at={L(2, 0.5)} size={36} color="#5b3fe0" w={600}>still a multiple of 4</LB>
      {/* faces available */}
      {[1, 2, 3, 5, 6].map((v, i) => (
        <Die key={v} v={v} size={110} x={300 + i * 150} y={430} ring={v % 2 === 1 ? ODD : TWO} style={{ ...fadeUp(f, L(3, 0.1 + i * 0.06), 10), opacity: ease(f, L(3, 0.1 + i * 0.06), 10) * (1 - ease(f, facesOut, 10)), borderWidth: 6 }} />
      ))}
      <TX x={300} y={570} at={L(3, 0.6)} tex="\text{need} \geq 2 \text{ of } \{2, 6\}" size={54} out={facesOut} />
      {/* slots */}
      {sx.map((x, k) => <Slot key={k} x={x} y={slotY} size={130} kind={kinds3[k]} at={slotsAt} out={eqOut} />)}
      <LB x={260} y={565} at={L(4, 0.3)} size={38} color={C.ink} w={600} out={eqOut}>the O sits in 3 spots</LB>
      <TX x={960} y={420} at={L(5, 0.3)} tex="3 \times 2 \times 2 \times 3 = 36" size={58} out={eqOut} />
      <TX x={960} y={560} at={L(6, 0.4)} tex="2 \times 2 \times 2 = 8" size={58} out={eqOut} />
      <TX x={960} y={690} at={L(7, 0.35)} tex="36 + 8 = 44" size={64} color="#5b3fe0" out={eqOut} />
      <TX x={560} y={395} at={L(8, 0.25)} tex="91 + 44 = 135 \checkmark" size={64} color={C.green} />
      <TX x={680} y={495} at={L(8, 0.6)} tex="P = \dfrac{91}{135}" size={64} />
      <div style={{ position: 'absolute', left: 360, top: 690, width: 1200, height: 140, background: C.card, borderRadius: 28, boxShadow: '0 6px 20px rgba(30,40,80,0.1)', boxSizing: 'border-box', padding: '16px 34px', fontSize: 40, fontWeight: 800, lineHeight: 1.3, ...fadeUp(f, L(9, 0.2)) }}>
        <div>good rolls easy to sort → <span style={{ color: '#5b3fe0' }}>two piles</span></div>
        <div>failing rolls simpler → <span style={{ color: '#0a8c5e' }}>complement</span></div>
      </div>
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ x: number; y: number; w: number; h: number; at: number; letter: string; tex: string; children?: React.ReactNode }> = ({ x, y, w, h, at: a, letter, tex, children }) => {
  const f = useCurrentFrame();
  if (f < a) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, background: C.card, borderRadius: 30, boxShadow: '0 8px 26px rgba(30,40,80,0.1)', ...fadeUp(f, a, 12) }}>
      <div style={{ position: 'absolute', left: 28, top: 30, display: 'flex', alignItems: 'center', gap: 20, height: 100 }}>
        <span style={{ width: 62, height: 62, borderRadius: 18, background: C.line, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 40, fontWeight: 900 }}>{letter}</span>
        <span style={{ position: 'relative', display: 'inline-block', padding: '0 14px', color: C.muted }}>
          <Tex tex={tex.replace('dfrac','tfrac')} size={52} />
          <span style={{ position: 'absolute', left: 0, right: 0, top: '50%', height: 8, background: FAIL, borderRadius: 4, transform: `rotate(-14deg) scaleX(${ease(f, a + 10, 10)})` }} />
          <span style={{ position: 'absolute', left: 0, right: 0, top: '50%', height: 8, background: FAIL, borderRadius: 4, transform: `rotate(14deg) scaleX(${ease(f, a + 14, 10)})` }} />
        </span>
      </div>
      {children}
    </div>
  );
};

const Traps: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  return (
    <>
      <TrapCard x={50} y={150} w={880} h={255} at={L(0, 0.02)} letter="A" tex="\dfrac{91}{216}">
        <TX x={470} y={44} at={L(0, 0.55)} tex="\text{vs}\;\; \dfrac{91}{135}" size={52} color={C.green} />
        <LB x={30} y={150} at={L(1, 0.1)} size={42} color={FAIL} w={820}>÷ all 216, forgot <i>given</i></LB>
        <LB x={30} y={200} at={L(1, 0.55)} size={38} color={C.ink} w={820}>we only keep 135</LB>
      </TrapCard>
      <TrapCard x={50} y={425} w={880} h={200} at={L(6, 0.02)} letter="B" tex="\dfrac{1}{2}">
        <LB x={28} y={140} at={L(6, 0.35)} size={40} color={FAIL} w={300}>coin flip?</LB>
        <TX x={300} y={125} at={L(7, 0.3)} tex="135 \div 2 = 67.5 < 91" size={50} color={DARKRED} />
      </TrapCard>
      <TrapCard x={50} y={635} w={880} h={205} at={L(8, 0.02)} letter="E" tex="\dfrac{3}{4}">
        <Chip x={28} y={134} w={240} h={60} at={L(8, 0.6)} bg={FAIL} size={42}>too big</Chip>
        <TX x={210} y={52} at={L(9, 0.3)} tex="\tfrac{3}{4} \times 135 = 101.25 > 91" size={44} color={DARKRED} />
      </TrapCard>
      <TrapCard x={960} y={150} w={910} h={690} at={L(2, 0.02)} letter="C" tex="\dfrac{2}{3}">
        <TX x={30} y={150} at={L(2, 0.25)} tex="\dfrac{2}{3} = \dfrac{90}{135}" size={58} />
        <LB x={30} y={300} at={L(3, 0.1)} size={38} color="#5b3fe0" w={380}>exactly one 4</LB>
        <TX x={400} y={285} at={L(3, 0.55)} tex="3 \times 5 \times 5 = 75" size={54} />
        <LB x={30} y={410} at={L(4, 0.1)} size={38} color="#5b3fe0" w={380}>exactly two 4s</LB>
        <TX x={400} y={395} at={L(4, 0.55)} tex="3 \times 5 = 15" size={54} />
        <TX x={400} y={490} at={L(5, 0.25)} tex="75 + 15 = 90" size={60} color={DARKRED} />
        <div style={{ position: 'absolute', left: 30, top: 575, display: 'flex', gap: 16, opacity: ease(f, L(5, 0.6), 8), transform: `scale(${Math.min(1.05, 0.5 + 0.5 * pop(f, L(5, 0.6)))})`, transformOrigin: 'left center' }}>
          {[0, 1, 2].map((i) => <Die key={i} v={4} size={110} ring={FAIL} style={{ borderWidth: 7 }} />)}
        </div>
        <LB x={420} y={595} at={L(5, 0.72)} size={44} color={FAIL} w={470} weight={900}>missed: +1 → 91</LB>
      </TrapCard>
    </>
  );
};

// ---------- variant ----------
const VariantQ: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  return (
    <>
      <Text x={260} y={110} w={1400} size={60} weight={900} color={C.violet} style={fadeUp(f, 6)}>Your turn: two dice</Text>
      <Die v={2} size={170} x={595} y={295} style={fadeUp(f, L(0, 0.1))} />
      <Text x={960} y={330} w={100} size={90} weight={900} color={C.muted} align="center" style={fadeUp(f, L(0, 0.3))}>×</Text>
      <Die v={6} size={170} x={1155} y={295} style={fadeUp(f, L(0, 0.2))} />
      <Text x={960} y={560} w={1500} size={50} weight={800} align="center" style={fadeUp(f, L(1, 0.05))}>
        <Mark on={L(1, 0.15)}>Given</Mark> that the product is a multiple of 4,
      </Text>
      <Text x={960} y={640} w={1500} size={50} weight={800} align="center" style={fadeUp(f, L(1, 0.3))}>what is the chance at least one die shows a 4?</Text>
    </>
  );
};

const VariantA: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  const GX = 300;
  const GY = 150;
  const CELL = 80;
  const cls = (r: number, c: number): 'oo' | 'ot' | 'keep' => {
    const a = r % 2 === 1 ? 0 : r === 4 ? 2 : 1;
    const b = c % 2 === 1 ? 0 : c === 4 ? 2 : 1;
    if (a === 0 && b === 0) return 'oo';
    if ((a === 0 && b === 1) || (a === 1 && b === 0)) return 'ot';
    return 'keep';
  };
  const fill = (r: number, c: number) => {
    const k = cls(r, c);
    if (k === 'oo') return f >= L(0, 0.15) ? FAIL : '#e9ecf3';
    if (k === 'ot') return f >= L(1, 0.3) ? FAIL : '#e9ecf3';
    return f >= L(2, 0.35) ? KEEP : '#e9ecf3';
  };
  const ringO = ease(f, L(3, 0.2), 12);
  return (
    <>
      {range(6).map((i) => (
        <div key={`h${i}`}>
          <div style={{ position: 'absolute', left: GX + i * CELL, top: GY - 54, width: CELL, textAlign: 'center', fontSize: 42, fontWeight: 900, color: C.muted }}>{i + 1}</div>
          <div style={{ position: 'absolute', left: GX - 60, top: GY + i * CELL + 16, width: 50, textAlign: 'center', fontSize: 42, fontWeight: 900, color: C.muted }}>{i + 1}</div>
        </div>
      ))}
      {range(36).map((n) => {
        const r = Math.floor(n / 6) + 1;
        const c = (n % 6) + 1;
        return <div key={n} style={{ position: 'absolute', left: GX + (c - 1) * CELL + 3, top: GY + (r - 1) * CELL + 3, width: CELL - 6, height: CELL - 6, borderRadius: 14, background: fill(r, c), opacity: ease(f, 2 + n * 0.4, 8) }} />;
      })}
      <div style={{ position: 'absolute', left: GX - 3, top: GY + 3 * CELL - 3, width: 6 * CELL + 6, height: CELL + 6, border: '7px solid #333', borderRadius: 18, boxSizing: 'border-box', opacity: ringO }} />
      <div style={{ position: 'absolute', left: GX + 3 * CELL - 3, top: GY - 3, width: CELL + 6, height: 6 * CELL + 6, border: '7px solid #333', borderRadius: 18, boxSizing: 'border-box', opacity: ringO }} />
      <LB x={GX - 60} y={GY + 6 * CELL + 20} at={L(0, 0.0)} size={34} color={C.muted} w={700}>rows = die 1, columns = die 2</LB>
      <TX x={1000} y={120} at={L(0, 0.35)} tex="3 \times 3 = 9" size={54} color={FAIL} />
      <TX x={1000} y={215} at={L(1, 0.4)} tex="2 \times 2 \times 3 = 12" size={54} color={FAIL} />
      <TX x={1000} y={310} at={L(2, 0.15)} tex="9 + 12 = 21" size={54} color={FAIL} />
      <TX x={1000} y={405} at={L(2, 0.5)} tex="36 - 21 = 15 \text{ kept}" size={54} color={FOUR} />
      <TX x={1000} y={500} at={L(3, 0.35)} tex="36 - 25 = 11" size={54} color={FOUR} />
      <LB x={1000} y={590} at={L(3, 0.55)} size={38} color={C.ink} w={800}>no 4: 5 × 5 = 25 · all 11 are kept</LB>
      <TX x={1000} y={650} at={L(4, 0.7)} tex="P = \dfrac{11}{15}" size={76} color={C.green} />
      <Chime at={L(4, 0.8)} />
    </>
  );
};

const Recap: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  const shrink = ease(f, L(0, 0.45), 30);
  const w = BAR_W - (BAR_W - (BAR_W * 135) / 216) * shrink;
  return (
    <>
      <Text x={260} y={110} w={1400} size={66} weight={900} color={C.violet} style={fadeUp(f, 6)}>Given → shrink the world first</Text>
      <div style={{ position: 'absolute', left: BAR_X, top: 280, width: w, height: 120, borderRadius: 26, background: shrink > 0.5 ? KEEP : '#8d94d6', color: '#fff', fontSize: 58, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, 4, 10), whiteSpace: 'nowrap', boxShadow: '0 4px 12px rgba(30,40,80,0.1)' }}>{shrink > 0.5 ? '135' : '216'}</div>
      <Text x={260} y={500} w={1400} size={54} weight={900} color={C.ink} style={fadeUp(f, L(1, 0.05))}>Count what fails, take it away,</Text>
      <Text x={260} y={580} w={1400} size={54} weight={900} color={C.primary} style={fadeUp(f, L(1, 0.4))}>then count the target inside.</Text>
      <SignOff start={at(s, 2, 0.1)} text="Keep that pencil moving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(['Three fair dice are rolled.', 'Given: the product is a multiple of 4.', 'P(at least one 4) = ?'], true),
  'sol1-types': SolTypes,
  'sol1-fail': SolFail,
  'sol1-keep': SolKeep,
  'sol1-fours': SolFours,
  sol2: Sol2,
  traps: Traps,
  'variant-q': VariantQ,
  try2: makePause(['Two dice are rolled.', 'Given: the product is a multiple of 4.', 'P(at least one 4) = ?'], false),
  'variant-a': VariantA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): three dice 2, 3, 6 with × between and a big purple "4?" tag. Never the answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Think', <span key="x"><span style={{ color: C.red }}>91/216</span>?</span>]}>
    <div style={{ position: 'relative', width: 640, height: 560 }}>
      {[2, 3, 6].map((v, i) => <Die key={i} v={v} size={170} x={i * 235 - 10} y={90} />)}
      <div style={{ position: 'absolute', left: 170, top: 110, fontSize: 80, fontWeight: 900, color: C.muted }}>×</div>
      <div style={{ position: 'absolute', left: 405, top: 110, fontSize: 80, fontWeight: 900, color: C.muted }}>×</div>
      <div style={{ position: 'absolute', left: 150, top: 320, width: 340, height: 170, borderRadius: 40, background: C.violet, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 130, fontWeight: 900 }}>4?</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
