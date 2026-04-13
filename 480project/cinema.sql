-- here is the foundation of our db, i just put a few here for now for mithil

CREATE TABLE IF NOT EXISTS client (
    emailaddress TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    address TEXT,
    movieinterests TEXT,
    rewardprogram BOOLEAN DEFAULT FALSE
);

CREATE TABLE IF NOT EXISTS theater (
    theaterid SERIAL PRIMARY KEY,
    maxnumberofseats INT NOT NULL,
    features TEXT
);

CREATE TABLE IF NOT EXISTS movie (
    title TEXT PRIMARY KEY,
    releasedate DATE NOT NULL,
    runtime INT NOT NULL,
    originallanguage TEXT NOT NULL,
    majorstudio BOOLEAN DEFAULT FALSE
);

CREATE TABLE IF NOT EXISTS administrator (
    emailaddress TEXT PRIMARY KEY
);

CREATE TABLE IF NOT EXISTS person (
    name TEXT PRIMARY KEY,
    birthday DATE NOT NULL,
    biography TEXT
);



