import { locales, type Locale, type Row } from '../i18n/catalog';

export const publication = {
   name: ['Twitter Ninja · X Timeline Assistant', 'X 超级助手 · Twitter Ninja', 'X（Twitter）タイムラインアシスタント · Twitter Ninja', 'X(Twitter) 타임라인 도우미 · Twitter Ninja', 'Asistente para X (Twitter) · Twitter Ninja', 'Assistant de fil X (Twitter) · Twitter Ninja', 'X (Twitter) Timeline-Helfer · Twitter Ninja', 'Assistente de timeline do X (Twitter) · Twitter Ninja'],
   description: [
      'Read X/Twitter posts and loaded replies in a side panel, see bios and follow badges, browse the gallery and save photos or MP4s.',
      '在 X/Twitter 时间线侧栏阅读帖子和本页已加载的回复，显示作者简介与关系徽章，使用画廊浏览、播放和保存图片或 MP4。',
      'X（旧 Twitter）の投稿と読み込み済みの返信をサイドパネルで確認。プロフィールとフォロー関係を表示し、ギャラリーから画像や MP4 を保存できます。',
      'X(Twitter) 게시물과 로드된 답글을 사이드 패널에서 보고 프로필과 팔로우 관계를 확인하세요. 갤러리에서 사진과 MP4를 저장할 수 있습니다.',
      'Lee publicaciones y respuestas cargadas de X/Twitter en un panel lateral. Consulta perfiles y guarda fotos o MP4 en la galería.',
      'Lisez les publications et réponses chargées sur X/Twitter dans un volet latéral. Consultez les profils et enregistrez photos et MP4.',
      'X/Twitter-Beiträge und geladene Antworten in der Seitenleiste lesen, Profile anzeigen und Bilder oder MP4 aus der Galerie speichern.',
      'Leia posts e respostas carregadas no painel lateral do X/Twitter. Veja perfis e salve fotos ou MP4 na galeria.',
   ],
   setup: [
      'Select the text for the panel, media for the gallery or the timestamp for the full conversation on X.',
      '点击正文打开侧栏，点击媒体打开画廊，点击时间戳进入 X 原帖。',
      '本文でサイドパネル、メディアでギャラリー、時刻で X の会話全体を開きます。',
      '본문은 사이드 패널, 미디어는 갤러리, 게시 시각은 X의 전체 대화를 엽니다.',
      'Pulsa el texto para abrir el panel, el contenido multimedia para la galería o la hora para ver la conversación en X.',
      'Cliquez sur le texte pour ouvrir le volet, sur un média pour la galerie ou sur l’heure pour le fil complet sur X.',
      'Text öffnet die Seitenleiste, Medien die Galerie und der Zeitstempel den vollständigen Thread auf X.',
      'Clique no texto para abrir o painel, na mídia para a galeria ou no horário para a conversa completa no X.',
   ],
   privacy: [
      'Use X for account actions. Manual downloads and image copies request media anonymously in sequence with a 220–480 ms delay per file.',
      '账号操作由用户在 X 完成。下载和复制图片逐个匿名请求媒体文件，每次随机等待 220 至 480 毫秒。',
      'アカウント操作は X で行います。保存と画像コピーは匿名で順番に行い、ファイルごとに 220～480 ミリ秒待ちます。',
      '계정 작업은 X에서 처리합니다. 다운로드와 이미지 복사는 파일마다 220~480ms 대기 후 익명으로 순차 요청합니다.',
      'Usa X para las acciones de cuenta. Las descargas y copias de imágenes se solicitan de forma anónima, en serie, con 220–480 ms de espera por archivo.',
      'Les actions du compte se font sur X. Les téléchargements et copies se font anonymement, en série, avec une attente de 220 à 480 ms par fichier.',
      'Kontoaktionen erfolgen auf X. Downloads und Bildkopien werden anonym nacheinander mit 220–480 ms Wartezeit je Datei angefordert.',
      'Use o X para ações da conta. Downloads e cópias de imagens são solicitados anonimamente em sequência, com espera de 220 a 480 ms por arquivo.',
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
