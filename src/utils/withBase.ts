/** Ба роҳҳои мутлақ ("/img.png") пешванди base-ро илова мекунад (барои GitHub Pages: /Shkola_le/). */
export function withBase(path: string | undefined): string | undefined {
  if (!path || !path.startsWith('/') || path.startsWith('//')) return path
  return import.meta.env.BASE_URL.replace(/\/$/, '') + path
}
