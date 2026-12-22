const express = require("express");
const router = express.Router();
const controller = require("../controllers/favoriteController");
const requireClientId = require("../middleware/clientId");

router.get("/", requireClientId, controller.getFavorites);
router.post("/", requireClientId, controller.addFavorites);
router.delete("/:photoId", requireClientId, controller.removeFavorite);

module.exports = router;
