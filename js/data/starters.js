// Starter code + test cases for classic problems, keyed by exact question title.
// tests: { args: [...], expected: any, unordered?: true }
// Every other question still supports free-form Run with print() output.

export const STARTERS = {
  "Two Sum (sorted array)": {
    fn: "two_sum",
    statement: "Given a 1-indexed sorted array `numbers` and a `target`, return the 1-based indices [i, j] of the two numbers that add up to target.",
    starter: `def two_sum(numbers, target):
    # numbers is sorted ascending; return 1-based [i, j]
    pass`,
    tests: [
      { args: [[2, 7, 11, 15], 9], expected: [1, 2] },
      { args: [[2, 3, 4], 6], expected: [1, 3] },
      { args: [[-1, 0], -1], expected: [1, 2] },
    ],
  },
  "Move Zeroes to End": {
    fn: "move_zeroes",
    statement: "Move all zeroes in `nums` to the end while keeping the relative order of non-zero elements. Return the resulting list.",
    starter: `def move_zeroes(nums):
    # return the list with zeroes moved to the end
    pass`,
    tests: [
      { args: [[0, 1, 0, 3, 12]], expected: [1, 3, 12, 0, 0] },
      { args: [[0]], expected: [0] },
      { args: [[1, 2, 3]], expected: [1, 2, 3] },
    ],
  },
  "Maximum Subarray (Kadane's)": {
    fn: "max_subarray",
    statement: "Return the sum of the contiguous subarray with the largest sum.",
    starter: `def max_subarray(nums):
    pass`,
    tests: [
      { args: [[-2, 1, -3, 4, -1, 2, 1, -5, 4]], expected: 6 },
      { args: [[1]], expected: 1 },
      { args: [[5, 4, -1, 7, 8]], expected: 23 },
      { args: [[-3, -1, -2]], expected: -1 },
    ],
  },
  "Best Time to Buy and Sell Stock": {
    fn: "max_profit",
    statement: "Given daily prices, return the max profit from one buy and one later sell (0 if no profit possible).",
    starter: `def max_profit(prices):
    pass`,
    tests: [
      { args: [[7, 1, 5, 3, 6, 4]], expected: 5 },
      { args: [[7, 6, 4, 3, 1]], expected: 0 },
    ],
  },
  "Longest Substring Without Repeating Characters": {
    fn: "length_of_longest_substring",
    statement: "Return the length of the longest substring of `s` without repeating characters.",
    starter: `def length_of_longest_substring(s):
    pass`,
    tests: [
      { args: ["abcabcbb"], expected: 3 },
      { args: ["bbbbb"], expected: 1 },
      { args: ["pwwkew"], expected: 3 },
      { args: [""], expected: 0 },
    ],
  },
  "Subarray Sum Equals K": {
    fn: "subarray_sum",
    statement: "Return the number of contiguous subarrays whose sum equals k.",
    starter: `def subarray_sum(nums, k):
    pass`,
    tests: [
      { args: [[1, 1, 1], 2], expected: 2 },
      { args: [[1, 2, 3], 3], expected: 2 },
      { args: [[1, -1, 0], 0], expected: 3 },
    ],
  },
  "Product of Array Except Self": {
    fn: "product_except_self",
    statement: "Return a list where output[i] is the product of all elements except nums[i]. No division; O(n).",
    starter: `def product_except_self(nums):
    pass`,
    tests: [
      { args: [[1, 2, 3, 4]], expected: [24, 12, 8, 6] },
      { args: [[-1, 1, 0, -3, 3]], expected: [0, 0, 9, 0, 0] },
    ],
  },
  "Merge Intervals": {
    fn: "merge_intervals",
    statement: "Merge all overlapping intervals and return the resulting list, sorted by start.",
    starter: `def merge_intervals(intervals):
    pass`,
    tests: [
      { args: [[[1, 3], [2, 6], [8, 10], [15, 18]]], expected: [[1, 6], [8, 10], [15, 18]] },
      { args: [[[1, 4], [4, 5]]], expected: [[1, 5]] },
    ],
  },
  "Valid Anagram": {
    fn: "is_anagram",
    statement: "Return True if `t` is an anagram of `s`.",
    starter: `def is_anagram(s, t):
    pass`,
    tests: [
      { args: ["anagram", "nagaram"], expected: true },
      { args: ["rat", "car"], expected: false },
    ],
  },
  "Valid Parentheses": {
    fn: "is_valid",
    statement: "Given a string of ()[]{}, return True if brackets are closed in the correct order.",
    starter: `def is_valid(s):
    pass`,
    tests: [
      { args: ["()"], expected: true },
      { args: ["()[]{}"], expected: true },
      { args: ["(]"], expected: false },
      { args: ["([)]"], expected: false },
      { args: ["{[]}"], expected: true },
    ],
  },
  "Binary Search (basic)": {
    fn: "binary_search",
    statement: "Return the index of `target` in sorted `nums`, or -1 if absent.",
    starter: `def binary_search(nums, target):
    pass`,
    tests: [
      { args: [[-1, 0, 3, 5, 9, 12], 9], expected: 4 },
      { args: [[-1, 0, 3, 5, 9, 12], 2], expected: -1 },
      { args: [[5], 5], expected: 0 },
    ],
  },
  "Koko Eating Bananas": {
    fn: "min_eating_speed",
    statement: "Return the minimum eating speed k so all banana piles are finished within h hours.",
    starter: `def min_eating_speed(piles, h):
    pass`,
    tests: [
      { args: [[3, 6, 7, 11], 8], expected: 4 },
      { args: [[30, 11, 23, 4, 20], 5], expected: 30 },
      { args: [[30, 11, 23, 4, 20], 6], expected: 23 },
    ],
  },
  "Longest Increasing Subsequence (O(n log n))": {
    fn: "length_of_lis",
    statement: "Return the length of the longest strictly increasing subsequence.",
    starter: `def length_of_lis(nums):
    pass`,
    tests: [
      { args: [[10, 9, 2, 5, 3, 7, 101, 18]], expected: 4 },
      { args: [[0, 1, 0, 3, 2, 3]], expected: 4 },
      { args: [[7, 7, 7, 7]], expected: 1 },
    ],
  },
  "Climbing Stairs": {
    fn: "climb_stairs",
    statement: "You can climb 1 or 2 steps at a time. Return the number of distinct ways to reach step n.",
    starter: `def climb_stairs(n):
    pass`,
    tests: [
      { args: [2], expected: 2 },
      { args: [3], expected: 3 },
      { args: [10], expected: 89 },
    ],
  },
  "House Robber": {
    fn: "rob",
    statement: "Return the max money robbable from a row of houses without robbing two adjacent houses.",
    starter: `def rob(nums):
    pass`,
    tests: [
      { args: [[1, 2, 3, 1]], expected: 4 },
      { args: [[2, 7, 9, 3, 1]], expected: 12 },
    ],
  },
  "Coin Change (minimum coins)": {
    fn: "coin_change",
    statement: "Return the fewest coins needed to make `amount`, or -1 if impossible.",
    starter: `def coin_change(coins, amount):
    pass`,
    tests: [
      { args: [[1, 2, 5], 11], expected: 3 },
      { args: [[2], 3], expected: -1 },
      { args: [[1], 0], expected: 0 },
    ],
  },
  "Longest Common Subsequence": {
    fn: "longest_common_subsequence",
    statement: "Return the length of the longest common subsequence of two strings.",
    starter: `def longest_common_subsequence(text1, text2):
    pass`,
    tests: [
      { args: ["abcde", "ace"], expected: 3 },
      { args: ["abc", "abc"], expected: 3 },
      { args: ["abc", "def"], expected: 0 },
    ],
  },
  "Number of Islands": {
    fn: "num_islands",
    statement: "Given a grid of '1' (land) and '0' (water) as a list of lists of str, return the number of islands.",
    starter: `def num_islands(grid):
    pass`,
    tests: [
      {
        args: [[["1", "1", "0"], ["1", "0", "0"], ["0", "0", "1"]]],
        expected: 2,
      },
      {
        args: [[["1", "1", "1", "1", "0"], ["1", "1", "0", "1", "0"], ["1", "1", "0", "0", "0"], ["0", "0", "0", "0", "0"]]],
        expected: 1,
      },
    ],
  },
  "Top K Frequent Elements": {
    fn: "top_k_frequent",
    statement: "Return the k most frequent elements (any order).",
    starter: `def top_k_frequent(nums, k):
    pass`,
    tests: [
      { args: [[1, 1, 1, 2, 2, 3], 2], expected: [1, 2], unordered: true },
      { args: [[1], 1], expected: [1] },
    ],
  },
  "Missing Number": {
    fn: "missing_number",
    statement: "Given nums containing n distinct numbers in [0, n], return the missing one.",
    starter: `def missing_number(nums):
    pass`,
    tests: [
      { args: [[3, 0, 1]], expected: 2 },
      { args: [[0, 1]], expected: 2 },
      { args: [[9, 6, 4, 2, 3, 5, 7, 0, 1]], expected: 8 },
    ],
  },
  "Single Number": {
    fn: "single_number",
    statement: "Every element appears twice except one — return it (O(n) time, O(1) space).",
    starter: `def single_number(nums):
    pass`,
    tests: [
      { args: [[2, 2, 1]], expected: 1 },
      { args: [[4, 1, 2, 1, 2]], expected: 4 },
    ],
  },
  "Two Sum (HashMap)": {
    fn: "two_sum",
    statement: "Return 0-based indices of the two numbers adding to target (any order).",
    starter: `def two_sum(nums, target):
    pass`,
    tests: [
      { args: [[2, 7, 11, 15], 9], expected: [0, 1], unordered: true },
      { args: [[3, 2, 4], 6], expected: [1, 2], unordered: true },
    ],
  },
  "Longest Consecutive Sequence": {
    fn: "longest_consecutive",
    statement: "Return the length of the longest run of consecutive integers present in nums (O(n)).",
    starter: `def longest_consecutive(nums):
    pass`,
    tests: [
      { args: [[100, 4, 200, 1, 3, 2]], expected: 4 },
      { args: [[0, 3, 7, 2, 5, 8, 4, 6, 0, 1]], expected: 9 },
      { args: [[]], expected: 0 },
    ],
  },
  "Daily Temperatures": {
    fn: "daily_temperatures",
    statement: "For each day, return how many days until a warmer temperature (0 if never).",
    starter: `def daily_temperatures(temperatures):
    pass`,
    tests: [
      { args: [[73, 74, 75, 71, 69, 72, 76, 73]], expected: [1, 1, 4, 2, 1, 1, 0, 0] },
      { args: [[30, 40, 50, 60]], expected: [1, 1, 1, 0] },
    ],
  },
  "Sliding Window Maximum": {
    fn: "max_sliding_window",
    statement: "Return the max of each contiguous window of size k.",
    starter: `def max_sliding_window(nums, k):
    pass`,
    tests: [
      { args: [[1, 3, -1, -3, 5, 3, 6, 7], 3], expected: [3, 3, 5, 5, 6, 7] },
      { args: [[1], 1], expected: [1] },
    ],
  },
  "Unique Paths": {
    fn: "unique_paths",
    statement: "A robot moves only right/down on an m×n grid from top-left to bottom-right. Count the paths.",
    starter: `def unique_paths(m, n):
    pass`,
    tests: [
      { args: [3, 7], expected: 28 },
      { args: [3, 2], expected: 3 },
    ],
  },
  "Edit Distance": {
    fn: "min_distance",
    statement: "Return the minimum number of insert/delete/replace operations to convert word1 into word2.",
    starter: `def min_distance(word1, word2):
    pass`,
    tests: [
      { args: ["horse", "ros"], expected: 3 },
      { args: ["intention", "execution"], expected: 5 },
    ],
  },
  "Partition Equal Subset Sum": {
    fn: "can_partition",
    statement: "Return True if nums can be split into two subsets with equal sums.",
    starter: `def can_partition(nums):
    pass`,
    tests: [
      { args: [[1, 5, 11, 5]], expected: true },
      { args: [[1, 2, 3, 5]], expected: false },
    ],
  },
  "Generate Parentheses": {
    fn: "generate_parenthesis",
    statement: "Return all combinations of n pairs of well-formed parentheses (any order).",
    starter: `def generate_parenthesis(n):
    pass`,
    tests: [
      { args: [3], expected: ["((()))", "(()())", "(())()", "()(())", "()()()"], unordered: true },
      { args: [1], expected: ["()"], unordered: true },
    ],
  },
  "Subsets": {
    fn: "subsets",
    statement: "Return all subsets of distinct integers nums (any order).",
    starter: `def subsets(nums):
    pass`,
    tests: [
      { args: [[1, 2, 3]], expected: [[], [1], [2], [3], [1, 2], [1, 3], [2, 3], [1, 2, 3]], unordered: true },
      { args: [[0]], expected: [[], [0]], unordered: true },
    ],
  },
  "Counting Bits (0 to n)": {
    fn: "count_bits",
    statement: "Return a list where ans[i] is the number of 1-bits in i, for 0 ≤ i ≤ n.",
    starter: `def count_bits(n):
    pass`,
    tests: [
      { args: [2], expected: [0, 1, 1] },
      { args: [5], expected: [0, 1, 1, 2, 1, 2] },
    ],
  },
  "Course Schedule (cycle detection)": {
    fn: "can_finish",
    statement: "Given numCourses and prerequisite pairs [a, b] (b before a), return True if all courses can be finished.",
    starter: `def can_finish(num_courses, prerequisites):
    pass`,
    tests: [
      { args: [2, [[1, 0]]], expected: true },
      { args: [2, [[1, 0], [0, 1]]], expected: false },
    ],
  },
};
