---
trigger: model_decision
description: "查詢或修改《儲互社互助島》檔案結構、各 JS/CSS 模組與快取版本號(?v=)、多媒體資產清冊(3D GLB/短片/語音/配樂)或 tools/ 自動測試腳本時載入。"
---

## 3. 檔案結構與關鍵模組版本

### 公開部署檔案（v16 新增 `js/data/tour_content.js`、`js/tour/tour.js`；2026-11-29 Blender 混合升級後：`tour_content.js`、`assets_manifest.js` 為 `?v=20`、`styles.css` 為 `?v=19`、`tour.js`／`share_card.js`／`island3d.js` 為 `?v=18`、`game_content.js`／`handbook.js`／`sound.js`／`app.js` 為 `?v=17`、`laifu_gate.js` 為 `?v=1`、`mutual_island.glb` 為 `?v=2`，其餘 `?v=16`；以 `index.html` 為準）

- `index.html`：主頁面；開場 Veo 短片預設有聲（被擋改靜音＋`#btn-intro-unmute`）；極簡頂部單排 HUD（品牌＋`☀️ 島景`＋音量，桌機難度鈕已移除）；底部「🧭 導覽｜🔍 查基金｜🎮 挑戰區｜小管家」；新手引導泡泡（沒逛過才出現）；身分路線按鈕；460px 側／底抽屜（`#drawer-explore` 底部有 `#tour-bottom-bar`、標題列有 ⤢ 展開鈕）；圖鑑、護照戰績卡、路線卡 `#modal-route-card`、結算彈窗。
- `css/styles.css`（`?v=19`；檔尾加「來福好友守門」區塊 `.laifu-gate`、`.laifu-card`、LINE 綠 `.laifu-btn`）：v15 全部樣式＋檔尾「v16 互助島導覽」區塊（半高抽屜、站卡大字、身分按鈕、計畫表、關鍵字按鈕、搜尋結果、上一站／下一站列、開聲音按鈕）＋「長輩友善」區塊（`.tour-fold` 可點開區塊、`.tour-more` 看更多、`.tour-sub` 小條列、`.tour-hit` 查基金標黃）＋最後的「每站語音導覽」區塊（`.tour-voice-btn`、播放中的 `.tour-voice-bars` 跳動條，`prefers-reduced-motion` 時不動）。
- `js/data/`：
  - `tour_content.js`（`?v=20`，**嚴格 JSON**）：站序 `order`、身分路線 `personas`、關鍵字 `searchChips`、8 站 `stops`（oneLiner、voice（語音導覽稿）、keyNumbers、plans、suits、notFor／notForTitle、keyCautions（第一眼的最要注意）、cautions（收在看更多）、personaNotes、stories（可標 `personas: ["senior"]` 指定給哪個身分路線當第一眼的例子）、pairs、quotes、pendingConfirm）。句子裡 `\n` 換行、`・` 開頭的行排成小條列。
  - `funds_data.js`（`?v=16`）：8 大互助基金條款整理（圖鑑與站卡「完整條款」用；v16 補上幹部 A1 手術津貼 2,500）。
  - `game_content.js`（`?v=17`；v16 校正第 4 攤理賠算式等錯誤，見 §4 第 18 點）：擴充題庫（第 1 攤 24 題、第 2 攤 14 題附 3 項診斷矩陣、第 3 攤 10 經典題附紅旗線索＋`buildDynamicDetectiveCases()` 動態隨機試算、第 4 攤 7 階段雙風險事件與跨齡保單延續條件、第 5 攤 11 題＋`buildDynamicCounterQuestions()` 25 號櫃檯實戰）＋ `easyHints` / `getEasyHint()` 長輩白話提示庫。
- `js/core/`：
  - `assets_manifest.js`（`?v=20`）：讀取 `assets/manifest.json?v=16`（含 `model3d: 'assets/models/mutual_island.glb?v=2'` 與 28 個音檔槽位，含 10 句媠聲台語彩蛋、8 站語音導覽 `stop_<站>`；日夜配樂為 `?v=3`，語音導覽為 `?v=1`，開場短片為 `?v=2`）。
  - `sound.js`（`?v=17`）：Web Audio 音效（含 `whoosh`、`clueFound`、`spinTick`、`confetti`）＋ 日夜配樂平滑交叉淡入淡出（`fadingOutAudios`）＋ 智慧語音閃避 ＋ `playReaction()` 多口氣輪播避免重複聽膩 ＋ **LINE WebView／行動裝置背景切離生命週期防護**（監聽 `visibilitychange`、`pagehide`、`beforeunload`、`blur`、`focus`、`pageshow`，離頁即停音並釋放、回前景平滑淡入恢復）。
  - `storage.js`（`?v=16`）：本機 `localStorage`（key `cu_mutual_carnival_v1`）雙軌進度（**15 金星 ★ ＋ 5 枚🔥幹部魔王赤章**）、6 級稱號、10 枚成就勳章，v16 加 `tour:{visited, persona, guideDismissed}`（`markVisited／getTour／setPersona／dismissGuide`；舊存檔自動補預設）；`resetAll()` 只清挑戰區、保留導覽紀錄。
  - `handbook.js`（`?v=17`）：📖 8 大基金速查圖鑑；共用模板 `renderFundDoc(f)`、`escapeHtml()`；搜尋也會搜導覽內容（含 `keyCautions`）。
  - `sound.js` v16 加 `releaseVideoHold()`（短片靜音播完時解除「影片播放中」狀態）；`?v=17` 起 `playVoice(key, { onDone })` 會在播完、被停（離頁、靜音、換別句）、載入失敗、被瀏覽器擋下時回報一次（`ended／stopped／error／blocked`），並對外提供 `stopVoice()`、`isVoicePlaying()`。
  - `laifu_gate.js`（`?v=1`，2026-11-23）：`window.LAIFU_GATE`，進島前確認是來福好友（`init()` 在 `app.js` 一開始呼叫、看短片時在背景問 LINE；`require()` 在短片關掉或沒有短片時呼叫，不是好友就打開 `#laifu-gate`）。狀態 `off／loading／login／notFriend／friend／error`，只有 `login`、`notFriend` 會擋。LINE 程式（`static.line-scdn.net/liff/edge/2/sdk.js`）只在正式網址才載。`QR_ISLAND`（互助島 LINE 入口）、`QR_ADD`（加來福好友，跟選罷法同一個）是內嵌 SVG。測試用 `window.__LAIFU_TEST = { liff: 假的 LINE }`。圖 `assets/images/laifu_dog.jpg`（從選罷法複製，256×256、10 KB）。
  - `share_card.js`（`?v=18`；路線卡的一句話會把 `\n` 接回一行；2026-11-23 起分享連結 `GAME_URL` 和兩張卡的 QR 都是互助島的 LINE 入口，卡上說明改「📱 用 LINE 掃碼…」，卡上印的文字網址 `SHORT_URL` 仍是網站網址比較好認）：Canvas `900×1200` 高畫質「🏝️ 儲互社互助島」戰績卡（呈現 15★＋5🔥魔王赤章＋每攤魔王緞帶），內建經 OpenCV 實掃驗證的 **33×33 原生 QR Code**（`https://liff.line.me/2009715141-C0OePFPc`，version 4、容錯 Q，`segno.make(網址, version=4, error='Q', boost_error=False).matrix` 產生；以前是網站網址、容錯 M），同步鏡像輸出至 `<img id="share-card-img">` 支援 LINE 長按存圖，並實作 `shareToLine()`（手機 Web Share API 原生分享／桌機自動下載 PNG 並複製文案）。v16 另加「我的互助島路線卡」`renderRoute／downloadRoute／shareRoute`（`#route-card-canvas`→`#route-card-img`，不計分）；護照戰績卡的 `render()` 維持原樣。
- `js/tour/tour.js`（`?v=18`；語音導覽：`renderVoiceBtn／playStopVoice／stopNarration／toggleVoice`，`openStop(id, { rerender: true })` 重畫同一站時不打斷語音）：`window.TOUR`——導覽首頁（身分大按鈕、路線、關鍵字、8 站清單）、站卡、上一站／下一站／逛完畫面、查基金搜尋、路線卡、半高抽屜與 `setViewInset` 鏡頭偏移、3D 名牌同步；呼叫 `ISLAND_3D` 一律先判斷是否存在。2026-11-23 起站卡分兩層：`fmt()`（`\n`／`・` 排版）、`fold()`（計畫表、看更多的 `<details>`）、`pickStory()`（依身分挑第一眼的狀況劇）、`revealMatch()`（查基金點進來時展開並捲到找到的句子；`openStop(id, { q })`）。
  - 身分路線由 `tour_content.js` 的 `personas.<key>.route` 決定：導覽首頁的站數與清單、上一站／下一站順序、島上標亮（`setStageFilter`）、路線卡、逛完畫面都讀它；點不在路線裡的站，會改用全部 8 站的順序。站內 `personaNotes.<key>` 只在走該路線時顯示。改路線只要改資料，不用動程式（存檔只記身分代號，不記路線）。
- `js/games/`（`?v=16`，玩法不變；v16 起從「🎮 挑戰區」進入；第 3 攤動態題改成先洗牌、第 5 攤小抄不寫「25 日(含)」）：
  - `game1_swipe.js`（核保快刷亭：飛卡蓋章震動＋3 連擊彩帶；輕鬆版不限時 5 題附免費提示／魔王版 80s 10 題）
  - `game2_clinic.js`（互助配對診所：問診 3 條件 ✅/❌ 處方核對回饋；輕鬆版 5 題附免費提示／魔王版 7 題隱藏細項）
  - `game3_detective.js`（理賠神算偵探社：時間軸點紅旗線索賺 `+30` 眼力分解鎖公式＋動態隨機數字；輕鬆版 4 題附白話幫算提示／魔王版 6 題）
  - `game4_life85.js`（85 歲人生摩天輪：真・SVG 旋轉命運輪盤＋撥片音效＋風險雷達＋跨齡保單資格鎖定如 63 歲未續防癌一鎖定 72 歲計畫三、72 歲未保松年鎖定 82 歲續約、63 歲退股拉低 LS 100% 水位；輕鬆版 5 核心站＋2 格大字儀表板＋免費建議／魔王版完整 7 站＋4 格儀表板）
  - `game5_calendar.js`（25 號送件大亂鬥：信封滑入＆投遞動畫＋可折疊開保月口訣小抄＋25 號櫃檯實戰題；輕鬆版不限時 5 封附提示／魔王版 85s 11 封含年度最後截止日）
- `js/app.js`（`?v=17`；2026-11-23 起一開始呼叫 `LAIFU_GATE.init()`，開場短片關掉或沒有短片時呼叫 `LAIFU_GATE.require()`，從 LINE 登入回來不播短片）：全站狀態控制；`openFundCard／openHubInfo` 轉給 TOUR；`setStageFilterUI()` 同步兩組身分按鈕與說明列；挑戰區清單（難度條、護照入口）；遊戲中切換難度二次確認；返回鍵層級管理（`LAYER_IDS`＋`MutationObserver`＋`popstate`）；開場短片有聲／開聲音按鈕；`file://` 與 3D 失敗時的 2D 導覽（8 站＋挑戰區）。
- `js/scene/island3d.js`（`?v=18`，module）：Three.js 19 格微縮島＋**Blender 5.3 Draco 混合升級（2026-11-29）**：開場短片關掉後動態載入 `GLTFLoader`／`DRACOLoader`（`workerLimit=1`）／`RoomEnvironment`（選擇性 IBL 只套於精雕建築與金屬），無縫將全島 19 格地標、6 座衛星離島（紅白條紋燈塔／雙風車／茶園涼亭／海灘陽傘／沙洲礁岩）、雙車頭台灣高鐵 700T、迷你巴士、帆船與渡輪、小飛機、全通關熱氣球、3D 草帽彩旗小管家（`setActiveStop` 跨格蹦跳陪逛＋揮手）與 `InstancedMesh` 樹／路燈替換為 `assets/models/mutual_island.glb?v=2`（失敗自動沿用舊程式版）；海面改用 128×128 預計算岸線距離貼圖（淺灘漸層＋拍岸白沫＋波光，零每像素迴圈）；防癌站飄落櫻花瓣、夜景全島路燈與石燈籠柔光暈、全螢幕遮罩時自動暫停 3D 省電；`flyToEntry` 限制北排鏡頭維持正面取景不退進山坡。原有導覽名牌、協作光弧、`setViewInset`、煙火與 2D 降級介面皆完整保留。
- `_headers`：Cloudflare Workers Static Assets 快取與安全標頭（`/`、`/index.html`、`/assets/manifest.json` 為 `max-age=0, must-revalidate`；CSS/JS `max-age=3600`；圖片／音檔／影片／3D 模型 `/assets/models/*` `max-age=86400, stale-while-revalidate=604800`；全域 `X-Content-Type-Options: nosniff`、`Referrer-Policy: strict-origin-when-cross-origin`）。

### 多媒體資產清冊（位於 `assets/`，皆已於 `assets/manifest.json` 啟用）

| 類別 | 數量 | 規格與來源 |
| --- | --- | --- |
| 3D 微縮島模型 (`assets/models/`) | 1 檔 | `mutual_island.glb`（**505.1 KB**，Draco 壓縮＋牆角頂點 AO `COLOR_0`，36,808 三角面；由本機 Blender 5.3 執行 `tools/build_blender_island.py`＋`tools/blender_island_stage2.py` 自動生成，涵蓋全島 19 格、衛星離島、載具、3D 小管家與樹／燈原型） |
| 角色立繪 (`assets/images/`) | 10 檔（12 槽位映射） | 黏土微縮風格 JPG（26–40 KB／張），含 `mascot_host.jpg` 與 9 位情境角色 |
| 開場／勝利短片 (`assets/videos/`) | 2 檔 | Google Flow 720p 16:9 MP4：`intro_carnival.mp4`（1.97 MB，8.0s；2026-11-24 用 `Omni 1.2 Flash` 重新生成，換掉 Veo 3.1 Lite 的舊片，見 §4 第 23 點）、`victory_fireworks.mp4`（Veo 3.1 Lite，4.26 MB，7.9s，同日逐 0.5 秒看過，沒有怪畫面） |
| 台灣國語語音 (`assets/audio/vo_*.mp3`) | 7 檔 | Edge-TTS 生成（`tools/generate_audio_local.py`）：開場、勝利、5 大攤位導覽 |
| 每站語音導覽 (`assets/audio/vo_stop_<站>.mp3`) | 8 檔 | Google Gemini 語音（Vertex AI `gemini-3.8-flash-tts`、女聲 `Sulafat`、`cmn-TW`；`tools/generate_stop_voice.py` 讀 `tour_content.js` 的 `voice`）；24kHz 單聲道 48kbps，每檔 50～69 秒、約 290～410 KB，平均 `-18.9 dB`、最大 `-0.5～-2.7 dB`（防癌那檔解碼後有 2 個取樣碰到 0 dB，聽不出來，沒重錄；工具之後改留 2 dB）。2026-11-23 第一次錄 8 站花 US$0.196（約台幣 6.3 元，3 站自動重錄） |
| 道地台灣台語 (`assets/audio/vo_taigi_*.mp3`) | **10 檔** | 意傳科技「媠聲」生成（`tools/generate_taigi_ithuan.py`）：原始 5 句（welcome/good/reject/tamer/victory）＋ v14 新增 5 句（`combo`、`encourage`、`insider`、`spin`、`mail`），全數標準化至 `-17.9`～`-19.4 dBFS`（新 5 句經 `ffmpeg` 調至 `-18.5 dBFS`） |
| 日夜原創純演奏配樂 (`assets/audio/bgm_*.mp3`) | 2 檔 | **Google Flow Music（Lyria 3.5）** 客製純演奏曲，48kHz 128kbps 立體聲 MP3：<br>• `bgm_day.mp3`（*Mutual Island Sunny Day*，2.41 MB，158.13s，`-19.3 dBFS`）<br>• `bgm_night.mp3`（*Mutual Island Starry Night*，2.69 MB，176.02s，`-19.1 dBFS`） |

### 僅保留於 GitHub、排除於 Cloudflare 之工具與設定

- `wrangler.jsonc` / `.assetsignore` / `.gitignore` / `README.md` / `AGENTS.md` / `start_game.bat`
- `tools/`：
  - `generate_audio_local.py`（Edge-TTS 國語語音）
  - `generate_taigi_ithuan.py`（意傳媠聲台語語音，支援跳過已存在檔補錄 10 句）
  - `generate_audio_colab.ipynb`（歷史備存；**已實測捨棄 `musicgen-small`，日後配樂升級請改用 Google Flow Music**）
  - `build_blender_island.py` ＋ `blender_island_stage2.py`（2026-11-29 升級：背景執行 Blender 5.3 一鍵產製全島 19 格＋衛星離島＋載具＋3D 小管家＋道具之 Draco 壓縮與頂點 AO 模型 `assets/models/mutual_island.glb`，總檔 505.1 KB）
  - `google_flow_prompts.md`（視覺與影片提示詞紀錄）
  - `generate_stop_voice.py`（2026-11-23：每站語音導覽。讀 `tour_content.js` 的 `voice`，用 Gemini 語音（Vertex AI `gemini-3.8-flash-tts`、`Sulafat`、`cmn-TW`）錄音，再用 `gemini-3.1-flash-lite` 聽寫：稿子的數字少一個或相似度低於 0.90 就重錄，最多 3 次、留最好的；最後 ffmpeg 去頭尾靜音、平均音量調到約 `-18.5 dB`，寫到 `assets/audio/vo_stop_<站>.mp3`。`--list` 只列字數不花錢；`--stop <站>` 只重做一站；`--cap` 設這次花費上限（預設 US$0.20）。金鑰讀環境變數 `GOOGLE_TTS_API_KEY` 或 `--env` 指定的 `.env`，專案代號用 `--project` 或 `GOOGLE_TTS_PROJECT`。送出去的只有導覽稿文字和錄好的語音）
  - 自動測試（2026-11-23 從 AI 暫存區搬進來；都開全新瀏覽設定檔，不動使用者的 `localStorage`；截圖放系統暫存資料夾 `cu_island_tests\`；全部通過 exit 0）：
    - `testkit.py`：共用（本機網站、假的 LINE、QR 實掃、結果列印）。需要 Python 的 `playwright`（含 Chromium）、`opencv-python`、`numpy`。
    - `test_voice_guide.py [--prod]`：語音導覽 13 項（§5 第 7 點）；`--prod` 測正式站，用假的「已經是來福好友」通過守門。
    - `test_laifu_gate.py`：來福好友守門 23 項（假的 LINE，含 QR 實掃）；`test_laifu_gate_prod.py`：正式站用真的 LINE 程式 6 項（§5 第 8 點）。
    - `test_share_cards.py [--prod]`：戰績卡、路線卡 5 項（QR 實掃要是 LINE 入口、說明文字不超出框）。
    - `test_intro_video.py [--prod]`：開場短片 11 項（2026-11-24）：讀到 `assets_manifest.js` 裡的短片網址（含 `?v=`）、長度合理、桌機有聲／手機被擋改靜音兩種情境播完都會自己關掉進島、短片請求 200／206、Console 0 錯誤。
    - `test_search_reveal.py`：查基金點進站卡，收在看更多裡的句子要展開、捲到、標黃（§5 第 6 點）。
    - `measure_first_view.py`：量手機站卡要滑幾個畫面（只量不判斷，§4 第 20 點）。
    - `check_voice_asr.py [--clip <站> <起秒> <迄秒>]`：語音轉文字反查語音導覽念對沒（要另外開 venv 裝 faster-whisper，檔頭有步驟；§4 第 21 點）。
  - `check_tour_facts.py`（v16：核對導覽內容的數字與簡章引述，只讀本機 PDF，不寫任何檔案；有錯誤時 exit 1。產品與公開文件的禁用名稱清單放在本機 `tools/brand_words.local.txt`（`*.local.txt` 已列入 `.gitignore`），名稱本身不寫進公開 repo；清單不見時只會提醒、略過該項檢查）

---

