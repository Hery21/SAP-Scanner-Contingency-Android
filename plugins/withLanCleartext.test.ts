const { networkSecurityXml, withLanCleartext, setNetworkSecurityConfig } =
  jest.requireActual('./withLanCleartext')

describe('networkSecurityXml', () => {
  it('allows plain http for the listed hosts only', () => {
    const xml = networkSecurityXml(['172.20.63.27', '10.0.0.5'])
    expect(xml).toContain('<domain includeSubdomains="false">172.20.63.27</domain>')
    expect(xml).toContain('<domain includeSubdomains="false">10.0.0.5</domain>')
    expect(xml).toContain('<domain-config cleartextTrafficPermitted="true">')
    expect(xml).toContain('<base-config cleartextTrafficPermitted="false" />')
    expect(xml).not.toMatch(/base-config cleartextTrafficPermitted="true"/)
  })

  it.each([
    [[]],
    [['hana.example.com']],
    [['172.20.63.27/8']],
    [['<x>']],
    [['999.1.1.1']],
    [['8.8.8.8']],
  ])('refuses %p, so that nothing but a private IPv4 address can be opened up', (hosts) => {
    expect(() => networkSecurityXml(hosts)).toThrow()
  })
})

describe('withLanCleartext', () => {
  it('names the config file on the application tag', () => {
    expect(typeof withLanCleartext).toBe('function')
    const application = { $: {} as Record<string, string> }
    const config = { modResults: { manifest: { application: [application] } } }
    setNetworkSecurityConfig(config)
    expect(application.$['android:networkSecurityConfig']).toBe('@xml/network_security_config')
  })
})
