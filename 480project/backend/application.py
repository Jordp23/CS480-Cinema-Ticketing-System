from flask import Flask, jsonify, request
from flask_cors import CORS
import psycopg2
from datetime import date, timedelta, datetime

OPEN_TIME  = datetime.strptime("10:00", "%H:%M").time()
CLOSE_TIME = datetime.strptime("23:59", "%H:%M").time()

app = Flask(__name__)
CORS(app)

# connects our backend flask app to the db 
# (these r the same configs from the compose file)
def getdbconnection():
    conn = psycopg2.connect(
        host="localhost",
        port="5432",
        dbname="cinema",
        user="postgres",
        password="postgres"
    )
    return conn

# ***************** UPDATED BY JORD *****************
# # cursor object to run sql commands and return all the rows from that query for movies (list of tuples)
# @app.route("/movies", methods=["GET"])
# def getmovies():
#     conn = getdbconnection()
#     cur = conn.cursor()

#     cur.execute("SELECT * FROM Movie;")
#     rows = cur.fetchall()

#     # movie names (column names)
#     colnames = [desc[0] for desc in cur.description]

#     # here we're making the rows into dicts so we prepare them for a jsonify function. react does better this way
#     results = []
#     for row in rows:
#         rowdict = {}
#         for i in range(len(colnames)):
#             rowdict[colnames[i]] = row[i]
#         results.append(rowdict)

#     cur.close()
#     conn.close()

#     return jsonify(results)
# ***************** UPDATED BY JORD *****************

# first post request! so this is for registering clients and posting their entry onto the db 
@app.route("/clients", methods=["POST"])
def createclient():
    data = request.get_json()

    email = data.get("email")
    name = data.get("name")
    address = data.get("address")
    password = data.get("password")
    interests = data.get("interests")
    rewards = data.get("rewards")

    #basic validation so we dont insert empty important fields
    if not email or not name or not address or not password:
        return jsonify({"error": "Missing required fields :<"}), 400

    conn = getdbconnection()
    cur = conn.cursor()

    try:
        cur.execute(
            """
            INSERT INTO Client (email_address, name, address, password, movie_interests, rewards_program)
            VALUES (%s, %s, %s, %s, %s, %s);
            """,
            (email, name, address, password, interests, rewards)
        )

        conn.commit()

        return jsonify({
            "message": "profile created!!! :ppppp",
            "name": name,
            "email": email
        }), 201
    #sql obvi doesnt allow dups for primary keys like email but we can prvodie feedback
    except psycopg2.errors.UniqueViolation:
        conn.rollback()
        return jsonify({"error": "An account with this email already exists."}), 409
    
    except Exception as e:
        conn.rollback()
        return jsonify({"profile...not created :dddddd": str(e)}), 400
    finally:
        cur.close()
        conn.close()


#this is for client login (checks if they exist + password matches)
@app.route("/login/client", methods=["POST"])
def loginclient():
    data = request.get_json()

    email = data.get("email")
    password = data.get("password")

    if not email or not password:
        return jsonify({"error": "Email and password are required>:(())"}), 400

    conn = getdbconnection()
    cur = conn.cursor()

    cur.execute(
        """
        SELECT name, email_address
        FROM Client
        WHERE email_address = %s AND password = %s;
        """,
        (email, password)
    )

    row = cur.fetchone()

    cur.close()
    conn.close()

    if row:
        return jsonify({
            "name": row[0],
            "email": row[1],
            "role": "client"
        })
    else:
        return jsonify({"error": "Invalid client login"}), 401


#foror looking up admin login viz email and pass
@app.route("/login/admin", methods=["POST"])
def loginadmin():
    data = request.get_json()

    email = data.get("email")
    password = data.get("password")

    if not email or not password:
        return jsonify({"error": "Email and password are required"}), 400

    conn = getdbconnection()
    cur = conn.cursor()

    cur.execute(
        """
        SELECT email_address
        FROM Administrator
        WHERE email_address = %s AND password = %s;
        """,
        (email, password)
    )

    row = cur.fetchone()

    cur.close()
    conn.close()

    if row:
        return jsonify({
            "name": "Admin",
            "email": row[0],
            "role": "admin"
        })
    else:
        return jsonify({"error": "Invalid admin login"}), 401
    
#this is to see all the payment methods BASED on the logged in client
#we just go grab it if they have apaywmwnt method BASED on their email_address
#i just ordered it by id 
@app.route("/clients/<email>/payments", methods=["GET"])
def getclientpayments(email):
    conn = getdbconnection()
    cur = conn.cursor()

    cur.execute(
        """
        SELECT 
            pm.payment_id, CASE
                WHEN c.payment_id IS NOT NULL THEN 'credit'
                WHEN d.payment_id IS NOT NULL THEN 'debit'
            END AS payment_type,
            COALESCE(c.card_number, d.card_number) AS card_number, c.billing_address
        FROM Paymentmethod pm
                LEFT JOIN Creditcard c ON pm.payment_id = c.payment_id
                LEFT JOIN Debitcard d ON pm.payment_id = d.payment_id
        WHERE pm.email_address = %s
        ORDER BY pm.payment_id;
        """,
        (email,)
    )

    rows = cur.fetchall()

    payments = []
    for row in rows:
        payments.append({
            "payment_id": row[0],
            "type": row[1],
            "card_number": row[2],
            "billing_address": row[3]
        })

    cur.close()
    conn.close()

    return jsonify(payments)


#this is for adding a credit card so for that email address, we add the paymentid, and billing, and card num
@app.route("/clients/<email>/payments/credit", methods=["POST"])
def addcreditpayment(email):
    data = request.get_json()

    card_number = data.get("card_number")
    billing_address = data.get("billing_address")

    if not card_number or not billing_address:
        return jsonify({"error": "Card number and billing address are required."}), 400

    conn = getdbconnection()
    cur = conn.cursor()

    try:
        cur.execute(
            """
            INSERT INTO Paymentmethod (email_address)
            VALUES (%s)
            RETURNING payment_id;
            """,
            (email,)
        )

        payment_id = cur.fetchone()[0]

        cur.execute(
            """
            INSERT INTO Creditcard (payment_id, card_number, billing_address)
            VALUES (%s, %s, %s);
            """,
            (payment_id, card_number, billing_address)
        )

        conn.commit()

        return jsonify({
            "message": "credit card added",
            "payment_id": payment_id
        }), 201

    except Exception as e:
        conn.rollback()
        return jsonify({"error": str(e)}), 400

    finally:
        cur.close()
        conn.close()
        
        
#same thing just adding less info for debit
@app.route("/clients/<email>/payments/debit", methods=["POST"])
def adddebitpayment(email):
    data = request.get_json()

    card_number = data.get("card_number")

    if not card_number:
        return jsonify({"error": "Card number is required."}), 400

    conn = getdbconnection()
    cur = conn.cursor()

    try:
        cur.execute(
            """
            INSERT INTO Paymentmethod (email_address)
            VALUES (%s)
            RETURNING payment_id;
            """,
            (email,)
        )

        payment_id = cur.fetchone()[0]

        cur.execute(
            """
            INSERT INTO Debitcard (payment_id, card_number)
            VALUES (%s, %s);
            """,
            (payment_id, card_number)
        )

        conn.commit()

        return jsonify({
            "message": "debit card added",
            "payment_id": payment_id
        }), 201

    except Exception as e:
        conn.rollback()
        return jsonify({"error": str(e)}), 400

    finally:
        cur.close()
        conn.close()
        
#this is to delete payment method but only if it belongs to a client which it should lol...
@app.route("/payments/<int:payment_id>", methods=["DELETE"])
def deletepayment(payment_id):
    email = request.args.get("email")

    if not email:
        return jsonify({"error": "Client email is required."}), 400

    conn = getdbconnection()
    cur = conn.cursor()

    try:
        cur.execute(
            """
            DELETE FROM Paymentmethod
            WHERE payment_id = %s AND email_address = %s
            RETURNING payment_id;
            """,
            (payment_id, email)
        )

        deleted = cur.fetchone()

        if not deleted:
            conn.rollback()
            return jsonify({"error": "Payment method not found for this client."}), 404

        conn.commit()

        return jsonify({"message": "payment method deleted"})

    except Exception as e:
        conn.rollback()
        return jsonify({"error": str(e)}), 400

    finally:
        cur.close()
        conn.close()
        

#hi one of u guys will be using this 4 ticket booking, i forgot who lol but yah i think mithil
def ticketprice(threed, sound, studio, releasedate):
    price = 15.00

    if threed == True:
        price = price + 5.00

    if sound == True:
        price = price + 3.00
    if studio == True:
        price = price + 3.00

    today = date.today()
    if releasedate <= today - timedelta(days=730):
        price = price * 0.60
    elif releasedate <= today - timedelta(days=60):
        price = price * 0.80

    return round(price, 2)


# GET /theaters: list all theaters with feature flags
@app.route("/theaters", methods=["GET"])
def gettheaters():
    conn = getdbconnection()
    cur  = conn.cursor()
 
    cur.execute("""
        SELECT
            theater_id,
            max_seats,
            features,
            features LIKE '%%3D%%'          AS is_3d,
            features LIKE '%%Fancy sound%%' AS has_sound
        FROM Theater
        ORDER BY theater_id;
    """)
 
    rows     = cur.fetchall()
    colnames = [desc[0] for desc in cur.description]
    results  = [dict(zip(colnames, row)) for row in rows]
 
    cur.close()
    conn.close()
    return jsonify(results)
 

# helper: build a screening row dict (this is shared by both the GET routes)
def _serialize_screening(row, colnames):
    d = dict(zip(colnames, row))
    d["price"]          = ticketprice(d["is_3d"], d["has_sound"],d["major_studio"], d["release_date"])
    d["screening_date"] = str(d["screening_date"])
    d["release_date"]   = str(d["release_date"])
    d["timeslot"]       = str(d["timeslot"])
    return d
 

# GET /screenings:  response contains all upcoming screenings
@app.route("/screenings", methods=["GET"])
def getscreenings():
    conn = getdbconnection()
    cur  = conn.cursor()
 
    cur.execute("""
        SELECT
            s.screen_id,
            s.title,
            s.theater_id,
            s.screening_date,
            s.timeslot,
            m.runtime,
            m.major_studio,
            m.release_date,
            m.original_language,
            t.max_seats,
            t.features,
            t.features LIKE '%%3D%%'          AS is_3d,
            t.features LIKE '%%Fancy sound%%' AS has_sound,
            COALESCE(SUM(ts.num_sold), 0)            AS tickets_sold,
            t.max_seats - COALESCE(SUM(ts.num_sold), 0) AS available_seats
        FROM   Screening s
        JOIN   Movie   m ON m.title      = s.title
        JOIN   Theater t ON t.theater_id = s.theater_id
        LEFT JOIN Ticketsale ts
               ON ts.title      = s.title
              AND ts.theater_id = s.theater_id
              AND ts.screen_id  = s.screen_id
        WHERE  s.screening_date >= CURRENT_DATE
        GROUP  BY s.screen_id, s.title, s.theater_id, s.screening_date,
                  s.timeslot, m.runtime, m.major_studio, m.release_date,
                  m.original_language, t.max_seats, t.features
        ORDER  BY s.screening_date, s.timeslot;
    """)
 
    rows     = cur.fetchall()
    colnames = [desc[0] for desc in cur.description]
    results  = [_serialize_screening(row, colnames) for row in rows]
 
    cur.close()
    conn.close()
    return jsonify(results)
 
 

# GET /screenings/search: used for filtered screenings
#   query params:
#     title       – partial movie title match
#     date        – exact date  (in the format: YYYY-MM-DD)
#     time_after  – only show screenings at or after the user given time in (HH:MM)

@app.route("/screenings/search", methods=["GET"])
def searchscreenings():
    title      = request.args.get("title", "").strip()
    s_date     = request.args.get("date", "").strip()
    time_after = request.args.get("time_after", "").strip()
 
    base_query = """
        SELECT
            s.screen_id,
            s.title,
            s.theater_id,
            s.screening_date,
            s.timeslot,
            m.runtime,
            m.major_studio,
            m.release_date,
            m.original_language,
            t.max_seats,
            t.features,
            t.features LIKE '%%3D%%'          AS is_3d,
            t.features LIKE '%%Fancy sound%%' AS has_sound,
            COALESCE(SUM(ts.num_sold), 0)            AS tickets_sold,
            t.max_seats - COALESCE(SUM(ts.num_sold), 0) AS available_seats
        FROM   Screening s
        JOIN   Movie   m ON m.title      = s.title
        JOIN   Theater t ON t.theater_id = s.theater_id
        LEFT JOIN Ticketsale ts
               ON ts.title      = s.title
              AND ts.theater_id = s.theater_id
              AND ts.screen_id  = s.screen_id
        WHERE  s.screening_date >= CURRENT_DATE
    """
 
    params = []
 
    if title:
        base_query += " AND LOWER(s.title) LIKE LOWER(%s)"
        params.append(f"%{title}%")
 
    if s_date:
        base_query += " AND s.screening_date = %s"
        params.append(s_date)
 
    if time_after:
        base_query += " AND s.timeslot >= %s"
        params.append(time_after)
 
    base_query += """
        GROUP  BY s.screen_id, s.title, s.theater_id, s.screening_date,
                  s.timeslot, m.runtime, m.major_studio, m.release_date,
                  m.original_language, t.max_seats, t.features
        ORDER  BY s.screening_date, s.timeslot;
    """
 
    conn = getdbconnection()
    cur  = conn.cursor()
    cur.execute(base_query, params)
 
    rows     = cur.fetchall()
    colnames = [desc[0] for desc in cur.description]
    results  = [_serialize_screening(row, colnames) for row in rows]
 
    cur.close()
    conn.close()
    return jsonify(results)
 

# POST /tickets: reponse carries info for buying tickets for a screening
# body: { title, theater_id, screen_id, num_tickets, payment_id?, email_address?, use_reward? }
@app.route("/tickets", methods=["POST"])
def buytickets():
    data = request.get_json()

    title       = data.get("title")
    theater_id  = data.get("theater_id")
    screen_id   = data.get("screen_id")
    num_tickets = data.get("num_tickets")
    payment_id  = data.get("payment_id")
    email_addr  = data.get("email_address")
    use_reward  = data.get("use_reward", False)

    if not all([title, theater_id, screen_id, num_tickets]):
        return jsonify({"error": "Missing required fields"}), 400

    if not isinstance(num_tickets, int) or num_tickets <= 0:
        return jsonify({"error": "num_tickets must be a positive integer"}), 400

    conn = getdbconnection()
    cur  = conn.cursor()

    try:
        cur.execute("""
            SELECT title FROM Screening
            WHERE title = %s
              AND theater_id = %s
              AND screen_id = %s
            FOR UPDATE;
        """, (title, theater_id, screen_id))

        if not cur.fetchone():
            return jsonify({"error": "Screening not found"}), 404

        cur.execute("""
            SELECT t.max_seats,
                   COALESCE(SUM(ts.num_sold), 0) AS sold
            FROM Theater t
            LEFT JOIN Ticketsale ts
                   ON ts.theater_id = t.theater_id
                  AND ts.title = %s
                  AND ts.screen_id = %s
            WHERE t.theater_id = %s
            GROUP BY t.max_seats;
        """, (title, screen_id, theater_id))

        row = cur.fetchone()
        if not row:
            return jsonify({"error": "Theater not found"}), 404

        max_seats, sold = row
        available = int(max_seats) - int(sold)

        if num_tickets > available:
            return jsonify({
                "error": f"Only {available} seat(s) left for this screening."
            }), 409

        cur.execute("""
            SELECT m.major_studio,
                   m.release_date,
                   t.features LIKE '%%3D%%' AS is_3d,
                   t.features LIKE '%%Fancy sound%%' AS has_sound
            FROM Movie m
            JOIN Theater t ON t.theater_id = %s
            WHERE m.title = %s;
        """, (theater_id, title))

        info = cur.fetchone()
        if not info:
            return jsonify({"error": "Movie or theater info not found"}), 404

        major_studio, release_date, is_3d, has_sound = info
        normal_price = ticketprice(is_3d, has_sound, major_studio, release_date)

        used_reward = False
        reward_discount = 0

        if use_reward:
            if not email_addr:
                return jsonify({"error": "Login required to use rewards."}), 400

            cur.execute("""
                SELECT rewards_program
                FROM Client
                WHERE email_address = %s;
            """, (email_addr,))

            client = cur.fetchone()

            if not client:
                return jsonify({"error": "Client not found."}), 404

            if client[0] != True:
                return jsonify({"error": "You are not enrolled in rewards."}), 400

            cur.execute("""
                SELECT COALESCE(SUM(num_sold), 0)
                FROM Ticketsale
                WHERE email_address = %s;
            """, (email_addr,))

            total_tickets = cur.fetchone()[0]
            free_tickets = total_tickets // 10

            if free_tickets < 1:
                return jsonify({"error": "No free ticket available yet."}), 400

            reward_discount = normal_price
            used_reward = True

        total_price = round((normal_price * num_tickets) - reward_discount, 2)

        # since cinema.sql has no reward_discount column,
        # this stores the effective average price so the Tickets page total stays correct
        effective_price_per_ticket = round(total_price / num_tickets, 2)

        cur.execute("""
            INSERT INTO Ticketsale
                (payment_id, num_sold, title, theater_id, screen_id,
                 email_address, price_per_ticket, sale_timestamp)
            VALUES
                (%s, %s, %s, %s, %s, %s, %s, NOW())
            RETURNING order_id;
        """, (
            payment_id,
            num_tickets,
            title,
            theater_id,
            screen_id,
            email_addr,
            effective_price_per_ticket
        ))

        order_id = cur.fetchone()[0]
        conn.commit()

        return jsonify({
            "message": "Tickets booked successfully!",
            "order_id": order_id,
            "num_tickets": num_tickets,
            "price_per_ticket": normal_price,
            "used_reward": used_reward,
            "reward_discount": reward_discount,
            "total_price": total_price
        }), 201

    except Exception as e:
        conn.rollback()
        return jsonify({"error": str(e)}), 400

    finally:
        cur.close()
        conn.close()

# POST /admin/screenings:  schedule a new screening
# body: { title, theater_id, screening_date, timeslot }
@app.route("/admin/screenings", methods=["POST"])
def createscreening():
    data = request.get_json()
 
    title          = data.get("title")
    theater_id     = data.get("theater_id")
    screening_date = data.get("screening_date")
    timeslot       = data.get("timeslot") 
 
    if not all([title, theater_id, screening_date, timeslot]):
        return jsonify({"error": "Missing required fields"}), 400
 
    if len(timeslot) == 5:
        timeslot = timeslot + ":00"
 
    try:
        t_check = datetime.strptime(timeslot, "%H:%M:%S").time()
    except ValueError:
        return jsonify({"error": "Invalid timeslot format. Use HH:MM or HH:MM:SS"}), 400
 
    if t_check < OPEN_TIME or t_check > CLOSE_TIME:
        return jsonify({
            "error": f"Screenings must start between {OPEN_TIME.strftime('%H:%M')} "
                     f"and {CLOSE_TIME.strftime('%H:%M')}."
        }), 400
 
    conn = getdbconnection()
    cur  = conn.cursor()
 
    try:
        # Check movie exists 
        cur.execute("SELECT runtime FROM Movie WHERE title = %s;", (title,))
        movie_row = cur.fetchone()
        if not movie_row:
            return jsonify({"error": f"Movie '{title}' not found"}), 404
        new_runtime = movie_row[0]
 
        # Check theater exists 
        cur.execute("SELECT theater_id FROM Theater WHERE theater_id = %s;", (theater_id,))
        if not cur.fetchone():
            return jsonify({"error": f"Theater {theater_id} not found"}), 404
 
        # Check for time conflicts in this theater on this date 
        cur.execute("""
            SELECT s.timeslot, m.runtime
            FROM   Screening s
            JOIN   Movie m ON m.title = s.title
            WHERE  s.theater_id    = %s
              AND  s.screening_date = %s;
        """, (theater_id, screening_date))
 
        existing = cur.fetchall()
 
        new_start = datetime.strptime(f"{screening_date} {timeslot}", "%Y-%m-%d %H:%M:%S")
        new_end   = new_start + timedelta(minutes=new_runtime + 30)  # 30-min cleanup buffer
 
        for exist_timeslot, exist_runtime in existing:
            if hasattr(exist_timeslot, 'seconds'):
                h, rem = divmod(exist_timeslot.seconds, 3600)
                m, s   = divmod(rem, 60)
                exist_str = f"{h:02d}:{m:02d}:{s:02d}"
            else:
                exist_str = str(exist_timeslot)
 
            exist_start = datetime.strptime(f"{screening_date} {exist_str}", "%Y-%m-%d %H:%M:%S")
            exist_end   = exist_start + timedelta(minutes=exist_runtime + 30)
 
            # Overlap check: two intervals overlap unless one ends before the other starts
            if not (new_end <= exist_start or new_start >= exist_end):
                return jsonify({
                    "error": (f"Theater {theater_id} is already booked from "
                              f"{exist_str} on {screening_date}. "
                              f"Please choose a different time.")
                }), 409
 
        # Auto-generate screen_id for this theater
        cur.execute("""
            SELECT COALESCE(MAX(screen_id), 0) + 1
            FROM   Screening
            WHERE  theater_id = %s;
        """, (theater_id,))
        next_screen_id = cur.fetchone()[0]
 
        # Insert 
        cur.execute("""
            INSERT INTO Screening (title, theater_id, screen_id, screening_date, timeslot)
            VALUES (%s, %s, %s, %s, %s)
            RETURNING screen_id;
        """, (title, theater_id, next_screen_id, screening_date, timeslot))
 
        screen_id = cur.fetchone()[0]
        conn.commit()
 
        return jsonify({
            "message":        "Screening scheduled!",
            "screen_id":      screen_id,
            "title":          title,
            "theater_id":     theater_id,
            "screening_date": screening_date,
            "timeslot":       timeslot
        }), 201
 
    except Exception as e:
        conn.rollback()
        return jsonify({"error": str(e)}), 400
 
    finally:
        cur.close()
        conn.close()
 
# GET /admin/screenings/capacity:  seats sold / remaining / occupancy %

@app.route("/admin/screenings/capacity", methods=["GET"])
def getscreeningscapacity():
    conn = getdbconnection()
    cur  = conn.cursor()
 
    cur.execute("""
        SELECT
            s.screen_id,
            s.title,
            s.theater_id,
            s.screening_date,
            s.timeslot,
            t.max_seats,
            COALESCE(SUM(ts.num_sold), 0)                              AS tickets_sold,
            t.max_seats - COALESCE(SUM(ts.num_sold), 0)               AS available_seats,
            ROUND(
                COALESCE(SUM(ts.num_sold), 0) * 100.0 / t.max_seats, 1
            )                                                          AS occupancy_pct
        FROM   Screening s
        JOIN   Theater t ON t.theater_id = s.theater_id
        LEFT JOIN Ticketsale ts
               ON ts.title      = s.title
              AND ts.theater_id = s.theater_id
              AND ts.screen_id  = s.screen_id
        GROUP  BY s.screen_id, s.title, s.theater_id,
                  s.screening_date, s.timeslot, t.max_seats
        ORDER  BY s.screening_date, s.timeslot;
    """)
 
    rows     = cur.fetchall()
    colnames = [desc[0] for desc in cur.description]
 
    results = []
    for row in rows:
        d = dict(zip(colnames, row))
        d["screening_date"] = str(d["screening_date"])
        d["timeslot"]       = str(d["timeslot"])
        d["occupancy_pct"]  = float(d["occupancy_pct"] or 0)
        results.append(d)
 
    cur.close()
    conn.close()
    return jsonify(results)


# GET /admin/analytics:  ticket sales & revenue stats
@app.route("/admin/analytics", methods=["GET"])
def getanalytics():
    conn = getdbconnection()
    cur  = conn.cursor()

    # revenue + tickets sold broken down by movie
    cur.execute("""
        SELECT
            ts.title,
            SUM(ts.num_sold)                              AS total_tickets,
            SUM(ts.num_sold * ts.price_per_ticket)        AS total_revenue,
            ROUND(AVG(ts.price_per_ticket), 2)            AS avg_price
        FROM Ticketsale ts
        WHERE ts.price_per_ticket IS NOT NULL
        GROUP BY ts.title
        ORDER BY total_revenue DESC NULLS LAST;
    """)
    by_movie = [
        dict(zip([d[0] for d in cur.description], row))
        for row in cur.fetchall()
    ]

    # revenue broken down by theater
    cur.execute("""
        SELECT
            ts.theater_id,
            SUM(ts.num_sold)                              AS total_tickets,
            SUM(ts.num_sold * ts.price_per_ticket)        AS total_revenue
        FROM Ticketsale ts
        WHERE ts.price_per_ticket IS NOT NULL
        GROUP BY ts.theater_id
        ORDER BY ts.theater_id;
    """)
    by_theater = [
        dict(zip([d[0] for d in cur.description], row))
        for row in cur.fetchall()
    ]

    # overall totals
    cur.execute("""
        SELECT
            COUNT(*)                                      AS total_sales,
            COALESCE(SUM(num_sold), 0)                    AS total_tickets,
            COALESCE(SUM(num_sold * price_per_ticket), 0) AS total_revenue
        FROM Ticketsale
        WHERE price_per_ticket IS NOT NULL;
    """)
    row = cur.fetchone()
    totals = {
        "total_sales":   int(row[0]),
        "total_tickets": int(row[1]),
        "total_revenue": float(row[2]),
    }

    cur.close()
    conn.close()

    # serialise Decimal -> float for JSON
    def clean(rows):
        result = []
        for r in rows:
            result.append({k: float(v) if hasattr(v, '__round__') else v for k, v in r.items()})
        return result

    return jsonify({
        "totals":     totals,
        "by_movie":   clean(by_movie),
        "by_theater": clean(by_theater),
    })

# ++++++++++++++++++ MY TURN DAMN IT!!! ++++++++++++++++++
# ~~~~~~~~~~~~~~~~~~ BEGIN: Movie Page ~~~~~~~~~~~~~~~~~~
# time for jord to get on board
# TODO: update Route: GET 

@app.route("/movies", methods=["GET"])
def getmovies():
    conn = getdbconnection()
    cur = conn.cursor()

    # pull all relevant information regarding those involved in the museum
    cur.execute("""
        SELECT
            m.title,
            TO_CHAR(m.release_date, 'Month DD, YYYY') as date,
            m.runtime,
            m.original_language,
            m.major_studio,
            COALESCE(json_agg(DISTINCT jsonb_build_object('name', a.name, 'character', a.character_name)) FILTER (WHERE a.name IS NOT NULL), '[]') AS actors,
            COALESCE(json_agg(DISTINCT d.name) FILTER (WHERE d.name IS NOT NULL), '[]') AS directors,
            COALESCE(json_agg(DISTINCT p.name) FILTER (WHERE p.name IS NOT NULL), '[]') AS producers,
            COALESCE(json_agg(DISTINCT s.name) FILTER (WHERE s.name IS NOT NULL), '[]') AS writers,
            COALESCE(json_agg(DISTINCT ml.language_name) FILTER (WHERE ml.language_name IS NOT NULL), '[]') AS languages
        FROM Movie m
        LEFT JOIN StarsIn a ON m.title = a.title
        LEFT JOIN Directed d ON m.title = d.title
        LEFT JOIN Produced p ON m.title = p.title
        LEFT JOIN Scripted s ON m.title = s.title
        LEFT JOIN MovieLanguage ml ON m.title = ml.title
        GROUP BY m.title, date, m.runtime, m.original_language, m.major_studio
    """)

    rows = cur.fetchall()
    colnames = [desc[0] for desc in cur.description]
    results = [{colnames[i]: row[i] for i in range(len(colnames))} for row in rows]

    cur.close()
    conn.close()
    return jsonify(results)

# for when the application wants to look up a specific movie, info strictly in the relation "movie"
@app.route("/movies/search", methods=["GET"])
def searchmovies():
    query = request.args.get("q", "").strip()
    if not query:
        return jsonify([])

    conn = getdbconnection()
    cur = conn.cursor()

    cur.execute("""
        SELECT title, release_date, runtime, original_language, major_studio
        FROM Movie
        WHERE LOWER(title) LIKE %s
        ORDER BY title
    """, (f"%{query.lower()}%",))

    rows = cur.fetchall()
    colnames = [desc[0] for desc in cur.description]
    results = [{colnames[i]: row[i] for i in range(len(colnames))} for row in rows]

    cur.close()
    conn.close()
    return jsonify(results)

# similar execution for the previous route, but this is for a specified movie
@app.route("/movies/<title>", methods=["GET"])
def getmovie(title):
    conn = getdbconnection()
    cur = conn.cursor()

    cur.execute("""
        SELECT
            m.title,
            TO_CHAR(m.release_date, 'MM'),
            m.runtime,
            m.original_language,
            m.major_studio,
            COALESCE(json_agg(DISTINCT jsonb_build_object('name', a.name, 'character', a.character_name)) FILTER (WHERE a.name IS NOT NULL), '[]') AS actors,
            COALESCE(json_agg(DISTINCT d.name) FILTER (WHERE d.name IS NOT NULL), '[]') AS directors,
            COALESCE(json_agg(DISTINCT p.name) FILTER (WHERE p.name IS NOT NULL), '[]') AS producers,
            COALESCE(json_agg(DISTINCT s.name) FILTER (WHERE s.name IS NOT NULL), '[]') AS writers,
            COALESCE(json_agg(DISTINCT ml.language_name) FILTER (WHERE ml.language_name IS NOT NULL), '[]') AS languages
        FROM Movie m
        LEFT JOIN StarsIn a ON m.title = a.title
        LEFT JOIN Directed d ON m.title = d.title
        LEFT JOIN Produced p ON m.title = p.title
        LEFT JOIN Scripted s ON m.title = s.title
        LEFT JOIN MovieLanguage ml ON m.title = ml.title
        WHERE m.title = %s
        GROUP BY m.title, m.release_date, m.runtime, m.original_language, m.major_studio
    """, (title,))

    row = cur.fetchone()
    if not row:
        return jsonify({"error": "Movie not found"}), 404

    colnames = [desc[0] for desc in cur.description]
    result = {colnames[i]: row[i] for i in range(len(colnames))}

    cur.close()
    conn.close()
    return jsonify(result)

# ~~~~~~~~~~~~~~~~~~ END: Movie Page ~~~~~~~~~~~~~~~~~~

# ~~~~~~~~~~~~~~~~~~ BEGIN: Admin Analytics ~~~~~~~~~~~~~~~~~~
# GET /admin/reports/revenue: revenue by movie and by theater
@app.route("/admin/reports/revenue", methods=["GET"])
def getrevenuereport():
    conn = getdbconnection()
    cur  = conn.cursor()

    # revenue by movie
    cur.execute("""
        SELECT
            ts.title,
            SUM(ts.num_sold) AS total_tickets,
            SUM(ts.num_sold * ts.price_per_ticket) AS total_revenue,
            ROUND(AVG(ts.price_per_ticket), 2) AS avg_price
        FROM Ticketsale ts
        WHERE ts.price_per_ticket IS NOT NULL
        GROUP BY ts.title
        ORDER BY total_revenue DESC NULLS LAST;
    """)
    by_movie = [dict(zip([d[0] for d in cur.description], row)) for row in cur.fetchall()]

    # revenue by theater
    cur.execute("""
        SELECT
            ts.theater_id,
            SUM(ts.num_sold) AS total_tickets,
            SUM(ts.num_sold * ts.price_per_ticket) AS total_revenue
        FROM Ticketsale ts
        WHERE ts.price_per_ticket IS NOT NULL
        GROUP BY ts.theater_id
        ORDER BY ts.theater_id;
    """)
    by_theater = [dict(zip([d[0] for d in cur.description], row)) for row in cur.fetchall()]

    # overall totals
    cur.execute("""
        SELECT
            COUNT(*) AS total_sales,
            COALESCE(SUM(num_sold), 0) AS total_tickets,
            COALESCE(SUM(num_sold * price_per_ticket), 0) AS total_revenue
        FROM Ticketsale
        WHERE price_per_ticket IS NOT NULL;
    """)
    row    = cur.fetchone()
    totals = {
        "total_sales":   int(row[0]),
        "total_tickets": int(row[1]),
        "total_revenue": float(row[2]),
    }

    cur.close()
    conn.close()

    def clean(rows):
        return [{k: float(v) if hasattr(v, "__round__") else v for k, v in r.items()} for r in rows]

    return jsonify({
        "totals":     totals,
        "by_movie":   clean(by_movie),
        "by_theater": clean(by_theater),
    })

# GET /admin/reports/occupancy: occupancy rates per screening
@app.route("/admin/reports/occupancy", methods=["GET"])
def getoccupancyreport():
    conn = getdbconnection()
    cur  = conn.cursor()

    cur.execute("""
        SELECT
            s.title,
            s.theater_id,
            s.screen_id,
            s.screening_date,
            s.timeslot,
            t.max_seats,
            COALESCE(SUM(ts.num_sold), 0) AS tickets_sold,
            t.max_seats - COALESCE(SUM(ts.num_sold), 0) AS seats_remaining,
            ROUND(
                COALESCE(SUM(ts.num_sold), 0)::NUMERIC / t.max_seats * 100, 1
            ) AS occupancy_pct
        FROM Screening s
        JOIN Theater t ON s.theater_id = t.theater_id
        LEFT JOIN Ticketsale ts
               ON ts.title      = s.title
              AND ts.theater_id = s.theater_id
              AND ts.screen_id  = s.screen_id
        GROUP BY s.title, s.theater_id, s.screen_id,
                 s.screening_date, s.timeslot, t.max_seats
        ORDER BY s.screening_date, s.timeslot;
    """)

    rows     = cur.fetchall()
    colnames = [d[0] for d in cur.description]
    results  = []
    for row in rows:
        d = dict(zip(colnames, row))
        d["screening_date"] = str(d["screening_date"])
        d["timeslot"]       = str(d["timeslot"])
        d["occupancy_pct"]  = float(d["occupancy_pct"] or 0)
        results.append(d)

    cur.close()
    conn.close()
    return jsonify(results)

# GET /admin/reports/occupancy/summary?theater_id=<id>&from=<date>&to=<date>
# all params optional — omit to get stats across all theaters and all time
@app.route("/admin/reports/occupancy/summary", methods=["GET"])
def getoccupancysummary():
    theater_id = request.args.get("theater_id")
    date_from  = request.args.get("from")
    date_to    = request.args.get("to")

    conn = getdbconnection()
    cur  = conn.cursor()

    filters = []
    params  = []

    if theater_id:
        filters.append("s.theater_id = %s")
        params.append(theater_id)
    if date_from:
        filters.append("s.screening_date >= %s")
        params.append(date_from)
    if date_to:
        filters.append("s.screening_date <= %s")
        params.append(date_to)

    where = ("WHERE " + " AND ".join(filters)) if filters else ""

    cur.execute(f"""
        SELECT
            ROUND(AVG(
                COALESCE(ts_agg.tickets_sold, 0)::NUMERIC / t.max_seats * 100
            ), 1) AS avg_occupancy_pct,
            ROUND(MIN(
                COALESCE(ts_agg.tickets_sold, 0)::NUMERIC / t.max_seats * 100
            ), 1) AS min_occupancy_pct,
            ROUND(MAX(
                COALESCE(ts_agg.tickets_sold, 0)::NUMERIC / t.max_seats * 100
            ), 1) AS max_occupancy_pct,
            COUNT(*) AS total_screenings,
            SUM(COALESCE(ts_agg.tickets_sold, 0)) AS total_tickets_sold
        FROM Screening s
        JOIN Theater t ON t.theater_id = s.theater_id
        LEFT JOIN (
            SELECT title, theater_id, screen_id, SUM(num_sold) AS tickets_sold
            FROM Ticketsale
            GROUP BY title, theater_id, screen_id
        ) ts_agg
               ON ts_agg.title      = s.title
              AND ts_agg.theater_id = s.theater_id
              AND ts_agg.screen_id  = s.screen_id
        {where}
    """, params)

    row = cur.fetchone()
    cur.close()
    conn.close()

    if not row or row[0] is None:
        return jsonify({"error": "No screenings found for the given filters"}), 404

    return jsonify({
        "avg_occupancy_pct":  float(row[0]),
        "min_occupancy_pct":  float(row[1]),
        "max_occupancy_pct":  float(row[2]),
        "total_screenings":   int(row[3]),
        "total_tickets_sold": int(row[4]),
    })

# ~~~~~~~~~~~~~~~~~~ END: Admin Analytics ~~~~~~~~~~~~~~~~~

# ~~~~~~~~~~~~~~~~~~ BEGIN: Movie Stars ~~~~~~~~~~~~~~~~~~
# GET /persons: list all persons
@app.route("/persons", methods=["GET"])
def getpersons():
    conn = getdbconnection()
    cur  = conn.cursor()

    cur.execute("""
        SELECT name, birthday, biography
        FROM Person
        ORDER BY name;
    """)

    rows     = cur.fetchall()
    colnames = [d[0] for d in cur.description]
    results  = []
    for row in rows:
        d = dict(zip(colnames, row))
        d["birthday"] = str(d["birthday"])
        results.append(d)

    cur.close()
    conn.close()
    return jsonify(results)


# GET /persons/<name>: full profile with roles and awards
@app.route("/persons/<name>", methods=["GET"])
def getperson(name):
    conn = getdbconnection()
    cur  = conn.cursor()

    # base info
    cur.execute("SELECT name, birthday, biography FROM Person WHERE name = %s", (name,))
    row = cur.fetchone()
    if not row:
        return jsonify({"error": "Person not found"}), 404

    person = {"name": row[0], "birthday": str(row[1]), "biography": row[2]}

    # roles across movies
    cur.execute("SELECT title FROM Directed WHERE name = %s", (name,))
    person["directed"] = [r[0] for r in cur.fetchall()]

    cur.execute("SELECT title FROM Scripted WHERE name = %s", (name,))
    person["written"] = [r[0] for r in cur.fetchall()]

    cur.execute("SELECT title FROM Produced WHERE name = %s", (name,))
    person["produced"] = [r[0] for r in cur.fetchall()]

    cur.execute("SELECT title, character_name FROM StarsIn WHERE name = %s", (name,))
    person["acted_in"] = [{"title": r[0], "character": r[1]} for r in cur.fetchall()]

    # awards
    cur.execute("""
        SELECT award_name, year, role, title
        FROM Award
        WHERE name = %s
        ORDER BY year DESC
    """, (name,))
    person["awards"] = [
        {"award": r[0], "year": r[1], "role": r[2], "title": r[3]}
        for r in cur.fetchall()
    ]

    cur.close()
    conn.close()
    return jsonify(person)
# ~~~~~~~~~~~~~~~~~~ END: Movie Stars ~~~~~~~~~~~~~~~~~~

# ~~~~~~~~~~~~~~~~ BEGIN: Tickets page ~~~~~~~~~~~~~~~~
# GET /tickets?email=<email>: fetch all ticket purchases for a client
@app.route("/tickets", methods=["GET"])
def gettickets():
    email = request.args.get("email")
    if not email:
        return jsonify({"error": "email is required"}), 400

    conn = getdbconnection()
    cur  = conn.cursor()

    cur.execute("""
        SELECT
            ts.order_id,
            ts.title,
            ts.theater_id,
            ts.screen_id,
            ts.num_sold,
            ts.price_per_ticket,
            ROUND(ts.num_sold * ts.price_per_ticket, 2) AS total_price,
            ts.sale_timestamp,
            s.screening_date,
            s.timeslot
        FROM Ticketsale ts
        LEFT JOIN Screening s
               ON s.title      = ts.title
              AND s.theater_id = ts.theater_id
              AND s.screen_id  = ts.screen_id
        WHERE ts.email_address = %s
        ORDER BY ts.sale_timestamp DESC;
    """, (email,))

    rows     = cur.fetchall()
    colnames = [d[0] for d in cur.description]
    results  = []
    for row in rows:
        d = dict(zip(colnames, row))
        d["sale_timestamp"]  = str(d["sale_timestamp"])
        d["screening_date"]  = str(d["screening_date"]) if d["screening_date"] else None
        d["timeslot"]        = str(d["timeslot"]) if d["timeslot"] else None
        d["price_per_ticket"] = float(d["price_per_ticket"]) if d["price_per_ticket"] else None
        d["total_price"]      = float(d["total_price"]) if d["total_price"] else None
        results.append(d)

    cur.close()
    conn.close()
    return jsonify(results)
# ~~~~~~~~~~~~~~~~ END: Tickets page ~~~~~~~~~~~~~~~~

#this is to update payment method but only if it belongs to that client
@app.route("/payments/<int:payment_id>", methods=["PUT"])
def updatepayment(payment_id):
    email = request.args.get("email")
    data = request.get_json()

    card_number = data.get("card_number")
    billing_address = data.get("billing_address")
    payment_type = data.get("type")

    if not email:
        return jsonify({"error": "Client email is required."}), 400

    if not card_number:
        return jsonify({"error": "Card number is required."}), 400

    conn = getdbconnection()
    cur = conn.cursor()

    try:
        #make sure this payment method belongs to this client
        cur.execute(
            """
            SELECT payment_id
            FROM Paymentmethod
            WHERE payment_id = %s AND email_address = %s;
            """,
            (payment_id, email)
        )

        if not cur.fetchone():
            return jsonify({"error": "Payment method not found for this client."}), 404

        if payment_type == "credit":
            if not billing_address:
                return jsonify({"error": "Billing address is required for credit cards."}), 400

            cur.execute(
                """
                UPDATE Creditcard
                SET card_number = %s, billing_address = %s
                WHERE payment_id = %s;
                """,
                (card_number, billing_address, payment_id)
            )

        elif payment_type == "debit":
            cur.execute(
                """
                UPDATE Debitcard
                SET card_number = %s
                WHERE payment_id = %s;
                """,
                (card_number, payment_id)
            )

        else:
            return jsonify({"error": "Invalid payment type."}), 400

        conn.commit()
        return jsonify({"message": "payment method updated"})

    except Exception as e:
        conn.rollback()
        return jsonify({"error": str(e)}), 400

    finally:
        cur.close()
        conn.close()
        
#this is for rewards progress, 1 free ticket for every 10 tickets bought
@app.route("/clients/<email>/rewards", methods=["GET"])
def getrewards(email):
    conn = getdbconnection()
    cur = conn.cursor()

    try:
        cur.execute(
            """
            SELECT rewards_program
            FROM Client
            WHERE email_address = %s;
            """,
            (email,)
        )

        client = cur.fetchone()

        if not client:
            return jsonify({"error": "Client not found."}), 404

        rewards_program = client[0]

        cur.execute(
            """
            SELECT COALESCE(SUM(num_sold), 0)
            FROM Ticketsale
            WHERE email_address = %s;
            """,
            (email,)
        )

        total_tickets = cur.fetchone()[0]

        free_tickets = total_tickets // 10
        progress = total_tickets % 10
        remaining = 10 - progress if progress != 0 else 10

        return jsonify({
            "rewards_program": rewards_program,
            "total_tickets": total_tickets,
            "free_tickets": free_tickets,
            "progress": progress,
            "remaining": remaining
        })

    except Exception as e:
        return jsonify({"error": str(e)}), 400

    finally:
        cur.close()
        conn.close()
        
if __name__ == "__main__":
    app.run(debug=True)