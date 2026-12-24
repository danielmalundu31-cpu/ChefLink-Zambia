import { openStore } from '../src/database.js'
import { saveBackup } from '../src/snapshots.js'
const store = openStore()
try { console.log('Private backup created at ' + await saveBackup(store)) }
finally { store.close() }
