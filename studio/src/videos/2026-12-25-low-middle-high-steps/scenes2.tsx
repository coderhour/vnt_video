import { useCurrentFrame } from 'remotion';
import { clamp, ease, range } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer } from '../../lib/ui';
import { C } from '../../lib/theme';
import { interpolate } from 'remotion';
import { Cell, CHIME, Chip, Card, Cross, Lbl, Levels, LC, Mini, Mk, PathPic, Slot, Star, Svg, TCOL, TexAt, TICK, TROW4, win, lx, ly, LOW, MID, HIGH, GREEN, RED } from './parts';

const L = at;
const GRAY = '#aab2c2';

// ============================================================ sol2-moment
const ROWY = (k: number) => 430 + 75 * (k - 3);
const BEF = ['2-1=1', '2\\times2-1=3', '8-1=7', '16-1=15'];
const FIN = [12, 5, 2, 1];
const PRD = ['1\\times12=12', '3\\times5=15', '7\\times2=14', '15\\times1=15'];
const Tbl: React.FC<{ hdr: number; pics: number[]; bef: number[]; fin: number[]; prd: number[]; glow?: number }> = ({ hdr, pics, bef, fin, prd, glow = 0 }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Svg>
        {[3, 4, 5, 6].map((k, r) => {
          const o = win(f, pics[r]);
          return (
            <g key={k} opacity={o}>
              {range(k - 2).map((i) => <rect key={i} x={480 + 56 * i} y={ROWY(k) + 6} width={42} height={42} rx={8} fill="#fff" stroke={LOW} strokeWidth={5} />)}
              <rect x={480 + 56 * (k - 2)} y={ROWY(k) + 6} width={42} height={42} rx={8} fill={MID} />
              <Star x={480 + 56 * (k - 1) + 21} y={ROWY(k) + 27} r={26} />
            </g>
          );
        })}
      </Svg>
      <Lbl x={300} y={370} start={hdr} size={40} color={C.muted}>win at</Lbl>
      <Lbl x={1000} y={370} start={hdr} w={300} align="center" size={40} color={C.muted}>ways before</Lbl>
      <Lbl x={1290} y={370} start={hdr} w={300} align="center" size={40} color={glow ? GREEN : C.muted}>ways to finish</Lbl>
      <Lbl x={1630} y={370} start={hdr} w={300} align="center" size={40} color={C.muted}>product</Lbl>
      {[3, 4, 5, 6].map((k, r) => (
        <span key={k}>
          <Lbl x={300} y={ROWY(k)} start={pics[r]} w={170} size={48}>spot {k}</Lbl>
          <TexAt x={1000} y={ROWY(k)} w={340} size={52} start={bef[r]} tex={BEF[r]} />
          <Cell x={1290} y={ROWY(k) + 40} v={FIN[r]} start={fin[r]} color={HIGH} size={52} />
          <TexAt x={1630} y={ROWY(k)} w={420} size={52} start={prd[r]} tex={PRD[r]} />
        </span>
      ))}
    </>
  );
};
const NO = 1e9;

export const SolMoment: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const vals = [1, 2, 2, 3, 2, 3];
  const sh = ease(f, l(5, 0.0), 24);
  const s = 1 - 0.6 * sh;
  const at0: [number, number] = [700 * sh, -10 * sh];
  const n = 1 + 5 * ease(f, l(0, 0.1), 130);
  const lamp = (x: number, y: number, label: string, on: number) => (
    <span key={label}>
      <Svg><circle cx={x} cy={y} r={30} fill={on > 0 ? GREEN : '#fff'} stroke={on > 0 ? GREEN : C.muted} strokeWidth={6} /></Svg>
      <Lbl x={x + 50} y={y - 28} start={l(0, 0.45)} size={48} color={on > 0 ? GREEN : C.ink}>{label}</Lbl>
    </span>
  );
  const on1 = ease(f, l(1, 0.0), 8), on3 = ease(f, l(2, 0.0), 8);
  const gone = 1 - ease(f, l(5, 0), 12);
  return (
    <>
      <Svg>
        <Levels at={at0} s={s} nl={3} short={sh > 0.5} words={sh <= 0.5} fs={sh > 0.5 ? 34 : 44} />
        <PathPic vals={vals} at={at0} s={s} n={n} fs={sh > 0.5 ? 40 : 48} thick={1 + 0.6 * sh}
          rings={[{ spot: 4, color: GREEN, o: ease(f, l(1, 0.7), 10) * (1 - ease(f, l(3, 0), 8)) }, { spot: 3, color: MID, o: ease(f, l(3, 0.15), 10) * (1 - sh) }]} />
        <Star x={lx(4)} y={190} r={40} o={ease(f, l(2, 0.15), 10) * gone} />
        {/* the red crossed jump 1 -> 3 */}
        <g opacity={win(f, l(3, 0.45), l(4, 0))}>
          <circle cx={1600} cy={730} r={20} fill={LC[1]} /><circle cx={1720} cy={500} r={20} fill={LC[3]} />
          <line x1={1600} y1={730} x2={1720} y2={500} stroke={RED} strokeWidth={8} strokeDasharray="14 12" />
          <Cross x={1660} y={615} r={30} />
        </g>
      </Svg>
      <div style={{ opacity: gone }}>
        {lamp(1530, 210, 'touched 1?', on1)}
        {lamp(1530, 300, 'touched 3?', on3)}
      </div>
      <Lbl x={lx(4) + 60} y={205} start={l(2, 0.2)} end={l(3, 0.0)} size={48} color={GREEN}>winning moment</Lbl>
      <Lbl x={1500} y={770} w={380} start={l(3, 0.45)} end={l(4, 0)} size={44} color={RED}>can't jump 1 → 3</Lbl>
      {/* line 4: slots over spots 1, 2 */}
      <Slot x={lx(1) - 75} y={160} start={l(4, 0.25)} end={l(5, 0.1)} color={LOW}>1 or 2</Slot>
      <Slot x={lx(2) - 75} y={160} start={l(4, 0.3)} end={l(5, 0.1)} color={LOW}>1 or 2</Slot>
      <Slot x={lx(3) - 45} y={160} w={90} start={l(4, 0.35)} end={l(5, 0.1)} color={MID}>2</Slot>
      <Chip x={1100} y={160} start={l(4, 0.4)} end={l(5, 0.1)} color={RED} size={48}>not all 2s</Chip>
      <Tbl hdr={l(5, 0.2)} pics={[l(5, 0.25), l(6, 0.0), l(7, 0.0), l(7, 0.45)]} bef={[l(5, 0.55), l(6, 0.45), l(7, 0.15), l(7, 0.6)]} fin={[NO, NO, NO, NO]} prd={[NO, NO, NO, NO]} />
    </>
  );
};

// ============================================================ sol2-total
export const SolTotal: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const tab = 1 - ease(f, l(4, 0.0), 12);
  const flip = ease(f, l(4, 0.35), 8);
  const starPath = [1, 2, 2, 3, 2, 3];
  return (
    <>
      <div style={{ opacity: tab }}>
        <Tbl hdr={0} pics={[0, 0, 0, 0]} bef={[0, 0, 0, 0]} fin={[l(2, 0.1), l(2, 0.55), l(2, 0.7), l(2, 0.85)]} prd={[l(3, 0.08), l(3, 0.3), l(3, 0.5), l(3, 0.7)]} glow={f > l(0, 0.3) ? 1 : 0} />
        <Lbl x={960} y={140} w={900} align="center" start={l(0, 0.3)} end={l(1, 0)} size={52} color={GREEN}>after the star: any gentle steps</Lbl>
        <Svg>
          <Mini vals={[3, 2, 2, 1]} x={330} y={150} pitch={80} gap={46} label={false} start={l(1, 0.1)} end={l(2, 0)} />
          <Mini vals={[1, 2, 2, 3]} x={690} y={150} pitch={80} gap={46} label={false} start={l(1, 0.35)} end={l(2, 0)} />
        </Svg>
        <Lbl x={575} y={170} w={110} start={l(1, 0.25)} end={l(2, 0)} size={44} color={C.muted}>⇄</Lbl>
        <Lbl x={1090} y={140} w={800} start={l(1, 0.5)} end={l(2, 0)} size={44} color={C.muted}>level 3 row: 1, 2, 3, 4 numbers</Lbl>
        <Lbl x={1090} y={195} w={800} start={l(1, 0.55)} end={l(2, 0)} size={56} color={HIGH}>1, 2, 5, 12</Lbl>
        <Lbl x={960} y={310} w={1100} align="center" start={l(2, 0.15)} end={l(3, 0)} size={44} color={C.muted}>spots 3, 4, 5, 6: 4 numbers, the star is the first</Lbl>
        <TexAt x={960} y={745} w={1100} size={64} start={l(3, 0.8)} color={GREEN} tex={'12+15+14+15=56'} />
      </div>
      <Svg>
        <Levels words o={1 - tab} />
        <PathPic vals={starPath} o={(1 - tab) * (1 - flip)} />
        <PathPic vals={starPath} flip o={(1 - tab) * flip} />
        <Star x={lx(4)} y={flip > 0.5 ? 575 : 238} r={36} o={1 - tab} />
      </Svg>
      <Chip x={flip > 0.5 ? 430 : 1100} y={flip > 0.5 ? 640 : 160} start={l(4, 0.35)} color={LOW} solid size={44}>3 first, then 1</Chip>
      <TexAt x={960} y={150} w={1100} size={80} start={l(4, 0.55)} color={GREEN} tex={'56+56=112'} />
      <Mk x={1480} y={170} ok start={l(4, 0.85)} />
      <Chip x={1440} y={400} start={l(5, 0.2)} color={GREEN} solid size={48}>no overlap to fix</Chip>
    </>
  );
};

// ============================================================ traps
const CARDS: { c: string; tex: string; tag: string; path?: number[]; tcol?: string }[] = [
  { c: 'B', tex: '239-64-64=111', tag: 'removed twice', path: [2, 2, 2, 2, 2, 2] },
  { c: 'D', tex: '239-64=175', tag: 'never touches 3', path: [1, 1, 2, 1, 2, 2] },
  { c: 'E', tex: '70+99+70=239', tag: 'all gentle paths' },
  { c: 'A', tex: '2^6=64', tag: 'never touches 1', path: [2, 3, 3, 2, 2, 3] },
];
export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const starts = [L(scene, 0, 0.05), L(scene, 1, 0.0), L(scene, 2, 0.0), L(scene, 3, 0.0)];
  return (
    <>
      {CARDS.map((cd, i) => {
        const a = ease(f, starts[i], 12);
        if (a <= 0) return null;
        const sh = i < 3 ? ease(f, starts[i + 1], 18) : 0;
        const sc = interpolate(sh, [0, 1], [1, 0.34]);
        const left = interpolate(sh, [0, 1], [360, 60 + 460 * i]);
        const top = interpolate(sh, [0, 1], [170, 610]);
        return (
          <div key={i} style={{ position: 'absolute', left, top, width: 1200, height: 420, transformOrigin: '0 0', transform: `scale(${sc})`, opacity: a, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 36, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
            <div style={{ position: 'absolute', left: 24, top: 20, width: 84, height: 84, borderRadius: 20, background: RED, color: '#fff', fontSize: 60, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{cd.c}</div>
            <div style={{ position: 'absolute', left: 140, top: 40, whiteSpace: 'nowrap' }}><Tex tex={cd.tex} size={80} /></div>
            <div style={{ position: 'absolute', left: 40, top: 270, fontSize: 56, fontWeight: 900, color: RED, whiteSpace: 'nowrap' }}>{cd.tag}</div>
            {cd.path && (
              <svg style={{ position: 'absolute', left: 520, top: 135 }} width={680} height={270} viewBox="0 0 680 270">
                <Levels at={[-30, -115]} s={0.45} short fs={40} />
                <PathPic vals={cd.path} at={[-30, -115]} s={0.45} nums={false} thick={1.5} dotColor={cd.c === 'B' ? GREEN : undefined} />
              </svg>
            )}
          </div>
        );
      })}
    </>
  );
};

// ============================================================ variant
const VX = (s: number) => lx(s);
const VStage: React.FC<{ o?: number; dots?: number }> = ({ o = 1, dots = 0 }) => (
  <Svg>
    <Levels nl={4} spots={5} o={o} />
    {range(5).flatMap((i) => range(4).map((j) => <circle key={`${i}${j}`} cx={VX(i + 1)} cy={ly(j + 1, 4)} r={16} fill="#fff" stroke={C.muted} strokeWidth={5} opacity={o * dots} />))}
  </Svg>
);
export const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <VStage dots={ease(f, L(scene, 0, 0.5), 20)} />
      <Card x={1320} y={170} w={570} start={L(scene, 0, 0.3)} border={LOW} size={40}>Sequences of length 5, made of 1, 2, 3 and 4. Neighbors differ by at most 1. How many contain both a 1 and a 4?</Card>
    </>
  );
};
export const Try2: SceneComponent = ({ scene }) => (
  <>
    <Card x={120} y={110} w={1100} start={0} border={LOW} size={50}>Sequences of length 5, made of 1, 2, 3 and 4. Neighbors differ by at most 1. How many contain both a 1 and a 4?</Card>
    <Svg><Levels nl={4} spots={5} at={[0, 340]} s={0.4} short fs={34} /></Svg>
    <Countdown scene={scene} seconds={5} x={1560} y={600} tick={TICK} />
  </>
);

// ============================================================ variant-answer
const VCOLS = [[1, 1, 1, 1], [2, 3, 3, 2], [5, 8, 8, 5], [13, 21, 21, 13], [34, 55, 55, 34]];
export const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const px = 1600;
  // L2: level 1 crossed (old 3-level column beside it), then level 4 instead; L3: both crossed
  const e3 = ease(f, l(3, 0.0), 10), e4 = ease(f, l(2, 0.75), 10);
  const cr1 = Math.min(1, ease(f, l(2, 0.0), 10) * (1 - e4) + e3), cr4 = Math.max(e4, e3);
  const tally = 1 - ease(f, l(2, 0.0), 10);
  const listO = ease(f, l(4, 1.0), 12);
  const dimAll = 1 - ease(f, l(4, 0.0), 10);
  const list1 = ['11234', '12234', '12334', '12344', '12343', '21234'], list2 = ['44321', '43321', '43221', '43211', '43212', '34321'];
  return (
    <>
      <div style={{ opacity: dimAll }}>
        <Svg>
          {[1, 2, 3, 4].map((v) => <text key={v} x={340} y={TROW4(v) + 16} textAnchor="end" fontSize={48} fontWeight={900} fill={LC[v]}>{v}</text>)}
          {range(5).map((i) => <text key={i} x={TCOL(i + 1)} y={238} textAnchor="middle" fontSize={44} fontWeight={800} fill={C.muted}>{i + 1}</text>)}
          <text x={340} y={238} textAnchor="end" fontSize={40} fontWeight={800} fill={C.muted}>numbers</text>
          {/* crossed levels, brackets */}
          <line x1={360} y1={TROW4(1)} x2={1110} y2={TROW4(1)} stroke={RED} strokeWidth={6} strokeDasharray="14 10" opacity={cr1} />
          <line x1={360} y1={TROW4(4)} x2={1110} y2={TROW4(4)} stroke={RED} strokeWidth={6} strokeDasharray="14 10" opacity={cr4} />
          <Cross x={1145} y={TROW4(1)} o={cr1} r={20} />
          <Cross x={1145} y={TROW4(4)} o={cr4} r={20} />
          {/* slots under the columns */}
        </Svg>
        <div style={{ opacity: tally }}>
          {VCOLS.flatMap((col, n) => col.map((v, i) => <Cell key={`${n}${i}`} x={TCOL(n + 1)} y={TROW4(i + 1)} v={v} start={l(0, 0.04 + 0.15 * n + 0.02 * i)} color={LC[i + 1]} />))}
        </div>
        {/* the old 3-level tally's 5th column: the levels left after one is crossed out */}
        {[29, 41, 29].map((v, i) => <Cell key={`a${i}`} x={TCOL(5)} y={TROW4(i + 2)} v={v} start={l(2, 0.05)} end={l(2, 0.75)} color={LC[i + 2]} />)}
        {[29, 41, 29].map((v, i) => <Cell key={`b${i}`} x={TCOL(5)} y={TROW4(i + 1)} v={v} start={l(2, 0.8)} end={l(3, 0)} color={LC[i + 1]} />)}
        {range(5).map((i) => <Slot key={i} x={TCOL(i + 1) - 75} y={756} start={l(3, 0.15 + 0.06 * i)} color={MID} size={44}>2 or 3</Slot>)}
      </div>
      <TexAt x={px} y={290} w={560} size={52} start={l(0, 0.7)} end={l(1, 0)} tex={'13+21=34'} />
      <TexAt x={px} y={380} w={560} size={52} start={l(0, 0.82)} end={l(1, 0)} tex={'13+21+21=55'} />
      <TexAt x={800} y={760} w={1000} size={64} start={l(1, 0.35)} end={l(2, 0)} tex={'34+55+55+34=178'} color={HIGH} />
      <Lbl x={1400} y={200} w={480} start={l(2, 0.25)} end={l(3, 0)} size={44} color={GREEN}>3 levels, 5 numbers</Lbl>
      <TexAt x={px} y={290} w={560} size={52} start={l(2, 0.45)} end={l(3, 0)} tex={'29+41+29=99'} />
      <Lbl x={1400} y={400} w={480} start={l(2, 0.8)} end={l(3, 0)} size={48} color={RED}>1 and 4 out: 99 each</Lbl>
      <TexAt x={px} y={480} w={560} size={72} start={l(3, 0.45)} end={l(4, 0)} tex={'2^5=32'} />
      <TexAt x={px} y={290} w={560} size={52} start={l(4, 0.1)} tex={'178+32=210'} />
      <TexAt x={1330} y={390} w={560} align="left" size={52} start={l(4, 0.42)} end={l(4, 0.86)} tex={'210-99-99'} />
      <TexAt x={1330} y={390} w={560} align="left" size={52} start={l(4, 0.84)} tex={'210-99-99=12'} color={GREEN} />
      <Answer x={px} y={620} value="12" start={l(4, 1.0)} chime={CHIME} />
      <div style={{ opacity: listO, position: 'absolute', left: 330, top: 190, display: 'flex', gap: 80, whiteSpace: 'nowrap' }}>
        {[list1, list2].map((ls, k) => (
          <div key={k} style={{ fontSize: 56, fontWeight: 800, lineHeight: 1.4 }}>
            <div style={{ fontSize: 40, color: C.muted }}>{k ? 'upside down' : '1 comes first'}</div>
            {ls.map((t) => <div key={t}>{t}</div>)}
          </div>
        ))}
      </div>
    </>
  );
};

// ============================================================ recap
export const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  return (
    <>
      <Svg>
        <g opacity={win(f, 0)}>
          <circle cx={800} cy={470} r={200} fill="rgba(123,97,255,0.14)" stroke={LOW} strokeWidth={6} />
          <circle cx={1120} cy={470} r={200} fill="rgba(47,128,237,0.14)" stroke={HIGH} strokeWidth={6} />
          <path d="M960 350 A200 200 0 0 1 960 590 A200 200 0 0 1 960 350 Z" fill={GREEN} opacity={0.5 * ease(f, l(1, 0.05), 10)} />
        </g>
      </Svg>
      <Lbl x={960} y={150} w={1400} align="center" start={0} end={l(1, 0)} size={72}>all − miss − miss</Lbl>
      <Lbl x={960} y={150} w={1400} align="center" start={l(1, 0)} size={72} color={GREEN}>all − miss − miss + both</Lbl>
      <Chip x={420} y={720} start={l(1, 0.4)} color={LOW} size={48}>question: 1 path</Chip>
      <Chip x={1060} y={720} start={l(1, 0.65)} color={HIGH} size={48}>variant: 32 paths</Chip>
      <SignOff start={l(2, 0.1)} text="Keep exploring!" />
    </>
  );
};
void [clamp, Mini];
