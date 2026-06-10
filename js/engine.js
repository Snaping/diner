/**
 * CSS Diner - 游戏引擎
 * 处理选择器匹配、DOM 渲染、动画、关卡逻辑
 */

class CSSEngine {
  constructor() {
    this.tableSurface = document.getElementById('table-surface');
    this.htmlView = document.getElementById('html-view');
    this.selectorInput = document.getElementById('selector-input');
    this.currentLevel = null;
    this.elements = [];
    this.targetIndices = [];
    this.debounceTimer = null;
  }

  /**
   * 加载关卡到桌面
   */
  loadLevel(level) {
    this.currentLevel = level;
    this.tableSurface.innerHTML = '';

    // 解析 HTML 并渲染到桌面
    const parser = new DOMParser();
    const doc = parser.parseFromString(
      `<div>${level.html}</div>`,
      'text/html'
    );
    const container = doc.body.firstChild;

    // 收集所有元素
    this.elements = [];
    this.renderElements(container, this.tableSurface);

    // 计算目标元素索引
    this.computeTargets(level);

    // 标记目标元素
    this.markTargets();

    // 渲染 HTML 视图
    this.renderHTMLView(level.html);

    // 清空输入
    this.selectorInput.value = '';
    this.clearHighlights();
  }

  /**
   * 递归渲染元素到桌面
   */
  renderElements(source, target) {
    for (const child of source.children) {
      const tagName = child.tagName.toLowerCase();

      // 创建自定义元素
      const el = document.createElement(tagName);

      // 复制属性
      for (const attr of child.attributes) {
        el.setAttribute(attr.name, attr.value);
      }

      // 设置 emoji 内容（如果没有子元素）
      if (child.children.length === 0) {
        const emoji = FOOD_EMOJIS[tagName] || '📦';
        el.textContent = emoji;
      }

      // 设置数据标签用于悬停显示
      let label = `<${tagName}`;
      for (const attr of child.attributes) {
        label += ` ${attr.name}="${attr.value}"`;
      }
      label += child.children.length > 0 ? '>' : '/>';
      el.setAttribute('data-label', label);

      // 注册元素
      const idx = this.elements.length;
      el.setAttribute('data-idx', idx);
      this.elements.push(el);

      target.appendChild(el);

      // 递归处理子元素
      if (child.children.length > 0) {
        this.renderElements(child, el);
      }

      // 入场动画
      el.style.animation = `popIn 0.3s ease ${idx * 0.08}s both`;
    }
  }

  /**
   * 计算目标元素（用正确答案选择器匹配）
   */
  computeTargets(level) {
    this.targetIndices = [];
    try {
      const matched = this.tableSurface.querySelectorAll(level.answer);
      matched.forEach(el => {
        const idx = parseInt(el.getAttribute('data-idx'));
        if (!isNaN(idx)) {
          this.targetIndices.push(idx);
        }
      });
    } catch (e) {
      console.warn('无法解析答案选择器:', level.answer, e);
    }
  }

  /**
   * 标记目标元素（添加晃动动画）
   */
  markTargets() {
    this.elements.forEach((el, idx) => {
      if (this.targetIndices.includes(idx)) {
        // 延迟添加目标动画，等入场动画结束
        setTimeout(() => {
          el.classList.add('target');
        }, this.elements.length * 80 + 300);
      }
    });
  }

  /**
   * 实时高亮匹配元素
   */
  highlightMatches(selector) {
    this.clearHighlights();

    if (!selector || !selector.trim()) return [];

    try {
      const matched = this.tableSurface.querySelectorAll(selector);
      const matchedIndices = [];

      matched.forEach(el => {
        const idx = parseInt(el.getAttribute('data-idx'));
        if (!isNaN(idx)) {
          el.classList.add('highlighted');
          el.classList.remove('target');
          matchedIndices.push(idx);
        }
      });

      // 更新 HTML 视图中的高亮
      this.updateHTMLHighlights(matchedIndices);

      return matchedIndices;
    } catch (e) {
      // 选择器语法错误，静默忽略
      return [];
    }
  }

  /**
   * 清除所有高亮
   */
  clearHighlights() {
    this.elements.forEach(el => {
      el.classList.remove('highlighted', 'correct', 'wrong', 'fly-away');
    });
    // 重新标记目标
    this.elements.forEach((el, idx) => {
      if (this.targetIndices.includes(idx)) {
        el.classList.add('target');
      }
    });
    this.clearHTMLHighlights();
  }

  /**
   * 检查用户答案
   * 返回: { correct: boolean, matchedIndices: number[], targetIndices: number[] }
   */
  checkAnswer(selector) {
    if (!selector || !selector.trim()) {
      return { correct: false, matchedIndices: [], targetIndices: this.targetIndices };
    }

    try {
      const matched = this.tableSurface.querySelectorAll(selector);
      const matchedIndices = [];

      matched.forEach(el => {
        const idx = parseInt(el.getAttribute('data-idx'));
        if (!isNaN(idx)) {
          matchedIndices.push(idx);
        }
      });

      // 排序后比较
      const sortedMatched = [...matchedIndices].sort((a, b) => a - b);
      const sortedTargets = [...this.targetIndices].sort((a, b) => a - b);

      const correct =
        sortedMatched.length === sortedTargets.length &&
        sortedMatched.every((v, i) => v === sortedTargets[i]);

      return { correct, matchedIndices, targetIndices: this.targetIndices };
    } catch (e) {
      return { correct: false, matchedIndices: [], targetIndices: this.targetIndices, error: e.message };
    }
  }

  /**
   * 播放正确动画
   */
  playCorrectAnimation() {
    return new Promise(resolve => {
      // 先显示正确效果
      this.elements.forEach((el, idx) => {
        if (this.targetIndices.includes(idx)) {
          el.classList.remove('target', 'highlighted');
          el.classList.add('correct');
        }
      });

      // 然后飞走
      setTimeout(() => {
        this.elements.forEach((el, idx) => {
          if (this.targetIndices.includes(idx)) {
            el.classList.remove('correct');
            el.classList.add('fly-away');
          }
        });
      }, 600);

      setTimeout(resolve, 1400);
    });
  }

  /**
   * 播放错误动画
   */
  playWrongAnimation(matchedIndices) {
    return new Promise(resolve => {
      this.elements.forEach((el, idx) => {
        if (matchedIndices.includes(idx)) {
          el.classList.remove('target', 'highlighted');
          el.classList.add('wrong');
        }
      });

      setTimeout(() => {
        this.elements.forEach(el => {
          el.classList.remove('wrong');
        });
        this.markTargets();
        resolve();
      }, 700);
    });
  }

  /**
   * 渲染 HTML 视图（带语法高亮）
   */
  renderHTMLView(html) {
    const formatted = this.formatHTML(html);
    this.htmlView.innerHTML = formatted;
  }

  /**
   * 格式化 HTML 为带语法高亮的字符串
   */
  formatHTML(html, indent = 0) {
    const parser = new DOMParser();
    const doc = parser.parseFromString(`<div>${html}</div>`, 'text/html');
    const container = doc.body.firstChild;
    let result = '';
    let elementCounter = 0;

    const processNode = (node, depth) => {
      for (const child of node.children) {
        const tagName = child.tagName.toLowerCase();
        const pad = '  '.repeat(depth);

        // 构建属性字符串
        let attrs = '';
        for (const attr of child.attributes) {
          attrs += ` <span class="attr-name">${attr.name}</span>=<span class="attr-value">"${attr.value}"</span>`;
        }

        const idx = elementCounter++;

        if (child.children.length > 0) {
          // 有子元素：开标签、子元素、闭标签
          result += `${pad}<span class="html-el" data-html-idx="${idx}"><span class="bracket">&lt;</span><span class="tag">${tagName}</span>${attrs}<span class="bracket">&gt;</span></span>\n`;
          processNode(child, depth + 1);
          result += `${pad}<span class="html-el" data-html-idx="${idx}"><span class="bracket">&lt;/</span><span class="tag">${tagName}</span><span class="bracket">&gt;</span></span>\n`;
        } else {
          // 自闭合标签
          result += `${pad}<span class="html-el" data-html-idx="${idx}"><span class="bracket">&lt;</span><span class="tag">${tagName}</span>${attrs} <span class="bracket">/&gt;</span></span>\n`;
        }
      }
    };

    processNode(container, indent);
    return result;
  }

  /**
   * 更新 HTML 视图中的高亮
   */
  updateHTMLHighlights(matchedIndices) {
    this.clearHTMLHighlights();
    matchedIndices.forEach(idx => {
      const htmlEls = this.htmlView.querySelectorAll(`[data-html-idx="${idx}"]`);
      htmlEls.forEach(el => el.classList.add('highlight-line'));
    });
  }

  /**
   * 清除 HTML 视图高亮
   */
  clearHTMLHighlights() {
    this.htmlView.querySelectorAll('.highlight-line').forEach(el => {
      el.classList.remove('highlight-line');
    });
  }

  /**
   * 设置实时预览（带防抖）
   */
  setupLivePreview() {
    this.selectorInput.addEventListener('input', () => {
      clearTimeout(this.debounceTimer);
      this.debounceTimer = setTimeout(() => {
        const selector = this.selectorInput.value.trim();
        this.highlightMatches(selector);
      }, 150);
    });
  }
}

/**
 * AI 提示系统
 */
class AIHintSystem {
  constructor() {
    this.currentStep = 0;
    this.maxSteps = 3;
  }

  /**
   * 获取当前关卡的 AI 提示
   */
  getHint(level, step) {
    if (!level || !level.hintSteps) return null;

    const steps = level.hintSteps;
    if (step >= steps.length) return null;

    return {
      step: step + 1,
      total: steps.length,
      text: steps[step],
      hasMore: step + 1 < steps.length
    };
  }

  /**
   * 生成分析内容
   */
  generateAnalysis(level) {
    if (!level) return '';

    const answer = level.answer;
    const parts = [];

    // 分析选择器组成部分
    if (answer.includes(':')) {
      parts.push('这个关卡需要使用<strong>伪类选择器</strong>');
    }
    if (answer.includes('>')) {
      parts.push('需要使用<strong>子选择器 ></strong>来选择直接子元素');
    }
    if (answer.includes('+')) {
      parts.push('需要使用<strong>相邻兄弟选择器 +</strong>');
    }
    if (answer.includes('~')) {
      parts.push('需要使用<strong>通用兄弟选择器 ~</strong>');
    }
    if (answer.includes('[')) {
      parts.push('需要使用<strong>属性选择器</strong>');
    }
    if (answer.includes('.')) {
      parts.push('需要使用<strong>类选择器</strong>');
    }
    if (answer.includes('#')) {
      parts.push('需要使用<strong>ID 选择器</strong>');
    }
    if (answer.includes(' ') && !answer.includes('>') && !answer.includes('+') && !answer.includes('~')) {
      parts.push('需要使用<strong>后代选择器</strong>（空格）');
    }

    return parts.join('。<br>') + '。';
  }

  /**
   * 重置提示步骤
   */
  reset() {
    this.currentStep = 0;
  }
}
