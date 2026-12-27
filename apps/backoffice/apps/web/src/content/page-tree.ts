/** Pages by their address, each after the one it hangs from, and how many of them it hangs from. */
export const pageTree = <T extends { path: string }>(
  pages: readonly T[],
): { page: T; depth: number }[] => {
  const paths = new Set(pages.map(({ path }) => path));
  const above = (path: string): number =>
    path
      .split('/')
      .slice(2)
      .filter((_, index) =>
        paths.has(
          path
            .split('/')
            .slice(0, index + 2)
            .join('/'),
        ),
      ).length;
  // A slash sorts before a hyphen here, so /riesgos/empleo comes right after /riesgos and before /riesgos-futuros.
  const key = (path: string) => path.replaceAll('/', '\u0001');
  return pages
    .toSorted((a, b) => (key(a.path) < key(b.path) ? -1 : 1))
    .map((page) => ({ page, depth: above(page.path) }));
};
