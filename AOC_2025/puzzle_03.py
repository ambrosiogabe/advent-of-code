def readInput():
    with open("puzzle_03_input.txt") as file:
        content = file.read()
        return content

def main():
    input = readInput()

    sumOfJoltages = 0
    for line in input.split("\n"):
        numberOfJoltages = 12
        highestNumbers = [[-1, -1] for i in range(numberOfJoltages)]
        lineLength = len(line)

        finalJoltage = ""
        for joltageIndex in range(numberOfJoltages):
            start = 0 if joltageIndex == 0 else highestNumbers[joltageIndex - 1][1] + 1

            # This calculation splits the string into a search space. If we need the 12 highest numbers
            # and our string is only 15 characters long, that means the search space for our 1st number
            # could only be between indices [0, 3] because we still need at least 11 more characters in the string.
            #
            # We can repeat this recursively until we reach the end of the string
            #
            # end = ((numberOfCharsLeft) - (numberOfCharsStillNeeded) + 1) + start
            #                       (searchRangeLimit) + start
            end = ((lineLength - start) - (numberOfJoltages - joltageIndex) + 1) + start

            for index in range(start, end):
                char = line[index]
                num = int(char)
                if num > highestNumbers[joltageIndex][0]:
                    highestNumbers[joltageIndex] = [num, index]
            finalJoltage += str(highestNumbers[joltageIndex][0])
        sumOfJoltages += int(finalJoltage)
        
    print("Joltage: ", sumOfJoltages)

main()