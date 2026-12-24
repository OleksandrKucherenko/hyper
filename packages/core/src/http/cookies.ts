/** Cookie map behind `cookies()`: Bun's native one, unless an adapter replaces it. */

import type { CookieMap } from "bun"

let create = (header: string): CookieMap => new Bun.CookieMap(header)

/** Parse a `Cookie` header into a map that records changes for `Set-Cookie`. */
export function createCookieMap(header: string): CookieMap {
  return create(header)
}

/** For adapters of runtimes without `Bun.CookieMap`. */
export function setCookieMap(factory: (header: string) => CookieMap): void {
  create = factory
}
