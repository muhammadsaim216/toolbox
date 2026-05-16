import { useState, useRef, useEffect } from "react";
import { useBase64Transform } from "@workspace/api-client-react";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Copy, Check, ArrowLeftRight } from "lucide-react";
import { toast } from "sonner";

type Base64Mode = "encode" | "decode";

export function Base64() {
  const [text, setText] = useState("");
  const [mode, setMode] = useState<Base64Mode>("encode");
  const [copied, setCopied] = useState(false);
  
  const base64Mutation = useBase64Transform();
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    
    timeoutRef.current = setTimeout(() => {
      if (text) {
        base64Mutation.mutate({ data: { text, mode } });
      }
    }, 500);

    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, [text, mode, base64Mutation.mutate]);

  const result = base64Mutation.data?.result || "";
  const error = base64Mutation.error?.error || "";

  const handleCopy = () => {
    if (!result) return;
    navigator.clipboard.writeText(result);
    setCopied(true);
    toast.success("Copied to clipboard!");
    setTimeout(() => setCopied(false), 2000);
  };

  const toggleMode = () => {
    setMode(mode === "encode" ? "decode" : "encode");
    setText(result);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="space-y-2">
        <h1 className="text-3xl font-serif font-bold tracking-tight">Base64 Encoder / Decoder</h1>
        <p className="text-muted-foreground font-serif italic">
          Translate raw text to and from Base64 encoding safely and instantly.
        </p>
      </div>

      <div className="flex justify-center my-6">
        <div className="bg-card border border-border/60 rounded-lg p-1 inline-flex shadow-sm">
          <Button
            variant={mode === "encode" ? "default" : "ghost"}
            size="sm"
            onClick={() => setMode("encode")}
            className="w-24"
          >
            Encode
          </Button>
          <Button
            variant={mode === "decode" ? "default" : "ghost"}
            size="sm"
            onClick={() => setMode("decode")}
            className="w-24"
          >
            Decode
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        <div className="space-y-2">
          <label className="text-sm font-medium text-foreground">
            {mode === "encode" ? "Raw Text" : "Base64 String"}
          </label>
          <Textarea
            placeholder={mode === "encode" ? "Type raw text here..." : "Paste Base64 here..."}
            className="min-h-[300px] resize-y p-4 font-mono text-sm bg-card border-border/60"
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
        </div>
        
        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <label className="text-sm font-medium text-foreground">
              {mode === "encode" ? "Base64 Result" : "Decoded Text"}
            </label>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={handleCopy} 
              disabled={!result || !!error}
              className="h-8"
            >
              {copied ? <Check className="w-4 h-4 mr-2 text-green-500" /> : <Copy className="w-4 h-4 mr-2" />}
              {copied ? "Copied" : "Copy"}
            </Button>
          </div>
          <Textarea
            readOnly
            placeholder={error ? error : "Result will appear here..."}
            className={`min-h-[300px] resize-y p-4 font-mono text-sm bg-muted/30 border-border/40 focus-visible:ring-0 cursor-default ${error ? 'text-destructive border-destructive/50' : ''}`}
            value={base64Mutation.isPending ? "Processing..." : (error ? "" : result)}
          />
        </div>
      </div>

      <div className="flex justify-center">
         <Button variant="outline" onClick={toggleMode} className="gap-2 text-muted-foreground hover:text-foreground border-border/60">
           <ArrowLeftRight className="w-4 h-4" /> Swap &amp; Toggle Mode
         </Button>
      </div>

      <div className="bg-muted/30 p-6 rounded-lg border border-border/40 space-y-2 text-sm text-muted-foreground mt-8">
        <h3 className="font-medium text-foreground">How it works</h3>
        <p>Base64 is a way to encode binary data or text into an ASCII string format. It's commonly used when you need to embed data in URLs, HTML, CSS, or JSON where some characters might cause formatting issues. This tool handles the conversion natively in your browser.</p>
      </div>
    </div>
  );
}
