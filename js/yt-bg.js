/* Muted, looping YouTube background video (no controls, cover-fit, click-through).
   ytBg(box, id, opts) -> {play, pause} or null
   opts: before (element to insert ahead of), className, overscan (default 1.18, hides YouTube's edge chrome),
         onPlaying (called once, when the video first starts). */
(function(){
  function ytBg(box, id, opts){
    if(!box || !id) return null;
    opts = opts || {};
    var over = opts.overscan || 1.18, firstPlay = true;
    var f = document.createElement('iframe');
    f.className = opts.className || 'yt-bg';
    f.title = 'Background video'; f.tabIndex = -1;
    f.setAttribute('aria-hidden', 'true');
    f.allow = 'autoplay; encrypted-media';
    f.style.cssText = 'position:absolute;top:50%;left:50%;border:0;pointer-events:none;transform:translate(-50%,-50%);';
    f.src = 'https://www.youtube-nocookie.com/embed/' + id +
      '?autoplay=1&mute=1&controls=0&loop=1&playlist=' + id +
      '&playsinline=1&rel=0&modestbranding=1&disablekb=1&iv_load_policy=3&fs=0&enablejsapi=1' +
      '&origin=' + encodeURIComponent(location.origin);
    function cover(){
      var w = box.clientWidth, h = box.clientHeight;
      if(w / h > 16 / 9){ w = w * over; h = w * 9 / 16; } else { h = h * over; w = h * 16 / 9; }
      f.style.width = Math.ceil(w) + 'px'; f.style.height = Math.ceil(h) + 'px';
    }
    var ref = opts.before || null;
    if(ref && ref.parentNode === box) box.insertBefore(f, ref); else box.appendChild(f);
    cover(); window.addEventListener('resize', cover);
    function cmd(func){ try { f.contentWindow.postMessage(JSON.stringify({event:'command', func:func, args:[]}), '*'); } catch(e){} }
    f.addEventListener('load', function(){
      try { f.contentWindow.postMessage(JSON.stringify({event:'listening', id:1}), '*'); } catch(e){}
    });
    window.addEventListener('message', function(e){
      if(e.source !== f.contentWindow) return;
      var d; try { d = typeof e.data === 'string' ? JSON.parse(e.data) : e.data; } catch(err){ return; }
      var st = d && d.info && d.info.playerState;
      if(st === 1 && firstPlay){ firstPlay = false; f.classList.add('on'); if(opts.onPlaying) opts.onPlaying(); }
    });
    return { el: f, play: function(){ cmd('playVideo'); }, pause: function(){ cmd('pauseVideo'); } };
  }
  window.ytBg = ytBg;
})();
