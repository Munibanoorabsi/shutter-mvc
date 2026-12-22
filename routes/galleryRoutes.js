const express = require("express");
const router = express.Router();
const controller = require("../controllers/galleryController");

router.get("/:code", controller.getGallery);

module.exports = router;
