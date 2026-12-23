import { locales, type Locale, type Row } from '../i18n/catalog';
const falconIcon = 'https://raw.githubusercontent.com/Kane-Kuroneko/userscripts/f52775290cb665dc6e424960edf02252ad5bdb7f/projects/twitter-ninja/brand/falcon.png';

const readme = {
   tagline: [
      'A reading and media assistant for X/Twitter.',
      'X/Twitter 阅读与媒体助手。',
      'X（Twitter）の閲覧とメディアを支援するユーザースクリプトです。',
      'X(Twitter) 읽기 및 미디어 도우미입니다.',
      'Asistente de lectura y multimedia para X/Twitter.',
      'Assistant de lecture et de médias pour X/Twitter.',
      'Lese- und Medienhilfe für X/Twitter.',
      'Assistente de leitura e mídia para X/Twitter.',
   ],
   changesTitle: [
      'Changes in {version}', '版本变更 {version}', '変更点 {version}', '{version} 변경 사항', 'Cambios en {version}', 'Modifications de la version {version}', 'Änderungen in Version {version}', 'Novidades da versão {version}',
   ],
   changes: [
      'Side-panel reading, reply navigation, media tools and account controls work together. Automatic blocking is optional and off by default.',
      '侧栏阅读、回复导航、媒体工具与账号操作现已整合。自动拉黑为可选功能，默认关闭。',
      'サイドパネルでの閲覧、返信の移動、メディア機能、アカウント操作をまとめました。自動ブロックは任意で、初期設定ではオフです。',
      '사이드 패널 읽기, 답글 탐색, 미디어 도구와 계정 작업을 함께 제공합니다. 자동 차단은 선택 기능이며 기본값은 꺼짐입니다.',
      'Reúne lectura en panel, navegación de respuestas, herramientas multimedia y controles de cuenta. El bloqueo automático es opcional y viene desactivado.',
      'Réunit lecture latérale, navigation dans les réponses, outils multimédias et actions de compte. Le blocage automatique est facultatif et désactivé par défaut.',
      'Vereint Seitenleisten-Lektüre, Antwortnavigation, Medienwerkzeuge und Kontofunktionen. Automatisches Blockieren ist optional und standardmäßig ausgeschaltet.',
      'Reúne leitura lateral, navegação de respostas, ferramentas de mídia e controles da conta. O bloqueio automático é opcional e vem desativado.',
   ],
   interactionsTitle: [
      'Interactions', '操作方式', '操作について', '상호작용', 'Interacciones', 'Interactions', 'Interaktionen', 'Interações',
   ],
   interactions: [
      'Post, reply, like, repost, follow and block actions use X page actions. The automatic blocking setting can run its selected rules on loaded timeline accounts. X may change its behavior or restrict account activity.',
      '发帖、回复、点赞、转发、关注和屏蔽操作使用 X 页面自身的操作。启用自动拉黑后，脚本会对时间线中已加载的账号执行所选规则。X 可能改变行为或限制账号活动。',
      '投稿、返信、いいね、リポスト、フォロー、ブロックには X ページのアクションを使います。自動ブロックを有効にすると、読み込まれたアカウントに選択したルールを適用します。X の仕様変更やアカウント制限が起こる可能性があります。',
      '게시, 답글, 마음에 들어요, 재게시, 팔로우, 차단 작업은 X 페이지의 동작을 사용합니다. 자동 차단을 켜면 불러온 계정에 선택한 규칙을 적용합니다. X의 동작 변경이나 계정 제한이 발생할 수 있습니다.',
      'Las acciones de publicar, responder, indicar que te gusta, republicar, seguir y bloquear usan las funciones de la página de X. Si activas el bloqueo automático, se aplican las reglas elegidas a las cuentas cargadas en la cronología. X puede cambiar su funcionamiento o limitar la actividad de la cuenta.',
      'Les actions de publication, réponse, mention J’aime, republication, abonnement et blocage utilisent les fonctions de la page X. Si le blocage automatique est activé, les règles choisies s’appliquent aux comptes chargés dans le fil. X peut modifier son fonctionnement ou limiter l’activité du compte.',
      'Beiträge, Antworten, Likes, Reposts, Folgen und Blockieren verwenden die Aktionen der X-Seite. Ist das automatische Blockieren aktiviert, gelten die gewählten Regeln für geladene Konten in der Timeline. X kann sein Verhalten ändern oder die Kontoaktivität einschränken.',
      'Publicações, respostas, curtidas, republicações, seguir e bloquear usam ações da página do X. Se o bloqueio automático estiver ativado, as regras escolhidas serão aplicadas às contas carregadas na timeline. O X pode mudar seu funcionamento ou limitar atividades da conta.',
   ],
   features: [
      'Features', '功能', '機能', '기능', 'Funciones', 'Fonctionnalités', 'Funktionen', 'Recursos',
   ],
   readingTitle: [
      'Side-panel reading', '侧栏阅读', 'サイドパネルで読む', '사이드 패널 읽기', 'Lectura en el panel lateral', 'Lecture dans le volet latéral', 'Lesen in der Seitenleiste', 'Leitura no painel lateral',
   ],
   reading: [
      'Open a post in the side panel without leaving the timeline. Read its text, quoted posts and replies already loaded on X. Open the conversation on X to load more replies, then return to the panel to continue. Nested replies keep their parent context when you go back.',
      '不离开时间线即可在侧栏打开帖子，阅读正文、引用内容以及 X 已加载的回复。需要更多回复时，在 X 打开会话加载，再回到侧栏继续阅读。逐层查看回复时会保留上级内容。',
      'タイムラインを離れずにサイドパネルで投稿を開き、本文、引用投稿、X が読み込んだ返信を読めます。返信を追加で読み込むには X で会話を開き、パネルに戻って続けます。返信をたどって戻る際は親の文脈を保ちます。',
      '타임라인을 떠나지 않고 사이드 패널에서 게시물, 인용 게시물, X가 불러온 답글을 읽을 수 있습니다. 답글을 더 불러오려면 X에서 대화를 연 뒤 패널로 돌아오세요. 답글을 오가도 상위 맥락을 유지합니다.',
      'Abre publicaciones en el panel lateral sin salir de la cronología. Lee el texto, las publicaciones citadas y las respuestas que X ya haya cargado. Para cargar más respuestas, abre la conversación en X y vuelve al panel. Al recorrer respuestas anidadas se conserva el contexto del mensaje principal.',
      'Ouvrez un post dans le volet latéral sans quitter le fil. Lisez son texte, les posts cités et les réponses déjà chargées par X. Pour charger davantage de réponses, ouvrez la conversation sur X puis revenez au volet. Le contexte parent est conservé lors du retour dans les réponses imbriquées.',
      'Öffnen Sie Beiträge in der Seitenleiste, ohne die Timeline zu verlassen. Lesen Sie Text, zitierte Beiträge und bereits von X geladene Antworten. Weitere Antworten laden Sie in der X-Unterhaltung und kehren dann zur Seitenleiste zurück. Beim Zurückgehen in verschachtelten Antworten bleibt der übergeordnete Kontext erhalten.',
      'Abra publicações no painel lateral sem sair da timeline. Leia o texto, posts citados e respostas já carregadas pelo X. Para carregar mais respostas, abra a conversa no X e volte ao painel. Ao navegar por respostas aninhadas, o contexto do post pai é mantido.',
   ],
   actionsTitle: [
      'Post and account actions', '帖子与账号操作', '投稿とアカウントの操作', '게시물 및 계정 작업', 'Acciones de publicaciones y cuentas', 'Actions sur les posts et les comptes', 'Beitrags- und Kontofunktionen', 'Ações de publicações e contas',
   ],
   actions: [
      'Use the panel controls for likes, bookmarks, reposts, replies and quotes. Follow and block controls appear with author details and on the timeline. Replies and quotes open X’s composer so you can review and submit them there. The quick-block control acts on the selected account.',
      '可在侧栏使用点赞、书签、转发、回复和引用操作。作者信息区和时间线提供关注与屏蔽操作。回复和引用会打开 X 编辑器，供你检查后发送。快速拉黑按钮会操作对应账号。',
      'パネルから「いいね」、ブックマーク、リポスト、返信、引用を操作できます。作者情報とタイムラインにはフォローやブロックの操作があります。返信と引用は X の作成画面を開くため、内容を確認してから送信できます。クイックブロックは選択したアカウントに適用されます。',
      '패널에서 마음에 들어요, 북마크, 재게시, 답글, 인용을 사용할 수 있습니다. 작성자 정보와 타임라인에는 팔로우 및 차단 작업이 표시됩니다. 답글과 인용은 X 작성기를 열어 내용을 확인한 뒤 보낼 수 있습니다. 빠른 차단은 선택한 계정에 적용됩니다.',
      'Usa los controles del panel para indicar que te gusta, guardar, republicar, responder y citar. Las opciones para seguir y bloquear aparecen junto a los datos del autor y en la cronología. Responder y citar abre el editor de X para que revises y envíes el contenido allí. El control de bloqueo rápido actúa sobre la cuenta seleccionada.',
      'Utilisez les commandes du volet pour aimer, ajouter aux signets, republier, répondre et citer. Les commandes pour suivre ou bloquer figurent avec les informations de l’auteur et dans le fil. Répondre et citer ouvre l’éditeur X afin de vérifier puis envoyer le contenu. Le blocage rapide agit sur le compte sélectionné.',
      'Über die Seitenleiste können Sie Beiträge liken, speichern, reposten, beantworten und zitieren. Folge- und Blockierfunktionen stehen bei den Autorendaten und in der Timeline bereit. Antworten und Zitate öffnen den X-Editor, damit Sie den Inhalt dort prüfen und absenden. Die Schnellblockierung wirkt auf das ausgewählte Konto.',
      'Use os controles do painel para curtir, salvar, republicar, responder e citar. As opções de seguir e bloquear aparecem nos dados do autor e na timeline. Responder e citar abre o editor do X para você revisar e enviar o conteúdo por lá. O controle de bloqueio rápido atua na conta selecionada.',
   ],
   mediaTitle: [
      'Media gallery and saving', '媒体画廊与保存', 'メディアギャラリーと保存', '미디어 갤러리 및 저장', 'Galería y descarga de medios', 'Galerie et enregistrement de médias', 'Mediengalerie und Speichern', 'Galeria e salvamento de mídia',
   ],
   media: [
      'Open loaded photos and playable MP4 files in the gallery. Browse a post’s media, use immersive view and playback controls, copy images and export locally readable files. Only media already loaded and readable on this device is available. Images export as PNG at the page resolution. Browser restrictions may require a readable local cache file. Streams and incomplete video previews cannot be saved.',
      '可在画廊打开已加载的图片和可播放 MP4，浏览帖内媒体、使用沉浸模式与播放控制、复制图片或导出本地可读文件。仅处理本机已加载且可读取的媒体。图片按页面分辨率导出为 PNG。受浏览器限制时，可能需要可读取的本地缓存文件。流媒体和不完整的视频预览无法保存。',
      '読み込み済みの写真や再生可能な MP4 をギャラリーで開けます。投稿のメディアを閲覧し、没入表示や再生操作を使い、画像をコピーしたりローカルで読み取り可能なファイルを書き出したりできます。この端末に読み込み済みで読み取り可能なメディアのみ利用できます。画像はページ上の解像度で PNG として書き出します。ブラウザーの制限により、読み取り可能なローカルキャッシュが必要な場合があります。ストリームや未完成の動画プレビューは保存できません。',
      '불러온 사진과 재생 가능한 MP4를 갤러리에서 열 수 있습니다. 게시물 미디어를 둘러보고 몰입 보기와 재생 제어를 사용하며 이미지를 복사하거나 로컬에서 읽을 수 있는 파일로 내보낼 수 있습니다. 이 기기에 이미 불러와 읽을 수 있는 미디어만 사용할 수 있습니다. 이미지는 페이지 해상도로 PNG 내보내기 됩니다. 브라우저 제한에 따라 읽을 수 있는 로컬 캐시 파일이 필요할 수 있습니다. 스트림과 불완전한 동영상 미리보기는 저장할 수 없습니다.',
      'Abre fotos cargadas y archivos MP4 reproducibles en la galería. Explora los medios de una publicación, usa la vista inmersiva y los controles de reproducción, copia imágenes y exporta archivos legibles localmente. Solo se usa contenido ya cargado y legible en este dispositivo. Las imágenes se exportan como PNG con la resolución de la página. Las restricciones del navegador pueden requerir un archivo de caché local legible. No se pueden guardar streams ni vistas previas de vídeo incompletas.',
      'Ouvrez dans la galerie les photos chargées et les fichiers MP4 lisibles. Parcourez les médias d’un post, utilisez l’affichage immersif et les commandes de lecture, copiez des images et exportez les fichiers lisibles localement. Seuls les médias déjà chargés et lisibles sur cet appareil sont disponibles. Les images sont exportées en PNG à la résolution de la page. Les restrictions du navigateur peuvent nécessiter un fichier cache local lisible. Les flux et aperçus vidéo incomplets ne peuvent pas être enregistrés.',
      'Öffnen Sie geladene Fotos und abspielbare MP4-Dateien in der Galerie. Durchsuchen Sie Medien eines Beitrags, nutzen Sie die immersive Ansicht und Wiedergabesteuerung, kopieren Sie Bilder und exportieren Sie lokal lesbare Dateien. Verfügbar sind nur Medien, die auf diesem Gerät bereits geladen und lesbar sind. Bilder werden mit der auf der Seite verfügbaren Auflösung als PNG exportiert. Aufgrund von Browserbeschränkungen kann eine lesbare lokale Cache-Datei erforderlich sein. Streams und unvollständige Videovorschauen lassen sich nicht speichern.',
      'Abra fotos carregadas e arquivos MP4 reproduzíveis na galeria. Navegue pelas mídias de uma publicação, use a visualização imersiva e os controles de reprodução, copie imagens e exporte arquivos legíveis localmente. Só é possível usar mídias já carregadas e legíveis neste dispositivo. As imagens são exportadas em PNG na resolução da página. Restrições do navegador podem exigir um arquivo de cache local legível. Streams e prévias de vídeo incompletas não podem ser salvos.',
   ],
   authorTitle: [
      'Author details', '作者信息', '作者情報', '작성자 정보', 'Datos del autor', 'Informations sur l’auteur', 'Autorendaten', 'Dados do autor',
   ],
   author: [
      'Show bios, follow relationships and verification details when X has loaded them. Hover cards can display available profile details and followed-by information. Missing or unavailable profile data stays blank.',
      '显示 X 已加载的作者简介、关注关系和认证信息。悬浮卡可展示可用的资料详情与共同关注信息。缺失或不可用的资料会留空。',
      'X が読み込んだ自己紹介、フォロー関係、認証情報を表示します。ホバーカードには利用可能なプロフィール情報やフォロー中の共通アカウントが表示されます。取得できない情報は空欄のままです。',
      'X가 불러온 소개, 팔로우 관계 및 인증 정보를 표시합니다. 호버 카드에는 사용 가능한 프로필 정보와 함께 팔로우하는 계정이 표시될 수 있습니다. 없는 정보는 비워 둡니다.',
      'Muestra biografías, relaciones de seguimiento y datos de verificación cuando X los haya cargado. Las tarjetas emergentes pueden mostrar datos disponibles del perfil y quiénes lo siguen entre tus contactos. Los datos ausentes o no disponibles quedan en blanco.',
      'Affiche les biographies, relations de suivi et informations de vérification chargées par X. Les fiches au survol peuvent montrer les informations de profil disponibles et les abonnés que vous suivez aussi. Les données absentes ou indisponibles restent vides.',
      'Zeigt Biografien, Folgebeziehungen und Verifizierungsdetails, sobald X sie geladen hat. Hover-Karten können verfügbare Profildaten und gemeinsame Follower anzeigen. Fehlende oder nicht verfügbare Angaben bleiben leer.',
      'Exibe biografias, relações de seguimento e detalhes de verificação quando o X os carregar. Cartões ao passar o mouse podem mostrar dados de perfil disponíveis e pessoas que você segue. Dados ausentes ou indisponíveis ficam em branco.',
   ],
   visibilityTitle: [
      'Hidden content and replies', '折叠内容与回复', '非表示コンテンツと返信', '숨겨진 콘텐츠 및 답글', 'Contenido oculto y respuestas', 'Contenu masqué et réponses', 'Ausgeblendete Inhalte und Antworten', 'Conteúdo oculto e respostas',
   ],
   visibility: [
      'Reveal content hidden by X and collapse “Discover more” sections. You can show replies from blocked or muted accounts when X’s search setting “Remove blocked and muted accounts” is turned off. The script only displays replies X makes available.',
      '可展开 X 隐藏的内容并收起“发现更多”区域。若在 X 搜索设置中关闭“移除已屏蔽和静音的账号”，可显示这些账号的回复。脚本只展示 X 实际返回的回复。',
      'X が非表示にしたコンテンツを表示し、「さらに見つける」を折りたためます。X の検索設定で「ブロック・ミュートしたアカウントを除外」をオフにすると、該当アカウントの返信を表示できます。X が提供する返信のみを表示します。',
      'X가 숨긴 콘텐츠를 표시하고 “더 찾아보기” 영역을 접을 수 있습니다. X 검색 설정에서 “차단 및 뮤트 계정 제외”를 끄면 해당 계정의 답글을 표시할 수 있습니다. X가 제공하는 답글만 표시합니다.',
      'Muestra contenido oculto por X y contrae las secciones «Descubrir más». Puedes mostrar respuestas de cuentas bloqueadas o silenciadas si desactivas en la búsqueda de X la opción para excluirlas. El script solo muestra las respuestas que X pone a disposición.',
      'Révélez le contenu masqué par X et repliez les sections « Découvrir plus ». Vous pouvez afficher les réponses des comptes bloqués ou masqués si l’option de recherche X qui les exclut est désactivée. Le script affiche uniquement les réponses fournies par X.',
      'Blenden Sie von X verborgene Inhalte ein und klappen Sie „Mehr entdecken“ ein. Antworten blockierter oder stummgeschalteter Konten können angezeigt werden, wenn der X-Suchfilter zum Ausschluss dieser Konten ausgeschaltet ist. Das Skript zeigt nur Antworten an, die X bereitstellt.',
      'Mostre conteúdo oculto pelo X e recolha as seções “Descubra mais”. Você pode exibir respostas de contas bloqueadas ou silenciadas se desativar na busca do X a opção de excluí-las. O script só mostra respostas disponibilizadas pelo X.',
   ],
   automationTitle: [
      'Optional automatic blocking and AI', '可选自动拉黑与 AI 评估', '自動ブロックと AI 評価（任意）', '선택형 자동 차단 및 AI 평가', 'Bloqueo automático e IA opcionales', 'Blocage automatique et IA facultatifs', 'Optionales automatisches Blockieren und KI', 'Bloqueio automático e IA opcionais',
   ],
   automation: [
      'Automatic blocking and AI evaluation are off by default. When enabled, you can block accounts that block you. AI evaluation uses a local model service at 127.0.0.1 and sends the profile bio and up to 20 loaded recent posts to that service. Review the local model service and its privacy practices before enabling automatic evaluation. A configured delay separates account checks.',
      '自动拉黑和 AI 评估默认关闭。启用后可拉黑已屏蔽你的账号。AI 评估使用 127.0.0.1 上运行的本地模型服务，并向该服务发送作者简介和最多 20 条已加载的近期帖子。启用自动评估前，请先了解本地模型服务及其隐私处理方式。账号检查之间会按设置的间隔执行。',
      '自動ブロックと AI 評価は初期設定でオフです。有効にすると、自分をブロックしたアカウントをブロックできます。AI 評価は 127.0.0.1 で動作するローカルモデルサービスを使い、自己紹介と読み込み済みの最近の投稿を最大 20 件送信します。自動評価を有効にする前に、ローカルモデルサービスとそのプライバシー方針を確認してください。アカウント確認の間には設定された待機時間を設けます。',
      '자동 차단 및 AI 평가는 기본적으로 꺼져 있습니다. 켜면 나를 차단한 계정을 차단할 수 있습니다. AI 평가는 127.0.0.1에서 실행되는 로컬 모델 서비스를 사용하며 프로필 소개와 불러온 최근 게시물 최대 20개를 해당 서비스로 보냅니다. 자동 평가를 켜기 전에 로컬 모델 서비스와 개인정보 처리 방침을 확인하세요. 계정 확인 사이에는 설정된 대기 시간을 둡니다.',
      'El bloqueo automático y la evaluación con IA vienen desactivados. Al activarlos, puedes bloquear a las cuentas que te bloqueen. La evaluación con IA usa un servicio de modelo local en 127.0.0.1 y le envía la biografía del perfil y hasta 20 publicaciones recientes cargadas. Revisa el servicio local y sus prácticas de privacidad antes de activar la evaluación automática. Se aplica el intervalo configurado entre comprobaciones de cuentas.',
      'Le blocage automatique et l’évaluation par IA sont désactivés par défaut. Une fois activés, vous pouvez bloquer les comptes qui vous bloquent. L’évaluation par IA utilise un service de modèle local sur 127.0.0.1 et lui envoie la biographie ainsi que jusqu’à 20 posts récents chargés. Vérifiez le service local et ses pratiques de confidentialité avant d’activer l’évaluation automatique. Un délai configuré sépare les vérifications de comptes.',
      'Automatisches Blockieren und KI-Bewertung sind standardmäßig ausgeschaltet. Aktiviert können Konten blockiert werden, die Sie blockieren. Die KI-Bewertung nutzt einen lokalen Modelldienst unter 127.0.0.1 und sendet die Biografie sowie bis zu 20 geladene aktuelle Beiträge dorthin. Prüfen Sie den lokalen Dienst und seine Datenschutzpraktiken, bevor Sie die automatische Bewertung aktivieren. Zwischen Kontoprüfungen gilt der eingestellte Abstand.',
      'O bloqueio automático e a avaliação por IA vêm desativados. Quando ativados, você pode bloquear contas que bloquearam você. A avaliação por IA usa um serviço de modelo local em 127.0.0.1 e envia a biografia e até 20 publicações recentes carregadas para esse serviço. Verifique o serviço local e suas práticas de privacidade antes de ativar a avaliação automática. O intervalo configurado separa as verificações de contas.',
   ],
   installTitle: [
      'Installation and settings', '安装与设置', 'インストールと設定', '설치 및 설정', 'Instalación y ajustes', 'Installation et réglages', 'Installation und Einstellungen', 'Instalação e configurações',
   ],
   install: [
      'Install with a userscript manager that supports the declared GM APIs, such as Tampermonkey, Violentmonkey or ScriptCat. Click a post to open its reading panel. The floating falcon opens settings.',
      '请使用支持脚本所声明 GM API 的用户脚本管理器安装，例如 Tampermonkey、Violentmonkey 或脚本猫。点击帖子打开阅读侧栏，点击悬浮隼标打开设置。',
      'Tampermonkey、Violentmonkey、ScriptCat など、宣言された GM API に対応するユーザースクリプト管理ツールでインストールしてください。投稿をクリックすると閲覧パネル、浮動するハヤブサをクリックすると設定が開きます。',
      '선언된 GM API를 지원하는 Tampermonkey, Violentmonkey, ScriptCat 등의 유저스크립트 관리자로 설치하세요. 게시물을 클릭하면 읽기 패널이 열리고, 떠 있는 매 아이콘을 클릭하면 설정이 열립니다.',
      'Instálalo con un gestor de scripts compatible con las API GM declaradas, como Tampermonkey, Violentmonkey o ScriptCat. Haz clic en una publicación para abrir el panel de lectura y en el halcón flotante para abrir los ajustes.',
      'Installez-le avec un gestionnaire compatible avec les API GM déclarées, comme Tampermonkey, Violentmonkey ou ScriptCat. Cliquez sur un post pour ouvrir le volet de lecture. Le faucon flottant ouvre les réglages.',
      'Installieren Sie das Skript mit einem Manager, der die angegebenen GM-APIs unterstützt, etwa Tampermonkey, Violentmonkey oder ScriptCat. Ein Klick auf einen Beitrag öffnet die Leseseitenleiste. Der schwebende Falke öffnet die Einstellungen.',
      'Instale com um gerenciador compatível com as APIs GM declaradas, como Tampermonkey, Violentmonkey ou ScriptCat. Clique em uma publicação para abrir o painel de leitura. O falcão flutuante abre as configurações.',
   ],
   settings: [
      'Choose the interface language and panel side, enable or disable individual features, adjust the account-check delay and view or clear the download history. Settings and download records are stored by the script manager.',
      '可选择界面语言和侧栏位置，逐项启用或关闭功能，调整账号检查间隔，并查看或清除下载记录。设置和下载记录由脚本管理器保存。',
      '表示言語とパネル位置を選び、機能ごとの有効・無効、アカウント確認の待機時間、ダウンロード履歴の表示や消去を設定できます。設定と履歴はスクリプト管理ツールに保存されます。',
      '인터페이스 언어와 패널 위치를 선택하고 기능별 사용 여부, 계정 확인 간격, 다운로드 기록 조회 및 삭제를 설정할 수 있습니다. 설정과 다운로드 기록은 스크립트 관리자에 저장됩니다.',
      'Elige el idioma y el lado del panel, activa o desactiva funciones, ajusta el intervalo entre comprobaciones de cuentas y consulta o borra el historial de descargas. El gestor de scripts guarda los ajustes y registros.',
      'Choisissez la langue et le côté du volet, activez ou désactivez chaque fonction, réglez l’intervalle de vérification des comptes et consultez ou effacez l’historique des téléchargements. Le gestionnaire conserve les réglages et l’historique.',
      'Wählen Sie Sprache und Position der Seitenleiste, schalten Sie Funktionen einzeln ein oder aus, passen Sie den Abstand der Kontoprüfungen an und sehen oder löschen Sie den Downloadverlauf. Einstellungen und Verlauf speichert der Skriptmanager.',
      'Escolha o idioma e o lado do painel, ative ou desative funções, ajuste o intervalo entre verificações de contas e veja ou limpe o histórico de downloads. O gerenciador salva as configurações e os registros.',
   ],
   privacyTitle: [
      'Privacy and data', '隐私与数据', 'プライバシーとデータ', '개인정보 및 데이터', 'Privacidad y datos', 'Confidentialité et données', 'Datenschutz und Daten', 'Privacidade e dados',
   ],
   privacy: [
      'The script reads rendered posts and profile data available in the X page. Media actions use files that are already loaded and readable locally. Images can be exported as PNG at the page resolution. Automatic AI evaluation sends the profile bio and up to 20 loaded recent posts to the local model service at 127.0.0.1. Script-manager settings and download history are not sent.',
      '脚本读取 X 页面已呈现的帖子与资料。媒体操作使用已加载且可在本机读取的文件，图片可按页面分辨率导出为 PNG。自动 AI 评估会向 127.0.0.1 上的本地模型服务发送作者简介和最多 20 条已加载的近期帖子。脚本管理器设置和下载记录不会发送。',
      'X ページに表示された投稿とプロフィールを読み取ります。メディア操作には、読み込み済みでローカルに読み取れるファイルを使います。画像はページ上の解像度で PNG として書き出せます。自動 AI 評価では、自己紹介と読み込み済みの最近の投稿を最大 20 件、127.0.0.1 のローカルモデルサービスへ送信します。スクリプト管理ツールの設定やダウンロード履歴は送信しません。',
      'X 페이지에 표시된 게시물과 프로필 정보를 읽습니다. 미디어 작업에는 이미 불러와 로컬에서 읽을 수 있는 파일을 사용합니다. 이미지는 페이지 해상도로 PNG 내보내기할 수 있습니다. 자동 AI 평가는 프로필 소개와 불러온 최근 게시물 최대 20개를 127.0.0.1의 로컬 모델 서비스로 보냅니다. 스크립트 관리자 설정과 다운로드 기록은 보내지 않습니다.',
      'El script lee publicaciones y perfiles mostrados en la página de X. Las acciones multimedia usan archivos ya cargados y legibles localmente. Las imágenes se pueden exportar como PNG con la resolución de la página. La evaluación automática con IA envía la biografía y hasta 20 publicaciones recientes cargadas al servicio de modelo local en 127.0.0.1. No envía los ajustes del gestor ni el historial de descargas.',
      'Le script lit les posts et profils affichés dans la page X. Les opérations multimédias utilisent les fichiers déjà chargés et lisibles localement. Les images peuvent être exportées en PNG à la résolution de la page. L’évaluation automatique par IA envoie la biographie et jusqu’à 20 posts récents chargés au service de modèle local sur 127.0.0.1. Les réglages du gestionnaire et l’historique des téléchargements ne sont pas transmis.',
      'Das Skript liest Beiträge und Profildaten, die auf der X-Seite dargestellt werden. Medienfunktionen verwenden Dateien, die bereits geladen und lokal lesbar sind. Bilder können mit der auf der Seite verfügbaren Auflösung als PNG exportiert werden. Die automatische KI-Bewertung sendet Biografie und bis zu 20 geladene aktuelle Beiträge an den lokalen Modelldienst unter 127.0.0.1. Einstellungen des Skriptmanagers und Downloadverlauf werden nicht übertragen.',
      'O script lê publicações e dados de perfil exibidos na página do X. As ações de mídia usam arquivos já carregados e legíveis localmente. As imagens podem ser exportadas em PNG na resolução da página. A avaliação automática por IA envia a biografia e até 20 publicações recentes carregadas ao serviço de modelo local em 127.0.0.1. As configurações do gerenciador e o histórico de downloads não são enviados.',
   ],
   safetyTitle: [
      'Account safety', '账号安全', 'アカウントの安全性', '계정 안전', 'Seguridad de la cuenta', 'Sécurité du compte', 'Kontosicherheit', 'Segurança da conta',
   ],
   safety: [
      'Account actions can lead to restrictions or suspension. X’s policies and enforcement can change, and no script can guarantee that an account will remain unrestricted.',
      '账号操作可能导致限制或封禁。X 的政策和执行方式可能变化，任何脚本都无法保证账号不会受限。',
      'アカウント操作により制限や凍結を受ける可能性があります。X の規約や執行方法は変更されるため、アカウントが制限されないことを保証するスクリプトはありません。',
      '계정 작업으로 제한이나 정지가 발생할 수 있습니다. X의 정책과 집행 방식은 바뀔 수 있으며 계정이 제한되지 않는다고 보장하는 스크립트는 없습니다.',
      'Las acciones de cuenta pueden provocar restricciones o suspensiones. Las políticas y su aplicación en X pueden cambiar; ningún script puede garantizar que la cuenta no tenga restricciones.',
      'Les actions sur un compte peuvent entraîner des restrictions ou une suspension. Les règles et leur application par X peuvent changer. Aucun script ne peut garantir qu’un compte restera sans restriction.',
      'Kontofunktionen können zu Einschränkungen oder einer Sperrung führen. Richtlinien und Durchsetzung bei X können sich ändern. Kein Skript kann ein uneingeschränktes Konto garantieren.',
      'Ações na conta podem causar restrições ou suspensão. As políticas e a aplicação delas pelo X podem mudar; nenhum script pode garantir que a conta não será restringida.',
   ],
   acceptance: [
      'By using this script, you acknowledge that you understand and voluntarily accept the associated risks, including account restrictions and suspension.',
      '使用本脚本即表示你已了解并自愿承担相关风险，包括账号受限或封禁。',
      '本スクリプトを使用することで、アカウント制限や凍結を含む関連リスクを理解し、自ら受け入れるものとします。',
      '이 스크립트를 사용하면 계정 제한 및 정지를 포함한 관련 위험을 이해하고 자발적으로 수용하는 것으로 간주합니다.',
      'Al usar este script, reconoces que entiendes y aceptas voluntariamente los riesgos asociados, incluidas las restricciones y la suspensión de la cuenta.',
      'En utilisant ce script, vous reconnaissez comprendre et accepter volontairement les risques associés, notamment les restrictions et la suspension du compte.',
      'Mit der Nutzung dieses Skripts bestätigen Sie, dass Sie die Risiken, einschließlich Kontoeinschränkungen und Sperrung, verstehen und freiwillig akzeptieren.',
      'Ao usar este script, você declara compreender e aceitar voluntariamente os riscos associados, incluindo restrições e suspensão da conta.',
   ],
   betaTitle: [
      'Public beta and feedback', '公测与反馈', '公開ベータとフィードバック', '공개 베타 및 피드백', 'Beta pública y comentarios', 'Bêta publique et retours', 'Öffentliche Beta und Feedback', 'Beta pública e feedback',
   ],
   beta: [
      'The script is in public beta. Bugs and delays adapting to changes in X may occur.',
      '脚本目前处于公测阶段，可能存在故障，适配 X 改版也可能需要时间。',
      '本スクリプトは公開ベータ版です。不具合や、X の変更への対応に時間がかかる場合があります。',
      '스크립트는 공개 베타입니다. 버그가 있거나 X 변경 사항에 대응하는 데 시간이 걸릴 수 있습니다.',
      'El script está en beta pública. Puede haber errores y demoras al adaptarlo a cambios de X.',
      'Le script est en bêta publique. Des bogues ou des délais d’adaptation aux changements de X sont possibles.',
      'Das Skript befindet sich in der öffentlichen Beta. Fehler und Verzögerungen bei Anpassungen an Änderungen von X sind möglich.',
      'O script está em beta pública. Podem ocorrer falhas e atrasos na adaptação a mudanças do X.',
   ],
   feedback: [
      'If a feature stops working, report it in {link} and allow time for an investigation before rating the script. I will follow up and aim to resolve most issues within three business days.',
      '如果功能失效，请先在 {link} 报告并留出排查时间，再评价脚本。我会跟进，并争取在 3 个工作日内解决大多数问题。',
      '機能が動かなくなった場合は、評価の前に {link} で報告し、調査の時間をください。確認のうえ、通常 3 営業日以内の解決を目指します。',
      '기능이 작동하지 않으면 평가하기 전에 {link}에 신고하고 확인할 시간을 주세요. 후속 조치 후 대부분의 문제를 영업일 기준 3일 이내 해결하는 것을 목표로 합니다.',
      'Si una función deja de funcionar, repórtalo en {link} y deja tiempo para investigarlo antes de valorar el script. Haré seguimiento e intentaré resolver la mayoría de los problemas en tres días hábiles.',
      'Si une fonction ne marche plus, signalez-le dans {link} et laissez le temps d’enquêter avant d’évaluer le script. Je ferai le suivi et viserai une résolution sous trois jours ouvrés pour la plupart des problèmes.',
      'Falls eine Funktion nicht mehr arbeitet, melden Sie es unter {link} und geben Sie Zeit zur Prüfung, bevor Sie das Skript bewerten. Ich verfolge die Meldung und möchte die meisten Probleme innerhalb von drei Werktagen lösen.',
      'Se um recurso parar de funcionar, relate em {link} e aguarde a análise antes de avaliar o script. Vou acompanhar e buscar resolver a maioria dos problemas em até três dias úteis.',
   ],
   feedbackLinkText: [
      'feedback section', '反馈区', 'フィードバック欄', '피드백 게시판', 'sección de comentarios', 'section de retours', 'Feedbackbereich', 'seção de feedback',
   ],
   report: [
      'Include your browser and version, script version, reproduction steps and a screenshot with sensitive details removed. Do not include credentials, private messages or account tokens.',
      '请附浏览器及版本、脚本版本、复现步骤和已脱敏截图。不要发送登录凭据、私信或账号令牌。',
      'ブラウザーとバージョン、スクリプトのバージョン、再現手順、機密情報を隠したスクリーンショットを添えてください。認証情報、DM、アカウントトークンは送らないでください。',
      '브라우저 및 버전, 스크립트 버전, 재현 단계, 민감 정보를 가린 스크린샷을 포함하세요. 로그인 정보, 비공개 메시지 또는 계정 토큰은 보내지 마세요.',
      'Incluye el navegador y su versión, la versión del script, los pasos para reproducirlo y una captura sin datos sensibles. No incluyas credenciales, mensajes privados ni tokens de cuenta.',
      'Indiquez votre navigateur et sa version, la version du script, les étapes de reproduction et une capture expurgée des données sensibles. N’incluez ni identifiants, ni messages privés, ni jetons de compte.',
      'Nennen Sie Browser und Version, Skriptversion, Reproduktionsschritte und einen Screenshot ohne vertrauliche Details. Keine Zugangsdaten, privaten Nachrichten oder Kontotoken mitsenden.',
      'Inclua navegador e versão, versão do script, etapas de reprodução e uma captura sem dados sensíveis. Não envie credenciais, mensagens privadas ou tokens da conta.',
   ],
   archiveTitle: [
      'Previous interface (1.0.x)', '旧版界面存档（1.0.x）', '旧版画面（1.0.x）', '이전 화면(1.0.x)', 'Interfaz anterior (1.0.x)', 'Ancienne interface (1.0.x)', 'Frühere Oberfläche (1.0.x)', 'Interface anterior (1.0.x)',
   ],
   archive: [
      'These screenshots show the previous interface. Some features have since changed.',
      '下图展示旧版界面，部分功能此后已有调整。',
      '以下は旧版の画面です。一部の機能はその後変更されています。',
      '아래 이미지는 이전 화면입니다. 일부 기능은 이후 변경되었습니다.',
      'Estas capturas muestran la interfaz anterior. Algunas funciones han cambiado desde entonces.',
      'Ces captures montrent l’ancienne interface. Certaines fonctions ont changé depuis.',
      'Diese Screenshots zeigen die frühere Oberfläche. Einige Funktionen wurden inzwischen geändert.',
      'Estas capturas mostram a interface anterior. Alguns recursos foram alterados desde então.',
   ],
} as const satisfies Record<string, Row>;

const text = (locale: Locale, key: keyof typeof readme) => readme[key][locales.indexOf(locale)];

function paragraph(title: string, body: string, color: string): string {
   return `<p><strong style="color:${color};">${title}</strong>　${body}</p>`;
}

export function renderReadme(locale: Locale, version: string): string {
   const index = locales.indexOf(locale);
   const feedbackLocale = locale === 'pt-BR' ? 'pt-BR' : locale;
   const imageLocale = locale === 'zh-CN' ? 'zh-CN' : 'en';
   const showcaseBase = `https://raw.githubusercontent.com/Kane-Kuroneko/userscripts/dc20ecc4b86e71beb5522f1e6e14bf4ba542ee06/projects/twitter-ninja/release/showcase/${imageLocale}`;
   const images = [
      ['01-drawer.jpg', 'preview-01-drawer.jpg'],
      ['02-gallery.jpg', 'preview-02-gallery.jpg'],
      ['03-profile-actions.jpg', 'preview-03-profile-actions.jpg'],
      ['04-settings.jpg', 'preview-04-settings.jpg'],
   ] as const;
   const alt = [
      ['Side panel and replies', '侧栏阅读与回复', 'サイドパネルと返信', '사이드 패널과 답글', 'Panel y respuestas', 'Volet et réponses', 'Seitenleiste und Antworten', 'Painel e respostas'],
      ['Media gallery', '媒体画廊', 'メディアギャラリー', '미디어 갤러리', 'Galería multimedia', 'Galerie de médias', 'Mediengalerie', 'Galeria de mídia'],
      ['Author details', '作者资料', '作者情報', '작성자 정보', 'Datos del autor', 'Informations sur l’auteur', 'Autorendaten', 'Dados do autor'],
      ['Settings', '设置', '設定', '설정', 'Ajustes', 'Réglages', 'Einstellungen', 'Configurações'],
   ] as const;
   const rows = images.map(([full, preview], item) => {
      const description = alt[item][index];
      return `<a href="${showcaseBase}/${full}"><img src="${showcaseBase}/${preview}" alt="${description}" width="520"></a>`;
   });
   const heading = `<img src="${falconIcon}" alt="Twitter Ninja" width="36" height="36" align="middle"> <strong style="color:#35566e;">Twitter Ninja</strong> · ${text(locale, 'tagline')}`;
   const feedbackLink = `https://greasyfork.org/${feedbackLocale}/scripts/611400-twitter-ninja/feedback`;
   return [
      `<p>${heading}</p>`,
      paragraph(text(locale, 'changesTitle').replace('{version}', version), text(locale, 'changes').replace('{version}', version), '#8a6742'),
      paragraph(text(locale, 'interactionsTitle'), text(locale, 'interactions'), '#8a6742'),
      `<h3><strong style="color:#35566e;">${text(locale, 'features')}</strong></h3>`,
      paragraph(`📖 ${text(locale, 'readingTitle')}`, text(locale, 'reading'), '#35566e'),
      paragraph(`↗️ ${text(locale, 'actionsTitle')}`, text(locale, 'actions'), '#35566e'),
      paragraph(`🖼️ ${text(locale, 'mediaTitle')}`, text(locale, 'media'), '#456658'),
      paragraph(`👤 ${text(locale, 'authorTitle')}`, text(locale, 'author'), '#35566e'),
      paragraph(`◌ ${text(locale, 'visibilityTitle')}`, text(locale, 'visibility'), '#35566e'),
      paragraph(`⚙️ ${text(locale, 'automationTitle')}`, text(locale, 'automation'), '#8a6742'),
      `<h3><strong style="color:#456658;">${text(locale, 'installTitle')}</strong></h3>`,
      `<p>${text(locale, 'install')}</p>`,
      `<p>${text(locale, 'settings')}</p>`,
      `<h3><strong style="color:#456658;">${text(locale, 'privacyTitle')}</strong></h3>`,
      `<p>${text(locale, 'privacy')}</p>`,
      `<h3><strong style="color:#8a6742;">${text(locale, 'safetyTitle')}</strong></h3>`,
      `<p>${text(locale, 'safety')}</p>`,
      `<p><strong style="color:#8a6742;">${text(locale, 'acceptance')}</strong></p>`,
      `<h3><strong style="color:#35566e;">${text(locale, 'betaTitle')}</strong></h3>`,
      `<p>${text(locale, 'beta')}</p>`,
      `<p>${text(locale, 'feedback').replace('{link}', `<a href="${feedbackLink}"><strong style="color:#426d8a;">${text(locale, 'feedbackLinkText')}</strong></a>`)}</p>`,
      `<p>${text(locale, 'report')}</p>`,
      `<h3><strong style="color:#35566e;">${text(locale, 'archiveTitle')}</strong></h3>`,
      `<p>${text(locale, 'archive')}</p>`,
      `<p>${rows[0]} ${rows[1]}</p>`,
      `<p>${rows[2]} ${rows[3]}</p>`,
   ].join('\n');
}
