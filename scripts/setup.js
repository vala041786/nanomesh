require('dotenv').config();
const { createWalletSet } = require('../src/circle/wallets');

async function setup() {
  console.log('Creating NanoMesh wallet set on Arc...');
  const ws = await createWalletSet('NanoMesh');
  console.log('\nWallet Set ID:', ws.id);
  console.log('\nAdd this to your .env:');
  console.log('CIRCLE_WALLET_SET_ID=' + ws.id);
  console.log('\nFund your orchestrator wallet with Arc testnet USDC from the Circle faucet.');
}

setup().catch(console.error);