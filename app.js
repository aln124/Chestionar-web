const express = require('express');
const expressLayouts = require('express-ejs-layouts');
const bodyParser = require('body-parser');
const cookieParser = require('cookie-parser');
const session = require('express-session');
const fs = require('fs');

const app = express();
const port = 6789;

app.set('view engine', 'ejs');

app.use(expressLayouts);
app.use(express.static('public'));

app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

app.use(cookieParser());

app.use(session({
    secret: 'secret123',
    resave: false,
    saveUninitialized: true
}));

// utilizatori
const utilizatori = [
    {
        utilizator: 'admin',
        parola: '1234',
        nume: 'Popescu',
        prenume: 'Ion'
    },
    {
        utilizator: 'alin',
        parola: 'pass',
        nume: 'Munteanu',
        prenume: 'Alin'
    }
];

// pagina principala
app.get('/', (req, res) => {
    res.render('index', {
        utilizator: req.session.utilizator
    });
});

// autentificare
app.get('/autentificare', (req, res) => {
    res.render('autentificare', {
        mesajEroare: req.cookies.mesajEroare || ''
    });
});

// verificare autentificare
app.post('/verificare-autentificare', (req, res) => {

    const username = req.body.utilizator;
    const parola = req.body.parola;

    const user = utilizatori.find(u =>
        u.utilizator === username &&
        u.parola === parola
    );

    if (user) {

        req.session.utilizator = {
            utilizator: user.utilizator,
            nume: user.nume,
            prenume: user.prenume
        };

        res.clearCookie('mesajEroare');
        res.redirect('/');
    }
    else {

        res.cookie('mesajEroare', 'Utilizator sau parola gresite!');
        res.redirect('/autentificare');
    }
});

// logout
app.get('/logout', (req, res) => {

    req.session.destroy(() => {
        res.redirect('/');
    });

});

// chestionar
app.get('/chestionar', (req, res) => {

    fs.readFile('intrebari.json', 'utf8', (err, data) => {

        if (err) {
            return res.send('Eroare la citirea fisierului');
        }

        const listaIntrebari = JSON.parse(data);

        res.render('chestionar', {
            intrebari: listaIntrebari,
            utilizator: req.session.utilizator
        });

    });

});

// rezultat chestionar
app.post('/rezultat-chestionar', (req, res) => {

    fs.readFile('intrebari.json', 'utf8', (err, data) => {

        if (err) {
            return res.send('Eroare la citirea fisierului');
        }

        const intrebari = JSON.parse(data);

        let scor = 0;

        intrebari.forEach((intrebare, index) => {

            if (Number(req.body[`raspuns${index}`]) === intrebare.corect) {
                scor++;
            }

        });

        res.render('rezultat-chestionar', {
            scor: scor,
            total: intrebari.length,
            utilizator: req.session.utilizator
        });

    });

});

app.listen(port, () => {
    console.log(`Serverul ruleaza la adresa http://localhost:${port}`);
});