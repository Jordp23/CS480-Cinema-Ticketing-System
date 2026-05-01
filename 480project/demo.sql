-- this is for front end testing
-- clean final demo data so the frontend has stuff to show...testing.sql got too big lmao

-- docker compose down -v
-- docker compose up -d
-- docker exec -i cinema_db psql -U postgres -d cinema < cinema.sql                                  
-- docker exec -i cinema_db psql -U postgres -d cinema < demo.sql
-- docker exec -it cinema_db psql -U postgres -d cinema 
--then u run ur queries here

-- admins
INSERT INTO Administrator (email_address, password) VALUES
('mrboss@smilingfriends.com', 'boss123'),
('princessbubblegum@adventuretime.com', 'candy123'),
('finn@adventuretime.com', 'finn123'),
('jake@adventuretime.com', 'jake123'),
('gumball@elmorejuniorhigh.com', 'gumball123'),
('darwin@elmorejuniorhigh.com', 'darwin123');

--clients
INSERT INTO Client (email_address, name, address, password, movie_interests, rewards_program) VALUES
('jpine25@uic.edu', 'Jordy', '1234 Street, City', 'jordy123', 'Animation', FALSE),
('alpha_charles@email.com', 'Charlie', 'Smiling Friends HQ', 'charlie123', 'Comedy', TRUE),
('glepiscool@email.com', 'Glep', 'Smiling Friends HQ', 'glep123', 'Comedy', FALSE),
('saja2141@gmail.com', 'Saja', 'Chicago, IL', 'saja123', 'Ghibli, Marvel, dreamy movies', TRUE);

-- payment methods
INSERT INTO Paymentmethod (email_address) VALUES
('jpine25@uic.edu'),
('alpha_charles@email.com'),
('glepiscool@email.com'),
('saja2141@gmail.com'),
('saja2141@gmail.com');

INSERT INTO Debitcard (payment_id, card_number) VALUES
((SELECT payment_id FROM Paymentmethod WHERE email_address = 'jpine25@uic.edu' LIMIT 1), '1111222233334444'),
((SELECT payment_id FROM Paymentmethod WHERE email_address = 'glepiscool@email.com' LIMIT 1), '9999000011112222'),
((SELECT payment_id FROM Paymentmethod WHERE email_address = 'saja2141@gmail.com' ORDER BY payment_id LIMIT 1), '4985430858905845');

INSERT INTO Creditcard (payment_id, card_number, billing_address) VALUES
((SELECT payment_id FROM Paymentmethod WHERE email_address = 'alpha_charles@email.com' LIMIT 1), '5555666677778888', 'Smiling Friends HQ'),
((SELECT payment_id FROM Paymentmethod WHERE email_address = 'saja2141@gmail.com' ORDER BY payment_id DESC LIMIT 1), '3490565067095607', 'Chicago, IL');

-- more theaters, w 3D + fancy sound options
INSERT INTO Theater (max_seats, features) VALUES
(110, '3D'),
(95, 'Fancy sound'),
(140, '3D, Fancy sound'),
(70, 'Standard');

--this first bc movelang needs this
INSERT INTO Language (language_name) VALUES
('English'),
('Japanese'),
('Korean'),
('French'),
('Spanish');

-- more movies: mix of Studio Ghibli, Marvel, old + newer stuff from testing.slq
INSERT INTO Movie (title, release_date, runtime, original_language, major_studio) VALUES
('Howl''s Moving Castle', '2004-11-20', 119, 'Japanese', TRUE),
('Princess Mononoke', '1997-07-12', 133, 'Japanese', TRUE),
('My Neighbor Totoro', '1988-04-16', 86, 'Japanese', TRUE),
('Black Panther', '2018-02-16', 134, 'English', TRUE),
('Spider-Man: No Way Home', '2021-12-17', 148, 'English', TRUE),
('Guardians of the Galaxy Vol. 3', '2023-05-05', 150, 'English', TRUE),
('The Boy and the Heron', '2023-07-14', 124, 'Japanese', TRUE),
('Dune: Part Two', '2024-03-01', 166, 'English', TRUE);

--multiple screenings per movie
INSERT INTO Screening (title, theater_id, screen_id, screening_date, timeslot) VALUES
('Howl''s Moving Castle', 1, 3, '2026-05-01', '16:30:00'),
('Howl''s Moving Castle', 2, 3, '2026-05-01', '20:00:00'),
('Princess Mononoke', 3, 3, '2026-05-02', '18:15:00'),
('Princess Mononoke', 4, 3, '2026-05-02', '21:15:00'),
('My Neighbor Totoro', 1, 4, '2026-05-03', '14:00:00'),
('My Neighbor Totoro', 2, 4, '2026-05-03', '17:00:00'),
('Black Panther', 3, 4, '2026-05-04', '19:00:00'),
('Black Panther', 4, 4, '2026-05-04', '22:00:00'),
('Spider-Man: No Way Home', 1, 5, '2026-05-05', '18:30:00'),
('Spider-Man: No Way Home', 2, 5, '2026-05-05', '21:45:00'),
('Guardians of the Galaxy Vol. 3', 3, 5, '2026-05-06', '19:30:00'),
('Guardians of the Galaxy Vol. 3', 4, 5, '2026-05-06', '22:30:00'),
('The Boy and the Heron', 1, 6, '2026-05-07', '17:45:00'),
('The Boy and the Heron', 2, 6, '2026-05-07', '20:45:00'),
('Dune: Part Two', 3, 6, '2026-05-08', '18:00:00'),
('Dune: Part Two', 4, 6, '2026-05-08', '21:30:00');

--languages for extra movies
INSERT INTO MovieLanguage (title, language_name) VALUES
('Howl''s Moving Castle', 'Japanese'),
('Howl''s Moving Castle', 'English'),
('Princess Mononoke', 'Japanese'),
('Princess Mononoke', 'English'),
('My Neighbor Totoro', 'Japanese'),
('My Neighbor Totoro', 'English'),
('Black Panther', 'English'),
('Black Panther', 'French'),
('Spider-Man: No Way Home', 'English'),
('Spider-Man: No Way Home', 'Spanish'),
('Guardians of the Galaxy Vol. 3', 'English'),
('Dune: Part Two', 'English'),
('Dune: Part Two', 'French');

-- partially filled screenings for capacity testing mihil this for u
-- so available seats = theater max capacity - tickets already sold
-- here for example, For howl's Moving Castle in theater 1, screen 3: 20 tickets have already been sold.
-- thats 110 - 20 = 90 seats left

-- inserting into ticketsales, but because they're being inserted directly, ticketsale() isn't called
-- therefore, these values are precalculated for demo purposes
INSERT INTO Ticketsale (payment_id, num_sold, title, theater_id, screen_id, price_per_ticket) VALUES
((SELECT payment_id FROM Paymentmethod WHERE email_address = 'jpine25@uic.edu' LIMIT 1), 3, 'Howl''s Moving Castle', 1, 3, 13.80),
((SELECT payment_id FROM Paymentmethod WHERE email_address = 'alpha_charles@email.com' LIMIT 1), 1, 'Princess Mononoke', 3, 3, 15.60),
((SELECT payment_id FROM Paymentmethod WHERE email_address = 'glepiscool@email.com' LIMIT 1), 2, 'My Neighbor Totoro', 1, 4, 13.80),
(NULL, 5, 'Black Panther', 3, 4, 15.60),
(NULL, 4, 'Spider-Man: No Way Home', 2, 5, 12.60),
((SELECT payment_id FROM Paymentmethod WHERE email_address = 'jpine25@uic.edu' LIMIT 1), 3, 'Dune: Part Two', 3, 6, 15.60);

-- i thought this would improve the view of the demo
-- ~~~ PERSONS ~~~~~~~~~~~~~~~~~~~~~~~~~~~
INSERT INTO Person (name, birthday, biography) VALUES
-- Ghibli directors/staff
('Hayao Miyazaki',    '1941-01-05', 'Japanese animator and director, co-founder of Studio Ghibli. Known for Spirited Away, Howl''s Moving Castle, and Princess Mononoke.'),
('Isao Takahata',     '1935-10-29', 'Japanese director and co-founder of Studio Ghibli. Directed My Neighbor Totoro as producer alongside Miyazaki.'),
('Joe Hisaishi',      '1950-12-06', 'Japanese composer who has scored nearly all of Miyazaki''s films.'),
-- Black Panther
('Ryan Coogler',      '1986-05-23', 'American director known for Fruitvale Station, Creed, and Black Panther.'),
('Chadwick Boseman',  '1976-11-29', 'American actor who played T''Challa / Black Panther. Passed away in 2020.'),
('Lupita Nyongo',     '1983-03-01', 'Kenyan-Mexican actress known for 12 Years a Slave and Black Panther.'),
('Michael B. Jordan', '1987-02-09', 'American actor and director known for Creed and Black Panther.'),
('Joe Robert Cole',   '1975-08-28', 'American screenwriter who co-wrote Black Panther with Ryan Coogler.'),
('Kevin Feige',       '1973-06-02', 'American producer and president of Marvel Studios.'),
-- Spider-Man
('Jon Watts',         '1981-06-28', 'American director of the Spider-Man MCU trilogy.'),
('Tom Holland',       '1996-06-01', 'British actor who plays Peter Parker / Spider-Man in the MCU.'),
('Benedict Cumberbatch', '1976-07-19', 'British actor known for Sherlock and Doctor Strange.'),
('Chris McKenna',     '1972-01-01', 'American screenwriter who co-wrote Spider-Man: No Way Home.'),
-- Guardians
('James Gunn',        '1966-08-05', 'American director and writer of the Guardians of the Galaxy trilogy.'),
('Chris Pratt',       '1979-06-21', 'American actor who plays Peter Quill / Star-Lord in the MCU.'),
('Zoe Saldana',       '1978-06-19', 'American actress who plays Gamora in the Guardians films.'),
('Pom Klementieff',   '1986-05-03', 'French actress who plays Mantis in the Guardians films.'),
-- The Boy and the Heron
('Masaki Suda',       '1994-07-29', 'Japanese actor who voiced Mahito in The Boy and the Heron.'),
-- Dune Part Two
('Denis Villeneuve',  '1967-10-03', 'Canadian director known for Arrival, Blade Runner 2049, and Dune.'),
('Timothee Chalamet', '2000-01-01', 'American-French actor who plays Paul Atreides in Dune.'),
-- Zendaya (queen starring in two movies)
('Zendaya',           '1996-09-01', 'American actress who plays Chani in Dune: Part Two and plays MJ in the Spider-Man MCU films.');

-- ~~ DIRECTORS ~~~~~~~~~~~~~~~~~~~~~~~~~~~
INSERT INTO Directed (name, title) VALUES
('Hayao Miyazaki', 'Howl''s Moving Castle'),
('Hayao Miyazaki', 'Princess Mononoke'),
('Hayao Miyazaki', 'My Neighbor Totoro'),
('Hayao Miyazaki', 'The Boy and the Heron'),
('Ryan Coogler',   'Black Panther'),
('Jon Watts',      'Spider-Man: No Way Home'),
('James Gunn',     'Guardians of the Galaxy Vol. 3'),
('Denis Villeneuve', 'Dune: Part Two');

-- ~~ WRITERS ~~~~~~~~~~~~~~~~~~~~~~~~~~~
INSERT INTO Scripted (name, title) VALUES
('Hayao Miyazaki', 'Howl''s Moving Castle'),
('Hayao Miyazaki', 'Princess Mononoke'),
('Hayao Miyazaki', 'My Neighbor Totoro'),
('Hayao Miyazaki', 'The Boy and the Heron'),
('Ryan Coogler',   'Black Panther'),
('Joe Robert Cole','Black Panther'),
('Chris McKenna',  'Spider-Man: No Way Home'),
('James Gunn',     'Guardians of the Galaxy Vol. 3'),
('Denis Villeneuve', 'Dune: Part Two');

-- ~~ PRODUCERS ~~~~~~~~~~~~~~~~~~~~~~~~~~~
INSERT INTO Produced (name, title) VALUES
('Isao Takahata',  'My Neighbor Totoro'),
('Kevin Feige',    'Black Panther'),
('Kevin Feige',    'Spider-Man: No Way Home'),
('Kevin Feige',    'Guardians of the Galaxy Vol. 3'),
('Kevin Feige',    'Dune: Part Two');

-- ~~ ACTORS + CHARACTERS ~~~~~~~~~~~~~~~~~~~~~~~~~~~
INSERT INTO StarsIn (name, title, character_name) VALUES
('Chadwick Boseman',    'Black Panther',              'T''Challa / Black Panther'),
('Michael B. Jordan',   'Black Panther',              'Erik Killmonger'),
('Lupita Nyongo',       'Black Panther',              'Nakia'),
('Tom Holland',         'Spider-Man: No Way Home',    'Peter Parker / Spider-Man'),
('Zendaya',             'Spider-Man: No Way Home',    'MJ'),
('Benedict Cumberbatch','Spider-Man: No Way Home',    'Doctor Strange'),
('Zendaya',             'Dune: Part Two',             'Chani'),
('Timothee Chalamet',   'Dune: Part Two',             'Paul Atreides'),
('Chris Pratt',         'Guardians of the Galaxy Vol. 3', 'Peter Quill / Star-Lord'),
('Zoe Saldana',         'Guardians of the Galaxy Vol. 3', 'Gamora'),
('Pom Klementieff',     'Guardians of the Galaxy Vol. 3', 'Mantis'),
('Masaki Suda',         'The Boy and the Heron',      'Mahito Maki');

-- ── AWARDS ───────────────────────────────────────────────────────────────
INSERT INTO Award (award_name, year, role, name, title) VALUES
('Academy Award',  2003, 'director',     'Hayao Miyazaki',    'Howl''s Moving Castle'),
('Academy Award',  2019, 'costume design','Ryan Coogler',      'Black Panther'),
('MTV Movie Award',2018, 'actor',        'Chadwick Boseman',  'Black Panther'),
('Saturn Award',   2022, 'actor',        'Tom Holland',       'Spider-Man: No Way Home'),
('Academy Award',  2024, 'director',     'Hayao Miyazaki',    'The Boy and the Heron');

