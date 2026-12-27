/**
 * `run`, once at a time: a call while one is under way gets that one's result instead of starting another (the
 * delivery of emails to members: two people pressing at once start it once).
 */
export const singleFlight = <T>(run: () => Promise<T>): (() => Promise<T>) => {
  let current: Promise<T> | undefined;
  return () => {
    current ??= run().finally(() => {
      current = undefined;
    });
    return current;
  };
};
