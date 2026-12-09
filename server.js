// server.js
const express = require('express')
/////////////

const dotenv = require('dotenv')
dotenv.config()
const mongoose = require('mongoose')

const methodOverride = require('method-override')

mongoose.connect(process.env.MONGODB_URI).catch((error) => {
    console.log('MongoDB connection error:', error.message)
})

mongoose.connection.on('connected', () => {
    console.log(`Connected to MongoDB ${mongoose.connection.name} 🥭`)
})

///////////
const morgan = require('morgan')
const app = express()
const Fruit = require('./models/fruit.js')

app.use(morgan('dev'))
// can interperet our form data
app.use(express.urlencoded({ extended: false }))

app.use(express.static('public'))
app.use(methodOverride('_method'))

const fruits = [];

app.get('/', (req, res) => {
    res.render('home.ejs')
})

app.get('/fruits/new', (req, res) => {
    res.render('fruits/new.ejs')
})

app.post('/fruits', async (req, res) => {

    if (req.body.isReadyToEat === 'on') {
        req.body.isReadyToEat = true
    } else {
        req.body.isReadyToEat = false
    }

    const createdFruit = await Fruit.create(req.body)
    console.log(Fruit)
    res.redirect('/fruits')
})

app.get('/fruits', async (req, res) => {
    const allFruits = await Fruit.find({})
    console.log(allFruits)
    res.render('fruits/index.ejs', {
        fruits: allFruits
    })
})

app.get('/fruits/:fruitId', async (req, res) => {
    const foundFruit = await Fruit.findById(req.params.fruitId)
    console.log('req.params: ', req.params.fruitId)
    console.log('foundFruit: ', foundFruit)
    res.render('fruits/show.ejs', {
        fruit: foundFruit
    })
})

app.delete('/fruits/:fruitId', async (req, res) => {
  await Fruit.findByIdAndDelete(req.params.fruitId)
  res.redirect('/fruits')
})
app.get('/fruits/:fruitId/edit', async (req, res) => {
  const foundFruit = await Fruit.findById(req.params.fruitId)
  res.render('fruits/edit.ejs', { fruit: foundFruit })
})

// app.put('/fruits/:fruitId', (req, res) => {
//   console.log(req.body)
//   res.send(`Edited fruit: ${req.params.fruitId}`)
// })

app.put('/fruits/:fruitId', async (req, res) => {
  if (req.body.isReadyToEat === 'on') {
    req.body.isReadyToEat = true
  } else {
    req.body.isReadyToEat = false
  }

  await Fruit.findByIdAndUpdate(req.params.fruitId, req.body)
  res.redirect(`/fruits/${req.params.fruitId}`)
})


app.listen(3000, () => {
    console.log('Listening on port 3000')
})