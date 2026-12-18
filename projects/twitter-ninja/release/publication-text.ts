import { locales, type Locale, type Row } from '../i18n/catalog';

export const publication = {
   name: ['Twitter Ninja · X Timeline Assistant', 'X 超级助手 · Twitter Ninja', 'X（Twitter）タイムラインアシスタント · Twitter Ninja', 'X(Twitter) 타임라인 도우미 · Twitter Ninja', 'Asistente para X (Twitter) · Twitter Ninja', 'Assistant de fil X (Twitter) · Twitter Ninja', 'X (Twitter) Timeline-Helfer · Twitter Ninja', 'Assistente de timeline do X (Twitter) · Twitter Ninja'],
   description: [
      'X/Twitter assistant with a text side panel, loaded bios and follow badges. Read replies and play media on X. Save a selected photo or direct MP4.',
      'X/Twitter 全能助手，改进时间线阅读体验。侧栏阅读本页文字，显示已有的作者简介与关注关系，在 X 查看评论、图片和视频，按需保存当前图片或 MP4。',
      'X（旧 Twitter）の表示済みテキストをサイドパネルで読み、プロフィールとフォロー関係を確認。返信と動画は X で開き、画像や MP4 を個別に保存できます。',
      'X(Twitter)의 글과 프로필, 팔로우 관계를 확인하세요. 답글과 재생은 X에서 그대로 이용하고 사진과 MP4를 개별 저장하세요.',
      'Lee texto en el panel lateral de X/Twitter, consulta perfiles cargados y guarda fotos o MP4 individuales. X gestiona respuestas y reproducción.',
      'Lisez le texte dans un volet latéral sur X/Twitter, consultez les profils chargés et enregistrez une photo ou un MP4. X gère les réponses et la lecture.',
      'X/Twitter mit Textseitenleiste, geladenen Profilinfos und Folgebeziehungen. Antworten und Wiedergabe auf X. Einzelne Bilder oder MP4 speichern.',
      'Leia textos no painel lateral do X/Twitter, veja perfis carregados e salve fotos ou MP4 individuais. O X gerencia respostas e reprodução.',
   ],
   setup: [
      'Use the falcon on a post for a snapshot of rendered text. Open a post normally to see replies. The floating falcon opens settings.',
      '点帖子操作栏的隼标阅读当前文字。正常打开帖子查看回复。点悬浮隼标打开设置。',
      '投稿のハヤブサで表示済みの本文を読みます。返信は通常通り投稿を開いてください。浮動アイコンで設定できます。',
      '게시물의 매 아이콘은 표시된 글을, 떠 있는 매 아이콘은 설정을 엽니다. 답글은 게시물을 열어 확인하세요.',
      'Pulsa el halcón de una publicación para leer su texto o el flotante para configurar. Abre la publicación para ver respuestas.',
      'Le faucon du post ouvre le texte affiché. Le faucon flottant ouvre les réglages. Ouvrez le post pour voir les réponses.',
      'Der Falke am Beitrag öffnet den angezeigten Text, der schwebende Falke die Einstellungen. Für Antworten den Beitrag öffnen.',
      'O falcão da publicação abre o texto exibido. O flutuante abre as configurações. Abra a publicação para ver respostas.',
   ],
   privacy: [
      'No automatic blocking or background lookups. A manual save requests one current file from the media CDN. Streams are unavailable.',
      '已移除自动拉黑和后台补查。手动保存时仅向媒体 CDN 请求当前文件，流媒体无法保存。',
      '自動ブロックやバックグラウンド検索はありません。手動保存ではメディア CDN の現在のファイルだけを取得します。ストリームは対象外です。',
      '자동 차단 및 백그라운드 조회가 없습니다. 수동 저장 시 미디어 CDN의 현재 파일 하나만 요청합니다. 스트림은 제외됩니다.',
      'Sin bloqueo automático ni consultas en segundo plano. El guardado manual solicita un archivo actual a la CDN. No se admiten transmisiones.',
      'Aucun blocage automatique ni recherche en arrière-plan. Chaque sauvegarde manuelle demande un fichier au CDN. Les flux sont exclus.',
      'Keine automatischen Sperren oder Hintergrundabfragen. Manuelles Speichern lädt eine aktuelle Datei vom CDN. Streams sind ausgeschlossen.',
      'Sem bloqueios automáticos ou consultas em segundo plano. Cada salvamento manual solicita um arquivo atual da CDN. Sem suporte a transmissões.',
   ],
   archive: [
      'Previous interface (1.0.x)',
      '旧版界面（1.0.x）',
      '旧バージョンの画面（1.0.x）',
      '이전 화면(1.0.x)',
      'Interfaz anterior (1.0.x)',
      'Ancienne interface (1.0.x)',
      'Frühere Oberfläche (1.0.x)',
      'Interface anterior (1.0.x)',
   ],
} as const satisfies Record<string, Row>;

export const publicationText = (locale: Locale, key: keyof typeof publication) => publication[key][locales.indexOf(locale)];
