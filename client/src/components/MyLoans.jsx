import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { formatDate } from '../utils/formatDate'
import './../styles/booklist.css'
import './../styles/loans.css'
const base = import.meta.env.VITE_BASE_URL || '/'

const MyLoans = () => {
    const [loans, setLoans] = useState([])
    const [isLoggedIn, setIsLoggedIn] = useState(true)
    const [message, setMessage] = useState('')
    const [error, setError] = useState('')

    const fetchLoans = () => {
        fetch(base+'api/loans/me', {
            credentials: 'include'
        })
            .then(response => {
                if (response.status === 401) {
                    setIsLoggedIn(false)
                    return []
                }
                return response.json()
            })
            .then(data => setLoans(data))
            .catch(() => setError('Impossible de récupérer vos emprunts'))
    }

    useEffect(() => {
        fetchLoans()
    }, [])

    const handleReturn = async (loan) => {
        setMessage('')
        setError('')

        try {
            const response = await fetch(`${base}api/loans/${loan.id}/return`, {
                method: 'POST',
                credentials: 'include'
            })
            const data = await response.json()

            if (response.ok) {
                setMessage(`Retour de « ${loan.book.title} » enregistré.`)
                fetchLoans()
            } else {
                setError(data.message || 'Une erreur est survenue')
            }
        } catch (err) {
            setError('Une erreur est survenue')
        }
    }

    if (!isLoggedIn) {
        return <p>Vous devez être <Link to="/login">connecté</Link> pour voir vos emprunts.</p>
    }

    return (
        <div className="container">
            <h2>Mes emprunts</h2>
            {message && <p>{message}</p>}
            {error && <p className="error-message">{error}</p>}
            {loans.length > 0 ? (
                <table>
                    <thead>
                        <tr>
                            <th>Image</th>
                            <th>Titre</th>
                            <th>Emprunté le</th>
                            <th>Retour prévu</th>
                            <th>Rendu le</th>
                            <th>Statut</th>
                            <th>Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {loans.map(loan => (
                            <tr key={loan.id} className={loan.status === 'en retard' ? 'loan-overdue' : ''}>
                                <td><img className="book-image" src={loan.book.cover} alt={loan.book.title} /></td>
                                <td><Link to={`/book/${loan.book.id}`}>{loan.book.title}</Link></td>
                                <td>{formatDate(loan.borrowedAt)}</td>
                                <td>{formatDate(loan.dueDate)}</td>
                                <td>{formatDate(loan.returnedAt)}</td>
                                <td>{loan.status}</td>
                                <td>
                                    {!loan.returnedAt && (
                                        <button onClick={() => handleReturn(loan)}>Rendre</button>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            ) : (
                <p>Vous n'avez encore emprunté aucun livre.</p>
            )}
        </div>
    )
}

export default MyLoans
