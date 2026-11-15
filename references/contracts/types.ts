// Public v1.0 contract sketch. JSON Schema is the validation authority.

export type Id = string;
export type Ms = number;

export interface Presentation {
  schemaVersion: "1.0";
  id: Id;
  title: string;
  audience: string;
  learningObjectives: string[];
  stage?: Stage;
  theme: ThemeRef;
  chapters: Chapter[];
  slides: Slide[];
  assets: AssetRef[];
  metadata: { language: string; createdAt: string; sourceRefs: SourceRef[] };
}

export interface StageBase {
  diagramBox?: { width: number; height: number };
}

export interface LandscapeStage extends StageBase {
  orientation: "landscape";
  aspectRatio: "16:9";
  width: 960;
  height: 540;
}

export interface PortraitStage extends StageBase {
  orientation: "portrait";
  aspectRatio: "9:16";
  width: 540;
  height: 960;
  safeInsets: { left: 52; right: 52 };
  safeWidth: 436;
}

export type Stage = LandscapeStage | PortraitStage;

export interface ThemeRef {
  id: string;
  tokens: Record<string, string>;
  motionProfile: "cinematic" | "minimalist" | "technical" | "futuristic" | "custom";
}

export interface Chapter { id: Id; title: string; slideIds: Id[]; }

export interface Slide {
  id: Id;
  chapterId: Id;
  title: string;
  sceneIds: Id[];
  primarySceneId: Id;
  layout: { id: string; grid?: string; slots?: Record<string, Id> };
  visualGoal: string;
  narrationIds: Id[];
  transitionIn?: Transition;
  transitionOut?: Transition;
  metadata?: Record<string, unknown>;
}

export interface Scene {
  id: Id;
  slideId: Id;
  order: number;
  title?: string;
  durationMs: Ms;
  background?: VisualElement;
  visualElements: VisualElement[];
  animationIds: Id[];
}

export interface VisualElement {
  id: Id;
  kind: "text" | "shape" | "image" | "svg" | "diagram" | "chart" | "group" | "canvas" | "three";
  role: "title" | "body" | "label" | "actor" | "connector" | "chart" | "model" | "decoration";
  bbox: { x: number; y: number; w: number; h: number };
  z: number;
  content?: unknown;
  assetId?: Id;
  a11y?: { label?: string; description?: string; hidden?: boolean };
}

export type AnimationCategory =
  | "kinetic-typography" | "morphing" | "camera" | "diagram"
  | "particle-data-flow" | "exploded-cutaway" | "split-comparison"
  | "data-visualization" | "depth-3d" | "transition-vfx";

export interface Animation {
  id: Id;
  schemaVersion: "1.0";
  slideId: Id;
  sceneId: Id;
  category: AnimationCategory;
  goal: string;
  description: string;
  targetIds: Id[];
  parameters: Record<string, unknown>;
  timeBase: "scene" | "slide" | "presentation";
  startMs: Ms;
  delayMs: Ms;
  durationMs: Ms;
  easing: string;
  steps: AnimationStep[];
  dependencies: Id[];
  playbackMode: "auto" | "step" | "both";
  component: ComponentRef;
  lifecycle: { apiVersion: "1.0"; capabilities: string[] };
}

export interface AnimationStep {
  id: Id;
  index: number;
  label: string;
  atMs: Ms;
  durationMs: Ms;
  holdMs: Ms;
  cueIds?: Id[];
}

export interface ComponentRef {
  packageId: string;
  version: string;
  module: string;
  exportName: string;
  integrity?: string;
}

export interface Narration {
  id: Id;
  slideId: Id;
  sceneId?: Id;
  segments: NarrationSegment[];
}

export interface NarrationSegment {
  id: Id;
  text: string;
  startMs: Ms;
  durationMs: Ms;
  audioAssetId?: Id;
  takeId?: Id;
  status: "empty" | "recorded" | "stale" | "verified";
  syncPoints: Array<{ atMs: Ms; label?: string; textRange?: [number, number] }>;
}

export interface Transition {
  type: "fade" | "slide" | "zoom" | "morph" | "wipe" | "mask" | "blur" | "glitch" | "particle" | "custom";
  durationMs: Ms;
  easing: string;
  direction?: string;
}

export interface AssetRef { id: Id; kind: "image" | "font" | "audio" | "video" | "data" | "module"; path: string; mimeType: string; sha256?: string; license?: string; }
export interface SourceRef { id: Id; title: string; url?: string; citation?: string; verifiedAt?: string; claims: string[]; }
