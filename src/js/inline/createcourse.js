(() => {
  'use strict';

// grab the DOM elements
let createCourseForm = document.querySelector('.form');
let formInput = createCourseForm.querySelector('.form-input-text');
let clearButton = createCourseForm.querySelector('.form-input-button');
let formResponseSection = document.querySelector('.form-response');

let existsDialog = document.querySelector('.exists');
let existsText = document.querySelector('.exists-text');
let existsDialogButton = document.querySelector('.exists-button');

let successDialog = document.querySelector('.success');
let successText = document.querySelector('.success-text');
let successDialogButton = document.querySelector('.success-button');

// initialize
let courseObject = {};
let holesArray = [];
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

let createNewCourse = {

  init() {

    localforage.getItem('discIDB')
      .then((idbData) => {
        createNewCourse.createCourse(idbData.id);
      });
    }, // end init

  // this is all on page, creating the course object
  createCourse(courseOwner) {

    // deal with the input field with it's clear button
    if (formInput.value === '') {
      clearButton.style.display = 'none';
    };

    formInput.addEventListener('input', () => {
      if (formInput.value !== '') {
        clearButton.style.display = 'inline-block'; // or 'block', depending on layout
      } else {
        clearButton.style.display = 'none';
      };
    });

    clearButton.addEventListener('click', () => {
        textInput.value = '';
        clearButton.style.display = 'none';
    });

    // then deal with the entire form stuff
    formResponseSection.addEventListener('click', (event) => {
      event.preventDefault();
  
      // which button did we click?
      let whichButton = event.target.getAttribute('value');
  
      // first build  the course object
      courseObject.courseName = createCourseForm.querySelector('#courseName').value;
  
      let holeNumbers = createCourseForm.querySelector('input[name="holeradio"]:checked').value;
      let holesLengthNumber = parseInt(holeNumbers, 10);
      courseObject.courseLength = holesLengthNumber;
  
      courseObject.roundsScored = 0;
      courseObject.courseCreated = new Date().toLocaleDateString('en-US');
      courseObject.belongsTo = courseOwner;
  
      // create course id
      function generateFastHash(str) {
        let hash = 5381;
        for (let i = 0; i < str.length; i++) {
          hash = (hash * 33) ^ str.charCodeAt(i);
        }
        return (hash >>> 0).toString(16); // Returns a deterministic unsigned hex string
      };
      let hashBase = courseOwner + courseObject.courseName;
      let hashID = generateFastHash(hashBase);
      
      // assign course id
      courseObject.id = hashID;

      // then build the courseHoles array, i.e. each hole
      holesArray.length = courseObject.courseLength;
      for (let i = 0; i < holesArray.length; i++) {
        holesArray[i] = {
          holeNumber: 1 + i,
          holePar: 3,
          holeThrows: 0,
          holeOverUnder: 0,
          roundOverUnder: 0,
          roundThrows: 0
        };
      };
      courseObject.courseHoles = holesArray;

      // createNewCourse.dealWithSubmitButtons(courseObject, whichButton);
      createNewCourse.checkExistingCourses(courseObject, whichButton);
    }); // end eventListener
  }, // end createCourse

  checkExistingCourses(courseObject, whichButton) {
    console.log(courseObject);
    
    fetch(`${baseURL}/api/checkCourses?id=${courseObject.id}`)
    .then(response => {
      return response.json()
    })
    .then(data => {
      if (data.message == 'exists') {
        existsText.textContent = `${courseObject.courseName} already exists.`
        existsDialog.showModal();

        existsDialogButton.addEventListener('click', (event) => {
          existsDialog.close();
          location.reload();
        });
      };
      if (data.message == 'goodToGo') {
        createNewCourse.dealWithSubmitButtons(courseObject, whichButton);
      };
    });
  },

  dealWithSubmitButtons(courseObject, whichButton) {

    function whatToDo(whichButton) {
      switch (whichButton) {
        case 'samepar':
          createNewCourse.newCourseStorage(courseObject);
        break;
        case 'differentpar':
          createNewCourse.goToAdjustPars(courseObject);
        break;      
        default:
        break;
      };  
    };
    whatToDo(whichButton);
  }, // end dealWithSubmitButtons

  newCourseStorage(courseObject) {
    
    fetch(`${baseURL}/api/createCourse`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
        },
        body: JSON.stringify(courseObject)
    })
    .then(response => {
      return response.json();
    })
    .then(data => {
        console.log(data);
      if (data.message == 'success') {
        successText.innerHTML = `${courseObject.courseName} has been created!`;
        successDialog.showModal();
        successDialogButton.addEventListener('click', () => {
          successDialog.close();
          createCourseForm.reset();
        });
      };     
      if (data.message == 'exists') {
        existsText.innerHTML = `${courseObject.courseName} already exists!`;
        existsDialog.showModal();
        existsDialogButton.addEventListener('click', () => {
          existsDialog.close();
          createCourseForm.reset();
        });
      };
    });
  }, // end newCourseStorage

  goToAdjustPars(courseObject) {
    // temporarily store here so next page can grab it
    let newCourseJSON = JSON.stringify(courseObject);
    sessionStorage.setItem("course", newCourseJSON);
    setTimeout(() => {
      window.location.href = '/adjustpars.html';
    }, 500);
  } // end goToAdjustPars
}; // end createNewCourse

createNewCourse.init();
})();