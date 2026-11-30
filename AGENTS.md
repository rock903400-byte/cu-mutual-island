# 專案記憶與開發規範：《儲互社互助島》（cu-mutual-island）

> 最後更新：2026-11-29（Asia/Taipei；已部署 2026-11-29 Blender 5.3 + Three.js 全島 19 格與 6 座衛星離島混合升級版：手作建築微縮＋黏土溫潤感、`mutual_island.glb` 505.1 KB Draco 壓縮與頂點 AO、3D 草帽彩旗小管家跨格陪逛、漸層浪花海面、防癌櫻花瓣、夜景全島路燈與石燈籠柔光暈、北排正面取景）  
> 線上網址（Cloudflare Workers Static Assets）：`https://cu-mutual-island.rock903400.workers.dev`  
> 最新 Cloudflare 部署版本：`bcc5ed4d-9ccd-498d-ba17-2fd114088625`（2026-11-29，Blender 5.3 + Three.js 全島 19 格與 6 座衛星離島混合升級）；更早版本紀錄見 `.agents/rules/v16-tour-and-roadmap.md`）  
> GitHub 公開儲存庫：`https://github.com/rock903400-byte/cu-mutual-island`（主分支：`main`）  
> 本檔目的：保存本專案的架構設計、8 大互助基金資料原則、多媒體資產規格、雙難度與手機長輩體驗規格、歷史踩坑修復紀錄與部署檢核流程，供後續 AI 助手（Antigravity / Gemini / Claude / Codex）直接接續維護，不需重複摸索或破壞既有體驗。

---

> 本檔已瘦身維持 `< 20 KB`（避免超過 Antigravity CLI 24 KB 截斷上限），其餘章節依主題拆至 `.agents/rules/*.md`（`model_decision` 按需載入）：
> - `.agents/rules/v16-tour-and-roadmap.md`（⭐ v16 導覽主軸 ＋ §6 未來可選擴充清單）
> - `.agents/rules/architecture-and-assets.md`（§3 檔案結構、模組版本 `?v=`、資產清冊與自動測試工具）
> - `.agents/rules/pitfalls-core-and-deploy.md`（§4 歷史踩坑 #1–19：音訊/LINE/戰績卡/題庫/部署誤報）
> - `.agents/rules/pitfalls-media-liff-3d.md`（§4 歷史踩坑 #20–24：站卡/語音/來福LIFF/Flow短片/Blender 3D）

## ⭐ v16 主軸：導覽（已拆至 `.agents/rules/v16-tour-and-roadmap.md`）

導覽為核心主線（8 站站卡兩層結構、身分路線、每站 Gemini 女聲 `Sulafat` 語音導覽、進島前來福好友 LIFF `2009715141-C0OePFPc` 守門），5 款遊戲保留於「🎮 挑戰區」；完整規格見 `.agents/rules/v16-tour-and-roadmap.md`。

## 0. 給後續 Agent 的核心鐵律

1. **原始 7 份協會 PDF 絕對不可異動，且嚴禁推上公開網站／Repo**：
   - 本機根目錄保留 7 份中華民國儲蓄互助協會原始 PDF 簡章作為唯一法規與數據核對依據（見 §2），**禁止修改、重命名或刪除**。
   - `.gitignore` 與 `.assetsignore` 皆已設定排除 `*.pdf`；每次提交 Git 與執行 `wrangler deploy` 前，必須確認零 `.pdf` 與零 `.wrangler/` 外流。
2. **基金規則與數據零幻覺、用語對齊儲互社實務**：
   - 所有承保年齡、最高額度、拒保職業、等待期、給付倍數與 25 日送件規定，**一律以 7 份官方 PDF 為準**。`js/data/funds_data.js`、`js/data/game_content.js` 曾有錯漏（見 §4 第 18 點，v16 已修），新增或修改內容時一律回頭對 PDF，不要互相照抄。
   - 導覽內容在 `js/data/tour_content.js`（下方為**嚴格 JSON**）。改完必跑 `python tools/check_tour_facts.py`，**有錯誤不可部署**；簡章查不到、需要推論的句子放 `pendingConfirm`（畫面不顯示），由督導確認後才可寫進畫面。
   - LP／LS 每位社員最高給付金額在簡章範本是空白（各社自訂）→ 寫「各社不同，以社的證書為準」，不要編數字（依據：協會《貸款安全及人壽儲蓄互助基金管理要點》第三條，保額調整、給付標準依證書辦理）；LS 另寫簡章的 107 年規則（107/1/1 前股金結餘未達 10 萬元者最多累積到 10 萬元）。
   - LP、LS 的互助費由各社繳給協會（同要點第二條「各社繳納之LP及LS互助費」）→ 可以寫「互助費由儲互社繳，社員不用另外繳」，但**不寫「免費」**（核對程式會擋）；其他 5 個團體互助基金是社員自付（《各項團體互助基金成長推廣獎勵措施》第二條）。
   - 不用「投保、保費、投保額度」這類保險用語；不跟商業保險比較。
   - 簡章與協會法規彙編都沒寫的事 → 畫面寫「請先向社裡或協會確認」或「以條款和協會認定為準」，不可自行推論；問過督導、確認後才可寫成明確說法。
   - **督導確認過的業務事實**（2026-11-23；簡章沒寫，可以寫進畫面）：
     - 幹部參加幹部互助基金後，可以同時參加社員團體、團體意外（仍要符合各該互助基金的參加條件，例如年齡）。
     - 松年意外同一次意外住院，「住院日額」和「意外醫療實支實付」可以一起領。
     - 社員團體 C、D 計畫的意外住院就是每天 1,000 元、2,000 元，不會再另外加生病住院日額。
     - 大眾運輸工具指大眾搭乘、有固定路線的交通工具，例如高鐵、火車、客運、渡輪、飛機（陸上、水上與空中的特定事故金額不同）。
   - 使用者貼來別的 AI 或網路上的說法時（使用者自己也說「未必正確」），逐條對照 7 份 PDF 和協會法規彙編再改；沒實際打開過的外部網站引用一律標「未查證」，不可直接寫進畫面。
   - 統一使用繁體中文與台灣儲蓄互助社用語（互助基金、互助費、社員、加保、續約、股金、備轉金），避免誤導為商業保險保單。
3. **行動優先、LINE 友善與長輩無壓力介面鐵律**：
   - 主要使用情境為**手機（特別是 LINE 內建瀏覽器）社員宣導／園遊會推廣**，其次為桌機與幹部訓練。
   - **來福好友守門是使用者決定的**（2026-11-23，見「v16 主軸」）：雖然多一道關卡，不可自行拿掉、改成可略過、或只擋挑戰區；要改先問使用者。改 `laifu_gate.js` 一律維持「確定不是好友才擋，查不了就放行」。
   - **手機首屏必須維持極簡單排**：頂部僅留 1 排（`🏝️ 儲互社互助島` ＋ `☀️ 島景` ＋ `🔊`，高度 ≤ 44px）；「我是誰」身分路線按鈕（`.stage-chip[data-stage]`，key：`all/senior/adult/kids/officer`）在手機收進 `☀️ 島景` 彈窗、桌機在底部；彈窗打開時頂部列加 `.popover-open` 疊到抽屜上面。
   - 底部按鈕列固定為「🧭 導覽（n／8）｜🔍 查基金｜🎮 挑戰區｜小管家」。
   - 採「全螢幕 3D 微縮島舞台 ＋ 可捲動抽屜（桌機右側 460px／手機底部上滑）」結構，**不可將 3D 畫布與長表單垂直堆疊導致滑不動**。手機導覽用 `#side-drawer.tour-sheet` **半高抽屜**（`top: 38dvh`、不透明底色），上方露出島並用 `ISLAND_3D.setViewInset()` 把目前這站移到可見區；往下捲自動展開成全螢幕、換站回到半高；遊戲維持全高抽屜。桌機抽屜打開時 `body.drawer-open` 讓底部列與頂部列往左讓開。
   - **返回鍵**：抽屜或彈窗打開時 `history.pushState` 一筆，返回鍵依序關彈窗 → 抽屜，不可直接離站；遊戲進行中按返回先確認。
   - **站卡第一眼要短**（見「v16 主軸」的站卡分兩層）：新增或修改內容時，第一眼的句子盡量不超過 50 字；一串數字或名單用 `\n` 換行、`・` 開頭的行排成小條列（`tour.js` 的 `fmt()`），資訊不可為了變短而刪掉。要把「看更多」裡的內容搬回第一眼，先問使用者。
   - **語音導覽**：`playStopVoice()` 一定要在使用者點擊的同一輪呼叫（iPhone、LINE 才會放行有聲播放，不可放進 `setTimeout`）；離開站卡一律 `stopNarration()`。`voice` 稿只寫卡片上已有、核對過的事實，數字用阿拉伯數字（核對程式才會檢查），不寫 ～ ／ （ ） 等符號；改了稿要重跑 `python tools/generate_stop_voice.py --project <專案代號> --env <.env 路徑>`（可加 `--stop <站>`；**每次都要花錢**，8 站約 US$0.13～0.20，先跟使用者講金額、拿到同意再跑），並把 `assets_manifest.js` 裡該站音檔的 `?v=` 加 1。金鑰和專案代號不可寫進這個 repo（見 §4 第 21 點）。
   - **開場短片預設有聲**：先試有聲自動播放；被瀏覽器擋（手機、LINE 幾乎都會擋）就靜音播放並顯示大顆「🔊 點一下開聲音」，點了從頭有聲重播。
   - **挑戰區的雙難度體驗分工不可破壞**：
     - **🌱 輕鬆安心版（長輩友善）**：全面**不限時（無倒數計時）**、單局精簡為 4–5 題（第 4 攤濃縮為 5 個核心人生站＋2 格大字儀表板）、每題必備免費「💡 不確定？問小管家」白話提示鈕。
     - **🔥 幹部魔王版（實務挑戰）**：保留倒數計時、完整 6–11 題／7 階段人生、隱藏提示、動態精算與跨齡保單資格鎖定，每攤達 2★ 解鎖「🔥 魔王赤章」（共 5 枚）。
   - 維持 **18–20px 高對比大字**、固定底部拇指操作列（`#game-bottom-bar`）、答題解析後一律**手動點「下一題 →」**、點擊 📖 翻查圖鑑時**自動暫停計時**、答題中切換難度**必須二次確認防誤觸**。
   - **LINE 內建瀏覽器雙守則**：① 離開頁面／切回聊天室／鎖螢幕時必須立即停止所有音軌與影片；② 戰績卡與路線卡都必須同時輸出為實體 `<img>`（`#share-card-img`、`#route-card-img`）支援長按存圖與轉傳。
4. **快取版本號同步規則**：
   - 修改 `css/styles.css`、`js/**/*.js` 或替換 `assets/audio/*.mp3`、`assets/videos/*.mp4` 後，必須同步調升 `index.html` 與 `js/core/assets_manifest.js` 對應的 `?v=` 查詢參數，避免手機與 LINE WebView 吃到舊快取（影片、音檔快取一天，過期後還會先拿舊檔頂一週）。
5. **變更後必做驗證**：
   - 本地與正式環境皆須驗證 **Console 0 Errors**、全部載入中資源為 `200`/`206`、手機 `390×844`（頂部單排無折行、零水平溢出）與桌機雙視窗無破版；若有更新音檔，須實際核對並以 `ffmpeg` 統一響度至約 `-18.5`～`-19 dBFS`。
   - 導覽內容有改動時，`python tools/check_tour_facts.py` 必須「沒有錯誤」。
   - 用 Chrome 擴充功能測 3D 時，背景視窗的動畫會被降到約 1～2 fps，鏡頭飛行要等十幾秒才到位；不要誤判成鏡頭位置寫錯（見 §4 第 15 點）。
   - 自動測試腳本都在 `tools/`（`test_*.py`、`measure_first_view.py`、`check_voice_asr.py`，用法見 §3 與 §5）；不要再寫在 AI 暫存區，重開機就不見。
6. **跟使用者溝通（2026-11-23 整理）**：
   - 一律用繁體中文（台灣用語）、白話，**中間的進度回報、最後的總結也一樣**，不要寫英文；使用者看不懂英文，這天反映了兩次。技術名詞可以保留原文。
   - 使用者說「上線」＝照 §5 部署到 Cloudflare **並**推上 GitHub；部署、推送、花錢（Gemini 語音每次呼叫都要錢）、動 LINE Developers 設定之前，要先講清楚並拿到同意。
   - 給使用者選的東西（例如聲音），做成可以點來比較的本機網頁（放暫存資料夾、附完整路徑），建議的選項排第一。
   - 手機 LINE 實機的流程（登入授權、加好友、播放聲音）AI 測不到，要明講「未驗證」，請使用者用手機試。
   - **AI 生成的影片、圖片有怪畫面時，使用者要重新生成，不要剪短**（2026-11-24：開場短片高鐵一台變兩台，先剪成 5 秒，使用者說要用 Google Flow 重新生成，接著說「直接幫我操作」）。做法：先講要用多少 Flow 點數，由 Claude 用 Chrome 擴充功能在使用者的 Flow 帳號生成；一次做幾支（這次 4 支、68 點），逐格檢查（§4 第 23 點），沒問題的做成比較頁讓使用者挑，建議的排第一，有瑕疵的不放進比較頁、在說明裡交代為什麼淘汰。
   - 推上公開的 GitHub：使用者說了「推上 GitHub」，照使用者的全域規則還是要用一句白話確認一次（公開、任何人都看得到、這次會推哪些東西、已確認沒有個資）；使用者同意後，照「先部署、正式站測過、再推」的順序做完。

---

## 1. 專案目標與設計定位

- **專案名稱**：《儲互社互助島｜8 大互助基金 3D 導覽》（v15 以前叫「3D 微縮遊樂場」）
- **核心定位**：以**「社員宣導／園遊會＋LINE 群組推廣」**為主軸——用 3D 微縮島一站一站帶社員看懂每個互助基金「適合誰、不適合誰、要注意什麼」，配合狀況劇；遊戲退到「🎮 挑戰區」，以「🔥 幹部魔王版」兼顧理監事與員工實務訓練。
- **為什麼改**：原本 5 攤裡有 3 攤是社務人員視角（核保、25 號送件、理賠精算），長輩要靠輕鬆版補救；社員真正想知道的是能不能保、繳多少、能領多少、什麼情況不給付。
- **技術形態**：100% 純前端零後端靜態網站（HTML + CSS + Vanilla JS + Three.js ESM via jsDelivr CDN），不需建置工具與後端維護，直接由 Cloudflare Workers Static Assets 託管。
- **視覺與互動特色**：19 格《卡坦島》建築微縮模型 3D 島（莫蘭迪色系、29° 移軸鏡頭、高鐵高架橋、航行帆船、30+ 島民、4 段日夜光影＋窗燈＋螢火蟲），並與遊戲進度即時連動——過關點亮攤位星等名牌與金星水晶、綻放 3D 慶祝煙火，5 攤全通關解鎖天空雙座熱氣球彩蛋。

---

## 2. 8 大互助基金與本機 7 份官方參考 PDF（不進 Git／不部署）

| 編號 | 互助基金項目 | 對應本機原始參考 PDF（僅本機離線留存） |
| --- | --- | --- |
| 1–2 | 貸款安全（LP）、人壽儲蓄（LS） | `LPLS互助基金(112年版)範本.pdf` |
| 3 | 社員團體互助基金（A~F） | `社員團體互助金內容簡介.pdf` |
| 4 | 團體意外互助基金（1~4 類） | `114年度意外互助基金內容簡介.pdf` |
| 5 | 松年意外互助基金（最高至 85 歲） | `松年意外互助基金內容簡介114.pdf` |
| 6 | 防癌互助基金（1~3） | `防癌互助基金內容簡介114.pdf` |
| 7 | 重大疾病互助基金（7 大項） | `重大疾病互助基金內容簡介.pdf` |
| 8 | 各級幹部互助基金（A1~A3） | `幹部互助基金內容簡介112.pdf` |

---

## 3. 檔案結構與關鍵模組版本（已拆至 `.agents/rules/architecture-and-assets.md`）

涵蓋各公開 JS/CSS 快取版本 `?v=`、3D GLB/短片/語音/配樂資產清冊，以及 `tools/` 驗證腳本用法；完整內容見 `.agents/rules/architecture-and-assets.md`。

---

## 4. 歷史踩坑與已修復紀錄（已拆為兩份 `.agents/rules/pitfalls-*.md`）

- **#1–19**（音訊/LINE WebView、戰績卡 Canvas、3D 效能、舊 iOS、返回鍵、題庫算式校正、Wrangler 部署誤報）：見 `.agents/rules/pitfalls-core-and-deploy.md`。
- **#20–24**（站卡排版、Gemini 語音與 ASR、來福 LIFF、Google Flow 短片、Blender 5.3 + Three.js 3D 建置）：見 `.agents/rules/pitfalls-media-liff-3d.md`。

---

## 5. GitHub 與 Cloudflare 標準更新／部署流程

### 本機開發預覽
```powershell
python -m http.server 8765 --bind 127.0.0.1
# 開啟 http://127.0.0.1:8765/
```

### 部署前：核對導覽內容（必須「沒有錯誤」）
```powershell
python tools/check_tour_facts.py
```

### 推送 GitHub（確認零 PDF 與零 `.wrangler`）
```powershell
git add -A
git ls-files | Select-String "\.pdf$|\.wrangler"   # 必須無任何輸出
git commit -m "你的更新說明"
git push
```

### 部署 Cloudflare Workers Static Assets
```powershell
wrangler deploy --dry-run   # 驗證設定與 .assetsignore
wrangler deploy             # 正式發佈至 https://cu-mutual-island.rock903400.workers.dev
```

### 上線後必跑檢核（CLI + 瀏覽器）
```powershell
$base = "https://cu-mutual-island.rock903400.workers.dev"
curl.exe -sI "$base/" | Select-String "^HTTP/|^cache-control:|^x-content-type-options:"
curl.exe -sI "$base/assets/manifest.json" | Select-String "^HTTP/|^cache-control:"
curl.exe -sI "$base/assets/models/mutual_island.glb" | Select-String "^HTTP/|^cache-control:"
curl.exe -sI "$base/wrangler.jsonc" | Select-String "^HTTP/"      # 必須 404
curl.exe -sI "$base/tools/build_blender_island.py" | Select-String "^HTTP/"  # 必須 404
curl.exe -sI "$base/tools/generate_audio_local.py" | Select-String "^HTTP/"  # 必須 404
```
並以 Chrome（含手機 `390×844` 視窗）開啟正式網址確認 **Console 0 Errors**、頂部單排無折行與無破版。

### 導覽內容的瀏覽器快速驗證（本機、正式站都適用）
1. 首頁一載入，先把 `localStorage` 的 `cu_mutual_carnival_v1` 存進 `sessionStorage`，測完寫回，不弄亂使用者的瀏覽紀錄（見 §4 第 19 點）。
2. 在 Console 操作：`APP.setStageFilterUI('officer')` 選身分 → `TOUR.openHome()` 看首頁 → `TOUR.openStop('group')` 開站。
3. 讀 `#explore-title`（站名）、`#explore-sub`（路線第幾站）、`#explore-body`（站卡內容）、`#tour-bottom-bar [data-tour-next]`（「下一站」或「逛完了」），確認文字和順序。
4. 手機：在同源頁面插一個 `390×844` 的 iframe（`transform: scale()` 縮小），確認 `scrollWidth - clientWidth` 是 0、`.float-top-bar` 高度 ≤ 44px。
5. 用 `performance.getEntriesByType('resource')` 確認沒有 200／206／304 以外的狀態碼；改過 `?v=` 的檔要看到新版號。
6. 站卡有改動時：確認「計畫表」「👇 看更多」預設收著；從查基金點一個收在看更多裡的關鍵字（例如「跨社」「保障期間」），要自動展開並捲到那句（`python tools/test_search_reveal.py`）；手機第一眼量起來不要比 4 個多太多畫面（`python tools/measure_first_view.py`，見 §4 第 20 點）。
7. 語音導覽有改動時（`python tools/test_voice_guide.py`，上線後加 `--prod`）：用 `--autoplay-policy=user-gesture-required` 開 Chromium，點「唸給我聽」要真的在播、按「下一站」要自動接著唸且上一站停掉、再按一下要停、自己按停後換站不自動唸、`visibilitychange`（模擬切到背景）要立刻停、靜音時按要跳提示、關抽屜要停；`vo_stop_*.mp3` 只在按下時才出現 200／206 請求。
8. 來福好友守門有改動時：`python tools/test_laifu_gate.py`（假 LINE 23 項）；上線後 `python tools/test_laifu_gate_prod.py`：無頭 Chrome 開正式站，關掉開場短片後狀態要是 `login`（不是 `error`）、畫面上的 QR 掃得出 `https://liff.line.me/2009715141-C0OePFPc`。注意：正式站測試前要先在首頁記下 `localStorage`（見 §4 第 19 點）。
9. 開場短片有換時：`python tools/test_intro_video.py`（11 項），上線後加 `--prod`；換影片前先照 §4 第 23 點逐格看過有沒有怪畫面。
10. 3D 模型或 `island3d.js` 有改動時：重跑 Blender 5.3 建置確認 `BUILD_OK` 且總檔 ≤ 1.5 MB、升版 `?v=`、`node --input-type=module --check` 無語法錯，截圖目視檢查桌機（白天／夕陽／夜景）與手機 `390×844` 無穿模（特別檢查松年湯屋、診所、老街與高架橋及北排正面取景），並重跑 `test_search_reveal.py`、`test_laifu_gate.py`、`test_voice_guide.py`、`test_share_cards.py`；上線後以 `curl.exe -sL`＋Python `hashlib` 核對正式站 `mutual_island.glb` SHA-256 與本機一致。

---

## 6. 未來可選擴充清單（已拆至 `.agents/rules/v16-tour-and-roadmap.md`）

已完成追蹤與待辦擴充項目（OG tags、`cu-portal-manager` 掛載、D1/Analytics、現場海報等）見 `.agents/rules/v16-tour-and-roadmap.md`。
