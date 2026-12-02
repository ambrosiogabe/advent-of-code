export async function readFile(filename: string) {
	try {
		const content: string = await Deno.readTextFile(filename);
		return content;
	} catch (error) {
		console.error("Error reading file:", error);
		throw error;
	}
}
