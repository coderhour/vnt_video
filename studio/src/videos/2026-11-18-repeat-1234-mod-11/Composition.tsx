import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion';
import { clamp, ease, mulberry32, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Answer, Confetti, Mark } from '../../lib/ui';
import {
  AMB, BLUE, Brace, Card, Chime, ChoiceRow, ERR, Fx, GRN, GREY, Leaves, MarkIcon, MiniTile, OK, Rw, SLUG, Strike, TICK, TINT, TINT_EDGE, Tag, Tile,
  VIO, Vis, W, X, tileH, tileW, type SignSpec, CHIME,
} from './parts';
import WORDS from './words.json';

export { SLUG };

const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;
const L = (s: Scene) => (i: number, t = 0) => at(s, i, t);

/** Scene-relative frame where `phrase` starts in line i, from the WAV's speech timing (words.json). */
const wf = (s: Scene, i: number, phrase: string, off = 0) => {
  const ws = (WORDS as unknown as Record<string, [string, number][]>)[`${s.id}:${i}`];
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) return s.lines[i].from + ws[k][1] + off;
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};

// ---------- the digit strip: 5 tiles, a gap, the last 2 tiles ----------
const SX = (k: number) => 960 + (k - 3.5) * 203;
const TINT_OF = [0, 1, 0, 1, 0, 0, 1, 0];
const SIZE = 56;
const TW = tileW('1234', SIZE);
const TH = tileH(SIZE);
type Pos = { x: number; y: number; s: number };

const Strip: React.FC<{
  y: number; digits?: string; start?: number; end?: number; o?: (k: number) => number; pos?: (k: number) => Pos; typed?: number; glow?: number[];
}> = ({ y, digits = '1234', start, end, o = () => 1, pos, glow = [] }) => {
  const f = useCurrentFrame();
  return (
    <>
      {range(8).map((k) => {
        const p = pos ? pos(k) : { x: SX(k), y, s: 1 };
        if (k === 5) {
          const a = (start === undefined ? 1 : ease(f, start, 10)) * (end === undefined ? 1 : 1 - ease(f, end, 10)) * o(k);
          return (
            <div key={k} style={{ position: 'absolute', left: p.x - 60, top: p.y - 50, width: 120, textAlign: 'center', fontSize: 90, fontWeight: 900, color: GREY, lineHeight: '90px', opacity: a }}>
              …
            </div>
          );
        }
        return <Tile key={k} cx={p.x} cy={p.y} digits={digits} size={SIZE} tint={TINT_OF[k]} start={start} end={end} o={o(k)} scale={p.s} glow={glow.includes(k)} />;
      })}
    </>
  );
};
const stripBrace = (y: number) => ({ x1: SX(0) - TW / 2, x2: SX(7) + TW / 2, y: y + TH / 2 + 14 });

// ---------- shared prompt card ----------
const QCard: React.FC<{ x?: number; y?: number; w?: number; size?: number; markAt?: number }> = ({ x = 110, y = 135, w = 1700, size = 52, markAt = 1e9 }) => (
  <Card x={x} y={y} w={w} start={-99} style={{ padding: '22px 40px', textAlign: 'center', fontSize: size, fontWeight: 600, lineHeight: 1.3 }}>
    A 100-digit number is made by writing 1234 over and over: 12341234…1234. What is the <Mark on={markAt}>remainder when it is divided by 11</Mark>?
  </Card>
);

// ---------- intro ----------
const Intro: SceneComponent = () => {
  const f = useCurrentFrame();
  const press = Math.floor((f - 2) / 6);
  const typed = Math.max(0, Math.min(32, press + 1));
  const shake = Math.sin(f * 1.3) * 3;
  const keyOn = (i: number) => press >= 0 && press < 32 && press % 4 === i && f - 2 - press * 6 < 5;
  return (
    <Bg>
      {range(8).map((k) => (
        <Tile key={k} cx={165 + k * 244} cy={225} digits="1234" size={SIZE + 8} tint={k % 2} reveal={Math.max(0, Math.min(4, typed - 4 * k))} scale={1} />
      ))}
      <div style={{ position: 'absolute', left: 380 + shake, top: 410, width: 1160, height: 420, borderRadius: 48, background: '#e6e9f3', boxShadow: '0 10px 30px rgba(30,40,80,0.12)' }} />
      {range(2).map((r) =>
        range(11).map((k) => <div key={`${r}-${k}`} style={{ position: 'absolute', left: 425 + shake + k * 98 + r * 24, top: 445 + r * 80, width: 78, height: 58, borderRadius: 12, background: '#f8f9fd', boxShadow: '0 3px 0 #cfd4e3' }} />)
      )}
      {range(4).map((i) => {
        const on = keyOn(i);
        return (
          <div key={i} style={{ position: 'absolute', left: 560 + shake + i * 210, top: 620 + (on ? 8 : 0), width: 170, height: 150, borderRadius: 26, background: on ? GRN : '#fff', color: on ? '#fff' : C.ink, fontSize: 96, fontWeight: 900, lineHeight: '150px', textAlign: 'center', boxShadow: on ? '0 0 0 8px rgba(12,194,129,0.3)' : '0 8px 0 #cfd4e3', transition: 'none' }}>
            {i + 1}
          </div>
        );
      })}
    </Bg>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const l = L(scene);
  const Y = 650;
  return (
    <Bg>
      <QCard markAt={wf(scene, 1, 'remainder')} />
      <ChoiceRow cx={960} y={430} size={52} pulse={['zero', 'two', 'four', 'six', 'nine'].map((w) => wf(scene, 2, w))} />
      <Strip y={Y} />
      <Brace {...stripBrace(Y)} label="100 digits" start={wf(scene, 0, 'one hundred')} size={52} />
    </Bg>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = L(scene);
  const Y = 400;
  const pop = ease(f, l(0, 0.03), 14) * (1 - ease(f, l(1, 0), 12));
  const pos = (k: number): Pos => (k === 0 ? { x: SX(0), y: Y - 90 * pop, s: 1 + 0.25 * pop } : { x: SX(k), y: Y, s: 1 });
  const bx = SX(0);
  const by = Y - 90 * pop - TH / 2 * 1.25 - 16;
  const changeAt = wf(scene, 1, 'twenty five');
  return (
    <Bg>
      <Strip y={Y} pos={pos} />
      {pop > 0.05 && (
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: pop }}>
          <path d={`M ${bx - 100} ${by + 16} V ${by} H ${bx + 100} V ${by + 16}`} fill="none" stroke={VIO} strokeWidth={6} strokeLinecap="round" />
        </svg>
      )}
      <Tag x={bx} y={by - 84} start={wf(scene, 0, 'of four')} end={l(1, 0)} c size={48}>4 digits</Tag>
      <Rw x={1200} y={220} c gap={0}>
        <X tex="100 \div 4" start={wf(scene, 1, 'one hundred')} size={76} />
        <X tex="\;= 25" start={changeAt} size={76} />
      </Rw>
      <Brace {...stripBrace(Y)} label="100 digits" start={wf(scene, 1, 'one hundred')} end={changeAt - 4} size={52} />
      <Brace {...stripBrace(Y)} label="25 blocks" start={changeAt} size={52} color={GRN} />
      <Card x={250} y={640} w={1330} start={wf(scene, 2, 'we want')} style={{ textAlign: 'center', fontSize: 54, fontWeight: 800, padding: '22px 30px', border: `6px solid ${GRN}`, whiteSpace: 'nowrap' }}>
        Take out as many <span style={{ color: VIO }}>11s</span> as we can. What’s left?
      </Card>
      <Tag x={1640} y={650} start={wf(scene, 2, "what's")} color={VIO} size={64}>?</Tag>
    </Bg>
  );
};

// ---------- try 1 ----------
const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <QCard x={120} y={150} w={1180} size={48} />
    <ChoiceRow cx={700} y={500} size={46} starts={4} />
    <Countdown scene={scene} seconds={5} x={1560} y={580} tick={TICK} />
  </Bg>
);

// ---------- Solution 1: one block ----------
const Sol1One: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = L(scene);
  const Y = 440;
  const tooLong = wf(scene, 0, 'too long');
  const startOne = wf(scene, 0, 'start');
  const wob = f >= tooLong && f < tooLong + 40 ? Math.sin((f - tooLong) * 1.1) * 14 : 0;
  const fade = ease(f, startOne, 14);
  const mv = ease(f, startOne + 4, 22);
  const P = (k: number): Pos => (k === 0 ? { x: SX(0) + wob + (400 - SX(0) - wob) * mv, y: Y + (400 - Y) * mv, s: 1 + 0.75 * mv } : { x: SX(k) + wob, y: Y, s: 1 });
  const comma = f >= wf(scene, 1, 'one thousand');
  const rowA = wf(scene, 2, 'eleven times');
  const rowB = wf(scene, 2, 'so two');
  return (
    <Bg>
      <Strip y={Y} pos={P} o={(k) => (k === 0 ? 1 : 1 - fade)} />
      <Tag x={960} y={250} start={tooLong} end={startOne} c color={AMB} size={64}>too long!</Tag>
      {/* the single block, big, with the comma number */}
      <Tile cx={400} cy={400} digits={comma ? '1,234' : '1234'} size={SIZE} tint={0} scale={1.75} start={startOne + 10} o={f >= startOne + 10 ? 1 : 0} />
      <Rw x={780} y={330} gap={0}>
        <X tex="11 \times 112" start={rowA} size={66} /> <X tex="\;= 1{,}232" start={wf(scene, 2, 'one thousand')} size={66} />
      </Rw>
      <Rw x={780} y={470} gap={16}>
        <X tex="1{,}234 = 1{,}232 + 2" start={wf(scene, 2, 'so two')} size={66} />
      </Rw>
      <Tag x={400} y={600} c start={rowA} end={rowB} color={GREY} size={44}>11 × … </Tag>
      <Leaves x={400} y={600} start={rowB} />
    </Bg>
  );
};

// ---------- Solution 1: slide ----------
const SX0 = 1150;
const PITCH = TW * 1.07 + 14;
const Sol1Slide: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = L(scene);
  const slideAt = wf(scene, 0, 'slides');
  const sl = ease(f, slideAt, 26);
  const ax = SX0 - PITCH * sl;
  const sz = 60;
  const tw = tileW('1234', sz);
  const L3 = l(3, 0);
  const gray = ease(f, wf(scene, 3, 'pile'), 14);
  const L5 = l(5, 0);
  return (
    <Bg>
      {/* the two blocks at the top */}
      <Vis b={L5}>
        <Tile cx={ax} cy={215} digits="1234" size={sz} tint={0} />
        <Tile cx={SX0} cy={215} digits="1234" size={sz} tint={1} start={slideAt} o={f >= slideAt ? 1 : 0} />
        {/* four place markers over the sliding block */}
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, wf(scene, 0, 'four places'), 8) * (1 - ease(f, l(1, 0), 10)) }}>
          {range(4).map((k) => {
            const x = SX0 - PITCH * sl * 0.5 - tw / 2 + 20 + (k + 0.5) * (sz * 0.64);
            return <path key={k} d={`M ${x + 11} 118 L ${x - 11} 140 L ${x + 11} 162`} stroke={VIO} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" />;
          })}
        </svg>
        <Tag x={ax - 60} y={50} start={wf(scene, 0, 'four places')} end={l(1, 0)} color={VIO} size={44}>4 places</Tag>
        {/* chips under each block */}
        <Leaves x={ax} y={298} start={wf(scene, 4, 'that plain')} size={36} />
        <Leaves x={SX0} y={298} start={wf(scene, 4, 'so two')} size={36} />
      </Vis>
      {/* L0: block row */}
      <Vis a={wf(scene, 0, 'multiplied')} b={L3}>
        <Rw x={190} y={440} gap={14}>
          <MiniTile start={wf(scene, 0, 'multiplied') - 6} tint={0} />
          <MiniTile start={wf(scene, 0, 'multiplied') - 6} tint={1} />
          <X tex="= 1{,}234 \times 10{,}000 + 1{,}234" start={wf(scene, 0, 'ten thousand')} size={60} />
        </Rw>
      </Vis>
      <Vis a={l(1, 0)} b={L3}>
        <Rw x={190} y={565} gap={0}>
          <X tex="10{,}000" start={wf(scene, 1, 'ten thousand')} size={60} /> <X tex="\;= 9{,}999" start={wf(scene, 1, 'nine thousand')} size={60} /> <X tex="\;{+}\;1" start={wf(scene, 1, 'plus one')} size={60} />
        </Rw>
      </Vis>
      <Vis a={l(2, 0)} b={L3}>
        <Rw x={190} y={690} gap={0}>
          <X tex="9{,}999" start={wf(scene, 2, 'nine thousand')} size={60} /> <X tex="\;= 11\;{\times}" start={wf(scene, 2, 'eleven times')} size={60} /> <X tex="\;909" start={wf(scene, 2, 'eleven times', 16)} size={60} />
        </Rw>
        <Tag x={1000} y={662} start={wf(scene, 2, 'all')} color={GRN} size={44}>all 11s!</Tag>
      </Vis>
      {/* L3: the split row */}
      <Vis a={L3} b={l(4, 0)}>
        <div style={{ position: 'absolute', left: 150, top: 470, display: 'flex', alignItems: 'center', gap: 14, whiteSpace: 'nowrap', transform: 'translateY(-50%)' }}>
          <Tex tex="1{,}234 \times 10{,}000 =" size={54} />
          <span style={{ position: 'relative', opacity: 1 - 0.55 * gray }}>
            <Tex tex="1{,}234 \times 9{,}999" size={54} color={gray > 0.5 ? GREY : undefined} />
            <span style={{ position: 'absolute', left: 0, right: 0, top: 78, textAlign: 'center' }}>
              <Fx start={wf(scene, 3, 'pile')} style={{ fontSize: 44, fontWeight: 900, color: VIO }}>pile of 11s</Fx>
            </span>
          </span>
          <span style={{ position: 'relative' }}>
            <Tex tex="{}+ 1{,}234" size={54} />
            <span style={{ position: 'absolute', left: 0, right: 0, top: 78, textAlign: 'center' }}>
              <Fx start={wf(scene, 3, 'plain')} style={{ fontSize: 44, fontWeight: 900, color: GRN }}>plain block</Fx>
            </span>
          </span>
        </div>
      </Vis>
      {/* L4: two blocks leave 4 */}
      <Vis a={l(4, 0)} b={L5}>
        <Rw x={960} y={480} c gap={0}>
          <X tex="2 + 2" start={wf(scene, 4, 'two plus')} size={76} />
          <X tex="\;= 4" start={wf(scene, 4, 'which')} size={76} />
        </Rw>
        <Tag x={960} y={580} c start={wf(scene, 4, 'which')} color={GRN} size={50}>2 blocks leave 4</Tag>
      </Vis>
      {/* L5: the strip returns, every block leaves 2 */}
      <Vis a={L5}>
        <Strip y={470} start={L5} />
        {[7, 6, 4, 3, 2, 1, 0].map((k, j) => (
          <Leaves key={k} x={SX(k)} y={470 + TH / 2 + 14} start={wf(scene, 5, 'every block') + j * 14} size={34} />
        ))}
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, wf(scene, 5, 'ten thousand'), 12) }}>
          <path d={`M ${SX(7)} 330 H ${SX(0)}`} stroke={VIO} strokeWidth={7} fill="none" strokeLinecap="round" />
          <path d={`M ${SX(0) + 22} 308 L ${SX(0)} 330 L ${SX(0) + 22} 352`} stroke={VIO} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <Tag x={960} y={250} c start={wf(scene, 5, 'ten thousand')} color={VIO} size={54}>× 10,000 for each slide</Tag>
      </Vis>
    </Bg>
  );
};

// ---------- Solution 1: count ----------
const Sol1Count: SceneComponent = ({ scene }) => {
  const l = L(scene);
  const Y = 200;
  const strip = wf(scene, 1, 'but');
  return (
    <Bg>
      <Vis b={strip}>
        <Strip y={Y} />
        {[7, 6, 4, 3, 2, 1, 0].map((k) => <Leaves key={k} x={SX(k)} y={Y + TH / 2 + 14} start={-99} size={34} />)}
        <Brace {...stripBrace(Y + 70)} label="25 blocks" start={l(0, 0)} color={GRN} size={52} />
      </Vis>
      <Rw x={960} y={540} c gap={0}>
        <X tex="25 \times 2" start={wf(scene, 0, 'twenty five times')} size={72} />
        <X tex="\;= 50" start={wf(scene, 0, 'fifty')} size={72} />
      </Rw>
      <Fx start={wf(scene, 1, 'remainder')} style={{ position: 'absolute', left: 960, top: 270, transform: 'translateX(-50%)', fontSize: 54, fontWeight: 800, color: VIO }}>
        A remainder must be smaller than 11
      </Fx>
      <Rw x={760} y={690} c gap={0}>
        <X tex="50 =\;" start={wf(scene, 1, 'fifty')} size={66} />
        <span style={{ position: 'relative' }}>
          <X tex="4 \times 11" start={wf(scene, 1, 'four elevens')} size={66} />
          <span style={{ position: 'absolute', left: 0, right: 0, top: 104, textAlign: 'center' }}>
            <Fx start={wf(scene, 1, 'forty four')}><span style={{ background: GREY, color: '#fff', borderRadius: 999, padding: '4px 28px', fontSize: 48, fontWeight: 800 }}>44</span></Fx>
          </span>
        </span>
        <X tex="\;{+}\;6" start={wf(scene, 1, 'plus six')} size={66} />
      </Rw>
      <Confetti x={1560} y={540} start={l(2, 0.52)} seed={7} />
      <Answer x={1560} y={540} value="6" start={l(2, 0.52)} chime={CHIME} />
      <Tag x={1560} y={690} c start={wf(scene, 2, 'choice')} color={GRN} size={52}>Choice D</Tag>
    </Bg>
  );
};

// ---------- Solution 2: plus-minus ----------
const SignDot: React.FC<{ x: number; y: number; ch: string; color: string; start: number; end?: number; d?: number; ring?: boolean }> = ({ x, y, ch, color, start, end, d = 72, ring }) => {
  const f = useCurrentFrame();
  const e = ease(f, start, 10) * (end === undefined ? 1 : 1 - ease(f, end, 8));
  if (e < 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x - d / 2, top: y - d / 2 - (1 - e) * 36, width: d, height: d, borderRadius: '50%', background: color, color: '#fff', fontSize: d * 0.9, fontWeight: 900, lineHeight: `${d - 4}px`, textAlign: 'center', opacity: e, outline: ring ? `6px solid ${AMB}` : undefined, outlineOffset: 3 }}>
      {ch}
    </div>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = L(scene);
  const [s1, s2, s3, s4, s5, s6] = [l(1, 0), l(2, 0), l(3, 0), l(4, 0), l(5, 0), l(6, 0)];
  // place-value chart: signs drop in as the voice says "plus, minus, plus, minus"
  const nth = (word: string, n: number) => {
    const ws = (WORDS as unknown as Record<string, [string, number][]>)[`${scene.id}:2`].filter((w) => w[0] === word);
    return scene.lines[2].from + ws[n][1];
  };
  const chartStart = wf(scene, 2, 'ones digit');
  const cols = [
    { name: 'ones', x: 1480, ch: '+', col: GRN, t: nth('plus', 0) },
    { name: 'tens', x: 1170, ch: '−', col: VIO, t: nth('minus', 1) },
    { name: 'hundreds', x: 840, ch: '+', col: GRN, t: nth('plus', 1) },
    { name: 'thousands', x: 510, ch: '−', col: VIO, t: nth('minus', 2) },
  ];
  const sg3: SignSpec[] = [
    { ch: '−', start: wf(scene, 3, 'minus one') }, // digit 1
    { ch: '+', start: wf(scene, 3, 'plus two') }, // digit 2
    { ch: '−', start: wf(scene, 3, 'minus three') }, // digit 3
    { ch: '+', start: wf(scene, 3, 'four') }, // digit 4
  ];
  const T3 = [{ cx: 640 }, { cx: 980 }, { cx: 1320 }];
  return (
    <Bg>
      {/* L0 */}
      <Vis b={s1}>
        <Tag x={960} y={160} c start={l(0, 0.02)} color={VIO} size={52}>plus and minus signs</Tag>
        <Rw x={960} y={380} c gap={0}>
          <X tex="10" start={wf(scene, 0, 'ten is')} size={96} /> <X tex="\;= 11" start={wf(scene, 0, 'eleven')} size={96} /> <X tex="\;{-}\;1" start={wf(scene, 0, 'minus one')} size={96} />
        </Rw>
        <Tag x={960} y={500} c start={wf(scene, 0, 'a ten acts')} color={VIO} size={60}>a ten acts like −1</Tag>
      </Vis>
      {/* L1 */}
      <Vis a={s1} b={s2}>
        <Rw x={960} y={290} c gap={0}><X tex="100" start={wf(scene, 1, 'a hundred')} size={90} /> <X tex="\;= 99" start={wf(scene, 1, 'ninety nine')} size={90} /> <X tex="\;{+}\;1" start={wf(scene, 1, 'plus one')} size={90} /></Rw>
        <Rw x={960} y={430} c gap={0}><X tex="99" start={wf(scene, 1, 'and ninety nine')} size={90} /> <X tex="\;= 9 \times 11" start={wf(scene, 1, 'nine elevens')} size={90} /></Rw>
        <Tag x={960} y={560} c start={wf(scene, 1, 'so a hundred')} color={GRN} size={60}>each hundred acts like +1</Tag>
      </Vis>
      {/* L2 */}
      <Vis a={s2} b={s3}>
        <Rw x={960} y={250} c gap={0}><X tex="1{,}000" start={wf(scene, 2, 'a thousand')} size={84} /> <X tex="\;= 10 \times 100" start={wf(scene, 2, 'ten hundreds')} size={84} /></Rw>
        <Tag x={960} y={340} c start={wf(scene, 2, 'flips')} color={VIO} size={52}>flips back to −1</Tag>
        {cols.map((c, i) => (
          <div key={i}>
            <div style={{ position: 'absolute', left: c.x - 150, top: 560, width: 300, textAlign: 'center', fontSize: 50, fontWeight: 800, color: C.ink, opacity: ease(f, chartStart - 20 + i * 4, 10) }}>{c.name}</div>
            <div style={{ position: 'absolute', left: c.x - 150, top: 530, width: 300, height: 4, background: C.line, opacity: ease(f, chartStart - 20, 10) }} />
            <SignDot x={c.x} y={480} ch={c.ch} color={c.col} start={c.t} d={96} />
          </div>
        ))}
        <Fx start={chartStart - 14} style={{ position: 'absolute', left: 190, top: 480, fontSize: 70, fontWeight: 900, color: GREY, transform: 'translateY(-34px)' }}>…</Fx>
      </Vis>
      {/* L3: one block */}
      <Vis a={s3} b={s4}>
        <Tile cx={520} cy={420} digits="1234" size={96} spread={0.8} tint={0} signs={sg3} />
        <Rw x={900} y={420} gap={0}>
          <X tex="4" start={wf(scene, 3, 'four')} size={72} /> <X tex="\;{-}\;3" start={wf(scene, 3, 'minus three')} size={72} /> <X tex="\;{+}\;2" start={wf(scene, 3, 'plus two')} size={72} /> <X tex="\;{-}\;1" start={wf(scene, 3, 'minus one')} size={72} />
          <X tex="\;= 2" start={wf(scene, 3, "that's")} size={72} />
        </Rw>
        <Fx start={wf(scene, 3, 'just like')} style={{ position: 'absolute', left: 900, top: 540, fontSize: 52, fontWeight: 800, color: GRN }}>
          <span style={{ marginRight: 14 }}>✓</span>same as before
        </Fx>
      </Vis>
      {/* L4: every block starts on a plus */}
      <Vis a={s4} b={s5}>
        <Fx start={s4 + 6} style={{ position: 'absolute', left: 330, top: 390, fontSize: 90, fontWeight: 900, color: GREY }}>…</Fx>
        {T3.map((p, k) => (
          <div key={k}>
            <Tile
              cx={p.cx} cy={470} digits="1234" size={64} spread={0.95} tint={k % 2}
              signs={range(4).map((i) => ({ ch: i % 2 === 1 ? '+' : '−', start: s4 + 8 + (2 - k) * 10 + (3 - i) * 3, ring: i === 3 ? wf(scene, 4, 'starts') + (2 - k) * 14 : undefined }))}
            />
            <Leaves x={p.cx} y={470 + tileH(64) / 2 + 16} start={wf(scene, 4, 'each one') + (2 - k) * 8} label="gives 2" />
          </div>
        ))}
        <Tag x={960} y={210} c start={wf(scene, 4, 'four digits')} color={BLUE} size={52}>4 digits per block</Tag>
        <Fx start={s4 + 14} style={{ position: 'absolute', left: 1560, top: 440, fontSize: 48, fontWeight: 800, color: VIO }}>ones →</Fx>
      </Vis>
      {/* L5 */}
      <Vis a={s5} b={s6}>
        <Rw x={960} y={290} c gap={0}>
          <X tex="25 \times 2" start={wf(scene, 5, 'twenty five')} size={84} />
          <X tex="\;= 50" start={wf(scene, 5, 'give')} size={84} />
        </Rw>
        <Rw x={960} y={440} c gap={20}>
          <X tex="50 \;\to" start={wf(scene, 5, 'and fifty')} size={84} />
          <Fx start={wf(scene, 5, 'leaves')}><span style={{ background: GRN, color: '#fff', borderRadius: 999, padding: '4px 32px', fontSize: 66, fontWeight: 800 }}>leaves 6</span></Fx>
        </Rw>
        <Fx start={wf(scene, 5, 'same')} style={{ position: 'absolute', left: 760, top: 560, fontSize: 60, fontWeight: 800, color: GRN }}>
          <span style={{ marginRight: 14 }}>✓</span>same answer
        </Fx>
      </Vis>
      {/* L6 */}
      <Vis a={s6}>
        <Card x={260} y={250} w={1400} start={s6 + 4} color={VIO} style={{ fontSize: 62, fontWeight: 800, lineHeight: 1.45, padding: '34px 50px' }}>
          <div>Dividing by 11?</div>
          <div>Read from the right: <span style={{ color: GRN }}>+</span> <span style={{ color: VIO }}>−</span> <span style={{ color: GRN }}>+</span> <span style={{ color: VIO }}>−</span></div>
          <div>Negative total? Add 11s.</div>
        </Card>
      </Vis>
    </Bg>
  );
};

// ---------- Solution 3: chunks of two ----------
const CH = ['12', '34', '12', '34', '12', '34'];
const Sol3: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = L(scene);
  const [s1, s2, s3] = [l(1, 0), l(2, 0), l(3, 0)];
  const size = 60;
  const cx = (k: number) => 360 + k * 190;
  return (
    <Bg>
      <Vis b={s1}>
        <Tag x={960} y={200} c start={l(0, 0.03)} color={GRN} size={54}>each hundred acts like +1</Tag>
        {CH.map((c, k) => (
          <div key={k}>
            <Tile cx={cx(k)} cy={470} digits={c} size={size} tint={Math.floor(k / 2) % 2} start={l(0, 0.15) + k * 6} />
            <SignDot x={cx(k)} y={470 - tileH(size) / 2 - 40} ch="+" color={GRN} start={wf(scene, 0, 'two digit') + k * 6} d={58} />
          </div>
        ))}
        <Fx start={l(0, 0.2)} style={{ position: 'absolute', left: cx(5) + 100, top: 420, fontSize: 90, fontWeight: 900, color: GREY }}>…</Fx>
      </Vis>
      <Vis a={s1} b={s2}>
        <Tile cx={780} cy={320} digits="12" size={100} tint={0} start={wf(scene, 1, 'twelve') - 8} />
        <Tile cx={1130} cy={320} digits="34" size={100} tint={0} start={wf(scene, 1, 'thirty four') - 8} />
        <Rw x={960} y={560} c gap={0}>
          <X tex="12 + 34" start={wf(scene, 1, 'twelve plus')} size={90} />
          <X tex="\;= 46" start={wf(scene, 1, 'forty six')} size={90} />
        </Rw>
      </Vis>
      <Vis a={s2} b={s3}>
        <Rw x={960} y={420} c gap={0}>
          <X tex="25 \times 46" start={wf(scene, 2, 'twenty five times')} size={96} />
          <X tex="\;= 1{,}150" start={wf(scene, 2, 'one thousand')} size={96} />
        </Rw>
      </Vis>
      <Vis a={s3}>
        <Rw x={960} y={290} c gap={0}><X tex="11 \times 104" start={wf(scene, 3, 'eleven times')} size={84} /> <X tex="\;= 1{,}144" start={wf(scene, 3, 'one thousand')} size={84} /></Rw>
        <Rw x={960} y={440} c><X tex="1{,}150 - 1{,}144 = 6" start={wf(scene, 3, 'six')} size={84} /></Rw>
        <Fx start={wf(scene, 3, 'again')} style={{ position: 'absolute', left: 760, top: 540, fontSize: 60, fontWeight: 800, color: GRN }}>
          <span style={{ marginRight: 14 }}>✓</span>6 again
        </Fx>
      </Vis>
    </Bg>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = L(scene);
  const cur = f < l(4, 0) ? 0 : f < l(5, 0) ? 1 : f < l(6, 0) ? 2 : 4;
  const struck = [f >= wf(scene, 3, 'never') + 14, f >= wf(scene, 4, 'count') + 6, f >= wf(scene, 5, 'not eleven') + 10, false, f >= wf(scene, 8, 'count every') + 20];
  const CX = 640;
  const sign4 = (k: number) => (k % 2 === 0 ? '−' : '+');
  const flip = wf(scene, 3, 'two digit') - 40;
  return (
    <Bg>
      {['0', '2', '4', '6', '9'].map((v, i) => {
        const active = cur === i;
        return (
          <div key={i} style={{ position: 'absolute', left: 90, top: 190 + i * 118, width: 270, background: active ? 'rgba(239,67,67,0.10)' : C.card, outline: active ? `4px solid ${ERR}` : undefined, borderRadius: 18, padding: '8px 26px', fontSize: 58, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', opacity: i === 3 ? 0.45 : struck[i] ? 0.55 : 1, display: 'flex', alignItems: 'center' }}>
            <span style={{ color: C.muted, fontSize: 40, marginRight: 14 }}>{'ABCDE'[i]}</span>
            {v}
            {i === 3 && <span style={{ marginLeft: 'auto', color: OK, fontSize: 50 }}>✓</span>}
            {struck[i] && <MarkIcon ok={false} size={44} x={218} y={14} start={0} />}
          </div>
        );
      })}
      {/* card A */}
      <Vis b={l(4, 0)}>
        {[0, 1, 2, 3].map((k) => (
          <div key={k}>
            <Tile cx={CX + k * 170} cy={380} digits={k % 2 === 0 ? '12' : '34'} size={60} tint={Math.floor(k / 2) % 2} start={l(0, 0.05) + k * 5} />
            <SignDot x={CX + k * 170} y={380 - tileH(60) / 2 - 36} ch={sign4(k)} color={ERR} start={wf(scene, 0, 'plus and') + k * 6} end={flip} d={56} />
            <SignDot x={CX + k * 170} y={380 - tileH(60) / 2 - 36} ch="+" color={GRN} start={flip + k * 3} d={56} />
          </div>
        ))}
        <Fx start={l(0, 0.05) + 24} style={{ position: 'absolute', left: CX + 4 * 170 - 40, top: 330, fontSize: 80, fontWeight: 900, color: GREY }}>…</Fx>
        <Rw x={560} y={560} gap={0}>
          <Strike at={wf(scene, 3, 'never')}><X tex="34 - 12" start={l(1, 0.05)} size={60} /> <X tex="\;= 22" start={wf(scene, 1, 'twenty two')} size={60} /></Strike>
        </Rw>
        <Rw x={560} y={680}>
          <Strike at={wf(scene, 3, 'never') + 8}>
            <X tex="22 \times 25" start={wf(scene, 2, 'twenty two')} size={60} /> <X tex="= 550" start={wf(scene, 2, 'five hundred')} size={60} /> <X tex="= 11 \times 50" start={wf(scene, 2, 'eleven times')} size={60} />
            <Fx start={l(2, 0.9)}><span style={{ background: GREY, color: '#fff', borderRadius: 999, padding: '2px 26px', fontSize: 44, fontWeight: 800 }}>leaves 0</span></Fx>
          </Strike>
        </Rw>
        <Tag x={1280} y={520} start={wf(scene, 3, 'a hundred')} color={GRN} size={46}>100 → +1</Tag>
      </Vis>
      {/* card B */}
      <Vis a={l(4, 0)} b={l(5, 0)}>
        <Tile cx={CX + 60} cy={380} digits="1234" size={64} tint={0} start={l(4, 0.05)} />
        <Leaves x={CX + 60} y={470} start={wf(scene, 4, 'one block')} />
        {range(24).map((k) => (
          <Fx key={k} start={wf(scene, 4, 'you still') + k * 3} dy={0} style={{ position: 'absolute', left: 960 + (k % 12) * 68, top: k < 12 ? 320 : 410, width: 52, height: 72, borderRadius: 12, background: TINT[(k + 1) % 2], border: `4px dashed ${TINT_EDGE[(k + 1) % 2]}`, boxSizing: 'border-box', opacity: 0.75 }}>
            {''}
          </Fx>
        ))}
        <Tag x={1370} y={520} c start={wf(scene, 4, 'twenty five')} color={ERR} size={56}>× 25 blocks!</Tag>
      </Vis>
      {/* card C */}
      <Vis a={l(5, 0)} b={l(6, 0)}>
        <Fx start={l(5, 0.04)} style={{ position: 'absolute', left: 560, top: 320, fontSize: 90, fontWeight: 900, color: GREY }}>…</Fx>
        <Tile cx={900} cy={380} digits="1234" size={64} tint={1} start={l(5, 0.04)} />
        <Tile cx={1180} cy={380} digits="1234" size={64} tint={0} start={l(5, 0.04)} />
        <Fx start={wf(scene, 5, 'last digit')} style={{ position: 'absolute', left: 1180 + tileW('1234', 64) / 2 - 20 - 64 * 0.32 - 32 + 2, top: 380 - 32, width: 64, height: 64, borderRadius: '50%', border: `7px solid ${ERR}`, boxSizing: 'border-box' }}>{''}</Fx>
        <Rw x={620} y={590} gap={22}>
          <X tex="\div 10" start={wf(scene, 5, 'for ten')} size={64} />
          <W start={wf(scene, 5, 'works')} color={GRN} size={50}>✓ last digit works</W>
        </Rw>
        <Rw x={620} y={710} gap={22}>
          <X tex="\div 11" start={wf(scene, 5, 'not eleven')} size={64} />
          <W start={wf(scene, 5, 'not eleven')} color={ERR} size={50}>✗ not the last digit</W>
        </Rw>
      </Vis>
      {/* card E */}
      <Vis a={l(6, 0)}>
        <Tile
          cx={640} cy={400} digits="1234" size={84} spread={0.85} tint={0}
          signs={[
            { ch: '+', start: wf(scene, 7, 'one minus') - 4 },
            { ch: '−', start: wf(scene, 7, 'minus two') + 2 },
            { ch: '+', start: wf(scene, 7, 'plus three') },
            { ch: '−', start: wf(scene, 7, 'minus four') },
          ]}
        />
        <Rw x={900} y={400} gap={0}>
          <X tex="1" start={wf(scene, 7, 'one minus')} size={68} /> <X tex="\;{-}\;2" start={wf(scene, 7, 'minus two')} size={68} /> <X tex="\;{+}\;3" start={wf(scene, 7, 'plus three')} size={68} /> <X tex="\;{-}\;4" start={wf(scene, 7, 'minus four')} size={68} />
        </Rw>
        <Tag x={640} y={560} c start={wf(scene, 6, 'starting')} color={ERR} size={44}>starts on the left</Tag>
        <Tag x={640} y={650} c start={wf(scene, 6, 'one block')} color={ERR} size={44}>only 1 block</Tag>
        <Rw x={900} y={530}>
          <Strike at={wf(scene, 8, 'count every') + 20}><X tex="= -2" start={wf(scene, 8, 'minus two')} size={68} /></Strike>
        </Rw>
        <Rw x={900} y={640}>
          <Strike at={wf(scene, 8, 'count every') + 24}><X tex="-2 + 11 = 9" start={wf(scene, 8, 'adding')} size={68} /></Strike>
        </Rw>
        <Tag x={520} y={740} start={wf(scene, 8, 'start at')} color={GRN} size={44}>start at the ones digit</Tag>
        <Tag x={1100} y={740} start={wf(scene, 8, 'count every')} color={GRN} size={44}>count every block</Tag>
      </Vis>
    </Bg>
  );
};

// ---------- variant ----------
const VStrip: React.FC<{ y: number; start?: number }> = ({ y, start }) => <Strip y={y} digits="2468" start={start} />;
const Variant: SceneComponent = ({ scene }) => {
  const l = L(scene);
  const Y = 610;
  return (
    <Bg>
      <Card x={110} y={150} w={1700} start={-99} style={{ padding: '22px 40px', textAlign: 'center', fontSize: 52, fontWeight: 600, lineHeight: 1.3 }}>
        <div>A 60-digit number is made by writing 2468 over and over: 24682468…2468.</div>
        <Fx start={l(1, 0.02)} style={{ display: 'block' }}>What is the remainder when it is divided by 11?</Fx>
      </Card>
      <VStrip y={Y} start={l(0, 0.1)} />
      <Brace {...stripBrace(Y)} label="60 digits" start={wf(scene, 0, 'sixty')} size={52} />
    </Bg>
  );
};

const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={120} y={150} w={1180} start={-99} style={{ padding: '22px 36px', fontSize: 48, fontWeight: 600, lineHeight: 1.3 }}>
      <div>A 60-digit number is made by writing 2468 over and over: 24682468…2468.</div>
      <div>What is the remainder when it is divided by 11?</div>
    </Card>
    <Countdown scene={scene} seconds={5} x={1560} y={580} tick={TICK} />
  </Bg>
);

const VariantAnswer: SceneComponent = ({ scene }) => {
  const l = L(scene);
  const Y = 470;
  const [s1, s2, s3] = [l(1, 0), l(2, 0), l(3, 0)];
  return (
    <Bg>
      <Vis b={s1}>
        <Rw x={960} y={230} c gap={0}>
          <X tex="60 \div 4" start={wf(scene, 0, 'sixty')} size={84} />
          <X tex="\;= 15" start={wf(scene, 0, 'fifteen')} size={84} />
        </Rw>
        <VStrip y={Y} />
        <Brace {...stripBrace(Y)} label="15 blocks" start={wf(scene, 0, 'fifteen')} color={GRN} size={52} />
      </Vis>
      <Vis a={s1} b={s3}>
        <Tile
          cx={540} cy={460} digits="2468" size={96} spread={0.8} tint={0}
          signs={[
            { ch: '−', start: wf(scene, 1, 'minus two') },
            { ch: '+', start: wf(scene, 1, 'plus four') },
            { ch: '−', start: wf(scene, 1, 'minus six') },
            { ch: '+', start: wf(scene, 1, 'eight') },
          ]}
        />
        <Rw x={900} y={460} gap={0}>
          <X tex="8" start={wf(scene, 1, 'eight')} size={72} /> <X tex="\;{-}\;6" start={wf(scene, 1, 'minus six')} size={72} /> <X tex="\;{+}\;4" start={wf(scene, 1, 'plus four')} size={72} /> <X tex="\;{-}\;2" start={wf(scene, 1, 'minus two')} size={72} />
          <X tex="\;= 4" start={wf(scene, 1, "that's")} size={72} />
        </Rw>
      </Vis>
      <Vis a={s2} b={s3}>
        <Rw x={960} y={680} c gap={0}><X tex="2{,}468" start={wf(scene, 2, 'two thousand')} size={78} /> <X tex="\;= 11 \times 224" start={wf(scene, 2, 'eleven times')} size={78} /> <X tex="\;{+}\;4" start={wf(scene, 2, 'plus four')} size={78} /></Rw>
      </Vis>
      <Vis a={s3}>
        <Rw x={620} y={300} c gap={0}><X tex="15 \times 4" start={wf(scene, 3, 'fifteen')} size={84} /> <X tex="\;= 60" start={wf(scene, 3, 'sixty')} size={84} /></Rw>
        <Rw x={620} y={440} c gap={0}><X tex="55" start={wf(scene, 3, 'fifty five')} size={84} /> <X tex="\;= 5 \times 11" start={wf(scene, 3, 'five elevens')} size={84} /></Rw>
        <Leaves x={620} y={540} start={wf(scene, 3, 'leaves')} n={5} size={60} />
      </Vis>
      <Confetti x={1480} y={420} start={l(3, 0.88)} seed={11} />
      <Answer x={1480} y={420} value="5" start={l(3, 0.88)} chime={CHIME} />
    </Bg>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const l = L(scene);
  const steps = [
    { t: 'One block leaves?', at: wf(scene, 1, 'what one block'), icon: [0] },
    { t: 'A slide does?', at: wf(scene, 1, 'what sliding'), icon: [1] },
    { t: 'Count the blocks', at: wf(scene, 1, 'count'), icon: [2] },
  ];
  return (
    <Bg>
      <Vis b={l(1, 0)}>
        <Card x={260} y={170} w={1400} start={l(0, 0.02)} style={{ textAlign: 'center', fontSize: 64, fontWeight: 900, padding: '26px 40px' }}>
          Split a long repeating number into <span style={{ color: GRN }}>blocks</span>.
        </Card>
        <Strip y={560} start={l(0, 0.3)} />
      </Vis>
      <Vis a={l(1, 0)}>
        {steps.map((s, i) => (
          <Card key={i} x={120 + i * 580} y={260} w={540} start={s.at - 10} color={[GRN, VIO, BLUE][i]} style={{ textAlign: 'center', padding: '30px 20px', height: 420 }}>
            <div style={{ width: 90, height: 90, borderRadius: '50%', background: [GRN, VIO, BLUE][i], color: '#fff', fontSize: 60, fontWeight: 900, lineHeight: '90px', margin: '0 auto 20px' }}>{i + 1}</div>
            <div style={{ fontSize: 50, fontWeight: 900, lineHeight: 1.2, whiteSpace: 'nowrap' }}>{s.t}</div>
            <div style={{ marginTop: 26, display: 'flex', gap: 12, justifyContent: 'center', alignItems: 'center', fontSize: 52, fontWeight: 900 }}>
              {i === 0 && <MiniTile size={44} tint={0} start={-99} />}
              {i === 1 && (
                <>
                  <MiniTile size={44} tint={0} start={-99} />
                  <span style={{ color: VIO }}>←</span>
                </>
              )}
              {i === 2 && (
                <>
                  <MiniTile size={44} tint={0} start={-99} digits="1234" />
                  <MiniTile size={44} tint={1} start={-99} digits="1234" />
                  <span style={{ color: GREY }}>…</span>
                </>
              )}
            </div>
          </Card>
        ))}
      </Vis>
      <SignOff start={at(scene, 2, 0.1)} text="Keep slicing!" />
    </Bg>
  );
};

// ---------- wiring ----------
const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-one': Sol1One,
  'sol1-slide': Sol1Slide,
  'sol1-count': Sol1Count,
  sol2: Sol2,
  sol3: Sol3,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style" /> : null);

// ---------- thumbnail ----------
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a" style={{ color: ERR }}>Too Long</span>, <span key="b">to Divide?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 620 }}>
      <Tile cx={170} cy={90} digits="1234" size={84} tint={0} />
      <Tile cx={490} cy={90} digits="1234" size={84} tint={1} />
      <div style={{ position: 'absolute', left: 230, top: 150, width: 200, textAlign: 'center', fontSize: 110, fontWeight: 900, color: GREY, lineHeight: '110px' }}>…</div>
      <Tile cx={170} cy={310} digits="1234" size={84} tint={1} />
      <Tile cx={490} cy={310} digits="1234" size={84} tint={0} />
      <svg width={660} height={620} style={{ position: 'absolute', left: 0, top: 0 }}>
        <path d="M 30 390 q 0 20 20 20 H 300 q 20 0 20 20 q 0 -20 20 -20 H 610 q 20 0 20 -20" fill="none" stroke={VIO} strokeWidth={8} strokeLinecap="round" />
      </svg>
      <div style={{ position: 'absolute', left: 330, top: 438, transform: 'translateX(-50%)', fontSize: 64, fontWeight: 900, color: VIO, whiteSpace: 'nowrap' }}>100 digits</div>
      <div style={{ position: 'absolute', left: 330, top: 530, transform: 'translateX(-50%)', background: VIO, color: '#fff', borderRadius: 999, padding: '0 40px', fontSize: 70, fontWeight: 900, lineHeight: '96px', whiteSpace: 'nowrap' }}>÷ 11 ?</div>
    </div>
  </ThumbFrame>
);
