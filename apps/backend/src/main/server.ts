import { buildApp } from './app';

const app = buildApp();
const port = Number(process.env.PORT ?? 3000);

app.listen(port, () => {
  process.stdout.write(`Backend rodando na porta ${port}\n`);
});
