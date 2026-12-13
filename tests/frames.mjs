// Node 20+，安装 playwright 后执行 node tests/frames.mjs。
// Windows 默认使用 Edge，其他平台默认使用 Playwright Chromium，可用 PW_CHANNEL 指定。
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
const { chromium } = createRequire(import.meta.url)('playwright');

// MediaPipe 官方视觉测试数据
// https://github.com/google-ai-edge/mediapipe/blob/master/mediapipe/tasks/testdata/vision/BUILD
const fixtures = ['fist', 'right_hands', 'left_hands', 'pointing_up', 'thumb_up', 'victory'];
const sources = Object.fromEntries(fixtures.map(name =>
  [name, 'https://storage.googleapis.com/mediapipe-assets/' + name + '.jpg']));
// faceofwiki, OK Hand Gesture (cropped), CC0
// https://commons.wikimedia.org/wiki/File:OK_Hand_Gesture_(cropped).jpg
sources.ok = 'https://upload.wikimedia.org/wikipedia/commons/e/e5/OK_Hand_Gesture_(cropped).jpg';

const browser = await chromium.launch({
  channel: process.env.PW_CHANNEL || (process.platform === 'win32' ? 'msedge' : undefined),
});
try {
  const page = await browser.newPage({ permissions: [] });
  const base = 'http://127.0.0.1/';
  // 在浏览器内提供隔离的测试页。禁用摄像头和麦克风，无需本地服务器。
  await page.route(base, route => route.fulfill({
    headers: { 'Permissions-Policy': 'camera=(), microphone=()' },
    contentType: 'text/html', body: '<!doctype html><title>Hand frames</title>',
  }));
  await page.route(base + 'gestures.js', route => route.fulfill({
    path: fileURLToPath(new URL('../gestures.js', import.meta.url)),
  }));
  // 可选 FRAME_FIXTURES 指向本地 JPG 目录（Wikimedia 图片另存为 ok.jpg）。
  for (const name of Object.keys(sources)) {
    if (process.env.FRAME_FIXTURES) {
      const filename = name + '.jpg';
      await page.route(base + filename, route => route.fulfill({
        path: join(process.env.FRAME_FIXTURES, filename),
      }));
      sources[name] = base + filename;
    }
  }
  page.on('requestfailed', r => console.warn(r.url(), r.failure().errorText));
  await page.goto(base);
  const result = await page.evaluate(async urls => {
    const { createLandmarker, GestureRecognizer, SequenceTracker, SEQUENCES } = await import('/gestures.js');
    const photos = {};
    await Promise.all(Object.entries(urls).map(async ([name, url]) => {
      const image = new Image();
      image.crossOrigin = 'anonymous';
      image.src = url;
      await image.decode().catch(() => { throw new Error('无法读取测试图 ' + url); });
      photos[name] = image;
    }));

    const detector = await createLandmarker('VIDEO');
    const canvas = document.createElement('canvas');
    canvas.width = 640;
    canvas.height = 480;
    const ctx = canvas.getContext('2d');
    const clips = {};
    let timestamp = 0;
    // 复用真实照片构造 20 fps 视频帧，所有地标均由模型逐帧计算。
    function clip(name, photo, dx = 0) {
      const frames = clips[name] = [];
      for (let i = 0; i < 12; i++) {
        ctx.fillStyle = 'white';
        ctx.fillRect(0, 0, 640, 480);
        if (photo === 'single') {
          // 仅取 right_hands 右半边的正向手掌。
          ctx.drawImage(photos.right_hands, 360, 0, 360, 382, 160 + dx * (i - 5.5), 70, 320, 340);
        } else if (photo) {
          const img = photos[photo];
          const scale = Math.min(640 / img.width, 480 / img.height);
          const w = img.width * scale, h = img.height * scale;
          ctx.drawImage(img, (640 - w) / 2, (480 - h) / 2, w, h);
        }
        frames.push(detector.detectForVideo(canvas, timestamp += 50).landmarks);
      }
    }
    try {
      clip('empty');
      clip('fist', 'fist');
      clip('open', 'single');
      clip('pinch', 'ok');
      clip('both', 'right_hands');
      clip('bothLeft', 'left_hands');
      clip('swipe', 'single', -23);
      clip('reverse', 'single', 23);
      for (const name of ['pointing_up', 'thumb_up', 'victory']) clip(name, name);
    } finally {
      detector.close();
    }

    function replay(names) {
      const events = [], matches = [];
      let now = 0, rotation = 0;
      const tracker = new SequenceTracker();
      const recognizer = new GestureRecognizer({
        onRotate(delta) { rotation += delta; },
        onGesture(gesture) {
          events.push(gesture);
          const { matched } = tracker.push(gesture, now);
          if (matched >= 0) matches.push(matched);
        },
      });
      for (const name of names) {
        for (const hands of clips[name]) recognizer.update(hands, now += 50, 640 / 480);
      }
      return { events, rotation, matches };
    }
    const samples = Object.entries(clips).map(([name, frames]) => ({
      name, hands: frames.map(f => f.length).join(''), ...replay([name]),
    }));
    return { samples, sequences: SEQUENCES.map(names => ({ names, ...replay(names) })) };
  }, sources);

  console.table(result.samples);
  const expected = { fist: 'fist', open: 'open', pinch: 'pinch', both: 'both',
    bothLeft: 'both', swipe: 'swipe', reverse: 'swipe' };
  for (const { name, hands, events, rotation } of result.samples) {
    assert.equal(hands.at(-1), name === 'empty' ? '0' : expected[name] === 'both' ? '2' : '1', name);
    assert.deepEqual(events, expected[name] ? [expected[name]] : [], name);
    assert.equal(Math.sign(rotation), name === 'swipe' ? 1 : name === 'reverse' ? -1 : 0, name);
  }
  assert.equal(result.sequences.length, 12);
  for (const [i, { names, events, matches }] of result.sequences.entries()) {
    assert.deepEqual(events, names, names.join(' → '));
    assert.deepEqual(matches, [i], names.join(' → '));
  }
  console.log('通过 11 段视频帧测试和 12 组手势序列回放。');
} finally {
  await browser.close();
}
