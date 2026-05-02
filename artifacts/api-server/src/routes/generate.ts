import { Router, type IRouter } from "express";
import { GenerateMaterialBody, GenerateMaterialResponse } from "@workspace/api-zod";
import { db, materialsTable } from "@workspace/db";
import { openai } from "@workspace/integrations-openai-ai-server";

const router: IRouter = Router();

const OUTPUT_TYPE_LABELS: Record<string, string> = {
  lesson_notes: "Lesson Notes",
  scheme_of_work: "Scheme of Work",
  exam_questions: "Exam Questions",
  marking_guide: "Marking Guide",
  lesson_activities: "Lesson Activities",
  slide_outline: "Slide/PowerPoint Outline",
  simplified_explanation: "Simplified Explanation",
  video_script: "Video Script",
  voiceover_narration: "Voiceover Narration",
  video_lesson_plan: "Video Lesson Plan",
};

function buildPrompt(body: {
  educationLevel: string;
  subject: string;
  classCourse: string;
  topic: string;
  lessonDuration: number;
  outputType: string;
}): string {
  const { educationLevel, subject, classCourse, topic, lessonDuration, outputType } = body;

  const levelContext =
    educationLevel === "primary"
      ? "Nigerian primary school (Basic 1-6, ages 5-11). Use simple, child-friendly language. Short sentences, relatable examples, and fun activities."
      : educationLevel === "secondary"
      ? "Nigerian secondary school (JSS1-SS3). Align with Nigerian curriculum standards. For exam questions, use WAEC/NECO format and style."
      : "Nigerian university level. Use academic language appropriate for higher education.";

  const outputInstructions: Record<string, string> = {
    lesson_notes: `Create comprehensive lesson notes with: Learning Objectives, Introduction/Hook, Main Content (well-structured with headings and subheadings), Key Concepts, Examples and Illustrations, Summary, and Homework/Assignment.`,
    scheme_of_work: `Create a detailed scheme of work with: Week-by-week breakdown, Topics and Sub-topics, Learning Objectives per week, Teaching Methods, Resources Required, Assessment Activities, and Duration per topic.`,
    exam_questions: `Create examination questions ${educationLevel === "secondary" ? "in WAEC/NECO style " : ""}with: Section A (Objective/Multiple Choice - 10 questions), Section B (Short Answer - 5 questions), Section C (Essay/Long Answer - 3 questions). Include mark allocation for each question.`,
    marking_guide: `Create a detailed marking guide/rubric with: Model answers for each question, Mark allocation breakdown, Key points that must be included, Common mistakes to watch for, and Examiner's notes.`,
    lesson_activities: `Create engaging lesson activities including: Warm-up activity (5 mins), Main activities with clear instructions, Group work tasks, Individual practice, Assessment activity, and Cool-down/Reflection. Include materials needed for each activity.`,
    slide_outline: `Create a PowerPoint/slide outline with: Title slide, Learning Objectives slide, 5-8 content slides (each with title, bullet points, and image suggestion), Activity slide, Summary slide, and Assessment/Quiz slide. Format as: SLIDE [N]: [Title]\n- Bullet point\n- Bullet point`,
    simplified_explanation: `Create a simplified explanation ${educationLevel === "primary" ? "for young children using very simple words, analogies from daily Nigerian life, and fun comparisons" : "using clear, accessible language"}. Include: Simple Definition, Real-Life Examples from Nigerian context, Step-by-Step Breakdown, Memory Tips/Mnemonics, and Common Misconceptions.`,
    video_script: `Create a complete video lesson script with: Introduction (hook the viewer), Presenter notes, On-screen text suggestions, Transition cues, Main content sections with timing, Demonstration/Example segments, Summary section, and Call-to-action. Format with [PRESENTER], [ON SCREEN], [TRANSITION] markers.`,
    voiceover_narration: `Create voiceover-ready narration text for a ${lessonDuration}-minute lesson. Write in a warm, clear, conversational tone suitable for text-to-speech or human narration. Include natural pauses [PAUSE], emphasis markers [EMPHASIZE: text], and section breaks. Suitable for Nigerian English pronunciation.`,
    video_lesson_plan: `Create a detailed video lesson plan with: Video Structure (intro, segments, outro), Time breakdown per segment, Visual/Animation suggestions, On-screen graphics descriptions, Key talking points per segment, Engagement hooks, and Production notes for each section.`,
  };

  return `You are an expert Nigerian curriculum teacher and educational content developer with deep knowledge of the Nigerian education system.

Education Level: ${levelContext}
Class/Course: ${classCourse}
Subject: ${subject}
Topic: ${topic}
Lesson Duration: ${lessonDuration} minutes

Task: ${outputInstructions[outputType] || `Generate ${OUTPUT_TYPE_LABELS[outputType]} for the given topic.`}

Additional Guidelines:
- Use Nigerian English and context where appropriate
- Include examples relevant to Nigerian students' daily lives
- Reference Nigerian curriculum standards where applicable
- Make content engaging, accurate, and pedagogically sound
- Format the output clearly with proper headings and structure

Generate the ${OUTPUT_TYPE_LABELS[outputType]} now:`;
}

router.post("/generate", async (req, res) => {
  const parsed = GenerateMaterialBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request body", details: parsed.error.issues });
    return;
  }

  const body = parsed.data;

  const prompt = buildPrompt(body);

  const completion = await openai.chat.completions.create({
    model: "gpt-5.2",
    max_completion_tokens: 8192,
    messages: [
      {
        role: "system",
        content:
          "You are an expert Nigerian curriculum teacher and educational content developer. Generate high-quality, well-structured teaching materials.",
      },
      { role: "user", content: prompt },
    ],
  });

  const content = completion.choices[0]?.message?.content ?? "";
  const title = `${OUTPUT_TYPE_LABELS[body.outputType]} — ${body.topic} (${body.subject}, ${body.classCourse})`;

  const [inserted] = await db
    .insert(materialsTable)
    .values({
      title,
      educationLevel: body.educationLevel,
      subject: body.subject,
      classCourse: body.classCourse,
      topic: body.topic,
      lessonDuration: body.lessonDuration,
      outputType: body.outputType,
      content,
    })
    .returning();

  const response = GenerateMaterialResponse.parse({
    id: inserted.id,
    title: inserted.title,
    educationLevel: inserted.educationLevel,
    subject: inserted.subject,
    classCourse: inserted.classCourse,
    topic: inserted.topic,
    lessonDuration: inserted.lessonDuration,
    outputType: inserted.outputType,
    content: inserted.content,
    createdAt: inserted.createdAt.toISOString(),
  });

  res.json(response);
});

export default router;
