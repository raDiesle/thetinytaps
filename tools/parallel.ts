/**
 * Runs `work` on every item, at most `limit` at a time, and resolves once all are done (rejecting with the first
 * failure, as `Promise.all` does). For many files or requests: one after the other the disk or the network waits, all
 * at once the files or connections run out.
 */
export async function inParallel<T>(items: readonly T[], limit: number, work: (item: T) => Promise<unknown>) {
  let next = 0;
  await Promise.all(
    Array.from({ length: Math.min(limit, items.length) }, async () => {
      while (next < items.length) await work(items[next++]);
    }),
  );
}
