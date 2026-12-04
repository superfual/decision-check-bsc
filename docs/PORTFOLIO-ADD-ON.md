# Portfolio Insider add-on proposal

Portfolio Insider would answer a single question in v1. What changes if I buy more of a BSC token I already hold? Keep the existing Wyckoff and SMC market review. Add an optional portfolio comparison with its own inputs and evidence.

## Agent flow

1. Resolve the token by BSC contract address. The user's agent reads the matching holding and payment asset via Binance Agentic Wallet. Ask before sharing a snapshot with Decision Check. Include only necessary balances, observation time and quote currency. Keep the wallet session in the agent.
2. Read the average acquisition price of the units still held only when the source explicitly provides it or a complete set of acquisitions and disposals can establish it under an agreed cost method. The published balance fields show current price and value. If the average is missing or uncertain, the agent asks for the average entry and currency, or total cost of the remaining units. Mark user input as self-reported. If the user skips it, still compare position size and exposure with available data.
3. Compare no buy and user-entered buy sizes. Use a read-only quote for expected token units and quote currency. Compare post-buy token units, payment balance, concentration if a consistent wallet valuation exists, and estimated average cost when cost basis and quoted units exist.
4. Show the tradeoffs and keep the quote separate from wallet authorization. Report stale, missing or mixed-currency inputs explicitly. No wallet credentials or signing permissions move to the dApp.

## Calculation and acceptance

- New average cost = (remaining acquisition cost + new purchase cost + separately accounted fees) / (remaining units + quoted units). Use one currency and count each fee once.
- Current and projected weight use consistent prices and wallet scope. Remaining payment balance includes any fees paid from that asset. Display BSC gas separately if paid from BNB.
- Same ticker on another contract is a different asset. Reject a mismatched contract or chain and disallow comparisons that exceed available spend plus fees.
- Missing cost basis leaves average cost unknown. Missing wallet valuation leaves concentration unknown. A token transfer or airdrop must not be assumed to have a known cost.
- Add tests for duplicate symbols, missing cost basis, insufficient funds, mismatched currency, and no-buy/250/500 comparisons. Reuse existing Portfolio Insider calculation and validation where they fit.
- Portfolio questions do not currently trigger live wallet reads from the web. A consented agent-to-dApp snapshot path and real-wallet read-only check are required before release.

[Official wallet balance and history](https://github.com/binance/binance-skills-hub/blob/main/skills/binance-web3/binance-agentic-wallet/references/wallet-view.md)
