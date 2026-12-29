import { Center, Html, useGLTF } from '@react-three/drei'
import { useFrame, type ThreeEvent } from '@react-three/fiber'
import { Component, Suspense, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import {
  Box3,
  Color,
  Group,
  MathUtils,
  Mesh,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  Vector3,
} from 'three'
import { ARTIFACT_LAZY_PROGRESS } from '../lib/assets'
import { sampleChoreography } from '../lib/choreography'
import type { StationConfig } from '../lib/stations'
import { experience } from '../state/experience'
import { BabelFishCapsule, DontPanicEmblem, HeartOfGoldShip, ImprobabilityDrive, SubEthaBeacon } from './placeholders'

class StationBoundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children
  }
}

function isLitMaterial(material: unknown): material is MeshStandardMaterial {
  return material instanceof MeshStandardMaterial || material instanceof MeshPhysicalMaterial
}

function boostGlow(material: MeshStandardMaterial, glow: StationConfig['glow']) {
  if (glow === 'teal') {
    const color = material.color
    const teal = color.g > 0.35 && color.b > 0.35 && color.r < 0.55
    if (teal || material.emissive.getHex() !== 0) {
      material.emissive = new Color('#2dd4bf')
      material.emissiveIntensity = Math.max(material.emissiveIntensity, 1.35)
    }
  }
  if (glow === 'engine') {
    material.emissiveIntensity = Math.max(material.emissiveIntensity, 0.15)
  }
}

function GltfArtifact({
  url,
  glow,
  fit,
  envMapIntensity,
  present,
  stationGlow,
}: {
  url: string
  glow: number
  fit: number
  envMapIntensity: number
  present: [number, number, number]
  stationGlow: StationConfig['glow']
}) {
  const { scene } = useGLTF(url)
  const cloned = useMemo(() => {
    const next = scene.clone(true)
    const box = new Box3().setFromObject(next)
    const size = box.getSize(new Vector3())
    const maxDim = Math.max(size.x, size.y, size.z, 0.001)
    next.scale.setScalar(fit / maxDim)
    next.traverse((node) => {
      if (!(node instanceof Mesh)) return
      const material = node.material
      if (isLitMaterial(material)) {
        const lit = material.clone()
        lit.envMapIntensity = envMapIntensity
        boostGlow(lit, stationGlow)
        node.material = lit
      }
      node.castShadow = true
      node.receiveShadow = true
    })
    return next
  }, [scene, fit, envMapIntensity, stationGlow])

  useFrame((_, delta) => {
    cloned.traverse((node) => {
      if (node instanceof Mesh && isLitMaterial(node.material)) {
        node.material.envMapIntensity = MathUtils.damp(
          node.material.envMapIntensity,
          envMapIntensity + glow * 0.55,
          8,
          delta,
        )
      }
    })
  })

  return (
    <Center>
      <primitive object={cloned} rotation={present} />
    </Center>
  )
}

function Placeholder({ kind, glow }: { kind: StationConfig['kind']; glow: number }) {
  if (kind === 'drive') return <ImprobabilityDrive glow={glow} />
  if (kind === 'babel') return <BabelFishCapsule glow={glow} />
  if (kind === 'beacon') return <SubEthaBeacon glow={glow} />
  if (kind === 'panic') return <DontPanicEmblem glow={glow} />
  if (kind === 'gold') return <HeartOfGoldShip glow={glow} />
  return (
    <mesh>
      <boxGeometry args={[0.55, 0.72, 0.08]} />
      <meshStandardMaterial color="#e2e8f0" metalness={0.55} roughness={0.28} emissive="#67e8f9" emissiveIntensity={glow * 0.35} />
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
  calloutReach,
}: {
  station: StationConfig
  index: number
  mobile: boolean
  position: [number, number, number]
  scale: number
  calloutSide: 'left' | 'right' | 'below' | 'above'
  calloutReach?: number
}) {
  const group = useRef<Group>(null)
  const callout = useRef<HTMLDivElement>(null)
  const restY = station.restY ?? 0.28
  const spin = useRef({ x: 0.08, y: restY, vx: 0, vy: 0 })
  const drag = useRef({
    active: false,
    pending: false,
    pointerId: -1,
    x: 0,
    y: 0,
    moved: 0,
    axis: 'none' as 'none' | 'x' | 'y',
  })
  const [hovered, setHovered] = useState(false)
  const [armed, setArmed] = useState(() => experience.progress >= ARTIFACT_LAZY_PROGRESS)

  useFrame((state, delta) => {
    if (!armed && experience.progress >= ARTIFACT_LAZY_PROGRESS) setArmed(true)
    if (!group.current) return
    const shot = sampleChoreography(experience.progress, mobile)
    const opacity = shot.stationOpacity[index] ?? 0
    const depth = shot.stationDepth[index] ?? 0
    group.current.visible = opacity > 0.03
    if (callout.current) {
      callout.current.style.opacity = String(opacity > 0.72 ? opacity : 0)
      callout.current.style.transform = `translateY(${(1 - opacity) * 12}px)`
    }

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
      spin.current.y = MathUtils.damp(spin.current.y, restY, 1.1, delta)
      spin.current.x = MathUtils.damp(spin.current.x, 0.08, 1.1, delta)
    }
    const tiltX = experience.pointer.y * (hovered ? -0.38 : -0.2) * follow
    const tiltY = experience.pointer.x * (hovered ? 0.48 : 0.28) * follow
    group.current.rotation.x = MathUtils.damp(group.current.rotation.x, spin.current.x + tiltX, 7, delta)
    group.current.rotation.y = MathUtils.damp(group.current.rotation.y, spin.current.y + sway + tiltY, 7, delta)

    const targetScale = scale * (0.72 + opacity * 0.28) * (hovered ? 1.07 : 1)
    const next = MathUtils.damp(group.current.scale.x || 0.001, targetScale, 7, delta)
    group.current.scale.setScalar(next)
    group.current.position.z = MathUtils.damp(group.current.position.z, -depth * 0.85, 6, delta)
    group.current.position.y = Math.sin(state.clock.elapsedTime * 0.9 + position[0]) * 0.045
  })

  const clearDrag = () => {
    drag.current.active = false
    drag.current.pending = false
    drag.current.axis = 'none'
    drag.current.pointerId = -1
    experience.inspecting = false
    document.body.style.cursor = hovered ? 'grab' : ''
  }

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        drag.current.active = false
        drag.current.pending = false
        drag.current.axis = 'none'
        drag.current.pointerId = -1
        experience.inspecting = false
        document.body.style.cursor = ''
        if (station.id === 'drive') {
          spin.current.x = 0.08
          spin.current.y = restY
          spin.current.vx = 0
          spin.current.vy = 0
        }
        return
      }
      const shot = sampleChoreography(experience.progress, mobile)
      if ((shot.stationOpacity[index] ?? 0) < 0.45) return
      if (event.key === 'ArrowLeft') {
        event.preventDefault()
        spin.current.y -= 0.18
        spin.current.vy = -1.4
      } else if (event.key === 'ArrowRight') {
        event.preventDefault()
        spin.current.y += 0.18
        spin.current.vy = 1.4
      } else if (event.key === 'r' || event.key === 'R') {
        spin.current.x = 0.08
        spin.current.y = restY
        spin.current.vx = 0
        spin.current.vy = 0
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [index, mobile, restY, station.id])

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
    release(event)
    clearDrag()
  }

  const onPointerDown = (event: ThreeEvent<PointerEvent>) => {
    event.stopPropagation()
    drag.current = {
      active: false,
      pending: true,
      pointerId: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      moved: 0,
      axis: 'none',
    }
  }

  const onPointerMove = (event: ThreeEvent<PointerEvent>) => {
    if (!drag.current.pending && !drag.current.active) return
    const dx = event.clientX - drag.current.x
    const dy = event.clientY - drag.current.y
    drag.current.moved += Math.abs(dx) + Math.abs(dy)

    if (drag.current.pending && drag.current.axis === 'none') {
      if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) {
        drag.current.axis = 'y'
        drag.current.pending = false
        return
      }
      if (Math.abs(dx) > 10 && Math.abs(dx) >= Math.abs(dy)) {
        drag.current.axis = 'x'
        drag.current.pending = false
        drag.current.active = true
        experience.inspecting = true
        capture(event)
        document.body.style.cursor = 'grabbing'
      } else {
        return
      }
    }

    if (!drag.current.active || drag.current.axis !== 'x') return
    drag.current.x = event.clientX
    drag.current.y = event.clientY
    spin.current.y += dx * 0.012
    spin.current.vy = dx * 0.09
  }

  const glow = hovered ? 1 : 0
  const artifact =
    station.url && armed ? (
      <StationBoundary fallback={<Placeholder kind={station.kind} glow={glow} />}>
        <Suspense fallback={<Placeholder kind={station.kind} glow={glow} />}>
          <GltfArtifact
            url={station.url}
            glow={glow}
            fit={station.fit ?? 1.15}
            envMapIntensity={station.envMapIntensity ?? 1.35}
            present={station.present ?? [0.08, 0.28, 0.04]}
            stationGlow={station.glow}
          />
        </Suspense>
      </StationBoundary>
    ) : (
      <Placeholder kind={station.kind} glow={glow} />
    )

  const sideReach = calloutReach ?? (mobile ? 0.52 : 1.05)
  const belowReach = calloutReach ?? (mobile ? 0.46 : 0.78)
  const calloutPosition: [number, number, number] =
    calloutSide === 'below'
      ? [0, -belowReach, 0]
      : calloutSide === 'above'
        ? [0, belowReach, 0]
        : calloutSide === 'left'
          ? [-sideReach, 0.12, 0]
          : [sideReach, 0.12, 0]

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
        onLostPointerCapture={endDrag}
      >
        {artifact}
        <mesh>
          <sphereGeometry args={[0.82, 12, 12]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>
        {station.glow === 'teal' ? (
          <pointLight color="#2dd4bf" intensity={1.6 + glow * 1.4} distance={2.8} />
        ) : (
          <pointLight color="#67e8f9" intensity={hovered ? 1.8 : 0.18} distance={2.6} />
        )}
        {station.glow === 'engine' ? (
          <pointLight position={[0, -0.05, -0.55]} color="#f6d58a" intensity={1.8 + glow} distance={2.4} />
        ) : null}
        {station.keyLight ? (
          <>
            <directionalLight position={[1.4, 1.8, 2.2]} intensity={2.8} color="#ffffff" />
            <pointLight position={[0.6, 0.8, 1.4]} color="#f8fafc" intensity={2.6} distance={4.2} />
            <pointLight position={[-0.8, 0.2, 1.1]} color="#67e8f9" intensity={1.25} distance={3.4} />
          </>
        ) : null}
      </group>
      {station.id === 'drive' ? (
        <Html position={calloutPosition} center style={{ pointerEvents: 'none' }} zIndexRange={[20, 0]}>
          <div ref={callout} className={`artifact-callout ${calloutSide}`}>
            <span>Drag to rotate</span>
          </div>
        </Html>
      ) : null}
    </group>
  )
}
