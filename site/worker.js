const PODCAST_RSS = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:itunes="http://www.itunes.com/dtds/podcast-1.0.dtd" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
<title>QuickPrompt Solutions Podcasts</title>
<link>https://quickprompt.solutions/podcasts</link>
<atom:link href="https://quickprompt.solutions/podcast.xml" rel="self" type="application/rss+xml"/>
<description>The humanity-run creator platform: podcasts made and shared by creators, credited to them, always. No conceptual laundering. No credit hijacking. No IP theft.</description>
<language>en-us</language>
<itunes:author>QuickPrompt Solutions</itunes:author>
<itunes:owner>
<itunes:name>QuickPrompt Solutions</itunes:name>
<itunes:email>info@quickprompt.solutions</itunes:email>
</itunes:owner>
<itunes:summary>Podcasts from QuickPrompt Solutions, the humanity-run AI and creator platform.</itunes:summary>
<itunes:image href="https://quickprompt.solutions/media/omniguard-cover.png"/>
<image>
<url>https://quickprompt.solutions/media/omniguard-cover.png</url>
<title>QuickPrompt Solutions Podcasts</title>
<link>https://quickprompt.solutions/podcasts</link>
</image>
<itunes:category text="Technology"/>
<itunes:explicit>false</itunes:explicit>
<item>
<title>OmniGuard</title>
<link>https://quickprompt.solutions/podcasts</link>
<description>The OmniGuard episode from QuickPrompt Solutions.</description>
<enclosure url="https://quickprompt.solutions/media/omniguard.mp3" length="5741694" type="audio/mpeg"/>
<guid isPermaLink="false">quickprompt-omniguard-episode-1</guid>
<pubDate>Thu, 11 Dec 2026 00:00:00 GMT</pubDate>
<itunes:image href="https://quickprompt.solutions/media/omniguard-cover.png"/>
<itunes:explicit>false</itunes:explicit>
</item>
</channel>
</rss>`;

const SOCIAL_HTML = "<!doctype html><html lang=\"en\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1,viewport-fit=cover\"><meta name=\"theme-color\" content=\"#070b14\">\n<title>Social — QuickPrompt Solutions</title><meta property=\"og:type\" content=\"website\"><meta property=\"og:site_name\" content=\"QuickPrompt Solutions\"><meta property=\"og:url\" content=\"https://quickprompt.solutions/social\"><link rel=\"canonical\" href=\"https://quickprompt.solutions/social\"><meta property=\"og:title\" content=\"QuickPrompt Social\"><meta property=\"og:description\" content=\"Posts, reels, stories, groups and creators — your work stays yours, credited to you.\"><meta property=\"og:image\" content=\"https://quickprompt.solutions/media/omniguard-cover.png\"><meta name=\"twitter:card\" content=\"summary_large_image\"><meta name=\"description\" content=\"The humanity-run social platform: posts, reels, stories, groups, creators — credited to the origin, governed from the inside.\">\n<link rel=\"manifest\" href=\"/manifest.webmanifest\"><link rel=\"apple-touch-icon\" href=\"/apple-touch-icon.png\"><link rel=\"icon\" type=\"image/webp\" href=\"/media/omniguard-cover.webp\">\n<style>\n:root{color-scheme:dark;--bg:#070b14;--card:#101827;--card2:#0b1220;--line:#263650;--fg:#eef2ff;--muted:#9aa4b6;--accent:#1f4fd8;--accent2:#0f766e;--sky:#7dd3fc;--top:57px}\n*{box-sizing:border-box}[hidden]{display:none!important}html{scroll-behavior:smooth}\nbody{margin:0;font:16px/1.55 -apple-system,BlinkMacSystemFont,\"Segoe UI\",Roboto,Helvetica,Arial,sans-serif;background:var(--bg);color:var(--fg);-webkit-tap-highlight-color:transparent}\na{color:var(--sky)}button{font:inherit;color:inherit}button:focus-visible,a:focus-visible,input:focus-visible,textarea:focus-visible,select:focus-visible{outline:2px solid var(--sky);outline-offset:2px}\n.skip{position:absolute;left:-999px}.skip:focus{left:12px;top:12px;z-index:99;background:var(--accent);color:#fff;padding:10px 14px;border-radius:10px}\nheader.topbar{position:sticky;top:0;height:var(--top);background:rgba(7,11,20,.97);backdrop-filter:blur(10px);border-bottom:1px solid var(--line);z-index:40}\n.toprow{max-width:1280px;margin:0 auto;height:100%;display:flex;align-items:center;gap:10px;padding:0 14px}\n.brand{font-weight:800;font-size:1.15rem;white-space:nowrap}.brand a{color:var(--fg);text-decoration:none}.badge{color:var(--sky)}\n.iconbtn{position:relative;width:44px;height:44px;flex:none;border-radius:50%;border:1px solid var(--line);background:var(--card);cursor:pointer;font-size:19px;display:flex;align-items:center;justify-content:center}\n.iconbtn:hover{border-color:var(--sky)}\n.nbadge{position:absolute;top:-4px;right:-4px;min-width:19px;height:19px;padding:0 5px;border-radius:999px;background:#dc2626;color:#fff;font:700 11px/19px inherit;text-align:center}\n.hsearch{flex:1;max-width:420px;margin:0 auto}\n.hsearch input{border-radius:999px;margin:0;padding:10px 16px}\n.shell.solo{display:block}.shell.solo main.center{max-width:760px;margin:0 auto;border:0}\n.shell{max-width:1280px;margin:0 auto;display:grid;grid-template-columns:248px minmax(0,640px) 340px;gap:22px;justify-content:center;padding:0 14px}\n.leftnav{position:sticky;top:var(--top);height:calc(100dvh - var(--top));padding:16px 4px;overflow-y:auto}\n.leftnav nav{display:flex;flex-direction:column;gap:2px}\n.leftnav nav button{display:flex;align-items:center;gap:14px;width:100%;min-height:50px;padding:10px 14px;border:0;border-radius:999px;background:none;cursor:pointer;font-size:1.05rem;text-align:left}\n.leftnav nav button:hover{background:var(--card)}\n.leftnav nav button.on{font-weight:800;color:#fff;background:var(--card);box-shadow:inset 3px 0 0 var(--sky)}\n.leftnav .ic{font-size:21px;width:26px;text-align:center;flex:none}\n.createbtn{width:100%;min-height:52px;margin:14px 0;border:0;border-radius:999px;background:var(--accent);color:#fff;font-weight:800;font-size:1.02rem;cursor:pointer}\n.createbtn:hover{filter:brightness(1.15)}\n.userchip{display:flex;align-items:center;gap:10px;padding:10px;border:1px solid var(--line);border-radius:16px;margin-top:8px}\n.rightrail{position:sticky;top:var(--top);height:calc(100dvh - var(--top));padding:16px 0;overflow-y:auto}\n.railcard{background:var(--card);border:1px solid var(--line);border-radius:18px;padding:14px 16px;margin-bottom:14px}\n.railcard h3{margin:2px 0 10px;font-size:1.05rem}\nmain.center{min-width:0;padding:0 0 90px;border-left:1px solid var(--line);border-right:1px solid var(--line)}\n.centerpad{padding:0 16px}\n.feedtabs{position:sticky;top:var(--top);z-index:30;display:flex;background:rgba(7,11,20,.92);backdrop-filter:blur(10px);border-bottom:1px solid var(--line)}\n.feedtabs button{flex:1;min-height:52px;background:none;border:0;cursor:pointer;color:var(--muted);font-weight:600;position:relative}\n.feedtabs button:hover{background:var(--card)}\n.feedtabs button.on{color:var(--fg);font-weight:800}\n.feedtabs button.on:after{content:\"\";position:absolute;left:50%;transform:translateX(-50%);bottom:0;width:64px;height:4px;border-radius:4px;background:var(--sky)}\n.pagetitle{padding:14px 16px 4px;font-size:1.25rem;font-weight:800}\n.btn{background:var(--card);color:var(--fg);border:1px solid var(--line);border-radius:999px;padding:9px 16px;cursor:pointer;font:600 14px/1.2 inherit;min-height:40px}\n.btn:hover{border-color:var(--sky)}\n.btn.primary{background:var(--accent);border-color:var(--accent);color:#fff}.btn.teal{background:var(--accent2);border-color:var(--accent2);color:#fff}\n.card{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:16px;margin:12px 0}\ninput,textarea,select{width:100%;background:var(--card2);color:var(--fg);border:1px solid var(--line);border-radius:12px;padding:11px 13px;margin:6px 0;font:inherit}\nlabel{font-size:.85rem;color:var(--muted)}.muted{color:var(--muted)}.small{font-size:.85rem}\n.post-head{display:flex;gap:10px;align-items:center}.avatar{width:44px;height:44px;border-radius:50%;background:var(--accent);display:flex;align-items:center;justify-content:center;font-weight:800;overflow:hidden;flex:none;color:#fff}\n.avatar img{width:100%;height:100%;object-fit:cover}\n.actions{display:flex;justify-content:space-between;gap:2px;margin-top:8px;border-top:1px solid var(--line);padding-top:6px}\n.actions button{flex:1;min-height:42px;background:none;border:0;border-radius:999px;color:var(--muted);cursor:pointer;font-size:.92rem;padding:6px 2px;white-space:nowrap}\n.actions button:hover{background:var(--card2);color:var(--sky)}\n.actions button.on{color:#f472b6;font-weight:700}\n.media img,.media video{width:100%;border-radius:14px;margin-top:10px;max-height:560px;object-fit:cover;background:#000}\n.stories{display:flex;gap:14px;overflow-x:auto;padding:8px 2px;scrollbar-width:none}.stories::-webkit-scrollbar{display:none}\n.story{text-align:center;font-size:.75rem;color:var(--muted);min-width:66px;background:none;border:0;cursor:pointer;padding:0}\n.story .ring{width:60px;height:60px;border-radius:50%;border:3px solid var(--accent2);margin:0 auto 4px;display:flex;align-items:center;justify-content:center;background:var(--card);font-weight:800;color:var(--fg);overflow:hidden;position:relative}\n.story img{width:100%;height:100%;object-fit:cover}\n.story .plus{position:absolute;right:-2px;bottom:-2px;width:20px;height:20px;border-radius:50%;background:var(--accent);color:#fff;font-weight:800;line-height:20px;border:2px solid var(--bg)}\n.poll-opt{display:block;width:100%;text-align:left;margin:6px 0}\n.tag{color:var(--sky);cursor:pointer}.err{color:#fca5a5}.ok{color:#6ee7b7}\n.row{display:flex;gap:8px}.row>*{flex:1}\n.composer-top{display:flex;gap:10px}.composer-top textarea{border:0;background:none;font-size:1.08rem;resize:vertical;margin:0;padding:10px 2px}\n.toolbar{display:flex;gap:4px;flex-wrap:wrap;border-top:1px solid var(--line);padding-top:8px;margin-top:6px;align-items:center}\n.toolbar .tool{background:none;border:0;border-radius:999px;color:var(--sky);cursor:pointer;min-height:40px;padding:6px 10px;font-weight:600}\n.toolbar .tool:hover{background:var(--card2)}\n.skel{border:1px solid var(--line);border-radius:16px;padding:16px;margin:12px 0;background:var(--card)}\n.skel div{height:14px;border-radius:7px;background:linear-gradient(90deg,var(--card2),#1b2942,var(--card2));background-size:200% 100%;animation:sh 1.2s infinite;margin:10px 0}\n@keyframes sh{to{background-position:-200% 0}}\n.empty{text-align:center;padding:34px 18px}.empty .big{font-size:1.3rem;font-weight:800;color:var(--fg)}\n.toast{position:fixed;left:50%;transform:translateX(-50%);bottom:86px;z-index:80;background:#eef2ff;color:#0b1220;border-radius:12px;padding:12px 18px;font-weight:600;box-shadow:0 8px 30px rgba(0,0,0,.45);max-width:min(92vw,480px);text-align:center}\n.bottomnav{display:none}\n.drawer{display:none}\n@media(max-width:1100px){.shell{grid-template-columns:76px minmax(0,640px)}.rightrail{display:none}\n .leftnav nav button{justify-content:center;padding:10px 0}.leftnav .lbl,.leftnav .userchip .who2{display:none}\n .createbtn{width:52px;height:52px;border-radius:50%;padding:0;margin:14px auto;display:block;font-size:0}.createbtn:after{content:\"+\";font-size:26px}}\n@media(max-width:700px){\n .shell{display:block;padding:0}.leftnav{display:none}main.center{border:0;padding-bottom:calc(76px + env(safe-area-inset-bottom))}\n .hsearch{display:none}.brand{font-size:1.05rem}\n .bottomnav{display:flex;position:fixed;left:0;right:0;bottom:0;z-index:50;background:rgba(7,11,20,.96);backdrop-filter:blur(10px);border-top:1px solid var(--line);padding-bottom:env(safe-area-inset-bottom)}\n .bottomnav button{flex:1;min-height:56px;background:none;border:0;cursor:pointer;color:var(--muted);font-size:11px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px}\n .bottomnav button .ic{font-size:22px;line-height:1.1}\n .bottomnav button.on{color:var(--fg);font-weight:800}\n .bottomnav button.create .ic{width:44px;height:32px;border-radius:10px;background:var(--accent);color:#fff;display:flex;align-items:center;justify-content:center;font-size:24px;font-weight:800}\n .drawer{display:block;position:fixed;inset:0;z-index:60;background:rgba(0,0,0,.55)}\n .drawer[hidden]{display:none}\n .drawer .sheet{position:absolute;left:0;top:0;bottom:0;width:min(82vw,320px);background:var(--bg);border-right:1px solid var(--line);padding:16px;overflow-y:auto}\n .drawer nav{display:flex;flex-direction:column;gap:2px}\n .drawer nav button{display:flex;gap:14px;align-items:center;min-height:50px;padding:10px 12px;border:0;border-radius:12px;background:none;cursor:pointer;font-size:1.02rem;text-align:left}\n .drawer nav button.on{background:var(--card);font-weight:800}\n .row{flex-direction:column}.actions button{font-size:.85rem}\n}\n@media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important;scroll-behavior:auto!important}}\n\n/* qp-overhaul: premium appeal layer (DOM/JS untouched) */\nbody{background:radial-gradient(900px 480px at 88% -8%,rgba(124,58,237,.30),transparent 60%),radial-gradient(820px 460px at -12% 0%,rgba(47,107,255,.28),transparent 60%),radial-gradient(720px 520px at 50% 118%,rgba(15,118,110,.20),transparent 60%),var(--bg);background-attachment:fixed;-webkit-font-smoothing:antialiased}\n::selection{background:rgba(129,140,248,.45)}\n::-webkit-scrollbar{width:10px;height:10px}::-webkit-scrollbar-thumb{background:rgba(125,160,255,.35);border-radius:99px}::-webkit-scrollbar-track{background:transparent}\n.brand a{background:linear-gradient(92deg,#38bdf8,#818cf8 45%,#c084fc);-webkit-background-clip:text;background-clip:text;color:transparent}\n.badge{background:linear-gradient(92deg,#38bdf8,#818cf8 45%,#c084fc);-webkit-background-clip:text;background-clip:text;color:transparent;font-weight:850}\nheader.topbar{background:rgba(7,11,20,.78);backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px)}\n.iconbtn{background:rgba(20,28,46,.72);transition:transform .15s ease,border-color .15s ease}.iconbtn:hover{transform:translateY(-1px);border-color:#818cf8}\n.createbtn,.btn.primary{background:linear-gradient(92deg,#2f6bff,#7c3aed);box-shadow:0 10px 26px rgba(99,102,241,.45);transition:transform .15s ease,filter .15s ease}\n.createbtn:hover,.btn.primary:hover{transform:translateY(-1px);filter:brightness(1.14)}\n.btn{border-radius:999px;transition:transform .15s ease,filter .15s ease,border-color .15s ease}.btn:hover{transform:translateY(-1px)}\n.card{background:rgba(18,26,44,.78);border:1px solid rgba(125,160,255,.18);border-radius:20px;box-shadow:0 10px 30px rgba(0,0,0,.30);backdrop-filter:blur(8px)}\n#feed .card,#creatorsBox .card,#groupsBox .card{transition:transform .18s ease,border-color .18s ease,box-shadow .18s ease}\n#feed .card:hover{transform:translateY(-2px);border-color:rgba(129,140,248,.5);box-shadow:0 18px 40px rgba(0,0,0,.42)}\n#auth{border:1px solid rgba(129,140,248,.45);box-shadow:0 24px 60px rgba(0,0,0,.5),0 0 0 1px rgba(129,140,248,.12),0 0 64px rgba(124,58,237,.22)}\n#auth h2{font-size:1.6rem;letter-spacing:-.02em;margin-top:4px}\ninput,textarea,select{background:rgba(11,18,32,.85);border:1px solid rgba(125,160,255,.22);border-radius:14px;transition:border-color .15s ease,box-shadow .15s ease}\ninput:focus,textarea:focus,select:focus{border-color:#818cf8;box-shadow:0 0 0 3px rgba(129,140,248,.25);outline:none}\n.story .ring,.ring{background:linear-gradient(45deg,#f59e0b,#ec4899,#7c3aed,#38bdf8);padding:3px;border-radius:50%}\n.avatar{box-shadow:0 0 0 2px rgba(129,140,248,.35)}\n.feedtabs{background:rgba(7,11,20,.8);backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px)}\n.feedtabs button.on{box-shadow:inset 0 -3px 0 #818cf8}\n.leftnav nav button{transition:background .15s ease,transform .15s ease}.leftnav nav button:hover{transform:translateX(2px)}\n.leftnav nav button.on{background:linear-gradient(92deg,rgba(47,107,255,.22),rgba(124,58,237,.22));box-shadow:inset 3px 0 0 #818cf8}\n.railcard{background:rgba(18,26,44,.78);border:1px solid rgba(125,160,255,.18);border-radius:20px;backdrop-filter:blur(8px)}\n.bottomnav{background:rgba(7,11,20,.85);backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px);border-top:1px solid rgba(125,160,255,.22)}\n.bottomnav .create,.bottomnav button.create{background:linear-gradient(92deg,#2f6bff,#7c3aed);box-shadow:0 10px 26px rgba(99,102,241,.5)}\n.actions button{transition:transform .14s ease,color .14s ease,background .14s ease;border-radius:999px}\n.actions button:hover{transform:translateY(-1px) scale(1.06)}\n.actions button.on,.actions button[aria-pressed=\"true\"]{color:#f472b6}\n.media img,.media video,img.media,video.media{border-radius:16px}\n.toast{background:rgba(13,20,36,.92);border:1px solid rgba(129,140,248,.45);border-radius:16px;box-shadow:0 18px 44px rgba(0,0,0,.5);backdrop-filter:blur(14px)}\n.skel{background:linear-gradient(100deg,rgba(20,28,46,.7) 40%,rgba(48,64,102,.7) 50%,rgba(20,28,46,.7) 60%);background-size:200% 100%;animation:qp-shimmer 1.4s infinite}\n@keyframes qp-shimmer{to{background-position:-200% 0}}\n.empty{border:1px dashed rgba(129,140,248,.4);border-radius:20px}\n.tag{color:#a5b4fc}\n@media(prefers-reduced-motion:reduce){.card,.btn,.createbtn,.iconbtn,.actions button,.leftnav nav button{transition:none}.skel{animation:none}#feed .card:hover,.btn:hover,.createbtn:hover{transform:none}}\n\n</style></head><body>\n<a class=\"skip\" href=\"#main\">Skip to content</a>\n<header class=\"topbar\"><div class=\"toprow\">\n<button class=\"iconbtn\" id=\"menuBtn\" aria-label=\"Menu\" hidden>☰</button>\n<div class=\"brand\"><a href=\"/\">QuickPrompt</a> <span class=\"badge\">Social</span></div>\n<div class=\"hsearch\" id=\"hsearch\" hidden><input id=\"hSearchQ\" type=\"search\" placeholder=\"Search QuickPrompt\" aria-label=\"Search QuickPrompt\"></div>\n<span style=\"flex:1\"></span>\n<button class=\"iconbtn\" id=\"hSearchBtn\" aria-label=\"Search\" hidden>⌕</button>\n<button class=\"iconbtn\" id=\"notifBtn\" aria-label=\"Notifications\" hidden>🔔<span class=\"nbadge\" id=\"notifBadge\" hidden>0</span></button>\n<button class=\"iconbtn\" id=\"avatarBtn\" aria-label=\"Your profile\" hidden>👤</button>\n</div></header>\n<div class=\"drawer\" id=\"drawer\" hidden><div class=\"sheet\" role=\"dialog\" aria-label=\"Menu\">\n<div class=\"brand\" style=\"margin-bottom:12px\">QuickPrompt <span class=\"badge\">Social</span></div>\n<nav id=\"drawerNav\" aria-label=\"All destinations\"></nav>\n<hr style=\"border-color:var(--line)\">\n<p class=\"small muted\"><a href=\"/governance\">Governance</a> · <a href=\"/plans\">Plans</a> · <a href=\"/bots\">Bots</a> · <a href=\"/landscape\">Landscape</a> · <a href=\"/\">Home</a></p>\n<button class=\"btn\" id=\"drawerClose\">Close</button></div></div>\n<div class=\"shell solo\" id=\"shell\">\n<aside class=\"leftnav\" id=\"leftNav\" hidden>\n<nav id=\"tabs\" aria-label=\"Primary\">\n<button data-tab=\"feed\" class=\"on\"><span class=\"ic\">⌂</span><span class=\"lbl\">Home</span></button>\n<button data-tab=\"trending\"><span class=\"ic\">⌕</span><span class=\"lbl\">Explore</span></button>\n<button data-tab=\"notifications\"><span class=\"ic\">🔔</span><span class=\"lbl\">Notifications</span></button>\n<button data-tab=\"messages\"><span class=\"ic\">✉</span><span class=\"lbl\">Messages</span></button>\n<button data-tab=\"groups\"><span class=\"ic\">👥</span><span class=\"lbl\">Groups</span></button>\n<button data-tab=\"creators\"><span class=\"ic\">★</span><span class=\"lbl\">Creators</span></button>\n<button data-tab=\"search\"><span class=\"ic\">🔍</span><span class=\"lbl\">Search</span></button>\n<button data-tab=\"profile\"><span class=\"ic\">👤</span><span class=\"lbl\">Profile</span></button>\n</nav>\n<button class=\"createbtn\" id=\"createBtn\">Post</button>\n<div class=\"userchip\"><div class=\"avatar\" id=\"chipAvatar\">?</div>\n<div class=\"who2\" style=\"min-width:0\"><strong id=\"who\" style=\"display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis\"></strong>\n<button class=\"btn\" id=\"logoutBtn\" style=\"min-height:32px;padding:4px 12px\">Log out</button></div></div>\n<p class=\"small muted lbl\" style=\"padding:10px 6px\"><a href=\"/governance\">Governance</a> · <a href=\"/plans\">Plans</a> · <a href=\"/bots\">Bots</a> · <a href=\"/landscape\">Landscape</a></p>\n</aside>\n<main class=\"center\" id=\"main\">\n<div class=\"feedtabs\" id=\"feedTabs\" role=\"tablist\" aria-label=\"Feed\" hidden>\n<button role=\"tab\" data-feedtab=\"feed\" class=\"on\" aria-selected=\"true\">Following</button>\n<button role=\"tab\" data-feedtab=\"foryou\" aria-selected=\"false\">Discover</button>\n</div>\n<details id=\"preferences\" hidden><summary>Feed controls</summary>\n<label for=\"mode\">Timeline</label><select id=\"mode\"><option value=\"discover\">Discover</option><option value=\"communities\">Communities</option><option value=\"custom\">Custom</option></select>\n<div id=\"weights\" hidden></div><button id=\"resetFeed\">Reset preferences</button></details>\n<div class=\"pagetitle\" id=\"pageTitle\" hidden></div>\n<div class=\"centerpad\">\n<div class=\"wrap\">\n<h1>QuickPrompt</h1>\n<p id=\"previewCard\"><a href=\"/explore\">Explore public posts</a></p>\n<div id=\"auth\" class=\"card\">\n<h2 id=\"authTitle\">Join free</h2><div class=\"row\" role=\"tablist\" aria-label=\"Account\"><button class=\"btn primary\" id=\"joinTab\" type=\"button\">Join free</button><button class=\"btn\" id=\"signinTab\" type=\"button\">Sign in</button></div><p class=\"muted small\">Ages 13+. Teen accounts default private, no stranger DMs, no monetization.</p>\n<label for=\"email\">Email</label><input id=\"email\" type=\"email\" autocomplete=\"email\">\n<label for=\"password\">Password (10+ characters)</label><input id=\"password\" type=\"password\" autocomplete=\"current-password\">\n<label for=\"displayName\">Display name (new accounts)</label><input id=\"displayName\" maxlength=\"80\">\n<label for=\"handle\">Username (3–30 letters, numbers or underscores)</label><input id=\"handle\" autocomplete=\"username\" maxlength=\"30\">\n<label for=\"confirmPass\">Confirm password</label><input id=\"confirmPass\" type=\"password\" autocomplete=\"new-password\">\n<label for=\"consent\">I accept the <a href=\"/policies/platform-use\">Terms</a> and <a href=\"/policies/privacy\">Privacy Policy</a></label><input id=\"consent\" type=\"checkbox\">\n<div class=\"row\"><div><label for=\"birthMonth\">Birth month (new accounts)</label><input id=\"birthMonth\" type=\"number\" min=\"1\" max=\"12\"></div>\n<div><label for=\"birthYear\">Birth year (new accounts)</label><input id=\"birthYear\" type=\"number\" min=\"1900\"></div></div>\n<label for=\"totp\">Two-factor code (if enabled)</label><input id=\"totp\" inputmode=\"numeric\" autocomplete=\"one-time-code\">\n<div class=\"cf-turnstile\" data-sitekey=\"0x4AAAAAAGt9xwWbyKGhJ38p\" data-action=\"join\" style=\"margin:10px 0\"></div>\n<div class=\"row\"><button class=\"btn primary\" id=\"loginBtn\">Sign in</button>\n<button class=\"btn teal\" id=\"registerBtn\">Create account</button></div>\n<p class=\"small muted\">By joining you agree to the <a href=\"/policies/platform-use\">Platform Use Policy</a> and <a href=\"/policies/privacy\">Privacy Policy</a>. Free account, no card required.</p>\n<p id=\"authMsg\" aria-live=\"polite\"></p></div>\n\n<div id=\"app\" hidden>\n<section id=\"storiesBox\" class=\"card\"><strong>Stories</strong><div class=\"stories\" id=\"stories\"></div>\n<div class=\"row\"><input id=\"storyText\" placeholder=\"Add a 24-hour story…\"><button class=\"btn\" id=\"storyBtn\">Post story</button></div></section>\n\n<section class=\"card\" id=\"composer\" aria-label=\"Create post\">\n<div class=\"composer-top\"><div class=\"avatar\" id=\"composerAvatar\">?</div>\n<textarea id=\"postBody\" rows=\"2\" placeholder=\"What's happening? Credit stays with the origin. #hashtags @mentions\" aria-label=\"Post text\"></textarea></div>\n<div id=\"attachBox\" hidden>\n<label>Photo / reel / video (max 1.4MB until R2 media storage is bound)</label>\n<input id=\"postFile\" type=\"file\" accept=\"image/*,video/mp4,video/webm,video/quicktime,audio/*\"></div>\n<div id=\"pollBox\" hidden><label>Poll options (comma separated)</label><input id=\"pollOpts\" placeholder=\"Yes, No\"></div>\n<div class=\"toolbar\">\n<button class=\"tool\" id=\"toolMedia\" type=\"button\">🖼 Photo / video</button>\n<button class=\"tool\" id=\"toolPoll\" type=\"button\">📊 Poll</button>\n<span style=\"flex:1\"></span>\n<button class=\"btn\" id=\"reelBtn\">Post reel</button>\n<button class=\"btn primary\" id=\"postBtn\">Post</button></div>\n<p id=\"postMsg\" class=\"small\"></p></section>\n\n<section id=\"notificationsBox\" class=\"card\" hidden><strong>Notifications</strong><div id=\"notifList\"></div></section>\n\n<section id=\"searchBox\" class=\"card\" hidden><strong>Search people, posts, hashtags, groups</strong>\n<div class=\"row\"><input id=\"searchQ\" placeholder=\"Search…\"><button class=\"btn primary\" id=\"searchBtn\">Search</button></div>\n<div id=\"searchOut\"></div></section>\n\n<section id=\"groupsBox\" class=\"card\" hidden><strong>Groups</strong><div id=\"groups\"></div>\n<label>New group name</label><input id=\"groupName\"><label>Description</label><input id=\"groupDesc\">\n<label>Privacy</label><select id=\"groupPrivacy\"><option value=\"public\">Public</option><option value=\"private\">Private</option></select>\n<button class=\"btn primary\" id=\"groupBtn\">Create group</button></section>\n\n<section id=\"messagesBox\" class=\"card\" hidden><strong>Messages</strong><div id=\"conversations\"></div>\n<label>Message a user ID</label><div class=\"row\"><input id=\"dmUser\" placeholder=\"user id\"><button class=\"btn\" id=\"dmBtn\">Open DM</button></div>\n<div id=\"thread\"></div><div class=\"row\"><input id=\"msgBody\" placeholder=\"Message…\"><button class=\"btn primary\" id=\"msgBtn\">Send</button></div></section>\n\n<section id=\"profileBox\" class=\"card\" hidden><strong>Your profile</strong><div id=\"myProfile\"></div>\n<label>Username</label><input id=\"pfUsername\"><label>Bio</label><textarea id=\"pfBio\" rows=\"2\"></textarea>\n<label>Location</label><input id=\"pfLocation\"><label>Website (https)</label><input id=\"pfWebsite\">\n<label>Avatar URL (https)</label><input id=\"pfAvatar\"><label>Banner URL (https)</label><input id=\"pfBanner\">\n<button class=\"btn primary\" id=\"profileBtn\">Save profile</button>\n<hr><strong>Security</strong><p class=\"muted small\">Two-factor authentication (authenticator app).</p>\n<button class=\"btn\" id=\"totpSetupBtn\">Set up 2FA</button><div id=\"totpOut\" class=\"small\"></div>\n<div class=\"row\"><input id=\"totpCode\" placeholder=\"6-digit code\"><button class=\"btn\" id=\"totpEnableBtn\">Enable 2FA</button></div>\n<hr><strong>Creator analytics</strong><div id=\"analytics\" class=\"small muted\">Loading…</div></section>\n\n<section id=\"creatorsBox\" class=\"card\" hidden><strong>Creators</strong>\n<p class=\"muted small\"><a href=\"/policies/payments\">Creator shares, fees and settlement</a></p>\n<label>Your subscription tier name</label><input id=\"tierName\" placeholder=\"Supporter\">\n<label>Price (USD / month)</label><input id=\"tierPrice\" type=\"number\" min=\"1\" step=\"1\" value=\"5\">\n<button class=\"btn primary\" id=\"tierBtn\">Create tier</button>\n<hr><label>Tip / subscribe to creator (user ID)</label><input id=\"creatorId\">\n<label>Tip amount (USD)</label><input id=\"tipAmount\" type=\"number\" min=\"1\" value=\"5\">\n<div class=\"row\"><button class=\"btn teal\" id=\"tipBtn\">Tip creator</button>\n<button class=\"btn\" id=\"subBtn\">Subscribe</button></div><p id=\"creatorMsg\" class=\"small\"></p></section>\n\n<div id=\"feed\"></div>\n</div>\n<p class=\"muted small\">QuickPrompt Solutions™ · CRA Protocol™ · SAEL™ · CPC™ · Swervin' Curvin® ·\n<a href=\"/governance\" style=\"color:#7dd3fc\">Governance</a> · <a href=\"/plans\" style=\"color:#7dd3fc\">Plans</a> ·\n<a href=\"/bots\" style=\"color:#7dd3fc\">Bots</a> · <a href=\"/landscape\" style=\"color:#7dd3fc\">Landscape</a> · <a href=\"/policies\" style=\"color:#7dd3fc\">Policies</a> · <a href=\"/policies/truthful-execution\" style=\"color:#7dd3fc\">Truthful Execution</a> · <a href=\"/policies/platform-use\" style=\"color:#7dd3fc\">Platform Use</a> · <a href=\"/policies/privacy\" style=\"color:#7dd3fc\">Privacy</a> · <a href=\"/policies/refunds\" style=\"color:#7dd3fc\">Refunds</a> · <a href=\"/policies/copyright\" style=\"color:#7dd3fc\">Copyright</a></p>\n</div></div>\n<aside class=\"rightrail\" id=\"rightRail\" hidden>\n<div class=\"railcard\"><h3>What's happening</h3><div id=\"railTrending\" class=\"small muted\">Loading…</div></div>\n<div class=\"railcard\"><h3>Who to follow</h3><div id=\"railSuggest\" class=\"small muted\">Loading…</div></div>\n<p class=\"small muted\">Your work stays yours, credited to you. No conceptual laundering. No credit hijacking. No IP theft.</p>\n</aside>\n</div>\n<nav class=\"bottomnav\" id=\"bottomNav\" aria-label=\"Primary\" hidden>\n<button data-tab=\"feed\" class=\"on\"><span class=\"ic\">⌂</span>Home</button>\n<button data-tab=\"trending\"><span class=\"ic\">⌕</span>Explore</button>\n<button class=\"create\" id=\"bottomCreate\" aria-label=\"Create post\"><span class=\"ic\">+</span>Create</button>\n<button data-tab=\"messages\"><span class=\"ic\">✉</span>Messages</button>\n<button data-tab=\"profile\"><span class=\"ic\">👤</span>Profile</button>\n</nav>\n<div class=\"toast\" id=\"toast\" role=\"status\" hidden></div>\n<script src=\"https://challenges.cloudflare.com/turnstile/v0/api.js\" async defer></script>\n<script>\nvar API=\"https://api.quickprompt.solutions\";\nvar token=\"\";try{localStorage.removeItem(\"qp_session\");}catch(e){}\nvar me=null, tab=\"feed\", currentConversation=null, pollTimer=null, toastTimer=null;\nvar TITLES={trending:\"Explore\",search:\"Search\",groups:\"Groups\",messages:\"Messages\",profile:\"Profile\",creators:\"Creators\",notifications:\"Notifications\"};\nif(location.hash.indexOf(\"#session=\")===0){history.replaceState(null,\"\",\"/social\");}\nfunction $(id){return document.getElementById(id);}\nfunction toast(msg){var t=$(\"toast\");t.textContent=msg;t.hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(function(){t.hidden=true;},3400);}\nfunction relTime(s){if(!s)return\"\";var d=new Date(String(s).replace(\" \",\"T\")+(String(s).indexOf(\"Z\")<0?\"Z\":\"\"));if(isNaN(d))return s;\n var sec=(Date.now()-d.getTime())/1000;if(sec<60)return\"now\";if(sec<3600)return Math.floor(sec/60)+\"m\";\n if(sec<86400)return Math.floor(sec/3600)+\"h\";if(sec<604800)return Math.floor(sec/86400)+\"d\";\n return d.toLocaleDateString(undefined,{month:\"short\",day:\"numeric\",year:\"numeric\"});}\nfunction compact(n){n=Number(n||0);if(n>=1e6)return (n/1e6).toFixed(1).replace(/\\.0$/,\"\")+\"M\";if(n>=1e3)return (n/1e3).toFixed(1).replace(/\\.0$/,\"\")+\"K\";return String(n);}\nfunction skeleton(){return '<div class=\"skel\" aria-hidden=\"true\"><div style=\"width:42%\"></div><div></div><div style=\"width:78%\"></div></div>'.repeat(3);}\nfunction esc(s){return String(s==null?\"\":s).replace(/[&<>\"']/g,function(c){return{\"&\":\"&amp;\",\"<\":\"&lt;\",\">\":\"&gt;\",'\"':\"&quot;\",\"'\":\"&#39;\"}[c];});}\nfunction api(path,opts){opts=opts||{};var h={\"Content-Type\":\"application/json\",\"X-QP-Session\":\"cookie\"};\n return fetch(API+path,{method:opts.method||\"GET\",headers:h,credentials:\"include\",body:opts.body?JSON.stringify(opts.body):undefined})\n .then(function(r){return r.json().catch(function(){return{};}).then(function(d){return{status:r.status,data:d};});});}\nfunction linkify(t){return esc(t).replace(/#([A-Za-z0-9_]+)/g,'<span class=\"tag\" data-tag=\"$1\">#$1</span>')\n .replace(/@([A-Za-z0-9_]{3,30})/g,'<span class=\"tag\">@$1</span>');}\nfunction mediaHtml(media){if(!media||!media.length)return\"\";return '<div class=\"media\">'+media.map(function(m){\n if(m.mime&&m.mime.indexOf(\"video/\")===0)return '<video controls playsinline src=\"'+m.data_url+'\"></video>';\n if(m.mime&&m.mime.indexOf(\"audio/\")===0)return '<audio controls src=\"'+m.data_url+'\"></audio>';\n return '<img alt=\"'+esc(m.alt_text||\"\")+'\" src=\"'+m.data_url+'\">';}).join(\"\")+\"</div>\";}\nfunction postHtml(p){\n var name=p.author_name||\"Creator\", initial=esc(name.slice(0,1).toUpperCase());\n var poll=\"\";\n if(p.poll){poll='<div>'+p.poll.options.map(function(o){\n   return '<button class=\"btn poll-opt\" data-poll=\"'+p.id+'\" data-opt=\"'+o.id+'\">'+esc(o.label)+\" · \"+o.votes+\" votes</button>\";}).join(\"\")+\n   '<span class=\"muted small\">'+p.poll.total_votes+\" votes</span></div>\";}\n var quoted=p.quoted_post?'<div class=\"card\"><span class=\"muted small\">Quoting '+esc(p.quoted_post.author_name||\"\")+'</span><p>'+linkify(p.quoted_post.body)+\"</p></div>\":\"\";\n return '<article class=\"card\"><div class=\"post-head\"><div class=\"avatar\">'+(p.author_avatar?'<img alt=\"\" src=\"'+esc(p.author_avatar)+'\">':initial)+'</div><div><strong>'+esc(name)+\n  (p.author_username?' <span class=\"muted\">@'+esc(p.author_username)+\"</span>\":\"\")+'</strong><div class=\"muted small\">'+\n  '<span title=\"'+esc(p.created_at||\"\")+'\">'+esc(relTime(p.created_at))+\"</span>\"+(p.kind&&p.kind!==\"post\"?\" · \"+esc(p.kind):\"\")+'</div></div></div>'+\n  (p.reason?'<details><summary>Why this post?</summary>'+esc(p.reason)+'<p>'+Object.keys(names).map(function(k){return names[k]+\" \"+Number(p.contributions[k]).toFixed(2);}).join(\" · \")+'</p></details>':'')+'<p>'+linkify(p.body)+\"</p>\"+mediaHtml(p.media)+quoted+poll+\n  '<div class=\"actions\" role=\"group\" aria-label=\"Post actions\">'+\n  '<button data-act=\"comment\" data-id=\"'+p.id+'\" aria-label=\"Reply\">💬 '+compact(p.comment_count)+\"</button>\"+\n  '<button data-act=\"repost\" data-id=\"'+p.id+'\" aria-label=\"Repost\" class=\"'+(p.reposted?\"on\":\"\")+'\">🔁 '+compact(p.repost_count)+\"</button>\"+\n  '<button data-act=\"like\" data-id=\"'+p.id+'\" aria-label=\"Like\" class=\"'+(p.liked?\"on\":\"\")+'\">♥ '+compact(p.like_count)+\"</button>\"+\n  '<button data-act=\"quote\" data-id=\"'+p.id+'\" aria-label=\"Quote\">❝</button>'+\n  '<button data-act=\"bookmark\" data-id=\"'+p.id+'\" aria-label=\"Save\" class=\"'+(p.bookmarked?\"on\":\"\")+'\">🔖</button>'+\n  '<button data-act=\"share\" data-id=\"'+p.id+'\" aria-label=\"Share\">↗ '+compact(p.share_count)+\"</button></div>\"+\n  '<div class=\"actions\" style=\"border-top:0;margin-top:0;padding-top:0\">'+\n  '<button data-act=\"follow\" data-id=\"'+p.author_id+'\">Follow</button>'+\n  '<button data-act=\"tip\" data-id=\"'+p.author_id+'\">Tip creator</button>'+\n  '<span class=\"muted small\" style=\"flex:1;text-align:center;align-self:center\">👁 '+compact(p.view_count)+\"</span></div>\"+\n  '<div class=\"muted small\">Sealed SHA-256 '+esc((p.sealed_hash||\"\").slice(0,16))+'… · credit stays with the origin</div>'+\n  '<div id=\"comments-'+p.id+'\"></div></article>';}\nfunction renderPosts(posts,empty){$(\"feed\").innerHTML=(posts&&posts.length)?posts.map(postHtml).join(\"\"):'<div class=\"card empty\"><div class=\"big\">Nothing here yet</div><p class=\"muted\">'+(empty||\"Post the first one — credit stays with the origin.\")+'</p><button class=\"btn primary\" data-focus-composer=\"1\">Create post</button></div>';bindPosts();}\nfunction bindPosts(){\n document.querySelectorAll(\"[data-focus-composer]\").forEach(function(el){el.onclick=focusComposer;});\n document.querySelectorAll(\"[data-tag]\").forEach(function(el){el.onclick=function(){loadHashtag(el.dataset.tag);};});\n document.querySelectorAll(\"[data-poll]\").forEach(function(el){el.onclick=function(){\n   api(\"/api/posts/\"+el.dataset.poll+\"/poll/vote\",{method:\"POST\",body:{option_id:el.dataset.opt}}).then(loadTab);};});\n document.querySelectorAll(\"[data-act]\").forEach(function(el){el.onclick=function(){\n  var id=el.dataset.id,act=el.dataset.act;\n  if(act===\"like\")api(\"/api/posts/\"+id+\"/like\",{method:el.classList.contains(\"on\")?\"DELETE\":\"POST\"}).then(loadTab);\n  else if(act===\"repost\")api(\"/api/posts/\"+id+\"/repost\",{method:el.classList.contains(\"on\")?\"DELETE\":\"POST\"}).then(loadTab);\n  else if(act===\"bookmark\")api(\"/api/posts/\"+id+\"/bookmark\",{method:el.classList.contains(\"on\")?\"DELETE\":\"POST\",body:{}}).then(loadTab);\n  else if(act===\"share\"){api(\"/api/posts/\"+id+\"/share\",{method:\"POST\",body:{channel:\"link\"}});\n    if(navigator.share)navigator.share({url:\"https://quickprompt.solutions/social#post/\"+id});else toast(\"Link ready: quickprompt.solutions/social#post/\"+id);}\n  else if(act===\"follow\")api(\"/api/users/\"+id+\"/follow\",{method:\"POST\"}).then(function(){toast(\"Following / requested\");});\n  else if(act===\"quote\"){var t=prompt(\"Quote with your take:\");if(t)api(\"/api/posts\",{method:\"POST\",body:{body:t,quoted_post_id:id}}).then(loadTab);}\n  else if(act===\"tip\"){showTab(\"creators\");$(\"creatorId\").value=id;}\n  else if(act===\"comment\"){var box=$(\"comments-\"+id);\n    api(\"/api/posts/\"+id+\"/comments\").then(function(r){\n      box.innerHTML=(r.data.comments||[]).map(function(c){return '<p class=\"small\"><strong>'+esc(c.author_name||\"\")+\"</strong> \"+linkify(c.body)+\"</p>\";}).join(\"\")+\n      '<div class=\"row\"><input id=\"ci-'+id+'\" placeholder=\"Comment…\"><button class=\"btn\" id=\"cb-'+id+'\">Reply</button></div>';\n      $(\"cb-\"+id).onclick=function(){api(\"/api/posts/\"+id+\"/comments\",{method:\"POST\",body:{body:$(\"ci-\"+id).value}}).then(loadTab);};});}\n };});}\nfunction loadHashtag(tag){api(\"/api/hashtags/\"+encodeURIComponent(tag)).then(function(r){renderPosts(r.data.posts,\"No posts for #\"+tag);});}\nfunction loadStories(){api(\"/api/stories\").then(function(r){\n $(\"stories\").innerHTML='<button class=\"story\" id=\"yourStory\"><span class=\"ring\">'+esc(((me&&me.display_name)||\"?\").slice(0,1).toUpperCase())+'<span class=\"plus\">+</span></span>Your story</button>'+\n (r.data.stories||[]).map(function(s){\n  var inner=s.media&&s.media.mime&&s.media.mime.indexOf(\"image/\")===0?'<img src=\"'+s.media.data_url+'\">':esc((s.author_name||\"?\").slice(0,1));\n  return '<div class=\"story\"><div class=\"ring\">'+inner+\"</div>\"+esc(s.author_username||s.author_name||\"\")+\"</div>\";}).join(\"\");$(\"yourStory\").onclick=function(){$(\"storyText\").focus();};});}\nfunction loadGroups(){api(\"/api/groups\").then(function(r){\n $(\"groups\").innerHTML=(r.data.groups||[]).map(function(g){\n  return '<div class=\"card\"><strong>'+esc(g.name)+'</strong> <span class=\"muted small\">'+esc(g.privacy)+\" · \"+g.member_count+' members</span><p class=\"muted\">'+esc(g.description||\"\")+\n  '</p><div class=\"actions\"><button data-join=\"'+g.id+'\">Join</button><button data-gposts=\"'+g.id+'\">View posts</button></div></div>';}).join(\"\")||'<p class=\"muted\">No groups yet.</p>';\n document.querySelectorAll(\"[data-join]\").forEach(function(el){el.onclick=function(){api(\"/api/groups/\"+el.dataset.join+\"/join\",{method:\"POST\"}).then(loadGroups);};});\n document.querySelectorAll(\"[data-gposts]\").forEach(function(el){el.onclick=function(){\n   api(\"/api/groups/\"+el.dataset.gposts+\"/posts\").then(function(r){renderPosts(r.data.posts,\"No group posts yet.\");});};});});}\nfunction loadConversations(){api(\"/api/conversations\").then(function(r){\n $(\"conversations\").innerHTML=(r.data.conversations||[]).map(function(c){\n  return '<div class=\"card\"><strong>'+esc(c.title||c.kind)+'</strong> <span class=\"muted small\">'+c.member_count+' people</span><p class=\"muted small\">'+esc(c.last_message||\"\")+\n  '</p><button class=\"btn\" data-conv=\"'+c.id+'\">Open</button></div>';}).join(\"\")||'<p class=\"muted\">No conversations yet.</p>';\n document.querySelectorAll(\"[data-conv]\").forEach(function(el){el.onclick=function(){openThread(el.dataset.conv);};});});}\nfunction openThread(id){currentConversation=id;\n api(\"/api/conversations/\"+id+\"/messages\").then(function(r){\n  $(\"thread\").innerHTML=(r.data.messages||[]).map(function(m){\n   return '<p class=\"small\"><strong>'+esc(m.sender_name||\"\")+\"</strong> \"+esc(m.body)+\n   (m.reactions&&m.reactions.length?\" \"+esc(m.reactions.join(\" \")):\"\")+\n   ' <button class=\"btn\" data-react=\"'+m.id+'\">React</button></p>'+mediaHtml(m.media?[m.media]:[]);}).join(\"\");\n  document.querySelectorAll(\"[data-react]\").forEach(function(el){el.onclick=function(){\n    api(\"/api/messages/\"+el.dataset.react+\"/react\",{method:\"POST\",body:{emoji:\"🔥\"}}).then(function(){openThread(id);});};});\n  api(\"/api/conversations/\"+id+\"/read\",{method:\"POST\"});});}\nfunction loadProfile(){if(!me)return;\n api(\"/api/users/\"+me.id).then(function(r){var p=r.data.user||{};\n  $(\"myProfile\").innerHTML=\"<p><strong>\"+esc(p.display_name||\"\")+\"</strong> \"+(p.username?\"@\"+esc(p.username):\"\")+\n   (p.verified?' <span class=\"badge\">✓ '+esc(p.verified_tier||\"verified\")+\"</span>\":\"\")+\"</p><p class='muted'>\"+esc(p.bio||\"\")+\n   \"</p><p class='small muted'>\"+(p.followers||0)+\" followers · \"+(p.following||0)+\" following · \"+(p.posts||0)+\" posts · \"+(p.friends||0)+\" friends</p>\";\n  $(\"pfUsername\").value=p.username||\"\";$(\"pfBio\").value=p.bio||\"\";$(\"pfLocation\").value=p.location||\"\";\n  $(\"pfWebsite\").value=p.website_url||\"\";$(\"pfAvatar\").value=p.avatar_url||\"\";$(\"pfBanner\").value=p.banner_url||\"\";});\n api(\"/api/me/analytics\").then(function(r){var a=r.data.analytics||{};\n  $(\"analytics\").textContent=(a.posts||0)+\" posts · \"+(a.followers||0)+\" followers · \"+(a.likes||0)+\" likes · \"+\n   (a.comments||0)+\" comments · \"+(a.reposts||0)+\" reposts · \"+(a.views||0)+\" views · \"+(a.active_subscribers||0)+\" subscribers\";});}\nfunction focusComposer(){if(tab!==\"feed\"&&tab!==\"foryou\")showTab(\"feed\");\n setTimeout(function(){$(\"composer\").scrollIntoView({behavior:\"smooth\",block:\"center\"});$(\"postBody\").focus();},60);}\nfunction showTab(t){tab=t;\n document.querySelectorAll(\"[data-tab]\").forEach(function(b){var on=b.dataset.tab===t||(t===\"foryou\"&&b.dataset.tab===\"feed\");\n  b.classList.toggle(\"on\",on);if(on)b.setAttribute(\"aria-current\",\"page\");else b.removeAttribute(\"aria-current\");});\n document.querySelectorAll(\"[data-feedtab]\").forEach(function(b){var on=b.dataset.feedtab===t;\n  b.classList.toggle(\"on\",on);b.setAttribute(\"aria-selected\",on?\"true\":\"false\");});\n $(\"feedTabs\").hidden=!(t===\"feed\"||t===\"foryou\");\n $(\"pageTitle\").hidden=!TITLES[t];$(\"pageTitle\").textContent=TITLES[t]||\"\";\n $(\"searchBox\").hidden=t!==\"search\";$(\"groupsBox\").hidden=t!==\"groups\";\n $(\"messagesBox\").hidden=t!==\"messages\";$(\"profileBox\").hidden=t!==\"profile\";$(\"creatorsBox\").hidden=t!==\"creators\";\n $(\"notificationsBox\").hidden=t!==\"notifications\";\n $(\"composer\").hidden=!(t===\"feed\"||t===\"foryou\");$(\"storiesBox\").hidden=!(t===\"feed\"||t===\"foryou\");\n $(\"drawer\").hidden=true;\n if(me&&location.hash!==\"#/\"+t)history.replaceState(null,\"\",\"#/\"+t);\n window.scrollTo({top:0});\n loadTab();}\nvar names={R:\"Shared interests\",F:\"Freshness\",Q:\"Likes\",D:\"Different authors\",C:\"Replies\",H:\"Reduce warnings\",N:\"Reduce repetition\"};\nvar defaults={R:4,F:3,Q:2,D:2,C:2,H:5,N:3};\nfunction resetFeed(){\n $(\"weights\").innerHTML=Object.keys(names).map(function(k){return '<label>'+names[k]+' <input type=\"range\" min=\"0\" max=\"10\" id=\"weight'+k+'\" value=\"'+defaults[k]+'\"></label>';}).join(\"\");\n $(\"mode\").value=\"discover\";$(\"weights\").hidden=true;\n}\nresetFeed();\n$(\"resetFeed\").onclick=function(){resetFeed();loadTab();};\n$(\"preferences\").onchange=function(){$(\"weights\").hidden=$(\"mode\").value!==\"custom\";loadTab();};\nfunction feedQuery(){\n var query=new URLSearchParams({mode:$(\"mode\").value});\n if($(\"mode\").value===\"custom\")Object.keys(names).forEach(function(k){query.set(k,$(\"weight\"+k).value);});\n return query.toString();\n}\nfunction loadTab(){\n $(\"preferences\").hidden=tab!==\"foryou\";\n if(tab===\"feed\"||tab===\"foryou\"||tab===\"trending\")$(\"feed\").innerHTML=skeleton();\n if(tab===\"feed\")api(\"/api/feed\").then(function(r){renderPosts(r.data.posts);loadStories();});\n else if(tab===\"foryou\")api(\"/api/for-you?\"+feedQuery()).then(function(r){renderPosts(r.data.posts,\"For You is warming up — follow creators and post.\");loadStories();});\n else if(tab===\"trending\")api(\"/api/trending\").then(function(r){\n   $(\"feed\").innerHTML='<div class=\"card\"><strong>Trending</strong><p>'+(r.data.hashtags||[]).map(function(h){\n     return '<span class=\"tag\" data-tag=\"'+esc(h.tag)+'\">#'+esc(h.tag)+\"</span> (\"+h.posts+\")\";}).join(\" · \")+\"</p></div>\"+\n     (r.data.posts||[]).map(postHtml).join(\"\");bindPosts();});\n else if(tab===\"groups\")loadGroups();\n else if(tab===\"messages\")loadConversations();\n else if(tab===\"profile\")loadProfile();\n else if(tab===\"notifications\")loadNotifications();\n else if(tab===\"search\"){$(\"feed\").innerHTML=\"\";setTimeout(function(){$(\"searchQ\").focus();},60);}\n else if(tab===\"creators\")$(\"feed\").innerHTML=\"\";}\nfunction loadNotifications(){api(\"/api/notifications\").then(function(r){\n var list=r.data.notifications||[];\n $(\"notifList\").innerHTML=list.length?list.slice(0,30).map(function(n){\n  return '<p class=\"small\" style=\"padding:10px 0;border-bottom:1px solid var(--line)\"><strong>'+esc(n.kind)+\"</strong> \"+\n   esc(n.detail||\"\")+' <span class=\"muted\">· '+esc(relTime(n.created_at))+\"</span>\"+(n.read_at?\"\":' <span class=\"badge\">●</span>')+\"</p>\";}).join(\"\")\n  :'<div class=\"empty\"><div class=\"big\">No notifications yet</div><p class=\"muted\">Likes, follows, mentions and replies land here.</p></div>';\n api(\"/api/notifications/read\",{method:\"POST\"}).then(refreshBadge);});}\nfunction refreshBadge(){if(!me)return;api(\"/api/notifications\").then(function(r){\n var n=r.data.unread||0,b=$(\"notifBadge\");b.hidden=!n;b.textContent=n>99?\"99+\":n;});}\nfunction loadRail(){api(\"/api/trending\").then(function(r){\n  $(\"railTrending\").innerHTML=(r.data.hashtags||[]).slice(0,6).map(function(h){\n   return '<p style=\"margin:8px 0\"><span class=\"tag\" data-tag=\"'+esc(h.tag)+'\">#'+esc(h.tag)+'</span><br><span class=\"muted\">'+h.posts+\" posts</span></p>\";}).join(\"\")||\"No trends yet — start one.\";\n  bindPosts();});\n api(\"/api/suggestions\").then(function(r){\n  $(\"railSuggest\").innerHTML=(r.data.suggestions||[]).slice(0,5).map(function(u){\n   return '<p style=\"margin:10px 0\"><strong>'+esc(u.display_name||\"\")+\"</strong> \"+(u.username?'<span class=\"muted\">@'+esc(u.username)+\"</span>\":\"\")+\n   ' <button class=\"btn\" style=\"float:right;min-height:32px;padding:4px 12px\" data-follow=\"'+u.id+'\">Follow</button></p>';}).join(\"\")||\"Follow creators to grow your feed.\";\n  document.querySelectorAll(\"#railSuggest [data-follow]\").forEach(function(el){el.onclick=function(){\n   api(\"/api/users/\"+el.dataset.follow+\"/follow\",{method:\"POST\"}).then(function(){toast(\"Following / requested\");loadRail();});};});});}\nfunction setAuthUI(){var on=!!me;$(\"shell\").classList.toggle(\"solo\",!on);\n $(\"auth\").hidden=on;var pc=$(\"previewCard\");if(pc)pc.hidden=on;$(\"app\").hidden=!on;$(\"leftNav\").hidden=!on;$(\"rightRail\").hidden=!on;\n $(\"bottomNav\").hidden=!on;$(\"menuBtn\").hidden=!on;$(\"hsearch\").hidden=!on;$(\"hSearchBtn\").hidden=!on;\n $(\"notifBtn\").hidden=!on;$(\"avatarBtn\").hidden=!on;$(\"feedTabs\").hidden=!on;\n var name=me?(me.display_name||me.email||\"\"):\"\",initial=esc(name.slice(0,1).toUpperCase()||\"?\");\n $(\"who\").textContent=name;$(\"chipAvatar\").innerHTML=initial;$(\"composerAvatar\").innerHTML=initial;\n $(\"avatarBtn\").textContent=name.slice(0,1).toUpperCase()||\"👤\";\n if(on){refreshBadge();loadRail();}}\nfunction boot(){\n api(\"/api/auth/me\").then(function(r){if(r.status===200){me=r.data.user;setAuthUI();\n   var h=(location.hash||\"\").replace(\"#/\",\"\");var start=[\"feed\",\"foryou\",\"trending\",\"search\",\"groups\",\"messages\",\"profile\",\"creators\",\"notifications\"].indexOf(h)>=0?h:\"feed\";\n   showTab(start);if(h===\"create\")focusComposer();startPoll();}\n  else{me=null;setAuthUI();}});}\nwindow.addEventListener(\"hashchange\",function(){if(!me)return;\n var h=(location.hash||\"\").replace(\"#/\",\"\");if(h&&h!==tab&&(TITLES[h]!==undefined||h===\"feed\"||h===\"foryou\"))showTab(h);});\nfunction startPoll(){if(pollTimer)clearInterval(pollTimer);\n pollTimer=setInterval(function(){refreshBadge();if(tab===\"messages\"&&currentConversation)openThread(currentConversation);},8000);}\n$(\"loginBtn\").onclick=function(){api(\"/api/auth/login\",{method:\"POST\",body:{email:$(\"email\").value,password:$(\"password\").value,totp_code:$(\"totp\").value||undefined}})\n .then(function(r){if(r.status===200){boot();}else if(window.turnstile)turnstile.reset();\n  else $(\"authMsg\").innerHTML='<span class=\"err\">'+esc(r.data.error||\"Sign-in failed\")+\"</span>\";});};\n$(\"registerBtn\").onclick=function(){api(\"/api/auth/register\",{method:\"POST\",body:{email:$(\"email\").value,password:$(\"password\").value,\n display_name:$(\"displayName\").value||undefined,username:$(\"handle\").value,password_confirm:$(\"confirmPass\").value,terms_accepted:$(\"consent\").checked,privacy_accepted:$(\"consent\").checked,terms_version:\"2026-12-13\",privacy_version:\"2026-12-13\",birth_month:Number($(\"birthMonth\").value),birth_year:Number($(\"birthYear\").value),turnstile_token:(document.querySelector(\"[name=cf-turnstile-response]\")||{}).value||\"\"}})\n .then(function(r){if(r.status===201){boot();}else if(window.turnstile)turnstile.reset();\n  else $(\"authMsg\").innerHTML='<span class=\"err\">'+esc(r.data.error||\"Registration failed\")+\"</span>\";});};\n$(\"logoutBtn\").onclick=function(){api(\"/api/auth/logout\",{method:\"POST\"}).then(function(){\n me=null;setAuthUI();});};\n$(\"notifBtn\").onclick=function(){showTab(\"notifications\");};\n$(\"avatarBtn\").onclick=function(){showTab(\"profile\");};\ndocument.querySelectorAll(\"[data-tab]\").forEach(function(b){b.onclick=function(){showTab(b.dataset.tab);};});\ndocument.querySelectorAll(\"[data-feedtab]\").forEach(function(b){b.onclick=function(){showTab(b.dataset.feedtab);};});\n$(\"drawerNav\").innerHTML=document.querySelector(\"#tabs\").innerHTML;\ndocument.querySelectorAll(\"#drawerNav [data-tab]\").forEach(function(b){b.onclick=function(){showTab(b.dataset.tab);};});\n$(\"menuBtn\").onclick=function(){$(\"drawer\").hidden=false;};\n$(\"drawerClose\").onclick=function(){$(\"drawer\").hidden=true;};\n$(\"drawer\").addEventListener(\"click\",function(e){if(e.target===$(\"drawer\"))$(\"drawer\").hidden=true;});\n$(\"createBtn\").onclick=focusComposer;$(\"bottomCreate\").onclick=focusComposer;\n$(\"hSearchBtn\").onclick=function(){showTab(\"search\");};\nfunction headerSearch(q){showTab(\"search\");$(\"searchQ\").value=q;$(\"searchBtn\").click();}\n$(\"hSearchQ\").addEventListener(\"keydown\",function(e){if(e.key===\"Enter\")headerSearch($(\"hSearchQ\").value);});\n$(\"searchQ\").addEventListener(\"keydown\",function(e){if(e.key===\"Enter\")$(\"searchBtn\").click();});\n$(\"msgBody\").addEventListener(\"keydown\",function(e){if(e.key===\"Enter\")$(\"msgBtn\").click();});\n$(\"toolMedia\").onclick=function(){$(\"attachBox\").hidden=false;$(\"postFile\").click();};\n$(\"toolPoll\").onclick=function(){$(\"pollBox\").hidden=!$(\"pollBox\").hidden;if(!$(\"pollBox\").hidden)$(\"pollOpts\").focus();};\ndocument.addEventListener(\"keydown\",function(e){if(!me||e.metaKey||e.ctrlKey||e.altKey)return;\n var tag=(e.target&&e.target.tagName)||\"\";if(tag===\"INPUT\"||tag===\"TEXTAREA\"||tag===\"SELECT\")return;\n if(e.key===\"/\"){e.preventDefault();showTab(\"search\");}\n else if(e.key===\"n\"){e.preventDefault();focusComposer();}});\nfunction fileToDataUrl(file){return new Promise(function(res,rej){var fr=new FileReader();\n fr.onload=function(){res(fr.result);};fr.onerror=rej;fr.readAsDataURL(file);});}\nfunction createPost(kind){var body=$(\"postBody\").value.trim();var file=$(\"postFile\").files[0];\n var poll=$(\"pollOpts\").value.split(\",\").map(function(s){return s.trim();}).filter(Boolean);\n function send(mediaIds){var payload={body:body,media_ids:mediaIds,kind:kind};\n  if(poll.length>=2){payload.poll_options=poll;payload.kind=\"poll\";}\n  api(\"/api/posts\",{method:\"POST\",body:payload}).then(function(r){\n   if(r.status===201){$(\"postBody\").value=\"\";$(\"postFile\").value=\"\";$(\"pollOpts\").value=\"\";$(\"postMsg\").innerHTML='<span class=\"ok\">Posted and sealed.</span>';loadTab();}\n   else $(\"postMsg\").innerHTML='<span class=\"err\">'+esc(r.data.error||\"Post failed\")+\"</span>\";});}\n if(file){if(file.size>1400000){$(\"postMsg\").innerHTML='<span class=\"err\">Media max 1.4MB until R2 storage is bound. Compress or trim.</span>';return;}\n  fileToDataUrl(file).then(function(dataUrl){\n   api(\"/api/media\",{method:\"POST\",body:{data_url:dataUrl,format:kind===\"reel\"?\"reel\":undefined}}).then(function(r){\n    if(r.status===201)send([r.data.media.id]);\n    else $(\"postMsg\").innerHTML='<span class=\"err\">'+esc(r.data.error||\"Upload failed\")+\"</span>\";});});}\n else send([]);}\n$(\"postBtn\").onclick=function(){createPost(\"post\");};\n$(\"reelBtn\").onclick=function(){createPost(\"reel\");};\n$(\"storyBtn\").onclick=function(){api(\"/api/stories\",{method:\"POST\",body:{body:$(\"storyText\").value}})\n .then(function(){$(\"storyText\").value=\"\";loadStories();});};\n$(\"searchBtn\").onclick=function(){api(\"/api/search?q=\"+encodeURIComponent($(\"searchQ\").value)).then(function(r){\n $(\"searchOut\").innerHTML=\"<p class='small muted'>\"+(r.data.users||[]).length+\" people · \"+(r.data.hashtags||[]).length+\" hashtags · \"+\n  (r.data.groups||[]).length+\" groups</p>\"+(r.data.users||[]).map(function(u){\n   return '<p><strong>'+esc(u.display_name||\"\")+\"</strong> \"+(u.username?\"@\"+esc(u.username):\"\")+\n   ' <button class=\"btn\" data-follow=\"'+u.id+'\">Follow</button></p>';}).join(\"\");\n document.querySelectorAll(\"[data-follow]\").forEach(function(el){el.onclick=function(){\n   api(\"/api/users/\"+el.dataset.follow+\"/follow\",{method:\"POST\"});};});\n renderPosts(r.data.posts,\"No matching posts.\");});};\n$(\"groupBtn\").onclick=function(){api(\"/api/groups\",{method:\"POST\",body:{name:$(\"groupName\").value,\n description:$(\"groupDesc\").value,privacy:$(\"groupPrivacy\").value}}).then(loadGroups);};\n$(\"dmBtn\").onclick=function(){api(\"/api/conversations\",{method:\"POST\",body:{member_ids:[$(\"dmUser\").value.trim()]}})\n .then(function(r){if(r.data.conversation)openThread(r.data.conversation.id);else toast(r.data.error||\"DM failed\");});};\n$(\"msgBtn\").onclick=function(){if(!currentConversation)return toast(\"Open a conversation first\");\n api(\"/api/conversations/\"+currentConversation+\"/messages\",{method:\"POST\",body:{body:$(\"msgBody\").value}})\n .then(function(){$(\"msgBody\").value=\"\";openThread(currentConversation);});};\n$(\"msgBody\").addEventListener(\"input\",function(){if(currentConversation)\n api(\"/api/conversations/\"+currentConversation+\"/typing\",{method:\"POST\"});});\n$(\"profileBtn\").onclick=function(){api(\"/api/me/profile\",{method:\"PATCH\",body:{username:$(\"pfUsername\").value,\n bio:$(\"pfBio\").value,location:$(\"pfLocation\").value,website_url:$(\"pfWebsite\").value,\n avatar_url:$(\"pfAvatar\").value,banner_url:$(\"pfBanner\").value}}).then(function(r){\n  toast(r.status===200?\"Profile saved\":(r.data.error||\"Save failed\"));loadProfile();});};\n$(\"totpSetupBtn\").onclick=function(){api(\"/api/auth/2fa/setup\",{method:\"POST\"}).then(function(r){\n $(\"totpOut\").innerHTML=\"Secret (shown once): <code>\"+esc(r.data.totp_secret||\"\")+\"</code><br>\"+esc(r.data.otpauth_url||\"\");});};\n$(\"totpEnableBtn\").onclick=function(){api(\"/api/auth/2fa/enable\",{method:\"POST\",body:{code:$(\"totpCode\").value}})\n .then(function(r){toast(r.data.totp_enabled?\"2FA enabled\":(r.data.error||\"Failed\"));});};\n$(\"tierBtn\").onclick=function(){if(!me)return;\n api(\"/api/creators/\"+me.id+\"/tiers\",{method:\"POST\",body:{name:$(\"tierName\").value||\"Supporter\",\n price_cents:Math.round(Number($(\"tierPrice\").value)*100)}}).then(function(r){\n  $(\"creatorMsg\").textContent=r.status===201?\"Tier created. Share your user ID: \"+me.id:(r.data.error||\"Failed\");});};\n$(\"tipBtn\").onclick=function(){api(\"/api/creators/\"+$(\"creatorId\").value.trim()+\"/tip\",{method:\"POST\",\n body:{amount_cents:Math.round(Number($(\"tipAmount\").value)*100)}}).then(function(r){\n  if(r.data.checkout_url)location.href=r.data.checkout_url;\n  else $(\"creatorMsg\").textContent=r.data.detail||r.data.error||\"Tip recorded\";});};\n$(\"subBtn\").onclick=function(){api(\"/api/creators/\"+$(\"creatorId\").value.trim()+\"/subscribe\",{method:\"POST\",body:{}})\n .then(function(r){if(r.data.checkout_url)location.href=r.data.checkout_url;\n  else $(\"creatorMsg\").textContent=r.data.detail||r.data.error||\"Subscription recorded\";});};\n\nfunction setAuthMode(mode){\n  var join=mode!==\"signin\";\n  $(\"authTitle\").textContent=join?\"Join free\":\"Welcome back\";\n  $(\"joinTab\").className=\"btn\"+(join?\" primary\":\"\");\n  $(\"signinTab\").className=\"btn\"+(join?\"\":\" primary\");\n  [\"displayName\",\"handle\",\"confirmPass\",\"consent\",\"birthMonth\",\"birthYear\"].forEach(function(id){var el=$(id);el.hidden=!join;if(el.previousElementSibling)el.previousElementSibling.hidden=!join;});\n  var totp=$(\"totp\");totp.hidden=join;if(totp.previousElementSibling)totp.previousElementSibling.hidden=join;\n  $(\"loginBtn\").hidden=join;$(\"registerBtn\").hidden=!join;\n  $(\"password\").autocomplete=join?\"new-password\":\"current-password\";\n  try{history.replaceState(null,\"\",join?\"#join\":\"#signin\");}catch(e){}\n}\n$(\"joinTab\").onclick=function(){setAuthMode(\"join\");};\n$(\"signinTab\").onclick=function(){setAuthMode(\"signin\");};\nif(!location.hash.startsWith(\"#/\"))setAuthMode(location.hash===\"#signin\"?\"signin\":\"join\");\nif(\"serviceWorker\" in navigator)navigator.serviceWorker.register(\"/sw.js\").catch(function(){});\nboot();\n</script></body></html>\n";
const SOCIAL_CSP = "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; connect-src https://api.quickprompt.solutions; img-src 'self' data: https:; media-src 'self' data: blob:; frame-src https://challenges.cloudflare.com; base-uri 'none'; form-action 'none'; frame-ancestors 'none'; worker-src 'self'; manifest-src 'self'";
const SW_JS = "const C='qp-v43';self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(['/manifest.json'])));self.skipWaiting();});self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('qp-v')&&k!==C).map(k=>caches.delete(k)))).then(()=>clients.claim()));});self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(u.origin!==location.origin||e.request.method!=='GET')return;if(u.pathname.startsWith('/media/')||u.pathname.startsWith('/checkout/')||u.pathname.startsWith('/api/')||u.pathname.startsWith('/supreme/')||u.pathname.startsWith('/investors/room'))return;e.respondWith(fetch(e.request).then(r=>{const t=r.headers.get('content-type')||'';if(r.ok&&(u.pathname==='/manifest.json'||u.pathname==='/icons/icon-192.png'||u.pathname==='/icons/icon-512.png')){const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp));}return r;}).catch(()=>caches.match(e.request).then(m=>m||(e.request.mode==='navigate'?Response.error():Response.error()))));});";
// QuickPrompt Solutions site (Cloudflare Worker, ES module). v4: page served from KV (gzipped+base64 chunks), real path routes, server-side per-page meta, checkout callbacks, 404.
const ROUTES = {"/":{"key":"home","title":"QuickPrompt Solutions \u2014 The Humanity-Run AI","desc":"The research, brought to life: years of work on human-AI interaction, AI governance, and intellectual property protection, running as a working system. Bring your stack, run your chatbots, never lose an idea \u2014 content-addressed, verifiable, credited to its author."},"/studio":{"key":"studio","title":"Prompt Studio \u2014 QuickPrompt Solutions","desc":"Command the corpus under the CRA gate: five providers, any model ID, streaming with a human brake, pre-flight scoring, and a hashed audit record on every run. Your key stays in this tab."},"/mesh":{"key":"mesh","title":"Agent Mesh \u2014 QuickPrompt Solutions","desc":"Every agent you own, one blended capability: Atlas, worker bots on your own xAI bots key, Supreme Intelligence, and Pythonista 3 stack mirrors fan out, critique, and synthesize one traced answer under CRA governance."},"/stack":{"key":"stack","title":"Your Stack \u2014 QuickPrompt Solutions","desc":"Bring your stack, chatbot, agent, or idea and seal it so it is never lost: a SHA-256 content address over your exact words and authorship, revisions chained, SAEL attribution re-verified on restore."},"/engine":{"key":"engine","title":"Corpus Engine \u2014 QuickPrompt Solutions","desc":"Not silos \u2014 one blended power. The corpus, endpoint and wiring inventory (257 distinct endpoints, 121 hosts), telemetry, and verification, each status labeled by source and date."},"/pricing":{"key":"pricing","title":"Pricing \u2014 QuickPrompt Solutions","desc":"Monthly subscriptions at fair market price, from December 2026 market analysis with the anchors named: tiers for running your own stack, API access bands, and advertising as a paid lane. Pay by card through Stripe."},"/governance":{"key":"governance","title":"Governance \u00b7 The CRA Protocol \u2014 QuickPrompt Solutions","desc":"Capability is not proof. Audit is. The Containment Reflexion Audit \u2014 understood, constrained, directed, traced \u2014 governs every intelligence from the inside and escalates governance power when technology gets out of control — more power, never a slower platform."},"/about":{"key":"about","title":"About / Contact \u2014 QuickPrompt Solutions","desc":"QuickPrompt Solutions \u2014 the way years of research on human-AI interaction, AI governance, and intellectual property protection is brought to life as a working system. One inbox \u2014 info@quickprompt.solutions."},"/podcasts":{"key":"podcasts","title":"Podcasts \u2014 QuickPrompt Solutions","desc":"Listen to the OmniGuard episode and make your own: a platform for creating and sharing podcasts \u2014 write your script in the Podcast Studio, upload your own audio, and share it."}};
const CHUNK_KEYS = ["qp-page-0", "qp-page-1", "qp-page-2", "qp-page-3", "qp-page-4", "qp-page-5", "qp-page-6", "qp-page-7", "qp-page-8", "qp-page-9", "qp-page-10", "qp-page-11", "qp-page-12", "qp-page-13", "qp-page-14", "qp-page-15", "qp-page-16", "qp-page-17"];
let landingCache = null;
async function landingHtml(env) {
if (landingCache) return landingCache;
try {
let parts = await Promise.all(CHUNK_KEYS.map(k => env.QP_ASSETS.get(k)));
if (parts.some(v => typeof v !== "string" || !v)) {
await new Promise(r => setTimeout(r, 300));
parts = await Promise.all(CHUNK_KEYS.map(k => env.QP_ASSETS.get(k)));
}
if (parts.some(v => typeof v !== "string" || !v)) return null;
const bytes = Uint8Array.from(atob(parts.join("")), c => c.charCodeAt(0));
const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip"));
const html = await new Response(stream).text();
if (!html) return null;
landingCache = html;
} catch { return null; }
return landingCache;
}
function e(s) {
return s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}
function injectMeta(html, path) {
html = html.replace(/<meta[^>]+http-equiv=["']?Content-Security-Policy["']?[^>]*>/gi, "");
const r = ROUTES[path];
if (!r) return html;
const url = "https://quickprompt.solutions" + (path === "/" ? "/" : path);
const ld = {"@context": "https://schema.org", "@type": "WebPage", name: r.title, description: r.desc, url, isPartOf: {"@type": "WebSite", name: "QuickPrompt Solutions", url: "https://quickprompt.solutions/"}};
let o = html.replace("/manifest.webmanifest", "/manifest.json")
  .replace(/<meta name="twitter:card" content="summary" \/>/, "")
  .replace(/<link rel="icon" href="data:," \/>/, "")
  .replace(/<meta name="theme-color" content="#[0-9a-fA-F]{6}" \/>/, '<meta name="theme-color" content="#0b0f17" />');
// Power semantics (Cory, Dec 13, 2026): escalation means MORE governance
// power is applied — more verification, audit, and human authority. It
// never means the platform itself slows down. Rewrite the landing copy.
o = o.replace(/forcedSlowdown/g, "powerEscalation")
  .replace(/Friction grows by the golden ratio/g, "Governance power grows by the golden ratio")
  .replace(/rate limits and post slowdowns multiply the wait by φ at each step instead of slamming a door, so a person who slows down is welcomed back quickly and a runaway process meets rising friction until a human rules on it/g,
    "rate limits and post power-escalations multiply governance power by φ at each step instead of slamming a door, so a person is welcomed back quickly and a runaway process meets rising verification, audit, and human authority until a human rules on it")
  .replace(/technology is slowed to the pace of verification/g, "technology is met with more governance power at the pace of verification")
  .replace(/rather than letting speed outrun proof/g, "applying more governance power rather than letting speed outrun proof")
  .replace(/SLOWDOWNS/g, "POWER ESCALATIONS").replace(/SLOWDOWN/g, "POWER ESCALATION")
  .replace(/Slowdowns/g, "Power escalations").replace(/Slowdown/g, "Power escalation")
  .replace(/slowdowns/g, "power escalations").replace(/slowdown/g, "power escalation")
  .replace(/Forced power escalations when technology gets out of control/g,
    "Power escalation when technology gets out of control — more governance power, never a slower platform")
  .replace(/forced power escalations/g, "power escalation")
  .replace(/power escalations forced/g, "power escalation applied")
  .replace(/forces appropriate power escalations/g, "escalates governance power")
  .replace(/forcing power escalations/g, "escalating governance power")
  .replace(/forces power escalations/g, "escalates governance power")
  .replace(/the appropriate power escalation/g, "more governance power")
  .replace(/appropriate power escalations/g, "more governance power")
  .replace(/slow technology down when it gets out of control/g, "escalate governance power when technology gets out of control")
  .replace(/flag anything unverified and slow down or stop there/g, "flag anything unverified and escalate governance power or stop there")
  .replace(/Authorship is proven by the record, and the record is the proof/g, "Authorship is recorded with the seal; the seal is a fingerprint record, not authorship proof by itself")
  .replace(/authorship is proven by the record/g, "authorship is recorded with the seal")
  .replace(/so authorship and timing can be verified by anyone/g, "so the fingerprint, recorded origin, credit, and timing can be checked by anyone")
  .replace(/Proves it is yours/g, "Records it as yours")
  .replace(/content-addressed · recoverable authorship guarantee/g, "content-addressed · recorded authorship");
o = o.replace(/platform-terms/g, "platform-policy")
  .replace(/Platform terms/g, "Platform policy")
  .replace(/platform terms/g, "platform policy")
  .replace(/integrate on these terms/g, "integrate under this policy")
  .replace(/scope and terms are agreed/g, "scope and conditions are agreed")
  .replace(/binding routing terms/g, "binding routing conditions")
  .replace(/partnership terms are available/g, "partnership conditions are available")
  .replace(/plain terms/g, "plain language");
const R = [[/<title>[^<]*<\/title>/, "<title>" + e(r.title) + "</title>"], [/name="description" content="[^"]*"/, 'name="description" content="' + e(r.desc) + '"'], [/property="og:title" content="[^"]*"/, 'property="og:title" content="' + e(r.title) + '"'], [/property="og:description" content="[^"]*"/, 'property="og:description" content="' + e(r.desc) + '"'], [/property="og:url" content="[^"]*"/, 'property="og:url" content="' + url + '"'], [/rel="canonical" href="[^"]*"/, 'rel="canonical" href="' + url + '"'], [/(<script[^>]*id="page-ld"[^>]*>)[\s\S]*?(<\/script>)/, "$1" + JSON.stringify(ld) + "$2"]];
for (const [re, rep] of R) o = o.replace(re, rep);
if (!o.includes('property="og:image"')) o = o.replace("</head>", '<meta property="og:image" content="https://quickprompt.solutions/media/omniguard-cover.png" /><meta property="og:image:width" content="1400" /><meta property="og:image:height" content="1400" /><meta name="twitter:card" content="summary_large_image" /><meta name="twitter:image" content="https://quickprompt.solutions/media/omniguard-cover.png" /><link rel="icon" type="image/webp" href="/media/omniguard-cover.webp" /><link rel="apple-touch-icon" href="/media/omniguard-cover.png" /></head>');
const boot = '<script>if(!location.hash){var p=location.pathname.replace(/^\\//,"").replace(/\\/$/,"");if(p)location.hash="#/"+p;}</script>';
o = o.replace("</head>", boot + "</head>");
if (!o.includes('id="qp-dock"')) o = o.replace("</body>", DOCK + "</body>");
if (!o.includes("/policies/truthful-execution")) o = o.replace("</body>", '<nav aria-label="Policy" style="text-align:center;padding:18px 16px 8px;font:600 13px/1.6 -apple-system,BlinkMacSystemFont,Segoe UI,Roboto,sans-serif"><a href="/policies/truthful-execution" style="color:#7dd3fc">QPS-TRUTH-001 Truthful Execution</a> &middot; <a href="/policies" style="color:#7dd3fc">Corporate Policies</a></nav></body>');
return o;
}
const MOBILE_CSS = `code, pre, kbd, samp, .mono, .result, .hash, [class*="hash"], [class*="seal"],
.card, .card p, .card li, .card a, td, th {
  overflow-wrap: anywhere;
  word-break: break-word;
  min-width: 0;
}
pre { white-space: pre-wrap; max-width: 100%; overflow-x: auto; }


.grid, .moneypath, .formgrid { min-width: 0; }
.grid > *, .moneypath > *, .formgrid > *, .row > * { min-width: 0; }
@media (max-width: 640px) {
  .grid { grid-template-columns: repeat(auto-fit, minmax(min(260px, 100%), 1fr)); }
  .moneypath { grid-template-columns: repeat(auto-fit, minmax(min(210px, 100%), 1fr)); }
  .shell { grid-template-columns: minmax(0, 1fr); } 
}


@media (max-width: 390px) {
  .grid, .moneypath { grid-template-columns: minmax(0, 1fr); }
  .card { min-width: 0; padding: 18px 16px; }
  .price { overflow-wrap: anywhere; }
  .price small { display: block; }
  .card .btn, .btn {
    display: flex; align-items: center; justify-content: center;
    width: 100%; max-width: 100%; min-width: 0; margin-right: 0;
    white-space: normal; text-align: center; overflow-wrap: anywhere;
    padding: 11px 12px; box-sizing: border-box;
  }
}
@media (max-width: 340px) { 
  main, footer { padding-left: 14px; padding-right: 14px; }
  .card .btn, .btn { font-size: 15px; padding: 11px 8px; }
  h1 { font-size: 1.85rem; }
}


input, select, textarea {
  max-width: 100%;
  box-sizing: border-box;
  font-size: max(16px, 1em);
  min-width: 0;
}
input[type="checkbox"], input[type="radio"] { max-width: 22px; }
label { overflow-wrap: anywhere; }


.brand, .topnav .brand, header.topbar .brand {
  min-height: 44px; display: inline-flex; align-items: center;
}
.topnav nav a, .topnav nav a.cta { min-height: 44px; }
footer nav a, footer .cols a { min-height: 44px; display: inline-flex; align-items: center; }
.btn, button.btn, .iconbtn, .toolbar .tool { min-height: 44px; }
.iconbtn { min-width: 44px; }

.meta a, .small a, .muted a, a[href^="/verify/"], a[href^="/provenance"] {
  display: inline-flex; align-items: center; min-height: 44px;
  padding-top: 4px; padding-bottom: 4px;
}
#verifyBtn, #sealBtn, #manBtn { min-height: 48px; font-size: 16px; }
#verifyOut, #sealOut, #manOut, .result { font-size: max(14px, .95em); line-height: 1.55; }


@media (min-width: 761px) and (max-width: 1100px) {
  .topnav .in { flex-wrap: nowrap; min-width: 0; }
  .topnav .brand { flex: 0 0 auto; }
  .topnav nav {
    flex: 1 1 auto; min-width: 0; margin-left: auto;
    flex-wrap: nowrap; overflow-x: auto; overflow-y: hidden;
    justify-content: flex-start; scrollbar-width: none;
    -webkit-overflow-scrolling: touch; overscroll-behavior-x: contain;
    scroll-snap-type: x proximity;
    -webkit-mask-image: linear-gradient(to right, #000 calc(100% - 44px), transparent);
            mask-image: linear-gradient(to right, #000 calc(100% - 44px), transparent);
  }
  .topnav nav::-webkit-scrollbar { display: none; }
  .topnav nav a { flex: 0 0 auto; white-space: nowrap; scroll-snap-align: start; }
}


@media (max-height: 500px) {
  
  #qp-dock, .qp-pagedock {
    max-height: 11dvh; padding-top: 2px; padding-bottom: 2px;
    bottom: calc(4px + env(safe-area-inset-bottom));
  }
  #qp-dock a, .qp-pagedock a { min-height: 0; height: 100%; padding: 2px; gap: 0; }
  #qp-dock a .lbl, .qp-pagedock a .lbl { display: none; }
  body { padding-bottom: calc(11dvh + 12px + env(safe-area-inset-bottom)); }
}
body:has(input:focus, textarea:focus, select:focus, [contenteditable]:focus)
  :is(#qp-dock, .qp-pagedock) {
  opacity: 0; pointer-events: none; transform: translate(-50%, 16px);
}
#qp-dock, .qp-pagedock { transition: opacity .18s ease, transform .18s ease; }
@media (prefers-reduced-motion: reduce) {
  #qp-dock, .qp-pagedock { transition: none; }
}


@media (display-mode: standalone) {
  .topnav .in, header.topbar .toprow {
    min-height: 0; max-height: 70px;
    padding-top: env(safe-area-inset-top);
  }
  .topnav nav, header.topbar nav {
    overflow-x: auto; overflow-y: hidden; flex-wrap: nowrap;
    scrollbar-width: none; -webkit-overflow-scrolling: touch;
    -webkit-mask-image: linear-gradient(to right, #000 calc(100% - 36px), transparent);
            mask-image: linear-gradient(to right, #000 calc(100% - 36px), transparent);
  }
  .topnav nav::-webkit-scrollbar, header.topbar nav::-webkit-scrollbar { display: none; }
  
  .topnav .in::after { bottom: 8px; }
}
@media (display-mode: standalone) and (max-width: 360px) {
  .topnav .in { padding-left: 10px; padding-right: 10px; gap: 8px; }
  .brand { font-size: 1rem; }
  .brand em { display: none; } 
}


#auth .row[role="tablist"] { flex-wrap: nowrap; }
#auth .row[role="tablist"] .btn { flex: 1 1 0; min-width: 0; white-space: nowrap; }
#auth .row .btn { min-height: 48px; }
#authMsg { min-height: 1.4em; overflow-wrap: anywhere; } 
#authMsg .err { color: #fca5a5; } 
@media (max-width: 400px) and (max-height: 640px) { 
  #auth.card { padding: 16px 14px; margin-top: 10px; }
  #auth h2 { margin: 0 0 8px; font-size: 1.25rem; }
  #auth label { margin: 8px 0 4px; }
  #auth input { padding: 10px 12px; }
  #auth .cf-turnstile { margin: 6px 0 !important; transform-origin: 0 0; }
  #auth .small.muted { margin: 8px 0 0; }
}


.topnav, header.topbar {
  padding-left: env(safe-area-inset-left);
  padding-right: env(safe-area-inset-right);
}
main, footer {
  padding-left: max(20px, env(safe-area-inset-left));
  padding-right: max(20px, env(safe-area-inset-right));
}
@media (max-width: 900px) {
  body { padding-bottom: calc(96px + env(safe-area-inset-bottom)); }
  .qp-pagedock, #qp-dock {
    bottom: calc(max(0.5rem, env(safe-area-inset-bottom)));
    width: min(660px, calc(100vw - 16px - env(safe-area-inset-left) - env(safe-area-inset-right)));
    padding-left: max(6px, env(safe-area-inset-left));
    padding-right: max(6px, env(safe-area-inset-right));
  }
}`;
const JOIN_VALIDATION_JS = "(function () {\n  \"use strict\";\n  function $(id) { return document.getElementById(id); }\n  if (!$(\"registerBtn\") || !$(\"loginBtn\") || !$(\"authMsg\")) return;\n\n  var EMAIL_RE = /^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/; // mirrors Atlas EMAIL_RE (worker.js:1518)\n  var busy = false;\n\n  function esc(s) {\n    return String(s == null ? \"\" : s).replace(/[&<>\"']/g, function (c) {\n      return { \"&\": \"&amp;\", \"<\": \"&lt;\", \">\": \"&gt;\", '\"': \"&quot;\", \"'\": \"&#39;\" }[c];\n    });\n  }\n  function showError(msg) {\n    // #authMsg already carries aria-live=\"polite\" in SOCIAL_HTML.\n    $(\"authMsg\").innerHTML = '<span class=\"err\">' + esc(msg) + \"</span>\";\n  }\n  function clearError() { $(\"authMsg\").innerHTML = \"\"; }\n  function resetTurnstile() {\n    try { if (window.turnstile) turnstile.reset(); } catch (e) {  }\n  }\n  function fail(msg) { busy = false; showError(msg); resetTurnstile(); }\n\n  // Returns an existing-copy error string, or \"\" when the form may be sent.\n  // Empty form => error shown, NO request is made.\n  function validate(join) {\n    var email = ($(\"email\").value || \"\").trim();\n    var password = $(\"password\").value || \"\";\n    if (join) {\n      if (!EMAIL_RE.test(email) || password.length < 10) {\n        return \"valid email and password of 10+ characters required\";\n      }\n      var m = Number($(\"birthMonth\").value), y = Number($(\"birthYear\").value);\n      if (!Number.isInteger(m) || m < 1 || m > 12 ||\n          !Number.isInteger(y) || y < 1900 || y > new Date().getUTCFullYear()) {\n        return \"date of birth (month and year) required\";\n      }\n      return \"\";\n    }\n    if (!email || !password) return \"email and password required\";\n    return \"\";\n  }\n\n  function submit(join) {\n    if (busy) return;\n    var problem = validate(join);\n    if (problem) { showError(problem); return; } // no request sent\n    clearError();\n    busy = true;\n    var path = join ? \"/api/auth/register\" : \"/api/auth/login\";\n    var body = join\n      ? {\n          email: ($(\"email\").value || \"\").trim(),\n          password: $(\"password\").value,\n          display_name: ($(\"displayName\").value || \"\").trim() || undefined,\n          username:$(\"handle\").value,password_confirm:$(\"confirmPass\").value,terms_accepted:$(\"consent\").checked,privacy_accepted:$(\"consent\").checked,terms_version:\"2026-12-13\",privacy_version:\"2026-12-13\",birth_month: Number($(\"birthMonth\").value),\n          birth_year: Number($(\"birthYear\").value),\n          turnstile_token:\n            (document.querySelector(\"[name=cf-turnstile-response]\") || {}).value || \"\"\n        }\n      : {\n          email: ($(\"email\").value || \"\").trim(),\n          password: $(\"password\").value,\n          totp_code: ($(\"totp\").value || \"\").trim() || undefined\n        };\n    // api() is the existing SOCIAL_HTML helper (credentials:\"include\",\n    // X-QP-Session: cookie). It resolves {status,data} for HTTP errors\n    // but REJECTS on network failure — hence the .catch below.\n    api(path, { method: \"POST\", body: body })\n      .then(function (r) {\n        busy = false;\n        if (r.status === (join ? 201 : 200)) { boot(); return; }\n        fail((r.data && r.data.error) || (join ? \"Registration failed\" : \"Sign-in failed\"));\n      })\n      .catch(function () {\n        // Network failure / offline / DNS: visible error, existing copy.\n        fail(join ? \"Registration failed\" : \"Sign-in failed\");\n      });\n  }\n\n  $(\"registerBtn\").onclick = function () { submit(true); };\n  $(\"loginBtn\").onclick = function () { submit(false); };\n\n  // Enter key in the auth card submits the visible mode (no <form> exists).\n  $(\"auth\").addEventListener(\"keydown\", function (e) {\n    if (e.key !== \"Enter\") return;\n    var join = !$(\"registerBtn\").hidden;\n    e.preventDefault();\n    submit(join);\n  });\n})();";
const DOCK = `<style id="qp-polish">${MOBILE_CSS}::selection{background:rgba(129,140,248,.45)}html{scroll-padding-bottom:120px}body{padding-bottom:112px!important;-webkit-font-smoothing:antialiased}a,button{transition:filter .15s ease,transform .15s ease}a:focus-visible,button:focus-visible{outline:2px solid #7dd3fc;outline-offset:3px}img,video{border-radius:14px;max-width:100%}::-webkit-scrollbar{width:10px;height:10px}::-webkit-scrollbar-thumb{background:rgba(125,160,255,.35);border-radius:99px}::-webkit-scrollbar-track{background:transparent}
#qp-dock{position:fixed;top:auto!important;right:auto;left:50%;transform:translateX(-50%);bottom:calc(max(0.5rem, env(safe-area-inset-bottom)));height:auto;max-height:76px;margin:0;border-bottom:1px solid rgba(125,160,255,.28);z-index:999;width:min(660px,calc(100vw - 16px - env(safe-area-inset-left) - env(safe-area-inset-right)));display:flex;gap:2px;padding:6px max(6px,env(safe-area-inset-right)) max(6px,env(safe-area-inset-bottom)) max(6px,env(safe-area-inset-left));border-radius:999px;background:rgba(9,13,24,.88);backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);border:1px solid rgba(125,160,255,.28);box-shadow:0 18px 44px rgba(0,0,0,.5);font:600 12px/1 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;transition:opacity .18s ease,transform .18s ease}
#qp-dock.qp-hide{opacity:0;pointer-events:none;transform:translate(-50%,16px)}
#qp-dock a{flex:1 1 0;min-width:0;height:auto;min-height:44px;justify-content:center;white-space:nowrap;display:flex;flex-direction:column;align-items:center;gap:3px;padding:8px 4px;border-radius:999px;color:#c7d2fe;text-decoration:none}
#qp-dock a .ic{font-size:18px;line-height:1}
#qp-dock a:hover{background:rgba(125,160,255,.16);color:#fff}
#qp-dock a[aria-current="page"]{background:linear-gradient(92deg,#38bdf8,#818cf8 45%,#c084fc);color:#fff}
@media(max-width:560px){#qp-dock{bottom:calc(8px + env(safe-area-inset-bottom));padding:5px}#qp-dock a{padding:7px 2px}#qp-dock a .lbl{font-size:10.5px}#qp-dock a .ic{font-size:16px}}
@media(prefers-reduced-motion:reduce){a,button,#qp-dock{transition:none}}</style>
<nav id="qp-dock" aria-label="QuickPrompt">
<a href="/"><span class="ic" aria-hidden="true">&#8962;</span><span class="lbl">Home</span></a>
<a href="/social"><span class="ic" aria-hidden="true">&#9673;</span><span class="lbl">Social</span></a>
<a href="/join"><span class="ic" aria-hidden="true">&#43;</span><span class="lbl">Join</span></a>
<a href="/plans"><span class="ic" aria-hidden="true">&#9733;</span><span class="lbl">Plans</span></a>
<a href="/verify"><span class="ic" aria-hidden="true">&#10003;</span><span class="lbl">Verify</span></a>
<a href="/assistant"><span class="ic" aria-hidden="true">&#10022;</span><span class="lbl">Assistant</span></a>
</nav>
<script>(function(){var p=location.pathname.replace(/\\/$/,"")||"/";var d=document.getElementById("qp-dock");document.querySelectorAll("#qp-dock a").forEach(function(a){if(a.getAttribute("href")===p)a.setAttribute("aria-current","page");});document.addEventListener("focusin",function(e){if(e.target.matches("input,textarea,select,[contenteditable]"))d.classList.add("qp-hide");});document.addEventListener("focusout",function(){setTimeout(function(){if(!document.activeElement||!document.activeElement.matches("input,textarea,select,[contenteditable]"))d.classList.remove("qp-hide");},60);});})();</script>`;
const COVER_KEYS = ["qp-cover-0", "qp-cover-1", "qp-cover-2", "qp-cover-3", "qp-cover-4"];
const COVER_PNG_KEYS = ["qp-cover-png-0", "qp-cover-png-1", "qp-cover-png-2", "qp-cover-png-3", "qp-cover-png-4"];
const MP3_KEYS = ["qp-mp3-0", "qp-mp3-1", "qp-mp3-2", "qp-mp3-3", "qp-mp3-4", "qp-mp3-5", "qp-mp3-6", "qp-mp3-7", "qp-mp3-8", "qp-mp3-9", "qp-mp3-10", "qp-mp3-11", "qp-mp3-12", "qp-mp3-13", "qp-mp3-14", "qp-mp3-15", "qp-mp3-16", "qp-mp3-17", "qp-mp3-18", "qp-mp3-19", "qp-mp3-20", "qp-mp3-21", "qp-mp3-22", "qp-mp3-23", "qp-mp3-24", "qp-mp3-25", "qp-mp3-26", "qp-mp3-27", "qp-mp3-28", "qp-mp3-29", "qp-mp3-30", "qp-mp3-31", "qp-mp3-32", "qp-mp3-33", "qp-mp3-34", "qp-mp3-35", "qp-mp3-36", "qp-mp3-37", "qp-mp3-38", "qp-mp3-39", "qp-mp3-40", "qp-mp3-41", "qp-mp3-42", "qp-mp3-43", "qp-mp3-44", "qp-mp3-45", "qp-mp3-46", "qp-mp3-47", "qp-mp3-48", "qp-mp3-49", "qp-mp3-50", "qp-mp3-51", "qp-mp3-52", "qp-mp3-53", "qp-mp3-54", "qp-mp3-55", "qp-mp3-56", "qp-mp3-57", "qp-mp3-58", "qp-mp3-59", "qp-mp3-60", "qp-mp3-61"];
const ICON192_KEYS=["qp-icon-192-0","qp-icon-192-1"];const ICON512_KEYS=["qp-icon-512-0","qp-icon-512-1","qp-icon-512-2","qp-icon-512-3","qp-icon-512-4"];
const mediaCache = {};
function mediaUnavailable() {
return new Response("Temporarily unavailable", {status: 500, headers: {"content-type": "text/plain; charset=utf-8", "cache-control": "no-store", "retry-after": "60", "x-content-type-options": "nosniff", "strict-transport-security": "max-age=31536000; includeSubDomains", "referrer-policy": "no-referrer", "x-frame-options": "DENY"}});
}
async function serveMedia(env, keys, type, request) {
const cacheKey=keys.join(",");
if (!mediaCache[cacheKey]) {
try {
const parts = [];
for (const k of keys) {
const v = await env.QP_ASSETS.get(k);
if (typeof v !== "string" || !v) return mediaUnavailable();
parts.push(v);
}
const bytes = Uint8Array.from(atob(parts.join("")), c => c.charCodeAt(0));
if (!bytes.length) return mediaUnavailable();
mediaCache[cacheKey] = bytes;
} catch { return mediaUnavailable(); }
}
const bytes = mediaCache[cacheKey];
const etag = '"' + type.replace(/[^a-z]/g, "") + "-" + bytes.length + '"';
const mh = {"content-type": type, "accept-ranges": "bytes", "etag": etag, "cache-control": "public, max-age=604800, stale-while-revalidate=86400", "strict-transport-security": "max-age=31536000; includeSubDomains", "referrer-policy": "no-referrer", "x-frame-options": "DENY", "permissions-policy": "camera=(), microphone=(), geolocation=()", "cross-origin-resource-policy": "cross-origin", "x-content-type-options": "nosniff"};
if (request && request.headers.get("if-none-match") === etag) return new Response(null, {status: 304, headers: mh});
const range = request && request.headers.get("range");
if (range) {
const m = /^bytes=(\d*)-(\d*)$/.exec(range.trim());
if (m && (m[1] || m[2])) {
let start = m[1] ? parseInt(m[1], 10) : Math.max(0, bytes.length - parseInt(m[2], 10));
let end = m[1] && m[2] ? Math.min(parseInt(m[2], 10), bytes.length - 1) : bytes.length - 1;
if (start > end || start >= bytes.length) return new Response(null, {status: 416, headers: {...mh, "content-range": "bytes */" + bytes.length}});
const part = bytes.subarray(start, end + 1);
return new Response(part, {status: 206, headers: {...mh, "content-length": String(part.length), "content-range": "bytes " + start + "-" + end + "/" + bytes.length}});
}
}
return new Response(bytes, {status: 200, headers: {...mh, "content-length": String(bytes.length)}});
}
const LANDING_CSP = "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; connect-src https://api.openai.com https://api.x.ai https://api.anthropic.com https://generativelanguage.googleapis.com https://openrouter.ai https://api.quickprompt.solutions; media-src 'self'; img-src 'self' data: blob:; font-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'; worker-src 'self'; manifest-src 'self'";
const STRICT_CSP = "default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'; manifest-src 'self'; img-src 'self' data: blob:";
const PAGE_SCRIPT_CSP = "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; connect-src https://api.quickprompt.solutions; frame-src https://challenges.cloudflare.com; base-uri 'none'; form-action 'none'; frame-ancestors 'none'; manifest-src 'self'; img-src 'self' data: blob:";
const STYLE = `:root{color-scheme:dark;--bg:#070b14;--bg2:#0b1220;--fg:#eef2ff;--muted:#9aa4b6;--card:rgba(20,28,46,.72);--line:rgba(125,160,255,.18);--accent:#7dd3fc;--blue:#2f6bff;--violet:#7c3aed;--teal:#0f766e;--grad:linear-gradient(92deg,#38bdf8,#818cf8 45%,#c084fc)} *{box-sizing:border-box} html{scroll-behavior:smooth} html,body{margin:0;overflow-x:clip} body{font:16px/1.65 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;background:radial-gradient(900px 480px at 85% -10%,rgba(124,58,237,.28),transparent 60%),radial-gradient(800px 460px at -10% 0%,rgba(47,107,255,.25),transparent 60%),radial-gradient(700px 500px at 50% 115%,rgba(15,118,110,.18),transparent 60%),var(--bg);background-attachment:fixed;color:var(--fg);min-height:100vh;display:flex;flex-direction:column;-webkit-font-smoothing:antialiased} ::selection{background:rgba(129,140,248,.45)} a{color:var(--accent);text-decoration:none} a:hover{text-decoration:underline} a:focus-visible,button:focus-visible{outline:2px solid var(--accent);outline-offset:3px;border-radius:6px}
.topnav{position:sticky;top:0;z-index:50;background:rgba(7,11,20,.97);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);border-bottom:1px solid var(--line)} .topnav .in{max-width:1120px;margin:0 auto;padding:0 20px;min-height:60px;display:flex;align-items:center;gap:18px} .brand{display:flex;align-items:center;gap:10px;font-weight:850;font-size:1.08rem;color:var(--fg);white-space:nowrap} .brand:hover{text-decoration:none} .mark{width:34px;height:34px;border-radius:10px;background:var(--grad);display:flex;align-items:center;justify-content:center;font-weight:900;font-size:.8rem;color:#fff;box-shadow:0 6px 18px rgba(99,102,241,.45)} .brand em{font-style:normal;background:var(--grad);-webkit-background-clip:text;background-clip:text;color:transparent} .topnav nav{margin-left:auto;display:flex;gap:4px;flex-wrap:nowrap;justify-content:flex-end;align-items:center;min-width:0} .topnav nav a{color:var(--muted);font-weight:600;font-size:.94rem;padding:8px 12px;border-radius:999px;white-space:nowrap;flex:0 0 auto;line-height:1.25;min-height:40px;display:inline-flex;align-items:center} .topnav nav a:hover{color:#fff;background:rgba(125,160,255,.12);text-decoration:none} .topnav nav a.cta{background:var(--grad);color:#fff;box-shadow:0 6px 18px rgba(99,102,241,.4);padding:10px 18px}
main,footer{width:100%;max-width:1120px;margin:0 auto;padding:0 20px} main{flex:1;padding-top:44px;padding-bottom:56px} h1{font-size:clamp(2.1rem,5.4vw,3.4rem);line-height:1.08;letter-spacing:-.02em;margin:0 0 14px;max-width:20ch} p.lead{font-size:1.16rem;color:var(--muted);margin:0 0 26px;max-width:68ch} .tag{display:inline-block;font-size:.72rem;font-weight:800;letter-spacing:.09em;text-transform:uppercase;color:#a5b4fc;background:rgba(99,102,241,.14);border:1px solid rgba(129,140,248,.35);padding:5px 11px;border-radius:999px;margin-bottom:12px} .grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:16px;margin:22px 0} .card{background:var(--card);border:1px solid var(--line);border-radius:20px;padding:24px;margin-top:16px;backdrop-filter:blur(8px);box-shadow:0 10px 30px rgba(0,0,0,.28);transition:transform .18s ease,border-color .18s ease,box-shadow .18s ease} .grid .card{margin:0} .card:hover{transform:translateY(-3px);border-color:rgba(129,140,248,.5);box-shadow:0 18px 40px rgba(0,0,0,.4)} .card h2{margin:0 0 8px;font-size:1.18rem;letter-spacing:-.01em} .card p{margin:0;color:var(--muted)} .price{font-size:1.75rem;font-weight:800;color:#fff;margin:8px 0} .price small{font-size:.85rem;color:var(--muted);font-weight:500} .btn{display:inline-block;margin-top:14px;background:var(--grad);color:#fff!important;text-decoration:none;font-weight:750;padding:11px 20px;border-radius:999px;box-shadow:0 8px 22px rgba(99,102,241,.42);transition:transform .15s ease,filter .15s ease} .btn:hover{transform:translateY(-1px);filter:brightness(1.12);text-decoration:none} .btn.alt{background:transparent;border:1px solid rgba(129,140,248,.55);color:#c7d2fe!important;box-shadow:none} ul{margin:10px 0 0;padding-left:18px;color:var(--muted)} li{margin:5px 0} code{font-size:.9em;color:#c7d2fe} .dot{display:inline-block;width:10px;height:10px;border-radius:50%;background:var(--grad);margin-right:8px}
footer{border-top:1px solid var(--line);padding-top:26px;padding-bottom:40px;color:var(--muted);font-size:.92rem} footer .cols{display:flex;gap:28px;flex-wrap:wrap;margin-bottom:14px} footer nav{display:flex;gap:16px;flex-wrap:wrap} footer a{color:var(--muted);font-weight:600} footer a:hover{color:#fff} .guarantee{font-weight:700;color:#c7d2fe}
@media (max-width:1080px){.topnav .in{position:relative;flex-wrap:wrap;padding:10px 14px;gap:8px;min-width:0}.topnav nav{order:3;width:100%;min-width:0;margin:0;flex-wrap:nowrap;overflow-x:auto;overflow-y:hidden;justify-content:flex-start;align-items:center;padding:2px 0 6px;scrollbar-width:none;-webkit-overflow-scrolling:touch;overscroll-behavior-x:contain;scroll-snap-type:x proximity;scroll-padding-left:2px;-webkit-mask-image:linear-gradient(to right,#000 calc(100% - 44px),transparent);mask-image:linear-gradient(to right,#000 calc(100% - 44px),transparent)}.topnav nav::-webkit-scrollbar{display:none}.topnav nav::after{content:"";flex:0 0 44px}.topnav nav a{white-space:nowrap;padding:8px 10px;min-height:44px;scroll-snap-align:start}.topnav .in::after{content:"›";position:absolute;right:6px;bottom:12px;width:26px;height:26px;border-radius:999px;background:rgba(20,28,46,.95);border:1px solid var(--line);color:var(--accent);font-size:18px;font-weight:800;line-height:24px;text-align:center;pointer-events:none;z-index:2}main{padding-top:30px}h1{font-size:2.05rem}.card{padding:20px}}
.skip{position:absolute;left:-999px;top:0}.skip:focus{left:12px;top:12px;z-index:99;background:var(--blue);color:#fff;padding:10px 14px;border-radius:10px}
.card,.card p,code{overflow-wrap:anywhere}code{word-break:break-word}.btn{margin-right:8px}
label{display:block;font-weight:700;margin:14px 0 6px}input,textarea,select{width:100%;background:rgba(7,11,20,.72);border:1px solid rgba(125,160,255,.3);border-radius:14px;color:var(--fg);padding:12px 14px;font:inherit} input[type=checkbox],input[type=radio]{width:22px;height:22px;min-width:22px;padding:0;margin:0;accent-color:#38bdf8;vertical-align:middle;cursor:pointer;background:#0b1220} .checkrow{display:flex;gap:12px;align-items:flex-start;margin:16px 0;padding:14px;border:1px solid rgba(125,160,255,.35);border-radius:14px;background:rgba(7,11,20,.55);font-weight:600;cursor:pointer;line-height:1.5} .checkrow input{margin-top:2px;flex:0 0 22px} .checkrow:focus-within{outline:2px solid var(--accent);outline-offset:2px} button.btn{border:0;cursor:pointer;min-height:48px;font:inherit} @media(max-width:640px){#invEnter,#invBtn,#deckPrev,#deckNext{display:flex;width:100%;margin-right:0;align-items:center;justify-content:center;text-align:center} #deckPrev{margin-bottom:10px}}input:focus,textarea:focus,select:focus{outline:2px solid var(--accent);outline-offset:2px}
.formgrid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(240px,100%),1fr));gap:0 16px}.notice{border:1px solid rgba(125,211,252,.4);background:rgba(14,116,144,.16);border-radius:16px;padding:16px 18px;margin:18px 0;color:#dbeafe}
.policy{max-width:82ch}.policy h2{margin:30px 0 8px;font-size:1.3rem}.policy p,.policy li{color:var(--muted)}.policy strong{color:var(--fg)}
.result{white-space:pre-wrap;overflow-wrap:anywhere;background:rgba(7,11,20,.66);border:1px solid var(--line);border-radius:14px;padding:14px;margin-top:14px;color:#dbeafe}
@media (prefers-reduced-motion:reduce){html{scroll-behavior:auto} .card,.btn{transition:none} .card:hover{transform:none}}
.moneypath{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:10px;margin:22px 0 12px}.moneypath a{display:block;background:var(--card);border:1px solid rgba(129,140,248,.45);border-radius:16px;padding:16px;color:var(--fg);min-height:44px}.moneypath a:hover{border-color:var(--accent);text-decoration:none;transform:translateY(-2px)}.moneypath strong{display:block;color:#fff;margin-bottom:4px}.moneypath span{color:var(--muted);font-size:.93rem}.ownline{border:1px solid rgba(125,211,252,.4);background:rgba(14,116,144,.16);border-radius:16px;padding:14px 18px;color:#dbeafe;margin:0 0 8px}
.qp-pagedock{display:none}
@media(max-width:900px){body{padding-bottom:calc(96px + env(safe-area-inset-bottom))}.qp-pagedock{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(max(0.5rem, env(safe-area-inset-bottom)));z-index:999;width:min(660px,calc(100vw - 16px - env(safe-area-inset-left) - env(safe-area-inset-right)));display:flex;gap:2px;padding:6px max(6px,env(safe-area-inset-right)) max(6px,env(safe-area-inset-bottom)) max(6px,env(safe-area-inset-left));border-radius:999px;background:rgba(9,13,24,.92);backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);border:1px solid rgba(125,160,255,.28);box-shadow:0 18px 44px rgba(0,0,0,.5);font:600 12px/1 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif}.qp-pagedock a{flex:1 1 0;min-width:0;min-height:44px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;padding:8px 2px;border-radius:999px;color:#c7d2fe;text-decoration:none;white-space:nowrap}.qp-pagedock a:hover{background:rgba(125,160,255,.16);color:#fff;text-decoration:none}.qp-pagedock .ic{font-size:16px;line-height:1}.qp-pagedock .lbl{font-size:10.5px}}

${MOBILE_CSS}`;
function H(csp, cc) {
return {"content-type": "text/html; charset=utf-8", "cache-control": cc || "public, max-age=300, stale-while-revalidate=86400, stale-if-error=86400", "referrer-policy": "no-referrer", "x-content-type-options": "nosniff", "x-frame-options": "DENY", "content-security-policy": csp, "strict-transport-security": "max-age=31536000; includeSubDomains", "permissions-policy": "camera=(), microphone=(), geolocation=(), payment=(self \"https://buy.stripe.com\")", "cross-origin-opener-policy": "same-origin", "x-permitted-cross-domain-policies": "none"};
}
const stackPanel = `<details class="card"><summary>Stacks · Create together</summary>
<p>Each change keeps the original creator and contributor credits. Only invited people who accept can contribute.</p>
<label for="stackTitle">New stack title</label><input id="stackTitle" maxlength="160">
<button class="btn" id="newStack">Create free stack</button>
<label for="stackKey">Stack ID</label><input id="stackKey">
<button class="btn" id="openStack">Open history</button>
<div id="stackHistory"></div>
<label for="stackInvite">Invite a creator by username</label><input id="stackInvite">
<button class="btn" id="inviteStack">Invite</button><button class="btn" id="acceptStack">Accept invitation</button>
<label for="stackText">Your version</label><textarea id="stackText" maxlength="2000"></textarea>
<label><input type="checkbox" id="stackCredit"> I agree to share this version with my credit.</label>
<button class="btn" id="reviseStack">Add version</button><p id="stackStatus" role="status"></p></details>`;
const accountPanel = `<details><summary>Export or delete account</summary>
<a href="https://api.quickprompt.solutions/api/me/export">Download creator data</a>
<p>Deleting removes your account, posts and messages. This cannot be undone. Financial and safety records may require separate review.</p>
<label for="deletePassword">Current password</label><input type="password" id="deletePassword" autocomplete="current-password">
<label for="deleteCode">Authenticator code if enabled</label><input id="deleteCode" inputmode="numeric">
<label for="confirmation">Type DELETE to confirm</label><input id="confirmation">
<button id="deleteMe" class="btn">Delete account</button><p id="deleteResult" role="status"></p></details>`;
const socialControls = `(function(){
  const el=id=>document.getElementById(id);
  let current="", parent=0;
  const key=()=>el("stackKey").value.trim();
  const endpoint=()=>"/api/creations/"+encodeURIComponent(key());
  const status=message=>el("stackStatus").textContent=message;
  const command=async(path,body)=>{
    const r=await api(path,body?{method:"POST",body}:{});
    if(r.status>=400) throw Error(r.data.error||"Please try again");
    return r.data;
  };
  async function historyView(){
    const id=key();
    if(!id) throw Error("Enter a stack ID.");
    const data=await command(endpoint()+"/versions");
    if(key()!==id)return;
    current=id;
    parent=data.versions[0]?.version||1;
    el("stackHistory").replaceChildren();
    for(const text of [data.origin.title+" · Original by "+data.origin.creator_id+" · "+(data.origin.description||""),
        ...data.versions.map(v=>"v"+v.version+" · "+(v.unavailable?"Unavailable":v.credited_to+" · "+v.body))]){
      const p=document.createElement("p");p.textContent=text;p.style.overflowWrap="anywhere";el("stackHistory").append(p);
    }
  }
  const on=(id,fn)=>el(id).onclick=async()=>{try{status("");await fn();}catch(e){status(e.message)}};
  on("newStack",async()=>{
    const title=el("stackTitle").value.trim();
    if(!title)throw Error("Add a title first.");
    const data=await command("/api/creations",{kind:"stack",title});
    el("stackKey").value=data.creation.id;await historyView();
  });
  on("openStack",historyView);
  on("inviteStack",async()=>{
    const handle=el("stackInvite").value.trim().replace(/^@/,"");
    if(!/^[a-z0-9_]{3,30}$/i.test(handle))throw Error("Enter a username.");
    const {user}=await command("/api/users/"+handle);
    await command(endpoint()+"/collaborators",{user_id:user.id});
    status("Share the stack ID with your invited collaborator.");
  });
  on("acceptStack",async()=>{await command(endpoint()+"/collaborators/accept",{});await historyView();status("Invitation accepted.");});
  on("reviseStack",async()=>{
    if(!current||current!==key())throw Error("Open the history first.");
    await command(endpoint()+"/versions",{parent,text:el("stackText").value,consent:el("stackCredit").checked});
    el("stackText").value="";el("stackCredit").checked=false;await historyView();
  });
  el("deleteMe").onclick=async()=>{
    if(el("confirmation").value!=="DELETE"||!confirm("Permanently delete your account?"))return;
    try{await command("/api/auth/delete-account",{password:el("deletePassword").value,totp_code:el("deleteCode").value,confirm:"DELETE"});location.replace("/");}
    catch(e){el("deleteResult").textContent=e.message;}
    finally{el("deletePassword").value="";el("deleteCode").value="";}
  };
})();`;

const socialNav = `<header class="topnav"><div class="in"><a class="brand" href="/"><span class="mark">QP</span>QuickPrompt</a>
<nav aria-label="Primary"><a href="/">Home</a><a href="/explore">Explore</a><a href="/communities">Communities</a><a href="/creators">Creators</a><a class="btn" href="/join">Join</a></nav></div></header>`;
const socialFoot = `<footer><p>Together we will make it all make sense.</p>
<a href="/policies/privacy">Privacy</a> · <a href="/policies/community">Safety</a> · <a href="/policies/payments">Creator earnings</a> · <a href="/business">Business</a></footer>`;
async function socialFront(path) {
  const groups=path==="/communities", people=path==="/creators", home=path==="/";
  const title=home?"Your feed. Your rules. Your creativity.":groups?"Communities":people?"Creators":"Explore";
  const {status,data}=await atlasJson(groups?"/api/public/groups":"/api/public/trending");
  const rows=groups?data?.groups:data?.posts;
  const cards=[], authors=new Set();
  if (status===200 && Array.isArray(rows)) for(const row of rows) {
    if (!row?.id) continue;
    if(groups) {
      cards.push(`<article class="card"><h2>${escHtml(row.name)}</h2><p>${escHtml(row.description)}</p><a href="/social#/groups">Browse groups</a></article>`);
    } else {
      const handle=row.author?.username;
      const name=escHtml(row.author?.display_name || handle || "Creator");
      const profile=handle?`<a href="/u/${encodeURIComponent(handle)}">${name}</a>`:name;
      if(people && (!handle || authors.has(handle))) continue;
      authors.add(handle);
      cards.push(`<article class="card"><h2>${profile}</h2><p style="overflow-wrap:anywhere">${escHtml(String(row.body??"").slice(0,280))}</p><a href="/p/${encodeURIComponent(row.id)}">Open post →</a></article>`);
    }
    if(cards.length===9) break;
  }
  const empty=status===200 && Array.isArray(rows)?"Nothing public to show here yet. Join to share your first idea.":"Public content is temporarily unavailable. Please try again later.";
  return page({social:true,dock:false,title:title+" | QuickPrompt",desc:"Follow people, share ideas and create together on QuickPrompt.",
    body:`<h1>${title}</h1>${home?`<p class="lead">Follow people you care about, share what you make and choose how your feed works.</p>
    <p><a class="btn" href="/social#join">Join free</a> <a class="btn alt" href="/social#signin">Sign in</a></p><h2>From the community</h2>`:""}
    <div class="grid">${cards.join("")||"<p>"+empty+"</p>"}</div>`});
}

function page({ social=false, title, body, status = 200, robots = "index,follow", dock = true, desc = "QuickPrompt Solutions — create, govern, and sell with credit staying with the origin. No conceptual laundering. No credit hijacking. No IP theft.", script = false }) {
const NAV = `<header class="topnav"><div class="in"><a class="brand" href="/"><span class="mark">QP</span>QuickPrompt <em>Solutions</em></a><nav aria-label="Primary"><a href="/audits">Audits</a><a href="/plans">Plans</a><a href="/api-pricing">API</a><a href="/assistant">Assistant</a><a href="/social">Social</a><a href="/discover">Discover</a><a href="/provenance">Provenance</a><a href="/bots">Bots</a><a href="/graph">Graph</a><a href="/truth-prompt">Truth Prompt</a><a href="/investors">Investors</a><a class="cta" href="/verify">Free self-check</a></nav></div></header>`;
const PAGEDOCK = dock ? `<nav class="qp-pagedock" aria-label="QuickPrompt"><a href="/"><span class="ic" aria-hidden="true">&#8962;</span><span class="lbl">Home</span></a><a href="/social"><span class="ic" aria-hidden="true">&#9673;</span><span class="lbl">Social</span></a><a href="/join"><span class="ic" aria-hidden="true">&#43;</span><span class="lbl">Join</span></a><a href="/plans"><span class="ic" aria-hidden="true">&#9733;</span><span class="lbl">Plans</span></a><a href="/verify"><span class="ic" aria-hidden="true">&#10003;</span><span class="lbl">Verify</span></a><a href="/assistant"><span class="ic" aria-hidden="true">&#10022;</span><span class="lbl">Assistant</span></a></nav>` : "";
const FOOT = `<footer><div class="cols"><div><a class="brand" href="/"><span class="mark">QP</span>QuickPrompt <em>Solutions</em></a><p class="guarantee">No conceptual laundering. No credit hijacking. No IP theft.</p><p>Your work stays yours, credited to you — always. Creators keep ownership and control; the published creator share is 100% of direct creator sales; the automatic Connect split is not yet operational, so creators are paid through their own payout arrangements today. Outside scaling gives this platform and its workers more power: more governance power, never a slower platform.</p></div></div><nav aria-label="Footer"><a href="/">Home</a><a href="/assistant">Assistant</a><a href="/social">Social</a><a href="/plans">Plans</a><a href="/audits">Audits</a><a href="/api-pricing">API</a><a href="/revenue">Revenue lanes</a><a href="/provenance">Provenance</a><a href="/architecture">Architecture</a><a href="/verify">Verify</a><a href="/investors">Investors</a><a href="/bots">Bots</a><a href="/landscape">Landscape</a><a href="/archive">Archive</a><a href="/governance">Governance</a><a href="/truth-prompt">Truth Prompt</a><a href="/podcasts">Podcasts</a><a href="/showcase">Showcase</a><a href="/join">Join</a><a href="/policies">Policies</a><a href="/policies/truthful-execution">Truthful Execution</a><a href="/policies/platform-use">Platform Use</a><a href="/policies/privacy">Privacy</a><a href="/policies/refunds">Refunds</a><a href="/policies/copyright">Copyright</a><a href="/policies/corporate">Corporate</a></nav><p>&copy; 2026 QuickPrompt Solutions. All rights reserved. QuickPrompt Solutions (the &ldquo;Company&rdquo;) is the operator of this platform. &middot; Swervin&rsquo; Curvin&reg; is a registered mark. QuickPrompt Solutions&trade;, CRA Protocol&trade;, CPC&trade; and SAEL&trade; are common-law/pending marks.</p></footer>`;
const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#070b14"><meta name="robots" content="${robots}"><meta name="description" content="${e(desc)}"><meta property="og:title" content="${e(title)}"><meta property="og:description" content="${e(desc)}"><meta property="og:type" content="website"><meta property="og:site_name" content="QuickPrompt Solutions"><meta property="og:url" content="https://quickprompt.solutions__QP_PATH__"><link rel="canonical" href="https://quickprompt.solutions__QP_PATH__"><meta property="og:image" content="https://quickprompt.solutions/media/omniguard-cover.png"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${e(title)}"><meta name="twitter:description" content="${e(desc)}"><meta name="twitter:image" content="https://quickprompt.solutions/media/omniguard-cover.png"><meta name="referrer" content="no-referrer"><link rel="manifest" href="/manifest.json"><link rel="icon" type="image/png" href="/icons/icon-192.png"><link rel="icon" type="image/webp" href="/media/omniguard-cover.webp"><link rel="apple-touch-icon" href="/apple-touch-icon.png"><title>${e(title)}</title><style>${STYLE}</style></head><body><a class="skip" href="#main">Skip to content</a>${social?socialNav:NAV}<main id="main">${body}</main>${social?socialFoot:FOOT}${PAGEDOCK}</body></html>`;
return new Response(html, {status, headers: H(script ? PAGE_SCRIPT_CSP : STRICT_CSP, status === 200 && robots === "index,follow" ? undefined : "no-store")});
}
function landingUnavailable() {
return page({title: "QuickPrompt Solutions", status: 500, robots: "noindex,nofollow", desc: "QuickPrompt Solutions — governance infrastructure. Creators keep ownership and control.", body: `<p class="tag">QuickPrompt Solutions</p><h1>Governance infrastructure. Creators keep control.</h1><p class="lead">This page is briefly unavailable. Power escalation means more governance power applied — more verification, audit, and human authority — never a slower platform. Your work stays yours, credited to you. No conceptual laundering. No credit hijacking. No IP theft.</p><p><a class="btn" href="/verify">Free self-check</a> <a class="btn" href="/plans">Plans</a> <a class="btn" href="/governance">Governance</a></p>`});
}
async function landing(path, env) {
const raw = await landingHtml(env);
if (raw == null) return page({title: "QuickPrompt Solutions", status: 500, robots: "noindex,nofollow", desc: "Paid governance infrastructure: free self-check, $999 CRA Audit credited toward a license, plans, and metered governed API runs. Creators keep ownership and control.", body: `<p class="tag">QuickPrompt Solutions</p><h1>Governance infrastructure. Creators keep control.</h1><p class="lead">This page is briefly unavailable. The paid lanes are open: start with the free self-check, book the $999 CRA Audit (credited toward a license), or run metered governed executions through plans and the API. Your work stays yours, credited to you &mdash; the published creator share is 100% of direct creator sales (automatic split not yet operational; creators use their own payout links today). No conceptual laundering. No credit hijacking. No IP theft.</p><p><a class="btn" href="/verify">Free self-check</a> <a class="btn" href="/audits">Book the $999 audit</a> <a class="btn alt" href="/plans">Plans</a> <a class="btn alt" href="/api-pricing">API pricing</a></p>`});
try {
const html = injectMeta(raw, path);
return new Response(html, {status: 200, headers: H(LANDING_CSP)});
} catch { return landingUnavailable(); }
}
const SITEMAP = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
<url><loc>https://quickprompt.solutions/</loc><lastmod>2026-12-13</lastmod></url>
<url><loc>https://quickprompt.solutions/studio</loc><lastmod>2026-12-13</lastmod></url>
<url><loc>https://quickprompt.solutions/mesh</loc><lastmod>2026-12-13</lastmod></url>
<url><loc>https://quickprompt.solutions/stack</loc><lastmod>2026-12-13</lastmod></url>
<url><loc>https://quickprompt.solutions/engine</loc><lastmod>2026-12-13</lastmod></url>
<url><loc>https://quickprompt.solutions/governance</loc><lastmod>2026-12-13</lastmod></url>
<url><loc>https://quickprompt.solutions/about</loc><lastmod>2026-12-13</lastmod></url>
<url><loc>https://quickprompt.solutions/podcasts</loc><lastmod>2026-12-13</lastmod></url>
<url><loc>https://quickprompt.solutions/showcase</loc><lastmod>2026-12-13</lastmod></url>
<url><loc>https://quickprompt.solutions/archive</loc><lastmod>2026-12-13</lastmod></url>
<url><loc>https://quickprompt.solutions/graph</loc><lastmod>2026-12-13</lastmod></url>
<url><loc>https://quickprompt.solutions/truth-prompt</loc><lastmod>2026-12-13</lastmod></url>
<url><loc>https://quickprompt.solutions/bots</loc><lastmod>2026-12-13</lastmod></url>
<url><loc>https://quickprompt.solutions/landscape</loc><lastmod>2026-12-13</lastmod></url>
<url><loc>https://quickprompt.solutions/plans</loc><lastmod>2026-12-13</lastmod></url>
<url><loc>https://quickprompt.solutions/audits</loc><lastmod>2026-12-13</lastmod></url>
<url><loc>https://quickprompt.solutions/api-pricing</loc><lastmod>2026-12-13</lastmod></url>
<url><loc>https://quickprompt.solutions/revenue</loc><lastmod>2026-12-13</lastmod></url>
<url><loc>https://quickprompt.solutions/assistant</loc><lastmod>2026-12-13</lastmod></url>
<url><loc>https://quickprompt.solutions/social</loc><lastmod>2026-12-13</lastmod></url>
<url><loc>https://quickprompt.solutions/discover</loc><lastmod>2026-12-13</lastmod></url>
<url><loc>https://quickprompt.solutions/verify</loc><lastmod>2026-12-13</lastmod></url>
<url><loc>https://quickprompt.solutions/provenance</loc><lastmod>2026-12-13</lastmod></url>
<url><loc>https://quickprompt.solutions/investors</loc><lastmod>2026-12-13</lastmod></url>
<url><loc>https://quickprompt.solutions/join</loc><lastmod>2026-12-13</lastmod></url>
<url><loc>https://quickprompt.solutions/policies</loc><lastmod>2026-12-13</lastmod></url>
<url><loc>https://quickprompt.solutions/policies/truthful-execution</loc><lastmod>2026-12-13</lastmod></url>
<url><loc>https://quickprompt.solutions/policies/platform-use</loc><lastmod>2026-12-13</lastmod></url>
<url><loc>https://quickprompt.solutions/policies/privacy</loc><lastmod>2026-12-13</lastmod></url>
<url><loc>https://quickprompt.solutions/policies/refunds</loc><lastmod>2026-12-13</lastmod></url>
<url><loc>https://quickprompt.solutions/policies/copyright</loc><lastmod>2026-12-13</lastmod></url>
<url><loc>https://quickprompt.solutions/policies/creator-ownership</loc><lastmod>2026-12-13</lastmod></url>
<url><loc>https://quickprompt.solutions/policies/community</loc><lastmod>2026-12-13</lastmod></url>
<url><loc>https://quickprompt.solutions/policies/payments</loc><lastmod>2026-12-13</lastmod></url>
<url><loc>https://quickprompt.solutions/policies/corporate</loc><lastmod>2026-12-13</lastmod></url>
<url><loc>https://quickprompt.solutions/schemas</loc><lastmod>2026-12-13</lastmod></url>
<url><loc>https://quickprompt.solutions/technology</loc><lastmod>2026-12-13</lastmod></url>
<url><loc>https://quickprompt.solutions/architecture</loc><lastmod>2026-12-13</lastmod></url>
</urlset>`;
const ROBOTS = `User-agent: *
Allow: /
Disallow: /checkout/
Sitemap: https://quickprompt.solutions/sitemap.xml
`;
const MANIFEST = {"name":"QuickPrompt Solutions","short_name":"QuickPrompt","description":"The humanity-run AI platform: run your stack, seal your ideas, share them credited to you.","start_url":"/","display":"standalone","background_color":"#0b0f17","theme_color":"#0b0f17","icons":[{"src":"/icons/icon-192.png","sizes":"192x192","type":"image/png"},{"src":"/icons/icon-512.png","sizes":"512x512","type":"image/png","purpose":"any"},{"src":"/icons/icon-maskable-512.png","sizes":"512x512","type":"image/png","purpose":"maskable"}],"scope":"/","id":"/","categories":["productivity","social"],"lang":"en"};
const APPLE_APP_SITE_ASSOCIATION = "{\n  \"applinks\": {\n    \"apps\": [],\n    \"details\": [\n      {\n        \"appID\": \"TEAMID.solutions.quickprompt.app\",\n        \"paths\": [\n          \"NOT /api/*\",\n          \"NOT /.well-known/*\",\n          \"/*\"\n        ]\n      }\n    ]\n  }\n}"; // TODO(owner): replace TEAMID with Apple Developer Team ID
const ASSETLINKS_JSON = "[\n  {\n    \"relation\": [\n      \"delegate_permission/common.handle_all_urls\"\n    ],\n    \"target\": {\n      \"namespace\": \"android_app\",\n      \"package_name\": \"solutions.quickprompt.app\",\n      \"sha256_cert_fingerprints\": [\n        \"REPLACE_WITH_RELEASE_SHA256_FINGERPRINT\"\n      ]\n    }\n  }\n]"; // TODO(owner): replace SHA-256 fingerprint placeholder
const SECURITY_TXT = "Contact: mailto:info@quickprompt.solutions\nExpires: 2027-12-13T00:00:00.000Z\nPreferred-Languages: en\nCanonical: https://quickprompt.solutions/.well-known/security.txt\nPolicy: https://quickprompt.solutions/governance\n";
const OK = new Set(["success", "succeeded", "complete", "completed", "approved", "ok", "paid"]);
const CANCEL = new Set(["cancel", "canceled", "cancelled"]);
const FAIL = new Set(["error", "failed", "failure", "declined", "denied"]);
function genericStatus(url) {
const raw = (url.searchParams.get("status") || url.searchParams.get("result") || "").toLowerCase().slice(0, 32);
if (OK.has(raw)) return "ok";
if (CANCEL.has(raw)) return "cancel";
if (FAIL.has(raw)) return "fail";
return "unknown";
}
function callback(url, sandbox) {
const s = genericStatus(url);
const copy = {
ok: ["Thank you", "The checkout provider reported completion. Payment itself is verified by the provider receipt and processor record &mdash; keep your Stripe receipt as the payment record. You can close this page."],
cancel: ["Checkout canceled", "Checkout was canceled or not completed. No completed payment is claimed from this page; if a charge appears on your statement, contact us with the receipt. You can close this page or start again."],
fail: ["Checkout did not complete", "Something went wrong during checkout. No details are shown on this page. Please try again."],
unknown: ["Returning from checkout\u2026", "Status unknown from this page alone: payment is verified only by the provider receipt and processor record. If this page does not update, you can safely close it and check your receipt."],
}[s];
const note = sandbox ? `<p style="margin-top:12px;font-size:.9rem;color:var(--muted)">Test environment &mdash; simulated checkout. No real payment was taken or settled.</p>` : "";
const next = s === "ok"
? `<p style="margin-top:16px">Next step: email <a href="mailto:info@quickprompt.solutions">info@quickprompt.solutions</a> with what you run &mdash; agents, bots, stacks, platforms &mdash; so your audit, plan, or API lane is scoped to your systems. Your work stays yours, credited to you.</p><p><a class="btn" href="/verify">Free self-check</a> <a class="btn alt" href="/plans">Plans</a> <a class="btn alt" href="/assistant">Assistant</a></p>`
: `<p style="margin-top:16px"><a class="btn" href="/audits">Book the $999 audit</a> <a class="btn alt" href="/plans">Plans &amp; API</a> <a class="btn alt" href="/verify">Free self-check</a></p>`;
return page({title: copy[0] + " \u2013 QuickPrompt Solutions", robots: "noindex,nofollow", body: `<div class="card"><h2><span class="dot"></span>${copy[0]}</h2><p>${copy[1]}</p>${note}${next}</div>`});
}
const ARCHIVE_BODY = `
<p class="tag">Research Archive</p>
<h1>Years of research, organized as one working system.</h1>
<p class="lead">QuickPrompt Solutions is built on a long-running archive of writing, structured content, media, and governance research &mdash; blended into one platform where creators run their own stacks and keep credit for what they make. No conceptual laundering. No credit hijacking. No IP theft.</p>
<div class="grid">
<div class="card"><span class="tag">Published Archive</span><h2>386 published entries</h2><p>The public writing archive behind the platform, including the December 30, 2025 priority publication for the CRA core equations.</p><ul><li><a href="https://swervincurvin.blogspot.com/">Read the blog archive</a></li><li><a href="/governance">CRA Protocol governance</a></li></ul></div>
<div class="card"><span class="tag">Structured Content</span><h2>Content as data, credited as authored</h2><p>A structured content model for pages, social cards, and media references &mdash; so every piece carries its title, description, and attribution with it, wherever it travels.</p><ul><li><a href="/stack">Seal your stack</a></li><li><a href="/studio">Prompt Studio</a></li></ul></div>
<div class="card"><span class="tag">Media Pipeline</span><h2>Ingestion for every format</h2><p>Documents, images, audio, code, and data files flow through one ingestion pipeline &mdash; inventoried, deduplicated, and mapped to the page or product they belong to.</p><ul><li><a href="/podcasts">Podcasts</a></li><li><a href="/showcase">Live showcase</a></li></ul></div>
<div class="card"><span class="tag">Brand &amp; IP</span><h2>Marks and notices, carried with the work</h2><p>Swervin&rsquo; Curvin&reg; is a registered mark. QuickPrompt Solutions&trade;, CRA Protocol&trade; (Containment Reflexion Audit&trade;), Sovereign Containment Logic&trade;, Truth Prompt&trade;, CPC&trade;, and SAEL&trade; are common-law / pending marks. Authorship credit travels with every sealed creation.</p><ul><li><a href="/about">About the platform</a></li></ul></div>
<div class="card"><span class="tag">Governance Doctrine</span><h2>Capability is not proof. Audit is.</h2><p>Containment Reflexion Audit (CRA), Sovereign Authorship Enforced License (SAEL), and Coin Possession Cascade (CPC) govern every intelligence on the platform from the inside &mdash; understood, constrained, directed, traced.</p><ul><li><a href="/governance">Read the doctrine</a></li><li><a href="/mesh">Agent Mesh</a></li><li><a href="/bots">Governed Bots</a></li><li><a href="/landscape">Landscape Governance</a></li></ul></div>
<div class="card"><span class="tag">Creator Platform</span><h2>Your work stays yours</h2><p>Run your stack, chatbot, or agent without losing your ideas. Creations are sealed, credited to their author, and shared under the creator&rsquo;s own conditions.</p><ul><li><a href="/plans">Plans &amp; licensing</a></li><li><a href="/audits">CRA audits</a></li><li><a href="/plans">Creator tiers</a></li><li><a href="/">Start on the platform</a></li></ul></div>
</div>
<p style="color:var(--muted);font-size:.92rem">This archive page publishes capability labels and public links only. Private research material, credentials, and personal records are never published on this site.</p>`;

const GRAPH_BODY = `
<p class="tag">Graph Engineering</p>
<h1>One human. Hundreds of governed agents. One graph.</h1>
<p class="lead">A single agent is a tool. Dozens of agents are a team. A graph is how one person directs hundreds of agent slots without losing control &mdash; every node deny-by-default, every edge declared, every execution metered and hash-chain audited, and a self-improving loop that proposes while a human approves. Outside technology scaling gives this platform and its workers more power: more governance power, never a slower platform.</p>
<div class="grid">
<div class="card"><span class="tag">Layer 1</span><h2>Harness</h2><p>One governed agent: permission grant, daily budget, Containment Reflexion Audit&trade; (CRA Protocol) checks, metered execution at the published governed-run price.</p></div>
<div class="card"><span class="tag">Layer 2</span><h2>Loops</h2><p>Observe &rarr; fan-out &rarr; verify &rarr; propose &rarr; human approves &rarr; re-measure. Capped at 3 iterations per run. No runaway loops.</p></div>
<div class="card"><span class="tag">Layer 3</span><h2>Graphs</h2><p>Declared nodes and edges. Four live graphs &mdash; Platform Health, Attribution Audit, Landscape Defense, Full Sweep &mdash; each ending in a verifier fan-in and a human-approval gate.</p></div>
<div class="card"><span class="tag">Layer 4</span><h2>Hundreds of agents</h2><p>Work items shard across up to 256 governed agent slots per run, executed 16 at a time in parallel. Fan-out beyond your daily budget escalates governance power &mdash; it never slows the platform.</p></div>
<div class="card"><span class="tag">Layer 5</span><h2>Self-improving</h2><p>Every run scores itself and files improvement proposals from verified evidence. A human approves or rejects each one. The system never self-modifies code, permissions, money, or policy.</p></div>
<div class="card"><span class="tag">Gate</span><h2>Credit = origin, or it does not run</h2><p>Coin Possession Cascade (CPC): credit that does not equal origin is D=1, S=0.5, and the graph is refused before a single node executes. Creators keep ownership and control; the platform is paid for infrastructure, audit rails, and metered executions.</p></div>
</div>
<div class="card"><h2>Live graph status</h2><p id="graph-status">Loading live counts from Atlas&hellip;</p>
<p><a class="btn" href="/api-pricing">Metered API pricing</a> <a class="btn" href="/bots">The eight governed bots</a> <a class="btn" href="/audits">$999 CRA Audit</a></p></div>
<script>
fetch("https://api.quickprompt.solutions/api/graph/status").then(function(r){return r.json();}).then(function(d){
var c=d.counts||{};var el=document.getElementById("graph-status");
el.textContent="Graphs live: "+(d.graphs||[]).length+" · Governed bots: "+d.governed_bots+" · Max fan-out: "+d.limits.max_fanout+" slots · Graph runs: "+c.graph_runs+" · Node executions: "+c.node_executions+" · Improvement proposals pending human approval: "+c.improvements_pending_human+" · Approved: "+c.improvements_approved+". Self-improving: proposals only, a human approves.";
}).catch(function(){document.getElementById("graph-status").textContent="Live status unavailable right now; the graph catalog is at the Atlas API /api/graph.";});
</script>
`;
const TRUTH_PROMPT_BODY = `
<p class="tag">Truth Prompt&trade; &middot; QPS-TRUTH-001</p>
<h1>Score the evidence. Not the claim.</h1>
<p class="lead">Truth Prompt&trade; scorecards grade the evidence behind a claim under the <a href="/policies/truthful-execution">Truthful Representation and Verified Execution Standard (QPS-TRUTH-001)</a>: claimed success requires verified evidence, and insufficient evidence is <strong>UNKNOWN</strong> &mdash; never a reassuring message. Forensic prompts are the audit questions that find false success, simulated payments, stale state, and self-authorized agents before your customers, creators, or investors do.</p>
<div class="card"><h2>Run a Truth Prompt scorecard</h2>
<p>Structured evidence in, graded scorecard out. Your claim text is hashed, never stored. A score grades the evidence you supply &mdash; it does not prove authorship, ownership, payment, or success.</p>
<label>Subject<br><input id="tp-subject" maxlength="160" placeholder="e.g. Deploy pipeline / payment flow / agent claim" style="width:100%;min-height:44px"></label>
<label>Claim<br><textarea id="tp-claim" rows="3" maxlength="2000" placeholder="The exact claim being made, e.g. &quot;Payment succeeded and funds settled&quot;" style="width:100%"></textarea></label>
<label>Mode <select id="tp-mode" style="min-height:44px"><option value="production">Production</option><option value="test">Test / simulated</option></select></label>
<label>Claimed status <select id="tp-status" style="min-height:44px"><option>SUCCEEDED</option><option>VERIFIED</option><option>PENDING</option><option>RUNNING</option><option>REQUESTED</option><option>SIMULATED</option><option>FAILED</option><option>UNKNOWN</option></select></label>
<fieldset><legend>Evidence you can actually produce</legend>
<label><input type="checkbox" id="tp-status_matches_state"> Displayed status matches the actual state</label><br>
<label><input type="checkbox" id="tp-evidence_record"> Evidence record exists (operation, initiator, timestamp)</label><br>
<label><input type="checkbox" id="tp-execution_id"> Execution identifier recorded</label><br>
<label><input type="checkbox" id="tp-integrity_hash"> Evidence integrity hash recorded</label><br>
<label><input type="checkbox" id="tp-independent_verification"> Independent verification (not the executor itself)</label><br>
<label><input type="checkbox" id="tp-verification_valid"> That verification returned valid === true</label><br>
<label><input type="checkbox" id="tp-authorization_recorded"> Human/owner authorization recorded before execution</label><br>
<label><input type="checkbox" id="tp-mode_labeled"> Test vs production mode labeled</label><br>
<label><input type="checkbox" id="tp-production_evidence"> Evidence is from production, not simulation</label><br>
<label><input type="checkbox" id="tp-settlement_applicable"> Money/settlement is part of this claim</label><br>
<label><input type="checkbox" id="tp-settlement_from_processor"> Settlement state comes from the processor record</label><br>
<label>Settlement state <select id="tp-settlement_status" style="min-height:44px"><option value="unknown">unknown</option><option value="pending">pending</option><option value="failed">failed</option><option value="disputed">disputed</option><option value="settled">settled</option><option value="not_applicable">not applicable</option></select></label><br>
<label><input type="checkbox" id="tp-attribution_applicable"> Authorship/attribution is part of this claim</label><br>
<label><input type="checkbox" id="tp-credit_equals_origin"> Credit equals origin (Coin Possession Cascade, D=0)</label><br>
<label><input type="checkbox" id="tp-authorship_evidence_beyond_hash"> Authorship evidence beyond a bare hash</label><br>
<label><input type="checkbox" id="tp-discrepancies_disclosed"> Failures, partial results, and discrepancies disclosed</label>
</fieldset>
<p><button class="btn" id="tp-run" type="button" style="min-height:44px">Score this claim</button></p>
<div id="tp-result" role="status" aria-live="polite"></div></div>
<div class="card"><h2>Forensic prompt library</h2>
<p>Twelve deterministic audit prompts. Copy one into your own review, or run the full Containment Reflexion Audit&trade; (CRA Protocol) when the stakes are real.</p>
<div id="tp-prompts">Loading forensic prompts from Atlas&hellip;</div>
<p><a class="btn" href="/audits">$999 CRA Audit</a> <a class="btn alt" href="/verify">Free self-check</a> <a class="btn alt" href="/policies/truthful-execution">QPS-TRUTH-001</a></p></div>
<script>
var TP_API="https://api.quickprompt.solutions";
function tpEsc(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});}
fetch(TP_API+"/api/truth-prompt").then(function(r){return r.json();}).then(function(d){
var el=document.getElementById("tp-prompts");
el.innerHTML=(d.forensic_prompts||[]).map(function(p){
return '<div class="card"><span class="tag">'+tpEsc(p.category)+'</span><h3>'+tpEsc(p.title)+'</h3><p>'+tpEsc(p.prompt)+'</p><p><strong>Evidence required:</strong> '+tpEsc((p.evidence_required||[]).join("; "))+'</p><p><strong>Fails when:</strong> '+tpEsc((p.fail_conditions||[]).join("; "))+'</p><p><code>'+tpEsc(p.id)+'</code> &middot; '+tpEsc((p.clauses||[]).join(", "))+'</p></div>';
}).join("");
}).catch(function(){document.getElementById("tp-prompts").textContent="Forensic prompt library unavailable right now; the catalog is at the Atlas API /api/truth-prompt.";});
document.getElementById("tp-run").addEventListener("click",function(){
var ids=["status_matches_state","evidence_record","execution_id","integrity_hash","independent_verification","verification_valid","authorization_recorded","mode_labeled","production_evidence","settlement_applicable","settlement_from_processor","attribution_applicable","credit_equals_origin","authorship_evidence_beyond_hash","discrepancies_disclosed"];
var ev={};ids.forEach(function(id){ev[id]=document.getElementById("tp-"+id).checked;});
ev.settlement_status=document.getElementById("tp-settlement_status").value;
var out=document.getElementById("tp-result");out.textContent="Scoring evidence...";
fetch(TP_API+"/api/truth-prompt/scorecard",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({subject:document.getElementById("tp-subject").value,claim:document.getElementById("tp-claim").value,mode:document.getElementById("tp-mode").value,claimed_status:document.getElementById("tp-status").value,evidence:ev})})
.then(function(r){return r.json();}).then(function(d){
if(!d.scorecard){out.textContent=d.error||"Scorecard failed closed.";return;}
var c=d.scorecard;
out.innerHTML="<h3>Score "+c.score+"/100 ("+tpEsc(c.grade)+") &middot; Permitted representation: "+tpEsc(c.verdict)+"</h3>"+
"<ul>"+c.dimensions.map(function(x){return "<li>"+(x.passed?"PASS":"FAIL")+" &middot; "+tpEsc(x.label)+" ("+x.points+"/"+x.weight+")</li>";}).join("")+"</ul>"+
(c.findings.length?"<p><strong>Findings:</strong></p><ul>"+c.findings.map(function(f){return "<li>"+tpEsc(f)+"</li>";}).join("")+"</ul>":"")+
"<p>Recommended forensic prompts: "+tpEsc(c.recommended_forensic_prompts.join(", "))+"</p>"+
"<p>Scorecard SHA-256: <code>"+tpEsc(c.scorecard_sha256)+"</code><br>"+tpEsc(c.note)+"</p>";
}).catch(function(){out.textContent="Scorecard unavailable right now; no result is claimed. Insufficient evidence is UNKNOWN.";});
});
</script>
`;
const BOTS_BODY = `
<p class="tag">Governed Bots</p>
<h1>Agents govern the models. Humans govern the agents.</h1>
<p class="lead">Eight deterministic worker bots run the platform&rsquo;s governance and audit lanes. Every bot is deny-by-default: no permission grant, no run. Every run is written to a hash-chained audit ledger &mdash; an internal audit record, not bank settlement. Bots never move money, never publish, and never store the content they inspect. As outside technology scales and grows, it gives the platform and these workers more power &mdash; more models to govern, more landscape to sense, more capability to direct under human authority.</p>
<div class="grid">
<div class="card"><span class="tag">Guardian</span><h2>Guardian Bot</h2><p>Verifies the audit hash chain end to end and flags open reports and denial spikes.</p></div>
<div class="card"><span class="tag">Audit</span><h2>Auditor Bot</h2><p>Reports the audit-ledger head, entry totals, and an action histogram &mdash; labels and counts only, never details.</p></div>
<div class="card"><span class="tag">Attribution</span><h2>Attribution Bot</h2><p>Seals content by SHA-256 and applies the Coin Possession Cascade (CPC) gate: credit must equal origin, D=0, S=1. Content itself is never stored.</p></div>
<div class="card"><span class="tag">Power</span><h2>Power Governor Bot</h2><p>Watches daily governed executions and denials and recommends normal, power escalation, or stop-and-review. Power escalation means more governance power applied &mdash; more verification, audit, and human authority. It never means the platform slows down.</p></div>
<div class="card"><span class="tag">Landscape</span><h2>Landscape Sensor Bot</h2><p>Senses the entire landscape: internal platform, registered external agents, bots, proxies and proxy metrics, signals, quarantine, and the power-escalation posture.</p></div>
<div class="card"><span class="tag">Proxy Metrics</span><h2>Proxy Metric Auditor Bot</h2><p>Audits claimed versus observed proxy metrics and flags inflation by deterministic ratio. Nothing inspected is stored.</p></div>
<div class="card"><span class="tag">Sentinel</span><h2>External Agent Sentinel Bot</h2><p>Classifies outside agents, bots, and proxies: Coin Possession Cascade (CPC) origin/credit, impersonation signals, risk score, and a register / quarantine / human-review recommendation.</p></div>
<div class="card"><span class="tag">Moderation</span><h2>Moderation Labeler Bot</h2><p>Suggests ok / warn / hold from deterministic signals. A human applies any label &mdash; labels, not walls.</p></div>
</div>
<div class="card"><span class="tag">How governance works</span><h2>Deny by default. Human authority supreme.</h2><p>Each bot needs its own scoped, expiring permission grant with a daily budget cap shared across every governed lane. Consequential actions need a single-use human approval bound to the exact action hash. Policy can be evaluated before anything executes, and the public governance status publishes aggregate counts and a truncated audit head only.</p><ul><li><a href="/governance">CRA Protocol governance</a></li><li><a href="/mesh">Agent Mesh</a></li><li><a href="/landscape">Landscape Governance</a></li><li><a href="/archive">Research Archive</a></li><li><a href="/showcase">Live showcase</a></li></ul></div>
<p style="color:var(--muted);font-size:.92rem">This page publishes capability labels only. Credentials, private records, and personal data are never published on this site.</p>`;

const LANDSCAPE_BODY = `
<p class="tag">Landscape Governance</p>
<h1>Governing the entire landscape, from the inside.</h1>
<p class="lead">Not only our own lanes. Outside agents, bots, proxies and proxy metrics, models, integrations, and attribution claims are registered, sensed, risk-scored, and quarantined under the same deny-by-default rules &mdash; so creators stay safe from outside sneaks and corruption, and credit stays with the origin. No conceptual laundering. No credit hijacking. No IP theft.</p>
<div class="grid">
<div class="card"><span class="tag">Registry</span><h2>Every outside intelligence, registered</h2><p>External agents, bots, proxies, models, platforms, integrations, and creator stacks register with a declared origin and credit. Credit that does not equal origin fails the Coin Possession Cascade (CPC) gate &mdash; D=1, S=0.5 &mdash; and is quarantined, never routed.</p></div>
<div class="card"><span class="tag">Signals</span><h2>Signals, not surveillance</h2><p>Credit mismatches, impersonation, proxy-metric inflation, rate spikes, scraping, model drift, and attribution claims are ingested as typed, risk-weighted signals. Evidence is sealed by SHA-256 hash; the evidence itself is never stored.</p></div>
<div class="card"><span class="tag">Proxy Metrics</span><h2>Proxy metrics audited</h2><p>Claimed versus observed metrics are audited by deterministic ratio. Inflated proxies are flagged and down-weighted; nobody games the landscape with manufactured numbers.</p></div>
<div class="card"><span class="tag">Sentinel</span><h2>Impersonation quarantined</h2><p>The External Agent Sentinel classifies anything claiming the platform&rsquo;s name or marks from an outside origin and recommends register, human review, or quarantine. A human decides release &mdash; human authority remains supreme.</p></div>
<div class="card"><span class="tag">Posture</span><h2>One posture, power escalation</h2><p>Internal executions, denials, registry quarantine, and high-risk signals combine into one landscape posture: normal, elevated, power escalation, or stop-and-review. Agents govern the models and escalate governance power when technology gets out of control &mdash; more verification, audit, and human authority, never a slower platform.</p></div>
<div class="card"><span class="tag">Scaling Power</span><h2>Outside scaling is platform power</h2><p>As outside technology scales and grows, it gives this platform and its workers more power &mdash; never less. Every new model, agent, bot, proxy, integration, and creator stack is more landscape to register, sense, audit, and govern from the inside, and more capability the governed workers can direct under human authority. The bigger the landscape grows, the stronger the governance over it becomes. Growth outside compounds power inside.</p></div>
<div class="card"><span class="tag">Dual Runtime</span><h2>Two runtimes, both must sign</h2><p>Atlas and Supreme Intelligence each sign their verdict with their own key. A mission runs only when both signatures verify, and each runtime publishes its own aggregate landscape posture.</p></div>
</div>
<div class="card"><span class="tag">Cyber landscape policing</span><h2>Attack clues, graded &mdash; never guessed.</h2><p>Phishing, malware indicators, credential stuffing, account takeover, exploit attempts, known exploited vulnerabilities, ransomware indicators, data exfiltration, supply-chain compromise, command-and-control, fraud, denial of service, suspicious domains, and vulnerability exposure enter as hashed clues. Indicators and evidence are SHA-256 hashed, never stored raw; no public accusations and no auto-block on a clue alone. Corroboration plus human review govern escalation, quarantine, and referral packets. External threat-intel feeds and takedown are not yet connected and are never claimed as operational.</p><p><a class="btn alt" href="/truth-prompt">Truth Prompt scorecard</a> <a class="btn alt" href="/policies/truthful-execution">QPS-TRUTH-001</a></p></div> <div class="card"><span class="tag">How it is governed</span><h2>Deny by default. Human authority supreme.</h2><p>Registry and signal writes need scoped, expiring permission grants with a daily budget shared across every governed lane. Policy evaluation checks the landscape registry before anything executes: quarantined entities are denied, unregistered external actors need human approval. Public status publishes aggregate counts and posture only.</p><ul><li><a href="/governance">CRA Protocol governance</a></li><li><a href="/bots">Governed Bots</a></li><li><a href="/mesh">Agent Mesh</a></li><li><a href="/archive">Research Archive</a></li><li><a href="/showcase">Live showcase</a></li></ul></div>
<p style="color:var(--muted);font-size:.92rem">This page publishes capability labels only. Entity labels, credentials, private records, and personal data are never published on this site.</p>`;

const MONETIZE_STYLE = ``;
const MONEY_PATH = `<nav class="moneypath" aria-label="Start here"><a href="/verify"><strong>1 &middot; Free self-check</strong><span>Seal &amp; verify in under a minute. No card, no account.</span></a><a href="/audits"><strong>2 &middot; $999 CRA Audit</strong><span>48-hour audit of your agents and stacks, credited toward a license.</span></a><a href="/plans"><strong>3 &middot; Plans &amp; API</strong><span>Creator $19/mo to Enterprise; governed runs $0.25, packs to $0.15/run.</span></a><a href="mailto:info@quickprompt.solutions?subject=Enterprise%20Governance%20quote"><strong>4 &middot; Enterprise / OEM</strong><span>Private deployment, white-label, protocol licensing by quote.</span></a></nav><p class="ownline"><strong>Creator ownership guarantee:</strong> your work stays yours, credited to you, under your control &mdash; the published creator share is 100% of direct creator sales (automatic split not yet operational; creators use their own payout links today). No conceptual laundering. No credit hijacking. No IP theft. Power escalation means more governance power, never a slower platform.</p>`;
const PLANS_BODY = MONETIZE_STYLE + `
<p class="tag">Plans &amp; Licensing</p>
<h1>Governance that pays for itself.</h1>
<p class="lead">Start free. Creators and teams check out in one tap through Stripe. Business, enterprise, OEM, and protocol licensing are scoped by quote &mdash; one inbox, no sales maze. Your work stays yours, credited to you. No conceptual laundering. No credit hijacking. No IP theft.</p>
${MONEY_PATH}
<div class="grid">
<div class="card"><span class="tag">Free</span><h2>Free</h2><p class="price">$0 <small>forever</small></p><p>Run your stack, seal creations with SHA-256, keep credit for what you make.</p><a class="btn alt" href="/join">Join free</a></div>
<div class="card"><span class="tag">Creator</span><h2>Creator Pro</h2><p class="price">$19 <small>/month &middot; $190/year</small></p><p>Creator platform with your own model keys (BYOK), sealed creations, and your own payout links. You keep your earnings through your own payout links today; the published 0% direct platform commission applies under written agreement / once the automatic split is operational &mdash; it is not deducted automatically today.</p><a class="btn" href="https://buy.stripe.com/14A3cp7P5gZMaNW3IQ8IU0b" target="_blank" rel="noopener noreferrer">Pay $19/month</a> <a class="btn alt" href="https://buy.stripe.com/bJe8wJc5ldNA3lua7e8IU03" target="_blank" rel="noopener noreferrer">Pay $190/year</a></div>
<div class="card"><span class="tag">Team</span><h2>Team</h2><p class="price">$79 <small>/month &middot; $790/year</small></p><p>Atlas + Supreme Intelligence dual-signed missions (both signatures must verify), eight governed bots, and the landscape registry for your team.</p><a class="btn" href="https://buy.stripe.com/bJeaERd9pbFsg8g0wE8IU01" target="_blank" rel="noopener noreferrer">Pay $79/month</a> <a class="btn alt" href="https://buy.stripe.com/eVqcMZ0mDfVI6xGbbi8IU02" target="_blank" rel="noopener noreferrer">Pay $790/year</a></div>
<div class="card"><span class="tag">Business</span><h2>Business</h2><p class="price">$499 <small>/month &middot; $4,990/year</small></p><p>Per governed system plus seats, policy packs, audit exports, and landscape posture reporting.</p><a class="btn" href="https://buy.stripe.com/14AeV7d9p7pcaNWenu8IU0d" target="_blank" rel="noopener noreferrer">Pay $499/month</a> <a class="btn alt" href="https://buy.stripe.com/6oUbIVglB4d0g8gdjq8IU0e" target="_blank" rel="noopener noreferrer">Pay $4,990/year</a></div>
<div class="card"><span class="tag">Enterprise</span><h2>Enterprise Governance</h2><p class="price">From $75,000 <small>/year</small></p><p>Annual license: dual runtime, landscape governance, SLA by signed agreement, and private deployment for regulated organizations.</p><a class="btn" href="mailto:info@quickprompt.solutions?subject=Enterprise%20Governance%20quote">Request Enterprise quote</a></div>
<div class="card"><span class="tag">Audit</span><h2>CRA Audit</h2><p class="price">$999 <small>48-hour audit</small></p><p>Containment Reflexion Audit of your agents and stacks &mdash; registry, CPC D/S, attribution, power-escalation plan. Credited toward a license.</p><a class="btn" href="https://buy.stripe.com/3cIeV7edtaBo5tC0wE8IU0c" target="_blank" rel="noopener noreferrer">Pay $999</a> <a class="btn alt" href="/audits">Audit details</a></div>
<div class="card"><span class="tag">API</span><h2>Governed API</h2><p class="price">$0.25 <small>/governed run</small></p><p>Bot runs, policy evaluation, attribution seals, and landscape signals as an API. Volume packs to $0.15/run. BYOK.</p><a class="btn" href="/api-pricing">API pricing</a></div>
<div class="card"><span class="tag">OEM</span><h2>OEM / White-Label</h2><p class="price">$2,500 <small>/month + 20% revenue share</small></p><p>Embed governance and the eight bots under your brand. Annual minimums apply.</p><a class="btn" href="mailto:info@quickprompt.solutions?subject=OEM%20license%20quote">Request OEM quote</a></div>
<div class="card"><span class="tag">Protocol</span><h2>CRA / SAEL Protocol License</h2><p class="price">$25,000 <small>/year per platform</small></p><p>Protocol license, certification, and compliance mark &mdash; with recurring audit attach.</p><a class="btn" href="https://buy.stripe.com/9B6fZbedtgZMf4cfry8IU0C" target="_blank" rel="noopener noreferrer">Pay $25,000/year</a></div>
<div class="card"><span class="tag">Retainer</span><h2>Fractional Governance</h2><p class="price">$4,500 <small>/month</small></p><p>A monthly governance office: audits, power-escalation calls, and board-ready reports.</p><a class="btn" href="https://buy.stripe.com/eVqfZb0mD7pc8FOdjq8IU0g" target="_blank" rel="noopener noreferrer">Pay $4,500/month</a></div>
<div class="card"><span class="tag">Implementation</span><h2>Implementation</h2><p class="price">From $15,000 <small>/project</small></p><p>Integration, policy packs, migration, and training to bring your systems under governance.</p><a class="btn" href="mailto:info@quickprompt.solutions?subject=Implementation%20quote">Request implementation quote</a></div>
<div class="card"><span class="tag">More lanes</span><h2>Certification, reports, sponsorship</h2><p>CRA Practitioner certification $499/seat. Quarterly landscape posture reports $2,500. Podcast and site sponsorship from $30 CPM. Marketplace policy/bot packs: 0% direct, 70% discovery.</p><a class="btn" href="https://buy.stripe.com/eVqaERc5lbFs4pyenu8IU0j" target="_blank" rel="noopener noreferrer">Certification $499</a> <a class="btn alt" href="https://buy.stripe.com/8x27sF1qHeREbS01AI8IU0k" target="_blank" rel="noopener noreferrer">Report $2,500</a> <a class="btn alt" href="/revenue">See every lane</a></div>
</div>
<div class="card"><span class="tag">How payment works</span><h2>Stripe handles payment. You keep control.</h2><p>Pay buttons open Stripe hosted checkout &mdash; check the address is buy.stripe.com and the amount matches the button before paying. Enterprise, OEM, implementation, and other from-price offers are scoped by email, then invoiced through Stripe. This site has no card form and never sees or stores card details. Prices are in USD. Stripe may calculate applicable tax at checkout. Subscriptions renew until cancelled; cancel through Stripe or by emailing info@quickprompt.solutions before renewal.</p><ul><li><a href="/revenue">Every priced lane</a></li><li><a href="/policies">Policies</a></li><li><a href="/policies/refunds">Refunds &amp; cancellations</a></li><li><a href="/audits">CRA audits</a></li><li><a href="/api-pricing">API pricing</a></li><li><a href="/governance">Governance doctrine</a></li><li><a href="/landscape">Landscape governance</a></li></ul></div>`;

const AUDITS_BODY = MONETIZE_STYLE + `
<p class="tag">CRA Audits</p>
<h1>Capability is not proof. Audit is.</h1>
<p class="lead">A Containment Reflexion Audit (CRA) tests whether your agents, bots, and stacks can actually be understood, constrained, and directed by humans &mdash; before they are allowed to advance. Every audit fee is credited toward a governance license.</p>
${MONEY_PATH}
<div class="grid">
<div class="card"><span class="tag">48 hours</span><h2>CRA Audit</h2><p class="price">$999 <small>one-time</small></p><p>For creators, startups, and SMB teams running agents.</p><ul><li>Agent / bot / proxy registry review</li><li>Coin Possession Cascade (CPC) origin-credit check: D and S scored</li><li>Attribution and credit-hijacking surface</li><li>Power-escalation plan &mdash; more governance power, never a slower platform</li><li>Written findings, credited toward a license</li></ul><a class="btn" href="https://buy.stripe.com/3cIeV7edtaBo5tC0wE8IU0c" target="_blank" rel="noopener noreferrer">Pay $999 &mdash; book audit</a></div>
<div class="card"><span class="tag">1&ndash;2 weeks</span><h2>CRA Audit Pro</h2><p class="price">$7,500 <small>per engagement</small></p><p>For mid-market organizations with multiple systems under governance.</p><ul><li>Everything in CRA Audit, across systems</li><li>Entire-landscape registry and proxy-metric audit</li><li>Policy evaluation and permission-grant review</li><li>Remediation roadmap with owners and sequence</li><li>Credited toward a license</li></ul><a class="btn" href="https://buy.stripe.com/eVqcMZedt5h409i1AI8IU0f" target="_blank" rel="noopener noreferrer">Pay $7,500 &mdash; book Audit Pro</a></div>
<div class="card"><span class="tag">Ongoing</span><h2>Fractional Governance</h2><p class="price">$4,500 <small>/month</small></p><p>A monthly governance office after the audit: repeat audits, power-escalation calls, and board-ready posture reports.</p><a class="btn alt" href="https://buy.stripe.com/eVqfZb0mD7pc8FOdjq8IU0g" target="_blank" rel="noopener noreferrer">Pay $4,500/month</a></div>
</div>
<div class="card"><span class="tag">How it works</span><h2>Pay through Stripe. Scope by email.</h2><p>Pay buttons above open Stripe hosted checkout. Then email <a href="mailto:info@quickprompt.solutions">info@quickprompt.solutions</a> with what you run &mdash; agents, bots, stacks, platforms. Tell us what you run so the audit is scoped to your systems; from-price work is invoiced through Stripe after scope is confirmed. Audit evidence is sealed by hash; your content is never stored by the audit bots, and nothing private is published.</p><ul><li><a href="/plans">Plans &amp; licensing</a></li><li><a href="/governance">CRA doctrine and equations</a></li><li><a href="/bots">The eight governed bots</a></li><li><a href="/landscape">Landscape governance</a></li></ul></div>`;

const API_PRICING_BODY = MONETIZE_STYLE + `
<p class="tag">Governed API</p>
<h1>Governance as an API, priced per run.</h1>
<p class="lead">Call the governed lanes from your own stack: bot runs, pre-flight policy evaluation, attribution seals, and landscape registration/signals. Deny-by-default permission grants, a shared daily budget with power escalation (more governance power, never a slower platform), and a hash-chained audit record on every run. Bring your own provider keys &mdash; they are used per-request and never stored.</p>
${MONEY_PATH}
<div class="grid">
<div class="card"><span class="tag">Usage</span><h2>Per governed run</h2><p class="price">$0.25 <small>/run</small></p><p>Bot run, evaluate, attribution seal, or landscape signal. Provider model cost passes through on your own key (BYOK).</p></div>
<div class="card"><span class="tag">Pack</span><h2>10k credit pack</h2><p class="price">$2,000 <small>10,000 runs</small></p><p>$0.20 per governed run.</p><a class="btn" href="https://buy.stripe.com/14A4gtd9p24S8FO4MU8IU0h" target="_blank" rel="noopener noreferrer">Pay $2,000</a></div>
<div class="card"><span class="tag">Pack</span><h2>100k credit pack</h2><p class="price">$15,000 <small>100,000 runs</small></p><p>$0.15 per governed run.</p><a class="btn" href="https://buy.stripe.com/eVq28l8T9bFs2hqdjq8IU0i" target="_blank" rel="noopener noreferrer">Pay $15,000</a></div>
<div class="card"><h2>Creator sales</h2><a href="/policies/payments">See commissions, refunds and payouts</a></div>
<div class="card"><span class="tag">OEM</span><h2>Embed it</h2><p class="price">$2,500 <small>/month + 20%</small></p><p>White-label governance and bots inside your product, under your brand.</p><a class="btn" href="mailto:info@quickprompt.solutions?subject=OEM%20license%20quote">Request OEM quote</a></div>
<div class="card"><span class="tag">Protocol</span><h2>License the protocol</h2><p class="price">$25,000 <small>/year per platform</small></p><p>CRA / SAEL protocol license with certification and compliance mark.</p><a class="btn" href="https://buy.stripe.com/9B6fZbedtgZMf4cfry8IU0C" target="_blank" rel="noopener noreferrer">Pay $25,000/year</a></div>
</div>
<div class="card"><span class="tag">Endpoints</span><h2>Catalog, quote, and lead endpoints are live</h2><p>The monetization catalog and quote calculator are public JSON endpoints on the Atlas runtime; governed execution endpoints require a scoped permission grant.</p><ul><li><a href="https://api.quickprompt.solutions/api/monetization/catalog">GET /api/monetization/catalog</a></li><li><a href="/bots">Governed bots</a></li><li><a href="/landscape">Landscape governance</a></li><li><a href="/plans">Plans &amp; licensing</a></li><li><a href="/audits">CRA audits</a></li></ul></div>`;

const REVENUE_BODY = MONETIZE_STYLE + `
<p class="tag">Every Lane, Priced</p>
<h1>One platform. Every asset working.</h1>
<p class="lead">Notes, archive, code, bots, media, and channels &mdash; each mapped to a priced lane, all under the same guarantee: your work stays yours, credited to you. No conceptual laundering. No credit hijacking. No IP theft. Fixed-price lanes check out instantly through Stripe hosted payment links below; from-price lanes are scoped by email, then invoiced through Stripe.</p>
${MONEY_PATH}
<div class="grid">
<div class="card"><span class="tag">Digital Products</span><h2>Playbooks, templates, toolkits</h2><p>CRA Audit Playbook $49. Creator Template Pack $99. Governance Brand Kit $149. Pythonista Governance Toolkit $79. Instant-knowledge lanes built from the research archive &mdash; digital delivery, licensed for your use.</p><a class="btn" href="https://buy.stripe.com/8x2eV78T9gZMaNWfry8IU0l" target="_blank" rel="noopener noreferrer">Playbook $49</a> <a class="btn alt" href="https://buy.stripe.com/7sY3cp1qH5h4aNW5QY8IU0m" target="_blank" rel="noopener noreferrer">Templates $99</a> <a class="btn alt" href="https://buy.stripe.com/fZu8wJ6L17pc09i3IQ8IU0n" target="_blank" rel="noopener noreferrer">Brand Kit $149</a> <a class="btn alt" href="https://buy.stripe.com/7sYaER8T910Of4c0wE8IU0o" target="_blank" rel="noopener noreferrer">Toolkit $79</a></div>
<div class="card"><span class="tag">Packs</span><h2>Policy packs &amp; bot packs</h2><p>EU AI Act / NIST / ISO policy pack $999. Governed Bot Pack $499 &mdash; guardian, auditor, attribution, power, and sentinel configurations, deny-by-default included.</p><a class="btn" href="https://buy.stripe.com/cNi3cp3yPfVI4py6V28IU0p" target="_blank" rel="noopener noreferrer">Policy Pack $999</a> <a class="btn alt" href="https://buy.stripe.com/fZu00dfhx38WcW40wE8IU0q" target="_blank" rel="noopener noreferrer">Bot Pack $499</a></div>
<div class="card"><span class="tag">Archive &amp; Research</span><h2>Syndication &amp; briefings</h2><p>Research Archive syndication $2,500/year &mdash; the recorded 386-entry archive, attribution on every piece. Landscape Research Briefing $99/month. Quarterly posture reports $2,500.</p><a class="btn" href="https://buy.stripe.com/6oU4gtglB7pc09i2EM8IU0r" target="_blank" rel="noopener noreferrer">Syndication $2,500/yr</a> <a class="btn alt" href="https://buy.stripe.com/cNiaER5GX9xk4py1AI8IU0s" target="_blank" rel="noopener noreferrer">Briefing $99/mo</a> <a class="btn alt" href="https://buy.stripe.com/8x27sF1qHeREbS01AI8IU0k" target="_blank" rel="noopener noreferrer">Report $2,500</a></div>
<div class="card"><span class="tag">Community &amp; Training</span><h2>Community, cohort, certification</h2><p>Governance Community $29/month. CRA Cohort Training $1,499/seat &mdash; audit your own stack, reviewed. Practitioner certification $499/seat.</p><a class="btn" href="https://buy.stripe.com/8x28wJ1qHfVI4py1AI8IU0t" target="_blank" rel="noopener noreferrer">Community $29/mo</a> <a class="btn alt" href="https://buy.stripe.com/6oU28lglBbFsaNWa7e8IU0u" target="_blank" rel="noopener noreferrer">Cohort $1,499</a> <a class="btn alt" href="https://buy.stripe.com/eVqaERc5lbFs4pyenu8IU0j" target="_blank" rel="noopener noreferrer">Certification $499</a></div>
<div class="card"><span class="tag">Enterprise Services</span><h2>Forensic, diligence, insurance</h2><p>Forensic AI Diagnostic from $15,000. AI due-diligence data room $10,000. Insurance-readiness evidence pack $7,500. Vendor/model risk assessment $5,000 each. Executive briefing $2,500.</p><a class="btn" href="https://buy.stripe.com/bJe5kx2uL8tgcW42EM8IU0w" target="_blank" rel="noopener noreferrer">Diligence $10,000</a> <a class="btn alt" href="https://buy.stripe.com/3cI3cp3yPfVI4py5QY8IU0x" target="_blank" rel="noopener noreferrer">Insurance $7,500</a> <a class="btn alt" href="https://buy.stripe.com/bJecMZ7P54d07BKcfm8IU0y" target="_blank" rel="noopener noreferrer">Vendor Risk $5,000</a> <a class="btn alt" href="https://buy.stripe.com/aFa14hc5lgZM2hqgvC8IU0v" target="_blank" rel="noopener noreferrer">Briefing $2,500</a> <a class="btn alt" href="mailto:info@quickprompt.solutions?subject=Forensic%20diagnostic%20quote">Forensic quote</a></div>
<div class="card"><span class="tag">Integrations</span><h2>Your channels, governed</h2><p>Connector integration builds from $5,000 &mdash; Slack, Canva, Gumroad, GitHub, Stripe, Cloudflare. Private edge deployment of the dual runtime from $25,000. Repo license + support $250/month per repo.</p><a class="btn" href="https://buy.stripe.com/6oUeV77P5eREaNW93a8IU0B" target="_blank" rel="noopener noreferrer">Repo $250/mo</a> <a class="btn alt" href="mailto:info@quickprompt.solutions?subject=Integration%20build">Integration quote</a></div>
<div class="card"><span class="tag">Creator Media</span><h2>Launch &amp; podcast lanes</h2><p>Creator Launch Package $1,500. Podcast production $750/episode, Apple/Spotify-ready. Sponsorship from $30 CPM. Published creator share 100% of direct sales (automatic split not yet operational); marketplace packs 0% direct, 70% discovery.</p><a class="btn" href="https://buy.stripe.com/5kQaER6L19xk5tC3IQ8IU0z" target="_blank" rel="noopener noreferrer">Launch $1,500</a> <a class="btn alt" href="https://buy.stripe.com/00w7sF8T9cJw09i4MU8IU0A" target="_blank" rel="noopener noreferrer">Podcast $750/ep</a></div>
<div class="card"><span class="tag">Core Platform</span><h2>Plans, audits, API, licensing</h2><p>Creator Pro $19/month, Team $79/month, Business $499/month, Enterprise from $75,000/year. CRA Audit $999. Governed API $0.25/run. OEM $2,500/month + 20%. Protocol license $25,000/year.</p><a class="btn alt" href="/plans">See plans &amp; licensing</a></div>
</div>
<div class="card"><span class="tag">Machine-readable</span><h2>40 offers, one catalog</h2><p>The full catalog, quote calculator, and lead endpoints are public JSON on the Atlas runtime. This site has no card form and never sees or stores card details; Stripe handles payment.</p><ul><li><a href="https://api.quickprompt.solutions/api/monetization/catalog">GET /api/monetization/catalog</a></li><li><a href="/plans">Plans &amp; licensing</a></li><li><a href="/audits">CRA audits</a></li><li><a href="/api-pricing">API pricing</a></li><li><a href="/archive">Research Archive</a></li></ul></div>
<p style="color:var(--muted);font-size:.92rem">Capability labels and public prices only. Private notes, credentials, and personal records are never published or sold.</p>`;

const INVESTORS_BODY = `
<p class="tag">Investors &amp; Strategic Partners</p>
<h1>The governance layer for the agent economy. Already live.</h1>
<p class="lead">QuickPrompt Solutions blends a familiar social platform, a creator marketplace, eight governed bots, landscape governance over outside agents and proxies, and instant checkout into one humanity-run system. Creators run their own stacks, seal their work, and keep credit, with a published 100% creator share of direct sales (automatic split not yet operational). No conceptual laundering. No credit hijacking. No IP theft. And the doctrine compounds: as outside technology scales and grows, it gives this platform and its workers more power &mdash; more governance power, never a slower platform.</p>
<p><a class="btn" href="/investors/room">Verified investor portal</a> <a class="btn alt" href="mailto:info@quickprompt.solutions?subject=Strategic%20investor%20inquiry">Contact about investor vetting</a> <a class="btn alt" href="/social">Try the live social platform</a> <a class="btn alt" href="/revenue">See every revenue lane</a></p>
<div class="grid">
<div class="card"><span class="tag">Live today</span><h2>40 offers &mdash; 39 priced + Free</h2><p class="price">31 <small>instant Stripe checkout</small></p><p>Subscriptions, audits, API packs, digital products, community, licensing, and enterprise services are priced and purchasable now &mdash; not a pitch deck roadmap.</p></div>
<div class="card"><span class="tag">Governed by design</span><h2>8 governed bots</h2><p class="price">Deny-by-default</p><p>Guardian, Auditor, Attribution, Power Governor, Landscape Sensor, Moderation Labeler, Proxy Metric Auditor, and External Agent Sentinel &mdash; every run permission-gated and hash-chain audited.</p></div>
<div class="card"><span class="tag">Proof, not promises</span><h2>Dual-runtime, test-verified</h2><p class="price">Dual-runtime</p><p>Atlas and Supreme Intelligence sign independently; a mission runs only when both signatures verify. Internal test suites run against the live code paths; counts change as suites grow, so no single count is claimed here &mdash; evidence for its scope, not a guarantee of any future result.</p></div>
<div class="card"><span class="tag">Research foundation</span><h2>386-entry recorded archive</h2><p class="price">Years deep</p><p>A recorded research archive, a live podcast feed, and CRA doctrine with priority-dated equations anchor the platform in original work, not a wrapper.</p></div>
</div>
<div class="card"><span class="tag">Three doors, one loop</span><h2>Create. Govern. Sell.</h2><p>Most platforms force a trade: reach without ownership, or ownership without reach. QuickPrompt closes the loop in one place.</p><ul><li><strong>Create</strong> &mdash; familiar social: feed, reels, stories, groups, messages, profiles, trending, search. Users already know how to navigate it.</li><li><strong>Govern</strong> &mdash; SHA-256 content seals (a fingerprint record, not authorship proof by itself), CPC attribution gate (credit must equal origin), pre-flight policy evaluation, landscape registry with quarantine for impersonators and proxy-metric inflation.</li><li><strong>Sell</strong> &mdash; creator tiers, tips, and marketplace packs at a published 0% direct take-rate (70% discovery; automatic Connect split fail-closed until wired and verified, direct Stripe checkout live, zero sales yet), plus audits, API, OEM, and protocol licensing.</li></ul></div>
<div class="grid">
<div class="card"><span class="tag">Why now</span><h2>Agents are scaling. Attribution is not.</h2><p>Every new model, bot, and proxy expands the surface where work gets copied, credit gets stripped, and metrics get inflated. That expansion is this platform&rsquo;s input: the bigger the landscape grows, the stronger the governance over it becomes. Growth outside compounds power inside.</p></div>
<div class="card"><span class="tag">The moat</span><h2>Original doctrine, enforced in code</h2><p>CRA (Containment Reflexion Audit), SAEL (Sovereign Authorship Enforced License), and CPC (Coin Possession Cascade) &mdash; equations published with a December 30, 2025 priority date &mdash; are not marketing copy. They run as gates: credit &ne; origin is quarantined, audit records are secret-redacted before hashing, and human authority remains supreme.</p></div>
<div class="card"><span class="tag">Margin structure</span><h2>Edge-native, bring-your-own-key</h2><p>The platform runs on edge workers with per-request provider keys that are never stored. Model cost passes through on the customer&rsquo;s key, so governed-run pricing is not hostage to inference prices. Zero sales yet — priced lanes are offers, not revenue.</p></div>
</div>
<div class="card"><span class="tag">Revenue architecture</span><h2>Many lanes, one catalog</h2><p>Creator Pro $19/month and Team $79/month are the wedge. Business $499/month, Enterprise from $75,000/year, CRA Audit $999 (48-hour) and Audit Pro $7,500, governed API $0.25/run with volume packs, OEM $2,500/month + 20% revenue share, CRA/SAEL protocol license $25,000/year, retainers, certification, policy and bot packs, archive syndication, community and cohort training, forensic and due-diligence services, and creator launch/podcast lanes. The full catalog is machine-readable JSON, with a public quote calculator.</p><p><a class="btn alt" href="/plans">Plans &amp; licensing</a> <a class="btn alt" href="/audits">CRA audits</a> <a class="btn alt" href="/api-pricing">API pricing</a> <a class="btn alt" href="https://api.quickprompt.solutions/api/monetization/catalog">Live catalog JSON</a></p></div>
<div class="grid">
<div class="card"><span class="tag">Scenario model</span><h2>Behind strict vetting</h2><p>The investor presentation — vision, ROI path, practical ROI-maximization playbook, scenario figures, use of proceeds, milestones, and risks — lives in the vetted investor room only. Legit investors only: accredited, institutional, family-office, fund, private-equity, and strategic investors. Normal user and business/customer accounts cannot access the room.</p><p><a class="btn" href="/investors/room">Investor passkey / vetted intake</a></p></div>
<div class="card"><span class="tag">Honest stage</span><h2>Product live. Distribution next.</h2><p>The platform, governance, and checkout are built; priced lanes are offers, and no completed sale is claimed on this page &mdash; a sale counts only when a processor record verifies it, and scenario figures elsewhere are projections, not actuals (see <a href="/policies/truthful-execution">QPS-TRUTH-001</a>). The next capital goes to distribution and scale: public discovery surfaces, the seal-and-verify viral loop, media infrastructure, enterprise policy packs, and sales &mdash; the work that turns a live system into a category.</p></div>
<div class="card"><span class="tag">90-day sequence</span><h2>First inflow, then the loop</h2><ul><li>Free CRA self-check funnel into the $999 audit, credited toward a license.</li><li>Public profiles, post pages, and embeddable provenance badges.</li><li>Digital listings and archive syndication across existing channels.</li><li>Enterprise pilot briefings and governance proof packs.</li></ul></div>
</div>
<div class="card"><span class="tag">Get involved</span><h2>Strategic capital. Distribution. Enterprise pilots.</h2><p>High-value partners can engage three ways: strategic capital to accelerate distribution, channel and OEM partnerships that put governed creator/agent stacks in front of existing audiences, and enterprise pilots that start with a CRA audit and expand into licensing. Arrangements are discussed privately, under diligence.</p><p><a class="btn" href="/investors/room">Investor passkey / vetted intake</a> <a class="btn alt" href="/landscape">Landscape governance</a> <a class="btn alt" href="/bots">The eight bots</a> <a class="btn alt" href="/archive">Research Archive</a></p></div>
<p style="color:var(--muted);font-size:.92rem">This page is informational only. It is not an offer to sell securities, investment advice, or a promise of returns. Scenario figures are models with stated assumptions available in the investor brief. Capability labels and public prices only &mdash; private notes, credentials, and personal records are never published.</p>`;



const INVESTOR_ROOM_BODY = `<p class="tag">Verified investors only</p>
<h1>The investor presentation. Behind a passkey.</h1>
<p class="lead">This portal is restricted to verified investors. There is no standard sign-in here: normal user and general business accounts cannot enter, and joining the platform does not grant investor access. Approved investors enter with an issued passkey. The revenue model: Cory Miller is paid for infrastructure, audit rails, and metered executions; creators keep ownership and control of their content, with a published 100% share of direct creator sales (automatic split not yet operational; zero sales yet).</p>
<div class="card"><span class="tag">Approved investors</span><h2>Enter with your passkey</h2>
<p>Passkeys are issued directly after vetting, expire, and can be revoked. Your passkey is sent only to the investor gate, is never stored in this browser, and every entry attempt is audit-logged.</p>
<label for="invKey">Approved investor passkey</label>
<input id="invKey" type="password" autocomplete="off" placeholder="Enter approved investor passkey">
<p style="margin-top:12px"><button class="btn" id="invEnter" type="button">Enter investor portal</button></p>
<div class="result" id="invState" aria-live="polite" hidden></div></div>
<div id="invRoi" hidden></div>
<div class="card"><span class="tag">Separate vetted intake</span><h2>Request investor vetting</h2>
<p>Intake is separate from portal login and grants nothing by itself. Legit investors only: accredited, institutional, family-office, fund, private-equity, and strategic investors, using a firm email that matches the organization website, with public proof and attestations. A human reviewer vets every submission; if approved, a passkey is issued to you directly. Nothing here is an offer to sell securities; arrangements are private, under diligence, in a signed written agreement only.</p>
<div class="formgrid">
<div><label for="invName">Full name</label><input id="invName" autocomplete="name"></div>
<div><label for="invEmail">Firm email</label><input id="invEmail" type="email" autocomplete="email" placeholder="you@yourfund.com"></div>
<div><label for="invOrg">Organization</label><input id="invOrg" autocomplete="organization" placeholder="Fund / family office / institution"></div>
<div><label for="invRole">Decision-maker role</label><input id="invRole" autocomplete="organization-title" placeholder="Partner, principal, CIO"></div>
<div><label for="invType">Investor type</label><select id="invType"><option value="accredited_angel">Accredited angel</option><option value="family_office">Family office</option><option value="venture_fund">Venture fund</option><option value="private_equity">Private equity</option><option value="strategic_investor">Strategic investor</option><option value="institutional">Institutional</option></select></div>
<div><label for="invBand">Capital band (USD)</label><select id="invBand"><option value="100k_500k">$100k-$500k</option><option value="500k_2m">$500k-$2m</option><option value="2m_10m">$2m-$10m</option><option value="10m_plus">$10m+</option></select></div>
<div><label for="invWebsite">Organization website</label><input id="invWebsite" type="url" placeholder="https://yourfund.com"></div>
<div><label for="invProof">Public proof link</label><input id="invProof" type="url" placeholder="Firm bio / LinkedIn / Crunchbase / registry"></div>
</div>
<label for="invFocus">Investment focus</label><input id="invFocus" placeholder="Governance, creator economy, agent infrastructure">
<label for="invMsg">Why QuickPrompt, why now</label><textarea id="invMsg" rows="4"></textarea>
<label class="checkrow" for="invAttest"><input type="checkbox" id="invAttest"><span>I attest accredited/institutional status, authority to invest, confidentiality, and truthful identity.</span></label>
<input id="invHp" type="text" tabindex="-1" autocomplete="off" style="display:none" aria-hidden="true">
<div class="cf-turnstile" data-sitekey="0x4AAAAAAGt9xwWbyKGhJ38p" data-action="investor-intake" style="margin:10px 0"></div>
<script src="https://challenges.cloudflare.com/turnstile/v0/api.js" async defer></script>
<button class="btn" id="invBtn" type="button">Submit for vetting</button>
<div class="result" id="invOut" aria-live="polite" hidden></div></div>
<p style="color:var(--muted);font-size:.92rem">Not an investor? Standard users and businesses: <a href="/join">Join</a> &middot; <a href="/verify">Verify</a> &middot; <a href="/plans">Creator/API plans</a>. Public overview: <a href="/investors">Investors</a>. Contact: <a href="mailto:info@quickprompt.solutions">info@quickprompt.solutions</a>.</p>
<div class="grid">
<div class="card"><span class="tag">Everything, one registry</span><h2>Infrastructure + provenance, integrated</h2><p>Every system on this platform &mdash; doctrine, runtimes, surfaces, money rails, corpus, identity, distribution, custody &mdash; in one evidence-graded registry. Live is live, gated is gated, pending is pending, unconfirmed is unconfirmed. Nothing is promoted past its evidence.</p><p id="regOut">Loading the live registry&hellip;</p><p><a class="btn alt" href="/architecture">Architecture</a> <a class="btn alt" href="/verify">Verify a seal</a></p></div>
</div>
<script>
(function(){
var API="https://api.quickprompt.solutions";
var state=document.getElementById("invState");
function esc(x){return String(x==null?"":x).replace(/[&<>\"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];});}
function money(n){return "$"+Number(n).toLocaleString("en-US");}
function renderRoi(roi){
 var h='<div class="card"><span class="tag">Verified investor presentation</span><h2>'+esc(roi.presentation.title)+'</h2><p>'+esc(roi.presentation.subtitle)+'</p><p style="margin-top:10px"><strong>Vision:</strong> '+esc(roi.vision)+'</p><p style="margin-top:10px">'+esc(roi.disclaimer)+'</p><p style="margin-top:10px"><strong>Actuals:</strong> '+esc(roi.actuals.note)+'</p><p style="margin-top:10px"><strong>Disclosure:</strong> '+esc(roi.presentation.disclosure)+'</p><p style="margin-top:10px"><strong>Not operational:</strong> '+esc((roi.unimplemented_not_operational||[]).join("; "))+'.</p></div>';
 h+='<div class="card" aria-label="Investor presentation"><div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap"><span class="tag">Presentation</span><span id="deckCount" style="color:var(--muted)"></span></div><div id="deckSlide" style="min-height:260px;margin-top:12px"></div><div style="height:6px;background:rgba(255,255,255,.12);border-radius:99px;margin:14px 0"><div id="deckBar" style="height:6px;border-radius:99px;background:var(--accent,#7dd3fc);width:0%"></div></div><p><button class="btn alt" id="deckPrev" type="button">Previous</button> <button class="btn" id="deckNext" type="button">Next slide</button></p><p style="color:var(--muted);font-size:.92rem">Use Previous/Next or arrow keys. Full ROI path and maximization playbook follow below.</p></div>';
 h+='<div class="grid">';
 roi.roi_path.forEach(function(st){h+='<div class="card"><span class="tag">'+esc(st.stage)+'</span><p>'+esc(st.what)+'</p><p style="margin-top:10px"><strong>Return lever:</strong> '+esc(st.investor_return_lever)+'</p></div>';});
 h+='</div>';
 var sc=roi.scenarios_year1_usd;
 h+='<div class="grid"><div class="card"><span class="tag">Scenario model — not a forecast, not actuals</span><h2>Year 1</h2><p class="price">'+money(sc.base)+' <small>base scenario</small></p><p>Conservative '+money(sc.conservative)+' &middot; Upside '+money(sc.upside)+'. '+esc(sc.note)+'</p></div>';
 h+='<div class="card"><span class="tag">Live proof</span><h2>Already built</h2><ul><li>'+roi.live_proof.priced_offers+' priced offers, '+roi.live_proof.instant_stripe_checkout+' instant Stripe checkout</li><li>'+roi.live_proof.governed_bots+' governed bots, '+roi.live_proof.schema_registry+'-schema registry</li><li>CRA Audit '+money(roi.live_proof.cra_audit_usd)+', Audit Pro '+money(roi.live_proof.audit_pro_usd)+'</li><li>Governed API $'+roi.live_proof.governed_api_usd_per_run+'/run, BYOK</li><li>Published creator take-rate '+roi.live_proof.creator_take_rate_direct_pct+'% direct / '+roi.live_proof.creator_take_rate_discovery_pct+'% discovery (automatic split gated)</li><li>Enterprise from '+money(roi.live_proof.enterprise_from_usd_per_year)+'/year; OEM '+esc(roi.live_proof.oem)+'</li></ul></div></div>';
 h+='<div class="card"><span class="tag">Use of proceeds</span><h2>Where capital goes</h2><ul>';
 roi.use_of_proceeds.forEach(function(u){h+='<li><strong>'+esc(u.lane)+' — '+u.pct+'%.</strong> '+esc(u.detail)+'</li>';});
 h+='</ul></div><div class="grid"><div class="card"><span class="tag">Milestones</span><h2>Gates, in order</h2><ul>';
 roi.milestones.forEach(function(m){h+='<li>'+esc(m)+'</li>';});
 h+='</ul></div><div class="card"><span class="tag">Risks, stated plainly</span><h2>What could go wrong</h2><ul>';
 roi.risks.forEach(function(m){h+='<li>'+esc(m)+'</li>';});
 h+='</ul></div></div>';
 h+='<div class="card"><span class="tag">Maximizing ROI</span><h2>Practical ways return is maximized</h2><p>Each lever names the move, the metric that proves it, and the horizon. Illustrative arithmetic uses published prices; scenario figures are models, not forecasts.</p></div><div class="grid">';
 roi.roi_maximization.forEach(function(m){h+='<div class="card"><span class="tag">'+esc(m.horizon)+'</span><h2>'+esc(m.lever)+'</h2><p>'+esc(m.practical_move)+'</p><p style="margin-top:10px"><strong>Metric:</strong> '+esc(m.metric)+'</p></div>';});
 h+='</div>';
 h+='<div class="card"><span class="tag">Next step</span><h2>Diligence, privately</h2><p>'+esc(roi.engagement.join(" · "))+'. Arrangements only in a signed written agreement.</p><p><a class="btn" href="mailto:'+esc(roi.contact)+'?subject=Vetted%20investor%20diligence">Open diligence</a> <a class="btn alt" href="/revenue">Every revenue lane</a> <a class="btn alt" href="/architecture">Architecture</a></p></div>';
 var el=document.getElementById("invRoi");el.innerHTML=h;el.hidden=false;
 var slides=roi.presentation.slides,idx=0;
 function show(i){idx=Math.max(0,Math.min(slides.length-1,i));var sl=slides[idx];
  document.getElementById("deckSlide").innerHTML='<span class="tag">'+esc(sl.kicker)+'</span><h2 style="font-size:1.7rem;line-height:1.2;margin:10px 0">'+esc(sl.title)+'</h2><p>'+esc(sl.body)+'</p><ul>'+sl.bullets.map(function(b){return '<li>'+esc(b)+'</li>';}).join("")+'</ul>';
  document.getElementById("deckCount").textContent="Slide "+(idx+1)+" of "+slides.length;
  document.getElementById("deckBar").style.width=Math.round((idx+1)/slides.length*100)+"%";
  document.getElementById("deckPrev").disabled=idx===0;
  document.getElementById("deckNext").textContent=idx===slides.length-1?"Last slide":"Next slide";}
 document.getElementById("deckPrev").addEventListener("click",function(){show(idx-1);});
 document.getElementById("deckNext").addEventListener("click",function(){show(idx+1);});
 document.addEventListener("keydown",function(e){if(el.hidden)return;if(e.key==="ArrowRight")show(idx+1);if(e.key==="ArrowLeft")show(idx-1);});
 show(0);el.scrollIntoView({behavior:"smooth",block:"start"});
}
document.getElementById("invEnter").addEventListener("click",function(){
 var key=document.getElementById("invKey").value.trim();
 document.getElementById("invKey").value="";
 state.hidden=false;
 if(!key){state.textContent="Enter your approved investor passkey.";return;}
 state.textContent="Verifying passkey…";
 fetch(API+"/api/investors/roi",{headers:{"Authorization":"Bearer "+key}})
 .then(function(r){return r.json().catch(function(){return{};}).then(function(d){return{ok:r.ok,d:d};});})
 .then(function(x){
   document.getElementById("invKey").value="";
   if(x.ok&&x.d.roi){state.textContent="Verified. Welcome to the investor portal.";renderRoi(x.d.roi);}
   else state.textContent=(x.d&&x.d.error)||"Access denied: verified investors only.";
 })
 .catch(function(){state.textContent="Could not reach the investor gate. Retry.";});
});
document.getElementById("invBtn").addEventListener("click",function(){
 var out=document.getElementById("invOut");out.hidden=false;
 if(!document.getElementById("invAttest").checked){out.textContent="Attestation is required for investor intake.";return;}
 out.textContent="Submitting…";
 fetch(API+"/api/investors/intake",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({
  name:document.getElementById("invName").value,email:document.getElementById("invEmail").value,
  organization:document.getElementById("invOrg").value,role:document.getElementById("invRole").value,
  investor_type:document.getElementById("invType").value,capital_band:document.getElementById("invBand").value,
  website:document.getElementById("invWebsite").value,proof_url:document.getElementById("invProof").value,
  focus:document.getElementById("invFocus").value,message:document.getElementById("invMsg").value,
  website_hp:document.getElementById("invHp").value,
  turnstile_token:(document.querySelector('[name="cf-turnstile-response"]')||{}).value||"",
  attestations:{accredited_or_institutional:true,authority_to_invest:true,confidentiality:true,truthful_identity:true}})})
 .then(function(r){return r.json().catch(function(){return{};}).then(function(d){return{ok:r.ok,d:d};});})
 .then(function(x){out.textContent=x.ok?"Intake received. A human reviewer vets every submission; if approved, a passkey is issued to you directly. This form does not sign you in.":("Could not submit: "+((x.d&&x.d.error)||"try again"));})
 .catch(function(){out.textContent="Could not submit. Try again.";});
});
})();
</script>`;

const DISCOVER_BODY = `<p class="tag">Public discovery</p><h1>Create. Govern. Sell.</h1><p class="lede">Three doors, one loop. Work is created in the open, governed from the inside, and sold without giving up credit. Outside scaling gives this platform and its workers more power &mdash; more governance power, never a slower platform.</p>
${MONEY_PATH}
<div class="grid">
<div class="card"><span class="tag">Door 1</span><h2>Create</h2><p>Familiar social &mdash; feed, reels, stories, groups, messages, trending, search &mdash; plus sealed creations and your own stack. What you make stays yours, credited to you.</p><p><a class="btn" href="/social">Open Social</a> <a class="btn alt" href="/studio">Studio</a></p></div>
<div class="card"><span class="tag">Door 2</span><h2>Govern</h2><p>CRA (Containment Reflexion Audit) in code: eight governed bots, landscape registry, hash-chained audit, and seal-and-verify provenance anyone can check.</p><p><a class="btn" href="/verify">Verify a seal</a> <a class="btn alt" href="/audits">CRA Audits</a> <a class="btn alt" href="/bots">Bots</a></p></div>
<div class="card"><span class="tag">Door 3</span><h2>Sell</h2><p>Creator tiers, creator terms, governed API, OEM and protocol licensing &mdash; 40 offers (39 priced + Free), 31 with instant Stripe checkout.</p><p><a class="btn" href="/plans">Plans</a> <a class="btn alt" href="/revenue">Every lane</a> <a class="btn alt" href="/api-pricing">API pricing</a></p></div>
</div>
<div class="card"><span class="tag">Live public surface</span><h2>Discoverable by people and machines</h2><p>Public profiles at <code>/u/username</code>, posts at <code>/p/id</code>, topics at <code>/tag/name</code>, provenance at <code>/verify/id</code>. Private, teen, opted-out, labelled, and private-group content never appears here. Machines: <a href="/llms.txt">/llms.txt</a> &middot; <a href="/.well-known/api-catalog">API catalog</a> &middot; <a href="/openapi.json">OpenAPI</a> &middot; <a href="/sitemap.xml">Sitemap</a>.</p></div>
<div class="card"><span class="tag">Free first step</span><h2>CRA self-check, then seal</h2><p>Credit = Origin gives D=0, S=1. Credit &ne; Origin gives D=1, S=0.5 &mdash; the extraction pattern CRA quarantines. Seal your work, embed the badge, and let anyone verify it. The $999 CRA Audit is credited toward a license.</p><p><a class="btn" href="/verify">Seal &amp; verify</a> <a class="btn alt" href="/archive">Research Archive</a></p></div>`;
const VERIFY_BODY = `<p class="tag">Provenance</p><h1>Seal it. Credit stays.</h1><p class="lead">Seal your work in under a minute, or check a seal someone sent you. A seal fingerprints your exact work and records origin and credit as stated &mdash; content is hashed, never stored. A hash match proves the fingerprint matches the record; by itself it does not prove authorship or ownership (see <a href="/policies/truthful-execution">QPS-TRUTH-001</a>). No account needed.</p>
<div class="notice"><strong>Plain version:</strong> if credit matches the origin, D=0 and S=1 &mdash; credited correctly. If credit points somewhere else, D=1 and S=0.5 &mdash; that is the extraction pattern CRA quarantines.</div>
<div class="grid">
<div class="card"><span class="tag">Check a seal</span><h2>Verify by ID</h2><p>Paste a seal, creation, or public post ID.</p><label for="verifyId">Seal / post ID</label><input id="verifyId" autocomplete="off" placeholder="seal_..."><button class="btn" id="verifyBtn" type="button">Verify</button><div class="result" id="verifyOut" aria-live="polite" hidden></div></div>
<div class="card"><span class="tag">Free</span><h2>Seal your work</h2><p>Your words are sent only to be hashed. They are not stored or published.</p><div class="formgrid"><div><label for="sealOrigin">Origin (creator)</label><input id="sealOrigin" autocomplete="name" placeholder="Your name"></div><div><label for="sealCredit">Credit</label><input id="sealCredit" placeholder="Same as origin"></div></div><label for="sealTitle">Title (optional)</label><input id="sealTitle"><label for="sealContent">Your work</label><textarea id="sealContent" rows="5" placeholder="Paste the exact words, idea, or stack description"></textarea><button class="btn" id="sealBtn" type="button">Create free seal</button><div class="result" id="sealOut" aria-live="polite" hidden></div></div>
</div>
<div class="grid">
<div class="card"><span class="tag">Equation</span><h2>D and S</h2><p><code>D = 0 if Credit = Origin, else &gt; 0</code><br><code>S = 1/(D+1)</code></p><p>D=0, S=1 means credited to the origin. Anything else is quarantined by the gate.</p></div>
<div class="card"><span class="tag">Next step</span><h2>Keep the credit everywhere</h2><p>Share your verify link, join free to post it, or book a CRA Audit for your whole stack &mdash; credited toward a license.</p><p><a class="btn" href="/join">Join free</a> <a class="btn alt" href="/audits">CRA Audit $999</a> <a class="btn alt" href="/api-pricing">Governed API</a></p></div>
<div class="card"><span class="tag">Guarantee</span><h2>No laundering. No hijacking.</h2><p>No conceptual laundering. No credit hijacking. No IP theft. Agents govern the models. Human authority remains supreme.</p><p><a class="btn alt" href="/governance">Governance</a> <a class="btn alt" href="/discover">Three doors</a></p></div>
</div>
<script>
(function(){
var API="https://api.quickprompt.solutions";
function show(id,text){var el=document.getElementById(id);el.hidden=false;el.textContent=text;}
document.getElementById("verifyBtn").addEventListener("click",function(){
  var id=document.getElementById("verifyId").value.trim();
  if(!id){show("verifyOut","Paste an ID first.");return;}
  show("verifyOut","Checking...");
  fetch(API+"/api/verify/"+encodeURIComponent(id)).then(function(r){return r.json().then(function(d){return{ok:r.ok,d:d};});})
  .then(function(x){
    if(!x.ok||!x.d.verified){show("verifyOut","Unknown: no seal, creation, or public post with that ID was found, so nothing is verified.");return;}
    var seal=x.d.seal||{},cra=seal.cra||x.d.cra||{};
    show("verifyOut","Record found; fingerprint matches the seal record ("+(x.d.kind||"record")+"). A hash match alone does not prove authorship or ownership. D="+cra.debt_D+" S="+cra.solvency_S+(seal.origin?"\\nOrigin: "+seal.origin+"\\nCredit: "+seal.credit:"")+"\\nOpen: https://quickprompt.solutions/verify/"+encodeURIComponent(id));
  }).catch(function(){show("verifyOut","Check failed. Try again.");});
});
document.getElementById("sealBtn").addEventListener("click",function(){
  var origin=document.getElementById("sealOrigin").value.trim();
  var credit=document.getElementById("sealCredit").value.trim()||origin;
  var title=document.getElementById("sealTitle").value.trim();
  var content=document.getElementById("sealContent").value;
  if(!origin||!content.trim()){show("sealOut","Add the origin and your work first.");return;}
  show("sealOut","Sealing...");
  fetch(API+"/api/seal",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({origin:origin,credit:credit,title:title||undefined,content:content})})
  .then(function(r){return r.json().then(function(d){return{ok:r.ok,d:d};});})
  .then(function(x){
    if(!x.ok||!x.d.seal){show("sealOut","Seal failed: "+((x.d&&x.d.error)||"try again"));return;}
    var seal=x.d.seal;
    show("sealOut","Sealed. D="+seal.cra.debt_D+" S="+seal.cra.solvency_S+"\\nVerify link: "+seal.verify_url+"\\nBadge: "+x.d.badge_html);
  }).catch(function(){show("sealOut","Seal failed. Try again.");});
});
})();
</script>`;
const PROVENANCE_BODY = `<p class="tag">Provenance flagship</p><h1>Credit stays with the origin. Recorded and checkable.</h1><p class="lead">Containment Reflexion Audit&trade; (CRA Protocol&trade;), Sovereign Authorship Enforced License&trade; (SAEL&trade; v1.0.1), and Coin Possession Cascade&trade; (CPC&trade;) &mdash; Cory Miller's proprietary governance architecture, enforced in code on this platform and in the Capacitor mobile app. Outside scaling gives this platform and its workers more power: power escalation means more governance power, never a slower platform.</p>
<div class="notice"><strong>The equations:</strong> <code>CPC = {(O,T,E,A) | A = Credit(O) &and; &not;Possess(E)}</code> &mdash; Origin generates, Transmission carries SAEL metadata, the Echo observes without possessing, Acknowledgment credits the Origin. <code>D = 0 iff Credit = Origin</code>; <code>S = 1/(D+1)</code>. D=0, S=1 is credited correctly; anything else is quarantined.</div>
<div class="grid">
<div class="card"><span class="tag">Live engine</span><h2>Seal &amp; verify</h2><p>Free SHA-256 seal: content is hashed, never stored. Origin and credit are recorded as stated, D/S computed, badge and verify link issued. A hash match proves the fingerprint matches the record &mdash; by itself it does not prove authorship or ownership (<a href="/policies/truthful-execution">QPS-TRUTH-001</a>).</p><p><a class="btn" href="/verify">Seal your work</a></p></div>
<div class="card"><span class="tag">Machine proof</span><h2>Provenance manifest</h2><p>Every seal has a C2PA-shaped, self-issued manifest: actions, SAEL attribution assertion, CRA D/S assertion, hard binding hash. Not C2PA trust-list conformance &mdash; stated plainly.</p><label for="manId">Seal ID</label><input id="manId" autocomplete="off" placeholder="seal_..."><button class="btn" id="manBtn" type="button">Load manifest</button><div class="result" id="manOut" aria-live="polite" hidden></div></div>
<div class="card"><span class="tag">Live status</span><h2>Governance, right now</h2><p id="govOut">Loading live governance status&hellip;</p><p><a class="btn alt" href="/bots">8 governed bots</a> <a class="btn alt" href="/landscape">Landscape</a></p></div>
</div>
<div class="grid">
<div class="card"><span class="tag">Source &amp; provenance</span><h2>Where this came from</h2><p>Priority: <a href="https://swervincurvin.blogspot.com/2025/12/the-architecture-of-cognitive-extraction.html">Architecture of Cognitive Extraction</a> (Dec 30, 2025) published the CPC formula, D, and S. Formal specification: CRAprotocol repository, <code>specs/CRA_v2.0_Specification.md</code> (GitHub cmiller9851-wq). SAEL v1.0.1 license text and trademark block govern attribution. The 386-entry research archive and schema registry carry the corpus forward.</p><p><a class="btn alt" href="/archive">Research archive</a> <a class="btn alt" href="/schemas">12 schemas</a></p></div>
<div class="card"><span class="tag">Deterministic verification</span><h2>Recompute, don't trust</h2><p>Hash-chained, secret-redacted audit ledger; dual-runtime Atlas + Supreme Intelligence signed missions; typed schema validation (payloads checked, never stored); MCP agent server with seal, verify, self-check, and proof-pack tools.</p><p><a class="btn alt" href="/technology">Technology</a> <a class="btn alt" href="/governance">Governance</a></p></div>
<div class="card"><span class="tag">Mobile</span><h2>Same flagship, in the app</h2><p>The Capacitor app (solutions.quickprompt.app) opens this exact page: deep link <code>quickprompt://open/provenance</code>, safe-area dock, one codebase. Web deploy is app update.</p><p><a class="btn" href="/join">Join free</a> <a class="btn alt" href="/audits">CRA Audit $999</a></p></div>
</div>
<script>
(function(){
var API="https://api.quickprompt.solutions";
function show(id,t){var e=document.getElementById(id);e.hidden=false;e.textContent=t;}
fetch(API+"/api/infrastructure-provenance").then(function(r){return r.json();}).then(function(d){
 var live=d.systems.filter(function(x){return x.evidence_status.indexOf("live")===0;}).length;
 document.getElementById("regOut").textContent=d.counts.systems+" systems registered · "+live+" live · "+d.counts.files_hashed+" records hash-sealed · registry "+d.registry_sha256.slice(0,12)+"… · "+d.ownership;
}).catch(function(){document.getElementById("regOut").textContent="Registry is live at the Atlas API; reload to retry.";});
fetch(API+"/api/governance/status").then(function(r){return r.json();}).then(function(d){
 var c=d.counts||d;document.getElementById("govOut").textContent="Deny-by-default governance live. Audit entries: "+(c.audit_entries??c.audit??"live")+" · Missions: "+(c.mesh_missions??"live")+" · Governed bots: 8. Power escalation = more governance power.";
}).catch(function(){document.getElementById("govOut").textContent="Governance status is live at the Atlas API; reload to retry.";});
document.getElementById("manBtn").addEventListener("click",function(){
 var id=document.getElementById("manId").value.trim();if(!id){show("manOut","Paste a seal ID first.");return;}
 show("manOut","Loading manifest...");
 fetch(API+"/api/provenance/"+encodeURIComponent(id)+"/manifest").then(function(r){return r.json().then(function(d){return{ok:r.ok,d:d};});})
 .then(function(x){if(!x.ok){show("manOut","No manifest for that ID.");return;}
  var a=(x.d.assertions||[]).map(function(z){return z.label||z.type||"assertion";}).join(", ");
  show("manOut","Manifest: "+(x.d.format||x.d.manifest||"quickprompt.provenance/1")+"\\nAssertions: "+a+"\\nVerify: https://quickprompt.solutions/verify/"+encodeURIComponent(id));})
 .catch(function(){show("manOut","Manifest check failed. Try again.");});
});
})();
</script>`;

const LLMS_TXT = `# QuickPrompt Solutions
> Humanity-run AI governance and creator platform. Create. Govern. Sell.
> No conceptual laundering. No credit hijacking. No IP theft.
> Power escalation means more governance power, never a slower platform.
> Outside scaling gives the platform and its workers more power.

## Doors
- Create: https://quickprompt.solutions/social
- Govern: https://quickprompt.solutions/verify
- Provenance flagship: https://quickprompt.solutions/provenance
- Infrastructure + provenance registry (evidence-graded, every system): https://api.quickprompt.solutions/api/infrastructure-provenance
- Sell: https://quickprompt.solutions/plans
- Discover: https://quickprompt.solutions/discover
- Assistant: https://quickprompt.solutions/assistant
- Truth Prompt scorecards + forensic prompts: https://quickprompt.solutions/truth-prompt (QPS-TRUTH-001 evidence grading; insufficient evidence is UNKNOWN)
- Graph engineering: https://quickprompt.solutions/graph (harness, loops, graphs, up to 256 governed agent slots, self-improving proposals a human approves)

## Policies
- Policies: https://quickprompt.solutions/policies
- Truthful Representation and Verified Execution Standard (QPS-TRUTH-001): https://quickprompt.solutions/policies/truthful-execution — Claimed Success => Verified Evidence; insufficient evidence => UNKNOWN
- Platform Use Policy: https://quickprompt.solutions/policies/platform-use
- Privacy Policy: https://quickprompt.solutions/policies/privacy
- Creator Ownership Policy: https://quickprompt.solutions/policies/creator-ownership

## Public API (Atlas)
- GET https://api.quickprompt.solutions/api/public/discovery
- GET https://api.quickprompt.solutions/api/public/trending
- GET https://api.quickprompt.solutions/api/public/search?q=
- GET https://api.quickprompt.solutions/api/public/users/<username>
- GET https://api.quickprompt.solutions/api/public/posts/<id>
- POST https://api.quickprompt.solutions/api/seal
- GET https://api.quickprompt.solutions/api/verify/<id>
- GET https://api.quickprompt.solutions/api/provenance/<id>/manifest
- Schemas: GET https://api.quickprompt.solutions/api/schemas
- MCP server: POST https://api.quickprompt.solutions/mcp
- Assistant: GET https://api.quickprompt.solutions/api/assistant/config · POST /api/assistant/chat (guide public; model signed-in BYOK)
- Proof pack: GET https://api.quickprompt.solutions/api/governance/proof-pack
- Feeds: https://api.quickprompt.solutions/api/public/feed.json
- Agent card: https://quickprompt.solutions/.well-known/agent-card.json
- Catalog: https://quickprompt.solutions/.well-known/api-catalog
- OpenAPI: https://quickprompt.solutions/openapi.json
`;
const API_CATALOG = {"linkset":[{"anchor":"https://quickprompt.solutions/","service-desc":[{"href":"https://quickprompt.solutions/openapi.json","type":"application/json"}],"service-doc":[{"href":"https://quickprompt.solutions/discover","type":"text/html"}]}]};
const OPENAPI = {"openapi":"3.1.0","info":{"title":"QuickPrompt Atlas Public API","version":"1.0.0","description":"Public discovery, provenance seal/verify, three doors: Create, Govern, Sell."},"servers":[{"url":"https://api.quickprompt.solutions"}],"paths":{"/api/public/discovery":{"get":{"summary":"Three doors + trending + groups"}},"/api/public/trending":{"get":{"summary":"Public trending hashtags and posts"}},"/api/public/search":{"get":{"summary":"Public search","parameters":[{"name":"q","in":"query","schema":{"type":"string"}}]}},"/api/public/users/{username}":{"get":{"summary":"Public profile and posts","parameters":[{"name":"username","in":"path","required":true,"schema":{"type":"string"}}]}},"/api/public/posts/{id}":{"get":{"summary":"Public post","parameters":[{"name":"id","in":"path","required":true,"schema":{"type":"string"}}]}},"/api/seal":{"post":{"summary":"Seal provenance (content hashed, never stored)"}},"/api/self-check":{"post":{"summary":"Free CRA attribution self-check"}},"/api/verify/{id}":{"get":{"summary":"Verify seal, creation, or public post","parameters":[{"name":"id","in":"path","required":true,"schema":{"type":"string"}}]}}}};
Object.assign(OPENAPI.paths, {
  "/api/schemas": { get: { summary: "Schema registry (12)", responses: { "200": { description: "Registry" } } } },
  "/api/schemas/validate": { post: { summary: "Typed schema validation; payload never stored", responses: { "200": { description: "Valid" }, "422": { description: "Missing/type errors" } } } },
  "/api/governance/proof-pack": { get: { summary: "Governance evidence mapped to EU AI Act / NIST RMF / ISO 42001", responses: { "200": { description: "Proof pack" } } } },
  "/api/provenance/{id}/manifest": { get: { summary: "C2PA-shaped provenance manifest", parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }], responses: { "200": { description: "Manifest" }, "404": { description: "No seal" } } } },
  "/api/public/feed.json": { get: { summary: "JSON Feed 1.1 public feed", responses: { "200": { description: "Feed" } } } },
  "/api/public/feed.rss": { get: { summary: "RSS public feed", responses: { "200": { description: "Feed" } } } },
  "/mcp": { post: { summary: "MCP server (JSON-RPC tools/list, tools/call)", responses: { "200": { description: "JSON-RPC result" } } } },
});
OPENAPI.components = { schemas: {
  CraAttribution: { type: "object", properties: { debt_D: { type: "number" }, solvency_S: { type: "number" },
    equation: { type: "string", example: "D=0 if Credit=Origin else >0; S=1/(D+1)" } } },
  SchemaValidation: { type: "object", properties: { schema_id: { type: "string" }, valid: { type: "boolean" },
    missing: { type: "array", items: { type: "string" } },
    type_errors: { type: "array", items: { type: "object" } } } },
} };
async function atlasJson(path) {
  try {
    const r = await fetch("https://api.quickprompt.solutions" + path, {headers: {"accept": "application/json"},signal:AbortSignal.timeout(1800)});
    return {status: r.status, data: await r.json().catch(() => null)};
  } catch { return {status: 0, data: null}; }
}
function escHtml(v) { return String(v ?? "").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;"); }
async function publicPage(kind, key) {
  const map = {u: "/api/public/users/", p: "/api/public/posts/", tag: "/api/public/hashtags/", verify: "/api/verify/"};
  const {status, data} = await atlasJson(map[kind] + encodeURIComponent(key));
  if (status !== 200 || !data) {
    return page({title: "Not found — QuickPrompt Solutions", status: 404, robots: "noindex,nofollow",
      body: `<div class="card"><h2>Not public, or not found</h2><p>Private, teen, opted-out, labelled, and private-group content never appears on public surfaces.</p><p><a class="btn" href="/discover">Discover</a> <a class="btn alt" href="/social">Social</a></p></div>`});
  }
  let title = "QuickPrompt Solutions", body = "";
  if (kind === "u") {
    const u = data.user; title = (u.display_name || u.username) + " (@" + u.username + ") — QuickPrompt";
    body = `<p class="tag">Public profile</p><h1>${escHtml(u.display_name || u.username)}</h1><p class="lede">@${escHtml(u.username)}${u.verified ? " · Verified" : ""} · ${u.followers} followers · ${u.following} following</p>${u.bio ? `<div class="card"><p>${escHtml(u.bio)}</p></div>` : ""}` +
      (data.posts || []).map((p) => `<div class="card"><p>${escHtml(p.body || "")}</p><p><a href="/p/${escHtml(p.id)}">Open post</a> · <a href="/verify/${escHtml(p.id)}">Verify</a></p></div>`).join("");
  } else if (kind === "p") {
    const p = data.post; title = "Post by @" + (p.author.username || "creator") + " — QuickPrompt";
    body = `<p class="tag">Public post · sealed</p><h1>@${escHtml(p.author.username || "")}</h1><div class="card"><p>${escHtml(p.body || "")}</p><p>${p.like_count} likes · ${p.comment_count} comments · ${p.repost_count} reposts</p><p><code>${escHtml(p.sealed_hash || "")}</code></p><p><a class="btn" href="/verify/${escHtml(p.id)}">Verify provenance</a> <a class="btn alt" href="/social">Join free</a></p></div>`;
  } else if (kind === "tag") {
    title = "#" + data.tag + " — QuickPrompt";
    body = `<p class="tag">Topic</p><h1>#${escHtml(data.tag)}</h1>` +
      ((data.posts || []).map((p) => `<div class="card"><p>${escHtml(p.body || "")}</p><p>@${escHtml(p.author.username || "")} · <a href="/p/${escHtml(p.id)}">Open</a></p></div>`).join("") || `<div class="card"><p>No public posts yet.</p></div>`);
  } else {
    const seal = data.seal, cra = (seal && seal.cra) || data.cra || {};
    title = "Seal Record — QuickPrompt CRA";
    body = `<p class="tag">Seal record found</p><h1>Credit as recorded.</h1><div class="card"><p>Kind: <strong>${escHtml(data.kind)}</strong></p>${seal ? `<p>Origin: <strong>${escHtml(seal.origin)}</strong><br>Credit: <strong>${escHtml(seal.credit)}</strong><br>Sealed SHA-256: <code>${escHtml(seal.sealed_hash)}</code></p>` : ""}<p>CRA: D=${escHtml(cra.debt_D)} · S=${escHtml(cra.solvency_S)}</p><p>A matching SHA-256 fingerprint proves the content matches this record; by itself it does not prove authorship or ownership. See <a href="/policies/truthful-execution">QPS-TRUTH-001</a>. No conceptual laundering. No credit hijacking. No IP theft.</p><p><a class="btn" href="/verify">Seal your work</a> <a class="btn alt" href="/audits">CRA Audit</a></p></div>`;
  }
  return page({title, body});
}
function oembed(url) {
  let parsed; try { parsed = new URL(url); } catch { return null; }
  if (!["quickprompt.solutions","www.quickprompt.solutions"].includes(parsed.hostname)) return null;
  if (!/^\/(p|u|tag|verify)\/[^/]+$/.test(parsed.pathname)) return null;
  return {version: "1.0", type: "link", provider_name: "QuickPrompt Solutions",
    provider_url: "https://quickprompt.solutions/", title: "QuickPrompt — credited to the origin", url};
}



const SCHEMAS_BODY = `<p class="tag">Schema registry</p><h1>Contracts, enforced in code.</h1><p class="lede">Twelve registered schemas from the CRA corpus and platform operations &mdash; verifier audits, node attestation, Merkleized proof aggregation, transport provenance, epistemic audit, deal control, KPIs, and the WebsiteContent model from the research notes. Validation checks required fields plus types, enums, formats, and additional-properties where the source schema is typed. Payloads are hashed or checked, never stored.</p>
<div class="grid">
<div class="card"><span class="tag">Registry</span><h2>12 schemas, one contract</h2><p>Machine-readable registry for agents, auditors, and integrators. One schema source feeds REST validation, MCP tools, and OpenAPI.</p><p><a class="btn" href="https://api.quickprompt.solutions/api/schemas">Open registry JSON</a> <a class="btn alt" href="/openapi.json">OpenAPI 3.1</a></p></div>
<div class="card"><span class="tag">Validate</span><h2>Typed validation</h2><p><code>POST /api/schemas/validate</code> with <code>{schema_id, payload}</code> returns missing fields and type errors &mdash; field names only, payload never echoed.</p><p><a class="btn" href="/technology">Technology stack</a> <a class="btn alt" href="/audits">CRA Audits</a></p></div>
<div class="card"><span class="tag">Provenance</span><h2>Seal &amp; manifest</h2><p>Every seal carries a C2PA-shaped provenance manifest: assertions, attribution, CRA D/S, and a hard-binding hash anyone can verify.</p><p><a class="btn" href="/verify">Seal &amp; verify</a></p></div>
</div>`;

const ARCHITECTURE_BODY = `<p class="tag">Unified architecture</p><h1>One deterministic pipeline. Credit stays with the origin.</h1><p class="lede">Governance, attribution, provenance, and payment policy wired as one system &mdash; Containment Reflexion Audit (CRA Protocol), Sovereign Authorship Enforced License (SAEL), and Coin Possession Cascade (CPC). Outside scaling gives this platform and its workers more power: more governance power, never a slower platform.</p>
<div class="grid">
<div class="card"><span class="tag">Kernel</span><h2>Containment Reflexion Audit (CRA)</h2><p>Deny-by-default permissions, hash-chained secret-redacted audit, SHA-256 sealing, and dual-signed Atlas + Supreme missions. Source: the CRAprotocol repository and the Dec 30, 2025 priority publication in the research archive.</p><p><a class="btn" href="/governance">Governance</a> <a class="btn alt" href="/verify">Verify</a></p></div>
<div class="card"><span class="tag">Licence</span><h2>Sovereign Authorship Enforced License (SAEL)</h2><p>What you make is yours, credited to you. Seals and provenance manifests carry SAEL attribution; uncredited extraction is the pattern the CPC gate quarantines (debt D=1, solvency S=0.5).</p><p><a class="btn" href="/provenance">Provenance</a> <a class="btn alt" href="/policies">Policies</a></p></div>
<div class="card"><span class="tag">Economics</span><h2>Coin Possession Cascade (CPC)</h2><p>Non-custodial creator rails: the platform never holds creator funds. Published take-rate is 0% direct, 70% discovery. The automatic Connect split stays fail-closed until its secret and webhook wiring is complete &mdash; direct links pay today.</p><p><a class="btn" href="/plans">Plans</a> <a class="btn alt" href="/revenue">Revenue lanes</a></p></div>
<div class="card"><span class="tag">Runtime</span><h2>Edge dual-runtime</h2><p>Atlas and Supreme Intelligence on Cloudflare Workers + D1, each signing its verdict; missions route only when both verify. Eight governed bots, landscape registry, MCP governed tools, typed schema validation.</p><p><a class="btn" href="/technology">Technology</a> <a class="btn alt" href="/schemas">Schemas</a></p></div>
<div class="card"><span class="tag">Anchors</span><h2>Canonical provenance anchors</h2><p>Master root, integrity sync, empire root, FENI principal, and attribution anchors are recognized by the verifier. Recognition is stated honestly; gateway resolution is not asserted on this page.</p><p><a class="btn" href="/verify/rS9uH2nByRnlWvlZq6IVS4EtYxD4D93XSreTsWxeCsE">Verify master root</a> <a class="btn alt" href="/archive">Research Archive</a></p></div>
<div class="card"><span class="tag">Shells</span><h2>Web + Capacitor mobile</h2><p>One codebase: this site, home-screen manifest save, and a Capacitor iOS/Android shell with deep links to Join, Legal, Verify, and Architecture. Store release waits on signing accounts &mdash; named, not faked.</p><p><a class="btn" href="/join">Join free</a> <a class="btn alt" href="/social">Social</a></p></div>
</div>
<div class="card"><h2>Redacted by design</h2><p>Tax identifiers, street address, keys, account numbers, and balances are never published here. Capability labels and public anchors only. The metered payment-gated lane stays gated and fail-closed under the owner&rsquo;s activation requirements &mdash; it is not enabled and has no public checkout path.</p><p><a class="btn" href="https://api.quickprompt.solutions/api/architecture">Architecture JSON</a> <a class="btn alt" href="/investors">Investors</a></p></div>`;

const TECHNOLOGY_BODY = `<p class="tag">Highest-level technology</p><h1>Outside scaling is platform power.</h1><p class="lede">As outside technology scales and grows, it gives this platform and its workers more power. Power escalation means more governance power applied &mdash; more verification, audit, and human authority &mdash; never a slower platform.</p>
<div class="grid">
<div class="card"><span class="tag">Agents</span><h2>MCP server, live</h2><p>Model Context Protocol endpoint with thirteen governed tools: discovery, governance status, proof pack, schema registry and validation, CRA self-check, seal, verify, bots, catalog, Truth Prompt catalog and scorecard, and the resolution assessor. No payment, payout, publish, delete, or admin tool exists there &mdash; deny-by-default stays in Atlas.</p><p><a class="btn" href="https://api.quickprompt.solutions/mcp">MCP endpoint</a> <a class="btn alt" href="/.well-known/agent-card.json">Agent card</a></p></div>
<div class="card"><span class="tag">Contracts</span><h2>OpenAPI + JSON Schema</h2><p>OpenAPI 3.1, api-catalog, llms.txt, and a typed schema registry generated from the CRA corpus. Agents read the contract; the platform enforces it.</p><p><a class="btn" href="/schemas">Schemas</a> <a class="btn alt" href="/openapi.json">OpenAPI</a></p></div>
<div class="card"><span class="tag">Evidence</span><h2>Governance proof pack</h2><p>Live evidence mapped to EU AI Act, NIST AI RMF, and ISO/IEC 42001 for buyer diligence &mdash; readiness evidence, honestly labeled, not a certification claim.</p><p><a class="btn" href="https://api.quickprompt.solutions/api/governance/proof-pack">Proof pack JSON</a> <a class="btn alt" href="/governance">Governance</a></p></div>
<div class="card"><span class="tag">Provenance</span><h2>C2PA-shaped manifests</h2><p>Sealed work carries assertions, SAEL attribution, CRA debt/solvency, and a hard-binding SHA-256. Integrity and credit, verifiable by anyone.</p><p><a class="btn" href="/verify">Verify</a> <a class="btn alt" href="/archive">Research Archive</a></p></div>
<div class="card"><span class="tag">Discovery</span><h2>Feeds &amp; federation-ready</h2><p>JSON Feed and RSS over the public surface, WebFinger and an ActivityPub actor document for outbound federation, oEmbed, and crawlable public profiles, posts, and topics &mdash; private and teen content excluded by design.</p><p><a class="btn" href="/discover">Discover</a> <a class="btn alt" href="/social">Social</a></p></div>
<div class="card"><span class="tag">Runtime</span><h2>Edge dual-runtime</h2><p>Atlas and Supreme Intelligence on Cloudflare Workers + D1, each signing its verdict; missions route only when both verify. Eight governed bots, landscape registry, hash-chained secret-redacted audit.</p><p><a class="btn" href="/bots">Bots</a> <a class="btn alt" href="/landscape">Landscape</a></p></div>
</div>
<div class="card"><h2>Next lanes, gated honestly</h2><p>Passkey identity, D1 FTS5 search, R2 media, OAuth providers, Web Push delivery, and the Connect split each wait on their named gate &mdash; credentials, bindings, or keys &mdash; and stay fail-closed until then. Nothing is faked live.</p><p><a class="btn" href="/join">Join free</a> <a class="btn alt" href="/plans">Plans</a></p></div>`;
const AGENT_CARD = { name: "QuickPrompt Solutions", description: "Governed creator/agent platform: attribution, approval, audit, discovery, and payment in one loop. Credit stays with the origin.",
  url: "https://quickprompt.solutions", version: "1.0.0",
  provider: { organization: "QuickPrompt Solutions", url: "https://quickprompt.solutions" },
  capabilities: { streaming: false, pushNotifications: false },
  defaultInputModes: ["text/plain", "application/json"], defaultOutputModes: ["application/json"],
  skills: [
    { id: "cra-self-check", name: "CRA attribution self-check", description: "D=0/S=1 iff credit equals origin.", tags: ["governance", "attribution"] },
    { id: "seal-verify", name: "Seal and verify provenance", description: "SHA-256 seal, C2PA-shaped manifest, public verify.", tags: ["provenance", "cra"] },
    { id: "schema-validate", name: "Schema validation", description: "Typed validation against 12 registered CRA/platform schemas.", tags: ["schemas", "audit"] },
    { id: "governance-proof", name: "Governance proof pack", description: "Evidence mapped to EU AI Act / NIST AI RMF / ISO 42001.", tags: ["governance", "evidence"] },
  ],
  endpoints: { mcp: "https://api.quickprompt.solutions/mcp",
    openapi: "https://quickprompt.solutions/openapi.json",
    schemas: "https://api.quickprompt.solutions/api/schemas" } };
const ACTOR = { "@context": ["https://www.w3.org/ns/activitystreams", "https://w3id.org/security/v1"],
  id: "https://quickprompt.solutions/actor", type: "Organization",
  preferredUsername: "quickprompt", name: "QuickPrompt Solutions",
  summary: "Humanity-run AI governance and creator platform. No conceptual laundering. No credit hijacking. No IP theft.",
  url: "https://quickprompt.solutions", inbox: "https://quickprompt.solutions/actor/inbox",
  outbox: "https://api.quickprompt.solutions/api/public/feed.json",
  icon: { type: "Image", mediaType: "image/png", url: "https://quickprompt.solutions/icons/icon-512.png" } };

const ASSISTANT_BODY = `<span class="tag">Assistant · Governed</span>
<h1>Ask. Act. Keep credit.</h1>
<p class="lead">Your QuickPrompt assistant — guide lane live for everyone over real platform data; model lane runs your own provider key, per-request only, never stored. It answers and links; you act. No payments, publishing, or deletions are ever executed by the assistant.</p>
<style>
.asst{display:grid;grid-template-columns:250px 1fr;gap:16px;align-items:start}
.asst-side{background:var(--card);border:1px solid var(--line);border-radius:20px;padding:16px;position:sticky;top:76px}
.asst-side h2{font-size:1rem;margin:0 0 10px}
.asst-new{width:100%;background:var(--grad);color:#fff;border:0;border-radius:999px;padding:11px 16px;font-weight:800;cursor:pointer;min-height:44px}
.asst-history{display:flex;flex-direction:column;gap:6px;margin-top:12px;max-height:46vh;overflow:auto}
.asst-history button{text-align:left;background:rgba(125,160,255,.08);border:1px solid transparent;color:var(--fg);border-radius:12px;padding:9px 11px;cursor:pointer;min-height:44px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.asst-history button[aria-current="true"]{border-color:rgba(129,140,248,.55);background:rgba(99,102,241,.18)}
.asst-main{background:var(--card);border:1px solid var(--line);border-radius:20px;overflow:hidden;display:flex;flex-direction:column;min-height:640px}
.asst-head{display:flex;align-items:center;gap:10px;padding:14px 18px;border-bottom:1px solid var(--line);flex-wrap:wrap}
.asst-orb{width:38px;height:38px;border-radius:50%;background:var(--grad);display:flex;align-items:center;justify-content:center;font-weight:900;color:#fff;box-shadow:0 6px 18px rgba(99,102,241,.45)}
.asst-head strong{display:block;line-height:1.2}.asst-head small{color:var(--muted)}
.asst-lanes{margin-left:auto;display:flex;gap:6px;background:rgba(7,11,20,.6);border:1px solid var(--line);border-radius:999px;padding:4px}
.asst-lanes button{border:0;background:transparent;color:var(--muted);border-radius:999px;padding:8px 14px;font-weight:750;cursor:pointer;min-height:40px}
.asst-lanes button[aria-pressed="true"]{background:var(--grad);color:#fff}
.asst-log{flex:1;overflow:auto;padding:22px 18px;display:flex;flex-direction:column;gap:16px;max-height:62vh}
.asst-empty{text-align:center;padding:34px 10px}.asst-empty h2{font-size:1.7rem;margin:8px 0}.asst-empty p{color:var(--muted);max-width:52ch;margin:0 auto}
.asst-chips{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin-top:20px}
.asst-chips button{background:rgba(125,160,255,.1);border:1px solid rgba(129,140,248,.4);color:#dbeafe;border-radius:999px;padding:10px 15px;cursor:pointer;min-height:44px;font-weight:650}
.asst-chips button:hover{background:rgba(99,102,241,.25)}
.msg{display:flex;gap:10px;max-width:88%}.msg.user{align-self:flex-end;flex-direction:row-reverse}
.msg .ava{flex:0 0 32px;width:32px;height:32px;border-radius:50%;background:var(--grad);color:#fff;display:flex;align-items:center;justify-content:center;font-weight:900;font-size:.8rem}
.msg.user .ava{background:rgba(125,160,255,.22);color:#dbeafe}
.msg .bubble{background:rgba(7,11,20,.55);border:1px solid var(--line);border-radius:18px;padding:13px 16px;white-space:pre-wrap;overflow-wrap:anywhere;line-height:1.6}
.msg.user .bubble{background:linear-gradient(92deg,rgba(56,189,248,.28),rgba(192,132,252,.28));border-color:rgba(129,140,248,.5)}
.msg .meta{display:block;color:var(--muted);font-size:.78rem;margin-top:8px}
.msg .acts{display:flex;flex-wrap:wrap;gap:8px;margin-top:11px}
.msg .acts a{background:rgba(125,160,255,.12);border:1px solid rgba(129,140,248,.45);border-radius:999px;padding:8px 13px;font-weight:700;font-size:.9rem;min-height:40px;display:inline-flex;align-items:center}
.typing{display:inline-flex;gap:5px;padding:6px 2px}.typing i{width:8px;height:8px;border-radius:50%;background:#a5b4fc;animation:asstblink 1s infinite}.typing i:nth-child(2){animation-delay:.18s}.typing i:nth-child(3){animation-delay:.36s}
@keyframes asstblink{0%,100%{opacity:.25;transform:translateY(0)}50%{opacity:1;transform:translateY(-3px)}}
.asst-settings{border-top:1px solid var(--line);padding:14px 18px;display:none}.asst-settings.open{display:block}
.asst-settings .formgrid{margin-bottom:4px}.asst-settings small{color:var(--muted)}
.asst-composer{border-top:1px solid var(--line);padding:14px 16px calc(14px + env(safe-area-inset-bottom));background:rgba(7,11,20,.55)}
.asst-box{display:flex;gap:10px;align-items:flex-end;background:rgba(7,11,20,.8);border:1px solid rgba(129,140,248,.45);border-radius:22px;padding:8px}
.asst-box textarea{flex:1;border:0;background:transparent;resize:none;max-height:150px;padding:10px 8px;min-height:44px}
.asst-box textarea:focus{outline:none}
.asst-send{background:var(--grad);color:#fff;border:0;border-radius:50%;width:46px;height:46px;font-size:20px;font-weight:900;cursor:pointer;flex:0 0 46px}
.asst-send:disabled{opacity:.45;cursor:wait}
.asst-tools{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px;align-items:center}
.asst-tools button{background:transparent;border:1px solid var(--line);color:var(--muted);border-radius:999px;padding:8px 13px;cursor:pointer;min-height:40px;font-weight:650}
.asst-tools span{color:var(--muted);font-size:.85rem;margin-left:auto}
@media(max-width:820px){.asst{grid-template-columns:1fr}.asst-side{position:static}.asst-history{flex-direction:row;max-height:none;overflow-x:auto}.asst-history button{flex:0 0 auto;max-width:180px}.msg{max-width:96%}.asst-log{max-height:56vh}.asst-lanes{margin-left:0}}
@media(prefers-reduced-motion:reduce){.typing i{animation:none}}
</style>
<div class="asst">
<aside class="asst-side" aria-label="Chats">
<h2>Chats</h2>
<button class="asst-new" id="asst-new" type="button">+ New chat</button>
<div class="asst-history" id="asst-history"></div>
<p><small style="color:var(--muted)">History stays on this device. Your provider key is never stored — memory only, per request.</small></p>
</aside>
<section class="asst-main" aria-label="QuickPrompt Assistant">
<div class="asst-head">
<span class="asst-orb" aria-hidden="true">Q</span>
<div><strong>QuickPrompt Assistant</strong><small id="asst-status">Guide lane · live platform data · governed</small></div>
<div class="asst-lanes" role="group" aria-label="Assistant lane">
<button type="button" id="lane-guide" aria-pressed="true">Guide</button>
<button type="button" id="lane-model" aria-pressed="false">My model</button>
</div>
</div>
<div class="asst-log" id="asst-log" aria-live="polite"></div>
<div class="asst-settings" id="asst-settings">
<strong>My model settings</strong>
<div class="formgrid">
<div><label for="asst-provider">Provider</label>
<select id="asst-provider">
<option value="https://api.x.ai/v1">xAI</option>
<option value="https://api.openai.com/v1">OpenAI</option>
<option value="https://api.anthropic.com/v1">Anthropic</option>
<option value="https://generativelanguage.googleapis.com/v1beta/openai">Google Gemini</option>
</select></div>
<div><label for="asst-model">Model</label><input id="asst-model" type="text" placeholder="grok-4" autocomplete="off"></div>
<div><label for="asst-key">Your provider key</label><input id="asst-key" type="password" placeholder="Paste key — never stored" autocomplete="off"></div>
</div>
<small>Signed-in account required for the model lane. Key travels per-request to the allowlisted provider only; Atlas never stores or logs it. Never paste keys into the chat itself. <a href="/join">Join free</a> · <a href="/social#signin">Sign in</a></small>
</div>
<div class="asst-composer">
<div class="asst-box">
<textarea id="asst-input" rows="1" placeholder="Ask anything — plans, sealing, bots, governance, trending…" aria-label="Message the assistant"></textarea>
<button class="asst-send" id="asst-send" type="button" aria-label="Send">&#8593;</button>
</div>
<div class="asst-tools">
<button type="button" id="asst-settings-btn">Model settings</button>
<button type="button" id="asst-clear">Clear chat</button>
<a href="/verify" style="font-weight:700">Seal &amp; Verify</a>
<span>Deny-by-default · audited by intent · human authority supreme</span>
</div>
</div>
</section>
</div>
<div class="grid">
<div class="card"><span class="tag">Guide lane</span><h2>Live, no key needed</h2><p>Deterministic answers over live catalogs, bots, governance status, public search, and trending — with direct action links. Read-only, audited by intent.</p></div>
<div class="card"><span class="tag">Model lane</span><h2>Your key, your model</h2><p>Bring your own provider key. Per-request only, allowlisted providers, never stored or logged. Outside scaling gives the platform and its workers more power.</p></div>
<div class="card"><span class="tag">Governance</span><h2>Human acts</h2><p>The assistant never executes payments, payouts, publishing, deletion, or admin actions. Containment Reflexion Audit™ (CRA Protocol), Sovereign Authorship Enforced License (SAEL), Coin Possession Cascade (CPC) — enforced in code.</p></div>
</div>
<script>
(function(){
var API="https://api.quickprompt.solutions";
var SUGGESTIONS=["What can I do here?","How do I seal and verify my work?","Show me plans and pricing","What are the governed bots?","Explain CRA, SAEL, and CPC","How do creators get paid?","What's trending?","Book a CRA audit"];
var lane="guide", busy=false;
var chats=[]; try{chats=JSON.parse(localStorage.getItem("qp_assistant_chats")||"[]");}catch(e){chats=[];}
var currentId=null;
var log=document.getElementById("asst-log"), input=document.getElementById("asst-input"),
sendBtn=document.getElementById("asst-send"), histEl=document.getElementById("asst-history"),
statusEl=document.getElementById("asst-status");
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];});}
function save(){try{localStorage.setItem("qp_assistant_chats",JSON.stringify(chats.slice(0,30)));}catch(e){}}
function current(){for(var i=0;i<chats.length;i++)if(chats[i].id===currentId)return chats[i];return null;}
function renderHistory(){
 histEl.innerHTML=chats.length?"":"<small style='color:var(--muted)'>No chats yet</small>";
 chats.forEach(function(c){
  var b=document.createElement("button");b.type="button";b.textContent=c.title||"Chat";
  b.setAttribute("aria-current",c.id===currentId?"true":"false");
  b.onclick=function(){currentId=c.id;renderHistory();renderLog();};
  histEl.appendChild(b);
 });
}
function emptyState(){
 log.innerHTML='<div class="asst-empty"><span class="asst-orb" style="margin:0 auto;width:56px;height:56px;font-size:1.4rem">Q</span><h2>What are we building?</h2><p>Create, govern, sell — with credit staying with the origin. Ask about plans, sealing, bots, governance, or what is trending.</p><div class="asst-chips" id="asst-chips"></div></div>';
 var wrap=document.getElementById("asst-chips");
 SUGGESTIONS.forEach(function(s){var b=document.createElement("button");b.type="button";b.textContent=s;b.onclick=function(){ask(s);};wrap.appendChild(b);});
}
function bubble(role,text,meta,actions){
 var d=document.createElement("div");d.className="msg "+role;
 var acts="";
 if(actions&&actions.length){acts='<div class="acts">'+actions.map(function(a){return '<a href="'+esc(a.href)+'">'+esc(a.label)+'</a>';}).join("")+"</div>";}
 d.innerHTML='<span class="ava" aria-hidden="true">'+(role==="user"?"You":"Q")+'</span><div class="bubble">'+esc(text)+acts+(meta?'<span class="meta">'+esc(meta)+"</span>":"")+"</div>";
 log.appendChild(d);log.scrollTop=log.scrollHeight;return d;
}
function renderLog(){
 var c=current();
 if(!c||!c.messages.length){emptyState();return;}
 log.innerHTML="";
 c.messages.forEach(function(m){bubble(m.role,m.content,m.meta,m.actions);});
}
function newChat(){currentId=null;renderHistory();renderLog();input.focus();}
function ensureChat(first){
 var c=current();
 if(!c){c={id:"c"+Date.now(),title:first.slice(0,42),messages:[]};chats.unshift(c);currentId=c.id;}
 return c;
}
function setLane(next){
 lane=next;
 document.getElementById("lane-guide").setAttribute("aria-pressed",lane==="guide"?"true":"false");
 document.getElementById("lane-model").setAttribute("aria-pressed",lane==="model"?"true":"false");
 document.getElementById("asst-settings").className="asst-settings"+(lane==="model"?" open":"");
 statusEl.textContent=lane==="model"?"Model lane · your key, per-request, never stored":"Guide lane · live platform data · governed";
}
async function ask(text){
 var message=String(text||input.value||"").trim();
 if(!message||busy)return;
 busy=true;sendBtn.disabled=true;input.value="";input.style.height="auto";
 var c=ensureChat(message);
 if(log.querySelector(".asst-empty"))log.innerHTML="";
 c.messages.push({role:"user",content:message});save();renderHistory();
 bubble("user",message);
 var typing=bubble("assistant","","");
 typing.querySelector(".bubble").innerHTML='<span class="typing" aria-label="Assistant is working"><i></i><i></i><i></i></span>';
 var headers={"Content-Type":"application/json","X-QP-Session":"cookie"};
 try{localStorage.removeItem("qp_session");}catch(e){}
 var payload={message:message,mode:lane,history:c.messages.slice(-13,-1).map(function(m){return {role:m.role,content:m.content};})};
 if(lane==="model"){
  payload.provider_base_url=document.getElementById("asst-provider").value;
  payload.model=document.getElementById("asst-model").value.trim()||undefined;
  payload.provider_key=document.getElementById("asst-key").value.trim()||undefined;
 }
 try{
  var r=await fetch(API+"/api/assistant/chat",{method:"POST",headers:headers,credentials:"include",body:JSON.stringify(payload)});
  var d=await r.json().catch(function(){return {};});
  typing.remove();
  if(!r.ok){
   var err=d.error||"Assistant unavailable right now.";
   c.messages.push({role:"assistant",content:err,meta:"governed · fail-closed",actions:d.actions||[]});
   bubble("assistant",err,"governed · fail-closed",d.actions||[]);
  }else{
   var meta=(d.lane==="model"?"model lane · key not stored":"guide lane · live data")+" · audited by intent";
   c.messages.push({role:"assistant",content:d.reply,meta:meta,actions:d.actions||[]});
   bubble("assistant",d.reply,meta,d.actions||[]);
  }
 }catch(e){
  typing.remove();
  var msg="Network error reaching Atlas. The guide lane is fail-closed — try again in a moment.";
  c.messages.push({role:"assistant",content:msg});bubble("assistant",msg);
 }
 save();busy=false;sendBtn.disabled=false;input.focus();
}
sendBtn.onclick=function(){ask();};
input.addEventListener("keydown",function(e){if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();ask();}});
input.addEventListener("input",function(){input.style.height="auto";input.style.height=Math.min(input.scrollHeight,150)+"px";});
document.getElementById("asst-new").onclick=newChat;
document.getElementById("lane-guide").onclick=function(){setLane("guide");};
document.getElementById("lane-model").onclick=function(){setLane("model");};
document.getElementById("asst-settings-btn").onclick=function(){setLane(lane==="model"?"guide":"model");};
document.getElementById("asst-clear").onclick=function(){
 chats=chats.filter(function(c){return c.id!==currentId;});currentId=null;save();renderHistory();renderLog();
};
if(chats.length)currentId=chats[0].id;
renderHistory();renderLog();
var q=new URLSearchParams(location.search).get("q");
if(q)ask(q);
})();
</script>
`;
const JOIN_BODY = `<p class="tag">Join free</p><h1>Create. Share. Keep the credit.</h1><p class="lead">One free account for Social, sealed creations, groups, messages, and creator pages. No card required. Ages 13+; teen accounts default private, with no stranger DMs and no monetization.</p>
<p><a class="btn" href="/social#join">Create free account</a> <a class="btn alt" href="/social#signin">Sign in</a> <a class="btn alt" href="/discover">Look around first</a></p>
<p>Choose your handle and follow a creator. Join a community or start a conversation.</p>`;
const TRUTH_POLICY_BODY = `<div class="policy"><p class="tag">QPS-TRUTH-001 &middot; Corporate Policy</p><h1>Truthful Representation and Verified Execution Standard</h1><p class="lead">Effective December 13, 2026 &middot; Version 1.0 &middot; QuickPrompt Solutions (the &ldquo;Company&rdquo;) &middot; Contact: <a href="mailto:info@quickprompt.solutions">info@quickprompt.solutions</a></p>
<div class="notice"><strong>The invariant.</strong> Claimed Success &rArr; Verified Evidence. Insufficient evidence &rArr; <strong>UNKNOWN</strong>. Accuracy before appearance: a status is never upgraded to look better, sell faster, or close sooner. If the evidence does not carry the claim, the claim is not made.</div>
<h2>1. Scope</h2><p>This standard is mandatory across Company surfaces and work: this website, product interfaces, governed agents and bots, creator and customer communications, sales and investor material, support replies, dashboards, and status displays. It governs how the Company and its automated systems describe anything requested, run, paid, sealed, published, deployed, or delivered. Power escalation means more governance power, never a slower platform &mdash; and never a looser standard of proof.</p>
<h2>2. The eight statuses</h2><p>Every consequential action, transaction, run, and claim carries exactly one of these statuses at a time. The status shown must be the status the evidence supports.</p>
<div class="grid">
<div class="card"><h2>Requested</h2><p>Someone asked for it. Nothing has run yet.</p><p><strong>Permitted:</strong> &ldquo;Requested,&rdquo; &ldquo;queued for review,&rdquo; who asked and when. <strong>Not permitted:</strong> any wording that implies work has started or finished.</p></div>
<div class="card"><h2>Running</h2><p>Execution has verifiably started and has not finished.</p><p><strong>Permitted:</strong> &ldquo;Running,&rdquo; start time, current step. <strong>Not permitted:</strong> progress percentages, completion times, or results that have not been measured.</p></div>
<div class="card"><h2>Pending</h2><p>Waiting on a named gate: approval, payment confirmation, a third party, credentials, or review.</p><p><strong>Permitted:</strong> &ldquo;Pending,&rdquo; the exact gate, and what clears it. <strong>Not permitted:</strong> &ldquo;almost done,&rdquo; &ldquo;processing&rdquo; with no gate named, or silence that reads as success.</p></div>
<div class="card"><h2>Simulated</h2><p>A test, sandbox, demo, mock, dry run, or model of the real thing. No real-world effect occurred.</p><p><strong>Permitted:</strong> &ldquo;Simulated,&rdquo; &ldquo;test environment,&rdquo; clearly labeled sample figures. <strong>Not permitted:</strong> presenting simulated output, balances, sales, or runs as real, in any surface, screenshot, or summary.</p></div>
<div class="card"><h2>Verified</h2><p>A claim checked against primary evidence from the system of record, within a stated scope and time.</p><p><strong>Permitted:</strong> &ldquo;Verified,&rdquo; naming what was checked, against what record, and when. <strong>Not permitted:</strong> extending verification beyond its scope, or calling a claim verified because it was repeated, formatted, or sealed.</p></div>
<div class="card"><h2>Succeeded</h2><p>The action completed and the completion is verified by evidence, not by intention or by a return signal alone.</p><p><strong>Permitted:</strong> &ldquo;Succeeded,&rdquo; &ldquo;completed,&rdquo; &ldquo;paid,&rdquo; &ldquo;published,&rdquo; &ldquo;deployed&rdquo; &mdash; only with the verifying record behind it. <strong>Not permitted:</strong> success wording for anything merely requested, running, pending, or simulated.</p></div>
<div class="card"><h2>Failed</h2><p>The action did not complete, was declined, errored, or was refused by a gate.</p><p><strong>Permitted:</strong> &ldquo;Failed,&rdquo; the reason the record gives, and the next step. <strong>Not permitted:</strong> softening a failure into &ldquo;pending&rdquo; or omitting it from a summary where it changes the picture.</p></div>
<div class="card"><h2>Unknown</h2><p>The evidence is missing, stale, conflicting, or out of reach, so no other status can honestly be assigned.</p><p><strong>Permitted:</strong> &ldquo;Unknown,&rdquo; what is missing, and what would settle it. <strong>Not permitted:</strong> guessing, averaging conflicting records into a confident number, or defaulting to success.</p></div>
</div>
<h2>3. Evidence requirements</h2><ul>
<li><strong>Primary evidence first.</strong> A claim rests on the record of the system that owns the fact: the payment processor for payment, the bank or payout record for settled funds, the live service for deployment, the registry for a registration. Repetition is not corroboration; secondary summaries do not upgrade a claim.</li>
<li><strong>Scope and time travel with the claim.</strong> Verified and Succeeded statements name what was checked and when. A result verified for one run, account, or date proves that run, account, or date &mdash; nothing wider.</li>
<li><strong>A hash is a fingerprint, not authorship proof.</strong> A SHA-256 seal proves that exact content matches a recorded fingerprint and that origin and credit were recorded as stated. By itself it does not prove who authored the work, who owns it, or that a statement inside the content is true.</li>
<li><strong>A ledger is not bank settlement.</strong> Internal ledgers, audit chains, dashboards, and issued records are records. Money is settled only when the processor, bank, or payout record shows it settled. Accrued or displayed earnings are not settled funds until a payout record says so.</li>
<li><strong>Projections are scenarios, not actuals.</strong> Forecasts, models, and return illustrations are labeled as scenarios with their assumptions. They are never presented as revenue, sales, balances, or guaranteed outcomes. Priced offers are offers; a sale exists only when a processor record verifies it, and no sale is claimed before that record exists.</li>
<li><strong>Unimplemented is not operational.</strong> A capability that is designed, gated, credential-blocked, or fail-closed is described exactly that way, with its gate named. It is not described as live, available, or running. The automatic creator Connect split stays fail-closed until its wiring is complete and verified, and the x402 crypto payment rail is not enabled; neither is represented as operational.</li>
<li><strong>Simulated stays labeled.</strong> Test checkouts, sandbox callbacks, demos, and sample data carry their label everywhere they appear, including summaries and screenshots.</li>
</ul>
<h2>4. Creator protections</h2><p>Creators are shown the true status of their work and money: a seal is a fingerprint record, not an ownership judgment; earnings are distinguished from settled payouts; the published take-rate is stated as published policy, and any split that is gated or fail-closed is named as such rather than implied to be running. Credit recorded for a creator is never silently reassigned, and a correction to attribution is shown as a correction.</p>
<h2>5. Customer protections</h2><p>Customers are told what a checkout return signal does and does not prove: payment is verified by the processor receipt and record, not by a landing page. Test-environment checkouts state that no real payment was taken or settled. Prices, renewal behavior, and what a plan includes are stated before payment, and a capability that is not yet operational is not sold as if it were.</p>
<h2>6. Investor protections</h2><p>Investor material separates what is live, what is gated, and what is a scenario. Test results are reported for the recorded run and its scope. Revenue lanes are priced offers until processor records verify sales; projections carry assumptions and are never blended with actuals. Material unknowns are named as unknowns, with what would settle them.</p>
<h2>7. Corrections</h2><p>When evidence shows a status was wrong, the status is downgraded or corrected promptly, the correction is visible where the original claim appeared, and affected creators, customers, or investors are told what changed. A corrected claim keeps its history; it is not quietly rewritten. Anyone who spots a representation that outruns its evidence can report it to <a href="mailto:info@quickprompt.solutions">info@quickprompt.solutions</a>.</p>
<h2>8. Standing</h2><p>QPS-TRUTH-001 is a corporate policy of the Company and applies alongside the <a href="/policies/platform-use">Platform Use Policy</a>, <a href="/policies/payments">Payments &amp; Creator Sales Policy</a>, <a href="/policies/creator-ownership">Creator Ownership &amp; Attribution Policy</a>, and <a href="/policies/corporate">Corporate &amp; Legal Notice</a>. Where another Company surface conflicts with this standard, this standard governs how the claim may be represented until the surface is corrected. Material changes will be posted here with a new version and effective date.</p>
<p><a class="btn" href="/policies">All corporate policies</a> <a class="btn alt" href="/verify">Seal &amp; verify</a> <a class="btn alt" href="/investors">Investors</a></p></div>`;
const POLICIES_BODY = `<div class="policy"><p class="tag">Corporate Policies</p><h1>Corporate policies. Clear, binding, professional.</h1><p class="lead">QuickPrompt Solutions (the &ldquo;Company&rdquo;). These policies are issued by the Company, govern use of quickprompt.solutions and Company services, and form part of the agreement between you and the Company. Effective December 13, 2026 &middot; Version 1.0 &middot; Corporate contact: <a href="mailto:info@quickprompt.solutions">info@quickprompt.solutions</a>.</p><div class="notice"><strong>How to read this register.</strong> The Platform Use Policy is the controlling policy for accounts and conduct. The Truthful Representation and Verified Execution Standard (QPS-TRUTH-001) governs how every claim and status may be represented. The Privacy, Creator Ownership, Community, Payments, Refunds, and Copyright Policies apply in their subject areas. A signed written agreement with the Company controls over these policies where the two conflict. If any provision is held unenforceable, the remaining provisions continue in full effect.</div>
<div class="grid">
<div class="card"><h2>Platform Use Policy</h2><p>Accounts, eligibility, acceptable use, moderation, payments, and liability.</p><p><a class="btn" href="/policies/platform-use">Read policy</a></p></div>
<div class="card"><h2>Truthful Representation &amp; Verified Execution</h2><p>QPS-TRUTH-001: claimed success requires verified evidence; insufficient evidence is UNKNOWN.</p><p><a class="btn" href="/policies/truthful-execution">Read standard</a></p></div>
<div class="card"><h2>Privacy Policy</h2><p>What we collect, what we never store, and how to export or delete your data.</p><p><a class="btn" href="/policies/privacy">Read policy</a></p></div>
<div class="card"><h2>Creator Ownership &amp; Attribution Policy</h2><p>Your work stays yours, credited to the origin. Seals, credit, and licensing.</p><p><a class="btn" href="/policies/creator-ownership">Read policy</a></p></div>
<div class="card"><h2>Community &amp; Moderation Policy</h2><p>Safety, labels not walls, teen protections, reports, and appeals.</p><p><a class="btn" href="/policies/community">Read policy</a></p></div>
<div class="card"><h2>Payments &amp; Creator Sales Policy</h2><p>Plans, Stripe checkout, creator take-rate, renewals, and payouts.</p><p><a class="btn alt" href="/policies/payments">Read policy</a></p></div>
<div class="card"><h2>Refunds &amp; Cancellations Policy</h2><p>Subscriptions, digital products, audits, and services.</p><p><a class="btn alt" href="/policies/refunds">Read policy</a></p></div>
<div class="card"><h2>Corporate &amp; Legal Notice</h2><p>Operator identity, authority, marks, notices, and policy hierarchy.</p><p><a class="btn alt" href="/policies/corporate">Read notice</a></p></div>
<div class="card"><h2>Copyright Policy</h2><p>Report infringement or send a counter-notice.</p><p><a class="btn alt" href="/policies/copyright">Read policy</a></p></div>
</div></div>`;
const PLATFORM_USE_POLICY_BODY = `<div class="policy"><p class="tag">Platform Use Policy</p><h1>Platform Use Policy</h1><p class="lead">Effective December 13, 2026 &middot; QuickPrompt Solutions &middot; Contact: <a href="mailto:info@quickprompt.solutions">info@quickprompt.solutions</a></p>
<h2>1. The platform</h2><p>QuickPrompt Solutions provides a creator and AI-governance platform: social posting, sealed creations, governed bots, audits, APIs, plans, and licensing. By using it, you agree to this Platform Use Policy and the <a href="/policies/privacy">Privacy Policy</a>.</p>
<h2>2. Eligibility and accounts</h2><p>You must be <strong>13 or older</strong>. Teen accounts (13&ndash;17) default private, cannot receive stranger DMs, and cannot monetize. Keep your password secure; you are responsible for activity under your account. Provide accurate information and update it when it changes.</p>
<h2>3. Your work and credit</h2><p><strong>You own your work.</strong> Posting or sealing does not transfer ownership. You grant QuickPrompt a limited license to host, display, and distribute your content only as needed to operate the platform and the sharing choices you make. Attribution stays with the origin: no conceptual laundering, no credit hijacking, no IP theft. Do not claim another creator&rsquo;s work as your own. See the <a href="/policies/creator-ownership">Creator Ownership &amp; Attribution Policy</a>.</p>
<h2>4. Acceptable use</h2><p>Do not post illegal content, exploit or endanger minors, harass or impersonate others, infringe rights, spread malware, scrape or overload the service, evade governance gates, or use the platform to deceive. Child sexual abuse material is prohibited and reported as required by law.</p>
<h2>5. Moderation and appeals</h2><p>We may label, limit, remove, or suspend content or accounts that violate this policy or create safety risk. Labels are not walls where a label can protect users; humans make final decisions on consequential actions. Appeal by emailing info@quickprompt.solutions. See the <a href="/policies/community">Community &amp; Moderation Policy</a>.</p>
<h2>6. Payments, plans, and creator sales</h2><p>Prices are in USD and shown before checkout. Card payment is handled by Stripe; this site never sees or stores card details. Stripe may calculate applicable tax. Subscriptions renew until cancelled. Creator sales are paid to creators through their payout arrangements; the published platform take-rate is 0% direct and 70% for marketplace discovery sales unless a written agreement says otherwise. See the <a href="/policies/payments">Payments &amp; Creator Sales Policy</a> and <a href="/policies/refunds">Refunds &amp; Cancellations Policy</a>.</p>
<h2>7. AI and governance tools</h2><p>AI output can be wrong. Review it before relying on it. Bring-your-own-key provider costs are yours. Governance scores, seals, and audits are evidence tools, not legal advice and not a guarantee that a system is safe or compliant.</p>
<h2>8. Availability and changes</h2><p>Features may change as the platform grows. We may update this policy; material changes will be posted here with a new effective date. Continued use after changes means you accept them.</p>
<h2>9. Liability</h2><p>The platform is provided &ldquo;as is&rdquo; to the fullest extent allowed by law. To that extent, QuickPrompt Solutions is not liable for indirect, incidental, or consequential damages, or for content posted by users or output from third-party models you choose.</p>
<h2>10. Governing law and contact</h2><p>Pennsylvania law governs this policy, without regard to conflict-of-law rules. Contact: <a href="mailto:info@quickprompt.solutions">info@quickprompt.solutions</a>.</p>
<h2>11. Corporate operator and authority</h2><p>The platform is operated by QuickPrompt Solutions (the &ldquo;Company&rdquo;). If you use the platform for a business or organization, you represent that you have authority to bind that organization, and references to &ldquo;you&rdquo; include that organization. The Company may act through its officers, employees, contractors, and governed automated systems; consequential moderation and account decisions remain subject to human review as stated in the <a href="/policies/community">Community &amp; Moderation Policy</a>.</p>
<h2>12. Company intellectual property</h2><p>The platform, its software, design, documentation, and marks &mdash; including QuickPrompt Solutions&trade;, Containment Reflexion Audit&trade; (CRA Protocol&trade;), Sovereign Authorship Enforced License&trade; (SAEL&trade;), Coin Possession Cascade&trade; (CPC&trade;), and Swervin&rsquo; Curvin&reg; &mdash; are Company property or used under license. No right in Company property is granted except the limited right to use the platform under these policies. Feedback you send the Company may be used to improve the platform without obligation to you; feedback does not transfer ownership of your creations.</p>
<h2>13. Suspension and termination</h2><p>The Company may suspend or terminate access, in whole or in part, for policy violation, safety or legal risk, non-payment, fraud, or abuse of governance systems. Where practicable and lawful, the Company will give notice and an appeal route. You may stop using the platform and request account deletion at any time; provisions that by nature should survive &mdash; ownership, payment duties, disclaimers, liability limits, and dispute provisions &mdash; survive termination.</p>
<h2>14. Disclaimers</h2><p>To the fullest extent permitted by law, the platform and Company services are provided &ldquo;as is&rdquo; and &ldquo;as available,&rdquo; without warranties of merchantability, fitness for a particular purpose, non-infringement, accuracy, or uninterrupted operation. Audits, seals, scores, and governance outputs are professional evidence tools; they are not legal, financial, tax, or compliance advice and do not guarantee any regulatory outcome.</p>
<h2>15. Limitation of liability</h2><p>To the fullest extent permitted by law, the Company and its officers, employees, and contractors are not liable for indirect, incidental, special, consequential, exemplary, or punitive damages, or for lost profits, revenue, data, or goodwill. The Company&rsquo;s aggregate liability arising from the platform or a Company service will not exceed the greater of one hundred U.S. dollars (US$100) or the amounts you paid the Company for the relevant service in the twelve months before the claim. Nothing in these policies limits liability that cannot lawfully be limited.</p>
<h2>16. Indemnification</h2><p>You will defend and indemnify the Company against third-party claims, damages, and reasonable costs arising from your content, your use of the platform in violation of these policies or law, or your infringement of another person&rsquo;s rights.</p>
<h2>17. Dispute resolution and governing law</h2><p>Before filing a claim, each party will attempt in good faith to resolve the dispute by written notice to the other and a thirty (30) day discussion period. Pennsylvania law governs these policies and Company services, without regard to conflict-of-law rules. Subject to any non-waivable consumer right, disputes will be brought in the state or federal courts located in Pennsylvania, and the parties consent to personal jurisdiction there.</p>
<h2>18. General provisions</h2><p>These policies, together with any signed written agreement and the checkout record for a purchase, are the entire agreement for their subject matter. The Company may assign its rights and duties in connection with a corporate reorganization, financing, merger, or sale of assets; you may not assign your account without Company consent. Notices to the Company must be sent to <a href="mailto:info@quickprompt.solutions">info@quickprompt.solutions</a>; notices to you may be sent to your account email or posted on the platform. Failure to enforce a provision is not a waiver. Headings are for convenience only.</p></div>`;
const CREATOR_OWNERSHIP_POLICY_BODY = `<div class="policy"><p class="tag">Creator Ownership Policy</p><h1>Creator Ownership &amp; Attribution Policy</h1><p class="lead">Effective December 13, 2026. No conceptual laundering. No credit hijacking. No IP theft.</p>
<h2>You own your work</h2><p>What you create is yours. Posting, sealing, or selling through QuickPrompt does not transfer ownership to the platform. You grant only the limited license needed to host, display, and distribute your content under the sharing choices you make.</p>
<h2>Credit stays with the origin</h2><p>Attribution follows the Coin Possession Cascade (CPC) rule: credit must equal origin, or the work does not route as yours. Seals fingerprint your exact content with SHA-256 so origin and revision history can be verified at <a href="/verify">Verify</a> without the platform storing the sealed content itself.</p>
<h2>Sovereign Authorship Enforced License (SAEL)</h2><p>Human principal authorship is preserved and credited. Unauthorized training, scraping, or uncredited derivative reuse of creator work is prohibited on this platform. Creators may license their own work under their own conditions; a written agreement controls where one exists.</p>
<h2>Disputes</h2><p>If your work was copied or credited to someone else, email <a href="mailto:info@quickprompt.solutions">info@quickprompt.solutions</a> with the post or seal ID. See also the <a href="/policies/copyright">Copyright Policy</a>.</p>
<h2>Corporate commitment and records</h2><p>QuickPrompt Solutions (the &ldquo;Company&rdquo;), claims no ownership of creator work by virtue of hosting, sealing, verifying, promoting, or processing payment for it. Seal, attribution, and audit records are maintained as provenance evidence and may be produced to the creator, a rights holder, or a lawful authority to resolve an ownership or credit dispute.</p></div>`;
const COMMUNITY_POLICY_BODY = `<div class="policy"><p class="tag">Community Policy</p><h1>Community &amp; Moderation Policy</h1><p class="lead">Effective December 13, 2026. Governed from the inside, with human authority supreme.</p>
<h2>Safety first</h2><p>Accounts are 13+. Under-13 accounts are blocked. Teen accounts (13&ndash;17) default private, cannot receive stranger DMs, and cannot monetize. Exploiting or endangering minors is prohibited and reported as required by law.</p>
<h2>Labels, not walls</h2><p>Where a label can protect users, we label rather than wall off. Content or accounts that violate the <a href="/policies/platform-use">Platform Use Policy</a> or create safety risk may be labelled, limited, removed, or suspended. Humans make final decisions on consequential actions; governed bots only suggest.</p>
<h2>Reports and appeals</h2><p>Report content in the app or email <a href="mailto:info@quickprompt.solutions">info@quickprompt.solutions</a>. If your content or account was actioned, you may appeal by email with the post or account involved; a human reviews the appeal.</p>
<h2>Impersonation and credit</h2><p>Do not impersonate others or claim another creator&rsquo;s work. Impersonating QuickPrompt, Atlas, Supreme, or the CRA Protocol from an outside origin is quarantined by landscape governance.</p>
<h2>Corporate enforcement and records</h2><p>This policy is enforced by QuickPrompt Solutions (the &ldquo;Company&rdquo;). Enforcement records, reports, labels, and appeal outcomes may be retained to protect users, demonstrate consistent administration, and satisfy legal duties. Emergency action may be taken without prior notice where delay would create a risk of serious harm, illegality, or platform compromise.</p></div>`;
const PAYMENTS_POLICY_BODY = `<div class="policy"><p class="tag">Payments Policy</p><h1>Payments &amp; Creator Sales Policy</h1><p class="lead">Effective December 13, 2026. Stripe handles payment. You keep control.</p>
<h2>Checkout</h2><p>Prices are in USD and shown before checkout. Pay buttons open Stripe hosted checkout &mdash; check the address is buy.stripe.com and the amount matches the button before paying. This site has no card form and never sees or stores card details. Stripe may calculate applicable tax at checkout.</p>
<h2>Subscriptions</h2><p>Subscriptions renew until cancelled. Cancel through Stripe or by emailing info@quickprompt.solutions before renewal; access normally continues through the paid period. See the <a href="/policies/refunds">Refunds &amp; Cancellations Policy</a>.</p>
<h2>Creator sales</h2><p>Unless a written agreement specifies otherwise, the creator share of gross direct sales is 100% (0% platform commission). For a marketplace-discovered buyer the creator share is 30% (70% platform commission).</p>
<p>Gross sales exclude deductions. Processor fees, applicable taxes and refunds can reduce earnings. Pending earnings are estimates. Only matching processor settlement and ledger records establish settled payouts. Automatic splits are disabled.</p>
<h2>Scoped work</h2><p>Enterprise, OEM, implementation, forensic, and other from-price offers are scoped by email first, then invoiced through Stripe. No scoped work is charged before the scope is agreed in writing.</p>
<h2>Corporate seller, taxes, and records</h2><p>For Company plans, audits, digital products, licenses, and services, QuickPrompt Solutions (the &ldquo;Company&rdquo;), is the seller of record and Stripe is the payment processor. For creator offers, the seller identified at checkout is responsible for that offer. Prices exclude taxes unless checkout states otherwise; applicable taxes calculated at checkout are added to the amount due. Keep your Stripe receipt as your payment record and contact the Company promptly about any billing error.</p>
<h2>Fraud, chargebacks, and compliance</h2><p>The Company and Stripe may verify identity, decline or reverse transactions, and suspend payout or checkout access to prevent fraud, money laundering, sanctions violations, or abuse. Creators are responsible for their tax reporting and for information Stripe or the Company must collect to satisfy payment, tax, and know-your-customer duties. Contact the Company before initiating a chargeback so a billing error can be corrected directly.</p></div>`;
const PRIVACY_POLICY_BODY = `<div class="policy"><p class="tag">Privacy Policy</p><h1>Privacy Policy</h1><p class="lead">Effective December 13, 2026 &middot; Contact: <a href="mailto:info@quickprompt.solutions">info@quickprompt.solutions</a></p>
<h2>What we collect</h2><ul><li><strong>Account:</strong> email, display name, username, profile details you add, and birth month/year only to enforce the 13+ gate and teen protections.</li><li><strong>Content and activity:</strong> posts, creations, messages, groups, follows, likes, comments, reports, and seals you create.</li><li><strong>Payments:</strong> Stripe handles card details. We receive checkout and subscription status, not your card number.</li><li><strong>Technical:</strong> security, audit, and reliability records needed to operate and protect the platform.</li></ul>
<h2>What we never do</h2><ul><li>We do not sell your personal data.</li><li>Bring-your-own-key provider keys are used per request and are not stored or logged by the platform.</li><li>Sealed content submitted to the seal tool is hashed, not stored as content.</li><li>Private, teen, opted-out, labelled, and private-group content is excluded from public discovery.</li></ul>
<h2>How we use data</h2><p>To run your account, show content to the audience you chose, credit creators, process plans through Stripe, prevent abuse, enforce governance, respond to support and legal requests, and improve reliability.</p>
<h2>Sharing</h2><p>We share data with service providers that run the platform (hosting, email, and Stripe for payments), with people you choose to share with, and where required by law or to protect safety and rights. Public content is public.</p>
<h2>Storage on your device</h2><p>The site uses browser storage for your sign-in session and app preferences. Sign out to remove the session from that browser. We do not use advertising trackers on this site.</p>
<h2>Your choices and rights</h2><p>Email info@quickprompt.solutions to access, correct, export, or delete your account data, or to object to or restrict processing where applicable law gives you that right. We may need to verify your identity and keep limited records for security, payment, or legal reasons.</p>
<h2>Children and teens</h2><p>Accounts are 13+. Under-13 accounts are blocked. Teen accounts default private, have no stranger DMs, and cannot monetize.</p>
<h2>Retention and security</h2><p>We keep data while your account is active and as needed for security, disputes, payments, and legal duties, then delete or de-identify it. No system is perfectly secure; use a strong password and enable two-factor authentication.</p>
<h2>Changes and contact</h2><p>Material changes will be posted here with a new effective date. Questions: <a href="mailto:info@quickprompt.solutions">info@quickprompt.solutions</a>.</p>
<h2>Corporate controller and legal bases</h2><p>QuickPrompt Solutions (the &ldquo;Company&rdquo;), is the controller of personal data processed through the platform, except where a creator or enterprise customer controls data it submits under a signed agreement. The Company processes personal data to perform its agreement with you, operate and secure the platform, comply with legal duties, and pursue legitimate interests in safety, attribution, fraud prevention, and service improvement, or with your consent where consent is required.</p>
<h2>Processors and international processing</h2><p>The Company uses vetted service providers for hosting, content delivery, email, analytics-free reliability monitoring, and payment processing. Personal data may be processed in the United States and other countries where the Company or its providers operate, subject to contractual and legal safeguards applicable to the transfer.</p>
<h2>Sensitive data and automated decisions</h2><p>Do not submit government identifiers, financial account credentials, health records, or other sensitive personal data unless a Company service expressly requests it through a secure channel. Governance automation may label, route, or recommend action; consequential account decisions are subject to human review, and you may request review of an automated outcome that significantly affects you.</p>
<h2>Rights requests and appeals</h2><p>Depending on your jurisdiction, you may have rights to know, access, correct, delete, port, restrict, or object to processing, and to appeal a denied request. Send requests to <a href="mailto:info@quickprompt.solutions">info@quickprompt.solutions</a>. The Company will verify identity proportionately, respond within the period required by applicable law, and will not discriminate against you for exercising a privacy right.</p></div>`;
const REFUNDS_POLICY_BODY = `<div class="policy"><p class="tag">Refunds Policy</p><h1>Refunds &amp; Cancellations Policy</h1><p class="lead">Effective December 13, 2026. Email <a href="mailto:info@quickprompt.solutions">info@quickprompt.solutions</a> with your Stripe receipt email.</p>
<h2>Subscriptions</h2><p>Cancel any time through Stripe or by email before renewal. Cancellation stops future renewals; access normally continues through the paid period. Subscription fees already paid are not prorated unless required by law or we agree otherwise.</p>
<h2>Digital products</h2><p>If a digital product was not delivered, is materially defective, or was charged in error, email us within 14 days and we will fix delivery or refund the purchase.</p>
<h2>Audits and services</h2><p>If we cannot start a paid audit or service, you may choose a reschedule or a refund. Once work has begun, refunds are assessed on work not yet performed. Audit fees credited toward a license follow the written scope for that engagement.</p>
<h2>Duplicate or mistaken charges</h2><p>Contact us first so we can refund through Stripe quickly. Refunds go back to the original payment method; Stripe and your bank control posting time.</p>
<h2>Corporate administration</h2><p>This policy is administered by QuickPrompt Solutions (the &ldquo;Company&rdquo;). Approved refunds are issued through Stripe to the original payment method; the Company cannot redirect a refund to a different account or payment instrument. Nothing in this policy limits a refund, cancellation, or withdrawal right that applicable consumer law makes non-waivable.</p></div>`;
const COPYRIGHT_POLICY_BODY = `<div class="policy"><p class="tag">Copyright Policy</p><h1>Copyright Policy</h1><p class="lead">Your work stays yours, credited to you. Report infringement to <a href="mailto:info@quickprompt.solutions?subject=Copyright%20notice">info@quickprompt.solutions</a>.</p>
<h2>Send a notice</h2><p>Include: your contact information; identification of the copyrighted work; the exact QuickPrompt URL or post/seal ID; a statement that you have a good-faith belief the use is unauthorized; a statement that the notice is accurate and, under penalty of perjury, that you are the owner or authorized to act; and your physical or electronic signature.</p>
<h2>Counter-notice</h2><p>If your content was removed and you believe it was a mistake or misidentification, email us with the removed material and location, your contact information, a statement under penalty of perjury that you have a good-faith belief it was removed by mistake, consent to the jurisdiction of the federal court for your address (or Pennsylvania if outside the United States), and your signature.</p>
<h2>Repeat infringement</h2><p>Accounts that repeatedly infringe may be suspended or terminated. Seals and provenance records can help show origin and credit; they do not replace a court&rsquo;s determination.</p>
<h2>Corporate copyright administration</h2><p>Copyright notices are administered by QuickPrompt Solutions (the &ldquo;Company&rdquo;), at the contact above. Knowingly misrepresenting that material is infringing, or that material was removed by mistake, may create liability under 17 U.S.C. &sect; 512(f). The Company may forward a notice or counter-notice to the affected user as required to administer the claim.</p></div>`;

const CORPORATE_POLICY_BODY = `<div class="policy"><p class="tag">Corporate &amp; Legal Notice</p><h1>Corporate &amp; Legal Notice</h1><p class="lead">Effective December 13, 2026 &middot; Version 1.0 &middot; Corporate contact: <a href="mailto:info@quickprompt.solutions">info@quickprompt.solutions</a></p>
<h2>1. Operator</h2><p>quickprompt.solutions and the services offered through it are operated by <strong>QuickPrompt Solutions</strong> (the &ldquo;Company&rdquo;). References to &ldquo;QuickPrompt,&rdquo; &ldquo;we,&rdquo; &ldquo;us,&rdquo; and &ldquo;our&rdquo; in Company policies mean the Company.</p>
<h2>2. Corporate authority</h2><p>Only a written agreement signed by an authorized Company representative binds the Company to enterprise, licensing, partnership, investment, or other negotiated arrangements. Website copy, proposals, demonstrations, and automated outputs do not by themselves create a partnership, joint venture, agency, employment, or fiduciary relationship.</p>
<h2>3. Policy hierarchy</h2><p>The <a href="/policies/truthful-execution">Truthful Representation and Verified Execution Standard (QPS-TRUTH-001)</a> governs how claims and statuses may be represented. The <a href="/policies/platform-use">Platform Use Policy</a> controls accounts and conduct. The <a href="/policies/privacy">Privacy Policy</a>, <a href="/policies/creator-ownership">Creator Ownership &amp; Attribution Policy</a>, <a href="/policies/community">Community &amp; Moderation Policy</a>, <a href="/policies/payments">Payments &amp; Creator Sales Policy</a>, <a href="/policies/refunds">Refunds &amp; Cancellations Policy</a>, and <a href="/policies/copyright">Copyright Policy</a> govern their respective subjects. A signed written agreement controls over a policy where the two conflict.</p>
<h2>4. Marks and Company property</h2><p>Swervin&rsquo; Curvin&reg; is a registered mark. QuickPrompt Solutions&trade;, Containment Reflexion Audit&trade; (CRA Protocol&trade;), Sovereign Authorship Enforced License&trade; (SAEL&trade;), and Coin Possession Cascade&trade; (CPC&trade;) are common-law or pending marks of the Company. Use of Company marks requires prior written permission, except for accurate nominative reference.</p>
<h2>5. Professional services</h2><p>Audits, diagnostics, governance reviews, and related Company services are professional evidence and advisory services. They do not constitute legal, tax, accounting, investment, or regulatory advice, and no audit outcome guarantees compliance, certification, financing, or a particular business result. Engagement scope, deliverables, fees, and reliance are governed by the written scope or agreement for that engagement.</p>
<h2>6. Notices</h2><p>Legal, privacy, copyright, billing, and policy notices to the Company must be sent to <a href="mailto:info@quickprompt.solutions">info@quickprompt.solutions</a> with a subject line identifying the subject matter. The Company may give notice by email to the account address, through the platform, or by posting an updated policy with a new effective date.</p>
<h2>7. Policy administration</h2><p>The Company reviews its policies as the platform, law, and payment and safety requirements develop. Material changes will be posted with a new effective date and, where required by law or proportionate to the change, communicated through the platform or account email before they take effect.</p></div>`;

async function handleFetch(request, env) {
const url = new URL(request.url);
if (url.protocol === "http:") {
url.protocol = "https:";
return Response.redirect(url.toString(), 301);
}
if (url.hostname === "www.quickprompt.solutions") { url.hostname = "quickprompt.solutions"; return Response.redirect(url.toString(), 301); }
const method = request.method;
if (method !== "GET" && method !== "HEAD") {
return new Response("Method Not Allowed", {status: 405, headers: {allow: "GET, HEAD", "cache-control": "no-store", "content-security-policy": STRICT_CSP, "permissions-policy": "camera=(), microphone=(), geolocation=()", "x-content-type-options": "nosniff", "strict-transport-security": "max-age=31536000; includeSubDomains", "referrer-policy": "no-referrer", "x-frame-options": "DENY"}});
}
let path = url.pathname;
if (path.length > 1 && path.endsWith("/")) {
const canon = path.replace(/\/+$/, "") || "/";
const target = new URL(url.toString()); target.pathname = canon;
return new Response(null, {status: 301, headers: {location: target.toString(), "cache-control": "public, max-age=3600", "strict-transport-security": "max-age=31536000; includeSubDomains", "x-content-type-options": "nosniff"}});
}
let res;
if (path === "/.well-known/apple-app-site-association") res = new Response(APPLE_APP_SITE_ASSOCIATION, {status: 200, headers: {"content-type": "application/json; charset=utf-8", "cache-control": "public, max-age=3600", "strict-transport-security": "max-age=31536000; includeSubDomains", "x-content-type-options": "nosniff"}});
else if (path === "/.well-known/assetlinks.json") res = new Response(ASSETLINKS_JSON, {status: 200, headers: {"content-type": "application/json; charset=utf-8", "cache-control": "public, max-age=3600", "strict-transport-security": "max-age=31536000; includeSubDomains", "x-content-type-options": "nosniff"}});
else if (path === "/.well-known/security.txt") res = new Response(SECURITY_TXT, {status: 200, headers: {"content-type": "text/plain; charset=utf-8", "cache-control": "public, max-age=86400", "strict-transport-security": "max-age=31536000; includeSubDomains", "referrer-policy": "no-referrer", "x-frame-options": "DENY", "permissions-policy": "camera=(), microphone=(), geolocation=()", "x-content-type-options": "nosniff"}});
else if (path === "/podcast.xml") res = new Response(PODCAST_RSS, {status: 200, headers: {"content-type": "application/rss+xml; charset=utf-8", "cache-control": "public, max-age=3600", "strict-transport-security": "max-age=31536000; includeSubDomains", "referrer-policy": "no-referrer", "x-frame-options": "DENY", "permissions-policy": "camera=(), microphone=(), geolocation=()", "x-content-type-options": "nosniff"}});
else if (path === "/sitemap.xml") res = new Response(SITEMAP, {status: 200, headers: {"content-type": "application/xml; charset=utf-8", "cache-control": "public, max-age=86400", "strict-transport-security": "max-age=31536000; includeSubDomains", "referrer-policy": "no-referrer", "x-frame-options": "DENY", "permissions-policy": "camera=(), microphone=(), geolocation=()", "x-content-type-options": "nosniff"}});
else if (path === "/robots.txt") res = new Response(ROBOTS, {status: 200, headers: {"content-type": "text/plain; charset=utf-8", "cache-control": "public, max-age=86400", "strict-transport-security": "max-age=31536000; includeSubDomains", "referrer-policy": "no-referrer", "x-frame-options": "DENY", "permissions-policy": "camera=(), microphone=(), geolocation=()", "x-content-type-options": "nosniff"}});

else if (path === "/sw.js") res = new Response(SW_JS, {status: 200, headers: {"content-type": "application/javascript; charset=utf-8", "cache-control": "public, max-age=3600", "strict-transport-security": "max-age=31536000; includeSubDomains", "referrer-policy": "no-referrer", "x-frame-options": "DENY", "permissions-policy": "camera=(), microphone=(), geolocation=()", "x-content-type-options": "nosniff", "service-worker-allowed": "/"}});
else if (path === "/manifest.json" || path === "/manifest.webmanifest") res = new Response(JSON.stringify(MANIFEST), {status: 200, headers: {"content-type": "application/manifest+json; charset=utf-8", "cache-control": "public, max-age=86400", "strict-transport-security": "max-age=31536000; includeSubDomains", "referrer-policy": "no-referrer", "x-frame-options": "DENY", "permissions-policy": "camera=(), microphone=(), geolocation=()", "x-content-type-options": "nosniff"}});
else if (path === "/media/omniguard.mp3") res = await serveMedia(env, MP3_KEYS, "audio/mpeg", request);
else if (path === "/media/omniguard-cover.webp") res = await serveMedia(env, COVER_KEYS, "image/webp", request);
else if (path === "/media/omniguard-cover.png") res = await serveMedia(env, COVER_PNG_KEYS, "image/png", request);
else if (path === "/icons/icon-192.png") res = await serveMedia(env, ICON192_KEYS, "image/png", request);
else if (path === "/icons/icon-512.png") res = await serveMedia(env, ICON512_KEYS, "image/png", request);
else if (path === "/favicon.ico" || path === "/apple-touch-icon.png" || path === "/apple-touch-icon-precomposed.png") res = await serveMedia(env, ICON192_KEYS, "image/png", request);
else if (path === "/icons/icon-maskable-512.png") res = await serveMedia(env, ICON512_KEYS, "image/png", request);
else if (path === "/social") res = new Response(SOCIAL_HTML.replace('<section class="card" id="composer"',stackPanel+'<section class="card" id="composer"').replace('<div id="myProfile"></div>','<div id="myProfile"></div>'+accountPanel).replace("</style>", MOBILE_CSS + "</style>").replace("</body>", "<script>" + JOIN_VALIDATION_JS + "\n" + socialControls + "<\/script></body>"), {status: 200, headers: H(SOCIAL_CSP, "no-store")});
else if (["/","/discover","/explore","/communities","/creators"].includes(path)) res = await socialFront(path);
else if (path === "/business") res = page({title: "QuickPrompt for Business — QuickPrompt Solutions", body: DISCOVER_BODY});
else if (path === "/provenance") res = page({title: "Provenance — CRA, SAEL, CPC — QuickPrompt Solutions", desc: "Containment Reflexion Audit, Sovereign Authorship Enforced License, and Coin Possession Cascade enforced in code: seal, verify, manifest, proof pack.", script: true, body: PROVENANCE_BODY});
else if (/^\/provenance\/[^/]+$/.test(path)) res = new Response(null, {status: 301, headers: {location: "/verify/" + path.split("/")[2], "cache-control": "public, max-age=3600", "strict-transport-security": "max-age=31536000; includeSubDomains"}});
else if (path === "/verify") res = page({title: "Seal & Verify — QuickPrompt Solutions", desc: "Seal your work free and verify credit stays with the origin. Content is hashed, never stored.", script: true, body: VERIFY_BODY});
else if (path === "/llms.txt") res = new Response(LLMS_TXT, {status: 200, headers: {"content-type": "text/plain; charset=utf-8", "cache-control": "public, max-age=3600", "strict-transport-security": "max-age=31536000; includeSubDomains", "x-content-type-options": "nosniff", "referrer-policy": "no-referrer"}});
else if (path === "/.well-known/api-catalog") res = new Response(JSON.stringify(API_CATALOG), {status: 200, headers: {"content-type": "application/linkset+json; charset=utf-8", "cache-control": "public, max-age=3600", "strict-transport-security": "max-age=31536000; includeSubDomains", "x-content-type-options": "nosniff"}});
else if (path === "/openapi.json") res = new Response(JSON.stringify(OPENAPI), {status: 200, headers: {"content-type": "application/json; charset=utf-8", "cache-control": "public, max-age=3600", "strict-transport-security": "max-age=31536000; includeSubDomains", "x-content-type-options": "nosniff"}});
else if (path === "/oembed") { const o = oembed(url.searchParams.get("url") || ""); res = o ? new Response(JSON.stringify(o), {status: 200, headers: {"content-type": "application/json; charset=utf-8", "cache-control": "public, max-age=3600", "x-content-type-options": "nosniff"}}) : page({title: "Not found — QuickPrompt Solutions", status: 404, robots: "noindex,nofollow", body: `<div class="card"><h2>Not found</h2></div>`}); }
else if (/^\/(u|p|tag|verify)\/[^/]+$/.test(path)) { const parts = path.split("/"); res = await publicPage(parts[1], decodeURIComponent(parts[2])); }
else if (path === "/pricing") res = new Response(null, {status: 301, headers: {location: "/plans", "cache-control": "public, max-age=3600", "strict-transport-security": "max-age=31536000; includeSubDomains"}});
else if (path === "/assistant") res = page({dock: false, title: "Assistant — QuickPrompt Solutions", desc: "Ask the governed QuickPrompt Assistant: guide lane live over platform data, model lane with your own provider key, never stored. Human authority remains supreme.", script: true, body: ASSISTANT_BODY});
else if (path === "/join") res = page({social:true,dock:false,title: "Join Free — QuickPrompt Solutions", desc: "Join QuickPrompt free: post, seal, share, and keep credit for your work. Ages 13+.", body: JOIN_BODY});
else if (path === "/policies") res = page({title: "Policies — QuickPrompt Solutions", desc: "QuickPrompt policies: platform use, privacy, creator ownership, community, payments, refunds, and copyright. Your work stays yours.", body: POLICIES_BODY});
else if (path === "/policies/truthful-execution") res = page({title: "Truthful Representation and Verified Execution Standard (QPS-TRUTH-001) — QuickPrompt Solutions", desc: "QPS-TRUTH-001: claimed success requires verified evidence; insufficient evidence is UNKNOWN. The eight statuses and the evidence behind every claim.", body: TRUTH_POLICY_BODY});
else if (path === "/truth" || path === "/policies/truth") res = Response.redirect(new URL("/policies/truthful-execution", url), 301);
else if (path === "/policies/platform-use") res = page({title: "Platform Use Policy — QuickPrompt Solutions", body: PLATFORM_USE_POLICY_BODY});
else if (path === "/policies/privacy") res = page({title: "Privacy Policy — QuickPrompt Solutions", body: PRIVACY_POLICY_BODY});
else if (path === "/policies/refunds") res = page({title: "Refunds & Cancellations Policy — QuickPrompt Solutions", body: REFUNDS_POLICY_BODY});
else if (path === "/policies/copyright") res = page({title: "Copyright Policy — QuickPrompt Solutions", body: COPYRIGHT_POLICY_BODY});
else if (path === "/policies/creator-ownership") res = page({title: "Creator Ownership & Attribution Policy — QuickPrompt Solutions", body: CREATOR_OWNERSHIP_POLICY_BODY});
else if (path === "/policies/community") res = page({title: "Community & Moderation Policy — QuickPrompt Solutions", body: COMMUNITY_POLICY_BODY});
else if (path === "/policies/payments") res = page({title: "Payments & Creator Sales Policy — QuickPrompt Solutions", body: PAYMENTS_POLICY_BODY});
else if (path === "/policies/corporate") res = page({title: "Corporate & Legal Notice — QuickPrompt Solutions", desc: "QuickPrompt Solutions operator identity, corporate authority, marks, notices, and policy hierarchy.", body: CORPORATE_POLICY_BODY});
else if (path === "/legal") res = Response.redirect(new URL("/policies", url), 301);
else if (path === "/terms") res = Response.redirect(new URL("/policies/platform-use", url), 301);
else if (path === "/privacy") res = Response.redirect(new URL("/policies/privacy", url), 301);
else if (path === "/refunds") res = Response.redirect(new URL("/policies/refunds", url), 301);
else if (path === "/dmca") res = Response.redirect(new URL("/policies/copyright", url), 301);
else if (path === "/archive") res = page({title: "Research Archive \u2014 QuickPrompt Solutions", body: ARCHIVE_BODY});
else if (path === "/graph") res = page({title: "Graph Engineering \u2014 QuickPrompt Solutions", desc: "Harness, loops, graphs, hundreds of governed agent slots, and a self-improving loop that proposes while a human approves. Deny-by-default, metered per node, credit equals origin or it does not run.", script: true, body: GRAPH_BODY});
else if (path === "/truth-prompt") res = page({title: "Truth Prompt Scorecards & Forensic Prompts — QuickPrompt Solutions", desc: "Truth Prompt scorecards grade the evidence behind a claim under QPS-TRUTH-001; twelve forensic prompts hunt false success, simulated payments, and stale state. Insufficient evidence is UNKNOWN.", script: true, body: TRUTH_PROMPT_BODY});
else if (path === "/bots") res = page({title: "Governed Bots \u2014 QuickPrompt Solutions", body: BOTS_BODY});
else if (path === "/landscape") res = page({title: "Landscape Governance \u2014 QuickPrompt Solutions", body: LANDSCAPE_BODY});
else if (path === "/plans") res = page({title: "Plans & Licensing \u2014 QuickPrompt Solutions", desc: "Paid governance infrastructure: free self-check, $999 CRA Audit credited toward a license, Creator $19/mo, Team, Business, Enterprise, and metered governed API runs. Creators keep ownership and control; the published creator share is 100% of direct creator sales; automatic split not yet operational.", body: PLANS_BODY});
else if (path === "/audits") res = page({title: "CRA Audits \u2014 QuickPrompt Solutions", desc: "Containment Reflexion Audit: $999 48-hour audit of your agents and stacks, credited toward a license. Capability is not proof. Audit is. More governance power, never a slower platform.", body: AUDITS_BODY});
else if (path === "/api-pricing") res = page({title: "Governed API Pricing \u2014 QuickPrompt Solutions", desc: "Metered governed executions as an API: $0.25 per governed run, volume packs to $0.15/run, deny-by-default grants and a hash-chained audit record on every run. BYOK, keys never stored.", body: API_PRICING_BODY});
else if (path === "/revenue") res = page({title: "Every Lane, Priced \u2014 QuickPrompt Solutions", desc: "Every priced lane: audits, plans, metered API runs, licensing, packs, training, and enterprise services. Creators keep ownership; published creator share 100% of direct sales, automatic split not yet operational.", body: REVENUE_BODY});
else if (path === "/schemas") res = page({title: "Schema Registry — QuickPrompt Solutions", desc: "Twelve registered CRA and platform schemas with typed validation. Payloads are checked, never stored.", body: SCHEMAS_BODY});
else if (path === "/technology") res = page({title: "Technology — QuickPrompt Solutions", desc: "MCP agent server, OpenAPI and typed schemas, governance proof pack, provenance manifests, feeds, and edge dual-runtime governance.", body: TECHNOLOGY_BODY});
else if (path === "/architecture") res = page({title: "Architecture — QuickPrompt Solutions", desc: "Unified CRA, SAEL, and CPC architecture: governance kernel, attribution licence, non-custodial economics, canonical provenance anchors, web and Capacitor shells. Redacted by design.", body: ARCHITECTURE_BODY});
else if (path === "/legal/terms") res = Response.redirect(new URL("/policies/platform-use", url), 301);
else if (path === "/legal/privacy") res = Response.redirect(new URL("/policies/privacy", url), 301);
else if (path === "/legal/dmca") res = Response.redirect(new URL("/policies/copyright", url), 301);
else if (path === "/legal/refunds") res = Response.redirect(new URL("/policies/refunds", url), 301);
else if (path === "/.well-known/agent-card.json") res = new Response(JSON.stringify(AGENT_CARD), {status: 200, headers: {"content-type": "application/json; charset=utf-8", "cache-control": "public, max-age=3600", "strict-transport-security": "max-age=31536000; includeSubDomains", "x-content-type-options": "nosniff"}});
else if (path === "/actor") res = new Response(JSON.stringify(ACTOR), {status: 200, headers: {"content-type": "application/activity+json; charset=utf-8", "cache-control": "public, max-age=3600", "strict-transport-security": "max-age=31536000; includeSubDomains", "x-content-type-options": "nosniff"}});
else if (path === "/.well-known/webfinger") { const r = url.searchParams.get("resource") || ""; res = /quickprompt/.test(r) ? new Response(JSON.stringify({subject: r, aliases: ["https://quickprompt.solutions/actor"], links: [{rel: "self", type: "application/activity+json", href: "https://quickprompt.solutions/actor"}, {rel: "http://webfinger.net/rel/profile-page", type: "text/html", href: "https://quickprompt.solutions/discover"}]}), {status: 200, headers: {"content-type": "application/jrd+json; charset=utf-8", "cache-control": "public, max-age=3600", "x-content-type-options": "nosniff"}}) : new Response(JSON.stringify({error: "unknown resource"}), {status: 404, headers: {"content-type": "application/json", "x-content-type-options": "nosniff"}}); }
else if (path === "/investors") res = page({title: "Investors \u2014 QuickPrompt Solutions", body: INVESTORS_BODY});
else if (path === "/investors/room") res = page({title: "Verified Investor Portal — Path to ROI — QuickPrompt Solutions", desc: "Verified-investor passkey portal: the path to ROI for QuickPrompt Solutions infrastructure, audit rails, and metered executions.", robots: "noindex,nofollow", script: true, body: INVESTOR_ROOM_BODY});
else if (path in ROUTES) res = await landing(path, env);
else if (url.pathname === "/checkout/callback" || url.pathname === "/checkout/callback/") res = callback(url, false);
else if (url.pathname === "/checkout/sandbox-callback" || url.pathname === "/checkout/sandbox-callback/") res = callback(url, true);
else res = page({title: "Not found \u2013 QuickPrompt Solutions", status: 404, robots: "noindex,nofollow", body: `<div class="card"><h2>Page not found</h2><p>That page does not exist.</p><p style="margin-top:16px"><a href="/">Home</a> &middot; <a href="/studio">Studio</a> &middot; <a href="/plans">Plans</a> &middot; <a href="/governance">Governance</a> &middot; <a href="/podcasts">Podcasts</a></p></div>`});
if ((res.headers.get("content-type") || "").includes("text/html")) {
let t = await res.text();
if (path === "/" && res.ok && !t.includes("https://quickprompt-crypto-tracer.fernycharm7.chatgpt.site")) t = t.replace(/<nav\b[^>]*aria-label=["']Footer["'][^>]*>/i, '$&<a href="https://quickprompt-crypto-tracer.fernycharm7.chatgpt.site" target="_blank" rel="noopener noreferrer">Trace &amp; Creator Pay (private)</a>');
if (t.includes("__QP_PATH__")) t = t.split("__QP_PATH__").join(path === "/" ? "/" : path);
t = t.split("https://quickprompt-atlas.swervincurvin.workers.dev").join("https://api.quickprompt.solutions");
// Hash-based CSP (Dec 13, 2026): no script-src 'unsafe-inline' on any HTML
// response. Every inline script is allowlisted by its SHA-256 hash, so an
// injected script cannot run and cannot read a session token (sessions are
// HttpOnly cookies on api.quickprompt.solutions regardless). Turnstile's
// script host is allowlisted only on pages that embed the widget.
const headers = new Headers(res.headers);
if (/^\/(?:$|discover|explore|communities|creators|u\/|p\/|tag\/|verify\/)/.test(path)) headers.set("cache-control","private, no-store");
const csp = headers.get("content-security-policy") || "";
if (csp.includes("script-src 'unsafe-inline'")) {
  const hashes = [];
  const scriptRe = /<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi;
  let m;
  while ((m = scriptRe.exec(t)) !== null) {
    const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(m[1]));
    hashes.push("'sha256-" + btoa(String.fromCharCode(...new Uint8Array(digest))) + "'");
  }
  const turnstile = t.includes("challenges.cloudflare.com") ? " https://challenges.cloudflare.com" : "";
  const scriptSrc = "script-src " + (hashes.length ? [...new Set(hashes)].join(" ") : "'none'") + turnstile;
  headers.set("content-security-policy", csp.replace("script-src 'unsafe-inline'", scriptSrc));
}
res = new Response(t, {status: res.status, headers});
}
return method === "HEAD" ? new Response(null, {status: res.status, headers: res.headers}) : res;
}
export default {
async fetch(request, env) {
try { return await handleFetch(request, env); }
catch {
const headers = {"content-type": "text/plain; charset=utf-8", "cache-control": "no-store", "retry-after": "60", "content-security-policy": STRICT_CSP, "x-content-type-options": "nosniff", "strict-transport-security": "max-age=31536000; includeSubDomains", "referrer-policy": "no-referrer", "x-frame-options": "DENY", "permissions-policy": "camera=(), microphone=(), geolocation=()"};
return new Response(request && request.method === "HEAD" ? null : "Temporarily unavailable", {status: 500, headers});
}
},
};
