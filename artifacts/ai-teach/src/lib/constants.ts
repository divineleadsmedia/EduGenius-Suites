export const EDUCATION_LEVELS = [
  { value: "primary", label: "Primary (Basic 1-6)" },
  { value: "secondary", label: "Secondary (JS1-SS3)" },
  { value: "university", label: "University (100L-500L)" },
] as const;

export const OUTPUT_TYPES = [
  { value: "lesson_notes", label: "Lesson Notes", color: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-100" },
  { value: "scheme_of_work", label: "Scheme of Work", color: "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-100" },
  { value: "exam_questions", label: "Exam Questions", color: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-100" },
  { value: "marking_guide", label: "Marking Guide", color: "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-100" },
  { value: "lesson_activities", label: "Lesson Activities", color: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100" },
  { value: "slide_outline", label: "Slide/PowerPoint Outline", color: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-100" },
  { value: "simplified_explanation", label: "Simplified Explanation", color: "bg-teal-100 text-teal-800 dark:bg-teal-900 dark:text-teal-100" },
  { value: "video_script", label: "Video Script", color: "bg-indigo-100 text-indigo-800 dark:bg-indigo-900 dark:text-indigo-100" },
  { value: "voiceover_narration", label: "Voiceover Narration", color: "bg-pink-100 text-pink-800 dark:bg-pink-900 dark:text-pink-100" },
  { value: "video_lesson_plan", label: "Video Lesson Plan", color: "bg-rose-100 text-rose-800 dark:bg-rose-900 dark:text-rose-100" },
] as const;

export function getOutputTypeLabel(value: string): string {
  return OUTPUT_TYPES.find((t) => t.value === value)?.label || value;
}

export function getOutputTypeColor(value: string): string {
  return OUTPUT_TYPES.find((t) => t.value === value)?.color || "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-100";
}

export function getEducationLevelLabel(value: string): string {
  return EDUCATION_LEVELS.find((t) => t.value === value)?.label || value;
}
