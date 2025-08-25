const express = require('express');
const passport = require('passport'); //importa passport. middleware de autentificare
const bodyParser = require('body-parser') // parseaza corpul cererilor JSON
const xsenv = require('@sap/xsenv'); // importă modulul '@sap/xsenv'
// 'JWTStrategy' este o strategie de autentificare Passport.js pentru token-uri JWT.
const { createSecurityContext, requests, constants, TokenInfo, JWTStrategy } = require("@sap/xssec").v3;

const users = require('./users.json'); // incarca lista de utilizatori
const app = express();

// obține credențialele serviciului XSUAA (instanța 'nodeuaa') din variabilele de mediu.
const services = xsenv.getServices({ uaa:'nodeuaa' });

// 'JWTStrategy' folosește credențialele XSUAA obținute mai sus pentru a verifica
passport.use(new JWTStrategy(services.uaa));


app.use(bodyParser.json()); // permite parsarea corpului cererilor JSON
app.use(passport.initialize()); 
app.use(passport.authenticate('JWT', { session: false })); // aplica middleware-ul de autentificare passport

/*
 app.get('/', function (req, res, next) {
    res.send('Application user: ' + req.user.id);
});
*/

app.get('/users', function (req, res, next){
    // vf daca util autentif are scope ul Display
    var isAuthorized = req.authInfo.checkLocalScope('Display'); // vf JWT al util cont scope ul specificat
    if (isAuthorized) {
        res.status(200).json(users); // returneaza lista de utilizatori
    } else {
        res.status(403).send('Forbidden');
    }
});

app.post('/users', function (req, res, nex) {
    const isAuthorized = req.authInfo.checkLocalScope('Update');
    if (!isAuthorized) {
        res.status(403).send('Forbidden'); // daca nu are permisiunea ret eroare
    }

    var newUser = req.body; // preia utilizatorul din corpul cererii
    newUser.id = users.length; // seteaza id ul noului utilizator
    users.push(newUser); // adauga utilizatorul in lista
    res.status(201).json(newUser); // returneaza utilizatorul creat
}); 


const port = process.env.PORT || 3000;
app.listen(port, function () {
    console.log('myapp listening on port ' + port);
});