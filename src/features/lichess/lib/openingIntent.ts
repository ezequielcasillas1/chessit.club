/**
 * Detect when coach should enrich with Lichess opening explorer.
 * Keeps deterministic coach as base; third-party only when relevant.
 */
export function wantsOpeningEnrichment(message: string): boolean {
  const m = message.toLowerCase();
  return /\b(opening|openings|explorer|eco|book move|theory|named opening|what opening|this opening)\b/.test(
    m,
  );
}
