import { Environment } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import type { AmbientLight, DirectionalLight, HemisphereLight, PointLight } from 'three'
import { HDRI } from '../lib/assets'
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
    const gallery = shot.galleryOn
    const d = 1 - gallery
    if (ambient.current) ambient.current.intensity = lerp(0.12, 0.42, gallery)
    if (hemi.current) hemi.current.intensity = lerp(0.1, 0.48, gallery)
    if (key.current) {
      key.current.intensity = lerp(1.55, 1.92, gallery) + shot.finale * 0.35
      key.current.color.set(gallery > 0.5 ? '#fffaf4' : '#f4f7fb')
    }
    if (fill.current) fill.current.intensity = lerp(0.22, 0.68, gallery)
    if (rim.current) rim.current.intensity = lerp(1.7, 0.42, gallery) + shot.finale * 0.4
    if (cyan.current) cyan.current.intensity = lerp(1.35, 0.12, gallery) + shot.wormhole * 1.2 + shot.aperture * 1.6
    void d
  })

  useFrame((state) => {
    const shot = sampleChoreography(experience.progress, mobile)
    state.scene.environmentIntensity = lerp(0.42, 1.05, shot.galleryOn) + shot.finale * 0.38
  })

  return (
    <>
      <ambientLight ref={ambient} intensity={0.46} />
      <hemisphereLight ref={hemi} args={['#ffffff', '#d7e2ee', 0.52]} />
      <directionalLight
        ref={key}
        position={[-3.8, 5.8, 3.6]}
        intensity={2.05}
        castShadow
        shadow-mapSize-width={mobile ? 1024 : 2048}
        shadow-mapSize-height={mobile ? 1024 : 2048}
        shadow-bias={-0.00018}
      />
      <directionalLight ref={fill} position={[4.4, 1.6, 2.8]} intensity={0.7} color="#e8f1fb" />
      <pointLight ref={rim} position={[2.4, 2.2, -2.2]} intensity={0.48} color="#9be7f5" distance={14} />
      <pointLight ref={cyan} position={[0.4, -0.4, 1.8]} intensity={0.18} color="#67e8f9" distance={11} />
      <Environment files={HDRI} environmentIntensity={1.08} />
    </>
  )
}
