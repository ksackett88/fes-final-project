// Get a free key at https://www.omdbapi.com/apikey.aspx
const API_KEY = "{"Title":"Guardians of the Galaxy: Vol. 2","Year":"2017","Rated":"PG-13","Released":"05 May 2017","Runtime":"136 min","Genre":"Action, Adventure, Comedy","Director":"James Gunn","Writer":"James Gunn, Dan Abnett, Andy Lanning","Actors":"Chris Pratt, Zoe Saldaña, Dave Bautista","Plot":"The Guardians struggle to keep together as a team while dealing with their personal family issues, notably Star-Lord's encounter with his father, the ambitious celestial being Ego.","Language":"English","Country":"United States","Awards":"Nominated for 1 Oscar. 15 wins & 62 nominations total","Poster":"https://m.media-amazon.com/images/M/MV5BNWE5MGI3MDctMmU5Ni00YzI2LWEzMTQtZGIyZDA5MzQzNDBhXkEyXkFqcGc@._V1_QL75_UX380_CR0,1,380,562_.jpg","Ratings":[{"Source":"Internet Movie Database","Value":"7.6/10"},{"Source":"Rotten Tomatoes","Value":"85%"},{"Source":"Metacritic","Value":"67/100"}],"Metascore":"67","imdbRating":"7.6","imdbVotes":"849,165","imdbID":"tt3896198","Type":"movie","DVD":"N/A","BoxOffice":"$389,813,101","Production":"";
const API_URL = "https://www.omdbapi.com/";

const searchForm = document.querySelector("#search-form");
const searchInput = document.querySelector("#search-input");
const searchButton = document.querySelector("#search-form button");
const sortSelect = document.querySelector("#sort-select");
const spinner = document.querySelector("#spinner");
const message = document.querySelector("#message");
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

// ---------- Fetch ----------

async function searchMovies(searchTerm) {
  // Clear the last search and show the spinner
  movies = [];
  movieList.innerHTML = "";
  message.textContent = "";
  spinner.hidden = false;
  searchButton.disabled = true; // one search at a time

  try {
    const url = `${API_URL}?apikey=${API_KEY}&s=${encodeURIComponent(searchTerm)}`;
    const response = await fetch(url);
    const data = await response.json();

    // OMDb sends Response: "False" (as text) when a search doesn't work
    if (data.Response === "False") {
      message.textContent = getErrorMessage(data.Error, searchTerm);
      return;
    }

    movies = data.Search;
    renderMovies(sortMovies(movies, sortSelect.value));
  } catch (error) {
    console.error(error);
    message.textContent = "Something went wrong. Check your connection and try again.";
  } finally {
    // Runs every time, whether the search worked or not
    spinner.hidden = true;
    searchButton.disabled = false;
  }
}

function getErrorMessage(error, searchTerm) {
  if (error === "Movie not found!") {
    return `No results for "${searchTerm}". Try another title.`;
  }
  if (error === "Too many results.") {
    return "Too many matches. Try a longer title.";
  }
  return error; // for example, "Invalid API key!"
}

// ---------- Render ----------

function renderMovies(moviesToShow) {
  movieList.innerHTML = "";
  moviesToShow.forEach((movie) => {
    movieList.append(createMovieCard(movie));
  });
}

function createMovieCard(movie) {
  const card = document.createElement("article");
  card.className = "movie-card";

  const info = document.createElement("div");
  info.className = "movie-card__info";

  const title = document.createElement("h3");
  title.textContent = movie.Title;

  const year = document.createElement("p");
  year.textContent = movie.Year;

  info.append(title, year);
  card.append(createPoster(movie), info);
  return card;
}

function createPoster(movie) {
  // OMDb sends the text "N/A" when it has no poster
  if (movie.Poster === "N/A") {
    return createPosterFallback();
  }

  const poster = document.createElement("img");
  poster.src = movie.Poster;
  poster.alt = `${movie.Title} poster`;
  // Some poster links are dead, so swap those out too
  poster.addEventListener("error", () => {
    poster.replaceWith(createPosterFallback());
  });
  return poster;
}

function createPosterFallback() {
  const fallback = document.createElement("div");
  fallback.className = "movie-card__no-poster";
  fallback.textContent = "No poster";
  return fallback;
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
