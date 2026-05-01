import Link from "next/link"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { PageHeader } from "@/features/app/page-header"
import { serverApiFetch } from "@/lib/backend"
import type { GlobalSearchResult } from "@/types/entities"

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>
}) {
  const { q = "" } = await searchParams
  const results = q
    ? await serverApiFetch<GlobalSearchResult>("/search", {
        searchParams: { q },
      }).catch(() => ({
        tickets: [],
        users: [],
      }))
    : {
        tickets: [],
        users: [],
      }

  const sections: Array<{
    title: string
    href: string
    items: Array<{ id: number; label: string }>
  }> = [
    {
      title: "Chamados",
      href: "/tickets",
      items: results.tickets.map((item) => ({
        id: item.id,
        label: `${item.protocol} · ${item.subject}`,
      })),
    },
    {
      title: "Usuários",
      href: "/users",
      items: results.users.map((item) => ({
        id: item.id,
        label: `${item.name} · ${item.email}`,
      })),
    },
  ]

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        eyebrow="Busca"
        title={q ? `Resultados para "${q}"` : "Busca global"}
        description="Pesquisa agregada da API entre tickets e usuários."
      />

      <div className="grid gap-6 lg:grid-cols-2">
        {sections.map((section) => (
          <Card key={section.title}>
            <CardHeader>
              <CardTitle>{section.title}</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              {section.items.length ? (
                section.items.map((item) => (
                  <Link
                    key={item.id}
                    href={`${section.href}/${item.id}`}
                    className="rounded-2xl border border-border/70 p-4 text-sm transition hover:border-primary/40 hover:bg-accent/40"
                  >
                    {item.label}
                  </Link>
                ))
              ) : (
                <p className="text-sm text-muted-foreground">
                  Nenhum resultado neste grupo.
                </p>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
