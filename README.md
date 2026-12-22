# Shutter (dynamic) — Express + MongoDB, MVC

The original Shutter HTML pages, unchanged except one `<script>` line on the gallery and client-access pages, served by an Express API in the same layout as `accessify-mvc`.

## Run
Double-click `START-WINDOWS.bat` (Windows) or `START-MAC.command` (Mac). Or:
```bash
npm install
npm run dev    # nodemon -> http://localhost:3000
```
`MONGO_URI` and `PORT` can be set as environment variables. Without a MongoDB the built-in one starts and saves to `./data`.

## Layout
```
app.js                      server, routes, static files
config/db.js                Mongo connection (falls back to built-in MongoDB)
config/seed.js              first-run data: 15 photos per category, 2 client galleries
models/                     photoModel, favoriteModel, galleryModel
controllers/                photoController, favoriteController, galleryController
routes/                     photoRoutes, favoriteRoutes, galleryRoutes
middleware/clientId.js      "X-Client-Id" header -> req.clientId (favorites per browser)
public/*.html               copied from the zip
public/js/app.js            NEW: all the dynamic front-end code
```

## API
| Method | Path | What |
|---|---|---|
| GET | /api/photos?category=wedding\|couples&q= | gallery photos, searchable |
| GET | /api/favorites | this browser's favorites |
| POST | /api/favorites | `{photoIds:[...]}` |
| DELETE | /api/favorites/:photoId | remove one |
| GET | /api/galleries/:code | client gallery by Gallery ID |
