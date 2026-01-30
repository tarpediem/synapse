/**
 * Fetch with automatic retry on failure
 */

export interface RetryOptions {
  maxRetries?: number
  retryDelayMs?: number
  backoffMultiplier?: number
  maxDelayMs?: number
  shouldRetry?: (error: Error, attempt: number) => boolean
}

const defaultOptions: Required<RetryOptions> = {
  maxRetries: 3,
  retryDelayMs: 1000,
  backoffMultiplier: 2,
  maxDelayMs: 10000,
  shouldRetry: (error: Error, attempt: number) => {
    // Retry on network errors and 5xx responses
    if (error.message.includes('HTTP 5')) return true
    if (error.message.includes('Failed to fetch')) return true
    if (error.message.includes('NetworkError')) return true
    if (error.message.includes('ECONNREFUSED')) return true
    return attempt < 2 // Always retry at least once
  }
}

function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms))
}

export async function fetchWithRetry<T>(
  url: string,
  init?: RequestInit,
  options?: RetryOptions
): Promise<T> {
  const opts = { ...defaultOptions, ...options }
  let lastError: Error | null = null

  for (let attempt = 0; attempt <= opts.maxRetries; attempt++) {
    try {
      const response = await fetch(url, init)
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`)
      }
      
      return await response.json()
    } catch (error) {
      lastError = error instanceof Error ? error : new Error(String(error))
      
      if (attempt < opts.maxRetries && opts.shouldRetry(lastError, attempt)) {
        const delay = Math.min(
          opts.retryDelayMs * Math.pow(opts.backoffMultiplier, attempt),
          opts.maxDelayMs
        )
        console.warn(
          `[fetchWithRetry] Attempt ${attempt + 1}/${opts.maxRetries + 1} failed for ${url}, ` +
          `retrying in ${delay}ms: ${lastError.message}`
        )
        await sleep(delay)
      }
    }
  }

  throw lastError || new Error('Unknown fetch error')
}

/**
 * Create a specialized fetcher for OpenClaw API
 */
export function createOpenClawFetcher(baseUrl: string = '/api') {
  return async <T>(
    endpoint: string,
    options?: RetryOptions
  ): Promise<T> => {
    const url = `${baseUrl}${endpoint.startsWith('/') ? endpoint : `/${endpoint}`}`
    return fetchWithRetry<T>(url, undefined, options)
  }
}
