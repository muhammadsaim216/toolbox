import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { UploadCloud, FileText, Download, RefreshCw, CheckCircle2, Copy } from "lucide-react";
import { toast } from "sonner";

export function JsonToCsv() {
  const [mode, setMode] = useState<"text" | "file">("text");
  const [jsonText, setJsonText] = useState("");
  const [file, setFile] = useState<File | null>(null);
  
  const [isConverting, setIsConverting] = useState(false);
  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const [resultText, setResultText] = useState<string>("");
  const [resultName, setResultName] = useState<string | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (selected) {
      if (!selected.name.endsWith(".json")) {
        toast.error("Please select a JSON file.");
        return;
      }
      setFile(selected);
      setResultUrl(null);
      setResultText("");
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const dropped = e.dataTransfer.files?.[0];
    if (dropped) {
      if (!dropped.name.endsWith(".json")) {
        toast.error("Please drop a JSON file.");
        return;
      }
      setFile(dropped);
      setResultUrl(null);
      setResultText("");
    }
  };

  const handleConvert = async () => {
    if (mode === "file" && !file) return;
    if (mode === "text" && !jsonText.trim()) return;
    
    setIsConverting(true);
    setResultUrl(null);
    setResultText("");
    
    try {
      const formData = new FormData();
      if (mode === "file" && file) {
        formData.append("file", file);
      } else {
        formData.append("json", jsonText);
      }

      const response = await fetch("/api/convert/json-to-csv", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText || "Failed to convert JSON");
      }

      const blob = await response.blob();
      
      if (mode === "file") {
        const url = URL.createObjectURL(blob);
        setResultUrl(url);
        const originalName = file!.name.split('.').slice(0, -1).join('.');
        setResultName(`${originalName}.csv`);
      } else {
        const text = await blob.text();
        setResultText(text);
      }
      
      toast.success("Converted successfully!");
    } catch (error: any) {
      toast.error(error.message || "An error occurred during conversion.");
      console.error(error);
    } finally {
      setIsConverting(false);
    }
  };

  const handleCopy = () => {
    if (!resultText) return;
    navigator.clipboard.writeText(resultText);
    toast.success("Copied to clipboard!");
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="space-y-2">
        <h1 className="text-3xl font-serif font-bold tracking-tight">JSON to CSV</h1>
        <p className="text-muted-foreground font-serif italic">
          Flatten arrays of JSON objects into tabular CSV data.
        </p>
      </div>

      <div className="bg-card border border-border/60 rounded-xl shadow-sm overflow-hidden">
        <Tabs value={mode} onValueChange={(v) => { setMode(v as any); setResultUrl(null); setResultText(""); }} className="w-full">
          <div className="border-b border-border/40 bg-muted/20 px-4 pt-4">
            <TabsList className="bg-background/50 border border-border/40">
              <TabsTrigger value="text">Paste JSON</TabsTrigger>
              <TabsTrigger value="file">Upload File</TabsTrigger>
            </TabsList>
          </div>
          
          <div className="p-6">
            <TabsContent value="text" className="mt-0 space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">JSON Array Input</label>
                  <Textarea
                    placeholder='[{"id": 1, "name": "Toolbox"}]'
                    className="min-h-[300px] font-mono text-sm bg-background border-border/60"
                    value={jsonText}
                    onChange={(e) => setJsonText(e.target.value)}
                  />
                </div>
                
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <label className="text-sm font-medium text-foreground">CSV Output</label>
                    {resultText && (
                      <Button variant="ghost" size="sm" onClick={handleCopy} className="h-6 px-2">
                        <Copy className="w-3 h-3 mr-1" /> Copy
                      </Button>
                    )}
                  </div>
                  <Textarea
                    readOnly
                    placeholder="CSV result will appear here..."
                    className="min-h-[300px] font-mono text-sm bg-muted/30 border-border/40 focus-visible:ring-0 cursor-default"
                    value={isConverting ? "Converting..." : resultText}
                  />
                </div>
              </div>
              
              <div className="flex justify-end">
                <Button onClick={handleConvert} disabled={!jsonText.trim() || isConverting}>
                  {isConverting ? <RefreshCw className="w-4 h-4 mr-2 animate-spin" /> : <FileText className="w-4 h-4 mr-2" />}
                  Convert to CSV
                </Button>
              </div>
            </TabsContent>

            <TabsContent value="file" className="mt-0 space-y-6">
              <div 
                className={`border-2 border-dashed rounded-xl p-12 text-center transition-colors ${file ? 'border-primary/50 bg-primary/5' : 'border-border hover:border-primary/30 hover:bg-muted/30 bg-background'}`}
                onDragOver={(e) => e.preventDefault()}
                onDrop={handleDrop}
              >
                {file ? (
                  <div className="space-y-4 flex flex-col items-center">
                    <div className="p-4 bg-background rounded-full border border-border/40 shadow-sm">
                      <FileText className="w-10 h-10 text-primary" />
                    </div>
                    <div>
                      <p className="font-medium text-foreground">{file.name}</p>
                      <p className="text-sm text-muted-foreground">{(file.size / 1024).toFixed(2)} KB</p>
                    </div>
                    <Button variant="outline" size="sm" onClick={() => { setFile(null); setResultUrl(null); }} className="mt-2">
                      Choose different file
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-4 flex flex-col items-center cursor-pointer" onClick={() => fileInputRef.current?.click()}>
                    <div className="p-4 bg-muted/50 rounded-full">
                      <UploadCloud className="w-8 h-8 text-muted-foreground" />
                    </div>
                    <div>
                      <p className="font-medium text-foreground">Click or drag a JSON file here</p>
                      <p className="text-sm text-muted-foreground mt-1">Must contain a JSON array</p>
                    </div>
                  </div>
                )}
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  className="hidden" 
                  accept=".json" 
                  onChange={handleFileSelect}
                />
              </div>

              <div className="flex flex-col items-center space-y-4">
                <Button 
                  className="w-full sm:w-auto min-w-[200px] h-12 text-base" 
                  onClick={handleConvert} 
                  disabled={!file || isConverting}
                >
                  {isConverting ? (
                    <><RefreshCw className="w-5 h-5 mr-2 animate-spin" /> Converting...</>
                  ) : (
                    <><FileText className="w-5 h-5 mr-2" /> Convert to CSV</>
                  )}
                </Button>

                {resultUrl && (
                  <div className="w-full pt-6 border-t border-border/40 flex flex-col items-center space-y-4 animate-in fade-in">
                    <div className="flex items-center space-x-2 text-sm text-green-600 dark:text-green-500 font-medium">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Conversion complete!</span>
                    </div>
                    <Button asChild variant="secondary" className="w-full sm:w-auto min-w-[200px] hover-elevate">
                      <a href={resultUrl} download={resultName || 'converted.csv'}>
                        <Download className="w-4 h-4 mr-2" /> Download CSV
                      </a>
                    </Button>
                  </div>
                )}
              </div>
            </TabsContent>
          </div>
        </Tabs>
      </div>

      <div className="bg-muted/30 p-6 rounded-lg border border-border/40 space-y-2 text-sm text-muted-foreground mt-8">
        <h3 className="font-medium text-foreground">How it works</h3>
        <p>This tool expects a JSON array of objects. It examines the objects to find all unique keys, which become the CSV column headers, and then maps the values to their respective columns. Nested objects are stringified.</p>
      </div>
    </div>
  );
}
