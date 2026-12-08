"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, BookOpen, FolderOpen, Home, Settings, Wrench } from "lucide-react";

const items = [
  { href: "/", label: "Inicio", icon: Home },
  { href: "/courses", label: "Materias", icon: BookOpen },
  { href: "/reminders", label: "Recordatorios", icon: Bell },
  { href: "/resources", label: "Recursos", icon: FolderOpen },
  { href: "/tools", label: "Herramientas", icon: Wrench },
  { href: "/settings", label: "Ajustes", icon: Settings },
];

export function Nav({ children }: { children?: React.ReactNode }) {
  const pathname = usePathname();
  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <>
      <aside className="hidden lg:flex fixed inset-y-0 left-0 z-40 w-64 flex-col border-r border-border bg-background/95 px-4 py-6 backdrop-blur">
        <div className="mb-8 px-2">
          <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">EMI-SysHub</p>
          <h1 className="text-xl font-bold tracking-tight">Ingeniería de Sistemas</h1>
        </div>
        <nav className="flex flex-col gap-1">
          {items.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                isActive(href) ? "bg-accent text-accent-foreground" : "text-muted-foreground hover:bg-accent/60 hover:text-foreground"
              }`}
            >
              <Icon className="h-4 w-4" />
              {label}
            </Link>
          ))}
        </nav>
        <div className="mt-auto px-2 text-xs text-muted-foreground">{children}</div>
      </aside>
      <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur lg:hidden">
        <div className="flex h-14 items-center justify-between px-4">
          <p className="text-sm font-bold">EMI-SysHub</p>
          <Link href="/settings" className="text-muted-foreground">
            Ajustes
          </Link>
        </div>
        <nav className="flex overflow-x-auto border-t border-border">
          {items.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className={`flex flex-1 items-center justify-center gap-2 px-2 py-3 text-xs font-medium ${
                isActive(href) ? "text-foreground" : "text-muted-foreground"
              }`}
            >
              <Icon className="h-4 w-4" />
              {label}
            </Link>
          ))}
        </nav>
      </header>
    </>
  );
}
