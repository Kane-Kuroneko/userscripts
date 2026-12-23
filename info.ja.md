<p><img src="https://raw.githubusercontent.com/Kane-Kuroneko/userscripts/f52775290cb665dc6e424960edf02252ad5bdb7f/projects/twitter-ninja/brand/falcon.png" alt="Twitter Ninja" width="36" height="36" align="middle"> <strong style="color:#35566e;">Twitter Ninja</strong> · X（Twitter）の閲覧とメディアを支援するユーザースクリプトです。</p>
<p><strong style="color:#8a6742;">変更点 1.4.0</strong>　サイドパネルでの閲覧、返信の移動、メディア機能、アカウント操作をまとめました。自動ブロックは任意で、初期設定ではオフです。</p>
<p><strong style="color:#8a6742;">操作について</strong>　投稿、返信、いいね、リポスト、フォロー、ブロックには X ページのアクションを使います。自動ブロックを有効にすると、読み込まれたアカウントに選択したルールを適用します。X の仕様変更やアカウント制限が起こる可能性があります。</p>
<h3><strong style="color:#35566e;">機能</strong></h3>
<p><strong style="color:#35566e;">📖 サイドパネルで読む</strong>　タイムラインを離れずにサイドパネルで投稿を開き、本文、引用投稿、X が読み込んだ返信を読めます。返信を追加で読み込むには X で会話を開き、パネルに戻って続けます。返信をたどって戻る際は親の文脈を保ちます。</p>
<p><strong style="color:#35566e;">↗️ 投稿とアカウントの操作</strong>　パネルから「いいね」、ブックマーク、リポスト、返信、引用を操作できます。作者情報とタイムラインにはフォローやブロックの操作があります。返信と引用は X の作成画面を開くため、内容を確認してから送信できます。クイックブロックは選択したアカウントに適用されます。</p>
<p><strong style="color:#456658;">🖼️ メディアギャラリーと保存</strong>　読み込み済みの写真や再生可能な MP4 をギャラリーで開けます。投稿のメディアを閲覧し、没入表示や再生操作を使い、画像をコピーしたりローカルで読み取り可能なファイルを書き出したりできます。この端末に読み込み済みで読み取り可能なメディアのみ利用できます。画像はページ上の解像度で PNG として書き出します。ブラウザーの制限により、読み取り可能なローカルキャッシュが必要な場合があります。ストリームや未完成の動画プレビューは保存できません。</p>
<p><strong style="color:#35566e;">👤 作者情報</strong>　X が読み込んだ自己紹介、フォロー関係、認証情報を表示します。ホバーカードには利用可能なプロフィール情報やフォロー中の共通アカウントが表示されます。取得できない情報は空欄のままです。</p>
<p><strong style="color:#35566e;">◌ 非表示コンテンツと返信</strong>　X が非表示にしたコンテンツを表示し、「さらに見つける」を折りたためます。X の検索設定で「ブロック・ミュートしたアカウントを除外」をオフにすると、該当アカウントの返信を表示できます。X が提供する返信のみを表示します。</p>
<p><strong style="color:#8a6742;">⚙️ 自動ブロックと AI 評価（任意）</strong>　自動ブロックと AI 評価は初期設定でオフです。有効にすると、自分をブロックしたアカウントをブロックできます。AI 評価は 127.0.0.1 で動作するローカルモデルサービスを使い、自己紹介と読み込み済みの最近の投稿を最大 20 件送信します。自動評価を有効にする前に、ローカルモデルサービスとそのプライバシー方針を確認してください。アカウント確認の間には設定された待機時間を設けます。</p>
<h3><strong style="color:#456658;">インストールと設定</strong></h3>
<p>Tampermonkey、Violentmonkey、ScriptCat など、宣言された GM API に対応するユーザースクリプト管理ツールでインストールしてください。投稿をクリックすると閲覧パネル、浮動するハヤブサをクリックすると設定が開きます。</p>
<p>表示言語とパネル位置を選び、機能ごとの有効・無効、アカウント確認の待機時間、ダウンロード履歴の表示や消去を設定できます。設定と履歴はスクリプト管理ツールに保存されます。</p>
<h3><strong style="color:#456658;">プライバシーとデータ</strong></h3>
<p>X ページに表示された投稿とプロフィールを読み取ります。メディア操作には、読み込み済みでローカルに読み取れるファイルを使います。画像はページ上の解像度で PNG として書き出せます。自動 AI 評価では、自己紹介と読み込み済みの最近の投稿を最大 20 件、127.0.0.1 のローカルモデルサービスへ送信します。スクリプト管理ツールの設定やダウンロード履歴は送信しません。</p>
<h3><strong style="color:#8a6742;">アカウントの安全性</strong></h3>
<p>アカウント操作により制限や凍結を受ける可能性があります。X の規約や執行方法は変更されるため、アカウントが制限されないことを保証するスクリプトはありません。</p>
<p><strong style="color:#8a6742;">本スクリプトを使用することで、アカウント制限や凍結を含む関連リスクを理解し、自ら受け入れるものとします。</strong></p>
<h3><strong style="color:#35566e;">公開ベータとフィードバック</strong></h3>
<p>本スクリプトは公開ベータ版です。不具合や、X の変更への対応に時間がかかる場合があります。</p>
<p>機能が動かなくなった場合は、評価の前に <a href="https://greasyfork.org/ja/scripts/611400-twitter-ninja/feedback"><strong style="color:#426d8a;">フィードバック欄</strong></a> で報告し、調査の時間をください。確認のうえ、通常 3 営業日以内の解決を目指します。</p>
<p>ブラウザーとバージョン、スクリプトのバージョン、再現手順、機密情報を隠したスクリーンショットを添えてください。認証情報、DM、アカウントトークンは送らないでください。</p>
<h3><strong style="color:#35566e;">旧版画面（1.0.x）</strong></h3>
<p>以下は旧版の画面です。一部の機能はその後変更されています。</p>
<p><a href="https://raw.githubusercontent.com/Kane-Kuroneko/userscripts/dc20ecc4b86e71beb5522f1e6e14bf4ba542ee06/projects/twitter-ninja/release/showcase/en/01-drawer.jpg"><img src="https://raw.githubusercontent.com/Kane-Kuroneko/userscripts/dc20ecc4b86e71beb5522f1e6e14bf4ba542ee06/projects/twitter-ninja/release/showcase/en/preview-01-drawer.jpg" alt="サイドパネルと返信" width="520"></a> <a href="https://raw.githubusercontent.com/Kane-Kuroneko/userscripts/dc20ecc4b86e71beb5522f1e6e14bf4ba542ee06/projects/twitter-ninja/release/showcase/en/02-gallery.jpg"><img src="https://raw.githubusercontent.com/Kane-Kuroneko/userscripts/dc20ecc4b86e71beb5522f1e6e14bf4ba542ee06/projects/twitter-ninja/release/showcase/en/preview-02-gallery.jpg" alt="メディアギャラリー" width="520"></a></p>
<p><a href="https://raw.githubusercontent.com/Kane-Kuroneko/userscripts/dc20ecc4b86e71beb5522f1e6e14bf4ba542ee06/projects/twitter-ninja/release/showcase/en/03-profile-actions.jpg"><img src="https://raw.githubusercontent.com/Kane-Kuroneko/userscripts/dc20ecc4b86e71beb5522f1e6e14bf4ba542ee06/projects/twitter-ninja/release/showcase/en/preview-03-profile-actions.jpg" alt="作者情報" width="520"></a> <a href="https://raw.githubusercontent.com/Kane-Kuroneko/userscripts/dc20ecc4b86e71beb5522f1e6e14bf4ba542ee06/projects/twitter-ninja/release/showcase/en/04-settings.jpg"><img src="https://raw.githubusercontent.com/Kane-Kuroneko/userscripts/dc20ecc4b86e71beb5522f1e6e14bf4ba542ee06/projects/twitter-ninja/release/showcase/en/preview-04-settings.jpg" alt="設定" width="520"></a></p>