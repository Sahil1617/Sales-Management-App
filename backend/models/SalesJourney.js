const mongoose = require("mongoose");

const salesJourneySchema = new mongoose.Schema(
  {
    salesMember: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    companyName: { type: String, required: true, trim: true },
    gstNo: { type: String },
    clientName: { type: String, trim: true }, // OPTIONAL if captured later
    clientEmail: { type: String, trim: true },
    clientPhone: {
      type: String,
      required: true,
      match: [/^\d{10}$/, "Enter a valid 10-digit phone number"],
    },
    location: { type: String, required: true },
    requirementOption: {
      type: String,
      enum: [
        "Web Development",
        "App Development",
        "IoT",
        "UI/UX",
        "AI/ML",
        "ERP & CRM Systems",
        "Custom Software Development",
        "MVP to Product",
      ],
    },
    requirements: { type: String, required: true }, // Initial requirements

    budget: { type: Number }, // Client's budget
    requirementPrice: { type: Number }, // Price for selected requirementOption
    requirementPriceRange: {
      min: { type: Number },
      max: { type: Number },
    },
    // Products proposed / discussed for this journey
    products: [{ type: String }],
    
    // --- NEW FIELDS ---
    attendanceMarked: { type: Boolean, default: false },
    attendanceMarkedAt: { type: Date },
    attendanceLocation: {
      lat: Number,
      lng: Number,
      markedAt: Date,
      address: String,
    },
    meetClosed: { type: Boolean, default: false },
    meetClosedAt: { type: Date },
    finalRequirements: { type: String }, // Actual requirements after closure
    feedback: { type: String },
    quoteSentAt: { type: Date },
    quoteFileUrl: { type: String }, // Store S3/ImageKit URL or local path of quote
    // ✅ For live tracking
    currentLocation: {
      lat: Number,
      lng: Number,
      updatedAt: Date,
    },
    route: {
  start: {
    lat: Number,
    lng: Number
  },
  end: {
    lat: Number,
    lng: Number
  },
  calculatedAt: Date,
},
    callLogs: [
      {
        type: { type: String, enum: ["talked", "not-talked", "meeting"], required: true },
        comment: String,
        nextCallAt: Date,
        meetingStatus: { type: String, enum: ["interested", "warm", "cold"], default: null },
        meetingDetails: String,
        createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
      }
    ],
  },
  { timestamps: true }
);

module.exports = mongoose.model("SalesJourney", salesJourneySchema);
