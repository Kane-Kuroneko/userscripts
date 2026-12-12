import assert from 'node:assert/strict';
import test from 'node:test';
import {
   canSave,
   fileName,
   mediaOrdinal,
   mergeSlides,
   photoUrl,
   resistEdge,
   settleDrag,
   slidesFromEntity,
   tweetIdFromHref,
   type GallerySlide,
} from './media';

const photo = (downloadUrl: string): GallerySlide => ({
   kind: 'photo', thumb: downloadUrl, full: downloadUrl, downloadUrl, width: 10, height: 10, alt: '',
});

test('photo urls keep the CDN file and only change the size', () => {
   const sample = 'https://x.com/godmitzu/status/2131684490506580020/photo/1';
   assert.equal(tweetIdFromHref(sample), '2131684490506580020');
   assert.equal(mediaOrdinal(sample), 1);
   assert.equal(mediaOrdinal('https://x.com/godmitzu/status/2131684490506580020'), 0);
   assert.equal(tweetIdFromHref('https://example.com/status/1/photo/2'), '');
   assert.equal(
      photoUrl('https://pbs.twimg.com/media/Ab?format=jpg&name=small', 'large'),
      'https://pbs.twimg.com/media/Ab?format=jpg&name=large',
   );
   assert.equal(photoUrl('https://pbs.twimg.com/media/Ab.jpg', 'orig'), 'https://pbs.twimg.com/media/Ab.jpg?name=orig');
   assert.equal(photoUrl('https://video.twimg.com/ext_tw_video/high.mp4', 'orig'), 'https://video.twimg.com/ext_tw_video/high.mp4');
});

test('entity media keeps photos in order and the highest mp4', () => {
   const slides = slidesFromEntity({
      extended_entities: {
         media: [
            { type: 'photo', media_url_https: 'https://pbs.twimg.com/media/One?format=jpg&name=small', original_info: { width: 1200, height: 800 }, ext_alt_text: 'cat' },
            { type: 'photo', media_url_https: 'https://pbs.twimg.com/media/Two.jpg' },
            { type: 'video', media_url_https: 'https://pbs.twimg.com/ext_tw_video_thumb/1/pu/img/Cover.jpg', video_info: { variants: [
               { content_type: 'application/x-mpegURL', url: 'https://video.twimg.com/clip.m3u8' },
               { content_type: 'video/mp4', bitrate: 256000, url: 'https://video.twimg.com/low.mp4' },
               { content_type: 'video/mp4', bitrate: 2176000, url: 'https://video.twimg.com/high.mp4' },
            ] } },
            { type: 'animated_gif', media_url_https: 'https://pbs.twimg.com/tweet_video_thumb/Gif.jpg', video_info: { variants: [
               { content_type: 'video/mp4', bitrate: 0, url: 'https://video.twimg.com/gif.mp4' },
            ] } },
         ],
      },
   });
   assert.deepEqual(slides.map(slide => slide.kind), ['photo', 'photo', 'video', 'gif']);
   assert.equal(slides[0].alt, 'cat');
   assert.equal(slides[0].downloadUrl, 'https://pbs.twimg.com/media/One?format=jpg&name=orig');
   assert.equal(slides[0].full, 'https://pbs.twimg.com/media/One?format=jpg&name=large');
   assert.equal(slides[2].downloadUrl, 'https://video.twimg.com/high.mp4');
   assert.equal(canSave(slides[2]), true);
   assert.equal(slides[3].kind, 'gif');
   assert.equal(fileName('2131684490506580020', 2, slides[2].downloadUrl, 'video'), 'x-2131684490506580020-3.mp4');
   assert.equal(fileName('2131684490506580020', 0, slides[0].downloadUrl, 'photo'), 'x-2131684490506580020-1.jpg');
});

test('drag settles on distance or a flick and resists the ends', () => {
   assert.equal(settleDrag(1, 4, -80, 400, 400), 2);
   assert.equal(settleDrag(1, 4, -30, 40, 800), 2);
   assert.equal(settleDrag(1, 4, -10, 400, 800), 1);
   assert.equal(settleDrag(0, 4, 200, 100, 800), 0);
   assert.equal(settleDrag(3, 4, -200, 100, 800), 3);
   assert.equal(resistEdge(0, 4, 100), 32);
   assert.equal(resistEdge(1, 4, 100), 100);
   assert.equal(resistEdge(3, 4, -50), -16);
});

test('video enrichment replaces a blob preview without dropping photo order', () => {
   const current = [photo('https://pbs.twimg.com/media/A.jpg?name=orig'), { kind: 'video' as const, thumb: 'https://pbs.twimg.com/cover.jpg', full: '', downloadUrl: '', width: 0, height: 0, alt: 'clip' }];
   const incoming = [photo('https://pbs.twimg.com/media/A.jpg?name=orig'), { kind: 'video' as const, thumb: '', full: 'https://video.twimg.com/high.mp4', downloadUrl: 'https://video.twimg.com/high.mp4', width: 1280, height: 720, alt: '' }];
   const merged = mergeSlides(current, incoming);
   assert.equal(merged[1].downloadUrl, 'https://video.twimg.com/high.mp4');
   assert.equal(merged[1].alt, 'clip');
   assert.equal(merged[1].thumb, 'https://pbs.twimg.com/cover.jpg');
   assert.equal(mergeSlides(current, [])[1].downloadUrl, '');
});
