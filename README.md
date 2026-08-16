# Quiz Battle — Kahoot Clone 🎯⚡

> A full live multiplayer Kahoot clone built with **React**, **Redux Toolkit**, and **Firebase** real-time synchronization.

---

## 🌟 Highlights & Features (39-Point Specification Complete)

1. **📥 CSV Question Import (50+ Questions)**:
   - Hosts can upload `.csv` files (e.g. `web_quiz_50.csv`) containing 50+ questions.
   - Format supported: `Question, Option 1, Option 2, Option 3, Option 4, Correct Answer, Timer, Points, Difficulty`.
   - Built-in validation reports errors line-by-line and loads valid questions directly into the Quiz Builder for review before saving!
2. **✏️ Quiz Builder & Live Question Preview**:
   - Header with Title, Category dropdown (`HTML`, `CSS`, `JavaScript`, `React`, `Web Development`, `Programming`, `General Tech`, `Custom`), Difficulty, Question Count Badge, `[ Import CSV ]`, and `[ Add Question ]`.
   - Question cards with Radio option selector (`● Option B ✓`), Timer selector (10s–60s), Points mode (1000, 2000, 0), Difficulty (`Easy`, `Medium`, `Hard`), Delete, and Duplicate question button.
   - **Live Question Preview Modal**: View question layout, timer ring, and 4 Kahoot shape buttons before launching!
3. **💾 Firebase Cloud Persistence & Response Logging**:
   - Quizzes saved to Firestore collection `quizzes/`.
   - Game sessions saved to `games/{gamePin}`.
   - Player responses logged to Firestore subcollection `games/{gamePin}/responses/{qIndex_playerId}`.
4. **🔢 Game PIN & QR Code Mobile Join**:
   - Huge 6-digit Game PIN display.
   - Dynamic QR Code (`Scan to Join`) generated on host screen. Scanning on mobile auto-fills Game PIN in player join screen (`?pin=123456`).
5. **👥 Polished Host Lobby & Duplicate Nickname Prevention**:
   - Real-time connected player counter (`👥 8 Players Joined`).
   - Animated player cards popping into lobby.
   - Duplicate Nickname Validation: Prevents two players in the same room from using identical nicknames ("Nickname already taken in this room!").
6. **📱 Mobile-First Player Experience & Answer Locking**:
   - Player screen features 4 fixed Kahoot Shape buttons (▲ Red Triangle, ◆ Blue Diamond, ● Yellow Circle, ■ Green Square).
   - Single-tap answer submission with immediate Answer Locking (`Answer Locked ✓ Waiting for host...`).
7. **⏱️ Synchronized Timers & Automatic Reveal**:
   - Server-based timestamp (`questionStartedAt`) ensures 100% synchronized countdown across all Host and Player screens.
8. **📊 Answer Distribution Bar Chart & Rank Movements**:
   - Host reveal screen shows live bar chart distribution (counts & percentages for ▲, ◆, ●, ■) with correct option highlighted in green.
   - Leaderboard displays rank movement badges (`↑1`, `↓2`, `=`).
9. **🏆 Final Podium, Summary Analytics & Play Again**:
   - 3D Gold, Silver, and Bronze pedestals with canvas confetti and victory fanfare.
   - Full summary stats: class accuracy %, average score, top streak 🔥, total questions answered.
   - "Play Again" (re-hosts quiz with a new PIN) and "New Game" options.
10. **📚 Saved Quiz Library**:
    - Browse saved quizzes from Firebase/LocalStorage, filter by category, edit, delete, or start a live game!

---

## 🧠 Redux Store Architecture

The app uses **Redux Toolkit** as the central in-app state management layer, split into **3 dedicated slices**:

```
redux-store/
├── quizSlice      (Quizzes library, categories, CSV parser imports, Firestore sync)
├── gameSlice      (Game PIN, status phases, timer, questionStartedAt timestamp)
└── playersSlice   (Connected players, duplicate nickname checks, speed scoring, answer logs)
```

### 1. `quizSlice` (`src/store/slices/quizSlice.js`)
- **State Shape**:
  ```json
  {
    "quizzes": [ /* Array of quiz objects */ ],
    "activeQuiz": { "id": "quiz-react-redux", "title": "React & Redux Master Battle ⚛️", "category": "React", "questions": [...] },
    "filterCategory": "ALL",
    "loading": false,
    "error": null
  }
  ```
- **Async Thunks**: `fetchQuizzesAsync`, `saveQuizAsync`, `deleteQuizAsync`.
- **Reducers**: `selectQuiz`, `addQuiz`, `updateQuiz`, `deleteQuiz`, `setFilterCategory`.

### 2. `gameSlice` (`src/store/slices/gameSlice.js`)
- **State Shape**:
  ```json
  {
    "gamePin": "842915",
    "quizId": "quiz-react-redux",
    "status": "QUESTION", // 'IDLE' | 'LOBBY' | 'QUESTION' | 'SHOW_ANSWER' | 'LEADERBOARD' | 'PODIUM'
    "currentQuestionIndex": 0,
    "totalQuestions": 10,
    "timer": 20,
    "isTimerRunning": true,
    "questionStartTime": 1771234567890
  }
  ```
- **Async Thunks**: `createGameSessionAsync`, `nextQuestionAsync`, `revealAnswerAsync`, `showLeaderboardAsync`, `endGameAsync`.
- **Reducers**: `setGameSession`, `updateTimer`, `decrementTimer`, `setGameStatus`, `resetGame`.

### 3. `playersSlice` (`src/store/slices/playersSlice.js`)
- **State Shape**:
  ```json
  {
    "players": {
      "player-abc": {
        "id": "player-abc",
        "nickname": "Nikita",
        "avatar": "🚀",
        "score": 1850,
        "streak": 2,
        "lastAnswerIndex": 1,
        "lastScoreGain": 920,
        "isCorrect": true
      }
    },
    "myPlayerId": "player-abc",
    "myNickname": "Nikita",
    "hasAnsweredCurrentQuestion": true,
    "joinError": null
  }
  ```
- **Async Thunks**: `joinGameAsync`, `submitAnswerAsync`.
- **Reducers**: `setPlayers`, `setMyPlayer`, `resetAnswerState`, `clearJoinError`, `restorePlayerSession`, `resetPlayers`.

---

## ⚡ Derived Selectors (`createSelector`)

Located in `src/store/selectors.js`:

1. `selectSortedLeaderboard`: Computes sorted list of players by score descending and calculates rank movements (`↑1`, `↓2`).
2. `selectPodium`: Extracts top 3 podium players with Gold, Silver, and Bronze details.
3. `selectPlayerRank`: Computes local player position, points behind next player, and streak status.
4. `selectCurrentQuestion`: Computes current active question details, total questions, and last question check.
5. `selectAnswerDistribution`: Calculates real-time answer choice distribution (counts for ▲, ◆, ●, ■) for the host reveal bar chart.
6. `selectGameSummaryAnalytics`: Calculates overall class accuracy %, average score, top streak, and total response metrics.

---

## 🛠️ Local Setup Instructions

1. **Install Dependencies**:
   ```bash
   npm install
   ```

2. **Start Development Server**:
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser.

3. **Build for Production**:
   ```bash
   npm run build
   ```

---

## 📥 Testing 50-Question CSV Import

1. Click **Quiz Creator** or **Import CSV**.
2. Select the included **`web_quiz_50.csv`** file in the root directory.
3. Observe the validation modal parsing all 50 questions with options, answers, timers, and difficulty levels.
4. Click **Import 50 Questions into Editor** to review, edit, or launch immediately!
