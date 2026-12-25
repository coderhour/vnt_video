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

export const SLUG = '2026-12-24-fifteen-factorial-more-zeros';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GRN = '#0cc281'; // twos, zeros, what works
const PUR = '#7b61ff'; // fives, cards
const GREY = '#aab1c2';
const RED = '#ef4343';
const OK = C.green;

const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));
const oo = (f: number, out?: number) => (out === undefined ? 1 : 1 - ease(f, out, 10));

const Tl: React.FC<{ x: number; y: number; t: string | number; color?: string; start: number; out?: number; size?: number; w?: number; h?: number }> = ({ x, y, t, color = GREY, start, out, size = 52, w = 96, h = 96 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start, 10);
  const o = (s.opacity as number) * oo(f, out);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', background: color, color: '#fff', borderRadius: 20, fontSize: size, fontWeight: 900, opacity: o, transform: s.transform }}>
      {t}
    </div>
  );
};

const Coin: React.FC<{ x: number; y: number; v: string; color: string; start: number; out?: number; d?: number; dim?: boolean }> = ({ x, y, v, color, start, out, d = 90, dim }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  const o = oo(f, out);
  if (s <= 0 || o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: d, height: d, borderRadius: '50%', background: dim ? GREY : color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: d * 0.6, fontWeight: 900, transform: `scale(${s})`, opacity: o * (dim ? 0.8 : 1), boxShadow: '0 4px 12px rgba(30,40,80,0.15)' }}>
      {v}
    </div>
  );
};

const Slot: React.FC<{ x: number; y: number; start?: number; fill?: number; label: string; color: string; d?: number; glow?: number; out?: number; dashColor?: string }> = ({ x, y, start = 2, fill, label, color, d = 110, glow = 0, out, dashColor }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * oo(f, out);
  if (o <= 0) return null;
  const s = fill === undefined ? 0 : pop(f, fill);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: d, height: d, boxSizing: 'border-box', borderRadius: 24, border: `8px dashed ${dashColor ?? color}`, opacity: o, boxShadow: glow > 0 ? `0 0 0 ${10 * glow}px ${color}55` : undefined, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      {s > 0 && (
        <div style={{ width: d - 16, height: d - 16, borderRadius: label === '0' ? 16 : '50%', background: color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: d * 0.55, fontWeight: 900, transform: `scale(${s})` }}>{label}</div>
      )}
    </div>
  );
};

/** The "zeros at the end" tray: five slots, `fills[i]` = frame slot i fills. */
const Tray: React.FC<{ x: number; y: number; fills: (number | undefined)[]; start: number; out?: number }> = ({ x, y, fills, start, out }) => (
  <>
    {range(5).map((i) => <Slot key={i} x={x + 126 * i} y={y} start={start} fill={fills[i]} label="0" color={GRN} out={out} />)}
  </>
);

const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; out?: number }> = ({ y, tex, start, x = 160, size = 56, color = C.ink, out }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * oo(f, out);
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
  const o = (s.opacity as number) * oo(f, out);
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
  const o = (s.opacity as number) * oo(f, out);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '8px 30px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', transform: s.transform, opacity: o }}>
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

const CHS = ['4', '10', '25', '50', '100'];
const ChoiceRow: React.FC<{ y: number; start: number; hi?: number; ok?: number; x?: number; size?: number }> = ({ y, start, hi = -1, ok = -1, x = 160, size = 70 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18 }}>
      {CHS.map((c, i) => (
        <div key={i} style={{ ...fadeUp(f, start + i * 6, 10), background: i === ok ? OK : i === hi ? PUR : C.card, color: i === ok || i === hi ? '#fff' : C.ink, borderRadius: 20, padding: '6px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}>
          <span style={{ opacity: 0.7, fontSize: size * 0.7, marginRight: 10 }}>{'ABCDE'[i]}</span>
          {c}
        </div>
      ))}
    </div>
  );
};

const Cross: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 60 }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080 }} viewBox="0 0 1920 1080">
    <g stroke={RED} strokeWidth={12} strokeLinecap="round">
      <line x1={x - s / 2} y1={y - s / 2} x2={x + s / 2} y2={y + s / 2} />
      <line x1={x + s / 2} y1={y - s / 2} x2={x - s / 2} y2={y + s / 2} />
    </g>
  </svg>
);

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Eq x={200} y={230} size={190} start={4} tex={'15!\\ \\times\\ \\fbox{?}'} />
      {range(7).map((i) => (
        <div key={i} style={{ position: 'absolute', left: 560 + 120 * i, top: 560, fontSize: 120, fontWeight: 900, color: GRN, opacity: ease(f, c(0, 0.5) + 4 * i, 10) * (1 - i / 7.5) }}>0</div>
      ))}
      <Stage>{null}</Stage>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Eq y={150} size={64} start={4} tex={'15!=1\\times2\\times3\\times\\cdots\\times15'} />
      <Card y={310} w={1640} start={10} size={52}>
        What is the <Mark on={c(2, 0.7)}>smallest</Mark> positive integer k such that k × 15! ends in <Mark on={c(3, 0.5)}>exactly 5 zeros</Mark>?
      </Card>
      <ChoiceRow y={600} start={c(4, 0.1)} />
      <Stage>{null}</Stage>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const d = [4, 0, 7, 0, 0];
  return (
    <>
      {d.map((v, i) => {
        const end = i >= 3;
        const inner = i === 1;
        return (
          <div key={i} style={{ position: 'absolute', left: 300 + 140 * i, top: 230, width: 120, height: 150, borderRadius: 24, background: end && ease(f, c(0, 0.4 + 0.12 * (i - 3)), 10) > 0.5 ? GRN : C.card, color: end && ease(f, c(0, 0.4 + 0.12 * (i - 3)), 10) > 0.5 ? '#fff' : inner ? GREY : C.ink, fontSize: 100, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 6px 18px rgba(30,40,80,0.08)', ...fadeUp(f, 4 + 3 * i, 10) }}>{v}</div>
        );
      })}
      <Chip x={300} y={420} start={c(0, 0.5)} color={GRN} size={52}>the last two zeros count</Chip>
      <Chip x={300} y={530} start={c(0, 0.8)} color={GREY} size={44}>the zero inside does not</Chip>
      <Eq y={650} start={c(1, 0.2)} size={64} tex={'\\text{smallest }k'} />
      <Chip x={800} y={660} start={c(1, 0.5)} color={PUR} size={52}>k × 15!</Chip>
      <Stage>{null}</Stage>
    </>
  );
};

const Pause1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 160, top: 110, width: 1600, textAlign: 'center', fontSize: 50, fontWeight: 800, ...fadeUp(f, 6) }}>
        Smallest k so that k × 15! ends in exactly 5 zeros?
      </div>
      <ChoiceRow y={240} start={10} x={160} size={64} />
      <Eq y={460} size={60} start={14} tex={'15!=1\\times2\\times3\\times\\cdots\\times15'} />
      <Countdown scene={scene} seconds={5} x={1390} y={590} tick={TICK} />
      <Stage>{null}</Stage>
    </>
  );
};

const NX = (n: number) => 130 + 110 * (n - 1);
const TWOS: Record<number, number> = { 2: 1, 4: 2, 6: 1, 8: 3, 10: 1, 12: 2, 14: 1 };
const TWO_AT: Record<number, number> = { 2: 0.2, 6: 0.3, 10: 0.4, 14: 0.5, 4: 0.62, 12: 0.7, 8: 0.88 };
const SolNow: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const gone = c(5, 0);
  const g = oo(f, gone);
  return (
    <>
      <Eq y={130} size={64} start={c(0, 0.4)} out={gone} tex={'0\\ \\leftarrow\\ 10=2\\times5'} />
      {range(15).map((i) => <Tl key={i} x={NX(i + 1)} y={270} t={i + 1} start={c(1, 0.1 + 0.04 * i)} out={gone} />)}
      {[5, 10, 15].map((n, j) => <Coin key={n} x={NX(n) + 10} y={395} v="5" color={PUR} d={76} start={c(2, 0.35 + 0.15 * j)} out={gone} />)}
      {Object.keys(TWOS).map((k) => {
        const n = Number(k);
        return range(TWOS[n]).map((j) => <Coin key={`${n}-${j}`} x={NX(n) + 10} y={490 + 85 * j} v="2" color={GRN} d={76} start={c(3, TWO_AT[n] + 0.03 * j)} out={gone} />);
      })}
      <Chip x={1000} y={742} start={c(2, 0.85)} out={gone} color={PUR}>3 fives</Chip>
      <Eq y={732} start={c(4, 0.2)} out={gone} tex={'4+4+3=11'} />
      <Chip x={640} y={742} start={c(4, 0.65)} out={gone} color={GRN}>11 twos</Chip>
      {range(3).map((k) => {
        const X = 300 + 340 * k;
        const st = c(5, 0.2 + 0.15 * k);
        const sn = ease(f, st, 14);
        return (
          <div key={k}>
            <Coin x={X} y={230} v="5" color={PUR} d={120} start={st - 6} />
            <Coin x={X + 120 + 100 * (1 - sn)} y={230} v="2" color={GRN} d={120} start={st - 6} />
            <Slot x={X + 40} y={450} start={st} fill={st + 14} label="0" color={GRN} />
          </div>
        );
      })}
      <Chip x={300} y={640} start={c(5, 0.8)} color={C.muted} size={46}>plenty of twos left over</Chip>
      <Stage>{null}</Stage>
    </>
  );
};

const SolNeed: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const X = (i: number) => 560 + 130 * i;
  const glow = win(f, c(1, 0.55), c(2, 0));
  return (
    <>
      <Chip x={160} y={185} start={c(0, 0.2)} color={PUR} size={50}>fives</Chip>
      <Chip x={160} y={325} start={c(0, 0.2)} color={GRN} size={50}>twos</Chip>
      {range(5).map((i) => <Slot key={`t${i}`} x={X(i)} y={170} fill={undefined} label="5" color={PUR} start={c(0, 0.2)} />)}
      {range(5).map((i) => <Slot key={`b${i}`} x={X(i)} y={310} fill={c(0, 0.45 + 0.07 * i)} label="2" color={GRN} start={c(0, 0.2)} />)}
      {range(3).map((i) => <Slot key={`f${i}`} x={X(i)} y={170} fill={c(1, 0.12 + 0.08 * i)} label="5" color={PUR} start={2} />)}
      {[3, 4].map((i) => <Slot key={`g${i}`} x={X(i)} y={170} fill={i === 3 ? c(4, 0.1) : c(4, 0.2)} label="5" color={PUR} glow={glow} start={2} />)}
      <Eq y={450} start={c(2, 0.3)} out={c(3, 0.3)} tex={'5\\times5=\\ ?'} />
      <Eq y={450} start={c(3, 0.3)} tex={`5\\times5={\\color{${OK}}25}`} />
      <Badge x={1560} y={500} value="25" start={c(3, 0.35)} />
      <Chip x={1450} y={640} start={c(3, 0.5)} color={OK}>Choice C</Chip>
      <Chime start={Math.max(0, c(3, 0.8))} />
      <Chip x={160} y={612} start={c(4, 0.25)} color={GRN} size={44}>zeros</Chip>
      <Tray x={X(0)} y={600} start={c(4, 0.25)} fills={range(5).map((i) => c(4, 0.35 + 0.1 * i))} />
      <Chip x={160} y={745} start={c(4, 0.7)} color={C.muted} size={46}>5 fives, 11 twos</Chip>
      <Stage>{null}</Stage>
    </>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const cur = f < c(2, 0) ? 0 : f < c(3, 0) ? 0 : f < c(4, 0) ? 1 : 2;
  const okIdx = f >= c(4, 0.5) && f < c(5, 0) ? 2 : -1;
  const pointer = f >= c(0, 0.5) ? cur : -1;
  return (
    <>
      <ChoiceRow y={190} start={c(0, 0.1)} hi={f < c(5, 0) ? pointer : -1} ok={okIdx} />
      <Card x={160} y={340} w={1000} start={c(1, 0.3)} out={c(2, 0)} size={48} border={PUR}>first one that works wins</Card>
      <Eq y={340} start={c(2, 0.3)} out={c(3, 0)} tex={'4=2\\times2'} />
      <Chip x={720} y={350} start={c(2, 0.75)} out={c(3, 0)} color={RED} size={46}>no fives: still 3 zeros</Chip>
      <Eq y={340} start={c(3, 0.15)} out={c(4, 0)} tex={'10=2\\times5'} />
      <Chip x={720} y={350} start={c(3, 0.45)} out={c(4, 0)} color={PUR} size={46}>one 5: 4 zeros</Chip>
      <Eq y={340} start={c(4, 0.1)} out={c(5, 0)} tex={'25=5\\times5'} />
      <Chip x={720} y={350} start={c(4, 0.35)} out={c(5, 0)} color={OK} size={46}>two 5s: 5 zeros, stop!</Chip>
      <Tray x={160} y={500} start={c(2, 0.05)} out={c(5, 0)} fills={[c(2, 0.05), c(2, 0.05), c(2, 0.05), c(3, 0.55), c(4, 0.6)]} />
      <Card x={160} y={400} w={1500} start={c(5, 0.15)} size={50} border={PUR}>When? Time is short. Why? Solution 1 shows why.</Card>
      <Stage>{null}</Stage>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const w = (i: number, j: number) => win(f, c(i, 0), j > 6 ? undefined : c(j, 0));
  return (
    <>
      {/* :0-:1 A 4 */}
      <div style={{ opacity: w(0, 2) }}>
        <Chip x={160} y={170} start={c(0, 0.1)} color={RED} size={58}>A  4</Chip>
        <Eq y={290} start={c(0, 0.45)} tex={'4=2\\times2'} />
        <Coin x={160} y={430} v="2" color={GRN} start={c(0, 0.65)} />
        <Coin x={290} y={430} v="2" color={GRN} start={c(0, 0.8)} />
        <Slot x={430} y={420} d={110} start={c(1, 0.2)} label="5" color={PUR} dashColor={PUR} />
        <Slot x={570} y={420} d={110} start={c(1, 0.3)} label="5" color={PUR} />
        <Chip x={160} y={590} start={c(1, 0.5)} color={RED} size={46}>no fives to pair with</Chip>
      </div>
      {/* :2 B 10 */}
      <div style={{ opacity: w(2, 3) }}>
        <Chip x={160} y={170} start={c(2, 0.1)} color={RED} size={58}>B  10</Chip>
        <Eq y={290} start={c(2, 0.3)} tex={'10=2\\times5'} />
        <Coin x={160} y={430} v="5" color={PUR} start={c(2, 0.45)} />
        <Tray x={160} y={560} start={c(2, 0.5)} fills={[2, 2, 2, c(2, 0.55), undefined]} />
        <Chip x={160} y={700} start={c(2, 0.75)} color={RED} size={46}>4 zeros, one short</Chip>
      </div>
      {/* :3-:4 E 100 */}
      <div style={{ opacity: w(3, 5) }}>
        <Chip x={160} y={170} start={c(3, 0.1)} color={PUR} size={58}>E  100</Chip>
        <Eq y={290} start={c(3, 0.3)} tex={'10\\times10=100'} />
        <Tl x={160} y={430} t="10" color={PUR} w={120} start={c(3, 0.55)} />
        <Tl x={300} y={430} t="10" color={PUR} w={120} start={c(3, 0.7)} />
        <Chip x={460} y={445} start={c(3, 0.8)} color={C.muted} size={44}>a ten for each missing zero</Chip>
        <Tray x={160} y={590} start={c(4, 0.1)} fills={range(5).map((i) => c(4, 0.15 + 0.05 * i))} />
        <Chip x={880} y={610} start={c(4, 0.55)} color={PUR} size={46}>works, not smallest</Chip>
      </div>
      {/* :5 D 50 */}
      <div style={{ opacity: w(5, 6) }}>
        <Chip x={160} y={170} start={c(5, 0.1)} color={PUR} size={58}>D  50</Chip>
        <Eq y={290} start={c(5, 0.3)} tex={'50=2\\times25'} />
        <Tl x={160} y={430} t="25" color={GRN} w={120} start={c(5, 0.5)} />
        <Coin x={330} y={430} v="2" color={GRN} start={c(5, 0.6)} dim />
        <Chip x={160} y={600} start={c(5, 0.75)} color={PUR} size={46}>works, not smallest</Chip>
      </div>
      <Card x={160} y={330} w={1400} start={c(6, 0.3)} size={56} border={PUR}>Multiply in only what's missing.</Card>
      <Stage>{null}</Stage>
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const c = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Eq y={170} size={70} start={c(0, 0.3)} tex={'20!=1\\times2\\times3\\times\\cdots\\times20'} />
      <Card x={160} y={400} w={1640} start={c(1, 0.2)} size={52} border={PUR}>
        <Mark on={c(1, 0.4)}>Smallest k</Mark> so that k × 20! ends in <Mark on={c(1, 0.8)}>exactly 7 zeros</Mark>?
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
        Smallest k so that k × 20! ends in exactly 7 zeros?
      </div>
      <Eq y={330} size={60} start={12} tex={'20!=1\\times2\\times3\\times\\cdots\\times20'} />
      <Countdown scene={scene} seconds={5} x={1390} y={590} tick={TICK} />
      <Stage>{null}</Stage>
    </>
  );
};

const VAns: SceneComponent = ({ scene }) => {
  const c = (i: number, t = 0) => at(scene, i, t);
  const gone = c(2, 0);
  return (
    <>
      {[5, 10, 15, 20].map((n, j) => <Tl key={n} x={160 + 170 * j} y={170} t={n} start={c(0, 0.1 + 0.12 * j)} out={gone} w={120} />)}
      {[5, 10, 15, 20].map((n, j) => <Coin key={n} x={175 + 170 * j} y={290} v="5" color={PUR} d={90} start={c(0, 0.2 + 0.12 * j)} out={gone} />)}
      <Chip x={900} y={190} start={c(0, 0.75)} out={gone} color={PUR}>4 fives</Chip>
      {range(10).map((j) => <Tl key={j} x={160 + 150 * j} y={450} t={2 * (j + 1)} color={GRN} w={120} start={c(1, 0.1 + 0.05 * j)} out={gone} />)}
      <Chip x={160} y={590} start={c(1, 0.65)} out={gone} color={GRN}>at least 10 twos</Chip>
      <Eq y={250} start={c(2, 0.4)} tex={'7-4=3'} />
      <Eq y={420} start={c(3, 0.3)} out={c(4, 0.05)} tex={'5\\times5\\times5=\\ ?'} />
      <Eq y={420} start={c(4, 0.1)} tex={`5\\times5\\times5={\\color{${OK}}125}`} />
      <Badge x={1560} y={500} value="125" start={c(4, 0.15)} />
      <Chime start={Math.max(0, c(4, 0.8))} />
      <Stage>{null}</Stage>
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const c = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Coin x={300} y={250} v="5" color={PUR} d={130} start={c(0, 0.1)} />
      <Eq x={460} y={260} size={90} start={c(0, 0.25)} tex={'\\times'} />
      <Coin x={600} y={250} v="2" color={GRN} d={130} start={c(0, 0.35)} />
      <Eq x={780} y={260} size={90} start={c(0, 0.55)} tex={'='} />
      <Eq x={900} y={245} size={120} start={c(0, 0.7)} tex={`1{\\color{${GRN}}0}`} />
      <Chip x={1150} y={285} start={c(0, 0.85)} color={C.muted} size={46}>one pair, one zero</Chip>
      <Card x={160} y={520} w={1400} start={c(1, 0.15)} size={50} border={PUR}>Count what you have. Multiply in only what's missing.</Card>
      <SignOff start={at(scene, 2, 0.1)} text="Until next time!" />
      <Stage>{null}</Stage>
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-now': SolNow,
  'sol1-need': SolNeed,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VAns,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): hook "What's missing?", "15! × ?" over five empty zero slots. No answer, no count.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={["What's", <span style={{ color: RED }}>missing?</span>]}>
    <svg viewBox="0 0 660 620" style={{ width: '100%', height: '100%' }}>
      <text x={330} y={190} fill={C.ink} fontFamily={NUNITO} fontWeight={900} fontSize={170} textAnchor="middle" dominantBaseline="central">15! × ?</text>
      {range(5).map((i) => (
        <rect key={i} x={25 + 125 * i} y={340} width={110} height={110} rx={22} fill="none" stroke={GRN} strokeWidth={10} strokeDasharray="22 14" />
      ))}
    </svg>
  </ThumbFrame>
);

export type { Scene };
