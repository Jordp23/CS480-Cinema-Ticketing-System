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

INSERT INTO Ticketsale (payment_id, num_sold, title, theater_id, screen_id) VALUES
((SELECT payment_id FROM Paymentmethod WHERE email_address = 'jpine25@uic.edu' LIMIT 1), 20, 'Howl''s Moving Castle', 1, 3),
((SELECT payment_id FROM Paymentmethod WHERE email_address = 'alpha_charles@email.com' LIMIT 1), 35, 'Princess Mononoke', 3, 3),
((SELECT payment_id FROM Paymentmethod WHERE email_address = 'glepiscool@email.com' LIMIT 1), 12, 'My Neighbor Totoro', 1, 4),
(NULL, 55, 'Black Panther', 3, 4),
(NULL, 40, 'Spider-Man: No Way Home', 2, 5),
((SELECT payment_id FROM Paymentmethod WHERE email_address = 'jpine25@uic.edu' LIMIT 1), 25, 'Dune: Part Two', 3, 6);