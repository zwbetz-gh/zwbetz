import { createFileRoute } from "@tanstack/react-router";
import Page from "#/components/Page";
import { tools } from "#/features/tools/catalog";
import { SoundMachine } from "#/features/tools/sound-machine/player";
import { pageHead } from "#/site/page-metadata";

const tool = tools["sound-machine"];
const { title, description } = tool;

export const Route = createFileRoute("/tools/sound-machine")({
  staticData: { tool },
  head: () => pageHead({ title, description }),
  component: SoundMachineTool,
});

function SoundMachineTool(): React.JSX.Element {
  return (
    <Page title={title} ancestors={[{ title: "Tools", to: "/tools" }]}>
      <h1>{title}</h1>
      <SoundMachine />
    </Page>
  );
}
