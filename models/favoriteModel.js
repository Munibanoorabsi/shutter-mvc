const mongoose = require("mongoose");

// A visitor has no account: the browser keeps a random clientId and sends it.
const favoriteSchema = new mongoose.Schema(
  {
    clientId: { type: String, required: true, index: true },
    photo: { type: mongoose.Schema.Types.ObjectId, ref: "Photo", required: true },
  },
  { timestamps: true },
);
favoriteSchema.index({ clientId: 1, photo: 1 }, { unique: true });

module.exports = mongoose.model("Favorite", favoriteSchema);
