/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useRef, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGLTF, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';

interface FlameState {
  mesh: THREE.Mesh;
  collider?: THREE.Mesh;
  material: THREE.MeshStandardMaterial;
  isLit: boolean;
  scale: number; // 0 to 1 scaling factor
  initialScale: THREE.Vector3;
}

interface CakeSceneProps {
  onAllFlamesExtinguished: () => void;
  relightTrigger: number;
  prefersReducedMotion: boolean;
  isDragging: boolean;
  setIsDragging: (dragging: boolean) => void;
  extinguishTrigger: number; // Incrementing this will blow out all candles
  isMobile?: boolean;
}

export default function CakeScene({
  onAllFlamesExtinguished,
  relightTrigger,
  prefersReducedMotion,
  isDragging,
  setIsDragging,
  extinguishTrigger,
  isMobile,
}: CakeSceneProps) {
  // Load model. Referenced via absolute public path
  const { scene } = useGLTF('/models/strawberry_cake.glb');
  const groupRef = useRef<THREE.Group>(null);
  
  // Track flame states locally via ref to avoid triggering React re-renders in useFrame loop
  const flameStatesRef = useRef<FlameState[]>([]);
  const hasTriggeredAllExtinguished = useRef(false);

  // Initialize flame states once the model loads
  useEffect(() => {
    // 1. Calculate bounding box to automatically scale and center the model
    const box = new THREE.Box3().setFromObject(scene);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    
    // Normalize scale: make the cake's largest dimension equal to 3.5 units
    const maxDim = Math.max(size.x, size.y, size.z);
    const targetSize = 3.5;
    const computedScale = targetSize / (maxDim || 1);
    
    // Scale the scene
    scene.scale.setScalar(computedScale);
    
    // Center the model horizontally, and place its bottom at y = -1.0
    // (So it sits right on top of the contact shadows at y = -1.0)
    const targetFloorY = -1.0;
    scene.position.set(
      -center.x * computedScale,
      targetFloorY - box.min.y * computedScale,
      -center.z * computedScale
    );

    const flames: FlameState[] = [];
    
    scene.traverse((node) => {
      if (node instanceof THREE.Mesh && node.material) {
        const materials = Array.isArray(node.material) ? node.material : [node.material];
        
        materials.forEach((mat) => {
          // Flame detection relies on this specific model's material name: "orange_fire"
          if (mat.name === 'orange_fire') {
            // Clone material so we can adjust opacity/emission independently per flame
            const clonedMat = mat.clone() as THREE.MeshStandardMaterial;
            clonedMat.transparent = true;
            clonedMat.opacity = 1.0;
            
            // Boost emission for a realistic glowing effect
            clonedMat.emissive = new THREE.Color('#ff6a00');
            clonedMat.emissiveIntensity = 3.0;
            
            node.material = clonedMat;

            // Create invisible collider sphere for easier tap targets on mobile
            const colliderGeo = new THREE.SphereGeometry(0.35);
            const colliderMat = new THREE.MeshBasicMaterial({
              transparent: true,
              opacity: 0.0,
              depthWrite: false
            });
            const colliderMesh = new THREE.Mesh(colliderGeo, colliderMat);
            colliderMesh.position.copy(node.position);
            
            node.parent?.add(colliderMesh);
            
            flames.push({
              mesh: node,
              collider: colliderMesh,
              material: clonedMat,
              isLit: true,
              scale: 1.0,
              initialScale: node.scale.clone(),
            });
          }
        });
      }
    });

    flameStatesRef.current = flames;
    hasTriggeredAllExtinguished.current = false;

    // Cleanup: Dispose geometries/materials to avoid WebGL memory leaks
    return () => {
      flames.forEach((f) => {
        f.material.dispose();
        if (f.collider) {
          f.collider.geometry.dispose();
          if (Array.isArray(f.collider.material)) {
            f.collider.material.forEach((m) => m.dispose());
          } else {
            f.collider.material.dispose();
          }
          f.collider.parent?.remove(f.collider);
        }
      });
      
      scene.traverse((node) => {
        if (node instanceof THREE.Mesh) {
          if (node.geometry) node.geometry.dispose();
          if (node.material) {
            if (Array.isArray(node.material)) {
              node.material.forEach((m) => m.dispose());
            } else {
              node.material.dispose();
            }
          }
        }
      });
      
      // Clear Drei GLTF cache to ensure fresh assets if remounted later
      useGLTF.clear('/models/strawberry_cake.glb');
    };
  }, [scene]);

  // Handle relight request from parent
  useEffect(() => {
    if (relightTrigger > 0) {
      flameStatesRef.current.forEach((flame) => {
        flame.isLit = true;
        flame.scale = 1.0;
        flame.mesh.visible = true;
        flame.material.opacity = 1.0;
        flame.mesh.scale.copy(flame.initialScale);
      });
      hasTriggeredAllExtinguished.current = false;
    }
  }, [relightTrigger]);

  // Handle bulk extinguish (e.g. from mic blow)
  useEffect(() => {
    if (extinguishTrigger > 0) {
      flameStatesRef.current.forEach((flame) => {
        if (flame.isLit) {
          flame.isLit = false;
        }
      });
      
      if (!hasTriggeredAllExtinguished.current) {
        hasTriggeredAllExtinguished.current = true;
        onAllFlamesExtinguished();
      }
    }
  }, [extinguishTrigger, onAllFlamesExtinguished]);

  // Extinguish a single clicked flame
  const extinguishSingleFlame = (flame: FlameState) => {
    if (!flame.isLit) return;
    flame.isLit = false;
    
    // Check if all flames are now extinguished
    const allOut = flameStatesRef.current.every((f) => !f.isLit);
    if (allOut && !hasTriggeredAllExtinguished.current) {
      hasTriggeredAllExtinguished.current = true;
      onAllFlamesExtinguished();
    }
  };

  // R3F onClick hit-detection
  const handlePointerDown = (e: any) => {
    e.stopPropagation();
    const clickedMesh = e.object;
    
    // Check if clicked mesh matches any tracked flame mesh or its collider
    const flame = flameStatesRef.current.find((f) => f.mesh === clickedMesh || f.collider === clickedMesh);
    if (flame && flame.isLit) {
      extinguishSingleFlame(flame);
    }
  };

  // R3F Animation loop
  useFrame((state, delta) => {
    const time = state.clock.getElapsedTime();

    // 1. Idle rotation: drive gentle rotation of the cake group itself
    if (groupRef.current && !prefersReducedMotion && !isDragging) {
      groupRef.current.rotation.y += delta * 0.15;
    }

    // 2. Animate flame meshes
    flameStatesRef.current.forEach((flame, idx) => {
      const { mesh, material, isLit, initialScale } = flame;

      if (isLit) {
        if (!prefersReducedMotion) {
          // Gentle flickering using layered sine waves
          const flicker = 1.0 + 
            Math.sin(time * 25.0 + idx * 13.0) * 0.08 + 
            Math.cos(time * 12.0 + idx * 7.0) * 0.04;
          
          mesh.scale.copy(initialScale).multiplyScalar(flicker);
          material.emissiveIntensity = 3.0 + Math.sin(time * 30.0 + idx * 17.0) * 0.7;
        } else {
          // prefers-reduced-motion: keep flames completely static but lit
          mesh.scale.copy(initialScale);
          material.emissiveIntensity = 3.0;
        }
      } else {
        // Blown out: animate scale down to 0 and fade out opacity
        if (flame.scale > 0) {
          flame.scale = Math.max(0, flame.scale - delta * 4.5); // ~220ms transition
          material.opacity = flame.scale;
          mesh.scale.copy(initialScale).multiplyScalar(flame.scale);
          
          if (flame.scale === 0) {
            mesh.visible = false;
          }
        }
      }
    });
  });

  return (
    <group ref={groupRef} dispose={null}>
      {/* Key Directional Light to cast soft shadows */}
      <directionalLight 
        position={[5, 8, 5]} 
        intensity={2.2} 
        castShadow
        shadow-mapSize={isMobile ? [256, 256] : [1024, 1024]}
        shadow-bias={-0.0001}
      />
      
      {/* Load and render model. Attaches our mouse click/tap handler. */}
      <primitive 
        object={scene} 
        onPointerDown={handlePointerDown}
      />

      {/* Clamp polar angle to keep the cake right side up. Slow auto-rotate when not dragging. */}
      <OrbitControls
        enablePan={false}
        enableZoom={false}
        maxPolarAngle={Math.PI / 2 - 0.08} // Don't let camera go below floor level
        minPolarAngle={0.2}               // Don't let camera go completely vertical
        autoRotate={!prefersReducedMotion && !isDragging}
        autoRotateSpeed={0.8}
        onStart={() => setIsDragging(true)}
        onEnd={() => setIsDragging(false)}
        touches={{ ONE: THREE.TOUCH.ROTATE, TWO: THREE.TOUCH.DOLLY_PAN }}
      />
    </group>
  );
}

// Preload removed to allow lazy loading when scrolled into view
