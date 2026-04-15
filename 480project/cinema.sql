-- here is the foundation of our db, i just put a few here for now for mithil

/*
Look through and complete all of the TODOs

Each section is a way I attempted to group the tables.
Make sure that tables within sections refer to each other in accordance with the ER model

NOTE: TODOs are not exhaustive!!!
    Instead, keep referring the model and project description
    to ensure that the script is on par with the requirements!
*/

-- ********** SECTION 0 **********  
-- TABLE: administrator
CREATE TABLE IF NOT EXISTS administrator (
    emailaddress TEXT PRIMARY KEY
);

-- ********** SECTION 1 **********  
-- SECTION 1 TODO: ensure that there is proper referencing between tables
-- TABLES: client, payment_method, ticket_sale


CREATE TABLE IF NOT EXISTS client (
    emailaddress TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    address TEXT,
    movieinterests TEXT,
    rewardprogram BOOLEAN DEFAULT FALSE
);

CREATE TABLE IF NOT EXISTS payment_method (
    payment_id SERIAL NOT NULL PRIMARY KEY 
);
-- TODO: implement inheritance for debit & credit cards

CREATE TABLE IF NOT EXISTS ticket_sale (
    order_id SERIAL NOT NULL PRIMARY KEY,
    num_sold INT NOT NULL
);

-- SECTION 1-2 TODO: refer "ticket_sale" to "screening"

-- ********** SECTION 2 **********  
-- SECTION 2 TODO: ensure that there is proper referencing between tables
-- TABLES: screening, theater, movie, language

-- TODO: implement the weak entity "screening"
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

CREATE TABLE IF NOT EXISTS language (
    lang_name TEXT NOT NULL PRIMARY KEY
);

-- SECTION 1-3 TODO: refer "movie" to "person" 
-- This is a *MAJOR* TODO, since this will implement the "role" relation for person to table

-- ********** SECTION 3 **********  
-- SECTION 3 TODO: ensure that there is proper referencing between tables
-- TABLES: award, person

CREATE TABLE IF NOT EXISTS person (
    name TEXT NOT NULL PRIMARY KEY,
    birthday DATE NOT NULL,
    biography TEXT
);

CREATE TABLE IF NOT EXISTS award (
    award_name TEXT NOT NULL, 
    year SMALLINT,
    role TEXT NOT NULL,
    PRIMARY KEY (award_name, year, role)
);



