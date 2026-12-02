#!/usr/bin/env -S deno run --allow-all --unstable-detect-cjs

const readInput = async (): Promise<string> => {
	try {
		const fileContent = await Deno.readTextFile("puzzle_09_input.txt");
		return fileContent;
	} catch (ex) {
		console.error("Failed to read file: ", ex);
	}

	// 	return `7,1
	// 11,1
	// 11,7
	// 9,7
	// 9,5
	// 2,5
	// 2,3
	// 7,3`;
	return `1,2
1,5
7,5
7,4
6,4
6,3
7,3
7,2
6,2
6,1
2,1
2,2`;
};

const calculateArea = (pos1: number[], pos2: number[]): number => {
	return (Math.abs(pos2[1] - pos1[1]) + 1) * (Math.abs(pos2[0] - pos1[0]) + 1);
};

async function mainV1() {
	const createKDTree = require("static-kdtree");
	const input = await readInput();

	const lines = input.split("\n");
	const positions = lines.map((line) => {
		const numbers = line.split(",");
		return [parseFloat(numbers[0]), parseFloat(numbers[1])];
	});

	const tree = createKDTree(positions);
	const numNearestNeighbors = positions.length;
	const nearestNeighbors: {
		index: number;
		neighbor: number;
		area: number;
	}[] = [];
	for (let i = 0; i < positions.length; i++) {
		const thisPointNN = tree.knn(positions[i], numNearestNeighbors + 1);
		for (let idx = 1; idx < thisPointNN.length; idx++) {
			const area = calculateArea(positions[i], positions[thisPointNN[idx]]);
			nearestNeighbors.push({ index: i, neighbor: thisPointNN[idx], area });
		}
	}

	nearestNeighbors.sort((a, b) => (a.area < b.area ? 1 : -1));
	console.log("Largest area: ", nearestNeighbors[0].area, nearestNeighbors[0]);
}

interface Vec2 {
	x: number;
	y: number;
}

interface LineSegment {
	p0: Vec2;
	p1: Vec2;
}

const numIntersectingLines = (
	lines: LineSegment[],
	{ p0, p1 }: { p0: Vec2; p1: Vec2 },
	{ checkHz, checkVt }: { checkHz?: boolean; checkVt?: boolean }
) => {
	let numIntersections = 0;
	if (checkVt) {
		const left = p0.x < p1.x ? p0 : p1;
		const right = p1.x > p0.x ? p1 : p0;
		for (const line of lines) {
			if (left.x <= line.p0.x && right.x >= line.p0.x) {
				if (left.y >= line.p0.y && left.y <= line.p1.y) {
					numIntersections++;
				}
			}
		}

		return numIntersections;
	}

	if (checkHz) {
		for (const line of lines) {
			const bottom = p0.y < p1.y ? p0 : p1;
			const top = p1.y > p0.y ? p1 : p0;
			if (bottom.x <= line.p1.x && bottom.x >= line.p0.x) {
				if (bottom.y <= line.p0.y && top.y >= line.p1.y) {
					numIntersections++;
				}
			}
		}

		return numIntersections;
	}

	return 0;
};

async function main() {
	const createKDTree = require("static-kdtree");
	const input = await readInput();

	const lines = input.split("\n");
	const positions = lines.map((line) => {
		const numbers = line.split(",");
		return [parseFloat(numbers[0]), parseFloat(numbers[1])];
	});

	const verticalLines: LineSegment[] = [];
	const horizontalLines: LineSegment[] = [];
	let lastPosition = positions[positions.length - 1];
	for (const position of positions) {
		if (lastPosition[0] !== position[0] && lastPosition[1] !== position[1]) {
			console.error("Two line segments don't connect.", {
				lastPosition,
				position,
			});
			throw new Error();
		}

		const segment = {
			p0: { x: lastPosition[0], y: lastPosition[1] },
			p1: { x: position[0], y: position[1] },
		} as LineSegment;

		if (lastPosition[0] === position[0]) {
			const bottom = segment.p0.y < segment.p1.y ? segment.p0 : segment.p1;
			const top = segment.p1.y > segment.p0.y ? segment.p1 : segment.p0;
			verticalLines.push({ p0: bottom, p1: top });
		} else if (lastPosition[1] === position[1]) {
			const left = segment.p0.x < segment.p1.x ? segment.p0 : segment.p1;
			const right = segment.p1.x > segment.p0.x ? segment.p1 : segment.p0;
			horizontalLines.push({ p0: left, p1: right });
		}

		lastPosition = position;
	}

	console.log({ verticalLines, horizontalLines });

	const tree = createKDTree(positions);
	const numNearestNeighbors = positions.length;
	let nearestNeighbors: {
		index: number;
		neighbor: number;
		area: number;
	}[] = [];
	for (let i = 0; i < positions.length; i++) {
		const thisPointNN = tree.knn(positions[i], numNearestNeighbors + 1);
		for (let idx = 1; idx < thisPointNN.length; idx++) {
			const area = calculateArea(positions[i], positions[thisPointNN[idx]]);
			nearestNeighbors.push({ index: i, neighbor: thisPointNN[idx], area });
		}
	}

	nearestNeighbors.sort((a, b) => (a.area < b.area ? 1 : -1));
	nearestNeighbors = nearestNeighbors.filter((neighbor, index) => {
		const nextNeighbor =
			nearestNeighbors[index + 1 >= nearestNeighbors.length ? 0 : index + 1];
		return (
			neighbor.index !== nextNeighbor.neighbor &&
			neighbor.neighbor !== nextNeighbor.index
		);
	});

	for (let i = 0; i < nearestNeighbors.length; i++) {
		if (i % 100 === 0) {
			console.log(i);
		}

		const neighbor = nearestNeighbors[i];
		const pos0 = positions[neighbor.index];
		const pos1 = positions[neighbor.neighbor];
		let x0 = pos0[0] < pos1[0] ? pos0[0] : pos1[0];
		let x1 = pos0[0] > pos1[0] ? pos0[0] : pos1[0];
		let y0 = pos0[1] < pos1[1] ? pos0[1] : pos1[1];
		let y1 = pos0[1] > pos1[1] ? pos0[1] : pos1[1];
		x0++;
		x1--;
		y0++;
		y1--;

		let isValid = true;
		const vtLinesToCheck: { p0: Vec2; p1: Vec2 }[] = [
			{ p0: { x: x0, y: y0 }, p1: { x: x0, y: y1 } },
			{ p0: { x: x1, y: y0 }, p1: { x: x1, y: y1 } },
		];
		for (const line of vtLinesToCheck) {
			const numberHzLinesHit = numIntersectingLines(horizontalLines, line, {
				checkHz: true,
			});
			//console.log({ line, numberHzLinesHit });
			if (numberHzLinesHit !== 0) {
				//	console.log("Not this guy: ", neighbor);
				isValid = false;
				break;
			}
		}

		if (!isValid) {
			continue;
		}

		const hzLinesToCheck: { p0: Vec2; p1: Vec2 }[] = [
			{ p0: { x: x0, y: y0 }, p1: { x: x1, y: y0 } },
			{ p0: { x: x0, y: y1 }, p1: { x: x1, y: y1 } },
		];
		for (const line of hzLinesToCheck) {
			const numberVtLinesHit = numIntersectingLines(verticalLines, line, {
				checkVt: true,
			});
			//console.log({ line, numberVtLinesHit });
			if (numberVtLinesHit !== 0) {
				//	console.log("Not this guy: ", neighbor);
				isValid = false;
				break;
			}
		}

		if (!isValid) {
			continue;
		}

		if (isValid) {
			console.log(
				"Largest unbroken area: ",
				nearestNeighbors[i].area,
				nearestNeighbors[i]
			);
			break;
		}
	}
}
main();
