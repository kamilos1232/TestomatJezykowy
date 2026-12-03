import os
from flask import Flask, jsonify, request
from flask_cors import CORS
from models import db, LikedWord

app = Flask(__name__)
CORS(app)

# Konfiguracja ścieżki do pliku bazy SQLite bezpośrednio w folderze backend/
basedir = os.path.abspath(os.path.dirname(__file__))
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///' + os.path.join(basedir, 'testomat.db')
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

# Inicjalizacja bazy i automatyczne utworzenie tabel przy starcie
db.init_app(app)
with app.app_context():
    db.create_all()


@app.route('/api/test', methods=['GET'])
def test_connection():
    return jsonify({
        "status": "success",
        "message": "Backend Testomatu dziala poprawnie!"
    }), 200


@app.route('/api/scan', methods=['POST'])
def scan_image():
    if 'image' not in request.files:
        return jsonify({
            "status": "error",
            "message": "Brak pliku graficznego w polu 'image'"
        }), 400

    file = request.files['image']
    if file.filename == '':
        return jsonify({
            "status": "error",
            "message": "Wybrano pusty plik"
        }), 400

    selected_category = request.form.get('target_category', 'Ogólne')

    # Tymczasowy mock do momentu podpięcia modułu OCR Marcina
    mock_response = {
        "status": "success",
        "selected_category": selected_category,
        "detected_category": "Militaria",
        "words": [
            {
                "id": "w_1",
                "original": "infantry",
                "lemma": "infantry",
                "translation": "piechota",
                "category": "Militaria",
                "is_target_category": True,
                "bbox": {
                    "x": 0.24,
                    "y": 0.41,
                    "width": 0.12,
                    "height": 0.03
                }
            },
            {
                "id": "w_2",
                "original": "running",
                "lemma": "run",
                "translation": "biegać",
                "category": "Ogólne",
                "is_target_category": False,
                "bbox": {
                    "x": 0.45,
                    "y": 0.41,
                    "width": 0.10,
                    "height": 0.03
                }
            }
        ]
    }

    return jsonify(mock_response), 200


@app.route('/api/words/like', methods=['POST'])
def like_word():
    data = request.get_json()
    if not data or 'original' not in data or 'translation' not in data:
        return jsonify({
            "status": "error",
            "message": "Wymagane pola w JSON: 'original' oraz 'translation'"
        }), 400

    original = data['original'].strip()
    translation = data['translation'].strip()
    category = data.get('category', 'Ogólne').strip()

    if not original or not translation:
        return jsonify({
            "status": "error",
            "message": "Pola 'original' i 'translation' nie mogą być puste"
        }), 400

    existing_word = LikedWord.query.filter(
        db.func.lower(LikedWord.original) == original.lower()
    ).first()

    if existing_word:
        return jsonify({
            "status": "success",
            "message": "Słówko już znajduje się w bazie",
            "word": existing_word.to_dict()
        }), 200

    new_word = LikedWord(
        original=original,
        translation=translation,
        category=category
    )
    db.session.add(new_word)
    db.session.commit()

    return jsonify({
        "status": "success",
        "message": "Zapisano słówko w bazie",
        "word": new_word.to_dict()
    }), 201


@app.route('/api/words', methods=['GET'])
def get_words():
    words = LikedWord.query.order_by(LikedWord.created_at.desc()).all()
    return jsonify({
        "status": "success",
        "count": len(words),
        "words": [w.to_dict() for w in words]
    }), 200


@app.route('/api/words/<int:word_id>', methods=['DELETE'])
def delete_word(word_id):
    word = db.session.get(LikedWord, word_id)
    if not word:
        return jsonify({
            "status": "error",
            "message": "Nie znaleziono słówka o podanym ID"
        }), 404

    db.session.delete(word)
    db.session.commit()

    return jsonify({
        "status": "success",
        "message": f"Usunięto słówko o ID {word_id}"
    }), 200


if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=True)