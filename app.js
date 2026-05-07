require("dotenv").config();
const path = require('path');
const express = require('express');
const mongoose = require('mongoose');
const indexRouter = require('./routes/index');
const errorController = require('./controllers/errorController');
const connectDatabase = require('./config/db');

const app = express();
const PORT = process.env.PORT || 3000;

app.locals.title = "Murgi Billing System";

connectDatabase();

app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');

app.use(express.static(path.join(__dirname, 'public')));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

app.use('/', indexRouter);

app.use(errorController.notFound);
app.use(errorController.serverError);

app.listen(PORT, () => {
  console.log(`Server started on http://localhost:${PORT}`);
});
