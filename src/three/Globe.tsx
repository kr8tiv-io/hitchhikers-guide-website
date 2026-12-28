import { Center, useGLTF } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import { Group, MathUtils, Mesh, MeshStandardMaterial, Vector3 } from 'three'
import { MODEL } from '../lib/assets'
import { sampleChoreography } from '../lib/choreography'
import { lerp } from '../lib/math'
import { experience } from '../state/experience'

const holdPoint = new Vector3()
const target = new Vector3()

export function setGlobeHoldPoint(point: Vector3 | null) {
  if (point) holdPoint.copy(point)
  else holdPoint.set(Number.NaN, Number.NaN, Number.NaN)
}

export function Globe({ mobile }: { mobile: boolean }) {
  const group = useRef<Group>(null)
  const primed = useRef(false)
  const { scene } = useGLTF(MODEL.globe)
  const cloned = useMemo(() => {
    const next = scene.clone(true)
    next.traverse((node) => {
      if (node instanceof Mesh) {
        const material = node.material
        if (material instanceof MeshStandardMaterial) {
          node.material = material.clone()
          node.material.envMapIntensity = 1.15
        }
        node.castShadow = true
        node.receiveShadow = true
      }
    })
    return next
  }, [scene])

  useFrame((state, delta) => {
    const shot = sampleChoreography(experience.progress, mobile)
    if (!group.current) return

    const holding = shot.droidRelease < 0.98 && Number.isFinite(holdPoint.x)
    target.set(shot.globeX, shot.globeY, shot.globeZ)
    if (holding) {
      const follow = 1 - shot.droidRelease
      target.x = lerp(shot.globeX, holdPoint.x, follow)
      target.y = lerp(shot.globeY, holdPoint.y, follow)
      target.z = lerp(shot.globeZ, holdPoint.z + 0.04, follow)
    }

    if (!primed.current) {
      group.current.position.copy(target)
      group.current.scale.setScalar(shot.globeScale)
      primed.current = true
    }
    group.current.position.lerp(target, 1 - Math.exp(-delta * 8))
    const scale = MathUtils.damp(group.current.scale.x, shot.globeScale, 6, delta)
    group.current.scale.setScalar(scale)
    group.current.rotation.y = shot.globeSpin + experience.pointer.x * 0.18
    group.current.rotation.x = experience.pointer.y * 0.08
    group.current.visible = shot.globeOpacity > 0.03

    cloned.traverse((node) => {
      if (node instanceof Mesh && node.material instanceof MeshStandardMaterial) {
        node.material.transparent = shot.globeOpacity < 0.98
        node.material.opacity = shot.globeOpacity
        node.material.depthWrite = shot.globeOpacity > 0.85
      }
    })

    state.camera.position.z = MathUtils.damp(state.camera.position.z, shot.cameraZ, 4, delta)
    state.camera.position.y = MathUtils.damp(state.camera.position.y, shot.cameraY, 4, delta)
    state.camera.lookAt(0, shot.scene === 1 ? 0.05 : 0.12, 0)
  })

  return (
    <group ref={group}>
      <Center>
        <primitive object={cloned} />
      </Center>
    </group>
  )
}

useGLTF.preload(MODEL.globe)
