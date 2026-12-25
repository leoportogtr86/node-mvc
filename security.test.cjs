const test = require('node:test');
const assert = require('node:assert/strict');
const app = require('./index');
const { spawnSync } = require('node:child_process');

test('root route and body-size protection on isolated loopback', async (t) => {
  const server = app.listen(0, '127.0.0.1');
  await new Promise(resolve => server.once('listening', resolve));
  t.after(() => server.close());
  const url = 'http://127.0.0.1:' + server.address().port;
  assert.match(await (await fetch(url)).text(), /APP EXPRESS/);
  const res = await fetch(url, { method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify({data:'x'.repeat(70000)}) });
  assert.equal(res.status, 413);
  assert.deepEqual(await res.json(), {error: "Corpo muito grande"});
});

test('connection configuration fails closed and accepts only env settings',()=> {
  const env = {...process.env};
  delete env.DB_USER; delete env.DB_PASSWORD; delete env.DB_NAME;
  const denied = spawnSync(process.execPath, ['-e', "require('./database/connection')"], {env});
  assert.notEqual(denied.status, 0);
  const allowed = spawnSync(process.execPath, ['-e', "const db=require('./database/connection'); if(db.client.config.connection.user !== 'fixture') process.exit(1); db.destroy();"], {
    env: {...env, DB_USER:'fixture', DB_PASSWORD:'fixture-only', DB_NAME:'fixture'}
  });
  assert.equal(allowed.status, 0);
});
