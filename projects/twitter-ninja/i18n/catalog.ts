export const locales = ['en', 'zh-CN', 'ja', 'ko', 'es', 'fr', 'de', 'pt-BR'] as const;
export type Locale = typeof locales[number];
export type Row = readonly [string, string, string, string, string, string, string, string];

export const messages = {
   instantChanges: ['All changes take effect immediately', '所有改动会立即生效', '変更はすぐに反映されます', '모든 변경 사항은 즉시 적용됩니다', 'Los cambios se aplican al instante', 'Les modifications s’appliquent immédiatement', 'Änderungen gelten sofort', 'As alterações entram em vigor imediatamente'],
   language: ['Language', '语言', '言語', '언어', 'Idioma', 'Langue', 'Sprache', 'Idioma'],
   automatic: ['Automatic (X, then browser)', '自动（先 X，后浏览器）', '自動（X、次にブラウザー）', '자동 (X, 다음 브라우저)', 'Automático (X, luego navegador)', 'Automatique (X, puis navigateur)', 'Automatisch (X, dann Browser)', 'Automático (X, depois navegador)'],
   settings: ['Settings', '设置', '設定', '설정', 'Ajustes', 'Réglages', 'Einstellungen', 'Configurações'],
   close: ['Close', '关闭', '閉じる', '닫기', 'Cerrar', 'Fermer', 'Schließen', 'Fechar'],
   ui: ['Appearance', '界面', '表示', '화면', 'Aspecto', 'Affichage', 'Anzeige', 'Aparência'],
   badges: ['Follow badges', '关注关系徽章', 'フォロー関係バッジ', '팔로우 관계 배지', 'Insignias de seguimiento', 'Badges d’abonnement', 'Beziehungsabzeichen', 'Indicadores de seguidores'],
   badgesHint: ['Show follow relationships next to usernames', '在用户名旁显示关注关系', '名前の横にフォロー関係を表示', '사용자 이름 옆에 팔로우 관계 표시', 'Muestra la relación junto al nombre', 'Affiche la relation à côté du nom', 'Zeigt die Folgebeziehung neben dem Namen', 'Mostra a relação ao lado do nome'],
   bios: ['Profile bios', '作者简介', 'プロフィール', '자기소개', 'Biografías', 'Biographies', 'Profilbeschreibungen', 'Biografias'],
   biosHint: ['Show bios below usernames', '在用户名下方显示简介', '名前の下に自己紹介を表示', '이름 아래에 자기소개 표시', 'Muestra la biografía debajo del nombre', 'Affiche la biographie sous le nom', 'Zeigt den Profiltext unter dem Namen', 'Mostra a biografia abaixo do nome'],
   drawer: ['Side panel', '侧栏阅读', 'サイドパネル', '사이드 패널', 'Panel lateral', 'Volet latéral', 'Seitenleiste', 'Painel lateral'],
   drawerHint: ['Click a post to read it and loaded replies, or click media for the gallery', '点击正文阅读帖子和本页已加载的回复，点击媒体打开画廊', '本文で投稿と読み込み済みの返信を、メディアでギャラリーを開く', '본문을 눌러 게시물과 로드된 답글을 보고 미디어를 눌러 갤러리 열기', 'Pulsa el texto para leer las respuestas cargadas o los archivos para abrir la galería', 'Cliquez sur le texte pour lire les réponses chargées ou sur un média pour ouvrir la galerie', 'Auf Text für geladene Antworten oder auf Medien für die Galerie klicken', 'Clique no texto para ler respostas carregadas ou na mídia para abrir a galeria'],
   side: ['Panel position', '侧栏位置', 'パネルの位置', '패널 위치', 'Posición del panel', 'Position du volet', 'Position der Seitenleiste', 'Posição do painel'],
   left: ['Left', '左侧', '左', '왼쪽', 'Izquierda', 'Gauche', 'Links', 'Esquerda'],
   right: ['Right', '右侧', '右', '오른쪽', 'Derecha', 'Droite', 'Rechts', 'Direita'],
   reset: ['Reset settings', '重置设置', '設定をリセット', '설정 초기화', 'Restablecer ajustes', 'Réinitialiser les réglages', 'Einstellungen zurücksetzen', 'Redefinir configurações'],
   resetConfirm: ['Reset all Twitter Ninja settings?', '重置 Twitter Ninja 的全部设置？', 'Twitter Ninja の設定をすべてリセットしますか？', 'Twitter Ninja 설정을 모두 초기화할까요?', '¿Restablecer todos los ajustes de Twitter Ninja?', 'Réinitialiser tous les réglages de Twitter Ninja ?', 'Alle Twitter-Ninja-Einstellungen zurücksetzen?', 'Redefinir todas as configurações do Twitter Ninja?'],
   blocked: ['Blocked', '已拉黑', 'ブロック済み', '차단됨', 'Bloqueado', 'Bloqué', 'Blockiert', 'Bloqueado'],
   blocksYou: ['Blocks you', '已屏蔽你', 'ブロックされています', '나를 차단함', 'Te bloquea', 'Vous bloque', 'Blockiert dich', 'Bloqueou você'],
   mutual: ['Mutual', '互相关注', '相互フォロー', '맞팔로우', 'Seguimiento mutuo', 'Abonnement mutuel', 'Gegenseitig', 'Seguem-se'],
   following: ['Following', '已关注', 'フォロー中', '팔로잉', 'Siguiendo', 'Abonnements', 'Gefolgt', 'Seguindo'],
   followsYou: ['Follows you', '关注了你', 'フォローされています', '나를 팔로우함', 'Te sigue', 'Vous suit', 'Folgt dir', 'Segue você'],
   verified: ['Verified account', '认证账号', '認証済みアカウント', '인증된 계정', 'Cuenta verificada', 'Compte certifié', 'Verifiziertes Konto', 'Conta verificada'],
   post: ['Post', '帖子', '投稿', '게시물', 'Publicación', 'Publication', 'Beitrag', 'Post'],
   showMore: ['Show more', '展开全文', 'さらに表示', '더 보기', 'Mostrar más', 'Voir plus', 'Mehr anzeigen', 'Mostrar mais'],
   showLess: ['Show less', '收起', '表示を減らす', '접기', 'Mostrar menos', 'Voir moins', 'Weniger anzeigen', 'Mostrar menos'],
   quote: ['Quoted post', '引用的帖子', '引用された投稿', '인용 게시물', 'Publicación citada', 'Publication citée', 'Zitierter Beitrag', 'Post citado'],
   back: ['Back', '返回', '戻る', '뒤로', 'Volver', 'Retour', 'Zurück', 'Voltar'],
   openOnX: ['Open on X', '在 X 查看原帖和回复', 'X で開く', 'X에서 열기', 'Abrir en X', 'Ouvrir sur X', 'Auf X öffnen', 'Abrir no X'],
   loadedReplies: ['Replies on this page', '本页已加载的回复', 'このページの返信', '이 페이지의 답글', 'Respuestas en esta página', 'Réponses sur cette page', 'Antworten auf dieser Seite', 'Respostas nesta página'],
   noLoadedReplies: ['No replies loaded on this page yet.', '当前页面尚未加载到可显示的回复。', 'このページにはまだ表示できる返信がありません。', '이 페이지에 아직 표시할 답글이 없습니다.', 'Aún no hay respuestas cargadas en esta página.', 'Aucune réponse chargée sur cette page pour le moment.', 'Auf dieser Seite sind noch keine Antworten geladen.', 'Ainda não há respostas carregadas nesta página.'],
   loadRepliesOnX: ['Load replies in a new tab', '在新标签页加载回复', '新しいタブで返信を読み込む', '새 탭에서 답글 불러오기', 'Cargar respuestas en otra pestaña', 'Charger les réponses dans un nouvel onglet', 'Antworten in neuem Tab laden', 'Carregar respostas em nova aba'],
   reply: ['Reply', '回复', '返信', '답글', 'Responder', 'Répondre', 'Antworten', 'Responder'],
   replyOnX: ['Reply on X', '在 X 回复', 'X で返信', 'X에서 답글 쓰기', 'Responder en X', 'Répondre sur X', 'Auf X antworten', 'Responder no X'],
   bookmarked: ['Bookmarked', '已加入书签', 'ブックマーク済み', '북마크됨', 'Guardado', 'Ajouté aux signets', 'Als Lesezeichen gespeichert', 'Nos itens salvos'],
   followers: ['Followers', '关注者', 'フォロワー', '팔로워', 'Seguidores', 'Abonnés', 'Follower', 'Seguidores'],
   viewProfile: ['View profile on X', '在 X 查看资料', 'X でプロフィールを見る', 'X에서 프로필 보기', 'Ver perfil en X', 'Voir le profil sur X', 'Profil auf X ansehen', 'Ver perfil no X'],
   repost: ['Repost', '转发', 'リポスト', '재게시', 'Republicar', 'Republier', 'Reposten', 'Repostar'],
   like: ['Like', '喜欢', 'いいね', '마음에 들어요', 'Me gusta', 'J’aime', 'Gefällt mir', 'Curtir'],
   views: ['Views', '浏览量', '表示回数', '조회수', 'Visualizaciones', 'Vues', 'Aufrufe', 'Visualizações'],
   copyLink: ['Copy link', '复制链接', 'リンクをコピー', '링크 복사', 'Copiar enlace', 'Copier le lien', 'Link kopieren', 'Copiar link'],
   failed: ['Action failed: {action}', '操作失败：{action}', '操作失敗：{action}', '작업 실패: {action}', 'Error: {action}', 'Échec : {action}', 'Fehlgeschlagen: {action}', 'Falha: {action}'],
   copied: ['Link copied', '链接已复制', 'リンクをコピーしました', '링크 복사됨', 'Enlace copiado', 'Lien copié', 'Link kopiert', 'Link copiado'],
   gallery: ['Media', '媒体', 'メディア', '미디어', 'Multimedia', 'Média', 'Medien', 'Mídia'],
   download: ['Download', '下载', 'ダウンロード', '다운로드', 'Descargar', 'Télécharger', 'Herunterladen', 'Baixar'],
   downloadAll: ['Download all', '全部下载', 'すべて保存', '모두 저장', 'Descargar todo', 'Tout télécharger', 'Alle herunterladen', 'Baixar tudo'],
   saveEach: ['Save each file', '逐个保存', '1件ずつ保存', '하나씩 저장', 'Guardar cada archivo', 'Enregistrer un par un', 'Einzeln sichern', 'Salvar um a um'],
   saveItem: ['Save {kind} {n}', '保存{kind} {n}', '{kind} {n} を保存', '{kind} {n} 저장', 'Guardar {kind} {n}', 'Enregistrer {kind} {n}', '{kind} {n} sichern', 'Salvar {kind} {n}'],
   kindPhoto: ['photo', '图片', '画像', '사진', 'foto', 'photo', 'Foto', 'foto'],
   kindVideo: ['video', '视频', '動画', '동영상', 'vídeo', 'vidéo', 'Video', 'vídeo'],
   kindGif: ['GIF', '动图', 'GIF', 'GIF', 'GIF', 'GIF', 'GIF', 'GIF'],
   nothingToSave: ['No file to save', '没有可保存的文件', '保存できるファイルがありません', '저장할 파일이 없습니다', 'No hay archivo para guardar', 'Aucun fichier à enregistrer', 'Keine Datei zum Sichern', 'Nenhum arquivo para salvar'],
   downloading: ['Downloading {n} of {total}', '正在下载 {n}/{total}', '{total} 件中 {n} 件を保存中', '{total}개 중 {n}개 저장 중', 'Descargando {n} de {total}', 'Téléchargement {n} sur {total}', '{n} von {total} wird geladen', 'Baixando {n} de {total}'],
   savedFile: ['Saved', '已保存', '保存しました', '저장됨', 'Guardado', 'Enregistré', 'Gespeichert', 'Salvo'],
   downloaded: ['Downloaded', '已下载', 'ダウンロード済み', '다운로드됨', 'Descargado', 'Téléchargé', 'Heruntergeladen', 'Baixado'],
   downloads: ['Downloads', '下载', 'ダウンロード', '다운로드', 'Descargas', 'Téléchargements', 'Downloads', 'Downloads'],
   rememberDownloads: ['Remember downloaded media', '记住已下载的媒体', 'ダウンロード済みを記録', '다운로드한 미디어 기억', 'Recordar los archivos descargados', 'Mémoriser les médias téléchargés', 'Heruntergeladene Medien merken', 'Lembrar a mídia baixada'],
   rememberDownloadsHint: ['Saved files stay marked. You can save them again.', '保存过的文件会保持已下载标记，仍可以再次保存。', '保存済みのファイルには印が残ります。もう一度保存できます。', '저장한 파일은 표시가 남습니다. 다시 저장할 수 있습니다.', 'Los archivos guardados siguen marcados. Puedes guardarlos otra vez.', 'Les fichiers enregistrés restent marqués. Vous pouvez les enregistrer à nouveau.', 'Gespeicherte Dateien bleiben markiert. Sie können sie erneut sichern.', 'Arquivos salvos continuam marcados. Você pode salvá-los de novo.'],
   downloadHistory: ['Recorded files: {n}', '已记录 {n} 个文件', '記録：{n} 件', '기록된 파일: {n}개', 'Archivos registrados: {n}', 'Fichiers enregistrés : {n}', 'Gespeicherte Dateien: {n}', 'Arquivos registrados: {n}'],
   clearDownloads: ['Clear record', '清除记录', '記録を消去', '기록 지우기', 'Borrar registro', 'Effacer l’historique', 'Verlauf löschen', 'Limpar registro'],
   clearDownloadsConfirm: ['Clear the download record?', '清除下载记录？', 'ダウンロード記録を消去しますか？', '다운로드 기록을 지울까요?', '¿Borrar el registro de descargas?', 'Effacer l’historique des téléchargements ?', 'Download-Verlauf löschen?', 'Limpar o registro de downloads?'],
   copyImage: ['Copy image', '复制图片', '画像をコピー', '이미지 복사', 'Copiar imagen', 'Copier l’image', 'Bild kopieren', 'Copiar imagem'],
   imageCopied: ['Image copied', '图片已复制', '画像をコピーしました', '이미지를 복사했습니다', 'Imagen copiada', 'Image copiée', 'Bild kopiert', 'Imagem copiada'],
   previousMedia: ['Previous', '上一张', '前へ', '이전', 'Anterior', 'Précédent', 'Zurück', 'Anterior'],
   nextMedia: ['Next', '下一张', '次へ', '다음', 'Siguiente', 'Suivant', 'Weiter', 'Próxima'],
   openOriginal: ['Open original', '打开原图', '元のファイルを開く', '원본 열기', 'Abrir original', 'Ouvrir l’original', 'Original öffnen', 'Abrir original'],
   immersive: ['Immersive', '沉浸式', '没入表示', '몰입형', 'Inmersivo', 'Immersif', 'Immersiv', 'Imersivo'],
   exitImmersive: ['Exit immersive', '退出沉浸式', '没入表示を終了', '몰입형 종료', 'Salir de inmersivo', 'Quitter l’immersion', 'Immersiv beenden', 'Sair do imersivo'],
   play: ['Play', '播放', '再生', '재생', 'Reproducir', 'Lecture', 'Wiedergabe', 'Reproduzir'],
   pause: ['Pause', '暂停', '一時停止', '일시중지', 'Pausar', 'Pause', 'Pause', 'Pausar'],
   replay: ['Replay', '重播', 'もう一度再生', '다시 재생', 'Repetir', 'Revoir', 'Wiederholen', 'Repetir'],
   mute: ['Mute', '静音', 'ミュート', '음소거', 'Silenciar', 'Couper le son', 'Stummschalten', 'Silenciar'],
   unmute: ['Unmute', '取消静音', 'ミュート解除', '음소거 해제', 'Activar sonido', 'Réactiver le son', 'Ton einschalten', 'Ativar som'],
   volume: ['Volume', '音量', '音量', '볼륨', 'Volumen', 'Volume', 'Lautstärke', 'Volume'],
   seek: ['Seek', '进度', 'シーク', '탐색', 'Posición', 'Position', 'Position', 'Posição'],
   playbackSpeed: ['Playback speed', '播放速度', '再生速度', '재생 속도', 'Velocidad', 'Vitesse de lecture', 'Wiedergabegeschwindigkeit', 'Velocidade'],
   pictureInPicture: ['Picture-in-Picture', '画中画', 'ピクチャーインピクチャー', '화면 속 화면', 'Imagen en imagen', 'Image dans l’image', 'Bild-im-Bild', 'Picture-in-picture'],
   fullScreen: ['Full screen', '全屏', '全画面', '전체 화면', 'Pantalla completa', 'Plein écran', 'Vollbild', 'Tela cheia'],
   exitFullScreen: ['Exit full screen', '退出全屏', '全画面を終了', '전체 화면 종료', 'Salir de pantalla completa', 'Quitter le plein écran', 'Vollbild beenden', 'Sair da tela cheia'],
   remaining: ['{time} remaining', '剩余 {time}', '残り {time}', '{time} 남음', '{time} restantes', '{time} restantes', 'noch {time}', '{time} restantes'],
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
