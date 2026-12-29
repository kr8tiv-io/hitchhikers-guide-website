import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import { AdditiveBlending, BufferAttribute, type Points } from 'three'
import { sampleChoreography } from '../lib/choreography'
import { experience } from '../state/experience'

export function Starfield({ mobile }: { mobile: boolean }) {
  const points = useRef<Points>(null)
  const positions = useMemo(() => {
    const count = mobile ? 900 : 2200
    const data = new Float32Array(count * 3)
    for (let i = 0; i < count; i += 1) {
      data[i * 3] = (Math.random() - 0.5) * 28
      data[i * 3 + 1] = (Math.random() - 0.5) * 18
      data[i * 3 + 2] = -6 - Math.random() * 18
    }
    return data
  }, [mobile])

  useFrame((_, delta) => {
    const shot = sampleChoreography(experience.progress, mobile)
    if (!points.current) return
    points.current.visible = shot.starOpacity > 0.02
    const material = points.current.material
    if (!Array.isArray(material) && 'opacity' in material) {
      material.opacity = shot.starOpacity * 0.9
    }
    points.current.rotation.y += delta * 0.012
  })

  return (
    <points ref={points}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        color="#dbeafe"
        size={mobile ? 0.028 : 0.034}
        sizeAttenuation
        transparent
        opacity={0}
        depthWrite={false}
        blending={AdditiveBlending}
      />
    </points>
  )
}

export function WarpStreaks({ mobile }: { mobile: boolean }) {
  const points = useRef<Points>(null)
  const positions = useMemo(() => {
    const count = mobile ? 180 : 320
    const data = new Float32Array(count * 3)
    for (let i = 0; i < count; i += 1) {
      const angle = Math.random() * Math.PI * 2
      const radius = 0.4 + Math.random() * 3.4
      data[i * 3] = Math.cos(angle) * radius
      data[i * 3 + 1] = Math.sin(angle) * radius * 0.62
      data[i * 3 + 2] = -Math.random() * 8
    }
    return data
  }, [mobile])

  useFrame((_, delta) => {
    const shot = sampleChoreography(experience.progress, mobile)
    if (!points.current) return
    points.current.visible = shot.warpOpacity > 0.03
    const material = points.current.material
    if (!Array.isArray(material) && 'opacity' in material) {
      material.opacity = shot.warpOpacity
    }
    const attr = points.current.geometry.getAttribute('position') as BufferAttribute
    for (let i = 0; i < attr.count; i += 1) {
      let z = attr.getZ(i) + delta * (2.8 + shot.progress * 4)
      if (z > 2) z = -8
      attr.setZ(i, z)
    }
    attr.needsUpdate = true
    points.current.rotation.z += delta * 0.35
  })

  return (
    <points ref={points}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        color="#67e8f9"
        size={0.045}
        transparent
        opacity={0}
        depthWrite={false}
        blending={AdditiveBlending}
      />
    </points>
  )
}
