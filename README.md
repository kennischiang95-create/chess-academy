# 西洋棋學習室 Chess Academy

以原生 HTML、CSS、JavaScript 製作的繁體中文西洋棋教學與練習網站。目標是讓初學者先掌握棋子走法，再逐步建立座標、符號及棋譜閱讀能力。無需登入、後端或外部套件。

## 功能（v1.3.1）

- **走法教學**：六種棋子的獨立互動局面，另含王車易位、士兵升變、吃過路兵。可實際移動指定棋子、顯示合法位置及重置。
- **隨機走法測驗**：12 或 24 題，隨機產生棋子位置、障礙物、黑白方，找出指定棋子的全部合法目的地。可依棋種或走棋方篩選；支援按住滑鼠或手指滑過多格，每次滑動內同一格不重複計分。
- **座標辨識**：64 格不重複抽樣，每輪 20、32 或 64 題，支援白方、黑方與隨機視角；黑白方向使用不同底色、國王圖示與文字，切換時另有提醒。
- **棋子辨識**：每輪 12、24 或 48 題，六種棋子均衡隨機出題，選項洗牌。
- **棋譜教學**：棋子字母、SAN 符號、吃棋、將軍、將死、易位、升變、消歧義及回合編號，另有每輪 12 題的隨機中文解讀測驗。
- **棋譜實戰**：五套入門開局（義大利、西班牙、蘇格蘭、后翼棄兵、西西里防禦），共 83 個半回合，親自操作黑白雙方；含提示、悔棋、示範及棋譜紀錄。

## 專案結構

```text
index.html    網頁結構、教學介面、啟動備援
styles.css    響應式版面、棋盤及控制項樣式
app.js        隨機題庫、狀態管理、合法走棋、SAN 記譜與教學邏輯
.nojekyll     GitHub Pages 靜態發布標記
README.md     專案說明
TESTING.md    測試結果與限制
CHANGELOG.md  版本更新紀錄
```

## 本機使用

下載完整專案，保留檔案在同一資料夾，以支援 JavaScript 的瀏覽器開啟 `index.html`。iPhone 的檔案快速預覽可能不執行 JavaScript，建議使用下述網站發布方式。

## 發布至 GitHub Pages

1. 在 GitHub 建立新的 Public repository，例如 `chess-academy`。
2. 解壓縮專案 ZIP，將內部所有檔案上傳到 repository 根目錄（不是上傳 ZIP 或外層資料夾），提交到 `main`。
3. 到 Settings → Pages → Build and deployment，選擇 Deploy from a branch。
4. Branch 選 `main`，資料夾選 `/(root)`，按 Save。
5. 在 Pages 設定查看發布結果與實際網址。範例：`https://YOUR-USERNAME.github.io/chess-academy/`。
6. 用手機 Safari 或 Chrome 開啟網址，驗證五種模式。

更新時，在同一 repository 的 `main` 根目錄上傳新版同名檔案，填寫 Commit message，再 Commit changes。原始版本會留在 Git 歷史中。若 Pages 已設定從 `main` 的 `/(root)` 發布，成功提交後會自動重新部署，網址不變。查看 Actions 或 Settings → Pages 的發布狀態。若看到舊版，確認部署成功後重新整理頁面；本版 CSS 與 JS URL 帶版本參數以降低舊快取問題。建議每個穩定版本建立 GitHub Release（例如 `v1.3.1`），並維護 CHANGELOG.md。GitHub Free 的 Pages 可使用公開 repository。官方文件：https://docs.github.com/en/pages/quickstart

## 實作說明

- 使用 0x88 棋盤表示法與自訂合法走棋檢查，排除令己方國王被將軍的走法。
- 使用 SAN（Standard Algebraic Notation）記譜；開局棋譜逐步由合法走法引擎驗證。
- 隨機數優先取自 Web Crypto，無法使用時退回 Math.random；Fisher–Yates 洗牌。走法題是隨機生成的簡化教學局面，不是實際對局資料庫，允許不同輪次偶然出現相同題目。
- 走法測驗不考特殊走法；特殊規則在獨立教學示範中練習。
- 成績暫存於目前頁面，重新整理即重置。每個開局只有一條示範路線，不是完整開局庫，也沒有 AI 對弈功能。
- 此版本以學習基本走棋為目的，不是經完整認證的競賽棋局引擎。

## 版本

v1.3.1：調整學習順序，第 04 項為棋譜教學，第 05 項為棋譜實戰；保留所有原有功能。

v1.3：滑動選格、視角提示、棋譜符號教學與隨機解讀題；更新資產版本參數。詳見 CHANGELOG.md。

v1.2：基於原本 v1.1 訓練室，增加走法教學與隨機走法測驗，將原單檔拆為可維護的 HTML / CSS / JavaScript 專案。
