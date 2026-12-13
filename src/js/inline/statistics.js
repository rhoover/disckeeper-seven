(() => {
  'use strict';

  // grab DOM elements
  let mainElement = document.querySelector('.statistics');
  let courseItemsSection = document.querySelector('.courses');
  let noRounds = document.querySelector('.courses-wait');

  // course data modal
  let courseDialog = document.querySelector('.course');
  let courseDialogHeader = document.querySelector('.course-header');
  let courseDialogChart = document.querySelector('.course-chart');
  let closeCourseModal = document.querySelector('.course-close');

  // holes data modal
  let holesDialog = document.querySelector('.holes');
  let holesDialogHeader = document.querySelector('.holes-header');
  let holesDialogChart = document.querySelector('.holes-chart');
  let closeHolesModal = document.querySelector('.holes-close');

  // initialize
  let roundsData = [];
  let buttonChoice = '';
  let courseRounds = [];
  let overAllScore = [];
  let minMaxAvgScore = [];
  let playerScoring = [];
  let holeThrowsArray;
  let minMaxAvgHole = [];
  let holeIDArray = [];
  let holeChartData = [];
  let insideNewData = [];
  let bestScore = null;
  let worstScore = null;
  let averageScore = null;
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

  let stats = {

    init() {
      
      localforage.getItem('discIDB')
        .then((idbData) => {
          let primaryPlayerObject = idbData;
          primaryPlayerObject["belongsTo"] = idbData._id;

          stats.getRounds(primaryPlayerObject);
        });
      }, // end init

    getRounds(primary) {

    fetch(`${baseURL}/api/existingRounds?id=${primary.id}`)
      .then(response => {
        return response.json();
      })
      .then(data => {
        noRounds.remove();
        if (data.length == 0) {

          noRounds.innerHTML += `
            <p class="warning">You don't have any rounds saved yet,</p>
            <a href="/roundsetup.html" class="warning-link">Go ahead and start one!  ➤</a>
          `;
          
        } else {
        stats.massageRoundsData(data.rounds);
        };
      });
    }, // end getRounds

    massageRoundsData(roundsData) {
      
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
      
      //new course countsconst
      const roundCounts = Object.fromEntries(
        coursesWithRounds.map(course => [course.courseName, course.rounds?.length ?? 0])
      );

      stats.createDetailElements(coursesWithRounds, roundCounts);
    }, // end buildDOMList

    createDetailElements(coursesWithRounds) {

      const fragment = document.createDocumentFragment();

      coursesWithRounds.forEach(course => {
        const details = document.createElement('details');
        const summary = document.createElement('summary');

        details.name = "stats-group";

        const count = course.rounds?.length ?? 0;
        const roundLabel = count === 1 ? 'round' : 'rounds';
        summary.textContent = `${course.courseName} — ${count} ${roundLabel}`;

        let svgArrow = ` <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 407 407" class="list-icon choose-item-svg"><path d="M386 92 204 274 21 92 0 113l204 203 203-203z"></path>
              </svg>`;
        summary.insertAdjacentHTML('beforeend', svgArrow);

        // Create the wrapper div inside <details>
        const buttonWrapper = document.createElement('div');
        buttonWrapper.classList.add('buttons');

        // Create "Hole Statistics" button
        const holeStatsBtn = document.createElement('button');
        holeStatsBtn.type = 'button';
        holeStatsBtn.textContent = 'Hole Statistics';
        holeStatsBtn.dataset.courseId = course.courseID;
        holeStatsBtn.dataset.dialog = "holes";

        // Create "Course Statistics" button
        const courseStatsBtn = document.createElement('button');
        courseStatsBtn.type = 'button';
        courseStatsBtn.textContent = 'Course Statistics';
        courseStatsBtn.dataset.courseId = course.courseID;
        courseStatsBtn.dataset.dialog = "course";

        // Assemble the elements
        buttonWrapper.append(holeStatsBtn, courseStatsBtn);
        details.append(summary, buttonWrapper);
        fragment.appendChild(details);
      });

      courseItemsSection.appendChild(fragment);

      stats.chooseWhichDialog(coursesWithRounds)
    }, // end createDetailElements

    chooseWhichDialog(coursesWithRounds) {

      courseItemsSection.addEventListener('click', (event) => {
        
        const button = event.target.closest('button');

        // 2. STOP HERE if the user clicked <summary>, whitespace, or anything else
        if (!button || !courseItemsSection.contains(button)) return;

        // 2. Read the data attributes (adjust property names to match your HTML)
        const buttonData = {...button.dataset};
        
        // 3. Find the matching course object from your array
        const selectedCourse = coursesWithRounds.find(c => c.courseID === buttonData.courseId);

        buttonChoice = buttonData.dialog;
        switch (buttonChoice) {
          case 'course':
            courseDialog.showModal();
            stats.buildCourseData(selectedCourse);
          break;
          case 'holes':
            holesDialog.showModal();
            stats.buildHoleData(selectedCourse);
          break;
          default:
            break;
        };
        
      });
    }, // end clickToSeeDialog

    buildCourseData(selectedCourse) {
      courseRounds = selectedCourse.rounds;
      
      for (let i = 0; i < courseRounds.length; i++) {
        // for now, there's only one player
        overAllScore.push(courseRounds[i].score);
      };

      // build the min-max-avg for the overall course score
      bestScore = Math.min(...overAllScore);
      worstScore = Math.max(...overAllScore);
      averageScore = overAllScore.reduce((a,b) => a + b) / overAllScore.length;
      // round down to nearest integer
      let gridAverageScore = Math.floor(Number(averageScore));
      // restrict to one decimal place
      let realAverageScore = parseFloat(gridAverageScore.toFixed(1));

      minMaxAvgScore.push(bestScore, worstScore, realAverageScore);
      
      stats.buildCourseGraph(minMaxAvgScore);
    }, // end buildCourseData

    buildHoleData(selectedCourse) {
      courseRounds = selectedCourse.rounds;

      // clean out first before starting the data manipulation below
      minMaxAvgHole = [];
      holeChartData = [];
      holeIDArray = [];
      playerScoring = [];
      holeThrowsArray = [];

      // setting to be length of course
      holeThrowsArray = Array(courseRounds[0].courseHoles.length).fill(0).map(() => []);

      // chosenCourseName = courseRounds[0].courseName;

      for (let i = 0; i < courseRounds.length; i++) {
        playerScoring.push(courseRounds[i].courseHoles);
      };

      // this replaces the nested for... loop
      holeThrowsArray = playerScoring[0].map((_, holeIndex) =>
        playerScoring.map(round => round[holeIndex].holeThrows)
      );      

      // build the min-max-avg for each hole
      for (let i = 0; i < holeThrowsArray.length; i++) {
        // first the math
        let minNumber = Math.min(...holeThrowsArray[i]);
        let maxNumber = Math.max(...holeThrowsArray[i]);
        let avgNumber = holeThrowsArray[i].reduce((a,b) => a + b) / holeThrowsArray[i].length;
        // round down to nearest integer, i.e. no decimals
        let gridAvgNumber = Math.floor(Number(avgNumber));
        // restrict to one decimal place
        // let realAvg = parseFloat(gridAvgNumber.toFixed(1));
        // hole number as string
        let hn = i + 1;
        let holeNumber = 'Hole ' + hn.toString();

        minMaxAvgHole.push({hole: holeNumber, minimum: minNumber, maximum: maxNumber, realavg: gridAvgNumber});
      };
      // need to get the holePar into minMaxAvgHole for display purposes
      for (let i = 0; i < playerScoring.length; i++) {
        for (let j = 0; j < minMaxAvgHole.length; j++) {
          minMaxAvgHole[j].par = playerScoring[i][j].holePar;
        };
      };

      stats.buildHoleGraph(minMaxAvgHole);
    }, // end buiildHoleData

    buildCourseGraph(scores) {

      // these need to be re-set in case you want to look at another course
      overAllScore = [];
      minMaxAvgScore = [];

      let myChart = echarts.init(courseDialogChart, null, {
        renderer: 'svg',
        useDirtyRect: false
      });
      let option;

      option = {
        title: {
          text: `Best, Worst, Average Scores`,
          left: 'center'
        },
        tooltip: {
          trigger: 'axis',
          axisPointer: {
            type: 'shadow'
          }
        },
        grid: {
          top: 80,
          bottom: 30
        },
        xAxis: {
          type: 'value',
          position: 'top',
          axisLabel: {
            fontSize: 15,
            fontWeight: '700'
          },
          splitLine: {
            lineStyle: {
              type: 'dashed',
                color: '#FF0000'
            }
          },
          axisLine: {
            lineStyle: {
              color:'#555557',
              width: 2
            }
          }
        },
        yAxis: {
          type: 'category',
          axisLine: { show: false },
          axisLabel: { show: false },
          axisTick: { show: false },
          splitLine: { show: false },
          data: ['Best', 'Worst', 'Average']
        },
        series: [
          {
            type: 'bar',
            stack: 'Total',
            label: {
              show: true,
              formatter: '{b}: {c}',
              position: 'inside',
              fontSize: 24
            },
            data: scores,
            itemStyle: {
              color: '#EAEBF0',
              barBorderRadius: 5,
              borderWidth: 1,
              borderType: 'solid',
              borderColor: '#6B729E'
            } 
          }
        ],
      };

      if (option && typeof option === 'object') {
        myChart.setOption(option);
      };

    closeCourseModal.addEventListener('click', (event) => {

      courseDialog.close();
      courseDialogChart.innerHTML = '';
      courseDialogChart.removeAttribute('_echarts_instance_');
      courseDialogChart.removeAttribute('style');


    }); // end addEventListener()

    }, // end buildCourseGraph

    buildHoleGraph(holeData) {
      // create a div for each hole to hold its own chart
      holeData.forEach((hole, index) => {

        // create the hole id selector for echarts to grab
        let holeID = `hole${index + 1}`;
        holeIDArray.push(holeID);

        holesDialogChart.innerHTML += `
          <div class="holes-chart-hole">
            <h4 class="holes-chart-hole-name">
              ${hole.hole} 
              <span class="holes-chart-hole-name-par">Par: ${hole.par}</span>
            </h4>
            <div id=${holeID} style="height: 30vh"></div>
          </div>
        `;
      }); // end forEach()

      // new array to play nice with echarts, just three numbers in an array inside an array
      for (let i = 0; i < holeData.length; i++) {
        let insideNewData = [];
        insideNewData.push(holeData[i].minimum, holeData[i].maximum, holeData[i].realavg);
        holeChartData.push(insideNewData);
      };
      
      // lets build the charts for each hole
      for (let i = 0; i < holeIDArray.length; i++) {
        let chartDiv = document.getElementById(holeIDArray[i]);

        let holeChart = echarts.init(chartDiv, null, {renderer: 'svg', useDirtyRect: false});
        let option;

        option = {
          title: {
            text: `Best, Worst, Average Scores`,
            left: 'center'
          },
          tooltip: {
            trigger: 'axis',
            axisPointer: {
              type: 'shadow'
            }
          },
          grid: {
            top: 80,
            bottom: 30
          },
          xAxis: {
            type: 'value',
            position: 'top',
            axisLabel: {
              fontSize: 15,
              fontWeight: '700'
            },
            splitLine: {
              lineStyle: {
                type: 'solid',
                color: '#FF0000'
              }
            },
            axisLine: {
              lineStyle: {
                opacity: 1,
                type: 'solid',
                color:'#555557',
                width: 2
              }
            }
          },
          yAxis: {
            type: 'category',
            axisLine: { show: false },
            axisLabel: { show: false },
            axisTick: { show: false },
            splitLine: { show: false },
            data: ['Best', 'Worst', 'Average']
          },
          series: [
            {
              type: 'bar',
              stack: 'Total',
              label: {
                show: true,
                formatter: '{b}: {c}',
                position: 'inside',
                fontSize: 18
              },
              data: holeChartData[i],
              itemStyle: {
                color: '#EAEBF0',
                barBorderRadius: 5,
                borderWidth: 1,
                borderType: 'solid',
                borderColor: '#6B729E'
              } 
            }
          ],
        }; // end option
        
        if (option && typeof option === 'object') {
          holeChart.setOption(option);
        };
      }; // end for loop of charts

      closeHolesModal.addEventListener('click', (event) => {

        holesDialog.close();

        holesDialogChart.innerHTML = '';
      
      }); // end addEventListener()


    }
  };

  stats.init();
})();