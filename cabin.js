import * as THREE from "./assets/vendor/three/build/three.module.js";
import { OrbitControls } from "./assets/vendor/three/examples/jsm/controls/OrbitControls.js";
import { RoundedBoxGeometry } from "./assets/vendor/three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { OBJLoader } from "./assets/vendor/three/examples/jsm/loaders/OBJLoader.js";

const terminalLines = [
  "loading /memory/xiaoyangxiaoshi/third-anniversary ...",
  "正在读取：过去3年的难忘时刻",
  "正在写入：小史的吐槽😈",
  "正在加载：隐藏彩蛋 x6",
  "加载完成。欢迎小杨进入游戏！"
];

const terminal = document.querySelector("#terminal");
const terminalLinesNode = document.querySelector("#terminalLines");
const sceneScreen = document.querySelector("#sceneScreen");
const skipIntro = document.querySelector("#skipIntro");
const memoryModal = document.querySelector("#memoryModal");
const memoryModalTitle = document.querySelector("#memoryModalTitle");
const memoryModalContent = document.querySelector("#memoryModalContent");
const memoryModalClose = document.querySelector("#memoryModalClose");
const memoryModalShot = document.querySelector("#memoryModalShot");
const passwordModal = document.querySelector("#passwordModal");
const passwordInput = document.querySelector("#passwordInput");
const passwordError = document.querySelector("#passwordError");
const passwordConfirm = document.querySelector("#passwordConfirm");
const passwordModalShot = document.querySelector("#passwordModalShot");
const beautyQuizModal = document.querySelector("#beautyQuizModal");
const beautyQuizInput = document.querySelector("#beautyQuizInput");
const beautyQuizError = document.querySelector("#beautyQuizError");
const beautyQuizConfirm = document.querySelector("#beautyQuizConfirm");
const beautyQuizShot = document.querySelector("#beautyQuizShot");
const letterModal = document.querySelector("#letterModal");
const letterClose = document.querySelector("#letterClose");
const letterModalShot = document.querySelector("#letterModalShot");
const seaBgm = document.querySelector("#seaBgm");
const buttonClickSound = document.querySelector("#buttonClickSound");
const toggleBgm = document.querySelector("#toggleBgm");
const eggProgress = document.querySelector("#eggProgress");
const eggProgressLabel = document.querySelector("#eggProgressLabel");
const eggProgressFill = document.querySelector("#eggProgressFill");
const eggProgressPercent = document.querySelector("#eggProgressPercent");
let introFinished = false;
let initialized = false;
let letterEnvelopeFlap = null;
let bgmWanted = true;
let latestEggSnapshot = "";
const surpriseUrl = "https://shengyuanshi.github.io/photo-sphere/";
const foundEggs = new Set();
const totalEggs = 6;

const reminders = {
  sofa: {
    id: "sofa",
    title: "Reminder",
    content: "每乱丢眼镜一次，就请小史吃一次第六季。"
  },
  laptop: {
    id: "laptop",
    title: "Reminder",
    content: "一起出去吃饭的时候不要打炉石，否则你将收获愤怒的妻子😠"
  },
  frame: {
    id: "frame",
    title: "Reminder",
    content: "出去旅游时多给老婆拍照片哈，再接再厉！"
  },
  tianxi: {
    id: "tianxi",
    title: "天禧通宝",
    content: "铸造时间：北宋真宗“天禧”年间（公元1017–1021年）\n发行者：北宋第三位皇帝，宋真宗赵恒\n天禧通宝被称为「中国第一喜钱」，天禧星也是传统命理中的一颗喜庆吉星。",
    button: "接好运"
  }
};

document.addEventListener("click", (event) => {
  if (!event.target.closest("button")) return;
  playButtonClickSound();
}, true);
skipIntro.addEventListener("click", revealScene);
toggleBgm.addEventListener("click", toggleBackgroundMusic);
eggProgress.addEventListener("click", openSurprise);
memoryModalClose.addEventListener("click", closeMemoryModal);
memoryModal.addEventListener("click", (event) => {
  if (event.target === memoryModal) closeMemoryModal();
});
passwordModal.addEventListener("click", (event) => {
  if (event.target === passwordModal) closePasswordModal();
});
passwordConfirm.addEventListener("click", confirmPassword);
passwordInput.addEventListener("keydown", (event) => {
  if (event.key !== "Enter") return;
  event.stopPropagation();
  confirmPassword();
});
beautyQuizModal.addEventListener("click", (event) => {
  if (event.target === beautyQuizModal) closeBeautyQuizModal();
});
beautyQuizConfirm.addEventListener("click", confirmBeautyQuiz);
beautyQuizInput.addEventListener("keydown", (event) => {
  if (event.key !== "Enter") return;
  event.stopPropagation();
  confirmBeautyQuiz();
});
letterClose.addEventListener("click", closeLetterModal);
letterModal.addEventListener("click", (event) => {
  if (event.target === letterModal) closeLetterModal();
});
window.addEventListener("keydown", (event) => {
  if (event.key !== "Enter") return;
  if (!passwordModal.classList.contains("is-hidden")) {
    confirmPassword();
    return;
  }
  if (!beautyQuizModal.classList.contains("is-hidden")) {
    confirmBeautyQuiz();
    return;
  }
  if (!memoryModal.classList.contains("is-hidden")) closeMemoryModal();
  if (!letterModal.classList.contains("is-hidden")) closeLetterModal();
});
typeIntro();

function playButtonClickSound() {
  buttonClickSound.volume = 0.65;
  buttonClickSound.currentTime = 0;
  buttonClickSound.play().catch(() => {});
}

async function typeIntro() {
  for (const line of terminalLines) {
    if (introFinished) return;
    const row = document.createElement("div");
    row.className = "terminal-line terminal-caret";
    terminalLinesNode.append(row);
    for (const char of line) {
      if (introFinished) return;
      row.textContent += char;
      await wait(28 + Math.random() * 24);
    }
    row.classList.remove("terminal-caret");
    await wait(260);
  }
  await wait(700);
  revealScene();
}

function wait(ms) {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}

function revealScene() {
  if (terminal.classList.contains("is-hidden")) return;
  introFinished = true;
  terminal.classList.add("is-hidden");
  sceneScreen.classList.remove("is-hidden");
  initScene();
  playBackgroundMusic();
}

function playBackgroundMusic() {
  if (!bgmWanted) return;
  seaBgm.volume = 0.51;
  seaBgm.play()
    .then(() => updateBgmButton(true))
    .catch(() => updateBgmButton(false));
}

function toggleBackgroundMusic() {
  bgmWanted = seaBgm.paused;
  if (bgmWanted) {
    playBackgroundMusic();
    return;
  }
  seaBgm.pause();
  updateBgmButton(false);
}

function updateBgmButton(isPlaying) {
  toggleBgm.textContent = isPlaying ? "BGM 开" : "BGM 关";
  toggleBgm.setAttribute("aria-pressed", String(isPlaying));
}

function markEggFound(id) {
  if (!id || foundEggs.has(id)) return;
  foundEggs.add(id);
  updateEggProgress();
}

function updateEggProgress() {
  const percent = Math.min(100, Math.round((foundEggs.size / totalEggs) * 100));
  eggProgressFill.style.width = `${percent}%`;
  eggProgressPercent.textContent = `${percent}%`;
  if (foundEggs.size < totalEggs) return;
  eggProgressLabel.textContent = "查收惊喜";
  eggProgress.disabled = false;
  eggProgress.classList.add("is-complete");
}

function openSurprise() {
  if (foundEggs.size < totalEggs || !surpriseUrl) return;
  window.location.href = surpriseUrl;
}

function initScene() {
  if (initialized) return;
  initialized = true;

  const canvas = document.querySelector("#anniversaryScene");
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x1b1713);
  scene.fog = new THREE.Fog(0x1b1713, 18, 38);

  const camera = new THREE.PerspectiveCamera(38, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.set(7.4, 6.2, 8.6);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.set(0.5, 1.15, 0.15);
  controls.enableDamping = true;
  controls.minDistance = 6;
  controls.maxDistance = 15;
  controls.maxPolarAngle = Math.PI * 0.48;
  const interactiveMeshes = [];

  const loader = new THREE.TextureLoader();
  const seaWindow = loadTexture(loader, "./assets/zengcuoan-original-sea.jpg", { repeatX: 1 });
  const seaWrap = loadTexture(loader, "./assets/zengcuoan-original-sea.jpg", { repeatX: 4 });
  const fabric = loadTexture(loader, "./assets/textures/cream-boucle-fabric.png", { repeatX: 2.4, repeatY: 2.4 });
  const rugTexture = loadTexture(loader, "./assets/textures/shaggy-rug.png", { repeatX: 3.2, repeatY: 2.1 });
  const potTexture = loadTexture(loader, "./assets/models/plant/textures/pot-color.jpg", { repeatX: 1, repeatY: 1 });
  const framedPhoto = loadTexture(loader, "./assets/photos/img-1755.jpg", { repeatX: 1, repeatY: 1 });
  framedPhoto.flipY = true;
  const tulipLeafTexture = loadTexture(loader, "./assets/models/tulip/textures/leaf.jpg", { repeatX: 1, repeatY: 1 });
  const tulipStemTexture = loadTexture(loader, "./assets/models/tulip/textures/stem.jpg", { repeatX: 1, repeatY: 1 });
  const tulipPetalTexture = loadTexture(loader, "./assets/models/tulip/textures/petal.jpg", { repeatX: 1, repeatY: 1 });
  const tianxiCoinTexture = loadTexture(loader, "./assets/textures/tianxi-coin.webp", { repeatX: 1, repeatY: 1 });
  const wallPhotos = [
    { texture: loadTexture(loader, "./assets/photos/wall-photo-1.jpg", { repeatX: 1, repeatY: 1 }), aspect: 1080 / 1620, snapshotSrc: "./assets/photos/wall-photo-1.jpg" },
    { texture: loadTexture(loader, "./assets/photos/wall-photo-2.jpg", { repeatX: 1, repeatY: 1 }), aspect: 3648 / 5472, snapshotSrc: "./assets/photos/wall-photo-2.jpg" },
    { texture: loadTexture(loader, "./assets/photos/wall-photo-3.jpg", { repeatX: 1, repeatY: 1 }), aspect: 3042 / 4547, snapshotSrc: "./assets/photos/wall-photo-3.jpg" }
  ];

  const mats = {
    wood: new THREE.MeshStandardMaterial({ color: 0xb98552, roughness: 0.68 }),
    wall: new THREE.MeshStandardMaterial({ color: 0xd8c8b1, roughness: 0.8 }),
    trim: new THREE.MeshStandardMaterial({ color: 0x4a3122, roughness: 0.58 }),
    dark: new THREE.MeshStandardMaterial({ color: 0x241b16, roughness: 0.62 }),
    fabric: new THREE.MeshStandardMaterial({ color: 0xf6efe4, map: fabric, bumpMap: fabric, bumpScale: 0.025, roughness: 0.92 }),
    yellowFabric: new THREE.MeshStandardMaterial({ color: 0xd7a339, map: fabric, bumpMap: fabric, bumpScale: 0.018, roughness: 0.88 }),
    rug: new THREE.MeshStandardMaterial({ color: 0xd5c49d, map: rugTexture, bumpMap: rugTexture, bumpScale: 0.045, roughness: 0.98 }),
    plantLeaf: new THREE.MeshStandardMaterial({ color: 0x56765b, roughness: 0.82, side: THREE.DoubleSide }),
    plantPot: new THREE.MeshStandardMaterial({ color: 0x786354, map: potTexture, roughness: 0.86 }),
    tulipLeaf: new THREE.MeshStandardMaterial({ color: 0x5c7e4d, map: tulipLeafTexture, roughness: 0.82, side: THREE.DoubleSide }),
    tulipStem: new THREE.MeshStandardMaterial({ color: 0x557044, map: tulipStemTexture, roughness: 0.75 }),
    tulipPetal: new THREE.MeshStandardMaterial({ color: 0xffa9c4, roughness: 0.68, side: THREE.DoubleSide }),
    paper: new THREE.MeshStandardMaterial({ color: 0xf6dfb4, roughness: 0.82, side: THREE.DoubleSide }),
    wax: new THREE.MeshStandardMaterial({ color: 0xb8493f, roughness: 0.6 }),
    gold: new THREE.MeshStandardMaterial({ color: 0xd5a64d, roughness: 0.45, metalness: 0.14 }),
    glass: new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.08, transmission: 0.35, thickness: 0.1, transparent: true, opacity: 0.18 })
  };

  addLighting(scene);
  addSeaEnvironment(scene, seaWrap);
  addRoom(scene, mats);
  addWindow(scene, seaWindow, mats);
  addOriginalSofa(scene, mats, interactiveMeshes);
  addRugAndTable(scene, mats);
  addCoffeeTableTulips(scene, mats);
  addCoffeeTableLetter(scene, mats, interactiveMeshes);
  addDesk(scene, mats, framedPhoto, tianxiCoinTexture, interactiveMeshes);
  addDecor(scene, mats, wallPhotos, interactiveMeshes);
  addCornerPlant(scene, mats);

  const lampLights = [];
  scene.traverse((child) => {
    if (child.userData.lampLight) lampLights.push(child);
  });

  document.querySelector("#resetCamera").addEventListener("click", () => {
    camera.position.set(7.4, 6.2, 8.6);
    controls.target.set(0.5, 1.15, 0.15);
  });
  document.querySelector("#toggleLights").addEventListener("click", () => {
    lampLights.forEach((light) => {
      light.visible = !light.visible;
    });
  });
  setupClickableReminders(renderer, camera, controls, interactiveMeshes);
  renderer.domElement.addEventListener("pointerdown", () => {
    if (bgmWanted && seaBgm.paused) playBackgroundMusic();
  });

  window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  renderer.setAnimationLoop(() => {
    controls.update();
    renderer.render(scene, camera);
  });
}

function openMemoryModal(reminder) {
  markEggFound(reminder.id);
  setSnapshotImage(memoryModalShot);
  memoryModalTitle.textContent = reminder.title;
  memoryModalContent.textContent = reminder.content;
  memoryModalClose.textContent = reminder.button || "好的";
  memoryModal.classList.remove("is-hidden");
  memoryModalClose.focus();
}

function closeMemoryModal() {
  memoryModal.classList.add("is-hidden");
}

function openPasswordModal() {
  passwordInput.value = "";
  passwordError.textContent = "";
  setSnapshotImage(passwordModalShot);
  passwordModal.classList.remove("is-hidden");
  passwordInput.focus();
}

function closePasswordModal() {
  passwordModal.classList.add("is-hidden");
}

function confirmPassword() {
  if (passwordInput.value.trim() === "厦门") {
    closePasswordModal();
    openEnvelope();
    openLetterModal();
    return;
  }
  passwordError.textContent = "狗东西 这都没记住吗 你死定了😈";
}

function openBeautyQuizModal() {
  beautyQuizInput.value = "";
  beautyQuizError.textContent = "";
  setSnapshotImage(beautyQuizShot);
  beautyQuizModal.classList.remove("is-hidden");
  beautyQuizInput.focus();
}

function closeBeautyQuizModal() {
  beautyQuizModal.classList.add("is-hidden");
}

function confirmBeautyQuiz() {
  const answer = beautyQuizInput.value.trim().replace(/\s+/g, "");
  const correctAnswers = ["小史", "史圣园", "老婆", "媳妇"];
  if (correctAnswers.includes(answer)) {
    closeBeautyQuizModal();
    markEggFound("wallPhotos");
    openMemoryModal({
      title: "答对了🎉",
      content: "答案正确，情商过关！",
      button: "好的"
    });
    return;
  }
  beautyQuizError.textContent = "狗东西 这点情商都没有吗😈";
}

function openEnvelope() {
  if (!letterEnvelopeFlap) return;
  letterEnvelopeFlap.rotation.x = -Math.PI * 0.72;
}

function openLetterModal() {
  markEggFound("letter");
  setSnapshotImage(letterModalShot, "./assets/zengcuoan-original-sea.jpg");
  letterModal.classList.remove("is-hidden");
}

function setSnapshotImage(image, src = latestEggSnapshot) {
  if (!src) {
    image.removeAttribute("src");
    image.style.display = "none";
    return;
  }
  image.src = src;
  image.style.display = "block";
}

function closeLetterModal() {
  letterModal.classList.add("is-hidden");
}

function setupClickableReminders(renderer, camera, controls, interactiveMeshes) {
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  const start = new THREE.Vector2();
  let moved = false;
  let focusing = false;

  renderer.domElement.addEventListener("pointerdown", (event) => {
    start.set(event.clientX, event.clientY);
    moved = false;
  });

  renderer.domElement.addEventListener("pointermove", (event) => {
    if (start.distanceTo(new THREE.Vector2(event.clientX, event.clientY)) > 6) moved = true;
    const entry = findClickableAtPointer(event, renderer, camera, raycaster, pointer, interactiveMeshes);
    renderer.domElement.style.cursor = entry ? "pointer" : "";
  });

  renderer.domElement.addEventListener("pointerup", async (event) => {
    if (moved || focusing) return;
    const entry = findClickableAtPointer(event, renderer, camera, raycaster, pointer, interactiveMeshes);
    if (!entry) return;

    focusing = true;
    latestEggSnapshot = await focusAndCaptureEgg(renderer, camera, controls, entry.hit.object, entry.clickable);
    if (entry.clickable.snapshotSrc) latestEggSnapshot = entry.clickable.snapshotSrc;
    focusing = false;

    if (entry.clickable.reminder) openMemoryModal(entry.clickable.reminder);
    if (entry.clickable.type === "letter") openPasswordModal();
    if (entry.clickable.type === "wallQuiz") openBeautyQuizModal();
  });
}

function findClickableAtPointer(event, renderer, camera, raycaster, pointer, interactiveMeshes) {
  const rect = renderer.domElement.getBoundingClientRect();
  pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
  pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObjects(interactiveMeshes, true)
    .map((hit) => ({ hit, clickable: getClickable(hit.object) }))
    .filter((entry) => entry.clickable)
    .sort((a, b) => (b.clickable.priority || 0) - (a.clickable.priority || 0) || a.hit.distance - b.hit.distance);
  return hits[0] || null;
}

function getClickable(object) {
  let node = object;
  while (node) {
    if (node.userData.clickable) return node.userData.clickable;
    if (node.userData.reminder) return { reminder: node.userData.reminder };
    node = node.parent;
  }
  return null;
}

function focusAndCaptureEgg(renderer, camera, controls, object, clickable) {
  return new Promise((resolve) => {
    const bounds = new THREE.Box3().setFromObject(object);
    const center = bounds.getCenter(new THREE.Vector3());
    const startTarget = controls.target.clone();
    const startPosition = camera.position.clone();
    const distance = clickable.focusDistance || 3.2;
    const endTarget = center.clone();
    endTarget.y += clickable.focusYOffset || 0;
    let endPosition;
    if (clickable.focusOffset) {
      endPosition = endTarget.clone().add(new THREE.Vector3(...clickable.focusOffset));
    } else {
      const direction = startPosition.clone().sub(startTarget).normalize();
      endPosition = endTarget.clone().add(direction.multiplyScalar(distance));
    }
    const duration = 760;
    const startedAt = performance.now();

    controls.enabled = false;

    function step(now) {
      const t = Math.min(1, (now - startedAt) / duration);
      const eased = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      controls.target.lerpVectors(startTarget, endTarget, eased);
      camera.position.lerpVectors(startPosition, endPosition, eased);
      camera.lookAt(controls.target);

      if (t < 1) {
        requestAnimationFrame(step);
        return;
      }

      controls.enabled = true;
      controls.update();
      requestAnimationFrame(() => resolve(renderer.domElement.toDataURL("image/jpeg", 0.82)));
    }

    requestAnimationFrame(step);
  });
}

function loadTexture(loader, url, { repeatX = 1, repeatY = 1 }) {
  const texture = loader.load(url);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = repeatX === 1 ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping;
  texture.wrapT = repeatY === 1 ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping;
  texture.repeat.set(repeatX, repeatY);
  return texture;
}

function coverTexture(texture, targetAspect, imageAspect) {
  texture.offset.set(0, 0);
  texture.repeat.set(1, 1);
  if (imageAspect > targetAspect) {
    const repeatX = targetAspect / imageAspect;
    texture.repeat.x = repeatX;
    texture.offset.x = (1 - repeatX) / 2;
  } else {
    const repeatY = imageAspect / targetAspect;
    texture.repeat.y = repeatY;
    texture.offset.y = (1 - repeatY) / 2;
  }
  texture.needsUpdate = true;
}

function addLighting(scene) {
  scene.add(new THREE.HemisphereLight(0xfff3df, 0x4f5a61, 1.45));
  const sun = new THREE.DirectionalLight(0xffba72, 4.6);
  sun.position.set(-6, 7, -4.5);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { near: 1, far: 22, left: -9, right: 9, top: 9, bottom: -9 });
  scene.add(sun);
  const fill = new THREE.PointLight(0xffd3a0, 1.8, 10);
  fill.position.set(2.8, 3.1, 2.8);
  scene.add(fill);
}

function addSeaEnvironment(scene, texture) {
  const horizon = new THREE.Mesh(
    new THREE.CylinderGeometry(22, 22, 8.6, 96, 1, true),
    new THREE.MeshBasicMaterial({ map: texture, side: THREE.BackSide, color: 0xffc18f })
  );
  horizon.position.set(0, 2.45, 0);
  horizon.rotation.y = Math.PI * 0.46;
  scene.add(horizon);

  const water = new THREE.Mesh(
    new THREE.CircleGeometry(21.5, 96),
    new THREE.MeshStandardMaterial({ color: 0x5d6d72, roughness: 0.55, transparent: true, opacity: 0.62 })
  );
  water.rotation.x = -Math.PI / 2;
  water.position.y = -0.18;
  water.receiveShadow = true;
  scene.add(water);
}

function addRoom(scene, mats) {
  scene.add(box(10.8, 0.22, 8.2, mats.wood, 0, -0.11, 0));
  for (let i = -5; i <= 5; i += 0.52) {
    scene.add(box(0.035, 0.025, 8.22, new THREE.MeshStandardMaterial({ color: i % 1 < 0.5 ? 0x8f623d : 0xa37147, roughness: 0.7 }), i, 0.015, 0));
  }

  [
    box(4.9, 3.4, 0.26, mats.wall, -2.95, 1.7, -4.1),
    box(1.3, 3.4, 0.26, mats.wall, 4.75, 1.7, -4.1),
    box(4.6, 0.62, 0.26, mats.wall, 1.8, 0.31, -4.1),
    box(4.6, 0.18, 0.26, mats.wall, 1.8, 3.31, -4.1),
    box(0.26, 3.4, 8.2, mats.wall, 5.4, 1.7, 0),
    box(0.26, 2.8, 5.1, mats.wall, -5.4, 1.4, -1.55),
    box(10.9, 0.16, 0.16, mats.trim, 0, 0.24, -3.94),
    box(0.16, 0.16, 8.2, mats.trim, 5.22, 0.24, 0),
    box(0.16, 0.16, 5.1, mats.trim, -5.22, 0.24, -1.55)
  ].forEach((piece) => scene.add(piece));
}

function addWindow(scene, texture, mats) {
  const outside = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 2.55), new THREE.MeshBasicMaterial({ map: texture, color: 0xffc18f }));
  outside.position.set(1.8, 1.95, -4.245);
  scene.add(outside);
  const pane = new THREE.Mesh(new THREE.PlaneGeometry(4.18, 2.53), mats.glass);
  pane.position.set(1.8, 1.95, -4.21);
  scene.add(pane);

  [
    box(4.55, 0.16, 0.16, mats.trim, 1.8, 3.28, -4),
    box(4.55, 0.16, 0.16, mats.trim, 1.8, 0.62, -4),
    box(0.16, 2.78, 0.16, mats.trim, -0.5, 1.95, -4),
    box(0.16, 2.78, 0.16, mats.trim, 4.1, 1.95, -4),
    box(0.12, 2.62, 0.14, mats.trim, 1.8, 1.95, -3.96),
    box(4.18, 0.11, 0.14, mats.trim, 1.8, 1.95, -3.95)
  ].forEach((piece) => scene.add(piece));
}

function addOriginalSofa(scene, mats, interactiveMeshes) {
  const sofa = new THREE.Group();
  sofa.position.set(-1.8, 0.45, -1.8);
  sofa.rotation.y = -0.05;

  sofa.add(softBox(3.35, 0.42, 1.08, 0.18, mats.fabric, 0, 0, 0));
  sofa.add(softBox(3.48, 0.78, 0.34, 0.16, mats.fabric, 0, 0.48, -0.58));
  sofa.add(softBox(0.34, 0.68, 1.12, 0.15, mats.fabric, -1.82, 0.36, 0));
  sofa.add(softBox(0.34, 0.68, 1.12, 0.15, mats.fabric, 1.82, 0.36, 0));
  sofa.add(softBox(1.08, 0.36, 1.48, 0.16, mats.fabric, 1.18, 0.02, 1.03));

  [
    softBox(1.04, 0.075, 0.88, 0.075, mats.fabric, -0.84, 0.255, 0.05),
    softBox(1.04, 0.075, 0.88, 0.075, mats.fabric, 0.24, 0.255, 0.05),
    softBox(0.92, 0.075, 1.18, 0.075, mats.fabric, 1.18, 0.255, 1.02)
  ].forEach((seat) => sofa.add(seat));

  [
    softBox(0.56, 0.56, 0.16, 0.08, mats.yellowFabric, -0.76, 0.56, -0.38),
    softBox(0.56, 0.56, 0.16, 0.08, mats.fabric, -0.08, 0.56, -0.39),
    softBox(0.56, 0.56, 0.16, 0.08, mats.yellowFabric, 0.6, 0.56, -0.38)
  ].forEach((pillow, index) => {
    pillow.rotation.x = -0.22;
    pillow.rotation.z = index === 1 ? 0.01 : index === 0 ? -0.05 : 0.05;
    sofa.add(pillow);
  });

  for (const x of [-1.3, 1.3]) {
    for (const z of [-0.34, 0.38]) sofa.add(box(0.12, 0.36, 0.12, mats.dark, x, -0.33, z));
  }

  const hitBox = clickableBox(3.9, 1.15, 2.45, reminders.sofa, 0.15, 0.28, 0.28, { focusDistance: 3.9, focusYOffset: 0.2 });
  sofa.add(hitBox);
  interactiveMeshes.push(hitBox);

  scene.add(sofa);
}

function addCornerPlant(scene, mats) {
  const loader = new OBJLoader();
  loader.load("./assets/models/plant/indoor-plant.obj", (plant) => {
    plant.traverse((child) => {
      if (!child.isMesh) return;
      child.castShadow = true;
      child.receiveShadow = true;
      const mapMaterial = (material) => (material?.name === "Material" ? mats.plantPot : mats.plantLeaf);
      child.material = Array.isArray(child.material) ? child.material.map(mapMaterial) : mapMaterial(child.material);
    });

    plant.scale.setScalar(1.35);
    plant.rotation.y = -0.55;
    plant.position.set(3.18, 0.06, -1.82);
    scene.add(plant);
  });
}

function addRugAndTable(scene, mats) {
  const rug = softBox(4.4, 0.045, 2.8, 0.07, mats.rug, 0.7, 0.035, 1.15);
  scene.add(rug);
  addRugFringe(scene, 0.7, 1.15, 4.4, 2.8, mats.rug);

  const table = new THREE.Mesh(
    new THREE.CylinderGeometry(0.95, 0.95, 0.08, 48),
    new THREE.MeshPhysicalMaterial({ color: 0xb9a889, roughness: 0.22, transmission: 0.18, transparent: true, opacity: 0.78 })
  );
  table.position.set(0.8, 0.52, 1.06);
  table.castShadow = true;
  table.receiveShadow = true;
  scene.add(table);
  for (let i = 0; i < 4; i += 1) {
    const leg = box(0.08, 0.78, 0.08, mats.gold, 0.8, 0.22, 1.06);
    leg.rotation.z = Math.PI / 5;
    leg.rotation.y = i * Math.PI / 2;
    scene.add(leg);
  }
  const bowls = [
    new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.08, 24), mats.dark),
    new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 0.06, 24), mats.dark)
  ];
  bowls[0].position.set(0.42, 0.6, 1.18);
  bowls[1].position.set(0.62, 0.6, 1.34);
  bowls.forEach((bowl) => scene.add(bowl));
}

function addCoffeeTableTulips(scene, mats) {
  const arrangement = new THREE.Group();
  arrangement.position.set(0.9, 0.56, 0.88);
  scene.add(arrangement);

  const loader = new OBJLoader();
  loader.load("./assets/models/tulip/tulip.obj", (tulip) => {
    tulip.traverse((child) => {
      if (!child.isMesh) return;
      const name = child.name.toLowerCase();
      if (name === "box001") {
        child.visible = false;
        return;
      }
      child.castShadow = true;
      child.receiveShadow = true;
      if (name.includes("lisc")) child.material = mats.tulipLeaf;
      else if (name.includes("lodyga")) child.material = mats.tulipStem;
      else child.material = mats.tulipPetal;
    });

    tulip.scale.setScalar(0.00137);
    tulip.rotation.x = -Math.PI / 2;
    tulip.rotation.y = 0;
    tulip.rotation.z = 0;
    tulip.updateWorldMatrix(true, true);
    const bounds = getVisibleBounds(tulip);
    const center = bounds.getCenter(new THREE.Vector3());
    tulip.position.set(-center.x, -bounds.min.y, -center.z);
    arrangement.add(tulip);
  });
}

function addCoffeeTableLetter(scene, mats, interactiveMeshes) {
  const envelope = new THREE.Group();
  envelope.position.set(1.12, 0.57, 1.36);
  envelope.rotation.y = -0.32;

  const base = box(0.58, 0.018, 0.36, mats.paper, 0, 0.012, 0);
  const lowerFold = box(0.5, 0.012, 0.018, mats.paper, 0, 0.03, 0.08);
  lowerFold.rotation.y = 0.45;
  const upperFold = box(0.5, 0.012, 0.018, mats.paper, 0, 0.032, -0.08);
  upperFold.rotation.y = -0.45;

  const flapShape = new THREE.Shape();
  flapShape.moveTo(-0.29, -0.17);
  flapShape.lineTo(0.29, -0.17);
  flapShape.lineTo(0, 0.07);
  flapShape.lineTo(-0.29, -0.17);
  const flap = new THREE.Mesh(new THREE.ShapeGeometry(flapShape), mats.paper);
  flap.position.set(0, 0.036, 0.02);
  flap.rotation.x = -Math.PI / 2;
  flap.castShadow = true;
  flap.receiveShadow = true;
  letterEnvelopeFlap = flap;

  const seal = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.014, 24), mats.wax);
  seal.position.set(0, 0.052, 0.02);
  seal.castShadow = true;
  seal.receiveShadow = true;

  const hitBox = clickableBox(1, 0.36, 0.72, null, 0, 0.18, 0);
  hitBox.userData.clickable = {
    type: "letter",
    focusDistance: 2.25,
    focusYOffset: 0.05,
    snapshotSrc: "./assets/zengcuoan-original-sea.jpg"
  };
  interactiveMeshes.push(hitBox);

  envelope.add(base, lowerFold, upperFold, flap, seal, hitBox);
  scene.add(envelope);
}

function getVisibleBounds(object) {
  const bounds = new THREE.Box3();
  object.traverse((child) => {
    if (!child.isMesh || !child.visible) return;
    child.updateWorldMatrix(true, false);
    bounds.union(new THREE.Box3().setFromObject(child));
  });
  return bounds;
}

function addRugFringe(scene, centerX, centerZ, width, depth, material) {
  const fringeMat = material.clone();
  fringeMat.color = new THREE.Color(0xe8dcc1);
  const count = 22;
  for (let i = 0; i < count; i += 1) {
    const x = centerX - width / 2 + 0.14 + i * ((width - 0.28) / (count - 1));
    const front = softBox(0.035, 0.018, 0.34, 0.012, fringeMat, x, 0.055, centerZ + depth / 2 + 0.16);
    const back = softBox(0.035, 0.018, 0.34, 0.012, fringeMat, x, 0.055, centerZ - depth / 2 - 0.16);
    front.rotation.y = 0.05 * Math.sin(i);
    back.rotation.y = 0.05 * Math.cos(i);
    scene.add(front, back);
  }
}

function addDesk(scene, mats, framedPhoto, tianxiCoinTexture, interactiveMeshes) {
  const desk = new THREE.Group();
  desk.position.set(3.35, 0.55, 2.95);
  desk.rotation.y = -Math.PI / 2;
  desk.add(box(2.25, 0.16, 0.82, mats.wood, 0, 0.45, 0));
  desk.add(box(0.16, 0.9, 0.76, mats.trim, -0.96, -0.02, 0));
  desk.add(box(0.16, 0.9, 0.76, mats.trim, 0.96, -0.02, 0));
  addLaptop(desk, mats, -0.26, 0.54, 0.04, interactiveMeshes);
  addPhotoFrame(desk, framedPhoto, 0.42, 0.56, -0.24, interactiveMeshes);
  addTianxiCoin(desk, mats, tianxiCoinTexture, 0.58, 0.545, 0.18, interactiveMeshes);
  const globe = new THREE.Mesh(new THREE.SphereGeometry(0.18, 24, 16), new THREE.MeshStandardMaterial({ color: 0xfff4d4, emissive: 0xffcf83, emissiveIntensity: 0.8 }));
  globe.position.set(0.72, 1.32, -0.12);
  const light = new THREE.PointLight(0xffc678, 2.4, 4.6);
  light.position.copy(globe.position);
  light.userData.lampLight = true;
  desk.add(box(0.06, 0.72, 0.06, mats.gold, 0.72, 0.9, -0.12), globe, light);
  scene.add(desk);
}

function addTianxiCoin(parent, mats, coinTexture, x, y, z, interactiveMeshes) {
  const coin = new THREE.Group();
  coin.position.set(x, y, z);
  coin.rotation.y = -0.28;

  const darkBronze = new THREE.MeshStandardMaterial({ color: 0x4b4438, roughness: 0.92, metalness: 0.16 });
  const edgeBronze = new THREE.MeshStandardMaterial({ color: 0x9a8a68, roughness: 0.72, metalness: 0.22 });
  const faceMat = new THREE.MeshStandardMaterial({ map: coinTexture, roughness: 0.8, metalness: 0.08, side: THREE.DoubleSide });
  const radius = 0.07;
  const thickness = 0.012;

  const body = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, thickness, 64), darkBronze);
  body.castShadow = true;
  body.receiveShadow = true;

  const face = new THREE.Mesh(new THREE.CircleGeometry(radius * 0.98, 96), faceMat);
  face.rotation.x = -Math.PI / 2;
  face.position.y = thickness / 2 + 0.001;
  face.castShadow = true;
  face.receiveShadow = true;

  const backFace = new THREE.Mesh(new THREE.CircleGeometry(radius * 0.98, 96), faceMat);
  backFace.rotation.x = Math.PI / 2;
  backFace.position.y = -thickness / 2 - 0.001;
  backFace.castShadow = true;
  backFace.receiveShadow = true;

  const rim = new THREE.Mesh(new THREE.TorusGeometry(radius * 0.99, radius * 0.055, 10, 80), edgeBronze);
  rim.rotation.x = Math.PI / 2;
  rim.position.y = thickness / 2 + 0.002;
  rim.castShadow = true;
  rim.receiveShadow = true;

  const holeShadow = new THREE.Mesh(new THREE.BoxGeometry(radius * 0.34, 0.006, radius * 0.34), mats.dark);
  holeShadow.position.y = thickness / 2 + 0.004;
  holeShadow.castShadow = true;
  holeShadow.receiveShadow = true;

  const hitBox = clickableBox(0.2, 0.08, 0.2, reminders.tianxi, 0, 0.035, 0, {
    focusDistance: 0.9,
    snapshotSrc: "./assets/textures/tianxi-coin.webp"
  });
  hitBox.userData.clickable = { reminder: reminders.tianxi, priority: 2, focusDistance: 0.9, snapshotSrc: "./assets/textures/tianxi-coin.webp" };
  coin.add(body, face, backFace, rim, holeShadow, hitBox);
  interactiveMeshes.push(hitBox);
  parent.add(coin);
}

function addLaptop(parent, mats, x, y, z, interactiveMeshes) {
  const hitBox = clickableBox(0.88, 0.58, 0.72, reminders.laptop, x, y + 0.22, z, {
    focusDistance: 1.2,
    focusYOffset: 0.16,
    snapshotSrc: "./assets/photos/laptop-screen-hearthstone.jpg"
  });
  parent.add(hitBox);
  interactiveMeshes.push(hitBox);

  const loader = new OBJLoader();
  loader.load("./assets/models/laptop/mac-laptop.obj", (laptop) => {
    const body = new THREE.MeshStandardMaterial({ color: 0x8d8a84, roughness: 0.38, metalness: 0.32 });
    const black = new THREE.MeshStandardMaterial({ color: 0x070707, roughness: 0.58 });
    const screen = new THREE.MeshStandardMaterial({ color: 0x1e2930, roughness: 0.18, emissive: 0x0e1920, emissiveIntensity: 0.28 });
    const key = new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.72 });

    laptop.traverse((child) => {
      if (!child.isMesh) return;
      child.castShadow = true;
      child.receiveShadow = true;
      const name = child.material?.name || "";
      if (name === "14___Default") child.material = black;
      else if (name.startsWith("wire_228") || name.startsWith("wire_086")) child.material = key;
      else if (name === "09___Default") child.material = screen;
      else child.material = body;
    });

    laptop.scale.setScalar(0.00745);
    laptop.rotation.y = Math.PI / 2;

    const bounds = new THREE.Box3().setFromObject(laptop);
    const center = bounds.getCenter(new THREE.Vector3());
    laptop.position.set(x - center.x, y - bounds.min.y, z - center.z);
    parent.add(laptop);
  });
}

function addPhotoFrame(parent, photoTexture, x, y, z, interactiveMeshes) {
  const group = new THREE.Group();
  const photoWidth = 0.46;
  const photoHeight = photoWidth * 0.75;
  const frameThickness = 0.045;
  const frameDepth = 0.035;
  const frameMat = new THREE.MeshStandardMaterial({ color: 0x3a2a20, roughness: 0.62, metalness: 0.04 });
  const backMat = new THREE.MeshStandardMaterial({ color: 0x7a5a3d, roughness: 0.8 });
  const photoMat = new THREE.MeshStandardMaterial({ map: photoTexture, roughness: 0.42 });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    roughness: 0.03,
    transmission: 0.25,
    transparent: true,
    opacity: 0.22
  });

  const outerWidth = photoWidth + frameThickness * 2;
  const outerHeight = photoHeight + frameThickness * 2;
  const photo = new THREE.Mesh(new THREE.PlaneGeometry(photoWidth, photoHeight), photoMat);
  photo.position.z = 0.021;
  group.add(photo);

  const glass = new THREE.Mesh(new THREE.PlaneGeometry(photoWidth, photoHeight), glassMat);
  glass.position.z = 0.024;
  group.add(glass);

  group.add(box(outerWidth, frameThickness, frameDepth, frameMat, 0, outerHeight / 2 - frameThickness / 2, 0));
  group.add(box(outerWidth, frameThickness, frameDepth, frameMat, 0, -outerHeight / 2 + frameThickness / 2, 0));
  group.add(box(frameThickness, outerHeight, frameDepth, frameMat, -outerWidth / 2 + frameThickness / 2, 0, 0));
  group.add(box(frameThickness, outerHeight, frameDepth, frameMat, outerWidth / 2 - frameThickness / 2, 0, 0));

  const back = box(outerWidth * 0.82, outerHeight * 0.82, 0.018, backMat, 0, 0, -0.026);
  group.add(back);

  group.position.set(x, y + outerHeight / 2, z);
  group.rotation.x = -0.12;
  group.rotation.y = -0.55;
  const hitBox = clickableBox(outerWidth, outerHeight, 0.018, reminders.frame, 0, 0, 0.04, {
    focusDistance: 1.0,
    snapshotSrc: "./assets/photos/img-1755.jpg"
  });
  group.add(hitBox);
  interactiveMeshes.push(hitBox);
  parent.add(group);
}

function addDecor(scene, mats, wallPhotos, interactiveMeshes) {
  const chair = new THREE.Group();
  chair.position.set(-3.9, 0.48, 1.95);
  chair.rotation.y = 0.55;
  chair.add(box(1.2, 0.36, 0.9, mats.fabric, 0, 0, 0));
  chair.add(box(1.2, 0.72, 0.22, mats.fabric, 0, 0.48, -0.47));
  chair.add(box(0.12, 0.4, 0.12, mats.dark, -0.42, -0.32, 0.28));
  chair.add(box(0.12, 0.4, 0.12, mats.dark, 0.42, -0.32, 0.28));
  scene.add(chair);

  const sideTable = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.55, 32), mats.trim);
  sideTable.position.set(-4.45, 0.32, -1.02);
  sideTable.castShadow = true;
  scene.add(sideTable);
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.22, 24, 18), new THREE.MeshStandardMaterial({ color: 0xfff5d6, emissive: 0xffce88, emissiveIntensity: 0.9 }));
  lamp.position.set(-4.45, 0.78, -1.02);
  const glow = new THREE.PointLight(0xffc985, 1.8, 4);
  glow.position.copy(lamp.position);
  glow.userData.lampLight = true;
  scene.add(lamp, glow);

  [-3.7, -2.6, -1.5].forEach((x, index) => {
    addWallPhotoFrame(scene, wallPhotos[index], mats, x, 2.24, -3.86, interactiveMeshes);
  });
}

function addWallPhotoFrame(scene, photo, mats, x, y, z, interactiveMeshes) {
  const photoHeight = 0.76;
  const photoWidth = photoHeight * photo.aspect;
  const frameThickness = 0.045;
  const outerWidth = photoWidth + frameThickness * 2;
  const outerHeight = photoHeight + frameThickness * 2;
  const photoMat = new THREE.MeshStandardMaterial({ map: photo.texture, roughness: 0.5 });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    roughness: 0.05,
    transmission: 0.2,
    transparent: true,
    opacity: 0.16
  });

  scene.add(box(outerWidth, outerHeight, 0.07, mats.trim, x, y, z - 0.045));
  const image = new THREE.Mesh(new THREE.PlaneGeometry(photoWidth, photoHeight), photoMat);
  image.position.set(x, y, z);
  image.castShadow = true;
  image.receiveShadow = true;
  scene.add(image);

  const glass = new THREE.Mesh(new THREE.PlaneGeometry(photoWidth, photoHeight), glassMat);
  glass.position.set(x, y, z + 0.004);
  scene.add(glass);

  const hitBox = clickableBox(photoWidth + 0.14, photoHeight + 0.14, 0.18, null, x, y, z + 0.02);
  hitBox.userData.clickable = { type: "wallQuiz", priority: 1, focusDistance: 1.5, snapshotSrc: photo.snapshotSrc };
  scene.add(hitBox);
  interactiveMeshes.push(hitBox);
}

function box(width, height, depth, material, x, y, z) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), material);
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function clickableBox(width, height, depth, reminder, x, y, z, options = {}) {
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(width, height, depth),
    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
  );
  mesh.position.set(x, y, z);
  mesh.userData.reminder = reminder;
  if (reminder) mesh.userData.clickable = { reminder, ...options };
  return mesh;
}

function softBox(width, height, depth, radius, material, x, y, z) {
  const mesh = new THREE.Mesh(new RoundedBoxGeometry(width, height, depth, 5, radius), material);
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}
