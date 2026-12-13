import { exports } from "cloudflare:workers";
import { describe, expect, it } from "vitest";

const protocolVersion = "2026-07-28";
const requestMeta = {
	"io.modelcontextprotocol/protocolVersion": protocolVersion,
	"io.modelcontextprotocol/clientInfo": {
		name: "step-01-tests",
		version: "1.0.0",
	},
	"io.modelcontextprotocol/clientCapabilities": {},
};

type RpcResponse = {
	jsonrpc: "2.0";
	id: number;
	result?: {
		resultType?: string;
		content?: Array<{ type: string; text?: string }>;
		structuredContent?: Record<string, unknown>;
		isError?: boolean;
		tools?: Array<Record<string, unknown>>;
	};
	error?: { code: number; message: string };
};

let nextRequestId = 1;

async function postMcp(
	method: string,
	params: Record<string, unknown> = {},
): Promise<{ response: Response; body: RpcResponse; id: number }> {
	const id = nextRequestId++;
	const headers = new Headers({
		Accept: "application/json, text/event-stream",
		"Content-Type": "application/json",
		"MCP-Protocol-Version": protocolVersion,
		"Mcp-Method": method,
	});
	if (typeof params.name === "string") {
		headers.set("Mcp-Name", params.name);
	}

	const request = new Request("https://example.com/mcp", {
		method: "POST",
		headers,
		body: JSON.stringify({
			jsonrpc: "2.0",
			id,
			method,
			params: { ...params, _meta: requestMeta },
		}),
	});
	const response = await exports.default.fetch(request);
	const body = (await response.json()) as RpcResponse;
	return { response, body, id };
}

function expectJsonRpcResponse(
	response: Response,
	body: RpcResponse,
	id: number,
): void {
	expect(response.status).toBe(200);
	expect(response.headers.get("content-type")).toContain("application/json");
	expect(body.jsonrpc).toBe("2.0");
	expect(body.id).toBe(id);
	expect(body.result !== undefined || body.error !== undefined).toBe(true);
}

function expectToolError(body: RpcResponse): void {
	const isProtocolError = body.error !== undefined;
	const isToolError = body.result?.isError === true;
	expect(isProtocolError || isToolError).toBe(true);
}

describe("Step 01 MCP endpoint", () => {
	it("discovers exactly the required tools with their input schemas and read-only annotations", async () => {
		const { response, body, id } = await postMcp("tools/list");
		expectJsonRpcResponse(response, body, id);

		const tools = body.result?.tools ?? [];
		expect(tools.map((tool) => tool.name)).toEqual(["greet", "get_time"]);
		const greet = tools[0];
		const getTime = tools[1];
		expect(greet).toMatchObject({
			description: expect.any(String),
			inputSchema: {
				type: "object",
				required: ["name"],
			},
			outputSchema: {
				type: "object",
				required: ["greeting"],
			},
			annotations: {
				readOnlyHint: true,
				destructiveHint: false,
			},
		});
		expect(getTime).toMatchObject({
			description: expect.any(String),
			inputSchema: { type: "object" },
			outputSchema: {
				type: "object",
				required: ["timezone", "isoTime", "localTime"],
			},
			annotations: {
				readOnlyHint: true,
				destructiveHint: false,
			},
		});
		expect((getTime.inputSchema as { required?: string[] }).required).toBeUndefined();
	});

	it("returns a valid greeting for a non-empty name", async () => {
		const { response, body, id } = await postMcp("tools/call", {
			name: "greet",
			arguments: { name: "Bilal" },
		});
		expectJsonRpcResponse(response, body, id);
		expect(body.result?.isError).toBeFalsy();
		expect(body.result?.content).toContainEqual({ type: "text", text: "Hello, Bilal!" });
		expect(body.result?.structuredContent).toEqual({ greeting: "Hello, Bilal!" });
	});

	it.each([
		["empty name", { name: "" }],
		["missing name", {}],
	])("rejects %s for greet", async (_description, args) => {
		const { response, body, id } = await postMcp("tools/call", {
			name: "greet",
			arguments: args,
		});
		expectJsonRpcResponse(response, body, id);
		expectToolError(body);
	});

	it("returns the current time in UTC when timezone is omitted", async () => {
		const before = Date.now();
		const { response, body, id } = await postMcp("tools/call", {
			name: "get_time",
			arguments: {},
		});
		const after = Date.now();
		expectJsonRpcResponse(response, body, id);

		const output = body.result?.structuredContent;
		expect(body.result?.isError).toBeFalsy();
		expect(output).toMatchObject({ timezone: "UTC", localTime: expect.any(String) });
		expect(Date.parse(output?.isoTime as string)).toBeGreaterThanOrEqual(before);
		expect(Date.parse(output?.isoTime as string)).toBeLessThanOrEqual(after);
	});

	it.each(["Asia/Karachi", "America/New_York"])(
		"returns the current time in valid timezone %s",
		async (timezone) => {
			const { response, body, id } = await postMcp("tools/call", {
				name: "get_time",
				arguments: { timezone },
			});
			expectJsonRpcResponse(response, body, id);
			expect(body.result?.isError).toBeFalsy();
			expect(body.result?.structuredContent).toMatchObject({
				timezone,
				isoTime: expect.any(String),
				localTime: expect.any(String),
			});
		},
	);

	it("rejects an invalid timezone with a recoverable MCP error", async () => {
		const { response, body, id } = await postMcp("tools/call", {
			name: "get_time",
			arguments: { timezone: "Not/A_Timezone" },
		});
		expectJsonRpcResponse(response, body, id);
		expectToolError(body);
	});

	it("returns a protocol error for an unknown tool", async () => {
		const { response, body, id } = await postMcp("tools/call", {
			name: "not_a_tool",
			arguments: {},
		});
		expectJsonRpcResponse(response, body, id);
		expectToolError(body);
	});

	it("keeps 20 simultaneous greet calls isolated across the actual Worker endpoint", async () => {
		const names = Array.from(
			{ length: 20 },
			(_, index) => `ConcurrentUser-${String(index).padStart(2, "0")}`,
		);
		const responses = await Promise.all(
			names.map((name) =>
				postMcp("tools/call", {
					name: "greet",
					arguments: { name },
				}),
			),
		);

		expect(responses).toHaveLength(20);
		for (const [index, { response, body, id }] of responses.entries()) {
			expectJsonRpcResponse(response, body, id);
			expect(body.result?.isError).toBeFalsy();
			const expectedName = names[index];
			const expectedGreeting = `Hello, ${expectedName}!`;
			expect(body.result?.structuredContent).toEqual({ greeting: expectedGreeting });
			expect(body.result?.content).toContainEqual({
				type: "text",
				text: expectedGreeting,
			});
			for (const otherName of names) {
				if (otherName !== expectedName) {
					expect(JSON.stringify(body)).not.toContain(otherName);
				}
			}
		}
	});
});
