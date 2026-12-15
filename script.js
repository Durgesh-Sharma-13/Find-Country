
const nameInput = document.querySelector("#name");
const second = document.querySelector(".second");

let currentRequest = null;

function generate(key, value, type = "text") {
    const keyDiv = document.createElement("div");
    keyDiv.className = "key";
    keyDiv.textContent = key;

    const valueDiv = document.createElement("div");
    valueDiv.className = "value";

    if (type === "image") {
        const img = document.createElement("img");
        img.src = value;
        img.alt = "Country Flag";
        valueDiv.appendChild(img);
    } else if (type === "link") {
        const a = document.createElement("a");
        a.href = value;
        a.target = "_blank";
        a.rel = "noopener noreferrer";
        a.textContent = "Open Google Maps";
        valueDiv.appendChild(a);
    } else {
        valueDiv.textContent = value ?? "N/A";
    }

    const itemsDiv = document.createElement("div");
    itemsDiv.className = "items";
    itemsDiv.append(keyDiv, valueDiv);

    second.appendChild(itemsDiv);
}

function showCountry(country) {
    generate("Official Name", country.name?.official);
    generate("Common Name", country.name?.common);
    generate("Capital", country.capital?.join(", ") || "N/A");

    const currencies = country.currencies
        ? Object.values(country.currencies)
            .map(c => `${c.name} (${c.symbol || "N/A"})`)
            .join(", ")
        : "N/A";

    generate("Currencies", currencies);
    generate("Flag", country.flags?.png, "image");
    generate("Area", country.area?.toLocaleString() + " km²");
    generate("Population", country.population?.toLocaleString());
    generate("Region", country.region);
    generate("Subregion", country.subregion);
    generate("Continents", country.continents?.join(", "));
    generate("Timezones", country.timezones?.join(", "));
    generate("Languages",
        country.languages
            ? Object.values(country.languages).join(", ")
            : "N/A"
    );

    generate("Landlocked", String(country.landlocked));
    generate("Independent", String(country.independent));
    generate("UN Member", String(country.unMember));

    if (country.maps?.googleMaps) {
        generate("Maps", country.maps.googleMaps, "link");
    }
}

async function getAPIData() {
    const country = nameInput.value.trim();

    if (!country) {
        second.innerHTML = "";
        generate("Message", "Please enter a country name.");
        nameInput.focus();
        return;
    }

    // Cancel an older search if a new one starts
    if (currentRequest) {
        currentRequest.abort();
    }

    currentRequest = new AbortController();

    second.innerHTML = "";
    generate("Status", "Loading...");

    try {
        const response = await fetch(
            `https://restcountries.com/v3.1/name/${encodeURIComponent(country)}`,
            { signal: currentRequest.signal }
        );

        if (!response.ok) {
            throw new Error(
                response.status === 404
                    ? "Country not found. Check the spelling."
                    : "Unable to fetch country information."
            );
        }

        const data = await response.json();

        second.innerHTML = "";

        data.forEach((countryData, index) => {
            if (index > 0) {
                const separator = document.createElement("div");
                separator.style.gridColumn = "1 / -1";
                separator.textContent = "Other matching country";
                second.appendChild(separator);
            }

            showCountry(countryData);
        });

    } catch (error) {
        if (error.name === "AbortError") return;

        second.innerHTML = "";
        generate("Error", error.message);

        console.error(error);

    } finally {
        currentRequest = null;
    }
}
