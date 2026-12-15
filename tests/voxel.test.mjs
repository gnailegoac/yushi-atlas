import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import vm from 'node:vm';

const asset = path => new URL('../dist/experiences/' + path, import.meta.url);
const counts = { 'zhang-qian': 11, chibi: 10, galileo: 12 };
const env = vm.createContext({ VOXEL_SCENES: {} });
env.window = env;
env.self = env;
for (const src of ['stories.js', 'voxel/routes.js', 'three.min.js',
  ...Object.keys(counts).map(id => 'voxel/' + id + '.js')]) {
  vm.runInContext(readFileSync(asset(src), 'utf8'), env, { filename: src });
}
const films = env.atlasEpisodes;
const journeys = env.ATLAS_JOURNEYS;

function coordinate(pair, label) {
  assert.ok(Array.isArray(pair) && pair.length === 2 && pair.every(Number.isFinite), label);
  assert.ok(Math.abs(pair[0]) <= 180 && Math.abs(pair[1]) <= 90, label);
}

test('voxel journeys keep every playable chapter in story order and route each leg to its own stop', () => {
  const ids = Object.keys(counts).sort();
  assert.deepEqual(Object.keys(journeys).sort(), ids);
  assert.deepEqual(Object.keys(env.VOXEL_SCENES).sort(), ids);
  assert.deepEqual(Array.from(films, film => film.id).sort(), ids);
  for (const { id, chapters, length, duration } of films) {
    const { steps, home } = journeys[id];
    coordinate(home.slice(0, 2), id);
    assert.ok(Number.isFinite(home[2]) && home[2] > 0, id);
    assert.equal(length, 18, id);
    assert.equal(duration, chapters.length * length, id);
    assert.equal(chapters.length, counts[id], id);
    assert.equal(new Set(chapters.map(c => c.id)).size, chapters.length, id);
    // A map-only stop may occur anywhere, including before the first animated chapter.
    assert.deepEqual(steps.filter(s => s.id != null).map(s => s.id), chapters.map(c => c.id), id);
    for (const [i, stop] of steps.entries()) {
      const label = id + ' stop ' + i;
      for (const key of ['date', 'place', 'actor', 'story']) assert.match(stop[key], /\S/, label + ' ' + key);
      coordinate(stop.point, label);
      assert.ok([0, 1, 2].includes(stop.shade), label);
      const path = stop.path;
      assert.ok(Array.isArray(path) && path.length !== 1, label);
      for (const p of path) coordinate(p, label);
      // Adjacent legs can follow different actors, so their endpoints need not coincide.
      if (path.length) assert.deepEqual(path.at(-1), stop.point, label);
    }
  }
});

// The chapter encoder writes a Xing/Info frame count. Check duration without
// requiring a media player or assuming the same bitrate for every chapter.
function audioSeconds(mp3, name) {
  const start = mp3.toString('ascii', 0, 3) === 'ID3'
    ? 10 + mp3.subarray(6, 10).reduce((size, b) => size * 128 + b, 0) : 0;
  assert.ok(mp3[start] === 0xff && (mp3[start + 1] & 0xfe) === 0xfa, name);
  const rate = [44100, 48000, 32000][(mp3[start + 2] >> 2) & 3];
  const header = mp3.subarray(start, start + 128);
  const pos = Math.max(header.indexOf('Info'), header.indexOf('Xing'));
  assert.ok(pos > 0 && (header.readUInt32BE(pos + 4) & 1), name);
  const frames = header.readUInt32BE(pos + 8);
  if (header.readUInt32BE(pos + 4) & 2) assert.equal(header.readUInt32BE(pos + 12), mp3.length - start, name);
  return frames * 1152 / rate;
}

test('voxel media includes a complete audio clip per chapter and all journey map textures', () => {
  const expected = [];
  for (const film of films) {
    for (const chapter of film.chapters) {
      const name = film.id + '-' + chapter.id + '.mp3';
      expected.push(name);
      const seconds = audioSeconds(readFileSync(asset('voxel/audio/' + name)), name);
      assert.ok(Math.abs(seconds - film.length) < 0.12, name + ' has ' + seconds + ' seconds');
    }
  }
  const files = readdirSync(asset('voxel/audio/')).filter(name => name.endsWith('.mp3'));
  assert.deepEqual(files.sort(), expected.sort());
  for (const path of ['../assets/geo/globe/earth-preview.webp', '../assets/geo/globe/earth.webp',
    '../assets/geo/globe/earth-asia.webp', 'voxel/italy.webp','voxel/jingzhou.webp']) {
    const data = readFileSync(asset(path));
    assert.equal(data.toString('ascii', 0, 4), 'RIFF', path);
    assert.equal(data.toString('ascii', 8, 12), 'WEBP', path);
    assert.equal(data.readUInt32LE(4) + 8, data.length, path);
  }
});

function snapshot(scene, stage, time, chapter) {
  const label = chapter + ' at ' + time + 's';
  stage.update(time);
  const { eye, target, fov } = stage.camera(time);
  for (const v of [eye, target]) assert.ok(v.length === 3 && v.every(Number.isFinite), label);
  assert.ok(eye.some((n, i) => n !== target[i]) && fov > 0 && fov < 180, label);
  scene.updateMatrixWorld(true);
  const hash = createHash('sha256');
  let instances = 0;
  scene.traverseVisible(mesh => {
    if (!mesh.isInstancedMesh) return;
    const { count, instanceMatrix } = mesh;
    assert.ok(Number.isInteger(count) && count >= 0 && count <= instanceMatrix.count, label);
    if (!count) return;
    // The unused tail of an instance buffer may still contain data from a prior shot.
    const data = instanceMatrix.array.subarray(0, count * 16);
    assert.ok(data.every(Number.isFinite) && mesh.matrixWorld.elements.every(Number.isFinite), label);
    // Three applies both transforms. A planet rotates as a single mesh, while
    // the individual voxels of a walking figure move relative to the mesh.
    hash.update(String(count) + ':').update(new Float64Array(mesh.matrixWorld.elements)).update(data);
    instances += count;
  });
  assert.ok(instances > 0, label);
  return { matrices: hash.digest('hex'), eye: [...eye], target: [...target], fov };
}

for (const film of films) {
  test('voxel ' + film.id + ' scenes animate and seek deterministically in Three.js', () => {
    for (const chapter of film.chapters) {
      const scene = new env.THREE.Scene();
      const stage = env.VOXEL_SCENES[film.id](env.THREE, scene, chapter);
      const [near, far] = stage.radius;
      assert.ok(near > 0 && far > near && Number.isFinite(far) && Number.isFinite(stage.floor), chapter.id);
      const frame = t => snapshot(scene, stage, t, chapter.id);
      const times = [0, 7.25, 14.5, film.length];
      const frames = times.map(frame);
      assert.ok(new Set(frames.map(f => f.matrices)).size > 1, chapter.id + ' static');
      for (const i of [1, 2, 0]) {
        assert.deepEqual(frame(times[i]), frames[i], chapter.id + ' seek to ' + times[i]);
      }
    }
  });
}
