// Status vocabularies — the single source for DB select options, API values and UI
// labels (conventions §4). Values are lowercase snake_case. Each status is defined
// once as an `as const` array; the union type is derived from it.
//
// Transitions and guards are runtime domain logic and live in @laneforge/core, not here.
// Only statuses whose values are fixed by conventions §4 are defined. Others named in the
// docs (e.g. EnrolmentStatus) are intentionally omitted until their values are specified —
// an agent never invents a status value (conventions §8).

export const BOOKING_STATUSES = [
  'pending',
  'confirmed',
  'completed',
  'cancelled',
  'no_show',
] as const;
export type BookingStatus = (typeof BOOKING_STATUSES)[number];

export const PAYMENT_STATUSES = ['created', 'paid', 'failed', 'refunded'] as const;
export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];
