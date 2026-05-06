# Sistema Farmacia

Frontend en **React + TypeScript + Vite**.

## Requisitos
Ver `requirements.md`.

## Instalación
```bash
npm install
```

## Comandos
```bash
# desarrollo
npm run dev

# build (producción)
npm run build

# previsualizar el build
npm run preview

# lint
npm run lint
```

## Estructura (resumen)
- `src/pages`: pantallas (login, dashboard, inventario, ventas, reportes, etc.)
- `src/components`: componentes reutilizables
- `src/components/layout`: layout / shell
- `src/store`: estado global (Zustand)
- `src/theme`: tema (MUI)
- `src/data`: mocks/semillas

## Stack
- UI: MUI (+ Emotion)
- Formularios: React Hook Form + Yup
- Gráficos: Recharts
- HTTP: Axios
- Routing: React Router
- Estado: Zustand
