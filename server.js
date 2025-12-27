// const express = require('express')
import express from 'express'
import AuthRouter from './src/routes/auth.route.js'//' ../routes/ auth.route.js'
import userRouter from './src/routes/user.route.js'
import followRouter from './src/routes/follow.route.js'
export const app = express()
const port = 3000

//supaya bisa membaca inputan format json
app.use(express.json())

app.use('/api/auth',AuthRouter)
app.use('/api/user',userRouter)
app.use('/api/follow',followRouter)
app.listen(port, () => {
  console.log(`server running  on port ${port}`)
})