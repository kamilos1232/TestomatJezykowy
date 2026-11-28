from flask import Flask, jsonify
from flask_cors import CORS

app = Flask(__name__)

# Włączenie CORS pozwala aplikacji mobilnej (Expo) na komunikację z serwerem
CORS(app)

@app.route('/api/test', methods=['GET'])
def test_connection():
    return jsonify({
        "status": "success",
        "message": "Backend Testomatu dziala poprawnie!"
    }), 200

if __name__ == '__main__':

    app.run(host='0.0.0.0', port=5000, debug=True)