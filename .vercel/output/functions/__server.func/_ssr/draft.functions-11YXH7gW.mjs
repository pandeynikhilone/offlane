import { n as TSS_SERVER_FUNCTION, t as createServerFn } from "./ssr.mjs";
import { a as RESUME_BRIEF } from "./resume-j6mDbM3D.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/draft.functions-11YXH7gW.js
var createServerRpc = (serverFnMeta, splitImportFn) => {
	const url = "/_serverFn/" + serverFnMeta.id;
	return Object.assign(splitImportFn, {
		url,
		serverFnMeta,
		[TSS_SERVER_FUNCTION]: true
	});
};
var calls = [];
function allowed() {
	const now = Date.now();
	while (calls.length > 0 && now - calls[0] > 6e5) calls.shift();
	if (calls.length >= 8) return false;
	calls.push(now);
	return true;
}
function readInput(input) {
	if (!input || typeof input !== "object") throw new Error("Missing draft details.");
	const value = input;
	const company = typeof value.company === "string" ? value.company.slice(0, 120).trim() : "";
	const role = typeof value.role === "string" ? value.role.slice(0, 160).trim() : "";
	const jd = typeof value.jd === "string" ? value.jd.slice(0, 3500).trim() : "";
	const hits = typeof value.hits === "string" ? value.hits.slice(0, 300).trim() : "";
	const kind = value.kind === "note" ? "note" : "cover";
	if (jd.length < 40) throw new Error("Paste a longer job description first.");
	return {
		company,
		role,
		jd,
		kind,
		hits
	};
}
var draftNote_createServerFn_handler = createServerRpc({
	id: "891279de0f419c353755269374d9d23503d9d2a1ccb76ae82da7db8277cdf4bd",
	name: "draftNote",
	filename: "src/lib/draft.functions.ts"
}, (opts) => draftNote.__executeServer(opts));
var draftNote = createServerFn({ method: "POST" }).validator(readInput).handler(draftNote_createServerFn_handler, async ({ data }) => {
	const apiKey = process.env.XAI_API_KEY;
	if (!apiKey) return {
		ok: false,
		error: "Grok drafting is unavailable in this preview. Use the resume note."
	};
	if (!allowed()) return {
		ok: false,
		error: "Draft limit reached for now. Use the resume note, then try again later."
	};
	const shape = data.kind === "note" ? "Write a LinkedIn note under 75 words. No subject line." : "Write a cover note of 120 to 160 words. No subject line.";
	const response = await fetch("https://api.x.ai/v1/chat/completions", {
		method: "POST",
		headers: {
			"Content-Type": "application/json",
			Authorization: `Bearer ${apiKey}`
		},
		body: JSON.stringify({
			model: "grok-4.5",
			max_tokens: 420,
			temperature: .4,
			messages: [{
				role: "system",
				content: "You draft job-application text. Use only the resume facts provided. Never invent employers, dates, metrics, degrees, or skills. Plain text only."
			}, {
				role: "user",
				content: `${shape}
Company: ${data.company || "the hiring team"}
Role: ${data.role || "the open role"}
Skills from his resume that appear in the description: ${data.hits || "use the closest real overlap"}

Job description:
${data.jd}

Resume facts:
${RESUME_BRIEF}`
			}]
		})
	});
	if (!response.ok) return {
		ok: false,
		error: `Drafter returned ${response.status}. The resume note is still usable.`
	};
	const text = (await response.json()).choices?.[0]?.message?.content?.trim() ?? "";
	if (!text) return {
		ok: false,
		error: "Drafter returned an empty note."
	};
	return {
		ok: true,
		text
	};
});
//#endregion
export { draftNote_createServerFn_handler };
