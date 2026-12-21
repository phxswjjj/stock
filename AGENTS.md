# 專案架構與開發指引

## 專案概覽

- 本專案是 Angular 14 單頁應用，使用 TypeScript、Angular Router、RxJS 與 PrimeNG 14。
- `src/main.ts` 依環境設定啟用 production mode，並啟動 `AppModule`。
- `src/app/app.component.html` 提供全站導覽列與路由出口；目前採傳統 NgModule 架構，功能模組在 `AppModule` 中直接載入。
- `src/environments/environment.ts` 與 `environment.prod.ts` 透過 `angular.json` 的 production file replacement 切換設定。`AppModule` 以 `EnvironmentToken` 注入環境設定，並設定 Google Analytics。

## 目錄與責任

```text
src/
  app/
    app.module.ts                 根模組、全站 providers 與功能模組組裝
    app-routing.module.ts         根路由（目前提供萬用 404 路由）
    app.component.*               根畫面與 router-outlet
    share/
      nav/                        依路由 metadata 建立 PrimeNG 導覽選單
      error/page404/              未匹配路由的 404 畫面
    query/
      query.module.ts             查詢功能模組
      query-routing.module.ts     查詢功能子路由
      tw-stock/                   台股查詢頁
    portfolio/
      portfolio.module.ts         投資組合功能模組
      portfolio-routing.module.ts 投資組合路由
      portfolio.ts                Portfolio model
      home/                       投資組合列表與項目元件
      summary/                    持倉摘要元件及 Item models
    calculator/
      calculator.module.ts        計算工具功能模組
      calculator-routing.module.ts 計算工具路由
      ddm/                        DDM 計算器頁
  environments/                   開發與 production 環境設定
  styles.css                      全域樣式
```

Angular CLI 設定、TypeScript 設定與 Karma 設定分別位於 `angular.json`、`tsconfig*.json` 與 `karma.conf.js`。依賴及 npm scripts 定義在 `package.json`。

## 模組與路由

- `AppModule` 宣告 `AppComponent`、`NavComponent`、`Page404Component`，並載入 `QueryModule`、`PortfolioModule`、`CalculatorModule`。
- 各功能模組以 `RouterModule.forChild()` 設定自己的路由；新增功能頁時，將頁面宣告放在對應功能模組，路由放在其 `*-routing.module.ts`。
- 目前路徑：`/tw`（台股）、`/portfolio`（投資組合）、`/calc/ddm`（DDM）。根路由以 `**` 顯示 404。
- 導覽列讀取路由 `data.display` 作為標籤；`data.sort` 控制排序；`data.isDir: true` 表示只含子項目的選單群組。新增需出現在導覽列的路由時，請補齊相應 metadata。

## 資料與 UI 現況

- `Portfolio` model 位於 `src/app/portfolio/portfolio.ts`；投資標的 `Item`、`TWSEItem`、`OTCItem`、`ETFItem` 與漲跌格式化邏輯位於 `src/app/portfolio/summary/item.ts`。
- `HomeComponent` 與 `SummaryComponent` 目前在元件初始化時建立示範資料。台股查詢與 DDM 元件目前是頁面骨架。
- 目前未見 API service、後端整合或資料持久化層。新增外部資料存取時，應建立可注入的 service，避免把傳輸邏輯放在 template 或展示元件中。
- 共用導覽與 404 元件放在 `src/app/share/`；全域樣式放 `src/styles.css`，元件專屬樣式留在各元件 CSS。
- 各元件使用分離的 `.ts`、`.html`、`.css` 檔案；既有元件與 model 的 Jasmine spec 與被測檔案同資料夾。

## 開發命令

- `npm start`：啟動 Angular 開發伺服器（預設 `http://localhost:4200/`）。
- `npm run build`：執行 Angular production build，輸出至 `dist/stock`。
- `npm run watch`：以 development 設定持續建置。
- `npm test`：透過 Karma 執行單元測試。

PrimeNG 主題、PrimeNG 樣式與 PrimeIcons 在 `angular.json` 的 build styles 中載入。部署 target 使用 `angular-cli-ghpages`，base href 設為 `/stock/`。

## 修改注意事項

- TypeScript 與 Angular template 均啟用 strict 檢查；新增輸入、model 或路由資料時維持明確型別。
- 修改路由時同時檢查頁面路徑與導覽列 metadata，並保留最後由根路由處理的萬用 404 行為。
- 開發與 production Analytics ID 分別設定於對應 environment 檔案；勿將其他環境專屬設定放入元件。
