import type { Locale } from '../i18n/catalog';

// zh-TW localizes the listing only. The UI resolves Chinese locales to zh-CN.
export const publication = {
   en: {
      name: 'Twitter Ninja · Side Panel Reader & Media Downloads for X',
      description: 'Open tweets and replies in a side panel without leaving your X/Twitter timeline. The sidebar reader remembers your place in a thread. Check follow status, zoom in on photos and download images or available MP4 videos from the gallery.',
   },
   'zh-CN': {
      name: 'X（推特）增强：侧栏阅读与媒体下载 · Twitter Ninja',
      description: '点击推文，留在 X/Twitter 时间线上看评论。在侧栏逐层打开回复和引用，返回时保留阅读位置。可查看作者简介和关注关系，在画廊缩放图片，下载选中的图片和可用的 MP4 视频。',
   },
   'zh-TW': {
      name: 'X（推特）增強：側欄閱讀與媒體下載 · Twitter Ninja',
      description: '點選 X/Twitter 時間軸上的貼文，在側欄逐層查看回覆和引用，返回時保留閱讀位置。可查看作者簡介與跟隨關係、放大相片，並下載選取的圖片和可用的 MP4 影片。中文介面採用簡體中文。',
   },
   ja: {
      name: 'Xのサイドパネルで返信を読む・画像と動画をダウンロード · Twitter Ninja',
      description: 'X（旧Twitter）のタイムラインを離れずに、ツイートの返信や引用をサイドパネルでたどれます。フォロー関係を確認したり、ギャラリーで画像を拡大したり、画像や保存可能なMP4動画をダウンロードしたりできます。',
   },
   ko: {
      name: 'X 사이드 패널에서 답글 읽기 및 미디어 다운로드 · Twitter Ninja',
      description: 'X(트위터) 타임라인을 벗어나지 않고 사이드 패널에서 답글과 인용 게시물을 읽어 보세요. 팔로우 관계를 확인하고 갤러리에서 사진을 확대하거나 사진과 저장 가능한 MP4 동영상을 다운로드할 수 있습니다.',
   },
   es: {
      name: 'Respuestas en un panel lateral y descargas en X · Twitter Ninja',
      description: 'Lee respuestas y citas en un panel lateral sin salir de tu cronología de X (Twitter). Consulta quién te sigue, amplía fotos y descarga imágenes o vídeos MP4 disponibles desde la galería.',
   },
   fr: {
      name: 'Réponses en volet latéral et téléchargement de médias sur X · Twitter Ninja',
      description: 'Lisez les réponses et les citations dans un volet latéral sans quitter votre fil X (Twitter). Voyez qui vous suit, agrandissez les photos et téléchargez les images ou les vidéos MP4 disponibles dans la galerie.',
   },
   de: {
      name: 'X: Antworten in der Seitenleiste und Medien-Downloads · Twitter Ninja',
      description: 'Lies Antworten und Zitate in der Seitenleiste, ohne deine Timeline auf X (Twitter) zu verlassen. Sieh nach, wer dir folgt, vergrößere Fotos und lade Bilder oder verfügbare MP4-Videos aus der Galerie herunter.',
   },
   'pt-BR': {
      name: 'Respostas no painel lateral e download de mídia no X · Twitter Ninja',
      description: 'Leia respostas e citações em um painel lateral sem sair da timeline do X (Twitter). Veja quem segue você, amplie fotos e baixe imagens ou vídeos MP4 disponíveis na galeria.',
   },
} satisfies Record<Locale | 'zh-TW', { name: string; description: string }>;
