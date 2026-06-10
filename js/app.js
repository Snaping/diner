/**
 * CSS Diner - 主应用
 * 连接所有模块，管理游戏状态
 */

class CSSGame {
  constructor() {
    this.engine = new CSSEngine();
    this.editor = new LevelEditor();
    this.aiHint = new AIHintSystem();

    this.currentLevelIndex = 0;
    this.completedLevels = this.loadProgress();
    this.allLevels = [...LEVELS];
    this.isCustomLevel = false;
    this.customLevelIndex = -1;

    this.init();
  }

  init() {
    this.buildLevelList();
    this.loadLevel(this.currentLevelIndex);
    this.bindEvents();
    this.engine.setupLivePreview();
  }

  /**
   * 构建侧边栏关卡列表
   */
  buildLevelList() {
    const container = document.getElementById('level-list');
    container.innerHTML = '';

    // 进度条
    const progressDiv = document.createElement('div');
    progressDiv.className = 'progress-bar';
    const fill = document.createElement('div');
    fill.className = 'progress-fill';
    const pct = (this.completedLevels.length / LEVELS.length) * 100;
    fill.style.width = `${pct}%`;
    progressDiv.appendChild(fill);
    container.appendChild(progressDiv);

    // 关卡分组标题
    const groups = [
      { start: 0, end: 5, label: '基础选择器' },
      { start: 5, end: 10, label: '组合选择器' },
      { start: 10, end: 15, label: '子选择器' },
      { start: 15, end: 20, label: '属性选择器' },
      { start: 20, end: 25, label: '伪类选择器' },
      { start: 25, end: 28, label: '兄弟选择器' },
      { start: 28, end: 30, label: '高级组合' }
    ];

    groups.forEach(group => {
      const sep = document.createElement('div');
      sep.className = 'level-separator';
      sep.textContent = group.label;
      container.appendChild(sep);

      for (let i = group.start; i < group.end && i < LEVELS.length; i++) {
        const level = LEVELS[i];
        const item = document.createElement('div');
        item.className = 'level-item';
        item.dataset.index = i;

        const isCompleted = this.completedLevels.includes(i);
        const isActive = i === this.currentLevelIndex && !this.isCustomLevel;

        if (isCompleted) item.classList.add('completed');
        if (isActive) item.classList.add('active');

        item.innerHTML = `
          <span class="level-num">${i + 1}</span>
          <span class="level-status">${isCompleted ? '✓' : isActive ? '→' : '○'}</span>
          <span class="level-name">${level.title}</span>
        `;

        item.addEventListener('click', () => {
          this.isCustomLevel = false;
          this.loadLevel(i);
        });

        container.appendChild(item);
      }
    });

    // 自定义关卡
    const customLevels = this.editor.getCustomLevels();
    if (customLevels.length > 0) {
      const sep = document.createElement('div');
      sep.className = 'level-separator';
      sep.textContent = '自定义关卡';
      container.appendChild(sep);

      customLevels.forEach((level, idx) => {
        const item = document.createElement('div');
        item.className = 'level-item';
        if (this.isCustomLevel && this.customLevelIndex === idx) {
          item.classList.add('active');
        }

        item.innerHTML = `
          <span class="level-num">C${idx + 1}</span>
          <span class="level-status">★</span>
          <span class="level-name">${level.title}</span>
        `;

        item.addEventListener('click', () => {
          this.isCustomLevel = true;
          this.customLevelIndex = idx;
          this.loadCustomLevel(idx);
        });

        container.appendChild(item);
      });
    }
  }

  /**
   * 加载关卡
   */
  loadLevel(index) {
    if (index < 0 || index >= LEVELS.length) return;

    this.currentLevelIndex = index;
    this.isCustomLevel = false;
    const level = LEVELS[index];

    // 更新 UI
    document.getElementById('level-number').textContent = `第 ${index + 1} 关`;
    document.getElementById('level-title').textContent = level.title;
    document.getElementById('level-desc').innerHTML = level.description;

    // 隐藏提示区
    document.getElementById('level-hint-area').classList.add('hidden');

    // 加载到引擎
    this.engine.loadLevel(level);

    // 重置 AI 提示
    this.aiHint.reset();

    // 更新侧边栏选中状态
    this.updateSidebarActive();

    // 聚焦输入框
    setTimeout(() => {
      this.engine.selectorInput.focus();
    }, 300);
  }

  /**
   * 加载自定义关卡
   */
  loadCustomLevel(index) {
    const customLevels = this.editor.getCustomLevels();
    if (index < 0 || index >= customLevels.length) return;

    this.customLevelIndex = index;
    this.isCustomLevel = true;
    const level = customLevels[index];

    document.getElementById('level-number').textContent = `自定义 ${index + 1}`;
    document.getElementById('level-title').textContent = level.title;
    document.getElementById('level-desc').innerHTML = level.description;
    document.getElementById('level-hint-area').classList.add('hidden');

    this.engine.loadLevel(level);
    this.aiHint.reset();
    this.updateSidebarActive();

    setTimeout(() => {
      this.engine.selectorInput.focus();
    }, 300);
  }

  /**
   * 更新侧边栏选中状态
   */
  updateSidebarActive() {
    document.querySelectorAll('.level-item').forEach(item => {
      item.classList.remove('active');
      const idx = parseInt(item.dataset.index);

      if (!this.isCustomLevel && idx === this.currentLevelIndex) {
        item.classList.add('active');
        // 更新状态图标
        const status = item.querySelector('.level-status');
        if (status && !item.classList.contains('completed')) {
          status.textContent = '→';
        }
      }
    });
  }

  /**
   * 绑定事件
   */
  bindEvents() {
    // 提交按钮
    document.getElementById('btn-submit').addEventListener('click', () => this.submit());

    // 回车提交
    this.engine.selectorInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        this.submit();
      }
    });

    // 提示按钮 - 打开 AI 提示
    document.getElementById('btn-hint').addEventListener('click', () => this.showAIHint());

    // 答案按钮
    document.getElementById('btn-answer').addEventListener('click', () => this.showAnswer());

    // 结果弹窗关闭
    document.getElementById('btn-result-close').addEventListener('click', () => this.closeResult());

    // 重置进度
    document.getElementById('btn-reset').addEventListener('click', () => {
      if (confirm('确定要重置所有进度吗？')) {
        this.completedLevels = [];
        this.saveProgress();
        this.buildLevelList();
        this.loadLevel(0);
      }
    });

    // AI 提示弹窗
    document.getElementById('btn-close-ai').addEventListener('click', () => this.closeAIHint());
    document.getElementById('btn-ai-more').addEventListener('click', () => this.nextAIHint());
    document.getElementById('btn-ai-apply').addEventListener('click', () => this.applyAIHint());
    document.getElementById('ai-hint-overlay').addEventListener('click', (e) => {
      if (e.target.id === 'ai-hint-overlay') this.closeAIHint();
    });

    // 自定义关卡变更
    window.addEventListener('custom-levels-changed', () => {
      this.buildLevelList();
    });

    // 播放自定义关卡
    window.addEventListener('play-custom-level', (e) => {
      this.isCustomLevel = true;
      this.customLevelIndex = e.detail.index;
      this.loadCustomLevel(e.detail.index);
    });

    // 结果弹窗点击遮罩关闭
    document.getElementById('result-overlay').addEventListener('click', (e) => {
      if (e.target.id === 'result-overlay') this.closeResult();
    });

    // 键盘快捷键
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        this.closeResult();
        this.closeAIHint();
      }
    });
  }

  /**
   * 提交答案
   */
  async submit() {
    const selector = this.engine.selectorInput.value.trim();
    if (!selector) return;

    const result = this.engine.checkAnswer(selector);

    if (result.error) {
      this.showResult(false, '选择器语法错误', result.error);
      return;
    }

    if (result.correct) {
      await this.engine.playCorrectAnimation();

      // 标记完成
      if (!this.isCustomLevel && !this.completedLevels.includes(this.currentLevelIndex)) {
        this.completedLevels.push(this.currentLevelIndex);
        this.saveProgress();
      }

      this.showResult(true, '完全正确！', this.getSuccessMessage());

      // 更新侧边栏
      this.buildLevelList();
    } else {
      await this.engine.playWrongAnimation(result.matchedIndices);

      const matchCount = result.matchedIndices.length;
      const targetCount = result.targetIndices.length;
      let msg = '';

      if (matchCount === 0) {
        msg = '你的选择器没有匹配到任何元素';
      } else if (matchCount < targetCount) {
        msg = `匹配了 ${matchCount} 个元素，但需要匹配 ${targetCount} 个`;
      } else if (matchCount > targetCount) {
        msg = `匹配了 ${matchCount} 个元素，太多了！只需要 ${targetCount} 个`;
      } else {
        msg = '匹配数量正确，但选中了错误的元素';
      }

      this.showResult(false, '再试试！', msg);
    }
  }

  /**
   * 获取成功消息
   */
  getSuccessMessage() {
    const messages = [
      '太棒了！你已经掌握了这个选择器！',
      '漂亮！继续下一关吧！',
      '完美！你的 CSS 技能正在提升！',
      '非常好！这个选择器难不倒你！',
      '厉害！你是 CSS 大师！',
      '出色的选择器！继续加油！'
    ];
    return messages[Math.floor(Math.random() * messages.length)];
  }

  /**
   * 显示结果弹窗
   */
  showResult(correct, title, message) {
    document.getElementById('result-icon').textContent = correct ? '🎉' : '❌';
    document.getElementById('result-title').textContent = title;
    document.getElementById('result-title').style.color = correct ? 'var(--accent-green)' : 'var(--accent-red)';
    document.getElementById('result-message').textContent = message;

    // 如果正确，显示"下一关"按钮文字
    const closeBtn = document.getElementById('btn-result-close');
    if (correct && !this.isCustomLevel && this.currentLevelIndex < LEVELS.length - 1) {
      closeBtn.textContent = '下一关 →';
    } else if (correct && this.currentLevelIndex >= LEVELS.length - 1) {
      closeBtn.textContent = '🎊 恭喜通关！';
    } else {
      closeBtn.textContent = '继续';
    }

    // 隐藏答案区域
    document.getElementById('result-answer').classList.add('hidden');

    document.getElementById('result-overlay').classList.remove('hidden');
    this._lastResultCorrect = correct;
  }

  /**
   * 关闭结果弹窗
   */
  closeResult() {
    document.getElementById('result-overlay').classList.add('hidden');

    // 如果上一次是正确的，自动跳到下一关
    if (this._lastResultCorrect && !this.isCustomLevel && this.currentLevelIndex < LEVELS.length - 1) {
      this.loadLevel(this.currentLevelIndex + 1);
    } else if (this._lastResultCorrect && this.isCustomLevel) {
      // 自定义关卡完成，重新加载
      this.loadCustomLevel(this.customLevelIndex);
    }

    this._lastResultCorrect = false;
  }

  /**
   * 显示答案
   */
  showAnswer() {
    const level = this.isCustomLevel
      ? this.editor.getCustomLevels()[this.customLevelIndex]
      : LEVELS[this.currentLevelIndex];

    if (!level) return;

    document.getElementById('result-icon').textContent = '📖';
    document.getElementById('result-title').textContent = '参考答案';
    document.getElementById('result-title').style.color = 'var(--accent-purple)';
    document.getElementById('result-message').textContent = '以下是这一关的正确选择器：';
    document.getElementById('result-answer').classList.remove('hidden');
    document.getElementById('answer-code').textContent = level.answer;
    document.getElementById('btn-result-close').textContent = '知道了';

    document.getElementById('result-overlay').classList.remove('hidden');
    this._lastResultCorrect = false;
  }

  /**
   * 显示 AI 提示
   */
  showAIHint() {
    const level = this.isCustomLevel
      ? this.editor.getCustomLevels()[this.customLevelIndex]
      : LEVELS[this.currentLevelIndex];

    if (!level) return;

    this.aiHint.reset();

    const content = document.getElementById('ai-hint-content');
    const analysis = this.aiHint.generateAnalysis(level);

    // 显示第一个提示步骤
    const hint = this.aiHint.getHint(level, 0);

    content.innerHTML = `
      <div class="hint-step">
        <span class="step-num">分析：</span>${analysis}
      </div>
      ${hint ? `<div class="hint-step">
        <span class="step-num">提示 ${hint.step}/${hint.total}：</span>${hint.text}
      </div>` : ''}
    `;

    this.aiHint.currentStep = 1;

    // 更新按钮状态
    const moreBtn = document.getElementById('btn-ai-more');
    moreBtn.disabled = !hint || !hint.hasMore;
    moreBtn.style.opacity = moreBtn.disabled ? '0.5' : '1';

    document.getElementById('ai-hint-overlay').classList.remove('hidden');
  }

  /**
   * 显示下一条 AI 提示
   */
  nextAIHint() {
    const level = this.isCustomLevel
      ? this.editor.getCustomLevels()[this.customLevelIndex]
      : LEVELS[this.currentLevelIndex];

    if (!level) return;

    const hint = this.aiHint.getHint(level, this.aiHint.currentStep);
    if (!hint) return;

    const content = document.getElementById('ai-hint-content');
    const stepDiv = document.createElement('div');
    stepDiv.className = 'hint-step';

    // 检查提示是否包含答案
    const textContent = hint.text.includes('答案')
      ? hint.text.replace(level.answer, `<code>${level.answer}</code>`)
      : hint.text;

    stepDiv.innerHTML = `<span class="step-num">提示 ${hint.step}/${hint.total}：</span>${textContent}`;
    content.appendChild(stepDiv);

    this.aiHint.currentStep++;

    // 更新按钮
    const moreBtn = document.getElementById('btn-ai-more');
    moreBtn.disabled = !hint.hasMore;
    moreBtn.style.opacity = moreBtn.disabled ? '0.5' : '1';
  }

  /**
   * 应用 AI 建议的选择器
   */
  applyAIHint() {
    const level = this.isCustomLevel
      ? this.editor.getCustomLevels()[this.customLevelIndex]
      : LEVELS[this.currentLevelIndex];

    if (!level) return;

    // 将答案的部分提示填入输入框
    const answer = level.answer;
    // 给出答案的前半部分
    const partial = answer.substring(0, Math.ceil(answer.length * 0.6));
    this.engine.selectorInput.value = partial;
    this.engine.highlightMatches(partial);
    this.closeAIHint();
    this.engine.selectorInput.focus();
  }

  /**
   * 关闭 AI 提示
   */
  closeAIHint() {
    document.getElementById('ai-hint-overlay').classList.add('hidden');
  }

  /**
   * 保存进度到 localStorage
   */
  saveProgress() {
    localStorage.setItem('css-diner-progress', JSON.stringify(this.completedLevels));
  }

  /**
   * 从 localStorage 加载进度
   */
  loadProgress() {
    try {
      const data = localStorage.getItem('css-diner-progress');
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  }
}

// 启动应用
document.addEventListener('DOMContentLoaded', () => {
  window.game = new CSSGame();
});
