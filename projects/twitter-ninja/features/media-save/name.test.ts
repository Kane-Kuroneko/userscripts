import assert from 'node:assert/strict';
import test from 'node:test';
import { dayStamp, displayNameFromLeaves, downloadNames, mediaIdentity, mediaTail, sanitizeFilePart } from './name';

const video = 'https://video.twimg.com/amplify_video/2133011585178185728/vid/avc1/720x720/H-QnGAlD1_kIQrpR.mp4?tag=29';
const poster = 'https://pbs.twimg.com/amplify_video_thumb/2133011585178185728/img/WuAQdjMVhc1ULwVN?format=jpg&name=small';
const photo = 'https://pbs.twimg.com/media/AbCdEfGh?format=jpg&name=orig';

test('a video poster and its mp4 share one identity, and the file uses the last six characters', () => {
   assert.equal(mediaIdentity(poster), mediaIdentity(video));
   assert.equal(mediaTail(video), '185728');
   assert.equal(mediaIdentity(photo), 'AbCdEfGh');
   assert.equal(mediaTail(photo), 'CdEfGh');
   const names = downloadNames(
      [{ index: 0, url: video, kind: 'video' }],
      { name: 'Tzuyu Updates', handle: '@ctzupdates', date: '20261216' },
   );
   assert.equal(names.get(0), 'twi-Tzuyu Updates(@ctzupdates)-20261216-185728.mp4');
});

test('duplicate tails keep a sequence number and unsafe characters stay readable', () => {
   assert.equal(sanitizeFilePart('a/b:c'), 'a／b：c');
   const names = downloadNames(
      [
         { index: 0, url: 'https://pbs.twimg.com/media/xxxxaaaaAA?format=jpg', kind: 'photo' },
         { index: 2, url: 'https://pbs.twimg.com/media/yyyyyaaaaAA?format=png', kind: 'photo' },
      ],
      { name: 'Ada', handle: 'ada', date: '20261218' },
   );
   assert.equal(names.get(0), 'twi-Ada(@ada)-20261218-aaaaAA-1.jpg');
   assert.equal(names.get(2), 'twi-Ada(@ada)-20261218-aaaaAA-3.png');
   assert.equal(dayStamp('2026-12-16T12:00:00'), '20261216');
   assert.deepEqual(displayNameFromLeaves(['ivan ', ' loves yunjin', '', '@pupmotzu', '·']), { name: 'ivan loves yunjin', handle: 'pupmotzu' });
});
