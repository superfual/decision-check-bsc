# Decision Check BSC | Agent ID Hackathon

**Verify the Rules Behind Every Decision.**

Decision Check helps users and their agents examine a market setup before deciding whether to trade. The web dApp gates live analysis using on-chain Agent ID ownership and activation on BNB Smart Chain.

**Miễn phí sử dụng. Kích hoạt một lần có phí mạng BSC.**

## What a user gets

- **Binance Spot CEX** uses closed candles for Binance Spot trading pairs with sufficient candle history, including non-USDT quote assets.
- **BSC DEX** accepts a token contract address. The default Binance Wallet price series has unspecified pool composition. A separately configured data provider supports explicit pools. The engine reports coverage problems and treats unavailable historical liquidity or retest evidence as unconfirmed.
- **Wyckoff and SMC** show market structure, evidence and gaps. The review uses H4 for context and H1 for timing.
- The dApp reads market and activation data. The user controls wallet authorization and trading.

## Agent ID utility

1. The browser creates a key and prepares activation calldata for the user’s Agent to preview through Binance Agentic Wallet.
2. The holder reviews the exact payload and authorizes activation on BSC. The transaction links the browser key commitment and activates the Agent ID in one transaction.
3. The browser proves possession of the key. The service checks the transaction, its activation event and current entitlement. The user can then run a market review without another wallet signature or gas payment.

[Verified BSC activation contract](https://bscscan.com/address/0x0E82d5EF548A5E87D203Fd2c9B186E9AB9672B3D#code)

## Demo and verification

The existing BSC activation was recorded before browser binding was introduced. The updated browser path needs a fresh Agent ID holder to confirm Binance preview, signing and preservation of the complete calldata on BSC. An EVM test covers exact calldata acceptance and rejection of a copied transaction with a different browser key. See the [runbook](ACCESS-API.md) for the flow and hosting prerequisites.

The on-chain evidence identifies the holder address. Wallet application provenance is not attested by the transaction. An already activated Agent ID needs a separate migration path to bind a browser. The submission scope is CEX and DEX market analysis with Agent ID access.
