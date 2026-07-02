/**
 * Temperature Conversion Program (Node.js)
 * ------------------------------------------
 * Converts a temperature value between Celsius, Fahrenheit, and Kelvin.
 * Runs in a loop until the user chooses to exit.
 *
 * Run with: node temperature_converter.js
 */

const readline = require("readline");

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

// Wrap readline's callback style in a Promise so we can use async/await.
function ask(question) {
  return new Promise((resolve) => rl.question(question, (answer) => resolve(answer)));
}

// ----------------------------------------------------------------------
// CONVERSION FUNCTIONS
// Each function handles ONE specific conversion so the logic stays
// isolated, testable, and easy to read.
// ----------------------------------------------------------------------

function celsiusToFahrenheit(c) {
  return (c * 9) / 5 + 32;
}

function celsiusToKelvin(c) {
  return c + 273.15;
}

function fahrenheitToCelsius(f) {
  return ((f - 32) * 5) / 9;
}

function fahrenheitToKelvin(f) {
  return ((f - 32) * 5) / 9 + 273.15;
}

function kelvinToCelsius(k) {
  return k - 273.15;
}

function kelvinToFahrenheit(k) {
  return ((k - 273.15) * 9) / 5 + 32;
}

// ----------------------------------------------------------------------
// VALIDATION FUNCTIONS
// ----------------------------------------------------------------------

/**
 * Prompt the user for a temperature unit and validate it.
 * Accepts: C, F, K (case-insensitive). Repeats until valid input is given.
 * Returns the unit as a single uppercase letter.
 */
async function getValidUnit() {
  const validUnits = new Set(["C", "F", "K"]);
  while (true) {
    const raw = (await ask("Enter the original unit (C = Celsius, F = Fahrenheit, K = Kelvin): ")).trim().toUpperCase();
    if (validUnits.has(raw)) return raw;
    console.log(`Error: '${raw}' is not a valid unit. Please enter C, F, or K.\n`);
  }
}

/**
 * Prompt the user for a numeric temperature value and validate it.
 * Handles non-numeric input gracefully.
 * Also enforces the physical lower bound for each unit (absolute zero).
 */
async function getValidTemperature(unit) {
  const absoluteZero = { C: -273.15, F: -459.67, K: 0.0 };

  while (true) {
    const raw = (await ask(`Enter the temperature value in ${unit}: `)).trim();
    const value = Number(raw);

    if (raw === "" || Number.isNaN(value)) {
      console.log(`Error: '${raw}' is not a valid number. Please try again.\n`);
      continue;
    }

    if (value < absoluteZero[unit]) {
      console.log(
        `Error: ${value} ${unit} is below absolute zero (${absoluteZero[unit]} ${unit}). ` +
          `Please enter a physically valid temperature.\n`
      );
      continue;
    }

    return value;
  }
}

// ----------------------------------------------------------------------
// CORE CONVERSION DISPATCHER
// ----------------------------------------------------------------------

/**
 * Given a temperature value and its unit, compute the equivalent
 * values in the other two units.
 * Returns an object: { Celsius, Fahrenheit, Kelvin }
 */
function convertTemperature(value, unit) {
  switch (unit) {
    case "C":
      return {
        Celsius: value,
        Fahrenheit: celsiusToFahrenheit(value),
        Kelvin: celsiusToKelvin(value),
      };
    case "F":
      return {
        Celsius: fahrenheitToCelsius(value),
        Fahrenheit: value,
        Kelvin: fahrenheitToKelvin(value),
      };
    case "K":
      return {
        Celsius: kelvinToCelsius(value),
        Fahrenheit: kelvinToFahrenheit(value),
        Kelvin: value,
      };
    default:
      // Defensive check; should never trigger because unit is pre-validated.
      throw new Error("Unsupported unit encountered in convertTemperature().");
  }
}

// ----------------------------------------------------------------------
// DISPLAY FUNCTIONS
// ----------------------------------------------------------------------

function displayMenu() {
  console.log("=".repeat(42));
  console.log("       TEMPERATURE CONVERSION PROGRAM");
  console.log("=".repeat(42));
  console.log("Convert a temperature between Celsius, Fahrenheit, and Kelvin.");
  console.log("Type 'exit' at any unit prompt to quit.\n");
}

/**
 * Print the conversion result in a clean, aligned format.
 * Only the two non-source units are shown as 'converted' values.
 */
function displayResult(originalValue, originalUnit, results) {
  const unitSymbols = { Celsius: "°C", Fahrenheit: "°F", Kelvin: "K" };
  const unitFullName = { C: "Celsius", F: "Fahrenheit", K: "Kelvin" };

  console.log("-".repeat(42));
  console.log("Input:");
  console.log(`Temperature : ${originalValue.toFixed(2)} ${unitSymbols[unitFullName[originalUnit]]}`);
  console.log("Converted Values:");

  for (const [name, val] of Object.entries(results)) {
    if (name === unitFullName[originalUnit]) continue; // skip re-printing the source unit
    const label = name.padEnd(10);
    console.log(`${label} : ${val.toFixed(2)} ${unitSymbols[name]}`);
  }

  console.log("-".repeat(42) + "\n");
}

// ----------------------------------------------------------------------
// MAIN PROGRAM LOOP
// ----------------------------------------------------------------------

async function main() {
  displayMenu();

  while (true) {
    const choice = (await ask("Press Enter to convert a temperature, or type 'exit' to quit: ")).trim().toLowerCase();
    if (choice === "exit") {
      console.log("\nThank you for using the Temperature Conversion Program. Goodbye!");
      break;
    }

    try {
      const unit = await getValidUnit();
      const value = await getValidTemperature(unit);
      const results = convertTemperature(value, unit);
      displayResult(value, unit, results);
    } catch (err) {
      // Catch-all safety net for any unexpected runtime error.
      console.log(`An unexpected error occurred: ${err.message}\n`);
    }
  }

  rl.close();
}

main();
