---
trigger: model_decision
description: "排查或修改《儲互社互助島》音訊/LINE WebView、戰績卡 Canvas、3D 效能、舊 iOS 相容、返回鍵、題庫算式校正或 Wrangler/Cloudflare 部署與正式站誤報時載入（歷史踩坑 #1–19）。"
---

## 4A. 歷史踩坑與已修復紀錄（#1–19，切勿重犯）

1. **禁止盲目 `HEAD` 探測不存在素材**：統一讀取單一 `assets/manifest.json` 搭配內嵌 SVG favicon，保持 Console 零 404。
2. **禁止在 Three.js / DOM 唯讀屬性上使用 `Object.assign`**：`Mesh.position` 用 `.position.set(x, y, z)`；`HTMLAudioElement` 自訂追蹤改存於 `audio._trackUrl`。
3. **日夜配樂快速切換殭屍重疊音軌**：`js/core/sound.js` 採 `fadingOutAudios` ＋ `flushFadingAudios()` 徹底清除。
4. **影片與 BGM 打架**：`js/app.js` 統一走 `closeIntroVideo()` 整合 `SOUND.pauseBgmForVideo()` / `SOUND.resumeBgmAfterVideo()`。
5. **LINE 內建瀏覽器跳出頁面後背景音樂續播（v15 已修）**：先前只在備援合成器檢查 `document.hidden`，導致從 LINE 點返回或切聊天室後 `HTMLAudioElement` 仍在背景播音樂 → 已於 `sound.js` v15 補齊 `visibilitychange`、`pagehide`、`beforeunload`、`blur`、`focus`、`pageshow` 六重監聽，離頁立即暫停／釋放 BGM、語音、影片與 `AudioContext`，切回前景時自動平滑淡入恢復。
6. **LINE 內建瀏覽器無法下載或長按 `<canvas>` 戰績卡（v15 已修）**：`share_card.js` 已將 Canvas 即時鏡像輸出至實體 `<img id="share-card-img">`，並保留 Web Share API 一鍵分享，讓長輩在 LINE 裡直接長按圖片即可儲存相簿或轉傳群組。
7. **長輩容易受倒數計時、首屏按鈕過載與難度誤觸勸退（v14–v15 已修）**：
   - 手機首屏頂部濃縮為 1 排（37px），底部移除易截斷的生命週期橫條（收進 `☀️ 島景` 2 欄面板），難度切換移入 5 大攤位頁。
   - 輕鬆版全面改為「不限時、4–5 題、每題附免費『💡 問小管家』白話提示、第 4 攤精簡 5 核心站＋2 格儀表板」，答題中切換難度必彈確認保護。
8. **3D 海面每幀 CPU 2,401 頂點迴圈造成低階手機發熱掉幀（v14 已修）**：已改用 `MeshStandardMaterial.onBeforeCompile` GPU 頂點著色器波浪，且手機版陰影貼圖自動降至 `1024×1024`。
9. **媠聲新錄台語原始音量偏小且連答易聽膩（v14 已修）**：媠聲原始輸出約 `-28`～`-30 dBFS`，每次新錄後**必須**用 `ffmpeg` 標準化至約 `-18.5 dBFS`；並透過 `SOUND.playReaction()` 依連擊與冷卻時間輪播多口氣語音。
10. **配樂來源決策**：淘汰 Colab `musicgen-small`，正式配樂採用 Google Flow Music（Lyria 3.5）純演奏曲。
11. **靜態路由 `not_found_handling`**：`wrangler.jsonc` 維持 `"not_found_handling": "none"`，確保 `.assetsignore` 隔離路徑正確回傳 `404`。
12. **`file://` 雙擊相容**：保留 `start_game.bat`（起 `127.0.0.1:8765`）與 2D 離線降級介面（v16 起列 8 站＋導覽首頁＋挑戰區）。
13. **舊 iPhone 沒有 `ctx.roundRect`（v16 已修）**：iOS 16 以前的 Safari 沒有這個 Canvas 指令，名牌一畫就丟錯，整座 3D 島載不出來 → 一律用 `roundRectPath()`（`share_card.js` 也是自己畫的 `drawRoundRect`）。
14. **手機返回鍵直接離站（v16 已修）**：原本沒有任何 history 處理 → 抽屜／彈窗打開時 `pushState`，返回鍵依序關彈窗 → 抽屜；畫面按鈕關掉最後一層時 `history.back()` 並忽略下一次 popstate。開場短片不納入（自動開啟、沒有使用者手勢）。
15. **用 Chrome 擴充功能測 3D 會誤判鏡頭**：背景視窗的 `requestAnimationFrame` 被降到約 1.5 fps，鏡頭飛行與畫面偏移要十幾秒才到位；截圖前多等、或用 `performance` 量 fps，不要以為鏡頭算錯。另外 Chrome 視窗縮不到 390px 寬時，用同源頁面內嵌 `390×844` iframe（`transform: scale()`）模擬手機。使用者這台電腦的 Chrome 可視區只有約 1280×495（螢幕放大顯示），`resize_window` 也放不大：操作網頁時截圖用 `scale` 0.6 看全貌，小按鈕先用 `zoom` 看清楚再點。
16. **半高抽屜蓋住島景彈窗（v16 已修）**：`.float-top-bar` 自成堆疊層（z-index 20），彈窗再高也會在抽屜（40）下面 → 彈窗打開時頂部列加 `.popover-open`（z-index 50）。
17. **有聲自動播放會被擋**：手機、LINE、首次造訪的 Chrome 都不准未互動就出聲 → 先試有聲、失敗改靜音＋大顆開聲音鈕；靜音播完要 `SOUND.releaseVideoHold()`，不然背景音樂永遠不會開始。Chrome 一旦在該網站被點過，之後就會放行有聲播放，測「被擋」情境要換一個沒點過的網址（例如 `localhost` 對 `127.0.0.1`）。
18. **既有資料的錯漏（v16 盤點，2026-11-22 已修正）**：
    - 第 4 攤 lifeStages 理賠金額亂寫：「疾病住院 1,000×8 天守住 20,000 元」（實為 8,000）、「手術 6 萬＋2,000×5 天守住 26,000 元」（實為 7 萬）、重大疾病寫「一次給付 15 萬」卻只守住 25,000／45,000、幹部 A2 算成 24,000（實為 20,000）、松年實支實付超過每一事故 1 萬上限等 → 全部改成照簡章算，**算式寫進 hitText，`shieldGain` 等於算出來的給付**（重大疾病 15 萬就是 150000）。
    - 第 4 攤原本寫「住院日額＋實支實付一起領」：當時簡章查不到能不能併領 → 改成不把兩項寫在同一次事故的情境。2026-11-23 督導確認可以一起領（見 §0 第 2 點），現有題目不用改回；之後新出的題目可以寫兩項一起領。
    - 第 4 攤一次存 4,000～9,000 元股金沒套用「每月最多算 3,000 元」→ 選項改成「分月存」。
    - 第 2 攤 cl7、cl9 年齡前後矛盾（71 歲／剛滿 70 歲、46 歲／剛滿 45 足歲）→ 統一。
    - 第 3 攤：`game3_detective.js` 動態題沒洗牌就取前幾題，LS 退股題永遠不會出現 → 先洗牌；LS 動態題補存金額不可等於退股金額（否則兩個錯誤選項金額重複）。
    - 第 5 攤：簡章只寫「每月 25 日前」，沒寫 25 日當天算不算 → 不寫「(含)」，動態題不出 25 日。
    - `funds_data.js` 幹部 A1 漏「意外傷害住院手術津貼 2,500 元」→ 已補。
    - 驗算方式：用 Node 載入 `game_content.js`，自動驗算第 4 攤每個「a×b＝c」「共 N 元」與 `shieldGain`，並把動態題各跑 2,000 次檢查有沒有重複選項。
19. **部署與正式站測試的三個誤報**：
    - `wrangler whoami`／`deploy` 出現 `Not logged in`，但前面有 `UND_ERR_CONNECT_TIMEOUT`：是換新登入憑證時連 Cloudflare 太慢（這台電腦連線常要 4～9 秒，wrangler 10 秒就放棄），**重試一次通常就好**，不一定要重新 `wrangler login`。
    - `wrangler deploy --dry-run` 顯示「Read 328 files」：這個數字把 `.git` 內部檔案和資料夾都算進去，不是上傳數，而且會隨 `.git` 變大（2026-11-23 已是 385）；要確認排除清單，用 `WRANGLER_LOG=debug wrangler deploy --dry-run` 看「Ignoring asset」行。網站實際約 50 個檔，每次部署只上傳有改過的檔。
    - 正式站的 404 是空白頁，Chrome 把它當錯誤頁、不能讀 `localStorage`；要在正式站測試又不弄亂使用者的瀏覽紀錄，就在首頁一載入先記下 `cu_mutual_carnival_v1`，測完寫回（`storage.js` 只在操作時存檔，不會在關頁時覆蓋）。
    - 用 `curl -H "Range: bytes=0-99"` 抓正式站的音檔、影片，回的是 200 整檔而不是 206（以前上線的配樂、開場短片也一樣），但 Chrome 在正式站播放、跳到結尾時有拿到 206，13 項語音測試都過；不要只憑 curl 判斷手機不能播。正式站測「播完」那一項要等音檔長度讀到（`isFinite(duration)`）再跳到結尾，不然會報 `non-finite`。
