require('dotenv').config()
const express = require('express')
const path = require('path')
const cors = require('cors')
const { errorHandler, notFoundHandler } = require('./src/middlewares/error.middleware')

const app = express()
const PORT = process.env.PORT || 3000

app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}))

app.use(express.json())
app.use(express.urlencoded({ extended: true }))
app.use(express.static(path.join(__dirname, 'public')))

app.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'MessMitra API is running',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
  })
})

app.use('/api/auth', require('./src/modules/auth/auth.routes'))
app.use('/api/mess', require('./src/modules/mess/mess.routes'))
app.use('/api/plans', require('./src/modules/plans/plans.routes'))
app.use('/api/subscriptions', require('./src/modules/subscriptions/subscriptions.routes'))
app.use('/api/attendance', require('./src/modules/attendance/attendance.routes'))
app.use('/api/menu', require('./src/modules/menu/menu.routes'))
app.use('/api/delivery', require('./src/modules/delivery/delivery.routes'))
app.use('/api/reviews', require('./src/modules/reviews/reviews.routes'))
app.use('/api/holidays', require('./src/modules/holidays/holidays.routes'))
app.use('/api/upload', require('./src/modules/upload/upload.routes'))

app.use(notFoundHandler)
app.use(errorHandler)

app.listen(PORT, () => {
  console.log(`✓ MessMitra API running on http://localhost:${PORT}`)
  console.log(`✓ Health check: http://localhost:${PORT}/health`)
  console.log(`✓ Environment: ${process.env.NODE_ENV}`)
})