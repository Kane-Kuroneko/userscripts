export const locales = ['en', 'zh-CN', 'ja', 'ko', 'es', 'fr', 'de', 'pt-BR'] as const;
export type Locale = typeof locales[number];
type Row = readonly [string, string, string, string, string, string, string, string];

export const messages = {
   language: ['Language', '语言', '言語', '언어', 'Idioma', 'Langue', 'Sprache', 'Idioma'],
   automatic: ['Automatic (X, then browser)', '自动（先 X，后浏览器）', '自動（X、次にブラウザー）', '자동 (X, 다음 브라우저)', 'Automático (X, luego navegador)', 'Automatique (X, puis navigateur)', 'Automatisch (X, dann Browser)', 'Automático (X, depois navegador)'],
   profileSummary: ['Profile Summary', '资料摘要', 'プロフィール要約', '프로필 요약', 'Resumen del perfil', 'Résumé du profil', 'Profilübersicht', 'Resumo do perfil'],
   knownFollowers: ['Followers you know', '你认识的关注者', '知り合いのフォロワー', '내가 아는 팔로워', 'Seguidores que conoces', 'Abonnés que vous connaissez', 'Bekannte Follower', 'Seguidores que você conhece'],
   postMore: ['More options', '更多选项', 'その他のオプション', '추가 옵션', 'Más opciones', 'Plus d’options', 'Weitere Optionen', 'Mais opções'],
   quickBlock: ['One-click block', '一键拉黑', 'ワンクリックでブロック', '원클릭 차단', 'Bloquear con un clic', 'Bloquer en un clic', 'Mit einem Klick blockieren', 'Bloquear com um clique'],
   followedByNames: ['Followed by {names}', '{names} 关注了此账号', '{names}さんがフォローしています', '{names} 님이 팔로우합니다', 'Le siguen {names}', 'Suivi par {names}', 'Gefolgt von {names}', 'Seguido por {names}'],
   otherFollowers: ['{n} others you follow', '你关注的另外 {n} 人', 'フォロー中の他{n}人', '내가 팔로우하는 다른 {n}명', 'otras {n} personas que sigues', '{n} autres personnes que vous suivez', '{n} weiteren Personen, denen du folgst', 'mais {n} pessoas que você segue'],
   privacy: ['Requests to X use your signed-in session. Optional AI scoring sends profile and post text to your configured model (local by default). Choosing Grok sends that post to X/Grok.', '对 X 的请求沿用你的登录会话。可选 AI 评分会向配置的模型（默认本机）发送资料和帖子文本；点击 Grok 会把帖子文本发送给 X/Grok。', 'X への接続にはログイン中のセッションを使います。任意の AI 評価ではプロフィールと投稿を設定したモデル（初期値はローカル）に送信します。Grok を選ぶと投稿を X/Grok に送ります。', 'X 요청에는 로그인 세션을 사용합니다. AI 평가를 켜면 프로필과 게시물 텍스트를 설정한 모델(기본값: 내 컴퓨터)로 보냅니다. Grok을 선택하면 해당 글을 X/Grok에 보냅니다.', 'Las solicitudes a X usan tu sesión. La IA opcional envía el perfil y los textos al modelo configurado (local por defecto). Al elegir Grok se envía ese texto a X/Grok.', 'Les requêtes vers X utilisent votre session. L’IA facultative envoie le profil et les textes au modèle configuré (local par défaut). Choisir Grok envoie le texte de la publication à X/Grok.', 'Anfragen an X nutzen deine angemeldete Sitzung. Die optionale KI sendet Profil und Beitragstexte an das konfigurierte Modell (standardmäßig lokal). Bei Auswahl von Grok geht der Beitragstext an X/Grok.', 'As solicitações ao X usam sua sessão. A IA opcional envia o perfil e os textos ao modelo configurado (local por padrão). Ao escolher Grok, o texto do post é enviado ao X/Grok.'],
   name: ['Twitter Ninja', 'Twitter Ninja · 时间线助手', 'Twitter Ninja · タイムライン補助', 'Twitter Ninja · 타임라인 도우미', 'Twitter Ninja · Asistente de cronología', 'Twitter Ninja · Assistant de fil', 'Twitter Ninja · Timeline-Helfer', 'Twitter Ninja · Assistente de timeline'],
   description: ['Read posts and replies in a side panel on X, see follow relationships and view profile bios in your timeline.', '在 X 时间线侧栏阅读帖子和回复，查看关注关系与作者简介。', 'X のタイムラインで投稿と返信をサイドパネルに表示し、フォロー関係やプロフィールを確認できます。', 'X 타임라인에서 게시물과 답글을 사이드 패널로 읽고 팔로우 관계와 자기소개를 확인하세요.', 'Lee publicaciones y respuestas en un panel lateral de X y consulta las relaciones de seguimiento y las biografías.', 'Lisez les publications et les réponses dans un volet latéral sur X et consultez les liens d’abonnement et les biographies.', 'Beiträge und Antworten auf X in der Seitenleiste lesen und Folgebeziehungen sowie Profilbeschreibungen direkt in der Timeline sehen.', 'Leia posts e respostas no painel lateral do X e veja relações entre seguidores e biografias na timeline.'],
   setup: ['Open the ninja button to choose features and the side of the panel. Automatic blocking and local AI are off by default.', '点击忍者按钮选择功能和侧栏位置。自动拉黑与本地 AI 默认关闭。', '忍者ボタンから機能とパネルの位置を選べます。自動ブロックとローカル AI は初期設定でオフです。', '닌자 버튼에서 기능과 패널 위치를 선택하세요. 자동 차단과 로컬 AI는 기본적으로 꺼져 있습니다.', 'El botón ninja permite elegir las funciones y el lado del panel. El bloqueo automático y la IA local están desactivados por defecto.', 'Le bouton ninja permet de choisir les fonctions et le côté du volet. Le blocage automatique et l’IA locale sont désactivés par défaut.', 'Über die Ninja-Schaltfläche lassen sich Funktionen und die Seite des Panels wählen. Automatisches Blockieren und lokale KI sind standardmäßig aus.', 'Use o botão ninja para escolher os recursos e o lado do painel. O bloqueio automático e a IA local vêm desativados.'],
   settings: ['Settings', '设置', '設定', '설정', 'Ajustes', 'Réglages', 'Einstellungen', 'Configurações'],
   close: ['Close', '关闭', '閉じる', '닫기', 'Cerrar', 'Fermer', 'Schließen', 'Fechar'],
   ui: ['Appearance', '界面', '表示', '화면', 'Aspecto', 'Affichage', 'Anzeige', 'Aparência'],
   badges: ['Follow badges', '关注关系徽章', 'フォロー関係バッジ', '팔로우 관계 배지', 'Insignias de seguimiento', 'Badges d’abonnement', 'Beziehungsabzeichen', 'Indicadores de seguidores'],
   badgesHint: ['Show follow relationships next to usernames', '在用户名旁显示关注关系', '名前の横にフォロー関係を表示', '사용자 이름 옆에 팔로우 관계 표시', 'Muestra la relación junto al nombre', 'Affiche la relation à côté du nom', 'Zeigt die Folgebeziehung neben dem Namen', 'Mostra a relação ao lado do nome'],
   bios: ['Profile bios', '作者简介', 'プロフィール', '자기소개', 'Biografías', 'Biographies', 'Profilbeschreibungen', 'Biografias'],
   biosHint: ['Show bios below usernames', '在用户名下方显示简介', '名前の下に自己紹介を表示', '이름 아래에 자기소개 표시', 'Muestra la biografía debajo del nombre', 'Affiche la biographie sous le nom', 'Zeigt den Profiltext unter dem Namen', 'Mostra a biografia abaixo do nome'],
   drawer: ['Side panel', '侧栏阅读', 'サイドパネル', '사이드 패널', 'Panel lateral', 'Volet latéral', 'Seitenleiste', 'Painel lateral'],
   drawerHint: ['Open a post and its replies without leaving the timeline', '不离开时间线即可阅读帖子和回复', 'タイムラインを離れずに投稿と返信を読む', '타임라인을 떠나지 않고 게시물과 답글 읽기', 'Lee el hilo sin salir de la cronología', 'Lisez le fil sans quitter la chronologie', 'Beiträge und Antworten direkt in der Timeline lesen', 'Leia o post e as respostas sem sair da timeline'],
   hidden: ['Hidden content', '折叠内容', '非表示の内容', '숨겨진 콘텐츠', 'Contenido oculto', 'Contenu masqué', 'Ausgeblendete Inhalte', 'Conteúdo oculto'],
   reveal: ['Show hidden content', '展开折叠内容', '非表示の内容を表示', '숨겨진 콘텐츠 보기', 'Mostrar contenido oculto', 'Afficher le contenu masqué', 'Ausgeblendete Inhalte anzeigen', 'Mostrar conteúdo oculto'],
   side: ['Panel position', '侧栏位置', 'パネルの位置', '패널 위치', 'Posición del panel', 'Position du volet', 'Position der Seitenleiste', 'Posição do painel'],
   left: ['Left', '左侧', '左', '왼쪽', 'Izquierda', 'Gauche', 'Links', 'Esquerda'],
   right: ['Right', '右侧', '右', '오른쪽', 'Derecha', 'Droite', 'Rechts', 'Direita'],
   automation: ['Automation', '自动处理', '自動化', '자동화', 'Automatización', 'Automatisation', 'Automatisierung', 'Automação'],
   autoBlock: ['Automatic blocking', '自动拉黑', '自動ブロック', '자동 차단', 'Bloqueo automático', 'Blocage automatique', 'Automatisch blockieren', 'Bloqueio automático'],
   autoHint: ['Apply the enabled blocking rules', '执行已开启的拉黑规则', '有効なブロックルールを適用', '활성화된 차단 규칙 적용', 'Aplica las reglas de bloqueo activadas', 'Applique les règles de blocage activées', 'Wendet die aktiven Blockierregeln an', 'Aplica as regras de bloqueio ativas'],
   blockBack: ['Block accounts that block you', '回拉黑已屏蔽你的账号', '自分をブロックした相手をブロック', '나를 차단한 계정 차단', 'Bloquear a quien te bloquee', 'Bloquer les comptes qui vous bloquent', 'Konten blockieren, die dich blockieren', 'Bloquear quem bloqueou você'],
   ai: ['Local AI evaluation', '本地 AI 评估', 'ローカル AI 評価', '로컬 AI 평가', 'Evaluación con IA local', 'Évaluation par IA locale', 'Lokale KI-Bewertung', 'Avaliação por IA local'],
   aiHint: ['Send profile and post text to the configured model', '将资料和帖子文本发送给配置的模型', 'プロフィールと投稿を設定したモデルに送信', '설정한 모델로 프로필과 게시물 전송', 'Envía el perfil y las publicaciones al modelo configurado', 'Envoie le profil et les publications au modèle configuré', 'Sendet Profil und Beiträge an das konfigurierte Modell', 'Envia o perfil e os posts ao modelo configurado'],
   aiBlock: ['Block based on AI score', '按 AI 评分自动拉黑', 'AI 評価でブロック', 'AI 점수에 따라 차단', 'Bloquear según la puntuación de IA', 'Bloquer selon le score de l’IA', 'Nach KI-Bewertung blockieren', 'Bloquear com base na pontuação da IA'],
   aiBlockHint: ['Block when the score reaches the threshold', '评分达到阈值时拉黑', 'スコアがしきい値に達したらブロック', '점수가 기준에 도달하면 차단', 'Bloquea al alcanzar el umbral', 'Bloque dès que le seuil est atteint', 'Blockiert beim Erreichen des Schwellenwerts', 'Bloqueia ao atingir o limite'],
   blockedCount: ['Blocked accounts: {n}', '已拉黑账号：{n}', 'ブロック済み：{n}', '차단한 계정: {n}', 'Cuentas bloqueadas: {n}', 'Comptes bloqués : {n}', 'Blockierte Konten: {n}', 'Contas bloqueadas: {n}'],
   blockList: ['Blocked accounts', '已拉黑账号', 'ブロック済みアカウント', '차단한 계정', 'Cuentas bloqueadas', 'Comptes bloqués', 'Blockierte Konten', 'Contas bloqueadas'],
   reset: ['Reset settings', '重置设置', '設定をリセット', '설정 초기화', 'Restablecer ajustes', 'Réinitialiser les réglages', 'Einstellungen zurücksetzen', 'Redefinir configurações'],
   resetConfirm: ['Reset all Twitter Ninja settings?', '重置 Twitter Ninja 的全部设置？', 'Twitter Ninja の設定をすべてリセットしますか？', 'Twitter Ninja 설정을 모두 초기화할까요?', '¿Restablecer todos los ajustes de Twitter Ninja?', 'Réinitialiser tous les réglages de Twitter Ninja ?', 'Alle Twitter-Ninja-Einstellungen zurücksetzen?', 'Redefinir todas as configurações do Twitter Ninja?'],
   blocked: ['Blocked', '已拉黑', 'ブロック済み', '차단됨', 'Bloqueado', 'Bloqué', 'Blockiert', 'Bloqueado'],
   unblock: ['Unblock', '解除拉黑', 'ブロックを解除', '차단 해제', 'Desbloquear', 'Débloquer', 'Entblocken', 'Desbloquear'],
   unblocked: ['Unblocked', '已解除拉黑', 'ブロックを解除しました', '차단 해제됨', 'Desbloqueado', 'Débloqué', 'Entblockt', 'Desbloqueado'],
   blocksYou: ['Blocks you', '已屏蔽你', 'ブロックされています', '나를 차단함', 'Te bloquea', 'Vous bloque', 'Blockiert dich', 'Bloqueou você'],
   mutual: ['Mutual', '互相关注', '相互フォロー', '맞팔로우', 'Seguimiento mutuo', 'Abonnement mutuel', 'Gegenseitig', 'Seguem-se'],
   following: ['Following', '已关注', 'フォロー中', '팔로잉', 'Siguiendo', 'Abonnements', 'Gefolgt', 'Seguindo'],
   followsYou: ['Follows you', '关注了你', 'フォローされています', '나를 팔로우함', 'Te sigue', 'Vous suit', 'Folgt dir', 'Segue você'],
   follow: ['Follow', '关注', 'フォロー', '팔로우', 'Seguir', 'Suivre', 'Folgen', 'Seguir'],
   followers: ['Followers', '关注者', 'フォロワー', '팔로워', 'Seguidores', 'Abonnés', 'Follower', 'Seguidores'],
   requested: ['Requested', '已请求关注', '申請済み', '요청됨', 'Solicitado', 'Demande envoyée', 'Angefragt', 'Solicitado'],
   verified: ['Verified account', '认证账号', '認証済みアカウント', '인증된 계정', 'Cuenta verificada', 'Compte certifié', 'Verifiziertes Konto', 'Conta verificada'],
   viewProfile: ['View profile on X', '在 X 查看资料', 'X でプロフィールを見る', 'X에서 프로필 보기', 'Ver perfil en X', 'Voir le profil sur X', 'Profil auf X ansehen', 'Ver perfil no X'],
   profile: ['Profile', '资料', 'プロフィール', '프로필', 'Perfil', 'Profil', 'Profil', 'Perfil'],
   post: ['Post', '帖子', '投稿', '게시물', 'Publicación', 'Publication', 'Beitrag', 'Post'],
   quote: ['Quoted post', '引用的帖子', '引用された投稿', '인용 게시물', 'Publicación citada', 'Publication citée', 'Zitierter Beitrag', 'Post citado'],
   back: ['Back', '返回', '戻る', '뒤로', 'Volver', 'Retour', 'Zurück', 'Voltar'],
   onX: ['Open on X', '在 X 打开', 'X で開く', 'X에서 열기', 'Abrir en X', 'Ouvrir sur X', 'Auf X öffnen', 'Abrir no X'],
   replies: ['Replies', '回复', '返信', '답글', 'Respuestas', 'Réponses', 'Antworten', 'Respostas'],
   loading: ['Loading replies…', '正在加载回复…', '返信を読み込み中…', '답글 불러오는 중…', 'Cargando respuestas…', 'Chargement des réponses…', 'Antworten werden geladen…', 'Carregando respostas…'],
   retry: ['Retry', '重试', '再試行', '다시 시도', 'Reintentar', 'Réessayer', 'Erneut versuchen', 'Tentar novamente'],
   empty: ['No replies yet.', '暂无回复。', 'まだ返信はありません。', '아직 답글이 없습니다.', 'Todavía no hay respuestas.', 'Pas encore de réponse.', 'Noch keine Antworten.', 'Ainda não há respostas.'],
   unavailable: ['Post unavailable.', '帖子不可用。', '投稿を表示できません。', '게시물을 볼 수 없습니다.', 'Publicación no disponible.', 'Publication indisponible.', 'Beitrag nicht verfügbar.', 'Post indisponível.'],
   more: ['Load more replies', '加载更多回复', '返信をさらに表示', '답글 더 보기', 'Cargar más respuestas', 'Charger plus de réponses', 'Weitere Antworten laden', 'Carregar mais respostas'],
   reply: ['Reply', '回复', '返信', '답글', 'Responder', 'Répondre', 'Antworten', 'Responder'],
   repost: ['Repost', '转发', 'リポスト', '재게시', 'Republicar', 'Republier', 'Reposten', 'Repostar'],
   undoRepost: ['Undo repost', '撤销转发', 'リポストを取り消す', '재게시 취소', 'Deshacer repost', 'Annuler le repost', 'Repost rückgängig machen', 'Desfazer repost'],
   quoteAction: ['Quote', '引用', '引用', '인용', 'Citar', 'Citer', 'Zitieren', 'Citar'],
   like: ['Like', '喜欢', 'いいね', '마음에 들어요', 'Me gusta', 'J’aime', 'Gefällt mir', 'Curtir'],
   views: ['Views', '浏览量', '表示回数', '조회수', 'Visualizaciones', 'Vues', 'Aufrufe', 'Visualizações'],
   bookmark: ['Bookmark', '书签', 'ブックマーク', '북마크', 'Guardar', 'Signet', 'Lesezeichen', 'Salvar'],
   share: ['Share', '分享', '共有', '공유', 'Compartir', 'Partager', 'Teilen', 'Compartilhar'],
   copyLink: ['Copy link', '复制链接', 'リンクをコピー', '링크 복사', 'Copiar enlace', 'Copier le lien', 'Link kopieren', 'Copiar link'],
   analyze: ['Analyze with Grok', '用 Grok 分析', 'Grok で分析', 'Grok으로 분석', 'Analizar con Grok', 'Analyser avec Grok', 'Mit Grok analysieren', 'Analisar com Grok'],
   prompt: ['Analyze this post:', '分析这条帖子：', 'この投稿を分析してください：', '이 게시물을 분석해 주세요:', 'Analiza esta publicación:', 'Analyse cette publication :', 'Analysiere diesen Beitrag:', 'Analise este post:'],
   failed: ['Action failed: {action}', '操作失败：{action}', '操作失敗：{action}', '작업 실패: {action}', 'Error: {action}', 'Échec : {action}', 'Fehlgeschlagen: {action}', 'Falha: {action}'],
   unconfirmedAction: ['X did not confirm {action}', 'X 未确认操作：{action}', 'X で未確認：{action}', 'X에서 확인되지 않음: {action}', 'X no confirmó {action}', 'X n’a pas confirmé {action}', 'X hat {action} nicht bestätigt', 'O X não confirmou {action}'],
   reposted: ['Reposted', '已转发', 'リポストしました', '재게시됨', 'Republicado', 'Republié', 'Repostet', 'Repostado'],
   saved: ['Bookmark added', '已加入书签', 'ブックマークに追加しました', '북마크 추가됨', 'Guardado', 'Signet ajouté', 'Lesezeichen hinzugefügt', 'Salvo nos itens favoritos'],
   unsaved: ['Bookmark removed', '已移出书签', 'ブックマークを削除しました', '북마크 삭제됨', 'Eliminado de guardados', 'Signet supprimé', 'Lesezeichen entfernt', 'Removido dos itens salvos'],
   copied: ['Link copied', '链接已复制', 'リンクをコピーしました', '링크 복사됨', 'Enlace copiado', 'Lien copié', 'Link kopiert', 'Link copiado'],
   signIn: ['Sign in to X first', '请先登录 X', '先に X にログインしてください', '먼저 X에 로그인하세요', 'Inicia sesión en X', 'Connectez-vous à X', 'Zuerst bei X anmelden', 'Entre no X primeiro'],
} as const satisfies Record<string, Row>;

export function resolveLocale(preferences: readonly string[]): Locale {
   for (const preference of preferences) {
      const base = preference.toLowerCase().split(/[-_]/)[0];
      const match = locales.find(locale => locale.toLowerCase().split('-')[0] === base);
      if (match) return match;
   }
   return 'en';
}

export function translate(locale: Locale, key: keyof typeof messages, params: Record<string, string | number> = {}) {
   return messages[key][locales.indexOf(locale)].replace(/\{(\w+)\}/g, (original, name) => String(params[name] ?? original));
}
