def readInput():
    with open("puzzle_04_input.txt") as file:
        content = file.read()
        return content

def main():
    fileInput = readInput()
    fileRows = fileInput.split("\n")
    numRows = len(fileRows)
    lineLength = len(fileRows[0])
    rawInput = list("".join(fileRows))

    toiletPaperRemoved = 0
    while True:
        easyTp = 0

        for y in range(numRows):
            for x in range(lineLength):
                currentChar = rawInput[y * lineLength + x]
                if currentChar == '.' or currentChar == 'x':
                    continue

                numTpNeighbors = 0
                for y0 in range(max(y - 1, 0), min(y + 2, numRows), 1):
                    for x0 in range(max(x - 1, 0), min(x + 2, lineLength), 1):
                        if x0 == x and y0 == y:
                            continue

                        tpNeighbor = rawInput[y0 * lineLength + x0]
                        if tpNeighbor == '@':
                            numTpNeighbors += 1
                        if numTpNeighbors >= 4:
                            break

                if numTpNeighbors < 4:
                    rawInput[x + (y * lineLength)] = 'x'
                    easyTp += 1

        if easyTp == 0:
            break

        toiletPaperRemoved += easyTp

    print("Total toilet paper that can be removed: ", toiletPaperRemoved)

main()