# Dental Clinic

Проєкт розділено на дві частини.

- `frontend/` — Next.js, React, TypeScript, інтерфейс клініки.
- `backend/` — Node.js, Express, TypeScript, MongoDB API.
- `legacy/` — попередній статичний прототип.

## Запуск

Потрібні Node.js 22.24+ та доступна MongoDB.

```sh
npm install
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env.local
```

Вкажіть адресу MongoDB у `backend/.env`. За потреби додайте вигадані приклади.

```sh
npm run seed
npm run dev
```

Інтерфейс відкривається на [localhost:3000](http://localhost:3000), API — на [localhost:4000](http://localhost:4000). Next.js передає запити `/api/*` серверу Express. Адресу сервера можна змінити через `BACKEND_URL` у `frontend/.env.local`.

## Команди

- `npm run dev` — обидва застосунки в режимі розробки.
- `npm run dev --workspace frontend` — лише інтерфейс.
- `npm run dev --workspace backend` — лише API.
- `npm run typecheck` — перевірка типів обох частин.
- `npm run build` — збірка обох частин.
- `npm start` — запуск обох зібраних застосунків.
- `npm run seed` — додавання демонстраційних даних.

## Примітка

Це прототип для вигаданих даних. Друк 043/о є чернеткою. Перед клінічним використанням потрібна окрема підготовка виробничої системи та звірка з чинною формою документа.
