const API_URL = 'http://localhost:5000';

async function searchNationality() {
    const nameInput = document.getElementById('nameInput');
    const name = nameInput.value.trim();

    if (!name) {
        showError('Please enter a name');
        return;
    }

    // UI elementlarni olish
    const loadingDiv = document.querySelector('.loading');
    const errorDiv = document.querySelector('.error');
    const resultsContent = document.querySelector('.results-content');
    const nationalityList = document.getElementById('nationalityList');

    // Loadingni ko'rsatish
    loadingDiv.style.display = 'block';
    errorDiv.style.display = 'none';
    resultsContent.style.display = 'none';
    nationalityList.innerHTML = '';

    try {
        // API dan ma'lumot olish
        const response = await fetch(`${API_URL}/names?name=${encodeURIComponent(name)}`);

        if (!response.ok) {
            throw new Error('Network response was not ok');
        }

        const data = await response.json();

        // Natijalarni ko'rsatish
        displayResults(data, name);

    } catch (error) {
        console.error('Error:', error);
        showError('Failed to fetch data. Please make sure JSON Server is running on port 5000');
    } finally {
        loadingDiv.style.display = 'none';
    }
}

async function displayResults(data, searchName) {
    const resultsContent = document.querySelector('.results-content');
    const nationalityList = document.getElementById('nationalityList');
    const errorDiv = document.querySelector('.error');

    if (!data || data.length === 0) {
        errorDiv.style.display = 'block';
        errorDiv.innerHTML = `No results found for "${searchName}"`;
        resultsContent.style.display = 'none';
        return;
    }

    // Natijalarni foiz bo'yicha kamayish tartibida saralash
    const sortedData = [...data].sort((a, b) => b.percentage - a.percentage);

    // Millatlar ma'lumotlarini olish
    let nationalitiesMap = {};
    try {
        const nationalitiesResponse = await fetch(`${API_URL}/nationalities`);
        const nationalitiesData = await nationalitiesResponse.json();
        nationalitiesMap = nationalitiesData.reduce((map, item) => {
            map[item.code] = item.name;
            return map;
        }, {});
    } catch (error) {
        console.warn('Could not fetch nationalities data');
    }

    // Natijalarni HTML ga qo'shish
    nationalityList.innerHTML = '';

    sortedData.forEach(item => {
        const countryName = nationalitiesMap[item.nationality] || item.nationality;
        const nationalityDiv = document.createElement('div');
        nationalityDiv.className = 'nationality-item';
        nationalityDiv.innerHTML = `
            <div>
                <span class="country-code">${item.nationality}</span>
                <span class="country-name">${countryName}</span>
            </div>
            <span class="percentage">${item.percentage}%</span>
        `;
        nationalityList.appendChild(nationalityDiv);
    });

    resultsContent.style.display = 'block';
    errorDiv.style.display = 'none';
}

function showError(message) {
    const errorDiv = document.querySelector('.error');
    const resultsContent = document.querySelector('.results-content');
    const loadingDiv = document.querySelector('.loading');

    loadingDiv.style.display = 'none';
    resultsContent.style.display = 'none';
    errorDiv.style.display = 'block';
    errorDiv.innerHTML = message;
}

// Enter tugmasi bilan submit qilish
document.getElementById('nameInput').addEventListener('keypress', function (event) {
    if (event.key === 'Enter') {
        event.preventDefault();
        searchNationality();
    }
});

// Submit tugmasi event listener
document.getElementById('submitBtn').addEventListener('click', searchNationality);

// Sahifa yuklanganda JSON Server ishlayotganligini tekshirish
async function checkServerStatus() {
    try {
        const response = await fetch(`${API_URL}/names?_limit=1`);
        if (!response.ok) {
            throw new Error('Server not responding');
        }
        console.log('JSON Server is running on port 5000');
    } catch (error) {
        console.warn('JSON Server is not running. Please start it with: json-server --watch db.json --port 5000');
    }
}

checkServerStatus();