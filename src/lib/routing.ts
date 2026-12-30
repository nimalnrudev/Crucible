const RAW_BASE = (import.meta.env?.BASE_URL || '/').trim();
export const APP_BASE_PATH = RAW_BASE === '/' ? '' : RAW_BASE.replace(/\/+$/, '');

/** Prefix any internal app path with the GitHub Pages base path (e.g. '/Crucible'). */
export function toAppPath(routePath: string): string {
  const cleanRoute = routePath.startsWith('/') ? routePath : `/${routePath}`;
  if (!APP_BASE_PATH) return cleanRoute;
  return cleanRoute === '/' ? `${APP_BASE_PATH}/` : `${APP_BASE_PATH}${cleanRoute}`;
}

/** Strip the Vite base path so route matching works cleanly at '/' or '/Crucible/'. */
export function stripBasePath(pathname: string): string {
  if (APP_BASE_PATH && pathname.startsWith(APP_BASE_PATH)) {
    const rest = pathname.slice(APP_BASE_PATH.length);
    return rest ? (rest.startsWith('/') ? rest : `/${rest}`) : '/';
  }
  return pathname || '/';
}

/** Full canonical URL for Supabase auth email redirectTo callbacks. */
export function toAppFullUrl(routePath: string): string {
  return `${window.location.origin}${toAppPath(routePath)}`;
}
