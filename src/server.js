const express = require('express');
const router = express.Router();
const { orchestrate } = require('../agents/orchestrator');
const { getPaymentLog } = require('../circle/nanopay');
const { getAllAgents } = require('../agents/registry');

// POST /api/task — submit a task to NanoMesh
router.post('/task', async (req, res) => {
  const { task } = req.body;
  if (!task || typeof task !== 'string') {
    return res.status(400).json({ error: 'task string required' });
  }

  // Stream progress events back via SSE-style response
  const io = req.app.get('io');

  try {
    const result = await orchestrate(task, (event) => {
      io?.emit('task:progress', event);
    });
    res.json({ success: true, ...result });
  } catch (err) {
    console.error('[api] task error:', err.message);
    res.status(500).json({ error: err.message });
  }
});

// GET /api/agents — current agent wallet balances & stats
router.get('/agents', (req, res) => {
  res.json(getAllAgents());
});

// GET /api/payments — full payment history
router.get('/payments', (req, res) => {
  res.json(getPaymentLog());
});

// GET /api/health
router.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

module.exports = router;