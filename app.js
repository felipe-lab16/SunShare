require('dotenv').config();
const express = require('express');
const session = require('express-session');
const path = require('path');

const app = express();

// Views (EJS)
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Formulários, arquivos estáticos e sessão de login
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));
app.use(session({
  secret: process.env.SESSION_SECRET || 'sunshare',
  resave: false,
  saveUninitialized: false
}));

// Deixa o usuário logado disponível em todas as views
app.use((req, res, next) => {
  res.locals.usuario = req.session.usuario || null;
  // Mensagem de sucesso/erro guardada pelo controller antes de um redirect
  res.locals.flash = req.session.flash || {};
  delete req.session.flash;
  next();
});

// Rotas
app.use('/', require('./routes/contaRoutes'));
app.use('/consumidor', require('./routes/consumidorRoutes'));
app.use('/gerador', require('./routes/geradorRoutes'));
app.use('/', require('./routes/comumRoutes'));

// Página não encontrada
app.use((req, res) => res.status(404).send('Página não encontrada'));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`SunShare em http://localhost:${PORT}`));