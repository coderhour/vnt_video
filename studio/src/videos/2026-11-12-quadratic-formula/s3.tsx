import { useCurrentFrame } from 'remotion';
import { pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { AMB, BLU, F, RAD, STRIP, TILE, TagEq, VIO, rect, ta, tb, tc, type TT } from './common';
import { Mk, Pg, Tag, view } from './parts';

const fr = (n: string, d: string) => `\\dfrac{${n}}{${d}}`;
const RED = (s: string) => `{\\color{#ef4343}${s}}`;
const GREEN = (s: string) => `{\\color{#21c45d}${s}}`;

const CardBox: React.FC<{ x: number; w: number; o?: number }> = ({ x, w, o = 1 }) => (
  <div style={{ position: 'absolute', left: x, top: 120, width: w, height: 690, background: C.card, borderRadius: 40, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', opacity: o }} />
);

const Row: React.FC<{ x: number; y: number; start: number; tex: string; ok: boolean; size?: number }> = ({ x, y, start, tex, ok, size = 64 }) => {
  const f = useCurrentFrame();
  const e = F(f, start, 12);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 24, opacity: e, transform: `translateY(${(1 - e) * 20}px)`, whiteSpace: 'nowrap' }}>
      <div style={{ position: 'relative', width: 54, height: 54, flexShrink: 0 }}>
        <Mk x={0} y={0} ok={ok} start={start + 10} />
      </div>
      <Tex tex={tex} size={size} />
    </div>
  );
};

const Trap3: React.FC<{ scene: Parameters<SceneComponent>[0]['scene'] }> = ({ scene }) => {
  const f = useCurrentFrame();
  const t3: TT[] = [
    { tex: 'x^2' },
    { tex: '{}{\\color{#f59f0a}-}{\\color{#f59f0a}3}x', tag: { text: 'b = −3', color: AMB, start: at(scene, 4, 0.45) } },
    { tex: '{}{\\color{#3c83f6}-}{\\color{#3c83f6}4}{}={}0', tag: { text: 'c = −4', color: BLU, start: at(scene, 4, 0.58) } },
  ];
  const pill = (txt: string, x: number, y: number, color: string, start: number) => (
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '8px 36px', fontSize: 58, fontWeight: 900, opacity: F(f, start, 8), transform: `scale(${pop(f, start)})` }}>{txt}</div>
  );
  return (
    <div style={{ opacity: F(f, at(scene, 3, 0.0) + 6, 10) }}>
      <CardBox x={70} w={1780} />
      <Tag x={110} y={150} start={at(scene, 3, 0.05)} color={VIO} size={44}>Trap 3: zero on one side first</Tag>
      <Row x={130} y={400} start={at(scene, 3, 0.45)} ok={false} tex="x^2 = 3x + 4" size={92} />
      {pill('c = 4 ?', 230, 610, C.red, at(scene, 4, 0.88))}
      <div style={{ opacity: F(f, at(scene, 4, 0.12), 10) }}>
        <TagEq x={980} y={425} toks={t3} size={88} tagSize={38} />
      </div>
      <div style={{ position: 'absolute', left: 1000, top: 300, opacity: F(f, at(scene, 4, 0.12), 10) }}>
        <Mk x={-70} y={140} ok start={at(scene, 4, 0.12)} />
      </div>
      {pill('c = −4', 1160, 610, C.green, at(scene, 4, 0.62))}
    </div>
  );
};

// ======================================================================= traps
export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const box = (hex: string, s: string) => `\\colorbox{${hex}}{$${s}$}`;
  const two = f >= at(scene, 2, 0.0);
  const num = `-${tb} \\pm \\sqrt{${RAD}}`;
  const top = two ? box('#cfeee0', num) : `${box('#fde8c0', `-${tb}`)} \\pm \\sqrt{${RAD}}`;
  const toks: TT[] = [
    { tex: 'x^2' },
    { tex: `{}{\\color{#f59f0a}-}{\\color{#f59f0a}5}x`, tag: { text: 'b = −5', color: AMB, start: at(scene, 0, 0.5) } },
    { tex: '{}+6{}={}0' },
  ];
  const flash = f >= at(scene, 2, 0.55) && f < at(scene, 2, 0.8) ? 1 : 0;
  return (
    <>
      <div style={{ opacity: 1 - F(f, at(scene, 3, 0.0), 10) }}>
      <CardBox x={70} w={860} />
      <CardBox x={990} w={860} />
      <Tag x={110} y={150} start={at(scene, 0, 0.05)} color={VIO} size={44}>Trap 1: the sign of b</Tag>
      <TagEq x={140} y={290} toks={toks} size={78} tagSize={36} />
      <Row x={120} y={410} start={at(scene, 1, 0.32)} ok={false} tex={`x = ${fr(RED('-5') + ' \\pm 1', '2')} = ${RED('-2,\\ -3')}`} size={56} />
      <Row x={120} y={590} start={at(scene, 1, 0.2)} ok tex={`x = ${fr(GREEN('5') + ' \\pm 1', '2')} = ${GREEN('3,\\ 2')}`} size={56} />
      <Tag x={1030} y={150} start={at(scene, 2, 0.05)} color={VIO} size={44}>Trap 2: the bar covers it all</Tag>
      <div style={{ position: 'absolute', left: 1020, top: 240, width: 800, display: 'flex', justifyContent: 'center', opacity: F(f, 6, 10) }}>
        <Tex tex={`x = ${fr(top, `2${ta}`)}`} size={58} />
      </div>
      <Row x={1040} y={455} start={at(scene, 2, 0.3)} ok={false} tex={RED('5 + \\dfrac{1}{2}')} size={66} />
      <div style={{ position: 'absolute', left: 1040, top: 640, transform: `scale(${1 + 0.08 * flash})`, transformOrigin: '0 50%' }}>
        <Row x={0} y={0} start={at(scene, 2, 0.5)} ok tex={`${GREEN('\\dfrac{5 + 1}{2}')} = ${GREEN('3')}`} size={66} />
      </div>
      </div>
      {f >= at(scene, 3, 0.0) && <Trap3 scene={scene} />}
    </>
  );
};

// ======================================================================= summary
const SM = view(1480, 480, 36);
export const Summary: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = (i: number, t: number) => F(f, at(scene, i, t), 10);
  const chip = (x: number, y: number, text: string, color: string, o: number, size = 44) => <Tag x={x} y={y} start={0} color={color} size={size}><span style={{ opacity: o }}>{text}</span></Tag>;
  void chip;
  return (
    <>
      <div style={{ position: 'absolute', left: 60, top: 110, width: 1800, height: 700, background: C.card, borderRadius: 40, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }} />
      <div style={{ position: 'absolute', left: 130, top: 140, opacity: g(0, 0.25) }}>
        <Tex tex={`x = ${fr(`-${tb} \\pm \\sqrt{${RAD}}`, `2${ta}`)}`} size={88} />
      </div>
      <Tag x={130} y={425} start={at(scene, 0, 0.4)} color={VIO} size={46}>{'a ≠ 0'}</Tag>
      <Tag x={370} y={425} start={at(scene, 0, 0.5)} color={VIO} size={46}>= 0 on one side first</Tag>
      <div style={{ position: 'absolute', left: 130, top: 530, display: 'flex', gap: 24 }}>
        {[['D > 0', '2', '#0cc281'], ['D = 0', '1', '#0cc281'], ['D < 0', 'none', '#0cc281']].map(([a, b], i) => (
          <div key={a} style={{ opacity: g(0, 0.6 + i * 0.07), transform: `scale(${pop(f, at(scene, 0, 0.6 + i * 0.07))})`, background: C.primarySoft, border: `4px solid ${C.primary}`, borderRadius: 28, padding: '8px 26px', fontSize: 50, fontWeight: 900, whiteSpace: 'nowrap' }}>
            <span style={{ color: C.primary }}>{a}</span>: {b}
          </div>
        ))}
      </div>
      {[['Rectangle: plug in', '#9aa0ad'], ['Count a: D > 0, a ≠ 0', '#9aa0ad'], ['Whole roots: D a square', '#9aa0ad']].map(([t, c], i) => (
        <Tag key={t} x={[130, 640, 1260][i]} y={690} start={at(scene, 0, 0.78 + i * 0.05)} color={c} size={40}>{t}</Tag>
      ))}
      {/* finished tile square */}
      <Stage>
        <g opacity={g(0, 0.3)}>
          <Pg p={rect(0, 0, 5, 5)} m={SM} fill={TILE} stroke={C.ink} w={4} />
          <Pg p={rect(5, 0, 8, 5)} m={SM} fill={STRIP} stroke={C.amber} w={4} />
          <Pg p={rect(0, 5, 5, 8)} m={SM} fill={STRIP} stroke={C.amber} w={4} />
          <Pg p={rect(5, 5, 8, 8)} m={SM} fill={C.primarySoft} fo={1} stroke={C.primary} w={4} dash="10 7" />
          <Pg p={rect(0, 0, 8, 8)} m={SM} fill="none" stroke={C.primary} w={8} />
        </g>
      </Stage>
      {[['x^2', 2.5, 2.5], ['3x', 6.5, 2.5], ['3x', 2.5, 6.5], ['9', 6.5, 6.5]].map(([t, x, y]) => (
        <div key={`${t}${x}${y}`} style={{ position: 'absolute', left: SM([x as number, y as number])[0], top: SM([x as number, y as number])[1], transform: 'translate(-50%,-50%)', opacity: g(0, 0.3) }}>
          <Tex tex={t as string} size={44} />
        </div>
      ))}
      <SignOff start={at(scene, 1, 0.6)} text="Happy solving, see you soon!" />
    </>
  );
};

void [tc, pop];
