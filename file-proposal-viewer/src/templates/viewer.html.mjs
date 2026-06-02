export function renderViewerHtml(manifest) {
  const serializedManifest = JSON.stringify(manifest).replace(/</g, "\\u003c");

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(manifest.title)} | File Proposal Viewer</title>
  <style>
    :root {
      color-scheme: dark;
      --bg: #09111f;
      --panel: #111827;
      --panel-soft: #162033;
      --border: #263449;
      --text: #e5e7eb;
      --muted: #94a3b8;
      --accent: #38bdf8;
      --accent-soft: rgb(56 189 248 / 16%);
      --new: #22c55e;
      --modified: #f59e0b;
      --deleted: #ef4444;
      --highlight: #fde047;
    }

    * { box-sizing: border-box; }

    body {
      margin: 0;
      min-height: 100vh;
      background: radial-gradient(circle at top left, #13233f, var(--bg) 42rem);
      color: var(--text);
      font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
    }

    header {
      border-bottom: 1px solid var(--border);
      padding: 1rem 1.25rem;
      background: rgb(9 17 31 / 88%);
      backdrop-filter: blur(12px);
      position: sticky;
      top: 0;
      z-index: 2;
    }

    h1, h2, h3, p { margin-block-start: 0; }
    h1 { font-size: clamp(1.25rem, 2vw, 1.8rem); margin-block-end: .3rem; }
    h2 { font-size: 1rem; margin-block-end: .75rem; }
    h3 { font-size: .9rem; margin-block-end: .45rem; }
    p { color: var(--muted); line-height: 1.45; }

    button {
      border: 1px solid var(--border);
      border-radius: .7rem;
      background: var(--panel-soft);
      color: var(--text);
      cursor: pointer;
      font: inherit;
      padding: .45rem .7rem;
      text-align: left;
    }

    button:hover, button[aria-pressed="true"] {
      border-color: var(--accent);
      background: var(--accent-soft);
    }

    .shell {
      display: grid;
      grid-template-columns: minmax(14rem, var(--sidebar-width, 24rem)) .45rem minmax(0, 1fr) .45rem minmax(18rem, var(--details-width, 26rem));
      min-height: calc(100vh - 5.1rem);
    }

    aside, main, .details-panel {
      min-width: 0;
      padding: 1rem;
    }

    aside, .details-panel {
      background: rgb(17 24 39 / 72%);
      border-color: var(--border);
    }

    aside { border-right: 1px solid var(--border); }
    .details-panel { border-left: 1px solid var(--border); }

    .panel-resizer {
      border: 0;
      border-inline: 1px solid var(--border);
      border-radius: 0;
      background: rgb(15 23 42 / 80%);
      cursor: col-resize;
      min-width: .45rem;
      padding: 0;
      touch-action: none;
    }

    .panel-resizer:hover, .panel-resizer:focus-visible {
      background: var(--accent);
      outline: none;
    }

    search { display: block; margin-block-end: 1rem; }

    input[type="search"] {
      width: 100%;
      border: 1px solid var(--border);
      border-radius: .75rem;
      background: #0f172a;
      color: var(--text);
      padding: .65rem .8rem;
    }

    .file-tree {
      list-style: none;
      margin: 0;
      padding: 0;
    }

    .file-tree ul {
      list-style: none;
      margin: .25rem 0 .25rem 1rem;
      padding: 0;
      border-left: 1px solid var(--border);
    }

    .tree-folder, .tree-file {
      align-items: center;
      display: flex;
      gap: .45rem;
      min-height: 2rem;
      padding: .18rem .25rem;
    }

    .tree-folder, .tree-file {
      border: 0;
      border-radius: .5rem;
      width: 100%;
    }

    .tree-folder::before {
      content: "▸";
      color: var(--muted);
      display: inline-block;
      inline-size: 1rem;
    }

    .tree-folder[aria-expanded="true"]::before {
      content: "▾";
    }

    .tree-file.is-highlighted, .node.is-highlighted {
      box-shadow: 0 0 0 2px var(--highlight), 0 0 24px rgb(253 224 71 / 30%);
    }

    .badge {
      border: 1px solid var(--border);
      border-radius: 999px;
      color: var(--text);
      display: inline-flex;
      font-size: .7rem;
      line-height: 1;
      padding: .25rem .45rem;
      text-transform: uppercase;
    }

    .badge-new { border-color: var(--new); color: var(--new); }
    .badge-modified { border-color: var(--modified); color: var(--modified); }
    .badge-deleted { border-color: var(--deleted); color: var(--deleted); }

    .flow-list {
      display: flex;
      flex-wrap: wrap;
      gap: .5rem;
      margin-block-end: 1rem;
    }

    .graph-wrap {
      border: 1px solid var(--border);
      border-radius: 1rem;
      background: rgb(15 23 42 / 72%);
      min-height: 34rem;
      overflow: auto;
      position: relative;
    }

    svg { display: block; min-width: 58rem; min-height: 34rem; }

    .edge { stroke: #64748b; stroke-width: 2; fill: none; }
    .edge.is-highlighted { stroke: var(--highlight); stroke-width: 4; }
    .node rect { fill: #172134; stroke: var(--border); stroke-width: 1.5; rx: 14; }
    .node text { fill: var(--text); font-size: 13px; }
    .node .node-path { fill: var(--muted); font-size: 11px; }
    .node.is-highlighted rect { stroke: var(--highlight); stroke-width: 3; fill: #312f1a; }

    .empty-state {
      color: var(--muted);
      padding: 2rem;
      text-align: center;
    }

    dl { display: grid; gap: .5rem; }
    dt { color: var(--muted); font-size: .75rem; text-transform: uppercase; }
    dd { margin: 0 0 .5rem; overflow-wrap: anywhere; }

    .step-list { padding-inline-start: 1.2rem; color: var(--muted); }
    .muted { color: var(--muted); }

    @media (max-width: 70rem) {
      .shell { grid-template-columns: 1fr; }
      .panel-resizer { display: none; }
      aside, .details-panel { border: 0; border-bottom: 1px solid var(--border); }
    }
  </style>
</head>
<body>
  <header>
    <h1>${escapeHtml(manifest.title)}</h1>
    <p>${escapeHtml(manifest.summary)}</p>
  </header>
  <div class="shell">
    <aside aria-labelledby="files-heading">
      <h2 id="files-heading">Proposed Files</h2>
      <search>
        <label for="file-search" class="muted">Filter files</label>
        <input id="file-search" type="search" autocomplete="off" placeholder="Search by path, purpose, or change summary">
      </search>
      <nav id="file-tree" aria-label="Proposed file tree"></nav>
    </aside>
    <button id="sidebar-resizer" class="panel-resizer" type="button" role="separator" aria-label="Resize file tree sidebar" aria-orientation="vertical" aria-valuemin="224" aria-valuemax="720" aria-valuenow="384"></button>
    <main>
      <section aria-labelledby="flows-heading">
        <h2 id="flows-heading">User Flows</h2>
        <div id="flow-list" class="flow-list"></div>
      </section>
      <section aria-labelledby="graph-heading">
        <h2 id="graph-heading">Dependency Graph</h2>
        <div id="graph" class="graph-wrap"></div>
      </section>
    </main>
    <button id="details-resizer" class="panel-resizer" type="button" role="separator" aria-label="Resize details panel" aria-orientation="vertical" aria-valuemin="288" aria-valuemax="720" aria-valuenow="416"></button>
    <section class="details-panel" aria-labelledby="details-heading">
      <h2 id="details-heading">Details</h2>
      <div id="details"></div>
    </section>
  </div>
  <script id="proposal-data" type="application/json">${serializedManifest}</script>
  <script>
    const manifest = JSON.parse(document.getElementById("proposal-data").textContent);
    const state = { selectedFileId: undefined, selectedFlowId: undefined, filter: "", openFolders: new Set() };
    const filesById = new Map(manifest.files.map((file) => [file.id, file]));

    const shell = document.querySelector(".shell");
    const sidebarResizer = document.getElementById("sidebar-resizer");
    const detailsResizer = document.getElementById("details-resizer");
    const fileTree = document.getElementById("file-tree");
    const flowList = document.getElementById("flow-list");
    const graph = document.getElementById("graph");
    const details = document.getElementById("details");
    const fileSearch = document.getElementById("file-search");

    seedOpenFolders();
    setupPanelResize(sidebarResizer, {
      cssVariable: "--sidebar-width",
      initialWidth: 384,
      widthFromPointer: (event) => event.clientX - shell.getBoundingClientRect().left,
      keyboardDelta: (key) => key === "ArrowRight" ? 24 : -24
    });
    setupPanelResize(detailsResizer, {
      cssVariable: "--details-width",
      initialWidth: 416,
      widthFromPointer: (event) => shell.getBoundingClientRect().right - event.clientX,
      keyboardDelta: (key) => key === "ArrowLeft" ? 24 : -24
    });

    fileSearch.addEventListener("input", () => {
      state.filter = fileSearch.value.trim().toLowerCase();
      renderFileTree();
    });

    function render() {
      renderFlows();
      renderFileTree();
      renderGraph();
      renderDetails();
    }

    function renderFlows() {
      flowList.innerHTML = "";

      const clearButton = document.createElement("button");
      clearButton.type = "button";
      clearButton.textContent = "Clear flow";
      clearButton.setAttribute("aria-pressed", String(!state.selectedFlowId));
      clearButton.addEventListener("click", () => {
        state.selectedFlowId = undefined;
        render();
      });
      flowList.append(clearButton);

      for (const flow of manifest.userFlows) {
        const button = document.createElement("button");
        button.type = "button";
        button.textContent = flow.name;
        button.setAttribute("aria-pressed", String(flow.id === state.selectedFlowId));
        button.addEventListener("click", () => {
          state.selectedFlowId = flow.id;
          state.selectedFileId = undefined;
          render();
        });
        flowList.append(button);
      }
    }

    function renderFileTree() {
      const visibleFiles = manifest.files.filter((file) => {
        if (!state.filter) return true;
        return [file.path, file.purpose, file.changeSummary].some((value) => value.toLowerCase().includes(state.filter));
      });

      fileTree.innerHTML = "";
      if (visibleFiles.length === 0) {
        fileTree.innerHTML = '<p class="empty-state">No files match the current filter.</p>';
        return;
      }

      fileTree.append(createTreeList(buildTree(visibleFiles)));
    }

    function buildTree(files) {
      const root = { folders: new Map(), files: [] };

      for (const file of files) {
        const parts = normalizePath(file.path).split("/");
        let node = root;
        for (const folder of parts.slice(0, -1)) {
          if (!node.folders.has(folder)) {
            node.folders.set(folder, { folders: new Map(), files: [] });
          }
          node = node.folders.get(folder);
        }
        node.files.push({ ...file, name: parts.at(-1) });
      }

      return root;
    }

    function createTreeList(node, parentPath = "") {
      const list = document.createElement("ul");
      list.className = "file-tree";

      for (const [folderName, folderNode] of [...node.folders.entries()].sort()) {
        const item = document.createElement("li");
        const folderPath = parentPath ? parentPath + "/" + folderName : folderName;
        const isOpen = state.openFolders.has(folderPath) || Boolean(state.filter);
        const button = document.createElement("button");
        const nestedList = createTreeList(folderNode, folderPath);
        nestedList.hidden = !isOpen;
        button.type = "button";
        button.className = "tree-folder";
        button.textContent = folderName;
        button.setAttribute("aria-expanded", String(isOpen));
        button.addEventListener("click", () => {
          if (state.openFolders.has(folderPath)) state.openFolders.delete(folderPath);
          else state.openFolders.add(folderPath);
          renderFileTree();
        });
        item.append(button, nestedList);
        list.append(item);
      }

      for (const file of node.files.sort((a, b) => a.name.localeCompare(b.name))) {
        const item = document.createElement("li");
        const button = document.createElement("button");
        button.type = "button";
        button.className = "tree-file" + (getHighlightedFileIds().has(file.id) ? " is-highlighted" : "");
        button.dataset.fileId = file.id;
        button.innerHTML = '<span>' + escapeText(file.name) + '</span><span class="badge badge-' + file.status + '">' + file.status + '</span>';
        button.addEventListener("click", () => {
          state.selectedFileId = file.id;
          renderDetails();
        });
        item.append(button);
        list.append(item);
      }

      return list;
    }

    function seedOpenFolders() {
      for (const file of manifest.files) {
        const parts = normalizePath(file.path).split("/");
        let folderPath = "";
        for (const folder of parts.slice(0, -1)) {
          folderPath = folderPath ? folderPath + "/" + folder : folder;
          state.openFolders.add(folderPath);
        }
      }
    }

    function setupPanelResize(resizer, options) {
      const minWidth = Number(resizer.getAttribute("aria-valuemin"));
      const maxWidth = Number(resizer.getAttribute("aria-valuemax"));

      const setSidebarWidth = (width) => {
        const nextWidth = Math.min(maxWidth, Math.max(minWidth, Math.round(width)));
        shell.style.setProperty(options.cssVariable, nextWidth + "px");
        resizer.setAttribute("aria-valuenow", String(nextWidth));
      };

      setSidebarWidth(options.initialWidth);

      resizer.addEventListener("click", () => resizer.focus());
      resizer.addEventListener("pointerdown", (event) => {
        event.preventDefault();
        resizer.focus();
        resizer.setPointerCapture(event.pointerId);
      });
      resizer.addEventListener("pointermove", (event) => {
        if (!resizer.hasPointerCapture(event.pointerId)) return;
        setSidebarWidth(options.widthFromPointer(event));
      });
      resizer.addEventListener("pointerup", (event) => {
        if (resizer.hasPointerCapture(event.pointerId)) resizer.releasePointerCapture(event.pointerId);
      });
      resizer.addEventListener("keydown", (event) => {
        if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
        event.preventDefault();
        const currentWidth = Number(resizer.getAttribute("aria-valuenow"));
        setSidebarWidth(currentWidth + options.keyboardDelta(event.key));
      });
    }

    function renderGraph() {
      const positions = layoutFiles();
      const width = Math.max(920, Math.max(...positions.map((position) => position.x)) + 260);
      const height = Math.max(540, Math.max(...positions.map((position) => position.y)) + 120);
      const highlightedFiles = getHighlightedFileIds();
      const highlightedDependencies = getHighlightedDependencyIds();

      graph.innerHTML = '<svg viewBox="0 0 ' + width + ' ' + height + '" role="img" aria-label="Dependency graph"><defs><marker id="arrow" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto" markerUnits="strokeWidth"><path d="M0,0 L0,6 L9,3 z" fill="#64748b"></path></marker></defs></svg>';
      const svg = graph.querySelector("svg");

      for (const dependency of manifest.dependencies) {
        const from = positions.find((position) => position.file.id === dependency.fromFileId);
        const to = positions.find((position) => position.file.id === dependency.toFileId);
        if (!from || !to) continue;

        const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
        const startX = from.x + 220;
        const startY = from.y + 32;
        const endX = to.x;
        const endY = to.y + 32;
        const midX = startX + Math.max(60, (endX - startX) / 2);
        path.setAttribute("d", 'M ' + startX + ' ' + startY + ' C ' + midX + ' ' + startY + ', ' + midX + ' ' + endY + ', ' + endX + ' ' + endY);
        path.setAttribute("class", "edge" + (highlightedDependencies.has(dependency.id) ? " is-highlighted" : ""));
        path.setAttribute("marker-end", "url(#arrow)");
        svg.append(path);
      }

      for (const position of positions) {
        const group = document.createElementNS("http://www.w3.org/2000/svg", "g");
        group.setAttribute("class", "node" + (highlightedFiles.has(position.file.id) ? " is-highlighted" : ""));
        group.setAttribute("tabindex", "0");
        group.setAttribute("role", "button");
        group.setAttribute("aria-label", position.file.path);
        group.addEventListener("click", () => {
          state.selectedFileId = position.file.id;
          renderDetails();
        });
        group.addEventListener("keydown", (event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            state.selectedFileId = position.file.id;
            renderDetails();
          }
        });

        group.innerHTML = '<rect x="' + position.x + '" y="' + position.y + '" width="220" height="64"></rect>'
          + '<text x="' + (position.x + 14) + '" y="' + (position.y + 26) + '">' + escapeText(shortName(position.file.path)) + '</text>'
          + '<text class="node-path" x="' + (position.x + 14) + '" y="' + (position.y + 46) + '">' + escapeText(position.file.fileType + ' | ' + position.file.status) + '</text>';
        svg.append(group);
      }
    }

    function layoutFiles() {
      const depthById = new Map();
      const visit = (fileId, stack = new Set()) => {
        if (depthById.has(fileId)) return depthById.get(fileId);
        if (stack.has(fileId)) return 0;
        stack.add(fileId);
        const incoming = manifest.dependencies.filter((dependency) => dependency.toFileId === fileId);
        const depth = incoming.length === 0 ? 0 : Math.max(...incoming.map((dependency) => visit(dependency.fromFileId, stack) + 1));
        stack.delete(fileId);
        depthById.set(fileId, depth);
        return depth;
      };

      for (const file of manifest.files) visit(file.id);

      const lanes = new Map();
      for (const file of manifest.files) {
        const depth = depthById.get(file.id) ?? 0;
        if (!lanes.has(depth)) lanes.set(depth, []);
        lanes.get(depth).push(file);
      }

      const positions = [];
      for (const [depth, files] of lanes) {
        files.sort((a, b) => a.path.localeCompare(b.path));
        files.forEach((file, index) => {
          positions.push({ file, x: 40 + depth * 300, y: 40 + index * 110 });
        });
      }
      return positions;
    }

    function renderDetails() {
      const flow = manifest.userFlows.find((item) => item.id === state.selectedFlowId);
      const file = state.selectedFileId ? filesById.get(state.selectedFileId) : undefined;

      if (file) {
        details.innerHTML = '<dl>'
          + '<dt>Path</dt><dd><code>' + escapeText(file.path) + '</code></dd>'
          + '<dt>Status</dt><dd><span class="badge badge-' + file.status + '">' + escapeText(file.status) + '</span></dd>'
          + '<dt>Type</dt><dd>' + escapeText(file.fileType) + '</dd>'
          + '<dt>Purpose</dt><dd>' + escapeText(file.purpose) + '</dd>'
          + '<dt>Rationale</dt><dd>' + escapeText(file.rationale) + '</dd>'
          + '<dt>Change Summary</dt><dd>' + escapeText(file.changeSummary) + '</dd>'
          + listBlock("Implementation Notes", file.implementationNotes)
          + listBlock("Risks", file.risks)
          + '</dl>';
        return;
      }

      if (flow) {
        details.innerHTML = '<h3>' + escapeText(flow.name) + '</h3>'
          + '<p>' + escapeText(flow.goal) + '</p>'
          + '<ol class="step-list">' + [...flow.steps].sort((a, b) => a.order - b.order).map((step) => '<li>' + escapeText(step.description) + '</li>').join("") + '</ol>';
        return;
      }

      details.innerHTML = '<p>Select a file or user flow to inspect it. Selecting a user flow highlights its touched files and dependencies.</p>';
    }

    function listBlock(title, values) {
      if (!values?.length) return "";
      return '<dt>' + escapeText(title) + '</dt><dd><ul>' + values.map((value) => '<li>' + escapeText(value) + '</li>').join("") + '</ul></dd>';
    }

    function getHighlightedFileIds() {
      const flow = manifest.userFlows.find((item) => item.id === state.selectedFlowId);
      return new Set(flow?.touchedFileIds ?? []);
    }

    function getHighlightedDependencyIds() {
      const flow = manifest.userFlows.find((item) => item.id === state.selectedFlowId);
      return new Set(flow?.dependencyIds ?? []);
    }

    function normalizePath(filePath) {
      return String(filePath).replaceAll(String.fromCharCode(92), "/");
    }

    function shortName(filePath) {
      const parts = normalizePath(filePath).split("/");
      return parts.at(-1) ?? filePath;
    }

    function escapeText(value) {
      return String(value).replace(/[&<>"']/g, (match) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\\\"": "&quot;", "'": "&#39;" }[match]));
    }

    render();
  </script>
</body>
</html>`;
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (match) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" }[match]));
}
