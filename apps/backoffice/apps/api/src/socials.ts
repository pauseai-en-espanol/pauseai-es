import { socialSearch } from '@backoffice/domain/socials';
import { type RawBuilder, sql } from 'kysely';

/**
 * Whether `address`, a profile on a social network as it is stored, is what a search looks for (PLAN R123): the one a
 * link leads to, or whoever's user name starts so. The name is what its address ends in, after the last `/`, or `=`
 * for whoever has only a number, so nobody is found by the name of the network they are on.
 */
export const socialIs = (address: RawBuilder<unknown>, q: string): RawBuilder<unknown> => {
  const sought = socialSearch(q);
  return sought === undefined
    ? sql`false`
    : 'address' in sought
      ? sql`${address} = ${sought.address}`
      : sql`starts_with(lower(regexp_replace(${address}, '^.*[/=]@?', '')), ${sought.starts})`;
};
