// Contraste WCAG 2.2 sin librerías: luminancia relativa y razón de contraste.

function canales(hex: string): [number, number, number] {
  if (!/^#[0-9a-fA-F]{6}$/.test(hex)) throw new Error(`Color inválido: «${hex}» (se espera #rrggbb)`);
  return [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255) as [number, number, number];
}

// Linealiza cada canal (sRGB → lineal) y pondera según la sensibilidad del ojo.
export function luminancia(hex: string): number {
  const [r, g, b] = canales(hex).map(c => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

// (L mayor + 0.05) / (L menor + 0.05), redondeado a dos decimales. El orden de los colores no importa.
export function contraste(a: string, b: string): number {
  const [mayor, menor] = [luminancia(a), luminancia(b)].sort((x, y) => y - x);
  return Math.round(((mayor + 0.05) / (menor + 0.05)) * 100) / 100;
}

// AA: 4.5 para texto normal, 3 para texto grande.
export function cumpleAA(texto: string, fondo: string, grande = false): boolean {
  return contraste(texto, fondo) >= (grande ? 3 : 4.5);
}
