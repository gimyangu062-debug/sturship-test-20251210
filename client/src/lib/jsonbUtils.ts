/**
 * JSONB normalization utilities
 * Handles various JSONB payload shapes from Postgres:
 * - Stringified JSON
 * - Keyed objects (questionId: value)
 * - Arrays
 */

/**
 * Normalize JSONB field to array format
 * Handles stringified JSON, keyed objects, and arrays
 */
export function normalizeJsonbToArray<T = any>(data: any): T[] | null {
  if (!data) return null;
  
  // If already an array, return it
  if (Array.isArray(data)) {
    return data as T[];
  }
  
  // If string, try to parse it
  if (typeof data === 'string') {
    try {
      const parsed = JSON.parse(data);
      // After parsing, recursively normalize
      return normalizeJsonbToArray<T>(parsed);
    } catch (error) {
      console.warn('Failed to parse JSONB array:', error);
      return null;
    }
  }
  
  // If object (keyed by questionId or index), convert to array
  if (typeof data === 'object' && data !== null) {
    // Convert object to array sorted by numeric keys
    const keys = Object.keys(data).sort((a, b) => {
      const numA = parseInt(a);
      const numB = parseInt(b);
      // If both are valid numbers, sort numerically
      if (!isNaN(numA) && !isNaN(numB)) {
        return numA - numB;
      }
      // Otherwise, sort as strings
      return a.localeCompare(b);
    });
    
    return keys.map(key => data[key]) as T[];
  }
  
  return null;
}

/**
 * Normalize JSONB scores object
 * Handles stringified JSON and objects, converts string values to numbers
 */
export function normalizeJsonbScores(scores: any): Record<string, number> | null {
  if (!scores) return null;
  
  // If string, try to parse it
  if (typeof scores === 'string') {
    try {
      const parsed = JSON.parse(scores);
      return normalizeJsonbScores(parsed);
    } catch (error) {
      console.warn('Failed to parse JSONB scores:', error);
      return null;
    }
  }
  
  // If object, convert all values to numbers
  if (typeof scores === 'object' && scores !== null && !Array.isArray(scores)) {
    const normalized: Record<string, number> = {};
    for (const [key, value] of Object.entries(scores)) {
      const numValue = Number(value);
      // Only include valid numbers (not NaN)
      if (!isNaN(numValue)) {
        normalized[key] = numValue;
      } else {
        console.warn(`Invalid score value for key ${key}:`, value);
      }
    }
    return normalized;
  }
  
  return null;
}

/**
 * Normalize test result data
 * Applies normalization to answers and scores fields
 * Falls back to original data if normalization fails
 */
export function normalizeTestResult<T extends { answers?: any; scores?: any }>(result: T): T {
  if (!result) return result;
  
  const normalized: T = { ...result };
  
  // Normalize answers field if present
  if ('answers' in normalized && normalized.answers !== undefined) {
    try {
      const normalizedAnswers = normalizeJsonbToArray(normalized.answers);
      // Only update if normalization succeeded and returned non-null
      if (normalizedAnswers !== null) {
        (normalized as any).answers = normalizedAnswers;
      }
      // If normalization returned null, keep original data
    } catch (error) {
      console.warn('Failed to normalize answers, keeping original data:', error);
      // Keep original data on error
    }
  }
  
  // Normalize scores field if present
  if ('scores' in normalized && normalized.scores !== undefined) {
    try {
      const normalizedScores = normalizeJsonbScores(normalized.scores);
      // Only update if normalization succeeded and returned non-null
      if (normalizedScores !== null) {
        (normalized as any).scores = normalizedScores;
      }
      // If normalization returned null, keep original data
    } catch (error) {
      console.warn('Failed to normalize scores, keeping original data:', error);
      // Keep original data on error
    }
  }
  
  return normalized;
}
