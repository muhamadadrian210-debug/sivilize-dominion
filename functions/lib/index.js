"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.endTurn = exports.addFriend = exports.passAuction = exports.placeBid = exports.initiateAuction = exports.recordMatchResult = exports.drawChanceCard = exports.acceptTrade = exports.offerTrade = exports.requestLoan = exports.upgradeProperty = exports.payRent = exports.buyProperty = exports.playBotTurn = exports.findMatch = exports.rollDice = void 0;
const admin = require("firebase-admin");
const https_1 = require("firebase-functions/v2/https");
admin.initializeApp();
const db = admin.firestore();
// Constant for initial money (Single Global Currency: USD)
const INITIAL_CASH = 1500;
exports.rollDice = (0, https_1.onCall)(async (request) => {
    var _a, _b, _c;
    const uid = (_a = request.auth) === null || _a === void 0 ? void 0 : _a.uid;
    if (!uid) {
        throw new https_1.HttpsError("unauthenticated", "User must be logged in to roll dice.");
    }
    const { matchId } = request.data;
    if (!matchId)
        throw new https_1.HttpsError("invalid-argument", "matchId is required.");
    const die1 = Math.floor(Math.random() * 6) + 1;
    const die2 = Math.floor(Math.random() * 6) + 1;
    const total = die1 + die2;
    const isDouble = die1 === die2;
    const matchRef = db.collection("matches").doc(matchId);
    const matchSnap = await matchRef.get();
    if (!matchSnap.exists) {
        // If match doesn't exist, create it with default state (Mock behavior for prototype)
        await matchRef.set({
            players: {
                [uid]: {
                    position: 0,
                    cash: INITIAL_CASH,
                    properties: []
                }
            },
            board: {} // will hold ownership data: { "tile_1": { owner: uid, level: 1 } }
        });
    }
    const matchData = (await matchRef.get()).data();
    let currentPosition = ((_c = (_b = matchData === null || matchData === void 0 ? void 0 : matchData.players) === null || _b === void 0 ? void 0 : _b[uid]) === null || _c === void 0 ? void 0 : _c.position) || 0;
    let newPosition = (currentPosition + total) % 40;
    // Update position
    await matchRef.set({
        players: {
            [uid]: {
                position: newPosition,
                lastRoll: { die1, die2, total, isDouble },
            },
        },
    }, { merge: true });
    // Fetch tile data to send back to client
    const tileSnap = await db.collection("board_tiles").doc(newPosition.toString()).get();
    let tileData = tileSnap.exists ? tileSnap.data() : null;
    const boardState = (matchData === null || matchData === void 0 ? void 0 : matchData.board) || {};
    const tileState = boardState[newPosition.toString()];
    let encounterType = "NONE";
    if (newPosition === 5 || newPosition === 15 || newPosition === 25 || newPosition === 35) {
        encounterType = "CHANCE_CARD";
    }
    else if (tileData && tileData.type === "PROPERTY") {
        if (!tileState || !tileState.owner) {
            encounterType = "UNOWNED_PROPERTY";
        }
        else if (tileState.owner !== uid) {
            encounterType = "PAY_RENT";
        }
        else {
            encounterType = "OWNED_PROPERTY";
        }
    }
    // Create encounter payload
    const payload = {
        position: newPosition,
        tileData: tileData,
        tileState: tileState,
    };
    return { success: true, encounterType, encounter: payload };
});
const BOT_NAMES = [
    "Kevin", "Reyhan", "Nadin", "Aurel", "Rangga", "Dinda", "Farel", "Tiara",
    "Michael", "Sarah", "David", "Jessica", "Kenji", "Sakura", "Hiroshi", "Yuki",
    "Hans", "Anna", "Felix", "Clara"
];
exports.findMatch = (0, https_1.onCall)(async (request) => {
    var _a, _b, _c;
    const uid = (_a = request.auth) === null || _a === void 0 ? void 0 : _a.uid;
    if (!uid)
        throw new https_1.HttpsError('unauthenticated', 'User must be logged in.');
    const queueRef = db.collection('matchmaking_queue');
    const queueSnap = await queueRef.where('status', '==', 'WAITING').limit(1).get();
    if (queueSnap.empty) {
        // Join queue
        const newQueueDoc = queueRef.doc(uid);
        await newQueueDoc.set({
            uid: uid,
            status: 'WAITING',
            timestamp: admin.firestore.FieldValue.serverTimestamp()
        });
        // Quick poll check for this simplified prototype
        await new Promise(r => setTimeout(r, 4000)); // Wait 4 seconds
        const checkSnap = await newQueueDoc.get();
        if (checkSnap.exists && ((_b = checkSnap.data()) === null || _b === void 0 ? void 0 : _b.status) === 'MATCHED') {
            return { status: "MATCH_FOUND", matchId: (_c = checkSnap.data()) === null || _c === void 0 ? void 0 : _c.matchId };
        }
        // Bot Fallback if no human found after 4 seconds
        const botUid = "bot_ai_master";
        const botName = BOT_NAMES[Math.floor(Math.random() * BOT_NAMES.length)];
        const matchId = `match_${uid}_${botUid}_${Date.now()}`;
        const newMatchRef = db.collection('matches').doc(matchId);
        await db.runTransaction(async (t) => {
            t.delete(newQueueDoc); // Remove from queue
            t.set(newMatchRef, {
                matchId: matchId,
                players: [uid, botUid],
                currentTurnUid: uid,
                status: "ACTIVE",
                board: {},
                [uid]: { cash: INITIAL_CASH, position: 0 },
                [botUid]: { cash: INITIAL_CASH, position: 0, isBot: true, botName: botName },
                lastAction: `Match started against ${botName}`
            });
        });
        return { status: "MATCH_FOUND", matchId: matchId };
    }
    else {
        const opponentDoc = queueSnap.docs[0];
        const opponentUid = opponentDoc.data().uid;
        if (opponentUid === uid) {
            return { status: "WAITING_IN_QUEUE" }; // Already in queue
        }
        // Match found, create match document
        const matchId = `match_${opponentUid}_${uid}_${Date.now()}`;
        const newMatchRef = db.collection('matches').doc(matchId);
        await db.runTransaction(async (t) => {
            // Mark opponent as matched
            t.update(opponentDoc.ref, { status: 'MATCHED', matchId: matchId });
            // Initialize match
            t.set(newMatchRef, {
                matchId: matchId,
                players: [opponentUid, uid],
                currentTurnUid: opponentUid,
                status: "ACTIVE",
                board: {},
                [opponentUid]: { cash: INITIAL_CASH, position: 0 },
                [uid]: { cash: INITIAL_CASH, position: 0 },
                lastAction: "Match started"
            });
        });
        return { status: "MATCH_FOUND", matchId: matchId };
    }
});
// AI BOT ENGINE
exports.playBotTurn = (0, https_1.onCall)(async (request) => {
    var _a, _b, _c, _d;
    const { matchId } = request.data;
    if (!matchId)
        throw new https_1.HttpsError('invalid-argument', 'Missing matchId');
    const matchRef = db.collection('matches').doc(matchId);
    const matchSnap = await matchRef.get();
    if (!matchSnap.exists)
        throw new https_1.HttpsError('not-found', 'Match not found');
    const matchData = matchSnap.data();
    const currentTurnUid = matchData.currentTurnUid;
    if (currentTurnUid !== "bot_ai_master") {
        return { success: false, error: "Not bot turn" };
    }
    // 1. Roll Dice
    const die1 = Math.floor(Math.random() * 6) + 1;
    const die2 = Math.floor(Math.random() * 6) + 1;
    const total = die1 + die2;
    const currentPos = ((_a = matchData[currentTurnUid]) === null || _a === void 0 ? void 0 : _a.position) || 0;
    let newPosition = (currentPos + total) % 40;
    let newCash = ((_b = matchData[currentTurnUid]) === null || _b === void 0 ? void 0 : _b.cash) || 0;
    const botName = ((_c = matchData[currentTurnUid]) === null || _c === void 0 ? void 0 : _c.botName) || "Alexander";
    let actionLog = `${botName} sedang berpikir...\n${botName} memutar dadu dan mendapat angka ${total}.`;
    // Fetch tile data
    const tileSnap = await db.collection("board_tiles").doc(newPosition.toString()).get();
    let tileData = tileSnap.exists ? tileSnap.data() : null;
    const boardState = matchData.board || {};
    const tileState = boardState[newPosition.toString()];
    // 2. Bot Action Logic
    if (tileData && tileData.type === "PROPERTY") {
        if (!tileState || !tileState.owner) {
            // Buy property if affordable
            if (newCash >= tileData.price) {
                newCash -= tileData.price;
                boardState[newPosition.toString()] = { owner: currentTurnUid, level: 1 };
                actionLog += `\n${botName} melihat potensi di ${tileData.name} dan langsung membelinya seharga $${tileData.price}!`;
            }
            else {
                actionLog += `\n${botName} ingin membeli ${tileData.name} tapi uangnya tidak cukup.`;
            }
        }
        else if (tileState.owner !== currentTurnUid) {
            // Pay rent
            const rentAmount = tileData.rent * (tileState.level || 1);
            newCash -= rentAmount;
            const ownerCash = ((_d = matchData[tileState.owner]) === null || _d === void 0 ? void 0 : _d.cash) || 0;
            matchData[tileState.owner] = Object.assign(Object.assign({}, matchData[tileState.owner]), { cash: ownerCash + rentAmount });
            actionLog += `\n${botName} menggerutu karena harus membayar sewa $${rentAmount} ke Anda.`;
        }
    }
    else if ((tileData === null || tileData === void 0 ? void 0 : tileData.type) === "CHANCE_CARD") {
        actionLog += `\n${botName} mengambil Chance Card misterius.`;
    }
    // 3. End Turn
    const players = matchData.players;
    const nextTurnUid = players.find(id => id !== currentTurnUid);
    await matchRef.update(Object.assign({ [`${currentTurnUid}.position`]: newPosition, [`${currentTurnUid}.cash`]: newCash, board: boardState, currentTurnUid: nextTurnUid, lastAction: actionLog }, (tileState && tileState.owner && tileState.owner !== currentTurnUid ? { [`${tileState.owner}.cash`]: matchData[tileState.owner].cash } : {})));
    return { success: true, action: actionLog };
});
exports.buyProperty = (0, https_1.onCall)(async (request) => {
    var _a, _b, _c, _d;
    const uid = (_a = request.auth) === null || _a === void 0 ? void 0 : _a.uid;
    if (!uid)
        throw new https_1.HttpsError("unauthenticated", "User must be logged in.");
    const { matchId, tileId } = request.data;
    const matchRef = db.collection("matches").doc(matchId);
    const tileRef = db.collection("board_tiles").doc(tileId.toString());
    const [matchSnap, tileSnap] = await Promise.all([matchRef.get(), tileRef.get()]);
    if (!matchSnap.exists || !tileSnap.exists) {
        throw new https_1.HttpsError("not-found", "Match or Tile not found.");
    }
    const matchData = matchSnap.data();
    const tileData = tileSnap.data();
    const playerCash = ((_c = (_b = matchData === null || matchData === void 0 ? void 0 : matchData.players) === null || _b === void 0 ? void 0 : _b[uid]) === null || _c === void 0 ? void 0 : _c.cash) || INITIAL_CASH;
    const price = (tileData === null || tileData === void 0 ? void 0 : tileData.price) || 0;
    if (playerCash < price) {
        throw new https_1.HttpsError("failed-precondition", "Not enough cash.");
    }
    const boardState = (matchData === null || matchData === void 0 ? void 0 : matchData.board) || {};
    if ((_d = boardState[tileId.toString()]) === null || _d === void 0 ? void 0 : _d.owner) {
        throw new https_1.HttpsError("already-exists", "Property already owned.");
    }
    await matchRef.set({
        players: {
            [uid]: {
                cash: playerCash - price,
            }
        },
        board: {
            [tileId.toString()]: {
                owner: uid,
                level: 1
            }
        }
    }, { merge: true });
    return { success: true, newCash: playerCash - price };
});
exports.payRent = (0, https_1.onCall)(async (request) => {
    var _a, _b, _c, _d, _e, _f;
    const uid = (_a = request.auth) === null || _a === void 0 ? void 0 : _a.uid;
    if (!uid)
        throw new https_1.HttpsError("unauthenticated", "User must be logged in.");
    const { matchId, tileId } = request.data;
    const matchRef = db.collection("matches").doc(matchId);
    const tileRef = db.collection("board_tiles").doc(tileId.toString());
    const [matchSnap, tileSnap] = await Promise.all([matchRef.get(), tileRef.get()]);
    if (!matchSnap.exists || !tileSnap.exists) {
        throw new https_1.HttpsError("not-found", "Match or Tile not found.");
    }
    const matchData = matchSnap.data();
    const tileData = tileSnap.data();
    const boardState = (matchData === null || matchData === void 0 ? void 0 : matchData.board) || {};
    const tileState = boardState[tileId.toString()];
    if (!tileState || !tileState.owner) {
        throw new https_1.HttpsError("failed-precondition", "Property is not owned.");
    }
    const ownerId = tileState.owner;
    if (ownerId === uid) {
        throw new https_1.HttpsError("invalid-argument", "Cannot pay rent to yourself.");
    }
    const rentAmount = (tileData === null || tileData === void 0 ? void 0 : tileData.rent) || 0;
    // Monopoly Set Bonus Logic
    // Zone ID = Math.floor(tileId / 3) for this prototype. (Group every 3 tiles into a zone).
    const zoneId = Math.floor(parseInt(tileId) / 3);
    const zoneTiles = [zoneId * 3, zoneId * 3 + 1, zoneId * 3 + 2].map(id => id.toString());
    let ownsEntireZone = true;
    for (const tid of zoneTiles) {
        // Only count PROPERTY tiles. For prototype, we assume all these 3 are property tiles.
        if (((_b = boardState[tid]) === null || _b === void 0 ? void 0 : _b.owner) !== ownerId) {
            ownsEntireZone = false;
            break;
        }
    }
    let baseRent = rentAmount;
    if (ownsEntireZone) {
        baseRent = rentAmount * 2; // Double rent if player owns all properties in the color set
    }
    let multiplier = tileState.level || 1;
    if (multiplier === 4)
        multiplier = 6; // Huge jump for level 4
    if (multiplier >= 5)
        multiplier = 10; // Mega jump for landmark (level 5)
    const actualRent = baseRent * multiplier;
    let playerCash = ((_d = (_c = matchData === null || matchData === void 0 ? void 0 : matchData.players) === null || _c === void 0 ? void 0 : _c[uid]) === null || _d === void 0 ? void 0 : _d.cash) || INITIAL_CASH;
    let ownerCash = ((_f = (_e = matchData === null || matchData === void 0 ? void 0 : matchData.players) === null || _e === void 0 ? void 0 : _e[ownerId]) === null || _f === void 0 ? void 0 : _f.cash) || INITIAL_CASH;
    let isBankrupt = false;
    let updateData = {};
    if (playerCash < actualRent) {
        // Bankruptcy Logic
        isBankrupt = true;
        // Transfer all remaining cash to the owner
        ownerCash += playerCash;
        playerCash = 0;
        // Transfer all properties owned by bankrupt player to the owner
        const updatedBoard = Object.assign({}, boardState);
        Object.keys(updatedBoard).forEach((key) => {
            if (updatedBoard[key].owner === uid) {
                updatedBoard[key].owner = ownerId;
            }
        });
        updateData = {
            players: {
                [uid]: {
                    cash: 0,
                    status: "BANKRUPT"
                },
                [ownerId]: {
                    cash: ownerCash
                }
            },
            board: updatedBoard
        };
    }
    else {
        // Normal Rent Payment
        updateData = {
            players: {
                [uid]: {
                    cash: playerCash - actualRent,
                },
                [ownerId]: {
                    cash: ownerCash + actualRent
                }
            }
        };
    }
    await matchRef.set(updateData, { merge: true });
    return { success: true, rentPaid: isBankrupt ? playerCash : actualRent, isBankrupt };
});
exports.upgradeProperty = (0, https_1.onCall)(async (request) => {
    var _a, _b, _c;
    const uid = (_a = request.auth) === null || _a === void 0 ? void 0 : _a.uid;
    if (!uid)
        throw new https_1.HttpsError("unauthenticated", "User must be logged in.");
    const { matchId, tileId } = request.data;
    const matchRef = db.collection("matches").doc(matchId);
    const tileRef = db.collection("board_tiles").doc(tileId.toString());
    const [matchSnap, tileSnap] = await Promise.all([matchRef.get(), tileRef.get()]);
    if (!matchSnap.exists || !tileSnap.exists) {
        throw new https_1.HttpsError("not-found", "Match or Tile not found.");
    }
    const matchData = matchSnap.data();
    const tileData = tileSnap.data();
    const boardState = (matchData === null || matchData === void 0 ? void 0 : matchData.board) || {};
    const tileState = boardState[tileId.toString()];
    if (!tileState || tileState.owner !== uid) {
        throw new https_1.HttpsError("failed-precondition", "You do not own this property.");
    }
    const currentLevel = tileState.level || 1;
    if (currentLevel >= 5) {
        throw new https_1.HttpsError("failed-precondition", "Property is already at maximum level (Landmark).");
    }
    const upgradeCost = ((tileData === null || tileData === void 0 ? void 0 : tileData.price) || 0) * 0.5; // Upgrade cost is 50% of base price
    const playerCash = ((_c = (_b = matchData === null || matchData === void 0 ? void 0 : matchData.players) === null || _b === void 0 ? void 0 : _b[uid]) === null || _c === void 0 ? void 0 : _c.cash) || INITIAL_CASH;
    if (playerCash < upgradeCost) {
        throw new https_1.HttpsError("failed-precondition", "Not enough cash to upgrade.");
    }
    await matchRef.set({
        players: {
            [uid]: {
                cash: playerCash - upgradeCost,
            }
        },
        board: {
            [tileId.toString()]: {
                level: currentLevel + 1
            }
        }
    }, { merge: true });
    return { success: true, newCash: playerCash - upgradeCost, newLevel: currentLevel + 1 };
});
exports.requestLoan = (0, https_1.onCall)(async (request) => {
    var _a, _b, _c, _d, _e;
    const uid = (_a = request.auth) === null || _a === void 0 ? void 0 : _a.uid;
    if (!uid)
        throw new https_1.HttpsError("unauthenticated", "User must be logged in.");
    const { matchId, amount } = request.data;
    if (!amount || amount <= 0)
        throw new https_1.HttpsError("invalid-argument", "Amount must be positive.");
    const matchRef = db.collection("matches").doc(matchId);
    const matchSnap = await matchRef.get();
    if (!matchSnap.exists) {
        throw new https_1.HttpsError("not-found", "Match not found.");
    }
    const matchData = matchSnap.data();
    const playerCash = ((_c = (_b = matchData === null || matchData === void 0 ? void 0 : matchData.players) === null || _b === void 0 ? void 0 : _b[uid]) === null || _c === void 0 ? void 0 : _c.cash) || INITIAL_CASH;
    const playerDebt = ((_e = (_d = matchData === null || matchData === void 0 ? void 0 : matchData.players) === null || _d === void 0 ? void 0 : _d[uid]) === null || _e === void 0 ? void 0 : _e.debt) || 0;
    // Simple loan logic: increase cash, increase debt
    await matchRef.set({
        players: {
            [uid]: {
                cash: playerCash + amount,
                debt: playerDebt + amount
            }
        }
    }, { merge: true });
    return { success: true, newCash: playerCash + amount, newDebt: playerDebt + amount };
});
exports.offerTrade = (0, https_1.onCall)(async (request) => {
    var _a;
    const uid = (_a = request.auth) === null || _a === void 0 ? void 0 : _a.uid;
    if (!uid)
        throw new https_1.HttpsError("unauthenticated", "User must be logged in.");
    const { matchId, targetPlayerId, offerAmount, requestTileId } = request.data;
    // This is a placeholder for the actual trade logic which would involve:
    // 1. Creating a Trade Proposal Document.
    // 2. The target player accepting it.
    // For the prototype, we simply log the trade attempt in the match document.
    const matchRef = db.collection("matches").doc(matchId);
    const tradeRef = matchRef.collection("trades").doc();
    await tradeRef.set({
        from: uid,
        to: targetPlayerId,
        offerAmount: offerAmount,
        requestTileId: requestTileId,
        status: "PENDING",
        createdAt: new Date().toISOString()
    });
    return { success: true, tradeId: tradeRef.id };
});
exports.acceptTrade = (0, https_1.onCall)(async (request) => {
    var _a, _b, _c, _d, _e;
    const uid = (_a = request.auth) === null || _a === void 0 ? void 0 : _a.uid;
    if (!uid)
        throw new https_1.HttpsError("unauthenticated", "User must be logged in.");
    const { matchId, tradeId } = request.data;
    const matchRef = db.collection("matches").doc(matchId);
    const tradeRef = matchRef.collection("trades").doc(tradeId);
    const [matchSnap, tradeSnap] = await Promise.all([matchRef.get(), tradeRef.get()]);
    if (!matchSnap.exists || !tradeSnap.exists) {
        throw new https_1.HttpsError("not-found", "Match or Trade not found.");
    }
    const matchData = matchSnap.data();
    const tradeData = tradeSnap.data();
    if ((tradeData === null || tradeData === void 0 ? void 0 : tradeData.to) !== uid) {
        throw new https_1.HttpsError("permission-denied", "You are not the recipient of this trade.");
    }
    if ((tradeData === null || tradeData === void 0 ? void 0 : tradeData.status) !== "PENDING") {
        throw new https_1.HttpsError("failed-precondition", "Trade is no longer pending.");
    }
    const offerAmount = (tradeData === null || tradeData === void 0 ? void 0 : tradeData.offerAmount) || 0;
    const requestTileId = tradeData === null || tradeData === void 0 ? void 0 : tradeData.requestTileId;
    const fromUid = tradeData === null || tradeData === void 0 ? void 0 : tradeData.from;
    const boardState = (matchData === null || matchData === void 0 ? void 0 : matchData.board) || {};
    const tileState = boardState[requestTileId];
    // Verify ownership
    if (!tileState || tileState.owner !== uid) {
        throw new https_1.HttpsError("failed-precondition", "You do not own the requested property.");
    }
    // Verify buyer has enough cash
    const buyerCash = ((_c = (_b = matchData === null || matchData === void 0 ? void 0 : matchData.players) === null || _b === void 0 ? void 0 : _b[fromUid]) === null || _c === void 0 ? void 0 : _c.cash) || 0;
    if (buyerCash < offerAmount) {
        throw new https_1.HttpsError("failed-precondition", "Buyer does not have enough cash.");
    }
    const sellerCash = ((_e = (_d = matchData === null || matchData === void 0 ? void 0 : matchData.players) === null || _d === void 0 ? void 0 : _d[uid]) === null || _e === void 0 ? void 0 : _e.cash) || 0;
    // Execute atomic swap
    await matchRef.set({
        players: {
            [fromUid]: {
                cash: buyerCash - offerAmount
            },
            [uid]: {
                cash: sellerCash + offerAmount
            }
        },
        board: {
            [requestTileId]: {
                owner: fromUid
            }
        }
    }, { merge: true });
    await tradeRef.update({ status: "ACCEPTED", resolvedAt: new Date().toISOString() });
    return { success: true };
});
exports.drawChanceCard = (0, https_1.onCall)(async (request) => {
    var _a, _b, _c;
    const uid = (_a = request.auth) === null || _a === void 0 ? void 0 : _a.uid;
    if (!uid)
        throw new https_1.HttpsError("unauthenticated", "User must be logged in.");
    const { matchId } = request.data;
    const matchRef = db.collection("matches").doc(matchId);
    const matchSnap = await matchRef.get();
    if (!matchSnap.exists) {
        throw new https_1.HttpsError("not-found", "Match not found.");
    }
    const matchData = matchSnap.data();
    const playerCash = ((_c = (_b = matchData === null || matchData === void 0 ? void 0 : matchData.players) === null || _b === void 0 ? void 0 : _b[uid]) === null || _c === void 0 ? void 0 : _c.cash) || INITIAL_CASH;
    // Simple chance card logic
    const cards = [
        { text: "Tax Refund! Collect $200", amount: 200 },
        { text: "Speeding Fine! Pay $50", amount: -50 },
        { text: "Won the Lottery! Collect $500", amount: 500 },
        { text: "Property Tax Assessment! Pay $200", amount: -200 },
        { text: "Dividend Payout! Collect $50", amount: 50 }
    ];
    const drawnCard = cards[Math.floor(Math.random() * cards.length)];
    const newCash = Math.max(0, playerCash + drawnCard.amount); // Prevent negative cash for now
    await matchRef.set({
        players: {
            [uid]: {
                cash: newCash,
            }
        }
    }, { merge: true });
    return { success: true, cardText: drawnCard.text, newCash: newCash, amountEffect: drawnCard.amount };
});
exports.recordMatchResult = (0, https_1.onCall)(async (request) => {
    var _a;
    const uid = (_a = request.auth) === null || _a === void 0 ? void 0 : _a.uid;
    if (!uid)
        throw new https_1.HttpsError("unauthenticated", "User must be logged in.");
    const { isWinner } = request.data;
    // 1. Log the match result for the user
    const userRef = db.collection("users").doc(uid);
    const userSnap = await userRef.get();
    let mmr = 1000;
    let matchesPlayed = 0;
    let wins = 0;
    if (userSnap.exists) {
        const userData = userSnap.data();
        mmr = (userData === null || userData === void 0 ? void 0 : userData.mmr) || 1000;
        matchesPlayed = (userData === null || userData === void 0 ? void 0 : userData.matchesPlayed) || 0;
        wins = (userData === null || userData === void 0 ? void 0 : userData.wins) || 0;
    }
    // 2. Simple ELO/MMR calculation stub
    const mmrChange = isWinner ? 25 : -15;
    const newMmr = Math.max(0, mmr + mmrChange); // Prevent negative MMR
    const newMatchesPlayed = matchesPlayed + 1;
    const newWins = isWinner ? wins + 1 : wins;
    const winRate = (newWins / newMatchesPlayed) * 100;
    // 3. Promotion Logic (Basic Thresholds)
    let tier = "Local Rookie";
    if (newMmr >= 1500)
        tier = "Global Grandmaster";
    else if (newMmr >= 1300)
        tier = "National Elite";
    else if (newMmr >= 1100)
        tier = "Regional Challenger";
    await userRef.set({
        mmr: newMmr,
        matchesPlayed: newMatchesPlayed,
        wins: newWins,
        winRate: winRate,
        tier: tier,
        lastUpdated: new Date().toISOString()
    }, { merge: true });
    return { success: true, newMmr, mmrChange, tier, winRate };
});
exports.initiateAuction = (0, https_1.onCall)(async (request) => {
    var _a;
    const uid = (_a = request.auth) === null || _a === void 0 ? void 0 : _a.uid;
    if (!uid)
        throw new https_1.HttpsError("unauthenticated", "User must be logged in.");
    const { matchId, tileId } = request.data;
    const matchRef = db.collection("matches").doc(matchId);
    return await db.runTransaction(async (transaction) => {
        var _a;
        const matchSnap = await transaction.get(matchRef);
        if (!matchSnap.exists) {
            throw new https_1.HttpsError("not-found", "Match not found.");
        }
        const matchData = matchSnap.data();
        const boardState = (matchData === null || matchData === void 0 ? void 0 : matchData.board) || {};
        if ((_a = boardState[tileId.toString()]) === null || _a === void 0 ? void 0 : _a.owner) {
            throw new https_1.HttpsError("already-exists", "Property already owned. Cannot be auctioned.");
        }
        if (matchData === null || matchData === void 0 ? void 0 : matchData.currentAuction) {
            throw new https_1.HttpsError("failed-precondition", "An auction is already active.");
        }
        const players = (matchData === null || matchData === void 0 ? void 0 : matchData.players) || {};
        const playerIds = Object.keys(players);
        // The auction starts with 0 bid, expires in 15 seconds.
        const expiresAt = Date.now() + 15000;
        transaction.set(matchRef, {
            turnPhase: "AUCTION",
            currentAuction: {
                tileId: tileId.toString(),
                highestBid: 0,
                highestBidder: null,
                activeBidders: playerIds,
                expiresAt: expiresAt
            }
        }, { merge: true });
        return { success: true };
    });
});
exports.placeBid = (0, https_1.onCall)(async (request) => {
    var _a;
    const uid = (_a = request.auth) === null || _a === void 0 ? void 0 : _a.uid;
    if (!uid)
        throw new https_1.HttpsError("unauthenticated", "User must be logged in.");
    const { matchId, bidAmount } = request.data;
    const matchRef = db.collection("matches").doc(matchId);
    return await db.runTransaction(async (transaction) => {
        var _a, _b;
        const matchSnap = await transaction.get(matchRef);
        if (!matchSnap.exists)
            throw new https_1.HttpsError("not-found", "Match not found.");
        const matchData = matchSnap.data();
        const auction = matchData === null || matchData === void 0 ? void 0 : matchData.currentAuction;
        if (!auction)
            throw new https_1.HttpsError("failed-precondition", "No active auction.");
        if (!auction.activeBidders.includes(uid))
            throw new https_1.HttpsError("failed-precondition", "You are not in this auction.");
        if (Date.now() > auction.expiresAt) {
            throw new https_1.HttpsError("failed-precondition", "Auction has already expired.");
        }
        const playerCash = ((_b = (_a = matchData === null || matchData === void 0 ? void 0 : matchData.players) === null || _a === void 0 ? void 0 : _a[uid]) === null || _b === void 0 ? void 0 : _b.cash) || 0;
        if (playerCash < bidAmount)
            throw new https_1.HttpsError("failed-precondition", "Insufficient funds.");
        if (bidAmount <= auction.highestBid) {
            throw new https_1.HttpsError("failed-precondition", "Bid must be higher than current highest bid.");
        }
        // Extend timer by 5 seconds on successful bid
        const newExpiresAt = Date.now() + 5000;
        transaction.set(matchRef, {
            currentAuction: Object.assign(Object.assign({}, auction), { highestBid: bidAmount, highestBidder: uid, expiresAt: newExpiresAt })
        }, { merge: true });
        return { success: true, highestBid: bidAmount };
    });
});
exports.passAuction = (0, https_1.onCall)(async (request) => {
    var _a;
    const uid = (_a = request.auth) === null || _a === void 0 ? void 0 : _a.uid;
    if (!uid)
        throw new https_1.HttpsError("unauthenticated", "User must be logged in.");
    const { matchId } = request.data;
    const matchRef = db.collection("matches").doc(matchId);
    return await db.runTransaction(async (transaction) => {
        var _a, _b;
        const matchSnap = await transaction.get(matchRef);
        if (!matchSnap.exists)
            throw new https_1.HttpsError("not-found", "Match not found.");
        const matchData = matchSnap.data();
        const auction = matchData === null || matchData === void 0 ? void 0 : matchData.currentAuction;
        if (!auction)
            throw new https_1.HttpsError("failed-precondition", "No active auction.");
        if (!auction.activeBidders.includes(uid)) {
            return { success: true }; // Already passed
        }
        const newActiveBidders = auction.activeBidders.filter((id) => id !== uid);
        let updates = {};
        if (newActiveBidders.length === 1) {
            // Only 1 bidder left, they win.
            const winner = newActiveBidders[0];
            if (auction.highestBid > 0 && auction.highestBidder) {
                // Someone actually bid. 
                const winningBid = auction.highestBid;
                const winnerCash = ((_b = (_a = matchData === null || matchData === void 0 ? void 0 : matchData.players) === null || _a === void 0 ? void 0 : _a[winner]) === null || _b === void 0 ? void 0 : _b.cash) || 0;
                updates = {
                    turnPhase: "DECISION",
                    currentAuction: null,
                    players: {
                        [winner]: {
                            cash: winnerCash - winningBid
                        }
                    },
                    board: {
                        [auction.tileId]: {
                            owner: winner,
                            level: 1
                        }
                    }
                };
            }
            else {
                // Everyone passed, property goes unowned.
                updates = {
                    turnPhase: "DECISION",
                    currentAuction: null
                };
            }
        }
        else if (newActiveBidders.length === 0) {
            // Everyone passed
            updates = {
                turnPhase: "DECISION",
                currentAuction: null
            };
        }
        else {
            // Still ongoing
            updates = {
                currentAuction: Object.assign(Object.assign({}, auction), { activeBidders: newActiveBidders })
            };
        }
        transaction.set(matchRef, updates, { merge: true });
        return { success: true };
    });
});
exports.addFriend = (0, https_1.onCall)(async (request) => {
    var _a;
    const uid = (_a = request.auth) === null || _a === void 0 ? void 0 : _a.uid;
    if (!uid)
        throw new https_1.HttpsError("unauthenticated", "User must be logged in.");
    const { friendUid } = request.data;
    if (!friendUid)
        throw new https_1.HttpsError("invalid-argument", "friendUid is required.");
    if (uid === friendUid) {
        throw new https_1.HttpsError("invalid-argument", "You cannot add yourself as a friend.");
    }
    const friendsRef = db.collection("users").doc(uid).collection("friends").doc(friendUid);
    await friendsRef.set({
        addedAt: new Date().toISOString(),
        status: "FRIENDS"
    });
    return { success: true };
});
exports.endTurn = (0, https_1.onCall)(async (request) => {
    var _a;
    const uid = (_a = request.auth) === null || _a === void 0 ? void 0 : _a.uid;
    if (!uid)
        throw new https_1.HttpsError("unauthenticated", "User must be logged in.");
    const { matchId } = request.data;
    const matchRef = db.collection("matches").doc(matchId);
    return await db.runTransaction(async (transaction) => {
        const matchSnap = await transaction.get(matchRef);
        if (!matchSnap.exists)
            throw new https_1.HttpsError("not-found", "Match not found.");
        const matchData = matchSnap.data();
        if ((matchData === null || matchData === void 0 ? void 0 : matchData.currentTurnUid) !== uid) {
            throw new https_1.HttpsError("failed-precondition", "It is not your turn.");
        }
        const players = (matchData === null || matchData === void 0 ? void 0 : matchData.players) || {};
        const playerIds = Object.keys(players);
        // Find next player
        const currentIndex = playerIds.indexOf(uid);
        const nextIndex = (currentIndex + 1) % playerIds.length;
        const nextTurnUid = playerIds[nextIndex];
        transaction.set(matchRef, {
            currentTurnUid: nextTurnUid,
            turnPhase: "ROLL"
        }, { merge: true });
        return { success: true, nextTurnUid };
    });
});
//# sourceMappingURL=index.js.map