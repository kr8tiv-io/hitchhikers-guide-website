import { ContactShadows } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import { ShadowMaterial, type Group, type Mesh } from 'three'
import { sampleChoreography } from '../lib/choreography'
import { experience } from '../state/experience'

export function StudioFloor({ mobile }: { mobile: boolean }) {
  const group = useRef<Group>(null)
  const floor = useRef<Mesh>(null)

  useFrame(() => {
    const shot = sampleChoreography(experience.progress, mobile)
    if (!group.current) return
    group.current.visible = shot.galleryOn > 0.18 && shot.dropPlate < 0.4
    group.current.position.y = shot.floorY
    if (floor.current) {
      const material = floor.current.material
      if (material instanceof ShadowMaterial) {
        material.opacity = 0.28 * shot.galleryOn
      }
    }
  })

  return (
    <group ref={group}>
      <mesh ref={floor} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[28, 28]} />
        <shadowMaterial transparent opacity={0.28} />
      </mesh>
      <ContactShadows opacity={0.22} scale={mobile ? 8 : 12} blur={2.6} far={3.8} resolution={mobile ? 256 : 512} color="#0b1220" />
    </group>
  )
}
