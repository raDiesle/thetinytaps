// A file that failed to load (a recording missing on the media host, a chunk the server refuses with 429, no network)
// is not asked for again at once: what asks for it may ask again and again by itself – a reminder line every 7 s, a
// render, a hover – and each ask would download it anew, without end, while the server only answers „too many“ the
// more (user request, 21 December 2026: „es sollte zu keinen Endlosschleifen führen in der Anwendung“). So every
// loader that forgets a failure to try again later remembers it here and tries again only after `RETRY_AFTER_MS`.

/** How long a failed file is not asked for again: long enough that no loop hammers a server, short enough that a network back again is used soon. */
export const RETRY_AFTER_MS = 30_000;

/** Which keys failed and when, for one loader. */
export interface FailureMemory {
  /** Whether `key` may be asked for now: it never failed, or failed `RETRY_AFTER_MS` ago or longer. */
  mayTry(key: string): boolean;
  /** Notes that loading `key` failed just now. */
  failed(key: string): void;
  /** Notes that `key` came: it may fail anew later and count from then. */
  loaded(key: string): void;
}

/** A memory of failed loads, one per loader (its keys are its own: a URL, a language, an id). */
export function failureMemory(): FailureMemory {
  const failedAt = new Map<string, number>();
  return {
    mayTry: (key) => {
      const at = failedAt.get(key);
      return at === undefined || Date.now() - at >= RETRY_AFTER_MS;
    },
    failed: (key) => void failedAt.set(key, Date.now()),
    loaded: (key) => void failedAt.delete(key),
  };
}
