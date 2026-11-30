---
trigger: model_decision
description: "修改或測試《儲互社互助島》站卡排版、Gemini 語音導覽與 ASR 反查、來福好友 LIFF 守門、Google Flow 開場短片、或 Blender 5.3 + Three.js 3D 島建置與效能時載入（歷史踩坑 #20–24）。"
---

## 4B. 歷史踩坑與已修復紀錄（#20–24，切勿重犯）

20. **站卡排版的兩個坑（2026-11-23）**：
    - `<p>` 裡不能放 `<ul>`：瀏覽器會自動把 `<p>` 斷開，排版亂掉 → 一句話、狀況劇的句子改用 `<div>`（`.tour-oneliner`、`.tour-story-line`、`.tour-story-tip`），`fmt()` 產生的小條列才放得進去。
    - 查基金點進站卡的標黃（`.tour-hit`）2.6 秒後會自己消失：測試要「一出現就等捲動做完（約 1 秒）再檢查」，等 2 秒以上會誤判成沒標黃（2026-11-23 踩過，`tools/test_search_reveal.py` 已改）。開場短片也可能在測試按「立即登島」前剛好播完，要用程式判斷短片還開著才按（`tools/testkit.py` 的 `enter_island`）。
    - 文字多不多要用手機尺寸實測，不要只算字數（`tools/measure_first_view.py`）：本機 Python 已裝 Playwright（含 Chromium），開 `390×844`、`is_mobile`，`TOUR.openStop(id)` 後替 `#side-drawer` 加 `tour-sheet-full`，量 `#explore-body` 的 `scrollHeight ÷ clientHeight` 就是要滑幾個畫面。用全新瀏覽設定檔，不會動到使用者的 `localStorage`。
21. **語音導覽怎麼確認唸對（AI 聽不到聲音）（2026-11-23）**：
    - 用語音轉文字反查（`tools/check_voice_asr.py`）：本機 `%USERPROFILE%\.cache\huggingface\hub` 已有 faster-whisper 模型（`mobiuslabsgmbh/faster-whisper-large-v3-turbo`），在暫存資料夾開一個 venv 裝 `faster-whisper`，設 `HF_HUB_OFFLINE=1` 就不用再下載。faster-whisper 1.2.1 配新版 PyAV 會出現 `metadata_errors` 錯誤 → 先用 ffmpeg 解成 16kHz 單聲道 PCM（`-f f32le`）再丟給模型。
    - 整段轉文字常會漏掉一兩句，看起來像語音少唸；把可疑的那幾秒切出來（`ffmpeg -ss … -to …`）單獨再轉一次才準。同音字（身故→申僱、核保→和保、給付→幾副）是轉文字的問題，不是唸錯。
    - 已知要避開的寫法：「簡稱 LP」的「簡」兩次都聽不到 → 改「也就是 LP」；「0%」改說「就沒有加值了」。
    - Edge-TTS 的台灣男聲 `zh-TW-YunJheNeural` 還列在清單上，但 2026-11-23 實測已經叫不出聲音（`NoAudioReceived`）；能用的台灣聲音只剩曉臻 `zh-TW-HsiaoChenNeural`、曉雨 `zh-TW-HsiaoYuNeural`（都是女聲、標準台灣華語）。`generate_audio_local.py` 裡用雲哲的 3 句如果要重做會失敗。
    - 播放中的「停止」圖示不要用 ⏹ 這類符號（有些手機不當彩色 emoji，白底上看不見）→ 用 SVG 線條圖示。
    - **「台灣腔」要用 Gemini，不要用 Edge**：微軟的台灣華語聲音（曉臻、曉雨）是標準播報腔，Google Cloud TTS 傳統聲音的台灣華語也只有舊款 Standard、WaveNet（Chirp 3 HD 沒有台灣）。Gemini 語音可以用提示詞交代口音和口氣。
    - Gemini 是生成式的：同一段稿每次念法略不同，偶爾漏字或把語尾「了喔」念成「囉」。工具內建 Gemini 聽寫核對數字；換聲音或整批重錄後，再用上面的 faster-whisper 獨立核對一次（兩個模型都說數字在，才算念對）。
    - 金鑰：使用者的 Gemini 語音金鑰在本機另一個專案 `..\專職研習\.env` 的 `GOOGLE_TTS_API_KEY`，專案代號在同一個資料夾 `build_voice_clips.py` 的 `PROJECT`。不要複製進這個 repo（公開）；`.gitignore`、`.assetsignore` 已排除 `.env`。跨專案拿金鑰來用會被 Claude Code 權限系統擋下，要使用者明確同意。
    - 2026-11-23 核對 Gemini 版時的誤報：faster-whisper 在 3 號站結尾多寫了一串外文亂碼、4 號站結尾寫成「好嗎」，用 `word_timestamps=True` 查，最後一個字後面都只剩 0.3～0.5 秒，是轉文字的幻覺，不是語音多出雜音。兩個聽寫程式意見不一樣的地方（D 計畫聽成「第一計畫」、聲明書聽成「宣告書」、通過聽成「透過」、8 號站多了「我也」），切成幾秒的小段請使用者用耳朵確認。
    - 做比較試聽：同一段稿、各家聲音都錄一次，平均音量拉成一樣（`volumedetect` 調到 -19 dB），做成一頁 HTML 放暫存資料夾給使用者聽；不要只用文字描述讓使用者選。
22. **來福好友守門（LINE LIFF）怎麼改、怎麼測（2026-11-23）**：
    - 新開或修改 LIFF 入口要登入 LINE Developers（使用者的 LINE 帳號），密碼只能使用者自己打；2026-11-23 是使用者在自己的 Chrome 登入後，由 Claude 用 Chrome 擴充功能照選罷法的設定新增。
    - QR code 用 Python `segno` 產生內嵌 SVG：`segno.make(網址, micro=False, error='Q', boost_error=True).svg_inline(border=2, scale=1, omitsize=True, svgclass='laifu-qr', lineclass='qrline', light='#fff', dark='#000')`（用這組參數重產選罷法的加好友 QR 會一字不差）。換了 LIFF 入口要重產 `QR_ISLAND`，並在瀏覽器裡把畫面上的 QR 截圖、用 OpenCV `QRCodeDetector` 實際掃一次，確認掃出來是對的網址。
    - 本機測試（`tools/test_laifu_gate.py`）：Playwright 用 `add_init_script` 先放 `window.__LAIFU_TEST`（假的 `init／isLoggedIn／getFriendship／login`），換 User-Agent 測「手機 LINE（UA 有 ` Line/`）」「手機其他瀏覽器」「電腦」三種；2026-11-23 共 23 項（含 QR 實掃、手機版面、去加好友回來自動放行、LINE 查不了要放行、從登入回來不播短片、本機不載 LINE 程式、Console 0 錯誤）。
    - 正式站測試：無頭 Chrome 沒登入 LINE，真的 LINE 程式初始化成功時狀態會是 `login`（擋下、顯示 QR）；如果是 `error`，代表 LIFF ID 或 Endpoint 設錯（使用者看不出來，因為查不了會放行），要回 LINE Developers 查。
23. **AI 生成短片的怪畫面（2026-11-24）**：
    - 使用者發現開場短片最後「高鐵一台拆成兩台」：Veo 原片在 5.1 秒左右，迎面開來的列車中段長出第二個車頭，前半段繼續開出畫面、後半段變成另一台車。5.0 秒以前只有一台車、正常。
    - 處理經過：先剪到 5.0 秒當備案；使用者決定用 Google Flow 重新生成，由 Claude 用 Chrome 擴充功能在使用者的 Flow 帳號操作。第二版提示詞（`tools/google_flow_prompts.md`）生成 4 支：`Veo 3.1 - Lite` 2 支（每支 10 點）、`Omni 1.2 Flash` 720p 8 秒 2 支（每支 24 點），共 68 點。逐格檢查：Omni 兩支的列車都是 3 節、從頭到尾同一台；Lite 一支列車很長但沒分裂（畫面裡有兩座摩天輪），另一支列車開著開著從 4 節變 6 節（淘汰）。做比較頁給使用者看，使用者選 Omni 第 1 支（圓形小島遠景、鏡頭慢慢推近，莫蘭迪色低面數山丘，跟網站 3D 島最搭）。
    - 換進網站前的處理：`ffmpeg -i Flow原檔 -map 0:v:0 -map 0:a:0 -c:v copy -af "volume=4.1dB" -c:a aac -b:a 160k -ar 48000 -ac 2 -movflags +faststart 新檔`。畫面不重新壓縮（跟原檔逐格比 PSNR 無限大＝完全相同）；聲音調大 4.1 dB，平均 -21.7 dB、最大 -4.0 dB，跟舊開場一樣（背景音樂平均 -19.3 dB）；Flow 下載的檔案夾了約 1 MB 的 `free` 空白填充，重新包裝後 3.03 MB → 1.97 MB。聲音是音樂盒旋律＋海浪，頻譜上看不到人聲（沒用耳朵聽過）。
    - 沒採用的剪短做法（備案）：`ffmpeg -i 原片 -t 5.0 -c:v libx264 -preset slow -crf 20 -profile:v high -pix_fmt yuv420p -af "afade=t=out:st=4.4:d=0.6" -c:a aac -b:a 160k -ar 48000 -ac 2 -movflags +faststart 新檔`（跟原片前 5 秒比 SSIM 0.994，結尾聲音淡出避免爆音）。舊片留在 Git 歷史裡（`git log -- assets/videos/intro_carnival.mp4` 找得到）。
    - Google Flow 操作（2026-11-24）：網址已改成 `https://flow.google.com/`，要用使用者的個人 Google 帳號（網址 `/u/1/`；Chrome 的預設帳號進不去 Flow）。舊片在專案「11月 22 - 00:12」。生成設定在輸入框右邊的小方塊：圖片／影片、影格／素材、16:9、模型、解析度、長度、x1～x4，下方會顯示要用幾點；剩餘點數在右上角頭像。每組結果右邊的「批次下載」會存成 `下載 (N).zip` 到使用者的「下載」資料夾。`Veo 3.1 - Fast`、`Veo 3.1 - Quality`、`Omni 1.1 Flash` 會在 2026-12-05 停用。Chrome 沒開時擴充功能連不上（`list_connected_browsers` 回空的），用 PowerShell 開 `C:\Program Files\Google\Chrome\Application\chrome.exe`、等幾秒就連得上。下載的 zip 解壓到暫存資料夾裡各自的新資料夾；Omni 的檔名含「…」，在 Git Bash 跑 ffmpeg 前先複製成英數檔名。
    - AI 看不到影片：用 ffmpeg 每 0.5 秒擷取一格拼成一張圖（`fps=2,scale=480:-1,drawtext=…%{pts\:hms}…,tile=4x4`），列車那一帶再用 `crop` 放大、每 0.25 秒一格看，可疑的地方用 `select='between(t\,起\,迄)'` 逐格看。換新影片時整支都要這樣看過一次；列車要比對車頭、車尾位置，才看得出「越開越長」這種慢慢變的怪畫面。
    - Flow 下載的原檔內嵌 Google 的 C2PA 內容憑證（`uuid` 區塊，標示是 AI 生成）；剪輯或重新包裝後憑證本來就會失效，ffmpeg 也不會帶過去，這是正常的。
    - 測試：`python tools/test_intro_video.py`（上線後加 `--prod`）檢查網址是新的 `?v=`、長度合理、有聲（桌機）和被擋改靜音（手機）兩種情境播完都會自己關掉進島、Console 0 錯誤；`tools/test_laifu_gate.py` 23 項照樣要過（短片關掉才檢查好友）。上線後再用 `curl` 抓正式站短片算 SHA-256，要跟本機檔案一樣。桌機尺寸不要在播放中截 3D 畫面的圖：無頭瀏覽器用軟體算圖，截一張要十幾秒，測試計時會變成「影片播了 17 秒」的假警報（影片本身 7.8 秒就播完）。
24. **Blender 5.3 + Three.js 混合升級的建置與避坑紀錄（2026-11-29）**：
    - **本機自動重建指令**：本機已裝 Blender 5.3（`C:\Program Files\Blender Foundation\Blender 5.3\blender.exe`），背景重產 `assets/models/mutual_island.glb` 指令為：`& "C:\Program Files\Blender Foundation\Blender 5.3\blender.exe" --background --factory-startup --python tools\build_blender_island.py`（同時載入 `tools/blender_island_stage2.py`，免開 Blender 視窗，約 15 秒產完並自檢所有節點、Draco 與 `COLOR_0`）。體積上限控制在 **≤ 1.5 MB**（目前 505.1 KB、36,808 三角面）；改完記得同步把 `js/core/assets_manifest.js` 裡的 `mutual_island.glb?v=` 加 1。
    - **Blender 5.3 glTF 匯出與命名契約**：座標轉換為 Blender `(X, Y, Z)` → Three.js `(X, Z, -Y)`（正面朝鏡頭為 Blender `-Y`）；頂點色參數必須用 `export_vertex_color='ACTIVE'`（非舊版 `export_colors`），以 `BVHTree` 計算牆角陰影（頂點 AO）寫入 `Col` 匯出成 `COLOR_0`。發光材質須以 `Mat_Window`／`Mat_Lantern` 開頭、夜景光暈位置放 `glow_*` 空節點，Three.js 載入時會自動接上 24H 日夜點燈與柔光暈；`Material.use_nodes` 在 5.3 有 6.0 棄用警告但不影響結果。
    - **Three.js `0.160.0` 三個效能與相容地雷**：
      - ① `0.160.0` **沒有** `scene.environmentIntensity`（r163 才新增），且**不可**設全域 `scene.environment`（會讓滿版海面與遠山每像素都做 PMREM 環境貼圖採樣，手機掉幀且無頭瀏覽器拖慢到讓 `test_search_reveal.py` 超時）→ 改採選擇性 `m.envMap = envTexture`，只套在 GLB 精雕建築與金屬材質，並在 `setTimeOfDay()` 隨 `nightFactor` 調整 `envMapIntensity`。
      - ② 海面著色器**不可**在片元著色器裡跑 25 座島嶼距離 `for` 迴圈（每像素 25 次開根號會卡死中低階手機與軟體算圖）→ 改於 `init3D()` 預計算一張 `128×128` 岸線距離 `DataTexture`，片元著色器每像素只查 1 次貼圖。
      - ③ `GLTFLoader`、`DRACOLoader`（`setWorkerLimit(1)`）、`RoomEnvironment` 改在開場短片關掉後**動態 `import()`**，不跟片頭搶頻寬與 CPU；`animate()` 透過 `isCanvasOccluded()` 在全螢幕遮罩（來福守門、開場短片、圖鑑、護照、路線卡、結算、手機全螢幕抽屜）開啟時暫停 `renderer.render()` 省電。
      - ④ 微縮樹與路燈用 `InstancedMesh` 且樹面數壓低（`u=7,v=5` / `u=6,v=4`），遠山樹、路燈、小配件、遠距離島與窗／燈材質關閉 `castShadow`；手機 `pixelRatio` 上限設 `1.5`（桌機 `2`）。
    - **高架橋避讓、列車朝向與北排鏡頭**：
      - 高鐵 700T 行駛朝向一律用 `hsrCurve.getTangentAt(u)`（`lookAt(pos + tan)`），不可讓加了 `offsetY` 的車體 `lookAt` 沒加高度的 `pAhead`（會整台斜翹約 19°）；高架橋寬度維持 `0.62`，高鐵走內側（`-0.12`）、迷你巴士走外側（`+0.19`）才不會重疊穿模。
      - `senior`（松年湯屋）、`game2`（互助配對診所）、`scenic_oldtown`（文化街區）上方有高架橋經過，建築須避開橋下區域，確保選中格子抬升 `+0.32` 時仍零穿模。
      - 北排地標（`officer`、`ci`、`game4`、`cancer`、`scenic_park`）在 `flyToEntry()` 中強制 `dir.z >= 0.55` 維持正面取景，避免鏡頭退進北方山坡裡。
    - **正式站 GLB 驗收提醒**：Cloudflare 會擋 Python `urllib` 預設 UA（403），且本機 PowerShell 可能未載入 `Get-FileHash` → 下載正式站檔一律用 `curl.exe -sL`，再用 Python `hashlib.sha256` 比對本機與正式站檔案一致。無頭瀏覽器跑 `test_intro_video.py` 手機段時，播放中截圖仍可能因軟體算圖卡十幾秒而出現假警報（實際影片在 8.04 秒準時播完）。

---
