import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { UploadCloud, Image as ImageIcon, Download, RefreshCw, CheckCircle2, Maximize } from "lucide-react";
import { toast } from "sonner";

export function ImageResize() {
  const [file, setFile] = useState<File | null>(null);
  const [width, setWidth] = useState<string>("");
  const [height, setHeight] = useState<string>("");
  const [maintainAspect, setMaintainAspect] = useState(true);
  const [quality, setQuality] = useState([80]);
  
  const [isConverting, setIsConverting] = useState(false);
  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const [resultName, setResultName] = useState<string | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const imageRef = useRef<HTMLImageElement | null>(null);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (selected) {
      if (!selected.type.startsWith("image/")) {
        toast.error("Please select an image file.");
        return;
      }
      setFile(selected);
      setResultUrl(null);
      
      // Get original dimensions
      const img = new Image();
      img.onload = () => {
        setWidth(img.width.toString());
        setHeight(img.height.toString());
        imageRef.current = img;
      };
      img.src = URL.createObjectURL(selected);
    }
  };

  const handleWidthChange = (val: string) => {
    setWidth(val);
    if (maintainAspect && imageRef.current && val && !isNaN(Number(val))) {
      const ratio = imageRef.current.height / imageRef.current.width;
      setHeight(Math.round(Number(val) * ratio).toString());
    }
  };

  const handleHeightChange = (val: string) => {
    setHeight(val);
    if (maintainAspect && imageRef.current && val && !isNaN(Number(val))) {
      const ratio = imageRef.current.width / imageRef.current.height;
      setWidth(Math.round(Number(val) * ratio).toString());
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
      
      // Simulate input event processing
      const dataTransfer = new DataTransfer();
      dataTransfer.items.add(dropped);
      if (fileInputRef.current) {
        fileInputRef.current.files = dataTransfer.files;
        handleFileSelect({ target: fileInputRef.current } as any);
      }
    }
  };

  const handleConvert = async () => {
    if (!file || !width || !height) return;
    
    setIsConverting(true);
    setResultUrl(null);
    
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("width", width);
      formData.append("height", height);
      formData.append("quality", quality[0].toString());

      const response = await fetch("/api/convert/image-resize", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        throw new Error("Failed to resize image");
      }

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      setResultUrl(url);
      
      const originalName = file.name.split('.')[0];
      const extension = file.name.split('.').pop() || 'jpg';
      setResultName(`${originalName}-resized.${extension}`);
      
      toast.success("Image resized successfully!");
    } catch (error) {
      toast.error("An error occurred during resizing.");
      console.error(error);
    } finally {
      setIsConverting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="space-y-2">
        <h1 className="text-3xl font-serif font-bold tracking-tight">Image Resizer</h1>
        <p className="text-muted-foreground font-serif italic">
          Scale images to specific dimensions and compress file size.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8">
        <div className="lg:col-span-3 space-y-4">
          <div 
            className={`border-2 border-dashed rounded-xl p-12 text-center transition-colors h-[400px] flex flex-col justify-center ${file ? 'border-primary/50 bg-primary/5' : 'border-border hover:border-primary/30 hover:bg-muted/30 bg-card'}`}
            onDragOver={(e) => e.preventDefault()}
            onDrop={handleDrop}
          >
            {file ? (
              <div className="space-y-4 flex flex-col items-center">
                <div className="max-h-[200px] overflow-hidden rounded-md border border-border/40 shadow-sm relative group">
                  <img src={URL.createObjectURL(file)} alt="Preview" className="object-contain max-h-[200px]" />
                </div>
                <div>
                  <p className="font-medium text-foreground">{file.name}</p>
                  <p className="text-sm text-muted-foreground">Original: {(file.size / 1024 / 1024).toFixed(2)} MB</p>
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

        <div className="lg:col-span-2 space-y-6 bg-card border border-border/60 rounded-xl p-6 shadow-sm">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <Label className="text-sm font-medium text-foreground">Dimensions (px)</Label>
              <div className="flex items-center space-x-2">
                <Switch 
                  id="aspect" 
                  checked={maintainAspect} 
                  onCheckedChange={setMaintainAspect} 
                />
                <Label htmlFor="aspect" className="text-xs font-normal text-muted-foreground cursor-pointer">Keep ratio</Label>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="space-y-1 flex-1">
                <Label htmlFor="width" className="text-xs text-muted-foreground">Width</Label>
                <Input 
                  id="width" 
                  type="number" 
                  value={width} 
                  onChange={(e) => handleWidthChange(e.target.value)} 
                  disabled={!file}
                  className="bg-background"
                />
              </div>
              <div className="pt-5 text-muted-foreground">×</div>
              <div className="space-y-1 flex-1">
                <Label htmlFor="height" className="text-xs text-muted-foreground">Height</Label>
                <Input 
                  id="height" 
                  type="number" 
                  value={height} 
                  onChange={(e) => handleHeightChange(e.target.value)} 
                  disabled={!file}
                  className="bg-background"
                />
              </div>
            </div>
          </div>

          <div className="space-y-4 pt-4 border-t border-border/40">
            <div className="flex items-center justify-between">
              <Label className="text-sm font-medium text-foreground">Quality</Label>
              <span className="text-sm text-muted-foreground font-mono">{quality[0]}%</span>
            </div>
            <Slider
              value={quality}
              onValueChange={setQuality}
              max={100}
              min={1}
              step={1}
              disabled={!file}
              className="py-2"
            />
            <p className="text-xs text-muted-foreground">Lower quality yields a smaller file size.</p>
          </div>

          <Button 
            className="w-full h-12 text-base mt-6" 
            onClick={handleConvert} 
            disabled={!file || !width || !height || isConverting}
          >
            {isConverting ? (
              <><RefreshCw className="w-5 h-5 mr-2 animate-spin" /> Resizing...</>
            ) : (
              <><Maximize className="w-5 h-5 mr-2" /> Resize Image</>
            )}
          </Button>

          {resultUrl && (
            <div className="pt-6 mt-4 border-t border-border/40 space-y-4 animate-in fade-in">
              <div className="flex items-center space-x-2 text-sm text-green-600 dark:text-green-500 font-medium">
                <CheckCircle2 className="w-4 h-4" />
                <span>Resized successfully!</span>
              </div>
              <Button asChild variant="secondary" className="w-full hover-elevate">
                <a href={resultUrl} download={resultName || 'resized-image'}>
                  <Download className="w-4 h-4 mr-2" /> Download Image
                </a>
              </Button>
            </div>
          )}
        </div>
      </div>

      <div className="bg-muted/30 p-6 rounded-lg border border-border/40 space-y-2 text-sm text-muted-foreground mt-8">
        <h3 className="font-medium text-foreground">How it works</h3>
        <p>Drop an image, specify the exact width and height you need, and adjust the quality slider to compress the file. Leaving "Keep ratio" checked ensures your image doesn't get stretched or squished out of proportion.</p>
      </div>
    </div>
  );
}
