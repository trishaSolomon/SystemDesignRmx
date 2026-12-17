const apiURL = "https://www.themealdb.com/api/json/v1/1/random.php";
const button = document.getElementById("randomizeBtn");
const status = document.getElementById("status");
const image = document.getElementById("mealImage");
const mealName = document.getElementById("randomMealName");
const mealDetails = document.getElementById("mealDetails");
const mealDetailsContent = document.getElementById("mealDetailsContent");
const favouriteButton = document.getElementById("favouriteBtn");
const favouriteIcon = favouriteButton.querySelector("img");
// Storage revision suggested by Copilot.
const favouriteMealsContainer = document.getElementById("favouriteMeals");
const favouriteMealsStorageKey = "favouriteMeals";
let currentMeal = null;
// favoriteMeals is kept empty since it will be randomized.
let favouriteMeals = [];


function loadFavouriteMeals() {
  const savedMeals = localStorage.getItem(favouriteMealsStorageKey);
  return savedMeals ? JSON.parse(savedMeals) : [];
}

function saveFavouriteMeals(meals) {
  try {
    localStorage.setItem(favouriteMealsStorageKey, JSON.stringify(meals));
    return true;
  } catch (error) {
    console.error("Unable to save favourite meals:", error);
    status.textContent = "Unable to save favourites. Please try again.";
    return false;
  }
}

async function updateStoredFavourite(meal, isFavourite) {
  const response = await fetch(
    `/api/meal-favourite?mealId=${encodeURIComponent(meal.idMeal)}`,
    {
      method: isFavourite ? "PUT" : "DELETE",
      headers: isFavourite ? { "Content-Type": "application/json" } : {},
      body: isFavourite ? JSON.stringify({ name: meal.strMeal }) : undefined,
    }
  );
  if (!response.ok) {
    throw new Error(`Favourite API returned ${response.status}`);
  }
}

function updateFavouriteButton() {
  const isFavourite = currentMeal && favouriteMeals.some(
    (meal) => meal.idMeal === currentMeal.idMeal
  );
  favouriteIcon.src = isFavourite ? "heart-fill.svg" : "heart-outline.svg";
  favouriteIcon.alt = isFavourite ? "Remove from Favourites" : "Add to Favourites";
  favouriteButton.setAttribute("aria-pressed", String(Boolean(isFavourite)));
}

function renderFavouriteMeals() {
  const meals = favouriteMeals.map((meal) => {
    const item = document.createElement("article");
    item.className = "favourite-meal";

    const mealButton = document.createElement("button");
    mealButton.type = "button";
    mealButton.className = "favourite-meal-name";
    mealButton.dataset.mealId = meal.idMeal;

    const mealImage = document.createElement("img");
    mealImage.src = meal.strMealThumb;
    mealImage.alt = meal.strMeal;
    mealButton.appendChild(mealImage);

    item.appendChild(mealButton);
    return item;
  });

  favouriteMealsContainer.replaceChildren(...meals);
}


// Popup of Meal info. Edited with Copilot.
function renderMealDetails(meal) {
  const content = document.createDocumentFragment();
  const title = document.createElement("h2");
  title.textContent = meal.strMeal;
  content.appendChild(title);

  const metadata = [];
  if (metadata) {
    const description = document.createElement("p");
    description.className = "meal-details-meta";
    description.textContent = metadata;
    content.appendChild(description);
  }

   const ingredients = [];
  for (let index = 1; index <= 20; index += 1) {
    const ingredient = meal[`strIngredient${index}`]?.trim();
    if (ingredient) {
      const measure = meal[`strMeasure${index}`]?.trim();
      ingredients.push(measure ? `${measure} ${ingredient}` : ingredient);
    }
  }

  if (ingredients.length) {
    const ingredientsTitle = document.createElement("h3");
    ingredientsTitle.textContent = "Ingredients";
    content.appendChild(ingredientsTitle);

    const list = document.createElement("ul");
    ingredients.forEach((ingredient) => {
      const item = document.createElement("li");
      item.textContent = ingredient;
      list.appendChild(item);
    });
    content.appendChild(list);
  }

  if (meal.strInstructions) {
    const instructionsTitle = document.createElement("h3");
    instructionsTitle.textContent = "Instructions";
    content.appendChild(instructionsTitle);

    const instructions = document.createElement("p");
    instructions.className = "meal-instructions";
    instructions.textContent = meal.strInstructions;
    content.appendChild(instructions);
  }

  mealDetailsContent.replaceChildren(content);
}


// Button function.
async function loadMeal() {
  status.textContent = "";
  button.disabled = true;

  try {
    const response = await fetch(apiURL);
    if (!response.ok) {
      throw new Error(`Meal API returned ${response.status}`);
    }

    const result = await response.json();

    const meal = result.meals && result.meals[0];
    if (!meal || !meal.strMealThumb) {
      throw new Error("No image can be found from the API.");
    }

  // GET image from API. Revised with Copilot
    image.src = meal.strMealThumb;
    mealName.textContent = meal.strMeal || "";
    mealName.disabled = false;
    currentMeal = meal;
    updateFavouriteButton();
    renderMealDetails(meal);
    status.textContent = "";
  } catch (error) {
    console.error(error);
    status.textContent = "There was an error getting a meal. Please try again.";
  } finally {
    button.disabled = false;
  }
}

button.addEventListener("click", loadMeal);
loadMeal();


// Save meal as a favourite. Revised with Copilot.
favouriteMeals = loadFavouriteMeals();
renderFavouriteMeals();
updateFavouriteButton();

favouriteButton.addEventListener("click", async () => {
  if (!currentMeal) {
    return;
  }

  const existingIndex = favouriteMeals.findIndex(
    (meal) => meal.idMeal === currentMeal.idMeal
  );
  const updatedMeals = existingIndex === -1
    ? [...favouriteMeals, currentMeal]
    : favouriteMeals.filter((meal) => meal.idMeal !== currentMeal.idMeal);

  favouriteButton.disabled = true;
  favouriteIcon.classList.add("loading");
  try {
    await updateStoredFavourite(currentMeal, existingIndex === -1);
    if (saveFavouriteMeals(updatedMeals)) {
      favouriteMeals = updatedMeals;
      renderFavouriteMeals();
      updateFavouriteButton();
      status.textContent = existingIndex === -1
        ? "Meal added to favourites."
        : "Meal removed from favourites.";
    }
  } catch (error) {
    console.error("Unable to update favourited meal.");
    status.textContent = "Unable to save as a favourite. Please try again.";
  } finally {
    favouriteIcon.classList.remove("loading");
    favouriteButton.disabled = false;
  }
});

favouriteMealsContainer.addEventListener("click", (event) => {
  const nameButton = event.target.closest(".favourite-meal-name");
  if (nameButton) {
    currentMeal = favouriteMeals.find((meal) => meal.idMeal === nameButton.dataset.mealId);
    if (currentMeal) {
      mealName.textContent = currentMeal.strMeal;
      image.src = currentMeal.strMealThumb;
      mealName.disabled = false;
      renderMealDetails(currentMeal);
      updateFavouriteButton();
      if (!mealDetails.matches(":popover-open")) {
        mealDetails.showPopover();
      }
    }
  }
});

