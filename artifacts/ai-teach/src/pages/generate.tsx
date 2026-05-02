import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useGenerateMaterial, getListMaterialsQueryKey, getGetRecentMaterialsQueryKey, getGetMaterialStatsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { EDUCATION_LEVELS, OUTPUT_TYPES, getOutputTypeLabel } from "@/lib/constants";
import { Sparkles, Loader2, Copy, Download, Check, Save } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Badge } from "@/components/ui/badge";

const generateSchema = z.object({
  educationLevel: z.enum(["primary", "secondary", "university"]),
  subject: z.string().min(2, "Subject must be at least 2 characters"),
  classCourse: z.string().min(2, "Class/Course must be at least 2 characters"),
  topic: z.string().min(5, "Topic must be at least 5 characters"),
  lessonDuration: z.coerce.number().min(5).max(300),
  outputType: z.enum([
    "lesson_notes", "scheme_of_work", "exam_questions", "marking_guide", 
    "lesson_activities", "slide_outline", "simplified_explanation", 
    "video_script", "voiceover_narration", "video_lesson_plan"
  ]),
});

type GenerateValues = z.infer<typeof generateSchema>;

export default function Generate() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const generateMutation = useGenerateMaterial();
  const [generatedContent, setGeneratedContent] = useState<string | null>(null);
  const [isCopied, setIsCopied] = useState(false);

  const form = useForm<GenerateValues>({
    resolver: zodResolver(generateSchema),
    defaultValues: {
      educationLevel: "secondary",
      subject: "",
      classCourse: "",
      topic: "",
      lessonDuration: 45,
      outputType: "lesson_notes",
    },
  });

  const educationLevel = form.watch("educationLevel");
  const outputType = form.watch("outputType");

  const onSubmit = (data: GenerateValues) => {
    setGeneratedContent(null);
    generateMutation.mutate({ data }, {
      onSuccess: (result) => {
        setGeneratedContent(result.content);
        toast({
          title: "Material Generated!",
          description: "Your teaching material has been successfully generated and saved.",
        });
        queryClient.invalidateQueries({ queryKey: getListMaterialsQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetRecentMaterialsQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetMaterialStatsQueryKey() });
      },
      onError: () => {
        toast({
          variant: "destructive",
          title: "Generation Failed",
          description: "There was an error generating your material. Please try again.",
        });
      }
    });
  };

  const copyToClipboard = () => {
    if (generatedContent) {
      navigator.clipboard.writeText(generatedContent);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
      toast({
        description: "Copied to clipboard!",
      });
    }
  };

  const downloadAsText = () => {
    if (generatedContent) {
      const element = document.createElement("a");
      const file = new Blob([generatedContent], { type: "text/plain" });
      element.href = URL.createObjectURL(file);
      const filename = `${form.getValues("topic").replace(/\s+/g, "_")}_${form.getValues("outputType")}.txt`;
      element.download = filename;
      document.body.appendChild(element);
      element.click();
      document.body.removeChild(element);
    }
  };

  return (
    <div className="grid lg:grid-cols-2 gap-8 h-full">
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold font-serif">Generate Material</h1>
          <p className="text-muted-foreground mt-1">Fill in the details to generate custom teaching materials.</p>
        </div>

        <Card>
          <CardContent className="p-6">
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="educationLevel"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Education Level</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select level" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {EDUCATION_LEVELS.map((level) => (
                              <SelectItem key={level.value} value={level.value}>
                                {level.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="outputType"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Output Type</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select output type" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {OUTPUT_TYPES.map((type) => (
                              <SelectItem key={type.value} value={type.value}>
                                {type.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                {/* Contextual Badges */}
                <div className="flex gap-2 flex-wrap min-h-[24px]">
                  {educationLevel === "secondary" && outputType === "exam_questions" && (
                    <Badge variant="secondary" className="bg-primary/10 text-primary hover:bg-primary/20 border-primary/20">
                      WAEC/NECO Style Format
                    </Badge>
                  )}
                  {educationLevel === "primary" && outputType === "simplified_explanation" && (
                    <Badge variant="secondary" className="bg-accent/10 text-accent hover:bg-accent/20 border-accent/20">
                      Child-friendly Language
                    </Badge>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="subject"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Subject</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g. Mathematics" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="classCourse"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Class / Course</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g. JSS 2 or MAT 101" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="topic"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Topic / Sub-topic</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g. Introduction to Quadratic Equations" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="lessonDuration"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Lesson Duration (minutes)</FormLabel>
                      <FormControl>
                        <Input type="number" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <Button type="submit" className="w-full h-12 text-md" disabled={generateMutation.isPending}>
                  {generateMutation.isPending ? (
                    <>
                      <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                      Generating with AI...
                    </>
                  ) : (
                    <>
                      <Sparkles className="mr-2 h-5 w-5" />
                      Generate {getOutputTypeLabel(form.getValues("outputType"))}
                    </>
                  )}
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>
      </div>

      <div className="flex flex-col h-full min-h-[500px]">
        <div className="mb-6 flex justify-between items-end">
          <div>
            <h2 className="text-xl font-bold font-serif">Preview</h2>
            <p className="text-sm text-muted-foreground">Your generated content will appear here.</p>
          </div>
          {generatedContent && (
            <div className="flex items-center gap-2">
              <span className="flex items-center text-xs text-muted-foreground mr-2 font-medium bg-muted px-2 py-1 rounded-md">
                <Save className="w-3 h-3 mr-1" /> Auto-saved
              </span>
              <Button variant="outline" size="sm" onClick={copyToClipboard}>
                {isCopied ? <Check className="h-4 w-4 mr-2" /> : <Copy className="h-4 w-4 mr-2" />}
                Copy
              </Button>
              <Button variant="outline" size="sm" onClick={downloadAsText}>
                <Download className="h-4 w-4 mr-2" />
                Download
              </Button>
            </div>
          )}
        </div>

        <Card className="flex-1 overflow-hidden flex flex-col bg-muted/30 border-dashed">
          {generateMutation.isPending ? (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-4">
              <Loader2 className="h-10 w-10 animate-spin text-primary" />
              <div className="space-y-1">
                <h3 className="font-semibold text-lg">Crafting your material...</h3>
                <p className="text-muted-foreground max-w-sm">
                  Our AI is researching and structuring the {getOutputTypeLabel(form.getValues("outputType")).toLowerCase()} based on the Nigerian curriculum standards.
                </p>
              </div>
            </div>
          ) : generatedContent ? (
            <div className="flex-1 overflow-auto p-6">
              <div className="prose prose-sm md:prose-base max-w-none dark:prose-invert">
                <pre className="whitespace-pre-wrap font-sans text-sm">{generatedContent}</pre>
              </div>
            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-muted-foreground">
              <Sparkles className="h-12 w-12 mb-4 opacity-20" />
              <p>Ready to generate.</p>
              <p className="text-sm mt-1">Fill the form and click generate to see the results.</p>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
