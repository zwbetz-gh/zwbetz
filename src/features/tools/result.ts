export type ToolResult =
  | { status: "idle" }
  | { status: "success"; output: string }
  | { status: "error"; message: string };
