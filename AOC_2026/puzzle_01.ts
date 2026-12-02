import { readFile } from "./helper.ts";

function getSortedThingamabobs(
	fileContents: string,
	sortDirection: "increasing" | "decreasing",
): Array<{ count: number; id: number }> {
	const splitFile = fileContents.split("\n");
	const objects: Map<number, number> = new Map<number, number>();

	for (const obj of splitFile) {
		const objAsNumber = Number.parseInt(obj, 10);
		objects.set(objAsNumber, (objects.get(objAsNumber) ?? 0) + 1);
	}

	const counts: Array<{ count: number; id: number }> = [];

	let i = 0;
	for (const [key, value] of objects) {
		counts[i] = { count: value, id: key };
		i++;
	}

	if (sortDirection === "increasing") {
		counts.sort((a, b) => (a.count < b.count ? 1 : -1));
	} else {
		counts.sort((a, b) => (a.count > b.count ? 1 : -1));
	}

	return counts;
}

async function part1() {
	const fileContents = await readFile("puzzle_01_input.txt");
	const counts = getSortedThingamabobs(fileContents, "increasing");

	console.log("Top three:");
	console.log(counts[0], counts[1], counts[2]);

	console.log("\nMultiplied Result:");
	console.log(counts[0].id * counts[1].id * counts[2].id);
}

async function part2() {
	const fileContents = await readFile("puzzle_01_input.txt");
	const counts = getSortedThingamabobs(fileContents, "decreasing");

	console.log("Top three:");
	console.log(counts[0], counts[1], counts[2]);

	console.log("\nMultiplied Result:");
	console.log(counts[0].id * counts[1].id * counts[2].id);
}

function main() {
	void part1();
	void part2();
}

main();
