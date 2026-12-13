import { McpServer } from "@modelcontextprotocol/server";
import { createMcpHandler } from "agents/mcp/server";
import { z } from "zod";

const greetInputSchema = z
	.object({
		name: z.string().trim().min(1, "name must not be empty").max(100),
	})
	.strict();

const greetOutputSchema = z
	.object({
		greeting: z.string(),
	})
	.strict();

function isValidTimeZone(timeZone: string): boolean {
	try {
		new Intl.DateTimeFormat("en-US", { timeZone });
		return true;
	} catch {
		return false;
	}
}

const getTimeInputSchema = z
	.object({
		timezone: z
			.string()
			.trim()
			.min(1, "timezone must not be empty")
			.max(100)
			.refine(isValidTimeZone, "timezone must be a valid IANA timezone")
			.optional(),
	})
	.strict();

const getTimeOutputSchema = z
	.object({
		timezone: z.string(),
		isoTime: z.string(),
		localTime: z.string(),
	})
	.strict();

function createServer(): McpServer {
	const server = new McpServer({
		name: "stockroom-hello-world",
		version: "1.0.0",
	});

	server.registerTool(
		"greet",
		{
			description:
				"Return a friendly greeting for the required name. Use this when the user asks to be greeted or asks for a greeting for someone.",
			inputSchema: greetInputSchema,
			outputSchema: greetOutputSchema,
			annotations: {
				readOnlyHint: true,
				destructiveHint: false,
				idempotentHint: true,
				openWorldHint: false,
			},
		},
		async ({ name }) => {
			const greeting = `Hello, ${name}!`;
			return {
				content: [{ type: "text", text: greeting }],
				structuredContent: { greeting },
			};
		},
	);

	server.registerTool(
		"get_time",
		{
			description:
				"Return the current time. Supply a valid IANA timezone for local time; if omitted, UTC is used.",
			inputSchema: getTimeInputSchema,
			outputSchema: getTimeOutputSchema,
			annotations: {
				readOnlyHint: true,
				destructiveHint: false,
				idempotentHint: true,
				openWorldHint: false,
			},
		},
		async ({ timezone }) => {
			const effectiveTimezone = timezone ?? "UTC";
			const now = new Date();
			const isoTime = now.toISOString();
			const localTime = new Intl.DateTimeFormat("en-US", {
				dateStyle: "full",
				timeStyle: "long",
				timeZone: effectiveTimezone,
			}).format(now);
			const text = `Current time in ${effectiveTimezone}: ${localTime} (ISO 8601: ${isoTime})`;

			return {
				content: [{ type: "text", text }],
				structuredContent: {
					timezone: effectiveTimezone,
					isoTime,
					localTime,
				},
			};
		},
	);

	return server;
}

const mcpHandler = createMcpHandler(createServer, {
	route: "/mcp",
	responseMode: "json",
});

export default {
	fetch(request: Request, env: unknown, ctx: ExecutionContext): Promise<Response> {
		return mcpHandler(request, env, ctx);
	},
} satisfies ExportedHandler;
