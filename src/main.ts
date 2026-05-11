// 刷词类官网文章生成器应用

// 渲染输入表单
function renderInputForm(): string {
  return `
    <div class="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 py-12 px-4">
      <div class="max-w-5xl mx-auto">
        <!-- 标题区域 -->
        <div class="text-center mb-12">
          <div class="inline-flex items-center justify-center w-16 h-16 bg-blue-100 rounded-full mb-6">
            <svg class="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
            </svg>
          </div>
          <h1 class="text-4xl font-bold text-gray-900 mb-4">刷词类官网文章生成器</h1>
          <p class="text-gray-600 text-lg">输入文章标题和版块，快速生成专业官网文章</p>
        </div>

        <!-- 输入表单 -->
        <div class="bg-white rounded-2xl shadow-xl p-8 mb-8">
          <div class="space-y-6">
            <!-- 文章标题 -->
            <div>
              <label for="title" class="block text-sm font-medium text-gray-700 mb-2">
                <span class="flex items-center gap-2">
                  <svg class="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z"></path>
                  </svg>
                  文章标题
                </span>
              </label>
              <input 
                type="text" 
                id="title" 
                placeholder="文章标题需要带上相关版块名称，避免项目间干扰"
                class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all outline-none"
              />
            </div>

            <!-- 所属版块 -->
            <div>
              <label for="section" class="block text-sm font-medium text-gray-700 mb-2">
                <span class="flex items-center gap-2">
                  <svg class="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"></path>
                  </svg>
                  所属版块
                </span>
              </label>
              <select 
                id="section" 
                class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all outline-none bg-white"
              >
                <option value="成人高考">成人高考</option>
                <option value="非全日制研究生">非全日制研究生</option>
                <option value="同等学力申硕">同等学力申硕</option>
              </select>
            </div>

            <!-- 生成按钮 -->
            <button 
              id="generateBtn"
              class="w-full py-4 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-medium rounded-lg hover:from-blue-700 hover:to-indigo-700 transition-all shadow-lg hover:shadow-xl flex items-center justify-center gap-2"
            >
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path>
              </svg>
              <span id="btnText">生成文章</span>
            </button>
          </div>
        </div>

        <!-- 加载状态（初始隐藏） -->
        <div id="loadingSection" class="hidden bg-white rounded-2xl shadow-xl p-8 mb-8">
          <div class="flex flex-col items-center justify-center py-8">
            <div class="animate-spin rounded-full h-12 w-12 border-4 border-blue-200 border-t-blue-600 mb-4"></div>
            <p class="text-gray-600" id="loadingText">正在调用工作流生成文章...</p>
          </div>
        </div>

        <!-- 文章输出区域（初始隐藏） -->
        <div id="articleOutput" class="hidden">
          <!-- 文章卡片将通过JS动态插入 -->
        </div>

        <!-- 提示信息 -->
        <div class="text-center text-sm text-gray-500">
          <p>Work-flow：@COZE-YANSI182学历-官网刷词类文章工作流</p>
        </div>
      </div>
    </div>
  `;
}

// 解析 Markdown 内容，转换为带格式的 HTML
function parseMarkdown(markdown: string): string {
  const lines = markdown.split('\n');
  const result: string[] = [];
  let currentParagraph: string[] = [];
  
  const flushParagraph = () => {
    if (currentParagraph.length > 0) {
      result.push(`<p class="text-gray-700 leading-relaxed mb-4">${currentParagraph.join(' ')}</p>`);
      currentParagraph = [];
    }
  };
  
  for (const line of lines) {
    const trimmedLine = line.trim();
    
    if (!trimmedLine) {
      flushParagraph();
      continue;
    }
    
    // 处理二级标题 ## 标题
    const h2Match = trimmedLine.match(/^##\s+(.+)$/);
    if (h2Match) {
      flushParagraph();
      result.push(`<h2 class="text-xl font-bold text-gray-900 mt-8 mb-4 pb-2 border-b border-gray-200">${h2Match[1]}</h2>`);
      continue;
    }
    
    // 处理一级标题 # 标题（跳过，因为文章标题已单独显示）
    const h1Match = trimmedLine.match(/^#\s+(.+)$/);
    if (h1Match) {
      flushParagraph();
      continue;
    }
    
    // 处理粗体文本 **text**
    let processedLine = trimmedLine.replace(/\*\*(.+?)\*\*/g, '<strong class="font-bold text-gray-900">$1</strong>');
    
    // 处理普通段落
    currentParagraph.push(processedLine);
  }
  
  flushParagraph();
  return result.join('\n');
}

// 渲染文章卡片（解析 markdown 内容）
function renderArticleCard(title: string, section: string, markdownContent: string): string {
  const parsedContent = parseMarkdown(markdownContent);
  
  return `
    <article class="bg-white rounded-xl shadow-lg overflow-hidden">
      <!-- 文章头部 -->
      <div class="bg-gradient-to-r from-blue-600 to-indigo-600 px-8 py-12 text-white">
        <div class="flex items-center gap-3 mb-4">
          <span class="px-3 py-1 bg-white/20 rounded-full text-sm">${section}</span>
        </div>
        <h1 class="text-3xl font-bold mb-4">${title}</h1>
      </div>
      
      <!-- 文章正文（解析后的 Markdown） -->
      <div class="px-8 py-8 max-w-4xl mx-auto">
        <div class="article-body">
          ${parsedContent}
        </div>
        
        <!-- 一键复制按钮 -->
        <div class="mt-8 flex justify-center">
          <button id="copyAllBtn" class="px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-medium rounded-lg hover:from-blue-700 hover:to-indigo-700 transition-all shadow-md hover:shadow-lg flex items-center gap-2">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"></path>
            </svg>
            <span>一键复制</span>
          </button>
        </div>

        <!-- 文章修改小TIPS -->
        <div class="mt-8 px-6 py-5 bg-amber-50 border border-amber-200 rounded-xl">
          <h3 class="text-amber-800 font-semibold mb-3 flex items-center gap-2">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"></path>
            </svg>
            文章修改小TIPS
          </h3>
          <ul class="text-amber-900 text-sm space-y-2 pl-2">
            <li class="flex items-start gap-2">
              <span class="text-amber-600 font-medium">1.</span>
              <span>检查文章客观错误</span>
            </li>
            <li class="flex items-start gap-2">
              <span class="text-amber-600 font-medium">2.</span>
              <span>检查开头段和正文第一段诸如"固定引用大标题""精要回答""引入展开""展开回答"等提示词</span>
            </li>
            <li class="flex items-start gap-2">
              <span class="text-amber-600 font-medium">3.</span>
              <span>删去与学历项目产品无关的内容</span>
            </li>
            <li class="flex items-start gap-2">
              <span class="text-amber-600 font-medium">4.</span>
              <span>检查锚文本插入情况</span>
            </li>
            <li class="flex items-start gap-2">
              <span class="text-amber-600 font-medium">5.</span>
              <span>手动分段</span>
            </li>
          </ul>
        </div>
      </div>
    </article>
  `;
}

// 显示错误提示
function showError(message: string): void {
  alert(message);
}

// 按钮状态枚举
type BtnState = 'idle' | 'loading' | 'done';

// 更新按钮状态
function updateBtnState(state: BtnState): void {
  const generateBtn = document.getElementById('generateBtn');
  const btnText = document.getElementById('btnText');
  
  if (!generateBtn || !btnText) return;
  
  switch (state) {
    case 'idle':
      btnText.textContent = '生成文章';
      (generateBtn as HTMLButtonElement).disabled = false;
      generateBtn.classList.remove('opacity-70', 'cursor-not-allowed');
      break;
    case 'loading':
      btnText.textContent = '生成中...';
      (generateBtn as HTMLButtonElement).disabled = true;
      generateBtn.classList.add('opacity-70', 'cursor-not-allowed');
      break;
    case 'done':
      btnText.textContent = '生成完毕';
      (generateBtn as HTMLButtonElement).disabled = false;
      generateBtn.classList.remove('opacity-70', 'cursor-not-allowed');
      break;
  }
}

// 显示加载状态
function showLoading(show: boolean, text?: string): void {
  const loadingSection = document.getElementById('loadingSection');
  const loadingText = document.getElementById('loadingText');

  if (loadingSection) {
    loadingSection.classList.toggle('hidden', !show);
  }
  if (loadingText && text) {
    loadingText.textContent = text;
  }
}

// 调用后端API生成文章
async function generateArticleApi(
  title: string,
  section: string
): Promise<{ success: boolean; data?: unknown; error?: string }> {
  try {
    const response = await fetch('/api/generate-article', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ title, section }),
    });

    const result = await response.json();
    return result;
  } catch (error) {
    const message = error instanceof Error ? error.message : '网络请求失败';
    return { success: false, error: message };
  }
}

// 渲染文章结果（直接使用 markdown 内容）
function renderArticleResult(data: unknown, title: string, section: string): void {
  const articleOutput = document.getElementById('articleOutput');
  if (!articleOutput) return;

  let markdownContent = '';

  if (typeof data === 'object' && data !== null) {
    const responseData = data as Record<string, unknown>;
    
    // 从响应中提取 article 字段（markdown 内容）
    if ('article' in responseData) {
      markdownContent = responseData.article as string;
    } else if ('data' in responseData && typeof responseData.data === 'object') {
      const innerData = responseData.data as Record<string, unknown>;
      if ('article' in innerData) {
        markdownContent = innerData.article as string;
      }
    }
  }

  // 如果没有获取到内容，显示错误
  if (!markdownContent) {
    markdownContent = '<p style="color: red;">获取文章内容失败，请稍后重试。</p>';
  }

  // 渲染文章卡片
  articleOutput.innerHTML = renderArticleCard(title, section, markdownContent);
  articleOutput.classList.remove('hidden');

  // 绑定一键复制按钮
  const copyAllBtn = document.getElementById('copyAllBtn');
  if (copyAllBtn) {
    copyAllBtn.addEventListener('click', () => {
      // 构建复制内容：标题 + 版块 + 正文内容
      const articleBody = document.querySelector('.article-body');
      const plainText = articleBody?.textContent?.trim() || '';
      const copyContent = `【标题】${title}\n\n【版块】${section}\n\n【正文】\n${plainText}`;
      
      navigator.clipboard.writeText(copyContent).then(() => {
        // 显示复制成功提示
        const originalText = copyAllBtn.querySelector('span');
        if (originalText) {
          const original = originalText.textContent;
          originalText.textContent = '复制成功！';
          copyAllBtn.classList.remove('from-blue-600', 'to-indigo-600', 'hover:from-blue-700', 'hover:to-indigo-700');
          copyAllBtn.classList.add('from-green-500', 'to-green-600');
          
          setTimeout(() => {
            originalText.textContent = original;
            copyAllBtn.classList.remove('from-green-500', 'to-green-600');
            copyAllBtn.classList.add('from-blue-600', 'to-indigo-600', 'hover:from-blue-700', 'hover:to-indigo-700');
          }, 2000);
        }
      }).catch(() => {
        showError('复制失败，请手动复制');
      });
    });
  }
}

// 初始化应用
function initApp(): void {
  const app = document.getElementById('app');

  if (!app) {
    console.error('App element not found');
    return;
  }

  // 渲染输入表单
  app.innerHTML = renderInputForm();

  // 获取DOM元素
  const titleInput = document.getElementById('title') as HTMLInputElement;
  const sectionSelect = document.getElementById('section') as HTMLSelectElement;
  const generateBtn = document.getElementById('generateBtn') as HTMLButtonElement;

  // 生成按钮点击事件
  generateBtn.addEventListener('click', async () => {
    const title = titleInput.value.trim();
    const section = sectionSelect.value;

    // 验证输入
    if (!title) {
      showError('请输入文章标题');
      titleInput.focus();
      return;
    }

    if (!section) {
      showError('请选择所属版块');
      sectionSelect.focus();
      return;
    }

    // 设置按钮状态为"生成中"
    updateBtnState('loading');
    showLoading(true, '正在调用工作流生成文章...');

    // 调用API
    const result = await generateArticleApi(title, section);

    // 隐藏加载状态
    showLoading(false);

    if (!result.success) {
      // 生成失败，恢复按钮状态
      updateBtnState('idle');
      showError(result.error || '生成文章失败，请稍后重试');
      return;
    }

    // 设置按钮状态为"生成完毕"
    updateBtnState('done');
    
    // 渲染文章结果
    renderArticleResult(result.data, title, section);

    // 滚动到文章区域
    const articleOutput = document.getElementById('articleOutput');
    if (articleOutput) {
      articleOutput.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    // 3秒后恢复按钮状态为"生成文章"
    setTimeout(() => {
      updateBtnState('idle');
    }, 3000);
  });

  // 回车键触发生成
  titleInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
      generateBtn.click();
    }
  });
}

// 添加 Markdown 样式
const style = document.createElement('style');
style.textContent = `
  .article-content {
    color: #374151;
    line-height: 1.8;
    font-size: 16px;
  }
  .article-content h1 {
    font-size: 2em;
    font-weight: 700;
    margin-top: 1.5em;
    margin-bottom: 0.75em;
    color: #1f2937;
    border-bottom: 2px solid #e5e7eb;
    padding-bottom: 0.3em;
  }
  .article-content h2 {
    font-size: 1.5em;
    font-weight: 600;
    margin-top: 1.5em;
    margin-bottom: 0.5em;
    color: #1f2937;
    border-left: 4px solid #3b82f6;
    padding-left: 0.5em;
  }
  .article-content h3 {
    font-size: 1.25em;
    font-weight: 600;
    margin-top: 1.25em;
    margin-bottom: 0.5em;
    color: #374151;
  }
  .article-content p {
    margin-bottom: 1em;
  }
  .article-content ul, .article-content ol {
    margin-bottom: 1em;
    padding-left: 2em;
  }
  .article-content li {
    margin-bottom: 0.5em;
  }
  .article-content strong {
    font-weight: 600;
    color: #1f2937;
  }
  .article-content em {
    font-style: italic;
  }
  .article-content code {
    background-color: #f3f4f6;
    padding: 0.2em 0.4em;
    border-radius: 3px;
    font-family: 'Courier New', monospace;
    font-size: 0.9em;
  }
  .article-content pre {
    background-color: #1f2937;
    color: #f9fafb;
    padding: 1em;
    border-radius: 8px;
    overflow-x: auto;
    margin-bottom: 1em;
  }
  .article-content pre code {
    background-color: transparent;
    padding: 0;
    color: inherit;
  }
  .article-content blockquote {
    border-left: 4px solid #3b82f6;
    padding-left: 1em;
    margin-left: 0;
    margin-bottom: 1em;
    color: #6b7280;
    font-style: italic;
  }
  .article-content a {
    color: #3b82f6;
    text-decoration: none;
  }
  .article-content a:hover {
    text-decoration: underline;
  }
  .article-content table {
    width: 100%;
    border-collapse: collapse;
    margin-bottom: 1em;
  }
  .article-content th, .article-content td {
    border: 1px solid #e5e7eb;
    padding: 0.5em;
    text-align: left;
  }
  .article-content th {
    background-color: #f3f4f6;
    font-weight: 600;
  }
`;
document.head.appendChild(style);

// 启动应用
document.addEventListener('DOMContentLoaded', initApp);

// 导出初始化函数供外部使用
export { initApp };
