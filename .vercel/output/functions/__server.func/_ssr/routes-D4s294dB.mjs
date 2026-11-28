import { i as __toESM } from "../_runtime.mjs";
import { U as isRedirect, b as require_jsx_runtime, q as require_react, y as useRouter } from "../_libs/@tanstack/react-router+[...].mjs";
import { n as TSS_SERVER_FUNCTION, r as getServerFnById, t as createServerFn } from "./ssr.mjs";
import { c as skillsInText, i as EXPERIENCE, n as EDUCATION, o as canonicalSkill, r as EVIDENCE, s as skillLabel, t as DEFAULT_PROFILE } from "./resume-j6mDbM3D.mjs";
import { a as ListChecks, c as Check, i as Plus, l as CalendarCheck, o as FileText, r as Trash2, s as Compass, t as User, u as ArrowUpRight } from "../_libs/lucide-react.mjs";
import { n as create, t as persist } from "../_libs/zustand.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/routes-D4s294dB.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function useServerFn(serverFn) {
	const router = useRouter();
	return import_react.useCallback(async (...args) => {
		try {
			const res = await serverFn(...args);
			if (isRedirect(res)) throw res;
			return res;
		} catch (err) {
			if (isRedirect(err)) {
				err.options._fromLocation = router.stores.location.get();
				return router.navigate(router.resolveRedirect(err).options);
			}
			throw err;
		}
	}, [router, serverFn]);
}
function boardsFor(titles) {
	const query = titles.map((title) => title.trim()).filter(Boolean).slice(0, 4).join(" ");
	const encoded = encodeURIComponent(query || "frontend developer intern");
	return [
		{
			name: "LinkedIn",
			detail: "Internship and entry level, India, past week",
			href: `https://www.linkedin.com/jobs/search/?keywords=${encoded}&location=India&f_E=1%2C2&f_TPR=r604800`
		},
		{
			name: "Naukri",
			detail: "Keyword search, 0 years",
			href: `https://www.naukri.com/frontend-developer-jobs?k=${encoded}&experience=0`
		},
		{
			name: "Internshala",
			detail: "Frontend development internships",
			href: "https://internshala.com/internships/frontend-development-internship/"
		},
		{
			name: "Unstop",
			detail: "Internships and hiring challenges",
			href: "https://unstop.com/internships"
		},
		{
			name: "Wellfound",
			detail: "Startup software roles in India",
			href: "https://wellfound.com/role/l/software-engineer/india"
		},
		{
			name: "Cutshort",
			detail: "React roles at startups",
			href: "https://cutshort.io/jobs/react-developer-jobs-in-india"
		}
	];
}
var createSsrRpc = (functionId) => {
	const url = "/_serverFn/" + functionId;
	const serverFnMeta = { id: functionId };
	const fn = async (...args) => {
		return (await getServerFnById(functionId, { origin: "server" }))(...args);
	};
	return Object.assign(fn, {
		url,
		serverFnMeta,
		[TSS_SERVER_FUNCTION]: true
	});
};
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
var draftNote = createServerFn({ method: "POST" }).validator(readInput).handler(createSsrRpc("891279de0f419c353755269374d9d23503d9d2a1ccb76ae82da7db8277cdf4bd"));
function clamp(value) {
	return Math.max(8, Math.min(97, Math.round(value)));
}
function labelFor(score) {
	if (score >= 82) return "Strong";
	if (score >= 68) return "Good";
	if (score >= 52) return "Partial";
	return "Stretch";
}
function preferenceAdjust(score, profile, kind, mode, location) {
	let next = score;
	if (kind === "internship" && !profile.internship) next -= 12;
	if (kind === "full-time" && !profile.fullTime) next -= 12;
	if (mode === "remote" && !profile.remote) next -= 8;
	const local = location.toLowerCase().includes("lucknow");
	if (mode === "onsite" && !profile.relocate && !local) next -= 14;
	return next;
}
function pack(score, hits, missing, niceHits) {
	const value = clamp(score);
	return {
		score: value,
		label: labelFor(value),
		hits,
		missing,
		niceHits
	};
}
function scoreTarget(role, profile) {
	const have = new Set(profile.skills);
	const hits = role.must.filter((skill) => have.has(skill));
	const missing = role.must.filter((skill) => !have.has(skill));
	const niceHits = role.nice.filter((skill) => have.has(skill));
	const mustRatio = role.must.length ? hits.length / role.must.length : .5;
	const niceRatio = role.nice.length ? niceHits.length / role.nice.length : 0;
	return pack(preferenceAdjust(38 + mustRatio * 46 + niceRatio * 16, profile, role.kind, role.mode, role.location), hits, missing, niceHits);
}
function scoreCustom(input, profile) {
	const mentioned = skillsInText(`${input.title}\n${input.blurb}`);
	const have = new Set(profile.skills);
	if (mentioned.length === 0) return pack(preferenceAdjust(48, profile, input.kind, input.mode, input.location), [], [], []);
	const hits = mentioned.filter((skill) => have.has(skill));
	const missing = mentioned.filter((skill) => !have.has(skill));
	return pack(preferenceAdjust(32 + hits.length / mentioned.length * 62, profile, input.kind, input.mode, input.location), hits, missing, []);
}
function scoreJobText(text, profile) {
	const mentioned = skillsInText(text);
	const have = new Set(profile.skills);
	if (mentioned.length === 0) return pack(40, [], [], []);
	const hits = mentioned.filter((skill) => have.has(skill));
	const missing = mentioned.filter((skill) => !have.has(skill));
	return pack(30 + hits.length / mentioned.length * 65, hits, missing, []);
}
function proofFor(hits) {
	const lines = EVIDENCE.map((item) => ({
		text: item.text,
		overlap: item.skills.filter((skill) => hits.includes(skill)).length
	})).filter((item) => item.overlap > 0).sort((a, b) => b.overlap - a.overlap).slice(0, 2).map((item) => item.text);
	if (lines.length > 0) return lines;
	return EVIDENCE.slice(0, 2).map((item) => item.text);
}
function localNote(opts) {
	const company = opts.company.trim() || "your team";
	const role = opts.role.trim() || "this role";
	const skills = (opts.hits.length ? opts.hits : opts.profile.skills.slice(0, 4)).slice(0, 5).map(skillLabel).join(", ");
	const proofs = proofFor(opts.hits.length ? opts.hits : ["react", "javascript"]);
	if (opts.kind === "note") return [
		`Hi ${company} — I'm ${opts.profile.name}, an MCA student in ${opts.profile.city} building frontend-heavy products (React, Next.js, Node).`,
		`The ${role} lines up with ${skills}. Recent proof: ${proofs[0]}`,
		`Portfolio ${opts.profile.site} and GitHub ${opts.profile.github}. Happy to share TruLoop if useful.`
	].join(" ");
	return [
		`Hello ${company},`,
		"",
		`I'm ${opts.profile.name}, a frontend-focused full-stack developer and MCA student at Amity University Lucknow. I'm applying for ${role}.`,
		"",
		`The overlap with my work is ${skills}. ${proofs[0]} ${proofs[1] ?? ""}`.trim(),
		"",
		`I can share TruLoop (Next.js, Express, MongoDB), my GitHub (${opts.profile.github}), and the portfolio at ${opts.profile.site}.`,
		"",
		`Thank you,`,
		opts.profile.name,
		`${opts.profile.phone} · ${opts.profile.email} · ${opts.profile.city}`
	].join("\n");
}
function labels(keys) {
	return keys.map(skillLabel).join(", ");
}
function dayKey(date = /* @__PURE__ */ new Date()) {
	const month = String(date.getMonth() + 1).padStart(2, "0");
	const day = String(date.getDate()).padStart(2, "0");
	return `${date.getFullYear()}-${month}-${day}`;
}
function blankChecks() {
	return {
		day: dayKey(),
		scan: false,
		apply: false,
		outreach: false
	};
}
var useOfflane = create()(persist((set, get) => ({
	profile: DEFAULT_PROFILE,
	custom: [],
	tracked: [],
	checks: blankChecks(),
	setProfile: (patch) => set({ profile: {
		...get().profile,
		...patch
	} }),
	addSkill: (skill) => {
		const key = canonicalSkill(skill);
		if (!key || get().profile.skills.includes(key)) return;
		set({ profile: {
			...get().profile,
			skills: [...get().profile.skills, key]
		} });
	},
	removeSkill: (skill) => set({ profile: {
		...get().profile,
		skills: get().profile.skills.filter((item) => item !== skill)
	} }),
	addTitle: (title) => {
		const value = title.trim();
		if (!value || get().profile.titles.some((item) => item.toLowerCase() === value.toLowerCase())) return;
		set({ profile: {
			...get().profile,
			titles: [...get().profile.titles, value]
		} });
	},
	removeTitle: (title) => set({ profile: {
		...get().profile,
		titles: get().profile.titles.filter((item) => item !== title)
	} }),
	resetProfile: () => set({ profile: DEFAULT_PROFILE }),
	addCustom: (role) => {
		const id = `custom-${crypto.randomUUID()}`;
		const savedAt = (/* @__PURE__ */ new Date()).toISOString();
		set({
			custom: [...get().custom, {
				...role,
				id
			}],
			tracked: [...get().tracked.filter((item) => item.roleId !== id), {
				roleId: id,
				stage: "saved",
				note: "",
				savedAt
			}]
		});
		return id;
	},
	removeCustom: (id) => set({
		custom: get().custom.filter((item) => item.id !== id),
		tracked: get().tracked.filter((item) => item.roleId !== id)
	}),
	setStage: (roleId, stage) => {
		const now = (/* @__PURE__ */ new Date()).toISOString();
		if (!get().tracked.find((item) => item.roleId === roleId)) {
			set({ tracked: [...get().tracked, {
				roleId,
				stage,
				note: "",
				savedAt: now,
				appliedAt: stage === "applied" || stage === "interview" || stage === "offer" ? now : void 0
			}] });
			return;
		}
		set({ tracked: get().tracked.map((item) => item.roleId === roleId ? {
			...item,
			stage,
			appliedAt: item.appliedAt ?? (stage === "applied" || stage === "interview" || stage === "offer" ? now : void 0)
		} : item) });
	},
	setNote: (roleId, note) => set({ tracked: get().tracked.map((item) => item.roleId === roleId ? {
		...item,
		note
	} : item) }),
	removeTracked: (roleId) => set({ tracked: get().tracked.filter((item) => item.roleId !== roleId) }),
	toggleCheck: (key) => {
		const today = dayKey();
		const checks = get().checks.day === today ? get().checks : blankChecks();
		set({ checks: {
			...checks,
			day: today,
			[key]: !checks[key]
		} });
	},
	resetDesk: () => set({
		profile: DEFAULT_PROFILE,
		custom: [],
		tracked: [],
		checks: blankChecks()
	})
}), {
	name: "offlane-v1",
	skipHydration: true,
	partialize: (state) => ({
		profile: state.profile,
		custom: state.custom,
		tracked: state.tracked,
		checks: state.checks
	})
}));
var ROLES = [
	{
		id: "razorpay-fe-intern",
		company: "Razorpay",
		title: "Frontend Engineer Intern",
		kind: "internship",
		mode: "hybrid",
		location: "Bengaluru",
		lane: "product",
		must: [
			"react",
			"javascript",
			"typescript"
		],
		nice: [
			"next.js",
			"redux",
			"tailwind",
			"git",
			"rest"
		],
		why: "Payments UI. React, TypeScript, and Redux from your internships are the overlap.",
		url: "https://razorpay.com/jobs/"
	},
	{
		id: "groww-intern",
		company: "Groww",
		title: "SDE Intern, Frontend",
		kind: "internship",
		mode: "hybrid",
		location: "Bengaluru",
		lane: "product",
		must: ["react", "javascript"],
		nice: [
			"typescript",
			"next.js",
			"git",
			"rest"
		],
		why: "Consumer fintech UI. Your React internship work is the direct fit.",
		url: "https://groww.in/careers"
	},
	{
		id: "swiggy-intern",
		company: "Swiggy",
		title: "Frontend Intern",
		kind: "internship",
		mode: "hybrid",
		location: "Bengaluru",
		lane: "product",
		must: ["react", "javascript"],
		nice: [
			"typescript",
			"redux",
			"rest",
			"css"
		],
		why: "High-traffic product UI. Pagination and responsive work at We Analyz transfers.",
		url: "https://careers.swiggy.com/"
	},
	{
		id: "phonepe-fe",
		company: "PhonePe",
		title: "Frontend Engineer, early career",
		kind: "full-time",
		mode: "hybrid",
		location: "Bengaluru",
		lane: "product",
		must: [
			"react",
			"javascript",
			"typescript"
		],
		nice: [
			"redux",
			"rest",
			"git"
		],
		why: "Early-career product frontend. Lead with Redux state and Fluent UI delivery.",
		url: "https://www.phonepe.com/careers/"
	},
	{
		id: "browserstack-fe",
		company: "BrowserStack",
		title: "Frontend Engineer",
		kind: "full-time",
		mode: "remote",
		location: "India, remote-first",
		lane: "product",
		must: [
			"react",
			"javascript",
			"typescript"
		],
		nice: [
			"html",
			"css",
			"git"
		],
		why: "Remote-first developer tools. A Lucknow base is less of a blocker here.",
		url: "https://www.browserstack.com/careers"
	},
	{
		id: "postman-fe",
		company: "Postman",
		title: "Software Engineer, Frontend",
		kind: "full-time",
		mode: "hybrid",
		location: "Bengaluru",
		lane: "product",
		must: [
			"javascript",
			"typescript",
			"react"
		],
		nice: [
			"node.js",
			"rest",
			"git"
		],
		why: "API product company. REST integration and TypeScript charts are the proof.",
		url: "https://www.postman.com/company/careers/"
	},
	{
		id: "freshworks-ase",
		company: "Freshworks",
		title: "Associate Software Engineer, UI",
		kind: "full-time",
		mode: "hybrid",
		location: "Chennai",
		lane: "product",
		must: [
			"javascript",
			"html",
			"css"
		],
		nice: [
			"react",
			"typescript",
			"git"
		],
		why: "Associate UI roles hire from internships. Keep the component work up front.",
		url: "https://www.freshworks.com/company/careers/"
	},
	{
		id: "meesho-fe",
		company: "Meesho",
		title: "Frontend Engineer I",
		kind: "full-time",
		mode: "hybrid",
		location: "Bengaluru",
		lane: "product",
		must: ["react", "javascript"],
		nice: [
			"typescript",
			"next.js",
			"redux"
		],
		why: "Marketplace UI at scale. TruLoop's cards and review sections are the portfolio piece.",
		url: "https://careers.meesho.com/"
	},
	{
		id: "zoho-trainee",
		company: "Zoho",
		title: "Software Developer, web",
		kind: "full-time",
		mode: "onsite",
		location: "Chennai",
		lane: "product",
		must: ["java", "javascript"],
		nice: [
			"mysql",
			"html",
			"css",
			"git"
		],
		why: "Zoho still hires through web and Java fundamentals, both of which are on the resume.",
		url: "https://www.zoho.com/careers/"
	},
	{
		id: "zerodha-swe",
		company: "Zerodha",
		title: "Software Engineer",
		kind: "full-time",
		mode: "onsite",
		location: "Bengaluru",
		lane: "product",
		must: ["javascript"],
		nice: [
			"python",
			"react",
			"git"
		],
		why: "Small team, broad stack. JavaScript plus a shipped full-stack project is the case.",
		url: "https://zerodha.com/careers"
	},
	{
		id: "microsoft-intern",
		company: "Microsoft",
		title: "University internship, software",
		kind: "internship",
		mode: "hybrid",
		location: "Hyderabad / Noida / Bengaluru",
		lane: "campus",
		must: ["javascript", "data structures"],
		nice: [
			"java",
			"python",
			"c++",
			"git"
		],
		why: "The screen is DSA plus one language. Java, C++, and Python are on the resume; the gap is algorithms proof.",
		url: "https://jobs.careers.microsoft.com/global/en/search?q=intern&lc=India"
	},
	{
		id: "google-intern",
		company: "Google",
		title: "Software engineering intern",
		kind: "internship",
		mode: "hybrid",
		location: "India",
		lane: "campus",
		must: ["javascript", "data structures"],
		nice: [
			"java",
			"python",
			"c++"
		],
		why: "Stretch campus role. Apply only with a tight DSA set; the resume alone will not carry the interview.",
		url: "https://www.google.com/about/careers/applications/jobs/results?q=software%20engineer%20intern&location=India"
	},
	{
		id: "amazon-intern",
		company: "Amazon",
		title: "SDE internship",
		kind: "internship",
		mode: "onsite",
		location: "India",
		lane: "campus",
		must: ["java", "data structures"],
		nice: ["python", "git"],
		why: "Java is listed. Leadership principles and DSA are the actual filter, not React.",
		url: "https://www.amazon.jobs/en/search?base_query=software%20development%20engineer%20intern&loc_query=India"
	},
	{
		id: "tcs-fresher",
		company: "TCS",
		title: "Systems Engineer, digital",
		kind: "full-time",
		mode: "hybrid",
		location: "India",
		lane: "services",
		must: ["java", "javascript"],
		nice: [
			"mysql",
			"html",
			"css",
			"python"
		],
		why: "Volume fresher path. Useful backup while product applications are in flight. MCA placements often land here.",
		url: "https://www.tcs.com/careers"
	},
	{
		id: "accenture-ase",
		company: "Accenture",
		title: "Advanced App Engineering Associate",
		kind: "full-time",
		mode: "hybrid",
		location: "India",
		lane: "services",
		must: ["javascript"],
		nice: [
			"java",
			"react",
			"html",
			"css",
			"mysql"
		],
		why: "Application engineering associate tracks take React and Java freshers. Treat as a parallel lane, not the only one.",
		url: "https://www.accenture.com/in-en/careers"
	}
];
function useScoredRoles() {
	const profile = useOfflane((state) => state.profile);
	const custom = useOfflane((state) => state.custom);
	return (0, import_react.useMemo)(() => {
		const seeded = ROLES.map((role) => ({
			id: role.id,
			company: role.company,
			title: role.title,
			kind: role.kind,
			mode: role.mode,
			location: role.location,
			lane: role.lane,
			why: role.why,
			url: role.url,
			match: scoreTarget(role, profile)
		}));
		const added = custom.map((role) => ({
			id: role.id,
			company: role.company,
			title: role.title,
			kind: role.kind,
			mode: role.mode,
			location: role.location,
			lane: "custom",
			why: role.blurb.trim() ? "Scored from the description you pasted." : "Added by you. Paste a description on Tailor for a tighter score.",
			url: role.url,
			match: scoreCustom(role, profile)
		}));
		const laneOrder = {
			product: 0,
			custom: 1,
			campus: 2,
			services: 3
		};
		return [...seeded, ...added].sort((a, b) => {
			const score = b.match.score - a.match.score;
			if (score !== 0) return score;
			const lane = laneOrder[a.lane] - laneOrder[b.lane];
			if (lane !== 0) return lane;
			if (a.kind !== b.kind) return a.kind === "internship" ? -1 : 1;
			return a.company.localeCompare(b.company);
		});
	}, [profile, custom]);
}
function cx(...parts) {
	return parts.filter(Boolean).join(" ");
}
function Button({ variant = "primary", className, type = "button", ...props }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
		type,
		className: cx("inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 text-sm font-medium transition-colors disabled:opacity-50", variant === "primary" && "bg-amber text-ink", variant === "line" && "bg-surface text-fg shadow-card", variant === "quiet" && "bg-transparent px-2 text-muted", className),
		...props
	});
}
function Kicker({ children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "text-xs font-medium uppercase tracking-widest text-faint",
		children
	});
}
function ScoreMark({ match }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "shrink-0 text-right",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "font-display text-3xl leading-none tabular-nums text-amber",
			children: match.score
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-1 text-xs text-muted",
			children: match.label
		})]
	});
}
function SkillLine({ keys, tone }) {
	if (keys.length === 0) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
		className: tone === "hit" ? "text-sm text-fg" : "text-sm text-faint",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "text-muted",
			children: tone === "hit" ? "On your resume · " : "Not on your resume · "
		}), keys.map(skillLabel).join(", ")]
	});
}
function modeLabel(mode) {
	if (mode === "remote") return "Remote";
	if (mode === "hybrid") return "Hybrid";
	if (mode === "onsite") return "On-site";
	return mode;
}
function kindLabel(kind) {
	return kind === "internship" ? "Internship" : "Full-time";
}
var STAGES = [
	{
		id: "saved",
		label: "Saved"
	},
	{
		id: "applied",
		label: "Applied"
	},
	{
		id: "interview",
		label: "Interview"
	},
	{
		id: "offer",
		label: "Offer"
	},
	{
		id: "passed",
		label: "Passed"
	}
];
var SAMPLE_JD = `Frontend Engineer Intern — Bengaluru, hybrid.
Build responsive interfaces in React and Next.js with TypeScript and Tailwind. Integrate REST APIs, manage client state with Redux, and ship accessible UI with HTML and CSS. Familiarity with Node.js, Express, and MongoDB is useful. Git is required.`;
function TodayView({ onRoles, onTailor }) {
	const roles = useScoredRoles();
	const tracked = useOfflane((state) => state.tracked);
	const checks = useOfflane((state) => state.checks);
	const toggleCheck = useOfflane((state) => state.toggleCheck);
	const profile = useOfflane((state) => state.profile);
	const today = dayKey();
	const done = checks.day === today ? checks : {
		day: today,
		scan: false,
		apply: false,
		outreach: false
	};
	const weekAgo = Date.now() - 6048e5;
	const appliedWeek = tracked.filter((item) => item.appliedAt && Date.parse(item.appliedAt) >= weekAgo).length;
	const strong = roles.filter((role) => role.match.score >= 82).length;
	const busy = new Set(tracked.filter((item) => item.stage === "applied" || item.stage === "interview" || item.stage === "offer").map((item) => item.roleId));
	const queue = roles.filter((role) => !busy.has(role.id)).slice(0, 3);
	const boards = boardsFor(profile.titles);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex flex-col gap-8",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "flex flex-col gap-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Kicker, { children: "Today" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "font-display text-4xl leading-tight text-fg",
						children: "Three moves, then stop."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "max-w-xl text-muted",
						children: "Offlane ranks internships and early roles against your resume, opens the real search, and keeps the pipeline on this device."
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-3 gap-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
						value: strong,
						label: "Strong fits"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
						value: tracked.length,
						label: "In pipeline"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
						value: appliedWeek,
						label: "Applied, 7d"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "flex flex-col gap-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Kicker, { children: "Checklist" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check$1, {
						on: done.scan,
						onClick: () => toggleCheck("scan"),
						title: "Scan the boards",
						detail: "Open one search below, or work the role list."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check$1, {
						on: done.apply,
						onClick: () => toggleCheck("apply"),
						title: "Send two applications",
						detail: "Save them into the pipeline as you go."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check$1, {
						on: done.outreach,
						onClick: () => toggleCheck("outreach"),
						title: "Send one note",
						detail: "Tailor writes it from your resume. You send it."
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "flex flex-col gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-end justify-between gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Kicker, { children: "Search with your titles" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "min-h-11 text-sm text-amber",
						onClick: onRoles,
						children: "See ranked roles"
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex gap-2 overflow-x-auto pb-1",
					children: boards.map((board) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
						href: board.href,
						target: "_blank",
						rel: "noreferrer",
						className: "flex min-h-11 w-44 shrink-0 flex-col justify-between rounded-2xl bg-surface p-3 shadow-card",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "flex items-center justify-between font-medium text-fg",
							children: [board.name, /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowUpRight, {
								className: "size-4 text-amber",
								"aria-hidden": "true"
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-xs text-muted",
							children: board.detail
						})]
					}, board.name))
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "flex flex-col gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Kicker, { children: "Work these next" }), queue.map((role) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RoleCard, {
					role,
					compact: true,
					onTailor
				}, role.id))]
			})
		]
	});
}
function Stat({ value, label }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "rounded-2xl bg-surface px-3 py-3 shadow-card",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "font-display text-3xl leading-none tabular-nums text-amber",
			children: value
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-2 text-xs text-muted",
			children: label
		})]
	});
}
function Check$1({ on, onClick, title, detail }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
		type: "button",
		"aria-pressed": on,
		onClick,
		className: "flex min-h-11 items-start gap-3 rounded-2xl bg-surface p-3 text-left shadow-card",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: cx("mt-0.5 grid size-5 shrink-0 place-items-center rounded-full", on ? "bg-amber text-ink" : "bg-surface-2 text-transparent shadow-card"),
			"aria-hidden": "true",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, {
				className: "size-3",
				strokeWidth: 3
			})
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: cx("block font-medium", on ? "text-muted line-through" : "text-fg"),
			children: title
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "block text-sm text-muted",
			children: detail
		})] })]
	});
}
function RolesView({ onTailor }) {
	const roles = useScoredRoles();
	const tracked = useOfflane((state) => state.tracked);
	const [query, setQuery] = (0, import_react.useState)("");
	const [lane, setLane] = (0, import_react.useState)("all");
	const [adding, setAdding] = (0, import_react.useState)(false);
	const saved = new Set(tracked.map((item) => item.roleId));
	const filtered = roles.filter((role) => {
		const hay = `${role.company} ${role.title} ${role.location}`.toLowerCase();
		if (query && !hay.includes(query.trim().toLowerCase())) return false;
		if (lane === "saved") return saved.has(role.id);
		if (lane === "all") return true;
		return role.lane === lane;
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex flex-col gap-5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "flex flex-col gap-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Kicker, { children: "Roles" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "font-display text-4xl leading-tight",
						children: "Matched targets, not a live scrape."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-muted",
						children: "Each card is a company worth opening. The score uses your resume skills. The link goes to their careers site — confirm the role is actually open before you apply."
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "flex flex-col gap-1 text-sm text-muted",
				children: ["Search companies", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					value: query,
					onChange: (event) => setQuery(event.target.value),
					placeholder: "Razorpay, intern, remote"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex flex-wrap gap-2",
				children: [
					["all", "All"],
					["product", "Product"],
					["campus", "Campus"],
					["services", "Services"],
					["custom", "Added"],
					["saved", "Saved"]
				].map(([id, label]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					"aria-pressed": lane === id,
					onClick: () => setLane(id),
					className: cx("min-h-11 rounded-full px-4 text-sm", lane === id ? "bg-amber font-medium text-ink" : "bg-surface text-muted shadow-card"),
					children: label
				}, id))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
				variant: "line",
				onClick: () => setAdding((value) => !value),
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, {
					className: "size-4",
					"aria-hidden": "true"
				}), adding ? "Close form" : "Add a role you found"]
			}),
			adding ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AddRoleForm, { onDone: () => setAdding(false) }) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-sm text-faint",
				children: [filtered.length, " shown"]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-col gap-3",
				children: [filtered.map((role) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RoleCard, {
					role,
					onTailor
				}, role.id)), filtered.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-muted",
					children: "Nothing in this filter. Add a role or clear the search."
				}) : null]
			})
		]
	});
}
function AddRoleForm({ onDone }) {
	const addCustom = useOfflane((state) => state.addCustom);
	const [company, setCompany] = (0, import_react.useState)("");
	const [title, setTitle] = (0, import_react.useState)("");
	const [kind, setKind] = (0, import_react.useState)("internship");
	const [mode, setMode] = (0, import_react.useState)("remote");
	const [location, setLocation] = (0, import_react.useState)("India");
	const [url, setUrl] = (0, import_react.useState)("");
	const [blurb, setBlurb] = (0, import_react.useState)("");
	const [error, setError] = (0, import_react.useState)("");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
		className: "flex flex-col gap-3 rounded-2xl bg-surface p-4 shadow-card",
		onSubmit: (event) => {
			event.preventDefault();
			if (!company.trim() || !title.trim()) {
				setError("Company and role title are required.");
				return;
			}
			addCustom({
				company: company.trim(),
				title: title.trim(),
				kind,
				mode,
				location: location.trim() || "India",
				url: url.trim(),
				blurb: blurb.trim()
			});
			onDone();
		},
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "flex flex-col gap-1 text-sm text-muted",
				children: ["Company", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					value: company,
					onChange: (event) => setCompany(event.target.value)
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "flex flex-col gap-1 text-sm text-muted",
				children: ["Role title", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					value: title,
					onChange: (event) => setTitle(event.target.value)
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-2 gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "flex flex-col gap-1 text-sm text-muted",
					children: ["Type", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
						value: kind,
						onChange: (event) => setKind(event.target.value),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "internship",
							children: "Internship"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "full-time",
							children: "Full-time"
						})]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "flex flex-col gap-1 text-sm text-muted",
					children: ["Mode", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
						value: mode,
						onChange: (event) => setMode(event.target.value),
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "remote",
								children: "Remote"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "hybrid",
								children: "Hybrid"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "onsite",
								children: "On-site"
							})
						]
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "flex flex-col gap-1 text-sm text-muted",
				children: ["Location", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					value: location,
					onChange: (event) => setLocation(event.target.value)
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "flex flex-col gap-1 text-sm text-muted",
				children: ["Link", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					value: url,
					onChange: (event) => setUrl(event.target.value),
					placeholder: "https://"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "flex flex-col gap-1 text-sm text-muted",
				children: ["Description, optional", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
					value: blurb,
					onChange: (event) => setBlurb(event.target.value),
					placeholder: "Paste the posting so the score can use it."
				})]
			}),
			error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-amber",
				children: error
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				type: "submit",
				children: "Save to pipeline"
			})
		]
	});
}
function RoleCard({ role, compact = false, onTailor }) {
	const tracked = useOfflane((state) => state.tracked.find((item) => item.roleId === role.id));
	const setStage = useOfflane((state) => state.setStage);
	const removeTracked = useOfflane((state) => state.removeTracked);
	const removeCustom = useOfflane((state) => state.removeCustom);
	const stage = tracked?.stage;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
		className: "rounded-2xl bg-surface p-4 shadow-card",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-start justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "min-w-0",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs uppercase tracking-widest text-faint",
							children: [
								kindLabel(role.kind),
								" · ",
								modeLabel(role.mode)
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "mt-1 font-display text-2xl leading-tight",
							children: role.title
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-muted",
							children: [
								role.company,
								" · ",
								role.location
							]
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ScoreMark, { match: role.match })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-3 text-sm text-muted",
				children: role.why
			}),
			compact ? null : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-3 flex flex-col gap-1",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SkillLine, {
					keys: role.match.hits,
					tone: "hit"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SkillLine, {
					keys: role.match.missing,
					tone: "miss"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-4 flex flex-wrap gap-2",
				children: [
					role.url ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
						href: role.url,
						target: "_blank",
						rel: "noreferrer",
						className: "inline-flex min-h-11 items-center gap-2 rounded-xl bg-amber px-4 text-sm font-medium text-ink",
						children: ["Open careers", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowUpRight, {
							className: "size-4",
							"aria-hidden": "true"
						})]
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "line",
						onClick: () => onTailor({
							company: role.company,
							role: role.title,
							jd: ""
						}),
						children: "Draft note"
					}),
					stage ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "quiet",
						onClick: () => role.lane === "custom" ? removeCustom(role.id) : removeTracked(role.id),
						children: "Remove"
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "line",
						onClick: () => setStage(role.id, "saved"),
						children: "Save"
					})
				]
			}),
			stage ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mt-2 text-xs text-faint",
				children: ["In pipeline · ", STAGES.find((item) => item.id === stage)?.label]
			}) : null
		]
	});
}
function PipelineView() {
	const roles = useScoredRoles();
	const tracked = useOfflane((state) => state.tracked);
	const setStage = useOfflane((state) => state.setStage);
	const setNote = useOfflane((state) => state.setNote);
	const [stage, setFilter] = (0, import_react.useState)("all");
	const byId = new Map(roles.map((role) => [role.id, role]));
	const rows = tracked.map((item) => ({
		item,
		role: byId.get(item.roleId)
	})).filter((row) => row.role && (stage === "all" || row.item.stage === stage)).sort((a, b) => Date.parse(b.item.savedAt) - Date.parse(a.item.savedAt));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex flex-col gap-5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "flex flex-col gap-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Kicker, { children: "Pipeline" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "font-display text-4xl leading-tight",
						children: "What you actually sent."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-muted",
						children: "Saved, applied, interview, offer, passed. Notes stay in this browser."
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex gap-2 overflow-x-auto pb-1",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FilterChip, {
					on: stage === "all",
					onClick: () => setFilter("all"),
					label: `All ${tracked.length}`
				}), STAGES.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FilterChip, {
					on: stage === item.id,
					onClick: () => setFilter(item.id),
					label: `${item.label} ${tracked.filter((row) => row.stage === item.id).length}`
				}, item.id))]
			}),
			rows.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "rounded-2xl bg-surface p-4 text-muted shadow-card",
				children: "Nothing here yet. Save a role from the list."
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex flex-col gap-3",
				children: rows.map(({ item, role }) => role ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
					className: "rounded-2xl bg-surface p-4 shadow-card",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-start justify-between gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "font-display text-2xl leading-tight",
								children: role.title
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-muted",
								children: role.company
							})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ScoreMark, { match: role.match })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "mt-3 flex flex-col gap-1 text-sm text-muted",
							children: ["Stage", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
								value: item.stage,
								onChange: (event) => setStage(item.roleId, event.target.value),
								children: STAGES.map((option) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: option.id,
									children: option.label
								}, option.id))
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "mt-3 flex flex-col gap-1 text-sm text-muted",
							children: ["Note", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
								value: item.note,
								onChange: (event) => setNote(item.roleId, event.target.value),
								placeholder: "Referral, date applied, follow-up."
							})]
						})
					]
				}, item.roleId) : null)
			})
		]
	});
}
function FilterChip({ on, onClick, label }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
		type: "button",
		"aria-pressed": on,
		onClick,
		className: cx("min-h-11 shrink-0 rounded-full px-4 text-sm tabular-nums", on ? "bg-amber font-medium text-ink" : "bg-surface text-muted shadow-card"),
		children: label
	});
}
function TailorView({ seed }) {
	const profile = useOfflane((state) => state.profile);
	const addCustom = useOfflane((state) => state.addCustom);
	const sharpen = useServerFn(draftNote);
	const [company, setCompany] = (0, import_react.useState)(seed?.company ?? "");
	const [role, setRole] = (0, import_react.useState)(seed?.role ?? "");
	const [jd, setJd] = (0, import_react.useState)(seed?.jd ?? "");
	const [kind, setKind] = (0, import_react.useState)("note");
	const [pinned, setPinned] = (0, import_react.useState)(null);
	const [pinKey, setPinKey] = (0, import_react.useState)("");
	const [pending, setPending] = (0, import_react.useState)(false);
	const [message, setMessage] = (0, import_react.useState)("");
	const [saved, setSaved] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		if (!seed) return;
		setCompany(seed.company);
		setRole(seed.role);
		if (seed.jd) setJd(seed.jd);
		setPinned(null);
		setMessage("");
		setSaved(false);
	}, [seed]);
	const match = (0, import_react.useMemo)(() => scoreJobText(jd, profile), [jd, profile]);
	const generated = (0, import_react.useMemo)(() => localNote({
		kind,
		company,
		role,
		hits: match.hits,
		profile
	}), [
		kind,
		company,
		role,
		match.hits,
		profile
	]);
	const key = `${company}|${role}|${jd}|${kind}`;
	const text = pinKey === key && pinned !== null ? pinned : generated;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex flex-col gap-5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "flex flex-col gap-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Kicker, { children: "Tailor" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "font-display text-4xl leading-tight",
						children: "Paste a posting. Keep the facts."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-muted",
						children: "The score and the first draft use only skills and proof already on your resume. Grok can tighten the wording. It is told not to invent experience."
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-3 sm:grid-cols-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "flex flex-col gap-1 text-sm text-muted",
					children: ["Company", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						value: company,
						onChange: (event) => setCompany(event.target.value),
						placeholder: "Razorpay"
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "flex flex-col gap-1 text-sm text-muted",
					children: ["Role", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						value: role,
						onChange: (event) => setRole(event.target.value),
						placeholder: "Frontend intern"
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "flex flex-col gap-1 text-sm text-muted",
				children: ["Job description", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
					value: jd,
					onChange: (event) => setJd(event.target.value),
					placeholder: "Paste the posting here."
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap gap-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "line",
						onClick: () => {
							setJd(SAMPLE_JD);
							setCompany("Sample studio");
							setRole("Frontend Engineer Intern");
							setMessage("Sample posting filled in. It is not a live opening.");
						},
						children: "Try a sample"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: kind === "note" ? "primary" : "line",
						onClick: () => setKind("note"),
						"aria-pressed": kind === "note",
						children: "LinkedIn note"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: kind === "cover" ? "primary" : "line",
						onClick: () => setKind("cover"),
						"aria-pressed": kind === "cover",
						children: "Cover note"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-2xl bg-surface p-4 shadow-card",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-start justify-between gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Kicker, { children: "Fit" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-sm text-muted",
						children: jd.trim().length < 40 ? "Paste at least a few lines so the overlap means something." : match.hits.length === 0 ? "No resume skills showed up in that text." : `${match.hits.length} resume skills show up in the posting.`
					})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ScoreMark, { match: jd.trim() ? match : {
						...match,
						score: 0,
						label: "Stretch"
					} })]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-3 flex flex-col gap-1",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SkillLine, {
						keys: match.hits,
						tone: "hit"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SkillLine, {
						keys: match.missing,
						tone: "miss"
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "flex flex-col gap-1 text-sm text-muted",
				children: ["Note", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
					className: "min-h-48",
					value: text,
					onChange: (event) => {
						setPinned(event.target.value);
						setPinKey(key);
					}
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap gap-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						onClick: () => {
							navigator.clipboard.writeText(text).then(() => setMessage("Copied."), () => setMessage("Clipboard blocked. Select the note and copy it."));
						},
						children: "Copy note"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "line",
						disabled: pending || jd.trim().length < 40,
						onClick: () => {
							setPending(true);
							setMessage("");
							sharpen({ data: {
								company,
								role,
								jd,
								kind,
								hits: labels(match.hits)
							} }).then((result) => {
								if (result.ok) {
									setPinned(result.text);
									setPinKey(key);
									setMessage("Rewritten from your resume facts.");
								} else setMessage(result.error);
							}).catch((error) => {
								setMessage(error instanceof Error ? error.message : "Could not draft.");
							}).finally(() => setPending(false));
						},
						children: pending ? "Writing…" : "Sharpen with Grok"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "line",
						disabled: !company.trim() || !role.trim(),
						onClick: () => {
							addCustom({
								company: company.trim(),
								title: role.trim(),
								kind: "internship",
								mode: "remote",
								location: "India",
								url: "",
								blurb: jd.trim()
							});
							setSaved(true);
							setMessage("Saved to your pipeline as an internship. Change the stage there if it is full-time.");
						},
						children: "Save role"
					})
				]
			}),
			message ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted",
				children: message
			}) : null,
			saved ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-faint",
				children: "Find it under Pipeline and Roles → Added."
			}) : null
		]
	});
}
function YouView() {
	const profile = useOfflane((state) => state.profile);
	const setProfile = useOfflane((state) => state.setProfile);
	const addSkill = useOfflane((state) => state.addSkill);
	const removeSkill = useOfflane((state) => state.removeSkill);
	const addTitle = useOfflane((state) => state.addTitle);
	const removeTitle = useOfflane((state) => state.removeTitle);
	const resetProfile = useOfflane((state) => state.resetProfile);
	const resetDesk = useOfflane((state) => state.resetDesk);
	const [skill, setSkill] = (0, import_react.useState)("");
	const [title, setTitle] = (0, import_react.useState)("");
	const [confirm, setConfirm] = (0, import_react.useState)(false);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex flex-col gap-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "flex flex-col gap-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Kicker, { children: "You" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "font-display text-4xl leading-tight",
						children: profile.name
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-muted",
						children: [profile.city, " · loaded from your resume. Edits stay on this device."]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "flex flex-col gap-1 text-sm text-muted",
				children: ["How you describe the search", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
					value: profile.headline,
					onChange: (event) => setProfile({ headline: event.target.value })
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "flex flex-col gap-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Kicker, { children: "Open to" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap gap-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Toggle, {
								on: profile.internship,
								label: "Internships",
								onClick: () => setProfile({ internship: !profile.internship })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Toggle, {
								on: profile.fullTime,
								label: "Full-time",
								onClick: () => setProfile({ fullTime: !profile.fullTime })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Toggle, {
								on: profile.remote,
								label: "Remote",
								onClick: () => setProfile({ remote: !profile.remote })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Toggle, {
								on: profile.relocate,
								label: "Relocate",
								onClick: () => setProfile({ relocate: !profile.relocate })
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-faint",
						children: "Turning relocate off lowers on-site roles outside Lucknow. Turning a type off lowers that type."
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "flex flex-col gap-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Kicker, { children: "Search titles" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted",
						children: "These words fill the LinkedIn and Naukri links on Today."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex flex-wrap gap-2",
						children: profile.titles.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							className: "inline-flex min-h-11 items-center gap-2 rounded-full bg-surface px-3 text-sm shadow-card",
							onClick: () => removeTitle(item),
							children: [item, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-faint",
								children: "Remove"
							})]
						}, item))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
						className: "flex gap-2",
						onSubmit: (event) => {
							event.preventDefault();
							addTitle(title);
							setTitle("");
						},
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							value: title,
							onChange: (event) => setTitle(event.target.value),
							placeholder: "Add a title",
							"aria-label": "Add a search title"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							type: "submit",
							variant: "line",
							children: "Add"
						})]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "flex flex-col gap-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Kicker, { children: "Skills used for scoring" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex flex-wrap gap-2",
						children: profile.skills.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							className: "inline-flex min-h-11 items-center gap-2 rounded-full bg-surface px-3 text-sm shadow-card",
							onClick: () => removeSkill(item),
							"aria-label": `Remove ${skillLabel(item)}`,
							children: [skillLabel(item), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-faint",
								children: "Remove"
							})]
						}, item))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
						className: "flex gap-2",
						onSubmit: (event) => {
							event.preventDefault();
							addSkill(skill);
							setSkill("");
						},
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							value: skill,
							onChange: (event) => setSkill(event.target.value),
							placeholder: "Add a skill",
							"aria-label": "Add a skill"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							type: "submit",
							variant: "line",
							children: "Add"
						})]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "flex flex-col gap-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Kicker, { children: "Experience on the resume" }),
					EXPERIENCE.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
						className: "rounded-2xl bg-surface p-4 shadow-card",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "font-medium",
								children: item.role
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-sm text-muted",
								children: [
									item.org,
									" · ",
									item.when
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-2 text-sm text-fg",
								children: item.detail
							})
						]
					}, item.org)),
					EDUCATION.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
						className: "rounded-2xl bg-surface p-4 shadow-card",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-medium",
							children: item.program
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-sm text-muted",
							children: [
								item.school,
								" · ",
								item.when
							]
						})]
					}, item.school)),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-sm text-muted",
						children: [
							profile.email,
							" · ",
							profile.phone
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "flex flex-col gap-1 text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
							className: "min-h-11 text-amber",
							href: profile.site,
							target: "_blank",
							rel: "noreferrer",
							children: "Portfolio"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
							className: "min-h-11 text-amber",
							href: profile.github,
							target: "_blank",
							rel: "noreferrer",
							children: "GitHub"
						})]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "line",
					onClick: resetProfile,
					children: "Reset resume fields"
				}), confirm ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					onClick: () => {
						resetDesk();
						setConfirm(false);
					},
					children: "Confirm clear pipeline"
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					variant: "quiet",
					onClick: () => setConfirm(true),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, {
						className: "size-4",
						"aria-hidden": "true"
					}), "Clear pipeline"]
				})]
			})
		]
	});
}
function Toggle({ on, label, onClick }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
		type: "button",
		"aria-pressed": on,
		onClick,
		className: cx("min-h-11 rounded-full px-4 text-sm", on ? "bg-amber font-medium text-ink" : "bg-surface text-muted shadow-card"),
		children: label
	});
}
var NAV = [
	{
		id: "today",
		label: "Today",
		icon: CalendarCheck
	},
	{
		id: "roles",
		label: "Roles",
		icon: Compass
	},
	{
		id: "pipeline",
		label: "Pipeline",
		icon: ListChecks
	},
	{
		id: "tailor",
		label: "Tailor",
		icon: FileText
	},
	{
		id: "you",
		label: "You",
		icon: User
	}
];
function Offlane() {
	const [view, setView] = (0, import_react.useState)("today");
	const [seed, setSeed] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		useOfflane.persist.rehydrate();
	}, []);
	function openTailor(next) {
		setSeed({
			...next,
			jd: next.jd
		});
		setView("tailor");
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-screen bg-bg text-fg",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "md:grid md:grid-cols-[15rem_minmax(0,1fr)]",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
				className: "sticky top-0 z-20 hidden h-screen flex-col border-r border-line bg-bg px-4 py-6 md:flex",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Brand, {}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
						className: "mt-8 flex flex-col gap-1",
						"aria-label": "Sections",
						children: NAV.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NavButton, {
							item,
							current: view,
							onSelect: setView
						}, item.id))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-auto text-xs text-faint",
						children: "Pipeline and edits stay in this browser."
					})
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "min-w-0",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
					className: "sticky top-0 z-20 flex items-center justify-between border-b border-line bg-bg px-4 py-3 md:hidden",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Brand, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-faint",
						children: "Lucknow"
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
					className: "mx-auto w-full max-w-3xl px-4 pt-6 pb-28 md:px-8 md:pt-10 md:pb-16",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							hidden: view !== "today",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TodayView, {
								onRoles: () => setView("roles"),
								onTailor: openTailor
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							hidden: view !== "roles",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RolesView, { onTailor: openTailor })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							hidden: view !== "pipeline",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PipelineView, {})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							hidden: view !== "tailor",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TailorView, { seed })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							hidden: view !== "you",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(YouView, {})
						})
					]
				})]
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
			className: "fixed inset-x-0 bottom-0 z-30 border-t border-line bg-bg md:hidden",
			"aria-label": "Sections",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid grid-cols-5",
				children: NAV.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NavButton, {
					item,
					current: view,
					onSelect: setView,
					stacked: true
				}, item.id))
			})
		})]
	});
}
function Brand() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
		className: "font-display text-2xl leading-none tracking-tight text-fg",
		children: ["Off", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "text-amber italic",
			children: "lane"
		})]
	});
}
function NavButton({ item, current, onSelect, stacked = false }) {
	const Icon = item.icon;
	const on = current === item.id;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
		type: "button",
		"aria-current": on ? "page" : void 0,
		onClick: () => onSelect(item.id),
		className: cx("flex min-h-11 items-center gap-2 rounded-xl px-2 text-sm", stacked ? "flex-col justify-center gap-1 px-1 py-2 text-xs" : "justify-start", on ? "text-amber" : "text-faint"),
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, {
			className: "size-5",
			"aria-hidden": "true"
		}), item.label]
	});
}
function Home() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Offlane, {});
}
//#endregion
export { Home as component };
