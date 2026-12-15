// Get a free key at https://www.omdbapi.com/apikey.aspx
const API_KEY = "f074cb1d";
const API_URL = "https://www.omdbapi.com/";

const searchForm = document.querySelector("#search-form");
const searchInput = document.querySelector("#search-input");
const searchButton = document.querySelector("#search-form button");
const sortSelect = document.querySelector("#sort-select");
const results = document.querySelector("#results");
const spinner = document.querySelector("#spinner");
const message = document.querySelector("#message");
const messageImage = document.querySelector("#message-image");
const resultCount = document.querySelector("#result-count");
const pickButtons = document.querySelectorAll("[data-search]");
const movieList = document.querySelector("#movie-list");

// The movies from the latest search. Sorting reuses these, so it
// doesn't need another API call.
let movies = [];

// ---------- Events ----------

searchForm.addEventListener("submit", (event) => {
  event.preventDefault(); // stops the page from reloading
  const searchTerm = searchInput.value.trim();
  if (searchTerm) {
    searchMovies(searchTerm);
  }
});

sortSelect.addEventListener("change", () => {
  renderMovies(sortMovies(movies, sortSelect.value));
});

// Cache's favorite words: fill in the search box and search
pickButtons.forEach((button) => {
  button.addEventListener("click", () => {
    searchInput.value = button.dataset.search;
    searchForm.requestSubmit(); // same as pressing Search
  });
});

// ---------- Fetch ----------

async function searchMovies(searchTerm) {
  // Clear the last search and show the spinner
  movies = [];
  movieList.innerHTML = "";
  message.textContent = "";
  messageImage.hidden = true;
  resultCount.textContent = "";
  spinner.hidden = false;
  searchButton.disabled = true; // one search at a time
  results.scrollIntoView(); // on phones, the shelves start off screen

  try {
    const url = `${API_URL}?apikey=${API_KEY}&s=${encodeURIComponent(searchTerm)}`;
    const response = await fetch(url);
    const data = await response.json();

    // OMDb sends Response: "False" (as text) when a search doesn't work
    if (data.Response === "False") {
      showProblem(getErrorMessage(data.Error, searchTerm));
      return;
    }

    movies = data.Search;
    resultCount.textContent = `Showing ${movies.length} of ${data.totalResults} for "${searchTerm}"`;
    renderMovies(sortMovies(movies, sortSelect.value));
  } catch (error) {
    console.error(error);
    showProblem("Cache can't reach the stockroom. Check your connection and try again.");
  } finally {
    // Runs every time, whether the search worked or not
    spinner.hidden = true;
    searchButton.disabled = false;
  }
}

// Shows a message next to tangled-up Cache
function showProblem(text) {
  message.textContent = text;
  messageImage.hidden = false;
}

function getErrorMessage(error, searchTerm) {
  if (error === "Movie not found!") {
    return `No "${searchTerm}" here. Somebody never returned it. Try another title.`;
  }
  if (error === "Too many results.") {
    return "Too many tapes match that. Try a longer title.";
  }
  return error; // for example, "Invalid API key!"
}

// ---------- Render ----------

function renderMovies(moviesToShow) {
  movieList.innerHTML = "";
  moviesToShow.forEach((movie, index) => {
    const card = createMovieCard(movie);
    card.style.setProperty("--spot", index); // staggers the animation in style.css
    movieList.append(card);
  });
}

function createMovieCard(movie) {
  const card = createElement("article", "movie-card");
  const box = createElement("div", "movie-card__box");
  const info = createElement("div", "movie-card__info");
  const tag = createElement("div", "movie-card__tag");

  const title = createElement("h3");
  title.textContent = movie.Title;

  const year = createElement("p");
  year.textContent = movie.Year;

  box.append(createPoster(movie));
  tag.append(title, year);
  info.append(tag);
  card.append(box, info);
  return card;
}

function createPoster(movie) {
  // OMDb sends the text "N/A" when it has no poster
  if (movie.Poster === "N/A") {
    return createChewedPoster();
  }

  const poster = createElement("img");
  poster.src = movie.Poster;
  poster.alt = `${movie.Title} poster`;
  // Some poster links are dead, so swap those out too
  poster.addEventListener("error", () => {
    poster.replaceWith(createChewedPoster());
  });
  return poster;
}

function createChewedPoster() {
  const chewed = createElement("div", "movie-card__no-poster");

  const cache = createElement("img");
  cache.src = "assets/cache-chewing.webp";
  cache.alt = "";

  const text = createElement("p");
  text.textContent = "Cache ate this one";

  chewed.append(cache, text);
  return chewed;
}

// Makes an element and gives it a class, if there is one
function createElement(tagName, className = "") {
  const element = document.createElement(tagName);
  element.className = className;
  return element;
}

// ---------- Sort ----------

function sortMovies(moviesToSort, sortBy) {
  // Sort a copy, so "Best match" can get the original order back
  const sorted = [...moviesToSort];

  if (sortBy === "az") {
    sorted.sort((a, b) => a.Title.localeCompare(b.Title));
  } else if (sortBy === "za") {
    sorted.sort((a, b) => b.Title.localeCompare(a.Title));
  } else if (sortBy === "newest") {
    sorted.sort((a, b) => getYear(b) - getYear(a));
  } else if (sortBy === "oldest") {
    sorted.sort((a, b) => getYear(a) - getYear(b));
  }

  return sorted;
}

// Year is text. parseInt reads the first number, so "2010–2015" becomes 2010.
function getYear(movie) {
  return parseInt(movie.Year, 10);
}
