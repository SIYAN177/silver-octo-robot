import { Router } from 'express';

const router = Router();

// Coze 工作流配置
const WORKFLOW_ENDPOINT = 'https://wg8t49z7fr.coze.site/run';

// 版块映射到 business_type
const SECTION_TO_BUSINESS_TYPE: Record<string, string> = {
  '成人高考': '成人高考',
  '非全日制研究生': '非全日制研究生',
  '同等学力申硕': '同等学力申硕',
};

// 调用 Coze 工作流
async function callCozeWorkflow(
  title: string,
  section: string
): Promise<{ success: boolean; data?: unknown; error?: string }> {
  try {
    const apiToken = process.env.COZE_WORKLOAD_API_TOKEN;
    if (!apiToken) {
      return { success: false, error: 'API Token 未配置' };
    }

    const businessType = SECTION_TO_BUSINESS_TYPE[section] || section;

    const response = await fetch(WORKFLOW_ENDPOINT, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        title,
        section,
        business_type: businessType,
      }),
    });

    const result = await response.json();

    if (response.ok && result.article) {
      return { success: true, data: result };
    } else {
      return { success: false, error: result.error_message || '工作流执行失败' };
    }
  } catch (error) {
    console.error('调用 Coze 工作流失败:', error);
    return { success: false, error: '网络请求失败' };
  }
}

// 获取版块列表
router.get('/api/sections', (_req, res) => {
  const sections = [
    { value: '成人高考', label: '成人高考' },
    { value: '非全日制研究生', label: '非全日制研究生' },
    { value: '同等学力申硕', label: '同等学力申硕' },
  ];
  res.json({ success: true, data: sections });
});

// 生成文章（同步）
router.post('/api/generate-article', async (req, res) => {
  const { title, section } = req.body as { title: string; section: string };

  if (!title || !section) {
    res.status(400).json({ success: false, error: '缺少必填参数' });
    return;
  }

  const result = await callCozeWorkflow(title, section);

  if (result.success) {
    res.json({ success: true, data: result.data });
  } else {
    res.status(500).json({ success: false, error: result.error });
  }
});

// 生成文章（流式）
router.post('/api/generate-article-stream', async (req, res) => {
  const { title, section } = req.body as { title: string; section: string };

  if (!title || !section) {
    res.status(400).json({ success: false, error: '缺少必填参数' });
    return;
  }

  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');

  const result = await callCozeWorkflow(title, section);

  if (result.success && result.data && typeof result.data === 'object' && 'article' in (result.data as object)) {
    const articleData = result.data as { article: string; run_id?: string };
    res.write(`data: ${JSON.stringify({ success: true, article: articleData.article })}\n\n`);
  } else {
    res.write(`data: ${JSON.stringify({ success: false, error: result.error })}\n\n`);
  }

  res.end();
});

// 健康检查
router.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' });
});

export default router;
