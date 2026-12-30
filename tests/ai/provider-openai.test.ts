import { afterEach, describe, expect, test } from "bun:test";
import { createModel, openAIOptions } from "../../src/ai/provider";

const oldURL = process.env.OPENAI_BASE_URL;
const previous = process.env.OPEN_MEM_OPENAI_API;
const config = { provider: "openai", model: "custom" };

afterEach(() => {
	if (oldURL === undefined) delete process.env.OPENAI_BASE_URL;
	else process.env.OPENAI_BASE_URL = oldURL;
	if (previous === undefined) delete process.env.OPEN_MEM_OPENAI_API;
	else process.env.OPEN_MEM_OPENAI_API = previous;
});

describe("OpenAI-compatible chat", () => {
	test("keeps the configured API root including nested paths", () => {
		process.env.OPENAI_BASE_URL = "https://example.org/v1";
		expect(openAIOptions(config).baseURL).toBe("https://example.org/v1");
		expect(openAIOptions({ ...config, baseURL: "https://example.org/team/v1/" })).toMatchObject({
			baseURL: "https://example.org/team/v1/",
		});
		delete process.env.OPENAI_BASE_URL;
		expect(openAIOptions(config).baseURL).toBeUndefined();
	});

	test.skipIf(!hasAdapter())("uses Chat Completions only when requested", () => {
		delete process.env.OPEN_MEM_OPENAI_API;
		expect(createModel(config)).toMatchObject({ provider: "openai.responses" });
		process.env.OPEN_MEM_OPENAI_API = "chat";
		expect(createModel(config)).toMatchObject({ provider: "openai.chat", modelId: "custom" });
		expect(createModel({ ...config, openaiApi: "responses" })).toMatchObject({
			provider: "openai.responses",
		});
	});
});

function hasAdapter() {
	try {
		require.resolve("@ai-sdk/openai");
		return true;
	} catch {
		return false;
	}
}
