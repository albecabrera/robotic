/** Invented data: no real students or teachers. */
export const schoolDatabase = `
CREATE TABLE schueler (id INTEGER PRIMARY KEY, vorname TEXT, klasse TEXT, geburtsjahr INTEGER);
INSERT INTO schueler VALUES
  (1, 'Amira', '9a', 2011), (2, 'Ben', '9a', 2010), (3, 'Can', '9b', 2011), (4, 'Dilara', '10a', 2010),
  (5, 'Emil', '10a', 2009), (6, 'Fatima', '9b', 2011), (7, 'Greta', '10b', 2010), (8, 'Hugo', '9a', 2011),
  (9, 'Ida', '10b', 2009), (10, 'Jonas', '9b', 2010);
CREATE TABLE ag (id INTEGER PRIMARY KEY, name TEXT, tag TEXT, plaetze INTEGER);
INSERT INTO ag VALUES
  (1, 'Robotik', 'Montag', 12), (2, 'Theater', 'Dienstag', 20), (3, 'Schach', 'Mittwoch', 16),
  (4, 'Klettern', 'Montag', 10), (5, 'Band', 'Donnerstag', 8);
CREATE TABLE teilnahme (schueler_id INTEGER REFERENCES schueler(id), ag_id INTEGER REFERENCES ag(id));
INSERT INTO teilnahme VALUES
  (1, 1), (1, 3), (2, 1), (3, 4), (4, 2), (5, 5), (6, 1), (6, 2), (7, 3), (9, 5), (9, 2), (10, 4);
`

export const schoolTables = [
  { name: "schueler", columns: ["id", "vorname", "klasse", "geburtsjahr"] },
  { name: "ag", columns: ["id", "name", "tag", "plaetze"] },
  { name: "teilnahme", columns: ["schueler_id", "ag_id"] },
]
