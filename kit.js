// Minimal stand-ins for the canvas kit components, so the globe code runs as a plain static page.
(function () {
  var R = window.React;
  var h = R.createElement;
  var FONT = 'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';
  var theme = {
    kind: "dark",
    font: { family: FONT },
    text: { primary: "#eef3fb", secondary: "#aebbd0", tertiary: "#8291a8" },
    border: { default: "rgba(150,180,230,0.22)" },
  };
  function Page(p) {
    return h("main", { className: "page" },
      h("header", { className: "page-head" },
        h("h1", null, p.title),
        p.summary ? h("p", { className: "summary" }, p.summary) : null),
      p.children,
      p.sources && p.sources.length ? h("footer", { className: "sources" },
        h("h2", null, "Sources"),
        h("ul", null, p.sources.map(function (s, i) { return h("li", { key: i }, s); }))) : null);
  }
  function Section(p) {
    return h("section", { className: "section" },
      p.heading ? h("h2", null, p.heading) : null,
      p.children);
  }
  function Text(p) { return h("p", { className: "text" }, p.children); }
  function Button(p) {
    return h("button", { type: "button", className: "btn", onClick: p.onClick, disabled: p.disabled }, p.label);
  }
  function Toggle(p) {
    return h("button", {
      type: "button", role: "switch", "aria-checked": !!p.value, className: "toggle" + (p.value ? " on" : ""),
      onClick: function () { p.onChange(!p.value); }, disabled: p.disabled,
    }, h("span", { className: "track" }, h("span", { className: "knob" })), h("span", { className: "toggle-label" }, p.label));
  }
  function Image(p) {
    return h("img", { src: p.src, alt: p.alt || "", decoding: "async" });
  }
  window.Kit = {
    Page: Page, Section: Section, Text: Text, Button: Button, Toggle: Toggle, Image: Image,
    useState: R.useState, useEffect: R.useEffect, useRef: R.useRef, useMemo: R.useMemo, useCallback: R.useCallback,
    useGrokTheme: function () { return theme; },
  };
})();
