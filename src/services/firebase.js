// import { initializeApp } from 'firebase/app';
// import { 
//   getFirestore, 
//   doc, 
//   setDoc, 
//   getDoc, 
//   updateDoc, 
//   onSnapshot, 
//   collection, 
//   getDocs,
//   deleteDoc
// } from 'firebase/firestore';
// import { getAuth } from "firebase/auth";

// const firebaseConfig = {
//   apiKey: import.meta.env.VITE_FIREBASE_API_KEY ||"AIzaSyDyA38U3X4B0OfOUvxShpFWttlb4arsjPw",
//   authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "battle-b272d.firebaseapp.com",
//   projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "battle-b272d",
//   storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "battle-b272d.firebasestorage.app",
//   messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID ||"502581278531",
//   appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:502581278531:web:69cb3ac2c1d58b3a1661f6"
// };

// export const isFirebaseConfigured = Boolean(
//   import.meta.env.VITE_FIREBASE_API_KEY && 
//   import.meta.env.VITE_FIREBASE_PROJECT_ID
// );

// let app = null;
// let db = null;


// try {
//   app = initializeApp(firebaseConfig);
//   db = getFirestore(app);
// } catch (error) {
//   console.warn("Firebase initialization warning (Using multi-tab fallback mode):", error.message);
// }

// export { db };

// // Fallback Real-time Multi-Tab Broadcaster for Instant Local Play
// const channel = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel('quiz_battle_events') : null;
// const FALLBACK_KEY_PREFIX = 'qb_session_';

// export const broadcastLocalEvent = (eventType, payload) => {
//   const eventData = { type: eventType, payload, timestamp: Date.now() };
//   if (channel) {
//     channel.postMessage(eventData);
//   }
//   try {
//     localStorage.setItem('qb_last_event', JSON.stringify(eventData));
//   } catch (e) {}
// };

// // Firestore CRUD Helpers for Saved Quizzes
// export const saveQuizToFirestore = async (quizData) => {
//   if (isFirebaseConfigured && db) {
//     try {
//       const quizRef = doc(db, 'quizzes', quizData.id);
//       await setDoc(quizRef, quizData, { merge: true });
//     } catch (e) {
//       console.error("Firestore saveQuiz error:", e);
//       throw e;
//     }
//   }
// };

// export const fetchQuizzesFromFirestore = async () => {
//   if (isFirebaseConfigured && db) {
//     try {
//       const querySnapshot = await getDocs(collection(db, 'quizzes'));
//       const quizzes = [];
//       querySnapshot.forEach((docSnap) => {
//         quizzes.push(docSnap.data());
//       });
//       return quizzes;
//     } catch (e) {
//       console.error("Firestore fetchQuizzes error:", e);
//     }
//   }
//   return [];
// };

// export const deleteQuizFromFirestore = async (quizId) => {
//   if (isFirebaseConfigured && db) {
//     try {
//       await deleteDoc(doc(db, 'quizzes', quizId));
//     } catch (e) {
//       console.error("Firestore deleteQuiz error:", e);
//       throw e;
//     }
//   }
// };

// // Game Session Sync Helpers
// export const saveGameSessionToFirebase = async (gamePin, sessionData) => {
//   if (isFirebaseConfigured && db) {
//     try {
//       const gameRef = doc(db, 'games', gamePin);
//       await setDoc(gameRef, sessionData, { merge: true });
//     } catch (e) {
//       console.error("Firestore saveGameSession error:", e);
//       throw e;
//     }
//   }
//   localStorage.setItem(`${FALLBACK_KEY_PREFIX}${gamePin}`, JSON.stringify(sessionData));
//   broadcastLocalEvent('GAME_SESSION_UPDATED', { gamePin, sessionData });
// };

// export const updateGameSessionInFirebase = async (gamePin, updateFields) => {
//   if (isFirebaseConfigured && db) {
//     try {
//       const gameRef = doc(db, 'games', gamePin);
//       await updateDoc(gameRef, updateFields);
//     } catch (e) {
//       console.error("Firestore updateGameSession error:", e);
//       throw e;
//     }
//   }
//   const existing = localStorage.getItem(`${FALLBACK_KEY_PREFIX}${gamePin}`);
//   if (existing) {
//     const updated = { ...JSON.parse(existing), ...updateFields };
//     localStorage.setItem(`${FALLBACK_KEY_PREFIX}${gamePin}`, JSON.stringify(updated));
//     broadcastLocalEvent('GAME_SESSION_UPDATED', { gamePin, sessionData: updated });
//   }
// };

// export const savePlayerToFirebase = async (gamePin, player) => {
//   if (isFirebaseConfigured && db) {
//     try {
//       const playerRef = doc(db, `games/${gamePin}/players`, player.id);
//       await setDoc(playerRef, player, { merge: true });
//     } catch (e) {
//       console.error("Firestore savePlayer error:", e);
//       throw e;
//     }
//   }
//   const key = `qb_players_${gamePin}`;
//   const existingRaw = localStorage.getItem(key);
//   const players = existingRaw ? JSON.parse(existingRaw) : {};
//   players[player.id] = { ...players[player.id], ...player };
//   localStorage.setItem(key, JSON.stringify(players));
//   broadcastLocalEvent('PLAYER_JOINED', { gamePin, player, players });
// };

// // Detailed Answer Response Logging in Firebase
// // Stores separate response documents: games/{gamePin}/responses/q{questionIndex}_{playerId}
// export const savePlayerResponseToFirebase = async (gamePin, responseData) => {
//   const responseId = `q${responseData.questionIndex}_${responseData.playerId}`;
//   const payload = {
//     playerId: responseData.playerId,
//     questionIndex: responseData.questionIndex,
//     optionId: responseData.optionId, // 0, 1, 2, 3
//     isCorrect: Boolean(responseData.isCorrect),
//     timeTakenMs: Number(responseData.timeTakenMs || 0),
//     pointsEarned: Number(responseData.pointsEarned || 0),
//     gamePin,
//     timestamp: Date.now()
//   };

//   if (isFirebaseConfigured && db) {
//     try {
//       const responseRef = doc(db, `games/${gamePin}/responses`, responseId);
//       await setDoc(responseRef, payload, { merge: true });
//     } catch (e) {
//       console.error("Firestore savePlayerResponse error:", e);
//       throw e;
//     }
//   }

//   // Multi-tab broadcast
//   broadcastLocalEvent('PLAYER_ANSWERED', { gamePin, responseData: payload });
// };

// export const subscribeToGameSession = (gamePin, callback) => {
//   let unsubscribeFirestore = () => {};

//   if (isFirebaseConfigured && db) {
//     try {
//       const gameRef = doc(db, 'games', gamePin);
//       unsubscribeFirestore = onSnapshot(gameRef, (snapshot) => {
//         if (snapshot.exists()) {
//           callback(snapshot.data());
//         }
//       }, (err) => console.warn("Firestore snapshot error:", err));
//     } catch (e) {
//       console.warn("Firestore listener error:", e);
//     }
//   }

//   const handleBroadcast = (event) => {
//     if (event.data?.payload?.gamePin === gamePin && event.data?.payload?.sessionData) {
//       callback(event.data.payload.sessionData);
//     }
//   };

//   if (channel) {
//     channel.addEventListener('message', handleBroadcast);
//   }

//   const localSession = localStorage.getItem(`${FALLBACK_KEY_PREFIX}${gamePin}`);
//   if (localSession) {
//     try {
//       callback(JSON.parse(localSession));
//     } catch (e) {}
//   }

//   return () => {
//     unsubscribeFirestore();
//     if (channel) {
//       channel.removeEventListener('message', handleBroadcast);
//     }
//   };
// };

// export const subscribeToPlayers = (gamePin, callback) => {
//   let unsubscribeFirestore = () => {};

//   if (isFirebaseConfigured && db) {
//     try {
//       const playersCol = collection(db, `games/${gamePin}/players`);
//       unsubscribeFirestore = onSnapshot(playersCol, (snapshot) => {
//         const playersObj = {};
//         snapshot.forEach((docSnap) => {
//           playersObj[docSnap.id] = docSnap.data();
//         });
//         callback(playersObj);
//       }, (err) => console.warn("Firestore players listener error:", err));
//     } catch (e) {
//       console.warn("Firestore players error:", e);
//     }
//   }

//   const handleBroadcast = (event) => {
//     if (event.data?.payload?.gamePin === gamePin && event.data?.payload?.players) {
//       callback(event.data.payload.players);
//     }
//   };

//   if (channel) {
//     channel.addEventListener('message', handleBroadcast);
//   }

//   const key = `qb_players_${gamePin}`;
//   const existingRaw = localStorage.getItem(key);
//   if (existingRaw) {
//     try {
//       callback(JSON.parse(existingRaw));
//     } catch (e) {}
//   }

//   return () => {
//     unsubscribeFirestore();
//     if (channel) {
//       channel.removeEventListener('message', handleBroadcast);
//     }
//   };
// };
import { initializeApp } from 'firebase/app';

import {
  getFirestore,
  doc,
  setDoc,
  getDoc,
  updateDoc,
  onSnapshot,
  collection,
  getDocs,
  deleteDoc
} from 'firebase/firestore';


// ======================================================
// FIREBASE CONFIG
// ======================================================

const firebaseConfig = {
  apiKey:
    import.meta.env.VITE_FIREBASE_API_KEY ||
    'AIzaSyDyA38U3X4B0OfOUvxShpFWttlb4arsjPw',

  authDomain:
    import.meta.env.VITE_FIREBASE_AUTH_DOMAIN ||
    'battle-b272d.firebaseapp.com',

  projectId:
    import.meta.env.VITE_FIREBASE_PROJECT_ID ||
    'battle-b272d',

  storageBucket:
    import.meta.env.VITE_FIREBASE_STORAGE_BUCKET ||
    'battle-b272d.firebasestorage.app',

  messagingSenderId:
    import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID ||
    '502581278531',

  appId:
    import.meta.env.VITE_FIREBASE_APP_ID ||
    '1:502581278531:web:69cb3ac2c1d58b3a1661f6'
};


// ======================================================
// INITIALIZE FIREBASE
// ======================================================

let app = null;
let db = null;

try {
  app = initializeApp(firebaseConfig);
  db = getFirestore(app);

  console.log('Firebase initialized successfully');
} catch (error) {
  console.error(
    'Firebase initialization error:',
    error
  );
}

export { db };

export const isFirebaseConfigured = Boolean(db);

const safeStorage = {
  getItem: (key) => {
    try {
      if (typeof window === 'undefined') {
        return null;
      }

      return window.localStorage.getItem(key);
    } catch (error) {
      console.warn('localStorage getItem failed:', error);
      return null;
    }
  },
  setItem: (key, value) => {
    try {
      if (typeof window === 'undefined') {
        return;
      }

      window.localStorage.setItem(key, value);
    } catch (error) {
      console.warn('localStorage setItem failed:', error);
    }
  },
  removeItem: (key) => {
    try {
      if (typeof window === 'undefined') {
        return;
      }

      window.localStorage.removeItem(key);
    } catch (error) {
      console.warn('localStorage removeItem failed:', error);
    }
  }
};

// ======================================================
// BROADCAST CHANNEL
// ======================================================

let channel = null;

try {
  if (typeof window !== 'undefined' && 'BroadcastChannel' in window) {
    channel = new BroadcastChannel('quiz_battle_events');
  }
} catch (error) {
  console.warn('BroadcastChannel unavailable:', error);
}

const FALLBACK_KEY_PREFIX = 'qb_session_';


// ======================================================
// LOCAL BROADCAST
// ======================================================

export const broadcastLocalEvent = (
  eventType,
  payload
) => {
  const eventData = {
    type: eventType,
    payload,
    timestamp: Date.now()
  };

  if (channel) {
    channel.postMessage(eventData);
  }

  try {
    safeStorage.setItem(
      'qb_last_event',
      JSON.stringify(eventData)
    );
  } catch (error) {
    console.warn(
      'Local broadcast error:',
      error
    );
  }
};


// ======================================================
// QUIZ FUNCTIONS
// ======================================================

export const saveQuizToFirestore = async (
  quizData
) => {
  if (!db) {
    return;
  }

  try {
    const quizRef = doc(
      db,
      'quizzes',
      quizData.id
    );

    await setDoc(
      quizRef,
      quizData,
      {
        merge: true
      }
    );
  } catch (error) {
    console.error(
      'Firestore saveQuiz error:',
      error
    );

    throw error;
  }
};


export const fetchQuizzesFromFirestore =
  async () => {
    if (!db) {
      return [];
    }

    try {
      const snapshot = await getDocs(
        collection(db, 'quizzes')
      );

      const quizzes = [];

      snapshot.forEach((docSnap) => {
        quizzes.push(
          docSnap.data()
        );
      });

      return quizzes;
    } catch (error) {
      console.error(
        'Firestore fetchQuizzes error:',
        error
      );

      return [];
    }
  };


export const deleteQuizFromFirestore =
  async (quizId) => {
    if (!db) {
      return;
    }

    try {
      await deleteDoc(
        doc(
          db,
          'quizzes',
          quizId
        )
      );
    } catch (error) {
      console.error(
        'Firestore deleteQuiz error:',
        error
      );

      throw error;
    }
  };


// ======================================================
// SAVE GAME SESSION
// ======================================================

export const saveGameSessionToFirebase =
  async (
    gamePin,
    sessionData
  ) => {
    if (!gamePin) {
      throw new Error(
        'Game PIN is required.'
      );
    }

    const normalizedPin =
      String(gamePin).trim();

    try {
      if (db) {
        const gameRef = doc(
          db,
          'games',
          normalizedPin
        );

        await setDoc(
          gameRef,
          sessionData,
          {
            merge: true
          }
        );

        console.log(
          'Game session saved:',
          normalizedPin
        );
      }

      // Local fallback
      safeStorage.setItem(
        `${FALLBACK_KEY_PREFIX}${normalizedPin}`,
        JSON.stringify(sessionData)
      );

      broadcastLocalEvent(
        'GAME_SESSION_UPDATED',
        {
          gamePin: normalizedPin,
          sessionData
        }
      );

    } catch (error) {
      console.error(
        'saveGameSessionToFirebase error:',
        error
      );

      throw error;
    }
  };


// ======================================================
// GET GAME SESSION
// IMPORTANT: THIS EXPORT FIXES YOUR ERROR
// ======================================================

export const getGameSessionFromFirebase =
  async (
    gamePin
  ) => {
    if (!gamePin) {
      throw new Error(
        'Game PIN is required.'
      );
    }

    const normalizedPin =
      String(gamePin).trim();

    // Firebase
    if (db) {
      try {
        const gameRef = doc(
          db,
          'games',
          normalizedPin
        );

        const snapshot =
          await getDoc(gameRef);

        if (snapshot.exists()) {
          return snapshot.data();
        }

      } catch (error) {
        console.error(
          'getGameSessionFromFirebase error:',
          error
        );

        throw error;
      }
    }

    // Local fallback
    try {
      const localSession =
        safeStorage.getItem(
          `${FALLBACK_KEY_PREFIX}${normalizedPin}`
        );

      if (localSession) {
        return JSON.parse(
          localSession
        );
      }
    } catch (error) {
      console.error(
        'Local game session error:',
        error
      );
    }

    throw new Error(
      'Game PIN not found. Please check the PIN and try again.'
    );
  };


// ======================================================
// UPDATE GAME SESSION
// ======================================================

export const updateGameSessionInFirebase =
  async (
    gamePin,
    updateFields
  ) => {
    if (!gamePin) {
      throw new Error(
        'Game PIN is required.'
      );
    }

    const normalizedPin =
      String(gamePin).trim();

    try {
      if (db) {
        const gameRef = doc(
          db,
          'games',
          normalizedPin
        );

        await updateDoc(
          gameRef,
          updateFields
        );
      }

      // Local fallback
      const existing =
        safeStorage.getItem(
          `${FALLBACK_KEY_PREFIX}${normalizedPin}`
        );

      const parsedExisting =
        existing ? JSON.parse(existing) : {};

      const updated = {
        ...parsedExisting,
        ...updateFields
      };

      safeStorage.setItem(
        `${FALLBACK_KEY_PREFIX}${normalizedPin}`,
        JSON.stringify(updated)
      );

      broadcastLocalEvent(
        'GAME_SESSION_UPDATED',
        {
          gamePin: normalizedPin,
          sessionData: updated
        }
      );

    } catch (error) {
      console.error(
        'updateGameSessionInFirebase error:',
        error
      );

      throw error;
    }
  };


// ======================================================
// SAVE PLAYER
// ======================================================

export const savePlayerToFirebase =
  async (
    gamePin,
    player
  ) => {
    if (!gamePin) {
      throw new Error(
        'Game PIN is required.'
      );
    }

    if (!player?.id) {
      throw new Error(
        'Player ID is required.'
      );
    }

    const normalizedPin =
      String(gamePin).trim();

    try {
      // Firebase
      if (db) {
        const playerRef = doc(
          db,
          'games',
          normalizedPin,
          'players',
          player.id
        );

        await setDoc(
          playerRef,
          player,
          {
            merge: true
          }
        );

        console.log(
          'Player saved:',
          player.nickname
        );
      }

      // Local fallback
      const key =
        `qb_players_${normalizedPin}`;

      const existingRaw =
        safeStorage.getItem(key);

      const players =
        existingRaw
          ? JSON.parse(existingRaw)
          : {};

      players[player.id] = {
        ...(players[player.id] || {}),
        ...player
      };

      safeStorage.setItem(
        key,
        JSON.stringify(players)
      );

      broadcastLocalEvent(
        'PLAYER_JOINED',
        {
          gamePin: normalizedPin,
          player,
          players
        }
      );

    } catch (error) {
      console.error(
        'savePlayerToFirebase error:',
        error
      );

      throw error;
    }
  };


// ======================================================
// SAVE PLAYER RESPONSE
// ======================================================

export const savePlayerResponseToFirebase =
  async (
    gamePin,
    responseData
  ) => {
    if (!gamePin) {
      throw new Error(
        'Game PIN is required.'
      );
    }

    const responseId =
      `q${responseData.questionIndex}_${responseData.playerId}`;

    const payload = {
      playerId:
        responseData.playerId,

      questionIndex:
        responseData.questionIndex,

      optionId:
        responseData.optionId ??
        responseData.selectedOption ??
        0,

      isCorrect:
        Boolean(
          responseData.isCorrect
        ),

      timeTakenMs:
        Number(
          responseData.timeTakenMs ??
          responseData.timeTaken ??
          0
        ),

      pointsEarned:
        Number(
          responseData.pointsEarned || 0
        ),

      gamePin:
        String(gamePin),

      timestamp:
        Date.now()
    };

    if (db) {
      try {
        const responseRef = doc(
          db,
          'games',
          String(gamePin),
          'responses',
          responseId
        );

        await setDoc(
          responseRef,
          payload,
          {
            merge: true
          }
        );

      } catch (error) {
        console.error(
          'savePlayerResponseToFirebase error:',
          error
        );

        throw error;
      }
    }

    broadcastLocalEvent(
      'PLAYER_ANSWERED',
      {
        gamePin: String(gamePin),
        responseData: payload
      }
    );
  };


// ======================================================
// GAME SESSION LISTENER
// ======================================================

export const subscribeToGameSession =
  (
    gamePin,
    callback
  ) => {
    if (
      !gamePin ||
      typeof callback !== 'function'
    ) {
      return () => {};
    }

    const normalizedPin =
      String(gamePin).trim();

    let unsubscribeFirestore =
      () => {};

    // Firebase
    if (db) {
      try {
        const gameRef = doc(
          db,
          'games',
          normalizedPin
        );

        unsubscribeFirestore =
          onSnapshot(
            gameRef,
            (snapshot) => {
              if (
                snapshot.exists()
              ) {
                callback(
                  snapshot.data()
                );
              }
            },
            (error) => {
              console.error(
                'Game listener error:',
                error
              );
            }
          );

      } catch (error) {
        console.error(
          'Game listener setup error:',
          error
        );
      }
    }

    // Broadcast
    const handleBroadcast =
      (event) => {
        const payload =
          event.data?.payload;

        if (
          payload?.gamePin ===
            normalizedPin &&
          payload?.sessionData
        ) {
          callback(
            payload.sessionData
          );
        }
      };

    if (channel) {
      channel.addEventListener(
        'message',
        handleBroadcast
      );
    }

    // Local
    try {
      const localSession =
        safeStorage.getItem(
          `${FALLBACK_KEY_PREFIX}${normalizedPin}`
        );

      if (localSession) {
        callback(
          JSON.parse(
            localSession
          )
        );
      }
    } catch (error) {
      console.warn(
        'Local session error:',
        error
      );
    }

    return () => {
      unsubscribeFirestore();

      if (channel) {
        channel.removeEventListener(
          'message',
          handleBroadcast
        );
      }
    };
  };


// ======================================================
// PLAYERS LISTENER
// ======================================================

export const subscribeToPlayers =
  (
    gamePin,
    callback
  ) => {
    if (
      !gamePin ||
      typeof callback !== 'function'
    ) {
      return () => {};
    }

    const normalizedPin =
      String(gamePin).trim();

    let unsubscribeFirestore =
      () => {};

    // Firebase
    if (db) {
      try {
        const playersRef =
          collection(
            db,
            'games',
            normalizedPin,
            'players'
          );

        unsubscribeFirestore =
          onSnapshot(
            playersRef,
            (snapshot) => {
              const players = {};

              snapshot.forEach(
                (docSnap) => {
                  players[docSnap.id] =
                    docSnap.data();
                }
              );

              console.log(
                'Players updated:',
                players
              );

              callback(
                players
              );
            },
            (error) => {
              console.error(
                'Players listener error:',
                error
              );
            }
          );

      } catch (error) {
        console.error(
          'Players listener setup error:',
          error
        );
      }
    }

    // Broadcast
    const handleBroadcast =
      (event) => {
        const payload =
          event.data?.payload;

        if (
          payload?.gamePin ===
            normalizedPin &&
          payload?.players
        ) {
          callback(
            payload.players
          );
        }
      };

    if (channel) {
      channel.addEventListener(
        'message',
        handleBroadcast
      );
    }

    // Local fallback
    try {
      const key =
        `qb_players_${normalizedPin}`;

      const existingRaw =
        safeStorage.getItem(key);

      if (existingRaw) {
        callback(
          JSON.parse(
            existingRaw
          )
        );
      }
    } catch (error) {
      console.warn(
        'Local players error:',
        error
      );
    }

    return () => {
      unsubscribeFirestore();

      if (channel) {
        channel.removeEventListener(
          'message',
          handleBroadcast
        );
      }
    };
  };