# The access and receipt API

**Miễn phí sử dụng. Kích hoạt một lần có phí mạng BSC.**

The intended client is the Binance Agentic Wallet skill. This API checks a wallet's Decision Check signature and live activation on BSC. The signature proves address control for Decision Check. It does not attest which wallet application created it. App-specific attestation and end-to-end Binance signing are pending. The API asks for no Binance credentials or token approvals and never sends trades.

## Local service

Install the pinned direct dependencies with npm install. Set DECISION_CHECK_AUDIENCE to the intended application origin and DECISION_CHECK_RECEIPT_DIR to a private, absolute directory outside the repo, then run npm start. The API binds loopback. Before public hosting use TLS, per-client rate limits, an authenticated Agent integration, and private storage permissions. Challenges and sessions live in memory and expire in 5 and 15 minutes respectively.

1. POST /auth/challenge with wallet and the .ai handle without its suffix. The response is purpose-specific EIP-712 typed data.
2. The intended client previews the challenge in Binance Developer Mode. After the user approves the signature through that client, POST /auth/session with nonce and a standard EIP-712 signature. The API consumes the challenge once and checks the wallet's active Agent ID entitlement. A client adapter for the Binance signature response format still needs end-to-end verification.
3. POST /analysis with a bearer session and token (the BSC contract address). Optional pool selects the reference-pool provider and optional save=true stores a private receipt, returning its ID and exact encoded report. By default the response returns market analysis without saving. This initial endpoint runs Wyckoff and SMC; Portfolio Insider alternatives are currently available through the Python engine and are not wired into this API yet.
4. GET /receipts/{receiptId} with a bearer session. The requester must be the original owner and still have access. The SHA-256 digest covers the UTF-8 bytes of the exact receipt payload. It supports integrity comparison against a trusted digest, not independent replay or assurance of market inputs.

Run npm run test:service for signing, replay protection and two-wallet isolation tests. These tests use locally generated wallets and a mock authorization service. They do not represent a Binance Wallet signature or a hosted release.
