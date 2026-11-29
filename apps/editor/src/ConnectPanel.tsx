import { useCallback, useEffect, useState } from 'react'
import { type Role, SignUpLink } from './App.js'
import { api, type Config, message, useConfig } from './api.js'
import { ConnectIcon } from './ConnectIcon.js'
import { type ConnectApp, connectApps } from './connectApps.js'
import { Dialog, ErrorNote } from './Dialog.js'
import './publishing.css'

export type Connection = {
  id: string
  app: string
  /** Behind a gateway, who connected the app. */
  by?: string
  /** The person asking connected it. */
  mine: boolean
  approvedAt: number
  lastActiveAt: number | null
  /** An MCP session is open. */
  active: boolean
}

const action = {
  link: 'Open link',
  command: 'Copy command',
  paste: 'Copy URL',
}
const time = (at: number) => new Date(at).toLocaleString()
/** The one line to paste into an AI app with a terminal: its agent installs the plugin or MCP server for its host and signs the person in. */
const guidePrompt = 'Set up Lacuno by following the guide at https://lacuno.io/install.md'

/** The site's own MCP address, v2's: /mcp/<site> serves v1 to the apps connected before. */
export const siteMcpUrl = (config: Config, siteId: string) =>
  `${config.origin || window.location.origin}/v2/mcp/${siteId}`

/** The site's AI connections, undefined until first read, polled every 10s, or every 2s while the panel is open. */
export function useConnections(siteId: string, open: boolean) {
  const [connections, setConnections] = useState<Connection[]>()
  const refresh = useCallback(
    () => api<Connection[]>(`/api/sites/${siteId}/connections`).then(setConnections),
    [siteId],
  )
  useEffect(() => {
    const poll = () => void refresh().catch(() => {})
    poll()
    const timer = setInterval(poll, open ? 2000 : 10000)
    return () => clearInterval(timer)
  }, [refresh, open])
  return { connections, refresh }
}

/** The header button's label: the active app, else the idle one, else the call to connect. */
export function connectionLabel(connections: Connection[]) {
  const connection = connections.find((item) => item.active) ?? connections[0]
  if (!connection) return { state: 'none', label: 'Connect your AI' }
  return connection.active
    ? { state: 'active', label: `${connection.app} connected` }
    : { state: 'idle', label: `${connection.app} idle` }
}

export function ConnectPanel({
  siteId,
  app,
  role,
  connections,
  refresh,
  close,
}: {
  siteId: string
  /** The app chosen on opening, by id. */
  app: string | undefined
  /** Everyone disconnects their own AI apps; the owner disconnects anyone's. */
  role: Role
  connections: Connection[]
  refresh: () => Promise<void>
  close: () => void
}) {
  const { config, error: configError } = useConfig()
  const [chosen, setChosen] = useState(() => connectApps.find((item) => item.id === app))
  // The app the designer started registering, and the connections that existed then.
  const [waiting, setWaiting] = useState<{ app: string; known: string[] }>()
  const [status, setStatus] = useState('')
  const [confirm, setConfirm] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const url = config ? siteMcpUrl(config, siteId) : ''
  const copy = async (text: string, done: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setStatus(done)
    } catch {
      setStatus('Could not copy. Select the text and copy it yourself.')
    }
  }
  /** Waits for the app's connection, after copying what it needs unless it opens a link. */
  const start = (app: ConnectApp, text?: string) => {
    setWaiting({ app: app.name, known: connections.map((item) => item.id) })
    if (text) void copy(text, `Copied for ${app.name}.`)
  }
  const arrived = waiting && connections.some((item) => !waiting.known.includes(item.id))
  const disconnect = async (id: string) => {
    setBusy(true)
    setError('')
    try {
      const response = await fetch(`/api/sites/${siteId}/connections/${id}`, {
        method: 'DELETE',
        credentials: 'same-origin',
        // The API's CSRF check wants JSON on every write.
        headers: { 'Content-Type': 'application/json' },
      })
      // 404: the connection is already gone, which is what the designer wanted.
      if (!response.ok && response.status !== 404) throw new Error('Could not disconnect')
      setConfirm('')
      await refresh()
    } catch (error) {
      setError(message(error, 'Could not disconnect'))
    } finally {
      setBusy(false)
    }
  }
  return (
    <Dialog
      title="Connect your AI"
      description="Let an AI app edit this site through its MCP address. You approve each app once."
      className="publish-dialog connect-dialog"
      closeName="Close connect your AI"
      close={close}
    >
      {!config && !configError && <p role="status">Loading…</p>}
      {config?.try && (
        <p className="note">
          Sign up to connect your AI. <SignUpLink />
        </p>
      )}
      {config && !config.try && (
        <>
          <p role="status" className="connect-status">
            {waiting && !arrived
              ? `Waiting for ${waiting.app}… Approve access when the app asks.`
              : status}
          </p>
          <div className="connect-picker">
            {connectApps.map((app) => (
              <button
                type="button"
                className="connect-app"
                key={app.id}
                aria-pressed={app === chosen}
                onClick={() => setChosen(app === chosen ? undefined : app)}
              >
                <ConnectIcon name={app.icon} />
                {app.name}
              </button>
            ))}
          </div>
          {chosen ? (
            <ConnectSteps
              app={chosen}
              url={config.mcp ?? url}
              local={config.local}
              one={config.mcp ? { home: config.home } : undefined}
              start={start}
            />
          ) : (
            <p className="hint connect-other">
              Pick your app above. Any other MCP client takes the site's address
              {config.mcp ? (
                '.'
              ) : (
                <>
                  : <code>{url}</code>
                </>
              )}
              <button
                type="button"
                className="connect-copy"
                onClick={() => void copy(url, 'MCP URL copied.')}
              >
                Copy MCP URL
              </button>
            </p>
          )}
        </>
      )}
      <h3 className="connect-heading">Connections</h3>
      {!connections.length && <p className="hint">No AI app is connected to this site yet.</p>}
      <ol className="release-list">
        {connections.map((item) => (
          <li key={item.id}>
            <div className="release-title">
              <strong>{item.app}</strong>
              <span className="release-status" data-status={item.active ? 'active' : 'idle'}>
                {item.active ? 'Active' : 'Idle'}
              </span>
            </div>
            <p className="hint">
              Approved {time(item.approvedAt)}
              {item.by && ` by ${item.by}`} · Last active{' '}
              {item.lastActiveAt ? time(item.lastActiveAt) : 'never'}
            </p>
            {confirm === item.id ? (
              <div className="rollback-confirm">
                <p>Disconnect {item.app}? It loses access to this site.</p>
                <button type="button" disabled={busy} onClick={() => void disconnect(item.id)}>
                  Confirm disconnect
                </button>
                <button type="button" onClick={() => setConfirm('')}>
                  Cancel
                </button>
              </div>
            ) : (
              (role === 'owner' || item.mine) && (
                <button type="button" onClick={() => setConfirm(item.id)}>
                  Disconnect {item.app}
                </button>
              )
            )}
          </li>
        ))}
      </ol>
      <ErrorNote message={error || configError} />
    </Dialog>
  )
}

/** One app's instructions: what to do, the thing to copy or open, and what to try if it fails. */
function ConnectSteps({
  app,
  url,
  local,
  one,
  start,
}: {
  app: ConnectApp
  url: string
  local: boolean
  /** A gateway's one address for all sites, managed at `home`; apps with a terminal take the guide instead. */
  one?: { home: string | undefined } | undefined
  start: (app: ConnectApp, text?: string) => void
}) {
  const disabled = app.needsPublicAddress && local
  // The bridge reaches a local instance from the designer's machine; a public address needs none.
  const bridge = local ? app.bridge : undefined
  const label = app.action ?? action[app.registration]
  const managed = one && (
    <p className="hint">
      One connection for all your sites, managed in your <a href={one.home}>account settings</a>.
    </p>
  )
  // The apps that reach a local instance run on the designer's machine, with a terminal for the guide.
  if (one && !app.needsPublicAddress)
    return (
      <div className="connect-card">
        <p>Paste this into {app.name}: it installs the Lacuno plugin and signs you in.</p>
        <code>{guidePrompt}</code>
        <button type="button" onClick={() => start(app, guidePrompt)}>
          Copy prompt
        </button>
        {managed}
      </div>
    )
  // The app's directory installs the plugin, which holds the one address, in the app itself.
  if (one && app.listing)
    return (
      <div className="connect-card">
        <p>Open Lacuno in {app.name}'s plugin directory, install it and sign in.</p>
        <a href={app.listing} target="_blank" rel="noopener" onClick={() => start(app)}>
          Add to {app.name}
        </a>
        {managed}
      </div>
    )
  return (
    <div className="connect-card">
      <p>{app.how}</p>
      <code>{app.registration === 'link' ? url : app.build(url)}</code>
      {app.registration === 'link' ? (
        // A web link opens beside the editor; an app's own scheme hands off from this tab.
        <a
          href={app.build(url)}
          target={app.build(url).startsWith('https:') ? '_blank' : undefined}
          rel="noopener"
          aria-disabled={disabled || undefined}
          onClick={(event) => (disabled ? event.preventDefault() : start(app))}
        >
          {label}
        </a>
      ) : (
        <button type="button" disabled={disabled} onClick={() => start(app, app.build(url))}>
          {label}
        </button>
      )}
      {disabled && <p className="hint">Needs a public address. Works on Lacuno Cloud.</p>}
      <p className="hint">{app.fallback}</p>
      {managed}
      {bridge && (
        <>
          <p className="hint">{bridge.how}</p>
          <pre>{bridge.build(url)}</pre>
          <button type="button" onClick={() => start(app, bridge.build(url))}>
            Copy bridge snippet
          </button>
        </>
      )}
    </div>
  )
}
