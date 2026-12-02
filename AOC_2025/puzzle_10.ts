#!/usr/bin/env -S deno run --allow-all --unstable-detect-cjs

const readInput = async (): Promise<string> => {
	try {
		const fileContent = await Deno.readTextFile("puzzle_10_input.txt");
		//return fileContent;
	} catch (ex) {
		console.error("Failed to read file: ", ex);
	}

	return `[.##.] (3) (1,3) (2) (2,3) (0,2) (0,1) {3,5,4,7}
[...#.] (0,2,3,4) (2,3) (0,4) (0,1,2) (1,2,3,4) {7,5,12,7,2}
[.###.#] (0,1,2,3,4) (0,3,4) (0,1,2,4,5) (1,2) {10,11,11,5,10,5}`;
};

function binFromBoolArray(booleanArray: boolean[]): number {
	let binaryNumber = 0;
	// Iterate through the array from right to left (least significant bit to most significant bit)
	// or from left to right, adjusting the power accordingly.
	// This example assumes the first element is the most significant bit.
	for (let i = 0; i < booleanArray.length; i++) {
		if (booleanArray[i]) {
			// If the boolean is true, add the corresponding power of 2
			// The power is calculated based on the position from the right end of the array.
			// If the first element is the MSB, its power is (length - 1 - i).
			binaryNumber += Math.pow(2, i);
		}
	}
	return binaryNumber;
}

function binFromNumberSet(arr: ReadonlySet<number>): number {
	let binaryNumber = 0;
	for (const index of arr) {
		binaryNumber += Math.pow(2, index);
	}
	return binaryNumber;
}

interface Machine {
	buttons: number;
	allowedPresses: { index: number; binary: number }[];
	allowedPressIndexes: ReadonlySet<number>[];
	joltageValuesToReach: number[];
}

const applyOperationToButton = (
	button: number,
	pressConfig: number
): number => {
	return button ^ pressConfig;
};

const printButton = (button: number): void => {
	console.log(button.toString(2));
};

const applyPermutationToButton = (
	button: number,
	application: { index: number; binary: number }[],
	machine: Machine
): { success: boolean; numPresses?: number; indexFailedAt?: number } => {
	let numPresses = 0;
	const joltageLevels: number[] = new Array(
		machine.joltageValuesToReach.length
	).fill(0);
	for (const [index, pressConfig] of application.entries()) {
		numPresses++;
		button = applyOperationToButton(button, pressConfig.binary);
		const buttonsPressed = machine.allowedPressIndexes[pressConfig.index];
		for (const b of buttonsPressed) {
			joltageLevels[b]++;

			// This permutation is impossible
			if (joltageLevels[b] > machine.joltageValuesToReach[b]) {
				return { success: false, indexFailedAt: index };
			}
		}
		if (
			button === machine.buttons &&
			joltageLevels.every(
				(j, index) => j === machine.joltageValuesToReach[index]
			)
		) {
			return { success: true, numPresses };
		}
	}

	return { success: false };
};

const permutator = (machine: Machine) => {
	const inputArr = machine.allowedPresses;

	const stack = [inputArr];
	const mStack: { index: number; binary: number }[][] = [[]];
	while (stack.length > 0) {
		const arr = stack.pop()!;
		const m = mStack.pop()!;
		if (arr.length === 0) {
			const result = applyPermutationToButton(0, arr, machine);
			if (result.success) {
				return result.numPresses!;
			}
			continue;
		} else {
			for (let i = 0; i < arr.length; i++) {
				const curr = arr.slice();
				const next = curr.splice(i, 1);
				if (m.concat(next).length === 10) {
					console.log(m.concat(next).map((m) => m.binary));
				}
				stack.splice(0, 0, curr.concat(next));
				mStack.splice(0, 0, m.concat(next));

				const arrToTry = m.concat(next);
				const result = applyPermutationToButton(0, arrToTry, machine);
				if (result.success) {
					return result.numPresses!;
				} else if (result.indexFailedAt !== undefined) {
					// If we failed because a joltage level got too high, we can filter out all arrays that start with the same sequence
					// of presses, because they will all fail too
					const indicesToRemove: Set<number> = new Set();
					mStack.filter((arr, index) => {
						if (arr.length >= result.indexFailedAt!) {
							for (let i = 0; i < result.indexFailedAt!; i++) {
								if (arr[i].binary !== arrToTry[i].binary) {
									return false;
								}
							}

							indicesToRemove.add(index);
							return true;
						}
					});

					stack.filter((_, index) => indicesToRemove.has(index));
				}
			}
		}
	}

	throw new Error("No configuration yields the search value.");
};

async function main() {
	const input = await readInput();
	const lines = input.split("\n");

	const machines: Machine[] = [];
	for (const line of lines) {
		const buttonConfig = /\[([\.#]*)\]/.exec(line)![1];
		const buttons: boolean[] = [];
		for (const char of buttonConfig) {
			if (char === ".") {
				buttons.push(false);
			} else {
				buttons.push(true);
			}
		}

		const allowedPressString = /\](.*){/.exec(line)![1];
		const tuples = allowedPressString.split(" ");
		const allowedPresses: { index: number; binary: number }[] = [];
		const allowedPressIndexes: ReadonlySet<number>[] = [];
		for (const str of tuples) {
			if (str === "") {
				continue;
			}
			const justNumbers = str.substring(1, str.length - 1);
			const numbers = justNumbers.split(",").map((n) => parseInt(n));
			allowedPressIndexes.push(new Set(numbers));
			allowedPresses.push({
				binary: binFromNumberSet(new Set(numbers)),
				index: allowedPresses.length,
			});
		}

		const joltageRequirementsStr = /{(.*)}/.exec(line)![1];
		const joltageRequirements = joltageRequirementsStr.split(",");
		const joltageValuesToReach: number[] = [];
		for (const str of joltageRequirements) {
			if (str === "") {
				continue;
			}
			joltageValuesToReach.push(parseInt(str, 10));
		}

		machines.push({
			allowedPresses,
			buttons: binFromBoolArray(buttons),
			joltageValuesToReach,
			allowedPressIndexes,
		});
		console.log(machines[machines.length - 1]);
	}

	let sum = 0;
	for (const machine of machines) {
		const minNumPresses = permutator(machine);
		console.log("Num presses: ", minNumPresses);
		sum += minNumPresses;
	}

	console.log(sum);
}

main();
