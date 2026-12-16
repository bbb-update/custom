// ==UserScript==
// @name         X - Custom Extras
// @namespace    x-custom-extras.personal
// @version      2.0.22
// @description  Personal X extras, direct post buttons, and profile cleanup
// @match        https://x.com/*
// @match        https://twitter.com/*
// @run-at       document-start
// @grant        unsafeWindow
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_openInTab
// @updateURL    https://raw.githubusercontent.com/bbb-update/custom/main/twt-extras.user.js
// @downloadURL  https://raw.githubusercontent.com/bbb-update/custom/main/twt-extras.user.js
// ==/UserScript==

(function () {
    'use strict';
    function resolveModernXRouter(force=false) {
        if (!force&&modernRelayRuntime?.router?.navigate) return modernRelayRuntime.router;
        function candidate(value) {
            for (const item of [value,value?.router,value?.value,value?.context?.router]) {
                if (typeof item?.navigate==='function' && typeof item?.buildLocation==='function' && item.options && (item.state || item.latestLocation)) return item;
            }
            return null;
        }
        const roots=[document.querySelector('main'),document.querySelector('nav'),document.body,...document.querySelectorAll('main [role="tablist"], main article')].filter(Boolean).slice(0,8);
        for (const element of roots) {
            const router=modernXProps(element,(props,fiber)=>{
                let result=candidate(props.router)||candidate(props.value);
                for(let context=fiber.dependencies?.firstContext,j=0;!result&&context&&j<30;context=context.next,j++) result=candidate(context.memoizedValue);
                return result;
            },160);
            if(router){if(modernRelayRuntime)modernRelayRuntime.router=router;return router;}
        }
        return null;
    }

    function openModernPostAnalytics(path,origin={pathname:location.pathname,search:location.search}) {
        modernXSource();const router=resolveModernXRouter(true);if(!router?.navigate||typeof router.buildLocation!=='function')return false;
        try {
            const built=router.buildLocation({to:path,resetScroll:false});
            if(!built?.maskedLocation||built.maskedLocation.pathname!==path||built.pathname===path||built.pathname!==origin.pathname)return false;
            const promise=router.navigate({to:path,resetScroll:false});
            promise?.catch?.(()=>{});return true;
        }catch(_){return false;}
    }

    /* Twemoji graphics: Twitter, Inc. and contributors, CC-BY 4.0. https://github.com/twitter/twemoji */
    /* Additional Twemoji graphics: jdecked/twemoji contributors, CC BY 4.0. https://github.com/jdecked/twemoji */
    const additionalTwemoji = {
        "1fae9": "data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2036%2036%22%3E%3Cpath%20fill%3D%22%23ffcc4d%22%20d%3D%22M36%2018A18%2018%200%201%201%2018%200a18%2018%200%200%201%2018%2018%22%2F%3E%3Cpath%20fill%3D%22%23f4900c%22%20d%3D%22M5.71%2016.82a3%203%200%200%200-.3%203.18s0%20.05%200%20.07a5.72%205.72%200%200%200%209.05%201.72l.07-.07a6.76%206.76%200%200%200%201.92-4.8zm24.58%200H19.51a6.76%206.76%200%200%200%201.92%204.8.46.46%200%200%200%20.07.07%205.72%205.72%200%200%200%209-1.72v-.07a3%203%200%200%200-.21-3.08%22%2F%3E%3Cpath%20fill%3D%22%23664500%22%20d%3D%22M6.22%2012.84a1%201%200%200%201-.51-.37%201%201%200%200%201%20.23-1.4%2010.43%2010.43%200%200%201%208.75-1.86%201%201%200%201%201-.59%201.91%208.41%208.41%200%200%200-7%201.57%201%201%200%200%201-.88.15z%22%2F%3E%3Cpath%20fill%3D%22%23fff%22%20d%3D%22m14.88%2014.89-7.72.58a1.54%201.54%200%200%200-1.3%202.19%205.72%205.72%200%200%200%2010.63-.8%201.55%201.55%200%200%200-1.61-1.97z%22%2F%3E%3Cpath%20fill%3D%22%23664500%22%20d%3D%22M11.65%2018.7c1.38%200%202.5-1.57%202.5-3.5v-.25l-5%20.37c.06%201.87%201.15%203.38%202.5%203.38M21%2027a1%201%200%200%201-.3%200%208.68%208.68%200%200%200-5.38%200%201%201%200%201%201-.62-2%2010.63%2010.63%200%200%201%206.6%200%201%201%200%200%201%20.64%201.26A1%201%200%200%201%2021%2027m7.89-14.31a8.39%208.39%200%200%200-7-1.57%201%201%200%200%201-.59-1.91%2010.43%2010.43%200%200%201%208.75%201.86%201%201%200%200%201%20.23%201.4%201%201%200%200%201-.51.37%201%201%200%200%201-.88-.15z%22%2F%3E%3Cpath%20fill%3D%22%23fff%22%20d%3D%22m21.12%2014.89%207.72.58a1.54%201.54%200%200%201%201.3%202.19%205.72%205.72%200%200%201-10.63-.8%201.55%201.55%200%200%201%201.61-1.97z%22%2F%3E%3Cpath%20fill%3D%22%23664500%22%20d%3D%22M24.35%2018.7c-1.38%200-2.5-1.57-2.5-3.5v-.25l5%20.37c-.06%201.87-1.15%203.38-2.5%203.38%22%2F%3E%3C%2Fsvg%3E",
        "1faea": "https://raw.githubusercontent.com/jdecked/twemoji/main/assets/svg/1faea.svg"
    };
    const twemojiMirrors=new Map();
    const twemojiSegmenter=typeof Intl.Segmenter==='function' ? new Intl.Segmenter(undefined,{granularity:'grapheme'}) : null;
    let twemojiPending = false;
    let twemojiObserver = null;
    let dmTwemojiRoots = [];
    function isTwemojiChat() {return /^\/i\/chat(?:\/|$)/.test(location.pathname);}
    function setDmTwemojiRoots(roots) {
        const main = isTwemojiChat() && document.querySelector("main");
        const current = main ? [main] : [];
        if (main) for (const root of roots) {
            let host = root.host;
            while (host && !main.contains(host)) host = host.getRootNode()?.host;
            if (host) current.push(root);
        }
        if (current.length === dmTwemojiRoots.length && current.every((root,i)=>root===dmTwemojiRoots[i])) return;
        dmTwemojiRoots = current;
        scheduleNativeTwemoji();
    }
    function isTwemojiPart(part) {
        return /^[\u{1FAE9}\u{1FAEA}]\uFE0F?$/u.test(part) ||
            (/[\p{Emoji_Presentation}\uFE0F\u20E3]/u.test(part) && /[\p{Extended_Pictographic}\p{Regional_Indicator}\u20E3]/u.test(part));
    }
    function twemojiParts(text) {
        if (!twemojiSegmenter || !/[\p{Extended_Pictographic}\p{Regional_Indicator}\u20E3\u{1FAE9}\u{1FAEA}]/u.test(text)) return null;
        const parts=[...twemojiSegmenter.segment(text)].map(item=>item.segment);
        return parts.some(isTwemojiPart) ? parts : null;
    }
    function renderTwemojiText(textNode,parts) {
        let mirror=twemojiMirrors.get(textNode);
        if (!mirror) {mirror=document.createElement('span');mirror.setAttribute('data-x-twemoji-mirror','');textNode.parentNode.insertBefore(mirror,textNode);twemojiMirrors.set(textNode,mirror);}
        mirror.__xTwemojiText=textNode.data;
        const fragment=document.createDocumentFragment();
        for (const part of parts) {
            if (!isTwemojiPart(part)) {fragment.appendChild(document.createTextNode(part));continue;}
            const sequence=part.includes('\u200d') ? part : part.replace(/\uFE0F/g,'');
            const code=[...sequence].map(char=>char.codePointAt(0).toString(16)).join('-');
            const image=document.createElement('img');image.alt=part;image.draggable=false;image.className='x-restored-twemoji';image.src=additionalTwemoji[code] || 'https://abs.twimg.com/emoji/v2/svg/'+code+'.svg';
            image.style.cssText='width:1em;height:1em;display:inline-block;vertical-align:-0.12em;margin:0 .02em;object-fit:contain;pointer-events:none';
            image.addEventListener('error',()=>image.replaceWith(document.createTextNode(part)),{once:true});fragment.appendChild(image);
        }
        mirror.replaceChildren(fragment);textNode.data='';
    }
    function refreshNativeTwemoji() {
        if (!document.body || !twemojiSegmenter || (!isNewXUi() && !isTwemojiChat())) return;
        for (const [node,mirror] of twemojiMirrors) {
            if (!node.isConnected || mirror.parentNode!==node.parentNode) {if (node.isConnected && !node.data) node.data=mirror.__xTwemojiText || '';mirror.remove();twemojiMirrors.delete(node);continue;}
            if (node.data) {const parts=twemojiParts(node.data);if (parts) renderTwemojiText(node,parts);else {mirror.remove();twemojiMirrors.delete(node);}}
        }
        const roots = isTwemojiChat() ? dmTwemojiRoots : [document.body];
        const nodes = [];
        for (const root of roots) {
            const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {acceptNode(node) {
                if (!node.data || !node.parentElement || node.parentElement.closest(
                    'script,style,textarea,input,select,svg,[contenteditable]:not([contenteditable="false"]),[role="textbox"],[data-x-twemoji-mirror],#xnrf-account-settings,.x-extras-settings-popup,.x-default-settings-popup'
                )) return NodeFilter.FILTER_REJECT;
                return twemojiParts(node.data) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
            }});
            while (walker.nextNode()) nodes.push(walker.currentNode);
        }
        for (const node of nodes) if (node.isConnected) renderTwemojiText(node,twemojiParts(node.data));
    }

    function scheduleNativeTwemoji() {
        if (!twemojiObserver || twemojiPending) return;
        twemojiPending = true;
        queueMicrotask(() => {
            twemojiPending = false;
            twemojiObserver.disconnect();
            try {refreshNativeTwemoji();}
            finally {
                const options = {childList:true,subtree:true,characterData:true};
                twemojiObserver.observe(document.documentElement, options);
                if (isTwemojiChat()) for (const root of dmTwemojiRoots) {
                    if (root.host?.isConnected) twemojiObserver.observe(root, options);
                }
            }
        });
    }

    function initializeNativeTwemoji() {
        twemojiObserver = new MutationObserver(records => {
            if (records.some(record => !record.target?.parentElement?.closest?.('[data-x-twemoji-mirror]') &&
                !record.target?.closest?.('[data-x-twemoji-mirror]'))) scheduleNativeTwemoji();
        });
        scheduleNativeTwemoji();
    }

    const fullMetricTexts=new Map();
    function fullMetricInteger(value) {
        const text=String(value || ''),match=text.match(/\d[\d,\u00a0 ]*/);if (!match) return null;
        const tail=text.slice(match.index+match[0].length);if (/^[.万萬만kKmMbB]/.test(tail)) return null;
        const count=Number(match[0].replace(/\D/g,''));return Number.isSafeInteger(count) ? count : null;
    }
    function fullMetricViews(article) {
        const id=getPostInfo(article)?.statusId,record=id && modernXTweetRecord(id);if (!record) return null;
        for (const name of ['views','view_count_info','viewCounts']) {
            const item=modernXRecord(modernXRecordField(record,[name]));
            for (const key of ['count','view_count','viewCount']) {const value=modernXRecordField(item,[key]);if (/^\d+$/.test(String(value ?? ''))) return Number(value);}
        }
        return null;
    }
    function refreshNativeAnalyticsMetrics() {
        const hiddenLinks=new Set();
        if (isEnabled(settings.showQuotes)) for (const link of document.querySelectorAll('a.x-link[href*="/status/"][href$="/quotes"]')) {
            if (!link.querySelector('svg[data-icon="icon-chevron-right-sm"]')) continue;
            const row=link.parentElement;
            const activity=/^(?:アクティビティを表示|활동\s*(?:보기|표시)|액티비티\s*(?:보기|표시)|View activity|查看动态|查看動態|查看活动|查看活動)$/i.test(link.textContent.trim());
            if (!activity && !row?.matches('.mt-2.flex.items-center.justify-between')) continue;
            hiddenLinks.add(row?.children.length===1 && row.classList.contains('mt-2') ? row : link);
        }
        for (const node of document.querySelectorAll('[data-x-activity-hidden]')) if (!hiddenLinks.has(node)) node.removeAttribute('data-x-activity-hidden');
        for (const node of hiddenLinks) if (!node.hasAttribute('data-x-activity-hidden')) node.setAttribute('data-x-activity-hidden','');
        if (!document.getElementById('x-analytics-activity-style')) {
            const style=document.createElement('style');style.id='x-analytics-activity-style';style.textContent='[data-x-activity-hidden]{display:none!important}';(document.head || document.documentElement).appendChild(style);
        }
        if (!isEnabled(settings.showFullLikeCounts)) return;
        for (const body of document.querySelectorAll('[data-slot="xds-modal-body"], [role="dialog"]')) {
            for (const label of body.querySelectorAll('.sr-only')) {
                if (!/いいね|likes?|좋아요|마음|リツイート|リポスト|reposts?|返信|repl(?:y|ies)|답글|赞|讚|转发|轉發/i.test(label.textContent)) continue;
                const count=fullMetricInteger(label.textContent);if (count===null) continue;
                const value=[...label.parentElement.children].find(node=>node.matches('div[aria-hidden="true"]') && /^\s*\d/.test(node.textContent));if (!value) continue;
                let state=fullMetricTexts.get(value);
                if (!state) {state={original:value.textContent,rendered:''};fullMetricTexts.set(value,state);} else if (value.textContent!==state.rendered) state.original=value.textContent;
                state.rendered=String(count).replace(/\B(?=(\d{3})+(?!\d))/g,',');if (value.textContent!==state.rendered) value.textContent=state.rendered;
            }
        }
    }
    function refreshFullMetricNumbers() {
        refreshNativeAnalyticsMetrics();
        if (!isEnabled(settings.showFullLikeCounts)) {
            for (const [span,state] of fullMetricTexts) if (span.isConnected && span.textContent===state.rendered) span.textContent=state.original;
            fullMetricTexts.clear();document.querySelectorAll('[data-x-full-metric-width]').forEach(node=>node.removeAttribute('data-x-full-metric-width'));return;
        }
        if (!document.getElementById('x-full-metric-style')) {const style=document.createElement('style');style.id='x-full-metric-style';style.textContent='[data-x-full-metric-width]{width:auto!important;overflow:visible!important}';(document.head || document.documentElement).appendChild(style);}
        const targets=document.querySelectorAll('a[href*="/analytics"], [data-testid="analyticsButton"], [data-testid="tweetButtonInlineAnalytics"], [aria-label]');
        for (const target of targets) {
            const label=target.getAttribute('aria-label') || '';
            const analytics=target.matches('a[href*="/analytics"], [data-testid="analyticsButton"], [data-testid="tweetButtonInlineAnalytics"]');
            if (!analytics && !/表示|インプレッション|views?|impressions?|조회|노출|いいね|likes?|좋아요|마음|リツイート|リポスト|reposts?/i.test(label)) continue;
            const numeric=label.match(/\d[\d,\u00a0 ]*(?:\.\d+)?/g) || [];if (!analytics && numeric.length!==1) continue;
            let count=fullMetricInteger(label);
            if (count===null && analytics) {const article=target.closest('article');if (article) count=fullMetricViews(article);}
            if (count===null) continue;
            const area=target.querySelector('.x-animated-count-visual,[data-testid="app-text-transition-container"]') || target.querySelector(':scope > div[aria-hidden="true"]');if (!area) continue;
            const spans=area.querySelectorAll('span');const span=spans[spans.length-1] || area;
            if (!/\d/.test(span.textContent)) continue;
            let state=fullMetricTexts.get(span);
            if (!state) {state={original:span.textContent,rendered:''};fullMetricTexts.set(span,state);} else if (span.textContent!==state.rendered) state.original=span.textContent;
            state.rendered=String(count).replace(/\B(?=(\d{3})+(?!\d))/g,',');if (span.textContent!==state.rendered) span.textContent=state.rendered;
            const clip=span.closest('.overflow-hidden');if (clip && target.contains(clip)) clip.setAttribute('data-x-full-metric-width','');
        }
        for (const span of fullMetricTexts.keys()) if (!span.isConnected) fullMetricTexts.delete(span);
    }
    let postAnalyticsOrigin=null;
    function openPostAnalytics(href,article) {
        const url=new URL(href,location.href),origin={pathname:location.pathname,search:location.search,hash:location.hash,state:window.history.state};
        postAnalyticsOrigin={...origin,url:location.href,scrollX:window.scrollX,scrollY:window.scrollY};
        if(isNewXUi()){if(openModernPostAnalytics(url.pathname,origin))postAnalyticsOrigin.slot=true;else postAnalyticsOrigin=null;return;}
        const native=article && [...article.querySelectorAll('a[href*="/analytics"], button[data-testid="analyticsButton"], button[data-testid="tweetButtonInlineAnalytics"]')].find(node=>!node.classList.contains('x-tweet-direct-button'));
        if (native) {native.click();return;}
        const destination={pathname:url.pathname,search:url.search,hash:url.hash,query:{},state:{modal:true,backgroundLocation:origin}};
        if (tryFindHistory()) {try {History_push(destination);return;} catch (_) {}}
        if (isNewXUi()) {
            modernXSource();const router=modernRelayRuntime?.router;
            if (router?.navigate) {router.navigate({to:url.pathname,state:destination.state});return;}
        }
        navigateWithXRouter(href);
    }
    document.addEventListener('click',event=>{
        if(event.defaultPrevented||event.button!==0||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey||!isNewXUi())return;
        const link=event.target?.closest?.('a[href]');if(!link)return;
        let path;try{const url=new URL(link.getAttribute('href'),location.href);if(url.origin!==location.origin)return;path=url.pathname;}catch(_){return;}
        if(!/\/status\/\d+\/analytics\/?$/.test(path))return;
        event.preventDefault();event.stopImmediatePropagation();openPostAnalytics(link.href,link.closest('article'));
    },true);
    function restorePostAnalyticsOrigin() {
        const origin=postAnalyticsOrigin;if (!origin) return;postAnalyticsOrigin=null;
        if (location.pathname===origin.pathname && location.search===origin.search) return;
        if(origin.slot)return;
        if (tryFindHistory() && History_replace) {try {History_replace({pathname:origin.pathname,search:origin.search,hash:origin.hash,state:origin.state,query:{}});setTimeout(()=>window.scrollTo(origin.scrollX,origin.scrollY),50);return;} catch (_) {}}
        if (isNewXUi() && modernXRouterNavigate(origin.pathname,origin.search)) {setTimeout(()=>window.scrollTo(origin.scrollX,origin.scrollY),50);return;}
    }
    document.addEventListener('click',event=>{
        if (!postAnalyticsOrigin) return;
        const close=event.target?.closest?.('[data-testid="app-bar-close"], button[aria-label="閉じる"], button[aria-label="Close"], button[aria-label="닫기"]');
        if (close) setTimeout(restorePostAnalyticsOrigin,80);
    },true);
    document.addEventListener('keydown',event=>{if (postAnalyticsOrigin && event.key==='Escape') setTimeout(restorePostAnalyticsOrigin,80);},true);

    const nativeViewerHidden=new Map();
    function nativeViewerContext() {
        if (!isNewXUi()) return null;
        const match=location.pathname.match(/^\/([^/]+)\/status\/(\d+)\/(?:photo|video)\/\d+\/?$/);if (!match) return null;
        const groups=new Set();
        for (const action of document.querySelectorAll('[data-engagement-action="reply"]')) {
            if (action.closest('article')) continue;
            let group=action.parentElement;
            for (let i=0;group && i<6;i++,group=group.parentElement) {
                const repost=group.querySelector('[data-engagement-action="retweet"]'),like=group.querySelector('[data-engagement-action="like"]');
                if (repost && like && !repost.closest('article') && !like.closest('article')) {groups.add(group);break;}
            }
        }
        for (const group of groups) for (const action of group.querySelectorAll('[data-engagement-action]')) {
            const type=action.getAttribute('data-engagement-action');if (!['reply','retweet','like','bookmark','share'].includes(type)) continue;
            const button=action.matches('button') ? action : action.querySelector('button:not(.x-native-viewer-status)');if (!button) continue;
            button.setAttribute('data-testid',button.getAttribute('aria-pressed')==='true' && type==='retweet' ? 'unretweet' : button.getAttribute('aria-pressed')==='true' && type==='like' ? 'unlike' : type);
            const count=button.querySelector('.x-animated-count-visual');if (count) count.setAttribute('data-testid','app-text-transition-container');
        }
        return groups.size ? {username:match[1],statusId:match[2],postPath:'/'+match[1]+'/status/'+match[2],groups:[...groups]} : null;
    }
    function refreshNativeViewerStatusButton() {
        const viewer=nativeViewerContext();const desired=new Set();
        if (viewer && isEnabled(settings.showViewerPostButton)) for (const group of viewer.groups) for (const action of group.querySelectorAll('[data-engagement-action="reply"]')) {
            const original=action.matches('button') ? action : action.querySelector('button:not(.x-native-viewer-status)');if (!original || original.closest('article')) continue;
            desired.add(original);
            if (!nativeViewerHidden.has(original)) nativeViewerHidden.set(original,{value:original.style.getPropertyValue('display'),priority:original.style.getPropertyPriority('display')});
            if (original.style.getPropertyValue('display')!=='none') original.style.setProperty('display','none','important');
            let button=original.parentElement.querySelector(':scope > .x-native-viewer-status');
            if (!button) {
                button=createViewerPostButton(getSettingsText().viewerPostAction,()=>{if (!modernXRouterNavigate(button.dataset.postPath)) navigateWithXRouter(button.dataset.postPath,true);});
                button.classList.add('x-native-viewer-status');
                original.parentElement.insertBefore(button,original);
            }
            button.dataset.postPath=viewer.postPath;button.title=getSettingsText().viewerPostAction;button.setAttribute('aria-label',getSettingsText().viewerPostAction);
        }
        for (const [button,old] of nativeViewerHidden) if (!desired.has(button)) {
            if (old.value) button.style.setProperty('display',old.value,old.priority);else button.style.removeProperty('display');
            button.parentElement?.querySelector(':scope > .x-native-viewer-status')?.remove();nativeViewerHidden.delete(button);
        }
        if (!viewer) for (const button of document.querySelectorAll('.x-native-viewer-status')) button.remove();
        return Boolean(viewer);
    }

    function discoverModernTimelines(expectedId) {
        for (const root of document.querySelectorAll('main div[style*="overflow-anchor:"]')) {
            if (!root.querySelector(':scope > ul') || root.hasAttribute('data-cpft-timeline')) continue;
            const id=modernXProps(root,props=>typeof props.timelineId==='string' && props.timelineId.startsWith('urt:') ? props.timelineId : null,55);
            if (id && (!expectedId || id === expectedId)) root.setAttribute('data-cpft-timeline',id);
        }
    }
    function modernXRouterNavigate(pathname, search='') {
        const router=resolveModernXRouter();
        if(!router)return false;
        try {const result=router.navigate({to:pathname,search:Object.fromEntries(new URLSearchParams(search))});result?.catch?.(()=>{});return true;}catch(_){return false;}
    }

    const nativeRowLayouts = new WeakMap();
    function stableNativeRowMeasurements(virtualizer) {
        if (!virtualizer) return null;
        if (virtualizer.__xCustomRowMeasurements) return virtualizer.__xCustomRowMeasurements;
        const original=virtualizer.resizeItem,meta={hiddenKeys:new Set()};
        try {
            virtualizer.resizeItem=(index,size)=> {
                if (!Number.isInteger(index) || index<0 || index>=virtualizer.options.count) return original.call(virtualizer,index,size);
                const key=virtualizer.options.getItemKey(index),hidden=meta.hiddenKeys.has(key),target=hidden ? 0 : size;
                if (hidden && virtualizer.itemSizeCache.get(key)===target) return;
                return original.call(virtualizer,index,target);
            };
            virtualizer.__xCustomRowMeasurements=meta;return meta;
        } catch (_) {return null;}
    }
    function updateNativeRowSizes(list, selector, rowSelector) {
        if (!list?.isConnected) return false;
        const previous=nativeRowLayouts.get(list) || new Set();
        const hidden=new Set(),changes=[];
        const virtualizer=modernXProps(list,props=>{
            const value=props.virtualizer;
            return typeof value?.resizeItem==='function' && typeof value.options?.getItemKey==='function' && value.itemSizeCache?.get ? value : null;
        },55);
        const measurements=stableNativeRowMeasurements(virtualizer);
        const legacy=list.__xModernCompactRows;
        if (legacy || list.querySelector('[data-x-modern-zero-row]')) {
            for (const row of list.children) {if (row.style?.translate) row.style.removeProperty('translate');row.removeAttribute?.('data-x-modern-zero-row');}
            if (legacy?.baseHeight) list.style.height=legacy.baseHeight;
            else if (typeof virtualizer?.getTotalSize==='function') list.style.height=virtualizer.getTotalSize()+'px';
            try {delete list.__xModernCompactRows;} catch (_) {}
            document.getElementById('x-modern-zero-row-style')?.remove();
        }
        for (const row of list.children) {
            if (!row.matches('li[data-index]')) continue;
            const content=[...row.children].filter(child=>child.tagName!=='TEMPLATE');
            const isHidden=rowSelector ? row.matches(rowSelector) : content.length>0 && content.every(child=>child.matches(selector) || (!child.hasAttribute('data-href') && child.children.length===1 && child.firstElementChild.matches(selector)));
            if (isHidden) {hidden.add(row);if (!row.hasAttribute('data-x-native-collapsed')) row.setAttribute('data-x-native-collapsed','');}
            else if (row.hasAttribute('data-x-native-collapsed')) row.removeAttribute('data-x-native-collapsed');
            if (!virtualizer) continue;
            const index=Number(row.dataset.index);
            if (!Number.isInteger(index) || index<0 || index>=virtualizer.options.count) continue;
            const key=virtualizer.options.getItemKey(index),wasHidden=measurements?.hiddenKeys.has(key);
            if (measurements) {if (isHidden) measurements.hiddenKeys.add(key);else measurements.hiddenKeys.delete(key);}
            if (!isHidden && !previous.has(row) && !wasHidden) continue;
            const size=isHidden ? 0 : row.offsetHeight;
            if ((isHidden || size>0) && virtualizer.itemSizeCache.get(key)!==size) changes.push({row,index,key,size});
        }
        nativeRowLayouts.set(list,hidden);
        if (!virtualizer || virtualizer.options.horizontal) return false;
        for (const item of changes) {
            if (item.row.parentElement===list && Number(item.row.dataset.index)===item.index && virtualizer.options.getItemKey(item.index)===item.key) virtualizer.resizeItem(item.index,item.size);
        }
        return true;
    }
    function ensureNativeRowStyle() {
        if (document.getElementById('x-native-collapsed-row-style')) return;
        const style=document.createElement('style');style.id='x-native-collapsed-row-style';
        style.textContent='li[data-x-native-collapsed]{height:0!important;min-height:0!important;margin:0!important;padding:0!important;border:0!important;overflow:hidden!important}';
        (document.head || document.documentElement).appendChild(style);
    }

    let modernRelayRuntime = null;
    let modernRelayCache = {main:null, at:0, source:null};
    function modernXViewerHandle() {
        const labels=['アカウントメニュー','계정 메뉴','Account menu','账号菜单','帳戶選單'];
        for(const label of labels){
            const trigger=document.querySelector('button[aria-label="'+label+'"]:not(article button)');
            const username=trigger?.querySelector('img[alt^="@"]')?.getAttribute('alt')?.match(/^@([a-z0-9_]{1,15})$/i)?.[1];
            if(username)return username;
        }
        for(const label of labels){
            const menu=document.querySelector('[role="dialog"][aria-label="'+label+'"]');
            const avatar=menu?.querySelector('a[href] img[alt^="@"]'),username=avatar?.getAttribute('alt')?.match(/^@([a-z0-9_]{1,15})$/i)?.[1];
            if(username){try{const link=new URL(avatar.closest('a').getAttribute('href'),location.href);if(link.origin===location.origin&&link.pathname.toLowerCase()==='/'+username.toLowerCase())return username;}catch(_){}}
        }
        const link=document.querySelector('nav a[data-testid="AppTabBar_Profile_Link"], nav a[aria-label="プロフィール"], nav a[aria-label="프로필"], nav a[aria-label="Profile"]');
        if (!link?.getAttribute('href')) return '';
        try {return new URL(link?.getAttribute('href') || '',location.href).pathname.match(/^\/([a-z0-9_]{1,15})\/?$/i)?.[1] || '';} catch (_) {return '';}
    }
    function modernXFiber(element) {
        if (!element) return null;
        const key=Object.getOwnPropertyNames(element).find(name=>name.startsWith('__reactFiber'));
        return key ? element[key] : null;
    }
    function modernXProps(element, visit, limit = 30) {
        for (let fiber=modernXFiber(element),i=0;fiber && i<limit;fiber=fiber.return,i++) {
            try { const value=visit(fiber.memoizedProps || {},fiber); if (value !== undefined && value !== null) return value; } catch (_) {}
        }
        return null;
    }
    function modernXSource() {
        const main=document.querySelector('main');
        if (!main) return null;
        if (modernRelayCache.main===main && Date.now()-modernRelayCache.at<1500) return modernRelayCache.source;
        let source=null;
        function candidate(value) {
            const environment=value?.environment || value?.relayEnvironment || value;
            if (typeof environment?.getStore!=='function') return null;
            try {const store=environment.getStore();const result=store?.getSource?.();if (typeof result?.get==='function') {modernRelayRuntime={store,source:result,environment,router:modernRelayRuntime?.router};return result;}return null;} catch (_) {return null;}
        }
        for (const element of [main,...[...main.querySelectorAll('article, [role="tablist"], [data-navigation-stop]')].slice(0,4)]) {
            source=modernXProps(element,(props,fiber)=>{
                const router=[props.router,props.value].find(value=>typeof value?.navigate==='function' && value.options?.context?.relayEnvironment);
                let result=candidate(router?.options?.context?.relayEnvironment) || candidate(props.value) || candidate(props.environment);
                if (router && modernRelayRuntime) modernRelayRuntime.router=router;
                for (let context=fiber.dependencies?.firstContext,j=0;!result && context && j<12;context=context.next,j++) result=candidate(context.memoizedValue);
                return result;
            },70);
            if (source) break;
        }
        main.setAttribute('data-x-relay-source',source ? 'available' : 'unavailable');
        modernRelayCache={main,at:Date.now(),source};return source;
    }
    function modernXRecord(pointer) {
        if (!pointer) return null;
        const id=typeof pointer==='string' ? pointer : pointer.__ref || pointer.__id;
        return id ? modernXSource()?.get(id) || null : pointer;
    }
    function modernXRecordField(record, names) {
        if (!record) return undefined;
        for (const name of names) {
            const key=Object.keys(record).find(key=>key===name || key.startsWith(name+'('));
            if (key && record[key]!==undefined && record[key]!==null) return record[key];
        }
        return undefined;
    }
    function modernXTweetRecord(statusId) {
        const source=modernXSource();
        if (!source) return null;
        return source.get(btoa('Tweet:'+statusId)) || source.get('Tweet:'+statusId) || source.get(String(statusId)) || null;
    }
    function modernXStats(statusId) {
        const record=modernXTweetRecord(statusId);
        if (!record) return null;
        const queue=[record],seen=new Set(),result={};
        for (let i=0;i<queue.length && i<14;i++) {
            const item=queue[i];if (!item || seen.has(item)) continue;seen.add(item);
            for (const [key,names] of Object.entries({quotes:['quote_count','quoteCount','quotes'],reposts:['retweet_count','retweetCount','repost_count','repostCount'],likes:['favorite_count','favoriteCount','like_count','likeCount']})) {
                const value=modernXRecordField(item,names);
                if (typeof value==='number' && Number.isFinite(value)) result[key]=value;
            }
            for (const name of ['legacy','counts','engagement','engagements','public_metrics','metrics','stats']) {
                const child=modernXRecord(modernXRecordField(item,[name]));if (child) queue.push(child);
            }
        }
        return Object.keys(result).length ? result : null;
    }
    function readModernReactionCounts(statusId) {
        if (!isNewXUi()) return null;
        const counts=modernXStats(statusId);
        if (!counts) return null;
        const previous=reactionCountsByStatusId.get(statusId) || {};
        const result={...previous,...counts,checkedAt:Date.now()};
        reactionCountsByStatusId.set(statusId,result);
        return result;
    }

    function refreshModernReactionUsers() {
        if (!getReactionListContext() || !isNewXUi()) return;
        const main=document.querySelector('main');
        for (const cell of main.querySelectorAll('[data-navigation-stop][data-href]')) {
            let username='';
            try {username=new URL(cell.getAttribute('data-href'),location.href).pathname.match(/^\/([a-z0-9_]{1,15})\/?$/i)?.[1] || '';} catch (_) {}
            if (!username || cell.closest('article')) continue;
            cell.setAttribute('data-testid','UserCell');
            const img=cell.querySelector('img[alt^="@"]');
            if (img?.closest('a')) img.closest('a').setAttribute('data-testid','UserAvatar-Container-'+username);
            const badge=[...cell.querySelectorAll('div,span')].find(node=>!node.children.length && /^(?:フォローされています|나를 팔로우합니다|회원님을 팔로우합니다|Follows you)$/i.test(node.textContent.trim()));
            if (badge) badge.setAttribute('data-testid','userFollowIndicator');
        }
        const context=getReactionListContext();
        readModernReactionCounts(context.statusId);
        ensureNativeRowStyle();
        for (const list of main.querySelectorAll('ul')) updateNativeRowSizes(list,'[data-testid="UserCell"][style*="display: none"]');
    }

    function refreshModernTimelineQuoteCounts() {
        if (!isNewXUi() || !isEnabled(settings.showReactionCounts)) return;
        const viewer=detectMobileLoginUsername();
        for (const article of document.querySelectorAll('main article[data-testid="tweet"]')) {
            if (!isModernPostArticle(article)) continue;
            const info=getPostInfo(article);if (!info) continue;
            if (!canShowReactionCounts(info.username, viewer)) continue;
            const counts=readModernReactionCounts(info.statusId);
            if (counts) updateQuoteCountForButton(article.querySelector('button[data-testid="retweet"], button[data-testid="unretweet"]'),info.statusId,counts.quotes,counts.reposts);
        }
    }


    function modernXProfileHeader() {
        const main = document.querySelector('main');
        if (!main?.querySelector('[data-slot="xds-button"], [data-cpft-timeline]')) return null;
        const title = main.querySelector('h1');
        if (!title || title.closest('article')) return null;
        let candidate = null;
        for (let host = title.parentElement; host && host !== main; host = host.parentElement) {
            if (host.querySelector('[role="tablist"], article')) return candidate;
            if (host.querySelector('a[href$="/photo"] img[alt^="@"]')) candidate = host;
        }
        return candidate;
    }

    function modernXProfileAction(header) {
        if (!header) return null;
        const edit=header.querySelector('a[data-testid="editProfileButton"], a[href$="/settings/profile"]');
        if (edit) return edit;
        const row=header.querySelector('a[href$="/photo"]')?.parentElement;
        return row && [...row.querySelectorAll('button')].at(-1) || null;
    }

    function applyModernXStructure() {
        discoverModernTimelines();
        const main = document.querySelector('main');
        if (!main?.querySelector('[data-slot="xds-button"], [data-cpft-timeline]')) return false;
        if (!main.hasAttribute('data-testid')) main.setAttribute('data-testid', 'primaryColumn');
        const header = modernXProfileHeader();
        if (header) {
            header.setAttribute('data-x-profile-header', '');
            const name = header.querySelector('h1')?.parentElement?.parentElement;
            if (name && !name.hasAttribute('data-testid')) name.setAttribute('data-testid', 'UserName');
            const description = [...header.querySelectorAll('div.whitespace-pre-wrap')].find(node => !node.closest('[data-testid="UserName"]'));
            if (description) description.setAttribute('data-testid', 'UserDescription');
        }
        for (const article of main.querySelectorAll('article')) {
            if (!isModernPostArticle(article)) continue;
            if (article.closest('[data-slot="embedded-tweet-frame"]')) continue;
            const cell = article.closest('[data-navigation-stop][data-href]') || article.parentElement;
            if (!cell) continue;
            cell.setAttribute('data-testid', 'cellInnerDiv');
            if (location.pathname.startsWith('/notifications')) continue;
            article.setAttribute('data-testid', 'tweet');
            const text = [...article.querySelectorAll('div.whitespace-pre-wrap')].find(node => !node.closest('[data-slot="embedded-tweet-frame"]') && node.hasAttribute('lang')) ||
                [...article.querySelectorAll('div.whitespace-pre-wrap')].find(node => !node.closest('[data-slot="embedded-tweet-frame"]') && !/^(?:返信先|Replying to|답글 대상)[:：]/i.test(node.textContent.trim()));
            if (text) text.setAttribute('data-testid', 'tweetText');
            const name = article.querySelector('.x-middot-group') || article.querySelector('[data-anchor-to-hovered-child]');
            if (name) name.setAttribute('data-testid', 'User-Name');
            const more = [...article.querySelectorAll('button[aria-haspopup="menu"]')].find(node=>!node.closest('[data-engagement-action], [data-slot="embedded-tweet-frame"]') && (node.querySelector('use[href="#icon-more-dots-hor"]') || /もっと|more|더 보기/i.test(node.getAttribute('aria-label') || '')));
            if (more) more.setAttribute('data-testid','caret');
            const status = [...article.querySelectorAll('a[href*="/status/"]')].find(link => {
                if (link.closest('[data-slot="embedded-tweet-frame"]')) return false;
                try { return /^\/[^/]+\/status\/\d+\/?$/.test(new URL(link.getAttribute('href'), location.href).pathname); } catch (_) { return false; }
            });
            if (status && !status.querySelector('time')) {
                const marker = document.createElement('time'); marker.setAttribute('datetime', ''); marker.hidden = true; status.appendChild(marker);
            }
            const icon = [...cell.querySelectorAll('svg[data-icon^="icon-repost"]')].find(node => !node.closest('[data-engagement-action], [data-slot="embedded-tweet-frame"]'));
            let social = icon?.closest('div');
            while (social && social !== cell && !social.querySelector('a[href]')) social = social.parentElement;
            if (social?.contains(article)) social = null;
            if (social) social.setAttribute('data-testid', 'socialContext');
            const reply = [...article.querySelectorAll('div')].find(node => /^(?:返信先|Replying to|답글 대상)[:：]?\s/.test(node.textContent.trim()) && node.querySelector('a[href]') && !node.querySelector('div'));
            if (reply) reply.setAttribute('data-x-reply-context', '');
        }
        for (const menu of document.querySelectorAll('[role="menu"]')) {
            for (const item of menu.querySelectorAll('[role="menuitem"]')) {
                if (item.hasAttribute('data-testid') || item.matches('[class*="x-custom-extras"]')) continue;
                const text = item.textContent.trim();
                let testId = '';
                if (/^(?:リポストを取り消す|リツイートを取り消す|Undo repost|Undo Retweet|재게시 취소|리트윗 취소)$/i.test(text)) testId = 'unretweetConfirm';
                else if (/^(?:リポスト|リツイート|Repost|Retweet|재게시|리트윗)$/i.test(text)) testId = 'retweetConfirm';
                else if (/@[a-z0-9_]+/i.test(text) && /ミュートを解除|Unmute|뮤트 해제/i.test(text)) testId = 'unmute';
                else if (/@[a-z0-9_]+/i.test(text) && /ミュート|Mute|뮤트/i.test(text)) testId = 'mute';
                else if (/@[a-z0-9_]+/i.test(text) && /ブロック解除|Unblock|차단 해제/i.test(text)) testId = 'unblock';
                else if (/@[a-z0-9_]+/i.test(text) && /ブロック|Block|차단/i.test(text)) testId = 'block';
                if (testId) item.setAttribute('data-testid', testId);
            }
        }
        return true;
    }

    function positionModernXShortcuts() {
        const header = modernXProfileHeader();
        const wrapper = document.querySelector('.x-profile-shortcut-wrapper');
        const following = header && [...header.querySelectorAll('a[href]')].find(link => {
            try { return /^\/[^/]+\/following\/?$/.test(new URL(link.getAttribute('href'), location.href).pathname); } catch (_) { return false; }
        });
        if (!wrapper?.parentElement || !following) return;
        const host = wrapper.parentElement.getBoundingClientRect(), stats = following.getBoundingClientRect();
        const edge = header.getBoundingClientRect();
        const values = {position: 'absolute', top: (stats.top + stats.height / 2 - host.top - 11) + 'px', right: (host.right - edge.right + 8) + 'px', bottom: 'auto'};
        for (const [key, value] of Object.entries(values)) if (wrapper.style[key] !== value) wrapper.style[key] = value;
    }

    function positionModernXControls() {
        positionModernXShortcuts();
        const header = modernXProfileHeader();
        const action = modernXProfileAction(header);
        if (!action) return;
        const row = header.querySelector('a[href$="/photo"]')?.parentElement;
        if (!row || !header.contains(row)) return;
        if (row.style.paddingBottom !== '28px') row.style.paddingBottom = '28px';
        for (const [selector, right, offset] of [
            ['.x-custom-extras-settings-wrapper', 35, 7],
            ['.x-profile-settings-wrapper', 8, 5],
            ['#x-private-profile-anchor', 72, 7]
        ]) {
            const wrapper = document.querySelector(selector);
            if (!wrapper || !wrapper.parentElement) continue;
            const host = wrapper.parentElement.getBoundingClientRect(), rect = action.getBoundingClientRect();
            const values = {position: 'absolute', top: (rect.bottom - host.top + offset) + 'px', right: (host.right - rect.right + right) + 'px', bottom: 'auto'};
            for (const [key, value] of Object.entries(values)) if (wrapper.style[key] !== value) wrapper.style[key] = value;
        }
    }


    const SETTINGS_KEY = 'x-custom-extras-settings-v1';
    const DEFAULT_SETTINGS = {
        hideExtras: 'O',
        hideVerifiedBadge: 'O',
        showAnalytics: 'O',
        showLikes: 'O',
        showQuotes: 'O',
        showReactionCounts: 'O',
        showViewerPostButton: 'O',
        enableMediaThumbnailShortcut: 'O',
        hideReactionCounts: 'O',
        showOwnReactionCountsOnly: 'O',
        showFullLikeCounts: 'O',
        reactionCountExceptions: [],
        language: 'J',
        colorTheme: 5,
        hideOtherPostReplies: 'X',
        hideFollowerCount: 'X',
        showOwnFollowerCountOnly: 'X',
        hideOwnFollowerCount: 'X',
        hideFollowerLink: 'X'
    };

    function normalizeSettings(value) {
        const source = value && typeof value === 'object' ? value : {};
        const result = Object.assign({}, DEFAULT_SETTINGS, source);
        if (!Object.hasOwn(source, 'hideReactionCounts')) {
            result.hideReactionCounts = source.showOwnReactionCountsOnly === 'X' ? 'X' : 'O';
            result.showOwnReactionCountsOnly = DEFAULT_SETTINGS.showOwnReactionCountsOnly;
        }
        for (const key of [
            'hideExtras', 'hideVerifiedBadge',
            'showAnalytics', 'showLikes', 'showQuotes',
            'showReactionCounts',
            'showViewerPostButton',
            'enableMediaThumbnailShortcut',
            'hideReactionCounts', 'showOwnReactionCountsOnly',
            'showFullLikeCounts',
            'hideOtherPostReplies', 'hideFollowerCount', 'showOwnFollowerCountOnly', 'hideOwnFollowerCount', 'hideFollowerLink'
        ]) {
            result[key] = result[key] === 'X' ? 'X' : 'O';
        }
        result.language = ['J', 'E', 'K', 'SC', 'TC'].includes(
            result.language
        ) ? result.language : 'J';
        result.colorTheme = Math.min(6, Math.max(1,
            Number(result.colorTheme) || DEFAULT_SETTINGS.colorTheme));
        result.reactionCountExceptions = Array.isArray(
            source.reactionCountExceptions
        ) ? source.reactionCountExceptions.map(function (item) {
            const raw = typeof item === 'string'
                ? item
                : item && item.username;
            const username = String(raw || '')
                .trim().replace(/^@+/, '').toLowerCase();
            return {
                username,
                enabled: typeof item === 'string'
                    ? true
                    : Boolean(item && item.enabled !== false)
            };
        }).filter(function (item, index, array) {
            return item.username && array.findIndex(function (candidate) {
                return candidate.username === item.username;
            }) === index;
        }) : [];
        return result;
    }

    function loadSettings() {
        try {
            return normalizeSettings(GM_getValue(SETTINGS_KEY, DEFAULT_SETTINGS));
        } catch (e) {
            return normalizeSettings(DEFAULT_SETTINGS);
        }
    }

    function saveSettings(value = settings) {
        try {
            GM_setValue(SETTINGS_KEY, Object.assign({}, value));
        } catch (e) {}
    }

    let settings = loadSettings();
    let mediaThumbnailDetailKeyDown = false;
    let reactionFollowerFilterStatusId = '';
    const reactionFollowerHidden = new Map();
    const reactionFollowerNamesByList = new Map();

    function isNewXUi() {
        const main = document.querySelector('main');
        return Boolean(main && (
            main.classList.contains('max-w-[602px]') ||
            main.querySelector(
                '[data-navigation-stop], [data-engagement-action], ' +
                '[data-pinned-timeline], [data-slot="xds-button"]'
            )
        ));
    }

    function getNewUiStatusContainer(article) {
        return article.closest(
            '[role="link"][data-href*="/status/"]'
        ) || article.parentElement;
    }

    function applyNewXUiCompatibility() {
        const main = document.querySelector('main');
        if (!isNewXUi() || !main) return false;

        document.documentElement.classList.add('x-new-ui-compat');
        main.setAttribute('data-testid', 'primaryColumn');

        for (const article of main.querySelectorAll('article')) {
            if (!isModernPostArticle(article)) continue;
            article.setAttribute('data-testid', 'tweet');

            const cell = getNewUiStatusContainer(article);
            if (cell) cell.setAttribute('data-testid', 'cellInnerDiv');

            const avatarLink = Array.from(article.querySelectorAll(
                'a[href] img[alt^="@"]'
            )).map(img => img.closest('a')).find(link =>
                link && !link.closest('[data-slot="embedded-tweet-frame"]')
            );
            if (avatarLink) {
                avatarLink.setAttribute('data-testid', 'Tweet-User-Avatar');
                const username = String(
                    avatarLink.querySelector('img[alt^="@"]')
                        ?.getAttribute('alt') || ''
                ).replace(/^@/, '');
                if (username) {
                    avatarLink.setAttribute(
                        'data-testid',
                        'UserAvatar-Container-' + username
                    );
                }
            }

            const nameGroup = Array.from(article.querySelectorAll(
                '.x-middot-group'
            )).find(node =>
                !node.closest('[data-slot="embedded-tweet-frame"]')
            );
            if (nameGroup) nameGroup.setAttribute('data-testid', 'User-Name');

            const tweetText = Array.from(article.querySelectorAll(
                '.whitespace-pre-wrap.wrap-break-word'
            )).find(node =>
                !node.closest('[data-slot="embedded-tweet-frame"]')
            );
            if (tweetText) tweetText.setAttribute('data-testid', 'tweetText');

            const moreButton = Array.from(article.querySelectorAll(
                'button[aria-haspopup="menu"]'
            )).find(button =>
                button.getAttribute('data-engagement-action') !== 'retweet' &&
                (button.querySelector('use[href="#icon-more-dots-hor"]') ||
                    /more|もっと|더 보기|更多/i.test(
                        button.getAttribute('aria-label') || ''
                    ))
            );
            if (moreButton) moreButton.setAttribute('data-testid', 'caret');

            for (const action of article.querySelectorAll(
                '[data-engagement-action]'
            )) {
                const type = action.getAttribute('data-engagement-action');
                const control = action.matches('button, a')
                    ? action
                    : action.querySelector('button, a');
                if (!control || ![
                    'reply', 'retweet', 'like', 'bookmark', 'share'
                ].includes(type)) continue;
                const pressed = control.getAttribute('aria-pressed') === 'true';
                control.setAttribute(
                    'data-testid',
                    pressed && type === 'retweet' ? 'unretweet' :
                        pressed && type === 'like' ? 'unlike' : type
                );
                const count = control.querySelector('.x-animated-count-visual');
                if (count) {
                    count.setAttribute(
                        'data-testid', 'app-text-transition-container'
                    );
                }
            }
        }

        for (const icon of document.querySelectorAll(
            'svg[data-icon="icon-verified"]'
        )) {
            icon.setAttribute('data-testid', 'icon-verified');
        }

        const nav = document.querySelector('nav');
        if (nav) {
            const profileLink = Array.from(nav.querySelectorAll('a[href]'))
                .find(link => {
                    const match = String(link.getAttribute('href') || '')
                        .match(/^\/([A-Za-z0-9_]{1,15})\/?$/);
                    return Boolean(match) && !new Set([
                        'home', 'explore', 'notifications', 'messages',
                        'compose', 'search', 'settings', 'bookmarks',
                        'jobs', 'communities', 'i'
                    ]).has(match[1].toLowerCase());
                });
            if (profileLink) {
                profileLink.setAttribute(
                    'data-testid', 'AppTabBar_Profile_Link'
                );
            }
        }

        return true;
    }

    const conversationReplyTargets = new Map();

    function scanNewUiReactionCounts(root) {
        const stack = [root];
        const visited = new WeakSet();
        let checked = 0;

        while (stack.length && checked < 60000) {
            const value = stack.pop();
            if (!value || typeof value !== 'object' || visited.has(value)) {
                continue;
            }
            visited.add(value);
            checked++;

            try {
                const legacy = value.legacy || value;
                const statusId = String(
                    value.rest_id || legacy.id_str || ''
                );
                if (statusId && /^\d+$/.test(statusId)) {
                    rememberReactionCounts(statusId, value);
                    rememberReactionCounts(statusId, legacy);
                    const username = legacy.in_reply_to_screen_name;
                    const relatedPost = value.reply_to_results?.result || value.reply_to_results;
                    const parentId = legacy.in_reply_to_status_id_str || relatedPost?.rest_id;
                    if (username || parentId) {
                        conversationReplyTargets.set(statusId, {username, parentId});
                        if (conversationReplyTargets.size > 4096) {
                            conversationReplyTargets.delete(conversationReplyTargets.keys().next().value);
                        }
                    }
                }
            } catch (e) {}

            if (Array.isArray(value)) {
                for (const child of value) stack.push(child);
            } else {
                for (const child of Object.values(value)) {
                    if (child && typeof child === 'object') stack.push(child);
                }
            }
        }
    }

    const pageWindow = typeof unsafeWindow === 'object'
        ? unsafeWindow
        : window;

    if (typeof pageWindow.fetch === 'function') {
        const originalFetch = pageWindow.fetch;
        pageWindow.fetch = async function (...args) {
            const response = await originalFetch.apply(this, args);
            const url = typeof args[0] === 'string'
                ? args[0]
                : args[0]?.url || '';
            if (String(url).includes('/graphql/')) {
                response.clone().json().then(function (json) {
                    scanNewUiReactionCounts(json);
                    scheduleScan();
                }).catch(function () {});
            }
            return response;
        };
    }

    if (pageWindow.XMLHttpRequest) {
        const originalOpen = pageWindow.XMLHttpRequest.prototype.open;
        const originalSend = pageWindow.XMLHttpRequest.prototype.send;
        pageWindow.XMLHttpRequest.prototype.open = function (
            method, url, ...rest
        ) {
            this.__xExtrasUrl = String(url || '');
            return originalOpen.call(this, method, url, ...rest);
        };
        pageWindow.XMLHttpRequest.prototype.send = function (...args) {
            if (this.__xExtrasUrl.includes('/graphql/')) {
                this.addEventListener('load', function () {
                    try {
                        const json = this.responseType === 'json'
                            ? this.response
                            : JSON.parse(this.responseText || this.response);
                        scanNewUiReactionCounts(json);
                        scheduleScan();
                    } catch (e) {}
                });
            }
            return originalSend.apply(this, args);
        };
    }

    function isMobileMode() {
        return /Android|Mobi|iPhone|iPad|iPod/i.test(
            navigator.userAgent
        ) || window.innerWidth <= 440;
    }

    // ============================================================

    const accentColors = {
        1: '#1d9bf0',
        2: '#ffd400',
        3: '#f91880',
        4: '#7856ff',
        5: '#ff7a00',
        6: '#00ba7c'
    };

    const pressedBrightness = {
        1: 1.25,
        2: 1.10,
        3: 1.80,
        4: 1.42,
        5: 1.38,
        6: 1.24
    };

    const analyticsIcon = {
        viewBox: '0 -960 960 960',
        path: 'M640-160v-280h160v280H640Zm-240 0v-640h160v640H400Zm-240 0v-440h160v440H160Z'
    };

    const quotesIcon = {
        viewBox: '0 -960 960 960',
        path: 'M320-60v-221q-101-8-170.5-82T80-540q0-109 75.5-184.5T340-800h27l-63-64 56-56 160 160-160 160-56-56 63-64h-27q-75 0-127.5 52.5T160-540q0 75 52.5 127.5T340-360h60v107l107-107h113q75 0 127.5-52.5T800-540q0-75-52.5-127.5T620-720h-20v-80h20q109 0 184.5 75.5T880-540q0 109-75.5 184.5T620-280h-80L320-60Z',
        offsetX: 0.3,
        offsetY: 0.3
    };

    const likesIcon = {
        viewBox: '0 -960 960 960',
        path: 'm480-120-58-52q-101-91-167-157T150-447.5Q111-500 95.5-544T80-634q0-94 63-157t157-63q52 0 99 22t81 62q34-40 81-62t99-22q94 0 157 63t63 157q0 46-15.5 90T810-447.5Q771-395 705-329T538-172l-58 52Zm0-108q96-86 158-147.5t98-107q36-45.5 50-81t14-70.5q0-60-40-100t-100-40q-47 0-87 26.5T518-680h-76q-15-41-55-67.5T300-774q-60 0-100 40t-40 100q0 35 14 70.5t50 81q36 45.5 98 107T480-228Zm0-273Z'
    };

    let History_push = null;
    let History_replace = null;
    let quotesOpenedByScript = false;
    let cachedMobileLoginUsername = '';
    let cachedMobileLoginUserId = '';
    let scrollAnchorSnapshot = null;
    let scrollRestoreToken = 0;
    let scrollRestoreActive = false;
    const quoteCountCache = new WeakMap();
    const likeCountCache = new WeakMap();
    const reactionCountsByStatusId = new Map();
    const reactionCountSessionPrefix =
        'x-custom-extras.reaction-counts.';
    const reactionCountPageChecks = new Map();
    const extraHidden = new Map();
    const dmRecommendationHidden = new Map();
    const dmShadowStyles = new Map();
    const dmShadowObservers = new Map();
    const mobileStatusFollowHidden = new Map();
    const followerHidden = new Map();
    const originalLikeMetricTexts = new Map();
    const originalPostLikeTexts = new Map();
    const viewerReplyHidden = new Map();
    const reactionCountHidden = new Map();
    let pendingRetweetMenuPost = null;

    function readReactionCountsFromSession(statusId) {
        try {
            const value = JSON.parse(sessionStorage.getItem(
                reactionCountSessionPrefix + statusId
            ) || 'null');
            if (!value || Date.now() - value.checkedAt > 21600000) {
                return null;
            }
            if (
                !Number.isFinite(value.quotes) &&
                !Number.isFinite(value.reposts) &&
                !Number.isFinite(value.likes)
            ) {
                return null;
            }
            return value;
        } catch (e) {
            return null;
        }
    }

    function writeReactionCountsToSession(statusId, counts) {
        if (!statusId || !counts) return;
        try {
            sessionStorage.setItem(
                reactionCountSessionPrefix + statusId,
                JSON.stringify(counts)
            );
        } catch (e) {}
    }

    const reactionCountStyle = document.createElement('style');
    reactionCountStyle.textContent =
        '.x-quote-count-host{' +
        'display:flex!important;' +
        'flex-direction:row!important;' +
        'align-items:center!important;' +
        'flex-wrap:nowrap!important;' +
        'gap:0!important;' +
        'column-gap:0!important;' +
        'overflow:visible!important;' +
        'width:max-content!important;}' +
        '.x-quote-count-host.x-quote-count-stacked{' +
        'flex-direction:column!important;' +
        'align-items:flex-start!important;}';
    (document.head || document.documentElement)
        .appendChild(reactionCountStyle);

    function refreshEarlyCleanupFlags() {
        const root=document.documentElement;
        root.classList.toggle('x-custom-hide-extras',isEnabled(settings.hideExtras));
        root.classList.toggle('x-extras-hide-verified',isEnabled(settings.hideExtras)&&isEnabled(settings.hideVerifiedBadge));
        root.classList.toggle('x-extras-hide-native-quotes',isEnabled(settings.showQuotes));
    }
    refreshEarlyCleanupFlags();
    const newUiCleanupStyle = document.createElement('style');
    newUiCleanupStyle.textContent = `
        html.x-custom-hide-extras main :is([data-cpft-timeline^="urt:profile:"],[data-cpft-timeline^="urt:profile-"]) > ul > li[data-key^="who-to-follow-"] > :not(template) {
            display:none!important;
        }
        html.x-custom-hide-extras [role="status"]:has(> div p):has(a[href*="/i/premium_sign_up"]):has(use[href="#icon-verified-premium-color"],svg[data-icon="icon-verified-premium-color"]) {
            display:none!important;
        }
        html.x-custom-hide-extras a:is([href^="/i/premium_sign_up"],[href^="https://x.com/i/premium_sign_up"],[href^="https://twitter.com/i/premium_sign_up"]) {
            display:none!important;
        }
        html.x-extras-hide-verified svg:is([data-testid="icon-verified"],[data-icon="icon-verified"]) {
            display:none!important;
        }
        html.x-extras-hide-native-quotes .mt-2.flex.items-center.justify-between > a.x-link[href*="/status/"][href$="/quotes"]:has(svg[data-icon="icon-chevron-right-sm"]) {
            display:none!important;
        }

        html.x-new-ui-compat.x-custom-hide-extras aside {
            display: none !important;
        }
        html.x-new-ui-compat.x-custom-hide-extras
        a[href^="/i/premium_sign_up"] {
            display: none !important;
        }
        html.x-new-ui-compat.x-custom-hide-extras
        [data-icon="icon-logo-grok"] {
            display: none !important;
        }
        html.x-custom-hide-extras
        #x-chat-conversation-list
        li:has([data-testid^="dm-cold-inbox-suggestion-"]) {
            display: none !important;
        }
        html.x-custom-hide-extras
        #x-chat-conversation-list
        li:has(h2):has(+ li [data-testid^="dm-cold-inbox-suggestion-"]) {
            display: none !important;
        }
    `;
    (document.head || document.documentElement)
        .appendChild(newUiCleanupStyle);

    const dmRecommendationStyle = document.createElement('style');
    dmRecommendationStyle.textContent = `
        #x-chat-conversation-list
        li.x-custom-dm-suggestion-row,
        #x-chat-conversation-list
        li.x-custom-dm-suggestion-heading,
        #x-chat-conversation-list
        [data-testid^="dm-cold-inbox-suggestion-"] {
            display: none !important;
        }
        #x-chat-conversation-list
        li:has([data-testid^="dm-cold-inbox-suggestion-"]) {
            display: none !important;
        }
        #x-chat-conversation-list
        li:has(h2):has(+ li [data-testid^="dm-cold-inbox-suggestion-"]) {
            display: none !important;
        }
    `;
    dmRecommendationStyle.disabled = true;
    (document.head || document.documentElement)
        .appendChild(dmRecommendationStyle);

    function rememberAndHide(element, store) {
        if (!element) return;
        if (!store.has(element)) {
            store.set(element, {
                value: element.style.getPropertyValue('display'),
                priority: element.style.getPropertyPriority('display')
            });
        }
        if (element.style.getPropertyValue('display') !== 'none' || element.style.getPropertyPriority('display') !== 'important') element.style.setProperty('display', 'none', 'important');
    }

    function restoreHidden(store) {
        for (const [element, previous] of store) {
            if (previous.value) {
                element.style.setProperty('display', previous.value, previous.priority);
            } else {
                element.style.removeProperty('display');
            }
        }
        store.clear();
    }

    function applyDmRecommendationVisibility() {
        const shouldHide = isEnabled(settings.hideExtras) &&
            location.pathname.startsWith('/i/chat');
        dmRecommendationStyle.disabled = !shouldHide;

        const searchRoots = [document];
        const seenRoots = new Set(searchRoots);
        for (let rootIndex = 0; rootIndex < searchRoots.length; rootIndex++) {
            const root = searchRoots[rootIndex];
            let elements = [];
            try {
                elements = root.querySelectorAll('*');
            } catch (error) {
                continue;
            }
            for (const element of elements) {
                if (element.shadowRoot && !seenRoots.has(element.shadowRoot)) {
                    seenRoots.add(element.shadowRoot);
                    searchRoots.push(element.shadowRoot);
                }
            }
        }

        setDmTwemojiRoots(searchRoots);

        if (!shouldHide) {
            for (const root of searchRoots) {
                for (const element of root.querySelectorAll(
                    '.x-custom-dm-suggestion-row, ' +
                    '.x-custom-dm-suggestion-heading'
                )) {
                    element.classList.remove(
                        'x-custom-dm-suggestion-row',
                        'x-custom-dm-suggestion-heading'
                    );
                }
            }
            for (const style of dmShadowStyles.values()) {
                style.disabled = true;
            }
            restoreHidden(dmRecommendationHidden);
            return;
        }

        for (const [root, style] of dmShadowStyles) {
            if (!root.host || !root.host.isConnected) {
                style.remove();
                dmShadowStyles.delete(root);
                const observer = dmShadowObservers.get(root);
                if (observer) observer.disconnect();
                dmShadowObservers.delete(root);
            } else {
                style.disabled = false;
            }
        }

        for (const element of Array.from(dmRecommendationHidden.keys())) {
            if (!element.isConnected) dmRecommendationHidden.delete(element);
        }

        const suggestionSelector =
            '[data-testid^="dm-cold-inbox-suggestion-"]';
        for (const root of searchRoots) {
            if (root instanceof ShadowRoot && !dmShadowStyles.has(root)) {
                const style = document.createElement('style');
                style.textContent = `
                    li.x-custom-dm-suggestion-row,
                    li.x-custom-dm-suggestion-heading,
                    [data-testid^="dm-cold-inbox-suggestion-"] {
                        display: none !important;
                    }
                `;
                root.appendChild(style);
                dmShadowStyles.set(root, style);

                const observer = new MutationObserver(function () {
                    scheduleScan();
                });
                observer.observe(root, {
                    childList: true,
                    subtree: true
                });
                dmShadowObservers.set(root, observer);
            }

            const list = root.querySelector('#x-chat-conversation-list');
            if (!list) continue;

            const rows = Array.from(list.querySelectorAll(suggestionSelector))
                .map(function (suggestion) {
                    return suggestion.closest('li') || suggestion;
                });

            for (const row of rows) {
                row.classList.add('x-custom-dm-suggestion-row');
                if (root === document) {
                    rememberAndHide(row, dmRecommendationHidden);
                }
            }

            for (const row of rows) {
                let headingRow = row.previousElementSibling;
                while (
                    headingRow &&
                    headingRow.classList.contains(
                        'x-custom-dm-suggestion-row'
                    )
                ) {
                    headingRow = headingRow.previousElementSibling;
                }
                if (headingRow && headingRow.querySelector('h2')) {
                    headingRow.classList.add(
                        'x-custom-dm-suggestion-heading'
                    );
                    if (root === document) {
                        rememberAndHide(
                            headingRow,
                            dmRecommendationHidden
                        );
                    }
                }
            }

            for (const headingRow of list.querySelectorAll('li')) {
                if (!headingRow.querySelector('h2')) continue;
                const nextRow = headingRow.nextElementSibling;
                if (
                    nextRow &&
                    nextRow.querySelector(suggestionSelector)
                ) {
                    headingRow.classList.add(
                        'x-custom-dm-suggestion-heading'
                    );
                    if (root === document) {
                        rememberAndHide(
                            headingRow,
                            dmRecommendationHidden
                        );
                    }
                }
            }
        }
    }

    function getTopLevelProps() {
        const root = document.querySelector('#react-root');

        if (!root || !root.firstElementChild) {
            return null;
        }

        const element = root.firstElementChild;
        const reactPropsKey = Object.keys(element).find(
            key => key.indexOf('__reactProps') === 0
        );

        if (!reactPropsKey) {
            return null;
        }

        try {
            return element[reactPropsKey]
                .children.props.children.props || null;
        } catch (e) {
            return null;
        }
    }

    function tryFindHistory() {
        if (History_push && History_replace) {
            return true;
        }

        const props = getTopLevelProps();

        if (
            !props ||
            !props.history ||
            typeof props.history.push !== 'function'
        ) {
            return false;
        }

        History_push = props.history.push;
        History_replace = typeof props.history.replace === 'function'
            ? props.history.replace
            : null;
        return true;
    }

    function navigateWithXRouter(href, replace = false) {
        const url = document.createElement('a');
        url.href = href;

        if (/\/status\/\d+\/quotes\/?$/.test(url.pathname)) {
            quotesOpenedByScript = true;
        }

        if (tryFindHistory()) {
            try {
                if (replace && !History_replace) {
                    throw new Error('X router replace is unavailable');
                }
                const navigate = replace && History_replace
                    ? History_replace
                    : History_push;
                navigate({
                    pathname: url.pathname,
                    hash: url.hash,
                    query: {},
                    search: url.search
                });

                return;
            } catch (e) {}
        }

        if (replace) {
            location.replace(url.href);
        } else {
            location.href = url.href;
        }
    }

    document.addEventListener('keydown', function (event) {
        const target = event.target;
        if (target && typeof target.closest === 'function' &&
            target.closest(
                'textarea,select,[contenteditable="true"],' +
                '[role="textbox"],input'
            )) {
            return;
        }

        if (event.code === 'KeyD') {
            mediaThumbnailDetailKeyDown = true;
            return;
        }

        if (
            event.code === 'KeyH' && mediaThumbnailDetailKeyDown &&
            !event.repeat && !event.isComposing &&
            !event.ctrlKey && !event.metaKey && !event.altKey
        ) {
            event.preventDefault();
            event.stopImmediatePropagation();
            const value = isEnabled(settings.hideOtherPostReplies) ? 'X' : 'O';
            settings.hideOtherPostReplies = value;
            saveSettings(Object.assign(loadSettings(), {hideOtherPostReplies: value}));
            if (settingsPreview) settingsPreview.hideOtherPostReplies = value;
            const checkbox = document.querySelector(
                '.x-extras-settings-popup input[data-setting="hideOtherPostReplies"]'
            );
            if (checkbox) checkbox.checked = isEnabled(value);
            scanArticles();
            return;
        }

        if (
            event.code === 'KeyG' && mediaThumbnailDetailKeyDown &&
            !event.repeat && !event.isComposing &&
            !event.ctrlKey && !event.metaKey && !event.altKey
        ) {
            event.preventDefault();
            event.stopPropagation();
            event.stopImmediatePropagation();
            const key = isEnabled(settings.showOwnFollowerCountOnly)
                ? 'hideOwnFollowerCount' : 'hideFollowerCount';
            settings[key] = isEnabled(settings[key]) ? 'X' : 'O';
            const persisted = loadSettings();
            persisted[key] = settings[key];
            saveSettings(persisted);
            const checkbox = document.querySelector(
                '.x-extras-settings-popup input[data-setting="hideFollowerCount"]'
            );
            if (checkbox) {
                checkbox.checked = isEnabled(settings.hideFollowerCount);
                checkbox.dispatchEvent(new Event('change', { bubbles: true }));
            }
            applyFollowerVisibility();
            return;
        }

        if (
            event.code === 'KeyF' &&
            isEnabled(settings.hideReactionCounts) &&
            mediaThumbnailDetailKeyDown &&
            !event.repeat
        ) {
            event.preventDefault();
            event.stopPropagation();
            event.stopImmediatePropagation();
            settings.showOwnReactionCountsOnly = isEnabled(
                settings.showOwnReactionCountsOnly
            ) ? 'X' : 'O';
            const persisted = loadSettings();
            persisted.showOwnReactionCountsOnly =
                settings.showOwnReactionCountsOnly;
            saveSettings(persisted);
            if (settingsPreview) {
                settingsPreview.showOwnReactionCountsOnly =
                    settings.showOwnReactionCountsOnly;
            }
            const popupCheckbox = document.querySelector(
                '.x-extras-settings-popup ' +
                'input[data-setting="showOwnReactionCountsOnly"]'
            );
            if (popupCheckbox) {
                popupCheckbox.checked = isEnabled(
                    settings.showOwnReactionCountsOnly
                );
            }
            scanArticles();
        }
    }, true);

    document.addEventListener('keyup', function (event) {
        if (event.code === 'KeyD') mediaThumbnailDetailKeyDown = false;
    }, true);

    window.addEventListener('blur', function () {
        mediaThumbnailDetailKeyDown = false;
    });

    window.addEventListener('click', function (event) {
        if (!isEnabled(settings.enableMediaThumbnailShortcut) ||
            !mediaThumbnailDetailKeyDown || event.button !== 0 ||
            !/^\/[^/]+\/media\/?$/.test(location.pathname)) {
            return;
        }

        const target = event.target;
        if (!target || typeof target.closest !== 'function') return;
        const link = target.closest('a[href*="/status/"]');
        if (!link) return;

        let match;
        try {
            match = new URL(link.href, location.href).pathname.match(
                /^(\/[^/]+\/status\/\d+)\/(?:photo|video)\/\d+\/?$/
            );
        } catch (e) {
            return;
        }
        if (!match) return;

        event.preventDefault();
        event.stopImmediatePropagation();
        if (typeof link.blur === 'function') link.blur();
        const clearFocus = function () {
            const active = document.activeElement;
            if (active && active !== document.body &&
                typeof active.blur === 'function') {
                active.blur();
            }
        };
        clearFocus();
        let opened=false;
        if (isNewXUi()) {
            modernXSource();const router=resolveModernXRouter(true);
            if (router?.navigate) {try {const result=router.navigate({to:match[1]});result?.catch?.(()=>{});opened=true;}catch(_){}}
        }
        if (!opened) navigateWithXRouter(match[1]);
        requestAnimationFrame(clearFocus);
        setTimeout(clearFocus, 80);
        setTimeout(clearFocus, 250);
    }, true);

    function getCurrentRoute() {
        return location.pathname + location.search + location.hash;
    }

    function captureScrollAnchor(article) {
        if (!article) return;
        const postInfo = getPostInfo(article);
        if (!postInfo) return;

        scrollAnchorSnapshot = {
            sourceRoute: getCurrentRoute(),
            statusId: postInfo.statusId,
            viewportTop: article.getBoundingClientRect().top,
            scrollY: window.scrollY,
            leftSource: false,
            createdAt: Date.now()
        };
        scrollRestoreToken++;
        scrollRestoreActive = false;
    }

    function findScrollAnchorArticle(statusId) {
        for (const article of document.querySelectorAll('article')) {
            const postInfo = getPostInfo(article);
            if (postInfo && postInfo.statusId === statusId) return article;
        }
        return null;
    }

    function maybeRestoreScrollAnchor() {
        const snapshot = scrollAnchorSnapshot;
        if (!snapshot) return;

        if (Date.now() - snapshot.createdAt > 10 * 60 * 1000) {
            scrollAnchorSnapshot = null;
            return;
        }

        if (getCurrentRoute() !== snapshot.sourceRoute) {
            snapshot.leftSource = true;
            return;
        }
        if (!snapshot.leftSource || scrollRestoreActive) return;

        scrollRestoreActive = true;
        const token = ++scrollRestoreToken;
        const delays = [0, 50, 150, 300, 600, 1000];

        for (const delay of delays) {
            setTimeout(function () {
                if (
                    token !== scrollRestoreToken ||
                    !scrollAnchorSnapshot ||
                    getCurrentRoute() !== snapshot.sourceRoute
                ) {
                    return;
                }

                const article = findScrollAnchorArticle(snapshot.statusId);
                if (article) {
                    const delta =
                        article.getBoundingClientRect().top - snapshot.viewportTop;
                    if (Math.abs(delta) > 0.5) window.scrollBy(0, delta);
                } else if (delay === 0) {
                    window.scrollTo(0, snapshot.scrollY);
                }

                if (delay === delays[delays.length - 1]) {
                    scrollAnchorSnapshot = null;
                    scrollRestoreActive = false;
                }
            }, delay);
        }
    }

    for (const eventName of ['wheel', 'touchmove']) {
        window.addEventListener(eventName, function () {
            if (!scrollRestoreActive) return;
            scrollRestoreToken++;
            scrollAnchorSnapshot = null;
            scrollRestoreActive = false;
        }, {passive: true, capture: true});
    }

    document.addEventListener('click', function (event) {
        const target = event.target;
        if (!target || typeof target.closest !== 'function') return;
        const link = target.closest('a[href*="/status/"]');
        if (!link) return;

        let pathname = '';
        try {
            pathname = new URL(link.href, location.href).pathname;
        } catch (e) {
            return;
        }

        if (!/\/status\/\d+\/(?:photo\/\d+|video\/\d+|analytics|quotes|likes)\/?$/.test(pathname)) {
            return;
        }
        captureScrollAnchor(link.closest('article'));
    }, true);

    document.addEventListener(
        'click',
        function (event) {
            if (
                !quotesOpenedByScript ||
                !/\/status\/\d+\/quotes\/?$/.test(location.pathname)
            ) {
                return;
            }

            let backButton = null;
            let current = event.target;

            while (current && current.nodeType === 1) {
                if (current.tagName === 'BUTTON' &&
                    current.getAttribute('data-testid') === 'app-bar-back') {
                    backButton = current;
                    break;
                }
                current = current.parentElement;
            }

            if (!backButton) {
                return;
            }

            event.preventDefault();
            event.stopImmediatePropagation();

            quotesOpenedByScript = false;
            window.history.back();
        },
        true
    );

    window.addEventListener('popstate', function () {
        if (!/\/status\/\d+\/quotes\/?$/.test(location.pathname)) {
            quotesOpenedByScript = false;
        }
        applyOtherPostReplyVisibility(true);
        setTimeout(maybeRestoreScrollAnchor, 0);
    });

    function isEnabled(value) {
        return String(value).toUpperCase() === 'O';
    }

    function getAccentColor() {
        return accentColors[settings.colorTheme] || accentColors[1];
    }

    function isLightTheme() {
        const color = getComputedStyle(document.body).backgroundColor;
        const match = color.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);

        if (!match) {
            return false;
        }

        const brightness =
            (Number(match[1]) * 299 +
             Number(match[2]) * 587 +
             Number(match[3]) * 114) / 1000;

        return brightness > 160;
    }

    function getBaseThemeColors() {
        return isLightTheme()
            ? {
                background: '#ffffff',
                border: '#dde5e9',
                text: '#536471'
            }
            : {
                background: '#0e1217',
                border: '#3f474e',
                text: '#71767b'
            };
    }

    function refreshButtonStyle(button) {
        const base = getBaseThemeColors();
        const active =
            button.dataset.hovered === 'true' ||
            button.dataset.pressed === 'true';

        button.style.background = active
            ? getAccentColor()
            : base.background;

        button.style.borderColor = active
            ? getAccentColor()
            : base.border;

        button.style.color = active
            ? (isLightTheme() ? '#0f1419' : '#e7e9ea')
            : base.text;

        button.style.filter =
            button.dataset.mobile !== 'true' &&
            button.dataset.pressed === 'true'
                ? `brightness(${pressedBrightness[settings.colorTheme] || 1.25})`
                : 'none';
    }

    function addButtonEffects(button) {
        button.dataset.hovered = 'false';
        button.dataset.pressed = 'false';

        button.addEventListener('mouseenter', function () {
            if (button.dataset.mobile === 'true') return;
            button.dataset.hovered = 'true';
            refreshButtonStyle(button);
        });

        button.addEventListener('mouseleave', function () {
            if (button.dataset.mobile === 'true') return;
            button.dataset.hovered = 'false';
            button.dataset.pressed = 'false';
            refreshButtonStyle(button);
        });

        button.addEventListener('mousedown', function () {
            if (button.dataset.mobile === 'true') return;
            button.dataset.pressed = 'true';
            refreshButtonStyle(button);
        });

        button.addEventListener('mouseup', function () {
            if (button.dataset.mobile === 'true') return;
            button.dataset.pressed = 'false';
            refreshButtonStyle(button);
        });

        button.addEventListener('touchstart', function () {
            button.dataset.pressed = 'true';
            refreshButtonStyle(button);
        });

        button.addEventListener('touchend', function () {
            setTimeout(function () {
                button.dataset.pressed = 'false';
                button.dataset.hovered = 'false';
                refreshButtonStyle(button);
            }, 120);
        });

        button.addEventListener('touchcancel', function () {
            button.dataset.pressed = 'false';
            button.dataset.hovered = 'false';
            refreshButtonStyle(button);
        });

        refreshButtonStyle(button);
    }

    function createSvgIcon(iconData) {
        const svg = document.createElementNS(
            'http://www.w3.org/2000/svg',
            'svg'
        );

        svg.setAttribute('viewBox', iconData.viewBox);
        svg.setAttribute('aria-hidden', 'true');
        svg.style.cssText = `
            width: 12px;
            height: 12px;
            display: block;
            fill: currentColor;
            transform: translate(
                ${iconData.offsetX || 0}px,
                ${iconData.offsetY || 0}px
            );
            pointer-events: none;
        `;

        const path = document.createElementNS(
            'http://www.w3.org/2000/svg',
            'path'
        );

        path.setAttribute('d', iconData.path);
        svg.appendChild(path);

        return svg;
    }

    function createShortcutLink(href, title, iconData) {
        const link = document.createElement('a');

        link.href = href;
        link.setAttribute('aria-label', title);
        link.className = 'x-tweet-direct-button';

        link.style.cssText = `
            width: 21px;
            height: 18px;
            padding: 0;

            border-style: solid;
            border-width: 1px;
            border-radius: 4px;

            display: flex;
            align-items: center;
            justify-content: center;

            text-decoration: none;
            cursor: pointer;
            box-sizing: border-box;

            transition:
                background-color 0.10s ease,
                border-color 0.10s ease,
                color 0.10s ease,
                filter 0.06s ease;
        `;

        link.appendChild(createSvgIcon(iconData));
        addButtonEffects(link);

        link.addEventListener('click', function (event) {
            if (
                event.button !== 0 ||
                event.ctrlKey ||
                event.shiftKey ||
                event.altKey ||
                event.metaKey
            ) {
                return;
            }

            event.preventDefault();
            event.stopPropagation();
            captureScrollAnchor(link.closest('article'));
            if (/\/status\/\d+\/analytics\/?$/.test(new URL(link.href,location.href).pathname)) openPostAnalytics(link.href,link.closest('article'));else navigateWithXRouter(link.href);
        });

        return link;
    }

    function createMobileShortcutLink(href, label, iconData) {
        const link = createShortcutLink(href, label, iconData);
        link.dataset.mobile = 'true';
        link.dataset.hovered = 'false';
        link.dataset.pressed = 'false';
        link.style.width = '19px';
        link.style.height = '16px';
        link.style.webkitTapHighlightColor = 'transparent';
        link.style.transition = 'none';
        refreshButtonStyle(link);

        const svg = link.querySelector('svg');
        if (svg) {
            svg.style.width = '11px';
            svg.style.height = '11px';
        }
        return link;
    }

    function createViewerPostButton(label, onClick) {
        const button = document.createElement('button');
        button.type = 'button';
        button.setAttribute('aria-label', label);
        button.className = 'x-viewer-post-button';
        button.style.cssText = `
            width: 34px;
            height: 22px;
            padding: 0;
            border-style: solid;
            border-width: 1px;
            border-radius: 5px;
            font-size: 11px;
            font-weight: 600;
            line-height: 20px;
            text-align: center;
            white-space: nowrap;
            cursor: pointer;
            box-sizing: border-box;
            transition:
                background-color 0.10s ease,
                border-color 0.10s ease,
                color 0.10s ease,
                filter 0.06s ease;
        `;
        button.innerHTML =
            '<svg viewBox="0 -960 960 960" aria-hidden="true" ' +
            'style="width:14px;height:14px;display:block;fill:currentColor;pointer-events:none">' +
            '<path d="m296-224-56-56 240-240 240 240-56 56-184-183-184 183Zm0-240-56-56 240-240 240 240-56 56-184-183-184 183Z"/>' +
            '</svg>';
        button.style.display = 'flex';
        button.style.alignItems = 'center';
        button.style.justifyContent = 'center';
        addButtonEffects(button);
        button.addEventListener('click', function (event) {
            event.preventDefault();
            event.stopPropagation();
            onClick();
        });
        return button;
    }

    function isModernPostArticle(article) {
        if (article.closest('[data-slot="embedded-tweet-frame"]')) return false;
        return ![...article.querySelectorAll('article')].some(child=>!child.closest('[data-slot="embedded-tweet-frame"]'));
    }

    function findModernPostAvatar(article) {
        return [...article.querySelectorAll('a[href] img[alt^="@"]')].find(img=>!img.closest('[data-slot="embedded-tweet-frame"]'))?.closest('a') || null;
    }

    function getPostInfo(article) {
        if (isNewXUi()) {
            const cell=article.closest('[data-navigation-stop][data-href*="/status/"]');
            try {const path=new URL(cell?.getAttribute('data-href') || '',location.href).pathname,match=path.match(/^\/([^/]+)\/status\/(\d+)/);if(match)return {username:match[1],statusId:match[2],basePath:'/'+match[1]+'/status/'+match[2]};} catch (_) {}
        }
        const time = article.querySelector('a[href*="/status/"] time');
        let statusLink = time || Array.from(article.querySelectorAll(
            'a[href*="/status/"]'
        )).find(function (link) {
            return /^\/[^/]+\/status\/\d+\/?$/.test(
                link.getAttribute('href') || ''
            ) && !link.closest('[data-slot="embedded-tweet-frame"]');
        });

        if (!statusLink) {
            const container = article.closest(
                '[data-href*="/status/"]'
            );
            const href = container?.getAttribute('data-href') || '';
            const match = href.match(/^\/([^/]+)\/status\/(\d+)/);
            if (match) {
                return {
                    username: match[1],
                    statusId: match[2],
                    basePath: '/' + match[1] + '/status/' + match[2]
                };
            }
        }

        while (statusLink && statusLink.nodeType === 1 &&
            statusLink.tagName !== 'A') {
            statusLink = statusLink.parentElement;
        }

        if (!statusLink) {
            return null;
        }

        let url;

        try {
            url = new URL(statusLink.href, location.origin);
        } catch (e) {
            return null;
        }

        const match = url.pathname.match(
            /^\/([^/]+)\/status\/(\d+)/
        );

        if (!match) {
            return null;
        }

        return {
            username: match[1],
            statusId: match[2],
            basePath: '/' + match[1] + '/status/' + match[2]
        };
    }

    function rememberReactionCounts(statusId, value) {
        let source = null;

        try {
            if (String(value.rest_id || '') === statusId && value.legacy) {
                source = value.legacy;
            } else if (String(value.id_str || '') === statusId) {
                source = value;
            }
        } catch (e) {
            return null;
        }

        if (!source) return null;

        const previous = reactionCountsByStatusId.get(statusId) || {};
        const next = {
            quotes: typeof source.quote_count === 'number'
                ? source.quote_count
                : previous.quotes,
            reposts: typeof source.retweet_count === 'number'
                ? source.retweet_count
                : previous.reposts,
            likes: typeof source.favorite_count === 'number'
                ? source.favorite_count
                : previous.likes,
            checkedAt: Date.now()
        };

        if (
            typeof next.quotes !== 'number' &&
            typeof next.reposts !== 'number' &&
            typeof next.likes !== 'number'
        ) {
            return null;
        }

        reactionCountsByStatusId.set(statusId, next);
        const pageStatusId = location.pathname.match(
            /\/status\/(\d+)/
        )?.[1];
        if (pageStatusId === statusId) {
            writeReactionCountsToSession(statusId, next);
        }
        return next;
    }

    function findReactionCountsInReactValue(rootValue, statusId) {
        const stack = [{ value: rootValue, depth: 0 }];
        const visited = new WeakSet();
        let checked = 0;

        while (stack.length && checked < 8000) {
            const item = stack.pop();
            const value = item.value;

            if (!value || typeof value !== 'object' ||
                item.depth > 16 || value.nodeType || visited.has(value)) {
                continue;
            }

            visited.add(value);
            checked++;

            const counts = rememberReactionCounts(statusId, value);
            if (counts) return counts;

            let keys;
            try {
                keys = Object.keys(value);
            } catch (e) {
                continue;
            }

            for (const key of keys) {
                let child;
                try {
                    child = value[key];
                } catch (e) {
                    continue;
                }
                if (child && typeof child === 'object') {
                    stack.push({ value: child, depth: item.depth + 1 });
                }
            }
        }

        return null;
    }

    function findReactionCountsOnPage(statusId) {
        const modern = readModernReactionCounts(statusId);
        if (modern) return modern;
        const cached = reactionCountsByStatusId.get(statusId);
        const now = Date.now();

        if (cached && now - cached.checkedAt < 30000) {
            return cached;
        }

        if (now - (reactionCountPageChecks.get(statusId) || 0) < 5000) {
            return cached || null;
        }

        reactionCountPageChecks.set(statusId, now);

        const elements = [];
        const primary = document.querySelector(
            '[data-testid="primaryColumn"]'
        );
        const root = document.querySelector('#react-root');

        if (primary) elements.push(primary);
        if (root && root !== primary) elements.push(root);

        for (const element of document.querySelectorAll(
            '[data-testid="primaryColumn"] *, #react-root > *'
        )) {
            elements.push(element);
            if (elements.length >= 120) break;
        }

        for (const element of elements) {
            let keys;
            try {
                keys = Object.keys(element);
            } catch (e) {
                continue;
            }

            for (const key of keys) {
                if (key.indexOf('__reactProps') !== 0 &&
                    key.indexOf('__reactFiber') !== 0) {
                    continue;
                }

                const counts = findReactionCountsInReactValue(
                    element[key],
                    statusId
                );

                if (counts) return counts;
            }
        }

        return cached || null;
    }

    function findReactionCountsNearElement(element, statusId) {
        const elements = [];
        let current = element;

        for (let i = 0; current && i < 10; i++) {
            elements.push(current);
            current = current.parentElement;
        }

        for (const child of element?.querySelectorAll('*') || []) {
            elements.push(child);
            if (elements.length >= 80) break;
        }

        for (const target of elements) {
            let keys;
            try {
                keys = Object.keys(target);
            } catch (e) {
                continue;
            }

            for (const key of keys) {
                if (key.indexOf('__reactProps') !== 0 &&
                    key.indexOf('__reactFiber') !== 0) {
                    continue;
                }

                const counts = findReactionCountsInReactValue(
                    target[key],
                    statusId
                );
                if (counts) return counts;
            }
        }

        return null;
    }

    function findQuoteCountInReactValue(rootValue, statusId) {
        const stack = [{ value: rootValue, depth: 0 }];
        const visited = new WeakSet();
        let checked = 0;

        while (stack.length && checked < 6000) {
            const item = stack.pop();
            const value = item.value;

            if (!value || typeof value !== 'object' ||
                item.depth > 14) {
                continue;
            }
            if (value.nodeType) {
                continue;
            }
            if (visited.has(value)) {
                continue;
            }

            visited.add(value);
            checked++;

            try {
                if (String(value.rest_id || '') === statusId &&
                    value.legacy &&
                    typeof value.legacy.quote_count === 'number') {
                    rememberReactionCounts(statusId, value);
                    return value.legacy.quote_count;
                }

                if (String(value.id_str || '') === statusId &&
                    typeof value.quote_count === 'number') {
                    rememberReactionCounts(statusId, value);
                    return value.quote_count;
                }
            } catch (e) {}

            let keys;
            try {
                keys = Object.keys(value);
            } catch (e) {
                continue;
            }

            for (let i = 0; i < keys.length; i++) {
                let child;
                try {
                    child = value[keys[i]];
                } catch (e) {
                    continue;
                }
                if (child && typeof child === 'object') {
                    stack.push({
                        value: child,
                        depth: item.depth + 1
                    });
                }
            }
        }

        return null;
    }

    function getQuoteCount(article, statusId) {
        const modern = readModernReactionCounts(statusId);
        if (typeof modern?.quotes === 'number') return modern.quotes;
        const cached = quoteCountCache.get(article);
        const now = Date.now();

        if (cached && cached.statusId === statusId &&
            now - cached.checkedAt < (cached.count === null ? 5000 : 30000)) {
            return cached.count;
        }

        const elements = [article];
        for (const child of article.querySelectorAll('*')) {
            elements.push(child);
            if (elements.length >= 40) {
                break;
            }
        }

        for (const element of elements) {
            let keys;
            try {
                keys = Object.keys(element);
            } catch (e) {
                continue;
            }

            for (const key of keys) {
                if (key.indexOf('__reactProps') !== 0 &&
                    key.indexOf('__reactFiber') !== 0) {
                    continue;
                }

                const count = findQuoteCountInReactValue(
                    element[key],
                    statusId
                );
                if (count !== null) {
                    quoteCountCache.set(article, {
                        statusId,
                        count,
                        checkedAt: now
                    });
                    return count;
                }
            }
        }

        quoteCountCache.set(article, {
            statusId,
            count: null,
            checkedAt: now
        });
        return null;
    }

    function findLikeCountInReactValue(rootValue, statusId) {
        const stack = [{ value: rootValue, depth: 0 }];
        const visited = new WeakSet();
        let checked = 0;

        while (stack.length && checked < 6000) {
            const item = stack.pop();
            const value = item.value;

            if (!value || typeof value !== 'object' || item.depth > 14) continue;
            if (value.nodeType || visited.has(value)) continue;

            visited.add(value);
            checked++;

            try {
                if (String(value.rest_id || '') === statusId &&
                    value.legacy &&
                    typeof value.legacy.favorite_count === 'number') {
                    rememberReactionCounts(statusId, value);
                    return value.legacy.favorite_count;
                }

                if (String(value.id_str || '') === statusId &&
                    typeof value.favorite_count === 'number') {
                    rememberReactionCounts(statusId, value);
                    return value.favorite_count;
                }
            } catch (e) {}

            let keys;
            try {
                keys = Object.keys(value);
            } catch (e) {
                continue;
            }

            for (const key of keys) {
                let child;
                try {
                    child = value[key];
                } catch (e) {
                    continue;
                }
                if (child && typeof child === 'object') {
                    stack.push({ value: child, depth: item.depth + 1 });
                }
            }
        }

        return null;
    }

    function getLikeCount(article, statusId) {
        const modern = readModernReactionCounts(statusId);
        if (typeof modern?.likes === 'number') return modern.likes;
        const cached = likeCountCache.get(article);
        const now = Date.now();

        if (cached && cached.statusId === statusId &&
            now - cached.checkedAt < (cached.count === null ? 5000 : 30000)) {
            return cached.count;
        }

        const elements = [article];
        for (const child of article.querySelectorAll('*')) {
            elements.push(child);
            if (elements.length >= 40) break;
        }

        for (const element of elements) {
            let keys;
            try {
                keys = Object.keys(element);
            } catch (e) {
                continue;
            }

            for (const key of keys) {
                if (key.indexOf('__reactProps') !== 0 &&
                    key.indexOf('__reactFiber') !== 0) {
                    continue;
                }

                const count = findLikeCountInReactValue(element[key], statusId);
                if (count !== null) {
                    likeCountCache.set(article, { statusId, count, checkedAt: now });
                    return count;
                }
            }
        }

        likeCountCache.set(article, { statusId, count: null, checkedAt: now });
        return null;
    }

    function getLoggedInUsername() {
        if (isNewXUi()) {const handle = modernXViewerHandle(); if (handle) return handle;}
        const profileLink = document.querySelector(
            'a[data-testid="AppTabBar_Profile_Link"][href]'
        );

        if (profileLink) {
            const match = profileLink.getAttribute('href').match(
                /^\/([A-Za-z0-9_]{1,15})\/?$/
            );

            if (match) {
                return match[1];
            }
        }

        const accountButton = document.querySelector(
            '[data-testid="SideNav_AccountSwitcher_Button"]'
        );

        const avatar = accountButton
            ? accountButton.querySelector(
                '[data-testid^="UserAvatar-Container-"]'
            )
            : null;

        if (avatar) {
            const username = (avatar.getAttribute('data-testid') || '')
                .replace('UserAvatar-Container-', '');

            if (/^[A-Za-z0-9_]{1,15}$/.test(username)) {
                return username;
            }
        }

        return null;
    }

    function findHeaderPlacement(article) {
        const userName = [...article.querySelectorAll('[data-testid="User-Name"]')].find(node=>!node.closest('[data-slot="embedded-tweet-frame"]')) || (isNewXUi() ? findModernPostAvatar(article)?.parentElement?.parentElement : null);
        const caret = article.querySelector('button[data-testid="caret"]');

        if (!userName || !caret) {
            return null;
        }

        let host = userName;

        while (
            host &&
            host !== article &&
            !host.contains(caret)
        ) {
            host = host.parentElement;
        }

        if (!host || host === article) {
            return null;
        }

        const actionSection = Array.from(host.children).find(
            child => child.contains(caret)
        );

        const nameSection = Array.from(host.children).find(
            child => child.contains(userName)
        );

        if (
            !actionSection ||
            !nameSection ||
            actionSection === nameSection
        ) {
            return null;
        }

        return {
            host,
            actionSection,
            nameSection,
            belowAvatar: false
        };
    }

    function findAvatarPlacement(article) {
        const avatar = isNewXUi() ? findModernPostAvatar(article) : article.querySelector(
            '[data-testid="Tweet-User-Avatar"]'
        );

        if (!avatar || !avatar.parentElement) {
            return null;
        }

        return {
            host: avatar.parentElement,
            actionSection: null,
            belowAvatar: true
        };
    }

    function isInsideArticle(element) {
        let current = element;
        while (current && current.nodeType === 1) {
            if (current.tagName === 'ARTICLE') {
                return true;
            }
            current = current.parentElement;
        }
        return false;
    }

    function getAuthenticatedUserId() {
        const match = document.cookie.match(
            /(?:^|;\s*)twid=([^;]+)/
        );

        if (!match) return '';

        try {
            const decoded = decodeURIComponent(match[1]);
            const idMatch = decoded.match(/(?:^|\D)(\d{5,})(?:\D|$)/);
            return idMatch ? idMatch[1] : '';
        } catch (e) {
            return '';
        }
    }

    function findUsernameForUserId(userId) {
        if (!userId) return '';

        const roots = [];
        const topLevelProps = getTopLevelProps();
        if (topLevelProps) roots.push(topLevelProps);

        for (const avatar of document.querySelectorAll(
            '[data-testid^="UserAvatar-Container-"]'
        )) {
            if (isInsideArticle(avatar)) continue;

            let current = avatar;
            for (let level = 0; current && level < 5; level++) {
                for (const key of Object.keys(current)) {
                    if (key.indexOf('__reactProps') === 0 ||
                        key.indexOf('__reactFiber') === 0) {
                        roots.push(current[key]);
                    }
                }
                current = current.parentElement;
            }
        }

        const stack = roots.map(value => ({ value, depth: 0 }));
        const visited = new WeakSet();
        let checked = 0;

        while (stack.length && checked < 12000) {
            const item = stack.pop();
            const value = item.value;

            if (!value || typeof value !== 'object' ||
                value.nodeType || item.depth > 18 ||
                visited.has(value)) {
                continue;
            }

            visited.add(value);
            checked++;

            try {
                const candidateId = String(
                    value.rest_id || value.id_str || ''
                );
                const candidateName =
                    value.legacy && value.legacy.screen_name ||
                    value.screen_name || '';

                if (candidateId === userId &&
                    /^[A-Za-z0-9_]{1,15}$/.test(candidateName)) {
                    return candidateName;
                }
            } catch (e) {}

            let keys;
            try {
                keys = Object.keys(value);
            } catch (e) {
                continue;
            }

            for (const key of keys) {
                let child;
                try { child = value[key]; } catch (e) { continue; }
                if (child && typeof child === 'object') {
                    stack.push({
                        value: child,
                        depth: item.depth + 1
                    });
                }
            }
        }

        return '';
    }

    function detectMobileLoginUsername() {
        const userId = getAuthenticatedUserId();
        let username = getLoggedInUsername() || '';

        if (!username && userId) {
            username = findUsernameForUserId(userId);
        }

        if (!username && userId) {
            try {
                username = localStorage.getItem(
                    'x-analytics-login-username-' + userId
                ) || '';
            } catch (e) {}
        }

        if (!/^[A-Za-z0-9_]{1,15}$/.test(username)) {
            return null;
        }

        cachedMobileLoginUsername = username;
        cachedMobileLoginUserId = userId;

        if (userId) {
            try {
                localStorage.setItem(
                    'x-analytics-login-username-' + userId,
                    username
                );
            } catch (e) {}
        }

        return username;
    }

    function centerMobileQuoteButton(wrapper, avatar) {
        const host = wrapper.parentElement;
        const hostRect = host.getBoundingClientRect();
        const imageRect = avatar.querySelector('img')?.getBoundingClientRect();
        const avatarRect = imageRect?.width > 0 ? imageRect : avatar.getBoundingClientRect();
        if (!avatarRect.width || !hostRect.width || !host.offsetWidth) {
            if (wrapper.style.visibility !== 'hidden') wrapper.style.visibility = 'hidden';
            return;
        }
        const scale = hostRect.width / host.offsetWidth;
        const center = (avatarRect.left + avatarRect.width / 2 - hostRect.left) / scale;
        const left = (Math.round((center - host.clientLeft + host.scrollLeft) * 100) / 100) + 'px';
        if (wrapper.style.left !== left) wrapper.style.left = left;
        if (wrapper.style.visibility) wrapper.style.removeProperty('visibility');
    }

    function hideGrokButton(article) {
        let grokButton = null;

        for (const button of article.querySelectorAll('button[aria-label]')) {
            const label = button.getAttribute('aria-label') || '';

            if (label.toLowerCase().indexOf('grok') !== -1) {
                grokButton = button;
                break;
            }
        }

        if (!grokButton) {
            const grokSvg = article.querySelector(
                'button svg[viewBox="0 0 33 32"]'
            );

            let current = grokSvg;
            while (current && current !== article) {
                if (current.tagName === 'BUTTON') {
                    grokButton = current;
                    break;
                }
                current = current.parentElement;
            }
        }

        if (!grokButton) {
            return;
        }

        rememberAndHide(grokButton, extraHidden);
    }

    function getContainingArticle(element) {
        let current = element;
        while (current && current.nodeType === 1) {
            if (current.tagName === 'ARTICLE') {
                return current;
            }
            current = current.parentElement;
        }
        return null;
    }

    function findArticleButtonWrapper(article) {
        const wrappers = [...article.querySelectorAll('.x-tweet-direct-buttons')].filter(wrapper => getContainingArticle(wrapper) === article);
        const first = wrappers[0] || null;
        if (isNewXUi()) for (const wrapper of wrappers.slice(1)) wrapper.remove();
        return first;
    }

    function addMobileButtonsToArticle(article, postInfo) {
        const avatar = isNewXUi() ? findModernPostAvatar(article) : article.querySelector(
            '[data-testid="Tweet-User-Avatar"]'
        );

        const avatarParent = avatar?.parentElement;
        const avatarHost = avatarParent?.parentElement || avatarParent;
        if (!avatarHost) {
            return;
        }

        const loggedInUsername = detectMobileLoginUsername();
        const isOwnPost =
            loggedInUsername &&
            loggedInUsername.toLowerCase() ===
                postInfo.username.toLowerCase();
        const showAnalytics =
            isEnabled(settings.showAnalytics) &&
            isOwnPost;
        const likeCount = getLikeCount(article, postInfo.statusId);
        const showLikes =
            isEnabled(settings.showLikes) &&
            isOwnPost &&
            likeCount !== 0;
        const quoteCount = getQuoteCount(article, postInfo.statusId);
        const showQuotes =
            isEnabled(settings.showQuotes) && (quoteCount > 0 || (isNewXUi() && quoteCount === null));
        const detailMatch = location.pathname.match(
            /^\/[^/]+\/status\/(\d+)\/?$/
        );
        const showQuotesInHeader =
            showQuotes &&
            detailMatch &&
            detailMatch[1] === postInfo.statusId;
        const showQuotesBelowAvatar =
            showQuotes && !showQuotesInHeader;

        const wrappers = Array.from(
            article.querySelectorAll('.x-tweet-direct-buttons')
        ).filter(wrapper =>
            getContainingArticle(wrapper) === article
        );

        for (const wrapper of wrappers) {
            if (!wrapper.dataset.mobileSlot) {
                wrapper.remove();
            }
        }

        const findSlot = slot =>
            Array.from(article.querySelectorAll(
                `.x-tweet-direct-buttons[data-mobile-slot="${slot}"]`
            )).find(wrapper =>
                getContainingArticle(wrapper) === article
            ) || null;

        const quoteSignature = [
            postInfo.statusId,
            showQuotesBelowAvatar ? 'quotes' : ''
        ].join('|');

        let quoteWrapper = findSlot('quotes');

        if (!showQuotesBelowAvatar) {
            if (quoteWrapper) quoteWrapper.remove();
        } else if (
            !quoteWrapper ||
            quoteWrapper.parentElement !== avatarHost ||
            quoteWrapper.dataset.signature !== quoteSignature
        ) {
            if (quoteWrapper) quoteWrapper.remove();

            quoteWrapper = document.createElement('div');
            quoteWrapper.className = 'x-tweet-direct-buttons';
            quoteWrapper.dataset.mobileSlot = 'quotes';
            quoteWrapper.dataset.signature = quoteSignature;
            quoteWrapper.dataset.statusId = postInfo.statusId;
            quoteWrapper.dataset.belowAvatar = 'true';
            quoteWrapper.style.cssText = `
                display: flex;
                align-items: center;
                justify-content: center;
                position: absolute;
                visibility: hidden;
                top: 45px;
                transform: translateX(-50%);
                z-index: 2;
                box-sizing: border-box;
            `;

            if (getComputedStyle(avatarHost).position === 'static') {
                avatarHost.style.position = 'relative';
            }

            quoteWrapper.appendChild(createMobileShortcutLink(
                postInfo.basePath + '/quotes',
                'Quotes',
                quotesIcon
            ));

            avatarHost.appendChild(quoteWrapper);
        }
        if (showQuotesBelowAvatar) centerMobileQuoteButton(quoteWrapper, avatar);

        const headerSignature = [
            postInfo.statusId,
            showQuotesInHeader ? 'quotes' : '',
            showLikes ? 'likes' : '',
            showAnalytics ? 'analytics' : ''
        ].join('|');

        let headerWrapper = findSlot('header');

        if (!showQuotesInHeader && !showLikes && !showAnalytics) {
            if (headerWrapper) headerWrapper.remove();
            return;
        }

        const placement = findHeaderPlacement(article);
        if (!placement) {
            if (headerWrapper) headerWrapper.remove();
            return;
        }

        if (
            headerWrapper &&
            headerWrapper.parentElement === placement.host &&
            headerWrapper.dataset.signature === headerSignature
        ) {
            return;
        }

        if (headerWrapper) headerWrapper.remove();

        placement.host.style.flexWrap = 'nowrap';
        placement.nameSection.style.minWidth = '0';
        placement.nameSection.style.flex = '1 1 0';
        placement.nameSection.style.overflow = isNewXUi() ? 'visible' : 'hidden';
        placement.actionSection.style.flex = '0 0 auto';

        const userName = placement.nameSection.querySelector(
            '[data-testid="User-Name"]'
        );
        if (userName) {
            userName.style.whiteSpace = 'nowrap';
            userName.style.overflow = isNewXUi() ? 'visible' : 'hidden';
            userName.style.maxWidth = '100%';
        }

        headerWrapper = document.createElement('div');
        headerWrapper.className = 'x-tweet-direct-buttons';
        headerWrapper.dataset.mobileSlot = 'header';
        headerWrapper.dataset.signature = headerSignature;
        headerWrapper.dataset.statusId = postInfo.statusId;
        headerWrapper.dataset.belowAvatar = 'false';
        headerWrapper.style.cssText = `
            margin-left: auto;
            margin-right: -10px;
            flex: 0 0 auto;
            display: flex;
            align-items: center;
            justify-content: flex-end;
            gap: 2px;
            position: relative;
            z-index: 3;
        `;

        if (showQuotesInHeader) {
            headerWrapper.appendChild(createMobileShortcutLink(
                postInfo.basePath + '/quotes',
                'Quotes',
                quotesIcon
            ));
        }

        if (showLikes) {
            headerWrapper.appendChild(createMobileShortcutLink(
                postInfo.basePath + '/likes',
                'Likes',
                likesIcon
            ));
        }

        if (showAnalytics) {
            headerWrapper.appendChild(createMobileShortcutLink(
                postInfo.basePath + '/analytics',
                'Analytics',
                analyticsIcon
            ));
        }

        placement.host.insertBefore(
            headerWrapper,
            placement.actionSection
        );
    }

    function addButtonsToArticle(article) {
        if (isNewXUi() && /^\/notifications(?:\/|$)/.test(location.pathname)) return;
        if (isNewXUi() && !isModernPostArticle(article)) return;
        if (isEnabled(settings.hideExtras)) {
            hideGrokButton(article);
        }

        if (
            !isEnabled(settings.showAnalytics) &&
            !isEnabled(settings.showQuotes) &&
            !isEnabled(settings.showLikes) &&
            !isEnabled(settings.showReactionCounts)
        ) {
            const existing = findArticleButtonWrapper(article);
            if (existing) existing.remove();
            return;
        }

        const postInfo = getPostInfo(article);

        if (!postInfo) {
            return;
        }

        if (isEnabled(settings.showReactionCounts)) {
            getQuoteCount(article, postInfo.statusId);
            getLikeCount(article, postInfo.statusId);
        }

        const mobileMode = isMobileMode();

        if (mobileMode) {
            addMobileButtonsToArticle(article, postInfo);
            return;
        }

        for (const mobileWrapper of article.querySelectorAll(
            '.x-tweet-direct-buttons[data-mobile-slot]'
        )) {
            if (getContainingArticle(mobileWrapper) === article) {
                mobileWrapper.remove();
            }
        }

        const placement =
            findHeaderPlacement(article) ||
            findAvatarPlacement(article);

        if (!placement) {
            return;
        }

        const loggedInUsername = getLoggedInUsername();

        const showAnalyticsForThisPost =
            isEnabled(settings.showAnalytics) &&
            loggedInUsername &&
            loggedInUsername.toLowerCase() ===
                postInfo.username.toLowerCase();
        const likeCount = getLikeCount(article, postInfo.statusId);
        const showLikesForThisPost =
            isEnabled(settings.showLikes) &&
            loggedInUsername &&
            loggedInUsername.toLowerCase() ===
                postInfo.username.toLowerCase() &&
            likeCount !== 0;
        const quoteCount = getQuoteCount(article, postInfo.statusId);
        const showQuotesForThisPost =
            isEnabled(settings.showQuotes) && (quoteCount > 0 || (isNewXUi() && quoteCount === null));

        const buttonSignature = [
            postInfo.statusId,
            showAnalyticsForThisPost ? 'analytics' : '',
            showLikesForThisPost ? 'likes' : '',
            showQuotesForThisPost ? 'quotes' : ''
        ].join('|');

        const existing = findArticleButtonWrapper(article);

        if (existing) {
            if (
                existing.parentElement === placement.host &&
                existing.dataset.signature === buttonSignature &&
                existing.dataset.belowAvatar ===
                    String(placement.belowAvatar)
            ) {
                return;
            }

            existing.remove();
        }

        const wrapper = document.createElement('div');
        wrapper.className = 'x-tweet-direct-buttons';
        wrapper.dataset.statusId = postInfo.statusId;
        wrapper.dataset.signature = buttonSignature;
        wrapper.dataset.belowAvatar = String(placement.belowAvatar);

        wrapper.style.cssText = placement.belowAvatar
            ? `
                margin-top: 4px;
                flex: 0 0 auto;

                display: flex;
                align-items: center;
                justify-content: center;
                align-self: center;
                gap: 2px;

                width: max-content;
                position: relative;
                left: 50%;
                transform: translateX(-50%);
            `
            : `
                margin-left: auto;
                margin-right: -8px;
                flex: 0 0 auto;

                display: flex;
                align-items: center;
                justify-content: flex-end;
                gap: 2px;
            `;

        if (showQuotesForThisPost) {
            wrapper.appendChild(
                createShortcutLink(
                    postInfo.basePath + '/quotes',
                    'Quotes',
                    quotesIcon
                )
            );
        }

        if (showLikesForThisPost) {
            wrapper.appendChild(
                createShortcutLink(
                    postInfo.basePath + '/likes',
                    'Likes',
                    likesIcon
                )
            );
        }

        if (showAnalyticsForThisPost) {
            wrapper.appendChild(
                createShortcutLink(
                    postInfo.basePath + '/analytics',
                    'Analytics',
                    analyticsIcon
                )
            );
        }

        if (!wrapper.childElementCount) {
            return;
        }

        if (placement.belowAvatar) {
            placement.host.appendChild(wrapper);
        } else {
            placement.host.insertBefore(
                wrapper,
                placement.actionSection
            );
        }
    }

    function isProfilePage() {
        const match = location.pathname.match(
            /^\/([^/]+)(?:\/(?:all|with_replies|reposts|highlights|media))?\/?$/
        );
        if (!match) return false;
        return !new Set([
            'home', 'explore', 'notifications', 'messages', 'compose',
            'search', 'settings', 'i', 'jobs', 'communities'
        ]).has(match[1].toLowerCase());
    }

    function applyMobileStatusFollowVisibility() {
        restoreHidden(mobileStatusFollowHidden);

        if (!isEnabled(settings.hideExtras) || !isMobileMode()) return;

        const match = location.pathname.match(
            /^\/[^/]+\/status\/(\d+)\/?$/
        );
        if (!match) return;

        for (const article of document.querySelectorAll('article')) {
            const postInfo = getPostInfo(article);
            if (!postInfo || postInfo.statusId !== match[1]) continue;

            for (const button of article.querySelectorAll(
                'button[data-testid$="-follow"], ' +
                'button[data-slot="xds-button"][aria-label]'
            )) {
                if (
                    button.matches('[data-slot="xds-button"]') &&
                    !/(?:follow|フォロー|팔로우|关注|關注)/i.test(
                        button.getAttribute('aria-label') || ''
                    )
                ) {
                    continue;
                }
                rememberAndHide(
                    button.parentElement || button,
                    mobileStatusFollowHidden
                );
            }
            break;
        }
    }

    const premiumPromptAttempts=new WeakMap();
    function dismissPremiumPlanPrompt() {
        if(!isEnabled(settings.hideExtras))return;
        for(const dialog of document.querySelectorAll('[role="dialog"].x-commerce-modal')) {
            if(!dialog.querySelector('.x-commerce-plan-picker')||!dialog.querySelector('button[data-sku-id]'))continue;
            if(dialog.querySelector('input[autocomplete^="cc-"],iframe[src*="checkout"],iframe[src*="stripe"]'))continue;
            const close=dialog.querySelector('[data-slot="xds-modal-header"] svg[data-icon^="icon-close"]')?.closest('button')||dialog.querySelector('button[aria-label="Close"],button[aria-label="閉じる"],button[aria-label="닫기"],button[aria-label="关闭"],button[aria-label="關閉"]');
            if(!close)continue;
            const previous=premiumPromptAttempts.get(dialog)||{count:0,at:0};
            if(previous.count>=3||previous.count&&Date.now()-previous.at<1000)continue;
            premiumPromptAttempts.set(dialog,{count:previous.count+1,at:Date.now()});close.click();
        }
    }

    function applyMiscVisibility() {
        refreshEarlyCleanupFlags();
        dismissPremiumPlanPrompt();
        document.documentElement.classList.toggle(
            'x-custom-hide-extras',
            isEnabled(settings.hideExtras)
        );
        applyMobileStatusFollowVisibility();

        if (!isEnabled(settings.hideExtras)) {
            restoreHidden(extraHidden);
            return;
        }

        for (const element of Array.from(extraHidden.keys())) {
            if (!element.isConnected) extraHidden.delete(element);
        }

        for (const article of document.querySelectorAll('article')) {
            hideGrokButton(article);
        }

        if (isEnabled(settings.hideVerifiedBadge)) {
            for (const badge of document.querySelectorAll(
                'svg[data-testid="icon-verified"]'
            )) {
                rememberAndHide(badge, extraHidden);
            }
        }

        for (const link of document.querySelectorAll(
            'a[href="/i/premium_sign_up"], ' +
            'a[href^="/i/premium_sign_up?"]'
        )) {
            const upgradeNotice=link.closest('[role="status"]');
            if(upgradeNotice?.querySelector('p')&&upgradeNotice.querySelector('use[href="#icon-verified-premium-color"],svg[data-icon="icon-verified-premium-color"]')){
                rememberAndHide(upgradeNotice,extraHidden);continue;
            }
            const premiumAside = link.closest(
                'aside[role="complementary"], aside'
            );
            if (premiumAside) {
                rememberAndHide(
                    document.documentElement.classList.contains(
                        'x-new-ui-compat'
                    )
                        ? premiumAside
                        : (premiumAside.parentElement || premiumAside),
                    extraHidden
                );
                continue;
            }

            const premiumPrompt = link.closest(
                'div.r-1xpp3t0'
            );

            if (premiumPrompt) {
                rememberAndHide(
                    premiumPrompt,
                    extraHidden
                );
                continue;
            }

            const mobilePremiumPrompt = link.parentElement;
            const mobilePromptDivs = mobilePremiumPrompt
                ? Array.from(mobilePremiumPrompt.children).filter(
                    function (child) {
                        return child.tagName === 'DIV';
                    }
                )
                : [];
            if (
                mobilePremiumPrompt &&
                mobilePremiumPrompt.lastElementChild === link &&
                mobilePromptDivs.length >= 2 &&
                mobilePremiumPrompt.querySelector(
                    'svg[viewBox="0 0 22 22"]'
                )
            ) {
                rememberAndHide(mobilePremiumPrompt, extraHidden);
                continue;
            }

            let target = link;
            for (let i = 0; i < 3 && target.parentElement; i++) {
                const parent = target.parentElement;
                const rect = parent.getBoundingClientRect();
                if (rect.width > 0 && rect.width < 300 &&
                    rect.height > 0 && rect.height < 100) {
                    target = parent;
                } else break;
            }
            rememberAndHide(target, extraHidden);
        }

        for (const link of document.querySelectorAll(
            'a[href="/i/account_analytics"]'
        )) {
            const analyticsPrompt = link.closest(
                'div.r-1q9bdsx'
            );

            if (
                analyticsPrompt &&
                analyticsPrompt.querySelector(
                    'button[role="button"]'
                )
            ) {
                rememberAndHide(
                    analyticsPrompt.parentElement ||
                        analyticsPrompt,
                    extraHidden
                );
            }
        }

        const dmConversationList = document.querySelector(
            '#x-chat-conversation-list[data-testid="dm-conversation-scroller"]'
        );
        if (dmConversationList) {
            const suggestionSelector =
                '[data-testid^="dm-cold-inbox-suggestion-"]';
            const suggestionRows = Array.from(
                dmConversationList.querySelectorAll(suggestionSelector)
            ).map(function (suggestion) {
                return suggestion.closest('li') || suggestion;
            });

            for (const row of suggestionRows) {
                rememberAndHide(row, extraHidden);
            }

            for (const row of suggestionRows) {
                const headingRow = row.previousElementSibling;
                if (headingRow && headingRow.querySelector('h2')) {
                    rememberAndHide(headingRow, extraHidden);
                }
            }

            for (const headingRow of dmConversationList.querySelectorAll(
                'li'
            )) {
                if (!headingRow.querySelector('h2')) continue;
                const nextRow = headingRow.nextElementSibling;
                if (nextRow && nextRow.querySelector(suggestionSelector)) {
                    rememberAndHide(headingRow, extraHidden);
                }
            }
        }

        if (!isProfilePage()) return;

        const cells = Array.from(document.querySelectorAll(
            '[data-testid="cellInnerDiv"]'));
        for (let i = 0; i < cells.length; i++) {
            if (!cells[i].querySelector('a[href^="/i/connect_people?user_id="]')) continue;
            let first = i;
            let users = 0;
            for (let j = i - 1; j >= 0; j--) {
                if (cells[j].querySelector('[data-testid="UserCell"]')) {
                    first = j;
                    users++;
                } else break;
            }
            if (users < 2) continue;
            let start = first;
            if (first > 0 && cells[first - 1].querySelector('h2')) start = first - 1;
            for (let j = start; j <= i; j++) rememberAndHide(cells[j], extraHidden);
            const next = cells[i + 1];
            if (next && !next.querySelector(
                '[data-testid="UserCell"], article[data-testid="tweet"], a[href*="/status/"]')) {
                rememberAndHide(next, extraHidden);
            }
        }

        for (const aside of document.querySelectorAll('aside[role="complementary"]')) {
            const heading = aside.querySelector('h2[role="heading"]');
            const list = aside.querySelector('ul[role="list"]');
            if (heading && list && heading.querySelector('button[role="button"]') &&
                list.querySelectorAll('[data-testid="UserCell"]').length >= 2) {
                rememberAndHide(aside, extraHidden);
            }
        }

        for (const separator of document.querySelectorAll(
            'main [data-testid="primaryColumn"] div.r-1adg3ll.r-1ny4l3l > ' +
            'div.r-l00any.r-109y4c4.r-gu4em3')) {
            rememberAndHide(separator.parentElement, extraHidden);
        }
    }

    function shouldHideProfileFollowerCount(owner, viewer) {
        if (isEnabled(settings.showOwnFollowerCountOnly)) {
            return !viewer || String(owner).toLowerCase() !== String(viewer).toLowerCase() ||
                isEnabled(settings.hideOwnFollowerCount);
        }
        return isEnabled(settings.hideFollowerCount);
    }

    function getProfileFollowerControls(primary, owner, hoverCard = false) {
        const controls = new Set();
        const label = '(?:followers?|フォロワー|팔로워|粉丝|粉絲|追蹤者)';
        const number = '[0-9０-９\\s.,，．\\u00a0\\u202fKkMmBb万萬億亿千人名명]+';
        const pattern = new RegExp('^(?:' + number + '(?:の)?\\s*' + label + '|' + label + '\\s*' + number + ')$', 'i');
        for (const control of primary.querySelectorAll('a[href], button, [role="button"]')) {
            const excluded = control.closest('article, .x-extras-settings-popup');
            if (excluded && (!hoverCard || primary.contains(excluded))) continue;
            if (!hoverCard && control.closest('[data-testid="UserCell"], [role="dialog"], [role="tooltip"], [data-testid="HoverCard"], [data-testid="hoverCard"]')) continue;
            const href = control.getAttribute('href');
            if (href) {
                try {
                    const match = new URL(href, location.href).pathname.match(/^\/([A-Za-z0-9_]{1,15})\/(?:verified_followers|followers)\/?$/);
                    if (match && match[1].toLowerCase() === owner.toLowerCase()) { controls.add(control); continue; }
                } catch (_) {}
            }
            const text = String(control.textContent || '').replace(/[\u200e\u200f\u202a-\u202e\u2066-\u2069]/g, '').trim();
            const aria = String(control.getAttribute('aria-label') || '').trim();
            if (pattern.test(text) || pattern.test(aria)) controls.add(control);
        }
        return controls;
    }

    function getProfileFollowerNumberTargets(control) {
        const pattern = /^[0-9０-９\s.,，．\u00a0\u202fKkMmBb万萬億亿千人名명]+$/;
        const matches = Array.from(control.querySelectorAll('span, strong, b, div')).filter(node => {
            const text = String(node.textContent || '').trim();
            return /[0-9０-９]/.test(text) && pattern.test(text);
        });
        return matches.length ? matches : [control.firstElementChild || control];
    }

    function getFollowerControlOwner(control) {
        try {
            const href = control.getAttribute('href');
            if (!href) return '';
            return new URL(href, location.href).pathname.match(/^\/([A-Za-z0-9_]{1,15})\/(?:verified_followers|followers|following)\/?$/)?.[1] || '';
        } catch (_) { return ''; }
    }

    function getHoverProfileOwner(card) {
        const owners = new Set();
        for (const link of card.querySelectorAll('a[href]')) {
            const owner = getFollowerControlOwner(link);
            if (owner) owners.add(owner.toLowerCase());
        }
        if (owners.size === 1) return [...owners][0];
        if (owners.size > 1) return '';
        const avatar = card.querySelector('[data-testid^="UserAvatar-Container-"]');
        const name = avatar?.getAttribute('data-testid')?.replace(/^UserAvatar-Container-/, '') || '';
        return /^[A-Za-z0-9_]{1,15}$/.test(name) ? name : '';
    }

    function addHiddenFollowerControl(desired, control) {
        if (isEnabled(settings.hideFollowerLink)) desired.add(control);
        else for (const number of getProfileFollowerNumberTargets(control)) desired.add(number);
    }

    function applyFollowerVisibility() {
        const desired = new Set();
        const viewer = isEnabled(settings.showOwnFollowerCountOnly) ? detectMobileLoginUsername() : '';
        const match = isProfilePage() && location.pathname.match(/^\/([A-Za-z0-9_]{1,15})(?:\/|$)/);
        if (match && shouldHideProfileFollowerCount(match[1], viewer)) {
            const primary = document.querySelector('[data-testid="primaryColumn"]') || document.querySelector('main');
            if (primary) for (const control of getProfileFollowerControls(primary, match[1])) addHiddenFollowerControl(desired, control);
        }
        for (const control of document.querySelectorAll('a[href*="/followers"], a[href*="/verified_followers"]')) {
            if (control.closest('.x-extras-settings-popup, .x-extras-exception-popup')) continue;
            if (control.closest('article') && !control.closest('[data-testid="HoverCard"], [data-testid="hoverCard"]')) continue;
            const owner = getFollowerControlOwner(control);
            if (owner && /[0-9０-９]/.test(control.textContent || '') && shouldHideProfileFollowerCount(owner, viewer)) addHiddenFollowerControl(desired, control);
        }
        for (const card of document.querySelectorAll('[data-testid="HoverCard"], [data-testid="hoverCard"], [role="dialog"], [role="tooltip"]')) {
            const owner = getHoverProfileOwner(card);
            if (!owner || !shouldHideProfileFollowerCount(owner, viewer)) continue;
            for (const control of getProfileFollowerControls(card, owner, true)) addHiddenFollowerControl(desired, control);
        }
        for (const [element, previous] of followerHidden) {
            if (desired.has(element)) continue;
            if (previous.value) element.style.setProperty('display', previous.value, previous.priority);
            else element.style.removeProperty('display');
            followerHidden.delete(element);
        }
        for (const element of desired) rememberAndHide(element, followerHidden);
    }

    function restoreLikeMetricTexts() {
        for (const [span, originalText] of originalLikeMetricTexts) {
            if (span.isConnected) span.textContent = originalText;
        }
        originalLikeMetricTexts.clear();
    }

    function applyFullLikeCounts() {
        if (!isEnabled(settings.showFullLikeCounts)) {
            restoreLikeMetricTexts();
            return;
        }

        for (const card of document.querySelectorAll('div[aria-label]')) {
            const heartPath = Array.from(card.querySelectorAll('svg path')).find(
                path => (path.getAttribute('d') || '').startsWith('M16.697 5.5c-1.222')
            );
            if (!heartPath) continue;

            const label = card.getAttribute('aria-label') || '';
            const numberMatch = label.match(/[0-9][0-9,\.\s\u00a0]*/);
            if (!numberMatch) continue;

            const digits = numberMatch[0].replace(/\D/g, '');
            if (!digits) continue;

            const visibleArea = card.querySelector(':scope > div[aria-hidden="true"]');
            if (!visibleArea) continue;
            const spans = visibleArea.querySelectorAll('span');
            const valueSpan = spans[spans.length - 1];
            if (!valueSpan || fullMetricTexts.has(valueSpan)) continue;

            if (!originalLikeMetricTexts.has(valueSpan)) {
                originalLikeMetricTexts.set(valueSpan, valueSpan.textContent);
            }
            valueSpan.textContent = digits.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
        }

        for (const span of Array.from(originalLikeMetricTexts.keys())) {
            if (!span.isConnected) originalLikeMetricTexts.delete(span);
        }
    }

    function restorePostLikeTexts() {
        for (const [span, state] of originalPostLikeTexts) {
            if (span.isConnected) span.textContent = state.original;
        }
        originalPostLikeTexts.clear();
    }

    function formatPostLikeCount(count, originalText) {
        if (count < 1000) return originalText;

        if (count < 10000) {
            return String(count).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
        }

        if (/[万萬\uB9CC]/.test(originalText)) {
            return (Math.floor(count / 100) / 100).toFixed(2) +
                originalText.match(/[万萬\uB9CC]/)[0];
        }

        if (/k/i.test(originalText)) {
            return (Math.floor(count / 100) / 10).toFixed(1) +
                originalText.match(/k/i)[0];
        }

        if (/m/i.test(originalText)) {
            return (Math.floor(count / 100) / 10000).toFixed(4) +
                originalText.match(/m/i)[0];
        }

        return originalText;
    }

    function applyDetailedPostLikeCounts() {
        if (!isEnabled(settings.showFullLikeCounts)) {
            restorePostLikeTexts();
            return;
        }

        for (const button of document.querySelectorAll(
            'button[data-testid="like"][aria-label], ' +
            'button[data-testid="unlike"][aria-label], ' +
            'button[data-testid="retweet"][aria-label], ' +
            'button[data-testid="unretweet"][aria-label]'
        )) {
            const label = button.getAttribute('aria-label') || '';
            const numberMatch = label.match(/[0-9][0-9,\.\s\u00a0]*/);
            if (!numberMatch) continue;

            const digits = numberMatch[0].replace(/\D/g, '');
            const count = Number(digits);
            if (!Number.isFinite(count)) continue;

            const transition = button.querySelector(
                '[data-testid="app-text-transition-container"]'
            );
            if (!transition) continue;
            const spans = transition.querySelectorAll('span');
            const valueSpan = spans[spans.length - 1];
            if (!valueSpan || fullMetricTexts.has(valueSpan)) continue;

            if (count < 1000) {
                const previous = originalPostLikeTexts.get(valueSpan);
                if (previous && valueSpan.textContent === previous.rendered) {
                    valueSpan.textContent = previous.original;
                }
                originalPostLikeTexts.delete(valueSpan);
                continue;
            }

            let state = originalPostLikeTexts.get(valueSpan);
            if (!state) {
                state = { original: valueSpan.textContent, rendered: '' };
                originalPostLikeTexts.set(valueSpan, state);
            } else if (valueSpan.textContent !== state.rendered) {
                state.original = valueSpan.textContent;
            }

            const rendered = formatPostLikeCount(count, state.original);
            state.rendered = rendered;
            valueSpan.textContent = rendered;
        }

        for (const span of Array.from(originalPostLikeTexts.keys())) {
            if (!span.isConnected) originalPostLikeTexts.delete(span);
        }
    }

    function removeViewerPostButtons() {
        for (const wrapper of document.querySelectorAll(
            '.x-viewer-post-button-wrapper'
        )) {
            wrapper.remove();
        }
        restoreHidden(viewerReplyHidden);
    }

    function getMediaViewerContext() {
        const native=nativeViewerContext();if (native?.groups.length) return native;
        const mediaMatch = location.pathname.match(
            /^\/([^/]+)\/status\/(\d+)\/(?:photo|video)\/\d+\/?$/
        );
        if (!mediaMatch) return null;

        const groups = Array.from(document.querySelectorAll('[role="group"]'))
            .filter(function (group) {
                if (group.closest('article')) return false;
                const reactionButton = group.querySelector(
                    'button[data-testid="retweet"], ' +
                    'button[data-testid="unretweet"], ' +
                    'button[data-testid="like"], ' +
                    'button[data-testid="unlike"]'
                );
                const reactionCell = reactionButton?.parentElement;
                const rect = group.getBoundingClientRect();
                const style = getComputedStyle(group);

                return Boolean(
                    reactionCell &&
                    reactionCell.parentElement === group &&
                    rect.width > 0 &&
                    rect.height > 0 &&
                    style.display !== 'none' &&
                    style.visibility !== 'hidden'
                );
            });

        return {
            username: mediaMatch[1],
            statusId: mediaMatch[2],
            postPath: '/' + mediaMatch[1] + '/status/' + mediaMatch[2],
            groups
        };
    }

    function ensureViewerPostButton() {
        if (refreshNativeViewerStatusButton()) return;
        const viewer = getMediaViewerContext();

        if (!isEnabled(settings.showViewerPostButton) || !viewer) {
            removeViewerPostButtons();
            return;
        }

        const actionText = getSettingsText().viewerPostAction;
        let foundViewerToolbar = false;
        const viewerGroups = new Set(viewer.groups);

        for (const wrapper of document.querySelectorAll(
            '.x-viewer-post-button-wrapper'
        )) {
            if (!viewerGroups.has(wrapper.parentElement)) {
                wrapper.remove();
            }
        }

        restoreHidden(viewerReplyHidden);

        for (const group of viewer.groups) {
            foundViewerToolbar = true;
            const replyButton = group.querySelector(
                'button[data-testid="reply"]'
            );
            const replyCell = replyButton && replyButton.parentElement;
            if (replyCell && group.contains(replyCell)) {
                rememberAndHide(replyCell, viewerReplyHidden);
            }

            let wrapper = group.querySelector(
                ':scope > .x-viewer-post-button-wrapper'
            );
            if (wrapper && wrapper.tagName !== 'SPAN') {
                wrapper.remove();
                wrapper = null;
            }
            if (!wrapper) {

        // ============================================================

                wrapper = document.createElement('span');
                wrapper.className = 'x-viewer-post-button-wrapper';
                wrapper.style.cssText = `
                    flex: 1 1 0;
                    min-width: 34px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    box-sizing: border-box;
                `;
                wrapper.appendChild(createViewerPostButton(
                    actionText,
                    function () {
                        navigateWithXRouter(viewer.postPath, true);
                    }
                ));
            }

        // ============================================================

            const firstVisibleReaction = group.querySelector(
                'button[data-testid="retweet"], ' +
                'button[data-testid="unretweet"], ' +
                'button[data-testid="like"], ' +
                'button[data-testid="unlike"]'
            );
            const firstVisibleCell = firstVisibleReaction &&
                firstVisibleReaction.parentElement;
            if (firstVisibleCell && firstVisibleCell.parentElement === group) {
                if (wrapper.nextElementSibling !== firstVisibleCell) {
                    group.insertBefore(wrapper, firstVisibleCell);
                }
            }
        }

        if (!foundViewerToolbar) {
            for (const element of Array.from(viewerReplyHidden.keys())) {
                if (!element.isConnected) viewerReplyHidden.delete(element);
            }
        }
    }

    function restoreReactionCount(element) {
        const previous = reactionCountHidden.get(element);
        if (!previous) return;
        if (previous.value) {
            element.style.setProperty(
                'display', previous.value, previous.priority
            );
        } else {
            element.style.removeProperty('display');
        }
        reactionCountHidden.delete(element);
    }

    function canShowReactionCounts(username, loggedInUsername) {
        const normalized = String(username || '').toLowerCase();
        if (!isEnabled(settings.hideReactionCounts)) return true;
        if (loggedInUsername && isEnabled(settings.showOwnReactionCountsOnly) &&
            normalized === loggedInUsername.toLowerCase()) {
            return true;
        }
        return settings.reactionCountExceptions.some(function (item) {
            return item.enabled && item.username === normalized;
        });
    }

    function applyOwnReactionCountVisibility() {
        if (!isEnabled(settings.hideReactionCounts)) {
            restoreHidden(reactionCountHidden);
            return;
        }

        for (const element of Array.from(reactionCountHidden.keys())) {
            if (!element.isConnected) reactionCountHidden.delete(element);
        }

        const loggedInUsername = detectMobileLoginUsername();
        const countSelector = [
            'button[data-testid="reply"]',
            'button[data-testid="retweet"]',
            'button[data-testid="unretweet"]',
            'button[data-testid="like"]',
            'button[data-testid="unlike"]'
        ].map(selector => selector + ' :is(' +
            '[data-testid="app-text-transition-container"], .x-quote-count-after-retweet)'
        ).join(',');
        function applyVisibility(container, username) {
            const show = canShowReactionCounts(username, loggedInUsername);
            for (const count of container.querySelectorAll(countSelector)) {
                if (container.matches('article') && count.closest('article') !== container) continue;
                if (show) restoreReactionCount(count);
                else rememberAndHide(count, reactionCountHidden);
            }
        }

        for (const article of document.querySelectorAll('article')) {
            const postInfo = getPostInfo(article);
            if (postInfo) applyVisibility(article, postInfo.username);
        }

        const viewer = getMediaViewerContext();
        if (viewer) {
            for (const group of viewer.groups) applyVisibility(group, viewer.username);
        }
    }

    function removeReactionCountDisplays() {
        for (const element of document.querySelectorAll(
            '.x-reaction-tab-count, .x-quote-count-after-retweet'
        )) {
            element.remove();
        }
        for (const element of document.querySelectorAll(
            '.x-quote-count-host'
        )) {
            element.classList.remove('x-quote-count-host');
            element.classList.remove('x-quote-count-stacked');
        }
    }

    function formatReactionCount(count) {
        return Number(count).toLocaleString();
    }

    function updateQuoteCountForButton(
        button,
        statusId,
        quoteCount,
        repostCount
    ) {
        if (!button) return false;

        const transition = button.querySelector(
            '[data-testid="app-text-transition-container"]'
        );
        const existing = button.querySelector(
            '.x-quote-count-after-retweet'
        );
        const countHost = transition?.parentElement ||
            existing?.parentElement;

        if (
            !transition ||
            typeof quoteCount !== 'number' ||
            quoteCount <= 0
        ) {
            existing?.remove();
            countHost?.classList.remove('x-quote-count-host');
            countHost?.classList.remove('x-quote-count-stacked');
            return false;
        }

        countHost.classList.add('x-quote-count-host');
        const displayedReposts = fullMetricInteger(transition.textContent);
        const totalReposts = repostCount ??
            fullMetricInteger(button.getAttribute('aria-label')) ??
            displayedReposts;
        const stacked = (isMobileMode() && totalReposts >= 10000) || Boolean(
            button.closest('#cpftFocusedTweetActionBar') &&
            /\/status\/\d+\/(?:photo|video)\/\d+\/?$/.test(
                location.pathname
            )
        );
        countHost.classList.toggle('x-quote-count-stacked', stacked);

        let quoteLabel = existing;

        if (!quoteLabel) {
            quoteLabel = document.createElement('span');
            quoteLabel.className = 'x-quote-count-after-retweet';
            quoteLabel.style.cssText =
                'margin-left:4px;display:inline-block;' +
                'flex:0 0 auto;color:inherit;white-space:nowrap';
            transition.insertAdjacentElement(
                'afterend',
                quoteLabel
            );
        }

        quoteLabel.dataset.statusId = statusId;

        const valueSpans = transition.querySelectorAll('span');
        const valueSpan = valueSpans[valueSpans.length - 1] ||
            transition;
        const valueStyle = getComputedStyle(valueSpan);
        quoteLabel.style.fontFamily = valueStyle.fontFamily;
        quoteLabel.style.fontSize = stacked ? '11px' : valueStyle.fontSize;
        quoteLabel.style.fontWeight = valueStyle.fontWeight;
        quoteLabel.style.lineHeight = valueStyle.lineHeight;
        quoteLabel.style.marginLeft = stacked ? '0' : '4px';

        const nextText =
            '(\u200aQ\u2009' +
            formatReactionCount(quoteCount) +
            '\u200a)';
        if (quoteLabel.textContent !== nextText) {
            quoteLabel.textContent = nextText;
        }

        return true;
    }

    function refreshReactionCountDisplays() {
        if (!isEnabled(settings.showReactionCounts)) {
            removeReactionCountDisplays();
            return;
        }

        const match = location.pathname.match(
            /^\/([^/]+)\/status\/(\d+)(?:\/(?:quotes|retweets|likes)|\/(?:photo|video)\/\d+)?\/?$/
        );

        if (!match) {
            removeReactionCountDisplays();
            return;
        }

        const loggedInUsername = detectMobileLoginUsername();
        if (
            !canShowReactionCounts(match[1], loggedInUsername)
        ) {
            removeReactionCountDisplays();
            return;
        }

        const statusId = match[2];

        for (const element of document.querySelectorAll(
            '.x-reaction-tab-count, .x-quote-count-after-retweet'
        )) {
            if (element.dataset.statusId !== statusId) {
                if (element.classList.contains(
                    'x-quote-count-after-retweet'
                )) {
                    element.parentElement?.classList.remove(
                        'x-quote-count-host'
                    );
                    element.parentElement?.classList.remove(
                        'x-quote-count-stacked'
                    );
                }
                element.remove();
            }
        }

        const viewer = getMediaViewerContext();
        let counts = reactionCountsByStatusId.get(statusId) ||
            readReactionCountsFromSession(statusId);
        if (counts && !reactionCountsByStatusId.has(statusId)) {
            reactionCountsByStatusId.set(statusId, counts);
        }

        if (!counts && viewer && viewer.statusId === statusId) {
            for (const group of viewer.groups) {
                counts = findReactionCountsNearElement(group, statusId);
                if (counts) break;
            }

            if (!counts) {
                for (const article of document.querySelectorAll(
                    'article[data-testid="tweet"]'
                )) {
                    const postInfo = getPostInfo(article);
                    if (!postInfo || postInfo.statusId !== statusId) continue;

                    const quoteCount = getQuoteCount(article, statusId);
                    if (typeof quoteCount === 'number') {
                        counts = {
                            quotes: quoteCount,
                            checkedAt: Date.now()
                        };
                        reactionCountsByStatusId.set(statusId, counts);
                    }
                    break;
                }
            }
        }

        if (!counts) counts = findReactionCountsOnPage(statusId);

        if (!counts) return;
        writeReactionCountsToSession(statusId, counts);

        const tabCounts = {
            quotes: counts.quotes,
            retweets: counts.reposts,
            likes: counts.likes
        };

        for (const [tab, count] of Object.entries(tabCounts)) {
            const anchor = document.querySelector(
                `a[href*="/status/${statusId}/${tab}"][role="tab"]`
            );

            if (!anchor || typeof count !== 'number') continue;

            const labels = Array.from(
                anchor.querySelectorAll('span')
            );
            const label = labels.find(function (span) {
                return !span.classList.contains(
                    'x-reaction-tab-count'
                ) && !span.closest('[aria-hidden="true"], .invisible') && !span.querySelector('span') &&
                    span.textContent.trim();
            });

            if (!label || !label.parentElement) continue;

            let countLabel = anchor.querySelector(
                '.x-reaction-tab-count'
            );

            if (!countLabel) {
                countLabel = document.createElement('span');
                countLabel.className = 'x-reaction-tab-count';
                countLabel.style.cssText =
                    'margin-left:.25em;font:inherit;color:inherit;' +
                    'white-space:nowrap';
                label.insertAdjacentElement('afterend', countLabel);
            }

            countLabel.dataset.statusId = statusId;

            const followerContext = getReactionListContext();
            const followersOnly = followerContext &&
                reactionFollowerFilterStatusId ===
                    followerContext.statusId &&
                tab === followerContext.type;
            const nextText = followersOnly
                ? ': ' + formatReactionCount(
                    countLoadedReactionFollowers()
                ) + ' (' + formatReactionCount(count) + ')'
                : ': ' + formatReactionCount(count);
            if (countLabel.textContent !== nextText) {
                countLabel.textContent = nextText;
            }
        }

        for (const article of document.querySelectorAll(
            'article[data-testid="tweet"]'
        )) {
            const postInfo = getPostInfo(article);
            if (!postInfo || postInfo.statusId !== statusId) continue;

            const button = article.querySelector(
                'button[data-testid="retweet"], ' +
                'button[data-testid="unretweet"]'
            );

            updateQuoteCountForButton(
                button,
                statusId,
                counts.quotes,
                counts.reposts
            );
            break;
        }

        if (viewer && viewer.statusId === statusId) {
            for (const group of viewer.groups) {
                const button = group.querySelector(
                    'button[data-testid="retweet"], ' +
                    'button[data-testid="unretweet"]'
                );

                updateQuoteCountForButton(
                    button,
                    statusId,
                    counts.quotes,
                    counts.reposts
                );
            }
        }
    }

    function getSettingsText() {
        const texts = {
            J: {
                hideExtras: '雑多な要素を非表示',
                hideVerifiedBadge: '└ 認証バッジを非表示',
                showAnalytics: '分析表示 ボタン（自分のみ）',
                showLikes: 'いいね一覧 ボタン（自分のみ）',
                showQuotes: '引用・リポスト一覧 ボタン',
                showReactionCounts: '└ タブ・リポストに反応数を表示',
                showViewerPostButton: 'メディアビューアー閉じる ボタン',
                viewerPostAction: 'メディアビューアーを閉じる',
                enableMediaThumbnailShortcut: 'メディアタブ用 ショートカット',
                mediaThumbnailShortcutNote: '【D+サムネをクリック】：詳細ページを表示',
                hideReactionCounts: 'ポストの反応数を非表示',
                showOwnReactionCountsOnly: '└ 自分のポストのみ反応数を表示',
                reactionCountExceptions: '└ 非表示の対象外アカウント',
                register: '登録',
                exceptionTitle: '対象外アカウント',
                accountId: 'アカウントID',
                showFullLikeCounts: 'リツイート・いいね数を全桁表示',
                hideOtherPostReplies: '他の人のポストへの返信を非表示',
                hiddenRepliesNote: '返信を非表示中 - Custom Extras',
                hideFollowerCount: 'フォロワー数を非表示',
                showOwnFollowerCountOnly: '└ 自分のフォロワー数だけ表示',
                hideFollowerLink: '└ 一覧リンクも非表示',
                language: '表示言語',
                color: 'カラー',
                cancel: 'キャンセル',
                save: '保存'
            },
            E: {
                hideExtras: 'Hide miscellaneous elements',
                hideVerifiedBadge: '└ Hide verification badges',
                showAnalytics: 'Analytics button (own posts)',
                showLikes: 'Likes list button (own posts)',
                showQuotes: 'Quotes・Reposts list button',
                showReactionCounts: '└ Show counts in tabs/repost area',
                showViewerPostButton: 'Close media viewer button',
                viewerPostAction: 'Close media viewer',
                enableMediaThumbnailShortcut: 'Shortcut for the Media tab',
                mediaThumbnailShortcutNote: '【D+thumbnail click】: Open post details',
                hideReactionCounts: 'Hide post reaction counts',
                showOwnReactionCountsOnly: '└ Show own-post reaction counts',
                reactionCountExceptions: '└ Account exceptions',
                register: 'Add',
                exceptionTitle: 'Accounts with counts',
                accountId: 'Account ID',
                showFullLikeCounts: 'Show full repost and like counts',
                hideOtherPostReplies: 'Hide replies to other people’s posts',
                hiddenRepliesNote: 'Replies are hidden - Custom Extras',
                hideFollowerCount: 'Hide follower count',
                showOwnFollowerCountOnly: '└ Show only my follower count',
                hideFollowerLink: '└ Hide follower list link too',
                language: 'Language',
                color: 'Color',
                cancel: 'Cancel',
                save: 'Save'
            },
            K: {
                hideExtras: '잡다 요소 비표시',
                hideVerifiedBadge: '└ 인증 배지 비표시',
                showAnalytics: '통계 표시 버튼 (본인만)',
                showLikes: '좋아요 목록 버튼 (본인만)',
                showQuotes: '인용・리트윗 목록 버튼',
                showReactionCounts: '└ 탭・리트윗에 반응 수치 표시',
                showViewerPostButton: '미디어 뷰어 닫기 버튼',
                viewerPostAction: '미디어 뷰어 닫기',
                enableMediaThumbnailShortcut: '미디어탭용 단축키 활성화',
                mediaThumbnailShortcutNote: '【D+섬네일 클릭】：상세 페이지 표시',
                hideReactionCounts: '게시물 반응 수 숨기기',
                showOwnReactionCountsOnly: '└ 본인 글에만 반응 수치 표시',
                reactionCountExceptions: '└ 비표시 예외 계정',
                register: '등록',
                exceptionTitle: '예외 계정 등록',
                accountId: '계정 ID',
                showFullLikeCounts: '리트윗·좋아요 전체 수치 표시',
                hideOtherPostReplies: '다른 사람 게시물에 달린 답글 숨기기',
                hiddenRepliesNote: '답글 비표시 중 - Custom Extras',
                hideFollowerCount: '팔로워 숫자 비표시',
                showOwnFollowerCountOnly: '└ 내 팔로워 수만 표시',
                hideFollowerLink: '└ 목록 링크도 비표시',
                language: '표시 언어',
                color: '컬러',
                cancel: '취소',
                save: '저장'
            },
            SC: {
                hideExtras: '隐藏杂项',
                hideVerifiedBadge: '└ 隐藏认证徽章',
                showAnalytics: '数据分析按钮（仅自己）',
                showLikes: '点赞列表按钮（仅自己）',
                showQuotes: '引用・转发列表按钮',
                showReactionCounts: '└ 在标签页和转发栏显示互动数',
                showViewerPostButton: '关闭媒体查看器按钮',
                viewerPostAction: '关闭媒体查看器',
                enableMediaThumbnailShortcut: '媒体标签页内快捷操作',
                mediaThumbnailShortcutNote: '【D＋点击缩略图】：打开帖子详情',
                hideReactionCounts: '隐藏帖子互动数',
                showOwnReactionCountsOnly: '└ 仅在自己的帖子显示互动数',
                reactionCountExceptions: '└ 不隐藏的例外账号',
                register: '添加',
                exceptionTitle: '例外账号',
                accountId: '账号 ID',
                showFullLikeCounts: '显示完整转发和点赞数',
                hideOtherPostReplies: '隐藏他人帖子下的回复',
                hiddenRepliesNote: '回复已隐藏 - Custom Extras',
                hideFollowerCount: '隐藏粉丝数',
                showOwnFollowerCountOnly: '└ 仅显示自己的粉丝数',
                hideFollowerLink: '└ 同时隐藏列表链接',
                language: '显示语言',
                color: '颜色',
                cancel: '取消',
                save: '保存'
            },
            TC: {
                hideExtras: '隱藏雜項',
                hideVerifiedBadge: '└ 隱藏認證徽章',
                showAnalytics: '數據分析按鈕（僅自己）',
                showLikes: '按讚列表按鈕（僅自己）',
                showQuotes: '引用・轉發列表按鈕',
                showReactionCounts: '└ 在分頁和轉發欄顯示互動數',
                showViewerPostButton: '關閉媒體檢視器按鈕',
                viewerPostAction: '關閉媒體檢視器',
                enableMediaThumbnailShortcut: '媒體分頁內快速操作',
                mediaThumbnailShortcutNote: '【D＋點擊縮圖】：開啟貼文詳情',
                hideReactionCounts: '隱藏貼文互動數',
                showOwnReactionCountsOnly: '└ 僅在自己的貼文顯示互動數',
                reactionCountExceptions: '└ 不隱藏的例外帳號',
                register: '新增',
                exceptionTitle: '例外帳號',
                accountId: '帳號 ID',
                showFullLikeCounts: '顯示完整轉發和按讚數',
                hideOtherPostReplies: '隱藏他人貼文下的回覆',
                hiddenRepliesNote: '回覆已隱藏 - Custom Extras',
                hideFollowerCount: '隱藏追蹤者人數',
                showOwnFollowerCountOnly: '└ 僅顯示自己的追蹤者人數',
                hideFollowerLink: '└ 同時隱藏列表連結',
                language: '顯示語言',
                color: '顏色',
                cancel: '取消',
                save: '儲存'
            }
        };

        return texts[settings.language] || texts.J;
    }

    let settingsPreview = null;

    function closeSettingsPopup(commit = false) {
        const popup = document.querySelector('.x-extras-settings-popup');
        if (popup) popup.remove();
        const exceptionPopup = document.querySelector(
            '.x-extras-exception-popup'
        );
        if (exceptionPopup) exceptionPopup.remove();
        if (!commit && settingsPreview) {
            Object.assign(settings, settingsPreview);
            scanArticles();
        }
        settingsPreview = null;
    }

    function positionSettingsPopup(popup, button) {
        const width = 270;
        const mobilePopupMode = isMobileMode();
        const fixedTop = mobilePopupMode ? 28 : 10;
        let preferredTop = 10;
        let right = 10;
        let buttonRect = null;

        if (button) {
            buttonRect = button.getBoundingClientRect();
            preferredTop = buttonRect.top;
            right = Math.max(
                0,
                document.documentElement.clientWidth -
                buttonRect.right
            );
        }

        popup.style.width = `${width}px`;
        if (mobilePopupMode) {
            popup.style.maxWidth = 'calc(100vw - 20px)';
        }

        const popupRect = popup.getBoundingClientRect();

        if (buttonRect && !mobilePopupMode) {
            let left =
                buttonRect.right - popupRect.width;

            const wrapper = button.closest(
                '.x-custom-extras-settings-wrapper'
            );
            const profileHeader =
                wrapper && wrapper.parentElement;

            if (profileHeader) {
                const headerRect =
                    profileHeader.getBoundingClientRect();

                left = Math.max(
                    headerRect.left,
                    Math.min(
                        left,
                        headerRect.right - popupRect.width
                    )
                );
            }

            popup.style.left =
                `${Math.round(left)}px`;
            popup.style.right = 'auto';
        }

        const hasEnoughVerticalSpace =
            preferredTop + popupRect.height <= window.innerHeight - 10;

        const top = hasEnoughVerticalSpace ? preferredTop : fixedTop;

        if (!hasEnoughVerticalSpace) {
            popup.style.maxHeight =
                `calc(100dvh - ${fixedTop + 10}px)`;
            popup.style.overflowY = 'auto';
            popup.style.overscrollBehavior = 'contain';

        }

        popup.style.top = `${Math.round(top)}px`;

        if (!buttonRect || mobilePopupMode) {
            popup.style.right = `${right}px`;
        }
    }

    function openExceptionAccountsPopup() {
        const old = document.querySelector('.x-extras-exception-popup');
        if (old) old.remove();

        const base = getBaseThemeColors();
        const text = getSettingsText();
        const draft = settings.reactionCountExceptions.map(function (item) {
            return Object.assign({}, item);
        });
        const popup = document.createElement('div');
        popup.className = 'x-extras-exception-popup';
        popup.addEventListener('click', function (event) {
            event.stopPropagation();
        });
        popup.style.cssText = `position:fixed;z-index:2147483647;left:50%;top:50%;` +
            `transform:translate(-50%,-50%);width:240px;max-width:calc(100vw - 24px);` +
            `max-height:calc(100dvh - 24px);overflow-y:auto;padding:14px;` +
            `border:1px solid ${base.border};border-radius:12px;` +
            `background:${base.background};color:${isLightTheme() ? '#0f1419' : '#e7e9ea'};` +
            `box-shadow:0 8px 28px rgba(0,0,0,.28);font-family:-apple-system,` +
            `BlinkMacSystemFont,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;` +
            `font-size:13px;box-sizing:border-box;`;

        function addPopupButtonEffects(button) {
            button.style.transition = 'filter 0.12s ease';
            button.addEventListener('mouseenter', function () {
                button.style.filter = 'brightness(1.12)';
            });
            button.addEventListener('mouseleave', function () {
                button.style.filter = 'none';
            });
            button.addEventListener('mousedown', function () {
                button.style.filter =
                    `brightness(${pressedBrightness[settings.colorTheme] || 1.25})`;
            });
            button.addEventListener('mouseup', function () {
                button.style.filter = 'brightness(1.12)';
            });
        }

        const title = document.createElement('div');
        title.textContent = '✦ ' + text.exceptionTitle;
        title.style.cssText =
            'font-size:15px;font-weight:700;margin-bottom:12px;text-align:left';

        const inputRow = document.createElement('div');
        inputRow.style.cssText = 'display:flex;align-items:center;gap:6px;margin-bottom:10px';
        const prefix = document.createElement('span');
        prefix.textContent = '@';
        prefix.style.fontWeight = '600';
        const input = document.createElement('input');
        input.type = 'text';
        input.placeholder = text.accountId;
        input.autocomplete = 'off';
        input.style.cssText = `min-width:0;flex:1;height:28px;padding:0 8px;` +
            `border:1px solid ${base.border};border-radius:6px;box-sizing:border-box;` +
            `background:${base.background};color:${isLightTheme() ? '#0f1419' : '#e7e9ea'};` +
            `text-align:left;`;
        const add = document.createElement('button');
        add.type = 'button';
        add.style.cssText = `width:28px;height:28px;padding:0;border:1px solid ${base.border};` +
            `border-radius:6px;background:${getAccentColor()};color:#fff;cursor:pointer;` +
            `font-size:17px;font-weight:700;line-height:1;display:flex;` +
            `align-items:center;justify-content:center;`;
        add.innerHTML = '<svg viewBox="0 -960 960 960" aria-hidden="true" ' +
            'style="width:14px;height:14px;display:block;fill:currentColor;pointer-events:none">' +
            '<path d="M440-440H200v-80h240v-240h80v240h240v80H520v240h-80v-240Z"/></svg>';
        addPopupButtonEffects(add);
        inputRow.append(prefix, input, add);

        const list = document.createElement('div');
        list.style.cssText = 'display:flex;flex-direction:column;gap:5px';

        function normalizeUsername(value) {
            return String(value || '').trim().replace(/^@+/, '').toLowerCase();
        }

        function renderList() {
            list.replaceChildren();
            draft.forEach(function (item, index) {
                const row = document.createElement('div');
                row.style.cssText = `height:28px;display:flex;align-items:center;gap:7px;` +
                    `padding:0 6px;border:1px solid ${base.border};border-radius:6px;` +
                    `box-sizing:border-box;`;
                const name = document.createElement('span');
                name.textContent = '@' + item.username;
                name.style.cssText =
                    'min-width:0;flex:1;overflow:hidden;text-overflow:ellipsis;' +
                    'white-space:nowrap;text-align:left';
                const remove = document.createElement('button');
                remove.type = 'button';
                remove.setAttribute('aria-label', 'Remove');
                remove.style.cssText = `width:22px;height:20px;padding:0;` +
                    `border:1px solid ${getAccentColor()};border-radius:5px;` +
                    `background:${getAccentColor()};color:#fff;cursor:pointer;` +
                    `font-size:10px;display:flex;align-items:center;justify-content:center;`;
                remove.innerHTML = '<svg viewBox="0 -960 960 960" aria-hidden="true" ' +
                    'style="width:13px;height:13px;display:block;fill:currentColor;pointer-events:none">' +
                    '<path d="M200-440v-80h560v80H200Z"/></svg>';
                addPopupButtonEffects(remove);
                remove.addEventListener('click', function (event) {
                    event.stopPropagation();
                    draft.splice(index, 1);
                    renderList();
                });
                const enabled = document.createElement('input');
                enabled.type = 'checkbox';
                enabled.checked = item.enabled;
                enabled.style.cssText = `width:15px;height:15px;margin:0;` +
                    `accent-color:${getAccentColor()};flex:0 0 auto;`;
                enabled.addEventListener('change', function () {
                    item.enabled = enabled.checked;
                });
                row.append(name, remove, enabled);
                list.appendChild(row);
            });
        }

        function addInputValue() {
            const username = normalizeUsername(input.value);
            if (!username || !/^[a-z0-9_]{1,15}$/i.test(username)) return;
            const existing = draft.find(function (item) {
                return item.username === username;
            });
            if (existing) {
                existing.enabled = true;
            } else {
                draft.push({username, enabled: true});
            }
            input.value = '';
            renderList();
        }

        add.addEventListener('click', addInputValue);
        input.addEventListener('keydown', function (event) {
            if (event.key !== 'Enter') return;
            event.preventDefault();
            addInputValue();
        });

        const actions = document.createElement('div');
        actions.style.cssText = 'margin-top:12px;display:flex;align-items:center;justify-content:center;gap:8px';
        const save = document.createElement('button');
        save.type = 'button';
        save.textContent = text.save;
        save.style.cssText = `width:80px;height:30px;padding:0 8px;border:1px solid ${getAccentColor()};` +
            `border-radius:7px;background:${getAccentColor()};` +
            `color:${isLightTheme() ? '#0f1419' : '#fff'};cursor:pointer;` +
            `font-size:12px;font-weight:600;display:flex;align-items:center;` +
            `justify-content:center;text-align:center;`;
        addPopupButtonEffects(save);
        const cancel = document.createElement('button');
        cancel.type = 'button';
        cancel.setAttribute('aria-label', text.cancel);
        cancel.style.cssText = `width:30px;height:30px;padding:0;border:1px solid ${base.border};` +
            `border-radius:7px;background:${base.background};` +
            `color:${isLightTheme() ? '#0f1419' : '#e7e9ea'};cursor:pointer;` +
            `display:flex;align-items:center;justify-content:center;`;
        cancel.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" ' +
            'style="width:14px;height:14px;display:block;margin:auto;fill:currentColor;pointer-events:none">' +
            '<path d="M18.3 5.71 12 12l6.3 6.29-1.41 1.42L10.59 13.41 4.29 19.71 2.88 18.3 9.17 12 2.88 5.7 4.29 4.29 10.59 10.59 16.89 4.29z"/></svg>';
        cancel.addEventListener('click', function (event) {
            event.stopPropagation();
            popup.remove();
        });
        save.addEventListener('click', function (event) {
            event.stopPropagation();
            addInputValue();
            settings.reactionCountExceptions = draft.map(function (item) {
                return Object.assign({}, item);
            });
            settings = normalizeSettings(settings);
            const persisted = Object.assign({}, settings);
            if (settingsPreview) {
                Object.assign(persisted, settingsPreview);
            }
            saveSettings(persisted);
            popup.remove();
            scanArticles();
        });
        actions.append(save, cancel);
        popup.append(title, inputRow, list, actions);
        document.body.appendChild(popup);
        renderList();
        input.focus();
    }

    function applyExtrasSettingsColorPreview(popup) {
        const color = accentColors[Number(popup.dataset.previewColor)] || getAccentColor();
        for (const input of popup.querySelectorAll('input[type="checkbox"]')) input.style.accentColor = color;
        for (const button of popup.querySelectorAll('[data-color-preview="accent"]')) {
            button.style.background = color;
            button.style.borderColor = color;
        }
    }

    function openSettingsPopup(button = null) {
        const existing = document.querySelector('.x-extras-settings-popup');
        if (existing) {
            closeSettingsPopup();
            return;
        }

        settingsPreview = {
            hideOtherPostReplies: settings.hideOtherPostReplies,
            hideReactionCounts: settings.hideReactionCounts,
            showOwnReactionCountsOnly: settings.showOwnReactionCountsOnly,
            showFullLikeCounts: settings.showFullLikeCounts
        };

        // ============================================================

        const defaultAllPopup = document.querySelector(
            '.x-default-settings-popup'
        );
        if (defaultAllPopup) defaultAllPopup.remove();

        const base = getBaseThemeColors();
        const popup = document.createElement('div');
        popup.className = 'x-extras-settings-popup';
        popup.dataset.previewColor = String(settings.colorTheme);
        popup.style.cssText = `position:fixed;z-index:2147483646;padding:14px;
            border:1px solid ${base.border};border-radius:12px;background:${base.background};
            color:${isLightTheme() ? '#0f1419' : '#e7e9ea'};box-shadow:0 8px 28px rgba(0,0,0,.24);
            font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;
            font-size:13px;box-sizing:border-box;`;

        const text = getSettingsText();

        const title = document.createElement('div');
        title.style.cssText = 'margin-bottom:10px;display:flex;align-items:baseline;gap:6px';
        title.innerHTML = '<span style="font-size:15px;font-weight:700">✦ Custom Extras</span>' +
            '<span style="font-size:10px;color:#71767b">【Ctrl+Shift+X】</span>';
        popup.appendChild(title);

        function checkboxRow(labelText, key, indent = false) {
            const label = document.createElement('label');
            label.style.cssText = `min-height:${indent ? 30 : 36}px;display:flex;align-items:center;` +
                `justify-content:space-between;gap:10px;${indent ? 'padding-left:14px;' : ''}cursor:pointer`;
            const text = document.createElement('span');
            text.textContent = labelText;
            text.style.fontWeight = indent ? '400' : '500';
            const input = document.createElement('input');
            input.type = 'checkbox';
            input.dataset.setting = key;
            input.checked = isEnabled(settings[key]);
            const checkboxSize = indent ? 12 : 16;
            const checkboxColor = getAccentColor();
            input.style.cssText = `width:${checkboxSize}px;height:${checkboxSize}px;` +
                `margin:0 ${indent ? 2 : 0}px 0 0;` +
                `accent-color:${checkboxColor};flex:0 0 auto;` +
                `${indent ? 'filter:brightness(0.67) saturate(0.80);' : ''}`;
            label.append(text, input);
            popup.appendChild(label);
            return input;
        }

        const hideExtras = checkboxRow(text.hideExtras, 'hideExtras');
        const hideVerifiedBadge = checkboxRow(
            text.hideVerifiedBadge,
            'hideVerifiedBadge',
            true
        );
        hideExtras.parentElement.style.minHeight = '30px';
        hideVerifiedBadge.parentElement.style.minHeight = '22px';
        hideVerifiedBadge.parentElement.style.marginTop = '-4px';
        hideVerifiedBadge.parentElement.querySelector('span').style.fontSize = '12px';

        function refreshExtrasDependency() {
            hideVerifiedBadge.disabled = !hideExtras.checked;
            hideVerifiedBadge.parentElement.style.opacity =
                hideExtras.checked ? '1' : '.45';
        }
        hideExtras.addEventListener('change', refreshExtrasDependency);
        refreshExtrasDependency();

        checkboxRow(text.showAnalytics, 'showAnalytics');
        checkboxRow(text.showLikes, 'showLikes');
        const showQuotes = checkboxRow(text.showQuotes, 'showQuotes');
        const showReactionCounts = checkboxRow(
            text.showReactionCounts,
            'showReactionCounts',
            true
        );
        showQuotes.parentElement.style.minHeight = '30px';
        showReactionCounts.parentElement.style.minHeight = '22px';
        showReactionCounts.parentElement.style.marginTop = '-4px';
        showReactionCounts.parentElement.querySelector(
            'span'
        ).style.fontSize = '12px';

        const featureSeparator = document.createElement('div');
        featureSeparator.style.cssText =
            `height:1px;margin:9px 0 2px;background:${base.border};opacity:.85;`;
        popup.appendChild(featureSeparator);

        checkboxRow(text.showViewerPostButton, 'showViewerPostButton');
        checkboxRow(
            text.enableMediaThumbnailShortcut,
            'enableMediaThumbnailShortcut'
        );
        const mediaThumbnailShortcutNote = document.createElement('div');
        mediaThumbnailShortcutNote.textContent =
            text.mediaThumbnailShortcutNote;
        mediaThumbnailShortcutNote.style.cssText =
            'margin-top:-7px;margin-bottom:0;padding-right:4px;' +
            'font-size:10px;line-height:1.45;white-space:pre-wrap;' +
            'color:#71767b';
        popup.appendChild(mediaThumbnailShortcutNote);
        const showFullLikeCounts = checkboxRow(
            text.showFullLikeCounts,
            'showFullLikeCounts'
        );
        const hideReactionCounts = checkboxRow(
            text.hideReactionCounts, 'hideReactionCounts'
        );
        hideReactionCounts.parentElement.style.minHeight = '30px';
        const showOwnReactionCountsOnly = checkboxRow(
            text.showOwnReactionCountsOnly,
            'showOwnReactionCountsOnly', true
        );
        showOwnReactionCountsOnly.parentElement.querySelector(
            'span'
        ).title = '(Shortcut: D + F)';

        function refreshReactionCountDependency() {
            showOwnReactionCountsOnly.disabled = !hideReactionCounts.checked;
            showOwnReactionCountsOnly.parentElement.style.opacity = hideReactionCounts.checked ? '1' : '.45';
        }

        function applySettingsPreview() {
            settings.hideReactionCounts = hideReactionCounts.checked ? 'O' : 'X';
            refreshReactionCountDependency();
            settings.showFullLikeCounts =
                showFullLikeCounts.checked ? 'O' : 'X';
            settings.showOwnReactionCountsOnly =
                showOwnReactionCountsOnly.checked ? 'O' : 'X';
            scanArticles();
        }

        refreshReactionCountDependency();
        hideReactionCounts.addEventListener('change', applySettingsPreview);
        showFullLikeCounts.addEventListener('change', applySettingsPreview);
        showOwnReactionCountsOnly.addEventListener(
            'change',
            applySettingsPreview
        );

        const exceptionRow = document.createElement('div');
        exceptionRow.style.cssText =
            'min-height:23px;margin-top:-4px;display:flex;align-items:center;' +
            'justify-content:space-between;gap:10px;padding-left:14px';
        showOwnReactionCountsOnly.parentElement.style.minHeight = '22px';
        showOwnReactionCountsOnly.parentElement.style.marginTop = '-4px';
        showOwnReactionCountsOnly.parentElement.querySelector('span').style.fontSize = '12px';
        const exceptionLabel = document.createElement('span');
        exceptionLabel.textContent = text.reactionCountExceptions;
        exceptionLabel.style.cssText = 'font-size:12px;font-weight:400';
        const register = document.createElement('button');
        register.type = 'button';
        register.dataset.colorPreview = 'accent';
        register.textContent = text.register;
        register.style.cssText = `height:18px;min-width:46px;padding:0 9px;` +
            `border:1px solid ${getAccentColor()};border-radius:5px;` +
            `background:${getAccentColor()};` +
            `color:${isLightTheme() ? '#0f1419' : '#fff'};cursor:pointer;` +
            `font-size:10px;font-weight:600;line-height:1;box-sizing:border-box;` +
            `display:flex;align-items:center;justify-content:center;text-align:center;` +
            `transition:filter 0.12s ease;`;
        register.addEventListener('mouseenter', function () {
            register.style.filter = 'brightness(1.12)';
        });
        register.addEventListener('mouseleave', function () {
            register.style.filter = 'none';
        });
        register.addEventListener('mousedown', function () {
            register.style.filter =
                `brightness(${pressedBrightness[settings.colorTheme] || 1.25})`;
        });
        register.addEventListener('mouseup', function () {
            register.style.filter = 'brightness(1.12)';
        });
        register.addEventListener('click', openExceptionAccountsPopup);
        exceptionRow.append(exceptionLabel, register);
        popup.appendChild(exceptionRow);

        const privacySeparator = document.createElement('div');
        privacySeparator.style.cssText =
            `height:1px;margin:9px 0 2px;background:${base.border};opacity:.85;`;
        popup.appendChild(privacySeparator);

        const hideOtherPostReplies = checkboxRow(text.hideOtherPostReplies, 'hideOtherPostReplies');
        hideOtherPostReplies.parentElement.querySelector('span').title = '(Shortcut: D + H)';
        hideOtherPostReplies.addEventListener('change', function () {
            settings.hideOtherPostReplies = hideOtherPostReplies.checked ? 'O' : 'X';
            applyOtherPostReplyVisibility();
        });

        const followerCount = checkboxRow(text.hideFollowerCount, 'hideFollowerCount');
        followerCount.parentElement.querySelector('span').title = '(Shortcut: D + G)';
        const followerLink = checkboxRow(text.hideFollowerLink, 'hideFollowerLink', true);
        const ownFollowerCount = checkboxRow(text.showOwnFollowerCountOnly, 'showOwnFollowerCountOnly', true);
        ownFollowerCount.parentElement.style.minHeight = '22px';
        ownFollowerCount.parentElement.style.marginTop = '-4px';
        ownFollowerCount.parentElement.querySelector('span').style.fontSize = '12px';
        ownFollowerCount.parentElement.querySelector('span').title = 'D + G toggles your count only; other accounts remain hidden.';

        followerCount.parentElement.style.minHeight = '30px';
        followerLink.parentElement.style.minHeight = '22px';
        followerLink.parentElement.style.marginTop = '-4px';
        followerLink.parentElement.querySelector('span').style.fontSize = '12px';

        function refreshFollowerDependency() {
            const enabled = followerCount.checked || ownFollowerCount.checked;
            followerLink.disabled = !enabled;
            followerLink.parentElement.style.opacity = enabled ? '1' : '.45';
        }
        followerCount.addEventListener('change', refreshFollowerDependency);
        ownFollowerCount.addEventListener('change', refreshFollowerDependency);
        refreshFollowerDependency();

        const languageRow = document.createElement('label');
        languageRow.style.cssText =
            'min-height:36px;display:flex;align-items:center;' +
            'justify-content:space-between;gap:10px';
        const languageLabel = document.createElement('span');
        languageLabel.textContent = text.language;
        languageLabel.style.fontWeight = '500';
        const languageSelect = document.createElement('select');
        languageSelect.style.cssText = `width:112px;height:29px;padding:0 7px;` +
            `border:1px solid ${isLightTheme() ? '#cfd9de' : '#536471'};border-radius:6px;` +
            `background:${base.background};color:${isLightTheme() ? '#0f1419' : '#e7e9ea'};cursor:pointer`;

        for (const [value, label] of [
            ['J', '日本語'],
            ['E', 'English'],
            ['K', '한국어'],
            ['SC', '简体中文'],
            ['TC', '繁體中文']
        ]) {
            const option = document.createElement('option');
            option.value = value;
            option.textContent = label;
            languageSelect.appendChild(option);
        }

        languageSelect.value = settings.language;
        languageRow.append(languageLabel, languageSelect);
        popup.appendChild(languageRow);

        const colorRow = document.createElement('div');
        colorRow.style.cssText = 'min-height:36px;margin-top:-3px;display:flex;align-items:center;justify-content:space-between;gap:10px';
        const colorLabel = document.createElement('span');
        colorLabel.textContent = text.color;
        colorLabel.style.fontWeight = '500';
        const choices = document.createElement('div');
        choices.style.cssText = 'display:flex;align-items:center;gap:8px';
        for (let i = 1; i <= 6; i++) {
            const choice = document.createElement('button');
            choice.type = 'button';
            choice.dataset.theme = String(i);
            choice.style.cssText = `width:17px;height:17px;padding:0;border:0;border-radius:50%;` +
                `background:${accentColors[i]};cursor:pointer;box-sizing:border-box;` +
                (i === settings.colorTheme ? `outline:2px solid ${isLightTheme() ? '#0f1419' : '#e7e9ea'};outline-offset:2px` : '');
            choice.addEventListener('click', function () {
                for (const item of choices.children) item.style.outline = 'none';
                choice.style.outline = `2px solid ${isLightTheme() ? '#0f1419' : '#e7e9ea'}`;
                choice.style.outlineOffset = '2px';
                choices.dataset.selected = String(i);
                popup.dataset.previewColor = String(i);
                applyExtrasSettingsColorPreview(popup);
            });
            choices.appendChild(choice);
        }
        choices.dataset.selected = String(settings.colorTheme);
        colorRow.append(colorLabel, choices);
        popup.appendChild(colorRow);

        const actions = document.createElement('div');
        actions.style.cssText =
            'margin-top:12px;position:relative;height:30px';

        function action(text) {
            const buttonElement = document.createElement('button');
            buttonElement.type = 'button';
            buttonElement.textContent = text;
            buttonElement.style.cssText =
                `width:80px;min-width:80px;height:30px;padding:0 8px;` +
                `border:1px solid ${base.border};border-radius:7px;` +
                `background:${base.background};color:` +
                `${isLightTheme() ? '#0f1419' : '#e7e9ea'};` +
                'display:flex;align-items:center;justify-content:center;' +
                'font-size:12px;font-weight:600;line-height:1;text-align:center;' +
                'cursor:pointer;box-sizing:border-box';
            actions.appendChild(buttonElement);
            return buttonElement;
        }

        const cancel = action(text.cancel);
        cancel.textContent = '';
        cancel.setAttribute('aria-label', text.cancel);
        cancel.title = text.cancel;
        cancel.style.width = '30px';
        cancel.style.minWidth = '30px';
        cancel.style.padding = '0';
        cancel.style.position = 'absolute';
        cancel.style.left = 'calc(50% + 48px)';
        cancel.style.top = '0';
        cancel.innerHTML =
            '<svg viewBox="0 0 24 24" aria-hidden="true" ' +
            'style="width:14px;height:14px;display:block;fill:currentColor;pointer-events:none">' +
            '<path d="M18.3 5.71 12 12l6.3 6.29-1.41 1.42L10.59 13.41 4.29 19.71 2.88 18.3 9.17 12 2.88 5.7 4.29 4.29 10.59 10.59 16.89 4.29z"/>' +
            '</svg>';

        const save = action(text.save);
        save.dataset.colorPreview = 'accent';
        save.style.background = getAccentColor();
        save.style.borderColor = getAccentColor();
        save.style.color = isLightTheme() ? '#0f1419' : '#fff';
        save.style.position = 'absolute';
        save.style.left = '50%';
        save.style.top = '0';
        save.style.transform = 'translateX(-50%)';
        save.style.transition = 'filter 0.12s ease';

        save.addEventListener('mouseenter', function () {
            save.style.filter = 'brightness(1.12)';
        });
        save.addEventListener('mouseleave', function () {
            save.style.filter = 'none';
        });
        save.addEventListener('mousedown', function () {
            save.style.filter =
                `brightness(${pressedBrightness[settings.colorTheme] || 1.25})`;
        });
        save.addEventListener('mouseup', function () {
            save.style.filter = 'brightness(1.12)';
        });

        cancel.addEventListener('click', function () {
            closeSettingsPopup();
        });
        save.addEventListener('click', function () {
            for (const input of popup.querySelectorAll('input[data-setting]')) {
                settings[input.dataset.setting] = input.checked ? 'O' : 'X';
            }
            settings.language = languageSelect.value;
            settings.colorTheme = Number(choices.dataset.selected) || 5;
            settings = normalizeSettings(settings);
            saveSettings();
            closeSettingsPopup(true);
            restoreHidden(extraHidden);
            restoreHidden(followerHidden);
            removeDirectButtonWrappers();
            scanArticles();
        });
        popup.appendChild(actions);
        document.body.appendChild(popup);
        positionSettingsPopup(popup, button);
    }

    function ensureSettingsButton() {
        if (!isProfilePage()) {
            const old = document.querySelector('.x-custom-extras-settings-wrapper');
            if (old) old.remove();
            return;
        }
        const userName = document.querySelector('[data-testid="UserName"]');
        const host = userName && userName.parentElement;
        if (!host) return;
        let wrapper = host.querySelector(':scope > .x-custom-extras-settings-wrapper');
        if (wrapper) {
            const existingButton = wrapper.querySelector('.x-custom-extras-settings-button');
            if (existingButton && existingButton.dataset.hovered !== 'true') {
                const colors = getBaseThemeColors();
                existingButton.style.background = colors.background;
                existingButton.style.borderColor = colors.border;
                existingButton.style.color = colors.text;
            }
            return;
        }
        if (getComputedStyle(host).position === 'static') host.style.position = 'relative';
        host.style.overflow = 'visible';
        wrapper = document.createElement('div');
        wrapper.className = 'x-custom-extras-settings-wrapper';
        wrapper.style.cssText = 'position:absolute;top:53px;right:35px;z-index:21;width:16px;height:16px;display:flex;align-items:center;justify-content:center;pointer-events:auto';
        const button = document.createElement('button');
        button.className = 'x-custom-extras-settings-button';
        button.type = 'button';
        button.setAttribute('aria-label', 'Custom Extras');
        button.dataset.hovered = 'false';
        button.style.cssText = `width:18px;height:18px;flex:0 0 18px;padding:0;border:1px solid ${getBaseThemeColors().border};` +
            `border-radius:50%;display:flex;align-items:center;justify-content:center;background:${getBaseThemeColors().background};` +
            `color:${getBaseThemeColors().text};cursor:pointer;box-sizing:border-box`;
        button.innerHTML = '<svg viewBox="0 -960 960 960" aria-hidden="true" style="width:12px;height:12px;display:block;fill:currentColor;pointer-events:none;transform:translateX(-0.2px)"><path d="m640-480 80 80v80H520v240l-40 40-40-40v-240H240v-80l80-80v-280h-40v-80h400v80h-40v280Zm-286 80h252l-46-46v-314H400v314l-46 46Zm126 0Z"/></svg>';
        button.addEventListener('mouseenter', () => {
            button.dataset.hovered = 'true';
            button.style.background = getAccentColor();
            button.style.borderColor = getAccentColor();
            button.style.color = isLightTheme() ? '#0f1419' : '#ffffff';
        });
        button.addEventListener('mouseleave', () => {
            button.dataset.hovered = 'false';
            const b = getBaseThemeColors();
            button.style.background = b.background;
            button.style.borderColor = b.border;
            button.style.color = b.text;
        });
        button.addEventListener('click', function (event) {
            event.preventDefault(); event.stopPropagation(); openSettingsPopup(button);
        });
        wrapper.appendChild(button);
        host.appendChild(wrapper);
    }

    function removeDirectButtonWrappers() {
        for (const wrapper of document.querySelectorAll('.x-tweet-direct-buttons')) {
            wrapper.remove();
        }
    }

    function getRetweetListMenuText() {
        return {
            J: 'リポスト一覧',
            E: 'Reposts',
            K: '리트윗 목록',
            S: '转发列表',
            T: '轉發列表'
        }[settings.language] || 'リポスト一覧';
    }

    function getCurrentStatusPostInfo() {
        const match = location.pathname.match(
            /^\/([^/]+)\/status\/(\d+)/
        );
        if (!match) return null;
        return {
            username: match[1],
            statusId: match[2],
            basePath: '/' + match[1] + '/status/' + match[2]
        };
    }

    function rememberRetweetMenuPost(event) {
        const target = event.target;
        if (!target || typeof target.closest !== 'function') return;
        const button = target.closest(
            'button[data-testid="retweet"], ' +
            'button[data-testid="unretweet"]'
        );
        if (!button) return;

        const article = button.closest('article[data-testid="tweet"], article');
        const postInfo = (article && getPostInfo(article)) ||
            getCurrentStatusPostInfo();
        if (!postInfo) return;

        let reposts = null;
        const label = button.getAttribute('aria-label') || '';
        const numberMatch = label.match(/[0-9][0-9,\.\s\u00a0]*/);
        if (numberMatch) {
            const digits = numberMatch[0].replace(/\D/g, '');
            if (digits) reposts = Number(digits);
        }

        if (!Number.isFinite(reposts)) {
            let counts = reactionCountsByStatusId.get(postInfo.statusId);
            if (!counts && article) {
                counts = findReactionCountsNearElement(
                    article,
                    postInfo.statusId
                );
            }
            if (counts && Number.isFinite(counts.reposts)) {
                reposts = counts.reposts;
            }
        }

        pendingRetweetMenuPost = {
            basePath: postInfo.basePath,
            statusId: postInfo.statusId,
            cursorY: event.clientY > 0 ? event.clientY : null,
            reposts
        };
    }

    function styleRetweetListMenuItem(item) {
        const color = getAccentColor();
        item.style.setProperty('color', color, 'important');
        for (const element of item.querySelectorAll('div, span, svg, path')) {
            element.style.setProperty('color', color, 'important');
            if (element.matches('svg, path')) {
                element.style.setProperty('fill', color, 'important');
            }
        }
    }

    function buildRetweetListMenuItem(source, postInfo) {
        const item = source.cloneNode(true);
        item.removeAttribute('data-testid');
        item.removeAttribute('href');
        item.classList.add('x-custom-extras-retweet-list');
        item.dataset.statusId = postInfo.statusId;
        item.dataset.basePath = postInfo.basePath;
        item.setAttribute('role', 'menuitem');
        item.setAttribute('tabindex', '0');
        item.querySelectorAll('[id]').forEach(function (element) {
            element.removeAttribute('id');
        });

        const svg = item.querySelector('svg');
        if (svg) {
            svg.setAttribute('viewBox', '0 -960 960 960');
            svg.innerHTML =
                '<path d="M360-200v-80h480v80H360Zm0-240v-80h480v80H360Zm0-240v-80h480v80H360Z' +
                'M200-160q-33 0-56.5-23.5T120-240q0-33 23.5-56.5T200-320q33 0 56.5 23.5T280-240' +
                'q0 33-23.5 56.5T200-160Zm0-240q-33 0-56.5-23.5T120-480q0-33 23.5-56.5T200-560' +
                'q33 0 56.5 23.5T280-480q0 33-23.5 56.5T200-400Zm-56.5-263.5Q120-687 120-720' +
                't23.5-56.5Q167-800 200-800t56.5 23.5Q280-753 280-720t-23.5 56.5Q233-640 200-640' +
                't-56.5-23.5Z"></path>';
        }

        const spans = item.querySelectorAll('span');
        const label = item.matches('[data-slot="xds-menu-item"]')
            ? item.querySelector(':scope > div:last-child') : spans[spans.length - 1];
        if (label) label.textContent = getRetweetListMenuText();
        item.removeAttribute('id');
        styleRetweetListMenuItem(item);

        function activate(event) {
            event.preventDefault();
            event.stopPropagation();
            event.stopImmediatePropagation();
            const menu = item.closest('[data-slot="xds-menu-content"]');
            const trigger = menu && document.getElementById(menu.getAttribute('aria-labelledby'));
            if (trigger?.getAttribute('aria-expanded') === 'true') trigger.click();
            else document.dispatchEvent(new KeyboardEvent('keydown', {
                key: 'Escape',
                code: 'Escape',
                bubbles: true
            }));
            setTimeout(function () {
                navigateWithXRouter(postInfo.basePath + '/retweets');
            }, 0);
        }

        item.addEventListener('click', activate, true);
        item.addEventListener('keydown', function (event) {
            if (event.key === 'Enter' || event.key === ' ') activate(event);
        }, true);
        return item;
    }

    function keepRetweetMenuCursorOnOriginalItem(menu, addedItem, source) {
        if (menu.matches('[data-slot="xds-menu-content"]')) {
            if (isMobileMode()) {
                const host = menu.querySelector(':scope > div') || source.parentElement;
                if (host.lastElementChild !== addedItem) host.appendChild(addedItem);
                menu.style.removeProperty('translate');
                return;
            }
            if (addedItem.nextElementSibling !== source) source.parentElement.insertBefore(addedItem, source);
            const rect = source.getBoundingClientRect();
            const anchor = Number(menu.dataset.xRepostAnchorY);
            if (Number.isFinite(anchor) && rect.height > 0) {
                const previous = Number(menu.style.translate.match(/([-\d.]+)px$/)?.[1] || 0);
                const next = previous + anchor - rect.top - rect.height / 2;
                const value = '0px ' + next + 'px';
                if (menu.style.translate !== value) menu.style.setProperty('translate', value, 'important');
            }
            return;
        }
        if (isMobileMode()) {
            const parent = source.parentElement;
            if (parent && addedItem.parentElement === parent &&
                parent.lastElementChild !== addedItem) {
                parent.appendChild(addedItem);
            }
            if (menu.dataset.customExtrasRetweetMenuShifted) {
                menu.style.removeProperty('translate');
                delete menu.dataset.customExtrasRetweetMenuShifted;
            }
            return;
        }

        if (source.parentElement && addedItem.parentElement === source.parentElement &&
            addedItem.nextElementSibling !== source) {
            source.parentElement.insertBefore(addedItem, source);
        }

        const addedHeight =
            addedItem.getBoundingClientRect().height ||
            source.getBoundingClientRect().height;

        if (!(addedHeight > 0)) return;

        const translate = '0 -' + (addedHeight * 1.25) + 'px';

        menu.style.setProperty(
            'translate',
            translate,
            'important'
        );
        menu.dataset.customExtrasRetweetMenuShifted = 'true';
    }

    function scanRetweetMenus() {
        for (const menu of document.querySelectorAll('[role="menu"]')) {
            const source = menu.querySelector(
                '[data-testid="retweetConfirm"], ' +
                '[data-testid="unretweetConfirm"]'
            );
            if (!source || !source.parentElement) continue;
            if (menu.matches('[data-slot="xds-menu-content"]') && !menu.dataset.xRepostAnchorY) {
                const rect = source.getBoundingClientRect();
                menu.dataset.xRepostAnchorY = String(pendingRetweetMenuPost?.cursorY ?? (rect.top + rect.height / 2));
            }

            const postInfo = pendingRetweetMenuPost ||
                getCurrentStatusPostInfo();

            const existing = menu.querySelector(
                '.x-custom-extras-retweet-list'
            );
            const cachedCounts = postInfo &&
                reactionCountsByStatusId.get(postInfo.statusId);
            const reposts = Number.isFinite(postInfo?.reposts)
                ? postInfo.reposts
                : cachedCounts?.reposts;
            if (
                !isEnabled(settings.showQuotes) ||
                !postInfo ||
                !Number.isFinite(reposts) ||
                reposts <= 0
            ) {
                if (existing) {
                    existing.remove();
                    menu.style.removeProperty('translate');
                    delete menu.dataset.customExtrasRetweetMenuShifted;
                }
                continue;
            }

            if (
                existing &&
                existing.dataset.statusId === postInfo.statusId
            ) {
                styleRetweetListMenuItem(existing);
                keepRetweetMenuCursorOnOriginalItem(
                    menu,
                    existing,
                    source
                );
                continue;
            }
            if (existing) existing.remove();

            const addedItem =
                buildRetweetListMenuItem(source, postInfo);

            source.parentElement.insertBefore(
                addedItem,
                source
            );

            keepRetweetMenuCursorOnOriginalItem(
                menu,
                addedItem,
                source
            );
        }
    }

    function getReactionListContext() {
        const match = location.pathname.match(
            /^\/([^/]+)\/status\/(\d+)\/(likes|retweets)\/?$/
        );
        if (!match) return null;
        return {
            username: match[1],
            statusId: match[2],
            type: match[3],
            path: location.pathname.replace(/\/$/, '')
        };
    }

    function getFollowersOnlyText() {
        return {
            J: 'フォロワーのみ',
            E: 'Followers only',
            K: '팔로워만',
            SC: '仅限粉丝',
            TC: '僅限追蹤者'
        }[settings.language] || 'フォロワーのみ';
    }

    function isReactionSortMenu(menu) {
        if (!getReactionListContext()) return false;
        const labels = Array.from(
            menu.querySelectorAll('[role^="menuitem"]')
        ).map(function (item) {
            return item.textContent.trim().toLowerCase();
        });
        const relevant = [
            '話題のポスト', 'relevant', '연관성',
            '热门帖子', '熱門貼文'
        ];
        const latest = ['最新', 'latest', '최신'];
        return labels.some(label => relevant.includes(label)) &&
            labels.some(label => latest.includes(label));
    }

    function restoreReactionFollowerHidden() {
        for (const [element, previous] of reactionFollowerHidden) {
            if (element?.style) {
                if (previous.value) {
                    element.style.setProperty(
                        'display',
                        previous.value,
                        previous.priority
                    );
                }
                else {
                    element.style.removeProperty('display');
                }
            }
        }
        reactionFollowerHidden.clear();
    }

    function setReactionFollowersOnly(active) {
        const context = getReactionListContext();
        restoreReactionFollowerHidden();
        const wasActive = Boolean(reactionFollowerFilterStatusId);
        reactionFollowerFilterStatusId = active && context
            ? context.statusId
            : '';
        if (active && context && !wasActive) {
            reactionFollowerNamesByList.delete(
                context.statusId + ':' + context.type
            );
        }
        refreshReactionCountDisplays();
        applyReactionFollowersOnly();
    }

    function getReactionFollowerTarget(cell) {
        return cell.closest('[data-testid="cellInnerDiv"]') ||
            cell.closest('li[role="listitem"]') ||
            cell;
    }

    function getReactionCellUsername(cell) {
        const avatar = cell.querySelector(
            '[data-testid^="UserAvatar-Container-"]'
        );
        if (avatar) {
            return avatar.getAttribute('data-testid')
                .replace(/^UserAvatar-Container-/, '')
                .toLowerCase();
        }
        const link = Array.from(cell.querySelectorAll('a[href]'))
            .map(anchor => anchor.getAttribute('href'))
            .find(href => /^\/[A-Za-z0-9_]{1,15}$/.test(href || ''));
        return link ? link.slice(1).toLowerCase() : '';
    }

    function getReactionFollowerNames(context) {
        if (!context) return new Set();
        const key = context.statusId + ':' + context.type;
        if (!reactionFollowerNamesByList.has(key)) {
            reactionFollowerNamesByList.set(key, new Set());
        }
        return reactionFollowerNamesByList.get(key);
    }

    function countLoadedReactionFollowers() {
        return getReactionFollowerNames(
            getReactionListContext()
        ).size;
    }

    function updateReactionFollowerCount(context, followerCount) {
        const tab = document.querySelector(
            `a[href*="/status/${context.statusId}/${context.type}"][role="tab"]`
        );
        const countLabel = tab?.querySelector('.x-reaction-tab-count');
        if (!countLabel) return;

        const counts = reactionCountsByStatusId.get(context.statusId);
        const total = context.type === 'likes'
            ? counts?.likes
            : counts?.reposts;
        if (!Number.isFinite(total)) return;

        countLabel.textContent = ': ' +
            formatReactionCount(followerCount) +
            ' (' + formatReactionCount(total) + ')';
    }

    function applyReactionFollowersOnly() {
        const context = getReactionListContext();
        if (
            !context ||
            reactionFollowerFilterStatusId !== context.statusId
        ) {
            if (
                context && reactionFollowerFilterStatusId &&
                reactionFollowerFilterStatusId !== context.statusId
            ) {
                reactionFollowerFilterStatusId = '';
            }
            restoreReactionFollowerHidden();
            return;
        }

        const primary = document.querySelector(
            '[data-testid="primaryColumn"]'
        ) || document.querySelector('main');
        if (!primary) return;

        const followerNames = getReactionFollowerNames(context);
        for (const cell of primary.querySelectorAll(
            '[data-testid="UserCell"]'
        )) {
            const followsViewer = Boolean(cell.querySelector(
                '[data-testid="userFollowIndicator"]'
            ));
            const target = getReactionFollowerTarget(cell);

            if (followsViewer) {
                const username = getReactionCellUsername(cell);
                if (username) followerNames.add(username);
                if (reactionFollowerHidden.has(target)) {
                    const previous = reactionFollowerHidden.get(target);
                    if (previous.value) {
                        target.style.setProperty(
                            'display', previous.value, previous.priority
                        );
                    }
                    else target.style.removeProperty('display');
                    reactionFollowerHidden.delete(target);
                }
                continue;
            }

            if (!reactionFollowerHidden.has(target)) {
                reactionFollowerHidden.set(target, {
                    value: target.style.getPropertyValue('display'),
                    priority: target.style.getPropertyPriority('display')
                });
            }
            target.style.setProperty('display', 'none', 'important');
        }

        updateReactionFollowerCount(context, followerNames.size);
    }

    function closeReactionSortMenu(menu) {
        const items = Array.from(menu.querySelectorAll('[role^="menuitem"]'))
            .filter(item => !item.classList.contains('x-reaction-followers-only'));
        const selected = items.find(item => item.getAttribute('aria-checked') === 'true' ||
            item.getAttribute('aria-selected') === 'true') ||
            items.find(item => item.querySelector('svg')) || items[0];
        if (selected && typeof selected.click === 'function') {
            selected.click();
            return;
        }
        const escape = new KeyboardEvent('keydown', {
            key: 'Escape', code: 'Escape', bubbles: true, cancelable: true
        });
        menu.dispatchEvent(escape);
        document.dispatchEvent(escape);
    }

    function scanReactionFollowerSortMenus() {
        const context = getReactionListContext();
        if (!context) return;
        const active = reactionFollowerFilterStatusId === context.statusId;

        for (const menu of document.querySelectorAll('[role="menu"]')) {
            if (!isReactionSortMenu(menu)) continue;

            const nativeItems = Array.from(menu.querySelectorAll(
                ':scope [role^="menuitem"]'
            )).filter(item =>
                !item.classList.contains('x-reaction-followers-only')
            );
            const first = nativeItems[0];
            if (!first || !first.parentElement) continue;

            let custom = menu.querySelector(
                '.x-reaction-followers-only'
            );
            if (!custom) {
                custom = first.cloneNode(true);
                custom.classList.add('x-reaction-followers-only');
                custom.removeAttribute('data-testid');
                custom.removeAttribute('id');
                custom.setAttribute('aria-checked', String(active));

                const leaf = Array.from(custom.querySelectorAll('span'))
                    .find(span =>
                        !span.querySelector('span') &&
                        span.textContent.trim()
                    );
                if (leaf) leaf.textContent = getFollowersOnlyText();

                if (!custom.querySelector('svg')) {
                    const sourceCheck = nativeItems
                        .map(item => item.querySelector('svg'))
                        .find(Boolean);
                    const checkHost = custom.lastElementChild;
                    if (sourceCheck && checkHost) {
                        checkHost.appendChild(
                            sourceCheck.cloneNode(true)
                        );
                    }
                }

                custom.addEventListener('click', function (event) {
                    event.preventDefault();
                    event.stopPropagation();
                    closeReactionSortMenu(menu);
                    setReactionFollowersOnly(true);
                });
                first.parentElement.insertBefore(custom, first);
            }

            for (const child of Array.from(
                first.parentElement.children
            )) {
                if (
                    child === custom ||
                    child.getAttribute('role')?.startsWith('menuitem') ||
                    child.querySelector('[role^="menuitem"]')
                ) {
                    continue;
                }
                if (child.textContent.trim()) child.remove();
            }

            const customText = Array.from(
                custom.querySelectorAll('span')
            ).find(span =>
                !span.querySelector('span') &&
                span.textContent.trim()
            );
            if (customText) {
                customText.textContent = getFollowersOnlyText();
            }
            styleRetweetListMenuItem(custom);

            const customCheck = custom.querySelector('svg');
            if (customCheck) {
                customCheck.style.visibility = active
                    ? 'visible'
                    : 'hidden';
            }
            for (const item of nativeItems) {
                const check = item.querySelector('svg');
                if (check) {
                    check.style.visibility = active
                        ? 'hidden'
                        : '';
                }
            }
        }
    }

    function handleReactionSortMenuClick(event) {
        const item = event.target?.closest?.('[role^="menuitem"]');
        if (!item || item.classList.contains(
            'x-reaction-followers-only'
        )) return;
        const menu = item.closest('[role="menu"]');
        if (!menu || !isReactionSortMenu(menu)) return;
        setReactionFollowersOnly(false);
    }

    const conversationBoundaries = new WeakMap();
    const hiddenReplyRowSelector = '[data-x-extras-reply-row]';
    const hiddenReplyCellSelector = '[data-x-extras-reply-cell]';
    let filteredConversation = null;
    const departingConversations = new Set();

    function firstConversationReplyTarget(article, statusId, authors) {
        const cached = conversationReplyTargets.get(statusId);
        const record = modernXTweetRecord(statusId);
        const fields = modernXRecord(modernXRecordField(record, ['legacy'])) || record;
        const username = modernXRecordField(fields, ['in_reply_to_screen_name', 'inReplyToScreenName']) || cached?.username;
        if (username) return String(username).toLowerCase();
        const replyResult = modernXRecord(modernXRecordField(record, ['reply_to_results']));
        const parent = modernXRecord(modernXRecordField(replyResult, ['result'])) || replyResult;
        const parentId = modernXRecordField(parent, ['rest_id']) ||
            modernXRecordField(fields, ['in_reply_to_status_id_str', 'inReplyToStatusId']) || cached?.parentId;
        const parentAuthor = authors.get(String(parentId || ''));
        if (parentAuthor) return parentAuthor;

        const parentRecord = parent || (parentId && modernXTweetRecord(String(parentId)));
        const parentCore = modernXRecord(modernXRecordField(parentRecord, ['core']));
        const userResult = modernXRecord(modernXRecordField(parentCore, ['user_results']));
        const user = modernXRecord(modernXRecordField(userResult, ['result']));
        const userCore = modernXRecord(modernXRecordField(user, ['core', 'legacy']));
        const parentName = modernXRecordField(userCore, ['screen_name']);
        if (parentName) return String(parentName).toLowerCase();

        const context = Array.from(article.querySelectorAll('[data-x-reply-context], [id$="-reply"], div')).find(node =>
            !node.closest('[data-slot="embedded-tweet-frame"], [data-testid="tweetText"]') &&
            (node.matches('[data-x-reply-context], [id$="-reply"]') ||
                /^(?:返信先|Replying to|답글을 받는 사람|답글 대상|回复给|回覆給|回复|回覆)(?:\s|[:：]|$)/i.test(node.firstChild?.nodeValue?.trim() || ''))
        );
        return context?.textContent.match(/@([a-z0-9_]{1,15})(?![a-z0-9_])/i)?.[1]?.toLowerCase() || '';
    }

    function clearConversationReplyFilter(list) {
        for (const row of list.querySelectorAll(hiddenReplyRowSelector)) {
            row.removeAttribute('data-x-extras-reply-row');
            if (!list.isConnected) row.removeAttribute('data-x-native-collapsed');
        }
        for (const cell of list.querySelectorAll(hiddenReplyCellSelector)) cell.removeAttribute('data-x-extras-reply-cell');
        list.querySelector('[data-x-extras-hidden-replies-note]')?.remove();
        list.removeAttribute('data-x-extras-legacy-conversation');
        if (list.tagName === 'UL') updateNativeRowSizes(list, null, hiddenReplyRowSelector);
    }

    function legacyConversationPostInfo(article, statusId) {
        const info = getPostInfo(article);
        if (info?.statusId === statusId) return info;
        const username = modernXProps(article, props => {
            const name = props.userName?.props;
            return String(name?.tweetId || '') === statusId ? name.userData?.screenName : null;
        }, 45);
        if (/^[a-z0-9_]{1,15}$/i.test(username || '')) {
            return {username, statusId, basePath:'/' + username + '/status/' + statusId};
        }
        return info;
    }

    function findLegacyReplyList(statusId) {
        if (filteredConversation?.isConnected && filteredConversation.tagName !== 'UL' &&
            conversationBoundaries.get(filteredConversation)?.statusId === statusId) return filteredConversation;
        for (const article of document.querySelectorAll(
            'main [data-testid="primaryColumn"] section[role="region"] article[data-testid="tweet"]'
        )) {
            if (article.parentElement.closest('article[data-testid="tweet"]') || legacyConversationPostInfo(article, statusId)?.statusId !== statusId) continue;
            const row = article.closest('[data-testid="cellInnerDiv"]');
            const list = row?.parentElement;
            if (row?.style.position === 'absolute' && list?.style.position === 'relative') return list;
        }
        return null;
    }

    function isConversationRecommendationRow(row) {
        for (const heading of row.querySelectorAll('h2, [role="heading"]')) {
            if (heading.closest('article, [data-navigation-stop]')) continue;
            if (/^(?:もっと見つける|discover more|더 찾아보기|더 알아보기|查看更多|探索更多)$/i.test(heading.textContent.trim())) return true;
        }
        return Boolean(modernXProps(row, props => {
            const entry = props.entry || props.item;
            return /^(?:tweetdetailrelatedtweets|tweetdetailrecommendations)(?:-|$)/i.test(entry?.entry_id || entry?.entryId || '') || null;
        }, 25));
    }

    function applyOtherPostReplyVisibility(early = false) {
        const enabled = isEnabled(settings.hideOtherPostReplies);
        if (early && !enabled && !filteredConversation && !departingConversations.size) return;
        const status = location.pathname.match(/^\/([a-z0-9_]{1,15})\/status\/(\d+)\/?$/i);
        let list = null;
        if (status) {
            const timelineId = 'urt:conversation:' + status[2];
            const selector = 'main [data-cpft-timeline="' + timelineId + '"] > ul';
            list = document.querySelector(selector);
            if (!list && early && enabled) {
                discoverModernTimelines(timelineId);
                list = document.querySelector(selector);
            }
            if (!list && !isNewXUi()) list = findLegacyReplyList(status[2]);
        }
        const viewer = list && detectMobileLoginUsername();
        if (filteredConversation && (!enabled || filteredConversation !== list)) {
            departingConversations.add(filteredConversation);
            filteredConversation = null;
        }
        for (const departing of departingConversations) {
            if (enabled && departing.isConnected && departing !== list) continue;
            departingConversations.delete(departing);
            if (enabled && departing === list) filteredConversation = list;
            else clearConversationReplyFilter(departing);
        }
        if (!viewer || (!enabled && conversationBoundaries.get(list)?.statusId === status[2])) return;
        const viewerName = viewer.toLowerCase();

        let boundary = conversationBoundaries.get(list);
        const authors = new Map();
        const modern = list.tagName === 'UL';
        const rowSelector = modern ? ':scope > li[data-index]' : ':scope > [data-testid="cellInnerDiv"]';
        const rows = Array.from(list.querySelectorAll(rowSelector), (row, position) => {
            const posts = Array.from(row.querySelectorAll('article[data-testid="tweet"]'))
                .filter(article => modern ? isModernPostArticle(article) : !article.parentElement.closest('article[data-testid="tweet"]'))
                .map(article => {
                    const info = modern ? getPostInfo(article) : legacyConversationPostInfo(article, status[2]);
                    if (info) authors.set(info.statusId, info.username.toLowerCase());
                    return {article, info};
                });
            const offset = row.style.transform.match(/translateY\((-?[\d.]+)px\)/)?.[1];
            const index = modern ? Number(row.dataset.index) : Number(offset ?? position);
            return {row, index, posts, recommended:isConversationRecommendationRow(row)};
        });
        const focused = rows.find(({posts}) => posts.some(({info}) => info?.statusId === status[2]));
        const focalAuthor = authors.get(status[2]);
        if (focused && focalAuthor) {
            boundary = {statusId: status[2], index: focused.index, author: focalAuthor};
            conversationBoundaries.set(list, boundary);
        }
        if (!enabled || boundary?.statusId !== status[2] || boundary.author === viewerName) {
            if (filteredConversation === list) {
                clearConversationReplyFilter(list);
                filteredConversation = null;
            }
            return;
        }
        authors.set(status[2], boundary.author);

        if (!document.getElementById('x-extras-conversation-style')) {
            const style = document.createElement('style');
            style.id = 'x-extras-conversation-style';
            style.textContent = hiddenReplyRowSelector + '{visibility:hidden!important;pointer-events:none!important}' +
                hiddenReplyCellSelector + '{display:none!important}' +
                '[data-x-extras-hidden-replies-note]{padding:10px 16px;text-align:center;font-size:12px;line-height:1.4;opacity:.65}' +
                '[data-x-extras-legacy-conversation] > ' + hiddenReplyRowSelector +
                '{height:0!important;min-height:0!important;overflow:hidden!important}';
            (document.head || document.documentElement).appendChild(style);
        }
        list.toggleAttribute('data-x-extras-legacy-conversation', !modern);
        const hiddenCells = new Set();
        let previousPostRowHidden = false;
        let hasHiddenReplies = false;
        for (const {row, index, posts, recommended} of rows) {
            if (recommended) {
                row.removeAttribute('data-x-extras-reply-row');
                previousPostRowHidden = false;
                continue;
            }
            const focalPosition = index === boundary.index
                ? posts.findIndex(({info}) => info?.statusId === status[2]) : -1;
            const replies = posts.filter(({article, info}, position) => {
                if (!info || !(index > boundary.index || (focalPosition >= 0 && position > focalPosition))) return false;
                const author = info.username.toLowerCase();
                if (author === viewerName) return false;
                return author !== boundary.author || firstConversationReplyTarget(article, info.statusId, authors) !== boundary.author;
            });
            const hiddenPostRow = replies.length > 0 && replies.length === posts.length;
            const orphanedControl = posts.length === 0 && previousPostRowHidden &&
                Array.from(row.querySelectorAll('button, [role="button"], a')).some(control =>
                    /^(?:답글\s*(?:더\s*)?보기|(?:さらに)?返信を(?:もっと)?(?:表示|見る)|show (?:more )?repl(?:y|ies)|(?:查看更多|查看|顯示更多|查看更?多?)回[复覆]|(?:查看|顯示)回[复覆])$/i
                        .test(control.textContent.trim())
                );
            const hideRow = hiddenPostRow || orphanedControl;
            if (posts.length) previousPostRowHidden = hiddenPostRow;
            hasHiddenReplies ||= replies.length > 0;
            row.toggleAttribute('data-x-extras-reply-row', hideRow);
            if (!hideRow) for (const {article} of replies) {
                const cell = article.closest('[data-navigation-stop][data-href]');
                const sharesCell = cell && posts.some(post => post.article !== article && cell.contains(post.article));
                hiddenCells.add(cell && row.contains(cell) && !sharesCell ? cell : article);
            }
        }
        for (const cell of list.querySelectorAll(hiddenReplyCellSelector)) {
            if (!hiddenCells.has(cell)) cell.removeAttribute('data-x-extras-reply-cell');
        }
        for (const cell of hiddenCells) cell.toggleAttribute('data-x-extras-reply-cell', true);
        let note = list.querySelector('[data-x-extras-hidden-replies-note]');
        if (note && (!hasHiddenReplies || note.parentElement !== focused?.row)) {
            note.remove();
            note = null;
        }
        if (hasHiddenReplies && focused) {
            if (!note) {
                note = document.createElement('div');
                note.setAttribute('data-x-extras-hidden-replies-note', '');
                focused.row.appendChild(note);
            }
            const message = getSettingsText().hiddenRepliesNote;
            if (note.textContent !== message) note.textContent = message;
        }
        filteredConversation = list;
        if (modern && !early) {
            ensureNativeRowStyle();
            updateNativeRowSizes(list, null, hiddenReplyRowSelector);
        }
    }

    function scanArticles() {
        applyDmRecommendationVisibility();
        applyModernXStructure();
        applyNewXUiCompatibility();
        applyOtherPostReplyVisibility();
        for (const article of document.querySelectorAll('article')) {
            if (article.closest(hiddenReplyRowSelector + ', ' + hiddenReplyCellSelector)) continue;
            try {
                addButtonsToArticle(article);
            } catch (e) {
            }
        }
        applyMiscVisibility();
        applyFollowerVisibility();
        applyFullLikeCounts();
        applyDetailedPostLikeCounts();
        refreshFullMetricNumbers();
        ensureViewerPostButton();
        refreshReactionCountDisplays();
        refreshModernTimelineQuoteCounts();
        applyOwnReactionCountVisibility();
        refreshModernReactionUsers();
        applyReactionFollowersOnly();
        scanRetweetMenus();
        scanReactionFollowerSortMenus();
        maybeRestoreScrollAnchor();
        ensureSettingsButton();
        positionModernXControls();
    }

    let scanScheduled = false;

    document.addEventListener('click', rememberRetweetMenuPost, true);
    document.addEventListener(
        'click',
        handleReactionSortMenuClick,
        true
    );

    function scheduleScan() {
        if (scanScheduled) {
            return;
        }

        scanScheduled = true;

        requestAnimationFrame(function () {
            scanScheduled = false;
            scanArticles();
        });
    }

    const observer = new MutationObserver(function (records) {
        applyOtherPostReplyVisibility(true);
        if (!records.some(record => record.type === 'childList')) return;
        const customPopup = document.querySelector(
            '.x-extras-settings-popup'
        );
        const defaultAllPopup = document.querySelector(
            '.x-default-settings-popup'
        );

        // ============================================================
        if (customPopup && defaultAllPopup) closeSettingsPopup();
        if (!customPopup && settingsPreview) {
            Object.assign(settings, settingsPreview);
            settingsPreview = null;
        }

        scheduleScan();
    });

    document.addEventListener('keydown', function (event) {
        if (!(event.ctrlKey && event.shiftKey && event.key.toLowerCase() === 'x')) return;
        const target = event.target;
        if (target && typeof target.closest === 'function' &&
            target.closest('textarea,select,[contenteditable="true"],[role="textbox"],input')) return;
        event.preventDefault();
        event.stopPropagation();
        openSettingsPopup(null);
    }, true);

    document.addEventListener('click', function (event) {
        const popup = document.querySelector('.x-extras-settings-popup');
        const exceptionPopup = document.querySelector(
            '.x-extras-exception-popup'
        );
        if (!popup || popup.contains(event.target) ||
            (exceptionPopup && exceptionPopup.contains(event.target)) ||
            event.target.closest('.x-custom-extras-settings-button')) return;
        closeSettingsPopup();
    });

    observer.observe(document.documentElement, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ['data-href', 'data-index', 'href']
    });

    window.addEventListener('resize', scheduleScan);
    scanArticles();

    setInterval(function () {
        tryFindHistory();
        scanArticles();

        for (
            const button of
            document.querySelectorAll('.x-tweet-direct-button')
        ) {
            refreshButtonStyle(button);
        }
        ensureSettingsButton();
    }, 1000);


    initializeNativeTwemoji();
})();
