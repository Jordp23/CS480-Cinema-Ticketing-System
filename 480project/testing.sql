-- hi jordy this is where you'll do testing:3 i put in one as an example and the readme has deeds on

-- INSERT INTO theater (maxnumberofseats, features) VALUES
-- (100, '3D'),
-- (80, 'Fancy sound');

-- people
INSERT INTO person VALUES ('Christopher Nolan', '1970-07-30', 'British-American director');
INSERT INTO person VALUES ('Leonardo DiCaprio', '1974-11-11', 'American actor');

-- movies
INSERT INTO movie VALUES ('Inception', '2010-07-16', 148, 'English', 'Warner Bros');

-- languages
INSERT INTO language VALUES ('English');
INSERT INTO language VALUES ('French');

-- linking movie to language
INSERT INTO available_in VALUES ('Inception', 'English');
INSERT INTO available_in VALUES ('Inception', 'French');

-- person's roles
INSERT INTO directed VALUES ('Christopher Nolan', 'Inception');
INSERT INTO stars_in VALUES ('Leonardo DiCaprio', 'Inception', 'Dom Cobb');

-- award
INSERT INTO award VALUES ('Academy Award', 2011, 'Director', 'Christopher Nolan');

-- theater
INSERT INTO theater VALUES (DEFAULT, 200, 'IMAX', TRUE, TRUE);

-- screening (since a weak entity needs theaterID from above, so it is 1)
INSERT INTO screening VALUES (DEFAULT, 1);

-- screening schedule
INSERT INTO screening_schedule VALUES (1, 1, '2026-04-20', '19:00');

-- scheduling (linking movie with screening)
INSERT INTO scheduled VALUES ('Inception', 1, 1);

-- client
INSERT INTO client VALUES ('mithil@email.com', 'Mithil', '123 Main St', 'Sci-Fi', TRUE);

-- inserting payment method + subtype
INSERT INTO payment_method VALUES (DEFAULT);
INSERT INTO credit_card VALUES (1, '4111111111111111', '123 Main St');

-- ticket sale
INSERT INTO ticket_sale VALUES (DEFAULT, 2, 'mithil@email.com', 1, 1, 1);

