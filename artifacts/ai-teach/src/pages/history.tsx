import { useState } from "react";
import { useListMaterials, useDeleteMaterial, getListMaterialsQueryKey, useGetMaterial, getGetMaterialQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { EDUCATION_LEVELS, OUTPUT_TYPES, getOutputTypeLabel, getOutputTypeColor } from "@/lib/constants";
import { formatDistanceToNow } from "date-fns";
import { Search, Filter, BookOpen, Clock, Trash2, ChevronDown, ChevronUp, FileText, Loader2 } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";

function MaterialContent({ id }: { id: number }) {
  const { toast } = useToast();
  const { data: material, isLoading } = useGetMaterial(id, {
    query: { enabled: !!id, queryKey: getGetMaterialQueryKey(id) },
  });

  if (isLoading) {
    return (
      <div className="p-6 flex justify-center text-muted-foreground">
        <Loader2 className="h-6 w-6 animate-spin" />
      </div>
    );
  }

  if (!material) {
    return <div className="p-6 text-center text-muted-foreground">Failed to load content.</div>;
  }

  return (
    <CardContent className="p-6">
      <div className="flex justify-end mb-4 gap-2">
        <Button variant="outline" size="sm" onClick={() => {
          navigator.clipboard.writeText(material.content);
          toast({ description: "Copied to clipboard!" });
        }}>
          Copy Text
        </Button>
      </div>
      <div className="prose prose-sm md:prose-base max-w-none dark:prose-invert">
        <pre className="whitespace-pre-wrap font-sans text-sm border p-4 rounded-md bg-background overflow-x-auto">
          {material.content}
        </pre>
      </div>
    </CardContent>
  );
}

export default function History() {
  const [location] = useLocation();
  const searchParams = new URLSearchParams(window.location.search);
  const initialId = searchParams.get("id");

  const [search, setSearch] = useState("");
  const [educationLevel, setEducationLevel] = useState<string>("all");
  const [outputType, setOutputType] = useState<string>("all");
  const [expandedId, setExpandedId] = useState<number | null>(initialId ? parseInt(initialId, 10) : null);

  const queryClient = useQueryClient();
  const { toast } = useToast();
  
  const { data: materials, isLoading } = useListMaterials({
    search: search || undefined,
    educationLevel: educationLevel !== "all" ? educationLevel : undefined,
    outputType: outputType !== "all" ? outputType : undefined,
  });

  const deleteMutation = useDeleteMaterial();

  const handleDelete = (id: number) => {
    deleteMutation.mutate({ id }, {
      onSuccess: () => {
        toast({ title: "Deleted successfully", description: "The material has been removed from your history." });
        queryClient.invalidateQueries({ queryKey: getListMaterialsQueryKey() });
      },
      onError: () => {
        toast({ variant: "destructive", title: "Error", description: "Failed to delete the material." });
      }
    });
  };

  const toggleExpand = (id: number) => {
    setExpandedId(expandedId === id ? null : id);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold font-serif">History & Saved</h1>
        <p className="text-muted-foreground mt-1">Access all your previously generated teaching materials.</p>
      </div>

      {/* Filters */}
      <Card className="bg-card">
        <CardContent className="p-4 sm:p-6 grid gap-4 md:grid-cols-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input 
              placeholder="Search by topic, subject..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>
          
          <Select value={educationLevel} onValueChange={setEducationLevel}>
            <SelectTrigger>
              <div className="flex items-center gap-2">
                <Filter className="h-4 w-4 text-muted-foreground" />
                <SelectValue placeholder="All Levels" />
              </div>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Levels</SelectItem>
              {EDUCATION_LEVELS.map((level) => (
                <SelectItem key={level.value} value={level.value}>{level.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={outputType} onValueChange={setOutputType}>
            <SelectTrigger>
              <div className="flex items-center gap-2">
                <Filter className="h-4 w-4 text-muted-foreground" />
                <SelectValue placeholder="All Output Types" />
              </div>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Output Types</SelectItem>
              {OUTPUT_TYPES.map((type) => (
                <SelectItem key={type.value} value={type.value}>{type.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      {/* List */}
      <div className="space-y-4">
        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <Card key={i} className="animate-pulse">
                <CardContent className="p-6 h-32 bg-muted/50 rounded-lg" />
              </Card>
            ))}
          </div>
        ) : materials && materials.length > 0 ? (
          materials.map((material, index) => (
            <Card 
              key={material.id} 
              className={`overflow-hidden transition-all duration-200 animate-in fade-in slide-in-from-bottom-4`}
              style={{ animationDelay: `${index * 50}ms`, animationFillMode: "both" }}
            >
              <CardHeader 
                className="p-4 sm:p-6 cursor-pointer hover:bg-muted/30 transition-colors"
                onClick={() => toggleExpand(material.id)}
              >
                <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
                  <div className="space-y-2 flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${getOutputTypeColor(material.outputType)}`}>
                        {getOutputTypeLabel(material.outputType)}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-muted text-muted-foreground uppercase tracking-wider">
                        {material.educationLevel}
                      </span>
                    </div>
                    <CardTitle className="text-xl font-serif line-clamp-1">{material.title}</CardTitle>
                    <div className="flex flex-wrap items-center text-sm text-muted-foreground gap-x-4 gap-y-2">
                      <span className="flex items-center gap-1.5">
                        <BookOpen className="h-3.5 w-3.5" />
                        {material.subject} • {material.classCourse}
                      </span>
                      <span className="flex items-center gap-1.5 shrink-0">
                        <Clock className="h-3.5 w-3.5" />
                        {formatDistanceToNow(new Date(material.createdAt), { addSuffix: true })}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0 self-end sm:self-auto">
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-destructive hover:bg-destructive/10" onClick={(e) => e.stopPropagation()}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Delete this material?</AlertDialogTitle>
                          <AlertDialogDescription>
                            This action cannot be undone. This will permanently delete the generated material from your history.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction onClick={() => handleDelete(material.id)} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                            Delete
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                    <Button variant="ghost" size="sm" className="gap-1">
                      {expandedId === material.id ? (
                        <>Hide <ChevronUp className="h-4 w-4" /></>
                      ) : (
                        <>View <ChevronDown className="h-4 w-4" /></>
                      )}
                    </Button>
                  </div>
                </div>
              </CardHeader>
              
              {expandedId === material.id && (
                <div className="border-t bg-muted/10">
                  <MaterialContent id={material.id} />
                </div>
              )}
            </Card>
          ))
        ) : (
          <Card className="border-dashed">
            <CardContent className="flex flex-col items-center justify-center p-12 text-center">
              <div className="bg-muted w-16 h-16 rounded-full flex items-center justify-center mb-4">
                <FileText className="h-8 w-8 text-muted-foreground" />
              </div>
              <h3 className="text-lg font-semibold">No materials found</h3>
              <p className="text-muted-foreground mt-1 max-w-sm mx-auto">
                {search || educationLevel !== "all" || outputType !== "all" 
                  ? "Try adjusting your filters to see more results."
                  : "You haven't generated any materials yet. Head over to the generate page to get started."}
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
