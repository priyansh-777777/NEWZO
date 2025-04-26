"use client"

import { useRef, useEffect } from "react"
import * as THREE from "three"
import { useTheme } from "next-themes"

export function FuturisticBackground() {
  const containerRef = useRef<HTMLDivElement>(null)
  const { theme } = useTheme()

  useEffect(() => {
    if (!containerRef.current) return

    // Setup
    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000)
    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true })

    renderer.setSize(window.innerWidth, window.innerHeight)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    containerRef.current.appendChild(renderer.domElement)

    // Colors based on theme - always dark for futuristic look
    const primaryColor = 0x9333ea // purple-600
    const secondaryColor = 0x4c1d95 // purple-900

    // Create grid
    const gridHelper = new THREE.GridHelper(100, 100, 0x000000, 0x111111)
    gridHelper.position.y = -5
    scene.add(gridHelper)

    // Create particles
    const particlesGeometry = new THREE.BufferGeometry()
    const particlesCount = 1500

    const posArray = new Float32Array(particlesCount * 3)
    const scaleArray = new Float32Array(particlesCount)
    const colorArray = new Float32Array(particlesCount * 3)

    // Fill the arrays with random positions, scales, and colors
    for (let i = 0; i < particlesCount * 3; i += 3) {
      // Position in a sphere
      const radius = 15 + Math.random() * 15
      const theta = Math.random() * Math.PI * 2
      const phi = Math.random() * Math.PI

      posArray[i] = radius * Math.sin(phi) * Math.cos(theta)
      posArray[i + 1] = radius * Math.sin(phi) * Math.sin(theta)
      posArray[i + 2] = radius * Math.cos(phi)

      // Random scale for each particle
      scaleArray[i / 3] = Math.random() * 2

      // Random color between primary and secondary
      const mixFactor = Math.random()
      const color = new THREE.Color(primaryColor).lerp(new THREE.Color(secondaryColor), mixFactor)
      colorArray[i] = color.r
      colorArray[i + 1] = color.g
      colorArray[i + 2] = color.b
    }

    particlesGeometry.setAttribute("position", new THREE.BufferAttribute(posArray, 3))
    particlesGeometry.setAttribute("scale", new THREE.BufferAttribute(scaleArray, 1))
    particlesGeometry.setAttribute("color", new THREE.BufferAttribute(colorArray, 3))

    // Create material
    const particlesMaterial = new THREE.PointsMaterial({
      size: 0.05,
      sizeAttenuation: true,
      vertexColors: true,
      transparent: true,
      opacity: 0.8,
      blending: THREE.AdditiveBlending,
    })

    // Create mesh
    const particlesMesh = new THREE.Points(particlesGeometry, particlesMaterial)
    scene.add(particlesMesh)

    // Add some light
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.2)
    scene.add(ambientLight)

    const pointLight = new THREE.PointLight(primaryColor, 0.8)
    pointLight.position.set(2, 3, 4)
    scene.add(pointLight)

    // Create a second point light for dynamic effect
    const pointLight2 = new THREE.PointLight(secondaryColor, 0.6)
    pointLight2.position.set(-3, 2, -4)
    scene.add(pointLight2)

    // Position camera
    camera.position.z = 30

    // Mouse movement effect
    let mouseX = 0
    let mouseY = 0
    let targetX = 0
    let targetY = 0

    const windowHalfX = window.innerWidth / 2
    const windowHalfY = window.innerHeight / 2

    const onDocumentMouseMove = (event: MouseEvent) => {
      mouseX = event.clientX - windowHalfX
      mouseY = event.clientY - windowHalfY
    }

    const onDocumentTouchStart = (event: TouchEvent) => {
      if (event.touches.length === 1) {
        mouseX = event.touches[0].pageX - windowHalfX
        mouseY = event.touches[0].pageY - windowHalfY
      }
    }

    const onDocumentTouchMove = (event: TouchEvent) => {
      if (event.touches.length === 1) {
        mouseX = event.touches[0].pageX - windowHalfX
        mouseY = event.touches[0].pageY - windowHalfY
      }
    }

    document.addEventListener("mousemove", onDocumentMouseMove)
    document.addEventListener("touchstart", onDocumentTouchStart)
    document.addEventListener("touchmove", onDocumentTouchMove)

    // Handle window resize
    const handleResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight
      camera.updateProjectionMatrix()
      renderer.setSize(window.innerWidth, window.innerHeight)
    }

    window.addEventListener("resize", handleResize)

    // Animation loop
    const clock = new THREE.Clock()

    const animate = () => {
      const elapsedTime = clock.getElapsedTime()

      // Smooth follow for mouse movement
      targetX = mouseX * 0.001
      targetY = mouseY * 0.001

      particlesMesh.rotation.y += 0.01 * (targetX - particlesMesh.rotation.y)
      particlesMesh.rotation.x += 0.01 * (targetY - particlesMesh.rotation.x)

      // Gentle wave motion
      particlesMesh.position.y = Math.sin(elapsedTime * 0.3) * 0.5

      // Animate point lights
      pointLight.position.x = Math.sin(elapsedTime * 0.5) * 5
      pointLight.position.z = Math.cos(elapsedTime * 0.5) * 5

      pointLight2.position.x = Math.sin(elapsedTime * 0.3 + Math.PI) * 7
      pointLight2.position.z = Math.cos(elapsedTime * 0.3 + Math.PI) * 7

      // Render
      renderer.render(scene, camera)

      // Call animate again on the next frame
      requestAnimationFrame(animate)
    }

    animate()

    // Cleanup
    return () => {
      if (containerRef.current) {
        containerRef.current.removeChild(renderer.domElement)
      }
      window.removeEventListener("resize", handleResize)
      document.removeEventListener("mousemove", onDocumentMouseMove)
      document.removeEventListener("touchstart", onDocumentTouchStart)
      document.removeEventListener("touchmove", onDocumentTouchMove)
    }
  }, [theme])

  return <div ref={containerRef} className="fixed inset-0 -z-10" />
}
