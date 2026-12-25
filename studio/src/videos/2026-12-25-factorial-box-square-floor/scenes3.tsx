import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { C } from '../../lib/theme';
import { Bx, BoxRow, Card, Chip, Chs, Lbl, Mk, NEVER, PUR, Show, Tok, TexAt } from './parts';

const L = at;

// ============================================================ sol2
export const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const tx = (i: number) => 300 + i * 100;
  return (
    <>
      <Lbl x={960} y={100} size={64} color={PUR} w={700} align="center" end={l(4)}>Divide by 3</Lbl>
      {/* number line in threes */}
      <Show start={l(1)} end={l(4)}>
        <div style={{ position: 'absolute', left: 240, top: 297, width: 1420, height: 6, background: C.muted, borderRadius: 3 }} />
        {Array.from({ length: 14 }, (_, i) => (
          <div key={i} style={{ position: 'absolute', left: tx(i) - (i % 3 === 0 ? 8 : 3), top: i % 3 === 0 ? 270 : 285, width: i % 3 === 0 ? 16 : 6, height: i % 3 === 0 ? 60 : 30, background: i % 3 === 0 ? PUR : C.muted, borderRadius: 4, opacity: ease(f, l(1, 0.05 + 0.03 * i), 8) }} />
        ))}
        <TexAt x={tx(6)} y={190} w={300} size={64} color={PUR} start={l(1, 0.5)} tex={'3k'} />
        <TexAt x={tx(5) - 70} y={340} w={300} size={60} start={l(1, 0.65)} tex={'3k-1'} />
        <TexAt x={tx(7) + 70} y={340} w={300} size={60} start={l(1, 0.8)} tex={'3k+1'} />
      </Show>
      <TexAt x={800} y={440} size={72} start={l(2, 0.3)} end={l(4)} tex={'(3k)^2 = 9k^2'} />
      <Chip x={1330} y={450} color={C.green} size={52} start={l(2, 0.6)} end={l(4)}>leaves 0</Chip>
      <TexAt x={800} y={560} size={72} start={l(3, 0.15)} end={l(4)} tex={'(3k \\pm 1)^2 = \\underbrace{9k^2 \\pm 6k}_{\\text{multiple of } 3} + 1'} w={1400} />
      <Chip x={1450} y={580} color={C.green} size={52} start={l(3, 0.7)} end={l(4)}>leaves 1</Chip>
      {/* squares leave 0 or 1, never 2 */}
      <Card x={300} y={150} w={900} start={l(4, 0.05)} end={l(8)} border={C.green}>A square leaves 0 or 1</Card>
      <div style={{ position: 'absolute', left: 1260, top: 140, opacity: ease(f, l(4, 0.4), 10) * (1 - ease(f, l(8), 8)) }}><Tok c={C.red} s={100} /></div>
      <Mk x={1330} y={120} ok={false} size={64} start={l(4, 0.6)} end={l(8)} />
      {/* 2024 and the factorials */}
      <TexAt x={760} y={310} size={68} start={l(5, 0.05)} end={l(7)} tex={'2024 = 3 \\times 674 + 2'} />
      <Chip x={1230} y={315} color={C.red} size={52} start={l(5, 0.3)} end={l(7)}>leaves 2</Chip>
      <TexAt x={760} y={430} size={60} start={l(5, 0.45)} end={l(6)} tex={'3! = 1 \\times 2 \\times \\textcolor{#7b61ff}{\\mathbf{3}}'} />
      <TexAt x={760} y={530} size={60} start={l(5, 0.6)} end={l(6)} tex={'4! = 1 \\times 2 \\times \\textcolor{#7b61ff}{\\mathbf{3}} \\times 4'} />
      <TexAt x={760} y={630} size={60} start={l(5, 0.75)} end={l(6)} tex={'5! = 1 \\times 2 \\times \\textcolor{#7b61ff}{\\mathbf{3}} \\times 4 \\times 5'} />
      <Chip x={1330} y={530} color={C.green} size={52} start={l(5, 0.85)} end={l(6)}>leaves 0</Chip>
      <TexAt x={760} y={440} size={68} start={l(6, 0.05)} end={l(7)} tex={'y! + 2024 \\to 0 + 2 = 2'} />
      <Chip x={1330} y={445} color={C.red} size={52} start={l(6, 0.2)} end={l(7)}>leaves 2</Chip>
      <BoxRow x={380} y={600} s={110} gap={30} labels={[3, 4, 5, '…']} start={l(6, 0.35)} step={4} end={l(7)} crosses={{ 0: l(6, 0.55), 1: l(6, 0.65), 2: l(6, 0.75), 3: l(6, 0.85) }} />
      {/* boxes 1 and 2 */}
      <Bx x={300} y={300} s={120} n="1" tone="g" start={l(7, 0.0)} end={l(8)} />
      <TexAt x={760} y={320} size={72} start={l(7, 0.1)} end={l(8)} tex={'2025 = 45^2'} w={600} />
      <Mk x={1040} y={322} ok start={l(7, 0.25)} end={l(8)} size={64} />
      <Bx x={300} y={470} s={120} n="2" start={l(7, 0.35)} end={l(8)} />
      <TexAt x={740} y={490} size={72} start={l(7, 0.45)} end={l(8)} tex={'2026'} w={500} />
      <TexAt x={1440} y={500} size={56} color={C.muted} start={l(7, 0.55)} end={l(8)} tex={'\\text{between } 45^2 \\text{ and } 46^2'} w={800} />
      <Mk x={1000} y={488} ok={false} start={l(7, 0.55)} end={l(8)} size={64} />
      <Chip x={960} y={680} center color={C.green} solid size={64} start={l(7, 0.8)} end={l(8)}>1 pair ✓</Chip>
      {/* tip */}
      <Card x={330} y={260} w={1260} start={l(8, 0.05)} border={PUR}>First: a small number like 3</Card>
      <Card x={330} y={440} w={1260} start={l(8, 0.55)} border={C.amber}>No help? Count the 2s, or check last digits</Card>
    </>
  );
};

// ============================================================ traps
export const Traps: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => L(scene, i, t);
  const cardEnd = l(4);
  return (
    <>
      <Chs x={440} y={120} size={64} hots={[{ i: 0, a: l(0), b: l(1) }, { i: 2, a: l(1), b: l(2) }, { i: 3, a: l(2), b: l(3) }, { i: 4, a: l(3), b: l(4) }]} />
      <Chip x={1640} y={130} color={C.green} solid size={52} start={0}>1 ✓</Chip>
      {/* A: forgot box 1 */}
      <Card x={230} y={270} w={1460} h={520} border={C.red} start={l(0)} end={l(1)}>{null}</Card>
      <BoxRow x={380} y={340} s={110} gap={36} labels={[1, 6, 7, 8]} start={l(0, 0.05)} step={4} end={l(1)} tones={{ 0: 'a' }} crosses={{ 1: l(0, 0.3), 2: l(0, 0.4), 3: l(0, 0.5) }} />
      <Lbl x={430} y={465} size={52} color={C.amber} w={500} start={l(0, 0.55)} end={l(1)}>forgot to test it</Lbl>
      <TexAt x={960} y={580} size={80} start={l(0, 0.7)} end={l(1)} tex={'1 + 2024 = 45^2'} />
      {/* C: negative x */}
      <Card x={230} y={270} w={1460} h={520} border={C.red} start={l(1)} end={l(2)}>{null}</Card>
      <TexAt x={960} y={350} size={88} start={l(1, 0.25)} end={l(2)} tex={'(-45)^2 = 2025'} />
      <Chip x={960} y={520} center color={C.red} size={56} start={l(1, 0.55)} end={l(2)}>x must be positive</Chip>
      <Mk x={1250} y={510} ok={false} start={l(1, 0.75)} end={l(2)} size={64} />
      {/* D and E: near misses */}
      <Card x={230} y={270} w={1460} h={520} border={C.red} start={l(2)} end={l(4)}>{null}</Card>
      <TexAt x={960} y={320} size={72} start={l(2, 0.2)} end={l(4)} tex={'\\sqrt{2026} \\approx 45.01'} />
      <TexAt x={960} y={420} size={72} start={l(2, 0.45)} end={l(4)} tex={'\\sqrt{2030} \\approx 45.06'} />
      <Chip x={960} y={640} center color={C.red} size={56} start={l(2, 0.7)} end={l(3)}>1 + 2 = 3 counted</Chip>
      <TexAt x={960} y={520} size={72} start={l(3, 0.2)} end={l(4)} tex={'\\sqrt{2048} \\approx 45.25'} />
      <Chip x={960} y={640} center color={C.red} size={56} start={l(3, 0.45)} end={l(4)}>all round to 45: 1 + 3 = 4 counted</Chip>
      {/* exact match only */}
      <Card x={230} y={270} w={1460} h={520} border={C.green} start={cardEnd}>{null}</Card>
      <TexAt x={960} y={330} size={88} color={C.green} start={l(4, 0.15)} tex={'45^2 = 2025'} />
      <TexAt x={560} y={500} size={72} color={C.red} start={l(4, 0.4)} w={400} tex={'\\cancel{2026}'} />
      <TexAt x={960} y={500} size={72} color={C.red} start={l(4, 0.5)} w={400} tex={'\\cancel{2030}'} />
      <TexAt x={1360} y={500} size={72} color={C.red} start={l(4, 0.6)} w={400} tex={'\\cancel{2048}'} />
    </>
  );
};
