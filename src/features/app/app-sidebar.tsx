"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { getNavigation } from "@/features/app/navigation"
import type { AppSession } from "@/types/auth"
import { clientRequest } from "@/lib/client"
import { toast } from "@/lib/feedback"

export function AppSidebar({ session }: { session: AppSession }) {
  const pathname = usePathname()
  const router = useRouter()
  const [isPending, setIsPending] = useState(false)
  const [pendingHref, setPendingHref] = useState<string | null>(null)
  const items = getNavigation(session.role)

  useEffect(() => {
    setPendingHref(null)
  }, [pathname])

  async function handleLogout() {
    setIsPending(true)

    try {
      await clientRequest("/api/session/logout", { method: "POST" })
      router.push("/login")
      router.refresh()
    } catch {
      toast.error("Não foi possível encerrar a sessão.")
    } finally {
      setIsPending(false)
    }
  }

  function handleNavigate(href: string) {
    if (href === pathname || pendingHref) {
      return
    }

    setPendingHref(href)
    router.push(href)
  }

  return (
    <Sidebar variant="inset" collapsible="icon">
      <SidebarHeader className="gap-4 p-4">
        <div className="rounded-2xl bg-sidebar-primary/18 p-4 ">
          <h2 className="text-sm font-bold uppercase tracking-[0.3em] text-sidebar-primary">
            Ticket Web
          </h2>
          <p className="mt-2 text-md font-semibold text-sidebar-foreground">
            Painel Operacional
          </p>
        </div>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Navegação</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {items.map((item) => {
                const active =
                  pathname === item.href || pathname.startsWith(`${item.href}/`)
                const navigating = pendingHref === item.href

                return (
                  <SidebarMenuItem key={item.href}>
                    <SidebarMenuButton
                      asChild
                      isActive={active}
                      tooltip={item.label}
                      className={pendingHref ? "pointer-events-none opacity-70" : ""}
                    >
                      <Link
                        href={item.href}
                        aria-disabled={pendingHref ? "true" : undefined}
                        onClick={(event) => {
                          event.preventDefault()
                          handleNavigate(item.href)
                        }}
                      >
                        <span>{navigating ? "Carregando..." : item.label}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                )
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="p-4">
        <div className="rounded-2xl border border-sidebar-border bg-sidebar-accent/60 p-4">
          <Badge variant="secondary" className="mb-3 bg-sidebar-primary/20 text-sidebar-foreground">
            {session.user.role}
          </Badge>
          <p className="text-sm font-medium text-sidebar-foreground">
            {session.user.name}
          </p>
          <p className="text-xs text-sidebar-foreground/70">{session.user.email}</p>
          {pendingHref ? (
            <div className="mt-3 overflow-hidden rounded-full bg-sidebar-border/80">
              <div className="h-1.5 w-2/5 animate-nav-progress rounded-full bg-sidebar-primary" />
            </div>
          ) : null}
          <Button
            type="button"
            variant="secondary"
            className="mt-4 w-full justify-center"
            disabled={isPending || Boolean(pendingHref)}
            onClick={handleLogout}
          >
            {isPending ? "Saindo..." : "Sair"}
          </Button>
        </div>
      </SidebarFooter>
    </Sidebar>
  )
}
