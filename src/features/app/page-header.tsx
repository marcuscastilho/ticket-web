import type { ReactNode } from "react"
import { BackButton } from "@/features/app/back-button"

export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
  backHref,
}: {
  eyebrow?: string
  title: string
  description: string
  actions?: ReactNode
  backHref?: string
}) {
  return (
    <div className="flex flex-col gap-4 border-b border-border/70 pb-6 lg:flex-row lg:items-end lg:justify-between">
      <div className="max-w-3xl">
        {backHref ? <BackButton fallbackHref={backHref} /> : null}
        {eyebrow ? (
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-primary/80">
            {eyebrow}
          </p>
        ) : null}
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-foreground">
          {title}
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">{description}</p>
      </div>
      {actions ? <div className="flex flex-wrap gap-3">{actions}</div> : null}
    </div>
  )
}
