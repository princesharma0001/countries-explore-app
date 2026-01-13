const API_BASE_URL = 'https://restcountries.com/v3.1';

export const fetchAllCountries = async () => {
  try {
    // Fetch fields needed for list view: name, flags (required), region (for display), cca2/cca3 (for favorites)
    // Following requirement pattern: https://restcountries.com/v3.1/all?fields=name,flags
    const response = await fetch(
      `${API_BASE_URL}/all?fields=name,flags,region,cca2,cca3`
    );
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error fetching countries:', error);
    throw error;
  }
};

export const fetchCountryDetails = async (countryCode) => {
  try {
    // Fetch full details for detail screen
    const response = await fetch(
      `${API_BASE_URL}/alpha/${encodeURIComponent(countryCode)}?fields=name,flags,region,population,languages,currencies,timezones,cca2,cca3`
    );
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error fetching country details:', error);
    throw error;
  }
};

export const fetchCountryByName = async (name) => {
  try {
    const response = await fetch(
      `${API_BASE_URL}/name/${encodeURIComponent(name)}?fields=name,flags,region,population,languages,currencies,timezones,cca2,cca3`
    );
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    const data = await response.json();
    return data[0]; // Return first result
  } catch (error) {
    console.error('Error fetching country:', error);
    throw error;
  }
};

