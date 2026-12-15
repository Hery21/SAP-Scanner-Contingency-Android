// Lets the Android app talk plain http to the listed private-network servers, and to nothing else (https stays the rule for every other host).
// Android has no way to say "172.16.0.0/12" here: each server is named. The hosts come from the options of this plugin in app.json.
// The legacy Java app opened http to every host (base-config); this one opens it to the backend only.
// Runs at "expo prebuild": android/ is generated, so a hand-made network_security_config.xml in it would be deleted by --clean.
const fs = require('node:fs')
const path = require('node:path')

const OCTET = '(25[0-5]|2[0-4]\\d|1\\d\\d|[1-9]?\\d)'
const IPV4 = new RegExp('^' + OCTET + '\\.' + OCTET + '\\.' + OCTET + '\\.' + OCTET + '$')

// 10.0.0.0/8, 172.16.0.0/12 and 192.168.0.0/16: the addresses that are only reachable from inside a network.
function isPrivateIpv4(host) {
  const match = IPV4.exec(host)
  if (match === null) return false
  const [a, b] = [Number(match[1]), Number(match[2])]
  return a === 10 || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168)
}

function networkSecurityXml(hosts) {
  if (!Array.isArray(hosts) || hosts.length === 0)
    throw new Error(
      'withLanCleartext: give the hosts of the backend, for example { "hosts": ["172.20.63.27"] }',
    )
  for (const host of hosts) {
    if (typeof host !== 'string' || !isPrivateIpv4(host))
      throw new Error(
        'withLanCleartext: "' +
          String(host) +
          '" is not a private IPv4 address (10.x, 172.16-31.x, 192.168.x)',
      )
  }
  return [
    '<?xml version="1.0" encoding="utf-8"?>',
    '<network-security-config>',
    '    <base-config cleartextTrafficPermitted="false" />',
    '    <domain-config cleartextTrafficPermitted="true">',
    ...hosts.map((host) => '        <domain includeSubdomains="false">' + host + '</domain>'),
    '    </domain-config>',
    '</network-security-config>',
    '',
  ].join('\n')
}

function setNetworkSecurityConfig(config) {
  const application = config.modResults.manifest.application?.[0]
  if (application === undefined)
    throw new Error('withLanCleartext: the manifest has no <application>')
  application.$['android:networkSecurityConfig'] = '@xml/network_security_config'
  return config
}

function withLanCleartext(config, options = {}) {
  const xml = networkSecurityXml(options.hosts) // fails the prebuild early when the hosts are wrong
  const { withAndroidManifest, withDangerousMod } = require('expo/config-plugins')
  config = withAndroidManifest(config, setNetworkSecurityConfig)
  return withDangerousMod(config, [
    'android',
    async (cfg) => {
      const folder = path.join(
        cfg.modRequest.platformProjectRoot,
        'app',
        'src',
        'main',
        'res',
        'xml',
      )
      fs.mkdirSync(folder, { recursive: true })
      fs.writeFileSync(path.join(folder, 'network_security_config.xml'), xml)
      return cfg
    },
  ])
}

module.exports = Object.assign(withLanCleartext, {
  withLanCleartext,
  networkSecurityXml,
  setNetworkSecurityConfig,
  isPrivateIpv4,
})
