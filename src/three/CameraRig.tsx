import { useFrame } from '@react-three/fiber'
import { sampleChoreography } from '../lib/choreography'
import { experience } from '../state/experience'

export function CameraRig({ mobile }: { mobile: boolean }) {
  useFrame((state) => {
    const shot = sampleChoreography(experience.progress, mobile)
    const side = typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('view') === 'side'
    state.camera.position.x = side ? shot.cameraX + 2.4 : shot.cameraX
    state.camera.position.y = shot.cameraY
    state.camera.position.z = shot.cameraZ
    state.camera.lookAt(side ? shot.lookX : shot.lookX, shot.lookY, shot.lookZ)
  })
  return null
}
