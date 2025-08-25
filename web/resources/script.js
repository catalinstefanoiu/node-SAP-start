// Cross-Site Request Forgery (CSRF) protection 

// Obtine tokenul CSRF de la server. Necesar pentru cererile ce modif starea (POST, PUT, DELETE)
// App routerul web impune aceasta verificare
function fetchCsrfToken(callback) {
    // efectueaza o cerere Async JS and XML. Schimb de date cu serverul
      jQuery.ajax({
          url: '/myapp/users', // endpoint pentru obtinerea tokenului CSRF, catre care se face cererea
          type: 'HEAD', // cere doar headerul raspunsului CSRF. Obtin tokenul fara a prelua date.
          headers: { 'x-csrf-token': 'fetch' } // indica faptul ca se doreste obtinerea tokenului CSRF si sa returneze valoarea acestuia
        })
        .done(function(message, text, jqXHR) {
            // extrage tokenul CSRF din headerul raspunsului (x-csrf-token)
            // jqXHR este obiectul XMLHttpRequest, contine header-ele raspunsului
            // apeleaza direct callback-ul cu tokenul CSRF
          callback(jqXHR.getResponseHeader('x-csrf-token'))
        })
        .fail(function(jqXHR, textStatus, errorThrown) {
          alert('Error fetching CSRF token: ' + jqXHR.status + ' ' + errorThrown);
        });
    }

    function addNewUser(token) {
        // prelucreaza valoarea introdusa de utilizator folosind tokenul CSRF
        // 'jQuery('#name').val()' obține valoarea.
      var name = jQuery('#name').val() || '--';
      // Efectuează o nouă cerere AJAX, de data aceasta de tip POST.
      jQuery.ajax({
          url: '/myapp/users',
          type: 'POST',
          // 'contentType': Specifică tipul de media al datelor trimise în corpul cererii.
          // 'application/json' indică faptul că trimitem date în format JSON.
          headers: { 'x-csrf-token': token },
          contentType: 'application/json',
          // 'data': Datele care vor fi trimise în corpul cererii.
          // 'JSON.stringify()' convertește obiectul JavaScript '{ name: name }' într-un șir JSON (ex: '{"name":"John Doe"}').
          data: JSON.stringify({ name: name })
        })
        // apelata daca cererea a fost finalizata cu succes
        .done(function() {
          alert( 'success' );
          // Redirecționează browser-ul către ruta '/myapp/users'.
          // Aceasta va declanșa o cerere GET către backend, care va afișa lista actualizată de utilizatori.
          // Este o modalitate simplă de a "reîmprospăta" interfața utilizatorului după o modificare.
          window.location = '/myapp/users'
        })
        .fail(function(jqXHR, textStatus, errorThrown) {
          alert('Error adding new user: ' + jqXHR.status + ' ' + errorThrown);
        });
    }

    //functie apelata cand utilizatorul doreste sa adauge un nou utilizator (Add User)
    function addUser() {
        // Apelează funcția 'fetchCsrfToken'.
        // Ca argument, îi pasează funcția 'addNewUser'.
        // Aceasta înseamnă că 'addNewUser' va fi executată ca un callback,
        // DOAR după ce 'fetchCsrfToken' a reușit să obțină token-ul CSRF și să-l paseze.
        // Acest pattern este comun în programarea asincronă JavaScript.
      fetchCsrfToken(addNewUser);
    }