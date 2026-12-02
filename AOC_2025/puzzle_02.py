def readInput():
    with open("puzzle_02_input.txt") as file:
        content = file.read()
        return content

def main():
    input = readInput()
    idRanges = input.split(",")

    sum = 0
    for idRange in idRanges:
        rangeBounds = idRange.split("-")
        rangeStart = int(rangeBounds[0])
        rangeEnd = int(rangeBounds[1])

        for num in range(rangeStart, rangeEnd + 1):
            numberAsString = str(num)

            strLength = len(numberAsString)
            for index in range(strLength + 1):

                # Skip any non-even groups since they can't be repeated
                if strLength % (index + 1) != 0:
                    continue

                # Only have to check half the string before realizing we've found any repeating groups
                if float(index + 1) / float(strLength) > 0.5:
                    break

                firstGroup = numberAsString[:(index + 1)]
                remainingGroups = numberAsString.split(firstGroup)
                
                # If we've successfully split the string into groups and the last string is empty (indicating no remaining groups with leftover odd chars
                # are found), then this is a string that has some number of repeating digits
                if len(remainingGroups) - 1 == (strLength / (index + 1)) and remainingGroups[len(remainingGroups) - 1] == '':
                    sum += num
                    break


    print(sum)


main()