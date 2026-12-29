# Soul Good · Happy Women’s Club

![Soul Good events, membership, and community](assets/readme/soulgood-hero.svg)

> A bilingual place to gather, learn, and feel at home in Toronto.

Soul Good is a bilingual community website for events and workshops, membership, courses, and venue inquiries. The English and Simplified Chinese experiences share a Next.js application and database-backed course content.

## Run locally

Requires Node.js and a PostgreSQL database configured for Prisma.

```bash
npm install
npm run dev
```

Use `npm run build` for a production build. Database and seed commands are listed in `package.json`.

## 工程方法

我做复杂系统坚持架构先行：先定边界与契约，再用类型检查、单元测试和 CI 持续验证规则；每一步都可检查，最后由人审阅实际结果。
