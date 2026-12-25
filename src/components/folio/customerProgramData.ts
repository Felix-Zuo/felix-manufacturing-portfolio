const copy = (zh: string, en: string) => ({ zh, en });
type Bilingual = ReturnType<typeof copy>;

export type CustomerProgram = {
  id: string;
  name: Bilingual;
  application: Bilingual;
  product: Bilingual;
  brief: Bilingual;
  route?: Bilingual;
  role?: Bilingual;
};

export const currentPrograms: CustomerProgram[] = [
  {
    id: "passenger",
    role: copy("跟进两款车型，协调工装、配件和设备到位。","Two models. I coordinated tooling, parts and equipment readiness."),
    name: copy("欧洲乘用车", "European passenger cars"),
    application: copy("欧洲市场车型", "European-market vehicles"),
    product: copy("第三代轮毂轴承单元", "Third-generation wheel hub units"),
    brief: copy(
      "我在现部门全程跟进了两个面向欧洲市场的车型项目。我的工作从核对客户要求开始，一直跟到工厂交付。研发和现场确认了改动，我再和供应商对齐工装、配件和设备的时间。",
      "I follow both European vehicle programs from the initial requirements through to delivery. Once our engineers and production team agree on a change, I follow up on the tooling, parts and equipment it depends on."
    ),
  },
  {
    id: "four-wheel",
    role: copy("协调研发、质量和工艺，一项项跟进客户提出的问题。","I brought engineering and quality together to resolve customer concerns."),
    name: copy("四驱平台", "4WD platform"),
    application: copy("四轮驱动车型", "Four-wheel-drive vehicles"),
    product: copy("第三代轮毂轴承单元", "Third-generation wheel hub units"),
    brief: copy(
      "我在工厂端全程跟进这项四驱车型的轴承项目。客户提出技术问题时，我找研发、质量和工艺同事一起核实，再把需要整改的事项、负责人和完成时间整理出来，逐项跟进。",
      "I manage this four-wheel-drive bearing program on the plant side. When the customer raises a technical question, I bring in R&D, quality and process engineering, agree on the actions and owners, and follow each item through."
    ),
  },
  {
    id: "laundry",
    role: copy("跟进工程变更，确认对下一批交付的影响。","I checked how engineering changes would affect the next delivery."),
    name: copy("洗衣机项目", "Laundry appliances"),
    application: copy("洗衣机", "Washing machines"),
    product: copy("第一代轮毂轴承单元", "First-generation hub bearing units"),
    brief: copy(
      "这款第一代轮毂单元用在洗衣机上。我在现部门从客户需求跟到订单交付，组织厂内同事核对工程变更及进度，让客户知道下一批订单会受到什么影响。",
      "This first-generation hub unit goes into a washing machine. I follow the program from customer requirements to order delivery, coordinating engineering changes with the plant and communicating their implications for upcoming orders."
    ),
  },
];

export const priorPrograms: CustomerProgram[] = [
  {
    id: "steering",
    name: copy("韩国转向系统项目", "Steering systems"),
    application: copy("汽车转向系统", "Automotive steering"),
    product: copy("转向器轴承", "Steering gear bearings"),
    route: copy("经韩国零部件厂配套整车厂", "Via a Korean supplier"),
    brief: copy("这是我此前跟进的汽车零部件项目。转向器轴承经韩国零部件厂配套给整车厂。", "This was one of my earlier automotive programs. The steering gear bearings reached the automaker through a Korean supplier."),
  },
  {
    id: "driveline",
    name: copy("汽车传动", "Driveline"),
    application: copy("汽车变速箱", "Automotive transmissions"),
    product: copy("变速箱轴承", "Transmission bearings"),
    brief: copy("在此前跟进的汽车零部件项目中，我也接触过汽车传动系统应用，产品是变速箱里的轴承。", "My earlier automotive work also covered driveline applications. I tracked bearings used in automotive transmissions."),
  },
  {
    id: "appliances",
    name: copy("家电应用", "Home appliances"),
    application: copy("家电", "Household appliances"),
    product: copy("家电用轴承", "Appliance bearings"),
    brief: copy("除了洗衣机项目，我此前还跟进过另一款家电用轴承。", "I also worked on a second appliance bearing program alongside my automotive projects."),
  },
];
