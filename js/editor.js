/**
 * CSS Diner - 关卡编辑器
 * 允许用户创建、保存、导入/导出自定义关卡
 */

class LevelEditor {
  constructor() {
    this.customLevels = this.loadCustomLevels();
    this.overlay = document.getElementById('editor-overlay');
    this.previewTable = document.getElementById('ed-preview-table');
    this.setupEvents();
  }

  /**
   * 绑定编辑器事件
   */
  setupEvents() {
    document.getElementById('btn-editor').addEventListener('click', () => this.open());
    document.getElementById('btn-close-editor').addEventListener('click', () => this.close());
    document.getElementById('btn-ed-preview').addEventListener('click', () => this.preview());
    document.getElementById('btn-ed-save').addEventListener('click', () => this.save());
    document.getElementById('btn-ed-export').addEventListener('click', () => this.exportJSON());
    document.getElementById('btn-ed-import').addEventListener('click', () => {
      document.getElementById('ed-import-file').click();
    });
    document.getElementById('ed-import-file').addEventListener('change', (e) => this.importJSON(e));

    // 点击遮罩关闭
    this.overlay.addEventListener('click', (e) => {
      if (e.target === this.overlay) this.close();
    });
  }

  /**
   * 打开编辑器
   */
  open() {
    this.overlay.classList.remove('hidden');
    this.renderCustomLevelsList();
  }

  /**
   * 关闭编辑器
   */
  close() {
    this.overlay.classList.add('hidden');
  }

  /**
   * 预览关卡
   */
  preview() {
    const html = document.getElementById('ed-html').value.trim();
    if (!html) return;

    this.previewTable.innerHTML = '';

    const parser = new DOMParser();
    const doc = parser.parseFromString(`<div>${html}</div>`, 'text/html');
    const container = doc.body.firstChild;

    this.renderPreviewElements(container, this.previewTable);
  }

  /**
   * 递归渲染预览元素
   */
  renderPreviewElements(source, target) {
    for (const child of source.children) {
      const tagName = child.tagName.toLowerCase();
      const el = document.createElement(tagName);

      for (const attr of child.attributes) {
        el.setAttribute(attr.name, attr.value);
      }

      if (child.children.length === 0) {
        el.textContent = FOOD_EMOJIS[tagName] || '📦';
      }

      target.appendChild(el);

      if (child.children.length > 0) {
        this.renderPreviewElements(child, el);
      }
    }
  }

  /**
   * 保存自定义关卡
   */
  save() {
    const title = document.getElementById('ed-title').value.trim();
    const desc = document.getElementById('ed-desc').value.trim();
    const html = document.getElementById('ed-html').value.trim();
    const answer = document.getElementById('ed-answer').value.trim();
    const hint = document.getElementById('ed-hint').value.trim();

    if (!title || !html || !answer) {
      alert('请至少填写标题、HTML 结构和正确选择器');
      return;
    }

    const level = {
      id: 'custom_' + Date.now(),
      title,
      description: desc || title,
      html,
      answer,
      hint: hint || '试着分析 HTML 结构',
      hintSteps: [
        hint || '仔细观察 HTML 结构',
        `目标选择器包含 ${answer.length} 个字符`,
        `答案是: ${answer}`
      ],
      isCustom: true
    };

    this.customLevels.push(level);
    this.saveCustomLevels();
    this.renderCustomLevelsList();
    this.clearForm();

    // 通知主应用更新关卡列表
    window.dispatchEvent(new CustomEvent('custom-levels-changed'));

    alert('关卡保存成功！');
  }

  /**
   * 清空表单
   */
  clearForm() {
    document.getElementById('ed-title').value = '';
    document.getElementById('ed-desc').value = '';
    document.getElementById('ed-html').value = '';
    document.getElementById('ed-answer').value = '';
    document.getElementById('ed-hint').value = '';
    this.previewTable.innerHTML = '';
  }

  /**
   * 导出自定义关卡为 JSON
   */
  exportJSON() {
    if (this.customLevels.length === 0) {
      alert('没有自定义关卡可导出');
      return;
    }

    const data = JSON.stringify(this.customLevels, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);

    const a = document.createElement('a');
    a.href = url;
    a.download = 'css-diner-custom-levels.json';
    a.click();

    URL.revokeObjectURL(url);
  }

  /**
   * 从 JSON 文件导入关卡
   */
  importJSON(event) {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target.result);
        if (!Array.isArray(data)) {
          alert('无效的关卡文件格式');
          return;
        }

        let count = 0;
        for (const level of data) {
          if (level.title && level.html && level.answer) {
            level.id = level.id || 'custom_' + Date.now() + '_' + count;
            level.isCustom = true;
            level.hintSteps = level.hintSteps || [
              level.hint || '仔细分析 HTML 结构',
              `答案是: ${level.answer}`
            ];
            this.customLevels.push(level);
            count++;
          }
        }

        this.saveCustomLevels();
        this.renderCustomLevelsList();
        window.dispatchEvent(new CustomEvent('custom-levels-changed'));

        alert(`成功导入 ${count} 个关卡！`);
      } catch (err) {
        alert('解析文件失败: ' + err.message);
      }
    };
    reader.readAsText(file);
    event.target.value = '';
  }

  /**
   * 渲染自定义关卡列表
   */
  renderCustomLevelsList() {
    const container = document.getElementById('custom-levels-container');
    container.innerHTML = '';

    if (this.customLevels.length === 0) {
      container.innerHTML = '<p style="color: var(--text-dim); font-size: 0.85rem;">还没有自定义关卡</p>';
      return;
    }

    this.customLevels.forEach((level, idx) => {
      const item = document.createElement('div');
      item.className = 'custom-level-item';
      item.innerHTML = `
        <span>${level.title}</span>
        <div class="custom-level-actions">
          <button class="play-btn" data-idx="${idx}" title="开始游戏">▶️</button>
          <button class="delete-btn" data-idx="${idx}" title="删除">🗑️</button>
        </div>
      `;
      container.appendChild(item);
    });

    // 绑定按钮事件
    container.querySelectorAll('.play-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.dataset.idx);
        this.close();
        window.dispatchEvent(new CustomEvent('play-custom-level', { detail: { index: idx } }));
      });
    });

    container.querySelectorAll('.delete-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.dataset.idx);
        if (confirm('确定删除此关卡？')) {
          this.customLevels.splice(idx, 1);
          this.saveCustomLevels();
          this.renderCustomLevelsList();
          window.dispatchEvent(new CustomEvent('custom-levels-changed'));
        }
      });
    });
  }

  /**
   * 从 localStorage 加载自定义关卡
   */
  loadCustomLevels() {
    try {
      const data = localStorage.getItem('css-diner-custom-levels');
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  }

  /**
   * 保存自定义关卡到 localStorage
   */
  saveCustomLevels() {
    localStorage.setItem('css-diner-custom-levels', JSON.stringify(this.customLevels));
  }

  /**
   * 获取所有自定义关卡
   */
  getCustomLevels() {
    return this.customLevels;
  }
}
