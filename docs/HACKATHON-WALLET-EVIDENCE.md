# Agent ID Hackathon — BSC interaction evidence

**Verified in this scan: 2 distinct Agent ID holder addresses (1 project wallet, 1 external tester).** The organizer determines official eligibility and counts. The team tracks external testers separately.

- **Network:** BNB Smart Chain (56)
- **Project contract:** [Decision Check AgentIdActivation](https://bscscan.com/address/0x0E82d5EF548A5E87D203Fd2c9B186E9AB9672B3D#code)
- **Submission window:** 18 Nov 2026 08:00 UTC to 9 Dec 2026 08:00 UTC. [Official Binance Wallet rules](https://www.binance.com/en/support/announcement/detail/95f5dbe0ea674a48a739b59e046648bf)
- **Eligibility threshold for the Agent Application Innovation Award:** a live product and at least 30 distinct Agent ID holder addresses interacting with the participating contracts during the submission window. Include the contract address above in the project submission.

| Wallet address | BSC block | Time (UTC) | Activation transaction | Category |
| --- | ---: | --- | --- | --- |
| `0x095ed8ede3da52a3645832f47e5af26c739d98c8` | 137227391 | 2026-12-03T17:15:22.000Z | [Successful receipt](https://bscscan.com/tx/0xc6df611126d8f726f6d0ff2bd9f967084bc21263758a4a72ad19506e61285d6d) | Project wallet |
| `0x47bc39c4e6115bdd16774dcab54ba31df9a737cb` | 137416501 | 2026-12-04T17:09:11.000Z | [Successful receipt](https://bscscan.com/tx/0x429d018830b94417d7aebc3bed65191ab6b3eb2e079d732b7dd82b778319f3ca) | External tester |

## Verification method

1. Query BSC logs from project contract `0x0E82d5EF548A5E87D203Fd2c9B186E9AB9672B3D` using the event `Activated(address,uint256)` (topic `0xcffdf6de62e8d9ae544ba4c36565fe4bcef3c1a96f174abbe6c56e25e2b220ed`). This snapshot scanned blocks **137217920–137421828**.
2. Check the receipt succeeded, belongs to the same block as the event, and targets the project contract. Check that the sender matches the indexed wallet in the event. The verified contract checks Agent ID ownership in the registry before it emits `Activated`.
3. Use the block timestamp to filter to the official submission window and deduplicate by lowercase sender address. Repeated calls, browser relinks and repeated analysis do not add another distinct wallet. A website visit, demo report or wallet preview does not produce an activation event.
4. Add verified rows from real user interactions and update the count. Keep only public on-chain evidence. Report off-chain usability separately.

Next collection pass: extend the block range and reconcile it with the full lifetime of the contract before submission.
