// 顺序与树上的 12 个挂饰对应。两步组合既不是三步组合的前缀，也不是其后缀。
export const SEQUENCES = [
  ['fist', 'open', 'pinch'],
  ['open', 'fist'],
  ['fist', 'pinch'],
  ['pinch', 'open'],
  ['open', 'swipe'],
  ['swipe', 'fist'],
  ['swipe', 'pinch'],
  ['pinch', 'both'],
  ['both', 'fist'],
  ['open', 'both', 'pinch'],
  ['pinch', 'swipe', 'both'],
  ['both', 'open', 'both'],
];

const WINDOW_MS = 5000;

// 保留每个动作自己的时间，重叠组合从各自的首步起算。
export class SequenceTracker {
  constructor() { this.reset(); }

  reset() {
    this.steps = [];
    this.candidates = [];
  }

  expire(nowMs = performance.now()) {
    if (this.steps.length && nowMs - this.steps[0].time > WINDOW_MS) return this.push(null, nowMs);
    return { matched: -1, failed: [], progress: this.steps.map(step => step.gesture) };
  }

  push(gesture, nowMs = performance.now()) {
    const previous = this.candidates;
    const previousLength = this.steps.length;
    this.steps = this.steps.filter(step => nowMs - step.time <= WINDOW_MS);
    if (gesture) this.steps.push({ gesture, time: nowMs });

    let matched = -1;
    let failed = [];
    while (this.steps.length) {
      const progress = this.steps.map(step => step.gesture);
      const candidates = [];
      SEQUENCES.forEach((sequence, index) => {
        if (!progress.every((name, i) => name === sequence[i])) return;
        if (sequence.length === progress.length) matched = index;
        else candidates.push(index);
      });
      if (candidates.length) {
        if (matched < 0 && progress.length < previousLength + Number(!!gesture)) failed = previous;
        // 刚完成的末步也可作下个组合的首步，但不应因此在 5 秒后提示失败。
        this.candidates = matched < 0 ? candidates : [];
        return { matched, failed, progress };
      }
      this.steps.shift();
    }
    this.reset();
    return { matched, failed: matched < 0 ? previous : [], progress: [] };
  }
}

const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

function measureHand(points, aspect) {
  // 统一到以图像宽度为单位的坐标，适用于横竖屏及左右手。
  const p = points.map(({ x, y }) => ({ x, y: y / aspect }));
  const d = (i, j) => distance(p[i], p[j]);
  const palm = (d(5, 17) + d(0, 9)) / 2;
  if (palm < 0.02) return null;
  const center = {
    x: (p[0].x + p[5].x + p[9].x + p[13].x + p[17].x) / 5,
    y: (p[0].y + p[5].y + p[9].y + p[13].y + p[17].y) / 5,
  };
  // 四指分别检查伸直程度和朝向，避免手掌转动时依赖固定的上下关系。
  const tips = [8, 12, 16, 20];
  const straight = tips.filter(tip => {
    const length = d(tip, tip-1) + d(tip-1, tip-2) + d(tip-2, tip-3);
    return d(tip, tip-3) > length * 0.86 && d(0, tip) > d(0, tip-2) + palm * 0.16;
  }).length;
  const thumbOut = d(4, 5) > palm * 0.48 && d(4, 17) > d(5, 17) + palm * 0.15;
  const folded = tips.every(i => distance(p[i], center) < palm * 0.9);
  let pose = null;
  // 握拳时拇指与食指也常重叠，先排除四指内扣、拇指收拢的情况。
  if (straight === 0 && folded && !thumbOut) pose = 'fist';
  else if (d(4, 8) < palm * 0.36 && (straight > 0 || !folded)) pose = 'pinch';
  else if (straight === 4 && thumbOut) pose = 'open';
  return { pose, center, canWave: straight >= 3 && pose !== 'pinch' };
}

export class GestureRecognizer {
  constructor({ onGesture, onRotate, onStatus } = {}) {
    this.onGesture = onGesture;
    this.onRotate = onRotate;
    this.onStatus = onStatus;
    this.reset();
  }

  reset() {
    if (this.active) this.onStatus?.(null);
    this.active = this.pending = null;
    this.frames = 0;
    this.history = [];
    this.waveUntil = -Infinity;
  }

  wave(center, now) {
    const last = this.history.at(-1);
    if (last && (now - last.time > 250 || distance(last, center) > 0.22)) {
      this.history = [];
      this.waveUntil = -Infinity;
    }
    this.history = this.history.filter(sample => now - sample.time <= 300);
    this.history.push({ ...center, time: now });
    if (this.history.length < 3) return false;
    const start = this.history[0];
    const dx = start.x - center.x; // 预览镜像后，向右为正。
    const horizontal = Math.abs(dx) > Math.abs(start.y - center.y) * 1.5;
    const moving = horizontal && Math.abs(dx) > 0.09;
    if (moving) {
      const delta = now > this.waveUntil ? dx : last.x - center.x;
      this.onRotate?.(Math.max(-0.6, Math.min(0.6, delta * 4)));
      this.waveUntil = now + 140;
    }
    return now <= this.waveUntil;
  }

  update(hands, nowMs = performance.now(), aspect = 1) {
    const poses = hands.filter(p => p?.length === 21)
      .map(p => measureHand(p, aspect)).filter(Boolean);
    let pose = poses.find(hand => hand.pose)?.pose ?? null;
    if (poses.length === 1 && poses[0].canWave) {
      if (this.wave(poses[0].center, nowMs)) pose = 'swipe';
    } else {
      this.history = [];
      this.waveUntil = -Infinity;
      if (poses.length === 2 && poses.every(hand => hand.pose === 'open')) pose = 'both';
    }

    // 先等运动方向稳定再提交张手，免得挥手和双手入镜时额外触发单掌。
    if (pose !== this.pending || !this.frames || nowMs - this.lastTime > 350) {
      this.pending = pose;
      this.since = nowMs;
      this.frames = 0;
    }
    this.lastTime = nowMs;
    this.frames++;
    if (this.active === pose) return;
    const delay = pose === 'open' ? 240 : pose === 'swipe' ? 0 : 140;
    if (pose !== 'swipe' && (this.frames < 3 || nowMs - this.since < delay)) return;
    this.active = pose;
    this.onStatus?.(pose);
    if (pose) this.onGesture?.(pose);
  }
}

// 仅在用户启用摄像头，或显式请求图片识别时加载。
const VISION = '@mediapipe/tasks-vision@0.10.21';
const SOURCES = ['https://gcore.jsdelivr.net/npm/', 'https://unpkg.com/'];
const MODEL_ROOT = 'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/';
const MODEL_HASH = 'sha256-+8KjAIDDxVcJO13fwzRpgTLrNBBEzO4yLM+LzzYHzeE=';

// getUserMedia 和 MediaPipe 初始化无法直接取消，晚到的资源也需要释放。
function withTimeout(promise, ms, message, release) {
  return new Promise((resolve, reject) => {
    let expired = false;
    const timer = setTimeout(() => {
      expired = true;
      reject(new Error(message));
    }, ms);
    promise.then(value => {
      clearTimeout(timer);
      if (expired) release?.(value);
      else resolve(value);
    }, error => {
      clearTimeout(timer);
      reject(error);
    });
  });
}

async function loadModel() {
  // 官方地址连接中断时重试一次，备用别名只接受与版本 1 完全一致的内容。
  for (const version of ['1', 'latest']) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 20000);
    try {
      const response = await fetch(MODEL_ROOT + version + '/hand_landmarker.task', {
        signal: controller.signal, integrity: MODEL_HASH,
      });
      if (!response.ok) throw new Error('HTTP ' + response.status);
      return new Uint8Array(await response.arrayBuffer());
    } catch (cause) {
      if (version === 'latest') throw new Error('手部模型下载失败，请检查网络连接', { cause });
    } finally {
      clearTimeout(timer);
    }
  }
}

async function loadRuntime(base) {
  const { FilesetResolver, HandLandmarker } = await import(base + '/vision_bundle.mjs');
  const fileset = await FilesetResolver.forVisionTasks(base + '/wasm');
  return { HandLandmarker, fileset };
}

export async function createLandmarker(runningMode = 'VIDEO') {
  const model = loadModel();
  for (const source of SOURCES) {
    try {
      const [buffer, { HandLandmarker, fileset }] = await Promise.all([
        model,
        withTimeout(loadRuntime(source + VISION), 12000, '手势识别库加载超时'),
      ]);
      return await withTimeout(HandLandmarker.createFromOptions(fileset, {
        baseOptions: { modelAssetBuffer: buffer },
        runningMode,
        numHands: 2,
        // The photo and video tests pass at the 0.5 operating point.
        minHandDetectionConfidence: 0.5,
        minHandPresenceConfidence: 0.5,
        minTrackingConfidence: 0.5,
      }), source === SOURCES[0] ? 24000 : 75000, '手势识别初始化超时', detector => detector.close());
    } catch (cause) {
      await model; // 两个 CDN 使用同一份官方模型，模型不可达时直接报告。
      if (source === SOURCES.at(-1)) throw new Error('无法启动手势识别，请检查网络或浏览器支持', { cause });
    }
  }
}

const BONES = [
  [0, 1, 2, 3, 4], [0, 5, 6, 7, 8], [5, 9, 10, 11, 12],
  [9, 13, 14, 15, 16], [13, 17, 18, 19, 20], [17, 0],
];

function drawHands(ctx, hands) {
  const { width, height } = ctx.canvas;
  const unit = Math.min(width, height) / 240;
  ctx.clearRect(0, 0, width, height);
  ctx.lineWidth = 1.4 * unit;
  ctx.lineJoin = 'round';
  for (const hand of hands) {
    ctx.strokeStyle = '#79f8d8';
    ctx.beginPath();
    for (const [start, ...path] of BONES) {
      ctx.moveTo(hand[start].x * width, hand[start].y * height);
      for (const index of path) ctx.lineTo(hand[index].x * width, hand[index].y * height);
    }
    ctx.stroke();
    hand.forEach(({ x, y }, i) => {
      ctx.fillStyle = i && i % 4 === 0 ? '#ffe286' : '#ffffff';
      ctx.beginPath();
      ctx.arc(x * width, y * height, unit * 2.3, 0, Math.PI * 2);
      ctx.fill();
    });
  }
}

function stopTracks(stream) {
  stream.getTracks().forEach(track => track.stop());
}

export async function startCamera({ video, canvas, recognizer, onError, signal }) {
  if (!navigator.mediaDevices?.getUserMedia) throw new Error('请通过 HTTPS 或 localhost 打开并允许使用摄像头');
  const ctx = canvas.getContext('2d');
  let detector, stream, frameId, stopped = false;
  let lastFrame = -Infinity, lastVideoTime = -1;
  let cancelStart;
  const cancelled = new Promise((_, reject) => { cancelStart = reject; });

  function stop() {
    if (stopped) return;
    stopped = true;
    cancelStart(new DOMException('已停止摄像头', 'AbortError'));
    signal?.removeEventListener('abort', stop);
    window.removeEventListener('pagehide', stop);
    cancelAnimationFrame(frameId);
    if (stream) {
      stream.getVideoTracks().forEach(track => track.removeEventListener('ended', disconnected));
      stopTracks(stream);
      if (video.srcObject === stream) video.srcObject = null;
    }
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    recognizer.reset?.();
    detector?.close();
  }

  function disconnected() {
    stop();
    onError?.(new Error('摄像头连接已中断'));
  }

  function tick(now) {
    if (stopped) return;
    try {
      // 独立于树的渲染频率，最多约 24 次推理/秒，跳过重复视频帧。
      if (video.readyState >= 2 && video.currentTime !== lastVideoTime && now - lastFrame >= 1000 / 24) {
        lastFrame = now;
        lastVideoTime = video.currentTime;
        const { landmarks } = detector.detectForVideo(video, now);
        // 画布保留原始像素比例，裁切和镜像与 video 一并交给 CSS。
        if (canvas.width !== video.videoWidth) canvas.width = video.videoWidth;
        if (canvas.height !== video.videoHeight) canvas.height = video.videoHeight;
        drawHands(ctx, landmarks);
        recognizer.update(landmarks, now, canvas.width / canvas.height);
      }
      if (!stopped) frameId = requestAnimationFrame(tick);
    } catch (error) {
      stop();
      onError?.(error);
    }
  }

  async function initialize() {
    const media = await withTimeout(navigator.mediaDevices.getUserMedia({
      audio: false,
      video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } },
    }), 45000, '摄像头授权超时', stopTracks);
    if (stopped) return stopTracks(media);
    stream = media;
    stream.getVideoTracks().forEach(track => track.addEventListener('ended', disconnected));
    video.muted = true;
    video.playsInline = true;
    video.srcObject = stream;
    await withTimeout(video.play(), 10000, '摄像头预览超时');
    if (stopped) return;
    const instance = await createLandmarker();
    if (stopped) return instance.close();
    detector = instance;
    frameId = requestAnimationFrame(tick);
    return { stop };
  }

  signal?.throwIfAborted();
  signal?.addEventListener('abort', stop, { once: true });
  window.addEventListener('pagehide', stop);
  try {
    return await Promise.race([initialize(), cancelled]);
  } catch (error) {
    stop();
    throw error;
  }
}
