import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import { AdditiveBlending, BufferAttribute, type Points } from 'three'
import { sampleChoreography } from '../lib/choreography'
import { mulberry32 } from '../lib/math'
import { experience } from '../state/experience'

const STAR_SEED = 0x51f15e
const WARP_SEED = 0x0a11ce

export function Starfield({ mobile }: { mobile: boolean }) {
  const points = useRef<Points>(null)
  const positions = useMemo(() => {
    const count = mobile ? 900 : 2200
    const data = new Float32Array(count * 3)
    const rand = mulberry32(STAR_SEED + (mobile ? 1 : 0))
    for (let i = 0; i < count; i += 1) {
      data[i * 3] = (rand() - 0.5) * 28
      data[i * 3 + 1] = (rand() - 0.5) * 18
      data[i * 3 + 2] = -6 - rand() * 18
    }
    return data
  }, [mobile])

  useFrame(() => {
    const shot = sampleChoreography(experience.progress, mobile)
    if (!points.current) return
    points.current.visible = shot.starOpacity > 0.02
    const material = points.current.material
    if (!Array.isArray(material) && 'opacity' in material) {
      material.opacity = shot.starOpacity * 0.9
    }
    points.current.rotation.y = shot.starSpin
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
  const seeds = useMemo(() => {
    const count = mobile ? 180 : 320
    const data = new Float32Array(count * 3)
    const rand = mulberry32(WARP_SEED + (mobile ? 1 : 0))
    for (let i = 0; i < count; i += 1) {
      const angle = rand() * Math.PI * 2
      const radius = 0.4 + rand() * 3.4
      data[i * 3] = Math.cos(angle) * radius
      data[i * 3 + 1] = Math.sin(angle) * radius * 0.62
      data[i * 3 + 2] = -rand() * 8
    }
    return data
  }, [mobile])
  const positions = useMemo(() => seeds.slice(), [seeds])

  useFrame(() => {
    const shot = sampleChoreography(experience.progress, mobile)
    if (!points.current) return
    points.current.visible = shot.warpOpacity > 0.03
    const material = points.current.material
    if (!Array.isArray(material) && 'opacity' in material) {
      material.opacity = shot.warpOpacity
    }
    const attr = points.current.geometry.getAttribute('position') as BufferAttribute
    const travel = shot.progress * 14
    for (let i = 0; i < attr.count; i += 1) {
      const base = seeds[i * 3 + 2]
      let z = base + travel
      z = ((z + 8) % 10) - 8
      attr.setXYZ(i, seeds[i * 3], seeds[i * 3 + 1], z)
    }
    attr.needsUpdate = true
    points.current.rotation.z = shot.warpSpin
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
