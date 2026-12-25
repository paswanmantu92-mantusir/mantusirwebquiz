/* Online Hindi translation (MyMemory), always on. */
(() => {
  const cache = new Map();
  window.bpscTranslate = async function(value) {
    const s = String(value || '').trim();
    if (!s) return null;
    if (cache.has(s)) return cache.get(s);
    // MyMemory limits each query to 500 bytes; split at word boundaries.
    const enc = new TextEncoder();
    const chunks = []; let chunk = '';
    for (const word of s.split(/\s+/)) {
      if (enc.encode(word).length > 480) return null;
      const next = chunk ? chunk + ' ' + word : word;
      if (enc.encode(next).length > 480) { chunks.push(chunk); chunk = word; }
      else chunk = next;
    }
    if (chunk) chunks.push(chunk);
    try {
      const translated = [];
      for (const part of chunks) {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 15000);
        let response;
        try { response = await fetch('https://api.mymemory.translated.net/get?q=' + encodeURIComponent(part) + '&langpair=en%7Chi', {signal: controller.signal, credentials: 'omit', referrerPolicy: 'no-referrer'}); }
        finally { clearTimeout(timeout); }
        if (!response.ok) throw new Error('Translation service unavailable');
        const data = await response.json();
        if (Number(data.responseStatus) !== 200 || !data.responseData?.translatedText) throw new Error('Translation unavailable or quota exceeded');
        const result = document.createElement('textarea');
        result.innerHTML = data.responseData.translatedText;
        translated.push(result.value);
      }
      const result = translated.join(' ');
      if (cache.size > 500) cache.clear();
      cache.set(s, result);
      return result;
    } catch (e) {
      return null;
    }
  };
  // A browser adapter for the existing asynchronous translation callbacks.
  window.AndroidBpscTranslator = { translate(text, id) {
    window.bpscTranslate(text).then(result => window.__bpscTranslationResult?.(id, result, result ? null : 'unavailable'));
  }};
})();
