import { Center, useGLTF } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import { Group, MathUtils, Mesh, MeshStandardMaterial } from 'three'
import { MODEL } from '../lib/assets'
import { sampleChoreography } from '../lib/choreography'
import { experience } from '../state/experience'

export function OrbitalRing({ mobile }: { mobile: boolean }) {
  const group = useRef<Group>(null)
  const spinner = useRef<Group>(null)
  const { scene } = useGLTF(MODEL.ring)
  const cloned = useMemo(() => {
    const next = scene.clone(true)
    next.traverse((node) => {
      if (node instanceof Mesh) {
        const material = node.material
        if (material instanceof MeshStandardMaterial) {
          node.material = material.clone()
          node.material.envMapIntensity = 1.25
        }
      }
    })
    return next
  }, [scene])

  useFrame((state, delta) => {
    const shot = sampleChoreography(experience.progress, mobile)
    if (!group.current) return
    group.current.visible = shot.ringOpacity > 0.02
    const targetY = shot.finale > 0 ? (mobile ? 0.78 : 0.56) : -1.4
    group.current.position.y = MathUtils.damp(group.current.position.y, targetY, 5, delta)
    const scale = MathUtils.damp(group.current.scale.x, (mobile ? 1.08 : 1.95) * shot.ringScale, 5, delta)
    group.current.scale.setScalar(scale)
    group.current.rotation.x = Math.PI / 2 + experience.pointer.y * 0.04
    group.current.rotation.y = experience.pointer.x * 0.06
    group.current.rotation.z = 0
    if (spinner.current) spinner.current.rotation.y = state.clock.elapsedTime * 0.22

    cloned.traverse((node) => {
      if (node instanceof Mesh && node.material instanceof MeshStandardMaterial) {
        node.material.transparent = shot.ringOpacity < 0.98
        node.material.opacity = shot.ringOpacity
      }
    })
  })

  return (
    <group ref={group} position={[0, -1.4, 0]}>
      <group ref={spinner}>
        <Center>
          <primitive object={cloned} />
        </Center>
      </group>
    </group>
  )
}

useGLTF.preload(MODEL.ring)
