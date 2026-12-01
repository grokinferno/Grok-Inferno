// ==UserScript==
// @name         Grok Inferno
// @namespace    https://github.com/grokinferno
// @version      1.0
// @description  Detects official Grok media UUIDs on X, Reddit and Discord, shows their details as thumbnails, shows media info on Grok and keeps everything in the gallery.
// @author       amu必
// @match        *://*/*
// @icon         https://raw.githubusercontent.com/grokinferno/Grok-Inferno/refs/heads/main/Assets/ico.png
// @run-at       document-start
// @grant        GM_xmlhttpRequest
// @grant        GM_addStyle
// @grant        unsafeWindow
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_deleteValue
// @grant        GM_listValues
// @grant        GM_addValueChangeListener
// @grant        GM_registerMenuCommand
// @grant        GM_openInTab
// @grant        GM_download
// @connect      grok.com
// @connect      discordapp.com
// @connect      discordapp.net
// ==/UserScript==
(function () {
  const GI_ICON_URL = 'https://raw.githubusercontent.com/grokinferno/Grok-Inferno/refs/heads/main/Assets/ico.png';
  const GI_GALLERY = (function () {
    const URL = 'https://grok.com/robots.txt#grok-inferno-gallery';
    let top = false;
    try {
      top = window.top === window.self;
    } catch (_) {}
    let isGallery = false;
    try {
      isGallery =
        location.origin === 'https://grok.com' &&
        location.pathname === '/robots.txt' &&
        location.hash === '#grok-inferno-gallery';
    } catch (_) {}
    let last = 0;
    function open() {
      if (isGallery) return;
      const now = Date.now();
      if (now - last < 800) return;
      last = now;
      try {
        GM_setValue('gallery:cmd', { op: 'close-others', from: 'cmd-' + now.toString(36), n: now });
      } catch (_) {}
      try {
        GM_openInTab(URL, { active: true, insert: true, setParent: true });
      } catch (_) {
        try {
          window.open(URL, '_blank');
        } catch (__) {}
      }
    }
    if (top && !isGallery) {
      try {
        GM_registerMenuCommand('Gallery', open, 'g');
      } catch (_) {}
    }
    if (!isGallery) {
      try {
        window.addEventListener(
          'keydown',
          function (e) {
            if (e.altKey && !e.ctrlKey && !e.metaKey && !e.shiftKey && e.code === 'KeyG' && !e.repeat) {
              e.preventDefault();
              e.stopPropagation();
              open();
            }
          },
          true
        );
      } catch (_) {}
    }
    return { open: open, isGallery: isGallery };
  })();
  const GI_SITE_ACTIVE = (function () {
    try {
      const h = location.hostname.replace(/^www\./, '').toLowerCase();
      return (
        h === 'grok.com' ||
        h.endsWith('.grok.com') ||
        h === 'x.com' ||
        h.endsWith('.x.com') ||
        h === 'twitter.com' ||
        h.endsWith('.twitter.com') ||
        h === 'reddit.com' ||
        h.endsWith('.reddit.com') ||
        h.includes('discord')
      );
    } catch (_) {
      return false;
    }
  })();
  if (!GI_SITE_ACTIVE) return;
  const ASSETS = {
    icon: GI_ICON_URL,
    galleryCss:
      ":root {\n  --bg: #0c0c0e;\n  --panel: #18181b;\n  --panel-2: #1f1f23;\n  --border: #2a2a2e;\n  --border-strong: #000000;\n  --text: #fafafa;\n  --muted: #a1a1aa;\n  --accent: #000000;\n  --accent-dim: #1a1a1a;\n  --accent-soft: rgba(0, 0, 0, 0.25);\n  --danger: #b91c1c;\n  --flame: #000000;\n  --x: #000000;\n  --reddit: #ff4500;\n  --discord: #5662f6;\n  --import: #c084fc;\n  --grok: #00d4aa;\n  --radius: 12px;\n  --shadow: 0 8px 32px rgba(0, 0, 0, 0.55);\n  font-family:\n    'Segoe UI',\n    system-ui,\n    -apple-system,\n    sans-serif;\n}\n* {\n  box-sizing: border-box;\n  margin: 0;\n  padding: 0;\n}\nbody {\n  background: var(--bg);\n  color: var(--text);\n  min-height: 100vh;\n  line-height: 1.45;\n}\n.topbar {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 1rem;\n  padding: 0.85rem 1.25rem;\n  background: var(--panel);\n  border-bottom: 1px solid var(--border);\n  position: sticky;\n  top: 0;\n  z-index: 20;\n  flex-wrap: wrap;\n}\n.brand {\n  display: flex;\n  align-items: center;\n  gap: 0.75rem;\n}\n.logo {\n  width: 40px;\n  height: 40px;\n  border-radius: 10px;\n  object-fit: cover;\n}\n.brand h1 {\n  font-size: 1.15rem;\n  font-weight: 650;\n  letter-spacing: -0.02em;\n}\n.sub {\n  font-size: 0.75rem;\n  color: var(--muted);\n}\n.actions {\n  display: flex;\n  gap: 0.45rem;\n  flex-wrap: wrap;\n}\nbutton {\n  background: #222833;\n  color: var(--text);\n  border: 1px solid var(--border);\n  border-radius: 8px;\n  padding: 0.45rem 0.85rem;\n  font-size: 0.85rem;\n  cursor: pointer;\n  transition:\n    background 0.15s,\n    border-color 0.15s,\n    transform 0.1s;\n}\nbutton:hover {\n  background: #2c3444;\n  border-color: #3d4658;\n}\nbutton:active {\n  transform: scale(0.97);\n}\nbutton.primary {\n  background: #000000;\n  border-color: #000000;\n  color: #fff;\n  font-weight: 600;\n}\nbutton.primary:hover {\n  background: #1a1a1a;\n  border-color: #333;\n}\nbutton.danger {\n  background: transparent;\n  border-color: #5a2a36;\n  color: var(--danger);\n}\nbutton.danger:hover {\n  background: #2a1218;\n}\n.toolbar {\n  display: flex;\n  align-items: center;\n  gap: 1rem;\n  padding: 0.75rem 1.25rem;\n  border-bottom: 1px solid var(--border);\n}\n#search {\n  flex: 1;\n  max-width: 420px;\n  background: var(--panel);\n  border: 1px solid var(--border);\n  border-radius: 8px;\n  padding: 0.5rem 0.85rem;\n  color: var(--text);\n  font-size: 0.9rem;\n}\n#search:focus {\n  outline: none;\n  border-color: var(--accent);\n}\nmain {\n  padding: 1.25rem;\n}\n.grid {\n  display: grid;\n  grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));\n  gap: 1rem;\n}\n.card {\n  background: var(--panel);\n  border: 1px solid var(--border);\n  border-radius: var(--radius);\n  overflow: hidden;\n  cursor: pointer;\n  transition:\n    border-color 0.15s,\n    box-shadow 0.15s;\n  display: flex;\n  flex-direction: column;\n}\n.card:hover {\n  border-color: var(--accent);\n  box-shadow: var(--shadow);\n}\n.card-media {\n  aspect-ratio: 1;\n  background: #0a0c10;\n  display: flex;\n  align-items: center;\n  justify-content: center;\n  overflow: hidden;\n  position: relative;\n}\n.card-media img,\n.card-media video {\n  width: 100%;\n  height: 100%;\n  object-fit: cover;\n}\n.card-media .placeholder {\n  color: var(--muted);\n  font-size: 0.75rem;\n  text-align: center;\n  padding: 0.5rem;\n}\n.badge {\n  position: absolute;\n  top: 8px;\n  left: 8px;\n  background: rgba(0, 0, 0, 0.72);\n  color: #fff;\n  font-size: 0.65rem;\n  font-weight: 600;\n  padding: 2px 6px;\n  border-radius: 4px;\n  text-transform: uppercase;\n  letter-spacing: 0.04em;\n}\n.badge.video {\n  background: rgba(0, 120, 200, 0.85);\n}\n.badge.origin {\n  bottom: 8px;\n  top: auto;\n  left: 8px;\n  font-size: 0.62rem;\n}\n.badge.origin.X {\n  background: #000000;\n  color: #fff;\n}\n.badge.origin.Reddit {\n  background: var(--reddit);\n}\n.badge.origin.Discord {\n  background: #5662f6;\n  color: #fff;\n}\n.badge.origin.Grok {\n  background: var(--grok);\n  color: #04150f;\n}\n.card-body {\n  padding: 0.6rem 0.7rem 0.75rem;\n  flex: 1;\n  display: flex;\n  flex-direction: column;\n  gap: 0.25rem;\n}\n.card-uuid {\n  font-family: ui-monospace, monospace;\n  font-size: 0.68rem;\n  color: var(--muted);\n  word-break: break-all;\n}\n.card-prompt {\n  font-size: 0.78rem;\n  color: var(--text);\n  display: -webkit-box;\n  -webkit-line-clamp: 2;\n  -webkit-box-orient: vertical;\n  overflow: hidden;\n}\n.empty {\n  text-align: center;\n  padding: 4rem 1rem;\n  color: var(--muted);\n}\n.empty .hint {\n  margin-top: 0.75rem;\n  font-size: 0.9rem;\n}\n\n.grid-pager {\n  flex-shrink: 0;\n  position: relative;\n  z-index: 50;\n  display: flex;\n  align-items: center;\n  justify-content: center;\n  gap: 1rem;\n  margin: 0;\n  padding: 0.65rem 1rem;\n  flex-wrap: wrap;\n  background: var(--panel);\n  border-top: 1px solid var(--border);\n  box-shadow: 0 -4px 20px rgba(0, 0, 0, 0.35);\n}\n.grid-pager.hidden {\n  display: none !important;\n}\n.pager-btn {\n  background: var(--bg, #0d1117);\n  border: 1px solid var(--border);\n  color: var(--text);\n  border-radius: 8px;\n  padding: 0.4rem 0.9rem;\n  font-size: 0.85rem;\n  cursor: pointer;\n  transition:\n    border-color 0.15s,\n    background 0.15s,\n    opacity 0.15s;\n  pointer-events: auto;\n}\n.pager-btn:hover:not(.is-off) {\n  border-color: var(--accent);\n  background: rgba(255, 255, 255, 0.04);\n}\n\n.pager-btn.is-off {\n  opacity: 0.35;\n  cursor: default;\n  pointer-events: none;\n}\n.pager-info {\n  font-size: 0.85rem;\n  color: var(--muted);\n  font-variant-numeric: tabular-nums;\n  min-width: 10rem;\n  text-align: center;\n  user-select: none;\n}\n\n.hidden {\n  display: none !important;\n}\n.modal {\n  position: fixed;\n  inset: 0;\n  z-index: 100;\n  display: flex;\n  align-items: center;\n  justify-content: center;\n  padding: 1rem;\n}\n\n.modal-backdrop {\n  position: absolute;\n  inset: 0;\n  background: rgba(0, 0, 0, 0.82);\n}\n.modal-card {\n  position: relative;\n  background: var(--panel);\n  border: 1px solid var(--border);\n  border-radius: 16px;\n  max-width: 760px;\n  width: 100%;\n  max-height: 92vh;\n  overflow: auto;\n  padding: 1.25rem 1.5rem;\n  box-shadow: var(--shadow);\n  z-index: 1;\n}\n.modal-card.small {\n  max-width: 480px;\n}\n.modal-close {\n  position: absolute;\n  top: 0.6rem;\n  right: 0.75rem;\n  z-index: 5;\n  background: transparent;\n  border: none;\n  font-size: 1.5rem;\n  color: var(--muted);\n  line-height: 1;\n  padding: 0.2rem 0.5rem;\n}\n.modal-close:hover {\n  color: var(--text);\n}\n.modal-body-media {\n  width: 100%;\n  max-height: 42vh;\n  object-fit: contain;\n  border-radius: 10px;\n  background: #000;\n  margin-bottom: 0.85rem;\n}\n.parents-row {\n  display: flex;\n  gap: 0.5rem;\n  overflow-x: auto;\n  padding: 0.35rem 0 0.75rem;\n  margin-bottom: 0.5rem;\n  border-bottom: 1px solid var(--border);\n}\n.parent-thumb {\n  flex: 0 0 auto;\n  width: 72px;\n  height: 72px;\n  border-radius: 8px;\n  overflow: hidden;\n  border: 2px solid transparent;\n  cursor: pointer;\n  background: #0a0c10;\n  position: relative;\n}\n.parent-thumb img {\n  width: 100%;\n  height: 100%;\n  object-fit: cover;\n}\n\n.parent-thumb.active {\n  border-color: #fff !important;\n  box-shadow: 0 0 0 2px rgba(255, 255, 255, 0.35);\n}\n.parent-thumb .pt-label {\n  position: absolute;\n  bottom: 0;\n  left: 0;\n  right: 0;\n  background: rgba(0, 0, 0, 0.7);\n  font-size: 0.55rem;\n  text-align: center;\n  padding: 1px 2px;\n  color: #ccc;\n}\n.parent-thumb .pt-fmt {\n  position: absolute;\n  top: 2px;\n  left: 2px;\n  background: rgba(0, 0, 0, 0.7);\n  font-size: 0.5rem;\n  font-weight: 700;\n  letter-spacing: 0.03em;\n  padding: 1px 3px;\n  border-radius: 3px;\n  color: #fff;\n  line-height: 1.2;\n}\n.parent-thumb.tip {\n  border-color: #888;\n}\n.modal-meta {\n  display: grid;\n  gap: 0.45rem;\n  font-size: 0.88rem;\n}\n.modal-meta dt {\n  color: var(--muted);\n  font-size: 0.72rem;\n  text-transform: uppercase;\n  letter-spacing: 0.04em;\n}\n.modal-meta dd {\n  word-break: break-word;\n  margin-bottom: 0.25rem;\n}\n.modal-meta a {\n  color: var(--accent);\n}\n.modal-actions {\n  display: flex;\n  justify-content: flex-end;\n  gap: 0.5rem;\n  margin-top: 1rem;\n  flex-wrap: wrap;\n}\n.toast {\n  position: fixed;\n  bottom: 1.5rem;\n  right: 1.5rem;\n  background: var(--panel);\n  border: 1px solid var(--border);\n  color: var(--text);\n  padding: 0.75rem 1.1rem;\n  border-radius: 10px;\n  box-shadow: var(--shadow);\n  z-index: 200;\n  font-size: 0.9rem;\n  animation: slideIn 0.25s ease;\n}\n.toast.ok {\n  border-color: var(--accent);\n}\n.toast.err {\n  border-color: var(--danger);\n}\n@keyframes slideIn {\n  from {\n    opacity: 0;\n    transform: translateY(12px);\n  }\n  to {\n    opacity: 1;\n    transform: translateY(0);\n  }\n}\n\n.toolbar {\n  flex-wrap: wrap;\n  gap: 0.6rem;\n}\n\n.modal-body-media.video-el {\n  width: 100%;\n  max-height: 48vh;\n  background: #000;\n  border-radius: 10px;\n}\n.video-wrap {\n  position: relative;\n  width: 100%;\n  background: #000;\n  border-radius: 12px;\n  overflow: hidden;\n}\n.video-wrap .modal-body-media.video-el {\n  display: block;\n  width: 100%;\n  max-height: 52vh;\n  margin: 0;\n}\n.video-status {\n  position: absolute;\n  left: 0.6rem;\n  bottom: 0.6rem;\n  padding: 0.2rem 0.55rem;\n  border-radius: 999px;\n  background: rgba(20, 20, 22, 0.55);\n  color: #ddd;\n  font-size: 0.7rem;\n  pointer-events: none;\n}\n.video-status[hidden] {\n  display: none;\n}\n\n.prompt-box {\n  position: relative;\n  background: var(--bg);\n  border: 1px solid var(--border);\n  border-radius: 10px;\n  padding: 0.75rem 2.5rem 0.75rem 0.85rem;\n  font-size: 0.88rem;\n  line-height: 1.45;\n  white-space: pre-wrap;\n  word-break: break-word;\n  max-height: 160px;\n  overflow-y: auto;\n  color: var(--text);\n}\n.prompt-copy {\n  position: absolute;\n  top: 8px;\n  right: 8px;\n  padding: 0.25rem 0.5rem;\n  font-size: 0.72rem;\n  border-radius: 6px;\n}\n.parents-section-label {\n  font-size: 0.7rem;\n  text-transform: uppercase;\n  letter-spacing: 0.06em;\n  color: var(--muted);\n  margin: 0.5rem 0 0.35rem;\n}\n.parents-row.mult-row {\n  border-top: 1px dashed var(--border);\n  padding-top: 0.5rem;\n}\n.parent-thumb .pt-label {\n  font-size: 0.5rem;\n  letter-spacing: 0.02em;\n}\n.modal-meta dt {\n  margin-top: 0.35rem;\n}\n.modal-meta dd {\n  margin-bottom: 0.15rem;\n}\n\n.badge.origin.Import {\n  background: #c084fc;\n  color: #1a0a2e;\n}\n.badge.origin.Reddit {\n  background: #ff4500;\n  color: #fff;\n}\n\n.topbar {\n  position: sticky;\n  top: 0;\n  z-index: 30;\n}\n.toolbar {\n  position: sticky;\n  top: 64px;\n  z-index: 25;\n  background: var(--bg);\n  border-bottom: 1px solid var(--border);\n  padding: 0.75rem 1.25rem;\n}\n@supports (top: env(safe-area-inset-top)) {\n  .toolbar {\n    top: 64px;\n  }\n}\nmain {\n  min-height: 0;\n}\nbutton.primary,\n#import-files-btn,\n#import-folder-btn {\n  background: #000000 !important;\n  border-color: #000000 !important;\n  color: #fff !important;\n  font-weight: 600;\n}\nbutton.primary:hover,\n#import-files-btn:hover,\n#import-folder-btn:hover {\n  background: #1a1a1a !important;\n  border-color: #333 !important;\n}\n.clear-actions {\n  display: flex;\n  flex-direction: column;\n  gap: 0.5rem;\n  margin-top: 0.75rem;\n}\n.clear-actions button {\n  width: 100%;\n}\n\nhtml,\nbody {\n  height: 100%;\n  overflow: hidden;\n}\nbody {\n  display: flex;\n  flex-direction: column;\n}\n.topbar {\n  position: relative !important;\n  top: auto !important;\n  flex-shrink: 0;\n  z-index: 30;\n}\n.toolbar {\n  position: relative !important;\n  top: auto !important;\n  flex-shrink: 0;\n  z-index: 25;\n  background: var(--bg);\n}\nmain {\n  flex: 1 1 auto;\n  overflow-y: auto;\n  min-height: 0;\n  -webkit-overflow-scrolling: touch;\n}\n\n.badge.format {\n  top: 8px;\n  left: 8px;\n  right: auto;\n  background: rgba(0, 0, 0, 0.55) !important;\n  color: #fff !important;\n  font-size: 0.65rem;\n  font-weight: 700;\n  letter-spacing: 0.04em;\n}\n\n.badge.origin {\n  bottom: 8px;\n  top: auto;\n  left: 8px;\n}\n\nbutton.btn-green,\n.btn-green {\n  background: #000000 !important;\n  border-color: #000000 !important;\n  color: #fff !important;\n  font-weight: 600;\n}\nbutton.btn-green:hover,\n.btn-green:hover {\n  background: #1a1a1a !important;\n  border-color: #333 !important;\n}\n\nbody {\n  background: var(--bg);\n  color: var(--text);\n}\n.topbar,\n.toolbar,\n.modal-card,\n.card {\n  background: var(--panel);\n  border-color: var(--border);\n}\n.topbar {\n  border-bottom: 1px solid var(--border);\n}\n.toolbar {\n  border-bottom: 1px solid var(--border);\n}\nbutton {\n  background: #1a1a1a;\n  color: #fff;\n  border: 1px solid #333;\n}\nbutton:hover {\n  background: #222;\n  border-color: #555;\n}\nbutton.btn-green,\n.btn-green,\nbutton.primary,\n#import-files-btn,\n#import-folder-btn {\n  background: #000000 !important;\n  border-color: #000000 !important;\n  color: #fff !important;\n  font-weight: 600;\n}\nbutton.btn-green:hover,\n.btn-green:hover,\nbutton.primary:hover,\n#import-files-btn:hover,\n#import-folder-btn:hover {\n  background: #1a1a1a !important;\n  border-color: #333 !important;\n}\nbutton.danger {\n  background: transparent;\n  border-color: #555;\n  color: #fff;\n}\n#search {\n  background: #0f0f0f;\n  border: 1px solid #333;\n  color: #fff;\n}\n#search:focus {\n  border-color: #555;\n}\n.card:hover {\n  border-color: #555;\n}\n.modal-card {\n  border: 1px solid #333;\n}\n.prompt-box {\n  background: #0a0a0a;\n  border: 1px solid #333;\n  color: #fff;\n}\n.brand h1,\n.brand .sub,\n.card-prompt,\n.modal-meta dd {\n  color: #fff;\n}\n.brand .sub,\n.card-uuid,\n.modal-meta dt,\n.empty {\n  color: var(--muted);\n}\na {\n  color: #a1a1aa;\n}\n\n.badge.origin.X {\n  background: #000000 !important;\n  color: #ffffff !important;\n  border: 1px solid rgba(255, 255, 255, 0.55);\n  font-weight: 700;\n}\n.badge.origin.Discord {\n  background: #5662f6 !important;\n  color: #fff !important;\n}\n.badge.origin.Reddit {\n  background: #ff4500 !important;\n  color: #fff !important;\n}\n.badge.origin.Import {\n  background: #c084fc !important;\n  color: #1a0a2e !important;\n}\n\n.modal-card {\n  max-width: 960px;\n  width: 95vw;\n}\n.detail-split {\n  display: grid;\n  grid-template-columns: 1fr 1fr;\n  gap: 1.25rem;\n  align-items: start;\n  min-height: 280px;\n  padding-right: 2.1rem;\n}\n.detail-info {\n  min-width: 0;\n  display: flex;\n  flex-direction: column;\n  gap: 0.35rem;\n}\n.detail-info h2 {\n  font-size: 0.95rem;\n  font-weight: 650;\n  color: var(--text);\n  margin: 0 0 0.5rem;\n  letter-spacing: 0.02em;\n}\n.detail-preview {\n  min-width: 0;\n  display: flex;\n  flex-direction: column;\n  gap: 0.6rem;\n}\n.detail-preview .modal-body-media,\n.detail-preview .modal-body-media.video-el {\n  width: 100%;\n  max-height: 52vh;\n  border-radius: 12px;\n  background: #000;\n  object-fit: contain;\n  margin: 0;\n}\n.detail-preview .parents-row {\n  margin: 0;\n  padding: 0.25rem 0;\n  border: none;\n}\n@media (max-width: 720px) {\n  .detail-split {\n    grid-template-columns: 1fr;\n    padding-right: 0;\n  }\n  .detail-preview {\n    order: -1;\n    padding-top: 2rem;\n  }\n}\n\n.topbar,\n.toolbar {\n  background: var(--panel);\n  border-bottom: 1px solid var(--border);\n}\n.card {\n  background: var(--panel);\n  border: 1px solid var(--border);\n}\n.card:hover {\n  border-color: #555;\n  box-shadow: 0 0 0 1px rgba(255, 255, 255, 0.06);\n}\n.modal-card {\n  background: var(--panel);\n  border: 1px solid var(--border);\n}\n#search {\n  background: var(--panel-2);\n  border: 1px solid var(--border);\n  color: var(--text);\n}\n#search:focus {\n  border-color: #555;\n  box-shadow: 0 0 0 2px rgba(255, 255, 255, 0.06);\n}\nbutton {\n  background: var(--panel-2);\n  color: var(--text);\n  border: 1px solid var(--border);\n}\nbutton:hover {\n  border-color: #555;\n}\nbutton.btn-green,\n.btn-green,\nbutton.primary,\n#import-files-btn,\n#import-folder-btn {\n  background: #000000 !important;\n  border-color: #000000 !important;\n  color: #fff !important;\n}\n.prompt-box {\n  background: var(--bg);\n  border: 1px solid var(--border);\n  color: var(--text);\n}\n.prompt-copy {\n  border-color: #333;\n  color: #fff;\n  background: var(--panel-2);\n}\n.prompt-copy:hover {\n  background: #000000;\n}\n\n.parent-thumb.mult-anchor {\n  border-color: #a78bfa;\n  box-shadow: 0 0 0 1px rgba(167, 139, 250, 0.35);\n}\n.parent-thumb.mult-open {\n  border-color: #c084fc;\n  box-shadow: 0 0 0 2px rgba(192, 132, 252, 0.45);\n}\n.parent-thumb.mult-anchor .pt-label,\n.parent-thumb.mult-open .pt-label {\n  background: #7c3aed;\n  color: #fff;\n  font-weight: 700;\n}\n.parents-section-label {\n  margin-top: 0.75rem;\n}\n.parents-row.mult-row {\n  margin-top: 0.35rem;\n}\n\n.dd-wrap {\n  display: inline-flex;\n  align-items: center;\n  gap: 0.35rem;\n  position: relative;\n}\n.dd-label {\n  font-size: 0.7rem;\n  text-transform: uppercase;\n  letter-spacing: 0.04em;\n  color: var(--muted);\n  white-space: nowrap;\n}\n.dd-wrap select {\n  background: var(--panel);\n  color: var(--text);\n  border: 1px solid var(--border);\n  border-radius: 8px;\n  padding: 0.4rem 0.55rem;\n  font-size: 0.85rem;\n  max-width: 180px;\n  cursor: pointer;\n}\n.dd-wrap select:focus {\n  outline: none;\n  border-color: #555;\n}\n.btn-danger {\n  background: #7f1d1d !important;\n  border-color: #991b1b !important;\n  color: #fff !important;\n  font-weight: 600;\n}\n.btn-danger:hover {\n  background: #991b1b !important;\n}\n.btn-danger.hidden,\n.hidden {\n  display: none !important;\n}\n\n.card.selected {\n  border-color: #f87171 !important;\n  box-shadow: 0 0 0 2px rgba(185, 28, 28, 0.45);\n}\n.card .sel-check {\n  position: absolute;\n  top: 8px;\n  right: 8px;\n  background: #b91c1c;\n  color: #fff;\n  width: 22px;\n  height: 22px;\n  border-radius: 50%;\n  display: flex;\n  align-items: center;\n  justify-content: center;\n  font-size: 0.75rem;\n  font-weight: 700;\n  z-index: 2;\n}\n\n.badge.origin.Grok {\n  background: #000000 !important;\n  color: #ffffff !important;\n}\n\n.dd-btn {\n  display: inline-flex;\n  align-items: center;\n  gap: 0.4rem;\n  background: var(--panel) !important;\n  color: var(--text) !important;\n  border: 1px solid var(--border) !important;\n  border-radius: 8px !important;\n  padding: 0.4rem 0.65rem !important;\n  font-size: 0.85rem !important;\n  min-width: 120px;\n  justify-content: space-between;\n}\n.dd-caret {\n  opacity: 0.6;\n  font-size: 0.75rem;\n}\n.dd-menu {\n  position: absolute;\n  top: calc(100% + 4px);\n  left: 0;\n  min-width: 180px;\n  max-height: 280px;\n  overflow-y: auto;\n  background: #141416;\n  border: 1px solid var(--border);\n  border-radius: 10px;\n  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.55);\n  z-index: 50;\n  padding: 4px;\n}\n.dd-menu.hidden {\n  display: none !important;\n}\n.dd-item,\n.dd-item-row .dd-item {\n  display: flex !important;\n  align-items: center;\n  gap: 0.45rem;\n  width: 100%;\n  text-align: left;\n  background: transparent !important;\n  border: none !important;\n  color: var(--text) !important;\n  padding: 0.45rem 0.55rem !important;\n  border-radius: 7px !important;\n  font-size: 0.85rem !important;\n  cursor: pointer;\n}\n.dd-item:hover,\n.dd-item-row:hover .dd-item {\n  background: #222228 !important;\n}\n.dd-item.active,\n.dd-item-row.active .dd-item {\n  background: #2a1a1a !important;\n  border: 1px solid #5a2a36 !important;\n}\n.dd-item-x {\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  width: 1.15rem;\n  height: 1.15rem;\n  border-radius: 4px;\n  color: #f87171;\n  font-weight: 700;\n  font-size: 0.75rem;\n  flex-shrink: 0;\n}\n.dd-item-x:hover {\n  background: #3f1212;\n  color: #fecaca;\n}\n.dd-item-label {\n  overflow: hidden;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n}\n.dd-item-row {\n  width: 100%;\n}\n\n.card {\n  content-visibility: auto;\n  contain-intrinsic-size: auto 180px auto 250px;\n  contain: layout paint style;\n}\n.card-media img[data-tl='1']:not([src]) {\n  visibility: hidden;\n}\n\n.badge.offline {\n  top: auto;\n  bottom: 8px;\n  left: auto;\n  right: 8px;\n  background: #7f1d1d;\n  color: #fff;\n}\n\n.badge.origin.External,\n.badge.origin.Web {\n  background: #0ea5e9;\n  color: #03141f;\n}\n.sub.gi-diag-line {\n  margin-top: 2px;\n  font-size: 11.5px;\n  opacity: 0.85;\n  cursor: pointer;\n  font-variant-numeric: tabular-nums;\n}\n.sub.gi-diag-line.err {\n  color: #f87171;\n}\n#gi-diag-pop {\n  position: fixed;\n  z-index: 2147483000;\n  left: 16px;\n  top: 64px;\n  max-width: min(760px, 94vw);\n  max-height: 70vh;\n  overflow: auto;\n  background: #111;\n  color: #eee;\n  border: 1px solid #333;\n  border-radius: 10px;\n  padding: 12px 14px;\n  font:\n    12px/1.45 ui-monospace,\n    Menlo,\n    Consolas,\n    monospace;\n  box-shadow: 0 10px 40px #000a;\n}\n#gi-diag-pop table {\n  border-collapse: collapse;\n  width: 100%;\n}\n#gi-diag-pop td,\n#gi-diag-pop th {\n  border-bottom: 1px solid #222;\n  padding: 3px 8px;\n  text-align: left;\n  white-space: nowrap;\n}\n#gi-diag-pop .x {\n  float: right;\n  cursor: pointer;\n  opacity: 0.7;\n}\n\n.export-line {\n  margin: 0 0 0.5rem;\n  font-size: 0.9rem;\n  color: var(--text);\n}\n.export-opt {\n  display: flex;\n  align-items: center;\n  gap: 0.55rem;\n  margin: 0 0 1rem;\n  font-size: 0.9rem;\n  color: var(--text);\n  cursor: pointer;\n  user-select: none;\n}\n.export-opt input {\n  width: 16px;\n  height: 16px;\n  accent-color: #22c55e;\n  cursor: pointer;\n}\n.export-opt em {\n  font-style: normal;\n  color: var(--muted);\n  font-size: 0.82rem;\n}\n.export-opt.is-off {\n  opacity: 0.45;\n  cursor: default;\n}\n\n.grid {\n  grid-template-columns: repeat(8, minmax(0, 1fr));\n  gap: 0.75rem;\n}\n.card {\n  min-width: 0;\n}\n@media (max-width: 760px) {\n  .grid {\n    grid-template-columns: repeat(4, minmax(0, 1fr));\n  }\n}\n\n.pager-jump-wrap {\n  display: inline-flex;\n  align-items: center;\n  gap: 0.4rem;\n  font-size: 0.85rem;\n  color: var(--muted);\n  font-variant-numeric: tabular-nums;\n}\n.pager-jump {\n  width: 4.2rem;\n  background: var(--bg, #0d1117);\n  border: 1px solid var(--border);\n  color: var(--text);\n  border-radius: 8px;\n  padding: 0.35rem 0.5rem;\n  font-size: 0.85rem;\n  text-align: center;\n  font-variant-numeric: tabular-nums;\n  -moz-appearance: textfield;\n  appearance: textfield;\n}\n.pager-jump::-webkit-outer-spin-button,\n.pager-jump::-webkit-inner-spin-button {\n  -webkit-appearance: none;\n  margin: 0;\n}\n.pager-jump:focus {\n  outline: none;\n  border-color: var(--accent);\n}\n\n.import-text {\n  margin-top: 1rem;\n  padding-top: 0.85rem;\n  border-top: 1px solid var(--border);\n  display: flex;\n  flex-direction: column;\n  gap: 0.5rem;\n}\n.import-text-label {\n  font-size: 0.7rem;\n  text-transform: uppercase;\n  letter-spacing: 0.04em;\n  color: var(--muted);\n}\n#import-text {\n  width: 100%;\n  box-sizing: border-box;\n  resize: vertical;\n  min-height: 84px;\n  max-height: 40vh;\n  background: var(--bg);\n  color: var(--text);\n  border: 1px solid var(--border);\n  border-radius: 8px;\n  padding: 0.55rem 0.65rem;\n  font:\n    0.78rem/1.45 ui-monospace,\n    Menlo,\n    Consolas,\n    monospace;\n}\n#import-text:focus {\n  outline: none;\n  border-color: var(--accent);\n}\n.import-text-row {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 0.75rem;\n}\n.import-text-count {\n  font-size: 0.8rem;\n  color: var(--muted);\n  font-variant-numeric: tabular-nums;\n}\n#import-text-btn[disabled] {\n  opacity: 0.45;\n  cursor: default;\n}\n.import-text-opt {\n  margin: 0;\n  font-size: 0.82rem;\n}\n.import-text-result {\n  font-size: 0.82rem;\n  line-height: 1.5;\n  color: var(--text);\n  background: var(--bg);\n  border: 1px solid var(--border);\n  border-radius: 8px;\n  padding: 0.55rem 0.7rem;\n}\n.import-text-result b {\n  font-variant-numeric: tabular-nums;\n}\n.import-text-result .ok {\n  color: #86efac;\n}\n.import-text-result .bad {\n  color: #fca5a5;\n}\n.import-text-result ul {\n  margin: 0.25rem 0 0 1rem;\n  padding: 0;\n  color: var(--muted);\n}\n\n.sort-dir {\n  font-size: 0.72rem;\n  color: var(--muted);\n  font-variant-numeric: tabular-nums;\n  white-space: nowrap;\n}\n.dd-item .dd-dir {\n  margin-left: auto;\n  font-size: 0.75rem;\n  color: var(--muted);\n}\n\n.grid-pager {\n  gap: 0.4rem;\n  padding: 0.5rem 1rem;\n}\n.grid-pager .pager-btn {\n  padding: 0.35rem 0.75rem;\n}\n.grid-pager .pager-icon {\n  padding: 0.35rem 0.6rem;\n  min-width: 2.1rem;\n  font-size: 0.95rem;\n  line-height: 1;\n}\n.pager-pos {\n  display: inline-flex;\n  align-items: center;\n  gap: 0.4rem;\n  margin: 0 0.35rem;\n  font-size: 0.85rem;\n  color: var(--muted);\n  font-variant-numeric: tabular-nums;\n}\n.pager-pos .pager-jump {\n  width: 3.6rem;\n  padding: 0.3rem 0.4rem;\n}\n.pager-total {\n  white-space: nowrap;\n  user-select: none;\n}\n\n.card-media video.card-hover-video {\n  position: absolute;\n  inset: 0;\n  width: 100%;\n  height: 100%;\n  object-fit: cover;\n  opacity: 0;\n  transition: opacity 0.18s ease;\n  pointer-events: none;\n  background: transparent;\n  z-index: 1;\n}\n.card-media video.card-hover-video.is-playing {\n  opacity: 1;\n}\n.card-media .badge,\n.card-media .sel-check {\n  z-index: 2;\n}\n\n.dd-menu {\n  min-width: 240px;\n  max-height: 420px;\n}\n.dd-sync {\n  padding: 0.35rem 0.25rem 0.45rem;\n  border-bottom: 1px solid var(--border);\n  margin-bottom: 0.25rem;\n}\n.dd-sync-btn {\n  display: flex;\n  align-items: center;\n  justify-content: center;\n  gap: 0.45rem;\n  width: 100%;\n  background: #b91c1c;\n  color: #fff;\n  border: none;\n  border-radius: 8px;\n  padding: 0.5rem 0.6rem;\n  font-size: 0.85rem;\n  font-weight: 650;\n  cursor: pointer;\n}\n.dd-sync-btn:hover {\n  background: #dc2626;\n}\n.dd-sync-btn:disabled {\n  opacity: 0.7;\n  cursor: wait;\n}\n.dd-sync-btn img {\n  width: 18px;\n  height: 18px;\n  border-radius: 4px;\n}\n.dd-sync-status {\n  margin-top: 0.4rem;\n  font-size: 0.75rem;\n  line-height: 1.35;\n  color: var(--muted);\n  white-space: normal;\n}\n.dd-sync-status.hidden {\n  display: none;\n}\n.dd-section-label {\n  padding: 0.35rem 0.55rem 0.15rem;\n  font-size: 0.68rem;\n  letter-spacing: 0.06em;\n  text-transform: uppercase;\n  color: var(--muted);\n}\n.dd-empty {\n  padding: 0.3rem 0.55rem 0.45rem;\n  font-size: 0.78rem;\n  color: var(--muted);\n}\n.origin-cell {\n  display: flex;\n  align-items: center;\n  flex-wrap: wrap;\n  gap: 0.4rem;\n}\n.modal-meta .origin-cell .origin-link,\n.origin-cell .origin-link {\n  color: #93c5fd;\n  text-decoration: none;\n  font-weight: 600;\n  word-break: break-all;\n}\n.origin-link:hover {\n  text-decoration: underline;\n}\n.modal-meta .origin-cell .origin-email,\n.origin-cell .origin-email {\n  background: transparent;\n  border: none;\n  padding: 0;\n  color: #93c5fd;\n  font: inherit;\n  font-weight: 600;\n  cursor: pointer;\n  word-break: break-all;\n}\n.origin-email:hover {\n  text-decoration: underline;\n}\n.video-wrap .video-poster {\n  display: block;\n  width: 100%;\n  max-height: 52vh;\n  object-fit: contain;\n  margin: 0;\n  border-radius: 12px;\n  background: #000;\n}\n.video-wrap .video-poster.is-hidden {\n  display: none;\n}\n.video-wrap .modal-body-media.video-el.is-pending {\n  position: absolute;\n  inset: 0;\n  width: 100%;\n  height: 100%;\n  max-height: none;\n  object-fit: contain;\n  opacity: 0;\n  pointer-events: none;\n}\n\n/* Compact UUID info panel: fits the screen without scrolling */\n#modal .modal-card {\n  padding: 0.8rem 1.1rem;\n}\n#modal .modal-close {\n  top: 0.35rem;\n  right: 0.5rem;\n}\n#modal .detail-split {\n  gap: 1rem;\n  min-height: 0;\n}\n#modal .detail-info {\n  gap: 0.15rem;\n}\n#modal .detail-info h2 {\n  font-size: 0.9rem;\n  margin: 0 0 0.2rem;\n}\n#modal .modal-meta {\n  gap: 0;\n  font-size: 0.82rem;\n  line-height: 1.3;\n}\n#modal .modal-meta dt {\n  font-size: 0.64rem;\n  margin-top: 0.3rem;\n}\n#modal .modal-meta dd {\n  margin-bottom: 0;\n}\n#modal .modal-meta dd[style*=\"monospace\"] {\n  font-size: 0.76rem !important;\n}\n#modal .prompt-box {\n  padding: 0.45rem 2.3rem 0.45rem 0.6rem;\n  font-size: 0.8rem;\n  line-height: 1.35;\n  max-height: 120px;\n}\n#modal .prompt-copy {\n  top: 5px;\n  right: 5px;\n  padding: 0.15rem 0.4rem;\n  font-size: 0.68rem;\n}\n#modal .parents-section-label {\n  font-size: 0.64rem;\n  margin: 0.35rem 0 0.15rem;\n}\n#modal .parents-row {\n  gap: 0.4rem;\n  padding: 0.15rem 0 0.4rem;\n  margin-bottom: 0.2rem;\n}\n#modal .parent-thumb {\n  width: 60px;\n  height: 60px;\n}\n#modal .modal-actions {\n  margin-top: 0.45rem !important;\n  gap: 0.4rem;\n}\n#modal .modal-actions button {\n  padding: 0.35rem 0.75rem;\n  font-size: 0.82rem;\n}\n\n/* UUID info panel size: 9/10 of the screen height x 5/10 of the screen width */\n#modal .modal-card {\n  width: 50vw;\n  max-width: 50vw;\n  height: 90vh;\n  max-height: 90vh;\n}\n/* Dropdowns: the selected option is marked in red */\n.dd-item.active,\n.dd-item-row.active .dd-item {\n  background: #b91c1c !important;\n  border: 1px solid #dc2626 !important;\n  color: #fff !important;\n}\n.dd-item.active .dd-dir,\n.dd-item-row.active .dd-item-x {\n  color: #fff !important;\n}\n.dd-wrap select option:checked {\n  background: #b91c1c linear-gradient(#b91c1c, #b91c1c);\n  color: #fff;\n}\n\n/* Info panel layout (90vh x 50vw): big preview, adapted to the media aspect ratio */\n#modal .modal-card {\n  display: flex;\n  flex-direction: column;\n  overflow: hidden;\n}\n#modal #modal-body {\n  flex: 1 1 auto;\n  min-height: 0;\n  display: flex;\n  flex-direction: column;\n}\n#modal .detail-head {\n  flex: none;\n  padding-right: 2rem;\n  margin-bottom: 0.5rem;\n}\n#modal .detail-head h2 {\n  font-size: 0.9rem;\n  font-weight: 650;\n  color: var(--text);\n  margin: 0;\n  letter-spacing: 0.02em;\n}\n#modal .detail-split {\n  flex: 1 1 auto;\n  min-height: 0;\n  display: flex;\n  align-items: stretch;\n  gap: 12px;\n  padding: 0;\n}\n#modal .detail-preview {\n  flex: 1 1 auto;\n  position: relative;\n  min-width: 0;\n  min-height: 0;\n  order: -1;\n  padding: 0;\n  display: flex;\n  align-items: center;\n  justify-content: center;\n}\n#modal .detail-preview > .modal-body-media,\n#modal .detail-preview > .video-wrap {\n  position: absolute;\n  inset: 0;\n  width: 100%;\n  height: 100%;\n  max-height: none;\n}\n#modal .modal-actions button {\n  padding: 0.3rem 0.6rem;\n  font-size: 0.78rem;\n}\n#modal .detail-preview .modal-body-media,\n#modal .detail-preview .video-wrap .video-poster,\n#modal .detail-preview .video-wrap .modal-body-media.video-el {\n  width: 100%;\n  height: 100%;\n  max-height: none;\n  object-fit: contain;\n  background: transparent;\n  margin: 0;\n}\n#modal .detail-preview .video-wrap {\n  background: transparent;\n  border-radius: 0;\n}\n#modal .detail-info {\n  min-width: 0;\n  display: flex;\n  flex-direction: column;\n  gap: 0.35rem;\n}\n#modal .detail-label {\n  color: var(--muted);\n  font-size: 0.64rem;\n  text-transform: uppercase;\n  letter-spacing: 0.04em;\n  margin: 0.3rem 0 0.15rem;\n}\n#modal .detail-side .parents-row {\n  border-bottom: none;\n  margin-bottom: 0;\n}\n/* Media on top, info below (landscape / square media) */\n#modal .detail-split.gi-stack {\n  flex-direction: column;\n}\n#modal .gi-stack .detail-info {\n  flex: none;\n  display: grid;\n  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);\n  grid-template-areas: 'meta side' 'act side';\n  grid-template-rows: auto 1fr;\n  gap: 0.2rem 1rem;\n}\n#modal .gi-stack .modal-meta {\n  grid-area: meta;\n  display: grid;\n  grid-template-columns: auto minmax(0, 1fr);\n  gap: 0.2rem 0.6rem;\n  align-items: baseline;\n}\n#modal .gi-stack .modal-meta dt {\n  margin: 0;\n}\n#modal .gi-stack .detail-side {\n  grid-area: side;\n  min-width: 0;\n}\n#modal .gi-stack .detail-side .detail-label {\n  margin-top: 0;\n}\n#modal .gi-stack .detail-preview {\n  flex: 0 0 var(--gi-pv-h, auto);\n}\n#modal .gi-stack .prompt-box {\n  max-height: var(--gi-prompt-max, 84px);\n}\n#modal .gi-stack .parent-thumb {\n  width: 52px;\n  height: 52px;\n}\n#modal .gi-stack .modal-actions {\n  grid-area: act;\n  align-self: end;\n}\n/* Media beside info (portrait media) */\n#modal .detail-split.gi-side {\n  flex-direction: row;\n}\n#modal .gi-side .detail-info {\n  flex: 0 0 var(--gi-info-w, 300px);\n  overflow-y: auto;\n  padding-right: 0.15rem;\n}\n#modal .gi-side .prompt-box {\n  max-height: 180px;\n}\n#modal .gi-side .modal-actions {\n  margin-top: auto !important;\n  padding-top: 0.4rem;\n}\n",
    galleryBody:
      '  <header class="topbar">\n    <div class="brand">\n      <img src="https://raw.githubusercontent.com/grokinferno/Grok-Inferno/refs/heads/main/Assets/ico.png" alt="" class="logo" id="gallery-logo" />\n      <div>\n        <h1>Grok Inferno | Gallery</h1>\n        <p class="sub" id="registered-line">Registered UUIDs: 0</p>\n      </div>\n    </div>\n    <div class="actions">\n      <button id="btn-select" title="Enable multi-select (or use Ctrl/Shift)">Select</button>\n      <button id="btn-bulk-delete" class="btn-danger hidden" title="Delete selected UUIDs">Delete selected</button>\n      <button id="btn-import" class="btn-green" title="Import files or folders">Import</button>\n      <button id="btn-export" class="btn-green" title="Export registered UUIDs">Export</button>\n      <button id="btn-clear" class="btn-green" title="Clear gallery">Clear</button>\n      <input type="file" id="import-picker" multiple hidden />\n      <input type="file" id="import-folder" webkitdirectory multiple hidden />\n    </div>\n  </header>\n\n  <div class="toolbar">\n    <div class="dd-wrap" id="session-wrap">\n      <span class="dd-label">Session</span>\n      <button type="button" class="dd-btn" id="session-btn" aria-haspopup="listbox">\n        <span id="session-btn-label">Detections</span>\n        <span class="dd-caret">▾</span>\n      </button>\n      <div class="dd-menu hidden" id="session-menu" role="listbox"></div>\n    </div>\n\n    <label class="dd-wrap" title="Media type">\n      <span class="dd-label">Type</span>\n      <select id="type-select">\n        <option value="all" selected>All</option>\n        <option value="images">Image</option>\n        <option value="videos">Video</option>\n        <option value="extensions">Extension</option>\n      </select>\n    </label>\n\n    <label class="dd-wrap" title="Origin tag">\n      <span class="dd-label">Tags</span>\n      <select id="tag-select">\n        <option value="all" selected>All</option>\n        <option value="origin:X">X</option>\n        <option value="origin:Reddit">Reddit</option>\n        <option value="origin:Discord">Discord</option>\n        <option value="origin:Import">Import</option>\n      </select>\n    </label>\n\n    <div class="dd-wrap" id="sort-wrap" title="Sort order — pick the same option again to reverse it">\n      <span class="dd-label">Date</span>\n      <button type="button" class="dd-btn" id="sort-btn" aria-haspopup="listbox">\n        <span id="sort-btn-label">Registration Date</span>\n        <span class="sort-dir" id="sort-dir" title="Newest first">↓ Newest</span>\n        <span class="dd-caret">▾</span>\n      </button>\n      <div class="dd-menu hidden" id="sort-menu" role="listbox"></div>\n    </div>\n\n    <input type="search" id="search" placeholder="Search Prompt, UUID, etc..." />\n  </div>\n\n  <main>\n    <div id="grid" class="grid"></div>\n    <div id="empty" class="empty hidden">\n      <p>No UUIDs registered yet.</p>\n      <p class="hint">Browse <strong>X</strong>, <strong>Reddit</strong> or <strong>Discord</strong> with the script on (no grok.com tab needed) — validated UUIDs appear here automatically. Use <strong>Session → Sync account</strong> to register your Grok account.</p>\n    </div>\n  </main>\n\n  <div id="modal" class="modal hidden">\n    <div class="modal-backdrop"></div>\n    <div class="modal-card">\n      <button class="modal-close" id="modal-close">×</button>\n      <div id="modal-body"></div>\n    </div>\n  </div>\n\n  <div id="clear-choice" class="modal hidden">\n    <div class="modal-backdrop"></div>\n    <div class="modal-card small">\n      <button class="modal-close" id="clear-choice-close">×</button>\n      <h3>Clear</h3>\n      <p class="hint" style="margin:0.75rem 0 0.5rem;color:var(--text);font-size:0.95rem">\n        Do you want to export your UUID list first?\n      </p>\n      <div class="clear-actions">\n        <button id="clear-save-btn" class="btn-green">Export then clear</button>\n        <button id="clear-all-btn" class="btn-green">Clear all</button>\n      </div>\n    </div>\n  </div>\n\n  <div id="export-choice" class="modal hidden">\n    <div class="modal-backdrop"></div>\n    <div class="modal-card small">\n      <button class="modal-close" id="export-choice-close">×</button>\n      <h3>Export</h3>\n      <p class="hint" style="margin:0.5rem 0 0.75rem;color:var(--muted);font-size:0.85rem">\n        Backup <strong>.json</strong> — restores instantly with Import.\n      </p>\n      <p id="export-count-det" class="export-line"></p>\n      <label class="export-opt" id="export-opt-wrap">\n        <input type="checkbox" id="export-include-backups" />\n        <span>Also export synced accounts <em id="export-count-bk"></em></span>\n      </label>\n      <div class="clear-actions">\n        <button id="export-go-btn" class="btn-green">Export</button>\n      </div>\n    </div>\n  </div>\n\n  <div id="import-choice" class="modal hidden">\n    <div class="modal-backdrop"></div>\n    <div class="modal-card small">\n      <button class="modal-close" id="import-choice-close">×</button>\n      <h3>Import</h3>\n      <p class="hint" style="margin:0.5rem 0 1rem;color:var(--muted);font-size:0.85rem">\n        Import backups, images, videos and texts with UUIDs to the gallery.\n      </p>\n      <div class="modal-actions" style="justify-content:stretch;flex-direction:column">\n        <button id="import-files-btn" class="primary">File/Backup</button>\n        <button id="import-folder-btn">Folder</button>\n      </div>\n      <div class="import-text">\n        <label class="import-text-label" for="import-text">Paste or type UUIDs</label>\n        <textarea id="import-text" rows="4" spellcheck="false" autocomplete="off" placeholder="Type UUIDs here..."></textarea>\n        <div class="import-text-row">\n          <span id="import-text-count" class="import-text-count">0 UUIDs</span>\n          <button id="import-text-btn" class="btn-green" disabled>Register</button>\n        </div>\n        <div id="import-text-result" class="import-text-result hidden"></div>\n      </div>\n      <div id="import-progress" class="hidden" style="margin-top:0.75rem;font-size:0.85rem;color:var(--muted)"></div>\n    </div>\n  </div>\n',
    urlFor: function (p) {
      p = String(p || '');
      if (/icon(16|48)/.test(p)) return GI_ICON_URL;
      if (/gallery\.html/.test(p)) return 'https://grok.com/robots.txt#grok-inferno-gallery';
      return '';
    }
  };
  const AAHOST = {};
  (function (self) {
    (function (g) {
      'use strict';
      const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

      function payload(body) {
        if (!body || typeof body !== 'object') return null;
        const inner = body.asset ?? body.data;
        return inner && typeof inner === 'object' ? inner : body;
      }

      const DEFINITIVE = [
        {
          id: 'invalid-uuid',
          verdict: 'offline',
          test: function (status, body) {
            const b = payload(body);
            return !!b && Number(b.code) === 3 && /^invalid uuid\.?$/i.test(String(b.message || '').trim());
          },
          gallery: 'offline: asset fields confirmed absent, no more retries, item kept + OFFLINE tag',
          discord: 'reject + permanent negative cache'
        },
        {
          id: 'not-found',
          verdict: 'missing',
          test: function (status, body) {
            if (status === 404) return true;
            const b = payload(body);
            return !!b && (b.code === 'not_found' || Number(b.code) === 5 || b.message === 'Asset not found');
          },
          gallery: 'unknown (backoff)',
          discord: 'reject + negative cache (v9 behaviour)'
        }
      ];

      const TRANSIENT = [
        { id: 'network', when: 'status 0 / timeout / aborted / CORS' },
        { id: 'malformed', when: '2xx with a body that is not JSON, or JSON that is not an asset' },
        { id: 'auth', when: '401 / 403 (logged out, Cloudflare)' },
        { id: 'rate-limit', when: '429 / 408 / 425' },
        { id: 'server', when: '5xx' },
        { id: 'bad-request-ours', when: 'the uuid we sent was not a well-formed UUID' },
        { id: 'other', when: 'anything not listed above' }
      ];

      function classify(status, body, sentUuid) {
        if (!UUID_RE.test(String(sentUuid || ''))) return { kind: 'transient', rule: 'bad-request-ours' };
        for (let i = 0; i < DEFINITIVE.length; i++) {
          if (DEFINITIVE[i].test(status, body)) return { kind: DEFINITIVE[i].verdict, rule: DEFINITIVE[i].id };
        }
        if (status >= 200 && status < 300) {
          const b = payload(body);
          if (
            b &&
            !b.code &&
            (b.assetId ||
              b.id ||
              b.mimeType ||
              b.mime_type ||
              b.mediaGenInput ||
              b.ownerUserId ||
              b.owner_user_id ||
              b.key ||
              b.auxKeys ||
              b.mediaUrl ||
              b.createTime ||
              b.createdAt ||
              b.prompt ||
              b.summary)
          )
            return { kind: 'ok', rule: 'asset' };
          return { kind: 'transient', rule: 'malformed' };
        }
        if (!status) return { kind: 'transient', rule: 'network' };
        if (status === -1) return { kind: 'transient', rule: 'malformed' };
        if (status === 401 || status === 403) return { kind: 'transient', rule: 'auth' };
        if (status === 429 || status === 408 || status === 425) return { kind: 'transient', rule: 'rate-limit' };
        if (status >= 500) return { kind: 'transient', rule: 'server' };
        return { kind: 'transient', rule: 'other' };
      }

      const POST_IMAGE_RE = /^https:\/\/grok\.com\/imagine\/post\/([0-9a-f-]{36})\/image(?:[?#]|$)/i;
      const CONTENT_RE = /^https:\/\/assets\.grok\.com\/users\/([0-9a-f-]{36})\/([0-9a-f-]{36})\/content(?:[?#]|$)/i;
      const S3_GONE_RE = /<Code>\s*(NoSuchKey|AccessDenied|NoSuchBucket)\s*<\/Code>/i;
      const CDN_RE = /^https:\/\/assets\.grok\.com\//i;
      const CHALLENGE_RE = /cloudflare|cf-ray|just a moment|attention required|captcha/i;
      const DEFINITIVE_MEDIA = [
        {
          id: 'media-post-not-found',
          verdict: 'image-offline',
          test: function (url, status, text) {
            const m = POST_IMAGE_RE.exec(String(url || ''));
            return !!m && UUID_RE.test(m[1]) && /media post not found/i.test(String(text || ''));
          },
          gallery: 'skip this URL (persisted in item.thumb_dead), try next candidate'
        },
        {
          id: 'upload-content-gone',
          verdict: 'image-offline',
          test: function (url, status, text, ctype) {
            const m = CONTENT_RE.exec(String(url || ''));
            if (!m || !UUID_RE.test(m[1]) || !UUID_RE.test(m[2])) return false;
            const t = String(text || '');
            if (CHALLENGE_RE.test(t)) return false;
            if (status === 404 || status === 410) return true;
            if (S3_GONE_RE.test(t)) return true;
            if (status === 403 && !t.trim()) return true;
            return false;
          },
          gallery: 'skip this URL (persisted in item.thumb_dead), try next candidate'
        },
        {
          id: 'cdn-error-page',
          verdict: 'image-offline',
          test: function (url, status, text, ctype) {
            if (!CDN_RE.test(String(url || ''))) return false;
            if (CHALLENGE_RE.test(String(text || ''))) return false;
            if (status === 404 || status === 410 || status === 403) return true;
            if (status >= 200 && status < 300) {
              const ct = String(ctype || '').toLowerCase();
              return /^(text\/|application\/(xml|json|xhtml))/.test(ct) || S3_GONE_RE.test(String(text || ''));
            }
            return false;
          },
          gallery: 'skip this URL (persisted in item.thumb_dead), try next candidate'
        }
      ];
      function mediaNeedsText(url) {
        const u = String(url || '');
        return POST_IMAGE_RE.test(u) || CDN_RE.test(u);
      }
      function mediaNeedsSession(url) {
        return CONTENT_RE.test(String(url || ''));
      }
      function classifyMedia(url, status, text, ctype) {
        for (let i = 0; i < DEFINITIVE_MEDIA.length; i++) {
          if (DEFINITIVE_MEDIA[i].test(url, status, text, ctype))
            return { kind: DEFINITIVE_MEDIA[i].verdict, rule: DEFINITIVE_MEDIA[i].id };
        }
        if (status >= 200 && status < 300) return { kind: 'ok', rule: 'media' };
        return {
          kind: 'transient',
          rule: !status ? 'network' : status === 429 ? 'rate-limit' : status >= 500 ? 'server' : 'other'
        };
      }

      g.GrokAssetAnswers = {
        classify: classify,
        DEFINITIVE: DEFINITIVE,
        TRANSIENT: TRANSIENT,
        UUID_RE: UUID_RE,
        classifyMedia: classifyMedia,
        mediaNeedsText: mediaNeedsText,
        mediaNeedsSession: mediaNeedsSession,
        DEFINITIVE_MEDIA: DEFINITIVE_MEDIA
      };
    })(typeof self !== 'undefined' ? self : this);
  }).call(AAHOST, AAHOST);
  function REGCORE(fetch, self) {
    'use strict';
    function classifyAssetAnswer(status, body, uuid) {
      const AA = (typeof self !== 'undefined' && self.GrokAssetAnswers) || null;
      return AA ? AA.classify(status, body, uuid) : { kind: 'transient', rule: 'table-missing' };
    }
    const UUID_STRICT = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    const UUID_GLOBAL = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/gi;
    function normalizeSource(s) {
      const raw = String(s || '').trim();
      if (
        raw === 'X' ||
        raw === 'Reddit' ||
        raw === 'Discord' ||
        raw === 'Import' ||
        raw === 'Grok' ||
        raw === 'Backup' ||
        raw === 'External'
      )
        return raw;
      const l = raw.toLowerCase();
      if (l === 'x' || l === 'twitter' || l === 'x.com' || l === 'twitter.com') return 'X';
      if (l === 'reddit' || l.indexOf('reddit') !== -1) return 'Reddit';
      if (l === 'discord' || l.indexOf('discord') !== -1) return 'Discord';
      if (l === 'web' || l === 'external') return 'External';
      if (l === 'import') return 'Import';
      if (l === 'grok' || l === 'imagine') return 'Grok';
      if (l === 'backup' || l === 'account' || l === 'email') return 'Backup';
      return '';
    }
    async function resolveUserEmail() {
      const endpoints = [
        'https://grok.com/rest/users/me',
        'https://grok.com/rest/user',
        'https://grok.com/rest/auth/session',
        'https://grok.com/api/auth/session'
      ];
      for (let i = 0; i < endpoints.length; i++) {
        try {
          const data = await fetchJson(endpoints[i], 10000, true);
          if (!data || typeof data !== 'object') continue;
          const candidates = [
            data.email,
            data.userEmail,
            data.user_email,
            data.user && (data.user.email || data.user.emailAddress),
            data.session && data.session.email,
            data.data && data.data.email,
            data.account && data.account.email
          ];
          for (let j = 0; j < candidates.length; j++) {
            const e = String(candidates[j] || '').trim();
            if (e && e.indexOf('@') !== -1) return e.toLowerCase();
          }
        } catch (_) {}
      }
      return '';
    }
    function pickAssetsToken(data) {
      if (!data || typeof data !== 'object') return null;
      return (
        data.nextPageToken ||
        data.next_page_token ||
        data.pageToken ||
        data.page_token ||
        data.nextToken ||
        data.next_token ||
        data.cursor ||
        data.nextCursor ||
        (data.pagination &&
          (data.pagination.nextPageToken || data.pagination.next_page_token || data.pagination.cursor)) ||
        null
      );
    }
    function pickAssetsItems(data) {
      if (!data || typeof data !== 'object') return [];
      if (Array.isArray(data.assets)) return data.assets;
      if (Array.isArray(data.items)) return data.items;
      if (Array.isArray(data.files)) return data.files;
      if (Array.isArray(data.results)) return data.results;
      if (data.data && Array.isArray(data.data.assets)) return data.data.assets;
      if (data.data && Array.isArray(data.data.items)) return data.data.items;
      if (Array.isArray(data)) return data;
      return [];
    }
    function assetIsVideo(a) {
      if (!a) return false;
      const mime = String(a.mimeType || a.mime_type || a.contentType || '').toLowerCase();
      if (mime.indexOf('video/') === 0) return true;
      const key = String(a.key || a.name || a.mediaUrl || a.url || '').toLowerCase();
      if (/\.(mp4|webm|mov|m4v)(?:$|\?)/i.test(key)) return true;
      if (/generated_video|\/video(?:$|[/?])/i.test(key)) return true;
      return false;
    }
    function backupAssetId(a) {
      return String((a && (a.assetId || a.id || a.uuid)) || '').toLowerCase();
    }
    function backupIsDeleted(a) {
      if (!a) return true;
      if (a.isDeleted === true || a.deleted === true || a.is_deleted === true || a.isRemoved === true) return true;
      if (a.deleteTime || a.deletedAt || a.deleted_at) return true;
      if (a.auxKeys && String(a.auxKeys.moderated).toLowerCase() === 'true') return true;
      return /delet|remov|moderat|blocked/i.test(String(a.status || a.state || ''));
    }
    function backupIsMediaMime(a) {
      const mime = String(a.mimeType || a.mime_type || a.contentType || '').toLowerCase();
      if (mime) return mime.indexOf('image/') === 0 || mime.indexOf('video/') === 0;
      return assetIsVideo(a) || /\.(png|jpe?g|webp|gif)(?:$|\?)/i.test(String(a.key || a.name || ''));
    }
    async function fetchJsonEx(url, timeout, withCreds) {
      timeout = timeout || 12000;
      const ctrl = new AbortController();
      const t = setTimeout(function () {
        ctrl.abort();
      }, timeout);
      try {
        const r = await fetch(url, {
          signal: ctrl.signal,
          headers: { Accept: 'application/json', Referer: 'https://grok.com/', Origin: 'https://grok.com' },
          credentials: withCreds ? 'include' : 'omit'
        });
        let json = null;
        try {
          json = await r.json();
        } catch (_) {
          json = null;
        }
        if (r.ok && json == null) return { status: -1, json: null };
        return { status: r.status, json: json, ok: r.ok };
      } catch (e) {
        return { status: 0, json: null };
      } finally {
        clearTimeout(t);
      }
    }
    async function fetchJson(url, timeout, withCreds) {
      timeout = timeout || 12000;
      const ctrl = new AbortController();
      const t = setTimeout(function () {
        ctrl.abort();
      }, timeout);
      try {
        const r = await fetch(url, {
          signal: ctrl.signal,
          headers: {
            Accept: 'application/json',
            Referer: 'https://grok.com/',
            Origin: 'https://grok.com'
          },
          credentials: withCreds ? 'include' : 'omit'
        });
        if (!r.ok) return null;
        return await r.json();
      } catch (e) {
        return null;
      } finally {
        clearTimeout(t);
      }
    }
    function unwrapAssetPayload(data) {
      if (!data || typeof data !== 'object') return null;
      const asset = data.asset ?? data.data ?? data;
      if (!asset || typeof asset !== 'object') return null;
      if (asset.code === 'not_found' || asset.message === 'Asset not found' || asset.code === 5) return null;
      if (!(
        asset.assetId ||
        asset.id ||
        asset.mimeType ||
        asset.mime_type ||
        asset.mediaGenInput ||
        asset.ownerUserId ||
        asset.owner_user_id ||
        asset.key ||
        asset.auxKeys ||
        asset.mediaUrl ||
        asset.createTime ||
        asset.createdAt ||
        asset.prompt ||
        asset.summary
      )) {
        return null;
      }
      return asset;
    }
    const _assetMemo = new Map();
    const ASSET_MEMO_OK_MS = 10 * 60 * 1000;
    const ASSET_MEMO_MISS_MS = 30 * 1000;
    function fetchAsset(uuid) {
      const u = String(uuid || '').toLowerCase();
      const hit = _assetMemo.get(u);
      const now = Date.now();
      if (hit) {
        if (hit.p) return hit.p;
        if (now - hit.at < (hit.asset ? ASSET_MEMO_OK_MS : ASSET_MEMO_MISS_MS)) return Promise.resolve(hit.asset);
      }
      const p = fetchAssetNet(u).then(
        function (asset) {
          _assetMemo.set(u, { at: Date.now(), asset: asset || null });
          if (_assetMemo.size > 3000) _assetMemo.delete(_assetMemo.keys().next().value);
          return asset;
        },
        function () {
          _assetMemo.delete(u);
          return null;
        }
      );
      _assetMemo.set(u, { at: now, asset: null, p: p });
      return p;
    }
    const _assetFull = new WeakMap();
    const _assetOffline = new Map();
    function hasGenBlock(a) {
      return !!(a && (a.mediaGenInput || a.prompt || a.summary || a.originalPrompt));
    }
    async function fetchAssetNet(uuid) {
      const url = 'https://grok.com/rest/assets/' + encodeURIComponent(String(uuid).toLowerCase());
      const id = String(uuid).toLowerCase();
      const r1 = await fetchJsonEx(url, 12000, false);
      const c1 = classifyAssetAnswer(r1.status, r1.json, id);
      const asset = r1.ok === false ? null : unwrapAssetPayload(r1.json);
      if (asset) _assetOffline.delete(id);
      if (asset && hasGenBlock(asset)) {
        _assetFull.set(asset, true);
        return asset;
      }
      const r2 = await fetchJsonEx(url, 12000, true);
      const c2 = classifyAssetAnswer(r2.status, r2.json, id);
      const asset2 = r2.ok === false ? null : unwrapAssetPayload(r2.json);
      if (asset2) {
        _assetOffline.delete(id);
        _assetFull.set(asset2, true);
        if (hasGenBlock(asset2) || !asset) return asset2;
        return asset2;
      }
      if (!asset && (c1.kind === 'offline' || c2.kind === 'offline')) {
        _assetOffline.set(id, Date.now());
        if (_assetOffline.size > 5000) _assetOffline.delete(_assetOffline.keys().next().value);
      }
      return asset || null;
    }
    function extractPrompt(asset) {
      if (!asset) return '';
      const mgi = asset.mediaGenInput;
      if (mgi && typeof mgi === 'object') {
        const KINDS = [
          'textToImage',
          'imageToImage',
          'textToVideo',
          'imageToVideo',
          'referenceToVideo',
          'videoExtension',
          'videoEdit',
          'editVideo',
          'imageEdit',
          'editImage',
          'extendVideo',
          'videoExtend'
        ];
        for (let i = 0; i < KINDS.length; i++) {
          const block = mgi[KINDS[i]];
          if (block && typeof block === 'object' && block.prompt) return String(block.prompt).trim();
        }
        for (const block of Object.values(mgi)) {
          if (block && typeof block === 'object' && block.prompt) return String(block.prompt).trim();
        }
      }
      return String(
        asset.summary ||
          asset.prompt ||
          asset.originalPrompt ||
          asset.caption ||
          asset.userPrompt ||
          asset.input_prompt ||
          ''
      ).trim();
    }
    function uuidAfterGenerated(str) {
      if (!str || typeof str !== 'string') return null;
      const m = str.match(/\/generated\/([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})/i);
      if (m) return m[1].toLowerCase();
      const all = str.match(/\/([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})(?=\/|\.|$)/gi);
      if (all && all.length) {
        const last = all[all.length - 1].replace(/^\//, '').toLowerCase();
        return last;
      }
      return null;
    }
    function extractAllParentUuidsFromBlock(block, selfUuid, ownerUserId) {
      if (!block || typeof block !== 'object') return [];
      const self = selfUuid ? String(selfUuid).toLowerCase() : '';
      const owner = ownerUserId ? String(ownerUserId).toLowerCase() : '';
      const candidates = [];
      const seen = new Set();
      function pushId(id) {
        if (id == null) return;
        const s = String(id).toLowerCase().trim();
        if (!UUID_STRICT.test(s) || s === self || (owner && s === owner) || seen.has(s)) return;
        seen.add(s);
        candidates.push(s);
      }
      function pushFromValue(val) {
        if (val == null) return;
        if (typeof val === 'string' || typeof val === 'number') {
          const s = String(val).trim();
          if (UUID_STRICT.test(s)) {
            pushId(s);
            return;
          }
          const fromPath = uuidAfterGenerated(s);
          if (fromPath) {
            pushId(fromPath);
            return;
          }
          const all = s.match(UUID_GLOBAL);
          if (all && all.length) pushId(all[all.length - 1]);
          return;
        }
        if (Array.isArray(val)) {
          val.forEach(pushFromValue);
          return;
        }
        if (typeof val === 'object') {
          pushFromValue(
            val.id || val.assetId || val.uuid || val.videoId || val.sourceVideoId || val.parentId || val.fileMetadataId
          );
          if (val.video) pushFromValue(val.video);
          if (val.asset) pushFromValue(val.asset);
          if (val.source) pushFromValue(val.source);
          ['url', 'src', 'href', 'videoUrl', 'sourceUrl', 'contentUrl'].forEach(function (k) {
            if (typeof val[k] === 'string') pushFromValue(val[k]);
          });
        }
      }
      if (Array.isArray(block.inputAssets)) block.inputAssets.forEach(pushFromValue);
      if (Array.isArray(block.input_assets)) block.input_assets.forEach(pushFromValue);
      if (Array.isArray(block.assets)) block.assets.forEach(pushFromValue);
      if (Array.isArray(block.references)) block.references.forEach(pushFromValue);
      if (Array.isArray(block.image_references)) block.image_references.forEach(pushFromValue);
      if (Array.isArray(block.imageReferences)) block.imageReferences.forEach(pushFromValue);
      [
        'videoId',
        'sourceVideoId',
        'parentId',
        'sourceId',
        'inputId',
        'video',
        'sourceVideo',
        'source_video',
        'inputVideo',
        'input_video',
        'videoAssetId',
        'sourceAssetId',
        'parentAssetId',
        'videoUuid',
        'sourceUuid',
        'parentUuid'
      ].forEach(function (k) {
        if (block[k] != null) pushFromValue(block[k]);
      });
      return candidates;
    }
    function extractAllParentUuidsFromAsset(data, selfUuid) {
      if (!data) return [];
      const self = selfUuid ? String(selfUuid).toLowerCase() : '';
      const owner =
        data && (data.ownerUserId || data.owner_user_id)
          ? String(data.ownerUserId || data.owner_user_id).toLowerCase()
          : '';
      const seen = new Set();
      const out = [];
      function add(u) {
        if (!u || seen.has(u) || u === self || (owner && u === owner)) return;
        if (!UUID_STRICT.test(u)) return;
        seen.add(u);
        out.push(u);
      }
      function addFromAny(val) {
        if (val == null) return;
        if (typeof val === 'string' || typeof val === 'number') {
          const s = String(val).trim();
          if (UUID_STRICT.test(s)) {
            add(s.toLowerCase());
            return;
          }
          const fromPath = uuidAfterGenerated(s);
          if (fromPath) {
            add(fromPath);
            return;
          }
          const all = s.match(UUID_GLOBAL);
          if (all && all.length) add(all[all.length - 1].toLowerCase());
          return;
        }
        if (Array.isArray(val)) {
          val.forEach(addFromAny);
          return;
        }
        if (typeof val === 'object') {
          addFromAny(val.id || val.assetId || val.uuid || val.videoId || val.fileMetadataId);
        }
      }

      try {
        const aux = data.auxKeys;
        if (aux && typeof aux === 'object') {
          const AUX_KEYS = [
            'input_assets',
            'image_references',
            'image_reference',
            'imageReferences',
            'video_references',
            'source_video',
            'source_videos',
            'parent_assets',
            'input_videos',
            'video_ids'
          ];
          for (let i = 0; i < AUX_KEYS.length; i++) {
            let raw = aux[AUX_KEYS[i]];
            if (raw == null || raw === '') continue;
            if (typeof raw === 'string') {
              try {
                raw = JSON.parse(raw);
              } catch (_) {}
            }
            addFromAny(raw);
          }
        }
      } catch (_) {}

      const mgi = data.mediaGenInput;
      if (mgi && typeof mgi === 'object') {
        Object.keys(mgi).forEach(function (k) {
          extractAllParentUuidsFromBlock(mgi[k], self, owner).forEach(add);
        });
      }

      [
        'parentId',
        'parentUuid',
        'sourceVideoId',
        'videoId',
        'sourceAssetId',
        'parentAssetId',
        'originalPostId',
        'original_post_id'
      ].forEach(function (k) {
        if (data[k] != null) addFromAny(data[k]);
      });

      return out;
    }
    function extractParents(asset, selfUuid) {
      return extractAllParentUuidsFromAsset(asset, selfUuid);
    }
    function isGeneratedAsset(asset) {
      if (!asset || typeof asset !== 'object') return false;
      const fs = String(asset.fileSource || '').toUpperCase();
      if (fs.indexOf('IMAGINE_GENERATED') !== -1) return true;
      const mgi = asset.mediaGenInput;
      if (mgi && typeof mgi === 'object' && Object.keys(mgi).length > 0) return true;
      if (extractPrompt(asset)) return true;
      if (asset.isModelGenerated === true) return true;
      return false;
    }
    function isSelfUploadAsset(asset) {
      if (!asset || typeof asset !== 'object') return false;
      const fs = String(asset.fileSource || '').toUpperCase();
      return fs.indexOf('IMAGINE_SELF_UPLOAD') !== -1;
    }
    function extractCreated(asset) {
      if (!asset || typeof asset !== 'object') return '';
      const raw = asset.createdAt || asset.created_at || asset.createTime || asset.create_time || asset.timestamp || '';
      return raw ? String(raw) : '';
    }
    async function probeGrokExifOwnership(uuid, asset) {
      const u = String(uuid || '')
        .toLowerCase()
        .trim();
      if (!UUID_STRICT.test(u)) return false;

      const candidates = [];
      let owner = asset && (asset.ownerUserId || asset.owner_user_id || asset.userId || asset.user_id);
      const key = asset && asset.key;
      if (!owner && key && typeof key === 'string') {
        const m = String(key).match(/users\/([0-9a-f-]{36})\//i);
        if (m) owner = m[1];
      }
      if (!owner && asset) {
        try {
          const blob = JSON.stringify(asset);
          const m2 = blob.match(/users\/([0-9a-f-]{36})\//i);
          if (m2) owner = m2[1];
        } catch (_) {}
      }
      if (!owner && asset && asset.auxKeys) {
        try {
          const auxBlob = JSON.stringify(asset.auxKeys);
          const m3 = auxBlob.match(/users\/([0-9a-f-]{36})\//i);
          if (m3) owner = m3[1];
        } catch (_) {}
      }

      function pushUrl(url) {
        if (!url || typeof url !== 'string') return;
        let s = url.trim();
        if (!s) return;
        if (!/^https?:\/\//i.test(s)) s = 'https://assets.grok.com/' + s.replace(/^\//, '');
        if (
          (/\/content\/?$/i.test(s) || /\/image\.jpg$/i.test(s) || /\/original_image\.jpg$/i.test(s)) &&
          s.indexOf('cache=') === -1
        ) {
          s = s + (s.indexOf('?') === -1 ? '?cache=1' : '&cache=1');
        }
        if (candidates.indexOf(s) === -1) candidates.push(s);
      }

      if (owner) {
        pushUrl('https://assets.grok.com/users/' + owner + '/generated/' + u + '/image.jpg?cache=1');
        pushUrl('https://assets.grok.com/users/' + owner + '/generated/' + u + '/original_image.jpg?cache=1');
        pushUrl('https://assets.grok.com/users/' + owner + '/generated/' + u + '/image.jpg');
        pushUrl('https://assets.grok.com/users/' + owner + '/generated/' + u + '/original_image.jpg');
      }

      if (owner) {
        pushUrl('https://assets.grok.com/users/' + owner + '/' + u + '/content?cache=1');
        pushUrl('https://assets.grok.com/users/' + owner + '/' + u + '/content');
      }

      if (key && typeof key === 'string' && !/\.(mp4|webm|mov|m4v)$/i.test(key)) {
        pushUrl(key);
      }

      try {
        const aux = (asset && asset.auxKeys) || {};
        pushUrl(aux['original-image'] || aux.original_image || aux.image || aux['original_image']);
        pushUrl(aux['preview-image'] || aux.preview_image || asset.previewImageKey);
      } catch (_) {}

      pushUrl('https://assets.grok.com/generated/' + u + '/original_image.jpg?cache=1');
      pushUrl('https://assets.grok.com/generated/' + u + '/image.jpg?cache=1');

      const compact = u.replace(/-/g, '');

      function headerLooksLikeGrok(text) {
        if (!text || text.length < 32) return false;
        if (text.indexOf('Signature:') !== -1) return true;
        if (text.indexOf('7a9eb146-026c-4014-9e80-8e41dd9b246d') !== -1) return true;
        if (text.indexOf('Artist') !== -1) {
          if (text.indexOf(u) !== -1 || text.indexOf(compact) !== -1) return true;
          if (/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i.test(text)) {
            return true;
          }
        }
        if (text.indexOf(u) !== -1 || text.indexOf(compact) !== -1) return true;
        return false;
      }

      async function tryFetchDetailed(url, withCreds, useRange) {
        const ctrl = new AbortController();
        const timer = setTimeout(function () {
          ctrl.abort();
        }, 8000);
        try {
          const headers = { Accept: 'image/*,*/*' };
          if (useRange) headers.Range = 'bytes=0-196607';
          const res = await fetch(url, {
            method: 'GET',
            headers: headers,
            signal: ctrl.signal,
            credentials: withCreds ? 'include' : 'omit',
            cache: 'no-cache'
          });
          clearTimeout(timer);
          if (!res.ok && res.status !== 206) return null;
          const buf = await res.arrayBuffer();
          if (!buf || buf.byteLength < 64) return null;
          const text = new TextDecoder('latin1').decode(buf);
          return headerLooksLikeGrok(text) ? true : false;
        } catch (_) {
          clearTimeout(timer);
          return null;
        }
      }

      let anyFetched = false;
      for (let i = 0; i < candidates.length && i < 8; i++) {
        const url = candidates[i];
        const r1 = await tryFetchDetailed(url, true, true);
        if (r1 === true) return true;
        if (r1 === false) anyFetched = true;
        const r2 = await tryFetchDetailed(url, false, true);
        if (r2 === true) return true;
        if (r2 === false) anyFetched = true;
      }
      for (let i = 0; i < Math.min(3, candidates.length); i++) {
        const r = await tryFetchDetailed(candidates[i], true, false);
        if (r === true) return true;
        if (r === false) anyFetched = true;
      }
      return anyFetched ? false : null;
    }
    async function computeIndexMethod(asset, item, out) {
      item = item || {};
      asset = asset || {};
      out = out || {};

      if (isGeneratedAsset(asset) || item.is_generated === true) {
        return 'Generation';
      }
      const fs = String(asset.fileSource || '').toUpperCase();
      if (fs.indexOf('IMAGINE_GENERATED') !== -1) return 'Generation';

      const uuid = String(item.uuid || asset.assetId || asset.id || '').toLowerCase();
      const hasOwner = !!(asset.ownerUserId || asset.owner_user_id || asset.userId || asset.user_id);
      const looksLikeUpload =
        isSelfUploadAsset(asset) ||
        fs.indexOf('IMAGINE_SELF_UPLOAD') !== -1 ||
        (!isGeneratedAsset(asset) && hasOwner && !extractPrompt(asset));

      if (looksLikeUpload && UUID_STRICT.test(uuid)) {
        try {
          const found = await probeGrokExifOwnership(uuid, asset);
          if (found === true) return 'Grok Media Upload';
          if (found === false) return 'External Media Upload';
          out.unsure = true;
        } catch (_) {
          out.unsure = true;
        }
      }

      const key = String(
        asset.key || asset.url || asset.previewImageKey || '' || item.thumb || item.video_url || '' || ''
      ).toLowerCase();
      if (
        key.indexOf('/users/') !== -1 &&
        (key.indexOf('/content') !== -1 || key.indexOf('/upload') !== -1 || key.indexOf('/generated/') !== -1)
      ) {
        return 'Grok Media Upload';
      }
      if (key.indexOf('/generated/') !== -1) return 'Generation';

      const src = normalizeSource(item.source || asset.source || '');
      if (src === 'Grok' || src === 'Backup' || item.email) return 'Grok Media Upload';
      if (src === 'X' || src === 'Reddit' || src === 'Discord' || src === 'Import') {
        return 'External Media Upload';
      }

      if (isSelfUploadAsset(asset) && hasOwner) return 'Grok Media Upload';
      return 'External Media Upload';
    }
    function detectKind(asset) {
      if (!asset) return { file_type: 'jpg', duration: '', is_extension: false, ext_time: '' };
      const mime = String(asset.mimeType || asset.mime_type || '').toLowerCase();
      const key = String(asset.key || '').toLowerCase();
      const isVideo =
        mime.indexOf('video/') === 0 ||
        ['.mp4', '.webm', '.mov', '.m4v'].some(function (e) {
          return key.endsWith(e);
        });
      let duration = '';
      let is_extension = false;
      let ext_time = '';
      const mgi = asset.mediaGenInput || {};
      if (typeof mgi === 'object') {
        for (const k of Object.keys(mgi)) {
          const block = mgi[k];
          if (!block || typeof block !== 'object') continue;
          const kl = String(k).toLowerCase();
          if (kl.indexOf('extend') !== -1 || kl.indexOf('extension') !== -1) is_extension = true;
          if (block.duration != null) {
            const d = parseFloat(block.duration);
            if (d > 0) duration = d === Math.floor(d) ? d + 's' : d.toFixed(1) + 's';
          }
          const ed = block.extensionDuration != null ? block.extensionDuration : block.extendDuration;
          if (ed != null) {
            const n = parseFloat(ed);
            if (n > 0) {
              ext_time = n === Math.floor(n) ? n + 's' : n.toFixed(1) + 's';
              is_extension = true;
            }
          }
        }
      }
      if (!duration && asset.duration) {
        const d = parseFloat(asset.duration);
        if (d > 0) duration = d === Math.floor(d) ? d + 's' : d.toFixed(1) + 's';
      }
      return {
        file_type: isVideo ? 'mp4' : 'jpg',
        duration: duration,
        is_extension: is_extension,
        ext_time: ext_time
      };
    }
    return {
      fetchAsset: fetchAsset,
      fetchJson: fetchJson,
      fetchJsonEx: fetchJsonEx,
      unwrapAssetPayload: unwrapAssetPayload,
      classifyAssetAnswer: classifyAssetAnswer,
      hasGenBlock: hasGenBlock,
      computeIndexMethod: computeIndexMethod,
      extractParents: extractParents,
      isGeneratedAsset: isGeneratedAsset,
      backupIsDeleted: backupIsDeleted,
      backupIsMediaMime: backupIsMediaMime,
      backupAssetId: backupAssetId,
      assetIsVideo: assetIsVideo,
      pickAssetsItems: pickAssetsItems,
      pickAssetsToken: pickAssetsToken,
      resolveUserEmail: resolveUserEmail,
      detectKind: detectKind,
      extractPrompt: extractPrompt,
      extractCreated: extractCreated,
      UUID_STRICT: UUID_STRICT,
      UUID_GLOBAL: UUID_GLOBAL,
      normalizeSource: normalizeSource,
      _assetMemo: _assetMemo,
      ASSET_MEMO_OK_MS: ASSET_MEMO_OK_MS,
      ASSET_MEMO_MISS_MS: ASSET_MEMO_MISS_MS,
      _assetFull: _assetFull,
      _assetOffline: _assetOffline,
      fetchAssetNet: fetchAssetNet,
      uuidAfterGenerated: uuidAfterGenerated,
      extractAllParentUuidsFromBlock: extractAllParentUuidsFromBlock,
      extractAllParentUuidsFromAsset: extractAllParentUuidsFromAsset,
      isSelfUploadAsset: isSelfUploadAsset,
      probeGrokExifOwnership: probeGrokExifOwnership
    };
  }
  const MODULES = {
    background: function (chrome, fetch, self) {
      const {
        UUID_STRICT,
        UUID_GLOBAL,
        normalizeSource,
        _assetMemo,
        fetchAsset,
        _assetFull,
        _assetOffline,
        hasGenBlock,
        extractPrompt,
        uuidAfterGenerated,
        extractAllParentUuidsFromAsset,
        extractParents,
        isGeneratedAsset,
        extractCreated,
        computeIndexMethod,
        detectKind
      } = REGCORE(fetch, self);

      const GALLERY_KEY = 'galleryItems';
      const GALLERY_ORDER_KEY = 'galleryOrder';
      const GALLERY_PARENTS_KEY = 'galleryParents';
      const GALLERY_CHAINS_KEY = 'galleryChains';
      const GALLERY_DELETED_KEY = 'galleryDeleted';
      const UPLOAD_VERDICT_KEY = 'galleryIndexVerdicts';
      const UPLOAD_VERDICT_MAX = 20000;
      const EXTERNAL_UPLOAD = 'External Media Upload';
      const CHAIN_LOGIC_VERSION = 5;

      function sourceFromSender(sender) {
        try {
          const candidates = [];
          if (sender) {
            if (sender.url) candidates.push(sender.url);
            if (sender.origin) candidates.push(sender.origin);
            if (sender.tab && sender.tab.url) candidates.push(sender.tab.url);
          }
          for (let i = 0; i < candidates.length; i++) {
            const url = String(candidates[i] || '');
            if (!url || url.indexOf('chrome-extension:') === 0) continue;
            let host = '';
            try {
              host = new URL(url).hostname || '';
            } catch (_) {
              continue;
            }
            const h = String(host)
              .replace(/^www\./, '')
              .toLowerCase();
            if (
              h === 'x.com' ||
              h === 'twitter.com' ||
              h.endsWith('.x.com') ||
              h.endsWith('.twitter.com') ||
              h.indexOf('twitter') !== -1
            )
              return 'X';
            if (h === 'reddit.com' || h.endsWith('.reddit.com') || h.indexOf('reddit') !== -1) return 'Reddit';
            if (h.indexOf('discord') !== -1) return 'Discord';
            if (h === 'grok.com' || h.endsWith('.grok.com')) return 'Grok';
          }
        } catch (_) {}
        return '';
      }

      chrome.runtime.onStartup.addListener(async () => {
        pruneRedundantParents().catch(function () {});
        processPendingEnrichments(10).catch(function () {});
        processPendingChains(4).catch(function () {});
      });

      const SHARDS = 256;
      function shardIndex(k) {
        const h = parseInt(String(k).slice(0, 2), 16);
        if (h >= 0) return h % SHARDS;
        let x = 0;
        const str = String(k);
        for (let i = 0; i < str.length; i++) x = (x * 31 + str.charCodeAt(i)) >>> 0;
        return x % SHARDS;
      }
      function makeShardedMap(prefix, legacyKey) {
        const S = { snap: null };
        S.key = function (i) {
          return prefix + ':' + (i < 16 ? '0' : '') + i.toString(16);
        };
        S.metaKey = prefix + ':meta';
        S.allKeys = function () {
          const ks = [];
          for (let i = 0; i < SHARDS; i++) ks.push(S.key(i));
          return ks;
        };
        S.snapshot = function (obj) {
          const m = new Map();
          for (const k in obj) m.set(k, obj[k]);
          return m;
        };
        S.read = async function () {
          const meta = (await chrome.storage.local.get(S.metaKey))[S.metaKey];
          if (meta && meta.v === 1) {
            const data = await chrome.storage.local.get(S.allKeys());
            const obj = {};
            S.allKeys().forEach(function (k) {
              if (data[k]) Object.assign(obj, data[k]);
            });
            if (meta.shards !== SHARDS) {
              await S.writeAll(obj);
              await chrome.storage.local.set({ [S.metaKey]: Object.assign({}, meta, { shards: SHARDS }) });
            } else {
              S.snap = S.snapshot(obj);
            }
            return obj;
          }
          const legacy = (await chrome.storage.local.get(legacyKey))[legacyKey] || {};
          await S.writeAll(legacy);
          await chrome.storage.local.set({
            [S.metaKey]: {
              v: 1,
              shards: SHARDS,
              migrated_at: new Date().toISOString(),
              from: legacyKey,
              count: Object.keys(legacy).length,
              legacy_sig: legacySig(legacy)
            }
          });
          return legacy;
        };
        S.mergeLegacyIfChanged = async function (cur, skip) {
          const meta = (await chrome.storage.local.get(S.metaKey))[S.metaKey];
          if (!meta || meta.v !== 1) return [];
          const legacy = (await chrome.storage.local.get(legacyKey))[legacyKey];
          if (!legacy) return [];
          const sig = legacySig(legacy);
          if (sig === meta.legacy_sig) return [];
          const since = meta.migrated_at || '';
          const merged = [];
          for (const k in legacy) {
            const v = legacy[k];
            if (!v || (skip && skip(k))) continue;
            const stamp = String(v.updated_at || v.saved_at || v.added_at || '');
            if (stamp > since && (!cur[k] || stamp > String(cur[k].updated_at || cur[k].saved_at || ''))) {
              cur[k] = v;
              merged.push(k);
            }
          }
          await chrome.storage.local.set({ [S.metaKey]: Object.assign({}, meta, { legacy_sig: sig }) });
          return merged;
        };
        S.writeAll = async function (obj) {
          const payload = {};
          S.allKeys().forEach(function (k) {
            payload[k] = {};
          });
          for (const k in obj) payload[S.key(shardIndex(k))][k] = obj[k];
          const snap = S.snapshot(obj);
          await chrome.storage.local.set(payload);
          S.snap = snap;
        };
        S.writeDiff = async function (obj) {
          if (!S.snap) {
            await S.writeAll(obj);
            return { changed: Object.keys(obj), removed: [], all: true };
          }
          const dirty = new Set();
          const changed = [];
          const removed = [];
          for (const k in obj) {
            if (S.snap.get(k) !== obj[k]) {
              dirty.add(shardIndex(k));
              changed.push(k);
            }
          }
          S.snap.forEach(function (_v, k) {
            if (!(k in obj)) {
              dirty.add(shardIndex(k));
              removed.push(k);
            }
          });
          if (!dirty.size) return { changed: changed, removed: removed };
          const payload = {};
          dirty.forEach(function (i) {
            payload[S.key(i)] = {};
          });
          for (const k in obj) {
            const i = shardIndex(k);
            if (dirty.has(i)) payload[S.key(i)][k] = obj[k];
          }
          const snap = S.snapshot(obj);
          await chrome.storage.local.set(payload);
          S.snap = snap;
          return { changed: changed, removed: removed, shards: dirty.size };
        };
        return S;
      }
      function legacySig(obj) {
        let n = 0;
        let max = '';
        for (const k in obj) {
          n++;
          const v = obj[k] || {};
          const t = String(v.updated_at || v.saved_at || v.added_at || '');
          if (t > max) max = t;
        }
        return n + '|' + max;
      }
      const _itemsStore = (self && self.__giItemsStore) || makeShardedMap('gi', GALLERY_KEY);
      const _chainsStore = makeShardedMap('gc', GALLERY_CHAINS_KEY);
      const _parentsStore = makeShardedMap('gp', GALLERY_PARENTS_KEY);

      let _memGallery = null;
      let _saveTimer = null;
      let _savePending = false;
      let _galleryLoading = null;
      let _firstScreen = null;
      let _lastOrderSig = '';
      let _galleryRev = 0;
      let _parentRefs = null;
      let _galleryPorts = 0;
      function galleryIsOpen() {
        return _galleryPorts > 0;
      }

      async function loadGallery() {
        if (_memGallery) return { items: _memGallery.items, order: _memGallery.order };
        if (!_galleryLoading) {
          _galleryLoading = (async function () {
            await _firstScreen; // the first screen of the list on display goes out before the full read
            const items = await _itemsStore.read();
            const data = await chrome.storage.local.get(GALLERY_ORDER_KEY);
            let order =
              self && self.__giOrder
                ? self.__giOrder(data[GALLERY_ORDER_KEY], items)
                : data[GALLERY_ORDER_KEY] || Object.keys(items);
            _lastOrderSig = order.length + '|' + order.join(',');
            const purged = await purgeExternalItems(items);
            let stMigrated = 0;
            let chainsForSt = null;
            for (const u in items) {
              const it = items[u];
              if (it && (!it.st || it.st.v !== ST_RULES)) {
                if (!chainsForSt) chainsForSt = await loadChains();
                items[u] = it.st
                  ? (function () {
                      const n = Object.assign({}, it);
                      applyStatus(it, n, null);
                      return n;
                    })()
                  : migrateStatus(it, chainsForSt);
                stMigrated++;
              }
            }
            _memGallery = { items: items, order: order };
            if (stMigrated) saveGallery(items, order);
            if (purged.changed) {
              const rm = new Set(purged.removed);
              order = order.filter(function (x) {
                return !rm.has(x);
              });
              _memGallery.order = order;
              try {
                await flushGalleryNow();
              } catch (_) {}
            }
            return _memGallery;
          })().finally(function () {
            _galleryLoading = null;
          });
        }
        await _galleryLoading;
        return { items: _memGallery.items, order: _memGallery.order };
      }

      let _verdicts = null;
      let _verdictSaveTimer = null;
      async function loadVerdicts() {
        if (_verdicts) return _verdicts;
        try {
          const data = await chrome.storage.local.get(UPLOAD_VERDICT_KEY);
          _verdicts = (data && data[UPLOAD_VERDICT_KEY]) || {};
        } catch (_) {
          _verdicts = {};
        }
        return _verdicts;
      }
      function setVerdict(u, method) {
        if (!_verdicts || !u || !method) return;
        if (_verdicts[u] === method) return;
        _verdicts[u] = method;
        try {
          if (self && self.__giOnVerdict) self.__giOnVerdict(u, method);
        } catch (_) {}
        if (_verdictSaveTimer) return;
        _verdictSaveTimer = setTimeout(function () {
          _verdictSaveTimer = null;
          const keys = Object.keys(_verdicts);
          if (keys.length > UPLOAD_VERDICT_MAX) {
            keys.slice(0, keys.length - UPLOAD_VERDICT_MAX).forEach(function (k) {
              if (_verdicts[k] !== EXTERNAL_UPLOAD) delete _verdicts[k];
            });
          }
          chrome.storage.local.set({ [UPLOAD_VERDICT_KEY]: _verdicts }).catch(function () {});
        }, 2000);
      }
      function isKnownExternal(u) {
        return !!(_verdicts && _verdicts[String(u || '').toLowerCase()] === EXTERNAL_UPLOAD);
      }
      function itemIsExternal(u, it) {
        if (isKnownExternal(u)) return true;
        return !!(it && it.fetched === true && it.index_method === EXTERNAL_UPLOAD && it.is_generated !== true);
      }
      async function purgeExternalItems(items) {
        await loadVerdicts();
        const removed = [];
        let changed = false;
        Object.keys(items).forEach(function (u) {
          const it = items[u];
          if (itemIsExternal(u, it)) {
            if (!isKnownExternal(u)) setVerdict(u, EXTERNAL_UPLOAD);
            delete items[u];
            removed.push(u);
            changed = true;
          } else if (it && it.index_method === EXTERNAL_UPLOAD) {
            items[u] = Object.assign({}, it, { index_method: '' });
            changed = true;
          }
        });
        if (removed.length) console.log('[Grok Inferno] purged External Media Upload items:', removed.length);
        return { changed: changed, removed: removed };
      }
      async function galleryRemoveExternal(u) {
        const pack = await loadGallery();
        cancelQueued([u]);
        if (!pack.items[u]) return false;
        delete pack.items[u];
        await saveGallery(
          pack.items,
          pack.order.filter(function (x) {
            return x !== u;
          })
        );
        try {
          chrome.runtime.sendMessage({ type: 'gallery-updated' }).catch(function () {});
        } catch (_) {}
        return true;
      }

      async function saveGallery(items, order) {
        if (_memGallery && (_memGallery.items !== items || order.length < _memGallery.order.length)) _parentRefs = null;
        _memGallery = { items: items, order: order };
        _savePending = true;
        if (_saveTimer) return;
        _saveTimer = setTimeout(
          function () {
            _saveTimer = null;
            if (!_savePending) return;
            flushGalleryNow().catch(function (e) {
              console.warn('[Grok Inferno] saveGallery failed', e);
              _savePending = true;
              saveGallery(_memGallery.items, _memGallery.order);
            });
          },
          galleryIsOpen() ? 400 : 1500
        );
      }

      let _flushChain = Promise.resolve();
      function flushGalleryNow() {
        if (_saveTimer) {
          clearTimeout(_saveTimer);
          _saveTimer = null;
        }
        _flushChain = _flushChain
          .catch(function () {})
          .then(async function () {
            if (!_memGallery) return;
            _savePending = false;
            const snap = _memGallery;
            const tF = Date.now();
            const res = await _itemsStore.writeDiff(snap.items);
            const sig = snap.order.length + '|' + snap.order.join(',');
            const orderChanged = sig !== _lastOrderSig;
            if (orderChanged) {
              await chrome.storage.local.set({ [GALLERY_ORDER_KEY]: snap.order.slice() });
              _lastOrderSig = sig;
            }
            const fMs = Date.now() - tF;
            _perf.flushes++;
            _perf.flushMs += fMs;
            if (fMs > _perf.flushMaxMs) _perf.flushMaxMs = fMs;
            _perf.shardsWritten += res.shards || 0;
            if (res.changed.length || res.removed.length)
              perfNote(
                'flush',
                fMs,
                res.changed.length + ' changed, ' + res.removed.length + ' removed, ' + (res.shards || 0) + ' shards'
              );
            if (res.removed.length) _parentRefs = null;
            if (res.changed.length || res.removed.length || orderChanged) {
              _galleryRev++;
              try {
                chrome.runtime
                  .sendMessage({
                    type: 'gallery-delta',
                    rev: _galleryRev,
                    changed: res.changed.length <= 300 ? res.changed : null,
                    removed: res.removed,
                    orderChanged: orderChanged,
                    full: !!res.all || res.changed.length > 300
                  })
                  .catch(function () {});
                _perf.deltas++;
              } catch (_) {}
            }
          });
        return _flushChain;
      }

      let _memParents = null;
      let _memChains = null;
      let _parentsSaveTimer = null;
      let _chainsSaveTimer = null;
      let _parentsDirty = false;
      let _chainsDirty = false;

      let _parentsLoading = null;
      async function loadParents() {
        if (_memParents) return _memParents;
        if (!_parentsLoading)
          _parentsLoading = _parentsStore
            .read()
            .then(function (o) {
              if (!_memParents) _memParents = o;
            })
            .finally(function () {
              _parentsLoading = null;
            });
        await _parentsLoading;
        return _memParents;
      }

      async function saveParents() {
        _parentsDirty = true;
        if (_parentsSaveTimer) return;
        _parentsSaveTimer = setTimeout(
          async function () {
            _parentsSaveTimer = null;
            if (!_parentsDirty || !_memParents) return;
            _parentsDirty = false;
            try {
              await _parentsStore.writeDiff(_memParents);
            } catch (e) {
              console.warn('[Grok Inferno] saveParents failed', e);
              _parentsDirty = true;
            }
          },
          galleryIsOpen() ? 400 : 1500
        );
      }

      let _chainsLoading = null;
      async function loadChains() {
        if (_memChains) return _memChains;
        if (!_chainsLoading)
          _chainsLoading = _chainsStore
            .read()
            .then(function (o) {
              if (!_memChains) _memChains = o;
            })
            .finally(function () {
              _chainsLoading = null;
            });
        await _chainsLoading;
        return _memChains;
      }

      async function saveChains() {
        _chainsDirty = true;
        if (_chainsSaveTimer) return;
        _chainsSaveTimer = setTimeout(
          async function () {
            _chainsSaveTimer = null;
            if (!_chainsDirty || !_memChains) return;
            _chainsDirty = false;
            try {
              await _chainsStore.writeDiff(_memChains);
            } catch (e) {
              console.warn('[Grok Inferno] saveChains failed', e);
              _chainsDirty = true;
            }
          },
          galleryIsOpen() ? 400 : 1500
        );
      }

      function nodeToParentRecord(n) {
        if (!n || !n.uuid) return null;
        return {
          uuid: String(n.uuid).toLowerCase(),
          prompt: n.prompt || '',
          parents: Array.isArray(n.parents) ? n.parents : Array.isArray(n.parentUuids) ? n.parentUuids : [],
          kind: n.kind || '',
          file_type: n.file_type || '',
          is_extension: !!n.is_extension,
          ext_time: n.ext_time || '',
          duration: n.duration || '',
          created: n.created || '',
          thumb: n.thumb || 'https://grok.com/imagine/post/' + String(n.uuid).toLowerCase() + '/image',
          video_url: n.video_url || null,
          is_generated: !!n.is_generated,
          index_method: n.index_method || '',
          updated_at: new Date().toISOString()
        };
      }

      async function upsertParentRecord(rec) {
        if (!rec || !rec.uuid || !UUID_STRICT.test(rec.uuid)) return;
        const store = await loadParents();
        const prev = store[rec.uuid] || {};
        const next = Object.assign({}, prev, rec, { uuid: rec.uuid });
        for (const k of Object.keys(prev)) {
          if ((next[k] === '' || next[k] == null || (Array.isArray(next[k]) && !next[k].length)) && prev[k]) {
            next[k] = prev[k];
          }
        }
        store[rec.uuid] = next;
        _memParents = store;
        await saveParents();
      }

      async function persistChainResult(rootUuid, chain) {
        const root = String(rootUuid || '').toLowerCase();
        if (!UUID_STRICT.test(root) || !Array.isArray(chain) || !chain.length) return;

        for (let i = 0; i < chain.length; i++) {
          const n = chain[i];
          const rec = nodeToParentRecord(n);
          if (rec) await upsertParentRecord(rec);
          if (n && Array.isArray(n.multMembers)) {
            for (let j = 0; j < n.multMembers.length; j++) {
              const m = nodeToParentRecord(n.multMembers[j]);
              if (m) await upsertParentRecord(m);
            }
          }
        }

        const chains = await loadChains();
        const mult = [];
        const multNode = chain.find(function (n) {
          return n && n.isMulti && Array.isArray(n.multMembers) && n.multMembers.length;
        });
        if (multNode) {
          multNode.multMembers.forEach(function (m) {
            mult.push({
              uuid: m.uuid,
              prompt: m.prompt || '',
              parents: m.parents || [],
              parentUuid: m.parentUuid || '',
              parentUuids: m.parentUuids || [],
              isMulti: false,
              kind: m.kind || '',
              file_type: m.file_type || '',
              is_extension: !!m.is_extension,
              created: m.created || '',
              thumb: m.thumb || '',
              video_url: m.video_url || null,
              is_generated: !!m.is_generated,
              index_method: m.index_method || '',
              isParentPeek: true
            });
          });
        }
        const slimChain = chain.map(function (n, i) {
          return {
            uuid: n.uuid,
            prompt: n.prompt || '',
            parents: n.parents || [],
            parentUuid: n.parentUuid || '',
            parentUuids: n.parentUuids || n.parents || [],
            isMulti: !!n.isMulti,
            multMembers:
              i === 0 || n.isMulti
                ? (n.multMembers || []).map(function (m) {
                    return {
                      uuid: m.uuid,
                      prompt: m.prompt || '',
                      kind: m.kind || '',
                      file_type: m.file_type || '',
                      is_extension: !!m.is_extension,
                      created: m.created || '',
                      thumb: m.thumb || '',
                      video_url: m.video_url || null,
                      is_generated: !!m.is_generated,
                      index_method: m.index_method || '',
                      isParentPeek: true
                    };
                  })
                : [],
            kind: n.kind || '',
            file_type: n.file_type || '',
            duration: n.duration || '',
            is_extension: !!n.is_extension,
            ext_time: n.ext_time || '',
            created: n.created || '',
            thumb: n.thumb || '',
            video_url: n.video_url || null,
            is_generated: !!n.is_generated,
            index_method: n.index_method || '',
            isParentPeek: i > 0
          };
        });
        chains[root] = {
          chain: slimChain,
          mult: mult,
          saved_at: new Date().toISOString(),
          logic_version: CHAIN_LOGIC_VERSION
        };
        _memChains = chains;
        await saveChains();

        const tip = chain[0];
        const parentNodes = chain.slice(1);
        const pPrompts = parentNodes
          .map(function (n) {
            return (n && n.prompt) || '';
          })
          .filter(Boolean)
          .join(' | ');
        const multPrompts = mult
          .map(function (m) {
            return (m && m.prompt) || '';
          })
          .filter(Boolean)
          .join(' | ');
        const parentsMeta = parentNodes.map(function (n) {
          return {
            uuid: n.uuid,
            prompt: n.prompt || '',
            kind: n.kind || '',
            file_type: n.file_type || '',
            is_extension: !!n.is_extension,
            created: n.created || '',
            thumb: n.thumb || 'https://grok.com/imagine/post/' + n.uuid + '/image',
            video_url: n.video_url || null
          };
        });
        await galleryAdd(root, {
          prompt: tip.prompt || '',
          parents: tip.parents || [],
          parent_prompts: [pPrompts, multPrompts].filter(Boolean).join(' | ') || undefined,
          parents_meta: parentsMeta.length ? parentsMeta : undefined,
          kind: tip.kind || '',
          file_type: tip.file_type || '',
          duration: tip.duration || '',
          is_extension: !!tip.is_extension,
          ext_time: tip.ext_time || '',
          created: tip.created || '',
          thumb: tip.thumb || null,
          video_url: tip.video_url || undefined,
          fetched: true,
          chain_fetched: true
        });
      }

      function itemParentLinks(it) {
        if (!it) return [];
        const out = [];
        const self = String(it.uuid || '').toLowerCase();
        const add = function (v) {
          const p = String((v && typeof v === 'object' ? v.uuid || v.id : v) || '').toLowerCase();
          if (UUID_STRICT.test(p) && p !== self && out.indexOf(p) === -1) out.push(p);
        };
        (Array.isArray(it.parents) ? it.parents : []).forEach(add);
        (Array.isArray(it.parents_meta) ? it.parents_meta : []).forEach(add);
        return out;
      }
      function noteParentRemoved(p, child) {
        try {
          if (self && self.__giOnParentRemoved) self.__giOnParentRemoved(p, child);
        } catch (_) {}
      }
      function pruneAround(items, order, u) {
        if (!_parentRefs) {
          _parentRefs = new Set();
          for (const k in items)
            itemParentLinks(items[k]).forEach(function (p) {
              _parentRefs.add(p);
            });
        }
        let changed = false;
        itemParentLinks(items[u]).forEach(function (p) {
          _parentRefs.add(p);
          if (items[p]) {
            delete items[p];
            changed = true;
            noteParentRemoved(p, u);
          }
        });
        if (items[u] && _parentRefs.has(u)) {
          delete items[u];
          changed = true;
        }
        if (changed) {
          const keep = order.filter(function (x) {
            return !!items[x];
          });
          order.length = 0;
          Array.prototype.push.apply(order, keep);
        }
        return changed;
      }

      async function pruneRedundantParents() {
        const pack = await loadGallery();
        const items = pack.items;
        const order = pack.order;
        const referencedAsParent = new Set();
        Object.keys(items).forEach(function (u) {
          itemParentLinks(items[u]).forEach(function (p) {
            referencedAsParent.add(p);
          });
        });
        _parentRefs = new Set(referencedAsParent);
        let changed = false;
        referencedAsParent.forEach(function (p) {
          if (!items[p]) return;
          delete items[p];
          noteParentRemoved(p, '');
          changed = true;
        });
        if (!changed) return;
        const newOrder = order.filter(function (u) {
          return !!items[u];
        });
        await saveGallery(items, newOrder);
        try {
          chrome.runtime.sendMessage({ type: 'gallery-updated' }).catch(function () {});
        } catch (_) {}
      }

      const ST_RULES = 1;
      const ST_KEYS = ['p', 'd', 'k', 'pp', 'c', 't', 'i'];
      const ST_RECHECK = { 1: [] };
      const ST_MAX_ATTEMPTS = 6;
      function stHasData(it, k) {
        switch (k) {
          case 'p':
            return !!String(it.prompt || '').trim();
          case 'd':
            return !!String(it.created || '').trim();
          case 'k':
            return it.fetched === true && !!String(it.kind || it.file_type || '').trim();
          case 'pp':
            return !!String(it.parent_prompts || '').trim();
          case 'c':
            return false;
          case 't':
            return (
              !it.thumb_offline && !!(it.thumb_ok || (it.fetched === true && it.thumb && !isWeakThumbUrl(it.thumb)))
            );
          case 'i':
            return !!it.index_method;
        }
        return false;
      }
      function applyStatus(prev, next, explicit) {
        const old = (prev && prev.st) || null;
        const st = { v: ST_RULES };
        ST_KEYS.forEach(function (k) {
          st[k] = old && old[k] ? old[k] : 0;
        });
        if (old && old.v !== ST_RULES) {
          for (let v = (old.v || 0) + 1; v <= ST_RULES; v++) {
            (ST_RECHECK[v] || []).forEach(function (k) {
              if (st[k] === 2) st[k] = 0;
            });
          }
        }
        if (explicit) {
          ST_KEYS.forEach(function (k) {
            const e = explicit[k];
            if (e === 1) st[k] = 1;
            else if (e === 2 && st[k] !== 1) st[k] = 2;
          });
        }
        ST_KEYS.forEach(function (k) {
          if (stHasData(next, k)) st[k] = 1;
        });
        if (next.thumb_offline) st.t = 2;
        next.st = st;
        next.done = ST_KEYS.every(function (k) {
          return st[k] === 1 || st[k] === 2;
        })
          ? 1
          : 0;
        if (next.done) {
          delete next.att;
          delete next.gaveup;
        }
      }
      function unknownFields(it) {
        const st = it && it.st;
        if (!st) return ST_KEYS.slice();
        return ST_KEYS.filter(function (k) {
          return !st[k];
        });
      }
      function needsWork(it, now) {
        if (!it || it.done === 1 || it.gaveup) return false;
        if (it.att && it.att.next && now < it.att.next) return false;
        return unknownFields(it).length > 0;
      }
      async function noteAttempt(u) {
        const pack = await loadGallery();
        const it = pack.items[u];
        if (!it || it.done === 1) return;
        const n = ((it.att && it.att.n) || 0) + 1;
        const patch =
          n >= ST_MAX_ATTEMPTS
            ? { att: { n: n, next: 0 }, gaveup: 1 }
            : { att: { n: n, next: Date.now() + Math.min(60000 * Math.pow(2, n), 12 * 3600000) } };
        await galleryAdd(u, patch);
      }
      function migrateStatus(it, chains) {
        const explicit = {};
        const fullProof = it.fetched === true && !!String(it.prompt || '').trim();
        const nParents = Array.isArray(it.parents) ? it.parents.length : 0;
        if (fullProof) {
          if (!String(it.created || '').trim()) explicit.d = 2;
          if (!nParents) {
            explicit.pp = 2;
            explicit.c = 2;
          }
        }
        if (
          it.chain_fetched &&
          chains &&
          chains[it.uuid] &&
          Array.isArray(chains[it.uuid].chain) &&
          chains[it.uuid].chain.length
        ) {
          explicit.c = 1;
        }
        const next = Object.assign({}, it);
        applyStatus(null, next, explicit);
        return next;
      }

      function sameItemData(a, b) {
        const ka = Object.keys(a).filter(function (k) {
          return k !== 'updated_at';
        });
        const kb = Object.keys(b).filter(function (k) {
          return k !== 'updated_at';
        });
        if (ka.length !== kb.length) return false;
        for (let i = 0; i < ka.length; i++) {
          const k = ka[i];
          const x = a[k];
          const y = b[k];
          if (x === y) continue;
          if (x && y && typeof x === 'object' && typeof y === 'object' && JSON.stringify(x) === JSON.stringify(y))
            continue;
          return false;
        }
        return true;
      }

      async function galleryAdd(uuid, extra, opts) {
        extra = extra || {};
        const u = String(uuid || '')
          .toLowerCase()
          .trim();
        if (!UUID_STRICT.test(u)) return null;
        const pack = await loadGallery();
        const items = pack.items;
        if (!items[u] && !(opts && opts.create)) return null;
        if (isKnownExternal(u) || (extra.index_method === EXTERNAL_UPLOAD && extra.verified === true)) {
          if (items[u]) await galleryRemoveExternal(u);
          return null;
        }
        delete extra.verified;
        const explicitSt = extra.__st || null;
        delete extra.__st;
        const order = pack.order;
        const now = new Date().toISOString();
        const prev = items[u] || {
          uuid: u,
          added_at: now,
          source: '',
          kind: '',
          prompt: '',
          parents: [],
          parent_prompts: '',
          created: '',
          file_type: '',
          duration: '',
          is_extension: false,
          ext_time: '',
          thumb: null,
          video_url: null,
          fetched: false
        };
        if (Object.prototype.hasOwnProperty.call(extra, 'source')) {
          const incoming = normalizeSource(extra.source);
          const previous = normalizeSource(prev.source);
          if (incoming) {
            extra.source = incoming;
          } else if (previous) {
            extra.source = previous;
          } else {
            delete extra.source;
          }
        }
        const next = Object.assign({}, prev, extra, { uuid: u, updated_at: now });
        for (const k of Object.keys(prev)) {
          if ((next[k] === '' || next[k] == null || (Array.isArray(next[k]) && !next[k].length)) && prev[k]) {
            next[k] = prev[k];
          }
        }
        next.source = normalizeSource(next.source) || normalizeSource(prev.source) || '';
        if (extra && extra.email) {
          next.email = String(extra.email).toLowerCase().trim();
          next.tags = [];
        } else if (prev.email) {
          next.email = prev.email;
          next.tags = [];
        } else if (Object.prototype.hasOwnProperty.call(extra || {}, 'tags')) {
          next.tags = Array.isArray(extra.tags) ? extra.tags : [];
        }
        const skipPrune = !!(extra && extra.skipPrune);
        delete next.skipPrune;
        delete next.__st;
        if (extra.gaveup === 0) delete next.gaveup;
        if (extra.offline === 0) {
          delete next.offline;
          delete next.offline_at;
        }
        if (extra.thumb_offline === 0) delete next.thumb_offline;
        if (extra.thumb_ok === 0) delete next.thumb_ok;
        if (extra.att && !extra.att.n) delete next.att;
        applyStatus(items[u] || null, next, explicitSt);
        if (items[u] && order.indexOf(u) !== -1 && sameItemData(prev, next)) return prev;
        items[u] = next;
        if (order.indexOf(u) === -1) order.unshift(u);
        if (!skipPrune) pruneAround(items, order, u);
        await saveGallery(items, order);
        return items[u] || null;
      }

      let _deletedList = null;
      async function loadDeleted() {
        if (_deletedList) return _deletedList;
        try {
          const data = await chrome.storage.local.get(GALLERY_DELETED_KEY);
          _deletedList = Array.isArray(data[GALLERY_DELETED_KEY]) ? data[GALLERY_DELETED_KEY] : [];
        } catch (_) {
          _deletedList = [];
        }
        return _deletedList;
      }
      async function setDeleted(uuids, deleted) {
        if (_deletedList && !_deletedList.length) return;
        _deletedList = [];
        try {
          await chrome.storage.local.set({ [GALLERY_DELETED_KEY]: [] });
        } catch (_) {}
      }
      function cancelQueued(uuids) {
        uuids.forEach(function (x) {
          const u = String(x || '').toLowerCase();
          _enrichPriority.delete(u);
          _enrichVisible.delete(u);
          _enrichQueued.delete(u);
          _chainQueued.delete(u);
        });
      }

      async function galleryDelete(uuid) {
        const u = String(uuid).toLowerCase();
        const pack = await loadGallery();
        cancelQueued([u]);
        await setDeleted([u], true);
        if (!pack.items[u]) return false;
        delete pack.items[u];
        await saveGallery(
          pack.items,
          pack.order.filter(function (x) {
            return x !== u;
          })
        );
        await flushGalleryNow();
        return true;
      }

      async function galleryClear() {
        cancelQueued(Array.from(_enrichPriority).concat(Array.from(_enrichQueued), Array.from(_chainQueued)));
        await saveGallery({}, []);
        await flushGalleryNow();
        _memParents = {};
        _memChains = {};
        _parentRefs = null;
        try {
          await _parentsStore.writeAll({});
          await _chainsStore.writeAll({});
          await chrome.storage.local.remove([GALLERY_KEY, GALLERY_PARENTS_KEY, GALLERY_CHAINS_KEY]);
        } catch (_) {}
        _chainQueued.clear();
      }

      function seedAssetFromContent(uuid, a) {
        try {
          const u = String(uuid || '').toLowerCase();
          if (!a || typeof a !== 'object' || Array.isArray(a)) return false;
          const aid = String(a.assetId || a.id || '').toLowerCase();
          if (aid !== u || !hasGenBlock(a)) return false;
          const hit = _assetMemo.get(u);
          if (hit && (hit.p || hit.asset)) return false;
          _assetFull.set(a, true);
          _assetOffline.delete(u);
          _assetMemo.set(u, { at: Date.now(), asset: a });
          return true;
        } catch (_) {
          return false;
        }
      }

      function isAssetOffline(u) {
        return _assetOffline.has(String(u || '').toLowerCase());
      }
      function assetIsFull(asset) {
        return !!(asset && _assetFull.get(asset));
      }

      function isMultiReferenceAsset(data, selfUuid) {
        if (!data) return false;
        const self = selfUuid ? String(selfUuid).toLowerCase() : '';
        const owner =
          data && (data.ownerUserId || data.owner_user_id)
            ? String(data.ownerUserId || data.owner_user_id).toLowerCase()
            : '';
        const seen = new Set();
        let count = 0;
        function add(u) {
          if (!u || seen.has(u) || u === self || (owner && u === owner)) return;
          const s = String(u).toLowerCase().trim();
          if (!UUID_STRICT.test(s)) return;
          seen.add(s);
          count++;
        }
        function addFromAny(val) {
          if (val == null) return;
          if (typeof val === 'string' || typeof val === 'number') {
            const s = String(val).trim();
            if (UUID_STRICT.test(s)) {
              add(s);
              return;
            }
            const fromPath = uuidAfterGenerated(s);
            if (fromPath) {
              add(fromPath);
              return;
            }
            const all = s.match(UUID_GLOBAL);
            if (all && all.length) add(all[all.length - 1]);
            return;
          }
          if (Array.isArray(val)) {
            val.forEach(addFromAny);
            return;
          }
          if (typeof val === 'object') {
            addFromAny(val.id || val.assetId || val.uuid || val.videoId || val.fileMetadataId);
          }
        }

        try {
          const aux = data.auxKeys;
          if (aux && typeof aux === 'object') {
            const MULTI_AUX = [
              'input_assets',
              'image_references',
              'image_reference',
              'imageReferences',
              'video_references',
              'source_videos',
              'parent_assets',
              'input_videos',
              'video_ids'
            ];
            for (let i = 0; i < MULTI_AUX.length; i++) {
              let raw = aux[MULTI_AUX[i]];
              if (raw == null || raw === '') continue;
              if (typeof raw === 'string') {
                try {
                  raw = JSON.parse(raw);
                } catch (_) {}
              }
              if (Array.isArray(raw) && raw.length > 1) {
                raw.forEach(addFromAny);
              }
            }
          }
        } catch (_) {}

        const mgi = data.mediaGenInput;
        if (mgi && typeof mgi === 'object') {
          Object.keys(mgi).forEach(function (k) {
            const block = mgi[k];
            if (!block || typeof block !== 'object') return;
            const MULTI_KEYS = [
              'inputAssets',
              'input_assets',
              'assets',
              'references',
              'image_references',
              'imageReferences'
            ];
            for (let i = 0; i < MULTI_KEYS.length; i++) {
              const arr = block[MULTI_KEYS[i]];
              if (Array.isArray(arr) && arr.length > 1) {
                arr.forEach(addFromAny);
              }
            }
          });
        }

        return count > 1;
      }

      const _indexInflight = new Map();
      async function indexVerdict(u, asset, item) {
        u = String(u || '').toLowerCase();
        await loadVerdicts();
        if (_verdicts[u]) return { method: _verdicts[u], verified: true };
        if (!asset) return { method: '', verified: false };
        if (_indexInflight.has(u)) return _indexInflight.get(u);
        const p = (async function () {
          const out = {};
          const method = await computeIndexMethod(asset, Object.assign({}, item || {}, { uuid: u }), out);
          const verified = !out.unsure;
          if (verified) setVerdict(u, method);
          return { method: method, verified: verified };
        })().finally(function () {
          _indexInflight.delete(u);
        });
        _indexInflight.set(u, p);
        return p;
      }

      async function collectParentChain(rootUuid) {
        const root = String(rootUuid || '').toLowerCase();
        const chain = [];
        const seen = new Set();
        let current = root;
        let depth = 0;
        const PANEL_DEPTH = 12;
        let failed = 0;
        const fa = function (x) {
          return fetchAsset(x).then(
            function (a) {
              if (!a && !isAssetOffline(x)) failed++;
              return a;
            },
            function () {
              failed++;
              return null;
            }
          );
        };

        while (current && !seen.has(current) && depth < PANEL_DEPTH) {
          seen.add(current);
          const asset = await fa(current);
          const prompt = extractPrompt(asset);
          const parentUuids = extractAllParentUuidsFromAsset(asset, current);
          const kindInfo = detectKind(asset);
          const kind = kindInfo.file_type === 'mp4' ? 'Video' : 'Image';
          const created = extractCreated(asset);

          let effectiveParent = '';
          const candidates = parentUuids.filter(function (c) {
            const s = String(c || '').toLowerCase();
            return s && s !== current && !seen.has(s) && UUID_STRICT.test(s);
          });
          let isMulti = isMultiReferenceAsset(asset, current) && candidates.length > 1;

          if (isMulti) {
            const toFetch = candidates.slice();
            const assets = await Promise.all(
              toFetch.map(function (c) {
                return fa(c).catch(function () {
                  return null;
                });
              })
            );
            for (let i = 0; i < toFetch.length; i++) {
              if (isGeneratedAsset(assets[i])) {
                effectiveParent = toFetch[i];
                break;
              }
            }
          } else if (candidates.length >= 1) {
            for (let i = 0; i < candidates.length; i++) {
              if (!seen.has(candidates[i])) {
                effectiveParent = candidates[i];
                break;
              }
            }
          }

          function chainIndexMethod(a, gen) {
            if (gen || isGeneratedAsset(a)) return 'Generation';
            const known = a && _verdicts && _verdicts[String(a.assetId || a.id || '').toLowerCase()];
            if (known) return known;
            const fs = String((a && a.fileSource) || '').toUpperCase();
            if (fs.indexOf('IMAGINE_GENERATED') !== -1) return 'Generation';
            if (fs.indexOf('IMAGINE_SELF_UPLOAD') !== -1) return 'Grok Media Upload';
            return 'External Media Upload';
          }

          let multMembers = [];
          if (isMulti && candidates.length) {
            const cleanCandidates = candidates.filter(function (pu) {
              return String(pu || '').toLowerCase() !== current;
            });
            if (cleanCandidates.length <= 1) {
              isMulti = false;
            } else {
              const metaList = await Promise.all(
                cleanCandidates.map(async function (pu) {
                  const a = await fa(pu).catch(function () {
                    return null;
                  });
                  const ki = detectKind(a);
                  const isVid = ki.file_type === 'mp4';
                  const gen = isGeneratedAsset(a);
                  return {
                    uuid: pu,
                    prompt: extractPrompt(a) || '',
                    parents: [],
                    parentUuid: '',
                    parentUuids: [],
                    isMulti: false,
                    kind: isVid ? 'Video' : 'Image',
                    file_type: ki.file_type,
                    is_extension: !!ki.is_extension,
                    created: extractCreated(a),
                    thumb: preferredThumbUrl(pu, a),
                    video_url: isVid ? 'https://grok.com/imagine/post/' + pu + '/video' : null,
                    is_generated: gen,
                    index_method: chainIndexMethod(a, gen),
                    isParentPeek: true
                  };
                })
              );
              metaList.sort(function (a, b) {
                if (a.is_generated && !b.is_generated) return -1;
                if (!a.is_generated && b.is_generated) return 1;
                return 0;
              });
              multMembers = metaList;
            }
          }

          const isVid = kindInfo.file_type === 'mp4';
          const generated = isGeneratedAsset(asset);
          chain.push({
            uuid: current,
            prompt: prompt,
            parents: candidates,
            parentUuid: effectiveParent || '',
            parentUuids: candidates,
            isMulti: isMulti,
            multMembers: multMembers,
            kind: kind,
            file_type: kindInfo.file_type,
            duration: kindInfo.duration || '',
            is_extension: !!kindInfo.is_extension,
            ext_time: kindInfo.ext_time || '',
            created: created,
            thumb: preferredThumbUrl(current, asset),
            video_url: isVid ? 'https://grok.com/imagine/post/' + current + '/video' : null,
            is_generated: generated,
            index_method: chainIndexMethod(asset, generated),
            isParentPeek: current !== root
          });

          if (!effectiveParent || seen.has(effectiveParent)) break;
          current = effectiveParent;
          depth++;
        }
        chain.incomplete = failed > 0;
        return chain;
      }

      function preferredThumbUrl(uuid, asset) {
        const cands = thumbCandidates(uuid, asset);
        return (cands && cands[0]) || 'https://grok.com/imagine/post/' + String(uuid || '').toLowerCase() + '/image';
      }

      function isWeakThumbUrl(url) {
        const s = String(url || '');
        return /grok\.com\/imagine\/post\//i.test(s) && /\/image\/?$/i.test(s.split('?')[0]);
      }

      function thumbCandidates(uuid, asset) {
        const u = uuid.toLowerCase();
        const owner = asset && (asset.ownerUserId || asset.owner_user_id);
        const aux = (asset && asset.auxKeys) || {};
        const key = asset && asset.key;
        const list = [];
        function push(url) {
          if (!url || typeof url !== 'string') return;
          let s = url.trim();
          if (!s) return;
          if (!/^https?:\/\//i.test(s)) s = 'https://assets.grok.com/' + s.replace(/^\//, '');
          list.push(s);
        }
        const isVid =
          /\.(mp4|webm|mov|m4v)$/i.test(String(key || '')) ||
          String((asset && (asset.mimeType || asset.mime_type)) || '')
            .toLowerCase()
            .indexOf('video/') === 0;
        if (isVid) {
          push(aux['preview-image'] || (asset && asset.previewImageKey));
          if (owner) push('https://assets.grok.com/users/' + owner + '/generated/' + u + '/preview_image.jpg?cache=1');
        }
        if (key && !/\.(mp4|webm|mov|m4v)$/i.test(key)) push(key);
        push(aux['original-image'] || aux.image);
        try {
          const refs = aux.image_reference || aux.image_references || aux.imageReferences;
          if (refs) {
            const arr = Array.isArray(refs) ? refs : [refs];
            arr.forEach(function (r) {
              if (typeof r === 'string' && /^https?:\/\//i.test(r) && !/\.(mp4|webm|mov|m4v)(\?|$)/i.test(r)) {
                push(r);
              } else if (r && typeof r === 'object') {
                push(r.url || r.src || r.href || r.image || r.key);
              }
            });
          }
        } catch (_) {}
        if (owner) {
          push('https://assets.grok.com/users/' + owner + '/generated/' + u + '/image.jpg');
          push('https://assets.grok.com/users/' + owner + '/generated/' + u + '/original_image.jpg');
        }
        push('https://assets.grok.com/generated/' + u + '/image.jpg');
        push('https://grok.com/imagine/post/' + u + '/image');
        push(
          owner
            ? 'https://assets.grok.com/users/' + owner + '/generated/' + u + '/preview_image.jpg?cache=1'
            : 'https://assets.grok.com/generated/' + u + '/preview_image.jpg?cache=1'
        );
        push(aux['preview-image'] || (asset && asset.previewImageKey));
        if (owner) push('https://assets.grok.com/users/' + owner + '/generated/' + u + '/preview_image.jpg');
        push('https://assets.grok.com/generated/' + u + '/preview_image.jpg');
        return Array.from(new Set(list));
      }

      function gridThumbList(uuid, asset, extra) {
        const all = [].concat(extra || [], thumbCandidates(uuid, asset));
        const strong = [];
        const weak = [];
        const seen = new Set();
        all.forEach(function (x) {
          const s0 = String(x || '').trim();
          if (!s0 || seen.has(s0) || /\.(mp4|webm|mov|m4v)(\?|$)/i.test(s0)) return;
          seen.add(s0);
          if (/^https:\/\/assets\.grok\.com\/generated\//i.test(s0)) return;
          if (/grok\.com\/imagine\/post\//i.test(s0)) weak.push(s0);
          else strong.push(s0);
        });
        return strong.slice(0, 6).concat(weak.slice(0, 1));
      }

      function videoCandidates(uuid, asset) {
        const u = uuid.toLowerCase();
        const owner = asset && (asset.ownerUserId || asset.owner_user_id);
        const aux = (asset && asset.auxKeys) || {};
        const key = asset && asset.key;
        const list = [];
        function push(url) {
          if (!url || typeof url !== 'string') return;
          let s = url.trim();
          if (!s) return;
          if (!/^https?:\/\//i.test(s)) s = 'https://assets.grok.com/' + s.replace(/^\//, '');
          if (!/[?&]cache=1/.test(s)) s += (s.indexOf('?') !== -1 ? '&' : '?') + 'cache=1';
          list.push(s);
        }
        if (key) push(key);
        if (asset && asset.mediaUrl) push(asset.mediaUrl);
        if (asset && asset.hd1080MediaUrl) push(asset.hd1080MediaUrl);
        if (asset && asset.hdMediaUrl) push(asset.hdMediaUrl);
        ['video', 'video-mp4', 'content', 'original', 'hd-video', 'generated_video'].forEach(function (ak) {
          push(aux[ak]);
        });
        if (owner) {
          push('https://assets.grok.com/users/' + owner + '/generated/' + u + '/generated_video.mp4');
          push('https://assets.grok.com/users/' + owner + '/generated/' + u + '/generated_video_hd.mp4');
          push('https://assets.grok.com/users/' + owner + '/generated/' + u + '/generated_video_1080_hd.mp4');
          push('https://assets.grok.com/users/' + owner + '/generated/' + u + '/video.mp4');
          push('https://assets.grok.com/users/' + owner + '/generated/' + u + '/content');
          push('https://assets.grok.com/users/' + owner + '/' + u + '/content');
        }
        push('https://assets.grok.com/generated/' + u + '/generated_video.mp4');
        push('https://assets.grok.com/generated/' + u + '/video.mp4');
        push('https://assets.grok.com/generated/' + u + '/content');
        push('https://grok.com/imagine/post/' + u + '/video');
        return Array.from(new Set(list));
      }

      async function probeUrl(url, expect) {
        try {
          const s = String(url || '');
          if (/discordapp\.net\/external\//i.test(s)) return null;
          if (/tenor\.com|giphy\.com|klipy\.com|redgifs\.com|gfycat\.com/i.test(s)) return null;
          const r = await fetch(url, {
            method: 'GET',
            headers: { Range: 'bytes=0-2047', Referer: 'https://grok.com/' },
            credentials: 'omit'
          });
          if (r.status !== 200 && r.status !== 206) return null;
          const ct = (r.headers.get('content-type') || '').toLowerCase();
          if (expect === 'image' && (ct.indexOf('image') !== -1 || ct.indexOf('octet-stream') !== -1 || !ct))
            return url;
          if (
            expect === 'video' &&
            (ct.indexOf('video') !== -1 || ct.indexOf('octet-stream') !== -1 || ct.indexOf('mp4') !== -1 || !ct)
          )
            return url;
          if (!expect) return url;
        } catch (e) {}
        return null;
      }

      async function resolveThumb(uuid, asset, dead) {
        const cands = thumbCandidates(uuid, asset).filter(function (x) {
          return !dead || dead.indexOf(x) === -1;
        });
        for (let i = 0; i < cands.length; i++) {
          const ok = await probeUrl(cands[i], 'image');
          if (ok) return ok;
        }
        return 'https://grok.com/imagine/post/' + uuid + '/image';
      }

      async function resolveVideo(uuid, asset) {
        const cands = videoCandidates(uuid, asset);
        for (let i = 0; i < cands.length; i++) {
          const ok = await probeUrl(cands[i], 'video');
          if (ok) return ok;
        }
        return 'https://grok.com/imagine/post/' + String(uuid).toLowerCase() + '/video';
      }

      async function resolveAndCacheVideo(uuid) {
        const u = String(uuid || '').toLowerCase();
        if (!UUID_STRICT.test(u)) return null;
        const pack = await loadGallery();
        const existing = pack.items[u];
        if (existing && existing.video_url && /assets\.grok\.com|generated_video|\.mp4/i.test(existing.video_url)) {
          return existing.video_url;
        }
        const asset = await fetchAsset(u);
        const url = await resolveVideo(u, asset);
        if (url) {
          await galleryAdd(u, { video_url: url, kind: 'Video', file_type: 'mp4' });
        }
        return url;
      }

      async function enrichItem(uuid, attempt, onBasic, opts) {
        attempt = attempt || 0;
        opts = opts || {};
        const u = String(uuid).toLowerCase();
        if (opts.fresh && attempt === 0) _assetMemo.delete(u);
        let asset = await fetchAsset(u);
        if (!asset && isAssetOffline(u)) {
          const off = {};
          ST_KEYS.forEach(function (k) {
            off[k] = 2;
          });
          const cur = await galleryAdd(u, { offline: 1, offline_at: new Date().toISOString(), __st: off });
          if (onBasic) {
            try {
              onBasic(cur);
            } catch (_) {}
          }
          return cur;
        }
        if (!asset && attempt < 2) {
          _assetMemo.delete(u);
          await new Promise(function (r) {
            setTimeout(r, 200 + attempt * 300);
          });
          return enrichItem(u, attempt + 1, onBasic, opts);
        }
        if (!asset) {
          const cur = await galleryAdd(u, {});
          if (onBasic) {
            try {
              onBasic(cur);
            } catch (_) {}
          }
          return cur;
        }
        const prompt = extractPrompt(asset);
        const parents = extractParents(asset, u);
        const kindInfo = detectKind(asset);
        const created = extractCreated(asset);
        const isVid = kindInfo.file_type === 'mp4';
        const generated = isGeneratedAsset(asset);
        const cands = isVid ? videoCandidates(u, asset) : [];
        const quickVideo = cands.length ? cands[0] : isVid ? 'https://grok.com/imagine/post/' + u + '/video' : null;
        const pack = await loadGallery();
        const prevItem = (pack.items && pack.items[u]) || {};
        const full = assetIsFull(asset);
        const thumbUrl = preferredThumbUrl(u, asset);
        const st1 = {
          p: prompt ? 1 : full ? 2 : 0,
          d: created ? 1 : full ? 2 : 0,
          k: asset.mimeType || asset.mime_type || asset.key ? 1 : 0,
          t: !isWeakThumbUrl(thumbUrl) ? 1 : full ? 2 : 0
        };
        if (full && !(parents && parents.length)) {
          st1.pp = 2;
          st1.c = 2;
        }
        const first = await galleryAdd(u, {
          __st: st1,
          offline: 0,
          prompt: prompt,
          parents: parents,
          created: created,
          file_type: kindInfo.file_type,
          kind: isVid ? 'Video' : 'Image',
          duration: kindInfo.duration,
          is_extension: kindInfo.is_extension,
          ext_time: kindInfo.ext_time,
          thumb: preferredThumbUrl(u, asset),
          video_url: quickVideo || undefined,
          is_generated: generated,
          fetched: true
        });
        if (!first) return null;
        if (onBasic) {
          try {
            onBasic(first);
          } catch (_) {}
        }
        const iv = await indexVerdict(
          u,
          asset,
          Object.assign({}, prevItem, { uuid: u, is_generated: generated, created: created || prevItem.created })
        );
        const indexMethod = iv.method;
        const saved = await galleryAdd(
          u,
          iv.verified || indexMethod !== EXTERNAL_UPLOAD
            ? {
                index_method: iv.verified ? indexMethod : indexMethod === EXTERNAL_UPLOAD ? '' : indexMethod,
                verified: iv.verified,
                __st: { i: iv.verified ? 1 : 0 }
              }
            : { index_method: '', __st: { i: 0 } }
        );
        if (!saved) return null;
        try {
          let parentPrompts = '';
          let parentsMeta = [];
          let ppProof = 0;
          if (parents && parents.length) {
            const toFetch = parents.slice(0, 6);
            const parentAssets = await Promise.all(
              toFetch.map(function (pu) {
                return fetchAsset(pu).catch(function () {
                  return null;
                });
              })
            );
            const parts = [];
            for (let i = 0; i < parentAssets.length; i++) {
              const pa = parentAssets[i];
              const pp = extractPrompt(pa);
              const pki = detectKind(pa);
              const pu = toFetch[i];
              if (pp) parts.push(pp);
              parentsMeta.push({
                uuid: pu,
                prompt: pp || '',
                kind: pki.file_type === 'mp4' ? 'Video' : 'Image',
                file_type: pki.file_type,
                is_extension: !!pki.is_extension,
                created: extractCreated(pa),
                thumb: preferredThumbUrl(pu, pa),
                video_url: pki.file_type === 'mp4' ? 'https://grok.com/imagine/post/' + pu + '/video' : null
              });
            }
            parentPrompts = parts.join(' | ');
            if (
              !parentPrompts &&
              parents.length <= 6 &&
              parentAssets.every(function (pa, i) {
                return pa ? assetIsFull(pa) : isAssetOffline(toFetch[i]);
              })
            )
              ppProof = 2;
          }
          const wantMedia = opts.media === true || (opts.media == null && galleryIsOpen());
          const thumb = wantMedia ? await resolveThumb(u, asset, prevItem.thumb_dead) : null;
          let video_url = null;
          if (isVid && wantMedia) video_url = await resolveVideo(u, asset);
          const patch = {};
          if (parentPrompts) patch.parent_prompts = parentPrompts;
          if (parentsMeta.length) patch.parents_meta = parentsMeta;
          if (thumb && !(isWeakThumbUrl(thumb) && saved && saved.thumb && !isWeakThumbUrl(saved.thumb))) {
            patch.thumb = thumb;
          }
          if (video_url) patch.video_url = video_url;
          if (ppProof) patch.__st = { pp: ppProof };
          if (Object.keys(patch).length) {
            const out = await galleryAdd(u, patch);
            if (parents && parents.length) enqueueChain(u);
            else await galleryAdd(u, { chain_fetched: true });
            return out;
          }
        } catch (e) {
          console.warn('[Grok Inferno] enrich phase2 failed', u, e);
        }
        if (parents && parents.length) enqueueChain(u);
        else await galleryAdd(u, { chain_fetched: true });
        return saved;
      }

      let _enrichQueueRunning = false;
      const _enrichQueued = new Set();
      let _enrichDirty = false;
      const _enrichPriority = new Set();
      const _enrichInFlight = new Set();
      const _enrichLastTry = new Map();
      const ENRICH_RETRY_MS = 5 * 60 * 1000;
      const ENRICH_PRIORITY_CONC = 2;
      let _priorityWorkers = 0;

      async function runEnrich(u, opts) {
        _enrichInFlight.add(u);
        _enrichPriority.delete(u);
        _enrichQueued.delete(u);
        _perf.enrich++;
        try {
          const it = (await loadGallery()).items[u];
          const unk = it ? unknownFields(it) : ST_KEYS;
          if (
            it &&
            it.fetched === true &&
            unk.length &&
            unk.every(function (k) {
              return k === 'c';
            })
          ) {
            enqueueChain(u);
          } else {
            await enrichItem(u, 0, null, opts);
          }
        } finally {
          _enrichInFlight.delete(u);
          _enrichLastTry.set(u, Date.now());
        }
        try {
          const after = (await loadGallery()).items[u];
          if (
            after &&
            after.done !== 1 &&
            unknownFields(after).some(function (k) {
              return k !== 'c';
            })
          )
            await noteAttempt(u);
        } catch (_) {}
      }

      async function drainPriorityEnrich() {
        if (_priorityWorkers >= ENRICH_PRIORITY_CONC) return;
        _priorityWorkers++;
        try {
          while (_enrichPriority.size) {
            const u = _enrichPriority.values().next().value;
            _enrichPriority.delete(u);
            if (_enrichInFlight.has(u)) continue;
            try {
              await runEnrich(u);
            } catch (e) {
              console.warn('[Grok Inferno] enrich failed', u, e);
            }
          }
        } finally {
          _priorityWorkers--;
        }
      }

      const _enrichVisible = new Set();
      let _visibleWorkers = 0;
      async function drainVisibleEnrich() {
        if (_visibleWorkers >= 2) return;
        _visibleWorkers++;
        try {
          while (_enrichVisible.size) {
            const u = _enrichVisible.values().next().value;
            _enrichVisible.delete(u);
            if (_enrichInFlight.has(u) || _enrichPriority.has(u)) continue;
            if (!needsWork((await loadGallery()).items[u], Date.now())) continue;
            try {
              await runEnrich(u);
            } catch (e) {
              console.warn('[Grok Inferno] enrich failed', u, e);
            }
          }
        } finally {
          _visibleWorkers--;
        }
      }
      function enqueueVisibleEnrich(uuid) {
        const u = String(uuid || '').toLowerCase();
        if (!UUID_STRICT.test(u)) return;
        _enrichVisible.add(u);
        drainVisibleEnrich();
        drainVisibleEnrich();
      }

      function enqueueEnrich(uuid) {
        const u = String(uuid || '').toLowerCase();
        if (!UUID_STRICT.test(u)) return;
        _enrichPriority.add(u);
        for (let i = 0; i < ENRICH_PRIORITY_CONC; i++) drainPriorityEnrich();
      }

      async function processPendingEnrichments(limit) {
        if (_enrichQueueRunning) {
          _enrichDirty = true;
          return;
        }
        _enrichQueueRunning = true;
        try {
          do {
            _enrichDirty = false;
            const pack = await loadGallery();
            const open = galleryIsOpen();
            const now = Date.now();
            for (const u of pack.order) {
              const it = pack.items[u];
              if (!needsWork(it, now)) continue;
              const unk = unknownFields(it);
              if (
                it.fetched === true &&
                unk.every(function (k) {
                  return k === 'c';
                })
              )
                continue;
              const recent = now - (_enrichLastTry.get(u) || 0) < ENRICH_RETRY_MS;
              if (!recent) _enrichQueued.add(u);
            }
            const batch = [];
            const maxBatch = open ? limit || 40 : Math.min(limit || 10, 10);
            _enrichQueued.forEach(function (u) {
              if (batch.length < maxBatch) batch.push(u);
            });
            if (!batch.length) break;

            const CONC = open ? 3 : 1;
            let cursor = 0;
            async function worker() {
              while (cursor < batch.length) {
                const idx = cursor++;
                const u = batch[idx];
                _enrichQueued.delete(u);
                if (_enrichInFlight.has(u)) continue;
                try {
                  await runEnrich(u, { media: false });
                } catch (e) {
                  console.warn('[Grok Inferno] enrich failed', u, e);
                }
                if (!galleryIsOpen())
                  await new Promise(function (r) {
                    setTimeout(r, 400);
                  });
              }
            }
            await Promise.all(
              Array.from({ length: CONC }, function () {
                return worker();
              })
            );
            await new Promise(function (r) {
              setTimeout(r, galleryIsOpen() ? 80 : 1000);
            });
          } while (_enrichDirty || _enrichQueued.size > 0);
        } finally {
          _enrichQueueRunning = false;
          if (_enrichQueued.size > 0 || _enrichDirty) {
            setTimeout(function () {
              processPendingEnrichments();
            }, 200);
          }
        }
      }

      setInterval(function () {
        processPendingEnrichments(30).catch(function () {});
        processPendingChains(8).catch(function () {});
      }, 8000);

      let _chainQueueRunning = false;
      const _chainQueued = new Set();
      let _chainDirty = false;

      function enqueueChain(uuid) {
        const u = String(uuid || '').toLowerCase();
        if (!UUID_STRICT.test(u)) return;
        _chainQueued.add(u);
        _chainDirty = true;
        processPendingChains();
      }

      async function processPendingChains(limit) {
        if (_chainQueueRunning) {
          _chainDirty = true;
          return;
        }
        _chainQueueRunning = true;
        try {
          do {
            _chainDirty = false;
            const pack = await loadGallery();
            const nowC = Date.now();
            for (const u of pack.order) {
              const it = pack.items[u];
              if (!it) continue;
              if (it.fetched === false || it.fetched == null) continue;
              if (it.st && it.st.c) continue;
              if (it.gaveup || (it.att && it.att.next && nowC < it.att.next)) continue;
              if (!it.st && it.chain_fetched) continue;
              _chainQueued.add(u);
            }
            const batch = [];
            const maxBatch = limit || 6;
            _chainQueued.forEach(function (u) {
              if (batch.length < maxBatch) batch.push(u);
            });
            if (!batch.length) break;

            const CONC = galleryIsOpen() ? 2 : 1;
            let cursor = 0;
            async function worker() {
              while (cursor < batch.length) {
                const idx = cursor++;
                const u = batch[idx];
                _chainQueued.delete(u);
                try {
                  const ch = await loadChains();
                  if (ch[u] && ch[u].chain && ch[u].chain.length && !ch[u].incomplete) {
                    await galleryAdd(u, { chain_fetched: true, __st: { c: 1 } });
                    continue;
                  }
                  _perf.chains++;
                  const chain = await collectParentChain(u);
                  if (chain && chain.length) {
                    await persistChainResult(u, chain);
                    await galleryAdd(u, { chain_fetched: true, __st: { c: chain.incomplete ? 0 : 1 } });
                    if (chain.incomplete) await noteAttempt(u);
                  } else {
                    await galleryAdd(u, { chain_fetched: true });
                    await noteAttempt(u);
                  }
                } catch (e) {
                  console.warn('[Grok Inferno] chain prefetch failed', u, e);
                }
                if (!galleryIsOpen())
                  await new Promise(function (r) {
                    setTimeout(r, 400);
                  });
              }
            }
            await Promise.all(
              Array.from({ length: CONC }, function () {
                return worker();
              })
            );
            await new Promise(function (r) {
              setTimeout(r, galleryIsOpen() ? 120 : 1000);
            });
          } while (_chainDirty || _chainQueued.size > 0);
        } finally {
          _chainQueueRunning = false;
          if (_chainQueued.size > 0 || _chainDirty) {
            setTimeout(function () {
              processPendingChains();
            }, 400);
          }
        }
      }

      async function downloadOriginal(uuid) {
        const u = uuid.toLowerCase();
        const pack = await loadGallery();
        let item = pack.items[u];
        if (!item || !item.fetched) {
          item = await enrichItem(u);
        }
        const asset = await fetchAsset(u);
        const isVideo = (item && item.file_type) === 'mp4';
        let candidates = isVideo ? videoCandidates(u, asset) : thumbCandidates(u, asset);
        if (isVideo) {
          candidates = candidates
            .map(function (c) {
              return c.replace(/[?&]cache=1/g, '').replace(/[?&]$/, '');
            })
            .concat(candidates);
        }

        for (let i = 0; i < candidates.length; i++) {
          const url = candidates[i];
          try {
            const r = await fetch(url, {
              headers: { Referer: 'https://grok.com/', Origin: 'https://grok.com' },
              credentials: 'omit'
            });
            if (!r.ok) continue;
            const ct = (r.headers.get('content-type') || '').toLowerCase();
            if (ct.indexOf('html') !== -1 || ct.indexOf('json') !== -1) continue;
            const buf = await r.arrayBuffer();
            if (buf.byteLength < 500) continue;

            let ext = isVideo ? 'mp4' : 'jpg';
            if (isVideo && ct.indexOf('webm') !== -1) ext = 'webm';
            if (!isVideo) {
              const bytes = new Uint8Array(buf);
              if (bytes[0] === 0x89 && bytes[1] === 0x50) ext = 'png';
              else if (bytes[0] === 0x52 && bytes[1] === 0x49) ext = 'webp';
            }

            const mime = isVideo
              ? ext === 'webm'
                ? 'video/webm'
                : 'video/mp4'
              : ext === 'png'
                ? 'image/png'
                : ext === 'webp'
                  ? 'image/webp'
                  : 'image/jpeg';
            const blob = new Blob([buf], { type: mime });
            const objUrl = URL.createObjectURL(blob);
            const filename = u + '.' + ext;
            await chrome.downloads.download({
              url: objUrl,
              filename: 'GrokInferno/' + filename,
              saveAs: false,
              conflictAction: 'uniquify'
            });
            setTimeout(function () {
              URL.revokeObjectURL(objUrl);
            }, 60000);
            return { ok: true, filename: filename, size: buf.byteLength };
          } catch (e) {
            continue;
          }
        }
        return { ok: false, error: 'could not download the original media' };
      }

      const _perf = {
        since: Date.now(),
        flushes: 0,
        flushMs: 0,
        flushMaxMs: 0,
        shardsWritten: 0,
        deltas: 0,
        msgs: {},
        enrich: 0,
        chains: 0
      };
      let _perfLog = false;
      try {
        chrome.storage.local
          .get('grokInfernoPerf')
          .then(function (d) {
            _perfLog = !!(d && d.grokInfernoPerf);
          })
          .catch(function () {});
      } catch (_) {}
      function perfNote(kind, ms, extra) {
        if (_perfLog) console.log('[Grok Inferno perf bg]', kind, ms != null ? ms.toFixed(1) + ' ms' : '', extra || '');
      }

      try {
        if (chrome.runtime.onSuspend) {
          chrome.runtime.onSuspend.addListener(function () {
            flushGalleryNow().catch(function () {});
          });
        }
      } catch (_) {}

      try {
        chrome.runtime.onConnect.addListener(function (port) {
          if (!port || port.name !== 'gallery') return;
          _galleryPorts++;
          port.onDisconnect.addListener(function () {
            _galleryPorts = Math.max(0, _galleryPorts - 1);
            if (!_galleryPorts) flushGalleryNow().catch(function () {});
          });
        });
      } catch (_) {}

      chrome.runtime.onMessage.addListener(function (msg, sender, sendResponse) {
        if (msg && msg.type) _perf.msgs[msg.type] = (_perf.msgs[msg.type] || 0) + 1;
        if (msg && msg.type === 'perf-stats') {
          sendResponse({
            ok: true,
            uptime_s: Math.round((Date.now() - _perf.since) / 1000),
            galleryOpen: galleryIsOpen(),
            items: _memGallery ? _memGallery.order.length : null,
            flushes: _perf.flushes,
            flushAvgMs: _perf.flushes ? +(_perf.flushMs / _perf.flushes).toFixed(1) : 0,
            flushMaxMs: +_perf.flushMaxMs.toFixed(1),
            shardsWritten: _perf.shardsWritten,
            deltasSent: _perf.deltas,
            enrichRuns: _perf.enrich,
            chainWalks: _perf.chains,
            queues: {
              priority: _enrichPriority.size,
              visible: _enrichVisible.size,
              backlog: _enrichQueued.size,
              chains: _chainQueued.size,
              inFlight: _enrichInFlight.size
            },
            messages: _perf.msgs
          });
          return false;
        }
        if (!msg || !msg.type) return false;

        if (msg.type === 'gallery-first') {
          if (_memGallery || !_itemsStore.first) sendResponse({ ok: false });
          else
            _firstScreen = _itemsStore.first(msg).then(sendResponse, function () {
              sendResponse({ ok: false });
            });
          return true;
        }

        if (msg.type === 'gallery-list') {
          pruneRedundantParents()
            .then(function () {
              return loadGallery();
            })
            .then(function (pack) {
              const list = pack.order
                .map(function (u) {
                  return pack.items[u];
                })
                .filter(Boolean);
              const inOrder = new Set(pack.order);
              Object.keys(pack.items).forEach(function (u) {
                if (!inOrder.has(u)) list.push(pack.items[u]);
              });
              sendResponse({ ok: true, items: list, count: list.length, rev: _galleryRev });
              processPendingEnrichments(6).catch(function () {});
              processPendingChains(4).catch(function () {});
            })
            .catch(function () {
              sendResponse({ ok: false, items: [], count: 0 });
            });
          return true;
        }

        if (msg.type === 'gallery-add-batch') {
          const list = Array.isArray(msg.items) ? msg.items : [];
          const tabSource = sourceFromSender(sender);
          const manual = /^chrome-extension:/i.test(String((sender && (sender.url || sender.origin)) || ''));
          (async function () {
            const accepted = [];
            const rejected = [];
            const external = [];
            const deleted = new Set(await loadDeleted());
            await loadVerdicts();
            const vet = async function (it) {
              const u = String(it.uuid || '').toLowerCase();
              if (!UUID_STRICT.test(u)) return;
              if (!manual && deleted.has(u)) {
                rejected.push(u);
                return;
              }
              if (isKnownExternal(u)) {
                external.push(u);
                return;
              }
              let src = normalizeSource(it.source) || normalizeSource(msg.source) || normalizeSource(tabSource);
              const fromSite = src === 'X' || src === 'Reddit' || src === 'Discord';
              const fromBackup = src === 'Backup';
              if (src === 'Grok') {
                rejected.push(u);
                return;
              }
              if (fromSite && it.asset) seedAssetFromContent(u, it.asset);
              const asset = await fetchAsset(u);
              if (!fromSite && !fromBackup) {
                if (!asset) {
                  rejected.push(u);
                  return;
                }
                if (!src) src = 'Import';
              }
              let verdict = null;
              if (asset) {
                verdict = await indexVerdict(u, asset, { source: src, email: it.email || msg.email || '' });
                if (verdict.verified && verdict.method === EXTERNAL_UPLOAD) {
                  external.push(u);
                  return;
                }
              }
              const patch = {
                source: src || 'Import',
                kind: it.kind || '',
                thumb:
                  it.thumb && !/^(blob|data):/i.test(String(it.thumb))
                    ? it.thumb
                    : 'https://grok.com/imagine/post/' + u + '/image',
                prompt: it.prompt || ''
              };
              if (fromBackup || it.email) {
                patch.email = String(it.email || msg.email || '')
                  .toLowerCase()
                  .trim();
                patch.tags = [];
              }
              if (verdict && verdict.verified) patch.index_method = verdict.method;
              if (Array.isArray(it.tags) && !patch.email) patch.tags = it.tags;
              const made = await galleryAdd(u, patch, { create: true });
              if (!made) {
                external.push(u);
                return;
              }
              accepted.push(u);
              enqueueEnrich(u);
            };
            let next = 0;
            const lane = async function () {
              while (next < list.length) {
                const it = list[next++] || {};
                try {
                  await vet(it);
                } catch (e) {
                  console.warn('[Grok Inferno] add-batch item', e);
                }
              }
            };
            await Promise.all([lane(), lane(), lane(), lane(), lane(), lane()]);
            if (manual && accepted.length) await setDeleted(accepted, false);
            try {
              await flushGalleryNow();
            } catch (_) {}
            try {
              chrome.runtime.sendMessage({ type: 'gallery-updated', count: accepted.length }).catch(function () {});
            } catch (_) {}
            processPendingEnrichments(40).catch(function () {});
            processPendingChains(6).catch(function () {});
            sendResponse({
              ok: true,
              accepted: accepted,
              rejected: rejected.concat(external),
              external: external,
              count: accepted.length
            });
          })();
          return true;
        }

        if (msg.type === 'gallery-card-thumb') {
          (async function () {
            const u = String(msg.uuid || '').toLowerCase();
            if (!UUID_STRICT.test(u)) {
              sendResponse({ ok: false });
              return;
            }
            try {
              if (msg.dead) {
                const url = String(msg.dead);
                const pack = await loadGallery();
                const it = pack.items[u];
                if (it && /^https:\/\//i.test(url) && (it.thumb_dead || []).indexOf(url) === -1) {
                  const patch = { thumb_dead: (it.thumb_dead || []).concat([url]).slice(-8) };
                  if (it.thumb_ok === url) patch.thumb_ok = 0;
                  await galleryAdd(u, patch);
                }
                sendResponse({ ok: true });
                return;
              }
              if (msg.thumbAbsent) {
                await galleryAdd(u, { thumb_offline: 1, __st: { t: 2 } });
                sendResponse({ ok: true });
                return;
              }
              if (msg.persist) {
                const url = String(msg.persist);
                if (!isWeakThumbUrl(url) && /^https:\/\//i.test(url)) {
                  const pack = await loadGallery();
                  const it = pack.items[u];
                  if (it && (it.thumb_ok !== url || it.thumb_offline)) {
                    const patch = { thumb_ok: url, thumb_offline: 0 };
                    if (!it.thumb || isWeakThumbUrl(it.thumb)) patch.thumb = url;
                    await galleryAdd(u, patch);
                  }
                }
                sendResponse({ ok: true });
                return;
              }
              if (msg.list) {
                const extra = [];
                try {
                  const chains = await loadChains();
                  const hit = chains[u];
                  const tip = hit && Array.isArray(hit.chain) ? hit.chain[0] : null;
                  if (tip && String(tip.uuid || '').toLowerCase() === u && tip.thumb && !isWeakThumbUrl(tip.thumb))
                    extra.push(tip.thumb);
                } catch (_) {}
                try {
                  const parents = await loadParents();
                  const rec = parents[u];
                  if (rec && rec.thumb && !isWeakThumbUrl(rec.thumb)) extra.push(rec.thumb);
                } catch (_) {}
                const asset = await fetchAsset(u);
                const deadL = ((await loadGallery()).items[u] || {}).thumb_dead || [];
                const thumbs = gridThumbList(u, asset, extra).filter(function (x) {
                  return deadL.indexOf(x) === -1;
                });
                sendResponse({ ok: thumbs.length > 0, thumbs: thumbs, thumb: thumbs[0] || '' });
                return;
              }
              let thumb = '';
              try {
                const chains = await loadChains();
                const hit = chains[u];
                const tip = hit && Array.isArray(hit.chain) ? hit.chain[0] : null;
                if (tip && String(tip.uuid || '').toLowerCase() === u && tip.thumb) thumb = tip.thumb;
              } catch (_) {}
              if (!thumb || isWeakThumbUrl(thumb)) {
                try {
                  const parents = await loadParents();
                  const rec = parents[u];
                  if (rec && rec.thumb && !isWeakThumbUrl(rec.thumb)) thumb = rec.thumb;
                } catch (_) {}
              }
              if (!thumb || isWeakThumbUrl(thumb)) {
                const asset = await fetchAsset(u);
                if (asset) thumb = preferredThumbUrl(u, asset);
              }
              sendResponse({ ok: !!thumb && !isWeakThumbUrl(thumb), thumb: thumb || '' });
            } catch (e) {
              sendResponse({ ok: false, error: String(e) });
            }
          })();
          return true;
        }

        if (msg.type === 'gallery-get-many') {
          loadGallery().then(function (pack) {
            const out = [];
            (Array.isArray(msg.uuids) ? msg.uuids : []).forEach(function (x) {
              const it = pack.items[String(x || '').toLowerCase()];
              if (it) out.push(it);
            });
            sendResponse({ ok: true, items: out, rev: _galleryRev, order: msg.withOrder ? pack.order : undefined });
          });
          return true;
        }

        if (msg.type === 'gallery-rev') {
          loadGallery().then(function (pack) {
            sendResponse({ ok: true, rev: _galleryRev, count: pack.order.length });
          });
          return true;
        }

        if (msg.type === 'gallery-kick') {
          (Array.isArray(msg.uuids) ? msg.uuids : []).slice(0, 200).forEach(function (u) {
            _enrichLastTry.delete(String(u || '').toLowerCase());
            enqueueVisibleEnrich(u);
          });
          sendResponse({ ok: true });
          return false;
        }

        if (msg.type === 'gallery-get') {
          loadGallery().then(function (pack) {
            sendResponse({ ok: true, item: pack.items[String(msg.uuid).toLowerCase()] || null });
          });
          return true;
        }

        if (msg.type === 'gallery-export-backup') {
          // Readable origin info per UUID: how it was registered and by which user (when known).
          const registrationInfo = function (source, origin, email) {
            const METHOD = {
              X: 'X detection',
              Reddit: 'Reddit detection',
              Discord: 'Discord detection',
              External: 'Web detection',
              Import: 'Import',
              Backup: 'Account sync',
              Grok: email ? 'Account sync' : 'Grok'
            };
            const reg = { method: METHOD[source] || source || 'Import' };
            const o = origin || {};
            let user = '';
            if (email) user = email;
            else if (o.site === 'X' && o.user) user = '@' + o.user;
            else if (o.site === 'Reddit' && o.user) user = 'u/' + o.user;
            else if (o.site === 'Discord') {
              user = o.nick || o.user || '';
              if (o.nick && o.user && o.nick !== o.user) user += ' (@' + o.user + ')';
            } else user = o.user || o.nick || '';
            if (user) reg.user = user;
            if (o.id) reg.user_id = String(o.id);
            if (o.url) reg.url = String(o.url);
            return reg;
          };
          (async function () {
            try {
              const pack = await loadGallery();
              const parents = await loadParents();
              const chains = await loadChains();
              const withBackups = msg.includeBackups !== false;
              const all = pack.items || {};
              const outItems = {};
              const sessions = new Set();
              let nDet = 0,
                nBk = 0;
              Object.keys(all).forEach(function (k) {
                const it = all[k];
                const em = it && it.email ? String(it.email).toLowerCase().trim() : '';
                if (em) {
                  if (!withBackups) return;
                  sessions.add(em);
                  nBk++;
                } else nDet++;
                const origin = it && it.origin && typeof it.origin === 'object' ? it.origin : null;
                const out = Object.assign({}, it, {
                  uuid: String((it && it.uuid) || k).toLowerCase(),
                  source:
                    normalizeSource(it && it.source) ||
                    (em ? 'Backup' : '') ||
                    normalizeSource(origin && origin.site) ||
                    'Import'
                });
                if (origin) out.origin = Object.assign({}, origin);
                if (em) out.email = em;
                out.registration = registrationInfo(out.source, origin, em);
                outItems[k] = out;
              });
              const outOrder = (pack.order || []).filter(function (u) {
                return !!outItems[u] || !!outItems[String(u).toLowerCase()];
              });
              sendResponse({
                ok: true,
                backup: {
                  magic: 'GrokInfernoGalleryBackup',
                  version: 2,
                  format: 3,
                  exported_at: new Date().toISOString(),
                  includes_backups: withBackups,
                  counts: { detections: nDet, backups: nBk },
                  sessions: Array.from(sessions),
                  items: outItems,
                  order: outOrder,
                  parents: parents || {},
                  chains: chains || {}
                }
              });
            } catch (e) {
              sendResponse({ ok: false, error: String((e && e.message) || e) });
            }
          })();
          return true;
        }

        if (msg.type === 'gallery-restore-backup') {
          (async function () {
            try {
              const backup = msg.backup || {};
              if (backup.magic !== 'GrokInfernoGalleryBackup') {
                sendResponse({ ok: false, error: 'Not a Grok Inferno gallery backup' });
                return;
              }
              const incomingItems = backup.items && typeof backup.items === 'object' ? backup.items : {};
              const incomingOrder = Array.isArray(backup.order) ? backup.order : [];
              const incomingParents = backup.parents && typeof backup.parents === 'object' ? backup.parents : {};
              const incomingChains = backup.chains && typeof backup.chains === 'object' ? backup.chains : {};

              const pack = await loadGallery();
              const items = pack.items || {};
              const order = pack.order ? pack.order.slice() : [];
              let added = 0;
              let updated = 0;
              let skippedExternal = 0;
              await loadVerdicts();

              const seenOrder = new Set();
              const newOrder = [];
              for (let i = 0; i < incomingOrder.length; i++) {
                const u = String(incomingOrder[i] || '').toLowerCase();
                if (!UUID_STRICT.test(u) || seenOrder.has(u)) continue;
                if (!incomingItems[u] && !incomingItems[incomingOrder[i]]) continue;
                seenOrder.add(u);
                newOrder.push(u);
              }
              for (let i = 0; i < order.length; i++) {
                const u = String(order[i] || '').toLowerCase();
                if (!UUID_STRICT.test(u) || seenOrder.has(u)) continue;
                seenOrder.add(u);
                newOrder.push(u);
              }

              Object.keys(incomingItems).forEach(function (rawKey) {
                const u = String(rawKey || '').toLowerCase();
                if (!UUID_STRICT.test(u)) return;
                const inc = incomingItems[rawKey] || incomingItems[u];
                if (!inc || typeof inc !== 'object') return;
                if (itemIsExternal(u, inc)) {
                  skippedExternal++;
                  return;
                }
                const prev = items[u];
                const incReg = inc.registration && typeof inc.registration === 'object' ? inc.registration : null;
                let incOrigin = inc.origin && typeof inc.origin === 'object' ? inc.origin : null;
                const REG_SITE = { 'X detection': 'X', 'Reddit detection': 'Reddit', 'Discord detection': 'Discord' };
                if (!incOrigin && incReg && REG_SITE[incReg.method] && incReg.user) {
                  const site = REG_SITE[incReg.method];
                  const name = String(incReg.user)
                    .replace(/\s*\(@[^)]*\)\s*$/, '')
                    .replace(/^(@|u\/)/, '')
                    .trim();
                  if (name) {
                    incOrigin = { site: site };
                    if (site === 'Discord') incOrigin.nick = name;
                    else incOrigin.user = name;
                    if (incReg.user_id) incOrigin.id = String(incReg.user_id);
                  }
                }
                const incEmail = inc.email ? String(inc.email).toLowerCase().trim() : '';
                const REG_SOURCE = {
                  'X detection': 'X',
                  'Reddit detection': 'Reddit',
                  'Discord detection': 'Discord',
                  'Web detection': 'External',
                  Import: 'Import',
                  'Account sync': 'Backup'
                };
                const restoredSource =
                  normalizeSource(inc.source) ||
                  (incEmail ? 'Backup' : '') ||
                  (incReg && REG_SOURCE[incReg.method]) ||
                  normalizeSource(incOrigin && incOrigin.site) ||
                  normalizeSource(prev && prev.source) ||
                  'Import';
                const hasEmail = !!(incEmail || (prev && prev.email));
                const finalSource = restoredSource === 'Backup' && !hasEmail ? 'Import' : restoredSource;
                const next = Object.assign({}, prev || {}, inc, {
                  uuid: u,
                  prompt: (inc.prompt && String(inc.prompt).trim()) || (prev && prev.prompt) || '',
                  thumb: inc.thumb || (prev && prev.thumb) || 'https://grok.com/imagine/post/' + u + '/image',
                  video_url: inc.video_url || (prev && prev.video_url) || null,
                  parents: Array.isArray(inc.parents) ? inc.parents : (prev && prev.parents) || [],
                  source: finalSource,
                  fetched: !!((inc.prompt && String(inc.prompt).trim()) || inc.fetched || (prev && prev.fetched))
                });
                if (incEmail) {
                  next.email = incEmail;
                  next.tags = [];
                }
                if (incOrigin) next.origin = incOrigin;
                else if (prev && prev.origin) next.origin = prev.origin;
                delete next.registration;
                if (next.index_method === EXTERNAL_UPLOAD) next.index_method = '';
                if (!prev) added++;
                else updated++;
                items[u] = next;
                if (seenOrder.has(u) === false) {
                  seenOrder.add(u);
                  newOrder.unshift(u);
                }
              });

              _memGallery = { items: items, order: newOrder };
              await flushGalleryNow();
              await setDeleted(Object.keys(items), false);

              try {
                const parents = await loadParents();
                Object.keys(incomingParents).forEach(function (k) {
                  const u = String(k).toLowerCase();
                  if (!UUID_STRICT.test(u)) return;
                  parents[u] = incomingParents[k];
                });
                _memParents = parents;
                await _parentsStore.writeDiff(parents);
              } catch (_) {}
              try {
                const chains = await loadChains();
                Object.keys(incomingChains).forEach(function (k) {
                  const u = String(k).toLowerCase();
                  if (!UUID_STRICT.test(u)) return;
                  chains[u] = incomingChains[k];
                });
                _memChains = chains;
                await _chainsStore.writeDiff(chains);
              } catch (_) {}

              try {
                chrome.runtime
                  .sendMessage({
                    type: 'gallery-updated',
                    count: added + updated
                  })
                  .catch(function () {});
              } catch (_) {}

              sendResponse({
                ok: true,
                added: added,
                updated: updated,
                skippedExternal: skippedExternal,
                total: Object.keys(items).length
              });
            } catch (e) {
              sendResponse({ ok: false, error: String((e && e.message) || e) });
            }
          })();
          return true;
        }

        if (msg.type === 'gallery-fill-missing') {
          let answered = false;
          const answer = function (item) {
            if (answered) return;
            answered = true;
            sendResponse({ ok: true, item: item || null });
          };
          const ru = String(msg.uuid || '').toLowerCase();
          enrichItem(msg.uuid, 0, answer, { media: true, fresh: true })
            .then(async function (item) {
              answer(item);
              try {
                const cur = (await loadGallery()).items[ru];
                if (cur && cur.done !== 1 && (cur.att || cur.gaveup))
                  await galleryAdd(ru, { att: { n: 0, next: 0 }, gaveup: 0 });
              } catch (_) {}
            })
            .catch(function (e) {
              if (!answered) {
                answered = true;
                sendResponse({ ok: false, error: String(e) });
              }
            });
          return true;
        }

        if (msg.type === 'gallery-resolve-video') {
          resolveAndCacheVideo(msg.uuid)
            .then(function (url) {
              sendResponse({ ok: !!url, video_url: url || null });
            })
            .catch(function (e) {
              sendResponse({ ok: false, error: String(e) });
            });
          return true;
        }

        if (msg.type === 'gallery-delete') {
          galleryDelete(msg.uuid).then(function (ok) {
            sendResponse({ ok: ok });
          });
          return true;
        }

        if (msg.type === 'gallery-clear') {
          galleryClear().then(function () {
            sendResponse({ ok: true });
          });
          return true;
        }

        if (msg.type === 'gallery-download') {
          downloadOriginal(msg.uuid)
            .then(function (r) {
              sendResponse(r);
            })
            .catch(function (e) {
              sendResponse({ ok: false, error: String(e) });
            });
          return true;
        }

        if (msg.type === 'gallery-parent-chain') {
          (async function () {
            try {
              const u = String(msg.uuid || '').toLowerCase();
              if (!UUID_STRICT.test(u)) {
                sendResponse({ ok: false, error: 'bad uuid' });
                return;
              }
              if (!msg.force) {
                const cached = await loadChains();
                const hit = cached[u];
                if (hit && Array.isArray(hit.chain) && hit.chain.length) {
                  let stale = hit.logic_version !== CHAIN_LOGIC_VERSION;
                  if (!stale) {
                    try {
                      for (let ci = 0; ci < hit.chain.length; ci++) {
                        const n = hit.chain[ci];
                        if (!n) continue;
                        const nu = String(n.uuid || '').toLowerCase();
                        const pu = (n.parentUuids || n.parents || []).map(function (x) {
                          return String(x || '').toLowerCase();
                        });
                        if (pu.indexOf(nu) !== -1) {
                          stale = true;
                          break;
                        }
                        const mm = n.multMembers || [];
                        for (let mi = 0; mi < mm.length; mi++) {
                          if (String(mm[mi].uuid || '').toLowerCase() === nu) {
                            stale = true;
                            break;
                          }
                        }
                        if (stale) break;
                      }
                      const flatMult = hit.mult || [];
                      for (let mi = 0; mi < flatMult.length; mi++) {
                        if (String(flatMult[mi].uuid || '').toLowerCase() === u) {
                          stale = true;
                          break;
                        }
                      }
                    } catch (_) {}
                  }
                  if (!stale) {
                    try {
                      const pack = await loadGallery();
                      const tip = pack.items[u];
                      const tipParents = (tip && tip.parents) || [];
                      const chainHasMulti = hit.chain.some(function (n) {
                        return n && (n.isMulti || (n.parentUuids && n.parentUuids.length > 1));
                      });
                      if (tipParents.length > 1 && !chainHasMulti) stale = true;
                    } catch (_) {}
                  }
                  if (!stale) {
                    sendResponse({ ok: true, chain: hit.chain, fromCache: true, mult: hit.mult || [] });
                    return;
                  }
                }
              }
              const chain = await collectParentChain(u);
              if (chain.length) {
                await persistChainResult(u, chain);
              } else {
                await galleryAdd(u, { chain_fetched: true });
              }
              sendResponse({ ok: true, chain: chain, fromCache: false });
            } catch (e) {
              sendResponse({ ok: false, error: String(e) });
            }
          })();
          return true;
        }

        if (msg.type === 'gallery-parent-index') {
          (async function () {
            try {
              const store = await loadParents();
              sendResponse({ ok: true, parents: store, count: Object.keys(store).length });
            } catch (e) {
              sendResponse({ ok: false, parents: {}, count: 0 });
            }
          })();
          return true;
        }

        if (msg.type === 'gallery-delete-email') {
          (async function () {
            const email = String(msg.email || '')
              .toLowerCase()
              .trim();
            if (!email) {
              sendResponse({ ok: false, error: 'no email' });
              return;
            }
            const pack = await loadGallery();
            const items = pack.items;
            let removed = 0;
            Object.keys(items).forEach(function (u) {
              if (items[u] && String(items[u].email || '').toLowerCase() === email) {
                delete items[u];
                cancelQueued([u]);
                removed++;
              }
            });
            const order = pack.order.filter(function (u) {
              return !!items[u];
            });
            await saveGallery(items, order);
            try {
              await flushGalleryNow();
            } catch (_) {}
            try {
              chrome.runtime.sendMessage({ type: 'gallery-updated' }).catch(function () {});
            } catch (_) {}
            sendResponse({ ok: true, removed: removed });
          })();
          return true;
        }

        if (msg.type === 'gallery-delete-batch') {
          (async function () {
            const list = Array.isArray(msg.uuids) ? msg.uuids : [];
            const pack = await loadGallery();
            const items = pack.items;
            let removed = 0;
            for (let i = 0; i < list.length; i++) {
              const u = String(list[i] || '').toLowerCase();
              if (items[u]) {
                delete items[u];
                removed++;
              }
            }
            cancelQueued(list);
            await setDeleted(
              list.filter(function (x) {
                return UUID_STRICT.test(String(x || ''));
              }),
              true
            );
            const order = pack.order.filter(function (u) {
              return !!items[u];
            });
            await saveGallery(items, order);
            try {
              await flushGalleryNow();
            } catch (_) {}
            try {
              chrome.runtime.sendMessage({ type: 'gallery-updated' }).catch(function () {});
            } catch (_) {}
            sendResponse({ ok: true, removed: removed });
          })();
          return true;
        }

        return false;
      });

      self.__giBg = {
        mem: function () {
          return _memGallery;
        },
        setMem: function (m) {
          _memGallery = m;
        },
        bumpRev: function () {
          _galleryRev++;
          _parentRefs = null;
        },
        enqueueEnrich: function (u) {
          try {
            enqueueEnrich(u);
          } catch (_) {}
        },
        cancelQueued: function (l) {
          try {
            cancelQueued(l);
          } catch (_) {}
        },
        kick: function () {
          processPendingEnrichments(10).catch(function () {});
          processPendingChains(4).catch(function () {});
        },
        prune: function () {
          return pruneRedundantParents();
        },
        purgeExternal: async function () {
          const pack = await loadGallery();
          const r = await purgeExternalItems(pack.items);
          if (r.changed) {
            const rm = new Set(r.removed);
            await saveGallery(
              pack.items,
              pack.order.filter(function (x) {
                return !rm.has(x);
              })
            );
          }
          return r;
        },
        resetDeleted: function () {
          _deletedList = null;
        },
        flush: function () {
          return flushGalleryNow();
        },
        loadGallery: loadGallery
      };
    },
    content: function (chrome, self) {
      (function () {
        'use strict';
        if (window.__grokInfernoLoaded) return;
        window.__grokInfernoLoaded = true;
        const host = location.hostname.replace(/^www\./, '').toLowerCase();
        const isGrok = host === 'grok.com' || host.endsWith('.grok.com');
        const isX =
          host === 'x.com' || host === 'twitter.com' || host.endsWith('.x.com') || host.endsWith('.twitter.com');
        const isReddit = host === 'reddit.com' || host.endsWith('.reddit.com');
        const isDiscord =
          host === 'discord.com' ||
          host.endsWith('.discord.com') ||
          host === 'discordapp.com' ||
          host.endsWith('.discordapp.com') ||
          host.includes('discord');
        try {
          window.__giSiteSource = isX ? 'X' : isReddit ? 'Reddit' : isDiscord ? 'Discord' : isGrok ? 'Grok' : '';
        } catch (_) {}
        const THUMB_SIZE = 64;
        const MAX_PARENT_DEPTH = 100;
        const UUID_RE = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i;
        const UUID_STRICT = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
        const UUID_GLOBAL = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/gi;
        const MAKE_IMAGINE_LINK = (uuid) => `https://grok.com/imagine/post/${uuid}`;
        const MAKE_THUMB_LINK = (uuid) => `https://grok.com/imagine/post/${uuid}/image`;
        const thumbCache = new Map();
        const thumbInflight = new Map();
        const discordDetected = new Map();
        function gmHeader(res, name) {
          const h = res && res.responseHeaders;
          if (!h) return '';
          const n = String(name).toLowerCase();
          if (typeof h === 'object') return String(h[n] || h[name] || '').toLowerCase();
          const m = String(h).match(new RegExp('^' + n.replace(/[-]/g, '\\-') + '\\s*:\\s*(.*)$', 'im'));
          return m ? m[1].trim().toLowerCase() : '';
        }
        const metaCache = new Map();
        const assetCache = new Map();
        let iconsVisible = true;
        let detailFixedPos = null;
        let lastDetailUuid = null;
        const isTopWindow = window.top === window.self;
        const pageWindow = typeof unsafeWindow !== 'undefined' && unsafeWindow ? unsafeWindow : window;
        pageWindow.__giXQ = pageWindow.__giXQ || [];
        if (isX && isTopWindow && pageWindow.__daniXFetchHooked) {
          console.warn(
            '[Grok Inferno] the "UUID FinderV5++" script is also active on this tab — disable it in Tampermonkey (Grok Inferno already includes its detection; running both duplicates requests).'
          );
          try {
            window.__giDupScript = true;
          } catch {}
        }
        if (isX && isTopWindow && !pageWindow.__giXFetchHooked) {
          pageWindow.__giXFetchHooked = true;
          const enqueue = (body) => {
            try {
              if (!body || typeof body !== 'string') return;
              if (
                body.indexOf('grok_post_id') === -1 &&
                body.indexOf('grok.com') === -1 &&
                body.indexOf('assets.grok.com') === -1
              )
                return;
              if (body.length > 900000) {
                const idx = body.indexOf('grok_post_id');
                const idx2 = body.indexOf('grok.com');
                const at = idx !== -1 ? idx : idx2;
                if (at === -1) return;
                const a = Math.max(0, at - 20000);
                const b = Math.min(body.length, at + 40000);
                body = body.slice(a, b);
              }
              if (typeof pageWindow.__giXOnBody === 'function') {
                pageWindow.__giXOnBody(body);
              } else {
                pageWindow.__giXQ.push(body);
                if (pageWindow.__giXQ.length > 24) pageWindow.__giXQ.shift();
              }
            } catch {}
          };
          try {
            const of = pageWindow.fetch.bind(pageWindow);
            pageWindow.fetch = async function (...args) {
              const res = await of(...args);
              try {
                const u = typeof args[0] === 'string' ? args[0] : args[0]?.url;
                if (u && /api\.x\.com|api\.twitter\.com|graphql/i.test(String(u))) {
                  const us = String(u);
                  if (/\/TweetDetail/i.test(us) && us.indexOf('focalTweetId') !== -1) {
                    pageWindow.__giTweetDetailUrl = us;
                    try {
                      sessionStorage.setItem('gi_td_url', us);
                    } catch {}
                  }
                  if (/TweetResult/i.test(us) && /RestId/i.test(us)) {
                    pageWindow.__giTweetRestUrl = us;
                    try {
                      sessionStorage.setItem('gi_tr_url', us);
                    } catch {}
                  }
                  res
                    .clone()
                    .text()
                    .then(enqueue)
                    .catch(() => {});
                }
              } catch {}
              return res;
            };
          } catch (e) {
            console.warn('[Grok Inferno X] fetch hook failed', e);
          }
          try {
            const XHR = pageWindow.XMLHttpRequest;
            const xo = XHR.prototype.open;
            const xs = XHR.prototype.send;
            XHR.prototype.open = function (m, url, ...r) {
              this.__giXU = url;
              return xo.call(this, m, url, ...r);
            };
            XHR.prototype.send = function (...a) {
              this.addEventListener('load', function () {
                try {
                  if (this.__giXU && /api\.x\.com|api\.twitter\.com|graphql/i.test(String(this.__giXU))) {
                    const us = String(this.__giXU);
                    if (/\/TweetDetail/i.test(us) && us.indexOf('focalTweetId') !== -1) {
                      pageWindow.__giTweetDetailUrl = us;
                      try {
                        sessionStorage.setItem('gi_td_url', us);
                      } catch {}
                    }
                    if (/TweetResult/i.test(us) && /RestId/i.test(us)) {
                      pageWindow.__giTweetRestUrl = us;
                      try {
                        sessionStorage.setItem('gi_tr_url', us);
                      } catch {}
                    }
                    enqueue(this.responseText || '');
                  }
                } catch {}
              });
              return xs.apply(this, a);
            };
          } catch {}
        }
        function giWhenDom(fn) {
          if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', fn, { once: true });
          } else {
            setTimeout(fn, 0);
          }
        }
        giWhenDom(function () {
          GM_addStyle(`

.grok-batch-thumbs, .grok-thumbs-below {
display: flex !important;
flex-wrap: wrap !important;
gap: 6px !important;
margin: 8px 0 4px !important;
padding: 0 4px 0 8px !important;
max-width: 100% !important;
clear: both !important;
}
.grok-batch-thumbs.hidden, .grok-thumbs-below.hidden {
display: none !important;
}

.grok-batch-thumbs.gi-discord {
grid-column: 1 / -1 !important; grid-row: auto !important;
justify-self: stretch !important; align-self: start !important;
width: 100% !important; min-width: 0 !important; box-sizing: border-box !important;
height: auto !important; max-height: none !important; overflow: visible !important;
position: static !important; transform: none !important;
margin: 6px 0 4px !important; padding: 2px 4px !important;
align-items: flex-start !important; justify-content: flex-start !important;
}
.grok-batch-thumbs.gi-discord.hidden { display: none !important; }
.grok-batch-thumbs.gi-discord .grok-batch-thumb { margin: 0 !important; max-width: 100% !important; }
.grok-batch-thumbs.gi-discord .grok-batch-thumb img {
width: 100% !important; height: 100% !important; max-width: none !important; max-height: none !important;
object-fit: cover !important; object-position: center !important; display: block !important;
}
.grok-batch-thumb {
width: ${THUMB_SIZE}px !important;
height: ${THUMB_SIZE}px !important;
border-radius: 8px !important;
overflow: hidden !important;
cursor: pointer !important;
position: relative !important;
flex-shrink: 0 !important;
border: 1px solid rgba(255,255,255,.12) !important;
background: #1a1a22 !important;
transition: transform .15s ease, border-color .15s ease !important;
touch-action: manipulation !important;
display: flex !important;
align-items: center !important;
justify-content: center !important;
}
.grok-batch-thumb:hover {
transform: scale(1.06) !important;
border-color: rgba(100,200,255,.65) !important;
}
.grok-batch-thumb img {
width: 100% !important; height: 100% !important;
object-fit: cover !important; display: block !important;
}
.grok-batch-thumb.loading {
font-size: 10px !important; color: rgba(255,255,255,.45) !important;
}
.grok-batch-thumb.placeholder {
background: linear-gradient(135deg,#1a1a22 0%,#2a2a35 100%) !important;
border-color: rgba(100,180,255,.35) !important;
}
.grok-batch-thumb.missing-thumb {
flex-direction: column !important; gap: 2px !important;
border-color: rgba(251,191,36,.45) !important;
}
.grok-batch-thumb.missing-thumb .ph-missing {
font-size: 10px !important; font-weight: 700 !important;
line-height: 1.15 !important; text-align: center !important;
color: rgba(251,191,36,.95) !important; white-space: pre-line !important;
pointer-events: none !important; padding: 0 4px !important;
}
.grok-batch-thumb .badge {
position: absolute !important; bottom: 3px !important; right: 3px !important;
background: rgba(0,0,0,0.75) !important; color: #fff !important;
font-size: 10px !important; padding: 1px 4px !important;
border-radius: 4px !important; pointer-events: none !important;
}

.media-type-tag {
position: absolute !important; top: 2px !important; left: 2px !important;
z-index: 2 !important; pointer-events: none !important;
font: 700 8px/1.15 system-ui, -apple-system, sans-serif !important;
letter-spacing: .04em !important; text-transform: uppercase !important;
padding: 2px 4px !important; border-radius: 3px !important;
color: #111 !important; box-shadow: 0 1px 3px rgba(0,0,0,.45) !important;
}
.media-type-tag.tag-img { background: #94a3b8 !important; }
.media-type-tag.tag-vid { background: #38bdf8 !important; }
.media-type-tag.tag-ext { background: #fbbf24 !important; }
#gi-detail-panel .dp-parent-thumb .media-type-tag {
font-size: 7px !important; padding: 1px 3px !important; top: 1px !important; left: 1px !important;
}
@media (max-width: 767px) {
.grok-batch-thumb { width: 72px !important; height: 72px !important; }
}

#gi-detail-panel {
position: fixed !important; z-index: 2147483647 !important;
display: none !important; flex-direction: column !important;
width: 340px !important; height: 640px !important;
max-width: calc(100vw - 16px) !important; max-height: calc(100vh - 16px) !important;
overflow: hidden !important; padding: 0 !important; border-radius: 14px !important;
background: rgba(16,15,14,.98) !important;
border: 1px solid rgba(255,255,255,.14) !important;
box-shadow: 0 16px 48px rgba(0,0,0,.65) !important;
color: #f0ebe6 !important; font-size: 12px !important; line-height: 1.45 !important;
font-family: system-ui, -apple-system, sans-serif !important;
-webkit-overflow-scrolling: touch !important; box-sizing: border-box !important;
pointer-events: auto !important;
}
#gi-detail-panel.open { display: flex !important; }
#gi-detail-panel .dp-head {
display: flex !important; align-items: center !important; justify-content: space-between !important;
padding: 10px 12px 8px !important; border-bottom: 1px solid rgba(255,255,255,.08) !important; flex-shrink: 0 !important;
}
#gi-detail-panel .dp-title { font-size: 13px !important; font-weight: 600 !important; opacity: .9 !important; }
#gi-detail-panel .dp-close {
width: 28px !important; height: 28px !important; border: none !important; border-radius: 8px !important;
background: rgba(255,255,255,.08) !important; color: #fff !important; font-size: 16px !important;
cursor: pointer !important; display: flex !important; align-items: center !important; justify-content: center !important;
padding: 0 !important; touch-action: manipulation !important;
}
#gi-detail-panel .dp-close:hover { background: rgba(255,255,255,.16) !important; }
#gi-detail-panel .dp-body { overflow-y: auto !important; padding: 12px !important; flex: 1 !important; min-height: 0 !important; }
#gi-detail-panel .dp-thumb-wrap {
display: flex !important; justify-content: center !important; margin-bottom: 12px !important;
border-radius: 10px !important; overflow: hidden !important; background: #1a1918 !important; flex-shrink: 0 !important;
}
#gi-detail-panel .dp-thumb {
height: 200px !important; width: auto !important; max-width: 100% !important;
object-fit: contain !important; display: block !important; background: #1a1918 !important;
}
#gi-detail-panel .dp-row { margin-bottom: 8px !important; font-size: 12px !important; line-height: 1.45 !important; flex-shrink: 0 !important; }
#gi-detail-panel .dp-label {
display: block !important; opacity: .5 !important; font-weight: 600 !important; font-size: 10px !important;
text-transform: uppercase !important; letter-spacing: .04em !important; margin-bottom: 2px !important;
}
#gi-detail-panel .dp-value { word-break: break-word !important; }
#gi-detail-panel .dp-uuid { font-family: ui-monospace, monospace !important; font-size: 11px !important; word-break: break-all !important; opacity: .9 !important; }
#gi-detail-panel .dp-prompt-box {
margin-top: 4px !important; padding: 10px !important; background: rgba(255,255,255,.04) !important;
border: 1px solid rgba(255,255,255,.08) !important; border-radius: 8px !important;
white-space: pre-wrap !important; word-break: break-word !important;
max-height: calc(1.5em * 6 + 20px) !important; overflow-y: auto !important;
font-size: 12px !important; line-height: 1.5 !important; -webkit-overflow-scrolling: touch !important;
}
#gi-detail-panel .dp-prompt-empty { opacity: .5 !important; font-style: italic !important; }
#gi-detail-panel .dp-actions {
display: flex !important; flex-wrap: wrap !important; gap: 8px !important;
padding: 10px 12px 12px !important; border-top: 1px solid rgba(255,255,255,.08) !important; flex-shrink: 0 !important;
}
#gi-detail-panel .dp-btn {
display: inline-flex !important; align-items: center !important; justify-content: center !important;
gap: 6px !important; padding: 8px 12px !important; border-radius: 8px !important; border: none !important;
font-size: 12px !important; font-weight: 600 !important; cursor: pointer !important;
touch-action: manipulation !important; text-decoration: none !important; color: #fff !important;
transition: background .12s, transform .12s !important;
}
#gi-detail-panel .dp-btn:active { transform: scale(.97) !important; }
#gi-detail-panel .dp-btn-open { background: #299fff !important; }
#gi-detail-panel .dp-btn-open:hover { background: #1a8ee6 !important; }
#gi-detail-panel .dp-btn-copy {
background: rgba(255,255,255,.1) !important; border: 1px solid rgba(255,255,255,.14) !important;
}
#gi-detail-panel .dp-btn-copy:hover { background: rgba(255,255,255,.18) !important; }
#gi-detail-panel .dp-btn-copy.copied { background: #16a34a !important; border-color: transparent !important; }
#gi-detail-panel .dp-loading { opacity: .6 !important; font-style: italic !important; padding: 8px 0 !important; }
#gi-detail-panel .dp-parents {
display: flex !important; flex-direction: row !important; flex-wrap: nowrap !important;
gap: 4px !important; padding: 4px 0 2px !important; margin-top: 2px !important;
overflow-x: auto !important; overflow-y: hidden !important;
max-width: 100% !important; -webkit-overflow-scrolling: touch !important;
scrollbar-width: thin !important;
}
#gi-detail-panel .dp-parents::-webkit-scrollbar { height: 4px !important; }
#gi-detail-panel .dp-parents::-webkit-scrollbar-thumb {
background: rgba(255,255,255,.2) !important; border-radius: 2px !important;
}
#gi-detail-panel .dp-parent-thumb {
width: 36px !important; height: 36px !important; min-width: 36px !important;
border-radius: 4px !important; overflow: hidden !important; cursor: pointer !important;
flex-shrink: 0 !important; border: 1px solid rgba(255,255,255,.18) !important;
background: #1a1a22 !important; display: flex !important;
align-items: center !important; justify-content: center !important;
box-sizing: border-box !important; transition: border-color .12s, transform .12s !important;
position: relative !important;
}
#gi-detail-panel .dp-parent-thumb img {
width: 100% !important; height: 100% !important; object-fit: cover !important; display: block !important;
}
#gi-detail-panel .dp-parent-thumb.is-current {
border: 2.5px solid rgba(255,255,255,.85) !important;
}

#gi-detail-panel .dp-parent-thumb.is-expanded-mult {
border: 2px solid #a855f7 !important;
box-shadow: 0 0 0 1px rgba(168,85,247,.35), 0 0 10px rgba(168,85,247,.25) !important;
}

#gi-detail-panel .dp-parent-thumb.is-gen {
border: 2px solid #f472b6 !important;
box-shadow: 0 0 0 1px rgba(244,114,182,.35), 0 0 10px rgba(244,114,182,.25) !important;
}
#gi-detail-panel .dp-parent-thumb:hover {
transform: scale(1.12) !important; border-color: rgba(100,200,255,.65) !important;
}
#gi-detail-panel .dp-parent-thumb.missing {
font-size: 7px !important; color: rgba(251,191,36,.9) !important; text-align: center !important;
}
#gi-detail-panel .dp-mult-media {
margin-top: 2px !important;
}
#gi-detail-panel .dp-parent-label {
position: absolute !important; left: 0 !important; right: 0 !important; bottom: 0 !important;
background: rgba(0,0,0,.78) !important; color: #fff !important;
font-size: 7px !important; font-weight: 700 !important; line-height: 1.2 !important;
text-align: center !important; padding: 1px 0 !important;
letter-spacing: 0.02em !important; pointer-events: none !important;
text-transform: uppercase !important;
}

#gi-media-info {
position: fixed !important;
width: auto !important; height: auto !important;
min-width: 0 !important; min-height: 0 !important;
border-radius: 6px !important;
background: #000 !important; color: #fff !important;
border: 1px solid rgba(255,255,255,.18) !important;
padding: 5px 10px !important; margin: 0 !important;
cursor: pointer !important; z-index: 2147483646 !important;
display: none !important;
align-items: center !important; justify-content: center !important;
box-shadow: 0 2px 8px rgba(0,0,0,.45) !important;
touch-action: manipulation !important; pointer-events: auto !important;
opacity: 1 !important; visibility: visible !important; outline: none !important;
user-select: none !important; flex-shrink: 0 !important; overflow: hidden !important;
box-sizing: border-box !important;
font-family: system-ui, -apple-system, sans-serif !important;
font-size: 11px !important; font-weight: 600 !important;
letter-spacing: 0.02em !important; line-height: 1.2 !important; white-space: nowrap !important;
}
#gi-media-info.gi-visible { display: inline-flex !important; }
#gi-media-info:hover {
background: #111 !important; border-color: rgba(255,255,255,.35) !important;
}
#gi-media-info:active { background: #1a1a1a !important; }
@media (max-width: 767px) {
#gi-media-info {
padding: 6px 12px !important; font-size: 12px !important; border-radius: 8px !important;
}
}
`);
          function probeImgUrl(url, timeoutMs = 2200, ctl = null) {
            return new Promise((resolve) => {
              if (!url) return resolve(null);
              const img = new Image();
              let done = false;
              if (ctl && Array.isArray(ctl.cancels)) ctl.cancels.push(() => finish(false));
              const finish = (ok) => {
                if (done) return;
                done = true;
                clearTimeout(timer);
                img.onload = img.onerror = null;
                try {
                  img.removeAttribute('src');
                } catch {}
                resolve(ok ? url : null);
              };
              const timer = setTimeout(() => finish(false), timeoutMs);
              img.referrerPolicy = 'no-referrer';
              img.decoding = 'async';
              img.onload = () => finish(img.naturalWidth > 8 && img.naturalHeight > 8);
              img.onerror = () => finish(false);
              img.src = url;
            });
          }
          function hostNeedsBlobThumbs() {
            return !!isDiscord;
          }
          function hostBlobFallback() {
            return !!(isDiscord || isX);
          }
          try {
            if (isX || isReddit) {
              const addHint = (href) => {
                try {
                  if (document.querySelector(`link[rel="preconnect"][href="${href}"]`)) return;
                  const l = document.createElement('link');
                  l.rel = 'preconnect';
                  l.href = href;
                  l.crossOrigin = 'anonymous';
                  (document.head || document.documentElement).appendChild(l);
                  const d = document.createElement('link');
                  d.rel = 'dns-prefetch';
                  d.href = href;
                  (document.head || document.documentElement).appendChild(d);
                } catch {}
              };
              addHint('https://assets.grok.com');
              addHint('https://grok.com');
            }
          } catch {}
          const blobThumbCache = new Map();
          const blobThumbInflight = new Map();
          function fetchThumbBlob(url) {
            if (!url) return Promise.resolve(null);
            if (String(url).startsWith('blob:')) return Promise.resolve(url);
            if (blobThumbCache.has(url)) return Promise.resolve(blobThumbCache.get(url));
            if (blobThumbInflight.has(url)) return blobThumbInflight.get(url);
            const p = new Promise((resolve) => {
              GM_xmlhttpRequest({
                method: 'GET',
                url,
                responseType: 'blob',
                timeout: 8000,
                headers: {
                  Accept: 'image/avif,image/webp,image/apng,image/*,*/*;q=0.8',
                  Referer: 'https://grok.com/'
                },
                onload(res) {
                  try {
                    if ((res.status === 200 || res.status === 206) && res.response && res.response.size > 80) {
                      const type = (res.response.type || '').toLowerCase();
                      if (type.startsWith('image/') || type === 'application/octet-stream' || !type) {
                        const blobUrl = URL.createObjectURL(res.response);
                        blobThumbCache.set(url, blobUrl);
                        resolve(blobUrl);
                        return;
                      }
                    }
                  } catch {}
                  resolve(null);
                },
                onerror() {
                  resolve(null);
                },
                ontimeout() {
                  resolve(null);
                }
              });
            }).finally(() => blobThumbInflight.delete(url));
            blobThumbInflight.set(url, p);
            return p;
          }
          function applyThumbSrc(img, primaryUrl, uuid) {
            if (!img) return;
            const u = uuid ? String(uuid).toLowerCase() : '';
            const candidates = [];
            const isVideoLikeUrl = (url) => {
              if (!url || typeof url !== 'string') return false;
              const s = url.toLowerCase();
              return /generated_video|\.mp4(?:$|\?)|\.webm(?:$|\?)|\.mov(?:$|\?)|\/video(?:$|[/?])/.test(s);
            };
            const push = (url) => {
              if (!url || typeof url !== 'string') return;
              if (isVideoLikeUrl(url)) return;
              if (!candidates.includes(url)) candidates.push(url);
            };
            push(primaryUrl);
            if (u) {
              try {
                const cached = thumbCache.get(u);
                if (cached && cached.ok && cached.thumb) push(cached.thumb);
              } catch {}
              push(MAKE_THUMB_LINK(u));
              push(`https://assets.grok.com/generated/${u}/preview_image.jpg?cache=1`);
              push(`https://assets.grok.com/generated/${u}/preview_image_256.jpg?cache=1`);
              push(`https://assets.grok.com/generated/${u}/image.jpg?cache=1`);
            }
            let idx = 0;
            img.referrerPolicy = 'no-referrer';
            img.decoding = 'async';
            img.alt = '';
            const tryBlobThenNext = (failedUrl) => {
              if (hostBlobFallback() && failedUrl && !String(failedUrl).startsWith('blob:')) {
                fetchThumbBlob(failedUrl)
                  .then((blobUrl) => {
                    if (blobUrl) {
                      img.onerror = () => {
                        img.onerror = onErr;
                        onErr();
                      };
                      img.src = blobUrl;
                    } else {
                      onErr();
                    }
                  })
                  .catch(() => onErr());
                return;
              }
              onErr();
            };
            const onErr = () => {
              idx++;
              while (idx < candidates.length && candidates[idx] === img.src) idx++;
              if (idx < candidates.length) {
                const next = candidates[idx];
                if (hostNeedsBlobThumbs() && !String(next).startsWith('blob:')) {
                  fetchThumbBlob(next)
                    .then((blobUrl) => {
                      if (blobUrl) {
                        img.src = blobUrl;
                      } else if (idx + 1 < candidates.length) {
                        idx++;
                        img.src = candidates[idx];
                      } else {
                        img.removeAttribute('src');
                        img.dataset.thumbFailed = '1';
                      }
                    })
                    .catch(() => {
                      img.src = next;
                    });
                } else {
                  img.src = next;
                }
              } else {
                img.removeAttribute('src');
                img.dataset.thumbFailed = '1';
              }
            };
            img.onerror = () => tryBlobThenNext(candidates[idx] || primaryUrl);
            const first = candidates[0];
            if (!first) return;
            if (hostNeedsBlobThumbs()) {
              fetchThumbBlob(first)
                .then((blobUrl) => {
                  if (blobUrl) {
                    img.src = blobUrl;
                  } else {
                    img.src = first;
                  }
                })
                .catch(() => {
                  img.src = first;
                });
            } else {
              img.src = first;
            }
          }
          function buildCdnThumbList(uuid, asset) {
            const list = [];
            const u = String(uuid).toLowerCase();
            const aux = (asset && asset.auxKeys) || {};
            let owner = asset?.ownerUserId || asset?.owner_user_id || null;
            if (!owner && asset?.key) {
              const m = String(asset.key).match(/users\/([0-9a-f-]{36})\//i);
              if (m) owner = m[1];
            }
            const mime = String(asset?.mimeType || asset?.mime_type || '').toLowerCase();
            const keyStr = String(asset?.key || asset?.mediaUrl || asset?.url || '').toLowerCase();
            const isVideo = mime.startsWith('video/') || /generated_video|\.mp4|\.webm|\.mov|\/video/.test(keyStr);
            const isVideoLikeUrl = (url) => {
              if (!url || typeof url !== 'string') return false;
              const s = url.toLowerCase();
              return /generated_video|\.mp4(?:$|\?)|\.webm(?:$|\?)|\.mov(?:$|\?)|\/video(?:$|[/?])/.test(s);
            };
            const push = (url) => {
              if (!url || typeof url !== 'string') return;
              let s = url.trim();
              if (!s) return;
              if (isVideoLikeUrl(s)) return;
              if (!/^https?:\/\//i.test(s)) s = 'https://assets.grok.com/' + s.replace(/^\//, '');
              if (!s.includes('cache=')) s += (s.includes('?') ? '&' : '?') + 'cache=1';
              list.push(s);
            };
            if (isVideo) {
              push(aux['preview-image'] || asset?.previewImageKey);
              push(aux['preview-image-256']);
              if (owner) {
                push(`https://assets.grok.com/users/${owner}/generated/${u}/preview_image.jpg`);
                push(`https://assets.grok.com/users/${owner}/generated/${u}/preview_image_256.jpg`);
                push(`https://assets.grok.com/users/${owner}/generated/${u}/image.jpg`);
              }
              push(MAKE_THUMB_LINK(u));
              push(`https://assets.grok.com/generated/${u}/preview_image.jpg`);
              push(`https://assets.grok.com/generated/${u}/preview_image_256.jpg`);
              push(`https://assets.grok.com/generated/${u}/image.jpg`);
              return [...new Set(list)];
            }
            if (asset?.key) push(asset.key);
            if (asset?.mediaUrl) push(asset.mediaUrl);
            if (asset?.url) push(asset.url);
            if (owner) {
              push(`https://assets.grok.com/users/${owner}/generated/${u}/image.jpg`);
              push(`https://assets.grok.com/users/${owner}/generated/${u}/content`);
              push(`https://assets.grok.com/users/${owner}/generated/${u}/preview_image.jpg`);
              push(`https://assets.grok.com/users/${owner}/generated/${u}/preview_image_256.jpg`);
              push(`https://assets.grok.com/users/${owner}/${u}/content`);
            }
            push(aux['preview-image'] || asset?.previewImageKey);
            push(aux['preview-image-256']);
            push(aux['image'] || aux['media_url'] || aux['mediaUrl']);
            push(`https://assets.grok.com/generated/${u}/image.jpg`);
            push(`https://assets.grok.com/generated/${u}/preview_image.jpg`);
            push(`https://assets.grok.com/generated/${u}/preview_image_256.jpg`);
            push(MAKE_THUMB_LINK(u));
            return [...new Set(list)];
          }
          function resolveThumbUrl(uuid, asset) {
            const key = String(uuid).toLowerCase();
            try {
              const cached = thumbCache.get(key);
              if (cached && cached.ok && cached.thumb) return cached.thumb;
              if (cached && cached.ok && cached.missingThumb) return null;
            } catch {}
            const candidates = buildCdnThumbList(key, asset);
            if (candidates.length) return candidates[0];
            return MAKE_THUMB_LINK(key);
          }
          const assetMetaInflight = new Map();
          const GI_ON_GROK_ORIGIN = (function () {
            try {
              return location.origin === 'https://grok.com';
            } catch {
              return false;
            }
          })();
          function makeGmCache(prefix, max, okTtl, missTtl, maxBytes) {
            const idxKey = prefix + '_idx';
            const pending = [];
            let timer = null;
            function read(key) {
              try {
                if (typeof GM_getValue !== 'function') return undefined;
                const v = GM_getValue(prefix + key, null);
                if (!v || typeof v !== 'object' || !v.t) return undefined;
                const age = Date.now() - v.t;
                if (v.a === 0) return age < missTtl ? false : undefined;
                if (v.a && typeof v.a === 'object' && age < okTtl) return v.a;
              } catch {}
              return undefined;
            }
            function flush() {
              timer = null;
              if (!pending.length) return;
              try {
                let idx = GM_getValue(idxKey, []);
                if (!Array.isArray(idx)) idx = [];
                const batch = pending.splice(0, pending.length);
                const fresh = new Set(batch.map((b) => b.k));
                idx = idx.filter((k) => !fresh.has(k));
                for (const b of batch) {
                  try {
                    GM_setValue(prefix + b.k, { t: Date.now(), a: b.a });
                    idx.push(b.k);
                  } catch {}
                }
                while (idx.length > max) {
                  const old = idx.shift();
                  try {
                    GM_deleteValue(prefix + old);
                  } catch {}
                }
                GM_setValue(idxKey, idx);
              } catch {}
            }
            function write(key, valOrFalse) {
              try {
                if (typeof GM_setValue !== 'function') return;
                let a = 0;
                if (valOrFalse && typeof valOrFalse === 'object') {
                  let s = '';
                  try {
                    s = JSON.stringify(valOrFalse);
                  } catch {
                    return;
                  }
                  if (!s || s.length > maxBytes) return;
                  a = valOrFalse;
                }
                for (let i = pending.length - 1; i >= 0; i--) if (pending[i].k === key) pending.splice(i, 1);
                pending.push({ k: key, a });
                if (!timer) timer = setTimeout(flush, 1200);
              } catch {}
            }
            try {
              window.addEventListener('pagehide', () => {
                try {
                  flush();
                } catch {}
              });
            } catch {}
            return { read, write, flush };
          }
          const AMC = makeGmCache('gi:am:', 2000, 12 * 60 * 60 * 1000, 2 * 60 * 60 * 1000, 48 * 1024);
          const THC = makeGmCache('gi:th:', 2000, 24 * 60 * 60 * 1000, 0, 2048);
          function assetTransport(key) {
            const url = 'https://grok.com/rest/assets/' + encodeURIComponent(key);
            const viaGM = () =>
              new Promise((resolve) => {
                try {
                  GM_xmlhttpRequest({
                    method: 'GET',
                    url,
                    headers: { Accept: 'application/json' },
                    anonymous: false,
                    timeout: 8000,
                    onload(res) {
                      resolve({ status: res.status || 0, text: res.responseText || '' });
                    },
                    onerror() {
                      resolve({ status: 0, text: '' });
                    },
                    ontimeout() {
                      resolve({ status: 0, text: '' });
                    }
                  });
                } catch {
                  resolve({ status: 0, text: '' });
                }
              });
            if (GI_ON_GROK_ORIGIN && typeof fetch === 'function') {
              const ctrl = typeof AbortController === 'function' ? new AbortController() : null;
              const t = ctrl
                ? setTimeout(() => {
                    try {
                      ctrl.abort();
                    } catch {}
                  }, 8000)
                : null;
              return fetch(url, {
                credentials: 'include',
                headers: { Accept: 'application/json' },
                signal: ctrl ? ctrl.signal : undefined
              })
                .then((r) => r.text().then((text) => ({ status: r.status, text })))
                .catch(() => viaGM())
                .finally(() => {
                  if (t) clearTimeout(t);
                });
            }
            return viaGM();
          }
          function fetchAssetMetaQuick(uuid) {
            const key = String(uuid).toLowerCase();
            if (assetCache.has(key)) {
              const a = assetCache.get(key);
              return Promise.resolve(a && a !== false ? a : null);
            }
            if (metaCache.has(key)) return Promise.resolve(metaCache.get(key));
            if (assetMetaInflight.has(key)) return assetMetaInflight.get(key);
            const persisted = AMC.read(key);
            if (persisted === false) {
              assetCache.set(key, false);
              metaCache.set(key, null);
              return Promise.resolve(null);
            }
            if (persisted) {
              assetCache.set(key, persisted);
              metaCache.set(key, persisted);
              try {
                storeHeaderFromAsset(key, persisted);
              } catch {}
              return Promise.resolve(persisted);
            }
            const p = assetTransport(key)
              .then((res) => {
                if (res && res.cached !== undefined) {
                  if (res.cached === false) {
                    assetCache.set(key, false);
                    metaCache.set(key, null);
                    return null;
                  }
                  if (res.cached && typeof res.cached === 'object') {
                    assetCache.set(key, res.cached);
                    metaCache.set(key, res.cached);
                    try {
                      storeHeaderFromAsset(key, res.cached);
                    } catch {}
                    return res.cached;
                  }
                  return null;
                }
                const status = res.status || 0;
                const text = res.text || '';
                try {
                  const AA = (typeof self !== 'undefined' && self.GrokAssetAnswers) || null;
                  if (AA) {
                    let body = null;
                    try {
                      body = JSON.parse(text);
                    } catch {}
                    const v = AA.classify(status, body, key);
                    if (v.kind === 'offline' || v.kind === 'missing') {
                      assetCache.set(key, false);
                      metaCache.set(key, null);
                      AMC.write(key, false);
                      return null;
                    }
                  }
                } catch {}
                if (status === 404) {
                  assetCache.set(key, false);
                  metaCache.set(key, null);
                  AMC.write(key, false);
                  return null;
                }
                if (status < 200 || status >= 300) {
                  return null;
                }
                try {
                  const data = JSON.parse(text);
                  const asset = data?.asset ?? data?.data ?? data;
                  if (
                    asset &&
                    typeof asset === 'object' &&
                    (asset.code === 'not_found' || asset.message === 'Asset not found')
                  ) {
                    assetCache.set(key, false);
                    metaCache.set(key, null);
                    AMC.write(key, false);
                    return null;
                  }
                  if (
                    asset &&
                    typeof asset === 'object' &&
                    !asset.code &&
                    (asset.assetId ||
                      asset.id ||
                      asset.mimeType ||
                      asset.mime_type ||
                      asset.mediaGenInput ||
                      asset.ownerUserId ||
                      asset.owner_user_id ||
                      asset.key ||
                      asset.auxKeys ||
                      asset.mediaUrl ||
                      asset.createTime ||
                      asset.createdAt ||
                      asset.prompt ||
                      asset.summary)
                  ) {
                    assetCache.set(key, asset);
                    metaCache.set(key, asset);
                    try {
                      storeHeaderFromAsset(key, asset);
                    } catch {}
                    AMC.write(key, asset);
                    return asset;
                  }
                } catch {}
                return null;
              })
              .catch(() => null)
              .finally(() => assetMetaInflight.delete(key));
            assetMetaInflight.set(key, p);
            return p;
          }
          try {
            window.__giAssetQuickCreds = true;
          } catch {}
          function giKnownThumb(uuid) {
            const key = String(uuid || '').toLowerCase();
            try {
              const c = thumbCache.get(key);
              if (c && c.ok && c.thumb) return c.thumb;
              const p = THC.read(key);
              if (p && p.thumb) return p.thumb;
            } catch {}
            return '';
          }
          try {
            window.__giAssetQuick = fetchAssetMetaQuick;
          } catch {}
          function kindFromAsset(asset) {
            if (!asset || typeof asset !== 'object') return 'Image';
            const mime = String(asset.mimeType || asset.mime_type || '').toLowerCase();
            if (mime.startsWith('video/') || /video/i.test(mime)) return 'Video';
            const keyStr = String(asset.key || asset.mediaUrl || '').toLowerCase();
            if (/generated_video|\.mp4|\.webm|\.mov|\/video/.test(keyStr)) return 'Video';
            const keys = asset.mediaGenInput ? Object.keys(asset.mediaGenInput).join(' ').toLowerCase() : '';
            if (/video/.test(keys)) return 'Video';
            return 'Image';
          }
          const headerCache = new Map();
          function storeHeaderFromAsset(uuid, asset) {
            const key = String(uuid).toLowerCase();
            if (!asset || typeof asset !== 'object') return null;
            try {
              const meta = extractMetaFromAsset(asset, key);
              const header = {
                kind: meta.kind || kindFromAsset(asset),
                prompt: meta.prompt || extractPromptFromAsset(asset) || '',
                created: meta.created || '',
                created_raw: meta.created_raw || '',
                duration: meta.duration || '',
                genDuration: meta.genDuration || '',
                isExtension: !!meta.isExtension,
                isMulti: !!meta.isMulti,
                parentUuid: meta.parentUuid || '',
                parentUuids: meta.parentUuids || [],
                modelName: meta.modelName || '',
                aspectRatio: meta.aspectRatio || '',
                resolution: meta.resolution || '',
                file_type: meta.file_type || meta.ext || '',
                width: meta.width || '',
                height: meta.height || '',
                ownerUserId: meta.ownerUserId || ''
              };
              headerCache.set(key, header);
              return header;
            } catch {
              return null;
            }
          }
          function checkImage(uuid) {
            const key = String(uuid).toLowerCase();
            if (thumbCache.has(key)) return Promise.resolve(thumbCache.get(key));
            if (thumbInflight.has(key)) return thumbInflight.get(key);
            try {
              const pt = THC.read(key);
              if (pt && pt.ok && pt.thumb) {
                const hdr0 = headerCache.get(key);
                const r0 = {
                  ok: true,
                  thumb: pt.thumb,
                  missingThumb: false,
                  kind: (hdr0 && hdr0.kind) || pt.kind || 'Image',
                  metaReady: !!hdr0
                };
                if (pt.isExtension) r0.isExtension = true;
                thumbCache.set(key, r0);
                fetchAssetMetaQuick(key)
                  .then((a) => {
                    if (!a) return;
                    const h = storeHeaderFromAsset(key, a) || headerCache.get(key);
                    if (h) {
                      r0.kind = h.kind || r0.kind;
                      r0.metaReady = true;
                    }
                  })
                  .catch(() => {});
                return Promise.resolve(r0);
              }
            } catch {}
            const job = (async () => {
              try {
                const imgUrl = MAKE_THUMB_LINK(key);
                const previewUrl = `https://assets.grok.com/generated/${key}/preview_image.jpg?cache=1`;
                const preview256Url = `https://assets.grok.com/generated/${key}/preview_image_256.jpg?cache=1`;
                const imageJpgUrl = `https://assets.grok.com/generated/${key}/image.jpg?cache=1`;
                try {
                  fetchAssetMetaQuick(key).catch(() => {});
                } catch {}
                const probeCtl = { cancels: [] };
                const p256 = probeImgUrl(preview256Url, 1600, probeCtl);
                const pPreview = probeImgUrl(previewUrl, 1800, probeCtl);
                const pImg = probeImgUrl(imgUrl, 2000, probeCtl);
                const pJpg = probeImgUrl(imageJpgUrl, 1800, probeCtl);
                const cancelLosers = () => {
                  try {
                    probeCtl.cancels.forEach((f) => {
                      try {
                        f();
                      } catch {}
                    });
                  } catch {}
                };
                let imageFails = 0;
                let accepted = false;
                const acceptFromImage = (url) => {
                  if (accepted || !url) return false;
                  accepted = true;
                  return true;
                };
                const imageRace = new Promise((resolve) => {
                  let settled = false;
                  const onHit = (url) => {
                    if (settled) return;
                    if (url && acceptFromImage(url)) {
                      settled = true;
                      resolve({ ok: true, thumb: url });
                      cancelLosers();
                    }
                  };
                  const onFail = () => {
                    imageFails++;
                  };
                  p256
                    .then((u) => {
                      if (u) onHit(u);
                      else onFail();
                    })
                    .catch(onFail);
                  pPreview
                    .then((u) => {
                      if (u) onHit(u);
                      else onFail();
                    })
                    .catch(onFail);
                  pImg
                    .then((u) => {
                      if (u) onHit(u);
                      else onFail();
                    })
                    .catch(onFail);
                  pJpg
                    .then((u) => {
                      if (u) onHit(u);
                      else onFail();
                    })
                    .catch(onFail);
                  Promise.all([p256, pPreview, pImg, pJpg])
                    .then((hits) => {
                      if (settled) return;
                      const ok = hits.find(Boolean);
                      if (ok && acceptFromImage(ok)) {
                        settled = true;
                        resolve({ ok: true, thumb: ok });
                      } else {
                        settled = true;
                        resolve({ ok: false, thumb: null, fails: imageFails });
                      }
                    })
                    .catch(() => {
                      if (!settled) {
                        settled = true;
                        resolve({ ok: false, thumb: null, fails: imageFails });
                      }
                    });
                });
                const imgResult = await imageRace;
                if (imgResult && imgResult.ok && imgResult.thumb) {
                  const hdr = headerCache.get(key);
                  const result = {
                    ok: true,
                    thumb: imgResult.thumb,
                    missingThumb: false,
                    kind: (hdr && hdr.kind) || 'Image',
                    metaReady: !!hdr
                  };
                  thumbCache.set(key, result);
                  fetchAssetMetaQuick(key)
                    .then((a) => {
                      if (!a) return;
                      const h = storeHeaderFromAsset(key, a) || headerCache.get(key);
                      const cur = thumbCache.get(key);
                      if (cur && cur.ok && h) {
                        cur.kind = h.kind || cur.kind;
                        cur.metaReady = true;
                      }
                    })
                    .catch(() => {});
                  return result;
                }
                const asset = await fetchAssetMetaQuick(key);
                if (asset) {
                  storeHeaderFromAsset(key, asset);
                  const candidates = buildCdnThumbList(key, asset)
                    .filter((u) => u !== imgUrl && u !== previewUrl && u !== preview256Url && u !== imageJpgUrl)
                    .slice(0, 5);
                  if (candidates.length) {
                    const candCtl = { cancels: [] };
                    const ok = await new Promise((resolve) => {
                      let left = candidates.length;
                      let won = false;
                      candidates.forEach((cu) => {
                        probeImgUrl(cu, 1600, candCtl)
                          .then((hit) => {
                            if (won) return;
                            if (hit) {
                              won = true;
                              resolve(hit);
                              try {
                                candCtl.cancels.forEach((f) => {
                                  try {
                                    f();
                                  } catch {}
                                });
                              } catch {}
                            } else if (--left <= 0) resolve(null);
                          })
                          .catch(() => {
                            if (!won && --left <= 0) resolve(null);
                          });
                      });
                    });
                    if (ok) {
                      const h = headerCache.get(key) || storeHeaderFromAsset(key, asset);
                      const kind = (h && h.kind) || kindFromAsset(asset);
                      const result = { ok: true, thumb: ok, missingThumb: false, kind, metaReady: true };
                      thumbCache.set(key, result);
                      return result;
                    }
                  }
                  if (
                    asset.assetId ||
                    asset.id ||
                    asset.mimeType ||
                    asset.mime_type ||
                    asset.mediaGenInput ||
                    asset.key ||
                    asset.ownerUserId ||
                    asset.owner_user_id
                  ) {
                    const h = storeHeaderFromAsset(key, asset) || headerCache.get(key);
                    const kind = (h && h.kind) || kindFromAsset(asset);
                    const best = resolveThumbUrl(key, asset) || MAKE_THUMB_LINK(key);
                    const result = { ok: true, thumb: best, missingThumb: false, kind, metaReady: true };
                    thumbCache.set(key, result);
                    return result;
                  }
                }
                if (assetCache.get(key) === false) {
                  thumbCache.set(key, null);
                  return null;
                }
                return null;
              } catch {
                try {
                  const asset = await fetchAssetMetaQuick(key);
                  if (
                    asset &&
                    (asset.assetId || asset.id || asset.mimeType || asset.mime_type || asset.mediaGenInput || asset.key)
                  ) {
                    const h = storeHeaderFromAsset(key, asset) || headerCache.get(key);
                    const best = resolveThumbUrl(key, asset) || MAKE_THUMB_LINK(key);
                    const result = {
                      ok: true,
                      thumb: best,
                      missingThumb: false,
                      kind: (h && h.kind) || kindFromAsset(asset) || 'Image',
                      metaReady: true
                    };
                    thumbCache.set(key, result);
                    return result;
                  }
                } catch {}
                if (assetCache.get(key) === false) {
                  thumbCache.set(key, null);
                }
                return null;
              } finally {
                thumbInflight.delete(key);
              }
            })();
            thumbInflight.set(key, job);
            return job;
          }
          (function wrapCheckImageForThumbCache() {
            const _inner = checkImage;
            checkImage = function (uuid) {
              return _inner.apply(this, arguments).then(function (result) {
                try {
                  if (
                    result &&
                    result.ok &&
                    result.thumb &&
                    !result.missingThumb &&
                    !/^blob:/i.test(String(result.thumb))
                  ) {
                    const key = String(uuid || '').toLowerCase();
                    const prev = THC.read(key);
                    if (!prev || prev.thumb !== result.thumb) {
                      THC.write(key, {
                        ok: true,
                        thumb: String(result.thumb),
                        kind: result.kind || '',
                        isExtension: !!result.isExtension
                      });
                    }
                  }
                } catch (_) {}
                return result;
              });
            };
          })();
          (function wrapCheckImageForGallery() {
            const _orig = checkImage;
            checkImage = function (uuid) {
              return _orig.apply(this, arguments).then(function (result) {
                try {
                  if (result && result.ok) {
                    const key = String(uuid || '').toLowerCase();
                    if (!isX && !isReddit && !isDiscord) return result;
                    const det = isDiscord ? discordDetected.get(key) : null;
                    if (isDiscord && !det) return result;
                    let out = result;
                    if (det && !result.metaReady) {
                      const h = headerCache.get(key);
                      out = Object.assign({}, result, {
                        kind: (h && h.kind) || det.kind || (det.isVideo ? 'Video' : '')
                      });
                    }
                    if (typeof window.__giOnValidated === 'function') {
                      window.__giOnValidated(uuid, out);
                    }
                  }
                } catch (_) {}
                return result;
              });
            };
          })();
          function extractPromptFromAsset(data) {
            if (!data) return '';
            const mgi = data.mediaGenInput;
            if (mgi && typeof mgi === 'object') {
              const KINDS = [
                'textToImage',
                'imageToImage',
                'textToVideo',
                'imageToVideo',
                'referenceToVideo',
                'videoExtension',
                'videoEdit',
                'editVideo',
                'imageEdit',
                'editImage',
                'extendVideo',
                'videoExtend'
              ];
              for (const k of KINDS) {
                const block = mgi[k];
                if (block && typeof block === 'object' && block.prompt) return String(block.prompt).trim();
              }
              for (const value of Object.values(mgi)) {
                if (value && typeof value === 'object' && value.prompt) return String(value.prompt).trim();
              }
            }
            return String(
              data.summary ||
                data.prompt ||
                data.originalPrompt ||
                data.caption ||
                data.userPrompt ||
                data.input_prompt ||
                ''
            ).trim();
          }
          function formatDuration(sec) {
            const n = Number(sec);
            if (!Number.isFinite(n) || n <= 0) return '';
            if (n < 60) {
              const s = Math.round(n * 10) / 10;
              return (Number.isInteger(s) ? String(s) : s.toFixed(1)) + 's';
            }
            const m = Math.floor(n / 60);
            const s = Math.round(n % 60);
            return m + 'm ' + String(s).padStart(2, '0') + 's';
          }
          function getMediaTypeTag(kind, isExtension) {
            if (isExtension) return { text: 'EXT', cls: 'tag-ext' };
            const k = String(kind || '').toLowerCase();
            if (k === 'video' || k === 'vid') return { text: 'VID', cls: 'tag-vid' };
            return { text: 'IMG', cls: 'tag-img' };
          }
          function appendMediaTypeTag(el, kind, isExtension) {
            if (!el) return;
            const t = getMediaTypeTag(kind, isExtension);
            const tag = document.createElement('span');
            tag.className = 'media-type-tag ' + t.cls;
            tag.textContent = t.text;
            el.appendChild(tag);
          }
          function parseDurationNumber(c) {
            if (c == null || c === '') return null;
            const n = Number(c);
            if (Number.isFinite(n) && n > 0) return n;
            if (typeof c === 'string' && /^\d+(\.\d+)?s?$/i.test(c.trim())) {
              const n2 = parseFloat(c);
              if (Number.isFinite(n2) && n2 > 0) return n2;
            }
            return null;
          }
          function extractAllParentUuidsFromBlock(block, selfUuid) {
            if (!block || typeof block !== 'object') return [];
            const self = selfUuid ? String(selfUuid).toLowerCase() : '';
            const candidates = [];
            const seen = new Set();
            const pushId = (id) => {
              if (typeof id !== 'string' && typeof id !== 'number') return;
              const s = String(id).toLowerCase();
              if (UUID_STRICT.test(s) && s !== self && !seen.has(s)) {
                seen.add(s);
                candidates.push(s);
              }
            };
            const pushFromString = (str) => {
              if (typeof str !== 'string' || !str) return;
              if (UUID_STRICT.test(str)) {
                pushId(str);
                return;
              }
              const m = str.match(UUID_RE);
              if (m) pushId(m[0]);
            };
            const pushFromValue = (val) => {
              if (val == null) return;
              if (typeof val === 'string' || typeof val === 'number') {
                pushFromString(String(val));
                return;
              }
              if (Array.isArray(val)) {
                val.forEach(pushFromValue);
                return;
              }
              if (typeof val === 'object') {
                pushId(val.id || val.assetId || val.uuid || val.videoId || val.sourceVideoId || val.parentId);
                if (val.video) pushFromValue(val.video);
                if (val.asset) pushFromValue(val.asset);
                if (val.source) pushFromValue(val.source);
                ['url', 'src', 'href', 'videoUrl', 'sourceUrl', 'contentUrl'].forEach((k) => {
                  if (typeof val[k] === 'string') pushFromString(val[k]);
                });
              }
            };
            if (Array.isArray(block.inputAssets)) block.inputAssets.forEach(pushFromValue);
            if (Array.isArray(block.input_assets)) block.input_assets.forEach(pushFromValue);
            if (Array.isArray(block.assets)) block.assets.forEach(pushFromValue);
            if (Array.isArray(block.references)) block.references.forEach(pushFromValue);
            const DIRECT_KEYS = [
              'videoId',
              'sourceVideoId',
              'parentId',
              'sourceId',
              'inputId',
              'video',
              'sourceVideo',
              'source_video',
              'inputVideo',
              'input_video',
              'videoAssetId',
              'sourceAssetId',
              'parentAssetId',
              'videoUuid',
              'sourceUuid',
              'parentUuid'
            ];
            for (const k of DIRECT_KEYS) {
              if (block[k] != null) pushFromValue(block[k]);
            }
            return candidates;
          }
          function extractAllParentUuidsFromAsset(data, selfUuid) {
            if (!data) return [];
            const self = selfUuid ? String(selfUuid).toLowerCase() : '';
            const seen = new Set();
            const out = [];
            const add = (u) => {
              if (!u || seen.has(u) || u === self) return;
              seen.add(u);
              out.push(u);
            };
            const addFromAny = (val) => {
              if (val == null) return;
              if (typeof val === 'string' || typeof val === 'number') {
                const s = String(val).toLowerCase();
                if (UUID_STRICT.test(s)) {
                  add(s);
                  return;
                }
                const all = s.match(UUID_GLOBAL);
                if (all && all.length) add(all[all.length - 1].toLowerCase());
                return;
              }
              if (Array.isArray(val)) {
                val.forEach(addFromAny);
                return;
              }
              if (typeof val === 'object') {
                addFromAny(val.id || val.assetId || val.uuid || val.videoId || val.fileMetadataId);
              }
            };
            try {
              const aux = data.auxKeys;
              if (aux && typeof aux === 'object') {
                const AUX_KEYS = [
                  'input_assets',
                  'image_references',
                  'image_reference',
                  'video_references',
                  'source_video',
                  'source_videos',
                  'parent_assets',
                  'input_videos',
                  'video_ids'
                ];
                for (const key of AUX_KEYS) {
                  let raw = aux[key];
                  if (raw == null || raw === '') continue;
                  if (typeof raw === 'string') {
                    try {
                      raw = JSON.parse(raw);
                    } catch {}
                  }
                  addFromAny(raw);
                }
              }
            } catch {}
            const mgi = data.mediaGenInput;
            if (mgi && typeof mgi === 'object') {
              for (const value of Object.values(mgi)) {
                for (const p of extractAllParentUuidsFromBlock(value, self)) add(p);
              }
            }
            const topKeys = [
              'parentId',
              'parentUuid',
              'sourceVideoId',
              'videoId',
              'sourceAssetId',
              'parentAssetId',
              'originalPostId',
              'original_post_id'
            ];
            for (const k of topKeys) {
              if (data[k] != null) addFromAny(data[k]);
            }
            return out;
          }
          function isMultiReferenceAsset(data, selfUuid) {
            if (!data) return false;
            const self = selfUuid ? String(selfUuid).toLowerCase() : '';
            const seen = new Set();
            let count = 0;
            function add(u) {
              if (!u || seen.has(u) || u === self) return;
              const s = String(u).toLowerCase().trim();
              if (!UUID_STRICT.test(s)) return;
              seen.add(s);
              count++;
            }
            function addFromAny(val) {
              if (val == null) return;
              if (typeof val === 'string' || typeof val === 'number') {
                const s = String(val).trim().toLowerCase();
                if (UUID_STRICT.test(s)) {
                  add(s);
                  return;
                }
                const all = s.match(UUID_GLOBAL);
                if (all && all.length) add(all[all.length - 1].toLowerCase());
                return;
              }
              if (Array.isArray(val)) {
                val.forEach(addFromAny);
                return;
              }
              if (typeof val === 'object') {
                addFromAny(val.id || val.assetId || val.uuid || val.videoId || val.fileMetadataId);
              }
            }
            try {
              const aux = data.auxKeys;
              if (aux && typeof aux === 'object') {
                const MULTI_AUX = [
                  'input_assets',
                  'image_references',
                  'image_reference',
                  'imageReferences',
                  'video_references',
                  'source_videos',
                  'parent_assets',
                  'input_videos',
                  'video_ids'
                ];
                for (const key of MULTI_AUX) {
                  let raw = aux[key];
                  if (raw == null || raw === '') continue;
                  if (typeof raw === 'string') {
                    try {
                      raw = JSON.parse(raw);
                    } catch {}
                  }
                  if (Array.isArray(raw) && raw.length > 1) {
                    raw.forEach(addFromAny);
                  }
                }
              }
            } catch {}
            const mgi = data.mediaGenInput;
            if (mgi && typeof mgi === 'object') {
              for (const value of Object.values(mgi)) {
                if (!value || typeof value !== 'object') continue;
                const MULTI_KEYS = [
                  'inputAssets',
                  'input_assets',
                  'assets',
                  'references',
                  'image_references',
                  'imageReferences'
                ];
                for (const mk of MULTI_KEYS) {
                  const arr = value[mk];
                  if (Array.isArray(arr) && arr.length > 1) {
                    arr.forEach(addFromAny);
                  }
                }
              }
            }
            return count > 1;
          }
          function isGeneratedAsset(asset) {
            if (!asset || typeof asset !== 'object') return false;
            const mgi = asset.mediaGenInput;
            if (mgi && typeof mgi === 'object' && Object.keys(mgi).length > 0) return true;
            if (extractPromptFromAsset(asset)) return true;
            const summary = String(asset.summary || asset.prompt || asset.originalPrompt || '').trim();
            if (summary) return true;
            return false;
          }
          function extractGenDurationInfo(data, selfUuid) {
            if (!data) {
              return {
                seconds: null,
                kind: '',
                isExtension: false,
                modelName: '',
                aspectRatio: '',
                resolution: '',
                parentUuid: '',
                parentUuids: [],
                isMulti: false,
                width: '',
                height: ''
              };
            }
            let seconds = null;
            let kind = '';
            let isExtension = false;
            let modelName = '';
            let aspectRatio = '';
            let resolution = '';
            let parentUuid = '';
            let parentUuids = [];
            let width = '';
            let height = '';
            const mgi = data.mediaGenInput;
            if (mgi && typeof mgi === 'object') {
              const ORDER = [
                ['videoExtension', true],
                ['extendVideo', true],
                ['videoExtend', true],
                ['videoEdit', false],
                ['editVideo', false],
                ['textToVideo', false],
                ['imageToVideo', false],
                ['referenceToVideo', false],
                ['textToImage', false],
                ['imageToImage', false],
                ['imageEdit', false],
                ['editImage', false]
              ];
              for (const [k, isExt] of ORDER) {
                const block = mgi[k];
                if (block && typeof block === 'object') {
                  kind = k;
                  isExtension = isExt;
                  const d = parseDurationNumber(
                    block.duration ??
                      block.durationSeconds ??
                      block.duration_seconds ??
                      block.durationSec ??
                      block.length ??
                      block.videoDuration
                  );
                  if (d != null) seconds = d;
                  modelName = String(block.modelName || block.model || block.engine || block.modelId || '').trim();
                  aspectRatio = String(block.aspectRatio || block.aspect_ratio || '').trim();
                  resolution = String(block.resolution || block.res || '').trim();
                  if (block.width) width = String(block.width);
                  if (block.height) height = String(block.height);
                  parentUuids = extractAllParentUuidsFromBlock(block, selfUuid);
                  parentUuid = parentUuids[0] || '';
                  break;
                }
              }
              if (!kind) {
                for (const [k, value] of Object.entries(mgi)) {
                  if (value && typeof value === 'object') {
                    kind = k;
                    const d = parseDurationNumber(value.duration ?? value.durationSeconds ?? value.duration_seconds);
                    if (d != null) seconds = d;
                    modelName = String(value.modelName || value.model || value.engine || '').trim();
                    aspectRatio = String(value.aspectRatio || value.aspect_ratio || '').trim();
                    resolution = String(value.resolution || '').trim();
                    if (value.width) width = String(value.width);
                    if (value.height) height = String(value.height);
                    isExtension = /extension|extend/i.test(k);
                    parentUuids = extractAllParentUuidsFromBlock(value, selfUuid);
                    parentUuid = parentUuids[0] || '';
                    break;
                  }
                }
              }
            }
            if (seconds == null) {
              seconds = parseDurationNumber(
                data.duration ??
                  data.videoDuration ??
                  data.video_duration ??
                  data.durationSeconds ??
                  data.duration_seconds
              );
            }
            if (!modelName) {
              modelName = String(data.modelName || data.model || data.modelId || data.engine || '').trim();
            }
            if (!width) width = data.width ? String(data.width) : data.imageWidth ? String(data.imageWidth) : '';
            if (!height) height = data.height ? String(data.height) : data.imageHeight ? String(data.imageHeight) : '';
            if (!aspectRatio && width && height) {
              const w = Number(width),
                h = Number(height);
              if (w > 0 && h > 0) {
                const r = w / h;
                if (Math.abs(r - 16 / 9) < 0.05) aspectRatio = '16:9';
                else if (Math.abs(r - 9 / 16) < 0.05) aspectRatio = '9:16';
                else if (Math.abs(r - 1) < 0.05) aspectRatio = '1:1';
                else if (Math.abs(r - 4 / 3) < 0.05) aspectRatio = '4:3';
                else if (Math.abs(r - 3 / 4) < 0.05) aspectRatio = '3:4';
                else if (Math.abs(r - 3 / 2) < 0.05) aspectRatio = '3:2';
                else if (Math.abs(r - 2 / 3) < 0.05) aspectRatio = '2:3';
              }
            }
            if (!resolution && width && height) {
              const h = Number(height);
              if (h >= 1000) resolution = '1080p';
              else if (h >= 700) resolution = '720p';
              else if (h >= 400) resolution = '480p';
            }
            try {
              const aux = data.auxKeys;
              if (aux && typeof aux === 'object') {
                if (_asAuxFlag(aux.is_ext)) isExtension = true;
              }
            } catch {}
            if (!parentUuids.length) {
              parentUuids = extractAllParentUuidsFromAsset(data, selfUuid);
              parentUuid = parentUuids[0] || '';
            }
            const isMulti = isMultiReferenceAsset(data, selfUuid);
            return {
              seconds,
              kind,
              isExtension,
              modelName,
              aspectRatio,
              resolution,
              parentUuid,
              parentUuids,
              isMulti,
              width,
              height
            };
          }
          function _asAuxFlag(value) {
            if (typeof value === 'boolean') return value;
            if (typeof value === 'string' && value.trim().toLowerCase() === 'true') return true;
            if (typeof value === 'string' && value.trim().toLowerCase() === 'false') return false;
            return null;
          }
          function buildVideoUrlCandidates(uuid, asset) {
            const list = [];
            const u = String(uuid).toLowerCase();
            const owner = asset?.ownerUserId || asset?.owner_user_id || null;
            const key = asset?.key || null;
            const push = (url) => {
              if (!url || typeof url !== 'string') return;
              let s = url.trim();
              if (!s) return;
              if (!/^https?:\/\//i.test(s)) s = 'https://assets.grok.com/' + s.replace(/^\//, '');
              if (!s.includes('cache=')) s += (s.includes('?') ? '&' : '?') + 'cache=1';
              list.push(s);
            };
            if (key) push(key);
            if (asset?.mediaUrl) push(asset.mediaUrl);
            if (asset?.hd1080MediaUrl) push(asset.hd1080MediaUrl);
            if (asset?.hdMediaUrl) push(asset.hdMediaUrl);
            if (owner) {
              push(`https://assets.grok.com/users/${owner}/generated/${u}/generated_video.mp4`);
              push(`https://assets.grok.com/users/${owner}/generated/${u}/generated_video_hd.mp4`);
              push(`https://assets.grok.com/users/${owner}/generated/${u}/generated_video_1080_hd.mp4`);
              push(`https://assets.grok.com/users/${owner}/generated/${u}/video.mp4`);
              push(`https://assets.grok.com/users/${owner}/generated/${u}/content`);
              push(`https://assets.grok.com/users/${owner}/${u}/content`);
            }
            push(`https://assets.grok.com/generated/${u}/generated_video.mp4`);
            push(`https://assets.grok.com/generated/${u}/video.mp4`);
            push(`https://assets.grok.com/generated/${u}/content`);
            push(`https://grok.com/imagine/post/${u}/video`);
            return [...new Set(list)];
          }
          const realDurationCache = new Map();
          function probeRealVideoDuration(uuid, asset) {
            const key = String(uuid).toLowerCase();
            if (realDurationCache.has(key)) return Promise.resolve(realDurationCache.get(key));
            const candidates = buildVideoUrlCandidates(key, asset);
            return new Promise((resolve) => {
              let idx = 0;
              let video = null;
              let timer = null;
              const cleanup = () => {
                if (timer) {
                  clearTimeout(timer);
                  timer = null;
                }
                if (video) {
                  try {
                    video.removeAttribute('src');
                    video.load();
                  } catch {}
                  try {
                    video.remove();
                  } catch {}
                  video = null;
                }
              };
              const fail = () => {
                cleanup();
                idx++;
                if (idx < candidates.length) tryNext();
                else {
                  realDurationCache.set(key, null);
                  resolve(null);
                }
              };
              const tryNext = () => {
                cleanup();
                const url = candidates[idx];
                video = document.createElement('video');
                video.preload = 'metadata';
                video.muted = true;
                video.playsInline = true;
                video.style.cssText = 'position:fixed;left:-9999px;width:1px;height:1px;opacity:0;pointer-events:none;';
                document.body.appendChild(video);
                timer = setTimeout(fail, 8000);
                video.addEventListener(
                  'loadedmetadata',
                  () => {
                    const d = video.duration;
                    if (Number.isFinite(d) && d > 0 && d < 3600) {
                      const rounded = Math.round(d * 10) / 10;
                      cleanup();
                      realDurationCache.set(key, rounded);
                      resolve(rounded);
                    } else {
                      fail();
                    }
                  },
                  { once: true }
                );
                video.addEventListener('error', fail, { once: true });
                try {
                  video.src = url;
                  video.load();
                } catch {
                  fail();
                }
              };
              const tryGmBlob = (url) =>
                new Promise((res) => {
                  GM_xmlhttpRequest({
                    method: 'GET',
                    url,
                    responseType: 'blob',
                    timeout: 12000,
                    headers: { Range: 'bytes=0-1048576' },
                    onload(r) {
                      if ((r.status === 200 || r.status === 206) && r.response && r.response.size > 1000) {
                        const type = (r.response.type || '').toLowerCase();
                        if (type.startsWith('video/') || type === 'application/octet-stream' || !type) {
                          const blobUrl = URL.createObjectURL(r.response);
                          const v = document.createElement('video');
                          v.preload = 'metadata';
                          v.muted = true;
                          const done = (val) => {
                            try {
                              URL.revokeObjectURL(blobUrl);
                            } catch {}
                            try {
                              v.remove();
                            } catch {}
                            res(val);
                          };
                          const t = setTimeout(() => done(null), 6000);
                          v.addEventListener(
                            'loadedmetadata',
                            () => {
                              clearTimeout(t);
                              const d = v.duration;
                              done(Number.isFinite(d) && d > 0 && d < 3600 ? Math.round(d * 10) / 10 : null);
                            },
                            { once: true }
                          );
                          v.addEventListener(
                            'error',
                            () => {
                              clearTimeout(t);
                              done(null);
                            },
                            { once: true }
                          );
                          v.src = blobUrl;
                          return;
                        }
                      }
                      res(null);
                    },
                    onerror() {
                      res(null);
                    },
                    ontimeout() {
                      res(null);
                    }
                  });
                });
              (async () => {
                for (const url of candidates) {
                  try {
                    const d = await tryGmBlob(url);
                    if (d != null) {
                      realDurationCache.set(key, d);
                      resolve(d);
                      return;
                    }
                  } catch {}
                }
                tryNext();
              })();
            });
          }
          function extractMetaFromAsset(data, selfUuid) {
            if (!data) {
              return {
                kind: '',
                ext: '',
                created: '',
                duration: '',
                genDuration: '',
                isExtension: false,
                modelName: '',
                aspectRatio: '',
                resolution: '',
                width: '',
                height: '',
                ownerUserId: '',
                sizeBytes: '',
                parentUuid: '',
                parentUuids: [],
                isMulti: false,
                parentKind: ''
              };
            }
            const mime = String(data.mimeType || data.mime_type || '').toLowerCase();
            const keyStr = String(data.key || data.mediaUrl || '').toLowerCase();
            let kind = '',
              ext = '';
            if (mime.startsWith('video/') || /video/i.test(mime) || /generated_video|\.mp4|\.webm|\.mov/.test(keyStr)) {
              kind = 'Video';
              if (mime.includes('webm') || keyStr.endsWith('.webm')) ext = '.webm';
              else if (mime.includes('mov') || mime.includes('quicktime') || keyStr.endsWith('.mov')) ext = '.mov';
              else ext = '.mp4';
            } else if (mime.startsWith('image/') || mime) {
              kind = 'Image';
              if (mime.includes('png')) ext = '.png';
              else if (mime.includes('webp')) ext = '.webp';
              else if (mime.includes('gif')) ext = '.gif';
              else ext = '.jpg';
            } else {
              const keys = data.mediaGenInput ? Object.keys(data.mediaGenInput).join(' ').toLowerCase() : '';
              if (/video/.test(keys)) {
                kind = 'Video';
                ext = '.mp4';
              } else {
                kind = 'Image';
                ext = '.jpg';
              }
            }
            let created = '';
            const raw = data.createTime || data.createdAt || data.create_time || data.created_at || '';
            if (raw) {
              const d = new Date(raw);
              created = !Number.isNaN(d.getTime())
                ? d.toLocaleString('en-US', {
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                  })
                : String(raw);
            }
            const genInfo = extractGenDurationInfo(data, selfUuid);
            const genDuration = genInfo.seconds != null ? formatDuration(genInfo.seconds) : '';
            const width = genInfo.width || data.width || data.imageWidth || data.generatedImageWidth || '';
            const height = genInfo.height || data.height || data.imageHeight || data.generatedImageHeight || '';
            const ownerUserId = data.ownerUserId || data.owner_user_id || '';
            const sizeBytes = data.sizeBytes || data.size || data.byteSize || data.contentLength || '';
            let parentKind = '';
            const gk = String(genInfo.kind || '').toLowerCase();
            if (genInfo.isExtension || gk === 'videoextension' || gk === 'videoedit' || gk === 'editvideo') {
              parentKind = 'Video';
            } else if (gk === 'imagetovideo' || gk === 'imagetoimage' || gk === 'referencetovideo') {
              parentKind = 'Image';
            } else if (genInfo.parentUuid) {
              parentKind = kind === 'Video' ? 'Video' : 'Image';
            }
            return {
              kind,
              ext,
              created,
              duration: '',
              genDuration,
              isExtension: !!genInfo.isExtension,
              genKind: genInfo.kind || '',
              modelName: genInfo.modelName || '',
              aspectRatio: genInfo.aspectRatio || '',
              resolution: genInfo.resolution || '',
              width: width ? String(width) : '',
              height: height ? String(height) : '',
              ownerUserId: ownerUserId ? String(ownerUserId) : '',
              sizeBytes: sizeBytes ? String(sizeBytes) : '',
              parentUuid: genInfo.parentUuid || '',
              parentUuids: genInfo.parentUuids || [],
              isMulti: !!genInfo.isMulti,
              parentKind
            };
          }
          function fetchGrokAssetMeta(uuid) {
            return fetchAssetMetaQuick(uuid);
          }
          const parentChainCache = new Map();
          let panelRootUuid = null;
          let panelSelectedUuid = null;
          let panelExpandedMultUuid = null;
          let panelMultThumbs = new Map();
          let panelMultGenUuid = null;
          async function collectParentChain(rootUuid) {
            const root = String(rootUuid).toLowerCase();
            if (parentChainCache.has(root)) return parentChainCache.get(root);
            const chain = [];
            const seen = new Set();
            let current = root;
            let depth = 0;
            const PANEL_DEPTH = Math.min(MAX_PARENT_DEPTH, 20);
            while (current && !seen.has(current) && depth < PANEL_DEPTH) {
              seen.add(current);
              let asset = null;
              try {
                asset = await fetchGrokAssetMeta(current);
              } catch {}
              const meta = extractMetaFromAsset(asset, current);
              const thumb = resolveThumbUrl(current, asset);
              const thumbCandidates = buildCdnThumbList(current, asset);
              let effectiveParent = '';
              let isMulti = !!meta.isMulti;
              const candidates =
                meta.parentUuids && meta.parentUuids.length
                  ? meta.parentUuids
                  : meta.parentUuid
                    ? [meta.parentUuid]
                    : [];
              if (candidates.length > 1 && isMulti) {
                const toFetch = candidates.filter((c) => !seen.has(c));
                const assets = await Promise.all(toFetch.map((c) => fetchGrokAssetMeta(c).catch(() => null)));
                for (let i = 0; i < toFetch.length; i++) {
                  if (isGeneratedAsset(assets[i])) {
                    effectiveParent = toFetch[i];
                    break;
                  }
                }
              } else if (candidates.length >= 1) {
                for (let i = 0; i < candidates.length; i++) {
                  if (!seen.has(candidates[i])) {
                    effectiveParent = candidates[i];
                    break;
                  }
                }
              }
              chain.push({
                uuid: current,
                thumb,
                thumbCandidates,
                kind: meta.kind,
                ext: meta.ext,
                created: meta.created,
                prompt: extractPromptFromAsset(asset) || '',
                parentUuid: effectiveParent,
                parentUuids: candidates,
                isMulti,
                duration: meta.duration || '',
                genDuration: meta.genDuration || '',
                isExtension: !!meta.isExtension,
                parentKind: meta.parentKind || ''
              });
              if (!effectiveParent || seen.has(effectiveParent)) break;
              current = effectiveParent;
              depth++;
            }
            chain.forEach((node) => {
              if (!node || !node.uuid) return;
              checkImage(node.uuid)
                .then((result) => {
                  if (!result || !result.ok) return;
                  if (result.thumb) {
                    node.thumb = result.thumb;
                    node.thumbCandidates = node.thumbCandidates || [];
                    if (!node.thumbCandidates.includes(result.thumb)) {
                      node.thumbCandidates.unshift(result.thumb);
                    }
                  } else if (result.missingThumb) {
                    node.thumb = null;
                  }
                  if (result.kind) node.kind = result.kind;
                  try {
                    const panel = document.getElementById('gi-detail-panel');
                    if (!panel || !panel.classList.contains('open')) return;
                    panel.querySelectorAll('.dp-parent-thumb').forEach((el) => {
                      if ((el.title || '').indexOf(node.uuid) !== 0) return;
                      const img = el.querySelector('img');
                      if (node.thumb) {
                        el.classList.remove('missing');
                        if (img) {
                          applyThumbSrc(img, node.thumb, node.uuid);
                        } else {
                          const ni = document.createElement('img');
                          ni.loading = 'lazy';
                          applyThumbSrc(ni, node.thumb, node.uuid);
                          el.insertBefore(ni, el.firstChild);
                        }
                      }
                    });
                  } catch {}
                })
                .catch(() => {});
            });
            parentChainCache.set(root, chain);
            return chain;
          }
          function getDetailPanel() {
            let panel = document.getElementById('gi-detail-panel');
            if (!panel) {
              panel = document.createElement('div');
              panel.id = 'gi-detail-panel';
              document.body.appendChild(panel);
            }
            return panel;
          }
          function hideDetailPanel() {
            const panel = document.getElementById('gi-detail-panel');
            if (panel) panel.classList.remove('open');
            lastDetailUuid = null;
            panelRootUuid = null;
            panelSelectedUuid = null;
            panelExpandedMultUuid = null;
            panelMultThumbs = new Map();
            panelMultGenUuid = null;
            detailFixedPos = null;
          }
          function positionDetailPanel(anchorEl) {
            const panel = getDetailPanel();
            if (detailFixedPos) {
              panel.style.left = detailFixedPos.left + 'px';
              panel.style.top = detailFixedPos.top + 'px';
              panel.style.right = 'auto';
              panel.style.bottom = 'auto';
              panel.style.width = '340px';
              panel.style.height = '640px';
              return;
            }
            const winW = window.innerWidth;
            const winH = window.innerHeight;
            const r = (anchorEl || document.body).getBoundingClientRect();
            const pw = 340,
              ph = 640;
            let left = r.right + 12;
            if (left + pw > winW - 8) left = Math.max(8, r.left - pw - 12);
            if (left < 8) left = 8;
            let top = r.top;
            if (top + ph > winH - 8) top = Math.max(8, winH - ph - 8);
            if (top < 8) top = 8;
            left = Math.round(left);
            top = Math.round(top);
            detailFixedPos = { left, top };
            panel.style.left = left + 'px';
            panel.style.top = top + 'px';
            panel.style.right = 'auto';
            panel.style.bottom = 'auto';
            panel.style.width = '340px';
            panel.style.height = '640px';
          }
          function buildDetailPanel(panel, info) {
            const wasOpen = panel.classList.contains('open');
            panel.innerHTML = '';
            const head = document.createElement('div');
            head.className = 'dp-head';
            const title = document.createElement('div');
            title.className = 'dp-title';
            title.textContent = info.title || 'Grok reference';
            if (info.isMaster) {
              const masterTag = document.createElement('span');
              masterTag.className = 'dp-master-tag';
              masterTag.textContent = 'Master';
              title.appendChild(masterTag);
            }
            const closeBtn = document.createElement('button');
            closeBtn.className = 'dp-close';
            closeBtn.type = 'button';
            closeBtn.textContent = '×';
            closeBtn.onclick = (e) => {
              e.preventDefault();
              e.stopPropagation();
              hideDetailPanel();
            };
            head.appendChild(title);
            head.appendChild(closeBtn);
            panel.appendChild(head);
            const body = document.createElement('div');
            body.className = 'dp-body';
            const thumbWrap = document.createElement('div');
            thumbWrap.className = 'dp-thumb-wrap';
            const big = document.createElement('img');
            big.className = 'dp-thumb';
            big.alt = '';
            big.loading = 'lazy';
            if (info.thumb) {
              applyThumbSrc(big, info.thumb, info.uuid);
            } else if (info.thumbs && info.thumbs.length) {
              applyThumbSrc(big, info.thumbs[0], info.uuid);
            } else {
              applyThumbSrc(big, MAKE_THUMB_LINK(info.uuid), info.uuid);
            }
            const hideIfFailed = () => {
              if (big.dataset.thumbFailed === '1') big.style.display = 'none';
            };
            big.addEventListener('error', () => setTimeout(hideIfFailed, 50));
            thumbWrap.appendChild(big);
            body.appendChild(thumbWrap);
            {
              const row = document.createElement('div');
              row.className = 'dp-row';
              row.innerHTML = '<span class="dp-label">File Type</span>';
              const val = document.createElement('div');
              val.className = 'dp-value';
              val.textContent = info.kind && info.ext ? `${info.kind}${info.ext}` : info.kind || info.ext || '—';
              row.appendChild(val);
              body.appendChild(row);
            }
            const isVid = String(info.kind || '').toLowerCase() === 'video' || info.isVideo;
            if (isVid && info.duration) {
              const row = document.createElement('div');
              row.className = 'dp-row';
              row.innerHTML = '<span class="dp-label">Duration</span>';
              const val = document.createElement('div');
              val.className = 'dp-value';
              val.textContent = info.duration;
              row.appendChild(val);
              body.appendChild(row);
            }
            if (info.isExtension && info.genDuration) {
              const row = document.createElement('div');
              row.className = 'dp-row';
              row.innerHTML = '<span class="dp-label">Extension Duration</span>';
              const val = document.createElement('div');
              val.className = 'dp-value';
              val.textContent = info.genDuration;
              row.appendChild(val);
              body.appendChild(row);
            }
            {
              const row = document.createElement('div');
              row.className = 'dp-row dp-row-created';
              row.innerHTML = '<span class="dp-label">Created</span>';
              const val = document.createElement('div');
              val.className = 'dp-value';
              let createdTxt = info.created || '';
              if (!createdTxt && info.uuid) {
                try {
                  const h = headerCache.get(String(info.uuid).toLowerCase());
                  if (h && h.created) createdTxt = h.created;
                } catch {}
              }
              val.textContent = createdTxt || '—';
              row.appendChild(val);
              body.appendChild(row);
            }
            {
              const row = document.createElement('div');
              row.className = 'dp-row';
              row.innerHTML = '<span class="dp-label">UUID</span>';
              const val = document.createElement('div');
              val.className = 'dp-value dp-uuid';
              val.textContent = info.uuid;
              row.appendChild(val);
              body.appendChild(row);
            }
            if (info.parentChain && info.parentChain.length >= 1) {
              const row = document.createElement('div');
              row.className = 'dp-row';
              row.innerHTML = '<span class="dp-label">Parents</span>';
              const strip = document.createElement('div');
              strip.className = 'dp-parents';
              const len = info.parentChain.length;
              for (let i = 0; i < len; i++) {
                const node = info.parentChain[i];
                const item = document.createElement('div');
                const isCurrent = node.uuid === info.uuid;
                const isExpandedMult = node.isMulti && panelExpandedMultUuid === node.uuid;
                const isGenInChain = panelMultGenUuid && node.uuid === panelMultGenUuid;
                item.className =
                  'dp-parent-thumb' +
                  (isCurrent ? ' is-current' : '') +
                  (isExpandedMult ? ' is-expanded-mult' : '') +
                  (isGenInChain ? ' is-gen' : '');
                item.title =
                  node.uuid + (node.isMulti ? ' (MULT — click to show all)' : '') + (isGenInChain ? ' (GEN)' : '');
                if (node.thumb) {
                  const img = document.createElement('img');
                  img.loading = 'lazy';
                  applyThumbSrc(img, node.thumb, node.uuid);
                  item.appendChild(img);
                } else {
                  item.classList.add('missing');
                }
                appendMediaTypeTag(item, node.kind, !!node.isExtension);
                const label = document.createElement('span');
                label.className = 'dp-parent-label';
                const isTrueRoot = !node.isMulti && !node.parentUuid && !(node.parentUuids && node.parentUuids.length);
                if (node.isMulti) {
                  label.textContent = isExpandedMult ? 'MULT ▲' : 'MULT';
                } else if (len === 1 && isTrueRoot) {
                  label.textContent = 'ROOT';
                } else if (i === 0) {
                  label.textContent = 'MAIN';
                } else if (i === len - 1 && isTrueRoot) {
                  label.textContent = 'ROOT';
                } else if (i === len - 1 && !isTrueRoot) {
                  label.textContent = '…';
                } else {
                  label.textContent = '→';
                }
                item.appendChild(label);
                item.addEventListener('click', (e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  if (node.isMulti && node.parentUuids && node.parentUuids.length > 1) {
                    if (panelExpandedMultUuid === node.uuid) {
                      panelExpandedMultUuid = null;
                      panelMultThumbs = new Map();
                      panelMultGenUuid = null;
                      if (typeof info.onRebuild === 'function') info.onRebuild();
                    } else {
                      panelExpandedMultUuid = node.uuid;
                      panelMultThumbs = new Map();
                      panelMultGenUuid = null;
                      if (node.parentUuid && node.parentUuids.includes(node.parentUuid)) {
                        panelMultGenUuid = node.parentUuid;
                      }
                      const uuids = node.parentUuids.slice();
                      let pending = uuids.length;
                      if (pending === 0) {
                        if (typeof info.onRebuild === 'function') info.onRebuild();
                        return;
                      }
                      uuids.forEach((mu) => {
                        Promise.all([checkImage(mu), fetchGrokAssetMeta(mu).catch(() => null)])
                          .then(([result, asset]) => {
                            const isGen = isGeneratedAsset(asset);
                            const meta = extractMetaFromAsset(asset, mu);
                            const entry = {
                              thumb: result && result.ok && result.thumb ? result.thumb : null,
                              missingThumb: !(result && result.ok && result.thumb),
                              isGen,
                              kind: meta.kind || '',
                              isExtension: !!meta.isExtension
                            };
                            panelMultThumbs.set(mu, entry);
                            if (!panelMultGenUuid && isGen) {
                              panelMultGenUuid = mu;
                            }
                            pending--;
                            if (pending <= 0 && typeof info.onRebuild === 'function') {
                              info.onRebuild();
                            }
                          })
                          .catch(() => {
                            panelMultThumbs.set(mu, {
                              thumb: null,
                              missingThumb: true,
                              isGen: false,
                              kind: '',
                              isExtension: false
                            });
                            pending--;
                            if (pending <= 0 && typeof info.onRebuild === 'function') {
                              info.onRebuild();
                            }
                          });
                      });
                      if (typeof info.onRebuild === 'function') info.onRebuild();
                    }
                  } else if (typeof info.onSelectParent === 'function') {
                    panelExpandedMultUuid = null;
                    panelMultThumbs = new Map();
                    panelMultGenUuid = null;
                    info.onSelectParent(node.uuid);
                  }
                });
                strip.appendChild(item);
              }
              row.appendChild(strip);
              body.appendChild(row);
            }
            if (panelExpandedMultUuid && info.parentChain) {
              const multNode = info.parentChain.find((n) => n.uuid === panelExpandedMultUuid);
              if (multNode && multNode.parentUuids && multNode.parentUuids.length) {
                const multRow = document.createElement('div');
                multRow.className = 'dp-row';
                multRow.innerHTML =
                  '<span class="dp-label">MULTIPLE REFERENCE (' + multNode.parentUuids.length + ')</span>';
                const multStrip = document.createElement('div');
                multStrip.className = 'dp-parents dp-mult-media';
                const ordered = multNode.parentUuids.slice().sort((a, b) => {
                  if (a === panelMultGenUuid) return -1;
                  if (b === panelMultGenUuid) return 1;
                  return 0;
                });
                for (const mu of ordered) {
                  const tInfo = panelMultThumbs.get(mu);
                  const isGen = !!(tInfo && tInfo.isGen) || mu === panelMultGenUuid;
                  const item = document.createElement('div');
                  item.className =
                    'dp-parent-thumb' + (tInfo && !tInfo.thumb ? ' missing' : '') + (isGen ? ' is-gen' : '');
                  item.title =
                    mu +
                    (isGen ? ' (GEN — open parent info)' : ' (UPLOAD)') +
                    (isGen ? '' : '\nClick to open on Imagine');
                  if (tInfo && tInfo.thumb) {
                    const img = document.createElement('img');
                    img.loading = 'lazy';
                    applyThumbSrc(img, tInfo.thumb, mu);
                    item.appendChild(img);
                  } else if (!tInfo) {
                    item.classList.add('missing');
                    item.textContent = '…';
                    item.style.fontSize = '10px';
                    item.style.color = 'rgba(255,255,255,.5)';
                  } else {
                    item.classList.add('missing');
                  }
                  if (tInfo) appendMediaTypeTag(item, tInfo.kind, !!tInfo.isExtension);
                  const mLabel = document.createElement('span');
                  mLabel.className = 'dp-parent-label';
                  mLabel.textContent = isGen ? 'GEN' : 'UPLOAD';
                  item.appendChild(mLabel);
                  item.addEventListener('click', (e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    if (isGen && typeof info.onSelectParent === 'function') {
                      panelExpandedMultUuid = null;
                      panelMultThumbs = new Map();
                      panelMultGenUuid = null;
                      info.onSelectParent(mu);
                    } else {
                      const url = MAKE_IMAGINE_LINK(mu);
                      window.open(url, '_blank', 'noopener,noreferrer');
                    }
                  });
                  multStrip.appendChild(item);
                }
                multRow.appendChild(multStrip);
                body.appendChild(multRow);
              }
            }
            {
              const row = document.createElement('div');
              row.className = 'dp-row';
              row.innerHTML = '<span class="dp-label">Prompt</span>';
              const box = document.createElement('div');
              box.className = 'dp-prompt-box';
              const text = (info.prompt || '').trim();
              if (text) box.textContent = text;
              else {
                box.classList.add('dp-prompt-empty');
                box.textContent = '(not available)';
              }
              row.appendChild(box);
              body.appendChild(row);
            }
            panel.appendChild(body);
            const actions = document.createElement('div');
            actions.className = 'dp-actions';
            const openLink = document.createElement('a');
            openLink.className = 'dp-btn dp-btn-open';
            openLink.href = MAKE_IMAGINE_LINK(info.uuid);
            openLink.target = '_blank';
            openLink.rel = 'noopener noreferrer';
            openLink.textContent = 'Open on Imagine';
            openLink.onclick = (e) => e.stopPropagation();
            actions.appendChild(openLink);
            const copyBtn = document.createElement('button');
            copyBtn.className = 'dp-btn dp-btn-copy';
            copyBtn.type = 'button';
            copyBtn.textContent = 'Copy prompt';
            copyBtn.onclick = (e) => {
              e.preventDefault();
              e.stopPropagation();
              const text = (info.prompt || '').trim();
              if (!text) return;
              const done = () => {
                copyBtn.textContent = 'Copied!';
                copyBtn.classList.add('copied');
                setTimeout(() => {
                  copyBtn.textContent = 'Copy prompt';
                  copyBtn.classList.remove('copied');
                }, 1600);
              };
              if (navigator.clipboard?.writeText) {
                navigator.clipboard
                  .writeText(text)
                  .then(done)
                  .catch(() => {
                    const ta = document.createElement('textarea');
                    ta.value = text;
                    ta.style.cssText = 'position:fixed;left:-9999px;';
                    document.body.appendChild(ta);
                    ta.select();
                    try {
                      document.execCommand('copy');
                    } catch {}
                    ta.remove();
                    done();
                  });
              } else {
                const ta = document.createElement('textarea');
                ta.value = text;
                ta.style.cssText = 'position:fixed;left:-9999px;';
                document.body.appendChild(ta);
                ta.select();
                try {
                  document.execCommand('copy');
                } catch {}
                ta.remove();
                done();
              }
            };
            actions.appendChild(copyBtn);
            panel.appendChild(actions);
            if (wasOpen) panel.classList.add('open');
          }
          let detailOpenSeq = 0;
          async function showDetailPanel(anchorEl, uuid, opts = {}) {
            const u = String(uuid).toLowerCase();
            const panel = getDetailPanel();
            const isOpen = panel.classList.contains('open');
            if (isOpen && lastDetailUuid === u && panelSelectedUuid === u && panelRootUuid === u) {
              hideDetailPanel();
              return;
            }
            const mySeq = ++detailOpenSeq;
            lastDetailUuid = u;
            panelRootUuid = u;
            panelSelectedUuid = u;
            panelExpandedMultUuid = null;
            panelMultThumbs = new Map();
            panelMultGenUuid = null;
            buildDetailPanel(panel, {
              title: opts.title || 'Grok reference',
              uuid: u,
              thumb: opts.thumb || null,
              thumbs: opts.thumbs || null,
              kind: opts.isVideo ? 'Video' : opts.kind || '',
              ext: opts.ext || '',
              created: opts.created || '',
              duration: opts.duration || '',
              genDuration: opts.genDuration || '',
              isExtension: !!opts.isExtension,
              isMaster: !!opts.isMaster,
              isVideo: !!opts.isVideo,
              prompt: opts.prompt || '',
              parentChain: []
            });
            const promptBox = panel.querySelector('.dp-prompt-box');
            if (promptBox && !opts.prompt) {
              promptBox.classList.add('dp-loading');
              promptBox.textContent = 'Loading…';
            }
            panel.classList.add('open');
            requestAnimationFrame(() => {
              if (mySeq !== detailOpenSeq) return;
              positionDetailPanel(anchorEl);
              panel.classList.add('open');
            });
            const cachedHdr = headerCache.get(u) || null;
            let thumb = opts.thumb || MAKE_THUMB_LINK(u);
            const thumbP =
              !opts.thumb && !(opts.thumbs && opts.thumbs.length)
                ? checkImage(u)
                    .then((vr) => (vr && vr.thumb ? vr.thumb : thumb))
                    .catch(() => thumb)
                : Promise.resolve(thumb);
            const assetP = fetchGrokAssetMeta(u)
              .then((a) => {
                if (a) storeHeaderFromAsset(u, a);
                return a;
              })
              .catch(() => null);
            const chainP = collectParentChain(u).catch(() => null);
            if (cachedHdr) {
              buildDetailPanel(panel, {
                title: opts.title || 'Grok reference',
                uuid: u,
                thumb,
                thumbs: opts.thumbs || null,
                kind: cachedHdr.kind || (opts.isVideo ? 'Video' : ''),
                ext: cachedHdr.file_type || opts.ext || '',
                created: cachedHdr.created || opts.created || '',
                duration: cachedHdr.duration || opts.duration || '',
                genDuration: cachedHdr.genDuration || opts.genDuration || '',
                isExtension: !!(cachedHdr.isExtension || opts.isExtension),
                isMaster: !!opts.isMaster,
                isVideo: !!opts.isVideo || String(cachedHdr.kind || '').toLowerCase() === 'video',
                prompt: cachedHdr.prompt || opts.prompt || '',
                parentChain: parentChainCache.get(u) || []
              });
            }
            const [thumbResolved, asset] = await Promise.all([thumbP, assetP]);
            thumb = thumbResolved || thumb;
            const meta = asset
              ? extractMetaFromAsset(asset, u)
              : cachedHdr
                ? {
                    kind: cachedHdr.kind,
                    ext: cachedHdr.file_type,
                    created: cachedHdr.created,
                    duration: cachedHdr.duration,
                    genDuration: cachedHdr.genDuration,
                    isExtension: cachedHdr.isExtension,
                    prompt: cachedHdr.prompt
                  }
                : {};
            const prompt =
              opts.prompt || meta.prompt || extractPromptFromAsset(asset) || (cachedHdr && cachedHdr.prompt) || '';
            if (opts.isVideo && !meta.kind) {
              meta.kind = 'Video';
              meta.ext = meta.ext || '.mp4';
            }
            const isVideo = !!opts.isVideo || String(meta.kind || '').toLowerCase() === 'video';
            if (mySeq !== detailOpenSeq) return;
            buildDetailPanel(panel, {
              title: opts.title || 'Grok reference',
              uuid: u,
              thumb,
              thumbs: opts.thumbs || null,
              kind: meta.kind || (opts.isVideo ? 'Video' : ''),
              ext: meta.ext || opts.ext || '',
              created: meta.created || opts.created || '',
              duration: opts.duration || '',
              genDuration: meta.genDuration || opts.genDuration || '',
              isExtension: !!(meta.isExtension || opts.isExtension),
              isMaster: !!opts.isMaster,
              isVideo,
              prompt,
              parentChain: parentChainCache.get(u) || []
            });
            panel.classList.add('open');
            let realDur = opts.duration || '';
            const durP =
              isVideo && !realDur
                ? probeRealVideoDuration(u, asset)
                    .then((secs) => {
                      if (secs != null) realDur = formatDuration(secs);
                      return realDur;
                    })
                    .catch(() => '')
                : Promise.resolve(realDur);
            let chain = [];
            try {
              chain = (await chainP) || [];
              if (!chain.length) chain = await collectParentChain(u);
              if (chain.length && chain[0].uuid === u && thumb) chain[0].thumb = thumb;
              if (chain.length && chain[0].uuid === u && prompt) chain[0].prompt = prompt;
              if (chain.length && chain[0].uuid === u) {
                if (meta.genDuration) chain[0].genDuration = meta.genDuration;
                if (meta.isExtension) chain[0].isExtension = true;
                if (meta.kind) chain[0].kind = meta.kind;
                if (meta.ext) chain[0].ext = meta.ext;
              }
            } catch {
              chain = [
                {
                  uuid: u,
                  thumb: thumb || null,
                  kind: meta.kind,
                  ext: meta.ext,
                  created: meta.created,
                  prompt,
                  duration: realDur,
                  genDuration: meta.genDuration || '',
                  isExtension: !!meta.isExtension
                }
              ];
            }
            durP
              .then((d) => {
                if (d && chain.length && chain[0].uuid === u) chain[0].duration = d;
              })
              .catch(() => {});
            async function ensureNodeDuration(node) {
              if (!node) return '';
              if (node.duration) return node.duration;
              const isNodeVid = String(node.kind || '').toLowerCase() === 'video';
              if (!isNodeVid) return '';
              try {
                let nodeAsset = null;
                try {
                  nodeAsset = await fetchGrokAssetMeta(node.uuid);
                } catch {}
                if (nodeAsset) {
                  const m = extractMetaFromAsset(nodeAsset, node.uuid);
                  if (m.kind) node.kind = m.kind;
                  if (m.ext) node.ext = m.ext;
                  if (m.genDuration && !node.genDuration) node.genDuration = m.genDuration;
                  if (m.isExtension) node.isExtension = true;
                }
                const secs = await probeRealVideoDuration(node.uuid, nodeAsset);
                if (secs != null) {
                  node.duration = formatDuration(secs);
                  return node.duration;
                }
              } catch {}
              return node.duration || '';
            }
            const rebuildForUuid = async (selUuid) => {
              const node = chain.find((n) => n.uuid === selUuid) || chain[0];
              if (!node) return;
              const prevSelected = panelSelectedUuid;
              panelSelectedUuid = selUuid;
              lastDetailUuid = selUuid;
              if (selUuid !== prevSelected) {
                panelExpandedMultUuid = null;
                panelMultThumbs = new Map();
                panelMultGenUuid = null;
              }
              const isNodeVid = String(node.kind || '').toLowerCase() === 'video';
              const paint = (dur) => {
                if (panelSelectedUuid !== selUuid) return;
                buildDetailPanel(panel, {
                  title: opts.title || 'Grok reference',
                  uuid: node.uuid,
                  thumb: node.thumb || null,
                  kind: node.kind || '',
                  ext: node.ext || '',
                  created: node.created || '',
                  duration: dur || node.duration || '',
                  genDuration: node.genDuration || '',
                  isExtension: !!node.isExtension,
                  isVideo: isNodeVid || String(node.kind || '').toLowerCase() === 'video',
                  prompt: node.prompt || '',
                  parentChain: chain,
                  onSelectParent: rebuildForUuid,
                  onRebuild: () => rebuildForUuid(panelSelectedUuid)
                });
              };
              paint(node.duration || '');
              if (isNodeVid && !node.duration) {
                const dur = await ensureNodeDuration(node);
                if (dur) paint(dur);
              }
            };
            buildDetailPanel(panel, {
              title: opts.title || 'Grok reference',
              uuid: u,
              thumb: thumb || null,
              thumbs: opts.thumbs || null,
              kind: meta.kind || opts.kind || '',
              ext: meta.ext || opts.ext || '',
              created: meta.created || opts.created || '',
              duration: realDur,
              genDuration: meta.genDuration || opts.genDuration || '',
              isExtension: meta.isExtension || !!opts.isExtension,
              isMaster: !!opts.isMaster,
              isVideo,
              prompt,
              parentChain: chain,
              onSelectParent: rebuildForUuid,
              onRebuild: () => rebuildForUuid(panelSelectedUuid)
            });
            requestAnimationFrame(() => positionDetailPanel(anchorEl));
          }
          document.addEventListener(
            'click',
            (e) => {
              const panel = document.getElementById('gi-detail-panel');
              if (!panel || !panel.classList.contains('open')) return;
              const tgt = e.target;
              if (panel.contains(tgt)) return;
              try {
                if (
                  tgt &&
                  tgt.closest &&
                  (tgt.closest('.grok-batch-thumb') ||
                    tgt.closest('.grok-batch-thumbs') ||
                    tgt.closest('.grok-thumbs-below') ||
                    tgt.closest('#gi-media-info') ||
                    tgt.closest('.dp-parent-thumb'))
                )
                  return;
              } catch (_) {}
              hideDetailPanel();
              detailFixedPos = null;
            },
            true
          );
          document.addEventListener(
            'keydown',
            (e) => {
              if (e.key !== 'F4' && e.code !== 'F4') return;
              const t = e.target;
              if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return;
              if (e.ctrlKey || e.altKey || e.metaKey || e.shiftKey) return;
              e.preventDefault();
              e.stopPropagation();
              iconsVisible = !iconsVisible;
              document.querySelectorAll('.grok-batch-thumbs, .grok-thumbs-below').forEach((c) => {
                c.classList.toggle('hidden', !iconsVisible);
              });
            },
            true
          );
          const thumbPrefetched = new Set();
          const chainWarmed = new Set();
          function thumbTooltip(uuid, created) {
            return `Click for details\n${uuid}` + (created ? `\nCreated: ${created}` : '');
          }
          function prefetchThumbInfo(item, uuid) {
            const key = String(uuid || '').toLowerCase();
            if (!key) return;
            const paint = () => {
              try {
                const h = headerCache.get(key);
                if (h && h.created) item.title = thumbTooltip(key, h.created);
              } catch {}
            };
            if (headerCache.has(key)) {
              paint();
              return;
            }
            if (thumbPrefetched.has(key)) {
              const pending = assetMetaInflight.get(key);
              if (pending) pending.then(paint).catch(() => {});
              return;
            }
            thumbPrefetched.add(key);
            fetchAssetMetaQuick(key)
              .then((a) => {
                if (a) {
                  try {
                    storeHeaderFromAsset(key, a);
                  } catch {}
                }
                paint();
              })
              .catch(() => {});
          }
          const thumbIO =
            typeof IntersectionObserver === 'function'
              ? new IntersectionObserver(
                  (entries) => {
                    for (const en of entries) {
                      if (!en.isIntersecting) continue;
                      const el = en.target;
                      thumbIO.unobserve(el);
                      const u = el.dataset && (el.dataset.giUuid || el.dataset.uuid);
                      if (u) prefetchThumbInfo(el, u);
                    }
                  },
                  { rootMargin: '600px 0px' }
                )
              : null;
          function warmChain(uuid) {
            const key = String(uuid || '').toLowerCase();
            if (!key || chainWarmed.has(key)) return;
            chainWarmed.add(key);
            try {
              collectParentChain(key).catch(() => {
                chainWarmed.delete(key);
              });
            } catch {}
          }
          function wireThumbInfo(item, uuid) {
            const key = String(uuid || '').toLowerCase();
            if (!item || !key) return;
            try {
              const hc = headerCache.get(key);
              item.title = thumbTooltip(key, (hc && hc.created) || '');
            } catch {}
            try {
              item.dataset.giUuid = key;
            } catch {}
            if (thumbIO) {
              try {
                thumbIO.observe(item);
              } catch {
                prefetchThumbInfo(item, key);
              }
            } else prefetchThumbInfo(item, key);
            item.addEventListener('pointerenter', () => warmChain(key), { passive: true });
            item.addEventListener('touchstart', () => warmChain(key), { passive: true });
          }
          function createThumbItem(uuid, opts = {}) {
            const {
              thumb = null,
              missingThumb = false,
              isVideo = false,
              conf = '',
              isExtension = false,
              kind = ''
            } = opts;
            const item = document.createElement('div');
            item.className =
              'grok-batch-thumb' + (thumb ? '' : missingThumb ? ' placeholder missing-thumb' : ' placeholder');
            item.title = `Click for details\n${uuid}`;
            wireThumbInfo(item, uuid);
            if (thumb) {
              const img = document.createElement('img');
              img.loading = 'lazy';
              img.alt = '';
              applyThumbSrc(img, thumb, uuid);
              item.appendChild(img);
            } else if (missingThumb) {
              const span = document.createElement('span');
              span.className = 'ph-missing';
              span.textContent = 'No preview';
              item.appendChild(span);
            } else {
              const icon = document.createElement('span');
              icon.className = 'ph-icon';
              icon.textContent = '🔍';
              item.appendChild(icon);
              if (conf) {
                const label = document.createElement('span');
                label.className = 'ph-label';
                label.textContent = conf === 'high' ? 'Grok' : 'UUID';
                item.appendChild(label);
              }
            }
            const effectiveKind = kind || (isVideo ? 'Video' : 'Image');
            appendMediaTypeTag(item, effectiveKind, !!isExtension);
            item.addEventListener('click', (e) => {
              e.preventDefault();
              e.stopPropagation();
              e.stopImmediatePropagation();
              const liveThumb =
                (item.querySelector('img') && item.querySelector('img').src) || thumb || MAKE_THUMB_LINK(uuid);
              showDetailPanel(item, uuid, {
                thumb: liveThumb,
                isVideo,
                isExtension: !!isExtension,
                kind: effectiveKind
              });
            });
            return item;
          }
          if (isGrok) {
            let currentUuid = null;
            function getPostUuidFromUrl() {
              const m = location.pathname.match(
                /^\/imagine\/post\/([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})/i
              );
              return m ? m[1].toLowerCase() : null;
            }
            function isScriptUI(el) {
              if (!el || el.nodeType !== 1) return false;
              return !!(
                el.closest && el.closest('#gi-detail-panel, #gi-media-info, .grok-batch-thumbs, .grok-thumbs-below')
              );
            }
            function findMainMedia() {
              const candidates = [];
              document.querySelectorAll('video, img').forEach((el) => {
                if (!el.isConnected) return;
                if (isScriptUI(el)) return;
                if (el.closest && el.closest('#gi-media-info')) return;
                const r = el.getBoundingClientRect();
                const area = r.width * r.height;
                if (r.width < 80 || r.height < 80) return;
                if (area < 10000) return;
                const cx = r.left + r.width / 2;
                const cy = r.top + r.height / 2;
                const dist = Math.hypot(cx - window.innerWidth / 2, cy - window.innerHeight / 2);
                candidates.push({ el, area, r, dist });
              });
              if (!candidates.length) return null;
              candidates.sort((a, b) => b.area - a.area || a.dist - b.dist);
              return candidates[0];
            }
            function ensureBtn() {
              let btn = document.getElementById('gi-media-info');
              if (btn) return btn;
              btn = document.createElement('button');
              btn.id = 'gi-media-info';
              btn.type = 'button';
              btn.title = 'Grok Inferno — media info';
              btn.setAttribute('aria-label', 'Open Grok media details');
              btn.textContent = 'media info';
              btn.addEventListener(
                'click',
                (e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  e.stopImmediatePropagation();
                  const u = currentUuid || getPostUuidFromUrl();
                  if (u) {
                    const br = btn.getBoundingClientRect();
                    const pw = Math.min(340, window.innerWidth - 16);
                    const ph = Math.min(640, window.innerHeight - 16);
                    const winW = window.innerWidth,
                      winH = window.innerHeight;
                    let left = Math.round(br.left + br.width / 2 - pw / 2);
                    if (left < 8) left = 8;
                    if (left + pw > winW - 8) left = Math.max(8, winW - pw - 8);
                    let top = Math.round(br.bottom + 8);
                    if (top + ph > winH - 8) {
                      top = Math.max(8, Math.round(br.top - ph - 8));
                    }
                    if (top < 8) top = 8;
                    detailFixedPos = { left, top };
                    showDetailPanel(btn, u, { title: 'This media' });
                  }
                },
                true
              );
              btn.addEventListener(
                'pointerdown',
                (e) => {
                  e.stopPropagation();
                },
                true
              );
              btn.addEventListener(
                'mousedown',
                (e) => {
                  e.stopPropagation();
                },
                true
              );
              document.documentElement.appendChild(btn);
              return btn;
            }
            function positionBtn(rect) {
              const btn = ensureBtn();
              if (!rect) {
                btn.classList.remove('gi-visible');
                return;
              }
              const pad = 6;
              btn.classList.add('gi-visible');
              const bw = btn.offsetWidth || 80;
              const bh = btn.offsetHeight || 26;
              let left = Math.round(rect.left + rect.width / 2 - bw / 2);
              let top = Math.round(rect.top - bh - pad);
              if (top < 4) {
                top = Math.round(rect.top + pad);
              }
              left = Math.max(4, Math.min(window.innerWidth - bw - 4, left));
              top = Math.max(4, Math.min(window.innerHeight - bh - 4, top));
              btn.style.left = left + 'px';
              btn.style.top = top + 'px';
              btn.style.right = 'auto';
              btn.style.bottom = 'auto';
            }
            let prefetchedPostUuid = null;
            function tick() {
              const uuid = getPostUuidFromUrl();
              currentUuid = uuid;
              if (uuid && uuid !== prefetchedPostUuid) {
                prefetchedPostUuid = uuid;
                try {
                  fetchAssetMetaQuick(uuid).catch(() => {});
                } catch {}
                setTimeout(() => {
                  try {
                    warmChain(uuid);
                  } catch {}
                }, 120);
              }
              if (!uuid) {
                const btn = document.getElementById('gi-media-info');
                if (btn) btn.classList.remove('gi-visible');
                return;
              }
              const media = findMainMedia();
              if (!media) {
                const btn = document.getElementById('gi-media-info');
                if (btn) btn.classList.remove('gi-visible');
                return;
              }
              positionBtn(media.r);
            }
            function startGrok() {
              ensureBtn();
              tick();
              let tickRaf = 0;
              const tickSoon = () => {
                if (!tickRaf)
                  tickRaf = requestAnimationFrame(() => {
                    tickRaf = 0;
                    tick();
                  });
              };
              window.addEventListener('scroll', tickSoon, { passive: true });
              window.addEventListener('resize', tickSoon);
              if (window.visualViewport) {
                window.visualViewport.addEventListener('resize', tickSoon);
                window.visualViewport.addEventListener('scroll', tickSoon);
              }
              const obs = new MutationObserver(() => {
                clearTimeout(window.__giGrokTick);
                window.__giGrokTick = setTimeout(tick, 80);
              });
              obs.observe(document.body, {
                childList: true,
                subtree: true,
                attributes: true,
                attributeFilter: ['src', 'class', 'style']
              });
              const push = history.pushState;
              const replace = history.replaceState;
              history.pushState = function () {
                push.apply(this, arguments);
                setTimeout(tick, 200);
              };
              history.replaceState = function () {
                replace.apply(this, arguments);
                setTimeout(tick, 200);
              };
              window.addEventListener('popstate', () => {
                setTimeout(tick, 200);
              });
              let last = location.href;
              setInterval(() => {
                if (location.href !== last) {
                  last = location.href;
                  setTimeout(tick, 250);
                } else if (!document.hidden) {
                  tick();
                }
              }, 1000);
              setTimeout(tick, 200);
              setTimeout(tick, 600);
              setTimeout(tick, 1500);
              setTimeout(tick, 3000);
            }
            if (document.readyState === 'loading') {
              document.addEventListener('DOMContentLoaded', startGrok);
            } else {
              startGrok();
            }
            return;
          }
          if (isReddit) {
            const processed = new Set();
            let running = false;
            function isListing() {
              return /^\/r\/[^/]+\/?(?:hot|new|top|rising|controversial|best)?\/?$/.test(location.pathname);
            }
            function decodeEntities(s) {
              return String(s || '')
                .replace(/&amp;/g, '&')
                .replace(/&quot;/g, '"')
                .replace(/&#39;/g, "'")
                .replace(/&lt;/g, '<')
                .replace(/&gt;/g, '>')
                .replace(/\\\//g, '/')
                .replace(/\\u002[fF]/g, '/');
            }
            function expandEncodings(text) {
              const parts = [decodeEntities(text)];
              try {
                parts.push(decodeURIComponent(parts[0].replace(/\+/g, ' ')));
              } catch {}
              try {
                parts.push(decodeURIComponent(parts[parts.length - 1]));
              } catch {}
              return parts.join('\n');
            }
            function extractUUIDs(text) {
              const decoded = expandEncodings(text);
              const uuids = new Set();
              const patterns = [
                /(?:https?:\/\/)?(?:www\.)?grok\.com\/imagine\/post\/([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})/gi,
                /(?:https?:\/\/)?(?:www\.)?grok\.com\/post\/([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})/gi,
                /(?:https?:\/\/)?(?:www\.)?assets\.grok\.com\/[^\s"'<>]*?(?:post|imagine)\/([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})/gi,
                /out\.reddit\.com\/[^\s"'<>]*?grok\.com\/(?:imagine\/)?post\/([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})/gi
              ];
              patterns.forEach((re) => {
                let m;
                re.lastIndex = 0;
                while ((m = re.exec(decoded)) !== null) {
                  if (m[1] && UUID_RE.test(m[1])) uuids.add(m[1].toLowerCase());
                }
              });
              return [...uuids];
            }
            function Reddit_Thumbs(uuids) {
              if (!uuids.length) return null;
              const box = document.createElement('div');
              box.className = 'grok-batch-thumbs' + (iconsVisible ? '' : ' hidden');
              uuids.forEach((uuid) => {
                const u = String(uuid).toLowerCase();
                const item = document.createElement('div');
                item.className = 'grok-batch-thumb';
                item.dataset.uuid = u;
                item.title = `Click for details\n${u}`;
                wireThumbInfo(item, u);
                let thumbUrl = giKnownThumb(u) || MAKE_THUMB_LINK(u);
                let metaKind = 'Image';
                let metaIsExt = false;
                const img = document.createElement('img');
                img.loading = 'eager';
                img.decoding = 'async';
                try {
                  img.fetchPriority = 'high';
                } catch {}
                applyThumbSrc(img, thumbUrl, u);
                item.appendChild(img);
                item.addEventListener('click', (e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  e.stopImmediatePropagation();
                  showDetailPanel(item, u, {
                    thumb: thumbUrl || MAKE_THUMB_LINK(u),
                    isVideo: String(metaKind).toLowerCase() === 'video',
                    isExtension: metaIsExt,
                    kind: metaKind || ''
                  });
                });
                box.appendChild(item);
                checkImage(u)
                  .then((result) => {
                    if (!item.isConnected) return;
                    if (!result || !result.ok) {
                      item.remove();
                      return;
                    }
                    metaKind = result.kind || 'Image';
                    if (result.thumb) {
                      const same =
                        result.thumb === thumbUrl &&
                        img.getAttribute('src') === result.thumb &&
                        img.dataset.thumbFailed !== '1';
                      thumbUrl = result.thumb;
                      if (!same) applyThumbSrc(img, result.thumb, u);
                    } else if (result.missingThumb) {
                      item.className = 'grok-batch-thumb placeholder missing-thumb';
                      item.innerHTML = '';
                      const span = document.createElement('span');
                      span.className = 'ph-missing';
                      span.textContent = 'No preview';
                      item.appendChild(span);
                      thumbUrl = null;
                    }
                    appendMediaTypeTag(item, metaKind, metaIsExt);
                    fetchGrokAssetMeta(u)
                      .then((asset) => {
                        if (!asset || !item.isConnected) return;
                        const meta = extractMetaFromAsset(asset, u);
                        metaKind = meta.kind || metaKind;
                        metaIsExt = !!meta.isExtension;
                        const old = item.querySelector('.media-type-tag');
                        if (old) old.remove();
                        appendMediaTypeTag(item, metaKind, metaIsExt);
                      })
                      .catch(() => {});
                  })
                  .catch(() => {
                    try {
                      item.remove();
                    } catch {}
                  });
              });
              return box;
            }
            function insertThumbsNearPost(postEl, container) {
              if (!postEl || !container || !postEl.parentElement) return;
              const pid = container.dataset.for || '';
              if (pid) {
                postEl.parentElement
                  .querySelectorAll(`.grok-batch-thumbs[data-for="${pid}"]`)
                  .forEach((el) => el.remove());
              }
              postEl.querySelectorAll('.grok-batch-thumbs').forEach((el) => el.remove());
              container.style.margin = '8px 0 12px 0';
              container.style.paddingLeft = '8px';
              if (postEl.nextSibling) {
                postEl.parentElement.insertBefore(container, postEl.nextSibling);
              } else {
                postEl.parentElement.appendChild(container);
              }
            }
            function getPostElements() {
              const list = [
                ...document.querySelectorAll('shreddit-post, [data-testid="post-container"], article[id^="t3_"]')
              ];
              return list.length
                ? list
                : [...document.querySelectorAll('#siteTable .thing.link, .linklisting .thing.link')];
            }
            function getCommentsUrl(el) {
              const a = el.querySelector('a[slot="full-post-link"], a[href*="/comments/"], a[data-click-id="body"]');
              if (a?.href && /\/comments\//.test(a.href)) return a.href;
              const perm = el.getAttribute('permalink') || el.getAttribute('content-href');
              if (perm && /\/comments\//.test(perm)) {
                try {
                  return new URL(perm, location.origin).href;
                } catch {}
              }
              const oldA = el.querySelector('a.comments, a.bylink.comments');
              if (oldA) return oldA.href;
              const dataPerm = el.getAttribute('data-permalink');
              return dataPerm ? location.origin + dataPerm : null;
            }
            function getPostId(url) {
              try {
                const parts = new URL(url).pathname.split('/').filter(Boolean);
                const i = parts.indexOf('comments');
                return i !== -1 && parts[i + 1] ? parts[i + 1].toLowerCase() : url;
              } catch {
                return url;
              }
            }
            async function fetchCommentsText(commentsUrl) {
              const jsonUrl = commentsUrl.replace(/\/+$/, '') + '.json?limit=150&raw_json=1';
              try {
                const res = await fetch(jsonUrl, {
                  credentials: 'same-origin',
                  headers: { Accept: 'application/json' }
                });
                if (res.ok) return decodeEntities(await res.text());
              } catch {}
              try {
                const res = await fetch(commentsUrl, { credentials: 'same-origin', headers: { Accept: 'text/html' } });
                if (res.ok) return decodeEntities(await res.text());
              } catch {}
              return '';
            }
            async function processOne(el) {
              const commentsUrl = getCommentsUrl(el);
              if (!commentsUrl || !commentsUrl.includes('/comments/')) return;
              const id = getPostId(commentsUrl);
              if (processed.has(id)) return;
              processed.add(id);
              let surfaceText = '';
              try {
                surfaceText = el.outerHTML || '';
              } catch {}
              const surfaceUuids = extractUUIDs(surfaceText);
              let shown = new Set(surfaceUuids);
              if (surfaceUuids.length && el.isConnected) {
                const thumbs = Reddit_Thumbs(surfaceUuids);
                if (thumbs) {
                  thumbs.dataset.for = id;
                  insertThumbsNearPost(el, thumbs);
                }
              }
              const commentsText = await fetchCommentsText(commentsUrl);
              const commentUuids = extractUUIDs(commentsText).filter((u) => !shown.has(u));
              if (!commentUuids.length || !el.isConnected) return;
              if (!commentUuids.length) return;
              const existing = el.parentElement?.querySelector(`.grok-batch-thumbs[data-for="${id}"]`);
              const extra = Reddit_Thumbs(commentUuids);
              if (!extra || !el.isConnected) return;
              if (existing) {
                [...extra.children].forEach((child) => {
                  const u = child.dataset.uuid;
                  if (u && !existing.querySelector(`[data-uuid="${u}"]`)) existing.appendChild(child);
                });
              } else {
                extra.dataset.for = id;
                insertThumbsNearPost(el, extra);
              }
            }
            function scanAllParallel() {
              if (!isListing()) return;
              const posts = getPostElements();
              const tasks = [];
              for (const el of posts) {
                const url = getCommentsUrl(el);
                if (!url) continue;
                const id = getPostId(url);
                if (processed.has(id)) continue;
                if (el.parentElement?.querySelector(`.grok-batch-thumbs[data-for="${id}"]`)) continue;
                tasks.push(processOne(el));
              }
              if (tasks.length) Promise.allSettled(tasks);
            }
            function Reddit_Finder() {
              if (running) return;
              running = true;
              scanAllParallel();
              const obs = new MutationObserver(() => {
                if (document.hidden) return;
                clearTimeout(window.__grokBatchTimer);
                window.__grokBatchTimer = setTimeout(scanAllParallel, 120);
              });
              document.addEventListener('visibilitychange', () => {
                if (!document.hidden) setTimeout(scanAllParallel, 150);
              });
              obs.observe(document.body, { childList: true, subtree: true });
              let scrollT = null;
              window.addEventListener(
                'scroll',
                () => {
                  clearTimeout(scrollT);
                  scrollT = setTimeout(scanAllParallel, 100);
                },
                { passive: true }
              );
              let last = location.href;
              setInterval(() => {
                if (location.href !== last) {
                  last = location.href;
                  processed.clear();
                  hideDetailPanel();
                  detailFixedPos = null;
                  setTimeout(scanAllParallel, 300);
                  setTimeout(scanAllParallel, 1200);
                } else if (!document.hidden) {
                  scanAllParallel();
                }
              }, 1600);
              setTimeout(scanAllParallel, 300);
              setTimeout(scanAllParallel, 900);
              setTimeout(scanAllParallel, 2000);
            }
            if (document.readyState === 'loading') {
              document.addEventListener('DOMContentLoaded', Reddit_Finder);
            } else {
              Reddit_Finder();
            }
          }
          if (isX && isTopWindow) {
            const statusMap = new Map();
            let paintTimer = null;
            let painting = false;
            function addPair(statusId, uuid, isVideo) {
              if (!statusId || !uuid || !UUID_STRICT.test(uuid)) return false;
              const sid = String(statusId);
              const u = String(uuid).toLowerCase();
              let bag = statusMap.get(sid);
              if (!bag) {
                bag = new Map();
                statusMap.set(sid, bag);
              }
              if (bag.has(u)) {
                if (isVideo) bag.get(u).isVideo = true;
                return false;
              }
              bag.set(u, { uuid: u, isVideo: !!isVideo });
              try {
                if (typeof window.__giEarly === 'function') window.__giEarly(u, 'X');
              } catch (_) {}
              try {
                runXValidate(function () {
                  return checkImage(u).then(function (result) {
                    try {
                      if (result && result.ok && typeof window.__giOnValidated === 'function') {
                        window.__giOnValidated(u, result);
                      }
                    } catch (_) {}
                    return result;
                  });
                });
              } catch (_) {}
              return true;
            }
            const AUTHOR_RESERVED =
              /^(?:i|home|search|explore|notifications|messages|settings|compose|intent|hashtag|share)$/i;
            function noteAuthor(uuid, text, at, sid) {
              try {
                if (typeof window.__giOriginHint !== 'function') return;
                let user = '';
                const near = text.slice(Math.max(0, at - 3000), Math.min(text.length, at + 1500));
                const reSid = new RegExp(
                  '(?:x|twitter)\\.com\\\\?\\/([A-Za-z0-9_]{1,15})\\\\?\\/status\\\\?\\/' + sid + '(?!\\d)',
                  'i'
                );
                const bySid = near.match(reSid) || text.match(reSid);
                if (bySid && !AUTHOR_RESERVED.test(bySid[1])) user = bySid[1];
                if (!user) {
                  const before = text.slice(Math.max(0, at - 6000), at);
                  const reName = /"screen_name"\s*:\s*"([A-Za-z0-9_]{1,15})"/g;
                  let last = null;
                  let m;
                  while ((m = reName.exec(before)) !== null) last = m[1];
                  if (last) user = last;
                }
                if (!user) {
                  const el = document.querySelector('a[href*="/status/' + sid + '"]');
                  const m =
                    el &&
                    (el.getAttribute('href') || '').match(
                      /^(?:https?:\/\/(?:x|twitter)\.com)?\/([A-Za-z0-9_]{1,15})\/status\//
                    );
                  if (m && !AUTHOR_RESERVED.test(m[1])) user = m[1];
                }
                if (user) window.__giOriginHint(uuid, 'X', { user: user });
              } catch (_) {}
            }
            function ingestGrokText(text) {
              if (!text || typeof text !== 'string') return 0;
              if (text.length < 40) return 0;
              if (text.indexOf('grok_post_id') === -1 && text.indexOf('grok.com') === -1) return 0;
              let added = 0;
              const isVid = (win) =>
                /"type"\s*:\s*"video"/i.test(win) || /\/video\/\d+/i.test(win) || /amplify_video/i.test(win);
              if (text.indexOf('grok_post_id') !== -1) {
                const re = /"grok_post_id"\s*:\s*"([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})"/gi;
                let m;
                while ((m = re.exec(text)) !== null) {
                  const uuid = m[1].toLowerCase();
                  if (!UUID_STRICT.test(uuid)) continue;
                  const win = text.slice(Math.max(0, m.index - 500), Math.min(text.length, m.index + 500));
                  let sid = null;
                  const exp = win.match(/"expanded_url"\s*:\s*"[^"]*\/status\/(\d{5,30})/i);
                  if (exp) sid = exp[1];
                  if (!sid) {
                    const win2 = text.slice(Math.max(0, m.index - 2500), Math.min(text.length, m.index + 500));
                    const entry = win2.match(/"entry_id"\s*:\s*"tweet-(\d{5,30})"/);
                    if (entry) sid = entry[1];
                  }
                  if (!sid) {
                    const r0 = Math.max(0, m.index - 1200);
                    const r1 = Math.min(text.length, m.index + 800);
                    const slice = text.slice(r0, r1);
                    let best = null;
                    let bestDist = Infinity;
                    const reSid = /"(?:rest_id|id_str)"\s*:\s*"(\d{5,30})"/g;
                    let sm;
                    while ((sm = reSid.exec(slice)) !== null) {
                      const abs = r0 + sm.index;
                      const d = Math.abs(abs - m.index);
                      if (d < bestDist) {
                        bestDist = d;
                        best = sm[1];
                      }
                    }
                    if (best && bestDist <= 900) sid = best;
                  }
                  if (!sid) continue;
                  noteAuthor(uuid, text, m.index, sid);
                  if (addPair(sid, uuid, isVid(win))) added++;
                }
              }
              if (text.indexOf('grok.com') !== -1) {
                const reUrl =
                  /(?:https?:\/\/)?(?:www\.)?grok\.com\/(?:imagine\/)?post\/([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})/gi;
                let m;
                while ((m = reUrl.exec(text)) !== null) {
                  const uuid = m[1].toLowerCase();
                  if (!UUID_STRICT.test(uuid)) continue;
                  const win = text.slice(Math.max(0, m.index - 700), Math.min(text.length, m.index + 700));
                  const exp = win.match(/\/status\/(\d{5,30})/i);
                  if (!exp) continue;
                  noteAuthor(uuid, text, m.index, exp[1]);
                  if (addPair(exp[1], uuid, isVid(win))) added++;
                }
              }
              if (added) schedulePaint();
              return added;
            }
            const pw = typeof unsafeWindow !== 'undefined' && unsafeWindow ? unsafeWindow : window;
            pw.__giXOnBody = (body) => {
              try {
                ingestGrokText(body);
              } catch {}
            };
            const probeInflight = new Set();
            const probeDone = new Set();
            let probeActive = 0;
            const PROBE_MAX = 4;
            const PROBE_PER_TICK = 3;
            const PROBE_STORAGE_KEY = 'gi_td_url';
            let probeTickBusy = false;
            function getTweetDetailTemplate() {
              const pw =
                (typeof pageWindow !== 'undefined' && pageWindow) ||
                (typeof unsafeWindow !== 'undefined' && unsafeWindow) ||
                window;
              let tpl = pw.__giTweetDetailUrl || window.__giTweetDetailUrl || null;
              if (!tpl) {
                try {
                  tpl = sessionStorage.getItem(PROBE_STORAGE_KEY);
                } catch {}
              }
              if (tpl) {
                pw.__giTweetDetailUrl = tpl;
                window.__giTweetDetailUrl = tpl;
              }
              return tpl || null;
            }
            function buildTweetDetailUrl(statusId) {
              const tpl = getTweetDetailTemplate();
              if (!tpl || typeof tpl !== 'string') return null;
              try {
                let u = tpl;
                u = u.replace(
                  /(focalTweetId(?:%22|")\s*(?:%3A|:)\s*(?:%22|"))(\d{5,30})((?:%22|"))/i,
                  '$1' + statusId + '$3'
                );
                u = u.replace(/("focalTweetId"\s*:\s*")\d{5,30}(")/, '$1' + statusId + '$2');
                if (u === tpl) {
                  const idx = tpl.search(/focalTweetId/i);
                  if (idx !== -1) {
                    u = tpl.slice(0, idx) + tpl.slice(idx).replace(/\d{15,30}/, statusId);
                  }
                }
                return u !== tpl ? u : null;
              } catch {
                return null;
              }
            }
            async function probeStatusDetail(statusId) {
              const sid = String(statusId);
              if (!sid || probeInflight.has(sid) || probeDone.has(sid)) return;
              if (statusMap.has(sid) && statusMap.get(sid).size) {
                probeDone.add(sid);
                return;
              }
              const url = buildTweetDetailUrl(sid);
              if (!url) return;
              probeInflight.add(sid);
              probeActive++;
              try {
                const pw = typeof unsafeWindow !== 'undefined' && unsafeWindow ? unsafeWindow : window;
                const fetchFn = (pw.fetch || fetch).bind(pw);
                const res = await fetchFn(url, {
                  credentials: 'include',
                  headers: { Accept: 'application/json' }
                });
                const text = await res.text();
                if (text) {
                  if (text.indexOf('grok_post_id') !== -1 || text.indexOf('grok.com') !== -1) {
                    const added = ingestGrokText(text);
                    if (added) schedulePaint();
                  }
                  if (res.ok) probeDone.add(sid);
                }
              } catch (_) {
              } finally {
                probeInflight.delete(sid);
                probeActive--;
              }
            }
            function collectSearchStatusTargets() {
              const out = [];
              const seen = new Set();
              try {
                const vh = window.innerHeight || 800;
                const roots = document.querySelectorAll('article, [data-testid="tweet"]');
                const list = roots.length ? roots : null;
                if (list) {
                  for (let i = 0; i < list.length; i++) {
                    const card = list[i];
                    let r;
                    try {
                      r = card.getBoundingClientRect();
                    } catch {
                      continue;
                    }
                    if (r.bottom < 0 || r.top > vh) continue;
                    if (r.width < 40 || r.height < 40) continue;
                    const a = card.querySelector('a[href*="/status/"]');
                    if (!a) continue;
                    const href = a.getAttribute('href') || '';
                    const m = href.match(/\/status\/(\d{5,30})/);
                    if (!m || seen.has(m[1])) continue;
                    seen.add(m[1]);
                    const sid = m[1];
                    if (probeDone.has(sid) || probeInflight.has(sid)) continue;
                    if (statusMap.has(sid) && statusMap.get(sid).size) continue;
                    if (!card.querySelector('video, img[src*="pbs.twimg.com"], img[src*="amplify"], img[src*="media"]'))
                      continue;
                    out.push({ sid, top: r.top });
                  }
                } else {
                  const anchors = document.querySelectorAll('a[href*="/status/"]');
                  for (let i = 0; i < anchors.length && out.length < 12; i++) {
                    const a = anchors[i];
                    const href = a.getAttribute('href') || '';
                    if (/\/(analytics|photo\/\d+|video\/\d+)(\?|$)/.test(href)) continue;
                    const m = href.match(/\/status\/(\d{5,30})/);
                    if (!m || seen.has(m[1])) continue;
                    seen.add(m[1]);
                    if (probeDone.has(m[1]) || probeInflight.has(m[1])) continue;
                    if (statusMap.has(m[1]) && statusMap.get(m[1]).size) continue;
                    const card = findCard(a);
                    if (!card) continue;
                    let r;
                    try {
                      r = card.getBoundingClientRect();
                    } catch {
                      continue;
                    }
                    if (r.bottom < 0 || r.top > vh) continue;
                    if (!card.querySelector('video, img[src*="pbs.twimg.com"], img[src*="amplify"]')) continue;
                    out.push({ sid: m[1], top: r.top });
                  }
                }
              } catch {}
              out.sort((a, b) => Math.abs(a.top - 120) - Math.abs(b.top - 120));
              return out.slice(0, 10);
            }
            function scheduleSearchProbes() {
              if (probeTickBusy) return;
              if (typeof isSearchPage === 'function' && !isSearchPage()) return;
              if (!getTweetDetailTemplate()) return;
              const slots = Math.min(PROBE_MAX - probeActive, PROBE_PER_TICK);
              if (slots <= 0) return;
              probeTickBusy = true;
              try {
                const targets = collectSearchStatusTargets();
                for (let i = 0; i < targets.length && i < slots; i++) {
                  probeStatusDetail(targets[i].sid);
                }
              } finally {
                probeTickBusy = false;
              }
            }
            let lastHrefProbe = location.href;
            setInterval(() => {
              if (location.href === lastHrefProbe) return;
              lastHrefProbe = location.href;
              if (typeof isSearchPage === 'function' && isSearchPage()) {
                setTimeout(scheduleSearchProbes, 400);
                setTimeout(schedulePaint, 350);
              }
            }, 1000);
            function findActionBar(card) {
              const reply = card.querySelector('[data-engagement-action="reply"]');
              if (reply) {
                let row = reply.parentElement;
                for (let i = 0; i < 8 && row; i++) {
                  if (row.querySelector?.('[data-engagement-action="like"]')) return row;
                  row = row.parentElement;
                }
              }
              for (const g of card.querySelectorAll('[role="group"]')) {
                if (g.querySelector('[data-testid="reply"], [data-testid="like"]')) return g;
              }
              return null;
            }
            const MEDIA_BOX_SEL =
              '[data-testid="videoPlayer"], [data-testid="videoComponent"], [data-testid="tweetPhoto"], [data-testid="card.wrapper"], video';
            const MEDIA_SEED_SEL =
              '[data-testid="videoComponent"], [data-testid="videoPlayer"], [data-testid="tweetPhoto"], video, img[src*="pbs.twimg.com/media"], img[src*="pbs.twimg.com/amplify"], img[src*="ext_tw_video"], img[src*="tweet_video_thumb"]';
            const FURNITURE_SEL = 'time, [role="group"], [data-testid="tweetText"], [data-testid="User-Name"]';
            function isFlexRow(el) {
              try {
                const cs = getComputedStyle(el);
                return cs.display.indexOf('flex') !== -1 && cs.flexDirection.indexOf('row') === 0;
              } catch {
                return false;
              }
            }
            function inOverlay(el, card) {
              for (let n = el; n && n !== card && n.nodeType === 1; n = n.parentElement) {
                try {
                  if (n.matches(MEDIA_BOX_SEL)) return true;
                  const pos = getComputedStyle(n).position;
                  if (pos === 'absolute' || pos === 'fixed') return true;
                } catch {}
              }
              return false;
            }
            function hasForeign(parent, child, sel) {
              const list = parent.querySelectorAll(sel);
              for (let i = 0; i < list.length; i++) if (!child.contains(list[i])) return true;
              return false;
            }
            function isLabelRow(el) {
              if (!el || el.nodeType !== 1 || (el.classList && el.classList.contains('gi-x'))) return false;
              if (el.matches(FURNITURE_SEL) || el.querySelector(FURNITURE_SEL)) return false;
              if (el.matches(MEDIA_SEED_SEL) || el.querySelector(MEDIA_SEED_SEL)) return false;
              return (el.textContent || '').length < 200;
            }
            function placeAfterMediaBlock(card, wrap) {
              const bar = findActionBar(card);
              let seed = card.querySelector(MEDIA_SEED_SEL);
              if (!seed || (bar && (bar.contains(seed) || seed.contains(bar)))) return false;
              const quote = seed.closest('div[role="link"]');
              if (quote && quote !== card && card.contains(quote) && (!bar || !quote.contains(bar))) seed = quote;
              let block = seed;
              while (block.parentElement && block.parentElement !== card) {
                const p = block.parentElement;
                if ((bar && p.contains(bar)) || hasForeign(p, block, FURNITURE_SEL)) break;
                block = p;
              }
              let host = block.parentElement;
              while (host && card.contains(host) && host !== card && (isFlexRow(host) || inOverlay(host, card))) {
                block = host;
                host = host.parentElement;
              }
              if (!host || block === card || !card.contains(block) || inOverlay(host, card)) return false;
              let ref = block.nextElementSibling;
              while (ref && (ref === wrap || isLabelRow(ref))) ref = ref.nextElementSibling;
              if (wrap.parentElement === host && wrap.nextElementSibling === ref && wrap.previousElementSibling)
                return true;
              host.insertBefore(wrap, ref);
              return true;
            }
            function placeBeforeBar(card, wrap) {
              const bar = findActionBar(card);
              if (!bar || !bar.parentNode || inOverlay(bar.parentNode, card)) return false;
              if (wrap.nextElementSibling !== bar) bar.parentNode.insertBefore(wrap, bar);
              return true;
            }
            function placeWrap(card, wrap) {
              try {
                if (placeAfterMediaBlock(card, wrap)) return;
                if (placeBeforeBar(card, wrap)) return;
              } catch {}
              const aiLabel = [...card.querySelectorAll('span')].find((s) =>
                /Feito com IA|Made with AI/i.test(s.textContent || '')
              );
              if (aiLabel) {
                let row = aiLabel.parentElement;
                for (let i = 0; i < 4 && row; i++) {
                  if (row.parentNode && row.parentNode !== card && !inOverlay(row.parentNode, card)) {
                    row.parentNode.insertBefore(wrap, row.nextSibling);
                    return;
                  }
                  row = row.parentElement;
                }
              }
              card.appendChild(wrap);
            }
            const placedWraps = new Map();
            function reattachLost() {
              placedWraps.forEach((st, wrap) => {
                if (wrap.isConnected) return;
                if (!st.card.isConnected || !wrap.querySelector('[data-uuid]')) {
                  placedWraps.delete(wrap);
                  return;
                }
                const now = Date.now();
                st.hits = st.hits.filter((t) => now - t < 10000);
                if (st.hits.length >= 8) return;
                const other = st.card.querySelector('.grok-thumbs-below.gi-x');
                if (other && other !== wrap) {
                  placedWraps.delete(wrap);
                  return;
                }
                st.hits.push(now);
                placeWrap(st.card, wrap);
              });
            }
            let reattachQueued = false;
            new MutationObserver(() => {
              if (reattachQueued || !placedWraps.size) return;
              reattachQueued = true;
              requestAnimationFrame(() => {
                reattachQueued = false;
                reattachLost();
              });
            }).observe(document.documentElement, { childList: true, subtree: true });
            function ensureThumbWrap(card) {
              if (!card) return null;
              const all = card.querySelectorAll('.grok-thumbs-below.gi-x');
              let wrap = null;
              if (all.length) {
                wrap = [...all].find((b) => !inOverlay(b.parentElement, card)) || all[0];
                for (let i = 0; i < all.length; i++) {
                  if (all[i] === wrap) continue;
                  all[i].querySelectorAll('[data-uuid]').forEach((th) => {
                    const u = th.dataset.uuid;
                    if (u && !wrap.querySelector(`[data-uuid="${u}"]`)) wrap.appendChild(th);
                  });
                  try {
                    all[i].remove();
                  } catch {}
                }
              }
              if (!wrap) {
                placedWraps.forEach((st, w) => {
                  if (!wrap && st.card === card && !w.isConnected) wrap = w;
                });
              }
              if (!wrap) {
                wrap = document.createElement('div');
                wrap.className = 'grok-thumbs-below grok-batch-thumbs gi-x' + (iconsVisible ? '' : ' hidden');
                wrap.dataset.giBox = '1';
              }
              if (!wrap.isConnected || inOverlay(wrap.parentElement, card) || isFlexRow(wrap.parentElement)) {
                placeWrap(card, wrap);
              }
              try {
                card.dataset.giXBox = '1';
              } catch {}
              if (!placedWraps.has(wrap)) placedWraps.set(wrap, { card, hits: [] });
              return wrap;
            }
            function findCard(anchor) {
              if (!anchor) return null;
              let el = anchor;
              for (let i = 0; i < 18 && el; i++) {
                if (el.tagName === 'ARTICLE') return el;
                if (el.tagName === 'LI') return el.querySelector('article') || el;
                try {
                  const hasMedia = !!(
                    el.querySelector &&
                    el.querySelector(
                      'video, img[src*="pbs.twimg.com/media"], img[src*="amplify_video"], img[src*="ext_tw_video"], img[src*="pbs.twimg.com/amplify"]'
                    )
                  );
                  const hasEngage = !!(
                    el.querySelector &&
                    el.querySelector(
                      '[data-engagement-action="reply"], [data-engagement-action="like"], [data-testid="reply"]'
                    )
                  );
                  if (hasMedia && hasEngage) return el;
                  if (hasMedia && (el.innerText || '').length > 40 && el.querySelector('a[href*="/status/"]')) {
                    if (el.offsetHeight > 120) return el;
                  }
                } catch {}
                el = el.parentElement;
              }
              return anchor.closest && (anchor.closest('article') || anchor.closest('li'));
            }
            const uuidInflight = new Set();
            const X_VALIDATE_MAX = 10;
            let xValidateActive = 0;
            const xValidateQueue = [];
            function runXPreview(u, fn) {
              if (thumbCache.has(u) || thumbInflight.has(u)) {
                Promise.resolve()
                  .then(fn)
                  .catch(() => {});
                return;
              }
              runXValidate(fn, true);
            }
            function runXValidate(fn, priority) {
              const task = () => {
                xValidateActive++;
                Promise.resolve()
                  .then(fn)
                  .catch(() => {})
                  .finally(() => {
                    xValidateActive--;
                    if (xValidateQueue.length) {
                      const next = xValidateQueue.shift();
                      next();
                    }
                  });
              };
              if (xValidateActive < X_VALIDATE_MAX) task();
              else if (priority) xValidateQueue.unshift(task);
              else xValidateQueue.push(task);
            }
            function paintThumb(box, uuid, isVideo) {
              const u = String(uuid).toLowerCase();
              if (!box) return;
              if (box.querySelector(`[data-uuid="${u}"]`)) return;
              try {
                const root = box.closest('article') || box.parentElement || box;
                if (root && root.querySelector && root.querySelector(`[data-uuid="${u}"]`)) return;
              } catch {}
              if (thumbCache.has(u) && thumbCache.get(u) === null) return;
              const applyFaithfulTag = (el, kindHint, isVideoHint) => {
                if (!el) return;
                let kind = kindHint || (isVideoHint ? 'Video' : 'Image');
                let isExt = false;
                try {
                  const hdr = headerCache.get(u);
                  if (hdr) {
                    if (hdr.kind) kind = hdr.kind;
                    if (hdr.isExtension) isExt = true;
                  }
                } catch {}
                const old = el.querySelector('.media-type-tag');
                if (old) old.remove();
                appendMediaTypeTag(el, kind, isExt);
                fetchGrokAssetMeta(u)
                  .then((asset) => {
                    if (!asset || !el.isConnected) return;
                    try {
                      const meta = extractMetaFromAsset(asset, u);
                      const k = meta.kind || kind;
                      const ext = !!meta.isExtension;
                      const tag = el.querySelector('.media-type-tag');
                      if (tag) tag.remove();
                      appendMediaTypeTag(el, k, ext);
                      const cur = thumbCache.get(u);
                      if (cur && cur.ok) {
                        cur.kind = k;
                        cur.isExtension = ext;
                      }
                    } catch {}
                  })
                  .catch(() => {});
              };
              if (thumbCache.has(u) && thumbCache.get(u) && thumbCache.get(u).ok) {
                const cached = thumbCache.get(u);
                try {
                  if (typeof window.__giOnValidated === 'function') window.__giOnValidated(u, cached);
                } catch (_) {}
                const kind = cached.kind || (isVideo ? 'Video' : 'Image');
                const el = createThumbItem(u, {
                  thumb: cached.thumb || null,
                  missingThumb: !!cached.missingThumb,
                  isVideo: isVideo || String(kind).toLowerCase() === 'video',
                  kind,
                  isExtension: !!cached.isExtension
                });
                el.dataset.uuid = u;
                box.appendChild(el);
                applyFaithfulTag(el, kind, isVideo);
                return;
              }
              if (uuidInflight.has(u)) return;
              uuidInflight.add(u);
              runXPreview(u, () =>
                checkImage(u)
                  .then((result) => {
                    uuidInflight.delete(u);
                    if (!box.isConnected) return;
                    if (!result || !result.ok) return;
                    if (box.querySelector(`[data-uuid="${u}"]`)) return;
                    try {
                      const root = box.closest('article') || box.parentElement || box;
                      if (root && root.querySelector(`[data-uuid="${u}"]`)) return;
                    } catch {}
                    let kind = result.kind || '';
                    let isExt = !!result.isExtension;
                    try {
                      const hdr = headerCache.get(u);
                      if (hdr) {
                        if (hdr.kind) kind = hdr.kind;
                        if (hdr.isExtension) isExt = true;
                      }
                    } catch {}
                    if (!kind && isVideo) kind = 'Video';
                    if (!kind) kind = 'Image';
                    const el = createThumbItem(u, {
                      thumb: result.thumb || null,
                      missingThumb: !!result.missingThumb,
                      isVideo: String(kind).toLowerCase() === 'video' || !!isVideo,
                      kind,
                      isExtension: isExt
                    });
                    el.dataset.uuid = u;
                    box.appendChild(el);
                    applyFaithfulTag(el, kind, isVideo);
                  })
                  .catch(() => {
                    uuidInflight.delete(u);
                  })
              );
            }
            let xPaintDirty = false;
            document.addEventListener('visibilitychange', () => {
              if (!document.hidden && xPaintDirty) {
                xPaintDirty = false;
                paintAll();
              }
            });
            function paintAll() {
              if (document.hidden) {
                xPaintDirty = true;
                return;
              }
              if (painting || !statusMap.size) return;
              painting = true;
              try {
                try {
                  document.querySelectorAll('.grok-thumbs-below.gi-x').forEach((box) => {
                    const host = box.closest('article') || box.parentElement;
                    if (!host) return;
                    const boxes = host.querySelectorAll('.grok-thumbs-below.gi-x');
                    if (boxes.length <= 1) return;
                    const keep = [...boxes].find((b) => !inOverlay(b.parentElement, host)) || boxes[0];
                    for (let i = 0; i < boxes.length; i++) {
                      if (boxes[i] === keep) continue;
                      boxes[i].querySelectorAll('[data-uuid]').forEach((th) => {
                        const u = th.dataset.uuid;
                        if (u && !keep.querySelector(`[data-uuid="${u}"]`)) keep.appendChild(th);
                      });
                      try {
                        boxes[i].remove();
                      } catch {}
                    }
                  });
                } catch {}
                const anchors = document.querySelectorAll('a[href*="/status/"], [data-href*="/status/"]');
                const seen = new WeakSet();
                for (let i = 0; i < anchors.length; i++) {
                  const a = anchors[i];
                  const href = a.getAttribute('href') || a.getAttribute('data-href') || '';
                  if (!href || href.indexOf('/status/') === -1) continue;
                  if (/\/(analytics|photo\/\d+|video\/\d+)(\?|$)/.test(href)) continue;
                  const m = href.match(/\/status\/(\d{5,30})/);
                  if (!m) continue;
                  const sid = m[1];
                  const bag = statusMap.get(sid);
                  if (!bag || !bag.size) continue;
                  const card = findCard(a);
                  if (!card || seen.has(card)) continue;
                  seen.add(card);
                  let missing = false;
                  for (const meta of bag.values()) {
                    if (!card.querySelector(`[data-uuid="${meta.uuid}"]`)) {
                      missing = true;
                      break;
                    }
                  }
                  if (!missing) continue;
                  const box = ensureThumbWrap(card);
                  if (!box) continue;
                  for (const meta of bag.values()) {
                    paintThumb(box, meta.uuid, meta.isVideo);
                  }
                }
              } catch (e) {
                console.warn('[Grok Inferno X] paint', e);
              }
              painting = false;
            }
            function isSearchPage() {
              try {
                return /\/search/i.test(location.pathname) || /[?&]q=/i.test(location.search);
              } catch {
                return false;
              }
            }
            function schedulePaint() {
              if (paintTimer) return;
              let delay = 350;
              try {
                if (isSearchPage()) delay = 160;
                else if (/\/status\/\d+/i.test(location.pathname)) delay = 120;
              } catch {}
              paintTimer = setTimeout(() => {
                paintTimer = null;
                paintAll();
              }, delay);
            }
            function scanSearchDomForGrok() {
              if (!isSearchPage()) return;
              try {
                const anchors = document.querySelectorAll('a[href*="/status/"]');
                const seen = new WeakSet();
                for (let i = 0; i < anchors.length; i++) {
                  const a = anchors[i];
                  const href = a.getAttribute('href') || a.getAttribute('data-href') || '';
                  if (!href || href.indexOf('/status/') === -1) continue;
                  if (/\/(analytics|photo\/\d+|video\/\d+)(\?|$)/.test(href)) continue;
                  const sm = href.match(/\/status\/(\d{5,30})/);
                  if (!sm) continue;
                  const card = findCard(a);
                  if (!card || seen.has(card)) continue;
                  seen.add(card);
                  card.querySelectorAll('a[href*="grok.com"]').forEach((g) => {
                    const h = g.href || g.getAttribute('href') || '';
                    if (!/grok\.com\/(?:imagine\/)?post\//i.test(h)) return;
                    const um = h.match(/\/post\/([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})/i);
                    if (!um || !UUID_STRICT.test(um[1])) return;
                    if (addPair(sm[1], um[1], !!card.querySelector('video'))) schedulePaint();
                  });
                }
              } catch (e) {
                console.warn('[Grok Inferno X] search DOM', e);
              }
            }
            const obsRoot = document.querySelector('main') || document.documentElement;
            new MutationObserver(() => {
              if (document.hidden) {
                xPaintDirty = true;
                return;
              }
              schedulePaint();
              if (isSearchPage()) {
                clearTimeout(window.__giXSearchDomT);
                window.__giXSearchDomT = setTimeout(() => {
                  scanSearchDomForGrok();
                  scheduleSearchProbes();
                }, 450);
              }
            }).observe(obsRoot, {
              childList: true,
              subtree: true
            });
            let scrollT = null;
            window.addEventListener(
              'scroll',
              () => {
                if (scrollT) return;
                scrollT = setTimeout(() => {
                  scrollT = null;
                  paintAll();
                  if (isSearchPage()) {
                    scanSearchDomForGrok();
                    scheduleSearchProbes();
                  }
                }, 200);
              },
              { passive: true }
            );
            setInterval(() => {
              if (document.hidden) return;
              if (statusMap.size) paintAll();
              if (isSearchPage()) scanSearchDomForGrok();
            }, 4000);
            setTimeout(paintAll, 600);
            setTimeout(() => {
              if (isSearchPage()) scanSearchDomForGrok();
            }, 1200);
            setInterval(() => {
              if (!document.hidden && isSearchPage()) scheduleSearchProbes();
            }, 1400);
            setTimeout(() => {
              if (isSearchPage()) scheduleSearchProbes();
            }, 900);
            setTimeout(() => {
              if (isSearchPage()) scheduleSearchProbes();
            }, 2500);
          }
          if (isDiscord && isTopWindow) {
            try {
              const DC_UUID_G = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/gi;
              const DC_MARKER_G = /titlex\$([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})calgfsha256/gi;
              const DC_PROBE_BYTES = 2048;
              const DC_VIDEO_EXT = /\.(?:mp4|webm|mov|m4v|mkv)$/i;
              const DC_IMAGE_EXT = /\.(?:jpe?g|png|webp|gif|avif|heic)$/i;
              function dcLastUuid(s) {
                if (!s) return null;
                const all = String(s).match(DC_UUID_G);
                return all && all.length ? all[all.length - 1].toLowerCase() : null;
              }
              function dcIsMessageClass(className) {
                const toks = String(className || '').split(/\s+/);
                for (const t of toks) if (/^message(?:[_-][A-Za-z0-9_-]+)?$/.test(t)) return true;
                return false;
              }
              function dcGrokLinkUuid(href, base) {
                try {
                  const p = new URL(href, base || 'https://discord.com/');
                  const h = p.hostname.toLowerCase();
                  if (h !== 'grok.com' && !h.endsWith('.grok.com')) return null;
                  if (p.protocol !== 'https:' && p.protocol !== 'http:') return null;
                  let s = p.pathname;
                  try {
                    s = decodeURIComponent(s);
                  } catch (_) {}
                  return dcLastUuid(s);
                } catch (_) {
                  return null;
                }
              }
              function dcMediaInfo(url, base) {
                try {
                  const p = new URL(url, base || 'https://discord.com/');
                  const h = p.hostname.toLowerCase();
                  if (h !== 'cdn.discordapp.com' && h !== 'media.discordapp.net') return null;
                  if (!/^\/(?:ephemeral-)?attachments\/[^/]+\/[^/]+\/[^/]+$/i.test(p.pathname)) return null;
                  let path = p.pathname;
                  try {
                    path = decodeURIComponent(path);
                  } catch (_) {}
                  const file = path.slice(path.lastIndexOf('/') + 1);
                  const q = new URLSearchParams();
                  for (const k of ['ex', 'is', 'hm']) {
                    const v = p.searchParams.get(k);
                    if (v) q.set(k, v);
                  }
                  const qs = q.toString();
                  return {
                    key: p.pathname,
                    fetchUrl: 'https://cdn.discordapp.com' + p.pathname + (qs ? '?' + qs + '&' : ''),
                    signed: q.has('hm'),
                    isVideo: DC_VIDEO_EXT.test(file),
                    isImage: DC_IMAGE_EXT.test(file),
                    nameUuid: dcLastUuid(file),
                    file
                  };
                } catch (_) {
                  return null;
                }
              }
              function dcMarkerUuids(text) {
                const out = [];
                if (!text) return out;
                const s = String(text);
                if (s.indexOf('titlex$') === -1) return out;
                let m;
                DC_MARKER_G.lastIndex = 0;
                while ((m = DC_MARKER_G.exec(s)) !== null) {
                  const u = m[1].toLowerCase();
                  if (!out.includes(u)) out.push(u);
                }
                return out;
              }
              function dcPickMarker(text) {
                const all = dcMarkerUuids(text);
                return all.length ? all[all.length - 1] : null;
              }
              function dcLatin1(buf, max) {
                const a = buf instanceof Uint8Array ? buf : new Uint8Array(buf || 0);
                const n = Math.min(a.length, max || DC_PROBE_BYTES);
                let s = '';
                for (let i = 0; i < n; i += 1024)
                  s += String.fromCharCode.apply(null, a.subarray(i, Math.min(n, i + 1024)));
                return s;
              }
              function dcProxyPreview(info) {
                if (!info || !info.key) return null;
                const q = (info.fetchUrl.split('?')[1] || '').replace(/&$/, '');
                return 'https://media.discordapp.net' + info.key + '?' + (q ? q + '&' : '') + 'format=webp&width=320';
              }
              function dcIsDiscordPreviewSrc(src) {
                return (
                  /^https:\/\/(?:[a-z0-9-]+\.)*discordapp\.(?:net|com)\//i.test(String(src || '')) &&
                  !/\/(?:avatars|emojis|stickers|assets|avatar-decoration-presets|media\/v1\/collectibles-shop|role-icons|guild-tag-badges|clan-badges)\//i.test(
                    String(src)
                  )
                );
              }
              function dcKindOf(info, contentType) {
                if (info && info.isVideo) return 'Video';
                if (info && info.isImage) return 'Image';
                const ct = String(contentType || '').toLowerCase();
                if (ct.startsWith('video/')) return 'Video';
                if (ct.startsWith('image/')) return 'Image';
                return '';
              }
              const dwarn = (...a) => {
                try {
                  console.warn('[Grok Inferno Discord]', ...a);
                } catch (_) {}
              };
              const discordIgnored = new Map();
              const DISCORD_RETRY_MS = 10 * 60 * 1000;
              function isDiscordIgnored(u) {
                const exp = discordIgnored.get(u);
                if (exp === undefined) return false;
                if (exp > Date.now()) return true;
                discordIgnored.delete(u);
                return false;
              }
              const msgUuidMap = new WeakMap();
              function dcPaintPreview(img, url, uuid, fallbackUrl) {
                if (!img || !url) return false;
                img.dataset.giPreview = '1';
                img.dataset.thumbFailed = '';
                img.decoding = 'async';
                img.onerror = () => {
                  img.onerror = null;
                  img.dataset.giPreview = '';
                  applyThumbSrc(img, fallbackUrl || MAKE_THUMB_LINK(uuid), uuid);
                };
                img.src = url;
                return true;
              }
              function noteAssetOwner(u) {
                try {
                  const a = assetCache.get(u);
                  const owner = a && (a.ownerUserId || a.owner_user_id);
                  if (owner) discordIgnored.set(String(owner).toLowerCase(), Infinity);
                } catch {}
              }
              function isDeletedAsset(a) {
                if (!a || typeof a !== 'object') return false;
                if (a.isDeleted === true || a.deleted === true || a.is_deleted === true || a.isRemoved === true)
                  return true;
                if (a.deleteTime || a.deletedAt || a.deleted_at) return true;
                if (a.auxKeys && String(a.auxKeys.moderated).toLowerCase() === 'true') return true;
                return /delet|remov|moderat|blocked/i.test(String(a.status || a.state || ''));
              }
              const discordConfirm = new Map();
              const DISCORD_UNKNOWN_RETRY_MS = 60 * 1000;
              function probeCdnMedia(url) {
                return new Promise((resolve) => {
                  GM_xmlhttpRequest({
                    method: 'GET',
                    url,
                    headers: { Range: 'bytes=0-1023' },
                    responseType: 'arraybuffer',
                    timeout: 6000,
                    onload(res) {
                      const st = res.status;
                      if (st === 200 || st === 206) {
                        const type = gmHeader(res, 'content-type');
                        const size = res.response && res.response.byteLength;
                        resolve(
                          (!type || /^(image|video)\//.test(type) || type.indexOf('octet-stream') !== -1) && size > 64
                            ? 'ok'
                            : 'miss'
                        );
                      } else if (st === 429 || st >= 500 || !st) resolve('unknown');
                      else if (st === 403) {
                        let v = null;
                        try {
                          const AA = (typeof self !== 'undefined' && self.GrokAssetAnswers) || null;
                          if (AA && AA.mediaNeedsText(url)) {
                            const buf = res.response;
                            const txt =
                              buf && buf.byteLength ? new TextDecoder().decode(new Uint8Array(buf).slice(0, 4096)) : '';
                            v = AA.classifyMedia(url, st, txt);
                          }
                        } catch {}
                        resolve(v && v.kind === 'image-offline' ? 'miss' : 'unknown');
                      } else resolve('miss');
                    },
                    onerror(e) {
                      resolve(
                        e && e.status >= 400 && e.status < 500 && e.status !== 429 && e.status !== 403
                          ? 'miss'
                          : 'unknown'
                      );
                    },
                    ontimeout() {
                      resolve('unknown');
                    }
                  });
                });
              }
              function confirmDiscordUuid(u) {
                if (discordConfirm.has(u)) return discordConfirm.get(u);
                const p = (async () => {
                  const asset = await fetchAssetMetaQuick(u).catch(() => null);
                  if (assetCache.get(u) === false) return { state: 'missing' };
                  if (!asset) return { state: 'unknown' };
                  const aid = String(asset.assetId || asset.id || '').toLowerCase();
                  if ((aid && aid !== u) || isDeletedAsset(asset)) return { state: 'missing' };
                  const urls = buildCdnThumbList(u, asset).filter(
                    (x) => x.toLowerCase().indexOf(u) !== -1 && /^https:\/\/assets\.grok\.com\/users\//i.test(x)
                  );
                  const preThumb = (() => {
                    try {
                      const t = resolveThumbUrl(u, asset);
                      return t && !/generated_video|\.mp4(?:$|\?)|\.webm(?:$|\?)|\.mov(?:$|\?)/i.test(t) ? t : null;
                    } catch {
                      return null;
                    }
                  })();
                  const kindOk = (okUrl) => {
                    const h = storeHeaderFromAsset(u, asset) || headerCache.get(u);
                    const kind = (h && h.kind) || kindFromAsset(asset);
                    try {
                      if (!thumbCache.has(u)) {
                        const vid = /generated_video|\.mp4(?:$|\?)|\.webm(?:$|\?)|\.mov(?:$|\?)/i;
                        const thumb =
                          preThumb ||
                          (okUrl && !vid.test(okUrl) ? okUrl : resolveThumbUrl(u, asset) || MAKE_THUMB_LINK(u));
                        thumbCache.set(u, { ok: true, thumb, missingThumb: false, kind, metaReady: true });
                      }
                    } catch {}
                    return { state: 'ok', kind, metaReady: true };
                  };
                  if (!urls.length) return kindOk();
                  const probeList = [...new Set(urls)].slice(0, 4);
                  const pr = await new Promise((resolve) => {
                    let done = false;
                    let unk = false;
                    let left = probeList.length;
                    const win = (url) => {
                      if (!done) {
                        done = true;
                        resolve({ ok: url });
                      }
                    };
                    const fin = () => {
                      if (--left === 0 && !done) {
                        done = true;
                        resolve({ ok: null, unknown: unk });
                      }
                    };
                    if (preThumb && hostNeedsBlobThumbs() && probeList.includes(preThumb)) {
                      fetchThumbBlob(preThumb).then(
                        (b) => {
                          if (b) win(preThumb);
                        },
                        () => {}
                      );
                    }
                    const fire = (url) => {
                      probeCdnMedia(url).then(
                        (r) => {
                          if (r === 'ok') win(url);
                          else {
                            if (r === 'unknown') unk = true;
                            startRest();
                          }
                          fin();
                        },
                        () => {
                          unk = true;
                          startRest();
                          fin();
                        }
                      );
                    };
                    let restStarted = false;
                    const startRest = () => {
                      if (restStarted || done) return;
                      restStarted = true;
                      probeList.slice(1).forEach(fire);
                    };
                    fire(probeList[0]);
                    if (probeList.length > 1) setTimeout(startRest, 150);
                  });
                  if (pr.ok) return kindOk(pr.ok);
                  const unknown = pr.unknown;
                  if (!unknown) return { state: 'missing' };
                  return { state: 'unknown' };
                })().catch(() => ({ state: 'unknown' }));
                discordConfirm.set(u, p);
                p.then((r) => {
                  if (r.state === 'unknown') {
                    discordConfirm.delete(u);
                    discordIgnored.set(u, Date.now() + DISCORD_UNKNOWN_RETRY_MS);
                  } else if (r.state === 'missing') {
                    discordIgnored.set(u, Infinity);
                    thumbCache.set(u, null);
                  }
                });
                return p;
              }
              function findThumbInsertAnchor(msgEl) {
                if (!msgEl) return null;
                const container = msgEl.querySelector(
                  '[class*="reactions_"], [class*="reactionsWrap"], [class*="reactionBar"], ' +
                    '[class*="reactions"], [class*="containerAccessories"], ' +
                    '[class*="messageAccessories"], [class*="accessories"]'
                );
                if (container) return container;
                const reactionRow = msgEl.querySelector('div[class*="reaction_"]');
                if (reactionRow) {
                  let n = reactionRow.parentElement;
                  for (let i = 0; i < 4 && n && n !== msgEl; i++) {
                    const cls = (n.className && String(n.className)) || '';
                    if (/reactions|reactionBar|accessories|buttons/i.test(cls)) return n;
                    if (n.querySelectorAll && n.querySelectorAll('[class*="reaction_"]').length > 1) return n;
                    n = n.parentElement;
                  }
                  return reactionRow.parentElement || reactionRow;
                }
                const media = msgEl.querySelector(
                  '[class*="imageContent"], [class*="mediaAttachments"], [class*="embedWrapper"], ' +
                    '[class*="attachment"], [class*="messageAttachment"], video, a[class*="originalLink"], ' +
                    '[class*="imageWrapper"], [class*="mediaMosaic"]'
                );
                if (media) {
                  let n = media;
                  for (let i = 0; i < 4 && n && n.parentElement && n.parentElement !== msgEl; i++) {
                    n = n.parentElement;
                  }
                  return n || media;
                }
                const contents = msgEl.querySelector(
                  '[class*="contents_"], [class*="contents"], [id^="message-content-"], ' +
                    '[class*="messageContent"], [class*="markup"]'
                );
                if (contents) return contents;
                return null;
              }
              function dcAccessoriesOf(msgEl) {
                const outer = msgEl && msgEl.closest && (msgEl.closest('li[id^="chat-messages-"]') || msgEl);
                return outer ? outer.querySelector('[id^="message-accessories-"]') : null;
              }
              function placeThumbBox(box, msgEl) {
                if (!box) return false;
                const acc = dcAccessoriesOf(msgEl);
                if (!acc) return false;
                if (box.parentNode !== acc || acc.lastElementChild !== box) acc.appendChild(box);
                return true;
              }
              function ensureThumbBox(msgEl) {
                let box = msgEl.querySelector(':scope > .grok-batch-thumbs.gi-discord, .grok-batch-thumbs.gi-discord');
                if (box) {
                  placeThumbBox(box, msgEl);
                  return box;
                }
                const outer =
                  msgEl.closest(
                    'li[class*="messageListItem"], div[class*="messageListItem"], [class*="messageListItem_"]'
                  ) || msgEl;
                box = outer.querySelector('.grok-batch-thumbs.gi-discord');
                if (box) {
                  placeThumbBox(box, msgEl);
                  return box;
                }
                box = document.createElement('div');
                box.className = 'grok-batch-thumbs gi-discord' + (iconsVisible ? '' : ' hidden');
                if (placeThumbBox(box, msgEl)) return box;
                const anchor = findThumbInsertAnchor(outer) || findThumbInsertAnchor(msgEl);
                if (anchor && anchor.parentNode) {
                  const next = anchor.nextElementSibling;
                  if (next && next.classList && next.classList.contains('gi-discord')) {
                    return next;
                  }
                  if (anchor.nextSibling) {
                    anchor.parentNode.insertBefore(box, anchor.nextSibling);
                  } else {
                    anchor.parentNode.appendChild(box);
                  }
                } else {
                  outer.appendChild(box);
                }
                return box;
              }
              const dcPending = new WeakMap();
              function addThumbToMessage(msgEl, uuid, opts = {}) {
                const u = String(uuid).toLowerCase();
                if (!UUID_STRICT.test(u)) return;
                if (thumbCache.get(u) === null) return;
                const cached = thumbCache.get(u);
                if (cached && cached.ok) {
                  createDiscordThumb(msgEl, u, opts);
                  checkImage(u).catch(() => {});
                  return;
                }
                let pend = dcPending.get(msgEl);
                if (!pend) {
                  pend = new Set();
                  dcPending.set(msgEl, pend);
                }
                if (pend.has(u)) return;
                pend.add(u);
                checkImage(u)
                  .then((result) => {
                    pend.delete(u);
                    noteAssetOwner(u);
                    if (!result || !result.ok) {
                      if (!discordIgnored.has(u))
                        discordIgnored.set(
                          u,
                          thumbCache.get(u) === null ? Infinity : Date.now() + DISCORD_UNKNOWN_RETRY_MS
                        );
                      return;
                    }
                    if (msgEl.isConnected) createDiscordThumb(msgEl, u, opts);
                  })
                  .catch(() => {
                    pend.delete(u);
                  });
              }
              function createDiscordThumb(msgEl, u, opts) {
                let set = msgUuidMap.get(msgEl);
                if (!set) {
                  set = new Set();
                  msgUuidMap.set(msgEl, set);
                }
                const box = ensureThumbBox(msgEl);
                if (box.querySelector(`[data-uuid="${u}"]`)) {
                  set.add(u);
                  return;
                }
                if (thumbCache.has(u) && thumbCache.get(u) === null) {
                  set.add(u);
                  return;
                }
                set.delete(u);
                set.add(u);
                let thumbUrl = MAKE_THUMB_LINK(u);
                let metaKind = opts.confirmedKind != null ? opts.confirmedKind : opts.isVideo ? 'Video' : 'Image';
                let metaIsExt = false;
                try {
                  const cached = thumbCache.get(u);
                  if (cached && cached.ok) {
                    if (cached.thumb) thumbUrl = cached.thumb;
                    if (cached.kind && cached.metaReady) metaKind = cached.kind;
                    if (cached.isExtension) metaIsExt = true;
                  }
                  const hdr = headerCache.get(u);
                  if (hdr) {
                    if (hdr.kind) metaKind = hdr.kind;
                    if (hdr.isExtension) metaIsExt = true;
                  }
                } catch {}
                const item = document.createElement('div');
                item.className = 'grok-batch-thumb';
                item.dataset.uuid = u;
                item.title = `Click for details\n${u}`;
                wireThumbInfo(item, u);
                const img = document.createElement('img');
                img.loading = 'eager';
                img.decoding = 'async';
                img.alt = '';
                if (!(opts.preview && dcPaintPreview(img, opts.preview, u, thumbUrl))) applyThumbSrc(img, thumbUrl, u);
                item.appendChild(img);
                if (metaKind || metaIsExt) appendMediaTypeTag(item, metaKind, metaIsExt);
                item.addEventListener('click', (e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  e.stopImmediatePropagation();
                  const liveImg = item.querySelector('img');
                  const live =
                    (liveImg && liveImg.dataset.giPreview !== '1' && liveImg.src) || thumbUrl || MAKE_THUMB_LINK(u);
                  showDetailPanel(item, u, {
                    thumb: live,
                    isVideo: String(metaKind).toLowerCase() === 'video',
                    isExtension: metaIsExt,
                    kind: metaKind || ''
                  });
                });
                box.appendChild(item);
              }
              const DC_POOL_MAX = 8;
              const DC_TIMEOUT_MS = 8000;
              const DC_RANGE_IGNORED_ABORT = 64 * 1024;
              const DC_UNKNOWN_RETRY_MS = 60 * 1000;
              const DC_GONE_RETRY_MS = 5 * 60 * 1000;
              const DC_MAX_TRIES = 3;
              const dcFileResult = new Map();
              const dcFileNeg = new Map();
              const dcFileTries = new Map();
              const dcInflight = new Map();
              const dcPool = { active: 0, queue: [] };
              function dcRun(task) {
                return new Promise((resolve) => {
                  dcPool.queue.push({ task, resolve });
                  dcPump();
                });
              }
              function dcPump() {
                while (dcPool.active < DC_POOL_MAX && dcPool.queue.length) {
                  const job = dcPool.queue.shift();
                  dcPool.active++;
                  Promise.resolve()
                    .then(job.task)
                    .then(job.resolve, (e) => {
                      dwarn('probe task error', e);
                      job.resolve(null);
                    })
                    .then(() => {
                      dcPool.active--;
                      dcPump();
                    });
                }
              }
              function dcGmHead(url) {
                return new Promise((resolve) => {
                  let done = false;
                  let req = null;
                  const fin = (r) => {
                    if (!done) {
                      done = true;
                      resolve(r);
                    }
                  };
                  try {
                    req = GM_xmlhttpRequest({
                      method: 'GET',
                      url,
                      headers: { Range: 'bytes=0-' + (DC_PROBE_BYTES - 1) },
                      responseType: 'arraybuffer',
                      timeout: DC_TIMEOUT_MS,
                      onprogress(e) {
                        if (e && e.loaded > DC_RANGE_IGNORED_ABORT) {
                          try {
                            req && req.abort && req.abort();
                          } catch (_) {}
                          fin({ status: -1 });
                        }
                      },
                      onload(res) {
                        fin({ status: res.status, buf: res.response, ct: gmHeader(res, 'content-type'), via: 'gm' });
                      },
                      onerror(e) {
                        fin({ status: (e && e.status) || 0 });
                      },
                      ontimeout() {
                        fin({ status: 0 });
                      },
                      onabort() {
                        fin({ status: -1 });
                      }
                    });
                  } catch (e) {
                    dwarn('GM_xmlhttpRequest threw', e);
                    fin({ status: 0 });
                  }
                });
              }
              let dcCorsFails = 0;
              async function dcFetchHead(url) {
                const f =
                  typeof window !== 'undefined' && typeof window.fetch === 'function'
                    ? window.fetch.bind(window)
                    : null;
                if (f && dcCorsFails < 3) {
                  const ctrl = typeof AbortController === 'function' ? new AbortController() : null;
                  let timedOut = false;
                  const timer = setTimeout(() => {
                    timedOut = true;
                    try {
                      ctrl && ctrl.abort();
                    } catch (_) {}
                  }, DC_TIMEOUT_MS);
                  try {
                    const res = await f(url, {
                      method: 'GET',
                      headers: { Range: 'bytes=0-' + (DC_PROBE_BYTES - 1) },
                      mode: 'cors',
                      credentials: 'omit',
                      signal: ctrl ? ctrl.signal : undefined
                    });
                    dcCorsFails = 0;
                    const ct = (res.headers && res.headers.get('content-type')) || '';
                    if (res.status !== 200 && res.status !== 206) {
                      try {
                        ctrl && ctrl.abort();
                      } catch (_) {}
                      return { status: res.status, via: 'fetch' };
                    }
                    const limit = res.status === 206 ? DC_PROBE_BYTES : DC_RANGE_IGNORED_ABORT;
                    if (!res.body || typeof res.body.getReader !== 'function') {
                      const ab = await res.arrayBuffer();
                      return { status: res.status, buf: new Uint8Array(ab).subarray(0, limit), ct, via: 'fetch' };
                    }
                    const reader = res.body.getReader();
                    const out = new Uint8Array(limit);
                    let n = 0,
                      text = '',
                      early = false;
                    while (n < limit) {
                      const { done, value } = await reader.read();
                      if (done || !value) break;
                      const take = Math.min(value.length, limit - n);
                      const chunk = value.subarray(0, take);
                      out.set(chunk, n);
                      n += take;
                      text += dcLatin1(chunk, take);
                      if (text.indexOf('calgfsha256') !== -1 && dcPickMarker(text)) {
                        early = true;
                        break;
                      }
                    }
                    try {
                      reader.cancel().catch(() => {});
                    } catch (_) {}
                    try {
                      ctrl && ctrl.abort();
                    } catch (_) {}
                    return { status: res.status, buf: out.subarray(0, n), ct, via: 'fetch', early };
                  } catch (e) {
                    if (timedOut) return { status: 0, via: 'fetch' };
                    dcCorsFails++;
                  } finally {
                    clearTimeout(timer);
                  }
                }
                return dcGmHead(url);
              }
              function dcProbeFile(info) {
                const key = info.key;
                if (dcFileResult.has(key)) return Promise.resolve(dcFileResult.get(key));
                const exp = dcFileNeg.get(key);
                if (exp && exp > Date.now()) return Promise.resolve(null);
                if (dcInflight.has(key)) return dcInflight.get(key);
                const p = dcRun(async () => {
                  const r = await dcFetchHead(info.fetchUrl);
                  if (!((r.status === 200 || r.status === 206) && r.buf && r.buf.byteLength)) {
                    const ttl =
                      r.status === 403 || r.status === 404 || r.status === 410
                        ? DC_GONE_RETRY_MS
                        : r.status === -1
                          ? DISCORD_RETRY_MS
                          : DC_UNKNOWN_RETRY_MS;
                    dcFileNeg.set(key, Date.now() + ttl);
                    return null;
                  }
                  const res = {
                    uuid: dcPickMarker(dcLatin1(r.buf, DC_RANGE_IGNORED_ABORT)),
                    kind: dcKindOf(info, r.ct)
                  };
                  dcFileResult.set(key, res);
                  dcFileNeg.delete(key);
                  return res;
                }).then((v) => {
                  dcInflight.delete(key);
                  return v;
                });
                dcInflight.set(key, p);
                return p;
              }
              const DC_UNIT = 'li[id^="chat-messages-"]';
              const DC_PARTS = '[id^="message-content-"], [id^="message-accessories-"]';
              const DC_PRE = 'div[class^="message"], div[class*=" message"]';
              const DC_OWN = '.gi-discord, .grok-batch-thumbs, #gi-detail-panel';
              function dcIsMsgDiv(el) {
                return !!(el && el.tagName === 'DIV' && dcIsMessageClass(el.getAttribute('class')));
              }
              function dcUnitOf(el) {
                if (!el || !el.closest) return null;
                const li = el.closest(DC_UNIT);
                if (li) return li;
                let found = null;
                let n = el.closest(DC_PRE);
                while (n) {
                  if (dcIsMsgDiv(n)) found = n;
                  const up = n.parentElement;
                  n = up ? up.closest(DC_PRE) : null;
                }
                return found;
              }
              function dcUnitsIn(root) {
                const out = [];
                if (!root || root.nodeType !== 1 || !root.querySelectorAll) return out;
                const lis = root.querySelectorAll(DC_UNIT);
                if (lis.length) {
                  lis.forEach((x) => out.push(x));
                  return out;
                }
                for (const el of root.querySelectorAll(DC_PRE)) if (dcIsMsgDiv(el) && dcUnitOf(el) === el) out.push(el);
                return out;
              }
              function dcCollect(unit) {
                const links = new Set();
                const linkPreview = new Map();
                const media = new Map();
                const addMedia = (url, tag) => {
                  if (!url || url.indexOf('/attachments/') === -1) return;
                  const info = dcMediaInfo(url, location.href);
                  if (!info) return;
                  if (tag === 'VIDEO' || tag === 'SOURCE' || tag === 'POSTER')
                    info.isVideo = info.isVideo || !info.isImage;
                  if ((tag === 'IMG' || tag === 'POSTER') && dcIsDiscordPreviewSrc(url)) info.preview = url;
                  const prev = media.get(info.key);
                  if (!prev) media.set(info.key, info);
                  else {
                    if (!prev.signed && info.signed) {
                      prev.fetchUrl = info.fetchUrl;
                      prev.signed = true;
                    }
                    prev.isVideo = prev.isVideo || info.isVideo;
                    if (info.preview && !prev.preview) prev.preview = info.preview;
                  }
                };
                let parts = unit.querySelectorAll(DC_PARTS);
                if (!parts.length) parts = [unit];
                for (const part of parts) {
                  for (const el of part.querySelectorAll('a[href], img, video, source')) {
                    if (el.closest(DC_OWN)) continue;
                    if (el.tagName === 'A') {
                      const href = el.getAttribute('href') || '';
                      if (href.indexOf('grok.com') !== -1) {
                        const u = dcGrokLinkUuid(href, location.href);
                        if (u) {
                          links.add(u);
                          if (!linkPreview.has(u)) {
                            const emb = el.closest('article[class*="embed"]');
                            const im =
                              emb &&
                              [...emb.querySelectorAll('img')].find(
                                (x) =>
                                  dcIsDiscordPreviewSrc(x.getAttribute('src')) &&
                                  !x.closest('[class*="embedAuthor"], [class*="embedFooter"], [class*="Icon"]')
                              );
                            if (im) linkPreview.set(u, im.getAttribute('src'));
                          }
                        }
                      } else addMedia(href, 'A');
                      continue;
                    }
                    addMedia(el.getAttribute('src'), el.tagName);
                    if (el.tagName === 'VIDEO') addMedia(el.getAttribute('poster'), 'POSTER');
                    addMedia(el.getAttribute('data-src'), el.tagName);
                  }
                }
                for (const u of links)
                  if (!linkPreview.has(u)) {
                    for (const emb of unit.querySelectorAll('article[class*="embed"]')) {
                      if (
                        ![...emb.querySelectorAll('a[href*="grok.com"]')].some(
                          (a) => dcGrokLinkUuid(a.getAttribute('href'), location.href) === u
                        )
                      )
                        continue;
                      const im = [...emb.querySelectorAll('img')].find(
                        (x) =>
                          dcIsDiscordPreviewSrc(x.getAttribute('src')) &&
                          !x.closest('[class*="embedAuthor"], [class*="embedFooter"], [class*="Icon"]')
                      );
                      if (im) {
                        linkPreview.set(u, im.getAttribute('src'));
                        break;
                      }
                    }
                  }
                return { links, media, linkPreview };
              }
              const dcMsgState = new WeakMap();
              function dcShow(unit, st, u, opts) {
                if (!u || !UUID_STRICT.test(u) || !unit.isConnected) return;
                if (isDiscordIgnored(u)) return;
                const prev = discordDetected.get(u);
                const isVideo = !!(opts.isVideo || (prev && prev.isVideo));
                const kind = opts.confirmedKind || (isVideo ? 'Video' : '') || (prev && prev.kind) || '';
                discordDetected.set(u, { isVideo, kind, confirmed: true });
                const o = Object.assign({}, opts, { isVideo, confirmedKind: kind });
                st.shown.set(u, o);
                try {
                  addThumbToMessage(unit, u, o);
                } catch (e) {
                  dwarn('addThumbToMessage error', u, e);
                }
              }
              function dcRepair(unit, st) {
                if (!st.shown.size) return;
                const box = (unit.closest('[class*="messageListItem"]') || unit).querySelector(
                  '.grok-batch-thumbs.gi-discord'
                );
                if (box) placeThumbBox(box, unit);
                for (const [u, o] of st.shown) {
                  if (thumbCache.get(u) === null) {
                    st.shown.delete(u);
                    continue;
                  }
                  if (isDiscordIgnored(u)) continue;
                  if (box && box.querySelector(`[data-uuid="${u}"]`)) continue;
                  try {
                    addThumbToMessage(unit, u, o);
                  } catch (_) {}
                }
              }
              function dcRetryLater(unit, key, waitMs) {
                const n = (dcFileTries.get(key) || 0) + 1;
                if (n > DC_MAX_TRIES) return;
                dcFileTries.set(key, n);
                setTimeout(
                  () => {
                    if (!unit.isConnected) return;
                    const st = dcMsgState.get(unit);
                    if (st) st.sig = null;
                    dcDirty.add(unit);
                    dcSchedule();
                  },
                  Math.max(1000, waitMs)
                );
              }
              async function dcResolveMedia(unit, st, info) {
                const r = await dcProbeFile(info);
                if (r && r.uuid) {
                  const isVideo = r.kind === 'Video';
                  dcShow(unit, st, r.uuid, {
                    src: 'titlex',
                    isVideo,
                    confirmedKind: r.kind || (isVideo ? 'Video' : 'Image'),
                    preview: info.preview || dcProxyPreview(info),
                    fileKey: info.key
                  });
                  return;
                }
                if (!r)
                  dcRetryLater(unit, info.key + '#probe', (dcFileNeg.get(info.key) || Date.now()) - Date.now() + 100);
                const u = info.nameUuid;
                if (!u || isDiscordIgnored(u)) return;
                const c = await confirmDiscordUuid(u);
                if (c && c.state === 'ok') {
                  const kind = (c.metaReady && c.kind) || (r && r.kind) || dcKindOf(info, '');
                  dcShow(unit, st, u, {
                    src: 'api-confirm',
                    isVideo: kind === 'Video',
                    confirmedKind: kind,
                    preview: info.preview || dcProxyPreview(info),
                    fileKey: info.key
                  });
                } else if (c && c.state === 'unknown') {
                  dcRetryLater(unit, info.key + '#api', DISCORD_UNKNOWN_RETRY_MS + 200);
                }
              }
              function dcUpgradePreviews(unit, st, media, linkPreview) {
                if (!st.shown.size) return;
                const box = (unit.closest('[class*="messageListItem"]') || unit).querySelector(
                  '.grok-batch-thumbs.gi-discord'
                );
                for (const [u, o] of st.shown) {
                  let pv = null;
                  if (o.src === 'link') pv = linkPreview.get(u) || null;
                  else if (o.fileKey && media.has(o.fileKey)) pv = media.get(o.fileKey).preview || null;
                  if (!pv || o.preview === pv) continue;
                  o.preview = pv;
                  const img = box && box.querySelector(`[data-uuid="${u}"] img`);
                  if (img && img.getAttribute('src') !== pv) dcPaintPreview(img, pv, u, MAKE_THUMB_LINK(u));
                }
              }
              function dcProcess(unit) {
                if (!unit || !unit.isConnected) return;
                let st = dcMsgState.get(unit);
                if (!st) {
                  st = { sig: null, shown: new Map() };
                  dcMsgState.set(unit, st);
                }
                const { links, media, linkPreview } = dcCollect(unit);
                dcUpgradePreviews(unit, st, media, linkPreview);
                const sig = [...links].sort().join(',') + '|' + [...media.keys()].sort().join(',');
                if (sig === st.sig) {
                  dcRepair(unit, st);
                  return;
                }
                st.sig = sig;
                for (const u of links)
                  dcShow(unit, st, u, { src: 'link', confirmedKind: '', preview: linkPreview.get(u) || null });
                for (const info of media.values())
                  dcResolveMedia(unit, st, info).catch((e) => dwarn('media error', info.file, e));
                dcRepair(unit, st);
              }
              const dcDirty = new Set();
              let dcRoots = [];
              let dcUp = [];
              let dcFull = false;
              let dcScheduled = false;
              let dcHref = location.href;
              let dcLastFlush = 0;
              function dcSchedule() {
                if (dcScheduled) return;
                dcScheduled = true;
                let fired = false;
                const run = () => {
                  if (fired) return;
                  fired = true;
                  dcScheduled = false;
                  try {
                    dcFlush();
                  } catch (e) {
                    dwarn('flush error', e);
                  }
                };
                Promise.resolve().then(run);
                setTimeout(run, 50);
              }
              function dcFlush() {
                if (document.hidden) return;
                dcLastFlush = Date.now();
                if (location.href !== dcHref) {
                  dcHref = location.href;
                  dcFull = true;
                }
                const units = new Set(dcDirty);
                dcDirty.clear();
                const roots = dcRoots,
                  up = dcUp;
                dcRoots = [];
                dcUp = [];
                if (dcFull) {
                  dcFull = false;
                  dcUnitsIn(document.body || document.documentElement).forEach((m) => units.add(m));
                } else {
                  for (const n of up) {
                    const el = n && (n.nodeType === 1 ? n : n.parentElement);
                    if (!el || !el.isConnected) continue;
                    const m = dcUnitOf(el);
                    if (m) units.add(m);
                  }
                  for (const n of roots) {
                    if (!n || n.nodeType !== 1 || !n.isConnected) continue;
                    const m = dcUnitOf(n);
                    if (m) {
                      units.add(m);
                      continue;
                    }
                    dcUnitsIn(n).forEach((x) => units.add(x));
                  }
                }
                const list = [...units];
                for (let i = list.length - 1; i >= 0; i--) {
                  try {
                    dcProcess(list[i]);
                  } catch (e) {
                    dwarn('process error', e);
                  }
                }
              }
              function dcIsOwn(node) {
                const el = node && (node.nodeType === 1 ? node : node.parentElement);
                return !!(el && el.closest && el.closest(DC_OWN));
              }
              const discordObserver = new MutationObserver((records) => {
                try {
                  for (const r of records) {
                    if (r.type === 'childList') {
                      for (const n of r.addedNodes) {
                        if (n.nodeType !== 1 || dcIsOwn(n)) continue;
                        dcRoots.push(n);
                      }
                      if (r.removedNodes.length && !dcIsOwn(r.target)) dcUp.push(r.target);
                    } else if (r.type === 'attributes') {
                      if (!dcIsOwn(r.target)) dcUp.push(r.target);
                    }
                  }
                  if (dcRoots.length > 2000) {
                    dcRoots = [];
                    dcUp = [];
                    dcFull = true;
                  }
                  if (dcRoots.length || dcUp.length || dcFull) {
                    if (!dcScheduled) dcFlush();
                    else dcSchedule();
                  }
                } catch (e) {
                  dwarn('observer error', e);
                }
              });
              discordObserver.observe(document.documentElement || document, {
                childList: true,
                subtree: true,
                attributes: true,
                attributeFilter: ['src', 'href']
              });
              document.addEventListener('visibilitychange', () => {
                if (!document.hidden) {
                  dcFull = true;
                  dcSchedule();
                }
              });
              setInterval(() => {
                if (!document.hidden && Date.now() - dcLastFlush > 5000) {
                  dcFull = true;
                  dcSchedule();
                }
              }, 6000);
              const dcFirstScan = () => {
                dcFull = true;
                dcSchedule();
              };
              if (document.body) dcFirstScan();
              if (document.readyState === 'loading')
                document.addEventListener('DOMContentLoaded', dcFirstScan, { once: true });
              window.addEventListener('load', dcFirstScan, { once: true });
            } catch (e) {
              try {
                console.error('[GI-Discord] module failed to start', e);
              } catch (_) {}
            }
          }
        });
      })();

      (function galleryNotifier() {
        'use strict';
        function detectSource() {
          try {
            if (window.__giSiteSource) return String(window.__giSiteSource);
          } catch (_) {}
          try {
            const h = String(
              (window.top && window.top.location && window.top.location.hostname) || location.hostname || ''
            )
              .replace(/^www\./, '')
              .toLowerCase();
            if (h === 'x.com' || h === 'twitter.com' || h.endsWith('.x.com') || h.endsWith('.twitter.com')) return 'X';
            if (h === 'reddit.com' || h.endsWith('.reddit.com')) return 'Reddit';
            if (h.indexOf('discord') !== -1) return 'Discord';
            if (h === 'grok.com' || h.endsWith('.grok.com')) return 'Grok';
            if (h) return 'External';
          } catch (_) {}
          return 'External';
        }
        window.__giOnValidated = function (uuid, result) {
          try {
            REG.fromDetection(uuid, result || {}, detectSource());
          } catch (e) {
            console.warn('[Grok Inferno] register hook', e);
          }
        };
        window.__giOriginHint = function (uuid, src, origin) {
          try {
            REG.originHint(uuid, src || detectSource(), origin);
          } catch (e) {
            console.warn('[Grok Inferno] origin hook', e);
          }
        };
        window.__giEarly = function (uuid, src) {
          try {
            REG.early(uuid, src || detectSource());
          } catch (e) {
            console.warn('[Grok Inferno] early hook', e);
          }
        };
      })();
      (function galleryButton() {
        'use strict';
        const host = location.hostname.replace(/^www\./, '').toLowerCase();
        if (host !== 'grok.com' && !host.endsWith('.grok.com')) return;
        if (window.top !== window.self) return;

        function isSavedPath() {
          try {
            return /\/imagine\/saved\/?$/i.test(location.pathname || '');
          } catch (_) {
            return false;
          }
        }

        function removeUi() {
          try {
            document.getElementById('gi-gallery-button-root')?.remove();
          } catch (_) {}
        }

        function isLibraryPath() {
          try {
            return /^\/library(\/|$)/i.test(location.pathname || '');
          } catch (_) {
            return false;
          }
        }
        const UPLOAD_RE =
          /\b(upload|uploads|enviar|carregar|subir|cargar|hochladen|t[ée]l[ée]charger|t[ée]l[ée]verser|importer|caricare|carica|wgraj|prze[sś]lij)\b|загрузить|загрузка|アップロード|上传|上傳|업로드|رفع|अपलोड/i;
        function libraryHeader() {
          const hs = document.querySelectorAll('header');
          for (let i = 0; i < hs.length; i++) {
            const h = hs[i];
            if (h.closest('#gi-gallery-button-root')) continue;
            if (h.querySelector('h1')) return h;
          }
          return null;
        }
        function findLibraryAnchor() {
          const h = libraryHeader();
          if (!h) return null;
          const btns = Array.from(h.querySelectorAll('button, a[role="button"]')).filter(
            (b) => !b.closest('#gi-gallery-button-root')
          );
          for (let i = 0; i < btns.length; i++) {
            if (UPLOAD_RE.test((btns[i].textContent || '').replace(/\s+/g, ' ').trim()))
              return { anchor: btns[i], how: 'text', header: h };
          }
          for (let i = 0; i < btns.length; i++) {
            const a = (btns[i].getAttribute('aria-label') || '') + ' ' + (btns[i].title || '');
            if (UPLOAD_RE.test(a)) return { anchor: btns[i], how: 'aria', header: h };
          }
          const kids = Array.from(h.children).filter(
            (c) => !c.querySelector('h1') && !c.closest('#gi-gallery-button-root')
          );
          for (let i = kids.length - 1; i >= 0; i--) {
            const b = kids[i].querySelector('button, a[role="button"]');
            if (b && !b.closest('#gi-gallery-button-root')) return { anchor: b, how: 'slot', header: h };
          }
          return null;
        }
        function placeInLibrary(root) {
          const f = findLibraryAnchor();
          if (!f || !f.anchor.parentElement) return false;
          const up = f.anchor;
          root.classList.add('it-native');
          root.setAttribute('data-gi-anchor', f.how);
          const btn = root.querySelector('#gi-gallery-button');
          if (btn) {
            const cls = String(up.className || '');
            if (btn.className !== cls) btn.className = cls;
            if (btn.style.height) {
              btn.style.height = '';
              btn.style.fontSize = '';
              btn.style.borderRadius = '';
            }
          }
          root.style.position = '';
          root.style.top = '';
          root.style.right = '';
          root.style.marginLeft = '';
          root.style.marginRight = '';
          if (root.parentElement !== up.parentElement || root.nextElementSibling !== up) {
            try {
              up.parentElement.insertBefore(root, up);
            } catch (_) {}
          }
          return true;
        }
        let libObs = null,
          libObsTarget = null,
          libObsTimer = null;
        function watchLibraryHeader() {
          const h = isLibraryPath() ? libraryHeader() : null;
          const target = h && h.parentElement ? h.parentElement : null;
          if (target === libObsTarget) return;
          if (libObs) {
            try {
              libObs.disconnect();
            } catch (_) {}
          }
          libObs = null;
          libObsTarget = target;
          if (!target || typeof MutationObserver !== 'function') return;
          libObs = new MutationObserver(() => {
            if (libObsTimer) return;
            libObsTimer = setTimeout(() => {
              libObsTimer = null;
              tick();
            }, 60);
          });
          libObs.observe(target, { childList: true, subtree: true });
        }

        function headerBtnText(el) {
          return ((el.textContent || '') + ' ' + (el.getAttribute('aria-label') || '') + ' ' + (el.title || ''))
            .toLowerCase()
            .replace(/\s+/g, ' ')
            .trim();
        }

        function findHeaderControls() {
          const candidates = Array.from(document.querySelectorAll('button, a[role="button"], [role="button"]'));
          let viewBtn = null;
          let selectBtn = null;
          let bestViewScore = 0;
          let bestSelScore = 0;
          for (let i = 0; i < candidates.length; i++) {
            const el = candidates[i];
            if (!el || !el.getBoundingClientRect) continue;
            if (el.closest && el.closest('#gi-gallery-button-root')) continue;
            const r = el.getBoundingClientRect();
            if (r.height < 24 || r.height > 56 || r.top > 140 || r.bottom < 0) continue;
            if (r.width < 24) continue;
            const t = headerBtnText(el);
            let vs = 0;
            if (/\bvisualizar\b/.test(t)) vs += 10;
            if (/\bvisualize\b/.test(t)) vs += 9;
            if (/\bview\b/.test(t) && !/preview|overview|review/.test(t)) vs += 6;
            if (/view all|library view|grid view/.test(t)) vs += 5;
            if (r.left > (window.innerWidth || 800) * 0.35) vs += 1;
            if (vs > bestViewScore) {
              bestViewScore = vs;
              viewBtn = el;
            }
            let ss = 0;
            if (/\bselecionar\b/.test(t)) ss += 10;
            if (/\bselect\b/.test(t) && !/deselect|unselect/.test(t)) ss += 8;
            if (r.left > (window.innerWidth || 800) * 0.35) ss += 1;
            if (ss > bestSelScore) {
              bestSelScore = ss;
              selectBtn = el;
            }
          }
          return { viewBtn, selectBtn };
        }

        function measureGap(a, b) {
          try {
            if (!a || !b) return 8;
            const ra = a.getBoundingClientRect();
            const rb = b.getBoundingClientRect();
            const left = ra.left <= rb.left ? ra : rb;
            const right = ra.left <= rb.left ? rb : ra;
            const gap = Math.round(right.left - left.right);
            if (gap >= 4 && gap <= 32) return gap;
          } catch (_) {}
          return 8;
        }

        function ensureStyles() {
          if (document.getElementById('gi-gallery-button-style')) return;
          const st = document.createElement('style');
          st.id = 'gi-gallery-button-style';
          st.textContent = `
#gi-gallery-button-root {
  display: inline-flex; align-items: center; position: relative;
  z-index: 99990; vertical-align: middle; flex-shrink: 0;
}
#gi-gallery-button-root:not(.it-native) #gi-gallery-button {
  display: inline-flex; align-items: center; justify-content: center;
  background: transparent; border: none; border-radius: 999px; cursor: pointer;
  padding: 0; width: 36px; height: 36px; min-width: 36px;
}
#gi-gallery-button-root:not(.it-native) #gi-gallery-button:hover { background: rgba(255,255,255,.08); }
#gi-gallery-button img { width: 24px; height: 24px; border-radius: 6px; display: block; pointer-events: none; }
#gi-gallery-button-root.it-native #gi-gallery-button { display: inline-flex; align-items: center; justify-content: center; }
#gi-gallery-button-root.it-native #gi-gallery-button img { flex: 0 0 auto; }
`;
          (document.head || document.documentElement).appendChild(st);
        }

        function placeNextToViewButton(root) {
          const { viewBtn, selectBtn } = findHeaderControls();
          if (!viewBtn || !viewBtn.parentElement) {
            if (!root.parentElement) {
              root.style.position = 'fixed';
              root.style.top = '64px';
              root.style.right = '24px';
              root.style.marginRight = '0';
              (document.body || document.documentElement).appendChild(root);
            }
            return false;
          }

          const gap = measureGap(selectBtn, viewBtn);
          root.style.position = '';
          root.style.top = '';
          root.style.right = '';
          root.style.marginLeft = '0';
          root.style.marginRight = gap + 'px';

          try {
            const h = Math.round(viewBtn.getBoundingClientRect().height);
            const btn = root.querySelector('#gi-gallery-button');
            if (btn && h >= 28 && h <= 52) {
              btn.style.height = h + 'px';
              const cs = getComputedStyle(viewBtn);
              if (cs && cs.fontSize) btn.style.fontSize = cs.fontSize;
              if (cs && cs.borderRadius) btn.style.borderRadius = cs.borderRadius;
            }
          } catch (_) {}

          try {
            if (root.nextSibling !== viewBtn || root.parentElement !== viewBtn.parentElement) {
              viewBtn.parentElement.insertBefore(root, viewBtn);
            }
          } catch (_) {
            try {
              viewBtn.parentElement.appendChild(root);
            } catch (__) {}
          }
          return true;
        }

        function buildUi() {
          if (document.getElementById('gi-gallery-button-root')) return;
          ensureStyles();
          const root = document.createElement('div');
          root.id = 'gi-gallery-button-root';
          root.setAttribute('data-gi', '1');
          root.innerHTML =
            `<button type="button" id="gi-gallery-button" title="Grok Inferno gallery" aria-label="Open the Grok Inferno gallery">` +
            `<img src="${GI_ICON_URL}" alt="" /></button>`;
          if (isLibraryPath()) placeInLibrary(root);
          else placeNextToViewButton(root);
          root.querySelector('#gi-gallery-button').addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            GI_GALLERY.open();
          });
        }

        function routeKind() {
          return isSavedPath() ? 'saved' : isLibraryPath() ? 'library' : '';
        }
        function tick() {
          const kind = routeKind();
          if (kind === 'library') {
            const f = findLibraryAnchor();
            let root = document.getElementById('gi-gallery-button-root');
            if (!f) {
              if (root && !root.isConnected) root = null;
              watchLibraryHeader();
              return;
            }
            if (!root) {
              buildUi();
              root = document.getElementById('gi-gallery-button-root');
            }
            if (root) placeInLibrary(root);
            try {
              document.querySelectorAll('#gi-gallery-button-root').forEach((el) => {
                if (el !== root) el.remove();
              });
            } catch (_) {}
            watchLibraryHeader();
            return;
          }
          watchLibraryHeader();
          if (kind !== 'saved') {
            removeUi();
            return;
          }
          let root = document.getElementById('gi-gallery-button-root');
          if (!root) {
            buildUi();
            root = document.getElementById('gi-gallery-button-root');
          }
          if (root) placeNextToViewButton(root);
        }

        let lastHref = location.href;
        let lastKind = routeKind();
        setInterval(() => {
          if (location.href !== lastHref) {
            lastHref = location.href;
            const k = routeKind();
            if (!(k === 'library' && lastKind === 'library')) removeUi();
            lastKind = k;
          }
          tick();
        }, 700);
        if (document.readyState === 'loading') {
          document.addEventListener('DOMContentLoaded', () => setTimeout(tick, 400));
        } else {
          setTimeout(tick, 400);
        }
        setTimeout(tick, 1500);
        setTimeout(tick, 3500);
      })();
    },
    gallery: function (chrome, fetch, self) {
      (() => {
        'use strict';

        const $ = (s) => document.querySelector(s);
        const grid = $('#grid');
        const empty = $('#empty');
        const searchEl = $('#search');
        const modal = $('#modal');
        const modalBody = $('#modal-body');
        const importChoice = $('#import-choice');
        const registeredLine = $('#registered-line');

        let items = [];
        let filter = '';
        let typeMode = 'all';
        let tagMode = 'all';
        let sortMode = 'registered';
        let sortDir = 'desc';
        let sessionMode = 'detections';
        let registeredEmails = [];
        let syncedAccounts = [];
        let syncState = { running: false, text: '' };

        function collectEmails(list) {
          const emSet = new Set(syncedAccounts.map((a) => String(a.email || '').toLowerCase()).filter(Boolean));
          (list || []).forEach((it) => {
            if (it && it.email) emSet.add(String(it.email).toLowerCase());
          });
          return Array.from(emSet).sort();
        }

        async function loadSyncedAccounts() {
          try {
            const r = await send({ type: 'accounts-list' });
            syncedAccounts = r && Array.isArray(r.accounts) ? r.accounts : [];
          } catch (_) {
            syncedAccounts = [];
          }
        }
        let selected = new Set();
        let lastClickedUuid = null;
        let tipItem = null;
        let viewItem = null;
        let chainItems = [];
        let multParents = [];
        let parentCache = {};
        let multExpanded = false;
        let multAnchor = null;
        let panelMultGenUuid = null;
        let chainCache = {};
        let openToken = 0;
        let parentIndex = {};

        const PAGE_SIZE = 112;
        let currentPage = 1;

        const UUID_RE = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/gi;
        const UUID_STRICT = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

        function toast(msg, type = 'ok') {
          const el = document.createElement('div');
          el.className = `toast ${type}`;
          el.textContent = msg;
          document.body.appendChild(el);
          setTimeout(() => el.remove(), 2800);
        }

        function send(msg) {
          return new Promise((resolve, reject) => {
            try {
              chrome.runtime.sendMessage(msg, (res) => {
                if (chrome.runtime.lastError) {
                  reject(new Error(chrome.runtime.lastError.message));
                  return;
                }
                resolve(res);
              });
            } catch (e) {
              reject(e);
            }
          });
        }

        const PERF = (() => {
          try {
            return localStorage.getItem('grokInfernoPerf') === '1';
          } catch (_) {
            return false;
          }
        })();
        const perfAgg = {};
        function perf(phase, ms, extra) {
          const a = perfAgg[phase] || (perfAgg[phase] = { n: 0, total: 0, max: 0, last: 0 });
          a.n++;
          a.total += ms;
          a.last = ms;
          if (ms > a.max) a.max = ms;
          if (PERF) console.log('[Grok Inferno perf]', phase, ms.toFixed(1) + ' ms', extra || '');
        }
        const perfLong = { longTasks: 0, longTaskMs: 0, worstTask: 0, slowEvents: [] };
        if (PERF && typeof PerformanceObserver === 'function') {
          try {
            new PerformanceObserver((list) => {
              list.getEntries().forEach((e) => {
                perfLong.longTasks++;
                perfLong.longTaskMs += e.duration;
                if (e.duration > perfLong.worstTask) perfLong.worstTask = e.duration;
              });
            }).observe({ type: 'longtask', buffered: true });
          } catch (_) {}
          try {
            new PerformanceObserver((list) => {
              list.getEntries().forEach((e) => {
                if (e.duration < 100) return;
                const t = e.target;
                const what = t ? t.className || t.tagName || '' : '';
                perfLong.slowEvents.push(e.name + ' ' + Math.round(e.duration) + 'ms on ' + String(what).slice(0, 40));
                if (perfLong.slowEvents.length > 30) perfLong.slowEvents.shift();
                console.log(
                  '[Grok Inferno perf] slow interaction',
                  e.name,
                  Math.round(e.duration) + ' ms',
                  '(input delay ' +
                    Math.round(e.processingStart - e.startTime) +
                    ', handlers ' +
                    Math.round(e.processingEnd - e.processingStart) +
                    ', to paint ' +
                    Math.round(e.startTime + e.duration - e.processingEnd) +
                    ')',
                  t || ''
                );
              });
            }).observe({ type: 'event', durationThreshold: 40, buffered: true });
          } catch (_) {}
        }
        window.__infernoPerfOn = function () {
          try {
            localStorage.setItem('grokInfernoPerf', '1');
          } catch (_) {}
          try {
            chrome.storage.local.set({ grokInfernoPerf: true });
          } catch (_) {}
          return 'Perf diagnostic ON — reload the gallery (and it also logs in the service worker console).';
        };
        window.__infernoPerfOff = function () {
          try {
            localStorage.removeItem('grokInfernoPerf');
          } catch (_) {}
          try {
            chrome.storage.local.remove('grokInfernoPerf');
          } catch (_) {}
          return 'Perf diagnostic OFF';
        };
        window.__infernoPerf = async function () {
          const rows = {};
          Object.keys(perfAgg).forEach((k) => {
            const a = perfAgg[k];
            rows[k] = {
              count: a.n,
              avg_ms: +(a.total / a.n).toFixed(1),
              max_ms: +a.max.toFixed(1),
              last_ms: +a.last.toFixed(1)
            };
          });
          console.log('[Grok Inferno perf] gallery phases');
          console.table(rows);
          const st = tlStats;
          const thumbs = Object.assign({ loader: TL ? 'on' : 'off (fallback <img> chain)' }, st, {
            avgNetLoadMs: st.netOk ? +(st.loadMs / st.netOk).toFixed(0) : 0,
            downloadedMB: +((st.bytes || 0) / 1048576).toFixed(1)
          });
          console.log('[Grok Inferno perf] thumbs', thumbs);
          const pg = {
            items: items.length,
            cardsInDom: grid ? grid.querySelectorAll('.card').length : 0,
            imgsInDom: document.images.length,
            domNodes: document.getElementsByTagName('*').length,
            heapMB: performance.memory ? +(performance.memory.usedJSHeapSize / 1048576).toFixed(0) : 'n/a',
            longTasks: perfLong.longTasks,
            longTaskMs: Math.round(perfLong.longTaskMs),
            worstTaskMs: Math.round(perfLong.worstTask)
          };
          console.log('[Grok Inferno perf] page', pg);
          if (perfLong.slowEvents.length) console.log('[Grok Inferno perf] slow interactions', perfLong.slowEvents);
          let bg = null;
          try {
            bg = await send({ type: 'perf-stats' });
          } catch (_) {}
          console.log('[Grok Inferno perf] background', bg);
          return { phases: rows, thumbs: thumbs, page: pg, slow: perfLong.slowEvents, background: bg };
        };

        function firstImageReferenceUrl(item) {
          if (!item || typeof item !== 'object') return null;
          const candidates = [];
          function collect(val) {
            if (val == null) return;
            if (typeof val === 'string') {
              const s = val.trim();
              if (/^https?:\/\//i.test(s) && !/\.(mp4|webm|mov|m4v)(\?|$)/i.test(s)) {
                candidates.push(s);
              }
              return;
            }
            if (Array.isArray(val)) {
              val.forEach(collect);
              return;
            }
            if (typeof val === 'object') {
              collect(val.url || val.src || val.href || val.image || val.imageUrl || val.contentUrl || val.key);
            }
          }
          collect(item.image_reference);
          collect(item.image_references);
          collect(item.imageReferences);
          if (item.auxKeys && typeof item.auxKeys === 'object') {
            collect(item.auxKeys.image_reference || item.auxKeys.image_references || item.auxKeys.imageReferences);
          }
          return candidates[0] || null;
        }

        function escapeHtml(s) {
          return String(s || '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
        }

        function originTag(src) {
          const s = String(src || '').trim();
          if (s === 'X' || s === 'Reddit' || s === 'Discord' || s === 'Import' || s === 'Grok' || s === 'External')
            return s;
          const l = s.toLowerCase();
          if (l === 'x' || l === 'twitter' || l === 'x.com' || l === 'twitter.com') return 'X';
          if (l === 'reddit' || l.indexOf('reddit') !== -1) return 'Reddit';
          if (l === 'discord' || l.indexOf('discord') !== -1) return 'Discord';
          if (l === 'web' || l === 'external') return 'External';
          if (l === 'import') return 'Import';
          if (l === 'backup' || l === 'account' || l === 'email' || l === 'grok' || l === 'imagine') return 'Grok';
          return '';
        }

        function maskEmail(email) {
          const e = String(email || '');
          const at = e.indexOf('@');
          return '***' + (at >= 0 ? e.slice(at) : '');
        }

        function originHtml(item, origin) {
          const badge = origin
            ? `<span class="badge origin ${origin}" style="position:static;display:inline-block">${origin}</span>`
            : '';
          const o = item.origin || null;
          let who = '';
          if (item.email) {
            who = `<button type="button" class="origin-email" data-email="${escapeHtml(item.email)}" title="Click to show the email">[${escapeHtml(maskEmail(item.email))}]</button>`;
          } else if (o && origin === 'Discord' && (o.id || o.nick || o.user)) {
            const nick = o.nick || o.user || '';
            const label = '@' + nick + (o.user ? ` (${o.user})` : '');
            who = o.id
              ? `<a class="origin-link" href="https://discord.com/users/${encodeURIComponent(o.id)}" target="_blank" rel="noopener">${escapeHtml(label)}</a>`
              : `<span class="origin-link">${escapeHtml(label)}</span>`;
          } else if (o && origin === 'X' && o.user) {
            who = `<a class="origin-link" href="http://x.com/${encodeURIComponent(o.user)}" target="_blank" rel="noopener">@${escapeHtml(o.user)}</a>`;
          } else if (o && origin === 'Reddit' && o.user) {
            who = `<a class="origin-link" href="http://www.reddit.com/user/${encodeURIComponent(o.user)}" target="_blank" rel="noopener">@${escapeHtml(o.user)}</a>`;
          }
          return badge + (badge && who ? ' ' : '') + who;
        }

        function emailLabel(email) {
          const e = String(email || '').trim();
          if (!e) return '';
          const at = e.indexOf('@');
          return at > 0 ? e.slice(0, at) : e;
        }

        function isVideo(it) {
          if (!it) return false;
          if (it.video_url) return true;
          const ft = (it.file_type || '').toLowerCase();
          if (ft === 'mp4' || ft === 'webm' || ft === 'mov') return true;
          return it.kind === 'Video';
        }

        function deriveIndexMethod(item) {
          if (!item) return '—';
          if (item.index_method) return String(item.index_method);
          if (item.is_generated === true) return 'Generation';
          const src = originTag(item.source);
          if (src === 'Grok' || item.email) return 'Grok Media Upload';
          const url = String(item.thumb || item.video_url || '').toLowerCase();
          if (url.indexOf('/users/') !== -1 && (url.indexOf('/content') !== -1 || url.indexOf('/upload') !== -1)) {
            return 'Grok Media Upload';
          }
          if (url.indexOf('/generated/') !== -1) return 'Generation';
          return '—';
        }

        function isWeakImagineThumb(url) {
          const s = String(url || '');
          return /grok\.com\/imagine\/post\//i.test(s) && /\/image\/?$/i.test(s.split('?')[0]);
        }

        let ownerIdx = null;
        let ownerIdxFor = null;
        function ownerFromUrl(s) {
          const m = /assets\.grok\.com\/users\/([0-9a-f-]{36})\//i.exec(String(s || ''));
          return m ? m[1].toLowerCase() : '';
        }
        function ownerOf(item) {
          if (!item) return '';
          const own = ownerFromUrl(item.thumb) || ownerFromUrl(item.thumb_ok) || ownerFromUrl(item.video_url);
          if (own) return own;
          const u = String(item.uuid || '').toLowerCase();
          if (!u) return '';
          if (ownerIdxFor !== items) {
            ownerIdx = new Map(items.map((x) => [String(x.uuid || '').toLowerCase(), x]));
            ownerIdxFor = items;
          }
          const stored = ownerIdx.get(u);
          return (
            (stored && (ownerFromUrl(stored.thumb) || ownerFromUrl(stored.video_url))) || ownerFromUrl(goodThumb.get(u))
          );
        }

        function previewAfterImage(u, owner) {
          return owner
            ? 'https://assets.grok.com/users/' + owner + '/generated/' + u + '/preview_image.jpg?cache=1'
            : 'https://assets.grok.com/generated/' + u + '/preview_image.jpg?cache=1';
        }

        function thumbCandidatesForItem(item) {
          const u = String((item && item.uuid) || '').toLowerCase();
          const out = [];
          const seen = new Set();
          const dead = item && item.thumb_dead && item.thumb_dead.length ? new Set(item.thumb_dead) : null;
          function push(url) {
            if (!url || typeof url !== 'string') return;
            const s = url.trim();
            if (!s || seen.has(s) || /^blob:/.test(s) || (dead && dead.has(s))) return;
            if (/\.(mp4|webm|mov|m4v)(\?|$)/i.test(s)) return;
            seen.add(s);
            out.push(s);
          }
          if (!item) return out;
          if (item.thumb_ok && !isWeakImagineThumb(item.thumb_ok)) push(item.thumb_ok);
          const owner = u ? ownerOf(item) : '';
          const vid = isVideo(item);
          if (vid && owner) push(previewAfterImage(u, owner));
          if (item.thumb && !isWeakImagineThumb(item.thumb)) push(item.thumb);
          push(firstImageReferenceUrl(item));
          if (owner) {
            push(previewAfterImage(u, owner));
            if (!vid) push('https://assets.grok.com/users/' + owner + '/generated/' + u + '/image.jpg');
          }
          if (item.thumb && isWeakImagineThumb(item.thumb)) push(item.thumb);
          if (u) push('https://grok.com/imagine/post/' + u + '/image');
          return out;
        }

        function thumbSrc(item) {
          const cands = thumbCandidatesForItem(item);
          return cands[0] || '';
        }

        function formatLocalDate(iso) {
          if (!iso) return '—';
          let d = new Date(iso);
          if (Number.isNaN(d.getTime())) {
            d = new Date(String(iso).endsWith('Z') ? iso : iso + 'Z');
          }
          if (Number.isNaN(d.getTime())) return String(iso);
          const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
          const mon = months[d.getMonth()];
          const day = d.getDate();
          const year = d.getFullYear();
          let h = d.getHours();
          const mm = String(d.getMinutes()).padStart(2, '0');
          const ampm = h >= 12 ? 'PM' : 'AM';
          h = h % 12;
          if (h === 0) h = 12;
          return `${mon}. ${day}, ${year} ${h}:${mm}${ampm}`;
        }

        function chainLabel(idx, total, node, expandedUuid) {
          const hasParents = !!(node && (node.parentUuid || (node.parentUuids && node.parentUuids.length)));
          const isTrueRoot = node && !hasParents;
          if (total === 1 && isTrueRoot) return 'ROOT';
          if (node && node.isMulti) {
            return expandedUuid && node.uuid === expandedUuid ? 'MULT ▲' : 'MULT';
          }
          if (idx === 0) return 'MAIN';
          if (idx === total - 1 && isTrueRoot) return 'ROOT';
          if (idx === total - 1 && !isTrueRoot) return '…';
          return '→';
        }

        const goodThumb = new Map();

        function cardSig(it) {
          const isExt = !!it.is_extension;
          const formatLabel = isExt ? 'EXT' : isVideo(it) ? 'VID' : 'IMG';
          return [
            formatLabel,
            originTag(it.source),
            selected.has(String(it.uuid || '').toLowerCase()) ? 1 : 0,
            it.offline ? 'off' : it.thumb_offline ? 'moff' : ''
          ].join('|');
        }

        function rebuildCard(old, it) {
          const tmp = document.createElement('div');
          tmp.innerHTML = cardHtml(it);
          const el = tmp.firstElementChild;
          const keep =
            old && (old.querySelector('img[data-role="card-thumb"]') || old.querySelector('.card-media .placeholder'));
          const newImg = el.querySelector('img[data-role="card-thumb"]');
          if (keep && newImg) newImg.replaceWith(keep);
          return el;
        }

        function cardHtml(it) {
          const vid = isVideo(it);
          const isExt = !!it.is_extension;
          const origin = originTag(it.source);
          const formatLabel = isExt ? 'EXT' : vid ? 'VID' : 'IMG';
          const isSel = selected.has(String(it.uuid || '').toLowerCase());
          const good = goodThumb.get(String(it.uuid || '').toLowerCase());
          let imgTag;
          if (TL) {
            imgTag = `<img decoding="async" width="320" height="320" alt="" data-role="card-thumb" data-tl="1"${good ? ` src="${escapeHtml(good)}"` : ''} />`;
          } else {
            let cands = thumbCandidatesForItem(it);
            if (good) cands = [good].concat(cands.filter((c) => c !== good));
            const src0 = cands[0] || '';
            const rest = cands.slice(1).join('\n');
            imgTag = `<img loading="lazy" decoding="async" width="320" height="320" src="${escapeHtml(src0)}" alt="" data-role="card-thumb"
          data-cands="${escapeHtml(rest)}" />`;
          }
          return `<article class="card${isSel ? ' selected' : ''}" data-uuid="${escapeHtml(it.uuid)}" data-sig="${escapeHtml(cardSig(it))}" data-thumb="${escapeHtml(it.thumb || '')}">
      <div class="card-media">
        ${imgTag}
        <span class="badge format">${formatLabel}</span>
        ${origin ? `<span class="badge origin ${origin}">${origin}</span>` : ''}
        ${it.offline ? '<span class="badge offline" title="Grok answered “Invalid uuid.” — this UUID is offline">OFFLINE</span>' : it.thumb_offline ? '<span class="badge offline" title="Every image URL answered a definitive “gone” — media offline">MEDIA OFF</span>' : ''}
        ${isSel ? '<span class="sel-check">✓</span>' : ''}
      </div>
      <div class="card-body">
        <div class="card-uuid">${escapeHtml((it.uuid || '').slice(0, 13))}…</div>
        <div class="card-prompt">${escapeHtml(it.prompt || '—')}</div>
      </div>
    </article>`;
        }

        const cardThumbQueue = [];
        let cardThumbActive = 0;
        function askCardThumb(uuid) {
          return new Promise((resolve) => {
            cardThumbQueue.push({ uuid, resolve });
            pumpCardThumbQueue();
          });
        }
        function pumpCardThumbQueue() {
          while (cardThumbActive < 2 && cardThumbQueue.length) {
            const job = cardThumbQueue.shift();
            cardThumbActive++;
            send({ type: 'gallery-card-thumb', uuid: job.uuid })
              .then((r) => job.resolve(r && r.ok && r.thumb ? r.thumb : ''))
              .catch(() => job.resolve(''))
              .finally(() => {
                cardThumbActive--;
                pumpCardThumbQueue();
              });
          }
        }

        const THUMB_W = 320;
        const TL = (() => {
          try {
            return (
              typeof fetch === 'function' &&
              typeof createImageBitmap === 'function' &&
              typeof OffscreenCanvas === 'function' &&
              !!window.indexedDB
            );
          } catch (_) {
            return false;
          }
        })();
        let thumbDbP = null;
        function thumbDb() {
          if (!thumbDbP) {
            thumbDbP = new Promise((resolve) => {
              try {
                const rq = indexedDB.open('grokInfernoThumbs', 1);
                rq.onupgradeneeded = () => {
                  try {
                    rq.result.createObjectStore('thumbs', { keyPath: 'uuid' });
                  } catch (_) {}
                };
                rq.onsuccess = () => resolve(rq.result);
                rq.onerror = () => resolve(null);
                rq.onblocked = () => resolve(null);
              } catch (_) {
                resolve(null);
              }
            });
          }
          return thumbDbP;
        }
        async function idbGetMany(uuids) {
          const out = new Map();
          const db = await thumbDb();
          if (!db || !uuids.length) return out;
          return new Promise((resolve) => {
            try {
              const tx = db.transaction('thumbs', 'readonly');
              const st = tx.objectStore('thumbs');
              uuids.forEach((u) => {
                const r = st.get(u);
                r.onsuccess = () => {
                  if (r.result && r.result.blob) out.set(u, r.result);
                };
              });
              tx.oncomplete = () => resolve(out);
              tx.onerror = () => resolve(out);
              tx.onabort = () => resolve(out);
            } catch (_) {
              resolve(out);
            }
          });
        }
        async function idbPut(rec) {
          const db = await thumbDb();
          if (!db) return;
          try {
            db.transaction('thumbs', 'readwrite').objectStore('thumbs').put(rec);
          } catch (_) {}
        }
        async function idbClearThumbs() {
          const db = await thumbDb();
          if (!db) return;
          try {
            db.transaction('thumbs', 'readwrite').objectStore('thumbs').clear();
          } catch (_) {}
        }
        function rememberThumb(u, url) {
          goodThumb.delete(u);
          goodThumb.set(u, url);
          while (goodThumb.size > 1500) {
            const k = goodThumb.keys().next().value;
            const old = goodThumb.get(k);
            goodThumb.delete(k);
            if (/^blob:/.test(old || '')) {
              try {
                URL.revokeObjectURL(old);
              } catch (_) {}
            }
          }
        }
        function cardImg(u) {
          const card = grid.querySelector(`.card[data-uuid="${u}"]`);
          return card ? card.querySelector('img[data-role="card-thumb"]') : null;
        }
        function itemByUuid(u) {
          if (ownerIdxFor !== items) {
            ownerIdx = new Map(items.map((x) => [String(x.uuid || '').toLowerCase(), x]));
            ownerIdxFor = items;
          }
          return ownerIdx.get(u) || null;
        }
        const tlStats = {
          idbHits: 0,
          netOk: 0,
          failed: 0,
          attempts: 0,
          bytes: 0,
          loadMs: 0,
          bgAsks: 0,
          fetchErrors: 0
        };
        const tlQueue = [];
        const tlQueued = new Set();
        const tlFailed = new Map();
        const tlAskedBg = new Set();
        let tlActive = 0;
        const TL_CONC = 6;
        let tlLastWeak = 0;
        let tlObserver = null;
        function tlSig(it) {
          return (it && (it.thumb || '') + '|' + (it.thumb_ok || '')) || '';
        }

        async function makeSmallThumb(blob) {
          let bmp = null;
          try {
            bmp = await createImageBitmap(blob, { resizeWidth: THUMB_W, resizeQuality: 'medium' });
            const cv = new OffscreenCanvas(bmp.width, bmp.height);
            cv.getContext('2d').drawImage(bmp, 0, 0);
            return await cv.convertToBlob({ type: 'image/webp', quality: 0.8 });
          } catch (_) {
            return null;
          } finally {
            try {
              if (bmp) bmp.close();
            } catch (_) {}
          }
        }
        function isGrokPostRoute(url) {
          return /grok\.com\/imagine\/post\//i.test(String(url || ''));
        }
        const AA = (typeof self !== 'undefined' && self.GrokAssetAnswers) || null;
        const deadUrls = new Set();
        function tlMarkDead(u, url, ctx) {
          ctx.dead++;
          if (deadUrls.has(url)) return;
          deadUrls.add(url);
          send({ type: 'gallery-card-thumb', uuid: u, dead: url }).catch(() => {});
        }
        const TL_FRESH_MS = 10 * 60 * 1000;
        function tlIsFresh(u) {
          const it = itemByUuid(u);
          const t = it && Date.parse(it.added_at || '');
          return !!t && Date.now() - t < TL_FRESH_MS;
        }
        async function tlTryList(u, list, tried, ctx) {
          ctx = ctx || { dead: 0, transient: 0 };
          for (let i = 0; i < list.length; i++) {
            const url = list[i];
            if (!url || tried.indexOf(url) !== -1) continue;
            if (deadUrls.has(url)) {
              ctx.dead++;
              continue;
            }
            if (isGrokPostRoute(url)) {
              const wait = tlLastWeak + 700 - Date.now();
              tlLastWeak = Math.max(Date.now(), tlLastWeak + 700);
              if (wait > 0) await new Promise((r) => setTimeout(r, wait));
            }
            tried.push(url);
            tlStats.attempts++;
            try {
              const resp = await fetch(url, { credentials: 'omit', cache: 'force-cache' });
              const ct = String((resp && resp.headers && resp.headers.get('content-type')) || '').toLowerCase();
              const isImg = !ct || ct.indexOf('image') !== -1 || ct.indexOf('octet-stream') !== -1;
              if (!resp || !resp.ok || !isImg) {
                let verdict = null;
                if (resp && AA && AA.mediaNeedsText(url)) {
                  let txt = '';
                  try {
                    txt = (await resp.text()).slice(0, 4096);
                  } catch (_) {}
                  verdict = AA.classifyMedia(url, resp.status, txt, ct);
                  if (verdict.kind === 'image-offline' && AA.mediaNeedsSession(url)) {
                    try {
                      const r2 = await fetch(url, { credentials: 'include', cache: 'no-store' });
                      const ct2 = String((r2.headers && r2.headers.get('content-type')) || '').toLowerCase();
                      if (r2.ok && (!ct2 || ct2.indexOf('image') !== -1 || ct2.indexOf('octet-stream') !== -1)) {
                        const small2 = await makeSmallThumb(await r2.blob());
                        if (small2) return { url: url, small: small2 };
                      }
                      let t2 = '';
                      try {
                        t2 = (await r2.text()).slice(0, 4096);
                      } catch (_) {}
                      verdict = AA.classifyMedia(url, r2.status, t2, ct2);
                    } catch (_) {
                      verdict = null;
                    }
                  }
                }
                if (verdict && verdict.kind === 'image-offline' && !tlIsFresh(u)) tlMarkDead(u, url, ctx);
                else ctx.transient++;
                continue;
              }
              const blob = await resp.blob();
              const small = await makeSmallThumb(blob);
              if (!small) {
                ctx.transient++;
                continue;
              }
              tlStats.bytes += blob.size || 0;
              return { url: url, small: small };
            } catch (_) {
              tlStats.fetchErrors++;
              ctx.transient++;
            }
          }
          return null;
        }
        async function askCardThumbs(u) {
          tlStats.bgAsks++;
          try {
            const r = await send({ type: 'gallery-card-thumb', uuid: u, list: true });
            if (r && r.ok) return Array.isArray(r.thumbs) && r.thumbs.length ? r.thumbs : r.thumb ? [r.thumb] : [];
          } catch (_) {}
          return [];
        }
        function tlApply(u, url) {
          rememberThumb(u, url);
          const img = cardImg(u);
          if (img && img.getAttribute('src') !== url) img.src = url;
        }
        function tlGiveUp(u, it) {
          tlStats.failed++;
          tlFailed.set(u, tlSig(it));
          const img = cardImg(u);
          if (!img || img.getAttribute('src')) return;
          const ph = document.createElement('span');
          ph.className = 'placeholder';
          ph.textContent = 'no preview';
          img.replaceWith(ph);
        }
        async function tlLoad(u) {
          const it = itemByUuid(u);
          if (!it) return;
          const t0 = performance.now();
          const tried = [];
          const ctx = { dead: (it.thumb_dead || []).length, transient: 0 };
          const cands = thumbCandidatesForItem(it);
          const strong = cands.filter((c) => !isGrokPostRoute(c));
          let hit = await tlTryList(u, strong, tried, ctx);
          if (!hit && !tlAskedBg.has(u)) {
            tlAskedBg.add(u);
            const more = await askCardThumbs(u);
            hit = await tlTryList(
              u,
              more.filter((c) => !isGrokPostRoute(c)),
              tried,
              ctx
            );
            if (!hit)
              hit = await tlTryList(
                u,
                more.filter((c) => isGrokPostRoute(c)),
                tried,
                ctx
              );
          }
          if (!hit)
            hit = await tlTryList(
              u,
              cands.filter((c) => tried.indexOf(c) === -1),
              tried,
              ctx
            );
          if (!hit) {
            if (ctx.dead > 0 && ctx.transient === 0 && !it.thumb_offline) {
              send({ type: 'gallery-card-thumb', uuid: u, thumbAbsent: true }).catch(() => {});
            }
            perf('thumb-fail', performance.now() - t0, u.slice(0, 8) + ' tried ' + tried.length);
            tlGiveUp(u, it);
            return;
          }
          const objUrl = URL.createObjectURL(hit.small);
          tlStats.netOk++;
          tlStats.loadMs += performance.now() - t0;
          perf('thumb-net', performance.now() - t0, u.slice(0, 8) + ' attempts ' + tried.length);
          idbPut({ uuid: u, blob: hit.small, src: hit.url, at: Date.now() });
          tlApply(u, objUrl);
          if (hit.url !== it.thumb_ok) send({ type: 'gallery-card-thumb', uuid: u, persist: hit.url }).catch(() => {});
        }
        function tlPump() {
          while (tlActive < TL_CONC && tlQueue.length) {
            const u = tlQueue.shift();
            tlQueued.delete(u);
            if (goodThumb.has(u) || !cardImg(u)) continue;
            tlActive++;
            tlLoad(u)
              .catch(() => {})
              .finally(() => {
                tlActive--;
                tlPump();
              });
          }
        }
        function tlEnqueue(u) {
          if (tlQueued.has(u) || goodThumb.has(u)) return;
          tlQueued.add(u);
          tlQueue.push(u);
          tlPump();
        }
        let tlPageToken = 0;
        async function tlFillPage() {
          if (!TL || !grid) return;
          const token = ++tlPageToken;
          tlQueue.length = 0;
          tlQueued.clear();
          const need = [];
          grid.querySelectorAll('img[data-tl="1"]').forEach((img) => {
            const card = img.closest('.card[data-uuid]');
            const u = card ? String(card.dataset.uuid).toLowerCase() : '';
            if (!u) return;
            const good = goodThumb.get(u);
            if (good) {
              if (img.getAttribute('src') !== good) img.src = good;
              return;
            }
            if (tlFailed.has(u) && tlFailed.get(u) === tlSig(itemByUuid(u))) return;
            need.push(u);
          });
          if (!need.length) return;
          const t0 = performance.now();
          const hits = await idbGetMany(need);
          if (token !== tlPageToken) return;
          hits.forEach((rec, u) => {
            tlStats.idbHits++;
            tlApply(u, URL.createObjectURL(rec.blob));
          });
          perf('thumbs-idb', performance.now() - t0, hits.size + '/' + need.length + ' cached');
          const miss = need.filter((u) => !hits.has(u));
          if (!miss.length) return;
          if (typeof IntersectionObserver === 'function') {
            if (!tlObserver) {
              tlObserver = new IntersectionObserver(
                (entries) => {
                  entries.forEach((en) => {
                    if (!en.isIntersecting) return;
                    tlObserver.unobserve(en.target);
                    const u = String(en.target.dataset.uuid || '').toLowerCase();
                    if (u) tlEnqueue(u);
                  });
                },
                { rootMargin: '600px 0px' }
              );
            }
            tlObserver.disconnect();
            miss.forEach((u) => {
              const card = grid.querySelector(`.card[data-uuid="${u}"]`);
              if (card) tlObserver.observe(card);
            });
          } else {
            miss.forEach(tlEnqueue);
          }
        }

        function bindCardThumbs(root) {
          if (TL) return;
          root.querySelectorAll('img[data-role="card-thumb"]').forEach((img) => {
            if (img.dataset.boundThumb === '1') return;
            img.dataset.boundThumb = '1';
            img.addEventListener('load', () => {
              const card = img.closest('.card[data-uuid]');
              if (card && img.naturalWidth)
                goodThumb.set(String(card.dataset.uuid).toLowerCase(), img.getAttribute('src'));
            });
            img.addEventListener('error', function onCardThumbErr() {
              const raw = (img.getAttribute('data-cands') || '')
                .split('\n')
                .map((s) => s.trim())
                .filter(Boolean);
              let idx = img.dataset.fallbackStep ? parseInt(img.dataset.fallbackStep, 10) : 0;
              const failed = String(img.currentSrc || img.src || '');
              while (idx < raw.length) {
                const next = raw[idx];
                idx += 1;
                if (!next) continue;
                if (
                  failed &&
                  (failed === next || failed.endsWith(next) || next.endsWith('/' + (failed.split('/').pop() || '___')))
                ) {
                  continue;
                }
                img.dataset.fallbackStep = String(idx);
                img.src = next;
                return;
              }
              const cardEl = img.closest('.card[data-uuid]');
              const cu = cardEl ? String(cardEl.getAttribute('data-uuid') || '').toLowerCase() : '';
              if (cu && img.dataset.askedBg !== '1') {
                img.dataset.askedBg = '1';
                const tried = [img.getAttribute('src') || ''].concat(raw);
                askCardThumb(cu).then((url) => {
                  if (!img.isConnected) return;
                  if (url && tried.indexOf(url) === -1) {
                    img.addEventListener(
                      'load',
                      () => {
                        if (img.naturalWidth)
                          send({ type: 'gallery-card-thumb', uuid: cu, persist: url }).catch(() => {});
                      },
                      { once: true }
                    );
                    img.dataset.fallbackStep = String(raw.length);
                    img.src = url;
                  } else {
                    img.dispatchEvent(new Event('error'));
                  }
                });
                return;
              }
              img.removeEventListener('error', onCardThumbErr);
              const parent = img.parentElement;
              if (parent && !parent.querySelector('.placeholder')) {
                const ph = document.createElement('span');
                ph.className = 'placeholder';
                ph.textContent = 'no preview';
                img.replaceWith(ph);
              }
            });
          });
        }

        let itemsVer = 0;
        let parentIndexVer = 0;
        function bumpItems() {
          itemsVer++;
        }
        let flCache = null;
        function filteredList() {
          const key =
            itemsVer +
            '|' +
            parentIndexVer +
            '|' +
            items.length +
            '|' +
            filter +
            '|' +
            typeMode +
            '|' +
            tagMode +
            '|' +
            sortMode +
            '|' +
            sortDir +
            '|' +
            sessionMode;
          if (flCache && flCache.key === key && flCache.src === items) return flCache.list;
          const list = applySort(applyTag(applyType(applySession(applySearch(items)))));
          flCache = { key: key, src: items, list: list };
          return list;
        }

        function visibleUuidOrder() {
          return filteredList().map((it) => String(it.uuid || '').toLowerCase());
        }

        let selectMode = false;
        function updateBulkBtn() {
          const btn = document.getElementById('btn-bulk-delete');
          const selBtn = document.getElementById('btn-select');
          if (btn) {
            if (selected.size > 0) {
              btn.classList.remove('hidden');
              btn.textContent = 'Delete selected (' + selected.size + ')';
            } else {
              btn.classList.add('hidden');
              btn.textContent = 'Delete selected';
            }
          }
          if (selBtn) {
            selBtn.textContent = selectMode || selected.size > 0 ? 'Cancel' : 'Select';
            selBtn.classList.toggle('primary', selectMode || selected.size > 0);
          }
        }
        function clearSelection() {
          selected.clear();
          selectMode = false;
          lastClickedUuid = null;
          updateBulkBtn();
          render(true);
        }

        let gridClickBound = false;
        function bindCards(root) {
          bindCardThumbs(root);
          if (gridClickBound || !grid) return;
          gridClickBound = true;
          grid.addEventListener('click', (ev) => {
            const card = ev.target && ev.target.closest ? ev.target.closest('.card[data-uuid]') : null;
            if (!card || !grid.contains(card)) return;
            const uuid = String(card.dataset.uuid || '').toLowerCase();
            if (!uuid) return;
            if (ev.ctrlKey || ev.metaKey) {
              ev.preventDefault();
              if (selected.has(uuid)) selected.delete(uuid);
              else selected.add(uuid);
              lastClickedUuid = uuid;
              render(true);
              updateBulkBtn();
              return;
            }
            if (ev.shiftKey) {
              ev.preventDefault();
              const order = visibleUuidOrder();
              const end = order.indexOf(uuid);
              const start = lastClickedUuid ? order.indexOf(lastClickedUuid) : end;
              if (end >= 0) {
                const a = Math.min(start < 0 ? end : start, end);
                const b = Math.max(start < 0 ? end : start, end);
                for (let i = a; i <= b; i++) selected.add(order[i]);
              } else {
                selected.add(uuid);
              }
              lastClickedUuid = uuid;
              render(true);
              updateBulkBtn();
              return;
            }
            if (selectMode) {
              ev.preventDefault();
              if (selected.has(uuid)) selected.delete(uuid);
              else selected.add(uuid);
              lastClickedUuid = uuid;
              render(true);
              updateBulkBtn();
              return;
            }
            openDetail(uuid);
          });
        }

        const hayCache = new WeakMap();
        function haystack(it) {
          const c = hayCache.get(it);
          if (c && c.v === parentIndexVer) return c.text;
          const text = buildHaystack(it);
          hayCache.set(it, { v: parentIndexVer, text: text });
          return text;
        }
        function applySearch(list) {
          const q = filter.trim().toLowerCase();
          if (!q) return list;
          return list.filter((it) => haystack(it).includes(q));
        }
        function buildHaystack(it) {
          const metaPrompts = Array.isArray(it.parents_meta)
            ? it.parents_meta.map((p) => (p && p.prompt) || '').join(' ')
            : '';
          let indexPrompts = '';
          const parentIds = it.parents || [];
          if (parentIds.length && parentIndex) {
            const parts = [];
            for (let i = 0; i < parentIds.length; i++) {
              const pu = String(parentIds[i] || '').toLowerCase();
              const rec = parentIndex[pu];
              if (rec) {
                if (rec.prompt) parts.push(rec.prompt);
                const gps = rec.parents || [];
                for (let j = 0; j < gps.length; j++) {
                  const g = parentIndex[String(gps[j] || '').toLowerCase()];
                  if (g && g.prompt) parts.push(g.prompt);
                }
              }
            }
            indexPrompts = parts.join(' ');
          }
          return [
            it.uuid,
            it.prompt,
            it.parent_prompts,
            metaPrompts,
            indexPrompts,
            (it.parents || []).join(' '),
            it.kind,
            it.file_type,
            it.source
          ]
            .join(' ')
            .toLowerCase();
        }

        function applySession(list) {
          if (sessionMode === 'detections') {
            return list.filter((it) => !it.email);
          }
          const em = String(sessionMode || '').toLowerCase();
          return list.filter((it) => String(it.email || '').toLowerCase() === em);
        }

        function applyType(list) {
          if (typeMode === 'images') return list.filter((it) => !it.is_extension && !isVideo(it));
          if (typeMode === 'videos') return list.filter((it) => !it.is_extension && isVideo(it));
          if (typeMode === 'extensions') return list.filter((it) => !!it.is_extension);
          return list;
        }

        function applyTag(list) {
          if (tagMode && String(tagMode).indexOf('origin:') === 0) {
            const origin = String(tagMode).slice(7);
            return list.filter((it) => originTag(it.source) === origin);
          }
          return list;
        }

        const timeCache = new WeakMap();
        function sortTimes(it) {
          let t = timeCache.get(it);
          if (!t) {
            t = {
              c: new Date(it.created || it.added_at || 0).getTime() || 0,
              a: new Date(it.added_at || it.updated_at || 0).getTime() || 0
            };
            timeCache.set(it, t);
          }
          return t;
        }
        function applySort(list) {
          const arr = list.slice();
          if (sortMode === 'created') arr.sort((a, b) => sortTimes(b).c - sortTimes(a).c);
          else arr.sort((a, b) => sortTimes(b).a - sortTimes(a).a);
          if (sortDir === 'asc') arr.reverse();
          return arr;
        }

        let lastRenderSig = '';
        let lastPagerSig = '';
        function itemsSignature(list) {
          return list.map((it) => String(it.uuid || '').toLowerCase()).join(',');
        }

        function softPatchCards(list) {
          if (!grid) return;
          const byUuid = new Map();
          list.forEach((it) => {
            if (it && it.uuid) byUuid.set(String(it.uuid).toLowerCase(), it);
          });
          let rebuilt = false;
          grid.querySelectorAll('.card[data-uuid]').forEach((card0) => {
            const u = String(card0.getAttribute('data-uuid') || '').toLowerCase();
            const it = byUuid.get(u);
            if (!it) return;
            let card = card0;
            const retry = !card.querySelector('img[data-role="card-thumb"]') && card.dataset.thumb !== (it.thumb || '');
            if (retry || card.dataset.sig !== cardSig(it)) {
              card = rebuildCard(retry ? null : card0, it);
              card0.replaceWith(card);
              rebuilt = true;
            }
            const promptEl = card.querySelector('.card-prompt');
            if (promptEl) {
              const next = it.prompt || '—';
              if (promptEl.textContent !== next) promptEl.textContent = next;
            }
            const img = card.querySelector('img[data-role="card-thumb"]');
            if (TL) return;
            if (img && it.thumb && !isWeakImagineThumb(it.thumb) && img.getAttribute('src') !== it.thumb) {
              const cur = String(img.currentSrc || img.src || '');
              const showing = img.complete && img.naturalWidth > 0;
              if (!showing && img.dataset.triedThumb !== it.thumb) {
                const fresh = thumbCandidatesForItem(it).filter((c) => c !== it.thumb);
                img.setAttribute('data-cands', fresh.join('\n'));
                img.dataset.fallbackStep = '0';
                img.dataset.triedThumb = it.thumb;
                img.src = it.thumb;
                return;
              }
              if ((!cur || isWeakImagineThumb(cur)) && img.dataset.upgrading !== it.thumb) {
                img.dataset.upgrading = it.thumb;
                const pre = new Image();
                pre.onload = () => {
                  if (img.isConnected && img.dataset.upgrading === it.thumb) {
                    img.dataset.fallbackStep = '0';
                    img.src = it.thumb;
                  }
                };
                pre.src = it.thumb;
              }
            }
          });
          if (rebuilt) {
            bindCards(grid);
            if (TL) tlFillPage();
          }
        }

        function setSessionLabel() {
          const lab = document.getElementById('session-btn-label');
          if (!lab) return;
          lab.textContent = sessionMode === 'detections' ? 'Detections' : emailLabel(sessionMode) || sessionMode;
        }

        function rebuildSessionMenu() {
          const menu = document.getElementById('session-menu');
          const btn = document.getElementById('session-btn');
          if (!menu || !btn) return;
          const emails = registeredEmails.slice().sort();
          if (sessionMode !== 'detections' && emails.indexOf(sessionMode) === -1) {
            sessionMode = 'detections';
          }
          setSessionLabel();
          let html =
            `<div class="dd-sync">` +
            `<button type="button" class="dd-sync-btn" id="sync-account-btn"${syncState.running ? ' disabled' : ''} title="Register every UUID of the account logged in on Grok">` +
            `<img src="${GI_ICON_URL}" alt="" /><span>${syncState.running ? 'Syncing…' : 'Sync account'}</span></button>` +
            `<div class="dd-sync-status${syncState.text ? '' : ' hidden'}" id="sync-status">${escapeHtml(syncState.text)}</div>` +
            `</div>` +
            `<button type="button" class="dd-item${sessionMode === 'detections' ? ' active' : ''}" data-session="detections">` +
            `<span class="dd-item-label">Detections</span></button>` +
            (emails.length ? '' : `<div class="dd-empty">No account registered yet</div>`);
          emails.forEach((em) => {
            const label = emailLabel(em);
            const active = sessionMode === em ? ' active' : '';
            html +=
              `<div class="dd-item-row${active}" data-session="${escapeHtml(em)}">` +
              `<button type="button" class="dd-item" data-session="${escapeHtml(em)}" title="${escapeHtml(em)}">` +
              `<span class="dd-item-x" data-del-email="${escapeHtml(em)}" title="Delete email &amp; UUIDs">✕</span>` +
              `<span class="dd-item-label">${escapeHtml(label)}</span>` +
              `</button></div>`;
          });
          menu.innerHTML = html;
        }

        function totalPages(listLen) {
          return Math.max(1, Math.ceil((listLen || 0) / PAGE_SIZE));
        }

        function clampPage(listLen) {
          const tp = totalPages(listLen);
          if (currentPage > tp) currentPage = tp;
          if (currentPage < 1) currentPage = 1;
          return currentPage;
        }

        function pageSlice(list) {
          const page = clampPage(list.length);
          const start = (page - 1) * PAGE_SIZE;
          return list.slice(start, start + PAGE_SIZE);
        }

        function ensurePager() {
          let pager = document.getElementById('grid-pager');
          if (pager) return pager;
          pager = document.createElement('div');
          pager.id = 'grid-pager';
          pager.className = 'grid-pager';
          document.body.appendChild(pager);
          pager.addEventListener('click', (ev) => {
            const btn = ev.target.closest('[data-pager]');
            if (!btn || btn.hasAttribute('data-disabled')) return;
            ev.preventDefault();
            ev.stopPropagation();
            const act = btn.getAttribute('data-pager');
            const tPg = performance.now();
            setTimeout(() => perf('page-switch', performance.now() - tPg, 'page ' + currentPage), 0);
            const listLen = filteredList().length;
            const tp = totalPages(listLen);
            if (act === 'prev' && currentPage > 1) {
              currentPage--;
              render(true);
              try {
                const mainEl = document.querySelector('main');
                if (mainEl) mainEl.scrollTop = 0;
              } catch (_) {}
            } else if (act === 'next' && currentPage < tp) {
              currentPage++;
              render(true);
              try {
                const mainEl = document.querySelector('main');
                if (mainEl) mainEl.scrollTop = 0;
              } catch (_) {}
            } else if ((act === 'first' && currentPage !== 1) || (act === 'last' && currentPage !== tp)) {
              currentPage = act === 'first' ? 1 : tp;
              render(true);
              try {
                const mainEl = document.querySelector('main');
                if (mainEl) mainEl.scrollTop = 0;
              } catch (_) {}
            }
          });
          const jump = (inp) => {
            const tp = totalPages(filteredList().length);
            let n = parseInt(String(inp.value || '').trim(), 10);
            if (!Number.isFinite(n)) {
              inp.value = String(currentPage);
              return;
            }
            n = Math.min(tp, Math.max(1, n));
            inp.value = String(n);
            if (n === currentPage) return;
            currentPage = n;
            render(true);
            try {
              const mainEl = document.querySelector('main');
              if (mainEl) mainEl.scrollTop = 0;
            } catch (_) {}
          };
          pager.addEventListener('keydown', (ev) => {
            const inp = ev.target && ev.target.closest && ev.target.closest('.pager-jump');
            if (!inp) return;
            ev.stopPropagation();
            if (ev.key === 'Enter') {
              ev.preventDefault();
              jump(inp);
            } else if (ev.key === 'Escape') {
              inp.value = String(currentPage);
              inp.blur();
            }
          });
          pager.addEventListener('change', (ev) => {
            const inp = ev.target && ev.target.closest && ev.target.closest('.pager-jump');
            if (inp) jump(inp);
          });
          pager.addEventListener('focusin', (ev) => {
            const inp = ev.target && ev.target.closest && ev.target.closest('.pager-jump');
            if (inp) {
              try {
                inp.select();
              } catch (_) {}
            }
          });
          return pager;
        }

        function updatePager(listLen) {
          const pager = ensurePager();
          const tp = totalPages(listLen);
          const page = clampPage(listLen);
          pager.classList.remove('hidden');
          const prevOff = listLen === 0 || page <= 1;
          const nextOff = listLen === 0 || page >= tp;
          const sig = page + '|' + tp + '|' + (prevOff ? '1' : '0') + '|' + (nextOff ? '1' : '0');
          if (sig === lastPagerSig && pager.querySelector('.pager-jump')) {
            const inp = pager.querySelector('.pager-jump');
            if (document.activeElement !== inp && inp.value !== String(page)) inp.value = String(page);
            return;
          }
          lastPagerSig = sig;
          const one = tp <= 1;
          const dis = (off) => (off ? ' data-disabled="1" aria-disabled="true"' : '');
          pager.innerHTML =
            `<button type="button" class="pager-btn pager-icon${prevOff ? ' is-off' : ''}" data-pager="first"${dis(prevOff)} title="First page" aria-label="First page">«</button>` +
            `<button type="button" class="pager-btn${prevOff ? ' is-off' : ''}" data-pager="prev"${dis(prevOff)} title="Previous page">‹ Prev</button>` +
            `<span class="pager-pos"><input type="number" class="pager-jump" min="1" max="${tp}" step="1" value="${page}" inputmode="numeric" aria-label="Current page" title="Type a page number and press Enter"${one ? ' disabled' : ''} />` +
            `<span class="pager-total">/ ${tp}</span></span>` +
            `<button type="button" class="pager-btn${nextOff ? ' is-off' : ''}" data-pager="next"${dis(nextOff)} title="Next page">Next ›</button>` +
            `<button type="button" class="pager-btn pager-icon${nextOff ? ' is-off' : ''}" data-pager="last"${dis(nextOff)} title="Last page" aria-label="Last page">»</button>`;
        }

        // Until the whole gallery is loaded, show the first screen of the list on display right away
        // (asked again when the session or sort changes) and keep "Loading…" in the header.
        let fullLoaded = false;
        let firstSig = '';
        function loadFirst() {
          const sig = sessionMode + '|' + sortMode + sortDir;
          if (fullLoaded || sig === firstSig) return;
          firstSig = sig;
          send({ type: 'gallery-first', session: sessionMode, sort: sortMode, dir: sortDir, n: PAGE_SIZE })
            .then((r) => {
              if (fullLoaded || !r || !r.ok || sig !== sessionMode + '|' + sortMode + sortDir) return;
              items = r.items.filter(keepInGrid);
              bumpItems();
              render(true);
            })
            .catch(() => {});
        }

        function render(force) {
          if (!fullLoaded) loadFirst();
          let list = filteredList();
          const n = items.length;
          registeredLine.textContent = !fullLoaded
            ? 'Loading UUIDs…'
            : sessionMode === 'detections'
              ? `Registered UUIDs: ${n}`
              : `Account ${emailLabel(sessionMode)}: ${list.length}`;
          if (!list.length) {
            if (grid.innerHTML !== '' || (fullLoaded && empty.classList.contains('hidden'))) {
              grid.innerHTML = '';
              empty.classList.toggle('hidden', !fullLoaded);
              lastRenderSig = '';
            }
            updatePager(0);
            return;
          }
          empty.classList.add('hidden');
          clampPage(list.length);
          const pageList = pageSlice(list);
          const sig =
            sessionMode +
            '|' +
            typeMode +
            '|' +
            tagMode +
            '|' +
            sortMode +
            sortDir +
            '|' +
            (filter || '') +
            '|' +
            selected.size +
            '|' +
            currentPage +
            '|' +
            itemsSignature(pageList);
          if (!force && sig === lastRenderSig) {
            softPatchCards(pageList);
            updatePager(list.length);
            return;
          }
          lastRenderSig = sig;
          const tR = performance.now();
          const reuse = new Map();
          grid.querySelectorAll('.card[data-uuid]').forEach((c) => reuse.set(String(c.dataset.uuid).toLowerCase(), c));
          const fresh = [];
          pageList.forEach((it) => {
            const old = reuse.get(String(it.uuid || '').toLowerCase());
            if (!old || (!old.querySelector('img[data-role="card-thumb"]') && old.dataset.thumb !== (it.thumb || '')))
              fresh.push(it);
          });
          const built = new Map();
          if (fresh.length) {
            const tmp = document.createElement('div');
            tmp.innerHTML = fresh.map(cardHtml).join('');
            Array.from(tmp.children).forEach((el) => built.set(String(el.dataset.uuid).toLowerCase(), el));
          }
          const nodes = pageList.map((it) => {
            const u = String(it.uuid || '').toLowerCase();
            if (built.has(u)) return built.get(u);
            const old = reuse.get(u);
            return old.dataset.sig === cardSig(it) ? old : rebuildCard(old, it);
          });
          grid.replaceChildren(...nodes);
          bindCards(grid);
          updatePager(list.length);
          perf('render', performance.now() - tR, pageList.length + ' cards, ' + fresh.length + ' new');
          if (TL) {
            tlFillPage();
            softPatchCards(pageList);
            kickVisibleIncomplete();
          } else {
            softPatchCards(pageList);
            kickVisibleIncomplete();
          }
        }

        function keepInGrid(it) {
          return (
            !!it && !(it.fetched === true && it.index_method === 'External Media Upload' && it.is_generated !== true)
          );
        }
        let knownRev = -1;
        let parentIndexLoaded = false;

        async function loadGallery(force) {
          try {
            const tL = performance.now();
            const data = await send({ type: 'gallery-list' });
            perf('list-load', performance.now() - tL, ((data && data.items) || []).length + ' items');
            items = ((data && data.items) || []).filter(keepInGrid);
            fullLoaded = fullLoaded || !!(data && data.ok);
            bumpItems();
            if (data && typeof data.rev === 'number') knownRev = data.rev;
            await loadSyncedAccounts();
            registeredEmails = collectEmails(items);
            if (sessionMode !== 'detections' && registeredEmails.indexOf(sessionMode) === -1) {
              sessionMode = 'detections';
            }
            rebuildSessionMenu();
            const alive = new Set(items.map((it) => String(it.uuid || '').toLowerCase()));
            selected.forEach((u) => {
              if (!alive.has(u)) selected.delete(u);
            });
            updateBulkBtn();
            render(!!force);
            if (!parentIndexLoaded || force) loadParentIndex();
          } catch (e) {
            toast('Failed to load: ' + e.message, 'err');
          }
        }

        function loadParentIndex() {
          parentIndexLoaded = true;
          send({ type: 'gallery-parent-index' })
            .then(function (r) {
              if (r && r.ok && r.parents) {
                parentIndex = r.parents;
                parentIndexVer++;
                if (filter.trim()) render(true);
              }
            })
            .catch(function () {
              parentIndexLoaded = false;
            });
        }

        async function applyDelta(msg) {
          try {
            if (!msg || msg.full || !Array.isArray(msg.changed)) return loadGallery();
            const removed = new Set((msg.removed || []).map((u) => String(u).toLowerCase()));
            const r = await send({ type: 'gallery-get-many', uuids: msg.changed, withOrder: !!msg.orderChanged });
            if (!r || !r.ok) return loadGallery();
            const byU = new Map();
            (r.items || []).forEach((it) => byU.set(String(it.uuid).toLowerCase(), it));
            let next;
            if (Array.isArray(r.order)) {
              const cur = new Map(items.map((it) => [String(it.uuid).toLowerCase(), it]));
              next = [];
              r.order.forEach((u) => {
                const it = byU.get(u) || cur.get(u);
                if (it && keepInGrid(it)) next.push(it);
              });
              if (next.length < cur.size - removed.size) {
                const seen = new Set(r.order);
                cur.forEach((it, u) => {
                  if (!seen.has(u) && !removed.has(u)) next.push(it);
                });
              }
            } else {
              next = [];
              items.forEach((it) => {
                const u = String(it.uuid).toLowerCase();
                if (removed.has(u)) return;
                const n = byU.get(u) || it;
                if (keepInGrid(n)) next.push(n);
              });
            }
            items = next;
            bumpItems();
            if (typeof r.rev === 'number') knownRev = r.rev;
            const em = collectEmails(items);
            if (em.join(',') !== registeredEmails.join(',')) {
              registeredEmails = em;
              rebuildSessionMenu();
            }
            if (removed.size) {
              removed.forEach((u) => selected.delete(u));
              updateBulkBtn();
            }
            render(false);
          } catch (e) {
            toast('Failed to load: ' + e.message, 'err');
          }
        }

        function formatTag(node) {
          if (!node) return 'IMG';
          if (node.is_extension) return 'EXT';
          if (isVideo(node)) return 'VID';
          const ft = (node.file_type || '').toLowerCase();
          if (ft === 'mp4' || ft === 'webm' || ft === 'mov') return 'VID';
          if (node.kind === 'Video') return 'VID';
          return 'IMG';
        }

        function thumbEl(node, label, active) {
          const nu = String((node && node.uuid) || '').toLowerCase();
          const chipCands = thumbCandidatesForItem(node);
          const src = goodThumb.get(nu) || chipCands[0] || node.thumb || thumbSrc(node);
          const fmt = formatTag(node);
          const ref = firstImageReferenceUrl(node) || '';
          return `<div class="parent-thumb ${active ? 'active' : ''} ${label === 'MAIN' ? 'tip' : ''}"
                 data-puuid="${escapeHtml(node.uuid)}" title="${escapeHtml(node.uuid)}">
      <img src="${escapeHtml(src)}" alt="" loading="lazy" decoding="async"
        data-role="parent-thumb" data-fallback-uuid="${escapeHtml(node.uuid)}" data-cands="${escapeHtml(chipCands.filter((c) => c !== src).join('\n'))}"
        data-owner="${escapeHtml(ownerOf(node))}" data-image-reference="${escapeHtml(ref)}" />
      <span class="pt-fmt">${fmt}</span>
      <div class="pt-label">${escapeHtml(label)}</div>
    </div>`;
        }

        function bindParentThumbFallbacks(root) {
          if (!root) return;
          root.querySelectorAll('img[data-role="parent-thumb"]').forEach((img) => {
            img.addEventListener('error', function onParentThumbErr() {
              const u = img.getAttribute('data-fallback-uuid');
              if (!u) {
                img.removeEventListener('error', onParentThumbErr);
                return;
              }
              const ref = (img.getAttribute('data-image-reference') || '').trim();
              let tried = img.dataset.fallbackStep ? parseInt(img.dataset.fallbackStep, 10) : 0;
              const candidates = (img.getAttribute('data-cands') || '').split('\n').filter(Boolean);
              if (ref && candidates.indexOf(ref) === -1) candidates.unshift(ref);
              const own = img.getAttribute('data-owner') || '';
              if (own) {
                const pv = previewAfterImage(u, own);
                if (candidates.indexOf(pv) === -1) candidates.push(pv);
              }
              const weak = 'https://grok.com/imagine/post/' + u + '/image';
              if (candidates.indexOf(weak) === -1) candidates.push(weak);
              while (candidates[tried] && img.src === candidates[tried]) tried++;
              const next = candidates[tried];
              if (next && img.src !== next) {
                img.dataset.fallbackStep = String(tried + 1);
                img.src = next;
                return;
              }
              img.removeEventListener('error', onParentThumbErr);
            });
          });
        }

        // Info panel layout: picks "media on top, info below" (gi-stack) or "media beside info" (gi-side),
        // whichever shows the preview bigger for this media's aspect ratio and the panel's size.
        const detailAr = new Map();
        function layoutDetail() {
          const split = modalBody.querySelector('.detail-split');
          if (!split || modal.classList.contains('hidden')) return;
          const info = split.querySelector('.detail-info');
          const u = String((viewItem && viewItem.uuid) || '').toLowerCase();
          const ar = detailAr.get(u) || 1;
          split.classList.remove('gi-side');
          split.classList.add('gi-stack');
          split.style.removeProperty('--gi-info-w');
          split.style.removeProperty('--gi-pv-h');
          split.style.removeProperty('--gi-prompt-max');
          const W = split.clientWidth;
          const H = split.clientHeight;
          if (!W || !H || !info) return;
          const gap = 12;
          const fit = (bw, bh) => {
            if (bw <= 0 || bh <= 0) return 0;
            const w = Math.min(bw, bh * ar);
            return w * (w / ar);
          };
          const stackArea = fit(W, H - info.offsetHeight - gap);
          const infoW = Math.round(Math.min(340, Math.max(250, W * 0.4)));
          const sideArea = fit(W - infoW - gap, H);
          if (sideArea > stackArea) {
            split.classList.remove('gi-stack');
            split.classList.add('gi-side');
            split.style.setProperty('--gi-info-w', infoW + 'px');
          } else {
            const room = H - info.offsetHeight - gap;
            const pvH = Math.max(0, Math.floor(Math.min(room, W / ar)));
            split.style.setProperty('--gi-pv-h', pvH + 'px');
            split.style.setProperty('--gi-prompt-max', 84 + Math.max(0, room - pvH) + 'px');
          }
        }
        function watchDetailMedia(u) {
          const learn = (w, h) => {
            if (!(w > 0 && h > 0)) return;
            const ar = w / h;
            if (detailAr.get(u) === ar) return;
            detailAr.set(u, ar);
            layoutDetail();
          };
          const img = modalBody.querySelector('img[data-role="modal-thumb"]');
          if (img) {
            if (img.complete && img.naturalWidth) learn(img.naturalWidth, img.naturalHeight);
            img.addEventListener('load', () => learn(img.naturalWidth, img.naturalHeight));
          }
          const vid = modalBody.querySelector('.video-wrap video');
          if (vid) vid.addEventListener('loadedmetadata', () => learn(vid.videoWidth, vid.videoHeight));
          layoutDetail();
          requestAnimationFrame(layoutDetail);
        }
        let detailResizeT = null;
        window.addEventListener('resize', () => {
          clearTimeout(detailResizeT);
          detailResizeT = setTimeout(layoutDetail, 120);
        });

        function renderDetailBody(item) {
          const vid = isVideo(item);
          const origin = originTag(item.source || (tipItem && tipItem.source));
          const originItem = {
            email: item.email || (tipItem && tipItem.email) || '',
            origin: item.origin || (tipItem && tipItem.origin) || null
          };
          let chain = chainItems.length ? chainItems : [item];
          const total = chain.length;

          multAnchor = chain.find((n) => n.isMulti) || null;
          const expandedUuid = multExpanded && multAnchor ? multAnchor.uuid : null;

          const prevParentsRow = document.getElementById('parents-row');
          const prevMultRow = document.getElementById('mult-row');
          const savedParentsScroll = prevParentsRow ? prevParentsRow.scrollLeft : 0;
          const savedMultScroll = prevMultRow ? prevMultRow.scrollLeft : 0;

          const chainHtml = `<div class="parents-row" id="parents-row">
      ${chain
        .map((node, idx) => {
          const label = chainLabel(idx, total, node, expandedUuid);
          const active = String(node.uuid || '').toLowerCase() === String(item.uuid || '').toLowerCase();
          const isMult = !!node.isMulti;
          const isExpanded = isMult && !!expandedUuid && node.uuid === expandedUuid;
          const extraCls =
            (isMult ? (isExpanded ? ' mult-open' : ' mult-anchor') : '') +
            (node.uuid === (panelMultGenUuid || '') ? ' is-gen' : '');
          const fmt = formatTag(node);
          return `<div class="parent-thumb ${active ? 'active' : ''} ${label === 'MAIN' ? 'tip' : ''}${extraCls}"
                       data-puuid="${escapeHtml(node.uuid)}" data-mult="${isMult ? '1' : '0'}"
                       title="${escapeHtml(node.uuid)}${isMult ? ' (MULT — click to show all)' : ''}">
            <img src="${escapeHtml(node.thumb || thumbSrc(node))}" alt="" loading="lazy" decoding="async"
              data-role="parent-thumb" data-fallback-uuid="${escapeHtml(node.uuid)}" data-owner="${escapeHtml(ownerOf(node))}" />
            <span class="pt-fmt">${fmt}</span>
            <div class="pt-label">${escapeHtml(label)}</div>
          </div>`;
        })
        .join('')}
    </div>`;

          let multSection = '';
          panelMultGenUuid = null;
          if (multParents.length > 0 && multExpanded && multAnchor) {
            const gen = multParents.find((n) => n.is_generated);
            if (gen) panelMultGenUuid = gen.uuid;
            multSection = `<div class="parents-section-label">MULTIPLE REFERENCE (${multParents.length})</div>
        <div class="parents-row mult-row" id="mult-row">
          ${multParents
            .map((node) => {
              const lab = node.is_generated ? 'GEN' : 'UPLOAD';
              const active = String(node.uuid || '').toLowerCase() === String(item.uuid || '').toLowerCase();
              return thumbEl(node, lab, active);
            })
            .join('')}
        </div>`;
          }

          const poster = escapeHtml(thumbSrc(item));
          const media = vid
            ? `<div class="video-wrap" data-uuid="${escapeHtml(item.uuid || '')}">
           <img class="modal-body-media video-poster" src="${poster}" alt="" data-role="modal-thumb" />
           <video class="modal-body-media video-el is-pending" controls playsinline muted loop autoplay preload="auto"></video>
           <div class="video-status" hidden></div>
         </div>`
            : `<img class="modal-body-media" src="${poster}" alt="" data-role="modal-thumb" />`;

          const duration = item.duration || '';
          const extTime = item.ext_time || '';
          const promptText = item.prompt || '';

          modalBody.innerHTML = `
      <div class="detail-head"><h2>UUID Information</h2></div>
      <div class="detail-split gi-stack">
        <div class="detail-info">
          <dl class="modal-meta">
            ${origin || originItem.email ? `<dt>Origin</dt><dd class="origin-cell">${originHtml(originItem, origin)}</dd>` : ''}
            ${item.offline ? `<dt>Status</dt><dd><span class="badge offline" style="position:static;display:inline-block">OFFLINE</span> Grok: “Invalid uuid.”${item.offline_at ? ' · ' + escapeHtml(String(item.offline_at).slice(0, 10)) : ''}</dd>` : ''}
            <dt>Type</dt>
            <dd>${escapeHtml(item.file_type || item.kind || '—')}${item.is_extension ? ' · EXT' : ''}</dd>
            <dt>Index Method</dt>
            <dd>${escapeHtml(deriveIndexMethod(item))}</dd>
            ${duration ? `<dt>Duration</dt><dd>${escapeHtml(duration)}</dd>` : ''}
            ${extTime ? `<dt>Extension</dt><dd>${escapeHtml(extTime)}</dd>` : ''}
            <dt>Created</dt><dd>${escapeHtml(formatLocalDate(item.created || item.added_at))}</dd>
            <dt>UUID</dt><dd style="font-family:ui-monospace,monospace;font-size:0.82rem;word-break:break-all">${escapeHtml(item.uuid || '—')}</dd>
          </dl>
          <div class="detail-side">
            <div class="detail-label">Prompt</div>
            <div class="prompt-box" id="prompt-box">${escapeHtml(promptText || '—')}
              <button type="button" class="prompt-copy" id="prompt-copy" title="Copy prompt">Copy</button>
            </div>
            <div class="parents-section-label">PARENTS</div>
            ${chainHtml}
            ${multSection}
          </div>
          <div class="modal-actions" style="justify-content:flex-start">
            <button data-act="imagine" class="primary">Open in Imagine</button>
            <button data-act="download">Download</button>
            ${!item.isParentPeek ? '<button data-act="delete" class="danger">Delete</button>' : ''}
          </div>
        </div>
        <div class="detail-preview">
          ${media}
        </div>
      </div>`;

          watchDetailMedia(String(item.uuid || '').toLowerCase());
          const newParentsRow = modalBody.querySelector('#parents-row');
          const newMultRow = modalBody.querySelector('#mult-row');
          if (newParentsRow) newParentsRow.scrollLeft = savedParentsScroll;
          if (newMultRow) newMultRow.scrollLeft = savedMultScroll;
          requestAnimationFrame(() => {
            const activeEl = modalBody.querySelector('.parent-thumb.active');
            const row = activeEl && activeEl.parentElement;
            if (row) {
              const left = activeEl.offsetLeft - row.offsetLeft;
              const right = left + activeEl.offsetWidth;
              if (left < row.scrollLeft) row.scrollLeft = left;
              else if (right > row.scrollLeft + row.clientWidth) row.scrollLeft = right - row.clientWidth;
            }
          });

          const bindRow = (sel) => {
            modalBody.querySelectorAll(sel).forEach((el) => {
              el.addEventListener('click', (ev) => {
                ev.stopPropagation();
                const pu = el.dataset.puuid;
                if (!pu) return;
                if (el.dataset.mult === '1') {
                  multExpanded = !multExpanded;
                  renderDetailBody(viewItem);
                  return;
                }
                const node =
                  chainItems.find((c) => String(c.uuid).toLowerCase() === String(pu).toLowerCase()) ||
                  multParents.find((c) => String(c.uuid).toLowerCase() === String(pu).toLowerCase()) ||
                  parentCache[String(pu).toLowerCase()] ||
                  parentCache[pu];
                if (!node) return;

                if (el.closest('#mult-row')) {
                  const childPrompt =
                    (tipItem && tipItem.prompt) || (viewItem && !viewItem.isParentPeek ? viewItem.prompt : '') || '';
                  viewItem = Object.assign({}, node, {
                    uuid: node.uuid,
                    thumb: node.thumb || thumbSrc(node),
                    prompt: childPrompt || node.prompt || '',
                    isParentPeek: true,
                    source: node.source || (tipItem && tipItem.source) || ''
                  });
                  renderDetailBody(viewItem);
                  return;
                }

                viewItem = node;
                multExpanded = false;
                renderDetailBody(viewItem);
              });
            });
          };
          bindRow('#parents-row .parent-thumb');
          bindRow('#mult-row .parent-thumb');
          bindParentThumbFallbacks(modalBody);
          const mainImg = modalBody.querySelector('img[data-role="modal-thumb"]');
          if (mainImg) {
            const cands = thumbCandidatesForItem(item);
            let step = 1;
            mainImg.addEventListener('error', function onMainErr() {
              while (step < cands.length && cands[step] === mainImg.src) step++;
              if (step >= cands.length) return mainImg.removeEventListener('error', onMainErr);
              mainImg.src = cands[step++];
            });
          }

          const wrap = modalBody.querySelector('.video-wrap');
          if (wrap) {
            const vidEl = wrap.querySelector('video');
            const statusEl = wrap.querySelector('.video-status');
            const u = String(wrap.dataset.uuid || (item && item.uuid) || '').toLowerCase();
            if (vidEl && u) {
              vidEl.muted = true;
              const setStatus = (t) => {
                if (!statusEl) return;
                statusEl.textContent = t || '';
                statusEl.hidden = !t;
              };
              const posterEl = wrap.querySelector('.video-poster');
              const revealVideo = () => {
                if (!vidEl.isConnected) return;
                vidEl.classList.remove('is-pending');
                if (posterEl) posterEl.classList.add('is-hidden');
                setStatus('');
              };
              const keepPoster = (text) => {
                vidEl.classList.add('is-pending');
                if (posterEl) posterEl.classList.remove('is-hidden');
                setStatus(text);
              };
              vidEl.addEventListener('playing', revealVideo);
              vidEl.addEventListener('loadeddata', () => {
                if (vidEl.currentSrc && vidEl.readyState >= 2) revealVideo();
              });
              vidEl.addEventListener('error', () => {
                if (vidEl.classList.contains('is-pending')) return;
                keepPoster('Video unavailable');
              });
              const playOnce = () => {
                const p = vidEl.play();
                if (p && typeof p.catch === 'function') {
                  p.catch(function () {
                    if (vidEl.readyState >= 2) revealVideo();
                  });
                }
              };
              const trySrc = (url, wait) =>
                new Promise((resolve) => {
                  if (!url) {
                    resolve(false);
                    return;
                  }
                  let settled = false;
                  const onOk = () => {
                    if (settled) return;
                    settled = true;
                    cleanup();
                    resolve(true);
                  };
                  const onErr = () => {
                    if (settled) return;
                    settled = true;
                    cleanup();
                    resolve(false);
                  };
                  const cleanup = () => {
                    vidEl.removeEventListener('loadeddata', onOk);
                    vidEl.removeEventListener('canplay', onOk);
                    vidEl.removeEventListener('error', onErr);
                  };
                  vidEl.addEventListener('loadeddata', onOk, { once: true });
                  vidEl.addEventListener('canplay', onOk, { once: true });
                  vidEl.addEventListener('error', onErr, { once: true });
                  vidEl.src = url;
                  vidEl.load();
                  playOnce();
                  setTimeout(() => {
                    if (!settled) {
                      settled = true;
                      cleanup();
                      resolve(vidEl.readyState >= 2);
                    }
                  }, wait || 8000);
                });

              (async () => {
                setStatus('');
                const localUrl = (item && item.video_url) || (viewItem && viewItem.video_url) || '';
                const resolving = send({ type: 'gallery-resolve-video', uuid: u })
                  .then((r) => (r && r.ok && r.video_url) || null)
                  .catch(() => null);
                const tried = new Set();
                const keyOf = (c) => String(c).split('?')[0];
                const done = (url) => {
                  if (vidEl.readyState >= 2) revealVideo();
                  playOnce();
                  if (viewItem && viewItem.uuid === u) viewItem.video_url = url;
                  if (item && item.uuid === u) item.video_url = url;
                };
                const quick =
                  localUrl && !/\/imagine\/post\//.test(localUrl)
                    ? localUrl
                    : 'https://assets.grok.com/generated/' + u + '/generated_video.mp4';
                if (quick) {
                  tried.add(keyOf(quick));
                  if (await trySrc(quick, 6000)) {
                    done(quick);
                    return;
                  }
                }
                const resolved = await resolving;

                const candidates = [];
                if (resolved) candidates.push(resolved);
                if (localUrl && localUrl !== resolved) candidates.push(localUrl);
                candidates.push(
                  'https://assets.grok.com/generated/' + u + '/generated_video.mp4',
                  'https://assets.grok.com/generated/' + u + '/generated_video_hd.mp4',
                  'https://assets.grok.com/generated/' + u + '/video.mp4',
                  'https://grok.com/imagine/post/' + u + '/video'
                );

                const seen = tried;
                const unique = [];
                for (const c of candidates) {
                  const k = String(c).split('?')[0];
                  if (!c || seen.has(k)) continue;
                  seen.add(k);
                  unique.push(c);
                }

                for (let i = 0; i < unique.length; i++) {
                  if (!vidEl.isConnected) return;
                  const ok = await trySrc(unique[i]);
                  if (ok) {
                    done(unique[i]);
                    return;
                  }
                }
                keepPoster('Video unavailable');
              })();
            }
          }

          const copyBtn = $('#prompt-copy');
          if (copyBtn) {
            copyBtn.onclick = async () => {
              try {
                await navigator.clipboard.writeText(promptText || '');
                copyBtn.textContent = 'Copied';
                setTimeout(() => (copyBtn.textContent = 'Copy'), 1200);
              } catch (_) {
                toast('Copy failed', 'err');
              }
            };
          }

          modalBody.querySelector('[data-act="imagine"]').onclick = () => {
            window.open(`https://grok.com/imagine/post/${item.uuid}`, '_blank', 'noopener');
          };
          modalBody.querySelector('[data-act="download"]').onclick = async () => {
            toast('Downloading…');
            try {
              const r = await send({ type: 'gallery-download', uuid: item.uuid });
              if (r && r.ok) toast(r.filename ? `Saved: ${r.filename}` : 'Download started');
              else toast((r && r.error) || 'Download failed', 'err');
            } catch (e) {
              toast(e.message, 'err');
            }
          };
          const emailBtn = modalBody.querySelector('.origin-email');
          if (emailBtn) {
            emailBtn.onclick = () => {
              const shown = emailBtn.dataset.shown === '1';
              const email = emailBtn.getAttribute('data-email') || '';
              emailBtn.textContent = '[' + (shown ? maskEmail(email) : email) + ']';
              emailBtn.dataset.shown = shown ? '0' : '1';
              emailBtn.title = shown ? 'Click to show the email' : 'Click to hide the email';
            };
          }
          const del = modalBody.querySelector('[data-act="delete"]');
          if (del) {
            del.onclick = async () => {
              if (!confirm('Remove this UUID from the gallery?')) return;
              await send({ type: 'gallery-delete', uuid: tipItem.uuid });
              closeModal();
              toast('Removed');
              loadGallery(true);
            };
          }
        }

        async function buildChain(tip, force) {
          try {
            const res = await send({ type: 'gallery-parent-chain', uuid: tip.uuid, force: !!force });
            if (res && res.ok && Array.isArray(res.chain) && res.chain.length) {
              const chain = res.chain.map(function (n, i) {
                return Object.assign({}, n, { isParentPeek: i > 0 });
              });
              let mult = Array.isArray(res.mult) ? res.mult.slice() : [];
              if (!mult.length) {
                const multNode = chain.find(function (n) {
                  return n.isMulti && Array.isArray(n.multMembers) && n.multMembers.length;
                });
                if (multNode) mult = multNode.multMembers.slice();
              }
              chain.forEach(function (n) {
                parentCache[n.uuid] = n;
              });
              mult.forEach(function (n) {
                parentCache[n.uuid] = n;
              });
              return { chain: chain, mult: mult, fromCache: !!res.fromCache };
            }
          } catch (_) {}
          return {
            chain: [
              Object.assign({}, tip, {
                isParentPeek: false,
                isMulti: false,
                parentUuid: '',
                parentUuids: tip.parents || []
              })
            ],
            mult: []
          };
        }

        function needsMissingData(it) {
          if (!it) return true;
          if (it.fetched === false || it.fetched == null) return true;

          if (!(it.kind || it.file_type || '').trim()) return true;
          if (!(it.created || '').trim()) return true;
          if (isVideo(it) && !it.video_url) return true;
          if (!it.thumb) return true;
          return false;
        }

        async function ensureItemData(uuid, current) {
          let it = current;
          if (!needsMissingData(it)) return it;
          for (let attempt = 0; attempt < 2; attempt++) {
            let answered = false;
            try {
              const r = await send({ type: 'gallery-fill-missing', uuid: uuid });
              if (r && r.ok) {
                answered = true;
                if (r.item) {
                  it = r.item;
                  const idx = items.findIndex((x) => x.uuid === it.uuid);
                  if (idx >= 0) {
                    items[idx] = it;
                    bumpItems();
                  }
                }
              }
            } catch (_) {}
            if (answered) break;
            if (attempt === 0) await new Promise((r) => setTimeout(r, 450));
          }
          return it;
        }

        async function openDetail(uuid) {
          let it = items.find((x) => x.uuid === uuid);
          if (!it) {
            try {
              const r = await send({ type: 'gallery-get', uuid });
              it = r && r.item;
            } catch (_) {}
          }
          if (!it) return;

          const fillMissingPromise = needsMissingData(it) ? ensureItemData(it.uuid, it) : null;

          const token = ++openToken;
          tipItem = it;
          viewItem = it;
          parentCache = { [it.uuid]: it };
          chainItems = [it];
          multParents = [];
          multExpanded = false;
          multAnchor = null;
          panelMultGenUuid = null;

          const tD = performance.now();
          try {
            renderDetailBody(viewItem);
          } catch (e) {
            console.error('[gallery] renderDetailBody', e);
          }
          modal.classList.remove('hidden');
          layoutDetail();
          perf('open-detail', performance.now() - tD, uuid.slice(0, 8));

          if (fillMissingPromise) {
            fillMissingPromise
              .then((fresh) => {
                if (!fresh) return;
                render();
                if (token !== openToken || !viewItem || viewItem.uuid !== fresh.uuid) return;
                const keys = [
                  'prompt',
                  'kind',
                  'file_type',
                  'created',
                  'thumb',
                  'video_url',
                  'index_method',
                  'duration'
                ];
                if (!keys.some((k) => (fresh[k] || '') !== (viewItem[k] || ''))) return;
                viewItem = Object.assign({}, viewItem, fresh, { isParentPeek: false });
                tipItem = viewItem;
                try {
                  renderDetailBody(viewItem);
                } catch (_) {}
              })
              .catch(() => {});
          }

          (async () => {
            try {
              let data = chainCache[uuid];
              if (!data) {
                data = await buildChain(it, false);
                if (data) chainCache[uuid] = data;
              }
              if (token !== openToken || !data) return;
              chainItems = data.chain || [it];
              multParents = data.mult || [];
              (data.chain || []).forEach((n) => {
                parentCache[n.uuid] = n;
              });
              (data.mult || []).forEach((n) => {
                parentCache[n.uuid] = n;
              });
              if (data.chain && data.chain[0] && data.chain[0].uuid === it.uuid) {
                tipItem = Object.assign({}, it, data.chain[0], { isParentPeek: false });
                viewItem = tipItem;
                const idx = items.findIndex((x) => x.uuid === it.uuid);
                if (idx >= 0) {
                  bumpItems();
                  items[idx] = Object.assign({}, items[idx], {
                    prompt: tipItem.prompt || items[idx].prompt,
                    parents: tipItem.parents || items[idx].parents,
                    parent_prompts: tipItem.parent_prompts || items[idx].parent_prompts,
                    parents_meta: tipItem.parents_meta || items[idx].parents_meta,
                    kind: tipItem.kind || items[idx].kind,
                    file_type: tipItem.file_type || items[idx].file_type,
                    thumb: tipItem.thumb || items[idx].thumb,
                    video_url: tipItem.video_url || items[idx].video_url,
                    duration: tipItem.duration || items[idx].duration
                  });
                }
              }
              if (fillMissingPromise) {
                const filledItem = await fillMissingPromise;
                if (token !== openToken) return;
                if (filledItem) {
                  viewItem = Object.assign({}, filledItem, viewItem, {
                    prompt: viewItem.prompt || filledItem.prompt,
                    video_url: viewItem.video_url || filledItem.video_url,
                    index_method: filledItem.index_method || viewItem.index_method
                  });
                  tipItem = viewItem;
                }
              }
              const tP = performance.now();
              renderDetailBody(viewItem);
              perf(
                'parents-render',
                performance.now() - tP,
                (chainItems.length || 0) + ' nodes' + (data.fromCache ? ' (cached)' : '')
              );
            } catch (e) {
              console.error('[gallery] parent chain', e);
            }
          })();
        }

        const sessionBtn = document.getElementById('session-btn');
        const sessionMenu = document.getElementById('session-menu');
        if (sessionBtn && sessionMenu) {
          sessionBtn.addEventListener('click', (ev) => {
            ev.stopPropagation();
            sessionMenu.classList.toggle('hidden');
          });
          document.addEventListener('click', (ev) => {
            if (!sessionMenu.contains(ev.target) && ev.target !== sessionBtn) {
              sessionMenu.classList.add('hidden');
            }
          });
          sessionMenu.addEventListener('click', async (ev) => {
            if (ev.target.closest('#sync-account-btn')) {
              ev.preventDefault();
              ev.stopPropagation();
              syncAccount();
              return;
            }
            if (ev.target.closest('.dd-sync, .dd-section-label, .dd-empty')) {
              ev.stopPropagation();
              return;
            }
            const del = ev.target.closest('[data-del-email]');
            if (del) {
              ev.preventDefault();
              ev.stopPropagation();
              const em = del.getAttribute('data-del-email');
              const label = emailLabel(em);
              if (!confirm('Delete email session "' + label + '" and all its UUIDs?')) return;
              try {
                const r = await send({ type: 'gallery-delete-email', email: em });
                if (r && r.ok) {
                  await send({ type: 'accounts-remove', email: em });
                  toast('Removed ' + (r.removed || 0) + ' from ' + label);
                  sessionMode = 'detections';
                  selected.clear();
                  sessionMenu.classList.add('hidden');
                  await loadGallery(true);
                } else toast((r && r.error) || 'Delete failed', 'err');
              } catch (e) {
                toast(e.message, 'err');
              }
              return;
            }
            const item = ev.target.closest('[data-session]');
            if (!item) return;
            const val = item.getAttribute('data-session') || 'detections';
            sessionMode = val;
            selected.clear();
            currentPage = 1;
            updateBulkBtn();
            setSessionLabel();
            sessionMenu.classList.add('hidden');
            rebuildSessionMenu();
            render(true);
          });
        }
        function setSyncStatus(text, running) {
          syncState = { running: !!running, text: text || '' };
          const st = document.getElementById('sync-status');
          const btn = document.getElementById('sync-account-btn');
          if (st) {
            st.textContent = syncState.text;
            st.classList.toggle('hidden', !syncState.text);
          }
          if (btn) {
            btn.disabled = syncState.running;
            const label = btn.querySelector('span');
            if (label) label.textContent = syncState.running ? 'Syncing…' : 'Sync account';
          }
        }

        function formatSyncProgress(p) {
          p = p || {};
          const found = p.found != null ? p.found : p.total || 0;
          if (p.phase === 'lineage') return `Reading parents (${p.done || 0}/${p.total || 0}) · ${found} UUIDs found`;
          if (p.phase === 'filter-leaves') return `Filtering tree tips · ${p.leaves || 0} tips of ${found} UUIDs`;
          if (p.phase === 'retry')
            return `Retrying uncertain UUIDs (round ${p.round || 1}: ${p.done || 0}/${p.total || 0}) · ${(p.images || 0) + (p.videos || 0)} added`;
          if (p.phase === 'register')
            return `Registering (${p.done || 0}/${p.total || 0}) · ${(p.images || 0) + (p.videos || 0)} added`;
          return (
            `Listing account media${p.label ? ` (${p.label})` : ''} · ${found} UUIDs found` +
            (p.pages ? ` · page ${p.pages}` : '')
          );
        }

        try {
          chrome.runtime.onMessage.addListener((msg) => {
            if (msg && msg.type === 'sync-progress' && syncState.running)
              setSyncStatus(formatSyncProgress(msg.progress), true);
          });
        } catch (_) {}

        function alreadyRegisteredMessage(email) {
          return (
            `The account ${email} is already registered, so nothing was registered.\n\n` +
            `To register another account, log into Grok with that other account and press Sync account again.`
          );
        }

        async function syncAccount() {
          if (syncState.running) return;
          setSyncStatus('Reading the account logged in on Grok…', true);
          let who = null;
          try {
            who = await send({ type: 'account-email' });
          } catch (e) {
            who = { ok: false, error: e.message };
          }
          const email = who && who.email ? String(who.email).toLowerCase() : '';
          if (!email) {
            setSyncStatus('Could not read the account email. Log into grok.com and try again.', false);
            toast('Could not read the Grok account email', 'err');
            return;
          }
          if (who.registered) {
            setSyncStatus(`${email} is already registered.`, false);
            alert(alreadyRegisteredMessage(email));
            return;
          }
          if (
            !confirm(
              (who.partial
                ? `The account ${email} was synced by an older version and may be incomplete. Sync it again now?`
                : `Do you really want to register the account ${email}?`) +
                `\n\nEvery UUID of this account will be fetched and handed to the gallery, which keeps only tree tips and never keeps External Media Uploads. This can take several minutes on large accounts.`
            )
          ) {
            setSyncStatus('', false);
            return;
          }
          setSyncStatus('Listing account media…', true);
          let r = null;
          try {
            r = await send({ type: 'sync-account', email: email });
          } catch (e) {
            r = { ok: false, error: e.message };
          }
          if (r && r.already) {
            setSyncStatus(`${email} is already registered.`, false);
            alert(alreadyRegisteredMessage(email));
            return;
          }
          if (!r || !r.ok) {
            setSyncStatus('Sync failed: ' + ((r && r.error) || 'unknown error'), false);
            toast((r && r.error) || 'Sync failed', 'err');
            return;
          }
          setSyncStatus(
            `${email} registered · ${r.totalListed || 0} UUIDs fetched from ${r.pages || 0} pages · ${r.accepted || 0} tips kept (${r.images || 0} images · ${r.videos || 0} videos) · ${r.prunedParents || 0} parents and ${r.skippedUploads || 0} External Media Uploads left out` +
              (r.complete === false ? ' · listing was interrupted, press Sync account again to finish' : ''),
            false
          );
          toast(`Account registered · ${r.accepted || 0} UUIDs`);
          await loadGallery(true);
        }

        rebuildSessionMenu();

        const typeSelect = document.getElementById('type-select');
        if (typeSelect) {
          typeSelect.value = 'all';
          typeSelect.addEventListener('change', () => {
            typeMode = typeSelect.value || 'all';
            currentPage = 1;
            render(true);
          });
        }
        const tagSelect = document.getElementById('tag-select');
        if (tagSelect) {
          tagSelect.value = 'all';
          tagSelect.addEventListener('change', () => {
            tagMode = tagSelect.value || 'all';
            currentPage = 1;
            render(true);
          });
        }
        // Type / Tags: the native <select> stays as the state holder; the visible menu is the gallery's
        // own dropdown, so the hovered option is never painted with the system's blue highlight.
        function nativeToDropdown(sel) {
          if (!sel || sel.dataset.giDropdown) return;
          sel.dataset.giDropdown = '1';
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'dd-btn';
          btn.id = sel.id + '-btn';
          btn.setAttribute('aria-haspopup', 'listbox');
          btn.innerHTML = '<span class="dd-sel-label"></span><span class="dd-caret">\u25be</span>';
          const menu = document.createElement('div');
          menu.className = 'dd-menu hidden';
          menu.id = sel.id + '-menu';
          menu.setAttribute('role', 'listbox');
          sel.classList.add('hidden');
          sel.after(btn, menu);
          const paint = () => {
            const cur = sel.options[sel.selectedIndex];
            btn.querySelector('.dd-sel-label').textContent = cur ? cur.text : '';
            menu.innerHTML = Array.from(sel.options)
              .map(
                (o) =>
                  `<button type="button" class="dd-item${o.value === sel.value ? ' active' : ''}" data-value="${escapeHtml(o.value)}">` +
                  `<span class="dd-item-label">${escapeHtml(o.text)}</span></button>`
              )
              .join('');
          };
          paint();
          btn.addEventListener('click', (ev) => {
            ev.preventDefault();
            ev.stopPropagation();
            const open = menu.classList.contains('hidden');
            document.querySelectorAll('.dd-menu').forEach((m) => m.classList.add('hidden'));
            if (open) menu.classList.remove('hidden');
          });
          menu.addEventListener('click', (ev) => {
            const it = ev.target.closest('[data-value]');
            if (!it) return;
            ev.preventDefault();
            ev.stopPropagation();
            const v = it.getAttribute('data-value');
            menu.classList.add('hidden');
            if (v !== sel.value) {
              sel.value = v;
              sel.dispatchEvent(new Event('change'));
            }
            paint();
          });
          document.addEventListener('click', (ev) => {
            if (!menu.contains(ev.target) && !btn.contains(ev.target)) menu.classList.add('hidden');
          });
          sel.addEventListener('change', paint);
        }
        nativeToDropdown(typeSelect);
        nativeToDropdown(tagSelect);
        const SORT_LABELS = { registered: 'Registration Date', created: 'Creation Date' };
        const sortBtn = document.getElementById('sort-btn');
        const sortMenu = document.getElementById('sort-menu');
        function paintSort() {
          const lab = document.getElementById('sort-btn-label');
          const dirEl = document.getElementById('sort-dir');
          if (lab) lab.textContent = SORT_LABELS[sortMode] || SORT_LABELS.registered;
          if (dirEl) {
            dirEl.textContent = sortDir === 'asc' ? '\u2191 Oldest' : '\u2193 Newest';
            dirEl.title = sortDir === 'asc' ? 'Oldest first' : 'Newest first';
          }
          if (sortMenu) {
            sortMenu.innerHTML = Object.keys(SORT_LABELS)
              .map((k) => {
                const on = k === sortMode;
                const dir = on ? (sortDir === 'asc' ? '\u2191 Oldest' : '\u2193 Newest') : '';
                return (
                  `<button type="button" class="dd-item${on ? ' active' : ''}" data-sort="${k}" title="${on ? 'Pick again to reverse' : ''}">` +
                  `<span class="dd-item-label">${SORT_LABELS[k]}</span><span class="dd-dir">${dir}</span></button>`
                );
              })
              .join('');
          }
        }
        if (sortBtn && sortMenu) {
          paintSort();
          sortBtn.addEventListener('click', (ev) => {
            ev.stopPropagation();
            sortMenu.classList.toggle('hidden');
          });
          document.addEventListener('click', (ev) => {
            if (!sortMenu.contains(ev.target) && !sortBtn.contains(ev.target)) sortMenu.classList.add('hidden');
          });
          sortMenu.addEventListener('click', (ev) => {
            const it = ev.target.closest('[data-sort]');
            if (!it) return;
            ev.stopPropagation();
            const k = it.getAttribute('data-sort') || 'registered';
            if (k === sortMode) sortDir = sortDir === 'asc' ? 'desc' : 'asc';
            else {
              sortMode = k;
              sortDir = 'desc';
            }
            paintSort();
            sortMenu.classList.add('hidden');
            currentPage = 1;
            render(true);
          });
        }

        const bulkDel = document.getElementById('btn-bulk-delete');
        if (bulkDel) {
          bulkDel.addEventListener('click', async () => {
            const n = selected.size;
            if (!n) return;
            if (!confirm('Delete ' + n + ' selected UUID(s) from the gallery?')) return;
            try {
              const r = await send({ type: 'gallery-delete-batch', uuids: Array.from(selected) });
              if (r && r.ok) {
                toast('Deleted ' + (r.removed || n));
                clearSelection();
                await loadGallery(true);
              } else toast((r && r.error) || 'Bulk delete failed', 'err');
            } catch (e) {
              toast(e.message, 'err');
            }
          });
        }

        const selBtn = document.getElementById('btn-select');
        if (selBtn) {
          selBtn.addEventListener('click', () => {
            if (selectMode || selected.size > 0) {
              clearSelection();
            } else {
              selectMode = true;
              updateBulkBtn();
              toast('Select mode: click cards, or use Ctrl/Shift. Esc or Cancel to exit.');
            }
          });
        }

        document.addEventListener('keydown', (e) => {
          if (e.key === 'Escape' && (selectMode || selected.size > 0)) {
            const t = e.target;
            if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return;
            clearSelection();
          }
        });
        document.addEventListener(
          'click',
          (e) => {
            if (!(selectMode || selected.size > 0)) return;
            const card = e.target && e.target.closest && e.target.closest('.card');
            const inToolbar =
              e.target &&
              e.target.closest &&
              (e.target.closest('.topbar') ||
                e.target.closest('.toolbar') ||
                e.target.closest('#btn-select') ||
                e.target.closest('#btn-bulk-delete'));
            if (!card && !inToolbar) clearSelection();
          },
          true
        );

        let searchTimer = null;
        searchEl.addEventListener('input', () => {
          clearTimeout(searchTimer);
          searchTimer = setTimeout(() => {
            const tS = performance.now();
            filter = searchEl.value || '';
            currentPage = 1;
            render();
            perf('search', performance.now() - tS, JSON.stringify(filter) + ' → ' + filteredList().length);
          }, 200);
        });

        function closeModal() {
          modal.classList.add('hidden');
          openToken++;
          try {
            modalBody.querySelectorAll('video').forEach((v) => {
              try {
                v.pause();
              } catch (_) {}
              v.removeAttribute('src');
              try {
                v.load();
              } catch (_) {}
            });
          } catch (_) {}
        }
        $('#modal-close').onclick = closeModal;
        modal.querySelector('.modal-backdrop').onclick = closeModal;
        document.addEventListener('keydown', (ev) => {
          if (ev.key === 'Escape' && !modal.classList.contains('hidden')) closeModal();
        });

        function extractUuidsFromText(text) {
          const found = new Set();
          UUID_RE.lastIndex = 0;
          let m;
          const s = String(text || '');
          while ((m = UUID_RE.exec(s)) !== null) {
            if (UUID_STRICT.test(m[0])) found.add(m[0].toLowerCase());
          }
          return [...found];
        }

        async function extractUuidsFromBinary(file) {
          const found = new Set();
          extractUuidsFromText(file.name || '').forEach((u) => found.add(u));
          try {
            const max = Math.min(file.size, 2 * 1024 * 1024);
            const buf = await file.slice(0, max).arrayBuffer();
            const bytes = new Uint8Array(buf);
            let ascii = '';
            const chunk = 0x8000;
            for (let i = 0; i < bytes.length; i += chunk) {
              ascii += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
            }
            extractUuidsFromText(ascii).forEach((u) => found.add(u));
          } catch (_) {}
          return [...found];
        }

        function isGalleryBackup(obj) {
          return (
            obj &&
            typeof obj === 'object' &&
            obj.magic === 'GrokInfernoGalleryBackup' &&
            obj.items &&
            typeof obj.items === 'object'
          );
        }

        const BACKUP_MAGIC = 'GrokInfernoGalleryBackup';
        const UUID_ONLY = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

        function itemsToMap(list) {
          const out = {};
          (Array.isArray(list) ? list : []).forEach((it) => {
            if (!it || typeof it !== 'object') return;
            const u = String(it.uuid || it.id || '').toLowerCase();
            if (UUID_ONLY.test(u)) out[u] = Object.assign({}, it, { uuid: u });
          });
          return out;
        }

        function coerceBackup(data) {
          if (!data || typeof data !== 'object') return null;
          if (Array.isArray(data)) {
            const items = itemsToMap(data);
            return Object.keys(items).length ? { magic: BACKUP_MAGIC, version: 2, items } : null;
          }
          if (Array.isArray(data.items)) {
            const items = itemsToMap(data.items);
            if (!Object.keys(items).length) return null;
            return Object.assign({}, data, { magic: BACKUP_MAGIC, items });
          }
          if (isGalleryBackup(data)) return data;
          if (data.items && typeof data.items === 'object') {
            const keys = Object.keys(data.items);
            if (keys.length && keys.every((k) => UUID_ONLY.test(k)))
              return Object.assign({}, data, { magic: BACKUP_MAGIC });
          }
          return null;
        }

        function parseCsvRows(text) {
          const rows = [];
          let row = [];
          let cell = '';
          let quoted = false;
          const src = String(text || '').replace(/^\uFEFF/, '');
          for (let i = 0; i < src.length; i++) {
            const ch = src[i];
            if (quoted) {
              if (ch === '"' && src[i + 1] === '"') {
                cell += '"';
                i++;
              } else if (ch === '"') quoted = false;
              else cell += ch;
            } else if (ch === '"') quoted = true;
            else if (ch === ',') {
              row.push(cell);
              cell = '';
            } else if (ch === '\n' || ch === '\r') {
              if (ch === '\r' && src[i + 1] === '\n') i++;
              row.push(cell);
              rows.push(row);
              row = [];
              cell = '';
            } else cell += ch;
          }
          if (cell || row.length) {
            row.push(cell);
            rows.push(row);
          }
          return rows;
        }

        function csvToBackup(text) {
          const rows = parseCsvRows(text);
          if (rows.length < 2) return null;
          const head = rows[0].map((h) =>
            String(h || '')
              .trim()
              .toLowerCase()
          );
          const col = (n) => head.indexOf(n);
          const iu = col('uuid');
          const is = col('source');
          if (iu === -1 || is === -1) return null;
          const pick = (r, n) => {
            const i = col(n);
            return i === -1 ? '' : String(r[i] || '').trim();
          };
          const items = {};
          rows.slice(1).forEach((r) => {
            const u = String(r[iu] || '')
              .trim()
              .toLowerCase();
            if (!UUID_ONLY.test(u)) return;
            const it = { uuid: u, source: String(r[is] || '').trim() };
            const kind = pick(r, 'kind');
            if (kind)
              it.kind = /^(video|mp4)$/i.test(kind) ? 'Video' : /^(image|jpg|png|webp)$/i.test(kind) ? 'Image' : kind;
            const prompt = pick(r, 'prompt');
            if (prompt) it.prompt = prompt;
            const at = pick(r, 'added_at');
            if (at) it.added_at = at;
            const created = pick(r, 'created');
            if (created) it.created = created;
            const email = pick(r, 'email');
            if (email) it.email = email;
            const site = pick(r, 'origin_site');
            if (site) {
              const o = { site };
              ['user', 'nick', 'id', 'url'].forEach((k) => {
                const v = pick(r, 'origin_' + k);
                if (v) o[k] = v;
              });
              it.origin = o;
            }
            items[u] = it;
          });
          return Object.keys(items).length ? { magic: BACKUP_MAGIC, version: 2, items, from_csv: true } : null;
        }

        function backupAccounts(backup) {
          const emails = new Set();
          Object.values(backup.items || {}).forEach((it) => {
            const em = String((it && it.email) || '')
              .toLowerCase()
              .trim();
            if (em) emails.add(em);
          });
          const listed = Array.isArray(backup.accounts) ? backup.accounts.filter((a) => a && a.email) : [];
          const out = listed.filter((a) => emails.has(String(a.email).toLowerCase().trim()));
          const have = new Set(out.map((a) => String(a.email).toLowerCase().trim()));
          emails.forEach((em) => {
            if (!have.has(em)) out.push({ email: em, at: Date.now(), n: 0, v: 2, full: false });
          });
          return out;
        }

        async function restoreGalleryBackup(backup) {
          const r = await send({ type: 'gallery-restore-backup', backup: backup });
          if (!r || !r.ok) throw new Error((r && r.error) || 'Restore failed');
          const accounts = backupAccounts(backup);
          if (accounts.length) {
            try {
              await send({ type: 'accounts-merge', accounts });
              await loadSyncedAccounts();
            } catch (_) {}
          }
          return r;
        }

        async function processImportFiles(fileList) {
          const files = [...fileList];
          if (!files.length) return;
          const progress = $('#import-progress');
          progress.classList.remove('hidden');

          for (const file of files) {
            const name = (file.name || '').toLowerCase();
            const type = (file.type || '').toLowerCase();
            const isJson = type.includes('json') || /\.json$/i.test(name);
            const isCsv = type.includes('csv') || /\.csv$/i.test(name);
            if (!isJson && !isCsv) continue;
            let backup = null;
            try {
              progress.textContent = `Reading backup: ${file.name}`;
              const text = await file.text();
              if (isJson) {
                try {
                  backup = coerceBackup(JSON.parse(text));
                } catch (e) {
                  console.warn('[gallery] backup parse', e);
                }
              } else backup = csvToBackup(text);
            } catch (e) {
              console.warn('[gallery] backup read', e);
            }
            if (!backup) continue;
            try {
              progress.textContent = `Restoring ${Object.keys(backup.items).length} UUID(s)…`;
              const r = await restoreGalleryBackup(backup);
              toast(`Backup restored · +${r.added || 0} new · ${r.updated || 0} updated · total ${r.total || 0}`);
              importChoice.classList.add('hidden');
              progress.classList.add('hidden');
              loadGallery(true);
            } catch (e) {
              toast(`Backup restore failed: ${e.message}`, 'err');
              progress.classList.add('hidden');
            }
            return;
          }

          const all = new Set();
          let i = 0;
          for (const file of files) {
            i++;
            progress.textContent = `Scanning ${i}/${files.length}: ${file.name}`;
            const name = (file.name || '').toLowerCase();
            const type = (file.type || '').toLowerCase();
            let uuids = [];
            if (type.startsWith('text/') || /\.(txt|csv|json|log|md|tsv)$/i.test(name)) {
              try {
                uuids = extractUuidsFromText(await file.text());
              } catch (_) {
                uuids = extractUuidsFromText(file.name);
              }
            } else {
              uuids = await extractUuidsFromBinary(file);
            }
            uuids.forEach((u) => all.add(u));
          }
          progress.textContent = `Found ${all.size} UUID(s). Registering…`;
          if (!all.size) {
            toast('No UUIDs found', 'err');
            progress.classList.add('hidden');
            return;
          }
          try {
            const batch = [...all].map((uuid) => ({ uuid, source: 'Import' }));
            const r = await send({ type: 'gallery-add-batch', source: 'Import', items: batch });
            const count = (r && r.count) || batch.length;
            toast(`${count} UUID(s) imported`);
            importChoice.classList.add('hidden');
            progress.classList.add('hidden');
            loadGallery(true);
          } catch (e) {
            toast(e.message, 'err');
            progress.classList.add('hidden');
          }
        }

        const HOVER_DELAY_MS = 150;
        const hoverOk = new Map();
        const hoverBad = new Set();
        const hoverResolved = new Map();
        let hoverCard = null,
          hoverTimer = null,
          hoverVid = null,
          hoverGen = 0;
        function hoverItem(u) {
          for (let i = 0; i < items.length; i++) if (String(items[i].uuid || '').toLowerCase() === u) return items[i];
          return null;
        }
        function hoverCandidates(it, u) {
          const out = [];
          const own = ownerOf(it);
          if (hoverOk.has(u)) out.push(hoverOk.get(u));
          if (it && it.video_url) out.push(it.video_url);
          if (own) {
            out.push(`https://assets.grok.com/users/${own}/generated/${u}/generated_video.mp4`);
            out.push(`https://assets.grok.com/users/${own}/generated/${u}/generated_video_hd.mp4`);
          }
          return out;
        }
        function stopHover() {
          clearTimeout(hoverTimer);
          hoverTimer = null;
          hoverGen++;
          const v = hoverVid;
          hoverVid = null;
          hoverCard = null;
          if (v) {
            try {
              v.pause();
            } catch (_) {}
            try {
              v.removeAttribute('src');
              v.load();
            } catch (_) {}
            try {
              v.remove();
            } catch (_) {}
          }
        }
        function tryHoverSrc(v, url, gen) {
          return new Promise((resolve) => {
            if (gen !== hoverGen) return resolve(false);
            let done = false;
            const fin = (ok) => {
              if (done) return;
              done = true;
              clearTimeout(t);
              v.removeEventListener('playing', onOk);
              v.removeEventListener('error', onErr);
              resolve(ok);
            };
            const onOk = () => fin(true);
            const onErr = () => fin(false);
            const t = setTimeout(() => fin(false), 7000);
            v.addEventListener('playing', onOk);
            v.addEventListener('error', onErr);
            v.src = url;
            const p = v.play();
            if (p && typeof p.catch === 'function') p.catch(() => {});
          });
        }
        async function startHover(card) {
          const u = String(card.getAttribute('data-uuid') || '').toLowerCase();
          const it = hoverItem(u);
          if (!u || !it || !isVideo(it) || hoverBad.has(u)) return;
          const media = card.querySelector('.card-media');
          if (!media) return;
          const gen = ++hoverGen;
          const v = document.createElement('video');
          v.className = 'card-hover-video';
          v.muted = true;
          v.defaultMuted = true;
          v.loop = true;
          v.playsInline = true;
          v.setAttribute('muted', '');
          v.setAttribute('playsinline', '');
          v.preload = 'none';
          v.disablePictureInPicture = true;
          media.appendChild(v);
          hoverVid = v;
          const tried = new Set();
          const attempt = async (list) => {
            for (const url of list) {
              const k = String(url || '').split('?')[0];
              if (!url || tried.has(k)) continue;
              tried.add(k);
              if (gen !== hoverGen) return true;
              if (await tryHoverSrc(v, url, gen)) {
                if (gen !== hoverGen) return true;
                hoverOk.set(u, url);
                v.classList.add('is-playing');
                return true;
              }
            }
            return false;
          };
          if (await attempt(hoverCandidates(it, u))) return;
          if (gen !== hoverGen) return;
          if (!hoverResolved.has(u)) {
            hoverResolved.set(
              u,
              send({ type: 'gallery-resolve-video', uuid: u })
                .then((r) => (r && r.ok && r.video_url) || null)
                .catch(() => null)
            );
          }
          const url = await hoverResolved.get(u);
          if (gen !== hoverGen) return;
          if (url && (await attempt([url, `https://assets.grok.com/generated/${u}/generated_video.mp4`]))) return;
          if (gen !== hoverGen) return;
          hoverBad.add(u);
          stopHover();
        }
        if (grid) {
          grid.addEventListener('mouseover', (ev) => {
            const card = ev.target && ev.target.closest && ev.target.closest('.card');
            if (!card || card === hoverCard) return;
            stopHover();
            hoverCard = card;
            hoverTimer = setTimeout(() => {
              hoverTimer = null;
              if (hoverCard === card && card.isConnected) startHover(card).catch(() => stopHover());
            }, HOVER_DELAY_MS);
          });
          grid.addEventListener('mouseout', (ev) => {
            if (!hoverCard) return;
            const to = ev.relatedTarget;
            if (to && hoverCard.contains(to)) return;
            stopHover();
          });
          document.addEventListener('visibilitychange', () => {
            if (document.hidden) stopHover();
          });
        }

        const logo = document.getElementById('gallery-logo');
        if (logo) {
          logo.addEventListener('error', () => {
            logo.style.display = 'none';
          });
        }

        let kicked = new Set();
        function kickVisibleIncomplete() {
          const page = pageSlice(filteredList());
          const want = [];
          page.forEach((it) => {
            const u = String(it.uuid || '').toLowerCase();
            const pending =
              it.fetched !== true || (it.done !== 1 && !it.gaveup && !(it.att && it.att.next > Date.now()));
            if (!kicked.has(u) && pending) {
              kicked.add(u);
              want.push(u);
            }
          });
          if (want.length) send({ type: 'gallery-kick', uuids: want }).catch(() => {});
        }

        $('#btn-import').onclick = () => {
          $('#import-progress').classList.add('hidden');
          importChoice.classList.remove('hidden');
        };
        $('#import-choice-close').onclick = () => importChoice.classList.add('hidden');
        importChoice.querySelector('.modal-backdrop').onclick = () => importChoice.classList.add('hidden');
        $('#import-files-btn').onclick = () => {
          const inp = $('#import-picker');
          inp.value = '';
          inp.click();
        };
        $('#import-folder-btn').onclick = () => {
          const inp = $('#import-folder');
          inp.value = '';
          inp.click();
        };
        const UUID_TEXT_RE =
          /(?<![0-9a-f-])[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}(?![0-9a-f-])/gi;
        function uuidsInText(s) {
          const out = new Set();
          (String(s || '').match(UUID_TEXT_RE) || []).forEach((u) => out.add(u.toLowerCase()));
          return [...out];
        }
        const impText = $('#import-text');
        const impTextBtn = $('#import-text-btn');
        const impTextRes = $('#import-text-result');
        function refreshImportText() {
          const n = uuidsInText(impText.value).length;
          $('#import-text-count').textContent = n === 1 ? '1 UUID' : n + ' UUIDs';
          impTextBtn.disabled = !n || impTextBtn.dataset.busy === '1';
        }
        impText.addEventListener('input', refreshImportText);
        impText.addEventListener('keydown', (e) => {
          e.stopPropagation();
          if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
            e.preventDefault();
            if (!impTextBtn.disabled) impTextBtn.click();
          }
        });
        impTextBtn.addEventListener('click', async () => {
          const list = uuidsInText(impText.value);
          if (!list.length) return;
          impTextBtn.dataset.busy = '1';
          impTextBtn.disabled = true;
          impTextRes.classList.remove('hidden');
          const reasons = {};
          let accepted = 0,
            failed = 0;
          try {
            for (let i = 0; i < list.length; i += 200) {
              impTextRes.textContent = `Checking ${Math.min(i + 200, list.length)}/${list.length}\u2026`;
              const chunk = list.slice(i, i + 200).map((uuid) => ({ uuid, source: 'Import' }));
              const r = await send({ type: 'gallery-add-batch', source: 'Import', items: chunk });
              if (!r || !r.ok) {
                failed += chunk.length;
                continue;
              }
              accepted += r.accepted || 0;
              Object.keys(r.reasons || {}).forEach((k) => {
                reasons[k] = (reasons[k] || 0) + r.reasons[k];
              });
            }
          } catch (e) {
            failed = list.length - accepted;
          }
          const already = reasons['already registered'] || 0;
          delete reasons['already registered'];
          const rejTotal = Object.keys(reasons).reduce((a, k) => a + reasons[k], 0) + failed;
          if (failed) reasons['error'] = (reasons['error'] || 0) + failed;
          const LABEL = {
            'External Media Upload': 'External Media Upload',
            'is parent of another UUID': 'parent of another UUID (only tips are kept)',
            'deleted by you': 'deleted by you',
            'no API response': 'not found on Grok / no API answer',
            'asset missing': 'not found on Grok',
            'deleted / moderated': 'deleted / moderated on Grok',
            'EXIF uncertain': 'could not verify (EXIF)'
          };
          impTextRes.innerHTML =
            `<div><span class="ok">Registered: <b>${accepted}</b></span> \u00b7 Already in gallery: <b>${already}</b> \u00b7 <span class="${rejTotal ? 'bad' : ''}">Rejected: <b>${rejTotal}</b></span></div>` +
            (rejTotal
              ? `<ul>${Object.keys(reasons)
                  .map((k) => `<li>${escapeHtml(LABEL[k] || k)}: <b>${reasons[k]}</b></li>`)
                  .join('')}</ul>`
              : '');
          toast(
            `${accepted} registered \u00b7 ${already} already \u00b7 ${rejTotal} rejected`,
            accepted || already ? undefined : 'err'
          );
          delete impTextBtn.dataset.busy;
          if (accepted) impText.value = '';
          refreshImportText();
          if (accepted) loadGallery(true);
        });
        $('#import-picker').addEventListener('change', (e) => {
          if (e.target.files && e.target.files.length) processImportFiles(e.target.files);
        });
        $('#import-folder').addEventListener('change', (e) => {
          if (e.target.files && e.target.files.length) processImportFiles(e.target.files);
        });

        async function exportBackup(includeBackups) {
          const withBk = includeBackups !== false;
          const r = await send({ type: 'gallery-export-backup', includeBackups: withBk });
          if (!r || !r.ok || !r.backup) throw new Error((r && r.error) || 'Export failed');
          try {
            r.backup.script_version = typeof GM_info !== 'undefined' && GM_info.script ? GM_info.script.version : '';
          } catch (_) {}
          if (withBk && Array.isArray(r.backup.sessions) && r.backup.sessions.length) {
            try {
              const acc = await send({ type: 'accounts-list' });
              const ses = new Set(r.backup.sessions);
              r.backup.accounts = (acc && Array.isArray(acc.accounts) ? acc.accounts : []).filter(
                (a) => a && ses.has(a.email)
              );
            } catch (_) {}
          }
          const blob = new Blob([JSON.stringify(r.backup, null, 0)], {
            type: 'application/json;charset=utf-8'
          });
          const a = document.createElement('a');
          a.href = URL.createObjectURL(blob);
          const day = new Date().toISOString().slice(0, 10);
          a.download = withBk ? `grok-inferno-backup-${day}-with-backups.json` : `grok-inferno-backup-${day}.json`;
          a.click();
          setTimeout(() => URL.revokeObjectURL(a.href), 8000);
          const n = Object.keys(r.backup.items || {}).length;
          return n;
        }

        function exportCsv() {
          const bom = '\uFEFF';
          const lines = [
            'uuid,source,kind,prompt,added_at,created,email,origin_site,origin_user,origin_nick,origin_id,origin_url'
          ];
          items.forEach((it) => {
            const o = (it && it.origin) || {};
            const cells = [
              it.uuid,
              it.source || '',
              it.kind || it.file_type || '',
              it.prompt || '',
              it.added_at || '',
              it.created || '',
              it.email || '',
              o.site || '',
              o.user || '',
              o.nick || '',
              o.id || '',
              o.url || ''
            ].map((c) => `"${String(c).replace(/"/g, '""')}"`);
            lines.push(cells.join(','));
          });
          const blob = new Blob([bom + lines.join('\r\n')], { type: 'text/csv;charset=utf-8' });
          const a = document.createElement('a');
          a.href = URL.createObjectURL(blob);
          a.download = `grok-inferno-gallery-${new Date().toISOString().slice(0, 10)}.csv`;
          a.click();
          setTimeout(() => URL.revokeObjectURL(a.href), 5000);
        }

        const exportChoice = $('#export-choice');
        const exportInc = $('#export-include-backups');
        function exportCounts() {
          let det = 0,
            bk = 0;
          const ses = new Set();
          items.forEach((it) => {
            const em = String((it && it.email) || '')
              .toLowerCase()
              .trim();
            if (em) {
              bk++;
              ses.add(em);
            } else det++;
          });
          return { det, bk, ses: ses.size };
        }
        function refreshExportChoice() {
          const c = exportCounts();
          $('#export-count-det').textContent = `Registered UUIDs: ${c.det}`;
          $('#export-count-bk').textContent = c.bk
            ? `(${c.bk} UUID(s) · ${c.ses} account${c.ses === 1 ? '' : 's'})`
            : '(no synced accounts yet)';
          exportInc.disabled = !c.bk;
          if (!c.bk) exportInc.checked = false;
          $('#export-opt-wrap').classList.toggle('is-off', !c.bk);
          $('#export-go-btn').disabled = !(c.det || (c.bk && exportInc.checked));
        }
        exportInc.addEventListener('change', refreshExportChoice);
        $('#btn-export').onclick = () => {
          if (!items.length) {
            toast('Nothing to export', 'err');
            return;
          }
          refreshExportChoice();
          exportChoice.classList.remove('hidden');
        };
        $('#export-choice-close').onclick = () => exportChoice.classList.add('hidden');
        exportChoice.querySelector('.modal-backdrop').onclick = () => exportChoice.classList.add('hidden');
        $('#export-go-btn').onclick = async () => {
          const withBk = !!exportInc.checked && !exportInc.disabled;
          try {
            const n = await exportBackup(withBk);
            exportChoice.classList.add('hidden');
            toast(withBk ? `Backup exported · ${n} UUID(s) (with synced accounts)` : `Backup exported · ${n} UUID(s)`);
          } catch (e) {
            toast((e && e.message) || 'Export failed', 'err');
          }
        };

        const clearChoice = $('#clear-choice');
        $('#btn-clear').onclick = () => clearChoice.classList.remove('hidden');
        $('#clear-choice-close').onclick = () => clearChoice.classList.add('hidden');
        clearChoice.querySelector('.modal-backdrop').onclick = () => clearChoice.classList.add('hidden');
        $('#clear-save-btn').onclick = async () => {
          try {
            await exportBackup(true);
          } catch (_) {
            exportCsv();
          }
          await send({ type: 'gallery-clear' });
          idbClearThumbs();
          goodThumb.clear();
          clearChoice.classList.add('hidden');
          toast('Backup exported and gallery cleared');
          loadGallery(true);
        };
        $('#clear-all-btn').onclick = async () => {
          if (!confirm('Clear all registered UUIDs?')) return;
          await send({ type: 'gallery-clear' });
          idbClearThumbs();
          goodThumb.clear();
          clearChoice.classList.add('hidden');
          toast('Cleared');
          loadGallery(true);
        };

        try {
          let deltaQ = Promise.resolve();
          chrome.runtime.onMessage.addListener((msg) => {
            if (!msg) return;
            if (msg.type === 'gallery-delta') {
              if (typeof msg.rev === 'number' && msg.rev <= knownRev) return;
              deltaQ = deltaQ.then(() => applyDelta(msg)).catch(() => {});
            } else if (msg.type === 'gallery-updated') {
              revCheck();
            }
          });
        } catch (_) {}

        let revBusy = false;
        async function revCheck() {
          if (revBusy) return;
          revBusy = true;
          try {
            const r = await send({ type: 'gallery-rev' });
            if (r && r.ok && (r.rev !== knownRev || r.count !== items.length)) await loadGallery(false);
          } catch (_) {
          } finally {
            revBusy = false;
          }
        }
        setInterval(() => {
          if (document.hidden) return;
          revCheck();
        }, 12000);

        try {
          const connect = () => {
            const port = chrome.runtime.connect({ name: 'gallery' });
            port.onDisconnect.addListener(() => {
              void chrome.runtime.lastError;
              setTimeout(connect, 1000);
            });
          };
          connect();
        } catch (_) {}

        ensurePager();
        updatePager(0);
        render(true);
        loadGallery(true).then(() => kickVisibleIncomplete());
      })();
    }
  };
  const RT = (function () {
    'use strict';
    const STATE = { lastError: null, startup: [], suspend: [] };
    const TAB_ID = Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
    const HOST = location.hostname.replace(/^www\./, '').toLowerCase();
    const IS_TOP = (function () {
      try {
        return window.top === window.self;
      } catch (_) {
        return false;
      }
    })();
    const ON_GROK_ORIGIN = location.origin === 'https://grok.com';
    const IS_GALLERY =
      ON_GROK_ORIGIN && IS_TOP && location.pathname === '/robots.txt' && location.hash === '#grok-inferno-gallery';
    const EXT_PAGE_URL = 'chrome-extension://grok-inferno/gallery/gallery.html';
    const SETTINGS_KEYS = new Set(['grokInfernoPerf']);
    const DEL_KEY = 'g16:del';

    function clone(v) {
      if (v === undefined) return undefined;
      try {
        return structuredClone(v);
      } catch (_) {
        return JSON.parse(JSON.stringify(v));
      }
    }

    const KV = (function () {
      let dbp = null;
      function db() {
        if (!dbp) {
          dbp = new Promise(function (res, rej) {
            const r = indexedDB.open('grokInfernoStore', 1);
            r.onupgradeneeded = function () {
              r.result.createObjectStore('kv');
            };
            r.onsuccess = function () {
              res(r.result);
            };
            r.onerror = function () {
              rej(r.error);
            };
          });
        }
        return dbp;
      }
      function tx(mode, fn) {
        return db().then(function (d) {
          return new Promise(function (res, rej) {
            const t = d.transaction('kv', mode);
            const st = t.objectStore('kv');
            fn(st);
            t.oncomplete = function () {
              res();
            };
            t.onerror = function () {
              rej(t.error);
            };
            t.onabort = function () {
              rej(t.error || new Error('abort'));
            };
          });
        });
      }
      return {
        get: function (keys) {
          return db().then(function (d) {
            return new Promise(function (res, rej) {
              const t = d.transaction('kv', 'readonly');
              const st = t.objectStore('kv');
              const out = {};
              if (keys == null) {
                const rq = st.openCursor();
                rq.onsuccess = function () {
                  const c = rq.result;
                  if (c) {
                    out[c.key] = c.value;
                    c.continue();
                  }
                };
              } else {
                keys.forEach(function (k) {
                  const rq = st.get(k);
                  rq.onsuccess = function () {
                    if (rq.result !== undefined) out[k] = rq.result;
                  };
                });
              }
              t.oncomplete = function () {
                res(out);
              };
              t.onerror = function () {
                rej(t.error);
              };
            });
          });
        },
        prefix: function (p) {
          return db().then(function (d) {
            return new Promise(function (res, rej) {
              const t = d.transaction('kv', 'readonly');
              const st = t.objectStore('kv');
              const out = {};
              const range = IDBKeyRange.bound(p, p + '\uffff');
              const ks = st.getAllKeys(range);
              const vs = st.getAll(range);
              vs.onsuccess = function () {
                for (let i = 0; i < vs.result.length; i++) out[ks.result[i]] = vs.result[i];
              };
              t.oncomplete = function () {
                res(out);
              };
              t.onerror = function () {
                rej(t.error);
              };
            });
          });
        },
        keys: function (p) {
          return db().then(function (d) {
            return new Promise(function (res, rej) {
              const t = d.transaction('kv', 'readonly');
              const st = t.objectStore('kv');
              const out = new Set();
              const rq = st.openKeyCursor(IDBKeyRange.bound(p, p + '\uffff'));
              rq.onsuccess = function () {
                const c = rq.result;
                if (c) {
                  out.add(c.key);
                  c.continue();
                }
              };
              t.oncomplete = function () {
                res(out);
              };
              t.onerror = function () {
                rej(t.error);
              };
            });
          });
        },
        set: function (obj) {
          return tx('readwrite', function (st) {
            for (const k in obj) st.put(obj[k], k);
          });
        },
        remove: function (keys) {
          return tx('readwrite', function (st) {
            keys.forEach(function (k) {
              st.delete(k);
            });
          });
        },
        clear: function () {
          return tx('readwrite', function (st) {
            st.clear();
          });
        }
      };
    })();

    const GMS = {
      rec: function (u) {
        try {
          return GM_getValue('g16:i:' + u, null);
        } catch (_) {
          return null;
        }
      },
      put: function (u, r) {
        GM_setValue('g16:i:' + u, r);
      },
      drop: function (u) {
        try {
          GM_deleteValue('g16:i:' + u);
        } catch (_) {}
      },
      keys: function (prefix) {
        let ks = [];
        try {
          ks = GM_listValues();
        } catch (_) {}
        return ks.filter(function (k) {
          return k.indexOf(prefix) === 0;
        });
      },
      allRecs: function () {
        const out = {};
        GMS.keys('g16:i:').forEach(function (k) {
          const v = GM_getValue(k, null);
          if (v && v.u) out[v.u] = v;
        });
        return out;
      },
      tomb: function () {
        return [];
      },
      isTomb: function () {
        return false;
      },
      setTomb: function () {
        try {
          if (GM_getValue(DEL_KEY, undefined) !== undefined) GM_deleteValue(DEL_KEY);
        } catch (_) {}
      },
      isParent: function (u) {
        try {
          return GM_getValue('g16:p:' + u, null) != null;
        } catch (_) {
          return false;
        }
      },
      markParent: function (p, child) {
        try {
          if (GM_getValue('g16:p:' + p, null) == null) GM_setValue('g16:p:' + p, String(child || 1).slice(0, 8));
        } catch (_) {}
      },
      isExternal: function (u) {
        try {
          return GM_getValue('g16:x:' + u, null) != null;
        } catch (_) {
          return false;
        }
      },
      markExternal: function (u) {
        try {
          if (GM_getValue('g16:x:' + u, null) == null) GM_setValue('g16:x:' + u, 1);
        } catch (_) {}
      },
      ping: function (n) {
        try {
          GM_setValue('g16:rev', { at: Date.now(), n: n || 1, from: TAB_ID, h: HOST });
        } catch (_) {}
      },
      accounts: function () {
        let list = [];
        try {
          list = GM_getValue('g16:accounts', []) || [];
        } catch (_) {}
        return Array.isArray(list)
          ? list.filter(function (a) {
              return a && a.email;
            })
          : [];
      },
      hasAccount: function (email) {
        const e = String(email || '')
          .toLowerCase()
          .trim();
        return (
          !!e &&
          GMS.accounts().some(function (a) {
            return a.email === e;
          })
        );
      },
      accountComplete: function (email) {
        const e = String(email || '')
          .toLowerCase()
          .trim();
        return (
          !!e &&
          GMS.accounts().some(function (a) {
            return a.email === e && a.v >= 2 && a.full !== false;
          })
        );
      },
      addAccount: function (email, count, complete) {
        const e = String(email || '')
          .toLowerCase()
          .trim();
        if (!e) return;
        const list = GMS.accounts().filter(function (a) {
          return a.email !== e;
        });
        list.push({ email: e, at: Date.now(), n: count || 0, v: 2, full: complete !== false });
        try {
          GM_setValue('g16:accounts', list);
        } catch (_) {}
        GMS.mirrorAccounts(list);
      },
      removeAccount: function (email) {
        const e = String(email || '')
          .toLowerCase()
          .trim();
        const list = GMS.accounts().filter(function (a) {
          return a.email !== e;
        });
        try {
          GM_setValue('g16:accounts', list);
        } catch (_) {}
        GMS.mirrorAccounts(list);
      },
      mirrorAccounts: function (list) {
        if (!ON_GROK_ORIGIN) return Promise.resolve();
        return KV.set({ 'acct:list': list }).catch(function () {});
      },
      mergeAccounts: function (extra) {
        const map = new Map();
        GMS.accounts()
          .concat(Array.isArray(extra) ? extra : [])
          .forEach(function (a) {
            if (!a || !a.email) return;
            const e = String(a.email).toLowerCase().trim();
            if (!e) return;
            const cur = map.get(e);
            const next = Object.assign({}, a, { email: e });
            if (!cur) map.set(e, next);
            else if ((next.at || 0) > (cur.at || 0)) map.set(e, Object.assign({}, cur, next));
          });
        const list = Array.from(map.values());
        const before = JSON.stringify(GMS.accounts());
        if (JSON.stringify(list) !== before) {
          try {
            GM_setValue('g16:accounts', list);
          } catch (_) {}
        }
        return list;
      },
      setOrigin: function (u, origin) {
        const r = GMS.rec(u);
        if (!r || !origin || r.o) return false;
        GMS.put(u, Object.assign({}, r, { o: origin }));
        return true;
      }
    };

    const DIAG = (function () {
      const d = {
        h: HOST,
        det: 0,
        early: 0,
        reg: 0,
        rej: {},
        err: 0,
        le: '',
        lat: { n: 0, sum: 0, last: 0, max: 0 },
        dup: false,
        retro: 0,
        at: 0,
        v: 16
      };
      let timer = null;
      function save() {
        timer = null;
        d.at = Date.now();
        try {
          d.dup = !!window.__giDupScript;
        } catch (_) {}
        try {
          GM_setValue('g16:dg:' + HOST, d);
        } catch (_) {}
      }
      function bump() {
        if (!timer) timer = setTimeout(save, 1500);
      }
      return {
        d: d,
        count: function (k, n) {
          d[k] = (d[k] || 0) + (n || 1);
          bump();
        },
        reject: function (reason, u) {
          d.rej[reason] = (d.rej[reason] || 0) + 1;
          bump();
          if (reason !== 'already registered' && reason !== 'grok page')
            console.info('[Grok Inferno] rejected (' + reason + ')', u);
        },
        error: function (where, e) {
          d.err++;
          d.le = where + ': ' + String((e && e.message) || e).slice(0, 160);
          bump();
          console.warn('[Grok Inferno] error in ' + where, e);
        },
        latency: function (ms) {
          if (!(ms >= 0)) return;
          d.lat.n++;
          d.lat.sum += ms;
          d.lat.last = ms;
          if (ms > d.lat.max) d.lat.max = ms;
          bump();
        },
        all: function () {
          const out = [];
          GMS.keys('g16:dg:').forEach(function (k) {
            const v = GM_getValue(k, null);
            if (v) out.push(v);
          });
          return out.sort(function (a, b) {
            return (b.at || 0) - (a.at || 0);
          });
        }
      };
    })();
    window.addEventListener('error', function (e) {
      try {
        const f = String((e && e.filename) || '');
        if (/userscript|tampermonkey|grok-inferno/i.test(f)) DIAG.error('window', e.error || e.message);
      } catch (_) {}
    });

    function normKeys(keys) {
      if (keys == null) return { list: null, defaults: {} };
      if (typeof keys === 'string') return { list: [keys], defaults: {} };
      if (Array.isArray(keys)) return { list: keys.slice(), defaults: {} };
      return { list: Object.keys(keys), defaults: keys };
    }
    function withCb(p, cb) {
      if (typeof cb === 'function') {
        p.then(
          function (v) {
            cb(v);
          },
          function (e) {
            STATE.lastError = { message: String((e && e.message) || e) };
            try {
              cb(undefined);
            } finally {
              STATE.lastError = null;
            }
          }
        );
        return undefined;
      }
      return p;
    }
    const storageLocal = {
      get: function (keys, cb) {
        const n = normKeys(keys);
        const p = (async function () {
          const out = Object.assign({}, clone(n.defaults));
          const list = n.list;
          const gmKeys =
            list == null
              ? Array.from(SETTINGS_KEYS)
              : list.filter(function (k) {
                  return SETTINGS_KEYS.has(k);
                });
          gmKeys.forEach(function (k) {
            const v = GM_getValue(k, undefined);
            if (v !== undefined) out[k] = v;
          });
          if (list == null || list.indexOf('galleryDeleted') !== -1) out.galleryDeleted = GMS.tomb();
          const idbKeys =
            list == null
              ? null
              : list.filter(function (k) {
                  return !SETTINGS_KEYS.has(k) && k !== 'galleryDeleted';
                });
          if (ON_GROK_ORIGIN && (idbKeys == null || idbKeys.length)) {
            const got = await KV.get(idbKeys);
            if (list == null) delete got.galleryDeleted;
            Object.assign(out, got);
          }
          return out;
        })();
        return withCb(p, cb);
      },
      set: function (obj, cb) {
        const snap = clone(obj || {});
        const idb = {};
        Object.keys(snap).forEach(function (k) {
          if (SETTINGS_KEYS.has(k)) GM_setValue(k, snap[k]);
          else if (k === 'galleryDeleted') GMS.setTomb(Array.isArray(snap[k]) ? snap[k] : []);
          else idb[k] = snap[k];
        });
        const p = ON_GROK_ORIGIN && Object.keys(idb).length ? KV.set(idb) : Promise.resolve();
        return withCb(p, cb);
      },
      remove: function (keys, cb) {
        const list = typeof keys === 'string' ? [keys] : keys || [];
        const idb = [];
        list.forEach(function (k) {
          if (SETTINGS_KEYS.has(k)) GM_deleteValue(k);
          else if (k === 'galleryDeleted') GMS.setTomb([]);
          else idb.push(k);
        });
        const p = ON_GROK_ORIGIN && idb.length ? KV.remove(idb) : Promise.resolve();
        return withCb(p, cb);
      },
      clear: function (cb) {
        return withCb(ON_GROK_ORIGIN ? KV.clear() : Promise.resolve(), cb);
      }
    };
    const noopEvent = {
      addListener: function () {},
      removeListener: function () {},
      hasListener: function () {
        return false;
      }
    };

    function parseHeaders(raw) {
      const m = new Map();
      String(raw || '')
        .split(/\r?\n/)
        .forEach(function (line) {
          const i = line.indexOf(':');
          if (i > 0) m.set(line.slice(0, i).trim().toLowerCase(), line.slice(i + 1).trim());
        });
      return m;
    }
    function makeResponse(r, url) {
      const res0 = r.response;
      const buf =
        res0 && typeof res0.byteLength === 'number' && typeof res0.slice === 'function' ? res0 : new ArrayBuffer(0);
      const h = parseHeaders(r.responseHeaders);
      const text = function () {
        return new TextDecoder().decode(buf);
      };
      return {
        ok: r.status >= 200 && r.status < 300,
        status: r.status,
        statusText: r.statusText || '',
        url: r.finalUrl || url,
        redirected: !!(r.finalUrl && r.finalUrl !== url),
        headers: {
          get: function (n) {
            const v = h.get(String(n).toLowerCase());
            return v == null ? null : v;
          },
          has: function (n) {
            return h.has(String(n).toLowerCase());
          }
        },
        arrayBuffer: function () {
          return Promise.resolve(buf);
        },
        text: function () {
          return Promise.resolve(text());
        },
        json: function () {
          return Promise.resolve().then(function () {
            return JSON.parse(text());
          });
        },
        blob: function () {
          return Promise.resolve(new Blob([buf], { type: h.get('content-type') || '' }));
        }
      };
    }
    const FORBIDDEN = /^(referer|origin|cookie|host|user-agent|content-length)$/i;
    function gmFetch(url, init) {
      init = init || {};
      return new Promise(function (resolve, reject) {
        const headers = {};
        const src = init.headers || {};
        const add = function (k, v) {
          if (!FORBIDDEN.test(k)) headers[k] = v;
        };
        if (typeof src.forEach === 'function' && !Array.isArray(src))
          src.forEach(function (v, k) {
            add(k, v);
          });
        else
          Object.keys(src).forEach(function (k) {
            add(k, src[k]);
          });
        let settled = false;
        let req = null;
        try {
          req = GM_xmlhttpRequest({
            method: init.method || 'GET',
            url: url,
            headers: headers,
            data: init.body,
            responseType: 'arraybuffer',
            anonymous: init.credentials !== 'include',
            timeout: init.timeout || 20000,
            onload: function (r) {
              if (!settled) {
                settled = true;
                resolve(makeResponse(r, url));
              }
            },
            onerror: function () {
              if (!settled) {
                settled = true;
                reject(new TypeError('Failed to fetch'));
              }
            },
            ontimeout: function () {
              if (!settled) {
                settled = true;
                reject(new TypeError('Failed to fetch (timeout)'));
              }
            },
            onabort: function () {
              if (!settled) {
                settled = true;
                reject(new DOMException('The operation was aborted.', 'AbortError'));
              }
            }
          });
        } catch (e) {
          settled = true;
          reject(e);
          return;
        }
        const sig = init.signal;
        if (sig) {
          const abort = function () {
            try {
              req && req.abort && req.abort();
            } catch (_) {}
            if (!settled) {
              settled = true;
              reject(new DOMException('The operation was aborted.', 'AbortError'));
            }
          };
          if (sig.aborted) abort();
          else sig.addEventListener('abort', abort, { once: true });
        }
      });
    }
    const NATIVE_OK = /^https:\/\/(grok\.com|assets\.grok\.com)\//i;
    const nativeFetch = typeof window.fetch === 'function' ? window.fetch.bind(window) : null;
    function rtFetch(input, init) {
      const url = String((input && input.url) || input);
      if (nativeFetch && ON_GROK_ORIGIN && NATIVE_OK.test(url)) {
        const sig = init && init.signal;
        return nativeFetch(url, init).catch(function (e) {
          if ((e && e.name === 'AbortError') || (sig && sig.aborted)) throw e;
          return gmFetch(url, init);
        });
      }
      return gmFetch(url, init);
    }

    const bgListeners = [];
    const extListeners = [];
    const tabListeners = [];
    const connectListeners = [];
    function later(fn) {
      setTimeout(fn, 0);
    }
    function dispatchToBackground(msg, sender, reply) {
      if (!bgListeners.length) {
        STATE.lastError = { message: 'Grok Inferno: background only runs on the gallery tab' };
        try {
          reply(undefined);
        } finally {
          STATE.lastError = null;
        }
        return;
      }
      let done = false;
      let async = false;
      const sendResponse = function (res) {
        if (done) return;
        done = true;
        later(function () {
          reply(clone(res));
        });
      };
      for (let i = 0; i < bgListeners.length; i++) {
        let ret;
        try {
          ret = bgListeners[i](clone(msg), sender, sendResponse);
        } catch (e) {
          DIAG.error('bg ' + (msg && msg.type), e);
        }
        if (ret === true) async = true;
      }
      if (!async && !done) {
        done = true;
        later(function () {
          reply(undefined);
        });
      }
    }
    function toGalleryListeners(msg) {
      later(function () {
        extListeners.forEach(function (fn) {
          try {
            fn(clone(msg), { id: 'grok-inferno' }, function () {});
          } catch (e) {
            console.warn(e);
          }
        });
      });
    }

    function handleLocal(role, msg, cb) {
      const type = msg && msg.type;
      if (type === 'open-gallery') {
        toggleGallery(true);
        later(function () {
          cb({ ok: true });
        });
        return true;
      }
      if (type === 'get-enabled') {
        later(function () {
          cb({ ok: true, enabled: true });
        });
        return true;
      }
      if (type === 'gallery-add-batch') {
        const manual = role === 'gallery';
        const items = Array.isArray(msg.items) ? msg.items : [];
        REG.register(
          items.map(function (it) {
            return Object.assign({}, it, { source: it.source || msg.source || (manual ? 'Import' : '') });
          }),
          { manual: manual, via: manual ? 'import' : 'message' }
        ).then(
          function (r) {
            if (IS_GALLERY) STORE.ingest('import');
            cb({
              ok: true,
              count: r.accepted.length,
              accepted: r.accepted.length,
              rejected: r.rejectedCount,
              reasons: r.rejected,
              acceptedList: r.accepted
            });
          },
          function (e) {
            DIAG.error('import', e);
            cb({ ok: false, error: String((e && e.message) || e) });
          }
        );
        return true;
      }
      if (role === 'gallery' && type === 'account-email') {
        REG._core.resolveUserEmail().then(
          function (email) {
            const e = String(email || '').toLowerCase();
            cb({
              ok: !!e,
              email: e,
              registered: GMS.accountComplete(e),
              partial: GMS.hasAccount(e) && !GMS.accountComplete(e)
            });
          },
          function (e) {
            cb({ ok: false, error: String((e && e.message) || e) });
          }
        );
        return true;
      }
      if (role === 'gallery' && type === 'accounts-list') {
        later(function () {
          cb({ ok: true, accounts: GMS.accounts() });
        });
        return true;
      }
      if (role === 'gallery' && type === 'accounts-merge') {
        const list = GMS.mergeAccounts(Array.isArray(msg.accounts) ? msg.accounts : []);
        GMS.mirrorAccounts(list);
        later(function () {
          cb({ ok: true, accounts: list });
        });
        return true;
      }
      if (role === 'gallery' && type === 'accounts-remove') {
        GMS.removeAccount(msg.email);
        later(function () {
          cb({ ok: true });
        });
        return true;
      }
      if (role === 'gallery' && type === 'sync-account') {
        REG.syncAccount(msg.email, function (p) {
          toGalleryListeners({ type: 'sync-progress', progress: p });
        }).then(
          function (r) {
            if (r && r.ok) STORE.ingest('sync');
            cb(r);
          },
          function (e) {
            DIAG.error('sync', e);
            cb({ ok: false, error: String((e && e.message) || e) });
          }
        );
        return true;
      }
      return false;
    }

    function makeChrome(role) {
      const sender =
        role === 'gallery'
          ? { id: 'grok-inferno', url: EXT_PAGE_URL, origin: 'chrome-extension://grok-inferno' }
          : {
              id: 'grok-inferno',
              url: location.href,
              origin: location.origin,
              tab: { id: TAB_ID, url: location.href },
              frameId: IS_TOP ? 0 : 1
            };
      const runtime = {
        id: 'grok-inferno',
        getURL: function (p) {
          return ASSETS.urlFor(p);
        },
        sendMessage: function (msg, cb) {
          if (role === 'bg') {
            toGalleryListeners(msg);
            if (typeof cb === 'function') {
              later(function () {
                cb(undefined);
              });
              return undefined;
            }
            return Promise.resolve(undefined);
          }
          const p = new Promise(function (resolve, reject) {
            const done = function (res) {
              if (typeof cb === 'function') {
                try {
                  cb(res);
                } catch (e) {
                  console.warn(e);
                }
              }
              if (STATE.lastError) reject(new Error(STATE.lastError.message));
              else resolve(res);
            };
            if (handleLocal(role, msg, done)) return;
            if (role === 'gallery') {
              const after =
                msg && msg.type === 'gallery-restore-backup'
                  ? function (res) {
                      STORE.sweep('restore').then(
                        function () {
                          done(res);
                        },
                        function () {
                          done(res);
                        }
                      );
                    }
                  : done;
              dispatchToBackground(msg, { url: sender.url, origin: sender.origin, id: sender.id }, after);
              return;
            }
            later(function () {
              STATE.lastError = {
                message: 'Grok Inferno: ' + (msg && msg.type) + ' does not exist outside the gallery'
              };
              try {
                done(undefined);
              } finally {
                STATE.lastError = null;
              }
            });
          });
          if (typeof cb === 'function') {
            p.catch(function () {});
            return undefined;
          }
          return p;
        },
        onMessage: {
          addListener: function (fn) {
            if (role === 'bg') bgListeners.push(fn);
            else if (role === 'gallery') extListeners.push(fn);
            else tabListeners.push(fn);
          },
          removeListener: function () {}
        },
        connect: function (info) {
          const name = (info && info.name) || '';
          const dl = [];
          const bdl = [];
          const bgPort = {
            name: name,
            sender: { url: EXT_PAGE_URL },
            onDisconnect: {
              addListener: function (f) {
                bdl.push(f);
              }
            },
            onMessage: noopEvent,
            postMessage: function () {},
            disconnect: function () {}
          };
          let closed = false;
          const port = {
            name: name,
            onDisconnect: {
              addListener: function (f) {
                dl.push(f);
              }
            },
            onMessage: noopEvent,
            postMessage: function () {},
            disconnect: function () {
              if (closed) return;
              closed = true;
              bdl.forEach(function (f) {
                try {
                  f(bgPort);
                } catch (_) {}
              });
            }
          };
          later(function () {
            connectListeners.forEach(function (fn) {
              try {
                fn(bgPort);
              } catch (e) {
                console.warn(e);
              }
            });
          });
          window.addEventListener(
            'pagehide',
            function () {
              port.disconnect();
            },
            { once: true }
          );
          return port;
        },
        onConnect: {
          addListener: function (fn) {
            if (role === 'bg') connectListeners.push(fn);
          }
        },
        onInstalled: { addListener: function () {} },
        onStartup: {
          addListener: function (fn) {
            if (role === 'bg') STATE.startup.push(fn);
          }
        },
        onSuspend: {
          addListener: function (fn) {
            if (role === 'bg') STATE.suspend.push(fn);
          }
        }
      };
      Object.defineProperty(runtime, 'lastError', {
        get: function () {
          return STATE.lastError;
        },
        set: function () {}
      });
      return {
        runtime: runtime,
        storage: { local: storageLocal, onChanged: noopEvent },
        tabs: {
          query: function () {
            return Promise.resolve([]);
          },
          sendMessage: function () {
            return Promise.resolve(undefined);
          },
          create: function (o) {
            openTab(o && o.url);
            return Promise.resolve({});
          },
          update: function () {
            return Promise.resolve({});
          },
          reload: function () {
            return Promise.resolve();
          },
          onUpdated: noopEvent,
          onActivated: noopEvent,
          onRemoved: noopEvent
        },
        windows: {
          update: function () {
            return Promise.resolve({});
          }
        },
        scripting: {
          executeScript: function () {
            return Promise.reject(new Error('not available in a userscript'));
          }
        },
        action: {
          setTitle: function () {
            return Promise.resolve();
          },
          setBadgeText: function () {
            return Promise.resolve();
          },
          setIcon: function () {
            return Promise.resolve();
          },
          onClicked: noopEvent
        },
        downloads: { download: downloadFile }
      };
    }

    function openTab(url) {
      if (!url) return;
      if (/gallery\/gallery\.html/.test(url)) {
        toggleGallery(true);
        return;
      }
      try {
        GM_openInTab(url, { active: true, insert: true, setParent: true });
      } catch (_) {
        window.open(url, '_blank', 'noopener');
      }
    }
    function downloadFile(opts) {
      const name = String((opts && opts.filename) || 'download').replace(/^\/+/, '');
      return new Promise(function (resolve) {
        const fallback = function () {
          const a = document.createElement('a');
          a.href = opts.url;
          a.download = name.split('/').pop();
          (document.body || document.documentElement).appendChild(a);
          a.click();
          a.remove();
          resolve(1);
        };
        try {
          if (typeof GM_download !== 'function') return fallback();
          GM_download({
            url: opts.url,
            name: name,
            saveAs: !!opts.saveAs,
            onload: function () {
              resolve(1);
            },
            onerror: function () {
              fallback();
            }
          });
        } catch (_) {
          fallback();
        }
      });
    }

    const STORE = (function () {
      const S = { snap: null };
      const SRC_OK = { X: 1, Reddit: 1, Discord: 1, Import: 1, Grok: 1, Backup: 1, External: 1 };
      const srcOf = function (x) {
        return x === 'Web' ? 'External' : x;
      };
      function iso(ms) {
        try {
          return new Date(ms || Date.now()).toISOString();
        } catch (_) {
          return new Date().toISOString();
        }
      }
      function fromRec(r) {
        const u = r.u;
        const vid = r.k === 'Video';
        return {
          uuid: u,
          source: SRC_OK[srcOf(r.s)] ? srcOf(r.s) : 'Import',
          added_at: iso(r.at),
          kind: r.k || '',
          prompt: r.pr || '',
          parents: [],
          parent_prompts: '',
          created: r.c || '',
          file_type: vid ? 'mp4' : '',
          duration: '',
          is_extension: false,
          ext_time: '',
          thumb: r.th || 'https://grok.com/imagine/post/' + u + '/image',
          video_url: vid ? 'https://grok.com/imagine/post/' + u + '/video' : null,
          fetched: false,
          tags: [],
          index_method: r.m || '',
          email: r.e || undefined,
          origin: r.o || undefined
        };
      }
      function toRec(it, prev) {
        const at = Date.parse(it.added_at || '') || (prev && prev.at) || Date.now();
        const r = { u: it.uuid, s: it.source || (prev && prev.s) || 'Import', at: at };
        if (it.email) r.e = String(it.email);
        if (it.origin) r.o = it.origin;
        else if (prev && prev.o) r.o = prev.o;
        if (it.kind) r.k = it.kind;
        if (it.created) r.c = String(it.created).slice(0, 40);
        if (it.index_method) r.m = it.index_method;
        if (it.prompt) r.pr = String(it.prompt).slice(0, 200);
        if (
          it.thumb &&
          /^https:\/\//.test(it.thumb) &&
          it.thumb.length < 220 &&
          it.thumb.indexOf('/imagine/post/') === -1
        )
          r.th = it.thumb;
        return r;
      }
      function sameRec(a, b) {
        return !!a && !!b && JSON.stringify(a) === JSON.stringify(b);
      }
      function merge(r, enr) {
        const it = Object.assign(fromRec(r), enr || {});
        it.uuid = r.u;
        it.source = SRC_OK[srcOf(r.s)] ? srcOf(r.s) : it.source || 'Import';
        it.added_at = iso(r.at);
        if (r.e) it.email = r.e;
        else delete it.email;
        if (r.o) it.origin = r.o;
        return it;
      }
      function familyOf(it) {
        const out = [];
        if (!it) return out;
        const add = function (v) {
          const p = String((v && typeof v === 'object' ? v.uuid || v.id : v) || '').toLowerCase();
          if (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(p) && out.indexOf(p) === -1)
            out.push(p);
        };
        (Array.isArray(it.parents) ? it.parents : []).forEach(add);
        (Array.isArray(it.parents_meta) ? it.parents_meta : []).forEach(add);
        return out;
      }
      function markFamilies(items) {
        Object.keys(items).forEach(function (u) {
          familyOf(items[u]).forEach(function (p) {
            if (p !== u) GMS.markParent(p, u);
          });
        });
      }
      function ruleDrop(u) {
        if (GMS.isExternal(u)) return 'external';
        if (GMS.isParent(u)) return 'parent';
        return '';
      }
      const MIGRATED_KV = 'meta:migrated';
      const UUID_KEY = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
      async function migrateLegacy() {
        try {
          const done = GM_getValue('g16:migrated', null);
          const kvDone = (await KV.get([MIGRATED_KV]))[MIGRATED_KV];
          if (done) {
            if (!kvDone) await KV.set({ [MIGRATED_KV]: done });
            return 0;
          }
          if (kvDone) {
            let merged = 0;
            const own = GM_getValue('gi:mirror', null);
            if (own && Array.isArray(own.o)) {
              const SRC = { X: 'X', R: 'Reddit', D: 'Discord', G: 'Grok', I: 'Import' };
              own.o.forEach(function (row) {
                const u = String((row && row[0]) || '').toLowerCase();
                if (!UUID_KEY.test(u) || GMS.rec(u) || GMS.isExternal(u)) return;
                GMS.put(u, toRec({ uuid: u, source: SRC[row[1]] || 'Import', added_at: row[2] || iso() }, null));
                merged++;
              });
            }
            GM_setValue('g16:migrated', kvDone);
            if (merged) console.info('[Grok Inferno] migrated ' + merged + ' UUIDs from this install\'s old storage');
            return merged;
          }
          const keys = ['gi:meta', 'galleryItems', 'galleryOrder', 'galleryDeleted', 'galleryIndexVerdicts'];
          for (let i = 0; i < 256; i++) keys.push('gi:' + (i < 16 ? '0' : '') + i.toString(16));
          const got = await KV.get(keys);
          let items = {};
          if (got['gi:meta']) {
            for (let i = 0; i < 256; i++) {
              const s = got['gi:' + (i < 16 ? '0' : '') + i.toString(16)];
              if (s) Object.assign(items, s);
            }
          } else if (got.galleryItems) items = got.galleryItems;
          const mirror = GM_getValue('gi:mirror', null);
          if (!Object.keys(items).length && mirror && Array.isArray(mirror.o)) {
            const SRC = { X: 'X', R: 'Reddit', D: 'Discord', G: 'Grok', I: 'Import' };
            mirror.o.forEach(function (row) {
              items[row[0]] = { uuid: row[0], source: SRC[row[1]] || 'Import', added_at: row[2] || iso() };
            });
          }
          const verd = got.galleryIndexVerdicts || {};
          const enr = {};
          let n = 0;
          Object.keys(items).forEach(function (u) {
            const it = items[u];
            if (!it || !/^[0-9a-f-]{36}$/.test(u)) return;
            if (
              verd[u] === 'External Media Upload' ||
              (it.fetched === true && it.index_method === 'External Media Upload' && it.is_generated !== true)
            ) {
              GMS.markExternal(u);
              return;
            }
            if (!GMS.rec(u)) {
              GMS.put(u, toRec(Object.assign({ uuid: u }, it), null));
              n++;
            }
            enr['ge:' + u] = it;
          });
          Object.keys(verd).forEach(function (u) {
            if (verd[u] === 'External Media Upload') GMS.markExternal(u);
          });
          if (Object.keys(enr).length) await KV.set(enr);
          const tomb = Array.isArray(got.galleryDeleted)
            ? got.galleryDeleted
            : mirror && Array.isArray(mirror.d)
              ? mirror.d
              : [];
          if (tomb.length) GMS.setTomb(Array.from(new Set(GMS.tomb().concat(tomb))));
          const flag = { at: Date.now(), n: n };
          GM_setValue('g16:migrated', flag);
          await KV.set({ [MIGRATED_KV]: flag });
          if (n) console.info('[Grok Inferno] migrated ' + n + ' UUIDs from the old storage');
          return n;
        } catch (e) {
          DIAG.error('migration', e);
          return 0;
        }
      }
      function isExternalItem(it) {
        return !!it && it.index_method === 'External Media Upload' && it.is_generated !== true;
      }
      async function syncAccounts() {
        try {
          const kv = (await KV.get(['acct:list']))['acct:list'];
          const list = GMS.mergeAccounts(kv);
          if (JSON.stringify(list) !== JSON.stringify(kv || [])) await GMS.mirrorAccounts(list);
        } catch (e) {
          DIAG.error('accounts', e);
        }
      }
      async function loadDurable(recs) {
        let all = {};
        try {
          all = await KV.prefix('ge:');
        } catch (e) {
          DIAG.error('durable read', e);
          return { enrich: {}, recovered: 0, purge: [] };
        }
        const enrich = {};
        const orphans = {};
        Object.keys(all).forEach(function (k) {
          const u = k.slice(3);
          const it = all[k];
          if (!UUID_KEY.test(u) || !it || typeof it !== 'object') return;
          enrich[k] = it;
          if (!recs[u]) orphans[u] = it;
        });
        const purge = [];
        let recovered = 0;
        await inSlices(orphans, function (part) {
          markFamilies(part);
        });
        Object.keys(orphans).forEach(function (u) {
          const it = orphans[u];
          if (isExternalItem(it)) GMS.markExternal(u);
          if (ruleDrop(u)) {
            purge.push('ge:' + u);
            delete enrich['ge:' + u];
            return;
          }
          const r = toRec(Object.assign({}, it, { uuid: u }), null);
          restoring.set(u, r);
          recs[u] = r;
          recovered++;
        });
        return { enrich: enrich, recovered: recovered, purge: purge };
      }
      // Tampermonkey falls behind badly when thousands of GM_setValue calls land in one task:
      // restoring ~13k UUIDs in one go froze the gallery tab for 25-60 s, so the first gallery
      // open showed nothing until it caught up. Restored records are served from memory and
      // copied into GM storage in small slices once the gallery has loaded. Until then they wait
      // in `restoring` (persist/ingest treat them as present); if the tab closes first, the next
      // open restores the rest from IndexedDB again.
      const restoring = new Map();
      async function afterLoad() {
        await AAHOST.__giBg.loadGallery();
        await idle();
        await saveIndex();
        await copyRestored();
      }
      async function copyRestored() {
        let n = 0;
        for (const u of Array.from(restoring.keys())) {
          if (n++ % 200 === 0) await idle();
          const r = restoring.get(u);
          if (!r) continue;
          restoring.delete(u);
          if (!GMS.rec(u) && !ruleDrop(u)) GMS.put(u, r);
        }
      }
      // Light index in gallery order (uuid, creation time, email) so the next open can show the first
      // screen of the list on display before the whole gallery has been read (see S.first).
      const INDEX_KEY = 'g16:index';
      function saveIndex() {
        const mem = AAHOST.__giBg.mem();
        if (!mem) return;
        const rows = [];
        mem.order.forEach(function (u) {
          const it = mem.items[u];
          if (it) rows.push([u, Date.parse(it.created || '') || 0, it.email || '']);
        });
        return KV.set({ [INDEX_KEY]: rows });
      }
      S.first = async function (q) {
        const ix = (await KV.get([INDEX_KEY]))[INDEX_KEY];
        let rows = Array.isArray(ix) ? ix : [];
        const live = new Set(
          GMS.keys('g16:i:').map(function (k) {
            return k.slice(6);
          })
        );
        if (live.size) {
          // registered since the index was written (newest first), then the index minus deleted ones
          const known = new Set(
            rows.map(function (r) {
              return r[0];
            })
          );
          const added = [];
          live.forEach(function (u) {
            const r = !known.has(u) && GMS.rec(u);
            if (r) added.push([u, Date.parse(r.c || '') || 0, r.e || '', r.at || 0]);
          });
          added.sort(function (a, b) {
            return b[3] - a[3];
          });
          rows = added.concat(
            rows.filter(function (r) {
              return live.has(r[0]);
            })
          );
        }
        const em = q.session === 'detections' ? '' : String(q.session || '').toLowerCase();
        const list = rows.filter(function (r) {
          return String(r[2] || '').toLowerCase() === em;
        });
        if (q.sort === 'created')
          list.sort(function (a, b) {
            return b[1] - a[1];
          });
        if (q.dir === 'asc') list.reverse();
        const top = list.slice(0, q.n || 112).map(function (r) {
          return r[0];
        });
        const got = await KV.get(
          top.map(function (u) {
            return 'ge:' + u;
          })
        );
        const items = [];
        top.forEach(function (u) {
          if (got['ge:' + u]) items.push(Object.assign({}, got['ge:' + u], { uuid: u }));
        });
        return { ok: true, items: items };
      };
      function idle() {
        if (document.hidden || typeof requestIdleCallback !== 'function') return nextTask();
        return new Promise(function (res) {
          requestIdleCallback(res, { timeout: 300 });
        });
      }
      async function inSlices(map, fn) {
        const keys = Object.keys(map);
        for (let i = 0; i < keys.length; i += 500) {
          if (i) await nextTask();
          const part = {};
          keys.slice(i, i + 500).forEach(function (k) {
            part[k] = map[k];
          });
          fn(part);
        }
      }
      function nextTask() {
        return new Promise(function (res) {
          if (typeof MessageChannel !== 'function') return setTimeout(res, 0);
          const ch = new MessageChannel();
          ch.port1.onmessage = function () {
            res();
          };
          ch.port2.postMessage(0);
        });
      }
      S.read = async function () {
        await migrateLegacy();
        await syncAccounts();
        const recs = GMS.allRecs();
        const tomb = new Set(GMS.tomb());
        const durable = await loadDurable(recs);
        const enrich = durable.enrich;
        const us = Object.keys(recs);
        const obj = {};
        const purge = durable.purge.slice();
        const backfill = {};
        let dropped = 0;
        us.forEach(function (u) {
          const why = ruleDrop(u) || (tomb.has(u) ? 'tombstone' : '');
          if (why) {
            GMS.drop(u);
            restoring.delete(u);
            if (enrich['ge:' + u]) purge.push('ge:' + u);
            dropped++;
            return;
          }
          obj[u] = merge(recs[u], enrich['ge:' + u]);
          if (!enrich['ge:' + u]) backfill['ge:' + u] = obj[u];
        });
        try {
          if (purge.length) await KV.remove(purge);
          if (Object.keys(backfill).length) await KV.set(backfill);
        } catch (e) {
          DIAG.error('durable write', e);
        }
        if (durable.recovered)
          console.info(
            '[Grok Inferno] gallery: restored ' +
              durable.recovered +
              ' UUID(s) kept by another script version or install'
          );
        if (dropped)
          console.info(
            '[Grok Inferno] gallery rules: ' + dropped + ' UUID(s) removed on load (parent / External / deleted)'
          );
        S.snap = new Map(
          Object.keys(obj).map(function (k) {
            return [k, obj[k]];
          })
        );
        if (AAHOST.__giBg)
          afterLoad().catch(function (e) {
            DIAG.error('after load', e);
          });
        return obj;
      };
      async function persist(obj, keys, removed) {
        const enr = {};
        keys.forEach(function (u) {
          const it = obj[u];
          if (!it) return;
          const prev = GMS.rec(u);
          if (!prev && S.snap && S.snap.has(u) && !restoring.has(u)) {
            S.ingest('removed in another tab');
            return;
          }
          if (!prev && ruleDrop(u)) return;
          const r = toRec(it, prev);
          if (!prev && restoring.has(u)) restoring.set(u, r);
          else if (!sameRec(prev, r)) GMS.put(u, r);
          enr['ge:' + u] = it;
          familyOf(it).forEach(function (p) {
            if (p !== u) GMS.markParent(p, u);
          });
        });
        removed.forEach(function (u) {
          GMS.drop(u);
          restoring.delete(u);
        });
        const jobs = [];
        if (Object.keys(enr).length) jobs.push(KV.set(enr));
        if (removed.length)
          jobs.push(
            KV.remove(
              removed.map(function (u) {
                return 'ge:' + u;
              })
            )
          );
        await Promise.all(jobs);
        if (removed.length) GMS.ping(removed.length);
      }
      S.writeAll = async function (obj) {
        const prev = S.snap || new Map();
        const removed = [];
        prev.forEach(function (_v, k) {
          if (!(k in obj)) removed.push(k);
        });
        const snap = new Map(
          Object.keys(obj).map(function (k) {
            return [k, obj[k]];
          })
        );
        await persist(obj, Object.keys(obj), removed);
        S.snap = snap;
      };
      S.writeDiff = async function (obj) {
        if (!S.snap) {
          await S.writeAll(obj);
          return { changed: Object.keys(obj), removed: [], all: true };
        }
        const changed = [];
        const removed = [];
        for (const k in obj) if (S.snap.get(k) !== obj[k]) changed.push(k);
        S.snap.forEach(function (_v, k) {
          if (!(k in obj)) removed.push(k);
        });
        if (!changed.length && !removed.length) return { changed: changed, removed: removed };
        const snap = new Map(
          Object.keys(obj).map(function (k) {
            return [k, obj[k]];
          })
        );
        await persist(obj, changed, removed);
        S.snap = snap;
        return { changed: changed, removed: removed, shards: 1 };
      };
      S.mergeLegacyIfChanged = async function () {
        return [];
      };
      // Version-independent copy of the gallery: every registered UUID is mirrored into the
      // grok.com IndexedDB ("grokInfernoStore", keys "ge:<uuid>"). That store belongs to the
      // grok.com origin, not to one script install, so any other version or copy of this script
      // restores these UUIDs when its gallery loads (see loadDurable).
      let shareBusy = null;
      S.share = function (why) {
        if (!ON_GROK_ORIGIN) return Promise.resolve(0);
        if (shareBusy) return shareBusy;
        shareBusy = (async function () {
          try {
            const recs = GMS.allRecs();
            const us = Object.keys(recs).filter(function (u) {
              return UUID_KEY.test(u) && !ruleDrop(u);
            });
            if (!us.length) return 0;
            const have = await KV.keys('ge:');
            const add = {};
            us.forEach(function (u) {
              if (!have.has('ge:' + u) && GMS.rec(u)) add['ge:' + u] = merge(recs[u], null);
            });
            const n = Object.keys(add).length;
            if (n) {
              await KV.set(add);
              console.info('[Grok Inferno] shared store: +' + n + ' UUID(s) (' + why + ')');
            }
            return n;
          } catch (e) {
            DIAG.error('shared store', e);
            return 0;
          }
        })().finally(function () {
          shareBusy = null;
        });
        return shareBusy;
      };

      let ingestBusy = null;
      S.ingest = function (why) {
        if (ingestBusy) {
          ingestBusy.again = true;
          return ingestBusy.p;
        }
        const job = { again: false };
        job.p = (async function () {
          try {
            const BG = AAHOST.__giBg;
            if (!BG) return;
            await BG.loadGallery();
            const mem = BG.mem();
            if (!mem || !S.snap) return;
            const recs = GMS.allRecs();
            const tomb = new Set(GMS.tomb());
            markFamilies(mem.items);
            const add = [];
            const touched = [];
            const purge = [];
            Object.keys(recs).forEach(function (u) {
              const cur = mem.items[u];
              if (cur) {
                if (recs[u].o && !cur.email && JSON.stringify(cur.origin || null) !== JSON.stringify(recs[u].o)) {
                  const next = Object.assign({}, cur, { origin: recs[u].o });
                  mem.items[u] = next;
                  S.snap.set(u, next);
                  touched.push(u);
                }
                return;
              }
              if (ruleDrop(u) || tomb.has(u)) {
                GMS.drop(u);
                purge.push('ge:' + u);
                return;
              }
              add.push(u);
            });
            const gone = [];
            Object.keys(mem.items).forEach(function (u) {
              if (!recs[u] && S.snap.has(u) && !restoring.has(u)) gone.push(u);
              else if (recs[u] && ruleDrop(u)) {
                GMS.drop(u);
                purge.push('ge:' + u);
                gone.push(u);
              }
            });
            if (purge.length) KV.remove(purge).catch(function () {});
            if (!add.length && !gone.length && !touched.length) return;
            const enrich = add.length
              ? await KV.get(
                  add.map(function (u) {
                    return 'ge:' + u;
                  })
                )
              : {};
            add.sort(function (a, b) {
              return (recs[a].at || 0) - (recs[b].at || 0);
            });
            const share = {};
            add.forEach(function (u) {
              const it = merge(recs[u], enrich['ge:' + u]);
              mem.items[u] = it;
              S.snap.set(u, it);
              mem.order.unshift(u);
              if (!enrich['ge:' + u]) share['ge:' + u] = it;
            });
            if (Object.keys(share).length) KV.set(share).catch(function () {});
            if (gone.length) {
              gone.forEach(function (u) {
                delete mem.items[u];
                S.snap.delete(u);
              });
              BG.cancelQueued(gone);
              const g = new Set(gone);
              const keep = mem.order.filter(function (x) {
                return !g.has(x);
              });
              mem.order.length = 0;
              Array.prototype.push.apply(mem.order, keep);
            }
            BG.bumpRev();
            add.forEach(function (u) {
              BG.enqueueEnrich(u);
            });
            BG.kick();
            toGalleryListeners({ type: 'gallery-updated', count: add.length });
            console.info(
              '[Grok Inferno] gallery: +' +
                add.length +
                ' / -' +
                gone.length +
                (touched.length ? ' / origin ' + touched.length : '') +
                ' (' +
                why +
                ')'
            );
          } catch (e) {
            DIAG.error('ingest', e);
          }
        })().finally(function () {
          ingestBusy = null;
          if (job.again) S.ingest('again');
        });
        ingestBusy = job;
        return job.p;
      };
      S.sweep = async function (why) {
        const BG = AAHOST.__giBg;
        if (!BG) return;
        try {
          const pack = await BG.loadGallery();
          const items = pack.items;
          markFamilies(items);
          const rm = [];
          Object.keys(items).forEach(function (u) {
            if (ruleDrop(u)) rm.push(u);
          });
          if (rm.length) {
            rm.forEach(function (u) {
              delete items[u];
            });
            const g = new Set(rm);
            const keep = pack.order.filter(function (x) {
              return !g.has(x);
            });
            const mem = BG.mem();
            mem.order.length = 0;
            Array.prototype.push.apply(mem.order, keep);
          }
          await BG.prune();
          await BG.purgeExternal();
          await BG.flush();
          if (rm.length) console.info('[Grok Inferno] rules (' + why + '): ' + rm.length + ' removed');
        } catch (e) {
          DIAG.error('sweep', e);
        }
      };
      return S;
    })();

    function reconcileOrder(order, items) {
      const out = [];
      const seen = new Set();
      (Array.isArray(order) ? order : []).forEach(function (u) {
        if (items[u] && !seen.has(u)) {
          seen.add(u);
          out.push(u);
        }
      });
      const fresh = Object.keys(items).filter(function (u) {
        return !seen.has(u);
      });
      fresh.sort(function (a, b) {
        const x = String(items[a].added_at || '');
        const y = String(items[b].added_at || '');
        return x < y ? 1 : x > y ? -1 : 0;
      });
      return fresh.concat(out);
    }

    let bgStarted = false;
    function startBackground() {
      if (bgStarted) return;
      bgStarted = true;
      AAHOST.__giItemsStore = STORE;
      AAHOST.__giOrder = reconcileOrder;
      AAHOST.__giOnVerdict = function (u, method) {
        if (method === 'External Media Upload') GMS.markExternal(u);
      };
      AAHOST.__giOnParentRemoved = function (p, child) {
        GMS.markParent(p, child || 1);
      };
      try {
        MODULES.background(makeChrome('bg'), rtFetch, AAHOST);
      } catch (e) {
        DIAG.error('background start', e);
        console.error('[Grok Inferno] background failed to start', e);
        return;
      }
      try {
        GM_addValueChangeListener('g16:rev', function (_k, _o, _v, remote) {
          if (remote === false) return;
          STORE.ingest('other tab');
          setTimeout(function () {
            STORE.ingest('other tab +150ms');
          }, 150);
          setTimeout(function () {
            STORE.ingest('other tab +700ms');
          }, 700);
        });
      } catch (e) {
        DIAG.error('listener g16:rev', e);
      }
      setInterval(function () {
        if (!document.hidden) STORE.ingest('poll');
      }, 4000);
      document.addEventListener('visibilitychange', function () {
        if (!document.hidden) STORE.ingest('visible');
      });
      window.addEventListener('pagehide', function () {
        STATE.suspend.forEach(function (f) {
          try {
            f();
          } catch (_) {}
        });
      });
    }

    function closeThisGallery() {
      try {
        window.close();
      } catch (_) {}
      setTimeout(function () {
        if (history.length > 1) history.back();
        else location.replace('https://grok.com/imagine');
      }, 200);
    }
    function toggleGallery(_forceOpen) {
      GI_GALLERY.open();
    }
    function installMenu() {
      if (IS_GALLERY && IS_TOP) {
        try {
          GM_addValueChangeListener('gallery:cmd', function (_k, _o, v) {
            if (v && v.op === 'close-others' && v.from !== TAB_ID) closeThisGallery();
          });
        } catch (_) {}
      }
    }

    function mountGallery() {
      try {
        window.stop();
      } catch (_) {}
      const build = function () {
        const html = document.documentElement || document.appendChild(document.createElement('html'));
        html.setAttribute('lang', 'en');
        html.innerHTML =
          '<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
          '<title>Grok Inferno | Gallery</title><link rel="icon" href="' +
          ASSETS.icon +
          '"><style id="gi-gallery-css"></style></head>' +
          '<body>' +
          ASSETS.galleryBody +
          '</body>';
        html.querySelector('#gi-gallery-css').textContent = ASSETS.galleryCss;
        startBackground();
        try {
          MODULES.gallery(makeChrome('gallery'), rtFetch, AAHOST);
        } catch (e) {
          DIAG.error('gallery', e);
          console.error('[Grok Inferno] gallery failed', e);
        }
        // after the gallery's first-screen request, which is already queued
        setTimeout(function () {
          STATE.startup.forEach(function (f) {
            try {
              f();
            } catch (_) {}
          });
        }, 0);
        console.info('[Grok Inferno] gallery open — registry: ' + GMS.keys('g16:i:').length + ' UUIDs');
      };
      if (document.readyState === 'loading' && !document.documentElement)
        document.addEventListener('readystatechange', build, { once: true });
      else build();
    }

    return {
      TAB_ID: TAB_ID,
      IS_TOP: IS_TOP,
      IS_GALLERY: IS_GALLERY,
      ON_GROK_ORIGIN: ON_GROK_ORIGIN,
      HOST: HOST,
      get lastError() {
        return STATE.lastError;
      },
      makeChrome: makeChrome,
      rtFetch: rtFetch,
      gmFetch: gmFetch,
      KV: KV,
      GMS: GMS,
      DIAG: DIAG,
      STORE: STORE,
      installMenu: installMenu,
      mountGallery: mountGallery,
      toggleGallery: toggleGallery
    };
  })();
  const REG = (function () {
    'use strict';
    const C = REGCORE(RT.rtFetch, AAHOST);
    const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
    const GMS = RT.GMS;
    const DIAG = RT.DIAG;
    const SITE = { X: 1, Reddit: 1, Discord: 1, External: 1 };
    const t0 = new Map();
    const done = new Map();
    const inflight = new Map();
    const TRANSIENT = { 'no API response': 1, 'EXIF uncertain': 1, error: 1, 'awaiting validation': 1 };

    function short(u) {
      return String(u).slice(0, 8) + '…';
    }
    function normSrc(s) {
      const r = String(s || '').trim();
      const l = r.toLowerCase();
      if (r === 'X' || l === 'x' || l === 'twitter') return 'X';
      if (l === 'reddit') return 'Reddit';
      if (l === 'discord') return 'Discord';
      if (l === 'import') return 'Import';
      if (l === 'backup') return 'Backup';
      if (l === 'web' || l === 'external') return 'External';
      if (l === 'grok') return 'Grok';
      return r;
    }

    async function getAsset(u) {
      let a = null;
      if (typeof window.__giAssetQuick === 'function') {
        try {
          a = await window.__giAssetQuick(u);
        } catch (_) {
          a = null;
        }
        if (a && C.hasGenBlock(a)) return { asset: a, full: false };
        if (a && window.__giAssetQuickCreds === true) return { asset: a, full: false };
        try {
          const r = await C.fetchJsonEx('https://grok.com/rest/assets/' + u, 12000, true);
          const a2 = r.ok === false ? null : C.unwrapAssetPayload(r.json);
          if (a2 && (a2.assetId || a2.id || a2.mimeType || a2.key || a2.mediaGenInput))
            return { asset: a2, full: true };
          const cls = C.classifyAssetAnswer(r.status, r.json, u);
          if (!a && (cls.kind === 'offline' || cls.kind === 'missing')) return { asset: null, gone: true };
        } catch (_) {}
        return { asset: a, full: false };
      }
      const asset = await C.fetchAsset(u);
      return { asset: asset, full: true };
    }

    function indexOk(asset, u, src) {
      const out = {};
      return C.computeIndexMethod(asset, { uuid: u, source: src }, out).then(function (m) {
        return { method: m, unsure: !!out.unsure };
      });
    }

    function applyParents(u, parents) {
      let retro = 0;
      parents.forEach(function (p) {
        if (!UUID_RE.test(p) || p === u) return;
        GMS.markParent(p, u);
        if (GMS.rec(p)) {
          GMS.drop(p);
          retro++;
          console.info('[Grok Inferno] parent removed from gallery (rule c):', p, '← child', short(u));
        }
      });
      if (retro) DIAG.count('retro', retro);
      return retro;
    }

    const ORIGIN = (function () {
      const found = new Map();
      const pending = new Map();
      let timer = null;
      const pageWin = typeof unsafeWindow !== 'undefined' && unsafeWindow ? unsafeWindow : window;
      function clean(v) {
        return String(v == null ? '' : v)
          .replace(/\s+/g, ' ')
          .trim()
          .slice(0, 80);
      }
      function nodesFor(u) {
        try {
          return Array.from(
            document.querySelectorAll(
              '[data-uuid="' +
                u +
                '"], [data-gi-uuid="' +
                u +
                '"], a[href*="' +
                u +
                '"], img[src*="' +
                u +
                '"], video[src*="' +
                u +
                '"], source[src*="' +
                u +
                '"]'
            )
          );
        } catch (_) {
          return [];
        }
      }
      function holderBeforeThumbs(node, selector) {
        const box = node.closest('.grok-thumbs-below, .grok-batch-thumbs');
        if (!box) return null;
        let prev = box.previousElementSibling;
        while (prev && prev.matches('.grok-thumbs-below, .grok-batch-thumbs')) prev = prev.previousElementSibling;
        if (!prev) return null;
        return prev.matches(selector) ? prev : prev.querySelector(selector);
      }
      const X_RESERVED = {
        i: 1,
        home: 1,
        search: 1,
        explore: 1,
        notifications: 1,
        messages: 1,
        settings: 1,
        compose: 1,
        intent: 1,
        hashtag: 1,
        share: 1
      };
      function xUserFromHref(href) {
        const m = String(href || '').match(
          /^(?:https?:\/\/(?:www\.)?(?:x|twitter)\.com)?\/([A-Za-z0-9_]{1,15})(?:\/status\/\d+|\/?$)/
        );
        return m && !X_RESERVED[m[1].toLowerCase()] ? m[1] : '';
      }
      function fromX(node) {
        let el = node;
        for (let depth = 0; el && depth < 30; depth++, el = el.parentElement) {
          if (!el.querySelectorAll) continue;
          const named = el.querySelectorAll('[data-testid="User-Name"] a[href^="/"]');
          for (let i = 0; i < named.length; i++) {
            const user = xUserFromHref(named[i].getAttribute('href'));
            if (user) return { user: user };
          }
          const links = el.querySelectorAll('a[href*="/status/"]');
          if (!links.length) continue;
          const ordered = [];
          for (let i = 0; i < links.length; i++) if (links[i].querySelector('time')) ordered.push(links[i]);
          for (let i = 0; i < links.length; i++) ordered.push(links[i]);
          for (let i = 0; i < ordered.length; i++) {
            const user = xUserFromHref(ordered[i].getAttribute('href'));
            if (user) return { user: user };
          }
          const handle = Array.prototype.find.call(el.querySelectorAll('span'), function (sp) {
            return /^@[A-Za-z0-9_]{1,15}$/.test((sp.textContent || '').trim());
          });
          if (handle) return { user: handle.textContent.trim().slice(1) };
          return null;
        }
        return null;
      }
      function fromReddit(node) {
        const postSelector =
          'shreddit-comment, shreddit-post, [data-testid="post-container"], article[id^="t3_"], [data-author], .thing';
        const holder = node.closest(postSelector) || holderBeforeThumbs(node, postSelector);
        if (holder) {
          const a = holder.getAttribute('author') || holder.getAttribute('data-author');
          if (a && a !== '[deleted]') return { user: clean(a) };
          const link = holder.querySelector('a[href*="/user/"], a[href*="/u/"]');
          const m = link && (link.getAttribute('href') || '').match(/\/(?:user|u)\/([A-Za-z0-9_-]{2,40})/);
          if (m) return { user: m[1] };
        }
        return null;
      }
      function discordAuthorFromReact(li) {
        try {
          const el = pageWin.document && li.id ? pageWin.document.getElementById(li.id) : li;
          if (!el) return null;
          const key = Object.keys(el).find(function (k) {
            return k.indexOf('__reactFiber$') === 0;
          });
          let fiber = key ? el[key] : null;
          for (let i = 0; fiber && i < 30; i++, fiber = fiber.return) {
            const props = fiber.memoizedProps;
            const msg =
              props && (props.message || (props.children && props.children.props && props.children.props.message));
            if (msg && msg.author && msg.author.id) {
              return {
                id: String(msg.author.id),
                user: clean(msg.author.username),
                global: clean(msg.author.globalName || msg.author.global_name)
              };
            }
          }
        } catch (_) {}
        return null;
      }
      function fromDiscord(node) {
        let li = node.closest('li[id^="chat-messages-"]');
        if (!li) return null;
        const author = discordAuthorFromReact(li) || {};
        let header = null;
        for (let cur = li, i = 0; cur && i < 60; cur = cur.previousElementSibling, i++) {
          if (!cur.matches || !cur.matches('li[id^="chat-messages-"]')) continue;
          header = cur.querySelector('[id^="message-username-"]');
          if (header) break;
        }
        const nick = header ? clean((header.querySelector('[class*="username"]') || header).textContent) : '';
        if (!author.id && header) {
          const avatar = header.closest('li') && header.closest('li').querySelector('img[src*="/avatars/"]');
          const m = avatar && (avatar.getAttribute('src') || '').match(/\/avatars\/(\d{5,25})\//);
          if (m) author.id = m[1];
        }
        if (!author.id && !nick) return null;
        return { nick: nick || author.global || author.user || '', user: author.user || '', id: author.id || '' };
      }
      function resolve(u, src) {
        const list = nodesFor(u);
        for (let i = 0; i < list.length; i++) {
          let o = null;
          try {
            if (src === 'X') o = fromX(list[i]);
            else if (src === 'Reddit') o = fromReddit(list[i]);
            else if (src === 'Discord') o = fromDiscord(list[i]);
          } catch (_) {
            o = null;
          }
          if (o) return Object.assign({ site: src }, o);
        }
        return null;
      }
      const MAX_TRIES = 120;
      let observer = null;
      let observerTimer = null;
      function settle(u, o) {
        pending.delete(u);
        found.set(u, o);
        if (GMS.setOrigin(u, o)) GMS.ping(1);
      }
      function attempt(u, counted) {
        const job = pending.get(u);
        if (!job) return;
        const r = GMS.rec(u);
        if (r && (r.o || r.e)) {
          pending.delete(u);
          return;
        }
        const o = resolve(u, job.src);
        if (o) {
          settle(u, o);
          return;
        }
        if (counted && ++job.tries >= MAX_TRIES) pending.delete(u);
      }
      function sweep(counted) {
        Array.from(pending.keys()).forEach(function (u) {
          attempt(u, counted);
        });
        if (!pending.size) stopWatching();
      }
      function stopWatching() {
        if (observer) {
          observer.disconnect();
          observer = null;
        }
        if (timer) {
          clearTimeout(timer);
          timer = null;
        }
      }
      function loop() {
        timer = null;
        sweep(true);
        if (pending.size) timer = setTimeout(loop, 1000);
      }
      function watch() {
        if (!timer) timer = setTimeout(loop, 250);
        if (observer || typeof MutationObserver === 'undefined' || !document.documentElement) return;
        observer = new MutationObserver(function () {
          if (observerTimer) return;
          observerTimer = setTimeout(function () {
            observerTimer = null;
            if (pending.size) sweep(false);
          }, 200);
        });
        observer.observe(document.documentElement, { childList: true, subtree: true });
      }
      return {
        get: function (u) {
          return found.get(u) || null;
        },
        hint: function (u, src, o) {
          u = String(u || '').toLowerCase();
          if (!UUID_RE.test(u) || !o || found.has(u)) return;
          settle(u, Object.assign({ site: src }, o));
        },
        track: function (u, src) {
          if (RT.IS_GALLERY || !(src === 'X' || src === 'Reddit' || src === 'Discord')) return;
          if (found.has(u)) {
            if (GMS.setOrigin(u, found.get(u))) GMS.ping(1);
            return;
          }
          const r = GMS.rec(u);
          if (r && (r.o || r.e)) return;
          if (!pending.has(u)) pending.set(u, { src: src, tries: 0 });
          else pending.get(u).tries = 0;
          attempt(u, false);
          if (pending.size) watch();
        }
      };
    })();

    async function register(entries, ctx) {
      ctx = ctx || {};
      const accepted = [];
      const rejected = {};
      let rejectedCount = 0;
      const rej = function (reason, u) {
        rejected[reason] = (rejected[reason] || 0) + 1;
        rejectedCount++;
        DIAG.reject(reason, u);
        if (!TRANSIENT[reason]) done.set(u, reason);
        return null;
      };
      const one = async function (e) {
        const u = String((e && e.uuid) || '')
          .toLowerCase()
          .trim();
        if (!UUID_RE.test(u)) return;
        const src = normSrc(e.source || ctx.source);
        if (RT.IS_GALLERY && !ctx.manual && !ctx.sync) return rej('gallery', u);
        if (src === 'Grok') return rej('grok page', u);
        if (GMS.isExternal(u)) return rej('External Media Upload', u);
        if (GMS.isParent(u)) return rej('is parent of another UUID', u);
        if (GMS.rec(u)) {
          done.set(u, 'ok');
          return rej('already registered', u);
        }
        if (done.get(u) === 'ok') done.delete(u);
        let asset = e.asset || null;
        let gone = false;
        if (!asset) {
          const got = await getAsset(u);
          asset = got.asset;
          gone = !!got.gone;
        }
        const fromSite = !!SITE[src];
        if (!asset) {
          if (gone) return rej('asset missing', u);
          if (!(fromSite && e.validated)) return rej(fromSite ? 'awaiting validation' : 'no API response', u);
        }
        let method = '';
        if (asset) {
          if (C.backupIsDeleted(asset)) return rej('deleted / moderated', u);
          const v = await indexOk(asset, u, src);
          if (v.method === 'External Media Upload' && !v.unsure) {
            GMS.markExternal(u);
            return rej('External Media Upload', u);
          }
          if (v.unsure && v.method === 'External Media Upload') return rej('EXIF uncertain', u);
          method = v.method;
          if (GMS.isParent(u)) return rej('is parent of another UUID', u);
        }
        const kind = e.kind || (asset ? (C.detectKind(asset).file_type === 'mp4' ? 'Video' : 'Image') : '');
        const rec = {
          u: u,
          s: src === 'Backup' ? 'Grok' : SITE[src] || src === 'Import' ? src : 'Import',
          at: Date.now()
        };
        if (kind) rec.k = kind;
        if (method) rec.m = method;
        if (e.email) rec.e = String(e.email).toLowerCase();
        const origin = e.origin || ORIGIN.get(u);
        if (origin && !rec.e) rec.o = origin;
        const prompt = e.prompt || (asset ? C.extractPrompt(asset) : '');
        if (prompt) rec.pr = String(prompt).slice(0, 200);
        const created = e.created || (asset ? C.extractCreated(asset) : '');
        if (created) rec.c = String(created).slice(0, 40);
        if (
          e.thumb &&
          /^https:\/\//.test(e.thumb) &&
          String(e.thumb).length < 220 &&
          String(e.thumb).indexOf('/imagine/post/') === -1
        )
          rec.th = e.thumb;
        GMS.put(u, rec);
        if (!rec.o && !rec.e && ORIGIN.get(u)) GMS.setOrigin(u, ORIGIN.get(u));
        if (asset) applyParents(u, C.extractParents(asset, u));
        accepted.push(u);
        done.set(u, 'ok');
        DIAG.count('reg');
        const ts = t0.get(u);
        const ms = ts ? Math.round(performance.now() - ts) : -1;
        if (ms >= 0) DIAG.latency(ms);
        if (!ctx.quiet)
          console.info('[Grok Inferno] registered [' + rec.s + '] ' + u + (ms >= 0 ? ' in ' + ms + ' ms' : ''));
      };
      let next = 0;
      const list = entries || [];
      const lane = async function () {
        while (next < list.length) {
          const e = list[next++];
          const u = String((e && e.uuid) || '').toLowerCase();
          if (inflight.has(u)) {
            try {
              await inflight.get(u);
            } catch (_) {}
            if (done.get(u) === 'ok') continue;
          }
          const p = one(e).catch(function (err) {
            DIAG.error('register ' + short(u), err);
            rejected.error = (rejected.error || 0) + 1;
            rejectedCount++;
          });
          inflight.set(u, p);
          try {
            await p;
          } finally {
            inflight.delete(u);
          }
        }
      };
      await Promise.all([lane(), lane(), lane(), lane(), lane(), lane()]);
      if (accepted.length) GMS.ping(accepted.length);
      return { accepted: accepted, rejected: rejected, rejectedCount: rejectedCount };
    }

    function seen(u) {
      if (!t0.has(u)) t0.set(u, performance.now());
    }
    function fromDetection(uuid, result, src) {
      const u = String(uuid || '')
        .toLowerCase()
        .trim();
      if (!UUID_RE.test(u)) return;
      seen(u);
      ORIGIN.track(u, normSrc(src));
      if (done.get(u) === 'ok' && !GMS.rec(u)) done.delete(u);
      if (done.has(u)) return;
      DIAG.count('det');
      const thumb = result && result.thumb && !/^(blob|data):/i.test(String(result.thumb)) ? result.thumb : '';
      register(
        [
          {
            uuid: u,
            source: src,
            kind: (result && result.kind) || '',
            thumb: thumb,
            prompt: (result && result.prompt) || '',
            validated: true
          }
        ],
        { via: 'detect' }
      ).catch(function (e) {
        DIAG.error('fromDetection', e);
      });
    }
    function early(uuid, src) {
      const u = String(uuid || '')
        .toLowerCase()
        .trim();
      if (!UUID_RE.test(u)) return;
      seen(u);
      ORIGIN.track(u, normSrc(src));
      if (done.get(u) === 'ok' && !GMS.rec(u)) done.delete(u);
      if (done.has(u) || inflight.has(u)) return;
      DIAG.count('early');
      register([{ uuid: u, source: src, validated: false }], { via: 'early' }).catch(function (e) {
        DIAG.error('early', e);
      });
    }

    function wait(ms) {
      return new Promise(function (r) {
        setTimeout(r, ms);
      });
    }
    async function postJson(url, body, timeout) {
      const ctrl = new AbortController();
      const t = setTimeout(function () {
        ctrl.abort();
      }, timeout || 60000);
      try {
        const r = await fetch(url, {
          method: 'POST',
          signal: ctrl.signal,
          credentials: 'include',
          headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
          body: JSON.stringify(body)
        });
        if (!r.ok) return { ok: false, status: r.status, json: null };
        return { ok: true, status: r.status, json: await r.json() };
      } catch (_) {
        return { ok: false, status: 0, json: null };
      } finally {
        clearTimeout(t);
      }
    }
    function postOwner(p) {
      return String((p && (p.userId || p.user_id || p.ownerUserId || p.creatorId)) || '');
    }
    function postIsVideo(p) {
      const t = String((p && (p.mediaType || p.type || p.mimeType)) || '').toLowerCase();
      return t.indexOf('video') !== -1 || /\.(mp4|webm|mov)(?:$|\?)/i.test(String((p && p.mediaUrl) || ''));
    }
    async function listAll(progress) {
      const byId = new Map();
      const postParents = new Map();
      const stats = { endpoints: [], pages: 0, incomplete: [] };
      let imgs = 0,
        vids = 0;
      const count = function (a) {
        if (C.assetIsVideo(a)) vids++;
        else imgs++;
      };
      const assetPass = async function (label, extra) {
        let token = null,
          pages = 0,
          fails = 0,
          complete = false;
        while (pages < 10000) {
          const params = new URLSearchParams(
            Object.assign(
              { pageSize: '50', orderBy: 'ORDER_BY_CREATE_TIME', source: 'SOURCE_ANY', includeImagineFiles: 'true' },
              extra || {}
            )
          );
          if (token) params.set('pageToken', String(token));
          let data = null;
          try {
            data = await C.fetchJson('https://grok.com/rest/assets?' + params.toString(), 60000, true);
          } catch (_) {
            data = null;
          }
          if (!data) {
            if (++fails >= 10) break;
            await wait(Math.min(800 * fails, 8000));
            continue;
          }
          fails = 0;
          const items = data.assets || data.items || C.pickAssetsItems(data) || [];
          items.forEach(function (a) {
            const id = C.backupAssetId(a);
            if (!UUID_RE.test(id)) return;
            const prev = byId.get(id);
            if (!prev) count(a);
            byId.set(id, Object.assign({}, prev || {}, a));
          });
          pages++;
          stats.pages++;
          progress({ phase: 'list', label: label, pages: stats.pages, found: byId.size, images: imgs, videos: vids });
          token = data.nextPageToken || data.next_page_token || C.pickAssetsToken(data) || null;
          if (!token || !items.length) {
            complete = true;
            break;
          }
          await wait(120);
        }
        stats.endpoints.push({ endpoint: 'GET /rest/assets (' + label + ')', pages: pages, complete: complete });
        if (!complete) stats.incomplete.push(label);
      };
      let me = '';
      const owners = new Map();
      const postPass = async function (label, source) {
        let cursor = null,
          pages = 0,
          fails = 0,
          stale = 0,
          complete = false;
        const seenHere = new Set();
        const take = function (p, parentId, inherited) {
          if (!p || typeof p !== 'object') return 0;
          const id = String(p.id || p.postId || p.assetId || '').toLowerCase();
          if (!UUID_RE.test(id)) return 0;
          const owner = postOwner(p);
          const mine = owner ? !!me && owner === me : inherited || byId.has(id);
          let fresh = 0;
          if (!seenHere.has(id)) {
            seenHere.add(id);
            fresh++;
          }
          if (mine) {
            const ps = postParents.get(id) || [];
            [parentId, p.originalPostId, p.parentPostId, p.parentId].forEach(function (x) {
              x = String(x || '').toLowerCase();
              if (UUID_RE.test(x) && x !== id && ps.indexOf(x) === -1) ps.push(x);
            });
            postParents.set(id, ps);
            if (!byId.has(id)) {
              const a = {
                assetId: id,
                mimeType: p.mimeType || (postIsVideo(p) ? 'video/mp4' : 'image/jpeg'),
                createTime: p.createTime || p.createdAt || '',
                key: p.mediaUrl || '',
                fromPostList: true
              };
              byId.set(id, a);
              count(a);
            }
          }
          (Array.isArray(p.childPosts) ? p.childPosts : []).forEach(function (c) {
            fresh += take(c, id, mine);
          });
          return fresh;
        };
        while (pages < 10000) {
          const body = { limit: 40, filter: source ? { source: source, safeForWork: false } : { safeForWork: false } };
          if (cursor) body.cursor = String(cursor);
          const r = await postJson('https://grok.com/rest/media/post/list', body, 60000);
          if (!r.ok) {
            if (r.status >= 400 && r.status < 500 && r.status !== 429) break;
            if (++fails >= 8) break;
            await wait(Math.min(800 * fails, 8000));
            continue;
          }
          fails = 0;
          const data = r.json || {};
          const posts = data.posts || data.items || data.mediaPosts || [];
          let fresh = 0;
          posts.forEach(function (p) {
            fresh += take(p, '', false);
          });
          pages++;
          stats.pages++;
          progress({ phase: 'list', label: label, pages: stats.pages, found: byId.size, images: imgs, videos: vids });
          cursor = data.nextCursor || data.next_cursor || data.cursor || null;
          if (!cursor || !posts.length) {
            complete = true;
            break;
          }
          if (!fresh) {
            if (++stale >= 3) {
              complete = true;
              break;
            }
          } else stale = 0;
          await wait(120);
        }
        stats.endpoints.push({
          endpoint: 'POST /rest/media/post/list (' + label + ')',
          pages: pages,
          complete: complete
        });
      };
      await assetPass('latest', { isLatest: 'true' });
      await assetPass('all versions', {});
      byId.forEach(function (a) {
        const o = postOwner(a);
        if (o) owners.set(o, (owners.get(o) || 0) + 1);
      });
      owners.forEach(function (n, o) {
        if (!me || n > owners.get(me)) me = o;
      });
      await postPass('saved', 'MEDIA_POST_SOURCE_LIKED');
      await postPass('all posts', null);
      return { list: Array.from(byId.values()), postParents: postParents, images: imgs, videos: vids, stats: stats };
    }
    function hasLineage(a) {
      if (!a) return false;
      if (a.mediaGenInput && typeof a.mediaGenInput === 'object') return true;
      if (a.auxKeys && typeof a.auxKeys === 'object') return true;
      return [
        'parentId',
        'parentUuid',
        'sourceVideoId',
        'videoId',
        'sourceAssetId',
        'parentAssetId',
        'originalPostId'
      ].some(function (k) {
        return a[k] != null;
      });
    }
    let syncRunning = null;
    function syncAccount(expectedEmail, progressCb) {
      if (syncRunning) return Promise.resolve({ ok: false, error: 'A sync is already running' });
      let last = 0,
        pendingP = null,
        timer = null;
      const progress = function (p) {
        const now = Date.now();
        if (now - last >= 250) {
          last = now;
          if (timer) {
            clearTimeout(timer);
            timer = null;
          }
          progressCb(p);
          return;
        }
        pendingP = p;
        if (!timer)
          timer = setTimeout(function () {
            timer = null;
            last = Date.now();
            if (pendingP) progressCb(pendingP);
          }, 250);
      };
      syncRunning = (async function () {
        const email = String((await C.resolveUserEmail()) || '').toLowerCase();
        if (!email) return { ok: false, error: 'Could not read the account email (are you logged in on grok.com?)' };
        if (expectedEmail && String(expectedEmail).toLowerCase() !== email) {
          return {
            ok: false,
            error: 'The account logged in on Grok changed (' + email + '). Open Sync account again.'
          };
        }
        if (GMS.accountComplete(email)) return { ok: false, already: true, email: email };
        const L = await listAll(function (p) {
          progress(Object.assign({ email: email }, p));
        });
        const all = L.list;
        const found = all.length;
        const need = all.filter(function (a) {
          return !hasLineage(a) && C.backupIsMediaMime(a) && !C.backupIsDeleted(a);
        });
        let ln = 0,
          li = 0;
        const lw = async function () {
          while (li < need.length) {
            const a = need[li++];
            try {
              const full = C.unwrapAssetPayload(
                await C.fetchJson('https://grok.com/rest/assets/' + C.backupAssetId(a), 12000, true)
              );
              if (full && C.backupAssetId(full) === C.backupAssetId(a)) Object.assign(a, full);
            } catch (_) {}
            ln++;
            progress({
              phase: 'lineage',
              email: email,
              found: found,
              done: ln,
              total: need.length,
              images: L.images,
              videos: L.videos
            });
          }
        };
        await Promise.all([lw(), lw(), lw(), lw()]);
        const rel = new Map();
        all.forEach(function (a) {
          const id = C.backupAssetId(a);
          const ps = C.extractParents(a, id).slice();
          (L.postParents.get(id) || []).forEach(function (p) {
            if (ps.indexOf(p) === -1) ps.push(p);
          });
          rel.set(id, ps);
        });
        const ancestors = new Set();
        rel.forEach(function (ps) {
          const stack = ps.slice();
          let guard = 0;
          while (stack.length && guard++ < 20000) {
            const p = stack.pop();
            if (ancestors.has(p)) continue;
            ancestors.add(p);
            (rel.get(p) || []).forEach(function (q) {
              if (!ancestors.has(q)) stack.push(q);
            });
          }
        });
        ancestors.forEach(function (p) {
          GMS.markParent(p, 'backup');
        });
        const st = {
          listed: found,
          media: 0,
          deleted: 0,
          tombstoned: 0,
          parents: 0,
          external: 0,
          unsure: 0,
          grok: 0,
          already: 0
        };
        const tomb = new Set(GMS.tomb());
        const cand = [];
        all.forEach(function (a) {
          const id = C.backupAssetId(a);
          if (!C.backupIsMediaMime(a)) return;
          st.media++;
          if (C.backupIsDeleted(a)) {
            st.deleted++;
            return;
          }
          if (tomb.has(id)) {
            st.tombstoned++;
            return;
          }
          if (ancestors.has(id)) {
            st.parents++;
            return;
          }
          cand.push(a);
        });
        let retro = 0;
        ancestors.forEach(function (p) {
          if (GMS.rec(p)) {
            GMS.drop(p);
            retro++;
          }
        });
        if (retro) DIAG.count('retro', retro);
        progress({
          phase: 'filter-leaves',
          email: email,
          found: found,
          total: found,
          leaves: cand.length,
          prunedParents: st.parents,
          skipped: st.deleted + st.tombstoned,
          images: L.images,
          videos: L.videos
        });
        let doneN = 0,
          imgN = 0,
          vidN = 0;
        const entries = cand.map(function (a) {
          const id = C.backupAssetId(a);
          return {
            uuid: id,
            source: 'Backup',
            asset: a,
            email: email,
            kind: C.assetIsVideo(a) ? 'Video' : 'Image',
            created: String(a.createTime || a.createdAt || '')
          };
        });
        const CH = 60;
        let accepted = 0;
        const rejTot = {};
        for (let i = 0; i < entries.length; i += CH) {
          const chunk = entries.slice(i, i + CH);
          const r = await register(chunk, { via: 'sync', quiet: true, sync: true });
          accepted += r.accepted.length;
          r.accepted.forEach(function (u) {
            const e = chunk.find(function (x) {
              return x.uuid === u;
            });
            if (e && e.kind === 'Video') vidN++;
            else imgN++;
          });
          Object.keys(r.rejected).forEach(function (k) {
            rejTot[k] = (rejTot[k] || 0) + r.rejected[k];
          });
          doneN += chunk.length;
          progress({
            phase: 'register',
            email: email,
            found: found,
            grok: cand.length,
            leaves: cand.length,
            done: doneN,
            total: entries.length,
            images: imgN,
            videos: vidN,
            prunedParents: st.parents
          });
        }
        const RETRY = { 'EXIF uncertain': 1, 'no API response': 1, error: 1, 'awaiting validation': 1 };
        for (let round = 1; round <= 2; round++) {
          const again = entries.filter(function (e) {
            return !GMS.rec(e.uuid) && !done.has(e.uuid);
          });
          if (!again.length) break;
          Object.keys(RETRY).forEach(function (k) {
            delete rejTot[k];
          });
          await wait(1500 * round);
          for (let i = 0; i < again.length; i += CH) {
            const chunk = again.slice(i, i + CH);
            const r = await register(chunk, { via: 'sync-retry', quiet: true, sync: true });
            accepted += r.accepted.length;
            r.accepted.forEach(function (u) {
              const e = chunk.find(function (x) {
                return x.uuid === u;
              });
              if (e && e.kind === 'Video') vidN++;
              else imgN++;
            });
            Object.keys(r.rejected).forEach(function (k) {
              rejTot[k] = (rejTot[k] || 0) + r.rejected[k];
            });
            progress({
              phase: 'retry',
              email: email,
              found: found,
              round: round,
              done: Math.min(i + CH, again.length),
              total: again.length,
              images: imgN,
              videos: vidN
            });
          }
        }
        if (pendingP) {
          progressCb(pendingP);
          pendingP = null;
        }
        const already = rejTot['already registered'] || 0;
        const complete = !L.stats.incomplete.length;
        GMS.addAccount(email, accepted + already, complete);
        console.info('[Grok Inferno] account sync endpoints:', L.stats.endpoints);
        console.info(
          '[Grok Inferno] account sync: ' +
            found +
            ' listed · ' +
            cand.length +
            ' tips · ' +
            accepted +
            ' new · ' +
            already +
            ' already present · rejections',
          rejTot
        );
        return {
          ok: true,
          email: email,
          accepted: accepted + already,
          added: accepted,
          images: imgN,
          videos: vidN,
          totalListed: found,
          pages: L.stats.pages,
          endpoints: L.stats.endpoints,
          complete: complete,
          grok: cand.length,
          prunedParents: st.parents,
          retroRemoved: retro,
          skippedUploads: rejTot['External Media Upload'] || 0,
          skippedUnknown: (rejTot['EXIF uncertain'] || 0) + (rejTot['no API response'] || 0),
          skippedDeleted: st.deleted + (rejTot['deleted / moderated'] || 0),
          skippedTombstoned: st.tombstoned,
          rejected: rejTot
        };
      })().finally(function () {
        syncRunning = null;
      });
      return syncRunning;
    }

    return {
      register: register,
      fromDetection: fromDetection,
      originHint: ORIGIN.hint,
      early: early,
      syncAccount: syncAccount,
      _core: C,
      _done: done
    };
  })();
  (function boot() {
    if (RT.IS_GALLERY) {
      RT.mountGallery();
      RT.installMenu();
      return;
    }
    try {
      MODULES.content(RT.makeChrome('content'), AAHOST);
    } catch (e) {
      RT.DIAG.error('detection (boot)', e);
      console.error('[Grok Inferno] detection failed', e);
    }
    RT.installMenu();
    if (RT.ON_GROK_ORIGIN && RT.IS_TOP) {
      let lastShare = 0;
      const share = function (why) {
        const now = Date.now();
        if (now - lastShare < 60000) return;
        lastShare = now;
        RT.STORE.share(why);
      };
      setTimeout(function () {
        share('grok page');
      }, 4000);
      document.addEventListener('visibilitychange', function () {
        if (!document.hidden) share('grok page visible');
      });
    }
  })();
})();
