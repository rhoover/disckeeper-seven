(() => {
  'use strict';

  // grab DOM elements
  let creds = document.querySelector('.creds');
  let signUpModal = document.querySelector('[data-modal="signup"]');
  let loginModal = document.querySelector('[data-modal="login"]');

  let loginSubmit = document.querySelector('[data-button="login-submit"]');
  let signupSubmit = document.querySelector('[data-button="signup-submit"]');

  let passwordToggle = document.querySelectorAll('.password-show');
  let frontLinks = document.querySelectorAll('.links');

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

  // already logged in?
  localforage.getItem('discIDB').then((idbData) => {
    if (idbData) {
      creds.innerHTML = `<p class="creds-signedup">You're already logged in ${idbData.nameFirst}, go have a great round!</p>`;
      webInstall();
      frontLinks.forEach(link => {
        link.classList.add('links-active');
      });
      
    } else {
      return;
    }
  });

  // which top button did you click
  creds.addEventListener('click', (event) => {
    let buttonTarget = event.target.closest('.creds-button');
    let whichButton = buttonTarget.getAttribute('data-button');
    
    switch (whichButton) {
      case 'signup':
        // obvs
        signUpModal.showModal();
        // send to appropriate modal to be handled
        handleOpenModal(document.querySelector('[open]'));
      break;
      case 'login':
        // obvs
        loginModal.showModal();
        // send to appropriate modal to be handled
        handleOpenModal(document.querySelector('[open]'))
      break;
        default:
      break;
    };
  });

  // which dialog modal are you using
  let handleOpenModal = (openModal) => {
      switch (openModal.getAttribute('data-modal')) {
        case "signup":
          let signupForm = openModal.querySelector('.modal-form');
          signupPrimary(signupForm, openModal);
        break;
        case "login":
          let loginForm = openModal.querySelector('.modal-form');
          loginPrimary(loginForm, openModal);
        break;
        default:
        break;
      }
  };

  // all signup-dialog steps in one function
  let signupPrimary = (form, openModal) => {

    signupSubmit.addEventListener('click', (event) => {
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
      let signupNameFirst = form.querySelector('#signup-first-name').value;
      let signupNameLast = form.querySelector('#signup-last-name').value;
      let signuppassword = form.querySelector('#signup-password').value;

      let success = openModal.querySelector('[data-success="signup"]');

      function generateFastHash(str) {
        let hash = 5381;
        for (let i = 0; i < str.length; i++) {
          hash = (hash * 33) ^ str.charCodeAt(i);
        }
        return (hash >>> 0).toString(16); // Returns a deterministic unsigned hex string
      };

      let hashID = generateFastHash(signuppassword);

      // create player object
      let playerObject = {
        nameFirst: signupNameFirst,
        nameLast: signupNameLast,
        dateCreated: new Date().toLocaleDateString('en-US'),
        password: signuppassword,
        primary: true,
        id: hashID,
        coursesPlayed: []
      };

      // first check
      fetch(`${baseURL}/api/checkUsers?id=${playerObject.id}`)
      .then(response => {
        return response.json()
      })
      .then(data => {
        if (data.message == 'found') {
          alert(`Hey ${playerObject.nameFirst}, looks like you've already signed up! So Log-In instead.`);
          form.reset();
          openModal.close();
        };
        if (data.message == 'notfound') {
          // this pushes things into the next .then
          return fetch(`${baseURL}/api/createUser`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json'
            },
            body: JSON.stringify(playerObject)
          });
        };
      })
      .then(response => {
        return response.json();
      })
      .then(data => {
        if (data.message == 'success') {
          success.innerHTML = '<p data-success="signup">Please KNOW, this info is NOT being Shared With ANY Third Party!</p>';
          creds.innerHTML = `<p class="creds-signedup">Success ${playerObject.nameFirst}! You're Logged In now too, have A Great Round!</p>`;
          form.reset();
          openModal.close();
          delete playerObject.password;
          localforage.setItem('discIDB', playerObject);

          frontLinks.forEach(link => {
            link.classList.add('links-active');
          });

          webInstall();
        };
      }); // end .thens
    }); // end addEventListener
  }; // end signupPrimary

  // all login-dialog steps in one function
  let loginPrimary = (form, openModal) => {
    loginSubmit.addEventListener('click', (event) => {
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
      let loginpassword = form.querySelector('#login-password').value;

      function generateFastHash(str) {
        let hash = 5381;
        for (let i = 0; i < str.length; i++) {
          hash = (hash * 33) ^ str.charCodeAt(i);
        }
        return (hash >>> 0).toString(16); // Returns a deterministic unsigned hex string
      };
      let hashID = generateFastHash(loginpassword);
    

      fetch(`${baseURL}/api/login?id=${hashID}`)
        .then(response => {          
          return response.json();
        })
        .then(data => {

          if (data.message == "found") {
            // setTimeout(() => {
              creds.innerHTML = `<p class="creds-signedup">Success ${data.found.nameFirst}! You're logged back in. Go have A Great Round!</p>`;
              form.reset();
              openModal.close();
              frontLinks.forEach(link => {
                link.classList.add('links-active');
              });
            // },350);
            delete data.found.password;
            localforage.setItem('discIDB', data.found);          
          } else {
            alert("Your password doesn't match, please try again");
            let passwordInputElement = document.querySelector('#login-password');
            passwordInputElement.value = "";
          };          
        }); // end fetch thens
    }); // end eventListener
  }; // end loginPrimary

  let webInstall = () => {

    const androidInstall = `<button id="install-btn" class="creds-button" hidden>Install App</button>`;
    const appleInstall = `<div id="ios-install-guide" hidden>
        <p>To install this app on your iPhone or iPad, tap the <strong>Share</strong> icon in Safari's toolbar, then scroll down and tap <strong>Add to Home Screen</strong>.</p>
        <button id="close-ios-guide" type="button" class="creds-button">Done!</button>
      </div>`;

    creds.insertAdjacentHTML('beforeend', androidInstall);
    creds.insertAdjacentHTML('beforeend', appleInstall);

    const installBtn = document.querySelector('#install-btn');
    const iosGuide = document.querySelector('#ios-install-guide');
    const closeIosGuide = document.querySelector('#close-ios-guide');
    let legacyDeferredPrompt = null;

    // 1. Check if already running in standalone/installed mode
    const isAlreadyInstalled =
      window.matchMedia('(display-mode: standalone)').matches ||
      window.navigator.standalone === true;

    // 2. Detect iOS/iPadOS Safari (includes iPadOS 13+ reporting as MacIntel with touch)
    const isIos =
      /iPad|iPhone|iPod/.test(navigator.userAgent) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    const isSafari = /^((?!chrome|android|crios|fxios).)*safari/i.test(navigator.userAgent);
    const isIosSafari = isIos && isSafari;

    if (!isAlreadyInstalled) { // i.e not installed
      if ('install' in navigator) {
        // Modern Web Install API (Chrome/Edge 158+)
        installBtn.hidden = false;

        installBtn.addEventListener('click', async () => {
          try {
            await navigator.install();
            installBtn.hidden = true;
          } catch (err) {
            console.warn('Installation cancelled or failed:', err);
          }
        });

      } else if (isIosSafari && iosGuide) {
        // iOS Safari manual instruction fallback
        installBtn.hidden = false;

        installBtn.addEventListener('click', () => {
          iosGuide.hidden = false;
        });

        if (closeIosGuide) {
          closeIosGuide.addEventListener('click', () => {
            iosGuide.hidden = true;
          });
        }

      } else {
        // Legacy Chromium fallback (< 158)
        window.addEventListener('beforeinstallprompt', (e) => {
          e.preventDefault();
          legacyDeferredPrompt = e;
          installBtn.hidden = false;
        });

        installBtn.addEventListener('click', async () => {
          if (!legacyDeferredPrompt) return;

          legacyDeferredPrompt.prompt();
          const { outcome } = await legacyDeferredPrompt.userChoice;

          if (outcome === 'accepted') {
            installBtn.hidden = true;
          }
          legacyDeferredPrompt = null;
        });
      }

      // Catch-all if installed via browser UI
      window.addEventListener('appinstalled', () => {
        installBtn.hidden = true;
        legacyDeferredPrompt = null;
      });
    };
  }; // end webInstall


  // password show/hide toggle
  // forEach because it's on two modal dialogs
  passwordToggle.forEach(eye => {
    eye.addEventListener('click', (event) => {
      // clicking on svg bubbles up to parent, i.e. label
      let parentLabel = event.target.closest('label');  
      // password input element
      let siblingInput = parentLabel.querySelector('[required]');
      // toggle
      if (siblingInput.type == "password") {
        siblingInput.type = "text";
      } else {
        siblingInput.type = "password";
      };
    });
  });
})();