import assert from "node:assert/strict";
import { test } from "node:test";
import {
  CUBE_FACE_ROTATIONS,
  INITIAL_INSPECTOR_ROTATION,
  getCubeFrontFace,
  getCubeArrowDirection,
  stepCubeKeyboard,
  CUBE_KEY_NUDGE,
  stepCubeInertia,
} from "../src/lib/cube-inspector-math.ts";

test("each quick-snap orientation puts its corresponding face toward the viewer", () => {
  assert.equal(getCubeFrontFace(INITIAL_INSPECTOR_ROTATION), "front");
  for (const [face, rotation] of Object.entries(CUBE_FACE_ROTATIONS)) {
    assert.equal(getCubeFrontFace(rotation), face);
    assert.equal(
      getCubeFrontFace({ x: rotation.x + 360, y: rotation.y - 720 }),
      face,
    );
  }
});

test("keyboard taps ease toward a small nudge without rounding existing angles", () => {
  const direction = getCubeArrowDirection("ArrowRight");
  const target = {
    x: INITIAL_INSPECTOR_ROTATION.x,
    y: INITIAL_INSPECTOR_ROTATION.y + direction.y * CUBE_KEY_NUDGE,
  };
  let step = stepCubeKeyboard(
    INITIAL_INSPECTOR_ROTATION,
    target,
    new Set(),
    1 / 60,
  );
  assert.equal(step.rotation.x, INITIAL_INSPECTOR_ROTATION.x);
  assert.ok(
    step.rotation.y > INITIAL_INSPECTOR_ROTATION.y &&
      step.rotation.y < target.y,
  );
  for (let i = 0; i < 90; i++)
    step = stepCubeKeyboard(step.rotation, step.target, new Set(), 1 / 60);
  assert.deepEqual(step.rotation, target);
  assert.equal(step.settled, true);
  assert.deepEqual(getCubeArrowDirection("ArrowUp"), { x: -1, y: 0 });
  assert.deepEqual(getCubeArrowDirection("ArrowDown"), { x: 1, y: 0 });
  assert.deepEqual(getCubeArrowDirection("ArrowLeft"), { x: 0, y: -1 });
  assert.equal(getCubeArrowDirection("Tab"), null);
});

test("held keys rotate continuously, opposing keys cancel, and frame rate does not change total travel", () => {
  const simulate = (fps) => {
    let rotation = { x: 0, y: 0 },
      target = { x: 0, y: 0 };
    for (let i = 0; i < fps; i++) {
      const step = stepCubeKeyboard(
        rotation,
        target,
        new Set(["ArrowRight", "ArrowUp"]),
        1 / fps,
      );
      rotation = step.rotation;
      target = step.target;
    }
    for (let i = 0; i < fps * 2; i++) {
      const step = stepCubeKeyboard(rotation, target, new Set(), 1 / fps);
      rotation = step.rotation;
    }
    return rotation;
  };
  const slow = simulate(30),
    fast = simulate(120);
  assert.ok(Math.abs(slow.x + 60) < 1e-8 && Math.abs(slow.y - 60) < 1e-8);
  assert.ok(
    Math.abs(slow.x - fast.x) < 1e-8 && Math.abs(slow.y - fast.y) < 1e-8,
  );
  const opposing = stepCubeKeyboard(
    { x: 0, y: 0 },
    { x: 0, y: 0 },
    new Set(["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"]),
    0.05,
  );
  assert.deepEqual(opposing.rotation, { x: 0, y: 0 });
});

test("inertia damps smoothly and travels the same distance at 30 and 120 FPS", () => {
  const simulate = (fps) => {
    let state = { rotation: { x: 0, y: 0 }, velocity: { x: 180, y: -360 } };
    for (let i = 0; i < fps; i++)
      state = stepCubeInertia(state.rotation, state.velocity, 1 / fps, false);
    return state;
  };
  const slow = simulate(30),
    fast = simulate(120);
  for (const axis of ["x", "y"]) {
    assert.ok(Math.abs(slow.rotation[axis] - fast.rotation[axis]) < 1e-8);
    assert.ok(Math.abs(slow.velocity[axis] - fast.velocity[axis]) < 1e-8);
    assert.ok(Math.abs(fast.velocity[axis]) < 7);
  }
  const idle = stepCubeInertia({ x: 0, y: 0 }, { x: 0, y: 0 }, 0.05, true);
  assert.ok(idle.rotation.x > 0 && idle.rotation.y > 0);
  const stalled = stepCubeInertia(
    { x: 0, y: 0 },
    { x: 180, y: 360 },
    99,
    false,
  );
  assert.ok(
    stalled.rotation.y < 20,
    "a background-tab delay cannot create a huge spin",
  );
  assert.deepEqual(
    stepCubeInertia({ x: 1, y: 2 }, { x: 0, y: 0 }, NaN, false).rotation,
    { x: 1, y: 2 },
  );
});

test("lab entries fill front/right/back/left without modifying the selected-project registry", async () => {
  const { labProjects, getLabFaceSlots, CUBE_FACES } =
    await import("../src/data/cube-config.ts");
  const { PROJECTS_REGISTRY } =
    await import("../src/data/projects.registry.ts");
  const slots = getLabFaceSlots();
  assert.deepEqual(
    slots.map(({ id }) => id),
    ["front", "right", "back", "left"],
  );
  assert.equal(slots[0].project.title, "Vivi's Dream");
  assert.deepEqual(slots[0].previewImage, labProjects[0].previewImage);
  assert.equal(
    slots[0].previewImage.src,
    "/images/lab/vivis-dream-preview.png",
  );
  assert.ok(slots[0].previewImage.alt.length > 0);
  assert.equal(
    slots[0].project.videoDemoUrl,
    "https://www.youtube-nocookie.com/embed/OFzxl3kdh3c?autoplay=1&rel=0",
  );
  assert.ok(slots.slice(1).every((slot) => !slot.project?.videoDemoUrl));
  assert.deepEqual(
    slots.slice(1).map((slot) => slot.previewImage?.src),
    [
      "/images/lab/rater-ready-preview.png",
      "/images/lab/civicspec-preview.png",
      undefined,
    ],
  );
  assert.equal(
    slots[0].project.liveUrl,
    "https://mic-sp.github.io/NC-Project-Week1/",
  );
  assert.deepEqual(
    slots
      .slice(1)
      .map(({ eyebrow, kind, project }) => [
        eyebrow,
        kind,
        project?.title,
        project?.statusBadge,
      ]),
    [
      [
        "02 // CAPSTONE // ALPHA",
        "lab",
        "RaterReady",
        "Closed Alpha · Launching Dec 2026",
      ],
      [
        "03 // IN DEVELOPMENT",
        "lab",
        "CivicSpec",
        "In Development · Pre-Release",
      ],
      ["04 // R&D QUEUE", "queue", undefined, undefined],
    ],
  );
  for (const { project, previewImage } of slots.slice(1, 3)) {
    assert.equal(project.liveUrl, undefined);
    assert.equal(project.repoUrl, undefined);
    assert.deepEqual(previewImage, project.previewImage);
    assert.ok(previewImage.alt);
  }
  const future = { ...labProjects[0], id: "next-lab", title: "Next Lab" };
  const expanded = getLabFaceSlots([...labProjects, future]);
  assert.equal(expanded[3].project, future);
  assert.equal(expanded[3].eyebrow, "04 // LAB BUILD");
  assert.deepEqual(
    CUBE_FACES.map(({ id }) => id),
    ["front", "right", "back", "left", "top", "bottom"],
  );
  assert.equal(
    PROJECTS_REGISTRY.some(({ id }) => id === "vivis-dream"),
    false,
  );
});
