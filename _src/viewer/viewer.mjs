import {
  Box3, DirectionalLight, HemisphereLight, PerspectiveCamera, PMREMGenerator,
  NeutralToneMapping, Scene, Vector3, WebGLRenderer,
} from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const views = {
  atlas: [-1.05, 5.1, 5.2],
  clinicopath: [-2.7, 2.5, 7],
  qupath: [-0.8, 0.6, 1],
};

// One context for the entire page. The studio lights give metal and glass
// something to reflect, without an external environment map.
let studio;
function createStudio(canvas) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.toneMapping = NeutralToneMapping;
  const scene = new Scene();
  const room = new RoomEnvironment();
  const pmrem = new PMREMGenerator(renderer);
  const environment = pmrem.fromScene(room, 0.035);
  room.dispose();
  pmrem.dispose();
  scene.environment = environment.texture;
  scene.environmentIntensity = 0.54;
  const key = new DirectionalLight(0xfff5eb, 1.1);
  key.position.set(-3, 6, 4);
  const rim = new DirectionalLight(0xcce7ff, 0.92);
  rim.position.set(4, 1, -4);
  scene.add(key, rim, new HemisphereLight(0xffffff, 0x93829b, 0.31));
  return { renderer, scene };
}

async function decode(id) {
  const bytes = Uint8Array.from(atob(window.patolojiModels[id]), char => char.charCodeAt(0));
  const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
  const { scene } = await new GLTFLoader().parseAsync(await new Response(stream).arrayBuffer(), '');
  // Tint the teaching field for the glass illustration, leaving its source untouched.
  scene.traverse(child => {
    if (child.material?.name === 'H&E section') child.material.color.setRGB(0.94, 0.47, 0.78);
  });
  const midpoint = new Box3().setFromObject(scene, true).getCenter(new Vector3());
  scene.position.sub(midpoint);
  scene.updateMatrixWorld();
  return scene;
}

// Measure the actual silhouette from the starting angle, including perspective.
// Save the maximum extents so resizing the window does not rewalk the meshes.
function frame(model, camera) {
  const inverse = camera.quaternion.clone().invert();
  const point = new Vector3();
  let width = 0;
  let height = 0;
  let depth = 0;
  model.traverse(child => {
    if (!child.isMesh) return;
    const vertices = child.geometry.attributes.position;
    for (let i = 0; i < vertices.count; i++) {
      point.fromBufferAttribute(vertices, i).applyMatrix4(child.matrixWorld).applyQuaternion(inverse);
      width = Math.max(width, Math.abs(point.x));
      height = Math.max(height, Math.abs(point.y));
      depth = Math.max(depth, point.z);
    }
  });
  return aspect => depth + 1.18 * Math.max(width / aspect, height) / Math.tan(camera.fov * Math.PI / 360);
}

function display(canvas, model, id) {
  studio ??= createStudio(canvas);
  const { renderer, scene } = studio;
  renderer.toneMappingExposure = { atlas: 0.8, clinicopath: 1.25, qupath: 1.06 }[id];
  const camera = new PerspectiveCamera(32, 1, 0.05, 120);
  const eye = new Vector3(...views[id]).normalize();
  camera.position.copy(eye);
  camera.lookAt(0, 0, 0);
  const distance = frame(model, camera);
  const controls = new OrbitControls(camera, canvas);
  controls.enablePan = false;
  controls.rotateSpeed = 0.65;
  controls.zoomSpeed = 0.82;
  scene.add(model);

  // Draw only when the visitor changes the view or the viewport changes size.
  function render() {
    renderer.render(scene, camera);
  }
  let previous = 1;
  function resize() {
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (!width || !height) return;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    const fit = distance(camera.aspect);
    camera.position.multiplyScalar(fit / previous);
    previous = fit;
    controls.position0.copy(eye).multiplyScalar(fit);
    controls.minDistance = fit * 0.38;
    controls.maxDistance = fit * 2;
    controls.update();
    render();
  }
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  controls.addEventListener('change', render);
  const moves = {
    left: () => controls.rotateLeft(0.28), right: () => controls.rotateLeft(-0.28),
    up: () => controls.rotateUp(0.2), down: () => controls.rotateUp(-0.2),
    in: () => controls.dollyIn(0.82), out: () => controls.dollyOut(0.82),
    reset: () => controls.reset(),
  };
  return {
    resize,
    move: action => moves[action]?.(),
    dispose() {
      observer.disconnect();
      controls.removeEventListener('change', render);
      controls.dispose();
      scene.remove(model);
      model.traverse(child => {
        if (!child.isMesh) return;
        child.geometry.dispose();
        child.material.map?.dispose();
        child.material.map?.source.data.close?.();
        child.material.dispose();
      });
      renderer.renderLists.dispose();
      renderer.setSize(1, 1, false);
    },
  };
}

window.patoloji3D = { decode, display };
