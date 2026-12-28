import { Environment, Lightformer } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import type { AmbientLight, DirectionalLight, HemisphereLight, PointLight } from 'three'
import { sampleChoreography } from '../lib/choreography'
import { lerp } from '../lib/math'
import { experience } from '../state/experience'

export function Lights({ mobile }: { mobile: boolean }) {
  const ambient = useRef<AmbientLight>(null)
  const hemi = useRef<HemisphereLight>(null)
  const key = useRef<DirectionalLight>(null)
  const fill = useRef<DirectionalLight>(null)
  const rim = useRef<PointLight>(null)
  const cyan = useRef<PointLight>(null)

  useFrame(() => {
    const shot = sampleChoreography(experience.progress, mobile)
    const d = shot.darkness
    if (ambient.current) ambient.current.intensity = lerp(0.72, 0.16, d)
    if (hemi.current) hemi.current.intensity = lerp(0.55, 0.18, d)
    if (key.current) {
      key.current.intensity = lerp(1.55, 0.85, d)
      key.current.color.set(d > 0.5 ? '#dbeafe' : '#ffffff')
    }
    if (fill.current) fill.current.intensity = lerp(0.55, 0.22, d)
    if (rim.current) rim.current.intensity = lerp(0.35, 1.4, d)
    if (cyan.current) cyan.current.intensity = lerp(0.15, 1.8, d) + shot.wormhole * 1.4
  })

  return (
    <>
      <ambientLight ref={ambient} intensity={0.72} />
      <hemisphereLight ref={hemi} args={['#ffffff', '#dbe4ee', 0.55]} />
      <directionalLight
        ref={key}
        position={[3.4, 5.2, 4.2]}
        intensity={1.55}
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
      />
      <directionalLight ref={fill} position={[-3.8, 1.6, 2.4]} intensity={0.55} color="#e2e8f0" />
      <pointLight ref={rim} position={[-2.4, 1.8, -2.2]} intensity={0.35} color="#67e8f9" distance={12} />
      <pointLight ref={cyan} position={[0, -0.4, 1.8]} intensity={0.15} color="#22d3ee" distance={10} />
      <Environment resolution={256} environmentIntensity={0.85}>
        <Lightformer intensity={3.2} position={[0, 4, -6]} scale={[12, 8, 1]} />
        <Lightformer intensity={1.4} color="#f8fafc" position={[-6, 1, 2]} scale={[6, 8, 1]} />
        <Lightformer intensity={1.1} color="#67e8f9" position={[6, 0.5, 1]} scale={[5, 7, 1]} />
        <Lightformer intensity={0.8} color="#0f172a" position={[0, -4, 2]} scale={[10, 4, 1]} />
      </Environment>
    </>
  )
}
