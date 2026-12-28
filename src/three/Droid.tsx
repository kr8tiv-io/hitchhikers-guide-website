import { useGLTF } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useLayoutEffect, useMemo, useRef } from 'react'
import {
  Euler,
  Group,
  MathUtils,
  Mesh,
  MeshStandardMaterial,
  type Object3D,
  Quaternion,
  Vector3,
} from 'three'
import { clone as cloneSkinned } from 'three/addons/utils/SkeletonUtils.js'
import { MODEL } from '../lib/assets'
import { collectBones, type BoneMap } from '../lib/bones'
import { sampleChoreography } from '../lib/choreography'
import { lerp, smoothstep } from '../lib/math'
import { experience } from '../state/experience'
import { setGlobeHoldPoint } from './Globe'

type RestPose = Record<string, Quaternion>
type Offset = [number, number, number]

const HOLD: Record<string, Offset> = {
  RightArm: [0, 0, 0],
  LeftArm: [0, 0, 0],
  RightForeArm: [0, 0, 0],
  LeftForeArm: [0, 0, 0],
  RightHand: [0, 0, 0],
  LeftHand: [0, 0, 0],
}

const RELEASE: Record<string, Offset> = {
  RightArm: [0.05, -0.12, 0.48],
  LeftArm: [0.55, 0.12, -0.1],
  RightForeArm: [0.04, 0.12, 0],
  LeftForeArm: [0.04, -0.1, 0],
  RightHand: [0.08, 0, 0.02],
  LeftHand: [0.08, 0, -0.02],
}

const YAW_MAX = MathUtils.degToRad(28)
const PITCH_MAX = MathUtils.degToRad(16)

const leftHandPos = new Vector3()
const rightHandPos = new Vector3()
const hold = new Vector3()
const offset = new Quaternion()
const euler = new Euler()

function applyOffset(bone: BoneMap[string] | undefined, rest: Quaternion | undefined, x: number, y: number, z: number) {
  if (!bone || !rest) return
  euler.set(x, y, z)
  offset.setFromEuler(euler)
  bone.quaternion.copy(rest).multiply(offset)
}

function mixOffset(a: Offset, b: Offset, t: number): Offset {
  return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)]
}

export function Droid({ mobile }: { mobile: boolean }) {
  const group = useRef<Group>(null)
  const look = useRef({ yaw: 0, pitch: 0 })
  const { scene } = useGLTF(MODEL.droid)
  const cloned = useMemo(() => {
    const next = cloneSkinned(scene)
    next.traverse((node: Object3D) => {
      if (node instanceof Mesh) {
        const material = node.material
        if (material instanceof MeshStandardMaterial) {
          node.material = material.clone()
          node.material.envMapIntensity = 1.05
        }
        node.castShadow = true
        node.receiveShadow = true
      }
    })
    return next
  }, [scene])

  const bones = useMemo(() => collectBones(cloned), [cloned])
  const rest = useRef<RestPose>({})

  useLayoutEffect(() => {
    const next: RestPose = {}
    for (const [name, bone] of Object.entries(bones)) {
      next[name] = bone.quaternion.clone()
    }
    rest.current = next
  }, [bones])

  useFrame((state, delta) => {
    const shot = sampleChoreography(experience.progress, mobile)
    const t = state.clock.elapsedTime
    const breath = Math.sin(t * 1.35) * 0.025
    const release = shot.droidRelease
    const pose = rest.current

    applyOffset(bones.Spine1, pose.Spine1, breath * 0.4, 0, 0)
    applyOffset(bones.Spine2, pose.Spine2, breath, 0, 0)

    for (const name of Object.keys(HOLD)) {
      const mixed = mixOffset(HOLD[name], RELEASE[name], release)
      applyOffset(bones[name], pose[name], mixed[0], mixed[1], mixed[2])
    }

    const trackWeight = (experience.pointerActive ? 1 : 0) * (1 - smoothstep(0.16, 0.28, experience.progress))
    const targetYaw = MathUtils.clamp(experience.pointer.x, -1, 1) * YAW_MAX * trackWeight
    const targetPitch = MathUtils.clamp(experience.pointer.y, -1, 1) * PITCH_MAX * trackWeight
    look.current.yaw = MathUtils.damp(look.current.yaw, targetYaw, 6.5, delta)
    look.current.pitch = MathUtils.damp(look.current.pitch, targetPitch, 6.5, delta)

    applyOffset(bones.Neck, pose.Neck, look.current.pitch * 0.4, look.current.yaw * 0.35, 0)
    applyOffset(bones.Head, pose.Head, look.current.pitch * 0.75, look.current.yaw * 0.7, 0)

    if (group.current) {
      const x = mobile ? 0.02 : 1.08
      group.current.position.set(x, mobile ? 0.52 : -1.08, 0)
      group.current.rotation.y = mobile ? -0.08 : -0.22
      group.current.visible = shot.droidOpacity > 0.02
      const scale = MathUtils.damp(group.current.scale.x || 1, mobile ? 0.96 : 2.05, 8, delta)
      group.current.scale.setScalar(scale)
    }

    cloned.traverse((node: Object3D) => {
      if (node instanceof Mesh && node.material instanceof MeshStandardMaterial) {
        node.material.transparent = shot.droidOpacity < 0.98
        node.material.opacity = shot.droidOpacity
        node.material.depthWrite = shot.droidOpacity > 0.9
      }
    })

    if (bones.LeftHand && bones.RightHand && shot.droidOpacity > 0.05) {
      bones.LeftHand.getWorldPosition(leftHandPos)
      bones.RightHand.getWorldPosition(rightHandPos)
      hold.copy(leftHandPos).add(rightHandPos).multiplyScalar(0.5)
      hold.y += 0.08
      hold.z += 0.1
      setGlobeHoldPoint(hold)
    } else {
      setGlobeHoldPoint(null)
    }
  })

  return (
    <group ref={group}>
      <primitive object={cloned} />
    </group>
  )
}

useGLTF.preload(MODEL.droid)
