import { LayoutDashboard, List, Cpu, Terminal, Rocket, Settings } from "lucide-react";
import { NavLink } from "@/components/NavLink";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";

const items = [
  { title: "Dashboard", url: "/", icon: LayoutDashboard },
  { title: "Deployments", url: "/deployments", icon: List },
  { title: "Workers", url: "/workers", icon: Cpu },
  { title: "Logs", url: "/logs", icon: Terminal },
  { title: "New Deploy", url: "/deploy", icon: Rocket },
  { title: "Settings", url: "/settings", icon: Settings },
];

export function AppSidebar() {
  const { state } = useSidebar();
  const collapsed = state === "collapsed";

  return (
    <Sidebar collapsible="icon" className="border-r border-border bg-sidebar">
      <div className="flex items-center gap-2 px-4 py-5 border-b border-border">
        <div className="h-8 w-8 rounded bg-primary/20 flex items-center justify-center">
          <span className="text-primary font-bold text-sm font-display">C</span>
        </div>
        {!collapsed && (
          <div>
            <h1 className="text-sm font-bold text-primary font-display tracking-wider">CODEX AI</h1>
            <p className="text-[10px] text-muted-foreground tracking-widest">CONTROL PANEL</p>
          </div>
        )}
      </div>

      <SidebarContent className="pt-4">
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {items.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild tooltip={item.title}>
                    <NavLink
                      to={item.url}
                      end={item.url === "/"}
                      className="flex items-center gap-3 px-3 py-2 text-sm text-muted-foreground hover:text-primary hover:bg-secondary/50 rounded-md transition-colors"
                      activeClassName="text-primary bg-secondary border border-border glow-green"
                    >
                      <item.icon className="h-4 w-4 shrink-0" />
                      {!collapsed && <span>{item.title}</span>}
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <div className="mt-auto border-t border-border px-4 py-3">
        {!collapsed && (
          <div className="flex items-center gap-2">
            <div className="h-2 w-2 rounded-full bg-primary animate-pulse-glow" />
            <span className="text-[10px] text-muted-foreground tracking-wide">SYSTEM ONLINE</span>
          </div>
        )}
      </div>
    </Sidebar>
  );
}
