# Schema Studio · Из JSON в схему Zod

Infer Zod 4 schemas from nested JSON samples, validate new payloads and export TypeScript.

![Из JSON в схему Zod](preview.png)

## Run offline

[Download ZIP](https://github.com/mirikk007/zod-schema-studio/archive/refs/heads/main.zip), extract all files and open **index.html** in a modern browser. The interface is in Russian and the included example is synthetic. No installation or API key is required.

## Как использовать

Поместите примеры в массив. Вложенные объекты объединяются по полям. Введите второй JSON той же структуры и проверьте его. Для экспорта нужен пакет zod версии 4.

До 15 уровней, 10 000 узлов и 500 разных ключей на объект. Пустой массив даёт unknown[]. Схема отражает только наблюдаемые типы. Поля __proto__ запрещены.

## Developer notes

~~~js
const {schema, code} = SchemaKit.infer([{id:1},{id:2,active:true}], true)
schema.safeParse([{id:3}])
~~~

The reusable API is **`SchemaKit.infer(value, strict)`** in [extension.js](extension.js). Load the [vendor files](vendor/SOURCE.md) in the same order as [index.html](index.html), then load the extension. [app.js](app.js) contains a working example.

Open **index.html?test** to run [the checks](tests.js) in your browser. The page shows PASS and the assertion count or FAIL and the first mismatch.

## Attribution

Independent extension built on [colinhacks/zod](https://github.com/colinhacks/zod) 4.6.7. The first commit includes a local browser distribution with [provenance](vendor/SOURCE.md) and its [original license](vendor/LICENSE). The original additions are [MIT licensed](LICENSE).
