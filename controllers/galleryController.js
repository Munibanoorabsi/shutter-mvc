const Gallery = require("../models/galleryModel");

// GET /api/galleries/:code
async function getGallery(req, res) {
  try {
    const gallery = await Gallery.findOne({ code: String(req.params.code).toLowerCase().trim() });
    if (!gallery) return res.status(404).json({ message: "No gallery found with that ID" });
    res.json(gallery);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

module.exports = { getGallery };
