import mongoose from 'mongoose'

const reviewSchema = new mongoose.Schema(
  {
    id: { type: mongoose.Schema.Types.Mixed, required: true },
    name: { type: String, required: true, trim: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    date: { type: String, required: true, trim: true },
    text: { type: String, required: true, trim: true },
  },
  { _id: false },
)

const parkingListingSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, trim: true, index: true },
    name: { type: String, required: true, trim: true },
    location: { type: String, required: true, trim: true },
    area: { type: String, required: true, trim: true },
    city: { type: String, required: true, trim: true, index: true },
    state: { type: String, required: true, trim: true },
    address: { type: String, required: true, trim: true },
    distance: { type: Number, required: true, min: 0 },
    pricePerHour: { type: Number, required: true, min: 0 },
    rating: { type: Number, required: true, min: 0, max: 5, default: 4.5 },
    reviewCount: { type: Number, required: true, min: 0, default: 0 },
    type: { type: String, enum: ['Covered', 'Open'], required: true },
    available: { type: Boolean, default: true },
    totalSlots: { type: Number, default: 30, min: 1 },
    evCharging: { type: Boolean, default: false },
    security: { type: Boolean, default: false },
    cctv: { type: Boolean, default: false },
    access24Hours: { type: Boolean, default: false },
    vehicleTypes: {
      type: [String],
      required: true,
      validate: {
        validator: (value) => Array.isArray(value) && value.length > 0,
        message: 'At least one supported vehicle type is required.',
      },
    },
    facilities: { type: [String], default: [] },
    image: { type: String, required: true, trim: true },
    galleryImages: { type: [String], default: [] },
    marker: {
      x: { type: Number, required: true, min: 0, max: 100 },
      y: { type: Number, required: true, min: 0, max: 100 },
    },
    description: { type: String, required: true, trim: true },
    accessInstructions: { type: String, required: true, trim: true },
    conditions: { type: String, required: true, trim: true },
    reviews: { type: [reviewSchema], default: [] },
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

parkingListingSchema.index({ city: 1, pricePerHour: 1, distance: 1 })
parkingListingSchema.index({ name: 'text', location: 'text', area: 'text', city: 'text' })

const ParkingListing = mongoose.model('ParkingListing', parkingListingSchema)

export default ParkingListing
