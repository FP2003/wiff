import { Suspense, useMemo, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { ContactShadows, Environment, Float, Lightformer, PresentationControls, useGLTF } from '@react-three/drei'
import * as THREE from 'three'

function Model({ url }: { url: string }) {
  const { scene } = useGLTF(url)
  const obj = useMemo(() => {
    const c = scene.clone(true)
    const box = new THREE.Box3().setFromObject(c)
    const size = box.getSize(new THREE.Vector3())
    const k = 1.55 / Math.max(size.x, size.y, size.z)
    c.scale.setScalar(k)
    c.position.copy(box.getCenter(new THREE.Vector3()).multiplyScalar(-k))
    return c
  }, [scene])
  return <primitive object={obj} />
}

function Spinner({ children, paused }: { children: React.ReactNode; paused: boolean }) {
  const ref = useRef<THREE.Group>(null)
  useFrame((_, dt) => {
    if (ref.current && !paused) ref.current.rotation.y += dt * 0.35
  })
  return <group ref={ref}>{children}</group>
}

/** a real bottle model (public/models/<slug>.glb), lit like a neutral studio; drag to turn */
export default function Bottle3D({ slug, still }: { slug: string; still?: boolean }) {
  return (
    <Canvas
      dpr={[1, 2]}
      camera={{ position: [0, 0.1, 5.6], fov: 30 }}
      gl={{ alpha: true, antialias: true, toneMapping: THREE.ACESFilmicToneMapping }}
      // pan-y: vertical swipes still scroll the page on phones; sideways drags turn the bottle
      style={{ touchAction: 'pan-y' }}
      aria-label="3D bottle, drag to turn"
      role="img"
    >
      <ambientLight intensity={0.6} />
      <directionalLight position={[2, 4, 3]} intensity={1.4} />
      <Environment resolution={256} frames={1}>
        <Lightformer form="rect" intensity={5} position={[0, 4, 1]} rotation-x={Math.PI / 2} scale={[6, 3, 1]} />
        <Lightformer form="rect" intensity={4} position={[-3, 0.5, 1]} rotation-y={Math.PI / 2} scale={[1.2, 5, 1]} />
        <Lightformer form="rect" intensity={1.5} position={[3, 0.5, -1]} rotation-y={-Math.PI / 2} scale={[3, 5, 1]} />
        <Lightformer form="rect" intensity={2} position={[0, 0, 5]} scale={[8, 6, 1]} />
      </Environment>
      <PresentationControls global={false} cursor snap polar={[-0.25, 0.35]} azimuth={[-Math.PI, Math.PI]}>
        <Float speed={still ? 0 : 1.6} rotationIntensity={still ? 0 : 0.25} floatIntensity={still ? 0 : 0.5}>
          <Spinner paused={!!still}>
            <Suspense fallback={null}>
              <Model url={`/models/${slug}.glb`} />
            </Suspense>
          </Spinner>
        </Float>
      </PresentationControls>
      <ContactShadows position={[0, -1.05, 0]} opacity={0.3} blur={2.6} scale={5} far={2.2} color="#111111" />
    </Canvas>
  )
}
