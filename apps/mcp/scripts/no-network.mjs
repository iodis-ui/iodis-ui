/**
 * Preload for the smoke test (`node --import`): any network access of the
 * process fails and is reported on stderr, so the test can prove that the
 * server works without the network.
 */
import dns from "node:dns"
import net from "node:net"

function block(what) {
  const message = `[no-network] blocked ${what}`
  process.stderr.write(`${message}\n`)
  throw new Error(message)
}

globalThis.fetch = async (input) => block(`fetch ${String(input)}`)

net.Socket.prototype.connect = function connect(options) {
  block(`socket connect ${JSON.stringify(options)}`)
}

dns.lookup = (hostname) => block(`dns lookup ${hostname}`)
dns.promises.lookup = async (hostname) => block(`dns lookup ${hostname}`)
