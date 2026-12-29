import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import type { Group, Mesh } from 'three'
import { experience } from '../state/experience'

export function ImprobabilityDrive({ glow }: { glow: number }) {
  const rings = useRef<Group>(null)
  const core = useRef<Mesh>(null)

  useFrame(() => {
    const p = experience.progress
    if (rings.current) {
      rings.current.children.forEach((child, index) => {
        child.rotation.x = p * (0.6 + index * 0.25) * 8
        child.rotation.y = p * (0.45 + index * 0.18) * 8
      })
    }
    if (core.current) core.current.rotation.y = p * 6.4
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

export function SubEthaBeacon({ glow }: { glow: number }) {
  return (
    <group>
      <mesh>
        <cylinderGeometry args={[0.12, 0.16, 0.72, 24]} />
        <meshStandardMaterial color="#f8fafc" metalness={0.72} roughness={0.22} />
      </mesh>
      <mesh position={[0, 0.42, 0]}>
        <sphereGeometry args={[0.09, 16, 16]} />
        <meshStandardMaterial color="#5eead4" emissive="#2dd4bf" emissiveIntensity={1.4 + glow} metalness={0.2} roughness={0.18} />
      </mesh>
    </group>
  )
}

export function DontPanicEmblem({ glow }: { glow: number }) {
  return (
    <mesh>
      <cylinderGeometry args={[0.42, 0.42, 0.08, 48]} />
      <meshStandardMaterial color="#f8fafc" metalness={0.35} roughness={0.28} emissive="#fb7185" emissiveIntensity={0.08 + glow * 0.2} />
    </mesh>
  )
}

export function HeartOfGoldShip({ glow }: { glow: number }) {
  return (
    <group rotation={[0.2, -0.6, 0.05]}>
      <mesh>
        <sphereGeometry args={[0.28, 24, 16]} />
        <meshStandardMaterial color="#f8fafc" metalness={0.55} roughness={0.22} />
      </mesh>
      <mesh position={[0, 0, -0.28]}>
        <sphereGeometry args={[0.08, 16, 16]} />
        <meshStandardMaterial color="#f6d58a" emissive="#f59e0b" emissiveIntensity={1.1 + glow} />
      </mesh>
    </group>
  )
}
