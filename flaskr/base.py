from flask import (
    Blueprint, flash, g, redirect, render_template, request, session, url_for
)
from werkzeug.exceptions import abort
from werkzeug.security import check_password_hash, generate_password_hash

from flaskr.auth import login_required
from flaskr.db import get_db

bp = Blueprint('base', __name__)


# Load main page (base/index.html) based on passed arguments, if no arguments passed, uses session variables
@bp.route('/')  
def indexReload(currentDecklist = "", currentMage = "", currentTitle = ""):
    if (currentDecklist == ""  and  'currentDecklist' in session):
        currentDecklist = session['currentDecklist']
    if (currentMage == ""  and  'currentMage' in session):
        currentMage = session['currentMage']
    if (currentTitle == ""  and  'currentTitle' in session):
        currentTitle = session['currentTitle']
    return render_template('base/index.html', decklist=currentDecklist, mage=currentMage, deckTitle = currentTitle)


# Gets a deck with a specific id
def get_deck(id, check_author=True):
    deck = get_db().execute(
        'SELECT p.id, title, cards, mage, created, author_id, username'
        ' FROM deck p JOIN user u ON p.author_id = u.id'
        ' WHERE p.id = ?',
        (id,)
    ).fetchone()

    if deck is None:
        abort(404, f"Deck id {id} doesn't exist.")

    return deck


# Deletes a deck with a specific id and returns to viewDecks page
@bp.route('/<int:id>/delete', methods=('POST',))
@login_required
def delete(id):
    if request.form['submitButton'] == 'Back to Deckbuilder':
        return render_template('base/index.html')
    get_deck(id)
    db = get_db()
    db.execute('DELETE FROM deck WHERE id = ?', (id,))
    db.commit()
    decks = db.execute(
        'SELECT p.id, title, cards, mage, created, author_id, username'
        ' FROM deck p JOIN user u ON p.author_id = u.id'
        ' ORDER BY created DESC'
    ).fetchall()
    return redirect(url_for('base.viewDecks'))


# Loads main page with a deck with a specific id
@bp.route('/<int:id>/loadDeck')
def loadDeck(id):
    deck = get_deck(id)
    currentDecklist = deck['cards']
    currentMage = deck['mage']
    deckTitle = deck['title']
    session['currentDecklist'] = currentDecklist
    session['currentMage'] = currentMage
    session['currentTitle'] = deckTitle
    return redirect(url_for('base.indexReload'))


# Loads viewDecks page
@bp.route('/viewDecks')
def viewDecks():
    db = get_db()
    decks = db.execute(
        'SELECT p.id, title, cards, mage, created, author_id, username'
        ' FROM deck p JOIN user u ON p.author_id = u.id'
        ' ORDER BY created DESC'
    ).fetchall()
    return render_template('base/viewDecks.html', decks=decks)


# Loads viewDecks page
@bp.route('/viewDecks', methods=('POST', ))
def viewDecksStoring():
    currentDecklist = request.form['currentDecklist']
    currentMage = request.form['currentMage']
    currentTitle = request.form['currentTitle']
    session['currentDecklist'] = currentDecklist
    session['currentMage'] = currentMage
    session['currentTitle'] = currentTitle
    db = get_db()
    decks = db.execute(
        'SELECT p.id, title, cards, mage, created, author_id, username'
        ' FROM deck p JOIN user u ON p.author_id = u.id'
        ' ORDER BY created DESC'
    ).fetchall()
    return render_template('base/viewDecks.html', decks=decks)


# Loads viewDecks page with specific arguments
@bp.route('/viewDecks', methods=('GET', 'POST'))
def back(currentDecklist, currentMage):
    if request.method == 'POST':
        currentDecklist = request.form['currentDecklist']
        currentMage = request.form['currentMage']
        return render_template('base/index.html', decklist=currentDecklist, mage=currentMage)
            

# Responds to buttons being pressed on main page
@bp.route('/', methods=('GET', 'POST'))
def indexModular():
    if request.method == 'POST':
        currentDecklist = request.form['currentDecklist']
        currentMage = request.form['currentMage']
        session['currentDecklist'] = currentDecklist
        session['currentMage'] = currentMage
        if request.form['submitButton'] == 'Register':
            username = request.form['username']
            password = request.form['password']
            db = get_db()
            error = None

            if not username:
                error = 'Username is required.'
            elif not password:
                error = 'Password is required.'

            if (len(username) > 30):
                error = 'Username cannot be longer than 30 characters.'

            if (len(password) > 1000):
                error = 'Password cannot be longer than 1000 characters.'

            if error is None:
                try:
                    db.execute(
                        "INSERT INTO user (username, password) VALUES (?, ?)",
                        (username, generate_password_hash(password)),
                    )
                    db.commit()
                except db.IntegrityError:
                    error = f"User {username} is already registered."
                else:
                    return redirect(url_for('base.indexReload'))

            flash(error)
            
        elif request.form['submitButton'] == 'Log In':
            username = request.form['username']
            password = request.form['password']
            db = get_db()
            error = None
            user = db.execute(
                'SELECT * FROM user WHERE username = ?', (username,)
            ).fetchone()

            if user is None:
                error = 'Incorrect username.'
            elif not check_password_hash(user['password'], password):
                error = 'Incorrect password.'

            if error is None:
                session.pop('user_id', default=None)
                session['user_id'] = user['id']
                return redirect(url_for('base.indexReload'))

            flash(error)
        
        elif request.form['submitButton'] == 'Log Out':
            session.pop('currentTitle', default=None)
            session.pop('user_id', default=None)
            return redirect(url_for('base.indexReload'))
                
        elif request.form['submitButton'] == 'Save':
            title = request.form['title']
            session['currentTitle'] = title
            error = None

            if not title:
                error = 'Title is required.'

            if (len(title) > 30):
                error = 'Title cannot be longer than 30 characters.'

            if error is not None:
                flash(error)
            else:
                db = get_db()
                db.execute(
                    'INSERT INTO deck (title, cards, mage, author_id)'
                    ' VALUES (?, ?, ?, ?)',
                    (title, currentDecklist, currentMage, g.user['id'])
                )
                db.commit()
                return redirect(url_for('base.indexReload'))
        elif request.form['submitButton'] == 'View Decks':
            db = get_db()
            decks = db.execute(
                'SELECT p.id, title, cards, mage, created, author_id, username'
                ' FROM deck p JOIN user u ON p.author_id = u.id'
                ' ORDER BY created DESC'
            ).fetchall()
            return render_template('base/viewDecks.html', decks=decks, decklist=currentDecklist, mage=currentMage)
  
    return redirect(url_for('base.indexReload'))

