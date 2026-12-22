const mongoose = require("mongoose");

// Client proofing galleries, opened from Client Access with a Gallery ID
const gallerySchema = new mongoose.Schema(
  {
    code: { type: String, required: true, unique: true, lowercase: true, trim: true },
    name: { type: String, required: true },
    page: { type: String, required: true }, // where the client is sent
  },
  { timestamps: true },
);

module.exports = mongoose.model("Gallery", gallerySchema);
