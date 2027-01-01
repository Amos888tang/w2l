# w2l — 幾點出發比較不會塞車（智慧出發時間建議 App）

線上網址：**https://amos888tang.github.io/w2l/**

一個直接發佈於 GitHub Pages 的純靜態網頁 App。  
輸入出發地、目的地、交通工具與預計出發時間後，App 會主動查詢多個出發時段的預估車程，繪製長條比較圖，並自動計算出最不塞車又能早到的建議出發時間。

## 主要功能

- **多時段主動查詢**：可設定以預計出發時間「前後展開」、「往後展開」或「自訂起始時間」，一次比對 5 個或 7 個時段（間隔 15 / 30 / 60 分鐘）。
- **我的常用地點 ＋ Google Maps 收藏匯入**：
  - 支援設定「住家」「公司」，在出發地／目的地欄位下方一鍵帶入。
  - 支援一次匯入多個 **Google Takeout** 匯出的 Google Maps 收藏檔（`我的最愛.csv`、`想去的地方.csv`、`Saved Places.json` / `.geojson`），點擊輸入框即可即時搜尋帶入，並自動使用精準經緯度算路。
  - 支援直接貼上 Google Maps 網址新增常用地點，並提供 JSON 備份匯出／還原。
- **多交通工具切換**：支援開車、機車、大眾運輸、單車與步行。
- **智慧建議演算法**：不只挑最短車程，也會判斷「早出發、車程只多 1～3 分鐘卻能早到很多分鐘」的甜蜜點（例如比 19:00 出發只多 2 分鐘，卻能早 28 分鐘到）。
- **定時主動重查**：可開啟每 5 / 10 / 15 分鐘自動重查最新路況，含倒數計時與暫停控制。
- **純靜態零後端**：支援透過 `config.js` 設定網域鎖定的預設金鑰（讓使用者打開網頁免填金鑰），或由個人保存在瀏覽器 `localStorage`。

---

## 為什麼 GitHub Pages 要用 API Key，而不是 Claude 的 MCP Client Secret？

你在貼文中看到的設定：
- 開啟 `Maps Experience agent tools`
- 貼上 `https://mapstools.googleapis.com/mcp`
- 輸入 OAuth `Client ID` 與 `Client secret`

這是 **MCP（Model Context Protocol）伺服器端整合**，由 Claude 的後端伺服器幫你安全保管 `Client secret` 並呼叫 Google MCP。  
因為 **GitHub Pages (`github.io`) 是純靜態前端網站**，若把 `Client secret` 寫在網頁上會直接外洩，且瀏覽器也會被 CORS 擋下。  
因此發佈在 `github.io` 上最安全、免架設後端的官方做法，是直接使用 **Google Maps JavaScript API + Routes API**，並為 API Key 加上 **HTTP 參照網址限制**。

---

## 步驟一：在 Google Cloud 建立安全的網頁版 API Key

1. 前往 [Google Cloud Console](https://console.cloud.google.com/) 並選擇你的專案。
2. 到 **API 和服務 → 程式庫**，啟用以下 API：
   - **Maps JavaScript API**（必開）
   - **Routes API**（必開，支援開車／機車即時與預測路況、大眾運輸班次）
   - **Places API**（選開，啟用後輸入起終點會有地址自動補全）
3. 到 **API 和服務 → 憑證 → 建立憑證 → API 金鑰**。
4. 點進該 API 金鑰，設定安全限制：
   - **應用程式限制** 選 **網站**，新增：
     - `https://<你的GitHub帳號>.github.io/*`
     - `http://localhost:*/*`（本機測試用）
   - **API 限制** 選 **限制金鑰**，僅勾選上面啟用的 2～3 個 API。
5. 打開本 App 右上角的 **「連接 Google Maps」**，貼上你的 API Key 並儲存即可開始查即時路況。

---

## 步驟二：發佈到 GitHub Pages (`https://amos888tang.github.io/w2l/`)

1. 建立公開 Repository `w2l` 並推送：

```bash
git init
git add .
git commit -m "Initial commit: w2l smart departure time app"
git branch -M main
git remote add origin https://github.com/Amos888tang/w2l.git
git push -u origin main
```

2. 打開 GitHub Repository 的 **Settings → Pages**：
   - **Source** 選擇 **Deploy from a branch**
   - **Branch** 選擇 **main**、資料夾選 **/ (root)**，按 **Save**。
3. 等待約 1 分鐘，即可在 `https://amos888tang.github.io/w2l/` 開啟你的 App！
