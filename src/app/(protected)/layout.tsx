import { redirect } from "next/navigation"
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"
import { RouteTransition } from "@/components/route-transition"
import { serverApiFetch } from "@/lib/backend"
import { getSession } from "@/lib/session"
import { AppSidebar } from "@/features/app/app-sidebar"
import { DashboardHeader } from "@/features/app/dashboard-header"
import type { NotificationListItem } from "@/types/entities"
import React from "react";

export default async function ProtectedLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await getSession()

  if (!session) {
    redirect("/login")
  }

  let notifications: NotificationListItem[] = []

  try {
    notifications = await serverApiFetch<NotificationListItem[]>("/notifications")
  } catch {}

  return (
    <SidebarProvider>
      <AppSidebar session={session} />
      <SidebarInset className="min-h-screen surface-grid">
        <DashboardHeader session={session} notifications={notifications.slice(0, 5)} />
        <div className="flex-1 px-4 py-6 lg:px-8 lg:py-8">
          <RouteTransition>{children}</RouteTransition>
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}
