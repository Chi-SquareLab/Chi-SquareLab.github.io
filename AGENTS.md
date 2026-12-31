# 研究章程：Tabula

狀態：探索性教學與前端實作。更新日期：2026-12-03。此站介紹研究方向；團隊名稱已確認為 Chi-SquareLab（<https://github.com/Chi-SquareLab>），具名學術成果與可引用來源仍待提供。

## 1. 問題與範圍

**observed**：委託指定 domain-specific tabular foundation models、statistical tasks、scientific tasks 三個方向。交付物是英文 Tutorials 網站。起始工作目錄為空，唯一設計參考為委託附上的介面截圖。

**planned**：面對新的表格資料來源、需要量化預測不確定性或需要外推到新實驗批次時，讀者能否從網站入口找到與問題相符的設計，並識別要保留的測試資料？分析單位是一位首次到訪的讀者對一道情境題的作答。這是教學可用性問題；此站沒有提出團隊模型優於其他模型的主張。

## 2. 假設與其他解釋

**planned H1**：三個以任務命名、配有示意圖的入口可改善讀者首次選對教學的比例，相較於只有文章標題的清單。**planned H0**：首次命中比例相同。讀者原有的統計知識及任務措辭也可能解釋差異。尚無讀者測試結果。

## 3. 觀測與分析約定

**planned**：為每個方向撰寫一題，以不照抄標題的文字描述決策情境。記錄首選、對資料切分理由的回答，以及未完成的作答。比較兩種入口的首選正確率差；分開報告三題與讀者經驗。不將點擊當作理解的充分證據。

## 4. 材料與溯源

- **observed**：委託提供的截圖展示多視窗深色介面；採用委託文字指定的淺色文件版面。本站品牌為設計識別，並未聲稱任何機構背書。
- **observed**：委託確認團隊名稱為 Chi-SquareLab，對外組織頁為 <https://github.com/Chi-SquareLab>；首頁以此名義呈現，不設社群 CTA。
- **observed**：`src/data/notebook-articles.ts` 保留帶種子的合成資料、切分邏輯、評估方法及外部來源。其中的 Quickstart 使用 scikit-learn 提供的 Iris 資料。圖為向量示意，不呈現實測結果。
- **unknown**：團隊正式論文、程式庫、資料版本及其授權。在取得可核對的來源前，例題只能以示範教學的形式發佈，首頁研究動態維持空陣列的預留預覽。

## 5. 最小判別實驗

**planned**：對首次讀者隨機分配本站入口或相同內容的純標題清單，各做一題，題目在組間平衡。先用小規模走查辨認歧義；正式比較前固定樣本數、主要指標、實質效果門檻、遺漏處理及停止條件。若分組差異不明確，記錄不確定性與錯選原因。不得以介面測試推論模型效能。

## 6. 網站開發規格與執行方式

### 6.1 正式網站規格（planned：已確定的開發需求）

**技術棧**：採用 Astro + Starlight 建置文件站，以 MDX 撰寫教學、TypeScript 開發前端邏輯、Tailwind CSS 管理樣式。使用 React 開發互動元件、GSAP 製作動效、D3.js 繪製科學視覺化、KaTeX 排版數學公式，並以 Expressive Code 提供程式碼高亮。

**設計方向**：融合 PyTorch Tutorials 的科研嚴謹性、TensorFlow Tutorials 的資訊架構、Distill.pub 的科學視覺化，以及 Linear、Vercel 的前端工藝。維持清楚的導覽、易讀的技術文件與學術專業性，並在此前提下最大化視覺精緻度、互動體驗與動效表現。網站保留獨立品牌識別。

**執行與部署**：網站採純靜態建置，所有執行期功能均在瀏覽器端完成，無需任何後端服務。透過 GitHub Actions 建置靜態產物並部署至 GitHub Pages。

### 6.2 現行 Astro 示範站（observed）

**預覽與部署**：使用 Node.js 22.23.4 以上版本，從根目錄執行 `npm ci`、`npm run dev`。`npm run build` 檢查產品資料並產生 `dist/`，`npm run preview` 可檢查成品與搜尋。Pages 工作流程只發布 `dist/`，首次切換需在儲存庫 Pages 設定選 GitHub Actions。

**內容維護**：首頁 `/` 由 `src/pages/index.astro` 組成。`src/components/welcome/` 負責首屏版面與動畫圖、新聞列表與封面、使命及團隊區塊。`TeamSection.astro` 在 Research Vision 後方顯示團隊名單（`/#team`）。名單及所屬機構由委託提供，維護於 `src/data/team.ts`；名單依姓氏排序，以學術署名的上標標示機構，學校全名按首次出現順序各列一次。YAO Qiwei 的機構縮寫 LSE 依[校方資料](https://www.lse.ac.uk/people/qiwei-yao)核對。編輯 `src/data/mission.json` 或 `src/data/research-news.json` 更新文案與各則新聞封面；`src/data/welcome-content.ts` 在建置時驗證兩者並依日期排序新聞，空清單顯示暫無動態的提示。共用首頁樣式在 `src/styles/welcome.css`，元件專用樣式跟隨元件。

全站導覽 `src/content/docs/overview.mdx`（`/overview/`）介紹網站、Research 目錄、Playground 和 Reference。`Header.astro` 和 `src/navigation/sections.ts` 提供 Overview、Research、Playground、Reference 導覽；Chi-SquareLab 連回首頁。四個模組總覽在 `src/content/docs/research/`，由 `ModuleProjects.astro` 依產品的 `sidebar.label`、`sidebar.order` 和 `preview` 顯示短題名、研究問題與既有代表圖。`astro.config.mjs` 依登記檔設定側欄，`Sidebar.astro` 填入子項目：名稱進入總覽，箭頭獨立開合，當前分組自動展開，External Links 預設收起。手機選單另列 Reference。`/playground/` 使用 `PretrainingPlayground` 比較不同預訓練資料的預測。`src/data/notebook-articles.ts` 的 Quickstart 紀錄供獨立範例 `src/content/docs/reference/quickstart.mdx`（`/examples/quickstart/`）與 `/downloads/quickstart.ipynb` 共用，三篇方法案例則供 `src/content/docs/reference/` 的工作範例頁（`WorkedExample` 元件渲染）與對應 Notebook 使用。`public/assets/` 存放向量示意圖與新聞封面；`public/research/` 與 `public/products/` 存放研究圖表與下載檔。

**範例執行**：下載 Notebook 後在自己的 Python 環境執行。TabPFN 9.0.0 需要相應權重，首次使用請遵照上游的存取與授權程序。資料種子已固定；運算核心、套件與權重雜湊尚未全部固定，數值可能隨環境而異。

## 7. 證據索引

| 項目 | 證據 | 性質 |
| --- | --- | --- |
| 三個研究方向及入口 | 委託、`src/data/collection-groups.json`（models、tasks、applications；標籤 Models、Tools、Scientific Tasks） | observed：介面範圍；初版以 `src/content/docs/collections/` 定義頁實作，屬歷史紀錄 |
| 首頁歡迎頁與研究動態 | `src/pages/index.astro`、`src/components/welcome/`、`src/data/research-news.json` | observed：現行實作；Chi-SquareLab 名稱與組織頁由委託確認，已發布首則 SurvTFM 動態 |
| 首個正式模型產品（SurvTFM） | `src/content/docs/products/survtfm.mdx`、`TAO-Joker/survival-tfm-system` | observed：取代初版佔位示範 `Cooling Context`，權重 `SurvTFM.pt` 依上游授權管道取得 |
| 第二個模型 Neu（500K） | [Neu 頁面](src/content/docs/products/neu.mdx)、[程式與榜單](https://github.com/MiyagiHazuki/Neu/tree/b94a3ce631cb37a0c8a2f07404252c854d9f6653#benchmark-results)、[分類](https://huggingface.co/Hazuk1/Neu-Classification/tree/0e346c8899a1835f417fc2bcd011d38c0409318d)、[回歸](https://huggingface.co/Hazuk1/Neu-Regression/tree/c6fafb586a91c6c87c6f88c410b6bf29c35624c9) | observed：2026-12-31 發布新版 3.77M 分類與原 4.40M 回歸權重。圖 `public/products/neu/shared-blocks.svg` 是推論示意。排除插補模型的兩榜全任務排名為非官方重算值；並未在本站重跑。 |
| 第二個模型 Neu（Preview） | [Neu 頁面](src/content/docs/products/neu.mdx)、[原始說明](https://github.com/MiyagiHazuki/Neu/tree/0015c89790d9eac50d997351f80e2ff608a2aa04)、[技術報告](https://huggingface.co/Hazuk1/Neu-Regression/resolve/ff7a44de1c6c38949ca374d63e7291604884fedc/report/Neu-Technical-Report.pdf#page=6) | observed：兩份 Hugging Face 模型卡分別提供 3.78M 分類與 4.40M 回歸權重，2026-12-29 為分開發布的預覽更新日。表 3 的參數效率分數取前五名重繪於 `public/products/neu/parameter-efficiency.svg`；母集為兩榜同時前 25 的 18 個模型。排名是技術報告重算的非官方估計。 |
| 跨域、區間、批次教學 | `src/data/notebook-articles.ts` 各章節、程式與 sources | derived：合成案例設計 |
| 模型資訊流 | `public/assets/context.svg` 與 Model architecture | schematic：輸入輸出，非特定 checkpoint 層級架構 |
| 學習成效 | 第 5 節待執行實驗 | planned |

## 8. 未決事項與更新紀錄

首次交付建立教學分類與實作入口。團隊名稱與組織頁已由委託確認（Chi-SquareLab、<https://github.com/Chi-SquareLab>；首頁不設社群 CTA）。代表成果、作者歸屬、可引用版本及公開權限仍待研究團隊提供；核對後先寫入 `src/data/research-news.json`（研究動態），再把具名成果編入對應教學。讀者族群、招募方式、同意程序和決策門檻在讀者試驗開始前決定。

**已確認的架構決策**：正式站採單一文件站，三個研究方向共用版型、元件與建置流程；教學頁與可下載 Notebook 共用範例來源。[內容架構](docs/architecture.md) 記錄內容歸屬與維護方式，[網站編輯指南](docs/code-map.md) 按編輯任務說明要改哪些檔案。第 6.2 節記錄現行 Astro 建置與預覽方式。

**產品分類決策**：Collection 是可擴充的一級產品分類；同一產品直接列在所有適用分類，不設主分類。`src/data/collection-groups.json` 登記 `models`、`heuristic-properties`、`tasks`、`applications` 四組及選填的子目錄，`slug` 對應各組的獨立總覽頁；Overview `#collections` 目錄與側欄直接連到產品頁，產品頁上的分組以純文字顯示，舊 `/collections/<id>/` 網址轉址到 `/overview/#collections`。每個收錄產品的使用教學必須寫在產品頁內，跨類共用同一頁；版本與發布資訊維護在同一產品紀錄，詳見[研究產品定位與分類規範](docs/product-protocol.md)。

**工具與應用頁**：Tools、Scientific Applications 中未列入 `models` 的產品採單欄 README 版型，由 `ProjectIntro.astro` 顯示用途、來源與可選的資源連結，正文提供研究問題、可執行教學與判讀限制。各成果可在 MDX 的 `showcase` 指定工具流程或科學研究版型，兩者都可配圖。Tools 收錄 CATE，Scientific Applications 收錄 Typhoon Forecasting；`/examples/science/` 用既有模擬案例示範研究版型，不列為正式產品。跨組共用同一頁，模型產品保留模型卡。

**側欄定位**：進入產品頁時展開並標示該產品所在的頂層分組。跨組產品由 Overview 或側欄連結的 `?group=` 保留讀者選擇的入口，值是分組 id（例如 `?group=tasks`），不是顯示標籤；沒有有效入口時取目錄中第一個符合的組。這個顯示順序不改變產品歸屬。

**撰稿位置**：分組的 id、英文標籤與總覽頁 slug 登記於 `src/data/collection-groups.json`。從[產品範本](docs/templates/product.mdx) 建立 `src/content/docs/products/<product-id>.mdx`，以該檔的 `collections` 欄位列出全部適用分組，並在同檔完成 `## Walkthrough`。教學腳本以 `demo: true` 標示；第三方模型及純方法案例保留原始歸屬。

**重構紀錄（顯示分組）**：初版以三個 collection 定義頁（`src/content/docs/collections/` 的 domain、statistics、science）作為讀者入口；第 1–3、5 節的讀者實驗設計即以該入口為對象，相關敘述為歷史紀錄。現行網站改為純顯示分組（models、tasks、applications），舊分類網址當時轉址至 `/#collections`（現隨 Overview 移至 `/overview/#collections`）；Quickstart、參考案例頁與 Notebook 下載不受此重構影響。

**重構紀錄（首頁 Overview）**：首頁 `/` 改為單一 Overview：依序介紹 TFM、能力、內嵌 Quickstart（Iris 例，摺疊區塊 `#quickstart`，章節沿用 `s0`／`s1`／`s2`／`sources` 錨點）、「Our products」目錄（H2 `#our-products`，並保留 `#collections` 別名錨點）與 Next steps 卡片，啟用 Starlight 原生目錄。側欄頂層依序為 Overview、Collections、Reference，不再設 Getting Started 段。舊 `/quickstart/` 頁由 `src/pages/quickstart.astro` 轉址：帶 `#s0`～`#sources` 的深連結落到首頁同 id 錨點，其餘落到 `/#quickstart`。文章資料與 `/downloads/*.ipynb` Notebook 不變。

**重構紀錄（檔案維護，2026-11）**：三篇方法案例的原始碼改名歸位：`src/data/legacy-articles.ts` 更名 `notebook-articles.ts`（匯出 `legacyArticles`→`notebookArticles`，除名稱與註解外內容不變）；`LegacyArticle.astro` 元件更名 `WorkedExample.astro`；三個頁面由 `src/content/docs/examples/` 移入 `reference/`（domain→domain-adaptation、statistics→conformal-intervals、science→batch-generalization），frontmatter 以 `slug: examples/<原 ID>` 固定網址——reading-list 連結、舊 `/examples/<id>/` 網址、帶章節的舊書籤與 `/downloads/<id>.ipynb` 下載全部不變，sidebar 組成不變。除役分類 ID（domain、statistics、science）改由 `src/navigation/legacy-bookmarks.ts` 匯出的 `legacyCollectionIds` 統一登記，`src/pages/collections/[id].astro` 轉址頁與首頁舊書籤對照共用同一份名單；初版分類卡的三張 `public/assets/{domain,statistics,science}.svg` 插圖已無引用，同批移除。

**重構紀錄（首頁歡迎頁，2026-11）**：首頁 `/` 改為獨立歡迎頁 `src/pages/index.astro`：依序呈現 Chi-SquareLab 主視覺與 `ForwardFigure` 概念動畫（無資料計算）、`ResearchNews` 研究動態（讀 `src/data/research-news.json`，空陣列時為預留預覽）與使命聲明，並連往 GitHub 組織頁，不設社群 CTA；「Enter the tutorials」進入文件 Overview。原 Overview 內容移至 `src/content/docs/overview.mdx`（`/overview/`），內容與錨點不變；側欄第一項改為 `{ slug: 'overview' }`（名稱取自該檔 `title`），頂部導覽改指 `/overview/`。`/quickstart/`、`/collections/<id>/` 轉址頁與舊首頁書籤（`#quickstart`、`#our-products`、`#collections`、`#s0`～`#sources` 及 `#overview`、除役分類系列）一律落到 `/overview/` 對應錨點；舊首頁書籤由歡迎頁腳本經 `welcomeBookmarkTarget` 轉址，名單集中於 `src/navigation/legacy-bookmarks.ts`，歡迎頁自身錨點（`#news`、`#mission` 等）不受影響。上文「首頁 Overview」紀錄所述 `/` 頁面結構自此為歷史紀錄，其錨點配置移至 `/overview/` 後全部沿用。Quickstart、參考案例與 Notebook 下載不受此重構影響。

**重構紀錄（扁平側欄，2026-12）**：側欄改為扁平的頂層清單：Overview、三個產品分組、Playground、External Links。`src/data/collection-groups.json` 的 id 不變（`models`、`tasks`、`applications`），只把 `tasks` 與 `applications` 的顯示標籤改為 Tools 與 Scientific Tasks；產品 frontmatter 的 `collections`、`?group=` 網址與 Overview `#collections` 目錄都沿用 id，不受改名影響。`astro.config.mjs` 的 `sidebar` 依登記檔列出三個頂層產品分組，由 `Sidebar.astro` 填入各組產品；原本包住它們的 Collections 段與同層的 Reference 段自此移除。Playground 是獨立文件頁 `src/content/docs/playground.mdx`（`/playground/`），重用 Batch Error 產品頁的 `BatchErrorPlot`，不屬於產品目錄。External Links 在 `astro.config.mjs` 設定，列出閱讀清單頁的外部資源；Model architecture 與 Reading list 兩個內部參考頁仍在 `/reference/`，由頂部橫列的 Reference 與 Overview 的 Next steps 卡片進入，頂部橫列維持 Overview、Collections、Reference。上文「側欄頂層依序為 Overview、Collections、Reference」的紀錄自此為歷史紀錄。

**用語調整（2026-12）**：歡迎頁進入文件區的入口（頂部導覽、首屏按鈕與頁腳）由 Tutorials 改為 Docs，首屏自述改為「Tabula is where we share our work on tabular foundation models」；`astro.config.mjs` 的網站描述與 Reading list、Overview Next steps 卡片的 evaluation guides 一併改為 evaluation references，站內不再以 guide 或 tutorial 自稱。產品頁的 `## Tutorial` 統一改為 `## Walkthrough`：`ProjectIntro.astro` 與 `ProductDetails.astro` 的按鈕及錨點改為 `#walkthrough`，`scripts/check-catalog.mjs` 依新標題檢查，產品範本同步；舊的 `#tutorial` 深連結不轉址，只會落在產品頁頂部。上文「Enter the tutorials」的敘述自此為歷史紀錄；外部網站專名（PyTorch Tutorials、TensorFlow Tutorials）與第 1 節對委託的記述維持原文。

**首頁 GitHub 連結（2026-12）**：歡迎頁的 GitHub 連結（頂部導覽、首屏次要按鈕與頁腳，共用 `src/pages/index.astro` 的 `github` 常數）改指向 About-Us 倉庫 <https://github.com/Chi-SquareLab/About-Us>，不再連往組織頁 <https://github.com/Chi-SquareLab>；文案維持「GitHub ↗」與「Chi-SquareLab on GitHub」。上文「並連往 GitHub 組織頁」的敘述自此為歷史紀錄；第 4 節登記的對外組織頁網址不變。

**研究導覽與首頁精簡**：首頁以「Explore Tabula」進入文件，News 只顯示一次日期，`cta` 預設為 Read more。Research Vision 的三項內容由 `mission.json` 管理。研究模組總覽為 `/research/models/`、`/research/properties/`、`/research/tools/` 與 `/research/applications/`；Properties 的短標題只用於目錄和導覽，四篇產品頁保留完整研究題名。所有產品網址、下載檔與資料來源沿用原設定。以上更新取代先前無分組頁、Collections 導覽與 Docs 按鈕的設計。

**Neu 500K**：範例透過 pip 安裝 Git 修訂 `b94a3ce`，從 `neu` 匯入，使用上表兩個固定修訂的權重。在 CPU 驗證分類、回歸與超過十類的輸出。預覽分類權重不相容；舊報告與參數效率圖只用於歷史比較。權重不隨站提供。

**Neu 預覽（歷史紀錄）**：在 Models 以 `sidebar.order` 固定 SurvTFM、Neu 的順序。模型卡的 `model.weights` 可列多個具名權重頁面，`model.paper` 也可指定技術報告標籤。範例使用實作版本 `c9d4097` 與頁內指定的兩個 Hugging Face 修訂；在 CPU 驗證合成範例輸出，沒有重跑兩套基準。權重不隨站提供。

**版面精簡**：News 按日期對齊，保留站內詳情與外部儲存庫兩個入口；Team 用上標對應學校全名。共用模型卡在 `Model details` 展開規格，Neu 另以原生 `details` 收納評估方法與 CPU 操作，沿用分類及回歸範例的錨點。

**全站導覽**：Overview 介紹整個平台，Iris 例由 Reading List 和 Model Architecture 進入。舊首頁與 Overview 的 Quickstart 書籤由 `src/navigation/legacy-bookmarks.ts` 維護，`src/pages/quickstart.astro` 轉到獨立範例。Properties 模組名稱本身為總覽入口（`showOverviewItem: false`），子選單僅列四項研究。

**目錄版面**：Overview 與四個 Research 模組總覽使用相同的正文寬度與 `research-grid`（`src/styles/tabula.css`），都不佔用側邊或行動版的頁內目錄空間。Overview 開場文字保留 Research、Playground、Reference 的章節跳轉。各模組大標題進入該組總覽，展開箭頭獨立操作。

## 9. 維護守則

若首頁、文章、產品或 Notebook 的編輯位置改變，一併更新[網站編輯指南](docs/code-map.md)中的路徑與操作範例。舊首頁書籤的網址對照由 `src/navigation/legacy-bookmarks.ts` 維護；互動圖的專用樣式與元件並列。

開發期間將啟動命令、部署方式、檔案分工與維護決策記在 `AGENTS.md`。根目錄的英文 `README.md` 面向開發者，記錄現行網站的預覽、修改、驗證及發布方式。發布流程位於 `.github/workflows/pages.yml`，適用於 `Chi-SquareLab/Chi-SquareLab.github.io`。

更新資料、範例或推論時一併更新來源與決策紀錄。區分教學資料、探索性結果及事先註冊的比較。保留失敗與無差異結果。不得將私人資料或未授權權重納入網站。
