window.MathJax = {
  tex: {
    inlineMath: [["\\(", "\\)"]],
    displayMath: [["\\[", "\\]"]],
    processEscapes: true,
    processEnvironments: true
  },
  options: {
    ignoreHtmlClass: ".*|",
    processHtmlClass: "arithmatex"
  }
};

// Reprocessa as fórmulas após a navegação instantânea do Material for MkDocs.
if (typeof document$ !== "undefined") {
  document$.subscribe(() => {
    if (typeof MathJax === "undefined" || !MathJax.startup) return;
    MathJax.startup.output.clearCache();
    MathJax.typesetClear();
    MathJax.texReset();
    MathJax.typesetPromise();
  });
}
