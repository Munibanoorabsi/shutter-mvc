require("dotenv").config();
const express = require("express");
const path = require("path");
const connectDB = require("./config/db");
const seed = require("./config/seed");
const photoRoutes = require("./routes/photoRoutes");
const favoriteRoutes = require("./routes/favoriteRoutes");
const galleryRoutes = require("./routes/galleryRoutes");

const app = express();
app.use(express.json());
app.get("/", (req, res) => res.redirect("/Home.html"));
app.use(express.static(path.join(__dirname, "public"))); // the original pages + public/js/app.js

app.use("/api/photos", photoRoutes);
app.use("/api/favorites", favoriteRoutes);
app.use("/api/galleries", galleryRoutes);

app.use((req, res) => {
  res.status(404).json({ message: `Route ${req.method} ${req.url} not found` });
});

app.use((err, req, res, next) => {
  res.status(400).json({ message: err.message });
});

const PORT = process.env.PORT || 3000;

// Connect to MongoDB, fill in the starting photos once, then start the server
connectDB()
  .then(seed)
  .then(() => {
    app.listen(PORT, () => console.log(`Shutter running at http://localhost:${PORT}`));
  });
