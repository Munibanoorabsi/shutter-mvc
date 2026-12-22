const Photo = require("../models/photoModel");
const Gallery = require("../models/galleryModel");

// The 15 photos that were hard-coded in Wedding.html and Couples-Engagement.html
const IDS = [
  "1519741497674-611481863552", "1511285560929-80b456fea0bc", "1537633552985-df8429e8048b",
  "1523438885200-e635ba2c371e", "1465495976277-4387d4b0e4a6", "1507504031003-b417219a0fde",
  "1529636798458-92182e662485", "1519225421980-715cb0215aed", "1515934751635-c81c6bc9a2d8",
  "1511795409834-ef04bbd61622", "1520857014576-2c4f4c972b57", "1508214751196-bcfd4ca60f91",
  "1532712938310-34cb3982ef74", "1519167758481-83f550bb49b3", "1507504031003-b417219a0fde",
];
const TAGS = {
  wedding: ["wedding", "bride", "groom", "ceremony"],
  couples: ["couples", "engagement", "portrait"],
};

// Fills an empty database once; later runs leave your data alone.
async function seed() {
  if ((await Photo.countDocuments()) === 0) {
    const docs = [];
    for (const category of ["wedding", "couples"]) {
      IDS.forEach((id, i) =>
        docs.push({
          category,
          title: `Engagement photo ${i + 1}`,
          tags: TAGS[category],
          thumbUrl: `https://images.unsplash.com/photo-${id}?w=700`,
          fullUrl: `https://images.unsplash.com/photo-${id}?w=1200`,
          order: i + 1,
        }),
      );
    }
    await Photo.insertMany(docs);
    console.log(`Seeded ${docs.length} photos`);
  }
  if ((await Gallery.countDocuments()) === 0) {
    await Gallery.insertMany([
      { code: "instagram", name: "Instagram proofing gallery", page: "/Instagram.html" },
      { code: "gallery", name: "Proofing gallery", page: "/Wedding.html" },
      { code: "couples", name: "Couples proofing gallery", page: "/Couples-Engagement.html" },
    ]);
    console.log("Seeded client galleries (IDs: gallery, couples)");
  }
}

module.exports = seed;
