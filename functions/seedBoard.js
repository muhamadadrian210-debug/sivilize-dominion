const admin = require("firebase-admin");

// Initialize with default credentials
// For local execution, you might need to set GOOGLE_APPLICATION_CREDENTIALS
// or use the emulator. Since we are just prototyping, we'll assume we run this against the emulator or with proper auth.
admin.initializeApp({
  projectId: "sivilize-dominion"
});

const db = admin.firestore();

// 40 tiles for standard monopoly-style board
const tiles = [
  { id: 0, name: "Start", type: "START" },
  { id: 1, name: "Jakarta", type: "PROPERTY", price: 60, rent: 2 },
  { id: 2, name: "Community Fund", type: "COMMUNITY_FUND" },
  { id: 3, name: "Bandung", type: "PROPERTY", price: 60, rent: 4 },
  { id: 4, name: "Income Tax", type: "TAX" },
  { id: 5, name: "Gambir Station", type: "STATION", price: 200 },
  { id: 6, name: "Surabaya", type: "PROPERTY", price: 100, rent: 6 },
  { id: 7, name: "Opportunity", type: "OPPORTUNITY" },
  { id: 8, name: "Semarang", type: "PROPERTY", price: 100, rent: 6 },
  { id: 9, name: "Malang", type: "PROPERTY", price: 120, rent: 8 },
  { id: 10, name: "Jail / Just Visiting", type: "JAIL" },
  { id: 11, name: "Denpasar", type: "PROPERTY", price: 140, rent: 10 },
  { id: 12, name: "Electric Company", type: "UTILITY", price: 150 },
  { id: 13, name: "Lombok", type: "PROPERTY", price: 140, rent: 10 },
  { id: 14, name: "Kupang", type: "PROPERTY", price: 160, rent: 12 },
  { id: 15, name: "Pasar Senen Station", type: "STATION", price: 200 },
  { id: 16, name: "Makassar", type: "PROPERTY", price: 180, rent: 14 },
  { id: 17, name: "Community Fund", type: "COMMUNITY_FUND" },
  { id: 18, name: "Manado", type: "PROPERTY", price: 180, rent: 14 },
  { id: 19, name: "Palu", type: "PROPERTY", price: 200, rent: 16 },
  { id: 20, name: "Free Parking", type: "FREE_PARKING" },
  { id: 21, name: "Balikpapan", type: "PROPERTY", price: 220, rent: 18 },
  { id: 22, name: "Opportunity", type: "OPPORTUNITY" },
  { id: 23, name: "Samarinda", type: "PROPERTY", price: 220, rent: 18 },
  { id: 24, name: "Pontianak", type: "PROPERTY", price: 240, rent: 20 },
  { id: 25, name: "Tugu Station", type: "STATION", price: 200 },
  { id: 26, name: "Medan", type: "PROPERTY", price: 260, rent: 22 },
  { id: 27, name: "Padang", type: "PROPERTY", price: 260, rent: 22 },
  { id: 28, name: "Water Works", type: "UTILITY", price: 150 },
  { id: 29, name: "Palembang", type: "PROPERTY", price: 280, rent: 24 },
  { id: 30, name: "Go To Jail", type: "GO_TO_JAIL" },
  { id: 31, name: "Batam", type: "PROPERTY", price: 300, rent: 26 },
  { id: 32, name: "Pekanbaru", type: "PROPERTY", price: 300, rent: 26 },
  { id: 33, name: "Community Fund", type: "COMMUNITY_FUND" },
  { id: 34, name: "Aceh", type: "PROPERTY", price: 320, rent: 28 },
  { id: 35, name: "Bandung Station", type: "STATION", price: 200 },
  { id: 36, name: "Opportunity", type: "OPPORTUNITY" },
  { id: 37, name: "Papua", type: "PROPERTY", price: 350, rent: 35 },
  { id: 38, name: "Luxury Tax", type: "TAX" },
  { id: 39, name: "Oebobo (Special)", type: "PROPERTY", price: 400, rent: 50 },
];

async function seed() {
  console.log("Seeding board tiles...");
  const batch = db.batch();
  for (const tile of tiles) {
    const ref = db.collection("board_tiles").doc(tile.id.toString());
    batch.set(ref, tile);
  }
  await batch.commit();
  console.log("Seeding complete!");
}

seed().catch(console.error);
