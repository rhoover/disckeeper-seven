(() => {
  'use strict';

  // grab the DOM elements
  let createPlayerForm = document.querySelector('.form');
  let submitButton = document.querySelector('.form-submit');

  let successDialog = document.querySelector('[dialog="success"]');
  let existsDialog = document.querySelector('[dialog="exists"]');

  let existsButton = document.querySelector('.exists-button');
  let successButton = document.querySelector('.success-button');

  // initialize
  let playerObject = {};
  let form = document.querySelector('.form');
  let baseURL;

  // development vs production URL
  switch (window.location.hostname) {
    case 'localhost':
      baseURL = 'http://localhost:8443'
    break;
    case 'discscoring.com':
      baseURL = 'https://discscoring.com:8443'
    break;
    default:
    break;
  };

  // on to the show
  let createNewPlayer = {

    init() {
      localforage.getItem('discIDB')
        .then((idbData) => {
          playerObject.belongsTo = idbData.id;
          createNewPlayer.createPlayerObject(playerObject);
        });
    }, // end init

    createPlayerObject(playerObject) {
      submitButton.addEventListener('click', (event) => {
        event.preventDefault();

        // testing all fields filled in
        let isValid = true;
        const requiredFields = form.querySelectorAll('[required]');

        requiredFields.forEach(field => {
          if (!field.value) {
            isValid = false;
            // Optionally, add a visual cue for the user
            field.style.border = '1px solid red';
          } else {
            field.style.border = '1px solid transparent';
          };
        });
        if (!isValid) {
          event.preventDefault(); // Prevent form submission
          alert('Please fill in all required fields.');
          return;
        };

        // collect from form
        let createNameFirst = form.querySelector('#playerNameFirst').value;
        let createNameLast = form.querySelector('#playerNameLast').value;

        // create course id
        function generateFastHash(str) {
          let hash = 5381;
          for (let i = 0; i < str.length; i++) {
            hash = (hash * 33) ^ str.charCodeAt(i);
          }
          return (hash >>> 0).toString(16); // Returns a deterministic unsigned hex string
        };
        let hashBase = createNameFirst + createNameLast;
        let hashID = generateFastHash(hashBase);

        // create full player object
        playerObject.nameFirst = createNameFirst;
        playerObject.nameLast = createNameLast;
        playerObject.dateCreated = new Date().toLocaleDateString('en-US');
        playerObject.id = hashID;
        playerObject.coursesPlayed = [];
        
        createNewPlayer.checkExistingPlayers(playerObject)
      }); // end addEventListener
    }, // end createPlayerObject

    checkExistingPlayers(playerObject) {
      fetch(`${baseURL}/api/checkPlayers?id=${playerObject.id}`)
        .then(response => {
          return response.json();
        })
        .then(data => {
          if (data.message == 'cant') {
            createNewPlayer.dialogBehavior(existsDialog, playerObject);
          };
          if (data.message == 'ok') {
            createNewPlayer.createNewPlayer(playerObject);
          };
        })
    }, // end checkExistingPlayers

    createNewPlayer(playerObject) {      
      fetch(`${baseURL}/api/createPlayer`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
        },
        body: JSON.stringify(playerObject)
      })
      .then(response => {
        return response.json();
      })
      .then(data => {
        if (data.message == 'success') {
          createNewPlayer.dialogBehavior(successDialog, playerObject);
        }
      })
    },

    dialogBehavior(whichDialog, playerObject) {

      whichDialog.querySelector('.name').innerText = `${playerObject.nameFirst} ${playerObject.nameLast}`;        
      
      whichDialog.showModal();

      successButton.addEventListener('click', () => {
        // then clear out modal
        createPlayerForm.reset();
        whichDialog.close();
        location.reload();
      });

      existsButton.addEventListener('click', () => {
        // then clear out modal
        createPlayerForm.reset();
        whichDialog.close();
        location.reload();
      });
    }, // end dialogBehavior

  }; // end createNewPlayer

  createNewPlayer.init();
})();