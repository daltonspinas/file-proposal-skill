import { renderViewerHtml } from "./templates/viewer.html.mjs";
import { validateManifest } from "./validate-manifest.mjs";

export function renderProposalViewer(manifest, options = {}) {
  const result = validateManifest(manifest);
  if (!result.valid && options.validate !== false) {
    const error = new Error(`Invalid proposal manifest:\n${result.errors.map((item) => `- ${item}`).join("\n")}`);
    error.validationErrors = result.errors;
    throw error;
  }

  return renderViewerHtml(manifest);
}
