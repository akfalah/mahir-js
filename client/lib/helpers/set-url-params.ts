// updates one query param in the address bar without navigating or re-rendering the page
export function setUrlParam(key: string, value: string | null) {
  const url = new URL(window.location.href);

  if (value) url.searchParams.set(key, value);
  else url.searchParams.delete(key);

  // keep history.state: Next.js stores its router state there
  window.history.replaceState(window.history.state, '', url);
}
