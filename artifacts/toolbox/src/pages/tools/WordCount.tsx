import { useState, useRef, useEffect } from "react";
import { useWordCount } from "@workspace/api-client-react";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";

export function WordCount() {
  const [text, setText] = useState("");
  const wordCountMutation = useWordCount();
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    
    timeoutRef.current = setTimeout(() => {
      wordCountMutation.mutate({ data: { text } });
    }, 500);

    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, [text, wordCountMutation.mutate]);

  const stats = wordCountMutation.data || {
    words: 0,
    characters: 0,
    charactersNoSpaces: 0,
    sentences: 0,
    paragraphs: 0,
    readingTimeMinutes: 0
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="space-y-2">
        <h1 className="text-3xl font-serif font-bold tracking-tight">Word Counter</h1>
        <p className="text-muted-foreground font-serif italic">
          Paste your text to see real-time statistics about length and reading time.
        </p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {[
          { label: "Words", value: stats.words },
          { label: "Characters", value: stats.characters },
          { label: "No Spaces", value: stats.charactersNoSpaces },
          { label: "Sentences", value: stats.sentences },
          { label: "Paragraphs", value: stats.paragraphs },
          { label: "Reading Time", value: `${Math.ceil(stats.readingTimeMinutes)} min` },
        ].map((stat, i) => (
          <Card key={i} className="bg-card border-border/60">
            <CardContent className="p-4 text-center space-y-1">
              <p className="text-3xl font-mono font-medium text-primary">{stat.value}</p>
              <p className="text-xs text-muted-foreground uppercase tracking-wider">{stat.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="space-y-2">
        <Textarea
          placeholder="Start typing or paste your text here..."
          className="min-h-[400px] resize-y p-6 text-lg font-sans leading-relaxed bg-card shadow-sm border-border/60 focus-visible:ring-primary/20"
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
      </div>

      <div className="bg-muted/30 p-6 rounded-lg border border-border/40 space-y-2 text-sm text-muted-foreground">
        <h3 className="font-medium text-foreground">How it works</h3>
        <p>This tool analyzes your text locally and via our API to accurately count words, characters, sentences, and paragraphs. Reading time is estimated based on an average reading speed of 200 words per minute. Your text is processed securely and is not stored permanently.</p>
      </div>
    </div>
  );
}
