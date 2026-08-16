import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { savePlayerToFirebase, savePlayerResponseToFirebase } from '../../services/firebase';

const AVATARS = ['🚀', '🦊', '⚡', '🐉', '👾', '🦁', '🦉', '💎', '🔥', '🦄'];

export const calculateSpeedScore = (timeRemaining, totalTimeLimit, basePoints = 1000, difficulty = 'Medium') => {
  if (totalTimeLimit <= 0) return 500;
  const ratio = Math.min(1, Math.max(0.1, timeRemaining / totalTimeLimit));
  
  // Difficulty multiplier
  const diffMultiplier = difficulty === 'Hard' ? 1.5 : difficulty === 'Easy' ? 1.0 : 1.2;
  const rawPoints = Math.round(basePoints * (0.5 + (0.5 * ratio)) * diffMultiplier);

  return Math.min(Math.round(basePoints * diffMultiplier), Math.max(500, rawPoints));
};

// Async Thunk: Player Joins Game Session (with Duplicate Nickname Validation)
export const joinGameAsync = createAsyncThunk(
  'players/joinGame',
  async ({ gamePin, nickname, avatar }, { getState, rejectWithValue }) => {
    try {
      const { players } = getState();
      const existingPlayers = Object.values(players.players || {});

      // Duplicate Nickname Check
      const nicknameExists = existingPlayers.some(
        p => p.nickname.toLowerCase() === nickname.trim().toLowerCase()
      );

      if (nicknameExists) {
        throw new Error(`Nickname "${nickname.trim()}" is already taken in this game room! Please choose another.`);
      }

      const playerId = 'player-' + Math.random().toString(36).substring(2, 9);
      const chosenAvatar = avatar || AVATARS[Math.floor(Math.random() * AVATARS.length)];

      const playerRecord = {
        id: playerId,
        nickname: nickname.trim(),
        avatar: chosenAvatar,
        score: 0,
        streak: 0,
        previousRank: null,
        lastAnswerIndex: null,
        lastAnswerTime: null,
        lastScoreGain: 0,
        isCorrect: null,
        joinedAt: Date.now()
      };

      // Store local session for reconnect support
      sessionStorage.setItem('qb_player_session', JSON.stringify({ gamePin, playerRecord }));

      await savePlayerToFirebase(gamePin, playerRecord);
      return playerRecord;
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

// Async Thunk: Submit Player Answer with Firebase Logging
export const submitAnswerAsync = createAsyncThunk(
  'players/submitAnswer',
  async ({ gamePin, answerIndex, timeRemaining, totalTimeLimit, correctIndex, points = 1000, difficulty = 'Medium', questionIndex = 0 }, { getState, rejectWithValue }) => {
    try {
      const { players } = getState();
      const myId = players.myPlayerId;
      if (!myId) throw new Error("Player session not initialized");

      const existingPlayer = players.players[myId] || {};
      const isCorrect = (answerIndex === correctIndex);

      let scoreGain = 0;
      let newStreak = 0;

      if (isCorrect) {
        const speedScore = calculateSpeedScore(timeRemaining, totalTimeLimit, points, difficulty);
        newStreak = (existingPlayer.streak || 0) + 1;
        const streakBonus = newStreak >= 3 ? 200 : newStreak === 2 ? 100 : 0;
        scoreGain = speedScore + streakBonus;
      } else {
        newStreak = 0;
        scoreGain = 0;
      }

      const updatedPlayer = {
        ...existingPlayer,
        id: myId,
        score: (existingPlayer.score || 0) + scoreGain,
        streak: newStreak,
        lastAnswerIndex: answerIndex,
        lastAnswerTime: timeRemaining,
        lastScoreGain: scoreGain,
        isCorrect
      };

      // Save player score
      await savePlayerToFirebase(gamePin, updatedPlayer);

      // Save response log to Firebase subcollection
      const responseLog = {
        playerId: myId,
        nickname: existingPlayer.nickname,
        questionIndex,
        selectedOption: answerIndex,
        isCorrect,
        timeTaken: (totalTimeLimit - timeRemaining),
        pointsEarned: scoreGain,
        timestamp: Date.now()
      };
      await savePlayerResponseToFirebase(gamePin, responseLog);

      return updatedPlayer;
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

const playersSlice = createSlice({
  name: 'players',
  initialState: {
    players: {},
    myPlayerId: null,
    myNickname: '',
    myAvatar: '🚀',
    hasAnsweredCurrentQuestion: false,
    joinError: null,
    loading: false
  },
  reducers: {
    setPlayers: (state, action) => {
      state.players = action.payload || {};
    },
    setMyPlayer: (state, action) => {
      state.myPlayerId = action.payload.id;
      state.myNickname = action.payload.nickname;
      state.myAvatar = action.payload.avatar;
    },
    resetAnswerState: (state) => {
      state.hasAnsweredCurrentQuestion = false;
    },
    setHasAnswered: (state, action) => {
      state.hasAnsweredCurrentQuestion = action.payload;
    },
    clearJoinError: (state) => {
      state.joinError = null;
    },
    restorePlayerSession: (state, action) => {
      const { playerRecord } = action.payload;
      state.myPlayerId = playerRecord.id;
      state.myNickname = playerRecord.nickname;
      state.myAvatar = playerRecord.avatar;
      state.players[playerRecord.id] = playerRecord;
    },
    resetPlayers: (state) => {
      state.players = {};
      state.myPlayerId = null;
      state.myNickname = '';
      state.hasAnsweredCurrentQuestion = false;
      state.joinError = null;
      sessionStorage.removeItem('qb_player_session');
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(joinGameAsync.pending, (state) => {
        state.loading = true;
        state.joinError = null;
      })
      .addCase(joinGameAsync.fulfilled, (state, action) => {
        state.loading = false;
        state.myPlayerId = action.payload.id;
        state.myNickname = action.payload.nickname;
        state.myAvatar = action.payload.avatar;
        state.players[action.payload.id] = action.payload;
        state.joinError = null;
      })
      .addCase(joinGameAsync.rejected, (state, action) => {
        state.loading = false;
        state.joinError = action.payload;
      })
      .addCase(submitAnswerAsync.fulfilled, (state, action) => {
        state.hasAnsweredCurrentQuestion = true;
        state.players[action.payload.id] = action.payload;
      });
  }
});

export const { 
  setPlayers, 
  setMyPlayer, 
  resetAnswerState, 
  setHasAnswered, 
  clearJoinError, 
  restorePlayerSession,
  resetPlayers 
} = playersSlice.actions;

export default playersSlice.reducer;
