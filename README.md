# Decision Check BSC

**Verify the Rules Behind Every Decision.**

Decision Check is a BNB Smart Chain dApp for Agent ID holders. It runs Wyckoff and SMC on closed market candles from Binance Spot or BSC DEX data and shows the evidence, gaps and conditions for confirmation.

**Miễn phí sử dụng. Kích hoạt một lần có phí mạng BSC.**

- [Hackathon submission](docs/HACKATHON-SUBMISSION.md)
- [Deploy the web dApp](docs/DEPLOYMENT-WEB.md)
- [Browser access protocol and runbook](docs/ACCESS-API.md)
- [Provenance](docs/PROVENANCE.md)
- [Previous wallet authentication investigation](docs/BINANCE-AUTHENTICATION.md)

## Run locally

Requires Node.js 20+ and Python 3.11+. Install dependencies with `npm ci`. Set `DECISION_CHECK_AUDIENCE=http://localhost:8080` and `DECISION_CHECK_RECEIPT_DIR` to a private absolute directory outside the repository. Run `npm start` and open [the local dApp](http://localhost:8080). The service checks its BSC RPC chain ID at startup. See the access runbook before exposing it publicly.

```sh
python -m unittest discover -s tests
npm run test:service
npm run test:contract
```

After reviewing a market on the web, select **Copy review for your AI agent** and paste it into your agent or Binance AI Pro for a follow-up discussion. The handoff provides analysis context. Wallet actions use a separate confirmation flow. See the [optional MCP developer setup](docs/agent-chat.md) for direct tool integration.
