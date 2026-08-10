/* Deployment release check for self-hosted third-party libraries.
   Reads vendor/versions.json, asks each registry for the current release and
   reports drift. Nothing is downloaded or changed — this only produces a log
   line for the deployment protocol.

   Run in Node during deploy:  node vendor/check-versions.js
   Exit code 0 always (informational); use --strict to fail the build on drift. */

const fs = require('fs');
const path = require('path');

const strict = process.argv.includes('--strict');
const file = path.join(__dirname, 'versions.json');
const manifest = JSON.parse(fs.readFileSync(file, 'utf8'));

(async () => {
  const rows = [];
  for (const lib of manifest.libraries) {
    let latest = null, error = null;
    if (!lib.registry) {
      rows.push({ name: lib.name, pinned: lib.version || '(not recorded)', latest: 'n/a', status: 'no registry — check by hand (fetched ' + (lib.fetched || 'no date') + ')' });
      continue;
    }
    try {
      const res = await fetch(lib.registry);
      if (!res.ok) throw new Error('HTTP ' + res.status);
      latest = (await res.json()).version;
    } catch (e) {
      error = e.message;
    }
    rows.push({
      name: lib.name,
      pinned: lib.version || '(not recorded)',
      latest: latest || '—',
      status: error ? 'CHECK FAILED (' + error + ')'
        : !lib.version ? 'VERSION NOT RECORDED — latest is ' + latest
        : latest === lib.version ? 'up to date'
        : 'UPDATE AVAILABLE'
    });
  }

  const drift = rows.filter(r => r.status === 'UPDATE AVAILABLE' || /NOT RECORDED/.test(r.status));
  console.log('\nSelf-hosted library versions (' + new Date().toISOString() + ')');
  for (const r of rows) {
    console.log('  ' + r.name.padEnd(40) + String(r.pinned).padEnd(14) + '→ ' + String(r.latest).padEnd(14) + r.status);
  }
  if (drift.length) {
    console.log('\n  ' + drift.length + ' library update(s) available. Review the changelog, then re-download');
    console.log('  the file into vendor/ and bump the version in vendor/versions.json.\n');
  } else {
    console.log('  All pinned libraries are current.\n');
  }
  if (strict && drift.length) process.exit(1);
})();
