-- hi jordy this is where you'll do testing:3 i put in one as an example and the readme has deeds on
-- NOTE: Comment out other sections to test each one independently

/*
********* BEGIN Section 1 Testing *********
TABLES: client, payment_method, ticket_sale
*/

-- +++++++ ADMIN +++++++
-- 1. insert into tables
INSERT INTO Administrator (email_address) VALUES
('mrboss@boss.com')
;
-- 2. view table
SELECT * FROM Administrator;

-- +++++++ CLIENT +++++++
-- 1. insert into tables
-- defined rewards programs 
SELECT '********* BEGIN Section 1 Testing *********';
INSERT INTO Client (email_address, name, address, movie_interests, rewards_program) VALUES
('jpine25@uic.edu', 'Jordy', '1234 Street, City', 'Animation', FALSE),
('mrfrog@email.com', 'Mr. Frog', 'Frog Street, City', 'Comedy', TRUE),
('alpha_charles@email.com', 'Charlie', 'Smiling Friends HQ', 'Comedy', TRUE)
;

-- undefined rewards programs 
INSERT INTO Client (email_address, name, address, movie_interests) VALUES
('glepiscool@email.com', 'Glep', 'Smiling Friends HQ', 'Comedy'),
('i_love_kids@email.com', 'Pim', 'Smiling Friends HQ', 'Comedy')
;
-- 2. view table
SELECT * FROM Client;

-- 3. try a query
SELECT * FROM Client WHERE address = 'Smiling Friends HQ';

-- +++++++ PAYMENT METHOD +++++++
-- 1. insert into table
-- pm for valid clients
INSERT INTO Paymentmethod (payment_id, email_address) VALUES 
(0, 'jpine25@uic.edu'),
(1, 'alpha_charles@email.com'),
(2, 'glepiscool@email.com')
;

-- pm for invalid client (every payment method must have relation to client)
INSERT INTO Paymentmethod (email_address) VALUES
('user@company.com'); -- this SHOULD trigger an error!

-- 2. view the table
SELECT * FROM Paymentmethod;

-- + DEBIT CARD +
-- 1. insert table
-- valid reference to pm
INSERT INTO Debitcard (payment_id, card_number) VALUES
(0, 'XXXX XXXX XXXX XXXX');

-- invalid reference to pm (SHOULD trigger an error, since all DebitCards are PM)
INSERT INTO Debitcard (payment_id, card_number) VALUES
(21391, 'AAAA AAAA AAAA AAAA');

-- 2. view table
SELECT * FROM Debitcard;

-- + CREDIT CARD +
-- 1. insert table
-- valid reference to pm
INSERT INTO Creditcard (payment_id, card_number, billing_address) VALUES
(1, 'YYYY YYYY YYYY YYYY', 'Smiling Friends HQ');

-- invalid reference to pm
INSERT INTO Creditcard (payment_id, card_number, billing_address) VALUES
(203, 'ABCD ABCD ABCD ABCD', 'Smiling Friends HQ');

-- invalid card_num, card_num is a duplicate
INSERT INTO Creditcard (payment_id, card_number, billing_address) VALUES
(2, 'YYYY YYYY YYYY YYYY', 'Smiling Friends HQ');

-- invalid p_id, p_id is duplicate
INSERT INTO Creditcard (payment_id, card_number, billing_address) VALUES
(2, 'ZZZZ ZZZZ ZZZZ ZZZZ', 'Smiling Friends HQ');

-- 2. view the table
SELECT * FROM Creditcard;

-- +++++++ TICKET SALE +++++++
-- 1. insert table
-- registered client
INSERT INTO Ticketsale (order_id, payment_id, num_sold) VALUES
(1, 0, 2);

-- anonymous ticket (no payment method )
INSERT INTO Ticketsale (order_id, num_sold) VALUES
(0, 3);

-- 2. view table
SELECT * FROM Ticketsale;

DELETE FROM Administrator;
DELETE FROM Client;
DELETE FROM Theater;
DELETE FROM Paymentmethod;
DELETE FROM Ticketsale;

SELECT '********* END Section 1 Testing *********';
-- ********* END Section 1 Testing *********

/*
********* BEGIN Section 2 Testing *********
TABLES: screening, theater, movie, language
*/
SELECT '********* BEGIN Section 2 Testing *********';
-- inserting into table
INSERT INTO Theater (max_seats, features) VALUES
(100, '3D'),
(80, 'Fancy sound'),
(60, 'Standard');

-- view table
SELECT * FROM Theater;

-- +++++++ MOVIE +++++++
-- 1. insert into table
INSERT INTO Movie (title, release_date, runtime, original_language, major_studio) VALUES
('Interstellar', '2014-11-07', 169, 'English', TRUE),
('Spirited Away', '2001-07-20', 125, 'Japanese', TRUE),
('The Wind Rises', '2013-07-20', 126, 'Japanese', TRUE),
('Parasite', '2019-05-30', 132, 'Korean', FALSE);

-- 2. view table
SELECT * FROM Movie;

-- 3. this sholdnt work bc its a duplicate title...
INSERT INTO Movie (title, release_date, runtime, original_language, major_studio) VALUES
('Interstellar', '2014-11-07', 169, 'English', TRUE);


-- +++++++ LANGUAGE +++++++
-- 1. insert into table
INSERT INTO Language (language_name) VALUES
('English'),
('Japanese'),
('Korean'),
('Cantonese'),
('Tibetan'),
('Arabic'),
('Spanish'),
('Persian'),
('Turkish'),
('Romanian'),
('French');

-- 2. view table
SELECT * FROM Language;

-- 3. also should fail
INSERT INTO Language (language_name) VALUES
('Japanese');


-- +++++++ SCREENING +++++++
-- 1. insert valid screenings
INSERT INTO Screening (title, theater_id, screen_id, screening_date, timeslot) VALUES
('The Wind Rises', 3, 1, '2026-04-21', '17:45:00'),
('Interstellar', 1, 1, '2026-04-20', '19:00:00'),
('Spirited Away', 2, 1, '2026-04-20', '18:30:00'),
('Parasite', 1, 2, '2026-04-21', '21:30:00');

-- 2. view table
SELECT * FROM Screening;

--here im just testing failures based on relations that need to exist together
--example: cant have the same theater diff movies at the same time and date
-- cant have a movie that doenst even exist being screened\
-- and cant have a movie playing at non existent theater


-- 3. invalid insert: same theater, same date, same timeslot should fail!!!!! pls fail pls fail pls fail
INSERT INTO Screening (title, theater_id, screen_id, screening_date, timeslot) VALUES
('Parasite', 1, 3, '2026-04-20', '19:00:00');

-- 4. bc this movie does not exist in movie table, should fail
INSERT INTO Screening (title, theater_id, screen_id, screening_date, timeslot) VALUES
('Fragment of my imagination movie', 2, 2, '2026-04-22', '20:00:00');

-- 5. invalid insert: .....theater does not exist, should fail
INSERT INTO Screening (title, theater_id, screen_id, screening_date, timeslot) VALUES
('Interstellar', 99, 1, '2026-04-22', '16:00:00');

-- +++++++ MOVIELANGUAGE +++++++
-- 1. insert valid movie-language pairs
INSERT INTO MovieLanguage (title, language_name) VALUES
('Interstellar', 'English'),
('Interstellar', 'French'),
('Spirited Away', 'Japanese'),
('Spirited Away', 'English'),
('The Wind Rises', 'Japanese'),
('The Wind Rises', 'English'),
('Parasite', 'Korean'),
('Parasite', 'English');

-- 2. view table
SELECT * FROM MovieLanguage;

-- 3. invalid insert: duplicate pair should fail
INSERT INTO MovieLanguage (title, language_name) VALUES
('Parasite', 'Korean');

-- 4. invalid insert, movie does not exist, should fail.
INSERT INTO MovieLanguage (title, language_name) VALUES
('Not A Real Movie', 'English');

-- 5. invalid insert...language does not exist, should fail
INSERT INTO MovieLanguage (title, language_name) VALUES
('Interstellar', 'German');

--some general queries 

--movies available in Japanese
SELECT * FROM MovieLanguage
WHERE language_name = 'Japanese';

-- screenings on this date
SELECT * FROM Screening
WHERE screening_date = '2026-04-20';

--show titles with theater/time info
SELECT title, theater_id, screening_date, timeslot
FROM Screening;

DELETE FROM MovieLanguage;
DELETE FROM Screening;
DELETE FROM Language;
DELETE FROM Movie;
DELETE FROM Theater;

SELECT '********* END Section 2 Testing *********';
-- ********* END Section 2 Testing *********


/*
********* BEGIN Section 3 Testing *********
TABLES: award, person
*/

-- ********* END Section 3 Testing *********

