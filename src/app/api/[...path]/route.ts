import { proxyToBackend } from "@/lib/backend"

type RouteContext = {
  params: Promise<{ path: string[] }>
}

async function handle(request: Request, context: RouteContext) {
  const { path } = await context.params

  return proxyToBackend(request, path)
}

export { handle as GET, handle as POST, handle as PATCH, handle as DELETE, handle as PUT }
