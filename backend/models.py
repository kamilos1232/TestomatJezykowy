from datetime import datetime, timezone
from flask_sqlalchemy import SQLAlchemy

db = SQLAlchemy()

class LikedWord(db.Model):
    __tablename__ = 'liked_words'

    id = db.Column(db.Integer, primary_key=True)
    original = db.Column(db.String(100), nullable=False)
    translation = db.Column(db.String(100), nullable=False)
    category = db.Column(db.String(50), nullable=False, default='Ogólne')
    mastery_level = db.Column(db.Integer, nullable=False, default=0)
    created_at = db.Column(
        db.DateTime, 
        nullable=False, 
        default=lambda: datetime.now(timezone.utc)
    )

    def to_dict(self):
        return {
            'id': self.id,
            'original': self.original,
            'translation': self.translation,
            'category': self.category,
            'mastery_level': self.mastery_level,
            'created_at': self.created_at.isoformat()
        }