
let selectEl = document.querySelector('.maps-select');
let session, stateData, centeringData;
let map;
let markers = [];
let infoWindow = null;
let activeController = null;

async function initMap() {
  // Default center before a state is selected
  map = new google.maps.Map(document.getElementById('map'), {
    // center: { lat: 44.5588, lng: -72.5778 },
    center: { lat: 44.9672, lng: -103.7716 },
    // zoom: 7,
    zoom: 3,
    mapId: 'ab7f61932fa6e8f0138653a4',
    mapTypeId: google.maps.MapTypeId.TERRAIN,
    zoomControl: true
  });
};

selectEl.addEventListener('change', (event) => {
  let selectedOption = event.target.selectedOptions[0];
  
  stateData = {
    abbr: selectedOption.value
  };
  centeringData = {
    lat: parseFloat(selectedOption.dataset.lat),
    lng: parseFloat(selectedOption.dataset.lon)
  };    

  let jsonStateData = JSON.stringify(stateData);

  //  it wasn't until I *stopped* using the headers{} option did the fetch() start to work
  // fetch('https://vtbeertrail.com/server/pdga.php', {
  fetch('/server/pdga/pdga.php', {
    method: 'POST',
    body: jsonStateData
  })
  .then (res => {
    return res.json();
  })
  .then ( res => {
    console.log('server response:', res);
    
    updateMap(centeringData, res)
  });
});

async function updateMap(centering, courses) {
  // Request libraries when needed, not in the script tag as in the past
  const { Map, InfoWindow } = await google.maps.importLibrary("maps");
  const { PinElement, AdvancedMarkerElement } = await google.maps.importLibrary("marker");

  const infowindow = new InfoWindow();

 // 1. Immediately override the initial center with the selected state
  map.setCenter(centering);
  map.setZoom(7);

  // Clear old markers and infowindows
  markers.forEach((marker) => (marker.map = null));
  markers = [];
  let infoContents = [];

  if (!courses.allCourses?.length) return;

  courses.allCourses.forEach((course) => {
    let position = {
      lat: parseFloat(course.latitude),
      lng: parseFloat(course.longitude),
    };

    // first, create a custom PinElement
    let customPin = new PinElement({
      background: "#6A5ACD",
      borderColor: "#B0C4DE",
      glyphColor: "#B0C4DE",
      scale: 1.2
    });

    let marker = 
      new AdvancedMarkerElement({ 
        map: map, 
        position,
        title: course.course_name,
        content: customPin,
        // icon: {url: "https://maps.google.com/mapfiles/ms/icons/blue-dot.png"},
        gmpClickable: true
      });

    markers.push(marker)

    // create infwindow content
    let infoContent = `
      <h3>${course.course_name}</h3>
      <p>${course.street}</p>
      <p>${course.city}, ${course.state_province_name}</p>
      <p>Holes: ${course.holes}</p>
      <p>Fees?  ${course.fees ? "Yes" : "No"}</p>
      <p>Private Course?  ${course.private ? "Yes" : "No"}</p>
      <p>Website?  <a href="${course.external_link_1_url}" target="_blank" rel="noopener noreferrer">${course.external_link_1_title ? "     YES!" : "NO"}</a></p>
      <p><a href="https://pdga.com/node/${course.course_node_nid}" target="_blank" rel="noopener noreferrer">PDGA Page</a></p>
    `;
    infoContents.push(infoContent);

    // clicking the marker
    marker.addEventListener('gmp-click', (event) => {
      infowindow.close();
      infowindow.setContent(infoContent);
      // infowindow.open(map, marker);
      infowindow.open(marker.map, marker);
    }); // end eventListener for marker

  }); //end for each
};

