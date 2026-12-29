import { Center, useGLTF } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import { Group, Mesh, MeshStandardMaterial } from 'three'
import { MODEL } from '../lib/assets'
import { sampleChoreography } from '../lib/choreography'
import { experience } from '../state/experience'

export function Globe({ mobile }: { mobile: boolean }) {
  const group = useRef<Group>(null)
  const tilt = useRef<Group>(null)
  const { scene } = useGLTF(MODEL.globe)
  const cloned = useMemo(() => {
    const next = scene.clone(true)
    next.traverse((node) => {
      if (node instanceof Mesh) {
        const material = node.material
        if (material instanceof MeshStandardMaterial) {
          node.material = material.clone()
          node.material.envMapIntensity = 1.12
          node.material.roughness = Math.min(node.material.roughness ?? 0.4, 0.28)
          node.material.metalness = Math.max(node.material.metalness ?? 0.2, 0.42)
        }
        node.castShadow = true
        node.receiveShadow = true
      }
    })
    return next
  }, [scene])

  useFrame(() => {
    const shot = sampleChoreography(experience.progress, mobile)
    if (!group.current) return
    group.current.position.set(shot.globeX, shot.globeY, shot.globeZ)
    group.current.scale.setScalar(shot.globeScale)
    group.current.rotation.y = shot.globeSpin
    group.current.visible = shot.globeOpacity > 0.02
    cloned.traverse((node) => {
      if (!(node instanceof Mesh)) return
      const material = node.material
      if (material instanceof MeshStandardMaterial) {
        material.transparent = shot.globeOpacity < 0.98
        material.opacity = shot.globeOpacity
        material.depthWrite = shot.globeOpacity > 0.85
      }
    })
    if (tilt.current) {
      const pointer = experience.reducedMotion ? 0 : 1
      tilt.current.rotation.x = experience.pointer.y * 0.06 * pointer
      tilt.current.rotation.z = experience.pointer.x * 0.05 * pointer
    }
  })

  return (
    <group ref={group} name="globe-root">
      <group ref={tilt}>
        <Center>
          <primitive object={cloned} />
        </Center>
      </group>
    </group>
  )
}

useGLTF.preload(MODEL.globe)
