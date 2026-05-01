import Link from "next/link"
import { Button } from "@/components/ui/button"
import type { User } from "@/types/entities"

export function TicketFilters({
  users,
  status,
  assigneeId,
}: {
  users: User[]
  status?: string
  assigneeId?: string
}) {
  return (
    <form className="grid gap-4 rounded-3xl border border-border/70 bg-card p-4 md:grid-cols-[1fr_1fr_auto]">
      <div className="flex flex-col gap-2">
        <label htmlFor="status" className="text-sm font-medium">
          Status
        </label>
        <select
          id="status"
          name="status"
          defaultValue={status ?? ""}
          className="flex h-11 rounded-xl border border-input bg-input/30 px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
        >
          <option value="">Todos</option>
          <option value="WAITING">Aguardando</option>
          <option value="IN_PROGRESS">Em andamento</option>
          <option value="CLOSED">Encerrado</option>
        </select>
      </div>
      <div className="flex flex-col gap-2">
        <label htmlFor="assigneeId" className="text-sm font-medium">
          Responsável
        </label>
        <select
          id="assigneeId"
          name="assigneeId"
          defaultValue={assigneeId ?? ""}
          className="flex h-11 rounded-xl border border-input bg-input/30 px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
        >
          <option value="">Todos</option>
          {users.map((user) => (
            <option key={user.id} value={user.id}>
              {user.name}
            </option>
          ))}
        </select>
      </div>
      <div className="flex items-end gap-2">
        <Button type="submit">Aplicar filtros</Button>
        <Button asChild variant="outline">
          <Link href="/tickets">Limpar</Link>
        </Button>
      </div>
    </form>
  )
}
