# BSC verification — 3 December 2026

## Live market evidence

The [official Binance Wallet Skill](https://github.com/binance/binance-skills-hub/tree/main/skills/binance-web3/query-token-info) price route returned BSC data without wallet credentials. WBNB ran through both engines on one snapshot, with 120 D1, 240 H4, and 300 H1 closed candles. Their last close boundaries were 00:00, 08:00, and 11:00 UTC respectively. Snapshot SHA-256: 33b47eeac37b85994f7e452f5f2e67d4670331bc4a25fe820d26c774ef905076. The sparse probe (BSC contract 0x7689e7f1ccf860796dda161c8fd17ec3cb3c7777) returned just one open candle in each queried interval and was rejected with insufficient closed candles. Source metadata may omit the trade count even when price and volume are present. Preserve unknown count instead of inferring zero.

A GeckoTerminal pool probe returned D1 and H4 for USDT/WBNB, then rate-limited the remaining requests. The Binance series is scoped by token, with pool composition unspecified. Neither observed feed established historical liquidity at the breakout. Market analysis remains provisional for the DEX confirmation gate.

## Agent ID

A read-only RPC check returned BSC chain ID 56, nonempty bytecode, and ERC-721 interface support at the configured registry address. The activation contract was compiled and exercised in a local EVM with that registry address populated by a mock. Verified successful activation and event, wrong owner and ID, nonpayable rejection, repeated activation, lost ownership, unavailable registry, and wrong chain. Unavailable registry is denied through the read-only access check.

The real Agentic Wallet returned UNCONNECTED. No wallet pairing, signing, activation, transaction, or mainnet deployment was performed. Real wallet confirmation and the deployed contract path remain pending.

Python: 53 passing tests. Solidity: local EVM suite passed.
