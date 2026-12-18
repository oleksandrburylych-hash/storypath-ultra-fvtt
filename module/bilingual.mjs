/**
 * Bilingual game terms: "Athletics (Атлетика)" with the Russian set in smaller type.
 *
 * A term's Russian is written in the language file, and in the names of compendium entries, as
 * "English (\u200bРусский)": an ordinary parenthesis followed by a zero-width space. Wherever such text reaches the
 * page (a sheet, a chat card, a dialog, a tooltip, a sidebar list), the part in parentheses is wrapped in a
 * <span class="spu-ru">. Text that is never reached still reads correctly, since the mark is invisible.
 *
 * Fields the user types in, drop-down options and rich-text editors are left alone.
 */

export const RU_MARK = "(\u200b";
const PATTERN = /\s?\(\u200b([^()]*(?:\([^()]*\)[^()]*)*)\)/g;
const SKIP = new Set(["OPTION", "TEXTAREA", "INPUT", "SCRIPT", "STYLE", "TITLE", "SELECT"]);

/** Put the mark into "English (Русский)" when the parentheses hold Cyrillic and it is not there yet. */
export function markRussian(name) {
  return String(name ?? "").replace(/\((?!\u200b)([^()]*[\u0400-\u04FF][^()]*)\)\s*$/, `${RU_MARK}$1)`);
}

/** The name without its Russian part. */
export function englishOnly(name) {
  return String(name ?? "").replace(PATTERN, "").trim();
}

function skipped(node) {
  for ( let el = node.parentElement; el; el = el.parentElement ) {
    if ( SKIP.has(el.tagName) ) return true;
    if ( el.isContentEditable || (el.tagName === "PROSE-MIRROR") || el.classList.contains("spu-ru") ) return true;
  }
  return false;
}

function convertText(node) {
  const text = node.nodeValue;
  if ( !text.includes(RU_MARK) || skipped(node) ) return;
  const parts = document.createDocumentFragment();
  let last = 0;
  for ( const m of text.matchAll(PATTERN) ) {
    if ( m.index > last ) parts.append(text.slice(last, m.index));
    const span = document.createElement("span");
    span.className = "spu-ru";
    span.textContent = `(${m[1]})`;
    parts.append(" ", span);
    last = m.index + m[0].length;
  }
  if ( !last ) return;
  if ( last < text.length ) parts.append(text.slice(last));
  node.replaceWith(parts);
}

function convert(root) {
  if ( root.nodeType === Node.TEXT_NODE ) return convertText(root);
  if ( (root.nodeType !== Node.ELEMENT_NODE) || !root.textContent.includes(RU_MARK) ) return;
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const found = [];
  while ( walker.nextNode() ) if ( walker.currentNode.nodeValue.includes(RU_MARK) ) found.push(walker.currentNode);
  for ( const node of found ) convertText(node);
}

/** Watch the page and set every marked Russian term in smaller type as it appears. */
export function setupBilingual() {
  if ( typeof MutationObserver === "undefined" ) return;
  const observer = new MutationObserver(records => {
    for ( const r of records ) {
      if ( r.type === "characterData" ) convert(r.target);
      else for ( const node of r.addedNodes ) convert(node);
    }
  });
  const start = () => {
    convert(document.body);
    observer.observe(document.body, { childList: true, subtree: true, characterData: true });
  };
  if ( document.body ) start();
  else document.addEventListener("DOMContentLoaded", start, { once: true });
}
