/* AFLĀK custom geometric glyphs — SVG sprite renderer (no font files required). */
(() => {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg';
  const XLINK = 'http://www.w3.org/1999/xlink';
  const SPRITE = 'assets/icons/aflak-glyphs.svg#';
  const MAP = {
    57345: "g-e001",
    57346: "g-e002",
    57347: "g-e003",
    57348: "g-e004",
    57349: "g-e005",
    57350: "g-e006",
    57351: "g-e007",
    57352: "g-e008",
    57353: "g-e009",
    57354: "g-e00a",
    57355: "g-e00b",
    57356: "g-e00c",
    57357: "g-e00d",
    57358: "g-e00e",
    57359: "g-e00f",
    57360: "g-e010",
    57361: "g-e011",
    57362: "g-e012",
    57363: "g-e013",
    57364: "g-e014",
    57365: "g-e015",
    57366: "g-e016",
    57367: "g-e017",
    57368: "g-e018",
    57369: "g-e019",
    57370: "g-e01a",
    57371: "g-e01b",
    57372: "g-e01c",
    57373: "g-e01d",
    57374: "g-e01e",
    57375: "g-e01f",
    57376: "g-e020",
    57377: "g-e021",
    57378: "g-e022"
  };
  function makeGlyph(id) {
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('class', 'aflak-svg-glyph');
    svg.setAttribute('viewBox', '0 0 1000 1000');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
    const use = document.createElementNS(NS, 'use');
    const href = SPRITE + id;
    use.setAttribute('href', href);
    use.setAttributeNS(XLINK, 'xlink:href', href);
    svg.appendChild(use);
    return svg;
  }
  function processTextNode(node) {
    const value = node.nodeValue || '';
    if (!/[\uE000-\uF8FF]/.test(value) || !node.parentNode) return;
    const fragment = document.createDocumentFragment();
    let start = 0;
    for (let i = 0; i < value.length; i++) {
      const cp = value.codePointAt(i);
      const id = MAP[cp];
      if (!id) continue;
      if (i > start) fragment.appendChild(document.createTextNode(value.slice(start, i)));
      fragment.appendChild(makeGlyph(id));
      start = i + 1;
    }
    if (start < value.length) fragment.appendChild(document.createTextNode(value.slice(start)));
    node.parentNode.replaceChild(fragment, node);
  }
  function scan(node) {
    if (!node) return;
    if (node.nodeType === Node.TEXT_NODE) { processTextNode(node); return; }
    if (node.nodeType !== Node.ELEMENT_NODE && node.nodeType !== Node.DOCUMENT_NODE) return;
    if (node.nodeType === Node.ELEMENT_NODE && /^(SCRIPT|STYLE|TEXTAREA|INPUT|OPTION)$/i.test(node.tagName)) return;
    const walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT, {
      acceptNode(textNode) {
        const parent = textNode.parentElement;
        if (!parent || parent.closest('script,style,textarea,input,option')) return NodeFilter.FILTER_REJECT;
        return /[\uE000-\uF8FF]/.test(textNode.nodeValue || '') ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
      }
    });
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(processTextNode);
  }
  function boot() {
    scan(document.body);
    const observer = new MutationObserver(records => {
      for (const record of records) {
        if (record.type === 'characterData') processTextNode(record.target);
        for (const node of record.addedNodes || []) scan(node);
      }
    });
    observer.observe(document.body, { subtree: true, childList: true, characterData: true });
  }
  if (document.body) boot();
  else document.addEventListener('DOMContentLoaded', boot, { once: true });
})();
