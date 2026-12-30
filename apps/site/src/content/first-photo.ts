import type { ShownHomeBlock } from '@backoffice/domain/home';

/**
 * The home page's blocks for one visit: its photos begin with any of them and follow in the order they were given, for
 * whoever comes back to find another. Turned round here, on the server, so it's the first one the page asks for.
 */
export const fromAnyPhoto = (
  blocks: readonly ShownHomeBlock[],
  random: () => number = Math.random,
): ShownHomeBlock[] =>
  blocks.map((block) => {
    if (block.type !== 'photos') {
      return block;
    }
    const first = Math.floor(random() * block.photos.length);
    return { ...block, photos: [...block.photos.slice(first), ...block.photos.slice(0, first)] };
  });
