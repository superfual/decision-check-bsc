# Decision Check in an AI chat

For normal use, run the analysis on Decision Check and choose **Copy review for your AI agent**. Paste the review into your AI Agent or Binance AI Pro. The steps below are for developers testing optional MCP integration. Open the app with `?agent=mcp` to show its setup after browser verification.

1. Open Decision Check, link the Binance Agentic Wallet and verify the Agent ID in the browser.
2. Open **Use Decision Check in your AI chat** and create an analysis key.
3. In an agent that supports remote MCP over Streamable HTTP, add the displayed `/mcp` URL and configure the key as a secret Bearer credential. Keep the key out of chats, screenshots, URLs and repos.
4. In that agent's chat, ask once: “Use Decision Check to analyze BNB/USDT on Binance Spot. Has the reversal been confirmed? Explain the evidence and what to watch next in Vietnamese.” For BSC, add the token's contract address or let the agent look up candidates. An ambiguous token or pair requires a choice.
5. The agent calls Decision Check and explains the result in the same chat. It can return the timeframe, market source, observed structure and evidence gaps.

The key expires after eight hours, can be revoked in the linked browser and is cleared by a service restart. Creating a fresh key replaces the previous key for that linked wallet and Agent ID. Each tool call rechecks the Agent ID entitlement on BSC. The MCP server provides market lookup and analysis. Any subsequent transaction uses the agent's separate Binance Agentic Wallet flow and requires the user's authorization.

Configure a host that supports custom remote MCP and Bearer credentials. Custom Decision Check MCP connectivity in Binance AI Pro requires separate verification. Existing web activation and analysis are available through the browser.
