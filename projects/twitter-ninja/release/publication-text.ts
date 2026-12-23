import { locales, type Locale, type Row } from '../i18n/catalog';

export const publication = {
   name: ['Twitter Ninja · X Timeline Assistant', 'X 超级助手 · Twitter Ninja', 'X（Twitter）タイムラインアシスタント · Twitter Ninja', 'X(Twitter) 타임라인 도우미 · Twitter Ninja', 'Asistente para X (Twitter) · Twitter Ninja', 'Assistant de fil X (Twitter) · Twitter Ninja', 'X (Twitter) Timeline-Helfer · Twitter Ninja', 'Assistente de timeline do X (Twitter) · Twitter Ninja'],
   description: [
      'Read X/Twitter posts and replies in a side panel, check author details and follow status, and browse, play or save photos and MP4s in the gallery.',
      '在 X/Twitter 时间线侧栏阅读帖子和回复，查看作者简介与关注关系，在画廊浏览、播放和保存图片或 MP4 视频。',
      'X（Twitter）の投稿と返信をサイドパネルで読み、プロフィールやフォロー関係を確認。ギャラリーで画像や MP4 動画を閲覧・再生・保存できます。',
      'X(Twitter) 사이드 패널에서 게시물과 답글을 읽고 프로필과 팔로우 관계를 확인하세요. 갤러리에서 사진과 MP4 동영상을 보고 저장할 수 있습니다.',
      'Lee publicaciones y respuestas de X/Twitter en un panel lateral, consulta perfiles y relaciones de seguimiento y guarda fotos o MP4 de la galería.',
      'Lisez les posts et réponses de X/Twitter dans un volet latéral, consultez les profils et abonnements et enregistrez les photos ou MP4 de la galerie.',
      'X/Twitter-Beiträge und Antworten in der Seitenleiste lesen, Profile und Folgebeziehungen prüfen und Fotos oder MP4-Videos in der Galerie ansehen und speichern.',
      'Leia publicações e respostas do X/Twitter no painel lateral, veja perfis e quem segue quem e salve fotos ou vídeos MP4 da galeria.',
   ],
} as const satisfies Record<string, Row>;

export const publicationText = (locale: Locale, key: keyof typeof publication) => publication[key][locales.indexOf(locale)];
