
"use strict";

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => document.querySelectorAll(selector);

// Navigation
function showPage(pageName) {
    document.querySelectorAll(".page").forEach(page => {
        page.classList.toggle("active", page.id === pageName);
    });

    document.querySelectorAll(".nav-button").forEach(button => {
        button.classList.toggle(
            "active",
            button.dataset.page === pageName
        );
    });
}

$$(".nav-button").forEach(button => {
    button.addEventListener("click", () => {
        showPage(button.dataset.page);
    });
});

$$("[data-goto]").forEach(button => {
    button.addEventListener("click", () => {
        showPage(button.dataset.goto);
    });
});

// Aircraft profiles
const aircraftSelect = $("#aircraftSelect");

const checklists = {
    "Fenix A320": [
        "Parking brake — SET",
        "Fuel quantity — CHECK",
        "ADIRS — NAV",
        "Battery — ON",
        "External power — AS REQUIRED",
        "Fuel pumps — CHECK",
        "Beacon — ON",
        "Before start checklist — COMPLETE"
    ],
    "FlyByWire A380X": [
        "Parking brake — SET",
        "Aircraft power — CHECK",
        "Fuel quantity — CHECK",
        "ADIRS — NAV",
        "External power — AS REQUIRED",
        "Flight plan — CHECK",
        "Beacon — ON",
        "Before start checklist — COMPLETE"
    ],
    "Headwind 787": [
        "Parking brake — SET",
        "Battery — ON",
        "APU — CHECK",
        "Fuel quantity — CHECK",
        "Flight plan — CHECK",
        "Hydraulics — CHECK",
        "Beacon — ON",
        "Before start checklist — COMPLETE"
    ],
    "Cessna Citation Longitude": [
        "Parking brake — SET",
        "Battery — CHECK",
        "Fuel quantity — CHECK",
        "Flight controls — CHECK",
        "Avionics — CHECK",
        "Hydraulics — CHECK",
        "Beacon — ON",
        "Before taxi checklist — COMPLETE"
    ]
};

let checklistState = {};

function getAircraft() {
    return aircraftSelect.value;
}

function renderChecklist() {
    const aircraft = getAircraft();
    const items = checklists[aircraft] || [];
    const container = $("#checklistItems");

    $("#checklistTitle").textContent = aircraft;
    container.innerHTML = "";

    if (!checklistState[aircraft]) {
        checklistState[aircraft] = [];
    }

    items.forEach((item, index) => {
        const checked = checklistState[aircraft].includes(index);

        const label = document.createElement("label");
        label.className = "checklist-item" + (checked ? " done" : "");

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = checked;

        const text = document.createElement("span");
        text.textContent = item;

        checkbox.addEventListener("change", () => {
            if (checkbox.checked) {
                if (!checklistState[aircraft].includes(index)) {
                    checklistState[aircraft].push(index);
                }
            } else {
                checklistState[aircraft] =
                    checklistState[aircraft].filter(i => i !== index);
            }

            saveData();
            renderChecklist();
        });

        label.append(checkbox, text);
        container.appendChild(label);
    });

    updateProgress();
}

function updateProgress() {
    const aircraft = getAircraft();
    const total = checklists[aircraft].length;
    const completed = (checklistState[aircraft] || []).length;

    $("#checklistProgress").textContent =
        `${completed} / ${total} completed`;
}

aircraftSelect.addEventListener("change", () => {
    saveData();
    renderChecklist();
});

$("#resetChecklist").addEventListener("click", () => {
    checklistState[getAircraft()] = [];
    saveData();
    renderChecklist();
});

// Flight planning
$("#saveRoute").addEventListener("click", () => {
    const departure = $("#departure").value.trim().toUpperCase();
    const arrival = $("#arrival").value.trim().toUpperCase();

    if (!/^[A-Z]{4}$/.test(departure) ||
        !/^[A-Z]{4}$/.test(arrival)) {
        alert("Please enter valid four-letter ICAO codes.");
        return;
    }

    $("#departure").value = departure;
    $("#arrival").value = arrival;

    $("#overviewDeparture").textContent = departure;
    $("#overviewArrival").textContent = arrival;

    saveData();
});

$("#simbriefButton").addEventListener("click", () => {
    const id = $("#pilotId").value.trim();

    if (!/^\d{1,7}$/.test(id)) {
        $("#simbriefStatus").textContent =
            "Please enter a numeric SimBrief Pilot ID.";
        return;
    }

    $("#simbriefStatus").textContent =
        "SimBrief connection has not yet been implemented.";
});

// Notes
$("#saveNotes").addEventListener("click", () => {
    saveData();
    $("#saveNotes").textContent = "Saved!";
    setTimeout(() => {
        $("#saveNotes").textContent = "Save notes";
    }, 1500);
});

// Local storage
function saveData() {
    const data = {
        aircraft: getAircraft(),
        checklistState,
        departure: $("#departure").value,
        arrival: $("#arrival").value,
        notes: $("#flightNotes").value,
        pilotId: $("#pilotId").value
    };

    try {
        localStorage.setItem("aeropad-data", JSON.stringify(data));
    } catch (error) {
        console.warn("Could not save AeroPad data:", error);
    }
}

function loadData() {
    try {
        const saved = localStorage.getItem("aeropad-data");

        if (!saved) return;

        const data = JSON.parse(saved);

        if (checklists[data.aircraft]) {
            aircraftSelect.value = data.aircraft;
        }

        checklistState = data.checklistState || {};

        $("#departure").value = data.departure || "EGLL";
        $("#arrival").value = data.arrival || "EHAM";
        $("#flightNotes").value = data.notes || "";
        $("#pilotId").value = data.pilotId || "";

        $("#overviewDeparture").textContent = $("#departure").value;
        $("#overviewArrival").textContent = $("#arrival").value;

    } catch (error) {
        console.warn("Could not load AeroPad data:", error);
    }
}

["departure", "arrival", "flightNotes", "pilotId"].forEach(id => {
    $("#" + id).addEventListener("change", saveData);
});

loadData();
renderChecklist();

console.log("AeroPad initialized successfully.");
