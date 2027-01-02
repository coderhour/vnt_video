import { Composition, staticFile } from 'remotion';
import { Banner } from './Banner';
import { COVERS, Cover } from './Cover';
import { FontCheck } from './FontCheck';
import { MOMENTS_CARDS, MomentsAmc8 } from './MomentsAmc8';
import { XHS_NOTES, XhsCard } from './XhsCards';
import { BATTLES_NOTES, BattlesCard } from './BattlesCards';
import { FANZHUO_NOTES, FanzhuoCard, FanzhuoPractice } from './FanzhuoCards';
import type { Timeline } from './lib/Explainer';

/** Duration comes from the video's timeline.json, written by tts.py. */
const fromTimeline = (slug: string) => async () => {
  const timeline: Timeline = await fetch(staticFile(`${slug}/timeline.json`)).then((r) => r.json());
  return { durationInFrames: timeline.durationInFrames, props: { timeline } };
};

// Every videos/<slug>/Composition.tsx is registered automatically. Each must export
// `SLUG` and `Video: React.FC<{ timeline: Timeline | null }>`, so no one edits this file per video.
declare const require: { context: (dir: string, deep: boolean, re: RegExp) => { keys(): string[]; (k: string): any } };
// Optional `Thumb` export (a still built on lib/Thumb.tsx ThumbFrame) is registered as `<slug>-thumb` (1280×720): render.sh makes poster.jpg from it.
// Optional `Portrait` export (same timeline, composed for 9:16) is registered as `<slug>-portrait` (1080×1920).
// Optional `APP` export = App Store preview cuts (no voice, fixed timeline from products.tsx appTimeline), registered as
// `<slug>-appstore-<size>`: ipad 1920×1440 / iphone 1080×2340 / wide 1920×1080; tools/app_preview.sh renders them to Apple's sizes.
const APP_SIZES = { ipad: [1920, 1440], iphone: [1080, 2340], wide: [1920, 1080] } as const;
type AppCut = { timeline: Timeline; Video: React.FC<{ timeline: Timeline | null }>; sizes: readonly (keyof typeof APP_SIZES)[] };
type VideoModule = { APP?: AppCut; SLUG: string; Video: React.FC<{ timeline: Timeline | null }>; Portrait?: React.FC<{ timeline: Timeline | null }>; Thumb?: React.FC; Cover?: React.FC<{ wide: boolean }>; Sheet?: React.FC<{ page: number }>; SHEET_H?: number | Record<string, number>; Print?: React.FC<{ page: number }>; PRINT_SIZE?: Record<string, [number, number]>; Ask?: React.FC<{ wide?: boolean }> };
// Vertical shorts: videos/<slug>/short/Short.tsx exports SLUG + Short, registered as `<slug>-short` (1080×1920).
// Optional `ShortCover` export = the short's cover still, `<slug>-short-cover` (1080×1920) -> videos/<slug>/short-cover.jpg.
// Optional `ShortCover34` = a 3:4 cover (Xiaohongshu), `<slug>-cover-3x4` (1080×1440).
type ShortModule = { SLUG: string; Short: React.FC<{ timeline: Timeline | null }>; ShortCover?: React.FC; ShortCover34?: React.FC };
const ctx = require.context(
  './videos',
  true,
  /Composition\.tsx$/,
);
const VIDEOS: VideoModule[] = ctx.keys().map(ctx);
const sctx = require.context('./videos', true, /Short\.tsx$/);
const SHORTS: ShortModule[] = sctx.keys().map(sctx);

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Banner" component={Banner} durationInFrames={1} fps={30} width={2560} height={1440} />
    {COVERS.flatMap((c, i) => [
      <Composition key={`${c.slug}-cover-3x4`} id={`${c.slug}-cover-3x4`} component={Cover} durationInFrames={1} fps={30} width={1080} height={1440} defaultProps={{ i, wide: false }} />,
      <Composition key={`${c.slug}-cover-4x3`} id={`${c.slug}-cover-4x3`} component={Cover} durationInFrames={1} fps={30} width={1440} height={1080} defaultProps={{ i, wide: true }} />,
    ])}
    {XHS_NOTES.flatMap((n, note) => Array.from({ length: n.items.length + 2 }, (_, card) => (
      <Composition key={`xhs-${n.id}-${card}`} id={`xhs-${n.id}-${String(card).padStart(2, '0')}`} component={XhsCard} durationInFrames={1} fps={30} width={1080} height={1440} defaultProps={{ note, card }} />
    )))}
    {Array.from({ length: MOMENTS_CARDS }, (_, card) => <Composition key={`xhs-amc8-moments-${card}`} id={`xhs-amc8-moments-0${card}`} component={MomentsAmc8} durationInFrames={1} fps={30} width={1080} height={1440} defaultProps={{ card }} />)}
    {FANZHUO_NOTES.flatMap((n, note) => [['', FanzhuoCard, [0, 1, 2, 3, 4, 5]], ['-wechat', FanzhuoCard, [4, 5]], ['-practice', FanzhuoPractice, [0, 1]]].flatMap(([kind, C, cards]) => (cards as number[]).map((card) => (
      <Composition key={`xhs-fanzhuo-${n.slug}${kind}-${card}`} id={`xhs-fanzhuo-${n.slug}${kind}-${String(card).padStart(2, '0')}`} component={C as React.FC<{ note: number; card: number; wechat?: boolean }>} durationInFrames={1} fps={30} width={1080} height={1440} defaultProps={{ note, card, wechat: kind === '-wechat' }} />
    ))))}
    {BATTLES_NOTES.flatMap((n, note) => n.cards.map((_, card) => (
      <Composition key={`xhs-${n.id}-${card}`} id={`xhs-${n.id}-${String(card + 1).padStart(2, '0')}`} component={BattlesCard} durationInFrames={1} fps={30} width={1080} height={n.lang === 'zh' ? 1440 : 1350} defaultProps={{ note, card }} />
    )))}
    <Composition id="FontCheck" component={FontCheck} durationInFrames={1} fps={30} width={1920} height={1080} />
    {VIDEOS.filter((v) => v.Cover).flatMap(({ SLUG, Cover: C }) => [
      <Composition key={`${SLUG}-cover-3x4`} id={`${SLUG}-cover-3x4`} component={C!} durationInFrames={1} fps={30} width={1080} height={1440} defaultProps={{ wide: false }} />,
      <Composition key={`${SLUG}-cover-4x3`} id={`${SLUG}-cover-4x3`} component={C!} durationInFrames={1} fps={30} width={1440} height={1080} defaultProps={{ wide: true }} />,
    ])}
    {/* Optional `Print` (+ `PRINT_SIZE`) = printable cheat sheet pages 1–2, `<slug>-print-<n>`; optional `Ask` = "comment to get it" image, `<slug>-ask` (1080 wide) and `<slug>-ask-16x9`. */}
    {VIDEOS.filter((v) => v.Print).flatMap(({ SLUG, Print, PRINT_SIZE }) => [1, 2].map((page) => (
      <Composition key={`${SLUG}-print-${page}`} id={`${SLUG}-print-${page}`} component={Print!} durationInFrames={1} fps={30}
        width={PRINT_SIZE![SLUG.endsWith('-zh') ? 'zh' : 'en'][0]} height={PRINT_SIZE![SLUG.endsWith('-zh') ? 'zh' : 'en'][1]} defaultProps={{ page }} />
    )))}
    {VIDEOS.filter((v) => v.Ask).flatMap(({ SLUG, Ask }) => [
      <Composition key={`${SLUG}-ask`} id={`${SLUG}-ask`} component={Ask!} durationInFrames={1} fps={30} width={1080} height={SLUG.endsWith('-zh') ? 1440 : 1350} defaultProps={{ wide: false }} />,
      ...(SLUG.endsWith('-zh') ? [] : [<Composition key={`${SLUG}-ask-16x9`} id={`${SLUG}-ask-16x9`} component={Ask!} durationInFrames={1} fps={30} width={1280} height={720} defaultProps={{ wide: true }} />]),
    ])}
    {/* Optional `Sheet` export (+ `SHEET_H`, the page height) = portrait cheat-sheet pages 0–4, `<slug>-sheet-<page>` (1080 wide). */}
    {VIDEOS.filter((v) => v.Sheet).flatMap(({ SLUG, Sheet, SHEET_H }) => [0, 1, 2, 3, 4].map((page) => (
      <Composition key={`${SLUG}-sheet-${page}`} id={`${SLUG}-sheet-${page}`} component={Sheet!} durationInFrames={1} fps={30} width={1080}
        height={typeof SHEET_H === 'number' ? SHEET_H : SLUG.endsWith('-zh') ? SHEET_H!.zh : SHEET_H!.en} defaultProps={{ page }} />
    )))}
    {VIDEOS.filter((v) => v.Thumb).map(({ SLUG, Thumb }) => (
      <Composition key={`${SLUG}-thumb`} id={`${SLUG}-thumb`} component={Thumb!} durationInFrames={1} fps={30} width={1280} height={720} />
    ))}
    {VIDEOS.map(({ SLUG, Video }) => (
      <Composition
        key={SLUG}
        id={SLUG}
        component={Video}
        durationInFrames={1}
        fps={30}
        width={1920}
        height={1080}
        defaultProps={{ timeline: null }}
        calculateMetadata={fromTimeline(SLUG)}
      />
    ))}
    {VIDEOS.filter((v) => v.APP).flatMap(({ SLUG, APP }) => APP!.sizes.map((z) => (
      <Composition key={`${SLUG}-appstore-${z}`} id={`${SLUG}-appstore-${z}`} component={APP!.Video} durationInFrames={APP!.timeline.durationInFrames} fps={30}
        width={APP_SIZES[z][0]} height={APP_SIZES[z][1]} defaultProps={{ timeline: APP!.timeline }} />
    )))}
    {VIDEOS.filter((v) => v.Portrait).map(({ SLUG, Portrait }) => (
      <Composition key={`${SLUG}-portrait`} id={`${SLUG}-portrait`} component={Portrait!} durationInFrames={1} fps={30} width={1080} height={1920}
        defaultProps={{ timeline: null }} calculateMetadata={fromTimeline(SLUG)} />
    ))}
    {SHORTS.filter((m) => m.ShortCover).map(({ SLUG, ShortCover }) => (
      <Composition key={`${SLUG}-short-cover`} id={`${SLUG}-short-cover`} component={ShortCover!} durationInFrames={1} fps={30} width={1080} height={1920} />
    ))}
    {SHORTS.filter((m) => m.ShortCover34).map(({ SLUG, ShortCover34 }) => (
      <Composition key={`${SLUG}-cover-3x4`} id={`${SLUG}-cover-3x4`} component={ShortCover34!} durationInFrames={1} fps={30} width={1080} height={1440} />
    ))}
    {SHORTS.map(({ SLUG, Short }) => (
      <Composition
        key={`${SLUG}-short`}
        id={`${SLUG}-short`}
        component={Short}
        durationInFrames={1}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{ timeline: null }}
        calculateMetadata={fromTimeline(`${SLUG}/short`)}
      />
    ))}
  </>
);
