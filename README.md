# Ticket Web

Frontend Next.js para operacao de chamados integrado a `ticket-api`.

## Stack

- Next.js 16
- React 19
- TypeScript
- shadcn/ui
- Vitest
- Playwright

## Configuracao

Defina a URL da API com prefixo `/api`:

```bash
BACKEND_API_URL=http://localhost:3000/api
```

Quando a variavel nao estiver definida, o fallback local e `http://localhost:3001/api`.

## Scripts

```bash
npm run dev
npm run typecheck
npm test
npm run build
```

Neste ambiente WSL 1, os comandos Node precisam ser executados pelo Node do Windows.

## API

O frontend usa o contrato atual da API NestJS:

- `POST /api/auth/login`
- `GET|POST /api/users`
- `GET|POST /api/ticket-types`
- `GET|POST /api/tags`
- `GET|POST|PATCH /api/tickets`
- `GET|POST /api/tickets/:ticketId/closure`
- `GET /api/search`

Cadastros legados separados foram removidos da navegacao e dos fluxos de ticket.
