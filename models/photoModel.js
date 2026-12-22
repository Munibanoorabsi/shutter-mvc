const mongoose = require("mongoose");

const photoSchema = new mongoose.Schema(
  {
    category: { type: String, enum: ["wedding", "couples"], required: true },
    title: { type: String, required: true, trim: true }, // used as alt text and for search
    tags: [{ type: String, lowercase: true, trim: true }],
    thumbUrl: { type: String, required: true },
    fullUrl: { type: String, required: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true },
);

module.exports = mongoose.model("Photo", photoSchema);
