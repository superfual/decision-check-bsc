# Decision Check BSC

**Verify the Rules Behind Every Decision.**

Decision Check is a read-only analysis engine for evaluating on-chain trading decisions on BNB Smart Chain. It feeds the same closed DEX candles to Wyckoff and SMC and uses Portfolio Insider to model portfolio risk across alternative sizes. The user's Agent and wallet control any trading action.

**Miễn phí sử dụng. Kích hoạt một lần có phí mạng BSC.**

## Repository status

| Component | Status |
| --- | --- |
| Wyckoff and SMC | Python engines with a reference-pool BSC OHLCV adapter. The same closed dataset drives both engines. Verified live on WBNB with a sparse-token rejection. Historical liquidity and retest confirmation remain pending. |
| Portfolio Insider | Supports comparing multiple sizes and waiting with one fixed risk budget. |
| Agent ID | BSC activation contract source. It checks ownership of the submitted token ID and keeps activation nonpayable. The contract has passed local EVM tests; wallet activation, mainnet deployment and BscScan verification remain pending. |
| DApp and Agent integration | Local access and private market receipt API with signature and activation checks. Local API includes optional Spot portfolio comparisons. Hosted UI and a supported end-to-end Binance authentication path remain pending. |

This repository contains the BSC Python/contract implementation. The hackathon runtime uses BNB Smart Chain and excludes other-chain deployment workflows.

## Run locally

Requires Python 3.11+. The Python test suite uses the standard library.

```sh
python -m unittest discover -s tests
python -m decision_check.dex_review --help
```

The default data source is the public BSC token price series used by Binance Wallet's query-token-info skill. Its pool composition is unspecified. The adapter uses closed candles and rejects incomplete coverage. An explicit pool is supported through CoinGecko Pro with a server-side DECISION_CHECK_COINGECKO_KEY. DEX confirmation remains unknown until historical liquidity and retest checks are available.

```sh
python -m decision_check.dex_review --token 0xbb4cdb9cbd36b01bd1cbaebf2de08d9173bc095c
python -m decision_check.dex_review --token TOKEN_CONTRACT --pool POOL_CONTRACT
python -m decision_check.portfolio_insider examples/portfolio-insider/bnb-dca-negative.input.json
```

See [verification results](docs/VERIFICATION.md) for live data and wallet test boundaries.

Compile the activation contract locally:

```sh
npx --yes solc@0.8.24 --bin --abi -o build contracts/AgentIdActivation.sol
```

Run the local EVM contract tests with `npm install` and `npm run test:contract`. The tests use Ganache with a mocked registry on chain ID 56. No real wallet or network transaction is used.

See [provenance and scope](docs/PROVENANCE.md) for the source baseline and licensing.

See [access and receipt API](docs/ACCESS-API.md) for the local service and its verification limits.

## Interactive demo

Open [the standalone demo](demo/index.html) locally to compare 500 USDT, 250 USDT and waiting with synthetic inputs and export an example receipt. See [the Binance authentication investigation](docs/BINANCE-AUTHENTICATION.md) for the live access blocker.
