/** How an app takes the site's MCP URL: a link it opens, a terminal command or a pasted URL. */
export type Registration = 'link' | 'command' | 'paste'

import type { ConnectIconName } from './ConnectIcon.js'

export type ConnectApp = {
  id: string
  name: string
  icon: ConnectIconName
  /** One line on what to do with the action. */
  how: string
  registration: Registration
  /** The action's label, where "Open link" says too little. */
  action?: string
  /** The link, command or URL for the site's MCP URL. */
  build: (url: string) => string
  needsPublicAddress: boolean
  /** The Lacuno plugin in the app's directory, which connects Lacuno Cloud's one address and brings the skills. */
  listing?: string
  /** A config snippet that reaches the site from the designer's machine, for local instances. */
  bridge?: { how: string; build: (url: string) => string }
  /** A short line for when the action does not work. */
  fallback: string
}

export const claudeCodeCommand = (url: string) => `claude mcp add --transport http lacuno ${url}`
export const cursorLink = (url: string) =>
  `cursor://anysphere.cursor-deeplink/mcp/install?name=lacuno&config=${btoa(JSON.stringify({ url }))}`
export const vscodeLink = (url: string) =>
  `vscode:mcp/install?${encodeURIComponent(JSON.stringify({ name: 'lacuno', type: 'http', url }))}`
/** Opens claude.ai's Add custom connector dialog with the name and address filled in; the person confirms. */
export const claudeLink = (url: string) =>
  `https://claude.ai/customize/connectors?modal=add-custom-connector&connectorName=Lacuno&connectorUrl=${encodeURIComponent(url)}`
export const claudeDesktopBridge = (url: string) =>
  JSON.stringify(
    {
      mcpServers: {
        lacuno: {
          command: 'npx',
          args: ['-y', 'mcp-remote', url, ...(url.startsWith('http:') ? ['--allow-http'] : [])],
        },
      },
    },
    null,
    2,
  )
export const codexCommand = (url: string) => `codex mcp add lacuno --url ${url}`
export const geminiCommand = (url: string) => `gemini mcp add --transport http lacuno ${url}`
const pasted = (url: string) => url

export const connectApps: ConnectApp[] = [
  {
    id: 'claude-code',
    icon: 'claude',
    name: 'Claude Code',
    how: 'Run this command in your terminal.',
    registration: 'command',
    build: claudeCodeCommand,
    needsPublicAddress: false,
    fallback: 'Connectors you add on claude.ai show up in Claude Code too.',
  },
  {
    id: 'claude-ai',
    icon: 'claude',
    name: 'claude.ai',
    how: 'Open the link, confirm the connector in claude.ai and sign in.',
    registration: 'link',
    action: 'Add to Claude',
    build: claudeLink,
    needsPublicAddress: true,
    fallback: 'On Team and Enterprise, an owner adds it in Organization settings → Connectors.',
  },
  {
    id: 'claude-desktop',
    icon: 'claude',
    name: 'Claude Desktop',
    how: 'Open the link, confirm the connector in claude.ai and sign in: connectors added there show up in Claude Desktop.',
    registration: 'link',
    action: 'Add to Claude',
    build: claudeLink,
    needsPublicAddress: true,
    bridge: {
      how: 'Or use a local bridge: add this to claude_desktop_config.json and restart the app.',
      build: claudeDesktopBridge,
    },
    fallback: 'Or in Settings → Connectors, choose Add custom connector and paste the URL.',
  },
  {
    id: 'chatgpt',
    icon: 'openai',
    name: 'ChatGPT',
    how: 'Turn on Settings → Security and login → Developer mode, then at chatgpt.com/plugins choose + and paste the URL.',
    registration: 'paste',
    build: pasted,
    needsPublicAddress: true,
    listing: 'https://chatgpt.com/plugins/plugin_asdk_app_6ac4e7bc134c819187ef24138edf47c4',
    fallback: 'Web only, on Plus, Pro, Business, Enterprise or Edu.',
  },
  {
    id: 'cursor',
    icon: 'cursor',
    name: 'Cursor',
    how: 'Open the link and confirm the install in Cursor.',
    registration: 'link',
    build: cursorLink,
    needsPublicAddress: false,
    fallback: "Nothing opens? Add the MCP URL in Cursor's MCP settings.",
  },
  {
    id: 'vscode',
    icon: 'vscode',
    name: 'VS Code',
    how: 'Open the link and confirm the install in VS Code.',
    registration: 'link',
    build: vscodeLink,
    needsPublicAddress: false,
    fallback: 'Nothing opens? Add the MCP URL under "servers" in .vscode/mcp.json.',
  },
  {
    id: 'codex',
    icon: 'openai',
    name: 'Codex CLI',
    how: 'Run this command in your terminal.',
    registration: 'command',
    build: codexCommand,
    needsPublicAddress: false,
    fallback: 'Then run "codex mcp login lacuno" to sign in.',
  },
  {
    id: 'gemini',
    icon: 'gemini',
    name: 'Gemini CLI',
    how: 'Run this command in your terminal.',
    registration: 'command',
    build: geminiCommand,
    needsPublicAddress: false,
    fallback: 'Or add the MCP URL as httpUrl under mcpServers in settings.json.',
  },
]
