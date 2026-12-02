import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { formatDate } from '../../utils/formatDate';
const base = import.meta.env.VITE_BASE_URL || '/'

const BookDetails = () => {
    const { bookId } = useParams()
    const navigate = useNavigate()
    const [book, setBook] = useState(null)
    const [userRole, setUserRole] = useState('')
    const [message, setMessage] = useState('')
    const [error, setError] = useState('')

    const fetchBook = () => {
        fetch(`${base}api/books/${bookId}`, {
            credentials: 'include'
        })
            .then(response => response.ok ? response.json() : null)
            .then(data => setBook(data))
            .catch(error => console.error('Erreur:', error));
    }

    useEffect(() => {
        fetchBook()

        fetch(base+'api/users/user-role', {
            credentials: 'include'
        })
            .then(response => response.json())
            .then(data => setUserRole(data.role))
            .catch(error => setUserRole('Guest'));
    }, [bookId]);

    const handleBack = () => {
        navigate('/books');
    };

    const handleEdit = () => {
        navigate(`/edit_book/${bookId}`);
    };

    const handleDelete = async () => {
        if (!window.confirm(`Supprimer « ${book.title} » ?`)) {
            return
        }
        setMessage('')
        setError('')

        try {
            const response = await fetch(`${base}api/books/${bookId}`, {
                method: 'DELETE',
                credentials: 'include'
            })

            if (response.ok) {
                navigate('/books')
            } else {
                const data = await response.json()
                setError(data.message || 'Une erreur est survenue')
            }
        } catch (err) {
            setError('Une erreur est survenue')
        }
    };

    const handleBorrow = async () => {
        setMessage('')
        setError('')

        try {
            const response = await fetch(base+'api/loans', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ bookId: book.id }),
                credentials: 'include'
            })
            const data = await response.json()

            if (response.ok) {
                setMessage(`Livre emprunté ! À rendre au plus tard le ${formatDate(data.dueDate)}.`)
                fetchBook()
            } else {
                setError(data.message || 'Une erreur est survenue')
            }
        } catch (err) {
            setError('Une erreur est survenue')
        }
    }

    if (!book) {
        return <p>Livre non trouvé</p>;
    }

    const isLoggedIn = Boolean(userRole) && userRole !== 'Guest'

    return (
        <div className="container">
            <div className="details">
                <h3>{book.title}</h3>
                <img className="book-image" src={book.cover} alt={book.title} />
                <p>Auteur : {book.author}</p>
                <p>Année de publication : {book.publicationDate}</p>
                <p>ISBN : {book.isbn}</p>
                <p>URL de l'image : {book.cover}</p>
                <p>Statut : {book.status}</p>
            </div>
            {message && <p>{message}</p>}
            {error && <p className="error-message">{error}</p>}
            <div className="back-button">
                <button onClick={handleBack}>Retour à la liste des livres</button>
                {isLoggedIn && book.status === 'disponible' && (
                    <button onClick={handleBorrow}>Emprunter</button>
                )}
                {userRole === 'admin' && (
                    <>
                        <button onClick={handleEdit}>Modifier le livre</button>
                        <button onClick={handleDelete}>Supprimer le livre</button>
                    </>
                )}
            </div>
        </div>
    );
};

export default BookDetails