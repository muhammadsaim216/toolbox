import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { UploadCloud, FileText, Download, RefreshCw, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";

export function XlsxToCsv() {
  const [file, setFile] = useState<File | null>(null);
  const [isConverting, setIsConverting] = useState(false);
  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const [resultName, setResultName] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (selected) {
      if (!selected.name.match(/\.(xlsx|xls)$/i)) {
        toast.error("Please select an Excel file.");
        return;
      }
      setFile(selected);
      setResultUrl(null);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const dropped = e.dataTransfer.files?.[0];
    if (dropped) {
      if (!dropped.name.match(/\.(xlsx|xls)$/i)) {
        toast.error("Please drop an Excel file.");
        return;
      }
      setFile(dropped);
      setResultUrl(null);
    }
  };

  const handleConvert = async () => {
    if (!file) return;
    
    setIsConverting(true);
    setResultUrl(null);
    
    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch("/api/convert/xlsx-to-csv", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        throw new Error("Failed to convert file");
      }

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      setResultUrl(url);
      
      const originalName = file.name.split('.').slice(0, -1).join('.');
      setResultName(`${originalName}.csv`);
      
      toast.success("Converted to CSV successfully!");
    } catch (error) {
      toast.error("An error occurred during conversion.");
      console.error(error);
    } finally {
      setIsConverting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="space-y-2">
        <h1 className="text-3xl font-serif font-bold tracking-tight">Excel to CSV</h1>
        <p className="text-muted-foreground font-serif italic">
          Extract data from Excel workbooks into raw comma-separated text.
        </p>
      </div>

      <div className="bg-card border border-border/60 rounded-xl p-8 shadow-sm">
        <div 
          className={`border-2 border-dashed rounded-xl p-12 text-center transition-colors mb-6 ${file ? 'border-primary/50 bg-primary/5' : 'border-border hover:border-primary/30 hover:bg-muted/30'}`}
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
                <p className="font-medium text-foreground">Click or drag an Excel file here</p>
                <p className="text-sm text-muted-foreground mt-1">Supports .xlsx and .xls</p>
              </div>
            </div>
          )}
          <input 
            type="file" 
            ref={fileInputRef} 
            className="hidden" 
            accept=".xlsx,.xls" 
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
            <div className="w-full pt-6 mt-4 border-t border-border/40 flex flex-col items-center space-y-4 animate-in fade-in">
              <div className="flex items-center space-x-2 text-sm text-green-600 dark:text-green-500 font-medium">
                <CheckCircle2 className="w-4 h-4" />
                <span>Conversion complete!</span>
              </div>
              <Button asChild variant="secondary" className="w-full sm:w-auto min-w-[200px] hover-elevate">
                <a href={resultUrl} download={resultName || 'converted.csv'}>
                  <Download className="w-4 h-4 mr-2" /> Download CSV File
                </a>
              </Button>
            </div>
          )}
        </div>
      </div>

      <div className="bg-muted/30 p-6 rounded-lg border border-border/40 space-y-2 text-sm text-muted-foreground mt-8">
        <h3 className="font-medium text-foreground">How it works</h3>
        <p>Upload a Microsoft Excel workbook. The tool extracts the active data sheet and converts it into a lightweight, plain-text CSV file that can be easily imported into databases or text editors. Note that complex formatting and formulas will be lost, leaving only the raw calculated values.</p>
      </div>
    </div>
  );
}
