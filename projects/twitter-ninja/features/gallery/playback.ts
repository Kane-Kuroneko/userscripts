/**
 * 官方 VideoPlayerDefaultUI 的时间与倍速。
 * 只接受页面或实体里已经有的直链文件，不接受 m3u8，也不接受 blob。
 */

export const PLAYBACK_RATES = [0.25, 0.5, 0.75, 1, 1.25, 1.5, 1.75, 2] as const;

export function playableVideoUrl(url: string): string {
   try {
      const parsed = new URL(url);
      if (parsed.origin !== 'https://video.twimg.com' || parsed.username || parsed.password) return '';
      return /\.mp4$/i.test(parsed.pathname) ? url : '';
   } catch {
      return '';
   }
}

export function formatClock(seconds: number): string {
   if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
   const whole = Math.floor(seconds);
   const hours = Math.floor(whole / 3600);
   const minutes = Math.floor((whole % 3600) / 60);
   const secs = whole % 60;
   const pad = (value: number) => String(value).padStart(2, '0');
   return hours > 0 ? `${hours}:${pad(minutes)}:${pad(secs)}` : `${minutes}:${pad(secs)}`;
}

/** 从帖子播放器接过来的进度。刚开头或已经到结尾时从 0 开始。 */
export function continuationTime(current: number, duration = Number.NaN): number {
   if (!Number.isFinite(current) || current < 0.2) return 0;
   if (Number.isFinite(duration) && duration > 0 && current > duration - 0.2) return 0;
   return current;
}

/** 未悬停时显示剩余时间；悬停且正在播放时显示当前 / 总长。与官方 VOD 标签一致。 */
export function playbackLabel(current: number, duration: number, detailed: boolean): string {
   if (!Number.isFinite(duration) || duration <= 0) return formatClock(0);
   const now = Number.isFinite(current) ? Math.min(Math.max(current, 0), duration) : 0;
   if (detailed) return `${formatClock(now)} / ${formatClock(duration)}`;
   return formatClock(duration - now);
}
