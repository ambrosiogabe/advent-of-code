#!/usr/bin/env -S deno run --allow-all --unstable-detect-cjs

const readInput = async (): Promise<string> => {
	try {
		const fileContent = await Deno.readTextFile("puzzle_08_input.txt");
		return fileContent;
	} catch (ex) {
		console.error("Failed to read file: ", ex);
	}

	return `162,817,812
57,618,57
906,360,560
592,479,940
352,342,300
466,668,158
542,29,236
431,825,988
739,650,466
52,470,668
216,146,977
819,987,18
117,168,530
805,96,715
346,949,466
970,615,88
941,993,340
862,61,35
984,92,344
425,690,689`;
};

interface Position {
	x: number;
	y: number;
	z: number;
}

function calculateDistance(pos1: number[], pos2: number[]): number {
	return Math.sqrt(
		(pos2[2] - pos1[2]) * (pos2[2] - pos1[2]) +
			(pos2[1] - pos1[1]) * (pos2[1] - pos1[1]) +
			(pos2[0] - pos1[0]) * (pos2[0] - pos1[0])
	);
}

type PositionIndex = number;

interface PointHeuristic {
	point: Position;
	sortedDistances: {
		index: PositionIndex;
		distance: number;
	}[];
	minDistance: number;
	index: PositionIndex;
}

type Island = Set<PositionIndex>;

interface Connection {
	connected: Map<PositionIndex, Island>;
}

function removeHeuristic({
	heuristics,
	indexToRemove,
	removeFrom,
	heuristic: inputHeuristic,
}: {
	heuristics: PointHeuristic[];
	indexToRemove: number;
	removeFrom: number;
	heuristic?: PointHeuristic;
}) {
	const heuristic =
		inputHeuristic ?? heuristics.find((h) => h.index === removeFrom)!;
	const sortedIndex = heuristic.sortedDistances.indexOf(
		heuristic.sortedDistances.find((d) => d.index === indexToRemove) ?? {
			index: -1,
			distance: -1,
		}
	);

	if (sortedIndex !== undefined) {
		heuristic.sortedDistances.splice(sortedIndex, 1);
		heuristic.minDistance =
			heuristic.sortedDistances.length > 0
				? heuristic.sortedDistances[0].distance
				: Number.MAX_VALUE;
	}
}

async function main() {
	const createKDTree = require("static-kdtree");

	const input = await readInput();
	const lines = input.split("\n");
	const positions = lines.map((line) => {
		const numbers = line.split(",");
		return [
			parseFloat(numbers[0]),
			parseFloat(numbers[1]),
			parseFloat(numbers[2]),
		];
	});

	const tree = createKDTree(positions);
	const numNearestNeighbors = 300;
	const nearestNeighbors: {
		index: number;
		neighbor: number;
		distance: number;
	}[] = [];
	for (let i = 0; i < positions.length; i++) {
		const thisPointNN = tree.knn(positions[i], numNearestNeighbors + 1);
		for (let idx = 1; idx < thisPointNN.length; idx++) {
			const distance = calculateDistance(
				positions[i],
				positions[thisPointNN[idx]]
			);
			nearestNeighbors.push({ index: i, neighbor: thisPointNN[idx], distance });
		}
	}

	nearestNeighbors.sort((a, b) => (a.distance < b.distance ? -1 : 1));
	for (let i = 0; i < nearestNeighbors.length - 1; i++) {
		if (
			nearestNeighbors[i].neighbor === nearestNeighbors[i + 1].index &&
			nearestNeighbors[i].index === nearestNeighbors[i + 1].neighbor
		) {
			nearestNeighbors.splice(i, 1);
			i--;
		}
	}

	const uniqueIslands: Set<Set<number>> = new Set();
	const islands: Map<number, Set<number>> = new Map();

	for (const nextClosest of nearestNeighbors) {
		let island: Set<number> | undefined;
		island = islands.get(nextClosest.index);

		if (!island) {
			island = islands.get(nextClosest.neighbor) ?? new Set();
		} else {
			if (islands.get(nextClosest.neighbor)) {
				const neighborIsland = islands.get(nextClosest.neighbor)!;
				if (neighborIsland !== island) {
					for (const pos of neighborIsland) {
						uniqueIslands.delete(islands.get(pos) ?? new Set());
						island.add(pos);
						islands.set(pos, island);
					}
				}
			}
		}

		const islandSizeBefore = island.size;
		island.add(nextClosest.index);
		island.add(nextClosest.neighbor);
		islands.set(nextClosest.index, island);
		islands.set(nextClosest.neighbor, island);
		uniqueIslands.add(island);

		if (islandSizeBefore === lines.length - 1 && island.size === lines.length) {
			console.log("Last connection: ", nextClosest);
			console.log(
				positions[nextClosest.index][0] * positions[nextClosest.neighbor][0]
			);
		}
	}

	const uniqueIslandsAsArray = [...uniqueIslands];
	uniqueIslandsAsArray.sort((a, b) => (a.size < b.size ? 1 : -1));
	// console.log(uniqueIslandsAsArray);
	// console.log(
	// 	uniqueIslandsAsArray[0].size *
	// 		uniqueIslandsAsArray[1].size *
	// 		uniqueIslandsAsArray[2].size
	// );

	// const heuristics: PointHeuristic[] = [];
	// for (let i = 0; i < positions.length; i++) {
	// 	const heuristic: PointHeuristic = {
	// 		point: positions[i],
	// 		sortedDistances: [],
	// 		minDistance: Number.MAX_VALUE,
	// 		index: i,
	// 	};
	// 	for (let j = 0; j < positions.length; j++) {
	// 		if (i == j) {
	// 			continue;
	// 		}

	// 		heuristic.sortedDistances.push({
	// 			distance: calculateDistance(positions[i], positions[j]),
	// 			index: j,
	// 		});
	// 		heuristic.sortedDistances.sort((a, b) =>
	// 			a.distance < b.distance ? -1 : 1
	// 		);
	// 		heuristic.minDistance = heuristic.sortedDistances[0].distance;
	// 	}

	// 	heuristics.push(heuristic);
	// }

	// heuristics.sort((a, b) => (a.minDistance < b.minDistance ? -1 : 1));

	// const numConnectedPairs = 1000;
	// const graph: Connection = {
	// 	connected: new Map(),
	// };

	// let foundPairs = 1;
	// let i = 0;
	// while (foundPairs < numConnectedPairs) {
	// 	const pos1Index = heuristics[i].index;
	// 	const pos2Index = heuristics[i].sortedDistances[0].index;

	// 	const island1 = graph.connected.get(pos1Index);
	// 	const island2 = graph.connected.get(pos2Index);

	// 	// Already connected
	// 	if (island1 === island2 && !!island1) {
	// 		i += 1;
	// 		continue;
	// 	}

	// 	i = 0;
	// 	foundPairs += 1;

	// 	// Both islands exist, merge them together
	// 	if (island1 && island2) {
	// 		for (const position of island2) {
	// 			island1.add(position);
	// 			if (graph.connected.has(position)) {
	// 				graph.connected.set(position, island1);
	// 			}
	// 			removeHeuristic({
	// 				heuristics,
	// 				indexToRemove: pos1Index,
	// 				removeFrom: position,
	// 			});
	// 			removeHeuristic({
	// 				heuristics,
	// 				indexToRemove: position,
	// 				removeFrom: pos1Index,
	// 			});
	// 		}
	// 		for (const position of island1) {
	// 			removeHeuristic({
	// 				heuristics,
	// 				indexToRemove: pos2Index,
	// 				removeFrom: position,
	// 			});
	// 			removeHeuristic({
	// 				heuristics,
	// 				indexToRemove: position,
	// 				removeFrom: pos2Index,
	// 			});
	// 		}
	// 		graph.connected.set(pos2Index, island1);
	// 	} else if (island1 && !island2) {
	// 		for (const position of island1) {
	// 			removeHeuristic({
	// 				heuristics,
	// 				indexToRemove: position,
	// 				removeFrom: pos2Index,
	// 			});
	// 			removeHeuristic({
	// 				heuristics,
	// 				indexToRemove: pos2Index,
	// 				removeFrom: position,
	// 			});
	// 		}
	// 		island1.add(pos2Index);
	// 		graph.connected.set(pos2Index, island1);
	// 	} else if (island2 && !island1) {
	// 		for (const position of island2) {
	// 			removeHeuristic({
	// 				heuristics,
	// 				indexToRemove: position,
	// 				removeFrom: pos1Index,
	// 			});
	// 			removeHeuristic({
	// 				heuristics,
	// 				indexToRemove: pos1Index,
	// 				removeFrom: position,
	// 			});
	// 		}
	// 		island2.add(pos1Index);
	// 		graph.connected.set(pos1Index, island2);
	// 	} else if (!island1 && !island2) {
	// 		const island = new Set([pos1Index, pos2Index]);
	// 		graph.connected.set(pos1Index, island);
	// 		graph.connected.set(pos2Index, island);
	// 	}

	// 	// Recalculate heuristics
	// 	// First remove the min distance we just got
	// 	removeHeuristic({
	// 		heuristics,
	// 		indexToRemove: pos2Index,
	// 		removeFrom: pos1Index,
	// 		heuristic: heuristics[i],
	// 	});

	// 	removeHeuristic({
	// 		heuristics,
	// 		indexToRemove: pos1Index,
	// 		removeFrom: pos2Index,
	// 	});

	// 	// Resort
	// 	heuristics.sort((a, b) => (a.minDistance < b.minDistance ? -1 : 1));
	// }

	// const loggedSets: Set<Island> = new Set();
	// for (const [key, set] of graph.connected) {
	// 	if (loggedSets.has(set)) {
	// 		continue;
	// 	}

	// 	loggedSets.add(set);
	// }

	// const setsAsArray = [...loggedSets];
	// setsAsArray.sort((a, b) => (a.size < b.size ? 1 : -1));
	// //console.log(setsAsArray);
	// console.log(setsAsArray.length);

	// console.log(
	// 	"Res: ",
	// 	setsAsArray[0].size // * setsAsArray[1].size * setsAsArray[2].size
	// );
}

main();
