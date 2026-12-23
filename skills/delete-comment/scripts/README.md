# Read-only comment scanner

Requires Python 3 and Pygments (`python3 -m pip install Pygments`). Run from the
repository root. No command changes repository files or publishes anything.

```sh
python3 path/to/comments.py estimate [git-pathspec ...]
python3 path/to/comments.py inventory [git-pathspec ...]
python3 path/to/comments.py check [git-pathspec ...]
python3 path/to/comments.py check --base HEAD --worktree [git-pathspec ...]
```

All commands emit JSON. Exit status: 0 success, 1 new prose comments, 2 invocation,
dependency or Git error. `estimate` and `inventory` inspect tracked working files.
`check` inspects changed index blobs against HEAD by default; unborn HEAD means
an empty baseline. `--base REF` selects another baseline commit. `--worktree`
compares tracked working files against that baseline, including staged changes.
Explicit pathspecs narrow scope; Git exclusions such as `:(exclude)vendor/**`
work. Untracked files must be staged before they enter the inventory or check.

`scope` records source, resolved baseline, considered/scanned files, requested
pathspecs and Pygments version. `skipped` records unsupported extensions,
non-UTF-8/binary files, symlinks, submodules and unavailable working files.
Supported extensions are the `EXTENSIONS` set in the script (including HTML/XML),
plus Makefile, GNUmakefile, Dockerfile variants and scripts with a recognized
shell shebang. UTF-8 lexical
comments are counted, including inline and multiline comments; string literals
and Python docstrings are not comments. Markdown, templates and embedded
languages outside the selected lexer are outside the guarantee.

`summary.physical_lines` counts all scanned source lines.
`comment_only_lines` counts physical lines whose non-whitespace characters are
all comments. `mixed_lines` counts physical lines containing code and comments.
`removable_comment_only_lines` excludes protected comments. This is a conservative
candidate estimate, not permission to remove every candidate. A multiline comment
may contain both mixed and comment-only physical lines. No blank-line cleanup or
inline-comment LOC saving is claimed.

`inventory.comments` and `check.violations` contain `path`, `line`, `end_line`,
`text`, `protected`, and `reason`. Adjacent multiline lexer comment tokens may form one
record; consecutive single-line comments remain separate records. `check` uses an exact-text multiset **per file**: existing identical
comments can move within that file, duplicates consume separate baseline entries,
and deletion elsewhere cannot offset a new comment. Git-detected renames
(`--find-renames=50%`) inherit the source file baseline only when both paths are
in the requested scope. Copies and moves entering scope have no inherited
baseline. New comments added after a rename still fail. Formatting a prose comment
creates a new comment. Deleted files do not create violations.

Protected records include recognized compiler/type/lint/coverage/formatter
pragmas, shebangs/preprocessor tokens, legal notices, and comments in a file with
a lexical generated-code marker. SQL sqlc query annotations and goose migration commands, Python encoding
declarations, Docker parser directives, bundler PURE/NO_SIDE_EFFECTS and Vite
annotations, and direct exported JSDoc are also protected. Go `Package name` documentation immediately
before `package`, and documentation immediately before exported `func`, `type`,
`const`, or `var` declarations (including methods), are protected across adjacent GoDoc
line groups. A blank line
breaks documentation adjacency. Protection is conservative, lexical and based on
known patterns; semantic audit still has to verify unsupported directives and
required API documentation. This tool neither classifies intent nor proves a
comment removable, and the ratchet does not forbid removing protected material.

Run the isolated CLI integration suite:

```sh
python3 -m unittest discover -s path/to/scripts -p 'test_*.py'
```
