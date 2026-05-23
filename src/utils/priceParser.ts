const MARKED_PRICE_PATTERNS = [
  /\$\s*([0-9]{1,3}(?:,[0-9]{3})*(?:\.[0-9]+)?|[0-9]+(?:\.[0-9]+)?|[0-9]+)/gi,
  /\bUSD\s*([0-9]{1,3}(?:,[0-9]{3})*(?:\.[0-9]+)?|[0-9]+(?:\.[0-9]+)?|[0-9]+)/gi,
  /\b([0-9]{1,3}(?:,[0-9]{3})*(?:\.[0-9]+)?|[0-9]+(?:\.[0-9]+)?|[0-9]+)\s*USD\b/gi
];

const BARE_PRICE_PATTERN = /\b([0-9]{1,3}(?:,[0-9]{3})*(?:\.[0-9]+)?|[0-9]+(?:\.[0-9]+)?|[0-9]+)\b/gi;

export function parsePrice(input: string): number | null {
  const text = input.trim();

  for (const pattern of MARKED_PRICE_PATTERNS) {
    pattern.lastIndex = 0;
    const match = pattern.exec(text);
    if (match?.[1]) {
      return normalizeUsdNumber(match[1], false);
    }
  }

  BARE_PRICE_PATTERN.lastIndex = 0;
  const bareMatch = BARE_PRICE_PATTERN.exec(text);
  return bareMatch?.[1] ? normalizeUsdNumber(bareMatch[1], true) : null;
}

export function extractPrices(input: string, maxMatches = 250): number[] {
  if (!input.trim()) {
    return [];
  }

  const matches: Array<{ index: number; end: number; value: number }> = [];
  const seen = new Set<string>();

  for (const pattern of MARKED_PRICE_PATTERNS) {
    pattern.lastIndex = 0;
    let match: RegExpExecArray | null;

    while ((match = pattern.exec(input)) && matches.length < maxMatches) {
      const raw = match[1];
      const value = normalizeUsdNumber(raw, false);

      if (value !== null) {
        const start = match.index;
        const end = match.index + match[0].length;
        const key = `${start}:${end}:${raw}`;
        if (!seen.has(key)) {
          seen.add(key);
          matches.push({ index: start, end, value });
        }
      }
    }
  }

  BARE_PRICE_PATTERN.lastIndex = 0;
  let bareMatch: RegExpExecArray | null;

  while ((bareMatch = BARE_PRICE_PATTERN.exec(input)) && matches.length < maxMatches) {
    const raw = bareMatch[1];
    const start = bareMatch.index;
    const end = start + raw.length;

    if (matches.some((match) => rangesOverlap(start, end, match.index, match.end))) {
      continue;
    }

    const value = normalizeUsdNumber(raw, true);
    if (value !== null) {
      matches.push({ index: start, end, value });
    }
  }

  return matches.sort((left, right) => left.index - right.index).map((match) => match.value);
}

export function normalizePriceText(input: string): string {
  return input
    .split(/\r?\n/)
    .map((line) => {
      const trimmed = line.trim();
      if (!trimmed) {
        return "";
      }

      const price = parsePrice(trimmed);
      return price === null ? trimmed : price.toFixed(2);
    })
    .join("\n");
}

function normalizeUsdNumber(raw: string, digitOnlyAsCents: boolean): number | null {
  const normalized = raw.replace(/,/g, "");
  const value = digitOnlyAsCents && /^\d+$/.test(normalized) ? Number(normalized) / 100 : Number(normalized);

  if (!Number.isFinite(value) || value < 0) {
    return null;
  }

  return value;
}

function rangesOverlap(leftStart: number, leftEnd: number, rightStart: number, rightEnd: number): boolean {
  return leftStart < rightEnd && rightStart < leftEnd;
}
