const FILE_STATUSES = new Set(["new", "modified", "deleted"]);
const FILE_TYPES = new Set([
  "component",
  "service",
  "store",
  "model",
  "schema",
  "api-client",
  "test",
  "style",
  "config",
  "other"
]);
const RELATIONSHIPS = new Set([
  "imports",
  "renders",
  "injects",
  "calls",
  "reads",
  "writes",
  "validates",
  "routes-to",
  "uses-type",
  "other"
]);
const STRENGTHS = new Set(["required", "optional"]);
const VALIDATION_STATUSES = new Set(["not-validated", "valid", "warning", "invalid"]);
const CHECK_SEVERITIES = new Set(["info", "warning", "error"]);
const CHECK_CATEGORIES = new Set([
  "schema",
  "missing-purpose",
  "missing-dependency",
  "orphan-file",
  "invalid-flow",
  "path-conflict",
  "architecture",
  "other"
]);

export function validateManifest(manifest) {
  const errors = [];

  if (!isObject(manifest)) {
    return { valid: false, errors: ["Manifest must be a JSON object."] };
  }

  requireString(manifest, "id", errors);
  requireString(manifest, "title", errors);
  requireString(manifest, "summary", errors);
  requireObject(manifest, "scope", errors);
  requireArray(manifest, "files", errors);
  requireArray(manifest, "dependencies", errors);
  requireArray(manifest, "userFlows", errors);
  requireObject(manifest, "validation", errors);

  if (isObject(manifest.scope)) {
    requireString(manifest.scope, "featureName", errors, "scope");
    requireString(manifest.scope, "goal", errors, "scope");
    requireArray(manifest.scope, "assumptions", errors, "scope");
    requireArray(manifest.scope, "nonGoals", errors, "scope");
    validateStringArray(manifest.scope.assumptions, "scope.assumptions", errors);
    validateStringArray(manifest.scope.nonGoals, "scope.nonGoals", errors);
  }

  if (isObject(manifest.validation)) {
    requireEnum(manifest.validation, "status", VALIDATION_STATUSES, errors, "validation");
    requireArray(manifest.validation, "checks", errors, "validation");
    if (Array.isArray(manifest.validation.checks)) {
      for (const [index, check] of manifest.validation.checks.entries()) {
        const label = `validation.checks[${index}]`;
        if (!isObject(check)) {
          errors.push(`${label} must be an object.`);
          continue;
        }
        requireString(check, "id", errors, label);
        requireEnum(check, "severity", CHECK_SEVERITIES, errors, label);
        requireEnum(check, "category", CHECK_CATEGORIES, errors, label);
        requireString(check, "message", errors, label);
        optionalStringArray(check, "fileIds", errors, label);
        optionalStringArray(check, "dependencyIds", errors, label);
        optionalStringArray(check, "flowIds", errors, label);
      }
    }
  }

  const fileIds = new Set();
  const dependencyIds = new Set();

  if (Array.isArray(manifest.files)) {
    for (const [index, file] of manifest.files.entries()) {
      const label = `files[${index}]`;
      if (!isObject(file)) {
        errors.push(`${label} must be an object.`);
        continue;
      }
      requireString(file, "id", errors, label);
      requireString(file, "path", errors, label);
      requireString(file, "purpose", errors, label);
      requireString(file, "rationale", errors, label);
      requireString(file, "changeSummary", errors, label);
      requireEnum(file, "status", FILE_STATUSES, errors, label);
      requireEnum(file, "fileType", FILE_TYPES, errors, label);
      optionalStringArray(file, "implementationNotes", errors, label);
      optionalStringArray(file, "risks", errors, label);

      if (typeof file.id === "string") {
        if (fileIds.has(file.id)) errors.push(`duplicate file id: ${file.id}`);
        fileIds.add(file.id);
      }
    }
  }

  if (Array.isArray(manifest.dependencies)) {
    for (const [index, dependency] of manifest.dependencies.entries()) {
      const label = `dependencies[${index}]`;
      if (!isObject(dependency)) {
        errors.push(`${label} must be an object.`);
        continue;
      }
      requireString(dependency, "id", errors, label);
      requireString(dependency, "fromFileId", errors, label);
      requireString(dependency, "toFileId", errors, label);
      requireEnum(dependency, "relationship", RELATIONSHIPS, errors, label);
      requireString(dependency, "description", errors, label);
      requireEnum(dependency, "strength", STRENGTHS, errors, label);

      if (typeof dependency.id === "string") {
        if (dependencyIds.has(dependency.id)) errors.push(`duplicate dependency id: ${dependency.id}`);
        dependencyIds.add(dependency.id);
      }
      if (dependency.fromFileId && !fileIds.has(dependency.fromFileId)) {
        errors.push(`dependency ${dependency.id} references missing fromFileId: ${dependency.fromFileId}`);
      }
      if (dependency.toFileId && !fileIds.has(dependency.toFileId)) {
        errors.push(`dependency ${dependency.id} references missing toFileId: ${dependency.toFileId}`);
      }
    }
  }

  if (Array.isArray(manifest.userFlows)) {
    for (const [index, flow] of manifest.userFlows.entries()) {
      const label = `userFlows[${index}]`;
      if (!isObject(flow)) {
        errors.push(`${label} must be an object.`);
        continue;
      }
      requireString(flow, "id", errors, label);
      requireString(flow, "name", errors, label);
      requireString(flow, "actor", errors, label);
      requireString(flow, "goal", errors, label);
      requireArray(flow, "steps", errors, label);
      requireArray(flow, "touchedFileIds", errors, label);
      requireArray(flow, "dependencyIds", errors, label);

      validateIdReferences(flow.touchedFileIds, fileIds, `flow ${flow.id} references missing touchedFileId`, errors);
      validateIdReferences(flow.dependencyIds, dependencyIds, `flow ${flow.id} references missing dependencyId`, errors);

      if (Array.isArray(flow.steps)) {
        for (const [stepIndex, step] of flow.steps.entries()) {
          const stepLabel = `userFlows[${flow.id}].steps[${stepIndex}]`;
          if (!isObject(step)) {
            errors.push(`${stepLabel} must be an object.`);
            continue;
          }
          requireNumber(step, "order", errors, stepLabel);
          requireString(step, "description", errors, stepLabel);
          requireArray(step, "fileIds", errors, stepLabel);
          optionalStringArray(step, "dependencyIds", errors, stepLabel);

          for (const fileId of step.fileIds ?? []) {
            if (!fileIds.has(fileId)) errors.push(`flow ${flow.id} step ${step.order} references missing fileId: ${fileId}`);
          }
          for (const dependencyId of step.dependencyIds ?? []) {
            if (!dependencyIds.has(dependencyId)) errors.push(`flow ${flow.id} step ${step.order} references missing dependencyId: ${dependencyId}`);
          }
        }
      }
    }
  }

  return { valid: errors.length === 0, errors };
}

function isObject(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function requireString(object, key, errors, prefix = "manifest") {
  if (!object || typeof object[key] !== "string" || object[key].trim() === "") {
    errors.push(`${prefix}.${key} must be a non-empty string.`);
  }
}

function requireNumber(object, key, errors, prefix = "manifest") {
  if (!object || typeof object[key] !== "number" || !Number.isFinite(object[key])) {
    errors.push(`${prefix}.${key} must be a number.`);
  }
}

function requireArray(object, key, errors, prefix = "manifest") {
  if (!object || !Array.isArray(object[key])) {
    errors.push(`${prefix}.${key} must be an array.`);
  }
}

function requireObject(object, key, errors, prefix = "manifest") {
  if (!isObject(object[key])) {
    errors.push(`${prefix}.${key} must be an object.`);
  }
}

function requireEnum(object, key, allowed, errors, prefix) {
  if (!allowed.has(object?.[key])) {
    errors.push(`${prefix}.${key} must be one of: ${Array.from(allowed).join(", ")}.`);
  }
}

function optionalStringArray(object, key, errors, prefix) {
  if (object[key] === undefined) return;
  validateStringArray(object[key], `${prefix}.${key}`, errors);
}

function validateStringArray(value, label, errors) {
  if (!Array.isArray(value) || value.some((item) => typeof item !== "string")) {
    errors.push(`${label} must be an array of strings.`);
  }
}

function validateIdReferences(ids, knownIds, messagePrefix, errors) {
  if (!Array.isArray(ids)) return;
  for (const id of ids) {
    if (typeof id !== "string") errors.push(`${messagePrefix}: ${String(id)}`);
    else if (!knownIds.has(id)) errors.push(`${messagePrefix}: ${id}`);
  }
}
