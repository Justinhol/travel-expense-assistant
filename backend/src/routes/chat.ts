import { Router, Request, Response } from 'express';

export const chatRouter = Router();

chatRouter.post('/chat/completions', async (req: Request, res: Response) => {
  const apiKey = process.env.FASTGPT_API_KEY;
  const baseUrl = process.env.FASTGPT_BASE_URL || 'https://cloud.fastgpt.cn';

  if (!apiKey) {
    res.status(500).json({ error: 'FASTGPT_API_KEY 未配置' });
    return;
  }

  const { stream, ...body } = req.body;
  const useStream = stream !== false;

  try {
    const upstreamRes = await fetch(`${baseUrl}/api/v1/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({ ...body, stream: useStream }),
    });

    if (!upstreamRes.ok) {
      const errText = await upstreamRes.text();
      res.status(upstreamRes.status).json({ error: errText });
      return;
    }

    if (!useStream || !upstreamRes.body) {
      const data = await upstreamRes.json();
      res.json(data);
      return;
    }

    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no');

    const reader = upstreamRes.body.getReader();
    const decoder = new TextDecoder();

    const pump = async () => {
      try {
        while (true) {
          const { done, value } = await reader.read();
          if (done) {
            res.end();
            break;
          }
          res.write(decoder.decode(value, { stream: true }));
        }
      } catch {
        res.end();
      }
    };

    pump();
  } catch (err: any) {
    res.status(502).json({ error: `代理请求失败: ${err.message}` });
  }
});
