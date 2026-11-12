import { Suspense, useLayoutEffect, useRef } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { EffectComposer, Bloom } from '@react-three/postprocessing';
import { MAPS, getMap } from './catalog.js';
import MapEnvironment from './MapEnvironment.jsx';
import './maps.css';

function PreviewCamera() {
  const { camera, size, invalidate } = useThree();
  useLayoutEffect(() => {
    camera.position.set(0, 6.5, 19);
    camera.lookAt(0, 2, -12);
    camera.updateProjectionMatrix();
    invalidate();
  }, [camera, size.width, size.height, invalidate]);
  return null;
}

// Small illustrated route markers; the large preview renders the actual map.
function RouteIllustration({ id }) {
  return <svg viewBox="0 0 240 90" fill="none" aria-hidden="true" focusable="false">
    {id === 'sci-fi-racer' && <>
      <path fill="#c3c5a4" d="M0 68V20h15v48h18V7h13v61h18V28h12v40h81V14h17v54h15V0h14v68h20V32h17v36Z" />
      <path fill="#d7d8b8" d="M0 63h240v27H0Z" />
      <path fill="#999d78" d="M20 75V30h47v45H56V41H31v34ZM161 70V21h56v49h-13V34h-30v36Z" />
      <path fill="#b5b993" d="M89 72V3h15v69h-15ZM126 61V27h13v34Z" />
      <path fill="#a6aa84" d="M0 81h35v9H0ZM48 72h32v7H48ZM99 81h49v9H99ZM153 69h30v7h-30ZM196 80h44v10h-44Z" />
    </>}
    {id === 'sunset-megastructure' && <>
      <circle cx="174" cy="25" r="22" fill="#ffd1a0" />
      <path fill="#8b596e" d="M0 70V33h17v37h15V6h18v64h16V21h12v49h71V39h14v31h32V8h18v62h13V25h14v45Z" />
      <path fill="#ca8a87" d="M0 67h240v23H0Z" />
      <path fill="#614357" d="M17 79V27h64v52H68V40H30v39ZM146 75V16h70v59h-15V31h-40v44Z" />
      <path fill="#eeaa8c" d="M101 71V8h18v63ZM230 80V45h10v35Z" />
      <path fill="#956775" d="M0 84h49v6H0ZM69 75h38v9H69ZM126 83h50v7h-50ZM193 77h47v13h-47Z" />
    </>}
    {id === 'glacier-expanse' && <>
      <path fill="#a4c6d4" d="M0 72V36h17v36h17V12h12v60h18V29h17v43h68V20h14v52h20V4h18v68h18V31h21v41Z" />
      <path fill="#e1f0f2" d="M0 66h240v24H0Z" />
      <path fill="#7faaba" d="M16 78V26h59v52H62V39H29v39ZM151 76V35h65v41h-14V48h-37v28Z" />
      <path fill="#bedee6" d="M98 72V1h20v71ZM225 70V15h15v55Z" />
      <path fill="#f1fcff" d="M98 1h20v5H98ZM16 26h59v4H16ZM151 35h65v4h-65Z" />
      <path fill="#a2c8d4" d="M0 83h39v7H0ZM59 72h29v8H59ZM104 81h48v9h-48ZM178 78h62v12h-62Z" />
    </>}
    {id === 'original-map' && <>
      <path fill="#142635" d="M0 90V20h24v34h19V9h25v63h17V31h23v59h26V43h25v-32h27v55h17V25h37v65Z" />
      <path stroke="#58dbdc" strokeWidth="2" d="M22 20v70M65 9v81M158 43v47M204 25v65" />
      <path stroke="#d94d96" strokeWidth="2" d="M44 54v36M87 31v59M184 11v79M230 25v65" />
      <path fill="#0b1524" d="m98 90 22-35 22 35Z" /><path stroke="#7af0e0" d="m94 90 26-35 26 35" />
    </>}
    {id === 'neon-city' && <>
      <circle cx="175" cy="23" r="18" fill="#dfad9d" />
      <path fill="#494158" d="M8 90V24l16-8 16 8v66M50 90V8l14-6 14 6v82M180 90V37l18-8 18 8v53" />
      <path stroke="#e8b57a" strokeWidth="2" d="M8 35h32M8 45h32M8 55h32M50 21h28M50 31h28M50 41h28M180 48h36M180 58h36M180 68h36" />
      <path fill="#53455f" d="M35 43h170v6H35zM44 49h5v41h-5zM193 49h5v41h-5z" />
      <path fill="#272132" d="m67 90 53-35 53 35Z" /><path stroke="#f5b87b" strokeWidth="2" d="m67 90 53-35 53 35" />
    </>}
    {id === 'canyon-run' && <>
      <circle cx="177" cy="22" r="12" fill="#ffe3a6" />
      <path fill="#b8714a" d="M0 90V40l31-9 14 16 17-8 24 51M240 90V20l-25 5-19 31-21-8-30 42Z" />
      <path fill="#e3aa70" d="M0 90V18l27 9 13 28 24 6 18 29M240 90V43l-23-4-17 25-27 9-17 17Z" />
      <path stroke="#975f46" strokeWidth="3" d="m0 57 35 7 15 11M213 67l27-9M0 38l26 8M206 80l34-6" />
      <path fill="#4c4b47" d="m91 90 29-30 29 30Z" /><path stroke="#f9e4ba" d="m117 90 3-22 3 22" />
    </>}
    {id === 'alpine-pass' && <>
      <path fill="#6b8396" d="m0 90 54-80 40 60 42-67 55 70 29-30 20 47Z" />
      <path fill="#e1edf0" d="m35 38 19-28 18 27-18-10Zm80-7 21-28 24 31-24-14Z" />
      <path fill="#c2d4d6" d="m0 90 49-35 44 35 45-30 41 30 61-30v30Z" />
      <path fill="#294c4b" d="m12 72 9-25 9 25h-5l9 16H8l9-16Zm188-8 10-26 10 26h-6l11 24h-31l11-24Z" />
      <path fill="#607582" d="m91 90 29-25 29 25Z" />
    </>}
    {id === 'orbital-ring' && <>
      <circle cx="173" cy="25" r="30" fill="#426a98" /><path fill="#6a93a9" d="m150 6 24 2 7 14-9 12 15 9-17 11-16-7 6-13-11-9Z" />
      <ellipse cx="100" cy="47" rx="47" ry="34" stroke="#7585aa" strokeWidth="7" transform="rotate(-18 100 47)" />
      <ellipse cx="100" cy="47" rx="47" ry="34" stroke="#a1d0ea" transform="rotate(-18 100 47)" />
      <path fill="#8aa6b9" d="m20 23 2 3-2 3-2-3Zm205 39 2 3-2 3-2-3ZM50 8h2v2h-2ZM220 15h2v2h-2Z" />
      <path fill="#263d59" d="m72 90 48-40 48 40Z" /><path stroke="#8fdbef" d="m77 90 43-40 43 40" />
    </>}
    {id === 'crystal-caverns' && <>
      <path fill="#302742" d="M0 0h240v90h-38l-12-27 17-23-28-14-22 13-33-12-40 16-27-9-21 24 7 32H0Z" />
      <path fill="#74adca" d="m31 90-6-36 9-20 13 18-3 38Z" /><path fill="#a3d6e3" d="m34 34 4 21-7 35-6-36Z" />
      <path fill="#a58bda" d="m177 90 3-29 14-16 6 24-9 21Z" /><path fill="#d8c0ec" d="m194 45-7 22-10 23 3-29Z" />
      <path fill="#5d85b7" d="m203 90 2-16 12-10 4 18-7 8Z" />
      <path stroke="#a4b7ed" d="m88 90 32-38 32 38" />
    </>}
    {id === 'voxel-frontier' && <>
      <path fill="#8abac0" d="M0 90V49h28V34h30v20h26v36h78V46h28V25h27v24h23v41Z" />
      <path fill="#73a76b" d="M0 90V62h32v13h28V59h27v31h69V67h30V49h26v19h28v22Z" />
      <path fill="#dab778" d="M0 90V74h32v13h28V71h27v19h69V79h30V61h26v19h28v10Z" />
      <path fill="#385f43" d="M17 48h4v22h-4ZM199 34h4v31h-4Z" /><path fill="#497b52" d="M8 31h23v25H8ZM187 12h28v28h-28Z" />
      <path fill="#6b7f83" d="m92 90 28-31 28 31Z" /><path stroke="#dfedaa" d="m91 90 29-31 29 31" />
    </>}
  </svg>;
}

export default function MapSelector({ selectedMap, onSelect, onBack, onLaunch }) {
  const map = getMap(selectedMap);
  const stationarySpeed = useRef(0);
  const previewDistance = useRef(80);
  const routeNumber = String(MAPS.findIndex((entry) => entry.id === map.id) + 1).padStart(2, '0');

  return <section className="map-selector" aria-label="Map selection" style={{ '--map-accent': map.accent }}>
    <div className="map-selector-content">
      <header className="map-selector-header">
        <div>
          <span className="map-eyebrow">NEON DRIFTER / DESTINATIONS</span>
          <h1>Choose your world<span>{MAPS.length} MAPS</span></h1>
        </div>
        <button className="map-back" type="button" onClick={onBack}>Back to menu <span aria-hidden="true">&#8594;</span></button>
      </header>

      <section className="map-preview-panel" aria-label={`${map.name} preview`}>
        <div className="map-viewport" style={{ background: map.sky }}>
          <Canvas shadows={Boolean(map.openField)} camera={{ position: [0, 6.5, 19], fov: 75, far: 1500 }} frameloop="demand" dpr={[1, 1.5]} gl={{ antialias: true }} fallback={<div className="map-preview-fallback">3D preview unavailable. Select a world below to fly.</div>}>
            <Suspense fallback={null}>
              <PreviewCamera />
              <MapEnvironment key={map.id} mapId={map.id} speedRef={stationarySpeed} distanceRef={previewDistance} isPaused />
              <EffectComposer disableNormalPass>
                <Bloom luminanceThreshold={0.9} luminanceSmoothing={0.9} intensity={map.bloom} mipmapBlur />
              </EffectComposer>
            </Suspense>
          </Canvas>
          <div className="map-preview-topline"><span><i />LIVE 3D PREVIEW</span><span>ROUTE {routeNumber}</span></div>
          <div className="map-preview-caption">{map.style}</div>
        </div>
        <div className="map-preview-copy" aria-live="polite">
          <div className="map-preview-description"><h2>{map.name}</h2>{map.openField && <p className="map-course-label">Free steering · No fixed lanes</p>}<p>{map.description}</p></div>
          <button className="map-launch" type="button" onClick={onLaunch}>
            {`Fly ${map.name}`}<span aria-hidden="true">&#8594;</span>
          </button>
        </div>
      </section>

      <div className="map-routes-heading"><span>SELECT A DESTINATION</span><span>All maps are 3D · Your choice is saved for the next flight</span></div>
      <div className="map-route-grid" role="group" aria-label="Available maps">
        {MAPS.map((entry, index) => <button key={entry.id} type="button" className={`map-route-card${entry.id === map.id ? ' selected' : ''}`} aria-label={`Select ${entry.name}`} aria-pressed={entry.id === map.id} onClick={() => onSelect(entry.id)} style={{ '--route-accent': entry.accent }}>
          <div className={`map-route-art map-art-${entry.id}`}><RouteIllustration id={entry.id} /><span className="map-route-index">{String(index + 1).padStart(2, '0')}</span>{entry.id === map.id && <span className="map-route-check" aria-hidden="true">&#10003;</span>}</div>
          <div className="map-route-copy"><strong>{entry.name}</strong><span>{entry.style}</span>{entry.openField && <span className="map-course-label">Free steering · No fixed lanes</span>}</div>
        </button>)}
      </div>
    </div>
  </section>;
}
