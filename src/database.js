import { DatabaseSync, backup } from 'node:sqlite'
import { mkdirSync, chmodSync } from 'node:fs'
import { resolve, dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { randomBytes, createHash, timingSafeEqual, scrypt } from 'node:crypto'
import { promisify } from 'node:util'
import { services, statuses } from './content.js'

<<<<<<< HEAD
export const derive = promisify(scrypt)
export const params = { N: 32768, r: 8, p: 3, maxmem: 64*1024*1024 }
=======
const derive = promisify(scrypt)
const params = { N: 32768, r: 8, p: 3, maxmem: 64*1024*1024 }
>>>>>>> origin/main
export const digest = v => createHash('sha256').update(v).digest('hex')
export const token = () => randomBytes(32).toString('base64url')
export const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
export const dataDir = resolve(process.env.DATA_DIR||join(root,'data'))
export const pageSize=20
export class Problem extends Error {
  constructor(code,message){ super(message); this.code=code }
}
const check = (ok,text) => { if(!ok) throw new Problem(400,text) }
<<<<<<< HEAD
export function field(value,size,min=0){
=======
function field(value,size,min=0){
>>>>>>> origin/main
  check(typeof value==='string' && value.trim().length<=size && value.trim().length>=min && !/[\0-\x08\x0b\x0c\x0e-\x1f\x7f]/.test(value),'Please check all fields and their lengths.')
  return value.trim()
}
export function validate(data){
  check(!data.website,'Unable to accept this enquiry.')
  const draft={
    name:field(data.name,90,1),contact:field(data.contact,140,4),
    town:field(data.town??'',80),date:field(data.date??'',10),
    service:field(data.service,24,1),message:field(data.message,1200,5)
  }
  for (const key of ['name','contact','town']) check(!/[\r\n\t]/.test(draft[key]),'Remove any line breaks from your contact details.')
  check(['general','hire',...services.map(s=>s.id)].includes(draft.service),'Please select a service.')
  const c=draft.contact
  check(/^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/.test(c) || (/^\+?[\d ()-]+$/.test(c) && /^\d{7,15}$/.test(c.replace(/\D/g,''))),'Enter a phone number or a valid email address for our reply.')
  if(draft.date){
    const date = new Date(draft.date+'T00:00:00Z')
    check(/^\d{4}-\d{2}-\d{2}$/.test(draft.date) && Number.isFinite(date.getTime()) && date.toISOString().slice(0,10)===draft.date,'Please choose a valid date.')
    check(draft.date >= new Date(Date.now()+7200000).toISOString().slice(0,10),'Please choose today or a future date in Zambia.')
  }
  return draft
}
export function openStore(folder=dataDir){
  mkdirSync(folder,{recursive:true,mode:0o700})
  const file=join(folder,'cheflink.sqlite')
  const db=new DatabaseSync(file)
  if(process.platform!=='win32') chmodSync(file,0o600)
  db.exec(`
    PRAGMA busy_timeout=5000;
    PRAGMA journal_mode=WAL;
    PRAGMA secure_delete=ON;
    CREATE TABLE IF NOT EXISTS enquiries (
      ref TEXT PRIMARY KEY, idem TEXT UNIQUE NOT NULL, name TEXT NOT NULL, contact TEXT NOT NULL,
      town TEXT, date TEXT, service TEXT NOT NULL, message TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'New' CHECK(status IN ('New','In progress','Closed')),
      created TEXT NOT NULL, updated TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS by_time ON enquiries(created DESC);
    CREATE INDEX IF NOT EXISTS by_status ON enquiries(status,created DESC);
    CREATE TABLE IF NOT EXISTS administrator(id INTEGER PRIMARY KEY CHECK (id=1), salt TEXT NOT NULL, hash TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS sessions(hash TEXT PRIMARY KEY, csrf TEXT NOT NULL, expires INTEGER NOT NULL);
<<<<<<< HEAD

  `)
  const columns = 'ref,name,contact,town,date,service,message,status,created,updated'
  return {
    db,
    close:()=>db.close(),
    // Seed only an empty database, e.g. a disposable demo host with no shell.
    seedAdmin(verifier){
      if(!verifier)return
      if(!/^[a-zA-Z0-9_-]{43}:[a-f0-9]{128}$/.test(verifier))throw Error('Invalid ADMIN_VERIFIER. Generate a value locally with npm run host-admin.')
      const [salt,hash]=verifier.split(':')
      db.prepare('INSERT OR IGNORE INTO administrator VALUES (1,?,?)').run(salt,hash)
    },
=======
    PRAGMA user_version=1;
  `)
  const columns = 'ref,name,contact,town,date,service,message,status,created,updated'
  return {
    close:()=>db.close(),
>>>>>>> origin/main
    async reset(password){
      const salt=token()
      const secret=(await derive(password,salt,64,params)).toString('hex')
      db.exec('BEGIN IMMEDIATE')
      try{
        db.prepare('INSERT OR REPLACE INTO administrator VALUES (1,?,?)').run(salt,secret)
        db.exec('DELETE FROM sessions; COMMIT')
      }catch(e){ db.exec('ROLLBACK'); throw e }
    },
    async login(password){
      const user=db.prepare('SELECT * FROM administrator WHERE id=1').get()
      if(!user) throw new Problem(503,'Staff access has not been configured.')
      const attempt=await derive(field(password,256,1),user.salt,64,params)
      if(!timingSafeEqual(attempt,Buffer.from(user.hash,'hex'))) throw new Problem(401,'Incorrect password.')
      const id=token(),csrf=token()
      db.prepare('DELETE FROM sessions WHERE expires<=?').run(Date.now())
      // A concurrent credential reset must invalidate a sign-in already in progress.
      const result=db.prepare('INSERT INTO sessions SELECT ?,?,? FROM administrator WHERE hash=?').run(digest(id),csrf,Date.now()+8*3600000,user.hash)
      if(!result.changes) throw new Problem(401,'Sign in again.')
      return {id,csrf}
    },
    session:id=>db.prepare('SELECT csrf FROM sessions WHERE hash=? AND expires>?').get(digest(id),Date.now()),
    logout:id=>db.prepare('DELETE FROM sessions WHERE hash=?').run(digest(id)),
    create(data,key){
      const v=validate(data)
      check(typeof key==='string' && /^[a-f\d-]{32,48}$/i.test(key),'Please reload and try again.')
      const now=new Date().toISOString()
      const ref='CL-'+randomBytes(5).toString('hex').toUpperCase()
      const idem=digest(key+JSON.stringify(v))
      db.prepare(`INSERT INTO enquiries (ref,idem,name,contact,town,date,service,message,created,updated)
        VALUES (?,?,?,?,?,?,?,?,?,?) ON CONFLICT(idem) DO NOTHING`)
        .run(ref,idem,v.name,v.contact,v.town,v.date,v.service,v.message,now,now)
      return db.prepare('SELECT ref FROM enquiries WHERE idem=?').get(idem)
    },
    list(query){
      const status=field(query.get('status')||'',20)
      check(!status||statuses.includes(status),'Unknown status.')
      const q=field(query.get('search')||'',100)
      const page=Math.max(1,Math.min(1000000,Number.parseInt(query.get('page'),10)||1))
      const args=[status,status,q]
      const match=`FROM enquiries WHERE (?='' OR status=?) AND instr(lower(name||' '||contact||' '||ref),lower(?))>0`
      const {total}=db.prepare('SELECT count(*) total '+match).get(...args)
      const counts=db.prepare('SELECT status,count(*) total FROM enquiries GROUP BY status').all()
      const rows=db.prepare(`SELECT ${columns} ${match} ORDER BY created DESC, ref DESC LIMIT ? OFFSET ?`)
        .all(...args,pageSize,(page-1)*pageSize)
      return {counts,rows,page,total,pageSize}
    },
    change(ref,status){
      check(statuses.includes(status),'Unknown status.')
      const result=db.prepare('UPDATE enquiries SET status=?,updated=? WHERE ref=?').run(status,new Date().toISOString(),ref)
      if(!result.changes)throw new Problem(404,'Enquiry no longer exists.')
    },
    remove(ref){
      if(!db.prepare('DELETE FROM enquiries WHERE ref=?').run(ref).changes)throw new Problem(404,'Enquiry no longer exists.')
    },
    *csv(){
      // Quote every cell and neutralise spreadsheet formula prefixes in user input.
      const cell=v=>'"'+String(v??'').replace(/^[\s\uFEFF]*[=+\-@]/,s=>"'"+s).replaceAll('"','""')+'"'
      yield '\ufeff'+columns+'\r\n'
      for(const row of db.prepare(`SELECT ${columns} FROM enquiries ORDER BY created DESC`).iterate()){
        yield Object.values(row).map(cell).join(',')+'\r\n'
      }
    },
    snapshot:dest=>backup(db,dest)
  }
}
