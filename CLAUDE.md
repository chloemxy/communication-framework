<!-- code-review-graph MCP tools -->
## MCP Tools: code-review-graph

**This project has a knowledge graph. Start with the code-review-graph
MCP tools to narrow scope, then read the source.** The graph is cheaper than scanning files and
gives you structural context (callers, dependents, test coverage) that file search cannot.

### When to use graph tools FIRST

- **Exploring code**: `semantic_search_nodes_tool` or `query_graph_tool` instead of Grep
- **Understanding impact**: `get_impact_radius_tool` instead of manually tracing imports
- **Code review**: `detect_changes_tool` + `get_review_context_tool` instead of reading entire files
- **Finding relationships**: `query_graph_tool` with callers_of/callees_of/imports_of/tests_for
- **Architecture questions**: `get_architecture_overview_tool` + `list_communities_tool`

### Verify in the source

- Narrow scope with the graph, then read the source. Do not change code from graph output alone.
- For any non-trivial change, read the implementation and the relevant tests before concluding.
- Verify the exact source when touching behavior, database logic, migrations, retries, fallbacks,
  recovery, or compatibility code.
- When the graph and the source disagree, the source wins. The graph may be stale or may not
  model that relationship.
- An empty graph result can mean "not indexed" or "not statically visible", not "does not exist".

### Key Tools

| Tool | Use when |
| ------ | ---------- |
| `detect_changes_tool` | Reviewing code changes — gives risk-scored analysis |
| `get_review_context_tool` | Need source snippets for review — token-efficient |
| `get_impact_radius_tool` | Understanding blast radius of a change |
| `get_affected_flows_tool` | Finding which execution paths are impacted |
| `query_graph_tool` | Tracing callers, callees, imports, tests, dependencies |
| `semantic_search_nodes_tool` | Finding functions/classes by name or keyword |
| `get_architecture_overview_tool` | Understanding high-level codebase structure |
| `refactor_tool` | Planning renames, finding dead code |

### Workflow

1. The graph auto-updates on file changes (via hooks).
2. Use `detect_changes_tool` for code review.
3. Use `get_affected_flows_tool` to understand impact.
4. Use `query_graph_tool` pattern="tests_for" to check coverage.
<!-- /code-review-graph MCP tools -->

## Alignment rule

**Before you design or restyle anything, re-read this rule; after building, measure it** (compare the left edge of every text element in the new piece with its neighbours, e.g. with `getBoundingClientRect` in the browser) and fix any that sit in from the edge. Dates, counts and other secondary values align to the right edge of the same block.

All text shares one left edge. Containers (card borders, fills), icons and list numbers may hang outside it, in the margin, but text never moves in. Use a negative margin equal to the container padding, or `position:absolute; right:100%` for numbers and icons.

Borders line up too: boxes stacked in one column (field, button under it) share one border edge, with their text on the text edge. The page header follows the same edges: the logo with the left titles, the menu icon with the right-most arrow.

**Boxes and icons sit level with their words.** A checkbox, icon or number beside text is centred on the first line of that text, not on the whole block. Size the offset from the text's own line height (not `1lh` on the box, which may have a different one), and measure the two centres: within 1px.

**Nothing runs into anything else.** Text, icons, arrows and dividers keep visible padding (8px between a label and its arrow). Let flex or grid lay things out rather than fixed positions, and this applies to chat mockups as well. Check at 1440, 1100, 800 and 375px wide.

## Learn from repeat requests

When Chloe asks for the same kind of fix a second time, turn it into a standing rule without being asked: add it here or in `RULES.md` (and project memory), apply it to every similar spot, and say what was added.
