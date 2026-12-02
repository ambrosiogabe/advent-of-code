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
	FILE* const file = fopen("puzzle_05_input.txt", "rb");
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
}

int main()
{
	std::string input = readFile();

	std::vector<std::pair<uint64_t, uint64_t>> ranges{};

	{
		std::istringstream iss(input);
		std::string line;
		while (std::getline(iss, line))
		{
			uint64_t rangeBegin = 0;
			uint64_t rangeEnd = 0;
			int valueIgnored = sscanf(line.c_str(), "%llu-%llu", &rangeBegin, &rangeEnd);

			if (rangeBegin == 0 && rangeEnd == 0)
			{
				break;
			}

			ranges.emplace_back(std::pair{ rangeBegin, rangeEnd });
		}
	}

	// Combine intersecting ranges
	printf("Number ranges before: %d\n", ranges.size());
	{
		bool combinedAny = false;
		do
		{
			combinedAny = false;
			for (int i = 0; i < ranges.size(); i++)
			{
				for (int j = 0; j < ranges.size(); j++)
				{
					if (i == j)
					{
						continue;
					}

					auto& range0 = ranges[i];
					auto& range1 = ranges[j];

					// If range0 starts at the same place or greater as range1, just combine them into a single range
					if (range0.first >= range1.first && range0.first <= range1.second)
					{
						//printf("Combining [%llu, %llu] with [%llu, %llu]\n", range0.first, range0.second, range1.first, range1.second);

						// First check if we need to expand range1 to the end of range0
						if (range0.second > range1.second)
						{
							range1.second = range0.second;
						}

						//printf("Combined: [%llu, %llu]\n", range1.first, range1.second);

						// After expanding, delete range0 since range1 now encapsualtes both
						ranges.erase(ranges.begin() + i);
						combinedAny = true;
						i--;
						break;
					}
				}
			}

		} while (combinedAny);
	}

	printf("Number ranges after: %d\n", ranges.size());

	uint64_t numValidIngredients = 0;
	for (auto& range : ranges)
	{
		numValidIngredients += (range.second - range.first) + 1;
	}

	printf("Valid ingredients: %llu\n", numValidIngredients);

	printf("\n\n");
	return 0;
}