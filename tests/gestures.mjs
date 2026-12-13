import test from 'node:test';
import assert from 'node:assert/strict';
import { SEQUENCES, SequenceTracker, GestureRecognizer, startCamera } from '../gestures.js';

test('十二个组合可各自完成，长度为 2 或 3，没有重复、连续同动作或提前命中', () => {
  assert.equal(SEQUENCES.length, 12);
  SEQUENCES.forEach((sequence, i) => {
    const tracker = new SequenceTracker();
    assert.ok([2, 3].includes(sequence.length));
    sequence.forEach((name, step) => {
      assert.notEqual(name, sequence[step - 1]);
      const { matched, failed } = tracker.push(name, 400 * step);
      assert.deepEqual(failed, []);
      assert.equal(matched, step === sequence.length - 1 ? i : -1);
    });
  });
});

test('从首步计时，五秒边界有效，超时仍可从有效后缀开始', () => {
  const tracker = new SequenceTracker();
  tracker.push('fist', 10);
  tracker.push('open', 4000);
  assert.equal(tracker.push('pinch', 5010).matched, 0);
  tracker.reset();
  tracker.push('fist', 10);
  tracker.push('open', 4000);
  assert.deepEqual(tracker.expire(5011), { matched: -1, failed: [0], progress: ['open'] });
  assert.equal(tracker.push('fist', 9000).matched, 1);
  assert.deepEqual(tracker.expire(9200).failed, []);
  assert.deepEqual(tracker.expire(15000).failed, []);
});

test('失配只报告旧候选，成功组合允许末尾与下一个组合重叠', () => {
  const tracker = new SequenceTracker();
  tracker.push('fist', 0);
  assert.deepEqual(tracker.push('swipe', 100), { matched: -1, failed: [0, 2], progress: ['swipe'] });
  assert.equal(tracker.push('fist', 200).matched, 5);
  tracker.push('open', 300);
  assert.equal(tracker.push('pinch', 400).matched, 0);
  assert.equal(tracker.push('open', 500).matched, 3);
});

// 构造 21 个归一化关节，闭拳时故意让食指、拇指重叠以检验误判。
function hand(pose, dx = 0, dy = 0) {
  const points = [[50, 77], [40, 70], [35, 64], [29, 59], [23, 55]];
  for (const x of [38, 46, 54, 62]) {
    for (const y of pose === 'fist' ? [52, 41, 49, 57] : [52, 39, 30, 19]) points.push([x, y]);
  }
  if (pose === 'fist' || pose === 'pinch') points[4] = points[8];
  if (pose === 'thumb') points[4] = [45, 56];
  return points.map(([x, y]) => ({ x: x / 100 + dx, y: y / 100 + dy }));
}

function scenario() {
  const events = [], angles = [], status = [];
  const rec = new GestureRecognizer({
    onGesture: g => events.push(g),
    onRotate: a => angles.push(a),
    onStatus: g => status.push(g),
  });
  let time = 0;
  function feed(hands, frames = 1) {
    for (let i = 0; i < frames; i++) rec.update(hands, time += 50);
  }
  return { events, angles, status, feed };
}

test('短暂遮挡和持续保持不重复触发，松手后允许重新触发', () => {
  const { feed, events, status } = scenario();
  feed([hand('fist')], 2);
  assert.deepEqual(events, []);
  feed([hand('fist')], 18);
  feed([], 2);
  feed([hand('fist')], 10);
  feed([hand('open')], 10);
  feed([hand('pinch')], 10);
  feed([], 10);
  feed([hand('pinch')], 10);
  assert.deepEqual(events, ['fist', 'open', 'pinch', 'pinch']);
  assert.deepEqual(status, ['fist', 'open', 'pinch', null, 'pinch']);
});

test('拇指未伸展不算张掌，双手优先于单手', () => {
  const { feed, events } = scenario();
  feed([hand('thumb')], 12);
  feed([hand('open')], 3);
  feed([hand('open'), hand('open', 0.2)], 12);
  assert.deepEqual(events, ['both']);
});

test('水平运动优先于张掌，镜像后方向正确，垂直移动不转树', () => {
  for (const direction of [-1, 1]) {
    const { feed, events, angles } = scenario();
    for (let i = 0; i < 10; i++) feed([hand('open', direction * i * 0.035)]);
    assert.deepEqual(events, ['swipe']);
    assert.ok(angles.length > 1 && angles.every(angle => angle * direction < 0));
  }
  const { feed, events, angles } = scenario();
  for (let i = 0; i < 10; i++) feed([hand('open', 0, i * 0.02)]);
  assert.deepEqual(events, ['open']);
  assert.deepEqual(angles, []);
});

test('摄像头启动中取消，即使授权稍后到达也立刻关闭视频轨道', async t => {
  let approve, stopped = false;
  const permission = new Promise(resolve => { approve = resolve; });
  const controller = new AbortController();
  const mock = {
    navigator: { mediaDevices: { getUserMedia: () => permission } },
    window: new EventTarget(),
    cancelAnimationFrame: () => {},
  };
  for (const [key, value] of Object.entries(mock)) {
    const previous = Object.getOwnPropertyDescriptor(globalThis, key);
    Object.defineProperty(globalThis, key, { value, configurable: true });
    t.after(() => {
      if (previous) Object.defineProperty(globalThis, key, previous);
      else delete globalThis[key];
    });
  }
  const start = startCamera({
    video: {}, canvas: { getContext: () => ({ clearRect() {} }) },
    recognizer: {}, signal: controller.signal,
  });
  controller.abort();
  await assert.rejects(start, { name: 'AbortError' });
  approve({ getTracks: () => [{ stop() { stopped = true; } }] });
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(stopped, true);
});
