import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar
} from "recharts";
import { CheckCircle2, TrendingUp, Clock, Target, Zap } from "lucide-react";

interface TraditionalMethod {
  name: string;
  selected_features: string[];
  accuracy: number;
  time: number;
  cost: number;
  n_features_selected: number;
}

interface ResultsDisplayProps {
  results: {
    genetic_algorithm: {
      selected_features: string[];
      accuracy: number;
      time: number;
      cost: number;
      n_features_selected: number;
      n_features_original: number;
    };
    traditional_methods: TraditionalMethod[];
    all_features: string[];
  };
}

export const ResultsDisplay = ({ results }: ResultsDisplayProps) => {
  const { genetic_algorithm, traditional_methods, all_features } = results;

  // Prepare comparison data
  const comparisonData = [
    {
      method: "الخوارزمية الجينية",
      accuracy: (genetic_algorithm.accuracy * 100).toFixed(2),
      time: genetic_algorithm.time.toFixed(3),
      cost: genetic_algorithm.cost.toFixed(2),
      features: genetic_algorithm.n_features_selected,
    },
    ...traditional_methods.map(tm => ({
      method: tm.name,
      accuracy: (tm.accuracy * 100).toFixed(2),
      time: tm.time.toFixed(3),
      cost: tm.cost.toFixed(2),
      features: tm.n_features_selected,
    }))
  ];

  // Radar chart data
  const radarData = comparisonData.map(item => ({
    method: item.method,
    accuracy: parseFloat(item.accuracy),
    speed: (1 / parseFloat(item.time)) * 10, // Inverse for better visualization
    efficiency: (100 - (Number(item.features) / genetic_algorithm.n_features_original * 100)),
  }));

  // Find best method
  const bestMethod = comparisonData.reduce((prev, current) => 
    parseFloat(current.accuracy) > parseFloat(prev.accuracy) ? current : prev
  );

  const isBestGenetic = bestMethod.method === "الخوارزمية الجينية";

  return (
    <div className="space-y-6 animate-in fade-in duration-700">
      {/* Genetic Algorithm Results */}
      <Card className="border-2 border-primary/30 bg-gradient-to-br from-card via-primary/5 to-accent/5">
        <CardHeader>
          <CardTitle className="text-xl flex items-center gap-2">
            <Target className="h-6 w-6 text-primary" />
            نتائج الخوارزمية الجينية
          </CardTitle>
          <CardDescription>
            عدد الميزات المختارة: {genetic_algorithm.n_features_selected}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {genetic_algorithm.selected_features.map((feature, idx) => (
              <Badge 
                key={idx} 
                variant="default" 
                className="text-sm py-2 px-4 bg-gradient-to-r from-primary to-accent hover:opacity-90"
              >
                {feature}
              </Badge>
            ))}
          </div>
          
          <div className="grid md:grid-cols-3 gap-4 mt-4">
            <Card className="border-primary/20">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                  <Target className="h-4 w-4" />
                  الدقة
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-primary">
                  {(genetic_algorithm.accuracy * 100).toFixed(2)}%
                </div>
              </CardContent>
            </Card>

            <Card className="border-accent/20">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                  <Clock className="h-4 w-4" />
                  الوقت
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-accent">
                  {genetic_algorithm.time.toFixed(3)}s
                </div>
              </CardContent>
            </Card>

            <Card className="border-success/20">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                  <TrendingUp className="h-4 w-4" />
                  التكلفة
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-success">
                  ${genetic_algorithm.cost.toFixed(2)}
                </div>
              </CardContent>
            </Card>
          </div>
        </CardContent>
      </Card>

      {/* Traditional Methods Results */}
      {traditional_methods.map((method, methodIdx) => (
        <Card key={methodIdx} className="border-2 border-accent/30">
          <CardHeader>
            <CardTitle className="text-xl flex items-center gap-2">
              <TrendingUp className="h-6 w-6 text-accent" />
              نتائج الطريقة التقليدية - {method.name}
            </CardTitle>
            <CardDescription>
              عدد الميزات المختارة: {method.n_features_selected}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {method.selected_features.map((feature, idx) => (
                <Badge key={idx} variant="secondary" className="text-sm py-2 px-4">
                  {feature}
                </Badge>
              ))}
            </div>
            
            <div className="grid md:grid-cols-3 gap-4 mt-4">
              <Card className="border-primary/20">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                    <Target className="h-4 w-4" />
                    الدقة
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-primary">
                    {(method.accuracy * 100).toFixed(2)}%
                  </div>
                </CardContent>
              </Card>

              <Card className="border-accent/20">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                    <Clock className="h-4 w-4" />
                    الوقت
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-accent">
                    {method.time.toFixed(3)}s
                  </div>
                </CardContent>
              </Card>

              <Card className="border-success/20">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                    <TrendingUp className="h-4 w-4" />
                    التكلفة
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-success">
                    ${method.cost.toFixed(2)}
                  </div>
                </CardContent>
              </Card>
            </div>
          </CardContent>
        </Card>
      ))}

      {/* Winner Card - FOURTH */}
      <Card className={`border-2 ${isBestGenetic ? 'border-primary bg-gradient-to-br from-primary/5 to-primary/10' : 'border-accent bg-gradient-to-br from-accent/5 to-accent/10'}`}>
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className={`h-12 w-12 rounded-full ${isBestGenetic ? 'bg-primary' : 'bg-accent'} flex items-center justify-center`}>
              <CheckCircle2 className="h-6 w-6 text-white" />
            </div>
            <div>
              <CardTitle className="text-2xl">🏆 الطريقة الأفضل</CardTitle>
              <CardDescription className="text-base mt-1">
                <span className="font-bold text-foreground">{bestMethod.method}</span> حققت أعلى دقة بنسبة {bestMethod.accuracy}%
              </CardDescription>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Charts - FIFTH */}
      <Tabs defaultValue="comparison" className="space-y-4">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="comparison">مقارنة الأداء</TabsTrigger>
          <TabsTrigger value="radar">تحليل شامل</TabsTrigger>
        </TabsList>

        <TabsContent value="comparison" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>مقارنة الدقة</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={comparisonData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="method" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="accuracy" fill="hsl(var(--primary))" name="الدقة %" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>مقارنة الوقت</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={comparisonData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="method" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="time" fill="hsl(var(--accent))" name="الوقت (ثانية)" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>مقارنة التكلفة</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={comparisonData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="method" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="cost" fill="hsl(var(--success))" name="التكلفة ($)" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="radar">
          <Card>
            <CardHeader>
              <CardTitle>التحليل الشامل للأداء</CardTitle>
              <CardDescription>مقارنة متعددة الأبعاد للطرق المختلفة</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={400}>
                <RadarChart data={radarData}>
                  <PolarGrid />
                  <PolarAngleAxis dataKey="method" />
                  <PolarRadiusAxis />
                  <Radar name="الدقة" dataKey="accuracy" stroke="hsl(var(--primary))" fill="hsl(var(--primary))" fillOpacity={0.6} />
                  <Radar name="السرعة" dataKey="speed" stroke="hsl(var(--accent))" fill="hsl(var(--accent))" fillOpacity={0.6} />
                  <Radar name="الكفاءة" dataKey="efficiency" stroke="hsl(var(--success))" fill="hsl(var(--success))" fillOpacity={0.6} />
                  <Legend />
                </RadarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};
