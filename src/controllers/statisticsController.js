const statisticsService = require('../services/statisticsService')

async function show(req, res) {
    res.json(await statisticsService.getStatistics())
}

module.exports = { show }
