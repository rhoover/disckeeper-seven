
    buildChooseCourseSection(incomingData) {

      chooseSection.innerHTML = ``;

      incomingData.forEach((course) => {
        chooseSection.innerHTML += `
        <button class="button" course="${course.courseID}">${course.courseName} ➤</button>
        `;
      }); // end forEach()
      // roundHistory.manageRoundsList(roundsData);
    }, // end buildChooseCourseSection

    manageChooseCourseSectionButtons() {

      customElements.define('choose-section', class extends HTMLElement {
        constructor() {
          super();
        };
      
        handleEvent(event) {
          this[`on${event.type}`](event);
        };
      
        connectedCallback() {
          this.addEventListener('click', this);
        };
      
        onclick(event) {
          let courseChoiceClicked = event.target.getAttribute('course');

          // show the appropriate dialog
          roundsSectionDialogs.forEach((round) => {
            if (courseChoiceClicked == round.getAttribute('courseid')) {
              round.showModal();
            };
          });
        }; // end onclick()
      }); // end customElements.define()
    }, // end manageChooseCourseSectionButtons()

    // buildRoundsList(roundsData, dedupedData) {
    buildRoundsList(roundsData, dedupedData) {

      // first create each dialog in the section, depending on the data source
      if (dedupedData) { // more than one round
        createDOM(dedupedData);
      } else { // only one round
        createDOM(roundsData);
      };
      function createDOM(incomingRoundsData) {
        incomingRoundsData.forEach((course) => {
          roundsSection.innerHTML += `
          <course-component>
            <dialog class="course" courseid="${course.courseID}" coursename="${course.courseName}"></dialog>
          </course-component>
          `;
        });        
      };

      // then capture each dialog element in the section
      roundsSectionDialogs = document.querySelectorAll('.course');

      // then populate each dialog element for each course
      roundsSectionDialogs.forEach((course) => {
        course.innerHTML += `<button class="close">Close</button>`;
        roundsData.forEach((round) => {

          if (round.courseID === course.getAttribute('courseid')) {
            
            let dateReadable = new Date(round.roundDate).toLocaleDateString("en-US", dateOptions);
            // <p class="round-score"><span>Scored ${round.score}</span><br /><span>from</span><br /><span> ${round.throws} Throws</span></
            course.innerHTML += `
            <div class="round" roundid="${round.roundID}">
              <div class="round-header">
                <p class="round-header-name">${round.courseName}</p>
                <p class=round-header-date> ${dateReadable}</p>
              </div>
              <p class="round-score"><span>Score ${round.score}</span><br /><span>Throws: ${round.throws}</span></p>
              <button class="round-arrow" roundid="${round.roundID}">Details  ➤</button>
            </div>
          `;
          }; // end if
        }); // end roundsData forEach()
      }); // end courseTragets forEach()

      roundHistory.manageRoundsList(roundsData);

    }, // buildRoundsList

    manageRoundsList(roundsData) {

      customElements.define('course-component', class extends HTMLElement {
        // 'course-component' is each dialog for a particular course, containing it's multiple rounds to choose from and click "details"
        constructor() {
          super();
        };
      
        handleEvent(event) {
          this[`on${event.type}`](event);
        };
      
        connectedCallback() {
          this.addEventListener('click', this);
        };
      
        onclick(event) {

          let openCourseDialog = document.querySelector('[open].course');

          // close button closes dialog
          if (event.target.closest = '.close') {
            openCourseDialog.close();
          };

          // which button in the list of rounds was clicked
          let detailsClicked = event.target.getAttribute('roundid');

          // search the roundsData for the matching round
          roundsData.forEach((round) => {
            if (detailsClicked == round.roundID) {
              // send the data along
              roundHistory.roundDetail(round);
              // and close the dialog
              openCourseDialog.close();
            };
          }); // end forEach()
        }; // end onclick()
      }); // end customElements.define()
    }, // end manageRoundsList()

    roundDetail(round) {

      let holesArray = round.courseHoles;
      let dateReadable = new Date(round.roundDate).toLocaleDateString("en-US", dateOptions);

      // build DOM inside modal from data
      roundModalHeader.innerHTML = `<p>${round.courseName}</p> <p>${dateReadable}</p>`;

      holesArray.forEach((hole) => {
        holesSection.innerHTML += `
        <div class="round-modal-hole">
          <div class="round-modal-hole-header">
            <p>Hole ${hole.holeNumber}</p>
            <p>Par: ${hole.holePar}</p>
          </div>
          <div class="round-modal-hole-holedata">
            <p>Hole:</p>
            <p>Throws:  ${hole.holeThrows}</p>
            <p>Score:   ${hole.holeOverUnder == 0
            ? `Par`
            : `${hole.holeOverUnder}`
            }</p>
          </div>
          <div class="round-modal-hole-rounddata">
            <p>Round So Far:</p>
            <p>Throws:  ${hole.roundThrows}</p>
            <p>Score:   ${hole.roundOverUnder == 0
            ? `Par`
            : `${hole.roundOverUnder}`
            }
            </p>
          </div>
        </div>
      `;
      }); // end forEach()

      // show it now that it's been populated
      roundModal.showModal();

      // close button inside round modal
      closeButton.addEventListener('click', () => {
        roundModal.close();
        // clear out the section in case they want to look at another round of the same course
        holesSection.innerHTML = ``;
      });

    }, // end roundDetail()