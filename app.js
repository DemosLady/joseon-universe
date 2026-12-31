'use strict';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const e=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let storedLang;try{storedLang=localStorage.getItem('joseon-language')}catch{}
const state={lang:storedLang==='ko'?'ko':'en',view:'story',chapter:1,filter:'all',place:'hanyang',archive:'summary',ledger:0,timeline:'all',song:'ch1-1',album:'ch1',character:'talswe',query:'',translations:false};
const t=(en,ko)=>state.lang==='ko'?ko:en, albumTitle=a=>state.lang==='ko'?a.ko:a.title,personName=p=>state.lang==='ko'?p.ko:p.name,trackTitle=s=>state.lang==='ko'?s.ko:s.title;
const albumTracks=id=>TRACKS.filter(s=>s.id.startsWith(albumPrefix(id)));const sideTitle=id=>state.lang==='ko'?SIDE_ALBUMS[id].title.ko:SIDE_ALBUMS[id].title.en,sideText=(id,key)=>state.lang==='ko'?SIDE_ALBUMS[id][key].ko:SIDE_ALBUMS[id][key].en;
const chapterWord=n=>t(`Chapter ${n}`,`제${n}장`);
const sectionNames=()=>({summary:t('Story summary','줄거리'),songs:t('All '+TRACKS.length+' songs','전곡 '+TRACKS.length+'곡'),search:t('Search lyrics','가사 검색'),timeline:t('Timeline','연표'),ledger:t('The ledger','그 종이'),history:t('History notes','역사 노트'),book:t('The book','전자책'),contact:t('Contact','문의')});
let dialogState=null,returnFocus=null;const dialog=$('#detail-dialog');
function langButtons(){return `<div class="language-switch" aria-label="${t('Language','언어')}"><button data-lang="ko" aria-pressed="${state.lang==='ko'}" lang="ko">한국어</button><button data-lang="en" aria-pressed="${state.lang==='en'}" lang="en">English</button></div>`}
function href(view,id=''){return ROUTES.path(state.lang,view,id)}
function currentRoute(){return href(state.view,({story:state.chapter,chapter:state.chapter,map:state.place,archive:state.archive,song:state.song,album:state.album,character:state.character,characters:state.filter})[state.view]||'')+(state.view==='archive'&&state.archive==='search'&&state.query?'?q='+encodeURIComponent(state.query):'')}
function saveRoute(replace=false){if(location.pathname+location.search!==currentRoute())history[replace?'replaceState':'pushState'](null,'',currentRoute());window.dispatchEvent(new Event('joseon:navigate'))}
function heading(eyebrow,title,description=''){return `<div class="section-heading"><div><p class="eyebrow">${eyebrow}</p><h2>${title}</h2></div>${description?`<p>${description}</p>`:''}</div>`}
const HANYANG_SPOTIFY='https://open.spotify.com/album/1K3iYfBfiNvyyYOU6cGtJq';
const HANYANG_SERIES='https://www.youtube.com/playlist?list=PLCtpTPQR4EwU';
const HANYANG_LINK='https://soundcloud.com/demosaii/sets/hanyang-full-album-joseon-soul';
function intro(){return `<section class="intro"><div class="intro-copy"><p class="eyebrow">${t('The Joseon Universe · Gugak hip-hop','조선 우주 · 국악힙합')}</p><h1>${t('Walk through Joseon<br><em>in songs.</em>','노래로 걷는<br><em>조선.</em>')}</h1><p>${t('A fictional Joseon, from the palace to the market lanes. One long story and the albums around it make a single world.','가상의 조선, 궁궐에서 장터 골목까지. 하나의 큰 이야기와 그 곁의 앨범들이 한 세계를 이룬다.')}</p><p class="intro-small">${t('It began with nine story albums,<br>grew into HANPAN and JONGNO,<br>and now HANYANG is out.','아홉 장의 이야기 앨범에서 시작해<br>HANPAN, 종로로 이어지고,<br>이제 한양이 열렸다.')}</p><div class="actions"><button class="primary-button" data-play="ch1-1">${t('Listen to the opening song','첫 곡 듣기')}</button><button class="outline-button" data-goto="1">${t('Explore the chapters','앨범 순서 보기')}</button></div></div><div class="intro-art"><img src="/assets/landscape.webp" alt="${t('Korean ink landscape: palace fire, sea and snowy mountains','궁궐의 불, 바다, 눈 덮인 산을 담은 수묵화')}" width="1584" height="864"><div class="art-caption"><span>${t('Fiction set in historical Joseon','조선을 배경으로 한 허구의 이야기')}</span><span lang="ko">불 · 바다 · 쇠</span></div></div></section>`}
function trackRows(tracks){return `<ol class="tracklist">${tracks.map((s,i)=>`<li><a class="track-name" href="${href('song',s.id)}"><span class="track-num">${String(i+1).padStart(2,'0')}</span><span><strong>${e(trackTitle(s))}</strong><small lang="${t('ko','en')}">${e(t(s.ko,s.title))}</small></span></a><button class="play-small" data-play="${s.id}" aria-label="${e(t('Listen to '+s.title,s.ko+' 듣기'))}">▶</button></li>`).join('')}</ol>`}
function renderOrder(){return Object.entries(TRILOGIES).map(([key,g])=>`<div class="trilogy" style="--accent:${g.color}"><p>${e(t(g.name,g.ko))}</p><div class="chapter-buttons">${ALBUMS.filter(a=>a.trilogy===key).map(a=>`<button data-chapter="${a.id}" aria-label="${e(chapterWord(a.id)+': '+albumTitle(a))}" aria-pressed="${a.id===state.chapter}"><span class="chapter-number">${String(a.id).padStart(2,'0')}</span><span class="chapter-name">${e(albumTitle(a))}</span></button>`).join('')}</div></div>`).join('')}
function storyView(){let a=ALBUMS[state.chapter-1],g=TRILOGIES[a.trilogy],k=KO_ALBUMS[a.id-1],tracks=albumTracks('ch'+a.id);return `${heading(t('The main story','본편'),t('Nine chapters. Listen in this order.','아홉 장, 이 순서로 들어보세요.'),t('Start with chapter 1. Each album has four songs. Choose a chapter to explore its music and people.','제1장부터 시작하세요. 각 앨범에는 네 곡이 담겨 있습니다. 장을 선택하면 음악과 등장인물을 볼 수 있습니다.'))}<div class="chapter-order" id="chapter-order">${renderOrder()}</div><div id="album-detail"><article class="album-card" style="--accent:${g.color}"><div class="album-visual"><img src="/assets/album-ch${a.id}.webp" width="260" height="260" alt="${e(albumTitle(a))}"><div><p class="eyebrow">${e(t(g.name,g.ko))}</p><p>${e(t(a.tag,k[1]))}</p></div></div><div class="album-body"><div class="album-meta"><span>${chapterWord(a.id)} / 9</span><span>${t('4 tracks','4곡')}</span></div><h3 id="album-title">${e(albumTitle(a))}</h3><p class="korean-title" lang="${t('ko','en')}">${e(t(a.ko,a.title))}</p><p class="album-description">${e(t(a.summary,k[2]))}</p><div class="actions"><button class="primary-button" data-play="${tracks[0].id}">${t('Listen from track 1','첫 곡부터 듣기')}</button><a class="outline-button" href="${href('chapter',a.id)}">${t('Read the chapter','이 장 읽기')}</a></div>${trackRows(tracks)}<div class="people-links"><span>${t('People in this chapter','등장인물')}</span>${a.people.map(id=>`<button data-character="${id}">${e(personName(PEOPLE.find(p=>p.id===id)))}</button>`).join('')}</div></div></article><div class="album-bottom"><button data-step="-1" ${a.id===1?'disabled':''}>${t('Previous chapter','이전 장')}</button><span class="subtle">${e(t(a.place,k[0]))}</span><button data-step="1" ${a.id===9?'disabled':''}>${t('Next chapter','다음 장')}</button></div></div><section class="extras"><div class="extras-heading"><p class="eyebrow">${t('Outside the nine chapters','번외 · 아홉 장 바깥')}</p><h3>${t('Four more albums from the same Joseon.','같은 조선, 네 장의 앨범 더.')}</h3></div><div class="extras-grid">${['ch0','jongno','hanpan'].map(id=>`<article class="extra-card"><a href="${href('album',id)}" aria-label="${e(sideTitle(id))}"><img src="/assets/album-${id}.webp" alt="${e(sideTitle(id))}" loading="lazy" width="200" height="200"></a><p class="eyebrow">${e(sideText(id,'label'))}</p><h4>${e(sideTitle(id))}</h4><p>${e(id==='ch0'?t('Before the mask, TALSWE was a nobleman’s son. How he lost his family name and became a performer — the origin story of Chapter 0.','탈을 쓰기 전, 탈쇠는 양반의 아들이었다. 성을 잃고 광대가 되기까지 — 0장, 인물의 기원 이야기.'):sideText(id,'blurb'))}</p><a class="small-button" href="${href('album',id)}">${t('Explore the album','앨범 둘러보기')}</a></article>`).join('')}<article class="extra-card extra-new"><a href="${href('album','hanyang')}" aria-label="한양 · HANYANG"><img src="/assets/album-hanyang.webp" alt="한양 · HANYANG" loading="lazy" width="200" height="200"></a><p class="eyebrow">${t('New album · Joseon Soul · nine songs','새 앨범 · 조선 소울 · 아홉 곡')} <b class="extra-date">${t('Out now · 1 Jan 2027','2027.1.1 발매')}</b></p><h4>${t('HANYANG','한양 · HANYANG')}</h4><p>${t('A day in Hanyang, the capital. The morning streets, payday, the curfew bell and the walk home, a scholar who failed the exam and the woman waiting for his letter — songs of ordinary people.','조선의 수도, 한양의 하루. 아침 거리와 녹봉날, 통금 종소리와 퇴근길, 과거에 떨어진 선비와 그의 답장을 기다리는 여인 — 평범한 사람들의 노래.')}</p><a class="small-button" href="${href('album','hanyang')}">${t('Explore the album','앨범 둘러보기')}</a><p class="extra-series">${t('HANYANG is also a series: the neighbours of Hanyang, on camera — a Joseon mockumentary.','HANYANG은 시리즈이기도 하다. 한양의 이웃들, 카메라 앞에 서다 — 조선 모큐멘터리.')}</p><a class="small-button" href="${HANYANG_SERIES}" target="_blank" rel="noopener">${t('Watch the series on YouTube','YouTube에서 시리즈 보기')}</a></article></div></section><div class="reading-note"><div><h3>${t('Read, listen, or follow a place.','읽고, 듣고, 장소를 따라가세요.')}</h3><p>${t('The complete chapters, lyrics, map and book are here in both languages.','전체 본문과 가사, 지도, 전자책을 한국어와 영어로 만날 수 있습니다.')}</p></div><a class="outline-button" href="${href('map','hanyang')}">${t('Open the story map','이야기 지도 열기')}</a></div>`}
function charactersView(){const people=PEOPLE.filter(p=>state.filter==='all'||p.groups.includes(state.filter));return `${heading(t('The people behind the songs','노래 속 사람들'),t('Meet the characters.','인물을 만나다.'),t('Choose a person to find their chapters and songs. Later events stay hidden until you reveal them.','인물을 선택해 등장하는 장과 노래를 찾아보세요. 이후의 이야기는 펼쳐야 볼 수 있습니다.'))}<div class="filters">${['all','fire','sea','iron'].map(f=>`<button data-filter="${f}" aria-pressed="${state.filter===f}">${f==='all'?t('All characters','전체 인물'):t(TRILOGIES[f].name,TRILOGIES[f].ko)}</button>`).join('')}</div><div class="character-grid">${people.map(p=>`<button class="character-card" data-character="${p.id}"><span class="portrait-wrap"><img src="/assets/${p.id}.webp" alt="" loading="lazy" width="300" height="225"></span><span class="character-label"><strong>${e(personName(p))}</strong><small lang="${t('ko','en')}">${e(t(p.ko,p.name))}</small><span class="role">${e(t(p.role,KO_PEOPLE[p.id][0]))}</span></span></button>`).join('')}</div><p class="subtle" aria-live="polite">${t(`${people.length} characters`,`${people.length}명의 인물`)}</p>`}
function mapView(){let place=ARCHIVE.places[state.lang][state.place];return `${heading(t('The story map','이야기 지도'),t('Where the songs happen.','노래가 머무는 곳.'),t('Select a place on the map or in the list. Each place leads to its part of the story and its songs.','지도나 목록에서 장소를 고르면 그곳의 이야기와 노래를 만날 수 있습니다.'))}<label class="field-label" for="map-select">${t('Choose a place','장소 선택')}</label><select id="map-select">${Object.entries(ARCHIVE.places[state.lang]).map(([id,p])=>`<option value="${id}" ${id===state.place?'selected':''}>${e(p.ko)}</option>`).join('')}</select><div class="map-layout"><div><div class="map-canvas"><img src="/assets/map-base.webp" alt="${t('The Korean section of the 1402 Kangnido map','1402년 혼일강리역대국도지도 중 한반도 부분')}" width="1000" height="1610">${ARCHIVE.mapPositions.map((pos,i)=>`<button class="map-marker ${pos.id===state.place?'selected':''}" style="left:${pos.x}%;top:${pos.y}%" data-place="${pos.id}" aria-pressed="${pos.id===state.place}"><b>${i+1}</b><span>${e(ARCHIVE.places[state.lang][pos.id].ko)}</span></button>`).join('')}</div><p class="map-credit">${t('Base image: the Korean section of the Kangnido map (1402). Story locations are approximate; the map is not to scale.','바탕 그림: 1402년 혼일강리역대국도지도의 한반도 부분. 표시는 이야기 속 장소이며 실제 측량 위치나 축척과는 다릅니다.')}</p></div><article class="map-detail" id="map-detail" aria-live="polite"><p class="eyebrow">${e(place.en)}</p><h3>${e(place.ko)}</h3><p class="map-subtitle">${e(place.sub)}</p><p>${e(place.text)}</p><h4>${t('Songs set here','이곳의 노래')}</h4>${trackRows(place.songs.map(s=>TRACKS.find(t=>t.id===s.id)).filter(Boolean))}</article></div>`}
function worldsView(){return `${heading(t('Also by demosaii','demosaii의 다른 프로젝트'),t('Shared traditions. Separate projects.','같은 전통, 서로 다른 세계.'),t('Each project has its own setting and listening path.','각 프로젝트의 세계관과 감상 순서는 서로 다릅니다.'))}<div class="world-grid"><article class="world-card historical"><p class="eyebrow">${t('Historical fiction · Gugak hip-hop','조선 배경의 허구 · 국악힙합')}</p><h3><span lang="ko">조선 이야기</span>JOSEON STORIES</h3><p>${t('One continuous story: a palace, a southern island and the northern front. Records connect its people. Follow chapters 1–9, with Chapter 0 as an optional origin story.','궁궐과 남녘의 섬, 북쪽 전선으로 이어지는 하나의 이야기. 기록이 사람들을 잇는다. 제1~9장이 본편이며, 0장은 인물의 기원을 담은 외전이다.')}</p><dl><dt>${t('Central object','중심이 되는 물건')}</dt><dd>${t('A ledger of bought testimony','거짓 증언을 산 이들의 장부')}</dd></dl><button class="primary-button" data-goto="1">${t('Explore the main story','본편 살펴보기')}</button></article><article class="world-card future"><img class="world-cover" src="/assets/album-seasons.webp" alt="없는 계절들 · Seasons That Never Were" loading="lazy" width="200" height="200"><p class="eyebrow">${t('Separate future Joseon · Electronic + traditional','별개의 미래 조선 · 전자음악과 전통음악')}</p><h3><span lang="ko">서킷 국악</span>CIRCUIT GUGAK</h3><h4>없는 계절들<br><span lang="en">Seasons That Never Were</span></h4><p>${t('What if Joseon had never fallen? An unnamed princess finds a hanji notebook connected to a nameless poet, and encounters memories of lives she never lived.','조선이 끝나지 않았다면? 이름 없는 공주가 이름 없는 시인과 연결된 한지 공책을 발견하고, 자신이 살아보지 않은 삶의 기억을 만난다.')}</p><dl><dt>${t('Central object','중심이 되는 물건')}</dt><dd>${t('A hanji notebook, separate from the Joseon Stories ledger','조선 이야기의 장부와는 다른 한지 공책')}</dd></dl><p class="world-note">${t('An independent speculative world with its own album sequence. It is not chapter 10 of JOSEON STORIES.','독자적인 앨범 순서를 가진 별개의 가상 세계다. 조선 이야기의 제10장이 아니다.')}</p><div class="actions"><a class="primary-button" href="${href('album','seasons')}">${t('Explore all nine songs','아홉 곡 살펴보기')}</a><a class="outline-button" href="${e(SIDE_ALBUMS.seasons.listen)}" target="_blank" rel="noopener">${t('Listen on YouTube','YouTube에서 듣기')}</a></div></article><article class="world-card jongno"><img src="/assets/album-jongno.webp" alt="종로 · Jongno" loading="lazy" width="240" height="240"><div><p class="eyebrow">${t('Standalone album · Gugak hip-hop','독립 앨범 · 국악 힙합')}</p><h3>종로 <span lang="en">JONGNO</span></h3><p>${t('Nine people on one street in Joseon-era Seoul, none of them with a name, and a king who knows them all and looks away.','조선 한양의 거리 하나, 종로. 이름 없는 아홉 사람과, 그들을 다 알면서 모른 척하는 왕.')}</p><a class="outline-button" href="${href('album','jongno')}">${t('Explore all nine tracks','아홉 곡 살펴보기')}</a></div></article><article class="world-card hanpan"><img src="/assets/album-hanpan.webp" alt="HANPAN" loading="lazy" width="240" height="240"><div><p class="eyebrow">${t('Standalone album · Gugak House','독립 앨범 · 국악 하우스')}</p><h3>한판 <span lang="en">HANPAN</span></h3><p>${t('Eight tracks around Korean dance, ritual, games and daily life. There is no continuing plot or protagonist.','한국의 춤과 의례, 놀이와 일상을 담은 여덟 곡. 이어지는 줄거리나 주인공은 없다.')}</p><a class="outline-button" href="${href('album','hanpan')}">${t('Explore all eight tracks','여덟 곡 살펴보기')}</a></div></article></div>`}
function mediaIframe(src,title){if(!/^https:\/\/(www\.)?(youtube(-nocookie)?\.com|w\.soundcloud\.com)\//.test(src||''))return '';return `<iframe src="${e(src)}" title="${e(title)}" loading="lazy" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>`}
function readerView(){if(state.view==='chapter'){const a=ALBUMS[state.chapter-1];return `<div class="reader-top"><a href="${href('story',a.id)}">${t('Back to the album','앨범으로 돌아가기')}</a><span>${chapterWord(a.id)} / 9</span></div>${heading(t('Read the story','이야기 읽기'),e(albumTitle(a)),e(t(a.ko,a.title)))}<div class="reader-tools"><button data-play="ch${a.id}-1" class="primary-button">${t('Listen to this chapter','이 장 듣기')}</button><a class="outline-button" href="${href('album','ch'+a.id)}">${t('Lyrics for this album','이 앨범의 가사')}</a></div><article class="reader-content">${ARCHIVE.chapters[state.lang][a.id]}</article>${(ARCHIVE.media[a.id]||[]).length?`<section class="reader-films"><h3>${t('Films from this chapter','이 장의 영상')}</h3>${ARCHIVE.media[a.id].map(m=>mediaIframe(m.src,m.title)).join('')}</section>`:''}<nav class="reader-navigation">${a.id>1?`<a class="outline-button" href="${href('chapter',a.id-1)}">${t('Previous chapter','이전 장')}</a>`:'<span></span>'}${a.id<9?`<a class="primary-button" href="${href('chapter',a.id+1)}">${t('Next chapter','다음 장')} · ${e(albumTitle(ALBUMS[a.id]))}</a>`:`<a class="primary-button" href="${href('archive','book')}">${t('Get the complete book','전자책 보기')}</a>`}</nav>`}
if(state.view==='album'){const core=/^ch[1-9]$/.test(state.album),a=core?ALBUMS[Number(state.album.slice(2))-1]:null;const title=a?albumTitle(a):sideTitle(state.album);return `${heading(t('Album & lyrics','앨범과 가사'),e(title),a?chapterWord(a.id):e(sideText(state.album,'label')))}<div class="album-index"><img src="/assets/album-${state.album}.webp" alt="${e(title)}" width="260" height="260"><div>${a?`<p>${e(t(a.summary,KO_ALBUMS[a.id-1][2]))}</p><a class="outline-button" href="${href('chapter',a.id)}">${t('Read the chapter','이 장 읽기')}</a>`:`<p>${e(sideText(state.album,'blurb'))}</p>${SIDE_ALBUMS[state.album].listen?`<a class="outline-button" href="${e(SIDE_ALBUMS[state.album].listen)}" target="_blank" rel="noopener">${t('Open the album on '+(SIDE_ALBUMS[state.album].listen.includes('soundcloud')?'SoundCloud':'YouTube'),(SIDE_ALBUMS[state.album].listen.includes('soundcloud')?'SoundCloud':'YouTube')+'에서 앨범 듣기')}</a>`:''}${state.album==='hanyang'?`<p class="extra-series">${t('HANYANG is also a series: the neighbours of Hanyang, on camera — a Joseon mockumentary.','HANYANG은 시리즈이기도 하다. 한양의 이웃들, 카메라 앞에 서다 — 조선 모큐멘터리.')}</p><a class="outline-button" href="${HANYANG_SERIES}" target="_blank" rel="noopener">${t('Watch the series on YouTube','YouTube에서 시리즈 보기')}</a>`:''}`}${trackRows(albumTracks(state.album))}</div></div>`}
const song=TRACKS.find(s=>s.id===state.song),lyrics=ARCHIVE.lyrics[state.song],album=albumOf(state.song),siblings=albumTracks(album),index=siblings.findIndex(s=>s.id===state.song);return `<div class="reader-top"><a href="${href('album',album)}">${t('Back to the album','앨범으로 돌아가기')}</a><span>${t('Track','트랙')} ${index+1} / ${siblings.length}</span></div>${heading(t('Lyrics & translation','가사와 번역'),e(trackTitle(song)),e(t(song.ko,song.title)))}<div class="reader-tools"><button class="primary-button" data-play="${song.id}">${t('Listen to this song','이 곡 듣기')}</button><label class="translation-toggle"><input id="show-translation" type="checkbox" ${state.translations?'checked':''}>${t('Show Korean alongside English','영어 번역 함께 보기')}</label></div><article class="lyrics-reader ${state.translations?'parallel':''}">${lyrics.stanzas.map((st,i)=>`<div class="stanza" id="stanza-${i}"><p lang="${state.lang}">${st[state.lang].map(line=>highlight(line,state.query)).join('<br>')}</p>${state.translations?`<p class="translation" lang="${t('ko','en')}">${st[t('ko','en')].map(line=>highlight(line,state.query)).join('<br>')}</p>`:''}</div>`).join('')}</article><nav class="reader-navigation">${index>0?`<a class="outline-button" href="${href('song',siblings[index-1].id)}">${t('Previous song','이전 곡')}</a>`:'<span></span>'}${index<siblings.length-1?`<a class="primary-button" href="${href('song',siblings[index+1].id)}">${t('Next song','다음 곡')} · ${e(trackTitle(siblings[index+1]))}</a>`:`<a class="outline-button" href="${href('archive','songs')}">${t('All songs','전곡 보기')}</a>`}</nav>`}
function highlight(text,query){const raw=String(text);if(!query?.trim())return e(raw);const q=query.trim().normalize('NFC').replace(/[.*+?^${}()|[\]\\]/g,'\\$&');try{let r=new RegExp(q,'giu'),last=0,out='',m;while((m=r.exec(raw))!==null){out+=e(raw.slice(last,m.index))+'<mark>'+e(m[0])+'</mark>';last=m.index+m[0].length;if(!m[0].length)break}return out+e(raw.slice(last))}catch{return e(raw)}}
function findLyrics(){const q=state.query.trim().normalize('NFKC').toLocaleLowerCase();if(!q)return [];return TRACKS.map(song=>{const lyrics=ARCHIVE.lyrics[song.id];const hits=[];for(let i=0;i<lyrics.stanzas.length;i++){let st=lyrics.stanzas[i];for(const lang of ['ko','en'])for(const line of st[lang])if(line.normalize('NFKC').toLocaleLowerCase().includes(q))hits.push({line,lang,stanza:i})}const titleHit=[song.ko,song.title].some(s=>s.toLocaleLowerCase().includes(q));return {song,hits,titleHit}}).filter(r=>r.hits.length||r.titleHit)}
function searchResults(){if(!state.query.trim())return `<div class="empty-state"><h3>${t('One word you remember is enough.','기억나는 단어 하나면 됩니다.')}</h3><p>${t('Search Korean lyrics, English translations, or a song title.','한국어 가사, 영어 번역, 곡 제목으로 찾아보세요.')}</p><div class="filters">${t('salt|name|seal|empty line','소금|이름|봉인|빈 줄').split('|').map(q=>`<button data-query="${q}">${q}</button>`).join('')}</div></div>`;const results=findLyrics();if(!results.length)return `<div class="empty-state"><h3>${t('No matching songs.','검색 결과가 없습니다.')}</h3><p>${t('Try a shorter phrase, a Korean word, or its English translation.','더 짧은 문구나 한국어 단어, 영어 번역으로 다시 찾아보세요.')}</p></div>`;return `<p class="result-count" role="status">${t(`${results.length} songs found`,`${results.length}곡을 찾았습니다`)}</p><div class="search-results-list">${results.map(r=>`<a class="search-result" href="${href('song',r.song.id)}" data-search-song="${r.song.id}"><span class="eyebrow">${r.song.id.startsWith('hp')?'HANPAN':r.song.id.startsWith('ch0')?t('Origin EP','기원 외전'):chapterWord(Number(r.song.id.match(/ch(\d)/)[1]))}</span><h3>${highlight(trackTitle(r.song),state.query)}</h3>${r.hits.slice(0,3).map(h=>`<p lang="${h.lang}">${highlight(h.line,state.query)}</p>`).join('')}<span class="search-result-label">${t('Open this song and the matched lyrics','곡과 검색된 가사 보기')}</span></a>`).join('')}</div>`}
function archiveView(){const names=sectionNames();let content='';switch(state.archive){
case 'summary':content=`<p class="spoiler-note">${t('This summary reveals the story through chapter 9.','제9장까지의 줄거리와 주요 결말이 포함되어 있습니다.')}</p><div class="summary-grid">${ARCHIVE.summary[state.lang].map(s=>`<article class="summary-card"><p class="eyebrow">${chapterWord(s.id)} · ${e(t(TRILOGIES[ALBUMS[s.id-1].trilogy].name,TRILOGIES[ALBUMS[s.id-1].trilogy].ko))}</p><h3>${e(albumTitle(ALBUMS[s.id-1]))}</h3><div class="imported-text">${s.html}</div><a class="outline-button" href="${href('chapter',s.id)}">${t('Read this chapter','이 장 읽기')}</a></article>`).join('')}</div>`;break;
case 'songs':{let f=state.songsFilter||'all';content=`<p class="section-description">${t('36 songs in the main story, four in Nameless (TALSWE’s origin EP), nine in Jongno, nine in Seasons That Never Were, eight in HANPAN and nine in HANYANG.','본편 36곡, 탈쇠의 기원 외전 이름 없는 4곡, 종로 9곡, 없는 계절들 9곡, 한판 8곡, 한양 9곡.')}</p><div class="filters">${[['all',t('All releases','전체')],['main',t('Main story','본편')],...Object.keys(SIDE_ALBUMS).map(id=>[id,sideText(id,'filter')])].map(([id,label])=>`<button data-songs-filter="${id}" aria-pressed="${f===id}">${label}</button>`).join('')}</div><div class="all-albums">${[...ALBUMS.map(a=>({id:'ch'+a.id,title:albumTitle(a),label:chapterWord(a.id)})),...Object.keys(SIDE_ALBUMS).map(id=>({id,title:sideTitle(id),label:sideText(id,'label')}))].filter(a=>f==='all'||f==='main'&&/^ch[1-9]$/.test(a.id)||a.id===f).map(a=>`<article class="song-album"><div class="song-album-title"><img src="/assets/album-${a.id}.webp" alt="${e(a.title)}" width="90" height="90" loading="lazy"><div><p class="eyebrow">${a.label}</p><h3><a href="${href('album',a.id)}">${e(a.title)}</a></h3></div></div>${trackRows(albumTracks(a.id))}</article>`).join('')}</div>`;break}
case 'search':content=`<div class="search-box"><label for="lyrics-query">${t('Search all '+TRACKS.length+' songs, in Korean or English',TRACKS.length+'곡의 한국어 가사와 영어 번역 검색')}</label><div class="search-input-row"><input type="search" id="lyrics-query" value="${e(state.query)}" placeholder="${t('A word, a line, a song title…','단어, 가사 한 줄, 곡 제목…')}" autocomplete="off"><button class="outline-button" data-clear-search>${t('Clear','지우기')}</button></div></div><div id="search-results">${searchResults()}</div>`;break;
case 'timeline':content=`<p class="section-description">${t('Events and the movement of the paper, from the palace to the far future. Relative years follow the published chronology.','궁궐에서 먼 훗날까지, 사건과 종이의 이동을 따라갑니다. 상대 연도는 기존에 공개된 연표를 따릅니다.')}</p><p class="spoiler-note">${t('Contains story spoilers. Bun-i’s age is inconsistent across the published chronology and chapters; that detail remains unresolved.','주요 줄거리가 포함되어 있습니다. 공개된 연표와 본문 사이에 분이의 나이가 일치하지 않는 부분이 있어, 해당 설정은 아직 정리 중입니다.')}</p><div class="filters">${['all','fire','sea','iron'].map(f=>`<button data-timeline="${f}" aria-pressed="${state.timeline===f}">${f==='all'?t('All events','전체 사건'):t(TRILOGIES[f].name,TRILOGIES[f].ko)}</button>`).join('')}</div><ol class="timeline-list">${ARCHIVE.timeline[state.lang].filter(ev=>state.timeline==='all'||ev.trilogy===state.timeline).map(ev=>`<li style="--accent:${TRILOGIES[ev.trilogy]?.color||'#59615c'}"><span class="timeline-year">${e(ev.year)}</span><article><p class="eyebrow">${ev.chapter?chapterWord(ev.chapter):''}</p><h3>${e(ev.title)}</h3><p>${e(ev.body)}</p>${ev.chapter?`<a href="${href('chapter',ev.chapter)}">${t('Read this chapter','이 장 읽기')}</a>`:''}</article></li>`).join('')}</ol>`;break;
case 'ledger':{const list=ARCHIVE.ledger[state.lang],hand=list[state.ledger];content=`<p class="section-description">${t('Follow the ledger through nine keepers and places. No one starts out intending to preserve it for centuries.','장부가 거친 아홉 손과 자리를 따라갑니다. 누구도 처음부터 이 종이를 수백 년 지킬 생각은 없었습니다.')}</p><p class="spoiler-note">${t('This path reveals events across the complete story.','전체 이야기의 주요 사건이 포함되어 있습니다.')}</p><div class="ledger-layout"><ol class="ledger-steps">${list.map((h,i)=>`<li><button data-ledger="${i}" aria-pressed="${state.ledger===i}"><span>${String(i+1).padStart(2,'0')}</span><b>${e(h.who)}</b></button></li>`).join('')}</ol><article class="ledger-detail" aria-live="polite"><span class="ledger-number">${String(state.ledger+1).padStart(2,'0')}</span><p class="eyebrow">${e(hand.duration)}</p><h3>${e(hand.who)}</h3><p>${e(hand.body)}</p>${hand.chapter?`<a class="outline-button" href="${href('chapter',hand.chapter)}">${chapterWord(hand.chapter)} · ${t('Read','읽기')}</a>`:''}<div class="album-bottom"><button data-ledger-step="-1" ${state.ledger===0?'disabled':''}>${t('Previous keeper','이전 손')}</button><button data-ledger-step="1" ${state.ledger===8?'disabled':''}>${t('Next keeper','다음 손')}</button></div></article></div>`;break}
case 'history':content=`<p class="section-description">${t('The people and events are fictional. These notes explain the institutions, customs and records referred to in the songs.','인물과 사건은 허구입니다. 노래에 등장하는 제도와 풍습, 기록의 배경을 살펴봅니다.')}</p><div class="history-notes">${ARCHIVE.history[state.lang].map((n,i)=>`<details><summary><span>${String(i+1).padStart(2,'0')}</span>${e(n.title)}</summary><div class="imported-text">${n.html.replace(/<h3[^>]*>[^]*?<\/h3>/,'')}</div></details>`).join('')}</div>`;break;
case 'book':content=`<p class="section-description">${t('The complete nine-chapter story, available to read or download in either language. Free, with no email signup.','아홉 장으로 이어지는 전체 이야기. 한국어와 영어로 읽거나 내려받을 수 있습니다. 이메일 등록 없이 무료로 제공됩니다.')}</p><div class="book-downloads">${[['ko','한국어판','Korean edition','93','joseon-stories-kr.pdf'],['en','영어판','English edition','147','joseon-stories.pdf']].map(([lang,ko,en,pages,file])=>`<article><p class="eyebrow">PDF · ${pages}${t(' pages','쪽')} · ~19 MB</p><h3>${t(en,ko)}</h3><p lang="${lang}">${lang==='ko'?'조선 이야기':'JOSEON STORIES'}</p><a class="primary-button" href="/book/${file}" download>${t('Download PDF','PDF 내려받기')}</a></article>`).join('')}</div><div class="book-body imported-text">${ARCHIVE.book[state.lang]}</div><a class="outline-button" href="${href('chapter',1)}">${t('Read chapter 1 here','여기서 제1장 읽기')}</a>`;break;
case 'contact':content=`<div class="contact-panel"><p class="eyebrow">demosaii</p><h3>${t('Get in touch.','이야기를 전해주세요.')}</h3><p>${t('Licensing, collaboration, interviews, or a typo you spotted — you can contact demosaii directly.','음원 사용, 협업, 인터뷰, 발견한 오탈자 등 어떤 이야기든 demosaii에게 직접 전할 수 있습니다.')}</p><a class="contact-email" href="mailto:demosaii2026@gmail.com">demosaii2026@gmail.com</a><a class="outline-button" href="mailto:demosaii2026@gmail.com">${t('Open your email app','이메일 앱 열기')}</a></div>`;break;
}
return `${heading(t('The archive','기록 보관소'),names[state.archive])}<nav class="archive-nav" aria-label="${t('Archive sections','자료실 메뉴')}">${Object.entries(names).map(([id,name])=>`<a href="${href('archive',id)}" ${state.archive===id?'aria-current="page"':''}>${name}</a>`).join('')}</nav>${content}`}
function render(){document.documentElement.lang=state.lang;document.title=t('조선 이야기 JOSEON STORIES · Explorer','조선 이야기 · JOSEON STORIES');const active=state.view==='character'?'characters':['chapter','album','song'].includes(state.view)?(state.view==='chapter'?'story':'archive'):state.view;const labels={story:t('Story & albums','이야기와 앨범'),characters:t('Characters','인물'),map:t('Story map','지도'),archive:t('The archive','자료실'),worlds:t('Other worlds','다른 세계')};const content=state.view==='story'?storyView():state.view==='characters'?charactersView():state.view==='character'?characterView():state.view==='map'?mapView():state.view==='archive'?archiveView():state.view==='worlds'?worldsView():readerView();$('#app').innerHTML=`<a class="skip" href="#explorer">${t('Skip to the explorer','본문으로 바로 가기')}</a><header class="site-header"><a class="brand" href="${href('story','1')}"><span class="seal" lang="ko" aria-hidden="true">조선</span><span><span lang="ko">조선 이야기</span><strong>JOSEON STORIES</strong></span></a><div class="header-end"><span class="byline">${t('a music universe by','음악으로 쓴 이야기')} <b>demosaii</b></span>${langButtons()}</div></header><main>${state.view==='story'?intro():''}<div class="explorer-wrap" id="explorer"><div class="tabs" role="tablist" aria-label="${t('Explore Joseon Stories','조선 이야기 탐색')}">${Object.entries(labels).map(([id,label],i)=>`<button role="tab" id="tab-${id}" data-tab="${id}" aria-selected="${active===id}" aria-controls="panel-${id}" tabindex="${active===id?0:-1}">${label}<span>0${i+1}</span></button>`).join('')}</div>${Object.keys(labels).map(id=>`<section role="tabpanel" id="panel-${id}" aria-labelledby="tab-${id}" ${id===active?'':'hidden'}>${id===active?content:''}</section>`).join('')}</div></main><section class="about-line"><span class="mini-seal" lang="ko">기록</span><p>${t('<b>Gugak</b> means Korean traditional music. Gayageum, haegeum and janggu meet hip-hop here. The original Korean lyrics and English translations are available throughout the archive.','가야금과 해금, 장구가 힙합과 만납니다. 모든 곡의 한국어 가사와 영어 번역, 이야기를 이 자료실에서 읽을 수 있습니다.')}</p></section><footer><a class="brand-name" href="https://www.youtube.com/@demosaii" target="_blank" rel="noopener">demosaii</a><span>조선 이야기 · JOSEON STORIES</span><a href="${href('archive','contact')}">${t('Contact','문의')}</a></footer>`;$('.close-button').setAttribute('aria-label',t('Close details','닫기'));upgradeLinks($('#app'));const pageHeading=$('#app .section-heading h2')||$('#character-title');if(!$('#app h1')&&pageHeading){const h1=document.createElement('h1');for(const a of pageHeading.attributes)h1.setAttribute(a.name,a.value);h1.innerHTML=pageHeading.innerHTML;pageHeading.replaceWith(h1)}updateMetadata();}
function openDialog(html,kind,id){if(!dialog.open)returnFocus=document.activeElement;dialogState={kind,id};$('#dialog-content').innerHTML=`<div class="dialog-languages">${langButtons()}</div>`+html;upgradeLinks($('#dialog-content'));document.body.classList.add('modal-open');if(!dialog.open)dialog.showModal();dialog.scrollTop=0;$('.close-button').focus()}
function characterMarkup(id){const p=PEOPLE.find(p=>p.id===id);if(!p)return '';const k=KO_PEOPLE[p.id],songs=p.tracks.map(id=>TRACKS.find(s=>s.id===id)).filter(Boolean);return `<div class="dialog-character"><img src="/assets/${p.id}.webp" alt="${e(personName(p))}" width="220" height="294"><div><p class="eyebrow" lang="${t('ko','en')}">${e(t(p.ko,p.name))}</p><h2 id="dialog-title">${e(personName(p))}</h2><p class="role">${e(t(p.role,k[0]))}</p><p>${e(t(p.intro,k[1]))}</p><details><summary>${t('Reveal their later story · spoilers','이후의 이야기 펼치기 · 스포일러')}</summary><p>${e(t(p.spoiler,k[2]))}</p></details><div class="dialog-chapters">${p.chapters.map(n=>`<button data-goto="${n}">${chapterWord(n)}</button>`).join('')}</div>${p.id==='talswe'?`<div class="actions"><a class="outline-button" href="${href('album','ch0')}">${t('Explore the origin EP','기원 외전 보기')}</a></div>`:''}</div></div>${songs.length?`<h3 class="dialog-song-heading">${t('Songs connected to '+p.name,personName(p)+'의 노래')}</h3>${trackRows(songs)}`:''}`}
function openCharacter(id){openDialog(characterMarkup(id),'character',id)}
function characterView(){return `<div class="reader-top"><a href="${href('characters','all')}">${t('All characters','전체 인물')}</a></div><article class="character-page">${characterMarkup(state.character).replace('id="dialog-title"','id="character-title"')}</article>`}

function playTrack(id){const s=TRACKS.find(s=>s.id===id);if(!s)return;let embed=s.embed||'',provider=s.listen?.includes('soundcloud.com')?'SoundCloud':'YouTube';if(!embed&&s.listen){const v=new URL(s.listen).searchParams.get('v');if(v&&/^[-\w]{11}$/.test(v)){const list=new URL(s.listen).searchParams.get('list');embed='https://www.youtube-nocookie.com/embed/'+v+(list?'?list='+encodeURIComponent(list):'')}}openDialog(`<div class="dialog-player"><p class="eyebrow">${t('Listen','듣기')} · ${e(t(s.ko,s.title))}</p><h2 id="dialog-title">${e(trackTitle(s))}</h2>${embed?mediaIframe(embed,trackTitle(s)):''}<p>${t('The song is in Korean. Open the lyrics here in either language.','노래는 한국어입니다. 한국어 가사와 영어 번역을 이곳에서 읽을 수 있습니다.')}</p><div class="actions"><a class="primary-button" href="${href('song',id)}">${t('Read the lyrics','가사 읽기')}</a>${s.listen?`<a class="outline-button" href="${e(s.listen)}" target="_blank" rel="noopener">${t('Open on '+provider,provider+'에서 듣기')}</a>`:''}</div></div>`,'player',id)}
function closeDialog(){if(dialog.open)dialog.close()}
dialog.addEventListener('close',()=>{if(dialog.open)return;dialogState=null;document.body.classList.remove('modal-open');$('#dialog-content').innerHTML='';if(returnFocus?.isConnected)returnFocus.focus()});
dialog.addEventListener('click',event=>{if(event.target===dialog){const r=dialog.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)closeDialog()}});
function navigate(view,id='',scroll=true){closeDialog();state.view=view;if(view==='story'||view==='chapter')state.chapter=Math.min(9,Math.max(1,Number(id)||state.chapter));if(view==='archive')state.archive=Object.hasOwn(sectionNames(),id)?id:state.archive;if(view==='map')state.place=Object.hasOwn(ARCHIVE.places.en,id)?id:state.place;if(view==='characters'&&['all','fire','sea','iron'].includes(id))state.filter=id;if(view==='song'&&ARCHIVE.lyrics[id])state.song=id;if(view==='album'&&[...Object.keys(SIDE_ALBUMS),...Array.from({length:10},(_,i)=>'ch'+i)].includes(id))state.album=id;render();saveRoute();if(scroll)$('#explorer').scrollIntoView({block:'start',behavior:'instant'})}
function setLanguage(lang){if(!['en','ko'].includes(lang)||lang===state.lang)return;const modal=dialogState?{...dialogState,spoilers:!!dialog.querySelector('details')?.open}:null;state.lang=lang;try{localStorage.setItem('joseon-language',lang)}catch{}render();saveRoute();if(modal){if(modal.kind==='character')openCharacter(modal.id);else playTrack(modal.id);if(modal.spoilers&&dialog.querySelector('details'))dialog.querySelector('details').open=true}}
function applyRoute(){const legacy=ROUTES.legacy(location.hash,state.lang);if(legacy)history.replaceState(null,'',legacy);const route=ROUTES.parse(location.pathname);if(!route){renderNotFound();return}state.lang=route.lang;state.view=route.view;const id=route.id;if(['story','chapter'].includes(state.view))state.chapter=Number(id);if(state.view==='song')state.song=id;if(state.view==='album')state.album=id;if(state.view==='archive')state.archive=id;if(state.view==='map')state.place=id;if(state.view==='character')state.character=id;if(state.view==='characters'){const filter=new URLSearchParams(location.search).get('trilogy');state.filter=['fire','sea','iron'].includes(filter)?filter:'all'}if(state.view==='archive'&&state.archive==='search')state.query=new URLSearchParams(location.search).get('q')||'';closeDialog();render();window.dispatchEvent(new Event('joseon:navigate'));if(state.view==='characters'&&PEOPLE.some(p=>p.id===location.hash.slice(1)))openCharacter(location.hash.slice(1));}
function upgradeLinks(root){for(const b of root.querySelectorAll('button[data-tab],button[data-chapter],button[data-goto],button[data-character],button[data-place],button[data-filter],button[data-lang]')){let url;const d=b.dataset;if(d.lang){const old=state.lang;state.lang=d.lang;url=currentRoute();state.lang=old}else if(d.tab)url=href(d.tab,({story:state.chapter,characters:state.filter,map:state.place,archive:state.archive})[d.tab]||'');else if(d.chapter||d.goto)url=href('story',d.chapter||d.goto);else if(d.character)url=href('character',d.character);else if(d.place)url=href('map',d.place);else if(d.filter)url=href('characters',d.filter);const a=document.createElement('a');for(const attr of b.attributes)a.setAttribute(attr.name,attr.value);a.setAttribute('href',url);if(!a.hasAttribute('role'))a.setAttribute('role','button');a.innerHTML=b.innerHTML;b.replaceWith(a)}for(const a of root.querySelectorAll('a[href^="#"]')){const mapped=ROUTES.legacy(a.getAttribute('href'),state.lang);if(mapped)a.setAttribute('href',mapped)}}
function renderNotFound(){const ko=location.pathname.startsWith('/en/')?false:true;document.documentElement.lang=ko?'ko':'en';document.title=ko?'페이지를 찾을 수 없습니다 | 조선 이야기':'Page not found | JOSEON STORIES';$('#app').innerHTML=`<main class="explorer-wrap"><section class="empty-state"><h1>${ko?'페이지를 찾을 수 없습니다.':'This page could not be found.'}</h1><p>${ko?'주소를 확인하거나 첫 화면으로 돌아가세요.':'Check the address, or return to the story.'}</p><a class="primary-button" href="${ko?'/':'/en/'}">${ko?'조선 이야기':'JOSEON STORIES'}</a></section></main>`;document.head.querySelector('meta[name="robots"]')?.setAttribute('content','noindex,nofollow');}

document.addEventListener('click',event=>{const a=event.target.closest('a[href]');if(a){if(event.button&&event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey||a.hasAttribute('download')||a.target==='_blank')return;const url=new URL(a.getAttribute('href'),location.href);if(url.origin!==location.origin||url.hash&&!ROUTES.legacy(url.hash,state.lang))return;if(!ROUTES.parse(url.pathname))return;event.preventDefault();if(a.dataset.lang)return setLanguage(a.dataset.lang);if(a.dataset.character)return openCharacter(a.dataset.character);if(a.dataset.tab)return navigate(a.dataset.tab,({story:state.chapter,characters:state.filter,map:state.place,archive:state.archive})[a.dataset.tab]||'');if(a.dataset.chapter)return navigate('story',a.dataset.chapter,false);if(a.dataset.goto)return navigate('story',a.dataset.goto);if(a.dataset.filter)return navigate('characters',a.dataset.filter,false);if(a.dataset.place){navigate('map',a.dataset.place,false);if(window.matchMedia?.('(max-width: 700px)')?.matches)$('#map-detail')?.scrollIntoView({block:'start',behavior:'instant'});return}if(a.dataset.searchSong)state.translations=true;history.pushState(null,'',url.pathname+url.search);applyRoute();$('#explorer')?.scrollIntoView({block:'start',behavior:'instant'});if(a.dataset.searchSong)$('mark')?.scrollIntoView({block:'center',behavior:'instant'});return}const b=event.target.closest('button');if(!b)return;if(b.classList.contains('close-button'))return closeDialog();if(b.dataset.lang)return setLanguage(b.dataset.lang);if(b.dataset.tab)return navigate(b.dataset.tab,({story:state.chapter,characters:state.filter,map:state.place,archive:state.archive})[b.dataset.tab]||'');if(b.dataset.chapter)return navigate('story',b.dataset.chapter,false);if(b.dataset.step)return navigate('story',state.chapter+Number(b.dataset.step));if(b.dataset.goto)return navigate('story',b.dataset.goto);if(b.dataset.filter)return navigate('characters',b.dataset.filter,false);if(b.dataset.character)return openCharacter(b.dataset.character);if(b.dataset.play)return playTrack(b.dataset.play);if(b.dataset.place){navigate('map',b.dataset.place,false);if(window.matchMedia?.('(max-width: 700px)')?.matches)$('#map-detail')?.scrollIntoView({block:'start',behavior:'instant'});return}if(b.dataset.timeline){state.timeline=b.dataset.timeline;render();return}if(b.dataset.ledger!==undefined){state.ledger=Number(b.dataset.ledger);render();return}if(b.dataset.ledgerStep){state.ledger=Math.min(8,Math.max(0,state.ledger+Number(b.dataset.ledgerStep)));render();return}if(b.dataset.songsFilter){state.songsFilter=b.dataset.songsFilter;render();return}if(b.dataset.query){state.query=b.dataset.query;render();saveRoute(true);$('#lyrics-query')?.focus();return}if(b.hasAttribute('data-clear-search')){state.query='';render();saveRoute(true);$('#lyrics-query')?.focus()}});
document.addEventListener('input',event=>{if(event.target.id==='lyrics-query'){state.query=event.target.value;$('#search-results').innerHTML=searchResults();saveRoute(true)}});
document.addEventListener('change',event=>{if(event.target.id==='map-select'){navigate('map',event.target.value,false);if(window.matchMedia?.('(max-width: 700px)')?.matches)$('#map-detail')?.scrollIntoView({block:'start',behavior:'instant'})}if(event.target.id==='show-translation'){state.translations=event.target.checked;render();$('#show-translation')?.focus()}});
document.addEventListener('keydown',event=>{if(event.target.getAttribute('role')!=='tab'||!['ArrowLeft','ArrowRight','Home','End'].includes(event.key))return;event.preventDefault();const tabs=$$('[data-tab]'),i=tabs.indexOf(event.target),next=event.key==='Home'?0:event.key==='End'?tabs.length-1:(i+(event.key==='ArrowRight'?1:-1)+tabs.length)%tabs.length,id=tabs[next].dataset.tab;navigate(id,'',false);$('#tab-'+id)?.focus()});
window.addEventListener('hashchange',()=>{if(ROUTES.legacy(location.hash,state.lang))applyRoute()});window.addEventListener('popstate',applyRoute);
applyRoute();

/* ============================================================
   INK BLOTS  (added 2026-11-10)
   A click on empty paper leaves a small ink blot that spreads
   and fades in under three seconds, with one soft gayageum note. Never on text, links,
   buttons, images or the player. Styles live in style.css.
   ============================================================ */
(function(){
  if(window.__joseonInk)return;window.__joseonInk=true;
  if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  var cv=document.createElement('canvas');cv.id='ji-ink';cv.setAttribute('aria-hidden','true');document.body.appendChild(cv);
  var c=cv.getContext('2d'),blobs=[],running=false,d=1;
  function size(){d=Math.min(window.devicePixelRatio||1,2);cv.width=innerWidth*d;cv.height=innerHeight*d}
  size();window.addEventListener('resize',size);
  function rnd(a,b){return a+Math.random()*(b-a)}
  function shape(){var k=16,a=[],i,p;for(i=0;i<k;i++)a.push(rnd(.78,1.14));for(p=0;p<2;p++)for(i=0;i<k;i++)a[i]=(a[i]+a[(i+1)%k]+a[(i+k-1)%k])/3;return a}
  function add(x,y){
    var R=rnd(34,66),parts=[{dx:0,dy:0,r:1,s:shape()}],n=4+(Math.random()*6|0);
    for(var i=0;i<n;i++){var an=rnd(0,6.283),dd=rnd(.6,1.5);parts.push({dx:Math.cos(an)*dd,dy:Math.sin(an)*dd,r:rnd(.06,.26),s:shape()})}
    blobs.push({x:x,y:y,R:R,t0:performance.now(),life:2800,parts:parts});
    if(blobs.length>6)blobs.shift();
    if(!running){running=true;requestAnimationFrame(tick)}
  }
  function tick(now){
    c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,cv.width,cv.height);c.setTransform(d,0,0,d,0,0);
    blobs=blobs.filter(function(b){return now-b.t0<b.life});
    var sy=window.scrollY;
    blobs.forEach(function(b){
      var age=now-b.t0,g=1-Math.pow(1-Math.min(age/900,1),3),lf=age/b.life;
      var a=.42*Math.min(1,age/90)*(lf<.45?1:1-(lf-.45)/.55);
      b.parts.forEach(function(p){
        var sp=.4+.6*g,cx=b.x+p.dx*b.R*sp,cy=b.y-sy+p.dy*b.R*sp,r=p.r*b.R*(.3+.7*g);
        var gr=c.createRadialGradient(cx,cy,0,cx,cy,r*1.15);
        gr.addColorStop(0,'rgba(24,20,16,'+a+')');gr.addColorStop(.6,'rgba(24,20,16,'+a*.8+')');
        gr.addColorStop(.88,'rgba(24,20,16,'+a*.3+')');gr.addColorStop(1,'rgba(24,20,16,0)');
        c.fillStyle=gr;c.beginPath();
        for(var k=0;k<p.s.length;k++){var an=k/p.s.length*6.283,rr=r*p.s[k]*1.15,X=cx+Math.cos(an)*rr,Y=cy+Math.sin(an)*rr;if(k)c.lineTo(X,Y);else c.moveTo(X,Y)}
        c.closePath();c.fill();
      });
    });
    if(blobs.length)requestAnimationFrame(tick);
    else{running=false;c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,cv.width,cv.height)}
  }

  /* a soft gayageum string with each blot — made in code, no audio files */
  var ac=null,out=null,bufs=[];
  var NOTES=[155.56,174.61,207.65,233.08,261.63,311.13,349.23,415.30,466.16,523.25,622.25,698.46];
  function pluckBuf(f){
    var sr=ac.sampleRate,L=Math.floor(sr*2.6),N=Math.max(2,Math.round(sr/f)),b=ac.createBuffer(1,L,sr),o=b.getChannelData(0),dl=new Float32Array(N),i,k=0,m=0,pk=0;
    for(i=0;i<N;i++)dl[i]=Math.random()*2-1;
    for(i=1;i<N;i++)dl[i]=(dl[i]+dl[i-1])*.5;
    for(i=0;i<N;i++)m+=dl[i];m/=N;for(i=0;i<N;i++)dl[i]-=m;
    var g=Math.pow(.5,1/(f*.9));
    for(i=0;i<L;i++){var a=dl[k];dl[k]=(a+dl[(k+1)%N])*.5*g;o[i]=a;if(Math.abs(a)>pk)pk=Math.abs(a);k=(k+1)%N}
    var fade=Math.floor(sr*.25);for(i=0;i<L;i++){o[i]*=.9/(pk||1);if(i>L-fade)o[i]*=(L-i)/fade}
    return b;
  }
  function initSound(){
    if(ac)return true;
    var AC=window.AudioContext||window.webkitAudioContext;if(!AC)return false;
    try{
      ac=new AC();
      out=ac.createGain();out.gain.value=.32;out.connect(ac.destination);
      var rv=ac.createConvolver(),sr=ac.sampleRate,L=Math.floor(sr*1.8),ir=ac.createBuffer(2,L,sr);
      for(var ch=0;ch<2;ch++){var x=ir.getChannelData(ch);for(var i=0;i<L;i++)x[i]=(Math.random()*2-1)*Math.pow(1-i/L,3)}
      rv.buffer=ir;var wet=ac.createGain();wet.gain.value=.28;out.connect(wet);wet.connect(rv);rv.connect(ac.destination);
    }catch(err){ac=null;return false}
    return true;
  }
  function pluck(x){
    if(!initSound())return;
    if(ac.state==='suspended')ac.resume();
    var i=Math.max(0,Math.min(11,Math.round(x/innerWidth*11+rnd(-1,1))));
    if(!bufs[i])bufs[i]=pluckBuf(NOTES[i]);
    var t=ac.currentTime+.01,s=ac.createBufferSource(),lp=ac.createBiquadFilter(),g=ac.createGain();
    s.buffer=bufs[i];lp.type='lowpass';lp.frequency.value=3200;g.gain.value=rnd(.7,1);
    s.connect(lp);lp.connect(g);g.connect(out);
    if(Math.random()<.35){s.playbackRate.setValueAtTime(1,t+.18);s.playbackRate.linearRampToValueAtTime(Math.random()<.5?1.06:.945,t+.45)}
    s.start(t);s.stop(t+2.7);
  }
  function onText(x,y){
    var r=document.caretRangeFromPoint?document.caretRangeFromPoint(x,y):null;
    if(!r||r.startContainer.nodeType!==3)return false;
    var t=r.startContainer,o=Math.min(r.startOffset,t.length-1);if(o<0)return false;
    var rr=document.createRange();rr.setStart(t,o);rr.setEnd(t,o+1);
    var b=rr.getBoundingClientRect();
    return x>=b.left-4&&x<=b.right+4&&y>=b.top-4&&y<=b.bottom+4;
  }
  document.addEventListener('click',function(ev){
    if(ev.button!==0)return;
    if(ev.target.closest('a,button,input,textarea,select,label,summary,img,svg,audio,video,iframe,dialog,[role=button],[data-play],.extras,.intro-art,.hx-stage,.hx-roster,.np'))return;
    if(String(window.getSelection?window.getSelection():''))return;
    if(onText(ev.clientX,ev.clientY))return;
    add(ev.clientX,ev.clientY+window.scrollY);
  });
})();

/* ============================================================
   LAYERED HERO · IRIS · LIVING ROSTER  (added 2026-11-15)
   Ideas from the Kasane landing page, rebuilt for hanji and ink.
   1. Hero in layers: painting · ruled lines · red sun · giant word ·
      a living character. On scroll the word blows away as petals
      and the sun swells.
   2. Iris: the dark extras band opens out of a growing circle;
      the roster opens out of a circle when the page loads.
   3. Roster (the characters page, one screen, all 14 people): the first
      person is alive from the start; each next one's ghost lands on the
      portrait and comes to life (green-screen video packed as colour +
      matte). Moves on every 8 s; arrows, swipe, arrow keys and the names
      switch by hand; hover pauses. The old card grid is hidden under it.
   Assets: /assets/living/<id>.webp (still, transparent)
           /assets/living/<id>.mp4  (top half colour, bottom half matte)
   ?still in the address shows stills only. Styles live in style.css.
   ============================================================ */
(function(){
  if(window.__joseonHx)return;window.__joseonHx=true;
  var app=document.getElementById('app');if(!app||typeof state==='undefined')return;
  var RM=!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);
  var STILL=/[?&]still\b/.test(location.search);
  var HERO_ID='hanyang';
  var ROSTER=[];/* every character, in story order; trilogy = the first one they appear in */
  var T=function(en,ko){return state.lang==='ko'?ko:en};
  var esc=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
  var clamp=function(x,a,b){return x<a?a:x>b?b:x};

  /* ---------- living character: stacked colour+matte video on WebGL ---------- */
  var VS='attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}';
  var FS='precision mediump float;varying vec2 v;uniform sampler2D t;void main(){vec3 c=texture2D(t,vec2(v.x,v.y*.5)).rgb;float a=texture2D(t,vec2(v.x,.5+v.y*.5)).r;a=smoothstep(.06,.94,a);gl_FragColor=vec4(c*a,a);}';
  var livings=[];
  function makeLiving(id){
    var wrap=document.createElement('div');wrap.className='hx-living';wrap.setAttribute('aria-hidden','true');
    var img=new Image();img.className='hx-still';img.alt='';img.decoding='async';img.src='/assets/living/'+id+'.webp';
    img.onerror=function(){img.onerror=null;img.src='/assets/'+id+'.webp';wrap.classList.add('no-cut')};
    wrap.appendChild(img);
    var L={el:wrap,id:id,want:false,play:function(){},pause:function(){},release:function(){}};
    livings.push(L);
    if(RM||STILL)return L;
    /* WebGL is set up on first play and released again (release) so only a
       couple of contexts exist at once — browsers cap them at about 16. */
    var cv=null,gl=null,tex=null,vid=null,loaded=false,raf=0,vis=false,dead=false;
    function init(){
      if(gl||dead)return !!gl;
      cv=document.createElement('canvas');cv.className='hx-cv';
      try{gl=cv.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:false})}catch(e){}
      if(!gl){dead=true;return false}
      var sh=function(type,src){var s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);return s};
      var pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,VS));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);
      if(!gl.getProgramParameter(pr,gl.LINK_STATUS)){gl=null;dead=true;return false}
      gl.useProgram(pr);
      var buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
      var loc=gl.getAttribLocation(pr,'p');gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
      tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
      gl.clearColor(0,0,0,0);
      wrap.appendChild(cv);
      if(!vid){
        vid=document.createElement('video');vid.muted=true;vid.defaultMuted=true;vid.loop=true;vid.playsInline=true;
        vid.setAttribute('playsinline','');vid.setAttribute('muted','');vid.preload='none';
        vid.addEventListener('playing',kick);
        vid.addEventListener('error',function(){wrap.classList.add('no-video')});
      }
      return true;
    }
    function draw(){
      if(!gl||vid.readyState<2)return;
      if(cv.width!==vid.videoWidth||cv.height!==vid.videoHeight/2){cv.width=vid.videoWidth;cv.height=vid.videoHeight/2;gl.viewport(0,0,cv.width,cv.height)}
      gl.bindTexture(gl.TEXTURE_2D,tex);
      try{gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,vid)}catch(e){return}
      gl.clear(gl.COLOR_BUFFER_BIT);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
      if(!wrap.classList.contains('live'))wrap.classList.add('live');
    }
    function loop(){draw();if(gl&&L.want&&vis&&!vid.paused){raf=vid.requestVideoFrameCallback?vid.requestVideoFrameCallback(loop):requestAnimationFrame(loop)}else raf=0}
    function kick(){if(!raf&&L.want&&vis&&vid&&!vid.paused)loop()}
    function sync(){
      if(L.want&&vis){if(!init())return;if(!loaded){loaded=true;vid.src='/assets/living/'+id+'.mp4';vid.load()}var p=vid.play();if(p&&p.catch)p.catch(function(){})}
      else if(vid&&!vid.paused)vid.pause();
    }
    if('IntersectionObserver' in window)new IntersectionObserver(function(es){vis=es[0].isIntersecting;sync()},{rootMargin:'200px'}).observe(wrap);else vis=true;
    L.play=function(){L.want=true;sync()};L.pause=function(){L.want=false;sync()};
    L.release=function(){
      L.want=false;sync();wrap.classList.remove('live');
      if(gl){var ext=gl.getExtension('WEBGL_lose_context');if(ext)ext.loseContext();gl=null}
      if(cv){cv.remove();cv=null}
    };
    return L;
  }


  /* ---------- the hero stage (built once, re-attached after every render) ---------- */
  var stage=document.createElement('div');stage.className='hx-stage';
  stage.innerHTML='<div class="hx-bg" aria-hidden="true"></div><div class="hx-rules" aria-hidden="true"></div><div class="hx-sun" aria-hidden="true"></div><div class="hx-fog" aria-hidden="true"><i></i><i></i></div><div class="hx-word" aria-hidden="true"></div><canvas class="hx-petals" aria-hidden="true"></canvas><div class="hx-char" aria-hidden="true"></div><div class="hx-fade" aria-hidden="true"></div>'
   +'<a class="hx-out" href="'+HANYANG_SPOTIFY+'" target="_blank" rel="noopener" aria-label="HANYANG — listen on Spotify · 한양 스포티파이에서 듣기">'
   +'<span class="hx-out-disc"><img src="/assets/album-hanyang.webp" alt="" width="200" height="200"><span class="hx-out-play"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z" fill="currentColor"/></svg></span></span>'
   +'<svg class="hx-out-ring" viewBox="0 0 214 214" aria-hidden="true"><defs><path id="hxOutC" d="M107,107 m-96,0 a96,96 0 1,1 192,0 a96,96 0 1,1 -192,0"/></defs><text><textPath href="#hxOutC">HANYANG · IS OUT · 한양 · 지금 듣기 ·</textPath></text></svg>'
   +'<span class="hx-out-hint" aria-hidden="true">CLICK · 눌러서 듣기</span>'
   +'<svg class="hx-out-arrow" viewBox="0 0 160 130" aria-hidden="true"><defs><filter id="hxInk"><feTurbulence type="fractalNoise" baseFrequency="0.08" numOctaves="2" seed="5"/><feDisplacementMap in="SourceGraphic" scale="3"/></filter></defs><path d="M22 122 C 14 70, 60 34, 142 22"/><path d="M122 12 L 145 21 L 128 40"/></svg></a>';
  var heroLiving=makeLiving(HERO_ID);stage.querySelector('.hx-char').appendChild(heroLiving.el);
  var wordEl=stage.querySelector('.hx-word'),sunEl=stage.querySelector('.hx-sun'),pcv=stage.querySelector('.hx-petals'),pctx=pcv.getContext('2d');

  /* ---------- petals: the word, sampled into ~1000 pieces ---------- */
  var PAL=[[180,40,31],[201,74,72],[226,140,140],[150,30,26],[236,190,186]];
  var pts=[],pkey='',fontReady=false,lastQ=-1,flutter=0,dpr=1,sw=0,shh=0,wordBox=null;
  function rnd(seed){var x=Math.sin(seed*127.1)*43758.5453;return x-Math.floor(x)}
  function sample(){
    var r=wordEl.getBoundingClientRect(),s=stage.getBoundingClientRect();
    if(!r.width||!s.width)return;
    dpr=Math.min(window.devicePixelRatio||1,2);sw=s.width;shh=s.height;
    pcv.width=Math.round(sw*dpr);pcv.height=Math.round(shh*dpr);
    var cs=getComputedStyle(wordEl),fs=parseFloat(cs.fontSize),text=wordEl.textContent;
    var key=text+'|'+Math.round(fs)+'|'+Math.round(sw)+'|'+Math.round(shh)+'|'+fontReady;
    wordBox={x:r.left-s.left,y:r.top-s.top,w:r.width,h:r.height,fs:fs,font:cs.fontWeight+' '+fs+'px '+cs.fontFamily,text:text,ls:parseFloat(cs.letterSpacing)||0};
    if(key===pkey)return;pkey=key;
    var off=document.createElement('canvas'),W=Math.ceil(r.width),H=Math.ceil(r.height);off.width=W;off.height=H;
    var o=off.getContext('2d');paintWord(o,0,0,W,H);
    var data=o.getImageData(0,0,W,H).data,area=0,i;
    for(i=3;i<data.length;i+=16)if(data[i]>128)area++;
    area*=4;
    var target=innerWidth<700?520:1100,step=Math.max(3,Math.sqrt(area/target));
    pts=[];var n=0;
    for(var y=step/2;y<H;y+=step)for(var x=step/2;x<W;x+=step){
      var jx=x+(rnd(n+.3)-.5)*step*.6,jy=y+(rnd(n+.7)-.5)*step*.6;n++;
      var ix=clamp(jx|0,0,W-1),iy=clamp(jy|0,0,H-1);
      if(data[(iy*W+ix)*4+3]<128)continue;
      var k=pts.length,nx=jx/W;
      pts.push({x:wordBox.x+jx,y:wordBox.y+jy,s:step*(.62+rnd(k+1.1)*.5),
        d:nx*.42+rnd(k+2.2)*.16,
        vx:(.55+rnd(k+3.3)*.9),vy:-(.15+rnd(k+4.4)*.75),
        sw:(rnd(k+5.5)-.5)*2,ph:rnd(k+6.6)*6.283,spin:(rnd(k+7.7)-.5)*14,fl:2+rnd(k+8.8)*3,
        c:PAL[(rnd(k+9.9)*PAL.length)|0]});
    }
    lastQ=-1;drawPetals(true);
  }
  function paintWord(c,x,y,w,h){
    c.font=wordBox.font;c.fillStyle='rgb(28,30,33)';c.textAlign='center';c.textBaseline='middle';
    try{c.letterSpacing=wordBox.ls+'px'}catch(e){}
    var m=c.measureText(wordBox.text),asc=m.actualBoundingBoxAscent||wordBox.fs*.4,desc=m.actualBoundingBoxDescent||wordBox.fs*.4;
    c.fillText(wordBox.text,x+w/2,y+h/2+(asc-desc)/2);
  }
  function heroQ(){var intro=stage.parentNode;if(!intro)return 0;var r=intro.getBoundingClientRect();return clamp((-r.top-8)/(r.height*.62),0,1)}
  function drawPetals(force){
    if(!wordBox||!stage.isConnected)return;
    var q=RM?0:heroQ();
    if(!force&&q===lastQ&&(q===0||q===1))return;
    lastQ=q;
    var c=pctx;c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,pcv.width,pcv.height);c.setTransform(dpr,0,0,dpr,0,0);
    if(q<=0){paintWord(c,wordBox.x,wordBox.y,wordBox.w,wordBox.h);return}
    var tm=performance.now()/1000,cross=clamp(q/.05,0,1);
    if(cross<1){c.globalAlpha=1-cross;paintWord(c,wordBox.x,wordBox.y,wordBox.w,wordBox.h);c.globalAlpha=1}
    for(var i=0;i<pts.length;i++){
      var p=pts[i],tl=clamp((q-p.d*.85)/.5,0,1);
      if(tl<=0&&cross<1)continue;
      var e=tl*tl*(1.6-.6*tl),amp=p.s*6*tl;
      var x=p.x+p.vx*sw*.75*e+Math.sin(tl*7+p.ph+tm*p.fl*.35)*amp*p.sw;
      var y=p.y+p.vy*shh*.9*e+Math.cos(tl*5+p.ph+tm*.9)*amp*.5-tl*tl*shh*.08;
      var a=tl<.7?1:1-(tl-.7)/.3;if(a<=0)continue;
      var mix=clamp(tl*3.2,0,1),col=p.c;
      var R=(28+(col[0]-28)*mix)|0,G=(30+(col[1]-30)*mix)|0,B=(33+(col[2]-33)*mix)|0;
      var rot=p.ph+tl*p.spin+(tl>0?Math.sin(tm*p.fl+p.ph)*.6:0),flip=tl>0?Math.cos(tm*p.fl*.8+p.ph*2):1;
      var sz=p.s*(1+tl*.9);
      c.globalAlpha=a*(cross<1?cross:1);c.fillStyle='rgb('+R+','+G+','+B+')';
      c.save();c.translate(x,y);c.rotate(rot);c.scale(1,.35+.65*Math.abs(flip));
      c.beginPath();c.ellipse(0,0,sz*.62,sz*.42,0,0,6.2832);c.fill();c.restore();
    }
    c.globalAlpha=1;
  }
  function petalLoop(){
    flutter=0;
    var q=heroQ();if(q>0&&q<1&&stage.isConnected&&stage.parentNode.getBoundingClientRect().bottom>0){drawPetals(true);flutter=requestAnimationFrame(petalLoop)}
  }

  /* ---------- roster ---------- */
  var roster=document.createElement('section');roster.className='hx-roster';roster.setAttribute('aria-labelledby','hx-roster-title');
  var rosterLiving={};
  function ensureRoster(){if(ROSTER.length||typeof PEOPLE==='undefined')return;PEOPLE.forEach(function(p){ROSTER.push({id:p.id,g:p.groups[0]})});ROSTER.forEach(function(r){rosterLiving[r.id]=makeLiving(r.id)})}
  var rosterLang='',active=-2,lastLive=null,lastFilter='all',lastGrp=null;
  /* a brush-stroke chevron with a vermilion seal dot at its point */
  var BRUSH='<svg viewBox="0 0 60 120" aria-hidden="true" focusable="false"><path class="hx-stroke" d="M12 6c9 15 24 37 38 52 1.6 1.7 1.6 3.9 0 5.6C36 79 21 99 12 114c-1.6 2.6-5 1.7-4.4-1.3 2.9-15 13.5-35 25.4-48.4 1.5-1.7 1.5-4.2 0-5.9C21 44.9 10.5 25 7.6 8.3 7 5.2 10.4 3.4 12 6z"/><circle class="hx-seal" cx="52" cy="60.8" r="3.4"/></svg>';
  function buildRoster(){
    ensureRoster();rosterLang=state.lang;active=-2;lastGrp=null;started=false;inView=false;
    var pos={},cnt={};ROSTER.forEach(function(r){cnt[r.g]=(cnt[r.g]||0)+1});var seen={};
    var ppl=ROSTER.map(function(r){return{r:r,p:PEOPLE.find(function(x){return x.id===r.id}),k:(typeof KO_PEOPLE!=='undefined'&&KO_PEOPLE[r.id])||[]}});
    roster.innerHTML='<div class="hx-pin"><div class="hx-ghosts" aria-hidden="true">'+ppl.map(function(o,i){var g=o.r.g,k=seen[g]=(seen[g]||0)+1;return '<img class="hx-ghost" data-i="'+i+'" data-g="'+g+'" style="left:'+(k/(cnt[g]+1)*100).toFixed(1)+'%;--d:'+((k-1)*.1).toFixed(1)+'s"  alt="" src="/assets/living/'+o.r.id+'.webp" onerror="this.remove()">'}).join('')+'</div>'+
      '<header class="hx-head"><p class="eyebrow">'+T(ROSTER.length+' lives · three trilogies',ROSTER.length+'명 · 세 삼부작')+'</p><h2 id="hx-roster-title">'+T('They walk through fire, sea and iron.','불과 바다와 쇠를 지나는 사람들.')+'</h2><p class="hx-hint-m">'+T('Swipe or tap the arrows to meet all '+ROSTER.length+'.','밀거나 화살표를 눌러 '+ROSTER.length+'명을 모두 만나보세요.')+'</p></header>'+
      '<div class="hx-cards">'+ppl.map(function(o,i){var tri=TRILOGIES[o.r.g],tr=o.p.tracks&&o.p.tracks[0],song=tr&&TRACKS.find(function(s){return s.id===tr});
        return '<article class="hx-card" data-i="'+i+'" style="--acc:'+tri.color+'"><div class="hx-portrait"><div class="hx-disc"></div><div class="hx-slot"></div>'+
        '<button type="button" class="hx-arrow hx-prev" aria-label="'+T('Previous person','이전 인물')+'">'+BRUSH+'</button>'+
        '<button type="button" class="hx-arrow hx-next" aria-label="'+T('Next person','다음 인물')+'">'+BRUSH+'</button></div>'+
        '<div class="hx-text"><p class="hx-tri"><span>'+String(i+1).padStart(2,'0')+'</span>'+esc(T(tri.name,tri.ko))+'</p>'+
        '<h3 class="hx-name">'+esc(T(o.p.name,o.p.ko))+'</h3><p class="hx-alt" lang="'+T('ko','en')+'">'+esc(T(o.p.ko,o.p.name))+'</p>'+
        '<p class="hx-role">'+esc(T(o.p.role,o.k[0]))+'</p><p class="hx-intro">'+esc(T(o.p.intro,o.k[1]))+'</p>'+
        '<div class="actions">'+(song?'<button class="primary-button" data-play="'+song.id+'">'+T('Hear “'+esc(song.title)+'”','「'+esc(song.ko)+'」 듣기')+'</button>':'')+
        '<a class="outline-button" role="button" data-character="'+o.r.id+'" href="'+T('/en/','/')+'characters/'+o.r.id+'.html">'+T('Their story','인물 보기')+'</a></div></div></article>'}).join('')+'</div>'+
      '<ol class="hx-dots">'+ppl.map(function(o,i){var first=!i||ppl[i-1].r.g!==o.r.g;return '<li'+(first?' class="hx-dots-g" data-tri="'+esc(T(TRILOGIES[o.r.g].name.replace('The ',''),TRILOGIES[o.r.g].ko))+'"':'')+' style="--acc:'+TRILOGIES[o.r.g].color+'"><button type="button" data-i="'+i+'" aria-pressed="false">'+esc(T(o.p.name,o.p.ko))+'</button></li>'}).join('')+'</ol>'+
      '<div class="hx-nav"><span class="hx-count" aria-live="polite"></span><span class="hx-next-label">'+T('Next','다음')+' · <b class="hx-next-name"></b></span>'+
      '<p class="hx-hint">'+T('Use the arrows beside the figure, or a name below, to meet all '+ROSTER.length+'.','인물 양옆의 화살표나 아래 이름을 눌러 '+ROSTER.length+'명을 모두 만나보세요.')+'</p></div></div>';
    ROSTER.forEach(function(r,i){roster.querySelector('.hx-card[data-i="'+i+'"] .hx-slot').appendChild(rosterLiving[r.id].el)});
  }
  function setActive(i,instant){
    if(i===active)return;active=i;updateNav();
    var cards=roster.querySelectorAll('.hx-card'),ghosts=roster.querySelectorAll('.hx-ghost'),dots=roster.querySelectorAll('.hx-dots button');
    cards.forEach(function(c,k){c.classList.toggle('on',k===i);if(k!==i)c.classList.remove('alive')});
    dots.forEach(function(d,k){d.setAttribute('aria-pressed',String(k===i))});
    var prev=lastLive;lastLive=i>=0?ROSTER[i].id:null;
    if(prev&&prev!==lastLive){rosterLiving[prev].pause();setTimeout(function(){if(lastLive!==prev)rosterLiving[prev].release()},900)}
    var grp=i>=0?ROSTER[i].g:(ROSTER[0]&&ROSTER[0].g),wait=(grp!==lastGrp&&lastGrp)?1350:0;lastGrp=grp;
    ghosts.forEach(function(g){g.classList.remove('landing','gone');g.style.transform='';g.classList.toggle('in',g.dataset.g===grp)});
    var dl=roster.querySelector('.hx-dots button[aria-pressed=true]');if(dl&&dl.scrollIntoView&&roster.querySelector('.hx-dots').scrollWidth>roster.querySelector('.hx-dots').clientWidth)dl.parentNode.parentNode.scrollTo({left:dl.parentNode.offsetLeft-40,behavior:RM?'auto':'smooth'});
    roster.classList.toggle('has-active',i>=0);
    if(i<0)return;
    var card=cards[i],g=roster.querySelector('.hx-ghost[data-i="'+i+'"]'),slot=card.querySelector('.hx-slot');
    rosterLiving[ROSTER[i].id].play();
    if(!g||RM||instant){card.classList.add('alive');if(g)g.classList.add('gone');return}
    setTimeout(function(){if(active===i)requestAnimationFrame(land)},wait);
    function land(){
      var a=g.getBoundingClientRect(),b=slot.getBoundingClientRect();
      if(!a.width||!b.width){card.classList.add('alive');return}
      var k=b.height/a.height,dx=(b.left+b.width/2)-(a.left+a.width/2),dy=(b.top+b.height/2)-(a.top+a.height/2);
      g.classList.add('landing');g.style.transform='translate('+dx+'px,'+dy+'px) scale('+k+')';
      setTimeout(function(){if(active!==i)return;card.classList.add('alive');g.classList.add('gone')},620);
    }
  }
  /* one screen: the first person is there from the start. The roster moves on by
     itself every 8 s (hover or focus pauses it); the visitor can also use the
     arrows, a swipe, the arrow keys or the names below */
  var timer=0,started=false,inView=false,paused=false,STEP=8000;
  function stopTimer(){clearTimeout(timer);timer=0}
  function queue(ms){stopTimer();if(!RM&&inView&&!paused)timer=setTimeout(function(){setActive((active+1)%ROSTER.length);queue(STEP)},ms||STEP)}
  function go(d){var n=ROSTER.length;started=true;roster.classList.add('risen');setActive(((active<0?0:active)+d+n)%n);queue(STEP*1.5)}
  function updateNav(){
    var n=ROSTER.length,i=Math.max(0,active),c=roster.querySelector('.hx-count'),nx=roster.querySelector('.hx-next-name');
    if(c)c.innerHTML='<b>'+String(i+1).padStart(2,'0')+'</b> / '+n;
    if(nx){var p=PEOPLE.find(function(x){return x.id===ROSTER[(i+1)%n].id});nx.textContent=T(p.name,p.ko)}
  }
  function rosterUpdate(vh){
    if(!roster.isConnected){stopTimer();return}
    if(RM){if(active!==99){active=99;roster.classList.add('risen');roster.querySelectorAll('.hx-card').forEach(function(c){c.classList.add('on','alive')})}return}
    var r=roster.getBoundingClientRect(),v=r.top<vh*.65&&r.bottom>vh*.35;
    if(v===inView)return;inView=v;
    if(!v){stopTimer();if(lastLive)rosterLiving[lastLive].pause();return}
    if(!started){started=true;roster.classList.add('risen');setActive(0,true)}
    else if(active>=0)rosterLiving[ROSTER[active].id].play();
    queue(STEP);
  }
  roster.addEventListener('click',function(ev){
    if(ev.target.closest('.hx-prev'))return go(-1);
    if(ev.target.closest('.hx-next'))return go(1);
    var b=ev.target.closest('.hx-dots button');if(!b)return;started=true;roster.classList.add('risen');setActive(Number(b.dataset.i));queue(STEP*1.5)});
  roster.addEventListener('pointerenter',function(ev){if(ev.pointerType==='mouse'){paused=true;stopTimer()}});
  roster.addEventListener('pointerleave',function(ev){if(ev.pointerType==='mouse'){paused=false;queue(STEP)}});
  roster.addEventListener('focusin',function(){paused=true;stopTimer()});
  roster.addEventListener('focusout',function(){paused=false;queue(STEP)});
  document.addEventListener('keydown',function(ev){
    if(!roster.isConnected||!inView||ev.altKey||ev.ctrlKey||ev.metaKey)return;
    if(ev.target.closest&&ev.target.closest('input,textarea,select,[contenteditable],[role=tab],dialog'))return;
    if(ev.key==='ArrowRight'){ev.preventDefault();go(1)}else if(ev.key==='ArrowLeft'){ev.preventDefault();go(-1)}});
  var tx=0,ty=0;
  roster.addEventListener('touchstart',function(ev){tx=ev.touches[0].clientX;ty=ev.touches[0].clientY},{passive:true});
  roster.addEventListener('touchend',function(ev){var dx=ev.changedTouches[0].clientX-tx,dy=ev.changedTouches[0].clientY-ty;if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.4)go(dx<0?1:-1)},{passive:true});

  /* ---------- iris ---------- */
  function iris(el,cx,cy,vw,vh){
    var r=el.getBoundingClientRect();
    if(RM||r.top<=vh*.12||r.top>=vh||r.bottom<=0){if(el.style.clipPath)el.style.clipPath='';return}
    var p=clamp((vh-r.top)/(vh*.78),0,1),e=p*p*(3-2*p);
    if(p>=1){if(el.style.clipPath)el.style.clipPath='';return}
    var x0=-r.left,x1=vw-r.left,y0=Math.max(0,-r.top),y1=vh-r.top;
    var R=Math.max(Math.hypot(cx-x0,cy-y0),Math.hypot(cx-x1,cy-y0),Math.hypot(cx-x0,cy-y1),Math.hypot(cx-x1,cy-y1));
    el.style.clipPath='circle('+(R*e).toFixed(1)+'px at '+cx.toFixed(1)+'px '+cy.toFixed(1)+'px)';
  }

  /* ---------- per-frame update ---------- */
  var ticking=false;
  function update(){
    ticking=false;
    var vw=document.documentElement.clientWidth,vh=innerHeight;
    var intro=stage.parentNode,q=0;
    if(stage.isConnected&&intro){
      var ir=intro.getBoundingClientRect();q=RM?0:clamp(-ir.top/ir.height,0,1);
      stage.style.setProperty('--hq',q.toFixed(4));
      document.documentElement.classList.toggle('hx-scrolled',scrollY>40);
      if(ir.bottom>0)heroLiving.play();else heroLiving.pause();
      drawPetals(false);
      if(!flutter&&!RM)flutter=requestAnimationFrame(petalLoop);
    }
    rosterUpdate(vh);
    document.querySelectorAll('#app .extras').forEach(function(x){var r=x.getBoundingClientRect();iris(x,vw/2-r.left,0,vw,vh)});
  }
  function onScroll(){if(!ticking){ticking=true;requestAnimationFrame(update)}}
  addEventListener('scroll',onScroll,{passive:true});
  addEventListener('resize',function(){pkey='';if(stage.isConnected)sample();onScroll()});

  /* ---------- scroll cue under the hero ---------- */
  var cue=document.createElement('button');cue.className='hx-cue';cue.type='button';
  cue.innerHTML='<span class="hx-cue-label"></span><span class="hx-cue-line" aria-hidden="true"></span>';
  cue.addEventListener('click',function(){var ex=app.querySelector('#explorer');if(ex)ex.scrollIntoView({behavior:RM?'auto':'smooth',block:'start'})});

  /* ---------- mount after every render ---------- */
  function mount(){
    var intro=app.querySelector('.intro'),ex=app.querySelector('#explorer');
    if(intro){
      intro.classList.add('hx');
      if(stage.parentNode!==intro)intro.insertBefore(stage,intro.firstChild);
      if(cue.parentNode!==intro)intro.appendChild(cue);
      cue.querySelector('.hx-cue-label').textContent=T('Scroll','아래로');cue.setAttribute('aria-label',T('Scroll to the albums','앨범으로 내려가기'));
      var w=T('JOSEON','조선');if(wordEl.textContent!==w){wordEl.textContent=w;pkey=''}
      wordEl.setAttribute('lang',T('en','ko'));
      sample();
    }else heroLiving.pause();
    if(state.view==='characters'&&ex){
      if(rosterLang!==state.lang){var was=active;buildRoster();if(was>=0){started=true;roster.classList.add('risen');setActive(was,true)}}
      var fresh=!roster.isConnected;
      if(roster.nextElementSibling!==ex)ex.before(roster);
      if(fresh){inView=false;if(scrollY>0)scrollTo({top:0,behavior:'instant'})}
      if(state.filter!==lastFilter){lastFilter=state.filter;if(state.filter!=='all'&&started){var fi=ROSTER.findIndex(function(r){return r.g===state.filter});if(fi>=0){setActive(fi);queue(STEP*1.5)}}}
    }else{stopTimer();inView=false;if(lastLive)rosterLiving[lastLive].pause()}
    onScroll();
  }
  new MutationObserver(mount).observe(app,{childList:true});
  mount();
  var fl=document.fonts&&document.fonts.load?document.fonts.load('400 100px "Song Myung"'):null;
  (fl||Promise.resolve()).then(function(){return document.fonts?document.fonts.ready:null}).then(function(){fontReady=true;pkey='';if(stage.isConnected)sample()});
})();

/* ============================================================
   NOW PLAYING DOCK · HERO REVEAL  (added 2026-12-31)
   The song keeps playing while the visitor moves around the site:
   the dock lives outside #app, so page changes never remove it.
   ============================================================ */
(function(){
  if(window.__npDock)return;window.__npDock=true;
  // gentle entrance of the hero text, only on the first page load
  if(document.documentElement){document.documentElement.classList.add('hx-reveal');setTimeout(function(){document.documentElement.classList.remove('hx-reveal')},3200)}

  var dock=null,cur=null;
  function familyOf(id){
    if(/^ch[1-9]-/.test(id))return 'story';
    for(var k in SIDE_ALBUMS){if(id.indexOf(SIDE_ALBUMS[k].prefix)===0)return k}
    return id.split('-')[0];
  }
  function coverOf(id){
    var m=/^ch([1-9])-/.exec(id);if(m)return '/assets/album-ch'+m[1]+'.webp';
    for(var k in SIDE_ALBUMS){if(id.indexOf(SIDE_ALBUMS[k].prefix)===0)return '/assets/album-'+k+'.webp'}
    return '';
  }
  function accentOf(id){
    var m=/^ch([1-9])-/.exec(id);if(m){var a=ALBUMS.find(function(x){return x.id===+m[1]});if(a&&TRILOGIES[a.trilogy])return TRILOGIES[a.trilogy].color}
    return '#a33229';
  }
  function albumLabel(id){
    var m=/^ch([1-9])-/.exec(id);if(m){var a=ALBUMS.find(function(x){return x.id===+m[1]});return a?t(a.title,a.ko):''}
    for(var k in SIDE_ALBUMS){var S=SIDE_ALBUMS[k];if(id.indexOf(S.prefix)===0)return t(S.short.en,S.short.ko)}
    return '';
  }
  function embedOf(s){
    var embed=s.embed||'';
    if(!embed&&s.listen){try{var u=new URL(s.listen),v=u.searchParams.get('v');if(v&&/^[-\w]{11}$/.test(v)){var list=u.searchParams.get('list');embed='https://www.youtube-nocookie.com/embed/'+v+(list?'?list='+encodeURIComponent(list):'')}}catch(e){}}
    if(!/^https:\/\/(www\.)?(youtube(-nocookie)?\.com|w\.soundcloud\.com)\//.test(embed))return '';
    if(embed.indexOf('soundcloud')>-1)return embed.replace('auto_play=false','auto_play=true')+(embed.indexOf('auto_play')<0?'&auto_play=true':'');
    return embed+(embed.indexOf('?')>-1?'&':'?')+'autoplay=1&playsinline=1&enablejsapi=1&origin='+encodeURIComponent(location.origin);
  }
  function nextOf(id){
    var fam=familyOf(id),i=TRACKS.findIndex(function(x){return x.id===id});
    for(var j=i+1;j<TRACKS.length;j++){if(familyOf(TRACKS[j].id)===fam)return TRACKS[j];if(fam!=='story')break}
    return null;
  }
  /* follow the song inside the player: YouTube and SoundCloud both report what is playing
     through window messages, which keeps the title and the progress line honest */
  var ytIds=null,pingT=null,frame=null,isSC=false;
  function setP(p){if(dock)dock.style.setProperty('--np-p',Math.max(0,Math.min(1,p||0)))}
  function ytMap(){if(ytIds)return ytIds;ytIds={};TRACKS.forEach(function(x){try{var v=new URL(x.listen).searchParams.get('v');if(v&&!ytIds[v])ytIds[v]=x.id}catch(e){}});return ytIds}
  function follow(id){if(id&&id!==cur){cur=id;var c=coverOf(id),img=dock.querySelector('.np-cover');img.hidden=!c;if(c)img.src=c;dock.style.setProperty('--np-acc',accentOf(id));label()}}
  function hook(fr,sc){
    frame=fr;isSC=sc;clearInterval(pingT);if(!fr)return;var n=0;
    if(sc){fr.addEventListener('load',function(){});return}
    pingT=setInterval(function(){n++;if(n>24||!frame||!frame.contentWindow){clearInterval(pingT);return}
      try{frame.contentWindow.postMessage(JSON.stringify({event:'listening',id:1,channel:'widget'}),'*')}catch(e){}},500);
  }
  function scSend(m,v){try{frame.contentWindow.postMessage(JSON.stringify(v===undefined?{method:m}:{method:m,value:v}),'*')}catch(e){}}
  function scMatch(title){
    if(!title||!cur)return;var fam=familyOf(cur),best=null;
    TRACKS.forEach(function(x){if(familyOf(x.id)!==fam)return;var a=String(title).toLowerCase();if((x.title&&a.indexOf(x.title.toLowerCase())>-1)||(x.ko&&a.indexOf(x.ko)>-1)){if(!best||x.title.length>best.title.length)best=x}});
    if(best)follow(best.id);
  }
  window.addEventListener('message',function(ev){
    if(!frame||ev.source!==frame.contentWindow)return;var d=ev.data;
    if(typeof d==='string'){try{d=JSON.parse(d)}catch(e){return}}
    if(!d||typeof d!=='object')return;
    if(isSC){
      if(d.method==='ready'){['playProgress','play','finish'].forEach(function(k){scSend('addEventListener',k)});scSend('getCurrentSound')}
      else if(d.method==='playProgress'&&d.value)setP(d.value.relativePosition);
      else if(d.method==='play')scSend('getCurrentSound');
      else if(d.method==='getCurrentSound'&&d.value)scMatch(d.value.title);
      return;
    }
    if(d.event==='onReady'||d.event==='initialDelivery')clearInterval(pingT);
    var info=d.info;if(!info)return;
    if(info.videoData&&info.videoData.video_id){var id=ytMap()[info.videoData.video_id];if(id)follow(id)}
    if(typeof info.currentTime==='number'&&typeof info.duration==='number'&&info.duration>0)setP(info.currentTime/info.duration);
  });
  function build(){
    dock=document.createElement('div');dock.className='np';dock.setAttribute('role','region');
    dock.innerHTML='<span class="np-line" aria-hidden="true"><b></b></span><div class="np-media"></div>'
      +'<div class="np-info"><img class="np-cover" alt="" width="44" height="44"><div class="np-text"><span class="np-album"></span><strong class="np-title"></strong><span class="np-sub"></span></div></div>'
      +'<div class="np-actions"><a class="np-btn np-lyrics"></a><button type="button" class="np-btn np-next"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l8.5 6L6 18zM16 6h2v12h-2z" fill="currentColor"/></svg></button><button type="button" class="np-btn np-close"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button></div>';
    document.body.appendChild(dock);
    dock.querySelector('.np-next').addEventListener('click',function(){var n=cur&&nextOf(cur);if(n)play(n.id)});
    dock.querySelector('.np-close').addEventListener('click',close);
  }
  function label(){
    if(!dock||!cur)return;var s=TRACKS.find(function(x){return x.id===cur});if(!s)return;
    dock.setAttribute('aria-label',t('Now playing','지금 재생 중'));
    dock.querySelector('.np-album').textContent=albumLabel(cur);
    dock.querySelector('.np-title').textContent=t(s.title,s.ko);
    dock.querySelector('.np-sub').textContent=t(s.ko,s.title);
    var l=dock.querySelector('.np-lyrics');l.textContent=t('Lyrics','가사');l.setAttribute('href',href('song',cur));
    var n=nextOf(cur),nb=dock.querySelector('.np-next');
    nb.hidden=!n||embedOf(n)===embedOf(s);nb.setAttribute('aria-label',t('Next song','다음 곡'));nb.title=t('Next song','다음 곡');
    var c=dock.querySelector('.np-close');c.setAttribute('aria-label',t('Close the player','플레이어 닫기'));c.title=t('Close','닫기');
  }
  function play(id){
    var s=TRACKS.find(function(x){return x.id===id});if(!s)return;
    var src=embedOf(s);
    if(!src){if(s.listen)window.open(s.listen,'_blank','noopener');return}
    if(!dock)build();
    var sameSrc=cur&&embedOf(TRACKS.find(function(x){return x.id===cur})||{})===src;
    cur=id;
    var sc=src.indexOf('soundcloud')>-1;
    dock.classList.toggle('np-sc',sc);
    dock.style.setProperty('--np-acc',accentOf(id));
    var img=dock.querySelector('.np-cover'),cv=coverOf(id);img.hidden=!cv;if(cv)img.src=cv;
    if(!sameSrc){dock.querySelector('.np-media').innerHTML='<iframe src="'+e(src)+'" title="'+e(t(s.title,s.ko))+'" allow="autoplay; encrypted-media; picture-in-picture" referrerpolicy="strict-origin-when-cross-origin"></iframe>';hook(dock.querySelector('.np-media iframe'),sc);setP(0)}
    label();
    document.documentElement.classList.add('np-open');
    requestAnimationFrame(function(){dock.classList.add('on')});
  }
  function close(){
    if(!dock)return;dock.classList.remove('on');document.documentElement.classList.remove('np-open');
    var d=dock;setTimeout(function(){if(!d.classList.contains('on'))d.querySelector('.np-media').innerHTML=''},350);cur=null;
  }
  // replace the old pop-up player
  playTrack=function(id){closeDialog();play(id)};
  // keep the dock's words in the chosen language
  var app=document.getElementById('app');
  if(app&&window.MutationObserver)new MutationObserver(function(){label()}).observe(app,{childList:true});
})();

