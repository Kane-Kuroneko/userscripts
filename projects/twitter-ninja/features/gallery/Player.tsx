/**
 * 画廊里的视频控件，对齐官方 VideoPlayerDefaultUI：
 * 居中播放、进度、剩余时间、音量、倍速、画中画、全屏。动图只静音循环，没有控制条。
 * 地址只用调用方已经拿到的 mp4。不挂 VideoPlayerEventsUI，也不请求 GraphQL。
 */

import React, { useEffect, useRef, useState } from 'react';
import { Gauge, Maximize, Minimize, Pause, PictureInPicture2, Play, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { randomMs } from '../../core/timing';
import { t } from '../../i18n';
import type { GallerySlide } from './media';
import { PLAYBACK_RATES, playableVideoUrl, playbackLabel } from './playback';

export function GalleryPlayer({ slide, active, startAt = 0 }: { slide: GallerySlide; active: boolean; startAt?: number }) {
   const gif = slide.kind === 'gif';
   const src = playableVideoUrl(slide.full || slide.downloadUrl);
   const rootRef = useRef<HTMLDivElement>(null);
   const videoRef = useRef<HTMLVideoElement>(null);
   const seeking = useRef(false);
   const holdPlay = useRef(false);
   const ignoreClickUntil = useRef(0);
   const started = useRef(false);
   const starting = useRef(false);
   const initialAt = useRef(startAt);
   const [paused, setPaused] = useState(false);
   const [ended, setEnded] = useState(false);
   const [current, setCurrent] = useState(startAt);
   const [duration, setDuration] = useState(0);
   const [muted, setMuted] = useState(gif);
   const [volume, setVolume] = useState(1);
   const [rate, setRate] = useState(1);
   const [hover, setHover] = useState(false);
   const [settings, setSettings] = useState(false);
   const [fullscreen, setFullscreen] = useState(false);
   const [pip, setPip] = useState(false);

   useEffect(() => {
      const root = rootRef.current;
      if (!root) return;
      const onFullscreen = () => setFullscreen(document.fullscreenElement === root);
      document.addEventListener('fullscreenchange', onFullscreen);
      return () => document.removeEventListener('fullscreenchange', onFullscreen);
   }, [src]);

   useEffect(() => {
      const video = videoRef.current;
      if (!video) return;
      const onEnterPictureInPicture = () => setPip(true);
      const onLeavePictureInPicture = () => setPip(false);
      video.addEventListener('enterpictureinpicture', onEnterPictureInPicture);
      video.addEventListener('leavepictureinpicture', onLeavePictureInPicture);
      return () => {
         video.removeEventListener('enterpictureinpicture', onEnterPictureInPicture);
         video.removeEventListener('leavepictureinpicture', onLeavePictureInPicture);
      };
   }, [src]);

   useEffect(() => {
      const video = videoRef.current;
      if (!video) return;
      if (!active) {
         video.pause();
         return;
      }
      let cancel = false;
      const begin = () => {
         if (cancel) return;
         const node = videoRef.current;
         if (!node) return;
         if (!started.current) {
            started.current = true;
            if (gif) {
               node.muted = true;
               node.loop = true;
            }
            if (initialAt.current > 0) {
               starting.current = true;
               node.currentTime = initialAt.current;
               setCurrent(initialAt.current);
               node.addEventListener('seeked', () => {
                  starting.current = false;
                  void node.play().catch(() => setPaused(true));
               }, { once: true });
               return;
            }
         }
         void node.play().catch(() => setPaused(true));
      };
      if (video.readyState >= 1) begin();
      else video.addEventListener('loadedmetadata', begin, { once: true });
      return () => {
         cancel = true;
         video.removeEventListener('loadedmetadata', begin);
      };
   }, [active, gif, src]);

   useEffect(() => {
      if (!active || gif) return;
      const onKey = (event: KeyboardEvent) => {
         if (event.key !== ' ' && event.code !== 'Space') return;
         const target = event.target;
         if (target instanceof Element && target.closest('input, textarea, select, button, a')) return;
         event.preventDefault();
         const video = videoRef.current;
         if (!video) return;
         if (video.paused) void video.play();
         else video.pause();
      };
      document.addEventListener('keydown', onKey);
      return () => document.removeEventListener('keydown', onKey);
   }, [active, gif]);

   const moveSeek = (value: string) => {
      const video = videoRef.current;
      const next = Number(value);
      if (!video || !Number.isFinite(next)) return;
      video.currentTime = next;
      setCurrent(next);
      setEnded(false);
   };
   const finishSeek = () => {
      if (!seeking.current) return;
      seeking.current = false;
      ignoreClickUntil.current = performance.now() + randomMs(320, 440);
      const video = videoRef.current;
      if (holdPlay.current && video) void video.play().catch(() => setPaused(true));
   };
   const togglePlay = () => {
      const video = videoRef.current;
      if (!video || !src) return;
      if (video.ended) video.currentTime = 0;
      if (video.paused) void video.play();
      else video.pause();
   };
   const toggleMute = () => {
      const video = videoRef.current;
      if (!video) return;
      video.muted = !video.muted;
      if (!video.muted && video.volume === 0) video.volume = 1;
   };
   const togglePip = async () => {
      const video = videoRef.current;
      if (!video || !document.pictureInPictureEnabled) return;
      if (document.pictureInPictureElement === video) {
         await document.exitPictureInPicture();
         return;
      }
      video.muted = false;
      await video.requestPictureInPicture();
   };
   const toggleFullscreen = async () => {
      const root = rootRef.current;
      if (!root) return;
      if (document.fullscreenElement === root) await document.exitFullscreen();
      else await root.requestFullscreen();
   };

   const length = Number.isFinite(duration) ? duration : 0;
   const showBar = !gif && src && (paused || hover || settings || fullscreen);
   const detailed = hover && !paused;
   const timeText = playbackLabel(current, length, detailed);
   const PlayIcon = ended ? RotateCcw : paused ? Play : Pause;

   return (
      <div
         className="tn-player"
         ref={rootRef}
         data-gif={gif || undefined}
         onMouseEnter={() => setHover(true)}
         onMouseLeave={() => { setHover(false); setSettings(false); }}
      >
         {src ? <video
            ref={videoRef}
            className="tn-player-video"
            src={src}
            poster={slide.thumb || undefined}
            playsInline
            preload="metadata"
            loop={gif}
            muted={gif}
            onClick={event => {
               if (seeking.current || performance.now() < ignoreClickUntil.current) {
                  event.preventDefault();
                  event.stopPropagation();
                  return;
               }
               togglePlay();
            }}
            onPlay={() => { setPaused(false); setEnded(false); }}
            onPause={() => {
               if (starting.current) return;
               if (seeking.current && holdPlay.current) {
                  const video = videoRef.current;
                  if (video) void video.play();
                  return;
               }
               setPaused(true);
            }}
            onEnded={() => { if (!gif) { setEnded(true); setPaused(true); } }}
            onTimeUpdate={event => { if (!seeking.current) setCurrent(event.currentTarget.currentTime); }}
            onDurationChange={event => setDuration(event.currentTarget.duration)}
            onVolumeChange={event => { setMuted(event.currentTarget.muted); setVolume(event.currentTarget.volume); }}
            onRateChange={event => setRate(event.currentTarget.playbackRate)}
         /> : slide.thumb ? <img className="tn-player-video" src={slide.thumb} alt="" draggable={false} /> : null}
         {src && (
            <div className="tn-player-chrome">
               {(paused || ended) && (
                  <button type="button" className="tn-player-play" aria-label={ended ? t('replay') : t('play')} onClick={togglePlay}>
                     <PlayIcon size={28} />
                  </button>
               )}
               {showBar && (
                  <div className="tn-player-bar">
                     <input
                        className="tn-player-seek"
                        type="range"
                        min={0}
                        max={length}
                        step={0.1}
                        value={Math.min(current, length || 0)}
                        aria-label={t('seek')}
                        onPointerDown={event => {
                           event.stopPropagation();
                           const video = videoRef.current;
                           seeking.current = true;
                           holdPlay.current = !!video && !video.paused && !video.ended;
                           event.currentTarget.setPointerCapture(event.pointerId);
                        }}
                        onInput={event => moveSeek(event.currentTarget.value)}
                        onChange={event => moveSeek(event.currentTarget.value)}
                        onPointerUp={event => { event.stopPropagation(); finishSeek(); }}
                        onLostPointerCapture={finishSeek}
                        onClick={event => event.stopPropagation()}
                     />
                     <div className="tn-player-row">
                        <button type="button" className="tn-player-icon" aria-label={paused ? t('play') : t('pause')} onClick={togglePlay}>
                           <PlayIcon size={18} />
                        </button>
                        <span className="tn-player-time">{detailed ? timeText : t('remaining', { time: timeText })}</span>
                        <label className="tn-player-volume">
                           <span className="tn-player-sr">{t('volume')}</span>
                           <input
                              type="range"
                              min={0}
                              max={1}
                              step={0.05}
                              value={muted ? 0 : volume}
                              aria-label={t('volume')}
                              onChange={event => {
                                 const video = videoRef.current;
                                 if (!video) return;
                                 const next = Number(event.target.value);
                                 video.volume = next;
                                 video.muted = next === 0;
                              }}
                           />
                        </label>
                        <button type="button" className="tn-player-icon" aria-label={muted ? t('unmute') : t('mute')} onClick={toggleMute}>
                           {muted || volume === 0 ? <VolumeX size={18} /> : <Volume2 size={18} />}
                        </button>
                        <div className="tn-player-settings">
                           <button type="button" className="tn-player-icon" aria-label={t('playbackSpeed')} aria-expanded={settings} onClick={() => setSettings(open => !open)}>
                              <Gauge size={18} />
                           </button>
                           {settings && (
                              <div className="tn-player-rates" role="menu">
                                 {PLAYBACK_RATES.map(item => (
                                    <button key={item} type="button" role="menuitemradio" aria-checked={item === rate} onClick={() => { if (videoRef.current) videoRef.current.playbackRate = item; setSettings(false); }}>
                                       {item}×
                                    </button>
                                 ))}
                              </div>
                           )}
                        </div>
                        {typeof document !== 'undefined' && document.pictureInPictureEnabled && (
                           <button type="button" className="tn-player-icon" aria-label={t('pictureInPicture')} aria-pressed={pip} onClick={() => void togglePip()}>
                              <PictureInPicture2 size={18} />
                           </button>
                        )}
                        <button type="button" className="tn-player-icon" aria-label={fullscreen ? t('exitFullScreen') : t('fullScreen')} onClick={() => void toggleFullscreen()}>
                           {fullscreen ? <Minimize size={18} /> : <Maximize size={18} />}
                        </button>
                     </div>
                  </div>
               )}
            </div>
         )}
      </div>
   );
}
