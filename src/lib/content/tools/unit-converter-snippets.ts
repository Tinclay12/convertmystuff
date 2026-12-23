import type { ToolContentEnrichment } from "@/lib/content/types";
import { unitConverterConfigs } from "@/lib/tools/logic/unit-conversions";

const tierA = (blocks: ToolContentEnrichment["contentBlocks"]): ToolContentEnrichment => ({
  contentTier: "A",
  contentBlocks: blocks,
});

const buildSnippet = (toolId: string): ToolContentEnrichment => {
  const config = unitConverterConfigs[toolId];
  if (!config) {
    return tierA([]);
  }

  const fromLabel = config.inputLabel;
  const toLabel = config.outputLabel;
  const samples = config.tableValues ?? [1, 10, 100];
  const format = new Intl.NumberFormat("en-US", { maximumSignificantDigits: 8 });
  const examples = samples.slice(0, 3).flatMap((value) => {
    const converted = config.convert(value);
    return converted.ok ? [`${format.format(value)} ${fromLabel} ≈ ${format.format(converted.value)} ${toLabel}`] : [];
  });

  return tierA([
    {
      id: "conversion-context",
      title: `Quick reference for ${fromLabel} to ${toLabel}`,
      variant: "info",
      paragraphs: examples,
      linkedToolIds: config.reverseToolId ? [config.reverseToolId] : undefined,
    },
  ]);
};

export const unitConverterSnippets: Record<string, ToolContentEnrichment> = Object.fromEntries(
  Object.keys(unitConverterConfigs).map((toolId) => [toolId, buildSnippet(toolId)]),
);
