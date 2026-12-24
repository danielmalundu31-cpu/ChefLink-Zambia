import { openStore, token } from '../src/database.js'
const store = openStore()
try {
  const password = token().slice(0, 26)
  await store.reset(password)
  console.log('Save this new staff password in a password manager. All previous logins have been revoked.\n\n' + password + '\n\nSign in at /admin. Running this command again replaces the password.')
} finally { store.close() }
