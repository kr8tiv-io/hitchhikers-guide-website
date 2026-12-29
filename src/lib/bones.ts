import type { Object3D } from 'three'

const ALIASES: Record<string, string[]> = {
  Hips: ['mixamorig:Hips', 'mixamorigHips', 'Hips'],
  Spine: ['mixamorig:Spine', 'mixamorigSpine', 'Spine'],
  Spine1: ['mixamorig:Spine1', 'mixamorigSpine1', 'Spine1'],
  Spine2: ['mixamorig:Spine2', 'mixamorigSpine2', 'Spine2'],
  Neck: ['mixamorig:Neck', 'mixamorigNeck', 'Neck'],
  Head: ['mixamorig:Head', 'mixamorigHead', 'Head'],
  LeftShoulder: ['mixamorig:LeftShoulder', 'mixamorigLeftShoulder', 'LeftShoulder'],
  LeftArm: ['mixamorig:LeftArm', 'mixamorigLeftArm', 'LeftArm'],
  LeftForeArm: ['mixamorig:LeftForeArm', 'mixamorigLeftForeArm', 'LeftForeArm'],
  LeftHand: ['mixamorig:LeftHand', 'mixamorigLeftHand', 'LeftHand'],
  RightShoulder: ['mixamorig:RightShoulder', 'mixamorigRightShoulder', 'RightShoulder'],
  RightArm: ['mixamorig:RightArm', 'mixamorigRightArm', 'RightArm'],
  RightForeArm: ['mixamorig:RightForeArm', 'mixamorigRightForeArm', 'RightForeArm'],
  RightHand: ['mixamorig:RightHand', 'mixamorigRightHand', 'RightHand'],
  LeftHandThumb1: ['mixamorig:LeftHandThumb1', 'mixamorigLeftHandThumb1', 'LeftHandThumb1'],
  RightHandThumb1: ['mixamorig:RightHandThumb1', 'mixamorigRightHandThumb1', 'RightHandThumb1'],
  LeftHandThumb2: ['mixamorig:LeftHandThumb2', 'mixamorigLeftHandThumb2', 'LeftHandThumb2'],
  RightHandThumb2: ['mixamorig:RightHandThumb2', 'mixamorigRightHandThumb2', 'RightHandThumb2'],
  LeftHandThumb3: ['mixamorig:LeftHandThumb3', 'mixamorigLeftHandThumb3', 'LeftHandThumb3'],
  RightHandThumb3: ['mixamorig:RightHandThumb3', 'mixamorigRightHandThumb3', 'RightHandThumb3'],
  LeftHandIndex1: ['mixamorig:LeftHandIndex1', 'mixamorigLeftHandIndex1', 'LeftHandIndex1'],
  RightHandIndex1: ['mixamorig:RightHandIndex1', 'mixamorigRightHandIndex1', 'RightHandIndex1'],
  LeftHandIndex2: ['mixamorig:LeftHandIndex2', 'mixamorigLeftHandIndex2', 'LeftHandIndex2'],
  RightHandIndex2: ['mixamorig:RightHandIndex2', 'mixamorigRightHandIndex2', 'RightHandIndex2'],
  LeftHandMiddle1: ['mixamorig:LeftHandMiddle1', 'mixamorigLeftHandMiddle1', 'LeftHandMiddle1'],
  RightHandMiddle1: ['mixamorig:RightHandMiddle1', 'mixamorigRightHandMiddle1', 'RightHandMiddle1'],
  LeftHandMiddle2: ['mixamorig:LeftHandMiddle2', 'mixamorigLeftHandMiddle2', 'LeftHandMiddle2'],
  RightHandMiddle2: ['mixamorig:RightHandMiddle2', 'mixamorigRightHandMiddle2', 'RightHandMiddle2'],
  LeftHandRing1: ['mixamorig:LeftHandRing1', 'mixamorigLeftHandRing1', 'LeftHandRing1'],
  RightHandRing1: ['mixamorig:RightHandRing1', 'mixamorigRightHandRing1', 'RightHandRing1'],
  LeftHandPinky1: ['mixamorig:LeftHandPinky1', 'mixamorigLeftHandPinky1', 'LeftHandPinky1'],
  RightHandPinky1: ['mixamorig:RightHandPinky1', 'mixamorigRightHandPinky1', 'RightHandPinky1'],
}

export type BoneMap = Record<string, Object3D>

export function collectBones(root: Object3D): BoneMap {
  const found: BoneMap = {}
  const lookup = new Map<string, Object3D>()
  root.traverse((node) => {
    lookup.set(node.name, node)
  })

  for (const [key, names] of Object.entries(ALIASES)) {
    for (const name of names) {
      const node = lookup.get(name)
      if (node) {
        found[key] = node
        break
      }
    }
  }
  return found
}

export function listNodeNames(root: Object3D) {
  const names: string[] = []
  root.traverse((node) => {
    if (node.name) names.push(node.name)
  })
  return names
}
