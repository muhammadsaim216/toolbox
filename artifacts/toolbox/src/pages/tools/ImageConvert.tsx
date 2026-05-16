import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { UploadCloud, Image as ImageIcon, Download, RefreshCw, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";

export function ImageConvert() {
  const [file, setFile] = useState<File | null>(null);
  const [format, setFormat] = useState<string>("png");
  const [isConverting, setIsConverting] = useState(false);
  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const [resultName, setResultName] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (selected) {
      if (!selected.type.startsWith("image/")) {
        toast.error("Please select an image file.");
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
      if (!dropped.type.startsWith("image/")) {
        toast.error("Please drop an image file.");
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
      formData.append("format", format);

      const response = await fetch("/api/convert/image", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        throw new Error("Failed to convert image");
      }

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      setResultUrl(url);
      
      const originalName = file.name.split('.')[0];
      setResultName(`${originalName}.${format}`);
      
      toast.success("Image converted successfully!");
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
        <h1 className="text-3xl font-serif font-bold tracking-tight">Image Converter</h1>
        <p className="text-muted-foreground font-serif italic">
          Change image formats between JPG, PNG, WEBP, and GIF effortlessly.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2 space-y-4">
          <div 
            className={`border-2 border-dashed rounded-xl p-12 text-center transition-colors ${file ? 'border-primary/50 bg-primary/5' : 'border-border hover:border-primary/30 hover:bg-muted/30 bg-card'}`}
            onDragOver={(e) => e.preventDefault()}
            onDrop={handleDrop}
          >
            {file ? (
              <div className="space-y-4 flex flex-col items-center">
                <div className="p-4 bg-background rounded-full border border-border/40 shadow-sm">
                  <ImageIcon className="w-10 h-10 text-primary" />
                </div>
                <div>
                  <p className="font-medium text-foreground">{file.name}</p>
                  <p className="text-sm text-muted-foreground">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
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
                  <p className="font-medium text-foreground">Click or drag an image here</p>
                  <p className="text-sm text-muted-foreground mt-1">Supports JPG, PNG, WEBP, GIF</p>
                </div>
              </div>
            )}
            <input 
              type="file" 
              ref={fileInputRef} 
              className="hidden" 
              accept="image/*" 
              onChange={handleFileSelect}
            />
          </div>
        </div>

        <div className="space-y-6 bg-card border border-border/60 rounded-xl p-6 shadow-sm">
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">Target Format</label>
            <Select value={format} onValueChange={setFormat}>
              <SelectTrigger>
                <SelectValue placeholder="Select format" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="jpg">JPG (Best for photos)</SelectItem>
                <SelectItem value="png">PNG (Best for transparency)</SelectItem>
                <SelectItem value="webp">WEBP (Best for web)</SelectItem>
                <SelectItem value="gif">GIF (Best for simple graphics)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Button 
            className="w-full h-12 text-base" 
            onClick={handleConvert} 
            disabled={!file || isConverting}
          >
            {isConverting ? (
              <><RefreshCw className="w-5 h-5 mr-2 animate-spin" /> Converting...</>
            ) : (
              <><ArrowLeftRight className="w-5 h-5 mr-2" /> Convert Image</>
            )}
          </Button>

          {resultUrl && (
            <div className="pt-4 border-t border-border/40 space-y-4 animate-in fade-in">
              <div className="flex items-center space-x-2 text-sm text-green-600 dark:text-green-500 font-medium">
                <CheckCircle2 className="w-4 h-4" />
                <span>Conversion complete!</span>
              </div>
              <Button asChild variant="secondary" className="w-full hover-elevate">
                <a href={resultUrl} download={resultName || 'converted-image'}>
                  <Download className="w-4 h-4 mr-2" /> Download {format.toUpperCase()}
                </a>
              </Button>
            </div>
          )}
        </div>
      </div>

      <div className="bg-muted/30 p-6 rounded-lg border border-border/40 space-y-2 text-sm text-muted-foreground mt-8">
        <h3 className="font-medium text-foreground">How it works</h3>
        <p>Select an image from your computer and choose the format you want to convert it to. We use safe server-side processing to reconstruct your image in the new format while preserving as much quality as possible. WebP is highly recommended for websites as it offers superior compression.</p>
      </div>
    </div>
  );
}

// Temporary icon fallback since ArrowLeftRight isn't imported from lucide-react above.
const ArrowLeftRight = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinelinejoin="round" className={className}>
    <path d="M8 3 4 7l4 4"/><path d="M4 7h16"/><path d="m16 21 4-4-4-4"/><path d="M20 17H4"/>
  </svg>
);
