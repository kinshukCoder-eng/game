import React, { useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import FleetShip from './ships/FleetShip.jsx';
import { FLIGHT_CAMERA, nextFlightCameraX, flightCameraZ } from './ships/flightView.js';
import { createShipMotion, getShipHandling, stepShipMotion } from './ships/handling.js';
import MapEnvironment from './maps/MapEnvironment.jsx';
import MapObstacle from './obstacles/MapObstacle.jsx';
import { OBSTACLE_TYPES } from './obstacles/models.js';
import { isOpenWorldMap, getOpenWorldObjects } from './maps/openWorld.js';
import { hitsOpenStructure } from './maps/openWorldCollision.js';
import { TRACK_WIDTH, PLAYER_LIMIT, simulationDelta, smoothing, hazardCenterLimit, hazardMotionRadius, obstacleX, sweptObstacleHit, clearedNearMiss } from './maps/coursePhysics.js';

const BASE_SPEED = 120;
const BOOST_SPEED = 250;
const MAX_X = PLAYER_LIMIT;
export default function GameScene({ onGameOver, onNearMiss, updateScore, updateSpeed, updateBoost, selectedShip = 'stealth', selectedMap = 'neon-city', isPaused, touchSteering = {} }) {
  const { camera, gl } = useThree();
  const openField = isOpenWorldMap(selectedMap);
  const [obstacles, setObstacles] = useState([]);
  const [isGameOver, setIsGameOver] = useState(false);
  
  const shipZ = 8;
  const currentX = useRef(0);
  const keys = useRef({ left: false, right: false });
  const boostTimer = useRef(0);
  const currentSpeed = useRef(BASE_SPEED);
  const motion = useRef(createShipMotion(selectedShip));
  const racer = selectedShip === 'vector-racer';
  const handling = getShipHandling(selectedShip);
  const targetFov = useRef(FLIGHT_CAMERA.fov);
  const scoreRef = useRef(0);
  const timeRef = useRef(0);
  const distanceRef = useRef(0);
  const spawnTimer = useRef(2);
  const spawnCount = useRef(0);

  React.useLayoutEffect(() => {
    // Match the settled chase pose on the very first frame of every run.
    camera.position.set(...FLIGHT_CAMERA.position);
    camera.position.z = flightCameraZ(camera.aspect);
    camera.lookAt(...FLIGHT_CAMERA.target);
    camera.fov = FLIGHT_CAMERA.fov;
    camera.updateProjectionMatrix();
  }, [camera]);

  React.useEffect(() => {
    keys.current = { left: false, right: false };
    const handleKeyDown = (e) => {
      if (isPaused) return;
      if (e.target instanceof HTMLElement && (e.target.closest('button, input, textarea, select') || e.target.isContentEditable)) return;
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        e.preventDefault();
        keys.current.left = true;
      }
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        e.preventDefault();
        keys.current.right = true;
      }
    };
    const handleKeyUp = (e) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keys.current.left = false;
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keys.current.right = false;
    };

    const clearKeys = () => { keys.current = { left: false, right: false }; };
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('blur', clearKeys);
    document.addEventListener('visibilitychange', clearKeys);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('blur', clearKeys);
      document.removeEventListener('visibilitychange', clearKeys);
    };
  }, [isPaused]);

  useFrame((state, rawDelta) => {
    if (isGameOver || isPaused) return;
    const delta = simulationDelta(rawDelta, document.hidden);
    if (!delta) return;

    // Fluid Movement Logic
    const previousX = currentX.current;
    const isBoosting = boostTimer.current > 0;
    if (racer) {
      motion.current = stepShipMotion(motion.current, {
        left: keys.current.left || touchSteering.left,
        right: keys.current.right || touchSteering.right,
      }, delta, { shipId: selectedShip, boosting: isBoosting, openField });
      currentX.current = motion.current.x;
      currentSpeed.current = motion.current.speed;
    } else {
      const steerSpeed = 35;
      if (keys.current.left || touchSteering.left) currentX.current -= steerSpeed * delta;
      if (keys.current.right || touchSteering.right) currentX.current += steerSpeed * delta;
      if (!openField) currentX.current = THREE.MathUtils.clamp(currentX.current, -MAX_X, MAX_X);
    }

    // Boost Logic
    if (isBoosting) {
      boostTimer.current = Math.max(0, boostTimer.current - delta);
      if (!racer) currentSpeed.current = THREE.MathUtils.lerp(currentSpeed.current, BOOST_SPEED, smoothing(8, delta));
      targetFov.current = FLIGHT_CAMERA.boostFov;
    } else {
      if (!racer) currentSpeed.current = THREE.MathUtils.lerp(currentSpeed.current, BASE_SPEED, smoothing(3, delta));
      targetFov.current = FLIGHT_CAMERA.fov;
    }

    // Camera follow and shake
    const shake = isBoosting ? (Math.random() - 0.5) * 0.2 : 0;
    camera.position.x = nextFlightCameraX(camera.position.x, currentX.current, delta, camera.aspect, shake);
    // Boost widens the view without lowering the camera behind tall hulls.
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, FLIGHT_CAMERA.position[1] + shake, smoothing(5, delta));
    camera.position.z = flightCameraZ(camera.aspect);
    camera.lookAt(currentX.current, FLIGHT_CAMERA.target[1], FLIGHT_CAMERA.target[2]);

    camera.fov = THREE.MathUtils.lerp(camera.fov, targetFov.current, smoothing(5, delta));
    camera.updateProjectionMatrix();

    // Update UI
    timeRef.current += delta;
    scoreRef.current += (currentSpeed.current / 5) * delta;
    updateSpeed(Math.floor(currentSpeed.current * 3.6)); 
    updateBoost(boostTimer.current > 0 ? Math.min(1, boostTimer.current / 2.5) : 0);

    // Move obstacles and spawn on a time interval so density is stable across frame rates.
    spawnTimer.current += delta;
    const speedDist = currentSpeed.current * delta;
    const previousDistance = distanceRef.current;
    distanceRef.current += speedDist;
    if (import.meta.env.DEV) {
      gl.domElement.dataset.playerX = currentX.current.toFixed(2);
      gl.domElement.dataset.worldDistance = distanceRef.current.toFixed(2);
      gl.domElement.dataset.course = openField ? 'open-field' : 'road';
    }
    const nextObstacles = obstacles
      .map((obs) => ({ ...obs, z: obs.z + speedDist }))
      .filter((obs) => obs.z < 30 && OBSTACLE_TYPES.includes(obs.type));
    const spawnInterval = Math.max(0.7, 2.2 - timeRef.current * 0.012);

    if (spawnTimer.current >= spawnInterval) {
      const lastSpawnZ = nextObstacles.length > 0 ? Math.min(...nextObstacles.map((obs) => obs.z)) : 100;
      const minimumSpacing = Math.max(138, currentSpeed.current * 1.1);
      if (lastSpawnZ > -300 + minimumSpacing) {
        const isOpeningBoost = spawnCount.current === 0;
        const typeRand = Math.random();
        let type = isOpeningBoost ? 'boost' : 'block';
        let obsX = isOpeningBoost ? 0 : openField
          ? currentX.current + (Math.random() - 0.5) * 70
          : (Math.random() * (TRACK_WIDTH - 6)) - (TRACK_WIDTH / 2 - 3);

        if (!isOpeningBoost && openField) {
          type = typeRand > 0.6 ? 'laser' : 'boost';
        } else if (!isOpeningBoost) {
          if (typeRand > 0.90) type = 'boost';
          else if (typeRand > 0.75) type = 'laser';
          else if (typeRand > 0.60) type = 'wall';
          else if (typeRand > 0.45) type = 'moving_block';
          else if (typeRand > 0.30) {
            type = 'side_block';
            obsX = Math.random() > 0.5 ? hazardCenterLimit(type) : -hazardCenterLimit(type);
          } else if (typeRand > 0.15) type = 'pillar';
        }

        if (!openField) obsX = THREE.MathUtils.clamp(obsX, -hazardCenterLimit(type), hazardCenterLimit(type));
        nextObstacles.push({ id: Math.random(), x: obsX, z: -300, type, timeOffset: Math.random() * 100,
          motionCenter: openField ? obsX : 0, motionRadius: hazardMotionRadius(type, openField) });
        spawnCount.current += 1;
        spawnTimer.current = 0;
      }
    }

    let hitObstacle = false;
    if (openField) {
      // The exact boxes drawn in the open city also define its collisions.
      // Sample the whole travelled interval so fast boosts cannot tunnel through towers.
      const structures = getOpenWorldObjects(selectedMap, (previousX + currentX.current) / 2,
        previousDistance - 20, distanceRef.current + 20, Math.abs(currentX.current - previousX) / 2 + 24);
      hitObstacle = structures.some(item => hitsOpenStructure(item, previousX, currentX.current, previousDistance, distanceRef.current, handling.collider));
    }
    const collectedBoosts = new Set();
    let nearMissCount = 0;
    const previousZById = new Map(obstacles.map((obs) => [obs.id, obs.z]));

    nextObstacles.forEach((obs) => {
      // Keep moving blocks and laser gates aligned with their rendered positions.
      const obsX = obstacleX(obs, timeRef.current);
      const previousObstacleX = obstacleX(obs, timeRef.current - delta);

      const previousZ = previousZById.get(obs.id) ?? obs.z;
      const intersects = (width, depth) => sweptObstacleHit(previousX, currentX.current, previousObstacleX, obsX, previousZ, obs.z, shipZ, width, depth);
      
      let collides = false;
      let hitRadiusX = 0;
      let hitDepth = 0;
      
      if (obs.type === 'boost') {
        if (intersects(3.5, 3.5)) {
          boostTimer.current = 2.5;
          collectedBoosts.add(obs.id);
        }
      } else if (obs.type === 'pillar') {
        hitRadiusX = 2.0; hitDepth = 2.5;
      } else if (obs.type === 'block' || obs.type === 'moving_block') {
        hitRadiusX = 2.5; hitDepth = 2.5;
      } else if (obs.type === 'side_block') {
        hitRadiusX = 5.0; hitDepth = 2.5;
      } else if (obs.type === 'laser') {
        hitRadiusX = 10.75; hitDepth = 0.8;
      } else if (obs.type === 'wall') {
        hitRadiusX = 12.0; hitDepth = 1.5;
      }

      if (hitRadiusX > 0) {
        collides = intersects(hitRadiusX + (racer ? handling.collider.halfWidth : 0), hitDepth + (racer ? handling.collider.halfDepth : 0));
        if (!collides && clearedNearMiss(previousX, currentX.current, previousObstacleX, obsX,
          previousZ, obs.z, shipZ, hitRadiusX + (racer ? handling.collider.halfWidth : 0),
          hitDepth + (racer ? handling.collider.halfDepth : 0))) {
          nearMissCount += 1;
        }
      }

      if (collides) {
        hitObstacle = true;
      }
    });

    setObstacles(collectedBoosts.size > 0
      ? nextObstacles.filter((obs) => !collectedBoosts.has(obs.id))
      : nextObstacles);

    if (nearMissCount > 0) {
      scoreRef.current += nearMissCount * 25;
      onNearMiss?.(nearMissCount * 25);
    }
    updateScore(Math.floor(scoreRef.current));

    if (hitObstacle) {
      setIsGameOver(true);
      onGameOver(Math.floor(scoreRef.current));
    }
  });

  return (
    <>
      <MapEnvironment key={selectedMap} mapId={selectedMap} speedRef={currentSpeed} worldXRef={currentX} distanceRef={distanceRef} isPaused={isPaused || isGameOver} />
      <FleetShip shipId={selectedShip} position={[currentX.current, 0, shipZ]} isBoosting={boostTimer.current > 0} isPaused={isPaused || isGameOver} />

      {obstacles.filter((obs) => OBSTACLE_TYPES.includes(obs.type)).map((obs) => <MapObstacle key={obs.id} obstacle={obs} mapId={selectedMap}
        timeRef={timeRef} isPaused={isPaused || isGameOver} />)}

    </>
  );
}

