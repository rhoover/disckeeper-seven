(() => {
  'use strict';

  // DOM Elements
  let chooseSection = document.querySelector('.choose');
  let chooseText = document.querySelector('.choose-text');
  // let roundsSection = document.querySelector('.rounds');
  let roundsWarning = document.querySelector('.roundhistory');
  let statsEncourage = document.querySelector('.stats');
  let roundsSectionDialogs = document.querySelectorAll('.course');
  let roundDialog = document.querySelector('.round-modal');
  let dialogContent = document.querySelector('.round-modal-content');
  let closeDialogButton = document.querySelector('.round-modal-close');
  let primaryPlayerObject;

  // round-detail dialog
  let roundModal = document.querySelector('.round-modal');
  let roundModalHeader = document.querySelector('.round-modal-header');
  let closeButton = document.querySelector('.round-modal-close');
  let holesSection = document.querySelector('.round-modal-holes');

  //initialize
  let roundsData = [];
  let courseNameArray = [];
  let courseMetaObject = {};
  // let dedupeMe;
  let dateOptions = {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  };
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

  let roundHistory = {

    init() {
      
      localforage.getItem('discIDB')
        .then((idbData) => {
          primaryPlayerObject = idbData;
          // primaryPlayerObject["belongsTo"] = idbData.id;

          roundHistory.getRounds(primaryPlayerObject);
        });
    }, // end init

    getRounds(primary) {

      fetch(`${baseURL}/api/existingRounds?id=${primary.id}`)
        .then(response => {
          return response.json();
        })
        .then(data => {
          
          if (data.length == 0) {

            statsEncourage.remove();
            // roundsSection.remove();
            chooseText.remove();
            chooseSection.remove();

            roundsWarning.innerHTML += `
              <p class="warning">You don't have any rounds saved yet,</p>
              <a href="/roundsetup.html" class="warning-link">Go ahead and start one!  ➤</a>
            `;
            
          } else {
          roundHistory.massageRoundsData(data.rounds);
          };
        });
    }, // end getRounds

    massageRoundsData(roundsData) {

      chooseText.remove();

      //sort by date
      roundsData.sort((a,b) => {
        return new Date(b.roundDate) - new Date(a.roundDate);
      });

      // dedupe
      let uniqueCourseNames = [
       ...new Map(roundsData.map(item => [item.courseID, item])).values()
      ];

      // all the rounds for each deduped course
      const coursesWithRounds = uniqueCourseNames.map(course => {
        const courseObj = { ...course, rounds: [] };

        roundsData.forEach(round => {
          if (round.courseID === course.courseID) {
            courseObj.rounds.push(round);
          }
        });

        return courseObj;
      });

      roundHistory.createCourseDetailElements(coursesWithRounds);

    }, // end massageRoundsData

    createCourseDetailElements(coursesWithRounds) {

      const html = coursesWithRounds.map(course => {
        
        // Generate the markup for each round inside this course
        const roundsHTML = course.rounds.map(round => `
          <div class="choose-item-round" data-roundid="${round.roundID}">
            <p>Date: ${round.roundDate || ''}</p>
            <p>Score:${round.score || ''}</p>
            <p>Throws:${round.throws || ''}</p>
          </div>
        `).join('');

        // Return the <details> element containing the summary and the rounds
        return `
          <details class="choose-item" name="choose-group">
            <summary class="choose-item-summary" data-courseid="${course.courseID}">
              <h2 class="choose-item-header">${course.courseName}</h2>
              <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 407 407" class="list-icon choose-item-svg"><path d="M386 92 204 274 21 92 0 113l204 203 203-203z"></path>
              </svg>
            </summary>
            <div class="choose-item-rounds">
              ${roundsHTML}
            </div>
          </details>
        `;
      }).join(''); // end html

      chooseSection.innerHTML = html;

      roundHistory.clickToSeeRound(coursesWithRounds);
    }, // end createCourseDetailElements

    clickToSeeRound(coursesWithRounds) {
      chooseSection.addEventListener('click', (event) => {
        // Find the clicked round card, even if the user clicked an inner <p> tag
        const roundEl = event.target.closest('.choose-item-round');
        
        // Ignore clicks outside of a round item (like clicking the <summary> header)
        if (!roundEl) return;

        // Grab the roundID from the clicked round
        const roundID = roundEl.dataset.roundid;

        // Traverse up to the parent <details> to find the sibling <summary>'s courseID
        const detailsEl = roundEl.closest('.choose-item');
        const courseID = detailsEl.querySelector('.choose-item-summary').dataset.courseid;

        // 1. Find the specific course
        const selectedCourse = coursesWithRounds.find(course => course.courseID === courseID);

        // 2. Find the round inside that course's rounds array
        const selectedRound = selectedCourse?.rounds.find(round => round.roundID === roundID);

        // Trigger your next action here (e.g., loadRoundDetails(courseID, roundID))
        roundHistory.createDialogContent(selectedRound);
      });
    }, // end clickToSeeRound

    createDialogContent(selectedRound) {

      const formatScore = (val) => (val > 0 ? `+${val}` : val === 0 ? '0' : val);

      const holesHTML = selectedRound.courseHoles.map(hole => `
        <div class="round-modal-hole" data-hole="${hole.holeNumber}">
          <div class="round-modal-hole-header">
            <p class="round-modal-hole-num">Hole ${hole.holeNumber}</p>
            <p class="round-modal-hole-par">Par ${hole.holePar}</p>
          </div>
          <p class="round-modal-hole-score">Score:  ${formatScore(hole.holeOverUnder)}</p>
          <p class="round-modal-hole-throws">Throws:  ${hole.holeThrows}</p>
          <p class="round-modal-hole-total"><span>Round So Far</span> <br />Score:  ${formatScore(hole.roundOverUnder)} Throws:  ${hole.roundThrows}</p>
        </div>
      `).join('');

      dialogContent.innerHTML = `
        <div class="round-modal-header">
          <h2>${selectedRound.courseName}<br />${selectedRound.roundDate}</h2>
          <p>Score: ${formatScore(selectedRound.score)}</p>
          <p>Throws: ${selectedRound.throws}</p>
        </div>
        ${holesHTML}        
      `;
      roundDialog.showModal();
      
      roundDialog.addEventListener('click', (event) => {
        if (event.target.closest = '.close') {
          roundDialog.close();
        };
      });
    } // end createDialogContent
  };

  roundHistory.init();
})();