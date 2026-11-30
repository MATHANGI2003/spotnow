import nodemailer from 'nodemailer'
import { parseIstDateTime } from './bookingHelpers.js'

function formatIstExit(dateStr, entryTime, durationHours) {
  const start = parseIstDateTime(dateStr, entryTime)
  if (!start) return ''
  const end = new Date(start.getTime() + Number(durationHours || 0) * 60 * 60 * 1000)
  const istEnd = new Date(end.getTime() + 5.5 * 60 * 60 * 1000)
  const yyyy = istEnd.getUTCFullYear()
  const mm = String(istEnd.getUTCMonth() + 1).padStart(2, '0')
  const dd = String(istEnd.getUTCDate()).padStart(2, '0')
  const hh = String(istEnd.getUTCHours()).padStart(2, '0')
  const min = String(istEnd.getUTCMinutes()).padStart(2, '0')
  return `${yyyy}-${mm}-${dd} ${hh}:${min}`
}

export function formatBookingReceiptEmail(booking) {
  const hours = Number(booking.parking?.duration || 1)
  const hourLabel = hours === 1 ? '1 hr' : `${hours} hrs`
  const exitText = formatIstExit(booking.parking?.date, booking.parking?.entryTime, hours)
  const platformFee = booking.price?.platformFee ?? booking.price?.serviceFee ?? 0

  return [
    'SpotNow Parking Booking Confirmation',
    `Booking ID: ${booking.id}`,
    `Name: ${booking.customer?.name}`,
    `Email: ${booking.customer?.email}`,
    `Space: ${booking.listing?.name} (${booking.listing?.location})`,
    `Entry: ${booking.parking?.date} at ${booking.parking?.entryTime}`,
    exitText ? `Exit: ${exitText}` : null,
    `Duration: ${hourLabel}`,
    `Vehicle: ${booking.parking?.vehicleType} (${booking.parking?.registration})`,
    `Parking Fee: Rs.${booking.price?.parkingFee} (Rs.${booking.listing?.pricePerHour}/hr x ${hours})`,
    `Platform Fee: Rs.${platformFee}`,
    `Total Payable: Rs.${booking.price?.total}`,
    'Status: CONFIRMED. Show Booking ID at entry gate.',
  ]
    .filter(Boolean)
    .join('\n')
}

export function formatBookingCancellationEmail(booking) {
  return [
    'SpotNow Booking Cancelled',
    `Booking ID: ${booking.id}`,
    `Name: ${booking.customer?.name}`,
    `Space: ${booking.listing?.name}`,
    `Slot: ${booking.parking?.date} ${booking.parking?.entryTime} (${booking.parking?.registration})`,
    'Your SpotNow reservation has been cancelled.',
  ].join('\n')
}

function getEmailConfig() {
  const host = process.env.SMTP_HOST
  const user = process.env.EMAIL_USER || process.env.SMTP_USER
  const password = process.env.EMAIL_PASS || process.env.SMTP_PASSWORD
  const from = process.env.EMAIL_FROM || user

  if (!host || !user || !password || !from) {
    throw new Error('Email settings (SMTP_HOST, EMAIL_USER, EMAIL_PASS, EMAIL_FROM) are incomplete.')
  }

  const port = Number(process.env.SMTP_PORT) || 465
  return {
    host,
    port,
    secure: process.env.SMTP_SECURE
      ? process.env.SMTP_SECURE.toLowerCase() === 'true'
      : port === 465,
    auth: { user, pass: password },
    from,
  }
}

export function getEmailProviderInfo() {
  try {
    const config = getEmailConfig()
    return { provider: 'smtp', isLive: true, from: config.from }
  } catch {
    return { provider: 'smtp', isLive: false, from: process.env.EMAIL_FROM || process.env.SMTP_USER || '' }
  }
}

export async function dispatchEmail({ to, message, booking }) {
  try {
    const config = getEmailConfig()
    if (!to) throw new Error('No customer email address is available for email delivery.')

    const transporter = nodemailer.createTransport({
      host: config.host,
      port: config.port,
      secure: config.secure,
      auth: config.auth,
    })
    const info = await transporter.sendMail({
      from: config.from,
      to,
      subject: `SpotNow ${booking?.status === 'cancelled' ? 'booking cancelled' : 'booking confirmation'}${booking?.id ? ` - ${booking.id}` : ''}`,
      text: message,
    })

    return {
      status: 'sent',
      provider: 'smtp',
      to,
      message,
      messageId: info.messageId || '',
      sentAt: new Date(),
      error: '',
    }
  } catch (error) {
    console.error(`[SpotNow Email Error -> ${to || 'missing recipient'}]:`, error?.message || error)
    return {
      status: 'failed',
      provider: 'smtp',
      to: to || '',
      message,
      messageId: '',
      sentAt: null,
      error: error?.message || 'Email delivery failed.',
    }
  }
}

export function sendBookingReceiptEmail(booking) {
  return dispatchEmail({
    to: booking.customer?.email,
    message: formatBookingReceiptEmail(booking),
    booking,
  })
}

export function sendBookingCancellationEmail(booking) {
  return dispatchEmail({
    to: booking.customer?.email,
    message: formatBookingCancellationEmail(booking),
    booking,
  })
}
