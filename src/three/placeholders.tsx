import { Text } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import type { Group, Mesh } from 'three'

export function ImprobabilityDrive({ glow }: { glow: number }) {
  const rings = useRef<Group>(null)
  const core = useRef<Mesh>(null)

  useFrame((_, delta) => {
    if (rings.current) {
      rings.current.children.forEach((child, index) => {
        child.rotation.x += delta * (0.6 + index * 0.25)
        child.rotation.y += delta * (0.45 + index * 0.18)
      })
    }
    if (core.current) core.current.rotation.y += delta * 0.8
  })

  return (
    <group>
      <mesh ref={core}>
        <icosahedronGeometry args={[0.22, 1]} />
        <meshStandardMaterial
          color="#dbeafe"
          metalness={0.85}
          roughness={0.18}
          emissive="#22d3ee"
          emissiveIntensity={0.35 + glow * 0.8}
        />
      </mesh>
      <group ref={rings}>
        <mesh rotation={[0.4, 0.2, 0]}>
          <torusGeometry args={[0.38, 0.025, 16, 64]} />
          <meshStandardMaterial color="#e2e8f0" metalness={0.95} roughness={0.16} emissive="#67e8f9" emissiveIntensity={0.2 + glow * 0.5} />
        </mesh>
        <mesh rotation={[1.2, 0.6, 0.3]}>
          <torusGeometry args={[0.5, 0.02, 16, 64]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.92} roughness={0.2} emissive="#22d3ee" emissiveIntensity={0.15 + glow * 0.45} />
        </mesh>
        <mesh rotation={[0.2, 1.1, 0.8]}>
          <torusGeometry args={[0.62, 0.018, 16, 64]} />
          <meshStandardMaterial color="#f8fafc" metalness={0.9} roughness={0.22} emissive="#67e8f9" emissiveIntensity={0.12 + glow * 0.4} />
        </mesh>
      </group>
    </group>
  )
}

export function BabelFishCapsule({ glow }: { glow: number }) {
  return (
    <group>
      <mesh>
        <capsuleGeometry args={[0.16, 0.62, 8, 20]} />
        <meshStandardMaterial
          color="#f8fafc"
          metalness={0.18}
          roughness={0.22}
          transparent
          opacity={0.72}
          emissive="#67e8f9"
          emissiveIntensity={0.08 + glow * 0.28}
        />
      </mesh>
      <mesh position={[0, 0.02, 0]}>
        <sphereGeometry args={[0.07, 16, 16]} />
        <meshStandardMaterial color="#facc15" metalness={0.2} roughness={0.4} emissive="#f59e0b" emissiveIntensity={0.2 + glow * 0.4} />
      </mesh>
    </group>
  )
}

export function DeepThoughtMonolith({ glow }: { glow: number }) {
  return (
    <group rotation={[0.04, -0.22, 0]}>
      <mesh>
        <boxGeometry args={[0.72, 1.05, 0.16]} />
        <meshStandardMaterial
          color="#0f172a"
          metalness={0.78}
          roughness={0.28}
          emissive="#082f49"
          emissiveIntensity={0.2 + glow * 0.35}
        />
      </mesh>
      <mesh position={[0, 0, 0.085]}>
        <boxGeometry args={[0.62, 0.94, 0.02]} />
        <meshStandardMaterial color="#111827" metalness={0.55} roughness={0.35} />
      </mesh>
      <Text
        position={[0, 0.02, 0.11]}
        fontSize={0.42}
        color="#67e8f9"
        anchorX="center"
        anchorY="middle"
        letterSpacing={-0.04}
      >
        42
      </Text>
      <mesh position={[0, -0.46, 0.1]}>
        <boxGeometry args={[0.42, 0.025, 0.02]} />
        <meshStandardMaterial color="#22d3ee" emissive="#22d3ee" emissiveIntensity={0.6 + glow} metalness={0.4} roughness={0.3} />
      </mesh>
    </group>
  )
}
