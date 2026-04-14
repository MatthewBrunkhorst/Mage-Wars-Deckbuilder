// Prevents form resubmission confirmation popup when trying to leave page
if ( window.history.replaceState ) {
  window.history.replaceState( null, null, window.location.href );
}


decks = [];
userId ="-1"


// Recieves current user from Python and saves it
function storeUserInfo(id) {
    userId = id;
}


// Recieves list of decks from Python and stores them
function storeDeckInfo(id, title, decklist, mage, date, authorId, author) {
    newDate = convertDateFormat(date);
    decks[decks.length] = [id, title, decklist, mage, newDate, authorId, author];
    return id;
}

// Convert the given date format into yyyy-mm-dd
function convertDateFormat(date) {
    month = date.substring(8, 11)
    if (month === "Jan") {
        month = "01"
    } else if (month === "Feb") {
        month = "02"
    } else if (month === "Mar") {
        month = "03"
    } else if (month === "Apr") {
        month = "04"
    } else if (month === "May") {
        month = "05"
    } else if (month === "Jun") {
        month = "06"
    } else if (month === "Jul") {
        month = "07"
    } else if (month === "Aug") {
        month = "08"
    } else if (month === "Sep") {
        month = "09"
    } else if (month === "Oct") {
        month = "10"
    } else if (month === "Nov") {
        month = "11"
    } else if (month === "Dec") {
        month = "12"
    }
    newDate = date.substring(12, 16) + "-" + month + "-" + date.substring(5, 7);
    return newDate;
}

var searchBar;
var searchSelectMage;
var searchButtonTitle;
var searchButtonAuthor;
var searchButtonSelfCreated;
var searchButtonClear;
var decksList;
var lastSearch = "NONE"
var lastFoundDecks = [];


// Setup function run once webpage loads
async function main() { 
    // Load relevant elements
    searchBar = document.getElementById("searchBar");
    searchSelectMage = document.getElementById("mageSelect");
    searchButtonTitle = document.getElementById("searchButtonTitle");
    searchButtonAuthor = document.getElementById("searchButtonAuthor");
    searchButtonSelfCreated = document.getElementById("searchButtonSelfCreated");
    searchButtonClear = document.getElementById("searchButtonClear");
    decksList = document.getElementById("decksList");

    // Set up search buttons
    searchSelectMage.addEventListener('change', function(){searchByMage()}); 
    searchButtonTitle.addEventListener('click', function(){searchByTitle()}); 
    searchButtonAuthor.addEventListener('click', function(){searchByAuthor()}); 
    searchButtonSelfCreated.addEventListener('click', function(){searchBySelfCreated()}); 
    searchButtonClear.addEventListener('click', function(){clearSearch()}); 
}


// Searches decks by selected mage and any other criteria
function searchByMage() {
    foundDecks = decks;
    if (lastSearch !== "NONE") {
        foundDecks = lastFoundDecks;
    }
    decksList.innerHTML = "";
    query = (searchSelectMage.value).toLowerCase();
    if (query === "" || query === "any") {
        for (let i = 0; i < foundDecks.length; i++) {
            addDecktoList(foundDecks[i]);
        }
        return;
    }
    tempDecks = [];

    
    if (query !== "") {
        for (let i = 0; i < foundDecks.length; i++) {
            if (decks[i][3].toLowerCase() === (query)) {
                tempDecks.push(foundDecks[i]);
            }
        }
        foundDecks = tempDecks;
    }

    for (let i = 0; i < foundDecks.length; i++) {
        addDecktoList(foundDecks[i]);
    }
}


// Searches decks by title
function searchByTitle() {
    decksList.innerHTML = "";
    foundDecks = decks;
    query = (searchBar.value).toLowerCase();
    if (query === "") {
        for (let i = 0; i < foundDecks.length; i++) {
            addDecktoList(foundDecks[i]);
        }
        return;
    }
    tempDecks = [];

    
    if (query !== "") {
        for (let i = 0; i < foundDecks.length; i++) {
            if (decks[i][1].toLowerCase().includes(query)) {
                tempDecks.push(foundDecks[i]);
            }
        }
        foundDecks = tempDecks;
    }

    for (let i = 0; i < foundDecks.length; i++) {
        addDecktoList(foundDecks[i]);
    }
    lastSearch = "TITLE";
    lastFoundDecks = foundDecks;
    if ((searchSelectMage.value).toLowerCase() !== "Any") {
        searchByMage();
    }
}


// Searches decks by author
function searchByAuthor() {
    decksList.innerHTML = "";
    foundDecks = decks;
    query = (searchBar.value).toLowerCase();
    if (query === "") {
        for (let i = 0; i < foundDecks.length; i++) {
            addDecktoList(foundDecks[i]);
        }
        return;
    }
    tempDecks = [];

    
    if (query !== "") {
        for (let i = 0; i < foundDecks.length; i++) {
            if (decks[i][6].toLowerCase() === (query)) {
                tempDecks.push(foundDecks[i]);
            }
        }
        foundDecks = tempDecks;
    }

    for (let i = 0; i < foundDecks.length; i++) {
        addDecktoList(foundDecks[i]);
    }
    lastSearch = "AUTHOR";
    lastFoundDecks = foundDecks;
    if ((searchSelectMage.value).toLowerCase() !== "Any") {
        searchByMage();
    }
}


// Shows decks created by current user
function searchBySelfCreated() {
    decksList.innerHTML = "";
    foundDecks = decks;
    tempDecks = [];

    query = userId;
    if (query !== "") {
        for (let i = 0; i < foundDecks.length; i++) {
            if (String(decks[i][5]).toLowerCase() === String(query)) {
                tempDecks.push(foundDecks[i]);
            }
        }
        foundDecks = tempDecks;
    }

    for (let i = 0; i < foundDecks.length; i++) {
        addDecktoList(foundDecks[i]);
    }
    lastSearch = "SELFCREATED"
    lastFoundDecks = foundDecks;
    if ((searchSelectMage.value).toLowerCase() !== "Any") {
        searchByMage();
    }
}


// Shows all decks
function clearSearch() {
    decksList.innerHTML = "";
    for (let i = 0; i < decks.length; i++) {
        addDecktoList(decks[i]);
    }
    lastSearch = "NONE";
}


// Creates HTML for deck and puts in on page
function addDecktoList(deck) {
    var deckArticle = document.createElement('article');
    deckArticle.classList.add("deck");
    deckArticle.id = deck[0];
    decksList.appendChild(deckArticle);
    var header = document.createElement('header');
    deckArticle.appendChild(header);
    var infoDiv = document.createElement('div');
    header.appendChild(infoDiv);
    var titleH1 = document.createElement('h1');
    titleH1.classList.add("deckTitle");
    titleH1.textContent = deck[1] + " - " + deck[3];
    infoDiv.appendChild(titleH1);
    var authorDiv = document.createElement('div');
    authorDiv.classList.add("deckAuthor");
    authorDiv.textContent = "by " + deck[6] + " on " + deck[4];
    infoDiv.appendChild(authorDiv);
    var buttonContainerDiv = document.createElement('div');
    buttonContainerDiv.classList.add("buttonContainer");
    header.appendChild(buttonContainerDiv);
    var loadDeckForm = document.createElement('form');
    loadDeckForm.action = "/" + deck[0] + "/loadDeck";
    buttonContainerDiv.appendChild(loadDeckForm);
    var loadDeckButton = document.createElement('input');
    loadDeckButton.name = "submitButton";
    loadDeckButton.classList.add("deckButton");
    loadDeckButton.type = "submit";
    loadDeckButton.value = "Load";
    loadDeckForm.appendChild(loadDeckButton);
    if (userId === deck[5]) {
        var deleteDeckForm = document.createElement('form');
        deleteDeckForm.action = "/" + deck[0] + "/delete";
        deleteDeckForm.method = "post";
        buttonContainerDiv.appendChild(deleteDeckForm);
        var deleteDeckButton = document.createElement('input');
        deleteDeckButton.name = "submitButton"
        deleteDeckButton.classList.add("deckButton");
        deleteDeckButton.type = "submit";
        deleteDeckButton.value = "Delete";
        deleteDeckButton.addEventListener('click', function(event) {
            if (!confirm('Are you sure you want to proceed?')) {
                event.preventDefault(); // Stops the action if user clicks Cancel
            }
        });
        deleteDeckForm.appendChild(deleteDeckButton);
    }
}


// Runs main when window loads
window.onload=function(){
    main();
}