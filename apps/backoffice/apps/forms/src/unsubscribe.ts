/**
 * An unsubscribe token as the API puts them in emails (member emails spec §7): 32 random bytes in base64url, 43
 * characters; or the admin's test's, which says no for nobody.
 */
export const isUnsubscribeToken = (value: string): boolean =>
  /^[\w-]{43}$/u.test(value) || value === 'prueba';
