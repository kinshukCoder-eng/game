import React, { Suspense, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { Bloom, ChromaticAberration, EffectComposer, Noise, Scanline, Vignette } from '@react-three/postprocessing';
import { BlendFunction } from 'postprocessing';
import GameScene from './GameScene';
import ShipHangar from './ships/ShipHangar.jsx';
import { ALL_SHIPS } from './ships/catalog.js';
import { FLIGHT_CAMERA } from './ships/flightView.js';
import MapSelector from './maps/MapSelector.jsx';
import { MAPS, getMap } from './maps/catalog.js';
import { isOpenWorldMap } from './maps/openWorld.js';
import { loadHighScore, readStoredValue, writeStoredValue } from './game/modes.js';
import './index.css';

export default function App() {
  const [score, setScore] = useState(0), [speed, setSpeed] = useState(0), [boost, setBoost] = useState(0);
  const [bonus, setBonus] = useState(0), [state, setState] = useState('home');
  const [mapId, setMapId] = useState(() => getMap(readStoredValue('scifi_map')).id);
  const [shipId, setShipId] = useState(() => { const id = readStoredValue('scifi_ship'); return ALL_SHIPS.some(ship => ship.id === id) ? id : 'x-wing'; });
  const [key, setKey] = useState(0), [high, setHigh] = useState(loadHighScore());
  const [steering, setSteering] = useState({ left: false, right: false });
  const timer = React.useRef(null), map = getMap(mapId), running = ['playing', 'paused', 'gameover'].includes(state);
  React.useEffect(() => { writeStoredValue('scifi_ship', shipId); }, [shipId]);
  React.useEffect(() => { writeStoredValue('scifi_map', mapId); }, [mapId]);
  const home = React.useCallback(() => { setSteering({ left: false, right: false }); setState('home'); }, []);
  const restart = React.useCallback(() => { setScore(0); setSpeed(0); setBoost(0); setBonus(0); setSteering({ left: false, right: false }); window.clearTimeout(timer.current); setState('playing'); setKey(k => k + 1); }, []);
  const pause = React.useCallback(() => { setSteering({ left: false, right: false }); setState('paused'); }, []);
  React.useEffect(() => {
    const clear = () => setSteering({ left: false, right: false });
    const onKey = event => { if (event.target instanceof HTMLElement && event.target.closest('button,input,textarea,select')) return; if (event.key === 'Escape' || event.key === ' ' || event.key === 'Spacebar') { event.preventDefault(); if (event.repeat) return; if (state === 'playing') pause(); else if (state === 'paused') setState('playing'); else if (state === 'home' || state === 'gameover') restart(); } };
    window.addEventListener('keydown', onKey); window.addEventListener('blur', clear); document.addEventListener('visibilitychange', clear);
    return () => { window.removeEventListener('keydown', onKey); window.removeEventListener('blur', clear); document.removeEventListener('visibilitychange', clear); };
  }, [state, pause, restart]);
  React.useEffect(() => () => window.clearTimeout(timer.current), []);
  const gameOver = finalScore => { setState('gameover'); setSteering({ left: false, right: false }); if (finalScore > high) { setHigh(finalScore); writeStoredValue('scifi_highscore', finalScore); } };
  const nearMiss = value => { setBonus(value); window.clearTimeout(timer.current); timer.current = window.setTimeout(() => setBonus(0), 900); };
  const touch = (direction, active) => setSteering(current => ({ ...current, [direction]: active }));
  return <>
    {running && <Canvas shadows={isOpenWorldMap(mapId)} camera={{ position: FLIGHT_CAMERA.position, fov: FLIGHT_CAMERA.fov }} style={{ background: 'transparent' }} gl={{ antialias: false }}><Suspense fallback={null}><GameScene key={key} onGameOver={gameOver} onNearMiss={nearMiss} updateScore={setScore} updateSpeed={setSpeed} updateBoost={setBoost} selectedShip={shipId} selectedMap={mapId} isPaused={state !== 'playing'} touchSteering={steering} /><EffectComposer disableNormalPass><Bloom luminanceThreshold={0.9} luminanceSmoothing={0.9} height={300} intensity={map.bloom} mipmapBlur /><ChromaticAberration offset={[0.0005, 0.0005]} blendFunction={BlendFunction.NORMAL} /><Noise opacity={map.noise} /><Scanline density={1.5} opacity={map.scanline} blendFunction={BlendFunction.OVERLAY} /><Vignette eskil={false} offset={0.1} darkness={map.vignette} /></EffectComposer></Suspense></Canvas>}
    <div className="game-overlay">
      {running && <div className="hud-top"><div className="score-board">SCORE: {score.toString().padStart(6, '0')}<br /><span>HIGH: {high.toString().padStart(6, '0')}</span></div><div className="speed-board">SPEED: {speed} KPH</div><div className="controls-hint"><span className="current-map-label">{map.name}</span> · A / D OR ← / → TO STEER · SPACE TO PAUSE</div>{boost > 0 && <div className="boost-meter" role="meter" aria-label="Boost remaining" aria-valuemin="0" aria-valuemax="100" aria-valuenow={Math.round(boost * 100)}><span>BOOST</span><span className="boost-track"><span className="boost-fill" style={{ width: `${boost * 100}%` }} /></span></div>}</div>}
      {bonus > 0 && state === 'playing' && <div className="near-miss-toast">NEAR MISS&nbsp; +{bonus}</div>}
      {state === 'playing' && <button className="pause-run" onClick={pause} aria-label="Pause run">Ⅱ</button>}
      {state === 'playing' && <div className="touch-controls" aria-label="Touch steering controls">{['left', 'right'].map(direction => <button key={direction} type="button" aria-label={`Steer ${direction}`} className={steering[direction] ? 'touch-control active' : 'touch-control'} onPointerDown={event => { event.preventDefault(); event.currentTarget.setPointerCapture(event.pointerId); touch(direction, true); }} onPointerUp={() => touch(direction, false)} onPointerCancel={() => touch(direction, false)} onLostPointerCapture={() => touch(direction, false)}>{direction === 'left' ? '◀' : '▶'}</button>)}</div>}
      {state === 'gameover' && <div className="game-over"><h1>CRASHED</h1><p>Final Score: {score}</p>{score >= high && score > 0 && <p style={{ color: '#00ffaa' }}>NEW HIGH SCORE!</p>}<button className="restart-button" onClick={restart}>Restart System</button><button className="restart-button" style={{ marginTop: '10px', background: 'transparent', border: '1px solid #00f0ff' }} onClick={home}>Main Menu</button></div>}
      {state === 'paused' && <div className="game-over"><h1>PAUSED</h1><button className="restart-button" onClick={() => setState('playing')}>Resume</button><button className="restart-button" style={{ marginTop: '10px', background: 'transparent', border: '1px solid #00f0ff' }} onClick={home}>Quit to Menu</button></div>}
      {state === 'home' && <div className="game-over home-menu"><h1>NEON DRIFTER</h1><p>Fly as far as you can. Collect boost rings and avoid obstacles.</p><button className="restart-button" onClick={restart}>Start Run</button><button className="restart-button menu-secondary" onClick={() => setState('maps')}>Maps</button><button className="restart-button garage-menu-button" onClick={() => setState('store')}>Garage</button><p className="home-fleet-note">{ALL_SHIPS.length} ships · {MAPS.length} maps · {map.name}</p></div>}
      {state === 'store' && <ShipHangar selectedShip={shipId} onSelect={setShipId} onLaunch={restart} onBack={home} />}
      {state === 'maps' && <MapSelector selectedMap={mapId} onSelect={setMapId} onBack={home} onLaunch={restart} />}
    </div>
  </>;
}
