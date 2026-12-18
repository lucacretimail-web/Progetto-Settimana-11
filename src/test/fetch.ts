import { vi } from 'vitest'

// respondWith: fetch finto che risponde sempre così; una Response nuova a ogni chiamata, perché il suo corpo si legge una volta sola
export function respondWith(body: object, status = 200): void {
  vi.spyOn(globalThis, 'fetch').mockImplementation(async () => new Response(JSON.stringify(body), { status }))
}

// getLastUrl: l'indirizzo dell'ultima chiamata a fetch
export function getLastUrl(): string {
  return String(vi.mocked(fetch).mock.lastCall?.[0])
}
