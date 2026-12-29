import { Center, useGLTF } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import { Group, Mesh, MeshStandardMaterial } from 'three'
import { MODEL } from '../lib/assets'
import { sampleChoreography } from '../lib/choreography'
import { experience } from '../state/experience'

export function OrbitalRing({ mobile }: { mobile: boolean }) {
  const group = useRef<Group>(null)
  const spinner = useRef<Group>(null)
  const { scene } = useGLTF(MODEL.ring)
  useFrame(() => {
    if (experience.progress > 0.62) useGLTF.preload(MODEL.ring)
  })
  const cloned = useMemo(() => {
    const next = scene.clone(true)
    next.traverse((node) => {
      if (node instanceof Mesh) {
        const material = node.material
        if (material instanceof MeshStandardMaterial) {
          node.material = material.clone()
          node.material.envMapIntensity = 1.35
          node.material.metalness = Math.max(node.material.metalness ?? 0.4, 0.78)
          node.material.roughness = Math.min(node.material.roughness ?? 0.4, 0.32)
          node.material.color.multiplyScalar(0.92)
        }
        node.castShadow = true
        node.receiveShadow = true
      }
    })
    return next
  }, [scene])

  useFrame((state) => {
    const shot = sampleChoreography(experience.progress, mobile)
    if (!group.current) return
    group.current.visible = shot.ringOpacity > 0.02
    group.current.position.set(shot.globeX, shot.globeY, shot.globeZ)
    group.current.scale.setScalar((mobile ? 1.48 : 2.12) * shot.ringScale)
    group.current.rotation.x = 0.38 + experience.pointer.y * 0.03
    group.current.rotation.y = experience.pointer.x * 0.04
    group.current.rotation.z = -0.12
    if (spinner.current) spinner.current.rotation.y = state.clock.elapsedTime * 0.18

    cloned.traverse((node) => {
      if (node instanceof Mesh && node.material instanceof MeshStandardMaterial) {
        node.material.transparent = shot.ringOpacity < 0.98
        node.material.opacity = shot.ringOpacity
      }
    })
  })

  return (
    <group ref={group} name="ring-root">
      <group ref={spinner}>
        <Center>
          <primitive object={cloned} />
        </Center>
      </group>
    </group>
  )
}
