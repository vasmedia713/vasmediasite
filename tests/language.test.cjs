const test = require('node:test')
const assert = require('node:assert/strict')
const vm = require('node:vm')
const script = require('node:fs').readFileSync(require.resolve('../language.js'), 'utf8')

function destination(languages, path = '/', preference = null) {
  let target = null
  vm.runInNewContext(script, {
    URL, document: {addEventListener() {}, referrer: ''},
    location: {protocol:'https:', href:'https://example.test' + path, replace(url){ target = url }},
    performance: { getEntriesByType: () => [] },
    navigator: { languages, language:'en-GB' },
    localStorage: { getItem: () => preference }
  })
  return target
}

test('language priority includes English and skips unsupported regional tags', () => {
  assert.equal(destination(['fr-CA','vi-VN','es']), 'https://example.test/vi/')
  assert.equal(destination(['ES-419','vi']), 'https://example.test/es/')
  assert.equal(destination(['en-GB','es']), null)
  assert.equal(destination(['de']), null)
  assert.equal(destination([]), null)
})
test('deep links retain parameters and sections', () => {
  assert.equal(destination(['es-MX'],'/contact?service=networks#cost'),'https://example.test/es/contact?service=networks#cost')
  assert.equal(destination(['vi'],'/index.html#work'), 'https://example.test/vi/#work')
})
test('explicit language URLs and saved choices take priority', () => {
  assert.equal(destination(['es'],'/vi/work','es'),null)
  assert.equal(destination(['vi'],'/es/'),null)
  assert.equal(destination(['vi'],'/','en'),null)
  assert.equal(destination(['en'],'/','es'),'https://example.test/es/')
  assert.equal(destination(['vi'],'/?lang=en'),null)
  assert.equal(destination(['en'],'/','invalid'),null)
})
