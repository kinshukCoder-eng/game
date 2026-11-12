import React, { useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Canvas } from '@react-three/fiber';
import { Bloom, EffectComposer } from '@react-three/postprocessing';
import MapEnvironment from '../src/maps/MapEnvironment.jsx';
import MapObstacle from '../src/obstacles/MapObstacle.jsx';
import { MAPS, getMap } from '../src/maps/catalog.js';

function Scene({ mapId }) {
  const speed = useRef(0), time = useRef(0);
  return <>
    <MapEnvironment mapId={mapId} speedRef={speed} isPaused />
    <MapObstacle obstacle={{ type: 'laser', x: 0, z: 0, timeOffset: 0 }} mapId={mapId} timeRef={time} isPaused />
    <EffectComposer disableNormalPass><Bloom luminanceThreshold={0.9} luminanceSmoothing={0.9} height={300} intensity={getMap(mapId).bloom} mipmapBlur /></EffectComposer>
  </>;
}
function Review() {
  const [mapId, setMapId] = useState('original-map');
  return <main style={{ maxWidth: 888, margin: '24px auto', padding: '0 20px' }}>
    <h1 style={{ fontSize: 22 }}>Central-post red beam</h1>
    <p>Supplied reference</p>
    <img src="/artifacts/gate-reference.png" alt="User reference: angled red beam behind a single central dark post" style={{ display: 'block', width: '100%', imageRendering: 'pixelated' }} />
    <p><label>In-game model: <select value={mapId} onChange={e => setMapId(e.target.value)}>{MAPS.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}</select></label></p>
    <div style={{ aspectRatio: '222 / 72' }}><Canvas camera={{ position: [0, 5.8, 20], fov: 24 }} onCreated={({ camera }) => camera.lookAt(1.2, 0, 0)}>
      <Scene mapId={mapId} />
    </Canvas></div>
    <p>The actual shared obstacle and map renderer, paused for comparison.</p>
  </main>;
}
createRoot(document.getElementById('root')).render(<Review />);
