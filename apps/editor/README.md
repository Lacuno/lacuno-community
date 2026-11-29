# Lacuno editor

The visual editor: sign in, create a site, design its pages on a canvas, manage content, connect
your AI app and publish. The server serves it on the same origin and keeps the document.

From the repository root:

```sh
pnpm install
pnpm setup:env
pnpm dev
```

Open `http://localhost:3000` (or your configured server URL). On a fresh private instance, run
`pnpm owner:token` in another terminal and enter the one-time token in the owner setup form.
Registration closes automatically after setup. Existing users sign in as usual. Then create a site
from the default template. `pnpm dev` builds the editor and starts the
server at the same origin, so sessions and API requests require no development CORS exception.

For frontend development, run `pnpm --filter @lacuno/editor dev` in a second terminal. It watches
and rebuilds the editor; refresh the browser to see changes. The server's watcher handles backend
changes. Production builds use `pnpm build`, followed by `pnpm --filter @lacuno/server start`.

## Editing

- Choose a page in the left panel. Collection pages also offer an entry selector.
- **Site settings** in the Pages panel set the site name, the public URL (which enables canonical
  links, social URLs and the sitemap), the language, the favicon, head and body code published on
  every page, fonts, and redirects (from a path to a path or URL, with status 301, 302, 307 or 308).
  Each field saves when you leave it. **Fonts** lists faces grouped by family with each family's
  fallback. **Add font** uploads a WOFF2, WOFF, TTF or OTF file and asks for family, weight, style and
  fallback, prefilled from the file name (`Inter-BoldItalic.woff2` is Inter, 700, italic). **Variable
  font** swaps the weight for a From and To range, one face for every weight in it; a file name with
  `Variable`, `VF` or `wght` (`Outfit-Variable.woff2`) prefills it as 100 to 900. **Add system font**
  asks for family and fallback. The font fields in the style panel and the text
  toolbar list the site's families as `Family, fallback` (the name quoted when it has spaces or
  other characters, `"Test Sans", sans-serif`), then `system-ui, sans-serif`, `Georgia, serif` and
  `ui-monospace, monospace`. A page's **•••** opens its settings: name, path, language (empty uses
  the site language), SEO title and description, canonical URL, **Hide from search engines**, social
  image, and head and body code for that page. A page at `/404` is the not-found page, marked **Not found** in the list and served for
  unknown addresses; **New page** offers it as a checkbox.
- Click the canvas or a layer to select an element. Desktop, tablet and mobile buttons change the
  iframe viewport; the canvas scales to fit available space without changing its media-query width.
  Handles on the selection's right edge, bottom edge and corner set width and height in px; Shift
  on the corner keeps the aspect ratio. Dragging past a `max-width` or `max-height` also clears it,
  and in a flex row or column the element stops shrinking (`flex-shrink: 0`), all in the same undo
  step. The **Spacing** chip on the selection's top bar shows the padding and margin areas with
  their px values and the handles that drag them: a side and its opposite together, or one side
  with Alt. Focusing a spacing input or holding Alt over the element shows the areas alone. Spacing
  is always written per side (`padding-top` and so on), never as a shorthand.
- Drag an element on the canvas, or a tile from Add element, and nothing moves until the drop.
  A quiet target outline and a two-screen-pixel insertion line show where it goes. Moving an
  existing element preserves its alignment and margins. After a canvas drop, **Align** opens on
  the selected element with labeled horizontal and vertical controls and its parent's name.
  Each control changes only its own axis; the menu stays open and reflects the current alignment.
  A block parent offers horizontal controls only. **In flow** clears the main-axis auto margins;
  centering or pushing to the end sets them explicitly. Each drop and each alignment change is a
  separate undo step. Holding the element for a moment on the outer left or right quarter of a
  sibling in a Stack still wraps both in a new Row, in the dropped order, indicated by a side rail.
  Hovering an element outlines its parent and siblings with the flow arrow. The **Align** chip
  also opens the controls without dragging; **Distribute siblings** is a separate parent action.
  Arrow keys nudge the selection by 1 px, 10 px with Shift, through its leading margins, while
  Alt+Arrow still reorders it.
- The **Ask AI** chip on the selection's top bar opens a dialog with a ready-made prompt that names
  the site, the page and the selected element and asks for a small fix, checked with a screenshot.
  Edit it, then **Open in claude.ai** or **Open in ChatGPT** opens it prefilled in a new tab,
  **Open in Claude Desktop** in the desktop app, or **Copy prompt** copies it for any other app.
  Lacuno itself calls no model; the app needs the site connected through **Connect your AI**.
- Use Add element to insert a heading, paragraph, span, image, video, embed, list, section with
  starter content, or empty container, and from the **Actions** group a **Link** or a **Button**. Both are `a` elements whose
  destination starts on the current page, so they are focusable and styleable straight away; a
  button also gets local padding, radius, colour and weight. Choose an explicit destination and
  optionally reuse a style class. A **Menu** is a burger `button` with `popovertarget` and a
  `nav` popover of three links: a row on Desktop, a side panel the browser opens below it, with
  no script. With the menu's button or a link in its panel selected, the **Show open** chip on
  the selection's top bar holds the panel open for styling, until **Hide**, the selection leaves
  the menu or the breakpoint changes. Empty containers can be selected
  in Layers and populated with Inside selection. Move up/down changes the selected sibling order.
  **Wrap selection in…** puts a section, container, stack, row, grid or **Link** around the
  selection; the link wrapper keeps the wrapped content's look and is refused inside another link.
  These actions save immediately and support undo/redo with stable element IDs. Locked elements,
  component interiors and collection structure stay protected.
- Edit plain text in the inspector or rich text directly on the canvas. Content bindings remain read-only.
- **Assets** uploads PNG, JPEG, WebP and GIF images, MP4 and WebM videos, and WOFF2, WOFF, TTF and
  OTF fonts up to 10 MB; fonts are listed but not inserted. A List
  starts as three bulleted items; **List type** switches it to numbered. A Video's inspector
  chooses an uploaded clip and toggles Follow scroll, Controls, Autoplay, Loop and Muted; turning
  Autoplay on also mutes it, since browsers refuse unmuted autoplay. **Follow scroll** makes the
  pinned video of a scroll story (the Motion group's **Scroll video**) show the frame of the
  story's progress instead of playing, so the other four hide. It scrubs smoothly, backwards too,
  only when every frame is a keyframe; prepare the clip before uploading it:
  `ffmpeg -i in.mov -an -vf "scale=1280:-2,fps=24" -c:v libx264 -g 1 -crf 26 -pix_fmt yuv420p -movflags +faststart out.mp4`. An Embed's **Embed code** is published verbatim;
  the canvas shows a placeholder when the markup shows nothing there, such as scripts or iframes.
- **Link target** appears in the inspector's Content tab for any `a` element. It names the current
  destination and opens the same page-or-URL popover the text toolbar uses. Choosing a page stores a
  reference to it, so the link follows the page through a path change; a URL is stored as typed.
  Removing a destination is not offered: a link without one is not a link.
- Open the **Advanced** tab to create, assign or remove reusable classes. Expand a
  class to see the elements and pages/components using it. These changes save immediately and support
  undo/redo; pending formatting must finish first.
- Open **Design tokens** from the sidebar rail to manage the site's tokens. **Colors** works as described
  below. **Spacing**, **Size**, **Typography**, **Radius** and **Shadow** list their tokens with
  value, description and how many styles use them; a token's name is prefixed by its group
  (`space.`, `size.`, `font.`, `radius.`, `shadow.`), its value is a length (a font stack for
  typography, any shadow for shadow), and edits save as you type. A token in use cannot be deleted.
- Every style field those groups apply to (inside and outside spacing, item spacing, width, height,
  their limits, font, size, line height, corner radius and box shadow) has a token button. Picking a
  token binds the field, which then shows the token's name with its value as the tooltip; **Detach**
  in the same menu writes the token's current value instead. The canvas spacing and size handles
  snap to a spacing or size token within 4px, name it in the readout and save the reference; hold
  Ctrl or Cmd to drag freely.
- Colors: create named colors and explicit variants (for example Brand / Light).
  Existing template colors are available immediately. Pick a project color for `color`,
  `background-color`, or `border-color`, or enter a custom CSS color. Linked styles store token
  references, so editing one color updates every use. Variants are independent, editable values;
  they do not automatically derive from the parent color. Existing site modes can have separate
  values. Color edits support undo/redo, draft protection and version-conflict handling.
- The element inspector has **Style**, **Content**, and **Advanced** tabs. Style starts with the
  preset, followed by **Typography**, **Layout** (including Size), **Spacing**, **Appearance**
  (colors and Effects), and **Motion**. Text opens with Typography, other elements with Layout;
  a group opened or closed by hand stays so for the next selection. Content holds text, media,
  links, CMS bindings, collection settings, and form properties. Advanced holds shared classes
  and **Reset formatting**. Switching tabs retains drafts; save errors and retry stay visible.
  Breakpoint and state pickers share the canvas scope and save pending edits before switching.
  With nothing selected the inspector shows
  the page and its settings. **Add** in the sidebar rail opens the element palette.
  No class setup is required. A private local style is created automatically; shared styles stay
  unchanged. Empty fields show the computed canvas value as a hint and retain the existing style.
  Bare numeric sizes use pixels. Choose **Reset formatting** to clear local adjustments at the active breakpoint;
  resetting and formatting both support undo/redo. Project colors remain linked references.
  Local rules take precedence over shared rules in both canvas and published CSS. Component
  definition edits still affect all instances, as indicated in the inspector.
- Desktop, Tablet, and Mobile select the matching document breakpoint as well as the canvas width.
  Formatting writes only to that breakpoint. Wider rules remain inherited until overridden, with
  purple fields marking tablet/mobile overrides and the inspector naming the active scope. Reset clears
  only that breakpoint. Desktop base edits remain visually neutral. Switching sizes flushes pending edits before changing scope. Text, project
  colors, and preset assignments remain shared. Effects, motion, and preset updates use the same
  breakpoint scope, and all responsive edits support undo/redo.
- The canvas bar's zoom fits the canvas to the window or sets 50–150%; **Focus canvas** hides the
  layers and the inspector until pressed again, and editing words brings the inspector back.
- **Layout** offers visual Flow, Row, Stack and Grid choices. Grid layouts have column-count,
  ratio presets and per-column fraction controls; rows and stacks have an alignment pad, wrapping,
  stretch and distribution. Horizontal and vertical gaps support spacing tokens. Child items show
  Fit, Fill and Fixed width options, plus grid spans where applicable; the parent link selects the
  containing layout after pending changes save. Use the existing device switcher to edit these same
  controls at another breakpoint. **Advanced layout** preserves custom CSS templates, and
  **Reset layout at this size** clears only the container's local layout settings in the active scope.
- **Effects** provides opacity and scale percentages, rotation, and X/Y tilt with an 800px
  perspective. Box shadows use a popover with horizontal/vertical offsets, blur, spread, color,
  and inset controls. Existing custom transforms and complex shadows remain editable as CSS.
  Effects preview immediately, autosave, support undo/redo, and reset with **Reset formatting**.
  Rotation and scale use individual CSS properties, so they compose with existing transforms.
- **Motion** picks one **Animation** (fade, slides from four directions, scale, blur, and the
  scroll-only fade out, parallax, fade through and reading progress) and its **Trigger**: **On
  enter** plays it once when the element enters the viewport, with duration, delay and easing,
  which apply to state changes too; **Follow scroll** ties it to the scrollbar over a **Range**
  (entering, visible or leaving; in a story its turn, the whole story or entering). A story section
  also sets its **Length** in screens. **Preview** replays an entrance in the sandboxed canvas, or
  turns on the canvas's motion preview for scroll motion. The Animation list ends with the site's
  custom keyframes and **New keyframes…**, a small dialog with a name and one line of CSS per stop
  (`opacity: 0; translate: 0 40px` at 0%); the pencil beside the list edits the chosen keyframes,
  and Delete takes them off the selected element too, refused while anything else uses them.
  Reduced-motion preferences disable motion in both preview and published output. Published
  entrance animations use a small IntersectionObserver script; content remains visible without
  JavaScript or observer support. Motion settings autosave, support undo/reset, and travel with presets.
  The former hover shortcut (hover opacity, scale, rotation, and shadow) is gone: write those in the
  Hover state instead. Documents that used it are rewritten into real hover and focus-visible
  declarations when they are read.
- **States** are picked beside the breakpoint in the inspector's heading: None, Hover, Focus,
  Focus visible, Active, Visited, First child, Last child, Odd and Even. Every style control then
  reads and writes that state's declarations for the selected element, purple fields marking the
  ones this state owns. The canvas forces the picked state on the selected element so you can see
  it without hovering; switching state discards pending edits, as switching breakpoint does.
  Published CSS carries the real pseudo-class rules and nothing about the forced preview.
- **Presets** in the Design inspector reuse typography, colors, spacing, borders, and effects across breakpoints. Create
  one from the selected element, then apply it immediately from the picker on other elements.
  Applying a preset replaces local formatting across all breakpoints; choosing **No preset** removes its link.
  Subsequent formatting stays local. **Reset to preset** clears those adjustments, while
  **Update preset** merges them into the shared preset and displays the number of affected elements.
  Other elements keep their own local overrides. Color references stay linked. Preset creation,
  application, reset, and updates support undo/redo. New presets retain responsive formatting. Updating or resetting a preset affects only the active
  breakpoint; preset assignment remains shared across sizes. Presets capture base-state formatting only.
- Text, formatting and existing project colors preview immediately and save automatically after a
  400 ms pause. No Save button is required. Writes are serialized; typing during a request remains
  responsive and queues the latest changes. Switching selection or page flushes pending edits.
  Incomplete/invalid values are kept in the controls until corrected, and failed writes offer Retry.
  Conflicts preserve the local draft and require reloading the latest version. Only drafts that
  cannot be saved need a discard confirmation. Closing the browser warns while changes are pending.
- Undo/redo buttons reverse automatic batches, including text and styles changed together. Use
  `⌘/Ctrl Z` to undo and `⌘/Ctrl Shift Z` (or `Ctrl Y`) to redo, in the editor or canvas. Text fields
  retain native text undo. History becomes available once pending changes finish saving.
- History holds the latest 100 saves in the open editor. A new edit clears redo; reloading or leaving
  the site clears history. Undo/redo replays that save's patches, inverted, through the same API and
  rejects stale revisions rather than reverting someone else's work. Original token values and cleared styles
  are restored, not reconstructed from computed CSS.

## Rich text and links

Editor layout/control styles live in `editor-chrome.css`; `style.css` contains global primitives
and account/site-selection screens. The shared text toolbar owns `text-toolbar.css`.
`Inspector.tsx` owns selection drafts and formatting; `Editor.tsx` coordinates documents,
navigation, saving, and history. Inline style names and supported values are shared with the
compiler through the schema package, so a valid inline draft survives rendering after save.

Select a text element to format the whole text, or double-click it on the canvas and select words.
Both modes use the same text toolbar for font, size, weight, bold, italic, color, and links; while
editing words it takes the inspector's place. A scope label
shows whether changes affect selected words or the whole text (including when only a caret is placed).
Alignment and line height always affect the whole block. Presets remain visible but are disabled
during an inline editing session. Links open in a popover.
Link destinations can be a page,
an HTTP(S) URL, email (`mailto:`), telephone (`tel:`), or section anchor (`#section`). Internal links
store page IDs and resolve the current path when rendered, including after page URL changes. The
popover itself is `LinkTarget.tsx`, shared by the text toolbar and the inspector's Link target.
Bound collection text and locked elements remain protected.

Done saves the inline editing session as one document-history entry; navigating to another element
or page also saves pending text. Cancel restores the original content. While editing, use the text
toolbar or keyboard shortcuts for local undo/redo; after saving, use the editor's normal history.
The plain-text inspector remains available for unformatted text. Text with inline marks is edited
on the canvas so its formatting is preserved.

## Canvas rendering

`@lacuno/renderer` calls the compiler's pure HTML renderer and the existing CSS generator.
Canvas-only node attributes support selection; they are absent from published output. Assets use
authenticated site URLs and their original bytes, while published builds still use Astro image
optimization. Component definitions and collection lists use the same rendering logic in both paths.

The React shell hosts an iframe with `sandbox="allow-same-origin"` and no script permission. A CSP
also blocks scripts, forms, embedded frames and external resources in the canvas. Parent-side event
listeners handle selection and suppress link navigation. Site scripts cannot access the editor.

## Publishing

The header's **Publish** button saves pending edits and opens a compact publishing dialog. Publish
the saved revision, follow its queued/building/ready/failed status, inspect errors and warnings, and
open the published URL. You can close the dialog and keep editing during a build; the live site
uses the captured snapshot. Release history survives restarts. Restoring a successful release asks
for confirmation and changes only the live site, leaving your editing draft untouched.
Release labels use a separate per-site counter (v1, v2, …), independent of document revisions.
Failed publish attempts retain their version number; rollback restores the original version.

Published content is served on a separate origin. Local defaults use `<site-id>.localhost:3001`;
see [server configuration](../server/README.md#publishing) for deployment requirements.
Live collaboration and git history are not built yet.
The editing workspace currently targets desktop browsers; its mobile button previews the site.

## Connect your AI

The header's **Connect your AI** button opens a panel with the site's MCP address and one card per
app: Claude Code, claude.ai, Claude Desktop, ChatGPT, Cursor, VS Code, Codex CLI and Gemini CLI.
Cursor and VS Code install with one link, the command-line apps with one copied command, claude.ai
and Claude Desktop with one **Add to Claude** link that opens claude.ai's connector dialog with the
address filled in (connectors added there show up in Claude Desktop), and ChatGPT by pasting the
address into its connector settings; the cloud-hosted apps need a public address, so their cards
are disabled on a localhost instance, and Claude Desktop offers a local bridge snippet instead. On
Lacuno Cloud, where `/api/config` carries `mcp`, the one address for all of a user's sites, each
app's card shows one thing: for an app with a terminal a one-line prompt to paste (its agent
follows the guide at lacuno.io/install.md, installs the Lacuno plugin and signs the user in), for
ChatGPT an **Add to ChatGPT** link to the Lacuno plugin in its directory, for claude.ai and Claude
Desktop the one address; the site's own address stays to copy for any other client. Beside the button, **Open in Claude** opens a claude.ai chat asking to open the editor
on the open page, by its id and the site's, at the MCP address Claude needs; on a self-hosted instance with no
AI app connected yet it opens the panel with claude.ai chosen instead. The app then opens the
editor's consent page, "Allow Claude Code to edit Acme?", and the header shows "Claude Code
connected" once its first session opens. The panel lists every approved app with when it last acted
and Disconnect. The **History** button beside undo and redo lists the latest 50 edits, by you and
by each app ("Claude Code, via Anna" behind a gateway), with a summary such as "Changed 12 styles,
added 3 elements". Agent batches stream into the open editor and land on the canvas without a
reload: the touched elements flash, your pending edits are never overwritten, and each batch is one
step you can undo. Lacuno never calls a model itself.

## Try build

The build also writes `try.html`, `try-worker.js` and the default template's asset bytes under
`template/<hash>`. `try.html` registers `try-worker.js` as a service worker for the whole origin
and then starts the same editor on the site `try`. The worker answers the editor's API in the
browser: the site starts as the default template and is kept in IndexedDB, previews and uploads
use the server's own helpers, and publishing and Connect your AI show a **Sign up** link to
`/signup` instead. Lacuno Cloud serves these files on its try host; the Community server does
not serve them.

## Verification

```sh
pnpm --filter @lacuno/renderer test
pnpm --filter @lacuno/server test
pnpm --filter @lacuno/editor typecheck
pnpm --filter @lacuno/editor test
```

Renderer tests compare all fixture and default-template pages and entries with compiler markup and
CSS. Server tests cover preview/asset access control. A Playwright test covers account creation,
canvas selection, direct formatting without classes, reset formatting, text/style edits, reload persistence, stale-write protection, mobile viewport,
collection previews, sandbox isolation, insertion, button insertion with a page destination that
survives publishing and a page path change, site and page SEO settings through to the published head, sitemap, not-found page and redirects, sibling moves, class assignment, shared colors and variants, color conflicts, slow and failed autosaves, navigation flushes, undo/redo, sign-out and sign-in. Unit tests exercise undo
patches, restoration of rich text and typed CSS, history bounds and branching, and shortcuts.
