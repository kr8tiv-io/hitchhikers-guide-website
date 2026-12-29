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
  const gallery = useRef<DirectionalLight>(null)
  const galleryFill = useRef<PointLight>(null)

  useFrame(() => {
    const shot = sampleChoreography(experience.progress, mobile)
    const d = shot.darkness
    const galleryOn = shot.stationOpacity.some((value) => value > 0.04) ? 1 : 0
    if (ambient.current) ambient.current.intensity = lerp(0.72, 0.22, d) + galleryOn * 0.04
    if (hemi.current) hemi.current.intensity = lerp(0.55, 0.22, d)
    if (key.current) {
      key.current.intensity = lerp(1.55, 1.05, d) + galleryOn * 0.2
      key.current.color.set(d > 0.5 ? '#f8fafc' : '#ffffff')
    }
    if (fill.current) fill.current.intensity = lerp(0.55, 0.32, d) + galleryOn * 0.12
    if (rim.current) rim.current.intensity = lerp(0.35, 1.4, d)
    if (cyan.current) cyan.current.intensity = lerp(0.15, 1.8, d) + shot.wormhole * 1.4
    if (gallery.current) gallery.current.intensity = galleryOn * 1.15
    if (galleryFill.current) galleryFill.current.intensity = galleryOn * 0.85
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
      <directionalLight ref={gallery} position={[2.6, 3.8, 3.4]} intensity={0} color="#ffffff" />
      <pointLight ref={galleryFill} position={[0.2, 0.6, 2.4]} intensity={0} color="#f8fafc" distance={9} />
      <Environment resolution={256} environmentIntensity={0.95}>
        <Lightformer intensity={3.6} position={[0, 4, -6]} scale={[12, 8, 1]} />
        <Lightformer intensity={1.8} color="#ffffff" position={[-6, 1, 2]} scale={[6, 8, 1]} />
        <Lightformer intensity={1.4} color="#e0f2fe" position={[6, 0.5, 1]} scale={[5, 7, 1]} />
        <Lightformer intensity={0.9} color="#67e8f9" position={[0, 1.4, 4]} scale={[8, 5, 1]} />
        <Lightformer intensity={0.7} color="#0f172a" position={[0, -4, 2]} scale={[10, 4, 1]} />
      </Environment>
    </>
  )
}
