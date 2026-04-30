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
CREATE TABLE IF NOT EXISTS Administrator (
    email_address TEXT PRIMARY KEY,
    password TEXT NOT NULL
);

-- ********** SECTION 1 ********** - DONE
-- SECTION 1 TODO: ensure that there is proper referencing between tables
-- TABLES: client, payment_method, ticket_sale

CREATE TABLE IF NOT EXISTS Client (
    email_address TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    address TEXT NOT NULL,
    password TEXT NOT NULL,
    movie_interests TEXT,
    rewards_program BOOLEAN DEFAULT FALSE
);

-- email address isnt unique as they can have many payment methods
CREATE TABLE IF NOT EXISTS Paymentmethod (
    payment_id SERIAL PRIMARY KEY, 
    email_address TEXT NOT NULL,
    FOREIGN KEY (email_address)
    REFERENCES Client(email_address) ON UPDATE CASCADE ON DELETE CASCADE
);

-- TODO: implement inheritance for debit & credit cards - DONE

-- linked Paymentmethod payment_id to Debitcard payment_id, if the Paymentmethod is updated/deleted, we also alter that row for any of these 2 schemas
-- card number is unique bc we alr use payment method as primary + wouldnt make sense to have duplicate entries 

CREATE TABLE IF NOT EXISTS Debitcard (
    payment_id INT PRIMARY KEY,
    card_number TEXT NOT NULL UNIQUE,
    -- reference to pm
    FOREIGN KEY (payment_id) REFERENCES Paymentmethod(payment_id) ON UPDATE CASCADE ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS Creditcard (
    payment_id INT PRIMARY KEY,
    card_number TEXT NOT NULL UNIQUE,
    billing_address TEXT NOT NULL,
    -- reference to pm
    FOREIGN KEY (payment_id) REFERENCES Paymentmethod(payment_id) ON UPDATE CASCADE ON DELETE CASCADE
);

-- SECTION 1 -> 2 TODO: refer "ticket_sale" to "screening"

-- ********** SECTION 2 **********  
-- SECTION 2 TODO: ensure that there is proper referencing between tables DONE
-- TABLES: screening, theater, movie, language

-- TODO: implement the weak entity "screening"

CREATE TABLE IF NOT EXISTS Theater (
    theater_id SERIAL PRIMARY KEY,
    max_seats INT NOT NULL,
    features TEXT
);

--  weak entity:< so it cant be a stand alone but in order to have meaning, it is tied with the pk's
-- of the other tables we connect it to based on our model
-- title from movie and theater_id from theater and screen_id is the partial key
-- and then obviously any changes/deletions to movie or theater impacts this this screening


CREATE TABLE IF NOT EXISTS Movie (
    title TEXT PRIMARY KEY,
    release_date DATE NOT NULL,
    runtime INT NOT NULL,
    original_language TEXT NOT NULL,
    major_studio BOOLEAN DEFAULT FALSE
);

CREATE TABLE IF NOT EXISTS Language (
    language_name TEXT PRIMARY KEY
);

CREATE TABLE IF NOT EXISTS Screening (
    title TEXT NOT NULL,
    theater_id INT NOT NULL,
    screen_id INT NOT NULL,
    screening_date DATE NOT NULL,
    timeslot TIME NOT NULL,
    PRIMARY KEY (title, theater_id, screen_id),
    UNIQUE (theater_id, screening_date, timeslot), -- ensures a theater cannot host more than one screening at the same date/time!
    FOREIGN KEY (title) REFERENCES Movie(title) ON UPDATE CASCADE ON DELETE CASCADE,
    FOREIGN KEY (theater_id) REFERENCES Theater(theater_id) ON UPDATE CASCADE ON DELETE CASCADE
);

-- note: i had to move this from section 1 to 2 bc ticketsale is also connected to the screening schema
-- order_id uniquely identifies each ticket sale
-- payment_id shows which payment method was used (NULL = anonymous buyer)
-- email_address links to the registered client who bought (NULL = anonymous buyer)
-- price_per_ticket is locked in at time of purchase since price changes based on movie age
-- sale_timestamp records when the purchase happened
CREATE TABLE IF NOT EXISTS Ticketsale (
    order_id SERIAL PRIMARY KEY,
    payment_id INT,                         -- NULL for anonymous purchases
    email_address TEXT,                     -- NULL for anonymous purchases
    num_sold INT NOT NULL,
    price_per_ticket DECIMAL(10, 2),        -- locked in at purchase time
    sale_timestamp TIMESTAMP DEFAULT NOW(), -- auto-set when row is inserted
    title TEXT NOT NULL,
    theater_id INT NOT NULL,
    screen_id INT NOT NULL,
    FOREIGN KEY (payment_id) REFERENCES Paymentmethod(payment_id) ON UPDATE CASCADE ON DELETE SET NULL,
    FOREIGN KEY (email_address) REFERENCES Client(email_address) ON UPDATE CASCADE ON DELETE SET NULL,
    FOREIGN KEY (title, theater_id, screen_id) REFERENCES Screening(title, theater_id, screen_id) ON UPDATE CASCADE ON DELETE CASCADE
);

-- indexes to speed up common lookups
CREATE INDEX IF NOT EXISTS idx_ticketsale_email     ON Ticketsale(email_address);
CREATE INDEX IF NOT EXISTS idx_ticketsale_timestamp ON Ticketsale(sale_timestamp);


-- this is a middle table bc language available is dependent on the movie, but it can be stand alone for lookup
CREATE TABLE IF NOT EXISTS MovieLanguage (
    title TEXT NOT NULL,
    language_name TEXT NOT NULL,
    PRIMARY KEY (title, language_name),
    FOREIGN KEY (title) REFERENCES Movie(title) ON UPDATE CASCADE ON DELETE CASCADE,
    FOREIGN KEY (language_name) REFERENCES Language(language_name) ON UPDATE CASCADE ON DELETE CASCADE
);


-- SECTION 2 -> 3 TODO: refer "movie" to "person" 
-- This is a *MAJOR* TODO, since this will implement the "role" relation for person to table

-- ********** SECTION 3 **********  
-- SECTION 3 TODO: ensure that there is proper referencing between tables
-- TABLES: award, person

CREATE TABLE IF NOT EXISTS Person (
    name TEXT NOT NULL PRIMARY KEY,
    birthday DATE NOT NULL,
    biography TEXT
);

CREATE TABLE IF NOT EXISTS Award (
    award_name TEXT NOT NULL, 
    year SMALLINT,
    role TEXT NOT NULL,
    name TEXT NOT NULL,
    title TEXT NOT NULL,
    PRIMARY KEY (award_name, year, role),
    
    -- references to other tables Person & Movie
    FOREIGN KEY (name) REFERENCES Person(name) ON UPDATE CASCADE ON DELETE CASCADE,
    FOREIGN KEY (title) REFERENCES Movie(title) ON UPDATE CASCADE ON DELETE CASCADE
);

-- roles
CREATE TABLE IF NOT EXISTS Directed (
    name TEXT NOT NULL,
    title TEXT NOT NULL,
    PRIMARY KEY (name, title),

    -- references to other tables Person & Movie
    FOREIGN KEY (name) REFERENCES Person(name) ON UPDATE CASCADE ON DELETE CASCADE,
    FOREIGN KEY (title) REFERENCES Movie(title) ON UPDATE CASCADE ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS Produced (
    name TEXT NOT NULL,
    title TEXT NOT NULL,
    PRIMARY KEY (name, title),

    -- references to other tables Person & Movie
    FOREIGN KEY (name) REFERENCES Person(name) ON UPDATE CASCADE ON DELETE CASCADE,
    FOREIGN KEY (title) REFERENCES Movie(title) ON UPDATE CASCADE ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS Scripted (
    name TEXT NOT NULL,
    title TEXT NOT NULL,
    PRIMARY KEY (name, title),

    -- references to other tables Person & Movie
    FOREIGN KEY (name) REFERENCES Person(name) ON UPDATE CASCADE ON DELETE CASCADE,
    FOREIGN KEY (title) REFERENCES Movie(title) ON UPDATE CASCADE ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS StarsIn (
    name TEXT NOT NULL,
    title TEXT NOT NULL,
    character_name TEXT NOT NULL,
    PRIMARY KEY (name, title, character_name),

    -- references to other tables Person & Movie
    FOREIGN KEY (name) REFERENCES Person(name) ON UPDATE CASCADE ON DELETE CASCADE,
    FOREIGN KEY (title) REFERENCES Movie(title) ON UPDATE CASCADE ON DELETE CASCADE
);