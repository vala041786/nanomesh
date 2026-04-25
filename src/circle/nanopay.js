const { http, uuidv4 } = require('./client');
const { circle, pricing } = require('../config');

const paymentLog = [];

async function nanopay({ fromWalletId, toAddress, amountUsdc, reason }) {
  // Skip if below minimum threshold (avoid dust payments)
  if (amountUsdc < pricing.minPayment) {
    console.log(`[nanopay] skip — $${amountUsdc.toFixed(6)} below threshold`);
    return null;
  }

  const idempotencyKey = uuidv4();
  
  try {
    const { data } = await http.post('/developer/transactions/transfer', {
      idempotencyKey,
      walletId: fromWalletId,
      destinationAddress: toAddress,
      amounts: [amountUsdc.toFixed(6)],
      tokenId: circle.usdcTokenId,
      fee: {
        type: 'FIXED',            // Arc: predictable fixed fee
        amount: '0',              // Gas-free nanopayments on Arc
        tokenId: circle.usdcTokenId,
      },
    });

    const tx = data.data.transaction;
    const entry = {
      id: tx.id,
      from: fromWalletId,
      to: toAddress,
      amount: amountUsdc,
      reason,
      state: tx.state,
      timestamp: new Date().toISOString(),
    };
    paymentLog.push(entry);
    console.log(`[nanopay] ✓ $${amountUsdc.toFixed(6)} USDC → ${toAddress.slice(0,10)}… (${reason})`);
    return entry;
  } catch (err) {
    console.error('[nanopay] error:', err.response?.data || err.message);
    throw err;
  }
}

// Batch pay multiple agents (run in parallel)
async function batchNanopay(fromWalletId, payments) {
  return Promise.all(
    payments.map(p => nanopay({ fromWalletId, ...p }))
  );
}

function getPaymentLog() { return paymentLog; }

module.exports = { nanopay, batchNanopay, getPaymentLog };