# Deploy the hackathon web dApp

Apply the repository's Render Blueprint. It provisions a single free Docker web service with Node and Python. Render provides the HTTPS origin through RENDER_EXTERNAL_URL. Keep that origin stable before any wallet pays activation gas. The public deployment uses market analysis without receipt storage.

## Verify before sharing

1. Check that GET / loads the web interface and that an unauthenticated POST /analysis returns 401.
2. Use a fresh Agent ID held by a Binance Agentic Wallet with BSC gas. Generate its browser-bound activation request from the final HTTPS origin. In the wallet preview, compare chain 56, the contract address, zero value and the complete calldata. Stop if preview rejects or changes the calldata.
3. After the holder approves, check that the confirmed transaction opens a session in the original browser. Check that another browser cannot use the same transaction. Run one Binance Spot review and one BSC DEX review.
4. Keep the original browser profile. A restart can expire sessions, and the original browser can open a new session using its saved key and transaction hash.
