
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { exerciseAnimationRegistry } from "./exerciseAnimationRegistry.js";
// ======================================
// 1. VARIABLES
// ======================================

let scene, camera, renderer;
let trainer;
let mixer;
let clock;
let activeAction = null;
let animationType = "squat";
let resizeObserver;
let animationFrame;
let trainerAnimations = [];
let loadRequest = 0;

// ======================================
// 2. EXERCISE ANIMATION MATCHING
// ======================================

function normalizeName(name) {
    return (name || "")
        .toLowerCase()
        .replace(/[^a-z0-9]/g, "");
}

function findExerciseAnimation(exerciseId) {

    const animationInfo = exerciseAnimationRegistry[exerciseId];

    if (!animationInfo || !animationInfo.clipName) {
        return null;
    }

    const targetName = normalizeName(animationInfo.clipName);

    // Exact clip matching only
    return trainerAnimations.find(clip =>
        normalizeName(clip.name) === targetName
    ) || null;
}

// ======================================
// 3. PLAY EXERCISE ANIMATION
// ======================================

function playExerciseAnimation(exerciseId) {

    if (!mixer || !trainer) return false;

    const clip = findExerciseAnimation(exerciseId);

    if (!clip) {

        console.warn(
            "Exact 3D animation is not available for:",
            exerciseId
        );

        return false;
    }

    const newAction = mixer.clipAction(clip);

    // Don't restart the same exercise unnecessarily
    if (activeAction === newAction) return true;

    newAction.reset();
    newAction.setLoop(THREE.LoopRepeat);
    newAction.clampWhenFinished = false;

    if (activeAction) {
        newAction.crossFadeFrom(activeAction, 0.35, true);
    } else {
        newAction.fadeIn(0.35);
    }

    newAction.play();

    activeAction = newAction;

    console.log("Playing exercise:", clip.name);

    return true;
}
// ======================================
// 4. LOAD GENDER-BASED TRAINER
// ======================================

function loadTrainer(gender) {

    const currentRequest = loadRequest;
    const loader = new GLTFLoader();

   const selectedGender = "female";

const modelPath = "/models/female-trainer.glb";

    loader.load(
        modelPath,

        function (gltf) {

            // Ignore an older model if another was selected
            if (currentRequest !== loadRequest) return;

            trainer = gltf.scene;
            trainerAnimations = gltf.animations || [];
            activeAction = null;

            // Keep original model orientation
            trainer.rotation.set(0, 0, 0);

            // Materials and shadows
            trainer.traverse(object => {

                if (!object.isMesh) return;

                object.castShadow = true;
                object.receiveShadow = true;

                const materials = Array.isArray(object.material)
                    ? object.material
                    : [object.material];

                materials.forEach(material => {

                    if (
                        material &&
                        material.name &&
                        material.name.toLowerCase().startsWith("shell_")
                    ) {
                        material.color.set("#FFFFFF");
                        material.needsUpdate = true;
                    }

                    if (material) {
                        console.log("Trainer Material:", material.name);
                    }
                });
            });

            // Scale model while preserving proportions
            const originalBox = new THREE.Box3().setFromObject(trainer);
            const originalSize = originalBox.getSize(new THREE.Vector3());

            const maxDimension = Math.max(
                originalSize.x,
                originalSize.y,
                originalSize.z
            );

            if (maxDimension > 0) {
                trainer.scale.setScalar(1.8 / maxDimension);
            }

            // Center model and place feet on floor
            const finalBox = new THREE.Box3().setFromObject(trainer);
            const center = finalBox.getCenter(new THREE.Vector3());

            trainer.position.x -= center.x;
            trainer.position.z -= center.z;
            trainer.position.y -= finalBox.min.y;

            scene.add(trainer);

            // Animation system
            mixer = new THREE.AnimationMixer(trainer);

            console.log("Available Trainer Animations:");

            trainerAnimations.forEach(clip => {
                console.log(clip.name);
            });

            // Play currently selected exercise
            playIdleAnimation();

            console.log(selectedGender + " 3D Trainer Loaded!");
        },

        function (xhr) {

            if (xhr.total) {
                console.log(
                    "Loading Trainer:",
                    Math.round((xhr.loaded / xhr.total) * 100) + "%"
                );
            }
        },

        function (error) {

            if (currentRequest !== loadRequest) return;

            console.error("Trainer Loading Error:", error);

            const container =
                document.getElementById("trainer3DCanvas");

            if (container) {
                container.innerHTML =
                    "<p>Unable to load 3D Trainer. Check your model file.</p>";
            }
        }
    );
}

// ======================================
// 5. INITIALIZE 3D TRAINER
// ======================================

export function initTrainer3D(gender = "female") {

    const container =
        document.getElementById("trainer3DCanvas");

    if (!container) return;

    // Stop previous animation loop
    loadRequest++;

    if (animationFrame) {
        cancelAnimationFrame(animationFrame);
    }

    if (resizeObserver) {
        resizeObserver.disconnect();
    }

    if (renderer) {
        renderer.dispose();
        renderer.domElement.remove();
    }

    // Scene
    scene = new THREE.Scene();
    scene.background = new THREE.Color("#f2f6f0");

    // Camera - keep this framing unchanged
    camera = new THREE.PerspectiveCamera(
        35,
        container.clientWidth / (container.clientHeight || 380),
        0.1,
        100
    );

    camera.position.set(0, 1.1, 4.5);
    camera.lookAt(0, 0.85, 0);

    // Renderer
    renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true
    });

    renderer.setPixelRatio(
        Math.min(window.devicePixelRatio, 2)
    );

    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;

    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    // Lighting
    scene.add(
        new THREE.AmbientLight(0xffffff, 2)
    );

    const light = new THREE.DirectionalLight(0xffffff, 3);

    light.position.set(3, 5, 4);
    light.castShadow = true;

    scene.add(light);

    // Floor
    const floor = new THREE.Mesh(
        new THREE.CircleGeometry(1.5, 48),
        new THREE.MeshStandardMaterial({
            color: "#e1eade"
        })
    );

    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.02;
    floor.receiveShadow = true;

    scene.add(floor);

    // Reset trainer
    mixer = null;
    trainer = null;
    trainerAnimations = [];
    activeAction = null;

    // Load selected gender
    loadTrainer("female");
    clock = new THREE.Clock();

    // Responsive canvas
    function resize() {

        const width = container.clientWidth;
        const height = container.clientHeight || 380;

        camera.aspect = width / height;
        camera.updateProjectionMatrix();

        renderer.setSize(width, height);
    }

    resize();

    resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(container);

    // Animation loop
    function animate() {

        animationFrame = requestAnimationFrame(animate);

        const delta = clock.getDelta();

        if (mixer) {
            mixer.update(delta);
        }

        renderer.render(scene, camera);
    }

    animate();
}


// ======================================
// 6. CHANGE EXERCISE
// ======================================

export function setTrainerExercise(exerciseId) {

    // Rest always uses Idle animation
    if (exerciseId === "rest") {
        return playIdleAnimation();
    }

    const animationInfo = exerciseAnimationRegistry[exerciseId];

    if (!animationInfo) {

        console.warn(
            "Exercise ID not found:",
            exerciseId
        );

        return false;
    }

    if (!animationInfo.clipName) {

        console.warn(
            "3D animation coming soon for:",
            exerciseId
        );

        playIdleAnimation();

        return false;
    }

    const clip = findExerciseAnimation(exerciseId);

    if (!clip) {

        console.warn(
            "Exact matching animation clip not found:",
            animationInfo.clipName
        );

        playIdleAnimation();

        return false;
    }

    animationType = exerciseId;

    return playExerciseAnimation(exerciseId);
}
// ======================================
// PLAY IDLE / REST ANIMATION
// ======================================

function playIdleAnimation() {

    if (!mixer || !trainer) return false;

    const idleClip = trainerAnimations.find(clip =>
        normalizeName(clip.name) === "idle"
    );

    if (!idleClip) {
        console.warn("Idle animation not found.");
        return false;
    }

    const idleAction = mixer.clipAction(idleClip);

    if (activeAction === idleAction) return true;

    idleAction.reset();
    idleAction.setLoop(THREE.LoopRepeat);
    idleAction.clampWhenFinished = false;

    if (activeAction) {
        idleAction.crossFadeFrom(activeAction, 0.35, true);
    } else {
        idleAction.fadeIn(0.35);
    }

    idleAction.play();

    activeAction = idleAction;

    console.log("Playing Idle / Rest animation.");

    return true;
}