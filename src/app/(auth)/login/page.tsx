import { redirect } from "next/navigation"
import { LoginForm } from "@/features/auth/login-form"
import { getSession } from "@/lib/session"

export default async function LoginPage() {
  const session = await getSession()

  if (session) {
    redirect("/dashboard")
  }

  return (
    <div className="auth-shell min-h-screen">
      <div className="mx-auto grid min-h-screen max-w-7xl gap-10 px-6 py-8 lg:grid-cols-[1.15fr_0.85fr] lg:px-10">
        <section className="surface-grid relative overflow-hidden rounded-[2rem] border border-border/60 bg-card/80 p-8 shadow-2xl shadow-primary/5 backdrop-blur lg:p-12">
          <div className="surface-glow absolute inset-0" />
          <div className="relative flex h-full flex-col justify-between gap-10">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.35em] text-primary">
                Ticket Web
              </p>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              {[
                ["Gestão de chamados", "Timeline, tags, anexos e encerramento."],
                ["Gestão de usuários", "Perfis, empresas e equipes técnicas."],
                ["Governança", "Notificações, permissões e trilha de auditoria."],
              ].map(([title, description]) => (
                <div
                  key={title}
                  className="rounded-2xl border border-border/70 bg-background/75 p-5 backdrop-blur"
                >
                  <h2 className="font-medium text-foreground">{title}</h2>
                  <p className="mt-2 text-sm text-muted-foreground">{description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="flex items-center justify-center">
          <div className="w-full max-w-md rounded-[2rem] border border-border/60 bg-card/90 p-8 shadow-xl shadow-primary/5 backdrop-blur">
            <h2 className="mt-4 text-3xl font-semibold tracking-tight">
              Entrar
            </h2>
            <div className="mt-8">
              <LoginForm />
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}
