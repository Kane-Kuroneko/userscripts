import assert from 'node:assert/strict';
import test from 'node:test';
import { continuationTime, formatClock, playableVideoUrl, playbackLabel } from './playback';

test('gallery playback uses only an already resolved media file', () => {
   assert.equal(playableVideoUrl('https://video.twimg.com/high.mp4'), 'https://video.twimg.com/high.mp4');
   assert.equal(playableVideoUrl('https://video.twimg.com/high.mp4?tag=12'), 'https://video.twimg.com/high.mp4?tag=12');
   assert.equal(playableVideoUrl('https://video.twimg.com/clip.m3u8'), '');
   assert.equal(playableVideoUrl('https://video.twimg.com/clip.m3u8?tag=12'), '');
   assert.equal(playableVideoUrl('blob:https://x.com/57d1e763'), '');
   assert.equal(playableVideoUrl(''), '');
});

test('playback time matches the official remaining and elapsed labels', () => {
   assert.equal(formatClock(0), '0:00');
   assert.equal(formatClock(65), '1:05');
   assert.equal(formatClock(3661), '1:01:01');
   assert.equal(playbackLabel(10, 70, false), '1:00');
   assert.equal(playbackLabel(10, 70, true), '0:10 / 1:10');
   assert.equal(playbackLabel(Number.NaN, 0, true), '0:00');
});

test('opening the gallery continues a clip that is already in progress', () => {
   assert.equal(continuationTime(0, 20), 0);
   assert.equal(continuationTime(0.1, 20), 0);
   assert.equal(continuationTime(12.4, 40), 12.4);
   assert.equal(continuationTime(39.9, 40), 0);
   assert.equal(continuationTime(Number.NaN, 40), 0);
});
