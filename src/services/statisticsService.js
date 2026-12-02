const bookRepository = require('../repositories/bookRepository')
const userRepository = require('../repositories/userRepository')

async function getStatistics() {
    const [totalBooks, totalUsers] = await Promise.all([bookRepository.count(), userRepository.count()])
    return { total_books: totalBooks, total_users: totalUsers }
}

module.exports = { getStatistics }
