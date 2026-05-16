import { useState, useRef, useEffect } from "react";
import { useCaseConvert } from "@workspace/api-client-react";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Copy, Check } from "lucide-react";
import { toast } from "sonner";

type CaseMode = "uppercase" | "lowercase" | "titlecase" | "sentencecase" | "camelcase" | "snakecase" | "kebabcase";

export function CaseConvert() {
  const [text, setText] = useState("");
  const [mode, setMode] = useState<CaseMode>("uppercase");
  const [copied, setCopied] = useState(false);
  
  const caseConvertMutation = useCaseConvert();
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    
    timeoutRef.current = setTimeout(() => {
      if (text) {
        caseConvertMutation.mutate({ data: { text, mode } });
      }
    }, 500);

    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, [text, mode, caseConvertMutation.mutate]);

  const result = caseConvertMutation.data?.result || "";

  const handleCopy = () => {
    if (!result) return;
    navigator.clipboard.writeText(result);
    setCopied(true);
    toast.success("Copied to clipboard!");
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="space-y-2">
        <h1 className="text-3xl font-serif font-bold tracking-tight">Case Converter</h1>
        <p className="text-muted-foreground font-serif italic">
          Change your text into UPPERCASE, lowercase, camelCase, snake_case, and more.
        </p>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 items-center mb-4">
        <Select value={mode} onValueChange={(v) => setMode(v as CaseMode)}>
          <SelectTrigger className="w-full sm:w-[250px] bg-card border-border/60">
            <SelectValue placeholder="Select case mode" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="uppercase">UPPERCASE</SelectItem>
            <SelectItem value="lowercase">lowercase</SelectItem>
            <SelectItem value="titlecase">Title Case</SelectItem>
            <SelectItem value="sentencecase">Sentence case</SelectItem>
            <SelectItem value="camelcase">camelCase</SelectItem>
            <SelectItem value="snakecase">snake_case</SelectItem>
            <SelectItem value="kebabcase">kebab-case</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="space-y-2">
          <label className="text-sm font-medium text-foreground">Input Text</label>
          <Textarea
            placeholder="Type or paste text to convert..."
            className="min-h-[300px] resize-y p-4 text-base font-sans bg-card border-border/60"
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
        </div>
        
        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <label className="text-sm font-medium text-foreground">Converted Result</label>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={handleCopy} 
              disabled={!result || caseConvertMutation.isPending}
              className="h-8"
            >
              {copied ? <Check className="w-4 h-4 mr-2 text-green-500" /> : <Copy className="w-4 h-4 mr-2" />}
              {copied ? "Copied" : "Copy"}
            </Button>
          </div>
          <Textarea
            readOnly
            placeholder="Result will appear here..."
            className="min-h-[300px] resize-y p-4 text-base font-sans bg-muted/30 border-border/40 focus-visible:ring-0 cursor-default"
            value={caseConvertMutation.isPending ? "Converting..." : result}
          />
        </div>
      </div>

      <div className="bg-muted/30 p-6 rounded-lg border border-border/40 space-y-2 text-sm text-muted-foreground mt-8">
        <h3 className="font-medium text-foreground">How it works</h3>
        <p>Type or paste your text, select the desired format, and we'll automatically convert it. This is handy for normalizing messy data, preparing variables for code, or fixing accidentally capitalized sentences.</p>
      </div>
    </div>
  );
}
