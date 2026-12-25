/**
 * Shared public task shape for every workbench client.
 * The server page strips `check` (the grader spec) before rendering —
 * only the public `setup` config ships to the browser.
 * The `setup` payload shape differs per workbench (fs/hosts/http for the
 * shell range, pattern params for the binary lab, etc.), hence `any`.
 */
export type WorkbenchTaskPublic = {
  id: string;
  idx: number;
  title: string;
  brief: string;
  xp: number;
  setup: any;
  solved: boolean;
  hints: string[];
};
