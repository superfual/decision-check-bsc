# Agentic Wallet authentication investigation

## Verified

- The official Agentic Wallet client can read wallet state, and the verified on-chain activation contract has accepted a real activation from a wallet holding an Agent ID.
- The actual Decision Check EIP-712 login challenge was rejected at Developer Mode preview with 953004. Binance returned no signature.
- Binance Login OAuth2 is described as partner-only. The public documentation does not establish an Agentic Wallet address claim, a proof of its current controller, or availability for hackathon teams.
- The Binance Web3 Connect SDK self-testing docs confirm general wallet connection and address/chain discovery. Those capabilities alone do not establish the Agentic Wallet client identity or satisfy private receipt authentication.

## Question for the hackathon technical channel

Decision Check BSC has deployed and verified AgentIdActivation on chain 56. The user's Agentic Wallet can activate, but the official CLI rejects our non-spending EIP-712 login challenge with 953004 at preview. Is there a supported third-party dApp mechanism to authenticate an Agentic Wallet address and bind it to the app/session, with an approved challenge using an audience, nonce and expiry? If OAuth is the intended path, which Agentic Wallet claim or scope is available to hackathon participants, and how can the app verify it? Our service requires no credentials from the wallet and opens no trading permissions.

This is a draft question and has not been sent. The private API remains gated. A public address, handle, or an activation transaction hash alone cannot authorize private access.

- [Binance Login OAuth2](https://developers.binance.com/en/docs/products/login/introduction)
- [Binance Web3 DApp self-testing](https://developers.binance.com/en/docs/products/web3-dapp/self-testing)
- [Binance Agentic Wallet](https://web3.binance.com/en/dev-docs/products/agentic-wallet/introduction)
