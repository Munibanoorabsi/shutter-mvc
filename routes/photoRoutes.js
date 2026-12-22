const express = require("express");
const router = express.Router();
const controller = require("../controllers/photoController");

router.get("/", controller.getPhotos);

module.exports = router;
