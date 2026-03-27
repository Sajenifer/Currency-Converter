const hardcodedRates = {
    USD: 1,
    EUR: 0.92,
    GBP: 0.78,
    INR: 83.50,
    JPY: 150.00
};

const currencies = ['USD', 'EUR', 'GBP', 'INR', 'JPY'];

let rates = {}; 

// Fetch rates from free API
async function fetchRates(base = 'USD') {
    const loadingEl = document.getElementById('loading');
    const errorEl = document.getElementById('error');
    const resultEl = document.getElementById('result');

    loadingEl.classList.remove('hidden');
    errorEl.classList.add('hidden');
    resultEl.textContent = '';

    try {
        const response = await fetch(`https://api.exchangerate-api.com/v4/latest/${base}`);
        if (!response.ok) throw new Error('API unavailable');
        const data = await response.json();
        rates = data.rates;
        loadingEl.classList.add('hidden');
        return true;
    } catch (err) {
        console.warn('API failed, using hardcoded:', err.message);
        rates = { ...hardcodedRates };
        currencies.forEach(curr => {
            if (!rates[curr]) rates[curr] = hardcodedRates[curr] || 1;
        });
        loadingEl.classList.add('hidden');
        return false;
    }
}


function convert(amount, from, to) {
    if (from === to) return amount;
    const fromRate = rates[from] || 1;
    const toRate = rates[to] || 1;
    return (amount / fromRate) * toRate;
}

function updateResult(amount, from, to) {
    const resultEl = document.getElementById('result');
    const converted = convert(amount, from, to).toFixed(2);
    resultEl.textContent = `${amount} ${from} = ${converted} ${to}`;
}

document.addEventListener('DOMContentLoaded', () => {
    const amountEl = document.getElementById('amount');
    const fromEl = document.getElementById('fromCurrency');
    const toEl = document.getElementById('toCurrency');
    const swapBtn = document.getElementById('swapBtn');
    const convertBtn = document.getElementById('convertBtn');

  
    fetchRates();


    const updateConversion = () => {
        const amount = parseFloat(amountEl.value) || 0;
        updateResult(amount, fromEl.value, toEl.value);
    };

    amountEl.addEventListener('input', updateConversion);
    fromEl.addEventListener('change', updateConversion);
    toEl.addEventListener('change', updateConversion);

    swapBtn.addEventListener('click', () => {
        const temp = fromEl.value;
        fromEl.value = toEl.value;
        toEl.value = temp;
        updateConversion();
    });

  
    convertBtn.addEventListener('click', async () => {
        await fetchRates(fromEl.value);
        updateConversion();
    });
});
