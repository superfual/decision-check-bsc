const $=id=>document.getElementById(id);
const messages = {
    "priceEvidenceTitle": [
        "Bằng chứng giá",
        "Price evidence",
        "价格证据"
    ],
    "priceClose": [
        "Nến {tf} gần nhất đã đóng tại {close}",
        "Latest closed {tf} candle: {close}",
        "最近一根已收盘 {tf} K 线：{close}"
    ],
    "priceRange": [
        "Wyckoff {tf} · Biên quan sát từ {low} đến {high}",
        "Wyckoff {tf} · Observed range {low} to {high}",
        "Wyckoff {tf} · 观察区间 {low} 至 {high}"
    ],
    "priceSwings": [
        "SMC {tf} · Đáy cấu trúc {low}, đỉnh cấu trúc {high}",
        "SMC {tf} · Swing low {low}, swing high {high}",
        "SMC {tf} · 波段低点 {low}，高点 {high}"
    ],
    "priceBreak": [
        "SMC {tf} · Nến đóng {close} vượt mốc cấu trúc {level} theo hướng {side}",
        "SMC {tf} · Candle close {close} broke structure at {level} ({side})",
        "SMC {tf} · 收盘价 {close} 突破结构位 {level}（{side}）"
    ],
    "priceMissing": [
        "Chưa có đủ số liệu giá để hiển thị.",
        "Price evidence is unavailable.",
        "暂无足够的价格证据。"
    ],
    "priceSource": [
        "Nguồn nến",
        "Candle source",
        "K 线来源"
    ]
,
    "questionOutside": [
        "Chưa hiểu câu hỏi giao dịch này. Hãy thử hỏi về mua, bán, đảo chiều, phá cấu trúc hoặc đáy gần nhất. Để trống nếu muốn xem tổng quan.",
        "This trading question was not recognized. Try asking about a buy, sell, reversal, break of structure or recent low. Leave it blank for an overview.",
        "未识别此交易问题。请尝试询问买入、卖出、反转、结构突破或近期低点，也可留空查看概览。"
    ],
    "questionPerp": [
        "Câu hỏi này liên quan đến hợp đồng vĩnh cửu. Decision Check hiện đọc Binance Spot và DEX BSC. Chọn câu hỏi về thị trường giao ngay để tiếp tục.",
        "This asks about perpetual futures. Decision Check currently reads Binance Spot and BSC DEX. Ask a spot-market question to continue.",
        "此问题涉及永续合约。Decision Check 目前读取 Binance 现货和 BSC DEX 数据，请改问现货市场。"
    ],
    "questionAsset": [
        "Mã trong câu hỏi khác cặp đang chọn. Chọn đúng cặp rồi phân tích lại.",
        "The ticker in your question differs from the selected pair. Choose the intended pair and try again.",
        "问题中的代币代码与所选交易对不同，请选择正确交易对后重试。"
    ],
    "sellChip": [
        "Kiểm tra trước khi bán",
        "Check before selling",
        "卖出前检查"
    ],
    "sellPrompt": [
        "Tôi dự định bán ở mức giá hiện tại. Có tín hiệu giảm nào đã xác nhận chưa?",
        "I am considering selling at the current price. Is there a confirmed bearish signal?",
        "我打算按当前价格卖出，已有确认的看跌信号吗？"
    ],
    "sellFocus": [
        "Để đánh giá giả định giá có thể giảm tiếp, hãy xem hai phương pháp đã xác nhận tín hiệu giảm hay còn điều kiện chờ ở dưới.",
        "To assess the downside assumption, check whether both methods confirm bearish evidence and which conditions are still pending.",
        "要评估进一步下跌的假设，请查看两种方法是否确认看跌信号，以及还有哪些条件待满足。"
    ]
,
    "scopeHeading": [
        "Phạm vi phân tích",
        "Analysis scope",
        "分析范围"
    ],
    "scopeMarkets": [
        "Binance Spot hỗ trợ các cặp giao dịch có dữ liệu nến. Trên DEX BSC, tìm token theo tên, mã hoặc địa chỉ hợp đồng và chọn đúng token khi có nhiều kết quả.",
        "Binance Spot supports trading pairs with candle data. On BSC DEX, find a token by name, symbol, or contract address and select the intended token if several match.",
        "Binance 现货支持有 K 线数据的交易对。在 BSC DEX 上可按名称、符号或合约地址查找代币，若有多个匹配项，请选择正确的代币。"
    ],
    "scopeChecks": ["Wyckoff đọc vùng giá và khối lượng để tìm dấu hiệu tích lũy, phân phối hoặc quét đáy rồi hồi phục. SMC kiểm tra nến đóng qua mốc cấu trúc và lần kiểm tra lại vùng giá khi có dữ liệu. Kết hợp hai phương pháp giúp bạn phân biệt nhịp hồi với đảo chiều đã xác nhận, thấy bằng chứng còn thiếu và biết mốc nào cần theo dõi trước khi quyết định","Wyckoff reads trading ranges and volume for signs of accumulation, distribution, or recovery after a low sweep. SMC checks for a close beyond a structural level and a retest when data is available. Together they help distinguish a bounce from a confirmed reversal and show what evidence and levels to watch before deciding.","Wyckoff 通过价格区间和成交量识别吸筹、派发或扫低后的回升。SMC 检查收盘价是否突破结构关键位，并在有数据时检查回踩。两者结合可区分反弹与已确认的反转，指出决策前还需观察的证据与价位。"],
    "scopeAward": ["(Wyckoff và SMC Agent đã vinh dự đoạt giải tại Binance Agent OS Mini Hackathon)","(The Wyckoff and SMC Agent was honored with an award at the Binance Agent OS Mini Hackathon)","（Wyckoff 和 SMC Agent 荣获 Binance Agent OS Mini Hackathon 奖项）"],
    "scopeAgent": [
        "Dán nhận xét vào AI Agent của bạn hoặc Binance AI Pro để tiếp tục đánh giá trước khi giao dịch. Nhận xét kèm nguồn, thời điểm dữ liệu và điều kiện cần theo dõi. Nếu muốn thực thi qua Binance Agentic Wallet, hãy yêu cầu xem trước và tự xác nhận riêng.",
        "Paste the review into your AI agent or Binance AI Pro for further evaluation before trading. The review includes the source, data cutoff, and conditions to watch. To proceed through Binance Agentic Wallet, request a preview and confirm separately.",
        "将分析粘贴到你的 AI 助手或 Binance AI Pro，在交易前继续评估。分析包含来源、数据截止时间及观察条件。如需通过 Binance Agentic Wallet 执行，请先请求预览，再单独确认。"
    ]
,
    "howHeading": [
        "Hướng dẫn sử dụng",
        "How to use Decision Check",
        "使用指南"
    ],
    "howLink": [
        "Liên kết Agent ID",
        "Link your Agent ID",
        "关联 Agent ID"
    ],
    "howLinkText": [
        "Nhập địa chỉ Binance Agentic Wallet trên BSC và Agent ID của ví. Bấm Tạo yêu cầu kích hoạt, rồi Sao chép yêu cầu và dán vào chat với AI Agent đang kết nối ví đó. Kiểm tra bản xem trước và chỉ xác nhận nếu đúng giao dịch kích hoạt. Phân tích miễn phí. Kích hoạt một lần có phí mạng BSC.",
        "Enter your Binance Agentic Wallet address on BSC and its Agent ID. Select Create activation request, copy it, and paste it into the chat with the AI agent connected to that wallet. Review the preview and confirm only if it matches the activation. Analysis is free. The one-time activation incurs a BSC network fee.",
        "输入 BSC 上的 Binance Agentic Wallet 地址和该钱包的 Agent ID。创建激活请求，将其复制到已连接该钱包的 AI 助手对话中。检查预览，确认是预期的激活交易后再批准。分析免费，一次性激活需支付 BSC 网络费。"
    ],
    "howUnlock": [
        "Mở phân tích",
        "Unlock analysis",
        "解锁分析"
    ],
    "howUnlockText": [
        "Sau khi giao dịch được xác nhận, quay lại cùng trình duyệt và bấm Mở phân tích. Nếu trang chưa tìm thấy giao dịch, mở Không tìm thấy giao dịch? rồi dán mã giao dịch mà AI Agent trả về. Khi quay lại sau, dùng phiên liên kết cũ trên cùng trình duyệt.",
        "After the transaction is confirmed, return to the same browser and select Unlock analysis. If the transaction is not found, expand Can’t find the transaction? and paste the hash returned by your AI agent. On later visits, reopen your existing link in the same browser.",
        "交易确认后，回到同一浏览器并点击解锁分析。如果未找到交易，展开找不到交易？并粘贴 AI 助手返回的交易哈希。以后可在同一浏览器中重新打开已关联的会话。"
    ],
    "howReview": [
        "Đặt câu hỏi và đọc kết quả",
        "Ask a question and read the result",
        "提问并阅读结果"
    ],
    "howReviewText": [
        "Chọn Binance Spot và chọn cặp như BNB/USDT, hoặc chọn DEX trên BSC rồi tìm token theo tên, mã hay địa chỉ hợp đồng. Hỏi “Đã đủ bằng chứng đảo chiều chưa?” hoặc chọn một câu gợi ý, rồi bấm Phân tích. Đọc kết luận, tín hiệu Wyckoff và SMC, cùng các điều kiện cần theo dõi.",
        "Choose a Binance Spot pair such as BNB/USDT, or choose BSC DEX and find a token by name, symbol, or contract address. Ask “Is there enough evidence of a reversal?” or pick a suggested question, then select Analyze. Read the conclusion, Wyckoff and SMC findings, and conditions to watch.",
        "选择 Binance 现货交易对，例如 BNB/USDT，或选择 BSC DEX 后按名称、符号或合约地址查找代币。输入“反转证据充分了吗？”或选择建议问题，然后点击分析。查看结论、Wyckoff 和 SMC 信号以及后续观察条件。"
    ],
    "howShare": [
        "Mang nhận xét sang AI Agent",
        "Take the review to your AI agent",
        "将分析带到 AI 助手"
    ],
    "howShareText": [
        "Bấm Sao chép nhận xét cho AI Agent rồi dán vào chat với AI Agent của bạn hoặc Binance AI Pro. Bạn có thể hỏi thêm điều gì cần kiểm tra trước khi quyết định. Nếu chọn giao dịch, yêu cầu agent xem trước giao dịch trong Binance Agentic Wallet. Kiểm tra số tiền, phí và rủi ro rồi xác nhận riêng.",
        "Select Copy review for your AI agent and paste it into your agent or Binance AI Pro chat. Ask what else to check before deciding. If you choose to trade, ask your agent to preview the transaction in Binance Agentic Wallet. Review the amount, fees, and risks before confirming separately.",
        "点击复制分析给 AI 助手，然后粘贴到你的 AI 助手或 Binance AI Pro 对话中。你可以追问决策前还应核对什么。如果决定交易，请让助手在 Binance Agentic Wallet 中预览交易，核对金额、费用和风险后再单独确认。"
    ],
    "aboutHeading": [
        "Tầm nhìn và sứ mệnh",
        "Vision and mission",
        "愿景与使命"
    ],
    "aboutOrigin": ["Một AI Agent có thể giúp chuẩn bị giao dịch rất nhanh trên Ví Agentic của chúng ta. Decision Check ra đời từ câu hỏi nên kiểm tra bằng chứng nào trước khi chúng ta chọn xác nhận. Ví dụ, giá bật lên sau khi quét đáy có thể là dấu hiệu ban đầu. Để gọi là đảo chiều, cần xem cấu trúc và điều kiện xác nhận.","An AI Agent can quickly prepare a transaction in our Agentic Wallet. Decision Check started with a question about which evidence to review before confirming. For example, a price bounce after a sweep of a low may be an early sign. Calling it a reversal requires checking market structure and confirmation conditions.","AI Agent 可以在我们的 Agentic Wallet 中快速准备交易。Decision Check 源于一个问题，即在确认之前应检查哪些证据。比如，扫过低点后的反弹可能是早期信号。要判断是否反转，还需检查市场结构和确认条件。"],
    "aboutVision": [
        "Tầm nhìn",
        "Vision",
        "愿景"
    ],
    "aboutVisionText": ["Thúc đẩy hệ sinh thái dApp dành cho Binance Agentic Wallet và đưa AI Agent vào giao dịch on-chain theo cách an toàn hơn, minh bạch và có thể kiểm chứng.","Grow the dApp ecosystem for Binance Agentic Wallet and bring AI Agents into on-chain trading in a safer, transparent and verifiable way.","推动面向 Binance Agentic Wallet 的 dApp 生态发展，让 AI Agent 以更安全、透明、可验证的方式参与链上交易。"],
    "aboutMission": [
        "Sứ mệnh",
        "Mission",
        "使命"
    ],
    "aboutMissionText": ["Giúp người dùng kiểm tra giả định về thị trường trước khi quyết định giao dịch on-chain qua Binance Agentic Wallet. Decision Check dùng Wyckoff và SMC trên nến đã đóng để chỉ ra tín hiệu nào đã được xác nhận, bằng chứng nào còn thiếu và điều gì cần theo dõi tiếp.","Help users test market assumptions before deciding whether to trade on-chain through Binance Agentic Wallet. Decision Check applies Wyckoff and SMC to closed candles to show which signals are confirmed, what evidence is missing, and what to watch next.","帮助用户在决定是否通过 Binance Agentic Wallet 进行链上交易前检验市场假设。Decision Check 对已收盘的 K 线应用 Wyckoff 和 SMC，说明哪些信号已确认、还缺少哪些证据，以及下一步应观察什么。"],
    "aboutBenefit": [
        "Người dùng thấy tín hiệu nào đã xác nhận và khi nào nên kiểm tra lại. AI Agent nhận được nhận xét kèm nguồn, thời điểm dữ liệu và điều kiện theo dõi để tiếp tục cuộc trao đổi. Agent ID gắn quyền sử dụng với ví đã xác minh. Người dùng giữ quyền quyết định và tự xác nhận giao dịch qua Binance Agentic Wallet.",
        "Users see which signals are confirmed and when to recheck. Their AI agent gets the review with its source, data cutoff, and conditions to watch. Agent ID ties access to the verified wallet. The user decides and confirms any transaction through Binance Agentic Wallet.",
        "用户可以看到哪些信号已经确认、何时需要复查。AI 助手获得带有来源、数据截止时间和观察条件的分析，可据此继续对话。Agent ID 将访问权限与已验证钱包关联。用户保留决策权，并通过 Binance Agentic Wallet 确认交易。"
    ]
,
    spotChoose:['Chọn cặp giao dịch','Choose a trading pair','选择交易对'],
    spotFound:['Chọn cặp giá muốn xem, rồi bấm Phân tích.','Choose a pair, then select Analyze.','选择交易对后点击分析。'],
    spotEmpty:['Không tìm thấy cặp Spot đang giao dịch. Hãy thử mã khác.','No active Spot pair found. Try a different symbol.','未找到正在交易的现货交易对，请尝试其他代码。'],
    spotSelected:['Đã chọn cặp. Bấm Phân tích để tiếp tục.','Pair selected. Select Analyze to continue.','已选择交易对。点击分析继续。'],
    INVALID_CEX_SYMBOL:['Nhập mã coin hoặc mã cặp Spot, ví dụ BNB hoặc BNBUSDT.','Enter a coin or Spot symbol, such as BNB or BNBUSDT.','请输入币种或现货交易对，例如 BNB 或 BNBUSDT。'],
    spotArchive:['Dữ liệu Binance lưu trữ · đến hết ngày UTC trước mốc hiển thị','Binance archived data · through the UTC day before the displayed cutoff','币安历史归档数据 · 截至所示时间之前的 UTC 日结束'],
    SPOT_ARCHIVE_UNAVAILABLE:['Chưa có đủ nến lưu trữ Binance cho cặp này.','Binance archives do not have enough candles for this pair.','币安归档数据中该交易对的已收盘 K 线不足。'],
    SPOT_RATE_LIMITED:['Binance Spot đang tạm giới hạn truy cập. Vui lòng thử lại sau.','Binance Spot is temporarily rate limiting access. Please try again later.','币安现货数据暂时限制访问，请稍后重试。'],
    SPOT_LOOKUP_UNAVAILABLE:['Tạm thời không tra được danh sách cặp Spot. Hãy thử lại sau.','Spot pair lookup is temporarily unavailable. Try again shortly.','暂时无法查询现货交易对，请稍后重试。'],
    bottomChip:['Đáy gần nhất','Latest observed low','最近已观察低点'],
    bottomPrompt:['Đáy cấu trúc gần nhất đã quan sát được là bao nhiêu?','What is the latest observed swing low?','最近已观察到的结构低点是多少？'],
    bottomFound:['Đáy cấu trúc gần nhất SMC ghi nhận ở khung {tf} là {price}. Đây là mức đã quan sát trên nến đóng. DApp chưa thể xác định đáy tương lai.','The latest SMC swing low on {tf} is {price}, observed on closed candles. The future bottom is unknown.','SMC 在 {tf} 周期已收盘 K 线中记录的最近结构低点是 {price}。未来底部尚无法确定。'],
    bottomUnknown:['SMC chưa ghi nhận đáy cấu trúc đủ rõ trong dữ liệu đang xét. DApp chưa thể xác định đáy tương lai.','SMC found no clear swing low in this dataset. The future bottom is unknown.','SMC 在当前数据中尚未发现明确的结构低点。未来底部尚无法确定。'],
    agentPreview:['Hãy dùng skill Binance Agentic Wallet chính thức để xem trước đúng lời gọi BSC này. Giữ nguyên toàn bộ dữ liệu liên kết. Hỏi tôi trước khi thực thi. Sau khi xác nhận, trả mã giao dịch.','Preview this exact BSC contract call using the official Binance Agentic Wallet skill. Preserve the full calldata. Ask me to confirm before execution. Return the transaction hash afterward.','使用官方币安 Agentic Wallet 技能预览此 BSC 合约调用，保留完整调用数据。执行前请征得我的确认，之后返回交易哈希。'],
    pilotPreview:['Chỉ xem trước. Không ký hoặc phát giao dịch. Báo kết quả mô phỏng và cho biết có hiển thị toàn bộ dữ liệu gọi hay không.','Preview only. Do not sign or broadcast. Report the simulation and whether full calldata is shown.','仅预览，不签名或广播。请报告模拟结果，并说明是否显示完整调用数据。'],
    questionLabel:['Bạn muốn kiểm tra điều gì?','What would you like to check?','你想检查什么？'],
    questionHelp:['Ví dụ: Tôi muốn mua $BR ở mức giá hiện tại. Có tín hiệu nào đã xác nhận chưa? Có thể để trống để xem tổng quan.','Example: I want to buy $BR at the current price. Is there a confirmed signal? Leave blank for an overview.','例如：我想按当前价格买入 $BR，信号确认了吗？留空可查看概览。'],
    reversalChip:['Đảo chiều','Reversal','反转'],
    breakoutChip:['Phá vỡ / kiểm tra lại','Breakout / retest','突破与回踩'],
    purchaseChip:['Kiểm tra trước khi mua','Before buying','买入前检查'],
    reversalPrompt:['Đã đủ bằng chứng đảo chiều sau khi quét đáy chưa?','Is there enough evidence of a reversal after the sweep?','扫过低点后，有足够证据确认反转吗？'],
    breakoutPrompt:['Giá đã phá vỡ cấu trúc chưa? Có cần chờ kiểm tra lại vùng giá không?','Has price broken structure? Is a retest still needed?','价格是否已突破结构？还需要等待回踩吗？'],
    purchasePrompt:['Trước khi mua, tín hiệu nào đang ủng hộ và điều kiện nào còn thiếu?','Before buying, what supports the setup and what is still missing?','买入前，有哪些支持信号，哪些条件还未满足？'],
    reversalSeen:['Wyckoff tìm thấy dấu hiệu quét đáy rồi hồi vào vùng giá trong cửa sổ phân tích.','Wyckoff detected a sweep below the range and a recovery within the analysis window.','Wyckoff 在分析窗口内发现价格扫过区间低点后回到区间。'],
    reversalMissing:['Wyckoff chưa tìm thấy dấu hiệu quét đáy rồi hồi vào vùng giá theo bộ quy tắc này.','Wyckoff did not detect a sweep below the range followed by a recovery under these rules.','按当前规则，Wyckoff 尚未检测到下扫区间低点后收回的迹象。'],
    breakoutSeen:['SMC tìm thấy ít nhất một cú phá cấu trúc có nến đóng vượt mức trong cửa sổ phân tích.','SMC detected at least one structure break confirmed by a candle close within the analysis window.','SMC 在分析窗口内检测到至少一次由收盘确认的结构突破。'],
    breakoutMissing:['SMC chưa tìm thấy cú phá cấu trúc được xác nhận bằng nến đóng trong cửa sổ phân tích.','SMC detected no structure break confirmed by a candle close within the analysis window.','SMC 在分析窗口内尚未检测到由收盘确认的结构突破。'],
    purchaseFocus:['Đối chiếu nhận định của hai phương pháp với các điều kiện cần theo dõi bên dưới trước khi quyết định.','Compare both methods with the conditions to watch below before deciding.','决定前，请对照两种方法的判断与下方观察条件。'],
    questionFallback:['Báo cáo tổng quan bên dưới. Các gợi ý trên hỗ trợ tập trung vào đảo chiều, phá vỡ hoặc kiểm tra trước khi mua.','The overview is below. Use the suggested questions to focus on reversals, breakouts or a pre-buy check.','下方提供概览。可用建议问题聚焦反转、突破或买入前检查。'],
    copyWatch:['Sao chép nhận xét cho AI Agent','Copy review for your AI agent','复制分析给 AI 助手'],
    agentHandoffHelp:['Dán nhận xét vào chat với AI Agent hoặc Binance AI Pro để tiếp tục cân nhắc quyết định.','Paste the review into your AI agent or Binance AI Pro chat to continue evaluating your decision.','将分析粘贴到 AI 助手或 Binance AI Pro 的聊天中，继续评估你的决策。'],
    handoffDecision:['Hãy giúp tôi đánh giá quyết định dựa trên nhận xét này. Kiểm tra dữ liệu mới nếu cần, nêu điểm còn thiếu và hỏi lại nếu cần thông tin về dự định của tôi. Chỉ phân tích trong lượt này. Mọi thao tác ví cần tôi xác nhận riêng.','Help me evaluate my decision using this review. Check newer data if needed, explain missing evidence, and ask about my intent if needed. Analyze only for this turn. Any wallet action requires my separate confirmation.','请根据这份分析帮我评估决策。如有必要，请核对更新的数据，指出缺少的证据，并询问我的交易意图。本轮仅分析。任何钱包操作都需要我另行确认。'],
    walletNext:['Chuẩn bị xem trước trong Agentic Wallet','Prepare an Agentic Wallet preview','准备 Agentic Wallet 预览'],
    quoteGuide:['Nhập lượng và tài sản bạn muốn dùng để mua. Yêu cầu chỉ để xem giá và phí.','Enter the amount and asset you want to spend. The request is for a quote and fee preview only.','输入计划支付的数量和资产。该请求仅用于预览报价和费用。'],
    spendAmount:['Số lượng dùng để mua','Amount to spend','支付数量'],
    spendAsset:['Tài sản dùng để mua trên BSC','Asset to spend on BSC','BSC 上支付的资产'],
    copyQuote:['Sao chép yêu cầu xem trước','Copy preview request','复制预览请求'],
    handoffCopied:['Đã sao chép. Dán vào AI Agent của bạn.','Copied. Paste into your AI agent.','已复制。请粘贴到你的 AI 智能体。'],
    handoffSelect:['Sao chép phần văn bản đang được chọn.','Copy the selected text.','请复制选中的文本。'],
    invalidSpend:['Nhập số lượng lớn hơn 0 và mã hoặc địa chỉ tài sản dùng để mua.','Enter a positive amount and a payment asset symbol or address.','请输入大于零的数量以及支付资产的符号或地址。'],
    manualTransaction:['Không tìm thấy giao dịch?','Can’t find your transaction?','找不到交易？'],
    waitingForChain:['Đang tìm giao dịch đã xác nhận trên BSC…','Looking for a confirmed transaction on BSC…','正在 BSC 上查找已确认的交易…'],
    transactionNotFound:['Chưa thấy giao dịch. Nếu bạn vừa xác nhận trong ví, chờ một chút rồi bấm Mở phân tích lại.','No transaction found yet. If you just confirmed in the wallet, wait briefly and try Unlock analysis again.','尚未找到交易。如果刚在钱包中确认，请稍候再点击解锁分析。'],
    DISCOVERY_UNAVAILABLE:['Chưa thể tự tìm giao dịch. Bạn có thể dán mã giao dịch từ ví ở mục dự phòng.','Automatic lookup is unavailable. You can paste the transaction hash from your wallet in the fallback section.','暂时无法自动查找。可在备用选项中粘贴钱包里的交易哈希。'],
    tokenSearchLabel:['Tên, mã hoặc địa chỉ token trên BSC','BSC token name, symbol or address','BSC 代币名称、符号或地址'],
    chooseToken:['Chọn đúng token BSC','Choose the BSC token','选择正确的 BSC 代币'],
    findToken:['Tìm token','Find token','搜索代币'],
    tokenMatchesFound:['Chọn một token rồi bấm Phân tích.','Choose a token, then select Analyze.','选择代币后点击分析。'],
    noTokenMatches:['Chưa tìm thấy token trên BSC. Thử từ khóa khác hoặc dán địa chỉ hợp đồng.','No BSC token found. Try another query or paste a contract address.','未找到 BSC 代币。请更换关键词或粘贴合约地址。'],
    tokenSelected:['Đã chọn token. Bấm Phân tích để tiếp tục.','Token selected. Select Analyze to continue.','已选定代币。点击分析继续。'],
    poolLiquidity:['Thanh khoản pool','Pool liquidity','池流动性'],
    noLiquidity:['Chưa có dữ liệu thanh khoản','Liquidity unavailable','暂无流动性数据'],
    marketCap:['Vốn hóa','Market cap','市值'],
    TOKEN_SEARCH_UNAVAILABLE:['Tạm thời không tìm được token. Bạn vẫn có thể dán địa chỉ hợp đồng.','Token search is temporarily unavailable. You can paste a contract address.','暂时无法搜索代币。仍可粘贴合约地址。'],
    INVALID_TOKEN_QUERY:['Nhập tên hoặc mã token (tối đa 80 ký tự).','Enter a token name or symbol, up to 80 characters.','请输入代币名称或符号，最多 80 个字符。'],
  read: ["Kết quả dễ đọc","Market review","市场分析"],
  technical: ["Dữ liệu và quy tắc chi tiết","Technical evidence and rules","技术证据与规则"],
  watch: ["Cần theo dõi","What to watch","后续观察"],
  up: ["tăng","bullish","看涨"],
  down: ["giảm","bearish","看跌"],
  agree: ["Wyckoff và SMC cùng xác nhận cấu trúc theo hướng {side}.","Wyckoff and SMC both confirm a {side} structure.","Wyckoff 与 SMC 均确认{side}结构。"],
  neither: ["Chưa đủ bằng chứng để xác nhận cấu trúc tăng hoặc giảm.","The evidence does not yet confirm a bullish or bearish structure.","目前证据不足以确认看涨或看跌结构。"],
  split: ["Hai phương pháp chưa cùng xác nhận một hướng.","The two methods do not confirm the same direction.","两种方法尚未确认同一方向。"],
  missing: ["Dữ liệu chưa đủ để đối chiếu cả hai phương pháp.","There is not enough data to compare both methods.","数据不足，暂无法比较两种方法。"],
  confirmed: ["Đã đủ điều kiện xác nhận hướng {side}.","Its rules confirm a {side} structure.","规则已确认{side}结构。"],
  lean: ["Có dấu hiệu nghiêng về hướng {side}. Cấu trúc chưa được xác nhận.","Early evidence points to a {side} structure. Confirmation is still pending.","初步迹象偏向{side}，结构仍待确认。"],
  neutral: ["Chưa có hướng rõ ràng theo bộ quy tắc này.","These rules show no clear direction yet.","按此规则，方向尚不明确。"],
  unavailable: ["Chưa đủ dữ liệu để đánh giá.","There is insufficient data to assess this method.","数据不足，无法评估此方法。"],
  contextUp: ["Khung {tf} đang nghiêng về tăng.","The {tf} context is bullish.","{tf} 周期背景偏多。"],
  contextDown: ["Khung {tf} đang nghiêng về giảm.","The {tf} context is bearish.","{tf} 周期背景偏空。"],
  contextNeutral: ["Khung {tf} chưa cho thấy hướng rõ ràng.","The {tf} context has no clear direction.","{tf} 周期方向尚不明确。"],
  defaultWatch: ["Theo dõi các nến đã đóng tiếp theo để cập nhật cấu trúc.","Recheck the structure as new candles close.","关注后续收盘 K 线以更新结构判断。"],
  dexWatch: ["DEX còn thiếu bằng chứng về thanh khoản hoặc lần kiểm tra lại vùng giá. Xác nhận trên DEX vẫn đang chờ.","DEX liquidity or retest evidence is incomplete. DEX confirmation remains pending.","DEX 流动性或回踩证据不足，确认仍待完成。"],
  range: ["Wyckoff chưa tìm được vùng giá đi ngang đủ rõ.","Wyckoff has yet to find a clear trading range.","Wyckoff 尚未找到清晰的交易区间。"],
  sequence: ["Wyckoff còn thiếu chuỗi tín hiệu theo đúng thứ tự.","Wyckoff is missing part of the required event sequence.","Wyckoff 所需的事件序列仍不完整。"],
  break: ["SMC cần thấy cú quét giá rồi đến nến đóng phá cấu trúc và vùng dịch chuyển giá đi kèm.","SMC needs a sweep followed by a close beyond structure and its associated displacement zone.","SMC 需要先看到价格扫过关键位，再出现收盘突破及对应的位移区。"],
  fresh: ["Tín hiệu xác nhận cần xuất hiện trong 10 nến gần nhất.","Confirmation needs to occur within the last 10 candles.","确认信号需出现在最近 10 根 K 线内。"],
  extreme: ["Theo dõi xem nến có đóng vượt qua cực trị của cú quét hay không.","Watch whether a candle closes beyond the sweep extreme.","观察收盘价是否越过扫盘极值。"],
  opposed: ["Xu hướng ở khung lớn đang ngược với hướng đang xét.","The higher timeframe is pointing against this scenario.","较大周期的走势与该情景相反。"],
  "relinkNotice": ["Thử liên kết trình duyệt với superfual.ai đã kích hoạt. Hiện chỉ xem trước yêu cầu.", "Pilot for linking a browser to the already activated superfual.ai. Preview only at this stage.", "已激活的 superfual.ai 浏览器绑定试点。此阶段只预览请求。"],
  "RELINK_PILOT_ONLY": ["Luồng thử này chỉ dành cho ví superfual.ai.", "This pilot is limited to the superfual.ai wallet.", "此试点仅适用于 superfual.ai 钱包。"],
  "pilotPrepared": ["Yêu cầu đã sẵn sàng để xem trước trong ví.", "The request is ready for wallet preview.", "请求已就绪，可在钱包中预览。"],
  "contract": [
    "Contract BSC",
    "BSC contract",
    "BSC 合约"
  ],
  "title": ["Đọc thị trường trước khi quyết định giao dịch","Read the market before deciding to trade","交易决策前先读懂市场"],
  "intro": [
    "So sánh bằng chứng Wyckoff và SMC trên Binance Spot hoặc DEX BSC.",
    "Compare Wyckoff and SMC evidence on Binance Spot or BSC DEXs.",
    "比较币安现货或 BSC 去中心化交易所的 Wyckoff 与 SMC 证据。"
  ],
  "fee": [
    "Miễn phí sử dụng. Kích hoạt một lần có phí mạng BSC.",
    "Free to use. One-time activation incurs a BSC network fee.",
    "免费使用。首次激活需支付 BSC 网络费。"
  ],
  "link": [
    "Liên kết Agent ID",
    "Link Agent ID",
    "绑定 Agent ID"
  ],
  "guide": [
    "Chuẩn bị yêu cầu tại đây. Sau đó dùng AI Agent và Binance Agentic Wallet chính thức để xem trước và xác nhận giao dịch.",
    "Prepare a request here, then use your AI agent and the official Binance Agentic Wallet to preview and confirm it.",
    "在此准备请求，再通过 AI 智能体和币安官方 Agentic Wallet 预览并确认交易。"
  ],
  "wallet": [
    "Địa chỉ Agentic Wallet trên BSC",
    "Agentic Wallet address on BSC",
    "BSC 上的 Agentic Wallet 地址"
  ],
  "prepare": [
    "Tạo yêu cầu kích hoạt",
    "Prepare activation request",
    "生成激活请求"
  ],
  "payload": [
    "Nội dung gửi cho AI Agent",
    "Request for your AI agent",
    "发给 AI 智能体的请求"
  ],
  "copy": [
    "Sao chép yêu cầu",
    "Copy request",
    "复制请求"
  ],
  "tx": [
    "Mã giao dịch kích hoạt đã xác nhận",
    "Confirmed activation transaction hash",
    "已确认的激活交易哈希"
  ],
  "join": [
    "Mở phân tích",
    "Unlock analysis",
    "解锁分析"
  ],
  "brains": [
    "Wyckoff và SMC",
    "Wyckoff and SMC",
    "Wyckoff 与 SMC"
  ],
  "market": [
    "Thị trường",
    "Market",
    "市场"
  ],
  "dex": [
    "DEX trên BSC",
    "BSC DEX",
    "BSC 去中心化交易所"
  ],
  "token": [
    "Địa chỉ token trên BSC",
    "Token address on BSC",
    "BSC 代币地址"
  ],
  "symbol": [
    "Cặp trên Binance Spot",
    "Binance Spot pair",
    "币安现货交易对"
  ],
  "analyze": [
    "Phân tích",
    "Analyze",
    "分析"
  ],
  "demoIntro": [
    "Muốn xem trước trải nghiệm?",
    "Want a preview?",
    "想先体验？"
  ],
  "demo": [
    "Mở bản demo dữ liệu mẫu",
    "Open the sample-data demo",
    "打开示例数据演示"
  ],
  "working": [
    "Đang kiểm tra…",
    "Checking…",
    "正在检查…"
  ],
  "wrongProfile": [
    "Trình duyệt này đã lưu khóa cho một Agent ID. Dùng hồ sơ trình duyệt khác cho ví khác.",
    "This browser profile already holds an Agent ID key. Use a different profile for another wallet.",
    "当前浏览器配置已保存一个 Agent ID 的密钥。其他钱包请使用不同的浏览器配置。"
  ],
  "prepared": [
    "Gửi yêu cầu cho Agent, kiểm tra bản xem trước và xác nhận qua ví.",
    "Send the request to your agent, review the preview, and confirm in the wallet.",
    "将请求发给智能体，检查预览，并在钱包中确认。"
  ],
  "copied": [
    "Đã sao chép yêu cầu.",
    "Request copied.",
    "已复制请求。"
  ],
  "select": [
    "Sao chép nội dung đang được chọn.",
    "Copy the selected text.",
    "请复制选中的文本。"
  ],
  "noKey": [
    "Tạo yêu cầu kích hoạt trong trình duyệt này trước.",
    "Prepare an activation request in this browser first.",
    "请先在此浏览器生成激活请求。"
  ],
  "verified": [
    "Đã xác minh ví giữ Agent ID và quyền của trình duyệt này.",
    "Agent ID ownership and browser access verified.",
    "已验证 Agent ID 所有权和浏览器访问权限。"
  ],
  "uncertain": [
    "Đã phân tích. Retest hoặc bằng chứng thanh khoản DEX còn thiếu.",
    "Analysis complete. DEX retest or liquidity evidence is missing.",
    "分析完成。缺少 DEX 回测确认或流动性证据。"
  ],
  "complete": [
    "Đã phân tích nến đã đóng.",
    "Closed candles analyzed.",
    "已分析收盘 K 线。"
  ],
  "ACTIVATION_LINK_NOT_CONFIRMED": [
    "Giao dịch chưa xác nhận liên kết với khóa trình duyệt. Giao dịch kích hoạt cũ không chứa cam kết khóa.",
    "This transaction does not confirm a link to the browser key. Legacy activations did not include a key commitment.",
    "这笔交易未确认与浏览器密钥的绑定。旧版激活交易未包含密钥承诺。"
  ],
  "SESSION_EXPIRED": [
    "Phiên đã hết hạn. Mở phân tích lại bằng giao dịch đã liên kết.",
    "Session expired. Unlock again with the linked transaction.",
    "会话已过期。请用已绑定的交易重新解锁。"
  ],
  "REVIEW_INPUT_OR_DATA_REJECTED": [
    "Dữ liệu hoặc đầu vào không đủ để phân tích.",
    "Market data or input was insufficient for analysis.",
    "市场数据或输入不足，无法分析。"
  ],
  "error": [
    "Không hoàn tất được yêu cầu.",
    "Could not complete the request.",
    "无法完成请求。"
  ]
};
const languages=['vi','en','zh-Hans'];
const agentMessages={
    agentTitle:['Dùng Decision Check trong chat AI','Use Decision Check in your AI chat','在 AI 聊天中使用 Decision Check'],
    agentHelp:['Trong AI Agent có hỗ trợ MCP từ xa, thêm địa chỉ dưới đây và lưu khóa vào cấu hình bảo mật Bearer. Quyền phân tích chỉ đọc có hiệu lực tối đa 8 giờ. Sau đó hỏi Decision Check ngay trong chat.','Add this URL to an AI agent that supports remote MCP and store the key in its secure Bearer configuration. Read-only analysis access lasts up to 8 hours. Then ask for Decision Check in your chat.','在支持远程 MCP 的 AI 助手中添加此地址，并将密钥保存在安全的 Bearer 配置中。只读分析权限最长有效 8 小时。然后在聊天中调用 Decision Check。'],
    grantAgent:['Cấp khóa phân tích','Create analysis key','创建分析密钥'],
    revokeAgent:['Thu hồi quyền','Revoke access','撤销权限'],
    copyAgent:['Sao chép khóa','Copy key','复制密钥'],
    agentIssued:['Đã cấp khóa. Lưu riêng trong cấu hình AI Agent.','Key created. Save it privately in the AI agent configuration.','密钥已创建。请将其保存在 AI 助手的私密配置中。'],
    agentRevoked:['Đã thu hồi khóa phân tích.','Analysis key revoked.','分析密钥已撤销。'],
    agentCopied:['Đã sao chép khóa.','Key copied.','已复制密钥。'],
};
Object.assign(messages,agentMessages);
$('mcpAddress').textContent=location.origin+'/mcp';
let locale=localStorage.getItem('decision-check-language') ?? 'vi';
if(!languages.includes(locale))locale='vi';
Object.assign(messages,{
    "testerTitle": [
        "Báo cáo từ lượt thử trên điện thoại",
        "Report from a mobile test",
        "手机端实测报告"
    ],
    "testerContext": [
        "Ngày 08/12/2026, lúc 00:15 theo giờ hiển thị trong ảnh, người thử đã xác minh Agent ID và chạy phân tích BNBUSDT trên Binance Spot.",
        "On 8 Dec 2026 at 00:15 (as displayed in the screenshot), a tester verified their Agent ID and ran a Binance Spot analysis for BNBUSDT.",
        "2026 年 12 月 8 日 00:15（截图显示时间），测试者验证了 Agent ID，并分析了币安现货 BNBUSDT。"
    ],
    "testerQuestion": [
        "Câu hỏi: Trước khi mua, tín hiệu nào đang ủng hộ và điều kiện nào còn thiếu?",
        "Question: Before buying, which signals support the case and what confirmation is missing?",
        "问题：买入前，有哪些信号支持这一判断，还缺少哪些确认条件？"
    ],
    "testerVerdict": [
        "Kết quả: Chưa đủ bằng chứng xác nhận cấu trúc tăng hay giảm. Khung 1 ngày nghiêng giảm. Wyckoff chưa thấy hướng rõ ràng, còn SMC nghiêng giảm nhưng chưa xác nhận cấu trúc.",
        "Result: There was insufficient evidence to confirm bullish or bearish structure. The daily timeframe leaned bearish. Wyckoff found no clear direction, while SMC leaned bearish without confirming structure.",
        "结果：证据不足以确认上涨或下跌结构。日线偏空，Wyckoff 尚无明确方向，SMC 偏空但结构尚未确认。"
    ],
    "testerPrices": [
        "Nến 1h đóng tại 449,30 USDT. Đáy và đỉnh cấu trúc SMC 1h lần lượt là 444,29 và 468,80 USDT.",
        "The 1h candle closed at 449.30 USDT. The 1h SMC structure low and high were 444.29 and 468.80 USDT, respectively.",
        "1 小时 K 线收于 449.30 USDT。SMC 1 小时结构低点和高点分别为 444.29 和 468.80 USDT。"
    ],
    "testerWatch": [
        "Cần theo dõi thêm vùng giá đi ngang theo Wyckoff và xem nến có đóng vượt qua cực trị của cú quét theo SMC hay không.",
        "Watch for a clearer Wyckoff trading range and whether a candle closes beyond the SMC sweep extreme.",
        "继续观察 Wyckoff 盘整区间是否明确，以及 K 线是否收在 SMC 扫荡极值之外。"
    ],
    "testerHandoff": [
        "Báo cáo có nút sao chép nhận xét để chuyển sang AI Agent. Các mức giá trên thuộc lượt thử này.",
        "The report offers a copy button to take the findings into an AI agent. The prices above are from this test.",
        "报告提供复制按钮，可将结果交给 AI 智能体。上述价格来自本次测试。"
    ]
});
const t=key=>messages[key]?.[languages.indexOf(locale)];
const say=(element,key)=>{element.dataset.message=key;element.textContent=t(key)??'';};
let latestReport;
let spotMatches=[];
let questionTemplate;
let reviewedTemplate;
let activationPayload;
let reviewedQuestion;
let reviewedMarket;
let tokenMatches=[];
function translate(){
    renderActivationCount();
    document.documentElement.lang=locale;
    for(const element of document.querySelectorAll('[data-i18n]'))element.textContent=t(element.dataset.i18n);
    for(const element of document.querySelectorAll('[data-message]'))element.textContent=t(element.dataset.message);
    $('relinkNotice').textContent=t('relinkNotice');
    $('handle').placeholder=locale==='vi'?'ten.ai':'name.ai';
    updateMarketAction();
    if(questionTemplate)$('reviewQuestion').value=t(questionTemplate);
    if(activationPayload)renderActivationRequest();
    if(latestReport)renderReview(latestReport);
    if(spotMatches.length)renderSpotMatches();
    if(tokenMatches.length)renderTokenMatches();
}
$('locale').value=locale;
$('locale').addEventListener('change',()=>{locale=$('locale').value;localStorage.setItem('decision-check-language',locale);translate();});
window.addEventListener('storage',event=>{
    if(event.key==='decision-check-language'&&languages.includes(event.newValue)){
        locale=event.newValue;$('locale').value=locale;translate();
    }
});
let activationCount;
function renderActivationCount(){
    if(activationCount===undefined)return;
    const element=$('activationCount');
    const number=new Intl.NumberFormat(locale).format(activationCount);
    element.textContent={
        vi:number+' ví Agentic đã kích hoạt',
        en:number+' Agentic wallets activated',
        'zh-Hans':number+' 个 Agentic 钱包已激活',
    }[locale];
    element.hidden=false;
}

async function refreshActivationCount(){
    try{
        const response=await fetch('/activation-count');
        if(!response.ok)return;
        const data=await response.json();
        if(!Number.isSafeInteger(data.count)||data.count<0)return;
        activationCount=data.count;
        renderActivationCount();
    }catch { /* Keep the last verified count when the service is unreachable. */ }
}

void refreshActivationCount();
setInterval(()=>{if(!document.hidden)void refreshActivationCount();},20_000);

translate();
const pilotRelink=new URLSearchParams(location.search).get('mode')==='relink';
const enrollmentMode=pilotRelink?{mode:'relink'}:{};
if(pilotRelink){ $('relinkNotice').hidden=false; $('wallet').value='0x095ed8ede3da52a3645832F47e5af26c739D98c8'; $('handle').value='superfual.ai'; }
let bearer;
const db=await new Promise((resolve,reject)=>{
    const open=indexedDB.open('decision-check-bsc',1);
    open.onupgradeneeded=()=>open.result.createObjectStore('state');
    open.onsuccess=()=>resolve(open.result);
    open.onerror=()=>reject(open.error);
});
function dbGet(){
    return new Promise((resolve,reject)=>{
        const q=db.transaction('state').objectStore('state').get('link');
        q.onsuccess=()=>resolve(q.result); q.onerror=()=>reject(q.error);
    });
}
function dbSet(value){
    return new Promise((resolve,reject)=>{
        const tx=db.transaction('state','readwrite');tx.objectStore('state').put(value,'link');
        tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error);
    });
}
const encode=bytes=>btoa(String.fromCharCode(...new Uint8Array(bytes))).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');
let linked=await dbGet();
if(linked){$('wallet').value=linked.wallet;$('handle').value=linked.handle+'.ai';$('tx').value=linked.txHash??'';}
async function post(path,payload,token){
    const response=await fetch(path,{method:'POST',headers:{'content-type':'application/json',...(token?{authorization:'Bearer '+token}:{})},body:JSON.stringify(payload)});
    const data=await response.json();
    if(!response.ok)throw new Error(data.error||'SERVICE_ERROR');
    return data;
}
const agentSecret=$('agentSecret');
const copyAgent=$('copyAgent');
let agentRequestRunning=false;
async function changeAgentAccess(revoke){
    if(agentRequestRunning)return;
    agentRequestRunning=true;
    $('grantAgent').disabled=$('revokeAgent').disabled=true;
    agentSecret.value='';
    agentSecret.hidden=copyAgent.hidden=true;
    say($('agentStatus'),'working');
    try{
        const result=await post(revoke?'/agent/revoke':'/agent/access',{},bearer);
        if(!revoke){
            agentSecret.value=result.token;
            agentSecret.hidden=copyAgent.hidden=false;
        }
        say($('agentStatus'),revoke?'agentRevoked':'agentIssued');
    }catch(error){say($('agentStatus'),t(error.message)?error.message:'error');}
    finally{
        agentRequestRunning=false;
        $('grantAgent').disabled=$('revokeAgent').disabled=false;
    }
}
$('grantAgent').addEventListener('click',()=>changeAgentAccess(false));
$('revokeAgent').addEventListener('click',()=>changeAgentAccess(true));
copyAgent.addEventListener('click',async()=>{
    try{
        await navigator.clipboard.writeText(agentSecret.value);
        say($('agentStatus'),'agentCopied');
    }catch{say($('agentStatus'),'error');}
});
function form(id,statusId,run){
    $(id).addEventListener('submit',async event=>{
        event.preventDefault();const button=event.submitter, status=$(statusId);button.disabled=true;status.className='';say(status,'working');
        try{say(status,await run());}
        catch(error){status.className='err';say(status,t(error.message)?error.message:'error');}
        finally{button.disabled=false;}
    });
}
function renderActivationRequest(){
    $('call').value=t(pilotRelink?'pilotPreview':'agentPreview')+'\n'+JSON.stringify(activationPayload,null,2);
}
form('link','status',async()=>{
    const wallet=$('wallet').value.trim(),handle=$('handle').value.trim().toLowerCase().replace(/\.ai$/,'');
    let next=linked;
    if(next&&(next.wallet.toLowerCase()!==wallet.toLowerCase()||next.handle!==handle)){
        throw new Error('wrongProfile');
    }
    if(!next){
        const pair=await crypto.subtle.generateKey({name:'ECDSA',namedCurve:'P-256'},false,['sign','verify']);
        next={wallet,handle,privateKey:pair.privateKey,publicKey:encode(await crypto.subtle.exportKey('raw',pair.publicKey))};
    }
    const plan=await post('/auth/activation',{wallet,handle,publicKey:next.publicKey,...enrollmentMode});
    await dbSet(next);linked=next;$('tx').value=linked.txHash??'';
    activationPayload={from:wallet,...plan};
    renderActivationRequest();
    $('instructions').hidden=false;
    return pilotRelink?'pilotPrepared':'prepared';
});
$('copy').addEventListener('click',async()=>{
    try{await navigator.clipboard.writeText($('call').value);say($('status'),'copied');}
    catch{$('call').select();say($('status'),'select');}
});
form('join','status',async()=>{
    if(!linked)throw new Error('noKey');
    const {privateKey,wallet,handle,publicKey}=linked;
    let txHash=$('tx').value.trim()||linked.txHash;
    if(!txHash){
        if(pilotRelink){
            $('manualTransaction').open=true;
            return 'DISCOVERY_UNAVAILABLE';
        }
        say($('status'),'waitingForChain');
        for(let attempt=0;attempt<4&&!txHash;attempt++){
            if(attempt)await new Promise(resolve=>setTimeout(resolve,4000));
            try {
                ({txHash}=await post('/auth/discover',{wallet,handle,publicKey}));
            } catch(error) {
                $('manualTransaction').open=true;
                throw error;
            }
        }
        if(!txHash)return 'transactionNotFound';
        $('tx').value=txHash;
    }
    const challenge=await post('/auth/challenge',{wallet,handle,publicKey,txHash,...enrollmentMode});
    const signature=encode(await crypto.subtle.sign({name:'ECDSA',hash:'SHA-256'},privateKey,new TextEncoder().encode(challenge.message)));
    const session=await post('/auth/session',{nonce:challenge.nonce,signature});
    await dbSet({...linked,txHash});linked={...linked,txHash};bearer=session.token;$('marketPane').hidden=false;$('agentPane').hidden=new URLSearchParams(location.search).get('agent')!=='mcp';
    return 'verified';
});
$('market').addEventListener('change',()=>{
    tokenMatches=[];$('tokenMatches').hidden=true;
    spotMatches=[];$('spotMatches').hidden=true;
    updateMarketAction();
    const cex=$('market').value==='CEX';$('tokenLabel').hidden=cex;$('symbolLabel').hidden=!cex;
});
function updateMarketAction(){
    const searching=$('market').value==='DEX'&&!/^0x[0-9a-f]{40}$/i.test($('token').value.trim());
    $('marketAction').textContent=t(searching?'findToken':'analyze');
}
$('token').addEventListener('input',()=>{
    updateMarketAction();
    tokenMatches=[];
    $('tokenMatches').hidden=true;
});

function renderTokenMatches(){
    const currency=new Intl.NumberFormat(locale,{style:'currency',currency:'USD',maximumFractionDigits:0});
    $('tokenList').replaceChildren(...tokenMatches.map(token=>{
        const item=document.createElement('li');
        const button=document.createElement('button');
        button.type='button';
        button.textContent=token.name+' ('+token.symbol+') · '+token.address.slice(0,10)+'…'+token.address.slice(-6);
        button.title=token.address;
        button.addEventListener('click',()=>{
            $('token').value=token.address;
            updateMarketAction();
            tokenMatches=[];
            $('tokenMatches').hidden=true;
            say($('marketStatus'),'tokenSelected');
        });
        const detail=document.createElement('small');
        const pool=token.poolLiquidityUsd===null?t('noLiquidity'):
            t('poolLiquidity')+' '+token.pool+(token.dex?' · '+token.dex:'')+' · '+currency.format(token.poolLiquidityUsd);
        detail.textContent=pool+(token.marketCapUsd===null?'':' · '+t('marketCap')+' '+currency.format(token.marketCapUsd));
        item.append(button,detail);
        return item;
    }));
    $('tokenMatches').hidden=tokenMatches.length===0;
}

$('symbol').addEventListener('input',()=>{
    spotMatches=[];
    $('spotMatches').hidden=true;
});
$('reviewQuestion').addEventListener('input',()=>{questionTemplate=undefined;});
function renderSpotMatches(){
    $('spotList').replaceChildren(...spotMatches.map(pair=>{
        const item=document.createElement('li');
        const choice=document.createElement('button');
        choice.type='button';
        choice.textContent=pair.baseAsset+' / '+pair.quoteAsset;
        choice.addEventListener('click',()=>{
            $('symbol').value=pair.symbol;
            spotMatches=[];
            $('spotMatches').hidden=true;
            say($('marketStatus'),'spotSelected');
        });
        item.append(choice);
        return item;
    }));
    $('spotMatches').hidden=spotMatches.length===0;
}
for(const button of document.querySelectorAll('[data-question]')){
    button.addEventListener('click',()=>{
        questionTemplate=button.dataset.question;
        $('reviewQuestion').value=t(questionTemplate);
        $('reviewQuestion').focus();
    });
}
function classifyQuestion(question){
    if(!question)return 'overview';
    if(/vĩnh cửu|perpetual|futures|hợp đồng tương lai|\b(?:long|short|perps?)\b|永续|合约|做多|做空/i.test(question))return 'perpetual';
    if(/đáy bao nhiêu|đáy (cấu trúc|gần nhất)|mức đáy|swing low|\bbottom\b|低点|底部/i.test(question))return 'bottom';
    if(/đảo chiều|reversal|反转|quét đáy/i.test(question))return 'reversal';
    if(/phá (?:vỡ|cấu trúc)|kiểm tra lại vùng|breakout|break structure|broken structure|retest|突破|回踩/i.test(question))return 'breakout';
    if(/(?:^|\s)mua(?=\s|[?.!,]|$)|\bbuy(?:ing)?\b|买入|买/i.test(question))return 'buy';
    if(/(?:^|\s)bán(?=\s|[?.!,]|$)|\bsell(?:ing)?\b|卖出|卖/i.test(question))return 'sell';
    return 'unknown';
}

form('analyze','marketStatus',async()=>{
    $('results').hidden=true;
    $('handoffText').hidden=true;
    $('handoffStatus').textContent='';
    delete $('handoffStatus').dataset.message;
    const market=$('market').value;
    const query=$('token').value.trim();
    const question=$('reviewQuestion').value.trim();
    const intent=classifyQuestion(question);
    if(intent==='perpetual')throw new Error('questionPerp');
    if(intent==='unknown')throw new Error('questionOutside');
    if(market==='DEX'&&!/^0x[0-9a-f]{40}$/i.test(query)){
        const found=await post('/tokens/search',{query},bearer);
        if($('market').value!=='DEX'||$('token').value.trim()!==query)return 'INVALID_TOKEN_QUERY';
        tokenMatches=found.tokens;
        renderTokenMatches();
        return tokenMatches.length?'tokenMatchesFound':'noTokenMatches';
    }
    const template=questionTemplate;
    let symbol,quoteAsset;
    if(market==='CEX'){
        const input=$('symbol').value.trim();
        let found;
        try{found=await post('/spot/lookup',{query:input},bearer);}
        catch(error){
            if(!['SPOT_RATE_LIMITED','SPOT_LOOKUP_UNAVAILABLE'].includes(error.message))throw error;
            const pair=input.toUpperCase().match(/^([A-Z0-9]{2,20})[\/_-]([A-Z0-9]{2,10})$/)||
                input.toUpperCase().match(/^([A-Z0-9]{2,24})(USDT)$/);
            if(!pair)throw error;
            found={exact:pair[1]+pair[2],baseAsset:pair[1],quoteAsset:pair[2]};
        }
        if($('market').value!=='CEX'||$('symbol').value.trim()!==input)return '';
        if(!found.exact){
            spotMatches=found.pairs;renderSpotMatches();
            return spotMatches.length?'spotFound':'spotEmpty';
        }
        symbol=found.exact;
        quoteAsset=found.quoteAsset;
        const ticker=question.match(/\$([A-Za-z][A-Za-z0-9]{0,19})\b/)?.[1]?.toUpperCase();
        if(ticker&&ticker!==symbol&&ticker!==found.baseAsset)throw new Error('questionAsset');
    }
    const report=await post('/analysis',market==='CEX'?{market,symbol}:
        {market,token:query},bearer);
    latestReport=report;
    reviewedQuestion=question;
    reviewedTemplate=template;
    reviewedMarket=market==='DEX'?{venue:'BSC DEX',chainId:56,token:query}:{venue:'Binance Spot',pair:report.snapshot.symbol,quoteAsset};
    $('walletNext').hidden=market!=='DEX';
    renderReview(report);
    $('results').hidden=false;
    return report.dex_confirmation?.status==='UNKNOWN'?'uncertain':'complete';
});

function renderReview(report){
    const {snapshot,wyckoff,smc}=report;
    renderQuestion(reviewedTemplate?t(reviewedTemplate):reviewedQuestion,wyckoff,smc);
    const sideLabel=side=>t(side==='BULLISH'?'up':'down');
    const direction=brain=>['BULLISH','BEARISH'].find(side=>brain.directions?.[side]?.pass===true);
    const w=direction(wyckoff),s=direction(smc);
    const insufficient=[wyckoff,smc].some(brain=>brain.status!=='ANALYZED');
    const dexPending=report.dex_confirmation?.status==='UNKNOWN';
    const verdict=insufficient?'missing':w&&w===s&&!dexPending?'agree':w!==s?'split':'neither';
    $('verdict').textContent=t(verdict).replace('{side}',sideLabel(w));
    const cutoff=new Date(snapshot.cutoff_ms);
    const archived=snapshot.source?.startsWith('https://data.binance.vision/data/spot/');
    $('meta').textContent=[snapshot.symbol,snapshot.venue,archived?t('spotArchive'):null,
        Number.isFinite(cutoff.getTime())?new Intl.DateTimeFormat(locale,{dateStyle:'medium',timeStyle:'short'}).format(cutoff):null].filter(Boolean).join(' · ');
    const ctx=wyckoff.context??smc.context;
    const tf=wyckoff.context_timeframe??smc.context_timeframe;
    $('contextLine').textContent=ctx&&tf?t({BULLISH:'contextUp',BEARISH:'contextDown'}[ctx.bias]??'contextNeutral').replace('{tf}',tf):'';
    const rules={stable_range:'range',ordered_event_sequence:'sequence',
        sweep_before_close_confirmed_break:'break',linked_active_displacement_order_block:'break',
        confirmation_within_10_bars:'fresh',break_within_10_bars:'fresh',
        sweep_extreme_not_closed_through:'extreme',higher_timeframe_not_opposed:'opposed'};
    const watch=new Set(dexPending?['dexWatch']:[]);
    for(const [name,brain,side] of [['Wyckoff',wyckoff,w],['SMC',smc,s]]){
        const bias=brain.evidence?.bias;
        const leaning=['BULLISH','BEARISH'].includes(bias)?bias:null;
        const key=brain.status!=='ANALYZED'?'unavailable':side?'confirmed':leaning?'lean':'neutral';
        $(name.toLowerCase()+'Line').textContent=name+' · '+t(key).replace('{side}',sideLabel(side??leaning));
        if(brain.status!=='ANALYZED'||side)continue;
        const checks=(leaning?brain.directions?.[leaning]?.checks:brain.directions?.BULLISH?.checks)??[];
        const failed=checks.find(check=>check.pass===false&&rules[check.rule]&&(leaning||['range','sequence','break'].includes(rules[check.rule])));
        if(failed)watch.add(rules[failed.rule]);
    }
    if(!watch.size)watch.add('defaultWatch');
    $('watchList').replaceChildren(...[...watch].map(key=>{
        const item=document.createElement('li');
        item.textContent=t(key);
        return item;
    }));
    renderPriceEvidence(report);
    $('rawReport').textContent=JSON.stringify({wyckoff,smc,dex_confirmation:report.dex_confirmation},null,2);
}

function renderPriceEvidence({snapshot,wyckoff,smc}){
    const tf=smc.analysis_timeframe??wyckoff.analysis_timeframe;
    const unit=snapshot.currency??reviewedMarket?.quoteAsset??'';
    const valid=value=>value!==null&&value!==undefined&&value!==''&&Number.isFinite(Number(value))&&Number(value)>0;
    const fmt=new Intl.NumberFormat(locale,{maximumSignificantDigits:12});
    const price=value=>valid(value)?[fmt.format(Number(value)),unit].filter(Boolean).join(' '):'—';
    const line=(key,values)=>Object.entries(values).reduce((text,[name,value])=>text.replace('{'+name+'}',value),t(key));
    const rows=[];
    const close=snapshot.bars?.[tf]?.at(-1)?.[4];
    if(valid(close))rows.push(line('priceClose',{tf,close:price(close)}));
    const range=wyckoff.evidence?.trading_range;
    if(valid(range?.support)&&valid(range?.resistance)){
        rows.push(line('priceRange',{tf:wyckoff.analysis_timeframe,low:price(range.support),high:price(range.resistance)}));
    }
    const low=smc.evidence?.latest_swing_low?.price, high=smc.evidence?.latest_swing_high?.price;
    if(valid(low)||valid(high))rows.push(line('priceSwings',{tf,low:price(low),high:price(high)}));
    const direction=['BULLISH','BEARISH'].find(side=>smc.directions?.[side]?.pass===true);
    const broken=smc.directions?.[direction]?.checks?.find(check=>check.rule==='break_within_10_bars'&&check.pass)?.evidence;
    if(valid(broken?.broken_swing_price)&&valid(broken?.break_price)){
        rows.push(line('priceBreak',{tf,close:price(broken.break_price),level:price(broken.broken_swing_price),side:t(direction==='BULLISH'?'up':'down')}));
    }
    if(!rows.length)rows.push(t('priceMissing'));
    if(snapshot.source?.startsWith('https://data.binance.vision/data/spot/'))rows.push(t('spotArchive'));
    if(snapshot.source)rows.push(t('priceSource')+' · '+snapshot.source);
    $('priceEvidence').replaceChildren(...rows.map(text=>{
        const item=document.createElement('li');
        item.textContent=text;
        return item;
    }));
}

function renderQuestion(question,wyckoff,smc){
    $('questionAsked').textContent=question??'';
    $('questionAsked').hidden=!question;
    $('questionAnswer').hidden=!question;
    if(!question)return;
    const intent=classifyQuestion(question);
    let key='questionFallback';
    if(intent==='bottom'){
        const low=smc.evidence?.latest_swing_low?.price;
        $('questionAnswer').textContent=smc.status==='ANALYZED'&&Number.isFinite(low)&&low>0&&smc.analysis_timeframe
            ?t('bottomFound').replace('{tf}',smc.analysis_timeframe).replace('{price}',new Intl.NumberFormat(locale,{maximumSignificantDigits:10}).format(low))
            :t('bottomUnknown');
        return;
    }
    if(intent==='reversal'){
        key=wyckoff.status!=='ANALYZED'?'unavailable':
            wyckoff.evidence?.events?.some(event=>event.code==='SPRING')?'reversalSeen':'reversalMissing';
    }else if(intent==='breakout'){
        key=smc.status!=='ANALYZED'?'unavailable':
            smc.evidence?.events?.some(event=>event.confirmation==='CLOSE')?'breakoutSeen':'breakoutMissing';
    }else if(intent==='sell'){
        key='sellFocus';
    }else if(intent==='buy'){
        key='purchaseFocus';
    }
    $('questionAnswer').textContent=t(key);
}

async function copyHandoff(text){
    const output=$('handoffText');
    output.value=text;
    try {
        await navigator.clipboard.writeText(text);
        output.hidden=true;
        say($('handoffStatus'),'handoffCopied');
    } catch {
        output.hidden=false;
        output.select();
        say($('handoffStatus'),'handoffSelect');
    }
}

$('copyWatch').addEventListener('click',()=>{
    if(!latestReport||!reviewedMarket)return;
    const {snapshot}=latestReport;
    const cutoff=new Date(snapshot.cutoff_ms);
    const watch=[...$('watchList').children].map(item=>'- '+item.textContent);
    const summary=['questionAnswer','verdict','contextLine','wyckoffLine','smcLine']
        .map(id=>$(id)).filter(node=>!node.hidden).map(node=>node.textContent).filter(Boolean);
    copyHandoff([
        'Decision Check · '+t('read'),
        [snapshot.symbol,snapshot.venue,Number.isFinite(cutoff.getTime())?cutoff.toISOString():null].filter(Boolean).join(' · '),
        reviewedMarket.token?'BSC · '+reviewedMarket.token:null,
        $('questionAsked').hidden?null:t('questionLabel')+' '+$('questionAsked').textContent,
        ...summary,
        '',
        t('priceEvidenceTitle'),
        ...[...$('priceEvidence').children].map(item=>'- '+item.textContent),
        '',
        t('watch'),
        ...watch,
        '',
        t('handoffDecision'),
    ].filter(line=>line!==null).join('\n'));
});

$('quoteForm').addEventListener('submit',event=>{
    event.preventDefault();
    if(reviewedMarket?.chainId!==56)return;
    const amount=$('spendAmount').value.trim().replace(',','.');
    const asset=$('spendAsset').value.trim();
    if(!/^\d{1,24}(?:\.\d{1,18})?$/.test(amount)||!/[1-9]/.test(amount)
        ||!(/^[A-Za-z0-9]{1,18}$/.test(asset)||/^0x[0-9a-f]{40}$/i.test(asset))){
        say($('handoffStatus'),'invalidSpend');
        return;
    }
    copyHandoff([
        'Use the official Binance Agentic Wallet skill. On BSC, get a buy quote or preview only. Do not sign, approve tokens, broadcast or execute any transaction.',
        'Resolve the payment asset first. Ask me if its symbol is ambiguous. Use the exact target contract.',
        JSON.stringify({chainId:56,targetToken:reviewedMarket.token,spendAmount:amount,spendAsset:asset}),
        'Show the expected output, fees, price impact and risks if available. Request a separate decision from me before any execution.'
    ].join('\n'));
});
