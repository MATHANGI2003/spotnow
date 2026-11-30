import mongoose from 'mongoose'

const bookingSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, trim: true, index: true },
    listingId: { type: String, required: true, trim: true, index: true },
    listing: {
      name: { type: String, required: true, trim: true },
      location: { type: String, required: true, trim: true },
      city: { type: String, default: '', trim: true },
      image: { type: String, required: true, trim: true },
      pricePerHour: { type: Number, required: true, min: 0 },
    },
    parking: {
      date: { type: String, required: true, match: /^\d{4}-\d{2}-\d{2}$/ },
      entryTime: { type: String, required: true, match: /^\d{2}:\d{2}$/ },
      duration: { type: Number, required: true, min: 1, max: 72 },
      vehicleType: { type: String, required: true, trim: true },
      registration: { type: String, required: true, trim: true, uppercase: true },
    },
    customer: {
      name: { type: String, required: true, trim: true },
      phone: { type: String, required: true, trim: true },
      email: { type: String, default: '', trim: true, lowercase: true },
    },
    price: {
      hours: { type: Number, required: true, min: 1 },
      parkingFee: { type: Number, required: true, min: 0 },
      platformFee: { type: Number, required: true, min: 0 },
      serviceFee: { type: Number, required: true, min: 0 },
      total: { type: Number, required: true, min: 0 },
    },
    startAt: { type: Date, required: true, index: true },
    endAt: { type: Date, required: true, index: true },
    status: { type: String, enum: ['confirmed', 'cancelled'], default: 'confirmed', index: true },
    cancelledAt: { type: Date, default: null },
    emailReceipt: {
      status: { type: String, enum: ['sent', 'failed', 'pending'], default: 'pending' },
      provider: { type: String, default: 'smtp' },
      to: { type: String, default: '' },
      message: { type: String, default: '' },
      messageId: { type: String, default: '' },
      sentAt: { type: Date, default: null },
      error: { type: String, default: '' },
    },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: false,
      transform: (_doc, ret) => {
        delete ret._id
        delete ret.__v
        return ret
      },
    },
  },
)

bookingSchema.index({ listingId: 1, status: 1, startAt: 1, endAt: 1 })
bookingSchema.index({ createdAt: -1 })

const Booking = mongoose.model('Booking', bookingSchema)

export default Booking
