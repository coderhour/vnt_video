import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-add-two-drop-fives';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GRN = '#0cc281'; // block frame / repeat / first ten
const PUR = '#7b61ff'; // second ten
const GREY = '#b8bdca'; // zeros
const RED = '#ef4343';
const OK = C.green;

// the list: 1, 2, then (sum of the two before) mod 5 (see verify.py)
const A: number[] = [1, 2];
while (A.length < 24) A.push((A[A.length - 1] + A[A.length - 2]) % 5);
const TX = (i: number) => 160 + 150 * i;
const kc = (v: number, row: number) => (v === 0 ? GREY : row === 0 ? GRN : PUR);

const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));

const Tl: React.FC<{ x: number; y: number; t: string | number; color?: string; start: number; out?: number; ring?: number; strike?: number; size?: number; w?: number }> = ({ x, y, t, color = GRN, start, out, ring = 0, strike = 0, size = 66, w = 120 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start, 10);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 8));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: 104, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', background: color, color: '#fff', borderRadius: 22, fontSize: size, fontWeight: 900, outline: ring > 0 ? `${10 * ring}px solid ${PUR}` : undefined, outlineOffset: ring > 0 ? 4 : undefined, opacity: o, transform: s.transform }}>
      {t}
      {strike > 0 && <div style={{ position: 'absolute', left: -8, top: '50%', height: 10, width: `calc(${strike * 100}% + 16px)`, marginTop: -5, background: RED, borderRadius: 5, transform: 'rotate(-12deg)', transformOrigin: 'left center' }} />}
    </div>
  );
};

const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; out?: number }> = ({ y, tex, start, x = 160, size = 56, color = C.ink, out }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: o }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Card: React.FC<{ x?: number; y: number; w?: number; start: number; out?: number; border?: string; children: React.ReactNode; size?: number }> = ({ x = 160, y, w = 1500, start, out, border, children, size = 46 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 30px', fontSize: size, fontWeight: 700, lineHeight: 1.35, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', border: border ? `7px solid ${border}` : undefined, transform: s.transform, opacity: o }}>
      {children}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; color: string; out?: number; children: React.ReactNode; size?: number }> = ({ x, y, start, color, out, children, size = 48 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '8px 30px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', transform: s.transform, opacity: o }}>
      {children}
    </div>
  );
};

const Box: React.FC<{ x: number; y: number; w: number; h: number; start: number; out?: number; color?: string; dash?: boolean; children?: React.ReactNode; size?: number }> = ({ x, y, w, h, start, out, color = GRN, dash, children, size = 60 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', border: `8px ${dash ? 'dashed' : 'solid'} ${color}`, borderRadius: 26, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, color, opacity: o }}>
      {children}
    </div>
  );
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number; size?: number }> = ({ x, y, value, start, size = 96 }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  if (s <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const CHS = ['160', '199', '200', '201', '250'];
const ChoiceRow: React.FC<{ y: number; start: number; hi?: number; x?: number; size?: number }> = ({ y, start, hi = -1, x = 160, size = 70 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18 }}>
      {CHS.map((c, i) => (
        <div key={i} style={{ ...fadeUp(f, start + i * 6, 10), background: i === hi ? PUR : C.card, color: i === hi ? '#fff' : C.ink, borderRadius: 20, padding: '6px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}>
          <span style={{ opacity: 0.7, fontSize: size * 0.7, marginRight: 10 }}>{'ABCDE'[i]}</span>
          {c}
        </div>
      ))}
    </div>
  );
};

const Cross: React.FC<{ x: number; y: number; s?: number; o?: number }> = ({ x, y, s = 90, o = 1 }) =>
  o <= 0 ? null : (
    <g opacity={o} stroke={RED} strokeWidth={14} strokeLinecap="round">
      <line x1={x - s / 2} y1={y - s / 2} x2={x + s / 2} y2={y + s / 2} />
      <line x1={x + s / 2} y1={y - s / 2} x2={x - s / 2} y2={y + s / 2} />
    </g>
  );

/** The remainder machine: two tiles go in, add and ÷ 5 happen, one tile comes out. */
const Machine: React.FC<{ a: string; b: string; y: number; start: number; out?: number }> = ({ a, b, y, start, out }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Tl x={170} y={y} t={a} start={start} out={out} />
      <Tl x={330} y={y} t={b} start={start + 6} out={out} />
      <svg style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, overflow: 'visible', opacity: ease(f, start + 12, 10) * (out === undefined ? 1 : 1 - ease(f, out, 8)) }} viewBox="0 0 1920 1080">
        <path d={`M 470 ${y + 52} L 560 ${y + 52}`} stroke={C.ink} strokeWidth={9} strokeLinecap="round" />
        <path d={`M 1090 ${y + 52} L 1170 ${y + 52}`} stroke={C.ink} strokeWidth={9} strokeLinecap="round" />
      </svg>
      <Box x={580} y={y - 38} w={490} h={180} start={start + 10} out={out} color={PUR} size={60}>
        <span style={{ whiteSpace: 'nowrap' }}>add, then ÷ 5</span>
      </Box>
      <Tl x={1190} y={y} t="?" color={PUR} start={start + 20} out={out} />
    </>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const hop = ease(f, c(0, 0.62), 22);
  return (
    <>
      <Machine a="1" b="2" y={250} start={c(0, 0.05)} out={c(0, 0.62)} />
      <div style={{ position: 'absolute', left: 1190 + (TX(2) - 1190) * hop, top: 250 + (600 - 250) * hop, width: 120, height: 104, display: 'flex', alignItems: 'center', justifyContent: 'center', background: PUR, color: '#fff', borderRadius: 22, fontSize: 66, fontWeight: 900, opacity: ease(f, c(0, 0.2), 10) * (f >= c(0, 0.62) ? 1 : 0) }}>?</div>
      <Tl x={TX(0)} y={600} t="1" start={c(0, 0.45)} />
      <Tl x={TX(1)} y={600} t="2" start={c(0, 0.5)} />
      {[3, 4, 5].map((i) => <Tl key={i} x={TX(i)} y={600} t="?" color={PUR} start={c(0, 0.7 + 0.06 * i)} />)}
      <Stage>{null}</Stage>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const hi = f < c(4, 0.1) ? -1 : Math.min(4, Math.floor(((f - c(4, 0.1)) / (c(4, 0.95) - c(4, 0.1))) * 5));
  return (
    <>
      <Card y={135} w={1640} start={4} size={52}>
        <Mark on={c(1, 0.3)}>A list starts 1, 2.</Mark> <Mark on={c(2, 0.2)}>Each number after that is the remainder when the sum of the two numbers before it is divided by 5.</Mark>{' '}
        <Mark on={c(3, 0.1)}>What is the sum of the first 100 numbers in the list?</Mark>
      </Card>
      <Tl x={TX(0)} y={480} t="1" start={c(1, 0.35)} />
      <Tl x={TX(1)} y={480} t="2" start={c(1, 0.65)} />
      <Chip x={540} y={495} start={c(2, 0.3)} color={PUR}>add</Chip>
      <Chip x={720} y={495} start={c(2, 0.5)} color={PUR}>÷ 5</Chip>
      <Chip x={900} y={495} start={c(2, 0.7)} color={PUR}>keep the remainder</Chip>
      <Chip x={160} y={630} start={c(3, 0.3)} color={GRN} size={56}>sum of the first 100</Chip>
      <ChoiceRow y={730} start={c(3, 0.55)} hi={hi} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const c = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Eq y={170} start={c(0, 0.15)} tex={'1+2=3\\quad\\text{(less than 5: remainder 3)}'} />
      <Eq y={290} start={c(1, 0.15)} tex={'2+3=5\\quad\\text{(5 ÷ 5 leaves 0)}'} />
      <Tl x={TX(0)} y={480} t="1" start={2} />
      <Tl x={TX(1)} y={480} t="2" start={2} />
      <Tl x={TX(2)} y={480} t="3" start={c(0, 0.6)} />
      <Tl x={TX(3)} y={480} t="0" color={GREY} start={c(1, 0.65)} />
      <Eq y={650} start={c(2, 0.2)} tex={'1+2+3+0+\\cdots=\\ ?'} />
      <Chip x={1000} y={662} start={c(2, 0.55)} color={GRN} size={52}>100 numbers</Chip>
    </>
  );
};

const Pause1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 160, top: 110, width: 1600, textAlign: 'center', fontSize: 50, fontWeight: 800, ...fadeUp(f, 6) }}>
        What is the sum of the first 100 numbers?
      </div>
      <ChoiceRow y={230} start={10} x={300} size={64} />
      <div style={{ position: 'absolute', left: 160, top: 410, width: 970, fontSize: 48, fontWeight: 800, color: C.muted, lineHeight: 1.25, ...fadeUp(f, 12) }}>Each new number = remainder of (two before it added) ÷ 5</div>
      {[1, 2, 3, 0].map((v, i) => <Tl key={i} x={TX(i)} y={560} t={v} color={kc(v, 0)} start={14} />)}
      <Countdown scene={scene} seconds={5} x={1390} y={590} tick={TICK} />
      <Stage>{null}</Stage>
    </>
  );
};

const L1Y = [200, 370];
const List: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const st: number[] = [2, 5, 8, 11, c(1, 0.5), c(1, 0.85), c(2, 0.4), c(2, 0.85), c(3, 0.3), c(3, 0.65)];
  range(10).forEach((j) => st.push(c(4, 0.12 + 0.085 * j)));
  const flash = win(f, c(5, 0.55), c(5, 0.98));
  return (
    <>
      {range(20).map((i) => {
        const row = i < 10 ? 0 : 1;
        const v = A[i];
        return <Tl key={i} x={TX(i % 10)} y={L1Y[row]} t={v} color={kc(v, row)} start={st[i]} ring={i === 0 || i === 1 ? flash : 0} />;
      })}
      <Tl x={TX(0)} y={560} t="1" start={c(5, 0.7)} ring={flash} />
      <Tl x={TX(1)} y={560} t="2" start={c(5, 0.85)} ring={flash} />
      <Eq y={720} start={c(1, 0.42)} out={c(2, 0)} tex={'3+0=3'} />
      <Eq y={720} x={620} start={c(1, 0.7)} out={c(2, 0)} tex={'0+3=3'} />
      <Eq y={720} start={c(2, 0.1)} out={c(3, 0)} tex={'3+3=6\\ \\to\\ 1'} />
      <Eq y={720} x={760} start={c(2, 0.55)} out={c(3, 0)} tex={'3+1=4'} />
      <Eq y={720} start={c(3, 0.1)} out={c(4, 0)} tex={'1+4=5\\ \\to\\ 0'} />
      <Eq y={720} x={760} start={c(3, 0.5)} out={c(4, 0)} tex={'4+0=4'} />
      <Chip x={1300} y={725} start={c(3, 0.8)} out={c(4, 0.4)} color={GRN}>10 numbers</Chip>
      <Eq y={720} start={c(5, 0.1)} out={c(6, 0)} tex={'0+1=1'} />
      <Eq y={720} x={620} start={c(5, 0.45)} out={c(6, 0)} tex={'1+1=2'} />
      <Box x={140} y={175} w={1540} h={330} start={c(6, 0.1)} color={GRN} dash />
      <Chip x={1380} y={118} start={c(6, 0.45)} color={GRN}>repeats</Chip>
      <Card x={160} y={720} w={1100} start={c(6, 0.3)} size={46} border={GRN}>same 2 numbers back, so the same 20 repeat</Card>
      <Stage>{null}</Stage>
    </>
  );
};

const TagR: React.FC<{ x: number; y: number; text: string; start: number; color: string; out?: number }> = ({ x, y, text, start, color, out }) => (
  <Chip x={x} y={y} start={start} out={out} color={color} size={60}>{text}</Chip>
);

const Sum: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      {range(20).map((i) => {
        const row = i < 10 ? 0 : 1;
        return <Tl key={i} x={TX(i % 10)} y={L1Y[row]} t={A[i]} color={kc(A[i], row)} start={2} />;
      })}
      <Box x={140} y={175} w={1540} h={330} start={2} color={GRN} dash />
      <TagR x={1700} y={222} text="21" start={c(0, 0.6)} color={GRN} />
      <TagR x={1700} y={392} text="19" start={c(1, 0.2)} color={PUR} />
      <Eq y={560} start={c(1, 0.45)} out={c(2, 0)} tex={'21+19=40'} />
      {range(5).map((i) => (
        <Box key={i} x={160 + 250 * i} y={700} w={220} h={100} start={c(2, 0.15 + 0.1 * i)} color={GRN} size={56}>40</Box>
      ))}
      <Eq y={560} start={c(2, 0.6)} out={c(3, 0)} tex={'5\\times40=\\ ?'} />
      <Eq y={560} start={c(3, 0.4)} tex={`5\\times40={\\color{${OK}}200}`} />
      <Badge x={1600} y={640} value="200" start={c(3, 0.45)} />
      <Chip x={1450} y={790} start={c(3, 0.55)} color={OK}>Choice C</Chip>
      <Chime start={Math.max(0, c(3, 0.8))} />
      <Stage>{null}</Stage>
    </>
  );
};

const Stack: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const slide = ease(f, c(0, 0.35), 24);
  const Y2 = 330;
  const y2 = 560 + (Y2 - 560) * slide;
  const cols = range(10).map((i) => A[i] + A[i + 10]);
  const litCol = (i: number) => (i < 4 ? win(f, c(1, 0.12 + 0.2 * i), c(1, 0.12 + 0.2 * (i + 1))) : 0);
  const sumO = (i: number) => ease(f, c(2, 0.12 + 0.07 * i), 8);
  const sweep = ease(f, c(4, 0.5), 30);
  return (
    <>
      <svg style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080 }} viewBox="0 0 1920 1080">
        {range(4).map((i) => <rect key={i} x={TX(i) - 12} y={185} width={144} height={370} rx={22} fill={GRN} opacity={0.16 * litCol(i)} />)}
        {range(3).map((i) => <rect key={`w${i}`} x={TX(i) - 12} y={185} width={144} height={370} rx={22} fill={GRN} opacity={0.16 * (i < 2 ? win(f, c(3, 0.3), c(4, 0.5)) : win(f, c(3, 0.3), c(4, 0)))} />)}
        {[0, 1].map((i) => (
          <path key={i} d={`M ${TX(i) + 60} 180 Q ${(TX(i) + TX(2)) / 2 + 60} 105 ${TX(2) + 50} 178`} fill="none" stroke={PUR} strokeWidth={8} strokeLinecap="round" opacity={win(f, c(3, 0.3 + 0.15 * i), c(4, 0))} />
        ))}
        <rect x={160} y={600} width={1490 * sweep} height={12} rx={6} fill={GRN} opacity={win(f, c(4, 0.45), c(5, 0))} />
      </svg>
      {range(10).map((i) => <Tl key={`a${i}`} x={TX(i)} y={200} t={A[i]} color={kc(A[i], 0)} start={2} />)}
      {range(10).map((i) => <Tl key={`b${i}`} x={TX(i)} y={y2} t={A[i + 10]} color={kc(A[i + 10], 1)} start={2} />)}
      {range(10).map((i) => (
        <div key={`s${i}`} style={{ position: 'absolute', left: TX(i), top: 455, width: 120, textAlign: 'center', fontSize: 64, fontWeight: 900, color: cols[i] === 5 ? GRN : C.muted, opacity: sumO(i) }}>{cols[i]}</div>
      ))}
      <Chip x={700} y={30} start={c(3, 0.15)} out={c(4, 0)} color={PUR} size={48}>add, take away 5s</Chip>
      <Eq y={640} start={c(2, 0.75)} out={c(7, 0)} tex={'8\\times5=40'} />
      <Chip x={700} y={650} start={c(4, 0.1)} out={c(5, 0)} color={GRN} size={48}>5 and 5</Chip>
      <Chip x={1100} y={650} start={c(4, 0.6)} out={c(5, 0)} color={GRN} size={48}>multiple of 5</Chip>
      <Eq x={700} y={650} start={c(3, 0.35)} out={c(4, 0)} size={52} tex={'5+5=10\\ \\to\\ 5'} />
      <Card x={700} y={630} w={950} start={c(5, 0.25)} out={c(7, 0)} size={48} border={PUR}>at most 4 + 4 = 8, so 0 or 5</Card>
      <Eq y={760} start={c(6, 0.3)} out={c(7, 0)} tex={'5\\times40=200'} />
      <Card x={160} y={680} w={1500} start={c(7, 0.15)} size={46} border={PUR}>When? A long block that splits into two matching halves</Card>
      <Stage>{null}</Stage>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const w = (i: number, j = i + 1) => win(f, c(i, 0), j > 5 ? undefined : c(j, 0));
  const first8 = A.slice(0, 8);
  return (
    <>
      {/* :0 B 199 */}
      <div style={{ opacity: w(0) }}>
        {first8.map((v, i) => <Tl key={i} x={TX(i)} y={200} t={v} color={i === 0 ? GREY : kc(v, 0)} start={c(0, 0.1)} strike={i === 0 ? ease(f, c(0, 0.5), 12) : 0} />)}
        <Chip x={160} y={380} start={c(0, 0.3)} color={RED} size={60}>B  199</Chip>
        <Eq y={520} start={c(0, 0.6)} tex={'200-1=199'} />
      </div>
      {/* :1 D 201 */}
      <div style={{ opacity: w(1) }}>
        <Tl x={160} y={200} t="0" color={GREY} start={c(1, 0.1)} />
        <Tl x={420} y={200} t="1" color={GRN} start={c(1, 0.15)} />
        <Tl x={680} y={200} t="1" color={RED} start={c(1, 0.5)} />
        <Chip x={160 + 60 - 70} y={320} start={c(1, 0.2)} color={C.muted} size={48}>99th</Chip>
        <Chip x={420 + 60 - 80} y={320} start={c(1, 0.2)} color={C.muted} size={48}>100th</Chip>
        <Chip x={680 + 60 - 75} y={320} start={c(1, 0.55)} color={RED} size={48}>101st</Chip>
        <Chip x={160} y={450} start={c(1, 0.3)} color={RED} size={60}>D  201</Chip>
        <Eq y={590} start={c(1, 0.7)} tex={'200+1=201'} />
      </div>
      {/* :2 A 160 */}
      <div style={{ opacity: w(2) }}>
        {range(5).map((i) => (
          <Box key={i} x={160 + 250 * i} y={200} w={220} h={100} start={c(2, 0.1 + 0.1 * i)} color={i < 4 ? GRN : GREY} dash={i === 4} size={56}>{i < 4 ? '40' : '?'}</Box>
        ))}
        <Chip x={160} y={350} start={c(2, 0.45)} color={RED} size={60}>A  160</Chip>
        <Chip x={560} y={355} start={c(2, 0.7)} color={C.muted} size={48}>80 numbers</Chip>
        <Eq y={500} start={c(2, 0.8)} tex={'4\\times40=160'} />
      </div>
      {/* :3 E 250: zeros forgotten */}
      <div style={{ opacity: w(3) }}>
        {A.slice(0, 10).map((v, i) => <Tl key={i} x={TX(i)} y={200} t={v} color={kc(v, 0)} start={c(3, 0.05)} strike={v === 0 ? ease(f, c(3, 0.55 + 0.1 * (i > 3 ? 1 : 0)), 12) : 0} />)}
        <Chip x={160} y={380} start={c(3, 0.3)} color={RED} size={60}>E  250</Chip>
        <Chip x={560} y={385} start={c(3, 0.6)} color={C.muted} size={48}>zeros forgotten</Chip>
      </div>
      {/* :4 average 2 1/2 */}
      <div style={{ opacity: w(4) }}>
        {[1, 2, 3, 4].map((v, i) => <Tl key={i} x={TX(i)} y={200} t={v} color={GRN} start={c(4, 0.1 + 0.08 * i)} />)}
        <Eq y={350} start={c(4, 0.4)} tex={'\\text{average}\\ 2\\dfrac{1}{2}'} size={60} />
        <Eq y={530} start={c(4, 0.7)} size={60} tex={'100\\times2\\dfrac{1}{2}=250'} color={RED} />
      </div>
      {/* :5 average 2 */}
      <div style={{ opacity: w(5) }}>
        {[0, 1, 2, 3, 4].map((v, i) => <Tl key={i} x={TX(i)} y={200} t={v} color={v === 0 ? GREY : GRN} start={5} ring={v === 0 ? win(f, c(5, 0.05), c(5, 0.4)) : 0} />)}
        <Eq y={350} start={c(5, 0.35)} tex={'\\text{average}\\ 2'} />
        <Eq y={490} start={c(5, 0.6)} tex={'\\dfrac{0+1+2+3+4}{5}=2'} color={OK} />
      </div>
      <Stage>{null}</Stage>
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const c = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Machine a="1" b="3" y={250} start={c(0, 0.3)} />
      <Card x={160} y={520} w={1500} start={c(1, 0.2)} size={56} border={PUR}>
        <Mark on={c(1, 0.25)}>What is the sum of the first 50 numbers?</Mark>
      </Card>
      <Stage>{null}</Stage>
    </>
  );
};

const Pause2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 160, top: 110, width: 1600, textAlign: 'center', fontSize: 50, fontWeight: 800, ...fadeUp(f, 6) }}>
        Starts 1, 3. What is the sum of the first 50 numbers?
      </div>
      <Tl x={TX(0)} y={400} t="1" color={GRN} start={12} />
      <Tl x={TX(1)} y={400} t="3" color={GRN} start={12} />
      <div style={{ position: 'absolute', left: 160, top: 560, width: 970, fontSize: 48, fontWeight: 800, color: C.muted, lineHeight: 1.25, ...fadeUp(f, 12) }}>Each new number = remainder of (two before it added) ÷ 5</div>
      <Countdown scene={scene} seconds={5} x={1390} y={590} tick={TICK} />
      <Stage>{null}</Stage>
    </>
  );
};

const B: number[] = [1, 3];
while (B.length < 8) B.push((B[B.length - 1] + B[B.length - 2]) % 5);
const VX = (i: number) => 160 + 170 * i;
const VAns: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const st = [c(0, 0.08), c(0, 0.2), c(0, 0.4), c(0, 0.65), c(0, 0.9), c(1, 0.4)];
  const fl = win(f, c(1, 0.3), c(1, 0.85));
  return (
    <>
      {range(6).map((i) => <Tl key={i} x={VX(i)} y={200} t={B[i]} color={GRN} start={st[i]} ring={i === 4 || i === 5 ? fl : 0} />)}
      <Box x={VX(0) - 20} y={178} w={4 * 170 - 30 + 30} h={150} start={c(1, 0.6)} color={GRN} dash />
      <Eq y={330} start={c(0, 0.4)} out={c(2, 0)} tex={'1+3=4'} />
      <Eq y={430} start={c(0, 0.65)} out={c(2, 0)} tex={'3+4=7\\ \\to\\ 2'} />
      <Eq y={530} start={c(0, 0.9)} out={c(2, 0)} tex={'4+2=6\\ \\to\\ 1'} />
      <Eq y={330} x={800} start={c(1, 0.4)} out={c(2, 0)} tex={'2+1=3'} />
      <Eq y={400} start={c(2, 0.15)} out={c(3, 0)} tex={'1+3+4+2=10'} />
      <Eq y={520} start={c(2, 0.55)} out={c(3, 0)} tex={'50=12\\times4+2'} />
      <Eq y={400} start={c(3, 0.1)} tex={'12\\times10=120'} />
      <Chip x={VX(6) + 10} y={218} start={c(3, 0.55)} color={PUR} size={56}>+ 4</Chip>
      <Eq y={540} start={c(3, 0.6)} out={c(4, 0.05)} tex={'120+4=\\ ?'} />
      <Eq y={540} start={c(4, 0.1)} tex={`120+4={\\color{${OK}}124}`} />
      <Badge x={1560} y={640} value="124" start={c(4, 0.15)} />
      <Chime start={Math.max(0, c(4, 0.8))} />
      <Stage>{null}</Stage>
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const back = win(f, c(0, 0.3), c(0, 0.9));
  return (
    <>
      <Tl x={TX(0)} y={200} t="1" start={c(0, 0.1)} ring={back} />
      <Tl x={TX(1)} y={200} t="2" start={c(0, 0.2)} ring={back} />
      <Chip x={500} y={218} start={c(0, 0.55)} color={GRN}>back again</Chip>
      {range(5).map((i) => (
        <Box key={i} x={160 + 250 * i} y={450} w={220} h={100} start={c(1, 0.1 + 0.1 * i)} color={GRN} size={56}>block</Box>
      ))}
      <Chip x={160} y={600} start={c(1, 0.6)} color={PUR} size={52}>add one block, count the blocks</Chip>
      <SignOff start={at(scene, 2, 0.1)} text="See you soon!" />
      <Stage>{null}</Stage>
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-list': List,
  'sol1-sum': Sum,
  sol2: Stack,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VAns,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): hook "Next Tile?", 1 and 2 going into the machine, a "÷ 5" dial and a "?" tile. No answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Next', <span style={{ color: RED }}>Tile?</span>]}>
    <svg viewBox="0 0 660 620" style={{ width: '100%', height: '100%' }}>
      {[['1', 20, 120], ['2', 20, 330]].map(([t, x, y]) => (
        <g key={t as string}>
          <rect x={x as number} y={y as number} width={150} height={150} rx={30} fill={GRN} />
          <text x={(x as number) + 75} y={(y as number) + 78} fill="#fff" fontFamily={NUNITO} fontWeight={900} fontSize={110} textAnchor="middle" dominantBaseline="central">{t}</text>
        </g>
      ))}
      <path d="M 180 195 L 235 280 M 180 405 L 235 320" stroke={C.ink} strokeWidth={14} strokeLinecap="round" />
      <circle cx={330} cy={300} r={105} fill={C.card} stroke={PUR} strokeWidth={18} />
      <text x={330} y={304} fill={PUR} fontFamily={NUNITO} fontWeight={900} fontSize={96} textAnchor="middle" dominantBaseline="central">÷ 5</text>
      <path d="M 445 300 L 485 300" stroke={C.ink} strokeWidth={14} strokeLinecap="round" />
      <rect x={495} y={225} width={150} height={150} rx={30} fill={PUR} />
      <text x={570} y={303} fill="#fff" fontFamily={NUNITO} fontWeight={900} fontSize={130} textAnchor="middle" dominantBaseline="central">?</text>
    </svg>
  </ThumbFrame>
);

export type { Scene };
