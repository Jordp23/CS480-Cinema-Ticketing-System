--  cinema.sql  —  Movie Ticketing Database

-- NOTE: Tables are ordered so that every referenced table
--       is created BEFORE the table that references it.
--       Do not reorder sections without checking FK deps.


-- SECTION 0 
-- TABLE: administrator
-- Standalone table, no foreign key dependencies

CREATE TABLE IF NOT EXISTS administrator (
    emailaddress TEXT PRIMARY KEY
);


-- SECTION 1 
-- TABLES: language, person, award
-- award references person (recipient relationship, 1:M -> FK on award side)

CREATE TABLE IF NOT EXISTS language (
    lang_name TEXT NOT NULL PRIMARY KEY
);

CREATE TABLE IF NOT EXISTS person (
    name      TEXT NOT NULL PRIMARY KEY,
    birthday  DATE NOT NULL,
    biography TEXT
);

CREATE TABLE IF NOT EXISTS award (
    award_name  TEXT        NOT NULL,
    year        SMALLINT    NOT NULL,
    role        TEXT        NOT NULL,
    person_name TEXT        NOT NULL REFERENCES person(name),
    PRIMARY KEY (award_name, year, role)
);


-- SECTION 2 
-- TABLES: movie, available_in (M:N junction)
-- available_in references both movie and language

CREATE TABLE IF NOT EXISTS movie (
    title             TEXT    PRIMARY KEY,
    releasedate       DATE    NOT NULL,
    runtime           INT     NOT NULL,       -- (in mins)
    originallanguage  TEXT    NOT NULL,
    majorstudio       TEXT                    -- (studio name can be null)
);

-- Junction table: Movie AVAILABLE IN Language (M:N)
CREATE TABLE IF NOT EXISTS available_in (
    movie_title TEXT NOT NULL REFERENCES movie(title),
    lang_name   TEXT NOT NULL REFERENCES language(lang_name),
    PRIMARY KEY (movie_title, lang_name)
);


-- SECTION 3 
-- TABLES: directed, stars_in, scripted, produced
-- All are M:N junction tables between person and movie
-- stars_in has an extra relationship attribute: character

-- Person DIRECTED Movie
CREATE TABLE IF NOT EXISTS directed (
    person_name TEXT NOT NULL REFERENCES person(name),
    movie_title TEXT NOT NULL REFERENCES movie(title),
    PRIMARY KEY (person_name, movie_title)
);

-- Person STARS_IN Movie  (has relationship attribute: character)
CREATE TABLE IF NOT EXISTS stars_in (
    person_name TEXT NOT NULL REFERENCES person(name),
    movie_title TEXT NOT NULL REFERENCES movie(title),
    character   TEXT,
    PRIMARY KEY (person_name, movie_title)
);

-- Person SCRIPTED Movie
CREATE TABLE IF NOT EXISTS scripted (
    person_name TEXT NOT NULL REFERENCES person(name),
    movie_title TEXT NOT NULL REFERENCES movie(title),
    PRIMARY KEY (person_name, movie_title)
);

-- Person PRODUCED Movie
CREATE TABLE IF NOT EXISTS produced (
    person_name TEXT NOT NULL REFERENCES person(name),
    movie_title TEXT NOT NULL REFERENCES movie(title),
    PRIMARY KEY (person_name, movie_title)
);


-- SECTION 4 
-- TABLES: theater, screening (weak entity), screening_schedule
-- screening is a weak entity since it depends on theater to exist
-- screening_schedule handles the multivalued attribute ie date + timeslot(s)

CREATE TABLE IF NOT EXISTS theater (
    theaterid        SERIAL  PRIMARY KEY,
    maxnumberofseats INT     NOT NULL,
    features         TEXT,
    is_3d            BOOLEAN DEFAULT FALSE,
    fancy_sound      BOOLEAN DEFAULT FALSE
);

-- Weak entity: PK is composite (screen_id + theaterid)
CREATE TABLE IF NOT EXISTS screening (
    screen_id   SERIAL  NOT NULL,
    theaterid   INT     NOT NULL REFERENCES theater(theaterid),
    PRIMARY KEY (screen_id, theaterid)
);

-- Multi-valued attribute of screening: date + timeslot
CREATE TABLE IF NOT EXISTS screening_schedule (
    screen_id   INT     NOT NULL,
    theaterid   INT     NOT NULL,
    date        DATE    NOT NULL,
    timeslot    TIME    NOT NULL,
    PRIMARY KEY (screen_id, theaterid, date, timeslot),
    FOREIGN KEY (screen_id, theaterid) REFERENCES screening(screen_id, theaterid)
);

-- Movie SCHEDULED for Screening (links movie to screening, this is the junction table)
CREATE TABLE IF NOT EXISTS scheduled (
    movie_title TEXT NOT NULL REFERENCES movie(title),
    screen_id   INT  NOT NULL,
    theaterid   INT  NOT NULL,
    PRIMARY KEY (movie_title, screen_id, theaterid),
    FOREIGN KEY (screen_id, theaterid) REFERENCES screening(screen_id, theaterid)
);


-- SECTION 5 
-- TABLES: client, payment_method, credit_card, debit_card, ticket_sale
-- payment_method uses ISA inheritance into credit_card and debit_card
-- ticket_sale references client, payment_method and screening

CREATE TABLE IF NOT EXISTS client (
    emailaddress    TEXT    PRIMARY KEY,
    name            TEXT    NOT NULL,
    address         TEXT,
    movieinterests  TEXT,
    rewardprogram   BOOLEAN DEFAULT FALSE
);

CREATE TABLE IF NOT EXISTS payment_method (
    payment_id SERIAL NOT NULL PRIMARY KEY
);

-- ISA subtype: Credit Card
CREATE TABLE IF NOT EXISTS credit_card (
    payment_id  INT     PRIMARY KEY REFERENCES payment_method(payment_id),
    card_num    TEXT    NOT NULL,
    bill_addr   TEXT    NOT NULL
);

-- ISA subtype: Debit Card
CREATE TABLE IF NOT EXISTS debit_card (
    payment_id  INT     PRIMARY KEY REFERENCES payment_method(payment_id),
    card_num    TEXT    NOT NULL
);

-- ticket_sale references client, payment_method, and screening
-- Relationships: buyer_in/client, used_in/payment_method, to_see/screening
CREATE TABLE IF NOT EXISTS ticket_sale (
    order_id        SERIAL  NOT NULL PRIMARY KEY,
    num_sold        INT     NOT NULL,
    client_email    TEXT    NOT NULL REFERENCES client(emailaddress),
    payment_id      INT     NOT NULL REFERENCES payment_method(payment_id),
    screen_id       INT     NOT NULL,
    theaterid       INT     NOT NULL,
    FOREIGN KEY (screen_id, theaterid) REFERENCES screening(screen_id, theaterid)
);