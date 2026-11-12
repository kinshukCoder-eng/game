import React, { useState, Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { EffectComposer, Bloom, ChromaticAberration, Vignette, Scanline, Noise } from '@react-three/postprocessing';
import { BlendFunction } from 'postprocessing';
import GameScene from './GameScene';
import ShipHangar from './ships/ShipHangar.jsx';
import { ALL_SHIPS } from './ships/catalog.js';
import { FLIGHT_CAMERA } from './ships/flightView.js';
import MapSelector from './maps/MapSelector.jsx';
import { MAPS, getMap } from './maps/catalog.js';
import { isOpenWorldMap } from './maps/openWorld.js';
import './index.css';

function App() {
  const [score, setScore] = useState(0);
  const [speed, setSpeed] = useState(0);
  const [boostProgress, setBoostProgress] = useState(0);
  const [nearMissBonus, setNearMissBonus] = useState(0);
  const [gameState, setGameState] = useState('home');
  const [selectedMap, setSelectedMap] = useState(() => getMap(localStorage.getItem('scifi_map')).id);
  const activeMap = getMap(selectedMap);
  const hasRun = ['playing', 'paused', 'gameover'].includes(gameState);
  const [selectedShip, setSelectedShip] = useState(() => {
    const saved = localStorage.getItem('scifi_ship');
    return ALL_SHIPS.some((ship) => ship.id === saved) ? saved : 'x-wing';
  });
  const [gameKey, setGameKey] = useState(0);
  const [highScore, setHighScore] = useState(() => {
    const saved = localStorage.getItem('scifi_highscore');
    return saved ? parseInt(saved, 10) : 0;
  });
  const [touchSteering, setTouchSteering] = useState({ left: false, right: false });
  const nearMissTimer = React.useRef(null);

  React.useEffect(() => {
    localStorage.setItem('scifi_ship', selectedShip);
  }, [selectedShip]);

  React.useEffect(() => {
    localStorage.setItem('scifi_map', selectedMap);
  }, [selectedMap]);

  const openMaps = () => {
    setTouchSteering({ left: false, right: false });
    setGameState('maps');
  };

  const restartGame = React.useCallback(() => {
    setScore(0);
    setBoostProgress(0);
    setNearMissBonus(0);
    setGameState('playing');
    setGameKey((prev) => prev + 1);
  }, []);

  React.useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.target instanceof HTMLElement && (e.target.closest('button, input, textarea, select') || e.target.isContentEditable)) return;
      if (e.key === ' ' || e.key === 'Spacebar') {
        e.preventDefault();
        if (gameState === 'playing') {
          setGameState('paused');
        } else if (gameState === 'paused') {
          setGameState('playing');
        } else if (gameState === 'gameover' || gameState === 'home') {
          restartGame();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [gameState, restartGame]);

  React.useEffect(() => {
    const clearTouchSteering = () => setTouchSteering({ left: false, right: false });
    window.addEventListener('blur', clearTouchSteering);
    return () => window.removeEventListener('blur', clearTouchSteering);
  }, []);

  React.useEffect(() => () => window.clearTimeout(nearMissTimer.current), []);

  const handleNearMiss = React.useCallback((bonus) => {
    setNearMissBonus(bonus);
    window.clearTimeout(nearMissTimer.current);
    nearMissTimer.current = window.setTimeout(() => setNearMissBonus(0), 900);
  }, []);

  const setTouchDirection = (direction, active) => {
    setTouchSteering((current) => ({ ...current, [direction]: active }));
  };

  const handleGameOver = (finalScore) => {
    setGameState('gameover');
    if (finalScore > highScore) {
      setHighScore(finalScore);
      localStorage.setItem('scifi_highscore', finalScore.toString());
    }
  };

  return (
    <>
      {hasRun && <Canvas
        shadows={isOpenWorldMap(selectedMap)}
        camera={{ position: FLIGHT_CAMERA.position, fov: FLIGHT_CAMERA.fov }}
        style={{ background: 'transparent' }}
        gl={{ antialias: false }} // Better performance for post-processing
      >
        <Suspense fallback={null}>
          <GameScene key={gameKey} onGameOver={handleGameOver} onNearMiss={handleNearMiss} updateScore={setScore} updateSpeed={setSpeed} updateBoost={setBoostProgress} selectedShip={selectedShip} selectedMap={selectedMap} isPaused={gameState === 'paused'} touchSteering={touchSteering} />

          {/* Post Processing for Premium Aesthetic */}
          <EffectComposer disableNormalPass>
            <Bloom
              luminanceThreshold={0.9}
              luminanceSmoothing={0.9}
              height={300}
              intensity={activeMap.bloom}
              mipmapBlur
            />
            <ChromaticAberration
              offset={[0.0005, 0.0005]}
              blendFunction={BlendFunction.NORMAL}
            />
            <Noise opacity={activeMap.noise} />
            <Scanline density={1.5} opacity={activeMap.scanline} blendFunction={BlendFunction.OVERLAY} />
            <Vignette
              eskil={false}
              offset={0.1}
              darkness={activeMap.vignette}
            />
          </EffectComposer>
        </Suspense>
      </Canvas>}

      {/* 2D UI Overlay */}
      <div className="game-overlay">
        {(gameState === 'playing' || gameState === 'gameover' || gameState === 'paused') && (
          <div className="hud-top">
            <div className="score-board">
              SCORE: {score.toString().padStart(6, '0')}
              <br />
              <span style={{ fontSize: '0.6em', color: '#00f0ff' }}>HIGH: {highScore.toString().padStart(6, '0')}</span>
            </div>
            <div className="speed-board">
              SPEED: {speed} KPH
            </div>
            <div className="controls-hint"><span className="current-map-label">{activeMap.name}</span> · A / D OR ← / → TO STEER · SPACE TO PAUSE</div>
            {boostProgress > 0 && (
              <div className="boost-meter" role="meter" aria-label="Boost remaining" aria-valuemin="0" aria-valuemax="100" aria-valuenow={Math.round(boostProgress * 100)}>
                <span>BOOST</span>
                <span className="boost-track"><span className="boost-fill" style={{ width: `${boostProgress * 100}%` }} /></span>
              </div>
            )}
          </div>
        )}

        {nearMissBonus > 0 && gameState === 'playing' && <div className="near-miss-toast">NEAR MISS&nbsp; +{nearMissBonus}</div>}

        {gameState === 'playing' && (
          <button className="pause-run" onClick={() => setGameState('paused')} aria-label="Pause run">Ⅱ</button>
        )}

        {gameState === 'playing' && (
          <div className="touch-controls" aria-label="Touch steering controls">
            {['left', 'right'].map((direction) => (
              <button
                key={direction}
                type="button"
                aria-label={`Steer ${direction}`}
                className={touchSteering[direction] ? 'touch-control active' : 'touch-control'}
                onPointerDown={(event) => {
                  event.preventDefault();
                  event.currentTarget.setPointerCapture(event.pointerId);
                  setTouchDirection(direction, true);
                }}
                onPointerUp={() => setTouchDirection(direction, false)}
                onPointerCancel={() => setTouchDirection(direction, false)}
                onLostPointerCapture={() => setTouchDirection(direction, false)}
              >
                {direction === 'left' ? '◀' : '▶'}
              </button>
            ))}
          </div>
        )}

        {gameState === 'gameover' && (
          <div className="game-over">
            <h1>CRASHED</h1>
            <p>Final Score: {score}</p>
            {score >= highScore && score > 0 && <p style={{ color: '#00ffaa' }}>NEW HIGH SCORE!</p>}
            <button className="restart-button" onClick={restartGame}>
              Restart System
            </button>
            <button className="restart-button" style={{ marginTop: '10px', background: 'transparent', border: '1px solid #00f0ff' }} onClick={() => setGameState('home')}>
              Main Menu
            </button>
          </div>
        )}

        {gameState === 'paused' && (
          <div className="game-over">
            <h1>PAUSED</h1>
            <button className="restart-button" onClick={() => setGameState('playing')}>
              Resume
            </button>
            <button className="restart-button" style={{ marginTop: '10px', background: 'transparent', border: '1px solid #00f0ff' }} onClick={() => setGameState('home')}>
              Quit to Menu
            </button>
          </div>
        )}

        {gameState === 'home' && (
          <div className="game-over">
            <h1 style={{ fontSize: '4rem', color: '#00f0ff', textShadow: '0 0 20px #00f0ff' }}>NEON DRIFTER</h1>
            <button className="restart-button" onClick={restartGame}>
              Start Run
            </button>
            <button className="restart-button menu-secondary" onClick={openMaps}>
              Maps
            </button>
            <button className="restart-button" style={{ marginTop: '20px', background: '#220044', borderColor: '#ff0055', color: '#ff0055' }} onClick={() => setGameState('store')}>
              Garage
            </button>
            <p className="home-fleet-note">{ALL_SHIPS.length} ships · {MAPS.length} maps · {activeMap.name}</p>
          </div>
        )}

        {gameState === 'store' && (
          <ShipHangar selectedShip={selectedShip} onSelect={setSelectedShip} onLaunch={restartGame} onBack={() => setGameState('home')} />
        )}
        {gameState === 'maps' && (
          <MapSelector selectedMap={selectedMap} onSelect={setSelectedMap}
            onBack={() => setGameState('home')} onLaunch={restartGame} />
        )}
      </div>
    </>
  );
}

export default App;
