from flask import Flask, jsonify, request
from flask_cors import CORS
import psycopg2

app = Flask(__name__)
CORS(app)

#connects our backend flask app to the db (these r the same configs from the compose file)
def getdbconnection():
    conn = psycopg2.connect(
        host="localhost",
        port="5433",
        dbname="cinema",
        user="postgres",
        password="postgres"
    )
    return conn

#cursor object to run sql commands and return all the rows from that query for movies (list of tuples)
@app.route("/movies", methods=["GET"])
def getmovies():
    conn = getdbconnection()
    cur = conn.cursor()

    cur.execute("SELECT * FROM Movie;")
    rows = cur.fetchall()

    #movie names
    colnames = [desc[0] for desc in cur.description]

    #here we're making the rows into dicts so we prepare them for a jsonify function. react does better this way
    results = []
    for row in rows:
        rowdict = {}
        for i in range(len(colnames)):
            rowdict[colnames[i]] = row[i]
        results.append(rowdict)

    cur.close()
    conn.close()

    return jsonify(results)

#first post request! so this is for registering clients and posting their entry onto the db 
@app.route("/clients", methods=["POST"])
def createclient():
    data = request.get_json()
    email = data.get("email")
    name = data.get("name")
    address = data.get("address")
    interests = data.get("interests")
    rewards = data.get("rewards")
    conn = getdbconnection()
    cur = conn.cursor()
    try:
        cur.execute(
            """
            INSERT INTO Client (email_address, name, address, movie_interests, rewards_program)
            VALUES (%s, %s, %s, %s, %s);
            """,
            (email, name, address, interests, rewards)
        )
        conn.commit()
        return jsonify({"message": "profile created!!! :ppppp"}), 201

    except Exception as e:
        return jsonify({"profile...not created :dddddd": str(e)}), 400

    finally:
        cur.close()
        conn.close()

#this is for client look  up when theyre logging in to check if they exist 
@app.route("/clients/<email>", methods=["GET"])
def getclient(email):
    conn = getdbconnection()
    cur = conn.cursor()
    cur.execute(
        "SELECT name, email_address FROM Client WHERE email_address = %s;",
        (email,)
    )
    row = cur.fetchone()

    cur.close()
    conn.close()

    if row:
        return jsonify({
            "name": row[0],
            "email": row[1]
        })
    else:
        return jsonify({"error": "Client not found :dddd"}), 404
    
#for looking up the admin email
@app.route("/admin/<email>", methods=["GET"])
def getadmin(email):
    conn = getdbconnection()
    cur = conn.cursor()

    cur.execute(
        "SELECT email_address FROM Administrator WHERE email_address = %s;",
        (email,)
    )

    row = cur.fetchone()

    cur.close()
    conn.close()

    if row:
        return jsonify({"email": row[0]})
    else:
        return jsonify({"error": "Admin not found:dddd"}), 404
    
    

if __name__ == "__main__":
    app.run(debug=True)