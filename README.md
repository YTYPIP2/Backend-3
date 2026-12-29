# Лабораторная работа №3  
**Мовсесян Самвел Джонович** 
**Группа ПИЖ-б-о-25-2**
**Маршрутизация, параметры пути и query-параметры**
**Вариант 7 — Города (cities)**

### Описание
REST-подобное API на Node.js + Express, демонстрирующее работу с параметрами пути, вложенными маршрутами и обработкой ошибок.

### Сущность и данные
- Сущность: **Города (`cities`)**
- Поля: `id`, `name`, `population`, `country`
- Вложенный ресурс: `/cities/:id/districts`
- Категория: `/countries/:country/cities`

### Технологии
- Node.js
- Express
- Nodemon (автоперезапуск при разработке)

### Запуск проекта

```bash
npm install
npm run dev
```
## Требования:
1. `GET /cities` — все города
2. `GET /cities/:id` — один город
3. `GET /cities/:id/districts` — районы города
4. `GET /countries/:country/cities` — города страны
5. `400` при нечисловом `id`
6. `404` при отсутствии города/страны и для неизвестных маршрутов
7. Автоперезапуск через `nodemon`

## Данные и проверка ID
```js
const cities = [
  { id: 1, name: 'Москва', population: 13000000, country: 'Россия' },
  { id: 2, name: 'Санкт-Петербург', population: 5600000, country: 'Россия' },
  { id: 3, name: 'Новосибирск', population: 1600000, country: 'Россия' },
  { id: 4, name: 'Екатеринбург', population: 1500000, country: 'Россия' },
  { id: 5, name: 'Казань', population: 1250000, country: 'Россия' }
];

const districtsByCity = {
  1: [{ id: 1, name: 'Центральный' }, { id: 2, name: 'Северный' }],
  2: [{ id: 1, name: 'Центральный' }, { id: 2, name: 'Петроградский' }],
  3: [{ id: 1, name: 'Центральный' }, { id: 2, name: 'Ленинский' }],
  4: [{ id: 1, name: 'Верх-Исетский' }, { id: 2, name: 'Железнодорожный' }],
  5: [{ id: 1, name: 'Вахитовский' }, { id: 2, name: 'Советский' }]
};

function parsePositiveId(value) {
  if (!/^\d+$/.test(value)) return null;
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}
```

## 1. GET /cities — все города
```js
app.get('/cities', (req, res) => {
  res.json({ count: cities.length, cities });
});
```

## 2. GET /cities/:id — один город
```js
app.get('/cities/:id', (req, res) => {
  const id = parsePositiveId(req.params.id);

  if (id === null) {
    return res.status(400).json({ error: 'ID должен быть положительным целым числом' });
  }

  const city = cities.find((c) => c.id === id);
  if (!city) {
    return res.status(404).json({ error: 'Город не найден' });
  }

  res.json(city);
});
```

## 3. GET /cities/:id/districts — районы города
```js
app.get('/cities/:id/districts', (req, res) => {
  const id = parsePositiveId(req.params.id);

  if (id === null) {
    return res.status(400).json({ error: 'ID должен быть положительным целым числом' });
  }

  const city = cities.find((c) => c.id === id);
  if (!city) {
    return res.status(404).json({ error: 'Город не найден' });
  }

  const districts = districtsByCity[id] || [];
  res.json({ city, count: districts.length, districts });
});
```

## 4. GET /countries/:country/cities — города страны
```js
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

  res.json({ country, count: filtered.length, cities: filtered });
});
```

## 404 для неизвестных маршрутов и запуск
```js
app.use((req, res) => {
  res.status(404).json({ error: 'Маршрут не найден' });
});

app.listen(3000, () => {
  console.log('Сервер запущен: http://localhost:3000');
});
```

## Проверка
```http
GET http://localhost:3000/cities
GET http://localhost:3000/cities/1
GET http://localhost:3000/cities/abc
GET http://localhost:3000/cities/999
GET http://localhost:3000/cities/1/districts
GET http://localhost:3000/countries/Россия/cities
GET http://localhost:3000/anything-else
```
# Контрольные вопросы — Базовый уровень

## 1. Маршрутизация
Сопоставление HTTP-запроса (метод + путь) с обработчиком. Express регистрирует маршруты через методы `app`, Flask — через декоратор `route`.

## 2. params / query / body
`params` — параметры пути. `query` — query-строка. `body` — тело запроса (POST/PUT). Во Flask: `view_args`, `args`, `json`/`form`.

## 3. Параметр пути
Express: `req.params.id`. Flask: аргумент функции из угловых скобок в маршруте.

## 4. Без преобразования в число
Параметр придёт строкой — ломаются арифметика, сравнения, запросы к БД. Flask конвертирует через `<int:...>`, иначе 404.

## 5. Параметр отсутствует
Маршрут без параметра или необязательный параметр. Вернуть 400 или 404.

## 6. Вложенные маршруты
Маршруты внутри ресурса-родителя, например `/users/:userId/posts/:postId`.

## 7. Ресурс не найден
404 Not Found.

## 8. Невалидный параметр
400 Bad Request (формат) или 422 Unprocessable Entity (семантика).

## 9. Необязательный параметр (Express)
Добавить `?` после имени параметра в маршруте.

## 10. Порядок маршрутов в Express
Проверяются сверху вниз, срабатывает первый подходящий. Специфичные маршруты объявлять раньше общих, иначе общий перехватит.
