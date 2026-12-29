import { MathUtils, Object3D, Quaternion, Vector3 } from 'three'

const jointPos = new Vector3()
const effectorPos = new Vector3()
const toEffector = new Vector3()
const toTarget = new Vector3()
const axis = new Vector3()
const worldQuat = new Quaternion()
const parentQuat = new Quaternion()
const deltaQuat = new Quaternion()

export function solveCcd(joints: Object3D[], effector: Object3D, target: Vector3, iterations = 8) {
  for (let iter = 0; iter < iterations; iter += 1) {
    for (let i = joints.length - 1; i >= 0; i -= 1) {
      const joint = joints[i]
      const parent = joint.parent
      if (!parent) continue
      joint.updateWorldMatrix(true, true)
      effector.updateWorldMatrix(true, false)
      joint.getWorldPosition(jointPos)
      effector.getWorldPosition(effectorPos)
      toEffector.copy(effectorPos).sub(jointPos)
      toTarget.copy(target).sub(jointPos)
      if (toEffector.lengthSq() < 1e-8 || toTarget.lengthSq() < 1e-8) continue
      toEffector.normalize()
      toTarget.normalize()
      const dot = MathUtils.clamp(toEffector.dot(toTarget), -1, 1)
      if (dot > 0.9995) continue
      axis.crossVectors(toEffector, toTarget)
      if (axis.lengthSq() < 1e-8) continue
      axis.normalize()
      deltaQuat.setFromAxisAngle(axis, Math.acos(dot))
      parent.getWorldQuaternion(parentQuat)
      joint.getWorldQuaternion(worldQuat)
      worldQuat.premultiply(deltaQuat)
      joint.quaternion.copy(parentQuat.invert().multiply(worldQuat))
    }
  }
}
