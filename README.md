# RoleMotion Pipeline

RoleMotion Pipeline 项目主页，展示从 data acquisition 到 Unitree G1 deployment 的完整工程路线。Processing 输出可进入 StableMoFusion 训练与推理，也可直接进入 GMR；生成动作还可分别进入 Evaluator 与机器人链路。

动作采集支持 Xsens 惯性动捕和 CYAN 双摄视觉动捕，两者均可录制并保存人体动作。CYAN 还可将实时姿态流经 UE 骨架映射和 UMR 重定向送往 G1。主页演示区提供《中国功夫》现场剪辑。

在线访问：<https://sileishen.github.io/motion-capture-to-robot/>

## Website structure

- `index.html`：页面结构与内容
- `style.css`：视觉样式与响应式布局
- `script.js`：导航、图片预览与 Technical Details 交互
- `assets/`：项目图片与 teaser
- `assets/demo/`：CYAN 遥操作现场录像、人体与仿真和 G1 对照视频，以及 SMPL-H 与真机动作演示

The site is published with GitHub Pages from the `main` branch.
