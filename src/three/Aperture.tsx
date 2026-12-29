import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import type { Mesh, PointLight } from 'three'
import { sampleChoreography } from '../lib/choreography'
import { sceneFraming } from '../lib/layout'
import { experience } from '../state/experience'

export function Aperture({ mobile }: { mobile: boolean }) {
  const ring = useRef<Mesh>(null)
  const glow = useRef<PointLight>(null)

  useFrame(() => {
    const shot = sampleChoreography(experience.progress, mobile)
    const framing = sceneFraming()
    const x = framing === 'desktop' ? 0.58 : framing === 'landscape' ? 0.62 : 0.02
    if (ring.current) {
      ring.current.visible = shot.aperture > 0.02
      ring.current.position.set(x, shot.floorY + 0.03, 0.18)
      const scale = 0.42 + shot.aperture * 0.95
      ring.current.scale.setScalar(scale)
      const material = ring.current.material
      if (!Array.isArray(material) && 'opacity' in material) {
        material.opacity = shot.aperture * 0.92
      }
    }
    if (glow.current) {
      glow.current.intensity = shot.aperture * 3.8
      glow.current.position.set(x, shot.floorY + 0.22, 0.24)
    }
  })

  return (
    <group>
      <mesh ref={ring} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.42, 0.58, 64]} />
        <meshBasicMaterial color="#67e8f9" transparent opacity={0} depthWrite={false} />
      </mesh>
      <pointLight ref={glow} color="#67e8f9" intensity={0} distance={4.5} />
    </group>
  )
}
