"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const admin = require("firebase-admin");
// Initialize Firebase Admin if not already initialized
if (!admin.apps.length) {
    admin.initializeApp();
}
const db = admin.firestore();
// Constant Exchange Rates
const EXCHANGE_RATES = {
    USD: 1.0,
    EUR: 0.9,
    JPY: 150.0,
    IDR: 15000.0, // 1 USD = 15000 IDR
};
async function seedTiles() {
    console.log("Starting DB Seeder for Board Tiles...");
    const batch = db.batch();
    const tilesRef = db.collection('board_tiles');
    for (let i = 0; i < 40; i++) {
        const docRef = tilesRef.doc(i.toString());
        // Define geographic layout based on Phase 3
        let country = "USA";
        let currency = "USD";
        let exchangeRate = 1.0;
        if (i >= 1 && i <= 9) {
            country = "Indonesia";
            currency = "IDR";
            exchangeRate = EXCHANGE_RATES["IDR"];
        }
        else if (i >= 11 && i <= 19) {
            country = "Japan";
            currency = "JPY";
            exchangeRate = EXCHANGE_RATES["JPY"];
        }
        else if (i >= 21 && i <= 29) {
            country = "Germany";
            currency = "EUR";
            exchangeRate = EXCHANGE_RATES["EUR"];
        }
        // Special tiles
        if (i === 0) {
            batch.set(docRef, { type: "START", name: "GO" });
        }
        else if (i === 10) {
            batch.set(docRef, { type: "JAIL", name: "VISITING JAIL" });
        }
        else if (i === 20) {
            batch.set(docRef, { type: "FREE_PARKING", name: "FREE PARKING" });
        }
        else if (i === 30) {
            batch.set(docRef, { type: "GO_TO_JAIL", name: "GO TO JAIL" });
        }
        else if (i === 5 || i === 15 || i === 25 || i === 35) {
            batch.set(docRef, { type: "CHANCE_CARD", name: "CHANCE" });
        }
        else {
            // Regular Property Tile
            // Progressive pricing based on position
            const price = 60 + (i * 10);
            const rent = Math.floor(price * 0.15); // Rent is 15% of price
            batch.set(docRef, {
                type: "PROPERTY",
                name: `${country} Region ${i}`,
                price: price,
                rent: rent,
                country: country,
                currency: currency,
                exchangeRate: exchangeRate,
            });
        }
    }
    await batch.commit();
    console.log("Seeding complete! 40 board_tiles have been populated into Firestore.");
}
// Export for execution or call directly
seedTiles().catch(console.error);
//# sourceMappingURL=seed.js.map