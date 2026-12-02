def readFile():
    with open("puzzle_01_input.txt") as file:
        content = file.read()
        return content

def main():
    fileContents = readFile()

    current = 50
    maxAmount = 99

    password = 0

    for line in fileContents.split("\n"):
        direction = line[0]
        rotationAmount = int(line[1:])
        isNegative = direction == "L"

        isZeroStart = current == 0

        while (current + rotationAmount > maxAmount and not isNegative) or (rotationAmount > current and isNegative):
            newRotation = current + ((-1 if isNegative else 1) * rotationAmount)
            if newRotation < 0:
                rotationAmount -= current
                current = (maxAmount + 1)

                password += 1 if not isZeroStart else 0
                if not isZeroStart:
                    print("Click")
                isZeroStart = False
            elif newRotation > maxAmount:
                rotationAmount -= ((maxAmount + 1) - current)
                current = 0

                password += 1
                print("Click")

        prevCurrent = current
        current += (-1 if isNegative else 1) * rotationAmount

        if prevCurrent != 0 and current == 0:
            password += 1
            print("Click")
        print ("The dial is rotated " + line + " to point at " + str(current) + ".")


    print("Password is: ", password)

main()