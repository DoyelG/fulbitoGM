const OPEN_ROUTES = ['/auth/action']

export function isOpenRoute(pathname: string): boolean {
  return OPEN_ROUTES.includes(pathname)
}
