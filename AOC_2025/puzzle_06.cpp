#include <cstdio>
#include <stdint.h>
#include <memory>
#include <vector>
#include <string>
#include <unordered_map>
#include <unordered_set>
#include <iostream>
#include <sstream>

using namespace std;

std::string readFile()
{
	FILE* const file = fopen("puzzle_06_input.txt", "rb");
	if (!file)
	{
		printf("File does not exist");
		return "";
	}

	fseek(file, 0, SEEK_END);
	uint32_t numBytes = ftell(file);
	rewind(file);

	char* buffer = (char*)malloc(sizeof(char) * (numBytes + 1));
	if (!buffer)
	{
		exit(-1);
	}

	fread(buffer, sizeof(char), numBytes, file);
	buffer[numBytes] = '\0';
	fclose(file);

	std::string result = std::string(buffer);
	free(buffer);

	return result;
//	return R"(123 328  51 64 
// 45 64  387 23 
//  6 98  215 314
//*   +   *   + )";
}

enum class Op : uint8_t
{
	Undefined = 0,
	Multiply,
	Add
};

struct Column
{
	std::vector<uint64_t> numbers;
	Op operation;
};

int main()
{
	std::string input = readFile();

	std::vector<Column> columns{};

	size_t lineLength = 0;
	size_t numLines = 0;
	for (size_t i = 0; i < input.size(); i++)
	{
		if (input[i] == '\n')
		{
			if (lineLength == 0)
				lineLength = i;
			numLines++;
		}
	}

	size_t currentColumn = 0;
	bool hasParsedNumber = false;
	std::string strBuffer = std::string("");
	strBuffer.resize(numLines, ' ');

	for (size_t charColumn = 0; charColumn < lineLength; charColumn++)
	{
		// Check if we need to add a new column
		if (currentColumn >= columns.size())
		{
			auto newColumn = Column{};
			columns.emplace_back(newColumn);
		}

		// Reset string buffer
		for (size_t i = 0; i < strBuffer.length(); i++)
		{
			strBuffer[i] = ' ';
		}

		// Build string of current number by going down a column
		for (size_t lineNum = 0; lineNum < numLines; lineNum++)
		{
			strBuffer[lineNum] = input[((lineLength + 1) * lineNum) + charColumn];
		}

		// If no number was parsed, we can safely skip this column and bump our column count until we begin the next set of numbers
		bool isNumber = false;
		for (size_t i = 0; i < strBuffer.length(); i++)
		{
			if (strBuffer[i] >= '0' && strBuffer[i] <= '9')
			{
				isNumber = true;
				break;
			}
		}

		if (!isNumber)
		{
			if (hasParsedNumber)
			{
				currentColumn++;
			}
			hasParsedNumber = false;
			continue;
		}

		hasParsedNumber = true;
		uint64_t parsedNumber = std::stoull(strBuffer);
		columns[currentColumn].numbers.push_back(parsedNumber);
		//printf("Number: %llu\n", parsedNumber);
	}

	// Figure out operators
	currentColumn = 0;
	for (size_t i = 0; i < lineLength; i++)
	{
		size_t currentLine = numLines;
		size_t currentCharIndex = (currentLine * (lineLength + 1)) + i;
		
		if (input[currentCharIndex] == '*')
		{
			if (currentColumn >= columns.size())
			{
				printf("Error: Out of bounds column: %llu / %llu.", currentColumn, columns.size());
				exit(-1);
			}

			columns[currentColumn].operation = Op::Multiply;
			currentColumn++;
		}
		if (input[currentCharIndex] == '+')
		{
			if (currentColumn >= columns.size())
			{
				printf("Error: Out of bounds column: %llu / %llu.", currentColumn, columns.size());
				exit(-1);
			}

			columns[currentColumn].operation = Op::Add;
			currentColumn++;
		}
	}

	//for (size_t i = 0; i < input.size(); i++)
	//{
	//	if (numStart == -1 && input[i] >= '0' && input[i] <= '9')
	//	{
	//		numStart = i;
	//	}
	//	
	//	// Just parsed a number, let's get it fully parsed and then add it to our column
	//	if (numStart != -1 && numEnd == -1 && (input[i] < '0' || input[i] > '9'))
	//	{
	//		numEnd = i;
	//		std::string parsedNumber = input.substr(numStart, numEnd - numStart);
	//		uint64_t number = std::stoull(parsedNumber);

	//		if (currentColumn >= columns.size())
	//		{
	//			auto newColumn = Column{};
	//			columns.emplace_back(newColumn);
	//		}

	//		columns[currentColumn].numbers.push_back(number);
	//		currentColumn++;

	//		// Reset parse state
	//		numStart = -1;
	//		numEnd = -1;
	//	}

	//	if (input[i] == '\n')
	//	{
	//		numStart = -1;
	//		numEnd = -1;
	//		currentColumn = 0;
	//	}

	//	if (input[i] == '*')
	//	{
	//		columns[currentColumn].operation = Op::Multiply;
	//		currentColumn++;
	//	}
	//	else if (input[i] == '+')
	//	{
	//		columns[currentColumn].operation = Op::Add;
	//		currentColumn++;
	//	}
	//}

	size_t totalSum = 0;
	for (auto& column : columns)
	{
		size_t currentResult = column.numbers[0];
		for (size_t i = 1; i < column.numbers.size(); i++)
		{
			if (column.operation == Op::Add)
			{
				currentResult += column.numbers[i];
			}
			else if (column.operation == Op::Multiply)
			{
				currentResult *= column.numbers[i];
			}
			else
			{
				printf("uh oh\n");
			}
		}
		totalSum += currentResult;
		//printf(" %s\n", column.operation == Op::Multiply ? "Multiply" : column.operation == Op::Add ? "Add" : "Undefined");
	}

	printf("Result: %llu\n", totalSum);

	printf("===\n\n");
	return 0;
}