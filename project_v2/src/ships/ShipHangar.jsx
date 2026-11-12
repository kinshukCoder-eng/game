import { useEffect, useMemo, useRef, useState, Suspense } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { ALL_SHIPS, REFERENCE_SHIPS, LEGACY_SHIPS, isReferenceShip } from './catalog.js';
import { fitShipCamera, getShipModel } from './models.js';

const thumbnails = {};
const VIEWS = { Perspective: [12, 8, -15], Front: [0, 2, -20], Side: [20, 2, 0], Top: [0, 20, -0.01] };

function StudioLights() {
  return <>
    <hemisphereLight args={['#dcecff', '#66717d', 2.2]} />
    <directionalLight position={[-8, 10, -8]} intensity={3.5} color="#fff1d9" />
    <directionalLight position={[8, 4, 5]} intensity={2.8} color="#8dc9ff" />
    <directionalLight position={[1, -5, -4]} intensity={0.8} />
  </>;
}

function InspectModel({ id, rotating, view, reset }) {
  const model = useMemo(() => getShipModel(id).clone(), [id]);
  const ref = useRef();
  const controls = useRef();
  const { camera, size } = useThree();
  useEffect(() => {
    fitShipCamera(camera, model, VIEWS[view], 1.22);
    if (ref.current) ref.current.rotation.set(0, 0, 0);
    if (controls.current) { controls.current.target.set(0, 0, 0); controls.current.update(); }
  }, [camera, model, id, view, reset, size.width, size.height]);
  useFrame((_, delta) => { if (ref.current && rotating) ref.current.rotation.y += Math.min(delta, 0.05) * 0.18; });
  return <>
    <group ref={ref}><primitive object={model} dispose={null} /></group>
    <OrbitControls ref={controls} makeDefault enablePan={false} minDistance={8} maxDistance={35} />
  </>;
}

function useShipThumbnails() {
  const [images, setImages] = useState({ ...thumbnails });
  useEffect(() => {
    const remaining = ALL_SHIPS.filter((ship) => !thumbnails[ship.id]);
    if (!remaining.length) return;
    let renderer;
    try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false }); }
    catch { return; }
    renderer.setSize(360, 220);
    renderer.setPixelRatio(1);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#101c2a');
    scene.add(new THREE.HemisphereLight('#e1eeff', '#78818c', 2.2));
    const key = new THREE.DirectionalLight('#fff1d9', 3.5);
    key.position.set(-8, 10, -8);
    scene.add(key);
    const rim = new THREE.DirectionalLight('#8dc9ff', 2.8);
    rim.position.set(8, 4, 5);
    scene.add(rim);
    const camera = new THREE.PerspectiveCamera(38, 360 / 220, 0.1, 100);
    camera.position.set(11, 8, -15);
    camera.lookAt(0, 0, 0);
    let frame;
    let index = 0;
    const next = () => {
      const ship = remaining[index++];
      if (!ship) { renderer.dispose(); renderer.forceContextLoss(); return; }
      const model = getShipModel(ship.id).clone();
      fitShipCamera(camera, model, [11, 8, -15], 1.15);
      scene.add(model);
      renderer.render(scene, camera);
      thumbnails[ship.id] = renderer.domElement.toDataURL('image/webp', 0.86);
      scene.remove(model);
      setImages({ ...thumbnails });
      frame = requestAnimationFrame(next);
    };
    frame = requestAnimationFrame(next);
    return () => { cancelAnimationFrame(frame); renderer.dispose(); renderer.forceContextLoss(); };
  }, []);
  return images;
}

export default function ShipHangar({ selectedShip, onSelect, onLaunch, onBack }) {
  const [family, setFamily] = useState(() => LEGACY_SHIPS.some((ship) => ship.id === selectedShip) ? 'Original fleet' : 'All ships');
  const [inspectedId, setInspectedId] = useState(selectedShip);
  const [query, setQuery] = useState('');
  const [view, setView] = useState('Perspective');
  const [reset, setReset] = useState(0);
  const [rotating, setRotating] = useState(() => !window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [showReference, setShowReference] = useState(false);
  const inspectorRef = useRef();
  const images = useShipThumbnails();
  const ship = ALL_SHIPS.find((entry) => entry.id === inspectedId) || REFERENCE_SHIPS[0];
  const referenceShip = isReferenceShip(ship.id);
  const pool = family === 'Original fleet' ? LEGACY_SHIPS : ALL_SHIPS;
  const visible = pool.filter((entry) => (family === 'All ships' || family === 'Original fleet' || entry.family === family)
    && `${entry.name} ${entry.role}`.toLowerCase().includes(query.toLowerCase()));
  const select = (entry) => {
    setInspectedId(entry.id); onSelect(entry.id); setShowReference(false);
    if (window.matchMedia('(max-width: 850px)').matches) inspectorRef.current?.scrollIntoView({ block: 'start', behavior: 'instant' });
  };

  return <main className="fleet-hangar" aria-label="Ship garage">
    <header className="hangar-header">
      <div><span className="hangar-eyebrow">NEON DRIFTER / FLIGHT SYSTEMS</span><h1>FLEET HANGAR<span>{ALL_SHIPS.length} SHIPS</span></h1></div>
      <button type="button" className="hangar-close" onClick={onBack}>Back to menu <span aria-hidden="true">↗</span></button>
    </header>
    <div className="hangar-layout">
      <section ref={inspectorRef} className="ship-inspector" aria-label={`${ship.name} preview`} style={{ '--ship-accent': ship.accent || '#77daee' }}>
        <div className="inspector-heading"><span>{ship.family}</span><span className="equipped-label">{selectedShip === ship.id ? '● EQUIPPED' : 'PREVIEW'}</span></div>
        <div className="ship-viewport" onPointerDown={() => setRotating(false)}>
          {!showReference ? <Canvas camera={{ position: VIEWS.Perspective, fov: 38 }} dpr={[1, 1.5]} gl={{ antialias: true, alpha: true }}>
            <Suspense fallback={null}><StudioLights /><InspectModel id={ship.id} rotating={rotating} view={view} reset={reset} /></Suspense>
          </Canvas> : <img className="inspector-reference" src={ship.reference} alt={`Supplied reference ${ship.source} for ${ship.name}`} />}
          <span className="viewport-label">{showReference ? `SUPPLIED REFERENCE ${ship.source}` : 'LIVE 3D MODEL'}</span>
          {!showReference && <span className="viewport-help">Drag to orbit · Scroll to zoom</span>}
        </div>
        <div className="preview-toolbar" aria-label="Preview controls">
          {Object.keys(VIEWS).map((name) => <button type="button" key={name} aria-pressed={view === name && !showReference} onClick={() => { setView(name); setReset((value) => value + 1); setRotating(false); setShowReference(false); }}>{name}</button>)}
          <button type="button" aria-pressed={rotating} onClick={() => { setRotating(!rotating); setShowReference(false); }}>Rotate</button>
          {referenceShip && <button type="button" aria-pressed={showReference} onClick={() => setShowReference(!showReference)}>Reference</button>}
        </div>
        <div className="inspector-copy"><div className="ship-designation">{ship.role}{referenceShip && <span>REF {ship.source}</span>}</div><h2>{ship.name}</h2><p>{ship.description}</p>
          <button type="button" className="launch-ship" onClick={() => { onSelect(ship.id); onLaunch(); }}>Launch {ship.name}<span aria-hidden="true">→</span></button>
          <span className="handling-note">{ship.handling || 'Standard handling · Equal arcade scale'}</span>
        </div>
      </section>
      <section className="fleet-selection" aria-label="Available ships">
        <div className="fleet-filters"><label className="ship-search"><span aria-hidden="true">⌕</span><input type="search" aria-label="Search ships" placeholder="Find your ship" value={query} onChange={(event) => setQuery(event.target.value)} /></label>
          <div className="fleet-tabs" aria-label="Ship categories">{['All ships', 'Racers', 'Fighters', 'Capital ships', 'Exotic vessels', 'Original fleet'].map((name) => <button type="button" key={name} aria-pressed={family === name} onClick={() => setFamily(name)}>{name}</button>)}</div>
          <div className="fleet-count">{visible.length} CRAFT AVAILABLE<span>SELECT TO EQUIP</span></div>
        </div>
        <div className="fleet-grid">{visible.map((entry) => <button type="button" className={`fleet-card${selectedShip === entry.id ? ' selected' : ''}`} key={entry.id} aria-pressed={selectedShip === entry.id} aria-label={`Equip ${entry.name}`} onClick={() => select(entry)}>
          <div className="fleet-thumbnail">{images[entry.id] ? <img src={images[entry.id]} alt={`${entry.name} ship model`} /> : <div className="thumbnail-loading" role="status">Rendering ship…</div>}<span>{entry.source ? `REF ${entry.source}` : entry.family === 'Racers' ? 'RACER' : 'ORIGINAL'}</span>{selectedShip === entry.id && <b aria-label="Equipped">✓</b>}</div>
          <div className="fleet-card-copy"><strong>{entry.name}</strong><span>{entry.role}</span></div>
        </button>)}</div>
        {!visible.length && <p className="fleet-empty">No ships match “{query}”.</p>}
      </section>
    </div>
  </main>;
}
