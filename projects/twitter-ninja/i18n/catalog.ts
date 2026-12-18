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
   drawerHint: ['Use the falcon on a post to read text already on the page', '点击帖子操作栏的隼标，阅读本页已有的文字', '投稿のハヤブサで表示済みの本文を読む', '게시물의 매 아이콘으로 페이지에 표시된 글 읽기', 'Pulsa el halcón para leer el texto ya visible', 'Cliquez sur le faucon pour lire le texte déjà affiché', 'Über den Falken bereits angezeigte Texte lesen', 'Use o falcão para ler o texto já exibido'],
   onPage: ['Also on this page', '本页其他帖子', 'このページの他の投稿', '이 페이지의 다른 게시물', 'Otras publicaciones de la página', 'Autres posts de cette page', 'Weitere Beiträge auf dieser Seite', 'Outros posts desta página'],
   openOnX: ['Open on X', '在 X 查看原帖和回复', 'X で開く', 'X에서 열기', 'Abrir en X', 'Ouvrir sur X', 'Auf X öffnen', 'Abrir no X'],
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
   failed: ['Action failed: {action}', '操作失败：{action}', '操作失敗：{action}', '작업 실패: {action}', 'Error: {action}', 'Échec : {action}', 'Fehlgeschlagen: {action}', 'Falha: {action}'],
   download: ['Download', '下载', 'ダウンロード', '다운로드', 'Descargar', 'Télécharger', 'Herunterladen', 'Baixar'],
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
