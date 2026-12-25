/*! doors-card 1.0.0 | MIT License */
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __decorateClass = (decorators, target, key, kind) => {
  var result = kind > 1 ? void 0 : kind ? __getOwnPropDesc(target, key) : target;
  for (var i5 = decorators.length - 1, decorator; i5 >= 0; i5--)
    if (decorator = decorators[i5])
      result = (kind ? decorator(target, key, result) : decorator(result)) || result;
  if (kind && result) __defProp(target, key, result);
  return result;
};

// node_modules/@lit/reactive-element/css-tag.js
var t = globalThis;
var e = t.ShadowRoot && (void 0 === t.ShadyCSS || t.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype;
var s = /* @__PURE__ */ Symbol();
var o = /* @__PURE__ */ new WeakMap();
var n = class {
  constructor(t3, e5, o6) {
    if (this._$cssResult$ = true, o6 !== s) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
    this.cssText = t3, this.t = e5;
  }
  get styleSheet() {
    let t3 = this.o;
    const s4 = this.t;
    if (e && void 0 === t3) {
      const e5 = void 0 !== s4 && 1 === s4.length;
      e5 && (t3 = o.get(s4)), void 0 === t3 && ((this.o = t3 = new CSSStyleSheet()).replaceSync(this.cssText), e5 && o.set(s4, t3));
    }
    return t3;
  }
  toString() {
    return this.cssText;
  }
};
var r = (t3) => new n("string" == typeof t3 ? t3 : t3 + "", void 0, s);
var i = (t3, ...e5) => {
  const o6 = 1 === t3.length ? t3[0] : e5.reduce((e6, s4, o7) => e6 + ((t4) => {
    if (true === t4._$cssResult$) return t4.cssText;
    if ("number" == typeof t4) return t4;
    throw Error("Value passed to 'css' function must be a 'css' function result: " + t4 + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
  })(s4) + t3[o7 + 1], t3[0]);
  return new n(o6, t3, s);
};
var S = (s4, o6) => {
  if (e) s4.adoptedStyleSheets = o6.map((t3) => t3 instanceof CSSStyleSheet ? t3 : t3.styleSheet);
  else for (const e5 of o6) {
    const o7 = document.createElement("style"), n5 = t.litNonce;
    void 0 !== n5 && o7.setAttribute("nonce", n5), o7.textContent = e5.cssText, s4.appendChild(o7);
  }
};
var c = e ? (t3) => t3 : (t3) => t3 instanceof CSSStyleSheet ? ((t4) => {
  let e5 = "";
  for (const s4 of t4.cssRules) e5 += s4.cssText;
  return r(e5);
})(t3) : t3;

// node_modules/@lit/reactive-element/reactive-element.js
var { is: i2, defineProperty: e2, getOwnPropertyDescriptor: h, getOwnPropertyNames: r2, getOwnPropertySymbols: o2, getPrototypeOf: n2 } = Object;
var a = globalThis;
var c2 = a.trustedTypes;
var l = c2 ? c2.emptyScript : "";
var p = a.reactiveElementPolyfillSupport;
var d = (t3, s4) => t3;
var u = { toAttribute(t3, s4) {
  switch (s4) {
    case Boolean:
      t3 = t3 ? l : null;
      break;
    case Object:
    case Array:
      t3 = null == t3 ? t3 : JSON.stringify(t3);
  }
  return t3;
}, fromAttribute(t3, s4) {
  let i5 = t3;
  switch (s4) {
    case Boolean:
      i5 = null !== t3;
      break;
    case Number:
      i5 = null === t3 ? null : Number(t3);
      break;
    case Object:
    case Array:
      try {
        i5 = JSON.parse(t3);
      } catch (t4) {
        i5 = null;
      }
  }
  return i5;
} };
var f = (t3, s4) => !i2(t3, s4);
var b = { attribute: true, type: String, converter: u, reflect: false, useDefault: false, hasChanged: f };
Symbol.metadata ?? (Symbol.metadata = /* @__PURE__ */ Symbol("metadata")), a.litPropertyMetadata ?? (a.litPropertyMetadata = /* @__PURE__ */ new WeakMap());
var y = class extends HTMLElement {
  static addInitializer(t3) {
    this._$Ei(), (this.l ?? (this.l = [])).push(t3);
  }
  static get observedAttributes() {
    return this.finalize(), this._$Eh && [...this._$Eh.keys()];
  }
  static createProperty(t3, s4 = b) {
    if (s4.state && (s4.attribute = false), this._$Ei(), this.prototype.hasOwnProperty(t3) && ((s4 = Object.create(s4)).wrapped = true), this.elementProperties.set(t3, s4), !s4.noAccessor) {
      const i5 = /* @__PURE__ */ Symbol(), h3 = this.getPropertyDescriptor(t3, i5, s4);
      void 0 !== h3 && e2(this.prototype, t3, h3);
    }
  }
  static getPropertyDescriptor(t3, s4, i5) {
    const { get: e5, set: r6 } = h(this.prototype, t3) ?? { get() {
      return this[s4];
    }, set(t4) {
      this[s4] = t4;
    } };
    return { get: e5, set(s5) {
      const h3 = e5?.call(this);
      r6?.call(this, s5), this.requestUpdate(t3, h3, i5);
    }, configurable: true, enumerable: true };
  }
  static getPropertyOptions(t3) {
    return this.elementProperties.get(t3) ?? b;
  }
  static _$Ei() {
    if (this.hasOwnProperty(d("elementProperties"))) return;
    const t3 = n2(this);
    t3.finalize(), void 0 !== t3.l && (this.l = [...t3.l]), this.elementProperties = new Map(t3.elementProperties);
  }
  static finalize() {
    if (this.hasOwnProperty(d("finalized"))) return;
    if (this.finalized = true, this._$Ei(), this.hasOwnProperty(d("properties"))) {
      const t4 = this.properties, s4 = [...r2(t4), ...o2(t4)];
      for (const i5 of s4) this.createProperty(i5, t4[i5]);
    }
    const t3 = this[Symbol.metadata];
    if (null !== t3) {
      const s4 = litPropertyMetadata.get(t3);
      if (void 0 !== s4) for (const [t4, i5] of s4) this.elementProperties.set(t4, i5);
    }
    this._$Eh = /* @__PURE__ */ new Map();
    for (const [t4, s4] of this.elementProperties) {
      const i5 = this._$Eu(t4, s4);
      void 0 !== i5 && this._$Eh.set(i5, t4);
    }
    this.elementStyles = this.finalizeStyles(this.styles);
  }
  static finalizeStyles(s4) {
    const i5 = [];
    if (Array.isArray(s4)) {
      const e5 = new Set(s4.flat(1 / 0).reverse());
      for (const s5 of e5) i5.unshift(c(s5));
    } else void 0 !== s4 && i5.push(c(s4));
    return i5;
  }
  static _$Eu(t3, s4) {
    const i5 = s4.attribute;
    return false === i5 ? void 0 : "string" == typeof i5 ? i5 : "string" == typeof t3 ? t3.toLowerCase() : void 0;
  }
  constructor() {
    super(), this._$Ep = void 0, this.isUpdatePending = false, this.hasUpdated = false, this._$Em = null, this._$Ev();
  }
  _$Ev() {
    this._$ES = new Promise((t3) => this.enableUpdating = t3), this._$AL = /* @__PURE__ */ new Map(), this._$E_(), this.requestUpdate(), this.constructor.l?.forEach((t3) => t3(this));
  }
  addController(t3) {
    (this._$EO ?? (this._$EO = /* @__PURE__ */ new Set())).add(t3), void 0 !== this.renderRoot && this.isConnected && t3.hostConnected?.();
  }
  removeController(t3) {
    this._$EO?.delete(t3);
  }
  _$E_() {
    const t3 = /* @__PURE__ */ new Map(), s4 = this.constructor.elementProperties;
    for (const i5 of s4.keys()) this.hasOwnProperty(i5) && (t3.set(i5, this[i5]), delete this[i5]);
    t3.size > 0 && (this._$Ep = t3);
  }
  createRenderRoot() {
    const t3 = this.shadowRoot ?? this.attachShadow(this.constructor.shadowRootOptions);
    return S(t3, this.constructor.elementStyles), t3;
  }
  connectedCallback() {
    this.renderRoot ?? (this.renderRoot = this.createRenderRoot()), this.enableUpdating(true), this._$EO?.forEach((t3) => t3.hostConnected?.());
  }
  enableUpdating(t3) {
  }
  disconnectedCallback() {
    this._$EO?.forEach((t3) => t3.hostDisconnected?.());
  }
  attributeChangedCallback(t3, s4, i5) {
    this._$AK(t3, i5);
  }
  _$ET(t3, s4) {
    const i5 = this.constructor.elementProperties.get(t3), e5 = this.constructor._$Eu(t3, i5);
    if (void 0 !== e5 && true === i5.reflect) {
      const h3 = (void 0 !== i5.converter?.toAttribute ? i5.converter : u).toAttribute(s4, i5.type);
      this._$Em = t3, null == h3 ? this.removeAttribute(e5) : this.setAttribute(e5, h3), this._$Em = null;
    }
  }
  _$AK(t3, s4) {
    const i5 = this.constructor, e5 = i5._$Eh.get(t3);
    if (void 0 !== e5 && this._$Em !== e5) {
      const t4 = i5.getPropertyOptions(e5), h3 = "function" == typeof t4.converter ? { fromAttribute: t4.converter } : void 0 !== t4.converter?.fromAttribute ? t4.converter : u;
      this._$Em = e5;
      const r6 = h3.fromAttribute(s4, t4.type);
      this[e5] = r6 ?? this._$Ej?.get(e5) ?? r6, this._$Em = null;
    }
  }
  requestUpdate(t3, s4, i5, e5 = false, h3) {
    if (void 0 !== t3) {
      const r6 = this.constructor;
      if (false === e5 && (h3 = this[t3]), i5 ?? (i5 = r6.getPropertyOptions(t3)), !((i5.hasChanged ?? f)(h3, s4) || i5.useDefault && i5.reflect && h3 === this._$Ej?.get(t3) && !this.hasAttribute(r6._$Eu(t3, i5)))) return;
      this.C(t3, s4, i5);
    }
    false === this.isUpdatePending && (this._$ES = this._$EP());
  }
  C(t3, s4, { useDefault: i5, reflect: e5, wrapped: h3 }, r6) {
    i5 && !(this._$Ej ?? (this._$Ej = /* @__PURE__ */ new Map())).has(t3) && (this._$Ej.set(t3, r6 ?? s4 ?? this[t3]), true !== h3 || void 0 !== r6) || (this._$AL.has(t3) || (this.hasUpdated || i5 || (s4 = void 0), this._$AL.set(t3, s4)), true === e5 && this._$Em !== t3 && (this._$Eq ?? (this._$Eq = /* @__PURE__ */ new Set())).add(t3));
  }
  async _$EP() {
    this.isUpdatePending = true;
    try {
      await this._$ES;
    } catch (t4) {
      Promise.reject(t4);
    }
    const t3 = this.scheduleUpdate();
    return null != t3 && await t3, !this.isUpdatePending;
  }
  scheduleUpdate() {
    return this.performUpdate();
  }
  performUpdate() {
    if (!this.isUpdatePending) return;
    if (!this.hasUpdated) {
      if (this.renderRoot ?? (this.renderRoot = this.createRenderRoot()), this._$Ep) {
        for (const [t5, s5] of this._$Ep) this[t5] = s5;
        this._$Ep = void 0;
      }
      const t4 = this.constructor.elementProperties;
      if (t4.size > 0) for (const [s5, i5] of t4) {
        const { wrapped: t5 } = i5, e5 = this[s5];
        true !== t5 || this._$AL.has(s5) || void 0 === e5 || this.C(s5, void 0, i5, e5);
      }
    }
    let t3 = false;
    const s4 = this._$AL;
    try {
      t3 = this.shouldUpdate(s4), t3 ? (this.willUpdate(s4), this._$EO?.forEach((t4) => t4.hostUpdate?.()), this.update(s4)) : this._$EM();
    } catch (s5) {
      throw t3 = false, this._$EM(), s5;
    }
    t3 && this._$AE(s4);
  }
  willUpdate(t3) {
  }
  _$AE(t3) {
    this._$EO?.forEach((t4) => t4.hostUpdated?.()), this.hasUpdated || (this.hasUpdated = true, this.firstUpdated(t3)), this.updated(t3);
  }
  _$EM() {
    this._$AL = /* @__PURE__ */ new Map(), this.isUpdatePending = false;
  }
  get updateComplete() {
    return this.getUpdateComplete();
  }
  getUpdateComplete() {
    return this._$ES;
  }
  shouldUpdate(t3) {
    return true;
  }
  update(t3) {
    this._$Eq && (this._$Eq = this._$Eq.forEach((t4) => this._$ET(t4, this[t4]))), this._$EM();
  }
  updated(t3) {
  }
  firstUpdated(t3) {
  }
};
y.elementStyles = [], y.shadowRootOptions = { mode: "open" }, y[d("elementProperties")] = /* @__PURE__ */ new Map(), y[d("finalized")] = /* @__PURE__ */ new Map(), p?.({ ReactiveElement: y }), (a.reactiveElementVersions ?? (a.reactiveElementVersions = [])).push("2.1.2");

// node_modules/lit-html/lit-html.js
var t2 = globalThis;
var i3 = (t3) => t3;
var s2 = t2.trustedTypes;
var e3 = s2 ? s2.createPolicy("lit-html", { createHTML: (t3) => t3 }) : void 0;
var h2 = "$lit$";
var o3 = `lit$${Math.random().toFixed(9).slice(2)}$`;
var n3 = "?" + o3;
var r3 = `<${n3}>`;
var l2 = document;
var c3 = () => l2.createComment("");
var a2 = (t3) => null === t3 || "object" != typeof t3 && "function" != typeof t3;
var u2 = Array.isArray;
var d2 = (t3) => u2(t3) || "function" == typeof t3?.[Symbol.iterator];
var f2 = "[ 	\n\f\r]";
var v = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g;
var _ = /-->/g;
var m = />/g;
var p2 = RegExp(`>|${f2}(?:([^\\s"'>=/]+)(${f2}*=${f2}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`, "g");
var g = /'/g;
var $ = /"/g;
var y2 = /^(?:script|style|textarea|title)$/i;
var x = (t3) => (i5, ...s4) => ({ _$litType$: t3, strings: i5, values: s4 });
var b2 = x(1);
var w = x(2);
var T = x(3);
var E = /* @__PURE__ */ Symbol.for("lit-noChange");
var A = /* @__PURE__ */ Symbol.for("lit-nothing");
var C = /* @__PURE__ */ new WeakMap();
var P = l2.createTreeWalker(l2, 129);
function V(t3, i5) {
  if (!u2(t3) || !t3.hasOwnProperty("raw")) throw Error("invalid template strings array");
  return void 0 !== e3 ? e3.createHTML(i5) : i5;
}
var N = (t3, i5) => {
  const s4 = t3.length - 1, e5 = [];
  let n5, l3 = 2 === i5 ? "<svg>" : 3 === i5 ? "<math>" : "", c4 = v;
  for (let i6 = 0; i6 < s4; i6++) {
    const s5 = t3[i6];
    let a3, u3, d3 = -1, f3 = 0;
    for (; f3 < s5.length && (c4.lastIndex = f3, u3 = c4.exec(s5), null !== u3); ) f3 = c4.lastIndex, c4 === v ? "!--" === u3[1] ? c4 = _ : void 0 !== u3[1] ? c4 = m : void 0 !== u3[2] ? (y2.test(u3[2]) && (n5 = RegExp("</" + u3[2], "g")), c4 = p2) : void 0 !== u3[3] && (c4 = p2) : c4 === p2 ? ">" === u3[0] ? (c4 = n5 ?? v, d3 = -1) : void 0 === u3[1] ? d3 = -2 : (d3 = c4.lastIndex - u3[2].length, a3 = u3[1], c4 = void 0 === u3[3] ? p2 : '"' === u3[3] ? $ : g) : c4 === $ || c4 === g ? c4 = p2 : c4 === _ || c4 === m ? c4 = v : (c4 = p2, n5 = void 0);
    const x2 = c4 === p2 && t3[i6 + 1].startsWith("/>") ? " " : "";
    l3 += c4 === v ? s5 + r3 : d3 >= 0 ? (e5.push(a3), s5.slice(0, d3) + h2 + s5.slice(d3) + o3 + x2) : s5 + o3 + (-2 === d3 ? i6 : x2);
  }
  return [V(t3, l3 + (t3[s4] || "<?>") + (2 === i5 ? "</svg>" : 3 === i5 ? "</math>" : "")), e5];
};
var S2 = class _S {
  constructor({ strings: t3, _$litType$: i5 }, e5) {
    let r6;
    this.parts = [];
    let l3 = 0, a3 = 0;
    const u3 = t3.length - 1, d3 = this.parts, [f3, v2] = N(t3, i5);
    if (this.el = _S.createElement(f3, e5), P.currentNode = this.el.content, 2 === i5 || 3 === i5) {
      const t4 = this.el.content.firstChild;
      t4.replaceWith(...t4.childNodes);
    }
    for (; null !== (r6 = P.nextNode()) && d3.length < u3; ) {
      if (1 === r6.nodeType) {
        if (r6.hasAttributes()) for (const t4 of r6.getAttributeNames()) if (t4.endsWith(h2)) {
          const i6 = v2[a3++], s4 = r6.getAttribute(t4).split(o3), e6 = /([.?@])?(.*)/.exec(i6);
          d3.push({ type: 1, index: l3, name: e6[2], strings: s4, ctor: "." === e6[1] ? I : "?" === e6[1] ? L : "@" === e6[1] ? z : H }), r6.removeAttribute(t4);
        } else t4.startsWith(o3) && (d3.push({ type: 6, index: l3 }), r6.removeAttribute(t4));
        if (y2.test(r6.tagName)) {
          const t4 = r6.textContent.split(o3), i6 = t4.length - 1;
          if (i6 > 0) {
            r6.textContent = s2 ? s2.emptyScript : "";
            for (let s4 = 0; s4 < i6; s4++) r6.append(t4[s4], c3()), P.nextNode(), d3.push({ type: 2, index: ++l3 });
            r6.append(t4[i6], c3());
          }
        }
      } else if (8 === r6.nodeType) if (r6.data === n3) d3.push({ type: 2, index: l3 });
      else {
        let t4 = -1;
        for (; -1 !== (t4 = r6.data.indexOf(o3, t4 + 1)); ) d3.push({ type: 7, index: l3 }), t4 += o3.length - 1;
      }
      l3++;
    }
  }
  static createElement(t3, i5) {
    const s4 = l2.createElement("template");
    return s4.innerHTML = t3, s4;
  }
};
function M(t3, i5, s4 = t3, e5) {
  if (i5 === E) return i5;
  let h3 = void 0 !== e5 ? s4._$Co?.[e5] : s4._$Cl;
  const o6 = a2(i5) ? void 0 : i5._$litDirective$;
  return h3?.constructor !== o6 && (h3?._$AO?.(false), void 0 === o6 ? h3 = void 0 : (h3 = new o6(t3), h3._$AT(t3, s4, e5)), void 0 !== e5 ? (s4._$Co ?? (s4._$Co = []))[e5] = h3 : s4._$Cl = h3), void 0 !== h3 && (i5 = M(t3, h3._$AS(t3, i5.values), h3, e5)), i5;
}
var R = class {
  constructor(t3, i5) {
    this._$AV = [], this._$AN = void 0, this._$AD = t3, this._$AM = i5;
  }
  get parentNode() {
    return this._$AM.parentNode;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  u(t3) {
    const { el: { content: i5 }, parts: s4 } = this._$AD, e5 = (t3?.creationScope ?? l2).importNode(i5, true);
    P.currentNode = e5;
    let h3 = P.nextNode(), o6 = 0, n5 = 0, r6 = s4[0];
    for (; void 0 !== r6; ) {
      if (o6 === r6.index) {
        let i6;
        2 === r6.type ? i6 = new k(h3, h3.nextSibling, this, t3) : 1 === r6.type ? i6 = new r6.ctor(h3, r6.name, r6.strings, this, t3) : 6 === r6.type && (i6 = new Z(h3, this, t3)), this._$AV.push(i6), r6 = s4[++n5];
      }
      o6 !== r6?.index && (h3 = P.nextNode(), o6++);
    }
    return P.currentNode = l2, e5;
  }
  p(t3) {
    let i5 = 0;
    for (const s4 of this._$AV) void 0 !== s4 && (void 0 !== s4.strings ? (s4._$AI(t3, s4, i5), i5 += s4.strings.length - 2) : s4._$AI(t3[i5])), i5++;
  }
};
var k = class _k {
  get _$AU() {
    return this._$AM?._$AU ?? this._$Cv;
  }
  constructor(t3, i5, s4, e5) {
    this.type = 2, this._$AH = A, this._$AN = void 0, this._$AA = t3, this._$AB = i5, this._$AM = s4, this.options = e5, this._$Cv = e5?.isConnected ?? true;
  }
  get parentNode() {
    let t3 = this._$AA.parentNode;
    const i5 = this._$AM;
    return void 0 !== i5 && 11 === t3?.nodeType && (t3 = i5.parentNode), t3;
  }
  get startNode() {
    return this._$AA;
  }
  get endNode() {
    return this._$AB;
  }
  _$AI(t3, i5 = this) {
    t3 = M(this, t3, i5), a2(t3) ? t3 === A || null == t3 || "" === t3 ? (this._$AH !== A && this._$AR(), this._$AH = A) : t3 !== this._$AH && t3 !== E && this._(t3) : void 0 !== t3._$litType$ ? this.$(t3) : void 0 !== t3.nodeType ? this.T(t3) : d2(t3) ? this.k(t3) : this._(t3);
  }
  O(t3) {
    return this._$AA.parentNode.insertBefore(t3, this._$AB);
  }
  T(t3) {
    this._$AH !== t3 && (this._$AR(), this._$AH = this.O(t3));
  }
  _(t3) {
    this._$AH !== A && a2(this._$AH) ? this._$AA.nextSibling.data = t3 : this.T(l2.createTextNode(t3)), this._$AH = t3;
  }
  $(t3) {
    const { values: i5, _$litType$: s4 } = t3, e5 = "number" == typeof s4 ? this._$AC(t3) : (void 0 === s4.el && (s4.el = S2.createElement(V(s4.h, s4.h[0]), this.options)), s4);
    if (this._$AH?._$AD === e5) this._$AH.p(i5);
    else {
      const t4 = new R(e5, this), s5 = t4.u(this.options);
      t4.p(i5), this.T(s5), this._$AH = t4;
    }
  }
  _$AC(t3) {
    let i5 = C.get(t3.strings);
    return void 0 === i5 && C.set(t3.strings, i5 = new S2(t3)), i5;
  }
  k(t3) {
    u2(this._$AH) || (this._$AH = [], this._$AR());
    const i5 = this._$AH;
    let s4, e5 = 0;
    for (const h3 of t3) e5 === i5.length ? i5.push(s4 = new _k(this.O(c3()), this.O(c3()), this, this.options)) : s4 = i5[e5], s4._$AI(h3), e5++;
    e5 < i5.length && (this._$AR(s4 && s4._$AB.nextSibling, e5), i5.length = e5);
  }
  _$AR(t3 = this._$AA.nextSibling, s4) {
    for (this._$AP?.(false, true, s4); t3 !== this._$AB; ) {
      const s5 = i3(t3).nextSibling;
      i3(t3).remove(), t3 = s5;
    }
  }
  setConnected(t3) {
    void 0 === this._$AM && (this._$Cv = t3, this._$AP?.(t3));
  }
};
var H = class {
  get tagName() {
    return this.element.tagName;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  constructor(t3, i5, s4, e5, h3) {
    this.type = 1, this._$AH = A, this._$AN = void 0, this.element = t3, this.name = i5, this._$AM = e5, this.options = h3, s4.length > 2 || "" !== s4[0] || "" !== s4[1] ? (this._$AH = Array(s4.length - 1).fill(new String()), this.strings = s4) : this._$AH = A;
  }
  _$AI(t3, i5 = this, s4, e5) {
    const h3 = this.strings;
    let o6 = false;
    if (void 0 === h3) t3 = M(this, t3, i5, 0), o6 = !a2(t3) || t3 !== this._$AH && t3 !== E, o6 && (this._$AH = t3);
    else {
      const e6 = t3;
      let n5, r6;
      for (t3 = h3[0], n5 = 0; n5 < h3.length - 1; n5++) r6 = M(this, e6[s4 + n5], i5, n5), r6 === E && (r6 = this._$AH[n5]), o6 || (o6 = !a2(r6) || r6 !== this._$AH[n5]), r6 === A ? t3 = A : t3 !== A && (t3 += (r6 ?? "") + h3[n5 + 1]), this._$AH[n5] = r6;
    }
    o6 && !e5 && this.j(t3);
  }
  j(t3) {
    t3 === A ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, t3 ?? "");
  }
};
var I = class extends H {
  constructor() {
    super(...arguments), this.type = 3;
  }
  j(t3) {
    this.element[this.name] = t3 === A ? void 0 : t3;
  }
};
var L = class extends H {
  constructor() {
    super(...arguments), this.type = 4;
  }
  j(t3) {
    this.element.toggleAttribute(this.name, !!t3 && t3 !== A);
  }
};
var z = class extends H {
  constructor(t3, i5, s4, e5, h3) {
    super(t3, i5, s4, e5, h3), this.type = 5;
  }
  _$AI(t3, i5 = this) {
    if ((t3 = M(this, t3, i5, 0) ?? A) === E) return;
    const s4 = this._$AH, e5 = t3 === A && s4 !== A || t3.capture !== s4.capture || t3.once !== s4.once || t3.passive !== s4.passive, h3 = t3 !== A && (s4 === A || e5);
    e5 && this.element.removeEventListener(this.name, this, s4), h3 && this.element.addEventListener(this.name, this, t3), this._$AH = t3;
  }
  handleEvent(t3) {
    "function" == typeof this._$AH ? this._$AH.call(this.options?.host ?? this.element, t3) : this._$AH.handleEvent(t3);
  }
};
var Z = class {
  constructor(t3, i5, s4) {
    this.element = t3, this.type = 6, this._$AN = void 0, this._$AM = i5, this.options = s4;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AI(t3) {
    M(this, t3);
  }
};
var B = t2.litHtmlPolyfillSupport;
B?.(S2, k), (t2.litHtmlVersions ?? (t2.litHtmlVersions = [])).push("3.3.3");
var D = (t3, i5, s4) => {
  const e5 = s4?.renderBefore ?? i5;
  let h3 = e5._$litPart$;
  if (void 0 === h3) {
    const t4 = s4?.renderBefore ?? null;
    e5._$litPart$ = h3 = new k(i5.insertBefore(c3(), t4), t4, void 0, s4 ?? {});
  }
  return h3._$AI(t3), h3;
};

// node_modules/lit-element/lit-element.js
var s3 = globalThis;
var i4 = class extends y {
  constructor() {
    super(...arguments), this.renderOptions = { host: this }, this._$Do = void 0;
  }
  createRenderRoot() {
    var _a;
    const t3 = super.createRenderRoot();
    return (_a = this.renderOptions).renderBefore ?? (_a.renderBefore = t3.firstChild), t3;
  }
  update(t3) {
    const r6 = this.render();
    this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(t3), this._$Do = D(r6, this.renderRoot, this.renderOptions);
  }
  connectedCallback() {
    super.connectedCallback(), this._$Do?.setConnected(true);
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this._$Do?.setConnected(false);
  }
  render() {
    return E;
  }
};
i4._$litElement$ = true, i4["finalized"] = true, s3.litElementHydrateSupport?.({ LitElement: i4 });
var o4 = s3.litElementPolyfillSupport;
o4?.({ LitElement: i4 });
(s3.litElementVersions ?? (s3.litElementVersions = [])).push("4.2.2");

// node_modules/@lit/reactive-element/decorators/property.js
var o5 = { attribute: true, type: String, converter: u, reflect: false, hasChanged: f };
var r4 = (t3 = o5, e5, r6) => {
  const { kind: n5, metadata: i5 } = r6;
  let s4 = globalThis.litPropertyMetadata.get(i5);
  if (void 0 === s4 && globalThis.litPropertyMetadata.set(i5, s4 = /* @__PURE__ */ new Map()), "setter" === n5 && ((t3 = Object.create(t3)).wrapped = true), s4.set(r6.name, t3), "accessor" === n5) {
    const { name: o6 } = r6;
    return { set(r7) {
      const n6 = e5.get.call(this);
      e5.set.call(this, r7), this.requestUpdate(o6, n6, t3, true, r7);
    }, init(e6) {
      return void 0 !== e6 && this.C(o6, void 0, t3, e6), e6;
    } };
  }
  if ("setter" === n5) {
    const { name: o6 } = r6;
    return function(r7) {
      const n6 = this[o6];
      e5.call(this, r7), this.requestUpdate(o6, n6, t3, true, r7);
    };
  }
  throw Error("Unsupported decorator location: " + n5);
};
function n4(t3) {
  return (e5, o6) => "object" == typeof o6 ? r4(t3, e5, o6) : ((t4, e6, o7) => {
    const r6 = e6.hasOwnProperty(o7);
    return e6.constructor.createProperty(o7, t4), r6 ? Object.getOwnPropertyDescriptor(e6, o7) : void 0;
  })(t3, e5, o6);
}

// node_modules/@lit/reactive-element/decorators/state.js
function r5(r6) {
  return n4({ ...r6, state: true, attribute: false });
}

// src/hass.ts
function entityName(hass, id) {
  const state = hass?.states[id];
  if (!state) return id;
  const name = hass?.formatEntityName?.(state, [{ type: "device" }]) || hass?.formatEntityName?.(state, [{ type: "entity" }]) || state.attributes.friendly_name;
  return typeof name === "string" && name ? name : id;
}
var deviceClass = (hass, id) => hass?.states[id]?.attributes.device_class;

// src/types.ts
var ICON_MODES = ["auto", "custom"];
var MAX_DOORS = 6;
function doorsOf(config) {
  return (config.doors ?? []).filter(({ door, lock }) => door || lock);
}
function titleOf(config, fallback) {
  return String(config.title ?? fallback).trim();
}
function iconModeOf(config) {
  return config.icon_mode ?? (config.icon ? "custom" : "auto");
}
function doorsAcross(count, index) {
  if (count === 5) return index < 3 ? 3 : 2;
  return count === 4 ? 2 : Math.min(count, 3);
}
var ROW_PX = 56;
var ROW_GAP_PX = 8;
function sizeOf(config) {
  const rows = doorsOf(config).length > 3 ? 6 : 4;
  return { rows, height: rows * (ROW_PX + ROW_GAP_PX) - ROW_GAP_PX };
}
var text = (value) => value == null || typeof value === "string";
var flag = (value) => value == null || typeof value === "boolean";
var isObject = (value) => !!value && typeof value === "object" && !Array.isArray(value);
function wrongOption(config) {
  const doors = config.doors;
  const checks = [
    ["icon_mode", config.icon_mode == null || ICON_MODES.includes(config.icon_mode)],
    ["icon", text(config.icon)],
    ["icon_color", flag(config.icon_color)],
    ["doors", doors == null || Array.isArray(doors) && doors.every(isObject)],
    ["keep_locked", text(config.keep_locked)],
    ["presence", text(config.presence)]
  ];
  const wrong = checks.find(([, right]) => !right)?.[0];
  if (wrong) return wrong;
  const field = ["door", "lock", "battery", "name"].find((name) => config.doors?.some((door) => !text(door[name])));
  return field && `doors.${field}`;
}

// src/doors.ts
var DAY_MS = 24 * 36e5;
var MINUTE_MS = 6e4;
var LOCKING_MS = MINUTE_MS;
var GAP_MS = 3 * MINUTE_MS;
var LOW_BATTERY = 20;
var MAX_TIP_LINES = 4;
var recorded = (config) => doorsOf(config).flatMap(({ door, lock }) => [door, lock]).filter((id) => !!id);
var watched = (config) => [config.keep_locked, config.presence, ...doorsOf(config).flatMap(({ door, lock, battery }) => [door, lock, battery])].filter(
  (id) => !!id
);
var isLock = (id) => id.startsWith("lock.");
function positionOf(id, state) {
  if (state === "unavailable" || state === "unknown") return "unknown";
  if (isLock(id)) return state === "locked" ? "locked" : "unlocked";
  if (["on", "open", "opening", "closing"].includes(state)) return "open";
  return state === "off" || state === "closed" ? "shut" : "unknown";
}
function changesOf(answer, id) {
  return (answer[id] ?? []).map(({ s: s4, lc, lu }) => ({ time: (lc ?? lu) * 1e3, state: s4 }));
}
function merge(fetched, own) {
  const last = fetched.at(-1)?.time ?? -Infinity;
  return [...fetched, ...own.filter(({ time }) => time > last)];
}
var joined = (turns) => turns.filter(({ position }, index) => position !== turns[index - 1]?.position);
function turnsOf(id, changes, now) {
  const all = joined(changes.map(({ time, state }) => ({ time, position: positionOf(id, state) })));
  return joined(
    all.filter(({ time, position }, index) => index === 0 || position !== "unknown" || (all[index + 1]?.time ?? now) - time >= GAP_MS)
  );
}
function spansOf(turns, now) {
  const start = now - DAY_MS;
  const all = turns[0] && turns[0].time <= start ? turns : [{ time: start, position: "unknown" }, ...turns];
  return all.map(({ time, position }, index) => {
    const next = all[index + 1]?.time;
    return { from: Math.max(time, start), to: next ?? now, position, began: time > start, ended: next !== void 0 };
  }).filter(({ from, to }) => to > from);
}
function nobodyHome(hass, id) {
  const state = id && hass.states[id]?.state;
  if (!id || !state || state === "unavailable" || state === "unknown") return false;
  if (id.startsWith("zone.")) return Number(state) === 0;
  if (id.startsWith("person.") || id.startsWith("device_tracker.")) return state !== "home";
  return state === "off" || state === "not_home";
}
function openFor(ms, viewer) {
  const minutes = Math.floor(ms / MINUTE_MS);
  if (minutes < 1) return viewer.text("door.open");
  if (minutes < 60) return viewer.text("door.open_minutes", { count: minutes });
  return ms < DAY_MS ? viewer.text("door.open_hours", { count: Math.floor(minutes / 60) }) : viewer.text("door.open_days");
}
var isGarage = (hass, id) => !!id && deviceClass(hass, id) === (id.startsWith("cover.") ? "garage" : "garage_door");
var nameOf = (hass, { name, door, lock }) => name?.trim() || entityName(hass, door || lock || "");
function doorNow(hass, config, door, history, now, viewer) {
  const last = (id) => id ? hass.states[id] ? history.get(id)?.at(-1) : void 0 : null;
  const contact = last(door.door);
  const lock = last(door.lock);
  const contactState = door.door ? hass.states[door.door]?.state : void 0;
  const lockState = door.lock ? hass.states[door.lock] : void 0;
  const keep = config.keep_locked ? hass.states[config.keep_locked] : void 0;
  const known = (turn, position) => turn === null ? null : !turn || turn.position === "unknown" ? void 0 : turn.position === position;
  const open = known(contact, "open");
  const locked = known(lock, "locked");
  const battery = door.battery ? Number.parseFloat(hass.states[door.battery]?.state ?? "") : NaN;
  const moving = contactState === "opening" || contactState === "closing" ? contactState : void 0;
  const openText = () => moving ? viewer.text(`door.${moving}`) : openFor(now - contact.time, viewer);
  const jammed = lockState?.state === "jammed";
  const shown = () => {
    const say = (kind, key, color) => ({ kind, text: viewer.text(`door.${key}`), color });
    if ([door.door, door.lock].some((id) => id && !hass.states[id])) return say("missing", "not_found");
    if (jammed) return say("jammed", "jammed", "warning");
    if (open) {
      const away = moving !== "closing" && nobodyHome(hass, config.presence);
      return { kind: "open", text: openText(), color: away ? "warning" : "info" };
    }
    if (open === void 0) return say("unknown", "no_data");
    if (locked === false) {
      const began = (time) => now - time < LOCKING_MS;
      const locking = lockState?.state === "locking" && began(Date.parse(lockState.last_changed));
      const waited = keep?.state === "on" && began(Math.max(Date.parse(keep.last_changed), lock.time, contact?.time ?? 0));
      if (locking || waited) return say("locking", "locking", "info");
      if (keep?.state === "on") return say("late", "unlocked", "warning");
    }
    if (battery <= LOW_BATTERY)
      return { kind: "low", text: viewer.text("door.battery", { level: viewer.percent(battery) }), color: "warning" };
    if (locked === null) return say("shut", "shut");
    if (locked === void 0) return say("unknown", "no_data");
    return locked ? say("locked", "locked", "success") : say("unlocked", "unlocked");
  };
  const facts = [
    nameOf(hass, door),
    open === null ? void 0 : open === void 0 ? viewer.text("door.door_no_data") : open ? openText() : viewer.text("door.shut"),
    locked === null ? void 0 : viewer.text(`door.${locked === void 0 ? "lock_no_data" : jammed ? "jammed" : locked ? "locked" : "unlocked"}`),
    Number.isNaN(battery) ? void 0 : viewer.text("door.battery", { level: viewer.percent(battery) })
  ];
  return {
    name: nameOf(hass, door),
    ...shown(),
    open,
    locked,
    moving,
    garage: isGarage(hass, door.door),
    facts: facts.filter(Boolean).join("\n"),
    details: door.lock || door.door
  };
}
function summary(doors, missing, viewer) {
  const about = (key, { length, 0: first }) => length === 1 ? viewer.text(`summary.${key}_one`, { name: first.name }) : viewer.text(`summary.${key}_many`, { count: length });
  const of = (kind) => doors.filter((door) => door.kind === kind);
  const jammed = of("jammed");
  if (jammed.length) return { text: about("jammed", jammed), icon: "mdi:lock-alert", color: "warning" };
  const late = of("late");
  if (late.length) return { text: about("late", late), icon: "mdi:lock-alert", color: "warning" };
  const open = of("open");
  const away = open.filter(({ color }) => color === "warning");
  if (away.length) return { text: about("away", away), icon: "mdi:door-open", color: "warning" };
  if (missing) {
    return {
      text: viewer.text(missing === 1 ? "summary.missing_one" : "summary.missing_many", { count: missing }),
      icon: "mdi:help-circle-outline"
    };
  }
  if (of("locking").length) return { text: viewer.text("summary.locking"), icon: "mdi:lock-clock", color: "info" };
  if (open.length) return { text: about("open", open), icon: "mdi:door-open", color: "info" };
  const unknown2 = doors.filter((door) => door.open === void 0 || door.locked === void 0);
  if (unknown2.length) return { text: about("unknown", unknown2), icon: "mdi:help-circle-outline" };
  if (doors.every((door) => door.locked === null)) return { text: viewer.text("summary.shut"), icon: "mdi:door-closed" };
  return doors.every((door) => door.locked !== false) ? { text: viewer.text("summary.locked"), icon: "mdi:lock", color: "success" } : { text: viewer.text("summary.unlocked"), icon: "mdi:lock-open-variant" };
}
var openings = (day) => (day.contact ?? []).filter(({ position }) => position === "open");
var stops = (day) => day.contact ? openings(day) : (day.lock ?? []).filter(({ position }) => position === "locked");
function tipLines(day, time, near, viewer) {
  const line = (key, span) => {
    const { began, ended } = span;
    const [from, to] = [viewer.clock(span.from), viewer.clock(span.to)];
    const when = !began && !ended ? "all" : !began ? "until" : !ended ? "since" : from === to ? "at" : "between";
    return viewer.text(`day.${key}`, { name: day.name, when: viewer.text(`day.when_${when}`, { from, to }) });
  };
  const hits = openings(day).filter(({ from, to }) => time >= from - near && time <= to + near);
  if (hits.length) {
    const more = hits.length - MAX_TIP_LINES;
    const lines = hits.slice(0, MAX_TIP_LINES).map((span) => line("open", span));
    return more > 0 ? [...lines, viewer.text("day.more", { count: more })] : lines;
  }
  const at = (spans) => spans?.filter(({ from, to }) => time >= from && time <= to).at(-1);
  const contact = at(day.contact);
  const lock = at(day.lock);
  if (contact?.position === "unknown") return [line("door_no_data", contact)];
  if (lock) return [line(lock.position === "unknown" ? "lock_no_data" : lock.position, lock)];
  return contact ? [line("shut", contact)] : [];
}
function marksOf(day) {
  const all = [...day.lock ?? [], ...day.contact ?? []];
  return ["locked", "unknown", "open"].flatMap(
    (kind) => all.filter(({ position }) => position === kind).map((span) => ({ kind, span }))
  );
}

// src/editor-parts.ts
function helperOf(text2, name, title = "") {
  const key = `editor.${name}_helper`;
  const helper = text2(key);
  return helper === key ? void 0 : helper.replace("{title}", () => title);
}
function dropdown(name, values, text2) {
  return {
    name,
    required: true,
    selector: { select: { mode: "dropdown", options: values.map((value) => ({ value, label: text2(`editor.${name}_${value}`) })) } }
  };
}
var TYPING_MS = 350;
function typedOnly(after, before, texts) {
  const a3 = after ?? {};
  const b3 = before ?? {};
  const changed = [.../* @__PURE__ */ new Set([...Object.keys(a3), ...Object.keys(b3)])].filter((key) => JSON.stringify(a3[key]) !== JSON.stringify(b3[key]));
  return changed.length > 0 && changed.every((key) => texts.includes(key));
}
var Typing = class {
  constructor(host, send) {
    this.send = send;
    host.addEventListener("focusout", () => {
      if (this.pending !== void 0) this.now();
    });
  }
  /** A change made: a typed one waits, any other goes now. */
  changed(typed) {
    window.clearTimeout(this.pending);
    if (typed) this.pending = window.setTimeout(() => this.now(), TYPING_MS);
    else this.now();
  }
  now() {
    window.clearTimeout(this.pending);
    this.pending = void 0;
    this.send();
  }
};
function editorTools(index, count, texts, move, remove) {
  return b2`<button class="editor-act" title=${texts.up} ?disabled=${index === 0} @click=${() => move(-1)}>
            <ha-icon icon="mdi:arrow-up"></ha-icon>
        </button>
        <button class="editor-act" title=${texts.down} ?disabled=${index === count - 1} @click=${() => move(1)}>
            <ha-icon icon="mdi:arrow-down"></ha-icon>
        </button>
        <button class="editor-act" title=${texts.remove} @click=${remove}>
            <ha-icon icon="mdi:delete-outline"></ha-icon>
        </button>`;
}
function itemRow(item, nested) {
  return b2`<div class="editor-item ${item.open ? "open" : ""}">
            <button class="editor-pick" aria-expanded=${item.open ? "true" : "false"} @click=${item.toggle}>
                <span class="editor-icon"><ha-icon icon=${item.icon}></ha-icon></span>
                <span class="editor-text"><b>${item.title}</b>${item.sub ? b2`<small>${item.sub}</small>` : A}</span>
                ${nested ? A : b2`<ha-icon class="editor-chevron" icon="mdi:chevron-right"></ha-icon>`}
            </button>
            ${item.tools}
        </div>
        ${item.open ? b2`<div class="editor-item-form">${item.form()}</div>` : A}`;
}
function editorList(items, texts, add, options = {}) {
  const nested = options.nested ?? false;
  return b2`<div class="editor-list ${nested ? "nested" : ""}">
        <div class="editor-heading">${texts.heading}<span>${items.length}</span></div>
        ${items.length ? items.map((item) => itemRow(item, nested)) : b2`<div class="editor-none">${texts.none}</div>`}
        <button class="editor-add" aria-expanded=${options.adding === void 0 ? A : String(options.adding)} @click=${add}>
            <ha-icon icon=${options.adding ? "mdi:close" : "mdi:plus"}></ha-icon>${texts.add}
        </button>
        ${options.after ?? A}
    </div>`;
}
var editorListStyle = /* @__PURE__ */ (() => i`
    .editor-list {
        margin: 16px 0;
        --editor-panel: var(--secondary-background-color);
    }
    .editor-list.nested {
        margin: 12px 0 4px;
        --editor-panel: var(--card-background-color);
    }
    .editor-heading {
        display: flex;
        justify-content: space-between;
        font-weight: 500;
        margin-bottom: 6px;
    }
    .editor-heading span,
    .editor-none {
        color: var(--secondary-text-color);
        font-weight: 400;
    }
    .editor-item {
        display: flex;
        align-items: center;
        gap: 4px;
        border-radius: 8px;
    }
    .editor-item.open {
        background: var(--editor-panel);
        border-radius: 8px 8px 0 0;
    }
    .editor-pick,
    .editor-act,
    .editor-add {
        font: inherit;
        color: inherit;
        background: none;
        border: 0;
        cursor: pointer;
    }
    .editor-act:disabled {
        cursor: default;
        opacity: 0.35;
    }
    .editor-pick {
        flex: 1;
        min-width: 0;
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 6px;
        text-align: left;
        border-radius: 8px;
    }
    .editor-list.nested .editor-pick {
        padding: 4px;
    }
    .editor-icon {
        flex: none;
        width: 32px;
        height: 32px;
        border-radius: 50%;
        display: grid;
        place-items: center;
        background: var(--editor-panel);
        color: var(--state-icon-color);
        --mdc-icon-size: 18px;
        line-height: 0;
    }
    .editor-text {
        flex: 1;
        min-width: 0;
        display: flex;
        flex-direction: column;
    }
    .editor-text b {
        font-weight: 500;
    }
    .editor-text b,
    .editor-text small {
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
    }
    .editor-text small {
        color: var(--secondary-text-color);
        font-size: 12px;
    }
    .editor-chevron {
        flex: none;
        color: var(--secondary-text-color);
        --mdc-icon-size: 20px;
        transition: transform var(--ha-animation-duration-normal, 250ms) ease;
    }
    .editor-item.open .editor-chevron {
        transform: rotate(90deg);
    }
    .editor-act {
        flex: none;
        width: 32px;
        height: 32px;
        border-radius: 50%;
        display: grid;
        place-items: center;
        color: var(--secondary-text-color);
        --mdc-icon-size: 20px;
    }
    .editor-item-form {
        background: var(--editor-panel);
        border-radius: 0 0 8px 8px;
        padding: 4px 12px 12px;
        margin-bottom: 6px;
    }
    .editor-list.nested .editor-item-form {
        padding: 4px 8px;
    }
    .editor-add {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        margin-top: 8px;
        padding: 6px 12px;
        border-radius: 999px;
        color: var(--primary-color);
        border: 1px solid color-mix(in srgb, var(--primary-color) 40%, transparent);
        --mdc-icon-size: 18px;
    }
    @media (hover: hover) {
        .editor-item:not(.open) .editor-pick:hover {
            background: color-mix(in srgb, var(--secondary-text-color) 12%, transparent);
        }
        .editor-pick:hover .editor-chevron {
            color: var(--primary-text-color);
        }
        .editor-act:not(:disabled):hover {
            background: color-mix(in srgb, var(--secondary-text-color) 12%, transparent);
            color: var(--primary-text-color);
        }
        .editor-add:hover {
            border-color: var(--secondary-text-color);
        }
    }
    @media (prefers-reduced-motion: reduce) {
        .editor-chevron {
            transition: none;
        }
    }
`)();

// src/localize/languages/en.json
var en_default = {
  common: {
    name: "Doors card",
    description: "A home's doors and their locks, now and over the last 24 hours",
    title: "Doors",
    no_doors: "Add the doors in the card's settings",
    unavailable: "The last 24 hours are not available right now",
    wrong_option: "The option {option} has a value the card can't use",
    too_many_doors: "The card has room for {count} doors at most",
    keep_locked: "Keep the doors locked"
  },
  door: {
    not_found: "Not found",
    no_data: "No data",
    open: "Open",
    open_minutes: "Open {count} min",
    open_hours: "Open {count} h",
    open_days: "Open over a day",
    opening: "Opening",
    closing: "Closing",
    shut: "Closed",
    locked: "Locked",
    unlocked: "Not locked",
    locking: "Locking",
    jammed: "Lock jammed",
    battery: "Battery {level}",
    door_no_data: "No data on the door",
    lock_no_data: "No data on the lock"
  },
  summary: {
    jammed_one: "{name}, lock jammed",
    jammed_many: "{count} locks jammed",
    late_one: "{name} didn't lock",
    late_many: "{count} doors didn't lock",
    away_one: "{name} open and nobody home",
    away_many: "{count} doors open and nobody home",
    missing_one: "Entity not found",
    missing_many: "{count} entities not found",
    locking: "Locking",
    open_one: "{name} open",
    open_many: "{count} doors open",
    unknown_one: "No data on one door",
    unknown_many: "No data on {count} doors",
    locked: "Locked",
    unlocked: "Not locked",
    shut: "Closed"
  },
  day: {
    yesterday: "yesterday {time}",
    now: "now",
    key_open: "open",
    key_locked: "locked",
    openings: "{name}, openings in the last 24 hours {count}",
    lock_only: "{name}, the lock's last 24 hours",
    open: "{name} open {when}",
    shut: "Closed {when}",
    locked: "Locked {when}",
    unlocked: "Not locked {when}",
    door_no_data: "No data on the door {when}",
    lock_no_data: "No data on the lock {when}",
    more: "and {count} more",
    when_all: "for the whole 24 hours",
    when_until: "until {to}",
    when_since: "since {from}",
    when_at: "at {from}",
    when_between: "{from}\u2013{to}"
  },
  editor: {
    title: "Title",
    title_helper: "Left empty, the title shown is {title}. If a space is set as its content, the title is hidden and the state of the doors takes its place.",
    icon_mode: "Icon",
    icon_mode_auto: "Automatic",
    icon_mode_custom: "Custom",
    icon: "Custom icon",
    icon_helper: "Left empty, no icon is shown",
    icon_color: "Colour the icon by state",
    doors: "Doors",
    doors_none: "No doors",
    door_add: "Add a door",
    door_new: "New door",
    door: "Contact sensor or garage door",
    door_helper: "Left empty, the card knows only whether the door is locked",
    lock: "Lock",
    battery: "Battery",
    battery_helper: "The door shows a warning when 20% or less is left",
    name: "Name",
    name_helper: "Left empty, the name of the sensor's or the lock's device is shown",
    keep_locked: "Keep the doors locked",
    keep_locked_helper: "A helper that says whether the doors are to be locked. The card gets a switch that turns it, and warns about a door that isn't locked while it is on. The locking itself takes an automation of your own.",
    presence: "Somebody home",
    presence_helper: "An open door is a warning when nobody is home. The Home zone covers everyone in Home Assistant.",
    up: "Move up",
    down: "Move down",
    remove: "Remove"
  }
};

// src/localize/languages/fi.json
var fi_default = {
  common: {
    name: "Ovikortti",
    description: "Kodin ovet ja niiden lukot, nyt ja viimeisen vuorokauden ajalta",
    title: "Ovet",
    no_doors: "Lis\xE4\xE4 ovet kortin asetuksista",
    unavailable: "Vuorokauden tiedot eiv\xE4t ole juuri nyt saatavilla",
    wrong_option: "Asetuksen {option} arvo ei kelpaa",
    too_many_doors: "Kortille mahtuu enint\xE4\xE4n {count} ovea",
    keep_locked: "Pid\xE4 ovet lukossa"
  },
  door: {
    not_found: "Ei l\xF6ydy",
    no_data: "Ei tietoa",
    open: "Avoinna",
    open_minutes: "Avoinna {count} min",
    open_hours: "Avoinna {count} h",
    open_days: "Avoinna yli vrk",
    opening: "Avautuu",
    closing: "Sulkeutuu",
    shut: "Kiinni",
    locked: "Lukossa",
    unlocked: "Ei lukossa",
    locking: "Lukitaan",
    jammed: "Lukko jumissa",
    battery: "Akku {level}",
    door_no_data: "Ovesta ei tietoa",
    lock_no_data: "Lukosta ei tietoa"
  },
  summary: {
    jammed_one: "{name}, lukko jumissa",
    jammed_many: "{count} lukkoa jumissa",
    late_one: "{name} ei mennyt lukkoon",
    late_many: "{count} ovea ei mennyt lukkoon",
    away_one: "{name} auki eik\xE4 ket\xE4\xE4n kotona",
    away_many: "{count} ovea auki eik\xE4 ket\xE4\xE4n kotona",
    missing_one: "Entiteetti\xE4 ei l\xF6ydy",
    missing_many: "{count} entiteetti\xE4 ei l\xF6ydy",
    locking: "Lukitaan",
    open_one: "{name} auki",
    open_many: "{count} ovea auki",
    unknown_one: "Yhdest\xE4 ovesta ei tietoa",
    unknown_many: "{count} ovesta ei tietoa",
    locked: "Lukossa",
    unlocked: "Ei lukossa",
    shut: "Kiinni"
  },
  day: {
    yesterday: "eilen {time}",
    now: "nyt",
    key_open: "ovi auki",
    key_locked: "lukossa",
    openings: "{name}, vuorokauden avaukset {count}",
    lock_only: "{name}, lukon vuorokausi",
    open: "{name} auki {when}",
    shut: "Kiinni {when}",
    locked: "Lukossa {when}",
    unlocked: "Ei lukossa {when}",
    door_no_data: "Ovesta ei tietoa {when}",
    lock_no_data: "Lukosta ei tietoa {when}",
    more: "ja {count} muuta",
    when_all: "koko vuorokauden",
    when_until: "klo {to} asti",
    when_since: "klo {from} alkaen",
    when_at: "klo {from}",
    when_between: "klo {from}\u2013{to}"
  },
  editor: {
    title: "Otsikko",
    title_helper: "Tyhj\xE4ksi j\xE4tettyn\xE4 otsikkona n\xE4ytet\xE4\xE4n {title}. Jos sis\xE4ll\xF6ksi asetetaan v\xE4lily\xF6nti, otsikko piilotetaan ja sen paikalla n\xE4ytet\xE4\xE4n ovien tila.",
    icon_mode: "Kuvake",
    icon_mode_auto: "Automaattinen",
    icon_mode_custom: "Oma",
    icon: "Oma kuvake",
    icon_helper: "Tyhj\xE4ksi j\xE4tettyn\xE4 kuvaketta ei n\xE4ytet\xE4",
    icon_color: "V\xE4rit\xE4 kuvake tilan mukaan",
    doors: "Ovet",
    doors_none: "Ei ovia",
    door_add: "Lis\xE4\xE4 ovi",
    door_new: "Uusi ovi",
    door: "Ovianturi tai autotallin ovi",
    door_helper: "Tyhj\xE4ksi j\xE4tettyn\xE4 kortti tiet\xE4\xE4 vain, onko ovi lukossa",
    lock: "Lukko",
    battery: "Akku",
    battery_helper: "Ovi varoittaa, kun akkua on j\xE4ljell\xE4 enint\xE4\xE4n 20 %",
    name: "Nimi",
    name_helper: "Tyhj\xE4ksi j\xE4tettyn\xE4 n\xE4ytet\xE4\xE4n anturin tai lukon laitteen nimi",
    keep_locked: "Pid\xE4 ovet lukossa",
    keep_locked_helper: "Apuri, joka kertoo, pidet\xE4\xE4nk\xF6 ovet lukossa. Kortille tulee sen kytkin, ja sen ollessa p\xE4\xE4ll\xE4 kortti varoittaa lukitsemattomasta ovesta. Itse lukitsemiseen tarvitaan oma automaatio.",
    presence: "Joku on kotona",
    presence_helper: "Avoimesta ovesta varoitetaan, kun ket\xE4\xE4n ei ole kotona. Koti-alue kattaa kaikki Home Assistantin henkil\xF6t.",
    up: "Siirr\xE4 yl\xF6s",
    down: "Siirr\xE4 alas",
    remove: "Poista"
  }
};

// src/localize/localize.ts
var FILES = { "./languages/en.json": en_default, "./languages/fi.json": fi_default };
var LANGUAGES = Object.fromEntries(
  Object.entries(FILES).map(([path, table]) => [path.replace(/^.*\/|\.json$/g, "").toLowerCase(), table])
);
var LANGUAGE_CODES = Object.keys(LANGUAGES).sort();
function translate(language, key) {
  for (const code of languageCodes(language)) {
    const text2 = read(LANGUAGES[code], key);
    if (text2 !== void 0) {
      return text2;
    }
  }
  return read(LANGUAGES.en, key) ?? key;
}
function languageCodes(language) {
  const tag = (language ?? "en").trim().toLowerCase().replace(/_/g, "-");
  const base = tag.split("-")[0];
  return tag === base ? [base] : [tag, base];
}
function read(table, key) {
  let value = table;
  for (const part of key.split(".")) {
    if (value === null || typeof value !== "object") {
      return void 0;
    }
    value = value[part];
  }
  return typeof value === "string" ? value : void 0;
}
function browserLanguage() {
  return document.documentElement.lang || navigator.language || "en";
}

// src/format.ts
var Viewer = class {
  constructor(hass) {
    this.language = hass?.locale?.language ?? hass?.language ?? browserLanguage();
    const choice = hass?.locale?.time_format;
    const own = () => new Intl.DateTimeFormat(choice === "system" ? void 0 : this.language, { hour: "numeric" }).resolvedOptions().hour12;
    const half = choice === "12" || choice !== "24" && own() === true;
    this.time = new Intl.DateTimeFormat(this.language, {
      hour: "numeric",
      minute: "2-digit",
      hourCycle: half ? "h12" : "h23",
      timeZone: hass?.locale?.time_zone === "server" ? hass.config?.time_zone : void 0
    });
    this.share = new Intl.NumberFormat(this.language, { style: "percent", maximumFractionDigits: 0 });
  }
  /** A text with its `{name}`s filled in. */
  text(key, values = {}) {
    return translate(this.language, key).replace(/\{(\w+)\}/g, (whole, name) => String(values[name] ?? whole));
  }
  /** "14.21" in Finnish, "2:21 PM" in English. */
  clock(time) {
    return this.time.format(time);
  }
  /** "47 %" in Finnish, "47%" in English. */
  percent(value) {
    return this.share.format(value / 100);
  }
};

// src/editor.ts
var entity = (...filter) => ({ entity: { filter } });
var DOOR = [
  {
    name: "door",
    selector: entity(
      { domain: "binary_sensor", device_class: ["door", "garage_door", "opening", "window"] },
      { domain: "cover", device_class: ["door", "garage", "gate"] }
    )
  },
  { name: "lock", selector: entity({ domain: "lock" }) },
  { name: "battery", selector: entity({ domain: "sensor", device_class: "battery" }) },
  { name: "name", selector: { text: {} } }
];
var HOME = [
  { name: "keep_locked", selector: entity({ domain: ["input_boolean", "switch"] }) },
  {
    name: "presence",
    selector: entity(
      { domain: ["zone", "person", "group", "input_boolean", "device_tracker"] },
      { domain: "binary_sensor", device_class: ["presence", "occupancy"] }
    )
  }
];
var TEXTS = ["title", "name"];
function filled(value) {
  return Object.fromEntries(Object.entries(value).filter(([, given]) => given != null && given !== ""));
}
var DoorsCardEditor = class extends i4 {
  constructor() {
    super(...arguments);
    this.config = { type: "custom:doors-card" };
    this.typing = new Typing(this, () => this.send());
  }
  /** An option the form can't show sends Home Assistant to the YAML editor instead. */
  setConfig(config) {
    const wrong = wrongOption(config);
    if (wrong) throw new Error(new Viewer(this.hass).text("common.wrong_option", { option: wrong }));
    this.config = config;
  }
  send() {
    this.dispatchEvent(new CustomEvent("config-changed", { detail: { config: this.config }, bubbles: true, composed: true }));
  }
  /** Sets options of the card, or takes out the ones that are undefined. */
  set(options, typed = false) {
    const config = Object.fromEntries(Object.entries({ ...this.config, ...options }).filter(([, value]) => value !== void 0));
    this.config = config;
    this.typing.changed(typed);
  }
  form(text2, data, schema, changed) {
    return b2`<ha-form
            .hass=${this.hass}
            .data=${data}
            .schema=${schema}
            .computeLabel=${({ name }) => text2(`editor.${name}`)}
            .computeHelper=${({ name }) => helperOf(text2, name, text2("common.title"))}
            @value-changed=${(event) => {
      event.stopPropagation();
      changed(event.detail.value);
    }}
        ></ha-form>`;
  }
  render() {
    if (!this.hass) return A;
    const { config } = this;
    const viewer = new Viewer(this.hass);
    const text2 = (key) => viewer.text(key);
    const custom = iconModeOf(config) === "custom";
    const header = [
      { name: "title", selector: { text: {} } },
      dropdown("icon_mode", ICON_MODES, text2),
      ...custom ? [{ name: "icon", selector: { icon: {} } }] : [],
      ...custom && !config.icon ? [] : [{ name: "icon_color", selector: { boolean: {} } }]
    ];
    const shown = { title: config.title, icon_mode: iconModeOf(config), icon: config.icon, icon_color: config.icon_color ?? true };
    return b2`${this.form(text2, shown, header, (value) => this.setHeader(value))} ${this.renderDoors(text2)}
        ${this.form(
      text2,
      { keep_locked: config.keep_locked, presence: config.presence },
      HOME,
      ({ keep_locked, presence }) => this.set({ keep_locked: keep_locked || void 0, presence: presence || void 0 })
    )}`;
  }
  setHeader(value) {
    const custom = value.icon_mode === "custom";
    const header = {
      // One set empty in YAML hides it, and stays until it is typed over.
      title: value.title === this.config.title ? this.config.title : value.title || void 0,
      // An empty custom icon is no icon, so the mode is written with it.
      icon_mode: custom ? "custom" : void 0,
      icon: custom && value.icon || void 0,
      icon_color: value.icon_color === false ? false : void 0
    };
    this.set(header, typedOnly({ ...this.config, ...header }, this.config, TEXTS));
  }
  renderDoors(text2) {
    const doors = this.config.doors ?? [];
    const tools = { up: text2("editor.up"), down: text2("editor.down"), remove: text2("editor.remove") };
    const list = editorList(
      doors.map((door, index) => ({
        icon: door.lock && !door.door ? "mdi:lock" : door.door?.startsWith("cover.") ? "mdi:garage" : "mdi:door",
        title: door.name || door.door || door.lock ? nameOf(this.hass, door) : text2("editor.door_new"),
        open: this.door === index,
        toggle: () => this.door = this.door === index ? void 0 : index,
        tools: editorTools(
          index,
          doors.length,
          tools,
          (by) => this.moveDoor(index, by),
          () => this.removeDoor(index)
        ),
        form: () => this.form(text2, { ...door }, DOOR, (value) => {
          const after = filled(value);
          this.set({ doors: doors.map((other, i5) => i5 === index ? after : other) }, typedOnly(after, door, TEXTS));
        })
      })),
      { heading: text2("editor.doors"), none: text2("editor.doors_none"), add: text2("editor.door_add") },
      () => {
        this.door = doors.length;
        this.set({ doors: [...doors, {}] });
      }
    );
    return b2`<div class=${doors.length >= MAX_DOORS ? "full" : ""}>${list}</div>`;
  }
  moveDoor(index, by) {
    const doors = [...this.config.doors ?? []];
    const target = index + by;
    [doors[index], doors[target]] = [doors[target], doors[index]];
    if (this.door === index) this.door = target;
    else if (this.door === target) this.door = index;
    this.set({ doors });
  }
  removeDoor(index) {
    if (this.door === index) this.door = void 0;
    else if (this.door !== void 0 && this.door > index) this.door -= 1;
    this.set({ doors: this.config.doors.filter((_2, i5) => i5 !== index) });
  }
};
DoorsCardEditor.styles = [
  editorListStyle,
  i`
            /* The card has room for no more. */
            .full .editor-add {
                display: none;
            }
        `
];
__decorateClass([
  n4({ attribute: false })
], DoorsCardEditor.prototype, "hass", 2);
__decorateClass([
  r5()
], DoorsCardEditor.prototype, "config", 2);
__decorateClass([
  r5()
], DoorsCardEditor.prototype, "door", 2);
if (!customElements.get("doors-card-editor")) customElements.define("doors-card-editor", DoorsCardEditor);

// src/look.ts
var lookHeader = /* @__PURE__ */ (() => i`
    .look-header {
        flex: none;
        display: flex;
        align-items: center;
        gap: 8px;
        height: 32px;
        min-width: 0;
    }

    .look-title {
        flex: 1 1 auto;
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        font-size: 20px;
        line-height: 24px;
        font-weight: 400;
        color: var(--primary-text-color);
    }

    /* Flex boxes without a line height: an inline icon's line box sits it below the disc's centre. */
    .look-disc {
        flex: none;
        display: flex;
        align-items: center;
        justify-content: center;
        line-height: 0;
        width: 32px;
        height: 32px;
        border-radius: 50%;
        background: color-mix(in srgb, var(--look-state, var(--secondary-text-color)) 16%, transparent);
        color: var(--look-state, var(--state-icon-color, var(--secondary-text-color)));
        --mdc-icon-size: 20px;
    }

    .look-disc ha-icon {
        display: flex;
    }

    /* The title's 24 px line ends 4 px above the row's end, so this line starts 2 px under it. */
    .look-sub {
        flex: none;
        min-width: 0;
        margin-top: -2px;
        font-size: 12px;
        line-height: 16px;
        color: var(--secondary-text-color);
    }

    /* Indented to the title: the disc and the gap. */
    .look-header:has(.look-disc) + .look-sub {
        padding-inline-start: 40px;
    }
`)();
var lookSwitch = /* @__PURE__ */ (() => i`
    .look-switch {
        position: relative;
        flex: none;
        width: 36px;
        height: 20px;
        margin: 0;
        padding: 0;
        border: 0;
        border-radius: 10px;
        background: color-mix(in srgb, var(--secondary-text-color) 30%, transparent);
        cursor: pointer;
        transition: background-color 0.2s ease;
    }

    .look-switch::before {
        content: "";
        position: absolute;
        top: 3px;
        inset-inline-start: 3px;
        width: 14px;
        height: 14px;
        border-radius: 50%;
        background: var(--secondary-text-color);
        transition:
            inset-inline-start 0.2s ease,
            background-color 0.2s ease;
    }

    /* A finger's worth of room around it, which takes none in the layout. */
    .look-switch::after {
        content: "";
        position: absolute;
        inset: -10px -6px;
    }

    .look-switch.on {
        background: color-mix(in srgb, var(--success-color, #43a047) 35%, transparent);
    }

    .look-switch.on::before {
        inset-inline-start: 19px;
        background: var(--success-color, #43a047);
    }

    .look-switch:disabled {
        opacity: 0.4;
        cursor: default;
    }

    .look-switch:focus-visible {
        outline: 2px solid var(--primary-color);
        outline-offset: 1px;
    }

    @media (hover: hover) {
        .look-switch:not(:disabled):hover::before {
            background: var(--primary-text-color);
        }
    }

    @media (prefers-reduced-motion: reduce) {
        .look-switch,
        .look-switch::before {
            transition: none;
        }
    }
`)();
function slideSwitch(on, name, turn) {
  return b2`<button
        type="button"
        role="switch"
        class="look-switch ${on ? "on" : ""}"
        aria-checked=${on ? "true" : "false"}
        aria-label=${name}
        title=${name}
        ?disabled=${on === void 0}
        @click=${turn}
    ></button>`;
}
var lookTip = /* @__PURE__ */ (() => i`
    .look-tip {
        position: absolute;
        z-index: 2;
        box-sizing: border-box;
        padding: 6px 8px;
        border-radius: 8px;
        border: 1px solid var(--divider-color, rgba(127, 127, 127, 0.25));
        background: var(--card-background-color, #fff);
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
        color: var(--primary-text-color);
        font-size: 11px;
        line-height: 15px;
        white-space: nowrap;
        pointer-events: none;
    }

    .look-tip[hidden] {
        display: none;
    }
`)();
var PROBLEM_ICONS = {
  /** Nothing has been chosen in the card's settings yet. */
  setup: "mdi:cog-outline",
  /** What is chosen doesn't exist, or the card can't draw it. */
  missing: "mdi:help-circle-outline",
  /** It exists, but has no data right now. */
  unavailable: "mdi:cloud-off-outline"
};
var IDS_GAP_PX = 6;
var IDS_EDGE_PX = 8;
var lookMessage = /* @__PURE__ */ (() => i`
    .look-message {
        flex: none;
        display: flex;
        align-items: center;
        gap: 8px;
        min-width: 0;
        font-size: 13px;
        line-height: 18px;
        color: var(--secondary-text-color);
        --mdc-icon-size: 20px;
    }

    .look-message > ha-icon {
        flex: none;
        display: flex;
    }

    .look-message-text {
        min-width: 0;
        overflow-wrap: anywhere;
    }

    .look-header + .look-message:not(.look-middle) {
        margin-top: 8px;
    }

    .look-message.look-middle {
        flex: 1 1 auto;
        box-sizing: border-box;
        justify-content: center;
        text-align: center;
    }

    .look-message.look-middle:not(.look-beside) {
        flex-direction: column;
        gap: 6px;
        --mdc-icon-size: 24px;
    }

    .look-plot > .look-message.look-middle {
        position: absolute;
        inset: 0;
        padding: 0 12px;
    }

    /* Beside its icon the text has one line, and the button after it stays whole. */
    .look-message.look-beside .look-message-text {
        display: flex;
        align-items: center;
        gap: 4px;
    }

    .look-message.look-beside .look-message-words {
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    /* A 24 px target that leaves the line 18 px high. */
    .look-ids-button {
        flex: none;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        box-sizing: border-box;
        width: 24px;
        height: 24px;
        margin: -3px 0;
        padding: 0;
        border: 0;
        border-radius: 50%;
        vertical-align: middle;
        line-height: 0;
        background: none;
        color: inherit;
        cursor: pointer;
        --mdc-icon-size: 16px;
    }

    .look-ids-button ha-icon {
        display: flex;
    }

    .look-ids-button.look-pinned {
        background: color-mix(in srgb, var(--secondary-text-color) 16%, transparent);
    }

    .look-ids-button:focus-visible {
        outline: 2px solid var(--primary-color);
    }

    @media (hover: hover) {
        .look-ids-button:hover {
            background: color-mix(in srgb, var(--secondary-text-color) 16%, transparent);
        }
    }

    /* The tooltip's box, in the top layer, where no card clips it. */
    .look-ids {
        position: fixed;
        inset: auto;
        margin: 0;
        box-sizing: border-box;
        max-width: calc(100vw - 16px);
        padding: 6px 8px;
        border-radius: 8px;
        border: 1px solid var(--divider-color, rgba(127, 127, 127, 0.25));
        background: var(--card-background-color, #fff);
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
        color: var(--primary-text-color);
        font-size: 11px;
        line-height: 15px;
        text-align: start;
        overflow-wrap: anywhere;
        user-select: text;
    }
`)();
var shownIds;
function hideIds() {
  shownIds?.togglePopover(false);
}
function showIds(button) {
  const popup = button.nextElementSibling;
  popup.togglePopover(true);
  const at = button.getBoundingClientRect();
  const { offsetWidth: width, offsetHeight: height } = popup;
  const left = Math.min(at.left + at.width / 2 - width / 2, window.innerWidth - width - IDS_EDGE_PX);
  const above = at.top - IDS_GAP_PX - height;
  popup.style.left = `${Math.max(left, IDS_EDGE_PX)}px`;
  popup.style.top = `${above >= IDS_EDGE_PX ? above : at.bottom + IDS_GAP_PX}px`;
  shownIds = popup;
  window.addEventListener("scroll", hideIds, true);
}
function enterIds(event) {
  const button = event.currentTarget;
  button.popoverTargetElement = button.nextElementSibling;
  if (event.pointerType === "mouse" && !button.classList.contains("look-pinned")) showIds(button);
}
function leaveIds(event) {
  const button = event.currentTarget;
  if (event.pointerType === "mouse" && !button.classList.contains("look-pinned")) {
    button.nextElementSibling.togglePopover(false);
  }
}
function pinIds(event) {
  event.preventDefault();
  event.stopPropagation();
  const button = event.currentTarget;
  if (button.classList.toggle("look-pinned")) showIds(button);
  else button.nextElementSibling.togglePopover(false);
}
function closingIds(event) {
  if (event.newState !== "closed") return;
  const popup = event.currentTarget;
  popup.previousElementSibling?.classList.remove("look-pinned");
  if (shownIds === popup) {
    shownIds = void 0;
    window.removeEventListener("scroll", hideIds, true);
  }
}
function idsInfo(ids) {
  return b2`<button
            class="look-ids-button"
            type="button"
            aria-label=${ids.join(", ")}
            @pointerenter=${enterIds}
            @pointerleave=${leaveIds}
            @click=${pinIds}
        >
            <ha-icon icon="mdi:information-outline"></ha-icon>
        </button>
        <div class="look-ids" popover="auto" @beforetoggle=${closingIds} @click=${(event) => event.stopPropagation()}>
            ${ids.map((id) => b2`<div>${id}</div>`)}
        </div>`;
}
function message(classes, icon, text2, ids) {
  return b2`<div class="look-message ${classes}">
        <ha-icon icon=${icon}></ha-icon>
        <div class="look-message-text">
            <span class="look-message-words" title=${classes.includes("look-beside") ? text2 : A}>${text2}</span>
            ${ids.length ? idsInfo(ids) : A}
        </div>
    </div>`;
}
function problem(kind, text2, { ids = [], beside = false } = {}) {
  return message(beside ? "look-middle look-beside" : "look-middle", PROBLEM_ICONS[kind], text2, ids);
}

// src/picture.ts
var QUESTION_MARK = "M10,19H13V22H10V19M12,2C17.35,2.22 19.68,7.62 16.5,11.67C15.67,12.67 14.33,13.33 13.67,14.17C13,15 13,16 13,17H10C10,15.33 10,13.92 10.67,12.92C11.33,11.92 12.67,11.33 13.5,10.67C15.92,8.43 15.32,5.26 12,5A3,3 0 0,0 9,8H6A6,6 0 0,1 12,2Z";
var unknown = (place, color) => w`<path transform=${place} fill=${color} d=${QUESTION_MARK} />`;
var PANEL = { open: 7, moving: 18, shut: 33 };
var SLATS = [23, 31, 39];
var ARROWS = { opening: "M19 45v-8m-4 4l4-4 4 4", closing: "M19 37v8m-4-4l4 4 4-4" };
function picture(door) {
  const { open, locked, color, kind } = door;
  const line = open && color ? `var(--${color}-color)` : "var(--state-icon-color)";
  const lock = locked ? "var(--success-color)" : kind === "jammed" || kind === "late" || kind === "locking" ? `var(--${color}-color)` : "var(--secondary-text-color)";
  return b2`<svg viewBox="0 0 46 50" aria-hidden="true">
        ${open === null ? padlock(locked, lock) : w`${door.garage ? garage(door, line) : hinged(open, line)}
                      <path d="M2 48h42" stroke=${line} stroke-width="2.5" stroke-linecap="round" />
                      ${smallLock(locked, lock)}`}
    </svg>`;
}
function hinged(open, line) {
  return w`<path d="M7 48V4h26v44" fill="none" stroke=${line} stroke-width="2.5" />
        ${open === void 0 ? unknown("translate(9.8 16) scale(0.85)", line) : open ? w`<path class="leaf" d="M7 4l16 6v42L7 48z" fill=${line} fill-opacity="0.35" stroke=${line} stroke-width="1.5" />
                        <circle cx="19" cy="30" r="1.8" fill=${line} />` : w`<rect class="leaf shut" x="10" y="7" width="20" height="41" fill=${line} fill-opacity="0.18" />
                        <circle cx="26" cy="28" r="1.8" fill=${line} />`}`;
}
function garage({ open, moving }, line) {
  const down = moving ? PANEL.moving : open ? PANEL.open : PANEL.shut;
  return w`<path d="M3 48V12h32v36" fill="none" stroke=${line} stroke-width="2.5" />
        ${open === void 0 ? unknown("translate(8.8 20) scale(0.85)", line) : w`<rect class="leaf ${open ? "" : "shut"}" x="6" y="15" width="26" height=${down} fill=${line} fill-opacity=${open ? 0.35 : 0.18} />
                      ${SLATS.filter((y3) => y3 < 15 + down).map((y3) => w`<path d="M6 ${y3}h26" stroke=${line} stroke-opacity="0.6" />`)}
                      ${moving ? w`<path d=${ARROWS[moving]} fill="none" stroke=${line} stroke-width="2" />` : A}`}`;
}
function smallLock(locked, color) {
  if (locked === null) return A;
  if (locked === void 0) return unknown("translate(29 25) scale(0.85)", color);
  return w`<g transform="translate(31 26)">
        <rect x="1" y="7" width="13" height="10" rx="2" fill=${color} />
        <path d=${locked ? "M4 7V4.5a3.5 3.5 0 0 1 7 0V7" : "M4 7V4.5a3.5 3.5 0 0 1 7 0"} fill="none" stroke=${color} stroke-width="2" />
    </g>`;
}
function padlock(locked, color) {
  if (locked === void 0) return unknown("translate(5 6) scale(1.5)", color);
  return w`<path d=${locked ? "M15.5 22v-6a7.5 7.5 0 0 1 15 0v6" : "M15.5 22v-6a7.5 7.5 0 0 1 15 0"} fill="none" stroke=${color} stroke-width="3.5" />
        <path fill=${color} fill-rule="evenodd" d="M14 22h18a4 4 0 0 1 4 4v13a4 4 0 0 1-4 4H14a4 4 0 0 1-4-4V26a4 4 0 0 1 4-4zM23 29.9a2.6 2.6 0 1 0 0 5.2 2.6 2.6 0 0 0 0-5.2z" />`;
}

// src/doors-card.ts
var TICK_MS = 3e4;
var REFETCH_MS = 10 * 6e4;
var NEAR_PX = 4;
var TIP_GAP_PX = 6;
var TIP_EDGE_PX = 8;
var STUB_DOORS = 3;
function stubConfig(hass) {
  const ids = Object.keys(hass?.states ?? {}).sort();
  const device = (id) => hass?.entities?.[id]?.device_id;
  const locks = ids.filter((id) => id.startsWith("lock."));
  const doors = ids.filter((id) => id.startsWith("binary_sensor.") && ["door", "garage_door"].includes(String(deviceClass(hass, id)))).map((door) => {
    const lock = device(door) && locks.find((id) => device(id) === device(door));
    return lock ? { door, lock } : { door };
  }).sort((a3, b3) => Number(!!b3.lock) - Number(!!a3.lock));
  return { doors: (doors.length ? doors : locks.map((lock) => ({ lock }))).slice(0, STUB_DOORS) };
}
var DoorsCard = class extends i4 {
  constructor() {
    super(...arguments);
    this.failed = false;
    this.viewer = new Viewer();
    /** The entities the card shows something of, and those of them whose history it shows. */
    this.watched = [];
    this.recorded = [];
    /** The moment the card is drawn for. */
    this.now = 0;
    this.loading = false;
    this.changes = /* @__PURE__ */ new Map();
    /** The open minutes and the strips move on, and a failed or an old history is read again. */
    this.tick = () => {
      if (document.visibilityState !== "visible") return;
      this.requestUpdate();
      if (this.failed || Date.now() - (this.loadedAt ?? 0) >= REFETCH_MS) void this.load();
    };
    /** Neither a page in the background nor the card of a view that isn't shown is sure to have got every change. */
    this.wake = () => {
      if (document.visibilityState !== "visible") return;
      this.requestUpdate();
      void this.load();
    };
    this.hide = () => {
      this.tip = void 0;
    };
  }
  static getConfigElement() {
    return document.createElement("doors-card-editor");
  }
  static getStubConfig(hass) {
    return stubConfig(hass);
  }
  setConfig(config) {
    const wrong = config ? wrongOption(config) : "type";
    if (wrong) throw new Error(this.viewer.text("common.wrong_option", { option: wrong }));
    if (doorsOf(config).length > MAX_DOORS) throw new Error(this.viewer.text("common.too_many_doors", { count: MAX_DOORS }));
    this.config = config;
    this.watched = watched(config);
    this.tip = void 0;
    const ids = recorded(config);
    if (ids.join() === this.recorded.join()) return;
    this.recorded = ids;
    this.changes = /* @__PURE__ */ new Map();
    this.loadedAt = void 0;
    this.failed = false;
  }
  getCardSize() {
    return Math.ceil(sizeOf(this.config ?? { type: "" }).height / 50);
  }
  /** The rows follow from the options, so the layout tab can't change them. The card has one layout, a whole section wide. */
  getGridOptions() {
    const { rows } = sizeOf(this.config ?? { type: "" });
    return { columns: 12, min_columns: 12, max_columns: 12, rows, min_rows: rows, max_rows: rows };
  }
  connectedCallback() {
    super.connectedCallback();
    this.timer = window.setInterval(this.tick, TICK_MS);
    document.addEventListener("visibilitychange", this.wake);
    this.wake();
  }
  disconnectedCallback() {
    super.disconnectedCallback();
    window.clearInterval(this.timer);
    document.removeEventListener("visibilitychange", this.wake);
  }
  /** Home Assistant hands over every state change in the house, and only the card's own redraw it. */
  shouldUpdate(changed) {
    if (!this.config || !this.hass) return false;
    const old = changed.get("hass");
    if (!old || changed.size > 1) return true;
    const { hass } = this;
    return ["locale", "language", "config", "formatEntityName"].some((key) => old[key] !== hass[key]) || this.watched.some((id) => old.states[id] !== hass.states[id]);
  }
  willUpdate(changed) {
    const hass = this.hass;
    const old = changed.get("hass");
    if (changed.has("hass") && ["locale", "language", "config"].some((key) => old?.[key] !== hass[key])) {
      this.viewer = new Viewer(hass);
    }
    this.now = Date.now();
    const start = this.now - DAY_MS;
    if (this.tip && this.tip.time < start) this.tip = { ...this.tip, time: start };
    this.follow();
    if (this.loadedAt === void 0 && !this.failed) void this.load();
  }
  /** Adds the states Home Assistant has now to the changes that lack them. An entity it no longer has is without data. */
  follow() {
    for (const id of this.recorded) {
      const entity2 = this.hass.states[id];
      const change = entity2 ? { time: Date.parse(entity2.last_changed), state: entity2.state } : { time: this.now, state: "unavailable" };
      const own = this.changes.get(id) ?? [];
      if (change.state !== own.at(-1)?.state) this.changes.set(id, [...own, change]);
    }
  }
  async load() {
    const { hass, recorded: ids } = this;
    if (!hass || !ids.length || this.loading) return;
    this.loading = true;
    try {
      const answer = await hass.callWS({
        type: "history/history_during_period",
        start_time: new Date(Date.now() - DAY_MS).toISOString(),
        entity_ids: ids,
        minimal_response: true,
        no_attributes: true,
        significant_changes_only: false
      });
      if (ids !== this.recorded) return;
      for (const id of ids) this.changes.set(id, merge(changesOf(answer, id), this.changes.get(id) ?? []));
      this.loadedAt = Date.now();
      this.failed = false;
    } catch (error) {
      if (ids !== this.recorded) return;
      this.failed = true;
      console.error("doors-card: the history couldn't be read", error);
    } finally {
      this.loading = false;
      if (ids !== this.recorded) void this.load();
    }
  }
  render() {
    const { viewer, now } = this;
    const hass = this.hass;
    const config = this.config;
    const height = `height: ${sizeOf(config).height}px`;
    const chosen = doorsOf(config);
    if (!chosen.length) {
      return b2`<ha-card style=${height}>
                ${this.header({ text: "", icon: "mdi:door" }, [])} ${problem("setup", viewer.text("common.no_doors"))}
            </ha-card>`;
    }
    const history = new Map([...this.changes].map(([id, changes]) => [id, turnsOf(id, changes, now)]));
    const doors = chosen.map((door) => doorNow(hass, config, door, history, now, viewer));
    const missing = this.watched.filter((id) => !hass.states[id]);
    const spans = (id) => id ? spansOf(history.get(id) ?? [], now) : void 0;
    const days = chosen.map((door) => ({ name: nameOf(hass, door), contact: spans(door.door), lock: spans(door.lock) }));
    return b2`<ha-card style=${height}>
            ${this.header(summary(doors, missing.length, viewer), missing)}
            <div class="give"></div>
            <div class="doors ${doors.length > 3 ? "two-lines" : ""}">
                ${doors.map((door, index) => this.door(door, 6 / doorsAcross(doors.length, index)))}
            </div>
            <div class="give"></div>
            ${this.failed && this.loadedAt === void 0 ? problem("unavailable", viewer.text("common.unavailable"), { beside: true }) : this.strips(days, now)}
        </ha-card>`;
  }
  /**
   * The title over the doors' state, or without a title the state in its place, and the switch, which a card without
   * doors has no use for.
   */
  header({ text: text2, icon: own, color }, missing) {
    const { viewer } = this;
    const config = this.config;
    const title = titleOf(config, viewer.text("common.title"));
    const icon = iconModeOf(config) === "custom" ? config.icon : own;
    const keepLocked = doorsOf(config).length ? config.keep_locked : void 0;
    const keep = keepLocked ? this.hass.states[keepLocked]?.state : void 0;
    const tint = color ? `color: var(--${color}-color)` : "";
    const ids = missing.length ? idsInfo(missing) : A;
    return b2`<div class="look-header">
                ${icon ? b2`<span
                              class="look-disc"
                              style=${color && config.icon_color !== false ? `--look-state: var(--${color}-color)` : ""}
                              ><ha-icon icon=${icon}></ha-icon
                          ></span>` : A}
                <span class="look-title" title=${title || text2} style=${title ? "" : tint}>${title || text2}</span>
                ${title ? A : ids}
                ${keepLocked ? slideSwitch(
      keep === "on" ? true : keep === "off" ? false : void 0,
      viewer.text("common.keep_locked"),
      () => void this.hass.callService("homeassistant", "toggle", { entity_id: keepLocked })
    ) : A}
            </div>
            ${title && text2 ? b2`<div class="look-sub"><span class="state" title=${text2} style=${tint}>${text2}</span>${ids}</div>` : A}`;
  }
  door(door, columns) {
    const { name, text: text2, color, open, locked, facts, details } = door;
    const unknown2 = open === void 0 || open === null && locked === void 0;
    return b2`<button
            class="door ${unknown2 ? "unknown" : ""}"
            style="grid-column: span ${columns}"
            title=${facts}
            @click=${() => this.open(details)}
        >
            ${picture(door)}
            <span class="name">${name}</span>
            <span class="text" style=${color ? `color: var(--${color}-color)` : ""}>${text2}</span>
        </button>`;
  }
  strips(days, now) {
    const { viewer } = this;
    const at = (time) => (((time - now) / DAY_MS + 1) * 100).toFixed(2);
    const key = (kind) => b2`<span class="key"><i class=${kind}></i>${viewer.text(`day.key_${kind}`)}</span>`;
    return b2`<div class="day">
            ${days.map(
      (day, index) => b2`<div class="lane">
                        <span class="lane-name" title=${day.name}>${day.name}</span>
                        <div
                            class="strip"
                            tabindex="0"
                            role="img"
                            aria-label=${viewer.text(day.contact ? "day.openings" : "day.lock_only", { name: day.name, count: openings(day).length })}
                            @pointerdown=${(event) => this.point(event, index)}
                            @pointermove=${(event) => this.point(event, index)}
                            @pointerleave=${(event) => event.pointerType === "mouse" && this.hide()}
                            @pointercancel=${this.hide}
                            @blur=${() => this.tip?.door === index && this.hide()}
                            @keydown=${(event) => this.step(event, index, day)}
                        >
                            ${marksOf(day).map(
        ({ kind, span }) => b2`<i
                                        class=${kind}
                                        style="--at: ${at(span.from)}%; width: ${((span.to - span.from) / DAY_MS * 100).toFixed(2)}%"
                                    ></i>`
      )}
                        </div>
                    </div>`
    )}
            <div class="axis">
                <span class="wide">${viewer.text("day.yesterday", { time: viewer.clock(now - DAY_MS) })}</span>
                <span class="narrow">${viewer.clock(now - DAY_MS)}</span>
                <span class="keys">
                    ${days.some(({ contact }) => contact) ? key("open") : A}
                    ${days.some(({ lock }) => lock) ? key("locked") : A}
                </span>
                <span>${viewer.text("day.now")}</span>
            </div>
            ${this.tip ? b2`<div class="look-tip">
                          ${tipLines(days[this.tip.door], this.tip.time, this.near(this.tip.door), viewer).map((line) => b2`<div>${line}</div>`)}
                      </div>` : A}
        </div>`;
  }
  strip(door) {
    return this.renderRoot.querySelectorAll(".strip")[door];
  }
  /** The time a few pixels of a strip stand for. */
  near(door) {
    return NEAR_PX / (this.strip(door)?.clientWidth || Infinity) * DAY_MS;
  }
  point(event, door) {
    const { left, width } = event.currentTarget.getBoundingClientRect();
    this.tip = { door, time: Date.now() - DAY_MS * (1 - (event.clientX - left) / width) };
  }
  /** The arrow keys go from an opening to the next one. */
  step(event, door, day) {
    if (event.key === "Escape") return this.hide();
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    const back = event.key === "ArrowLeft";
    const time = this.tip?.door === door ? this.tip.time : back ? Infinity : -Infinity;
    const all = stops(day);
    const next = back ? all.filter(({ from }) => from < time).at(-1) : all.find(({ from }) => from > time);
    if (next) this.tip = { door, time: next.from };
  }
  /** The tooltip is over the moment it is about, inside the card. */
  updated() {
    const box = this.renderRoot.querySelector(".look-tip");
    const strip = this.tip && this.strip(this.tip.door);
    if (!box || !strip) return;
    const card = this.renderRoot.querySelector("ha-card").getBoundingClientRect();
    const { left, top, width } = strip.getBoundingClientRect();
    const middle = left - card.left + width * (1 - (this.now - this.tip.time) / DAY_MS);
    const most = card.width - box.offsetWidth - TIP_EDGE_PX;
    box.style.left = `${Math.max(TIP_EDGE_PX, Math.min(middle - box.offsetWidth / 2, most))}px`;
    box.style.top = `${top - card.top - box.offsetHeight - TIP_GAP_PX}px`;
  }
  open(entityId) {
    this.dispatchEvent(new CustomEvent("hass-more-info", { detail: { entityId }, bubbles: true, composed: true }));
  }
};
DoorsCard.styles = [
  lookHeader,
  lookMessage,
  lookSwitch,
  lookTip,
  i`
            :host {
                display: block;
                container-type: inline-size;
            }
            ha-card {
                box-sizing: border-box;
                position: relative;
                display: flex;
                flex-direction: column;
                justify-content: center;
                padding: 16px;
                overflow: hidden;
                color: var(--primary-text-color);
                transition: none;
            }
            /* What whole rows leave over goes to the gaps first, and the rest above and below. */
            .give {
                flex: 0 1 12px;
            }
            .look-sub {
                display: flex;
                align-items: center;
                gap: 4px;
            }
            .look-sub .look-ids-button {
                margin-block: -4px;
            }
            /* In the title's place too, the button is right after the text, and the switch stays at the end. */
            .look-title:has(+ .look-ids-button) {
                flex-grow: 0;
            }
            .look-switch {
                margin-inline-start: auto;
            }
            /* One line each, as the card's height is fixed. */
            .state,
            .name,
            .text,
            .lane-name {
                overflow: hidden;
                text-overflow: ellipsis;
                white-space: nowrap;
            }
            /* Six columns, so that a line of two and a line of three both fill the width. */
            .doors {
                flex: none;
                display: grid;
                grid-template-columns: repeat(6, minmax(0, 1fr));
                gap: 8px;
                margin-top: 10px;
            }
            .door {
                min-width: 0;
                margin: 0;
                padding: 8px 2px 6px;
                border: 0;
                border-radius: 12px;
                background: color-mix(in srgb, var(--secondary-text-color) 6%, transparent);
                font: inherit;
                text-align: center;
                color: inherit;
                cursor: pointer;
            }
            .door svg {
                display: block;
                height: 43px;
                margin: 0 auto 3px;
            }
            .two-lines svg {
                height: 36px;
            }
            .unknown svg {
                opacity: 0.5;
            }
            .name,
            .text {
                display: block;
            }
            .name {
                font-size: 14px;
                line-height: 18px;
                font-weight: 500;
            }
            .text {
                font-size: 12px;
                line-height: 15px;
                color: var(--secondary-text-color);
            }
            /* The names take the room the longest one needs, up to a limit. */
            .day {
                flex: none;
                display: grid;
                grid-template-columns: fit-content(88px) minmax(0, 1fr);
                column-gap: 8px;
                margin-top: 8px;
            }
            .lane {
                display: grid;
                grid-column: 1 / -1;
                grid-template-columns: subgrid;
                align-items: center;
                height: 14px;
            }
            .lane-name {
                min-width: 0;
                font-size: 11px;
                line-height: 14px;
                color: var(--secondary-text-color);
            }
            .strip {
                position: relative;
                height: 10px;
                border-radius: 4px;
                overflow: hidden;
                background: color-mix(in srgb, var(--secondary-text-color) 14%, transparent);
            }
            .strip i {
                position: absolute;
                inset-block: 0;
                left: var(--at);
            }
            .locked {
                background: color-mix(in srgb, var(--success-color, #43a047) 38%, transparent);
            }
            /* Opaque, as the lock may have been locked while the door itself had no data. */
            .strip .unknown {
                background: repeating-linear-gradient(
                    135deg,
                    color-mix(in srgb, var(--secondary-text-color) 40%, var(--card-background-color, #fff)) 0 2px,
                    color-mix(in srgb, var(--secondary-text-color) 14%, var(--card-background-color, #fff)) 2px 5px
                );
            }
            .open {
                background: var(--info-color, #039be5);
            }
            /* A door opened just now is seen too, at the strip's very end. */
            .strip .open {
                left: min(var(--at), 100% - 2px);
                min-width: 2px;
            }
            .axis {
                grid-column: 2;
                display: flex;
                justify-content: space-between;
                gap: 8px;
                margin-top: 2px;
                font-size: 10.5px;
                line-height: 12px;
                white-space: nowrap;
                color: var(--secondary-text-color);
            }
            .keys,
            .key {
                display: flex;
                align-items: center;
            }
            .keys {
                gap: 12px;
            }
            .key i {
                width: 10px;
                height: 8px;
                margin-inline-end: 4px;
                border-radius: 2px;
            }
            .door:focus-visible,
            .strip:focus-visible {
                outline: 2px solid var(--primary-color);
                outline-offset: 1px;
            }
            @media (hover: hover) {
                .door:hover {
                    background: color-mix(in srgb, var(--secondary-text-color) 12%, transparent);
                }
            }
            .narrow {
                display: none;
            }
            @container (max-width: 399px) {
                ha-card {
                    padding: 12px;
                }
                .day {
                    grid-template-columns: fit-content(64px) minmax(0, 1fr);
                }
                .axis {
                    gap: 6px;
                }
                .keys {
                    gap: 8px;
                }
                .wide {
                    display: none;
                }
                .narrow {
                    display: inline;
                }
            }
        `
];
__decorateClass([
  n4({ attribute: false })
], DoorsCard.prototype, "hass", 2);
__decorateClass([
  r5()
], DoorsCard.prototype, "config", 2);
__decorateClass([
  r5()
], DoorsCard.prototype, "tip", 2);
__decorateClass([
  r5()
], DoorsCard.prototype, "failed", 2);
__decorateClass([
  r5()
], DoorsCard.prototype, "loadedAt", 2);
if (!customElements.get("doors-card")) {
  customElements.define("doors-card", DoorsCard);
  const registry = window;
  registry.customCards = registry.customCards ?? [];
  const viewer = new Viewer();
  registry.customCards.push({
    type: "doors-card",
    name: viewer.text("common.name"),
    description: viewer.text("common.description"),
    documentationURL: "https://github.com/jesmak/doors-card",
    preview: true
  });
  console.info(
    `%c DOORS-CARD %c ${"1.0.0"} `,
    "color: orange; font-weight: bold; background: black",
    "color: white; font-weight: bold; background: dimgray"
  );
}
export {
  DoorsCard,
  stubConfig
};
