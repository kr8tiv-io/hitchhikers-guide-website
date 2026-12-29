import { useGLTF } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useLayoutEffect, useMemo, useRef } from 'react'
import {
  Box3,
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
import { droidStand, sampleChoreography } from '../lib/choreography'
import { lerp, smoothstep } from '../lib/math'
import { experience } from '../state/experience'
import { solveCcd } from './ik'

type RestPose = Record<string, Quaternion>
type Offset = [number, number, number]

const REST_ARMS: Record<string, Offset> = {
  LeftShoulder: [0.12, 0.08, 0.16],
  RightShoulder: [0.12, -0.08, -0.16],
  LeftArm: [-1.42, 0.38, 0.62],
  RightArm: [-1.42, -0.38, -0.62],
  LeftForeArm: [0.18, 1.18, 0.12],
  RightForeArm: [0.18, -1.18, -0.12],
}

const OPEN_ARMS: Record<string, Offset> = {
  LeftShoulder: [0.02, 0.04, 0.06],
  RightShoulder: [0.02, -0.04, -0.06],
  LeftArm: [-0.2, 0.2, 0.2],
  RightArm: [-0.2, -0.2, -0.2],
  LeftForeArm: [0.1, 0.3, 0],
  RightForeArm: [0.1, -0.3, 0],
}

const YAW_MAX = MathUtils.degToRad(18)
const PITCH_MAX = MathUtils.degToRad(10)

const shoulderProbe = new Vector3()

function leftShoulderNeed(shoulder: { getWorldPosition: (target: Vector3) => Vector3 }, target: Vector3) {
  shoulder.getWorldPosition(shoulderProbe)
  return shoulderProbe.distanceTo(target)
}

const leftTarget = new Vector3()
const rightTarget = new Vector3()
const chest = new Vector3()
const offset = new Quaternion()
const euler = new Euler()
const projected = new Vector3()
const bounds = new Box3()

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
  const retired = useRef(false)
  const { scene } = useGLTF(MODEL.droid)
  const cloned = useMemo(() => {
    const next = cloneSkinned(scene)
    next.traverse((node: Object3D) => {
      if (node instanceof Mesh) {
        const material = node.material
        if (material instanceof MeshStandardMaterial) {
          node.material = material.clone()
          node.material.envMapIntensity = 1.18
          node.material.roughness = Math.min(node.material.roughness, 0.46)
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
    const breath = Math.sin(t * 1.25) * 0.016
    const pose = rest.current

    applyOffset(bones.Spine1, pose.Spine1, breath * 0.35, 0, 0)
    applyOffset(bones.Spine2, pose.Spine2, breath + shot.lift * 0.05, 0, 0)

    const debugPose = typeof window !== 'undefined' ? (window as Window & { __forcePose?: Record<string, Offset> }).__forcePose : undefined
    const armBlend = shot.droidRelease
    const names = new Set([...Object.keys(REST_ARMS), ...Object.keys(OPEN_ARMS)])
    for (const name of names) {
      const from = REST_ARMS[name] ?? [0, 0, 0]
      const to = OPEN_ARMS[name] ?? [0, 0, 0]
      const mixed = debugPose?.[name] ?? mixOffset(from, to, armBlend)
      applyOffset(bones[name], pose[name], mixed[0], mixed[1], mixed[2])
    }

    const trackWeight =
      experience.reducedMotion || experience.motionOverride === false
        ? 0
        : (experience.pointerActive ? 1 : 0) * (1 - smoothstep(0.08, 0.18, experience.progress))
    const glance = (1 - shot.lift) * 0.08
    const dropLook = smoothstep(0.18, 0.24, shot.progress) * (1 - smoothstep(0.36, 0.42, shot.progress))
    const targetYaw = MathUtils.clamp(experience.pointer.x, -1, 1) * YAW_MAX * trackWeight
    const targetPitch =
      MathUtils.clamp(experience.pointer.y, -1, 1) * PITCH_MAX * trackWeight + glance + dropLook * 0.42
    look.current.yaw = MathUtils.damp(look.current.yaw, targetYaw, 6.5, delta)
    look.current.pitch = MathUtils.damp(look.current.pitch, targetPitch, 6.5, delta)
    applyOffset(bones.Neck, pose.Neck, look.current.pitch * 0.4, look.current.yaw * 0.35, 0)
    applyOffset(bones.Head, pose.Head, look.current.pitch * 0.75, look.current.yaw * 0.7, 0)

    if (group.current) {
      const stand = droidStand(mobile)
      group.current.position.set(stand.x, stand.y + shot.droidExit * 2.35, 0)
      group.current.rotation.y = stand.rotY
      group.current.scale.setScalar(stand.scale)

      if (shot.progress < 0.2) retired.current = false

      bounds.setFromObject(group.current)
      let minY = Infinity
      const corners = [
        [bounds.min.x, bounds.min.y, bounds.min.z],
        [bounds.max.x, bounds.max.y, bounds.max.z],
        [bounds.min.x, bounds.max.y, bounds.min.z],
        [bounds.max.x, bounds.min.y, bounds.max.z],
        [bounds.min.x, bounds.min.y, bounds.max.z],
        [bounds.max.x, bounds.max.y, bounds.min.z],
      ] as const
      for (const [cx, cy, cz] of corners) {
        projected.set(cx, cy, cz).project(state.camera)
        minY = Math.min(minY, projected.y)
      }
      if (shot.progress >= 0.44) retired.current = true
      else if (shot.progress > 0.34 && minY > 1.02) retired.current = true
      else if (shot.progress < 0.38 && minY < 0.88) retired.current = false
      group.current.visible = !retired.current
    }

    cloned.updateWorldMatrix(true, true)

    if (bones.LeftArm && bones.RightArm && bones.LeftForeArm && bones.RightForeArm && bones.LeftHand && bones.RightHand) {
      const radius = shot.globeScale * 0.52
      chest.set(shot.globeX, shot.globeY, shot.globeZ)
      leftTarget.set(chest.x + radius * 0.58, chest.y - radius * 0.7, chest.z + radius * 0.82)
      rightTarget.set(chest.x - radius * 0.58, chest.y - radius * 0.7, chest.z + radius * 0.82)

      const leftNeed = bones.LeftArm ? leftShoulderNeed(bones.LeftArm, leftTarget) : Infinity
      const rightNeed = bones.RightArm ? leftShoulderNeed(bones.RightArm, rightTarget) : Infinity
      const reachable = leftNeed < 1.45 && rightNeed < 1.45
      if (!debugPose && reachable && shot.grip > 0.35 && shot.holdWeight > 0.35 && group.current?.visible) {
        solveCcd([bones.LeftShoulder, bones.LeftArm, bones.LeftForeArm].filter(Boolean), bones.LeftHand, leftTarget, 14)
        solveCcd([bones.RightShoulder, bones.RightArm, bones.RightForeArm].filter(Boolean), bones.RightHand, rightTarget, 14)
      }

      if (typeof window !== 'undefined') {
        const left = new Vector3()
        const right = new Vector3()
        bones.LeftHand.getWorldPosition(left)
        bones.RightHand.getWorldPosition(right)
        const leftShoulder = new Vector3()
        const rightShoulder = new Vector3()
        bones.LeftArm?.getWorldPosition(leftShoulder)
        bones.RightArm?.getWorldPosition(rightShoulder)
        ;(window as Window & { __droidBones?: BoneMap; __holdDebug?: unknown }).__droidBones = bones
        ;(window as Window & { __holdDebug?: unknown }).__holdDebug = {
          progress: shot.progress,
          grip: shot.grip,
          holdWeight: shot.holdWeight,
          globe: [shot.globeX, shot.globeY, shot.globeZ, shot.globeScale],
          leftTarget: leftTarget.toArray(),
          rightTarget: rightTarget.toArray(),
          leftHand: left.toArray(),
          rightHand: right.toArray(),
          leftShoulder: leftShoulder.toArray(),
          rightShoulder: rightShoulder.toArray(),
          leftReach: leftShoulder.distanceTo(left),
          rightReach: rightShoulder.distanceTo(right),
          leftNeed: leftShoulder.distanceTo(leftTarget),
          rightNeed: rightShoulder.distanceTo(rightTarget),
          leftErr: left.distanceTo(leftTarget),
          rightErr: right.distanceTo(rightTarget),
        }
      }

      const curl = shot.grip * 0.92
      applyOffset(bones.LeftHandIndex1, pose.LeftHandIndex1, curl, 0, 0.08)
      applyOffset(bones.RightHandIndex1, pose.RightHandIndex1, curl, 0, -0.08)
      applyOffset(bones.LeftHandMiddle1, pose.LeftHandMiddle1, curl * 0.9, 0, 0)
      applyOffset(bones.RightHandMiddle1, pose.RightHandMiddle1, curl * 0.9, 0, 0)
      applyOffset(bones.LeftHandThumb1, pose.LeftHandThumb1, curl * 0.35, 0.2, 0.1)
      applyOffset(bones.RightHandThumb1, pose.RightHandThumb1, curl * 0.35, -0.2, -0.1)
    }
  })

  return (
    <group ref={group} name="droid-root">
      <primitive object={cloned} />
    </group>
  )
}

useGLTF.preload(MODEL.droid)
