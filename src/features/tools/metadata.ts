export type ToolMetadata = {
  title: string;
  description: string;
};

declare module "@tanstack/react-router" {
  interface StaticDataRouteOption {
    tool?: ToolMetadata;
  }
}
