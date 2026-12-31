// Generated inputs for functions of the studied folders, most of which VerifyScript cannot verify.
// Run with: node verifyscript.test.mjs
import { findCounterexample } from "@verifyscript/core";
import { applyReplacementsToOriginal, normalizeToLF } from "./packages/coding-agent/src/core/tools/edit-diff.ts";
import {
	formatSize,
	sliceHead,
	sliceTail,
	truncateHead,
	truncateLine,
	truncateTail,
} from "./packages/coding-agent/src/core/tools/truncate.ts";
import { stripAnsi } from "./packages/coding-agent/src/utils/ansi.ts";
import { decodeHtmlEntityAt } from "./packages/coding-agent/src/utils/html.ts";
import { stripJsonComments } from "./packages/coding-agent/src/utils/json.ts";
import { detectSupportedImageMimeType } from "./packages/coding-agent/src/utils/mime.ts";
import { normalizeWindowsShellPath } from "./packages/coding-agent/src/utils/paths.ts";
import { repairJson } from "./packages/ai/src/utils/json-parse.ts";
import { sanitizeSurrogates } from "./packages/ai/src/utils/sanitize-unicode.ts";
import { colorToHex, colorToRgb, indexedColor, mixColors, parseColor, rgbColor } from "./packages/tui/src/colors.ts";
import { allocateStackSizes } from "./packages/tui/src/components/stack.ts";
import { wordWrapLine } from "./packages/tui/src/components/editor.ts";
import { fuzzyFilter, fuzzyMatch } from "./packages/tui/src/fuzzy.ts";
import { matchesKey, parseKey } from "./packages/tui/src/keys.ts";
import { calculateImageCellSize } from "./packages/tui/src/terminal-image.ts";
import {
	sliceByColumn,
	stripTerminalSequences,
	truncateToWidth,
	visibleWidth,
	wrapTextWithAnsi,
} from "./packages/tui/src/utils.ts";
import { findWordBackward, findWordForward } from "./packages/tui/src/word-navigation.ts";

let failed = 0;
function check(name, input, property, numRuns = 5000) {
	const failure = findCounterexample(input, property, { numRuns });
	if (failure) {
		failed++;
		console.error(name, failure);
	}
}
/** A text of up to `max` parts from `parts`. */
const text = (integer, parts, max = 12) =>
	Array.from({ length: integer(0, max) }, () => parts[integer(0, parts.length - 1)]).join("");
const WORDS = ["a", "bc", " ", "  ", "é", "中", "😀", "-", "x", "\x1b[31m", "\x1b[0m"];
const PLAIN = ["a", "bc", " ", "é", "中", "😀", ".", "/"];

check("visibleWidth of plain letters", (integer) => ({ n: integer(0, 200) }), ({ n }) => visibleWidth("a".repeat(n)) === n);
check(
	"visibleWidth adds up",
	(integer) => ({ s: text(integer, ["a", "中", " ", "\x1b[1m"]), t: text(integer, ["a", "中", " ", "\x1b[1m"]) }),
	({ s, t }) => visibleWidth(s + t) === visibleWidth(s) + visibleWidth(t),
);
check(
	"visibleWidth ignores styles",
	(integer) => ({ s: text(integer, WORDS) }),
	({ s }) => visibleWidth(s) === visibleWidth(stripTerminalSequences(s)),
);
check(
	"truncateToWidth fits",
	(integer) => ({ s: text(integer, WORDS), width: integer(3, 30) }),
	({ s, width }) => visibleWidth(truncateToWidth(s, width)) <= width,
);
check(
	"truncateToWidth pads",
	(integer) => ({ s: text(integer, WORDS), width: integer(3, 30) }),
	({ s, width }) => visibleWidth(truncateToWidth(s, width, "...", true)) === width,
);
check(
	"sliceByColumn fits",
	(integer) => ({ s: text(integer, WORDS), start: integer(0, 10), length: integer(0, 10) }),
	({ s, start, length }) => visibleWidth(sliceByColumn(s, start, length, true)) <= length,
);
check(
	"wrapTextWithAnsi fits",
	(integer) => ({ s: text(integer, WORDS, 20), width: integer(2, 20) }),
	({ s, width }) => wrapTextWithAnsi(s, width).every((line) => visibleWidth(line) <= width),
);
check(
	"wrapTextWithAnsi keeps the characters",
	(integer) => ({ s: text(integer, WORDS, 20), width: integer(2, 20) }),
	({ s, width }) =>
		stripTerminalSequences(wrapTextWithAnsi(s, width).join("")).replace(/\s/g, "") ===
		stripTerminalSequences(s).replace(/\s/g, ""),
);
check(
	"wordWrapLine covers the line",
	(integer) => ({ s: text(integer, PLAIN, 20), width: integer(2, 20) }),
	({ s, width }) => {
		const chunks = wordWrapLine(s, width);
		return (
			chunks.length > 0 &&
			chunks[0].startIndex === 0 &&
			chunks[chunks.length - 1].endIndex === s.length &&
			chunks.every((chunk, i) => i === 0 || chunk.startIndex === chunks[i - 1].endIndex)
		);
	},
);
check(
	"findWordBackward and findWordForward",
	(integer) => {
		const s = text(integer, ["ab", " ", ".", "中", "_"], 10);
		return { s, cursor: integer(0, s.length) };
	},
	({ s, cursor }) => {
		const back = findWordBackward(s, cursor);
		const forward = findWordForward(s, cursor);
		return back >= 0 && back <= cursor && forward >= cursor && forward <= s.length && (cursor === 0 || back < cursor);
	},
);
check(
	"fuzzyMatch finds a part of the text",
	(integer) => {
		const s = text(integer, ["a", "b", "c", "-", "/", "D"], 12) + "a";
		const start = integer(0, s.length - 1);
		return { s, query: s.slice(start, start + integer(1, 4)) };
	},
	({ s, query }) => fuzzyMatch(query, s).matches,
);
check(
	"fuzzyFilter with an empty query",
	(integer) => ({ xs: Array.from({ length: integer(0, 6) }, () => text(integer, ["a", "b", " "], 4)) }),
	({ xs }) => JSON.stringify(fuzzyFilter(xs, "", (x) => x)) === JSON.stringify(xs),
);
check("rgbColor keeps the channels", (integer) => ({ r: integer(0, 255), g: integer(0, 255), b: integer(0, 255) }), ({ r, g, b }) => {
	const rgb = colorToRgb(parseColor(colorToHex(rgbColor(r, g, b))));
	return rgb.r === r && rgb.g === g && rgb.b === b;
});
check("indexedColor has channels in range", (integer) => ({ index: integer(0, 255) }), ({ index }) => {
	const rgb = colorToRgb(indexedColor(index));
	return [rgb.r, rgb.g, rgb.b].every((channel) => Number.isInteger(channel) && channel >= 0 && channel <= 255);
});
check(
	"mixColors ends",
	(integer) => ({ a: [integer(0, 255), integer(0, 255), integer(0, 255)], b: [integer(0, 255), integer(0, 255), integer(0, 255)] }),
	({ a, b }) =>
		colorToHex(mixColors(rgbColor(...a), rgbColor(...b), 0)) === colorToHex(rgbColor(...a)) &&
		colorToHex(mixColors(rgbColor(...a), rgbColor(...b), 1)) === colorToHex(rgbColor(...b)),
	1000,
);
check(
	"allocateStackSizes fills the space",
	(integer) => ({ weights: Array.from({ length: integer(1, 5) }, () => integer(1, 4)), size: integer(0, 200) }),
	({ weights, size }) =>
		allocateStackSizes(
			weights.map((grow) => ({ component: { render: () => [] }, basis: 0, grow })),
			weights.map(() => 0),
			size,
			0,
		).reduce((sum, x) => sum + x, 0) === size,
);
check(
	"calculateImageCellSize fits",
	(integer) => ({ w: integer(1, 3000), h: integer(1, 3000), columns: integer(1, 200), rows: integer(1, 60) }),
	({ w, h, columns, rows }) => {
		const size = calculateImageCellSize({ widthPx: w, heightPx: h }, columns, rows, { widthPx: 9, heightPx: 18 });
		return size.columns >= 1 && size.columns <= columns && size.rows >= 1 && size.rows <= rows;
	},
);
check("parseKey of a letter", (integer) => ({ code: integer(97, 122) }), ({ code }) => {
	const letter = String.fromCharCode(code);
	return parseKey(letter) === letter && parseKey(String.fromCharCode(code - 96)) !== undefined;
});
check(
	"matchesKey of a Kitty sequence",
	(integer) => ({ code: integer(97, 122) }),
	({ code }) => matchesKey(`\x1b[${code};5u`, `ctrl+${String.fromCharCode(code)}`),
);
check(
	"applyReplacementsToOriginal agrees with the normalized text",
	(integer) => {
		const original = text(integer, ["a", "b", "\r\n", "\n", "\r", "c d"], 12);
		const base = normalizeToLF(original);
		const replacements = [];
		let position = 0;
		for (let i = integer(0, 3); i > 0 && position <= base.length; i--) {
			const matchIndex = integer(position, base.length);
			const matchLength = integer(0, base.length - matchIndex);
			replacements.push({ matchIndex, matchLength, newText: text(integer, ["x", "\n", "y"], 4) });
			position = matchIndex + matchLength + 1;
		}
		return { original, replacements };
	},
	({ original, replacements }) => {
		let expected = normalizeToLF(original);
		for (const r of [...replacements].reverse())
			expected = expected.slice(0, r.matchIndex) + r.newText + expected.slice(r.matchIndex + r.matchLength);
		return normalizeToLF(applyReplacementsToOriginal(original, replacements)) === expected;
	},
	20000,
);
check(
	"truncateHead and truncateTail keep to the limits",
	(integer) => ({ s: text(integer, ["a", "é", "中", "😀", "\n", "bcd"], 30), maxLines: integer(1, 6), maxBytes: integer(4, 40) }),
	({ s, maxLines, maxBytes }) =>
		[truncateHead(s, { maxLines, maxBytes }), truncateTail(s, { maxLines, maxBytes })].every(
			(r) =>
				r.outputLines <= maxLines &&
				r.outputBytes <= maxBytes &&
				Buffer.byteLength(r.content) === r.outputBytes &&
				s.includes(r.content) &&
				(r.truncated || r.content === s),
		),
);
check(
	"sliceHead and sliceTail keep whole characters",
	(integer) => ({ s: text(integer, PLAIN), max: integer(0, 20) }),
	({ s, max }) =>
		s.startsWith(sliceHead(s, max)) &&
		s.endsWith(sliceTail(s, max)) &&
		sliceHead(s, max).isWellFormed() &&
		sliceTail(s, max).isWellFormed() &&
		sliceHead(s, max).length <= max &&
		sliceTail(s, max).length <= max,
);
check("truncateLine", (integer) => ({ s: text(integer, PLAIN), max: integer(1, 20) }), ({ s, max }) => {
	const line = truncateLine(s, max);
	return line.wasTruncated === s.length > max && (line.wasTruncated || line.text === s);
});
check("formatSize of bytes", (integer) => ({ n: integer(0, 1023) }), ({ n }) => formatSize(n) === `${n}B`);
check(
	"stripAnsi removes colors",
	(integer) => ({ s: text(integer, PLAIN), color: integer(0, 107) }),
	({ s, color }) => stripAnsi(`\x1b[${color}m${s}\x1b[0m`) === s,
);
check("decodeHtmlEntityAt", (integer) => ({ code: integer(32, 0xd7ff) }), ({ code }) => {
	const decimal = decodeHtmlEntityAt(`&#${code};`, 0);
	const hex = decodeHtmlEntityAt(`&#x${code.toString(16)};`, 0);
	return decimal?.text === String.fromCodePoint(code) && hex?.text === decimal.text;
});
check(
	"stripJsonComments keeps JSON",
	(integer) => ({ value: Array.from({ length: integer(0, 5) }, () => text(integer, ["a", "//", ",]", '"', "\\", " "], 5)) }),
	({ value }) => JSON.stringify(JSON.parse(stripJsonComments(JSON.stringify(value)))) === JSON.stringify(value),
);
check(
	"repairJson keeps JSON",
	(integer) => ({ value: { a: text(integer, ["a", "\n", '"', "\\", "é", "\t"], 8) } }),
	({ value }) => JSON.stringify(JSON.parse(repairJson(JSON.stringify(value)))) === JSON.stringify(value),
);
check(
	"sanitizeSurrogates gives well-formed text",
	(integer) => ({ s: text(integer, ["a", "\ud83d", "\ude00", "😀"], 8) }),
	({ s }) => sanitizeSurrogates(s).isWellFormed() && (!s.isWellFormed() || sanitizeSurrogates(s) === s),
);
check(
	"detectSupportedImageMimeType accepts any bytes",
	(integer) => ({ bytes: Array.from({ length: integer(0, 40) }, () => integer(0, 255)), png: integer(0, 1) }),
	({ bytes, png }) => {
		const all = png ? [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, ...bytes] : bytes;
		const type = detectSupportedImageMimeType(new Uint8Array(all));
		return type === null || type.startsWith("image/");
	},
);
check(
	"normalizeWindowsShellPath",
	(integer) => ({ drive: String.fromCharCode(integer(97, 122)), rest: text(integer, ["a", "b c", "."], 3) }),
	({ drive, rest }) => normalizeWindowsShellPath(`/${drive}/${rest}`) === `${drive.toUpperCase()}:\\${rest}`,
);

if (failed) process.exitCode = 1;
else console.log("No counterexample found.");
