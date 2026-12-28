import { useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { Answer } from '../../lib/ui';
import { SignOff } from '../../lib/Brand';
import { at, Explainer, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { AMB, BLU, CHIME, Card, Chime, Fx, NEVER, Pl, RED, Row, SLATE, SLUG, Say, TICK } from './parts';
import { Brush, MINUS, PLUS, RowRing, Tiles, V4, latest, type Spec } from './tiles';
import WORDS from './words.json';

export { SLUG };

const G = PLUS;
const V = MINUS;
const GREYT = '#9aa0ad';
const tt = (scene: Scene) => (i: number, p = 0) => at(scene, i, p);
const on = (idx: number[], a: number, b?: number) => (i: number): Spec | undefined => (idx.includes(i) ? [a, b] : undefined);

// ---------- word timing (words.json) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
/** Scene-relative frame of a spoken phrase in line i; throws when the phrase is not spoken. */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const tk = toks(phrase);
  let seen = 0;
  for (let k = 0; k + tk.length <= ws.length; k++) {
    if (tk.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frames of a run of spoken words in order (other words in between are skipped). */
const sq = (s: Scene, i: number, words: string) => {
  const ws = WS(s, i);
  let cur = 0;
  return words.split(' ').map((w) => {
    let k = cur;
    while (k < ws.length && ws[k][0] !== w) k++;
    if (k >= ws.length) throw new Error(`word "${w}" not found in line ${i} of ${s.id}`);
    cur = k + 1;
    return s.lines[i].from + ws[k][1];
  });
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

/** One equation whose parts (KaTeX) appear when spoken; every layer has the full width, so nothing shifts. */
const Seq: React.FC<{ x: number; y: number; parts: [string, number][]; size?: number; center?: boolean; out?: number }> = ({ x, y, parts, size = 72, center, out }) => (
  <>
    {parts.map(([, st], k) => (
      <Row key={k} x={x} y={y} center={center} size={size} start={st} out={out} tex={parts.map(([p], j) => (j === k ? p : `\\phantom{${p}}`)).join(' ')} />
    ))}
  </>
);

// ---------- question text + choices ----------
const hl = (a: number): React.CSSProperties => ({ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${a * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 4px', fontWeight: a > 0 ? 900 : 700 });
const QP: React.FC<{ size?: number; m1?: number; m2?: number; m3?: number }> = ({ size = 54, m1 = NEVER, m2 = NEVER, m3 = NEVER }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ fontSize: size, fontWeight: 700, lineHeight: 1.4 }}>
      How many positive integers <span style={hl(ease(f, m1, 18))}>less than 729</span> <span style={hl(ease(f, m2, 18))}>use only the digits 0 and 1 in base 3</span> and are{' '}
      <span style={hl(ease(f, m3, 18))}>divisible by 4</span>?
    </div>
  );
};
const CH = ['9', '15', '19', '20', '21'];
const Chips: React.FC<{ x: number; y: number; start: number; size?: number; w?: number; gap?: number }> = ({ x, y, start, size = 60, w = 290, gap = 28 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap }}>
      {CH.map((c, i) => (
        <div key={i} style={{ ...fadeUp(f, start + i * 4, 10), width: w, boxSizing: 'border-box', background: C.card, border: '5px solid transparent', borderRadius: 22, padding: '10px 0', fontSize: size, fontWeight: 900, textAlign: 'center', boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
          <span style={{ color: C.muted, fontSize: size * 0.62, marginRight: 14 }}>{'ABCDE'[i]}</span>
          {c}
        </div>
      ))}
    </div>
  );
};

/** Latest text from a list of [frame, text]. */
const Ct: React.FC<{ cx: number; y: number; color: string; list: [number, string][]; size?: number }> = ({ cx, y, color, list, size = 52 }) => {
  const f = useCurrentFrame();
  const s = latest(f, list);
  if (!s) return null;
  return (
    <div style={{ position: 'absolute', left: cx - 400, width: 800, top: y, display: 'flex', justifyContent: 'center' }}>
      <div style={{ background: color, color: '#fff', borderRadius: 999, padding: '8px 34px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap' }}>{s}</div>
    </div>
  );
};

/** A small grid of sums: column heads, row heads, cells. */
const Grid: React.FC<{ x: number; y: number; cols: number[]; rows: number[]; start: number; step?: number; grey?: boolean; cw?: number }> = ({ x, y, cols, rows, start, step = 12, grey, cw = 210 }) => (
  <Fx start={start}>
    {cols.map((c, k) => (
      <Say key={c} x={x + 130 + k * cw} y={y} w={cw} size={52} weight={900} color={grey ? GREYT : V} align="center">{c}</Say>
    ))}
    {rows.map((r, i) => (
      <Fx key={r} start={start + 6 + i * step}>
        <Say x={x} y={y + 70 + i * 70} w={130} size={52} weight={900} color={grey ? GREYT : G} align="center">{r}</Say>
        {cols.map((c, k) => (
          <Say key={c} x={x + 130 + k * cw} y={y + 70 + i * 70} w={cw} size={52} weight={800} color={grey ? GREYT : C.ink} align="center">{r + c}</Say>
        ))}
      </Fx>
    ))}
  </Fx>
);

// ---------- dots ----------
const D = 44;
const Dot: React.FC<{ x: number; y: number; color?: string; ring?: boolean }> = ({ x, y, color = SLATE, ring }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: D, height: D, boxSizing: 'border-box', borderRadius: '50%', background: ring ? 'transparent' : color, border: ring ? `5px dashed ${V}` : undefined }} />
);
/** A group of four slots; `slots` says what sits in each: 'd' dot, 'r' dashed ring, 'p' green dot. */
const Grp: React.FC<{ x: number; y: number; slots?: string }> = ({ x, y, slots = 'dddd' }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: 4 * (D + 8) + 12, height: D + 24, boxSizing: 'border-box', border: `4px solid #b9bfcc`, borderRadius: 20, background: '#fff' }}>
    {slots.split('').map((s, k) => (s === ' ' ? null : <Dot key={k} x={10 + k * (D + 8)} y={8} color={s === 'p' ? G : SLATE} ring={s === 'r'} />))}
  </div>
);
const Mv: React.FC<{ from: [number, number]; to: [number, number]; start: number; ring?: boolean; green?: boolean }> = ({ from, to, start, ring, green }) => {
  const f = useCurrentFrame();
  const e = ease(f, start, 24);
  return <Dot x={from[0] + (to[0] - from[0]) * e} y={from[1] + (to[1] - from[1]) * e} color={green ? G : SLATE} ring={ring} />;
};
const GW = 4 * (D + 8) + 12;

// ============================== intro ==============================
const PATS = [[1, 0, 1, 0, 0, 1], [0, 1, 0, 1, 1, 0], [1, 1, 0, 0, 1, 0], [0, 0, 1, 1, 0, 1]];
const Intro: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const f = useCurrentFrame();
  const T = [t(0, 0.5), t(0, 0.8), t(1, 0.2), t(1, 0.45)];
  const ban = ease(f, wf(scene, 0, 'no'), 12);
  const drop = ease(f, wf(scene, 0, 'twos', 0, 8), 12);
  return (
    <>
      <Tiles cy={420} popAt={() => -100} labelAt={() => wf(scene, 0, 'twos', 0, 20)} tag="base 3" tagAt={wf(scene, 0, 'base')} on={(i) => PATS.map((p, j) => (p[i] ? ([T[j], T[j + 1]] as [number, number?]) : null)).filter(Boolean) as [number, number?][]} />
      <div style={{ position: 'absolute', left: 960 - 80, top: 150, width: 160, height: 160, boxSizing: 'border-box', borderRadius: 22, background: '#e6e8ee', border: '4px solid #b9bfcc', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 96, fontWeight: 900, opacity: 1 - drop }}>
        2
        <div style={{ position: 'absolute', inset: -14, borderRadius: '50%', border: `10px solid ${RED}`, opacity: ban, transform: `scale(${1.4 - 0.4 * ban})` }} />
        <div style={{ position: 'absolute', left: -14, right: -14, top: '50%', height: 10, background: RED, opacity: ban, transform: 'rotate(-45deg)' }} />
      </div>
      <Say x={960} y={640} w={1500} start={wf(scene, 1, 'exactly')} size={64} weight={900} color={C.ink} align="center">Your guess: exactly 1/4 divisible by 4?</Say>
      {['fewer', 'exactly', 'more'].map((s, k) => (
        <Pl key={s} cx={620 + k * 340} y={760} start={wf(scene, 1, 'divisible') + k * 4} color={BLU} size={56}>{s}</Pl>
      ))}
    </>
  );
};

// ============================== question ==============================
const Question: SceneComponent = ({ scene }) => {
  return (
    <>
      <Card x={100} y={110} w={1720} start={6}>
        <div style={{ padding: '18px 40px' }}>
          <QP size={56} m1={wf(scene, 0, 'less than')} m2={wf(scene, 1, 'only')} m3={wf(scene, 1, 'divisible')} />
        </div>
      </Card>
      <Chips x={150} y={520} start={-100} />
    </>
  );
};

// ============================== asked ==============================
const Asked: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const pop0 = wf(scene, 0, 'at most');
  const one = wf(scene, 2, 'one');
  const tws = wf(scene, 2, 'twenty seven');
  return (
    <>
      <Row x={960} y={110} center tex="729 = 3^6 = 1000000_{3}" size={72} start={wf(scene, 0, 'seven')} />
      <Tiles cy={400} popAt={(i) => pop0 + i * 5} labelAt={(i) => wf(scene, 1, 'worth') + (5 - i) * 7} on={(i) => (i === 5 ? [one] : i === 2 ? [tws] : undefined)} />
      {[0, 1, 2, 3, 4].map((j) => (
        <Say key={j} x={560 + j * 200} y={500} w={190} size={48} weight={900} color={BLU} align="center" start={wf(scene, 1, 'times') + (4 - j) * 7}>{'← ×3'}</Say>
      ))}
      <Pl cx={960} y={600} start={wf(scene, 1, 'zero')} out={t(2, 0)} color={G} size={56}>0 = off, 1 = on</Pl>
      <Row x={960} y={590} center tex="001001_{3} = 1001_{3}" size={72} start={tws + 18} />
      <Seq x={960} y={720} center size={76} parts={[['1 + 27', wf(scene, 3, 'one')], ['= 28', wf(scene, 3, 'twenty eight')], ['= 4 \\times 7 \\;\\checkmark', wf(scene, 3, 'four')]]} />
    </>
  );
};

// ============================== try1 ==============================
const Try1: SceneComponent = ({ scene }) => (
  <>
    <Card x={80} y={110} w={1130}>
      <div style={{ padding: '14px 28px' }}>
        <QP size={50} m1={-100} m2={-100} m3={-100} />
      </div>
    </Card>
    <Chips x={80} y={430} start={-100} size={48} w={212} gap={12} />
    <div style={{ position: 'absolute', left: -315, top: 0 }}>
      <Tiles cy={680} size={120} pitch={170} tag="base 3" tagAt={-100} />
    </div>
    <Countdown scene={scene} seconds={5} x={1570} y={600} tick={TICK} />
  </>
);

// ============================== signs ==============================
const Signs: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const X = 760;
  const SX = 960 - (680 + GW) / 2;
  const eqs: [string, number][] = [['27 = 28 - 1', 0.1], ['81 = 80 + 1', 0.35], ['243 = 244 - 1', 0.6]];
  return (
    <>
      <Fx start={t(0, 0.05)} out={t(2, 0)}>
        <Row x={100} y={140} tex="1 = 0 + 1" size={72} start={t(0, 0.2)} />
        <Dot x={X} y={160} color={G} />
        <Row x={100} y={290} tex="3 = 4 - 1" size={72} start={wf(scene, 1, 'three')} />
        <Fx start={wf(scene, 1, 'short')}>
          <Grp x={X} y={290} slots="dddr" />
        </Fx>
        <Row x={100} y={440} tex="9 = 8 + 1" size={72} start={wf(scene, 1, 'nine')} />
        <Fx start={wf(scene, 1, 'one extra')}>
          <Grp x={X} y={440} />
          <Grp x={X + GW + 30} y={440} />
          <Dot x={X + 2 * (GW + 30)} y={460} color={G} />
        </Fx>
      </Fx>
      <Fx start={t(2, 0)} out={t(3, 0)}>
        {[0, 1, 2].map((k) => (
          <Fx key={k} start={t(2, 0.08 + k * 0.05)}>
            <Grp x={100 + k * 340} y={260} />
            <Mv from={[100 + k * 340 + GW + 10, 270]} to={[1100 + 10 + k * (D + 8), 470]} start={wf(scene, 2, 'triple')} green />
          </Fx>
        ))}
        <Fx start={wf(scene, 2, 'triple')}>
          <div style={{ position: 'absolute', left: 1100, top: 460, width: GW, height: D + 24, boxSizing: 'border-box', border: '4px solid #b9bfcc', borderRadius: 20 }} />
          <Dot x={1100 + 10 + 3 * (D + 8)} y={470} ring />
        </Fx>
        <Pl cx={960} y={640} start={wf(scene, 2, 'one short')} color={V} size={56}>3 extra + 1 gap = one short</Pl>
      </Fx>
      <Fx start={t(3, 0)} out={t(4, 0)}>
        {[0, 1, 2].map((k) => (
          <Fx key={k} start={t(3, 0.08 + k * 0.05)}>
            <Grp x={SX + k * 340} y={360} slots={k < 2 ? 'dddr' : 'rrdr'} />
          </Fx>
        ))}
        {/* two dots of the last group fill the first two gaps: 4 + 4 + 1 */}
        <Fx start={t(3, 0.18)}>
          {[0, 1].map((k) => (
            <Mv key={k} from={[SX + 680 + 14 + k * (D + 8), 372]} to={[SX + k * 340 + 14 + 3 * (D + 8), 372]} start={wf(scene, 3, "that's") - 6 + k * 6} />
          ))}
        </Fx>
        <Fx start={wf(scene, 3, 'one extra')}>
          <Dot x={SX + 680 + 14 + 2 * (D + 8)} y={372} color={G} />
        </Fx>
        <Pl cx={960} y={640} start={wf(scene, 3, 'one extra')} color={G} size={56}>4 + 4 + 1: one extra</Pl>
      </Fx>
      <Fx start={t(4, 0)}>
        {eqs.map(([s, p], k) => (
          <Row key={s} x={180 + (k % 2) * 800} y={115 + Math.floor(k / 2) * 95} tex={s} size={64} start={t(4, p * 0.5)} />
        ))}
      </Fx>
      <Tiles cy={490} size={140} start={t(4, 0.1)} labelAt={() => -100} badgeAt={(i) => wf(scene, 4, 'take') + (5 - i) * 10} />
      <Pl cx={640} y={690} start={wf(scene, 4, 'three plus')} color={G} size={56}>3 plus places</Pl>
      <Pl cx={1280} y={690} start={wf(scene, 4, 'three minus')} color={V} size={56}>3 minus places</Pl>
    </>
  );
};

// ============================== score ==============================
const NL: React.FC<{ y: number; vals: number[]; hot: number[]; hotAt: number; start: number; size?: number; pitch?: number }> = ({ y, vals, hot, hotAt, start, size = 64, pitch = 150 }) => {
  const f = useCurrentFrame();
  const e = ease(f, hotAt, 12);
  const n = vals.length;
  return (
    <Fx start={start}>
      <div style={{ position: 'absolute', left: 960 - (n * pitch) / 2, width: n * pitch, top: y + 96, height: 6, background: '#b9bfcc' }} />
      {vals.map((v, k) => {
        const h = hot.includes(v);
        return (
          <div key={v} style={{ position: 'absolute', left: 960 + (k - (n - 1) / 2) * pitch - 55, top: y - 4, width: 110, height: 90, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, borderRadius: 24, border: h ? `${Math.round(8 * e)}px solid ${C.green}` : '0 solid transparent', opacity: h ? 1 : 1 - 0.7 * e, color: h && e > 0.5 ? C.green : C.ink }}>
            {v < 0 ? `−${-v}` : v}
          </div>
        );
      })}
    </Fx>
  );
};

const Score: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const pp = wf(scene, 3, 'plus one');
  const pm = wf(scene, 3, 'minus one');
  const zero = wf(scene, 3, 'zero');
  return (
    <>
      <Tiles cy={320} badgeAt={() => -100} on={on([2, 5], wf(scene, 3, 'twenty seven'))} />
      <Fx start={t(0, 0.2)} out={t(1, 0)}>
        <Pl cx={960} y={540} start={wf(scene, 0, 'plus one')} color={G} size={52}>1 in a + place: +1</Pl>
        <Pl cx={960} y={640} start={wf(scene, 0, 'minus one')} color={V} size={52}>1 in a − place: −1</Pl>
        <Pl cx={960} y={740} start={wf(scene, 0, 'minus one', 1, 10)} color={SLATE} size={52}>0: nothing</Pl>
      </Fx>
      <Fx start={t(1, 0.1)} out={t(2, 0)}>
        <Row x={960} y={540} center tex="1 + 27 = (0 + 1) + (28 - 1) = {\color{#9aa0ad}28} + (1 - 1)" size={60} start={wf(scene, 1, 'take')} />
        <Pl cx={640} y={680} start={wf(scene, 1, 'multiples')} color={SLATE} size={50}>28 = multiple of 4</Pl>
        <Pl cx={1300} y={680} start={wf(scene, 1, 'score')} color={G} size={50}>(1 − 1) = score</Pl>
      </Fx>
      <Fx start={t(2, 0.05)} out={t(3, 0)}>
        <Card x={260} y={520} w={1400} h={290} start={wf(scene, 2, 'multiple')} color={BLU}>
          <Say x={700} y={12} w={1300} size={56} weight={900} align="center" start={wf(scene, 2, 'number')}>number is a multiple of 4</Say>
          <Row x={700} y={80} center tex="\Longleftrightarrow" size={72} start={wf(scene, 2, 'exactly')} />
          <Say x={700} y={186} w={1300} size={56} weight={900} color={G} align="center" start={wf(scene, 2, 'its')}>score is a multiple of 4</Say>
        </Card>
      </Fx>
      <Fx start={pp} out={t(4, 0)}>
        <Seq x={960} y={560} center size={100} parts={[['(+1)', pp], ['+ (-1)', pm], ['= 0 \\;\\checkmark', zero]]} />
      </Fx>
      <NL y={600} vals={[-3, -2, -1, 0, 1, 2, 3]} hot={[0]} hotAt={wf(scene, 4, 'only zero')} start={t(4, 0.1)} />
    </>
  );
};

// ============================== sol1-zero ==============================
const PAIRS_P = ['{1, 9}', '{1, 81}', '{9, 81}'];
const PAIRS_M = ['{3, 27}', '{3, 243}', '{27, 243}'];
const Zero: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const pOn = wf(scene, 3, 'pick');
  const s = [0, 1, 2].map((j) => wf(scene, 3, 'leave', 0, j * 14));
  const mOn = wf(scene, 3, 'same');
  const m = [0, 1, 2].map((j) => wf(scene, 3, 'same', 0, 12 + j * 10));
  const end = t(4, 0);
  const leftP = [1, 3, 5]; // plus tile left out at each step: 81, 9, 1
  const leftM = [0, 2, 4]; // minus tile left out at each step: 243, 27, 3
  const onFn = (i: number): Spec | undefined => {
    const L: [number, number?][] = [];
    if (leftP.includes(i)) {
      L.push([pOn, s[0]]);
      [0, 1, 2].filter((j) => leftP[j] !== i).forEach((j) => L.push([s[j], j < 2 ? s[j + 1] : mOn]));
    } else {
      L.push([mOn, m[0]]);
      [0, 1, 2].filter((j) => leftM[j] !== i).forEach((j) => L.push([m[j], j < 2 ? m[j + 1] : end]));
    }
    return L;
  };
  const cols = [3, 27, 243];
  const rows = [1, 9, 81];
  return (
    <>
      <Tiles cy={242} size={120} pitch={170} badgeAt={() => -100} on={onFn} />
      <Fx start={t(0, 0.1)} out={t(2, 0)}>
        <Pl cx={960} y={470} start={wf(scene, 0, 'many')} color={BLU} size={56}>score 0: same number of + and −</Pl>
        <Say x={960} y={590} w={1500} size={54} weight={800} color={GREYT} align="center" start={wf(scene, 1, 'number zero')}>0 of each = the number 0, not positive</Say>
      </Fx>
      <Fx start={wf(scene, 2, 'three')} out={t(3, 0)}>
        <Grid x={520} y={430} cols={cols} rows={rows} start={wf(scene, 2, 'three')} />
        <Seq x={1420} y={600} size={76} parts={[['3 \\times 3', wf(scene, 2, 'times')], ['= 9', wf(scene, 2, 'nine')]]} />
      </Fx>
      <Fx start={t(3, 0.1)} out={t(4, 0)}>
        <Say x={150} y={440} w={500} size={52} weight={900} color={G} start={pOn}>plus pairs</Say>
        {PAIRS_P.map((p, k) => (
          <Say key={p} x={150} y={510 + k * 70} w={300} size={52} weight={800} start={s[k]}>{p}</Say>
        ))}
        <Pl cx={600} y={560} start={s[2] + 8} color={G} size={52}>3 pairs</Pl>
        <Say x={900} y={440} w={500} size={52} weight={900} color={V} start={mOn}>minus pairs</Say>
        {PAIRS_M.map((p, k) => (
          <Say key={p} x={900} y={510 + k * 70} w={330} size={52} weight={800} start={m[k]}>{p}</Say>
        ))}
        <Pl cx={1400} y={560} start={m[2] + 8} color={V} size={52}>3 pairs</Pl>
      </Fx>
      <Fx start={wf(scene, 4, 'three')}>
        <Grid x={520} y={430} cols={[30, 246, 270]} rows={[10, 82, 90]} start={wf(scene, 4, 'three')} />
        {['1 + 9 =', '1 + 81 =', '9 + 81 ='].map((s, k) => (
          <Say key={s} x={360} y={500 + k * 70} w={260} size={52} weight={800} color={G} align="center">{s}</Say>
        ))}
        <Say x={960} y={740} w={1700} size={48} weight={800} color={V} align="center">30 = 3 + 27, &nbsp; 246 = 3 + 243, &nbsp; 270 = 27 + 243</Say>
        <Seq x={1420} y={600} size={76} parts={[['3 \\times 3', wf(scene, 4, 'times')], ['= 9', wf(scene, 4, 'nine')]]} />
      </Fx>
    </>
  );
};

// ============================== sol1-all ==============================
const All: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const four = wf(scene, 1, 'four times');
  return (
    <>
      <Tiles cy={330} badgeAt={() => -100} on={on([0, 1, 2, 3, 4, 5], wf(scene, 0, 'every'))} />
      <Fx start={wf(scene, 0, 'every')} out={t(1, 0)}>
        <Row x={960} y={540} center tex="111111_{3}" size={96} start={wf(scene, 0, 'on')} />
        <Pl cx={960} y={680} start={wf(scene, 0, 'one way')} color={BLU} size={56}>1 way</Pl>
      </Fx>
      <Fx start={t(1, 0.1)} out={t(2, 0)}>
        <Seq x={960} y={545} center size={72} parts={[['1 + 3 + 9 + 27 + 81 + 243', wf(scene, 1, 'add')], ['= 364', wf(scene, 1, 'sixty four')]]} />
        <Seq x={960} y={660} center size={80} parts={[['364 = 4 \\times 91', four], ['\\;\\checkmark', four + 70]]} />
        <Pl cx={1560} y={680} start={wf(scene, 1, 'one more')} color={BLU} size={52}>+1 number</Pl>
      </Fx>
      <Seq x={120} y={560} size={96} parts={[['9 + 9 + 1', wf(scene, 2, 'nine')], ['= 19', wf(scene, 2, 'nineteen')]]} />
      <Pl cx={960} y={715} start={wf(scene, 2, 'choice')} color={C.green} size={56}>Choice C</Pl>
      <Answer x={1690} y={660} value="19" start={lineEnd(scene, 2)} chime={CHIME} />
    </>
  );
};

// ============================== sol2-paint ==============================
const Shrink: React.FC<{ at: number; children: React.ReactNode }> = ({ at: a, children }) => {
  const f = useCurrentFrame();
  const e = ease(f, a, 16);
  if (e >= 0.99) return null;
  return <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transformOrigin: '960px 640px', transform: `scale(${1 - 0.6 * e})`, opacity: 1 - e }}>{children}</div>;
};
const Paint: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const f = useCurrentFrame();
  const t2 = wf(scene, 2, 'three minus');
  const t3a = wf(scene, 3, 'adds');
  const t3b = wf(scene, 3, 'removes');
  const paintFn = (i: number): Spec | undefined => {
    if ([0, 4].includes(i)) return [t2];
    if (i === 2) return [t2, t3b];
    if (i === 3) return [t3a];
    return undefined;
  };
  const onFn = (i: number): Spec | undefined => (i === 3 ? [t3a] : i === 2 ? [t3b] : undefined);
  const bb = ease(f, wf(scene, 0, 'paint'), 14);
  return (
    <>
      <Tiles cy={330} badgeAt={() => -100} on={onFn} paint={paintFn} />
      <Shrink at={wf(scene, 0, 'cases')}>
        <Row x={960} y={520} center tex="1 \text{ of each: } 9" size={72} />
        <Row x={960} y={620} center tex="2 \text{ of each: } 9" size={72} />
        <Row x={960} y={720} center tex="3 \text{ of each: } 1" size={72} />
      </Shrink>
      <div style={{ position: 'absolute', left: 960 - 90, top: 560, width: 180, height: 180, opacity: bb * (1 - ease(f, at(scene, 1, 0), 8)), transform: `scale(${0.4 + 0.6 * bb}) rotate(${(1 - bb) * -40}deg)` }}>
        <Brush s={170} />
      </div>
      <Fx start={wf(scene, 1, 'paint')} out={wf(scene, 3, 'so')}>
        <Card x={360} y={540} w={1200} h={160} start={wf(scene, 1, 'paint')} color={AMB}>
          <Say x={40} y={2} w={1100} size={56} weight={900} color={G} start={wf(scene, 1, 'plus')}>+ place: paint when ON</Say>
          <Say x={40} y={70} w={1100} size={56} weight={900} color={V} start={wf(scene, 1, 'minus')}>− place: paint when OFF</Say>
        </Card>
      </Fx>
      <Ct cx={680} y={715} color={AMB} list={[[t2 + 12, 'painted = 3'], [t3a, 'painted = 4'], [t3b, 'painted = 3']]} />
      <Ct cx={1240} y={715} color={BLU} list={[[t2 + 40, 'score = 0'], [t3a, 'score = 1'], [t3b, 'score = 0']]} />
      <Pl cx={960} y={560} start={wf(scene, 3, 'score')} color={AMB} size={64}>painted = score + 3</Pl>
    </>
  );
};

// ============================== sol2-count ==============================
const LEG: [string, string][] = [['painted +  →  1', G], ['unpainted +  →  0', G], ['painted −  →  0', V], ['unpainted −  →  1', V]];
const Count: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const p0 = wf(scene, 0, 'painted');
  const p1 = wf(scene, 1, 'painted');
  const paintFn = (i: number): Spec | undefined => {
    const L: [number, number?][] = [];
    if ([0, 2, 4].includes(i)) L.push([p0, t(1, 0)], [wf(scene, 3, 'all')]); // all zeros: the minus places
    if ([0, 4, 5].includes(i)) L.push([p1 + (i === 0 ? 0 : i === 4 ? 8 : 16), t(2, 0)]);
    return L.length ? L : undefined;
  };
  const onFn = (i: number): Spec | undefined => (i === 2 || i === 5 ? [wf(scene, 1, 'exactly'), t(2, 0)] : undefined);
  const sixTimes = wf(scene, 2, 'six times', 0, 0, 1);
  return (
    <>
      <Tiles cy={250} size={140} badgeAt={() => -100} on={onFn} paint={paintFn} />
      <RowRing cy={250} size={140} n={6} start={wf(scene, 3, 'number zero')} />
      <Fx start={wf(scene, 0, 'three')} out={t(1, 0)}>
        <Pl cx={960} y={500} start={wf(scene, 0, 'three')} color={BLU} size={60}>score 0 → 3 painted</Pl>
      </Fx>
      <Fx start={wf(scene, 1, 'tell')} out={t(2, 0)}>
        {LEG.map(([s, c], r) => (
          <Say key={s} x={250} y={470 + r * 78} w={700} size={54} weight={900} color={c} start={wf(scene, 1, 'tell') + r * 8}>{s}</Say>
        ))}
        <Row x={1050} y={560} tex="27 + 1 = 28" size={84} start={wf(scene, 1, 'so')} />
      </Fx>
      <Fx start={t(2, 0.05)} out={t(3, 0)}>
        <Seq x={700} y={470} center size={84} parts={[['6', wf(scene, 2, 'six')], ['\\times 5', sq(scene, 2, 'six times five')[2]], ['\\times 4', sq(scene, 2, 'six times five times four')[4]], ['= 120', wf(scene, 2, 'each')]]} />
        <Pl cx={1450} y={470} start={wf(scene, 2, 'shows')} color={BLU} size={48}>6 orders of the same trio</Pl>
        <Row x={1450} y={560} center tex="3 \times 2 \times 1 = 6" size={64} start={wf(scene, 2, 'shows', 0, 20)} />
        <Seq x={700} y={600} center size={84} parts={[['120 \\div 6', sixTimes], ['= 20', wf(scene, 2, 'twenty')]]} />
      </Fx>
      <Fx start={t(3, 0.05)} out={t(4, 0)}>
        <Row x={960} y={470} center tex="20 \text{ trios}" size={100} start={wf(scene, 3, 'one')} />
        <Pl cx={960} y={620} start={wf(scene, 3, 'number zero')} color={RED} size={56}>all zeros = the number 0</Pl>
      </Fx>
      <Fx start={t(4, 0.05)}>
        <Seq x={960} y={470} center size={100} parts={[['20 - 1', wf(scene, 4, 'twenty')], ['= 19', wf(scene, 4, 'nineteen')]]} />
      </Fx>
      <Chime at={lineEnd(scene, 4)} />
      <Card x={160} y={660} w={1600} start={t(5, 0.1)} color={G}>
        <div style={{ padding: '16px 30px', fontSize: 52, fontWeight: 900, textAlign: 'center', whiteSpace: 'nowrap' }}>Many cases? Look for one count that covers them all.</div>
      </Card>
    </>
  );
};

// ============================== traps ==============================
const Traps: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const f = useCurrentFrame();
  const chip = (txt: string, a: number, b?: number) => <Pl cx={1580} y={110} start={a} out={b} color={RED} size={52}>{txt}</Pl>;
  const BX = 360;
  const BW = 1200;
  const gotMore = ease(f, wf(scene, 2, 'more'), 10);
  return (
    <>
      <Fx start={t(0, 0)} out={t(1, 0)}>
        {chip('A · 9 ✗', wf(scene, 0, 'choice'))}
        <Grid x={130} y={290} cols={[3, 27, 243]} rows={[1, 9, 81]} start={wf(scene, 0, 'nine')} cw={210} />
        <Seq x={130} y={620} size={76} parts={[['3 \\times 3', wf(scene, 0, 'nine', 0, 10)], ['= 9', wf(scene, 0, 'nine', 0, 24)]]} />
        <Grid x={1000} y={290} cols={[30, 246, 270]} rows={[10, 82, 90]} start={wf(scene, 0, 'stopped')} cw={210} grey />
        <Pl cx={1450} y={620} start={wf(scene, 0, 'after')} color={RED} size={52}>missed</Pl>
        <Say x={1450} y={730} w={700} size={60} weight={900} color={GREYT} align="center" start={wf(scene, 0, 'each')}>and 364 too</Say>
      </Fx>
      <Fx start={t(1, 0)} out={t(2, 0)}>
        {chip('B · 15 ✗', wf(scene, 1, 'fifteen'))}
        <Row x={960} y={230} center tex="2^6 = 64" size={100} start={wf(scene, 1, 'sixty four')} />
        <Row x={960} y={360} center tex="64 \div 4 = 16" size={100} start={wf(scene, 1, 'patterns')} />
        <Row x={960} y={490} center tex="16 - 1 = 15" size={100} start={wf(scene, 1, 'minus')} />
        <Pl cx={960} y={680} start={wf(scene, 1, 'quarter')} color={AMB} size={56}>guess: exactly a quarter</Pl>
      </Fx>
      <Fx start={t(2, 0)} out={t(3, 0)}>
        <div style={{ position: 'absolute', left: BX, top: 380, width: BW, height: 56, borderRadius: 28, background: '#e6e8ee' }} />
        <Say x={BX + BW * 0.25} y={300} w={400} size={52} weight={900} color={SLATE} align="center" start={wf(scene, 2, 'guess')}>1/4 = 25%</Say>
        <div style={{ position: 'absolute', left: BX + BW * 0.25 - 3, top: 366, width: 6, height: 84, background: SLATE }} />
        <Fx start={wf(scene, 2, 'true')}>
          <div style={{ position: 'absolute', left: BX + BW * 0.302 - 3, top: 366, width: 6, height: 84, background: C.green }} />
          <Say x={BX + BW * 0.302 - 100} y={460} w={800} size={52} weight={900} color={C.green}>19 of 63 ≈ 30.2%</Say>
          <Say x={960} y={550} w={1500} size={50} color={SLATE} align="center">64 patterns, but one is the number 0: 63 left</Say>
        </Fx>
        {['fewer', 'exactly', 'more'].map((s, k) => (
          <Pl key={s} cx={620 + k * 340} y={640} start={-100} color={s === 'more' ? (gotMore > 0.5 ? C.green : BLU) : gotMore > 0.5 ? GREYT : BLU} size={56}>{s}{s === 'more' && gotMore > 0.5 ? ' ✓' : ''}</Pl>
        ))}
      </Fx>
      <Fx start={t(3, 0)} out={t(4, 0)}>
        {chip('D · 20 ✗', wf(scene, 3, 'choice'))}
        <Seq x={960} y={330} center size={100} parts={[['20', wf(scene, 3, 'twenty')], ['= 19 +', wf(scene, 3, 'counts')], ['{\\color{#ef4343}\\mathbf{1}}', wf(scene, 3, 'number')]]} />
        <Say x={960} y={475} w={1500} size={60} weight={900} color={RED} align="center" start={wf(scene, 3, 'zero')}>that extra 1 is the number 0</Say>
        <Pl cx={960} y={600} start={wf(scene, 3, 'positive')} color={RED} size={56}>0 is not positive</Pl>
      </Fx>
      <Fx start={t(4, 0)} out={t(5, 0)}>
        {chip('E · 21 ✗', wf(scene, 4, 'choice'))}
        <Seq x={960} y={330} center size={110} parts={[['9', wf(scene, 4, 'nine')], ['+ 9', wf(scene, 4, 'nine', 0, 0, 1)], ['+ {\\color{#ef4343}\\mathbf{3}}', wf(scene, 4, 'three')], ['= 21', wf(scene, 4, 'what')]]} />
        <Pl cx={960} y={540} start={wf(scene, 4, 'what')} color={AMB} size={56}>what you'd get if…</Pl>
      </Fx>
      <Fx start={t(5, 0)}>
        <Seq x={960} y={150} center size={100} parts={[['9 + 9 +', wf(scene, 5, 'only')], ['{\\color{#0cc281}1}', wf(scene, 5, 'one way')]]} />
        <Tiles cy={470} size={120} pitch={170} start={t(5, 0.05)} badgeAt={() => -100} on={on([0, 1, 2, 3, 4, 5], wf(scene, 5, 'take'))} />
        <Pl cx={960} y={720} start={wf(scene, 5, 'one way')} color={BLU} size={56}>1 × 1 = 1 way</Pl>
      </Fx>
    </>
  );
};

// ============================== variant ==============================
const VQ: React.FC<{ size: number }> = ({ size }) => (
  <div style={{ padding: '20px 40px', fontSize: size, fontWeight: 700, lineHeight: 1.4, textAlign: 'center' }}>
    How many positive integers less than 6561 are divisible by <span style={{ color: BLU, fontWeight: 900 }}>10</span> and use only the digits <span style={{ color: BLU, fontWeight: 900 }}>0</span> and <span style={{ color: BLU, fontWeight: 900 }}>1</span> in base 9?
  </div>
);
const Variant: SceneComponent = ({ scene }) => {
  const four = wf(scene, 0, 'four');
  return (
    <>
      <Tiles vals={V4} cy={290} popAt={(i) => wf(scene, 0, 'now') + i * 5} labelAt={(i) => four + 8 + i * 6} tag="base 9" tagAt={wf(scene, 0, 'nine')} />
      <Card x={110} y={540} w={1700} start={wf(scene, 1, 'how')} color={BLU}>
        <VQ size={54} />
      </Card>
    </>
  );
};
const Try2: SceneComponent = ({ scene }) => (
  <>
    <Card x={80} y={135} w={1130} color={BLU}>
      <VQ size={50} />
    </Card>
    <div style={{ position: 'absolute', left: -315, top: 0 }}>
      <Tiles vals={V4} cy={600} tag="base 9" tagAt={-100} />
    </div>
    <Countdown scene={scene} seconds={5} x={1570} y={600} tick={TICK} />
  </>
);

// ============================== variant-sol ==============================
const NUMS = ['1 + 9 = 1{\\color{#0cc281}0}', '81 + 9 = 9{\\color{#0cc281}0}', '1 + 729 = 73{\\color{#0cc281}0}', '81 + 729 = 81{\\color{#0cc281}0}', '1 + 9 + 81 + 729 = 82{\\color{#0cc281}0}'];
const VSol: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const eqs: [string, number][] = [['9 = 10 - 1', wf(scene, 0, 'nine')], ['81 = 80 + 1', wf(scene, 0, 'signs')], ['729 = 730 - 1', wf(scene, 0, 'turns')]];
  const sign0 = wf(scene, 0, 'take');
  const every = wf(scene, 2, 'every');
  return (
    <>
      <Tiles vals={V4} cy={230} size={140} badgeAt={(i) => sign0 + (3 - i) * 10} on={on([0, 1, 2, 3], every, t(3, 0))} paint={on([0, 2], wf(scene, 3, 'paint'), t(4, 0))} />
      <Fx start={wf(scene, 0, 'nine')} out={t(1, 0)}>
        {eqs.map(([s, a], k) => (
          <Row key={s} x={250 + (k % 2) * 760} y={450 + Math.floor(k / 2) * 100} tex={s} size={64} start={a} />
        ))}
      </Fx>
      <Fx out={t(2, 0)}>
        <NL y={520} vals={[-2, -1, 0, 1, 2]} hot={[0]} hotAt={wf(scene, 1, 'only zero')} start={t(1, 0.1)} pitch={180} />
      </Fx>
      <Fx start={t(2, 0.05)} out={t(3, 0)}>
        <Seq x={960} y={470} center size={96} parts={[['2', wf(scene, 2, 'two')], ['\\times 2', sq(scene, 2, 'two times two')[2]], ['= 4', wf(scene, 2, 'four')]]} />
        <Pl cx={960} y={640} start={wf(scene, 2, 'one way')} color={BLU} size={56}>1 way</Pl>
      </Fx>
      <Fx start={t(3, 0.02)} out={t(4, 0)}>
        <Seq x={120} y={420} size={100} parts={[['4 + 1', wf(scene, 3, 'four')], ['= 5', wf(scene, 3, 'five')]]} />
        <Seq x={120} y={550} size={72} parts={[['4 \\times 3 \\div 2', wf(scene, 3, 'paint')], ['= 6', wf(scene, 3, 'six')]]} />
        <Seq x={120} y={650} size={72} parts={[['6 - 1', wf(scene, 3, 'minus')], ['= 5', wf(scene, 3, 'for')]]} />
        <Pl cx={980} y={655} start={wf(scene, 3, 'paint')} color={AMB} size={52}>painted = score + 2</Pl>
        <Answer x={1590} y={560} value="5" start={lineEnd(scene, 3)} chime={CHIME} />
      </Fx>
      <Fx start={t(4, 0.02)}>
        {NUMS.map((s, k) => (
          <Row key={s} x={960} y={420 + k * 86} center tex={s} size={60} start={wf(scene, 4, 'five') + k * 9} />
        ))}
      </Fx>
    </>
  );
};

// ============================== recap ==============================
const Recap: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const f = useCurrentFrame();
  const bo = ease(f, t(1, 0));
  const left = [81, 9, 1];
  const right = [243, 27, 3];
  const mini = (v: number, x: number, c: string, k: number) => (
    <div key={v} style={{ position: 'absolute', left: x, top: 400, width: 130, height: 110, boxSizing: 'border-box', borderRadius: 18, background: '#fff', border: `7px solid ${c}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, transform: `translateY(${(1 - ease(f, t(1, 0.1 + k * 0.07), 10)) * -30}px)`, opacity: ease(f, t(1, 0.1 + k * 0.07), 10) }}>{v}</div>
  );
  return (
    <>
      <Tiles cy={330} out={t(1, 0)} badgeAt={(i) => wf(scene, 0, 'take') + i * 8} popAt={() => -100} />
      <Row x={960} y={640} center tex="3 = 4 - 1" size={96} start={wf(scene, 0, 'one less')} out={t(1, 0)} />
      <Fx start={t(1, 0.05)}>
        <Say x={560} y={300} w={560} size={56} weight={900} color={G} align="center" start={t(1, 0.05)}>+ places</Say>
        <Say x={1360} y={300} w={560} size={56} weight={900} color={V} align="center" start={t(1, 0.05)}>− places</Say>
        {left.map((v, k) => mini(v, 355 + k * 140, G, k))}
        {right.map((v, k) => mini(v, 1155 + k * 140, V, k + 3))}
        <div style={{ position: 'absolute', left: 260, top: 522, width: 1400, height: 14, borderRadius: 7, background: C.ink, opacity: bo }} />
        <div style={{ position: 'absolute', left: 960 - 55, top: 536, width: 0, height: 0, borderLeft: '55px solid transparent', borderRight: '55px solid transparent', borderBottom: `110px solid ${C.ink}`, opacity: bo }} />
        <Pl cx={960} y={690} start={wf(scene, 1, 'number')} color={SLATE} size={52}>0 is not positive</Pl>
      </Fx>
      <SignOff start={at(scene, 2, 0.1)} text="Now go try the variant again without me!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  signs: Signs,
  score: Score,
  'sol1-zero': Zero,
  'sol1-all': All,
  'sol2-paint': Paint,
  'sol2-count': Count,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null);

// ============================== thumbnail ==============================
const TT: React.FC<{ d: string; s: number; on?: boolean }> = ({ d, s, on: o }) => (
  <div style={{ width: s, height: s, boxSizing: 'border-box', borderRadius: 24, background: '#e6e8ee', border: `${o ? 10 : 5}px solid ${o ? C.ink : '#b9bfcc'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: s * 0.6, fontWeight: 900, color: o ? C.ink : GREYT }}>{d}</div>
);
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['On or', <span key="h" style={{ color: RED }}>off?</span>]}>
    <div style={{ position: 'relative', width: 640, height: 560 }}>
      {[[0, 1, 0], [1, 1, 0]].map((row, r) => (
        <div key={r} style={{ position: 'absolute', left: 40, top: 20 + r * 200, display: 'flex', gap: 24 }}>
          {row.map((d, k) => (
            <TT key={k} d={String(d)} s={170} on={d === 1} />
          ))}
        </div>
      ))}
      <div style={{ position: 'absolute', left: 0, width: 640, top: 450, textAlign: 'center', fontSize: 60, fontWeight: 900, color: BLU }}>base 3</div>
    </div>
  </ThumbFrame>
);
