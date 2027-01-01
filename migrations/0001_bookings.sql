CREATE TABLE IF NOT EXISTS bookings (id INTEGER PRIMARY KEY AUTOINCREMENT, created_at INTEGER NOT NULL, updated_at INTEGER NOT NULL, status TEXT NOT NULL DEFAULT 'New', name TEXT NOT NULL, phone TEXT NOT NULL, email TEXT NOT NULL DEFAULT '', zip TEXT NOT NULL, plan TEXT NOT NULL, pest TEXT NOT NULL DEFAULT '', founding INTEGER NOT NULL DEFAULT 0, preferred_date TEXT NOT NULL DEFAULT '', preferred_time TEXT NOT NULL DEFAULT '', comments TEXT NOT NULL DEFAULT '', notes TEXT NOT NULL DEFAULT '');
CREATE INDEX IF NOT EXISTS bookings_status ON bookings (status, id);
-- Recent attempts, used to slow down spam and password guessing
CREATE TABLE IF NOT EXISTS hits (kind TEXT NOT NULL, who TEXT NOT NULL, at INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS hits_kind ON hits (kind, at);
