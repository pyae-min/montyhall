# Monty Hall Problem

#### Video Demo: [_Link_](https://www.youtube.com/watch?v=ZhJd6Sl4Ego)

#### Description:

This project is a choice-based interactive game inspired by the Monty Hall problem in which the player picks from options under time pressure.

When the player enters the game, he or she will see the loading page, which disappears after all the necessary contents are loaded. Then the game will ask the player to click anywhere on the screen to begin the selection phase.

During the selection phase, the user has to choose one of the three doors, each concealing prizes, within the preset time frame, which is indicated by the changing color of the star above the unselected door. While choosing the door, he or she can either click the doors on the screen or use a knob on the upper left side of the screen, and whichever input method the player uses, they will sync automatically. If the player hasn’t chosen any door until the end of the timer, the program will randomly assign one of the doors.

After that, one of the unselected doors containing an unwanted prize, a goat, will be revealed. Subsequently, the player gets to choose between the two options: sticking to the initially selected door or switching to the other one.

After 5 seconds of the deciding stay or switch, the doors will be revealed, and the end screen will follow to indicate whether the player wins the prize.

If the player wants to play again, he or she can click anywhere on the screen to restart the game. Each time, the prizes will be shuffled behind the doors. So, best of luck winning the prize!

## Project Structure

```
/project-folder
├── index.html  # Main page of the game
├── style.css   # Layout and visual of the game
├── script.js   # Logic behind the game, including event handling and timer
└── images/     # All images used in the game
```

## Design Choices

### index.html

Inside the body tag, there are three main parts: loading, start, and new-game buttons, and tv-wrapper.

The tv-wrapper will be dynamically adjusted to the player’s device viewport while maintaining its aspect ratio. The loading and the start buttons, and the new-game buttons will take the whole viewport. That’s why they are not nested inside the TV-wrapper.

Inside the tv-wrapper is another container called tv-veiwport, which includes the image of a TV frame, the stage container, and the buttons container.

The stage container stores the stage image and the elements that will appear on the stage, such as dialogues, doors, slides, prizes, and end screens, while the buttons container nests all the interactable buttons on the TV frame: on-screen door selectors, door selector knob, and stay-switch knob.

### style.css

I use `svw`, `svh`, and `%` unit mostly throughout the style.css file for responsiveness. The loading, start, and new-game are designed to take the whole viewport of the device, while the tv-wrapper is defined to maintain its aspect ratio relative to the width and height of the viewport. The child elements of the tv-wrapper are structured in relation to the tv-wrapper width and height.

I chose to use the prewritten dialogue images instead of the `<p>` element since I couldn’t figure out how to configure them according to the tv-wrapper. If we use the `<p>` element, our app will be lighter, quicker, more efficient, and more versatile since we can manipulate part of the text directly with JS instead of fetching the whole image.

### script.js

For the project architecture, I use object-oriented programming with classes. Also, to execute the code in strict mode, ‘use strict’ is declared at the top of the script.js file.

The first portion of the code is placed with global variables that hold the HTML elements to perform DOM manipulation.

The rest are **three classes**: `RandomIntGenerator`, `ShufflePrizes`, and `App`.

#### `RandomIntGenerator`

`RandomIntGenerator` class is the parent class of the `ShufflePrizes` and the `App` classes, and these two child classes inherit the `_randomNumber` method.

#### `ShufflePrizes`

The **`ShufflePrizes`** class accepts an array of door numbers as an argument, and the Fisher-Yates shuffle algorithm, which is the only method in this class, will take it to pair the prizes with shuffled door numbers. Essentially, the **`ShufflePrizes`** class returns an object containing the keys, which are prizes’ names, paired with the values, which are shuffled door numbers.

#### `App`

The **`App`** class is the cornerstone of the program. It includes _private fields_ that are initially assigned to a default value, but some are intended to stay constant, such as `#selectingDoorTimeLimit`, `#switchingDoorTimeLimit`, and `#defaultIndicatorColor`.

#### Methods Inside `App`

If we walk through the method section, there are two types of methods: **helper methods** and **event handler methods**. The helper methods will be used to assign values to some private fields or the event handler methods.

- `_generateDoorNumbers` will assign `#doorNumbers` with an array that holds the door numbers based on the total number of door elements in the HTML file. So, by calling that method, `#doorNumbers` stores an array.

  Then, by using the `ShufflePrizes` class with the `#doorNumbers` passed as an argument, we assign `#prizesBehindDoors` with an object containing the prizes and their corresponding door numbers.

- `_generateColors` accepts two arguments: totalTime, the total countdown time in seconds, and the elapsedTime, the time in seconds after the countdown has started. It will use those arguments to generate colors ranging from green, when the timer begins, to red, when the time is out.

- `_runSliders` accepts two arguments: leftSlide, which is a boolean value since it asks which side to open: if it is the leftSlide, the value is true, and doorNumber, which is an integer value of the door number of the slide we want to open.

- `_openDoor` accepts one argument: doorNumber, which is the door number that we want to open. Inside this function, the above `_runSliders` function is called twice, with its parameter leftSlide set to true for the left slide and false for the right slide.

- `_rotateImageSelectorKnob` accepts one argument: pointTo, which is a string value of a class name that the knob is designed to rotate a specific angle.

- `_rotateImageStaySwitchKnob` accepts one argument: stay, which is a boolean value that determines whether the choice is stay or switch. If it is a stay, the value is true. If it is a switch, the value is false.

- `_selectDoor` accepts one argument: staySwitch. We need to provide a boolean value to tell the program whether it is the stay-or-switch phase. By using that argument, it will decide to rotate the StaySwitchKnob using `_rotateImageStaySwitchKnob` or the SelectorKnob using `_rotateImageSelectorKnob`. It will also update the indicator that shows which door is selected.

- `_changeCountdownColor` accepts one argument: totalTime, which is the total countdown time in milliseconds. When we call that method, it will track the elapsed time in seconds in the variable elapsedTime. To achieve this, the `setInterval` function is used, and because of closure, it doesn’t break the increment of `elapsedTime`. If the totalTime is greater than 13 seconds, it will remind the user to choose a door when only 5 seconds are left. If the time is set, the interval will be removed.

- `_startSelectingDoorPhase` accepts one argument: selectingDoorTimeLimit, which we just need to pass a private field, `#selectingDoorTimeLimit`, as an argument. `#selectingDoorTimeLimit` is the time limit to choose from one of the three doors. It also updates the dialogue, starts the countdown, and changes the signal color of the knob to red to show which knob is the active one.

- `_endSelectingDoorPhase` removes all the buttons. If the player doesn’t select any door, it will randomly assign the player to one of the doors by using the `_randomNumber` from the RandomIntGenerator class. Then, it changes the dialogue.

- `_openDoorWithGoat` decides which one of the unselected doors has a goat or both unselected doors have goats. In the first scenario, the unselected door with the goat is opened by using the `_openDoor`. In the second scenario, the program will randomly choose one of the unselected doors by using the `_randomNumber` and open it. The image of the goat will be loaded behind the door just before opening it.

- `_startStaySwitchPhase` accepts one argument: switchingDoorTimeLimit, which is the total countdown in milliseconds for the user to switch the door. That time limit has already been predefined in the private field `#switchingDoorTimeLimit`. The method also activates all the buttons related to the stay-switch, and starts the timer by calling `_changeCountdownColor`.

- `_endStaySwitchPhase` removes all the buttons, switches dialogue, and places prize images behind the two unopened doors.

- `_showOutcomeDialogue` changes the dialogue in correspondence with the prize of the user-selected door, and preloads the end screen image.

- `_renderEndScreen` shows the end screen, whether you’ve won the prize or not, and activates the new game button.

- `_start` is an event handler method, which will kick in after you click to start at the beginning of the game. Inside this function, `_startSelectingDoorPhase`, `_endSelectingDoorPhase`, `_openDoorWithGoat`, `_startStaySwitchPhase`, `_endStaySwitchPhase`, `_openDoor`, `_showOutcomeDialogue`, and `_renderEndScreen` are called asynchronously using the `setTimeout` function. The program has too many nested callback functions. We can fix it with _async/await_, but I haven’t learnt it yet.

- `_handlerButtonsOnScreenDoorSelector` is an event handler method that assigns `#selectedDoorNumber` with the door number you’ve clicked. I take advantage of the event bubbling by attaching the handler function to the container element instead of attaching to each button.

- `_handlerButtonsSelector` is an event handler method that increases or decreases the `#selectedDoorNumber` by 1 depending on which button you click. There are some guard clauses not to increase or decrease `#selectedDoorNumber` when the number is lower than or equal to 0, or equal to 3, since there are three doors. Also, in this one, I take advantage of the event bubbling.

- `_handlerButtonsStaySwitch` is an event handler method that sets the `#selectedDoorNumber` depending on which button the user clicks: stay or switch. Also, in this one, I take advantage of the event bubbling.

- `_reset` is an event handler method that will assign all the private fields to default values, remove all the buttons, close all the doors, deactivate all the signals and indicators, and change the dialogue. But it is only meant to be used only after the end of the game since it is just to start another round rather than resetting the whole game.

All the above handler methods are attached to the correspondence html elements in the constructor method of the App class.

