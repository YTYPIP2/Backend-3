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

## Контрольные вопросы
Вопросы продвинутого уровня, нумерация как в методичке.

### 20. Как комбинировать параметры пути и query-параметры в одном запросе?
Параметр пути указывает ресурс, query-параметры уточняют выборку: `/clients/1/orders?sort=amount&order=desc`. Во Flask первый приходит аргументом функции, остальные читаются из `request.args`.

### 21. Как реализовать вложенные маршруты с несколькими уровнями?
Перечислить параметры в пути: `/clients/<client_id>/orders/<order_id>/items/<item_id>`. В обработчике по очереди проверить всю цепочку: клиент существует, заказ принадлежит клиенту, позиция входит в заказ. Больше трёх уровней обычно не делают, такие адреса трудно читать.

### 22. Как обработать wildcard-маршрут и почему он должен быть последним?
Во Flask - маршрут `/<path:unknown_path>` или `@app.errorhandler(404)`, в Express - `app.use((req, res) => ...)` в конце файла. Express проверяет маршруты в порядке объявления, поэтому wildcard в начале перехватил бы все запросы. Во Flask порядок объявления здесь не важен: у конвертера `path` самый низкий приоритет.

### 23. Как реализовать глобальный обработчик ошибок?
Зарегистрировать `@app.errorhandler(Exception)`, записать подробности в лог, а клиенту вернуть код 500 с общим сообщением. Для `HTTPException` нужен отдельный обработчик, чтобы сохранить исходный код ошибки.

### 24. Как логировать все запросы с IP-адресом клиента?
В `before_request` вывести время, `request.remote_addr`, `request.method` и `request.url`. Если сервер стоит за прокси, в `remote_addr` будет адрес прокси. Тогда подключают `ProxyFix`, который берёт адрес клиента из заголовка `X-Forwarded-For`.

### 25. Как защитить API от слишком больших значений limit?
Задать максимум. При превышении можно вернуть 400, как в этой работе, или молча уменьшить значение: `min(limit, 100)`. С ошибкой 400 клиент сразу видит, что запрос выполнен не так, как он ожидал.

### 26. Как реализовать статистику по коллекции?
Собрать нужные значения в список и применить `len`, `sum`, `min`, `max`. Отдельно обработать пустую коллекцию, иначе при вычислении среднего будет деление на ноль. При работе с БД статистику считает сам SQL: `COUNT`, `SUM`, `AVG`, `MIN`, `MAX`.

### 27. Как организовать структуру проекта при росте числа маршрутов?
Разнести маршруты по файлам: во Flask через `Blueprint` (например, `orders.py` и `clients.py`), в Express через `express.Router()`. Валидацию, обработку ошибок и работу с данными тоже вынести в отдельные модули.

### 28. Как документировать параметры маршрутов (OpenAPI/Swagger)?
Описать API в файле `openapi.yaml`: пути, параметры с полем `in: path` или `in: query`, типы, ограничения и коды ответов. По этому описанию Swagger UI строит страницу, с которой можно отправлять запросы. Для Flask описание можно генерировать из кода, например с помощью `flask-smorest`.

### 29. Как тестировать маршруты с параметрами в Postman?
Query-параметры задаются на вкладке Params, параметры пути - через двоеточие в адресе (`/orders/:id`). Адрес сервера удобно хранить в переменной `{{baseUrl}}`. На вкладке Scripts пишутся проверки, в этой работе для каждого запроса проверяется код ответа:
```javascript
pm.test('Код ответа 200', () => pm.response.to.have.status(200));
```
Вся папка запросов запускается через Run folder.
