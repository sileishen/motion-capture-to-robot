(() => {
  const progress = document.querySelector('.page-progress');
  const header = document.querySelector('.site-header');
  const nav = document.querySelector('.nav-menu');
  const navLinks = [...document.querySelectorAll('.nav-menu a')];
  const menuToggle = document.querySelector('.menu-toggle');
  const sections = [...document.querySelectorAll('main section[id]')];
  const revealItems = [...document.querySelectorAll('[data-reveal]')];
  const lightbox = document.querySelector('.lightbox');
  const lightboxImage = lightbox?.querySelector('img');
  const lightboxClose = lightbox?.querySelector('.lightbox-close');
  const detailDialog = document.querySelector('.detail-dialog');
  const detailDialogClose = detailDialog?.querySelector('.detail-dialog-close') || null;
  const detailKicker = detailDialog?.querySelector('.detail-dialog-kicker');
  const detailTitle = detailDialog?.querySelector('#detail-title');
  const detailSummary = detailDialog?.querySelector('.detail-dialog-summary');
  const detailGrid = detailDialog?.querySelector('.detail-dialog-grid');

  const moduleDetails = {
    capture: {
      kicker: '01 · Data Foundation',
      title: '动作采集 Motion Capture',
      summary: 'Xsens 惯性动捕和 CYAN 双摄视觉动捕均可录制并保存人体动作。CYAN 还可将当前姿态实时送往 G1 遥操作分支。',
      sections: [
        ['Input', ['Xsens MVN Link 穿戴式惯性传感器', 'CYAN 双摄像头画面']],
        ['Core Process', ['Xsens 在 MVN 中采集演员动作，并按任务编号归档', 'CYAN 从两个视角估计姿态，经 UE 输出人体骨架']],
        ['Output', ['Xsens 或 CYAN 的动作记录，可保存供回放', 'CYAN 的实时姿态流，可作为 G1 遥操作输入']],
        ['Engineering Focus', ['Xsens 记录与采集任务对应的编号和批次', 'CYAN 单独录制时保存人体动作及时间戳，无需连接机器人']]
      ]
    },
    'data-check': {
      kicker: '02 · Data Foundation',
      title: '回放与检查 Data Check',
      summary: 'Xsens 在 MVN 中回放采集文件。CYAN 可检查已保存的人体骨架、时间戳与输入状态。',
      sections: [
        ['Input', ['Xsens 采集文件与任务编号', 'CYAN 人体动作记录与输入状态']],
        ['Core Process', ['Xsens 回放中核对动作内容和骨架轨迹', 'CYAN 录制中核对有效姿态帧和时间连续性']],
        ['Output', ['保留的动作记录', '需复核或重采的片段']],
        ['Engineering Focus', ['动作起止是否完整', '骨架漂移、姿态中断与异常时间段']]
      ]
    },
    'ue5-retarget': {
      kicker: '03 · Data Foundation',
      title: 'UE5 重定向 UE5 Retarget',
      summary: 'Xsens 录制文件通过 UE5 重定向为 SMPL-H 动画。CYAN 通过 UE 插件映射到 SMPL-H 骨架，可连续输出姿态。',
      sections: [
        ['Input', ['Xsens 路线读取通过检查的 FBX', 'CYAN 路线接收当前人体姿态']],
        ['Core Process', ['Xsens 路线配置源骨架、目标骨架与关节链映射', 'CYAN 路线通过 UE 插件取得映射后的人体骨架']],
        ['Output', ['Xsens 路线导出 SMPL-H 动画文件', 'CYAN 路线可保存骨架记录，也可向实时重定向模块发送姿态']],
        ['Engineering Focus', ['骨架朝向和关节映射', '根部运动与尺度一致性']]
      ]
    },
    processing: {
      kicker: '04 · Motion Intelligence',
      title: '数据处理 Data Processing',
      summary: '建立共享标准动作接口：既可供 StableMoFusion 训练与推理，也可直接进入 GMR 机器人重定向链路。',
      sections: [
        ['Input', ['UE5 导向后的 SMPL-H FBX', 'FBX 中的骨骼旋转、root translation 与时间信息']],
        ['Core Process', ['FBX → 完整 SMPL-H PKL，中间保留 52-joint axis-angle', '坐标系重置、落地与原点归一化', '选择 22 个 body joints 并转换为 Rot6D']],
        ['Output', ['20 FPS 标准动作序列', '[T,135] = root translation 3 + 22 joints × Rot6D', '同一表示分别对接 StableMoFusion 与 GMR']],
        ['Engineering Focus', ['从 FBX 读取实际 source FPS', 'rotation 与 translation 同步重采样', 'PKL 作为可复用和可排查的中间检查点', '生成路线与机器人路线共享数据约定']]
      ]
    },
    generation: {
      kicker: '05 · Motion Intelligence',
      title: '动作生成 StableMoFusion',
      summary: '以自然语言描述驱动人体动作生成，并让 GT 与 generated motion 共用同一数据接口。',
      sections: [
        ['Input', ['Text Prompt / Caption', '20 FPS、[T,135] 标准训练动作']],
        ['Core Process', ['StableMoFusion Text-to-Motion 训练与推理', '支持 batch inference', '生成结果接入统一 motion loader 与可视化流程']],
        ['Output', ['与文本语义对应的动作序列', '可直接进入 Evaluator 和机器人链路的标准表示']],
        ['Engineering Focus', ['生成动作与 GT 的接口一致性', '时序长度和动作表示统一', '推理结果的批量管理与回放验证']]
      ]
    },
    evaluator: {
      kicker: '06 · Human-aligned Evaluation',
      title: 'Human Preference Evaluator',
      summary: '跟随 StableMoFusion 推理输出，把人的动作感知转化为可学习的偏好信号；该评价支路不作为 GMR 的前置步骤。',
      sections: [
        ['Input', ['Text Prompt 与候选动作', '人工比较与偏好标注结果']],
        ['Core Process', ['Match：文本语义与动作完成度', 'Smooth：动作连续性与自然程度', '将偏好结果组织为 pairwise ranking supervision']],
        ['Output', ['候选动作质量分数与排序', '面向生成模型选择和比较的 Human-aligned 指标']],
        ['Engineering Focus', ['统一 Blender 骨骼视频呈现', '减少标注条件差异', '自动评价与人工判断的一致性']]
      ]
    },
    simulation: {
      kicker: '07 · Embodied Deployment',
      title: '机器人仿真 Robot Simulation',
      summary: '接收 Processing 标准动作或 StableMoFusion 生成结果，转换为 G1 reference，并通过闭环强化学习获得稳定控制策略。',
      sections: [
        ['Input', ['Processing 输出的标准人体动作', '或 StableMoFusion 输出的生成动作', 'SMPL-H Forward 后的人体关节姿态']],
        ['Core Process', ['GMR 将人体动作重定向为 Unitree G1 29-DoF reference', '在 Isaac Lab 中配置 PhysiMotion 跟踪环境的观测、动作、奖励、重置与终止条件', '使用 PPO 训练 reference motion tracking policy']],
        ['Output', ['可稳定跟踪多种参考动作的策略', '用于 Sim2Real 的策略模型与验证结果']],
        ['Engineering Focus', ['joint order、坐标轴与 root height 对齐', 'reference 频率与控制频率插值', 'tracking 精度与 balance 稳定性的权衡', 'friction、noise、offset 与 external push 随机化']]
      ]
    },
    deployment: {
      kicker: '08 · Embodied Deployment',
      title: 'Unitree G1 Deployment',
      summary: '把仿真策略接入真实机器人控制链路，通过渐进式安全测试完成 Sim2Real 验证。',
      sections: [
        ['Input', ['训练完成并导出的 ONNX policy', 'G1 reference motion 与机器人状态']],
        ['Core Process', ['ROS2 / Unitree SDK 读取状态并执行策略', '将 policy action 转换为 target q', '使用 PD Control 驱动关节跟踪']],
        ['Output', ['Unitree G1 实机动作执行', '舞蹈、对话手势等代表性动作验证']],
        ['Engineering Focus', ['sim / real joint mapping 与 zero offset', '传感噪声、控制延迟和动力学差异', '吊装、zero torque、站立到完整动作的渐进测试']]
      ]
    }
  };

  const openModuleDetails = (key) => {
    const details = moduleDetails[key];
    if (!details || !detailDialog || !detailGrid) return;

    detailKicker.textContent = details.kicker;
    detailTitle.textContent = details.title;
    detailSummary.textContent = details.summary;
    detailGrid.innerHTML = details.sections.map(([heading, items]) => `
      <section class="detail-block">
        <h3>${heading}</h3>
        <ul>${items.map((item) => `<li>${item}</li>`).join('')}</ul>
      </section>
    `).join('');

    document.body.classList.add('modal-open');
    detailDialog.showModal();
    detailDialogClose?.focus();
  };

  document.querySelectorAll('[data-module-detail]').forEach((button) => {
    button.addEventListener('click', () => openModuleDetails(button.dataset.moduleDetail));
  });

  const demoPairs = [...document.querySelectorAll('[data-demo-pair]')];
  const demoPairVideos = demoPairs.flatMap((pair) => [...pair.querySelectorAll('video')]);

  demoPairs.forEach((pair) => {
    const button = pair.querySelector('.pair-play');
    const videos = [...pair.querySelectorAll('video')];

    button?.addEventListener('click', () => {
      demoPairVideos.forEach((video) => {
        video.pause();
        video.currentTime = 0;
      });

      demoPairs.forEach((item) => {
        const itemButton = item.querySelector('.pair-play');
        if (itemButton) itemButton.textContent = '▶ 同步播放';
      });

      videos.forEach((video) => video.play().catch(() => {}));
      button.textContent = '↻ 重新播放';
    });
  });

  detailDialogClose?.addEventListener('click', () => detailDialog.close());
  detailDialog?.addEventListener('click', (event) => {
    const bounds = detailDialog.getBoundingClientRect();
    const outside = event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom;
    if (outside) detailDialog.close();
  });
  detailDialog?.addEventListener('close', () => document.body.classList.remove('modal-open'));

  const setProgress = () => {
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = scrollable > 0 ? window.scrollY / scrollable : 0;
    progress.style.width = `${Math.min(100, Math.max(0, ratio * 100))}%`;
  };

  const setActiveLink = () => {
    const offset = (header?.offsetHeight || 76) + 80;
    let current = sections[0]?.id || 'home';

    sections.forEach((section) => {
      if (section.offsetTop <= window.scrollY + offset) current = section.id;
    });

    navLinks.forEach((link) => {
      const active = link.getAttribute('href') === `#${current}`;
      link.classList.toggle('active', active);
      if (active) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });
  };

  const closeMenu = () => {
    nav?.classList.remove('open');
    menuToggle?.setAttribute('aria-expanded', 'false');
    menuToggle?.setAttribute('aria-label', '打开导航');
  };

  menuToggle?.addEventListener('click', () => {
    const open = nav?.classList.toggle('open');
    menuToggle.setAttribute('aria-expanded', String(Boolean(open)));
    menuToggle.setAttribute('aria-label', open ? '关闭导航' : '打开导航');
  });

  navLinks.forEach((link) => link.addEventListener('click', closeMenu));

  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('revealed');
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -48px' }
  );

  revealItems.forEach((item, index) => {
    item.style.transitionDelay = `${Math.min(index % 4, 3) * 70}ms`;
    revealObserver.observe(item);
  });

  const openLightbox = (source, alt) => {
    if (!lightbox || !lightboxImage) return;
    lightboxImage.src = source;
    lightboxImage.alt = alt || '项目图片预览';
    lightbox.classList.add('open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');
    lightboxClose?.focus();
  };

  const closeLightbox = () => {
    if (!lightbox || !lightboxImage) return;
    lightbox.classList.remove('open');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('modal-open');
    lightboxImage.src = '';
  };

  document.querySelectorAll('[data-lightbox]').forEach((button) => {
    button.addEventListener('click', () => {
      const source = button.dataset.lightbox;
      const alt = button.closest('.module-media')?.querySelector('img')?.alt;
      openLightbox(source, alt);
    });
  });

  lightboxClose?.addEventListener('click', closeLightbox);
  lightbox?.addEventListener('click', (event) => {
    if (event.target === lightbox) closeLightbox();
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      closeMenu();
      closeLightbox();
    }
  });

  let ticking = false;
  window.addEventListener('scroll', () => {
    if (ticking) return;
    window.requestAnimationFrame(() => {
      setProgress();
      setActiveLink();
      ticking = false;
    });
    ticking = true;
  }, { passive: true });

  window.addEventListener('resize', () => {
    if (window.innerWidth > 900) closeMenu();
    setProgress();
  });

  setProgress();
  setActiveLink();
})();
