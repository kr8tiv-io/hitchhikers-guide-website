import { Center, Html, useGLTF } from '@react-three/drei'
import { useFrame, type ThreeEvent } from '@react-three/fiber'
import { Component, Suspense, useMemo, useRef, useState, type ReactNode } from 'react'
import { Color, Group, MathUtils, Mesh, MeshStandardMaterial } from 'three'
import { sampleChoreography } from '../lib/choreography'
import type { StationConfig } from '../lib/stations'
import { experience } from '../state/experience'
import { DeepThoughtMonolith, ImprobabilityDrive } from './placeholders'

class StationBoundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children
  }
}

function GltfArtifact({ url, glow }: { url: string; glow: number }) {
  const { scene } = useGLTF(url)
  const cloned = useMemo(() => {
    const next = scene.clone(true)
    next.traverse((node) => {
      if (node instanceof Mesh) {
        const material = node.material
        if (material instanceof MeshStandardMaterial) {
          const lit = material.clone()
          lit.envMapIntensity = 1.25
          if (!lit.emissive) lit.emissive = new Color('#67e8f9')
          node.material = lit
        }
        node.castShadow = true
      }
    })
    return next
  }, [scene])

  useFrame((_, delta) => {
    cloned.traverse((node) => {
      if (node instanceof Mesh && node.material instanceof MeshStandardMaterial) {
        node.material.emissiveIntensity = MathUtils.damp(node.material.emissiveIntensity, 0.08 + glow * 0.55, 8, delta)
      }
    })
  })

  return (
    <Center>
      <primitive object={cloned} rotation={[0.08, 0.42, 0.04]} />
    </Center>
  )
}

function Placeholder({ kind, glow }: { kind: StationConfig['kind']; glow: number }) {
  if (kind === 'drive') return <ImprobabilityDrive glow={glow} />
  if (kind === 'monolith') return <DeepThoughtMonolith glow={glow} />
  return (
    <mesh>
      <boxGeometry args={[0.55, 0.72, 0.08]} />
      <meshStandardMaterial color="#cbd5e1" metalness={0.7} roughness={0.25} emissive="#67e8f9" emissiveIntensity={glow * 0.4} />
    </mesh>
  )
}

export function ArtifactStation({
  station,
  index,
  mobile,
  position,
  scale,
  calloutSide,
}: {
  station: StationConfig
  index: number
  mobile: boolean
  position: [number, number, number]
  scale: number
  calloutSide: 'left' | 'right' | 'below'
}) {
  const group = useRef<Group>(null)
  const callout = useRef<HTMLDivElement>(null)
  const spin = useRef({ x: 0.08, y: station.kind === 'monolith' ? -0.18 : 0.28, vx: 0, vy: 0 })
  const drag = useRef({ active: false, x: 0, y: 0, moved: 0 })
  const [hovered, setHovered] = useState(false)

  useFrame((state, delta) => {
    if (!group.current) return
    const opacity = sampleChoreography(experience.progress, mobile).stationOpacity[index]
    group.current.visible = opacity > 0.03
    if (callout.current) callout.current.style.opacity = String(opacity)

    if (!drag.current.active) {
      const hoverSpin = hovered && !experience.reducedMotion ? 1.05 : 0
      spin.current.vy = MathUtils.damp(spin.current.vy, hoverSpin, hovered ? 3.2 : 2.4, delta)
      spin.current.vx = MathUtils.damp(spin.current.vx, 0, 2.4, delta)
    }
    spin.current.y += spin.current.vy * delta
    spin.current.x += spin.current.vx * delta

    const follow = experience.pointerActive ? 1 : 0
    const sway = experience.reducedMotion ? 0 : Math.sin(state.clock.elapsedTime * 0.7 + index) * 0.12
    const settled = Math.abs(spin.current.vy) < 0.08 && Math.abs(spin.current.vx) < 0.08
    if (!drag.current.active && !hovered && settled) {
      const restY = station.kind === 'monolith' ? -0.18 : 0.28
      spin.current.y = MathUtils.damp(spin.current.y, restY, 1.1, delta)
      spin.current.x = MathUtils.damp(spin.current.x, 0.08, 1.1, delta)
    }
    const tiltX = experience.pointer.y * (hovered ? -0.38 : -0.2) * follow
    const tiltY = experience.pointer.x * (hovered ? 0.48 : 0.28) * follow
    group.current.rotation.x = MathUtils.damp(group.current.rotation.x, spin.current.x + tiltX, 7, delta)
    group.current.rotation.y = MathUtils.damp(group.current.rotation.y, spin.current.y + sway + tiltY, 7, delta)

    const targetScale = scale * (0.82 + opacity * 0.18) * (hovered ? 1.07 : 1)
    const next = MathUtils.damp(group.current.scale.x || 0.001, targetScale, 7, delta)
    group.current.scale.setScalar(next)
    group.current.position.y = Math.sin(state.clock.elapsedTime * 0.9 + position[0]) * 0.045
  })

  const capture = (event: ThreeEvent<PointerEvent>) => {
    const node = event.nativeEvent.target
    if (node instanceof HTMLElement) node.setPointerCapture(event.pointerId)
  }

  const release = (event: ThreeEvent<PointerEvent>) => {
    const node = event.nativeEvent.target
    if (node instanceof HTMLElement && node.hasPointerCapture(event.pointerId)) {
      node.releasePointerCapture(event.pointerId)
    }
  }

  const endDrag = (event: ThreeEvent<PointerEvent>) => {
    if (drag.current.active && drag.current.moved < 6) {
      spin.current.vy += 6.8
    }
    drag.current.active = false
    release(event)
    document.body.style.cursor = hovered ? 'grab' : ''
  }

  const onPointerDown = (event: ThreeEvent<PointerEvent>) => {
    event.stopPropagation()
    drag.current = { active: true, x: event.clientX, y: event.clientY, moved: 0 }
    capture(event)
    document.body.style.cursor = 'grabbing'
  }

  const onPointerMove = (event: ThreeEvent<PointerEvent>) => {
    if (!drag.current.active) return
    const dx = event.clientX - drag.current.x
    const dy = event.clientY - drag.current.y
    drag.current.moved += Math.abs(dx) + Math.abs(dy)
    drag.current.x = event.clientX
    drag.current.y = event.clientY
    spin.current.y += dx * 0.012
    spin.current.x += dy * 0.01
    spin.current.vy = dx * 0.09
    spin.current.vx = dy * 0.07
  }

  const glow = hovered ? 1 : 0
  const artifact = station.url ? (
    <StationBoundary fallback={<Placeholder kind={station.kind} glow={glow} />}>
      <Suspense fallback={<Placeholder kind={station.kind} glow={glow} />}>
        <GltfArtifact url={station.url} glow={glow} />
      </Suspense>
    </StationBoundary>
  ) : (
    <Placeholder kind={station.kind} glow={glow} />
  )

  const sideReach = mobile ? 0.52 : 1.05
  const belowReach = mobile ? 0.46 : 0.78
  const calloutPosition: [number, number, number] =
    calloutSide === 'below' ? [0, -belowReach, 0] : calloutSide === 'left' ? [-sideReach, 0.12, 0] : [sideReach, 0.12, 0]

  return (
    <group position={position}>
      <group
        ref={group}
        onPointerOver={(event) => {
          event.stopPropagation()
          setHovered(true)
          document.body.style.cursor = 'grab'
        }}
        onPointerOut={() => {
          if (!drag.current.active) {
            setHovered(false)
            document.body.style.cursor = ''
          }
        }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
      >
        {artifact}
        <mesh>
          <sphereGeometry args={[0.78, 12, 12]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>
        <pointLight color="#67e8f9" intensity={hovered ? 1.8 : 0.18} distance={2.6} />
      </group>
      <Html position={calloutPosition} center style={{ pointerEvents: 'none' }} zIndexRange={[20, 0]}>
        <div ref={callout} className={`artifact-callout ${calloutSide}`}>
          <strong>{station.kicker}</strong>
          <span>{station.body}</span>
        </div>
      </Html>
    </group>
  )
}

useGLTF.preload('/models/hitchhiker-guide-slate.glb')
