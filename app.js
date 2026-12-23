const express = require('express');

const app = express();
const PORT = 3000;

app.use(express.json());

//  ДАННЫЕ 
const cities = [
  { id: 1, name: 'Москва', population: 13000000, country: 'Россия' },
  { id: 2, name: 'Санкт-Петербург', population: 5600000, country: 'Россия' },
  { id: 3, name: 'Новосибирск', population: 1600000, country: 'Россия' },
  { id: 4, name: 'Екатеринбург', population: 1500000, country: 'Россия' },
  { id: 5, name: 'Казань', population: 1250000, country: 'Россия' }
];

const districtsByCity = {
  1: [
    { id: 1, name: 'Центральный' },
    { id: 2, name: 'Северный' }
  ],
  2: [
    { id: 1, name: 'Центральный' },
    { id: 2, name: 'Петроградский' }
  ],
  3: [
    { id: 1, name: 'Центральный' },
    { id: 2, name: 'Ленинский' }
  ],
  4: [
    { id: 1, name: 'Верх-Исетский' },
    { id: 2, name: 'Железнодорожный' }
  ],
  5: [
    { id: 1, name: 'Вахитовский' },
    { id: 2, name: 'Советский' }
  ]
};

// Проверка, что id — положительное целое число
function parsePositiveId(value) {
  if (!/^\d+$/.test(value)) {
    return null;
  }

  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

// 1. GET /cities — все города
app.get('/cities', (req, res) => {
  res.json({
    count: cities.length,
    cities
  });
});

// 2. GET /cities/:id — один город
app.get('/cities/:id', (req, res) => {
  const id = parsePositiveId(req.params.id);

  if (id === null) {
    return res.status(400).json({
      error: 'ID должен быть положительным целым числом'
    });
  }

  const city = cities.find((c) => c.id === id);

  if (!city) {
    return res.status(404).json({
      error: 'Город не найден'
    });
  }

  res.json(city);
});

// 3. GET /cities/:id/districts — районы города
app.get('/cities/:id/districts', (req, res) => {
  const id = parsePositiveId(req.params.id);

  if (id === null) {
    return res.status(400).json({
      error: 'ID должен быть положительным целым числом'
    });
  }

  const city = cities.find((c) => c.id === id);

  if (!city) {
    return res.status(404).json({
      error: 'Город не найден'
    });
  }

  const districts = districtsByCity[id] || [];

  res.json({
    city,
    count: districts.length,
    districts
  });
});

// 4. GET /countries/:country/cities — города страны
app.get('/countries/:country/cities', (req, res) => {
  const country = req.params.country;

  const filtered = cities.filter(
    (c) => c.country.toLowerCase() === country.toLowerCase()
  );

  if (filtered.length === 0) {
    return res.status(404).json({
      error: `Города страны "${country}" не найдены`
    });
  }

  res.json({
    country,
    count: filtered.length,
    cities: filtered
  });
});

//  404 ДЛЯ НЕИЗВЕСТНЫХ МАРШРУТОВ 
app.use((req, res) => {
  res.status(404).json({
    error: 'Маршрут не найден'
  });
});

app.listen(PORT, () => {
  console.log(`Сервер запущен: http://localhost:${PORT}`);
});