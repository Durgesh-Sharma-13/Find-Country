
const nameInput = document.querySelector("#name");
const second = document.querySelector(".second");

let controller;

function generate(key, value, type = "text") {
    const keyDiv = document.createElement("div");
    keyDiv.className = "key";
    keyDiv.textContent = key;

    const valueDiv = document.createElement("div");
    valueDiv.className = "value";

    if (type === "image" && value) {
        const img = document.createElement("img");
        img.src = value;
        img.alt = "Country Flag";
        valueDiv.appendChild(img);
    } else if (type === "link" && value) {
        const a = document.createElement("a");
        a.href = value;
        a.target = "_blank";
        a.rel = "noopener noreferrer";
        a.textContent = "Open Google Maps";
        valueDiv.appendChild(a);
    } else {
        valueDiv.textContent = value ?? "N/A";
    }

    const items = document.createElement("div");
    items.className = "items";
    items.append(keyDiv, valueDiv);

    second.appendChild(items);
}

function showCountry(x) {

    generate("Name", x.name);
    generate("Capital", x.capital);
    generate(
        "Currencies",
        x.currencies?.map(c =>
            `${c.name} (${c.symbol || "N/A"})`
        ).join(", ")
    );

    generate("Flag", x.flags?.png || x.flags?.svg, "image");

    generate("Area", x.area?.toLocaleString() + " km²");
    generate("Population", x.population?.toLocaleString());
    generate("Region", x.region);
    generate("Subregion", x.subregion);

    generate("Timezones", x.timezones?.join(", "));

    generate(
        "Languages",
        x.languages?.map(l => l.name).join(", ")
    );

    generate("Native Name", x.nativeName);
    generate("Country Code", x.alpha2Code);
    generate("Calling Codes", x.callingCodes?.join(", "));

    generate("Landlocked", String(x.landlocked));
    generate("Independent", String(x.independent));
    generate("UN Member", String(x.unMember));

    generate("Continents", x.region);

    if (x.maps?.googleMaps) {
        generate("Maps", x.maps.googleMaps, "link");
    }
}

async function getAPIData() {

    const country = nameInput.value.trim();

    if (!country) {
        second.innerHTML = "";
        generate("Message", "Please enter a country name.");
        return;
    }

    if (controller) {
        controller.abort();
    }

    controller = new AbortController();
    const thisController = controller;

    second.innerHTML = "";
    generate("Status", "Loading...");

    try {

        const url =
            `https://countries.dev/name/${encodeURIComponent(country)}?full=true`;

        const response = await fetch(url, {
            method: "GET",
            signal: thisController.signal
        });

        if (!response.ok) {
            throw new Error(`Server returned HTTP ${response.status}`);
        }

        const data = await response.json();

        if (!Array.isArray(data) || data.length === 0) {
            throw new Error("No matching country found.");
        }

        second.innerHTML = "";

        data.forEach((x, index) => {

            if (index > 0) {
                const heading = document.createElement("h3");
                heading.textContent = "Another matching country";
                second.appendChild(heading);
            }

            showCountry(x);

        });

    } catch (error) {

        if (error.name === "AbortError") return;

        second.innerHTML = "";

        generate(
            "Error",
            error.message === "Failed to fetch"
                ? "Network or CORS error. Check your internet connection and browser console."
                : error.message
        );

        console.error("Country API Error:", error);

    } finally {

        if (controller === thisController) {
            controller = null;
        }

    }
}

nameInput.addEventListener("keydown", event => {
    if (event.key === "Enter") {
        getAPIData();
    }
});
