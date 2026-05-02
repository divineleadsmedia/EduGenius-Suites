import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { PlaySquare, Presentation, Mic, Captions, Sparkles, Wand2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const UPCOMING_FEATURES = [
  {
    id: "script-to-video",
    title: "Script to Video",
    description: "Convert your generated lesson scripts into engaging animated videos with AI avatars.",
    icon: PlaySquare,
    color: "text-blue-500",
    bg: "bg-blue-50 dark:bg-blue-950/50",
  },
  {
    id: "slides-to-video",
    title: "Slides to Video",
    description: "Turn your PowerPoint outlines into fully narrated, auto-advancing video presentations.",
    icon: Presentation,
    color: "text-purple-500",
    bg: "bg-purple-50 dark:bg-purple-950/50",
  },
  {
    id: "ai-voiceover",
    title: "AI Voiceover",
    description: "Generate natural-sounding voiceovers for your lessons in various accents, including localized Nigerian options.",
    icon: Mic,
    color: "text-green-500",
    bg: "bg-green-50 dark:bg-green-950/50",
  },
  {
    id: "auto-captions",
    title: "Auto Captions",
    description: "Automatically add accurate, stylized captions to your existing teaching videos to improve accessibility.",
    icon: Captions,
    color: "text-orange-500",
    bg: "bg-orange-50 dark:bg-orange-950/50",
  },
  {
    id: "animated-explainers",
    title: "Animated Explainers",
    description: "Input a complex topic and get a child-friendly animated explainer video automatically generated.",
    icon: Wand2,
    color: "text-pink-500",
    bg: "bg-pink-50 dark:bg-pink-950/50",
  }
];

export default function VideoAI() {
  const { toast } = useToast();

  const handleJoinWaitlist = (title: string) => {
    toast({
      title: "Added to Waitlist!",
      description: `You will be notified when ${title} is available.`,
    });
  };

  return (
    <div className="space-y-8 pb-12">
      <div className="bg-gradient-to-r from-primary/10 via-secondary/10 to-primary/5 rounded-3xl p-8 md:p-12 text-center border relative overflow-hidden">
        <div className="absolute top-0 right-0 -mt-16 -mr-16 text-primary/10">
          <Sparkles className="w-64 h-64" />
        </div>
        <div className="relative z-10 max-w-2xl mx-auto space-y-4">
          <Badge variant="outline" className="bg-background border-primary/20 text-primary mb-2 px-3 py-1 text-sm font-medium">
            Coming Soon • Q3 2025
          </Badge>
          <h1 className="text-4xl md:text-5xl font-bold font-serif text-foreground">
            The Future of Teaching is Visual
          </h1>
          <p className="text-lg text-muted-foreground">
            We're building powerful AI video tools specifically for educators. 
            Transform your text materials into engaging, professional video lessons in minutes, not days.
          </p>
          <div className="pt-4">
            <Button size="lg" className="h-12 px-8 text-md shadow-lg" onClick={() => handleJoinWaitlist("All Video Features")}>
              Join the Early Access Waitlist
            </Button>
          </div>
        </div>
      </div>

      <div>
        <h2 className="text-2xl font-bold font-serif mb-6 flex items-center gap-2">
          <Sparkles className="h-6 w-6 text-secondary" />
          Feature Roadmap
        </h2>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {UPCOMING_FEATURES.map((feature) => {
            const Icon = feature.icon;
            return (
              <Card key={feature.id} className="relative overflow-hidden group hover-elevate transition-all border-dashed">
                <CardHeader>
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-4 ${feature.bg}`}>
                    <Icon className={`h-6 w-6 ${feature.color}`} />
                  </div>
                  <CardTitle className="text-xl font-serif">{feature.title}</CardTitle>
                  <CardDescription className="text-sm leading-relaxed pt-2">
                    {feature.description}
                  </CardDescription>
                </CardHeader>
                <CardFooter className="pt-4 pb-6">
                  <Button 
                    variant="secondary" 
                    className="w-full bg-secondary/10 hover:bg-secondary/20 text-secondary-foreground"
                    onClick={() => handleJoinWaitlist(feature.title)}
                  >
                    Notify Me
                  </Button>
                </CardFooter>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
}
