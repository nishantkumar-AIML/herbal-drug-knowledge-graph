import React, { useEffect, useRef, useState } from 'react';
import type { KGData, GraphNode } from '../../types/kg';
import * as THREE from 'three';
import {
  Network as NetworkIcon,
  Search,
  Filter,
  ZoomIn,
  ZoomOut,
  RefreshCw,
  Download,
  X,
  RotateCw,
  Sparkles,
  Eye
} from 'lucide-react';

interface KnowledgeGraphViewerProps {
  data: KGData;
}

interface Node3D {
  id: string;
  name: string;
  type: string;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  radius: number;
  mesh: THREE.Mesh;
  labelSprite: THREE.Sprite;
}

export const KnowledgeGraphViewer: React.FC<KnowledgeGraphViewerProps> = ({ data }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [selectedNodeType, setSelectedNodeType] = useState<string>('All');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [physicsEnabled, setPhysicsEnabled] = useState<boolean>(true);
  const [autoRotate, setAutoRotate] = useState<boolean>(true);
  const [selectedNodeDetails, setSelectedNodeDetails] = useState<GraphNode | null>(null);

  const NODE_COLORS: { [key: string]: { background: string; hex: number } } = {
    Herb: { background: '#10b981', hex: 0x10b981 },
    Compound: { background: '#06b6d4', hex: 0x06b6d4 },
    Drug: { background: '#a855f7', hex: 0xa855f7 },
    CYPEnzyme: { background: '#f59e0b', hex: 0xf59e0b },
    Transporter: { background: '#8b5cf6', hex: 0x8b5cf6 },
    Target: { background: '#f43f5e', hex: 0xf43f5e },
    Reference: { background: '#6366f1', hex: 0x6366f1 },
  };

  // Filter nodes & edges
  const filteredNodesData = data.graph.nodes.filter((n) => {
    const matchesType = selectedNodeType === 'All' || n.type === selectedNodeType;
    const matchesSearch = !searchTerm.trim() || n.name.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesType && matchesSearch;
  });

  const validIds = new Set(filteredNodesData.map((n) => n.id));
  const filteredEdgesData = data.graph.edges.filter(
    (e) => validIds.has(e.source) && validIds.has(e.target)
  );

  // 3D Canvas Reference
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const nodes3DRef = useRef<Node3D[]>([]);
  const linesMeshRef = useRef<THREE.LineSegments | null>(null);

  // Orbit controls state
  const orbitState = useRef({
    radius: 500,
    theta: Math.PI / 4,
    phi: Math.PI / 3,
    target: new THREE.Vector3(0, 0, 0),
    isDragging: false,
    previousMousePosition: { x: 0, y: 0 }
  });

  // Helper to create 3D text sprite
  const createTextSprite = (text: string, colorStr: string) => {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 64;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = colorStr;
      ctx.font = 'Bold 22px system-ui';
      ctx.textAlign = 'center';
      ctx.shadowColor = 'rgba(0,0,0,0.8)';
      ctx.shadowBlur = 4;
      ctx.fillText(text.length > 18 ? text.substring(0, 16) + '...' : text, 128, 40);
    }
    const texture = new THREE.CanvasTexture(canvas);
    const spriteMaterial = new THREE.SpriteMaterial({ map: texture, transparent: true });
    const sprite = new THREE.Sprite(spriteMaterial);
    sprite.scale.set(60, 15, 1);
    return sprite;
  };

  useEffect(() => {
    if (!containerRef.current) return;
    const container = containerRef.current;
    const width = container.clientWidth || 900;
    const height = container.clientHeight || 550;

    // 1. THREE Scene & Camera Setup
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x020617); // Dark slate background
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(60, width / height, 1, 3000);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    rendererRef.current = renderer;

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // 2. Lighting Setup
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.8);
    scene.add(ambientLight);

    const dirLight1 = new THREE.DirectionalLight(0x10b981, 1.2);
    dirLight1.position.set(300, 400, 300);
    scene.add(dirLight1);

    const dirLight2 = new THREE.DirectionalLight(0xa855f7, 1);
    dirLight2.position.set(-300, -200, -300);
    scene.add(dirLight2);

    const pointLight = new THREE.PointLight(0xffffff, 1.5, 1000);
    pointLight.position.set(0, 0, 0);
    scene.add(pointLight);

    // 3. Create 3D Nodes (Spheres + Sprites)
    const nodes3D: Node3D[] = [];
    const sphereGeoMap: { [key: string]: THREE.SphereGeometry } = {
      Herb: new THREE.SphereGeometry(14, 24, 24),
      Drug: new THREE.SphereGeometry(12, 24, 24),
      Compound: new THREE.SphereGeometry(9, 20, 20),
      CYPEnzyme: new THREE.SphereGeometry(10, 20, 20),
      Transporter: new THREE.SphereGeometry(10, 20, 20),
      Target: new THREE.SphereGeometry(10, 20, 20),
      Reference: new THREE.SphereGeometry(8, 16, 16),
    };

    filteredNodesData.forEach((n, i) => {
      // Distribute in a 3D sphere layout
      const u = Math.random();
      const v = Math.random();
      const theta = u * 2.0 * Math.PI;
      const phi = Math.acos(2.0 * v - 1.0);
      const r = 200 + Math.random() * 120;

      const x = r * Math.sin(phi) * Math.cos(theta);
      const y = r * Math.sin(phi) * Math.sin(theta);
      const z = r * Math.cos(phi);

      const colorInfo = NODE_COLORS[n.type] || { background: '#10b981', hex: 0x10b981 };
      const geo = sphereGeoMap[n.type] || sphereGeoMap['Compound'];

      const mat = new THREE.MeshStandardMaterial({
        color: colorInfo.hex,
        roughness: 0.2,
        metalness: 0.3,
        emissive: colorInfo.hex,
        emissiveIntensity: 0.25
      });

      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(x, y, z);
      mesh.userData = { id: n.id, name: n.name, type: n.type };
      scene.add(mesh);

      const labelSprite = createTextSprite(n.name, colorInfo.background);
      labelSprite.position.set(x, y - (n.type === 'Herb' ? 22 : 16), z);
      scene.add(labelSprite);

      nodes3D.push({
        id: n.id,
        name: n.name,
        type: n.type,
        x,
        y,
        z,
        vx: 0,
        vy: 0,
        vz: 0,
        radius: n.type === 'Herb' ? 14 : 9,
        mesh,
        labelSprite
      });
    });

    nodes3DRef.current = nodes3D;

    // 4. Create 3D Edge Lines
    const linePositions = new Float32Array(filteredEdgesData.length * 6);
    const lineGeo = new THREE.BufferGeometry();
    lineGeo.setAttribute('position', new THREE.BufferAttribute(linePositions, 3));

    const lineMat = new THREE.LineBasicMaterial({
      color: 0x475569,
      transparent: true,
      opacity: 0.35,
      linewidth: 1
    });

    const linesMesh = new THREE.LineSegments(lineGeo, lineMat);
    scene.add(linesMesh);
    linesMeshRef.current = linesMesh;

    // 5. Physics & Animation Loop
    let animId: number;
    const nodeMap = new Map(nodes3D.map((n) => [n.id, n]));

    const animate = () => {
      // Auto Orbit Rotation
      if (autoRotate && !orbitState.current.isDragging) {
        orbitState.current.theta += 0.0025;
      }

      // Update Camera Position from Orbit Spherical Coordinates
      const o = orbitState.current;
      camera.position.x = o.target.x + o.radius * Math.sin(o.phi) * Math.cos(o.theta);
      camera.position.y = o.target.y + o.radius * Math.cos(o.phi);
      camera.position.z = o.target.z + o.radius * Math.sin(o.phi) * Math.sin(o.theta);
      camera.lookAt(o.target);

      // 3D Physics Simulation
      if (physicsEnabled) {
        const nodes = nodes3DRef.current;
        for (let i = 0; i < nodes.length; i++) {
          for (let j = i + 1; j < nodes.length; j++) {
            const dx = nodes[j].x - nodes[i].x;
            const dy = nodes[j].y - nodes[i].y;
            const dz = nodes[j].z - nodes[i].z;
            const distSq = dx * dx + dy * dy + dz * dz + 0.1;
            const dist = Math.sqrt(distSq);

            if (dist < 260) {
              const force = (260 - dist) / dist * 0.15;
              const fx = (dx / dist) * force;
              const fy = (dy / dist) * force;
              const fz = (dz / dist) * force;

              nodes[i].vx -= fx;
              nodes[i].vy -= fy;
              nodes[i].vz -= fz;
              nodes[j].vx += fx;
              nodes[j].vy += fy;
              nodes[j].vz += fz;
            }
          }
        }

        // Spring attraction along 3D edges
        filteredEdgesData.forEach((edge) => {
          const s = nodeMap.get(edge.source);
          const t = nodeMap.get(edge.target);
          if (s && t) {
            const dx = t.x - s.x;
            const dy = t.y - s.y;
            const dz = t.z - s.z;
            const dist = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1;
            const force = (dist - 130) * 0.004;

            const fx = (dx / dist) * force;
            const fy = (dy / dist) * force;
            const fz = (dz / dist) * force;

            s.vx += fx;
            s.vy += fy;
            s.vz += fz;
            t.vx -= fx;
            t.vy -= fy;
            t.vz -= fz;
          }
        });

        // Center gravity & dampening
        nodes.forEach((n) => {
          n.vx += (0 - n.x) * 0.0006;
          n.vy += (0 - n.y) * 0.0006;
          n.vz += (0 - n.z) * 0.0006;

          n.vx *= 0.88;
          n.vy *= 0.88;
          n.vz *= 0.88;

          n.x += n.vx;
          n.y += n.vy;
          n.z += n.vz;

          n.mesh.position.set(n.x, n.y, n.z);
          n.labelSprite.position.set(n.x, n.y - (n.type === 'Herb' ? 22 : 16), n.z);
        });
      }

      // Update 3D Edge Line Geometry Positions
      if (linesMeshRef.current) {
        const positions = linesMeshRef.current.geometry.attributes.position.array as Float32Array;
        let idx = 0;
        filteredEdgesData.forEach((edge) => {
          const s = nodeMap.get(edge.source);
          const t = nodeMap.get(edge.target);
          if (s && t) {
            positions[idx++] = s.x;
            positions[idx++] = s.y;
            positions[idx++] = s.z;
            positions[idx++] = t.x;
            positions[idx++] = t.y;
            positions[idx++] = t.z;
          }
        });
        linesMeshRef.current.geometry.attributes.position.needsUpdate = true;
      }

      renderer.render(scene, camera);
      animId = requestAnimationFrame(animate);
    };

    animate();

    // 6. Handle Window Resize
    const handleResize = () => {
      if (!containerRef.current || !rendererRef.current || !cameraRef.current) return;
      const w = containerRef.current.clientWidth;
      const h = containerRef.current.clientHeight;
      cameraRef.current.aspect = w / h;
      cameraRef.current.updateProjectionMatrix();
      rendererRef.current.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
      renderer.dispose();
    };
  }, [selectedNodeType, searchTerm, autoRotate, physicsEnabled, data]);

  // 3D Mouse Controls (Rotate, Zoom, Click Raycasting)
  const raycaster = useRef(new THREE.Raycaster());
  const mouse = useRef(new THREE.Vector2());

  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    orbitState.current.isDragging = true;
    orbitState.current.previousMousePosition = { x: e.clientX, y: e.clientY };
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!orbitState.current.isDragging) return;

    const deltaX = e.clientX - orbitState.current.previousMousePosition.x;
    const deltaY = e.clientY - orbitState.current.previousMousePosition.y;

    orbitState.current.theta -= deltaX * 0.006;
    orbitState.current.phi = Math.max(0.1, Math.min(Math.PI - 0.1, orbitState.current.phi - deltaY * 0.006));

    orbitState.current.previousMousePosition = { x: e.clientX, y: e.clientY };
  };

  const handleMouseUp = () => {
    orbitState.current.isDragging = false;
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    orbitState.current.radius = Math.max(150, Math.min(1200, orbitState.current.radius + e.deltaY * 0.5));
  };

  const handleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!containerRef.current || !cameraRef.current || !sceneRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    mouse.current.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    mouse.current.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

    raycaster.current.setFromCamera(mouse.current, cameraRef.current);
    const intersects = raycaster.current.intersectObjects(
      nodes3DRef.current.map((n) => n.mesh)
    );

    if (intersects.length > 0) {
      const clickedMesh = intersects[0].object as THREE.Mesh;
      const foundData = data.graph.nodes.find((n) => n.id === clickedMesh.userData.id);
      setSelectedNodeDetails(foundData || null);

      // Focus camera target on clicked node
      const clickedNode = nodes3DRef.current.find((n) => n.id === clickedMesh.userData.id);
      if (clickedNode) {
        orbitState.current.target.set(clickedNode.x, clickedNode.y, clickedNode.z);
      }
    }
  };

  const handleZoomIn = () => {
    orbitState.current.radius = Math.max(150, orbitState.current.radius * 0.8);
  };

  const handleZoomOut = () => {
    orbitState.current.radius = Math.min(1200, orbitState.current.radius * 1.25);
  };

  const handleResetView = () => {
    orbitState.current.radius = 500;
    orbitState.current.theta = Math.PI / 4;
    orbitState.current.phi = Math.PI / 3;
    orbitState.current.target.set(0, 0, 0);
  };

  const exportGraphJSON = () => {
    const jsonStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(data.graph, null, 2));
    const link = document.createElement("a");
    link.setAttribute("href", jsonStr);
    link.setAttribute("download", "KnowledgeGraph_Nodes_Edges.json");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-4 h-[calc(100vh-120px)] flex flex-col">
      {/* Top Controls Bar */}
      <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 shadow-xl flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
            <Sparkles className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-100 flex items-center gap-2">
              3D WebGL Knowledge Graph Viewer
              <span className="px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 text-[10px] font-mono border border-cyan-500/40">
                Three.js 3D Engine
              </span>
            </h2>
            <p className="text-[11px] text-slate-400">
              Interactive 360-degree WebGL spherical topology ({filteredNodesData.length} 3D nodes & {filteredEdgesData.length} 3D edges)
            </p>
          </div>
        </div>

        {/* Controls Toolbar */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Node Type Filter */}
          <div className="flex items-center gap-1.5 bg-slate-950 px-3 py-1.5 rounded-xl border border-slate-800 text-xs">
            <Filter className="w-3.5 h-3.5 text-slate-400" />
            <select
              value={selectedNodeType}
              onChange={(e) => setSelectedNodeType(e.target.value)}
              className="bg-transparent text-slate-200 focus:outline-none"
            >
              <option value="All">All Node Types</option>
              <option value="Herb">Herb Nodes</option>
              <option value="Compound">Compound Nodes</option>
              <option value="Drug">Drug Nodes</option>
              <option value="CYPEnzyme">CYP Enzyme Nodes</option>
              <option value="Transporter">Transporter Nodes</option>
              <option value="Target">Target Nodes</option>
              <option value="Reference">Reference Nodes</option>
            </select>
          </div>

          {/* Search Node */}
          <div className="relative w-44">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Filter 3D Nodes..."
              className="w-full bg-slate-950 text-xs text-slate-200 placeholder-slate-500 pl-8 pr-3 py-1.5 rounded-xl border border-slate-800 focus:outline-none"
            />
          </div>

          {/* 360 Auto-Rotate Toggle */}
          <button
            onClick={() => setAutoRotate(!autoRotate)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold border flex items-center gap-1.5 transition-all ${
              autoRotate
                ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40 shadow-sm'
                : 'bg-slate-800 text-slate-400 border-slate-700'
            }`}
          >
            <RotateCw className={`w-3.5 h-3.5 ${autoRotate ? 'animate-spin' : ''}`} />
            360° Rotate {autoRotate ? 'ON' : 'OFF'}
          </button>

          {/* Zoom & Orbit Controls */}
          <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800">
            <button onClick={handleZoomIn} className="p-1.5 hover:bg-slate-800 rounded-lg text-slate-300" title="Zoom In">
              <ZoomIn className="w-4 h-4" />
            </button>
            <button onClick={handleZoomOut} className="p-1.5 hover:bg-slate-800 rounded-lg text-slate-300" title="Zoom Out">
              <ZoomOut className="w-4 h-4" />
            </button>
            <button onClick={handleResetView} className="p-1.5 hover:bg-slate-800 rounded-lg text-slate-300" title="Reset 3D Orbit">
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>

          {/* 3D Physics Toggle */}
          <button
            onClick={() => setPhysicsEnabled(!physicsEnabled)}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
              physicsEnabled
                ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                : 'bg-slate-800 text-slate-400 border-slate-700'
            }`}
          >
            3D Physics {physicsEnabled ? 'ON' : 'OFF'}
          </button>

          <button
            onClick={exportGraphJSON}
            className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-1.5 border border-slate-700"
          >
            <Download className="w-3.5 h-3.5 text-cyan-400" /> Export JSON
          </button>
        </div>
      </div>

      {/* Main 3D WebGL Canvas Area */}
      <div className="flex-1 relative rounded-2xl bg-slate-950 border border-slate-800 overflow-hidden shadow-2xl min-h-[520px]">
        <div
          ref={containerRef}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onWheel={handleWheel}
          onClick={handleClick}
          className="w-full h-full min-h-[520px] cursor-grab active:cursor-grabbing absolute inset-0 select-none"
        />

        {/* 3D Hint Banner */}
        <div className="absolute top-4 left-4 p-2.5 rounded-xl bg-slate-900/90 backdrop-blur-md border border-slate-800 text-[11px] text-slate-300 flex items-center gap-2 pointer-events-none shadow-xl">
          <Eye className="w-3.5 h-3.5 text-cyan-400" />
          <span>Click & Drag to rotate 360° | Scroll to Zoom | Click node sphere to inspect</span>
        </div>

        {/* Bottom Legend Overlay */}
        <div className="absolute bottom-4 left-4 p-3 rounded-xl bg-slate-900/90 backdrop-blur-md border border-slate-800 shadow-xl flex flex-wrap items-center gap-3 text-xs select-none z-10">
          <span className="text-slate-400 font-semibold text-[11px] uppercase tracking-wider mr-1">Legend:</span>
          {Object.keys(NODE_COLORS).map((type) => (
            <div key={type} className="flex items-center gap-1.5">
              <span
                className="w-3.5 h-3.5 rounded-full shadow-md"
                style={{ backgroundColor: NODE_COLORS[type].background }}
              ></span>
              <span className="text-slate-300 text-[11px] font-medium">{type}</span>
            </div>
          ))}
        </div>

        {/* Selected Node Details Drawer */}
        {selectedNodeDetails && (
          <div className="absolute top-4 right-4 w-80 p-4 rounded-2xl bg-slate-900/95 backdrop-blur-xl border border-slate-700 shadow-2xl text-xs space-y-3 z-20">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <div className="flex items-center gap-2">
                <span
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: NODE_COLORS[selectedNodeDetails.type]?.background || '#10b981' }}
                ></span>
                <span className="font-bold text-slate-100 text-sm">{selectedNodeDetails.name}</span>
              </div>
              <button
                onClick={() => setSelectedNodeDetails(null)}
                className="text-slate-400 hover:text-slate-200"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-1.5 text-slate-300">
              <p>
                <strong className="text-slate-400">Node ID:</strong> <span className="font-mono text-emerald-400">{selectedNodeDetails.id}</span>
              </p>
              <p>
                <strong className="text-slate-400">Node Type:</strong> <span className="text-cyan-400 font-semibold">{selectedNodeDetails.type}</span>
              </p>
              {Object.keys(selectedNodeDetails)
                .filter((k) => !['id', 'name', 'label', 'type'].includes(k))
                .map((key) => (
                  <p key={key} className="break-words">
                    <strong className="text-slate-400 capitalize">{key}:</strong> {String(selectedNodeDetails[key])}
                  </p>
                ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
