/**
 * Hints behind a question mark.
 *
 * A label that explains itself when hovered (a Skill, an Attribute, Defense, an Injury Level, a row in a list…)
 * gets in the way: the hint opens whenever the pointer crosses it. Here every such hint in the system's own
 * windows is moved to a small "?" beside the label, and opens only when that mark is hovered.
 *
 * A control that is only an icon, an image or a field keeps its tooltip, since the tooltip is its name.
 */

const ATTRS = ["tooltip", "tooltipHtml", "tooltipClass", "tooltipDirection"];
const SCOPE = ".spu, .spu-roll, [class^='spu-'], [class*=' spu-']";
const NO_TEXT = new Set(["OPTION", "SELECT", "TEXTAREA", "SCRIPT", "STYLE"]);

/** The first piece of visible text inside an element. */
function firstText(el) {
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  while ( walker.nextNode() ) {
    const node = walker.currentNode;
    if ( node.nodeValue.trim() && !NO_TEXT.has(node.parentElement?.tagName) && !node.parentElement?.closest(".spu-help") ) return node;
  }
  return null;
}

function move(el) {
  if ( el.classList.contains("spu-help") || (el.id === "tooltip") ) return;
  if ( !el.dataset.tooltip && !el.dataset.tooltipHtml ) return;
  if ( !el.closest(SCOPE) || el.closest("#tooltip, .locked-tooltip") ) return;
  if ( ["INPUT", "IMG", "I", "SELECT", "TEXTAREA"].includes(el.tagName) ) return;
  const text = firstText(el);
  // Only an icon inside: the tooltip is the control's name.
  if ( !text ) return;
  const mark = document.createElement("i");
  mark.className = "spu-help";
  mark.textContent = "?";
  mark.setAttribute("aria-hidden", "true");
  for ( const key of ATTRS ) {
    if ( el.dataset[key] === undefined ) continue;
    mark.dataset[key] = el.dataset[key];
    delete el.dataset[key];
  }
  // A click on the mark is not a click on the label it stands beside (which may roll or open something).
  for ( const type of ["click", "pointerdown", "dblclick"] ) mark.addEventListener(type, event => { event.stopPropagation(); event.preventDefault(); });
  text.after(mark);
}

function scan(root) {
  if ( root.nodeType !== Node.ELEMENT_NODE ) return;
  if ( root.matches("[data-tooltip], [data-tooltip-html]") ) move(root);
  for ( const el of root.querySelectorAll("[data-tooltip], [data-tooltip-html]") ) move(el);
}

/** Watch the page and move each hint of the system's windows to its own question mark. */
export function setupHelpMarks() {
  if ( typeof MutationObserver === "undefined" ) return;
  const observer = new MutationObserver(records => {
    for ( const r of records ) {
      if ( r.type === "attributes" ) { if ( r.target.nodeType === Node.ELEMENT_NODE ) move(r.target); }
      else for ( const node of r.addedNodes ) scan(node);
    }
  });
  const start = () => {
    scan(document.body);
    observer.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["data-tooltip", "data-tooltip-html"] });
  };
  if ( document.body ) start();
  else document.addEventListener("DOMContentLoaded", start, { once: true });
}
