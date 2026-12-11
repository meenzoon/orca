import type { ProviderRateLimits } from '../agent-usage/rate-limits/rate-limit-types'

export type StatusBarUsageProvider = ProviderRateLimits['provider']

export const STATUS_BAR_USAGE_PROVIDERS = [
  'claude',
  'codex',
  'gemini',
  'antigravity',
  'opencode-go',
  'kimi',
  'minimax',
  'grok',
  'cursor',
  'copilot',
  'zcode',
  'muse',
  'deepseek'
] as const satisfies readonly StatusBarUsageProvider[]

const providerIds: ReadonlySet<string> = new Set(STATUS_BAR_USAGE_PROVIDERS)

export function isStatusBarUsageProvider(value: unknown): value is StatusBarUsageProvider {
  return typeof value === 'string' && providerIds.has(value)
}

/** An empty order selects the automatic, highest-usage-first sort. */
export function normalizeStatusBarProviderOrder(value: unknown): StatusBarUsageProvider[] {
  return Array.isArray(value) ? [...new Set(value.filter(isStatusBarUsageProvider))] : []
}
