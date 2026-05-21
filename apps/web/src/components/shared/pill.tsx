/**
 * Pill — re-export of Badge.
 *
 * The Badge component (ui/badge.tsx) was already reskinned in Phase 2 to match
 * the Remix Pill API (variants: neutral | primary | success | warning | danger |
 * gold | info | outline | dark; sizes: sm | md | lg). There is no need for a
 * separate implementation — this file simply re-exports Badge under the Pill name
 * so callers that import `shared/pill` get the same component.
 */
export { Badge as Pill, badgeVariants as pillVariants } from '@/components/ui/badge';
export type { BadgeProps as PillProps } from '@/components/ui/badge';
