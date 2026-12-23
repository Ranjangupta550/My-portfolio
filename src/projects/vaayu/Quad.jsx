import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { RoundedBox } from '@react-three/drei'

const CORNERS = [[1, 1], [1, -1], [-1, -1], [-1, 1]]

/* The team's own drone, simplified: black frame, four arms, red joints, sensors below. */
export default function Quad() {
  const props = useRef([])
  useFrame((_, dt) => props.current.forEach((p, i) => { if (p) p.rotation.y += dt * (i % 2 ? 26 : -26) }))
  return (
    <group>
      <RoundedBox args={[0.62, 0.2, 0.86]} radius={0.09} smoothness={4}><meshStandardMaterial color="#2b2827" roughness={0.45} metalness={0.3} /></RoundedBox>
      <RoundedBox args={[0.4, 0.12, 0.5]} radius={0.05} position={[0, 0.14, -0.04]}><meshStandardMaterial color="#f6f1eb" roughness={0.45} /></RoundedBox>
      {/* the air sensor, looking down */}
      <mesh position={[0, -0.18, 0.12]}><cylinderGeometry args={[0.13, 0.17, 0.16, 32]} /><meshStandardMaterial color="#f6f1eb" roughness={0.5} /></mesh>
      <mesh position={[0, -0.27, 0.12]}><cylinderGeometry args={[0.09, 0.09, 0.03, 32]} /><meshBasicMaterial color="#ff2a3c" /></mesh>
      {CORNERS.map(([x, z], i) => (
        <group key={i} rotation={[0, Math.atan2(x, z), 0]}>
          <mesh position={[0, 0.02, 0.66]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.045, 0.045, 0.8, 16]} /><meshStandardMaterial color="#3a3634" roughness={0.4} metalness={0.4} /></mesh>
          <mesh position={[0, 0.02, 0.36]}><boxGeometry args={[0.17, 0.13, 0.15]} /><meshStandardMaterial color="#e3172a" roughness={0.5} /></mesh>
          <mesh position={[0, 0.07, 1.05]}><cylinderGeometry args={[0.1, 0.11, 0.2, 24]} /><meshStandardMaterial color="#e3172a" roughness={0.5} /></mesh>
          <mesh position={[0, -0.2, 0.52]} rotation={[0.28, 0, 0]}><cylinderGeometry args={[0.022, 0.022, 0.42, 10]} /><meshStandardMaterial color="#5a5450" /></mesh>
          <group ref={(m) => { props.current[i] = m }} position={[0, 0.19, 1.05]}>
            <mesh><boxGeometry args={[1.02, 0.012, 0.06]} /><meshBasicMaterial color="#f6f1eb" transparent opacity={0.65} /></mesh>
            <mesh rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.52, 40]} /><meshBasicMaterial color="#f6f1eb" transparent opacity={0.13} depthWrite={false} side={2} /></mesh>
          </group>
        </group>
      ))}
    </group>
  )
}
