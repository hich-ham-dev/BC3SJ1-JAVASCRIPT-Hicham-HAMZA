const BODY_PARSER_MESSAGES = {
    'entity.too.large': 'Requête trop volumineuse',
    'entity.parse.failed': 'JSON invalide',
}

function errorHandler(err, req, res, next) {
    const status = err.status || 500

    if (status >= 500) {
        console.error(err)
    }

    res.status(status).json({
        message: status >= 500 ? 'Erreur serveur' : BODY_PARSER_MESSAGES[err.type] ?? err.message,
    })
}

module.exports = errorHandler
