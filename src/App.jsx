import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import Navbar from './components/Navbar';
import LandingPage from './components/LandingPage';
import QuizCreator from './components/QuizCreator';
import QuizLibrary from './components/QuizLibrary';
import DualViewSimulator from './components/DualViewSimulator';

import HostLobby from './components/HostView/HostLobby';
import HostQuestion from './components/HostView/HostQuestion';
import HostAnswerReveal from './components/HostView/HostAnswerReveal';
import HostLeaderboard from './components/HostView/HostLeaderboard';
import HostPodium from './components/HostView/HostPodium';

import PlayerJoin from './components/PlayerView/PlayerJoin';
import PlayerWaiting from './components/PlayerView/PlayerWaiting';
import PlayerQuestion from './components/PlayerView/PlayerQuestion';
import PlayerFeedback from './components/PlayerView/PlayerFeedback';

import { subscribeToGameSession, subscribeToPlayers } from './services/firebase';
import { setGameSession } from './store/slices/gameSlice';
import { setPlayers, resetAnswerState, restorePlayerSession } from './store/slices/playersSlice';

export default function App() {
  const dispatch = useDispatch();
  const [activeMode, setActiveMode] = useState('LANDING');

  const gamePin = useSelector((state) => state.game.gamePin);
  const gameStatus = useSelector((state) => state.game.status);
  const currentQuestionIndex = useSelector((state) => state.game.currentQuestionIndex);
  const myPlayerId = useSelector((state) => state.players.myPlayerId);

  // Restore Player Session upon refresh if available
  useEffect(() => {
    const saved = sessionStorage.getItem('qb_player_session');
    if (saved && !myPlayerId) {
      try {
        const parsed = JSON.parse(saved);
        dispatch(restorePlayerSession(parsed));
      } catch (e) {}
    }
  }, [myPlayerId, dispatch]);

  // Real-Time Firebase & Fallback Subscriptions
  useEffect(() => {
    if (!gamePin) return;

    const unsubSession = subscribeToGameSession(gamePin, (sessionData) => {
      dispatch(setGameSession(sessionData));
    });

    const unsubPlayers = subscribeToPlayers(gamePin, (playersObj) => {
      dispatch(setPlayers(playersObj));
    });

    return () => {
      unsubSession();
      unsubPlayers();
    };
  }, [gamePin, dispatch]);

  // Reset local answer state when current question advances
  useEffect(() => {
    dispatch(resetAnswerState());
  }, [currentQuestionIndex, dispatch]);

  // Render Host Screen according to gameStatus phase
  const renderHostScreen = () => {
    switch (gameStatus) {
      case 'LOBBY':
        return <HostLobby />;
      case 'QUESTION':
        return <HostQuestion />;
      case 'SHOW_ANSWER':
        return <HostAnswerReveal />;
      case 'LEADERBOARD':
        return <HostLeaderboard />;
      case 'PODIUM':
        return <HostPodium setActiveMode={setActiveMode} />;
      default:
        return <HostLobby />;
    }
  };

  // Render Player Screen according to gameStatus phase
  const renderPlayerScreen = () => {
    if (!myPlayerId) {
      return <PlayerJoin />;
    }
    switch (gameStatus) {
      case 'LOBBY':
        return <PlayerWaiting />;
      case 'QUESTION':
        return <PlayerQuestion />;
      case 'SHOW_ANSWER':
      case 'LEADERBOARD':
        return <PlayerFeedback />;
      case 'PODIUM':
        return <PlayerFeedback />;
      default:
        return <PlayerWaiting />;
    }
  };

  // Main Active Content Switcher
  const renderContent = () => {
    switch (activeMode) {
      case 'HOST':
        return renderHostScreen();
      case 'PLAYER':
        return renderPlayerScreen();
      case 'CREATOR':
        return <QuizCreator setActiveMode={setActiveMode} />;
      case 'LIBRARY':
        return <QuizLibrary setActiveMode={setActiveMode} />;
      case 'DUAL':
        return <DualViewSimulator setActiveMode={setActiveMode} />;
      case 'LANDING':
      default:
        return <LandingPage setActiveMode={setActiveMode} />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-between bg-kahoot-darker text-white">
      
      {/* Header Bar */}
      <Navbar activeMode={activeMode} setActiveMode={setActiveMode} />

      {/* Main View Area */}
      <main className="flex-1 py-6">
        {renderContent()}
      </main>

      {/* Footer */}
      <footer className="py-4 border-t border-white/10 text-center text-xs text-gray-300">
        <p>
          Quiz Battle — Kahoot Clone • Powered by <strong>React + Redux Toolkit + Firebase</strong>
        </p>
      </footer>

    </div>
  );
}
