import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from './anim';
import type { Scene, SceneComponent } from './Explainer';
import { Tex } from './Tex';
import { C } from './theme';
import { PROMO, PromoCard } from './Brand';

// Core Formula series "homework" scenes, shared by every formula video (data from .claude/skills/math-formula/challenges.json,
// copied into narration.json scene "data" by challenges.py). Explainer / ShortFrame pick these up by scene id, so no
// Composition.tsx or Short.tsx edits are needed.

export type Challenge = { question: string; choices: string[]; answer: string; steps?: string[] };
/** Optional chip labels (a zh video passes Chinese ones via scene data `ui`); English when absent. */
type UI = Partial<Record<'title' | 'comment' | 'answer' | 'ask' | 'full', string>>;
const ui = (d: unknown): UI => (d as { ui?: UI } | undefined)?.ui ?? {};

const WHOOSH = staticFile('brand/sfx/fs-789840.mp3');
const CHIME = staticFile('brand/sfx/fs-817466.mp3');
const LETTERS = 'ABCDE';

const Snd: React.FC<{ at: number; src: string; volume?: number }> = ({ at, src, volume = 0.3 }) => (
  <Sequence from={Math.max(0, at)} durationInFrames={70} layout="none">
    <Audio src={src} volume={volume} />
  </Sequence>
);

/** Text with inline $LaTeX$ runs. A short formula never breaks, and keeps the punctuation after it ("$AB = 24$."). */
export const MathText: React.FC<{ text: string; size: number }> = ({ text, size }) => (
  <>
    {text.split(/(\$[^$]+\$[.,;:?!)]*)/).map((p, i) => {
      if (!p.startsWith('$')) return <span key={i}>{p}</span>;
      const end = p.lastIndexOf('$');
      return <span key={i} style={{ whiteSpace: end <= 30 ? 'nowrap' : undefined }}><Tex tex={p.slice(1, end)} size={size} />{p.slice(end + 1)}</span>;
    })}
  </>
);

const Chip: React.FC<{ text: string; color: string }> = ({ text, color }) => (
  <div style={{ display: 'inline-block', background: color, color: '#fff', borderRadius: 999, padding: '12px 36px', fontSize: 44, fontWeight: 900 }}>{text}</div>
);

/** Five choice chips; `hit` = the correct letter turns green from frame `hitAt`. `wrap` = 3 + 2 rows (shorts). */
const Choices: React.FC<{ c: Challenge; size: number; hitAt?: number; wrap?: boolean }> = ({ c, size, hitAt, wrap }) => {
  const f = useCurrentFrame();
  const won = hitAt !== undefined && f >= hitAt;
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: wrap ? 22 : 28 }}>
      {c.choices.map((ch, i) => {
        const right = won && LETTERS[i] === c.answer;
        return (
          <div
            key={i}
            style={{
              display: 'flex', alignItems: 'center', gap: 14, whiteSpace: 'nowrap', background: right ? C.green : C.card, color: right ? '#fff' : C.ink,
              borderRadius: 24, padding: '14px 28px', fontSize: size, fontWeight: 800, boxShadow: '0 6px 20px rgba(30, 40, 80, 0.08)',
              opacity: won && !right ? 0.45 : 1, transform: `scale(${right ? 1 + 0.15 * pop(f, hitAt!) - 0.15 * ease(f, hitAt! + 12, 12) : 1})`,
            }}
          >
            <span style={{ color: right ? '#fff' : C.violet, fontWeight: 900 }}>{LETTERS[i]}</span>
            <MathText text={ch} size={size * 1.15} />
          </div>
        );
      })}
    </div>
  );
};

const Box: React.FC<{ top: number; children: React.ReactNode }> = ({ top, children }) => (
  <div style={{ position: 'absolute', left: 160, right: 160, top, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 24, textAlign: 'center' }}>{children}</div>
);

/** End of a formula video: the homework question. Lines: intro, the question, "comment… answer in the next video". */
export const ChallengeScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = scene.data as Challenge;
  const last = scene.lines.length - 1;
  const promise = (scene.data as { promise?: string }).promise ?? 'Answer in the next video!';
  return (
    <>
      <Snd at={0} src={WHOOSH} volume={0.25} />
      <Box top={125}>
        <div style={{ transform: `scale(${pop(f, 0)})` }}><Chip text={ui(c).title ?? '🧩 Your challenge'} color={C.violet} /></div>
        <div style={{ fontSize: 50, fontWeight: 700, lineHeight: 1.3, textWrap: 'balance', ...fadeUp(f, scene.lines[1]?.from ?? 0) }}>
          <MathText text={c.question} size={56} />
        </div>
        <div style={fadeUp(f, (scene.lines[1]?.from ?? 0) + 12)}><Choices c={c} size={46} /></div>
        <div style={{ transform: `scale(${pop(f, scene.lines[last].from)}) rotate(-2deg)` }}>
          <Chip text={`${ui(c).comment ?? '💬 Comment your letter!'} ${promise}`} color={C.primary} />
        </div>
      </Box>
    </>
  );
};

/** Start of the next video's ending: last video's challenge, solved. Lines: intro, one per step, the last one says the answer. */
export const AnswerScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = scene.data as Challenge;
  const last = scene.lines[scene.lines.length - 1];
  const hit = last.from + Math.round(last.frames * 0.5);
  return (
    <>
      <Snd at={0} src={WHOOSH} volume={0.25} />
      <Snd at={hit} src={CHIME} volume={0.3} />
      {/* two columns, so long questions + choices never push the steps under the caption (bottom ~840) */}
      <div style={{ position: 'absolute', left: 90, width: 1060, top: 130, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 24, textAlign: 'center' }}>
        <div style={{ transform: `scale(${pop(f, 0)})` }}><Chip text={ui(c).answer ?? '✅ Answer time!'} color={C.violet} /></div>
        <div style={{ fontSize: 40, fontWeight: 700, lineHeight: 1.3, color: C.ink, textWrap: 'balance', ...fadeUp(f, 4) }}>
          <MathText text={c.question} size={44} />
        </div>
        <div style={fadeUp(f, 10)}><Choices c={c} size={32} hitAt={hit} wrap /></div>
      </div>
      <div style={{ position: 'absolute', left: 1170, width: 700, top: 130, height: 690, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 30, alignItems: 'center' }}>
        {(c.steps ?? []).map((s, i) => (
          <div key={i} style={{ ...fadeUp(f, scene.lines[i + 1]?.from ?? scene.frames), fontSize: 42, whiteSpace: 'nowrap' }}>
            <MathText text={s} size={46} />
          </div>
        ))}
      </div>
    </>
  );
};

/** The scenes every Core Formula video gets for free (Explainer falls back to these ids). */
export const CHALLENGE_SCENES: Record<string, SceneComponent> = { challenge: ChallengeScene, 'last-answer': AnswerScene };

/** Short: the full video's Example 3 as an end question, over the `reveal` scene from its line 1 until 12 frames
 * before the end, so the last frame is still the reveal's own figure (clean loop). Scene data: `{"short_q": Challenge}`. */
export const ShortQuestion: React.FC<{ scene: Scene }> = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (scene.data as { short_q?: Challenge } | undefined)?.short_q;
  if (!c) return null;
  const start = scene.lines[1]?.from ?? 0;
  const o = ease(f, start, 10) * (1 - ease(f, scene.frames - 22, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 1480, opacity: o, background: 'rgba(246, 247, 251, 0.97)' }}>
      <Snd at={start} src={WHOOSH} volume={0.25} />
      <div style={{ position: 'absolute', left: 60, width: 860, top: 300, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 30, textAlign: 'center' }}>
        <div style={{ transform: `scale(${pop(f, start)})` }}><Chip text={ui(c).ask ?? '🧩 Can you solve this?'} color={C.violet} /></div>
        <div style={{ fontSize: 54, fontWeight: 800, lineHeight: 1.3, textWrap: 'balance' }}><MathText text={c.question} size={60} /></div>
        {c.choices.length > 0 && <Choices c={c} size={50} wrap />}
        <div style={{ transform: `scale(${pop(f, scene.lines[2]?.from ?? start)}) rotate(-2deg)` }}>
          <Chip text={ui(c).full ?? '▶ Answer in the full video'} color={C.primary} />
        </div>
        {PROMO && <PromoCard start={start + 30} />}
      </div>
    </div>
  );
};
