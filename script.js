/* =========================================================
   DOM ELEMEK LEKÉRÉSE
   Itt eltároljuk azokat a HTML elemeket, amelyekkel dolgozni fogunk.
========================================================= */
const galleryGrid = document.getElementById("galleryGrid");
const filterButtons = document.querySelectorAll(".filter-btn");
const hamburger = document.getElementById("hamburger");
const navLinks = document.getElementById("navLinks");

/* Ebben a tömbben tároljuk majd a JSON fájlból betöltött műalkotásokat. */
let artworks = [];

/* =========================================================
   HAMBURGER MENÜ MŰKÖDÉSE
   Mobilnézetben kattintásra megnyitja vagy bezárja a menüt.
========================================================= */
hamburger.addEventListener("click", () => {
    navLinks.classList.toggle("open");
});

/* Ha mobilon rákattintunk egy menüpontra, a menü automatikusan bezáródik. */
navLinks.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", () => {
        navLinks.classList.remove("open");
    });
});

/* =========================================================
   JSON ADATOK BETÖLTÉSE
   A fetch() beolvassa az artworks.json fájlt, majd megjeleníti az adatokat.
   Fontos: ezt érdemes Live Serverrel futtatni, mert sima fájlmegnyitásnál
   egyes böngészők blokkolhatják a JSON betöltését.
========================================================= */
fetch("artworks.json")
    .then(response => response.json())
    .then(data => {
        artworks = data;
        displayArtworks(artworks);
    })
    .catch(error => {
        galleryGrid.innerHTML = `
            <p class="error-message">
                Nem sikerült betölteni az artworks.json fájlt. Indítsd el a projektet Live Serverrel!
            </p>
        `;
        console.error("JSON betöltési hiba:", error);
    });

/* =========================================================
   MŰALKOTÁSOK MEGJELENÍTÉSE
   A függvény paraméterként megkapja a megjelenítendő alkotásokat,
   majd ezekből HTML kártyákat készít.
========================================================= */
function displayArtworks(items) {
    /* Először kiürítjük a galériát, hogy szűréskor ne duplázódjanak a kártyák. */
    galleryGrid.innerHTML = "";

    /* Ha nincs találat a kiválasztott kategóriában, üzenetet jelenítünk meg. */
    if (items.length === 0) {
        galleryGrid.innerHTML = "<p>Nincs megjeleníthető alkotás ebben a kategóriában.</p>";
        return;
    }

    /* Végigmegyünk az alkotásokon és minden elemhez létrehozunk egy kártyát. */
    items.forEach(artwork => {
        const card = document.createElement("article");
        card.classList.add("art-card");

        /* Ha az alkotás nem elérhető, kap egy unavailable osztályt. */
        if (!artwork.available) {
            card.classList.add("unavailable");
        }

        /* A kártya HTML tartalma: kép, cím, művész, évszám, kategória, ár és gomb. */
        card.innerHTML = `
            <img src="${artwork.image}" alt="${artwork.title}">

            <div class="art-card-content">
                <h3>${artwork.title}</h3>
                <p><strong>Művész:</strong> ${artwork.artist}</p>
                <p><strong>Évszám:</strong> ${artwork.year}</p>
                <p><strong>Kategória:</strong> ${artwork.category}</p>
                <p class="price">${formatPrice(artwork.price)}</p>

                <span class="status ${artwork.available ? "" : "unavailable-text"}">
                    ${artwork.available ? "Elérhető" : "Nem elérhető"}
                </span>

                <button class="art-button" ${artwork.available ? "" : "disabled"}>
                    ${artwork.available ? "Érdekel" : "Nem elérhető"}
                </button>
            </div>
        `;

        /* A kész kártyát hozzáadjuk a galéria rácshoz. */
        galleryGrid.appendChild(card);
    });
}

/* =========================================================
   ÁR FORMÁZÁSA
   A számként megadott árat magyar formátumban, Ft-tal jelenítjük meg.
========================================================= */
function formatPrice(price) {
    return new Intl.NumberFormat("hu-HU", {
        style: "currency",
        currency: "HUF",
        maximumFractionDigits: 0
    }).format(price);
}

/* =========================================================
   KATEGÓRIASZŰRÉS
   A gombokon lévő data-category érték alapján szűrjük az alkotásokat.
========================================================= */
filterButtons.forEach(button => {
    button.addEventListener("click", () => {
        const selectedCategory = button.dataset.category;

        /* Aktív osztály kezelése: mindig csak a kiválasztott gomb legyen aktív. */
        filterButtons.forEach(btn => btn.classList.remove("active"));
        button.classList.add("active");

        /* Ha az Összes gomb aktív, minden alkotást megjelenítünk. */
        if (selectedCategory === "Összes") {
            displayArtworks(artworks);
            return;
        }

        /* Egyébként csak azokat jelenítjük meg, amelyek kategóriája megegyezik. */
        const filteredArtworks = artworks.filter(artwork => artwork.category === selectedCategory);
        displayArtworks(filteredArtworks);
    });
});
