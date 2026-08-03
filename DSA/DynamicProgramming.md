## Unique Paths (LeetCode 62)

[62. Unique Paths](https://leetcode.com/problems/unique-paths/)

> There is a robot on an `m x n` grid. The robot is initially located at the **top-left corner** (i.e., `grid[0][0]`). The robot tries to move to the **bottom-right corner** (i.e., `grid[m - 1][n - 1]`). The robot can only move either down or right at any point in time.
>
> Given the two integers `m` and `n`, return _the number of possible unique paths that the robot can take to reach the bottom-right corner_.
>
> The test cases are generated so that the answer will be less than or equal to `2 * 109`.

**Example 1:**

![](https://assets.leetcode.com/uploads/2018/10/22/robot_maze.png)

**Input:** m = 3, n = 7
**Output:** 28

**Example 2:**

**Input:** m = 3, n = 2
**Output:** 3
**Explanation:** From the top-left corner, there are a total of 3 ways to reach the bottom-right corner:

1. Right -> Down -> Down
2. Down -> Down -> Right
3. Down -> Right -> Down

```java
class Solution {
    public int uniquePaths(int m, int n) {
        int dp[][] = new int[m][n];
        for(int i=0;i<m;i++){
            for(int j=0;j<n;j++){
                if(i==0 || j==0){
                    dp[i][j] = 1;
                }else{
                   dp[i][j] = dp[i-1][j] + dp[i][j-1];
                }
            }
        }
        return dp[m-1][n-1];
    }
}
```

```python
class Solution:
    def uniquePaths(self, m: int, n: int) -> int:
        dp = [[1] * n for _ in range(m)]
        for i in range(1, m):
            for j in range(1, n):
                dp[i][j] = dp[i - 1][j] + dp[i][j - 1]
        return dp[m - 1][n - 1]
```

| Type  | Value       |
| ----- | ----------- |
| Time  | **O(m\*n)** |
| Space | **O(m\*n)** |

- Approach: Use a 2D array `dp` where `dp[i][j]` represents the number of unique paths to reach cell `(i, j)`. The number of paths to `(i, j)` is the sum of paths from `(i-1, j)` (above) and `(i, j-1)` (left).
- Dry run (m=3, n=2):
  - initialize paths in row 0 and col 0 to 1
  - dp = [[1, 1],
      [1, ?],
      [1, ?]]
  - i=1, j=1: dp[1][1] = dp[0][1] + dp[1][0] = 1 + 1 = 2
  - i=2, j=1: dp[2][1] = dp[1][1] + dp[2][0] = 2 + 1 = 3
  - result: dp[2][1] = 3

---

## Edit Distance (LeetCode 72)

[72. Edit Distance](https://leetcode.com/problems/edit-distance/)

> Given two strings `word1` and `word2`, return _the minimum number of operations required to convert `word1` to `word2`_.
>
> You have the following three operations permitted on a word:
>
> - Insert a character
> - Delete a character
> - Replace a character

**Example 1:**

**Input:** word1 = "horse", word2 = "ros"
**Output:** 3
**Explanation:**
horse -> rorse (replace 'h' with 'r')
rorse -> rose (remove 'r')
rose -> ros (remove 'e')

**Example 2:**

**Input:** word1 = "intention", word2 = "execution"
**Output:** 5
**Explanation:**
intention -> inention (remove 't')
inention -> enention (replace 'i' with 'e')
enention -> exention (replace 'n' with 'x')
exention -> exection (replace 'n' with 'c')
exection -> execution (insert 'u')

**Constraints:**

- `0 <= word1.length, word2.length <= 500`
- `word1` and `word2` consist of lowercase English letters.

```java
class Solution {
    public int minDistance(String word1, String word2) {
        int m = word1.length();
        int n = word2.length();
        int[][] dp = new int[m + 1][n + 1];
        for (int i = 0; i <= m; i++)
            dp[i][0] = i;
        for (int j = 0; j <= n; j++)
            dp[0][j] = j;
        for (int i = 1; i <= m; i++) {
            for (int j = 1; j <= n; j++) {
                if (word1.charAt(i - 1) == word2.charAt(j - 1))
                    dp[i][j] = dp[i - 1][j - 1];
                else
                    dp[i][j] = 1 + Math.min(dp[i - 1][j - 1],
                                    Math.min(dp[i - 1][j], dp[i][j - 1]));
            }
        }
        return dp[m][n];
    }
}
```

```python
class Solution:
    def minDistance(self, word1: str, word2: str) -> int:
        m, n = len(word1), len(word2)
        dp = [[0] * (n + 1) for _ in range(m + 1)]

        for i in range(1, m + 1):
            dp[i][0] = i
        for j in range(1, n + 1):
            dp[0][j] = j

        for i in range(1, m + 1):
            for j in range(1, n + 1):
                if word1[i - 1] == word2[j - 1]:
                    dp[i][j] = dp[i - 1][j - 1]
                else:
                    dp[i][j] = min(dp[i - 1][j - 1], dp[i - 1][j], dp[i][j - 1]) + 1

        return dp[m][n]
```

| Type  | Value       |
| ----- | ----------- |
| Time  | **O(m\*n)** |
| Space | **O(m\*n)** |

- Approach: Use a 2D DP array where `dp[i][j]` represents the minimum edit distance between the first `i` characters of `word1` and the first `j` characters of `word2`. If the characters match, `dp[i][j] = dp[i-1][j-1]`. Otherwise, consider insertion `(dp[i][j-1])`, deletion `(dp[i-1][j])`, and substitution `(dp[i-1][j-1])` and add 1 to the minimum of these.
- Dry run (word1="sea", word2="eat"):
  - Initialize `dp`: sizes 4x4. `dp[i][0] = i`, `dp[0][j] = j`.
  - i=1 ('s'), j=1 ('e'): no match -> `min(dp[0][0], dp[1][0], dp[0][1]) + 1` = `min(0, 1, 1) + 1` = 1
  - i=1 ('s'), j=2 ('a'): no match -> `min(dp[0][1], dp[1][1], dp[0][2]) + 1` = `min(1, 1, 2) + 1` = 2
  - i=2 ('e'), j=1 ('e'): match -> `dp[1][0]` = 1.
  - i=3 ('a'), j=2 ('a'): match -> inherits `dp[2][1]`, which eventually leads to optimal min distance 2.
---
## Word Break (LeetCode 139)

[139. Word Break](https://leetcode.com/problems/word-break/)

> Given a string `s` and a dictionary of strings `wordDict`, return `true` if `s` can be segmented into a space-separated sequence of one or more dictionary words.

**Example 1:**

**Input:** s = "leetcode", wordDict = ["leet","code"]
**Output:** true
**Explanation:** "leetcode" can be segmented as "leet code".

**Example 2:**

**Input:** s = "catsandog", wordDict = ["cats","dog","sand","and","cat"]
**Output:** false

```java
import java.util.*;
class Solution {
    public boolean wordBreak(String s, List<String> wordDict) {
        Set<String> set = new HashSet<>(wordDict);
        boolean[] dp = new boolean[s.length() + 1];
        dp[0] = true;
        for (int i = 1; i <= s.length(); i++) {
            for (int j = 0; j < i; j++) {
                if (dp[j] && set.contains(s.substring(j, i))) {
                    dp[i] = true;
                    break;
                }
            }
        }
        return dp[s.length()];
    }
}
```

```python
class Solution:
    def wordBreak(self, s: str, wordDict: List[str]) -> bool:
        word_set = set(wordDict)
        dp = [False] * (len(s) + 1)
        dp[0] = True
        for i in range(1, len(s) + 1):
            for j in range(i):
                if dp[j] and s[j:i] in word_set:
                    dp[i] = True
                    break
        return dp[len(s)]
```

| Type  | Value     |
| ----- | --------- |
| Time  | **O(n²)** |
| Space | **O(n)**  |

- Approach: Use DP. `dp[i]` is true if `s[0..i-1]` can be segmented. For each position `i`, check all substrings `s[j..i]` — if `dp[j]` is true and substring is in dict, set `dp[i] = true`.
- Dry run (s = "leetcode", wordDict = ["leet","code"]):
  - dp[0]=true
  - i=4: j=0, dp[0]=true, s[0..4]="leet" in dict → dp[4]=true
  - i=8: j=4, dp[4]=true, s[4..8]="code" in dict → dp[8]=true
  - Return dp[8] = true

---

## Longest Palindromic Subsequence (LeetCode 516)

[516. Longest Palindromic Subsequence](https://leetcode.com/problems/longest-palindromic-subsequence/)

> Given a string `s`, find _the longest palindromic **subsequence**'s length in_ `s`.
>
> A **subsequence** is a sequence that can be derived from another sequence by deleting some or no elements without changing the order of the remaining elements.

**Example 1:**

**Input:** s = "bbbab"
**Output:** 4
**Explanation:** One possible longest palindromic subsequence is "bbbb".

**Example 2:**

**Input:** s = "cbbd"
**Output:** 2
**Explanation:** One possible longest palindromic subsequence is "bb".

```java
class Solution {
    public int longestPalindromeSubseq(String s) {
        int n = s.length();
        int[][] dp = new int[n][n];
        for (int i = n - 1; i >= 0; i--) {
            dp[i][i] = 1;
            for (int j = i + 1; j < n; j++) {
                if (s.charAt(i) == s.charAt(j)) {
                    dp[i][j] = 2 + dp[i + 1][j - 1];
                } else {
                    dp[i][j] = Math.max(dp[i + 1][j], dp[i][j - 1]);
                }
            }
        }

        return dp[0][n - 1];
    }
}
```

```python
class Solution:
    def longestPalindromeSubseq(self, s: str) -> int:
        n = len(s)
        dp = [[0] * n for _ in range(n)]
        for i in range(n - 1, -1, -1):
            dp[i][i] = 1
            for j in range(i + 1, n):
                if s[i] == s[j]:
                    dp[i][j] = 2 + dp[i + 1][j - 1]
                else:
                    dp[i][j] = max(dp[i + 1][j], dp[i][j - 1])
        return dp[0][n - 1]
```

| Type  | Value     |
| ----- | --------- |
| Time  | **O(n²)** |
| Space | **O(n²)** |

- Approach: Use a 2D DP table where `dp[i][j]` represents the length of the longest palindromic subsequence in `s[i..j]`. If `s[i] == s[j]`, extend by 2 from `dp[i+1][j-1]`. Otherwise, take the max of `dp[i+1][j]` and `dp[i][j-1]`. Fill the table from bottom-right to top-left.
- Dry run (s = "bbbab"):
  - All single chars: dp[i][i] = 1
  - i=3, j=4: 'a' != 'b' → max(dp[4][4], dp[3][3]) = 1
  - i=2, j=3: 'b' != 'a' → 1, j=4: 'b' == 'b' → 2 + dp[3][3] = 3
  - Continuing... dp[0][4] = 4