import type { ExtensionAPI, ExtensionContext } from "@earendil-works/pi-coding-agent";

/** Sample after factories have loaded, not from package installation or config files. */
export function hasCodexConversion(pi: ExtensionAPI): boolean {
	return pi.getCommands().some((command) => command.name === "codex" && command.source === "extension");
}

export function conversionOwnsFast(pi: ExtensionAPI, ctx: Pick<ExtensionContext, "model">): boolean {
	// Provider validates its own explicit custom-model policy before saving.
	return pi.getCommands().some(command => command.name === "codex-provider" && command.source === "extension") &&
		(ctx.model?.api === "openai-codex-responses" || ctx.model?.api === "openai-responses");
}
