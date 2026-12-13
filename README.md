# 圣诞奇境 · 3D Christmas Tree

简体中文 · [English](./README.en.md)

**[在线体验圣诞树](https://tongyu233n.github.io/Christmas-Tree-3D/)** · 打开链接即可使用，无需安装 Python。摄像头可选。

用手势旋转圣诞树、点亮挂饰，还能让整棵树化作礼物雨。四层树冠、200 盏彩灯和 12 枚雪花挂饰均由 Three.js 实时生成。MediaPipe 在浏览器内识别双手，无需外部 3D 模型或构建工具。

先试试 **5 秒内依次按下 `1`、`2`、`3`**，就能点亮“雪人招手”互动微场景。所有组合都能用键盘或页面底部的按钮完成，摄像头可选。

![圣诞奇境桌面实机预览](./preview.jpg)

## 本地启动

在包含 `index.html` 的项目目录打开终端，选一条命令启动静态服务器，无需构建。

```sh
# 已安装 Python 3
python -m http.server 8000 --bind 127.0.0.1

# 或使用 Node.js 和 npm
npx --yes serve . -l tcp://127.0.0.1:8000
```

用支持 WebGL 2 的现代浏览器打开 [圣诞奇境](http://127.0.0.1:8000/)。用其他端口时，把链接里的 `8000` 换成实际端口即可。直接双击 HTML 可能导致浏览器拦截模块加载。部署时保留目录结构，通过 HTTPS 提供文件，尤其是要用手机摄像头时。局域网 IP 上的普通 HTTP 页面通常无法请求摄像头。

## 怎么玩

- **探索挂饰**　拖动或按左右方向键旋转圣诞树，点一枚红色雪花挂饰阅读祝福。打开“惊喜图鉴”可查看进度、选择目标或重播已点亮的微场景。按 `Esc` 关闭当前面板或复原场景。
- **用手操作**　点击“开启摄像头”并允许访问，等右下角的镜像预览显示手部骨架。让手腕和指尖都进入画面，每个静止姿势保持约半秒。单掌张开后稍停，再横移就能依次输入“张开 → 挥动”。要直接输入挥动，手掌刚入镜就开始横移。点击预览可取消启动或关闭摄像头。
- **切换输入**　“手势图例”可随时查阅。双手操作不便时，直接点击双手按钮或按 `5`。从首个动作起计时，5 秒内完成整组动作。保持同一姿势只记一次。
- **听声音**　初始静音。右上角扬声器按钮切换音效，点击彩蛋里的播放按钮也会开启音效。

| 按键 | 手势 | 怎么做 | 画面反应 |
| --- | --- | --- | --- |
| `1` | ✊ 握拳 | 四指弯回掌心，拇指收拢 | 星光聚拢，灯光变暗 |
| `2` | 🖐 张开 | 单手五指伸展，拇指张开 | 光粒散开，随机点亮一枚挂饰并显示祝福 |
| `3` | 🤏 捏合 | 拇指尖与食指尖靠近，其余手指自然伸展 | 拉近镜头，查看最近挂饰的深层彩蛋 |
| `4` | 👋 挥动 | 单掌向左或向右横移 | 随手势旋转圣诞树，按键或按钮转过固定角度 |
| `5` | 👐 双手张开 | 两只手同时张开，彼此分开 | 落下礼物雨，预览全部惊喜 |

## 12 枚挂饰和隐藏彩蛋

每个数字代表一个动作。表中的“张掌”指单手张开，“双手”指双手同时张开。按顺序完成组合即可点亮对应的微场景，点击插画可以再次互动。单独捏合可查看最近挂饰的深层彩蛋。想查看指定挂饰时，先在树上或图鉴中选中它，再捏合。如果捏合刚好完成一个组合，页面优先显示该组合的微场景。

| 序号 | 微场景 | 手势组合 | 按键 | 深层彩蛋 |
| --- | --- | --- | --- | --- |
| 01 | 雪人招手 | 握拳 → 张掌 → 捏合 | `123` | 字符画 · 戴礼帽的小雪人 |
| 02 | 星星烟花 | 张掌 → 握拳 | `21` | 随机圣诞冷笑话 |
| 03 | 圣诞礼盒 | 握拳 → 捏合 | `13` | 音效 · 圣诞小调 |
| 04 | 驯鹿夜航 | 捏合 → 张掌 | `32` | 字符画 · 眨眼的驯鹿 |
| 05 | 暖冬可可 | 张掌 → 挥手 | `24` | 随机圣诞冷笑话 |
| 06 | 铃儿叮当 | 挥手 → 握拳 | `41` | 音效 · 雪橇铃声 |
| 07 | 雪夜小屋 | 挥手 → 捏合 | `43` | 字符画 · 雪地里的小屋 |
| 08 | 极光之森 | 捏合 → 双手 | `35` | 随机圣诞冷笑话 |
| 09 | 姜饼圆舞 | 双手 → 握拳 | `51` | 音效 · 姜饼蹦跳 |
| 10 | 圣诞列车 | 张掌 → 双手 → 捏合 | `253` | 字符画 · 口袋圣诞树 |
| 11 | 水晶雪球 | 捏合 → 挥手 → 双手 | `345` | 随机圣诞冷笑话 |
| 12 | 冬日邮局 | 双手 → 张掌 → 双手 | `525` | 音效 · 星光闪烁 |

## 联网、隐私与识别限制

页面从 UNPKG 加载 [Three.js 0.171.0](https://unpkg.com/three@0.171.0/) 和 Great Vibes 字体。三维场景依赖 Three.js，首次打开需要联网。

开启摄像头后，页面按需加载 [MediaPipe Hand Landmarker](https://ai.google.dev/edge/mediapipe/solutions/vision/hand_landmarker/web_js)。`@mediapipe/tasks-vision@0.10.21` 的 JavaScript 和 WebAssembly 优先从 `gcore.jsdelivr.net` 下载，失败后尝试 `unpkg.com`。[官方 float16 模型 v1](https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task) 来自 Google Cloud Storage。重试时使用同一存储桶的 `latest` 地址，两个地址均校验 v1 文件的 SHA-256。

应用在浏览器内分析视频，不请求麦克风，不录像，也不上传摄像头画面或手部关键点。图鉴进度保存在当前站点的浏览器本地存储中。更换浏览器、域名或端口，或清除站点数据，可能看不到原进度。

默认用 CPU 运行手部识别，开发者控制台中可能出现原生库的 `INFO: Created TensorFlow Lite XNNPACK delegate for CPU.` 初始化提示。若摄像头无法启动，先检查网址、浏览器权限和设备是否被其他应用占用。模型下载较慢时仍可使用按钮。逆光、指尖遮挡、双手重叠或手掌过度侧转都可能影响识别。

### 判定规则

阈值在 [gestures.js](./gestures.js) 中。模型最多跟踪两只手，每只手有 21 个关键点。每秒最多推理约 24 次，相同视频帧只处理一次。检测、手部存在和跟踪置信度（`minHandDetectionConfidence`、`minHandPresenceConfidence` 和 `minTrackingConfidence`）都设为 `0.5`。本次照片回放未发现需要调高或调低这三个阈值的误判。

- **比例**　按视频宽高比校正平面坐标，用食指根到小指根的距离与手腕到中指根的距离取平均，作为掌部尺度。该尺度小于画面宽度的 2% 时忽略这只手。
- **静态手势**　需连续至少 3 帧，张掌持续至少 240 毫秒，其余静态手势至少 140 毫秒。双掌优先于单掌。先检查握拳，再以拇指尖和食指尖的距离小于掌部尺度的 36% 判定捏合，防止拳头被误认成捏合。
- **挥手**　检查单手掌心最近 300 毫秒内至少 3 个采样点。水平位移超过画面宽度的 9%，且大于纵向位移的 1.5 倍时，优先触发挥手。按镜像预览方向旋转。
- **组合**　每组从第一步算起，最多 5 秒。匹配器会保留能作为下一组开头的动作，各组独立计时。组合列表见 `SEQUENCES`，微场景和深层彩蛋见 [surprises.js](./surprises.js)。

## 项目结构

页面入口为 [index.html](./index.html)，[main.js](./main.js) 负责交互、卡片、图鉴和 Web Audio 音效，[style.css](./style.css) 负责响应式布局。应用使用浏览器原生 ES 模块，无需安装运行时依赖或执行打包命令。

- [tree.js](./tree.js) 生成四层松树、针叶、球饰、星星、底座和礼盒。200 盏螺旋彩灯按三种颜色分入 `InstancedMesh`。12 个挂点按黄金角螺旋分布，在每层实际旋转和缩放后的截面上求交，再沿该面的单位法线向外移动一个球半径。
- [scene.js](./scene.js) 管理相机、拾取、粒子、礼物雨和 `EffectComposer`、`UnrealBloomPass` 后处理。[winter.js](./winter.js) 通过 Canvas 在本地绘制夜空、月亮、雪松和木屋。所有 3D 几何体均在代码中生成。
- [gestures.js](./gestures.js) 提供摄像头和手势状态机。[surprises.js](./surprises.js) 和 [surprises.css](./surprises.css) 用内联矢量图形和 CSS 动画实现微场景，所有按钮、声音和插画均随项目提供。

## 测试

建议使用 Node.js 22.12 或更新版本。以下命令均在项目根目录执行。

### 无依赖单元测试

```sh
node --test tests/gestures.mjs
```

覆盖全部组合、超时边界、失配及重叠、保持与释放、双手优先、挥手方向、摄像头启动中取消。使用构造的关键点和模拟权限，不需要联网或摄像头。

### 真实照片帧回放

```sh
npm install --no-save --package-lock=false playwright
# Windows 默认使用已安装的 Edge，其他平台先安装 Chromium
npx playwright install chromium
node tests/frames.mjs
```

[回放脚本](./tests/frames.mjs) 自带临时测试页，不需要启动静态服务器。测试页禁用摄像头和麦克风。脚本用照片生成 640 × 480、20 帧/秒的片段，每段 12 帧，横向平移单掌图片模拟两个方向的挥手。MediaPipe 在 VIDEO 模式逐帧推理，再回放关键点，校验 11 个片段和 12 组组合。空画面、单指上举、竖拇指和 V 字手势均应无触发。照片回放无法覆盖真实环境中的运动模糊、遮挡和设备差异。

默认联网读取以下素材，仅用于测试。

- [MediaPipe 官方视觉测试素材](https://github.com/google-ai-edge/mediapipe/blob/master/mediapipe/tasks/testdata/vision/BUILD)中的 `fist.jpg`、`right_hands.jpg`、`left_hands.jpg`、`pointing_up.jpg`、`thumb_up.jpg` 和 `victory.jpg`，从 `storage.googleapis.com/mediapipe-assets/` 获取。
- [OK Hand Gesture (cropped)](https://commons.wikimedia.org/wiki/File:OK_Hand_Gesture_%28cropped%29.jpg)，作者 faceofwiki，CC0 1.0。本地回放时将该图保存为 `ok.jpg`。

已有这 7 张图片时，可将 `FRAME_FIXTURES` 指向图片目录，模型和识别库仍需联网。可用 `PW_CHANNEL` 指定浏览器通道，例如在 Windows 上使用 Playwright Chromium。

```powershell
$env:FRAME_FIXTURES = (Resolve-Path .\fixtures).Path
$env:PW_CHANNEL = "chromium"
node tests/frames.mjs
```

### 整页联调

保持静态服务器运行，在另一个终端运行 [浏览器测试](./tests/browser.mjs)。只有测试时需要 Playwright。默认网址是 `http://127.0.0.1:8000/`，也可以指定其他端口。

```powershell
# 如果使用了 8765 端口，取消下一行开头的注释
# $env:TREE_URL = "http://127.0.0.1:8765/"
node tests/browser.mjs
```

脚本在独立浏览器中模拟拒绝摄像头权限，检查五种交互、真实等待 5 秒后的失配、礼物雨的 3 秒时长、12 个解锁场景、刷新后的图鉴、深层彩蛋、五个窗口尺寸和控制台。设置 `FRAME_FIXTURES` 后还会将其中的 `fist.jpg`、`right_hands.jpg` 和 `ok.jpg` 转成模拟摄像头视频流，检查镜像预览的骨架图层、握拳 → 张开 → 捏合及关闭清理。整个测试不会打开硬件摄像头。

测试页附加 `?test` 时提供 `window.treeDiagnostics()`。它将挂点和球心分别与实际生成的锥体三角面求最近距离，并对其他层一并检验。12 个挂点和球面接触误差实测均小于 `0.0000001` 个场景单位。

