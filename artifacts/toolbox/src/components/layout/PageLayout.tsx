import { Navbar } from "./Navbar";

export function PageLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-[100dvh] flex flex-col bg-background font-sans text-foreground selection:bg-primary/20">
      <Navbar />
      <main className="flex-1">
        <div className="container max-w-screen-xl mx-auto px-4 py-8 md:py-12">
          {children}
        </div>
      </main>
      <footer className="border-t border-border/40 py-6 md:py-8 mt-auto">
        <div className="container max-w-screen-xl mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-4 text-center md:text-left text-sm text-muted-foreground">
          <p>
            A practical workshop for your files and text. Built with care.
          </p>
        </div>
      </footer>
    </div>
  );
}
