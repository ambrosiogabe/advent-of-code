#!/usr/bin/env -S deno run --allow-all --unstable-detect-cjs

const readInput = async (): Promise<string> => {
	try {
		const fileContent = await Deno.readTextFile("puzzle_11_input.txt");
		//return fileContent;
	} catch (ex) {
		console.error("Failed to read file: ", ex);
	}

	return `svr: aaa bbb
aaa: fft
fft: ccc
bbb: tty
tty: ccc
ccc: ddd eee
ddd: hub
hub: fff
eee: dac
dac: fff
fff: ggg hhh
ggg: out
hhh: out`;
};

interface Node {
	name: string;
	connections: Set<Node>;
}

interface Graph {
	nodes: Map<string, Node>;
}

function insertNode(graph: Graph, name: string, connections: string[]) {
	const newNodeConnections: Set<Node> = new Set();
	for (const untrimmedConnection of connections) {
		const connection = untrimmedConnection.trim();
		if (!graph.nodes.has(connection)) {
			graph.nodes.set(connection, {
				name: connection,
				connections: new Set(),
			});
		}

		newNodeConnections.add(graph.nodes.get(connection)!);
	}

	if (graph.nodes.has(name)) {
		const newNode = graph.nodes.get(name)!;
		newNodeConnections.forEach((node) => newNode.connections.add(node));
	} else {
		graph.nodes.set(name, {
			name,
			connections: newNodeConnections,
		});
	}
}

async function main() {
	const input = await readInput();
	const lines = input.split("\n");

	const graph: Graph = {
		nodes: new Map(),
	};
	for (const line of lines) {
		const serverName = /(.*):/.exec(line)![1];
		const serverConnections = line.substring(serverName.length + 2).split(" ");

		insertNode(graph, serverName, serverConnections);
	}

	const inputNode = graph.nodes.get("svr")!;
	const exitNode = graph.nodes.get("fft")!;
	const dfsStack: {
		inputNode: Node;
		searchSteps: number;
		visitedNodes: Set<Node>;
	}[] = [
		{
			inputNode,
			searchSteps: 1,
			visitedNodes: new Set(),
		},
	];
	let numOfExits = 0;
	while (dfsStack.length > 0) {
		if (dfsStack.length % 10 === 0) {
			console.log(dfsStack.length);
		}
		const { inputNode, searchSteps, visitedNodes } = dfsStack.pop()!;
		visitedNodes.add(inputNode);

		if (inputNode === exitNode) {
			numOfExits++;
		} else {
			inputNode.connections.forEach((node) => {
				if (!visitedNodes.has(node)) {
					dfsStack.push({
						inputNode: node,
						searchSteps: searchSteps + 1,
						visitedNodes: new Set([...visitedNodes]),
					});
				}
			});
		}
	}

	console.log("Number of paths: ", numOfExits);
}

async function mainV2() {
	const input = await readInput();
	const lines = input.split("\n");

	const graph: Graph = {
		nodes: new Map(),
	};
	for (const line of lines) {
		const serverName = /(.*):/.exec(line)![1];
		const serverConnections = line.substring(serverName.length + 2).split(" ");

		insertNode(graph, serverName, serverConnections);
	}

	const connectionsToSearchFor = [
		{ start: "svr", end: "fft" },
		{ start: "fft", end: "dac" },
		{ start: "dac", end: "out" },
		{ start: "svr", end: "dac" },
		{ start: "dac", end: "fft" },
		{ start: "fft", end: "out" },
	];
	const cachedNumberPaths: ReadonlyMap<string, number>[] = [];
	for (let i = 0; i < connectionsToSearchFor.length; i++) {
		const nodeToSearchForStack: Set<string> = new Set();
		for (const [nodeName, node] of graph.nodes) {
			nodeToSearchForStack.add(nodeName);
			node.connections.forEach((conn) => nodeToSearchForStack.add(conn.name));
		}

		const numberPaths: Map<string, number> = new Map();
		for (const nodeToSearchFor of nodeToSearchForStack) {
			for (const [nodeName, node] of graph.nodes) {
				if (node.connections.has(graph.nodes.get(nodeToSearchFor)!)) {
					if (numberPaths.has(nodeToSearchFor)) {
						numberPaths.set(
							nodeToSearchFor,
							numberPaths.get(nodeToSearchFor)! + 1
						);
					} else {
						numberPaths.set(nodeToSearchFor, 1);
					}
				}
			}
			console.log(numberPaths);
		}
		return;

		console.log(numberPaths);
		cachedNumberPaths.push(numberPaths);
	}

	const [a0, a1, a2] = [
		cachedNumberPaths[0].get("svr") ?? 0,
		cachedNumberPaths[1].get("fft") ?? 0,
		cachedNumberPaths[2].get("dac") ?? 0,
	];
	const [b0, b1, b2] = [
		cachedNumberPaths[0].get("svr") ?? 0,
		cachedNumberPaths[1].get("dac") ?? 0,
		cachedNumberPaths[2].get("fft") ?? 0,
	];

	console.log(a0, a1, a2);
	console.log(b0, b1, b2);
	console.log("Number of paths: ", a0 * a1 * a2 + b0 * b1 * b2);
}

mainV2();
