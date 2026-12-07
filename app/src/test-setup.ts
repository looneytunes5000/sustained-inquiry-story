import "@testing-library/jest-dom/vitest";

// jsdom has no layout engine, so it never implemented scrollIntoView.
Element.prototype.scrollIntoView ??= () => {};
