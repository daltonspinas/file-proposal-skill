export type FileProposalManifest = {
  id: string;
  title: string;
  summary: string;
  scope: ProposalScope;
  files: ProposedFile[];
  dependencies: FileDependency[];
  userFlows: UserFlow[];
  validation: ProposalValidation;
};

export type ProposalScope = {
  featureName: string;
  goal: string;
  assumptions: string[];
  nonGoals: string[];
};

export type ProposedFile = {
  id: string;
  path: string;
  status: "new" | "modified" | "deleted";
  fileType:
    | "component"
    | "service"
    | "store"
    | "model"
    | "schema"
    | "api-client"
    | "test"
    | "style"
    | "config"
    | "other";
  purpose: string;
  rationale: string;
  changeSummary: string;
  implementationNotes?: string[];
  risks?: string[];
};

export type FileDependency = {
  id: string;
  fromFileId: string;
  toFileId: string;
  relationship:
    | "imports"
    | "renders"
    | "injects"
    | "calls"
    | "reads"
    | "writes"
    | "validates"
    | "routes-to"
    | "uses-type"
    | "other";
  description: string;
  strength: "required" | "optional";
};

export type UserFlow = {
  id: string;
  name: string;
  actor: string;
  goal: string;
  steps: UserFlowStep[];
  touchedFileIds: string[];
  dependencyIds: string[];
};

export type UserFlowStep = {
  order: number;
  description: string;
  fileIds: string[];
  dependencyIds?: string[];
};

export type ProposalValidation = {
  status: "not-validated" | "valid" | "warning" | "invalid";
  checks: ValidationCheck[];
};

export type ValidationCheck = {
  id: string;
  severity: "info" | "warning" | "error";
  category:
    | "schema"
    | "missing-purpose"
    | "missing-dependency"
    | "orphan-file"
    | "invalid-flow"
    | "path-conflict"
    | "architecture"
    | "other";
  message: string;
  fileIds?: string[];
  dependencyIds?: string[];
  flowIds?: string[];
};
