// Local helper for hosts without terminal access. No database changes.
import { token, derive, params } from '../src/database.js'
const password = token().slice(0, 30)
const salt = token()
const hash = (await derive(password, salt, 64, params)).toString('hex')
console.log('Save this staff password in a password manager. Do not share it or paste it into chat.\n\n' + password + '\n')
console.log('Set ADMIN_VERIFIER in your hosting service’s secret settings to the entire line below.\n\n' + salt + ':' + hash + '\n')
console.log('The verifier can initialise a fresh database only. It cannot replace an existing password.')
