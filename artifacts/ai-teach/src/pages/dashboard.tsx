import { useGetMaterialStats, useGetRecentMaterials } from "@workspace/api-client-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { Sparkles, FileText, Layers, TrendingUp, BookOpen, Clock } from "lucide-react";
import { getOutputTypeLabel, getOutputTypeColor } from "@/lib/constants";
import { formatDistanceToNow } from "date-fns";

export default function Dashboard() {
  const { data: stats, isLoading: statsLoading } = useGetMaterialStats();
  const { data: recent, isLoading: recentLoading } = useGetRecentMaterials({ limit: 5 });

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold font-serif">Welcome back!</h1>
        <p className="text-muted-foreground mt-1">Here is an overview of your teaching materials.</p>
      </div>

      {/* Quick Start */}
      <Card className="bg-primary text-primary-foreground overflow-hidden relative border-none shadow-lg">
        <div className="absolute -right-16 -top-16 opacity-10">
          <BookOpen className="w-64 h-64" />
        </div>
        <CardContent className="p-8 relative z-10">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-bold font-serif mb-2">Ready to plan your next lesson?</h2>
            <p className="text-primary-foreground/80 mb-6 text-lg">
              Generate lesson notes, exam questions, scheme of work, and more in seconds tailored to the Nigerian curriculum.
            </p>
            <Link href="/generate" className="inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 bg-secondary text-secondary-foreground shadow hover:bg-secondary/90 h-10 px-6 py-2">
              <Sparkles className="mr-2 h-4 w-4" />
              Generate Material
            </Link>
          </div>
        </CardContent>
      </Card>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Generated</CardTitle>
            <Layers className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{statsLoading ? "-" : stats?.totalGenerated || 0}</div>
            <p className="text-xs text-muted-foreground mt-1">Materials created</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">This Week</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{statsLoading ? "-" : stats?.thisWeek || 0}</div>
            <p className="text-xs text-muted-foreground mt-1">Materials created this week</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Most Used Level</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold capitalize">
              {statsLoading ? "-" : 
                stats?.byLevel && Object.keys(stats.byLevel).length > 0 
                  ? Object.entries(stats.byLevel).sort((a, b) => b[1] - a[1])[0][0] 
                  : "None"}
            </div>
            <p className="text-xs text-muted-foreground mt-1">Top education level</p>
          </CardContent>
        </Card>
      </div>

      {/* Recent Materials */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold font-serif">Recent Materials</h2>
          <Link href="/history" className="text-sm text-primary hover:underline font-medium">
            View all
          </Link>
        </div>
        <div className="grid gap-4">
          {recentLoading ? (
            <div className="text-center py-8 text-muted-foreground">Loading recent materials...</div>
          ) : recent && recent.length > 0 ? (
            recent.map((material) => (
              <Card key={material.id} className="overflow-hidden hover-elevate transition-shadow cursor-pointer">
                <CardContent className="p-4 sm:p-6 flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
                  <div className="space-y-1.5 flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${getOutputTypeColor(material.outputType)}`}>
                        {getOutputTypeLabel(material.outputType)}
                      </span>
                      <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-muted text-muted-foreground capitalize">
                        {material.educationLevel}
                      </span>
                    </div>
                    <h3 className="font-semibold text-lg truncate">{material.title}</h3>
                    <div className="flex items-center text-sm text-muted-foreground gap-3">
                      <span className="flex items-center gap-1 truncate">
                        <BookOpen className="h-3 w-3" />
                        {material.subject} - {material.topic}
                      </span>
                      <span className="flex items-center gap-1 shrink-0">
                        <Clock className="h-3 w-3" />
                        {formatDistanceToNow(new Date(material.createdAt), { addSuffix: true })}
                      </span>
                    </div>
                  </div>
                  <Link href={`/history?id=${material.id}`} className="shrink-0">
                    <Button variant="outline" size="sm">View</Button>
                  </Link>
                </CardContent>
              </Card>
            ))
          ) : (
            <Card>
              <CardContent className="flex flex-col items-center justify-center p-8 text-center">
                <div className="bg-muted w-12 h-12 rounded-full flex items-center justify-center mb-4">
                  <FileText className="h-6 w-6 text-muted-foreground" />
                </div>
                <p className="font-medium">No materials generated yet</p>
                <p className="text-sm text-muted-foreground mt-1 mb-4">Start generating to see your history here.</p>
                <Link href="/generate">
                  <Button variant="outline">Generate First Material</Button>
                </Link>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
