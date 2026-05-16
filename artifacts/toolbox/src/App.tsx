import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "next-themes";
import NotFound from "@/pages/not-found";

import { PageLayout } from "@/components/layout/PageLayout";
import { Home } from "@/pages/Home";
import { WordCount } from "@/pages/tools/WordCount";
import { CaseConvert } from "@/pages/tools/CaseConvert";
import { Base64 } from "@/pages/tools/Base64";
import { UrlEncode } from "@/pages/tools/UrlEncode";
import { JsonFormat } from "@/pages/tools/JsonFormat";
import { ImageConvert } from "@/pages/tools/ImageConvert";
import { ImageResize } from "@/pages/tools/ImageResize";
import { CsvToXlsx } from "@/pages/tools/CsvToXlsx";
import { XlsxToCsv } from "@/pages/tools/XlsxToCsv";
import { JsonToCsv } from "@/pages/tools/JsonToCsv";
import { CsvToJson } from "@/pages/tools/CsvToJson";

const queryClient = new QueryClient();

function Router() {
  return (
    <PageLayout>
      <Switch>
        <Route path="/" component={Home} />
        <Route path="/tools/word-count" component={WordCount} />
        <Route path="/tools/case-convert" component={CaseConvert} />
        <Route path="/tools/base64" component={Base64} />
        <Route path="/tools/url-encode" component={UrlEncode} />
        <Route path="/tools/json-format" component={JsonFormat} />
        <Route path="/tools/image-convert" component={ImageConvert} />
        <Route path="/tools/image-resize" component={ImageResize} />
        <Route path="/tools/csv-to-xlsx" component={CsvToXlsx} />
        <Route path="/tools/xlsx-to-csv" component={XlsxToCsv} />
        <Route path="/tools/json-to-csv" component={JsonToCsv} />
        <Route path="/tools/csv-to-json" component={CsvToJson} />
        <Route component={NotFound} />
      </Switch>
    </PageLayout>
  );
}

function App() {
  return (
    <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false}>
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
            <Router />
          </WouterRouter>
          <Toaster />
        </TooltipProvider>
      </QueryClientProvider>
    </ThemeProvider>
  );
}

export default App;
