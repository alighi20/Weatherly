const apiKey = 'd28e1137741b471abebb3a30d839d611';

// عناصر DOM برای آب و هوا
const cityInput = document.getElementById('cityInput');
const searchBtn = document.getElementById('searchBtn');
const weatherCard = document.getElementById('weatherCard');
const errorMessage = document.getElementById('errorMessage');

const cityName = document.getElementById('cityName');
const weatherIcon = document.getElementById('weatherIcon');
const temperature = document.getElementById('temperature');
const weatherDesc = document.getElementById('weatherDesc');
const humidity = document.getElementById('humidity');
const windSpeed = document.getElementById('windSpeed');
const pressure = document.getElementById('pressure');
const forecastContainer = document.getElementById('forecastContainer');

// عناصر DOM برای تغییر تم
const themeToggle = document.getElementById('themeToggle');
const themeIcon = themeToggle.querySelector('i');

// ۱. مدیریت حالت تاریک و روشن (تم)
function initTheme() {
    const savedTheme = localStorage.getItem('theme') || 'dark';
    if (savedTheme === 'light') {
        document.body.classList.add('light-mode');
        themeIcon.className = 'fa-solid fa-sun';
    } else {
        document.body.classList.remove('light-mode');
        themeIcon.className = 'fa-solid fa-moon';
    }
}

themeToggle.addEventListener('click', () => {
    document.body.classList.toggle('light-mode');
    
    if (document.body.classList.contains('light-mode')) {
        themeIcon.className = 'fa-solid fa-sun';
        localStorage.setItem('theme', 'light');
    } else {
        themeIcon.className = 'fa-solid fa-moon';
        localStorage.setItem('theme', 'dark');
    }
});

// اجرای تنظیم تم در شروع کار برنامه
initTheme();


// ۲. فراخوانی داده‌های آب و هوایی
async function getWeather(city) {
    if (!city) return;

    try {
        // پنهان کردن خطاها و کارت قبل از بارگذاری مجدد
        errorMessage.classList.add('hide');
        weatherCard.classList.add('hide');

        const encodedCity = encodeURIComponent(city);
        const url = `https://api.openweathermap.org/data/2.5/forecast?q=${encodedCity}&appid=${apiKey}&units=metric&lang=fa`;
        
        const response = await fetch(url);
        if (!response.ok) {
            throw new Error('City not found');
        }

        const data = await response.json();
        updateUI(data);
    } catch (error) {
        showError('شهر مورد نظر پیدا نشد یا خطایی رخ داده است.');
    }
}

// ۳. به‌روزرسانی رابط کاربری (UI)
function updateUI(data) {
    const current = data.list[0];
    
    // مقادیر اصلی
    cityName.textContent = data.city.name;
    temperature.textContent = `${Math.round(current.main.temp)}°C`;
    weatherDesc.textContent = current.weather[0].description;
    
    // جزئیات کارت
    humidity.textContent = `${current.main.humidity}%`;
    windSpeed.textContent = `${current.wind.speed} m/s`;
    pressure.textContent = `${current.main.pressure} hPa`;

    // آیکون اصلی
    const iconCode = current.weather[0].icon;
    weatherIcon.src = `https://openweathermap.org/img/wn/${iconCode}@2x.png`;

    // ساخت پیش‌بینی ۵ روزه
    forecastContainer.innerHTML = '';
    
    // فیلتر کردن اطلاعات برای گرفتن یک داده از هر روز (معمولا ساعت ۱۲:۰۰ ظهر)
    const dailyData = data.list.filter(item => item.dt_txt.includes('12:00:00')).slice(0, 5);

    dailyData.forEach(day => {
        const date = new Date(day.dt * 1000);
        const dayName = date.toLocaleDateString('fa-IR', { weekday: 'long' });
        const temp = `${Math.round(day.main.temp)}°C`;
        const icon = day.weather[0].icon;

        const dayElement = document.createElement('div');
        dayElement.className = 'day';
        dayElement.innerHTML = `
            <p class="day-name">${dayName}</p>
            <img src="https://openweathermap.org/img/wn/${icon}.png" alt="weather">
            <p class="temp">${temp}</p>
        `;
        forecastContainer.appendChild(dayElement);
    });

    // نمایش کارت با انیمیشن ملایم
    weatherCard.classList.remove('hide');
}

// ۴. مدیریت پیام خطا
function showError(msg) {
    const errorText = document.getElementById('errorText');
    errorText.textContent = msg;
    errorMessage.classList.remove('hide');
    weatherCard.classList.add('hide');
}

// ثبت رویدادها (Event Listeners)
searchBtn.addEventListener('click', () => getWeather(cityInput.value.trim()));

cityInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        getWeather(cityInput.value.trim());
    }
});

// لود کردن آب و هوای پیش فرض در شروع برنامه (مثلا تهران)
getWeather('Tehran');
