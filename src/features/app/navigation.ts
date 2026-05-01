import type { Role } from "@/types/entities"
import {
  canManageCatalog,
  canManageUsers,
  canViewAudit,
} from "@/lib/permissions"

export type NavItem = {
  href: string
  label: string
  description: string
}

export function getNavigation(role: Role): NavItem[] {
  const items: NavItem[] = [
    {
      href: "/dashboard",
      label: "Dashboard",
      description: "Visão operacional do atendimento.",
    },
    {
      href: "/tickets",
      label: "Chamados",
      description: "Operação principal, mensagens e encerramento.",
    },
    {
      href: "/notifications",
      label: "Notificações",
      description: "Acompanhamento do que precisa de atenção.",
    },
  ]

  if (canManageCatalog(role)) {
    items.push(
      {
        href: "/ticket-types",
        label: "Tipos de chamado",
        description: "Configuração de categorias e prioridade padrão.",
      },
      {
        href: "/tags",
        label: "Tags",
        description: "Marcadores para triagem e organização.",
      }
    )
  }

  if (canManageUsers(role)) {
    items.push({
      href: "/users",
      label: "Usuários",
      description: "Perfis, papéis e status de acesso.",
    })
  }

  if (canViewAudit(role)) {
    items.push({
      href: "/audit",
      label: "Auditoria",
      description: "Consulta de trilha por entidade ou usuário.",
    })
  }

  return items
}
