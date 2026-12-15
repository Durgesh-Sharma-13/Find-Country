
let center = document.querySelector(".center");
let nameInput = document.querySelector("#name");
let second = document.querySelector(".second");

function generate(key, value) {
    let keyDiv = document.createElement("div");
    keyDiv.classList.add("key");
    keyDiv.textContent = key;

    let valueDiv = document.createElement("div");
    valueDiv.classList.add("value");

    if (key === "flag") {
        let img = document.createElement("img");
        img.src = value;
        img.alt = "Country Flag";
        valueDiv.appendChild(img);
    }
    else if (key === "maps") {
        let a = document.createElement("a");
        a.href = value;
        a.target = "_blank";
        a.rel = "noopener noreferrer";
        a.textContent = "Click Here to Open Google Maps";
        valueDiv.appendChild(a);
    }
    else {
        valueDiv.textContent = value;
    }

    let itemsDiv = document.createElement("div");
    itemsDiv.classList.add("items");

    itemsDiv.appendChild(keyDiv);
    itemsDiv.appendChild(valueDiv);

    second.appendChild(itemsDiv);
}

async function getAPIData() {

    let country = nameInput.value.trim();

    if (!country) {
        alert("Please enter a country name");
        return;
    }

    try {

        let response = await fetch(
            "https://restcountries.com/v3.1/name/" +
            encodeURIComponent(country)
        );

        if (!response.ok) {
            throw new Error("Country not found!");
        }

        let data = await response.json();

        // Clear previous results
        second.innerHTML = "";

        data.forEach(x => {

            generate("name", x.name.official);

            generate("capital", x.capital?.join(", ") || "N/A");

            generate(
                "currencies",
                x.currencies
                    ? Object.values(x.currencies)
                        .map(c => `${c.name} (${c.symbol || "N/A"})`)
                        .join(", ")
                    : "N/A"
            );

            generate("flag", x.flags.png);

            generate(
                "area",
                x.area.toLocaleString() + " km²"
            );

            generate(
                "population",
                x.population.toLocaleString()
            );

            generate("region", x.region);

            generate("subregion", x.subregion || "N/A");

            generate("continents", x.continents.join(", "));

            generate("timezones", x.timezones.join(", "));

            generate("landlocked", String(x.landlocked));

            generate("independent", String(x.independent));

            generate("unMember", String(x.unMember));

            generate("maps", x.maps.googleMaps);

            generate(
                "languages",
                x.languages
                    ? Object.values(x.languages).join(", ")
                    : "N/A"
            );

        });

    }
    catch (error) {

        second.innerHTML = "";

        generate("Error", error.message);

        console.error(error);

    }
}
