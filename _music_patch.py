# -*- coding: utf-8 -*-
import re

# ============ main.html ============
p = 'main.html'
s = open(p, encoding='utf-8').read()

def rep(old, new, cnt=1):
    global s
    n = s.count(old)
    print(f"{n}x {old[:55]}")
    s = s.replace(old, new)

# --- extend shared screen selectors (bg-screen -> + music-screen) ---
rep('.bg-screen {', '.bg-screen, .music-screen {')
rep('.bg-screen.open {', '.bg-screen.open, .music-screen.open {')
rep('.bg-screen.opm-genie {', '.bg-screen.opm-genie, .music-screen.opm-genie {')
rep('.bg-screen:not(.open):not(.opm-genie)', '.bg-screen:not(.open):not(.opm-genie), .music-screen:not(.open):not(.opm-genie)')
rep('.ai-screen, .bg-screen {', '.ai-screen, .bg-screen, .music-screen {')
rep('.ai-screen.open, .bg-screen.open,', '.ai-screen.open, .bg-screen.open, .music-screen.open,')
rep('.ai-screen.opm-genie, .bg-screen.opm-genie {', '.ai-screen.opm-genie, .bg-screen.opm-genie, .music-screen.opm-genie {')
rep('.bg-screen::after,', '.bg-screen::after, .music-screen::after,')
# theme background lists: bare ".ai-screen {" followed by background:
s2, n = re.subn(r'\.ai-screen(\s*\{\s*background)', r'.ai-screen, .music-screen\1', s)
print('theme bg lists patched:', n)
s = s2
# hide seasonal deco when music screen open
s2, n = re.subn(r'\.ai-screen\)\.open', '.ai-screen, .music-screen).open', s)
print('deco :is lists:', n)
s = s2
s2, n = re.subn(r'\.ai-screen, \.game-player\)\.open', '.ai-screen, .music-screen, .game-player).open', s)
print('deco has() lists:', n)
s = s2

# --- music screen CSS (own style block before the screen div) ---
CSS = '''<style id="ui-music">
.music-screen{position:fixed;inset:0;z-index:200;display:flex;flex-direction:column;background:#09090f;transform:translateY(100%);transition:transform .4s cubic-bezier(.22,1,.36,1)}
.music-screen.open{transform:translateY(0)}
.music-screen.opm-genie{visibility:visible}
.music-screen:not(.open):not(.opm-genie){visibility:hidden}
.music-chips{display:flex;gap:8px;padding:12px clamp(20px,4vw,44px) 0;flex-shrink:0}
.music-chip{background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.09);color:rgba(255,255,255,.6);border-radius:999px;padding:7px 16px;font:inherit;font-size:12px;cursor:pointer;transition:.15s}
.music-chip:hover{color:#fff}
.music-chip.on{background:#8b7cf6;border-color:#8b7cf6;color:#fff}
.music-scroll{flex:1;min-height:0;overflow-y:auto;overflow-anchor:none;scrollbar-width:thin;scrollbar-color:#1a1a28 transparent}
.music-wrap{max-width:920px;margin:0 auto;padding:14px clamp(20px,4vw,44px) 120px}
.music-row{display:flex;align-items:center;gap:14px;padding:9px 10px;border-radius:12px;cursor:pointer;transition:background .15s}
.music-row:hover{background:rgba(255,255,255,.05)}
.music-row-cover{width:46px;height:46px;border-radius:9px;object-fit:cover;background:#1a1a28;flex-shrink:0}
.music-row-main{flex:1;min-width:0}
.music-row-title{font-size:14px;font-weight:500;color:rgba(255,255,255,.88);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.music-row-artist{font-size:12px;color:rgba(255,255,255,.42);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-top:2px}
.music-row-dur{font-size:12px;color:rgba(255,255,255,.35);font-variant-numeric:tabular-nums;flex-shrink:0}
.music-row-like{background:none;border:none;color:rgba(255,255,255,.28);cursor:pointer;padding:6px;display:flex;align-items:center;flex-shrink:0}
.music-row-like:hover{color:#f472b6}
.music-row-like.on{color:#f472b6}
.music-row-like svg{width:16px;height:16px;fill:currentColor}
.music-row-playing .music-row-title{color:#a78bfa}
.music-empty{padding:70px 0;text-align:center;color:rgba(255,255,255,.35);font-size:14px}
.music-player{position:absolute;left:0;right:0;bottom:0;display:flex;align-items:center;gap:14px;padding:10px clamp(20px,4vw,44px);background:rgba(10,10,17,.85);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);border-top:1px solid rgba(255,255,255,.07);z-index:5}
.music-p-cover{width:44px;height:44px;border-radius:9px;object-fit:cover;background:#1a1a28;flex-shrink:0}
.music-p-info{width:190px;min-width:0;flex-shrink:0}
.music-p-title{font-size:13px;font-weight:600;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.music-p-artist{font-size:11px;color:rgba(255,255,255,.45);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-top:1px}
.music-p-controls{display:flex;align-items:center;gap:4px;margin-left:auto;flex-shrink:0}
.music-p-btn{background:none;border:none;color:rgba(255,255,255,.75);cursor:pointer;padding:8px;display:flex;align-items:center;justify-content:center;border-radius:50%;transition:.15s}
.music-p-btn:hover{color:#fff;background:rgba(255,255,255,.07)}
.music-p-btn svg{width:20px;height:20px;fill:currentColor}
.music-p-play{background:#8b7cf6;color:#fff;width:38px;height:38px}
.music-p-play:hover{background:#a78bfa;color:#fff}
.music-p-play svg{width:16px;height:16px}
.music-p-prog{display:flex;align-items:center;gap:10px;width:170px;flex-shrink:0}
.music-p-bar{flex:1;height:4px;border-radius:99px;background:rgba(255,255,255,.14);cursor:pointer;position:relative}
.music-p-fill{position:absolute;left:0;top:0;bottom:0;border-radius:99px;background:#8b7cf6;width:0%}
.music-p-time{font-size:11px;color:rgba(255,255,255,.45);font-variant-numeric:tabular-nums;min-width:38px;text-align:right}
@media(max-width:760px){.music-p-info{width:96px}.music-p-prog{width:80px}}
</style>

<div class="music-screen" id="musicScreen">
        <div class="screen-header">
            <div class="screen-header-left" onclick="closeMusic()" style="cursor:default">
                <span class="screen-header-title" role="img"><img class="hdr-logo" src="phoenix.png" style="height:1em;width:auto;vertical-align:-0.15em"></span>
                <span class="screen-header-sub">music</span>
            </div>
            <div class="effects-search-bar">
                <svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
                <input class="effects-search-input" id="musicSearch" type="text" placeholder="Search songs or artists…" autocomplete="off"/>
            </div>
            <button class="screen-minimize-btn" onclick="closeMusic()">
                <svg viewBox="0 0 24 24"><path d="M19 9l-7 7-7-7"/></svg>
            </button>
        </div>
        <div class="music-chips" id="musicChips">
            <button class="music-chip on" data-mv="trending" type="button">Trending</button>
            <button class="music-chip" data-mv="liked" type="button">Liked</button>
        </div>
        <div class="music-scroll" id="musicScroll">
            <div class="music-wrap" id="musicWrap">
                <div class="music-list" id="musicList"></div>
            </div>
        </div>
        <div class="music-player" id="musicPlayer">
            <img class="music-p-cover" id="musicPCover" alt=""/>
            <div class="music-p-info">
                <div class="music-p-title" id="musicPTitle">Nothing playing</div>
                <div class="music-p-artist" id="musicPArtist">pick a song</div>
            </div>
            <div class="music-p-prog" id="musicPProg">
                <div class="music-p-bar" id="musicPBar"><div class="music-p-fill" id="musicPFill"></div></div>
                <span class="music-p-time" id="musicPTime">0:00</span>
            </div>
            <div class="music-p-controls">
                <button class="music-p-btn" id="musicPrev" type="button" title="Previous"><svg viewBox="0 0 24 24"><path d="M19 20 9 12l10-8z"/><path d="M5 19V5"/></svg></button>
                <button class="music-p-btn music-p-play" id="musicPlay" type="button" title="Play"><svg viewBox="0 0 24 24" id="musicPlayIco"><path id="musicPlayPath" d="M8 5v14l11-7z"/></svg></button>
                <button class="music-p-btn" id="musicNext" type="button" title="Next"><svg viewBox="0 0 24 24"><path d="M5 4l10 8-10 8z"/><path d="M19 5v14"/></svg></button>
            </div>
        </div>
    </div>
'''

anchor = '    <nav class="bottom-nav" id="bottomNav">'
assert s.count(anchor) == 1
s = s.replace(anchor, CSS + '\n' + anchor)

# --- nav button after navMovies ---
nav_anchor = '''            <button class="nav-item" id="navEffects" onclick="openEffects()">'''
music_btn = '''            <button class="nav-item" id="navMusic" onclick="openMusic()">
                <svg viewBox="0 0 24 24" stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="currentColor">
                    <path d="M9 18V5l12-2v13" />
                    <circle cx="6" cy="18" r="3" />
                    <circle cx="18" cy="16" r="3" />
                </svg>
                Music
            </button>
'''
assert s.count(nav_anchor) == 1
s = s.replace(nav_anchor, music_btn + nav_anchor)

open(p, 'w', encoding='utf-8').write(s)
print('main.html done')
