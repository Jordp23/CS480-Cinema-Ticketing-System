from flask import Flask, jsonify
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

if __name__ == "__main__":
    app.run(debug=True)