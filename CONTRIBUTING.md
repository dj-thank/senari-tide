# 瀬鳴島から先へ

## 最初の改造を5分で試す

1. `game/signalBook.js` で「第一章　終点のその先」を「第一章　霧の向こう」に変えます。章の開始秒数はそのままにします。
2. 同じファイルの `fights` にある最初のボスの `hp` を `[43,43,112]` から `[35,35,90]` に変えます。
3. `npm run setup`、`npm start -- --port 8787` の順に実行し、ゲストで「コースを選ぶ」から「余潮」を開始します。冒頭の章名と70秒付近の最初のボスを確認します。
4. ゲストを外してテスト記録を保存し、自分のランキングに反映されることも確認してください。元のゲームと区別しやすいよう、タイトルは `app/layout.tsx` と `game/shell.html` の両方で変更できます。既に人が遊んでいる環境で配点や難度を変えるときは、過去の記録と比較できるか検討してください。

## どこを書き換えるか

| 作りたいもの | 編集するファイル |
|---|---|
| 続編の章、敵の登場、ボスの時刻・体力 | `game/signalBook.js` |
| 続編の進行、ミサイル、回避 | `game/aftertide.js`、`game/squadron.js` |
| 水路の敵、カニ、特急の進行 | `game/ambush.js`、`game/tideFight.js`、`game/timetable.json` |
| 画面と設定 | `game/shell.html`、`game/cabins.html`、`game/port.js` |
| 二人用 | `game/crew.js`、`game/crewRules.js`、`app/api/crew/route.js` |
| 作品別・シリーズの集計 | `app/api/board/standings.ts`、`validate.ts`、`rescue-proof.ts` |
| 音作り | `scripts/open-audio.mjs` を編集して `npm run audio` |
| 新しい描画ファイル | `game/manifest.json` の `order` に追加。依存する処理より後に置く |

## 新しい作品として追加する場合

最初は独立したフォークで「余潮」を置き換えると簡単です。本編と並べて第3作を追加する場合は、画面の選択肢、進行処理、記録の検証、ランキングの集計を一緒に更新します。既存のコース番号を再利用せず、シリーズの `catalogue` と踏破範囲も確認してください。章を増やす場合は `scripts/pack-game.mjs` の生成対象と件数チェックを確認します。生成先の `app/screen.ts`、`app/api/board/flights.ts`、`app/api/board/timetable.ts` はビルドで上書きされます。

公開前に、スマホ縦横、ゲームオーバー・再戦、二人用、スコアの登録と再表示を自分の環境で確認してください。変更の提案にはスクリーンショットとテストした操作を書いてください。個人の記録や部屋番号、秘密鍵は共有しないでください。
