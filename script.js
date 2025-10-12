'use strict';

// HTML Elements
const containerLoading = document.querySelector('.loading');

const buttonStart = document.querySelector('.start');
const buttonNewGame = document.querySelector('.new-game');
const containerButtonsSelector = document.querySelector('.button__selector');
const containerButtonsStaySwitch = document.querySelector(
  '.button__stay-switch'
);
const containerButtonsOnScreenDoorSelector =
  document.querySelector('.selectors');

const signalsActiveButton = document.querySelectorAll('.signal');
const signalActiveButtonSelector = document.querySelector('.signal__selector');
const signalActiveButtonStaySwitch = document.querySelector(
  '.signal__stay-switch'
);

const indicatorsSelectedDoor = document.querySelectorAll('.indicator');

const imageSelectorKnob = document.querySelector('.knob__selector');
const imageStaySwitchKnob = document.querySelector('.knob__stay-switch');

const imageText = document.querySelector('.text');

const imagePlayAgain = document.querySelector('.play-again-image');

const imagesPrize = document.querySelectorAll('.prize');

const elementsDoor = document.querySelectorAll('.door');
const elementsSlide = document.querySelectorAll('.slide');

// Classes
class RandomIntGenerator {
  _randomNumber(max, min) {
    if (max < min) {
      [min, max] = [max, min];
    }
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }
}

class ShufflePrizes extends RandomIntGenerator {
  constructor(doorNumbers) {
    super();
    this._shuffle(doorNumbers);
  }

  // Fisher-Yates Shuffle
  _shuffle(doorNumbers) {
    for (let i = doorNumbers.length - 1; i > 0; i--) {
      let j = this._randomNumber(0, i);

      [doorNumbers[i], doorNumbers[j]] = [doorNumbers[j], doorNumbers[i]];
    }

    this.car0 = doorNumbers[0];
    this.goat0 = doorNumbers[1];
    this.goat1 = doorNumbers[2];
  }
}

class App extends RandomIntGenerator {
  #doorNumbers;
  #prizesBehindDoors;

  #selectingDoorTimeLimit = 16000; // in milli second
  #switchingDoorTimeLimit = 11000; // in milli second

  #defaultIndicatorColor = '#765c39';
  #countdownColorValue = this.#defaultIndicatorColor;
  #initiallySelectedDoorNumber = null;
  #selectedDoorNumber = 0;
  #revealedDoorNumber = null;
  #switchableDoorNumber = null;

  #elementRevealedDoor;

  constructor() {
    super();

    this._generateDoorNumbers();
    this.#prizesBehindDoors = new ShufflePrizes(this.#doorNumbers);

    // *** Event Listeners ***
    // Remove loading page
    window.addEventListener('load', function (e) {
      setTimeout(function () {
        containerLoading.classList.add('hidden');
      }, 1000);

      setTimeout(function () {
        containerLoading.classList.add('remove');
      }, 1500);
    });

    // Remove hidden when dialogue image is loaded
    imageText.addEventListener('load', function () {
      imageText.classList.remove('hidden');
    });

    // Start button
    buttonStart.addEventListener('click', this._start.bind(this));

    // OnScreen Door Selector Buttons
    containerButtonsOnScreenDoorSelector.addEventListener(
      'click',
      this._handlerButtonsOnScreenDoorSelector.bind(this)
    );

    containerButtonsSelector.addEventListener(
      'click',
      this._handlerButtonsSelector.bind(this)
    );

    containerButtonsStaySwitch.addEventListener(
      'click',
      this._handlerButtonsStaySwitch.bind(this)
    );

    // Reset button
    buttonNewGame.addEventListener('click', this._reset.bind(this));
  }

  // *** Helper Functions ***
  // Assign an array of numbers of doors to #doorNumbers
  _generateDoorNumbers() {
    this.#doorNumbers = [];
    elementsDoor.forEach(
      function (_, index) {
        this.#doorNumbers.push(index + 1);
      }.bind(this)
    );
  }

  // Generate color to indicate the remaining time
  _generateColors(totalTime, elapsedTime) {
    return `hsl(${120 * (1 - elapsedTime / totalTime)}, 70%, 50%)`;
  }

  // Move slides (later used inside _openDoor to abstract the implementation of sliding)
  _runSlider(leftSlide, doorNumber) {
    const leftRight = leftSlide ? -1 : 1;

    const sliders = document.querySelectorAll(
      `#door${doorNumber} .${leftSlide ? 'left' : 'right'}-slide`
    );

    let index = 0;
    const slide = function () {
      sliders[index].style.transition = `all ${5 - index}s ease`;
      sliders[index].style.transform = `translateX(${
        leftRight * ((sliders.length - (index + 1)) * 100 + 65)
      }%)`;
      index++;
    };
    const slideEachSlide = setInterval(function () {
      slide();
      if (index > 3) clearInterval(slideEachSlide);
    }, 850);
  }

  // Open the door of the specified door number
  _openDoor(doorNumber) {
    this._runSlider(true, doorNumber);
    this._runSlider(false, doorNumber);
  }

  // pointTo accepts a class name (string) to rotate
  _rotateImageSelectorKnob(pointTo) {
    imageSelectorKnob.classList.remove(
      'default',
      'selected__door1',
      'selected__door2',
      'selected__door3'
    );

    imageSelectorKnob.classList.add(pointTo);
  }

  // stay accepts a boolean data. if you want to switch , set stay to false
  _rotateImageStaySwitchKnob(stay) {
    imageStaySwitchKnob.classList.remove('stay', 'switch');
    if (stay) {
      imageStaySwitchKnob.classList.add('stay');
    } else {
      imageStaySwitchKnob.classList.add('switch');
    }
  }

  // staySwitch accepts a boolean data. If it comes from staySwitch section, pass true. Otherwise, false.
  _selectDoor(staySwitch) {
    for (let i = 0; i < indicatorsSelectedDoor.length; i++) {
      if (
        indicatorsSelectedDoor[i].getAttribute('id') ===
        `indicator__door${this.#selectedDoorNumber}`
      ) {
        indicatorsSelectedDoor[i].removeAttribute('style');
        indicatorsSelectedDoor[i].classList.add('active');

        if (staySwitch) {
          this._rotateImageStaySwitchKnob(
            this.#initiallySelectedDoorNumber === this.#selectedDoorNumber
          );
        } else {
          this._rotateImageSelectorKnob(
            `selected__door${this.#selectedDoorNumber}`
          );
        }
        continue;
      }

      indicatorsSelectedDoor[i].setAttribute(
        'style',
        `background-color: ${this.#countdownColorValue}`
      );
      indicatorsSelectedDoor[i].classList.remove('active');
    }
  }

  // Changing the color of the star during countdown. TotalTime accepts integer value of total countdown time
  _changeCountdownColor(totalTime) {
    const totalTimeInSecond = totalTime / 1000;
    let elapsedTime = 0;
    const warning = setInterval(
      function () {
        elapsedTime++;
        this.#countdownColorValue =
          elapsedTime >= totalTimeInSecond
            ? this.#defaultIndicatorColor
            : this._generateColors(totalTimeInSecond, elapsedTime);

        for (let i = 0; i < indicatorsSelectedDoor.length; i++) {
          if (indicatorsSelectedDoor[i].classList.contains('active')) {
            continue;
          }

          indicatorsSelectedDoor[i].style.backgroundColor =
            this.#countdownColorValue;
        }

        if (totalTimeInSecond > 13 && totalTimeInSecond - elapsedTime === 6) {
          imageText.classList.add('hidden');
          setTimeout(function () {
            imageText.setAttribute('src', '/images/dialogue/warning.png');
          }, 1000);
        }

        if (elapsedTime >= totalTimeInSecond) {
          clearInterval(warning);
        }
      }.bind(this),
      1000
    );
  }

  // Start selecting door phase
  _startSelectingDoorPhase(selectingDoorTimeLimit) {
    imagesPrize.forEach(function (element) {
      element.setAttribute('src', `/images/prizes/prize.png`);
    });

    // activate door selector, but keep the stay switch buttons remove
    containerButtonsSelector.classList.remove('remove');
    containerButtonsStaySwitch.classList.add('remove');

    // signaling door selector button is activated
    signalActiveButtonSelector.classList.add('active');

    // activate onScreen buttons
    containerButtonsOnScreenDoorSelector.classList.remove('remove');

    imageText.classList.add('hidden');
    imageText.setAttribute('src', '/images/dialogue/ask_to_make_a_choice.png');

    // Start Timmer
    this._changeCountdownColor(selectingDoorTimeLimit);
  }

  // End selecting door phase
  _endSelectingDoorPhase() {
    containerButtonsOnScreenDoorSelector.classList.add('remove');
    containerButtonsSelector.classList.add('remove');

    signalActiveButtonSelector.classList.remove('active');

    if (this.#selectedDoorNumber === 0) {
      // generate random number between 1 and 3, then assign it to selectedDoor. Next call the selectDoor function
      this.#selectedDoorNumber = this._randomNumber(1, 3);
      this._selectDoor();
    }

    this.#initiallySelectedDoorNumber = this.#selectedDoorNumber;

    imageText.classList.add('hidden');
    setTimeout(
      function () {
        imageText.setAttribute(
          'src',
          `/images/dialogue/selected__door-${
            this.#initiallySelectedDoorNumber
          }.png`
        );
      }.bind(this),
      1000
    );
  }

  // Revealing one of the unselected door, which stores a goat
  _openDoorWithGoat() {
    const goatDoorNumbers = [];
    const goatNames = []; // synced with above goatDoorNumbers's index

    for (const [key, value] of Object.entries(this.#prizesBehindDoors)) {
      if (value === this.#selectedDoorNumber) continue;
      if (key === 'car0') continue;
      goatDoorNumbers.push(value);
      goatNames.push(key);
    }

    const numberOfRevealableGoatDoors = goatDoorNumbers.length;

    let goatName;

    if (numberOfRevealableGoatDoors === 1) {
      this.#revealedDoorNumber = goatDoorNumbers[0];
      goatName = goatNames[0];
      this._openDoor(this.#revealedDoorNumber);
    } else {
      const selector = this._randomNumber(0, numberOfRevealableGoatDoors - 1);
      this.#revealedDoorNumber = goatDoorNumbers[selector];
      goatName = goatNames[selector];
      this._openDoor(this.#revealedDoorNumber);
    }

    // Getting the door number of that one switchable door
    this.#doorNumbers.splice(
      this.#doorNumbers.indexOf(this.#revealedDoorNumber),
      1
    );
    this.#switchableDoorNumber =
      this.#doorNumbers[
        1 - this.#doorNumbers.indexOf(this.#initiallySelectedDoorNumber)
      ];

    this.#elementRevealedDoor =
      containerButtonsOnScreenDoorSelector.querySelector(
        `#selector__door${this.#revealedDoorNumber}`
      );

    document
      .querySelector(`#prize__door${this.#revealedDoorNumber}`)
      .setAttribute('src', `/images/prizes/prize_${goatName}.png`);
  }

  // Start stay switch phase
  _startStaySwitchPhase(switchingDoorTimeLimit) {
    imageText.classList.add('hidden');
    setTimeout(
      function () {
        imageText.setAttribute(
          'src',
          `/images/dialogue/switch-door__${this.#initiallySelectedDoorNumber}-${
            this.#switchableDoorNumber
          }.png`
        );
      }.bind(this),
      500
    );

    containerButtonsOnScreenDoorSelector.classList.remove('remove');
    this.#elementRevealedDoor.classList.add('hidden');
    containerButtonsStaySwitch.classList.remove('remove');
    signalActiveButtonStaySwitch.classList.add('active');

    this._changeCountdownColor(switchingDoorTimeLimit);
  }

  // End stay switch phase
  _endStaySwitchPhase() {
    this.#elementRevealedDoor.classList.remove('hidden');
    containerButtonsOnScreenDoorSelector.classList.add('remove');
    containerButtonsStaySwitch.classList.add('remove');
    signalActiveButtonStaySwitch.classList.remove('active');

    imageText.classList.add('hidden');
    setTimeout(
      function () {
        imageText.setAttribute(
          'src',
          `/images/dialogue/selected-final__door-${
            this.#selectedDoorNumber
          }.png`
        );
      }.bind(this),
      500
    );

    for (const [key, value] of Object.entries(this.#prizesBehindDoors)) {
      if (value === this.#revealedDoorNumber) continue;

      document
        .querySelector(`#prize__door${value}`)
        .setAttribute('src', `/images/prizes/prize_${key}.png`);
    }
  }

  // Show outcome dialogue
  _showOutcomeDialogue() {
    if (this.#prizesBehindDoors.car0 === this.#selectedDoorNumber) {
      imagePlayAgain.setAttribute(
        'src',
        '/images/play-again/play-again_car.png'
      );

      setTimeout(function () {
        imageText.setAttribute('src', `/images/dialogue/congratulations.png`);
      }, 500);
    } else {
      imagePlayAgain.setAttribute(
        'src',
        '/images/play-again/play-again_goat.png'
      );

      imageText.classList.add('hidden');

      setTimeout(function () {
        imageText.setAttribute('src', `/images/dialogue/sorry.png`);
      }, 500);
    }
  }

  // Rendering end screen
  _renderEndScreen() {
    imagePlayAgain.classList.remove('hidden');
    buttonNewGame.classList.remove('remove');
  }

  // *** Event Handler Functions ***
  _start() {
    buttonStart.classList.add('remove');

    this._startSelectingDoorPhase(this.#selectingDoorTimeLimit);

    // end of selecting phase
    setTimeout(
      this._endSelectingDoorPhase.bind(this),
      this.#selectingDoorTimeLimit + 500
    ); // 16500

    // Open one of the goat doors
    setTimeout(
      this._openDoorWithGoat.bind(this),
      this.#selectingDoorTimeLimit + 500 + 5500
    ); // 22000

    // Start asking Stay or Switch
    setTimeout(
      this._startStaySwitchPhase.bind(this, this.#switchingDoorTimeLimit),
      this.#selectingDoorTimeLimit + 500 + 5500 + 6000
    ); // 28000

    // End of Stay or Switch
    setTimeout(
      this._endStaySwitchPhase.bind(this),
      this.#selectingDoorTimeLimit +
        500 +
        5500 +
        6000 +
        this.#switchingDoorTimeLimit +
        1000
    ); // 40000

    // Open selected door
    setTimeout(
      // **** If we just "this._openDoor.bind(this, this.#selectedDoorNumber)", JS will set this callback with the paremeter of 0, which is the default value of #selectedDoorNumber. It is because all the above code that will overwrite the default value of #selectedDoorNumber are designed to be executed asynchronously. That's why when JS reaches this line the value of #selectedDoorNumber is still 0.
      function () {
        this._openDoor(this.#selectedDoorNumber);
      }.bind(this),
      this.#selectingDoorTimeLimit +
        500 +
        5500 +
        6000 +
        this.#switchingDoorTimeLimit +
        1000 +
        1500
    ); // 41500

    // changing Text
    setTimeout(
      this._showOutcomeDialogue.bind(this),
      this.#selectingDoorTimeLimit +
        500 +
        5500 +
        6000 +
        this.#switchingDoorTimeLimit +
        1000 +
        1500 +
        4500
    ); // 46000

    // Open the last door
    setTimeout(
      // *** Be cautious
      function () {
        this._openDoor(
          this.#selectedDoorNumber === this.#initiallySelectedDoorNumber
            ? this.#switchableDoorNumber
            : this.#initiallySelectedDoorNumber
        );
      }.bind(this),
      this.#selectingDoorTimeLimit +
        500 +
        5500 +
        6000 +
        this.#switchingDoorTimeLimit +
        1000 +
        1500 +
        4500 +
        1000
    ); // 47000

    // reder end screen
    setTimeout(
      this._renderEndScreen,
      this.#selectingDoorTimeLimit +
        500 +
        5500 +
        6000 +
        this.#switchingDoorTimeLimit +
        1000 +
        1500 +
        4500 +
        1000 +
        5500
    ); // 52500
  }

  _handlerButtonsOnScreenDoorSelector(e) {
    this.#selectedDoorNumber = +e.target.getAttribute('id').slice(-1);

    if (this.#doorNumbers.length === 2) {
      this._selectDoor(true);
    } else {
      this._selectDoor(false);
    }
  }

  _handlerButtonsSelector(e) {
    if (e.target.classList.contains('button--left')) {
      if (this.#selectedDoorNumber <= 1) return;

      this.#selectedDoorNumber--;
      this._selectDoor(false);
    } else {
      if (this.#selectedDoorNumber === 3) return;

      this.#selectedDoorNumber++;
      this._selectDoor(false);
    }
  }

  _handlerButtonsStaySwitch(e) {
    if (e.target.classList.contains('button--left')) {
      this.#selectedDoorNumber = this.#initiallySelectedDoorNumber;
      this._selectDoor(true);
    } else {
      this.#selectedDoorNumber = this.#switchableDoorNumber;
      this._selectDoor(true);
    }
  }

  // reset (Not actually reset. It's just to start another round "only" after the end of the game)
  _reset() {
    // roating knobs to default
    this._rotateImageSelectorKnob('default');
    this._rotateImageStaySwitchKnob(true);

    // deactivating buttons
    containerButtonsOnScreenDoorSelector.classList.add('remove');
    containerButtonsSelector.classList.add('remove');
    containerButtonsStaySwitch.classList.add('remove');

    // turn off signals and indicators
    indicatorsSelectedDoor.forEach(function (element) {
      element.removeAttribute('style');
    });

    indicatorsSelectedDoor.forEach(function (element) {
      element.classList.remove('active');
    });

    signalsActiveButton.forEach(function (element) {
      element.classList.remove('active');
    });

    elementsSlide.forEach(function (element) {
      element.removeAttribute('style');
    });

    // reset State Variables
    this._generateDoorNumbers();
    this.#prizesBehindDoors = new ShufflePrizes(this.#doorNumbers);

    this.#countdownColorValue = this.#defaultIndicatorColor;
    this.#initiallySelectedDoorNumber = null;
    this.#selectedDoorNumber = 0;
    this.#revealedDoorNumber = null;
    this.#switchableDoorNumber = null;

    this.#elementRevealedDoor = null;

    // remove replay button
    buttonNewGame.classList.add('remove');

    // hide end screen
    imagePlayAgain.classList.add('hidden');

    imageText.classList.add('hidden');

    setTimeout(function () {
      imageText.setAttribute('src', `/images/dialogue/welcome.png`);

      // add start button
      buttonStart.classList.remove('remove');
    }, 3500);
  }
}

const app = new App();
