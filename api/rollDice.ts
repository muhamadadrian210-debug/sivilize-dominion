import type { VercelRequest, VercelResponse } from '@vercel/node';
import * as admin from 'firebase-admin';
import cors from 'cors';

// Initialize Firebase Admin
if (!admin.apps.length) {
  try {
    const serviceAccountJson = process.env.FIREBASE_SERVICE_ACCOUNT;
    if (serviceAccountJson) {
      admin.initializeApp({
        credential: admin.credential.cert(JSON.parse(serviceAccountJson)),
      });
    } else {
      // Fallback for local development or if env var is missing
      admin.initializeApp();
    }
  } catch (error) {
    console.error('Firebase admin initialization error', error);
  }
}

const db = admin.apps.length ? admin.firestore() : null;
const INITIAL_CASH = 1500;

// Utility to run cors middleware
function runMiddleware(req: VercelRequest, res: VercelResponse, fn: Function) {
  return new Promise((resolve, reject) => {
    fn(req, res, (result: any) => {
      if (result instanceof Error) {
        return reject(result);
      }
      return resolve(result);
    });
  });
}

const corsMiddleware = cors({ methods: ['POST', 'OPTIONS'] });

export default async function handler(req: VercelRequest, res: VercelResponse) {
  // Run CORS middleware
  await runMiddleware(req, res, corsMiddleware);

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  // Validate user (simplified for Vercel Serverless without full Firebase Auth token verification in this demo, 
  // ideally we would verify req.headers.authorization bearer token)
  const uid = req.body?.uid;
  if (!uid) {
    return res.status(401).json({ error: 'unauthenticated', message: 'User must be logged in to roll dice.' });
  }

  const matchId = req.body?.matchId;
  if (!matchId) {
    return res.status(400).json({ error: 'invalid-argument', message: 'matchId is required.' });
  }

  if (!db) {
    return res.status(500).json({ error: 'internal', message: 'Database not initialized.' });
  }

  try {
    const die1 = Math.floor(Math.random() * 6) + 1;
    const die2 = Math.floor(Math.random() * 6) + 1;
    const total = die1 + die2;
    const isDouble = die1 === die2;

    const matchRef = db.collection('matches').doc(matchId);
    const matchSnap = await matchRef.get();

    if (!matchSnap.exists) {
      await matchRef.set({
        players: {
          [uid]: {
            position: 0,
            cash: INITIAL_CASH,
            properties: []
          }
        },
        board: {}
      });
    }

    const matchData = (await matchRef.get()).data();
    
    let currentPosition = matchData?.players?.[uid]?.position || 0;
    let newPosition = (currentPosition + total) % 40; 
    
    await matchRef.set(
      {
        players: {
          [uid]: {
            position: newPosition,
            lastRoll: { die1, die2, total, isDouble },
          },
        },
      },
      { merge: true }
    );

    const tileSnap = await db.collection('board_tiles').doc(newPosition.toString()).get();
    let tileData = tileSnap.exists ? tileSnap.data() : null;

    const boardState = matchData?.board || {};
    const tileState = boardState[newPosition.toString()];

    let encounterType = 'NONE';
    if (newPosition === 5 || newPosition === 15 || newPosition === 25 || newPosition === 35) {
      encounterType = 'CHANCE_CARD';
    } else if (tileData && tileData.type === 'PROPERTY') {
      if (!tileState || !tileState.owner) {
        encounterType = 'UNOWNED_PROPERTY';
      } else if (tileState.owner !== uid) {
        encounterType = 'PAY_RENT';
      } else {
        encounterType = 'OWNED_PROPERTY';
      }
    }

    const payload = {
      position: newPosition,
      tileData: tileData,
      tileState: tileState,
    };

    return res.status(200).json({
      data: {
        success: true,
        encounterType,
        encounter: payload,
        die1,
        die2,
        total,
        isDouble,
        newPosition
      }
    });
  } catch (error: any) {
    console.error('Error rolling dice:', error);
    return res.status(500).json({ error: 'internal', message: error.message });
  }
}
