# wrwr - Text Rewriter Tools

Command-line tools for rewriting text according to William Strunk Jr.'s "Elements of Style" principles.

## Tools

### `wrwr` - Fast Rewriter
Structured prompt with CONTENTS overview (~2-4 seconds).

Includes all 18 Elementary Principles of Composition:
- Use the active voice
- Put statements in positive form
- Use definite, specific, concrete language
- Omit needless words
- Keep related words together
- Place emphatic words at the end
- Plus 12 more principles for comprehensive guidance

This variant should work good enough for most use cases; most models have studied/learned/internalizd Strunk's book and know the rules pretty well.

### `wrwr-full` - Thorough Rewriter
Complete styleguide version for high-quality rewrites (~4-8 seconds).

Embeds the full text of "The Elements of Style" for comprehensive context. The book is about 76Kb, which consumes quite some tokens and is basically pretty redundant to add fully as models are trained on the book already. The negative side effect is that the formal style of Strunk's book is applied to your text, which is not always wished for.

The same text by `wrwr`:

> Embeds the full text of "The Elements of Style" for comprehensive context. The book totals about 76Kb, consuming many tokens and proving largely redundant since models train on the book already. The formal style of Strunk's book imposes itself on your text—a side effect you may not want.

And by `wrwr-full`:

> The system prompt embeds Strunk and White's complete text—roughly 76KB consuming substantial tokens. This proves redundant; models already know these principles. Worse, it forces Strunk's formal register onto all input, regardless of whether the writer wants that style.

## Usage

Both tools support piping and file arguments:

```bash
# Pipe from stdin
cat blogpost.txt | wrwr > blogpost-rewritten.txt
echo "The ball was thrown by John." | wrwr

# File argument
wrwr blogpost.txt > output.txt
wrwr-full document.txt > document-rewritten.txt

# In a pipeline
cat draft.txt | wrwr | wc -w
```

## Examples

### Passive to Active Voice
```bash
$ echo "The ball was thrown by John." | wrwr
John threw the ball.
```

### Omit Needless Words
```bash
$ echo "There is no doubt but that the report was written by the committee." | wrwr-full
The committee wrote the report.
```

### Clarity and Conciseness
```bash
$ echo "Mistakes were made by everyone involved." | wrwr
Everyone involved made mistakes.
```

## When to Use Which Tool

**Use `wrwr` when:**
- You need quick, structured rewrites with all 18 principles
- You're iterating on multiple versions
- You want comprehensive guidance without the full text
- Speed matters (though quality is still excellent)

**Use `wrwr-full` when:**
- You want the complete styleguide context (~2,177 lines)
- The text is final or particularly important
- You need detailed examples and explanations embedded
- You want maximum thoroughness over speed

## Installation

The scripts live in `bin/` and are ready to use from this directory:

```bash
# Use directly
./bin/wrwr file.txt

# Or expose them on your PATH globally via npm
npm install        # one-time, installs server deps
npm link           # registers `wrwr` and `wrwr-full` in your PATH
wrwr file.txt
```

Alternatively, add `bin/` to your PATH:

```bash
export PATH="$PATH:/Users/nlbruiv/Projects/vincent/wrwr/bin"
```

## Web UI

A small Koa server wraps both scripts behind a textarea + diff view:

```bash
npm install
npm start          # http://localhost:3000
```

## Interactive Writer Assistant

For an interactive writing session (brainstorming, drafting, reviewing), see `original/writer.sh`.

## Requirements

- [Claude Code](https://claude.com/claude-code) installed and configured
- Bash shell

## Project Structure

```
wrwr/
├── README.md              # This file
├── package.json           # Server + bin definitions
├── server.js              # Koa wrapper server
├── bin/
│   ├── wrwr               # Fast minimal rewriter
│   └── wrwr-full          # Complete thorough rewriter
├── public/
│   └── index.html         # Web UI (textarea + diff view)
└── original/              # Interactive demo (Claude Code Meetup)
    ├── writer.sh          # Interactive writing assistant
    ├── styleguide.txt     # Complete Elements of Style
    └── README.md          # Demo documentation
```

## Technical Details

Both tools use Claude Code's `--print` flag for non-interactive output:
- `--system-prompt` replaces default Claude Code behavior
- `--no-session-persistence` ensures no conversation history
- `--tools ""` disables all tools for pure text rewriting

The tools output only rewritten text (no commentary) for composability with Unix pipelines.
