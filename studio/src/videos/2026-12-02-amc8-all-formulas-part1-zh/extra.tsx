// New scenes for the two-part cut of 2026-12-02-amc8-all-formulas-zh (上集 / 下集). Everything else in both parts is the
// single video's own scenes, audio and timing (../2026-12-02-amc8-all-formulas*), which stays as it is.
// Series: after the intro, what each part covers (上集 数与代数 8 + 几何 9 = 17; 下集 计数与概率 7 + 数论 5 = 12; 下集 lights up on line 1).
// Teaser: the painted 5×5×5 cube question (formula 23, f23-ex) and the trap answer 64 as a question, never the answer 27.
//   Part 1 ends on it ("答案在下集"), part 2 opens on it as the hook.
// Recap: part 2's 上集 recap (the 17 formula chips, then the 12 of this part). Back: part 2 points back to 上集.
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, type Scene, type SceneComponent } from '../../lib/Explainer';
import { ZH_FONT } from '../../lib/fonts';
import { Stage } from '../../lib/grid';
import { C } from '../../lib/theme';
import { FitTex, GC, LangCtx } from '../2026-12-02-amc8-all-formulas/scenes';
import { IsoBox, IsoCubes, mkProj } from '../2026-11-19-painted-cubes-zh/parts';

type Group = { group: string; name: string; n: number };
type CardChip = { tex: string; group: string };

const Pill: React.FC<{ bg: string; color?: string; size?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ bg, color = '#fff', size = 44, style, children }) => (
  <div style={{ background: bg, color, borderRadius: 999, padding: `${size * 0.18}px ${size * 0.62}px`, fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', ...style }}>{children}</div>
);

const Panel: React.FC<{ x: number; w: number; o: number; hot?: number; children: React.ReactNode }> = ({ x, w, o, hot = 0, children }) => (
  <div style={{ position: 'absolute', left: x, top: 150, width: w, height: 650, boxSizing: 'border-box', background: C.card, borderRadius: 40, boxShadow: `0 12px 40px rgba(30,40,80,0.10), 0 0 0 ${6 * hot}px ${C.violet}`, opacity: o, transform: `scale(${1 + 0.03 * hot})`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 34 }}>
    {children}
  </div>
);

const GroupRow: React.FC<{ g: Group }> = ({ g }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
    <Pill bg={GC[g.group]} size={50}>{g.name}</Pill>
    <div style={{ fontSize: 64, fontWeight: 900, color: C.ink }}>{g.n}</div>
  </div>
);

/** Part 1, after "你好，我是Vantee！": 上集 / 下集 panels; 下集 lights up on line 1. */
export const Series: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const g = (scene.data as { groups: Group[] }).groups;
  return (
    <div style={{ fontFamily: ZH_FONT }}>
      <Panel x={150} w={760} o={fadeUp(f, 4).opacity as number}>
        <div style={{ fontSize: 70, fontWeight: 900, color: C.primary }}>上集 · 本集</div>
        <GroupRow g={g[0]} />
        <GroupRow g={g[1]} />
        <div style={{ fontSize: 60, fontWeight: 900, ...fadeUp(f, L(0, 0.55)) }}>= 17 个公式</div>
      </Panel>
      <Panel x={1010} w={760} o={ease(f, L(1), 12)} hot={ease(f, L(1, 0.3), 10)}>
        <div style={{ fontSize: 70, fontWeight: 900, color: C.violet }}>下集</div>
        <GroupRow g={g[2]} />
        <GroupRow g={g[3]} />
        <div style={{ fontSize: 60, fontWeight: 900, ...fadeUp(f, L(1, 0.55)) }}>= 12 个公式</div>
      </Panel>
    </div>
  );
};

// ---------------------------------------------------------------------------------------------------------------------
const CUBE = mkProj(5, 5, 5, 64, 520, 480);

/** The painted 5×5×5 cube question. lines: 0 = the cube (painted, then cut), 1 = "没涂色的有几个？是64吗？",
 * 2 = part 1: "答案在下集" + sign-off; part 2: "答案就在第23个公式". */
const Teaser: React.FC<{ scene: Scene; chip: string; signOff?: boolean }> = ({ scene, chip, signOff }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const cut = L(0, 0.72);
  const gridO = ease(f, cut, 18);
  const q = L(1, 0.62);
  return (
    <div style={{ fontFamily: ZH_FONT }}>
      <AbsoluteFill style={{ opacity: ease(f, 0, 12), transform: `scale(${0.94 + 0.06 * ease(f, 0, 18)})` }}>
        <Stage>
          {f < cut ? <IsoBox p={CUBE} d={[5, 5, 5]} sw={3} /> : <IsoCubes p={CUBE} n={5} gridO={gridO} sw={2.6} />}
        </Stage>
      </AbsoluteFill>
      <div style={{ position: 'absolute', left: 1000, top: 130, ...fadeUp(f, 2, 10) }}>
        <Pill bg={C.violet} size={50}>{chip}</Pill>
      </div>
      <div style={{ position: 'absolute', left: 1000, top: 250, fontSize: 66, fontWeight: 900, color: C.ink, lineHeight: 1.3, ...fadeUp(f, L(0, 0.05)) }}>
        5 × 5 × 5 立方体
        <div style={{ fontSize: 50, fontWeight: 800, color: C.muted, ...fadeUp(f, L(0, 0.4)) }}>表面涂色，再切成小立方体</div>
      </div>
      <div style={{ position: 'absolute', left: 1000, top: 440, fontSize: 62, fontWeight: 900, color: C.ink, ...fadeUp(f, L(1, 0.02)) }}>
        一面都<span style={{ color: '#a8854a' }}>没涂色</span>的有几个？
      </div>
      <div style={{ position: 'absolute', left: 1000, top: 560, display: 'flex', alignItems: 'center', gap: 28, opacity: ease(f, q, 8), transform: `scale(${pop(f, q)})`, transformOrigin: 'left center' }}>
        <div style={{ fontSize: 120, fontWeight: 900, color: C.ink, background: C.card, borderRadius: 30, padding: '0 46px', boxShadow: '0 10px 30px rgba(30,40,80,0.12)' }}>64</div>
        <div style={{ fontSize: 120, fontWeight: 900, color: C.amber }}>？</div>
      </div>
      {!signOff && scene.lines.length > 2 && (
        <div style={{ position: 'absolute', left: 1000, top: 760, ...fadeUp(f, L(2, 0.1)) }}>
          <Pill bg={GC.cnt} size={46}>答案 ▸ 第 23 个公式</Pill>
        </div>
      )}
      {signOff && <SignOff start={L(scene.lines.length - 1, 0.4)} text="下集见！" tagline="答案在下集揭晓" />}
    </div>
  );
};
export const NextTeaser: SceneComponent = ({ scene }) => <Teaser scene={scene} chip="下集预告" signOff />;
export const Hook2: SceneComponent = ({ scene }) => <Teaser scene={scene} chip="AMC 8 必背公式 · 下集" />;

// ---------------------------------------------------------------------------------------------------------------------
const CW = 280, CH = 92, GAP = 10, X0 = 80;
const ChipGrid: React.FC<{ cards: CardChip[]; top: number; start: number; dim?: number }> = ({ cards, top, start, dim = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ opacity: 1 - dim }}>
      {cards.map((c, i) => {
        const t = start + i * 1.5;
        return (
          <div key={i} style={{ position: 'absolute', left: X0 + (i % 6) * (CW + GAP), top: top + Math.floor(i / 6) * (CH + GAP), width: CW, height: CH, boxSizing: 'border-box', background: C.card, border: `4px solid ${GC[c.group]}`, borderRadius: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', opacity: ease(f, t, 10), transform: `scale(${0.8 + 0.2 * ease(f, t, 10)})` }}>
            <FitTex tex={c.tex} size={34} maxW={CW - 30} maxH={CH - 20} align="center" />
          </div>
        );
      })}
    </div>
  );
};

/** Part 2: the 17 formulas of 上集 (line 0), then the 12 of this part (line 1). */
export const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const cards = (scene.data as { cards: CardChip[] }).cards;
  return (
    <LangCtx.Provider value="zh">
      <div style={{ fontFamily: ZH_FONT }}>
        <div style={{ position: 'absolute', left: X0, top: 118, display: 'flex', alignItems: 'center', gap: 20, ...fadeUp(f, 2, 10) }}>
          <Pill bg={C.primary} size={42}>上集 ✓</Pill>
          <div style={{ fontSize: 46, fontWeight: 900, color: C.ink }}>数与代数 + 几何 · 17 个</div>
        </div>
        <ChipGrid cards={cards.slice(0, 17)} top={196} start={L(0, 0.3)} dim={0.45 * ease(f, L(1), 14)} />
        <div style={{ position: 'absolute', left: X0, top: 512, display: 'flex', alignItems: 'center', gap: 20, ...fadeUp(f, L(1, 0.05), 10) }}>
          <Pill bg={C.violet} size={42}>本集</Pill>
          <div style={{ fontSize: 46, fontWeight: 900, color: C.ink }}>计数与概率 + 数论 · 12 个</div>
        </div>
        <ChipGrid cards={cards.slice(17)} top={590} start={L(1, 0.3)} />
      </div>
    </LangCtx.Provider>
  );
};

/** Part 2, after the cheat sheet: the other 17 formulas are in 上集. */
export const Back: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <div style={{ fontFamily: ZH_FONT }}>
      <div style={{ position: 'absolute', left: 410, top: 150, width: 1100, height: 640, boxSizing: 'border-box', background: C.card, borderRadius: 40, boxShadow: '0 12px 40px rgba(30,40,80,0.10)', opacity: ease(f, 0, 12), display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 36 }}>
        <div style={{ fontSize: 64, fontWeight: 900, color: C.primary }}>◀ 上集</div>
        <div style={{ fontSize: 84, fontWeight: 900, color: C.ink }}>还有 17 个公式</div>
        <div style={{ display: 'flex', gap: 24, ...fadeUp(f, L(0, 0.25)) }}>
          <Pill bg={GC.alg} size={50}>数与代数 8</Pill>
          <Pill bg={GC.geo} size={50}>几何 9</Pill>
        </div>
        <div style={{ fontSize: 46, fontWeight: 800, color: C.muted, ...fadeUp(f, L(0, 0.5)) }}>规则 · 快题 · 陷阱 · 速查表第 1、2 页</div>
      </div>
    </div>
  );
};
