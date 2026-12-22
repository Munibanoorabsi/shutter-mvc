const Favorite = require("../models/favoriteModel");
const Photo = require("../models/photoModel");

// GET /api/favorites
async function getFavorites(req, res) {
  try {
    const favs = await Favorite.find({ clientId: req.clientId }).populate("photo").sort("-createdAt");
    res.json(favs.filter((f) => f.photo));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

// POST /api/favorites  { photoIds: [...] }
async function addFavorites(req, res) {
  try {
    const ids = Array.isArray(req.body.photoIds) ? req.body.photoIds : [];
    if (ids.length === 0) return res.status(400).json({ message: "Select at least one photo" });
    const photos = await Photo.find({ _id: { $in: ids } }).select("_id");
    await Favorite.bulkWrite(
      photos.map((p) => ({
        updateOne: {
          filter: { clientId: req.clientId, photo: p._id },
          update: { $setOnInsert: { clientId: req.clientId, photo: p._id } },
          upsert: true,
        },
      })),
    );
    res.status(201).json({ added: photos.length });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

// DELETE /api/favorites/:photoId
async function removeFavorite(req, res) {
  try {
    await Favorite.deleteOne({ clientId: req.clientId, photo: req.params.photoId });
    res.json({ message: "Removed" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

module.exports = { getFavorites, addFavorites, removeFavorite };
