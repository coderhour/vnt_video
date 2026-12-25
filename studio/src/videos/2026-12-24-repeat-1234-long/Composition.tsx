import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion';
import { clamp, ease, mulberry32, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti, Mark } from '../../lib/ui';
import {
  AMB, BLUE, Brace, Card, Chime, ChoiceRow, ERR, Fx, GRN, GREY, Leaves, MarkIcon, MiniTile, OK, Rw, SLUG, TICK, TINT, TINT_EDGE, Tag, Tile,
  VIO, Vis, W, X, tileH, tileW, type SignSpec, CHIME,
} from './parts';
import WORDS from './words.json';

export { SLUG };

const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;
const L = (s: Scene) => (i: number, t = 0) => at(s, i, t);

/** Scene-relative frame where `phrase` starts in line i, from the WAV's speech timing (words.json). */
const wf = (s: Scene, i: number, phrase: string, off = 0) => {
  const ws = (WORDS as unknown as Record<string, [string, number][]>)[`${s.id}:${i}`];
  const toks = phrase.toLowerCase().split(/[^a-z0-9'-]+/).filter(Boolean);
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) return s.lines[i].from + ws[k][1] + off;
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};

/** Answer circle without its own sound: the chime plays at the END of the reveal line. */
const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 10);
  return p > 0 ? (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', fontSize: 120, fontWeight: 900, lineHeight: '240px', textAlign: 'center', opacity: p, transform: `scale(${0.6 + 0.4 * p})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  ) : null;
};

// ---------- the digit strip: 5 tiles, a gap, 1 tile, then the two extra digits ----------
const SIZE = 56;
const TW = tileW('1234', SIZE);
const TH = tileH(SIZE);
const HW = tileW('12', SIZE);
const SX = (k: number) => (k < 7 ? 285 + k * 203 : 285 + 6 * 203 + 168);
const TINT_OF = [0, 1, 0, 1, 0, 0, 1, 2];
const FULL = [6, 4, 3, 2, 1, 0];
type Pos = { x: number; y: number; s: number };

const Strip: React.FC<{
  y: number; digits?: string; tail?: string; start?: number; o?: (k: number) => number; pos?: (k: number) => Pos;
}> = ({ y, digits = '1234', tail = '12', start, o = () => 1, pos }) => {
  const f = useCurrentFrame();
  return (
    <>
      {range(8).map((k) => {
        const p = pos ? pos(k) : { x: SX(k), y, s: 1 };
        if (k === 5) {
          const a = (start === undefined ? 1 : ease(f, start, 10)) * o(k);
          return (
            <div key={k} style={{ position: 'absolute', left: p.x - 60, top: p.y - 50, width: 120, textAlign: 'center', fontSize: 90, fontWeight: 900, color: GREY, lineHeight: '90px', opacity: a }}>
              …
            </div>
          );
        }
        return <Tile key={k} cx={p.x} cy={p.y} digits={k === 7 ? tail : digits} size={SIZE} tint={TINT_OF[k]} start={start} o={o(k)} scale={p.s} />;
      })}
    </>
  );
};
const stripBrace = (y: number) => ({ x1: SX(0) - TW / 2, x2: SX(7) + HW / 2, y: y + TH / 2 + 14 });
const blockBrace = (y: number) => ({ x1: SX(0) - TW / 2, x2: SX(6) + TW / 2, y: y + TH / 2 + 14 });

/** Row label in front of the "2" chips: plain text, so it stays clear of the first chip and the brace. */
const RowLeaves: React.FC<{ y: number; start: number; end?: number }> = ({ y, start, end }) => (
  <div style={{ position: 'absolute', left: 40, width: 180, top: y + 6, textAlign: 'center' }}>
    <W size={48} color="#6b7480" start={start} end={end}>leaves</W>
  </div>
);

// ---------- shared prompt card ----------
const QCard: React.FC<{ x?: number; y?: number; w?: number; size?: number; markAt?: number }> = ({ x = 110, y = 135, w = 1700, size = 52, markAt = 1e9 }) => (
  <Card x={x} y={y} w={w} start={-99} style={{ padding: '22px 40px', textAlign: 'center', fontSize: size, fontWeight: 600, lineHeight: 1.3 }}>
    A 2026-digit number is made by writing the digits 1, 2, 3, 4 over and over: 123412341234… What is the <Mark on={markAt}>remainder when this number is divided by 11</Mark>?
  </Card>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const typed = Math.max(0, Math.floor((f - 2) / 3));
  const Y = 420;
  return (
    <Bg>
      {range(8).map((k) => {
        if (k === 5) return <Fx key={k} start={2 + 20 * 3} style={{ position: 'absolute', left: SX(k) - 36, top: Y - 56, fontSize: 90, fontWeight: 900, color: GREY }}>…</Fx>;
        const i = k < 5 ? k : 5;
        const n = Math.max(0, Math.min(k === 7 ? 2 : 4, typed - 4 * i - (k === 7 ? 4 : 0)));
        return <Tile key={k} cx={SX(k)} cy={Y} digits={k === 7 ? '12' : '1234'} size={SIZE} tint={TINT_OF[k]} reveal={n} />;
      })}
      <Brace {...stripBrace(Y)} label="2026 digits" start={wf(scene, 0, 'two thousand')} size={64} />
      <Tag x={960} y={650} c start={wf(scene, 0, 'where')} color={VIO} size={84}>÷ 11 = ?</Tag>
    </Bg>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const Y = 650;
  return (
    <Bg>
      <QCard markAt={wf(scene, 1, 'remainder')} />
      <ChoiceRow cx={960} y={430} size={52} pulse={['zero', 'one', 'two', 'five', 'ten'].map((w) => wf(scene, 2, w))} />
      <Strip y={Y} />
      <Brace {...stripBrace(Y)} label="2026 digits" start={wf(scene, 0, 'two thousand')} size={52} />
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
  const changeAt = wf(scene, 1, 'five hundred');
  return (
    <Bg>
      <Strip y={Y} pos={pos} />
      {pop > 0.05 && (
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: pop }}>
          <path d={`M ${bx - 100} ${by + 16} V ${by} H ${bx + 100} V ${by + 16}`} fill="none" stroke={VIO} strokeWidth={6} strokeLinecap="round" />
        </svg>
      )}
      <Tag x={bx} y={by - 84} start={wf(scene, 0, 'of four')} end={l(1, 0)} c size={48}>4 digits</Tag>
      <Rw x={960} y={200} c gap={0}>
        <X tex="2026 \div 4" start={wf(scene, 1, 'two thousand')} size={76} />
        <X tex="\;= 506 \text{ blocks, } 2 \text{ left}" start={changeAt} size={76} />
      </Rw>
      <Brace {...stripBrace(Y)} label="2026 digits" start={wf(scene, 1, 'two thousand')} end={changeAt - 4} size={52} />
      <Brace {...blockBrace(Y)} label="506 blocks" start={changeAt} size={52} color={GRN} />
      <Tag x={1660} y={262} c start={wf(scene, 1, 'extra')} color={AMB} size={48}>2 extra digits</Tag>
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
    <ChoiceRow cx={700} y={580} size={48} starts={4} />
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
  const L5 = wf(scene, 5, 'slide'); // "= 4" stays 2 s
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
        <Tag x={SX0 + tw / 2 + 26} y={177} start={wf(scene, 0, 'four places')} end={l(1, 0)} color={VIO} size={48}>4 places</Tag>
        {/* chips under each block */}
        <Tag x={ax - 260} y={298} start={wf(scene, 4, 'that plain')} c color={GREY} size={48}>leaves</Tag>
        <Leaves x={ax} y={298} start={wf(scene, 4, 'that plain')} size={48} label="2" />
        <Leaves x={SX0} y={298} start={wf(scene, 4, 'so two')} size={48} label="2" />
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
        <Tag x={1000} y={662} start={wf(scene, 2, 'all')} color={GRN} size={48}>all 11s!</Tag>
      </Vis>
      {/* L3: the split row */}
      <Vis a={L3} b={l(4, 0)}>
        <div style={{ position: 'absolute', left: 150, top: 470, display: 'flex', alignItems: 'center', gap: 14, whiteSpace: 'nowrap', transform: 'translateY(-50%)' }}>
          <Tex tex="1{,}234 \times 10{,}000 =" size={54} />
          <span style={{ position: 'relative' }}>
            <span style={{ opacity: 1 - 0.4 * gray }}><Tex tex="1{,}234 \times 9{,}999" size={54} /></span>
            <span style={{ position: 'absolute', left: 0, right: 0, top: 78, textAlign: 'center' }}>
              <Fx start={wf(scene, 3, 'pile')} style={{ fontSize: 48, fontWeight: 900, color: VIO }}>pile of 11s</Fx>
            </span>
          </span>
          <span style={{ position: 'relative' }}>
            <Tex tex="{}+ 1{,}234" size={54} />
            <span style={{ position: 'absolute', left: 0, right: 0, top: 78, textAlign: 'center' }}>
              <Fx start={wf(scene, 3, 'plain')} style={{ fontSize: 48, fontWeight: 900, color: GRN }}>plain block</Fx>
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
        <RowLeaves y={470 + TH / 2 + 14} start={wf(scene, 5, 'every block')} />
        {FULL.map((k, j) => (
          <Leaves key={k} x={SX(k)} y={470 + TH / 2 + 14} start={wf(scene, 5, 'every block') + j * 6} size={48} label="2" />
        ))}
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, wf(scene, 5, 'ten thousand'), 12) }}>
          <path d={`M ${SX(6)} 330 H ${SX(0)}`} stroke={VIO} strokeWidth={7} fill="none" strokeLinecap="round" />
          <path d={`M ${SX(0) + 22} 308 L ${SX(0)} 330 L ${SX(0) + 22} 352`} stroke={VIO} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <Tag x={960} y={205} c start={wf(scene, 5, 'ten thousand')} color={VIO} size={54}>× 10,000 for each slide</Tag>
      </Vis>
    </Bg>
  );
};

// ---------- Solution 1: the two extra digits ----------
const Sol1Tail: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = L(scene);
  const Y = 420;
  const go = wf(scene, 0, 'pushes');
  const sh = ease(f, go, 26);
  const drop = ease(f, go + 14, 20); // lands only when the blocks have made room
  const pos = (k: number): Pos => (k === 7 ? { x: SX(7), y: Y - 130 * (1 - drop), s: 1 } : { x: SX(k) + 100 * (1 - sh), y: Y, s: 1 });
  const every = wf(scene, 1, 'every block');
  const pulse = f >= every && f < every + 30 ? 8 * Math.sin(((f - every) / 30) * Math.PI) : 0;
  return (
    <Bg>
      <Strip y={Y} pos={pos} />
      <RowLeaves y={Y + TH / 2 + 16} start={-99} />
      {FULL.map((k) => <Leaves key={k} x={pos(k).x} y={Y + TH / 2 + 16 - pulse} start={-99} size={48} label="2" />)}
      <Tag x={780} y={230} c start={wf(scene, 0, 'two more')} color={VIO} size={54}>2 more places</Tag>
      <Tag x={1180} y={230} c start={wf(scene, 0, 'times')} color={BLUE} size={54}>× 100</Tag>
      <Rw x={960} y={640} c gap={0}>
        <X tex="100" start={wf(scene, 1, 'one hundred')} size={90} />
        <X tex="\;= 9 \times 11" start={wf(scene, 1, 'nine elevens')} size={90} />
        <X tex="\;{+}\;1" start={wf(scene, 1, 'plus one')} size={90} />
      </Rw>
      <Tag x={960} y={720} c start={every} color={GRN} size={50}>every block still leaves 2</Tag>
    </Bg>
  );
};

// ---------- Solution 1: count ----------
const Sol1Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = L(scene);
  const Y = 210;
  const zero = wf(scene, 1, 'together');
  const only = wf(scene, 2, 'last');
  const mv = ease(f, only, 18);
  const one = wf(scene, 3, 'one');
  return (
    <Bg>
      <Vis b={only}>
        <Strip y={Y} o={(k) => (k === 7 ? 1 : 1 - 0.75 * ease(f, zero, 14))} />
        <RowLeaves y={Y + TH / 2 + 14} start={-99} end={zero} />
        {FULL.map((k) => <Leaves key={k} x={SX(k)} y={Y + TH / 2 + 14} start={-99} end={zero} size={48} label="2" />)}
        <Brace {...blockBrace(Y + 70)} label="506 blocks" start={l(0, 0)} color={GRN} size={52} />
        <Rw x={960} y={560} c gap={0}>
          <X tex="506 \times 2" start={wf(scene, 0, 'five hundred')} size={80} />
          <X tex="\;= 1{,}012" start={wf(scene, 0, "that's")} size={80} />
        </Rw>
        <Rw x={960} y={680} c gap={30}>
          <X tex="1{,}012 = 92 \times 11" start={wf(scene, 1, 'ninety-two')} size={80} />
          <Fx start={zero}><span style={{ background: GRN, color: '#fff', borderRadius: 999, padding: '4px 34px', fontSize: 60, fontWeight: 800 }}>leaves 0</span></Fx>
        </Rw>
      </Vis>
      <Vis a={only}>
        <Tile cx={SX(7) + (560 - SX(7)) * mv} cy={Y + (380 - Y) * mv} digits="12" size={SIZE} tint={2} scale={1 + 1.1 * mv} />
        <Tag x={560} y={520} c start={wf(scene, 2, 'twelve')} color={AMB} size={52}>the last two digits</Tag>
        <Rw x={860} y={380} gap={0}>
          <X tex="12 - 11" start={wf(scene, 2, 'take away')} size={110} />
          <X tex="\;= 1" start={one} size={110} />
        </Rw>
        <Confetti x={800} y={660} start={one} seed={7} />
        <Badge x={1020} y={690} value="1" start={one} />
        <Tag x={1220} y={655} start={wf(scene, 3, 'choice')} color={GRN} size={56}>Choice B</Tag>
      </Vis>
      <Chime at={l(3, 1) - 4} />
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
  const [s1, s2, s3, s4, s5, s6, s7] = [l(1, 0), l(2, 0), wf(scene, 3, 'one'), wf(scene, 4, 'blocks'), wf(scene, 5, 'give'), wf(scene, 6, 'ninety-two'), l(7, 0)];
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
  const tail: SignSpec[] = [
    { ch: '−', start: wf(scene, 3, 'minus one') }, // digit 1
    { ch: '+', start: wf(scene, 3, 'two minus') }, // digit 2
  ];
  const copy = wf(scene, 4, "that's");
  const blockAt = [wf(scene, 4, 'minus one'), wf(scene, 4, 'plus two'), wf(scene, 4, 'minus three'), wf(scene, 4, 'four minus')]; // digits 1..4
  const T3 = [640, 980, 1320];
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
        <Rw x={960} y={290} c gap={0}><X tex="100" start={wf(scene, 1, 'a hundred')} size={90} /> <X tex="\;= 99" start={wf(scene, 1, 'ninety-nine')} size={90} /> <X tex="\;{+}\;1" start={wf(scene, 1, 'plus one')} size={90} /></Rw>
        <Rw x={960} y={430} c gap={0}><X tex="99" start={wf(scene, 1, 'and ninety-nine')} size={90} /> <X tex="\;= 9 \times 11" start={wf(scene, 1, 'nine elevens')} size={90} /></Rw>
        <Tag x={960} y={560} c start={wf(scene, 1, 'so a hundred')} color={GRN} size={60}>each hundred acts like +1</Tag>
      </Vis>
      {/* L2 */}
      <Vis a={s2} b={s3}>
        <Rw x={960} y={250} c gap={0}><X tex="1{,}000" start={wf(scene, 2, 'a thousand')} size={84} /> <X tex="\;= 10 \times 100" start={wf(scene, 2, 'ten hundreds')} size={84} /></Rw>
        <Tag x={960} y={318} c start={wf(scene, 2, 'flips')} color={VIO} size={52}>flips back to −1</Tag>
        {cols.map((c, i) => (
          <div key={i}>
            <div style={{ position: 'absolute', left: c.x - 150, top: 560, width: 300, textAlign: 'center', fontSize: 50, fontWeight: 800, color: C.ink, opacity: ease(f, chartStart - 20 + i * 4, 10) }}>{c.name}</div>
            <div style={{ position: 'absolute', left: c.x - 150, top: 530, width: 300, height: 4, background: C.line, opacity: ease(f, chartStart - 20, 10) }} />
            <SignDot x={c.x} y={480} ch={c.ch} color={c.col} start={c.t} d={96} />
          </div>
        ))}
        <Fx start={chartStart - 14} style={{ position: 'absolute', left: 190, top: 480, fontSize: 70, fontWeight: 900, color: GREY, transform: 'translateY(-34px)' }}>…</Fx>
      </Vis>
      {/* L3: the extra digits */}
      <Vis a={s3} b={s4}>
        <Tile cx={620} cy={430} digits="12" size={130} spread={0.9} tint={2} signs={tail} />
        <Tag x={620} y={580} c start={s3 + 6} color={AMB} size={48}>the two extra digits</Tag>
        <Rw x={900} y={430} gap={0}>
          <X tex="2 - 1" start={wf(scene, 3, 'two minus')} size={110} />
          <X tex="\;= 1" start={wf(scene, 3, 'which')} size={110} />
        </Rw>
      </Vis>
      {/* L4: every block starts on a plus */}
      <Vis a={s4} b={s5}>
        <Fx start={s4 + 6} style={{ position: 'absolute', left: 330, top: 360, fontSize: 90, fontWeight: 900, color: GREY }}>…</Fx>
        {T3.map((cx, k) => (
          <div key={k}>
            <Tile
              cx={cx} cy={440} digits="1234" size={64} spread={0.95} tint={k % 2}
              signs={range(4).map((i) => ({ ch: i % 2 === 1 ? '+' : '−', start: k === 2 ? blockAt[i] : copy + (1 - k) * 8, ring: i === 3 && k === 2 ? wf(scene, 4, 'starts') : undefined }))}
            />
            <Leaves x={cx} y={440 + tileH(64) / 2 + 16} start={copy + (2 - k) * 8} label="gives 2" />
          </div>
        ))}
        <Fx start={s4 + 14} style={{ position: 'absolute', left: 1560, top: 410, fontSize: 48, fontWeight: 800, color: VIO }}>next block</Fx>
        <Rw x={960} y={700} c gap={0}>
          <X tex="4" start={wf(scene, 4, 'four minus')} size={84} /> <X tex="\;{-}\;3" start={wf(scene, 4, 'minus three')} size={84} /> <X tex="\;{+}\;2" start={wf(scene, 4, 'plus two')} size={84} /> <X tex="\;{-}\;1" start={wf(scene, 4, 'minus one')} size={84} />
          <X tex="\;= 2" start={copy} size={84} />
        </Rw>
      </Vis>
      {/* L5 */}
      <Vis a={s5} b={s6}>
        <Rw x={960} y={320} c gap={0}>
          <X tex="506 \times 2" start={wf(scene, 5, 'five hundred')} size={90} />
          <X tex="\;= 1{,}012" start={wf(scene, 5, 'one thousand')} size={90} />
        </Rw>
        <Rw x={960} y={520} c gap={0}>
          <X tex="1{,}012 + 1" start={wf(scene, 5, 'add')} size={90} />
          <X tex="\;= 1{,}013" start={wf(scene, 5, 'one thousand thirteen')} size={90} />
        </Rw>
      </Vis>
      {/* L6 */}
      <Vis a={s6} b={s7}>
        <Rw x={960} y={300} c gap={0}>
          <X tex="92 \times 11" start={wf(scene, 6, 'ninety-two')} size={90} />
          <X tex="\;= 1{,}012" start={wf(scene, 6, 'one thousand')} size={90} />
        </Rw>
        <Rw x={960} y={490} c gap={0}>
          <X tex="1{,}013 - 1{,}012" start={wf(scene, 6, 'one thousand', 12)} size={90} />
          <X tex="\;= 1" start={wf(scene, 6, 'one is')} size={90} />
        </Rw>
        <Fx start={wf(scene, 6, 'one is', 15)} style={{ position: 'absolute', left: 740, top: 610, fontSize: 64, fontWeight: 800, color: GRN }}>
          <span style={{ marginRight: 14 }}>✓</span>same answer
        </Fx>
      </Vis>
      {/* L7 */}
      <Vis a={s7}>
        <Card x={260} y={250} w={1400} start={s7 + 4} color={VIO} style={{ fontSize: 62, fontWeight: 800, lineHeight: 1.45, padding: '34px 50px' }}>
          <div>Dividing by 11?</div>
          <div>Read from the right: <span style={{ color: GRN }}>+</span> <span style={{ color: VIO }}>−</span> <span style={{ color: GRN }}>+</span> <span style={{ color: VIO }}>−</span></div>
          <div>Negative total? Add 11s.</div>
        </Card>
      </Vis>
    </Bg>
  );
};

// ---------- traps ----------
const Pill: React.FC<{ start: number; color?: string; children: React.ReactNode }> = ({ start, color = GREY, children }) => (
  <Fx start={start}><span style={{ background: color, color: '#fff', borderRadius: 999, padding: '4px 34px', fontSize: 56, fontWeight: 800 }}>{children}</span></Fx>
);

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = L(scene);
  const cur = f < l(1, 0) ? 0 : f < l(2, 0) ? 2 : f < l(4, 0) ? 3 : 4;
  const struck = [f >= wf(scene, 0, 'stopped') + 20, false, f >= wf(scene, 1, 'count') + 10, f >= wf(scene, 3, 'not') + 6, f >= wf(scene, 5, 'always') + 10];
  const rest = wf(scene, 1, 'count');
  const sumAt = wf(scene, 2, 'added');
  const left: SignSpec[] = range(4).map((i) => ({ ch: i % 2 === 0 ? '+' : '−', start: wf(scene, 4, 'starting') + i * 6, color: i % 2 === 0 ? GRN : VIO }));
  return (
    <Bg>
      {['0', '1', '2', '5', '10'].map((v, i) => {
        const active = cur === i;
        return (
          <div key={i} style={{ position: 'absolute', left: 90, top: 190 + i * 118, width: 270, background: active ? 'rgba(239,67,67,0.10)' : C.card, outline: active ? `4px solid ${ERR}` : undefined, borderRadius: 18, padding: '8px 26px', fontSize: 58, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', opacity: i === 1 ? 0.45 : struck[i] ? 0.55 : 1, display: 'flex', alignItems: 'center' }}>
            <span style={{ color: C.muted, fontSize: 48, marginRight: 14 }}>{'ABCDE'[i]}</span>
            {v}
            {i === 1 && <span style={{ marginLeft: 'auto', color: OK, fontSize: 50 }}>✓</span>}
            {struck[i] && <MarkIcon ok={false} size={48} x={218} y={14} start={0} />}
          </div>
        );
      })}
      {/* card A */}
      <Vis b={l(1, 0)}>
        {[600, 820, 1040, 1420].map((x, k) => <Tile key={k} cx={x} cy={340} digits="1234" size={60} tint={k % 2} />)}
        <div style={{ position: 'absolute', left: 1190, top: 290, fontSize: 80, fontWeight: 900, color: GREY }}>…</div>
        <Tile cx={1630} cy={340} digits="12" size={60} tint={2} dim={f >= wf(scene, 0, 'forgot')} />
        <Tag x={1630} y={420} c start={wf(scene, 0, 'forgot')} color={ERR} size={48}>forgot!</Tag>
        <Rw x={1100} y={580} c gap={30}>
          <X tex="1{,}012 = 92 \times 11" start={wf(scene, 0, 'forgot', 8)} size={80} />
          <Pill start={wf(scene, 0, 'last', 10)}>leaves 0</Pill>
        </Rw>
      </Vis>
      {/* card C */}
      <Vis a={l(1, 0)} b={l(2, 0) + 14}>
        <Tile cx={720} cy={360} digits="1234" size={84} tint={0} />
        <Leaves x={720} y={450} start={wf(scene, 1, 'one block')} size={48} />
        {range(3).map((k) => (
          <Tile key={k} cx={1040 + k * 270} cy={360} digits="1234" size={84} tint={(k + 1) % 2} o={0.35 + 0.65 * ease(f, rest + k * 6, 10)} />
        ))}
        <Tag x={1180} y={560} c start={rest} color={ERR} size={56}>count all 506 blocks!</Tag>
      </Vis>
      {/* card D */}
      <Vis a={l(2, 0)} b={l(4, 0)}>
        <Rw x={1140} y={250} c gap={0}><X tex="1 + 2 + 3 + 4 = 10" start={sumAt} size={72} /></Rw>
        <Rw x={1140} y={390} c gap={0}><X tex="506 \times 10 + 1 + 2 = 5{,}063" start={wf(scene, 2, 'five thousand')} size={72} /></Rw>
        <Rw x={1140} y={540} c gap={30}>
          <X tex="5{,}063 \div 9" start={wf(scene, 2, 'divided')} size={72} />
          <Pill start={wf(scene, 2, 'nine')}>leaves 5</Pill>
        </Rw>
        <Rw x={1140} y={710} c>
          <W start={l(3, 0.05)} size={60} color={VIO}>digit sum: for 9, not for 11</W>
        </Rw>
      </Vis>
      {/* card E */}
      <Vis a={l(4, 0)}>
        <Tile cx={700} cy={300} digits="1234" size={80} spread={0.9} tint={0} signs={left} />
        <div style={{ position: 'absolute', left: 940, top: 250, fontSize: 90, fontWeight: 900, color: GREY }}>…</div>
        <Tile cx={1200} cy={300} digits="12" size={80} spread={0.9} tint={2} signs={left.slice(0, 2)} />
        <Tag x={520} y={390} start={wf(scene, 4, 'left')} color={ERR} size={48}>starts on the left</Tag>
        <Rw x={1440} y={300} gap={0}><X tex="-1{,}013" start={wf(scene, 4, 'minus one')} size={72} /></Rw>
        <Rw x={1100} y={600} c>
          <X tex="-1{,}013 + 1{,}012 = -1" start={wf(scene, 5, 'minus one')} size={72} />
        </Rw>
        <Rw x={1100} y={720} c>
          <X tex="-1 + 11 = 10" start={wf(scene, 5, 'ten')} size={72} />
        </Rw>
        <Fx start={wf(scene, 5, 'ones digit')} style={{ position: 'absolute', left: 1216, top: 370, fontSize: 80, fontWeight: 900, color: GRN, lineHeight: 1 }}>↑</Fx>
        <Tag x={1230} y={445} c start={wf(scene, 5, 'ones digit')} color={GRN} size={48}>start here</Tag>
      </Vis>
    </Bg>
  );
};

// ---------- variant ----------
const VStrip: React.FC<{ y: number; start?: number }> = ({ y, start }) => <Strip y={y} digits="1357" tail="13" start={start} />;
const Variant: SceneComponent = ({ scene }) => {
  const l = L(scene);
  const Y = 610;
  return (
    <Bg>
      <Card x={110} y={150} w={1700} start={-99} style={{ padding: '22px 40px', textAlign: 'center', fontSize: 52, fontWeight: 600, lineHeight: 1.3 }}>
        <div>A 50-digit number is made by writing 1357 over and over.</div>
        <Fx start={l(1, 0.02)} style={{ display: 'block' }}>What is the remainder when it is divided by 11?</Fx>
      </Card>
      <VStrip y={Y} start={l(0, 0.1)} />
      <Brace {...stripBrace(Y)} label="50 digits" start={wf(scene, 0, 'fifty-digit')} size={52} />
    </Bg>
  );
};

const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={120} y={150} w={1180} start={-99} style={{ padding: '22px 36px', fontSize: 48, fontWeight: 600, lineHeight: 1.3 }}>
      <div>A 50-digit number is made by writing 1357 over and over.</div>
      <div>What is the remainder when it is divided by 11?</div>
    </Card>
    <Countdown scene={scene} seconds={5} x={1560} y={580} tick={TICK} />
  </Bg>
);

const VariantAnswer: SceneComponent = ({ scene }) => {
  const l = L(scene);
  const Y = 470;
  const [s1, s3] = [l(1, 0), wf(scene, 3, 'four')]; // "= 4" stays 2 s
  const six = wf(scene, 5, 'six');
  return (
    <Bg>
      <Vis b={s1}>
        <Rw x={960} y={230} c gap={0}>
          <X tex="50" start={wf(scene, 0, 'fifty')} size={84} />
          <X tex="\;= 12 \times 4" start={wf(scene, 0, 'twelve')} size={84} />
          <X tex="\;{+}\;2" start={wf(scene, 0, 'two extra')} size={84} />
        </Rw>
        <VStrip y={Y} />
        <Brace {...blockBrace(Y)} label="12 blocks" start={wf(scene, 0, 'twelve')} color={GRN} size={52} />
      </Vis>
      <Vis a={s1} b={s3}>
        <Tile cx={540} cy={330} digits="13" size={96} spread={0.9} tint={2} signs={[{ ch: '−', start: wf(scene, 1, 'minus one') }, { ch: '+', start: wf(scene, 1, 'three minus') }]} />
        <Rw x={900} y={330} gap={0}>
          <X tex="3 - 1" start={wf(scene, 1, 'three minus')} size={80} />
          <X tex="\;= 2" start={wf(scene, 1, "that's")} size={80} />
        </Rw>
        <Vis a={l(2, 0)}>
          <Tile
            cx={540} cy={650} digits="1357" size={96} spread={0.8} tint={0}
            signs={[
              { ch: '−', start: wf(scene, 2, 'minus one') },
              { ch: '+', start: wf(scene, 2, 'plus three') },
              { ch: '−', start: wf(scene, 2, 'minus five') },
              { ch: '+', start: wf(scene, 2, 'seven') },
            ]}
          />
          <Rw x={900} y={650} gap={0}>
            <X tex="7" start={wf(scene, 2, 'seven')} size={80} /> <X tex="\;{-}\;5" start={wf(scene, 2, 'minus five')} size={80} /> <X tex="\;{+}\;3" start={wf(scene, 2, 'plus three')} size={80} /> <X tex="\;{-}\;1" start={wf(scene, 2, 'minus one')} size={80} />
            <X tex="\;= 4" start={wf(scene, 2, "that's")} size={80} />
          </Rw>
        </Vis>
      </Vis>
      <Vis a={s3}>
        <Rw x={700} y={270} c gap={0}><X tex="12 \times 4" start={s3} size={84} /> <X tex="\;= 48" start={wf(scene, 3, 'forty-eight')} size={84} /></Rw>
        <Rw x={700} y={420} c gap={0}><X tex="48 + 2" start={wf(scene, 3, 'plus two')} size={84} /> <X tex="\;= 50" start={wf(scene, 3, 'fifty')} size={84} /></Rw>
        <Rw x={700} y={570} c gap={0}><X tex="44 = 4 \times 11" start={wf(scene, 4, 'four elevens')} size={84} /></Rw>
        <Rw x={700} y={720} c gap={0}><X tex="50 - 44" start={wf(scene, 4, 'leaves')} size={84} /> <X tex="\;= 6" start={six} size={84} /></Rw>
      </Vis>
      <Confetti x={1420} y={500} start={six} seed={11} />
      <Badge x={1420} y={500} value="6" start={six} />
      <Chime at={l(5, 1) - 4} />
    </Bg>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const l = L(scene);
  const steps = [
    { t: 'One block', at: wf(scene, 1, 'one block'), col: GRN },
    { t: 'How many blocks', at: wf(scene, 1, 'count'), col: VIO },
    { t: 'Extra digits', at: wf(scene, 1, 'extra'), col: AMB },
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
          <Card key={i} x={120 + i * 580} y={260} w={540} start={s.at - 10} color={s.col} style={{ textAlign: 'center', padding: '30px 20px', height: 420 }}>
            <div style={{ width: 90, height: 90, borderRadius: '50%', background: s.col, color: '#fff', fontSize: 60, fontWeight: 900, lineHeight: '90px', margin: '0 auto 20px' }}>{i + 1}</div>
            <div style={{ fontSize: 52, fontWeight: 900, lineHeight: 1.2, whiteSpace: 'nowrap' }}>{s.t}</div>
            <div style={{ marginTop: 26, display: 'flex', gap: 12, justifyContent: 'center', alignItems: 'center', fontSize: 52, fontWeight: 900 }}>
              {i === 0 && <MiniTile size={52} tint={0} start={-99} />}
              {i === 1 && (
                <>
                  <MiniTile size={52} tint={0} start={-99} />
                  <MiniTile size={52} tint={1} start={-99} />
                  <span style={{ color: GREY }}>…</span>
                </>
              )}
              {i === 2 && <MiniTile size={52} tint={2} start={-99} digits="12" />}
            </div>
          </Card>
        ))}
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
  'sol1-one': Sol1One,
  'sol1-slide': Sol1Slide,
  'sol1-tail': Sol1Tail,
  'sol1-count': Sol1Count,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null);

// ---------- thumbnail ----------
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a">What's Left</span>, <span key="b" style={{ color: ERR }}>Over?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 620 }}>
      <Tile cx={130} cy={200} digits="1234" size={76} tint={0} />
      <Tile cx={380} cy={200} digits="1234" size={76} tint={1} />
      <Tile cx={630} cy={200} digits="1234" size={76} tint={0} />
      <div style={{ position: 'absolute', left: 330, top: 380, transform: 'translateX(-50%)', background: VIO, color: '#fff', borderRadius: 999, padding: '0 60px', fontSize: 110, fontWeight: 900, lineHeight: '150px', whiteSpace: 'nowrap' }}>÷ 11</div>
    </div>
  </ThumbFrame>
);
