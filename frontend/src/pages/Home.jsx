import { useEffect, useRef } from "react";
import { Link, Navigate } from "react-router-dom";
import * as THREE from "three";
import { useAuth } from "../context/AuthContext.jsx";

/* ─────────────────────────────────────────────────────────────
   3D SCENE HELPERS
───────────────────────────────────────────────────────────── */
function buildScene(canvas) {
  const W = canvas.clientWidth, H = canvas.clientHeight;

  /* Renderer */
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(W, H);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;

  /* Camera */
  const camera = new THREE.PerspectiveCamera(45, W / H, 0.1, 100);
  camera.position.set(0, 1.5, 7);

  /* Scene + fog */
  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0x0a0e1a, 10, 30);

  /* ── Lighting ── */
  scene.add(new THREE.AmbientLight(0x1a2040, 3));

  const sun = new THREE.DirectionalLight(0x4f8ef7, 6);
  sun.position.set(5, 8, 3);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  scene.add(sun);

  const fill = new THREE.PointLight(0x6366f1, 4, 20);
  fill.position.set(-4, 2, 2);
  scene.add(fill);

  const rim = new THREE.PointLight(0x38bdf8, 3, 15);
  rim.position.set(3, -1, -2);
  scene.add(rim);

  /* ── Floor plane ── */
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(30, 30),
    new THREE.MeshStandardMaterial({ color: 0x0d1b2a, roughness: 0.9, metalness: 0.1 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -2.2;
  floor.receiveShadow = true;
  scene.add(floor);

  /* ── Grid on floor ── */
  const grid = new THREE.GridHelper(30, 30, 0x1e3a5f, 0x1e3a5f);
  grid.position.y = -2.19;
  scene.add(grid);

  /* ── Floating dashboard card (central hero object) ── */
  const cardGroup = new THREE.Group();
  scene.add(cardGroup);

  // Card body
  const card = new THREE.Mesh(
    new THREE.BoxGeometry(3.6, 2.2, 0.12),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.3, metalness: 0.6 })
  );
  card.castShadow = true;
  cardGroup.add(card);

  // Glowing blue border strip (top edge)
  const strip = new THREE.Mesh(
    new THREE.BoxGeometry(3.6, 0.06, 0.14),
    new THREE.MeshStandardMaterial({ color: 0x3b82f6, emissive: 0x3b82f6, emissiveIntensity: 2, roughness: 0.1, metalness: 0.8 })
  );
  strip.position.y = 1.07;
  cardGroup.add(strip);

  // Mini bar chart bars on card
  const barColors = [0x3b82f6, 0x6366f1, 0x3b82f6, 0x22d3ee, 0x3b82f6, 0x6366f1];
  const barHeights = [0.5, 0.8, 0.4, 0.9, 0.6, 0.75];
  barHeights.forEach((h, i) => {
    const bar = new THREE.Mesh(
      new THREE.BoxGeometry(0.22, h, 0.06),
      new THREE.MeshStandardMaterial({ color: barColors[i], emissive: barColors[i], emissiveIntensity: 0.4, roughness: 0.2 })
    );
    bar.position.set(-1.2 + i * 0.46, -0.5 + h / 2, 0.1);
    cardGroup.add(bar);
  });

  // Pie arc (donut) on card — right side
  const pieGeom = new THREE.TorusGeometry(0.55, 0.18, 16, 60, Math.PI * 1.4);
  const pie1 = new THREE.Mesh(pieGeom, new THREE.MeshStandardMaterial({ color: 0x3b82f6, emissive: 0x3b82f6, emissiveIntensity: 0.5, roughness: 0.2 }));
  pie1.position.set(1.1, 0.0, 0.1);
  cardGroup.add(pie1);
  const pieGeom2 = new THREE.TorusGeometry(0.55, 0.18, 16, 60, Math.PI * 0.5);
  const pie2 = new THREE.Mesh(pieGeom2, new THREE.MeshStandardMaterial({ color: 0x22d3ee, emissive: 0x22d3ee, emissiveIntensity: 0.5, roughness: 0.2 }));
  pie2.position.set(1.1, 0.0, 0.1);
  pie2.rotation.z = Math.PI * 1.4;
  cardGroup.add(pie2);

  // Card shine overlay
  const shine = new THREE.Mesh(
    new THREE.BoxGeometry(3.6, 2.2, 0.01),
    new THREE.MeshStandardMaterial({ color: 0x3b82f6, transparent: true, opacity: 0.04, roughness: 0, metalness: 1 })
  );
  shine.position.z = 0.07;
  cardGroup.add(shine);

  cardGroup.position.set(0, 0.3, 0);
  cardGroup.rotation.x = -0.12;

  /* ── Orbiting coins / spheres ── */
  const orbitals = [];
  const orbitalData = [
    { r: 3.2, speed: 0.35, y: 0.3, size: 0.18, color: 0xfbbf24, emissive: 0xf59e0b },
    { r: 3.8, speed: -0.22, y: -0.6, size: 0.14, color: 0x34d399, emissive: 0x10b981 },
    { r: 2.8, speed: 0.55, y: 0.8, size: 0.12, color: 0xa78bfa, emissive: 0x7c3aed },
    { r: 4.2, speed: -0.18, y: 0.1, size: 0.20, color: 0xfbbf24, emissive: 0xf59e0b },
    { r: 3.4, speed: 0.42, y: -0.9, size: 0.10, color: 0x38bdf8, emissive: 0x0ea5e9 },
  ];
  orbitalData.forEach((od, i) => {
    const mesh = new THREE.Mesh(
      new THREE.SphereGeometry(od.size, 16, 16),
      new THREE.MeshStandardMaterial({ color: od.color, emissive: od.emissive, emissiveIntensity: 1.2, roughness: 0.1, metalness: 0.9 })
    );
    mesh.castShadow = true;
    scene.add(mesh);
    orbitals.push({ mesh, ...od, angle: (i / orbitalData.length) * Math.PI * 2 });
  });

  /* ── Floating mini stat cards ── */
  const statCards = [];
  const statPositions = [[-3.4, 1.2, 1.2], [3.4, 0.6, 0.8], [-3.0, -0.8, 0.4]];
  const statColors = [0x16a34a, 0xdc2626, 0x3b82f6];
  statPositions.forEach(([x, y, z], i) => {
    const g = new THREE.Group();
    const body = new THREE.Mesh(
      new THREE.BoxGeometry(1.2, 0.65, 0.08),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.3, metalness: 0.6 })
    );
    const accent = new THREE.Mesh(
      new THREE.BoxGeometry(1.2, 0.04, 0.1),
      new THREE.MeshStandardMaterial({ color: statColors[i], emissive: statColors[i], emissiveIntensity: 1.5 })
    );
    accent.position.y = 0.305;
    g.add(body, accent);
    g.position.set(x, y, z);
    g.rotation.y = i % 2 === 0 ? 0.3 : -0.3;
    scene.add(g);
    statCards.push({ group: g, baseY: y, phase: i * 1.2 });
  });

  /* ── Particle field (floating dots) ── */
  const particleCount = 120;
  const positions = new Float32Array(particleCount * 3);
  for (let i = 0; i < particleCount; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 16;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 10;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 10 - 2;
  }
  const particleGeom = new THREE.BufferGeometry();
  particleGeom.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  const particles = new THREE.Points(
    particleGeom,
    new THREE.PointsMaterial({ color: 0x3b82f6, size: 0.04, transparent: true, opacity: 0.6 })
  );
  scene.add(particles);

  /* ── Mouse parallax ── */
  let mouseX = 0, mouseY = 0;
  const onMouseMove = (e) => {
    mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
    mouseY = (e.clientY / window.innerHeight - 0.5) * 2;
  };
  window.addEventListener("mousemove", onMouseMove);

  /* ── Resize handler ── */
  const onResize = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  };
  window.addEventListener("resize", onResize);

  /* ── Animation loop ── */
  let rafId;
  const clock = new THREE.Clock();
  const animate = () => {
    rafId = requestAnimationFrame(animate);
    const t = clock.getElapsedTime();

    // Card breathe + mouse parallax
    cardGroup.rotation.y = mouseX * 0.18;
    cardGroup.rotation.x = -0.12 + mouseY * 0.08;
    cardGroup.position.y = 0.3 + Math.sin(t * 0.7) * 0.06;

    // Orbitals
    orbitals.forEach((o) => {
      o.angle += o.speed * 0.01;
      o.mesh.position.set(
        Math.cos(o.angle) * o.r,
        o.y + Math.sin(t * 0.8 + o.angle) * 0.2,
        Math.sin(o.angle) * o.r - 1
      );
      o.mesh.rotation.y += 0.02;
    });

    // Stat cards hover
    statCards.forEach((sc) => {
      sc.group.position.y = sc.baseY + Math.sin(t * 0.6 + sc.phase) * 0.12;
      sc.group.rotation.y += 0.003;
    });

    // Slow particle drift
    particles.rotation.y = t * 0.02;

    // Slow camera drift
    camera.position.x = mouseX * 0.4;
    camera.position.y = 1.5 - mouseY * 0.2;
    camera.lookAt(0, 0.3, 0);

    renderer.render(scene, camera);
  };
  animate();

  return () => {
    cancelAnimationFrame(rafId);
    window.removeEventListener("mousemove", onMouseMove);
    window.removeEventListener("resize", onResize);
    renderer.dispose();
  };
}

/* ─────────────────────────────────────────────────────────────
   COMPONENT
───────────────────────────────────────────────────────────── */
const Home = () => {
  const { user } = useAuth();
  const canvasRef = useRef(null);

  useEffect(() => {
    if (!canvasRef.current) return;
    const cleanup = buildScene(canvasRef.current);
    return cleanup;
  }, []);

  if (user) return <Navigate to="/dashboard" replace />;

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#050d1a] text-white">

      {/* ── 3D Canvas (full background) ── */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 h-full w-full"
        style={{ zIndex: 0 }}
      />

      {/* ── Dark gradient overlay so text is readable ── */}
      <div
        className="absolute inset-0"
        style={{
          zIndex: 1,
          background:
            "linear-gradient(to bottom, rgba(5,13,26,0.55) 0%, rgba(5,13,26,0.15) 40%, rgba(5,13,26,0.75) 85%, rgba(5,13,26,1) 100%)",
        }}
      />

      {/* ── All UI sits above canvas ── */}
      <div className="relative" style={{ zIndex: 2 }}>

        {/* Navbar */}
        <nav className="flex items-center justify-between px-6 py-5 sm:px-14">
          <div className="flex items-center gap-2.5">
            <div className="rounded-xl bg-blue-600 p-2 shadow-lg shadow-blue-600/40">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 12V7H5a2 2 0 0 1 0-4h14v4"/><path d="M3 5v14a2 2 0 0 0 2 2h16v-5"/><path d="M18 12a2 2 0 0 0 0 4h4v-4Z"/>
              </svg>
            </div>
            <span className="text-base font-bold tracking-tight">ExpenseTracker</span>
          </div>
          <div className="flex items-center gap-3">
            <Link
              to="/login"
              className="rounded-lg px-4 py-2 text-sm font-medium text-gray-300 transition hover:text-white"
            >
              Sign In
            </Link>
            <Link
              to="/register"
              className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-semibold text-white shadow-lg shadow-blue-600/30 transition hover:bg-blue-500"
            >
              Get Started
            </Link>
          </div>
        </nav>

        {/* Hero */}
        <section className="mx-auto flex min-h-[85vh] max-w-3xl flex-col items-center justify-center px-6 text-center">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-blue-500/30 bg-blue-500/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-blue-400 backdrop-blur">
            <span className="h-1.5 w-1.5 rounded-full bg-blue-400" />
            Smart Finance Dashboard
          </div>

          <h1 className="mb-5 text-5xl font-extrabold leading-tight tracking-tight sm:text-6xl">
            Your Money.{" "}
            <span
              style={{
                background: "linear-gradient(90deg, #3b82f6, #818cf8, #38bdf8)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
              }}
            >
              Visualized.
            </span>
          </h1>

          <p className="mb-10 max-w-lg text-base leading-relaxed text-gray-400">
            Track every rupee, spot spending patterns in real-time charts,
            set smart budgets, and export reports — all in one secure dashboard.
          </p>

          <div className="flex flex-col gap-3 sm:flex-row">
            <Link
              to="/register"
              className="rounded-xl bg-blue-600 px-8 py-3.5 text-sm font-bold text-white shadow-xl shadow-blue-600/30 transition hover:bg-blue-500 hover:shadow-blue-500/40"
            >
              Create Free Account →
            </Link>
            <Link
              to="/login"
              className="rounded-xl border border-white/10 bg-white/5 px-8 py-3.5 text-sm font-semibold text-gray-200 backdrop-blur transition hover:bg-white/10"
            >
              Sign In
            </Link>
          </div>
        </section>

        {/* Feature pills */}
        <section className="mx-auto max-w-5xl px-6 pb-20 sm:px-12">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {[
              { label: "Income Tracking", icon: "📈" },
              { label: "Expense Log", icon: "📉" },
              { label: "Analytics Charts", icon: "🥧" },
              { label: "Budget Alerts", icon: "🔔" },
              { label: "CSV Export", icon: "📥" },
              { label: "Dark Mode", icon: "🌙" },
            ].map(({ label, icon }) => (
              <div
                key={label}
                className="flex flex-col items-center gap-2 rounded-2xl border border-white/8 bg-white/4 px-3 py-4 text-center backdrop-blur transition hover:border-blue-500/40 hover:bg-blue-500/10"
              >
                <span className="text-2xl">{icon}</span>
                <span className="text-xs font-medium text-gray-300">{label}</span>
              </div>
            ))}
          </div>
        </section>

        {/* Footer */}
        <footer className="border-t border-white/8 py-5 text-center text-xs text-gray-600">
         . Track smater . Save better . Achieve your financial goals .
        </footer>
      </div>
    </div>
  );
};

export default Home;
