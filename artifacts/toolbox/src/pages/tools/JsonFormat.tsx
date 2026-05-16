import { useState, useRef, useEffect } from "react";
import { useJsonFormat } from "@workspace/api-client-react";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Copy, Check, AlertCircle } from "lucide-react";
import { toast } from "sonner";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

export function JsonFormat() {
  const [text, setText] = useState("");
  const [copied, setCopied] = useState(false);
  
  const jsonFormatMutation = useJsonFormat();
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    
    timeoutRef.current = setTimeout(() => {
      if (text.trim()) {
        jsonFormatMutation.mutate({ data: { text } });
      }
    }, 500);

    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, [text, jsonFormatMutation.mutate]);

  const result = jsonFormatMutation.data?.result || "";
  const valid = jsonFormatMutation.data?.valid ?? true;
  const error = jsonFormatMutation.data?.error || "";

  const handleCopy = () => {
    if (!result) return;
    navigator.clipboard.writeText(result);
    setCopied(true);
    toast.success("Copied to clipboard!");
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="space-y-2">
        <h1 className="text-3xl font-serif font-bold tracking-tight">JSON Formatter</h1>
        <p className="text-muted-foreground font-serif italic">
          Paste your JSON to format, indent, and validate it.
        </p>
      </div>

      {!valid && error && (
        <Alert variant="destructive" className="bg-destructive/10 border-destructive/20 text-destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Invalid JSON</AlertTitle>
          <AlertDescription className="font-mono text-xs mt-1">
            {error}
          </AlertDescription>
        </Alert>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start h-[600px]">
        <div className="space-y-2 h-full flex flex-col">
          <label className="text-sm font-medium text-foreground">Raw JSON</label>
          <Textarea
            placeholder='{"paste": "your JSON here"}'
            className={`flex-1 resize-none p-4 font-mono text-sm bg-card border-border/60 ${!valid && text ? 'border-destructive/50 ring-1 ring-destructive/20' : ''}`}
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
        </div>
        
        <div className="space-y-2 h-full flex flex-col">
          <div className="flex justify-between items-center">
            <label className="text-sm font-medium text-foreground">Formatted Output</label>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={handleCopy} 
              disabled={!result || !valid}
              className="h-8"
            >
              {copied ? <Check className="w-4 h-4 mr-2 text-green-500" /> : <Copy className="w-4 h-4 mr-2" />}
              {copied ? "Copied" : "Copy"}
            </Button>
          </div>
          <Textarea
            readOnly
            placeholder="Formatted JSON will appear here..."
            className="flex-1 resize-none p-4 font-mono text-sm bg-muted/30 border-border/40 focus-visible:ring-0 cursor-default whitespace-pre"
            value={jsonFormatMutation.isPending ? "Formatting..." : result}
          />
        </div>
      </div>

      <div className="bg-muted/30 p-6 rounded-lg border border-border/40 space-y-2 text-sm text-muted-foreground mt-8">
        <h3 className="font-medium text-foreground">How it works</h3>
        <p>This tool takes unformatted, minified, or messy JSON and reformats it with consistent indentation (2 spaces) to make it readable. If there is a syntax error in your JSON, it will try to point out where the error occurred.</p>
      </div>
    </div>
  );
}
