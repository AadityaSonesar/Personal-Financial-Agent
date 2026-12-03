(globalThis.TURBOPACK||(globalThis.TURBOPACK=[])).push(["object"==typeof document?document.currentScript:void 0,4222,a=>{"use strict";var b=class extends Event{oldState;newState;constructor(a,{oldState:b="",newState:c="",...d}={}){super(a,d),this.oldState=String(b||""),this.newState=String(c||"")}},c=new WeakMap;function d(a,d,e){c.set(a,setTimeout(()=>{c.has(a)&&a.dispatchEvent(new b("toggle",{cancelable:!1,oldState:d,newState:e}))},0))}var e=globalThis.ShadowRoot||function(){},f=globalThis.HTMLDialogElement||function(){},g=new WeakMap,h=new WeakMap,i=new WeakMap;function j(a){return i.get(a)||"hidden"}var k=new WeakMap;function l(a,b){return!("auto"!==a.popover&&"manual"!==a.popover||!a.isConnected||b&&"showing"!==j(a)||!b&&"hidden"!==j(a)||a instanceof f&&a.hasAttribute("open"))&&document.fullscreenElement!==a}function m(a){return a?Array.from(h.get(a.ownerDocument)||[]).indexOf(a)+1:0}function n(a){let b=h.get(a);for(let a of b||[])if(a.isConnected)return a;else b.delete(a);return null}function o(a){return"function"==typeof a.getRootNode?a.getRootNode():a.parentNode?o(a.parentNode):a}function p(a){for(;a;){if(a instanceof HTMLElement&&"auto"===a.popover&&"showing"===i.get(a))return a;if((a=a instanceof Element&&a.assignedSlot||a.parentElement||o(a))instanceof e&&(a=a.host),a instanceof Document)return}}var q=new WeakMap;function r(a){if(!l(a,!1))return;let c=a.ownerDocument;if(!a.dispatchEvent(new b("beforetoggle",{cancelable:!0,oldState:"closed",newState:"open"}))||!l(a,!1))return;let f=!1;if("auto"===a.popover){let b=a.getAttribute("popover");if(u(function(a){let b=new Map,c=0;for(let d of h.get(a.ownerDocument)||[])b.set(d,c),c+=1;b.set(a,c),c+=1;let d=null;return!function(a){let c=p(a);if(null===c)return;let e=b.get(c);(null===d||b.get(d)<e)&&(d=c)}(a.parentElement||o(a)),d}(a)||c,!1,!0),b!==a.getAttribute("popover")||!l(a,!1))return}n(c)||(f=!0),q.delete(a);let j=c.activeElement;a.classList.add(":popover-open"),i.set(a,"showing"),g.has(c)||g.set(c,new Set),g.get(c).add(a),(function(a){if(a.shadowRoot&&!0!==a.shadowRoot.delegatesFocus)return null;let b=a;b.shadowRoot&&(b=b.shadowRoot);let c=b.querySelector("[autofocus]");if(c)return c;for(let a of b.querySelectorAll("slot"))for(let b of a.assignedElements({flatten:!0}))if(b.hasAttribute("autofocus"))return b;else if(c=b.querySelector("[autofocus]"))return c;let d=a.ownerDocument.createTreeWalker(b,NodeFilter.SHOW_ELEMENT),f=d.currentNode;for(;f;){var g;if(!((g=f).hidden||g instanceof e||(g instanceof HTMLButtonElement||g instanceof HTMLInputElement||g instanceof HTMLSelectElement||g instanceof HTMLTextAreaElement||g instanceof HTMLOptGroupElement||g instanceof HTMLOptionElement||g instanceof HTMLFieldSetElement)&&g.disabled||g instanceof HTMLInputElement&&"hidden"===g.type||g instanceof HTMLAnchorElement&&""===g.href)&&"number"==typeof g.tabIndex&&-1!==g.tabIndex)return f;f=d.nextNode()}})(a)?.focus(),"auto"===a.popover&&(h.has(c)||h.set(c,new Set),h.get(c).add(a),y(k.get(a),!0)),f&&j&&"auto"===a.popover&&q.set(a,j),d(a,"closed","open")}function s(a,c=!1,e=!1){if(!l(a,!0))return;let f=a.ownerDocument;if("auto"===a.popover&&(u(a,c,e),!l(a,!0))||(y(k.get(a),!1),k.delete(a),e&&(a.dispatchEvent(new b("beforetoggle",{oldState:"open",newState:"closed"})),!l(a,!0))))return;g.get(f)?.delete(a),h.get(f)?.delete(a),a.classList.remove(":popover-open"),i.set(a,"hidden"),e&&d(a,"open","closed");let j=q.get(a);j&&(q.delete(a),c&&j.focus())}function t(a,b=!1,c=!1){let d=n(a);for(;d;)s(d,b,c),d=n(a)}function u(a,b,c){let d=a.ownerDocument||a;if(a instanceof Document)return t(d,b,c);let e=null,f=!1;for(let b of h.get(d)||[])if(b===a)f=!0;else if(f){e=b;break}if(!f)return t(d,b,c);for(;e&&"showing"===j(e)&&h.get(d)?.size;)s(e,b,c)}var v=new WeakMap;function w(a){let b,c;if(!a.isTrusted)return;let d=a.composedPath()[0];if(!d)return;let f=d.ownerDocument;if(!n(f))return;let g=(b=p(d),c=function(a){for(;a;){let b=a.popoverTargetElement;if(b instanceof HTMLElement)return b;if((a=a.parentElement||o(a))instanceof e&&(a=a.host),a instanceof Document)return}}(d),m(b)>m(c)?b:c);if(g&&"pointerdown"===a.type)v.set(f,g);else if("pointerup"===a.type){let a=v.get(f)===g;v.delete(f),a&&u(g||f,!1,!0)}}var x=new WeakMap;function y(a,b=!1){if(!a)return;x.has(a)||x.set(a,a.getAttribute("aria-expanded"));let c=a.popoverTargetElement;if(c instanceof HTMLElement&&"auto"===c.popover)a.setAttribute("aria-expanded",String(b));else{let b=x.get(a);b?a.setAttribute("aria-expanded",b):a.removeAttribute("aria-expanded")}}var z=globalThis.ShadowRoot||function(){};function A(a,b,c){let d=a[b];Object.defineProperty(a,b,{value(a){return d.call(this,c(a))}})}var B=/(^|[^\\]):popover-open\b/g,C=null;function D(a){let b,c=(b="function"==typeof globalThis.CSSLayerBlockRule,`
${b?"@layer popover-polyfill {":""}
  :where([popover]) {
    position: fixed;
    z-index: 2147483647;
    inset: 0;
    padding: 0.25em;
    width: fit-content;
    height: fit-content;
    border-width: initial;
    border-color: initial;
    border-image: initial;
    border-style: solid;
    background-color: canvas;
    color: canvastext;
    overflow: auto;
    margin: auto;
  }

  :where([popover]:not(.\\:popover-open)) {
    display: none;
  }

  :where(dialog[popover].\\:popover-open) {
    display: block;
  }

  :where(dialog[popover][open]) {
    display: revert;
  }

  :where([anchor].\\:popover-open) {
    inset: auto;
  }

  :where([anchor]:popover-open) {
    inset: auto;
  }

  @supports not (background-color: canvas) {
    :where([popover]) {
      background-color: white;
      color: black;
    }
  }

  @supports (width: -moz-fit-content) {
    :where([popover]) {
      width: -moz-fit-content;
      height: -moz-fit-content;
    }
  }

  @supports not (inset: 0) {
    :where([popover]) {
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
    }
  }
${b?"}":""}
`);if(null===C)try{(C=new CSSStyleSheet).replaceSync(c)}catch{C=!1}if(!1===C){let b=document.createElement("style");b.textContent=c,a instanceof Document?a.head.prepend(b):a.prepend(b)}else a.adoptedStyleSheets=[C,...a.adoptedStyleSheets]}"u">typeof HTMLElement&&"object"==typeof HTMLElement.prototype&&"popover"in HTMLElement.prototype||function(){var a;if("u"<typeof window)return;function c(a){return a?.includes(":popover-open")&&(a=a.replace(B,"$1.\\:popover-open")),a}window.ToggleEvent=window.ToggleEvent||b,A(Document.prototype,"querySelector",c),A(Document.prototype,"querySelectorAll",c),A(Element.prototype,"querySelector",c),A(Element.prototype,"querySelectorAll",c),A(Element.prototype,"matches",c),A(Element.prototype,"closest",c),A(DocumentFragment.prototype,"querySelectorAll",c),Object.defineProperties(HTMLElement.prototype,{popover:{enumerable:!0,configurable:!0,get(){if(!this.hasAttribute("popover"))return null;let a=(this.getAttribute("popover")||"").toLowerCase();return""===a||"auto"==a?"auto":"manual"},set(a){null===a?this.removeAttribute("popover"):this.setAttribute("popover",a)}},showPopover:{enumerable:!0,configurable:!0,value(){r(this)}},hidePopover:{enumerable:!0,configurable:!0,value(){s(this,!0,!0)}},togglePopover:{enumerable:!0,configurable:!0,value(a){"showing"===i.get(this)&&void 0===a||!1===a?s(this,!0,!0):(void 0===a||!0===a)&&r(this)}}});let d=Element.prototype.attachShadow;d&&Object.defineProperties(Element.prototype,{attachShadow:{enumerable:!0,configurable:!0,writable:!0,value(a){let b=d.call(this,a);return D(b),b}}});let e=HTMLElement.prototype.attachInternals;e&&Object.defineProperties(HTMLElement.prototype,{attachInternals:{enumerable:!0,configurable:!0,writable:!0,value(){let a=e.call(this);return a.shadowRoot&&D(a.shadowRoot),a}}});let f=new WeakMap;function g(a){Object.defineProperties(a.prototype,{popoverTargetElement:{enumerable:!0,configurable:!0,set(a){if(null===a)this.removeAttribute("popovertarget"),f.delete(this);else if(a instanceof Element)this.setAttribute("popovertarget",""),f.set(this,a);else throw TypeError("popoverTargetElement must be an element or null")},get(){if("button"!==this.localName&&"input"!==this.localName||"input"===this.localName&&"reset"!==this.type&&"image"!==this.type&&"button"!==this.type||this.disabled||this.form&&"submit"===this.type)return null;let a=f.get(this);if(a&&a.isConnected)return a;if(a&&!a.isConnected)return f.delete(this),null;let b=o(this),c=this.getAttribute("popovertarget");return(b instanceof Document||b instanceof z)&&c&&b.getElementById(c)||null}},popoverTargetAction:{enumerable:!0,configurable:!0,get(){let a=(this.getAttribute("popovertargetaction")||"").toLowerCase();return"show"===a||"hide"===a?a:"toggle"},set(a){this.setAttribute("popovertargetaction",a)}}})}g(HTMLButtonElement),g(HTMLInputElement);(a=document).addEventListener("click",a=>{let b=a.composedPath(),c=b[0];if(!(c instanceof Element)||c?.shadowRoot)return;let d=o(c);if(!(d instanceof z||d instanceof Document))return;let e=b.find(a=>a.matches?.("[popovertargetaction],[popovertarget]"));if(e){!function(a){let b=a.popoverTargetElement;if(!(b instanceof HTMLElement))return;let c=j(b);"show"===a.popoverTargetAction&&"showing"===c||("hide"!==a.popoverTargetAction||"hidden"!==c)&&("showing"===c?s(b,!0,!0):l(b,!1)&&(k.set(b,a),r(b)))}(e),a.preventDefault();return}}),a.addEventListener("keydown",a=>{let b=a.key,c=a.target;!a.defaultPrevented&&c&&("Escape"===b||"Esc"===b)&&u(c.ownerDocument,!0,!0)}),a.addEventListener("pointerdown",w),a.addEventListener("pointerup",w),D(document)}(),a.s([])}]);