const dateFormatter = new Intl.DateTimeFormat("pt-BR", {
  dateStyle: "short",
  timeStyle: "short",
})

export function formatDateTime(value?: string | null) {
  if (!value) {
    return "-"
  }

  return dateFormatter.format(new Date(value))
}

export function formatBytes(sizeBytes?: number | null) {
  if (!sizeBytes) {
    return "0 B"
  }

  if (sizeBytes < 1024) {
    return `${sizeBytes} B`
  }

  if (sizeBytes < 1024 * 1024) {
    return `${(sizeBytes / 1024).toFixed(1)} KB`
  }

  return `${(sizeBytes / (1024 * 1024)).toFixed(1)} MB`
}

export function formatRole(role: string) {
  return {
    ADMIN: "Administrador",
    COMPANY: "Empresa",
    TECHNICIAN: "Técnico",
  }[role] ?? role
}

export function formatTicketStatus(status: string) {
  return {
    WAITING: "Aguardando",
    IN_PROGRESS: "Em andamento",
    CLOSED: "Encerrado",
  }[status] ?? status
}

export function formatPriority(priority: string) {
  return {
    CRITICAL: "Crítica",
    HIGH: "Alta",
    NORMAL: "Normal",
  }[priority] ?? priority
}
