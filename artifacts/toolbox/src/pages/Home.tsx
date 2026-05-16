import { Link } from "wouter";
import { useState, useMemo } from "react";
import { useGetToolStats } from "@workspace/api-client-react";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Image,
  FileText,
  FileSpreadsheet,
  Braces,
  Type,
  Link as LinkIcon,
  Hash,
  Binary,
  Search,
  Maximize,
  ArrowRightLeft
} from "lucide-react";

const tools = [
  {
    id: "image-convert",
    name: "Image Converter",
    description: "Convert images between JPG, PNG, WEBP, and GIF formats.",
    icon: Image,
    category: "Image Tools",
    href: "/tools/image-convert"
  },
  {
    id: "image-resize",
    name: "Image Resizer",
    description: "Resize and compress images with precise controls.",
    icon: Maximize,
    category: "Image Tools",
    href: "/tools/image-resize"
  },
  {
    id: "csv-to-xlsx",
    name: "CSV to Excel",
    description: "Convert CSV files to formatted Excel spreadsheets.",
    icon: FileSpreadsheet,
    category: "Spreadsheet Tools",
    href: "/tools/csv-to-xlsx"
  },
  {
    id: "xlsx-to-csv",
    name: "Excel to CSV",
    description: "Extract raw data from Excel spreadsheets to CSV format.",
    icon: FileSpreadsheet,
    category: "Spreadsheet Tools",
    href: "/tools/xlsx-to-csv"
  },
  {
    id: "json-to-csv",
    name: "JSON to CSV",
    description: "Flatten JSON arrays into tabular CSV data.",
    icon: ArrowRightLeft,
    category: "Developer Tools",
    href: "/tools/json-to-csv"
  },
  {
    id: "csv-to-json",
    name: "CSV to JSON",
    description: "Convert tabular CSV data into structured JSON.",
    icon: ArrowRightLeft,
    category: "Developer Tools",
    href: "/tools/csv-to-json"
  },
  {
    id: "word-count",
    name: "Word Counter",
    description: "Count words, characters, sentences, and paragraphs in real-time.",
    icon: Type,
    category: "Text Tools",
    href: "/tools/word-count"
  },
  {
    id: "case-convert",
    name: "Case Converter",
    description: "Change text to UPPERCASE, lowercase, camelCase, and more.",
    icon: Type,
    category: "Text Tools",
    href: "/tools/case-convert"
  },
  {
    id: "base64",
    name: "Base64 Encoder",
    description: "Encode or decode text to and from Base64 format.",
    icon: Binary,
    category: "Developer Tools",
    href: "/tools/base64"
  },
  {
    id: "url-encode",
    name: "URL Encoder",
    description: "Safely encode or decode text for use in URLs.",
    icon: LinkIcon,
    category: "Developer Tools",
    href: "/tools/url-encode"
  },
  {
    id: "json-format",
    name: "JSON Formatter",
    description: "Format, beautify, and validate JSON data.",
    icon: Braces,
    category: "Developer Tools",
    href: "/tools/json-format"
  }
];

export function Home() {
  const [search, setSearch] = useState("");
  const { data: stats } = useGetToolStats();

  const filteredTools = useMemo(() => {
    if (!search) return tools;
    const lowerSearch = search.toLowerCase();
    return tools.filter(
      (tool) =>
        tool.name.toLowerCase().includes(lowerSearch) ||
        tool.description.toLowerCase().includes(lowerSearch) ||
        tool.category.toLowerCase().includes(lowerSearch)
    );
  }, [search]);

  const categories = useMemo(() => {
    const cats = new Set(filteredTools.map(t => t.category));
    return Array.from(cats).sort();
  }, [filteredTools]);

  return (
    <div className="space-y-12">
      <section className="text-center space-y-4 pt-8 md:pt-12 pb-8">
        <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-foreground font-serif">
          The Toolbox
        </h1>
        <p className="text-xl text-muted-foreground max-w-2xl mx-auto font-serif italic">
          Practical tools for everyday tasks. No installation required.
        </p>
        {stats && (
          <p className="text-sm text-muted-foreground">
            {stats.totalTools} tools available across {stats.categories.length} categories
          </p>
        )}
      </section>

      <section className="max-w-xl mx-auto">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
          <Input
            className="pl-10 h-12 text-lg bg-card/50 border-border/60 hover:border-primary/50 focus-visible:border-primary transition-colors font-mono shadow-sm"
            placeholder="Search tools..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </section>

      <section className="space-y-12 pb-12">
        {categories.map(category => (
          <div key={category} className="space-y-6">
            <h2 className="text-2xl font-serif font-bold text-foreground/90 border-b border-border/40 pb-2">
              {category}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredTools
                .filter(tool => tool.category === category)
                .map(tool => (
                  <Link key={tool.id} href={tool.href}>
                    <Card className="h-full hover-elevate transition-all duration-200 cursor-pointer border-border/60 bg-card group overflow-hidden">
                      <CardHeader className="pb-4">
                        <div className="flex items-center space-x-3 mb-2">
                          <div className="p-2.5 rounded-md bg-primary/10 text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors duration-200">
                            <tool.icon className="h-5 w-5" />
                          </div>
                          <CardTitle className="text-xl font-medium">{tool.name}</CardTitle>
                        </div>
                        <CardDescription className="text-sm text-muted-foreground leading-relaxed">
                          {tool.description}
                        </CardDescription>
                      </CardHeader>
                    </Card>
                  </Link>
                ))}
            </div>
          </div>
        ))}
        {filteredTools.length === 0 && (
          <div className="text-center py-20 text-muted-foreground border-2 border-dashed border-border rounded-xl">
            <p className="text-lg">No tools found matching "{search}"</p>
            <p className="text-sm mt-2">Try a different search term</p>
          </div>
        )}
      </section>
    </div>
  );
}
