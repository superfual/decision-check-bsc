# Decision Check BSC

**Verify the Rules Behind Every Decision.**

Decision Check is a read-only analysis engine for evaluating on-chain trading decisions on BNB Smart Chain. It feeds the same closed DEX candles to Wyckoff and SMC and uses Portfolio Insider to model portfolio risk across alternative sizes. The user's Agent and wallet control any trading action.

## Repository status

| Component | Status |
| --- | --- |
| Wyckoff and SMC | Python engines with a reference-pool BSC OHLCV adapter. The same closed dataset drives both engines. Fixture-tested; live provider coverage and historical liquidity need validation. |
| Portfolio Insider | Supports comparing multiple sizes and waiting with one fixed risk budget. |
| Agent ID | BSC activation contract source. It checks ownership of the submitted token ID and keeps activation nonpayable. The contract has compiled locally; wallet activation, mainnet deployment and BscScan verification remain pending. |
| DApp and Agent integration | Hosted UI, Agent endpoint, private receipt authentication and end-to-end wallet integration remain pending. |

This repository contains the BSC Python/contract implementation. The hackathon runtime uses BNB Smart Chain and excludes other-chain deployment workflows.

## Run locally

Requires Python 3.11+. The Python test suite uses the standard library.

```sh
python -m unittest discover -s tests
python -m decision_check.dex_review --help
```

Set the server-side environment variable `DECISION_CHECK_COINGECKO_KEY` to use the CoinGecko Pro pool OHLCV adapter. Provide an explicit BSC token contract and reference pool. The adapter rejects missing or stale candles and reports the DEX confirmation as unknown until historical liquidity and retest checks are verified.

```sh
python -m decision_check.dex_review --token TOKEN_CONTRACT --pool POOL_CONTRACT
python -m decision_check.portfolio_insider examples/portfolio-insider/bnb-dca-negative.input.json
```

Compile the activation contract locally:

```sh
npx --yes solc@0.8.24 --bin --abi -o build contracts/AgentIdActivation.sol
```

See [provenance and scope](docs/PROVENANCE.md) for the source baseline and licensing.
