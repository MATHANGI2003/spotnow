const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || 'https://spotnow-liard.vercel.app'
).replace(/\/$/, '')

export class ApiError extends Error {
  constructor(status, message, errors = {}) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.errors = errors
  }
}

async function request(path, options = {}) {
  const url = `${API_BASE_URL}${path}`
  const { headers, ...rest } = options

  let response
  try {
    response = await fetch(url, {
      ...rest,
      headers: {
        ...(rest.body !== undefined ? { 'Content-Type': 'application/json' } : {}),
        ...headers,
      },
    })
  } catch (networkError) {
    if (networkError?.name === 'AbortError') throw networkError
    throw new ApiError(0, 'Unable to connect to the SpotNow server. Please ensure the backend is running.')
  }

  let data = null
  const contentType = response.headers.get('content-type') || ''
  if (contentType.includes('application/json')) {
    data = await response.json().catch(() => null)
  }

  if (!response.ok) {
    const fallbackMessage =
      response.status >= 500
        ? 'The SpotNow server encountered an error. Please try again.'
        : 'Request could not be completed.'
    throw new ApiError(
      response.status,
      data?.message || fallbackMessage,
      data?.errors || {},
    )
  }

  return data
}

export async function fetchListings(params = {}, signal) {
  const query = new URLSearchParams()
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== '' && value !== false && value !== 'All') {
      query.set(key, String(value))
    }
  }
  const qs = query.toString()
  return request(`/api/listings${qs ? `?${qs}` : ''}`, { signal })
}

export async function fetchListingById(id, signal) {
  return request(`/api/listings/${encodeURIComponent(id)}`, { signal })
}

export async function fetchBookings(params = {}, signal) {
  const query = new URLSearchParams()
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== '') {
      query.set(key, String(value))
    }
  }
  const qs = query.toString()
  return request(`/api/bookings${qs ? `?${qs}` : ''}`, { signal })
}

export async function fetchBookingById(id, signal) {
  return request(`/api/bookings/${encodeURIComponent(id)}`, { signal })
}

export async function createBooking(payload) {
  return request('/api/bookings', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export async function cancelBookingById(id) {
  return request(`/api/bookings/${encodeURIComponent(id)}/cancel`, {
    method: 'PATCH',
  })
}

export async function resendBookingEmailById(id) {
  return request(`/api/bookings/${encodeURIComponent(id)}/resend-email`, {
    method: 'POST',
  })
}
