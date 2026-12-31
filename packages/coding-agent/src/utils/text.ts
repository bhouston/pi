/**
 * Split a leading UTF-8 byte order mark from decoded text.
 * @ensures parts: result.bom + result.text === content
 * @ensures mark: result.bom === (content.startsWith("\uFEFF") ? "\uFEFF" : "")
 */
export function splitBom(content: string): { bom: string; text: string } {
	return content.startsWith("\uFEFF") ? { bom: "\uFEFF", text: content.slice(1) } : { bom: "", text: content };
}

/**
 * Remove a leading UTF-8 byte order mark from decoded text.
 * @ensures same: implies(!content.startsWith("\uFEFF"), result === content)
 * @ensures one: implies(content.startsWith("\uFEFF"), "\uFEFF" + result === content)
 */
export function stripBom(content: string): string {
	const split = splitBom(content);
	return split.text;
}
