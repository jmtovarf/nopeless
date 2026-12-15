// A Plus letter can carry one song: a Spotify or YouTube link, kept as { kind, id }. Used by the server and the pages.
(function (out) {
  out.readSong = function (link) {
    let u;
    try { u = new URL(String(link || '').trim()); } catch (e) { return null; }
    if (u.protocol !== 'https:' && u.protocol !== 'http:') return null;
    const host = u.hostname.replace(/^(www|m|music)\./, ''), parts = u.pathname.split('/').filter(Boolean);
    if (host === 'open.spotify.com') {
      const at = parts.findIndex(x => ['track', 'album', 'playlist'].includes(x));
      if (at >= 0 && /^[A-Za-z0-9]{10,40}$/.test(parts[at + 1] || '')) return { kind: 'spotify', id: `${parts[at]}/${parts[at + 1]}` };
    }
    const yt = host === 'youtu.be' ? parts[0] : host === 'youtube.com' ? (parts[0] === 'watch' ? u.searchParams.get('v') : ['shorts', 'embed', 'live'].includes(parts[0]) ? parts[1] : '') : '';
    if (/^[\w-]{11}$/.test(yt || '')) return { kind: 'youtube', id: yt };
    return null;
  };
  // The player is only loaded when someone presses play, so nothing reaches Spotify or YouTube before that.
  out.songPlayer = s => s.kind === 'spotify'
    ? { src: `https://open.spotify.com/embed/${s.id}?utm_source=generator`, height: 80 }
    : { src: `https://www.youtube-nocookie.com/embed/${s.id}?autoplay=1&rel=0`, height: 170 };
})(typeof module === 'object' ? module.exports : window);
