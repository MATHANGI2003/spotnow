export function calculateParkingPrice(hourlyRate, duration) {
  const hours = Number(duration) || 1
  const parkingFee = hourlyRate * hours
  const platformFee = Math.round(parkingFee * 0.08)
  return { hours, parkingFee, platformFee, serviceFee: platformFee, total: parkingFee + platformFee }
}
