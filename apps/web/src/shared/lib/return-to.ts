export function returnPath(params: URLSearchParams): string {
  const path = params.get('return_to');
  if (
    !path ||
    path.length > 512 ||
    !/^\/(games|join|profile|notifications)([/?#]|$)/.test(path) ||
    path.includes('\\') ||
    path.includes('://') ||
    /\s/.test(path)
  ) {
    return '/games';
  }
  const url = new URL(path, 'https://local.invalid');
  return url.pathname === path.split(/[?#]/)[0] ? path : '/games';
}
