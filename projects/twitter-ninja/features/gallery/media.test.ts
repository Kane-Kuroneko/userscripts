import assert from 'node:assert/strict';
import test from 'node:test';
import {
   canSave,
   fileName,
   meaningfulAlt,
   mediaOrdinal,
   mergeSlides,
   nestedStatusId,
   nextZoom,
   quotedStatusId,
   photoUrl,
   resistEdge,
   settleDrag,
   kindFromPoster,
   slidesFromEntity,
   tweetIdFromHref,
   type GallerySlide,
} from './media';

const photo = (downloadUrl: string): GallerySlide => ({
   kind: 'photo', thumb: downloadUrl, full: downloadUrl, downloadUrl, width: 10, height: 10, alt: '',
});

test('wheel zoom is bounded and can return to its base size', () => {
   assert.equal(nextZoom(1, -1), 1.2);
   assert.equal(nextZoom(5, -1), 5);
   assert.equal(nextZoom(1, 0), 1);
   assert.ok(nextZoom(1.2, 1) >= 1);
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

test('generic player labels are not shown as captions', () => {
   assert.equal(meaningfulAlt('Embedded video'), '');
   assert.equal(meaningfulAlt('Embedded video Embedded video'), '');
   assert.equal(meaningfulAlt('Embedded video of the launch'), 'of the launch');
   assert.equal(meaningfulAlt('a cat on the roof'), 'a cat on the roof');
});

test('an unplayed poster is a video when it has a play control, even on a plain media url', () => {
   const poster = 'https://pbs.twimg.com/media/HZvDIodXgAAzLTz?format=jpg&name=medium';
   assert.equal(kindFromPoster(poster, '', 'Play this video Embedded video'), 'video');
   assert.equal(kindFromPoster(poster, '', ''), 'photo');
   assert.equal(kindFromPoster('https://pbs.twimg.com/amplify_video_thumb/1/img/x.jpg', '', ''), 'video');
   assert.equal(kindFromPoster('https://pbs.twimg.com/tweet_video_thumb/Gif.jpg', '', ''), 'gif');
   assert.equal(kindFromPoster(poster, '', 'GIF'), 'gif');
   assert.equal(kindFromPoster(poster, '/godmitzu/status/1/video/1', ''), 'video');
});

test('a repost uses the inner video file when the outer post has none', () => {
   const slides = slidesFromEntity({
      legacy: { full_text: 'RT @ada: clip', retweeted_status_id_str: '99' },
      retweeted_status_result: {
         result: {
            __typename: 'TweetWithVisibilityResults',
            tweet: {
               rest_id: '99',
               legacy: {
                  extended_entities: {
                     media: [{
                        type: 'video',
                        media_url_https: 'https://pbs.twimg.com/ext_tw_video_thumb/1/pu/img/Cover.jpg',
                        video_info: { variants: [
                           { content_type: 'application/x-mpegURL', url: 'https://video.twimg.com/clip.m3u8' },
                           { content_type: 'video/mp4', bitrate: 832000, url: 'https://video.twimg.com/repost.mp4' },
                        ] },
                     }],
                  },
               },
            },
         },
      },
   });
   assert.equal(slides.length, 1);
   assert.equal(slides[0].kind, 'video');
   assert.equal(slides[0].downloadUrl, 'https://video.twimg.com/repost.mp4');
   assert.equal(nestedStatusId({ legacy: { retweeted_status_id_str: '99' } }), '99');
   assert.equal(nestedStatusId({ legacy: { extended_entities: { media: [] } } }), '');
});

test('a quote keeps the quoted status id from either shape', () => {
   assert.equal(quotedStatusId({ id_str: '10', quoted_status_id_str: '20', quoted_status: { id_str: '20' } }), '20');
   assert.equal(quotedStatusId({
      rest_id: '10',
      legacy: { quoted_status_id_str: '20' },
      quoted_status_result: { result: { __typename: 'TweetWithVisibilityResults', tweet: { rest_id: '20' } } },
   }), '20');
   assert.equal(quotedStatusId({ id_str: '10', quoted_status_id_str: '10' }), '');
   assert.equal(quotedStatusId({ legacy: { full_text: 'no quote' } }), '');
});
