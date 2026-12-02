#!/usr/bin/env -S deno run --allow-all

// This puzzle part 2 sucked. Why am I so dumb :cry:

const readInput = async (): Promise<string> => {
	try {
		const fileContent = await Deno.readTextFile("puzzle_07_input.txt");
		return fileContent;
	} catch (ex) {
		console.error("Failed to read file: ", ex);
	}

	return `.......S.......
...............
.......^.......
...............
......^.^......
...............
.....^.^.^.....
...............
....^.^...^....
...............
...^.^...^.^...
...............
..^...^.....^..
...............
.^.^.^.^.^...^.
...............`;
};

async function main_v1() {
	const input = await readInput();
	const lines = input.split("\n");
	const tachyonPositions = new Set([lines[0].indexOf("S")]);
	let numSplits = 0;
	for (let rowIndex = 1; rowIndex < lines.length; rowIndex++) {
		for (const position of tachyonPositions) {
			if (lines[rowIndex][position] == "^") {
				tachyonPositions.delete(position);
				if (position + 1 < lines[rowIndex].length) {
					tachyonPositions.add(position + 1);
				}
				if (position - 1 >= 0) {
					tachyonPositions.add(position - 1);
				}
				numSplits += 1;
			} else {
				lines[rowIndex] =
					lines[rowIndex].substring(0, position) +
					"|" +
					lines[rowIndex].substring(position + 1);
			}
		}
	}

	const finalString = lines.join("\n");
	console.log(finalString);
	console.log("Num splits: ", numSplits);
}

async function main() {
	const input = await readInput();
	const lines = input.split("\n");

	let stackOfPossibleTimelines = [[0, lines[0].indexOf("S"), 1]];
	let numSplits = 0;

	let lastTachyonRow = 0;
	for (let rowIndex = 1; rowIndex < lines.length; rowIndex++) {
		let foundTachyon = false;
		for (const quantumPosition of stackOfPossibleTimelines) {
			if (
				lines[rowIndex][quantumPosition[1]] == "^" &&
				quantumPosition[0] === lastTachyonRow
			) {
				foundTachyon = true;

				if (quantumPosition[1] + 1 < lines[rowIndex].length) {
					stackOfPossibleTimelines.push([
						rowIndex,
						quantumPosition[1] + 1,
						quantumPosition[2],
					]);
				}
				if (quantumPosition[1] - 1 >= 0) {
					stackOfPossibleTimelines.push([
						rowIndex,
						quantumPosition[1] - 1,
						quantumPosition[2],
					]);
				}
			} else if (lines[rowIndex][quantumPosition[1]] == ".") {
				lines[rowIndex] =
					lines[rowIndex].substring(0, quantumPosition[1]) +
					"|" +
					lines[rowIndex].substring(quantumPosition[1] + 1);
			}

			if (
				quantumPosition[0] == lastTachyonRow &&
				(lines[rowIndex][quantumPosition[1]] == "." ||
					lines[rowIndex][quantumPosition[1]] == "|")
			) {
				stackOfPossibleTimelines.push([
					rowIndex,
					quantumPosition[1],
					quantumPosition[2],
				]);
			}
		}

		stackOfPossibleTimelines = stackOfPossibleTimelines.filter(
			(timeline) => timeline[0] == (foundTachyon ? rowIndex : lastTachyonRow)
		);
		// Merge the same timelines together
		const newStackOfTimelines: number[][] = [];
		for (const stack of stackOfPossibleTimelines) {
			const newStack = newStackOfTimelines.find(
				(timeline) => timeline[1] == stack[1]
			);
			if (!newStack) {
				newStackOfTimelines.push(stack);
			} else {
				newStack[2] += stack[2];
			}
		}
		stackOfPossibleTimelines = newStackOfTimelines;
		//console.log(stackOfPossibleTimelines);
		//console.log(stackOfPossibleTimelines.length);

		if (foundTachyon) {
			lastTachyonRow = rowIndex;
		}
	}

	for (const timeline of stackOfPossibleTimelines) {
		if (timeline[0] == lastTachyonRow) {
			numSplits += timeline[2];
		}
	}
	const finalString = lines.join("\n");
	//console.log(finalString);
	console.log("Num splits: ", numSplits);
}

interface Timeline {
	row: number;
	column: number;
}

async function main_works_but_slow() {
	const input = await readInput();
	const lines = input
		.split("\n")
		.filter((line) => line.includes("S") || line.includes("^"));

	const stackOfPossibleTimelines: Timeline[] = [
		{ row: 0, column: lines[0].indexOf("S") },
	];

	const endRow = lines.length - 1;
	let numPossiblePaths = 0;
	while (stackOfPossibleTimelines.length > 0) {
		const currentPos: Timeline = stackOfPossibleTimelines.pop()!;
		const nextPos = { row: currentPos.row + 1, column: currentPos.column };

		// If we've reached the bottom, we found a possible path
		if (nextPos.row == endRow && lines[nextPos.row][nextPos.column] != "^") {
			numPossiblePaths += 1;
			continue;
		}

		// Otherwise, check if we can continue traveling downards or if we need to split
		if (lines[nextPos.row][nextPos.column] == "^") {
			if (nextPos.column + 1 < lines[0].length) {
				if (nextPos.row >= endRow) {
					numPossiblePaths += 1;
				} else {
					stackOfPossibleTimelines.push({
						row: nextPos.row,
						column: nextPos.column + 1,
					});
				}
			}
			if (nextPos.column - 1 >= 0) {
				if (nextPos.row >= endRow) {
					numPossiblePaths += 1;
				} else {
					stackOfPossibleTimelines.push({
						row: nextPos.row,
						column: nextPos.column - 1,
					});
				}
			}
		} else {
			stackOfPossibleTimelines.push(nextPos);
		}
	}

	console.log("Possible timelines: ", numPossiblePaths);
}

main();
