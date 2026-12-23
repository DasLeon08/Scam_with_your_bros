/** The basis of all drawings. */
export const INK = "#1b1530";
export const S = (w: number, inner: string, vb = "0 0 100 100") =>
  `<svg viewBox="${vb}" width="${w}" height="${w}" xmlns="http://www.w3.org/2000/svg" stroke="${INK}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${inner}</svg>`;
