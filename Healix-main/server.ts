import express, { Request, Response } from 'express';
import cors from 'cors';
import fetch from 'node-fetch';

const app = express();
const PORT = process.env.PORT || 3001;
const PY_BACKEND = process.env.DIALOGPT_URL || 'http://localhost:8000/chat';

app.use(cors());
app.use(express.json());

app.post('/api/chat', async (req: Request, res: Response) => {
  try {
    const { sessionId, text } = req.body || {};
    if (!text || !sessionId) {
      return res.status(400).json({ error: 'Missing sessionId or text' });
    }

    const pyRes = await fetch(PY_BACKEND, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sessionId, text })
    });

    if (!pyRes.ok) {
      const errText = await pyRes.text();
      return res.status(502).json({ error: 'Backend error', detail: errText });
    }

    const data = await pyRes.json();
    return res.json(data);
  } catch (err: any) {
    return res.status(500).json({ error: 'Gateway error', detail: err?.message || String(err) });
  }
});

app.listen(PORT, () => {
  console.log(`Node gateway listening on http://localhost:${PORT}`);
});


