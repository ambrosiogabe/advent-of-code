#!/usr/bin/env -S deno run --allow-all --unstable-detect-cjs

const readInput = async (): Promise<string> => {
	try {
		const fileContent = await Deno.readTextFile("puzzle_12_input.txt");
		//return fileContent;
	} catch (ex) {
		console.error("Failed to read file: ", ex);
	}

	return `flah`;
};

async function main() {
	const input = await readInput();
	const lines = input.split("\n");
	console.log(lines);
}

main();
