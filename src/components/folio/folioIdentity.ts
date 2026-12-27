export const folioName = { en: "Felix Z", zh: "左雅轩" } as const;
export const workStatus = { en: "Open to work", zh: "正在寻找新机会" } as const;
export const folioPages = {
  home: {
    en: {
      title: folioName.en + " — Manufacturing Operations & Software",
      description: "I run projects at a bearing plant in the Philippines and write the software I wish I’d had on my first shift. Explore my work in production planning, trials and delivery.",
    },
    zh: {
      title: folioName.zh + " · 工厂营运与独立开发",
      description: "我是左雅轩，在菲律宾的轴承厂跟项目，也给车间写软件。从一笔周五要发的订单，看看我怎样做试产、排计划、跟交付。",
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
