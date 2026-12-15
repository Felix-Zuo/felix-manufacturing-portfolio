export const folioName = { en: "Felix Z", zh: "左雅轩" } as const;
export const workStatus = { en: "Open to work", zh: "正在寻找新机会" } as const;
export const folioPages = {
  home: {
    en: {
      title: folioName.en + " — Manufacturing Operations & Independent Work",
      description: "Customer bearing programs, factory operations and independent software by Felix Z. Open to manufacturing operations and plant-side project management roles.",
    },
    zh: {
      title: folioName.zh + " · 制造营运与独立作品",
      description: "左雅轩的轴承客户项目、工厂营运经历与独立软件作品。希望继续从事制造营运和工厂端项目管理。",
    },
  },
  notice: {
    en: {
      title: "Production Notice Studio — " + folioName.en,
      description: "Explore the production notice tool built by Felix Z for the planning desk.",
    },
    zh: {
      title: "生产通知单工作台 · " + folioName.zh,
      description: "左雅轩为工厂计划员开发的生产通知单工具。从排程取数、复核到发单，查看实际工作流程。",
    },
  },
} as const;
