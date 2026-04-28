from flask import Flask, jsonify, request
from flask_cors import CORS
import psycopg2
from datetime import date, timedelta

app = Flask(__name__)
CORS(app)

# connects our backend flask app to the db 
# (these r the same configs from the compose file)
def getdbconnection():
    conn = psycopg2.connect(
        host="localhost",
        port="5433",
        dbname="cinema",
        user="postgres",
        password="postgres"
    )
    return conn


# cursor object to run sql commands and return all the rows from that query for movies (list of tuples)
@app.route("/movies", methods=["GET"])
def getmovies():
    conn = getdbconnection()
    cur = conn.cursor()

    cur.execute("SELECT * FROM Movie;")
    rows = cur.fetchall()

    # movie names (column names)
    colnames = [desc[0] for desc in cur.description]

    # here we're making the rows into dicts so we prepare them for a jsonify function. react does better this way
    results = []
    for row in rows:
        rowdict = {}
        for i in range(len(colnames)):
            rowdict[colnames[i]] = row[i]
        results.append(rowdict)

    cur.close()
    conn.close()

    return jsonify(results)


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


if __name__ == "__main__":
    app.run(debug=True)