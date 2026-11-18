import { useCurrentFrame } from 'remotion';
import { ease, pop } from '../../../lib/anim';
import { at, type Scene, type SceneComponent, type Timeline } from '../../../lib/Explainer';
import { CtaPill, MUSIC, PushIn, SFX, Sfx, ShortFrame } from '../../../lib/Short';
import { Tex } from '../../../lib/Tex';
import { C } from '../../../lib/theme';
import { ZH_FONT } from '../../../lib/fonts';
import { Confetti } from '../../../lib/ui';
import { Chime, CarryArrow, Odo, SLUG, VIO, AMB, BLU, tD, tV, wheelsFrom, wx } from '../parts';
import { HookEq } from '../s1';

export { SLUG };

// Formula short: hook (10 + 10 = 100 over a 0 0 0 odometer) -> proof (base-2 odometer 0..4, headers 4|2|1, 8) -> use (Example 1: 2026 -> 3752_8, sum 17) -> reveal (= frame 0).
// Every number is in verify.py (base-2 odometer block; Example 1). No Example 2 / 3 answers.

const F = (f: number, a: number, d = 12) => ease(f, a, d);
const OCX = 600;
const OCY = 860;
const OP = 230;
const OW = 190;
const OH = 240;
const T = (s: Scene, i: number, t: number) => at(s, i, t);

const Header: React.FC = () => (
  <>
    <div style={{ position: 'absolute', left: 0, width: 1080, top: 280, display: 'flex', justifyContent: 'center' }}>
      <div style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '10px 40px', fontSize: 52, fontWeight: 900 }}>AMC 10 · 核心公式</div>
    </div>
  </>
);

const EqRow: React.FC<{ tSub: number }> = ({ tSub }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 0, width: 1080, top: 385, display: 'flex', justifyContent: 'center' }}>
      <HookEq f={f} tTrue={1e9} tSub={tSub} size={104} showQ={false} compact />
    </div>
  );
};

const Fig0: React.FC = () => (
  <>
    <EqRow tSub={1e9} />
    <Odo cx={OCX} cy={OCY} chs={wheelsFrom(2, 3, [[0, 0]])} w={OW} h={OH} pitch={OP} fs={150} />
  </>
);

const Hook: SceneComponent = ({ scene }) => (
  <>
    <Header />
    <PushIn frames={scene.frames} origin="540px 800px">
      <Fig0 />
    </PushIn>
  </>
);

const Pill: React.FC<{ x: number; y: number; o: number; children: string; w?: number }> = ({ x, y, o, children, w = 190 }) =>
  o <= 0 ? null : (
    <div style={{ position: 'absolute', left: x - w / 2, top: y, width: w, height: 84, borderRadius: 24, background: 'rgba(60,131,246,0.14)', border: `5px solid ${BLU}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: o, transform: `translateY(${(1 - o) * -14}px)` }}>
      <Tex tex={children} size={64} color={BLU} />
    </div>
  );

const Proof: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, k: number) => T(scene, i, k);
  const ev: [number, number][] = [[0, 0], [t(0, 0.85), 1], [t(1, 0.2), 2], [t(1, 0.45), 3], [t(1, 0.7), 4]];
  const clicks = ev.reduce((a, [tt, n]) => (f >= tt ? n : a), 0);
  const bump = 1 + 0.08 * (ease(f, t(1, 0.7), 5) * (1 - ease(f, t(1, 0.7) + 14, 8)));
  const last = Math.max(...ev.filter(([tt]) => f >= tt).map(([tt]) => tt));
  const cp = ease(f, last, 5) * (1 - ease(f, last + 12, 8));
  const x = (k: number) => wx(OCX, 3, OP, k);
  const hdr = [t(3, 0.55), t(3, 0.68), t(3, 0.8)];
  const eight = F(f, t(3, 0.92));
  const rowO = F(f, t(2, 0.15), 10) * (1 - F(f, t(3, 0.0), 10));
  return (
    <>
      <Sfx at={0} src={SFX.whoosh} />
      {ev.slice(1).map(([tt], i) => <Sfx key={i} at={tt} src={SFX.click} volume={0.22} />)}
      <Chime at={t(1, 0.7) + 8} />
      <Sfx at={t(3, 0.55)} src={SFX.click} volume={0.2} />
      <Sfx at={t(3, 0.8)} src={SFX.click} volume={0.2} />
      <Header />
      <EqRow tSub={t(2, 0.85)} />
      <div style={{ position: 'absolute', left: 0, width: 1080, top: 520, textAlign: 'center', fontSize: 76, fontWeight: 900, color: C.primary, opacity: F(f, t(0, 0.5)), transform: `scale(${1 + 0.12 * cp})` }}>
        转了：{clicks}
      </div>
      <div style={{ position: 'absolute', left: 0, width: 1080, top: 612, textAlign: 'center', fontSize: 48, fontWeight: 800, color: C.muted, opacity: F(f, t(0, 0.15)) }}>每个轮子：0 1</div>
      <div style={{ position: 'absolute', inset: 0, opacity: 1 }}>
        <Odo cx={OCX} cy={OCY} chs={wheelsFrom(2, 3, ev)} w={OW} h={OH} pitch={OP} fs={150} scale={bump} />
        <CarryArrow x0={x(0)} x1={x(1)} y={OCY} t={t(1, 0.2)} />
        <CarryArrow x0={x(0)} x1={x(1)} y={OCY} t={t(1, 0.7)} />
        <CarryArrow x0={x(1)} x1={x(2)} y={OCY} t={t(1, 0.7)} />
      </div>
      <div style={{ position: 'absolute', left: 0, width: 1080, top: 1045, display: 'flex', justifyContent: 'center', opacity: rowO }}>
        <Tex tex={`${tV('2')} + ${tV('2')} = ${tV('4')}`} size={96} />
      </div>
      {[0, 1, 2].map((k) => <Pill key={k} x={x(k)} y={1030} o={F(f, hdr[k], 10)}>{['1', '2', '4'][k]}</Pill>)}
      <div style={{ position: 'absolute', left: x(3) - OW / 2, top: OCY - OH / 2, width: OW, height: OH, borderRadius: 28, border: `6px dashed ${AMB}`, boxSizing: 'border-box', opacity: eight, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 130, fontWeight: 900, color: AMB }}>
        ?
      </div>
      <Pill x={x(3)} y={1030} o={eight}>8</Pill>
    </>
  );
};

// ---- use: Example 1 ----
const RYY = (i: number) => 420 + 110 * i;
const BX = (c: number) => 130 + c * 190;
const BY = 900;

const Use: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, k: number) => T(scene, i, k);
  const rem = [2, 5, 7, 3];
  const remAt = [t(1, 0.1), t(1, 0.25), t(1, 0.4), t(1, 0.52)];
  const land = [0.66, 0.76, 0.86, 0.95].map((k) => t(1, k)); // 3 7 5 2 -> boxes 0..3
  const order = [3, 2, 1, 0];
  const hit = t(2, 0.78);
  const rows: [string, number][] = [
    [`2026 \\div 8 = 253\\ \\text{余}\\ ${tD('2')}`, t(0, 0.5)],
    [`253 \\div 8 = 31\\ \\text{余}\\ ${tD('5')}`, t(0, 0.65)],
    [`31 \\div 8 = 3\\ \\text{余}\\ ${tD('7')}`, t(0, 0.8)],
    [`3 < 8: \\text{停},\\ \\text{余}\\ ${tD('3')}`, t(0, 0.93)],
  ];
  const row = (y: number, tex: string, s: number, size = 72) => (
    <div style={{ position: 'absolute', left: 60, top: y, whiteSpace: 'nowrap', opacity: F(f, s, 8), transform: `translateY(${(1 - F(f, s, 8)) * 14}px)` }}>
      <Tex tex={tex} size={size} />
    </div>
  );
  const boxO = F(f, t(1, 0.55), 10);
  const chip = pop(f, hit);
  return (
    <>
      <Sfx at={0} src={SFX.whoosh} />
      <Sfx at={hit - 31} src={SFX.riser} />
      <Chime at={hit} />
      <div style={{ position: 'absolute', left: 0, width: 1080, top: 290, display: 'flex', justifyContent: 'center', opacity: F(f, 2, 10), whiteSpace: 'nowrap' }}>
        <Tex tex={`${tV('2026')} \\to {\\color{#7b61ff}8}\\ \\text{进制}`} size={96} />
      </div>
      {rows.map(([tex, s], i) => row(RYY(i), tex, s))}
      {rem.map((r, i) => {
        const o = F(f, remAt[i], 8);
        const col = order.indexOf(i);
        const p = F(f, land[col] - 16, 16);
        const sx = 880;
        const sy = RYY(i) + 45;
        const tx = BX(col) + 75;
        const ty = BY + 75;
        const gone = F(f, land[col] + 2, 4);
        return (
          <div key={i} style={{ position: 'absolute', left: sx + (tx - sx) * p - 45, top: sy + (ty - sy) * p - 50, width: 90, height: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 80 + 40 * p, fontWeight: 900, color: AMB, opacity: o * (1 - gone) }}>
            {r}
          </div>
        );
      })}
      {[0, 1, 2, 3].map((c) => {
        const d = F(f, land[c], 8);
        return (
          <div key={c} style={{ position: 'absolute', left: BX(c), top: BY, width: 150, height: 150, borderRadius: 28, background: '#fff', border: `6px solid ${C.line}`, boxSizing: 'border-box', opacity: boxO, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 110, fontWeight: 900, color: AMB, boxShadow: '0 6px 18px rgba(30,40,80,0.08)' }}>
            <span style={{ opacity: d, transform: `translateY(${(1 - d) * -30}px)` }}>{rem[order[c]]}</span>
          </div>
        );
      })}
      <div style={{ position: 'absolute', left: 890, top: BY + 40, opacity: boxO }}>
        <Tex tex={`{}_{{\\color{#7b61ff}8}}`} size={100} />
      </div>
      {row(1110, `${tD('3')} + ${tD('7')} + ${tD('5')} + ${tD('2')} =`, t(2, 0.3), 60)}
      {chip > 0 && (
        <div style={{ position: 'absolute', left: 720, top: 1125, background: C.green, color: '#fff', borderRadius: 40, padding: '2px 40px', fontSize: 100, fontWeight: 900, transform: `scale(${chip})`, transformOrigin: 'left center', boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>17</div>
      )}
      <Confetti x={800} y={1185} start={hit + 4} seed={5} />
    </>
  );
};

const Reveal: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Sfx at={0} src={SFX.whoosh} />
      <Header />
      <Fig0 />
      <div style={{ opacity: 1 - ease(f, scene.frames - 22, 8) }}>
        <CtaPill start={at(scene, 0)} y={1515} text="练习更多题，就在 vantee.ai" />
      </div>
    </>
  );
};
void VIO;

const SCENES: Record<string, SceneComponent> = { hook: Hook, proof: Proof, use: Use, reveal: Reveal };

export const Short: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <ShortFrame timeline={timeline} scenes={SCENES} badge="AMC 10 · 核心公式" font={ZH_FONT} captions="box" music={MUSIC} /> : null;
