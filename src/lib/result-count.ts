import { number } from '@/i18n/format'
import { t } from '@/i18n/site'

export function resultCount(count: number) {
  const n = number(count)
  return count === 1 ? t('{n} result', { n }) : t('{n} results', { n })
}
