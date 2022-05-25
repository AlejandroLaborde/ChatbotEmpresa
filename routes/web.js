const express = require('express');
const router = express.Router()
const { getQr } = require('../controllers/web')

router.use('/qr', getQr)

router.get('/', (req, res) => {
    res.redirect("/inicio")
})

router.get('/inicio', (req, res) => {
    res.sendFile('index.html', { root: './views' })
})

module.exports = router