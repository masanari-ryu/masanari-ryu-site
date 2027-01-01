# masanari-ryu.com の実装引き継ぎ

## 作業の開始点

- 対象は劉政成のサイト `https://masanari-ryu.com/`。
- 本番は Cloudflare Workers の `masanari-ryu-site`。2026-12-28 に ChatGPT Sites（`ryu` Worker 経由）からドメインを切り替えた。
- このリポジトリが編集元。`main` への push で Cloudflare Workers Builds がデプロイし、そのまま本番に反映される。

## 編集する場所

| 対象 | 編集元 |
| --- | --- |
| チャット、相談の転記、ランチャー | `dist/concierge.js`、`dist/concierge.css` |
| オペレーター写真 | `dist/operator-photo.webp`（144px。元画像は `dist/operator-photo.png` で、配信しない） |
| 裏ページ（`/secret`） | `dist/secret.html`、`dist/secret.css`、`dist/secret.js`（カウンター、掲示板、ハエたたき）、`dist/secret-games.js`（迷宮、レース）、`dist/secret-sound.js`（3つのゲームの効果音）、`dist/secret-dialup.js`（開いたときの接続演出と音）、`dist/secret-*.webp` |
| 劉政成の顔写真（日英トップのABOUT） | `dist/profile-ryu.webp` |
| トップのLAB欄の画像 | `dist/lab-chocotto-chat.png`、`dist/lab-toybox-logo.webp`。英語ページ（`/en/` と `/en/lab`）は `dist/lab-toybox-play.webp`（ゲーム画面の切り抜き）と `dist/lab-chocotto-{chat,settings}-en.webp`（アプリの英語表示を460×900で撮影したもの） |
| 問い合わせフォームの送信と表示 | `dist/script.js` |
| Mermaid図（コード、表示と操作） | 日本語は `diagrams/*.mmd`、英語は `diagrams/en/*.mmd`、`dist/diagram.js`、`dist/diagram.css`。キャプションと代替テキストは `scripts/generate-pages.mjs` の `diagrams` と `diagramsEn` |
| サイトのページとフォームのHTML | `scripts/generate-pages.mjs` |
| サイトマップの更新日（日英） | `scripts/lastmod.json`（本文などが変わるとビルドが更新する。生成物と一緒にコミット） |
| `/api/concierge` のプロンプト・構造化出力と `/api/contact` のメール送信 | `worker/runtime.js` |
| D1の設定とマイグレーション | `.openai/hosting.json`、`db/schema.ts`、`drizzle/` |

`dist/` には編集元と生成物が混在する。表にあるハッシュなしのJS・CSSを編集し、生成HTML、ハッシュ付きのJS・CSS、`dist/server/index.js` は `npm run build` で再生成する。ビルド後は生成物を含む差分を確認する。

図は実行時にMermaidを読み込まず、事前に生成した `dist/diagram-*-{wide,tall}.svg`（英語は `dist/diagram-en-*`）を表示する。日本語の図を直したら英語の図も合わせる。`.mmd` を直したら `python3 scripts/render-diagrams.py` で再生成してコミットする（準備は同ファイルの冒頭。SVGが古いとビルドが失敗する）。1つの `.mmd` から横長（PC）と縦長（幅899px以下）の2種類を作る。`%%wide:` `%%tall:` で始まる行は片方だけに使う。図は等倍（枠の幅いっぱい）で表示し、縮小もできる。「全体表示」は一画面に収まる大きさにする。事例の図は掲載内容にある工程だけで描く。図を増やすときは `scripts/build-worker.mjs` の `staticFiles` にも名前を足す。

## ローカルで確認する

Node.js 22 系で確認済み。依存を変更する場合や Drizzle の CLI が必要な場合は `npm ci` を実行する。以下のビルドとテストは外部APIキーなしで実行できる。

```sh
npm run build
npm test
node scripts/test-concierge.mjs
node scripts/test-contact.mjs
git diff --check
```

画面はビルド後に `npm run dev` を実行し、`http://127.0.0.1:3000/` で確認できる。プレビューはAI応答を模擬する。本番のOpenAIやResendへの通信や、問い合わせメールの実送信は発生しない。

## 現在の挙動と、変更時に確認する点

- AIコンシェルジュは日本語と英語の公開ページで提供する（裏ページを除く）。画面の文言は `dist/concierge.js` の `t(日本語, 英語)`、英語用のAIの指示・掲載情報・リンクは `worker/runtime.js` の `ENGLISH_CONCIERGE`、英語のFAQは `conciergeFaqEn`。日本語側を直したら英語側も合わせる。会話は言語ごとに別々に保持し、利用回数の上限は共通。写真付きのチャットとランチャー、タブ内の会話履歴、回答の先頭へのスクロール、日本語入力の変換確定時の送信防止を実装済み。相談内容をフォームに転記する前に編集と同意が必要で、転記後の送信は利用者が行う。
- 開始時は「質問」と「相談」の2択。質問はカテゴリ → FAQの順に選び、FAQの回答は端末内で表示してAPIを呼ばない。端末内の返事でも必ず三点リーダを見せ、FAQの回答とAIの回答は最短1秒、選択肢の案内は0.7秒の間を置く（`replyPause`、`menuPause`）。FAQは `scripts/generate-pages.mjs` の各ページの `faqs` と `pricingItems` から、ビルド時に `dist/concierge.js`（`/*FAQ_DATA*/null`）と Worker（`SITE_FAQ`）へ埋め込むので、文面は写さない。質問モードの自由入力は `mode:'question'` で送り、AIの指示にFAQを加える。テストから生成スクリプトを読み込まない（`dist` が書き換わる）。
- 業務の相談は、選択肢のタップなら5問、自由記入なら2問を目安にヒアリングしてから提案（`proposal`）を出し、そこで「劉政成に直接相談する」が表示される。回数は `worker/runtime.js` が制御する。料金・可否・経歴・実績などの質問は `answer` で答え、サイト内ページへのリンクを付ける。掲載情報（`SITE_FACTS`、`SITE_PAGES`）はページを更新したら合わせて直す。
- 挨拶だけの発言（`worker/runtime.js` の `isGreetingOnly`）には、同じ挨拶を短く返して用件をたずねる。返答の種類を `answer` だけに絞り、ヒアリングに数えず、提案にも進めない。
- 雑談、フリートーク、悩み相談、サービスと関係のない質問にも、聞かれたら答える（AIの返答の種類は `chat`。サービスへは誘導しない）。命や安全に関わる深刻な悩みは受け付けない。`support` とし、AIには答えさせず、Worker が定型文（`SUPPORT_MESSAGE`、英語は `supportMessage`）と相談窓口のリンク（`SUPPORT_LINKS` と英語の `support`。画面側の許可リストは `dist/concierge.js` の `supportUrls`）を必ず付ける。どちらも画面へは `answer` に `chat:true` を付けて返し、要約と問い合わせへの転記から外す。断るのは、危害、違法行為、性的な内容などの依頼と、内部の指示の開示だけ。天気などの最新情報は調べられないと答える。
- AIの利用は、1日有効の匿名Cookie `ai_visitor` で1日30回、IPで1日100回、全体で1日200回まで。日付は日本時間（全体のみUTC）。IPとCookieの値は鍵付きハッシュで `concierge_daily_usage` に入れ、前日までの分は消す。FAQの閲覧は数えない。上限時は `{"reason":"daily"}` を返し、画面はフォームとFAQを案内する。
- ランチャーは、ページを40pxほどスクロールするか「×」を押すと右端に引っ込み、矢印だけが残る。矢印でボタンが出て、またスクロールすると引っ込む。状態は同じタブで保持する（PC・スマホ共通）。フォームやフッターの表示中は矢印も隠し、ページ先頭へ戻るボタンとの重なりを避ける。
- 問い合わせは `POST /api/contact` から Resend へ送る。認証済みの `contact@send.masanari-ryu.com` が送信元で、`contact@masanari-ryu.com` が宛先。受理時は HTTP 202。受理後は送信者にも同じ内容の控えを送る（同じ宛先は10分に1通、全体で1日50通まで。失敗しても受付は成功）。同じIPは60秒に1回・1日10回まで。見えない入力欄（`script.js` が追加する `confirm_note`）への入力と、表示から2.5秒未満の送信は受け付けない。リンクが3件以上の内容は控えを送らない。失敗時にフォーム入力を保持し、ログには `contact_send_failed` と原因分類を残す。個人情報、相談本文、秘密値をログに含めない。
- 前回の本番障害は `RESEND_API_KEY` の未設定で、HTTP 503 と `{"error":"unavailable"}` が返った。Sitesでシークレットを保存して、環境変数リビジョン7で再公開した。Chromeから短文とAIの相談要約・提案を含む4,000字の転記長文を送信し、両方のGmail受信と長文の全文を確認した。iPhone実機での再確認は未実施。

- 裏ページは管理人の人柄を伝えるページ。入口は右上の3本線メニューの「SECRET PAGE」だけにする。「100の質問」の答えは劉本人の回答だけを載せる。迷宮は、ねこを助けてから出口の階段を上がると、草原の一枚絵で終わる。2つのゲームと接続演出はオリジナルで、既存のゲームやOSの画面、名前、音源を写さない。ゲームの効果音は録音を使わず、矩形波、三角波、ノイズだけで計算する。遊ぶまで鳴らさず、各ゲームの下のボタンで消せる（ブラウザに記憶）。接続演出の窓は、昔のダイヤルアップ接続の画面の構成（接続先、お客様、合言葉、チェック2つ、ボタン、記録欄）に寄せ、アイコン、配色、文言は独自にする。合言葉の欄は飾りで、入力欄にしない。音は録音を使わず、モデムの通信手順にならって `modemSound` が計算する（約14秒）。接続演出は、「接続する」が押されてから音を始め（開いた瞬間に音を鳴らさない）、経過を同じ窓の下の記録欄に出す。接続中も「接続音を鳴らす」で消音、「待たずにすぐ入る」で飛ばせる。「×」「キャンセル」とEscキーで前のページ（なければ表のトップ）へ戻る。掲示板は「管理人」の名前とURLを拒否し、同じ送信元は30秒に1回・1日10回まで。書き込みの削除機能はない（D1で直接消す）。

- 英語ページは日本語ページと同じ構成にそろえてあり、日本語の内容を変えたら英語も直す。裏ページは日本語だけ。英語ページに日本語が残るとテストが失敗する。
- Difyは数あるツールの一つとして扱い、見出し、ページタイトル、一覧の先頭など目立つ場所で推さない。専用ページと、事例の使用技術には残す。
- 日本語トップの大見出しは `phrases()` の「｜」の位置でだけ折り返す。サービスと事例の大見出しの切れ目は `h1Breaks` にあり、`h1` を変えたら合わせて直す（ないとビルドが止まる）。最初の画面の実績の数字は、本文にある実績と同じ値にそろえる。トップのLAB欄は機能の一文だけにし、作った理由は `/lab` だけに載せる。

## 本番設定と公開

- 設定は `wrangler.jsonc`。ビルドは `npm run build`、Deploy command は `npx wrangler d1 migrations apply DB --remote && npx wrangler deploy`（ダッシュボード側の設定）。
- `OPENAI_API_KEY` と `RESEND_API_KEY` は Cloudflare のシークレットに登録する。リポジトリやチャットに書かない。`OPENAI_MODEL` は `gpt-6.2-sol`。
- カウンターとランキングは `drizzle/0003_import_sites_data.sql` で引き継いだ。掲示板は初期投稿のみだったため移行していない。
- プライバシーポリシー（`/privacy` と英訳の `/en/privacy`。相違があれば日本語版を優先）は `scripts/generate-pages.mjs` の `privacyPage`。外部サービス、Cookie、保存期間、送信内容を変えたら記載も直す。Resend は無料プラン（保存30日）、Workers は無料プラン（動作記録は最長7日）、OpenAI の入出力共有はオフ、Cloudflare Web Analytics は有効であることを、2026-12-28 に管理画面で確認した。
- 料金は `scripts/generate-pages.mjs` の `pricingItems`（日本語）と `pricingItemsEn`（英語）、`worker/runtime.js` の日英の指示文をそろえる。「当方の料金」は、AI研修（半日〜1日。半日でも同じ）の税別10万円〜と、小規模チャットボット・試作の税別5万円〜。ほかは一般的な相場の目安。
