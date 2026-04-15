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
(80, 'Fancy sound');

-- view table
SELECT * FROM Theater;

SELECT '********* END Section 2 Testing *********';
-- ********* END Section 2 Testing *********

/*
********* BEGIN Section 3 Testing *********
TABLES: award, person
*/

-- ********* END Section 3 Testing *********

