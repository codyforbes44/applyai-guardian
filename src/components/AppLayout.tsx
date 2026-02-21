import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar";

export function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full scanline-bg">
        <AppSidebar />
        <main className="flex-1 flex flex-col min-h-screen">
          <header className="h-12 flex items-center border-b border-border px-4 bg-background/80 backdrop-blur-sm">
            <SidebarTrigger className="text-muted-foreground hover:text-primary" />
          </header>
          <div className="flex-1 p-6 grid-texture">
            {children}
          </div>
        </main>
      </div>
    </SidebarProvider>
  );
}
