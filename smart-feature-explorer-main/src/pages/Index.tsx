import { useState } from "react";
import { Upload, Loader2, TrendingUp, Zap, Clock, Target } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { ResultsDisplay } from "@/components/ResultsDisplay";

interface TraditionalMethod {
  name: string;
  selected_features: string[];
  accuracy: number;
  time: number;
  cost: number;
  n_features_selected: number;
}

interface AnalysisResults {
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
}

const Index = () => {
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<AnalysisResults | null>(null);
  const { toast } = useToast();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      setFile(selectedFile);
      setResults(null);
      toast({
        title: "✓ تم اختيار الملف",
        description: `${selectedFile.name} - ${(selectedFile.size / 1024).toFixed(2)} KB`,
        className: "bg-green-50 border-green-200 text-green-900",
      });
    }
  };

  const handleAnalyze = async () => {
    if (!file) {
      toast({
        title: "خطأ",
        description: "الرجاء اختيار ملف أولاً",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);

      const { data, error } = await supabase.functions.invoke("feature-selection", {
        body: formData,
      });

      if (error) throw error;

      setResults(data);
      toast({
        title: "✓ اكتمل التحليل",
        description: "تم تحليل البيانات بنجاح",
        className: "bg-green-50 border-green-200 text-green-900",
      });
    } catch (error: any) {
      console.error("Error:", error);
      toast({
        title: "خطأ في التحليل",
        description: error.message || "حدث خطأ أثناء تحليل البيانات",
        variant: "destructive",
        className: "bg-red-50 border-red-200 text-red-900",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-accent/5">
      {/* Header */}
      <header className="border-b bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center gap-3">
            <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center">
              <Zap className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                نظام اختيار الميزات الذكي
              </h1>
              <p className="text-sm text-muted-foreground">
                باستخدام الخوارزمية الجينية والطرق التقليدية
              </p>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-4xl">
        {/* Title Section */}
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold mb-3 bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
            تحليل البيانات باستخدام الخوارزميات الذكية
          </h2>
          <p className="text-muted-foreground">
            اختيار الميزات الأكثر تأثيراً باستخدام الخوارزمية الجينية والطرق التقليدية
          </p>
        </div>

        {/* Upload and Analysis Section */}
        <Card className="mb-6">
          <CardContent className="pt-6 space-y-4">
            <div className="flex gap-3 items-center">
              <div className="flex-1">
                <label htmlFor="file-upload" className="cursor-pointer">
                  <div className="flex items-center gap-4 min-h-[120px] px-6 py-8 rounded-lg border-2 border-dashed border-input bg-background hover:bg-accent/5 hover:border-primary/50 transition-all">
                    <Upload className="h-8 w-8 text-muted-foreground flex-shrink-0" />
                    <div className="flex-1">
                      <p className="text-base font-medium mb-1">
                        {file ? file.name : "اختر ملف البيانات"}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {file 
                          ? `${(file.size / 1024).toFixed(2)} KB` 
                          : "CSV, Excel, JSON, TXT, أو أي ملف نصي"}
                      </p>
                    </div>
                  </div>
                  <input
                    id="file-upload"
                    type="file"
                    accept=".csv,.xlsx,.xls,.json,.txt,.tsv,.dat,.log"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </label>
              </div>
              {file && (
                <Button variant="outline" asChild className="self-end">
                  <label htmlFor="file-upload" className="cursor-pointer">
                    تغيير
                  </label>
                </Button>
              )}
            </div>

            <Button
              onClick={handleAnalyze}
              disabled={!file || loading}
              className="w-full h-11 bg-gradient-to-r from-primary to-accent hover:opacity-90"
            >
              {loading ? (
                <>
                  <Loader2 className="ml-2 h-4 w-4 animate-spin" />
                  جاري التحليل...
                </>
              ) : (
                <>
                  <Zap className="ml-2 h-4 w-4" />
                  ابدأ التحليل
                </>
              )}
            </Button>
          </CardContent>
        </Card>

        {/* System Requirements - Hidden when results are shown */}
        {!results && (
          <Card className="mb-8 border-primary/20 bg-gradient-to-br from-card to-primary/5">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Target className="h-5 w-5" />
                متطلبات النظام
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm text-muted-foreground">
              <p>• يدعم النظام ملفات CSV و Excel و JSON وملفات نصية أخرى</p>
              <p>• يتم تحليل أول 200 صف من البيانات</p>
              <p>• يجب أن يحتوي الملف على عمود مستهدف (target/label)</p>
              <p>• الخوارزمية الجينية مقابل الطرق التقليدية:</p>
              <p className="mr-4">- Chi-Square (التقنيات الإحصائية)</p>
              <p className="mr-4">- Lasso Regression (Embedded Methods)</p>
              <p className="mr-4">- PCA (Principal Components Analysis)</p>
            </CardContent>
          </Card>
        )}

        {/* Results Section */}
        {results && <ResultsDisplay results={results} />}
      </main>

      {/* Footer */}
      <footer className="border-t mt-16 py-8 bg-card/50 backdrop-blur-sm">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
          <p>نظام اختيار الميزات الذكي © 2025</p>
          <p className="mt-2">تم تطويره باستخدام الخوارزميات الذكية وتعلم الآلة</p>
        </div>
      </footer>
    </div>
  );
};

export default Index;
