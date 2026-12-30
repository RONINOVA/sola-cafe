from flask import Flask, request, jsonify, session, send_from_directory, abort
from datetime import datetime,timedelta
from zoneinfo import ZoneInfo
import os,sqlite3,secrets,json
app=Flask(__name__)
app.config.update(SECRET_KEY=os.getenv('SECRET_KEY') or secrets.token_hex(),SESSION_COOKIE_HTTPONLY=True,SESSION_COOKIE_SAMESITE='Strict',SESSION_COOKIE_SECURE=os.getenv('HTTPS_ONLY')=='1',MAX_CONTENT_LENGTH=16000)
DB=os.getenv('CAFE_DB','sola.sqlite')
with sqlite3.connect(DB) as db:
 db.executescript('''CREATE TABLE IF NOT EXISTS bookings(slot TEXT PRIMARY KEY, code TEXT UNIQUE, owner TEXT, guests INTEGER, name TEXT, notes TEXT);
 CREATE TABLE IF NOT EXISTS orders(code TEXT PRIMARY KEY,owner TEXT, created TEXT, contents TEXT,total INTEGER);''')
prices=[490,320,540,550,580,390,590,560,420]
def now():return datetime.now(ZoneInfo('Europe/Berlin'))
def slots(day):
 t=now()
 try:d=datetime.strptime(day,'%Y-%m-%d').date()
 except ValueError:return []
 if not t.date()<=d<=t.date()+timedelta(days=30):return []
 return [f'{d} {h:02}:00' for h in range(9,19) if f'{d} {h:02}:00'>t.strftime('%Y-%m-%d %H:%M')]
@app.after_request
def headers(r):
 r.headers['X-Content-Type-Options']='nosniff';r.headers['X-Frame-Options']='DENY';r.headers['Referrer-Policy']='same-origin'
 if request.path.startswith('/api/'):r.headers['Cache-Control']='no-store'
 return r
@app.get('/')
def home():return app.send_static_file('index.html')
@app.get('/api/start')
def start():
 session.setdefault('owner',secrets.token_hex(24));session.setdefault('csrf',secrets.token_hex(24))
 with sqlite3.connect(DB) as db:
  history=db.execute('SELECT slot,guests,code FROM bookings WHERE owner=? ORDER BY slot',(session['owner'],)).fetchall()
  orders=db.execute('SELECT created,total,code FROM orders WHERE owner=? ORDER BY created DESC',(session['owner'],)).fetchall()
 return jsonify(csrf=session['csrf'],day=str(now().date()),end=str(now().date()+timedelta(days=30)),prices=prices,history=history,orders=orders)
@app.get('/api/slots')
def available():
 with sqlite3.connect(DB) as db:
  return jsonify([s for s in slots(request.args.get('day','')) if not db.execute('SELECT 1 FROM bookings WHERE slot=?',(s,)).fetchone()])
def text(data,key,limit,minimum=0):
 v=data.get(key,'');
 if not isinstance(v,str) or not minimum<=len(v.strip())<=limit:abort(400)
 return v.strip()
def num(v,lo,hi):
 if type(v)!=int or not lo<=v<=hi:abort(400)
 return v
@app.post('/api/<action>')
def submit(action):
 if not session.get('csrf') or request.headers.get('X-CSRF')!=session['csrf']:abort(403)
 data=request.get_json();code=secrets.token_hex(6).upper();owner=session['owner']
 if not isinstance(data,dict):abort(400)
 name=text(data,'name',60,2);notes=text(data,'notes',300)
 with sqlite3.connect(DB) as db:
  if action=='book':
   slot=text(data,'slot',16,16);guests=num(data.get('guests'),1,4)
   if slot not in slots(slot[:10]):abort(400)
   try:db.execute('INSERT INTO bookings VALUES(?,?,?,?,?,?)',(slot,code,owner,guests,name,notes))
   except sqlite3.IntegrityError:abort(409)
   return jsonify(code=code,slot=slot)
  if action!='order':abort(404)
  items=data.get('items');total=0
  if not isinstance(items,list) or not 1<=len(items)<=30:abort(400)
  for line in items:
   if not isinstance(line,list) or len(line)!=5:abort(400)
   i,size,milk,shots,qty=[num(v,lo,hi) for v,lo,hi in zip(line,[0,0,0,0,1],[len(prices)-1,1,2,2,12])]
   if i in (1,5,8) and milk:abort(400)
   total+=(prices[i]+size*90+int(milk>0)*60+shots*80)*qty
  db.execute('INSERT INTO orders VALUES(?,?,?,?,?)',(code,owner,now().strftime('%Y-%m-%d %H:%M'),json.dumps([name,notes,items]),total))
  return jsonify(code=code,total=total)
if __name__=='__main__':app.run(port=5088)
