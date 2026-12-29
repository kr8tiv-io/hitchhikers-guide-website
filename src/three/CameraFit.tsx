import { useFrame } from '@react-three/fiber'
import { Box3, Vector3 } from 'three'
import { sampleChoreography } from '../lib/choreography'
import { experience } from '../state/experience'

const box = new Box3()
const corner = new Vector3()
const projected = new Vector3()

export function CameraFit({ mobile }: { mobile: boolean }) {
  useFrame((state) => {
    const shot = sampleChoreography(experience.progress, mobile)

    if (mobile && shot.progress <= 0.36) {
      const droid = state.scene.getObjectByName('droid-root')
      if (droid?.visible) {
        box.setFromObject(droid)
        if (!box.isEmpty()) {
          let maxX = 0
          let minX = 0
          const corners = [
            [box.min.x, box.min.y, box.min.z],
            [box.min.x, box.min.y, box.max.z],
            [box.min.x, box.max.y, box.min.z],
            [box.min.x, box.max.y, box.max.z],
            [box.max.x, box.min.y, box.min.z],
            [box.max.x, box.min.y, box.max.z],
            [box.max.x, box.max.y, box.min.z],
            [box.max.x, box.max.y, box.max.z],
          ] as const

          for (const [x, y, z] of corners) {
            corner.set(x, y, z)
            projected.copy(corner).project(state.camera)
            maxX = Math.max(maxX, projected.x)
            minX = Math.min(minX, projected.x)
          }

          const overflow = Math.max(0, maxX - 0.92, -0.92 - minX)
          if (overflow > 0.01) {
            const fitted = Math.min(shot.cameraZ + 2.4, shot.cameraZ + overflow * 2.4)
            state.camera.position.z = Math.max(state.camera.position.z, fitted)
          }
        }
      }
    }

    if (shot.finale > 0.4) {
      const ring = state.scene.getObjectByName('ring-root')
      if (ring) {
        box.setFromObject(ring)
        corner.set((box.min.x + box.max.x) / 2, box.max.y, (box.min.z + box.max.z) / 2).project(state.camera)
        if (corner.y > 0.72) {
          state.camera.position.z = Math.max(state.camera.position.z, shot.cameraZ + (corner.y - 0.72) * 3)
        }
      }
    }
  })

  return null
}
