# The agent layer

Lacuno treats agents as collaborators, not as a feature. The agent is whichever AI app the user
already pays for: Claude, ChatGPT, Cursor, VS Code and the rest. Lacuno never calls a model and
never holds an API key. It gives the user's app hands: a document it can read and write, tools to
look at the result, and a canvas where the designer watches it work.

## Principles

1. **Same document, same rules.** An agent reads and writes the same document as the editor, under
   the permissions of the user who connected it, with every change in the activity log.
2. **Live on the canvas.** Agent edits land in the open editor as they happen. The designer sees
   each batch arrive, can keep editing next to it, and can undo their own steps. The canvas is
   the review; there is no separate proposal flow.
3. **Vocabulary above CSS.** The agent works with roles, archetypes, design tokens and components
   before it works with pixels. The document supports that vocabulary natively.
4. **The agent can look.** Every agent surface has preview, screenshot and diff tools. An agent
   that cannot see its result produces worse results.
5. **Bring your own app, not your own key.** The user's subscription does the thinking. No
   provider settings, no keys, no Lacuno-operated inference.

## Surfaces

### Connect your AI

The editor's **Connect your AI** button registers the site's MCP endpoint in the app of the
user's choice: an install link where the app has one, a one-line command or a URL to paste where
it does not, then an OAuth consent screen in Lacuno. On Lacuno Cloud each app's card shows a
one-line prompt for an app with a terminal, whose agent follows the guide at lacuno.io/install.md
to install the Lacuno plugin and sign the user in, a link to the Lacuno plugin in ChatGPT's
directory, or the one MCP address for all the user's sites for claude.ai and Claude Desktop; the
per-site address stays for anything else. Once connected,
the editor shows the app's name and when it last acted, the header's History lists each batch it
applies, and touched elements flash on the canvas. The
[editor README](../apps/editor/README.md#connect-your-ai) describes the panel and the
[server README](../apps/server/README.md#api) the endpoint and its OAuth.

- **Remote MCP** over Streamable HTTP on the Community server, one endpoint per site, protected by
  OAuth issued by the same server that runs the editor.
- **Localhost works** for desktop and CLI apps. Cloud-hosted apps (claude.ai, ChatGPT) need a
  public address, which Cloud runtimes have.
- **Selection context** (Phase 3): the agent can read which page, breakpoint and element are
  open in the editor and act on "this element".

### MCP over stdio

`lacuno mcp <dir>` serves the same tools over stdio for a site folder, for agents that work
from a repository without a server, and for building templates.

### MCP tools

Two versions of the tools that change a site, the rest the same: v2 at `/v2/mcp/<site>` (and
`/v2/mcp` on Lacuno Cloud) offers one tool per operation (D036), the address the Connect panel
hands out; v1 at `/mcp/<site>` and over stdio offers `document.apply` (D026), as apps connected
before v2 expect.

- **Guide.** v1 only: agents read `guide` for the document model and workflow, its topics for how
  to build, check and style, and an operation group's schemas. v2 has no guide: each tool declares
  its own fields and says in its description what nobody could guess about it, the instructions a
  connection opens with say how to work, and the plugin's skills hold the how-to.
- **Reading.** `document.read`, whole or by part, `page.outline`, `node.get`, `styles.get`, `entries.list`,
  `translations.list`, plus the document schema as a resource, and in v1 the operations schema.
- **Writing.** In v2 each document operation is a tool of its own name, taking a list of changes
  of its kind as one atomic batch; in v1 `document.apply` takes a batch of any operations, with a
  dry run. Every write names the document version it read, and a stale write is rejected with the
  current version so the agent re-reads and retries instead of overwriting. `translations.apply`
  writes many `translation.set` operations as one batch through the same path; its dry run
  returns the patches without applying them.
- **Looking.** `page.preview` returns a route's HTML as published, without the site's CSS unless
  asked for it, or its visible text with node ids; `page.screenshot` returns a JPEG of a route or a
  PNG of a node through an optional Playwright Chromium, and says when the page is wider than the
  screen and which elements reach past it; `page.view` shows the page to the person, see below;
  in v1, `document.diff`
  summarises a dry-run batch or the changes since another document in the site folder.
- **Assets and publishing.** Files never have to pass through the model: `asset.import` takes a
  public https `url` the server downloads, a `path` in the site folder over stdio, or base64
  `data` for tiny files; over the connected endpoint, `asset.upload` returns a single-use address,
  valid 10 minutes, that an app with a shell PUTs the file to (`curl -T`). The connected endpoint
  checks every file like an editor upload (type by its first bytes, 10 MB) and registers it as a
  batch the canvas shows. `site.build` builds a folder over stdio, and over the connected endpoint
  `site.publish` builds to the testing origin so the agent can show its result. `document.read`
  lists each asset with `usedBy`, the places that reference it, so an agent can clean up with
  `asset.delete`, which refuses an asset that is still used.
- **Bindings.** A node attribute, a bound text value and a component prop each hold a binding:
  `static`, `field`, `designToken`, `asset`, `prop` or `page`. A `page` binding names a page id and
  compiles to that page's path, so a link survives a path change; deleting a referenced page is
  refused with the referencing node ids. A `field` binding reads the entry around the node (a
  collection list or collection page), or with `entry` one chosen entry on any page.

### The page view

In an app that renders MCP Apps (claude.ai, Claude Desktop, ChatGPT), `page.view` shows the page
in the chat as a picture with its sections outlined, at desktop or phone width. The person hovers
a section to see its name and clicks it; *Fix* puts the same brief as the editor's Ask AI chip
into the conversation as their own message, and a one-line question goes in the same way, naming
the page and the element. Their AI then does the work with the tools above, and *Refresh* shows
the result; nothing changes in the view by itself. The view is one HTML file served as the
`ui://lacuno/page-view` resource, with no framework and no network access: the boxes arrive in
the tool's result and the view asks `page.screenshot` for the picture, since a result over about
150,000 characters reaches a view as a file rather than inline. An app without views, such as a
terminal, gets the boxes as text. Where `editor.open` puts the editor itself in the chat, the
editor reports the page and element the person selected to the runtime, and `editor.selection`
tells their AI what "this" means. Lacuno still calls no model.

## Skills (planned, Phase 3)

A skill is a markdown file with frontmatter, stored in the site repository under `skills/`.

```markdown
---
name: brand
description: Voice, palette usage and layout rules for Acme
applies: always
---
Acme sounds confident and plain. No exclamation marks. Headlines under eight words.
Use `color.brand` only for primary actions. Sections alternate `surface.default` and
`surface.muted`. Hero sections use the `hero-split` component.
```

- `applies: always` skills are exposed as MCP resources and named in `guide`, so a connected app
  reads them before it works. Others load on demand.
- Skills can include example documents: a section archetype with a node subtree the agent should
  reuse rather than reinvent.
- Skills are plain files, so they version with the site, fork with templates and can be shared.
- Lacuno ships default skills: responsive fixes, accessibility, copywriting, component
  extraction, collection schema design, SEO.

## Semantic vocabulary (planned, Phase 3)

The schema already has the optional `semantic` field; nothing reads it yet. Nodes can carry optional annotations that cost nothing in output and help agents and tools:

- `role`: `hero`, `nav`, `pricing`, `testimonial`, `cta`, `footer`, `feature-grid`, and free-form.
- `archetype`: which section pattern this instance follows, linking back to a skill example.
- `constraints`: `above-fold`, `keep-order`, `no-restyle`, `content-only`. The agent must respect
  them and the linter flags violations.

The design linter uses the same vocabulary: a page without a `hero` role, a `cta` with low
contrast, a `pricing` section that breaks at tablet width. An agent runs it before handing over.

## Safety and limits

- Every batch an app applies names the app and the person who connected it, and shows up in the
  editor's History with a summary of what changed.
- Connections are per site and revocable from the editor: by whoever connected the app, or by the
  workspace owner. A token from a site's own server only ever grants that site. Lacuno Cloud's one
  address, mcp.lacuno.io, connects a person instead: it reaches every site of every workspace they
  belong to, as their role there allows.
- Agents cannot change permissions, invite users, delete sites or publish to production. Those
  are human-only actions and are not exposed as tools.
- OAuth registration, token and authorization requests are rate limited per client address. Rate
  limits per connection are planned.

## What ships when

| | When |
| --- | --- |
| MCP server with discovery, nodes, styles, design tokens, pages, dry run, version pinning | Done |
| Preview, screenshot, diff | Done |
| Connect your AI: remote endpoint, OAuth, app cards, connection badge, live view, history | Done |
| Uploads and publish to testing through the connected endpoint | Done |
| Selection context through MCP | Phase 3 |
| Skills, default skill set, semantic annotations, linter | Phase 3 |
| Element comments the agent can read | Later |
