import type { LessonKey } from "./progress-schema";

export function toLessonKey(moduleSlug: string, lessonSlug: string): LessonKey {
  return `${moduleSlug}/${lessonSlug}`;
}
