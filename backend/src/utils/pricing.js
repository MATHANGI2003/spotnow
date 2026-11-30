/**
 * Authoritative server-side parking fee calculation.
 * @param {number} hourlyRate
 * @param {number|string} duration
 */
export function calculateParkingPrice(hourlyRate, duration) {
  const rate = Number(hourlyRate)
  const hours = Number(duration)

  if (!Number.isFinite(rate) || rate < 0) {
    throw new Error('Invalid hourly rate for pricing calculation.')
  }
  if (!Number.isFinite(hours) || hours < 1) {
    throw new Error('Invalid duration for pricing calculation.')
  }

  const parkingFee = Math.round(rate * hours)
  const platformFee = Math.round(parkingFee * 0.08)

  return {
    hours,
    parkingFee,
    platformFee,
    serviceFee: platformFee,
    total: parkingFee + platformFee,
  }
}
