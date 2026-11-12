import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Stars, Sparkles, Float } from '@react-three/drei';
import { simulationDelta } from './coursePhysics.js';

export default function OriginalMap({ speedRef, isPaused }) {
  const buildingsRef = useRef();
  const monolithsRef = useRef();
  const gridRef = useRef();
  const buildings = useMemo(() => Array.from({length:60}, (_, i) => {
    const height = 20 + Math.random() * 100;
    const width = 5 + Math.random() * 20;
    return { position: [(i % 2 === 0 ? -1 : 1) * (35 + Math.random() * 60), height/2 - 5, -300 + Math.random()*400], scale:[width,height,width], color:Math.random() > 0.5 ? '#ff0055' : '#00f0ff' };
  }), []);
  useFrame((_, delta) => {
    if (isPaused || !speedRef?.current) return;
    const distance = speedRef.current * simulationDelta(delta, document.hidden);
    buildingsRef.current.children.forEach(c => { c.position.z += distance; if(c.position.z > 100) c.position.z -= 400; });
    monolithsRef.current.children.forEach(c => { c.position.z += distance * 0.5; if(c.position.z > 50) c.position.z -= 250; });
    gridRef.current.position.z += distance;
    while(gridRef.current.position.z > -90) gridRef.current.position.z -= 10;
  });
  return <>
    <color attach="background" args={['#020205']} />
    <fog attach="fog" args={['#020205',40,250]} />
    <ambientLight intensity={0.7} />
    <hemisphereLight args={['#e4edff','#647782',1.8]} />
    <directionalLight position={[-35,45,-10]} intensity={1.5} color="#cfe0ff" />
    <directionalLight position={[25,20,12]} intensity={0.8} color="#fff0dd" />
    <group position={[0,-1,0]}>
      <mesh rotation={[-Math.PI/2,0,0]} position={[0,-5,-100]}><planeGeometry args={[1500,1500]} /><meshBasicMaterial color="#020205" /></mesh>
      <mesh rotation={[-Math.PI/2,0,0]} position={[0,-0.1,-100]}><planeGeometry args={[50,600]} /><meshStandardMaterial color="#0a0a1a" metalness={0} roughness={1} /></mesh>
      {[-25,25].map(x => <mesh key={x} position={[x,0.5,-100]}><boxGeometry args={[2,1,600]} /><meshStandardMaterial color="#111" emissive="#00f0ff" emissiveIntensity={2} /></mesh>)}
      <gridHelper ref={gridRef} args={[50,40,'#ff0055','#220022']} position={[0,0.01,-100]} scale={[1,1,60]} />
    </group>
    <group ref={buildingsRef}>{buildings.map((b,i) => <mesh key={i} position={b.position} scale={b.scale}>
      <boxGeometry args={[1,1,1]} /><meshStandardMaterial color={b.color} metalness={0.8} roughness={0.2} emissive={b.color} emissiveIntensity={0.2} />
      <mesh><boxGeometry args={[1.01,1.01,1.01]} /><meshBasicMaterial color="#000000" wireframe /></mesh>
    </mesh>)}</group>
    <group ref={monolithsRef}>{Array.from({length:6},(_,i) => <Float key={i} speed={isPaused ? 0 : 2} rotationIntensity={0.5} floatIntensity={2} position={[i%2===0?-60:60,50+i*10,-50-i*40]}>
      <mesh><octahedronGeometry args={[15,0]} /><meshStandardMaterial color="#220033" metalness={1} roughness={0} emissive="#ff0055" emissiveIntensity={0.5} wireframe /></mesh>
    </Float>)}</group>
    <Stars radius={300} depth={50} count={8000} factor={6} saturation={1} fade speed={isPaused?0:4} />
    <Sparkles count={500} scale={100} size={25} speed={isPaused?0:3} opacity={0.6} color="#00f0ff" position={[0,10,-100]} />
  </>;
}
