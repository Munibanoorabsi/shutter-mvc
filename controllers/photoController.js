const Photo = require("../models/photoModel");

const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// GET /api/photos?category=wedding|couples&q=text
async function getPhotos(req, res) {
  try {
    const filter = {};
    if (req.query.category) filter.category = req.query.category;
    const q = String(req.query.q || "").trim();
    if (q) {
      const rx = new RegExp(escape(q), "i");
      filter.$or = [{ title: rx }, { tags: rx }, { category: rx }];
    }
    const photos = await Photo.find(filter).sort("category order");
    res.json(photos);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

module.exports = { getPhotos };
