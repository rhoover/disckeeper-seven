(() => {
  'use strict';

  // get DOM elements
  // error modal
  let noCoursesModal = document.querySelector('.modal-nocourse');

  // where to create lists
  let insertCoursesHere = document.querySelector('.modal-courses-list');
  let insertPlayersHere = document.querySelector('.modal-players-list');

  // courses modal
  let coursesModal = document.querySelector('.modal-courses');
  let coursesFooter = document.querySelector('.modal-courses-footer');

  // players modal
  let playersModal = document.querySelector('.modal-players');
  let playersFooter = document.querySelector('.modal-players-footer');

  // success modal
  let successDialog = document.querySelector('.modal-success');

  //main display buttons
  let chooseCourseButton = document.querySelector('[rh-button="courses"]');
  let morePlayersButton = document.querySelector('[rh-button="players"]');
  let submitButton = document.querySelector('[goscore]');
  let successButton = document.querySelector('.button-success');

  // main display boxes
  let courseDisplaySlot = document.querySelector('.selections-course');
  let playerDisplaySlot = document.querySelector('.selections-players');

  // where to insert error message
  let errorMessage = document.querySelector('.selections-course-error');

  // where to place players names, starting with primary player
  let playersDisplay = document.querySelector('.selections-players');

  // main DOM element
  let mainElement = document.querySelector('.roundsetup');

  // initialize
  let availablePlayers;
  let availableCourses;
  let chosenPlayers = [];
  let chosenCourse = {};
  let finalData = {};
  let primaryPlayerObject;
  let baseURL;
  let formCourseData
  let formCourseID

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

  let roundSetup = {

    init() {
 
      localforage.getItem('discIDB')
        .then((idbData) => {

          // inject owner name into DOM
          playersDisplay.innerText = idbData.nameFirst;

          // send owner data down
          roundSetup.getPlayers(idbData);
        });

      // interactive buttons, wow!
      chooseCourseButton.addEventListener('click', () => {
        coursesModal.showModal();
      });
      morePlayersButton.addEventListener('click', (event) => {
        playersModal.showModal();
      });
    }, // end init

    getPlayers(primaryPlayer) {

      fetch(`${baseURL}/api/existingPlayers?id=${primaryPlayer.id}`)
        .then(response => {
          return response.json();
        })
        .then(data => {
          availablePlayers = data;
          roundSetup.getCourses(availablePlayers, primaryPlayer);
        }); // end fetch thens
    }, // end getPlayers

    getCourses(availablePlayers, primaryPlayer) {
      fetch(`${baseURL}/api/existingCourses?id=${primaryPlayer.id}`)
        .then(response => {
          return response.json();
        })
        .then(data => {
          availableCourses = data;          
          
          roundSetup.assembleData(availableCourses, availablePlayers, primaryPlayer);
        });
    }, // end getCourses

    assembleData(availableCourses, availablePlayers, primaryPlayer) {
      roundSetup.buildModals(availableCourses, availablePlayers, primaryPlayer);
    }, // end assembleData

    buildModals(availableCourses, availablePlayers, primaryPlayer) {

      //////////////
      // first build the choose course modal
      /////////////

      const courses = availableCourses.courses;
      courses.forEach(function(course) {
        insertCoursesHere.innerHTML += `
          <label class="modal-courses-item">
            ${course.courseName}
            <input type="radio" name="course" value="${course.courseID}" />
          </label>
        `;
      }); // end for loop

      // send it along
      // roundSetup.manageCoursesModal(courses);

      //////////////
      // second build the choose players modal
      /////////////

      const players = availablePlayers.players;
      // build the list
      players.forEach((player) => {
        insertPlayersHere.innerHTML += `
          <label class="modal-players-item">
            ${player.nameFirst} ${player.nameLast}
            <input type="checkbox" name="player" value="${player.id}"/>
          </label>
        `;
      });

      // add primary player to chosenPlayers array
      chosenPlayers.push(primaryPlayer);
      
      // just in case no further players are chosen
      // localforage.setItem('chosenPlayers', chosenPlayers);

      // send it along
      // roundSetup.managePlayersModal(availablePlayers);
      roundSetup.manageModals(availableCourses, availablePlayers, chosenPlayers);

    }, // end buildModals

    manageModals(availableCourses, availablePlayers, chosenPlayers) {
      finalData.players = chosenPlayers;
      
      mainElement.addEventListener('click', (event) => {

      //////////////
      // first manage the choose course modal
      /////////////
      if (event.target.closest('.modal-courses-footer')) {

        // form data collection
        formCourseData = new FormData(insertCoursesHere);
        formCourseID = formCourseData.get('course');
        
        chosenCourse = availableCourses.courses.find(x => x.courseID === formCourseID);

        // which "button" was clicked
        let action = event.target.getAttribute('action');
        switch (action) {
          case 'close':
            coursesModal.close();
          break;
          case 'save':

            // add some meta info of the round to course object
            let newRoundID = Math.random().toString(36).substring(2,11);
            newRoundID.toString();
            
            chosenCourse.roundID = newRoundID;
            chosenCourse.roundDate = new Date().toLocaleDateString('en-US');

            // then save to localstorage
            // localforage.setItem('chosenCourse', chosenCourseObject);

            // then add to main screen
            courseDisplaySlot.innerHTML = `${chosenCourse.courseName}`;
            // then remove error message if it's visible
            let errorShow = document.querySelector('.selections-course-error');
            errorShow.classList.remove('selections-course-error-show');

            finalData.course = chosenCourse;

            // then close modal
            coursesModal.close();
          break;
          default:
            break;
        }; // end switch
      }; // end if courses odal

      //////////////
      // second manage the choose players modal
      /////////////
      if (event.target.closest('.modal-players-footer')) {

        // grabbing all the playerCheckboxes
        // bc they were created post-load
        let playerCheckboxes = document.querySelectorAll("input[type='checkbox']");

        // which "button" was clicked
        let action = event.target.closest('svg').getAttribute('action');

        switch (action) {
          case 'close':
            playersModal.close();
          break;
          // the big kahuna
          case 'save':

            // find the players from the checked boxes nodeList
            for (let i = 0; i < playerCheckboxes.length; i++) {

              // test state of playerCheckboxes
              if (playerCheckboxes[i].checked == true) {

                // create the data
                let checkedPlayerID = playerCheckboxes[i].value;
                let checkedPlayerObject = availablePlayers.players.find(x => x.id === checkedPlayerID);
  
                // push checked player into the array
                chosenPlayers.push(checkedPlayerObject);
              } else { // find the players from the un-checked boxes

                // create the data
                let unCheckedPlayerID = playerCheckboxes[i].value;
                let unCheckedPlayerObject = availablePlayers.players.find(x => x.playerID === unCheckedPlayerID);
                
                // remove un-checked player from array
                chosenPlayers.forEach((item, index) => {
                  if (item.playerID == unCheckedPlayerID) {
                    chosenPlayers.splice(index, 1);
                  };
                });
                
              }; // end if-else
            }; // end for...

            // just in case there's any duplication due to monkey running
            chosenPlayers = chosenPlayers.filter((obj, index) => {
              return index === chosenPlayers.findIndex(o => obj.id === o.id)
            });
           
            // clearing display slot for re-populating
            playerDisplaySlot.innerText = ''
            // update players display slot on page with accurate list of players
            chosenPlayers.forEach((item) => {
                playerDisplaySlot.innerText += ` ${item.nameFirst }`;
            });
            
            finalData.players = chosenPlayers;
            // then save to localStorage
            // localforage.setItem('chosenPlayers', chosenPlayers);
            // then close modal
            playersModal.close();
          break; // end big kahuna
          default:
          break;
        }; // end switch
        
      }; // end if players modal
    }); // end event listener
    

      roundSetup.finalDataSubmit(finalData);
    }, // end manageModals

    finalDataSubmit(finalData) {
      submitButton.addEventListener('click', (event) => {
        event.preventDefault();
        let players = finalData.players;
        let course = finalData.course;
        
        for (let i = 0; i < players.length; i++) {
          // add course meta for round saves
          players[i].courseName = course.courseName;
          players[i].courseID = course.id;
          // add course holes for scorekeeping purposes
          players[i].courseHoles = course.courseHoles;
        }; // end for loop
        localforage.setItem('baseRoundData', finalData);

        successDialog.showModal();
      }); // end event listener

      successButton.addEventListener('click', (event) => {
        event.preventDefault();
        successDialog.close();
        // off to the show
        setTimeout(() => {
          window.location.href = '/roundscoring.html';
        }, 500);
      }); // end eveent listener
    } // end finalDataSubmit
  }; // end roundSetup

  roundSetup.init();

})();