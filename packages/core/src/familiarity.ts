/**
 * File/project familiarity system.
 * Tracks interaction frequency → New → Familiar → Expert → Nostalgic.
 */

export type FamiliarityLevel = 'new' | 'familiar' | 'expert' | 'nostalgic'

export interface FamiliarityEntry {
  touches: number
  lastTouched: string  // ISO date
}

export type FamiliarityMap = Record<string, FamiliarityEntry>

/** Determine familiarity level based on touches and recency */
export function getFamiliarityLevel(entry: FamiliarityEntry | undefined): FamiliarityLevel {
  if (!entry || entry.touches === 0) return 'new'

  const daysSinceLastTouch = Math.floor(
    (Date.now() - new Date(entry.lastTouched).getTime()) / 86400000
  )

  if (daysSinceLastTouch >= 30 && entry.touches >= 10) return 'nostalgic'
  if (entry.touches >= 50) return 'expert'
  if (entry.touches >= 10) return 'familiar'
  return 'new'
}

/** Update familiarity map with new file interactions */
export function updateFamiliarity(
  map: FamiliarityMap,
  filePaths: string[],
  date: string,
): FamiliarityMap {
  const updated = { ...map }

  for (const filePath of filePaths) {
    const key = normalizeFilePath(filePath)
    const existing = updated[key]
    updated[key] = {
      touches: (existing?.touches ?? 0) + 1,
      lastTouched: date,
    }
  }

  return updated
}

/** Normalize file path for consistent tracking */
function normalizeFilePath(p: string): string {
  // Remove home directory prefix for privacy, keep relative structure
  return p.replace(/^\/Users\/[^/]+\//, '~/')
}

/** Get top files by familiarity */
export function getTopFiles(map: FamiliarityMap, limit = 10): Array<{ path: string; level: FamiliarityLevel; touches: number }> {
  return Object.entries(map)
    .map(([path, entry]) => ({
      path,
      level: getFamiliarityLevel(entry),
      touches: entry.touches,
    }))
    .sort((a, b) => b.touches - a.touches)
    .slice(0, limit)
}
